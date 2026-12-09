#!/usr/bin/env node
// changelogSelf 바뀐 대상 0개 반영 시험 (RT20261209_070239_consultant_38)
//   대상 파일이 반영 전 사본(.bak_<tag>)과 같을 때 CHANGELOG 되돌리기 줄과 cl_records 기록을 본다.
//   사용: node tools/Role/consultant/t_changelog_noop.js <VibeManager 폴더>
//   VM 반영 자리: tools/VibeManager/test/t_changelog_noop.js (인자 없으면 이 파일 위 폴더 = VibeManager)
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'clnoop-')); const vibeDir = path.join(root, '.vibe');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const R = rel => fs.readFileSync(path.join(root, rel), 'utf8');
W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_FE', orch: { agentEnabled: false } }));
W('tools/VibeManager/CHANGELOG.md', '# CHANGELOG\n');
const p = { root, vibeDir, claude: 'none', claudeModel: '' };
const ev = require(path.join(dir, 'orch-events')); ev.init(vibeDir);
const agent = require(path.join(dir, 'orch-agent')); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [] });
const im = require(path.join(dir, 'orch-improve')); im.init({ notify: () => {} });
const recF = path.join(vibeDir, 'orch', 'history', 'cl_records.jsonl');
const rows = () => { try { return fs.readFileSync(recF, 'utf8').split(/\r?\n/).filter(Boolean).map(s => JSON.parse(s)); } catch { return []; } };
const top = () => R('tools/VibeManager/CHANGELOG.md').split('# CHANGELOG')[0];
let ok = true; const chk = (name, cond, extra) => { console.log(cond ? 'PASS' : 'FAIL', name, extra === undefined ? '' : JSON.stringify(extra)); if (!cond) ok = false; };

const T = 'tools/packs/domain/mes/entities.csv'; const T2 = 'tools/VibeManager/test/t_gen_flow.js';
// 앞선 반영: 다른 안이 같은 대상을 이미 고침(cl_records:1204 와 같은 모양)
fs.mkdirSync(path.dirname(recF), { recursive: true });
fs.appendFileSync(recF, JSON.stringify({ head: '앞선 반영', id: 'PRIOR_SELF', kind: 'defect', files: [T, 'tools/Harness/generative/g3_model.js', T2], open: [], reverted: false }) + '\n');
fs.appendFileSync(recF, JSON.stringify({ head: '되돌린 반영', id: 'REVERTED_SELF', kind: 'defect', files: [T], open: [], reverted: true }) + '\n');

// 1) 바뀐 대상 0개: 대상 2개 다 사본과 같음
W(T, 'ENTITY,PROCESS\n'); W(`${T}.bak_tnoop`, 'ENTITY,PROCESS\n'); W(T2, 'x\n'); W(`${T2}.bak_tnoop`, 'x\n');
const pr = { id: 'NOOP_SELF', title: '같은 원인 뒤 반영', evidence: 'e', before_after: 'b' };
const r1 = im.changelogSelf(pr, { verify_result: 'OK' }, [T, T2], { text: 'OK' }, { copied: [] }, 'tnoop', false, { kept: [T, T2], ai: [] });
const s1 = top(); const rec1 = rows().slice(-1)[0] || {};
chk('noop 기록 성공', r1 === true);
chk("noop CHANGELOG '또는 (설치 폴더' 0건", (s1.match(/또는 \(설치 폴더/g) || []).length === 0, s1.split('\n').filter(l => /되돌리기/.test(l)));
chk("noop 되돌리기 줄 = '되돌릴 변경 없음'", /^- 되돌리기: 되돌릴 변경 없음\./m.test(s1));
chk("noop '이미 반영됨' 줄 + 앞선 안 id", /^- 이미 반영됨: .*PRIOR_SELF/m.test(s1), s1.split('\n').filter(l => /이미 반영됨/.test(l)));
chk('noop cl_records files [] + noop true + dupOf = PRIOR_SELF', rec1.id === 'NOOP_SELF' && Array.isArray(rec1.files) && rec1.files.length === 0 && rec1.noop === true && rec1.dupOf === 'PRIOR_SELF', rec1);
chk('noop 개선안 객체 dupOf 기록', pr.dupOf === 'PRIOR_SELF' && pr.noop === true, { dupOf: pr.dupOf, noop: pr.noop });

// 2) 같은 입력으로 1번 더(두 번째 같은 원인 안): 앞선 noop 기록은 짝으로 잡지 않고 실제 고친 안을 가리킴
const pr2 = { id: 'NOOP2_SELF', title: '같은 원인 두 번째', evidence: 'e', before_after: 'b' };
im.changelogSelf(pr2, null, [T], { text: 'OK' }, { copied: [] }, 'tnoop', false, { kept: [T], ai: [] });
const rec2 = rows().slice(-1)[0] || {};
chk('두 번째 noop dupOf = PRIOR_SELF', rec2.dupOf === 'PRIOR_SELF', rec2);

// 3) 바뀐 대상 있음(회귀): 종전 되돌리기 줄 유지, noop 없음
W('tools/VibeManager/orch-x.js', 'new\n'); W('tools/VibeManager/orch-x.js.bak_tchg', 'old\n');
im.changelogSelf({ id: 'CHG_SELF', title: '바뀜', evidence: 'e', before_after: 'b' }, null, ['tools/VibeManager/orch-x.js'], { text: 'OK' }, { copied: [] }, 'tchg', false, { kept: ['tools/VibeManager/orch-x.js'], ai: [] });
const s3 = top().split(/\n(?=## )/)[0]; const rec3 = rows().slice(-1)[0] || {};
chk('변경 있음 되돌리기 줄 = 사본 경로 + 설치 폴더 태그', /^- 되돌리기: VMO 창 개선안 탭의 되돌리기 버튼, 또는 tools\/VibeManager\/orch-x\.js\.bak_tchg\(설치 폴더는 같은 태그\)\./m.test(s3), s3.split('\n').filter(l => /되돌리기/.test(l)));
chk('변경 있음 cl_records noop 없음', rec3.id === 'CHG_SELF' && rec3.files.length === 1 && rec3.noop === undefined && rec3.dupOf === undefined, rec3);

// 4) 앞선 기록 없는 noop: 되돌리기 줄은 '되돌릴 변경 없음', dupOf 는 빈 값 + noop true(앞선 안 미확인 표시)
W('tools/x/lone.csv', 'a\n'); W('tools/x/lone.csv.bak_tlone', 'a\n');
im.changelogSelf({ id: 'LONE_SELF', title: '앞선 기록 없음', evidence: 'e', before_after: 'b' }, null, ['tools/x/lone.csv'], { text: 'OK' }, { copied: [] }, 'tlone', false, { kept: ['tools/x/lone.csv'], ai: [] });
const s4 = top().split(/\n(?=## )/)[0]; const rec4 = rows().slice(-1)[0] || {};
chk("앞선 기록 없음 되돌리기 줄 = '되돌릴 변경 없음'", /^- 되돌리기: 되돌릴 변경 없음\./m.test(s4));
chk("앞선 기록 없음 '이미 반영됨' 줄 = 앞선 안 미확인", /^- 이미 반영됨: .*미확인/m.test(s4), s4.split('\n').filter(l => /이미 반영됨/.test(l)));
chk('앞선 기록 없음 cl_records noop true, dupOf 빈 값', rec4.noop === true && rec4.dupOf === '', rec4);

// 5) 끝난 기준 집계(시험 기록 전체)
const all = top();
chk("전체 CHANGELOG '또는 (설치 폴더' 0건", (all.match(/또는 \(설치 폴더/g) || []).length === 0);
const bad = rows().filter(x => !x.reverted && Array.isArray(x.files) && !x.files.length && !x.noop);
chk('files [] 이면서 noop 표시 없는 applied 0건', bad.length === 0, bad.map(x => x.id));
const badDup = rows().filter(x => !x.reverted && Array.isArray(x.files) && !x.files.length && !x.dupOf && x.id !== 'LONE_SELF');
chk('앞선 기록 있는 files [] applied 중 dupOf 없음 0건', badDup.length === 0, badDup.map(x => x.id));

try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
console.log(ok ? 'ALL PASS' : 'SOME FAIL');
process.exit(ok ? 0 : 1);

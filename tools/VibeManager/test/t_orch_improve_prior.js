// 개선안 20261209101258_INC 시험: 반영 지시문의 앞선 반영 줄(같은 대상 파일을 먼저 반영한 안의 id, 바뀐 파일)
//   재현 = 20261209012340_SELF applied 뒤 20261209013439_SELF 반영 지시문(둘 다 tools/packs/domain/mes/entities.csv, modules.csv)
//   사용: node test/t_orch_improve_prior.js <VibeManager 폴더>. Claude 호출 없음
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'imprior-')); const vibeDir = path.join(root, '.vibe'); const pd = path.join(vibeDir, 'orch', 'proposals');
fs.mkdirSync(pd, { recursive: true }); fs.mkdirSync(path.join(root, 'tools/Harness'), { recursive: true });
fs.writeFileSync(path.join(root, 'tools/Harness/harness.json'), JSON.stringify({ repairScope: 'DB_ONLY', orch: { agentEnabled: false } }));
const p = { root, vibeDir, claude: 'none', claudeModel: '' };
const ev = require(path.join(dir, 'orch-events')); const watch = require(path.join(dir, 'orch-watch'));
const agent = require(path.join(dir, 'orch-agent')); const im = require(path.join(dir, 'orch-improve'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const E = 'tools/packs/domain/mes/entities.csv', M = 'tools/packs/domain/mes/modules.csv', G3 = 'tools/Harness/generative/g3_model.js';
const t0 = Date.now() - 6 * 3600000; // 안을 만든 시각은 실제 간격을 유지하고 오늘로 옮김(7일 창)
const mk = (id, ms, o) => { const x = Object.assign({ id, at: '', ms, source: 'self', status: 'pending', sig: id, title: id, evidence: '', targets: [E, M], before_after: '', verify: '', rollback: '', history: [] }, o); fs.writeFileSync(path.join(pd, `${id}.json`), JSON.stringify(x)); return x; };
mk('20261209012340_SELF', t0, { title: 'MES 팩 S 등급 공정(PROCESS) 고아 엔터티 해소', status: 'applied', appliedMs: t0 + 16664491, result: { applied: false, already_applied: true, changed_files: [] } });
const me = mk('20261209013439_SELF', t0 + 659618, { title: 'MES S 등급 기준정보 모듈 선택 시 G3 고아 엔터티 PROCESS' });
ev.init(vibeDir); watch.init(p, { noReloadSweep: true }); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [] }); im.init({ notify: () => {} });
const lines = x => (typeof im._priorLines === 'function' ? im._priorLines(x) : []); const prior = x => lines(x).filter(s => /^- 앞선 반영 /.test(s));
const A = prior(me); chk('1 20261209012340_SELF 반영 뒤 = 앞선 반영 줄 1개', A.length === 1 && A[0].includes('20261209012340_SELF: 바뀐 파일 없음'), `${A.length}개 ${A[0] || ''}`);
// 실제로 파일을 바꾼 안(20261209053332_SELF)이 더 있으면 그 파일을 적음. 절대 경로는 저장소 기준으로, 겹친 대상 파일이 앞
mk('20261209053332_SELF', t0 + 15000000, { title: 'MES 팩 G3 고아 엔터티', targets: [E, G3], status: 'applied', appliedMs: t0 + 16244211, result: { applied: true, changed_files: [G3, path.join(root, E)] } });
const B = prior(me); const b = B.find(s => s.includes('20261209053332_SELF')) || '';
chk('2 바뀐 파일을 적고 겹친 대상이 앞', B.length === 2 && b.includes(`바뀐 파일 ${E}, ${G3}`), b);
chk('3 지시문 = 바뀐 파일부터 확인, resolved_by 안내 유지', lines(me).some(s => /바뀐 파일을 먼저 읽어/.test(s)) && lines(me).some(s => /resolved_by 에 그 안 id/.test(s)));
// 결과 JSON 이 없는 안 = 대상 파일로 적음
mk('20261209060000_SELF', t0 + 15100000, { status: 'applied', appliedMs: t0 + 16300000 });
chk('4 결과 기록 없는 안 = 바뀐 파일 미확인과 대상', prior(me).some(s => s.includes('20261209060000_SELF: 바뀐 파일 미확인, 대상 ')));
chk('5 다른 파일 안, 이 안보다 먼저 반영된 안은 없음', lines(mk('X1', t0, { targets: ['tools/Docs/a.py'] })).length === 0 && lines(mk('X2', t0 + 17000000, {})).length === 0);
const S = fs.readFileSync(path.join(dir, 'orch-improve.js'), 'utf8'); const ah = S.slice(S.indexOf('async function approveHeld('));
chk('6 approveHeld 지시문이 priorLines 를 씀', /\.\.\.priorLines\(pr\)/.test(ah.slice(0, ah.indexOf('"changed_files": [""]'))));
try { agent.dispose && agent.dispose(); watch.dispose && watch.dispose(); im.dispose && im.dispose(); } catch { /* 정리 실패는 판정과 무관 */ }
try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* 임시 폴더 */ }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);

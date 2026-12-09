// 2026-12-03 사용자 지시 'BATCH JOB 재취합, 보완은 프로젝트 추가 뒤 보완 프로젝트로' 시험(orch-batch.js park, focusPark, 요청 unpark)
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bpark-')); const vibeDir = path.join(root, '.vibe'); const od = path.join(vibeDir, 'orch');
fs.mkdirSync(path.join(od, 'batches'), { recursive: true }); fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true });
fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { batchMode: true, batchSettleMin: 0 } }));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x === undefined ? '' : x).slice(0, 500)); if (!c) ok = false; };
const RQ = path.join(od, 'batch_requests.json'); const rq = () => JSON.parse(fs.readFileSync(RQ, 'utf8'));
const P = [
  { id: '20261203000001_SELF', status: 'pending', title: '문서 도구 옵션 처리', targets: ['tools/Docs/a.py'] },
  { id: '20261203000002_SELF', status: 'pending', title: '감지기 추가 U99', targets: ['tools/VibeManager/orch-usercheck.js'], sig: 'sn|newdet|U99' },
  { id: '20261203000003_SELF', status: 'pending', title: 'P4 대상 목록 확정', targets: ['Doc/vm_multi_project/p4/targets.csv'] },
  { id: '20261203000004_SELF', status: 'pending', title: '묶음 순서 표시', targets: ['tools/VibeManager/orch-batch.js'] },
  { id: '20261203000005_SELF', status: 'pending', title: '시험 실패', targets: ['tools/VibeManager/x.js'], selfKey: 'S2|t_x.js' },
  { id: '20261203000006_SELF', status: 'pending', title: '추가 항목', targets: ['tools/Docs/b.py'], selfKey: 'FU|20261203000003_SELF' },
  { id: '20261203000007_SELF', status: 'pending', title: '이미 보류', targets: ['tools/Docs/c.py'], park: { group: '보완' }, autoWaitMs: Date.now() + 9e9, waitNote: '보완 프로젝트로 재취합(프로젝트 추가 뒤 진행)' },
];
const M = new Map(P.map(p => [p.id, p]));
const B = require(path.join(dir, 'orch-batch')); B.init({ paths: () => ({ root, vibeDir }) });
const x = { list: () => P, get: id => M.get(id), save() { }, eligible: () => true, now: Date.now(), say() { } };
chk('분류: 문서 도구 = 보완, 감지기 = 기능 추가, 결과 폴더·단계 이름·진행 경로·추가 항목 = 프로젝트', B.focusClass(P[0]) === 'R' && B.focusClass(P[1]) === 'F' && B.focusClass(P[2]) === 'P' && B.focusClass(P[3]) === 'P' && B.focusClass(P[5]) === 'P', P.map(p => B.focusClass(p)));
// 재취합 요청이 줄에 없으면 아무것도 보류하지 않음
fs.writeFileSync(RQ, JSON.stringify([{ id: 'BQ1', after: 'Doc/none/GATE', title: '프로젝트 P5', text: 'x' }]));
chk('재취합 요청이 없으면 보류 안 함', B.focusPark(null, x, P).length === 0 && !P[0].park);
fs.writeFileSync(RQ, JSON.stringify([{ id: 'BQ1', after: 'Doc/none/GATE', title: '프로젝트 P5', text: 'x' },
  { id: 'BQF', after: 'Doc/none/GATE', title: '보완 프로젝트: 기능 추가', text: 'f', ids: [], origin: 'regroup', unpark: true, sessions: [], group: '기능 추가' },
  { id: 'BQR', after: 'Doc/none/GATE', title: '보완 프로젝트: 보완', text: 'r', ids: ['20261203000007_SELF'], origin: 'regroup', unpark: true, sessions: [], group: '보완' }]));
const out = B.focusPark(null, x, P); const q = rq();
chk('새 대기 안 = 보완은 보완 요청, 기능 추가는 기능 추가 요청으로 보류. 프로젝트, 급한 안(S2), 추가 항목은 그대로', out.join() === '20261203000001_SELF,20261203000002_SELF' && P[0].park && P[0].park.group === '보완' && P[1].park.group === '기능 추가' && !P[2].park && !P[3].park && !P[4].park && !P[5].park, [out, P.map(p => !!p.park)]);
chk('요청 ids 에 더함(기존 ids 유지)', q[1].ids.join() === '20261203000002_SELF' && q[2].ids.join() === '20261203000007_SELF,20261203000001_SELF', [q[1].ids, q[2].ids]);
chk('보류한 안은 대기 아님(자동 묶음, 미룬 항목에 서지 않음), 다시 돌려도 중복 없음', B.focusPark(null, x, P).length === 0 && rq()[2].ids.length === 2);
(async () => {
  // 자동 묶음 = 보류 안은 빼고 모음
  let r = await B.tick({ list: () => P, get: id => M.get(id), save() { }, eligible: () => true, say() { }, chainNext: false }); const st = B.state();
  chk('자동 묶음 범위에 보류 안 없음', st && !st.ids.includes('20261203000001_SELF') && !st.ids.includes('20261203000007_SELF') && st.ids.includes('20261203000003_SELF'), st && st.ids);
  try { fs.unlinkSync(path.join(od, 'batch.json')); } catch { }
  // 재취합 요청이 시작하면 보류를 품
  fs.mkdirSync(path.join(root, 'Doc', 'none'), { recursive: true }); fs.writeFileSync(path.join(root, 'Doc', 'none', 'GATE'), 'ok');
  fs.writeFileSync(RQ, JSON.stringify([{ id: 'BQR', after: 'Doc/none/GATE', title: '보완 프로젝트: 보완', text: 'r', ids: ['20261203000007_SELF', '20261203000001_SELF'], origin: 'regroup', unpark: true, sessions: [], group: '보완' }]));
  r = await B.tick({ list: () => P, get: id => M.get(id), save() { }, eligible: () => true, say() { }, chainNext: false, agent: null }); const s2 = B.state();
  chk('요청 시작 = 보류 풀고 그 안들로 범위 확정', s2 && s2.req && s2.req.id === 'BQR' && s2.ids.length === 2 && !P[0].park && !P[6].park && !P[6].autoWaitMs && P[6].waitNote === '', [r, s2 && s2.ids, P[6]]);
  const src = fs.readFileSync(path.join(dir, 'orch-selfcheck.js'), 'utf8');
  chk('자동 반영 대기 목록에서 보류 안 뺌', /p\.status === 'pending' && !p\.autoTried && !p\.park && \(/.test(src));
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  { const pk = { id: '20261205151600_SELF', status: 'pending', park: { group: 'SAMWON·PB 상세' }, autoWaitMs: Date.now() + 9e9 }; const xx = Object.assign({}, x, { get: id => (id === pk.id ? pk : M.get(id)) });
    chk('2026-12-09 보류 안 = BATCH JOB 끝 사유 = 보완 프로젝트로 보류(목록에 들어도 정체 안 함), 보류 풀리면 다시 끝 아님', B._ended(pk, xx) === '보완 프로젝트로 보류' && B._ended(Object.assign({}, pk, { park: undefined, autoWaitMs: 0 }), xx) === '', B._ended(pk, xx)); }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });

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
// 2026-12-09 개선안 20261209091555_INC: 감지기(orch-usercheck.js) 오판 고침 안은 보류하지 않음. 감지기 추가, 다른 파일이 섞인 안은 종전대로 보류
{ const D = [
    { id: '20261209000021_INC', status: 'pending', title: 'U37 카드 id 형식 검사가 카드 없음으로 오판함', targets: ['tools/VibeManager/orch-usercheck.js', 'tools/VibeManager/test/t_orch_usercheck.js'], kind: 'detector' },
    { id: '20261209000022_INC', status: 'pending', title: 'U37 오판', targets: ['tools/VibeManager/orch-usercheck.js', 'tools/VibeManager/orch-batch-view.js'] },
    { id: '20261209000023_INC', status: 'pending', title: '감지기 추가 U98', targets: ['tools/VibeManager/orch-usercheck.js'] }];
  const MD = new Map(D.map(p => [p.id, p])); const xd = Object.assign({}, x, { list: () => D, get: id => MD.get(id) });
  const od2 = B.focusPark(null, xd, D);
  chk('감지기 오판 고침 = 보류 안 함, 다른 코드가 섞이거나 오판이 아닌 감지기 안 = 보류', B.detFix(D[0]) && !B.detFix(D[1]) && !B.detFix(D[2]) && !D[0].park && !od2.includes(D[0].id) && !!D[1].park && !!D[2].park, [od2, D.map(p => !!p.park)]);
  const q2 = rq(); for (const r of q2) r.ids = (r.ids || []).filter(id => !MD.has(id)); fs.writeFileSync(RQ, JSON.stringify(q2)); }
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
  // 2026-12-10 사용자 지시: 다단계 안의 하위 안(plan = 부모 id)은 부모가 배치 순서에 있으면 보류하지 않음, 이미 보류된 하위 안은 풀어 목록 끝에
  try { fs.unlinkSync(path.join(od, 'batch.json')); } catch { }
  const par = { id: '20261204000001_VISION', status: 'planned', title: '부모 다단계 안', targets: ['tools/Docs/p.py'] };
  const ch1 = { id: '20261209000011_SELF', status: 'pending', title: '문서 도구 하위 · 단계 1', targets: ['tools/Docs/q.py'], plan: par.id, planStep: 1 };
  const ch2 = { id: '20261209000012_SELF', status: 'pending', title: '문서 도구 하위 · 단계 1', targets: ['tools/Docs/r.py'], plan: par.id, planStep: 1, park: { group: '보완' }, autoWaitMs: Date.now() + 9e9, waitNote: '보완 프로젝트로 재취합(프로젝트 추가 뒤 진행)' };
  const ch3 = { id: '20261209000013_SELF', status: 'pending', title: '문서 도구 다른 부모', targets: ['tools/Docs/s.py'], plan: '20261204000099_VISION', planStep: 1 };
  const PL = [par, ch1, ch2, ch3]; const ML = new Map(PL.map(p => [p.id, p])); const xl = { list: () => PL, get: id => ML.get(id), save() { }, eligible: () => true, now: Date.now(), say() { } };
  fs.writeFileSync(RQ, JSON.stringify([{ id: 'BQR2', after: 'Doc/none2/GATE', title: '보완 프로젝트: 보완', text: 'r', ids: [ch2.id], origin: 'regroup', unpark: true, sessions: [], group: '보완' }]));
  const stp = { id: 'BTEST', topic: '요청', phase: 'run', at: '', ms: Date.now(), newMs: Date.now(), ids: [par.id], order: [par.id], deferred: [], planTries: 0, runMs: Date.now(), lastEndMs: Date.now(), endedN: 0 };
  const outP = B.focusPark(stp, xl, PL);
  chk('하위 안 = 부모가 배치 순서에 있으면 보류 안 함, 부모가 순서에 없는 하위 안은 종전대로 보류', !outP.includes(ch1.id) && !ch1.park && outP.includes(ch3.id) && !!ch3.park, [outP, !!ch1.park, !!ch3.park]);
  fs.writeFileSync(path.join(od, 'batch.json'), JSON.stringify(stp));
  await B.tick({ list: () => PL, get: id => ML.get(id), save() { }, eligible: () => true, say() { }, chainNext: false, agent: null }); const s3 = B.state();
  chk('배치 실행 중 = 부모가 순서에 있는 하위 안을 목록 끝에, 보류된 하위 안은 보류 풀고 재취합 요청 ids 에서 뺌', s3 && s3.order.join() === [par.id, ch1.id, ch2.id].join() && !ch2.park && !ch2.autoWaitMs && ch2.waitNote === '' && !rq()[0].ids.includes(ch2.id) && !s3.order.includes(ch3.id), [s3 && s3.order, ch2, rq()[0].ids]);
  const src = fs.readFileSync(path.join(dir, 'orch-selfcheck.js'), 'utf8');
  chk('자동 반영 대기 목록에서 보류 안 뺌', /p\.status === 'pending' && !p\.autoTried && !p\.park && \(/.test(src));
  // 2026-12-09 개선안 20261209073902_INC: 묶음에 남은 1건이 보류 안이면 closeIfDone 이 BATCH JOB 을 닫음. 보류가 없으면 닫지 않음
  { const bf = path.join(od, 'batch.json'); fs.writeFileSync(RQ, '[]'); const a1 = { id: 'DN1', status: 'applied', title: '반영한 안', targets: ['tools/Docs/d.py'] }; const pk = { id: '20261205151600_SELF', status: 'pending', title: '보류 안', targets: ['tools/Docs/e.py'], park: { group: 'SAMWON·PB 상세' }, autoWaitMs: Date.parse('2027-02-03T07:02:00+09:00') };
    const L = [a1, pk]; const ML2 = new Map(L.map(p => [p.id, p])); const xc = { list: () => L, get: id => ML2.get(id), save() { }, eligible: () => true, say() { } };
    const bj = () => fs.writeFileSync(bf, JSON.stringify({ id: 'BPK', topic: '요청', phase: 'run', at: '2026-12-09 07:00:00', ms: Date.now() - 3600000, newMs: Date.now() - 3600000, ids: L.map(p => p.id), order: L.map(p => p.id), deferred: [], planTries: 0, runMs: Date.now() - 3600000, lastEndMs: Date.now() - 1800000, endedN: 1 }));
    const keep = pk.park; delete pk.park; bj(); const r0 = await B.closeIfDone(xc); chk('보류 아닌 대기 안이 남음 = 닫지 않음', r0 === null && fs.existsSync(bf), r0);
    pk.park = keep; const r1 = await B.closeIfDone(xc); const md = fs.readFileSync(path.join(od, 'batches', 'BPK.md'), 'utf8');
    chk('남은 1건이 보류 안 = BATCH JOB 닫음, 기록 상태 칸 = 보완 프로젝트로 보류', r1 && r1.phase === 'closed' && !fs.existsSync(bf) && /20261205151600_SELF \| 보류 안 \| 보완 프로젝트로 보류/.test(md), [r1, md.slice(0, 400)]); }
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  { const pk = { id: '20261205151600_SELF', status: 'pending', park: { group: 'SAMWON·PB 상세' }, autoWaitMs: Date.now() + 9e9 }; const xx = Object.assign({}, x, { get: id => (id === pk.id ? pk : M.get(id)) });
    chk('2026-12-09 보류 안 = BATCH JOB 끝 사유 = 보완 프로젝트로 보류(목록에 들어도 정체 안 함), 보류 풀리면 다시 끝 아님', B._ended(pk, xx) === '보완 프로젝트로 보류' && B._ended(Object.assign({}, pk, { park: undefined, autoWaitMs: 0 }), xx) === '', B._ended(pk, xx)); }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });

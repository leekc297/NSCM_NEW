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
// 개선안 20261209043731_SELF: 사다리가 낸 L3, L4 구조 안은 재취합 보류에서 빼고, 이미 보류된 것은 보류를 풀어 반영 줄에 세움
{ const keep = fs.readFileSync(RQ, 'utf8'); const PN = '보완 프로젝트로 재취합(프로젝트 추가 뒤 진행)'; const KEY = '근거 · 진단 사다리 묶음 L3|usercheck|U3'; const RS = { rules: ['R12|S13|U3|idleInc'], funcs: [], events: [] };
  const mk = (id, o) => Object.assign({ id, status: 'pending', title: '대기 사유 기록', targets: ['tools/VibeManager/orch-agent.js'], selfKey: '', ms: Date.now() }, o);
  const pk = by => ({ park: { group: '보완', at: '2026-12-04 03:10:00', by, from: '새 대기 안' }, autoWaitMs: Date.now() + 9e9, waitNote: PN });
  const VR = 'VMO(재취합 규칙)'; const ids3 = ['20261204030244_SELF', '20261204030245_SELF', '20261205140427_SELF'];
  const go = (L, reqIds, noReq) => { fs.writeFileSync(RQ, JSON.stringify(noReq ? [] : [{ id: 'BQR', after: 'Doc/none/GATE', title: '보완 프로젝트: 보완', text: 'r', ids: reqIds || [], origin: 'regroup', unpark: true, sessions: [], group: '보완' }]));
    const m = new Map(L.map(p => [p.id, JSON.parse(JSON.stringify(p))])); const saved = []; const ev = []; const E = require(path.join(dir, 'orch-events')); const e0 = E.emit; E.emit = (t, d) => { ev.push([t, d]); };
    let o; try { o = B.focusPark(null, Object.assign({}, x, { now: Date.now(), list: () => L, get: id => m.get(id), save: q => saved.push(q.id) }), L); } finally { E.emit = e0; }
    return { o, m, saved, ev, rq: noReq ? [] : rq()[0].ids }; };
  const a1 = mk('a1', { level: 'L3', recurSig: RS }); const a2 = mk('a2', { level: 'L3', evidence: KEY }); const a3 = mk('a3', { level: 'L4', evidence: '근거 · 진단 사다리 묶음 L4|struct|usercheck|U3' }); const ra = go([a1, a2, a3]);
  chk('(가) 사다리 L3, L4 새 대기 안(재발 서명 또는 묶음 key) = 보류 0건', ra.o.length === 0 && ra.saved.length === 0 && [a1, a2, a3].every(p => B.urgent(p)), [ra.o, ra.saved]);
  const b3 = ids3.map(id => mk(id, Object.assign({ level: 'L3', evidence: KEY, recurSig: RS }, pk(VR)))); const rb = go(b3, [...ids3, 'other']);
  chk('(나) 재취합 규칙으로 보류된 사다리 안 3건 = 보류 해제 3건, 요청 ids 에서 3건 빠짐', rb.o.length === 0 && ids3.every(id => { const q = rb.m.get(id); return !q.park && !q.autoWaitMs && q.waitNote === ''; }) && b3.every(p => !p.park && !p.autoWaitMs) && rb.rq.join() === 'other' && rb.saved.length === 3, [rb.saved, rb.rq]);
  chk('(나) ladder.unpark 이벤트에 id 3건', rb.ev.filter(e => e[0] === 'ladder.unpark').length === 1 && rb.ev[0][1].ids.join() === ids3.join(), rb.ev);
  const c1 = mk('c1'); const c2 = mk('c2', { level: 'L3' }); const c3 = mk('c3', { level: 'L2', recurSig: RS, evidence: KEY }); const rc = go([c1, c2, c3]);
  chk('(다) level 없는 보완 안, 서명과 묶음 key 가 없는 L3, L2 안 = 종전대로 보류', rc.o.join() === 'c1,c2,c3' && rc.rq.join() === 'c1,c2,c3' && !!rc.m.get('c1').park, [rc.o, rc.rq]);
  const d1 = mk('d1', Object.assign({ level: 'L3', recurSig: RS, userHold: true }, pk(VR))); const d2 = mk('d2', { level: 'L3', recurSig: RS, userHold: true }); const d3 = mk('d3', Object.assign({ level: 'L3', recurSig: RS }, pk('사용자 지시(VMA 16:00)'))); const d4 = mk('d4', Object.assign({ level: 'L3', recurSig: RS }, pk('VMO(시간 초과 보류)'))); const d5 = mk('d5', Object.assign({ level: 'L3', recurSig: RS }, pk(VR), { status: 'rejected' }));
  const before = JSON.stringify([d1, d2, d3, d4, d5]); const rd = go([d1, d2, d3, d4, d5], ['d1', 'd3', 'd4']);
  chk('(라) 사용자가 보류한 안(userHold), 다른 사유로 보류한 안, 끝난 안 = 변화 없음', rd.saved.length === 0 && rd.o.length === 0 && rd.ev.length === 0 && rd.rq.join() === 'd1,d3,d4' && JSON.stringify([d1, d2, d3, d4, d5]) === before, [rd.saved, rd.rq]);
  fs.writeFileSync(RQ, keep); }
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
  // 개선안 20261212221406_SELF: 게이트를 막는 시험만 고치는 안 = BATCH JOB 마무리까지 미루지 않음, 같은 시험을 고치는 대기 안은 1건으로
  { const TF = 'tools/VibeManager/test/t_offthread.js'; const RF = path.join(od, 'selfcheck', 'result.json'); fs.mkdirSync(path.dirname(RF), { recursive: true });
    const s2 = keys => { fs.writeFileSync(RF, JSON.stringify({ checks: { S2: { items: keys.map(k => ({ level: 'fail', key: `S2|${k}` })) } } })); const t = new Date(Date.now() - 1000 * (9 - keys.length)); fs.utimesSync(RF, t, t); };
    const T0 = Date.parse('2026-12-10T18:40:11+09:00'); const mkp = (id, n, o) => Object.assign({ id, status: 'pending', title: `제목 ${id}`, targets: [TF], ms: T0 + n * 60000, before_after: `내용 ${id}`, verify: `확인 ${id}`, history: [] }, o);
    const set = L => { const m = new Map(L.map(p => [p.id, p])); return { list: () => L, get: id => m.get(id), save() { }, eligible: () => true, say() { }, chainNext: false, agent: null }; };
    const run = async L => { fs.writeFileSync(RQ, '[]'); fs.writeFileSync(path.join(od, 'batch.json'), JSON.stringify({ id: 'BGATE', topic: '보완', phase: 'run', at: '', ms: Date.now(), newMs: Date.now(), ids: ['in1'], order: ['in1'], deferred: [], planTries: 0, runMs: Date.now(), lastEndMs: Date.now(), endedN: 0 })); await B.tick(set(L)); };
    const in1 = () => mkp('in1', 0, { targets: ['tools/Docs/a.py'] });
    const four = () => [mkp('20261210184011_INC', 0), mkp('20261210192344_SELF', 43, { selfKey: 'FU|20261203071837_SELF' }), mkp('20261210193749_SELF', 57, { selfKey: 'FU|20261204090822_INC' }), mkp('20261210220927_INC', 209)];
    const urg = p => !!(B.urgent && B.urgent(p));
    s2(['t_offthread.js']);
    const a = mkp('20261210184011_INC', 0); const mix = mkp('mix', 1, { targets: [TF, 'tools/VibeManager/orch-usercheck.js'] }); const other = mkp('other', 2, { targets: ['tools/VibeManager/test/t_packs.js'] }); const other2 = mkp('other2', 3, { targets: ['tools/VibeManager/test/t_packs.js'] });
    const auto = mkp('auto', 4, { targets: ['tools/Docs/z.py', TF], testsAdded: [TF] }); const held = mkp('held', 5, { batchWait: 'BOLD', autoWaitMs: Date.now() + 9e5, waitNote: 'BATCH JOB BOLD 마무리 뒤 일괄 진행', targets: [TF, 'tools/VibeManager/test/t_x2.js'] });
    const L1 = [in1(), a, mix, other, other2, auto, held]; await run(L1);
    chk('① 게이트를 막는 시험만 고치는 안 = urgent, batchWait 안 붙음, 반영 차례 맨 앞', urg(a) && !a.batchWait && !a.autoWaitMs && B.pick(L1)[0] === a, [a, B.pick(L1).map(p => p.id)]);
    chk('① 이미 붙은 batchWait 는 풀림', urg(held) && !held.batchWait && !held.autoWaitMs && held.waitNote === '', held);
    chk('③ 코드가 섞인 안, 자동으로 더한 시험만 겹치는 안 = 종전대로 미룸', [mix, auto].every(p => !urg(p) && p.batchWait === 'BGATE'), [mix, auto]);
    chk('통과하는 시험만 고치는 안 = 미루고, 같은 파일이어도 합치지 않음', [other, other2].every(p => p.batchWait === 'BGATE' && p.status === 'pending'), [other, other2]);
    const L2 = [in1(), ...four().reverse()]; for (const p of L2.slice(1)) { p.batchWait = 'B20261203_REGROUP_R'; p.autoWaitMs = Date.now() + 9e5; } await run(L2); const k = L2.find(p => p.id === '20261210184011_INC'); const sup = L2.filter(p => p.status === 'superseded');
    chk('② 같은 대상 안 4건 = 먼저 올라온 1건만 남고 3건 supersededBy, 이력 1줄씩', k.status === 'pending' && !k.batchWait && sup.length === 3 && sup.every(p => p.supersededBy === k.id && p.history.length === 1) && k.history.length === 1 && B.pick(L2.filter(p => p.status === 'pending'))[0] === k, L2);
    chk('② 닫은 안의 제목, 변경 내용, 검증은 남는 안에 붙음', sup.length === 3 && sup.every(p => k.before_after.includes(`[합친 안 ${p.id}] ${p.title}: 내용 ${p.id} / 검증: 확인 ${p.id}`)), k.before_after);
    const L3 = [in1(), mkp('m1', 0), mkp('m2', 1, { plan: 'PX' }), mkp('m3', 2, { heldFollowups: [{ title: 'f' }] })]; await run(L3);
    chk('② 단계 원장 하위 안, 보관한 추가 항목이 있는 안 = 합치지 않음', L3.every(p => p.status === 'pending' && !p.supersededBy), L3);
    // 개선안 20261204044432_VISION_2: 시한 있는 문장 규칙 정리 안(S11|L1)은 재취합 보류와 마무리 뒤 미룸에서 뺌
    { const SF = ['tools/VibeManager/orch-selfcheck.js']; const st1 = mkp('st1', 1, { selfKey: 'S11|L1', targets: SF }); const st2 = mkp('st2', 2, { selfKey: 'S11|L1', targets: SF, batchWait: 'BOLD', autoWaitMs: Date.now() + 9e5, waitNote: 'BATCH JOB BOLD 마무리 뒤 일괄 진행' }); const s9 = mkp('s9', 3, { selfKey: 'S9|x', targets: SF }); const s11f = mkp('s11f', 4, { selfKey: 'S11|extension.js', targets: SF });
      const L4 = [in1(), st1, st2, s9, s11f]; await run(L4);
      chk('문장 규칙 정리 안(S11|L1) = urgent, batchWait 안 붙고 이미 붙은 것은 풀림, 반영 차례 맨 앞. S9, 다른 S11 = 미룸', urg(st1) && !st1.batchWait && !st2.batchWait && !st2.autoWaitMs && st2.waitNote === '' && B.pick(L4).map(p => p.id).join() === 'st1,st2,in1' && [s9, s11f].every(p => !urg(p) && p.batchWait === 'BGATE'), [L4, B.pick(L4).map(p => p.id)]);
      fs.writeFileSync(RQ, JSON.stringify([{ id: 'BQR3', after: 'Doc/none3/GATE', title: '보완 프로젝트: 보완', text: 'r', ids: [], origin: 'regroup', unpark: true, sessions: [], group: '보완' }]));
      const p1 = mkp('p1', 1, { selfKey: 'S11|L1', targets: SF }); const p2 = mkp('p2', 2, { selfKey: 'S9|x', targets: SF }); const o4 = B.focusPark(null, Object.assign({ now: Date.now() }, set([p1, p2])), [p1, p2]);
      chk('재취합 보류 = S11|L1 은 빼고 S9 는 종전대로 보류', o4.join() === 'p2' && !p1.park && !!p2.park, [o4, p1, p2]); }
    // 개선안 20261214214914_SELF: 실패 중인 S1, S2, S4 점검의 사건(sig R12|<key>, 끝나지 않음)에 연결된 안(사건의 proposal) = 대상이 시험 파일이 아니어도 urgent
    { const ID = path.join(od, 'incidents'); fs.mkdirSync(ID, { recursive: true }); const inc = (n, sig, status, proposal) => fs.writeFileSync(path.join(ID, `${n}.json`), JSON.stringify({ id: n, rule: 'R12', sig, status, proposal, ms: Date.now() }));
      const RF = path.join(od, 'selfcheck', 'result.json'); fs.writeFileSync(RF, JSON.stringify({ checks: { S1: { items: [{ level: 'fail', key: 'S1|orch-z.js' }] }, S2: { items: [{ level: 'fail', key: 'S2|t_packs.js' }, { level: 'fail', key: 'S2|t_y2.js' }, { level: 'warn', key: 'S2|flaky|t_f.js' }] }, S4: { items: [{ level: 'fail', key: 'S4|q' }] } } })); const t9 = new Date(Date.now() + 5000); fs.utimesSync(RF, t9, t9);
      inc('20261213_172713_R12_ALL', 'R12|S2|t_packs.js', 'acting', 'g1'); inc('20261213_180000_R12_ALL', 'R12|S2|t_y2.js', 'acting', 'g2'); inc('20261213_180001_R12_ALL', 'R12|S2|t_none.js', 'acting', 'g4');
      inc('20261213_180002_R12_ALL', 'R12|S2|flaky|t_f.js', 'acting', 'g5'); inc('20261213_180003_R12_ALL', 'R12|S4|q', 'resolved', 'g6'); inc('20261213_180004_R12_ALL', 'R12|S1|orch-z.js', 'acting', 'g7');
      const GL = ['tools/packs/domain/scm/glossary.csv']; const OJ = ['tools/VibeManager/orch-usercheck.js']; const w = { batchWait: 'B20261212_102540', autoWaitMs: Date.now() + 9e5, waitNote: 'BATCH JOB B20261212_102540 마무리 뒤 일괄 진행' };
      const g1 = mkp('g1', 1, Object.assign({ incident: '', selfKey: 'FU|20261209005116_SELF', targets: GL }, w)); const g2 = mkp('g2', 2, { targets: OJ }); const g3 = mkp('g3', 3, { incident: '20261213_172713_R12_ALL', selfKey: 'FU|g1', targets: GL });
      const g4 = mkp('g4', 4, { targets: GL }); const g5 = mkp('g5', 5, { targets: GL }); const g6 = mkp('g6', 6, { targets: GL }); const g7 = mkp('g7', 7, Object.assign({ targets: OJ, park: { group: '보완' } }, w)); const g8 = mkp('g8', 8, { targets: GL });
      const L5 = [in1(), g1, g2, g3, g4, g5, g6, g7, g8];
      fs.writeFileSync(RQ, '[]'); fs.writeFileSync(path.join(od, 'batch.json'), JSON.stringify({ id: 'BGATE', topic: '보완', phase: 'run', at: '', ms: Date.now(), newMs: Date.now(), ids: ['in1'], order: ['in1'], deferred: ['g1'], planTries: 0, runMs: Date.now(), lastEndMs: Date.now(), endedN: 0 })); await B.tick(set(L5));
      const sd = () => (JSON.parse(fs.readFileSync(path.join(od, 'batch.json'), 'utf8')).deferred || []); const pk5 = B.pick(L5).map(p => p.id);
      chk('가) 실패 중인 S2|t_packs.js 사건의 proposal 안(incident 빈칸, 대상 glossary.csv) = urgent, batchWait, autoWaitMs 풀림, deferred 에서 빠짐, 반영 차례 맨 앞', urg(g1) && !g1.batchWait && !g1.autoWaitMs && !sd().includes('g1') && ['g1', 'g2'].includes(pk5[0]) && pk5.indexOf('g1') < pk5.indexOf('in1'), [g1, sd(), pk5]);
      chk('나) 대상에 orch-*.js 가 있는 같은 모양의 안 = urgent, 미루지 않음', urg(g2) && !g2.batchWait && !sd().includes('g2'), [g2, sd()]);
      chk('다) 같은 사건의 추가 항목 안(사건의 proposal 아님) = 미룸', !urg(g3) && g3.batchWait === 'BGATE', g3);
      chk('라) result.json 에 key 없음, 마) warn 흔들림 항목, 바) 사건 resolved = 미룸', [g4, g5, g6].every(p => !urg(p) && p.batchWait === 'BGATE'), [g4, g5, g6]);
      chk('사) 보류(park) 안 = park, batchWait 그대로', !!g7.park && g7.batchWait === 'B20261212_102540' && !!g7.autoWaitMs, g7);
      inc('20261213_172713_R12_ALL', 'R12|S2|t_packs.js', 'acting', 'g8'); fs.writeFileSync(path.join(od, 'batch.json'), JSON.stringify({ id: 'BGATE', topic: '보완', phase: 'run', at: '', ms: Date.now(), newMs: Date.now(), ids: ['in1'], order: ['in1'], deferred: [], planTries: 0, runMs: Date.now(), lastEndMs: Date.now(), endedN: 0 })); g8.batchWait = 'BGATE'; g8.autoWaitMs = Date.now() + 9e5; await B.tick(set(L5));
      chk('아) tick 사이에 사건의 proposal 이 g1 → g8 로 바뀜 = 다음 tick 에서 g8 만 urgent, batchWait 풀림', urg(g8) && !urg(g1) && !g8.batchWait, [g8.batchWait, urg(g1)]);
      fs.rmSync(ID, { recursive: true, force: true }); }
    s2([]); const iso = ms => new Date(ms).toISOString(); const bad = ms => mkp('20261202152255_INC', 0, { status: 'superseded', targets: ['tools/VibeManager/orch-agent.js'], gate: { ok: false, newBad: ['S2 t_offthread.js 실패: exit 1'] }, history: [{ at: iso(ms), what: '반영 실패. 게이트에서 새로 어긋난 항목 1건' }] });
    const now = Date.now(); const c = mkp('c', 1); const fx = mkp('fx', 0, { status: 'applied', appliedMs: now - 1000 });
    const u = L => { if (B.noteBad) B.noteBad(L, now); return urg(c); };
    chk('최근 반영 실패 newBad 에 나온 시험 = urgent. 7일 지남, 그 뒤 그 시험을 고친 안이 반영됨, 기록 없음 = 아님', u([bad(now - 3600000)]) && !u([bad(now - 8 * 86400000)]) && !u([bad(now - 3600000), fx]) && !u([])); try { fs.unlinkSync(path.join(od, 'batch.json')); } catch { } }
  const src = fs.readFileSync(path.join(dir, 'orch-selfcheck.js'), 'utf8');
  chk('자동 반영 대기 목록에서 보류 안 뺌', /p\.status === 'pending' && !p\.autoTried && !p\.park && \(/.test(src));
  // 2026-12-09 개선안 20261209073902_INC: 묶음에 남은 1건이 보류 안이면 closeIfDone 이 BATCH JOB 을 닫음. 보류가 없으면 닫지 않음
  { const bf = path.join(od, 'batch.json'); fs.writeFileSync(RQ, '[]'); const a1 = { id: 'DN1', status: 'applied', title: '반영한 안', targets: ['tools/Docs/d.py'] }; const pk = { id: '20261205151600_SELF', status: 'pending', title: '보류 안', targets: ['tools/Docs/e.py'], park: { group: 'SAMWON·PB 상세' }, autoWaitMs: Date.parse('2027-02-03T07:02:00+09:00') };
    const L = [a1, pk]; const ML2 = new Map(L.map(p => [p.id, p])); const xc = { list: () => L, get: id => ML2.get(id), save() { }, eligible: () => true, say() { } };
    const bj = () => fs.writeFileSync(bf, JSON.stringify({ id: 'BPK', topic: '요청', phase: 'run', at: '2026-12-09 07:00:00', ms: Date.now() - 3600000, newMs: Date.now() - 3600000, ids: L.map(p => p.id), order: L.map(p => p.id), deferred: [], planTries: 0, runMs: Date.now() - 3600000, lastEndMs: Date.now() - 1800000, endedN: 1 }));
    const keep = pk.park; delete pk.park; bj(); const r0 = await B.closeIfDone(xc); chk('보류 아닌 대기 안이 남음 = 닫지 않음', r0 === null && fs.existsSync(bf), r0);
    pk.park = keep; const r1 = await B.closeIfDone(xc); const md = fs.readFileSync(path.join(od, 'batches', 'BPK.md'), 'utf8');
    chk('남은 1건이 보류 안 = BATCH JOB 닫음, 기록 상태 칸 = 보완 프로젝트로 보류', r1 && r1.phase === 'closed' && !fs.existsSync(bf) && /20261205151600_SELF \| 보류 안 \| 보완 프로젝트로 보류/.test(md), [r1, md.slice(0, 400)]); }
  // 2026-12-14 개선안 20261210045513_SELF(R464): 제외 원장(user_excluded.json) 낱말이 든 대기 안은 자동 묶음, 미룬 항목, 재취합, 요청 범위에서 빠짐
  { const bf = path.join(od, 'batch.json'); const ef = path.join(od, 'user_excluded.json'); const clr = () => { try { fs.unlinkSync(bf); } catch { } };
    const mk = () => [{ id: 'EX1', status: 'pending', title: '파워빌더 해석기 보완', targets: ['tools/Docs/a.py'] }, { id: 'EX2', status: 'pending', title: '해석기 보완', targets: ['tools/packs/powerbuilder/a.js'] }, { id: 'EX3', status: 'pending', title: '문서 도구 보완', targets: ['tools/Docs/b.py'], evidence: '파워빌더 낱말이 근거에만 있음' }, { id: 'EX4', status: 'pending', title: '파워빌더 시험 실패', targets: ['tools/Docs/c.py'], approvedWait: true }];
    const xe = L => ({ list: () => L, get: id => L.find(p => p.id === id), save() { }, eligible: () => true, say() { }, chainNext: false, agent: null });
    const led = on => (on ? fs.writeFileSync(ef, JSON.stringify({ topics: [{ words: ['파워빌더', 'PowerBuilder'] }] })) : fs.rmSync(ef, { force: true }));
    const auto = async () => { clr(); fs.writeFileSync(RQ, '[]'); await B.tick(xe(mk())); const s = B.state(); return s ? s.ids.join() : ''; };
    led(false); const a0 = await auto(); led(true); const a1 = await auto();
    chk('R464 자동 묶음 = 원장 없으면 EX1~EX3, 있으면 제목, 대상 경로에 낱말 든 EX1, EX2 빠짐(근거에만 든 EX3 은 남음)', a0 === 'EX1,EX2,EX3' && a1 === 'EX3', [a0, a1]);
    const run = async (def) => { const L = [...mk(), { id: 'CUR', status: 'pending', title: '진행 중 안', targets: ['tools/Docs/z.py'] }]; const n = Date.now(); fs.writeFileSync(bf, JSON.stringify({ id: 'BEX', topic: '요청', phase: 'run', at: '', ms: n, newMs: n, ids: ['CUR'], order: ['CUR'], deferred: def, planTries: 0, runMs: n, lastEndMs: n, endedN: 0 })); await B.tick(xe(L)); return B.state().deferred.join(); };
    led(false); const d0 = await run([]); led(true); const d1 = await run(['EX1']);
    chk('R464 미룬 항목 = 제외 안 안 들어감, 이미 든 것은 뺌', d0 === 'EX1,EX2,EX3' && d1 === 'EX3', [d0, d1]);
    const req = async title => { clr(); fs.writeFileSync(RQ, JSON.stringify([{ id: 'BQE', title, text: 'r', ids: ['EX1', 'EX3'], sessions: [] }])); await B.tick(xe(mk())); const s = B.state(); return [s.ids.join(), s.scopeNote]; };
    const r1 = await req('보완 프로젝트: 보완'); const r2 = await req('PowerBuilder 상세 재개');
    chk('R464 요청 범위 = 제외 안은 사유와 함께 뺌, 제목이 그 주제인 요청은 그대로', r1[0] === 'EX3' && /EX1 사용자 제외 주제/.test(r1[1]) && r2[0] === 'EX1,EX3', [r1, r2]);
    clr(); const LF = mk(); fs.writeFileSync(RQ, JSON.stringify([{ id: 'BQR3', after: 'Doc/none9/GATE', title: '보완 프로젝트: 보완', text: 'r', ids: [], origin: 'regroup', unpark: true, sessions: [], group: '보완' }]));
    const o1 = B.focusPark(null, Object.assign(xe(LF), { now: Date.now() }), LF);
    const pr = B.intakePrompt({ req: { id: 'BQP', title: '대기 전체', text: 't', sessions: [], pending: true } }, Object.assign(xe(mk()), { now: Date.now() }));
    chk('R464 재취합 보류, 요청 대기 목록 글에도 제외 안 없음', o1.join() === 'EX3' && !LF[0].park && /"id":"EX3"/.test(pr) && !/"id":"EX[12]"/.test(pr), [o1]);
    chk('R464 사람이 승인한 안은 거르지 않음', B.exOut && !B.exOut(mk()[3], {}) && B.exOut(mk()[0], {}));
    led(false); clr(); fs.writeFileSync(RQ, '[]'); }
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  { const pk = { id: '20261205151600_SELF', status: 'pending', park: { group: 'SAMWON·PB 상세' }, autoWaitMs: Date.now() + 9e9 }; const xx = Object.assign({}, x, { get: id => (id === pk.id ? pk : M.get(id)) });
    chk('2026-12-09 보류 안 = BATCH JOB 끝 사유 = 보완 프로젝트로 보류(목록에 들어도 정체 안 함), 보류 풀리면 다시 끝 아님', B._ended(pk, xx) === '보완 프로젝트로 보류' && B._ended(Object.assign({}, pk, { park: undefined, autoWaitMs: 0 }), xx) === '', B._ended(pk, xx)); }
  // 개선안 20261213213047_SELF: 대체한 안이 보류 = 카드 셈(shownEnded)은 끝, endedN 셈(ended)은 끝 아님
  { const S = [{ id: 's1', status: 'applied' }, { id: 's2', status: 'applied' }, { id: 's3', status: 'superseded', supersededBy: 's5' }, { id: 's4', status: 'pending' }, { id: 's5', status: 'pending', park: { group: '보완' }, autoWaitMs: Date.now() + 9e9 }];
    const MS = new Map(S.map(p => [p.id, p])); const xs = Object.assign({}, x, { get: id => MS.get(id) }); const ord = ['s1', 's2', 's3', 's4'];
    const shown = ord.filter(id => B._shownEnded(id, xs)).length; const endN = ord.filter(id => B._ended(MS.get(id), xs)).length;
    chk('대체한 안이 보류 = 카드 셈 shownN 3/4, endedN 2', shown === 3 && endN === 2, [shown, endN, ord.map(id => B._ended(MS.get(id), xs))]); }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });

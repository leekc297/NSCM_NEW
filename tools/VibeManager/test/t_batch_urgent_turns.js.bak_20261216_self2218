// 2026-12-15 사용자 지시 시험. BATCH JOB B20261212_192227 1번 항목(20261212192224_VISION)이 23:03~23:30 긴급 안 3건(재발 표시 L3)에 밀려 반영 차례에 오르지 못함
//   ① 목록 항목이 끝난 뒤 반영된 긴급 안이 없으면 = 종전 순서(긴급 안 앞)
//   ② 긴급 안 1건 반영 뒤(urgentN 1) = 목록 항목이 재발 긴급 안보다 앞, 게이트를 막는 안(S2)은 그대로 맨 앞
//   ③ 목록 항목이 끝나면(lastEndMs 갱신) urgentN 0 으로 돌아감
//   ④ orch.batchUrgentTurns 0 = 종전 순서
//   ⑤ orch-agent withLock, release 가 자리를 놓을 때 agent_queue.json 실행 중 표시를 지움
//   ⑥ selfKey 없는 사건 안도 자가진단 S2 실패 시험만 고치면 게이트를 막는 안(맨 앞), 그 시험이 통과하면 아님
//   사용: node test/t_batch_urgent_turns.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'burg-')); const vibeDir = path.join(root, '.vibe'); const od = path.join(vibeDir, 'orch');
fs.mkdirSync(path.join(od, 'batches'), { recursive: true }); fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true });
const HJ = path.join(root, 'tools', 'Harness', 'harness.json'); fs.writeFileSync(HJ, JSON.stringify({ orch: { batchMode: true } }));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x === undefined ? '' : x).slice(0, 400)); if (!c) ok = false; };
const now = Date.now(); const store = new Map(); const put = p => store.set(p.id, JSON.parse(JSON.stringify(p)));
const copy = p => (p ? JSON.parse(JSON.stringify(p)) : null);
const x = () => ({ list: () => [...store.values()].map(copy), get: id => copy(store.get(id)), save: p => put(p), eligible: () => true, now: Date.now(), say() { }, chainNext: false });
const B = require(path.join(dir, 'orch-batch')); B.init({ paths: () => ({ root, vibeDir }) });
const pend = () => [...store.values()].filter(p => p.status === 'pending');
const ids = () => B.pick(pend()).map(p => p.id).join(',');
const bj = o => fs.writeFileSync(path.join(od, 'batch.json'), JSON.stringify(Object.assign({ id: 'BX', topic: '요청', phase: 'run', at: '2026-12-15 23:00:24', ids: ['A1', 'A2'], order: ['A1', 'A2'], deferred: [], runMs: now - 3600000, lastEndMs: now - 3600000, endedN: 0, deps: {} }, o)));
const bjr = () => JSON.parse(fs.readFileSync(path.join(od, 'batch.json'), 'utf8'));
(async () => {
  put({ id: 'A1', status: 'pending', targets: ['a1.js'] }); put({ id: 'A2', status: 'pending', targets: ['a2.js'] });
  put({ id: 'R1', status: 'pending', level: 'L3', recurSig: { rules: [] }, targets: ['r1.js'] });
  put({ id: 'G1', status: 'pending', selfKey: 'S2|test|t_x.js', targets: ['g1.js'] });
  bj();
  await B.tick(x()); chk('① 반영된 긴급 안 없음 = urgentN 0', bjr().urgentN === 0, bjr());
  chk('① 종전 순서(긴급 안 들어온 순서, 목록 항목)', ids() === 'R1,G1,A1,A2', ids());
  put({ id: 'R0', status: 'applied', appliedMs: Date.now() - 1000, level: 'L3', recurSig: { rules: [] }, targets: ['r0.js'] });
  put({ id: 'G0', status: 'applied', appliedMs: Date.now() - 1000, selfKey: 'S2|test|t_y.js', targets: ['g0.js'] });
  await B.tick(x()); const s2 = bjr();
  chk('② 재발 긴급 안 1건만 셈(게이트 막는 안 G0 제외)', s2.urgentN === 1 && s2.urgentIds.join() === 'R0', s2);
  chk('② 목록 항목이 재발 긴급 안 앞, 게이트 막는 안은 맨 앞', ids() === 'G1,A1,A2,R1', ids());
  chk('② 끝난 항목 없음 = BATCH JOB 그대로 run', s2.phase === 'run' && s2.endedN === 0, s2);
  put(Object.assign(store.get('A1'), { status: 'applied', appliedMs: Date.now() }));
  await new Promise(r => setTimeout(r, 5)); await B.tick(x()); const s3 = bjr();
  chk('③ 목록 항목 A1 끝 = urgentN 0', s3.endedN === 1 && s3.urgentN === 0, s3);
  chk('③ 종전 순서로 돌아감', ids() === 'R1,G1,A2', ids());
  bj({ urgentN: 1 }); fs.writeFileSync(HJ, JSON.stringify({ orch: { batchMode: true, batchUrgentTurns: 0 } }));
  chk('④ batchUrgentTurns 0 = 종전 순서', B.urgentTurns() === 0 && ids() === 'R1,G1,A2', ids());
  fs.writeFileSync(HJ, JSON.stringify({ orch: { batchMode: true } })); chk('④ 값 없음 = 기본 1', B.urgentTurns() === 1);
  // ⑥ 개선안 20261216000304_INC: selfKey 없는 사건 안(20261215230914_INC, 대상 t_backup_push.js 1개)이 목록 항목 앞에 선 근거 = 자가진단 S2 실패 시험만 고치는 안(gateBlockFix)
  fs.mkdirSync(path.join(od, 'selfcheck'), { recursive: true }); const RJ = path.join(od, 'selfcheck', 'result.json');
  fs.writeFileSync(RJ, JSON.stringify({ checks: { S2: { items: [{ key: 'S2|t_z.js', level: 'fail' }] } } }));
  put({ id: 'I1', status: 'pending', source: 'incident', incident: 'X_R12_ALL', recurSig: { rules: ['R12|S2|t_z.js'] }, targets: ['tools/VibeManager/test/t_z.js'] });
  chk('⑥ 가) S2 실패 시험만 고치는 사건 안 = hardUrgent', B.gateBlockFix(store.get('I1')) && B.hardUrgent(store.get('I1')), store.get('I1'));
  chk('⑥ 나) 긴급 안 차례가 끝나도 목록 항목보다 앞', ids() === 'G1,I1,A2,R1', ids());
  fs.writeFileSync(RJ, JSON.stringify({ checks: { S2: { items: [] } } })); const fut = new Date(Date.now() + 60000); fs.utimesSync(RJ, fut, fut);
  chk('⑥ 다) 그 시험이 통과하면 hardUrgent 아님', !B.gateBlockFix(store.get('I1')) && !B.hardUrgent(store.get('I1')), store.get('I1'));
  store.delete('I1');
  // ⑤ 대기열 파일
  const p = { root, vibeDir, extDir: path.join(root, 'installed'), claude: 'none', claudeModel: '' };
  const ev = require(path.join(dir, 'orch-events')); const watch = require(path.join(dir, 'orch-watch')); const agent = require(path.join(dir, 'orch-agent'));
  ev.init(vibeDir); watch.init(p, {}); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [] });
  const QF = path.join(od, 'agent_queue.json'); const q = () => { try { return JSON.parse(fs.readFileSync(QF, 'utf8')); } catch { return null; } };
  const r = await agent.withLock('prop_T1', async () => { agent.saveQueue(); return { inside: q() }; });
  chk('⑤ 가) 자리를 잡은 동안 실행 중 표시가 적힘', Array.isArray(r.inside) && r.inside.some(e => e.id === 'prop_T1' && e.running), r);
  chk('⑤ 나) withLock 이 자리를 놓은 뒤 실행 중 표시 없음', Array.isArray(q()) && !q().some(e => e.running), q());
  const tok = agent.reserve('prop_T2'); chk('⑤ 다) reserve 자리 잡음', !!tok); agent.saveQueue();
  chk('⑤ 다) reserve 동안 실행 중 표시', (q() || []).some(e => e.id === 'prop_T2' && e.running), q());
  agent.release(tok); chk('⑤ 라) release 뒤 실행 중 표시 없음', Array.isArray(q()) && !q().some(e => e.running), q());
  try { agent.dispose && agent.dispose(); } catch { }
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e && e.stack); process.exit(1); });

// 2026-12-05 사용자 지시 '454행 수정' 시험. 12-05 15:09:05 BATCH JOB 마무리 때 그 처리 안에서 새로 '마무리 뒤 일괄' 표시가 붙은 179건이 풀리지 않고 대기 시한 15:29:05 로 남음
//   ① 마무리 때 표시가 있던 안 = 풀림 ② 같은 처리에서 새로 표시가 붙은 안 = 풀림 ③ 기록(batch_history.jsonl)에 released, lateMarked ④ 다른 묶음 표시는 그대로
//   ⑤ 개선안 20261209074443_INC: 실행 중 BATCH JOB 의 멈춤(U43, U46)을 고치는 안은 미루지 않음, 나머지 안은 종전처럼 미룸
//   ⑥ 개선안 20261215011818_INC: 사건 칸이 빈 자가진단 안은 selfKey(S13|U43|<id>)로 같은 판정을 함. 사례 20261215000632_SELF
//   사용: node test/t_batch_close_release.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bclose-')); const vibeDir = path.join(root, '.vibe'); const od = path.join(vibeDir, 'orch');
fs.mkdirSync(path.join(od, 'batches'), { recursive: true }); fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true });
fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { batchMode: true } }));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x === undefined ? '' : x).slice(0, 400)); if (!c) ok = false; };
const now = Date.now(); const store = new Map(); const put = p => store.set(p.id, JSON.parse(JSON.stringify(p)));
put({ id: 'A1', status: 'applied' });
put({ id: 'W1', status: 'pending', batchWait: 'BX', autoWaitMs: now + 15 * 60000, waitNote: 'BATCH JOB BX 마무리 뒤 일괄 진행' });
put({ id: 'W2', status: 'pending', batchWait: 'BX', autoWaitMs: now + 3 * 60000, waitNote: 'BATCH JOB BX 마무리 뒤 일괄 진행' });
put({ id: 'W3', status: 'pending' });
put({ id: 'W4', status: 'pending' });
put({ id: 'O1', status: 'pending', batchWait: 'BY', autoWaitMs: now + 15 * 60000, waitNote: 'BATCH JOB BY 마무리 뒤 일괄 진행', park: { group: 'g' } });
fs.writeFileSync(path.join(od, 'batch.json'), JSON.stringify({ id: 'BX', topic: '요청', phase: 'run', at: '2026-12-05 10:00:00', ids: ['A1'], order: ['A1'], deferred: ['W1', 'W2'], runMs: now - 3600000, lastEndMs: now - 60000, endedN: 0 }));
const B = require(path.join(dir, 'orch-batch')); B.init({ paths: () => ({ root, vibeDir }) });
const copy = p => (p ? JSON.parse(JSON.stringify(p)) : null);
const x = { list: () => [...store.values()].map(copy), get: id => copy(store.get(id)), save: p => put(p), eligible: () => true, now, say() { }, chainNext: false };
(async () => {
  const r = await B.tick(x);
  chk('마무리됨', r && r.phase === 'closed', r);
  chk('① 마무리 전 표시가 있던 안(W1, W2) = 풀림', ['W1', 'W2'].every(id => !store.get(id).batchWait && !store.get(id).autoWaitMs), ['W1', 'W2'].map(id => store.get(id)));
  chk('② 같은 처리에서 새로 표시가 붙은 안(W3, W4) = 풀림', ['W3', 'W4'].every(id => !store.get(id).batchWait && !store.get(id).autoWaitMs), ['W3', 'W4'].map(id => store.get(id)));
  chk('② 대기 문구도 지움', ['W1', 'W2', 'W3', 'W4'].every(id => !store.get(id).waitNote), ['W1', 'W3'].map(id => store.get(id).waitNote));
  const h = fs.readFileSync(path.join(od, 'batch_history.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l)).pop();
  chk('③ 기록 released 4, lateMarked 2', h.released === 4 && h.lateMarked === 2, h);
  chk('④ 다른 묶음(BY) 표시는 그대로', store.get('O1').batchWait === 'BY');
  // ⑤ 끝나지 않은 항목 1건을 둔 BX 실행 중
  const inc = (id, sig) => { fs.mkdirSync(path.join(od, 'incidents'), { recursive: true }); fs.writeFileSync(path.join(od, 'incidents', `${id}.json`), JSON.stringify({ id, sig })); };
  inc('I43', 'R12|S13|U43|BX'); inc('I46', 'R12|S13|U46|BX'); inc('IY', 'R12|S13|U43|BY'); inc('I3', 'R12|S13|U3|stuckProp');
  const OB = 'tools/VibeManager/orch-batch.js'; const UC = 'tools/VibeManager/orch-usercheck.js'; const T = 'tools/VibeManager/test/t_batch_close_release.js';
  const add = (id, incident, targets, o) => put(Object.assign({ id, status: 'pending', incident, targets }, o)); store.clear();
  add('R1', '', ['a.js']); add('S43', 'I43', [OB, T], { testsAdded: [T] }); add('S46', 'I46', [UC]); add('SM', 'I43', [UC, OB], { batchWait: 'BX', autoWaitMs: now + 900000, waitNote: 'BATCH JOB BX 마무리 뒤 일괄 진행' });
  add('NY', 'IY', [OB]); add('N3', 'I3', [OB]); add('NT', 'I43', [OB, 'tools/VibeManager/workbench.js']); add('NN', 'I없음', [OB]); add('NG', '', ['b.js']);
  const addK = (id, selfKey, targets, o) => add(id, '', targets, Object.assign({ selfKey }, o)); // ⑥ 사건 칸이 빈 자가진단 안
  addK('K43', 'S13|U43|BX', [OB, T]); addK('KW', 'S13|U43|BX', [OB], { batchWait: 'BX', autoWaitMs: now + 900000, waitNote: 'BATCH JOB BX 마무리 뒤 일괄 진행' });
  addK('KY', 'S13|U43|BY', [OB]); addK('K3', 'S13|U3|stuckProp', [OB]); addK('KT', 'S13|U43|BX', [OB, 'tools/VibeManager/workbench.js']);
  fs.writeFileSync(path.join(od, 'batch.json'), JSON.stringify({ id: 'BX', topic: '요청', phase: 'run', at: '2026-12-09 07:00:00', ids: ['R1'], order: ['R1'], deferred: [], runMs: now - 60000, lastEndMs: now - 60000, endedN: 0 }));
  const r5 = await B.tick(x); const of = ids => ids.map(id => store.get(id));
  chk('⑤ BX 실행 중 유지', r5 && r5.phase === 'run', r5);
  chk('⑤ BX 멈춤을 고치는 안(S43, S46) = 미루지 않음', of(['S43', 'S46']).every(p => !p.batchWait && p.autoWaitMs === undefined), of(['S43', 'S46']));
  chk('⑤ 이미 붙은 미룸 표시(SM)는 풀림', of(['SM']).every(p => !p.batchWait && !p.autoWaitMs && !p.waitNote), of(['SM']));
  chk('⑤ 다른 BATCH JOB, 다른 지적 번호, 다른 대상, 사건 파일 없음, 일반 안 = 종전처럼 미룸', of(['NY', 'N3', 'NT', 'NN', 'NG']).every(p => p.batchWait === 'BX' && p.autoWaitMs > now), of(['NY', 'N3', 'NT', 'NN', 'NG']));
  const late = id => { const p = store.get(id); return p.batchWait === 'BX' && p.autoWaitMs > now; };
  chk('⑥ 가) 사건 칸이 비고 selfKey 가 BX 멈춤인 안(K43) = 미루지 않음', !store.get('K43').batchWait && store.get('K43').autoWaitMs === undefined, of(['K43']));
  chk('⑥ 나) 이미 붙은 미룸 표시(KW)는 풀림', of(['KW']).every(p => !p.batchWait && !p.autoWaitMs && !p.waitNote), of(['KW']));
  chk('⑥ 다) selfKey 가 다른 BATCH JOB(KY) = 미룸', late('KY'), of(['KY']));
  chk('⑥ 라) selfKey 가 다른 지적 번호(K3) = 미룸', late('K3'), of(['K3']));
  chk('⑥ 마) 다른 대상이 섞인 안(KT) = 미룸', late('KT'), of(['KT']));
  const pk = B.pick([...store.values()]).map(p => p.id); chk('⑤ 반영 차례 = 멈춤을 고치는 안이 목록 항목 앞', pk.join() === 'S43,S46,SM,K43,KW,R1', pk);
  // ⑦ 개선안 20261216000730_INC: AI 한도, 메모리 부족 멈춤(markHold) 구간은 정체 시간에서 뺌. 사례 B20261212_102540 lastEndMs 04:22 → 23:00 마무리, 남은 96건
  store.clear(); put({ id: 'H1', status: 'pending' }); const t0422 = new Date(2026, 11, 15, 4, 22, 0).getTime(); const t2300 = new Date(2026, 11, 15, 23, 0, 19).getTime();
  const runSt = () => fs.writeFileSync(path.join(od, 'batch.json'), JSON.stringify({ id: 'BH', topic: '보완', phase: 'run', at: '2026-12-15 04:00:00', ids: ['H1'], order: ['H1'], deferred: [], runMs: t0422, lastEndMs: t0422, endedN: 0 }));
  const xh = Object.assign({}, x, { now: t2300 });
  runSt(); const hd = B.markHold('AI 주간 한도 100% 멈춤', t2300 - 60000); chk('⑦ 가) markHold = run 단계에 held 기록', hd && hd.why === 'AI 주간 한도 100% 멈춤' && JSON.parse(fs.readFileSync(path.join(od, 'batch.json'), 'utf8')).held, hd);
  const r7 = await B.tick(xh); const s7 = JSON.parse(fs.readFileSync(path.join(od, 'batch.json'), 'utf8'));
  chk('⑦ 나) 멈춤 표시 뒤 23:00 tick = run 유지', r7 && r7.phase === 'run', r7);
  chk('⑦ 다) lastEndMs = 23:00, held 지움, holdLog 1건', s7.lastEndMs === t2300 && !s7.held && Array.isArray(s7.holdLog) && s7.holdLog.length === 1 && s7.holdLog[0].why === 'AI 주간 한도 100% 멈춤', s7);
  runSt(); const r8 = await B.tick(xh); chk('⑦ 라) markHold 없이 같은 시각 = 종전대로 마무리(closed)', r8 && r8.phase === 'closed', r8);
  { fs.writeFileSync(path.join(od, 'batch.json'), JSON.stringify({ id: 'BQ', topic: '보완', phase: 'plan', ids: [] })); chk('⑦ 마) run 단계가 아니면 markHold 기록 안 함', B.markHold('x') === null && !JSON.parse(fs.readFileSync(path.join(od, 'batch.json'), 'utf8')).held); }
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e && e.stack); process.exit(1); });

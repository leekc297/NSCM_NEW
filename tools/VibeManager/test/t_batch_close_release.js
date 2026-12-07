// 2026-12-05 사용자 지시 '454행 수정' 시험. 12-05 15:09:05 BATCH JOB 마무리 때 그 처리 안에서 새로 '마무리 뒤 일괄' 표시가 붙은 179건이 풀리지 않고 대기 시한 15:29:05 로 남음
//   ① 마무리 때 표시가 있던 안 = 풀림 ② 같은 처리에서 새로 표시가 붙은 안 = 풀림 ③ 기록(batch_history.jsonl)에 released, lateMarked ④ 다른 묶음 표시는 그대로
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
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e && e.stack); process.exit(1); });

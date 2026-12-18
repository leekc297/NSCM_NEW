// 2026-12-17 BATCH JOB 실행 단계에서 다시 세운 안 단계 상한(orch.batchRepairDepthMax, 기본 1) 시험
const fs = require('fs'); const path = require('path'); const assert = require('assert');
const src = fs.readFileSync(path.join(__dirname, '..', 'orch-batch.js'), 'utf8');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('PASS', m); };
ok(/batchRepairDepthMax: 1\b/.test(src), 'DEF 기본값 batchRepairDepthMax 1');
ok(/if \(rMax >= 0 && rDepth\(p\) > rMax\) continue; st\.order\.push\(p\.id\)/.test(src), '단계가 상한을 넘으면 목록에 넣지 않음');
const L = { a: { id: 'a' }, b: { id: 'b', repairOf: 'a' }, c: { id: 'c', repairOf: 'b' }, d: { id: 'd', repairOf: 'c' } }; const get = i => L[i];
const rDepth = p => { let d = 0, c = p; while (c && c.repairOf && d < 20) { d++; c = get(c.repairOf); } return d; };
ok(['a', 'b', 'c', 'd'].map(i => rDepth(L[i])).join(',') === '0,1,2,3', '단계 계산 0,1,2,3');
ok(['b', 'c', 'd'].filter(i => !(rDepth(L[i]) > 1)).join(',') === 'b', '상한 1 이면 1단계만 목록에 들어감');
// 개선안 20261217200632_SELF: 다시 세운 마지막 안(A2)이 목록 밖이면 앞 차례 A(superseded)와 뒤 차례 B(pending)를 끝으로 셈
{
  const os = require('os'); const vibeDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rcap-')); fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true });
  const bt = require('../orch-batch'); bt.init({ paths: () => ({ root: vibeDir, vibeDir }) });
  const P = { A: { id: 'A', status: 'superseded', supersededBy: 'A2' }, A2: { id: 'A2', status: 'pending', repairOf: 'A' }, B: { id: 'B', status: 'pending' } };
  const g = id => P[id] || null; const x = { get: g, now: Date.now(), eligible: () => true };
  const put = order => { fs.writeFileSync(path.join(vibeDir, 'orch', 'batch.json'), JSON.stringify({ id: 'BT', phase: 'run', order, deps: { B: ['A'] } })); const t = new Date(Date.now() + Math.floor(Math.random() * 1e6)); fs.utimesSync(path.join(vibeDir, 'orch', 'batch.json'), t, t); };
  put(['A', 'B']);
  ok(bt._ended(g('A'), x) === '다시 세운 안 다음 BATCH JOB(A2)', `A2 목록 밖: A 끝(${bt._ended(g('A'), x)})`);
  ok(bt._ended(g('B'), x) === '앞 차례 다음 BATCH JOB(A2)', `A2 목록 밖: B 끝(${bt._ended(g('B'), x)})`);
  put(['A', 'A2', 'B']);
  ok(bt._ended(g('A'), x) === '' && bt._ended(g('B'), x) === '', 'A2 목록 안: A, B 다시 끝 아님');
  try { fs.rmSync(vibeDir, { recursive: true, force: true }); } catch { /* 정리 실패 무시 */ }
}
console.log(`ALL PASS ${n}`);

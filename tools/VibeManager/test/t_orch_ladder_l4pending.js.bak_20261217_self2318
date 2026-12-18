// 개선안 20261216133710_SELF(원래 안 20261205140212_VISION): 같은 묶음 key 에 반영 전 L4 안이 있으면 새 L4 진단을 하지 않고 그 안을 BATCH JOB 맨 앞으로 올림
//   ① 대기 L4 안이 있는 묶음 = 진단 대상 아님, status wait, runs 증가 0, 새 안 0건, l4First 호출 1번
//   ② 실패한 L4 안(apply-failed)만 있으면 진단 대상
//   ③ 등록 뒤 7일 지난 L4 안만 있으면 진단 대상
//   ④ orch.ladderL4PendingSkip false = 종전(진단 대상)
//   ⑤ l4Front 순서: [A(반영 완료), B1, X(L4 표시), C] → A, X, B1, C
//   사용: node test/t_orch_ladder_l4pending.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const tmps = [];
const mkRoot = orch => { const root = fs.mkdtempSync(path.join(os.tmpdir(), 'l4pend-')); tmps.push(root); const f = path.join(root, 'tools', 'Harness', 'harness.json'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify({ orch: Object.assign({ ladderMaxPerDay: 10 }, orch || {}) })); fs.mkdirSync(path.join(root, '.vibe', 'orch'), { recursive: true }); return { root, vibeDir: path.join(root, '.vibe') }; };
const L = require(path.join(dir, 'orch-ladder')); const B = require(path.join(dir, 'orch-batch'));
const loc = ms => require(path.join(dir, 'orch-events')).nowLocal(ms);
const KEY = 'L4|purpose|U21'; const DAY = 86400000; const now = Date.now();
const cand = () => ({ key: KEY, level: 'L4', kind: 'purpose', title: '목적 어긋남', why: '3번 연속', evidence: [{ src: 'vision', what: 'x', ms: now }] });
const l4 = (id, status, ageDays) => ({ id, status, level: 'L4', title: 'L4 개념 안', evidence: `진단 사다리 묶음 ${KEY} · 근거`, ms: now - ageDays * DAY, at: loc(now - ageDays * DAY), history: [] });
let calls = []; const origL4First = B.l4First; B.l4First = (id, imp) => { calls.push(id); return { ok: true, moved: [], why: 'spy' }; };
function run(props, orch) {
  const p = mkRoot(orch); const added = [];
  const improve = { list: () => props.concat(added), get: id => props.concat(added).find(x => x.id === id) || null, add: o => { added.push(o); return { id: `N${added.length}` }; }, save() {} };
  L.init({ paths: () => p, improve }); calls = [];
  const r = L.update([cand()]); const b = (r.ladder || L.readLadder()).bundles[KEY] || {};
  return { fresh: (r.fresh || []).map(x => x.key), b, added, calls: calls.slice() };
}
// ①
{ const r = run([l4('X1', 'pending', 1)]);
  chk('① 대기 L4 안 = 진단 대상 아님', !r.fresh.includes(KEY), JSON.stringify(r.fresh));
  chk('① status wait, 앞선 L4 안 먼저 반영 표시', r.b.status === 'wait' && /앞선 L4 안 먼저 반영\(X1\)/.test(r.b.statusLabel || ''), `${r.b.status} ${r.b.statusLabel}`);
  chk('① runs 증가 0, 새 안 0건', (r.b.runs || []).length === 0 && r.added.length === 0, `runs ${(r.b.runs || []).length} added ${r.added.length}`);
  chk('① l4First 호출 1번(X1)', r.calls.length === 1 && r.calls[0] === 'X1', JSON.stringify(r.calls));
  chk('① 묶음에 l4First 표시', !!r.b.l4First && r.b.l4First.id === 'X1', JSON.stringify(r.b.l4First)); }
// ②
{ const r = run([l4('X2', 'apply-failed', 1)]); chk('② 실패한 L4 안만 = 진단 대상', r.fresh.includes(KEY) && r.calls.length === 0, JSON.stringify(r)); }
// ③
{ const r = run([l4('X3', 'pending', 8)]); chk('③ 7일 지난 L4 안만 = 진단 대상', r.fresh.includes(KEY) && r.calls.length === 0, JSON.stringify(r.fresh)); }
// ④
{ const r = run([l4('X4', 'pending', 1)], { ladderL4PendingSkip: false }); chk('④ ladderL4PendingSkip false = 종전 진단 대상', r.fresh.includes(KEY) && r.calls.length === 0, JSON.stringify(r.fresh)); }
// pendingL4Of 직접
{ const imp = { list: () => [l4('Y1', 'approved', 2), l4('Y0', 'applying', 3), l4('Y2', 'planned', 1), Object.assign(l4('Y3', 'pending', 1), { level: 'L3' })] };
  const got = L.pendingL4Of(KEY, [], imp, now, 7).map(p => p.id); chk('pendingL4Of = approved, applying 만 등록 순(Y0, Y1)', got.join(',') === 'Y0,Y1', got.join(',')); }
B.l4First = origL4First;
// ⑤
{ const ps = { A: { id: 'A', status: 'applied' }, B1: { id: 'B1', status: 'pending' }, X: { id: 'X', status: 'pending', level: 'L4', l4First: 1 }, C: { id: 'C', status: 'pending' } };
  const st = { order: ['A', 'B1', 'X', 'C'] }; const moved = B.l4Front(st, id => ps[id] || null);
  chk('⑤ 순서 A,X,B1,C', st.order.join(',') === 'A,X,B1,C' && moved.join(',') === 'X', `${st.order.join(',')} moved ${moved.join(',')}`);
  const again = B.l4Front(st, id => ps[id] || null); chk('⑤ 이미 맨 앞이면 옮기지 않음', again.length === 0 && st.order.join(',') === 'A,X,B1,C', st.order.join(','));
  const st2 = { order: ['A', 'B1', 'X', 'C'] }; const ps2 = Object.assign({}, ps, { X: Object.assign({}, ps.X, { park: 'p' }) }); B.l4Front(st2, id => ps2[id] || null); chk('⑤ 보류(park) L4 안은 옮기지 않음', st2.order.join(',') === 'A,B1,X,C', st2.order.join(',')); }
for (const t of tmps) { try { fs.rmSync(t, { recursive: true, force: true }); } catch { /* 임시 폴더 */ } }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);

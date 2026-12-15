// 개선안 20261209043907_SELF: 앞 진단 개선안이 반영 전이면 L3, L4 묶음을 '구조 개선안 반영 대기'로 두고 다시 진단하지 않음
//   표본 = 묶음 L3|applyfail|p1_scratch(runs 12-04 09:05, 12-05 14:09 · 근거 3건, 마지막 ms 1796345061000)
//   사용: node test/t_orch_ladder_rediag_wait.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ladwait-')); const vibeDir = path.join(root, '.vibe');
const W = (rel, v) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(v)); return f; };
W('tools/Harness/harness.json', { orch: {} });
const L = require(path.join(dir, 'orch-ladder'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const K = 'L3|applyfail|p1_scratch';
const props = [{ id: '20261204090534_SELF', status: 'pending' }, { id: '20261204090536_SELF', status: 'rejected' }, { id: '20261205140907_SELF', status: 'pending' }];
const improve = { list: () => props, get: id => props.find(x => x.id === id) || null };
L.init({ paths: () => ({ root, vibeDir }), improve, history: { stats: () => null } });
const RUNS = [{ at: '2026-12-04T09:05:38+09:00', ms: 1796342738975, level: 'L3', proposal: '20261204090534_SELF', proposals: ['20261204090534_SELF', '20261204090536_SELF'] },
  { at: '2026-12-05T14:09:07+09:00', ms: 1796447347988, level: 'L3', proposal: '20261205140907_SELF', proposals: ['20261205140907_SELF'] }];
const EV = [1796266786000, 1796338852000, 1796345061000].map(ms => ({ src: 'apply', what: '20261202163134_SELF', proposal: '20261202163134_SELF', ms }));
const ladF = path.join(vibeDir, 'orch', 'ladder.json');
const go = ev => { W('.vibe/orch/ladder.json', { bundles: { [K]: { key: K, level: 'L3', kind: 'applyfail', title: 't', evidence: [], status: 'open', firstAt: '2026-12-02T00:00:00+09:00', runs: RUNS } } });
  const u = L.update([{ key: K, level: 'L3', kind: 'applyfail', title: 'p1_scratch 대상 개선안 반영 실패', why: 'w', evidence: ev }]); return { u, b: JSON.parse(fs.readFileSync(ladF, 'utf8')).bundles[K] }; };
try {
  let r = go(EV);
  chk('① 앞 진단 안 20261205140907_SELF pending = fresh 0건, wait, 표시에 안 id', r.u.fresh.length === 0 && r.b.status === 'wait' && /구조 개선안 반영 대기\(.*20261205140907_SELF/.test(r.b.statusLabel || ''), JSON.stringify({ n: r.u.fresh.length, s: r.b.status, l: r.b.statusLabel }));
  const now = Date.now(); r = go(EV.concat([{ src: 'apply', ms: now - 7200000 }, { src: 'apply', ms: now - 3600000 }]));
  chk('② 앞 진단 뒤 새 실패 2건 = fresh 1건(종전대로 진단)', r.u.fresh.length === 1 && r.b.status === 'open', JSON.stringify({ n: r.u.fresh.length, s: r.b.status, l: r.b.statusLabel }));
  for (const p of props) p.status = 'rejected'; r = go(EV);
  chk('③ 앞 진단 안 모두 rejected = fresh 1건', r.u.fresh.length === 1 && r.b.status === 'open', JSON.stringify({ n: r.u.fresh.length, s: r.b.status, l: r.b.statusLabel }));
  props[2].status = 'superseded'; r = go(EV);
  chk('④ 반영 안 된 superseded = 반영 전 안으로 세지 않음, fresh 1건', L.pendingRunIdsOf(RUNS[1], improve).length === 0 && r.u.fresh.length === 1 && r.b.status === 'open', JSON.stringify({ n: r.u.fresh.length, s: r.b.status, l: r.b.statusLabel }));
  props[2].status = 'applied'; r = go(EV);
  chk('⑤ 앞 진단 안 반영 완료 = 반영 대기 아님, 종전 반영 실패 대기(새 실패 0건)', r.u.fresh.length === 0 && r.b.statusLabel === '앞 진단 뒤 새 실패 0건(기준 2)', JSON.stringify({ n: r.u.fresh.length, s: r.b.status, l: r.b.statusLabel }));
} finally { fs.rmSync(root, { recursive: true, force: true }); }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);

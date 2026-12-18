// 개선안 20261216031558_SELF 시험: BATCH JOB 카드 계산(view) 1번 안에서 같은 개선안 파일을 1번만 읽고, propList 는 바뀌지 않은 파일을 다시 읽지 않음.
//   반영 전 함수 = 같은 소스에서 VIEW_TAB(표) 와 PROP_FULL_CACHE(읽은 값 재사용)를 끈 사본. 안 513건 표본에서 두 결과가 같아야 함
//   파일을 바꾸면 다음 계산에 나와야 하고, 돌려받은 안을 고쳐도 다음 목록에 섞이지 않아야 함. 읽기 횟수와 소요를 전후로 출력
//   사용: node test/t_batch_view_reads.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os'); const Module = require('module');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'viewreads-')); const vibeDir = path.join(root, '.vibe'); const pd = path.join(vibeDir, 'orch', 'proposals');
const W = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
W(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ repairScope: 'DB_FE', orch: { batchMode: true, agentEnabled: false } }));
const N = 513; const ids = []; const ST = ['pending', 'applied', 'rejected', 'apply-failed', 'pending', 'applied', 'approved'];
for (let i = 0; i < N; i++) {
  const id = `20991201${String(100000 + i)}_VR`; ids.push(id);
  const k = i % 7; const p = { id, title: `안 ${i}`, status: ST[k], targets: [`tools/VibeManager/m${i % 40}.js`, `tools/VibeManager/test/t_m${i % 40}.js`], history: [] };
  if (k === 1 || k === 5) { p.appliedAt = '2026-12-15 10:00:00'; p.appliedMs = Date.now() - 3600000; }
  if (i % 29 === 3 && i > 3) p.supersededBy = ids[i - 1];
  W(path.join(pd, `${id}.json`), JSON.stringify(p));
}
const order = ids.slice(0, 40).concat(ids.slice(600 - 100, 520)); const deps = {}; for (let i = 5; i < 40; i += 6) deps[ids[i]] = [ids[i - 2]];
W(path.join(vibeDir, 'orch', 'batch.json'), JSON.stringify({ id: 'BTEST', topic: '요청', phase: 'run', at: '2026-12-16 00:00:00', ms: Date.now(), ids: order, order, deps, deferred: [] }));
W(path.join(vibeDir, 'orch', 'batch_opts.json'), JSON.stringify({ par: 3 }));
const p = { root, vibeDir, extDir: path.join(root, 'installed') };
let ok = true; const chk = (n, c, v) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(v === undefined ? '' : v).slice(0, 400)); if (!c) ok = false; };
const copyOf = (file, from, to) => { const src = path.join(dir, file); const code = fs.readFileSync(src, 'utf8'); if (!code.includes(from)) { console.log('FAIL 표식 못 찾음', file, from); process.exit(1); } const m = new Module(src, module); m.filename = src; m.paths = Module._nodeModulePaths(dir); m._compile(code.replace(from, to), src); return m.exports; };
const TAB = 'const x = viewTab(x0); // VIEW_TAB'; const CACHE = 'if (c && c.mt === s.mtimeMs && c.sz === s.size) return structuredClone(c.j); // PROP_FULL_CACHE';
const bBefore = copyOf('orch-batch.js', TAB, 'const x = x0;'); const bAfter = require(path.join(dir, 'orch-batch.js'));
const sBefore = copyOf('orch-selfcheck.js', CACHE, ''); const sAfter = require(path.join(dir, 'orch-selfcheck.js'));
const opt = { paths: () => p, timer: false, autoSync: false, inventory: false, incidents: false, docStyle: false };
bBefore.init({ paths: () => p }); bAfter.init({ paths: () => p }); sBefore.init(opt); sAfter.init(opt);
// 파일 읽기 세기(개선안 파일만)
const r0 = fs.readFileSync; const cnt = new Map(); let counting = false;
fs.readFileSync = function (f, ...a) { if (counting && String(f).startsWith(pd)) cnt.set(String(f), (cnt.get(String(f)) || 0) + 1); return r0.call(fs, f, ...a); };
const rawGet = id => { try { return JSON.parse(fs.readFileSync(path.join(pd, `${id}.json`), 'utf8')); } catch { return null; } };
const now = Date.now();
const xOf = list => ({ list, get: rawGet, eligible: () => true, now });
const run = fn => { cnt.clear(); counting = true; const t0 = process.hrtime.bigint(); let v; try { v = fn(); } finally { counting = false; } const tot = [...cnt.values()].reduce((a, b) => a + b, 0); return { v, ms: Number(process.hrtime.bigint() - t0) / 1e6, tot, max: Math.max(0, ...cnt.values()) }; };
const strip = v => JSON.stringify(v, (k, val) => (k === 'now' ? undefined : val));
try {
  const vb = run(() => bBefore.view(xOf(sBefore._propList)));
  const va1 = run(() => bAfter.view(xOf(sAfter._propList))); // 첫 계산(읽은 값 없음)
  const va2 = run(() => bAfter.view(xOf(sAfter._propList))); // 둘째 계산(바뀌지 않은 파일은 읽은 값)
  console.log(`  view 1번: 반영 전 읽기 ${vb.tot}번(같은 파일 최대 ${vb.max}번) ${vb.ms.toFixed(1)}ms → 반영 뒤 첫 ${va1.tot}번(최대 ${va1.max}번) ${va1.ms.toFixed(1)}ms, 둘째 ${va2.tot}번(최대 ${va2.max}번) ${va2.ms.toFixed(1)}ms`);
  chk(`안 ${N}건 view 결과 있음(행 ${order.length})`, va1.v && va1.v.st && va1.v.st.rows.length === order.length, va1.v && va1.v.st && va1.v.st.rows.length);
  chk('view 결과가 반영 전 함수와 같음(첫 계산)', strip(vb.v) === strip(va1.v));
  chk('view 결과가 반영 전 함수와 같음(둘째 계산)', strip(vb.v) === strip(va2.v));
  chk(`view 1번의 같은 파일 읽기 최대 1번(반영 전 ${vb.max}번 → 반영 뒤 ${va1.max}번)`, va1.max <= 1 && va2.max <= 1, [va1.max, va2.max]);
  chk(`반영 전보다 읽기 수가 줄어듦(${vb.tot} → ${va1.tot}, 둘째 ${va2.tot})`, va1.tot < vb.tot && va2.tot < va1.tot, [vb.tot, va1.tot, va2.tot]);
  // 파일을 바꾸면 다음 계산에 나옴
  const tid = order[0]; const f = path.join(pd, `${tid}.json`); const j = JSON.parse(r0.call(fs, f, 'utf8')); j.title = '바뀐 제목 시험'; fs.writeFileSync(f, JSON.stringify(j)); const t = new Date(Date.now() + 5000); fs.utimesSync(f, t, t);
  const vc = run(() => bAfter.view(xOf(sAfter._propList))); const vcb = bBefore.view(xOf(sBefore._propList));
  chk('파일을 바꾸면 다음 view 에 나옴', vc.v.st.rows[0].title === '바뀐 제목 시험', vc.v.st.rows[0].title);
  chk('파일을 바꾼 뒤에도 반영 전 함수와 같음', strip(vcb) === strip(vc.v));
  chk('바뀐 파일 1개만 다시 읽음', vc.tot === 1, vc.tot);
  // 돌려받은 안을 고쳐도 다음 목록에 섞이지 않음
  const L1 = sAfter._propList(); const a = L1.find(q => q.id === order[1]); a.title = '부르는 쪽이 고침'; a.status = 'applied'; (a.history = a.history || []).push({ what: 'x' });
  const L2 = sAfter._propList(); const b = L2.find(q => q.id === order[1]);
  chk('돌려받은 안을 고쳐도 다음 propList 에 섞이지 않음', b && b.title !== '부르는 쪽이 고침' && b.status === JSON.parse(r0.call(fs, path.join(pd, `${order[1]}.json`), 'utf8')).status && b.history.length === 0, b);
  chk('propList 결과가 반영 전 함수와 같음', strip(sBefore._propList()) === strip(sAfter._propList()));
  // 지운 파일은 목록에서 빠짐
  fs.unlinkSync(path.join(pd, `${ids[2]}.json`)); chk('지운 파일은 다음 propList 에서 빠짐', !sAfter._propList().some(q => q.id === ids[2]));
  // 개선안 20261215030339_SELF: view 1번에 대기 줄(batch_requests.json)을 1번만 읽음. 반영 전 대기 줄 8건에 14번
  const rqF = path.join(vibeDir, 'orch', 'batch_requests.json'); const RQ = []; for (let i = 0; i < 8; i++) RQ.push({ id: `BQ20991201_00000${i}`, title: `요청 ${i}`, at: 'x', after: i % 2 ? 'Doc/x/p4/GATE' : '', gate: i === 2 ? 'Doc/y/GATE' : '', ids: [ids[i]] }); W(rqF, JSON.stringify(RQ));
  let rqN = 0; const r1 = fs.readFileSync; fs.readFileSync = function (f, ...a) { if (String(f) === rqF) rqN++; return r1.call(fs, f, ...a); };
  let vq; try { vq = bAfter.view(xOf(sAfter._propList)); } finally { fs.readFileSync = r1; }
  chk(`view 1번의 대기 줄 파일 읽기 1번(대기 줄 8건, 이번 ${rqN}번)`, rqN === 1 && vq && vq.reqs.length === 8 && vq.reqs.filter(r => r.orphan).length === 4, [rqN, vq && vq.reqs.map(r => r.orphan)]);
} catch (e) { chk('예외 없음', false, String(e && e.stack || e)); }
fs.readFileSync = r0;
try { sAfter.dispose && sAfter.dispose(); sBefore.dispose && sBefore.dispose(); } catch { /* 무시 */ }
try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* 지우지 못함 */ }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);

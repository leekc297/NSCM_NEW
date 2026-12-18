// 개선안 20261212192221_VISION 시험: 묶음 계산(view, wave, joinable, waves) 한 번 안에서 harness.json 을 1번만 읽음.
//   반영 전 함수 = 같은 소스에서 once 를 끈 사본(계산 범위 없음, 부를 때마다 읽음). 두 결과(묶음 구성, noPar, lessWhy)가 같아야 함
//   계산 사이에 waveCoreOne 을 바꾸면 다음 계산에 적용돼야 함
//   사용: node test/t_batch_cfg_once.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os'); const Module = require('module');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cfgonce-')); const vibeDir = path.join(root, '.vibe');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const hj = o => W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_FE', orch: Object.assign({ batchMode: true }, o) }));
hj({});
const N = 455; const ids = []; const props = new Map();
for (let i = 0; i < N; i++) {
  const id = `P${String(i).padStart(3, '0')}`; ids.push(id);
  const k = i % 9; const t = k === 0 ? ['tools/VibeManager/orch-improve.js'] : k === 1 ? ['.claude/hooks/h.js'] : k === 2 ? [`tools/VibeManager/f${i % 30}.js`, `tools/VibeManager/test/t_f${i % 30}.js`] : k === 3 ? ['tools/Harness/*'] : [`tools/VibeManager/m${i}.js`, `tools/Harness/h${i % 50}.py`];
  const p = { id, title: `안 ${i}`, status: 'pending', targets: t };
  if (k === 4) p.testsAdded = [`tools/VibeManager/test/t_f${i % 30}.js`]; if (i % 37 === 5) p.waveMax = 2; if (i % 41 === 7) p.level = 'L4';
  props.set(id, p);
}
const deps = {}; for (let i = 10; i < N; i += 13) deps[ids[i]] = [ids[i - 3]];
W('.vibe/orch/batch.json', JSON.stringify({ id: 'BTEST', topic: '요청', phase: 'run', at: '2026-12-16 00:00:00', ms: Date.now(), ids, order: ids, deps }));
W('.vibe/orch/batch_opts.json', JSON.stringify({ par: 4 }));
const p = { root, vibeDir };
// 반영 전 함수: 같은 소스에서 계산 범위(once)를 끈 사본
const src = path.join(dir, 'orch-batch.js'); const code = fs.readFileSync(src, 'utf8');
const OFF = 'const once = fn => function'; if (!code.includes(OFF)) { console.log('FAIL once 정의 못 찾음'); process.exit(1); }
const m0 = new Module(src, module); m0.filename = src; m0.paths = Module._nodeModulePaths(dir); m0._compile(code.replace(OFF, 'const once = fn => fn; const once0 = fn => function'), src);
const before = m0.exports; const after = require(src);
before.init({ paths: () => p }); after.init({ paths: () => p });
const x = { list: () => [...props.values()], get: id => props.get(id), eligible: () => true, now: Date.now() };
let reads = 0; const r0 = fs.readFileSync; fs.readFileSync = function (f, ...a) { if (/harness\.json$/i.test(String(f))) reads++; return r0.call(fs, f, ...a); };
let ok = true; const chk = (n, c, v) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(v === undefined ? '' : v).slice(0, 400)); if (!c) ok = false; };
const pick = v => v && v.st ? v.st.rows.map(r => [r.id, r.wave || 0, r.noPar || '', r.lessWhy || '']) : null;
const run = (m, fn) => { reads = 0; const t0 = process.hrtime.bigint(); const v = fn(m); return { v, reads, ms: Number(process.hrtime.bigint() - t0) / 1e6 }; };
const vb = run(before, m => m.view(x)); const va = run(after, m => m.view(x));
chk(`안 ${N}건 view 1번의 harness.json 읽기 = 1번(반영 전 ${vb.reads}번 → 반영 뒤 ${va.reads}번)`, va.reads === 1, va.reads);
console.log(`  view 1번 시간: 반영 전 ${vb.ms.toFixed(1)}ms → 반영 뒤 ${va.ms.toFixed(1)}ms`);
chk('view 결과가 있음(행 455)', va.v && va.v.st && va.v.st.rows.length === N, va.v && va.v.st && va.v.st.rows.length);
chk('행별 묶음 번호, noPar, lessWhy 반영 전과 같음', JSON.stringify(pick(vb.v)) === JSON.stringify(pick(va.v)));
chk('병렬 정보(par) 반영 전과 같음', JSON.stringify(vb.v.prog.par) === JSON.stringify(va.v.prog.par), [vb.v.prog.par, va.v.prog.par]);
const st = after.state(); const left = ids.map(id => props.get(id)); const e = () => false;
const wb = run(before, m => m.waves(st, left, 4, e)); const wa = run(after, m => m.waves(st, left, 4, e));
chk(`waves 묶음 구성 반영 전과 같음(묶음 ${wa.v.length}개)`, JSON.stringify(wb.v) === JSON.stringify(wa.v));
chk(`waves 1번 harness.json 읽기 1번 이하(반영 전 ${wb.reads}번 → 반영 뒤 ${wa.reads}번)`, wa.reads <= 1, wa.reads);
const jb = before.joinable(left, { get: x.get, running: [left[4]], max: 4 }); const ja = after.joinable(left, { get: x.get, running: [left[4]], max: 4 });
chk('joinable 결과 반영 전과 같음', JSON.stringify(jb.add.map(q => q.id)) === JSON.stringify(ja.add.map(q => q.id)) && jb.why === ja.why, [jb.add.length, ja.add.length]);
const pend = left.filter(q => !after.noPar(q)); const gb = before.wave(pend, { get: x.get, max: 4 }); const ga = after.wave(pend, { get: x.get, max: 4 });
chk('wave 결과 반영 전과 같음', JSON.stringify((gb || []).map(q => q.id)) === JSON.stringify((ga || []).map(q => q.id)), [gb && gb.length, ga && ga.length]);
const core = props.get('P000');
const npOf = v => v.st.rows.find(r => r.id === 'P000').noPar;
chk('waveCoreOne 기본: 공용 파일 안은 병렬 대상', npOf(after.view(x)) === '', npOf(after.view(x)));
hj({ waveCoreOne: false });
chk('계산 사이에 waveCoreOne false 로 바꾸면 다음 view 에 적용(단독)', npOf(after.view(x)) === '반영 경로나 공용 파일' && after.noPar(core) === '반영 경로나 공용 파일', npOf(after.view(x)));
chk('waveCoreOne false: 반영 전 함수와 같음', JSON.stringify(pick(before.view(x))) === JSON.stringify(pick(after.view(x))));
hj({ waveCoreOne: true });
chk('다시 true 로 바꾸면 다음 view 에 적용', npOf(after.view(x)) === '' && after.isCore(core) === true);
reads = 0; after.noPar(core); after.noPar(core); chk('계산 범위 밖 noPar 는 부를 때마다 읽음(종전과 같음)', reads === 2, reads);
targets: { const q = props.get('P009'); const t0 = after.view(x); q.targets = ['.claude/x.js']; const t1 = after.view(x); const f = v => v.st.rows.find(r => r.id === 'P009').noPar; chk('대상 기억은 계산 안에서만(다음 view 는 바뀐 대상 반영)', f(t0) === '' && f(t1) === '반영 경로나 공용 파일', [f(t0), f(t1)]); q.targets = ['tools/VibeManager/orch-improve.js']; }
fs.readFileSync = r0;
try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* 지우지 못함 */ }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);

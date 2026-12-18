// 개선안 20261201160652_VISION_2: 반영 뒤 게이트에서 시험(S2)만 새로 실패하면 게이트 전체 대신 실패한 시험 파일만 다시 실행(orch-improve flakyRecheck + orch-selfcheck rerunTests)
//   가짜 selfcheck 로 판정과 호출 수를 보고, 임시 VM 폴더에서 rerunTests 를 run_all.js --only 로 돌림. 사용: node test/t_gate_flaky_rerun.js <VibeManager 폴더>
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? new Proxy({}, { get: () => function () { } }) : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const { _flakyRecheck: flakyRecheck } = require(path.join(dir, 'orch-improve'));
const T = f => `S2 ${f} 실패: exit 1 · PASS 1 · FAIL 1 · FAIL ${f} 값 다름`;
const G = files => ({ ok: false, bad: ['S2'], text: '구문 검사 3개 파일 통과, 시험 1/3개 파일 통과', detail: files.map(T), detailKeys: files.map(f => `S2|${f}`), keyText: files.map(T), style: { ok: true, per: {} }, fe: { skip: 'x' }, eng: { skip: 'x' } });
const PRE = { detail: [], detailKeys: [], keyText: [] };
const fake = rerun => { const n = { rerun: 0, gate: 0, files: [] }; return { n, sc: { rerunTests: async files => { n.rerun++; n.files.push(files); return typeof rerun === 'function' ? rerun(files) : rerun; }, gate: async () => { n.gate++; return G(['t_y.js']); } } }; };
const mkCtx = () => { const memo = new Map(); return { once(k, fn) { if (!memo.has(k)) memo.set(k, Promise.resolve().then(fn)); return memo.get(k); } }; };
(async () => {
  // 1) 한 번 실패 뒤 통과한 시험은 제외, 두 번 실패한 시험은 남음. 게이트 전체 호출 없음
  { const g = G(['t_x.js', 't_y.js']); const f = fake(files => ({ ok: false, files, failed: ['t_y.js'], detailKeys: ['S2|t_y.js'], keyText: [T('t_y.js')], sec: 2.5 }));
    const r = await flakyRecheck({ sc: f.sc, selfPre: PRE, g, newBad: g.detail.slice(), gOpt: {}, ctx: null });
    chk('1 mode tests', r.mode === 'tests', r.mode); chk('1 다시 실패 1건만 남음', r.newBad.length === 1 && r.newBad[0] === T('t_y.js'), JSON.stringify(r.newBad));
    chk('1 시험 다시 실행 1회, 게이트 전체 0회', f.n.rerun === 1 && f.n.gate === 0, JSON.stringify(f.n)); chk('1 다시 실행 파일 = 실패 파일 2개', JSON.stringify(f.n.files[0]) === JSON.stringify(['t_x.js', 't_y.js']));
    chk('1 이력 글에 시험 이름과 초', /t_x\.js, t_y\.js 2\.5초/.test(r.log) && /흔들리는 시험으로 보고 제외/.test(r.log), r.log);
    chk('1 나머지 판정 값은 첫 게이트 값', r.g.detail === g.detail && r.g.style === g.style && r.g.ok === false && r.g.text.startsWith(g.text) && /시험 다시 실행 2개 파일/.test(r.g.text), r.g.text); }
  // 2) 둘 다 다시 통과 = 새로 어긋난 항목 0
  { const g = G(['t_x.js']); const f = fake(files => ({ ok: true, files, failed: [], detailKeys: [], keyText: [], sec: 1 }));
    const r = await flakyRecheck({ sc: f.sc, selfPre: PRE, g, newBad: g.detail.slice(), gOpt: {}, ctx: null }); chk('2 다시 통과면 0건', r.newBad.length === 0 && f.n.gate === 0, JSON.stringify(r.newBad)); }
  // 3) S1 또는 S4 어긋남이 섞이면 다시 실행 없음
  { const g = G(['t_x.js']); const f = fake(null); const nb = [T('t_x.js'), 'S1 a.js 구문 오류: x'];
    const r = await flakyRecheck({ sc: f.sc, selfPre: PRE, g, newBad: nb, gOpt: {}, ctx: null }); chk('3 S1 섞이면 다시 실행 없음', r.mode === 'none' && f.n.rerun === 0 && f.n.gate === 0 && r.newBad === nb, JSON.stringify(f.n));
    const f4 = fake(null); const nb4 = [T('t_x.js'), 'S4 quick.json 정의 없음: x']; const r4 = await flakyRecheck({ sc: f4.sc, selfPre: PRE, g, newBad: nb4, gOpt: {}, ctx: null }); chk('3 S4 섞이면 다시 실행 없음', r4.mode === 'none' && f4.n.rerun === 0 && f4.n.gate === 0); }
  // 4) 다시 실행 결과 없음(null, 예외, 요청 파일 빠짐) = 게이트 전체 1회
  for (const [nm, rv] of [['null', null], ['예외', () => { throw new Error('x'); }], ['파일 빠짐', { ok: true, files: ['t_x.js'], failed: [], sec: 1 }]]) {
    const g = G(['t_x.js', 't_y.js']); const f = fake(rv); const r = await flakyRecheck({ sc: f.sc, selfPre: PRE, g, newBad: g.detail.slice(), gOpt: {}, ctx: null });
    chk(`4 결과 ${nm} = 게이트 전체 1회`, r.mode === 'gate' && f.n.gate === 1 && f.n.rerun === 1, JSON.stringify(f.n)); chk(`4 결과 ${nm} = 두 번 실패만 남음`, r.newBad.length === 1 && /t_y\.js/.test(r.newBad[0]), JSON.stringify(r.newBad)); }
  // 5) 파일 이름을 못 읽는 항목(시험 실행기 결과 없음) = 다시 실행 없이 게이트 전체 1회
  { const g = G([]); const f = fake(null); const r = await flakyRecheck({ sc: f.sc, selfPre: PRE, g, newBad: ['S2 시험 실행기 결과 없음: exit -2 · [시간 초과]'], gOpt: {}, ctx: null }); chk('5 runner 항목 = 게이트 전체 1회', r.mode === 'gate' && f.n.gate === 1 && f.n.rerun === 0, JSON.stringify(f.n)); }
  // 6) 병렬 묶음(ctx.once post2): 안 2건이 같은 첫 게이트를 받아도 rerunTests 1회
  { const g = G(['t_x.js', 't_y.js']); const ctx = mkCtx(); const f = fake(files => ({ ok: false, files, failed: ['t_y.js'], detailKeys: ['S2|t_y.js'], keyText: [T('t_y.js')], sec: 3 }));
    const [a, b] = await Promise.all([flakyRecheck({ sc: f.sc, selfPre: PRE, g, newBad: [T('t_x.js'), T('t_y.js')], gOpt: {}, ctx }), flakyRecheck({ sc: f.sc, selfPre: PRE, g, newBad: [T('t_x.js')], gOpt: {}, ctx })]);
    chk('6 병렬 묶음 rerunTests 1회, 게이트 0회', f.n.rerun === 1 && f.n.gate === 0, JSON.stringify(f.n)); chk('6 안별 판정', a.newBad.length === 1 && b.newBad.length === 0 && a.mode === 'tests' && b.mode === 'tests', `${a.newBad.length}/${b.newBad.length}`);
    const ctx2 = mkCtx(); const f2 = fake(null); await Promise.all([flakyRecheck({ sc: f2.sc, selfPre: PRE, g, newBad: [T('t_y.js')], gOpt: {}, ctx: ctx2 }), flakyRecheck({ sc: f2.sc, selfPre: PRE, g, newBad: [T('t_y.js')], gOpt: {}, ctx: ctx2 })]);
    chk('6 병렬 묶음 결과 없음 = rerunTests 1회, 게이트 전체 1회', f2.n.rerun === 1 && f2.n.gate === 1, JSON.stringify(f2.n)); }
  // 8) 개선안 20261212215625_SELF: 반영 전부터 있던 같은 실패(프로세스 번호만 다름)는 새 실패에서 빼고, 반영 전 통과하던 시험의 실패는 남김
  { const V = pid => `S2 t_x.js 실패: exit 1 · PASS 1 · FAIL 1 · FAIL 잠금 pid=${pid} 남음`; const R = t => ({ detail: [t], detailKeys: ['S2|t_x.js'], keyText: [t] });
    const run = async pre => { const g = Object.assign(G(['t_x.js']), R(V(15332))); const f = fake(files => Object.assign({ ok: false, files, failed: ['t_x.js'], sec: 1 }, R(V(972)))); const noted = []; f.sc.flakyNote = rows => { noted.push(...rows); return rows.length; };
      const r = await flakyRecheck({ sc: f.sc, selfPre: pre, g, newBad: [V(15332)], gOpt: {}, ctx: null }); return { r, noted, gate: f.n.gate }; };
    const x = await run(R(V(4120)));
    chk('8 반영 전부터 있던 같은 실패 = 0건, 이력 문구와 바뀐 값, 흔들리는 시험 원장 0건', x.r.newBad.length === 0 && x.r.mode === 'tests' && x.gate === 0 && x.r.log.includes('반영 전부터 있던 같은 실패 1건 제외(실행마다 바뀌는 값 pid=15332)') && x.noted.length === 0, x.r.log);
    const y = await run(PRE); chk('8 반영 전 통과하던 시험의 실패 = 1건', y.r.newBad.length === 1 && !/반영 전부터 있던/.test(y.r.log), y.r.log); }
  // 7) 실제 rerunTests: 임시 VM 폴더 + run_all.js --only. 흔들리는 시험(첫 실행 실패) 통과, 고정 실패는 남음, 없는 파일은 null
  { const root = fs.mkdtempSync(path.join(os.tmpdir(), 'flaky-')); const vibeDir = path.join(root, '.vibe'); const vm = path.join(root, 'tools', 'VibeManager');
    const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); return f; };
    W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_ONLY', orch: { selfTestTimeoutSec: 60 } })); W('tools/VibeManager/a.js', 'module.exports = 1;\n');
    fs.mkdirSync(vibeDir, { recursive: true }); fs.mkdirSync(path.join(vm, 'test'), { recursive: true }); fs.copyFileSync(path.join(dir, 'test', 'run_all.js'), path.join(vm, 'test', 'run_all.js'));
    W('tools/VibeManager/test/t_ok.js', "console.log('PASS ok');\n");
    W('tools/VibeManager/test/t_bad.js', "console.log('FAIL bad 값 다름'); process.exit(1);\n");
    W('tools/VibeManager/test/t_flip.js', "const fs = require('fs'); const p = " + JSON.stringify(path.join(root, 'flip.cnt')) + "; const n = fs.existsSync(p) ? 1 : 0; fs.writeFileSync(p, '1'); if (n) console.log('PASS flip'); else { console.log('FAIL flip 첫 실행'); process.exit(1); }\n");
    const sc = require(path.join(dir, 'orch-selfcheck')); sc.init({ paths: () => ({ root, vibeDir }), vmDir: vm, timer: false, incidents: false, docStyle: false });
    process.env.VM_TEST_PAR = '1'; // t_flip = 첫 실행 실패(flip.cnt 생성), 두 번째 실행 통과
    const r = await sc.rerunTests(['t_bad.js', 't_flip.js']);
    chk('7 rerunTests 결과 있음', !!r, JSON.stringify(r)); if (r) { chk('7 첫 실행 실패한 t_flip 은 다시 실행에서 실패', r.failed.includes('t_flip.js') && r.failed.includes('t_bad.js'), JSON.stringify(r.failed)); }
    const r2 = await sc.rerunTests(['t_bad.js', 't_flip.js']);
    chk('7 두 번째 실행 = t_flip 통과, t_bad 실패만', r2 && JSON.stringify(r2.failed) === '["t_bad.js"]' && JSON.stringify(r2.files) === '["t_bad.js","t_flip.js"]', JSON.stringify(r2 && r2.failed));
    chk('7 항목 이름 = S2 <파일> 실패, 키 = S2|<파일>', r2 && /^S2 t_bad\.js 실패: exit 1 · PASS 0 · FAIL 1 · FAIL bad 값 다름/.test(r2.keyText[0]) && r2.detailKeys[0] === 'S2|t_bad.js', r2 && r2.keyText[0]);
    chk('7 t_ok 는 돌리지 않음(지정 파일만)', r2 && !r2.files.includes('t_ok.js'));
    chk('7 없는 파일 = null', (await sc.rerunTests(['t_none.js'])) === null); chk('7 빈 목록 = null', (await sc.rerunTests([])) === null);
    try { sc.dispose && sc.dispose(); } catch { } try { fs.rmSync(root, { recursive: true, force: true }); } catch { } }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e && e.stack); process.exit(1); });

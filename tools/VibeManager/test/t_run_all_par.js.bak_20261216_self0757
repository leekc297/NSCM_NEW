// 전체 시험 실행기 동시 실행 시험(2026-12-02 개선안 20261201043355_SELF_2)
//   (가) 동시 4 와 순차의 files 이름순, 합계 같음 (나) 동시 실행 중 한 번 실패하고 혼자 돌리면 통과 = ok true, parRerun 1건
//   (다) 늘 실패하는 시험 = 실패, 전체 exit 1 (라) VM_TEST_PAR=1 = parRerun 0건 (마) 실행 중 메모리 회복 = 동시 개수 1 → 4(2026-12-16)
//   임시 폴더에서만 실행. 사용: node test/t_run_all_par.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os'); const cp = require('child_process');
const resultOf = out => { const L = String(out || '').split(/\r?\n/); const a = L.slice().reverse().find(l => l.startsWith('RESULT ')); if (a) { try { return JSON.parse(a.slice(7)); } catch { return null; } } const b = L.slice().reverse().find(l => l.startsWith('RESULT_FILE ')); try { return b ? JSON.parse(fs.readFileSync(b.slice(12).trim(), 'utf8')) : null; } catch { return null; } }; // 2026-12-08 사람용 출력 = RESULT_FILE <경로>
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const NL = String.fromCharCode(10); const tmps = [];
const mkVm = (tests) => {
  const vm = fs.mkdtempSync(path.join(os.tmpdir(), 'rap-')); tmps.push(vm); fs.mkdirSync(path.join(vm, 'test'));
  fs.copyFileSync(path.join(dir, 'test', 'run_all.js'), path.join(vm, 'test', 'run_all.js'));
  for (const [n, body] of Object.entries(tests)) fs.writeFileSync(path.join(vm, 'test', n), body);
  const past = new Date(Date.now() - 600000); for (const n of ['run_all.js', ...Object.keys(tests)]) fs.utimesSync(path.join(vm, 'test', n), past, past); // 준비 파일은 실행 전에 있던 소스로 둠
  return vm;
};
const run = (vm, par) => {
  const env = { ...process.env, VM_TEST_PRIORITY: 'normal' }; if (par == null) delete env.VM_TEST_PAR; else env.VM_TEST_PAR = String(par);
  const r = cp.spawnSync(process.execPath, [path.join(vm, 'test', 'run_all.js'), vm], { encoding: 'utf8', env, timeout: 120000 });
  const j = resultOf(r.stdout);
  return { r, j };
};
const passT = (n, ms) => `setTimeout(() => { for (let i = 0; i < ${n}; i++) console.log('PASS 항목 ' + i); console.log('ALL PASS'); }, ${ms});${NL}`;
// (가) 통과 시험 5개(각 1.5초)
const A = {}; for (let i = 1; i <= 5; i++) A[`t_p${i}.js`] = passT(i + 1, 1500);
const vmA = mkVm(A);
const s = run(vmA, 1); const p = run(vmA, 4);
const names = j => j ? j.files.map(x => x.file).join(',') : '';
chk('순차 RESULT 있음, 통과', !!s.j && s.j.ok === true && s.r.status === 0 && s.j.par === 1, s.j ? '' : String(s.r.stdout).slice(-300));
chk('동시 4 RESULT 있음, 통과, par 4', !!p.j && p.j.ok === true && p.r.status === 0 && p.j.par === 4, p.j ? '' : String(p.r.stdout).slice(-300));
chk('(가) files 이름순 같음', !!s.j && !!p.j && names(s.j) === names(p.j) && names(p.j) === 't_p1.js,t_p2.js,t_p3.js,t_p4.js,t_p5.js', `${names(s.j)} | ${names(p.j)}`);
chk('(가) PASS 합계, FAIL 합계 같음', !!s.j && !!p.j && s.j.pass === p.j.pass && s.j.pass === 20 && s.j.fail === p.j.fail && p.j.fail === 0, `${s.j && s.j.pass} | ${p.j && p.j.pass}`);
chk('(가) 파일별 결과 같음', !!s.j && !!p.j && s.j.files.every((x, i) => x.ok === p.j.files[i].ok && x.pass === p.j.files[i].pass));
chk('(가) 동시 실행이 순차보다 빠름', !!s.j && !!p.j && p.j.sec < s.j.sec, `순차 ${s.j && s.j.sec}s, 동시 ${p.j && p.j.sec}s`);
chk('기존 칸 유지(rerun, removed, skipped) + parRerun 칸', !!p.j && Array.isArray(p.j.rerun) && Array.isArray(p.j.removed) && Array.isArray(p.j.skipped) && Array.isArray(p.j.parRerun) && p.j.parRerun.length === 0);
// (나)(다) 흔들리는 시험 + 늘 실패하는 시험 + 통과 시험
const flaky = ["const fs = require('fs'); const path = require('path'); const d = process.argv[2]; const flag = path.join(d, 'flaky.flag');",
  "if (!fs.existsSync(flag)) { fs.writeFileSync(flag, '1'); console.log('FAIL 동시 실행 중 흔들림'); process.exit(1); }",
  "console.log('PASS 혼자 통과'); console.log('ALL PASS');", ''].join(NL);
const B = { 't_bad.js': "console.log('FAIL 늘 실패'); process.exit(1);" + NL, 't_flaky.js': flaky, 't_ok1.js': passT(2, 500), 't_ok2.js': passT(3, 500) };
const vmB = mkVm(B); const b = run(vmB, 4);
const fB = n => b.j && b.j.files.find(x => x.file === n);
chk('(나) 흔들리는 시험 = ok true', !!fB('t_flaky.js') && fB('t_flaky.js').ok === true && /혼자 다시 돌려 통과/.test(fB('t_flaky.js').parRerun || ''), JSON.stringify(fB('t_flaky.js')));
chk('(나) parRerun 1건(t_flaky.js, 첫 실패 기록)', !!b.j && b.j.parRerun.length === 1 && b.j.parRerun[0].file === 't_flaky.js' && /흔들림/.test(b.j.parRerun[0].first.failLines[0] || ''), JSON.stringify(b.j && b.j.parRerun));
chk('(나) 동시 실행 실패는 rerun(소스 변경) 에 넣지 않음', !!b.j && b.j.rerun.length === 0, JSON.stringify(b.j && b.j.rerun));
chk('(다) 늘 실패하는 시험 = 실패, 전체 exit 1', !!fB('t_bad.js') && fB('t_bad.js').ok === false && b.j.ok === false && b.r.status === 1, `status ${b.r.status}`);
chk('(다) 늘 실패 시험은 parRerun 에 없음, FAIL 합계 1', !!b.j && !b.j.parRerun.some(x => x.file === 't_bad.js') && b.j.fail === 1, `fail ${b.j && b.j.fail}`);
chk('사람용 출력에 PAR 줄, 동시실패 단독통과 1', /^PAR {2}t_flaky\.js/m.test(String(b.r.stdout)) && /동시실패 단독통과 1/.test(String(b.r.stdout)));
chk('files 이름순(동시 실행)', names(b.j) === 't_bad.js,t_flaky.js,t_ok1.js,t_ok2.js', names(b.j));
// (라) VM_TEST_PAR=1 = 종전 순차: 흔들리는 시험도 다시 돌리지 않고 실패
const vmC = mkVm(B); const c = run(vmC, 1);
const fC = n => c.j && c.j.files.find(x => x.file === n);
chk('(라) VM_TEST_PAR=1 = parRerun 0건, par 1', !!c.j && c.j.par === 1 && c.j.parRerun.length === 0, JSON.stringify(c.j && c.j.parRerun));
chk('(라) 순차에서 소스 변경 없는 실패 = 종전대로 실패', !!fC('t_flaky.js') && fC('t_flaky.js').ok === false && c.r.status === 1);
// 기본값: VM_TEST_PAR 없으면 남은 메모리로 정함(4096MB 이상 = 코어 절반, 4~8 · 3072~4096MB = 4 · 3072MB 미만 = 1), 사유 기록(2026-12-03 변경)
const d = run(vmA, null); const big = Math.max(4, Math.min(8, Math.floor(require('os').cpus().length / 2)));
chk('VM_TEST_PAR 없음 = 남은 메모리, 코어 기준, parWhy 기록', !!d.j && ((d.j.par === big && /기본\(남은 메모리 \d+MB, 코어 \d+\)/.test(d.j.parWhy)) || (d.j.par === 4 && /< 4096MB/.test(d.j.parWhy)) || (d.j.par === 1 && /3072MB/.test(d.j.parWhy))), d.j && `${d.j.par} ${d.j.parWhy}`);
// (마) 개선안 20261214144845_INC: 실행 중 메모리 회복 = 동시 개수 늘림. os.freemem 대역(--require, run_all.js 프로세스에만 걸림. 시험 자식은 execArgv 를 물려받지 않음)
//   VM_FAKE_MEM=up: 시작 900ms 동안 1587MB, 그 뒤 3533MB(사건 20261214_144219 12:52 → 12:57 값). VM_FAKE_MEM=low: 늘 1587MB
const stubDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rap-stub-')); tmps.push(stubDir); const stub = path.join(stubDir, 'fake_mem.js');
fs.writeFileSync(stub, ["const os = require('os'); const t0 = Date.now(); const M = 1048576;",
  "os.freemem = () => (process.env.VM_FAKE_MEM === 'up' && Date.now() - t0 >= 900 ? 3533 : 1587) * M;", ''].join(NL));
const runMem = (vm, mode, par) => {
  const env = { ...process.env, VM_TEST_PRIORITY: 'normal', VM_FAKE_MEM: mode }; if (par == null) delete env.VM_TEST_PAR; else env.VM_TEST_PAR = String(par);
  const r = cp.spawnSync(process.execPath, ['--require', stub, path.join(vm, 'test', 'run_all.js'), vm, '--json'], { encoding: 'utf8', env, timeout: 120000 });
  return { r, j: resultOf(r.stdout) };
};
const E = {}; for (let i = 1; i <= 8; i++) E[`t_m${i}.js`] = passT(1, 800);
const vmE = mkVm(E);
const up = runMem(vmE, 'up', null);
chk('(마) 1587MB 시작 = par 1, parWhy 3072MB', !!up.j && up.j.par === 1 && /1587MB < 3072MB/.test(up.j.parWhy), up.j ? `${up.j.par} ${up.j.parWhy}` : String(up.r.stdout).slice(-300));
chk('(마) 3533MB 회복 = parMax 4, parUp 1건(1 → 4)', !!up.j && up.j.parMax === 4 && up.j.parUp.length === 1 && up.j.parUp[0].from === 1 && up.j.parUp[0].to === 4 && /3533MB < 4096MB/.test(up.j.parUp[0].why), up.j && JSON.stringify({ parMax: up.j.parMax, parUp: up.j.parUp }));
chk('(마) 회복 실행 통과, 8개 이름순, PASS 8', !!up.j && up.j.ok === true && up.r.status === 0 && up.j.files.length === 8 && up.j.pass === 8 && names(up.j) === Object.keys(E).sort().join(','), up.j && `${names(up.j)} pass ${up.j.pass}`);
const low = runMem(vmE, 'low', null);
chk('(마) 계속 1587MB = parMax 1, parUp 0건', !!low.j && low.j.par === 1 && low.j.parMax === 1 && low.j.parUp.length === 0 && low.j.ok === true, low.j && JSON.stringify({ par: low.j.par, parMax: low.j.parMax, parUp: low.j.parUp }));
const fixed = runMem(vmE, 'up', 1);
chk('(마) VM_TEST_PAR=1 = 회복해도 parMax 1, parUp 0건', !!fixed.j && fixed.j.par === 1 && fixed.j.parMax === 1 && fixed.j.parUp.length === 0 && /VM_TEST_PAR=1/.test(fixed.j.parWhy), fixed.j && JSON.stringify({ par: fixed.j.par, parMax: fixed.j.parMax, parUp: fixed.j.parUp }));
chk('(마) --json 출력에 RESULT 줄 앞 PROG 외 다른 줄 없음', !!up.j && String(up.r.stdout).split(/\r?\n/).filter(l => l.trim()).every(l => /^(RESULT |PROG )/.test(l)), String(up.r.stdout).slice(0, 200));
for (const t of tmps) { try { fs.rmSync(t, { recursive: true, force: true }); } catch { } }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);

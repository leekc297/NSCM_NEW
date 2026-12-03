// 자가진단 S4 도구 등록부 자동 갱신(개선안 20261127190521_VISION, S-Z 21차): inventory_check 출력의 어긋남이 REGISTRY 하나이고 '파일 없음' 0 일 때만 --write-registry 1회
//   가짜 inventory_check.py 를 임시 폴더에 두고 돌린다. 실제 tools/Harness/README.md 는 건드리지 않는다. 사용: node test/t_s4_registry.js <VibeManager 폴더>
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? new Proxy({}, { get: () => function () { } }) : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 's4r-')); const vibeDir = path.join(root, '.vibe');
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const HEAD = '== 룰·hook·하네스 등록 정합 점검 · 2026-11-27 19:58:07 ==';
const REG = ['[✗ ] REGISTRY: 도구 287 · 등록부에 없는 도구 2 · 등록부에만 있고 파일 없는 것 0 → --write-registry 로 갱신', '       - (미등록) tools/Harness/verify/formscen_scan.py', '       - (미등록) tools/Harness/verify/lockfacts_scan.py'];
const OUT_REG = [HEAD, '[OK] VM_JSON: 통과', ...REG, '== FAIL — REGISTRY =='].join('\r\n');
const OUT_GONE = [HEAD, '[✗ ] REGISTRY: 도구 287 · 등록부에 없는 도구 1 · 등록부에만 있고 파일 없는 것 1 → --write-registry 로 갱신', '       - (미등록) tools/Harness/verify/a.py', '       - (파일 없음) tools/Harness/verify/b.py'].join('\n');
const OUT_MIX = [HEAD, '[✗ ] HOOKS: settings.json 에 없는 hook 1', '       - x.ps1', ...REG].join('\n');
const OUT_OK = [HEAD, '[OK] REGISTRY: 도구 289 · 등록부에 없는 도구 0 · 등록부에만 있고 파일 없는 것 0', '== OK =='].join('\n');
fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true }); const hj = path.join(root, 'tools', 'Harness', 'harness.json');
fs.writeFileSync(hj, JSON.stringify({ orch: {} }));
const sc = require(path.join(dir, 'orch-selfcheck')); sc.init({ paths: () => ({ root, vibeDir }), vmDir: dir, timer: false, incidents: false });
chk('기본 autoRegistry true', sc.DEF.autoRegistry === true);
chk('REGISTRY 단독 = 미등록 2개', JSON.stringify(sc.regOnly(OUT_REG)) === JSON.stringify(['tools/Harness/verify/formscen_scan.py', 'tools/Harness/verify/lockfacts_scan.py']), JSON.stringify(sc.regOnly(OUT_REG)));
chk('파일 없음 포함 = 실행 안 함', sc.regOnly(OUT_GONE) === null);
chk('다른 절이 같이 있음 = 실행 안 함', sc.regOnly(OUT_MIX) === null);
chk('어긋남 없음 = 실행 안 함', sc.regOnly(OUT_OK) === null);
const fake = seq => { const calls = []; return { calls, run: async a => { calls.push(a.join(' ')); return seq.shift(); } }; };
(async () => {
  let f = fake([{ code: 0, out: '등록부 갱신' }, { code: 0, out: OUT_OK }]); let a = await sc.autoRegistry(OUT_REG, f.run);
  chk('단독 = --write-registry 1회 뒤 다시 잼', f.calls.join('|') === '--write-registry|' && a.ok === true && a.after && a.added.length === 2, f.calls.join('|'));
  f = fake([]); a = await sc.autoRegistry(OUT_GONE, f.run); chk('파일 없음 포함 = 실행 0회', a === null && f.calls.length === 0);
  f = fake([]); a = await sc.autoRegistry(OUT_MIX, f.run); chk('다른 절 같이 있음 = 실행 0회', a === null && f.calls.length === 0);
  f = fake([{ code: 1, out: '[오류] README 를 바꿔 쓰지 못함' }]); a = await sc.autoRegistry(OUT_REG, f.run);
  chk('갱신 실패 = ok false, 다시 재지 않음', a.ok === false && a.code === 1 && f.calls.length === 1 && !a.after);
  f = fake([{ code: 0, out: '' }, { code: 1, out: OUT_REG }]); a = await sc.autoRegistry(OUT_REG, f.run); chk('갱신 뒤에도 REGISTRY 남음 = ok false', a.ok === false && !!a.after);
  // S4 실행 경로: 임시 폴더의 가짜 inventory_check.py(--write-registry 를 받으면 표식 파일을 만들고, 표식이 있으면 OK 출력)
  const inv = path.join(root, 'scripts', 'rules', 'inventory_check.py'); fs.mkdirSync(path.dirname(inv), { recursive: true });
  const py = s => JSON.stringify(s);
  fs.writeFileSync(inv, ['import os, sys', 'D = os.path.dirname(os.path.abspath(__file__)); M = os.path.join(D, "written.flag"); L = os.path.join(D, "calls.log")', 'open(L, "a", encoding="utf-8").write(" ".join(sys.argv[1:]) + "\\n")', 'if "--write-registry" in sys.argv:', '    open(M, "w").write("1"); print("등록부 갱신"); sys.exit(0)', `sys.stdout.buffer.write((${py(OUT_OK)} if os.path.exists(M) else ${py(OUT_REG)}).encode("utf-8"))`, 'sys.exit(0 if os.path.exists(M) else 1)', ''].join('\n'));
  const calls = () => { try { return fs.readFileSync(path.join(path.dirname(inv), 'calls.log'), 'utf8').split('\n').filter(x => x !== '').length; } catch { return 0; } };
  fs.writeFileSync(hj, JSON.stringify({ orch: { autoRegistry: false } }));
  let r = await sc.run(['S4'], '시험'); let s4 = r.checks.S4;
  chk('끔 = 갱신 안 함, REGISTRY warn 남음', calls() === 1 && !s4.info.autoRegistry && s4.items.some(i => i.key === 'S4|inv|REGISTRY' && i.level === 'warn') && !r.autoRegistry, `calls ${calls()}`);
  fs.writeFileSync(hj, JSON.stringify({ orch: {} }));
  r = await sc.run(['S4'], '시험'); s4 = r.checks.S4;
  chk('켬 = 갱신 1회 + 다시 잼(호출 3회 추가)', calls() === 4, `calls ${calls()}`);
  chk('다시 잰 뒤 REGISTRY 항목 빠짐', !s4.items.some(i => i.key === 'S4|inv|REGISTRY'), JSON.stringify(s4.items.map(i => i.key)));
  const saved = JSON.parse(fs.readFileSync(path.join(vibeDir, 'orch', 'selfcheck', 'result.json'), 'utf8'));
  chk('result.json autoRegistry {at, added}', saved.autoRegistry && saved.autoRegistry.at && saved.autoRegistry.added.length === 2, JSON.stringify(saved.autoRegistry));
  chk('S4 info.inventoryExit = 다시 잰 값 0', s4.info.inventoryExit === 0);
  try { sc.dispose && sc.dispose(); } catch { }
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });

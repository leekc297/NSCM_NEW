// 개선안 반영 게이트 엔진 자기점검(S-Z 22차, 2026-11-28): 대상에 tools/Harness/verify/ 나 tools/Harness/rules/ 가 있으면 engine_selfcheck.py 를 돌려 기준선에 없는 실패를 G-ENG 로 셈
//   사례: 20261128093534_SELF 가 VM run_all 123/123 으로 통과했지만 session_work_scan.py --selftest FAIL(09:56). 임시 폴더 + 가짜 engine_selfcheck.py. 사용: node test/t_engine_gate.js <VibeManager 폴더>
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? new Proxy({}, { get: () => function () { } }) : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'enggate-')); const vibeDir = path.join(root, '.vibe'); const vm = path.join(root, 'tools', 'VibeManager');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); return f; };
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_ONLY', orch: { selfTestTimeoutSec: 60 } }));
W('tools/VibeManager/a.js', 'module.exports = 1;\n'); W('tools/VibeManager/package.json', '{"name":"x"}'); W('tools/VibeManager/quick.json', '{"groups":[]}'); W('tools/VibeManager/steps.json', '{"steps":[]}');
fs.mkdirSync(path.join(vm, 'test'), { recursive: true }); fs.copyFileSync(path.join(dir, 'test', 'run_all.js'), path.join(vm, 'test', 'run_all.js'));
W('tools/VibeManager/test/t_a.js', "console.log('PASS a'); console.log('ALL PASS');\n");
const mode = m => W('.vibe/eng_mode.txt', m);
// 가짜 engine_selfcheck.py: mode none = 신규 0, new = SELFTEST_PY 신규 1, nowrite = 결과 파일 안 씀
const tool = W('tools/Harness/verify/engine_selfcheck.py', ['import os, sys, json, time', 'H = os.path.dirname(os.path.abspath(__file__)); R = os.path.abspath(os.path.join(H, "..", "..", ".."))', 'm = open(os.path.join(R, ".vibe", "eng_mode.txt")).read().strip()', 'open(os.path.join(R, ".vibe", "eng_calls.txt"), "a").write(m + "\\n")',
  'if m == "nowrite": sys.exit(2)', 'new = {"PY_COMPILE": [], "SELFTEST_PY": ["session_work_scan.py exit 1 · SOME FAIL"] if m == "new" else []}', 'os.makedirs(os.path.join(R, "Doc", "verify"), exist_ok=True)',
  'json.dump({"at": time.strftime("%Y-%m-%d %H:%M:%S"), "result": "FAIL" if m == "new" else "PASS", "new": new}, open(os.path.join(R, "Doc", "verify", "_engine_selfcheck.json"), "w", encoding="utf-8"), ensure_ascii=False)', 'sys.exit(1 if m == "new" else 0)', ''].join('\n'));
const calls = () => { try { return fs.readFileSync(path.join(vibeDir, 'eng_calls.txt'), 'utf8').split('\n').filter(Boolean).length; } catch { return 0; } };
const sc = require(path.join(dir, 'orch-selfcheck')); sc.init({ paths: () => ({ root, vibeDir }), vmDir: vm, timer: false, incidents: false, docStyle: false });
const gateKey = x => String(x).replace(/\b(?:PASS|FAIL) \d+(?: · |$)/g, ''); // orch-improve.js 와 같은 비교
const HT = ['tools/Harness/verify/facts_scan.py (신규)', 'tools\\Harness\\rules\\vmo_work_areas.csv'];
chk('engTargets = verify, rules 경로만(괄호 뗌, 역슬래시 정리)', JSON.stringify(sc.engTargets([...HT, 'tools/Harness/check.js', 'tools/VibeManager/a.js'])) === JSON.stringify(['tools/Harness/verify/facts_scan.py', 'tools/Harness/rules/vmo_work_areas.csv']));
chk('gateSpec 에 G-ENG(Harness 대상)', sc.gateSpec(HT).some(x => x.id === 'G-ENG' && /engine_selfcheck\.py/.test(x.cmd)));
chk('gateSpec 에 G-ENG 없음(VM 대상만)', !sc.gateSpec(['tools/VibeManager/a.js']).some(x => x.id === 'G-ENG'));
(async () => {
  mode('new'); let e = await sc.engGate(['tools/VibeManager/a.js']); chk('VM 대상만 = 실행 0회', e.skip && calls() === 0);
  e = await sc.engGate(HT); chk('신규 실패 1 = items', e.ok && e.items.length === 1 && /^SELFTEST_PY session_work_scan\.py/.test(e.items[0]) && calls() === 1, JSON.stringify(e.items));
  mode('none'); e = await sc.engGate(HT); chk('신규 0 = items 없음', e.ok && !e.items.length);
  mode('nowrite'); e = await sc.engGate(HT); chk('결과 파일 안 바뀜 = 측정 못함', e.ok === false && /결과 파일 안 바뀜/.test(e.why), e.why);
  // 반영 전·후 게이트 비교(orch-improve 와 같은 방식)
  mode('none'); const pre = await sc.gate({ targets: HT });
  chk('반영 전 게이트 = 통과, 문구에 엔진 자기점검', pre.ok && /엔진 자기점검 신규 실패 0/.test(pre.text) && pre.eng && pre.eng.ok, pre.text);
  mode('new'); let post = await sc.gate({ targets: HT, engBase: pre.eng }); const preBad = new Set(pre.detail.map(gateKey)); let newBad = post.detail.filter(x => !preBad.has(gateKey(x)));
  chk('반영 뒤 신규 실패 = G-ENG 새로 어긋남(게이트 실패)', !post.ok && post.bad.includes('G-ENG') && newBad.length === 1 && /^G-ENG SELFTEST_PY/.test(newBad[0]), JSON.stringify(newBad));
  const pre2 = await sc.gate({ targets: HT }); post = await sc.gate({ targets: HT, engBase: pre2.eng }); newBad = post.detail.filter(x => !new Set(pre2.detail.map(gateKey)).has(gateKey(x)));
  chk('반영 전부터 있던 실패 = 새로 어긋남 아님', !pre2.ok && newBad.length === 0, JSON.stringify(newBad));
  mode('nowrite'); post = await sc.gate({ targets: HT, engBase: pre.eng });
  chk('반영 전 쟀는데 반영 뒤 측정 못함 = G-ENG', post.bad.includes('G-ENG') && post.detail.some(x => /G-ENG 엔진 자기점검 측정 못함/.test(x)));
  post = await sc.gate({ targets: HT }); chk('반영 전 기준 없음 + 측정 못함 = 실패 아님', !post.bad.includes('G-ENG'));
  W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_ONLY', orch: { selfTestTimeoutSec: 60, engineGate: false } })); const n0 = calls(); mode('new');
  post = await sc.gate({ targets: HT }); chk('orch.engineGate false = 실행 0회', calls() === n0 && !post.bad.includes('G-ENG') && /건너뜀/.test(post.text), post.text);
  try { sc.dispose && sc.dispose(); } catch { }
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });

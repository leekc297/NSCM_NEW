// 개선안 20261216020317_INC: VM 밖 지문(extFp)에서 tools/Harness/plan_state.json 을 뺐는지
//   plan_state.json 내용만 바꾸면 지문 같음, 같은 폴더 x.py 를 바꾸면 지문 다름. 사용: node test/t_orch_selfcheck_extfp.js <VibeManager 폴더>
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? new Proxy({}, { get: () => function () { } }) : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'extfp-')); const vibeDir = path.join(root, '.vibe'); const vm = path.join(root, 'tools', 'VibeManager');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); return f; };
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_ONLY', orch: {} })); W('tools/Harness/plan_state.json', '{"items":[]}'); W('tools/Harness/x.py', 'x = 1\n');
W('tools/Docs/a.py', 'x = 1\n'); W('tools/CloudPkg/a.py', 'x = 1\n'); W('tools/Analysis/a.py', 'x = 1\n'); W('.claude/hooks/a.js', '// a\n'); // EXT_DIRS 폴더가 없으면 지문 ''
W('_artifacts/_deploy_packages/P1/00_README.md', 'p1\n'); W('tools/VibeManager/package.json', '{"name":"x"}');
const sc = require(path.join(dir, 'orch-selfcheck')); sc.init({ paths: () => ({ root, vibeDir }), vmDir: vm, timer: false, incidents: false, docStyle: false });
// 파일 해시는 크기:수정 시각이 같으면 앞 값을 다시 씀. 바꾼 뒤 수정 시각을 옮겨 새로 읽게 함
const touch = rel => { const f = path.join(root, rel); const t = new Date(Date.now() + 5000); fs.utimesSync(f, t, t); };
try {
  const a = sc._extFp({ map: true }); chk('지문을 읽음', !!a.fp && !!a.map, a.fp);
  chk('plan_state.json 은 지문 표에 없음', a.map && !('tools/Harness/plan_state.json' in a.map) && 'tools/Harness/x.py' in a.map, a.map && Object.keys(a.map).join(','));
  W('tools/Harness/plan_state.json', '{"items":[{"id":"P1","done":true}]}'); touch('tools/Harness/plan_state.json');
  const b = sc._extFp(); chk('plan_state.json 만 바꾸면 지문 같음', b === a.fp, `${a.fp} / ${b}`);
  W('tools/Harness/x.py', 'x = 22\n'); touch('tools/Harness/x.py');
  const c = sc._extFp(); chk('x.py 를 바꾸면 지문 다름', !!c && c !== b, `${b} / ${c}`);
  // 개선안 20261216020319_INC: tools/Docs/_once 일회성 스크립트는 지문에서 뺌. tools/Docs/_oncex 처럼 앞머리만 닮은 폴더는 넣음
  W('tools/Docs/_once/fix.py', 'x = 1\n'); W('tools/Docs/_oncex/k.py', 'x = 1\n'); const d = sc._extFp({ map: true });
  chk('_once 파일은 지문 표에 없음, _oncex 는 있음', d.map && !Object.keys(d.map).some(k => k.startsWith('tools/Docs/_once/')) && 'tools/Docs/_oncex/k.py' in d.map, d.map && Object.keys(d.map).join(','));
  W('tools/Docs/_once/fix.py', 'x = 333\n'); touch('tools/Docs/_once/fix.py'); W('tools/Docs/_once/new.py', 'y = 1\n');
  const e = sc._extFp(); chk('_once 파일을 바꾸거나 더해도 지문 같음', e === d.fp, `${d.fp} / ${e}`);
} finally { try { fs.rmSync(root, { recursive: true, force: true }); } catch { } }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);

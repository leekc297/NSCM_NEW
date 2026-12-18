// quick.json, steps.json 경로 변수(verifyDir, tobeDir, beDir) 치환(개선안 20261218005519_SELF)
//   사용: node test/t_path_vars_subst.js <VibeManager 폴더>
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const stub = new Proxy(function () { }, { get: (t, k) => (k === 'then' ? undefined : stub), apply: () => stub, construct: () => stub });
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? stub : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pathvars-'));
const p = { root, genDir: path.join(root, 'Doc/gen'), verifyDir: path.join(root, 'Doc/verify'), tobeDir: path.join(root, 'nscm-fe'), beDir: path.join(root, 'nscm-be'), vibeDir: path.join(root, '.vibe'), extDir: dir };
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const norm = s => String(s).replace(/\\/g, '/');
try {
  const wb = require(path.join(dir, 'workbench'));
  const sq = wb._substQ; const vars = Object.assign({}, p, { id: 'SCP0001' });
  chk('substQ: ${verifyDir}/${id}/x.json = <root>/Doc/verify/<ID>/x.json', norm(sq('${verifyDir}/${id}/x.json', vars)) === norm(path.join(root, 'Doc/verify/SCP0001/x.json')), sq('${verifyDir}/${id}/x.json', vars));
  chk('substQ: ${beDir} = <root>/nscm-be', norm(sq('${beDir}', p)) === norm(path.join(root, 'nscm-be')));
  chk('substQ: ${root} 종전 값', sq('${root}/tools', p) === root + '/tools');
  chk('substQ: ${genDir} 종전 값', sq('${genDir}/${id}', vars) === p.genDir + '/SCP0001');
  chk('substQ: 모르는 변수는 그대로', sq('${nope}', p) === '${nope}');
  // missingInput: ${verifyDir} 경로의 파일이 있으면 null
  fs.mkdirSync(path.join(root, 'Doc/verify/SCP0001'), { recursive: true }); fs.writeFileSync(path.join(root, 'Doc/verify/SCP0001/x.json'), '{}');
  chk('missingInput: ${verifyDir}/${id}/x.json 있음 = null', wb._missingInput(p, ['${verifyDir}/${id}/x.json'], 'SCP0001') === null);
  chk('missingInput: ${tobeDir}/없는파일 = 없음 이유', /없음/.test(String(wb._missingInput(p, ['${tobeDir}/none.txt'], 'SCP0001'))));
  const pp = require(path.join(dir, 'prompt-panel'));
  chk('prompt-panel subst: ${beDir} = <root>/nscm-be', norm(pp._subst('${beDir}', p)) === norm(path.join(root, 'nscm-be')));
  chk('prompt-panel subst: ${root} 종전 값', pp._subst('${root}', p) === root);
  // 소스 정적 확인: 읽는 곳이 root 만 넘기지 않음
  const wbSrc = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8'); const ppSrc = fs.readFileSync(path.join(dir, 'prompt-panel.js'), 'utf8');
  const agSrc = fs.readFileSync(path.join(dir, 'orch-agent.js'), 'utf8'); const exSrc = fs.readFileSync(path.join(dir, 'extension.js'), 'utf8');
  chk('workbench, prompt-panel: { root: p.root } 0곳', !/\{ root: p\.root \}/.test(wbSrc + ppSrc));
  chk('workbench, orch-agent: replace(${root}) 사슬 0곳', !/replace\(\/\\\$\\\{root\\\}\/g/.test(wbSrc + agSrc));
  chk('extension: 입력 기본값 치환', /subst\(inp\.default, p\)/.test(exSrc));
} catch (e) { chk('실행 오류', false, e && e.stack); }
try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);

// 개선안 20261218040529_SELF 시험: mod-load.js load(caller, n, dir)
//   (다) orch-selfcheck 가 require.cache 에 없으면 확인 없이 require
//   (가) 옛 판 a.js(f 없음)를 불러 둔 뒤 a.js 가 f 를 가진 판으로 바뀜. b.js 가 require('./a').f() 를 부르면 load = null, require.cache 에 b 없음
//   (나) 불러 둔 a.js 에 f 가 있으면 load 가 모듈을 돌려줌
'use strict';
const fs = require('fs'); const path = require('path'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log(`PASS ${m}`); } else { fail++; console.log(`FAIL ${m}`); } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vm_modload_'));
const w = (n, s) => fs.writeFileSync(path.join(tmp, n), `'use strict';\n${s}\n`, 'utf8');
const inCache = n => !!require.cache[path.join(tmp, n)];
try {
  const scKey = require.resolve(path.join(dir, 'orch-selfcheck.js'));
  const ml = require(path.join(dir, 'mod-load.js'));
  // (다) orch-selfcheck 없음 = 확인 없이 require
  w('a.js', 'module.exports = { g: () => 1 };');
  require(path.join(tmp, 'a.js'));
  w('a.js', 'module.exports = { g: () => 1, f: () => 2 };');
  w('b1.js', "module.exports = { h: () => require('./a').f() };");
  ok(!require.cache[scKey], '(다) 시작 때 orch-selfcheck 불러지지 않음');
  const b1 = ml.load('t', 'b1', tmp);
  ok(b1 && typeof b1.h === 'function' && inCache('b1.js'), '(다) orch-selfcheck 없으면 확인 없이 require');
  // (가) orch-selfcheck 를 불러 둔 뒤 같은 상태 = null
  const sc = require(scKey);
  ok(typeof sc.coldLoadWait === 'function', '(가) orch-selfcheck 가 coldLoadWait 를 내보냄');
  w('b2.js', "module.exports = { h: () => require('./a').f() };");
  const b2 = ml.load('t', 'b2', tmp);
  ok(b2 === null, `(가) 옛 판 a.js 에 f 없음 = load null (${sc.coldLoadWait('b2', tmp)})`);
  ok(!inCache('b2.js'), '(가) require.cache 에 b2 없음');
  ok(ml.load('t', 'b2', tmp) === null, '(가) 두 번째 호출도 null');
  // (나) 불러 둔 판에 f 있음 = 모듈 반환
  w('a2.js', 'module.exports = { f: () => 3 };');
  require(path.join(tmp, 'a2.js'));
  w('b3.js', "module.exports = { h: () => require('./a2').f() };");
  const b3 = ml.load('t', 'b3', tmp);
  ok(b3 && b3.h() === 3 && inCache('b3.js'), '(나) 불러 둔 a2.js 에 f 있음 = 모듈 반환, h()=3');
  ok(ml.load('t', 'no_such_mod', tmp) === null, '없는 모듈 = null');
} finally { try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { /* 지우지 못함 */ } }
console.log(fail ? `FAIL ${fail} / PASS ${pass}` : `ALL PASS ${pass}`);
process.exit(fail ? 1 : 0);

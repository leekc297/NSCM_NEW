// 자가진단 S1 정의 안 된 이름 검사(2026-11-27 09:50 창 다시 로드 뒤 workbench.postVision 'p is not defined' 보완)
//   임시 VM 폴더와 임시 .vibe 에서만 실행. eslint 는 저장소 nscm-fe/node_modules 것을 씀(없으면 건너뜀 확인)
//   사용: node test/t_s1_undef.js <VibeManager 폴더>
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? new Proxy({}, { get: () => function () { } }) : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const realRoot = path.resolve(dir, '..', '..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 's1u-')); const vmd = path.join(tmp, 'vm');
const mk = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s, 'utf8'); }; const NL = String.fromCharCode(10);
mk(path.join(vmd, 'a.js'), ['const fs = require(\'fs\');', 'function f() { return visionHistory(p); }', 'function visionHistory(x) { return x; }', 'module.exports = { f, fs };'].join(NL));
mk(path.join(vmd, 'b.js'), ['const html = () => { document.body.innerHTML = window.name; const v = acquireVsCodeApi(); return v; };', 'module.exports = { html, t: setTimeout, b: Buffer, d: __dirname };'].join(NL));
mk(path.join(vmd, 'c.js'), ['{ const orchState = 1; }', 'function g() { return orchState; }', 'module.exports = g;'].join(NL));
// 개선안 20261202040955_SELF: 함수 글을 템플릿 문자열에 넣어 웹뷰에서 도는 코드의 브라우저 이름은 항목 아님. 변수 이름과 겹치는 전역(event)과 정의 안 된 이름(p)은 항목
mk(path.join(vmd, 'd.js'), ['function liveBoot(root) { const mo = new MutationObserver(() => requestAnimationFrame(() => getComputedStyle(root))); mo.observe(root, { childList: true }); }', 'const BOOT = `(${liveBoot})(this.parentElement)`;', 'function h() { return [p, event]; }', 'module.exports = { BOOT, h };'].join(NL));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const sc = require(path.join(dir, 'orch-selfcheck'));
const hasEslint = fs.existsSync(path.join(realRoot, 'nscm-fe', 'node_modules', 'eslint', 'lib', 'api.js'));
sc.init({ paths: () => ({ root: realRoot, vibeDir: path.join(tmp, '.vibe') }), vmDir: vmd, timer: false, incidents: false, undefCheck: true }); // 기본은 꺼짐(selfUndefCheck false) · 시험만 켬
sc.run(['S1'], '시험').then(r => {
  const c = r.checks.S1; const keys = c.items.map(i => i.key);
  if (!hasEslint) { chk('eslint 없음 = 검사 건너뜀 표시', /eslint 없음/.test(String(c.info.undef))); }
  else {
    chk("a.js 정의 안 된 이름 'p' = 실패 항목", keys.includes('S1|undef|a.js|p') && c.status === 'fail', JSON.stringify(keys));
    chk('함수 선언과 require 는 항목 아님', !keys.some(k => /visionHistory|require/.test(k)));
    chk('웹뷰 이름(document, window, acquireVsCodeApi)과 node 전역(setTimeout, Buffer, __dirname) = 항목 없음', !keys.some(k => /\|b\.js\|/.test(k)), JSON.stringify(keys));
    chk("블록 밖에서 쓴 블록 안 const(orchState) = 항목", keys.includes('S1|undef|c.js|orchState'));
    chk('템플릿 문자열에 넣는 함수의 브라우저 이름(MutationObserver, requestAnimationFrame, getComputedStyle) = 항목 없음', !keys.some(k => /\|d\.js\|(MutationObserver|requestAnimationFrame|getComputedStyle)$/.test(k)), JSON.stringify(keys));
    chk("같은 파일의 정의 안 된 이름 'p' 와 'event' = 항목", keys.includes('S1|undef|d.js|p') && keys.includes('S1|undef|d.js|event'), JSON.stringify(keys));
    chk('info.undef 에 건수와 ms', /^\d+건 · \d+ms$/.test(String(c.info.undef)), String(c.info.undef));
    chk('결과는 임시 .vibe 에만 씀', fs.existsSync(path.join(tmp, '.vibe', 'orch', 'selfcheck', 'result.json')));
  }
  if (!hasEslint) return null;
  // 개선안 20261209044359_INC: 설정이 꺼져 있어도 반영 게이트 회차는 정의 안 된 이름 검사를 돌림(주석에 묻힌 const 선언)
  const vg = path.join(tmp, 'vmg'); mk(path.join(vg, 'e.js'), ["function h(m) { go(m); // 메모 const cwd = m.cwd || '';", '  return cwd; }', 'function go(x) { return x; }', 'module.exports = { h };'].join(NL));
  sc.init({ paths: () => ({ root: realRoot, vibeDir: path.join(tmp, '.vibe2') }), vmDir: vg, timer: false, incidents: false, undefCheck: false, docStyle: false, engineGate: false });
  return sc.run(['S1'], '정기').then(r0 => {
    chk('설정 꺼짐 + 정기 회차 = 정의 안 된 이름 검사 안 함', !r0.checks.S1.items.some(i => /^S1\|undef\|/.test(i.key)) && /꺼짐/.test(String(r0.checks.S1.info.undef)), String(r0.checks.S1.info.undef));
    return sc.gate({ propId: 't_s1_undef' });
  }).then(g => {
    chk("설정 꺼짐 + 반영 게이트 = 주석에 묻힌 const 의 'cwd' 가 S1 실패", g.bad.includes('S1') && g.detailKeys.includes('S1|undef|e.js|cwd'), JSON.stringify(g.detailKeys));
    chk('게이트 검사 목록 S1 문구에 정의 안 된 이름 검사', /정의 안 된 이름/.test(sc.gateSpec([])[0].what));
    // 개선안 20261218001919_INC: 구문 오류 파일 1개 = S1|<파일> 키 1개(eslint '해석 실패' 항목 중복 없음), 구문 오류 없는 파일의 정의 안 된 이름은 종전대로
    const vs = path.join(tmp, 'vms'); mk(path.join(vs, 'again.js'), 'function again( {' + NL); mk(path.join(vs, 'fine.js'), 'module.exports = () => zz;' + NL);
    const r = require(path.join(dir, 'selfcheck-s1')).scan({ vmDir: vs, root: realRoot, undef: true });
    const ka = r.items.filter(i => i.file === 'again.js').map(i => i.key);
    chk("'function again( {' 파일 1개 = 키 S1|again.js 1개", ka.length === 1 && ka[0] === 'S1|again.js' && r.items.some(i => i.key === 'S1|undef|fine.js|zz'), JSON.stringify(r.items.map(i => i.key)));
  });
}).then(() => {
  try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
}).catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });

// 웹뷰 공용 모듈 시험(2026-11-26 개선안 20261126164322_SELF): webview-kit.js 마크다운 렌더, Ctrl+A 범위, 경계 막대, 글래스 CSS
//   웹뷰 4개 파일(jobs, orchestra, workbench, history)이 복사본 없이 공용 모듈을 쓰는지, 규칙 점검 지시문에 공용 모듈이 있는지도 봄
//   사용: node test/t_webview_kit.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const vm = require('vm');
const Module = require('module'); const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? new Proxy({}, { get: () => () => { } }) : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const NL = String.fromCharCode(10), BT = String.fromCharCode(96);
const kit = require(path.join(dir, 'webview-kit.js'));

// 1. 마크다운 렌더 표본
const md = kit.mdHtml;
chk('md 표', md(['| A | B |', '|---|---|', '| 1 | **2** |'].join(NL)) === '<div class="mdtw"><table class="mdt"><thead><tr><th>A</th><th>B</th></tr></thead><tbody><tr><td>1</td><td><b>2</b></td></tr></tbody></table></div>');
chk('md 목록 중첩', md(['- a', '  - b', '- c'].join(NL)) === '<ul class="mdlist"><li>a<ul class="mdlist"><li>b</li></ul></li><li>c</li></ul>', md(['- a', '  - b', '- c'].join(NL)));
chk('md 번호 목록 시작 번호', md('3. x') === '<ol start="3" class="mdlist"><li>x</li></ol>', md('3. x'));
chk('md 제목, 구분선', md(['## 제목', '---'].join(NL)) === '<div class="mdh mdh2">제목</div><hr class="mdhr">');
chk('md 코드 블록 글자 그대로', md([BT + BT + BT, '<b>x</b>', BT + BT + BT].join(NL)) === '<pre class="mdpre"><code>&lt;b&gt;x&lt;/b&gt;</code></pre>');
chk('md 글 안 HTML 은 글자', md('<script>a</script>') === '<p class="mdp">&lt;script&gt;a&lt;/script&gt;</p>');
chk('md 링크, 인라인 코드', md('[f](a.js#L3) ' + BT + 'x<y' + BT) === '<p class="mdp"><a class="mdl" href="#" data-href="a.js#L3">f</a> <code class="mdc">x&lt;y</code></p>', md('[f](a.js#L3) ' + BT + 'x<y' + BT));
chk('md 인용, CR 제거', md('> q' + String.fromCharCode(13) + NL + '> r') === '<blockquote class="mdq">q<br>r</blockquote>');

// 2. 브라우저 코드(script())를 가짜 DOM 에서 실행: 마크다운 결과가 Node 와 같고, Ctrl+A 가 마지막으로 누른 창만 고름
function fakeDom() {
  const h = {}; const sel = { ranges: [], removeAllRanges() { this.ranges = []; }, addRange(r) { this.ranges.push(r); }, toString() { return this.ranges.map(r => r.node.text).join(''); } };
  const mkEl = (cls, text, shown) => ({ cls, text, isConnected: true, getClientRects: () => (shown === false ? [] : [1]), closest(s) { return s === cls ? this : null; }, classList: { set: new Set(), add(c) { this.set.add(c); }, remove(c) { this.set.delete(c); } } });
  const document = {
    body: { tagName: 'BODY' }, activeElement: null, execCalls: [],
    addEventListener(t, f) { (h[t] = h[t] || []).push(f); },
    createRange: () => ({ selectNodeContents(n) { this.node = n; } }),
    execCommand(cmd) { document.execCalls.push(cmd); return 'native'; },
  };
  document.activeElement = document.body;
  const window = { getSelection: () => sel };
  const fire = (t, e) => (h[t] || []).forEach(f => f(e));
  return { document, window, sel, mkEl, fire };
}
{
  const d = fakeDom(); const ctx = vm.createContext({ document: d.document, window: d.window, String, Math, parseInt });
  vm.runInContext(kit.script() + NL + "var pick=kitSelScope('.log');kitSelAll(pick);", ctx);
  chk('script(): 마크다운 결과가 Node 함수와 같음', vm.runInContext('mdHtml(' + JSON.stringify(['# t', '| a |', '|-|', '| 1 |', '- x'].join(NL)) + ')', ctx) === md(['# t', '| a |', '|-|', '| 1 |', '- x'].join(NL)));
  const log = d.mkEl('.log', 'LOGTEXT'); const other = d.mkEl('.etc', 'OTHER');
  let prevented = 0; const key = (target) => ({ ctrlKey: true, metaKey: false, shiftKey: false, altKey: false, key: 'a', target, preventDefault() { prevented++; } });
  d.fire('pointerdown', { target: other }); d.fire('keydown', key(other));
  chk('Ctrl+A: 로그 창 밖을 눌렀으면 기본 동작', prevented === 0 && d.sel.ranges.length === 0);
  d.fire('pointerdown', { target: log }); d.fire('keydown', key(log));
  chk('Ctrl+A: 마지막으로 누른 로그 창 글만 선택', prevented === 1 && d.sel.toString() === 'LOGTEXT');
  d.document.activeElement = { tagName: 'INPUT' }; d.sel.removeAllRanges(); d.fire('keydown', key(log));
  chk('Ctrl+A: 입력칸 포커스면 기본 동작', prevented === 1 && d.sel.ranges.length === 0);
  d.document.activeElement = d.document.body;
  chk('본체 selectAll 명령: 로그 창이 대상이면 가로챔', vm.runInContext("document.execCommand('selectAll')", ctx) === true && d.document.execCalls.length === 0 && d.sel.toString() === 'LOGTEXT');
  chk('본체 copy 명령은 그대로 넘김', vm.runInContext("document.execCommand('copy')", ctx) === 'native' && d.document.execCalls.join() === 'copy');
  d.fire('pointerdown', { target: other });
  chk('본체 selectAll 명령: 로그 창 밖이면 그대로 넘김', vm.runInContext("document.execCommand('selectAll')", ctx) === 'native');
  // 경계 막대 끌기
  const sp = d.mkEl('.sp', ''); let cap = 0, moved = 0, ended = 0; sp.setPointerCapture = () => { cap++; }; let pd = 0;
  ctx.sp = sp; ctx.ev = { pointerId: 1, preventDefault() { pd++; } }; ctx.mv = () => { moved++; }; ctx.en = () => { ended++; };
  vm.runInContext('kitDrag(sp,ev,mv,en)', ctx);
  chk('kitDrag: 시작 = 기본 동작 막음, 캡처, .drag', pd === 1 && cap === 1 && sp.classList.set.has('drag') && typeof sp.onpointermove === 'function');
  sp.onpointermove({}); sp.onpointerup({});
  chk('kitDrag: 놓으면 처리기 해제, .drag 제거, end 호출', moved === 1 && ended === 1 && sp.onpointermove === null && sp.onpointerup === null && !sp.classList.set.has('drag'));
}
chk('script(): 백틱, ${ 없음(웹뷰 템플릿 문자열 안에 넣어도 안전)', !kit.script().includes(BT) && !kit.script().includes('${'));
chk("script(['drag']): kitDrag 만", kit.script(['drag']).includes('function kitDrag') && !kit.script(['drag']).includes('function mdHtml'));
chk('glassCss: :root, body, .glass, 투명도 줄이기', /^:root\{--fg:/.test(kit.glassCss()) && kit.glassCss().includes('.glass{background:var(--g1)') && kit.glassCss().includes('prefers-reduced-transparency') && !kit.glassCss(false).includes('prefers-reduced-transparency'));
// R405(2026-12-03 사용자 지시 '초록색 계열 사용 안 함'): 성공 표시 색 --ok 는 glassCss 한 곳에서 VMA 와 같은 파랑 회색으로 정의하고 초록 고정값을 쓰지 않음
chk('glassCss: --ok = VMA 파랑 회색, 초록 고정값 없음', kit.glassCss().includes('--ok:color-mix(in srgb,var(--vscode-charts-blue,#3794ff) 55%,#8b93a7)') && kit.glassCss(false).includes('--ok:') && !/#3fb950|#56d364/i.test(kit.glassCss()));
// 2-1. Ctrl+휠 확대, 축소 kitZoom(R408, 개선안 20261210055458_SELF): 가짜 상태 객체 st, 가짜 요소에서 실행. 공용 파일이 페이지 변수 vscode 를 쓰지 않음
{
  const mkZ = (state) => {
    const st = { v: state, getState() { return this.v; }, setState(v) { this.v = v; } };
    const hs = {}; const props = {}; const body = { kids: [], appendChild(n) { this.kids.push(n); } };
    const tgt = { style: { setProperty(k, v) { props[k] = v; } }, addEventListener(t, f, o) { hs[t] = { f, o }; } };
    const document = { body, querySelector: s => (s === '#log' ? tgt : null), createElement: () => ({ hidden: true, textContent: '' }) };
    const timers = []; const order = [];
    const ctx = vm.createContext({ document, st, Math, Number, String, Object, setTimeout: (f) => { timers.push(f); return timers.length; }, clearTimeout() { },
      opt: { before: () => { order.push('before'); return 7; }, after: (b) => { order.push('after:' + b); } } });
    vm.runInContext(kit.script(['zoom']), ctx);
    const wheel = (dy, ctrl) => { let p = 0; hs.wheel.f({ ctrlKey: ctrl !== false, deltaY: dy, preventDefault() { p++; } }); return p; };
    return { st, props, body, hs, ctx, timers, order, wheel, z: () => vm.runInContext("kitZoom(st,'#log','log',opt)", ctx) };
  };
  const a = mkZ({ sideW: 300 }); const za = a.z();
  chk('kitZoom: 저장 배율 없으면 1, --cz 1, 휠 처리기 passive false', za.get() === 1 && a.props['--cz'] === '1' && a.hs.wheel && a.hs.wheel.o.passive === false);
  const b = mkZ({ kitZoom: { log: 1.3, chat: 0.8 } });
  chk('kitZoom: 저장 배율로 시작', b.z().get() === 1.3 && b.props['--cz'] === '1.3');
  const pv = a.wheel(-100);
  chk('kitZoom: Ctrl+휠 위 = +0.1, 기본 동작 막음, 상태 저장', pv === 1 && za.get() === 1.1 && a.props['--cz'] === '1.1' && a.st.v.kitZoom.log === 1.1, JSON.stringify(a.st.v));
  chk('kitZoom: 다른 상태 키 유지', a.st.v.sideW === 300);
  b.wheel(100); chk('kitZoom: 다른 key 배율 유지(chat 0.8), 휠 아래 = -0.1', b.st.v.kitZoom.chat === 0.8 && b.st.v.kitZoom.log === 1.2, JSON.stringify(b.st.v));
  for (let i = 0; i < 20; i++) a.wheel(-100);
  chk('kitZoom: 최대 2배', za.get() === 2 && a.props['--cz'] === '2');
  for (let i = 0; i < 30; i++) a.wheel(100);
  chk('kitZoom: 최소 0.6배', za.get() === 0.6 && a.st.v.kitZoom.log === 0.6);
  const before = za.get(); const pn = a.wheel(-100, false);
  chk('kitZoom: Ctrl 없는 휠은 그대로 넘김', pn === 0 && za.get() === before);
  chk('kitZoom: 배율 표시 1개, 900ms 뒤 숨김', a.body.kids.length === 1 && a.body.kids[0].textContent === '60%' && a.body.kids[0].hidden === false && (a.timers[a.timers.length - 1](), a.body.kids[0].hidden === true));
  chk('kitZoom: opt.before 값이 opt.after 로 넘어감', a.order[0] === 'before' && a.order[1] === 'after:7');
  chk('kitZoom: 같은 요소에 다시 부르면 같은 객체, 처리기 1번', a.z() === za);
  chk('kitZoom: 대상 요소 없으면 null', vm.runInContext("kitZoom(st,'#none','x')", a.ctx) === null);
  const c = mkZ(undefined); chk('kitZoom: 상태 없음(getState undefined) = 1에서 시작, 저장', c.z().get() === 1 && (c.wheel(-1), c.st.v.kitZoom.log === 1.1));
  chk("script(['zoom']): kitZoom 만", kit.script(['zoom']).includes('function kitZoom') && !kit.script(['zoom']).includes('function kitDrag') && !kit.script(['zoom']).includes('function mdHtml'));
  chk('kitZoom: 함수 글에 페이지 변수 vscode 없음', !/(^|[^-\w])vscode\b/.test(kit.kitZoom.toString()));
}

// 3. 웹뷰 파일에 복사본이 없고 공용 모듈을 씀
const src = f => fs.readFileSync(path.join(dir, f), 'utf8');
const files = ['jobs.js', 'orchestra.js', 'workbench.js', 'history.js'];
const cnt = (re) => files.map(f => (src(f).match(re) || []).length).reduce((a, b) => a + b, 0);
chk('function mdHtml 복사본 0', cnt(/function mdHtml\(/g) === 0, String(cnt(/function mdHtml\(/g)));
chk('selectAll 가로채기 복사본 0', cnt(/document\.execCommand=function/g) === 0, String(cnt(/document\.execCommand=function/g)));
chk('setPointerCapture 복사본 0', cnt(/setPointerCapture/g) === 0, String(cnt(/setPointerCapture/g)));
chk('.glass 기본 규칙 복사본 0', cnt(/\.glass\{background:var\(--g1\);border:1px solid var\(--gb\);border-radius:12px/g) === 0);
for (const f of files) chk(`${f}: webview-kit.js 사용`, src(f).includes("require('./webview-kit')"));
// R405(개선안 20261212181545_SELF): glassCss 를 쓰는 웹뷰 2개는 --ok 를 다시 정의하지 않고 초록 고정값을 쓰지 않음
for (const f of ['orchestra.js', 'history.js']) { const hit = src(f).match(/--ok\s*:|#3fb950|#56d364|63,\s*185,\s*80|charts-green|#3fb9a8/gi) || []; chk(`${f}: --ok 정의, 초록 고정값 0곳`, hit.length === 0, String(hit.length)); }
// R408(개선안 20261210045803_SELF): 글을 보이는 영역은 kitZoom 을 부르고 배율 CSS 가 있음. 종전 czWatch 없음
for (const [f, css] of [['workbench.js', '.logbody>*'], ['orchestra.js', '.log>*'], ['history.js', '#r>*'], ['jobs.js', '#log>*']]) { const n = (src(f).match(/kitZoom\(vscode,/g) || []).length; chk(`${f}: kitZoom 호출 1건 이상, 배율 CSS`, n >= 1 && src(f).includes(css) && src(f).includes('zoom:var(--cz,1)') && src(f).includes('.cztip{'), String(n)); }
{ // 개선안 20261217102817_SELF: jobs.js addLog 글 줄도 요소(span)로 붙어 #log>* 배율을 받음
  const js = src('jobs.js').split(String.fromCharCode(13)).join(''); const a = js.indexOf('function logSpan('), b = js.indexOf('let recentSel=');
  const kids = []; const log = { scrollHeight: 0, scrollTop: 0, clientHeight: 0, textContent: '', get childNodes() { return kids; }, appendChild(n) { kids.push(n); }, removeChild() { kids.shift(); } };
  const ctx = vm.createContext({ document: { createElement: t => ({ nodeType: 1, tagName: t.toUpperCase(), textContent: '' }), createTextNode: t => ({ nodeType: 3, textContent: t }) }, $: () => log, isMdChunk: () => false, mdEl: () => ({ nodeType: 1, tagName: 'DIV' }) });
  vm.runInContext(js.slice(a, b) + ';addLog("줄1\\n", true, "stdout");', ctx);
  chk('jobs: addLog 글 줄 = span 요소(#log>* 배율 대상), createTextNode 안 씀', a > 0 && kids.length === 1 && kids[0].nodeType === 1 && kids[0].tagName === 'SPAN' && kids[0].textContent === '줄1\n' && !/createTextNode\(text\)/.test(js.slice(a, b)), JSON.stringify(kids));
}
chk('workbench.js: czWatch 정의 0건', !/function czWatch/.test(src('workbench.js')));
{ // 종전 chatZoom 이관: zoomWatch 를 가짜 상태에서 실행
  const js = src('workbench.js'); const a = js.indexOf('function zoomWatch('), b = js.indexOf('if(document.readyState', a);
  const run = v => { const st = { v }; const keys = []; vm.runInContext(js.slice(a, b) + ';zoomWatch();', vm.createContext({ vscode: { getState: () => st.v, setState: x => { st.v = x; } }, kitZoom: (s, q, k) => keys.push(k), $: () => null, chatStick() { }, Object })); return { v: st.v, keys }; };
  const r = run({ id: 'X', chatZoom: 1.4 }); chk('chatZoom 1.4 = kitZoom.chat 1.4, 다른 상태 유지', r.v.kitZoom.chat === 1.4 && !('chatZoom' in r.v) && r.v.id === 'X' && r.keys.join() === 'chat,log,rplog,felog,belog', JSON.stringify(r));
  chk('kitZoom.chat 이 있으면 그 값 유지', run({ chatZoom: 1.4, kitZoom: { chat: 0.8 } }).v.kitZoom.chat === 0.8);
}
// 3-1. VMW 로그 높이 경계 막대(2026-11-30 개선안 20261130071222_SELF, R179): jobs.js 코드를 가짜 DOM 에서 실행
{
  const js = src('jobs.js').split(String.fromCharCode(13)).join(''); const a = js.indexOf('function setLogH('), b = js.indexOf('function mdEl(');
  chk('jobs: .logwrap 앞 가로 경계 막대', /<div class="hsplit" id="hsplit" role="separator" aria-orientation="horizontal"[^\n]*\n\s*<div class="logwrap">/.test(js) && /\.hsplit\{[^}]*cursor:row-resize/.test(js));
  const mk = () => { const s = new Set(); return { style: {}, s, classList: { add: c => s.add(c), remove: c => s.delete(c), toggle: (c, on) => { if (on) s.add(c); else s.delete(c); } }, setPointerCapture() { } }; };
  const run = state => { const L = mk(), R = mk(), sp = mk(); L.getBoundingClientRect = () => ({ height: parseFloat(L.style.height) || 300 }); const st = { v: state };
    const ctx = vm.createContext({ document: { body: mk(), querySelector: q => (q === '.logwrap' ? L : R) }, window: { innerHeight: 1000 }, vscode: { getState: () => st.v, setState: v => { st.v = v; } }, $: () => sp, Math, Number, Object });
    vm.runInContext(kit.script(['drag']) + NL + js.slice(a, b), ctx); return { L, R, sp, st, drag: (y0, y1) => { sp.onpointerdown({ button: 0, pointerId: 1, clientY: y0, preventDefault() { } }); if (y1 != null) sp.onpointermove({ clientY: y1 }); sp.onpointerup({}); } }; };
  const w = run({ sideW: 320 });
  chk('jobs: 남긴 높이 없으면 기본 30%', !w.L.style.height && !w.R.s.has('logSet'));
  w.drag(700, 700 - 100); chk('jobs: 위로 100px 끌면 로그 400px, logH 저장, 다른 상태 유지', w.L.style.height === '400px' && w.st.v.logH === 400 && w.st.v.sideW === 320 && w.R.s.has('logSet'), JSON.stringify(w.st.v));
  w.drag(600, -900); chk('jobs: 최대 창 높이 70%', w.L.style.height === '700px', w.L.style.height);
  w.drag(300, 2000); chk('jobs: 최소 110px', w.L.style.height === '110px' && w.st.v.logH === 110, w.L.style.height);
  w.sp.ondblclick(); chk('jobs: 두 번 누르면 30%, logH 지움', w.L.style.height === '' && !('logH' in w.st.v) && w.st.v.sideW === 320 && !w.R.s.has('logSet'));
  w.drag(700); chk('jobs: 끌지 않고 누르기만 하면 저장 안 함', !('logH' in w.st.v));
  chk('jobs: 창을 다시 열면 남긴 높이', run({ logH: 250 }).L.style.height === '250px');
}
// 4. 규칙 점검이 공용 모듈을 먼저 봄
try { const u = require(path.join(dir, 'orch-userrule.js')); u.init({ paths: () => ({ root: dir, vibeDir: path.join(dir, '.vibe') }) });
  chk('orch-userrule SCOPE_FILES 맨 앞 = webview-kit.js', u.SCOPE_FILES[0] === 'webview-kit.js');
  chk('orch-userrule 지시문에 공용 모듈 묶음 지시', /webview-kit\.js 로 한 1건으로 묶는다/.test(u.buildPrompt([])));
} catch (e) { chk('orch-userrule 불러오기', false, e.message); }
// 5. VMO Agent 탭 응답 대기 이중 진자(규칙 R461, 개선안 20261210001446_SELF): orchestra.js 의 진자 코드와 agAdd 를 가짜 DOM 에서 실행
{ const src = fs.readFileSync(path.join(dir, 'orchestra.js'), 'utf8').replace(/\r/g, ''); const wb = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
  const a = src.indexOf('const DP={'), z = src.indexOf('\nfunction agStatus(s)', a); const code = a >= 0 && z > a ? src.slice(a, z).split('\\\\').join('\\') : '';
  chk('진자: orchestra.js 에 코드 있음', !!code);
  { const k = require(path.join(dir, 'webview-kit.js')); const n = f => (fs.readFileSync(path.join(dir, f), 'utf8').match(/function dpAcc\(/g) || []).length;
    chk('진자: 운동식 1벌 = webview-kit.js(orchestra.js, workbench.js 0)', typeof k.kitDp === 'function' && n('webview-kit.js') === 1 && n('orchestra.js') === 0 && n('workbench.js') === 0 && /kitDp\(/.test(k.script()) && !/kitDp\(/.test(k.script(['md']))); }
  if (code) {
    const mk = (cls) => ({ className: cls || '', kids: [], at: {}, par: null, shown: true, html: '', setAttribute(k, v) { this.at[k] = Number(v); }, get lastChild() { return this.kids[this.kids.length - 1]; },
      remove() { if (this.par) this.par.kids = this.par.kids.filter(x => x !== this); this.par = null; }, appendChild(n) { n.remove(); this.kids.push(n); n.par = this; },
      set innerHTML(v) { this.html = v; this.q = {}; for (const m of v.matchAll(/class="(dp[a-z0-9]+)"/g)) this.q['.' + m[1]] = mk(m[1]); }, querySelector(c) { return this.q[c] || null; }, getClientRects() { return this.shown ? [1] : []; } });
    const box = mk('log'); box.scrollHeight = 100; box.scrollTop = 0; box.clientHeight = 100; let rafs = [], tms = []; let made = null;
    const ctx = vm.createContext({ Math, Number, String, $: () => box, scroller: () => box, add: () => box.appendChild(mk('line')), document: { createElement: () => (made = mk()) },
      requestAnimationFrame: f => rafs.push(f), cancelAnimationFrame() { rafs = []; }, setTimeout: f => tms.push(f), clearTimeout() { tms = []; } });
    // 개선안 20261214082427_SELF: 운동식과 그리기는 webview-kit.js kitDp. 웹뷰와 같이 공용 코드를 먼저 넣음
    vm.runInContext(require(path.join(dir, 'webview-kit.js')).script(['dp']), ctx); vm.runInContext(code, ctx); const ev = k => vm.runInContext("agAdd({kind:'" + k + "',at:'2026-12-12T10:00:00',text:'x',ok:true})", ctx); const n = () => box.kids.filter(x => x.className === 'agdp').length;
    ev('text'); chk('진자: 시작 전에는 없음', n() === 0);
    ev('start'); chk('진자: start = 맨 끝 줄에 1개', n() === 1 && box.lastChild === made);
    ev('tool'); ev('text'); chk('진자: 줄이 붙어도 맨 끝 1개', n() === 1 && box.lastChild === made);
    const seen = new Set(); let fin = true;
    for (let i = 0; i < 600; i++) { const f = rafs; rafs = []; f.forEach(g => g(16 * (i + 1))); const b = made.q['.dpb2'].at, c = made.q['.dpc'].at, j = made.q['.dpb1'].at; fin = fin && Number.isFinite(b.cx) && c.cx === j.cx && c.cy === j.cy; seen.add(b.cx.toFixed(1) + ',' + b.cy.toFixed(1)); }
    chk('진자: 600 그림 동안 값 유한, 끝 추 위치 300곳 넘음, 흰 점 = 가운데 관절 자리', fin && seen.size > 300, seen.size);
    box.kids = []; vm.runInContext('dpPut()', ctx); chk('진자: Console 을 지워도 응답 중이면 다시 붙음', n() === 1);
    made.shown = false; { const f = rafs; rafs = []; f.forEach(g => g(99999)); } chk('진자: 탭이 가려지면 그림 요청 없음, 0.5초 뒤 다시 봄', rafs.length === 0 && tms.length === 1);
    made.shown = true; { const f = tms; tms = []; f.forEach(g => g()); } chk('진자: 다시 보이면 이어서 움직임', rafs.length === 1);
    ev('end'); chk('진자: end = 없어지고 멈춤', n() === 0 && rafs.length === 0 && tms.length === 0);
    const g = /<svg class="dpend"[^>]*>(.*?)<\/svg>/; const norm = h => ((g.exec(h) || [])[1] || '').replace(/ (id|class)="[^"]*"/g, '');
    chk('진자: 선, 원, 반지름, 순서 = workbench.js 그림과 같음', !!norm(wb) && norm(wb) === norm(made.html), norm(made.html));
  }
  // 개선안 20261217100309_SELF: CSS 도 webview-kit.js dpCss 1벌. 비교 = 화면 출력(orchestra.js html())과 dpCss 출력. 묶음 선택자('.dpwait .dpend,.ccsp .dpend')도 찾음
  const css = (s, p) => ['.dpend{', '.dpend line{', '.dpend circle{', '.dpend .dpc{'].map(k => { const i = s.indexOf(p + ' ' + k); return i < 0 ? '' : s.slice(i + p.length, s.indexOf('}', i)); }).join('|');
  const oh = require(path.join(dir, 'orchestra.js')).html({ language: 'ko', root: dir }, {}).replace(/\r/g, ''); const kd = require(path.join(dir, 'webview-kit.js'));
  const wbOut = kd.dpCss(['.dpwait', '.ccsp']);
  chk('진자: 크기, 굵기 .7, 가운데 흰색 = workbench.js 진행 줄과 같음', css(oh, '.agdp') === css(wbOut, '.ccsp') && css(oh, '.agdp').includes('stroke-width:.7') && css(oh, '.agdp').includes('#f4f6fb'));
  chk('dpCss: 묶음 선택자 출력 = 종전 workbench.js 진행 줄 CSS', wbOut === '.dpwait .dpend,.ccsp .dpend{display:inline-block;width:27px;height:27px;overflow:visible;vertical-align:-9px;margin:0 2px 0 -2px;color:var(--vm)}\n.dpwait .dpend line,.ccsp .dpend line{stroke:currentColor;stroke-width:.7;stroke-linecap:round}.dpwait .dpend circle,.ccsp .dpend circle{fill:currentColor}.dpwait .dpend .dpc,.ccsp .dpend .dpc{fill:#f4f6fb;opacity:.95}', wbOut);
  chk('dpCss: 선택자 1개 = 종전 orchestra.js .agdp CSS', kd.dpCss(['.agdp']) === '.agdp .dpend{display:inline-block;width:27px;height:27px;overflow:visible;vertical-align:-9px;margin:0 2px 0 -2px;color:var(--vm)}\n.agdp .dpend line{stroke:currentColor;stroke-width:.7;stroke-linecap:round}.agdp .dpend circle{fill:currentColor}.agdp .dpend .dpc{fill:#f4f6fb;opacity:.95}');
  const dpCopy = t => /(^|[,\n])[^{}\n]*\.dpend\{display:inline-block;width:27px/.test(t);
  chk('dpCss: workbench.js, orchestra.js 원문에 진자 CSS 복사본 없음, dpCss 를 부름', !dpCopy(wb) && !dpCopy(src) && wb.includes("dpCss(['.dpwait', '.ccsp'])") && src.includes("dpCss(['.agdp'])"));
  chk('진자: 상태의 busy, Console 지우기 단추와 연결', src.includes('dpRun(s.busy);') && src.includes("if(b.dataset.clear==='agB') dpPut();")); }
// 6. VMO 입력칸 권장 글(규칙 R426, 개선안 20261205202800_SELF): html() 결과의 코드를 가짜 입력칸에서 실행
{ const page = require(path.join(dir, 'orchestra.js')).html({ language: 'ko', root: dir }, {}).replace(/\r/g, '');
  const a = page.indexOf('const SG={'), z = page.indexOf('\nfunction agSend()', a); const code = a >= 0 && z > a ? page.slice(a, z) : '';
  chk('권장 글: orchestra.js 에 코드 있음', !!code);
  if (code) {
    const ta = { value: '', placeholder: '기본', cls: false, classList: { toggle: (c, on) => { ta.cls = on; } } }; const agq = { childNodes: [] }; const posts = [];
    const ctx = vm.createContext({ KO: true, MD_BT: BT, AH: { list: ['앞 요청'] }, $: id => (id === 'agq' ? agq : ta), ahShow: v => { ta.value = v; }, vscode: { postMessage: m => posts.push(m) } });
    vm.runInContext(kit.script(['sugg']), ctx); vm.runInContext(code, ctx); const call = (f, ...x) => { ctx.x = x; return vm.runInContext(f + '(...x)', ctx); };
    const talk = (ans, live) => { ta.value = ''; for (const m of [{ kind: 'user', text: '요청' }, { kind: 'text', text: '중간 글' }, { kind: 'text', text: ans }, { kind: 'end', ok: true }]) call('sgEvt', m, live); };
    let pd = 0; const key = (k, o) => call('sgTake', Object.assign({ key: k, preventDefault() { pd++; } }, o));
    chk('권장 글: 없으면 Tab 은 기본 동작', key('Tab') === false && pd === 0);
    const want = '남은 항목 진행해 주세요. 1) A 확인 2) B 수정';
    talk(['결과', '', '## 남은 항목', '- **A** 확인', '  - 하위', '- [B](x.js) 수정'].join(NL), true);
    chk('권장 글: 남은 항목 = 흐린 글, AI 에 묻지 않음', ta.placeholder === want + '   [Tab 또는 → 누르면 입력]' && ta.cls === true && posts.length === 0, ta.placeholder);
    chk('권장 글: Shift+Tab, 조합 중, 글이 있을 때는 넣지 않음', key('Tab', { shiftKey: true }) === false && key('Tab', { isComposing: true }) === false && (ta.value = 'x', key('ArrowRight') === false) && pd === 0);
    ta.value = ''; chk('권장 글: Tab = 입력, 안내 글 되돌림', key('Tab') === true && pd === 1 && ta.value === want && ta.placeholder === '기본' && ta.cls === false, ta.value);
    talk('남은 항목: C 확인.', true); chk('권장 글: → 키 = 입력', key('ArrowRight') === true && ta.value === '남은 항목 진행해 주세요. C 확인', ta.value);
    talk(['추가 조치', '- D'].join(NL), true); chk('권장 글: 추가 조치', ta.placeholder.startsWith('추가 조치 진행해 주세요. D '), ta.placeholder);
    talk(['남은 항목', '- 점검 쿼리 클라우드 실행 결과 회신 대기'].join(NL), true); chk('권장 글: 회신 대기가 먼저', ta.placeholder.startsWith('추천: 점검 결과 회신합니다.'), ta.placeholder);
    talk('고쳤습니다. 남은 항목 없음', true); const q = posts[0] || { recent: [] };
    chk('권장 글: 남은 항목 없음 = 기본 추천, sugg:ask 1번', posts.length === 1 && q.type === 'sugg:ask' && q.ask === '요청' && q.recent[0] === '앞 요청' && /남은 항목 없음/.test(q.result) && ta.placeholder.startsWith('추천: 이번 변경 결과를'), JSON.stringify(q));
    call('sgAi', { seq: q.seq - 1, text: '옛 답' }); chk('권장 글: 다른 번호의 답은 버림', !ta.placeholder.includes('옛 답'));
    call('sgAi', { seq: q.seq, text: 'E 를 시험해 주세요' }); chk('권장 글: sugg:rec 로 바꿈', ta.placeholder.startsWith('추천: E 를 시험해 주세요'), ta.placeholder);
    call('sgEvt', { kind: 'user', text: '새 요청' }, true); call('sgAi', { seq: q.seq, text: '늦은 답' }); chk('권장 글: 새 대화가 시작되면 지우고 늦은 답은 버림', ta.placeholder === '기본');
    call('sgEvt', { kind: 'text', text: '남은 항목: G' }, true); call('sgEvt', { kind: 'end', ok: true, id: 'INC1' }, true); chk('권장 글: 사건 조치 끝은 대상 아님', ta.placeholder === '기본');
    call('sgEvt', { kind: 'end', ok: false }, true); chk('권장 글: 실패한 대화는 권장 안 함', ta.placeholder === '기본' && posts.length === 1);
    talk('끝났습니다', false); chk('권장 글: 되살린 기록은 글만, AI 에 묻지 않음', posts.length === 1 && ta.placeholder.startsWith('추천: '));
    agq.childNodes = [1]; talk('남은 항목: F', true); chk('권장 글: 대기열이 있으면 권장 안 함', ta.placeholder === '기본');
  }
  chk('권장 글: 키, 메시지, 색 연결', page.includes('if(sgTake(e)) return; ahKey(e);') && page.includes("if(m.type==='sugg:rec'){ sgAi(m); return; }") && page.includes('agAdd(m); sgEvt(m,true);') && page.includes('sgEvt(x,false);') && page.includes('textarea.sugg::placeholder')); }
// 개선안 20261212203205_SELF: 권장 글 고르기, Tab, → 입력 규칙 = webview-kit.js sugg 1벌. workbench.js, orchestra.js 는 복사본 없이 불러 씀
{ const L = ['결과', '남은 항목', '- A 확인', '- B 수정', '끝'];
  chk('sugg: 남은 항목 목록', JSON.stringify(kit.suggRemain(L)) === '["A 확인","B 수정"]');
  chk('sugg: 한 줄 형, 없음 문장', JSON.stringify(kit.suggRemain(['남은 항목: C 작성.'])) === '["C 작성"]' && kit.suggRemain(['남은 항목', '- A', '남은 항목은 없습니다']).length === 0);
  chk('sugg: 추가 조치 목록', JSON.stringify(kit.suggAdd(['추가 확인 후보', '- D 조회'])) === '["D 조회"]');
  chk('sugg: 회신 대기 글', kit.suggReply(['- 점검 쿼리 클라우드 실행 결과 회신 대기']) === '점검 결과 회신합니다.' && kit.suggReply(['- 검증 쿼리를 클라우드에서 실행한 뒤 회신 주시면 정리']) === '검증 결과 회신합니다.' && kit.suggReply(['클라우드 회신 대기 없음']) === '');
  chk('sugg: 미확인 글, skip', kit.suggUn(['- 미확인: SCP0027 조회']) === '미확인 항목 확인해 주세요. SCP0027 조회' && kit.suggUn(['- 미확인: SCP0027 조회'], () => true) === '' && kit.suggUn(['미확인 없음']) === '');
  chk('sugg: 번호 붙이기', kit.suggJoin('H ', ['a', 'b']) === 'H 1) a 2) b' && kit.suggJoin('H ', ['a']) === 'H a' && kit.suggJoin('H ', []) === '');
  const e = o => Object.assign({ key: 'Tab' }, o);
  chk('sugg: Tab, → 판정', kit.suggKey(e(), 'x', '') && kit.suggKey(e({ key: 'ArrowRight' }), 'x', '') && !kit.suggKey(e(), '', '') && !kit.suggKey(e(), 'x', 'y') && !kit.suggKey(e({ shiftKey: true }), 'x', '') && !kit.suggKey(e({ isComposing: true }), 'x', '') && !kit.suggKey(e({ key: 'Enter' }), 'x', ''));
  const n = f => (fs.readFileSync(path.join(dir, f), 'utf8').match(/function (secItems|replyWait|sgItems|sgReply)\(/g) || []).length;
  chk('sugg: workbench.js, orchestra.js 복사본 없음', n('workbench.js') === 0 && n('orchestra.js') === 0);
  chk('sugg: workbench.js 가 sugg 를 불러옴', fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8').includes("script(['md','sel','cl','dp','zoom','sugg'])"));
  chk('sugg: orchestra.js 화면에 sugg 포함', require(path.join(dir, 'orchestra.js')).html({ language: 'ko', root: dir }, {}).includes('function suggReply(')); }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);

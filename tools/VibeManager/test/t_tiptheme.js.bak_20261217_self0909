// 2026-12-04 사용자 지시 'VM 전체 TOOLTIP 배경색 = 어두운 테마면 흰색 말고 어두운 테마에 맞는 색'
//   ① inject = </head> 앞 CSS, </body> 앞 JS, 두 번 넣지 않음, nonce 있으면 같은 nonce
//   ② 풍선 색 = VS Code 테마 풍선 색 변수(editorHoverWidget)
//   ③ VM 웹뷰 html 을 넣는 곳 전부(10곳)가 inject 를 거침
//   ④ 실제 동작(브라우저 없이 DOM 흉내): 마우스 올림 → title 이 data-vmtip 으로 옮겨지고 풍선 글 = 그 title
//   사용: node test/t_tiptheme.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const tt = require(path.join(dir, 'tiptheme'));
const h1 = tt.inject('<html><head><title>x</title></head><body><p>a</p></body></html>');
chk('① CSS 는 </head> 앞, JS 는 </body> 앞', h1.indexOf('id="vmtip-css"') < h1.indexOf('</head>') && h1.indexOf('id="vmtip-js"') < h1.lastIndexOf('</body>') && h1.indexOf('id="vmtip-js"') > h1.indexOf('<p>a</p>'));
chk('① 두 번 넣지 않음', tt.inject(h1) === h1);
const h2 = tt.inject('<html><head><style nonce="N1">a{}</style></head><body><script nonce="N1">x()</script></body></html>');
chk('① nonce 있으면 같은 nonce', h2.includes('<script id="vmtip-js" nonce="N1">') && h2.includes('<style id="vmtip-css" nonce="N1">'));
chk('② 풍선 색 = 테마 풍선 변수(흰색 고정 아님)', /background:var\(--vscode-editorHoverWidget-background/.test(tt.CSS) && /color:var\(--vscode-editorHoverWidget-foreground/.test(tt.CSS) && !/background:#fff|background:white/i.test(tt.CSS));
const files = ['extension.js', 'flow-panel.js', 'history.js', 'jobs.js', 'menu-view.js', 'prompt-panel.js', 'workbench.js'];
let raw = 0, wrapped = 0; const miss = [];
for (const f of files) { const s = fs.readFileSync(path.join(dir, f), 'utf8');
  for (const m of s.matchAll(/webview\.html = ([^;\n]*)/g)) { raw++; if (m[1].startsWith("require('./tiptheme').inject(")) wrapped++; else miss.push(`${f}: ${m[1].slice(0, 40)}`); } }
chk('③ 웹뷰 html 넣는 곳 전부 inject', raw >= 10 && raw === wrapped, `${wrapped}/${raw} ${JSON.stringify(miss)}`);
// ④ 작은 DOM 흉내로 스크립트 실행
{ const ls = {}; const winLs = {}; const made = [];
  const mk = (tag) => { const e = { tagName: tag, attrs: {}, style: {}, children: [], hidden: false, textContent: '', isConnected: true, offsetWidth: 100, offsetHeight: 20,
    setAttribute(k, v) { this.attrs[k] = String(v); }, getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }, removeAttribute(k) { delete this.attrs[k]; },
    appendChild(c) { this.children.push(c); }, contains(x) { return x === this; }, closest(sel) { return (this.getAttribute('title') !== null || this.getAttribute('data-vmtip') !== null) ? this : null; } }; made.push(e); return e; };
  const body = mk('BODY'); const doc = { body, createElement: mk, addEventListener: (k, f) => { ls[k] = f; } };
  const win = { addEventListener: (k, f) => { winLs[k] = f; }, innerWidth: 800, innerHeight: 600 };
  const js = tt.JS.replace(/^<script[^>]*>/, '').replace(/<\/script>$/, '');
  let timer = null; new Function('window', 'document', 'setTimeout', 'clearTimeout', 'innerWidth', 'innerHeight', js)(win, doc, f => { timer = f; return 1; }, () => { timer = null; }, 800, 600);
  const btn = mk('BUTTON'); btn.setAttribute('title', '전송 (Enter)');
  ls.mouseover({ target: btn, clientX: 10, clientY: 10 }); if (timer) timer();
  const tip = body.children.find(c => c.id === 'vmtip' || c.attrs.id === 'vmtip');
  chk('④ 마우스 올림 = title 없앰(기본 흰 풍선 안 뜸), data-vmtip 보관, 테마 풍선에 같은 글', btn.getAttribute('title') === null && btn.getAttribute('data-vmtip') === '전송 (Enter)' && !!tip && tip.hidden === false && tip.textContent === '전송 (Enter)');
  winLs.mousedown(); chk('④ 누르면 풍선 숨김', !!tip && tip.hidden === true); }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);

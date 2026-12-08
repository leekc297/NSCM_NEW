// 2026-12-04 사용자 지시 'VM 전체 TOOLTIP 배경색 = 어두운 테마면 무조건 흰색 말고 어두운 테마에 맞는 색'
//   웹뷰의 title 풍선은 Windows 기본 풍선(흰 배경)이라 CSS 로 색을 못 바꿈 → 마우스를 올리면 title 을 data-vmtip 으로 옮기고(기본 풍선 안 뜸)
//   VS Code 테마의 풍선 색(editorHoverWidget)으로 그린 풍선을 대신 띄움. VM 의 모든 웹뷰 html 에 inject() 로 넣음
'use strict';
const CSS = `<style id="vmtip-css">
#vmtip{position:fixed;z-index:2147483000;max-width:min(520px,80vw);padding:4px 8px;border-radius:4px;pointer-events:none;white-space:pre-wrap;word-break:break-word;font-size:12px;line-height:1.45;
background:var(--vscode-editorHoverWidget-background,var(--vscode-editorWidget-background,#252526));color:var(--vscode-editorHoverWidget-foreground,var(--vscode-foreground,#ccc));
border:1px solid var(--vscode-editorHoverWidget-border,var(--vscode-widget-border,#454545));box-shadow:0 2px 8px var(--vscode-widget-shadow,rgba(0,0,0,.36))}
#vmtip[hidden]{display:none}
</style>`;
const JS = `<script id="vmtip-js">(function(){if(window.__vmtip)return;window.__vmtip=1;
var tip=null,cur=null,tm=0,mx=0,my=0;
function box(){if(!tip){tip=document.createElement('div');tip.id='vmtip';tip.hidden=true;tip.setAttribute('role','tooltip');document.body.appendChild(tip);}return tip;}
function hide(){clearTimeout(tm);tm=0;if(tip)tip.hidden=true;cur=null;}
function place(){var t=box();var w=t.offsetWidth,h=t.offsetHeight,x=mx+12,y=my+18;if(x+w>innerWidth-4)x=Math.max(4,innerWidth-w-4);if(y+h>innerHeight-4)y=Math.max(4,my-h-8);t.style.left=x+'px';t.style.top=y+'px';}
function show(){if(!cur||!cur.isConnected)return;var s=cur.getAttribute('data-vmtip');if(!s)return;var t=box();t.textContent=s;t.hidden=false;place();}
document.addEventListener('mouseover',function(e){var el=e.target&&e.target.closest?e.target.closest('[title],[data-vmtip]'):null;if(!el){hide();return;}
  var ti=el.getAttribute('title');if(ti!==null){if(ti)el.setAttribute('data-vmtip',ti);else el.removeAttribute('data-vmtip');el.removeAttribute('title');}
  if(el===cur)return;hide();if(!el.getAttribute('data-vmtip'))return;cur=el;mx=e.clientX;my=e.clientY;tm=setTimeout(show,450);},true);
document.addEventListener('mousemove',function(e){mx=e.clientX;my=e.clientY;if(tip&&!tip.hidden)place();},true);
document.addEventListener('mouseout',function(e){if(cur&&(!e.relatedTarget||!cur.contains(e.relatedTarget)))hide();},true);
['mousedown','wheel','keydown','scroll','blur'].forEach(function(k){window.addEventListener(k,hide,true);});
})();</script>`;
// html 에 한 번만 넣음(</head> 앞 CSS, </body> 앞 JS). 이미 있으면 그대로. 웹뷰 보안 정책(CSP)에 nonce 가 있으면 같은 nonce 를 붙임
function inject(html) {
  let h = String(html || ''); if (!h || h.includes('id="vmtip-js"')) return h;
  // 2026-12-07 사용자 지시: 빈 공간 더블클릭 = 맨 밑 ↔ 맨 위 스크롤(dblscroll.js)도 같은 자리에 넣음
  const JS2 = JS + require('./dblscroll').JS;
  const nm = /<script[^>]*\snonce="([^"]+)"/.exec(h); const js = nm ? JS2.replace('<script id="vmtip-js">', `<script id="vmtip-js" nonce="${nm[1]}">`).replace('<script id="vmdbl-js">', `<script id="vmdbl-js" nonce="${nm[1]}">`) : JS2;
  const sm = /<style[^>]*\snonce="([^"]+)"/.exec(h); const css = sm ? CSS.replace('<style id="vmtip-css">', `<style id="vmtip-css" nonce="${sm[1]}">`) : CSS;
  h = /<\/head>/i.test(h) ? h.replace(/<\/head>/i, css + '</head>') : css + h;
  h = /<\/body>/i.test(h) ? h.replace(/<\/body>(?![\s\S]*<\/body>)/i, js + '</body>') : h + js;
  return h;
}
module.exports = { inject, CSS, JS };

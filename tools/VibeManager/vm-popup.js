'use strict';
// 2026-12-07 사용자 지시 'VM 의 모든 명령이나 실행 시 VSCODE 상단 명령어 입력창을 통해서 입력받는 것을 자체의 팝업으로 대체.
//   당장 UI 선택부터 다른 명령에서도 상단 명령어 입력창을 통해서 입력 받는 것을 자체 팝업으로. VSCODE 상단 명령어 입력창은 VM 에서는 사용하지 않음'
//   VM 입력 팝업(VM 창 안). vscode.window.showQuickPick / showInputBox / createQuickPick / createInputBox 대신 씀(같은 인자, 같은 반환).
//   띄울 창 = 지금 앞에 있는 VM 창(VMU, VMA, VMO, VMW 중 attach 한 창) → 보이는 VM 창 중 마지막에 쓴 창 → 없으면 'VM 입력' 창을 새로 열고 답하면 닫음.
//   목록 고르기 = 입력칸에 치면 목록이 걸러지고(이름, 설명), 위아래 키, Enter, 숫자 없이 마우스. 여러 개 고르기 = 체크 후 확인.
//   o.typed = 입력값이 형식에 맞으면 맨 위에 '바로 지정' 항목(화면 ID 확정). o.free = 목록에 없는 값도 Enter 로 그대로 씀(직접 입력 + 목록 선택).
//   입력 = validateInput 을 확장 쪽에서 돌려 오류 글을 팝업에 보임(오류면 닫지 않음). o.id = 화면 ID 입력(한글 자판 → 영문 대문자, id-input).
//   검사: test/t_vm_popup.js 가 VM 소스에 상단 입력창 호출이 남아 있으면 FAIL. 예외 = 이 파일의 vscodePick, vscodeInput(설정 inputMode 'vscode' 일 때만).
const CSS = `#vmAsk{position:fixed;inset:0;z-index:2147483100;display:none;align-items:flex-start;justify-content:center;padding-top:10vh;background:rgba(0,0,0,.28)}
#vmAsk.on{display:flex}
#vmAsk .vma-pop{box-sizing:border-box;width:min(620px,94vw);max-height:76vh;display:flex;flex-direction:column;padding:14px 16px 12px;border-radius:14px;background:rgba(40,44,60,.55);-webkit-backdrop-filter:blur(16px) saturate(140%);backdrop-filter:blur(16px) saturate(140%);border:1px solid rgba(255,255,255,.22);box-shadow:0 18px 48px rgba(0,0,0,.35);color:var(--vscode-foreground,#ddd);font-family:var(--vscode-font-family,system-ui);font-size:13px;animation:vmaIn .16s ease-out}
body.vscode-light #vmAsk .vma-pop{background:rgba(255,255,255,.78);border-color:rgba(0,0,0,.14);color:#222}
#vmAsk .vma-h{font-size:11px;opacity:.75;margin-bottom:4px}
#vmAsk .vma-t{font-weight:600;margin-bottom:4px;white-space:pre-wrap;word-break:keep-all;overflow-wrap:anywhere}
#vmAsk .vma-p{font-size:12px;opacity:.85;margin-bottom:8px;white-space:pre-wrap;word-break:keep-all;overflow-wrap:anywhere}
#vmAsk input.vma-i{box-sizing:border-box;width:100%;padding:6px 9px;border-radius:8px;border:1px solid rgba(127,127,127,.45);background:var(--vscode-input-background,rgba(0,0,0,.25));color:var(--vscode-input-foreground,inherit);font:inherit;outline:none}
#vmAsk input.vma-i:focus{border-color:var(--vscode-focusBorder,#3794ff)}
#vmAsk .vma-e{min-height:16px;font-size:12px;color:var(--vscode-errorForeground,#f48771);margin:4px 0 2px}
#vmAsk .vma-l{overflow:auto;margin-top:4px;display:flex;flex-direction:column;gap:2px;min-height:0}
#vmAsk .vma-o{display:flex;gap:8px;align-items:flex-start;padding:5px 8px;border-radius:7px;cursor:pointer;border:1px solid transparent}
#vmAsk .vma-o:hover{background:rgba(127,127,127,.14)}
#vmAsk .vma-o.act{background:color-mix(in srgb,var(--vscode-focusBorder,#3794ff) 22%,transparent);border-color:color-mix(in srgb,var(--vscode-focusBorder,#3794ff) 60%,transparent)}
#vmAsk .vma-o .vma-ol{flex:none;max-width:60%;overflow-wrap:anywhere}#vmAsk .vma-o .vma-od{opacity:.7;font-size:12px;overflow-wrap:anywhere}
#vmAsk .vma-o .vma-ox{display:block;opacity:.6;font-size:11px}
#vmAsk .vma-o input{margin:2px 0 0}
#vmAsk .vma-g{font-size:11px;opacity:.6;padding:6px 8px 2px}
#vmAsk .vma-n{font-size:12px;opacity:.6;padding:6px 8px}
#vmAsk .vma-b{display:flex;gap:8px;justify-content:flex-end;align-items:center;margin-top:10px}
#vmAsk .vma-b .vma-k{margin-right:auto;font-size:11px;opacity:.6;min-width:0}
#vmAsk .vma-b button{white-space:nowrap;flex:none;cursor:pointer;border-radius:8px;padding:5px 14px;font-size:12px;border:1px solid rgba(127,127,127,.4);background:rgba(127,127,127,.12);color:inherit}
#vmAsk .vma-b button.vma-ok{background:rgba(55,148,255,.6);border-color:rgba(55,148,255,.85);color:#fff}
@keyframes vmaIn{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}`;

// 웹뷰 쪽. 페이지의 vscode 변수(acquireVsCodeApi 결과)를 씀. toId 는 id-input 표를 이 안에 따로 둠(페이지 전역과 겹치지 않게 IIFE 안)
function clientJs() {
  return `(function(){if(window.__vmAsk)return;window.__vmAsk=1;
${require('./id-input').webviewSnippet()}
const api=(typeof vscode!=='undefined'&&vscode&&vscode.postMessage)?vscode:null;if(!api)return;
let S=null,act=0,shown=[],chk=new Set(),vt=0;
function el(t,c,x){const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function clean(s){return String(s==null?'':s).replace(/\\$\\([a-z0-9-]+(~spin)?\\)\\s*/gi,'');}
function box(){let b=document.getElementById('vmAsk');if(!b){b=document.createElement('div');b.id='vmAsk';b.setAttribute('role','dialog');b.setAttribute('aria-modal','true');document.body.appendChild(b);}return b;}
function send(m){try{api.postMessage(m);}catch(e){}}
function done(v){if(!S)return;const id=S.id;send(Object.assign({type:'vmAsk:done',id:id},v));}
function val(){const i=document.getElementById('vmAskI');let v=i?i.value:'';if(S&&S.id_)v=toId(v);return v;}
function typedItem(v){if(!S||!S.typed||!v)return null;let re;try{re=new RegExp(S.typed.re);}catch(e){return null;}const t=S.id_?toId(v.trim()):v.trim();return re.test(t)?{typed:1,v:t,label:String(S.typed.label||'{v}').split('{v}').join(t),description:S.typed.desc||''}:null;}
function filt(){const v=val().trim().toLowerCase();const out=[];const ti=typedItem(val());if(ti)out.push(ti);
 (S.items||[]).forEach(function(it,i){if(it.sep){out.push({sep:1,label:it.label});return;}if(!v||S.many){out.push(Object.assign({i:i},it));return;}
  const hay=(clean(it.label)+' '+(it.description||'')+' '+(it.detail||'')).toLowerCase();if(hay.indexOf(v)>=0)out.push(Object.assign({i:i},it));});
 return out.filter(function(x,k,a){return !x.sep||(a[k+1]&&!a[k+1].sep);});}
function sel(){return shown.filter(function(x){return !x.sep;});}
function list(){const l=document.getElementById('vmAskL');if(!l)return;l.textContent='';shown=filt();const s=sel();if(act>=s.length)act=Math.max(0,s.length-1);let k=0;
 if(!s.length){l.appendChild(el('div','vma-n',S.free&&val().trim()?'Enter = 입력한 값 그대로 사용':'맞는 항목 없음'));return;}
 shown.forEach(function(x){if(x.sep){l.appendChild(el('div','vma-g',clean(x.label)));return;}const n=k++;const o=el('div','vma-o'+(n===act?' act':''));o.setAttribute('role','option');
  if(S.many&&!x.typed){const c=el('input');c.type='checkbox';c.checked=chk.has(x.i);c.tabIndex=-1;o.appendChild(c);}
  const lb=el('span','vma-ol',clean(x.label));o.appendChild(lb);if(x.description)o.appendChild(el('span','vma-od',clean(x.description)));
  if(x.detail){const dd=el('span','vma-ox',clean(x.detail));(x.description?o.lastChild:o).appendChild(dd);}
  o.onmousemove=function(){if(act!==n){act=n;mark();}};o.onclick=function(){act=n;pickAct(true);};l.appendChild(o);});}
function mark(){const os=document.querySelectorAll('#vmAskL .vma-o');os.forEach(function(o,n){o.classList.toggle('act',n===act);});const a=os[act];if(a&&a.scrollIntoView)a.scrollIntoView({block:'nearest'});}
function pickAct(click){const s=sel();const x=s[act];
 if(S.many){if(x&&x.typed){done({typed:x.v});return;}if(click&&x){if(chk.has(x.i))chk.delete(x.i);else chk.add(x.i);list();return;}done({many:Array.from(chk)});return;}
 if(x){if(x.typed)done({typed:x.v});else done({index:x.i});return;}
 if(S.free&&val().trim())done({free:val().trim()});}
function open(m){S=m;S.id_=!!m.idMode;act=0;chk=new Set((m.items||[]).map(function(it,i){return it.picked?i:-1;}).filter(function(i){return i>=0;}));
 const b=box();b.textContent='';const d=el('div','vma-pop');
 d.appendChild(el('div','vma-h','VM 입력'+(m.where?' · '+m.where:'')));if(m.title)d.appendChild(el('div','vma-t',clean(m.title)));if(m.prompt&&m.kind==='input')d.appendChild(el('div','vma-p',clean(m.prompt)));
 const i=el('input','vma-i');i.id='vmAskI';i.type=m.password?'password':'text';i.value=m.value||'';i.placeholder=clean(m.placeHolder||(m.kind==='pick'?'입력하면 목록이 걸러짐':''));i.setAttribute('autocomplete','off');i.spellcheck=false;d.appendChild(i);
 if(m.idMode&&typeof idInput==='function')idInput(i);
 const e=el('div','vma-e',m.err||'');e.id='vmAskE';d.appendChild(e);
 if(m.kind==='pick'){const l=el('div','vma-l');l.id='vmAskL';l.setAttribute('role','listbox');d.appendChild(l);}
 const bt=el('div','vma-b');bt.appendChild(el('span','vma-k',m.kind==='pick'?(m.many?'Space/클릭 = 체크 · Enter = 확인 · Esc = 취소':'↑↓ = 이동 · Enter = 선택 · Esc = 취소'):'Enter = 확인 · Esc = 취소'));
 const cx=el('button','','취소');cx.onclick=function(){done({cancel:1});};bt.appendChild(cx);
 if(m.kind!=='pick'||m.many||m.free){const ok=el('button','vma-ok',m.okLabel||'확인');ok.onclick=function(){if(m.kind==='pick')pickAct(false);else done({value:val()});};bt.appendChild(ok);}
 d.appendChild(bt);b.appendChild(d);b.classList.add('on');
 i.addEventListener('input',function(){if(S.kind==='pick'){act=0;list();}else{clearTimeout(vt);vt=setTimeout(function(){if(S)send({type:'vmAsk:check',id:S.id,value:val()});},120);}});
 i.addEventListener('keydown',function(ev){if(ev.isComposing)return;
  if(ev.key==='Escape'){ev.preventDefault();done({cancel:1});return;}
  if(S.kind==='pick'){const n=sel().length;if(ev.key==='ArrowDown'){ev.preventDefault();if(n){act=(act+1)%n;mark();}return;}if(ev.key==='ArrowUp'){ev.preventDefault();if(n){act=(act-1+n)%n;mark();}return;}
   if(ev.key===' '&&S.many&&!i.value){ev.preventDefault();pickAct(true);return;}}
  if(ev.key==='Enter'){ev.preventDefault();if(S.kind==='pick')pickAct(false);else done({value:val()});}});
 if(m.kind==='pick')list();setTimeout(function(){try{i.focus();i.select();}catch(x){}},0);
 if(m.kind==='input'&&m.value)send({type:'vmAsk:check',id:m.id,value:val()});}
function close(id){if(S&&(id==null||S.id===id)){S=null;const b=document.getElementById('vmAsk');if(b){b.classList.remove('on');b.textContent='';}}}
window.addEventListener('message',function(ev){const m=ev.data||{};
 if(m.type==='vmAsk:open')open(m);else if(m.type==='vmAsk:close')close(m.id);
 else if(m.type==='vmAsk:msg'&&S&&S.id===m.id){const e=document.getElementById('vmAskE');if(e)e.textContent=m.msg||'';}});
send({type:'vmAsk:ready'});})();`;
}

/** 페이지 HTML 의 </body> 앞에 팝업 CSS, JS 를 넣음(한 번만). CSP nonce 가 있으면 같은 nonce */
function inject(html) {
  const s = String(html || ''); if (s.includes('id="vmAskCss"')) return s;
  const nm = /<script[^>]*\snonce="([^"]+)"/.exec(s); const n = nm ? ` nonce="${nm[1]}"` : '';
  const add = `<style id="vmAskCss"${n}>${CSS}</style><script id="vmAskJs"${n}>${clientJs()}</script>`;
  const i = s.lastIndexOf('</body>'); return i < 0 ? s + add : s.slice(0, i) + add + s.slice(i);
}

// ── 확장 쪽 ──
const hosts = []; const pend = new Map(); let seq = 0;
function vsc() { try { return require('vscode'); } catch { return null; } }

/** VM 창 등록. panel = WebviewPanel(또는 { webview, active, visible, onDidDispose, onDidChangeViewState }). where = 팝업 머리 글(VMU#1 등) */
function attach(panel, where) {
  if (!panel || !panel.webview || hosts.some(h => h.panel === panel)) return;
  const h = { panel, where: where || '', t: Date.now(), post: m => panel.webview.postMessage(m) };
  hosts.push(h);
  // 창 닫기 = 그 창의 onDidDispose 에서 detach(panel) 를 부름(여기서 따로 걸지 않음: 창마다 닫기 처리가 이미 있음). 마지막에 쓴 창 = 그 창에서 메시지가 온 시각
  panel.webview.onDidReceiveMessage(m => { h.t = Date.now(); return onMessage(m); });
}
/** 창이 닫힐 때(onDidDispose) 부름. 그 창에서 기다리던 입력 = undefined */
function detach(panel) {
  const k = hosts.findIndex(h => h.panel === panel); if (k < 0) return; const h = hosts[k]; hosts.splice(k, 1);
  for (const [id, p] of pend) if (p.host === h) { pend.delete(id); p.resolve(undefined); }
}
function pickHost() {
  const live = hosts.filter(h => { try { return h.panel.visible !== false; } catch { return false; } });
  const a = live.find(h => { try { return h.panel.active; } catch { return false; } });
  if (a) return a;
  return live.sort((x, y) => y.t - x.t)[0] || null;
}
/** VM 창이 없을 때 쓰는 'VM 입력' 창. 답하면 닫음 */
function tempHost() {
  const vscode = vsc(); if (!vscode) return null;
  const panel = vscode.window.createWebviewPanel('vibeManager.ask', 'VM 입력', vscode.ViewColumn.Active, { enableScripts: true, retainContextWhenHidden: true });
  const h = { panel, where: '', t: Date.now(), temp: true, post: m => panel.webview.postMessage(m), ready: null };
  h.ready = new Promise(r => { h.onReady = r; });
  panel.webview.html = inject('<!doctype html><html><head><meta charset="utf-8"></head><body class="vm-ask-only"><script>const vscode=acquireVsCodeApi();</script></body></html>');
  panel.onDidDispose(() => { h.gone = true; for (const [id, p] of pend) if (p.host === h) { pend.delete(id); p.resolve(undefined); } });
  panel.webview.onDidReceiveMessage(m => { if (m && m.type === 'vmAsk:ready' && h.onReady) h.onReady(); onMessage(m); });
  return h;
}
function finish(id, v) {
  const p = pend.get(id); if (!p) return; pend.delete(id);
  try { p.host.post({ type: 'vmAsk:close', id }); } catch { /* 닫힌 창 */ }
  if (p.host.temp && !p.host.gone) { try { p.host.panel.dispose(); } catch { /* 이미 닫힘 */ } }
  p.resolve(v);
}
async function onMessage(m) {
  if (!m || typeof m.type !== 'string' || m.type.indexOf('vmAsk:') !== 0) return false;
  const p = pend.get(m.id); if (!p) return m.type === 'vmAsk:ready';
  if (m.type === 'vmAsk:check') { const msg = await p.check(m.value); try { p.host.post({ type: 'vmAsk:msg', id: m.id, msg: msg || '' }); } catch { /* 닫힌 창 */ } return true; }
  if (m.type !== 'vmAsk:done') return false;
  if (m.cancel) { finish(m.id, undefined); return true; }
  if (p.kind === 'input') {
    const v = String(m.value == null ? '' : m.value); const msg = await p.check(v);
    if (msg) { try { p.host.post({ type: 'vmAsk:msg', id: m.id, msg }); } catch { /* 닫힌 창 */ } return true; }
    finish(m.id, v); return true;
  }
  const items = p.items;
  if (m.typed != null) finish(m.id, p.o.typed && typeof p.o.typed.make === 'function' ? p.o.typed.make(String(m.typed)) : { typed: true, value: String(m.typed), label: String(m.typed) });
  else if (m.free != null) finish(m.id, typeof p.o.free === 'function' ? p.o.free(String(m.free)) : String(m.free));
  else if (Array.isArray(m.many)) finish(m.id, m.many.map(i => items[i]).filter(x => x !== undefined));
  else if (Number.isInteger(m.index) && items[m.index] !== undefined) finish(m.id, items[m.index]);
  return true;
}
async function open(kind, spec, extra) {
  let host = pickHost();
  if (!host) { host = tempHost(); if (!host) return undefined; await Promise.race([host.ready, new Promise(r => setTimeout(r, 4000))]); }
  else if (host.panel.reveal && !host.panel.active) { try { host.panel.reveal(undefined, false); } catch { /* 보기 */ } }
  const id = `${Date.now().toString(36)}${(++seq).toString(36)}`;
  return new Promise(resolve => {
    pend.set(id, Object.assign({ resolve, host, kind }, extra));
    host.post(Object.assign({ type: 'vmAsk:open', id, kind, where: host.where }, spec));
  });
}
function itemSpec(it) {
  if (typeof it === 'string') return { label: it };
  if (!it || typeof it !== 'object') return { label: String(it) };
  if (it.kind === -1) return { sep: 1, label: String(it.label || '') }; // QuickPickItemKind.Separator
  return { label: String(it.label || ''), description: it.description ? String(it.description) : '', detail: it.detail ? String(it.detail) : '', picked: !!it.picked };
}
// 2026-12-07 사용자 '설정에서 2개 중 하나를 설정': VM 설정 inputMode = 'vm'(기본, 이 팝업) | 'vscode'(VS Code 상단 입력창, 종전 방식).
//   상단 입력창을 부르는 코드는 VM 전체에서 이 아래 두 함수에만 둠(test/t_vm_popup.js 가 다른 파일을 검사)
function useVscode() { try { return require('./vm-settings').get('inputMode') === 'vscode' && !!vsc(); } catch { return false; } }
function vscodePick(list, o) {
  const vscode = vsc(); const ii = require('./id-input');
  if (!o.typed && !o.free) return vscode.window.showQuickPick(list, o);
  return new Promise(resolve => {
    const qp = vscode.window.createQuickPick(); let done = false; const base = list.map(it => typeof it === 'string' ? { label: it, _v: it } : it);
    const end = v => { if (done) return; done = true; resolve(v); qp.hide(); };
    qp.title = o.title || ''; qp.placeholder = o.placeHolder || ''; qp.matchOnDescription = !!o.matchOnDescription; qp.ignoreFocusOut = true; qp.canSelectMany = !!o.canPickMany; qp.items = base;
    const re = o.typed ? (o.typed.re instanceof RegExp ? o.typed.re : new RegExp(String(o.typed.re))) : null;
    const typedItem = v => { if (!re) return null; const t = o.typed.id ? ii.toId(String(v || '').trim()) : String(v || '').trim(); return re.test(t) ? { label: String(o.typed.label || '{v}').split('{v}').join(t), description: o.typed.desc || '', _typed: t } : null; };
    qp.onDidChangeValue(v => { const ti = typedItem(v); qp.items = ti ? [ti, ...base] : base; if (ti) qp.activeItems = [qp.items[0]]; });
    qp.onDidAccept(() => {
      if (qp.canSelectMany) { end(qp.selectedItems.map(x => (x._v !== undefined ? x._v : x))); return; }
      const sel = (qp.selectedItems && qp.selectedItems[0]) || (qp.activeItems && qp.activeItems[0]) || typedItem(qp.value);
      if (sel && sel._typed !== undefined) end(typeof o.typed.make === 'function' ? o.typed.make(sel._typed) : { typed: true, value: sel._typed, label: sel._typed });
      else if (sel) end(sel._v !== undefined ? sel._v : sel);
      else if (o.free && qp.value.trim()) end(typeof o.free === 'function' ? o.free(qp.value.trim()) : qp.value.trim());
    });
    qp.onDidHide(() => { end(undefined); qp.dispose(); });
    qp.show();
  });
}
function vscodeInput(o) {
  const vscode = vsc(); const ii = require('./id-input');
  if (!o.id) return vscode.window.showInputBox(Object.assign({ ignoreFocusOut: true }, o));
  return new Promise(resolve => { // 화면 ID: 한글 자판 → 영문 대문자(조합 중에는 그대로, 2026-11-23 askId 와 같은 동작)
    const ib = vscode.window.createInputBox(); let done = false;
    const end = v => { if (done) return; done = true; resolve(v); ib.hide(); };
    ib.title = o.title || ''; ib.prompt = o.prompt || ''; ib.placeholder = o.placeHolder || ''; ib.ignoreFocusOut = true; ib.value = ii.toId(o.value || '');
    const check = v => { const m = o.validateInput ? o.validateInput(v) : null; ib.validationMessage = m || ''; return !m; };
    ib.onDidChangeValue(v => { const t = ii.settled(v); if (t === null) { ib.validationMessage = ''; ib.prompt = `${o.prompt || ''} → ${ii.toId(v)}`.trim(); return; } ib.prompt = o.prompt || ''; if (t !== v) { ib.value = t; return; } check(t); });
    ib.onDidAccept(() => { const t = ii.toId(ib.value); if (check(t)) end(t); });
    ib.onDidHide(() => { end(undefined); ib.dispose(); });
    ib.show();
  });
}
/** showQuickPick 과 같은 인자. 추가 옵션: typed { re: RegExp, label: '✅ {v} 로 지정', desc, id(한글 → 영문 대문자), make(v) }, free(true 또는 v => 반환값), okLabel */
async function showQuickPick(items, o = {}) {
  const list = (await items) || []; o = o || {};
  if (useVscode()) return vscodePick(list, o);
  const ty = o.typed ? { re: o.typed.re instanceof RegExp ? o.typed.re.source : String(o.typed.re || ''), label: o.typed.label || '{v}', desc: o.typed.desc || '' } : null;
  return open('pick', { title: o.title || '', placeHolder: o.placeHolder || o.placeholder || '', items: list.map(itemSpec), many: !!o.canPickMany, matchDesc: !!o.matchOnDescription, typed: ty, idMode: !!(o.typed && o.typed.id), free: !!o.free, okLabel: o.okLabel || '' },
    { items: list, o, check: async () => '' });
}
/** showInputBox 와 같은 인자. 추가 옵션: id(화면 ID 입력: 한글 자판 → 영문 대문자) */
async function showInputBox(o = {}) {
  o = o || {}; if (useVscode()) return vscodeInput(o);
  const conv = o.id ? require('./id-input').toId : (v => v);
  const check = async v => { if (typeof o.validateInput !== 'function') return ''; try { const r = await o.validateInput(conv(v)); return r ? (typeof r === 'string' ? r : (r.message || String(r))) : ''; } catch (e) { return String(e && e.message || e); } };
  const v = await open('input', { title: o.title || '', prompt: o.prompt || '', placeHolder: o.placeHolder || '', value: o.value == null ? '' : String(o.id ? conv(o.value) : o.value), password: !!o.password, idMode: !!o.id, okLabel: o.okLabel || '' }, { o, check });
  return v === undefined ? undefined : conv(v);
}
module.exports = { inject, attach, detach, showQuickPick, showInputBox, onMessage, CSS, clientJs, _hosts: hosts, _pend: pend };

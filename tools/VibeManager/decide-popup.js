'use strict';
// 2026-12-04 사용자 지시 '사람 승인 필요 시 투명 팝업으로 띄워주고 바로 선택 받을 수 있도록'
//   VMO(자비스 모드, 일반 모드), VMA, VMU 창 위에 반투명 유리 팝업(뒤 화면이 비침)과 선택 단추를 띄움. 한 창에서 고르면 모든 창의 팝업이 닫힘.
//   열린 VM 창이 없으면 VS Code 알림 단추로 물음(extension.js). 웹뷰 쪽 코드는 페이지의 vscode 변수를 씀
const CSS = `#vmDecide{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:flex-start;justify-content:center;padding-top:12vh;pointer-events:none}
#vmDecide .vmd-pop{pointer-events:auto;box-sizing:border-box;width:min(560px,92vw);text-align:left;padding:16px 18px 14px;border-radius:14px;background:rgba(40,44,60,.28);-webkit-backdrop-filter:blur(14px) saturate(140%);backdrop-filter:blur(14px) saturate(140%);border:1px solid rgba(255,255,255,.22);box-shadow:0 10px 40px rgba(0,0,0,.35);color:var(--vscode-foreground,#ddd);font-size:12.5px;line-height:1.5;margin-bottom:10px;animation:vmdIn .18s ease-out}
body.vscode-light #vmDecide .vmd-pop{background:rgba(255,255,255,.42);border-color:rgba(0,0,0,.14);color:#222}
#vmDecide .vmd-h{font-size:11px;opacity:.75;margin-bottom:6px}#vmDecide .vmd-t{white-space:pre-wrap;word-break:keep-all;overflow-wrap:anywhere;writing-mode:horizontal-tb}
#vmDecide .vmd-b{display:flex;gap:8px;justify-content:flex-end;margin-top:12px}
#vmDecide .vmd-b button{cursor:pointer;border-radius:8px;padding:5px 14px;font-size:12px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.08);color:inherit}
#vmDecide .vmd-b button.vmd-p{background:rgba(55,148,255,.55);border-color:rgba(55,148,255,.8);color:#fff}
#vmDecide .vmd-b button:hover{filter:brightness(1.2)}
#vmDecide .vmd-s{display:flex;gap:5px;margin:0 0 8px}#vmDecide .vmd-s i{width:18px;height:3px;border-radius:2px;background:rgba(255,255,255,.22)}#vmDecide .vmd-s i.on{background:rgba(55,148,255,.55)}#vmDecide .vmd-s i.cur{background:rgba(55,148,255,.95)}
@keyframes vmdIn{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}`;
// 2026-12-04 사용자 지시 '선택이 여러 개 필요하면 Claude Code 처럼 단계별로 회신': 한 번에 1개만 보이고 '단계 k/N' 과 점 표시. 고르면 다음 단계. 숫자 키 1~9 = 그 번호 단추
const JS = `(function(){const Q=[];let D=0;const box=()=>{let b=document.getElementById('vmDecide');if(!b){b=document.createElement('div');b.id='vmDecide';document.body.appendChild(b);}return b;};
function el(t,c,x){const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function render(){const b=box();b.textContent='';if(!Q.length){D=0;return;}const m=Q[0];const N=D+Q.length;const d=el('div','vmd-pop');d.id='vmd_'+m.id;d.setAttribute('role','dialog');
 const h=el('div','vmd-h','VMO 결정 요청'+(N>1?' · 단계 '+(D+1)+'/'+N:'')+(m.auto?' · '+m.auto:''));d.appendChild(h);
 if(N>1){const st=el('div','vmd-s');for(let i=0;i<N;i++){st.appendChild(el('i',i<D?'on':i===D?'cur':''));}d.appendChild(st);}
 d.appendChild(el('div','vmd-t',m.text||''));const bs=el('div','vmd-b');(m.buttons||[]).forEach(function(x,i){const bt=el('button',i===0?'vmd-p':'',((m.buttons.length>1&&i<9)?(i+1)+'. ':'')+x);bt.onclick=function(){pick(m,x);};bs.appendChild(bt);});d.appendChild(bs);b.appendChild(d);}
function pick(m,x){try{vscode.postMessage({type:'decide:answer',id:m.id,choice:x});}catch(_){}const k=Q.indexOf(m);if(k>=0){Q.splice(k,1);D++;}render();}
window.addEventListener('keydown',function(e){if(!Q.length||e.ctrlKey||e.altKey||e.metaKey)return;const a=document.activeElement;if(a&&/^(TEXTAREA|INPUT)$/.test(a.tagName))return;const n=+e.key;const m=Q[0];if(n>=1&&n<=9&&m.buttons&&m.buttons[n-1]){e.preventDefault();pick(m,m.buttons[n-1]);}});
window.addEventListener('message',function(e){const m=e.data||{};
 if(m.type==='decide:ask'){if(Q.some(function(q){return q.id===m.id;}))return;Q.push(m);render();}
 else if(m.type==='decide:close'){const k=Q.findIndex(function(q){return q.id===m.id;});if(k>=0){Q.splice(k,1);render();}}});})();`;
/** 페이지 HTML 의 </body> 앞에 팝업 CSS, JS 를 넣음(같은 페이지에 두 번 넣지 않음) */
function inject(html) {
  const s = String(html || ''); if (s.includes('id="vmDecideCss"')) return s;
  const add = `<style id="vmDecideCss">${CSS}</style><script>${JS}</script>`;
  const i = s.lastIndexOf('</body>'); return i < 0 ? s + add : s.slice(0, i) + add + s.slice(i);
}
const pend = new Map(); let seq = 0;
/** targets = 메시지를 받을 창 목록({ post(m) }). 창이 없으면 null(호출 쪽이 VS Code 알림으로 물음). 반환 Promise<고른 단추|undefined> */
function ask(targets, text, buttons, o) {
  const ws = (targets || []).filter(Boolean); if (!ws.length) return null;
  const key = (o && o.key) || ''; if (key) for (const [k, v] of pend) if (v.key === key) { pend.delete(k); for (const w of v.ws) { try { w.post({ type: 'decide:close', id: k }); } catch { /* 닫힌 창 */ } } v.resolve(undefined); } // 같은 일을 다시 물으면 앞 팝업은 닫음
  const id = `${Date.now().toString(36)}${(++seq).toString(36)}`;
  return new Promise(resolve => {
    pend.set(id, { resolve, ws, key });
    for (const w of ws) { try { w.post({ type: 'decide:ask', id, text, buttons, auto: (o && o.auto) || '' }); } catch { /* 닫힌 창 */ } }
  });
}
/** 웹뷰가 보낸 decide:answer 처리. 처리했으면 true */
function answer(m) {
  const p = pend.get(m && m.id); if (!p) return false; pend.delete(m.id);
  for (const w of p.ws) { try { w.post({ type: 'decide:close', id: m.id }); } catch { /* 닫힌 창 */ } }
  p.resolve(String(m.choice || '')); return true;
}
module.exports = { inject, ask, answer, CSS, JS, _pend: pend };

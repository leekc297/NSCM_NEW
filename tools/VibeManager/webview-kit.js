// 2026-11-26 개선안 20261126164322_SELF (L3, 묶음 S-W): VM 웹뷰 공용 모듈
//   jobs.js, orchestra.js, workbench.js, history.js 가 파일마다 복사해 쓰던 같은 동작을 한 곳에 둠
//   ① 마크다운 렌더(mdEsc, mdInline, mdHtml): 종전 jobs.js:483~531, orchestra.js:993~1041, workbench.js:2445~2493 와 같은 코드
//   ② Ctrl+A 범위(kitSelVisible, kitSelRange, kitSelScope, kitSelAll): 마지막으로 누른 로그 창, 파일 탭 글만 선택.
//      VS Code 본체가 보내는 selectAll 명령(document.execCommand)도 같은 대상으로 처리
//   ③ 경계 막대 끌기(kitDrag): pointer capture, .drag 표시, 끝낼 때 처리기 해제
//   ④ 글래스 CSS(glassCss): :root 변수, body 배경, .glass 규칙(종전 orchestra.js:73~75, history.js:185~188)
//   사용: 웹뷰 HTML 템플릿 안에서 ${require('./webview-kit').script()} , ${require('./webview-kit').glassCss()}
//   함수는 Node 에서도 부를 수 있음(test/t_webview_kit.js). 브라우저 코드는 함수 원문(toString)을 그대로 끼워 넣음
//   여러 웹뷰에 같은 원인의 문제가 있으면 이 파일 1곳을 고친다(orch-userrule.js 규칙 점검 지시문)
'use strict';

const MD_BT = String.fromCharCode(96);
function mdEsc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function mdInline(s){
  const parts=String(s).split(MD_BT);let out='';
  for(let i=0;i<parts.length;i++){
    if(i%2===1&&i<parts.length-1){out+='<code class="mdc">'+mdEsc(parts[i])+'</code>';continue;}
    let t=mdEsc(i%2===1?MD_BT+parts[i]:parts[i]);
    t=t.replace(/[*][*]([^*]+)[*][*]/g,'<b>$1</b>');
    t=t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,(m0,a,h)=>'<a class="mdl" href="#" data-href="'+h+'">'+a+'</a>');
    out+=t;
  }
  return out;
}
function mdHtml(src){
  const L=String(src||'').replace(/\r/g,'').split('\n');const fence=MD_BT+MD_BT+MD_BT;const stack=[];let h='';let i=0;
  const close=lvl=>{while(stack.length>lvl)h+='</li></'+stack.pop()+'>';};
  const isList=s=>/^( *)([-*+]|[0-9]+[.)]) +/.test(s);
  while(i<L.length){
    const ln=L[i];const tr=ln.trim();
    if(tr.startsWith(fence)){close(0);const buf=[];i++;while(i<L.length&&!L[i].trim().startsWith(fence)){buf.push(L[i]);i++;}i++;h+='<pre class="mdpre"><code>'+mdEsc(buf.join('\n'))+'</code></pre>';continue;}
    if(!tr){if(!(stack.length&&i+1<L.length&&isList(L[i+1])))close(0);i++;continue;}
    let m=/^(#{1,6}) +(.*)$/.exec(ln);
    if(m){close(0);h+='<div class="mdh mdh'+Math.min(m[1].length,4)+'">'+mdInline(m[2])+'</div>';i++;continue;}
    if(/^ *([-*_])( *[-*_]){2,} *$/.test(ln)&&!/[^-*_ ]/.test(ln)){close(0);h+='<hr class="mdhr">';i++;continue;}
    if(tr.startsWith('|')&&i+1<L.length&&/^ *[|]?[ :|-]+[|]? *$/.test(L[i+1])&&L[i+1].includes('-')){
      close(0);const row=s=>s.trim().replace(/^[|]/,'').replace(/[|]$/,'').split('|').map(c=>c.trim());
      let t='<div class="mdtw"><table class="mdt"><thead><tr>'+row(ln).map(c=>'<th>'+mdInline(c)+'</th>').join('')+'</tr></thead><tbody>';i+=2;
      while(i<L.length&&L[i].trim().startsWith('|')){t+='<tr>'+row(L[i]).map(c=>'<td>'+mdInline(c)+'</td>').join('')+'</tr>';i++;}
      h+=t+'</tbody></table></div>';continue;}
    m=/^( *)([-*+]|[0-9]+[.)]) +(.*)$/.exec(ln);
    if(m){
      const lvl=Math.floor(m[1].length/2)+1;const ty=/[0-9]/.test(m[2])?'ol':'ul';const stt=ty==='ol'?' start="'+parseInt(m[2],10)+'"':'';
      if(stack.length<lvl){while(stack.length<lvl){h+='<'+ty+(stack.length===lvl-1?stt:'')+' class="mdlist">';stack.push(ty);}}
      else{close(lvl);if(stack[lvl-1]!==ty){h+='</li></'+stack.pop()+'><'+ty+stt+' class="mdlist">';stack.push(ty);}else h+='</li>';}
      h+='<li>'+mdInline(m[3]);i++;continue;}
    if(/^> ?/.test(ln)){close(0);const buf=[];while(i<L.length&&/^> ?/.test(L[i])){buf.push(L[i].replace(/^> ?/,''));i++;}h+='<blockquote class="mdq">'+buf.map(mdInline).join('<br>')+'</blockquote>';continue;}
    if(stack.length&&/^ {2,}/.test(ln)){h+='<br>'+mdInline(tr);i++;continue;}
    close(0);const buf=[ln];i++;
    while(i<L.length&&L[i].trim()&&!/^(#{1,6} |> ?)/.test(L[i])&&!isList(L[i])&&!L[i].trim().startsWith('|')&&!L[i].trim().startsWith(fence)){buf.push(L[i]);i++;}
    h+='<p class="mdp">'+buf.map(mdInline).join('<br>')+'</p>';
  }
  close(0);return h;
}

// Ctrl+A 범위. 대상 창이 화면에 보일 때만 그 창 글을 선택하고 true. 입력칸(INPUT, TEXTAREA, SELECT, 편집 가능 영역)은 브라우저 기본 동작
function kitSelVisible(L){return !!(L&&L.isConnected&&L.getClientRects().length>0);}
function kitSelRange(c){const a=document.activeElement;if(a&&a!==document.body&&a.blur)a.blur();
  const r=document.createRange();r.selectNodeContents(c);const s=window.getSelection();s.removeAllRanges();s.addRange(r);return s;}
// selector 에 맞는 창을 마지막으로 눌렀는지 기억하고, 그 창 글을 선택하는 함수를 돌려줌
function kitSelScope(selector){let cur=null;
  document.addEventListener('pointerdown',e=>{const t=e.target;cur=(t&&t.closest)?t.closest(selector):null;},true);
  return function(){if(!kitSelVisible(cur))return false;kitSelRange(cur);return true;};}
// pick() 이 true 면 Ctrl+A 기본 동작(창 전체 선택)을 막음. 본체가 포커스를 입력칸으로 되돌린 뒤 보내는 selectAll 명령도 pick() 으로 처리
function kitSelAll(pick){
  document.addEventListener('keydown',e=>{
    if(!(e.ctrlKey||e.metaKey)||e.shiftKey||e.altKey||String(e.key).toLowerCase()!=='a')return;
    const a=document.activeElement;if(a&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA'||a.tagName==='SELECT'||a.isContentEditable))return;
    if(pick())e.preventDefault();
  },true);
  if(typeof document.execCommand!=='function')return;const ex=document.execCommand.bind(document);
  document.execCommand=function(cmd,ui,val){if(String(cmd).toLowerCase()==='selectall'&&pick())return true;return ex(cmd,ui,val);};
}

// 경계 막대 끌기. pointerdown 처리기 안에서 부름. move(ev) = 끄는 동안, end(ev) = 놓을 때(처리기 해제, .drag 제거 뒤)
function kitDrag(sp,e,move,end){e.preventDefault();try{sp.setPointerCapture(e.pointerId);}catch(x){}sp.classList.add('drag');
  sp.onpointermove=move;
  sp.onpointerup=sp.onpointercancel=function(ev){sp.onpointermove=null;sp.onpointerup=sp.onpointercancel=null;sp.classList.remove('drag');if(end)end(ev);};}

// CheckList 1판 목표 대비 경과(2026-11-27 개선안 20261127114237_VISION, harness.json orch.checklistTargetMin). VMW 카드(jobs.js), Workbench 진행 판(workbench.js) 공용
//   o = { tgtMin, startMs, nowMs, endMs(1판 끝 = 첫 문서 단계 끝, 없으면 0), steps:[{ name, sec(끝난 단계), startMs(진행 중 단계) }] }
//   반환 { min, tgtMin, pct(0~100), over, longest:{ name, sec }|null } · 시작 시각 없으면 null
function kitClTarget(o){ if(!o||!o.startMs) return null; const tgt=(Number(o.tgtMin)>0?Number(o.tgtMin):30)*60; const end=o.endMs||o.nowMs||Date.now(); const el=Math.max(0,(end-o.startMs)/1000);
  let lg=null; for(const s of (o.steps||[])){ if(!s) continue; const sec=s.sec!=null?Number(s.sec):(s.startMs?Math.max(0,((o.nowMs||Date.now())-s.startMs)/1000):0); if(sec>0&&(!lg||sec>lg.sec)) lg={name:String(s.name||''),sec:Math.round(sec)}; }
  return {min:Math.round(el/60),tgtMin:Math.round(tgt/60),pct:Math.min(100,Math.round(100*el/tgt)),over:el>tgt,longest:lg}; }
// 첫 문서 단계 이름(1판 끝 판정)
function kitClDocStep(name){ return /문서|Excel|docs|resume-docs/i.test(String(name||'')); }

// Ctrl+휠 글자 확대, 축소(R408, 개선안 20261210055458_SELF). 휠 위 = 10% 확대, 아래 = 10% 축소, 0.6~2배. 대상 요소에 CSS 변수 --cz 를 씀
//   st = 페이지가 넘기는 상태 객체({getState, setState}, 웹뷰에서는 페이지의 vscode). 공용 파일은 페이지 변수 이름을 쓰지 않음
//   배율은 상태 kitZoom[key] 에 저장하고 다른 상태 키는 그대로 둠. opt.before() 반환값을 opt.after(값) 으로 넘김(스크롤 고정). opt.tip = false 면 배율 표시 안 함
//   반환 { get, set(z, show) } · 대상 요소가 없으면 null
function kitZoom(st,selector,key,opt){opt=opt||{};const c=document.querySelector(selector);if(!c)return null;if(c._kz)return c._kz;
  const rd=function(){try{return (st&&st.getState&&st.getState())||{};}catch(x){return {};}};
  let z=Number((rd().kitZoom||{})[key])||1;
  const put=function(){c.style.setProperty('--cz',String(z));};
  const set=function(v,show){z=Math.min(2,Math.max(0.6,Math.round(Number(v)*10)/10));put();
    try{const s=rd();const m=Object.assign({},s.kitZoom||{});m[key]=z;st.setState(Object.assign({},s,{kitZoom:m}));}catch(x){/* 상태 저장 실패 = 이번 창에서만 유지 */}
    if(show&&opt.tip!==false){let t=c._kzTip;if(!t){t=document.createElement('div');t.className='cztip';document.body.appendChild(t);c._kzTip=t;}t.textContent=Math.round(z*100)+'%';t.hidden=false;clearTimeout(c._kzH);c._kzH=setTimeout(function(){t.hidden=true;},900);}
    return z;};
  put();
  c.addEventListener('wheel',function(e){if(!e.ctrlKey||!e.deltaY)return;e.preventDefault();const b=opt.before?opt.before():undefined;set(z+(e.deltaY<0?0.1:-0.1),true);if(opt.after)opt.after(b);},{passive:false});
  c._kz={get:function(){return z;},set:set};return c._kz;}

// ⑤ 이중 진자(개선안 20261214082427_SELF): 응답 대기 그림의 운동식과 그리기. 종전 workbench.js DP~dpRun, orchestra.js DP~dpTick 과 같은 식과 값
//   kitDp(pick, vis): pick('L1'|'L2'|'B1'|'C'|'B2') = 그릴 요소, vis() = false 면 계산을 멈추고 0.5초마다 다시 봄(생략하면 늘 계산)
//   돌려줌 { D: 상태, step, draw, reset, run(on) }. 감쇠 없음, RK4 적분, 매 그림마다 처음 에너지 E0 유지
function dpAcc(a1,a2,w1,w2){const g=9.8,d=a1-a2,den=3-Math.cos(2*d);
  return[(-g*3*Math.sin(a1)-g*Math.sin(a1-2*a2)-2*Math.sin(d)*(w2*w2+w1*w1*Math.cos(d)))/den,(2*Math.sin(d)*(w1*w1*2+g*2*Math.cos(a1)+w2*w2*Math.cos(d)))/den];}
function kitDp(pick,vis){
  const D={a1:2.2,a2:-1.3,w1:0,w2:0,on:false,raf:0,tm:0,t:0,E0:0};
  const E=()=>D.w1*D.w1+0.5*D.w2*D.w2+D.w1*D.w2*Math.cos(D.a1-D.a2)-9.8*(2*Math.cos(D.a1)+Math.cos(D.a2));
  const reset=()=>{const sg=()=>Math.random()<.5?-1:1;D.a1=Math.PI*(0.62+Math.random()*0.28)*sg();D.a2=Math.PI*(0.5+Math.random()*0.5)*sg();D.w1=(Math.random()-.5)*2;D.w2=(Math.random()-.5)*2;D.E0=E();};
  const step=h=>{const a1=D.a1,a2=D.a2,w1=D.w1,w2=D.w2,k1=dpAcc(a1,a2,w1,w2);
    const v2=[w1+k1[0]*h/2,w2+k1[1]*h/2],k2=dpAcc(a1+w1*h/2,a2+w2*h/2,v2[0],v2[1]);
    const v3=[w1+k2[0]*h/2,w2+k2[1]*h/2],k3=dpAcc(a1+v2[0]*h/2,a2+v2[1]*h/2,v3[0],v3[1]);
    const v4=[w1+k3[0]*h,w2+k3[1]*h],k4=dpAcc(a1+v3[0]*h,a2+v3[1]*h,v4[0],v4[1]);
    D.a1+=h/6*(w1+2*v2[0]+2*v3[0]+v4[0]);D.a2+=h/6*(w2+2*v2[1]+2*v3[1]+v4[1]);D.w1+=h/6*(k1[0]+2*k2[0]+2*k3[0]+k4[0]);D.w2+=h/6*(k1[1]+2*k2[1]+2*k3[1]+k4[1]);};
  const keep=()=>{const T=D.w1*D.w1+0.5*D.w2*D.w2+D.w1*D.w2*Math.cos(D.a1-D.a2),V=E()-T,want=D.E0-V;
    if(want>1e-3&&T>1e-6){const r=Math.sqrt(want/T);D.w1*=r;D.w2*=r;}if(![D.a1,D.a2,D.w1,D.w2].every(Number.isFinite))reset();};
  const draw=()=>{const L=5.2,x1=L*Math.sin(D.a1),y1=L*Math.cos(D.a1),x2=x1+L*Math.sin(D.a2),y2=y1+L*Math.cos(D.a2);const s=(k,o)=>{const e=pick(k);if(e)for(const n in o)e.setAttribute(n,o[n].toFixed(2));};
    s('L1',{x1:0,y1:0,x2:x1,y2:y1});s('L2',{x1:x1,y1:y1,x2:x2,y2:y2});s('B1',{cx:x1,cy:y1});s('C',{cx:x1,cy:y1});s('B2',{cx:x2,cy:y2});};
  const tick=ts=>{D.raf=0;if(!D.on)return;if(vis&&!vis()){D.t=0;D.tm=setTimeout(()=>{D.tm=0;if(D.on)D.raf=requestAnimationFrame(tick);},500);return;}
    const dt=Math.min(0.05,D.t?(ts-D.t)/1000:0.016);D.t=ts;for(let i=0;i<8;i++)step(dt/8*1.6);keep();draw();D.raf=requestAnimationFrame(tick);};
  const run=on=>{on=!!on;if(on&&!D.on){D.on=true;D.t=0;reset();draw();D.raf=requestAnimationFrame(tick);}
    else if(!on&&D.on){D.on=false;cancelAnimationFrame(D.raf);clearTimeout(D.tm);D.raf=D.tm=0;}};
  return {D:D,step:step,draw:draw,reset:reset,run:run};}

// ⑤ 권장 글(개선안 20261212203205_SELF): 끝난 답변 줄 목록 → 입력 칸 권장 글, 빈 칸에서 Tab 또는 → 로 입력
//    종전 workbench.js(secItems, replyWait, suggRec, suggTake)와 orchestra.js(sgItems, sgReply, sgPick, sgTake)에 따로 있던 규칙. VMA, VMU, VMO 가 같이 씀
//    hd = 머리 글 식(줄 맨 앞), none = '없음' 문장 식. 마지막 머리 글 기준. 한 줄 형('남은 항목: …')과 아래 '- ' 목록 둘 다
function suggSec(L,hd,none){let k=-1;for(let i=L.length-1;i>=0;i--){if(none.test(L[i]))return [];if(hd.test(L[i])){k=i;break;}}if(k<0)return [];
  const rest=L[k].replace(hd,'').replace(/^\s*[:：]?\s*/,'').trim();if(rest)return /^(없음|없습니다|0건)/.test(rest)?[]:[rest.replace(/[.。]$/,'')];
  const out=[];for(let i=k+1;i<L.length;i++){const m=/^- (.+)$/.exec(L[i]);if(!m)break;out.push(m[1].trim());}return out;}
function suggRemain(L){return suggSec(L,/^남은 (항목|일|작업)(?![은이가]? *(없|0건))/,/남은 (항목|일|작업)(은|이)? *(없|0건)/);}
function suggAdd(L){return suggSec(L,/^추가 (조치|확인)( ?사항| 후보| 필요)?(?![은는이가]? *(없|0건))/,/추가 (조치|확인)( ?사항| 후보)?(은|는|이|가)? *(없|0건)/);}
/* 2026-12-04 사용자 지시 '점검 쿼리를 생성한 후 다음 추천 프롬프트 = 점검 결과 회신합니다.': 클라우드, 점검(검증) 쿼리 결과 회신 대기가 있으면 회신 글 */
function suggReply(L){const w=L.find(l=>/회신 ?(대기|기다)|회신(을)? ?(받으면|주시면|주면|받아)/.test(l)&&/(점검|검증|확인|상세) ?쿼리|클라우드|사내 ?실행|DBA/.test(l)&&!/회신 ?(대기|기다)[^,.]{0,6}(없|0건)/.test(l));if(!w)return '';return /검증 ?쿼리/.test(w)&&!/점검/.test(w)?'검증 결과 회신합니다.':'점검 결과 회신합니다.';}
/* '미확인' 문장 1개 → 그 확인을 권하는 글. skip(l) 이 참인 줄은 뺌. 없으면 빈 글 */
function suggUn(L,skip){const un=L.find(l=>/미확인/.test(l)&&!/미확인(은|이|인 것은)? *(없|0건)/.test(l)&&!(skip&&skip(l)));return un?'미확인 항목 확인해 주세요. '+un.replace(/^- /,'').replace(/^미확인\s*[:：]\s*/,'').slice(0,160):'';}
function suggJoin(head,a){return a.length?head+(a.length>1?a.map((x,i)=>(i+1)+') '+x).join(' '):a[0]):'';}
/* 빈 입력 칸에서 Tab 또는 → 이고 조합 중, Shift, Alt, Ctrl, Meta 가 아니면 참 */
function suggKey(e,text,typed){return !!text&&!typed&&!e.isComposing&&!e.shiftKey&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&(e.key==='Tab'||e.key==='ArrowRight');}
/* 2026-12-18 개선안 20261218070504_SELF(L4 20261218070316_VISION 단계 1, R571, R407): 남은 항목 1개의 주인 판정.
 *  결과 {owner,text}. owner = ai(AI 할 일), user(사용자 할 일, 회신 대기 질문), reload(창 다시 로드, 다시 로드해야 할 수 있는 일), mixed(AI 몫과 나머지가 섞임)
 *  text = AI 몫 글. ai 는 원문 그대로, mixed 는 다시 로드, 사용자 구절을 뗀 글, user 와 reload 는 빈 글.
 *  항목을 문장(. 뒤 빈칸)과 '와,' '과,' 로 나눠 구절마다 판정함. '다시 로드한 뒤' 앞말은 떼고 뒤 구절을 다시 판정함(U119) */
function itemOwner(s){s=String(s||'').trim();const src=s.replace(/^(\d+\)\s*|-\s*|\d+건\s*[:：]\s*)+/,'').trim();
  const RL=/창\s*(을\s*)?(다시\s*로드|새로\s*고침|리로드)|reload\s*window|다시\s*로드|리로드/i,AFT=/^.*?(다시\s*로드|리로드|reload\s*window)\s*(한|된|하고|를 한|을 한)?\s*(뒤|후|다음)(에|에는)?\s*,?\s*/i;
  const USR=/클라우드(에|에서)?\s*(적용|실행|반영)|\(사용자( 작업| 할 일| 몫)?\)|사용자 (몫|실행|적용|할 일|작업|결정|판단|승인)|회신 준비|회신(이|은)?\s*(아직\s*)?(없|대기|기다)|(넣을|적용할|실행할|반영할|할)까요/;
  const CND=/^[^.]*(뒤|후|다음)(에|에야)?\s*(할|진행할|확인할)\s*수\s*있/;
  const ai=[];let rl=0,us=0;
  for(let c of src.split(/(?<=[.。])\s+|(?<=[와과])\s*,\s*/)){c=c.trim().replace(/[.。]$/,'').replace(/(와|과)$/,'').trim();if(!c)continue;
    if(AFT.test(c)){rl++;c=c.replace(AFT,'').trim();if(!c)continue;}
    if(RL.test(c)){rl++;continue;}
    if(CND.test(c)){rl++;continue;}
    if(USR.test(c)){us++;continue;}
    ai.push(c);}
  if(!ai.length)return {owner:rl?'reload':us?'user':'ai',text:rl||us?'':s};
  if(!rl&&!us)return {owner:'ai',text:s};
  return {owner:'mixed',text:ai.join('. ')};}

const PARTS = {
  sugg: [suggSec, suggRemain, suggAdd, suggReply, suggUn, suggJoin, suggKey, itemOwner],
  dp: [dpAcc, kitDp],
  cl: [kitClTarget, kitClDocStep],
  zoom: [kitZoom],
  md: [mdEsc, mdInline, mdHtml],
  sel: [kitSelVisible, kitSelRange, kitSelScope, kitSelAll],
  drag: [kitDrag],
};
/** 웹뷰 <script> 안에 끼워 넣을 코드. only = ['md','sel','drag'] 중 필요한 것만(기본 전부) */
function script(only) {
  const keys = Array.isArray(only) && only.length ? only : Object.keys(PARTS);
  const out = ['/* webview-kit.js */'];
  if (keys.includes('md')) out.push('const MD_BT=String.fromCharCode(96);');
  for (const k of keys) for (const f of PARTS[k] || []) out.push(f.toString());
  return out.join('\n');
}

/** 완료(--ok) 색. 초록 계열 쓰지 않음(사용자 지시 R405). glassCss 를 쓰지 않는 웹뷰도 이 값을 씀 */
const OK_COLOR = 'color-mix(in srgb,var(--vscode-charts-blue,#3794ff) 55%,#8b93a7)';
const GLASS_VARS = `:root{--fg:var(--vscode-editor-foreground,#ccc);--g1:color-mix(in srgb,var(--fg) 5%,transparent);--g2:color-mix(in srgb,var(--fg) 9%,transparent);--gb:color-mix(in srgb,var(--fg) 14%,transparent);--acc:var(--vscode-charts-blue,#3794ff);--acc2:var(--vscode-charts-purple,#a371f7);--ok:${OK_COLOR}}
body{background:radial-gradient(1100px 460px at 8% -12%,color-mix(in srgb,var(--acc) 15%,transparent),transparent 62%),radial-gradient(900px 440px at 104% -6%,color-mix(in srgb,var(--acc2) 12%,transparent),transparent 58%),var(--vscode-editor-background);background-attachment:fixed}
.glass{background:var(--g1);border:1px solid var(--gb);border-radius:12px;-webkit-backdrop-filter:blur(14px) saturate(140%);backdrop-filter:blur(14px) saturate(140%);box-shadow:0 6px 22px rgba(0,0,0,.16)}`;
const GLASS_REDUCE = '@media (prefers-reduced-transparency:reduce){.glass{-webkit-backdrop-filter:none;backdrop-filter:none;background:var(--vscode-editor-background)}}';
/** 글래스 CSS. reduce = false 면 투명도 줄이기 규칙을 빼고 줌(호출한 쪽에 더 넓은 규칙이 있을 때) */
function glassCss(reduce) { return reduce === false ? GLASS_VARS : `${GLASS_VARS}\n${GLASS_REDUCE}`; }

/** 이중 진자 그림 CSS 1벌(개선안 20261217100309_SELF). sels = 감싸는 선택자 목록(예 ['.dpwait','.ccsp']).
 *  크기 27px, 선 .7, 원 아이콘 색, 가운데 흰색 점. VMA, VMU 진행 줄(workbench.js)과 VMO Agent 탭(orchestra.js)이 같이 씀 */
function dpCss(sels) {
  const j = x => [].concat(sels).map(s => s + ' ' + x).join(',');
  return `${j('.dpend')}{display:inline-block;width:27px;height:27px;overflow:visible;vertical-align:-9px;margin:0 2px 0 -2px;color:var(--vm)}\n`
    + `${j('.dpend line')}{stroke:currentColor;stroke-width:.7;stroke-linecap:round}${j('.dpend circle')}{fill:currentColor}${j('.dpend .dpc')}{fill:#f4f6fb;opacity:.95}`;
}

module.exports = { OK_COLOR, script, glassCss, dpCss,mdEsc, mdInline, mdHtml, MD_BT, kitClTarget, kitClDocStep, kitZoom, dpAcc, kitDp, suggSec, suggRemain, suggAdd, suggReply, suggUn, suggJoin, suggKey, itemOwner };

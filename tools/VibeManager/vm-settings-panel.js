'use strict';
// 2026-12-07 사용자 지시 'VM에서 설정의 모든 것을 별도관리 할 수 있도록 사용자설정으로, VS CODE 설정분도 VM 에서 설정 화면 별도로 관리하면서 필요 시 변경'
//   VM 설정 화면(명령 vibeManager.openSettings, 사이드바 설정). VS Code 설정 화면을 열지 않음.
//   탭 1 'VM 설정' = vm-settings 의 VM 설정 전부(입력 방식 맨 위). 바꾸면 바로 저장(~/.vibe-manager/user-settings.json), 오류면 그 줄에 표시. '기본값' = 사용자 설정에서 뺌.
//   탭 2 'VS Code 설정' = VS Code 사용자 설정(settings.json, vibeManager.* 와 비밀 키 제외)을 VM 에 보관하고 고쳐서 VS Code 에 적용.
//          줄마다 VS Code 지금 값, VM 보관 값(JSON). '가져오기' = VS Code 값을 보관, '적용' = 보관 값을 VS Code 에 씀, '빼기' = 보관에서 뺌. 새 키 추가.
//   탭 '환경설정'(2026-12-07 사용자 지시 '환경설정에 있는 목록도 전부 설정으로, 환경설정 아래에 설정 기능 하나만', '실제 설정항목만 설정으로') = quick.json 설정 항목 13개(vm-settings-env.js).
//          분류마다 현재 값(harness.json) + 고를 값 단추. 누르면 메뉴와 같은 작업 스크립트를 그 값으로 실행하고 결과 글을 그 줄에 표시. 아래 '현재 설정값' = 루트, Claude CLI, 설정 파일 값(비밀 키 ••••••).
const vscode = require('vscode');
const vs = require('./vm-settings');
let panel = null; let api = null;
// 개선안 20261217230704_SELF_2: 저장 위치 문구 = 이 프로젝트의 harness.json(harnessFileOf), dbconn envFile, vibe/project.json. 루트 상대 경로, 루트 밖이면 절대 경로
function saveFiles(p, conn) {
  const path = require('path');
  const rel = f => { if (!f) return ''; const r = path.relative(p.root || '', f); return (!r || r.startsWith('..') || path.isAbsolute(r)) ? f : r.split(path.sep).join('/'); };
  let h = ''; try { h = require('./vibe-ctx').harnessFileOf(p); } catch { /* 경로 없음 */ }
  return [rel(h), rel(conn && conn.envFile), rel(conn && conn.projectFile) || 'vibe/project.json'].filter(Boolean);
}
function envState() {
  if (!api) return null;
  const env = require('./vm-settings-env'); let rows = []; let err = '';
  try { rows = env.rows(api).map(r => { const o = Object.assign({}, r); delete o.item; return o; }); } catch (e) { err = String(e && e.message || e); }
  let snap = null; try { snap = api.envSnapshot ? api.envSnapshot() : null; } catch (e) { err = err || String(e && e.message || e); }
  let conn = null; try { conn = require('./vm-settings-conn').read(api.paths()); } catch (e) { conn = { db: [], git: [], err: String(e && e.message || e) }; } // 2026-12-07 연결, 계정(비밀번호 값은 넣지 않음)
  return { cats: env.CATS, rows, snap, conn, err, files: saveFiles(api.paths(), conn), en: (api.paths().language === 'en') };
}

function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

function state() {
  const sc = vs.schema(); const d = vs.load();
  const vm = Object.keys(sc).map(k => ({ key: k, type: sc[k].type, enum: sc[k].enum || null, enumLabels: sc[k].enumLabels || null, description: sc[k].description || '', group: sc[k].group || '', def: sc[k].default, value: vs.get(k), user: Object.prototype.hasOwnProperty.call(d.vm, k) }));
  const order = ['입력', 'AI 접속', '화면, 표시', 'Claude', 'VMO', 'VMO PULSE', 'VMW', '실행 파일', '폴더, 경로'];
  vm.sort((a, b) => (order.indexOf(a.group) + 1 || 99) - (order.indexOf(b.group) + 1 || 99) || (a.key === 'inputMode' ? -1 : b.key === 'inputMode' ? 1 : 0));
  const cur = vs.vscodeUser(vscode); const keys = Array.from(new Set([...Object.keys(cur), ...Object.keys(d.vscode)])).sort();
  const code = keys.map(k => ({ key: k, secret: vs.isSecret(k), cur: Object.prototype.hasOwnProperty.call(cur, k) ? cur[k] : undefined, kept: Object.prototype.hasOwnProperty.call(d.vscode, k) ? d.vscode[k] : undefined }));
  const ml = vs.meta('modelList') || {};
  return { type: 'state', env: envState(), models: { at: ml.at || '', n: ml.n || 0, err: ml.err || '', lastTry: ml.lastTry || '' }, file: vs.file(), migratedAt: d.migratedAt || '', migrated: d.migrated || [], vscodeAt: d.vscodeAt || '', vscodeFile: vs.vscodeUserFile(vscode), vm, code };
}

function html() {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
body{font-family:var(--vscode-font-family);font-size:13px;color:var(--vscode-foreground);padding:0;margin:0}
/* 2026-12-07 사용자 '설정의 경우 TABPAGE 형식이 아닌 MODAL POPUP 형식': 별도 창(팝업) 안에 어두운 바탕 + 가운데 대화 상자. 닫기 = ✕, Esc */
.mback{position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:flex-start;justify-content:center;padding:20px;box-sizing:border-box}
.modal{background:var(--vscode-editor-background);color:var(--vscode-foreground);border:1px solid var(--vscode-widget-border,var(--vscode-panel-border,#555));border-radius:8px;box-shadow:0 10px 36px rgba(0,0,0,.55);width:min(1100px,100%);max-height:100%;display:flex;flex-direction:column;overflow:hidden}
.mhead{display:flex;align-items:center;gap:10px;padding:8px 10px 6px 18px;border-bottom:1px solid var(--vscode-widget-border,var(--vscode-panel-border,#555))}
.mhead h1{flex:1;margin:4px 0}
.mclose{background:transparent;border:0;color:var(--vscode-foreground);font-size:16px;cursor:pointer;padding:2px 8px;border-radius:4px}.mclose:hover{background:var(--vscode-toolbar-hoverBackground,rgba(128,128,128,.25))}
.mbody{overflow:auto;padding:6px 18px 30px;flex:1;min-height:0}
h1{font-size:16px;margin:16px 0 4px}.sub{font-size:12px;opacity:.7;margin-bottom:10px;overflow-wrap:anywhere}
.tabs{display:flex;flex-wrap:wrap;gap:4px;border-bottom:1px solid var(--vscode-panel-border,rgba(127,127,127,.3));margin:10px 0 12px}
.tabs button{background:none;border:none;color:inherit;padding:6px 14px;cursor:pointer;border-bottom:2px solid transparent;font:inherit;opacity:.75}
.tabs button.on{border-bottom-color:var(--vscode-focusBorder,#3794ff);opacity:1;font-weight:600}
.pane{display:none}.pane.on{display:block}
h2{font-size:13px;margin:18px 0 6px;opacity:.85}
.row{display:grid;grid-template-columns:minmax(180px,260px) minmax(0,1fr) auto;gap:6px 14px;align-items:start;padding:8px 0;border-bottom:1px solid rgba(127,127,127,.15)}
.k{font-weight:600;overflow-wrap:anywhere}.k small{display:block;font-weight:normal;opacity:.6;font-size:11px;margin-top:2px}
.d{font-size:12px;opacity:.75;margin-top:4px;white-space:pre-wrap;overflow-wrap:anywhere}
input[type=text],input[type=number],select,textarea{box-sizing:border-box;width:100%;padding:4px 7px;border-radius:4px;border:1px solid var(--vscode-input-border,rgba(127,127,127,.4));background:var(--vscode-input-background);color:var(--vscode-input-foreground);font:inherit}
textarea{font-family:var(--vscode-editor-font-family,monospace);font-size:12px;min-height:30px;resize:vertical}
.radio label{display:inline-flex;gap:5px;align-items:center;margin-right:16px;cursor:pointer}
.e{color:var(--vscode-errorForeground,#f48771);font-size:12px;min-height:0}.ok{color:var(--vscode-testing-iconPassed,#73c991);font-size:12px}
button.b{cursor:pointer;border-radius:4px;padding:3px 10px;font:inherit;font-size:12px;border:1px solid rgba(127,127,127,.4);background:var(--vscode-button-secondaryBackground,rgba(127,127,127,.15));color:var(--vscode-button-secondaryForeground,inherit);white-space:nowrap}
button.p{background:var(--vscode-button-background);color:var(--vscode-button-foreground);border-color:transparent}
.tag{font-size:11px;padding:1px 6px;border-radius:8px;background:rgba(127,127,127,.18);margin-left:6px;font-weight:normal}
.tag.u{background:color-mix(in srgb,var(--vscode-focusBorder,#3794ff) 30%,transparent)}
.crow{display:grid;grid-template-columns:minmax(180px,280px) minmax(0,1fr) minmax(0,1fr) auto;gap:6px 12px;align-items:start;padding:7px 0;border-bottom:1px solid rgba(127,127,127,.15)}
.crow.h{font-size:11px;opacity:.65;padding-top:0}.cur{font-family:var(--vscode-editor-font-family,monospace);font-size:12px;white-space:pre-wrap;overflow-wrap:anywhere;opacity:.85}
.bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:6px 0 10px}.acts{display:flex;flex-direction:column;gap:4px}
.diff{color:var(--vscode-editorWarning-foreground,#cca700)}
.opts{display:flex;gap:6px;flex-wrap:wrap}details summary{cursor:pointer}
.nowv{font-size:12px;margin:0 0 6px}.nowv b{display:inline-block;padding:1px 9px;margin-left:4px;border-radius:10px;background:var(--vscode-button-background);color:var(--vscode-button-foreground);font-weight:600}
button.opt{opacity:.8}button.opt.cur{opacity:1;background:var(--vscode-button-background);color:var(--vscode-button-foreground);border-color:var(--vscode-focusBorder,#3794ff);font-weight:600;box-shadow:0 0 0 1px var(--vscode-focusBorder,#3794ff)}
button.opt.cur:hover{cursor:default}
.tabs button.ft{display:inline-flex;gap:6px;align-items:center;max-width:260px}.tabs button.ft span.t{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tabs button.ft span.x{opacity:.6;padding:0 2px;border-radius:3px}.tabs button.ft span.x:hover{opacity:1;background:rgba(127,127,127,.25)}
.fbar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 8px}.fbar .sub{margin:0}
.codew{overflow:auto;border:1px solid rgba(127,127,127,.25);border-radius:4px;max-height:calc(100vh - 190px)}.codet{border-collapse:collapse;font-family:var(--vscode-editor-font-family,monospace);font-size:12px;width:100%}
.codet td{padding:0 8px;vertical-align:top;white-space:pre-wrap;overflow-wrap:anywhere}.codet td.ln{opacity:.5;text-align:right;user-select:none;width:1%;white-space:nowrap;border-right:1px solid rgba(127,127,127,.2)}.codet tr.hl{background:color-mix(in srgb,var(--vscode-focusBorder,#3794ff) 22%,transparent)}
.csvw{overflow:auto;max-height:calc(100vh - 190px)}.csvt{border-collapse:collapse;font-size:12px}.csvt th,.csvt td{border:1px solid rgba(127,127,127,.25);padding:2px 6px;text-align:left;vertical-align:top}.csvn{font-size:12px;opacity:.75;margin:0 0 6px}.csvf{width:220px!important}
.mdv{line-height:1.55}.mdv table{border-collapse:collapse}.mdv th,.mdv td{border:1px solid rgba(127,127,127,.3);padding:2px 6px}.mdv pre{background:rgba(127,127,127,.12);padding:6px;overflow:auto}
.cgrp{margin:4px 0 14px;padding:4px 10px 2px;border-left:3px solid color-mix(in srgb,var(--vscode-focusBorder,#3794ff) 45%,transparent)}.ch{font-weight:600;margin:6px 0 2px}input[type=password]{box-sizing:border-box;width:100%;padding:4px 7px;border-radius:4px;border:1px solid var(--vscode-input-border,rgba(127,127,127,.4));background:var(--vscode-input-background);color:var(--vscode-input-foreground);font:inherit}
.hint{opacity:.75;font-size:12px}.scope{font-size:12px;padding:6px 10px;margin:0 0 6px;border-radius:4px;background:rgba(127,127,127,.12);overflow-wrap:anywhere}a[data-open]{cursor:pointer;color:var(--vscode-textLink-foreground)}
@media (max-width:700px){.row,.crow{grid-template-columns:minmax(0,1fr)}.crow.h{display:none}.acts{flex-direction:row}.mback{padding:6px}.mbody{padding:6px 10px 24px}}
</style></head><body>
<div class="mback"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="mtitle">
<div class="mhead"><h1 id="mtitle">설정</h1><button class="mclose" id="mclose" title="닫기 (Esc)" aria-label="닫기">✕</button></div>
<div class="mbody"><div class="sub" id="sub"></div>
<div class="tabs"><button data-t="env" class="on">환경설정</button><button data-t="vm">VM 설정</button><button data-t="code">VS Code 설정</button></div>
<div class="pane on" id="p-env"></div>
<div class="pane" id="p-vm"></div>
<div class="pane" id="p-code"></div>
</div></div></div>
<script>const vscode=acquireVsCodeApi();let S=null;const $=i=>document.getElementById(i);
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function js(v){return v===undefined?'':JSON.stringify(v,null,1);}
function showTab(t){document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('on',x.dataset.t===t));document.querySelectorAll('.pane').forEach(p=>p.classList.toggle('on',p.id==='p-'+t));if(t==='env'||t==='vm'||t==='code')vscode.setState({tab:t});}
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>showTab(b.dataset.t));
/* 2026-12-07 사용자 지시 'VM 설정에서의 파일 열기 = 이 탭 줄에 새 탭을 더해 파일을 보여줌': 파일마다 탭 1개(같은 파일 = 같은 탭 다시 그림), x 로 닫음 */
const FT={};let ftN=0;
function openFileTab(m){let id=FT[m.key];const tabs=document.querySelector('.tabs');
 if(!id){id='f'+(++ftN);FT[m.key]=id;const b=document.createElement('button');b.className='ft';b.dataset.t=id;b.innerHTML='<span class="t"></span><span class="x" title="닫기">✕</span>';tabs.appendChild(b);
  b.onclick=e=>{if(e.target.classList.contains('x')){closeFileTab(m.key);return;}showTab(id);};const p=document.createElement('div');p.className='pane';p.id='p-'+id;document.body.appendChild(p);}
 const b=document.querySelector('.tabs button[data-t="'+id+'"]');b.title=m.path;b.querySelector('.t').textContent=m.title;
 const p=$('p-'+id);p.innerHTML='<div class="fbar"><button class="b" data-fr="1">다시 읽기</button>'+(m.canEditor?'<button class="b" data-fe="1">편집기로 열기</button>':'')+'<button class="b" data-fx="1" title="파일 위치를 탐색기로 엶">탐색기</button><span class="sub">'+esc(m.path)+(m.meta?' · '+esc(m.meta):'')+(m.masked?' · 비밀번호 줄 '+m.masked+'개 가림':'')+'</span></div>'+(m.html||'');
 p.querySelector('[data-fr]').onclick=()=>vscode.postMessage({type:'envOpen',file:m.path,line:m.line||0});
 if(p.querySelector('[data-fe]'))p.querySelector('[data-fe]').onclick=()=>vscode.postMessage({type:'envEdit',file:m.path,line:m.line||0});
 p.querySelector('[data-fx]').onclick=()=>vscode.postMessage({type:'envReveal',file:m.path});
 p.querySelectorAll('a[data-open]').forEach(a=>a.onclick=()=>vscode.postMessage({type:'envOpen',file:a.dataset.open}));
 const cf=p.querySelector('.csvf');if(cf)cf.oninput=()=>{const q=cf.value.toLowerCase();p.querySelectorAll('.csvt tbody tr').forEach(r=>r.style.display=!q||r.textContent.toLowerCase().includes(q)?'':'none');};
 showTab(id);const hl=p.querySelector('tr.hl');if(hl)hl.scrollIntoView({block:'center'});}
function closeFileTab(key){const id=FT[key];if(!id)return;const b=document.querySelector('.tabs button[data-t="'+id+'"]');const on=b&&b.classList.contains('on');if(b)b.remove();const p=$('p-'+id);if(p)p.remove();delete FT[key];if(on)showTab('env');}
const st0=vscode.getState();if(st0&&(st0.tab==='code'||st0.tab==='vm'))document.querySelector('.tabs button[data-t='+st0.tab+']').click();
const envRes={};
function renderEnv(){const E=S.env;if(!E){$('p-env').innerHTML='<div class="sub">환경설정 항목을 읽지 못했습니다(VM 명령으로 다시 열기).</div>';return;}
 let h='<div class="scope">프로젝트 설정. 이 프로젝트를 여는 VM, VMO, CheckList 스크립트, hook 이 같이 읽음. 저장 '+esc((E.files||[]).join(', '))+'</div>'+(E.err?'<div class="e">'+esc(E.err)+'</div>':'');
 E.cats.forEach(c=>{const rs=E.rows.filter(r=>r.cat===c);if(!rs.length)return;h+='<h2>'+esc(c)+'</h2>';
  rs.forEach(r=>{const lb=E.en&&r.label_en?r.label_en:r.label;const res=envRes[r.i];
   h+='<div class="row"><div class="k">'+esc(lb)+(r.key?'<small>'+esc(r.key)+'</small>':'')+'</div>'
    +'<div><div class="nowv" data-now="'+r.i+'">현재 값 <b>'+esc(r.valueLabel||'(없음)')+'</b>'+(r.isDef?'<span class="tag" title="harness.json 에 값이 없어 작업 기본값을 씀">기본값</span>':'')+'</div>'
    +'<div class="opts">'+(r.multi?r.options.map(o=>{const on=(r.values||[]).includes(o.value);return '<button class="b opt'+(on?' cur':'')+'" aria-pressed="'+on+'" data-em="'+r.i+'" data-val="'+esc(o.value)+'" title="'+esc((on?'쓰는 중. 누르면 뺌. ':'안 씀. 누르면 더함. ')+(o.description||o.value))+'">'+(on?'✓ ':'')+esc(o.label||o.value)+'</button>';}).join(''):r.options.length?r.options.map(o=>{const on=o.value===r.value;return '<button class="b opt'+(on?' cur':'')+'" aria-pressed="'+on+'" data-ev="'+r.i+'" data-val="'+esc(o.value)+'" title="'+esc((on?'지금 값. ':'이 값으로 바꾸기. ')+(o.description||o.value))+'">'+(on?'✓ ':'')+esc(o.label||o.value)+'</button>';}).join(''):'<span class="sub">고를 값 없음</span>')+'</div>'
    +(r.hint?'<div class="d">'+esc(r.hint)+'</div>':'')
    +(r.err?'<div class="e">'+esc(r.err)+'</div>':'')+(res?'<div class="'+(res.ok?'ok':'e')+'">'+esc(res.msg)+'</div>':'')+'</div><div></div></div>';});});
 h+=renderConn(E.conn);
 const sn=E.snap;if(sn){h+='<h2>현재 설정값</h2><div class="row"><div class="k">루트</div><div class="cur">'+esc(sn.root)+'</div><div></div></div>'
  +'<div class="row"><div class="k">Claude CLI</div><div class="cur">'+esc(sn.claude)+(sn.claudeOld?'<div class="e">최신 모델 요구 '+esc(sn.claudeMin)+' 이상</div>':'')+'</div><div></div></div>';
  (sn.files||[]).forEach(f=>{h+='<div class="row"><div class="k">'+esc(f.name)+(f.exists?'':'<span class="tag diff">없음</span>')+'</div><div>'+(f.exists?'<details><summary class="sub">값 '+f.entries.length+'개</summary><div class="cur">'+f.entries.map(e=>esc(e[0])+(e[1]!==''?' = '+esc(e[1]):'')).join('<br>')+'</div></details>':'<span class="sub">'+esc(f.full)+'</span>')+'</div><div class="acts">'+(f.exists?'<button class="b" data-open="'+esc(f.full)+'">열기</button>':'')+'</div></div>';});}
 $('p-env').innerHTML=h;
 document.querySelectorAll('[data-ev]').forEach(b=>b.onclick=()=>{if(b.classList.contains('cur'))return;const i=Number(b.dataset.ev);envRes[i]={ok:true,msg:b.dataset.val+' 로 바꾸는 중…'};document.querySelectorAll('[data-ev="'+i+'"]').forEach(x=>x.disabled=true);renderEnvMsg(i);vscode.postMessage({type:'envSet',i,value:b.dataset.val});});
 /* 2026-12-08 사용자 지시 '설정에서 사용할 Role 을 멀티로 선택': 여러 개 고르는 항목(data-em) = 누를 때마다 더하거나 빼서 바로 저장. 1개 이상 */
 document.querySelectorAll('[data-em]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.em);const r=E.rows.find(x=>x.i===i);if(!r)return;const cur=new Set(r.values||[]);if(cur.has(b.dataset.val))cur.delete(b.dataset.val);else cur.add(b.dataset.val);
  if(!cur.size){envRes[i]={ok:false,msg:'1개 이상 골라야 함'};renderEnvMsg(i);return;}const val=r.options.map(o=>o.value).filter(v=>cur.has(v)).join(',');envRes[i]={ok:true,msg:'바꾸는 중…'};document.querySelectorAll('[data-em="'+i+'"]').forEach(x=>x.disabled=true);renderEnvMsg(i);vscode.postMessage({type:'envSet',i,value:val});});
 document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>vscode.postMessage({type:'envOpen',file:b.dataset.open}));
 bindConn();}
/* 2026-12-07 사용자 지시 '설정에 DB 연결 주소 및 계정정보(AS-IS, TO-BE), GIT DOWNLOAD, UPLOAD 주소, 계정, SOURCE BACKUP 주소 및 계정': 연결, 계정 묶음.
   입력 중인 값은 connDraft 에 두어 화면을 다시 그려도 남김. 비밀번호 칸은 비워서 보여주고 넣은 값만 보냄 */
const connDraft={};const connRes={};
function cv(g,k,v){const d=connDraft[g];return d&&Object.prototype.hasOwnProperty.call(d,k)?d[k]:v;}
function renderConn(C){if(!C)return '';let h='<h2>연결, 계정</h2>'+(C.err?'<div class="e">'+esc(C.err)+'</div>':'');
 (C.db||[]).forEach(d=>{const g='db:'+d.id;h+='<div class="cgrp"><div class="ch">'+esc(d.title)+'<span class="tag">'+esc(d.type)+'</span>'+(d.schema?'<span class="tag">스키마 '+esc(d.schema)+'</span>':'')+'</div>';
  d.fields.forEach(f=>{const id='cn_'+d.id+'_'+f.name;h+='<div class="row"><div class="k">'+esc(f.label)+'<small>'+esc(f.envKey)+'</small></div><div>'
   +(f.secret?'<input type="password" autocomplete="new-password" id="'+id+'" data-cg="'+esc(g)+'" data-ck="'+esc(f.name)+'" value="'+esc(cv(g,f.name,''))+'" placeholder="'+(f.has?'설정됨. 바꿀 때만 새 값 입력':'없음. 값 입력')+'"><div class="d">'+(f.has?'현재 값 있음(화면에 보이지 않음)':'현재 값 없음')+'</div>'
    :'<input type="text" id="'+id+'" data-cg="'+esc(g)+'" data-ck="'+esc(f.name)+'" value="'+esc(cv(g,f.name,f.value))+'">')+'</div><div></div></div>';});
  const r=connRes[g];h+='<div class="bar"><button class="b p" data-csave="'+esc(g)+'">저장</button><button class="b" data-cprobe="'+esc(d.id)+'">연결 확인</button><span class="sub">저장 위치 '+esc(C.envFile)+'</span>'+(r?'<span class="'+(r.ok?'ok':'e')+'">'+esc(r.msg)+'</span>':'')+'</div></div>';});
 (C.git||[]).forEach(s=>{const g='git:'+s.sec;h+='<div class="cgrp"><div class="ch">'+esc(s.title)+(s.exists?'':'<span class="tag diff">project.json 에 없음</span>')+'</div>';
  s.fields.forEach(f=>{const id='cn_'+s.sec+'_'+f.key;h+='<div class="row"><div class="k">'+esc(f.label)+'<small>git.'+esc(s.sec)+'.'+esc(f.key)+'</small></div><div>'
   +(f.ro?'<div class="cur">'+esc(f.value)+'<span class="tag">고정</span></div>':'<input type="text" id="'+id+'" data-cg="'+esc(g)+'" data-ck="'+esc(f.key)+'" value="'+esc(cv(g,f.key,f.value))+'">')+'</div><div></div></div>';});
  const r=connRes[g];h+='<div class="d">'+esc(s.note)+'. 비밀번호 = Windows 자격 증명 관리자(VM 은 계정 이름만 넘김)</div><div class="bar">'+(s.exists?'<button class="b p" data-csave="'+esc(g)+'">저장</button>':'')+'<span class="sub">저장 위치 '+esc(C.projectFile)+'</span>'+(r?'<span class="'+(r.ok?'ok':'e')+'">'+esc(r.msg)+'</span>':'')+'</div></div>';});
 return h;}
function bindConn(){document.querySelectorAll('[data-cg]').forEach(x=>x.oninput=()=>{(connDraft[x.dataset.cg]=connDraft[x.dataset.cg]||{})[x.dataset.ck]=x.value;});
 document.querySelectorAll('[data-csave]').forEach(b=>b.onclick=()=>{const g=b.dataset.csave;const vals={};document.querySelectorAll('[data-cg="'+g+'"]').forEach(x=>{vals[x.dataset.ck]=x.value;});connRes[g]={ok:true,msg:'저장하는 중…'};b.disabled=true;vscode.postMessage({type:'connSave',g,values:vals});});
 document.querySelectorAll('[data-cprobe]').forEach(b=>b.onclick=()=>{const g='db:'+b.dataset.cprobe;connRes[g]={ok:true,msg:'연결 확인 중…(최대 120초)'};b.disabled=true;renderEnv();vscode.postMessage({type:'connProbe',id:b.dataset.cprobe});});}
function renderEnvMsg(i){renderEnv();document.querySelectorAll('[data-ev="'+i+'"]').forEach(x=>x.disabled=true);}
/* 2026-12-07 사용자 지시 '보이는 형식이나 선택 방식은 동일하게': 고를 값이 정해진 항목(목록, 켜기/끄기)은 환경설정 탭과 같은 '현재 값 배지 + 단추(지금 값 ✓)' 로 고름.
   라디오, 목록 상자, 체크 상자 폐지. 글자, 숫자, 목록 값은 입력 칸이고 위에 같은 현재 값 배지 */
function vmOpts(r){if(r.type==='boolean')return [{v:true,l:'켜기',t:'켜기'},{v:false,l:'끄기',t:'끄기'}];if(!r.enum)return null;
 return r.enum.map((e,i)=>{const full=(r.enumLabels&&r.enumLabels[i])||'';const short=full?full.split(/ — |\\(/)[0].trim():'';return {v:e,l:short||e,t:full?full+' ('+e+')':e};});}
function vmNow(r){const o=vmOpts(r);if(o){const c=o.find(x=>x.v===r.value);return c?c.l:String(r.value);}if(r.type==='array')return (Array.isArray(r.value)?r.value.length:0)+'개';if(r.type==='object')return r.value?Object.keys(r.value).length+'개 키':'(없음)';const s=String(r.value==null?'':r.value);return s===''?'(빈 값)':s.length>60?s.slice(0,60)+'…':s;}
function field(r){const id='f_'+r.key;const o=vmOpts(r);
 if(o)return '<div class="opts">'+o.map(x=>{const on=x.v===r.value;return '<button class="b opt'+(on?' cur':'')+'" aria-pressed="'+on+'" data-vk="'+esc(r.key)+'" data-vv="'+esc(JSON.stringify(x.v))+'" title="'+esc((on?'지금 값. ':'이 값으로 바꾸기. ')+x.t)+'">'+(on?'✓ ':'')+esc(x.l)+'</button>';}).join('')+'</div>';
 if(r.type==='number')return '<input type="number" id="'+id+'" value="'+esc(r.value)+'">';
 if(r.type==='array'||r.type==='object')return '<textarea id="'+id+'" rows="'+Math.min(8,Math.max(2,js(r.value).split('\\n').length))+'">'+esc(js(r.value))+'</textarea>';
 return '<input type="text" id="'+id+'" value="'+esc(r.value)+'">';}
function readField(r){const id='f_'+r.key;
 const el=$(id);
 if(r.type==='number'){const n=Number(el.value);return el.value.trim()===''||!isFinite(n)?{err:'숫자'}:{v:n};}
 if(r.type==='array'||r.type==='object'){try{return {v:JSON.parse(el.value||'null')};}catch(e){return {err:'JSON 형식 오류: '+e.message};}}
 return {v:el.value};}
/* 2026-12-07 Copilot 모델 목록(이 PC 의 vscode.lm). 누르면 copilotModel 로 저장 */
let cpState=null;
function cpInfoHtml(){if(!cpState)return '이 PC 에서 고를 수 있는 Copilot 모델을 봄';if(cpState.busy)return '모으는 중…';if(cpState.err)return '<span class="e">'+esc(cpState.err)+'</span>';
 if(!cpState.models.length)return '<span class="e">Copilot 채팅 모델 0개</span>';const cur=(S.vm.find(r=>r.key==='copilotModel')||{}).value||'';
 return cpState.models.length+'개 · '+cpState.models.map(m=>'<button class="b opt'+(m.id===cur?' cur':'')+'" data-cpm="'+esc(m.id)+'" title="'+esc(m.name+' · family '+m.family+(m.maxInputTokens?' · 입력 '+m.maxInputTokens+' 토큰':''))+'">'+(m.id===cur?'✓ ':'')+esc(m.id)+'</button>').join(' ');}
function renderVm(){let h='<div class="scope">이 PC 사용자 설정. 프로젝트와 관계없이 VM 화면, 실행 방식에 적용. 저장 '+esc(S.file)+'</div>',g='';S.vm.forEach(r=>{if(r.group!==g){g=r.group;h+='<h2>'+esc(g)+'</h2>';}
 h+='<div class="row" data-k="'+esc(r.key)+'"><div class="k">'+esc(r.key)+'<small>기본값 '+esc(js(r.def)||'(빈 값)')+'</small></div>'
  +'<div><div class="nowv">현재 값 <b>'+esc(vmNow(r))+'</b>'+(r.user?'':'<span class="tag" title="사용자 설정에 값이 없어 기본값을 씀">기본값</span>')+'</div>'+field(r)+'<div class="d">'+esc(r.description)+'</div><div class="e" id="e_'+esc(r.key)+'"></div></div>'
  +'<div class="acts"><button class="b" data-def="'+esc(r.key)+'"'+(r.user?'':' disabled')+'>기본값</button>'+(r.key==='modelList'?'<button class="b p" id="mlNow">지금 다시 모으기</button>':'')+'</div></div>'
  +(r.key==='modelList'?'<div class="d" id="mlInfo" style="margin:-4px 0 6px">'+(S.models.at?'마지막으로 모음 '+esc(S.models.at.slice(0,16).replace("T"," "))+', '+S.models.n+'개':'아직 모으지 않음')+(S.models.err?' · 마지막 실패: '+esc(S.models.err):'')+' · 매일 처음 VM 실행 때 Anthropic 모델 목록으로 다시 모음</div>':'')
  +(r.key==='copilotModel'?'<div class="bar" style="margin:-4px 0 6px"><button class="b" id="cpList">Copilot 모델 목록</button><span class="sub" id="cpInfo">'+cpInfoHtml()+'</span></div>':'');});
 $('p-vm').innerHTML=h;
 if($('cpList'))$('cpList').onclick=()=>{cpState={busy:true};$('cpInfo').innerHTML=cpInfoHtml();vscode.postMessage({type:'cpModels'});};
 document.querySelectorAll('[data-cpm]').forEach(b=>b.onclick=()=>vscode.postMessage({type:'set',key:'copilotModel',value:b.dataset.cpm}));
 document.querySelectorAll('[data-vk]').forEach(b=>b.onclick=()=>{if(b.classList.contains('cur'))return;const e=$('e_'+b.dataset.vk);if(e){e.className='ok';e.textContent='바꾸는 중…';}document.querySelectorAll('[data-vk="'+b.dataset.vk+'"]').forEach(x=>x.disabled=true);vscode.postMessage({type:'set',key:b.dataset.vk,value:JSON.parse(b.dataset.vv)});});
 S.vm.filter(r=>!vmOpts(r)).forEach(r=>{const send=()=>{const x=readField(r);const e=$('e_'+r.key);if(x.err){e.className='e';e.textContent=x.err;return;}vscode.postMessage({type:'set',key:r.key,value:x.v});};
  const id='f_'+r.key;document.querySelectorAll('[id="'+id+'"],input[name="'+id+'"]').forEach(el=>el.addEventListener('change',send));});
 document.querySelectorAll('[data-def]').forEach(b=>b.onclick=()=>vscode.postMessage({type:'set',key:b.dataset.def,reset:true}));
 if($('mlNow'))$('mlNow').onclick=()=>{$('mlInfo').textContent='모으는 중…';vscode.postMessage({type:'modelsNow'});};}
function renderCode(){let h='<div class="bar"><button class="b p" id="cSnap">VS Code 설정 전체 가져오기</button><button class="b" id="cApplyAll">VM 보관 값 전체를 VS Code 에 적용</button><span class="sub">'+(S.vscodeAt?'마지막 가져오기 '+esc(S.vscodeAt):'아직 가져오지 않음')+' · VS Code 사용자 설정 '+esc(S.vscodeFile)+'</span></div>';
 h+='<div class="bar"><input type="text" id="cNewK" placeholder="새 키 (예: editor.fontSize)" style="max-width:280px"><input type="text" id="cNewV" placeholder="값 JSON (예: 14, true, &quot;utf8&quot;)" style="max-width:320px"><button class="b" id="cAdd">보관에 추가</button><span class="e" id="cNewE"></span></div>';
 h+='<div class="crow h"><div>키</div><div>VS Code 지금 값</div><div>VM 보관 값(JSON, 고친 뒤 적용)</div><div></div></div>';
 S.code.forEach(r=>{const same=JSON.stringify(r.cur)===JSON.stringify(r.kept);
  h+='<div class="crow" data-k="'+esc(r.key)+'"><div class="k">'+esc(r.key)+(r.kept===undefined?'':same?'<span class="tag">같음</span>':'<span class="tag diff">다름</span>')+'</div>'
   +'<div class="cur">'+(r.secret?'(비밀 값, 표시 안 함)':r.cur===undefined?'(없음)':esc(js(r.cur)))+'</div>'
   +'<div>'+(r.secret?'<span class="sub">VM 에서 관리하지 않음</span>':'<textarea data-kv="'+esc(r.key)+'" rows="'+Math.min(6,Math.max(1,js(r.kept).split('\\n').length))+'" placeholder="보관 안 함">'+esc(js(r.kept))+'</textarea><div class="e" data-ke="'+esc(r.key)+'"></div>')+'</div>'
   +'<div class="acts">'+(r.secret?'':'<button class="b" data-take="'+esc(r.key)+'"'+(r.cur===undefined?' disabled':'')+'>가져오기</button><button class="b p" data-apply="'+esc(r.key)+'">적용</button><button class="b" data-drop="'+esc(r.key)+'"'+(r.kept===undefined?' disabled':'')+'>빼기</button>')+'</div></div>';});
 $('p-code').innerHTML=h;
 $('cSnap').onclick=()=>vscode.postMessage({type:'vsSnap'});$('cApplyAll').onclick=()=>vscode.postMessage({type:'vsApply',keys:[]});
 $('cAdd').onclick=()=>{const k=$('cNewK').value.trim();let v;try{v=JSON.parse($('cNewV').value);}catch(e){$('cNewE').textContent='값 JSON 형식 오류';return;}if(!k){$('cNewE').textContent='키를 적어 주세요';return;}vscode.postMessage({type:'vsKeep',key:k,value:v});};
 document.querySelectorAll('[data-take]').forEach(b=>b.onclick=()=>{const r=S.code.find(x=>x.key===b.dataset.take);vscode.postMessage({type:'vsKeep',key:r.key,value:r.cur});});
 document.querySelectorAll('[data-drop]').forEach(b=>b.onclick=()=>vscode.postMessage({type:'vsKeep',key:b.dataset.drop,drop:true}));
 document.querySelectorAll('[data-apply]').forEach(b=>b.onclick=()=>{const k=b.dataset.apply;const ta=document.querySelector('textarea[data-kv="'+CSS.escape(k)+'"]');const e=document.querySelector('[data-ke="'+CSS.escape(k)+'"]');
  if(!ta.value.trim()){e.textContent='보관 값이 없습니다(가져오기 또는 값 입력)';return;}let v;try{v=JSON.parse(ta.value);}catch(x){e.textContent='JSON 형식 오류: '+x.message;return;}vscode.postMessage({type:'vsKeepApply',key:k,value:v});});}
function render(){$('sub').innerHTML='VM 사용자 설정 '+esc(S.file)+(S.migratedAt?' · VS Code 에서 옮긴 설정 '+S.migrated.length+'개('+esc(S.migratedAt.slice(0,16).replace('T',' '))+')':'')+' · VS Code 설정 화면의 vibeManager 항목은 쓰지 않음';renderEnv();renderVm();renderCode();}
$('mclose').onclick=()=>vscode.postMessage({type:'close'});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented)vscode.postMessage({type:'close'});});
window.addEventListener('message',ev=>{const m=ev.data||{};
 if(m.type==='state'){const y=window.scrollY;S=m;render();window.scrollTo(0,y);}
 else if(m.type==='ftab'){openFileTab(m);}
 else if(m.type==='cpModels'){cpState={models:m.models||[],err:m.err||''};if($('cpInfo')){$('cpInfo').innerHTML=cpInfoHtml();document.querySelectorAll('[data-cpm]').forEach(b=>b.onclick=()=>vscode.postMessage({type:'set',key:'copilotModel',value:b.dataset.cpm}));}}
 else if(m.type==='connRes'){connRes[m.g]={ok:m.ok,msg:m.msg};if(m.ok&&m.saved)delete connDraft[m.g];renderEnv();}
 else if(m.type==='envRes'){envRes[m.i]={ok:m.ok,msg:m.msg};renderEnv();}
 else if(m.type==='setRes'){const e=$('e_'+m.key);if(e){e.className=m.err?'e':'ok';e.textContent=m.err||'저장함';}}
 else if(m.type==='vsRes'){const e=m.key?document.querySelector('[data-ke="'+CSS.escape(m.key)+'"]'):$('cNewE');if(e){e.className=m.err?'e':'ok';e.textContent=m.err||m.msg||'';}else if(m.msg){$('cNewE').className=m.err?'e':'ok';$('cNewE').textContent=m.err||m.msg;}}});
vscode.postMessage({type:'ready'});</script></body></html>`;
}

// 2026-12-07 사용자 지시 'VM 설정에서의 파일 열기 시에는 이 TABPAGE 단에서 신규 TABPAGE 추가해서 파일 열어주면 됩니다':
//   설정 화면 탭 줄에 파일 탭을 더해 보여줌(VMU, VMA 는 띄우지 않음). 보기 = tabview(VMU 탭과 같은 md, csv, 코드 줄번호, 폴더 목록).
//   .env 류 파일은 비밀번호, 토큰 줄 값을 •••••• 로 가려서 화면으로 보냄(비밀 값을 웹뷰에 넣지 않음). 바이너리 = OS 기본 프로그램, 이미지 = VS Code 기본 열기
const SECRET_FILE_RE = /(^|[\\/])\.env[^\\/]*$/i;
const SECRET_KEY_RE = /^(\s*[A-Za-z0-9_.-]*(PASS|PWD|SECRET|TOKEN|API_?KEY|PRIVATE)[A-Za-z0-9_.-]*\s*=\s*)(.+)$/i;
function maskSecrets(text) { let n = 0; const out = String(text || '').split(/\r?\n/).map(l => { const m = l.match(SECRET_KEY_RE); if (m && m[3].trim()) { n++; return m[1] + '••••••'; } return l; }).join('\n'); return { text: out, n }; }
function fileTab(file, line) {
  const fs = require('fs'); const path = require('path'); const tv = require('./tabview');
  const f = path.normalize(String(file || '')); if (!f || !fs.existsSync(f)) return { err: `파일 없음: ${f || '(빈 경로)'}` };
  const kind = tv.kindOf(f); if (kind === 'binary' || kind === 'image') return { external: true, kind, file: f };
  let root = ''; try { root = api && api.paths ? api.paths().root : ''; } catch { /* 상대 경로 표시만 */ }
  const t = tv.buildTab(f, { root, line: line || 0 }); let masked = 0;
  if (kind !== 'folder' && SECRET_FILE_RE.test(f) && t.text != null) { const r = maskSecrets(t.text); masked = r.n; t.html = tv.codeView(r.text, 'env', line || 0); }
  const meta = t.size != null ? `${t.size < 1024 ? t.size + ' B' : (t.size / 1024).toFixed(1) + ' KB'} · ${String(t.mtime || '').slice(0, 16).replace('T', ' ')}` : '';
  return { type: 'ftab', key: t.key, title: t.title, path: f, html: t.html || '', meta, line: line || 0, masked, canEditor: !!t.canEditor };
}
/** 편집기로 열기(파일 탭의 '편집기로 열기' 단추). 폴더 = 탐색기에서 보기 */
async function openFile(file, line) {
  const fs = require('fs'); if (!file || !fs.existsSync(file)) { vscode.window.showWarningMessage(`파일 없음: ${file || '(빈 경로)'}`); return false; }
  global.__vmLastFileOpen = { from: 'settings.file', file: String(file), ms: Date.now() }; // 개선안 20261214005031_SELF: 2초 안에 뜬 VMU 창의 vmu.open from
  const uri = vscode.Uri.file(file);
  if (fs.statSync(file).isDirectory()) { await vscode.commands.executeCommand('revealFileInOS', uri); return true; }
  try { const doc = await vscode.workspace.openTextDocument(uri); const ed = await vscode.window.showTextDocument(doc, { preview: false, viewColumn: vscode.ViewColumn.Active }); if (line > 0 && ed && vscode.Position) { const pos = new vscode.Position(line - 1, 0); ed.selection = new vscode.Selection(pos, pos); ed.revealRange(new vscode.Range(pos, pos)); } }
  catch { await vscode.commands.executeCommand('vscode.open', uri); } // 글이 아닌 파일 = VS Code 기본 열기
  return true;
}
/** 탐색기로 열기(파일 탭의 '탐색기' 단추). 파일이 없으면 '파일 없음' 경고 */
async function revealFile(file) {
  const fs = require('fs'); if (!file || !fs.existsSync(file)) { vscode.window.showWarningMessage(`파일 없음: ${file || '(빈 경로)'}`); return false; }
  await vscode.commands.executeCommand('revealFileInOS', vscode.Uri.file(file)); return true;
}
async function onMsg(m) {
  if (m.type === 'close') { if (panel) panel.dispose(); return; } // 모달 닫기(✕, Esc)
  const post = x => { try { if (panel) panel.webview.postMessage(x); } catch { /* 닫힌 창 */ } };
  if (!m) return;
  if (m.type === 'ready') { post(state()); return; }
  if (m.type === 'envSet' && api) {
    const env = require('./vm-settings-env'); const row = env.rows(api).find(r => r.i === Number(m.i));
    if (!row) { post({ type: 'envRes', i: m.i, ok: false, msg: '항목을 찾지 못함(목록이 바뀜). 화면을 다시 엶' }); post(state()); return; }
    const r = await env.runOption(api, row, String(m.value));
    if (row.kind === 'work-mode' && api.broadcastWorkMode) { try { api.broadcastWorkMode(api.paths()); } catch { /* 표시만 */ } }
    if ((row.key === 'orch.historyAuto' || row.key === 'orch.historyAutoMin') && r.ok) { try { (api.broadcastHistory || require('./workbench').broadcastHistory)(); } catch { /* 표시만 */ } } // 2026-12-17 열린 VMO 이력 탭 체크 상자 맞춤
    const after = env.rows(api).find(x => x.i === row.i) || {}; const last = String(r.out || '').split(/\r?\n/).filter(Boolean).pop() || '';
    post(state()); post({ type: 'envRes', i: row.i, ok: r.ok && after.value === m.value, msg: r.ok ? (after.value === m.value ? `${m.value} 로 바꿈${last ? ` · ${last}` : ''}` : `실행은 끝났으나 값이 ${after.value || '(없음)'} 임 · ${last}`) : `실패(exit ${r.code}) · ${last}` });
    return;
  }
  // 2026-12-07 사용자 지시: 설정 화면 파일 열기 = VMU 안 띄우고 설정 화면 탭 줄에 새 파일 탭
  if (m.type === 'envOpen') {
    global.__vmLastFileOpen = { from: 'settings.file', file: String(m.file || ''), ms: Date.now() }; // 개선안 20261214005031_SELF
    const t = fileTab(m.file, Number(m.line) || 0);
    if (t.err) { vscode.window.showWarningMessage(t.err); return; }
    if (t.external) { if (t.kind === 'image') await vscode.commands.executeCommand('vscode.open', vscode.Uri.file(t.file)); else await vscode.env.openExternal(vscode.Uri.file(t.file)); return; }
    post(t); return;
  }
  // 2026-12-07 연결, 계정 저장(DB = .env.asis, Git = vibe/project.json). 값은 기록에 남기지 않고 바뀐 키 이름만 남김
  if (m.type === 'connSave' && api) {
    const cn = require('./vm-settings-conn'); const g = String(m.g || ''); const mm = g.match(/^(db|git):([A-Za-z0-9_-]{1,40})$/);
    if (!mm) { post({ type: 'connRes', g, ok: false, msg: '알 수 없는 묶음' }); return; }
    let r; try { r = mm[1] === 'db' ? cn.writeDb(api.paths(), mm[2], m.values || {}) : cn.writeGit(api.paths(), mm[2], m.values || {}); } catch (e) { r = { err: String(e && e.message || e) }; }
    if (!r.err && r.changed && r.changed.length && api.record) { try { api.record('settings', `설정 화면 연결, 계정 ${g} 저장: ${r.changed.join(', ')}`); } catch { /* 기록만 */ } }
    post(state()); post({ type: 'connRes', g, ok: !r.err, saved: !r.err, msg: r.err ? `저장 안 함: ${r.err}` : (r.changed && r.changed.length ? `저장함(${r.changed.length}개: ${r.changed.join(', ')})${r.backup ? ` · 그날 첫 사본 ${require('path').basename(r.backup)}` : ''}` : '바뀐 값 없음') });
    return;
  }
  if (m.type === 'connProbe' && api) {
    const r = await require('./vm-settings-conn').probe(api, m.id);
    post({ type: 'connRes', g: 'db:' + m.id, ok: r.ok, msg: `${r.ok ? '연결 확인' : `연결 실패(exit ${r.code})`} · ${r.line}` }); return;
  }
  if (m.type === 'cpModels') { const cl = require('./copilot-lm'); try { post({ type: 'cpModels', models: await cl.listModels(vscode) }); } catch (e) { post({ type: 'cpModels', models: [], err: cl.errText(e) }); } return; } // 2026-12-07 Copilot 모델 목록
  if (m.type === 'envEdit') { await openFile(m.file, Number(m.line) || 0); return; }
  // 2026-12-10 사용자 지시 R585: 파일 탭 상단 '탐색기' 단추 = 그 파일 위치를 탐색기로 엶
  if (m.type === 'envReveal') { await revealFile(m.file); return; }
  if (m.type === 'set') { const err = vs.set(m.key, m.reset ? undefined : m.value); post({ type: 'setRes', key: m.key, err }); if (!err) post(state()); if (!err) setTimeout(() => post({ type: 'setRes', key: m.key, err: '' }), 50); return; }
  if (m.type === 'modelsNow') { const r = await require('./model-list').refreshDaily({ force: true }); post(state()); post({ type: 'setRes', key: 'modelList', err: r.ok ? '' : `다시 모으기 실패(종전 목록 유지): ${r.why}` }); return; }
  if (m.type === 'vsSnap') { const n = vs.vscodeSnapshot(vscode); post(state()); post({ type: 'vsRes', msg: `VS Code 설정 ${n}개를 VM 에 보관함` }); return; }
  if (m.type === 'vsKeep') { const err = vs.vscodeKeep(m.key, m.drop ? undefined : m.value); post(state()); post({ type: 'vsRes', key: m.drop ? '' : m.key, err, msg: err ? '' : (m.drop ? `${m.key} 보관에서 뺌` : '보관함') }); return; }
  if (m.type === 'vsKeepApply' || m.type === 'vsApply') {
    if (m.type === 'vsKeepApply') { const err = vs.vscodeKeep(m.key, m.value); if (err) { post({ type: 'vsRes', key: m.key, err }); return; } }
    const r = await vs.vscodeApply(vscode, m.type === 'vsKeepApply' ? [m.key] : (m.keys || []));
    post(state());
    post({ type: 'vsRes', key: m.type === 'vsKeepApply' ? m.key : '', err: r.fail.length ? r.fail.map(x => `${x[0]}: ${x[1]}`).join(' / ') : '', msg: `VS Code 에 적용 ${r.ok.length}개` });
  }
}

function open(context, a) {
  if (a) api = a;
  if (panel) { panel.reveal(); try { panel.webview.postMessage(state()); } catch { /* 다시 그림 */ } return panel; }
  panel = vscode.window.createWebviewPanel('vibeManager.settings', '설정', // 2026-12-07 사용자 '상단의 VM설정은 설정으로 명칭 변경'(안쪽 탭 'VM 설정'과 겹침)
    vscode.ViewColumn.Active, { enableScripts: true, retainContextWhenHidden: true });
  panel.webview.html = require('./tiptheme').inject(html());
  // 2026-12-07 사용자 'TABPAGE 형식이 아닌 MODAL POPUP 형식': 편집기 탭 대신 별도 창(VS Code 보조 창)으로 띄움. 이 명령이 없는 VS Code 면 탭으로 남음
  // 2026-12-07 사용자 'TABPAGE 는 없으면 좋겠습니다': 옮긴 별도 창을 간단 모드(compact)로. VS Code 1.149 간단 모드 = 그 창만 탭 줄 숨김(showTabs none), 상태 표시줄 숨김. 주 창은 그대로
  try {
    Promise.resolve(vscode.commands.executeCommand('workbench.action.moveEditorToNewWindow'))
      .then(() => new Promise(r => setTimeout(r, 300))).then(() => vscode.commands.executeCommand('workbench.action.enableCompactAuxiliaryWindow')).catch(() => { });
  } catch { /* 탭으로 남음 */ }
  panel.webview.onDidReceiveMessage(m => onMsg(m).catch(e => { try { panel.webview.postMessage({ type: 'vsRes', err: String(e && e.message || e) }); } catch { /* 닫힘 */ } }));
  const sub = vs.onChange(() => { try { if (panel) panel.webview.postMessage(state()); } catch { /* 닫힘 */ } });
  panel.onDidDispose(() => { panel = null; sub.dispose(); });
  return panel;
}
module.exports = { open, html, state, onMsg, fileTab, maskSecrets, _esc: esc };

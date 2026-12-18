// 2026-11-19 VMO P2: VMO 창 화면(webview HTML). 실행기는 workbench.js 의 WB(orch=true)를 그대로 쓴다.
//   탭: 상황판(서버·실행 중 체인·대기·잠금·부하) · BE Log · FE Log · 기능(Server · Git · 환경설정 버튼 + Task Log)
//   받는 메시지: out · outBulk · server · serverState · board · commonMenu · workMode · orchTab · showTab · chat(meta) · busy
//   보내는 메시지: orch:ready · orch:quick{label} · stop
'use strict';

const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function html(p, opts) {
  const ko = !p || p.language !== 'en';
  const T = (k, e) => (ko ? k : e);
  const first = /^(belog|felog|log|task|board|inc|agent|prop|self|hist|dict|role|fix)$/.test(String((opts && opts.tab) || '')) ? opts.tab : 'board';
  // 2026-11-23 VM 사이드바 제목 줄 아이콘 8개(package.json view/title navigation@0~5, media/tb-*.svg 와 같은 그림, 같은 순서). 누르면 같은 VM 명령 실행
  const VMI = [
    // 2026-12-03 사용자 지시: 메뉴 순서 VMO, VMW, VMU, VMA. 나머지는 VMA 뒤에 종전 순서
    ['vibeManager.openOrchestra', 'VMO - VibeManagerOrchestra(현재 창)', 'VMO - VibeManagerOrchestra (this window)', '<circle cx="12" cy="12" r="8.6"/><path d="M6.8 12.2h2.4l1.6-3.4 2.2 6.6 1.5-3.2h2.7"/>'],
    ['vibeManager.openJobs', 'VMW - VibeManagerWork 열기(업무 1개를 화면 여러 개에 실행)', 'Open VMW - VibeManagerWork', '<path d="M4.2 6.8l1.5 1.5 2.5-2.7M11.5 7h8.3M4.2 12.3l1.5 1.5 2.5-2.7M11.5 12.5h8.3M4.6 18h3.2M11.5 18h8.3"/>'],
    ['vibeManager.openWorkbench', 'VMU - VibeManagerUI 열기', 'Open VMU - VibeManagerUI', '<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M3 9h18M6.5 6.8h.3M9.5 6.8h.3"/>'],
    // 2026-12-03 사용자 지시: VMA(화면 ID 없이 BATCH JOB, VM 작업을 하는 Workbench 창). ORBIT 메뉴 궤도도 이 목록을 읽어 같이 나옴
    ['vibeManager.openWorkbenchFree', 'VMA - VibeManagerAgent 열기(화면 ID 없이 BATCH JOB, VM 작업)', 'Open VMA - VibeManagerAgent', '<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M7 10l2.5 2-2.5 2M12 14.5h4.5"/><path d="M17.5 7.2l.5 1.1 1.1.5-1.1.5-.5 1.1-.5-1.1-1.1-.5 1.1-.5z"/>'],
    ['vibeManager.openFlow', 'FLOW 진척 보기', 'Open FLOW', '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="12" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M8.5 6H12a3.5 3.5 0 0 1 3.5 3.5M8.5 18H12a3.5 3.5 0 0 0 3.5-3.5"/>'],
    ['vibeManager.qRestart', 'BE & FE Finish & Start(재기동)', 'BE & FE Finish & Start', '<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M9 20.5h6M12 16.5v4"/>'],
    ['vibeManager.qSourceSync', 'Source Download & Merge(공통소스 반영)', 'Source Download & Merge', '<path d="M7 18.5a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 10.5a4 4 0 0 1-.5 8z"/><path d="M12 11.5v5M9.8 14.3l2.2 2.2 2.2-2.2"/>'],
    ['vibeManager.qFullChain', 'ID 하나로 전체 실행', 'Run full chain by ID', '<path d="M12 3c3 2 4.5 5 4.5 8.5V16h-9v-4.5C7.5 8 9 5 12 3z"/><path d="M7.5 13L5 16v3l2.5-1.5M16.5 13l2.5 3v3l-2.5-1.5M10 19.5l2 2 2-2"/><circle cx="12" cy="10" r="1.5"/>'],
    ['vibeManager.qCheckList', 'CheckList 실행', 'Run CheckList', '<rect x="5" y="4.5" width="14" height="16.5" rx="2"/><path d="M9 4.5v-1a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1M8.5 12.5l2.3 2.3 4.2-4.6"/>'],
  ];
  // 2026-11-23 아이콘 1개(VM 메뉴)만 표시, 누르면 아래로 8개 목록 펼침(아이콘 + 기능명)
  const svgI = (d, w) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const vmIcons = VMI.map(x => `<button class="vmit${x[0] === 'vibeManager.openOrchestra' ? ' cur' : ''}" role="menuitem" data-c="${x[0]}" data-en="${esc(x[2])}">${svgI(x[3], 15)}<span>${esc(T(x[1], x[2]))}</span></button>`).join('');
  return `<!DOCTYPE html><html lang="${ko ? 'ko' : 'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
:root{--b:var(--vscode-panel-border,rgba(128,128,128,.35));--mut:var(--vscode-descriptionForeground);--warn:var(--vscode-editorWarning-foreground,#d29922);--bad:var(--vscode-errorForeground,#f85149)}
*{box-sizing:border-box}
body{margin:0;padding:0;font-family:var(--vscode-font-family);font-size:12px;color:var(--vscode-foreground);background:var(--vscode-editor-background);height:100vh;display:flex;flex-direction:column}
.top{display:flex;align-items:center;gap:6px;padding:6px 10px;border-bottom:1px solid var(--b);flex-wrap:nowrap}
.top h1{font-size:13px;margin:0 8px 0 0;font-weight:700}
.tab{background:transparent;color:var(--vscode-foreground);border:1px solid transparent;border-radius:4px;padding:4px 10px;cursor:pointer;opacity:.7;font-size:12px;display:flex;gap:6px;align-items:center}
.tab.on{opacity:1;font-weight:700;border-color:var(--b);background:var(--vscode-list-activeSelectionBackground,rgba(128,128,128,.18));color:var(--vscode-list-activeSelectionForeground,inherit)}
.tab .nb{font-size:9px;background:var(--vscode-badge-background);color:var(--vscode-badge-foreground);border-radius:6px;padding:0 4px}
.sp{flex:1}
.chip{display:inline-flex;align-items:center;gap:5px;border:1px solid var(--b);border-radius:10px;padding:2px 8px;font-size:11px;white-space:nowrap}
.dot{width:8px;height:8px;border-radius:50%;background:var(--mut);display:inline-block}
.dot.up{background:var(--ok)}.dot.listen{background:var(--warn)}.dot.down{background:var(--mut)}
.pane{flex:1;min-height:0;display:none;overflow:auto}
/* 2026-12-08 보완 탭(사건, 개선안, 자가진단 묶음): 하위 탭 줄은 보완 탭일 때만, ORBIT 모드에서는 숨김 */
.subtabs{display:none;gap:4px;padding:4px 10px 2px;flex:none}body.fixg .subtabs{display:flex}body.jv .subtabs{display:none!important}
.pane.on{display:block}
.log{font-family:var(--vscode-editor-font-family,monospace);font-size:11.5px;white-space:pre-wrap;word-break:break-all;padding:8px 10px;line-height:1.45}
.log>*{zoom:var(--cz,1)} /* 2026-12-14 R408: Ctrl+휠 배율(webview-kit.js kitZoom) */
.cztip{position:fixed;top:56px;left:50%;transform:translateX(-50%);z-index:50;padding:2px 10px;border-radius:10px;font-size:11px;background:var(--vscode-editorWidget-background,#252526);color:var(--vscode-foreground);border:1px solid rgba(128,128,128,.35);box-shadow:0 2px 8px rgba(0,0,0,.3);pointer-events:none}.cztip[hidden]{display:none}
.log .ok{color:var(--ok)}.log .bad{color:var(--bad)}.log .warn{color:var(--warn)}.log .cmd{opacity:.75;font-weight:700}
/* R567 VMO 대화 사용자 프롬프트 = 3줄까지, 넘치면 Show more, Show less(workbench.js .ccu 와 같은 값) */
.log .agu{display:block;margin:6px 0 2px}
.log .agu .ccut{display:block;max-height:calc(1.45em * 3);overflow:hidden}
.log .agu.clip3 .ccut{-webkit-mask-image:linear-gradient(to bottom,#000 calc(1.45em * 2.2),transparent calc(1.45em * 3));mask-image:linear-gradient(to bottom,#000 calc(1.45em * 2.2),transparent calc(1.45em * 3))}
.log .agu.open .ccut{max-height:none;-webkit-mask-image:none;mask-image:none}
.log .agu .ccux{display:block;background:none;border:none;color:var(--vscode-textLink-foreground);cursor:pointer;font-size:11px;padding:2px 0 0;font-weight:400}
.logbar{position:sticky;top:0;display:flex;gap:6px;justify-content:flex-end;padding:4px 10px;background:var(--vscode-editor-background);border-bottom:1px solid var(--b);z-index:1}
button.sec{background:var(--vscode-button-secondaryBackground);color:var(--vscode-button-secondaryForeground);border:none;border-radius:3px;padding:3px 9px;cursor:pointer;font-size:11px}
button.sec:hover{background:var(--vscode-button-secondaryHoverBackground)}
.wrap{padding:10px 12px;display:flex;flex-direction:column;gap:12px}
.sect h2{font-size:12px;margin:0 0 6px;font-weight:700;display:flex;gap:8px;align-items:baseline}
.sect h2 small{font-weight:400;color:var(--mut)}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}
.card{border:1px solid var(--b);border-radius:6px;padding:8px 10px;display:flex;flex-direction:column;gap:3px}
.card b{font-size:12px}.card .s{color:var(--mut);font-size:11px}
table{border-collapse:collapse;width:100%}
th,td{text-align:left;padding:4px 8px;border-bottom:1px solid var(--b);font-size:11.5px;vertical-align:top}
th{color:var(--mut);font-weight:600;white-space:nowrap}
td.n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.empty{color:var(--mut);padding:4px 2px}
.actor{border:1px solid var(--b);border-radius:8px;padding:0 6px;font-size:10.5px;white-space:nowrap}
.actor.claude{border-color:var(--vscode-charts-purple,#a371f7);color:var(--vscode-charts-purple,#a371f7)}
.grp{border:1px solid var(--b);border-radius:6px;padding:8px 10px}
.grp h3{font-size:12px;margin:0 0 6px}
.btns{display:flex;flex-wrap:wrap;gap:6px}
.btns button{background:var(--vscode-button-secondaryBackground);color:var(--vscode-button-secondaryForeground);border:none;border-radius:4px;padding:5px 10px;cursor:pointer;font-size:12px}
.btns button:hover{background:var(--vscode-button-secondaryHoverBackground)}
.split{display:flex;flex-direction:column;height:100%}
.split .menu{padding:10px 12px;display:flex;flex-direction:column;gap:8px;border-bottom:1px solid var(--b);max-height:46%;overflow:auto}
.split .log{flex:1;overflow:auto}
.notice{display:flex;flex-direction:column;gap:2px;max-height:120px;overflow:auto;font-size:11.5px}
.notice div{white-space:pre-wrap}
@media (max-width:520px){.cards{grid-template-columns:1fr}}
/* ── 2026-11-19 디자인: 반투명(유리) 대시보드 · 기능 전체 영역 ── */
/* 2026-11-26 개선안 20261126164322_SELF: :root 변수, body 배경, .glass = webview-kit.js glassCss */
${require('./webview-kit').glassCss(false)}
.top{gap:4px;padding:8px 12px;border-bottom:1px solid var(--gb);background:var(--g1);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
.top h1{font-size:13px;letter-spacing:.3px;margin-right:10px}
.tab{border-radius:8px;padding:5px 11px;opacity:.72;transition:background .15s,opacity .15s}
.tab:hover{opacity:1;background:var(--g2)}
.tab.on{background:var(--g2);border-color:var(--gb);color:inherit;box-shadow:inset 0 -2px 0 var(--acc)}
.chip{border-color:var(--gb);background:var(--g1)}
.pane.on{display:flex;flex-direction:column}
.pane>.wrap,.pane>.dash,.pane>.split{flex:1;min-height:0}
.pane>.log{flex:1}
.split{height:auto}
.logbar{background:var(--g1);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border-bottom:1px solid var(--gb)}
button.sec{border-radius:6px;background:var(--g2);color:inherit;border:1px solid var(--gb)}
button.sec:hover{background:color-mix(in srgb,var(--fg) 16%,transparent)}
.grp{border-color:var(--gb);background:var(--g1);border-radius:12px}
/* 상황판 */
.dash{padding:14px;display:flex;flex-direction:column;gap:14px;overflow:auto}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}
.kc{display:contents}
.kpi{position:relative;padding:12px 14px;border-radius:14px;background:var(--g1);border:1px solid var(--gb);-webkit-backdrop-filter:blur(14px) saturate(140%);backdrop-filter:blur(14px) saturate(140%);box-shadow:0 6px 22px rgba(0,0,0,.16);display:flex;flex-direction:column;gap:4px;min-height:86px;overflow:hidden}
.kpi::before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--kc,var(--gb))}
.kpi .kl{font-size:11px;color:var(--mut);display:flex;align-items:center;gap:6px;white-space:nowrap}
.kpi .kv{font-size:24px;font-weight:700;line-height:1.1;font-variant-numeric:tabular-nums;white-space:nowrap}
.kpi .kv small{font-size:12px;font-weight:500;color:var(--mut);margin-left:4px}
.kpi .ks{font-size:11px;color:var(--mut);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.kpi.up{--kc:var(--ok)}.kpi.listen,.kpi.warn{--kc:var(--warn)}.kpi.bad{--kc:var(--bad)}.kpi.on{--kc:var(--acc)}
.kpi .dot{width:9px;height:9px}
.kpi.up .dot{box-shadow:0 0 0 3px color-mix(in srgb,var(--ok) 22%,transparent)}
.dgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;align-items:start}
.panel{padding:12px 14px;min-width:0}
.panel.wide{grid-column:1/-1}
.panel h2{font-size:12px;margin:0 0 8px;font-weight:700;display:flex;gap:8px;align-items:baseline;letter-spacing:.2px}
.panel h2 small{font-weight:400;color:var(--mut)}
.pbody{overflow:auto;max-height:300px}
.panel table th{position:sticky;top:0;background:transparent}
.panel th,.panel td{border-bottom-color:var(--gb)}
.panel tr:last-child td{border-bottom:none}
.gauges{display:flex;flex-direction:column;gap:12px;overflow:visible;max-height:none}
.gz .gh{display:flex;align-items:baseline;gap:8px}
.gz .gh b{font-size:12px}.gz .gh .gv{font-size:15px;font-weight:700;font-variant-numeric:tabular-nums}.gz .gh .gs{color:var(--mut);font-size:11px;margin-left:auto;white-space:nowrap}
.gz .bar{position:relative;height:8px;border-radius:5px;background:var(--g2);margin-top:6px}
.gz .bar i{position:absolute;left:0;top:0;bottom:0;border-radius:5px;background:var(--ok);min-width:2px;transition:width .4s}
.gz.warn .bar i{background:var(--warn)}.gz.bad .bar i{background:var(--bad)}.gz.na .bar i{background:var(--mut);opacity:.4}
.gz .bar u{position:absolute;top:-3px;bottom:-3px;width:2px;background:var(--fg);opacity:.55;border-radius:1px}
.notice{max-height:220px}
.notice div{padding:3px 0;border-bottom:1px dashed var(--gb)}
.notice div:last-child{border-bottom:none}
/* 기능 */
.clog{min-height:0;display:flex;flex-direction:column;overflow:hidden}
.clhead{display:flex;align-items:baseline;gap:8px;padding:10px 14px;border-bottom:1px solid var(--gb)}
.clhead small{color:var(--mut)}
.clog .log{flex:1;min-height:0;overflow:auto}
@media (max-width:820px){.dgrid{grid-template-columns:1fr}}
/* 기능: 평소 기능 타일이 전체 영역 · 출력이 생기면 Task Log 가 오른쪽에 나타난다 */
/* Log 탭: 하위 탭 2개(BE · FE) + 아이콘 도구 */
.pane>.logwrap{flex:1;min-height:0;margin:14px;display:flex;flex-direction:column;overflow:hidden}
.lsub{display:flex;align-items:center;gap:6px;padding:8px 10px;border-bottom:1px solid var(--gb)}.ls.lgoff .dot,.ls.lgoff .lss{display:none}.lgsw{display:inline-flex;border:1px solid var(--b);border-radius:999px;overflow:hidden;margin-left:6px}.lgb{font:inherit;font-size:11px;padding:2px 10px;border:0;background:transparent;color:var(--mut);cursor:pointer;display:inline-flex;align-items:center;gap:5px}.lgb:before{content:'';width:7px;height:7px;border-radius:50%;background:rgba(128,128,128,.55)}.lgb.on{color:inherit;background:color-mix(in srgb,var(--ok) 14%,transparent)}.lgb.on:before{background:var(--ok)}.lgb+.lgb{border-left:1px solid var(--b)}
.lst{display:flex;gap:4px}
.ls{display:flex;align-items:center;gap:7px;background:transparent;color:inherit;border:1px solid transparent;border-radius:8px;padding:5px 12px;font-family:inherit;font-size:12px;cursor:pointer;opacity:.72}
.ls:hover{opacity:1;background:var(--g2)}
.ls.on{opacity:1;font-weight:700;background:var(--g2);border-color:var(--gb);box-shadow:inset 0 -2px 0 var(--acc)}
.ls .lss{font-weight:400;color:var(--mut);font-size:11px}
.ls .nb{font-size:9px;color:var(--acc)}
.lbody{flex:1;min-height:0;overflow:auto}
/* 2026-11-25 R94: Log 탭 세로 3단(BE · FE · Task) + 분할 막대(workbench.js .lsplit 방식) */
.lsubt{font-size:12px}.lsubh{color:var(--mut);font-size:11px}
.lstack{flex:1;min-height:0;display:flex;flex-direction:column}
.lsec{flex:1 1 0px;min-height:48px;display:flex;flex-direction:column;overflow:hidden}
.lh{display:flex;align-items:center;gap:7px;padding:2px 8px 2px 12px;font-size:12px;font-weight:700;border-bottom:1px solid var(--gb)}
.lh .lss{font-weight:400;color:var(--mut);font-size:11px}.lh .nb{font-size:9px;color:var(--acc)}.lh .ib{width:24px;height:24px}
.lh.lgoff .dot,.lh.lgoff .lss{display:none}
.lsplit{flex:none;height:7px;margin:1px 0;cursor:row-resize;position:relative;touch-action:none}
.lsplit::after{content:"";position:absolute;left:0;right:0;top:3px;height:1px;background:var(--gb);transition:background .12s,height .12s,top .12s}
.lsplit:hover::after,.lsplit.drag::after{top:2px;height:3px;background:var(--vscode-sash-hoverBorder,var(--vscode-focusBorder,var(--acc)))}
.ib{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border-radius:8px;border:1px solid transparent;background:transparent;color:inherit;cursor:pointer;opacity:.8}
.ib:hover{opacity:1;background:var(--g2);border-color:var(--gb)}
.ib:focus-visible{outline:2px solid var(--vscode-focusBorder,var(--acc));outline-offset:1px}
.ib:disabled{opacity:.3;cursor:default}
.ib[data-act="start"]{color:var(--ok)}.ib[data-act="stop"],.ib#stop,.ib#agStop{color:var(--bad)}
.isep{width:1px;height:18px;background:var(--gb);margin:0 3px}
.clhead{align-items:center}
@media (prefers-reduced-motion:reduce){.tab,.gz .bar i{transition:none}}
/* 2026-11-19 사용자: 기능 탭 아래에 Task Log 이름과 영역을 항상 표시 — 위 = 기능 타일(그룹 가로 배치) · 아래 = Task Log(남는 높이 전부) */
.clhead b{font-size:12.5px;letter-spacing:.3px}
.clog .log:empty::before{content:attr(data-empty);color:var(--mut)}
/* 2026-11-19 에이전트 탭: 위 Console · 아래 프롬프트 창(Workbench 프롬프트 창과 같은 테두리 · 그림자 · 대기열) */
.pane>.agwrap{flex:1;min-height:0;display:flex;flex-direction:column;gap:10px;padding:14px}
.agcon{flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden}
.agcon .log{flex:1;min-height:0;overflow:auto}
.agcon .log:empty::before{content:attr(data-empty);color:var(--mut)}
/* 개선안 20261210001446_SELF(규칙 R461): 응답 대기 이중 진자. 크기, 선 굵기, 원, 가운데 흰색, 아이콘 색 = webview-kit.js dpCss(workbench.js 진행 줄과 같은 1벌, 개선안 20261217100309_SELF) */
.agdp{--vm:#D77A56}body.vscode-light .agdp,body.vscode-high-contrast-light .agdp{--vm:#C55F3D}
.vmpend{display:inline-block;margin:4px 0 4px 18px;padding:2px 8px;font-size:11px;border:1px dashed var(--vscode-input-border,rgba(128,128,128,.5));border-radius:10px;opacity:.85}
${require('./webview-kit').dpCss(['.agdp'])}
.agprompt{flex:none}
.pbox{--mc:var(--vscode-descriptionForeground,#9d9d9d);--mb:var(--vscode-input-border,var(--b));--mf:var(--vscode-button-background);border:1px solid var(--mb);border-color:color-mix(in srgb,var(--mb) 35%,transparent);border-radius:12px;background:var(--vscode-input-background);padding:8px 10px 6px;transition:border-color .15s ease,box-shadow .15s ease}
.pbox[data-mode=bypassPermissions],.pbox[data-mode=acceptEdits]{--mc:#e8833a;--mb:#e8833a;--mf:#e8833a}
.pbox[data-mode=plan]{--mc:#4a9eff;--mb:#4a9eff;--mf:#4a9eff}
.pbox[data-mode=default]{--mc:#fff;--mb:#fff;--mf:#fff}.vscode-light .pbox[data-mode=default]{--mc:var(--vscode-foreground);--mb:var(--vscode-foreground);--mf:var(--vscode-foreground)}
.pbox:focus-within{border-color:color-mix(in srgb,var(--mb) 75%,transparent);box-shadow:0 0 0 3px color-mix(in srgb,var(--mb) 12%,transparent),0 3px 12px color-mix(in srgb,var(--mb) 22%,transparent)}
.pbox textarea{display:block;width:100%;min-width:0;max-width:100%;box-sizing:border-box;overflow-x:hidden;white-space:pre-wrap;text-wrap-mode:wrap;overflow-wrap:anywhere;word-break:break-word;min-height:44px;max-height:40vh;resize:none;background:transparent;color:var(--vscode-input-foreground);border:0;outline:0;padding:2px 2px 6px;font:13px/1.45 var(--vscode-font-family)}
.pbox textarea.sugg::placeholder{color:#D77A56;opacity:.75}body.vscode-light .pbox textarea.sugg::placeholder{color:#C55F3D} /* R426 권장 글 색 = workbench.js 와 같음 */
body.vscode-dark .pbox textarea.sugg::placeholder,body.vscode-high-contrast:not(.vscode-high-contrast-light) .pbox textarea.sugg::placeholder{color:#bdbdbd;opacity:.6}
.pbar{display:flex;align-items:flex-end;gap:4px;position:relative}
.pbar .pl{display:flex;align-items:center;gap:4px;flex-wrap:wrap;flex:1;min-width:0}
.pbar .pr{display:flex;align-items:center;gap:4px;flex:none;margin-left:auto}
.pchip{font-size:9.2px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pgo{width:28px;height:28px;padding:0;border:0;border-radius:8px;background:var(--mf);color:#1b1b1b;display:inline-flex;align-items:center;justify-content:center;cursor:pointer}
.pgo svg{stroke-width:2.2}.pgo:hover{filter:brightness(1.1)}.pgo:disabled{opacity:.45;cursor:default}
.pbar #agStop{display:none;background:transparent;color:var(--mc);border:1px solid var(--mb)}
.pbox.busy .pbar #agStop{display:inline-flex}
#agq{display:flex;flex-direction:column;gap:3px;margin:5px 0 0}#agq:empty{display:none}
#agq .pqh{font-size:10.5px;color:var(--mut)}
#agq .pqi{display:flex;align-items:center;gap:6px;padding:3px 6px 3px 8px;border:1px solid var(--gb);border-radius:6px;font-size:11.5px;background:var(--g1)}
#agq .pqn{flex:none;color:var(--mut);font-variant-numeric:tabular-nums}
#agq .pqt{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#agq .pqb{flex:none;margin:0;padding:1px 8px;height:20px;border-radius:10px;font-size:10.5px;cursor:pointer;border:1px solid #e8833a;background:transparent;color:#e8833a;font-family:inherit}
#agq .pqb:hover{background:#e8833a;color:var(--vscode-editor-background)}
#agq .pqx{flex:none;margin:0;padding:0 5px;height:20px;border:0;background:transparent;color:var(--mut);cursor:pointer;font-size:12px}#agq .pqx:hover{color:var(--vscode-foreground)}
/* 우측 상단 켜고 끄기 스위치 */
.tgl{display:inline-flex;align-items:center;gap:7px;padding:3px 9px 3px 4px;border-radius:14px;border:1px solid var(--gb);background:var(--g1);color:inherit;font-family:inherit;font-size:11px;font-weight:700;cursor:pointer;letter-spacing:.4px}
.tgl .tk{position:relative;width:30px;height:16px;border-radius:9px;background:color-mix(in srgb,var(--fg) 22%,transparent);transition:background .15s}
.tgl .tk i{position:absolute;top:2px;left:2px;width:12px;height:12px;border-radius:50%;background:var(--vscode-editor-background);box-shadow:0 0 0 1px var(--gb);transition:left .15s}
.tgl[aria-checked=true]{border-color:color-mix(in srgb,var(--ok) 55%,var(--gb))}
.tgl[aria-checked=true] .tk{background:var(--ok)}.tgl[aria-checked=true] .tk i{left:16px}
.tgl[aria-checked=false] .tl{color:var(--mut)}
.tgl:focus-visible{outline:2px solid var(--vscode-focusBorder,var(--acc));outline-offset:1px}
body.vmo-off .kpis,body.vmo-off .dgrid{opacity:.72}
@media (prefers-reduced-motion:reduce){.tgl .tk,.tgl .tk i,.pbox{transition:none}}
/* ── 2026-11-19 자가진단 · 이력 탭 ── */
.scv{font-size:16px;font-weight:700;font-variant-numeric:tabular-nums}
.card.sc-ok .scv{color:var(--ok)}.card.sc-fail .scv{color:var(--bad)}.card.sc-warn .scv{color:var(--warn)}.card.sc-skip .scv,.card.sc-none .scv{color:var(--mut)}
.card.sc-fail{border-color:color-mix(in srgb,var(--bad) 55%,transparent)}
td.lv-f{color:var(--bad)}td.lv-w{color:var(--warn)}
.fl{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:8px 0}
.fl input,.fl select{background:var(--vscode-input-background);color:var(--vscode-input-foreground);border:1px solid var(--vscode-input-border,var(--b));border-radius:4px;padding:3px 6px;font-size:12px;font-family:inherit}
#hsList{max-height:52vh;overflow:auto;border:1px solid var(--b);border-radius:6px}#scLed{max-height:46vh;overflow:auto}
tr.hrow{cursor:pointer}tr.hrow:hover td{background:var(--g1)}tr.hdet td{background:var(--g1);font-size:11.5px}
/* ── 2026-11-19 사용자: 반투명 강화 · 객체 크기 축소(여백·글자·높이 약 15~20% 줄임) ── */
:root{--g1:color-mix(in srgb,var(--fg) 3.5%,transparent);--g2:color-mix(in srgb,var(--fg) 7%,transparent);--gb:color-mix(in srgb,var(--fg) 11%,transparent);--hl:color-mix(in srgb,#fff 7%,transparent);--sh:0 1px 2px rgba(0,0,0,.10),0 8px 24px -10px rgba(0,0,0,.30)}
.vscode-light{--hl:color-mix(in srgb,#fff 55%,transparent);--sh:0 1px 2px rgba(0,0,0,.05),0 8px 22px -12px rgba(0,0,0,.18)}
body{font-size:11.5px;background:radial-gradient(900px 420px at 6% -14%,color-mix(in srgb,var(--acc) 18%,transparent),transparent 64%),radial-gradient(760px 400px at 106% -8%,color-mix(in srgb,var(--acc2) 15%,transparent),transparent 60%),radial-gradient(700px 380px at 50% 118%,color-mix(in srgb,var(--acc) 8%,transparent),transparent 62%),var(--vscode-editor-background);background-attachment:fixed}
.glass,.kpi,.grp,.card,.panel{background:linear-gradient(180deg,color-mix(in srgb,var(--fg) 5%,transparent),var(--g1) 60%);border:1px solid var(--gb);-webkit-backdrop-filter:blur(20px) saturate(160%);backdrop-filter:blur(20px) saturate(160%);box-shadow:inset 0 1px 0 var(--hl),var(--sh)}
.glass{border-radius:10px}
.top{padding:5px 10px;gap:3px;background:color-mix(in srgb,var(--vscode-editor-background) 55%,transparent);-webkit-backdrop-filter:blur(20px) saturate(160%);backdrop-filter:blur(20px) saturate(160%);box-shadow:0 1px 0 var(--gb)}
.top h1{font-size:12px;letter-spacing:.4px}
.tab{padding:3px 9px;font-size:11.5px;border-radius:7px;gap:5px}
.chip{padding:1px 7px;font-size:10.5px;gap:4px}
.dot{width:7px;height:7px}
/* 상황판 */
.dash{padding:10px;gap:10px}
.kpis{grid-template-columns:repeat(auto-fit,minmax(128px,1fr));gap:8px}
.kpi{padding:8px 10px 8px 12px;border-radius:11px;min-height:64px;gap:2px}
.kpi::before{width:2px;top:9px;bottom:9px;border-radius:2px;opacity:.9}
.kpi .kl{font-size:10.5px;gap:5px;letter-spacing:.2px}
.kpi .kv{font-size:19px;letter-spacing:-.2px}
.kpi .kv small{font-size:10.5px}
.kpi .ks{font-size:10.5px}
.kpi .dot{width:7px;height:7px}
.dgrid{gap:8px}
.panel{padding:9px 11px;border-radius:11px}
.panel h2,.sect h2{font-size:11.5px;margin:0 0 6px}
.pbody{max-height:260px}
th,td{padding:3px 7px;font-size:11px}
.gauges{gap:9px}
.gz .gh b{font-size:11.5px}.gz .gh .gv{font-size:13px}.gz .gh .gs{font-size:10.5px}
.gz .bar{height:5px;border-radius:3px;margin-top:4px}.gz .bar i{border-radius:3px}
.gz .bar u{top:-2px;bottom:-2px}
.notice{font-size:11px}
.cards{grid-template-columns:repeat(auto-fill,minmax(176px,1fr));gap:6px}
.card{padding:6px 9px;border-radius:9px;gap:2px}
.card b{font-size:11.5px}.card .s{font-size:10.5px}
.scv{font-size:14px}
/* 기능 · Log · 에이전트 */
.clhead{padding:7px 11px}.clhead b{font-size:11.5px}
.log{font-size:11px;padding:6px 9px}
.pane>.logwrap{margin:10px}
.lsub{padding:5px 8px}
.ls{padding:3px 9px;font-size:11.5px;border-radius:7px}
.ib{width:24px;height:24px;border-radius:7px}
.isep{height:15px}
button.sec{padding:2px 8px;font-size:10.5px;border-radius:5px}
.btns button{padding:4px 9px;font-size:11px;border-radius:6px}
.pane>.agwrap{padding:10px;gap:8px}
.pbox{border-radius:10px;padding:6px 9px 5px;background:color-mix(in srgb,var(--vscode-input-background) 70%,transparent);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px)}
.pbox textarea{min-height:38px;font-size:12px}
.pgo{width:24px;height:24px;border-radius:7px}
.tgl{padding:2px 8px 2px 3px;font-size:10.5px;gap:6px}
.tgl .tk{width:26px;height:14px}.tgl .tk i{width:10px;height:10px}.tgl[aria-checked=true] .tk i{left:14px}
.fl input,.fl select{padding:2px 6px;font-size:11px;border-radius:5px}
#hsList{border-color:var(--gb);border-radius:9px}
@media (prefers-reduced-transparency:reduce){.glass,.kpi,.grp,.card,.panel,.top,.pbox{-webkit-backdrop-filter:none;backdrop-filter:none;background:var(--vscode-editor-background)}}
/* 2026-11-19 사용자: 부하 = 상황판 맨 위 한 줄(작게) */
.lstrip{display:flex;align-items:center;gap:10px;padding:5px 11px;border-radius:10px}
.lstrip .lst-t{font-size:10.5px;font-weight:700;color:var(--mut);letter-spacing:.4px;white-space:nowrap}
.lstrip .lst-g{flex:1;min-width:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
.lstrip .gz{min-width:0}
.lstrip .gz .gh{gap:6px}
.lstrip .gz .gh b{font-size:10.5px;font-weight:600;color:var(--mut)}
.lstrip .gz .gh .gv{font-size:11.5px}
.lstrip .gz .gh .gs{font-size:9.5px;opacity:.75;overflow:hidden;text-overflow:ellipsis;min-width:0}
.lstrip .gz .bar{height:3px;margin-top:3px}
.lstrip .gz .bar u{top:-2px;bottom:-2px;width:1.5px}
@media (max-width:620px){.lstrip{flex-direction:column;align-items:stretch;gap:4px}.lstrip .lst-g{grid-template-columns:1fr;gap:6px}}
/* ── 2026-11-20 상황판 A 관제실 ── */
.adash{gap:12px}
.a-top{display:grid;grid-template-columns:minmax(0,3fr) minmax(260px,1.35fr);gap:10px}
.needtop{flex:none;border:1px solid var(--warn);border-left-width:4px;border-radius:10px;padding:6px 10px;margin-bottom:8px;font-size:12px;display:flex;flex-direction:column;gap:4px;max-height:50vh;overflow-y:auto;scroll-padding-top:24px} /* 2026-12-02 flex:none = .dash(세로 flex, overflow auto) 높이가 모자랄 때 overflow 상자인 이 띠가 먼저 줄어 글자가 잘리던 문제 · 사용자 지시 '들어간 내용만큼 크기 확보' = 상한 96px → 50vh(넘을 때만 스크롤) */
.needtop[hidden]{display:none} /* 2026-12-02 내용 없는 bNeed, bEng 가 display:flex 로 빈 노란 상자로 보이던 문제 */
.needtop>.nh{position:sticky;top:0;z-index:1;flex:none;background:var(--vscode-editor-background)}#bNeed .nr>span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis} /* 2026-12-01 R303 높이 제한, 건수 줄 고정, 줄마다 한 줄 말줄임(전체 문구 = title) */
/* 2026-12-08 VMO 역할 담당자(orch-roles.js R9): 상황판 역할 줄(bRole), 역할 탭(rCards). 사용자 'vmo 에도 역할별 업무진행이 한눈에 보이도록' */
.rolebar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0}.rolebar[hidden]{display:none}.rboard{margin:0}.vs-lad{margin:0 0 8px;padding:6px 10px;border:1px solid var(--g3,rgba(127,127,127,.35));border-radius:8px}.vs-lad[hidden],.rconsh[hidden]{display:none}.rboard[hidden]{display:none}.rboard .rleg{opacity:.7}
.rchip{display:flex;gap:6px;align-items:center;padding:4px 10px;border-radius:999px;border:1px solid var(--g3,rgba(127,127,127,.35));background:var(--g1,transparent);color:inherit;font-size:12px;cursor:pointer}
.rchip.on{border-color:var(--acc)}.rchip .rn{opacity:.8}.rchip .rn.run{color:var(--acc);opacity:1}.rchip .rn.bad{color:var(--bad)}.rchip .rn.warn{color:var(--warn)}
.rhold{font-size:12px;color:var(--warn)}
.r-head{display:flex;gap:8px;align-items:center;margin-bottom:8px}.r-add{display:grid;grid-template-columns:160px 1fr auto;gap:6px;padding:8px;border-radius:10px;margin-bottom:8px}
.r-add textarea{grid-column:1/3;resize:vertical;min-height:36px}.r-add select,.r-add input,.r-add textarea{background:var(--vscode-input-background);color:var(--vscode-input-foreground);border:1px solid var(--g3,rgba(127,127,127,.35));border-radius:6px;padding:4px 6px;font:inherit}
/* 2026-12-08 11시 사용자 '밑으로 나열되기를 바랍니다': Role 을 위에서 아래로 쌓고, 각 Role 작업은 그 Role 아래에 나열 */
.rlanes{display:flex;flex-direction:column;gap:8px}
.rlane{display:flex;flex-direction:column;gap:6px;padding:8px;border-radius:10px}.rlane.on{box-shadow:inset 0 2px 0 var(--acc)}.rlane h2{display:flex;align-items:center;gap:6px;margin:0;font-size:13px}
.rnote{opacity:.7}.rscan{display:flex;gap:6px;align-items:center;font-size:11px;opacity:.85}.rscan span{flex:1;min-width:0}.rtask{display:flex;flex-direction:column;gap:2px;padding:6px;border-radius:8px;border:1px solid var(--g3,rgba(127,127,127,.35))}.rtask.on{border-color:var(--acc)}
.rres{font-size:11px;opacity:.75;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.rbtn{display:flex;gap:4px;align-items:center}.rbtn small{flex:1;opacity:.6;font-size:10px}.rlist{gap:4px}
.rduty{font-size:12px;opacity:.75;margin-bottom:6px}.rcnt{display:flex;flex-wrap:wrap;gap:8px;font-size:12px;margin-bottom:6px}.rcnt .run{color:var(--acc)}.rcnt .bad{color:var(--bad)}
.rsk{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px}.rsk1{font-size:11px;padding:1px 7px;border-radius:999px;border:1px solid var(--g3,rgba(127,127,127,.35))}.rsk1.off{opacity:.45;text-decoration:line-through}.rcap .rsk1.off{text-decoration:none;font-style:italic}.rcapl{font-size:11px;opacity:.7;margin-right:2px}.rcons{padding:6px 8px;border-radius:8px;border:1px solid var(--g3,rgba(127,127,127,.35));margin-bottom:6px}.rcons-h{display:flex;align-items:center;gap:6px;margin-bottom:4px}
.rpend{font-size:12px;color:var(--warn);display:flex;gap:6px;align-items:center;margin-bottom:4px}
.rlist{display:flex;flex-direction:column;gap:2px}.rt{display:flex;gap:6px;align-items:center;font-size:12px}.rt .rtt{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rst{flex:none;font-size:11px;padding:0 6px;border-radius:6px;border:1px solid var(--g3,rgba(127,127,127,.35))}.rst.s-run,.rst.s-classify{border-color:var(--acc);color:var(--acc)}.rst.s-fail{border-color:var(--bad);color:var(--bad)}.rst.s-done{opacity:.7}.rst.s-batch{border-color:var(--warn);color:var(--warn)}.rst.s-split{border-color:var(--acc);color:var(--acc)}.rst.s-hold{border-color:var(--warn);color:var(--warn)}.rpm{flex:none;font-size:10px;opacity:.7}
/* 2026-12-08 사용자 지시 '옮기기 등 사용자 승인 대상의 경우 올빗 모드에서도 팝업으로 사용자 승인': ORBIT 모드 승인 팝업(jvAsk) */
#jvAsk{position:fixed;inset:0;z-index:2147483000;display:none;align-items:flex-start;justify-content:center;padding-top:12vh;background:rgba(0,0,0,.28)}#jvAsk.on{display:flex}#jvAsk .ja-pop{box-sizing:border-box;width:min(680px,94vw);max-height:70vh;overflow:auto;padding:14px 16px 12px;border-radius:14px;background:var(--vscode-editor-background);border:1px solid var(--warn);border-left-width:4px;display:flex;flex-direction:column;gap:6px;font-size:12px}#jvAsk .ja-h{font-weight:700;color:var(--warn)}#jvAsk .ja-r{display:flex;gap:8px;align-items:center}#jvAsk .ja-r>span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#jvAsk .ja-r>button{flex:none}#jvAsk .ja-o{margin:-2px 0 4px;padding-left:10px;font-size:11px;line-height:1.5;color:var(--vscode-descriptionForeground)}#jvAsk .ja-b{display:flex;justify-content:flex-end;margin-top:6px}
#bLong .nr{flex-direction:row;align-items:center;gap:8px;cursor:default}#bLong .nr>span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#bLong .nr>button{flex:none} /* 2026-12-07 토큰 보완 2 긴 대화 알림 */
.needtop .nh{font-weight:700;color:var(--warn);display:flex;align-items:center;gap:6px;flex-wrap:wrap}.needtop .nh .nhs{flex:1}.needtop .nb{display:flex;gap:6px;margin-top:2px}.needtop .nh button,.needtop .nb button{font-size:11px;padding:1px 8px;font-weight:400} /* 2026-12-10 사람 확인 필요 확인, 보류, 제거 단추 */
#bNeed .nr{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:8px;align-items:center}#bNeed .nr>span{grid-column:1;min-width:0}#bNeed .nr>.nb{grid-column:2;grid-row:1 / span 2;margin-top:0;justify-self:end} /* 2026-12-10 사용자 지시: 줄마다 단추를 오른쪽 끝에. 왼쪽 = 사건 문구, 다음 행동(말줄임), 오른쪽 = 확인, 보류, 제거 */.needtop .nr{flex:none;cursor:pointer;display:flex;flex-direction:column}.needtop .nr:hover{background:var(--g2)}.needtop .nn{color:var(--mut)}
.a-srvs{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}
.a-srv{display:flex;gap:10px;align-items:center;padding:10px 12px;border-radius:12px;background:var(--g1);border:1px solid var(--gb)}
.a-srv .a-ic{width:34px;height:34px;flex:none;border-radius:50%;display:grid;place-items:center;font-weight:700;font-size:12px;background:color-mix(in srgb,var(--mut) 18%,transparent);color:var(--mut)}
.a-srv.up .a-ic{background:color-mix(in srgb,var(--ok) 20%,transparent);color:var(--ok)}.a-srv.listen .a-ic{background:color-mix(in srgb,var(--warn) 20%,transparent);color:var(--warn)}.a-srv.down .a-ic{background:color-mix(in srgb,var(--bad) 14%,transparent);color:var(--bad)}
.a-srv .a-st{min-width:0}.a-srv .a-t{font-weight:700;white-space:nowrap}.a-srv .a-s{color:var(--mut);font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.a-ai{height:100%;padding:10px 12px;border-radius:12px;border:1px solid color-mix(in srgb,var(--vscode-charts-purple,#a371f7) 40%,var(--gb));background:linear-gradient(135deg,color-mix(in srgb,var(--vscode-charts-purple,#a371f7) 18%,transparent),var(--g1))}
.a-ai .a-h{font-weight:700;margin-bottom:6px;display:flex;gap:8px;align-items:center}.a-run-chip{margin-left:auto}
.a-row{display:flex;gap:16px}.a-n{display:flex;flex-direction:column}.a-n b{font-size:20px;line-height:1.1;font-variant-numeric:tabular-nums}.a-n small{color:var(--mut);font-size:11px}
.a-go{cursor:pointer}.a-go:hover b,.a-tl li.a-go:hover{opacity:.85}
.needtop .nr:focus-visible,.kpi[data-go]:focus-visible,.a-go:focus-visible{outline:2px solid var(--vscode-focusBorder,var(--acc));outline-offset:1px;border-radius:6px}.tle:focus-visible,.hc-it:focus-visible{outline:2px solid var(--vscode-focusBorder,var(--acc));outline-offset:-2px} /* 2026-11-30 R282 키보드로 고른 요소 테두리. 목록 칸은 스크롤 상자에 잘리지 않게 안쪽 */
.a-grid{display:grid;grid-template-columns:minmax(0,2.1fr) minmax(260px,1fr);gap:12px;align-items:start}
.a-col{display:flex;flex-direction:column;gap:12px;min-width:0}
.a-sp{margin-left:auto}
.a-body{max-height:none}
.a-card{border-left:3px solid var(--acc);background:var(--g1);border-radius:8px;padding:8px 10px;margin-bottom:8px}
.a-card:last-child{margin-bottom:0}.a-card.cl{border-left-color:var(--vscode-charts-purple,#a371f7)}.a-card.sc{border-left-color:var(--vscode-charts-blue,#3794ff)}.a-card.jb{border-left-color:var(--warn)}
.a-l1{display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}.a-wb{border:1px solid var(--b);background:transparent;color:var(--mut);border-radius:6px;padding:0 6px;cursor:pointer;font-size:12px;line-height:18px}.a-wb:hover{color:inherit;border-color:currentColor}.a-l1 b{font-size:13px}.a-l1 .a-sp{font-variant-numeric:tabular-nums;color:var(--mut)}
.a-l3{color:var(--mut);font-size:11.5px;margin-top:2px}.a-l3r{display:flex;gap:6px;align-items:baseline}.a-l3t{min-width:0;flex:1 1 auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.a-l3r .a-sp{white-space:nowrap;font-variant-numeric:tabular-nums}.a-st{display:inline-block;border:1px solid currentColor;border-radius:9px;padding:0 7px;font-size:10.5px;font-weight:700;line-height:16px}.a-st.run{color:var(--ok)}.a-st.chk{color:var(--vscode-charts-blue,#3794ff)}.a-st.wait{color:var(--warn)}.a-st.stop{color:var(--mut)}
.a-steps{display:flex;gap:3px;margin:7px 0 4px}.a-steps i{flex:1;height:7px;border-radius:3px;background:var(--g2)}
.a-steps i.d{background:var(--ok)}.a-steps i.f{background:var(--bad)}.a-steps i.k{background:var(--mut);opacity:.5}.a-steps i.rc{background:var(--vscode-charts-purple,#a371f7);animation:apulse 1.6s ease-in-out infinite}.a-steps i.rs{background:var(--vscode-charts-blue,#3794ff);animation:apulse 1.6s ease-in-out infinite}
@keyframes apulse{50%{opacity:.45}}
.a-bar{height:6px;border-radius:3px;background:var(--g2);margin:7px 0 4px;overflow:hidden}.a-bar i{display:block;height:100%;background:var(--ok)}
.a-cl{color:var(--vscode-charts-purple,#a371f7)}.a-sc{color:var(--vscode-charts-blue,#3794ff)}.a-ok{color:var(--ok)}.a-wa{color:var(--warn)}.a-ba{color:var(--bad)}.a-mu{color:var(--mut)}
.a-rings{display:flex;justify-content:space-around;gap:6px;flex-wrap:nowrap}.a-ring{text-align:center;flex:1 1 0;min-width:0}.a-ring svg{display:block;margin:0 auto 3px}.a-ring b{font-size:12px}.a-ring small{display:block;color:var(--mut);font-size:10.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}@media (max-width:400px){.a-rings{flex-wrap:wrap}.a-ring{flex:0 0 auto;min-width:86px}}/* 2026-12-10 사용자 지시 '현재 해상도에서 부하 고리 4개 한 줄': 고리 아래 글 줄임, 상세는 title */
.a-tl{list-style:none;margin:0;padding:0}.a-tl li{display:grid;grid-template-columns:52px 14px minmax(0,1fr);gap:6px;padding:4px 0;border-bottom:1px dashed var(--gb);font-size:12px}
.a-tl li:last-child{border-bottom:none}.a-tm{color:var(--mut);font-variant-numeric:tabular-nums}.a-ic2{font-size:11px}
.a-empty{color:var(--mut);padding:6px 2px}
#bFlow{max-height:300px;overflow:auto}#bRun{max-height:none;overflow:visible}#bWait{max-height:420px;overflow:auto}
@media (max-width:760px){.a-top,.a-grid{grid-template-columns:1fr}}
/* ── 2026-11-20 하단 시간별 흐름 차트 ── */
.a-tlbox h2{flex-wrap:wrap}
.a-leg{display:flex;gap:10px;font-weight:400;color:var(--mut);font-size:11px}.a-leg i{display:inline-block;width:13px;height:8px;border-radius:2px;margin-right:4px;vertical-align:middle}
.a-tlm{display:flex;gap:2px}.a-tlm button{background:var(--g2);color:var(--fg);border:1px solid var(--gb);border-radius:5px;padding:1px 7px;font-size:11px;cursor:pointer}.a-tlm button.on{background:var(--acc);border-color:var(--acc);color:#fff}
.a-axis{display:grid;grid-template-columns:150px minmax(0,1fr);font-size:10.5px;color:var(--mut);height:16px}
.a-ticks{position:relative}.a-ticks span{position:absolute;transform:translateX(-50%);white-space:nowrap}.a-ticks span:first-child{transform:none}.a-ticks span:last-child{transform:translateX(-100%)}
.a-lane{display:grid;grid-template-columns:150px minmax(0,1fr);align-items:center;min-height:40px;padding:3px 0;border-top:1px solid var(--gb)}
.a-nm{min-width:0;padding-right:8px}.a-nm b{font-size:12px}.a-nm small{display:block;color:var(--mut);font-size:10.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.a-track{position:relative;height:22px;background:repeating-linear-gradient(90deg,transparent 0 calc(16.666% - 1px),var(--gb) calc(16.666% - 1px) 16.666%)}
.a-seg{position:absolute;top:3px;height:16px;border-radius:4px;font-size:10px;line-height:16px;padding:0 4px;white-space:nowrap;overflow:hidden;color:#0d1117;min-width:3px}
.a-seg.s,.a-leg i.s{background:var(--vscode-charts-blue,#3794ff)}.a-seg.c,.a-leg i.c{background:var(--vscode-charts-purple,#a371f7)}.a-seg.c{color:#fff}
.a-seg.w,.a-leg i.w{background:repeating-linear-gradient(45deg,color-mix(in srgb,var(--warn) 45%,transparent) 0 4px,color-mix(in srgb,var(--warn) 20%,transparent) 4px 8px);border:1px solid var(--warn)}.a-seg.w{color:var(--fg)}
.a-seg.f,.a-leg i.f{background:var(--bad)}.a-seg.f{color:#fff}
.a-seg.now{box-shadow:0 0 0 1.5px var(--fg);animation:apulse 1.6s ease-in-out infinite}
.a-nowln{position:absolute;right:0;top:-3px;bottom:-3px;width:2px;background:var(--fg);opacity:.5}
@media (max-width:760px){.a-axis,.a-lane{grid-template-columns:96px minmax(0,1fr)}}
/* 2026-11-20 사건 칸반 */
.krules{display:flex;gap:5px;flex-wrap:wrap;margin:0 0 8px}.kchip{font-size:11px;padding:1px 9px;border-radius:999px;border:1px solid var(--b);cursor:pointer}.kchip.on{border-color:var(--vscode-focusBorder,#4c9aff);background:var(--vscode-list-activeSelectionBackground,rgba(76,154,255,.22))}
.tlbar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 10px}.tlchips{display:flex;gap:5px;flex-wrap:wrap}.tlq{background:transparent;border:1px solid var(--b);border-radius:7px;padding:3px 9px;color:inherit;width:200px;font:inherit;font-size:12px}.tlq:focus{outline:none;border-color:var(--vscode-focusBorder,#4c9aff)}
.tlw{display:flex;gap:14px;align-items:flex-start}.tlm{flex:1;min-width:0}.tls{width:220px;flex:none;position:sticky;top:0;border:1px solid var(--b);border-radius:10px;padding:12px;background:var(--vscode-sideBar-background,rgba(128,128,128,.04))}.tls h5{margin:0 0 8px;font-size:10.5px;color:var(--mut);letter-spacing:.06em;font-weight:600;text-transform:uppercase}
.tlh{display:flex;align-items:center;gap:8px;margin:14px 0 4px;color:var(--mut);font-size:11px;font-weight:600}.tlh:first-child{margin-top:0}.tlh:after{content:'';flex:1;height:1px;background:var(--b)}
.tle{display:grid;grid-template-columns:42px 12px minmax(0,1fr) auto;gap:8px;align-items:start;padding:7px 8px;border-radius:8px;cursor:pointer;border:1px solid transparent}.tle:hover{background:var(--vscode-list-hoverBackground,rgba(128,128,128,.08))}.tle.open{border-color:var(--b);background:var(--vscode-editorWidget-background,rgba(128,128,128,.06))}
.tle .tm{font-family:var(--vscode-editor-font-family,Consolas,monospace);font-size:11px;color:var(--mut);padding-top:2px}.dt{width:9px;height:9px;border-radius:50%;display:inline-block;margin-top:5px}.tb{min-width:0}.tt{font-size:12.5px;word-break:break-word}.tt input{margin:0 4px 0 0;vertical-align:-1px}
.tle .meta{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:3px;font-size:11px;color:var(--mut)}.flow{display:flex;gap:3px;align-items:center;flex-wrap:wrap;margin-top:5px;font-size:10.5px;color:var(--mut)}.flow i{font-style:normal;padding:1px 7px;border-radius:5px;background:rgba(128,128,128,.16);white-space:nowrap}.flow .ar{font-weight:400;opacity:.6}
.flow i.ok{background:color-mix(in srgb,var(--ok) 16%,transparent);color:var(--ok)}.flow i.ag{background:rgba(163,113,247,.18);color:var(--vscode-charts-purple,#a371f7)}.flow i.wt{background:rgba(210,153,34,.16);color:var(--warn,#d29922)}.flow i.bad{background:rgba(248,81,73,.16);color:var(--bad,#f85149)}.flow button.kwait{font:inherit;padding:1px 7px;border-radius:5px;border:1px solid transparent;background:rgba(210,153,34,.16);color:var(--warn,#d29922);cursor:pointer;white-space:normal;text-align:left;max-width:100%}.flow button.kwait:hover,.flow button.kwait:focus-visible{border-color:var(--vscode-focusBorder,#4c9aff);outline:none}
.s-open{background:var(--bad,#f85149)}.s-act{background:var(--vscode-charts-blue,#58a6ff);box-shadow:0 0 0 3px rgba(88,166,255,.18)}.s-need{background:var(--warn,#d29922)}.s-res{background:var(--ok)}.s-close{background:rgba(128,128,128,.55)}
.hb{display:grid;grid-template-columns:62px 1fr 26px;gap:6px;align-items:center;font-size:11px;margin-bottom:5px;cursor:pointer;border-radius:5px;padding:1px 3px}.hb:hover{background:var(--vscode-list-hoverBackground,rgba(128,128,128,.08))}.hb i{height:7px;border-radius:4px;background:var(--vscode-charts-blue,#4c9aff);display:block}.hb.on{outline:1px solid var(--vscode-focusBorder,#4c9aff)}.kchip:focus-visible,.hb:focus-visible{outline:2px solid var(--vscode-focusBorder,var(--acc));outline-offset:1px}.hb span:last-child{text-align:right;color:var(--mut)}
.sm{font-size:11.5px;margin:2px 0}.sm .dt{margin:0 4px 0 0;vertical-align:0}.mutx{color:var(--mut)}.kico.pri{background:var(--vscode-button-background);color:var(--vscode-button-foreground);border-color:transparent}.pr-kv{display:grid;grid-template-columns:86px 1fr;gap:8px;font-size:11.5px;padding:2px 0}.pr-kv span:first-child{color:var(--mut)}.pr-kv span:last-child{white-space:pre-wrap;word-break:break-word}
.bj-held{color:var(--vscode-editorWarning-foreground);cursor:help}.bj-top{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px}.bj-steps{display:flex;gap:4px;flex-wrap:wrap;margin-bottom:6px}.bj-steps span{font-size:11px;padding:2px 8px;border-radius:10px;border:1px solid rgba(128,128,128,.35);color:var(--mut)}.bj-steps .d{color:var(--ok)}.bj-steps .n{color:inherit;border-color:#4c9aff;font-weight:600}.bj-bar{height:8px;border-radius:4px;background:rgba(128,128,128,.25);overflow:hidden}.bj-bar i{display:block;height:100%;background:#4c9aff}.bj-cnt{font-size:12px;margin:4px 0 6px}.pbody.bj-box{max-height:none;overflow:visible}.bj-tw{max-height:380px;overflow:auto}.bj-t th:nth-child(1){width:18px}.bj-t th:nth-child(3){width:34px}.bj-t th:nth-child(4){width:96px}.bj-t th:nth-child(5){width:40px}.bj-t th:nth-child(6){width:46px}.bj-par{display:flex;gap:10px;flex-wrap:wrap;align-items:center;font-size:12px;margin:2px 0 8px}.bj-par span:first-child{color:var(--mut)}.bj-par label{display:inline-flex;gap:4px;align-items:center}.bj-t{width:100%;border-collapse:collapse;font-size:12px}.bj-t th,.bj-t td{text-align:left;padding:3px 6px;border-bottom:1px solid rgba(128,128,128,.2);vertical-align:top}.bj-t th{position:sticky;top:0;background:var(--vscode-editor-background,#1e1e1e)}.bj-t td:nth-child(n+3){white-space:nowrap}.bj-t td:nth-child(4){white-space:normal;word-break:keep-all;overflow-wrap:anywhere}.bj-t td:nth-child(2){overflow-wrap:anywhere}.bj-t th:nth-child(2){min-width:140px}.bj-t th:nth-child(4){min-width:60px}.bj-t tr.run td{background:rgba(76,154,255,.15)}.bj-t tr.ok td:nth-child(4){color:var(--ok)}.bj-t tr.bad td:nth-child(4){color:#f85149}
.vs-l1{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}.vs-dim{opacity:.72;font-size:11px}.vs-kv{display:grid;grid-template-columns:64px 1fr;gap:8px;font-size:12px;padding:2px 0}.vs-kv span:first-child{color:var(--mut)}.vs-kv .ok{color:var(--ok);font-weight:600}.vs-kv .bad{color:var(--bad,#f85149);font-weight:600}.vs-sum{font-size:12px;margin:6px 0;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.vs-p{margin-top:6px;font-size:11.5px}.vs-p summary{cursor:pointer;color:var(--mut)}.vs-pi{padding:4px 0;border-bottom:1px solid var(--b)}.vs-pi .ok{color:var(--ok)}.vs-pi .bad{color:var(--bad,#f85149)}
.dc{display:flex;gap:16px;align-items:flex-start}.dc-nav{width:220px;flex:none;position:sticky;top:0;display:flex;flex-direction:column;gap:2px;border:1px solid var(--b);border-radius:10px;padding:8px;background:var(--vscode-sideBar-background,rgba(128,128,128,.04))}.dc-nav button{display:flex;justify-content:space-between;gap:8px;align-items:center;text-align:left;background:transparent;border:0;border-radius:7px;padding:6px 9px;color:inherit;cursor:pointer;font:inherit;font-size:12px}.dc-nav button:hover{background:var(--vscode-list-hoverBackground,rgba(128,128,128,.1))}.dc-nav button.on{background:var(--vscode-list-activeSelectionBackground,rgba(76,154,255,.2));font-weight:600}.dc-nav button b{font-family:var(--vscode-editor-font-family,Consolas,monospace);font-size:10.5px;min-width:26px;padding:0 5px;border-radius:5px;background:rgba(128,128,128,.2);text-align:center}.dc-nav .c{color:var(--mut);font-size:11px}
.dc-main{flex:1;min-width:0}.dc-top{display:flex;gap:10px;align-items:center;margin-bottom:10px}.dc-q{width:min(420px,100%)}.dc-h{display:flex;align-items:baseline;gap:10px;margin:4px 0 8px}.dc-h h3{margin:0;font-size:14px}.dc-h span{color:var(--mut);font-size:11px;font-family:var(--vscode-editor-font-family,Consolas,monospace)}.dc-g{border:1px solid var(--b);border-radius:10px;overflow:hidden;margin-bottom:14px}.dc-r{display:grid;grid-template-columns:96px minmax(0,1fr);gap:12px;padding:9px 12px;border-top:1px solid var(--b)}.dc-r:first-child{border-top:0}.dc-r:hover{background:var(--vscode-list-hoverBackground,rgba(128,128,128,.06))}.dc-code{font-family:var(--vscode-editor-font-family,Consolas,monospace);font-size:12px;font-weight:700;align-self:start;padding:1px 7px;border-radius:6px;background:rgba(76,154,255,.14);color:var(--vscode-textLink-foreground,#4c9aff);justify-self:start;word-break:break-all}.dc-nm{font-weight:600;font-size:12.5px}.dc-ds{font-size:12px;margin-top:2px;word-break:break-word}.dc-ex{font-size:11px;color:var(--mut);margin-top:3px;word-break:break-word}.dc-r mark{background:rgba(210,153,34,.35);color:inherit;border-radius:3px}
@media (max-width:820px){.dc{flex-direction:column}.dc-nav{width:100%;position:static;flex-direction:row;flex-wrap:wrap}}
.hc{display:flex;gap:16px;align-items:flex-start}.hc-nav{width:240px;flex:none;position:sticky;top:0;border:1px solid var(--b);border-radius:10px;padding:10px;background:var(--vscode-sideBar-background,rgba(128,128,128,.04))}.hc-ring{width:112px;height:112px;border-radius:50%;margin:4px auto 12px;display:grid;place-items:center;background:conic-gradient(var(--ok) calc(var(--p)*1%),rgba(128,128,128,.22) 0)}.hc-ring>div{width:86px;height:86px;border-radius:50%;background:var(--vscode-editor-background,Canvas);display:grid;place-items:center;text-align:center;line-height:1.2}.hc-ring b{font-size:22px}.hc-it{display:flex;align-items:center;gap:8px;padding:5px 8px;border-radius:7px;cursor:pointer;font-size:12px}.hc-it:hover{background:var(--vscode-list-hoverBackground,rgba(128,128,128,.1))}.hc-it.on{background:var(--vscode-list-activeSelectionBackground,rgba(76,154,255,.2));font-weight:600}.hc-it b{font-family:var(--vscode-editor-font-family,Consolas,monospace);font-size:11px;min-width:28px}.hc-it .n{margin-left:auto;color:var(--mut);font-size:11px;font-weight:400}.hc-sep{border-top:1px solid var(--b);margin:8px 0}
.hc-main{flex:1;min-width:0}#scDetail.multi{display:flex;flex-direction:column;gap:6px}#scDetail.multi .hc-slot{border:1px solid var(--b);border-radius:9px;padding:8px 10px;overflow:auto;min-height:140px;max-height:calc((100vh - 200px) / var(--scN,1))}#scDetail .hc-slot .hc-hd .sp{flex:1}.hc-hd{display:flex;align-items:center;gap:10px;margin:0 0 10px;flex-wrap:wrap}.hc-hd h3{margin:0;font-size:15px}.hc-code{font-family:var(--vscode-editor-font-family,Consolas,monospace);font-weight:700;padding:2px 8px;border-radius:6px;background:rgba(76,154,255,.14);color:var(--vscode-textLink-foreground,#4c9aff)}.hc-kv{display:grid;grid-template-columns:96px 1fr;gap:6px 12px;margin:0 0 12px;font-size:12px}.hc-kv>span:nth-child(odd){color:var(--mut)}.hc-spark{display:inline-flex;gap:2px;vertical-align:middle}.hc-spark i{width:9px;height:9px;border-radius:2px;display:block;background:rgba(128,128,128,.25)}.hc-card{border:1px solid var(--b);border-radius:9px;padding:9px 12px;margin-bottom:8px;font-size:12px;background:var(--vscode-editorWidget-background,rgba(128,128,128,.05))}.hc-card .d{color:var(--mut);font-size:11.5px;margin-top:4px;white-space:pre-wrap;word-break:break-word}.hc-lv{font-size:10.5px;font-weight:700;padding:0 6px;border-radius:5px;margin-right:6px}.hc-lv.fail{background:rgba(248,81,73,.18);color:var(--bad,#f85149)}.hc-lv.warn{background:rgba(210,153,34,.18);color:var(--warn,#d29922)}
@media (max-width:820px){.hc{flex-direction:column}.hc-nav{width:100%;position:static}}
body.vscode-dark,body.vscode-high-contrast{color-scheme:dark}body.vscode-light,body.vscode-high-contrast-light{color-scheme:light}
.hs-f{order:-1;width:210px}.hs-f select,.hs-f input[type=date],.hs-f input:not([type]){width:100%;box-sizing:border-box;background:var(--vscode-input-background);color:var(--vscode-input-foreground);border:1px solid var(--vscode-input-border,var(--b));border-radius:5px;padding:3px 7px;font-size:12px;font-family:inherit}.hs-f select option{background:var(--vscode-dropdown-background,var(--vscode-input-background));color:var(--vscode-dropdown-foreground,var(--vscode-input-foreground))}.hs-f input::placeholder{color:var(--vscode-input-placeholderForeground,var(--mut))}.hs-f select:focus,.hs-f input:focus{outline:none;border-color:var(--vscode-focusBorder,#4c9aff)}body.vscode-dark .hs-f input[type=date]{color-scheme:dark}body.vscode-light .hs-f input[type=date]{color-scheme:light}.hs-ck{display:flex;align-items:center;gap:6px;font-size:12px;padding:2px 0;cursor:pointer}.hs-ck .n{margin-left:auto;color:var(--mut);font-size:11px}#hsList.tlm{max-height:64vh;overflow:auto;border:0;border-radius:0}.hs-day{position:sticky;top:0;z-index:2;display:flex;align-items:baseline;gap:10px;padding:8px 2px 4px;font-weight:700;background:var(--vscode-sideBar-background,var(--vscode-editor-background,Canvas));border-bottom:1px solid var(--b)}.hs-day .mutx{font-weight:400;font-size:11.5px}.hrow{display:grid;grid-template-columns:42px 78px minmax(0,1fr) auto;gap:8px;align-items:baseline;padding:5px 8px;border-radius:7px;cursor:pointer}.hrow:hover{background:var(--vscode-list-hoverBackground,rgba(128,128,128,.08))}.hrow .tm{font-family:var(--vscode-editor-font-family,Consolas,monospace);font-size:11px;color:var(--mut)}.hrow .ar{font-size:11px;color:var(--mut);white-space:nowrap}.hd-change{background:var(--vscode-charts-blue,#4c9aff)}.hd-session,.hd-claude{background:var(--vscode-charts-purple,#a371f7)}.hd-run{background:rgba(128,128,128,.6)}.hd-incident{background:var(--bad,#f85149)}.hd-proposal{background:var(--ok)}.hd-defect,.hd-rule{background:var(--warn,#d29922)}.hs-e .kb:empty{display:none}.hdet>div{margin:6px 0 2px;padding:8px 10px;border-left:2px solid var(--b);font-size:12px}.hk{font-size:10.5px;font-weight:700;padding:0 6px;border-radius:5px;white-space:nowrap}.hk-change{background:rgba(76,154,255,.18);color:var(--vscode-charts-blue,#4c9aff)}.hk-session{background:rgba(163,113,247,.2);color:var(--vscode-charts-purple,#a371f7)}.hk-run{background:rgba(128,128,128,.22)}.hk-claude{background:rgba(163,113,247,.12);color:var(--vscode-charts-purple,#a371f7)}.hk-incident{background:rgba(248,81,73,.18);color:var(--bad,#f85149)}.hk-proposal{background:color-mix(in srgb,var(--ok) 16%,transparent);color:var(--ok)}.hk-defect,.hk-rule{background:rgba(210,153,34,.18);color:var(--warn,#d29922)}
@media (max-width:820px){.tlw{flex-direction:column}.tls{width:100%;position:static}}
/* 2026-11-26 R178 본문 옆 영역 접기 */
.sideT{flex:none;align-self:flex-start;position:sticky;top:0;width:16px;height:26px;padding:0;border:1px solid var(--b);border-radius:6px;background:transparent;color:var(--mut);cursor:pointer;font-size:9px;line-height:1}.sideT:hover{color:var(--fg);border-color:var(--vscode-focusBorder,#4c9aff)}
.sc-off>.tls,.sc-off>.dc-nav,.sc-off>.hc-nav{width:0!important;min-width:0!important;padding:0!important;border:0!important;overflow:hidden;visibility:hidden}
/* 2026-11-26 R179 본문 옆 영역 경계 막대(workbench.js .lsplit 방식 · 끌어서 너비 조절 · 상태 = vscode.setState sideW) */
.sideS{flex:none;align-self:stretch;width:7px;margin:0 -5px;cursor:col-resize;position:relative;touch-action:none;z-index:1}
.sideS::after{content:"";position:absolute;top:0;bottom:0;left:3px;width:1px;background:var(--gb,var(--b));transition:background .12s,width .12s,left .12s}
.sideS:hover::after,.sideS.drag::after{left:2px;width:3px;background:var(--vscode-sash-hoverBorder,var(--vscode-focusBorder,var(--acc)))}
.sc-off>.sideS{display:none}
@media (max-width:820px){.sideS{display:none}.tlw>.tls,.dc>.dc-nav,.hc>.hc-nav{width:100%!important}}
.kdot{width:8px;height:8px;border-radius:50%;display:inline-block}.k-open{background:var(--bad,#f85149)}.k-act{background:var(--vscode-charts-blue,#58a6ff)}.k-need{background:var(--warn,#d29922)}.k-res{background:var(--ok)}
.kc{border:1px solid var(--b);border-radius:8px;padding:8px 9px;cursor:pointer;background:var(--vscode-editorWidget-background,rgba(128,128,128,.07))}.kc:hover{border-color:var(--vscode-focusBorder,#4c9aff)}
.kf{display:flex;align-items:center;gap:6px;font-size:11px;color:var(--mut)}.kf input{margin:0}.krule{font-size:10.5px;font-weight:700;padding:0 6px;border-radius:5px;background:rgba(128,128,128,.22);color:var(--vscode-foreground)}
.kt{font-size:12px;margin:5px 0 3px;word-break:break-word}.kcnt{font-size:10.5px;padding:0 6px;border-radius:999px;background:rgba(210,153,34,.2);color:var(--warn,#d29922)}
.kl{font-size:11px;color:var(--mut);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.kl.ok{color:var(--ok)}
#hsSum .md .mdh{font-weight:600;margin:6px 0 3px}#hsSum .md .mdh1{font-size:14px}#hsSum .md .mdh2{font-size:13px}#hsSum .md .mdh3,#hsSum .md .mdh4{font-size:12px}#hsSum .md .mdp{margin:2px 0 5px}#hsSum .md .mdlist{margin:2px 0 5px;padding-left:20px}#hsSum .md li{margin:1px 0}
#hsSum .md .mdc{font-family:var(--vscode-editor-font-family,monospace);font-size:11px;background:var(--vscode-textCodeBlock-background,rgba(127,127,127,.12));padding:0 3px;border-radius:3px}#hsSum .md .mdpre{font-family:var(--vscode-editor-font-family,monospace);font-size:11px;background:var(--vscode-textCodeBlock-background,rgba(127,127,127,.1));padding:6px 8px;border-radius:4px;overflow:auto;white-space:pre;margin:4px 0}
#hsSum .md .mdtw{overflow:auto;margin:4px 0}#hsSum .md .mdt{border-collapse:collapse;font-size:11.5px}#hsSum .md .mdt th,#hsSum .md .mdt td{border:1px solid var(--b);padding:2px 6px;text-align:left;vertical-align:top}#hsSum .md .mdt th{background:rgba(127,127,127,.1)}#hsSum .md .mdq{margin:4px 0;padding:2px 8px;border-left:3px solid var(--vscode-focusBorder);opacity:.9}#hsSum .md .mdhr{border:0;border-top:1px solid var(--b);margin:6px 0}#hsSum .md a.mdl{color:var(--vscode-textLink-foreground,#58a6ff)}
.kd{margin-top:6px}.kpre{white-space:pre-wrap;font-size:11px;color:var(--mut);border-left:2px solid var(--b);padding-left:8px;margin-bottom:6px}.kacts div{font-size:11px;padding:2px 0 2px 10px;border-left:2px solid color-mix(in srgb,var(--ok) 40%,transparent);margin-left:2px}.kacts div.ag{border-left-color:color-mix(in srgb,var(--vscode-charts-purple,#a371f7) 40%,transparent)}
.kb{display:flex;gap:4px;margin-top:6px;justify-content:flex-end}.kico{min-width:24px;height:22px;padding:0 6px;border:1px solid var(--b);border-radius:6px;background:transparent;color:inherit;cursor:pointer;font-size:11px}.kico:hover{border-color:var(--vscode-focusBorder,#4c9aff)}
.a-steps i.pv{opacity:.55;background-image:repeating-linear-gradient(135deg,transparent 0 2px,rgba(0,0,0,.25) 2px 4px)}.a-pv{color:var(--mut,#888)}.chip.a-unv{color:var(--warn);border-color:color-mix(in srgb,var(--warn) 35%,transparent)}.chip.a-unv.ok{color:var(--ok);border-color:color-mix(in srgb,var(--ok) 35%,transparent)}
/* ── 2026-11-20 사용자: 프리미엄 글래스모피즘(은은한 색감) · 시안 design/vmo_glass_premium.html 2차 ── */
:root{--acc:color-mix(in srgb,var(--vscode-charts-blue,#3794ff) 58%,#8b93a7);--acc2:color-mix(in srgb,var(--vscode-charts-purple,#a371f7) 55%,#8b93a7);--acc3:color-mix(in srgb,var(--vscode-charts-blue,#3794ff) 50%,#8b93a7);
  --warn:color-mix(in srgb,var(--vscode-editorWarning-foreground,#d29922) 72%,#8b93a7);--bad:color-mix(in srgb,var(--vscode-errorForeground,#f85149) 70%,#8b93a7);
  --gx1:color-mix(in srgb,var(--fg) 7.5%,transparent);--gx0:color-mix(in srgb,var(--fg) 3%,transparent);--gxb:color-mix(in srgb,var(--fg) 12%,transparent);
  --gxh:inset 0 1px 0 rgba(255,255,255,.10),inset 0 -1px 0 rgba(255,255,255,.02);--gxs:0 16px 40px -18px rgba(0,0,0,.55),0 2px 6px rgba(0,0,0,.18)}
.vscode-light{--gxh:inset 0 1px 0 rgba(255,255,255,.85),inset 0 -1px 0 rgba(255,255,255,.3);--gxs:0 14px 36px -18px rgba(40,60,120,.26),0 2px 6px rgba(40,60,120,.06);--gx1:color-mix(in srgb,#fff 62%,transparent);--gx0:color-mix(in srgb,#fff 40%,transparent);--gxb:color-mix(in srgb,#fff 85%,transparent)}
body{background:radial-gradient(120% 90% at 50% 0%,color-mix(in srgb,var(--vscode-editor-background) 92%,#24304d),var(--vscode-editor-background) 70%)}
.vmo-aur{position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none}
.vmo-aur i{position:absolute;border-radius:50%;filter:blur(90px);opacity:.24;animation:vmoDrift 30s ease-in-out infinite alternate}
.vmo-aur i:nth-child(1){width:600px;height:600px;left:-160px;top:-240px;background:var(--acc)}
.vmo-aur i:nth-child(2){width:520px;height:520px;right:-170px;top:-140px;background:var(--acc2);animation-duration:36s}
.vmo-aur i:nth-child(3){width:440px;height:440px;left:36%;bottom:-260px;background:var(--acc3);opacity:.14;animation-duration:42s}
.vscode-light .vmo-aur i{opacity:.14}.vscode-light .vmo-aur i:nth-child(3){opacity:.09}
@keyframes vmoDrift{to{transform:translate(50px,34px) scale(1.06)}}
@media (prefers-reduced-motion:reduce){.vmo-aur i{animation:none}}
/* 유리 면 */
.glass,.kpi,.grp,.card,.panel,.a-srv,.a-ai{background:linear-gradient(155deg,var(--gx1),var(--gx0) 60%);border:1px solid var(--gxb);-webkit-backdrop-filter:blur(22px) saturate(160%);backdrop-filter:blur(22px) saturate(160%);box-shadow:var(--gxs),var(--gxh)}
.glass,.panel{border-radius:16px}
.kpi,.a-srv,.a-ai{border-radius:14px}
.card,.grp{border-radius:12px}
.top{margin:8px 10px 2px;border-radius:14px;border:1px solid var(--gxb);background:linear-gradient(155deg,var(--gx1),var(--gx0) 60%);box-shadow:var(--gxs),var(--gxh);padding:5px 8px 5px 12px}
.top h1{display:flex;align-items:center;gap:7px}
.top h1::before{content:"";width:18px;height:18px;border-radius:6px;background:conic-gradient(from 210deg,var(--acc),var(--acc2),var(--acc3),var(--acc));box-shadow:inset 0 1px 0 rgba(255,255,255,.35);opacity:.85}
.tab{border:1px solid transparent;border-radius:9px;opacity:.68}
.tab:hover{background:var(--gx0);opacity:.95}
.tab.on{opacity:1;background:linear-gradient(160deg,color-mix(in srgb,var(--fg) 13%,transparent),color-mix(in srgb,var(--fg) 5%,transparent));border-color:var(--gxb);box-shadow:0 3px 10px -5px rgba(0,0,0,.4),var(--gxh)}
.vscode-light .tab.on{background:linear-gradient(160deg,#fff,color-mix(in srgb,#fff 70%,transparent))}
.chip{border-radius:999px;border-color:var(--gxb);background:var(--gx0);box-shadow:var(--gxh)}
#cai{background:color-mix(in srgb,var(--acc2) 13%,transparent);border-color:color-mix(in srgb,var(--acc2) 28%,transparent)}
#cmode{cursor:pointer;background:color-mix(in srgb,var(--acc3) 12%,transparent);border-color:color-mix(in srgb,var(--acc3) 26%,transparent)}
.tab .chip{background:color-mix(in srgb,var(--acc2) 26%,transparent);border-color:transparent;box-shadow:none;font-weight:700}
.top{position:relative;z-index:30;flex-wrap:nowrap}
.top>h1,.top>.isep,.top>.vmi,.top>.chip,.top>.ib,.top>.tgl{flex:none;white-space:nowrap}
.top>.tabs{display:flex;align-items:center;gap:inherit;flex:0 1 auto;min-width:0;overflow-x:auto;overflow-y:hidden;scrollbar-width:none}
.top>.tabs::-webkit-scrollbar{display:none}
.top>.tabs>.tab{flex:none;white-space:nowrap}
.vmi{position:relative;display:inline-flex}
.vmi #vmiBtn{width:auto;padding:0 4px;gap:2px}
.vmi #vmiBtn[aria-expanded=true]{opacity:1;background:var(--gx1);border-color:var(--gxb)}
.vmim{display:none;position:absolute;top:calc(100% + 6px);left:0;min-width:250px;padding:5px;flex-direction:column;gap:1px;border-radius:12px;border:1px solid var(--gxb);background:var(--vscode-menu-background,var(--vscode-editorWidget-background,var(--vscode-editor-background,#fff)));color:var(--vscode-menu-foreground,inherit);box-shadow:0 10px 28px -8px rgba(0,0,0,.55)}
.vmim.on{display:flex}
.vmit{display:flex;align-items:center;gap:9px;width:100%;padding:6px 9px;border:0;border-radius:8px;background:transparent;color:inherit;font:inherit;font-size:12px;text-align:left;cursor:pointer;white-space:nowrap}
.vmit:hover,.vmit:focus-visible{background:var(--vscode-list-hoverBackground,var(--gx1));outline:none}
.vmit svg{flex:none;opacity:.85}
.vmit.cur{color:var(--acc2)}
/* KPI */
.kpi{overflow:hidden}
.kpi::before{opacity:.75}
.kpi::after{content:"";position:absolute;right:-34px;top:-44px;width:120px;height:120px;border-radius:50%;background:var(--kc,var(--acc));filter:blur(40px);opacity:.14;pointer-events:none}
.kpi .kv{letter-spacing:-.4px}
/* 안쪽 항목(카드 속 카드) */
.a-card,.kc,.ri,.tle:hover,.tle.open,#agq .pqi{background:color-mix(in srgb,var(--fg) 3.5%,transparent);border-color:color-mix(in srgb,var(--fg) 8%,transparent);border-radius:11px}
.vscode-light .a-card,.vscode-light .kc,.vscode-light .tle.open{background:color-mix(in srgb,#fff 50%,transparent);border-color:color-mix(in srgb,#fff 80%,transparent)}
.a-card{border-left-width:3px}
/* 진행 막대 · 흐름 */
.a-steps i{border-radius:4px;height:6px}
.a-steps i.d{background:color-mix(in srgb,var(--ok) 70%,transparent)}
.a-steps i.rc{background:color-mix(in srgb,var(--acc2) 78%,transparent)}
.a-seg.s,.a-leg i.s{background:color-mix(in srgb,var(--acc) 70%,transparent)}
.a-seg.c,.a-leg i.c{background:color-mix(in srgb,var(--acc2) 72%,transparent)}
.a-seg.f,.a-leg i.f{background:color-mix(in srgb,var(--bad) 75%,transparent)}
.a-track{border-radius:6px;background-color:color-mix(in srgb,var(--fg) 2.5%,transparent)}
.gz .bar,.a-bar{background:color-mix(in srgb,var(--fg) 8%,transparent)}
.dot.up{box-shadow:0 0 0 3px color-mix(in srgb,var(--ok) 16%,transparent)}
/* 버튼 · 입력 */
button.sec,.a-tlm button{border-radius:8px;background:var(--gx1);border:1px solid var(--gxb);box-shadow:var(--gxh)}
button.sec:hover{background:color-mix(in srgb,var(--fg) 12%,transparent)}
.a-tlm button.on{background:color-mix(in srgb,var(--acc) 55%,transparent);border-color:transparent}
.ib:hover{background:var(--gx1);border-color:var(--gxb)}
.ls.on{background:linear-gradient(160deg,color-mix(in srgb,var(--fg) 12%,transparent),color-mix(in srgb,var(--fg) 4%,transparent));box-shadow:var(--gxh)}
.lsub,.clhead{border-bottom-color:var(--gxb)}
.pbox{border-radius:16px;background:linear-gradient(155deg,var(--gx1),var(--gx0) 60%);-webkit-backdrop-filter:blur(22px) saturate(160%);backdrop-filter:blur(22px) saturate(160%)}
.pgo{border-radius:10px}
.tgl{border-radius:999px;background:var(--gx0);box-shadow:var(--gxh)}
.tgl[aria-checked=true] .tk{background:linear-gradient(135deg,color-mix(in srgb,var(--acc3) 85%,transparent),color-mix(in srgb,var(--acc) 85%,transparent))}
.tgl[aria-checked=true]{border-color:color-mix(in srgb,var(--acc3) 40%,var(--gxb))}
.hc-nav,.dc-nav,.tls,#hsList{border-color:var(--gxb);border-radius:14px;background:linear-gradient(155deg,var(--gx1),var(--gx0) 60%);box-shadow:var(--gxs),var(--gxh)}
.pane::-webkit-scrollbar,.pbody::-webkit-scrollbar,.log::-webkit-scrollbar{width:8px;height:8px}
.pane::-webkit-scrollbar-thumb,.pbody::-webkit-scrollbar-thumb,.log::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--fg) 14%,transparent);border-radius:8px}
@media (prefers-reduced-transparency:reduce){.vmo-aur{display:none}.glass,.kpi,.grp,.card,.panel,.top,.pbox,.a-srv,.a-ai{-webkit-backdrop-filter:none;backdrop-filter:none;background:var(--vscode-editor-background)}}
${require('./orch-orbit').css()}
</style></head><body class="bjidle runidle">
<div class="vmo-aur" aria-hidden="true"><i></i><i></i><i></i></div>
<div class="top">
  <h1>${T('VMO', 'VMO')}</h1>
  <span class="tabs"><button class="tab" data-t="board" title="${T('상황판', 'Overview')}">Overview</button>
  <button class="tab" data-t="role" title="${T('역할 담당자: Consultant, PM, DBA, DB Engineer, Security Specialist, Solution Engineer, FE Engineer, 4GL Engineer. 쓸 Role 은 설정(VMO 사용할 Role)에서 고름', 'Role workers: Consultant, PM, DBA, DB Engineer, Security Specialist, Solution Engineer, FE Engineer, 4GL Engineer. Pick roles in Settings')}">Role<span class="chip" id="roleN" style="display:none;padding:0 6px"></span></button>
  <button class="tab tgrp" data-t="fix" data-grp="inc,prop,self,hist" title="${T('보완: 사건, 개선안, 자가진단, 작업 이력', 'Issues: Events, Fixes, Health, History')}">Issues<span class="chip" id="fixN" style="display:none;padding:0 6px"></span></button>
  <button class="tab" data-t="agent" title="${T('에이전트', 'Agent')}">Agent<span class="chip" id="agN" style="display:none;padding:0 6px"></span></button>
  <button class="tab" data-t="dict" title="${T('사전: VM, VMO 가 쓰는 약자(R, S, U, CheckList 규칙, CR, T, 플랜 단계)', 'Glossary of codes used by VM and VMO')}">Dictionary</button>
  <button class="tab" data-t="log" title="${T('로그(BE · FE)', 'Logs (BE · FE)')}">Log<span class="dot" id="dbe" title="BE"></span><span class="dot" id="dfe" title="FE"></span></button></span>
  <span class="isep"></span><span class="vmi"><button class="ib" id="vmiBtn" aria-haspopup="menu" aria-expanded="false" title="${T('VM 기능', 'VM actions')}" aria-label="${T('VM 기능', 'VM actions')}">${svgI(VMI[1][3], 15)}<svg viewBox="0 0 10 10" width="8" height="8" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 3.5l3 3 3-3"/></svg></button><span class="vmim" id="vmiMenu" role="menu">${vmIcons}</span></span>
  <span class="sp"></span>
  <span class="chip" id="cbusy" style="display:none"></span>
  <span class="chip" id="cai"title="${T('AI 검토 = CheckList 수행 중 AI Agent 가 사용자의견 처리, AS-IS 사실 추출 검토, 판정 검토, 설명 작성을 함. 켜고 끄기 = 설정 > 환경설정 > CheckList, AI 검토 · 상한 = AI 주간 한도, 5시간 한도 사용률(harness.json orch.aiWeeklyStopPct, aiSessionStopPct). 상한을 넘으면 감시를 뺀 AI 작업(VMO, VMU, VMA, CheckList AI 검토)을 멈춤', 'AI review inside CheckList')}"></span>
  <span class="chip" id="cmode" role="button" tabindex="0" title="${T('작업 모드. 변경 = 설정 > 환경설정 > 작업 모드. 누르면 VM 설정 화면', 'Work mode. Change it in VM Settings. Click to open')}"></span>
  ${require('./orch-orbit').button(T)}<button class="ib" id="stop" style="display:none" title="${T('이 창에서 실행한 기능 중지(서버는 종료하지 않음)', 'Stop actions started here')}" aria-label="${T('실행 중인 기능 중지', 'Stop')}"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="1.6"/></svg></button><button class="tgl" id="vmoTgl" role="switch" aria-checked="true" title="${T('VMO 켜고 끄기. 끄면 감시, 자동 조치, 자동 분석을 멈춤. 서버, 로그, 기능, 직접 지시는 그대로', 'Turn VMO monitoring and auto actions on or off')}"><span class="tk"><i></i></span><span class="tl" id="vmoLbl">ON</span></button>
</div>
${require('./orch-orbit').markup(T)}
<div class="subtabs" id="fixSub"><button class="tab stab" data-t="inc" title="${T('사건(Incidents)', 'Events (Incidents)')}">Events<span class="chip" id="incN" style="display:none;padding:0 6px"></span></button><button class="tab stab" data-t="prop" title="${T('개선안', 'Fixes')}">Fixes<span class="chip" id="prN" style="display:none;padding:0 6px"></span></button><button class="tab stab" data-t="self" title="${T('자가진단', 'Health')}">Health<span class="chip" id="scN" style="display:none;padding:0 6px"></span></button><button class="tab stab" data-t="hist" title="${T('작업 이력', 'History')}">History</button></div>

<div class="pane" id="board"><div class="dash adash">
  <div class="needtop" id="bNeed" hidden></div>
  <div class="needtop" id="bEng" hidden></div>
  <div class="needtop" id="bLong" hidden></div>
  <div class="a-top"><div class="a-srvs" id="bSrv"></div><div id="bKpi"></div></div>
  <div class="a-grid">
    <div class="a-col">
      <section class="panel glass"><h2>${T('지금 실행 중', 'Running now')}<small id="bRunN"></small><span class="a-sp"></span><small id="bAt"></small></h2><div class="a-body" id="bRun"></div></section>
      <section class="panel glass"><h2 title="${T('BATCH JOB: 요청 글, Claude 세션(데스크톱, VS Code)에서 하던 작업, 대기 개선안을 한 목록으로 확정하고 플랜대로 하나씩 반영한 뒤 마무리. 중간에 나온 추가 항목은 마무리 뒤 일괄', 'Batch work: fix scope, plan, apply one by one, then handle extras together')}">${'BATCH JOB'}<small id="bjN"></small><span class="a-sp"></span><button class="sec" id="bjNew">${T('새 BATCH JOB', 'New BATCH JOB')}</button></h2><div class="pbody bj-box"><div id="bjForm" hidden><textarea id="bjText" rows="4" style="width:100%;box-sizing:border-box;resize:vertical;background:var(--vscode-input-background,transparent);color:inherit;border:1px solid var(--vscode-input-border,rgba(128,128,128,.4));border-radius:6px;padding:6px;font:inherit" placeholder="${T('할 일을 적습니다. 2건 이상이면 줄을 나눕니다', 'What to do, one item per line')}"></textarea><div class="vs-l1" style="margin-top:6px"><label><input type="checkbox" id="bjPend" checked> ${T('지금 대기 개선안 포함', 'Include pending')}</label> <label><input type="checkbox" id="bjConf"> ${T('플랜 확인 뒤 진행', 'Confirm plan first')}</label></div><details id="bjSesBox"><summary>${T('Claude 세션에서 하던 작업 가져오기', 'Bring work from Claude sessions')}</summary><div id="bjSes"></div></details><div class="vs-l1" style="margin-top:6px"><button class="sec" id="bjGo">${T('시작', 'Start')}</button> <button class="sec" id="bjCancel">${T('닫기', 'Close')}</button></div></div><div class="bj-par" id="bjPar" role="radiogroup" aria-label="${T('진행 방식', 'Mode')}"><span>${T('진행 방식', 'Mode')}</span><label><input type="radio" name="bjPar" value="1"> ${T('순차(1건씩)', 'One by one')}</label><label><input type="radio" name="bjPar" value="2"> ${T('병렬', 'Parallel')} <select id="bjParSel" aria-label="${T('동시 건수', 'At once')}">${(() => { let pm = 10; try { pm = Number(require('./orch-batch').PAR_MAX) || 10; } catch (_) { /* 2026-12-01 R318: 상한값 = orch-batch.js PAR_MAX 1곳 */ } return Array.from({ length: Math.max(1, pm - 1) }, (_, i) => i + 2); })().map(n => `<option value="${n}">${n}${T('건', '')}</option>`).join('')}</select></label><small id="bjParN" class="mutx"></small></div><div id="bjBody"></div></div></section>
      <section class="panel glass"><h2>${T('대기와 잠금', 'Waits and locks')}<small id="bWaitN"></small></h2><div class="a-body" id="bWait"></div><div id="bLock" hidden></div></section>
    </div>
    <div class="a-col">
      <section class="panel glass"><h2>${T('부하', 'Load')}<small>${T('동시 실행 입장 기준', 'admission limits')}</small></h2><div class="a-rings" id="bLoad"></div></section>
      <section class="panel glass rboard" id="bRoleBox" hidden><h2>${T('Role 진행 현황', 'Role status')}<small id="bRoleN"></small><span class="a-sp"></span><small class="rleg">${T('(진행/대기/완료)', '(run/wait/done)')}</small></h2><div class="rolebar" id="bRole"></div></section> <!-- 2026-12-08 사용자 지시: Role 진행 현황 = 부하와 오늘 흐름 사이 -->
      <section class="panel glass"><h2>${T('오늘 흐름', 'Today')}<small id="bFlowN"></small></h2><div class="a-body" id="bFlow"></div></section>
    </div>
  </div>
  <section class="panel glass a-tlbox"><h2>${T('시간별 흐름', 'Timeline')}<small id="bTlN"></small><span class="a-sp"></span><span class="a-leg"><span><i class="s"></i>Script</span><span><i class="c"></i>AI Agent</span><span><i class="w"></i>${T('대기', 'wait')}</span><span><i class="f"></i>${T('실패', 'fail')}</span></span><span class="a-tlm"><button data-tlm="60" class="on">60${T('분', 'm')}</button><button data-tlm="180">3${T('시간', 'h')}</button><button data-tlm="720">12${T('시간', 'h')}</button></span></h2><div id="bTl"></div></section>
</div></div></section>
  </div>
</div></div>

<div class="pane" id="log"><div class="logwrap glass">
  <div class="lsub"><b class="lsubt">Logs</b><span class="lgsw" title="${T('BE · FE Log 켜고 끄기. 꺼 두면 로그를 읽지 않음(BE 는 양이 많아 필요할 때만 켬). 켜면 최근 부분부터 다시 읽음', 'Turn BE / FE log streaming on or off')}"><button class="lgb" data-lg="be" id="lgBe">BE</button><button class="lgb" data-lg="fe" id="lgFe">FE</button></span><span class="sp"></span><small class="lsubh">${T('경계를 끌어 크기 조절, 두 번 누르면 같은 크기', 'Drag borders to resize, double-click to reset')}</small></div>
  ${(function () { /* 2026-11-25 R94(사용자 지시 2026-11-17 15:01): BE, FE, Task Log 를 한 탭 안에 세로 3단으로 쌓고 사이에 분할 막대 2개. 하위 탭 전환 없음 */
    const ic = d => '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
    const SV = { start: '<path d="M8 5.5v13l10.5-6.5z"/>', stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="1.6"/>', latest: '<path d="M12 4.5v10.5M7.5 11l4.5 4.5 4.5-4.5M5.5 19.5h13"/>', clear: '<path d="M5 7.5h14M10 7.5V5.2h4v2.3M7.2 7.5l.9 11.3h7.8l.9-11.3M10.3 11v4.8M13.7 11v4.8"/>' };
    const btn = (attr, t, d) => '<button class="ib" ' + attr + ' title="' + t + '" aria-label="' + t + '">' + ic(d) + '</button>';
    const srv = k => btn('data-srv="' + k + '" data-act="start"', T('가동(' + k.toUpperCase() + ' 서버 Start)', 'Start server'), SV.start) + btn('data-srv="' + k + '" data-act="stop"', T('중지(' + k.toUpperCase() + ' 서버 Finish)', 'Stop server'), SV.stop) + '<span class="isep"></span>';
    const sec = (k, id, head, title, extra, box, boxAttr) => '<div class="lsec" id="' + id + '"><div class="lh" data-ls="' + k + '"' + (title ? ' title="' + title + '"' : '') + '>' + head + '<span class="sp"></span>' + extra
      + btn('data-latest="' + box + '"', T('최신 줄로 이동', 'Jump to latest'), SV.latest) + btn('data-clear="' + box + '"', T('화면의 로그 지우기', 'Clear log'), SV.clear) + '</div><div class="log lbody" id="' + box + '"' + (boxAttr || '') + '></div></div>';
    return '<div class="lstack">'
      + sec('be', 'lsBe', '☕ BE Log<span class="dot" id="dbe2"></span><span class="lss" id="sbe"></span>', '', srv('be'), 'belogB')
      + '<div class="lsplit" data-sp="0" role="separator" aria-orientation="horizontal"></div>'
      + sec('fe', 'lsFe', '🎨 FE Log<span class="dot" id="dfe2"></span><span class="lss" id="sfe"></span>', '', srv('fe'), 'felogB')
      + '<div class="lsplit" data-sp="1" role="separator" aria-orientation="horizontal"></div>'
      + sec('task', 'lsTask', '📋 Task Log', T('사이드바에서 실행한 공통 기능(서버, Source Download, VM Source Backup, 환경설정)의 출력', 'Output of common actions run from the sidebar'), '', 'taskB', ' data-empty="' + T('사이드바에서 공통 기능을 실행하면 출력이 여기에 나옵니다', 'Output of common actions appears here') + '"')
      + '</div>'; })()}
</div></div>
<div class="pane" id="inc"><div class="wrap">
  <div class="sect"><h2 title="${T('사건', 'Incidents')}">Events(Incidents)<span class="sp"></span><button class="sec" id="incCloseAll" style="margin-right:10px" title="${T('고른 사건(없으면 보이는 열린 사건 전부) 닫기 · 두 번 눌러 확인', 'Close selected (or all open shown) · click twice')}"></button><label style="font-weight:400" title="${T('해결·닫은 사건도 해결 칸에 보임', 'Show resolved and closed in the Resolved column')}"><input type="checkbox" id="incAll"> ${T('해결 포함', 'Include resolved')}</label></h2><div class="tlbar" id="incRules"></div><div id="incList"><div class="empty">${T('없음', 'None')}</div></div></div>
</div></div>
<div class="pane" id="prop"><div class="wrap">
  <div class="sect"><h2>${T('개선안', 'Proposals')}<small id="prMeta"></small><span class="sp"></span><label style="font-weight:400"><input type="checkbox" id="prAll"> ${T('끝난 것 포함', 'Include finished')}</label> <button class="sec" id="prNow" title="${T('최근 실행 기록을 지금 분석해 개선안을 올림(AI Agent 호출 1회)', 'Analyze now (one AI Agent call)')}">${T('지금 분석', 'Analyze now')}</button></h2>
  <div class="s" style="display:none">${T('여기에는 승인이 필요한 안만 보입니다(화면 소스, DB 객체, 룰, hook, 설정 파일, 생성물이 아닌 파일 삭제). 반려한 안과 같은 안은 다시 올리지 않습니다.', 'Only proposals that need approval are listed here. Rejected ones are not proposed again.')}</div>
  <div class="tlbar" id="prBar"></div><div id="prList"><div class="empty">${T('없음', 'None')}</div></div></div>
  <div class="sect" hidden><h2>${T('자동 반영 기록', 'Automatic repairs')}<small id="prAutoN"></small></h2>
  <div class="s" style="color:var(--mut);margin-bottom:6px">${T('VM 코드와 점검 도구 보완, 7일 지난 로그·백업·스냅샷 삭제는 승인 없이 반영합니다. 코드 보완은 구문, 시험, 정합 게이트를 통과해야 남고 되돌릴 수 있습니다. 삭제는 되돌릴 수 없습니다.', 'VM code repairs and deletion of logs, backups and snapshots older than 7 days are applied without approval.')}</div>
  <div id="prAuto"><div class="empty">${T('없음', 'None')}</div></div></div>
</div></div>
<div class="pane" id="dict"><div class="wrap">
  <div class="dc" data-side="dict"><nav class="dc-nav" id="dcNav"></nav><button class="sideT" data-k="dict"></button><div class="dc-main"><div class="dc-top"><input class="tlq dc-q" id="dcQ" placeholder="${T('약자, 이름, 설명 검색 (예: R14, D1, CR-092)', 'Search code, name, text (e.g. R14, D1)')}"><span class="mutx" id="dcN"></span></div><div id="dcList"><div class="empty">${T('읽는 중', 'Loading')}</div></div></div></div>
</div></div>
<div class="pane" id="self"><div class="wrap">
  <div class="sect"><h2 title="${T('VM 자가진단', 'VM self-check')}">Health<small id="scMeta"></small><span class="sp"></span><button class="sec" id="scRun" title="${T('점검 항목 S1~S12 를 지금 실행(시험 실행 포함, AI Agent 호출 없음)', 'Run all checks now (no AI Agent call)')}">${T('지금 점검', 'Check now')}</button> <button class="sec" id="scDiag" title="${T('어긋난 항목과 오류 기록의 원인을 AI Agent 가 확인해 개선안을 올림(AI Agent 호출 1회, 읽기 전용)', 'Diagnose with AI Agent (one call, read-only)')}">${T('지금 진단', 'Diagnose')}</button> <button class="sec" id="scSync" title="${T('저장소의 VM 파일을 설치 폴더로 복사(설치본은 .bak 으로 남김). 적용은 VS Code 창 다시 로드 뒤', 'Copy repo files to the installed extension folder')}">${T('설치 폴더 동기화', 'Sync installed')}</button> <button class="sec" id="scOpen">${T('결과 파일', 'Result file')}</button></h2>
  <div class="s" style="color:var(--mut);margin-bottom:6px">${T('VM 코드, 정의 파일, 설치본, 실행 오류, 변경 기록의 미확인 항목을 점검하고 진단합니다. VM 코드와 점검 도구 보완은 게이트(구문, 시험, 정합)를 통과하면 승인 없이 반영하고, 새로 어긋나면 되돌립니다. 파일 삭제, 설정, 룰, hook, FE, BE, DB 객체는 개선안 탭에서 승인한 뒤에만 반영합니다.', 'Checks and diagnoses VM code. Code repairs are applied automatically when gates pass and reverted otherwise. Deletions, settings, rules, hooks, FE, BE and DB objects need approval.')}</div>
  <div class="vs-lad" id="scLadder" hidden></div>
  <div class="hc" data-side="self"><nav class="hc-nav"><div id="scRing"></div><div id="scCards"></div><div class="hc-sep"></div><div id="scNavX"></div></nav><button class="sideT" data-k="self"></button>
  <div class="hc-main">
    <div class="hc-v" data-v="check" id="scDetail"><div class="empty">${T('점검 기록 없음', 'No run yet')}</div></div>
    <div class="hc-v" data-v="all" hidden><div class="hc-hd"><h3>${T('어긋난 항목 전체', 'All findings')}</h3></div><div id="scItems"><div class="empty">${T('없음', 'None')}</div></div></div>
    <div class="hc-v" data-v="led" hidden><div class="hc-hd"><h3>${T('변경 기록의 미확인 항목', 'Unverified changelog items')}</h3><small id="scLedN"></small><span class="sp"></span><label style="font-weight:400"><input type="checkbox" id="scLedAll"> ${T('처리한 것 포함', 'Include handled')}</label> <button class="sec" id="scLedLoaded" title="${T('그 뒤 창 로드 기록이 있는 다시 로드 필요 항목을 한 번에 확인함으로 바꿈', 'Confirm all reload-needed items that have a later reload record')}">${T('로드된 항목 일괄 확인', 'Confirm loaded')}</button></div><div id="scLed"><div class="empty">${T('없음', 'None')}</div></div></div>
    <div class="hc-v" data-v="err" hidden><div class="hc-hd"><h3>${T('VM 실행 오류', 'VM runtime errors')}</h3><small>${T('최근 7일, .vibe/orch/vm_errors.jsonl', 'last 7 days')}</small></div><div id="scErr"><div class="empty">${T('기록 없음', 'None')}</div></div></div>
  </div></div></div>
</div></div>
<div class="pane" id="hist"><div class="wrap">
  <div class="sect"><h2 title="${T('작업 이력', 'Work history')}">History<small id="hsMeta"></small><span class="sp"></span><button class="sec" id="hsCollect" title="${T('변경 기록, Claude Code 세션, VM 실행 이력, VMO 기록, 백업 파일, 메모리, 검사기 결함 문서를 읽어 원장을 갱신(AI Agent 호출 없음)', 'Collect from all sources (no AI Agent call)')}">${T('지금 수집', 'Collect now')}</button> <label style="font-weight:400;font-size:12px;margin:0 8px 0 4px"><input type="checkbox" id="hsAuto"> ${T('자동 수집', 'Auto collect')}</label><button class="sec" id="hsMd">WORKLOG.md</button></h2>
  <div class="cards" id="hsCards" style="margin-bottom:10px"></div>
  <div class="tlw hs" data-side="hist"><div class="tls hs-f">
    <h5>${T('종류', 'Kinds')}</h5><div id="hsKinds"></div>
    <h5 style="margin-top:12px">${T('영역', 'Area')}</h5><select id="hsArea"><option value="">${T('영역 전체', 'All areas')}</option></select>
    <h5 style="margin-top:12px">${T('기간', 'Period')}</h5><input type="date" id="hsFrom" title="${T('시작일', 'From')}"><input type="date" id="hsTo" title="${T('끝일', 'To')}" style="margin-top:4px">
    <h5 style="margin-top:12px">${T('찾기', 'Find')}</h5><input id="hsScr" placeholder="${T('화면 ID', 'Screen ID')}"><input id="hsQ" placeholder="${T('검색어(제목, 지시, 파일)', 'Search')}" style="margin-top:4px">
    <label class="hs-ck" style="margin-top:6px"><input type="checkbox" id="hsVm" checked> ${T('세션은 VM 관련만', 'VM sessions only')}</label>
    <div style="display:flex;gap:6px;align-items:center;margin-top:8px"><button class="sec" id="hsGo">${T('조회', 'Search')}</button><span class="s" id="hsCnt" style="color:var(--mut)"></span></div>
  </div><button class="sideT" data-k="hist"></button><div class="tlm" id="hsList"><div class="empty">${T('없음', 'None')}</div></div></div></div>
  <div class="sect"><h2>${T('주제별 정리', 'Weekly summary')}<small>${T('주 단위, 누르면 AI Agent 호출 1회(읽기 전용). 끝난 주는 결과를 보관하고 다시 부르지 않음', 'Per week, one AI Agent call (read-only). Closed weeks are cached')}</small></h2><div id="hsWeeks"><div class="empty">${T('없음', 'None')}</div></div><div id="hsSum"></div></div>
</div></div>
<div class="pane" id="role"><div class="wrap">
  <div class="r-head"><b>Role</b><small class="rnote">${T('Role 마다 스스로 점검해 문제를 찾고 해결함. 담당자 수는 작업 수에 따라 자동. 작업 넣기는 VMA, VMW, VMU 에서', 'Each role checks its own area and fixes what it finds. Workers scale with the work')}</small><small id="rHold" class="rhold"></small><span class="a-sp"></span><small id="rSum"></small></div>
  <div class="rlanes" id="rCards"><div class="empty">${T('불러오는 중', 'Loading')}</div></div>
</div></div>
<div class="pane" id="agent"><div class="agwrap">
  <div class="agcon glass">
    <div class="clhead"><b>Console</b><span class="chip" id="agSt"></span><span class="sp"></span><button class="ib" data-latest="agB" title="${T('최신 줄로 이동', 'Jump to latest')}" aria-label="${T('최신 줄로 이동', 'Jump to latest')}"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4.5v10.5M7.5 11l4.5 4.5 4.5-4.5M5.5 19.5h13"/></svg></button><button class="ib" data-clear="agB" title="${T('화면의 Console 지우기', 'Clear console')}" aria-label="${T('화면의 Console 지우기', 'Clear console')}"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 7.5h14M10 7.5V5.2h4v2.3M7.2 7.5l.9 11.3h7.8l.9-11.3M10.3 11v4.8M13.7 11v4.8"/></svg></button></div>
    <div class="log" id="agB" data-empty="${T('에이전트의 조치 진행과 답변이 여기에 나옵니다', 'Agent activity and answers appear here')}"></div>
  </div>
  <div class="agprompt">
    <div class="pbox" id="agBox" data-mode="acceptEdits">
      <textarea id="agIn" placeholder="Enter to send · Shift+Enter for new line" title="${T('Enter 전송, Shift+Enter 줄바꿈, ↑↓ 이전 입력, 빈 칸에서 Tab 또는 → 권장 글 입력', 'Enter to send, Shift+Enter for new line, ↑↓ previous input, Tab or → in the empty box inserts the suggestion')}"></textarea>
      <div class="pbar"><div class="pl"><span class="pchip" id="agInfo"></span></div><div class="pr">
        <button class="pgo" id="agStop" title="${T('진행 중인 에이전트 조치 중지', 'Stop the agent')}" aria-label="${T('에이전트 중지', 'Stop the agent')}"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="1.6"/></svg></button>
        <button class="pgo" id="agSend" title="${T('전송 (Enter, 줄바꿈 Shift+Enter). 에이전트가 작업 중이면 대기열에 넣음', 'Send (Enter). Queued while the agent is busy')}" aria-label="${T('전송', 'Send')}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5.5M6 11.5l6-6 6 6"/></svg></button>
      </div></div>
    </div>
    <div id="agq" aria-live="polite"></div>
  </div>
</div></div>

<script>
const vscode = acquireVsCodeApi();
${require('./orch-errlog').webviewSnippet('vscode')}
${require('./id-input').webviewSnippet()}
${require('./date-fmt').webviewSnippet()}
const $ = id => document.getElementById(id);
const KO = ${ko ? 'true' : 'false'};
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let cur = '';
// 2026-11-30 R282(개선안 20261130104052_SELF): 클릭으로 여는 칸을 Tab 으로 고르고 Enter, Space 로 엶. 칸 안의 단추, 입력칸에 초점이 있으면 그 요소의 기본 동작. 누르고 있으면 1번만
const KB_SEL='.nr[data-inc],.kpi[data-go],.a-go[data-go],.tle,.hc-it,.kchip[data-ch],.hb';
document.addEventListener('keydown',e=>{ if((e.key!=='Enter'&&e.key!==' ')||e.ctrlKey||e.altKey||e.metaKey) return; const t=e.target; if(!t||!t.matches||!t.matches(KB_SEL)) return; e.preventDefault(); if(!e.repeat) t.click(); });
// 다시 그린 뒤 초점 되돌림: 기준 = data-* 값. 값이 같은 칸이 여럿이면 글자가 같은 칸, 없으면 같은 순번. 초점이 그 상자 밖이면 옮기지 않음. 창에 초점이 없으면 편집기 입력을 뺏지 않게 되돌리지 않음
function kbKey(t){ const d=t.dataset; return [d.inc,d.go,d.kc,d.pk,d.sp,d.sv,d.hid,d.ch,d.kr,d.ps].map(v=>v||'').join('|'); }
function kbGet(id){ const a=document.activeElement, b=$(id); if(!a||!b||a===b||!b.contains(a)||!a.matches(KB_SEL)||!document.hasFocus()) return null; const k=kbKey(a); return {id:id,k:k,tx:a.textContent,n:[...b.querySelectorAll(KB_SEL)].filter(x=>kbKey(x)===k).indexOf(a)}; }
function kbBack(f){ if(!f) return; const l=[...$(f.id).querySelectorAll(KB_SEL)].filter(x=>kbKey(x)===f.k); if(!l.length) return; (l.find(x=>l.length>1&&x.textContent===f.tx)||l[Math.min(f.n,l.length-1)]).focus({preventScroll:true}); }
// 2026-11-25 R94: Log 탭 = BE, FE, Task Log 세로 3단. 하위 탭 전환 없음. 칸 크기는 분할 막대로 조절하고 localStorage(vmoLsz)에 남김
const LBOX=['belogB','felogB','taskB'], LSEC=['lsBe','lsFe','lsTask'];
let lsz=null; try{ const v=JSON.parse(localStorage.getItem('vmoLsz')||'null'); if(Array.isArray(v)&&v.length===3&&v.every(n=>typeof n==='number'&&n>0)) lsz=v; }catch(e){}
function paintLsz(){ LSEC.forEach((id,i)=>{ const el=$(id); if(el) el.style.flex=lsz?(lsz[i]+' 1 0px'):''; }); }
function clearSubDots(){ document.querySelectorAll('.lh .nb').forEach(x=>x.remove()); }
// 2026-11-20 BE · FE Log 켜고 끄기(사용자 지시). 꺼진 로그 칸에는 안내 1줄
let lgOn={be:false,fe:false};
function paintLg(){ ['be','fe'].forEach(function(k){ const b=$(k==='be'?'lgBe':'lgFe'); const on=!!lgOn[k]; b.classList.toggle('on',on); b.textContent=(k==='be'?'BE':'FE')+' '+(on?'On':'Off'); const tb=document.querySelector('.lh[data-ls="'+k+'"]'); if(tb) tb.classList.toggle('lgoff',!on); /* 2026-11-20 사용자 지시: 꺼짐이면 탭의 상태 점·응답 문구 숨김 */ b.title=(k==='be'?'BE':'FE')+' Log '+(on?(KO?'켜짐. 누르면 끔':'on. Click to turn off'):(KO?'꺼짐. 누르면 켜고 최근 부분부터 다시 읽음':'off. Click to turn on')); const box=$(boxOf(k)); if(!on){ box.textContent=''; const d=document.createElement('span'); d.className='mut'; d.textContent=(KO?'⏸ '+(k==='be'?'BE':'FE')+' Log 꺼짐. 위 '+(k==='be'?'BE':'FE')+' Off 단추를 누르면 켜지고 최근 부분부터 보입니다':'⏸ log off')+String.fromCharCode(10); box.appendChild(d); } }); }
document.querySelectorAll('[data-lg]').forEach(function(b){ b.onclick=function(){ const k=b.dataset.lg; lgOn[k]=!lgOn[k]; paintLg(); vscode.postMessage({type:'orch:logOn',stream:k,on:lgOn[k]}); }; });
const FIXG=['inc','prop','self','hist']; let fixLast='inc';
try{ const v0=(vscode.getState()||{}).fixLast; if(FIXG.indexOf(v0)>=0) fixLast=v0; }catch(e){}
function fixSum(){ const g=$('fixN'); if(!g) return; let n=0; ['incN','prN','scN'].forEach(function(i){ const e=$(i); if(e&&e.style.display!=='none') n+=Number(e.textContent)||0; }); g.style.display=n?'':'none'; g.textContent=String(n); }
function show(t){ if(t==='task'||t==='belog'||t==='felog') t='log'; if(t==='fix') t=fixLast; if(!$(t)) t='board'; cur=t; const inG=FIXG.indexOf(t)>=0; if(inG) fixLast=t; document.body.classList.toggle('fixg',inG); const gb=document.querySelector('.tab[data-t="fix"]'); if(gb){ gb.classList.toggle('on',inG); if(inG){ const n0=gb.querySelector('.nb'); if(n0) n0.remove(); } } if(t==='board') setTimeout(function(){ if(needTop.length) paintNeed(); },0); document.querySelectorAll('.tab').forEach(b=>{if(b.dataset.t==='fix') return; const on=b.dataset.t===t;b.classList.toggle('on',on);if(on){const n=b.querySelector('.nb');if(n)n.remove();}}); document.querySelectorAll('.pane').forEach(x=>x.classList.toggle('on',x.id===t)); if(t==='log'){ clearSubDots(); LBOX.forEach(scrollEnd); } else if(t==='agent') scrollEnd('agB'); try{vscode.setState(Object.assign({},st00(),{tab:t,fixLast:fixLast}));}catch(e){} }
function scroller(id){ return $(id); }
function scrollEnd(id){ const s=scroller(id); s.scrollTop=s.scrollHeight; }
function mark(t){ if(cur===t) return; if(FIXG.indexOf(t)>=0&&FIXG.indexOf(cur)<0){ const g=document.querySelector('.tab[data-t="fix"]'); if(g&&!g.querySelector('.nb')){ const n1=document.createElement('span'); n1.className='nb'; n1.textContent='●'; g.appendChild(n1); } } const b=document.querySelector('.tab[data-t="'+t+'"]'); if(b&&!b.querySelector('.nb')){const n=document.createElement('span');n.className='nb';n.textContent='●';b.appendChild(n);} }
function add(id, text, cls){ const b=$(id); const s=scroller(id); const stick=s.scrollHeight-s.scrollTop-s.clientHeight<60; const d=document.createElement('span'); if(cls)d.className=cls; d.textContent=text; b.appendChild(d); while(b.childNodes.length>5000)b.removeChild(b.firstChild); if(stick)s.scrollTop=s.scrollHeight; }
/* R567 사용자 프롬프트 = 3줄 상자, 넘칠 때만 Show more, Show less. add() 의 따라가기와 5000개 상한 유지 */
function agUser(id, t, text){ const b=$(id); const s=scroller(id); const stick=s.scrollHeight-s.scrollTop-s.clientHeight<60; const d=document.createElement('span'); d.className='cmd agu'; d.appendChild(document.createTextNode('▷ '+t+'  ')); const u=document.createElement('span'); u.className='ccut'; u.textContent=String(text||''); d.appendChild(u); b.appendChild(d); while(b.childNodes.length>5000)b.removeChild(b.firstChild); if(stick)s.scrollTop=s.scrollHeight;
  const tg=()=>{ const o=d.classList.toggle('open'); const x=d.querySelector('.ccux'); if(x)x.textContent=o?'Show less':'Show more'; };
  const ck=()=>{ if(d.querySelector('.ccux')||!d.isConnected)return; if(u.scrollHeight<=u.clientHeight+2)return; d.classList.add('clip3'); const x=document.createElement('button'); x.type='button'; x.className='ccux'; x.textContent='Show more'; x.onclick=e=>{ e.stopPropagation(); tg(); }; d.appendChild(x); };
  requestAnimationFrame(()=>{ ck(); setTimeout(ck,300); }); }
const boxOf = st => st==='be'?'belogB':st==='fe'?'felogB':'taskB';
const tabOf = st => 'log';
function markSub(k){ if(cur==='log') return; const b=document.querySelector('.lh[data-ls="'+k+'"]'); if(b&&!b.querySelector('.nb')){const x=document.createElement('span');x.className='nb';x.textContent='●';b.appendChild(x);} }
function sec(n){ n=Math.max(0,Math.round(n||0)); if(n<60) return n+(KO?'초':'s'); const m=Math.floor(n/60); if(m<60) return m+(KO?'분 ':'m ')+(n%60)+(KO?'초':'s'); return Math.floor(m/60)+(KO?'시간 ':'h ')+(m%60)+(KO?'분':'m'); }
function hm(ms){ const d=new Date(ms); const p=n=>String(n).padStart(2,'0'); return p(d.getHours())+':'+p(d.getMinutes())+':'+p(d.getSeconds()); }
const stWord = s => s==='up'?(KO?'응답 있음':'Responding'):s==='listen'?(KO?'포트만 열림':'Port open, no HTTP'):(KO?'꺼짐':'Down');
let states=[]; let srvCmds={be:{},fe:{}};
function paintSrvBtns(){ ['be','fe'].forEach(function(k){ const st=states.find(x=>x.port===(k==='fe'?5173:8080)); const c=srvCmds[k]||{}; const up=!!st&&st.state!=='down'; const s=document.querySelector('[data-srv="'+k+'"][data-act="start"]'), p=document.querySelector('[data-srv="'+k+'"][data-act="stop"]'); if(s) s.disabled=!c.start||up; if(p) p.disabled=!c.stop||!up; }); }
function paintServers(){
  const be=states.find(x=>x.port===8080), fe=states.find(x=>x.port===5173);
  $('dbe').className='dot '+(be?be.state:''); $('dfe').className='dot '+(fe?fe.state:''); $('dbe2').className='dot '+(be?be.state:''); $('dfe2').className='dot '+(fe?fe.state:'');
  $('sbe').textContent=be?stWord(be.state):''; $('sfe').textContent=fe?stWord(fe.state):''; paintSrvBtns();
  $('bSrv').innerHTML = states.length ? states.map(s=>'<div class="kpi '+s.state+'"><span class="kl"><span class="dot '+s.state+'"></span>'+esc(s.label)+' · '+s.port+'</span><span class="kv">'+(s.state==='up'?'ON':s.state==='listen'?(KO?'응답 없음':'NO HTTP'):'OFF')+(s.bootSec!=null&&s.state!=='down'?'<small>'+(KO?'기동 ':'boot ')+s.bootSec+'s</small>':'')+'</span><span class="ks">'+stWord(s.state)+' · '+hm(s.since)+(KO?' 부터':' since')+(s.owner?' · '+(s.owner==='vm'?(KO?'VM 이 띄움':'by VM'):(KO?'VM 밖에서 띄움':'external')):'')+'</span></div>').join('') : '<div class="kpi"><span class="kl">'+(KO?'서버':'Servers')+'</span><span class="kv">–</span><span class="ks">'+(KO?'측정 전':'Not measured yet')+'</span></div>';
}
function tbl(head, rows){ return rows.length ? '<table><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr>'+rows.join('')+'</table>' : '<div class="empty">'+(KO?'없음':'None')+'</div>'; }
function paintBoard(d){
  $('bAt').textContent = hm(d.at);
  if(d.ai){ const c=$('cai'); c.textContent=(KO?'AI 검토 ':'AI review ')+(d.ai.on?(KO?'켬':'on'):(KO?'끔':'off'))+(d.ai.cap?' · '+(KO?d.ai.cap.text:d.ai.cap.textEn)+(d.ai.cap.stop?(KO?' · 멈춤':' · stopped'):''):''); c.style.color=(d.ai.on&&!(d.ai.cap&&d.ai.cap.stop))?'':'var(--warn)'; if(d.ai.cap&&d.ai.cap.why) c.title=(KO?'멈춤: ':'Stopped: ')+d.ai.cap.why; }
  if(d.mode) $('cmode').textContent=d.mode;
  const actor = a => '<span class="actor '+(a==='claude'?'claude':'')+'">'+(a==='claude'?'AI Agent':'Script')+'</span>';
  /* 2026-12-04 사용자 지시 'VMA 작업이 VMO 모니터링에 VMU #1 로 보임 → VMA 로 정정': 실행 사건의 win = 'vma' 면 VMA */
  const win = (w,x) => w==null?'':(w===0?(KO?'VMO':'orch'):(x==='vma'?'VMA':'VMU#'+w));
  /* R467: 화면 ID 없는 VMA 행 = 화면 칸에 'VMA - 제목'. title 에 'VMA - ' 가 이미 있으면 겹쳐 붙이지 않음 */
  const scr = x => x.screen||(x.win==='vma'?'VMA - '+(String(x.title||'').replace(/^VMA( - )?/,'')||(KO?'제목 없음':'untitled')):'');
  const rows=[];
  for(const j of d.jobs||[]) rows.push('<tr><td>'+'VMW'+'</td><td></td><td>'+esc(j.label)+'</td><td>'+j.done+'/'+j.total+(KO?' 완료 · 실행 ':' done · running ')+j.running+'</td><td></td><td class="n">'+sec(j.sec)+'</td></tr>');
  for(const c of d.chains||[]) rows.push('<tr><td>'+(KO?'체인':'Chain')+'</td><td>'+esc(c.win==='vma'?scr(c):c.screen)+'</td><td>'+esc(c.label)+'</td><td>'+(c.step?('['+c.step.no+'] '+esc(c.step.name)+' · '+sec(c.step.sec)):(KO?'단계 사이':'between steps'))+'</td><td>'+(c.step?actor(c.step.actor):'')+' '+win(c.wb,c.win)+'</td><td class="n">'+sec(c.sec)+'</td></tr>');
  for(const c of d.claudes||[]) rows.push('<tr><td>AI Agent</td><td>'+esc(scr(c))+'</td><td>'+esc(c.label||c.source)+'</td><td>PID '+(c.pid||'-')+'</td><td>'+actor('claude')+' '+win(c.wb,c.win)+'</td><td class="n">'+sec(c.sec)+'</td></tr>');
  for(const p of d.procs||[]) rows.push('<tr><td>'+(KO?'프로세스':'Process')+'</td><td>'+esc(scr(p))+'</td><td>'+esc(p.label)+'</td><td>PID '+(p.pid||'-')+' · '+esc(p.log)+'</td><td>'+actor('script')+' '+win(p.wb,p.win)+'</td><td class="n">'+sec(p.sec)+'</td></tr>');
  $('bRun').innerHTML = tbl(KO?['종류','화면','이름','현재','주체 · 창','경과']:['Kind','Screen','Name','Now','Actor · Window','Elapsed'], rows);
  const kindKo={admit:'부하 입장',lock:'화면 잠금',slot:'동시 상한',dbwin:'시험 데이터 구간',langwait:'언어 전환 대기',e2elock:'E2E 잠금'};
  $('bWait').innerHTML = tbl(KO?['종류','화면','사유','경과','최대']:['Kind','Screen','Why','Elapsed','Max'], (d.waits||[]).map(w=>'<tr><td>'+esc(KO?(kindKo[w.kind]||w.kind):w.kind)+'</td><td>'+esc(w.screen)+'</td><td>'+esc(w.why)+(w.blocker_pid?' · PID '+w.blocker_pid:'')+'</td><td class="n">'+sec(w.sec)+'</td><td class="n">'+(w.max_sec?sec(w.max_sec):'')+'</td></tr>'));
  $('bLock').innerHTML = tbl(KO?['파일','PID','주인','시작','인자','띄운 쪽']:['File','PID','Owner','Started','Args','Started by'], (d.locks||[]).map(l=>'<tr><td>'+esc(l.file)+'</td><td class="n">'+(l.pid||'')+'</td><td>'+(l.alive===null?'':(l.alive?(KO?'실행 중':'alive'):'<span style="color:var(--bad)">'+(KO?'프로세스 없음':'dead')+'</span>'))+'</td><td>'+esc(fmtD(l.started,true))+'</td><td>'+esc(l.args)+'</td><td title="'+esc(l.chain||'')+'">'+esc(l.parent?(l.parent+(l.ppid?' ('+l.ppid+')':'')):'')+'</td></tr>'));
  const L=d.load||{};
  const gz=(name,val,pct,mark,cls,sub)=>'<div class="gz '+cls+'"><div class="gh"><b>'+name+'</b><span class="gv">'+val+'</span><span class="gs">'+sub+'</span></div><div class="bar"><i style="width:'+Math.max(0,Math.min(100,pct))+'%"></i>'+(mark!=null?'<u style="left:'+mark+'%"></u>':'')+'</div></div>';
  const cm=cpuMain(L); const cpuC=cm.v==null?'na':cm.v>=80?'bad':cm.v>=65?'warn':''; const memUsed=L.memTotalMB?Math.round(100*(1-L.memFreeMB/L.memTotalMB)):0; const memMark=L.memTotalMB?Math.round(100*(1-3072/L.memTotalMB)):null; const memC=L.memFreeMB==null?'na':L.memFreeMB<3072?'bad':L.memFreeMB<4608?'warn':'';
  const tcpC=L.tcp==null?'na':L.tcp>=14000?'bad':L.tcp>=12000?'warn':'';
  $('bLoad').innerHTML = gz('CPU',cm.v==null?(KO?'미측정':'n/a'):cm.v+'%',cm.v||0,80,cpuC,(KO?'입장 기준 < 80%':'admit < 80%')+cm.sub)
    +gz(KO?'메모리':'Memory',L.memFreeMB!=null?(KO?'여유 ':'free ')+L.memFreeMB.toLocaleString()+' MB':'',memUsed,memMark,memC,(KO?'입장 기준 여유 ≥ 3,072 MB · 전체 ':'admit free ≥ 3,072 MB · total ')+(L.memTotalMB||0).toLocaleString()+' MB')
    +gz(KO?'TCP 연결 수':'TCP connections',L.tcp==null?(KO?'미측정':'n/a'):L.tcp.toLocaleString(),L.tcp==null?0:100*L.tcp/16000,75,tcpC,(KO?'경고 12,000 · E2E 중단 14,000':'warn 12,000 · abort 14,000')+(L.tcpAt?' · '+hm(L.tcpAt):''))
    +(function(){ const w=aiWk(L); return gz(KO?'AI 주간 한도':'AI weekly limit',w?w.pct+'%':(KO?'미측정':'n/a'),w?w.pct:0,80,w?w.cls:'na',w?esc(w.sub):(KO?'AI 실행 기록 없음':'no AI run log')); })();
  lastBoard=d; paintKpi();
}
let lastBoard=null;
// 2026-11-26 개선안 20261126164446_VISION: 요약 맨 위 '사람 확인 필요' 줄 = need-user 사건 1줄(push 실패면 원인, HTTP 응답, 미push 커밋 수) + 다음 행동 1줄.
//   줄이 보이면(요약 탭, 창 보임) 사건에 보인 시각을 남김(orch:needShown, 처음 1번만) = 자가진단 U3 가 알림 여부를 나눔
let needTop=[];
// 2026-12-07 토큰 보완 2: 맥락이 기준을 넘은 사람 세션(데스크톱, VS Code). 단추 1번 = 넘겨주기 문서 + 새 대화 열고 이어받기 글 채움. 보내기 = 사람 승인
let longSes=[];
/* 2026-12-08 사용자 '새대화 옮기기 alert 이 보이지만 원하지 않을때 보류(알림에서 빼고 1시간 뒤 다시 확인)', '옮길 필요가 없으면 지우기나 새 세션'.
   지우기 = 같은 대화 창에서 앞 내용을 비움(VMA, VMU 는 그 창을 새 세션으로, 데스크톱, VS Code 는 /clear 복사 뒤 사람이 붙여 넣고 보냄). 새 세션 = 이전 대화는 그대로 두고 빈 새 대화를 엶. 둘 다 넘겨주기 문서 없음 */
/* 2026-12-16 R487(20261213062735_SELF): 긴 대화 선택지 결과 글 상수. 단추 title 과 PULSE 팝업 ja-o 목록이 같은 글을 씀 */
const LONG_ACT={go:['새 대화로 옮기기','Move to new session','기록에서 요청, 작업 목록, 고친 파일, 마지막 답변을 뽑아 넘겨주기 문서를 만들고(AI 호출 없음) 새 대화에 이어받기 글을 채움. 이전 대화는 닫지 않음','Builds a handover file from the transcript (no AI call) and opens a new session with the handover message filled in. The old session stays open'],
  snooze:['보류','Snooze','알림에서 빼고 1시간 뒤 다시 확인','Hide now, check again in 1 hour'],
  clear:['지우기','Clear','같은 대화 창에서 앞 내용을 비우고 새로 시작. 앞 대화는 넘기지 않음(VMA, VMU = 그 창을 새 세션으로, 데스크톱, VS Code = /clear 를 복사하니 그 대화에 붙여 넣고 보냄)','Clear this conversation in place (VMA/VMU: new session in the same window; Desktop/VS Code: /clear copied, paste and send it there)'],
  new:['새 세션','New session','이전 대화는 그대로 두고 빈 새 대화를 엶. 앞 대화는 넘기지 않음','Open an empty new session; the old one stays as is']};
function longBtns(i,attr){ const b=function(act){ const d=LONG_ACT[act]; return '<button class="sec" '+attr+'="'+i+'" data-act="'+act+'" title="'+esc(KO?d[2]:d[3])+'">'+(KO?d[0]:d[1])+'</button>'; };
  return b('snooze')+b('clear')+b('new'); }
function longOpts(){ return '<div class="ja-o">'+['go','snooze','clear','new'].map(function(a){ const d=LONG_ACT[a]; return '<div><b>'+esc((KO?d[0]:d[1])+(a==='go'?(KO?'(권장)':' (recommended)'):''))+'</b>: '+esc(KO?d[2]:d[3])+'</div>'; }).join('')+'</div>'; }
function longAct(r,act){ const t=act==='snooze'?'orch:longSnooze':act==='clear'?'orch:longClear':'orch:longNew'; vscode.postMessage({type:t,file:r.file,entrypoint:r.entrypoint,cwd:r.cwd||'',wb:r.wb}); }
function paintLong(){ const b=$('bLong'); if(!b) return; if(!longSes.length){ b.hidden=true; b.innerHTML=''; jvAsk(); longShownReport(); return; } b.hidden=false; const k=function(n){ return Math.round(n/1000)+'K'; };
  b.innerHTML='<div class="nh">'+(KO?'긴 대화 '+longSes.length+'건. 응답마다 앞 내용 전체를 다시 읽음, 새 대화로 옮기면 응답 1번 비용이 줄어듦':'Long sessions '+longSes.length+'. Each reply re-reads the whole context; a new session costs less per reply')+(longSes.length>1?' <button class="sec" data-lall="snooze" title="'+esc(KO?LONG_ACT.snooze[2]:LONG_ACT.snooze[3])+'">'+(KO?'일괄 ':'All: ')+(KO?LONG_ACT.snooze[0]:LONG_ACT.snooze[1])+'</button>':'')+'</div>'+longSes.map(function(x,i){ const nm=x.title||String(x.id).slice(0,8); const ep=x.entrypoint==='vm'?(x.win||'VMA'):x.entrypoint==='claude-vscode'?'VS Code':(KO?'데스크톱':'Desktop'); return '<div class="nr" title="'+esc(nm+' · '+ep+' · '+x.ctx.toLocaleString()+(KO?' 토큰 · 기준 ':' tokens · limit ')+x.limit.toLocaleString()+(x.prompt?' · '+x.prompt:'')+' · '+x.id)+'"><span>'+esc(ep+' '+nm+' '+(KO?'맥락 ':'context ')+k(x.ctx)+' / '+k(x.limit))+'</span><button class="sec" data-ho="'+i+'" title="'+esc(KO?'누르면 기록에서 요청, 작업 목록, 고친 파일, 마지막 답변을 뽑아 넘겨주기 문서를 만들고(AI 호출 없음), '+ep+' 에 새 대화를 열어 이어받기 글을 채움. 새 대화에서 글을 보내면 옮겨짐. 이전 대화는 닫지 않음':'Builds a handover file from the transcript (no AI call) and opens a new '+ep+' session with the handover message filled in. Sending it moves the work; the old session stays open')+'">'+(KO?'새 대화로 옮기기':'Move to new session')+'</button>'+longBtns(i,'data-lx')+'</div>'; }).join('');
  /* 20261213054349_SELF(R570): 긴 대화 일괄 보류 */ b.querySelectorAll('[data-lall]').forEach(function(x){ x.onclick=function(){ longSes.forEach(function(r){ longAct(r,'snooze'); }); longSes=[]; paintLong(); }; });
  b.querySelectorAll('[data-lx]').forEach(function(x){ x.onclick=function(){ const r=longSes[Number(x.dataset.lx)]; if(!r) return; x.disabled=true; longAct(r,x.dataset.act); setTimeout(function(){ x.disabled=false; },5000); }; });
  b.querySelectorAll('[data-ho]').forEach(function(x){ x.onclick=function(){ const r=longSes[Number(x.dataset.ho)]; if(!r) return; x.disabled=true; vscode.postMessage({type:'orch:handover',file:r.file,ctx:r.ctx,entrypoint:r.entrypoint,cwd:r.cwd||'',wb:r.wb}); setTimeout(function(){ x.disabled=false; },5000); }; }); jvAsk(); longShownReport(); }
/* 개선안 20261217035720_SELF(U86 표시): 그린 긴 대화 안내를 보고. received = 받은 건수, shown = 상단 bLong 보임(ORBIT 모드는 가려짐), popup = ORBIT 팝업 열림, visible = 창 보임. 같은 값은 60초에 1번 */
let longSent={k:'',t:0};
function longShownReport(){ try{ const b=$('bLong'); const shown=!!b&&!b.hidden&&!document.body.classList.contains('jv'); const p=document.getElementById('jvAsk'); const popup=!!p&&p.classList.contains('on'); const visible=document.visibilityState!=='hidden'; const received=longSes.length; const k=received+'|'+shown+'|'+popup+'|'+visible; const t=Date.now(); if(longSent.k===k&&t-longSent.t<60000) return; longSent={k:k,t:t}; vscode.postMessage({type:'orch:uiStat',tab:'long',received:received,shown:shown,popup:popup,visible:visible}); }catch(e){} }
/* 2026-12-10 사용자 지시 '사람 확인 필요 항목을 확인처리, 제거, 보류 단추. 확인 = 창 이동 없이 작업 실행하고 줄에서 뺌. 일괄 제거, 일괄 보류, 일괄 확인. 보류 = 1시간 뒤 다시 알림'
   확인 = 에이전트 조치 대기열(사건 탭 '에이전트 조치' 와 같음), 보류 = 1시간 줄에서 뺌(시각 지나면 VMO 가 다시 올림), 제거 = 사건 닫음. 누르면 이 창 목록에서 바로 빼고 VM 이 새 목록을 다시 보냄 */
const NEED_ACT={confirm:['확인','Confirm','창 이동 없이 이 건의 조치를 VMO 에이전트 대기열에 넣어 실행하고 이 줄에서 뺌','Run the fix via the VMO agent queue without switching tabs, and drop it from this list'],snooze:['보류','Snooze','이 줄에서 빼고 1시간 뒤 다시 알림','Hide now, remind again in 1 hour'],remove:['제거','Remove','사건을 닫고 이 줄에서 뺌. 조치는 하지 않음','Close the event without a fix']};
function needBtn(act,attr,v,all){ const d=NEED_ACT[act]; return '<button class="'+(act==='confirm'?'':'sec')+'" '+attr+'="'+esc(v)+'" data-act="'+act+'" title="'+esc(KO?d[2]:d[3])+'">'+(all?(KO?'일괄 ':'All: '):'')+(KO?d[0]:d[1])+'</button>'; }
/* 2026-12-13 R487: PULSE 팝업 사람 확인 건 아래에 선택지마다 고르면 바뀌는 결과 1줄. 권장 = 확인 */
function needOpts(){ const L=['confirm','snooze','remove'].map(function(a){ const d=NEED_ACT[a]; return [(KO?d[0]:d[1])+(a==='confirm'?(KO?'(권장)':' (recommended)'):''),KO?d[2]:d[3]]; });
  L.push(KO?['사건 보기','팝업을 닫고 사건 목록을 엶. 이 건은 팝업에 다시 뜨지 않음']:['Open event','Close this popup and open the event list. This item will not pop up again'],KO?['나중에','보류와 같음. 이 줄에서 빼고 1시간 뒤 다시 알림']:['Later','Same as Snooze. Hide now, remind again in 1 hour']);
  return '<div class="ja-o">'+L.map(function(o){ return '<div><b>'+esc(o[0])+'</b>: '+esc(o[1])+'</div>'; }).join('')+'</div>'; }
function needAct(ids,act){ ids=ids.filter(Boolean); if(!ids.length||!NEED_ACT[act]) return; vscode.postMessage({type:'orch:needAct',ids:ids,act:act}); const set=new Set(ids); needTop=needTop.filter(function(x){ return !set.has(x.id); }); paintNeed(); }
function paintNeed(){ const b=$('bNeed'); if(!b) return; if(!needTop.length){ b.hidden=true; b.innerHTML=''; jvAsk(); return; } b.hidden=false; const kf=kbGet('bNeed'), sy=b.scrollTop;
  b.innerHTML='<div class="nh"><span class="nhs">'+(KO?'확인 필요 ':'Needs you ')+needTop.length+(KO?'건':'')+'</span>'+(needTop.length>1?needBtn('confirm','data-nall','1',1)+needBtn('snooze','data-nall','1',1)+needBtn('remove','data-nall','1',1):'')+'</div>'+needTop.map(function(x){ return '<div class="nr" tabindex="0" role="button" data-inc="'+esc(x.id)+'" title="'+esc(x.line+' · '+(KO?'다음 행동: ':'Next: ')+x.next+' · '+x.id)+'"><span>'+esc(x.line)+'</span><span class="nn">'+(KO?'다음 행동: ':'Next: ')+esc(x.next)+'</span><div class="nb">'+needBtn('confirm','data-na',x.id)+needBtn('snooze','data-na',x.id)+needBtn('remove','data-na',x.id)+'</div></div>'; }).join('');
  b.querySelectorAll('[data-inc]').forEach(function(r){ r.onclick=function(e){ if(e.target&&e.target.closest&&e.target.closest('button')) return; show('inc'); }; }); b.querySelectorAll('[data-na]').forEach(function(x){ x.onclick=function(e){ e.stopPropagation(); needAct([x.dataset.na],x.dataset.act); }; }); b.querySelectorAll('[data-nall]').forEach(function(x){ x.onclick=function(e){ e.stopPropagation(); needAct(needTop.map(function(y){ return y.id; }),x.dataset.act); }; }); kbBack(kf); b.scrollTop=sy;
  const ids=needTop.filter(function(x){ return !x.shownAt; }).map(function(x){ return x.id; });
  if(ids.length&&cur==='board'&&document.visibilityState!=='hidden'){ vscode.postMessage({type:'orch:needShown',ids:ids}); needTop.forEach(function(x){ if(!x.shownAt) x.shownAt='sent'; }); } jvAsk(); }
// 2026-12-08 사용자 지시 '옮기기 등 사용자 승인 대상의 경우 올빗 모드에서도 팝업으로 사용자 승인 받도록': ORBIT 모드(body.jv)에서는 bLong, bNeed 가 안 보이므로
//   새 긴 대화(옮기기), 사람 확인 필요 건을 팝업으로 띄움. 단추 = 새 대화로 옮기기 또는 사건 보기, 나중에. 나중에 고른 건은 vscode 상태 jvAskSeen 에 남겨 다시 띄우지 않음(일반 모드 목록에는 그대로 보임)
function jvAsk(){ let b=document.getElementById('jvAsk'); /* 실행 중 만드는 칸이라 HTML 에 없음 */ if(!document.body.classList.contains('jv')){ if(b) b.classList.remove('on'); return; }
  let st={}; try{ st=vscode.getState()||{}; }catch(e){} const seen=new Set(st.jvAskSeen||[]); const rows=[];
  longSes.forEach(function(x){ const k='L:'+x.id; if(!seen.has(k)) rows.push({k:k,kind:'long',x:x}); }); needTop.forEach(function(x){ const k='N:'+x.id+(x.snoozeN?':'+x.snoozeN:''); if(!seen.has(k)) rows.push({k:k,kind:'need',x:x}); });
  if(!rows.length){ if(b){ b.classList.remove('on'); b.dataset.keys=''; } return; }
  if(!b){ b=document.createElement('div'); b.id='jvAsk'; b.setAttribute('role','dialog'); b.setAttribute('aria-modal','true'); document.body.appendChild(b); }
  const keys=rows.map(function(r){ return r.k; }).join('|'); if(b.dataset.keys===keys&&b.classList.contains('on')) return; b.dataset.keys=keys;
  const sv=function(k){ seen.add(k); let s2={}; try{ s2=vscode.getState()||{}; }catch(e){} try{ vscode.setState(Object.assign({},s2,{jvAskSeen:Array.from(seen).slice(-300)})); }catch(e){} };
  const kk=function(n){ return Math.round(n/1000)+'K'; };
  /* 20261213054349_SELF(R570): 사람 확인 건 2건 이상이면 일괄 확인, 보류, 제거 */ const nIds=rows.filter(function(r){ return r.kind==='need'; }).map(function(r){ return r.x.id; });
  b.innerHTML='<div class="ja-pop"><div class="ja-h">'+(KO?'사용자 승인 필요 '+rows.length+'건':'Needs your approval: '+rows.length)+(nIds.length>1?' '+needBtn('confirm','data-jall','1',1)+needBtn('snooze','data-jall','1',1)+needBtn('remove','data-jall','1',1):'')+'</div>'+rows.map(function(r,n){ const x=r.x;
    if(r.kind==='long'){ const nm=x.title||String(x.id).slice(0,8); const ep=x.entrypoint==='vm'?(x.win||'VMA'):x.entrypoint==='claude-vscode'?'VS Code':(KO?'데스크톱':'Desktop');
      return '<div class="ja-r" title="'+esc(nm+' · '+ep+' · '+x.id)+'"><span>'+esc((KO?'긴 대화 ':'Long session ')+ep+' '+nm+' '+kk(x.ctx)+' / '+kk(x.limit))+'</span><button data-ja="'+n+'" data-act="go" title="'+esc(KO?LONG_ACT.go[2]:LONG_ACT.go[3])+'">'+(KO?LONG_ACT.go[0]:LONG_ACT.go[1])+'</button>'+longBtns(n,'data-ja')+'</div>'+longOpts(); }
    return '<div class="ja-r" title="'+esc(x.line+' · '+x.id)+'"><span>'+esc(x.line+' · '+(KO?'다음 행동: ':'Next: ')+x.next)+'</span>'+needBtn('confirm','data-ja',String(n))+needBtn('snooze','data-ja',String(n))+needBtn('remove','data-ja',String(n))+'<button class="sec" data-ja="'+n+'" data-act="go">'+(KO?'사건 보기':'Open event')+'</button><button class="sec" data-ja="'+n+'" data-act="later">'+(KO?'나중에':'Later')+'</button></div>'+needOpts(); }).join('')
    +'<div class="ja-b"><button class="sec" id="jvAskAll">'+(KO?'모두 나중에':'Later for all')+'</button></div></div>';
  b.classList.add('on');
  b.querySelectorAll('[data-ja]').forEach(function(btn){ btn.onclick=function(){ const r=rows[Number(btn.dataset.ja)]; if(!r) return;
    // 2026-12-13 R530: 긴 대화 보류, 지우기, 새 세션은 jvAskSeen 에 남기지 않음. 이 창 목록에서만 빼고, VM 이 보류 1시간 뒤 같은 세션을 다시 보내면 팝업이 다시 뜸
    if(r.kind==='long'&&/^(snooze|clear|new)$/.test(btn.dataset.act)){ longAct(r.x,btn.dataset.act); longSes=longSes.filter(function(y){ return y.id!==r.x.id; }); b.dataset.keys=''; paintLong(); jvAsk(); return; }
    // 20261213045604_SELF: 새 대화로 옮기기도 jvAskSeen 에 남기지 않음. workbench.js orch:handover 는 이전 대화를 다시 쓰면 다시 알리므로 그때 팝업이 다시 떠야 함
    if(r.kind==='long'&&btn.dataset.act==='go'){ vscode.postMessage({type:'orch:handover',file:r.x.file,ctx:r.x.ctx,entrypoint:r.x.entrypoint,cwd:r.x.cwd||'',wb:r.x.wb}); longSes=longSes.filter(function(y){ return y.id!==r.x.id; }); b.dataset.keys=''; paintLong(); jvAsk(); return; }
    sv(r.k);
    /* 20261213054349_SELF(R570): 사람 확인 건의 나중에 = 보류(1시간 뒤 다시 알림) */ const na=r.kind==='need'&&btn.dataset.act==='later'?'snooze':btn.dataset.act;
    if(r.kind==='need'&&NEED_ACT[na]){ needAct([r.x.id],na); b.dataset.keys=''; jvAsk(); return; }
    if(btn.dataset.act==='go'){ if(r.kind==='long'){ vscode.postMessage({type:'orch:handover',file:r.x.file,ctx:r.x.ctx,entrypoint:r.x.entrypoint,cwd:r.x.cwd||'',wb:r.x.wb}); } else { b.classList.remove('on'); b.dataset.keys=''; if(typeof window.jvRunCmd==='function') window.jvRunCmd(KO?'사건':'incident',false); return; } }
    b.dataset.keys=''; jvAsk(); }; });
  // 20261213045604_SELF: 모두 나중에(Esc)는 사람 확인 건만 jvAskSeen 에 남김. 긴 대화는 1시간 보류만 보내고 이 창 목록에서 뺌(VM 이 다시 보내면 팝업 다시 뜸)
  b.querySelectorAll('[data-jall]').forEach(function(btn){ btn.onclick=function(){ rows.forEach(function(r){ if(r.kind==='need') sv(r.k); }); needAct(nIds,btn.dataset.act); b.dataset.keys=''; jvAsk(); }; });
  // 20261213054349_SELF(R570): 모두 나중에 = 사람 확인 건도 보류(1시간 뒤 다시 알림, 보류 횟수가 키에 붙어 다시 뜸)
  const all=function(){ let lg=0; rows.forEach(function(r){ if(r.kind==='long'){ longAct(r.x,'snooze'); longSes=longSes.filter(function(y){ return y.id!==r.x.id; }); lg++; } else sv(r.k); }); b.classList.remove('on'); b.dataset.keys=''; if(lg) paintLong(); if(nIds.length) needAct(nIds,'snooze'); }; const ab=b.querySelector('#jvAskAll'); if(ab) ab.onclick=all; b.onkeydown=function(e){ if(e.key==='Escape') all(); };
  const f=b.querySelector('[data-act="go"]'); if(f) f.focus(); }
window.jvAskCheck=jvAsk;
// 2026-12-08 VMO Role 화면(orch-roles.js). 사용자 'vmo 에도 역할별 업무진행이 한눈에', 'Role 별 세로로 나열': 상황판 Role 줄(bRole) + Role 탭(rCards, Role 을 위에서 아래로 쌓고 각 Role 작업은 그 아래, 12-08 11시 '밑으로 나열') + 탭 건수(roleN)
//   작업 넣기, 담당자 수 단추 없음(사용자: 작업 넣기는 VMA, VMW, VMU 에서 · 인원은 작업에 따라 자동). Role 은 스스로 점검해 문제를 찾아 자기 줄에 넣음
let roleV=null;
function roleName(r){ return r.en||r.ko; } // 2026-12-08 사용자 'Role 명칭도 영문으로'
function roleTm(s){ return String(s||'').slice(11,16); }
function roleCnt(r){ const n=r.n||{}; return '<span class="run">'+(KO?'진행 ':'run ')+(n.run||0)+'</span><span>'+(KO?'대기 ':'wait ')+(n.wait||0)+'</span><span>'+(KO?'완료 ':'done ')+(n.done||0)+'</span>'+(n.batch?'<span>BATCH '+n.batch+'</span>':'')+(n.fail?'<span class="bad">'+(KO?'실패 ':'fail ')+n.fail+'</span>':'')+(n.timeout?'<span class="rhold">'+(KO?'시간 초과 보류 ':'timeout hold ')+n.timeout+'</span>':''); }
// 개선안 20261216122404_SELF: orch-roles.js view() 의 timeoutHold(시간 초과 보류 작업) 목록과 다시 단추. 다시 = 기존 data-rx retry(orch:roleTask)
function roleToHold(r){ const a=r.timeoutHold||[]; if(!a.length) return ''; return '<div class="rpend rtohold"><b>'+(KO?'시간 초과 보류 '+a.length+'건':'Timeout hold '+a.length)+'</b>'+a.map(function(t){ return '<div class="rt"><span class="rtt" title="'+esc(t.id+(t.kind?' · '+t.kind:'')+(t.spentSec?' · '+t.spentSec+(KO?'초':'s'):'')+(t.result?' · '+t.result:''))+'">'+esc(t.title)+'</span><button class="sec" data-rx="retry" data-rk="'+esc(r.k)+'" data-id="'+esc(t.id)+'">'+(KO?'다시':'Retry')+'</button></div>'; }).join('')+'</div>'; }
function roleScanTx(r){ const s=r.scan||{}; if(!s.on) return KO?'스스로 점검 꺼짐':'Self check off'; if(s.running) return KO?'스스로 점검 중':'Checking now';
  return (s.lastEnd?((KO?'점검 ':'Checked ')+roleTm(s.lastEnd)+(s.lastOk?' · '+(KO?'찾음 ':'found ')+(s.lastN||0):' · '+(KO?'실패':'failed'))):(KO?'점검 전':'Not checked yet'))+' · '+(KO?'다음 ':'next ')+(s.next==='곧'?(KO?'곧':'soon'):roleTm(s.next)); }
// 2026-12-08 사용자 지시: Overview Role 칩 = 건수만 (진행/대기/완료), 마우스를 올리면 '진행 0 / 대기 0 / 완료 0'. BATCH, 실패, 승인, 점검 중도 툴팁에
function roleChipTip(r,pd){ const n=r.n||{}; return (KO?'진행 ':'run ')+(n.run||0)+' / '+(KO?'대기 ':'wait ')+(n.wait||0)+' / '+(KO?'완료 ':'done ')+(n.done||0)+(n.batch?' / BATCH '+n.batch:'')+(n.fail?' / '+(KO?'실패 ':'fail ')+n.fail:'')+(pd?' / '+(KO?'승인 ':'approve ')+pd:'')+(r.scan&&r.scan.running?' / '+(KO?'점검 중':'checking'):''); }
function paintRoles(){ const v=roleV; if(!v||!Array.isArray(v.roles)) return;
  const bar=$('bRole'); if(bar){ const box=$('bRoleBox'); if(box) box.hidden=false; /* 2026-12-08 사용자 'Role 별 진행현황을 하나의 Board 로 묶어서': 칩을 상황판 칸 1개 안에 둠 */ const sm=$('bRoleN'); if(sm){ const t=v.roles.reduce(function(a,r){ const n=r.n||{}; a[0]+=n.run||0; a[1]+=n.wait||0; a[2]+=n.done||0; return a; },[0,0,0]); sm.textContent=' ('+t.join('/')+')'; sm.title=(KO?'전체 진행 ':'all run ')+t[0]+' / '+(KO?'대기 ':'wait ')+t[1]+' / '+(KO?'완료 ':'done ')+t[2]; }
    bar.innerHTML=v.roles.map(function(r){ const n=r.n||{}; const pd=(r.pending||[]).length; return '<button class="rchip'+((n.run||0)>0||(r.scan&&r.scan.running)?' on':'')+'" data-rg="'+esc(r.k)+'" title="'+esc(roleChipTip(r,pd))+'"><b>'+esc(roleName(r))+'</b>'+(r.paused?'<span>'+(KO?'멈춤':'paused')+'</span>':'')+'<span class="rn'+((n.run||0)>0?' run':'')+(n.fail?' bad':'')+'" title="'+esc(roleChipTip(r,pd))+'">('+(n.run||0)+'/'+(n.wait||0)+'/'+(n.done||0)+')</span>'+'</button>'; }).join(''); // 2026-12-08 사용자 지시: Overview Role 줄에 인원수, 'AI 주간 한도 멈춤' 글 안 보임(Role 탭 머리에는 남김)
    bar.querySelectorAll('[data-rg]').forEach(function(b){ b.onclick=function(){ show('role'); }; }); }
  const tot=v.roles.reduce(function(a,r){ return a+((r.n&&r.n.run)||0); },0); const ch=$('roleN'); if(ch){ ch.style.display=tot?'':'none'; ch.textContent=String(tot); }
  const hd=$('rHold'); if(hd) hd.textContent=v.hold?((KO?'멈춤: ':'Held: ')+v.hold):''; const sm=$('rSum'); if(sm) sm.textContent=(KO?'동시 실행 ':'Running ')+v.running+' / '+v.max;
  const box=$('rCards'); if(!box) return;
  box.innerHTML=v.roles.map(function(r){ const sk=(r.skills||[]).map(function(s){ return '<span class="rsk1'+(s.installed===false?' off':'')+'" title="'+esc((s.installed===false?(KO?'설치 안 됨':'not installed'):(s.source||(KO?'설치됨':'installed')))+(s.uses?' · '+s.uses+(KO?'회 사용':' uses'):''))+'">'+esc(s.name)+'</span>'; }).join('');
    const pd=(r.pending||[]).map(function(p){ return '<div class="rpend">'+(KO?'스킬 설치 승인 대기: ':'Skill install needs approval: ')+esc(p.pkg)+(p.installs?' ('+esc(p.installs)+')':'')+' <button data-rs="install" data-rk="'+esc(r.k)+'" data-pkg="'+esc(p.pkg)+'">'+(KO?'설치':'Install')+'</button><button class="sec" data-rs="reject" data-rk="'+esc(r.k)+'" data-pkg="'+esc(p.pkg)+'">'+(KO?'거절':'Reject')+'</button></div>'; }).join('');
    const ls=(r.recent||[]).length?(r.recent||[]).map(function(t){ const on=/^(run|classify|split)$/.test(t.status);
      return '<div class="rtask'+(on?' on':'')+'"><div class="rt"><span class="rst s-'+esc(t.status)+'">'+esc(KO?t.statusKo:t.status)+'</span>'+(t.parent?'<span class="rpm" title="'+esc((KO?'PM 이 나눈 작업: ':'Split by PM: ')+t.parent)+'">PM</span>':'')+(t.from==='self'?'<span class="rpm" title="'+esc(KO?'스스로 점검에서 찾은 작업':'Found by self check')+'">'+(KO?'점검':'self')+'</span>':'')+(t.from==='self-cap'?'<span class="rpm" title="'+esc(KO?'기능 점검에서 찾은, 없는 기능을 만드는 작업':'Builds a missing tool found by the capability check')+'">'+(KO?'기능':'tool')+'</span>':'')+'<span class="rtt" title="'+esc(t.id+' · '+t.at+(t.endAt?' ~ '+t.endAt:'')+(t.batchId?' · '+t.batchId:'')+(t.result?' · '+t.result:''))+'">'+esc(t.title)+'</span></div>'
        +(t.result?'<div class="rres">'+esc(String(t.result).slice(0,140))+'</div>':'')
        +'<div class="rbtn"><small>'+esc(roleTm(t.at))+(t.endAt?' ~ '+esc(roleTm(t.endAt)):'')+'</small>'+(/^(run|classify|split)$/.test(t.status)?'<button class="sec" data-rx="stop" data-rk="'+esc(r.k)+'" data-id="'+esc(t.id)+'">'+(KO?'중지':'Stop')+'</button>':'')+(/^(fail|stop|hold)$/.test(t.status)?'<button class="sec" data-rx="retry" data-rk="'+esc(r.k)+'" data-id="'+esc(t.id)+'">'+(KO?'다시':'Retry')+'</button>':'')+(t.logFile?'<button class="sec" data-rx="log" data-f="'+esc(t.logFile)+'">Log</button>':'')+'</div></div>'; }).join(''):'<div class="empty">'+(KO?'작업 없음':'No tasks')+'</div>';
    return '<section class="panel glass rlane'+(((r.n&&r.n.run)||0)>0||(r.scan&&r.scan.running)?' on':'')+'"><h2 title="'+esc(r.duty)+'">'+esc(roleName(r))+'<span class="a-sp"></span><small>'+(r.paused?(KO?'멈춤':'paused'):(KO?'담당 ':'workers ')+(r.busy||0)+' / '+r.workerMax+(KO?' 자동':' auto'))+'</small></h2>'
      +'<div class="rduty">'+esc(r.duty)+'</div><div class="rcnt">'+roleCnt(r)+'</div>'
      +'<div class="rscan" title="'+esc((r.scan&&r.scan.focus)||'')+((r.scan&&r.scan.lastWhy)?' · '+r.scan.lastWhy:'')+'"><span>'+esc(roleScanTx(r))+'</span><button class="sec" data-rsc="'+esc(r.k)+'"'+(r.scan&&r.scan.running?' disabled':'')+' title="'+esc(KO?'간격과 관계없이 지금 스스로 점검':'Run the self check now')+'">'+(KO?'지금 점검':'Check now')+'</button></div>'
      +(r.k==='consultant'?'<div class="rcons" id="rCons"></div><div class="rcons rconsh" id="rConsHist"></div>':'')+'<div class="rsk">'+sk+'</div>'+((r.caps||[]).length||r.capOpen?'<div class="rsk rcap"><span class="rcapl">'+(KO?'기능':'Tools')+'</span>'+(r.caps||[]).map(function(c){ return '<span class="rsk1" title="'+esc(c.name+(c.files&&c.files.length?' · '+c.files.join(', '):'')+(c.at?' · '+c.at:''))+'">'+esc(c.topic)+'</span>'; }).join('')+(r.capOpen?'<span class="rsk1 off" title="'+esc(KO?'만드는 중인 기능 작업':'Tool tasks in progress')+'">+'+r.capOpen+'</span>':'')+'</div>':'')+pd+roleToHold(r)+'<div class="rlist">'+ls+'</div></section>'; }).join('');
  rcPaint();
  box.querySelectorAll('[data-rsc]').forEach(function(b){ b.onclick=function(){ b.disabled=true; vscode.postMessage({type:'orch:roleScan',role:b.dataset.rsc}); }; });
  box.querySelectorAll('[data-rs]').forEach(function(b){ b.onclick=function(){ b.disabled=true; vscode.postMessage({type:'orch:roleSkill',act:b.dataset.rs,role:b.dataset.rk,pkg:b.dataset.pkg}); }; });
  box.querySelectorAll('[data-rx]').forEach(function(b){ b.onclick=function(){ if(b.dataset.rx==='log') vscode.postMessage({type:'orch:roleLog',file:b.dataset.f}); else { b.disabled=true; vscode.postMessage({type:'orch:roleTask',act:b.dataset.rx,role:b.dataset.rk,id:b.dataset.id}); } }; }); }
// 개선안 20261130215842_VISION_2: '엔진 점검' 줄 = 막힘일 때만(통과면 숨김). 자료 = selfcheck status.engine, 사건 상태는 사건 목록의 값
function engLine(x,list){ const i=(list||[]).find(function(v){ return v.id===x.inc; }); const st=i?i.status:(x.incStatus||''); return {st:st,next:/^(open|acting)$/.test(st)?(KO?'자동 진단 중, 누르면 사건 열기':'diagnosing, click to open'):x.inc?(KO?'사건 열기':'open incident'):(KO?'자가진단 열기':'open self check')}; }
function paintEng(){ const b=$('bEng'); if(!b) return; const x=scSt&&scSt.engine; if(!x){ b.hidden=true; b.innerHTML=''; return; } const kf=kbGet('bEng'); const l=engLine(x,incs); b.hidden=false;
  b.innerHTML='<div class="nr" tabindex="0" role="button" data-inc="'+esc(x.inc||'engine')+'" title="'+esc((x.check||'')+' '+(x.cause||''))+'"><span><b class="nh">'+(KO?'엔진 점검 막힘':'Engine check blocked')+'</b> '+esc(x.check||'')+(x.n>1?' '+(KO?'외 ':'+')+(x.n-1)+(KO?'건':''):'')+': '+esc(x.cause||'')+'</span><span class="nn">'+(KO?'잰 시각 ':'measured ')+esc(fmtD(x.at,true))+' · '+(KO?'다음 행동: ':'Next: ')+esc(l.next)+'</span></div>';
  b.querySelector('.nr').onclick=function(){ show(x.inc?'inc':'self'); }; kbBack(kf); }
function paintKpi(){ const d=lastBoard||{}; const run=(d.jobs||[]).length+(d.chains||[]).length+(d.claudes||[]).filter(c=>!(d.chains||[]).some(x=>x.wb===c.wb&&x.screen===c.screen)).length+(d.procs||[]).filter(p=>!(d.chains||[]).some(x=>x.wb===p.wb&&x.screen===p.screen)).length;
  const cl=(d.claudes||[]).length, wt=(d.waits||[]).length; const wmax=(d.waits||[]).reduce((a,w)=>Math.max(a,w.sec||0),0);
  const io=incs.filter(x=>x.status==='open'||(x.status==='acting'&&!x.wait)).length, iw=incs.filter(x=>x.status==='acting'&&!!x.wait).length /* 개선안 20261214230649_VISION: 개선안 반영 대기 따로 셈 */, iu=incs.filter(x=>x.status==='need-user'&&!x.userAsked).length, ia=incs.filter(x=>x.status==='need-user'&&!!x.userAsked).length, pp=props.filter(x=>x.status==='pending').length; /* R356 2026-12-02: 조치를 지시한 사람 확인 건(userAsked)은 사용자 확인 수와 경고 색에서 빼고 조치 지시 수로 따로 셈 */
  const k=(cls,label,val,sub,tab)=>'<div class="kpi '+cls+'"'+(tab?' tabindex="0" role="button" data-go="'+tab+'" style="cursor:pointer"':'')+'><span class="kl">'+label+'</span><span class="kv">'+val+'</span><span class="ks">'+sub+'</span></div>';
  $('bKpi').innerHTML = k(run?'on':'',KO?'실행 중':'Running',run,(d.chains||[]).length?(KO?'체인 ':'chains ')+(d.chains||[]).length+((d.jobs||[]).length?' · VMW '+(d.jobs||[]).length:''):(KO?'실행 중인 체인 없음':'no chains'))
    +k(cl?'on':'','AI Agent',cl,cl?(d.claudes||[]).map(c=>c.screen||(c.wb===0?'VMO':'')).filter(Boolean).join(', ')||(KO?'세션 실행 중':'sessions'):(KO?'실행 중인 세션 없음':'no sessions'))
    +k(wmax>600?'warn':'',KO?'대기':'Waiting',wt,wt?(KO?'가장 오래 ':'longest ')+sec(wmax):(KO?'대기 없음':'none'))
    +k(iu?'warn':(io||ia||iw)?'on':'',KO?'사건':'Incidents',io+iw+iu+ia,(KO?'열림 ':'open ')+io+(iw?(KO?' · 반영 대기 ':' · waiting fix ')+iw:'')+(KO?' · 사용자 확인 ':' · need user ')+iu+(ia?(KO?' · 조치 지시 ':' · asked ')+ia:''),'inc')
    +k(pp?'on':'',KO?'개선안':'Proposals',pp,KO?'승인 대기':'pending','prop');
  $('bKpi').querySelectorAll('[data-go]').forEach(e=>e.onclick=()=>show(e.dataset.go)); }
let tlHidden=false;
function tlShow(on){ if(on){ show('log'); scrollEnd('taskB'); } }
function tlOut(){ markSub('task'); }
function note(text){ /* 2026-12-08 사용자 지시 'VMO 구조 재정리': Overview 알림 칸 뺌(서버 상태 = 위 서버 카드, 실행 결과 = Task Log 와 겹침). 알림 글은 Log 탭 Task Log 에 시각과 함께 남김 */ const t=String(text||'').trim(); if(!t) return; const bx=$('taskB'); if(bx&&String(bx.textContent||'').slice(-Math.max(200,t.length+20)).indexOf(t)>=0) return; add('taskB', hm(Date.now())+'  '+t+'\\n', 'mut'); tlOut(); }
let incs=[]; const stKo={open:'열림',acting:'조치 중',wait:'개선안 반영 대기',resolved:'해결',closed:'닫음','need-user':'사용자 확인 필요'};
// 개선안 20261214230649_VISION: acting 이고 handler.ref 안이 pending, approved, apply-failed 이면 '개선안 반영 대기'와 기다린 시간. 단추는 마우스, Tab, Enter 로 그 개선안 줄을 엶
function incWaitSec(x){ const t=Date.parse(String(x.waitSince||'').replace(' ','T')); return isNaN(t)?-1:(Date.now()-t)/1000; }
function incWaitBtn(x){ const s=incWaitSec(x); const lb=(KO?'개선안 반영 대기':'waiting for fix')+(s>=0?' '+sec(s):''); const full=lb+' · '+(KO?'개선안 ':'proposal ')+(x.handlerRef||'')+' '+(KO?(prKo[x.propStatus]||x.propStatus||''):(x.propStatus||''))+(KO?' · 누르면 개선안 열기':' · open proposal'); return '<button type="button" class="kwait" data-iw="'+esc(x.handlerRef||'')+'" aria-label="'+esc(full)+'" title="'+esc(full)+'">'+esc(lb)+'</button>'; }
function incGoProp(id){ if(!id) return; const p=props.find(function(v){ return v.id===id; }); prMode=p&&isAutoP(p)?'auto':'need'; prSrcF=''; prQ='id:'+id; prOpen.add(id); show('prop'); paintProp(); }
let incSel=new Set(), incArm=0;
function incBulk(rows){
  const b=$('incCloseAll'); const can=rows.filter(function(x){return x.status==='open'||x.status==='need-user';});
  Array.from(incSel).forEach(function(id){ if(!can.some(function(x){return x.id===id;})) incSel.delete(id); });
  const picked=can.filter(function(x){return incSel.has(x.id);}); const t=picked.length?picked:can; const armed=Date.now()<incArm;
  b.disabled=!t.length; b.style.color=armed?'var(--warn)':'';
  b.textContent=armed?(KO?t.length+'건 닫기 확인':'Confirm: close '+t.length):((picked.length?(KO?'선택 닫기':'Close selected'):(KO?'일괄 닫기':'Close all'))+' ('+t.length+')');
  b.title=KO?'열림, 사용자 확인 필요 사건을 한 번에 닫음. 체크한 사건이 있으면 그 사건만 닫음. 조치 중인 사건은 닫지 않음. 한 번 더 누르면 실행':'Close open and need-user incidents at once. Click again to confirm';
  b.onclick=function(){ if(!t.length) return; if(Date.now()>=incArm){ incArm=Date.now()+5000; incBulk(rows); setTimeout(function(){ if(incArm&&Date.now()>=incArm){ incArm=0; paintInc(); } },5200); return; } incArm=0; incSel.clear(); vscode.postMessage({type:'orch:incCloseMany',ids:t.map(function(x){return x.id;})}); };
  $('incList').querySelectorAll('[data-is]').forEach(function(cb){ cb.onchange=function(){ if(cb.checked) incSel.add(cb.dataset.is); else incSel.delete(cb.dataset.is); incArm=0; incBulk(rows); }; });
}
// 2026-11-20 사용자 선택 'C 타임라인'(design/incidents_concepts.html): 시간 순 흐름(시간대 머리) · 사건마다 감지 → 조치 → 결과 단계 표시 · 오른쪽 규칙별 막대(누르면 거르기)와 상태 건수
//   기간 칩(오늘 · 7일 · 전체) · 검색 · 기존 기능 유지(선택 · 일괄 닫기 · 에이전트 🤖 · 되돌리기 ↶ · 원문 { } · 닫기 ✕ · 누르면 내용과 조치 이력 · 해결 포함)
let incRule=''; let incPer='7d'; let incQ=''; const incOpenCard=new Set(); const uiSent={};
function tsOf(s){ const v=String(s||'').trim(); const t=Date.parse(/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(v)?v+'T00:00:00':v.replace(' ','T')); return isFinite(t)?t:0; } /* 날짜만 있는 값 = 로컬 자정(orch-viewlist.js tsOf 와 같은 계산) */
function p2(n){ return String(n).padStart(2,'0'); }
function hhmm(ms){ const d=new Date(ms); return p2(d.getHours())+':'+p2(d.getMinutes()); }
function hourKey(ms){ const d=new Date(ms); return p2(d.getMonth()+1)+'-'+p2(d.getDate())+' '+p2(d.getHours())+(KO?'시':':00'); }
function incLast(x){ if(x.viewMs>0) return x.viewMs; let m=Math.max(x.ms||0, x.lastMs||0, tsOf(x.at), tsOf(x.lastAt)); for(const a of x.actions||[]){ const t=tsOf(a.at); if(t>m) m=t; } return m; }
function uiStat(tab,list,lastOf){ let n=0; for(const x of list){ const t=lastOf(x); if(t>n) n=t; } const k=list.length+'|'+n; if(uiSent[tab]===k) return; uiSent[tab]=k; vscode.postMessage({type:'orch:uiStat',tab:tab,received:list.length,newestMs:n}); }
function tlBar(id,chips,cur,q,ph){ const b=$(id); if(!b.querySelector('.tlq')){ b.innerHTML='<span class="tlchips"></span><input class="tlq" placeholder="'+ph+'"><span class="sp"></span>'; } const kf=kbGet(id), cs=b.querySelector('.tlchips'); cs.innerHTML=chips.map(function(c){ return '<span class="kchip'+(c[0]===cur?' on':'')+'" tabindex="0" role="button" data-ch="'+c[0]+'" title="'+esc(c[2]||'')+'">'+esc(c[1])+'</span>'; }).join(''); kbBack(kf); return b; }
function moreLine(n,lim){ return n>lim?'<div class="sm mutx">'+(KO?'그 밖 '+(n-lim)+'건, 검색으로 보임':(n-lim)+' more, use search')+'</div>':''; }
function flowPill(cls,text,full){ return '<i class="'+cls+'" title="'+esc(full||text)+'">'+esc(String(text).slice(0,26))+'</i>'; }
function paintInc(){
  const all=$('incAll').checked; const now=Date.now(); const d0=new Date(); d0.setHours(0,0,0,0);
  const openN=incs.filter(x=>x.status==='open'||x.status==='need-user').length; const c=$('incN'); c.style.display=openN?'':'none'; c.textContent=openN; fixSum();
  const bar=tlBar('incRules',[['today',KO?'오늘':'Today'],['7d',KO?'최근 7일':'7 days'],['all',KO?'전체':'All']],incPer,incQ,KO?'제목 · 화면 · 규칙':'title · screen · rule');
  bar.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>{ incPer=b.dataset.ch; paintInc(); });
  const qi=bar.querySelector('.tlq'); if(qi.value!==incQ) qi.value=incQ; qi.oninput=()=>{ incQ=qi.value.trim(); paintInc(); };
  const inPer=x=>{ const t=incLast(x); return incPer==='all'?true:incPer==='today'?t>=d0.getTime():now-t<7*86400000; };
  const ql=incQ.toLowerCase(); const hit=x=>!ql||(String(x.title||'')+' '+(x.screen||'')+' '+x.rule+' '+(x.ruleName||'')).toLowerCase().indexOf(ql)>=0;
  const base=incs.filter(x=>inPer(x)&&hit(x)); const shown=base.filter(x=>all||(x.status!=='closed'&&x.status!=='resolved'));
  const rules={}; for(const x of shown) rules[x.rule]=(rules[x.rule]||0)+1; if(incRule&&!rules[incRule]) incRule=''; // 막대 = 보이는 목록 기준(해결 포함 끄면 해결·닫음 제외)
  const rows=shown.filter(x=>!incRule||x.rule===incRule).sort((a,b)=>incLast(b)-incLast(a));
  const stCls=s=>s==='open'?'s-open':s==='acting'?'s-act':s==='need-user'?'s-need':s==='resolved'?'s-res':'s-close';
  const endPill=x=>x.status==='resolved'?flowPill('ok',KO?'해결':'resolved'):x.status==='closed'?flowPill('',KO?'닫음':'closed'):x.status==='need-user'?flowPill('wt',KO?'확인 필요':'needs you'):x.status==='acting'?(x.wait?incWaitBtn(x):flowPill('ag',KO?'조치 중':'acting')):flowPill('bad',KO?'조치 대기':'waiting');
  const ev=x=>{ const acts=x.actions||[]; const open=incOpenCard.has(x.id); const can=x.status==='open'||x.status==='need-user';
    const flow=[flowPill('',KO?'감지':'detected')].concat(acts.slice(-3).map(a=>flowPill(/에이전트|Claude|agent/i.test(String(a.by||''))?'ag':/VMO|자가/.test(String(a.by||''))?'ok':'',String(a.what||a.by||''),dtm(a.at||'')+' '+(a.by||'')+' · '+(a.what||'')))).concat([endPill(x)]).join('<b class="ar">›</b>');
    const btnA=(x.status!=='acting'&&x.status!=='closed')?'<button class="kico" data-ia="'+esc(x.id)+'" title="'+(KO?'이 사건을 에이전트가 지금 조치':'Let the agent handle this now')+'">🤖</button>':'';
    const btnR=(x.snap&&!x.reverted)?'<button class="kico" data-ir="'+esc(x.id)+'" title="'+(KO?'에이전트가 고친 파일을 조치 전으로 되돌림':'Revert files changed by the agent')+'">↶</button>':'';
    const hist=acts.map(a=>'<div class="'+(/에이전트|Claude|agent/i.test(String(a.by||''))?'ag':'vmo')+'">'+esc(dtm(a.at||''))+' '+esc(a.by||'')+' · '+esc(a.what||'')+'</div>').join('');
    return '<div class="tle'+(open?' open':'')+'" tabindex="0" role="button" data-kc="'+esc(x.id)+'"><span class="tm" title="'+esc((KO?'발생 ':'raised ')+dtm(x.at||''))+'">'+hhmm(incLast(x))+'</span><span class="dt '+stCls(x.status)+'" title="'+esc(KO?(stKo[x.status]||x.status):x.status)+'"></span>'
      +'<div class="tb"><div class="tt">'+(can?'<input type="checkbox" data-is="'+esc(x.id)+'"'+(incSel.has(x.id)?' checked':'')+' title="'+(KO?'일괄 닫기 대상':'Select for bulk close')+'"> ':'')+esc(x.title)+(x.count>1?' <span class="kcnt">×'+x.count+'</span>':'')+'</div>'
      +'<div class="meta"><span class="krule" title="'+esc(x.ruleName||'')+'">'+esc(x.rule)+'</span>'+(x.screen?'<span>'+esc(x.screen)+'</span>':'')+(x.reload?'<span>'+(KO?'창 로드':'reload')+'</span>':'')+'</div>'
      +'<div class="flow">'+flow+'</div>'
      +(open?'<div class="kd">'+(x.detail?'<div class="kpre">'+esc(String(x.detail).slice(0,1500))+'</div>':'')+(hist?'<div class="kacts">'+hist+'</div>':'')+'</div>':'')+'</div>'
      +'<div class="kb">'+btnA+btnR+'<button class="kico" data-io="'+esc(x.id)+'" title="'+(KO?'원문(JSON) 열기':'Open JSON')+'">{ }</button>'+(x.status!=='closed'?'<button class="kico" data-ic="'+esc(x.id)+'" title="'+(KO?'닫기':'Close')+'">✕</button>':'')+'</div></div>'; };
  let h=''; let lastH=''; for(const x of rows.slice(0,200)){ const hk=hourKey(incLast(x)); if(hk!==lastH){ h+='<div class="tlh">'+esc(hk)+'</div>'; lastH=hk; } h+=ev(x); }
  h+=moreLine(rows.length,200); /* 개선안 20261201090516_SELF: 그리기 한도 200건 넘으면 남은 건수 1줄 */
  const mx=Math.max(1,...Object.values(rules)); const st={}; for(const x of base){ const sk=x.status==='acting'&&x.wait?'wait':x.status; st[sk]=(st[sk]||0)+1; }
  const side='<h5>'+(KO?'규칙별':'By rule')+'</h5>'+(Object.keys(rules).length?Object.keys(rules).sort((a,b)=>rules[b]-rules[a]).map(r=>'<div class="hb'+(incRule===r?' on':'')+'" tabindex="0" role="button" data-kr="'+esc(r)+'" title="'+esc(r)+(KO?' 만 보기 · 다시 누르면 전체':' only · click again for all')+'"><span>'+esc(r)+'</span><i style="width:'+Math.max(4,Math.round(100*rules[r]/mx))+'%"></i><span>'+rules[r]+'</span></div>').join(''):'<div class="empty">'+(KO?'없음':'None')+'</div>')
    +'<h5 style="margin-top:14px">'+(KO?'상태':'Status')+'</h5>'+['open','acting','wait','need-user','resolved','closed'].filter(k=>st[k]).map(k=>'<div class="sm"><span class="dt '+stCls(k==='wait'?'need-user':k)+'"></span> '+esc(KO?(stKo[k]||k):(k==='wait'?'waiting for fix':k))+' '+st[k]+'</div>').join('')
    +(!all&&(st.resolved||st.closed)?'<div class="sm mutx" style="margin-top:6px">'+(KO?'해결·닫음은 해결 포함을 켜면 보임':'Turn on Include resolved to list them')+'</div>':'');
  const kf=kbGet('incList'); $('incList').innerHTML='<div class="tlw" data-side="inc"><div class="tlm">'+(h||'<div class="empty">'+(KO?'없음':'None')+'</div>')+'</div><button class="sideT" data-k="inc"></button><div class="tls">'+side+'</div></div>'; sideApply();
  incBulk(rows);
  $('incList').querySelectorAll('[data-kr]').forEach(b=>b.onclick=()=>{ incRule=incRule===b.dataset.kr?'':b.dataset.kr; paintInc(); });
  $('incList').querySelectorAll('[data-kc]').forEach(el=>el.onclick=e=>{ if(e.target.closest('button,input')) return; const id=el.dataset.kc; if(incOpenCard.has(id)) incOpenCard.delete(id); else incOpenCard.add(id); paintInc(); });
  $('incList').querySelectorAll('[data-io]').forEach(b=>b.onclick=()=>vscode.postMessage({type:'orch:incOpen',id:b.dataset.io}));
  $('incList').querySelectorAll('[data-iw]').forEach(b=>b.onclick=e=>{ e.stopPropagation(); incGoProp(b.dataset.iw); });
  $('incList').querySelectorAll('[data-ic]').forEach(b=>b.onclick=()=>vscode.postMessage({type:'orch:incStatus',id:b.dataset.ic,status:'closed'}));
  $('incList').querySelectorAll('[data-ia]').forEach(b=>b.onclick=()=>{vscode.postMessage({type:'orch:incAgent',id:b.dataset.ia});show('agent');});
  $('incList').querySelectorAll('[data-ir]').forEach(b=>b.onclick=()=>vscode.postMessage({type:'orch:incRevert',id:b.dataset.ir}));
  kbBack(kf); uiStat('inc',incs,incLast);
}
let props=[]; const prKo={superseded:'고친 안으로 대체',pending:'승인 대기',approved:'승인',applying:'반영 중',applied:'반영 완료','apply-failed':'반영 실패',rejected:'반려'};
// 2026-11-20 사용자 지시 'Fixes 도 기능은 유지하고 C 타임라인': 시간 순 흐름(마지막 활동 시각) · 안마다 등록 → 경과 → 상태 단계 표시 · 보기 칩(승인 필요 · 자동 반영 · Overall · 전체) · 오른쪽 출처별 막대와 상태 건수
//   기존 기능 유지: 승인·반영 · 반려 · 되돌리기 · 다시 반영 · 원문 · 끝난 것 포함 · 지금 분석 · 누르면 업무 말 설명·근거·대상·변경·검증·되돌리기·이력
const VS_NAME='Overall Review', VS_SHORT='Overall'; // 큰 그림 점검 영어 이름(2026-11-20 사용자 선택 · 바꾸려면 여기만)
let prMode='need'; let prQ=''; let prSrcF=''; const prOpen=new Set();
const isAutoP=function(x){ return !!(x.auto||x.autoTarget); };
function prLast(x){ if(x.viewMs>0) return x.viewMs; let m=x.ms||tsOf(x.at); for(const h of x.history||[]){ const t=tsOf(h.at); if(t>m) m=t; } return m; }
function prSrcKey(x){ return x.source==='review'?'review':x.source==='self'?'self':x.source==='vision'?'vision':'incident'; }
const prSrcKo={review:'상시 분석',self:'자가진단',vision:VS_SHORT,incident:'사건'}; const prSrcEn={review:'Review',self:'Self-check',vision:VS_SHORT,incident:'Incident'};
function prSrc(x){ const k=prSrcKey(x); return (KO?prSrcKo[k]:prSrcEn[k])+(k==='self'&&x.check?' '+x.check:'')+(k==='incident'&&x.incident?' '+x.incident:''); }
function autoSt(x){ return x.status==='superseded'?(KO?'고친 안으로 대체':'superseded'):x.needsUser?(KO?'확인 필요':'needs you'):x.repair&&x.repair.decision?(KO?'진단 ':'diag ')+x.repair.decision:x.status==='applied'?(KO?'반영':'applied'):x.status==='apply-failed'?(KO?'되돌림':'reverted'):x.status==='applying'||x.status==='approved'?(KO?'반영 중':'applying'):x.waitNote?(KO?'대기':'waiting'):(KO?'자동 대기':'queued'); }
/* 개선안 20261130154212_SELF_2(R305): 승인된 안의 대기 사유와 다음 시도 시각(approvedWait.why, nextMs). 승인 대기가 아니면 null */
function prWaitInfo(x){ const w=x.approvedWait; if(!w||!/^(pending|apply-failed)$/.test(x.status)) return null; const n=Number(w.nextMs)||0; const now=Date.now(); const t=Number(w.tries)||0; const over=n&&n<now; /* 개선안 20261201051945_SELF: nextMs 가 지났으면 대기열 주기 15초(orch-improve.js pumpMs)로 다음 차례 표시, 기록 횟수(tries) 표시 */
  const nx=over?now+15000:n; return { why:String(w.why||x.waitNote||'').trim()||(KO?'대기 사유 기록 없음':'no wait reason recorded'), next:(n?(KO?'다음 시도 ':'next try ')+hhmm(n)+(over?(KO?' 지남 · 대기열 15초 주기 다음 차례 ':' overdue · next queue turn (15s) ')+hhmm(nx):''):(KO?'다음 시도 시각 기록 없음':'no next try time recorded'))+(t?(KO?' · 시도 '+t+'회':' · tries '+t):''), nextMs:nx, tries:t }; }
function prWaitMeta(x){ const w=prWaitInfo(x); return w?'<span class="pr-wait" title="'+esc(w.why)+'">'+(KO?'대기 사유: ':'waiting: ')+esc(w.why.length>80?w.why.slice(0,80)+'…':w.why)+'</span><span class="pr-next"'+(w.nextMs?' title="'+esc(dtm(w.nextMs))+'"':'')+'>'+esc(w.next)+'</span>':''; }
function prWaitDet(x){ const w=prWaitInfo(x); return w?w.why+' · '+w.next:x.status==='pending'?x.waitNote||'':''; }
function paintProp(){
  const all=$('prAll').checked; const lastAt=function(x){ const h=(x.history||[]).slice(-1)[0]; return String((h&&h.at)||x.at||''); };
  const pn=props.filter(x=>x.status==='pending'&&!isAutoP(x)).length; const c=$('prN'); c.style.display=pn?'':'none'; c.textContent=pn; fixSum();
  const autos=props.filter(isAutoP);
  $('prAutoN').textContent=autos.length?(KO?'반영 ':'applied ')+autos.filter(function(x){return x.status==='applied';}).length+(KO?' · 되돌림 ':' · reverted ')+autos.filter(function(x){return x.status==='apply-failed';}).length+(KO?' · 대기 ':' · waiting ')+autos.filter(function(x){return x.status==='pending';}).length:'';
  const vN=props.filter(x=>x.source==='vision'&&/^(pending|apply-failed)$/.test(x.status)).length;
  const bar=tlBar('prBar',[['need',(KO?'승인 필요':'Needs approval')+(pn?' '+pn:''),KO?'화면 소스, DB 객체, 룰, hook, 설정 파일, 큰 그림 점검 안. 승인해야 반영':'Applied only after approval'],['auto',(KO?'자동 반영':'Automatic')+(autos.length?' '+autos.length:''),KO?'VM 코드, 점검 도구 보완과 7일 지난 생성물 삭제. 게이트 통과 조건으로 승인 없이 반영':'Applied without approval (gated)'],['vision',VS_SHORT+(vN?' '+vN:''),KO?'큰 그림 점검(Overall Review)이 올린 안':'From '+VS_NAME],['all',KO?'전체':'All']],prMode,prQ,KO?'제목 · 대상 · 근거':'title · target · evidence');
  bar.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>{ prMode=b.dataset.ch; paintProp(); });
  const qi=bar.querySelector('.tlq'); if(qi.value!==prQ) qi.value=prQ; qi.oninput=()=>{ prQ=qi.value.trim(); paintProp(); };
  const active=x=>/^(pending|approved|applying|apply-failed)$/.test(x.status);
  const inMode=x=>prMode==='need'?(!isAutoP(x)&&(all||active(x))):prMode==='auto'?isAutoP(x):prMode==='vision'?(x.source==='vision'&&(all||active(x))):(all||active(x)||isAutoP(x));
  const ql=prQ.toLowerCase(); const qIds=/^id:/.test(ql)?ql.slice(3).split(/[\\s,]+/).filter(Boolean):null; /* 2026-11-26 R255: 'id:a,b' = 그 개선안만(Overall Review 지난 결과에서 이동) · 2026-12-13 R474: 쉼표, 공백, 줄바꿈으로 나눔 */ const hit=x=>!ql||(qIds?qIds.indexOf(String(x.id||'').toLowerCase())>=0:false)||!qIds&&(String(x.title||'')+' '+(x.targets||[]).join(' ')+' '+String(x.evidence||'')).toLowerCase().indexOf(ql)>=0;
  const base=props.filter(x=>inMode(x)&&hit(x)); const srcs={}; for(const x of base){ const k=prSrcKey(x); srcs[k]=(srcs[k]||0)+1; } if(prSrcF&&!srcs[prSrcF]) prSrcF='';
  /* 20261213054349_SELF(R570): 보류(1시간) = 이 창 상태 prHold 에 시각을 남기고 시각 전까지 목록에서 뺌(끝난 것 포함이면 보임) */ let prHold={}; try{ prHold=(vscode.getState()||{}).prHold||{}; }catch(e){} const nowMs=Date.now();
  const rows=base.filter(x=>(!prSrcF||prSrcKey(x)===prSrcF)&&(all||!(prHold[x.id]>nowMs))).sort((a,b)=>prLast(b)-prLast(a));
  const canP=x=>!isAutoP(x)&&!x.approvedWait&&(x.status==='pending'||x.status==='apply-failed'); const canIds=rows.filter(canP).map(x=>x.id);
  const stCls=s=>s==='pending'?'s-need':s==='approved'||s==='applying'?'s-act':s==='applied'?'s-res':s==='apply-failed'?'s-open':'s-close';
  const row=(k,v)=>v?'<div class="pr-kv"><span>'+k+'</span><span>'+esc(v)+'</span></div>':'';
  const ev=x=>{ const au=isAutoP(x); const open=prOpen.has(x.id); const hs=x.history||[];
    const stTxt=x.approvedWait&&/^(pending|apply-failed)$/.test(x.status)?(KO?'승인됨 · 반영 대기':'approved · waiting'):au?autoSt(x):(KO?(prKo[x.status]||x.status):x.status); const endCls=x.status==='applied'?'ok':x.status==='apply-failed'?'bad':x.status==='pending'?'wt':x.status==='applying'||x.status==='approved'?'ag':'';
    const flow=[flowPill('',KO?'등록':'filed',dtm(x.at||''))].concat(hs.slice(-3).map(h=>flowPill(/Claude|에이전트/i.test(String(h.by||''))?'ag':/^반영 실패|되돌/.test(String(h.what||''))?'bad':/^반영 완료|통과|applied/.test(String(h.what||''))?'ok':'',String(h.what||h.by||''),dtm(h.at||'')+' '+(h.by||'')+' · '+(h.what||'')))).concat([flowPill(endCls,stTxt)]).join('<b class="ar">›</b>');
    const can=!au&&!x.approvedWait&&(x.status==='pending'||x.status==='apply-failed');
    const btn=(can?'<button class="kico pri" data-pa="'+esc(x.id)+'" title="'+(KO?'승인하고 반영':'Approve and apply')+'">'+(KO?'승인':'Approve')+'</button><button class="kico" data-ph="'+esc(x.id)+'" title="'+(KO?'목록에서 빼고 1시간 뒤 다시 보임':'Hide now, show again in 1 hour')+'">'+(KO?'보류':'Snooze')+'</button><button class="kico" data-pr="'+esc(x.id)+'" title="'+(KO?'반려(사유 입력)':'Reject')+'">'+(KO?'반려':'Reject')+'</button>':'')
      +(!au&&x.approvedWait&&(x.status==='pending'||x.status==='apply-failed')?'<button class="kico" data-pr="'+esc(x.id)+'" title="'+(KO?'반영 대기 취소(반려, 사유 입력)':'Cancel (reject)')+'">'+(KO?'반려':'Reject')+'</button>':'')
      +(au&&x.status==='apply-failed'?'<button class="kico" data-pa="'+esc(x.id)+'" title="'+(KO?'다시 반영':'Retry')+'">↻</button>':'')
      +(x.status==='applied'&&(!au||x.snap)?'<button class="kico" data-pv="'+esc(x.id)+'" title="'+(KO?'반영 전으로 되돌리기':'Revert')+'">↶</button>':'')
      +'<button class="kico" data-po="'+esc(x.id)+'" title="'+(KO?'원문(JSON) 열기':'Open JSON')+'">{ }</button>';
    const det=open?'<div class="kd">'+(x.plain&&(x.plain.what||x.plain.risk||x.plain.undo)?row(KO?'달라지는 것':'What changes',x.plain.what)+row(KO?'잘못되면':'If it goes wrong',x.plain.risk)+row(KO?'되돌리려면':'To undo',x.plain.undo):'')+row(KO?'근거':'Evidence',x.evidence)+row(KO?'대상':'Targets',(x.targets||[]).join(', '))+row(KO?'변경':'Change',x.before_after)+row(KO?'검증':'Verify',x.verify)+row(KO?'되돌리기':'Rollback',x.rollback)+(x.reason?row(KO?'반려 사유':'Reason',x.reason):'')+row(KO?'대기':'Waiting',prWaitDet(x))
      +(hs.length?'<div class="kacts">'+hs.map(h=>'<div class="'+(/Claude|에이전트/i.test(String(h.by||''))?'ag':'vmo')+'">'+esc(dtm(h.at||''))+' '+esc(h.by||'')+' · '+esc(h.what||'')+'</div>').join('')+'</div>':'')+'</div>':'';
    return '<div class="tle'+(open?' open':'')+'" tabindex="0" role="button" data-pk="'+esc(x.id)+'"><span class="tm" title="'+esc((KO?'등록 ':'filed ')+dtm(x.at||''))+'">'+hhmm(prLast(x))+'</span><span class="dt '+stCls(x.status)+'" title="'+esc(stTxt)+'"></span>'
      +'<div class="tb"><div class="tt">'+esc(x.title)+'</div><div class="meta"><span class="krule">'+esc(prSrc(x))+'</span><span'+(x.status==='apply-failed'?' style="color:var(--bad)"':x.status==='applied'?' style="color:var(--ok)"':'')+'>'+esc(stTxt)+'</span>'+prWaitMeta(x)+(au?'<span>'+(KO?'자동':'auto')+'</span>':'')+(x.needsApproval?'<span>'+(KO?'승인 필요 ':'needs approval ')+esc(x.needsApproval)+'</span>':'')+(x.needsReload?'<span>'+(KO?'창 다시 로드 대기':'reload pending')+'</span>':'')+(x.screen?'<span>'+esc(x.screen)+'</span>':'')+'</div>'
      +'<div class="flow">'+flow+'</div>'+det+'</div><div class="kb">'+btn+'</div></div>'; };
  let h=canIds.length>1?'<div class="tlh">'+(KO?'승인 대기 '+canIds.length+'건 ':'Pending '+canIds.length+' ')+'<button class="kico pri" data-pball="a">'+(KO?'일괄 승인':'All: Approve')+'</button><button class="kico" data-pball="h">'+(KO?'일괄 보류':'All: Snooze')+'</button><button class="kico" data-pball="r">'+(KO?'일괄 반려':'All: Reject')+'</button></div>':''; let lastH=''; for(const x of rows.slice(0,200)){ const hk=hourKey(prLast(x)); if(hk!==lastH){ h+='<div class="tlh">'+esc(hk)+'</div>'; lastH=hk; } h+=ev(x); }
  h+=moreLine(rows.length,200); /* 개선안 20261201090516_SELF */
  const mx=Math.max(1,...Object.values(srcs)); const st={}; for(const x of base) st[x.status]=(st[x.status]||0)+1;
  const side='<h5>'+(KO?'출처별':'By source')+'</h5>'+(Object.keys(srcs).length?Object.keys(srcs).sort((a,b)=>srcs[b]-srcs[a]).map(k=>'<div class="hb'+(prSrcF===k?' on':'')+'" tabindex="0" role="button" data-ps="'+k+'" title="'+esc(KO?'이 출처만 보기 · 다시 누르면 전체':'Only this source · click again for all')+'"><span>'+esc(KO?prSrcKo[k]:prSrcEn[k])+'</span><i style="width:'+Math.max(4,Math.round(100*srcs[k]/mx))+'%"></i><span>'+srcs[k]+'</span></div>').join(''):'<div class="empty">'+(KO?'없음':'None')+'</div>')
    +'<h5 style="margin-top:14px">'+(KO?'상태':'Status')+'</h5>'+['pending','approved','applying','apply-failed','applied','rejected','superseded'].filter(k=>st[k]).map(k=>'<div class="sm"><span class="dt '+stCls(k)+'"></span> '+esc(KO?(prKo[k]||k):k)+' '+st[k]+'</div>').join('')
    +'<div class="sm mutx" style="margin-top:10px">'+(prMode==='auto'?(KO?'VM 코드, 점검 도구 보완은 구문, 시험, 정합 게이트를 통과해야 남고 되돌릴 수 있습니다.':'Code repairs stay only after passing gates.'):(KO?'반려한 안과 같은 안은 다시 올리지 않습니다.':'Rejected ones are not proposed again.'))+'</div>';
  const kf=kbGet('prList'); $('prList').innerHTML='<div class="tlw" data-side="pr"><div class="tlm">'+(h||'<div class="empty">'+(KO?'없음':'None')+(!all&&prMode!=='auto'?(KO?' · 끝난 것 포함을 켜면 지난 안도 보임':' · turn on Include finished'):'')+'</div>')+'</div><button class="sideT" data-k="pr"></button><div class="tls">'+side+'</div></div>'; sideApply();
  $('prList').querySelectorAll('[data-ps]').forEach(b=>b.onclick=()=>{ prSrcF=prSrcF===b.dataset.ps?'':b.dataset.ps; paintProp(); });
  $('prList').querySelectorAll('[data-pk]').forEach(el=>el.onclick=e=>{ if(e.target.closest('button,input')) return; const id=el.dataset.pk; if(prOpen.has(id)) prOpen.delete(id); else prOpen.add(id); paintProp(); });
  const q=(sel,type)=>document.querySelectorAll('#prList '+sel).forEach(b=>b.onclick=()=>vscode.postMessage({type,id:b.dataset.pa||b.dataset.pr||b.dataset.pv||b.dataset.po}));
  const hold=ids=>{ let s={}; try{ s=vscode.getState()||{}; }catch(e){} const m=Object.assign({},s.prHold||{}); const until=Date.now()+3600000; ids.forEach(i=>{ m[i]=until; }); Object.keys(m).forEach(k=>{ if(!(m[k]>Date.now())) delete m[k]; }); try{ vscode.setState(Object.assign({},s,{prHold:m})); }catch(e){} paintProp(); setTimeout(paintProp,3600500); };
  document.querySelectorAll('#prList [data-ph]').forEach(b=>b.onclick=()=>hold([b.dataset.ph]));
  document.querySelectorAll('#prList [data-pball]').forEach(b=>b.onclick=()=>{ const k=b.dataset.pball; if(k==='h') return hold(canIds); canIds.forEach(id=>vscode.postMessage({type:k==='a'?'orch:propApprove':'orch:propReject',id})); });
  q('[data-pa]','orch:propApprove'); q('[data-pr]','orch:propReject'); q('[data-pv]','orch:propRevert'); q('[data-po]','orch:propOpen');
  kbBack(kf); uiStat('prop',props,prLast);
}
// 2026-11-20 Overall Review(큰 그림 점검) Overview 패널: 적용 여부 · 주기 · 마지막 점검 · 목적 판단 건수 · 다음 점검 · 지금 점검 단추
let vsMeta=null;
/* 개선안 20261126173142_SELF(L4 원장 20261125000242_VISION 단계 4): 대기 묶음(status wait, 실측 대기·효력 대기)을 사다리 카드에 사유와 함께 표시. 종전 = 열린 묶음만 그려 '실측 대기'가 화면에 없었음 */
function ladWaitRows(lad){ return ((lad&&lad.bundles)||[]).filter(function(x){return x&&x.status==='wait';}).slice(0,4).map(function(x){ return '<div class="vs-kv"><span title="'+esc(KO?'진단하지 않고 기다리는 묶음':'Waiting bundle')+'">'+esc(x.level)+(KO?' 대기':' wait')+'</span><span title="'+esc(x.why||'')+'">'+esc(x.title)+' · '+esc(x.statusLabel||(KO?'대기':'waiting'))+'</span></div>'; }).join(''); }
/* 2026-11-26 사용자 지적('VMO 에서 컨설팅의 결과를 어떻게 봐야 할지'): Overall Review 카드에 컨설팅 줄 — 진행 중(시작 시각 · 주제) 또는 마지막(시각 · 주제 · 결과 · 요약) · 보고서 열기 · 올린 개선안 */
/* 2026-12-03 사용자 지시: BATCH JOB 진행 중에 누른 컨설팅 = 대기 줄(끝나면 자동 시작), 컨설팅 결과 할 일 = BATCH JOB 요청 줄 */
function csBlock(c){ const qd=c&&(c.queued||[]).length?'<div class="vs-kv"><span>'+(KO?'컨설팅 대기':'Consult queued')+'</span><span>'+c.queued.length+(KO?'건 · ':' · ')+esc(c.holdWhy||(KO?'BATCH JOB 진행 중':'BATCH JOB running'))+(KO?', 끝나면 자동 시작':', starts after it ends')+' · '+c.queued.map(q=>esc(q.topic||(KO?'VM 전체 진단':'full review'))).join(', ')+'</span></div>':'';
  const bq=c&&!c.running&&c.batchReq?'<div class="vs-kv"><span>'+(KO?'BATCH JOB 연결':'BATCH JOB')+'</span><span>'+(KO?'요청 ':'request ')+esc(c.batchReq)+(KO?' · 컨설팅 결과 할 일을 BATCH JOB 으로 진행':' · consult work runs as a BATCH JOB')+'</span></div>':'';
  return qd+csBlock0(c)+bq; }
function csBlock0(c){
  if(!c) return '';
  if(c.running) return '<div class="vs-kv"><span>'+(KO?'컨설팅':'Consult')+'</span><span><b>'+(c.runWait?(KO?'대기 중':'waiting'):(KO?'진행 중':'running'))+'</b>'+(c.runWait?' ('+esc(c.runWait)+(KO?', 자리 나면 자동 시작':', starts when free')+')':'')+' · '+esc(dtm(c.runSince))+(KO?' 시작':' start')+(c.runTopic?' · '+(KO?'주제 ':'topic ')+esc(c.runTopic):'')+'</span></div>';
  if(!c.lastAt) return '<div class="vs-kv"><span>'+(KO?'컨설팅':'Consult')+'</span><span>'+(KO?'이력 없음':'never')+'</span></div>';
  return '<div class="vs-kv"><span>'+(KO?'컨설팅':'Consult')+'</span><span>'+esc(dtm(c.lastAt))+(c.topic?' · '+(KO?'주제 ':'topic ')+esc(c.topic):'')+' · '+esc(c.lastResult||'')+'</span></div>'
    +(c.summary?'<div class="vs-sum" title="'+esc(c.summary)+'">'+esc(c.summary)+'</div>':'')
    +'<div class="vs-l1">'+(c.file?'<button class="sec" id="csOpen" title="'+esc(c.file)+'">'+(KO?'컨설팅 보고서 열기':'Open report')+'</button> ':'')+'<button class="sec" id="csFix" title="'+esc(KO?'컨설팅이 올린 개선안(제목 컨설팅:)':'Proposals from consulting')+'">'+(KO?'컨설팅 개선안':'Consult proposals')+'</button></div>'
    +((c.reports||[]).length>1?'<details class="vs-p"><summary>'+(KO?'지난 컨설팅 보고서 ':'Past reports ')+c.reports.length+'</summary>'+c.reports.map(r=>'<div class="vs-pi"><a href="#" data-csf="'+esc(r.file)+'">'+esc(dtm(r.at))+'</a>'+(r.topic?' · '+esc(r.topic):(KO?' · 전체 진단':' · full review'))+'</div>').join('')+'</details>':''); }
function csBind(){ document.querySelectorAll('[data-csf]').forEach(a=>a.onclick=e=>{ e.preventDefault(); vscode.postMessage({type:'orch:consultOpen',file:a.dataset.csf}); }); const o=document.getElementById('csOpen'); if(o) o.onclick=()=>vscode.postMessage({type:'orch:consultOpen'}); const f=document.getElementById('csFix'); if(f) f.onclick=()=>{ prMode='all'; prQ='컨설팅:'; paintProp(); show('prop'); }; }
/* 개선안 20261126173842_SELF 후속: 효력 뒤 CheckList 1판 원장(orch-vision checklistEffect) 최근 3건. 1판, 목표, 단계 밖 비율(10% 넘으면 귀속 부족), 동시 실행 */
function clEffRows(ce){ if(!ce||!ce.proposal) return ''; var rs=(ce.runsAfter||[]).slice(-3).reverse(); var head='<div class="vs-kv"><span title="'+esc((KO?'CheckList 시간 목적 판정 자료: 기준 개선안 ':'CheckList time purpose: base proposal ')+ce.proposal+(KO?' 효력 ':' effective ')+(ce.effAt||'-'))+'">'+(KO?'CheckList 1판':'CheckList 1st doc')+'</span><span>'+(rs.length?(KO?'효력 뒤 ':'after effect ')+(ce.runsAfter||[]).length+(KO?'건':' runs'):esc(ce.note||(KO?'실측 대기':'waiting')))+'</span></div>';
  return head+rs.map(function(r){ var fd=r.firstDocMin; var over=fd!=null&&fd>ce.targetMin; var pct=r.outsidePct; return '<div class="vs-kv"><span>'+esc(r.screen)+'</span><span title="'+esc('runId '+r.runId+(r.stageMin?', '+Object.keys(r.stageMin).map(function(k){return k+' '+r.stageMin[k];}).join(', '):''))+'">'+(fd!=null?(KO?'1판 ':'1st ')+fd+(KO?'분':'m'):(KO?'1판 없음, 체인 ':'no 1st doc, chain ')+r.chainMin+(KO?'분':'m'))+(KO?' (목표 ':' (target ')+ce.targetMin+(KO?'분)':'m)')+(over?(KO?' 초과':' over'):'')+(pct!=null?(KO?', 단계 밖 ':', outside ')+pct+'%'+(pct>10?(KO?'(귀속 부족)':'(unattributed)'):''):'')+(r.concurrent?(KO?', 동시 ':', concurrent ')+(r.concurrent+1)+(KO?'화면':''):'')+', '+esc(fmtD(r.at||''))+'</span></div>'; }).join(''); }
function paintVision(m){ if(!m) return; vsMeta=m; vsTrack(m); // 2026-12-08 사용자 승인: Overview Overall Review 칸 뺌(큰 그림 점검은 12-08 부터 컨설턴트가 맡음). 진단 사다리 = 자가진단 Health 패널, 지난 결과 = Role 탭 Consultant 아래
  const sl=$('scLadder'); if(sl){ const h=(m.ladder?'<div class="vs-kv"><span title="'+esc(KO?'진단 사다리: L1 사소 · L2 결함은 자가진단과 사건이 맡고, 되풀이되면 L3 구조, 구조를 고쳐도 목적이 어긋나면 L4 개념 재정립으로 올림':'Diagnosis ladder')+'">'+(KO?'진단 사다리':'Ladder')+'</span><span>L3 '+((m.ladder.open||{}).L3||0)+' · L4 '+((m.ladder.open||{}).L4||0)+(KO?' · 오늘 진단 ':' · today ')+(m.ladder.dayRuns||0)+(m.ladder.reload&&m.ladder.reload.n?'<span title="'+esc(KO?'반영 완료했지만 창 다시 로드 전이라 실행 중 코드에 없는 개선안. 재발 감시와 올림은 창 로드 뒤(효력 시각)부터 셈':'Applied, waiting for window reload')+'">'+(KO?' · 로드 대기 ':' · reload wait ')+m.ladder.reload.n+(KO?'건':'')+(m.ladder.reload.oldestAt?' ('+esc(fmtD(m.ladder.reload.oldestAt))+(KO?' 부터':' since')+')':'')+'</span>':'')+(m.ladder.hold&&m.ladder.hold.files&&m.ladder.hold.files.length?'<span title="'+esc((m.ladder.hold.files||[]).join(', '))+'">'+(KO?' · 판정 코드 로드 대기로 진단 보류':' · diagnosis held (reload)')+'</span>':'')+' <button class="sec" id="vsLad" title="'+esc(KO?'올림 조건을 지금 점검하고 필요한 묶음을 진단(읽기 전용 AI Agent 호출)':'Check now')+'">'+(KO?'지금 올림 점검':'Check now')+'</button></span></div>'+((m.ladder.bundles||[]).filter(function(x){return x.status==='open';}).slice(0,4).map(function(x){ return '<div class="vs-kv"><span>'+esc(x.level)+'</span><span title="'+esc(x.why||'')+'">'+esc(x.title)+(x.lastRun&&x.lastRun.proposal?' · '+esc(x.lastRun.proposal):(KO?' · 진단 대기':' · waiting'))+'</span></div>'; }).join('')+ladWaitRows(m.ladder)+clEffRows(m.checklistEffect)+((m.ladder.plans||[]).filter(function(p){return p.status==='open';}).slice(0,3).map(function(p){ return '<div class="vs-kv"><span title="'+esc(KO?'L4 단계 원장: 승인된 L4 안을 단계마다 하위 안으로 반영. 남은 단계는 열린 일(담당 VMO, 시한)':'L4 plan ledger')+'">'+(KO?'L4 원장':'L4 plan')+'</span><span title="'+esc((p.absorbed||[]).length?(KO?'흡수한 안 ':'absorbed ')+p.absorbed.join(', '):'')+'">'+esc(String(p.title||'').slice(0,60))+(KO?' · 단계 ':' · step ')+p.done+'/'+p.steps+(p.cur?(KO?' · 지금 단계 ':' · now ')+p.cur+' '+esc(p.curStatus||''):'')+'</span></div>'; }).join(''))):''); sl.innerHTML=h; sl.hidden=!h; }
  rcPaint(); vsLadBind(); if(lastBoard) aRun(lastBoard);
}
// 2026-11-28 개선안 20261128162908_SELF(R273): '지금 올림 점검'(vsLad) 단추는 837행 진단 사다리 줄 안에 있어 다시 그릴 때마다 새로 생김. 종전 vsFix 단추를 누를 때만 연결해 다시 그린 뒤 눌러도 orch:ladder 가 안 감. 그린 직후 매번 연결함
function vsLadBind(){ const lb=$('vsLad'); if(lb) lb.onclick=function(){ lb.disabled=true; vscode.postMessage({type:'orch:ladder'}); }; }
// 2026-11-26 개선안 20261126182424_SELF(R255): 지난 큰 그림 점검 결과(날짜, 요약, 어긋남 수, 그 결과 개선안으로 이동)와 개념 재정립 문서 목록. 열기 = orch:visionOpen
/* 2026-12-08 사용자 지시 'Role 컨설팅 항목 중 효과 없는 것 삭제': Overall Review 결과 목록 뺌(12-08 중단 기능, 결과 10건의 개선안 108건 처리 끝: 반영 79, 대체 16, 대기 13 은 개선안 목록에 남음). 개념 재정립 문서는 진단 사다리 L4 가 계속 만듦(27건 중 12건 반영된 개선안 연결)이라 남김 */
function vsHist(h){ if(!h) return ''; const cs=h.concepts||[]; let s='';
  if(cs.length) s+='<details class="vs-p"><summary>'+(KO?'개념 재정립 문서 ':'Concept docs ')+cs.length+'</summary>'+cs.map(c=>'<div class="vs-pi"><a href="#" data-vsf="'+esc(c.file)+'">'+esc(c.name)+'</a></div>').join('')+'</details>';
  return s; }
function vsHistBind(){ document.querySelectorAll('[data-vsf]').forEach(a=>a.onclick=e=>{ e.preventDefault(); vscode.postMessage({type:'orch:visionOpen',file:a.dataset.vsf}); }); }
// 2026-12-08 사용자 지시: 컨설팅 단추, 진행, 결과 = Role 탭 Consultant 블록(rCons). 종전 Overview Overall Review 카드. 주제 입력창은 확장이 띄움
function rcPaint(){ const el=document.getElementById('rCons'); if(!el) return; const c=(vsMeta&&vsMeta.consult)||null;
  el.innerHTML='<div class="rcons-h"><b>'+(KO?'컨설팅':'Consulting')+'</b><span class="a-sp"></span><button class="sec" id="csRun" title="'+esc(KO?'VMO 컨설팅 검토: VM 전체 진단, 로드맵, 개선안(AI Agent 호출 1회, 읽기 전용). 결과 할 일은 Role 작업으로 넘어감':'VMO consulting review: assessment, roadmap and proposals (one read-only AI Agent call). Work items go to Role queues')+'">'+(KO?'컨설팅':'Consult')+'</button></div>'+(c?csBlock(c):'<div class="vs-kv"><span>'+(KO?'컨설팅':'Consult')+'</span><span>'+(KO?'불러오는 중':'Loading')+'</span></div>');
  const run=document.getElementById('csRun'); if(run){ run.disabled=!!(c&&c.running); run.textContent=c&&c.running?(KO?'컨설팅 중':'Consulting'):(KO?'컨설팅':'Consult'); run.onclick=function(){ vscode.postMessage({type:'orch:consult'}); }; }
  csBind(); const hh=document.getElementById('rConsHist'); if(hh){ const hs=vsHist(vsMeta&&vsMeta.history); hh.innerHTML=hs?'<div class="rcons-h"><b>'+(KO?'지난 기록':'History')+'</b><span class="a-sp"></span><small class="mutx">'+(KO?'진단 사다리 L4':'Diagnosis ladder L4')+'</small></div>'+hs:''; hh.hidden=!hs; vsHistBind(); } }
// 2026-11-30 사용자 지시: BATCH JOB 카드(orch-batch.js). 입력 칸은 다시 그리지 않음
const BJP={intake:['전체 범위 확정 중','fixing scope'],scope:['범위 확정 중','fixing scope'],plan:['플랜 수립 중','planning'],confirm:['플랜 확인 대기','waiting for your OK'],run:['순차 진행','applying one by one']};
let bjSesShown=false;
function bjSes(list){ const b=$('bjSes'); const on=new Set([...b.querySelectorAll('input:checked')].map(i=>i.value)); b.innerHTML=(list||[]).length?list.map(s=>'<label class="vs-pi" style="display:block"><input type="checkbox" value="'+esc(s.id)+'"'+(on.has(s.id)?' checked':'')+'> '+esc(s.title)+' <span class="mutx">'+esc(dtm(s.at))+(s.editing?(KO?' · 최근 30분 안에 고침 ':' · editing ')+s.editing:'')+'</span>'+(s.ask?'<div class="mutx">'+esc(s.ask)+'</div>':'')+'</label>').join(''):'<div class="mutx">'+(KO?'최근 7일 세션 없음':'No sessions in 7 days')+'</div>'; }
let bjD=null, bjOpenD={items:true,human:true,extra:false,past:false};
function bjDur(sec){ if(!(sec>0)) return '-'; const m=Math.floor(sec/60); return m>=60?Math.floor(m/60)+(KO?'시간 ':'h ')+(m%60)+(KO?'분':'m'):m>0?m+(KO?'분 ':'m ')+(sec%60)+(KO?'초':'s'):sec+(KO?'초':'s'); }
function bjHm(ms){ if(!ms) return '-'; const d=new Date(ms); const z=n=>String(n).padStart(2,'0'); const t=new Date(); return (d.toDateString()===t.toDateString()?'':z(d.getMonth()+1)+'-'+z(d.getDate())+' ')+z(d.getHours())+':'+z(d.getMinutes()); }
function bjSt(r,cur){ if(cur&&cur.id===r.id) return ['run',KO?r.step:'working']; const m={pending:KO?'대기':'waiting',applying:KO?'AI 가 고치는 중':'applying',approved:KO?'반영 전 점검':'checking','apply-failed':KO?'실패, 다시 세우는 중':'failed',superseded:KO?'다시 세움':'reworked'}; if(r.ended) return [r.ended==='반영'?'ok':'hold',KO?r.ended:({'반영':'applied'}[r.ended]||r.ended)]; return [r.status==='apply-failed'?'bad':'wait',(r.status==='apply-failed'&&r.fail&&KO?'실패, '+r.fail.act:m[r.status]||r.status)]; }
// 2026-12-02 사용자 지시 'BATCH JOB 실패 시 원인 확인, 보완 뒤 재시도': 상태 칸 = 실패 원인과 진행(재시도 횟수, 고친 안 수). 마우스를 올리면 실패 내용과 진단 원인
function bjFail(r){ const f=r.fail; if(!f) return ''; const n=[]; if(f.retries) n.push((KO?'재시도 ':'retry ')+f.retries); if(f.fixes) n.push((KO?'고친 안 ':'fixed ')+f.fixes); return n.length?' ('+n.join(', ')+')':''; }
function bjFailTip(r){ const f=r.fail; if(!f) return ''; return (KO?'실패: ':'failed: ')+f.what+(f.cause?(KO?' · 원인: ':' · cause: ')+f.cause:'')+' · '+f.act; }
// 2026-12-01 R311: 항목 상태가 바뀐 때만 실행 중 행으로 스크롤. 같으면 보던 위치 유지. 접힌 목록은 서명을 비워 펼친 뒤 다시 맞춤
let bjSig='';
function bjKeep(tw,s,R,top){ const sig=s.id+'|'+R.map(r=>r.id+':'+r.status+':'+(r.step||'')).join(','); const same=bjSig.split('|')[0]===s.id, chg=sig!==bjSig; if(!tw.clientHeight){ bjSig=''; return; } bjSig=sig; if(same) tw.scrollTop=top; if(!chg) return;
  const t=tw.querySelector('tr.run'); if(!t) return; const th=tw.querySelector('thead'), hd=th?th.getBoundingClientRect().height:0, b=tw.getBoundingClientRect(), r=t.getBoundingClientRect(); if(r.top<b.top+hd||r.bottom>b.top+tw.clientHeight) tw.scrollTop+=r.top-b.top-hd; }
// 2026-12-03 사용자 지시: BATCH JOB 이름 = 요청 이름(예 VM 멀티 프로젝트 P5 팩 구분(NSCM)), 옆에 같이 등록한 요청 전체 목록 진척율(orch-batch projOf)
//   지금 도는 BATCH JOB 이 그 요청이 아니면(보완, 속도) 요청 이름 옆에 대기 사유와 지금 도는 BATCH JOB 이름을 흐리게 붙임
/** 2026-12-03 사용자 지적 'P4 가 아닌 P5 가 보임': 앞 단계 요청 BATCH JOB 은 끝났는데 GATE 파일이 없으면 그 단계를 먼저 표시(P4 GATE 미통과, 관련 보완 진행 수) */
function bjStuck(k){ if(!k) return ''; const lab=esc(k.stage||(KO?'앞 단계':'prev step'));
  const fx=!k.fixN?(KO?'관련 보완 항목 없음, 확인 필요':'no fix items, check needed'):k.fixDone<k.fixN?(KO?'보완 진행 중('+lab+' 관련 '+k.fixN+'건 중 끝 '+k.fixDone+'건)':'fixing ('+k.fixDone+'/'+k.fixN+')'):(KO?lab+' 관련 보완 '+k.fixN+'건 끝, GATE 다시 판정 차례':'fixes done, gate re-check next');
  return '<span class="bj-stuck" title="'+esc((KO?'GATE 파일 없음: ':'gate file missing: ')+k.gate+(k.producer?(KO?' · 요청 BATCH JOB ':' · request ')+k.producer.batch+(KO?' 끝 ':' ended ')+k.producer.end:''))+'"><b>'+lab+(KO?' GATE 미통과':' gate not passed')+'</b> <span class="mutx">'+esc(fx)+'</span></span> · '+(KO?'다음 ':'next ');}
function bjName(d){ const s=d.st, j=d.proj; const own=s?esc(s.title||((KO?({'속도':'속도 BATCH JOB','보완':'보완 BATCH JOB'}[s.topic]||s.topic):s.topic))):'';
  if(!j) return '<b>'+own+'</b>';
  let h='<span>'+bjStuck(j.stuck)+'<b>'+esc(j.title)+'</b> <b class="bj-pct" title="'+esc(KO?j.group+' 요청 '+j.total+'건 중 끝 '+j.done+'건':j.done+' of '+j.total+' requests done')+'">'+(KO?'전체 ':'all ')+j.done+'/'+j.total+' ('+j.pct+'%)</b>';
  if(!j.running) h+=' <span class="mutx">'+(j.gate?(KO?'GATE 판정 중':'gate check'):j.ready?(KO?'다음 차례':'next'):(KO?'선행 대기':'waiting'))+(s&&!j.gate?(KO?', 지금 ':', now ')+own:'')+'</span>';
  return h+'</span>'; }
/** 진행 중인 BATCH JOB 없음 판정(개선안 20261212061653_SELF, 사용자 지시 R525). 왼쪽 아래 칸 숨김(paintBatch 의 body.bjidle)과 '지금 실행 중' 카드(bjRunCards)가 같이 씀. 2026-12-08 항목이 다 끝났는데 마무리 전(run)인 BATCH JOB 도 진행 중 아님 */
/* R590(2026-12-11 지시, 개선안 20261217162624_SELF): 카드 완료 수에서 보류(held.n)를 뺌. 카드 숨김(bjIdle), data-bjdone, bjShownReport 는 종전 p.done */
function bjShow(p){ p=p||{}; const hn=(p.held&&Number(p.held.n))||0, t=Number(p.total)||0, d=Math.max(0,(Number(p.done)||0)-hn); return { done:d, other:Math.max(0,(Number(p.other)||0)-hn), pct:t?Math.round(d*100/t):0, held:hn?' · '+(KO?'보류 ':'held ')+hn+'(SKIP '+((p.held.skip)||0)+')':'' }; }
function bjIdle(s,p){ return !(s&&p)||(s.phase==='run'&&p.total>0&&p.done>=p.total&&!(p.curs&&p.curs.length)&&!p.cur); }
/** R354(2026-12-02 지시): 시작 조건을 채웠는데 진행 중인 BATCH JOB 이 없을 때 시작 대기 사유. r.why = 호출 쪽이 넘긴 사유, 없으면 카드 자료(꺼짐, AI 다른 일)로 정함 */
function bjWhy(r,d){ const w=r.why||(d.on===false?(KO?'BATCH JOB 꺼짐':'batch off'):d.agent&&d.agent.busy?(KO?'AI 가 다른 일 중':'AI busy'):(KO?'사유 미확인':'reason unknown')); return ' <span class="vs-dim">('+(KO?'시작 대기: ':'start waits: ')+esc(w)+')</span>'; }
// 개선안 20261212143510_SELF: 깨어 있기 도우미 상태와 1시간 멈춤 횟수 1줄(workbench.js postBatch 의 awake = orch-awake.js status())
function bjAwake(d){ const a=d&&d.awake; if(!a) return ''; return '<div class="vs-kv" title="'+esc(a.why||'')+'"><span>'+(KO?'깨어 있기':'Keep awake')+'</span><span>'+(a.on?(KO?'켬(PID '+a.pid+')':'on (PID '+a.pid+')'):(KO?'꺼짐':'off')+(a.why?' <span class="mutx">'+esc(a.why)+'</span>':''))+' · '+(KO?'1시간 멈춤 '+a.n+'번':'stalls 1h '+a.n)+(a.n?' <span class="mutx">('+(KO?'합 ':'total ')+a.sec+(KO?'초':'s')+')</span>':'')+'</span></div>'; }
function paintBatch(d){ if(!d) return; if('started' in d) bjLock(false); if(d.sessions) bjSes(d.sessions); if(d.started){ $('bjForm').hidden=true; $('bjText').value=''; } bjD=d;
  const s=d.st, p=d.prog; const R=(s&&s.rows)||[]; { const pi=(p&&p.par)||null; document.querySelectorAll('input[name=bjPar]').forEach(i=>{ i.checked=(Number(i.value)>1)===((d.par||1)>1); i.disabled=!!(pi&&pi.why&&s&&(s.phase==='run'||s.phase==='confirm')&&Number(i.value)>1&&(d.par||1)===1); }); { const ps=$('bjParSel'); if((d.par||1)>1 && document.activeElement!==ps) ps.value=String(d.par); } $('bjParN').textContent=pi?(pi.why?pi.why:(KO?'남은 '+pi.left+'건 중 같이 할 수 있는 항목 '+pi.can+'건':pi.can+' of '+pi.left+' can run together')+(pi.cap?(KO?' · 지금 부하로 '+(pi.cap.n>1?pi.cap.n+'건까지':'1건씩')+(pi.cap.why?'('+pi.cap.why+')':''):' · now limited to '+pi.cap.n):'')):(KO?'다음 BATCH JOB 에도 적용':'applies to next batches'); if(d.parNote) $('bjParN').textContent=d.parNote+' · '+$('bjParN').textContent; }
  const bv=bjShow(p); $('bjN').textContent=p?' '+bv.done+'/'+p.total:''; let h='';
  // 2026-12-07 사용자 'BATCH JOB 작업을 하고 있지 않을때는 올빗모드에서 왼쪽하단에 표기하지 않도록': 진행 중 BATCH JOB 없음 = body.bjidle(orch-orbit.js CSS 가 왼쪽 아래 칸 숨김), 바뀌면 왼쪽 칸 자리 다시 잡음
  { const idle=bjIdle(s,p); if(document.body.classList.contains('bjidle')!==idle){ document.body.classList.toggle('bjidle',idle); if(window.jvDockLater) window.jvDockLater(); } }
  if(d.on===false) h+='<div class="mutx">'+(KO?'꺼짐(harness.json orch.batchMode)':'Off (orch.batchMode)')+'</div>';
  if(s&&p){ const ph=BJP[s.phase]||[s.phase,s.phase];
    h+='<div class="bj-top">'+bjName(d)+'<span class="mutx">'+(KO?'시작 ':'start ')+esc(bjHm(p.since))+' · '+(KO?'지난 시간 ':'elapsed ')+elT(p.since,0)+'</span></div>';
    h+='<div class="bj-steps">'+p.stages.map((n,i)=>'<span class="'+(i<p.stage?'d':i===p.stage?'n':'')+'">'+(i+1)+'. '+esc(n)+'</span>').join('')+'</div>';
    h+='<div class="bj-bar" role="progressbar" aria-valuenow="'+bv.pct+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+bv.pct+'%"></i></div>';
    h+='<div class="bj-cnt"><b>'+bv.done+'/'+p.total+'</b> ('+bv.pct+'%) · '+(KO?'반영 ':'applied ')+p.applied+' · '+(KO?'그 밖 끝 ':'other ')+bv.other+' · '+(KO?'실패 ':'failed ')+p.failed+(p.held?' · <span class="bj-held" title="'+(KO?'시간 초과 보류 '+p.held.slow+', 시간 초과 SKIP(1시간 넘음) '+p.held.skip+', 앞 차례 보류 '+p.held.dep+', 보완 프로젝트 보류 '+p.held.proj+'. 목록 .vibe/orch/batch_slow.md':'slow hold '+p.held.slow+', over 1h skip '+p.held.skip+', after held '+p.held.dep+', project park '+p.held.proj+'. List .vibe/orch/batch_slow.md')+'">'+(KO?'보류 ':'held ')+p.held.n+(p.held.slow+p.held.skip+p.held.dep?' ('+(KO?'시간 초과 ':'slow ')+(p.held.slow+p.held.skip+p.held.dep)+(p.held.skip?(KO?', SKIP ':', skip ')+p.held.skip:'')+')':'')+'</span>':'')+(p.retried?' · '+(KO?'재시도 ':'retried ')+p.retried:'')+' · '+(KO?'남음 ':'left ')+(p.total-p.done)+'</div>';
    const ag=d.agent; let nowT=''; if(s.paused) nowT=KO?'멈춤(다시 진행을 누르면 이어서 함)':'paused';
    else if((p.curs||[]).length>1) nowT='<b>'+(KO?'병렬 ':'parallel ')+p.curs.length+(KO?'건':'')+'</b> '+p.curs.map(r=>r.no+(KO?'번 ':'. ')+esc(r.title)+' · '+esc(KO?r.step:'working')+' '+elT(bjT0(r,p.now),r.sec)).join('<br>');
    else if(p.cur) nowT=p.cur.no+(KO?'번 ':'. ')+esc(p.cur.title)+' · <b>'+esc(KO?p.cur.step:'working')+'</b> '+elT(bjT0(p.cur,p.now),p.cur.sec)+((p.cur.targets||[]).length?'<div class="mutx">'+esc(p.cur.targets.join(', '))+'</div>':'');
    else if(s.phase==='scope') nowT=(KO?'새 항목이 더 없는지 봄. 지금 ':'collecting ')+p.total+(KO?'건, 확정 ':', fixed at ')+bjHm(p.scopeTo)+(KO?' 이후':'');
    else if(s.phase==='intake') nowT=KO?'요청과 세션 기록을 읽어 전체 목록을 만드는 중':'reading request and sessions';
    else if(s.phase==='plan') nowT=KO?'목록 '+p.total+'건의 진행 순서를 정하는 중':'ordering items';
    else if(s.phase==='confirm') nowT=KO?'플랜 확인 대기. 아래 목록을 보고 진행을 누름':'waiting for your OK';
    else if(p.next) nowT=(KO?'다음 차례 ':'next ')+p.next.no+(KO?'번 ':'. ')+esc(p.next.title)+(p.next.wait?'<div class="mutx">'+esc(p.next.wait)+'</div>':'');
    h+='<div class="vs-kv"><span>'+(KO?'지금':'Now')+'</span><span>'+nowT+'</span></div>';
    if(p.cur&&p.next) h+='<div class="vs-kv"><span>'+(KO?'다음':'Next')+'</span><span>'+p.next.no+(KO?'번 ':'. ')+esc(p.next.title)+'</span></div>';
    if(p.eta) h+='<div class="vs-kv"><span>'+(KO?'끝':'Ends')+'</span><span>'+(p.eta.why?esc(p.eta.why):'<b>'+bjHm(p.eta.at)+'</b> <span class="mutx">'+(KO?'남은 '+p.eta.n+'건'+(p.eta.turns<p.eta.n?'(병렬 '+p.eta.turns+'차례)':'')+' x '+p.eta.from+' '+p.eta.samples+'건 중앙값 '+bjDur(p.eta.med)+' 로 계산한 값':p.eta.n+' left x median '+bjDur(p.eta.med)+' ('+p.eta.samples+' samples)')+'</span>')+'</span></div>';
    if(ag) h+='<div class="vs-kv"><span>AI</span><span>'+(ag.busy?(KO?'작업 중':'busy'):(KO?'쉬는 중':'idle'))+(ag.queued?' · '+(KO?'줄 ':'queued ')+ag.queued:'')+(ag.last?' · <span class="mutx">'+esc(ag.last.at)+' '+esc(ag.last.text)+'</span>':'')+'</span></div>';
    h+=bjAwake(d);
    if(s.scopeNote) h+='<div class="vs-kv"><span>'+(KO?'범위':'Scope')+'</span><span>'+esc(s.scopeNote)+'</span></div>';
    if(s.planNote) h+='<div class="vs-kv"><span>'+(KO?'플랜':'Plan')+'</span><span>'+esc(s.planNote)+'</span></div>';
    h+='<div class="vs-l1">'+(s.phase==='confirm'?'<button class="sec" data-bj="confirm">'+(KO?'이 플랜으로 진행':'Proceed')+'</button> ':'')+(s.paused?'<button class="sec" data-bj="resume">'+(KO?'다시 진행':'Resume')+'</button> ':'<button class="sec" data-bj="pause">'+(KO?'멈춤':'Pause')+'</button> ')+'<button class="sec" data-bj="close">'+(KO?'여기서 마무리':'Close now')+'</button> <button class="sec" data-bjf="'+esc(s.file)+'">'+(KO?'전체 기록':'Record')+'</button></div>';
    if(R.length) h+='<details class="vs-p" data-bjd="items"'+(bjOpenD.items?' open':'')+'><summary>'+(KO?'전체 목록 ':'All items ')+bv.done+'/'+p.total+'</summary><div class="bj-tw"><table class="bj-t"><thead><tr><th>#</th><th>'+(KO?'항목':'Item')+'</th><th>'+(KO?'같이':'With')+'</th><th>'+(KO?'상태':'Status')+'</th><th>'+(KO?'시작':'Start')+'</th><th>'+(KO?'걸린 시간':'Took')+'</th></tr></thead><tbody>'+R.map(r=>{ const t=bjSt(r,(p.curs||[]).find(c=>c.id===r.id)||p.cur); return '<tr class="'+t[0]+'" title="'+esc(r.id+((r.targets||[]).length?' · '+r.targets.join(', '):'')+(r.wait?' · '+r.wait:''))+'"><td>'+r.no+'</td><td>'+esc(r.title)+'</td><td title="'+esc(r.noPar||r.lessWhy||'')+'">'+(r.wave?(KO?'병렬 ':'G')+r.wave:r.ended?'':(KO?'단독':'alone'))+'</td><td'+(r.fail?' title="'+esc(bjFailTip(r))+'"':'')+'>'+esc(t[1]+bjFail(r))+'</td><td>'+bjHm(r.start)+'</td><td>'+(r.ended?bjDur(r.sec):r.step?elT(bjT0(r,p.now),r.sec):'-')+'</td></tr>'; }).join('')+'</tbody></table></div></details>';
    if((s.human||[]).length) h+='<details class="vs-p" data-bjd="human"'+(bjOpenD.human?' open':'')+'><summary>'+(KO?'사람 결정 ':'Decisions ')+s.human.length+'</summary>'+s.human.map(q=>'<div class="vs-pi">'+esc(q.title)+'<div class="mutx">'+esc(q.question||'')+'</div></div>').join('')+'</details>';
    if((p.deferredRows||[]).length) h+='<details class="vs-p" data-bjd="extra"'+(bjOpenD.extra?' open':'')+'><summary>'+(KO?'추가 항목(마무리 뒤 일괄) ':'Extras, after this batch ')+p.deferredRows.length+'</summary>'+p.deferredRows.map(r=>'<div class="vs-pi" title="'+esc(r.id)+'">'+esc(r.title)+'</div>').join('')+'</details>';
  } else h+=(d.proj?'<div class="bj-top">'+bjName(d)+'</div>':'')+'<div class="mutx">'+(KO?'진행 중인 BATCH JOB 없음':'No batch running')+(d.agent&&d.agent.busy?(KO?' · AI 는 다른 일 중 ':' · AI busy ')+esc((d.agent.last&&d.agent.last.text)||d.agent.current):'')+'</div>'+bjAwake(d);
  if((d.reqs||[]).length) h+='<div class="vs-kv"><span>'+(KO?'대기':'Queue')+'</span><span>'+d.reqs.map(r=>esc(r.title)+(r.after&&!r.ready?' <span class="vs-dim">('+(r.orphan?(KO?'선행 결과 없음, 확인 필요: ':'blocked, no producer: '):(r.producer&&r.producer.hold&&r.producer.title?esc(r.producer.title)+': ':(KO?'선행 대기: ':'waits for: ')))+esc(r.after)+(!r.orphan&&r.producer&&r.producer.title&&!r.producer.hold?(KO?' (만들 요청: ':' (made by: ')+esc(r.producer.title)+')':'')+')</span>':'')+(r.orphan?' <a href="#" data-bjg="'+esc(r.id)+'" title="'+esc(KO?'선행 결과 폴더를 고친 뒤 GATE 판정 요청을 줄 맨 앞에 다시 올림':'queue a gate re-check at the front')+'">'+(KO?'GATE 다시 판정':'gate re-check')+'</a>':'')+(r.ready&&!s?bjWhy(r,d):'')+' <a href="#" data-bjq="'+esc(r.id)+'">'+(KO?'취소':'cancel')+'</a>').join('<br>')+'</span></div>';
  if((d.hist||[]).length) h+='<details class="vs-p" data-bjd="past"'+(bjOpenD.past?' open':'')+'><summary>'+(KO?'지난 BATCH JOB ':'Past ')+d.hist.length+'</summary>'+d.hist.map(x=>'<div class="vs-pi"><a href="#" data-bjf=".vibe/orch/batches/'+esc(x.id)+'.md">'+esc(x.id)+'</a> · '+esc(x.topic)+' · '+(KO?'반영 ':'applied ')+x.done+'/'+x.n+(x.deferred&&x.deferred.length?(KO?' · 추가 ':' · extra ')+x.deferred.length:'')+' · '+esc(x.at||'')+' ~ '+esc(x.end||'')+'</div>').join('')+'</details>';
  if(lastBoard) aRun(lastBoard);
  const bd=$('bjBody'); const tw=bd.querySelector('.bj-tw'); const st=tw?tw.scrollTop:0; bd.innerHTML=h; const t2=bd.querySelector('.bj-tw'); if(t2) bjKeep(t2,s,R,st);
  bd.querySelectorAll('[data-bjd]').forEach(e=>e.ontoggle=()=>{ bjOpenD[e.dataset.bjd]=e.open; });
  bd.querySelectorAll('[data-bj]').forEach(b=>b.onclick=()=>{ b.disabled=true; vscode.postMessage({type:'orch:batchCtl',act:b.dataset.bj}); });
  bd.querySelectorAll('[data-bjq]').forEach(a=>a.onclick=e=>{ e.preventDefault(); vscode.postMessage({type:'orch:batchCtl',act:'cancelReq',id:a.dataset.bjq}); });
  bd.querySelectorAll('[data-bjg]').forEach(a=>a.onclick=e=>{ e.preventDefault(); vscode.postMessage({type:'orch:batchCtl',act:'regate:'+a.dataset.bjg}); });
  bd.querySelectorAll('[data-bjf]').forEach(a=>a.onclick=e=>{ e.preventDefault(); vscode.postMessage({type:'orch:batchOpen',file:a.dataset.bjf}); }); drawBusy(); }
document.querySelectorAll('input[name=bjPar]').forEach(i=>i.onchange=()=>{ if(i.checked) vscode.postMessage({type:'orch:batchCtl',act:'par',n:Number(i.value)>1?Number($('bjParSel').value):1}); }); $('bjParSel').onchange=()=>{ const r=[...document.querySelectorAll('input[name=bjPar]')].find(i=>i.value==='2'); if(r.disabled) return; r.checked=true; vscode.postMessage({type:'orch:batchCtl',act:'par',n:Number($('bjParSel').value)}); };
$('bjNew').onclick=()=>{ $('bjForm').hidden=!$('bjForm').hidden; if(!$('bjForm').hidden) $('bjText').focus(); };
$('bjCancel').onclick=()=>{ $('bjForm').hidden=true; };
$('bjSesBox').ontoggle=()=>{ if($('bjSesBox').open) vscode.postMessage({type:'orch:batchSessions'}); };
// 개선안 20261201090238_SELF_3(규칙 R319): 누르면 시작 단추를 잠그고 '접수하는 중' 표시. 확장이 started 값을 담은 batch 메시지를 보내면 paintBatch 가 풂. 응답이 없으면 15초 뒤 풂
let bjLockT=0; function bjLock(on){ const b=$('bjGo'); if(!b) return; clearTimeout(bjLockT); bjLockT=0; if(on){ if(!b.dataset.t) b.dataset.t=b.textContent; b.disabled=true; b.textContent=KO?'접수하는 중':'Sending'; bjLockT=setTimeout(()=>bjLock(false),15000); } else { b.disabled=false; if(b.dataset.t) b.textContent=b.dataset.t; } }
$('bjGo').onclick=()=>{ if($('bjGo').disabled) return; bjLock(true); vscode.postMessage({type:'orch:batchStart',text:$('bjText').value,pending:$('bjPend').checked,confirm:$('bjConf').checked,sessions:[...$('bjSes').querySelectorAll('input:checked')].map(i=>i.value)}); };
// 2026-11-20 Dictionary 탭(사용자 지시: VM, VMO 가 쓰는 약자 전체 설명). 자료 = 확장(orch-dict.js)이 원천 파일에서 만든 묶음
let dcGroups=[]; let dcSel='R'; let dcQ='';
function dcMark(t,q){ const s=esc(t); if(!q) return s; const i=s.toLowerCase().indexOf(q.toLowerCase()); return i<0?s:s.slice(0,i)+'<mark>'+s.slice(i,i+q.length)+'</mark>'+s.slice(i+q.length); }
function paintDict(){
  if(!dcGroups.length) return; if(!dcGroups.some(g=>g.id===dcSel)) dcSel=dcGroups[0].id;
  const q=dcQ.trim(); const ql=q.toLowerCase(); const hit=it=>!ql||(it.code+' '+it.name+' '+it.desc+' '+it.extra).toLowerCase().indexOf(ql)>=0;
  $('dcNav').innerHTML=dcGroups.map(g=>{ const n=q?g.items.filter(hit).length:g.items.length; return '<button data-dg="'+esc(g.id)+'" class="'+(!q&&g.id===dcSel?'on':'')+'"'+(q&&!n?' style="opacity:.45"':'')+'><span><b>'+esc(g.id)+'</b> '+esc(g.title.replace(/[(].*[)]$/,''))+'</span><span class="c">'+n+'</span></button>'; }).join('');
  $('dcNav').querySelectorAll('[data-dg]').forEach(b=>b.onclick=()=>{ dcSel=b.dataset.dg; dcQ=''; $('dcQ').value=''; paintDict(); $('dcList').scrollIntoView({block:'nearest'}); });
  const gs=q?dcGroups.map(g=>({g:g,items:g.items.filter(hit)})).filter(x=>x.items.length):dcGroups.filter(g=>g.id===dcSel).map(g=>({g:g,items:g.items}));
  let total=0; const row=it=>{ total++; return '<div class="dc-r"><span class="dc-code">'+dcMark(it.code,q)+'</span><div>'+(it.name?'<div class="dc-nm">'+dcMark(it.name,q)+'</div>':'')+'<div class="dc-ds">'+dcMark(it.desc,q)+'</div>'+(it.extra?'<div class="dc-ex">'+dcMark(it.extra,q)+'</div>':'')+'</div></div>'; };
  $('dcList').innerHTML=gs.length?gs.map(x=>'<div class="dc-h"><h3>'+esc(x.g.title)+'</h3><span>'+esc(x.g.src)+'</span></div><div class="dc-g">'+x.items.map(row).join('')+'</div>').join(''):'<div class="empty">'+(KO?'찾은 항목 없음':'No match')+'</div>';
  $('dcN').textContent=q?(KO?'찾은 항목 '+total+'개':total+' found'):(KO?'전체 '+dcGroups.reduce((n,g)=>n+g.items.length,0)+'개 · 묶음 '+dcGroups.length:'');
}
$('dcQ').oninput=()=>{ dcQ=$('dcQ').value; paintDict(); };
function propMeta(m){ if(!m) return; $('prMeta').textContent=(m.enabled?(KO?'자동 분석 '+m.everyHours+'시간마다 · 최근 '+m.days+'일 기록':'auto every '+m.everyHours+'h'):(KO?'자동 분석 끔':'auto off'))+(m.lastAt?' · '+(KO?'마지막 분석 ':'last ')+dtm(m.lastAt)+' '+(m.lastResult||''):(KO?' · 분석 이력 없음':'')); }
$('prAll').onchange=paintProp; $('prNow').onclick=()=>{vscode.postMessage({type:'orch:propReview'});show('agent');};
// 개선안 20261210001446_SELF(규칙 R461): 에이전트가 답하는 동안 Console 마지막 줄에 VM 로고 모양 이중 진자(시작점 원, 가운데 흰색). 운동식과 그림은 workbench.js 와 같은 kitDp
//   켜고 끄기 = start, end 이벤트와 agentStatus 의 busy. 탭이 가려진 동안에는 계산하지 않고 0.5초마다 다시 봄
//   운동식과 그리기 = webview-kit.js kitDp(개선안 20261214082427_SELF). 여기는 붙일 자리(DP.el)와 켜고 끄기만 둠
const DP={el:null,p:null,K:null};
// 그림을 Console 맨 끝에 둠. 줄이 붙거나 Console 을 지운 뒤에도 다시 맨 끝. 맨 아래를 보고 있을 때만 따라 내려감
function dpPut(){if(!DP.K||!DP.K.D.on)return;const b=$('agB'),s=scroller('agB');if(b.lastChild===DP.el)return;const stick=s.scrollHeight-s.scrollTop-s.clientHeight<60;b.appendChild(DP.el);if(stick)s.scrollTop=s.scrollHeight;}
function dpRun(on){on=!!on;if(on&&!DP.el){const e=document.createElement('div');e.className='agdp';e.innerHTML='<svg class="dpend" viewBox="-13 -13 26 26" aria-hidden="true"><line class="dpl1"/><line class="dpl2"/><circle class="dpb2" r="1.3"/><circle class="dpv" r="1.5"/><circle class="dpb1" r="1.5"/><circle class="dpc" r="0.65"/></svg>';
    const q=c=>e.querySelector(c);DP.el=e;DP.p={L1:q('.dpl1'),L2:q('.dpl2'),B1:q('.dpb1'),C:q('.dpc'),B2:q('.dpb2')};DP.K=kitDp(k=>DP.p[k],()=>DP.el.getClientRects().length>0);}
  if(DP.K){const was=DP.K.D.on;DP.K.run(on);if(was&&!on)DP.el.remove();}
  dpPut();}
function agAdd(m){
  const t=String(m.at||'').replace('T',' ').slice(11,19);
  if(m.kind==='start') add('agB','\\n▶ '+t+'  '+(m.text||'')+'\\n','cmd');
  else if(m.kind==='text') add('agB',(m.text||'')+'\\n','');
  else if(m.kind==='tool') add('agB','  · '+(m.name||'')+' '+(m.text||'')+'\\n','warn');
  else if(m.kind==='user') agUser('agB',t,m.text);
  else if(m.kind==='end') add('agB',(m.ok?'■ ':'✖ ')+t+'  '+(m.text||'')+'\\n',m.ok?'ok':'bad');
  else add('agB','ℹ '+t+'  '+(m.text||'')+'\\n','');
  if(m.kind==='start') dpRun(true); else if(m.kind==='end') dpRun(false); else dpPut();
}
function agStatus(s){ if(!s) return; if(s.on!==undefined) paintTgl(s.on); $('agBox').classList.toggle('busy',!!s.busy); dpRun(s.busy); if(s.mode) $('agBox').dataset.mode=s.mode; $('agInfo').textContent=(s.on===false?(KO?'VMO 꺼짐 · 직접 지시만 실행':'VMO off · direct asks only'):(KO?'VMO 켬':'VMO on'))+(s.askQueued?(KO?' · 대기 ':' · queued ')+s.askQueued:''); $('agSt').textContent=(s.on===false?(KO?'꺼짐 · ':'off · '):'')+(s.enabled?(KO?'자동 조치 켬':'auto on'):(KO?'자동 조치 끔':'auto off'))+' · '+(s.busy?(KO?'조치 중 ':'working ')+(s.current||''):(KO?'대기':'idle'))+(s.queued?' · '+(KO?'대기열 ':'queued ')+s.queued:'')+' · '+(KO?'최근 1시간 ':'last hour ')+s.perHour+'/'+s.maxPerHour; const c=$('agN'); c.style.display=s.busy?'':'none'; c.textContent=s.busy?'●':''; }
// 프롬프트 창: Workbench 와 같은 키(Enter 전송 · Shift+Enter 줄바꿈 · 한글 조합 중 Enter 는 조합 확정만 · 첫 줄 ↑ / 마지막 줄 ↓ = 이전 입력) · 실행 중 전송 = 대기열
const AH={list:((st00()||{}).agentHist)||[],idx:-1,draft:''};
function st00(){ try{ return vscode.getState()||{}; }catch(e){ return {}; } }
// 2026-11-26 R178 본문 옆 영역 접기(사건·개선안 오른쪽, 약자 사전·자가진단·이력 왼쪽) · 상태 = vscode.setState side
const SIDE_R={inc:1,pr:1};
// 2026-11-26 R179 영역과 본문 사이 경계 막대 · 끌어서 너비 조절(workbench.js .lsplit 방식) · 상태 = vscode.setState sideW
const SIDE_P=':scope>.tls,:scope>.dc-nav,:scope>.hc-nav', SIDE_MIN=140;
function sideSplit(w){ const k=w.dataset.side, p=w.querySelector(SIDE_P); if(!p) return; let sp=w.querySelector(':scope>.sideS'); if(!sp){ sp=document.createElement('div'); sp.className='sideS'; sp.dataset.k=k; sp.setAttribute('role','separator'); sp.setAttribute('aria-orientation','vertical'); if(SIDE_R[k]) w.insertBefore(sp,p); else p.after(sp); } sp.title=KO?'끌어서 너비 조절':'Drag to resize'; try{ sp.style.order=getComputedStyle(p).order; }catch(e){} const px=+((st00().sideW||{})[k]||0); p.style.width=px>=SIDE_MIN?px+'px':''; }
document.addEventListener('pointerdown',e=>{ const sp=e.target&&e.target.closest&&e.target.closest('.sideS[data-k]'); if(!sp||e.button!==0) return; const w=sp.parentElement, p=w&&w.querySelector(SIDE_P); if(!p) return; const k=sp.dataset.k, r=!!SIDE_R[k], x0=e.clientX, w0=p.getBoundingClientRect().width, MAX=Math.max(SIDE_MIN,Math.round(w.getBoundingClientRect().width*0.6)); let nw=w0;
  kitDrag(sp,e,function(ev){ const d=ev.clientX-x0; nw=Math.round(Math.max(SIDE_MIN,Math.min(MAX,r?w0-d:w0+d))); p.style.width=nw+'px'; },
  function(){ const s=st00(), sw=Object.assign({},s.sideW||{}); sw[k]=nw; try{ vscode.setState(Object.assign({},s,{sideW:sw})); }catch(er){} });
});
document.addEventListener('dblclick',e=>{ const sp=e.target&&e.target.closest&&e.target.closest('.sideS[data-k]'); if(!sp) return; const s=st00(), sw=Object.assign({},s.sideW||{}); delete sw[sp.dataset.k]; try{ vscode.setState(Object.assign({},s,{sideW:sw})); }catch(er){} sideApply(); });
function sideApply(){ const sc=st00().side||{}; document.querySelectorAll('[data-side]').forEach(w=>{ const k=w.dataset.side, off=!!sc[k], r=!!SIDE_R[k]; w.classList.toggle('sc-off',off); sideSplit(w); const b=w.querySelector(':scope>.sideT'); if(!b) return; const lb=off?(KO?'영역 펴기':'Expand panel'):(KO?'영역 접기':'Collapse panel'); b.textContent=(off!==r)?'▶':'◀'; b.title=lb; b.setAttribute('aria-label',lb); b.setAttribute('aria-expanded',off?'false':'true'); }); }
document.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('.sideT[data-k]'); if(!b) return; const s=st00(), sc=Object.assign({},s.side||{}), k=b.dataset.k; sc[k]=!sc[k]; try{ vscode.setState(Object.assign({},s,{side:sc})); }catch(er){} sideApply(); });
function ahSave(){ try{ vscode.setState(Object.assign({},st00(),{agentHist:AH.list.slice(-200)})); }catch(e){} }
function ahPush(t){ t=String(t||''); if(!t.trim()) return; if(AH.list[AH.list.length-1]!==t) AH.list.push(t); if(AH.list.length>200) AH.list.shift(); AH.idx=-1; AH.draft=''; ahSave(); }
function taFit(ta){ if(!ta) return; ta.style.height='auto'; const mx=Math.round(innerHeight*0.4); ta.style.height=Math.min(Math.max(ta.scrollHeight,44),mx)+'px'; ta.style.overflowY=ta.scrollHeight>mx?'auto':'hidden'; } // 2026-11-23 사용자: 여러 줄 입력이 1줄 가로 스크롤로 보임. field-sizing:content 대신 스크립트로 높이 맞춤
function ahShow(v){ const ta=$('agIn'); ta.value=v; taFit(ta); ta.setSelectionRange(v.length,v.length); ta.scrollTop=ta.scrollHeight; }
function ahKey(e){ const ta=$('agIn'); const NL=String.fromCharCode(10);
  if(e.key==='ArrowUp'&&!e.shiftKey&&!e.altKey&&!e.ctrlKey){ if(ta.value.slice(0,ta.selectionStart).includes(NL)) return; if(!AH.list.length) return; if(AH.idx===-1){ AH.draft=ta.value; AH.idx=AH.list.length; } if(AH.idx>0){ AH.idx--; ahShow(AH.list[AH.idx]); } e.preventDefault(); }
  else if(e.key==='ArrowDown'&&!e.shiftKey&&!e.altKey&&!e.ctrlKey){ if(AH.idx===-1) return; if(ta.value.slice(ta.selectionEnd).includes(NL)) return; if(AH.idx<AH.list.length-1){ AH.idx++; ahShow(AH.list[AH.idx]); } else { AH.idx=-1; ahShow(AH.draft); } e.preventDefault(); } }
// 개선안 20261205202800_SELF(규칙 R426): 대화 답이 끝나면 남은 항목 진행 권장 글을 빈 입력칸에 흐리게 보이고 Tab, → 로 넣음. 고르는 순서와 글 = workbench.js suggFromRun 과 같음
//   회신 대기 → 남은 항목 → 추가 조치 → 기본 추천. 기본 추천일 때만 next-prompt.js 에 물어(sugg:ask) 받은 지시문(sugg:rec)으로 바꿈. 사건 조치(id 있는 end)는 대상 아님
const SG={text:'',rec:false,seq:0,ph:null,on:false,ask:'',last:''};
function sgLines(t){ const out=[]; let code=false; for(const l of String(t||'').split('\\n')){ const x=l.trim(); if(x.startsWith(MD_BT+MD_BT+MD_BT)){ code=!code; continue; } if(code||!x||x[0]==='|') continue;
    const b=/^([-*+]|[0-9]+[.)]) +(.*)$/.exec(x); if(b&&/^ {2,}/.test(l)) continue;
    out.push((b?'- ':'')+(b?b[2]:x.replace(/^#+ +/,'')).split('**').join('').split(MD_BT).join('').replace(/\\[([^\\]]+)\\]\\([^)]*\\)/g,'$1').replace(/\\s+/g,' ').trim()); } return out; }
//   목록 읽기(suggRemain, suggAdd), 회신 대기(suggReply), 미확인(suggUn), 번호 붙이기(suggJoin), Tab, → 판정(suggKey) = webview-kit.js 공용 함수(개선안 20261212203205_SELF, VMA, VMU 와 같이 씀)
// 개선안 20261217122939_SELF(R571): 창 다시 로드 뒤 확인 항목은 추천에서 뺌. 판정 = workbench.js reloadChk 와 같음
function sgReload(s){s=String(s||'');return /(다시 ?로드|리로드|reload)/i.test(s)&&/확인/.test(s);}
function sgPick(L){ if(!L.length) return {text:''}; const rw=suggReply(L); if(rw) return {text:rw,tag:true};
  let a=suggRemain(L).filter(x=>!sgReload(x)); if(a.length) return {text:suggJoin('남은 항목 진행해 주세요. ',a)};
  a=suggAdd(L).filter(x=>!sgReload(x)); if(a.length) return {text:suggJoin('추가 조치 진행해 주세요. ',a)};
  return {rec:true,tag:true,text:suggUn(L,sgReload)||'이번 변경 결과를 다시 점검하고 남은 문제가 있으면 이어서 고쳐 주세요'}; }
function sgSet(v,tag,rec){ const ta=$('agIn'); if(SG.ph===null) SG.ph=ta.placeholder; SG.text=v||''; SG.rec=!!(v&&rec); ta.placeholder=v?((tag?(KO?'추천: ':'Suggested: '):'')+v+(KO?'   [Tab 또는 → 누르면 입력]':'   [Tab or → to insert]')):SG.ph; ta.classList.toggle('sugg',!!v); }
// 2026-12-16 R576: 추천 글이 이 창에서 보낸 글(AH.list 끝 5개)과 같거나 비슷하면 보이지 않음. 비교식 = next-prompt.js similar 와 같음(0.6 이상)
function sgNorm(t){ return String(t||'').toLowerCase().replace(/[^0-9a-z가-힣]/g,''); }
function sgSim(a,b){ const x=sgNorm(a), y=sgNorm(b); if(!x||!y) return 0; if(x===y) return 1; if(Math.min(x.length,y.length)>=8&&(x.includes(y)||y.includes(x))) return 1;
  const bg=t=>{ const m=new Map(); for(let i=0;i<t.length-1;i++){ const k=t.slice(i,i+2); m.set(k,(m.get(k)||0)+1); } return m; }; const A=bg(x), B=bg(y); let c=0; for(const [k,v] of A) c+=Math.min(v,B.get(k)||0);
  const dice=(2*c)/Math.max(1,x.length-1+y.length-1), sh=Math.min(x.length,y.length), cov=sh>=15?c/Math.max(1,sh-1):0; return cov>=0.8?Math.max(dice,cov):dice; }
function sgSent(v){ return !!v&&AH.list.slice(-5).some(t=>sgSim(v,t)>=0.6); }
function sgTake(e){ const ta=$('agIn'); if(!suggKey(e,SG.text,ta.value)) return false; e.preventDefault(); const v=SG.text; SG.seq++; sgSet(''); ahShow(v); return true; }
// live = 지금 온 이벤트. 창을 다시 열 때 되살린 기록(agentFeed)이면 글만 보이고 AI 에 묻지 않음
function sgEvt(m,live){ if(m.kind==='user'){ const t=String(m.text||''); SG.ask=SG.on?SG.ask+'\\n'+t:t; if(!SG.on) SG.last=''; SG.on=true; SG.seq++; sgSet(''); return; }
  if(!SG.on) return; if(m.kind==='text'){ SG.last=String(m.text||''); return; } if(m.kind!=='end'||m.id) return;
  SG.on=false; if(!m.ok||$('agq').childNodes.length) return; const L=sgLines(SG.last), r=sgPick(L), dup=sgSent(r.text); sgSet(dup?'':r.text,r.tag,r.rec); if(dup&&r.rec) SG.rec=true;
  if(live&&r.rec) vscode.postMessage({type:'sugg:ask',seq:++SG.seq,ask:SG.ask.slice(0,1500),recent:AH.list.slice(-5).map(t=>String(t).slice(0,1500)),result:L.join('\\n').slice(-3500),id:''}); }
function sgAi(m){ if(m.seq!==SG.seq||!SG.rec||$('agIn').value||!m.text) return; sgSet(String(m.text),true,true); }
// 2026-12-16 R574: VMO Agent 입력칸도 전송 뒤 응답 전까지 '보내는 중' 칩, 1.5초 넘으면 '보내는 중 · VM 대기 N초'(workbench.js vmPend, vmFzTick 과 같은 문구, 기준).
//   agent user 이벤트나 agentQueue 가 오면 지움. 300초 상한. agentStatus 로는 지우지 않음. 로그 지우기로 칩이 빠지면 다음 틱에 정리
const AGP={el:null,t0:0,tm:0},AGP_MS=1500,AGP_MAX=300000;
function agPendOff(){ if(AGP.el) AGP.el.remove(); AGP.el=null; clearInterval(AGP.tm); AGP.tm=0; }
function agPendTick(now){ if(!AGP.el) return; const w=(now||Date.now())-AGP.t0; if(w>AGP_MAX||!AGP.el.isConnected){ agPendOff(); return; } if(w>AGP_MS) AGP.el.textContent='보내는 중 · VM 대기 '+Math.round(w/1000)+'초'; }
function agPend(){ agPendOff(); const b=$('agB'); if(!b) return; const d=document.createElement('div'); d.className='vmpend'; d.textContent='보내는 중'; b.appendChild(d); AGP.el=d; AGP.t0=Date.now(); AGP.tm=setInterval(()=>agPendTick(),500); }
function agSend(){ const v=$('agIn').value; if(!v.trim()) return; SG.seq++; sgSet(''); ahPush(v); vscode.postMessage({type:'orch:agentAsk',text:v}); agPend(); $('agIn').value=''; taFit($('agIn')); scrollEnd('agB'); }
$('agSend').onclick=agSend;
$('agIn').addEventListener('input',()=>taFit($('agIn'))); addEventListener('resize',()=>taFit($('agIn'))); taFit($('agIn'));
$('agIn').addEventListener('keydown',e=>{ if(e.key==='Enter'&&!e.shiftKey&&!e.altKey&&!e.isComposing&&e.keyCode!==229){ e.preventDefault(); agSend(); return; } if(sgTake(e)) return; ahKey(e); });
$('agStop').onclick=()=>vscode.postMessage({type:'orch:agentStop'});
function renderAgQ(items){ const h=$('agq'); h.textContent=''; if(!items||!items.length) return; const hd=document.createElement('div'); hd.className='pqh'; hd.textContent=(KO?'대기 중 — 현재 작업이 끝나면 순서대로 자동 전송':'Queued — sent in order when the current run ends')+' ('+items.length+')'; h.appendChild(hd);
  items.forEach((it,i)=>{ const r=document.createElement('div'); r.className='pqi'; const nn=document.createElement('span'); nn.className='pqn'; nn.textContent=(i+1)+'.'; const t=document.createElement('span'); t.className='pqt'; t.textContent=String(it.text||'').replace(/\\s+/g,' '); t.title=it.text||'';
    const b=document.createElement('button'); b.className='pqb'; b.textContent=KO?'지금 보내기':'Send now'; b.title=KO?'진행 중인 응답을 멈추지 않고 이 지시를 추가로 바로 넣음':'Add to the running response now'; b.onclick=()=>vscode.postMessage({type:'orch:agq:now',qid:it.qid});
    const x=document.createElement('button'); x.className='pqx'; x.textContent='✕'; x.title=KO?'대기열에서 지우기':'Remove'; x.setAttribute('aria-label',x.title); x.onclick=()=>vscode.postMessage({type:'orch:agq:del',qid:it.qid});
    r.appendChild(nn); r.appendChild(t); r.appendChild(b); r.appendChild(x); h.appendChild(r); }); }
let vmoOn=true;
function paintTgl(on){ vmoOn=on!==false; const b=$('vmoTgl'); b.setAttribute('aria-checked',vmoOn?'true':'false'); $('vmoLbl').textContent=vmoOn?'ON':'OFF'; document.body.classList.toggle('vmo-off',!vmoOn); }
$('vmoTgl').onclick=()=>{ const next=!vmoOn; paintTgl(next); vscode.postMessage({type:'orch:toggle',on:next}); };
$('incAll').onchange=paintInc;
/* ── 2026-11-19 자가진단 · 이력 탭 ── */
let scSt=null, scLedRows=[], hsSt=null, hsAsked=false, hsWeeks=[];
const scStKo={ok:'정상',fail:'어긋남',warn:'주의',skip:'건너뜀'}; let scPick=[]; let scPickUser=false; let scView='check';
// 2026-12-11 R361: 점검 항목을 여러 개 고르면 상세를 위아래로 나눠 같이 보임. 칸 수 상한 = orch-orbit.js maxSel 과 같은 기준(칸 최소 140px, 간격 6px, 최대 4)
function scMax(){ const el=$('scDetail'); const t=el&&el.getBoundingClientRect?el.getBoundingClientRect().top:0; const top=t>0?t:200; if(!window.innerHeight) return 4; return Math.max(1,Math.min(4,Math.floor((window.innerHeight-top+6)/(140+6)))); }
function scToggle(id){ const i=scPick.indexOf(id); if(i>=0){ scPick.splice(i,1); scPickUser=true; return; } const mx=scMax(); while(scPick.length>=mx) scPick.shift(); scPick.push(id); } let scBadN=0; function scDot(s){ return s==='ok'?'s-res':s==='warn'?'s-need':s==='fail'?'s-open':'s-close'; }
const hsKindKo={change:'변경',session:'세션',run:'VM 실행',claude:'AI Agent 호출',incident:'사건',proposal:'개선안',defect:'검사기 결함',rule:'룰 변경'};
function dtm(s){ return fmtD(s); } /* 2026-11-23 Windows 일자 형식 */
function infoLine(id,k){ if(!k||!k.info) return ''; const i=k.info;
  if(id==='S1') return (KO?'파일 ':'files ')+(i.files||0);
  if(id==='S2') return i.files!=null?((KO?'통과 ':'ok ')+i.ok+'/'+i.files+' · PASS '+i.pass+' · '+i.sec+'s'):'';
  if(id==='S3') return i.compared!=null?((KO?'비교 ':'compared ')+i.compared+(KO?' · 다름 ':' · diff ')+((i.diff||0)+(i.missing||0))):'';
  if(id==='S4') return (KO?'작업 ':'tasks ')+(i.tasks||0)+(KO?' · 메뉴 ':' · menu ')+(i.menuItems||0)+(KO?' · 명령 ':' · cmds ')+(i.commands||0);
  if(id==='S5') return (KO?'최근 7일 ':'7d ')+(i.week||0)+(KO?'건':'');
  if(id==='S6') return (KO?'열림 ':'open ')+(i.open||0)+'/'+(i.total||0)+(KO?' · 창 로드 기록 있음 ':' · loaded ')+(i.reloadLoaded||0);
  if(id==='S7') return (KO?'7일 사건 ':'7d incidents ')+(i.incidents7d||0)+(KO?' · 해결 ':' · resolved ')+(i.resolved||0)+'/'+(i.acted||0);
  if(id==='S8') return (KO?'반영 ':'applied ')+(i.applied||0)+(KO?' · 로드 대기 ':' · reload ')+(i.waitingReload||0);
  if(id==='S9') return (KO?'파일 ':'files ')+(i.repeatFiles||0)+(KO?' · 지시 ':' · asks ')+(i.repeatAsks||0);
  if(id==='S10') return 'logs '+(i.logsGB||0)+'GB · BE logs '+(i.beLogsGB||0)+'GB · bak '+((i.bakRepo||0)+(i.bakInstalled||0))+(i.diskFreeGB!=null?(KO?' · 디스크 남음 ':' · disk free ')+i.diskFreeGB+'GB':'');
  if(id==='S11') return i.violations!=null?((KO?'위반 ':'violations ')+i.violations):'';
  if(id==='S12') return 'orch '+(i.orchKeys||0)+(KO?' · 설정 ':' · settings ')+(i.settings||0);
  if(id==='S14') return i.off?'':((KO?'최근 ':'last ')+(i.days||7)+(KO?'일 개입 ':'d interventions ')+(i.total||0)+(KO?' · 맞음 ':' · ok ')+(i.ok||0)+(KO?' · 오판 ':' · false ')+(i.false||0)+(KO?' · 효과 없음 ':' · no effect ')+(i.noeffect||0)+(KO?' · 미확인 ':' · unknown ')+(i.unknown||0)+(KO?' · 확인 대기 ':' · pending ')+(i.pending||0)+((i.observe||[]).length?(KO?' · 관찰 모드 ':' · observe ')+i.observe.join(', '):''));
  if(id==='S13') return (KO?'지적 ':'issues ')+(i.active||0)+'/'+(i.ledger||0)+(KO?' · 새 프롬프트 ':' · new prompts ')+(i.newPrompts||0)+(i.lastLearnAt?(KO?' · 학습 ':' · learned ')+dtm(i.lastLearnAt):'');
  return ''; }
function paintSelf(m){
  if(m.status) scSt=m.status; scTrack(m); if(m.ledger) scLedRows=m.ledger; if(!scSt) return;
  const r=scSt.result||{checks:{}}; r.checks=r.checks||{}; const names=scSt.names||{}; const ids=Object.keys(names); const sm=r.summary||{};
  const c=$('scN'); const nf=sm.failItems||0; c.style.display=nf?'':'none'; c.textContent=nf; fixSum();
  $('scMeta').textContent=(scSt.running?(scSt.gateRun?(KO?'반영 게이트 백그라운드 점검 중 … ':'apply gate in background … '):(KO?'점검 중 … ':'running … ')):'')+(m.progress?m.progress+' · ':'')+(r.at?(KO?'마지막 점검 ':'last ')+dtm(r.at)+(r.why?' ('+r.why+')':''):(KO?'점검 기록 없음':'no run yet'))+(scSt.diag&&scSt.diag.lastAt?' · '+(KO?'마지막 진단 ':'diag ')+dtm(scSt.diag.lastAt)+' '+(scSt.diag.lastResult||''):'')+(scSt.cfg?' · '+(KO?'자동 보완 ':'auto-repair ')+(scSt.cfg.selfAutoApply?(KO?'켬':'on'):(KO?'끔':'off'))+(scSt.applying?(KO?'(반영 중)':'(applying)'):scSt.autoSkip?(KO?'(건너뜀: ':'(skipped: ')+scSt.autoSkip.skipped+(scSt.autoSkip.waiting?(KO?', 대기 ':', waiting ')+scSt.autoSkip.waiting:'')+(scSt.autoSkip.nextAt?(KO?', 다시 가능 ':', next ')+dtm(scSt.autoSkip.nextAt):'')+')':''):'');
  // 2026-11-20 사용자 선택 'C 점검표 + 상세'(design/health_concepts.html): 왼쪽 원 그래프(정상/전체) + 점검 항목 목록 + 어긋난 항목 전체 · 미확인 원장 · 실행 오류 / 오른쪽 상세
  const okN=ids.filter(function(id){ return r.checks[id]&&r.checks[id].status==='ok'; }).length; const ranN=ids.filter(function(id){ return !!r.checks[id]; }).length;
  $('scRing').innerHTML='<div class="hc-ring" style="--p:'+(ids.length?Math.round(100*okN/ids.length):0)+'" title="'+(KO?'정상 항목 수 / 전체 항목 수 · 실행한 항목 ':'ok / all · ran ')+ranN+'"><div><div><b>'+okN+'</b><span class="mutx">/'+ids.length+'</span><div class="mutx" style="font-size:11px">'+(KO?'정상':'ok')+'</div></div></div></div>';
  if(!Array.isArray(scPick)) scPick=scPick?[scPick]:[]; scPick=scPick.filter(function(id){ return !!names[id]; });
  if(!scPick.length&&!scPickUser){ const d0=ids.find(function(id){ return r.checks[id]&&r.checks[id].status==='fail'; })||ids.find(function(id){ return r.checks[id]&&r.checks[id].status==='warn'; })||ids[0]; if(d0) scPick=[d0]; }
  const kfC=kbGet('scCards'), kfN=kbGet('scNavX'); $('scCards').innerHTML=ids.map(function(id){ const k=r.checks[id]; const s=k?k.status:'none'; return '<div class="hc-it'+(scView==='check'&&scPick.indexOf(id)>=0?' on':'')+'" tabindex="0" role="button" data-sp="'+id+'" title="'+esc(k?(KO?(scStKo[s]||s):s):(KO?'미실행':'not run'))+'"><span class="dt '+scDot(s)+'"></span><b>'+id+'</b>'+esc(names[id])+'<span class="n">'+(k&&k.count?k.count:'')+'</span></div>'; }).join('');
  scBadN=0; ids.forEach(function(id){ const k=r.checks[id]; if(k&&id!=='S6') scBadN+=(k.items||[]).length; });
  const errTop=(r.checks.S5&&r.checks.S5.info&&r.checks.S5.info.top)||[]; const ledOpen=scLedRows.filter(function(x){return x.status==='open';}).length;
  $('scNavX').innerHTML=[['all',KO?'어긋난 항목 전체':'All findings',scBadN,scBadN?'s-need':'s-res'],['led',KO?'미확인 원장':'Unverified ledger',ledOpen,ledOpen?'s-need':'s-res'],['err',KO?'실행 오류':'Runtime errors',errTop.length,errTop.length?'s-open':'s-res']].map(function(x){ return '<div class="hc-it'+(scView===x[0]?' on':'')+'" tabindex="0" role="button" data-sv="'+x[0]+'"><span class="dt '+x[3]+'"></span>'+esc(x[1])+'<span class="n">'+x[2]+'</span></div>'; }).join('');
  const hist=scSt.hist||[];
  function scPane(sid){ const k=r.checks[sid]; const st=k?k.status:'none'; const dsc=(scSt.desc&&scSt.desc[sid])||[];
  const spark=hist.map(function(h){ const v=String((h.status||{})[sid]||'').split(':')[0]; return '<i title="'+esc(dtm(h.at)+' '+(h.why||'')+' '+((h.status||{})[sid]||(KO?'실행 안 함':'not run')))+'" style="'+(v==='ok'?'background:var(--ok)':v==='warn'?'background:var(--warn,#d29922)':v==='fail'?'background:var(--bad,#f85149)':'')+'"></i>'; }).join('');
  const its=(k&&k.items)||[];
  return '<div class="hc-hd"><span class="hc-code">'+sid+'</span><h3>'+esc(names[sid]||'')+'</h3><span class="chip"><span class="dt '+scDot(st)+'"></span> '+esc(k?(KO?(scStKo[st]||st):st):(KO?'미실행':'not run'))+(k&&k.count?' '+k.count+(KO?'건':''):'')+'</span><span class="sp"></span><button class="sec hc-x" data-scx="'+sid+'" title="'+(KO?'이 항목 상세 닫기':'Close this detail')+'">'+(KO?'닫기':'Close')+'</button></div>'
    +'<div class="hc-kv"><span>'+(KO?'점검 내용':'Checks')+'</span><span>'+esc(dsc[0]||'')+'</span><span>'+(KO?'주기':'Cycle')+'</span><span>'+esc(dsc[1]||'')+'</span><span>'+(KO?'마지막 실행':'Last run')+'</span><span>'+(k?esc(dtm(k.at)):'-')+'</span>'+(infoLine(sid,k)?'<span>'+(KO?'집계':'Summary')+'</span><span>'+esc(infoLine(sid,k))+'</span>':'')+(k&&k.note?'<span>'+(KO?'메모':'Note')+'</span><span>'+esc(k.note)+'</span>':'')+(hist.length?'<span>'+(KO?'최근 회차':'Recent runs')+'</span><span><span class="hc-spark">'+spark+'</span> <span class="mutx" style="font-size:11px">'+hist.length+(KO?'회':' runs')+'</span></span>':'')+'</div>'
    +(its.length?its.slice(0,80).map(function(it){ return '<div class="hc-card"><span class="hc-lv '+(it.level==='warn'?'warn':'fail')+'">'+(it.level==='warn'?(KO?'주의':'warn'):(KO?'어긋남':'fail'))+'</span><b>'+esc(it.what)+'</b>'+(function(){ const kp=String(it.key||'').split('|'); return kp[0]==='S14'&&kp[2]==='observe'?' <button class="sec" data-rr="'+esc(kp[1])+'" title="'+(KO?'이 규칙의 관찰 모드를 풀어 다시 개입하게 함':'Release observe mode')+'">'+(KO?'관찰 모드 해제':'Release')+'</button>':''; })()+(it.detail?'<div class="d">'+esc(it.detail)+'</div>':'')+'</div>'; }).join(''):'<div class="hc-card mutx">'+(KO?'어긋난 내용 없음':'No findings')+'</div>'); }
  const scD=$('scDetail'); const scCnt=scPick.length; if(scD.classList) scD.classList.toggle('multi',scCnt>1); if(scD.style&&scD.style.setProperty) scD.style.setProperty('--scN',String(Math.max(1,scCnt)));
  scD.innerHTML=scCnt?scPick.map(function(sid){ return '<div class="hc-slot" data-slot="'+sid+'">'+scPane(sid)+'</div>'; }).join(''):'<div class="empty">'+(KO?'왼쪽에서 점검 항목을 고르세요. 여러 개를 고르면 위아래로 나눠 보입니다':'Pick check items on the left. Several picks split the area')+'</div>';
  scD.querySelectorAll('[data-scx]').forEach(function(b){ b.onclick=function(){ scToggle(b.dataset.scx); paintSelf({}); }; });
  $('scDetail').querySelectorAll('[data-rr]').forEach(function(b){ b.onclick=function(){ vscode.postMessage({type:'orch:ruleRelease',rule:b.dataset.rr}); }; });
  document.querySelectorAll('#self .hc-v').forEach(function(v){ v.hidden=v.dataset.v!==scView; });
  $('scCards').querySelectorAll('[data-sp]').forEach(function(b){ b.onclick=function(){ if(scView!=='check'&&scPick.indexOf(b.dataset.sp)>=0){ scView='check'; paintSelf({}); return; } scToggle(b.dataset.sp); scView='check'; paintSelf({}); }; });
  $('scNavX').querySelectorAll('[data-sv]').forEach(function(b){ b.onclick=function(){ scView=b.dataset.sv; paintSelf({}); }; }); kbBack(kfC); kbBack(kfN);
  const bad=[]; ids.forEach(function(id){ const k=r.checks[id]; if(!k||id==='S6') return; (k.items||[]).forEach(function(it){ bad.push({id:id,it:it}); }); });
  bad.sort(function(a,b){ return (a.it.level==='warn'?1:0)-(b.it.level==='warn'?1:0); });
  $('scItems').innerHTML = bad.length ? '<table><tr><th>'+(KO?'항목':'Check')+'</th><th>'+(KO?'구분':'Level')+'</th><th>'+(KO?'내용':'What')+'</th><th>'+(KO?'근거':'Detail')+'</th></tr>'+bad.slice(0,150).map(function(x){ return '<tr><td style="white-space:nowrap">'+x.id+' '+esc(names[x.id]||'')+'</td><td class="'+(x.it.level==='warn'?'lv-w':'lv-f')+'" style="white-space:nowrap">'+(x.it.level==='warn'?(KO?'주의':'warn'):(KO?'어긋남':'fail'))+'</td><td>'+esc(x.it.what)+'</td><td style="white-space:pre-wrap">'+esc(x.it.detail)+'</td></tr>'; }).join('')+'</table>' : '<div class="empty">'+(KO?'없음':'None')+'</div>';
  paintLedger();
  const top=(r.checks.S5&&r.checks.S5.info&&r.checks.S5.info.top)||[];
  $('scErr').innerHTML = top.length ? '<table><tr><th>'+(KO?'횟수':'Count')+'</th><th>'+(KO?'마지막':'Last')+'</th><th>'+(KO?'위치와 문구':'Where and message')+'</th></tr>'+top.map(function(g){ return '<tr><td class="n">'+g.count+'</td><td style="white-space:nowrap">'+dtm(g.lastAt)+'</td><td>'+esc(g.sig)+'</td></tr>'; }).join('')+'</table>' : '<div class="empty">'+(KO?'기록 없음':'None')+'</div>';
  if(m.status&&lastBoard) aRun(lastBoard);
}
function paintLedger(){ const all=$('scLedAll').checked; const rows=scLedRows.filter(function(x){return all||x.status==='open';}); const open=scLedRows.filter(function(x){return x.status==='open';}).length;
  $('scLedN').textContent=(KO?'열림 ':'open ')+open+' / '+scLedRows.length;
  $('scLed').innerHTML = rows.length ? '<table><tr><th>'+(KO?'일자':'Date')+'</th><th>'+(KO?'변경 절':'Change')+'</th><th>'+(KO?'미확인 내용':'Unverified')+'</th><th>'+(KO?'그 뒤 창 로드':'Reloaded after')+'</th><th></th></tr>'+rows.slice(0,200).map(function(x){ return '<tr><td style="white-space:nowrap">'+esc(x.date)+' '+esc(x.time)+'</td><td>'+esc(String(x.title).slice(0,70))+'</td><td>'+esc(x.text)+'</td><td style="white-space:nowrap">'+(x.reload?(x.loaded?dtm(x.loaded):(KO?'기록 없음':'none')):'')+'</td><td style="white-space:nowrap">'+(x.status==='open'?'<button class="sec" data-lk="'+esc(x.key)+'" data-ls2="confirmed">'+(KO?'확인함':'Confirmed')+'</button> <button class="sec" data-lk="'+esc(x.key)+'" data-ls2="dropped">'+(KO?'대상 아님':'Not needed')+'</button>':esc(x.status==='confirmed'?(KO?'확인함':'confirmed'):(KO?'대상 아님':'not needed'))+' <button class="sec" data-lk="'+esc(x.key)+'" data-ls2="open">'+(KO?'다시 열기':'Reopen')+'</button>')+'</td></tr>'; }).join('')+'</table>'+(rows.length>200?'<div class="empty">'+(KO?'200건까지 표시':'first 200 shown')+'</div>':'') : '<div class="empty">'+(KO?'없음':'None')+'</div>';
  $('scLed').querySelectorAll('[data-lk]').forEach(function(b){ b.onclick=function(){ vscode.postMessage({type:'orch:selfMark',key:b.dataset.lk,status:b.dataset.ls2}); }; });
}
$('scRun').onclick=function(){ vscode.postMessage({type:'orch:selfRun'}); };
$('scDiag').onclick=function(){ vscode.postMessage({type:'orch:selfDiag'}); };
$('scSync').onclick=function(){ vscode.postMessage({type:'orch:selfSync'}); };
$('scOpen').onclick=function(){ vscode.postMessage({type:'orch:selfOpen'}); };
$('scLedAll').onchange=paintLedger;
$('scLedLoaded').onclick=function(){ vscode.postMessage({type:'orch:selfMarkLoaded'}); };
function paintHist(m){ if(m.status) hsSt=m.status; if(m.weeks) hsWeeks=m.weeks; if(!hsSt) return; if(hsSt.auto){ $('hsAuto').checked=!!hsSt.auto.on; $('hsAuto').parentNode.title=KO?('켜면 '+hsSt.auto.min+'분마다 원천을 읽어 원장을 갱신(AI Agent 호출 없음). 켜고 끄기와 주기 변경 = 설정 > 환경설정 > VMO'):('Collect every '+hsSt.auto.min+' min (no AI Agent call). Change: Settings > 환경설정 > VMO'); } const s=hsSt.stats; const pg=hsSt.progress;
  $('hsMeta').textContent = hsSt.busy ? ((KO?'수집 중 … ':'collecting … ')+(pg?pg.step+(pg.total?' '+pg.n+'/'+pg.total:''):'')) : (s?(KO?'마지막 수집 ':'collected ')+dtm(s.at)+' · '+s.sec+'s · '+(s.firstDate||'')+' ~ '+(s.lastDate||''):(KO?'수집 기록 없음. 지금 수집을 누르면 원천을 읽음':'not collected yet'));
  if(!s){ $('hsCards').innerHTML=''; return; }
  const card=function(l,v,sub){ return '<div class="card"><span class="s">'+esc(l)+'</span><span class="scv">'+esc(v)+'</span><span class="s">'+esc(sub||'')+'</span></div>'; };
  const k=s.byKind||{};
  $('hsCards').innerHTML = card(KO?'변경 기록':'Changes',k.change||0,(KO?'미확인 항목 ':'unverified ')+(s.unverified||0)) + card(KO?'AI 세션':'Sessions',k.session||0,(KO?'VM 관련 ':'VM ')+(s.vmSessions||0)+(KO?' · VM 파일 수정 ':' · edits ')+(s.vmEdits||0)) + card(KO?'VM 실행':'Runs',k.run||0,(KO?'AI Agent 호출 로그 ':'AI Agent logs ')+(k.claude||0)) + card(KO?'사건 / 개선안':'Incidents / Proposals',(k.incident||0)+' / '+(k.proposal||0),'') + card(KO?'백업 파일':'Backups',s.baks||0,(KO?'저장소 ':'repo ')+(s.bakRepo||0)+(KO?' · 설치 폴더 ':' · installed ')+(s.bakInstalled||0)) + card(KO?'검사기 결함 / 룰 변경':'Defects / Rules',(k.defect||0)+' / '+(k.rule||0),'');
  const sel=$('hsArea'); if(sel.options.length<=1){ Object.keys(s.byArea||{}).sort().concat(['화면 작업']).forEach(function(a){ const o=document.createElement('option'); o.value=a; o.textContent=a; sel.appendChild(o); }); }
  paintWeeks(); paintKinds();
  if(!hsAsked||m.done){ hsAsked=true; hsQuery(); }
}
// 2026-11-20 사용자 선택 'A 일지 타임라인'(design/history_concepts.html): 왼쪽 거르기(종류별 건수 · 영역 · 기간 · 화면 · 검색어 · VM 세션만) · 날짜·시간대 타임라인 · 날짜 머리에서 그 주 주제별 정리
let hsKindSel=new Set(['change','session','proposal','incident']);
function paintKinds(){ const bk=(hsSt&&hsSt.stats&&hsSt.stats.byKind)||{}; $('hsKinds').innerHTML=Object.keys(hsKindKo).map(function(k){ return '<label class="hs-ck"><input type="checkbox" data-hk="'+k+'"'+(hsKindSel.has(k)?' checked':'')+'><span class="hk hk-'+k+'">'+esc(KO?hsKindKo[k]:k)+'</span><span class="n">'+(bk[k]||0)+'</span></label>'; }).join(''); $('hsKinds').querySelectorAll('[data-hk]').forEach(function(c){ c.onchange=function(){ if(c.checked) hsKindSel.add(c.dataset.hk); else hsKindSel.delete(c.dataset.hk); hsQuery(); }; }); }
function hsQuery(){ vscode.postMessage({type:'orch:histList',filter:{from:$('hsFrom').value,to:$('hsTo').value,area:$('hsArea').value,kind:Array.from(hsKindSel).join(','),screen:$('hsScr').value.trim(),q:$('hsQ').value.trim(),vmOnly:$('hsVm').checked,limit:300}}); }
function paintHistList(m){ const rows=m.items||[]; $('hsCnt').textContent=(KO?'조회 ':'found ')+m.total+(m.total>rows.length?(KO?'건 · 표시 ':' · shown ')+rows.length:(KO?'건':''));
  const wkOf=function(d){ const t=new Date(d+'T00:00:00'); const k=(t.getDay()+6)%7; t.setDate(t.getDate()-k); return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0'); };
  const dayN={}; rows.forEach(function(e){ dayN[e.date]=(dayN[e.date]||0)+1; });
  let h=''; let ld=null, lh=null;
  rows.forEach(function(e){ if(e.date!==ld){ h+='<div class="hs-day">'+esc(e.date)+' <span class="mutx">'+dayN[e.date]+(KO?'건':'')+'</span><span class="sp"></span><button class="kico" data-hw="'+wkOf(e.date)+'" title="'+(KO?'이 주 주제별 정리 보기':'Weekly summary of this week')+'">'+(KO?'이 주 주제별 정리':'Week summary')+'</button></div>'; ld=e.date; lh=null; }
    const hh=String(e.time||'').slice(0,2); if(hh!==lh){ h+='<div class="tlh">'+esc(hh||'--')+(KO?'시':':00')+'</div>'; lh=hh; }
    const kn=KO?(hsKindKo[e.kind]||e.kind):e.kind; const sc=(e.screens||[]).slice(0,4); // 2026-11-26 R153: Events·Fixes 와 같은 타임라인 행(tle · tm · dt · tb · kb)
    h+='<div class="tle hs-e" tabindex="0" role="button" data-hid="'+esc(e.id)+'"><span class="tm">'+esc(String(e.time||'').slice(0,5))+'</span><span class="dt hd-'+esc(e.kind)+'" title="'+esc(kn)+'"></span>'
      +'<div class="tb"><div class="tt">'+esc(e.title)+'</div>'
      +'<div class="meta"><span class="hk hk-'+esc(e.kind)+'">'+esc(kn)+'</span>'+(sc.length?'<span>'+esc(sc.join(', '))+'</span>':'')+(e.area?'<span>'+esc(e.area)+'</span>':'')+(e.files?'<span>'+(KO?'파일 ':'files ')+e.files+'</span>':'')+(e.unverified?'<span>'+(KO?'미확인 ':'unverified ')+e.unverified+'</span>':'')+'</div>'
      +'<div class="kd hdet" style="display:none"><div></div></div></div>'
      +'<div class="kb">'+sc.map(function(s){ return aWbIco(s); }).join('')+'</div></div>'; });
  const kf=kbGet('hsList'); $('hsList').innerHTML = h || '<div class="empty">'+(KO?'없음':'None')+'</div>';
  $('hsList').querySelectorAll('.tle[data-hid]').forEach(function(tr){ tr.onclick=function(ev){ if(ev.target.closest('button,a,input,.hdet')) return; const d=tr.querySelector('.hdet'); if(d.style.display===''){ d.style.display='none'; tr.classList.remove('open'); return; } d.style.display=''; tr.classList.add('open'); if(!d.dataset.ok){ d.firstChild.textContent='…'; vscode.postMessage({type:'orch:histGet',id:tr.dataset.hid}); } }; });
  $('hsList').querySelectorAll('[data-wbopen]').forEach(function(b){ b.onclick=function(e){ e.stopPropagation(); vscode.postMessage({type:'orch:openWb',screen:b.dataset.wbopen,wb:b.dataset.wbn===''?null:Number(b.dataset.wbn)}); }; });
  $('hsList').querySelectorAll('[data-hw]').forEach(function(b){ b.onclick=function(){ const w=b.dataset.hw; const x=(hsWeeks||[]).find(function(y){ return y.week===w; }); if(x&&x.done) vscode.postMessage({type:'orch:histSummary',week:w}); $('hsWeeks').scrollIntoView({block:'start'}); }; }); kbBack(kf);
}
function paintHistItem(m){ const e=m.item; if(!e) return; let tr=null; $('hsList').querySelectorAll('.tle[data-hid]').forEach(function(x){ if(x.dataset.hid===e.id) tr=x; }); if(!tr) return; const d=tr.querySelector('.hdet'); d.dataset.ok='1';
  const row=function(k,v){ return v?'<div style="margin:2px 0"><span style="color:var(--mut)">'+k+'</span> <span style="white-space:pre-wrap">'+v+'</span></div>':''; };
  const list=function(a,n){ return (a||[]).slice(0,n||30).map(function(x){ return esc(x); }).join('<br>'); };
  d.firstChild.innerHTML = row(KO?'지시':'Asks',(e.ask||[]).slice(0,40).map(function(x){ return '"'+esc(x)+'"'; }).join('<br>'))
    + row(KO?'파일':'Files', e.fileEdits ? Object.keys(e.fileEdits).map(function(f){ return esc(f)+' '+e.fileEdits[f]; }).join(', ') : esc((e.files||[]).join(', ')))
    + row(KO?'확인':'Confirmed',list(e.confirmed,6)) + row(KO?'미확인':'Unverified',list(e.unverified,12))
    + row(KO?'되돌리기 태그':'Backup tags', e.baks&&e.baks.length?esc(e.baks.join(', '))+(e.bakFiles?' ('+(KO?'백업 파일 ':'files ')+e.bakFiles+')':''):'')
    + row(KO?'세션':'Sessions', e.sessions&&e.sessions.length?esc(e.sessions.map(function(x){ return x.slice(0,8); }).join(', ')):esc(e.sessionNote||''))
    + (e.kind==='session'?row(KO?'세션 정보':'Session', esc(e.session)+' · '+esc(e.time)+' ~ '+esc(e.endDate)+' '+esc(e.endTime)+' · '+(KO?'지시 ':'asks ')+e.askCount+' · '+(KO?'VM 파일 수정 ':'VM edits ')+(e.vmEditCount||0)+' · '+(KO?'VM 명령 ':'VM commands ')+(e.vmCmds||0))+row(KO?'메모리':'Memories',esc((e.memories||[]).join(', '))):'')
    + row(KO?'상태':'Status', esc(e.status||'')) + row(KO?'조치':'Actions',list(e.actions,10)) + row(KO?'경과':'History',list(e.history,12))
    + row(KO?'원천':'Source',(e.sources||[]).map(function(s){ return esc(s.src)+(s.line?':'+s.line:'')+(s.id?' '+esc(s.id):''); }).join(', '));
}
function paintWeeks(){ $('hsWeeks').innerHTML = hsWeeks.length ? '<table><tr><th>'+(KO?'주 시작일':'Week of')+'</th><th class="n">'+(KO?'건수':'Items')+'</th><th>'+(KO?'정리':'Summary')+'</th><th></th></tr>'+hsWeeks.map(function(w){ return '<tr><td>'+esc(w.week)+(w.closed?'':(KO?' (이번 주)':' (this week)'))+'</td><td class="n">'+w.count+'</td><td>'+(w.done?dtm(w.at):(KO?'없음':'none'))+'</td><td style="white-space:nowrap">'+(w.done?'<button class="sec" data-wv="'+esc(w.week)+'">'+(KO?'보기':'View')+'</button> ':'')+((!w.done||!w.closed)?'<button class="sec" data-ws="'+esc(w.week)+'">'+(w.done?(KO?'다시 정리':'Redo'):(KO?'정리(AI Agent)':'Summarize'))+'</button>':'')+'</td></tr>'; }).join('')+'</table>' : '<div class="empty">'+(KO?'없음':'None')+'</div>';
  $('hsWeeks').querySelectorAll('[data-wv]').forEach(function(b){ b.onclick=function(){ vscode.postMessage({type:'orch:histSummary',week:b.dataset.wv}); }; });
  $('hsWeeks').querySelectorAll('[data-ws]').forEach(function(b){ b.onclick=function(){ b.disabled=true; b.textContent=KO?'정리 중 …':'working …'; vscode.postMessage({type:'orch:histSummarize',week:b.dataset.ws}); }; });
}
// 개선안 20261124040953_SELF (R114): 주간 정리 주제 summary 는 마크다운으로 그림(글 안의 HTML 은 글자로 바꿈)
//   2026-11-26 개선안 20261126164322_SELF: 변환 함수(mdEsc, mdInline, mdHtml), Ctrl+A 범위, 경계 막대 끌기 함수 = webview-kit.js 공용 모듈
${require('./webview-kit').script()}
function paintSummary(m){ const s=m.summary; if(!s){ $('hsSum').innerHTML=m.text?'<div class="empty">'+esc(m.text)+'</div>':''; return; }
  $('hsSum').innerHTML='<div class="grp" style="margin-top:8px"><div style="margin-bottom:6px"><b>'+esc(s.week)+' ~ '+esc(s.to||'')+'</b> <span class="s" style="color:var(--mut)">'+(KO?'항목 ':'items ')+s.items+' · '+dtm(s.at)+(s.costUsd!=null?' · '+Number(s.costUsd).toFixed(3)+' USD':'')+(s.sec?' · '+s.sec+'s':'')+'</span></div>'
    +(s.topics||[]).map(function(t){ return '<div style="margin:6px 0"><b>'+esc(t.title)+'</b> <span class="s" style="color:var(--mut)">'+(t.ids||[]).length+(KO?'건':'')+'</span><div class="md">'+mdHtml(t.summary)+'</div>'+((t.files||[]).length?'<div class="s" style="color:var(--mut)">'+esc(t.files.slice(0,12).join(', '))+'</div>':'')+'</div>'; }).join('')
    +((s.repeats||[]).length?'<div style="margin-top:8px"><b>'+(KO?'되풀이된 지점':'Repeats')+'</b>'+s.repeats.map(function(r){ return '<div>'+esc(r.what)+(r.count?' ('+r.count+')':'')+'</div>'; }).join('')+'</div>':'')
    +((s.open||[]).length?'<div style="margin-top:8px"><b>'+(KO?'확인이 안 끝난 항목':'Open items')+'</b>'+s.open.map(function(r){ return '<div>'+esc(r.what)+'</div>'; }).join('')+'</div>':'')+'</div>';
}
$('hsCollect').onclick=function(){ vscode.postMessage({type:'orch:histCollect'}); };
$('hsAuto').onchange=function(){ vscode.postMessage({type:'orch:histAuto',on:$('hsAuto').checked}); };
$('hsMd').onclick=function(){ vscode.postMessage({type:'orch:histOpenMd'}); };
idInput($('hsScr')); // 2026-11-23 한글 입력 상태에서도 영문 대문자 ID
$('hsGo').onclick=hsQuery; $('hsQ').onkeydown=function(ev){ if(ev.key==='Enter') hsQuery(); }; $('hsScr').onkeydown=function(ev){ if(ev.key==='Enter') hsQuery(); };
/* ── 2026-11-20 상황판 A 관제실(사용자 선택): 서버 카드 · VMO 오늘 · 실행 카드와 단계 막대 · 대기와 잠금 · 부하 원형 계기 · 오늘 흐름 ── */
function aDur(s){ s=Math.max(0,Math.round(s||0)); const m=Math.floor(s/60), r=s%60; if(m>=60) return Math.floor(m/60)+(KO?'시간 ':'h ')+(m%60)+(KO?'분':'m'); return m?(m+(KO?'분 ':'m ')+String(r).padStart(2,'0')+(KO?'초':'s')):(r+(KO?'초':'s')); }
/* 2026-12-01 R311(개선안 20261130173528_SELF): 실행 중 경과 = 시작 시각 기준 1초 갱신. 시작 시각이 없으면 종전 값(sec) */
function elT(t0,sec){ return t0>0?'<span class="el" data-t0="'+Math.round(t0)+'">'+aDur((Date.now()-t0)/1000)+'</span>':aDur(sec); }
/* 상황판 자료에 t0 가 있으면 그 값, 없으면 자료 시각(at) - sec. sec 반올림(0.5초) 때문에 다시 그릴 때 시각이 뒤로 가지 않게 같은 항목은 앞 값을 씀 */
const elK={};
function elAt(k,x,at){ if(x.t0>0) return x.t0; if(!(at>0)||x.sec==null) return 0; const t=at-x.sec*1000; if(elK[k]&&Math.abs(elK[k]-t)<1500) return elK[k]; elK[k]=t; return t; }
/* BATCH JOB 항목: 다시 세운 안은 start(첫 시작)와 sec(이번 시작 기준)가 다르므로 sec 와 맞을 때만 start 를 씀 */
function bjT0(r,now){ if(!(r.start>0)||r.fixed) return 0; /* 2026-12-03 AI 가 끝난 항목(fixed) = 끝난 시각까지 소요만, 시간 안 셈 */ if(!(now>0)||r.sec==null) return r.start; return Math.abs((now-r.start)/1000-r.sec)<=1?r.start:elAt('bj'+(r.id||r.no),{sec:r.sec},now); }
function elTick(){ document.querySelectorAll('#bRun .el,#bjBody .el,#bWait .el').forEach(function(e){ const t=aDur((Date.now()-Number(e.dataset.t0))/1000); if(e.textContent!==t) e.textContent=t; }); }
setInterval(elTick,1000);
function aToday(ms){ if(!ms) return false; const d=new Date(ms), n=new Date(); return d.getFullYear()===n.getFullYear()&&d.getMonth()===n.getMonth()&&d.getDate()===n.getDate(); }
function aMs(at){ const t=Date.parse(at||''); return isNaN(t)?0:t; }
/* 2026-12-04 사용자 지시 'VMA 작업이 VMO 모니터링에 VMU #1 로 보임 → VMA 로 정정': 실행 사건의 win = 'vma' 면 VMA */
function aWin(w,x){ return w==null?'':(w===0?'VMO':(x==='vma'?'VMA':'VMU#'+w)); }
function aSrv(){
  const order=[8080,5173,8086]; const list=states.slice().sort(function(a,b){ const ia=order.indexOf(a.port), ib=order.indexOf(b.port); return (ia<0?9:ia)-(ib<0?9:ib); });
  $('bSrv').innerHTML = list.length ? list.map(function(s){ const short=s.port===8080?'BE':s.port===5173?'FE':s.port===8086?'IIS':String(s.label||'').slice(0,3);
    return '<div class="a-srv '+s.state+'"><div class="a-ic">'+esc(short)+'</div><div class="a-st"><div class="a-t"><span class="dot '+s.state+'"></span>'+esc(stWord(s.state))+' · '+s.port+'</div><div class="a-s">'+esc(s.label||'')+(s.owner?' · '+(s.owner==='vm'?(KO?'VM 이 띄움':'started by VM'):(KO?'VM 밖':'external')):'')+' · '+hm(s.since)+(KO?' 부터':' since')+(s.bootSec!=null&&s.state!=='down'?(KO?' · 기동 ':' · boot ')+s.bootSec+'s':'')+'</div></div></div>'; }).join('') : '<div class="a-srv down"><div class="a-ic">-</div><div class="a-st"><div class="a-t">'+(KO?'서버 상태 측정 전':'measuring servers')+'</div></div></div>';
}
function aVmo(){
  const ap=props.filter(function(x){ return x.auto&&x.status==='applied'&&aToday(x.appliedMs||x.autoMs); }).length;
  const rv=props.filter(function(x){ return x.auto&&x.status==='apply-failed'&&aToday(x.autoMs); }).length;
  const io=incs.filter(function(x){ return x.status==='open'||x.status==='acting'||x.status==='need-user'; }).length;
  const ap2=props.filter(function(x){ return x.status==='pending'&&!x.auto&&!x.autoTarget; }).length;
  const c=function(v,l,cls,go){ return '<div class="a-n'+(go?' a-go':'')+'"'+(go?' tabindex="0" role="button" data-go="'+go+'"':'')+'><b class="'+cls+'">'+v+'</b><small>'+l+'</small></div>'; };
  const kf=kbGet('bKpi'); $('bKpi').innerHTML='<div class="a-ai"><div class="a-h"><span class="a-cl">●</span> '+(KO?'VMO 오늘':'VMO today')+'<span class="chip a-run-chip" id="aRunChip" style="display:none"></span></div><div class="a-row">'
    +c(ap,KO?'자동 보완':'auto-repaired','a-ok','prop')+c(rv,KO?'되돌림':'reverted',rv?'a-wa':'','prop')+c(io,KO?'열린 사건':'open incidents',io?'a-ba':'','inc')+c(ap2,KO?'승인 필요':'need approval',ap2?'a-wa':'','prop')+'</div></div>';
  $('bKpi').querySelectorAll('[data-go]').forEach(function(e){ e.onclick=function(){ show(e.dataset.go); }; }); kbBack(kf); aRunChip();
}
// 개선안 20261124040952_SELF(규칙 R110): 막대 칸 수·분모 = 실행이 정해진 단계(c.shown 에 chain.add 추가 단계를 더한 orch-state total). 조건부 단계는 추가될 때만 칸이 생김
//   shown 이 없는 옛 사건(total = 정의 전체)은 조건부가 아닌 plan 단계 수. 정의 전체 수는 막대 title 에만 둠
function aShown(c){ if(c.shown!=null) return Math.max(c.total||0,Number(c.shown)||0); const p=(c.plan||[]).filter(function(x){ return !x.cond; }).length; return p||c.total||0; }
// 개선안 20261130173528_SELF_2(규칙 R311): VMW 작업 진도 = (끝난 화면 + 실행 중 화면의 끝난 단계 비율 합) / 전체 화면. 남은 화면이 있으면 99% 까지. jobs.js jobPct 와 같은 기준
function aJobPct(d,j){ if(!j.total) return 0; if(j.done>=j.total) return 100; const r=(d.chains||[]).reduce(function(a,c){ if(c.job!==j.job) return a; const n=aShown(c); return a+(n?Math.min(1,(c.doneN||0)/n):0); },0); return Math.min(99,Math.floor(100*((j.done||0)+r)/j.total)); }
function aSteps(c){
  const n=Math.max(aShown(c),(c.doneN||0)+(c.step?1:0),1); let h='';
  for(let i=1;i<=n;i++){ const dn=(c.done||[]).find(function(x){ return x.no===i; }); const pa=(c.plan||[]).find(function(x){ return x.no===i; });
    let cls=''; if(dn) cls=(dn.status==='FAIL'?'f':(dn.status==='SKIP'?'k':'d'))+(dn.carried?' pv':''); else if(c.step&&c.step.no===i) cls=c.step.actor==='claude'?'rc':'rs';
    h+='<i class="'+cls+'" title="'+i+(pa&&pa.task?' · '+esc(pa.task):'')+(pa?' · '+(pa.actor==='claude'?'AI Agent':'Script'):'')+(dn?' · '+esc(dn.status)+(dn.carried?(KO?' · 이전 실행 결과(재개)':' · previous run (resumed)'):''):'')+'"></i>'; }
  const defN=(c.plan||[]).length;
  return '<div class="a-steps"'+(defN?' title="'+(KO?'정의 전체 '+defN+'단계 · 실행 확정 '+n+'단계':'defined '+defN+' steps · scheduled '+n)+'"':'')+'>'+h+'</div>';
}
// 2026-11-20 화면별 작업 카드 오른쪽 Workbench 연결(↗) · 같은 창이 열려 있으면 앞으로, 없으면 그 화면 ID 로 새 창
function aWbIco(scr,wb){ const id=String(scr||'').toUpperCase(); if(!/^[A-Z]{2,4}\\d{4}[A-Z0-9_]*$/.test(id)) return ''; return '<button class="a-wb" data-wbopen="'+esc(id)+'" data-wbn="'+(wb==null?'':esc(String(wb)))+'" title="'+(KO?id+' VMU 열기':'Open '+id+' VMU')+'">↗</button>'; }
// 2026-11-20 사용자 지시 'VMO 에도 미검증 건수 표기': 이번 실행 측정이 만든 분류 결과(chain.unv 사건)만. 측정 전·다른 실행 결과는 표시 안 함
// 개선안 20261201112957_SELF(규칙 R325): 처리 대상 뒤에 결정(decide, 사람 확인 포함), 집계 건수 · 앞 회차보다 늘면 늘어난 수와 사유를 title 에. 값이 없는 옛 사건은 종전 문구
function aUnvAdd(a){ if(!a||!(Number(a.delta)>0)) return ''; const r=a.byReason||{}; const rs=Object.keys(r).filter(function(k){ return Number(r[k])>0; }).sort(function(x,y){ return r[y]-r[x]; }).map(function(k){ return k+' '+r[k]; }).join(', ');
  return KO?'앞 회차 '+(a.prev||0)+'건 → '+(Number(a.prev||0)+Number(a.delta))+'건, '+a.delta+'건 늘어남'+(rs?' (사유 '+rs+')':''):'prev '+(a.prev||0)+' · +'+a.delta+(rs?' ('+rs+')':''); }
function aUnv(u){ if(!u) return ''; const hasD=u.decide!=null, hasA=u.aggregate!=null, add=aUnvAdd(u.added); const t=(KO?(u.round>1?(u.round-1)+'회차 재측정 뒤':'측정 뒤')+' 분류 '+(u.at||'')+' · '+(u.go?u.round+'회차 보완 진행':'보완 반복 끝')+' · 사람 확인 '+u.human:'classified '+(u.at||'')+' · round '+u.round+(u.go?' running':' done')+' · human '+u.human)+(add?' · '+add:'');
  const sp=(hasD?(KO?' · 결정 '+u.decide+'건':' · decide '+u.decide):'')+(hasA?(KO?' · 집계 '+u.aggregate+'건':' · aggregate '+u.aggregate):'')+(add?(KO?' · 늘어남 +'+u.added.delta:' · +'+u.added.delta):'');
  const w=u.wl; // 개선안 20261214045538_SELF: 해소 원장 회차면 열린 행, 닫힘, 전체
  return '<span class="chip a-unv'+(u.total?'':' ok')+'" title="'+esc(t)+'">'+(w?(KO?'해소 원장 열린 행 '+w.open+'건(닫힘 '+w.closed+'/전체 '+w.total+')':'worklist open '+w.open+' (closed '+w.closed+'/total '+w.total+')'):(KO?'미검증 '+u.total+'건 · 처리 대상 '+u.actionable+'건':'unverified '+u.total+' · actionable '+u.actionable))+sp+'</span>'; }
function drawBusy(){ const m=window._ob||{}; const c=$('cbusy'); if(!c) return; const own=(m.procs||0)+(m.claude?1:0); const v=window._vmw||0, w=((lastBoard||{}).chains||[]).filter(function(x){ return !x.job; }).length, b=bjBusy(); const n=own+v+w+(b?1:0); c.style.display='none'; /* 2026-12-07 사용자 'VMO 의 경우 제일 상단에 실행작업 목록은 안보이게. "실행 중 BATCH JOB 2/2 순차 진행"이 보이지 않도록': 글은 만들되 숨김(실행 중 내용은 상황판 '지금 실행 중', BATCH JOB 칸에 있음) */ c.title=b; const b2=b.length>60?b.slice(0,60)+'…':b; c.textContent=n?((KO?'실행 중 ':'Running ')+(m.labels||[]).concat(v?[(KO?'VMW 화면 ':'VMW screens ')+v]:[],w?[(KO?'VMU 체인 ':'VMU chains ')+w]:[],b2?[b2]:[]).join(', ')):''; aRunChip(); }
/* 2026-12-01 R312(개선안 20261130173533_SELF): 상단 실행 중 표시와 VMO 오늘 칩에 BATCH JOB 포함. 게이트, 대기 구간도 완료 수, 지금 항목, 대기 사유를 보임. VMW 화면의 체인(c.job)은 VMW 수에만 셈 */
function bjBusy(){ const s=bjD&&bjD.st, p=bjD&&bjD.prog; if(!s||!p) return ''; const ph=BJP[s.phase]||[s.phase,s.phase], curs=(p.curs&&p.curs.length)?p.curs:(p.cur?[p.cur]:[]), no=function(r){ return r.no+(KO?'번 ':'. '); };
  const t=curs.length?curs.map(function(r){ return no(r)+(KO?(r.step||''):'working'); }).join(' / '):(s.paused?(KO?'멈춤':'paused'):(KO?ph[0]:ph[1]))+(p.next?' · '+(KO?'다음 ':'next ')+no(p.next)+(p.next.wait||''):'');
  /* 2026-12-11 R373(개선안 20261204034727_SELF): 상단 실행 중 글에 BATCH JOB 요청 이름을 항목 앞에 붙임. textContent 로 넣으므로 글자만 쓰고, 60자 자르기 전에 이름이 앞에 옴 */
  const nm=String((bjD.proj&&bjD.proj.title)||s.title||s.topic||'').trim();
  const bv=bjShow(p); return 'BATCH JOB '+(nm?nm+' ':'')+bv.done+'/'+p.total+bv.held+' '+String(t).trim(); }
function aRunChip(){ const e=$('aRunChip'); if(!e) return; const n=((lastBoard||{}).claudes||[]).length, s=bjD&&bjD.st, p=bjD&&bjD.prog; const t=n?'AI Agent '+n+(KO?' 실행 중':' running'):(s&&p?'BATCH JOB '+bjShow(p).done+'/'+p.total:''); e.textContent=t; e.style.display=t?'':'none'; }
/* 2026-11-30 사용자: '지금 실행 중'에 진행 중인 BATCH JOB 을 보임. 반영 전 점검(전체 시험)처럼 AI 가 돌지 않는 구간도 나옴. 자료 = BATCH JOB 카드와 같은 5초 주기 bjD */
function bjRunCards(act){ const s=bjD&&bjD.st, p=bjD&&bjD.prog; if(bjIdle(s,p)) return []; const ag=bjD.agent, ph=BJP[s.phase]||[s.phase,s.phase], curs=(p.curs&&p.curs.length)?p.curs:(p.cur?[p.cur]:[]); const ai=r=>/AI/.test(r.step||'');
  /* 2026-12-10 사용자 '실행 중인지 대기 중인지 눈에 잘 들어오지 않음. AI Agent 뒤에 진행 상태, 진행 시간은 뒤쪽으로': 상태 칩(실행 중 = AI 가 고치는 중, 점검 중 = 반영 전 점검, 대기 = 게이트 대기 등) + 줄 오른쪽 끝에 진행 시간 */
  const stC=function(t){ t=String(t||''); return /고치는 중/.test(t)?['run',KO?'실행 중':'Running']:/대기/.test(t)?['wait',KO?'대기':'Waiting']:/점검|판정|게이트/.test(t)?['chk',KO?'점검 중':'Checking']:t?['run',KO?'실행 중':'Running']:['wait',KO?'대기':'Waiting']; };
  const chip=aStChip;
  const row=function(l,r){ return '<div class="a-l3 a-l3r"><span class="a-l3t">'+l+'</span>'+(r?'<span class="a-sp">'+r+'</span>':'')+'</div>'; };
  let L=curs.map(r=>row(act(ai(r)?'claude':'script')+' '+chip(stC(r.step))+' '+r.no+(KO?'번 ':'. ')+esc(r.title)+(r.step?' · '+esc(KO?r.step:'working'):''),elT(bjT0(r,p.now),r.sec)+(KO?'째':'')));
  if(!L.length) L=[row(chip(s.paused?['stop',KO?'멈춤':'Paused']:['wait',KO?'대기':'Waiting'])+' '+(s.paused?'':esc(KO?ph[0]:ph[1]))+(p.next?' · '+(KO?'다음 ':'next ')+p.next.no+(KO?'번 ':'. ')+esc(p.next.title)+(p.next.wait?' · '+esc(p.next.wait):''):'')+(ag&&ag.busy?(KO?' · AI 는 다른 일 중 ':' · AI busy ')+esc((ag.last&&ag.last.text)||ag.current||''):''),p.since>0?(KO?'경과 ':'elapsed ')+elT(p.since,0):'')];
  /* R374(2026-12-03 사용자 지시, 개선안 20261204034728_SELF): 이름 옆 = 전체 요청 목록 기준 진행률(bjName, bjD.proj done/total/pct). 요청 안 진행률 p.done/p.total 은 막대 아래 줄 */
  return ['<div class="a-card jb" data-bjrun="'+esc(s.id||'1')+'" data-bjph="'+esc(s.phase||'')+'" data-bjdone="'+(Number(p.done)||0)+'" data-bjtot="'+(Number(p.total)||0)+'"><div class="a-l1"><b>BATCH JOB</b>'+bjName(bjD)+'<span class="chip">VMO</span></div><div class="a-bar"><i style="width:'+bjShow(p).pct+'%"></i></div><div class="a-l3 a-bjin">'+(KO?'이 요청 안 ':'this request ')+bjShow(p).done+'/'+p.total+(KO?' 완료':' done')+esc(bjShow(p).held)+'</div>'+L.join('')+(curs.length&&p.next?'<div class="a-l3">'+(KO?'다음 ':'next ')+p.next.no+(KO?'번 ':'. ')+esc(p.next.title)+'</div>':'')+'</div>']; }
/* 2026-12-02 R312(개선안 20261130173533_SELF_2): AI 가 돌지 않는 일도 '지금 실행 중'에 보임. 자가진단 점검, BATCH JOB 밖 반영 게이트, 큰 그림 점검, 컨설팅. 끝 알림 때 running 이 아직 참이라 마지막 시각(at)이 바뀌면 끝난 것으로 봄 */
const rtS={},rtA={},rtV={},rtC={};
/* 개선안 20261212092759_SELF(사용자 지시 R546): 실행 카드 4종(자가진단, 개선안 반영, 큰 그림 점검, 컨설팅)의 종료 판정은 이 함수 1곳. 마지막 알림 뒤 ms 가 지나면 끝남. 상태를 다시 물은 카드(o.ask)는 물은 뒤 1분까지 답을 기다림. 답이 오면 rtk 가 seen 을 새로 적어 카드 유지 */
function rtAlive(o,now,ms=120000){ return !!o.on&&(now-o.seen<ms||(o.ask>o.seen&&now-o.ask<60000)); }
/* 알림이 끊긴 카드의 상태 다시 묻기 때인지 봄. 1분에 1번. ask = 끊긴 뒤 처음 물은 시각, last = 마지막으로 물은 시각 */
function rtAsk(o,now){ if(!o.on||now-o.seen<120000||now-(o.last||0)<60000) return false; o.last=now; if(!(o.ask>o.seen)) o.ask=now; return true; }
function rtk(o,run,at,name){ const now=Date.now(); o.seen=now; if(!run){ o.on=false; o.idle=true; return; } if(o.on&&o.at===at){ if(name) o.n=name; return; }
  if(o.on&&!name){ o.on=false; o.idle=true; o.end=at; o.endMs=now; return; } if(!name&&o.end===at&&now-o.endMs<120000) return; o.on=true; o.at=at; o.n=name||''; o.t0=o.idle?now:0; o.idle=false; }
function scTrack(m){ const s=m.status; if(s){ rtk(rtS,!!s.running,(s.result&&s.result.at)||'',m.progress||''); rtk(rtA,!!s.applying,'',''); } }
function vsTrack(m){ const c=m.consult||{}; rtk(rtV,!!m.running,m.lastAt||'',''); rtk(rtC,!!c.running,c.lastAt||'',''); }
function etcRunCards(act,d){ const out=[], cl=(d&&d.claudes)||[], p=bjD&&bjD.st&&bjD.prog, now=Date.now(); const has=function(t){ return cl.some(function(c){ return String(c.label||'').indexOf(t.slice(0,120))===0; }); };
  const card=function(k,nm,tx,t0,l3,st){ out.push('<div class="a-card sc" data-etcrun="'+k+'"><div class="a-l1"><b>'+nm+'</b>'+aStChip(st||aStRun())+'<span class="a-sp">'+(t0>0?(KO?'경과 ':'elapsed ')+elT(t0,0):'')+'</span><span>'+esc(tx)+'</span><span class="chip">VMO</span></div><div class="a-l3">'+l3+'</div></div>'); };
  /* 2026-12-08 사용자: 끝 알림을 못 받은 창은 자가진단 카드가 남음(12:37 S17 1.1초 점검 뒤 21분 표시). 알림 없이 2분 지나면 창이 상태를 다시 물음(1분에 1번). 실행 중이면 카드 유지, 끝났으면 지움. S2 한 항목 144초 기록이 있어 먼저 묻고, 1분 안에 답이 없으면 끝난 것으로 봄(rtAlive). 개선안 반영 카드도 같음 */
  if(scSt){ const q1=!!scSt.running&&rtAsk(rtS,now), q2=!!scSt.applying&&rtAsk(rtA,now); if(q1||q2) vscode.postMessage({type:'orch:selfGet'}); }
  /* 개선안 20261202035714_SELF: 점검 도중 창을 열면 rtS.t0 가 0 이라 경과가 없었음. status().runSince(점검 시작 시각)로 채움. 반영 게이트 카드는 status().applyIds 가 있으면 그 안만 대상 */
  /* 2026-12-10 사용자 지시: 반영 게이트는 백그라운드. 게이트 회차(scSt.gateRun)는 '자가진단 점검 중' 카드를 띄우지 않음(BATCH JOB 행 GATE 판정 중, 개선안 반영 카드로 봄) */
  if(scSt&&scSt.running&&rtAlive(rtS,now)&&!scSt.gateRun) card('self',KO?'자가진단':'Self check',rtS.n||'',rtS.t0||aMs(scSt.runSince),act('script')+' '+(KO?'점검 중':'checking'),['chk',KO?'점검 중':'Checking']);
  const aIds=scSt&&Array.isArray(scSt.applyIds)&&scSt.applyIds.length?scSt.applyIds.map(String):null;
  if(scSt&&scSt.applying&&rtAlive(rtA,now)&&!(p&&((p.curs&&p.curs.length)||p.cur))) props.forEach(function(x){ if((aIds?aIds.indexOf(String(x.id))<0:(!x.auto||!/^(approved|applying)$/.test(x.status)))||has('개선안 반영 '+x.title)) return; card('apply',KO?'개선안 반영':'Apply',x.title,x.autoMs,act('script')+' '+(x.status==='approved'?(KO?'반영 전 게이트':'gate before apply'):(KO?'반영 게이트':'apply gate'))+' · '+esc(x.id),['chk',KO?'점검 중':'Checking']); });
  /* 큰 그림 점검과 컨설팅은 AI 카드가 있으면 그 카드만 보임. AI 카드도 알림(컨설팅 대기는 20초마다)도 2분 없으면 끝난 것으로 봄 */
  const m=vsMeta||{}, c=m.consult||{}; if(m.running&&rtAlive(rtV,now)&&!has('큰 그림 점검')) card('vision',KO?'큰 그림 점검':'Overall Review','',rtV.t0,act('script')+' '+(KO?'진행 중':'running'));
  if(c.running&&rtAlive(rtC,now)&&!has('VMO 컨설팅 검토')) card('consult',KO?'컨설팅':'Consult',c.runTopic||'',aMs(c.runSince)||rtC.t0,act('script')+' '+(c.runWait?(KO?'대기 중 · ':'waiting · ')+esc(c.runWait):(KO?'진행 중':'running')),c.runWait?aStWait(c.runWait):aStRun());
  return out; }
/* 개선안 20261213170854_SELF(사용자 지시 R586): 실행 카드 상태 칩 공용. c = [run|chk|wait|stop, 글, 풀이]. 이름 바로 뒤에 붙이고 경과 시간을 그 옆에 둠 */
function aStChip(c){ return '<span class="a-st '+c[0]+'"'+(c[2]?' title="'+esc(c[2])+'"':'')+'>'+c[1]+'</span>'; }
function aStRun(){ return ['run',KO?'실행 중':'Running']; }
function aStWait(why){ why=String(why||''); return ['wait',(KO?'대기':'Waiting')+(why?' · '+esc(why.length>40?why.slice(0,40)+'…':why):''),why]; }
/* 체인 상태: d.waits 에 같은 화면이 있으면 대기와 사유(부하 입장, 잠금 대기 등), 없으면 실행 중 */
function aChainSt(c,d){ const w=((d&&d.waits)||[]).find(function(x){ return x&&x.screen&&x.screen===c.screen; }); return w?aStWait(w.why||w.kind||''):aStRun(); }
function aRun(d){
  window._vmw=(d.jobs||[]).reduce(function(a,j){ return a+(j.running||0); },0); drawBusy(); /* 2026-11-26 R232(개선안 20261125211759_SELF_4): 상단 실행 중 표시에 VMW 실행 화면 수를 더함 */
  const cards=[]; const act=function(a){ return a==='claude'?'<span class="a-cl">● AI Agent</span>':'<span class="a-sc">● Script</span>'; }; for(const x of bjRunCards(act)) cards.push(x); for(const x of etcRunCards(act,d)) cards.push(x);
  for(const c of d.chains||[]){ const st=c.step; cards.push('<div class="a-card '+(st&&st.actor==='claude'?'cl':'sc')+'"><div class="a-l1"><b>'+esc(c.screen||(c.win==='vma'?(c.title||'VMA'):'-'))+'</b>'+aStChip(aChainSt(c,d))+'<span class="a-sp">'+(KO?'경과 ':'elapsed ')+elT(elAt('c'+c.runId,c,d.at),c.sec)+'</span><span>'+esc(c.label||'')+'</span>'+(aWin(c.wb,c.win)?'<span class="chip">'+aWin(c.wb,c.win)+'</span>':'')+(c.job?'<span class="chip">'+'VMW'+'</span>':'')+aUnv(c.unv)+aWbIco(c.screen,c.wb)+(c.job?'<button class="a-wb" data-jstop="'+esc(c.screen)+'" title="'+(KO?'이 VMW 화면 실행 중지':'Stop this VMW screen')+'">⏹</button>':'')+'</div>'+aSteps(c)
    +'<div class="a-l3">'+(st?act(st.actor)+' '+st.no+'/'+(Math.max(aShown(c),st.no||0)||'?')+' '+esc(st.name)+' · '+elT(elAt('s'+c.runId+'.'+st.no,st,d.at),st.sec)+(KO?'째':''):(KO?'단계 사이':'between steps'))+(c.resumeFrom>1?' · <span class="a-pv" title="'+esc(KO?'창 다시 로드로 끊긴 실행을 이어받음. 앞 단계는 이전 실행 결과':'Resumed: earlier steps are from the previous run')+'">'+(KO?'재개 '+c.resumeFrom+'단계부터':'resumed from '+c.resumeFrom)+'</span>':'')+((c.done||[]).length?' · '+(KO?'끝난 단계 ':'done ')+(c.done||[]).length+((c.done||[]).some(function(x){return x.status==='FAIL';})?' <span class="a-ba">'+(KO?'실패 포함':'has failure')+'</span>':''):'')+'</div></div>'); }
  for(const j of d.jobs||[]) cards.push('<div class="a-card jb"><div class="a-l1"><b>'+'VMW'+'</b>'+aStChip((j.running||0)>0?aStRun():aStWait(''))+'<span class="a-sp">'+elT(elAt('j'+j.job,j,d.at),j.sec)+'</span><span>'+esc(j.label||j.job)+'</span><span class="a-sp">'+j.done+'/'+j.total+(KO?' 완료':' done')+'</span><button class="a-wb" data-jstopjob="'+esc(j.job)+'" title="'+(KO?'이 VMW 작업 중지':'Stop this VMW job')+'">⏹</button></div><div class="a-bar"><i style="width:'+aJobPct(d,j)+'%"></i></div><div class="a-l3">'+(KO?'실행 중 ':'running ')+(j.running||0)+'</div></div>');
  const inChain=function(x){ return (d.chains||[]).some(function(c){ return c.wb===x.wb&&c.screen===x.screen; }); };
  for(const c of (d.claudes||[]).filter(function(x){ return !inChain(x); })) cards.push('<div class="a-card cl"><div class="a-l1">'+(c.win==='vma'&&!c.screen?'<b title="'+esc(c.title||'VMA')+'">'+esc(c.title||'VMA')+'</b><span>'+esc(c.label||c.source||'AI Agent')+'</span>':c.screen||c.wb===0||!c.label?'<b>'+esc(c.screen||(c.wb===0?'VMO':'-'))+'</b><span>'+esc(c.label||c.source||'AI Agent')+'</span>':'<b title="'+esc(c.label)+'">'+esc(c.label)+'</b><span>'+esc(c.source||'AI Agent')+'</span>').replace('</b>',function(m){ return m+aStChip(aStRun())+'<span class="a-sp">'+elT(elAt('a'+(c.pid||c.screen+c.label),c,d.at),c.sec)+'</span>'; })+''+(aWin(c.wb,c.win)?'<span class="chip">'+aWin(c.wb,c.win)+'</span>':'')+aWbIco(c.screen,c.wb)+'</div><div class="a-l3">'+act('claude')+' PID '+(c.pid||'-')+'</div></div>');
  for(const p of (d.procs||[]).filter(function(x){ return !inChain(x); })) cards.push('<div class="a-card sc"><div class="a-l1"><b>'+esc(p.screen||(p.win==='vma'?(p.title||'VMA'):'-'))+'</b>'+aStChip(aStRun())+'<span class="a-sp">'+elT(elAt('p'+(p.pid||p.screen+p.label),p,d.at),p.sec)+'</span><span>'+esc(p.label||'')+'</span>'+(aWin(p.wb,p.win)?'<span class="chip">'+aWin(p.wb,p.win)+'</span>':'')+aWbIco(p.screen,p.wb)+'</div><div class="a-l3">'+act('script')+' PID '+(p.pid||'-')+(p.log?' · '+esc(p.log):'')+'</div></div>');
  // 2026-11-20 재개 대기: 창 다시 로드로 끊긴 체인(24시간 안). ↗ = 그 화면 Workbench(재개 띠의 작업 재개 단추)
  // 2026-12-08 사용자 '지금 실행 중의 경우에도 작업중인 목록이 없으면 올빗 모드에서 좌측에 안보이도록': 실행 중 카드(아래 재개 대기 제외) 0개 = body.runidle(orch-orbit.js CSS 가 왼쪽 위 칸 숨김), 바뀌면 왼쪽 칸 자리 다시 잡음
  { const idle=!cards.length; if(document.body.classList.contains('runidle')!==idle){ document.body.classList.toggle('runidle',idle); if(window.jvDockLater) window.jvDockLater(); } }
  for(const r of d.resume||[]) cards.push('<div class="a-card" style="border-style:dashed"><div class="a-l1"><b>'+esc(r.screen)+'</b><span>'+esc(r.label)+'</span>'+(r.job?'<span class="chip">VMW</span>':'')+'<span class="chip" style="color:var(--warn)">'+(KO?'재개 대기':'resumable')+'</span><span class="a-sp">'+esc(r.at)+'</span>'+aWbIco(r.screen,null)+'<button class="a-wb" data-rdrop="'+esc(r.runId)+'" title="'+(KO?'재개 기록 삭제(재개할 수 없게 됨)':'Delete resume record')+'">🗑</button></div><div class="a-l3">↻ '+(KO?'창 다시 로드로 끊김 · '+r.from+'/'+r.of+' 단계부터 재개 가능':'interrupted · resume from step '+r.from+'/'+r.of)+'</div></div>');
  $('bRunN').textContent=cards.length?(cards.length+(KO?'건':'')):'';
  $('bRun').innerHTML=cards.length?cards.join(''):'<div class="a-empty">'+(KO?'실행 중인 작업 없음':'Nothing running')+'</div>';
  bjShownReport(); scShownReport();
  $('bRun').querySelectorAll('[data-jstop]').forEach(function(b){ b.onclick=function(e){ e.stopPropagation(); vscode.postMessage({type:'orch:jobStop',screen:b.dataset.jstop}); }; }); $('bRun').querySelectorAll('[data-jstopjob]').forEach(function(b){ b.onclick=function(e){ e.stopPropagation(); vscode.postMessage({type:'orch:jobStop',job:b.dataset.jstopjob}); }; }); /* R232(개선안 20261125211759_SELF_3): VMW 화면, 작업 중지 = VMU mirrorStop 과 같은 job-runner 경로 */
  $('bRun').querySelectorAll('[data-rdrop]').forEach(function(b){ b.onclick=function(e){ e.stopPropagation(); vscode.postMessage({type:'orch:resumeDrop',runId:b.dataset.rdrop}); }; }); /* 2026-11-23 화면 ID 없는 재개 대기도 VMO 에서 삭제 */
  $('bRun').querySelectorAll('[data-wbopen]').forEach(function(b){ b.onclick=function(e){ e.stopPropagation(); vscode.postMessage({type:'orch:openWb',screen:b.dataset.wbopen,wb:b.dataset.wbn===''?null:Number(b.dataset.wbn)}); }; });
}
function aWait(d){
  const kindKo2={admit:'부하 입장',lock:'화면 잠금',slot:'동시 상한',dbwin:'시험 데이터 구간',langwait:'언어 전환 대기',e2elock:'E2E 잠금'};
  const w=(d.waits||[]).map(function(x){ return '<li><span class="a-tm">'+elT(elAt('w'+(x.screen||'')+'|'+(x.kind||''),x,d.at),x.sec)+'</span><span class="a-ic2 a-wa">◔</span><span><b>'+esc(x.screen||'-')+'</b> '+esc(KO?(kindKo2[x.kind]||x.kind):x.kind)+(x.why?' · '+esc(x.why):'')+(x.blocker_pid?' · PID '+x.blocker_pid:'')+(x.max_sec?' · '+(KO?'최대 ':'max ')+aDur(x.max_sec):'')+'</span></li>'; });
  const l=(d.locks||[]).map(function(x){ const dead=x.alive===false; return '<li><span class="a-tm">'+(x.started?esc(String(x.started).slice(11,16)):'')+'</span><span class="a-ic2 '+(dead?'a-ba':'a-mu')+'">'+(dead?'✕':'⊡')+'</span><span>'+esc(x.file)+(x.pid?' · PID '+x.pid:'')+(dead?' · <span class="a-ba">'+(KO?'주인 없음':'dead')+'</span>':'')+(x.parent?' · '+esc(x.parent):'')+'</span></li>'; });
  $('bWaitN').textContent=(w.length+l.length)?((KO?'대기 ':'waits ')+w.length+(KO?' · 잠금 ':' · locks ')+l.length):'';
  $('bWait').innerHTML=(w.length||l.length)?'<ul class="a-tl">'+w.join('')+l.join('')+'</ul>':'<div class="a-empty">'+(KO?'대기와 잠금 없음':'No waits or locks')+'</div>';
}
/* 2026-11-20 사용자 지시 '부하 보드에 클로드 주간한도 사용량 표기': 주간 한도 사용률 · 80% 이상 주의, 95% 이상 위험. 2026-11-24 사용자: 아래 줄 = '재설정 · 기준' 만(확인 시각, 원천, 모델별은 title) */
// 2026-11-27 사용자 지적 U28 후속(감지기 orch-usercheck aiUsageShown): 상황판이 실제로 그린 AI 주간 한도 값의 기준 시각(checkedAt, 없으면 at)과 % 를 보고.
//   같은 내용은 60초에 1번, 바뀌면 바로. 감지기는 이 보고가 마지막 정상 조회보다 오래된 값을 그렸는지 봄
let aiSent={k:'',t:0};
function aiShownReport(a,w){ try{ const shownAt=Number(a.checkedAt)||Number(a.at)||0; const k=shownAt+'|'+w.pct+'|'+(a.source||''); const t=Date.now(); if(aiSent.k===k&&t-aiSent.t<60000) return; aiSent={k:k,t:t}; vscode.postMessage({type:'orch:uiStat',tab:'ai',shownAt:shownAt,pct:w.pct,source:a.source||'',stale:!!a.stale}); }catch(e){} }
// 개선안 20261202060314_SELF(U37 batchRunShown): '지금 실행 중'에 그린 BATCH JOB 카드([data-bjrun])의 id, 단계, 완료 수를 보고. 카드 없음 = id 빈 값. 같은 내용은 60초에 1번, 바뀌면 바로
//   항목이 다 끝나 카드를 숨긴 BATCH JOB(bjIdle)은 그 id, 단계, 완료 수를 보냄. U37 이 카드 누락으로 세지 않음(개선안 20261212061653_SELF)
/* 개선안 20261214035619_SELF: 자가진단 카드 표시 여부와 시작 시각 보고(U95). 바뀐 때와 표시 중 1분마다 보냄 */
let scSent={k:'',t:0};
function scShownReport(){ try{ const box=$('bRun'); const on=!!(box&&box.querySelector('[data-etcrun="self"]')); const since=on?(rtS.t0||aMs(scSt&&scSt.runSince)||0):0; const k=on+'|'+since; const t=Date.now(); if(scSent.k===k&&(!on||t-scSent.t<60000)) return; scSent={k:k,t:t}; vscode.postMessage({type:'orch:uiStat',tab:'self',shown:on,since:since}); }catch(e){} }
let bjSent={k:'',t:0};
function bjShownReport(){ try{ const box=$('bRun'); const c=box&&box.querySelector('[data-bjrun]'); const s=bjD&&bjD.st, p=bjD&&bjD.prog, q=c?c.dataset:(s&&p&&bjIdle(s,p)?{bjrun:s.id,bjph:s.phase,bjdone:p.done,bjtot:p.total}:{}); const id=String(q.bjrun||''), phase=String(q.bjph||''), done=Number(q.bjdone)||0, total=Number(q.bjtot)||0; const k=id+'|'+phase+'|'+done+'|'+total; const t=Date.now(); if(bjSent.k===k&&t-bjSent.t<60000) return; bjSent={k:k,t:t}; vscode.postMessage({type:'orch:uiStat',tab:'batch',id:id==='1'?'':id,phase:phase,done:done,total:total}); }catch(e){} }
// 개선안 20261205144956_VISION: 표시 상태 보고(noteUi tab look). 보이는 알림 상자 중 글자 없는 것(U40), 글자색과 테마 글자색 차이(U12, U61), 어두운 테마의 밝은 입력칸 배경(U12)
//   보내는 때 = 그린 뒤 1번, 테마가 바뀔 때, 알림 상자 표시가 바뀔 때. 같은 내용은 60초에 1번
const LOOK_BOX='.needtop,.notice,[role=alert]', LOOK_TXT='body,.log';
let lookSent={k:'',t:0}, lookQ=0;
function lookRgb(s){ const p=String(s||'').replace(/[^0-9.,]/g,'').split(',').filter(function(v){ return v!==''; }).map(Number); return p.length>=3?p:null; }
function lookName(e){ if(!e||!e.tagName) return ''; if(e.id) return '#'+e.id; const c=typeof e.className==='string'?e.className.trim().split(/ +/).filter(Boolean).join('.'):''; return e.tagName.toLowerCase()+(c?'.'+c:''); }
function lookFg(){ const d=document.createElement('span'); d.style.color='var(--vscode-foreground)'; document.body.appendChild(d); const c=getComputedStyle(d).color; d.remove(); return c; }
function lookEmpty(){ const out=[]; document.querySelectorAll(LOOK_BOX).forEach(function(e){ if(e.offsetHeight>0&&e.getClientRects().length&&!String(e.innerText||'').trim()&&!e.querySelector('img,svg,canvas,input,select,textarea,button')) out.push(lookName(e)); }); return out.slice(0,20); }
function lookBright(dark){ if(!dark) return []; const out=[]; document.querySelectorAll('input,select,textarea').forEach(function(e){ if(e.offsetHeight<=0) return; const p=lookRgb(getComputedStyle(e).backgroundColor); if(p&&(p[3]==null||p[3]>=0.5)&&(p[0]+p[1]+p[2])/3>200) out.push(lookName(e)); }); return out.slice(0,20); }
function lookReport(){ try{ const b=document.body; const dark=b.classList.contains('vscode-dark')||b.classList.contains('vscode-high-contrast'); const th=lookRgb(lookFg()); let diff=-1, worst='', fg='';
  document.querySelectorAll(LOOK_TXT).forEach(function(e){ if(e!==b&&e.offsetHeight<=0) return; const p=lookRgb(getComputedStyle(e).color); if(!p||!th) return; const d=Math.max(Math.abs(p[0]-th[0]),Math.abs(p[1]-th[1]),Math.abs(p[2]-th[2])); if(d>diff){ diff=d; worst=lookName(e); fg=p.slice(0,3).join(','); } });
  const m={src:'vmo',theme:dark?'dark':'light',empty:lookEmpty(),fg:fg,themeFg:th?th.slice(0,3).join(','):'',diff:diff,worst:worst,bright:lookBright(dark)}; const k=JSON.stringify(m); const t=Date.now(); if(lookSent.k===k&&t-lookSent.t<60000) return; lookSent={k:k,t:t};
  vscode.postMessage(Object.assign({type:'orch:uiStat',tab:'look'},m)); }catch(e){} }
function lookSoon(){ if(lookQ) return; lookQ=setTimeout(function(){ lookQ=0; lookReport(); },800); }
setTimeout(lookSoon,1500);
try{ new MutationObserver(lookSoon).observe(document.body,{attributes:true,attributeFilter:['class']}); document.querySelectorAll(LOOK_BOX).forEach(function(e){ new MutationObserver(lookSoon).observe(e,{attributes:true,attributeFilter:['hidden','class','style'],childList:true}); }); }catch(e){}
function aiWk(L){ const a=L&&L.ai; const w=a&&a.weekly; if(!w||w.pct==null) return null; const md=function(ms){ const t=new Date(ms); return (t.getMonth()+1)+'-'+String(t.getDate()).padStart(2,'0')+' '+String(t.getHours()).padStart(2,'0')+':'+String(t.getMinutes()).padStart(2,'0'); };
  const others=(a.windows||[]).filter(function(x){ return x.type!=='seven_day'&&x.pct!=null; }).map(function(x){ return (x.type==='five_hour'?(KO?'5시간 ':'5h '):x.type+' ')+x.pct+'%'; });
  if(typeof aiShownReport==='function') aiShownReport(a,w); /* 시험(t_claude_usage)이 aiWk 만 떼어 돌림 */
  return { pct:w.pct, cls:w.status&&w.status!=='allowed'?'bad':w.pct>=95?'bad':w.pct>=80?'warn':'', sub:(w.resetsAt?(KO?'재설정 ':'resets ')+md(w.resetsAt):'')+(a.at?(KO?' · 기준 ':' · as of ')+md(a.at):''), title:((KO?'확인 ':'checked ')+(a.checkedAt?md(a.checkedAt):'-')+' · '+(a.source==='api'?(KO?'사용량 조회':'usage API'):(KO?'실행 기록':'run logs'))+(others.length?' · '+others.join(' · '):'')+(a.overage?(KO?' · 초과 사용 중':' · overage'):'')+(a.stale?(KO?' · 최신 조회 실패, 마지막 정상 조회 값':' · last good lookup'):'')+(a.apiErr?(KO?' · 조회 실패(10분 뒤 다시): ':' · lookup failed: ')+a.apiErr:'')+String.fromCharCode(10)+(a.source==='api'?((KO?'Claude 사용량 조회(10분 주기, 토큰 소모 없음)':'Claude usage lookup (every 10 min)')+(a.apiErr?' · '+a.apiErr:'')):((KO?'VM 이 띄운 AI 실행 기록의 마지막 한도 정보(':'Last limit info in VM AI run logs (')+(a.file||'')+(KO?'). 1분마다 다시 읽음(확인 시각). 값 자체는 VM 이 AI 를 부를 때 갱신(기준 시각)':'). Re-read every minute (checked)')+(a.apiErr?' · '+a.apiErr:'')))) }; }
function aRing(pct,txt,col,dash){ const p=Math.max(0,Math.min(100,pct||0)); return '<svg width="76" height="76" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15.9" fill="none" stroke="var(--g2)" stroke-width="3.2"'+(dash?' stroke-dasharray="2 2"':'')+'/>'+(dash?'':'<circle cx="18" cy="18" r="15.9" fill="none" stroke="'+col+'" stroke-width="3.2" stroke-dasharray="'+p+' '+(100-p)+'" transform="rotate(-90 18 18)" stroke-linecap="round"/>')+'<text x="18" y="20.6" text-anchor="middle" fill="currentColor" font-size="'+(txt.length>5?5.6:7.6)+'" font-weight="700">'+txt+'</text></svg>'; }
/* 2026-12-03 사용자 지적 'VMO CPU 90% 이상, 작업관리자 42%': VMO 값 = CPU 사용 시간 비율(Windows % Processor Time), 작업관리자 = % Processor Utility(클럭 반영). 측정 시각과 구간(기준 2초)을 같이 보임 */
function cpuWhen(L){ if(!L||!L.cpuAt) return ''; const t=new Date(L.cpuAt); const p=function(n){ return String(n).padStart(2,'0'); }; const w=Math.round((L.cpuWin||0)/100)/10; return (KO?' · 사용 시간 비율 · ':' · busy time · ')+p(t.getHours())+':'+p(t.getMinutes())+':'+p(t.getSeconds())+(w>3?(KO?' · '+w+'초 구간':' · '+w+'s window'):'')+cpuCtrTxt(L); }
/* 2026-12-10 개선안 20261209221206_SELF 단계 1: 성능 카운터(% Processor Time) 1초 값, 30초 평균, 측정 시각을 같이 보임. 30초 넘게 새 값이 없으면 미측정. 입장 판단 값은 그대로 */
function cpuCtrTxt(L){ const c=L&&L.ctr; if(!c) return ''; if(c.now==null||c.stale) return KO?' · 카운터 미측정':' · counter n/a'; const t=new Date(c.at); const p=function(n){ return String(n).padStart(2,'0'); }; return (KO?' · 카운터 지금(1초) '+Math.round(c.now)+'% · 30초 평균 '+Math.round(c.avg)+'% · ':' · counter 1s '+Math.round(c.now)+'% · 30s avg '+Math.round(c.avg)+'% · ')+p(t.getHours())+':'+p(t.getMinutes())+':'+p(t.getSeconds()); }
/* 2026-12-10 개선안 20261210012218_SELF 단계 2: load.cpuShow 가 있으면(harness.json orch.cpuSource 'counter') 큰 값 = 카운터 지금(1초), 작은 글 = 30초 평균, 측정 시각, 입장 판단 값(단계 3 전까지 os.cpus). 30초 넘게 새 값이 없으면 미측정. cpuShow 없으면 종전 표시 */
function cpuMain(L){ const s=L&&L.cpuShow; if(!s) return { v:L&&L.cpu!=null?L.cpu:null, sub:cpuWhen(L) }; const a=s.admit==null?(KO?'미측정':'n/a'):s.admit+'%'; const adm=KO?' · 입장 판단 값 '+a+'(os.cpus 2초)':' · admit value '+a+' (os.cpus 2s)'; if(s.stale) return { v:null, sub:(KO?' · 카운터 미측정'+(s.hms?' · 마지막 측정 '+s.hms:''):' · counter n/a'+(s.hms?' · last '+s.hms:''))+adm }; return { v:s.pct, sub:(KO?' · 지금(1초) · '+s.avgSec+'초 평균 '+s.avg+'% · 측정 '+s.hms:' · now (1s) · '+s.avgSec+'s avg '+s.avg+'% · at '+s.hms)+adm }; }
function aLoad(d){
  const L=d.load||{}; const col=function(c){ return c==='bad'?'var(--bad)':c==='warn'?'var(--warn)':'var(--ok)'; };
  const cm=cpuMain(L); const cpuC=cm.v==null?'na':cm.v>=80?'bad':cm.v>=65?'warn':''; const memC=L.memFreeMB==null?'na':L.memFreeMB<3072?'bad':L.memFreeMB<4608?'warn':''; const tcpC=L.tcp==null?'na':L.tcp>=14000?'bad':L.tcp>=12000?'warn':'';
  const memPct=L.memTotalMB?Math.round(100*L.memFreeMB/L.memTotalMB):0;
  /* 2026-12-10 사용자 지시 '부하 고리 4개 한 줄': 아래 글 = 기준 값 1개 + 짧은 값, 측정 시각, 입장 판단 값 같은 상세는 title(마우스 올림) */
  const r=function(svg,name,sub,tip){ return '<div class="a-ring" title="'+esc(String(tip||'').replace(/&lt;/g,'<'))+'">'+svg+'<b>'+name+'</b><small>'+sub+'</small></div>'; };
  const cs=L.cpuShow; const cpuS=cs?(cs.stale?(KO?' · 미측정':' · n/a'):(KO?' · 평균 '+cs.avg+'%':' · avg '+cs.avg+'%')):'';
  $('bLoad').innerHTML=r(cm.v==null?aRing(0,KO?'미측정':'n/a','',true):aRing(cm.v,cm.v+'%',col(cpuC)),'CPU',(KO?'기준 &lt;80%':'admit &lt;80%')+cpuS,(KO?'입장 기준 &lt; 80%':'admit &lt; 80%')+cm.sub)
    +r(L.memFreeMB==null?aRing(0,KO?'미측정':'n/a','',true):aRing(memPct,L.memFreeMB.toLocaleString(),col(memC)),KO?'여유 메모리 MB':'free MB',(KO?'기준 ≥3,072':'min 3,072'),(KO?'입장 기준 여유 ≥ 3,072 MB · 전체 ':'admit free ≥ 3,072 MB · total ')+(L.memTotalMB||0).toLocaleString()+' MB')
    +r(L.tcp==null?aRing(0,KO?'미측정':'n/a','',true):aRing(100*L.tcp/16000,L.tcp.toLocaleString(),col(tcpC)),KO?'TCP 연결':'TCP',(KO?'경고 12,000':'warn 12,000'),(KO?'경고 12,000 · E2E 중단 14,000':'warn 12,000 · abort 14,000')+(L.tcpAt?' · '+hm(L.tcpAt):''))
    +(function(){ const w=aiWk(L); return '<div class="a-ring" title="'+esc(w?w.sub+' · '+w.title:(KO?'AI 실행 기록에 한도 정보 없음':'No limit info in AI run logs'))+'">'+(w?aRing(w.pct,w.pct+'%',col(w.cls)):aRing(0,KO?'미측정':'n/a','',true))+'<b>'+(KO?'AI 주간 한도':'AI weekly limit')+'</b><small>'+esc(w?String(w.sub).split(' · ')[0]:(KO?'AI 실행 기록 없음':'no AI run log'))+'</small></div>'; })();
  if(typeof window.jvLoad==='function') window.jvLoad(L); // 2026-12-02 ORBIT 모드 하단 부하 띠(orch-orbit.js)
  // 2026-12-14 사용자 지시 'VMO NORMAL 모드에서 상단 부하내역 안 보이게': 12-10 상단 부하 칩을 뺌. 일반 모드 부하 = Overview 부하 고리, PULSE 모드 = #jvBand
}
function aFlow(){
  const ev=[];
  for(const x of incs){ const t=x.ms||aMs(x.at); if(aToday(t)) ev.push({t:t,ic:x.notice?'ⓘ':x.status==='resolved'||x.status==='closed'?'✓':'!',cls:x.notice?'a-mu':x.status==='resolved'||x.status==='closed'?'a-ok':'a-ba',tx:x.rule+' '+String(x.title||'').slice(0,90)+(x.status==='resolved'?(KO?' · 해결':' · resolved'):''),go:'inc'}); }
  for(const p of props){ for(const h of p.history||[]){ const t=aMs(h.at); if(!aToday(t)) continue; const w=String(h.what||'');
    if(/^반영 완료/.test(w)) ev.push({t:t,ic:'✦',cls:'a-cl',tx:(p.auto?(KO?'자동 보완 반영 · ':'auto-repair · '):(KO?'개선안 반영 · ':'applied · '))+String(p.title||'').slice(0,80),go:'prop'});
    else if(/^반영 실패/.test(w)) ev.push({t:t,ic:'↺',cls:'a-wa',tx:(KO?'반영 실패 되돌림 · ':'reverted · ')+String(p.title||'').slice(0,80),go:'prop'});
    else if(/^되돌리기/.test(w)) ev.push({t:t,ic:'↺',cls:'a-mu',tx:(KO?'사용자 되돌림 · ':'reverted by user · ')+String(p.title||'').slice(0,80),go:'prop'}); }
    const t0=aMs(p.at); if(aToday(t0)) ev.push({t:t0,ic:'+',cls:'a-mu',tx:(KO?'개선안 등록 · ':'proposal · ')+String(p.title||'').slice(0,80),go:'prop'}); }
  ev.sort(function(a,b){ return b.t-a.t; }); const top=ev.slice(0,14);
  $('bFlowN').textContent=ev.length?((KO?'오늘 ':'today ')+ev.length+(KO?'건':'')):'';
  const kf=kbGet('bFlow'); $('bFlow').innerHTML=top.length?'<ul class="a-tl">'+top.map(function(e){ const d=new Date(e.t); return '<li class="a-go" tabindex="0" role="button" data-go="'+e.go+'"><span class="a-tm">'+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')+'</span><span class="a-ic2 '+e.cls+'">'+e.ic+'</span><span>'+esc(e.tx)+'</span></li>'; }).join('')+'</ul>':'<div class="a-empty">'+(KO?'오늘 기록 없음':'Nothing today')+'</div>';
  $('bFlow').querySelectorAll('[data-go]').forEach(function(e){ e.onclick=function(){ show(e.dataset.go); }; }); kbBack(kf);
}
/* ── 2026-11-20 하단 시간별 흐름 차트(관제실 + B 시안의 메인 차트) ── */
let tlMin=60;
function aTl(){
  const d=lastBoard||{}; const T=d.timeline; const box=$('bTl'); if(!box) return;
  if(!T){ box.innerHTML='<div class="a-empty">'+(KO?'기록 읽는 중':'loading')+'</div>'; return; }
  const span=Math.max(1,T.to-T.from); const x=function(ms){ return (100*(ms-T.from)/span).toFixed(2); };
  const nT=6; /* 세로 격자 6칸과 맞춘다 */ let ticks='';
  for(let i=0;i<=nT;i++){ const ms=T.from+span*i/nT; const dd=new Date(ms); ticks+='<span style="left:'+(100*i/nT)+'%">'+(i===nT?(KO?'지금':'now'):String(dd.getHours()).padStart(2,'0')+':'+String(dd.getMinutes()).padStart(2,'0'))+'</span>'; }
  const kName={s:'Script',c:'AI Agent',w:KO?'대기':'wait',f:KO?'실패':'fail'};
  const rows=T.lanes.map(function(l){
    const segs=l.segs.map(function(s){ const w=Math.max(0.35,100*(s.b-s.a)/span); const sec=Math.round((s.b-s.a)/1000); const st=new Date(s.a);
      return '<div class="a-seg '+s.k+(s.open?' now':'')+'" style="left:'+x(s.a)+'%;width:'+w.toFixed(2)+'%" title="'+esc(kName[s.k]+' · '+s.t+' · '+String(st.getHours()).padStart(2,'0')+':'+String(st.getMinutes()).padStart(2,'0')+(KO?' 부터 ':' from ')+aDur(sec)+(s.open?(KO?' · 진행 중':' · running'):''))+'">'+(w>7?esc(s.t)+' '+aDur(sec):'')+'</div>'; }).join('');
    return '<div class="a-lane"><div class="a-nm"><b>'+esc(l.key)+'</b><small>'+[l.sub?esc(l.sub):'',l.busySec?(KO?'실행 ':'run ')+aDur(l.busySec):'',l.waitSec?'<span class="a-wa">'+(KO?'대기 ':'wait ')+aDur(l.waitSec)+'</span>':''].filter(Boolean).join(' · ')+'</small></div><div class="a-track">'+segs+'<div class="a-nowln"></div></div></div>'; }).join('');
  $('bTlN').textContent=(KO?'최근 ':'last ')+T.min+(KO?'분 · 줄 ':'m · rows ')+T.lanes.length+(T.total>T.lanes.length?'/'+T.total:'');
  box.innerHTML='<div class="a-axis"><span></span><div class="a-ticks">'+ticks+'</div></div>'+(rows||'<div class="a-empty">'+(KO?'이 시간 동안 실행 기록 없음':'No activity in this window')+'</div>');
}
document.querySelectorAll('[data-tlm]').forEach(function(b){ b.onclick=function(){ tlMin=Number(b.dataset.tlm)||60; document.querySelectorAll('[data-tlm]').forEach(function(x){ x.classList.toggle('on',x===b); }); vscode.postMessage({type:'orch:timeline',min:tlMin}); }; });
function paintA(){ const d=lastBoard||{}; try{ aSrv(); aVmo(); aRun(d); aWait(d); aLoad(d); aFlow(); aTl(); }catch(e){ try{ vscode.postMessage({type:'vmerr',kind:'error',msg:'paintA: '+e.message,stack:String(e.stack||'')}); }catch(_){} } }

(function(){ const pk=paintKpi; paintKpi=function(){ const kf=kbGet('bKpi'); pk(); paintA(); kbBack(kf); }; /* R282: pk 와 aVmo 가 이어서 다시 그리므로 처음 초점을 끝에 되돌림 */ const ps=paintServers; paintServers=function(){ ps(); try{ aSrv(); }catch(_){} }; })();
window.addEventListener('message', e=>{ const m=e.data||{};
  if(m.type==='selfcheck'){ paintSelf(m); paintEng(); if(m.fresh) mark('self'); return; }
  if(m.type==='history'){ paintHist(m); return; }
  if(m.type==='histList'){ paintHistList(m); return; }
  if(m.type==='histItem'){ paintHistItem(m); return; }
  if(m.type==='histSummary'){ paintSummary(m); return; }
  if(m.type==='longSess'){ longSes=m.items||[]; paintLong(); return; }
  if(m.type==='incidents'){ incs=m.items||[]; needTop=m.needTop||[]; paintInc(); paintKpi(); paintNeed(); paintEng(); if(m.fresh) mark('inc'); return; }
  if(m.type==='vision'){ paintVision(m.meta); return; }
  if(m.type==='roles'){ roleV=m.v; paintRoles(); return; } // 2026-12-08 VMO 역할 담당자
  if(m.type==='batch'){ paintBatch(m.data); return; }
  if(m.type==='dict'){ dcGroups=m.groups||[]; paintDict(); return; }
  if(m.type==='jvVoice'){ if(typeof window.jvVoice==='function') window.jvVoice(m); return; } // 2026-12-02 ORBIT 모드 음성 명령 결과(orch-orbit.js, orch-voice.js)
  if(m.type==='proposals'){ props=m.items||[]; paintProp(); paintKpi(); propMeta(m.meta); if(m.fresh) mark('prop'); return; }
  if(m.type==='agent'){ if(m.kind==='user') agPendOff(); agAdd(m); sgEvt(m,true); mark('agent'); return; }
  if(m.type==='sugg:rec'){ sgAi(m); return; }
  if(m.type==='agentFeed'){ for(const x of m.items||[]){ agAdd(x); sgEvt(x,false); } agStatus(m.status); return; }
  if(m.type==='agentStatus'){ agStatus(m.status); return; }
  if(m.type==='agentQueue'){ agPendOff(); renderAgQ(m.items||[]); return; }
  if(m.type==='out'){ add(boxOf(m.stream), m.text, m.cls); mark(tabOf(m.stream)); if(m.stream==='be'||m.stream==='fe') markSub(m.stream); else tlOut(); }
  else if(m.type==='logOn'){ lgOn=m.on||{}; paintLg(); }
  else if(m.type==='outBulk'){ const id=boxOf(m.stream); const b=$(id); if(m.reset) b.textContent=''; const f=document.createDocumentFragment(); for(const x of m.items){const d=document.createElement('span'); if(x.cls)d.className=x.cls; d.textContent=x.text; f.appendChild(d);} b.insertBefore(f,b.firstChild); scrollEnd(id); }
  else if(m.type==='serverState'){ states=m.states||[]; paintServers(); }
  else if(m.type==='server'){ if(!m.sync) note(String(m.name||'').replace(/\\s*(기동|Start|Finish|종료)\\s*$/i,'')+' '+(m.state==='stopped'?(KO?'종료됨':'stopped'):(m.ok?(KO?'기동 완료':'ready'):(KO?'기동 실패':'failed')))+(m.sec!=null?' ('+m.sec+'s)':'')); }
  else if(m.type==='board'){ paintBoard(m.data||{}); }
  else if(m.type==='commonMenu'){ if(m.server){ /* 2026-12-08 기능 타일(Task 패널) 뺌. 기능 실행은 사이드바 메뉴 */ srvCmds=m.server; paintSrvBtns(); } }
  else if(m.type==='workMode'){ $('cmode').textContent=m.label||''; }
  else if(m.type==='orchTab'){ show(m.tab); }
  else if(m.type==='showTab'){ if(!m.auto&&m.tab==='log'){ show('log'); scrollEnd('taskB'); } else if(m.tab==='log'){ mark('log'); markSub('task'); } }
  else if(m.type==='chat'&&m.role==='meta'){ note(m.text||''); }
  else if(m.type==='busy'){ $('stop').style.display=((m.procs||0)+(m.claude?1:0))?'':'none'; window._ob=m; drawBusy(); }
});
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>show(b.dataset.t));
function vmiSet(on){ $('vmiMenu').classList.toggle('on',on); $('vmiBtn').setAttribute('aria-expanded',on?'true':'false'); if(on){ const f=$('vmiMenu').querySelector('.vmit'); if(f) f.focus(); } }
$('vmiBtn').onclick=e=>{ e.stopPropagation(); vmiSet(!$('vmiMenu').classList.contains('on')); };
document.querySelectorAll('#vmiMenu .vmit').forEach(b=>b.onclick=e=>{ e.stopPropagation(); vmiSet(false); vscode.postMessage({type:'cmd',command:b.dataset.c}); });
/* 2026-12-13 개선안 20261212020223_SELF(사용자 지시 R508): 작업 모드 칩을 누르면 VM 설정 화면 */
(function(){ const c=$('cmode'); const go=function(){ vscode.postMessage({type:'cmd',command:'vibeManager.openSettings'}); }; c.onclick=go; c.onkeydown=function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); if(!e.repeat) go(); } }; })();
document.addEventListener('click',e=>{ if(!e.target.closest('.vmi')) vmiSet(false); });
document.addEventListener('keydown',e=>{ if(!$('vmiMenu').classList.contains('on')) return; const it=[...document.querySelectorAll('#vmiMenu .vmit')]; const i=it.indexOf(document.activeElement); if(e.key==='Escape'){ vmiSet(false); $('vmiBtn').focus(); } else if(e.key==='ArrowDown'||e.key==='ArrowUp'){ e.preventDefault(); const n=e.key==='ArrowDown'?(i+1)%it.length:(i-1+it.length)%it.length; it[n].focus(); } });
document.querySelectorAll('[data-srv][data-act]').forEach(b=>b.onclick=()=>{const c=srvCmds[b.dataset.srv]||{}; const l=b.dataset.act==='start'?c.start:c.stop; if(l) vscode.postMessage({type:'orch:quick',label:l});});
// 2026-11-25 R94: 분할 막대 끌기 = 위아래 두 칸 높이 조절(최소 48px), 두 번 누르기 = 세 칸 같은 크기
document.querySelectorAll('.lsplit').forEach(function(sp){
  sp.onpointerdown=function(e){ const i=+sp.dataset.sp; const hs=LSEC.map(id=>$(id).getBoundingClientRect().height); const y0=e.clientY, a=hs[i], b=hs[i+1], MIN=48; if(a+b<MIN*2) return;
    kitDrag(sp,e,function(ev){ const d=Math.max(MIN-a,Math.min(b-MIN,ev.clientY-y0)); lsz=hs.slice(); lsz[i]=a+d; lsz[i+1]=b-d; paintLsz(); },
    function(){ if(lsz){ try{localStorage.setItem('vmoLsz',JSON.stringify(lsz.map(n=>Math.round(n))));}catch(x){} } }); };
  sp.ondblclick=function(){ lsz=null; paintLsz(); try{localStorage.removeItem('vmoLsz');}catch(x){} };
});
paintLsz();
document.querySelectorAll('[data-latest]').forEach(b=>b.onclick=()=>scrollEnd(b.dataset.latest));
document.querySelectorAll('[data-clear]').forEach(b=>b.onclick=()=>{$(b.dataset.clear).innerHTML=''; if(b.dataset.clear==='agB') dpPut(); if(b.dataset.clear==='taskB'){ tlHidden=false; tlShow(false); }});
// 2026-11-23 R4: 로그 창(.log = belogB, felogB, taskB, agB)에서 Ctrl+A = 마지막으로 누른 그 창 글만 선택. 입력칸(agIn 등)은 브라우저 기본 동작
//   VS Code 본체가 보내는 전체 선택 명령도 같은 대상. 2026-11-26 개선안 20261126164322_SELF: webview-kit.js kitSelScope, kitSelAll
kitSelAll(kitSelScope('.log'));
// 2026-12-14 개선안 20261210045803_SELF(R408): 로그 창 4개 Ctrl+휠 글자 확대, 축소. 배율은 창마다 저장하고 맨 아래를 보던 창은 맨 아래 유지
['belogB','felogB','taskB','agB'].forEach(id=>kitZoom(vscode,'#'+id,'orchLog:'+id,{before:()=>{const s=scroller(id);return s.scrollHeight-s.scrollTop-s.clientHeight<60;},after:stick=>{if(stick){const s=scroller(id);s.scrollTop=s.scrollHeight;}}}));

$('stop').onclick=()=>vscode.postMessage({type:'stop'});
let st0=null; try{st0=vscode.getState();}catch(e){}
sideApply();
show(${JSON.stringify(opts && opts.tab ? first : '')} || (st0&&st0.tab) || 'board');
// 2026-12-02 ORBIT 모드(orch-orbit.js, 플랜 Doc/VMO_JARVIS_MODE_PLAN_20261202.md)
${require('./orch-orbit').script((() => { try { const vs = require('./vm-settings'); return { alien: vs.get('orbitAlien', false) === true, galaxy: vs.get('orbitGalaxy', 'both') }; } catch { return {}; } })())}
vscode.postMessage({type:'orch:ready'}); vscode.postMessage({type:'orch:dict'});
</script></body></html>`;
}

module.exports = { html, esc };

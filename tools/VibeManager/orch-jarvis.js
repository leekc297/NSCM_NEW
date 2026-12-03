// 2026-12-02 VMO 자비스 모드(사용자 지시 2026-12-02 17:2x, 플랜 Doc/VMO_JARVIS_MODE_PLAN_20261202.md D1~D5 권장안 승인)
//   일반 모드 화면(orchestra.js)은 그대로 두고 body.jv 클래스로 보기만 바꾼다.
//   자비스 모드: 상단 탭 줄 숨김, 객체 15개를 CSS 3D 구 위에 배치, 고른 객체만 상세 창으로 보임(기존 영역을 그대로 띄움, 복제 없음), 하단 부하 띠 34px 고정.
//   모드 = vscode.setState uiMode('jv' | ''), 처음은 일반.
//   orchestra.js 가 넣는 곳: css() = <style> 끝, button(T) = 상단 #stop 앞, markup(T) = 상단 .top 뒤, script() = 처음 show() 뒤.
//   aLoad() 끝에서 jvLoad(L) 를 부름(부하 띠 갱신).
'use strict';

// 객체 15개. tab = 그 탭 화면을 상세로 띄움, keep = 상황판 안에서 보일 영역 id(그 영역을 감싼 상자만 남김)
//   cnt = 건수 원천 id, raw = 건수 원천 글을 그대로 짧게 보임, lvl = 건수가 있을 때 색(bad, warn, acc)
const OBJS = [
  { k: 'srv', ko: '서버', en: 'Servers', keep: ['bSrv'], kind: 'srv' },
  { k: 'run', ko: '지금 실행 중', en: 'Running now', keep: ['bRun'], cnt: 'bRunN', lvl: 'acc' },
  { k: 'bj', ko: 'BATCH JOB', en: 'BATCH JOB', keep: ['bjBody'], cnt: 'bjN', raw: true, lvl: 'acc' },
  { k: 'wait', ko: '대기와 잠금', en: 'Waits and locks', keep: ['bWait'], cnt: 'bWaitN', raw: true, lvl: 'warn' },
  { k: 'flow', ko: '오늘 흐름', en: 'Today', keep: ['bFlow'], cnt: 'bFlowN', raw: true, lvl: '' },
  { k: 'vs', ko: 'Overall Review', en: 'Overall Review', keep: ['vsBody'] },
  { k: 'note', ko: '알림', en: 'Notices', keep: ['bNote', 'bNeed', 'bEng'], kind: 'note' },
  { k: 'tl', ko: '시간별 흐름', en: 'Timeline', keep: ['bTl'] },
  { k: 'inc', ko: '사건', en: 'Events', tab: 'inc', cnt: 'incN', lvl: 'bad' },
  { k: 'prop', ko: '개선안', en: 'Fixes', tab: 'prop', cnt: 'prN', lvl: 'acc' },
  { k: 'self', ko: '자가진단', en: 'Health', tab: 'self', cnt: 'scN', lvl: 'warn' },
  { k: 'hist', ko: 'History', en: 'History', tab: 'hist' },
  { k: 'agent', ko: '에이전트', en: 'Agent', tab: 'agent', cnt: 'agN', lvl: 'acc' },
  { k: 'dict', ko: '사전', en: 'Dictionary', tab: 'dict' },
  { k: 'log', ko: 'Log', en: 'Log', tab: 'log', kind: 'log' },
];

// 가운데 핵 = VM 아이콘(media/vibe.svg 와 같은 그림, 단색 currentColor). 2026-12-02 사용자 지시 'VMO 글자 대신 VM 아이콘'
const VM_ICON = '<svg viewBox="0 0 24 24" width="46" height="46" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'
  + '<path d="M4 5.2 L9.4 15.6 Q12 19.6 14.6 15.6 L20 5.2"/><circle cx="4" cy="5.2" r="1.7" fill="currentColor" stroke="none"/><circle cx="20" cy="5.2" r="1.7" fill="currentColor" stroke="none"/>'
  + '<circle cx="7.3" cy="11.2" r=".9" fill="currentColor" stroke="none"/><circle cx="16.7" cy="11.2" r=".9" fill="currentColor" stroke="none"/>'
  + '<circle cx="12" cy="18.6" r="2.4" fill="none"/><circle cx="12" cy="18.6" r=".8" fill="currentColor" stroke="none"/></svg>';
// 상세 창 배경 불투명도 기본값(%). 사용자 지시 2026-12-02: 기본은 뒤 배경이 보이게, 조절 가능
const ALPHA_DEF = 35;
// 음성 명령 낱말(공백 지운 소문자로 비교, 긴 낱말 먼저). k = 객체 키
const VOICE_WORDS = {
  tl: ['시간별흐름', '시간별', '타임라인', 'timeline'], flow: ['오늘흐름', '흐름', 'today', 'flow'], srv: ['서버', 'server'], run: ['지금실행중', '실행중', 'running'],
  bj: ['batchjob', '배치잡', '배치', 'batch'], wait: ['대기와잠금', '대기', '잠금', 'wait', 'lock'], vs: ['overallreview', '오버롤리뷰', '리뷰', 'review'], note: ['알림', 'notice', '공지'],
  inc: ['사건', '이벤트', '인시던트', 'incident', 'event'], prop: ['개선안', '픽스', 'fix', 'proposal'], self: ['자가진단', '진단', 'health'], hist: ['history', '히스토리', '이력'],
  agent: ['에이전트', 'agent'], dict: ['사전', 'dictionary'], log: ['로그', 'log'],
};

// 음성·입력 명령 해석(웹뷰와 시험이 같이 씀). 반환 = { act: 'pick'|'close'|'normal'|'load'|'brief'|'none', k }
function parseCmd(text) {
  const t = String(text || '').toLowerCase().replace(/[\s.,!?·]/g, '');
  if (!t) return { act: 'none' };
  if (/닫|close|그만/.test(t)) return { act: 'close' };
  if (/일반모드|일반화면|노멀|normal/.test(t)) return { act: 'normal' };
  let best = null;
  for (const k of Object.keys(VOICE_WORDS)) for (const w of VOICE_WORDS[k]) { const i = t.indexOf(w); if (i >= 0 && (!best || w.length > best.len)) best = { k, len: w.length }; }
  if (best) return { act: 'pick', k: best.k };
  if (/부하|cpu|메모리|memory|load/.test(t)) return { act: 'load' };
  if (/요약|브리핑|상태|briefing|status|summary/.test(t)) return { act: 'brief' };
  return { act: 'none' };
}

function css() {
  return `
/* 2026-12-02 자비스 모드(orch-jarvis.js) */
#jvStage,#jvBand,#jvHd{display:none}
body.jv .top .tabs,body.jv .top .isep,body.jv .top .vmi,body.jv .top #cbusy,body.jv .top #cai,body.jv .top #cmode{display:none!important}
body.jv .pane{display:none!important}
body.jv #jvStage{display:block;flex:1;min-height:0;position:relative;overflow:hidden;touch-action:none;cursor:grab;user-select:none}
body.jv #jvStage.drag{cursor:grabbing}
#jvLines{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#jvLines line{stroke:color-mix(in srgb,var(--acc,#3794ff) 55%,transparent);stroke-width:1}
.jv-core{position:absolute;width:92px;height:92px;margin:-46px 0 0 -46px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:15px;letter-spacing:2px;
  background:radial-gradient(circle at 50% 40%,color-mix(in srgb,var(--acc,#3794ff) 45%,transparent),color-mix(in srgb,var(--acc,#3794ff) 8%,transparent) 68%,transparent 72%);
  box-shadow:0 0 0 1px color-mix(in srgb,var(--acc,#3794ff) 50%,transparent),0 0 36px color-mix(in srgb,var(--acc,#3794ff) 35%,transparent);pointer-events:none;z-index:100;color:var(--acc,#3794ff)}
.jv-core svg{filter:drop-shadow(0 0 6px color-mix(in srgb,var(--acc,#3794ff) 70%,transparent))}
.jv-core::before,.jv-core::after{content:"";position:absolute;inset:-14px;border-radius:50%;border:1px solid color-mix(in srgb,var(--acc,#3794ff) 40%,transparent);animation:jvPulse 3.2s ease-out infinite}
.jv-core::after{inset:-28px;animation-delay:1.6s}
body.vmo-off .jv-core{filter:grayscale(1);opacity:.55}
@keyframes jvPulse{0%{transform:scale(.85);opacity:.9}100%{transform:scale(1.25);opacity:0}}
.jv-n{position:absolute;left:0;top:0;display:flex;align-items:center;gap:6px;padding:5px 11px 5px 8px;border-radius:999px;white-space:nowrap;cursor:pointer;font:inherit;font-size:12px;color:var(--vscode-foreground);
  border:1px solid var(--gxb,rgba(128,128,128,.35));background:linear-gradient(155deg,var(--gx1,rgba(128,128,128,.12)),var(--gx0,rgba(128,128,128,.05)) 60%);
  -webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);will-change:transform,opacity;transform-origin:50% 50%}
.jv-n:hover{border-color:var(--acc,#3794ff)}
.jv-n:focus-visible{outline:2px solid var(--vscode-focusBorder,var(--acc,#3794ff));outline-offset:2px}
.jv-n.sel{border-color:var(--acc,#3794ff);box-shadow:0 0 0 1px var(--acc,#3794ff),0 0 18px color-mix(in srgb,var(--acc,#3794ff) 45%,transparent)}
.jv-d{width:8px;height:8px;border-radius:50%;flex:none;background:color-mix(in srgb,var(--vscode-foreground) 35%,transparent)}
.jv-n[data-l=ok] .jv-d{background:var(--ok,#3fb950)}.jv-n[data-l=acc] .jv-d{background:var(--acc,#3794ff)}
.jv-n[data-l=warn] .jv-d{background:var(--warn,#d29922)}.jv-n[data-l=bad] .jv-d{background:var(--bad,#f85149)}
.jv-n[data-l=bad]{border-color:color-mix(in srgb,var(--bad,#f85149) 60%,transparent)}
/* 2026-12-03 사용자 지시: VM 기능 메뉴(VMO 제외 7개) = 두 번째 회전 객체 그룹(기울어진 궤도). 첫 누름 = 고름, 3초 안에 다시 누름 = 실행 */
#jvOrbit{fill:none;stroke:color-mix(in srgb,var(--acc2,#a371f7) 45%,transparent);stroke-width:1;stroke-dasharray:3 5}
.jv-m{position:absolute;left:0;top:0;display:flex;align-items:center;gap:6px;padding:5px 10px 5px 7px;border-radius:9px;white-space:nowrap;cursor:pointer;font:inherit;font-size:11.5px;color:var(--vscode-foreground);
  border:1px solid color-mix(in srgb,var(--acc2,#a371f7) 45%,transparent);background:linear-gradient(155deg,color-mix(in srgb,var(--acc2,#a371f7) 16%,transparent),var(--gx0,rgba(128,128,128,.05)) 60%);
  -webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);will-change:transform,opacity;transform-origin:50% 50%}
.jv-m svg{flex:none;color:var(--acc2,#a371f7)}
.jv-m:hover{border-color:var(--acc2,#a371f7)}
.jv-m:focus-visible{outline:2px solid var(--vscode-focusBorder,var(--acc2,#a371f7));outline-offset:2px}
/* 2026-12-03 사용자 지시: VM 기능 = 왼쪽 은하 옆 두 번째 은하(자기 핵, 자기 회전). 고르기 쉽게 마우스를 올린 단추는 맨 앞·또렷하게, 그 은하 회전 멈춤 */
.jv-core2{width:64px;height:64px;margin:-32px 0 0 -32px;--acc:var(--acc2,#a371f7)}
.jv-core2 svg{width:32px;height:32px}
.jv-core2 span{position:absolute;top:100%;margin-top:30px;font-size:10.5px;font-weight:600;letter-spacing:.5px;white-space:nowrap;color:var(--acc2,#a371f7)}
#jvLines line.g2{stroke:color-mix(in srgb,var(--acc2,#a371f7) 55%,transparent)}
.jv-n:hover,.jv-m:hover,.jv-m.arm{opacity:1!important;z-index:400!important}
.jv-m{font-size:12px;padding:6px 11px 6px 8px}
.jv-m .jv-mh{display:none;font-size:10px;color:var(--warn,#d29922)}
.jv-m.arm{border-color:var(--warn,#d29922);box-shadow:0 0 0 1px var(--warn,#d29922),0 0 16px color-mix(in srgb,var(--warn,#d29922) 40%,transparent)}
.jv-m.arm .jv-mh{display:inline}
.jv-c{font-variant-numeric:tabular-nums;color:var(--mut,var(--vscode-descriptionForeground))}
.jv-c:empty{display:none}
.jv-hint{position:absolute;left:50%;transform:translateX(-50%);white-space:nowrap;bottom:8px;color:var(--mut,var(--vscode-descriptionForeground));font-size:11px;pointer-events:none}
body.jv.jvopen .jv-hint{display:none}
body.jv.jvopen #jvHd{display:flex;position:fixed;right:12px;width:var(--jvW);top:var(--jvTop);height:34px;box-sizing:border-box;align-items:center;gap:8px;padding:0 6px 0 12px;z-index:60;
  border:1px solid var(--gxb,rgba(128,128,128,.35));border-radius:14px;background:var(--jvBg,var(--vscode-editor-background,#808080));-webkit-backdrop-filter:blur(var(--jvBlur,2px));backdrop-filter:blur(var(--jvBlur,2px))}
#jvHd b{font-size:13px}#jvHd .sp{flex:1}
#jvHd label{display:flex;align-items:center;gap:6px;color:var(--mut,var(--vscode-descriptionForeground));font-size:11px}#jvHd input[type=range]{width:96px;accent-color:var(--acc,#3794ff)}#jvAv{min-width:30px;text-align:right;font-variant-numeric:tabular-nums}
/* 2026-12-02 사용자 지시: Jarvis/Normal 단추 = 다른 칩과 같은 크기의 둥근 단추, 글자 작게 */
.top button.jvBtn{font-family:inherit;font-size:10px;font-weight:600;letter-spacing:.3px;color:inherit;cursor:pointer;line-height:15px}
.top button.jvBtn:hover{border-color:var(--acc,#3794ff)}.top button.jvBtn:focus-visible{outline:2px solid var(--vscode-focusBorder,var(--acc,#3794ff));outline-offset:1px}
body.jv .top button.jvBtn{background:color-mix(in srgb,var(--acc,#3794ff) 18%,transparent);border-color:color-mix(in srgb,var(--acc,#3794ff) 45%,transparent)}
/* 2026-12-02 사용자 지시: 자비스 모드에서 지금 실행 중 = 왼쪽 위, BATCH JOB = 왼쪽 아래(세로 줄임) 상시 투명 칸 */
.jvdock{display:none}
body.jv .jvdock:has(>section):not(.off){display:block;position:fixed;left:12px;z-index:55;width:min(440px,36vw);box-sizing:border-box;overflow:auto;border-radius:12px;
  border:1px solid var(--gxb,rgba(128,128,128,.35));background:var(--jvBg,var(--vscode-editor-background,#808080));-webkit-backdrop-filter:blur(var(--jvBlur,2px));backdrop-filter:blur(var(--jvBlur,2px))}
body.jv #jvDockRun{top:var(--jvTop);max-height:38vh;transform-origin:0 0}
body.jv #jvDockBj{bottom:36px;max-height:30vh;font-size:11px;transform-origin:0 100%}
/* 2026-12-02 사용자 지시: 칸 안 스크롤은 칸 하나만(안쪽 목록 높이 제한 풂), 오른쪽 위 닫기 단추 */
.jvdock #bRun,.jvdock .bj-tw{max-height:none!important;overflow:visible!important}
/* 2026-12-02 사용자 지시: 지금 실행 중 = 스크롤 막대 없이 다 보임, BATCH JOB = 막대 없이 자동 스크롤.
   두 칸 = 흐린 유리 음영(뒤 색과 윤곽이 또렷이 보이지 않게 강한 흐림, 테두리는 옅은 빛만) */
body.jv #jvDockRun{overflow:hidden!important}
/* 2026-12-02 사용자 지시: 글자, 선, 상자가 또렷해 투명 느낌이 안 남 → 내용 불투명도 45%, 안쪽 상자 배경과 그림자 없앰, 선은 옅게. 마우스를 올리면 읽을 수 있게 90% */
body.jv .jvdock>section{opacity:.45;transition:opacity .25s}body.jv .jvdock:hover>section{opacity:.9}
body.jv .jvdock .jvdx{opacity:.5}body.jv .jvdock:hover .jvdx{opacity:1}
body.jv .jvdock section :is(table,thead,tbody,tr,th,td,details,summary,button,select,textarea,.nr,.vs-p,.vs-pi,.bj-par,.el){background-color:transparent!important;box-shadow:none!important}
body.jv .jvdock section, body.jv .jvdock section *{border-color:color-mix(in srgb,var(--vscode-editor-foreground,#808080) 8%,transparent)!important;text-shadow:none!important}
body.jv #jvDockBj{scrollbar-width:none}body.jv #jvDockBj::-webkit-scrollbar{display:none}
body.jv .jvdock{border-color:color-mix(in srgb,var(--vscode-editor-foreground,#808080) 5%,transparent)!important;
  background:linear-gradient(160deg,color-mix(in srgb,var(--vscode-editor-foreground,#808080) 7%,transparent),color-mix(in srgb,var(--vscode-editor-foreground,#808080) 2%,transparent) 55%,color-mix(in srgb,var(--vscode-editor-background,#808080) 25%,transparent))!important;
  -webkit-backdrop-filter:blur(16px) saturate(120%)!important;backdrop-filter:blur(16px) saturate(120%)!important;
  box-shadow:inset 0 1px 0 color-mix(in srgb,var(--vscode-editor-foreground,#808080) 10%,transparent),0 10px 30px rgba(0,0,0,.08)}
.jvdx{display:none}body.jv .jvdock .jvdx{display:inline-flex;position:sticky;top:4px;float:right;margin:4px 4px 0 0;z-index:2;padding:2px;border-radius:6px;background:color-mix(in srgb,var(--vscode-editor-background,#808080) 60%,transparent)}
.jvsh .jvsp{font-size:10px;padding:1px 6px}
.jvdock>.panel{background:transparent!important;box-shadow:none!important;border:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;padding:8px 10px}
.jvdock>.panel>h2{font-size:12px;margin:0 0 4px}
#jvDockBj .pbody{max-height:none!important;overflow:visible!important}
/* 2026-12-03 사용자 지시: 자동 스크롤로 BATCH JOB 이름이 위로 밀려 안 보임 → 이름 줄(.bj-top)을 칸 위에 고정 */
body.jv #jvDockBj .bj-top{position:sticky;top:0;z-index:1;margin:0 -10px 6px;padding:4px 26px 4px 10px;background:color-mix(in srgb,var(--vscode-editor-background,#808080) 85%,transparent)!important;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
body.jv #jvDockBj .bj-top .bj-pct{color:var(--acc,#3794ff)}
#jvMic{display:none}body.jv #jvMic{display:inline-flex}#jvMic.on{color:var(--bad,#f85149);box-shadow:0 0 0 1px var(--bad,#f85149)}#jvMic.on svg{animation:jvMicP 1.1s ease-in-out infinite}
@keyframes jvMicP{50%{opacity:.35}}
#jvVoice{display:none}body.jv #jvVoice.on{display:flex;position:fixed;left:50%;transform:translateX(-50%);bottom:46px;z-index:65;align-items:center;gap:8px;max-width:min(560px,calc(100vw - 24px));padding:6px 8px 6px 12px;border-radius:12px;border:1px solid var(--gxb,rgba(128,128,128,.35));background:color-mix(in srgb,var(--vscode-editor-background,#808080) 70%,transparent);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
#jvVoiceT{flex:1;min-width:0;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#jvVoiceT.bad{color:var(--warn,#d29922)}
#jvCmd{width:170px;background:var(--vscode-input-background,transparent);color:inherit;border:1px solid var(--vscode-input-border,rgba(128,128,128,.4));border-radius:6px;padding:3px 6px;font:inherit}
body.jv .pane.jvslot,body.jv .jvbs{position:fixed;right:12px;width:var(--jvW);z-index:60;box-sizing:border-box;overflow:auto;
  border:1px solid var(--gxb,rgba(128,128,128,.35));border-top:none;border-radius:0 0 12px 12px;background:var(--jvBg,var(--vscode-editor-background,#808080));-webkit-backdrop-filter:blur(var(--jvBlur,2px));backdrop-filter:blur(var(--jvBlur,2px));box-shadow:0 14px 36px -18px rgba(0,0,0,.55)}
body.jv .pane.jvslot{display:flex!important;flex-direction:column}
body.jv .jvbs{display:flex;flex-direction:column;gap:8px;padding:8px}
.jvbs,.jvsh{display:none}
body.jv .jvsh{display:flex;position:fixed;right:12px;width:var(--jvW);height:26px;box-sizing:border-box;align-items:center;gap:6px;padding:0 4px 0 10px;z-index:61;font-size:12px;
  border:1px solid var(--gxb,rgba(128,128,128,.35));border-bottom:none;border-radius:12px 12px 0 0;background:var(--jvBg,var(--vscode-editor-background,#808080));-webkit-backdrop-filter:blur(var(--jvBlur,2px));backdrop-filter:blur(var(--jvBlur,2px))}
.jvsh .sp{flex:1}.jvsh .ib{padding:2px}
.jvsh[data-l=ok] .jv-d{background:var(--ok,#3fb950)}.jvsh[data-l=acc] .jv-d{background:var(--acc,#3794ff)}.jvsh[data-l=warn] .jv-d{background:var(--warn,#d29922)}.jvsh[data-l=bad] .jv-d{background:var(--bad,#f85149)}
body.jv #jvBand{display:flex;flex:none;height:34px;box-sizing:border-box;align-items:center;gap:14px;padding:0 12px;overflow:hidden;white-space:nowrap;
  border-top:1px solid var(--gxb,rgba(128,128,128,.35));background:linear-gradient(155deg,var(--gx1,rgba(128,128,128,.1)),var(--gx0,rgba(128,128,128,.04)) 60%);position:relative;z-index:70}
.jvb{display:flex;align-items:center;gap:6px;flex:none}
body.jv #jvBand{overflow-x:auto;scrollbar-width:none}body.jv #jvBand::-webkit-scrollbar{display:none}
.jvb s{text-decoration:none;color:var(--mut,var(--vscode-descriptionForeground));font-size:11px}
.jvb b{font-variant-numeric:tabular-nums;font-size:12px}
.jvb i{display:block;width:54px;height:5px;border-radius:3px;background:var(--g2,rgba(128,128,128,.2));overflow:hidden}
.jvb i u{display:block;height:100%;background:var(--ok,#3fb950)}
.jvb[data-c=warn] i u{background:var(--warn,#d29922)}.jvb[data-c=bad] i u{background:var(--bad,#f85149)}.jvb[data-c=na] b{color:var(--mut,var(--vscode-descriptionForeground))}
.jvb[data-c=warn] b{color:var(--warn,#d29922)}.jvb[data-c=bad] b{color:var(--bad,#f85149)}
#jvBand .sp{flex:1}
/* 2026-12-02 사용자 지시: 부하 띠 = 상단 VMO 글자와 Normal 단추 사이, 투명(뒤 배경 보임) */
body.jv .top #jvBand{flex:1 1 auto;min-width:0;height:24px;padding:0 6px;gap:12px;border:none;background:transparent;z-index:auto}
body.jv .top #jvBand .sp{flex:0 0 4px}
/* 2026-12-02 사용자 지시: 부하 항목은 상단 오른쪽(Normal 단추 왼쪽)에 붙임. 넘치면 앞쪽부터 가로 스크롤 */
body.jv .top #jvBand>.jvb:first-child{margin-left:auto}
body.jv .top>.sp{display:none}
@media (max-width:760px){body.jv.jvopen{--jvW:calc(100vw - 24px)!important}.jvb i{display:none}}
@media (prefers-reduced-motion:reduce){.jv-core::before,.jv-core::after,#jvMic.on svg{animation:none}}
`;
}

function button(T) {
  return `<button class="chip jvBtn" id="jvBtn" title="${T('자비스 모드로 보기. 객체를 골라야 상세가 보이고 부하는 아래 띠에 계속 보임', 'Switch to Jarvis view')}" aria-label="${T('자비스 모드', 'Jarvis view')}" aria-pressed="false"><span id="jvBtnL">Jarvis</span></button><button class="ib" id="jvMic" title="${T('음성 명령. 누른 뒤 말함. 예: 사건 보여줘, 부하 알려줘, 요약, 닫아, 일반 모드', 'Voice command')}" aria-label="${T('음성 명령', 'Voice command')}" aria-pressed="false"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg></button>`;
}

function markup(T) {
  return `<div id="jvStage" aria-label="${T('자비스 모드 객체', 'Jarvis objects')}"><svg id="jvLines" aria-hidden="true"></svg><svg id="jvOrbitS" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none"><path id="jvOrbit"/></svg><div class="jv-core" id="jvCore" aria-hidden="true">${VM_ICON}</div><div class="jv-core jv-core2" id="jvCore2" aria-hidden="true">${VM_ICON}<span>VM actions</span></div><div id="jvSky" role="group"></div><div id="jvRing" role="group" aria-label="${T('VM 기능', 'VM actions')}"></div><div class="jv-hint">${T('끌면 그 은하만 회전, 휠로 거리 조절, 마우스를 올리면 회전 멈춤 · 왼쪽 은하 = 누르면 오른쪽에 칸 추가(여러 개), 다시 누르면 빼기, Esc 로 칸 닫기 · 오른쪽 은하 = VM 기능(누른 뒤 다시 누르면 실행)', 'Drag rotates that galaxy, wheel to zoom, hover stops rotation · left galaxy = click to add a panel, click again to remove, Esc closes all · right galaxy = VM actions (click twice to run)')}</div></div>
<div id="jvHd" role="heading" aria-level="2"><b id="jvHdT"></b><span class="sp"></span><label title="${T('상세 창 배경 불투명도. 낮을수록 뒤 객체가 보임', 'Panel background opacity')}">${T('불투명도', 'Opacity')}<input type="range" id="jvA" min="0" max="100" step="5" aria-label="${T('상세 창 불투명도', 'Panel opacity')}"><span id="jvAv"></span></label><button class="ib" id="jvX" title="${T('모두 닫기(Esc)', 'Close all (Esc)')}" aria-label="${T('모두 닫기', 'Close all')}"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
<div class="jvdock" id="jvDockRun" aria-label="${T('지금 실행 중', 'Running now')}"><button class="ib jvdx" data-k="run" title="${T('왼쪽 칸 닫기(가운데 객체에서 다시 열 수 있음)', 'Hide (open again from the sphere)')}" aria-label="${T('지금 실행 중 칸 닫기', 'Hide Running now')}"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="jvdock" id="jvDockBj" aria-label="BATCH JOB"><button class="ib jvdx" data-k="bj" title="${T('왼쪽 칸 닫기(가운데 객체에서 다시 열 수 있음)', 'Hide (open again from the sphere)')}" aria-label="${T('BATCH JOB 칸 닫기', 'Hide BATCH JOB')}"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
<div id="jvBand" role="status" aria-label="${T('부하', 'Load')}"></div>
<div id="jvVoice" role="status" aria-live="polite"><span id="jvVoiceT"></span><input id="jvCmd" placeholder="${T('명령 입력 후 Enter', 'Type a command, Enter')}" aria-label="${T('명령 입력', 'Command')}"><button class="ib" id="jvVoiceX" title="${T('닫기', 'Close')}" aria-label="${T('닫기', 'Close')}"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>`;
}

// 웹뷰 안에서 도는 코드. orchestra.js 스크립트의 $, KO, vscode, show, cur, st00, aiWk, esc 를 씀
/* global JV_OBJS, JV_ALPHA, jvParse, $, KO, vscode, show, cur, st00, aiWk, esc */
function client() {
  const O = JV_OBJS;
  const stage = $('jvStage'), sky = $('jvSky'), lines = $('jvLines'), core = $('jvCore'), band = $('jvBand');
  const reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  let on = false, rotY = 0.5, rotX = -0.2, tgY = null, tgX = null, dist = 1, drag = null, raf = 0, lastT = 0, idleAt = 0, refT = 0;
  // 구 위 고른 배치(피보나치 구)
  const N = O.length;
  const P = O.map(function (o, i) { const y = 1 - (i + 0.5) * 2 / N; const r = Math.sqrt(1 - y * y); const th = i * 2.399963229728653; return { x: Math.cos(th) * r, y: y, z: Math.sin(th) * r }; });
  // 2026-12-03 사용자 지시: 객체 이름 = 영문(두 은하 단추, 칸 머리). 마우스 올림 설명(title)과 음성 답은 화면 언어 그대로
  sky.innerHTML = O.map(function (o, i) { return '<button class="jv-n" data-i="' + i + '" data-k="' + o.k + '" data-l=""><i class="jv-d"></i><b>' + esc(o.en) + '</b><span class="jv-c"></span></button>'; }).join('');
  const nodes = Array.prototype.slice.call(sky.querySelectorAll('.jv-n'));
  lines.innerHTML = O.map(function () { return '<line/>'; }).join('');
  const lns = Array.prototype.slice.call(lines.querySelectorAll('line'));
  // 2026-12-03 사용자 지시: VM 기능 메뉴 중 VMO(현재 창)를 뺀 7개 = 두 번째 회전 객체 그룹. 원천 = 상단 #vmiMenu 단추(같은 명령, 같은 아이콘, 같은 이름)
  //   돌고 있는 단추를 잘못 누르지 않게 첫 누름 = 고름(3초), 고른 단추를 다시 누름 = 메뉴와 같은 명령 실행. 마우스를 올리면 궤도 회전 멈춤
  // 2026-12-03 사용자 지시 변경: 같은 핵 둘레 궤도 → 왼쪽 은하 옆 두 번째 은하(자기 핵 #jvCore2, 자기 구 배치, 자기 회전 rotY2·rotX2).
  //   끌기는 누른 자리에 가까운 은하만 돌림. 휠 거리는 두 은하 같이. 점선 #jvOrbit = 두 번째 은하 적도 원반
  const ring = $('jvRing'), orbit = $('jvOrbit'), core2 = $('jvCore2'), G2_TILT = 0.38;
  let rotY2 = -0.4, rotX2 = -0.25, skyHold = false, cA = { x: 0, y: 0, r: 1 }, cB = { x: 0, y: 0, r: 1 };
  const M = Array.prototype.slice.call(document.querySelectorAll('#vmiMenu .vmit')).filter(function (b) { return b.dataset.c && b.dataset.c !== 'vibeManager.openOrchestra'; })
    .map(function (b) { const sv = b.querySelector('svg'), sp = b.querySelector('span'); return { c: b.dataset.c, svg: sv ? sv.outerHTML : '', t: b.dataset.en || (sp ? sp.textContent : b.dataset.c) }; });
  const MN = M.length; let ringA = 0, ringHold = false, armed = -1, armT = 0;
  ring.innerHTML = M.map(function (m, j) { return '<button class="jv-m" data-j="' + j + '" aria-pressed="false" title="' + esc(m.t) + (KO ? ' · 누른 뒤 3초 안에 다시 누르면 실행' : ' · click, then click again within 3s to run') + '">' + m.svg + '<b>' + esc(m.t) + '</b><span class="jv-mh">' + (KO ? '다시 누르면 실행' : 'click again to run') + '</span></button>'; }).join('');
  const mNodes = Array.prototype.slice.call(ring.querySelectorAll('.jv-m'));
  function ringPaint() { mNodes.forEach(function (n, j) { n.classList.toggle('arm', j === armed); n.setAttribute('aria-pressed', j === armed ? 'true' : 'false'); }); }
  // 두 번째 은하 배치 = 피보나치 구(MN 개). 핵과 잇는 선은 #jvLines 에 class g2 로 덧붙임
  const P2 = M.map(function (m, j) { const y = 1 - (j + 0.5) * 2 / MN; const r = Math.sqrt(1 - y * y); const th = j * 2.399963229728653; return { x: Math.cos(th) * r, y: y * 0.8, z: Math.sin(th) * r }; });
  lines.insertAdjacentHTML('beforeend', M.map(function () { return '<line class="g2"/>'; }).join(''));
  const lns2 = Array.prototype.slice.call(lines.querySelectorAll('line.g2'));

  // pan = 거리 1 기준 자리 → 화면 자리 이동값. null = 가운데 기준(창 크기, 칸 열림이 바뀌어도 가운데로 따라감)
  let pan = null, dockRes = 0, galLeft = 0;
  function panXY(w, h) { return pan || { x: w * (1 - dist) / 2, y: h * (1 - dist) / 2 }; }
  // 마우스 자리(cx, cy = 화면 좌표)가 확대 전후 같은 자리에 머물게 pan 을 옮김. 거리 1 로 돌아오면 가운데 기준으로 되돌림
  function zoomAt(nd, mx, my) {
    const r = stage.getBoundingClientRect(), w = stage.clientWidth, h = stage.clientHeight; const p0 = panXY(w, h); const k = nd / dist; const px = mx - r.left, py = my - r.top;
    dist = nd; pan = Math.abs(nd - 1) < 0.035 ? null : { x: px - (px - p0.x) * k, y: py - (py - p0.y) * k };
  }
  function panelW() { return Math.min(1100, Math.round(window.innerWidth * 0.62)); }
  function layout() {
    const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
    const open = document.body.classList.contains('jvopen') && window.innerWidth > 760;
    // 2026-12-03 두 은하: 쓸 수 있는 폭(Wa)의 왼쪽 = 상황 객체 은하, 그 오른쪽 = VM 기능 은하(반지름 0.7배)
    const Wa = Math.max(240, open ? w - panelW() - 24 : w);
    // 옆으로 놓기: 왼쪽 글자 여백 110 + 첫 은하 지름 + 간격(R 1.25배 + R2 1.35배) + 두 번째 은하 반지름 + 오른쪽 글자 여백 150 = 260 + 3.9R 이 폭 안에 들게 R 을 정하고 남는 폭은 양쪽에 나눔
    //   폭 700 미만이면 위아래로 놓음(첫 은하 위, 두 번째 은하 아래)
    //   2026-12-03 사용자 지시: 왼쪽 고정 칸(지금 실행 중, BATCH JOB) 자리(dockRes)는 비우고 그 오른쪽에 놓음
    //   2026-12-03 사용자 지시: 휠 확대·축소 = 마우스 자리 기준. 여기서는 거리 1 기준 자리를 정하고, 화면 자리 = pan + 기준 자리 × dist(zoomAt 이 pan 을 정함)
    const L0 = Math.min(dockRes, Math.max(0, Wa - 480)), Wb = Wa - L0;
    let R, R2, cx, cx2, cy = h / 2, cyB = cy;
    if (Wb >= 700) { R = Math.min((Wb - 260) / 3.9, h * 0.38); R2 = R * 0.7; const pad = Math.max(0, (Wb - 260 - 3.9 * R) / 2); cx = L0 + 110 + R + pad; cx2 = cx + R * 1.25 + R2 * 1.35; }
    else { R = Math.min(Wb * 0.34, h * 0.24); R2 = R * 0.7; cx = cx2 = L0 + Wb / 2; cy = h * 0.06 + R * 1.15; cyB = Math.min(h - R2 * 1.3 - 40, cy + R * 1.3 + R2 * 1.5); }
    { const pz = panXY(w, h); cx = pz.x + cx * dist; cx2 = pz.x + cx2 * dist; cy = pz.y + cy * dist; cyB = pz.y + cyB * dist; R *= dist; R2 *= dist; }
    cA = { x: cx, y: cy, r: R }; cB = { x: cx2, y: cyB, r: R2 }; const gl = Math.min(cx - R * 1.35, cx2 - R2 * 1.45) - 60; if (Math.abs(gl - galLeft) > 4) { galLeft = gl; try { dockLater(); } catch (x) { } }
    const sy = Math.sin(rotY), cyy = Math.cos(rotY), sx = Math.sin(rotX), cxx = Math.cos(rotX);
    core.style.left = cx + 'px'; core.style.top = cy + 'px';
    for (let i = 0; i < N; i++) {
      const p = P[i]; const x1 = p.x * cyy - p.z * sy; const z1 = p.x * sy + p.z * cyy; const y2 = p.y * cxx - z1 * sx; const z2 = p.y * sx + z1 * cxx;
      const f = 1 / (1 - z2 * 0.28); const X = cx + x1 * R * f, Y = cy + y2 * R * f; const k = (z2 + 1) / 2;
      const n = nodes[i]; const on1 = sels.indexOf(i) >= 0; const s = (0.72 + 0.38 * k) * (on1 ? 1.12 : 1);
      n.style.transform = 'translate3d(' + X.toFixed(1) + 'px,' + Y.toFixed(1) + 'px,0) translate(-50%,-50%) scale(' + s.toFixed(3) + ')';
      n.style.opacity = (on1 ? 1 : 0.32 + 0.68 * k).toFixed(2); n.style.zIndex = String(Math.round(110 + z2 * 100));
      const l = lns[i]; l.setAttribute('x1', cx.toFixed(1)); l.setAttribute('y1', cy.toFixed(1)); l.setAttribute('x2', X.toFixed(1)); l.setAttribute('y2', Y.toFixed(1)); l.style.opacity = (0.08 + 0.5 * k * k).toFixed(2);
    }
    // 두 번째 은하(VM 기능): 자기 핵(cx2), 자기 회전(rotY2 + ringA, rotX2)
    core2.style.left = cx2 + 'px'; core2.style.top = cyB + 'px';
    const sy2 = Math.sin(rotY2 + ringA), cy2 = Math.cos(rotY2 + ringA), sx2 = Math.sin(rotX2), cx2c = Math.cos(rotX2);
    const pj = function (p, r) { const x1 = p.x * cy2 - p.z * sy2; const z1 = p.x * sy2 + p.z * cy2; const y2 = p.y * cx2c - z1 * sx2; const z2 = p.y * sx2 + z1 * cx2c; const f = 1 / (1 - z2 * 0.22); return { X: cx2 + x1 * r * f, Y: cyB + y2 * r * f, z: z2 }; };
    let d = ''; for (let a = 0; a <= 48; a++) { const t0 = a / 48 * Math.PI * 2; const q = pj({ x: Math.cos(t0), y: Math.sin(t0) * Math.sin(G2_TILT), z: Math.sin(t0) * Math.cos(G2_TILT) }, R2 * 1.28); d += (a ? 'L' : 'M') + q.X.toFixed(1) + ' ' + q.Y.toFixed(1); } orbit.setAttribute('d', d);
    for (let j = 0; j < MN; j++) {
      const q = pj(P2[j], R2); const k = (q.z + 1) / 2; const n = mNodes[j]; const s = (0.8 + 0.3 * k) * (j === armed ? 1.12 : 1);
      n.style.transform = 'translate3d(' + q.X.toFixed(1) + 'px,' + q.Y.toFixed(1) + 'px,0) translate(-50%,-50%) scale(' + s.toFixed(3) + ')';
      n.style.opacity = (j === armed ? 1 : 0.45 + 0.55 * k).toFixed(2); n.style.zIndex = String(Math.round(110 + q.z * 100));
      const l = lns2[j]; l.setAttribute('x1', cx2.toFixed(1)); l.setAttribute('y1', cyB.toFixed(1)); l.setAttribute('x2', q.X.toFixed(1)); l.setAttribute('y2', q.Y.toFixed(1)); l.style.opacity = (0.08 + 0.5 * k * k).toFixed(2);
    }
  }
  function angDiff(a, b) { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; }
  function tick(t) {
    raf = 0; if (!on || document.visibilityState === 'hidden') return;
    const dt = lastT ? Math.min(64, t - lastT) : 16; lastT = t; let more = false;
    if (tgY != null) {
      const dy = angDiff(rotY, tgY), dx = tgX - rotX; const a = reduce ? 1 : Math.min(1, dt / 160);
      rotY += dy * a; rotX += dx * a; if (Math.abs(dy) < 0.002 && Math.abs(dx) < 0.002) { rotY = tgY; rotX = tgX; tgY = tgX = null; } else more = true;
    } else if (!drag && !sels.length && !reduce) { if (t > idleAt && !skyHold) rotY += dt * 0.00012; more = true; } // 2026-12-02 수정: 선택 해제 뒤 대기(idleAt) 중에도 루프를 이어야 회전이 다시 시작됨
    if (MN && !ringHold && armed < 0 && !drag && !sels.length && !reduce && t > idleAt) { ringA -= dt * 0.00016; more = true; } // 두 번째 은하 = 첫 은하와 반대 방향
    layout(); if (more || drag) loop();
  }
  function loop() { if (!raf && on) raf = requestAnimationFrame(tick); }
  function wake() { lastT = 0; loop(); }

  // 고른 객체를 앞쪽 가운데로 돌림
  // 앞쪽에 오되 가운데 VM 아이콘을 가리지 않게 아이콘 아래(화면 y 0.42)에 둠
  function face(i) { const p = P[i]; tgY = Math.atan2(p.x, p.z); const z1 = Math.sqrt(p.x * p.x + p.z * p.z); tgX = Math.atan2(p.y, z1) - Math.asin(0.42); wake(); }
  function setW() { document.body.style.setProperty('--jvW', panelW() + 'px'); const top = document.querySelector('.top'); document.body.style.setProperty('--jvTop', ((top ? top.getBoundingClientRect().bottom : 40) + 8) + 'px'); }

  // 2026-12-02 사용자 지시: 오른쪽 상세를 위아래로 나눠 여러 객체를 함께 봄.
  //   sels = 고른 순서(위부터). 칸 = 머리(.jvsh, 이름·건수·닫기) + 내용. 탭 객체 = 그 탭 화면(.pane)을 칸 자리에 고정,
  //   상황판 객체 = 그 영역 상자를 칸 상자(.jvbs)로 옮겨 보이고 뺄 때 원래 자리(주석 표지)로 되돌림. id 와 단추 동작은 그대로
  let sels = [], syncing = false; const slots = {}; // i → { hd, body, moved:[{el, mark}] }
  const SLOT_HD = 26, SLOT_GAP = 6, SLOT_MIN = 140, JV_BOT = 36; // JV_BOT = 아래 힌트 줄 높이
  function maxSel() { const top = parseFloat(getComputedStyle(document.body).getPropertyValue('--jvTop')) || 48; return Math.max(1, Math.min(4, Math.floor((window.innerHeight - top - 34 - JV_BOT + SLOT_GAP) / (SLOT_MIN + SLOT_GAP)))); }
  function isSel(i) { return sels.indexOf(i) >= 0; }
  function mkSlot(i) {
    const o = O[i]; const hd = document.createElement('div'); hd.className = 'jvsh'; hd.dataset.i = String(i);
    hd.innerHTML = '<i class="jv-d"></i><b>' + esc(o.en) + '</b><span class="jv-c"></span><span class="sp"></span><button class="ib jvsx" title="' + (KO ? '이 칸 닫기' : 'Close this') + '" aria-label="' + (KO ? '이 칸 닫기' : 'Close this') + '"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
    hd.querySelector('.jvsx').onclick = function () { drop(i); };
    if (dockOff.indexOf(o.k) >= 0) { const pb = document.createElement('button'); pb.className = 'sec jvsp'; pb.textContent = KO ? '왼쪽 고정' : 'Pin left'; pb.title = KO ? '왼쪽 고정 칸으로 다시 보이기' : 'Show in the left dock again';
      pb.onclick = function () { dockOn(o.k); drop(i); }; hd.insertBefore(pb, hd.querySelector('.jvsx')); }
    document.body.appendChild(hd);
    const s = { hd: hd, body: null, moved: [] };
    if (o.tab) { s.body = $(o.tab); if (s.body) s.body.classList.add('jvslot'); }
    else {
      const box = document.createElement('div'); box.className = 'jvbs adash'; document.body.appendChild(box); s.body = box;
      const seen = new Set();
      (o.keep || []).forEach(function (id) { const e = $(id); const b = e && e.closest('.needtop, .a-top, section, .a-tlbox'); if (!b || seen.has(b)) return; seen.add(b);
        const mark = document.createComment('jv:' + o.k); b.parentNode.insertBefore(mark, b); box.appendChild(b); s.moved.push({ el: b, mark: mark }); });
    }
    slots[i] = s;
  }
  function rmSlot(i) {
    const s = slots[i]; if (!s) return; delete slots[i];
    if (s.hd && s.hd.parentNode) s.hd.parentNode.removeChild(s.hd);
    s.moved.forEach(function (m) { if (m.mark.parentNode) { m.mark.parentNode.insertBefore(m.el, m.mark); m.mark.parentNode.removeChild(m.mark); } });
    if (s.body) { if (O[i].tab) { s.body.classList.remove('jvslot'); s.body.style.top = s.body.style.height = ''; } else if (s.body.parentNode) s.body.parentNode.removeChild(s.body); }
  }
  function place() {
    const n = sels.length; if (!n) return;
    const top = (parseFloat(getComputedStyle(document.body).getPropertyValue('--jvTop')) || 48) + 34 + SLOT_GAP; const bottom = window.innerHeight - JV_BOT;
    const each = Math.max(SLOT_HD + 40, (bottom - top - SLOT_GAP * (n - 1)) / n);
    sels.forEach(function (i, k) { const s = slots[i]; if (!s) return; const y = top + k * (each + SLOT_GAP);
      s.hd.style.top = y.toFixed(0) + 'px'; if (s.body) { s.body.style.top = (y + SLOT_HD).toFixed(0) + 'px'; s.body.style.height = (each - SLOT_HD).toFixed(0) + 'px'; } });
  }
  function paintSel() {
    const n = sels.length; document.body.classList.toggle('jvopen', n > 0);
    nodes.forEach(function (x, j) { const s = isSel(j); x.classList.toggle('sel', s); x.setAttribute('aria-pressed', s ? 'true' : 'false'); });
    $('jvHdT').textContent = n ? (KO ? '선택 ' + n + '개 · 최대 ' + maxSel() + '개' : n + ' selected · max ' + maxSel()) : '';
    setW(); place(); refresh(true); dockLater(); wake();
  }
  function pick(i) { // 더함(이미 있으면 앞으로 돌리기만)
    if (i < 0 || i >= N) return;
    if (!isSel(i)) { setW(); const mx = maxSel(); while (sels.length >= mx) { const d = sels.shift(); rmSlot(d); } sels.push(i); mkSlot(i);
      syncing = true; try { show(O[i].tab || 'board'); } finally { syncing = false; } }
    face(i); paintSel();
  }
  function drop(i) {
    const k = sels.indexOf(i); if (k < 0) return; sels.splice(k, 1); rmSlot(i);
    if (!sels.length) { tgY = tgX = null; idleAt = performance.now() + 1500; const n = nodes[i]; if (n) n.focus(); }
    paintSel();
  }
  function close() { // 전부 닫기
    if (!sels.length) return; const last = sels[sels.length - 1]; sels.slice().forEach(rmSlot); sels = []; tgY = tgX = null; idleAt = performance.now() + 1500; paintSel(); const n = nodes[last]; if (n) n.focus();
  }
  // 상세 안 단추가 다른 탭으로 보내면(예: 오늘 흐름 줄 → 사건) 그 객체 칸을 더함
  const show0 = show;
  show = function (t) { show0(t); if (!on || syncing || !sels.length) return; const c = cur; const j = O.findIndex(function (o) { return o.tab === c; }); if (j >= 0 && !isSel(j)) pick(j); };

  // 건수와 상태 색
  function num(s) { const m = String(s || '').replace(/,/g, '').match(/\d+/); return m ? Number(m[0]) : 0; }
  function stat(o) {
    if (o.kind === 'srv') { const ks = Array.prototype.slice.call(document.querySelectorAll('#bSrv .kpi')); if (!ks.length) return { t: '', l: '' };
      const up = ks.filter(function (k) { return k.classList.contains('up'); }).length; const dn = ks.some(function (k) { return k.classList.contains('down'); }); const ls = ks.some(function (k) { return k.classList.contains('listen'); });
      return { t: up + '/' + ks.length, l: dn ? 'bad' : ls ? 'warn' : 'ok' }; }
    if (o.kind === 'note') { const nd = $('bNeed'); const n = nd && !nd.hidden ? nd.querySelectorAll('.nr').length : 0; const eg = $('bEng'); const ne = eg && !eg.hidden ? Math.max(1, eg.querySelectorAll('.nr').length) : 0;
      const bn = $('bNote'); const nn = bn && !bn.querySelector('.empty') ? bn.children.length : 0; const t = n + ne + nn; return { t: t ? String(t) : '', l: n ? 'bad' : ne ? 'warn' : t ? 'acc' : '' }; }
    if (o.kind === 'log') { const a = $('dbe'), b = $('dfe'); const st = [a, b].map(function (d) { return d ? (d.className.match(/\b(up|listen|down)\b/) || [])[1] || '' : ''; });
      return { t: st.map(function (s, i) { return (i ? 'FE ' : 'BE ') + (s === 'up' ? 'ON' : s === 'down' ? 'OFF' : s === 'listen' ? '…' : '-'); }).join(' '), l: st.indexOf('down') >= 0 ? 'bad' : st.indexOf('listen') >= 0 ? 'warn' : st[0] === 'up' && st[1] === 'up' ? 'ok' : '' }; }
    if (!o.cnt) return { t: '', l: '' };
    const e = $(o.cnt); if (!e || e.style.display === 'none') return { t: '', l: '' };
    const tx = String(e.textContent || '').trim(); if (!tx) return { t: '', l: '' };
    if (o.raw) return { t: tx.length > 18 ? tx.slice(0, 17) + '…' : tx, l: num(tx) ? o.lvl : '' };
    const n = num(tx); return { t: n ? String(n) : '', l: n ? o.lvl : '' };
  }
  function refresh(force) {
    if (!on) return; const t = Date.now(); if (!force && t - refT < 1200) return; refT = t;
    O.forEach(function (o, i) { const s = stat(o); const n = nodes[i]; const c = n.querySelector('.jv-c'); if (c.textContent !== s.t) c.textContent = s.t; if (n.dataset.l !== s.l) n.dataset.l = s.l;
      n.title = (KO ? o.ko : o.en) + (s.t ? ' · ' + s.t : '');
      const sl = slots[i]; if (sl) { const sc = sl.hd.querySelector('.jv-c'); if (sc.textContent !== s.t) sc.textContent = s.t; sl.hd.dataset.l = s.l; } });
    const rb = band.querySelector('.jvb[data-k=run]'); if (rb) { const r = num(($('bRunN') || {}).textContent); rb.querySelector('b').textContent = String(r) + (KO ? '건' : ''); rb.dataset.c = r ? '' : 'na'; }
  }
  setInterval(function () { if (on && document.visibilityState !== 'hidden') refresh(false); }, 1500);

  // 부하 띠. aLoad(d) 가 부름. 기준 = 상황판 부하 고리와 같음
  function bar(lbl, val, pct, c, tip, id) { return '<span class="jvb"' + (id ? ' data-k="' + id + '"' : '') + ' data-c="' + c + '" title="' + esc(tip || '') + '"><s>' + lbl + '</s><b>' + val + '</b>' + (pct == null ? '' : '<i><u style="width:' + Math.max(0, Math.min(100, pct)).toFixed(0) + '%"></u></i>') + '</span>'; }
  window.jvLoad = function (L) {
    L = L || {}; const na = KO ? '미측정' : 'n/a';
    const cpuC = L.cpu == null ? 'na' : L.cpu >= 80 ? 'bad' : L.cpu >= 65 ? 'warn' : '';
    const memC = L.memFreeMB == null ? 'na' : L.memFreeMB < 3072 ? 'bad' : L.memFreeMB < 4608 ? 'warn' : '';
    const tcpC = L.tcp == null ? 'na' : L.tcp >= 14000 ? 'bad' : L.tcp >= 12000 ? 'warn' : '';
    const w = typeof aiWk === 'function' ? aiWk(L) : null; const r = num(($('bRunN') || {}).textContent);
    band.innerHTML = bar('CPU', L.cpu == null ? na : L.cpu + '%', L.cpu, cpuC, KO ? '입장 기준 < 80%' : 'admit < 80%')
      + bar(KO ? '여유 메모리' : 'Free mem', L.memFreeMB == null ? na : L.memFreeMB.toLocaleString() + 'MB', L.memTotalMB ? 100 * L.memFreeMB / L.memTotalMB : null, memC, (KO ? '기준 ≥ 3,072MB · 전체 ' : 'min 3,072MB · total ') + (L.memTotalMB || 0).toLocaleString() + 'MB')
      + bar('TCP', L.tcp == null ? na : L.tcp.toLocaleString(), L.tcp == null ? null : 100 * L.tcp / 16000, tcpC, KO ? '경고 12,000 · 중단 14,000' : 'warn 12,000 · stop 14,000')
      + bar(KO ? 'AI 주간' : 'AI weekly', w ? w.pct + '%' : na, w ? w.pct : null, w ? w.cls : 'na', w ? w.title : '')
      + '<span class="sp"></span>' + bar(KO ? '실행 중' : 'Running', String(r) + (KO ? '건' : ''), null, r ? '' : 'na', '', 'run');
  };

  // 조작
  sky.addEventListener('click', function (e) { const b = e.target.closest && e.target.closest('.jv-n'); if (!b) return; e.stopPropagation(); const i = Number(b.dataset.i); if (isSel(i)) drop(i); else pick(i); });
  ring.addEventListener('click', function (e) {
    const b = e.target.closest && e.target.closest('.jv-m'); if (!b) return; e.stopPropagation(); const j = Number(b.dataset.j); clearTimeout(armT);
    if (armed === j) { armed = -1; ringPaint(); vscode.postMessage({ type: 'cmd', command: M[j].c }); wake(); return; } // 상단 메뉴(#vmiMenu)와 같은 메시지
    armed = j; ringPaint(); wake(); armT = setTimeout(function () { armed = -1; ringPaint(); wake(); }, 3000);
  });
  ring.addEventListener('pointerover', function (e) { if (e.target.closest && e.target.closest('.jv-m')) ringHold = true; });
  ring.addEventListener('pointerout', function (e) { if (!e.relatedTarget || !(e.relatedTarget.closest && e.relatedTarget.closest('.jv-m'))) { ringHold = false; wake(); } });
  // 2026-12-03 첫 은하도 단추에 마우스를 올리면 회전 멈춤(고르기 쉽게)
  sky.addEventListener('pointerover', function (e) { if (e.target.closest && e.target.closest('.jv-n')) skyHold = true; });
  sky.addEventListener('pointerout', function (e) { if (!e.relatedTarget || !(e.relatedTarget.closest && e.relatedTarget.closest('.jv-n'))) { skyHold = false; wake(); } });
  // 끌기 = 누른 자리에서 두 핵까지 거리(반지름으로 나눔)가 가까운 은하만 돌림
  function nearB(x, y) { const r = stage.getBoundingClientRect(); const px = x - r.left, py = y - r.top; return Math.hypot(px - cB.x, py - cB.y) / cB.r < Math.hypot(px - cA.x, py - cA.y) / cA.r; }
  stage.addEventListener('pointerdown', function (e) {
    if (e.button !== 0 || (e.target.closest && e.target.closest('.jv-n, .jv-m'))) return;
    const g2 = nearB(e.clientX, e.clientY);
    drag = { x: e.clientX, y: e.clientY, g2: g2, y0: g2 ? rotY2 : rotY, x0: g2 ? rotX2 : rotX, moved: false }; if (!g2) tgY = tgX = null; stage.classList.add('drag'); try { stage.setPointerCapture(e.pointerId); } catch (x) { } wake();
  });
  stage.addEventListener('pointermove', function (e) { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
    const ny = drag.y0 + dx * 0.006, nx = Math.max(-1.2, Math.min(1.2, drag.x0 + dy * 0.006));
    if (drag.g2) { rotY2 = ny; rotX2 = nx; } else { rotY = ny; rotX = nx; } });
  stage.addEventListener('pointerup', function () { if (!drag) return; const mv = drag.moved; drag = null; stage.classList.remove('drag'); idleAt = performance.now() + 2500; if (!mv) close(); wake(); });
  stage.addEventListener('pointercancel', function () { drag = null; stage.classList.remove('drag'); });
  stage.addEventListener('wheel', function (e) { e.preventDefault(); zoomAt(Math.max(0.6, Math.min(1.5, dist * (e.deltaY > 0 ? 0.93 : 1.07))), e.clientX, e.clientY); dockScale(); wake();
    clearTimeout(distT); distT = setTimeout(function () { try { vscode.setState(Object.assign({}, st00(), { jvZ: Number(dist.toFixed(3)) })); } catch (x) { } }, 400); }, { passive: false });
  $('jvX').onclick = function () { close(); };
  document.addEventListener('keydown', function (e) {
    if (!on) return; const tg = e.target && e.target.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT' || (e.target && e.target.isContentEditable)) return;
    if (e.key === 'Escape' && document.body.classList.contains('jvopen')) { e.preventDefault(); close(); }
    else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && e.target && e.target.classList && e.target.classList.contains('jv-n')) { e.preventDefault(); const i = Number(e.target.dataset.i); const n = nodes[(i + (e.key === 'ArrowRight' ? 1 : N - 1)) % N]; n.focus(); face(Number(n.dataset.i)); }
  });
  window.addEventListener('resize', function () { if (!on) return; setW(); place(); dockScale(); wake(); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState !== 'hidden') wake(); });

  // 상세 창 불투명도(0~100%). 값 = vscode.setState jvA, 기본 JV_ALPHA
  function setAlpha(a, save) {
    a = Math.max(0, Math.min(100, Math.round(Number(a)))); if (!isFinite(a)) a = JV_ALPHA;
    const bs = document.body.style; bs.setProperty('--jvBg', 'color-mix(in srgb, var(--vscode-editor-background,#808080) ' + a + '%, transparent)'); bs.setProperty('--jvBlur', (a / 25).toFixed(1) + 'px');
    $('jvA').value = String(a); $('jvAv').textContent = a + '%';
    if (save) { try { vscode.setState(Object.assign({}, st00(), { jvA: a })); } catch (e) { } }
  }
  $('jvA').addEventListener('input', function () { setAlpha($('jvA').value, true); });
  $('jvA').addEventListener('pointerdown', function (e) { e.stopPropagation(); });

  // 음성 명령. 듣기 = 확장이 Windows 음성 인식(voice/listen.ps1)을 돌려 글로 돌려줌, 말하기 = voice/say.ps1. 입력칸에 쳐도 같은 명령
  const mic = $('jvMic'), vbox = $('jvVoice'), vtx = $('jvVoiceT'), vin = $('jvCmd'); let listening = false;
  function vShow(t, bad) { vbox.classList.add('on'); vtx.textContent = t; vtx.classList.toggle('bad', !!bad); vtx.title = t; }
  function say(t) { if (t) vscode.postMessage({ type: 'orch:voiceSay', text: String(t).slice(0, 400), lang: KO ? 'ko-KR' : 'en-US' }); }
  function nameOf(o) { return KO ? o.ko : o.en; }
  function brief() {
    const hot = O.map(function (o) { return { o: o, s: stat(o) }; }).filter(function (x) { return x.s.t && (x.s.l === 'bad' || x.s.l === 'warn'); });
    return hot.length ? hot.map(function (x) { return nameOf(x.o) + ' ' + x.s.t; }).join(', ') : (KO ? '확인할 항목 없음' : 'Nothing to check');
  }
  function loadText() { const t = String(band.innerText || '').replace(/\s+/g, ' ').trim(); return t || (KO ? '부하 값 없음' : 'No load data'); }
  function runCmd(text, spoken) {
    const c = jvParse(text); let reply = '';
    if (c.act === 'pick') { const i = O.findIndex(function (o) { return o.k === c.k; }); if (i >= 0) { pick(i); const s = stat(O[i]); reply = nameOf(O[i]) + (s.t ? ', ' + s.t : ''); } }
    else if (c.act === 'close') { close(); reply = KO ? '모두 닫음' : 'Closed'; }
    else if (c.act === 'normal') { setMode(false, true); reply = KO ? '일반 모드' : 'Normal view'; }
    else if (c.act === 'load') reply = loadText();
    else if (c.act === 'brief') reply = brief();
    else reply = KO ? '명령을 찾지 못함' : 'Unknown command';
    vShow('“' + text + '” → ' + reply, c.act === 'none'); if (spoken || c.act === 'load' || c.act === 'brief') say(reply);
    return c;
  }
  function micSet(v) { listening = v; mic.classList.toggle('on', v); mic.setAttribute('aria-pressed', v ? 'true' : 'false'); }
  mic.onclick = function () {
    if (listening) return; micSet(true); vShow(KO ? '듣는 중. 말씀하세요' : 'Listening…', false);
    vscode.postMessage({ type: 'orch:voiceListen', lang: KO ? 'ko-KR' : 'en-US' });
  };
  window.jvVoice = function (m) {
    micSet(false);
    if (m && m.ok && m.text) { runCmd(m.text, true); return; }
    const why = String((m && m.why) || '');
    const msg = why === 'no-language' ? (KO ? 'Windows 음성 인식 언어 없음. 설정 > 시간 및 언어 > 음성 > 음성 언어 관리에서 한국어 음성 팩을 설치해야 함. 지금은 입력칸에 명령을 쳐서 씀' : 'No Windows speech recognition language installed. Type a command instead')
      : /privacy/.test(why) ? (KO ? 'Windows 설정 > 개인 정보 > 음성에서 온라인 음성 인식을 켜야 함' : 'Turn on online speech recognition in Windows privacy settings')
      : m && m.status ? (KO ? '알아듣지 못함(' + m.status + ')' : 'Not recognized (' + m.status + ')') : (KO ? '음성 인식 실패: ' : 'Voice failed: ') + why;
    vShow(msg, true); vin.focus();
  };
  vin.addEventListener('keydown', function (e) { if (e.key === 'Enter' && vin.value.trim()) { runCmd(vin.value.trim(), false); vin.value = ''; } else if (e.key === 'Escape') { vbox.classList.remove('on'); } });
  vin.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  $('jvVoiceX').onclick = function () { vbox.classList.remove('on'); };
  window.jvRunCmd = runCmd;

  // 자비스 모드 고정 칸: 지금 실행 중(왼쪽 위), BATCH JOB(왼쪽 아래). 상황판 상자를 옮기고 원래 자리에 주석 표지를 남김.
  //   그 객체를 골라 오른쪽 칸으로 옮기면 고정 칸은 비어 숨고(:empty), 칸을 빼면 고정 칸으로 돌아옴
  const DOCKS = [{ k: 'run', id: 'bRun', box: 'jvDockRun' }, { k: 'bj', id: 'bjBody', box: 'jvDockBj' }]; const docked = [];
  function dockAll() { if (docked.length) return; DOCKS.forEach(function (d) { const e = $(d.id); const b = e && e.closest('section'); const box = $(d.box); if (!b || !box || box.contains(b)) return;
    const mark = document.createComment('jvdock:' + d.id); b.parentNode.insertBefore(mark, b); box.appendChild(b); docked.push({ el: b, mark: mark }); if (dockRO) dockRO.observe(b); }); }
  // 2026-12-02 사용자 지시: 고정 칸 2개도 휠(구 거리)과 같이 커지고 작아짐. 기본 배율 0.8(거리 1), 0.55~1.2
  //   지금 실행 중 = 위, 내용 높이대로 다 보임(스크롤 없음)
  //   BATCH JOB = 아래(힌트 줄 위)에 붙임, 보이는 높이 = 화면 높이 30% 이하(내용이 적으면 내용만큼), 막대 없이 자동 스크롤(bjAuto)
  //   지금 실행 중이 길어 닿으면 BATCH JOB 을 6px 띄워 줄임
  let distT = 0; const DOCK_GAP = 6, BJ_PCT = 0.30;
  function dockScale() {
    const W = window.innerWidth, H = window.innerHeight; const narrow = W <= 760;
    // 2026-12-03 사용자 지시: 두 칸은 화면 왼쪽에 두고 은하가 움직이면(휠 확대·축소) 은하 왼쪽 끝까지만 차지하게 배율을 맞춤. 기본 배율 0.8, 0.55~1.2
    const runB = $('jvDockRun'), bjB = $('jvDockBj'); const anyDock = [runB, bjB].some(function (b) { return b && getComputedStyle(b).display !== 'none'; });
    const res0 = narrow || !anyDock ? 0 : Math.min(440 * 0.8, W * 0.4) + 24; if (res0 !== dockRes) { dockRes = res0; layout(); }
    const gRoom = narrow || !anyDock ? 440 : galLeft - 24;
    const sc = Math.max(0.55, Math.min(1.2, 0.8 * dist, gRoom / 440));
    const T = parseFloat(getComputedStyle(document.body).getPropertyValue('--jvTop')) || 48; const B = H - JV_BOT;
    const vw = Math.min(440 * sc, narrow ? W - 24 : W * 0.4);
    const run = $('jvDockRun'), bj = $('jvDockBj'); if (!run || !bj) return;
    [run, bj].forEach(function (b) { b.style.transform = 'scale(' + sc.toFixed(3) + ')'; b.style.width = (vw / sc).toFixed(0) + 'px'; b.dataset.sc = sc.toFixed(2); });
    const vis = function (b) { return getComputedStyle(b).display !== 'none'; };
    const rOn = vis(run), bOn = vis(bj);
    const rNat = rOn ? run.scrollHeight * sc : 0, bNat = bOn ? bj.scrollHeight * sc : 0;
    const rVis = rOn ? rNat : 0;
    run.style.maxHeight = 'none';
    const room = B - (rOn ? T + rVis + DOCK_GAP : T);
    bj.style.top = 'auto'; bj.style.bottom = JV_BOT + 'px';
    bj.style.maxHeight = (Math.max(40, Math.min(bNat, H * BJ_PCT, room)) / sc).toFixed(0) + 'px';
  }
  // 2026-12-02 사용자 지시: BATCH JOB 자동 스크롤. 위 → 아래 천천히(초당 27px), 끝에서 2초 머문 뒤 처음으로 옮겨 다시 아래로.
  //   마우스를 올리면 멈춤, 휠로 직접 움직이면 그 자리에서 3초 뒤 이어감. 움직임 줄이기 설정이면 자동 스크롤 안 함
  const BJ_SPEED = 27, BJ_HOLD = 2000; let bjPos = 0, bjWait = 0, bjHover = false, bjT0 = 0, bjRaf = 0;
  function bjAuto(t) {
    bjRaf = 0; const bj = $('jvDockBj'); if (!on || reduce || !bj || document.visibilityState === 'hidden' || getComputedStyle(bj).display === 'none') { bjT0 = 0; return; }
    const dt = bjT0 ? Math.min(100, t - bjT0) : 0; bjT0 = t; const max = bj.scrollHeight - bj.clientHeight;
    // 2026-12-02 사용자 지시: 멈춘 뒤 포커스가 벗어나면 다시 흐름. 들어올 때 세운 표시만 보면 나가는 신호(pointerleave)를 놓쳤을 때 계속 멈춰 있음 → 매 프레임 실제 :hover 로 판단
    const hv = bj.matches(':hover') && document.hasFocus(); if (bjHover && !hv) bjPos = bj.scrollTop; bjHover = hv;
    if (max <= 1) { bjPos = 0; if (bj.scrollTop) bj.scrollTop = 0; }
    else if (!bjHover && t >= bjWait) {
      if (bjPos >= max - 0.5) { if (!bj.dataset.end) { bj.dataset.end = '1'; bjWait = t + BJ_HOLD; } else { delete bj.dataset.end; bjPos = 0; bj.scrollTop = 0; } }
      else { bjPos = Math.min(max, bjPos + BJ_SPEED * dt / 1000); bj.scrollTop = bjPos; }
    }
    bjRaf = requestAnimationFrame(bjAuto);
  }
  function bjAutoStart() { if (!bjRaf && !reduce) { bjT0 = 0; bjRaf = requestAnimationFrame(bjAuto); } }
  (function () { const bj = $('jvDockBj'); if (!bj) return;
    bj.addEventListener('pointerleave', function () { bjHover = false; bjPos = bj.scrollTop; });
    bj.addEventListener('wheel', function () { setTimeout(function () { bjPos = bj.scrollTop; delete bj.dataset.end; bjWait = performance.now() + 3000; }, 0); }, { passive: true }); })();
  document.addEventListener('visibilitychange', function () { if (document.visibilityState !== 'hidden' && on) bjAutoStart(); });
  window.jvBjAuto = { start: bjAutoStart, state: function () { return { pos: bjPos, wait: bjWait, hover: bjHover, running: !!bjRaf }; } };

  // 내용이 늘고 줄면 다시 배치
  let dockRaf = 0; function dockLater() { if (!dockRaf) dockRaf = requestAnimationFrame(function () { dockRaf = 0; if (on) dockScale(); }); }
  const dockRO = typeof ResizeObserver === 'function' ? new ResizeObserver(dockLater) : null;
  // 2026-12-02 사용자 지시: 왼쪽 칸 오른쪽 위 닫기 = 숨김(vscode.setState jvDockOff). 객체는 가운데 구에 그대로 있어 골라서 오른쪽 칸으로 봄
  let dockOff = [];
  function dockSave() { try { vscode.setState(Object.assign({}, st00(), { jvDockOff: dockOff.slice() })); } catch (e) { } }
  function dockPaint() { DOCKS.forEach(function (d) { const box = $(d.box); if (box) box.classList.toggle('off', dockOff.indexOf(d.k) >= 0); }); dockLater(); }
  function dockOffK(k) { if (dockOff.indexOf(k) < 0) dockOff.push(k); dockSave(); dockPaint(); }
  function dockOn(k) { dockOff = dockOff.filter(function (x) { return x !== k; }); dockSave(); dockPaint(); }
  Array.prototype.forEach.call(document.querySelectorAll('.jvdx'), function (x) { x.onclick = function (e) { e.stopPropagation(); dockOffK(x.dataset.k); }; });
  window.jvDock = { off: dockOffK, on: dockOn, list: function () { return dockOff.slice(); } };
  window.jvDockScale = dockScale;
  function undockAll() { if (dockRO) dockRO.disconnect(); docked.splice(0).forEach(function (m) { if (m.mark.parentNode) { m.mark.parentNode.insertBefore(m.el, m.mark); m.mark.parentNode.removeChild(m.mark); } }); }

  const bandMark = document.createComment('jv:band'); band.parentNode.insertBefore(bandMark, band);
  function bandTop(v) { const h1 = document.querySelector('.top h1'); if (v && h1) h1.parentNode.insertBefore(band, h1.nextSibling); else if (!v && bandMark.parentNode) bandMark.parentNode.insertBefore(band, bandMark); }

  // 모드 전환
  function setMode(v, save) {
    on = !!v; document.body.classList.toggle('jv', on); const b = $('jvBtn');
    b.setAttribute('aria-pressed', on ? 'true' : 'false'); $('jvBtnL').textContent = on ? 'Normal' : 'Jarvis'; // 2026-12-02 사용자 지시: 단추 글자는 언어와 관계없이 영문
    b.title = on ? (KO ? '일반 모드로 보기(전체 화면)' : 'Switch to normal view') : (KO ? '자비스 모드로 보기. 객체를 골라야 상세가 보이고 부하는 아래 띠에 계속 보임' : 'Switch to Jarvis view');
    bandTop(on);
    if (!on) { vbox.classList.remove('on'); const had = sels.length; sels.slice().forEach(rmSlot); sels = []; undockAll(); document.body.classList.remove('jvopen'); nodes.forEach(function (x) { x.classList.remove('sel'); }); if (had) show(cur); }
    else { setW(); dockAll(); dockScale(); bjAutoStart(); refresh(true); wake(); }
    if (save) { try { vscode.setState(Object.assign({}, st00(), { uiMode: on ? 'jv' : '' })); } catch (e) { } }
  }
  $('jvBtn').onclick = function () { setMode(!on, true); };
  window.jvSetMode = setMode;
  let s0 = null; try { s0 = vscode.getState(); } catch (e) { }
  setAlpha(s0 && s0.jvA != null ? s0.jvA : JV_ALPHA, false);
  if (s0 && s0.jvZ >= 0.6 && s0.jvZ <= 1.5) dist = s0.jvZ;
  if (s0 && Array.isArray(s0.jvDockOff)) dockOff = s0.jvDockOff.filter(function (k) { return k === 'run' || k === 'bj'; });
  dockPaint();
  setMode(!!(s0 && s0.uiMode === 'jv'), false);
}

function script() {
  return 'const JV_OBJS = ' + JSON.stringify(OBJS) + ';\nconst JV_ALPHA = ' + ALPHA_DEF + ';\nconst VOICE_WORDS = ' + JSON.stringify(VOICE_WORDS) + ';\nconst jvParse = ' + parseCmd.toString() + ';\n(' + client.toString() + ')();\n';
}

module.exports = { OBJS, VOICE_WORDS, ALPHA_DEF, parseCmd, css, button, markup, script, client };

// 2026-12-02 VMO ORBIT 모드(사용자 지시 2026-12-02 17:2x, 플랜 Doc/VMO_JARVIS_MODE_PLAN_20261202.md D1~D5 권장안 승인)
//   일반 모드 화면(orchestra.js)은 그대로 두고 body.jv 클래스로 보기만 바꾼다.
//   ORBIT 모드: 상단 탭 줄 숨김, 객체 16개를 CSS 3D 구 위에 배치, 고른 객체만 상세 창으로 보임(기존 영역을 그대로 띄움, 복제 없음), 하단 부하 띠 34px 고정.
//   모드 = vscode.setState uiMode('jv' | ''), 처음은 일반.
//   orchestra.js 가 넣는 곳: css() = <style> 끝, button(T) = 상단 #stop 앞, markup(T) = 상단 .top 뒤, script() = 처음 show() 뒤.
//   aLoad() 끝에서 jvLoad(L) 를 부름(부하 띠 갱신).
'use strict';

// 객체 16개(12-08 Role 진행 현황 더함). tab = 그 탭 화면을 상세로 띄움, keep = 상황판 안에서 보일 영역 id(그 영역을 감싼 상자만 남김)
//   cnt = 건수 원천 id, raw = 건수 원천 글을 그대로 짧게 보임, lvl = 건수가 있을 때 색(bad, warn, acc)
const OBJS = [
  { k: 'srv', ko: '서버', en: 'Servers', keep: ['bSrv'], kind: 'srv' },
  { k: 'run', ko: '지금 실행 중', en: 'Running now', keep: ['bRun'], cnt: 'bRunN', lvl: 'acc' },
  { k: 'bj', ko: 'BATCH JOB', en: 'BATCH JOB', keep: ['bjBody'], cnt: 'bjN', raw: true, lvl: 'acc' },
  { k: 'wait', ko: '대기와 잠금', en: 'Waits and locks', keep: ['bWait'], cnt: 'bWaitN', raw: true, lvl: 'warn' },
  { k: 'flow', ko: '오늘 흐름', en: 'Today', keep: ['bFlow'], cnt: 'bFlowN', raw: true, lvl: '' },
  { k: 'note', ko: '알림', en: 'Notices', keep: ['bNeed', 'bEng', 'bLong'], kind: 'note' }, // 2026-12-08 Overview 알림 칸(bNote) 뺌. 승인 필요(bNeed), 엔진(bEng) 줄. 15:1x 사용자 '상황판 내용이 변경된 것까지 반영': 긴 대화 알림(bLong) 더함
  { k: 'tl', ko: '시간별 흐름', en: 'Timeline', keep: ['bTl'] },
  { k: 'inc', ko: '사건', en: 'Events', tab: 'inc', cnt: 'incN', lvl: 'bad' },
  { k: 'prop', ko: '개선안', en: 'Fixes', tab: 'prop', cnt: 'prN', lvl: 'acc' },
  { k: 'self', ko: '자가진단', en: 'Health', tab: 'self', cnt: 'scN', lvl: 'warn' },
  { k: 'hist', ko: 'History', en: 'History', tab: 'hist' },
  { k: 'role', ko: '역할', en: 'Roles', tab: 'role', cnt: 'roleN', lvl: 'acc' }, // 2026-12-08 VMO 역할 담당자
  { k: 'rstat', ko: 'Role 진행 현황', en: 'Role status', keep: ['bRoleBox'], cnt: 'bRoleN', raw: true, lvl: 'acc' }, // 2026-12-08 15:1x 사용자 '상황판 내용이 변경된 것까지 반영': 상황판 Role 진행 현황 칸(진행/대기/완료)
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
  bj: ['batchjob', '배치잡', '배치', 'batch'], wait: ['대기와잠금', '대기', '잠금', 'wait', 'lock'], note: ['알림', 'notice', '공지'],
  inc: ['사건', '이벤트', '인시던트', 'incident', 'event'], prop: ['개선안', '픽스', 'fix', 'proposal'], self: ['자가진단', '진단', 'health'], hist: ['history', '히스토리', '이력'],
  role: ['역할담당자', '역할', '담당자', 'role'], rstat: ['역할진행', '역할현황', '롤진행', 'rolestatus'], agent: ['에이전트', 'agent'], dict: ['사전', 'dictionary'], log: ['로그', 'log'],
};

// 음성·입력 명령 해석(웹뷰와 시험이 같이 씀). 반환 = { act: 'pick'|'drop'|'close'|'normal'|'load'|'brief'|'none', k }
//   2026-12-03 R358: 닫기 낱말 + 객체 낱말 = 그 칸만 닫음(drop, 칸마다 닫기 단추와 같음). 객체 낱말이 없을 때만 전체 닫기
function parseCmd(text) {
  const t = String(text || '').toLowerCase().replace(/[\s.,!?·]/g, '');
  if (!t) return { act: 'none' };
  let best = null;
  for (const k of Object.keys(VOICE_WORDS)) for (const w of VOICE_WORDS[k]) { const i = t.indexOf(w); if (i >= 0 && (!best || w.length > best.len)) best = { k, len: w.length }; }
  if (/닫|close|그만/.test(t)) return best ? { act: 'drop', k: best.k } : { act: 'close' };
  if (/일반모드|일반화면|노멀|normal/.test(t)) return { act: 'normal' };
  if (best) return { act: 'pick', k: best.k };
  if (/부하|cpu|메모리|memory|load/.test(t)) return { act: 'load' };
  if (/요약|브리핑|상태|briefing|status|summary/.test(t)) return { act: 'brief' };
  return { act: 'none' };
}

function css() {
  return `
/* 2026-12-02 ORBIT 모드(orch-orbit.js) */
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
/* 2026-12-03 사용자 지시: VM 기능 메뉴(VMO 제외 8개, 18:58 VMA 추가) = 두 번째 회전 객체 그룹(기울어진 궤도). 첫 누름 = 고름, 3초 안에 다시 누름 = 실행 */
#jvOrbit{fill:none;stroke:color-mix(in srgb,var(--acc2,#a371f7) 45%,transparent);stroke-width:1;stroke-dasharray:3 5}
.jv-m{position:absolute;left:0;top:0;display:flex;align-items:center;gap:6px;padding:5px 10px 5px 7px;border-radius:9px;white-space:nowrap;cursor:pointer;font:inherit;font-size:11.5px;color:var(--vscode-foreground);
  border:1px solid color-mix(in srgb,var(--acc2,#a371f7) 45%,transparent);background:linear-gradient(155deg,color-mix(in srgb,var(--acc2,#a371f7) 16%,transparent),var(--gx0,rgba(128,128,128,.05)) 60%);
  -webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);will-change:transform,opacity;transform-origin:50% 50%}
.jv-m svg{flex:none;color:var(--acc2,#a371f7)}
.jv-m:hover{border-color:var(--acc2,#a371f7)}
.jv-m:focus-visible{outline:2px solid var(--vscode-focusBorder,var(--acc2,#a371f7));outline-offset:2px}
/* 2026-12-03 사용자 지시: VM 기능 궤도 단추는 마우스를 올리면 맨 앞·또렷하게, 궤도 회전 멈춤 */
/* 2026-12-03 사용자 지시: 가운데 V 아이콘 더블클릭 = 은하 순환(항목 → 메뉴 → 둘 다 → 항목). 숨는 은하는 핵으로 줄어들며 흐려짐 */
body.jv .jv-core{pointer-events:auto;cursor:pointer;transition:opacity .5s,visibility .5s}
#jvSky,#jvRing,#jvOrbitS{transition:opacity .5s,visibility .5s}#jvLines line{transition:stroke-opacity .5s}
body.jv.jvgm-obj #jvRing,body.jv.jvgm-obj #jvOrbitS,body.jv.jvgm-menu #jvSky{opacity:0;visibility:hidden;pointer-events:none}
body.jv.jvgm-menu #jvLines line{stroke-opacity:0}
.jv-core.jvgf{animation:jvGf .6s ease-out}@keyframes jvGf{0%{transform:scale(1)}35%{transform:scale(1.2)}100%{transform:scale(1)}}
@media (prefers-reduced-motion:reduce){.jv-core.jvgf{animation:none}}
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
/* 2026-12-02 사용자 지시: Orbit/Normal 단추 = 다른 칩과 같은 크기의 둥근 단추, 글자 작게 */
.top button.jvBtn{font-family:inherit;font-size:10px;font-weight:600;letter-spacing:.3px;color:inherit;cursor:pointer;line-height:15px}
.top button.jvBtn:hover{border-color:var(--acc,#3794ff)}.top button.jvBtn:focus-visible{outline:2px solid var(--vscode-focusBorder,var(--acc,#3794ff));outline-offset:1px}
body.jv .top button.jvBtn{background:color-mix(in srgb,var(--acc,#3794ff) 18%,transparent);border-color:color-mix(in srgb,var(--acc,#3794ff) 45%,transparent)}
/* 2026-12-02 사용자 지시: ORBIT 모드에서 지금 실행 중 = 왼쪽 위, BATCH JOB = 왼쪽 아래(세로 줄임) 상시 투명 칸 */
.jvdock{display:none}
/* 2026-12-03 사용자 지시: BOARD 보기에서 오른쪽 칸이 1개라도 열리면(jvopen) 왼쪽 고정 칸 2개를 숨김. 오른쪽 칸을 다 닫으면 다시 보임(dockScale 이 보이는 칸 기준으로 은하 자리를 다시 잡음) */
body.jv.jvopen:not(.jvzoom) .jvdock{display:none!important}
body.jv .jvdock:has(>section):not(.off){display:block;position:fixed;left:12px;z-index:55;width:min(440px,36vw);box-sizing:border-box;overflow:auto;border-radius:12px;
  border:1px solid var(--gxb,rgba(128,128,128,.35));background:var(--jvBg,var(--vscode-editor-background,#808080));-webkit-backdrop-filter:blur(var(--jvBlur,2px));backdrop-filter:blur(var(--jvBlur,2px))}
body.jv #jvDockRun{top:var(--jvTop);max-height:38vh;transform-origin:0 0}
body.jv #jvDockBj{bottom:36px;max-height:30vh;font-size:11px;transform-origin:0 100%}
/* 2026-12-07 사용자 'BATCH JOB 작업을 하고 있지 않을때는 올빗모드에서 왼쪽하단에 표기하지 않도록': 진행 중인 BATCH JOB 없음(orchestra.js paintBatch 가 body.bjidle) = 왼쪽 아래 칸 숨김. 가운데 구의 BATCH JOB 객체는 그대로 */
body.jv.bjidle #jvDockBj{display:none!important}
/* 2026-12-08 사용자 '지금 실행 중의 경우에도 작업중인 목록이 없으면 올빗 모드에서 좌측에 안보이도록': 실행 중 카드 0개(orchestra.js 가 body.runidle, 재개 대기 카드는 세지 않음) = 왼쪽 위 칸 숨김. 가운데 구의 객체는 그대로 */
body.jv.runidle #jvDockRun{display:none!important}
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
body.jv #jvDockBj{scrollbar-width:none}body.jv #jvDockBj::-webkit-scrollbar{display:none}body.jv #jvDockBj .bj-loop{pointer-events:none;user-select:none}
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
/* 2026-12-04 사용자 지시 'ORBIT 모드 BATCH JOB 목록 열 너비 배분': 좁은 칸(약 420px)에서 고정 너비 5열 합 412px 이 항목 열을 한 글자 폭으로 눌렀음. 좁은 열은 줄이고 상태는 줄바꿈, 남는 폭은 항목 열 */
body.jv #jvDockBj .bj-t{table-layout:fixed}
/* 2026-12-13 20261213124847_SELF: 1, 3, 5, 6열 너비(18, 34, 40, 46px)는 orchestra.js .bj-t 기본값과 같아 지움. 상태 열만 78px 로 줄임 */
body.jv #jvDockBj .bj-t th:nth-child(4){width:78px}
body.jv #jvDockBj .bj-t th,body.jv #jvDockBj .bj-t td{padding:3px 3px}
body.jv #jvDockBj .bj-t td:nth-child(4),body.jv #jvDockBj .bj-t th{white-space:normal;word-break:keep-all;overflow-wrap:anywhere}
/* 시작 '12-12 10:25', 걸린 시간 '1시간 23분' 이 nowrap 으로 칸을 10px 넘었음. 두 열 줄바꿈 허용 */
body.jv #jvDockBj .bj-t td:nth-child(5),body.jv #jvDockBj .bj-t td:nth-child(6){white-space:normal;overflow-wrap:anywhere}
body.jv #jvDockBj .bj-t td:nth-child(2){overflow-wrap:anywhere}
/* 2026-12-04 사용자 지시 'ORBIT 오른쪽 위 블랙홀, 끝난 실행 = 운석 → 별똥별처럼 흘러 블랙홀에 흡수'(V멍). 블랙홀 = 무대 안 오른쪽 위(칸 뒤), 운석 = 화면 전체 위층(누름 통과) */
#jvBH,#jvMet{display:none;pointer-events:none}
body.jv #jvBH{display:block;position:absolute;top:-104px;right:-104px;width:300px;height:300px;z-index:0;opacity:.34;filter:blur(.8px);pointer-events:auto}
body.jv #jvBH.hot{cursor:pointer} /* 2026-12-04 08:1x 사용자 지시 '선명할 필요 없음, 은은하게' */
body.jv.jvzoom #jvBH{opacity:.2}
body.jv #jvMet{display:block;position:fixed;inset:0;width:100vw;height:100vh;z-index:90}
/* 2026-12-07 사용자 지시 'ORBIT 에서 각 객체 사이를 점프해 다니는 일러스트 아이콘'(시안 5개 중 VM 로봇 선택): #jvHop = 무대 안, 객체(최대 z 210)보다 위, 누름 통과. 말풍선 = 앉은 객체 이름과 건수 */
#jvHop,#jvHopBub{display:none;pointer-events:none}
body.jv #jvHop{display:block;position:absolute;left:0;top:0;width:16px;height:16px;z-index:215;will-change:transform;filter:drop-shadow(0 1px 2px rgba(0,0,0,.45))} /* 2026-12-07 11:1x 사용자 '현재의 20% 사이즈, 1/5': 40 → 8px. 11:2x '너무 작음, 지금의 2배': 8 → 16px */
body.jv #jvHop svg{width:100%;height:100%;overflow:visible;transform-origin:50% 100%}
body.jv #jvHopBub{display:block;position:absolute;left:0;top:0;z-index:216;font-size:11px;font-weight:600;line-height:1.2;color:#fff;background:rgba(20,28,48,.88);border:1px solid color-mix(in srgb,var(--vm,#7c9cff) 60%,transparent);border-radius:9px;padding:3px 8px;white-space:nowrap;opacity:0;transition:opacity .18s}
.jvHopGlow{position:absolute;left:0;top:0;border-radius:50%;pointer-events:none;z-index:214;border:1.5px solid var(--vm,#7c9cff);box-shadow:0 0 12px var(--vm,#7c9cff),inset 0 0 8px var(--vm,#7c9cff)} /* 2026-12-07 핵에서 태어날 때 빛 고리 */
.jvHopDust{position:absolute;left:0;top:0;width:3px;height:3px;border-radius:50%;background:rgba(220,230,255,.75);pointer-events:none;z-index:214}
body.jv.jvzoom #jvHop,body.jv.jvzoom #jvHopBub{display:none}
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
/* 2026-12-08 사용자 지시 'pulse 모드에서 부하를 왼쪽 가운데 투명하게 세로로': 부하 띠 = 화면 왼쪽 세로 가운데 고정(왼쪽 위 jvDockRun, 왼쪽 아래 jvDockBj 사이), 배경, 테두리 없음. 항목은 위에서 아래로 한 줄씩. 종전(12-02) = 상단 VMO 글자와 Normal 단추 사이 가로. 12-08 위치 변경 = 지금 실행 중 칸이 보이면 그 아래, 없으면 왼쪽 맨 위(bandPlace) */
/* 2026-12-08 같은 날 사용자 지시 '글자 1/2, 가로 1줄을 만들고 그 가로줄에 5개의 항목이 scroll, 글자 더 흐릿하게, 가로 1줄은 3d 눌림으로 투명하게 보드': 보드 = 항목 1개 높이(16px)의 가로 한 줄 창.
   항목 5개(CPU, 여유 메모리, TCP, AI 주간, 실행 중)는 그 창 안에서 위아래로 넘어감(3초마다 다음 항목, 마우스를 올리면 멈춤, 휠로도 넘김, 항목 단위 맞춤).
   글자 = 이름 11px → 5.5px, 값 12px → 6px, 막대 54x5 → 27x2.5px. 글자 불투명도 .5(마우스를 올리면 .85). 보드 = 3D 눌림(안쪽 그림자, 아래 밝은 테두리) + 반투명 유리(흐림) */
/* 2026-12-08 같은 날 사용자 지시 '글자 크기를 지금보다 50% 크게, 3D 눌림 윤곽이 너무 잘 보임, 은은하게': 글자 5.5px → 8.25px, 6px → 9px. 눌림 = 테두리 .16 → .06, 안쪽 그림자 0 2px 4px .32 → 0 1px 3px .12, 밝은 선 .10/.08 → .05/.03 */
body.jv #jvBand.jvl{position:fixed;left:12px;top:var(--jvTop,48px);transform:scale(var(--jvBs,1));transform-origin:0 0;flex-direction:column;align-items:stretch;width:auto;min-width:150px;height:16px;padding:0 8px;gap:0;
  border:1px solid rgba(0,0,0,.06);border-bottom-color:rgba(255,255,255,.08);border-radius:6px;background:linear-gradient(180deg,rgba(0,0,0,.025),rgba(255,255,255,.02));-webkit-backdrop-filter:blur(6px) saturate(1.1);backdrop-filter:blur(6px) saturate(1.1);
  box-shadow:inset 0 1px 3px rgba(0,0,0,.12),inset 0 -1px 0 rgba(255,255,255,.05),0 1px 0 rgba(255,255,255,.03);overflow-x:hidden;overflow-y:auto;scroll-snap-type:y mandatory;scrollbar-width:none;z-index:70}
body.jv #jvBand.jvl::-webkit-scrollbar{display:none}
body.jv #jvBand.jvl .sp{display:none}
body.jv #jvBand.jvl .jvb{height:16px;flex:none;gap:4px;scroll-snap-align:start;opacity:.5;transition:opacity .2s}
body.jv #jvBand.jvl:hover .jvb{opacity:.85}
body.jv #jvBand.jvl .jvb s{font-size:8.25px;min-width:45px}
body.jv #jvBand.jvl .jvb b{font-size:9px;font-weight:500;min-width:45px;text-align:right}
body.jv #jvBand.jvl .jvb i{width:27px;height:2.5px}
/* 2026-12-10 사용자 지시 'PULSE 모드에서 부하 내역을 좌측 가운데에서 예전과 같이 상단 바로 올려서, 전체를 펼쳐서 한꺼번에, FONT 와 선을 투명하게 해서 은은하게':
   상단 바(VMO 제목, 음성 단추 뒤)에 가로로 항목 5개를 다 펼침(위로 흐르는 넘김 없음). 테두리, 배경 없음. 글자 불투명도 .45(마우스를 올리면 .8), 막대 = 옅은 선(바탕 .08, 값 .5) */
body.jv .top #jvBand.jvt{position:static;flex:1 1 auto;min-width:0;height:24px;padding:0 6px;gap:14px;border:none;background:transparent;box-shadow:none;z-index:auto;overflow:hidden;flex-direction:row;align-items:center}
body.jv .top #jvBand.jvt .sp{flex:0 0 4px}body.jv .top>#jvBand.jvt~.sp{flex:0 0 4px}
body.jv .top #jvBand.jvt>.jvb:first-child{margin-left:auto}
body.jv .top #jvBand.jvt .jvb{opacity:.45;transition:opacity .2s}body.jv .top #jvBand.jvt:hover .jvb{opacity:.8}
body.jv .top #jvBand.jvt .jvb s{font-size:10px}body.jv .top #jvBand.jvt .jvb b{font-size:11px;font-weight:500}
body.jv .top #jvBand.jvt .jvb i{width:36px;height:2px;background:rgba(128,128,128,.08)}body.jv .top #jvBand.jvt .jvb i u{opacity:.5}
#jvBand .jvdup{display:none!important}body.jv #jvBand.jvl .jvdup{display:flex!important}body.jv #jvBand.jvl.jvanim{scroll-snap-type:none}
/* 2026-12-03 사용자 지시: 상세 보기 방식 라디오(오른쪽 칸 / ZOOM). ZOOM = 고른 객체 안으로 확대해 들어가고, 안의 영역을 누르면 한 단계 더 확대, ZOOM OUT 으로 한 단계씩 나옴 */
#jvView{display:none}
body.jv .top #jvView{display:inline-flex;flex:none;align-items:center;gap:2px;padding:2px;border-radius:999px;border:1px solid var(--gxb,rgba(128,128,128,.35));font-size:11px;margin:0 4px}
#jvView label{display:inline-flex;align-items:center;gap:3px;padding:1px 8px 1px 6px;border-radius:999px;cursor:pointer;white-space:nowrap;color:var(--mut,var(--vscode-descriptionForeground))}
#jvView input{margin:0;accent-color:var(--acc,#3794ff)}
#jvView label:has(input:checked){color:inherit;background:color-mix(in srgb,var(--acc,#3794ff) 18%,transparent)}
#jvZb{display:none}
/* 2026-12-03 사용자 지시: ZOOM 안 상세 BOARD 디자인. 이동 막대 = 둥근 유리 막대 + 단계 점, 세계 = 유리 판 + 카드 격자, 확대 대상 = 떠오르는 카드 */
body.jv.jvzoom #jvZb{display:flex;position:fixed;left:var(--jvZx);right:var(--jvZx);top:var(--jvTop);height:34px;box-sizing:border-box;align-items:center;gap:4px;padding:0 10px 0 4px;z-index:62;font-size:12px;border-radius:999px;
  border:1px solid color-mix(in srgb,var(--acc,#3794ff) 30%,var(--gxb,rgba(128,128,128,.35)));background:linear-gradient(90deg,color-mix(in srgb,var(--acc,#3794ff) 10%,transparent),transparent),var(--jvBg,var(--vscode-editor-background,#808080));-webkit-backdrop-filter:blur(calc(var(--jvBlur,2px) + 6px));backdrop-filter:blur(calc(var(--jvBlur,2px) + 6px));box-shadow:0 10px 30px -18px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.07)}
#jvZb #jvZo{display:inline-flex;align-items:center;gap:5px;height:26px;padding:0 12px 0 9px;border-radius:999px;border:1px solid color-mix(in srgb,var(--acc,#3794ff) 50%,transparent);background:color-mix(in srgb,var(--acc,#3794ff) 18%,transparent);color:inherit;font:inherit;font-weight:600;letter-spacing:.4px;cursor:pointer;transition:background .2s,box-shadow .2s}
#jvZb #jvZo:hover{background:color-mix(in srgb,var(--acc,#3794ff) 30%,transparent);box-shadow:0 0 14px color-mix(in srgb,var(--acc,#3794ff) 45%,transparent)}
#jvZb #jvZo svg{transition:transform .2s}#jvZb #jvZo:hover svg{transform:translateX(-2px)}
#jvZb .zc{border:none;background:none;color:var(--acc,#3794ff);cursor:pointer;height:24px;padding:0 10px;border-radius:999px;font:inherit;max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;transition:background .2s}
#jvZb .zc:hover{background:color-mix(in srgb,var(--acc,#3794ff) 14%,transparent)}
#jvZb .zc:last-of-type{color:inherit;font-weight:600;cursor:default;background:color-mix(in srgb,var(--acc,#3794ff) 20%,transparent)}
#jvZb .zs{color:var(--mut,var(--vscode-descriptionForeground));opacity:.6}#jvZb .sp{flex:1}#jvZb .zl{color:var(--mut,var(--vscode-descriptionForeground));font-size:11px;white-space:nowrap}
#jvZb .zd{display:inline-flex;gap:4px;margin-right:10px}#jvZb .zd i{width:7px;height:7px;border-radius:50%;background:var(--g2,rgba(128,128,128,.3));transition:background .3s,box-shadow .3s}
#jvZb .zd i.on{background:var(--acc,#3794ff);box-shadow:0 0 8px color-mix(in srgb,var(--acc,#3794ff) 70%,transparent)}
/* 2026-12-03 사용자 지시: ZOOM IN·OUT 애니메이션. 은하 = 누른 객체 쪽으로 확대되며 흐려짐, 세계 = 객체 자리에서 커지며 나타남, 누른 자리 = 퍼지는 고리 */
body.jv #jvStage{transition:transform .55s cubic-bezier(.22,.8,.2,1),opacity .5s,filter .55s}
/* 2026-12-03 사용자 지시: 뒤 ORBIT 은하는 남김(1.45배 확대, 흐리게) · 세계는 화면 가운데 일부만 차지 */
body.jv.jvzoom{--jvZx:clamp(12px,9vw,170px);--jvZb:clamp(36px,7vh,80px)}
body.jv.jvzoom #jvStage{transform:scale(1.45);opacity:.42;filter:blur(2.5px) saturate(1.2);pointer-events:none}
.jvzr{position:fixed;z-index:80;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:50%;pointer-events:none;border:2px solid var(--acc,#3794ff);box-shadow:0 0 18px color-mix(in srgb,var(--acc,#3794ff) 60%,transparent);animation:jvZr .6s cubic-bezier(.2,.7,.3,1) forwards}
.jvzr.out{animation-name:jvZrO}
@keyframes jvZr{0%{transform:scale(.4);opacity:1}100%{transform:scale(9);opacity:0}}
@keyframes jvZrO{0%{transform:scale(9);opacity:0}40%{opacity:.8}100%{transform:scale(.4);opacity:0}}
.jvzw.jvzin{animation:jvZg .6s ease-out}
@keyframes jvZg{0%{box-shadow:0 0 0 1px var(--acc,#3794ff),0 0 40px color-mix(in srgb,var(--acc,#3794ff) 55%,transparent)}100%{box-shadow:0 14px 36px -18px rgba(0,0,0,.55)}}
#jvZb .zc.new{animation:jvZc .45s ease-out}
@keyframes jvZc{0%{opacity:0;transform:translateX(-8px)}100%{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){body.jv #jvStage{transition:none}.jvzr,.jvzw.jvzin,#jvZb .zc.new{animation:none}}
body.jv.jvzoom .jvsh,body.jv.jvzoom #jvHd{visibility:hidden}
body.jv .jvdock{transition:opacity .45s,filter .45s}body.jv.jvzoom .jvdock{opacity:.35;filter:blur(1.5px);pointer-events:none}
body.jv.jvzoom .jv-hint{opacity:0}
body.jv.jvzoom::before{content:"";position:fixed;inset:0;z-index:59;pointer-events:none;background:radial-gradient(ellipse at 50% 30%,color-mix(in srgb,var(--acc,#3794ff) 14%,transparent),transparent 62%),radial-gradient(ellipse at 85% 90%,color-mix(in srgb,var(--acc,#3794ff) 8%,transparent),transparent 50%);animation:jvZv .6s ease-out}
@keyframes jvZv{from{opacity:0}to{opacity:1}}
body.jv.jvzoom .pane.jvzw,body.jv.jvzoom .jvbs.jvzw{left:var(--jvZx);right:var(--jvZx);width:auto;top:calc(var(--jvTop) + 42px)!important;bottom:var(--jvZb);height:auto!important;z-index:61;padding:16px 18px 20px;border-radius:18px;
  border:1px solid color-mix(in srgb,var(--acc,#3794ff) 28%,var(--gxb,rgba(128,128,128,.35)));background:linear-gradient(160deg,color-mix(in srgb,var(--acc,#3794ff) 9%,transparent),transparent 45%),var(--jvBg,var(--vscode-editor-background,#808080));
  -webkit-backdrop-filter:blur(calc(var(--jvBlur,2px) + 8px));backdrop-filter:blur(calc(var(--jvBlur,2px) + 8px));box-shadow:0 30px 70px -30px rgba(0,0,0,.65),inset 0 1px 0 rgba(255,255,255,.06);scrollbar-width:thin}
body.jv.jvzoom .jvbs.jvzw:not(.jvzp){display:grid;grid-template-columns:repeat(auto-fit,minmax(min(460px,100%),1fr));align-content:start;gap:16px}
body.jv.jvzoom .jvbs.jvzw.jvzp{display:block}
.jvzw>.wrap,.jvzw>.dash{max-width:1500px;margin:0 auto}
.jvzw .jvzt{position:relative;cursor:zoom-in;border-radius:14px;transition:transform .22s cubic-bezier(.2,.8,.2,1),box-shadow .22s,background .22s;box-shadow:0 0 0 1px color-mix(in srgb,var(--acc,#3794ff) 12%,transparent)}
.jvzw .jvzt:hover{transform:translateY(-3px);background-color:color-mix(in srgb,var(--acc,#3794ff) 5%,transparent);box-shadow:0 0 0 1px color-mix(in srgb,var(--acc,#3794ff) 55%,transparent),0 16px 34px -18px color-mix(in srgb,var(--acc,#3794ff) 65%,transparent)}
.jvzw .jvzt::after{content:"";position:absolute;top:8px;right:8px;width:18px;height:18px;border-radius:50%;pointer-events:none;opacity:0;transform:scale(.6);transition:opacity .2s,transform .2s;
  background:color-mix(in srgb,var(--acc,#3794ff) 22%,transparent) url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%233794ff%27 stroke-width=%272.2%27 stroke-linecap=%27round%27%3E%3Ccircle cx=%2711%27 cy=%2711%27 r=%276%27/%3E%3Cpath d=%27M11 8.5v5M8.5 11h5M20 20l-4.6-4.6%27/%3E%3C/svg%3E") center/12px no-repeat}
.jvzw .jvzt:hover::after{opacity:1;transform:none}
.jvzw .jvzp>:not(.jvzp):not(.jvzf),.jvzw.jvzp>:not(.jvzp):not(.jvzf){display:none!important}
.jvzw .jvzp{max-height:none!important;overflow:visible!important}
.jvzw .jvzf{max-height:none!important;cursor:auto;border-radius:16px;padding:14px 16px;font-size:1.04em;background:color-mix(in srgb,var(--vscode-editor-background,#808080) 40%,transparent);
  box-shadow:0 0 0 1px color-mix(in srgb,var(--acc,#3794ff) 40%,transparent),0 22px 50px -26px rgba(0,0,0,.6)}.jvzw .jvzf>*{max-height:none!important}
.jvzw .jvzf h2,.jvzw .jvzf>h3{font-size:15px;letter-spacing:.2px}
.jvzw .jvzback{box-shadow:0 0 0 2px var(--acc,#3794ff),0 0 26px color-mix(in srgb,var(--acc,#3794ff) 55%,transparent)!important;transition:box-shadow 1.2s}
@media (prefers-reduced-motion:reduce){.jvzw .jvzt,.jvzw .jvzt:hover{transition:none;transform:none}body.jv.jvzoom::before{animation:none}}
@media (max-width:760px){body.jv.jvopen{--jvW:calc(100vw - 24px)!important}.jvb i{display:none}}
@media (prefers-reduced-motion:reduce){.jv-core::before,.jv-core::after,#jvMic.on svg{animation:none}}
`;
}

function button(T) {
  return `<button class="chip jvBtn" id="jvBtn" title="${T('PULSE 모드로 보기. 객체를 골라야 상세가 보이고 부하는 아래 띠에 계속 보임', 'Switch to Pulse view')}" aria-label="${T('PULSE 모드', 'Pulse view')}" aria-pressed="false"><span id="jvBtnL">Pulse</span></button><button class="ib" id="jvMic" title="${T('음성 명령. 누른 뒤 말함. 예: 사건 보여줘, 부하 알려줘, 요약, 닫아, 일반 모드', 'Voice command')}" aria-label="${T('음성 명령', 'Voice command')}" aria-pressed="false"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg></button>`;
}

function markup(T) {
  return `<div id="jvStage" aria-label="${T('PULSE 모드 객체', 'Pulse objects')}"><canvas id="jvBH" aria-hidden="true"></canvas><svg id="jvLines" aria-hidden="true"></svg><svg id="jvOrbitS" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none"><path id="jvOrbit"/></svg><div class="jv-core" id="jvCore" aria-hidden="true" title="${T('더블클릭: 은하 바꾸기(항목 → 메뉴 → 둘 다)', 'Double-click: switch galaxy (items → menu → both)')}">${VM_ICON}</div><div id="jvSky" role="group"></div><div id="jvRing" role="group" aria-label="${T('VM 기능', 'VM actions')}"></div><div id="jvHop" aria-hidden="true"></div><div id="jvHopBub" aria-hidden="true"></div><div class="jv-hint">${T('가운데 아이콘 더블클릭 = 은하 바꾸기(항목 → 메뉴 → 둘 다) · 끌면 회전, 휠로 거리 조절, 마우스를 올리면 회전 멈춤 · 항목 = 누르면 오른쪽에 칸 추가(여러 개), 다시 누르면 빼기, Esc 로 칸 닫기 · 궤도 = VM 기능(누른 뒤 다시 누르면 실행)', 'Double-click the center icon to switch galaxies (items → menu → both) · Drag to rotate, wheel to zoom, hover stops rotation · items = click to add a panel, click again to remove, Esc closes all · orbit = VM actions (click twice to run)')}</div></div>
<div id="jvHd" role="heading" aria-level="2"><b id="jvHdT"></b><span class="sp"></span><label title="${T('상세 창 배경 불투명도. 낮을수록 뒤 객체가 보임', 'Panel background opacity')}">${T('불투명도', 'Opacity')}<input type="range" id="jvA" min="0" max="100" step="5" aria-label="${T('상세 창 불투명도', 'Panel opacity')}"><span id="jvAv"></span></label><button class="ib" id="jvX" title="${T('전체 닫기(Esc)', 'Close all (Esc)')}" aria-label="${T('전체 닫기', 'Close all')}"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
<div class="jvdock" id="jvDockRun" aria-label="${T('지금 실행 중', 'Running now')}"><button class="ib jvdx" data-k="run" title="${T('왼쪽 칸 닫기(가운데 객체에서 다시 열 수 있음)', 'Hide (open again from the sphere)')}" aria-label="${T('지금 실행 중 칸 닫기', 'Hide Running now')}"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="jvdock" id="jvDockBj" aria-label="BATCH JOB"><button class="ib jvdx" data-k="bj" title="${T('왼쪽 칸 닫기(가운데 객체에서 다시 열 수 있음)', 'Hide (open again from the sphere)')}" aria-label="${T('BATCH JOB 칸 닫기', 'Hide BATCH JOB')}"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
<div id="jvBand" role="status" aria-label="${T('부하', 'Load')}"></div>
<div id="jvView" role="radiogroup" aria-label="${T('상세 보기 방식', 'Detail view')}" title="${T('객체를 눌렀을 때 상세 보기 방식', 'How a picked object opens')}"><label title="${T('오른쪽에 칸을 더해 봄(여러 개)', 'Add a panel on the right')}"><input type="radio" name="jvView" value="side">BOARD</label><label title="${T('그 객체 안으로 확대해 들어감. 안의 영역을 누르면 한 단계 더, Esc 또는 ZOOM OUT 으로 한 단계씩 나옴', 'Zoom into the object; click an area to zoom further, Esc or ZOOM OUT to step back')}"><input type="radio" name="jvView" value="zoom" checked>ZOOM</label></div>
<div id="jvZb" role="navigation" aria-label="${T('확대 단계', 'Zoom levels')}"></div>
<div id="jvVoice" role="status" aria-live="polite"><span id="jvVoiceT"></span><input id="jvCmd" placeholder="${T('명령 입력 후 Enter', 'Type a command, Enter')}" aria-label="${T('명령 입력', 'Command')}"><button class="ib" id="jvVoiceX" title="${T('닫기', 'Close')}" aria-label="${T('닫기', 'Close')}"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
<canvas id="jvMet" aria-hidden="true"></canvas>`;
}

// 웹뷰 안에서 도는 코드. orchestra.js 스크립트의 $, KO, vscode, show, cur, st00, aiWk, esc 를 씀
/* global JV_OBJS, JV_ALPHA, JV_MOTION, jvParse, $, KO, vscode, show, cur, st00, aiWk, esc */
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
  // 2026-12-03 사용자 지시: VM 기능 메뉴 중 VMO(현재 창)를 뺀 8개(18:58 VMA 추가) = 두 번째 회전 객체 그룹. 원천 = 상단 #vmiMenu 단추(같은 명령, 같은 아이콘, 같은 이름)
  //   돌고 있는 단추를 잘못 누르지 않게 첫 누름 = 고름(3초), 고른 단추를 다시 누름 = 메뉴와 같은 명령 실행. 마우스를 올리면 궤도 회전 멈춤
  // 2026-12-03 사용자 지시 변경(13:41): 두 번째 은하 → 처음 방식으로 되돌림. 같은 핵(#jvCore) 둘레 기울어진 궤도(기울기 RING_TILT, 반지름 = 항목 구 × RING_R)를
  //   항목 구와 같은 카메라(rotY, rotX)로 투영하고 구와 반대 방향(ringA)으로 돎. 끌기 회전과 휠 거리는 구와 같이 받음. 메뉴만 보일 때도 같은 모양(구만 숨김)
  const ring = $('jvRing'), orbit = $('jvOrbit'), RING_TILT = 1.12, RING_R = 1.32, RING_GROW = 1.3;
  let skyHold = false, cA = { x: 0, y: 0, r: 1 };
  const M = Array.prototype.slice.call(document.querySelectorAll('#vmiMenu .vmit')).filter(function (b) { return !!b.dataset.c; }) // 2026-12-03 20:0x 사용자 지시 'ORBIT 메뉴 순서도 VMO 메뉴와 같게' = VMO 포함 9개, VMO, VMW, VMU, VMA, 나머지
    .map(function (b) { const sv = b.querySelector('svg'), sp = b.querySelector('span'); return { c: b.dataset.c, svg: sv ? sv.outerHTML : '', t: b.dataset.en || (sp ? sp.textContent : b.dataset.c) }; });
  const MN = M.length; let ringA = 0, ringHold = false, armed = -1, armT = 0;
  ring.innerHTML = M.map(function (m, j) { return '<button class="jv-m" data-j="' + j + '" aria-pressed="false" title="' + esc(m.t) + (KO ? ' · 누른 뒤 3초 안에 다시 누르면 실행' : ' · click, then click again within 3s to run') + '">' + m.svg + '<b>' + esc(m.t) + '</b><span class="jv-mh">' + (KO ? '다시 누르면 실행' : 'click again to run') + '</span></button>'; }).join('');
  const mNodes = Array.prototype.slice.call(ring.querySelectorAll('.jv-m'));
  function ringPaint() { mNodes.forEach(function (n, j) { n.classList.toggle('arm', j === armed); n.setAttribute('aria-pressed', j === armed ? 'true' : 'false'); }); }
  function ringPt(a) { const x = Math.cos(a), z0 = Math.sin(a); return { x: x, y: -z0 * Math.sin(RING_TILT), z: z0 * Math.cos(RING_TILT) }; }
  // 2026-12-03 사용자 지시: 가운데 V 아이콘 더블클릭 = 은하 순환. 항목 은하(obj) → 메뉴 은하(menu) → 둘 다(both) → 항목.
  //   2026-12-03 21:3x 사용자 지시 'orbit 의 초기 모델은 기능과 메뉴가 같이 보이는 것으로': 처음 = 둘 다(both). 순환은 둘 다 → 항목 → 메뉴 → 둘 다
  //   자리 바뀜은 layout 이 gC(지금 크기)를 목표 크기로 부드럽게 옮김. 숨는 쪽(항목 구 또는 궤도)은 흐려지고, 항목만일 때 궤도는 핵으로 줄어듦(CSS)
  const GM = ['obj', 'menu', 'both']; let gm = 'both', gC = null, gT = 0, gMove = false;
  function setGm(v) { gm = GM.indexOf(v) >= 0 ? v : 'both'; GM.forEach(function (k) { document.body.classList.toggle('jvgm-' + k, gm === k); }); if (gm === 'obj' && armed >= 0) { armed = -1; ringPaint(); } gT = performance.now(); wake(); }
  // 2026-12-07 사용자 지시 '최초 은하를 복합은하로 할지도 설정에서 선택': VM 설정 orbitGalaxy(both 복합, obj 항목, menu 메뉴). 순환은 그대로
  setGm((window.JV_CFG && window.JV_CFG.galaxy) || 'both'); window.jvSetGm = setGm;

  // pan = 거리 1 기준 자리 → 화면 자리 이동값. null = 가운데 기준(창 크기, 칸 열림이 바뀌어도 가운데로 따라감)
  let pan = null, dockRes = 0, galLeft = 0;
  function panXY(w, h) { return pan || { x: w * (1 - dist) / 2, y: h * (1 - dist) / 2 }; }
  // 마우스 자리(cx, cy = 화면 좌표)가 확대 전후 같은 자리에 머물게 pan 을 옮김. 거리 1 로 돌아오면 가운데 기준으로 되돌림
  function zoomAt(nd, mx, my) {
    const r = stage.getBoundingClientRect(), w = stage.clientWidth, h = stage.clientHeight; const p0 = panXY(w, h); const k = nd / dist; const px = mx - r.left, py = my - r.top;
    dist = nd; pan = Math.abs(nd - 1) < 0.035 ? null : { x: px - (px - p0.x) * k, y: py - (py - p0.y) * k };
  }
  function panelW() { return Math.min(1100, Math.round(window.innerWidth * 0.62)); }
  let jvFz = 1; // 2026-12-04 지금 글자 배율(시험, 확인용)
  function layout() {
    let fz = 1; const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
    const open = document.body.classList.contains('jvopen') && window.innerWidth > 760;
    // 2026-12-03 사용자 지시: 왼쪽 고정 칸(지금 실행 중, BATCH JOB) 자리(dockRes)는 비우고 그 오른쪽 가운데에 놓음
    //   휠 확대·축소 = 마우스 자리 기준. 여기서는 거리 1 기준 자리를 정하고, 화면 자리 = pan + 기준 자리 × dist(zoomAt 이 pan 을 정함)
    const Wa = Math.max(240, open ? w - panelW() - 24 : w);
    const L0 = Math.min(dockRes, Math.max(0, Wa - 480)), Wb = Wa - L0;
    // S = 가장 바깥 반지름(좌우 글자 여백 260). 항목만 = 구 S, 궤도는 핵으로 줄어듦. 메뉴만·둘 다 = 같은 모양(궤도 S, 구 S / RING_R)
    const S = Math.max(70, Math.min((Wb - 260) / 2.2, h * 0.4, Wb * 0.36));
    // 2026-12-03 사용자 지시 '메뉴 항목 서클을 더 크게 해서 겹쳐 보이는 것을 줄임': 메뉴 궤도 반지름 = S × RING_GROW(1.3). 화면 밖으로 나가지 않게 좌우(글자 여백 100씩)와 위아래(40씩) 안으로 자름. 항목 구 크기는 그대로
    // 2026-12-04 사용자 지시 'ORBIT 객체를 가운데에서 왼쪽으로 조금'(오른쪽 위 블랙홀과 겹침 줄임): 오른쪽 칸이 없을 때 폭의 6%, 90px 까지 왼쪽
    // 2026-12-04 사용자 지시 'ORBIT 모드에서 스크롤로 크기를 축소/확대 할때 은하의 핵과 객체들 폰트사이즈도 동기화. BOARD 가 표기될 때 왼쪽으로 축소된 형태에서도 같이 축소'
    //   글자 배율 fz = 휠 거리(dist) × (지금 바깥 반지름 S ÷ 오른쪽 칸 없을 때 S). 핵(scale)과 객체(transform scale)에 곱함. 0.45~2 사이로 자름(읽을 수 있는 크기)
    const L0f = Math.min(dockRes, Math.max(0, Math.max(240, w) - 480)), Wbf = Math.max(240, w) - L0f; const Sf = Math.max(70, Math.min((Wbf - 260) / 2.2, h * 0.4, Wbf * 0.36));
    let cx = L0 + Wb / 2 - (open ? 0 : Math.min(90, Wb * 0.06)), cy = h / 2, R = gm === 'obj' ? S : S / RING_R, R2 = gm === 'obj' ? S * 0.3 : Math.max(S, Math.min(S * RING_GROW, (Wb - 200) / 2, h / 2 - 40));
    { const now = performance.now(), tg = { cx: cx, cy: cy, R: R, R2: R2, fz: S / Sf }; const a = !gC || (reduce && !JV_MOTION.layoutAnim) ? 1 : Math.min(1, Math.max(0, now - (gT || now)) / 140); gT = now; if (!gC) gC = Object.assign({}, tg); gMove = false;
      Object.keys(tg).forEach(function (k) { gC[k] += (tg[k] - gC[k]) * a; if (Math.abs(tg[k] - gC[k]) > 0.5) gMove = true; else gC[k] = tg[k]; });
      cx = gC.cx; cy = gC.cy; R = gC.R; R2 = gC.R2; fz = gC.fz; }
    { const pz = panXY(w, h); cx = pz.x + cx * dist; cy = pz.y + cy * dist; R *= dist; R2 *= dist; }
    fz = Math.max(0.45, Math.min(2, fz * dist)); jvFz = fz; core.style.scale = fz.toFixed(3); window.jvFz = fz; /* 2026-12-07 점프 로봇 크기도 같은 배율(hopClient) */
    cA = { x: cx, y: cy, r: R }; const gl = cx - Math.max(R * 1.35, gm === 'obj' ? 0 : R2 * 1.2) - 60; if (Math.abs(gl - galLeft) > 4) { galLeft = gl; try { dockLater(); } catch (x) { } }
    const sy = Math.sin(rotY), cyy = Math.cos(rotY), sx = Math.sin(rotX), cxx = Math.cos(rotX);
    core.style.left = cx + 'px'; core.style.top = cy + 'px'; let fz0 = fz;
    for (let i = 0; i < N; i++) {
      const p = P[i]; const x1 = p.x * cyy - p.z * sy; const z1 = p.x * sy + p.z * cyy; const y2 = p.y * cxx - z1 * sx; const z2 = p.y * sx + z1 * cxx;
      const f = 1 / (1 - z2 * 0.28); const X = cx + x1 * R * f, Y = cy + y2 * R * f; const k = (z2 + 1) / 2;
      const n = nodes[i]; const on1 = sels.indexOf(i) >= 0; const s = (0.72 + 0.38 * k) * (on1 ? 1.12 : 1) * fz0;
      n.style.transform = 'translate3d(' + X.toFixed(1) + 'px,' + Y.toFixed(1) + 'px,0) translate(-50%,-50%) scale(' + s.toFixed(3) + ')';
      n.style.opacity = (on1 ? 1 : 0.32 + 0.68 * k).toFixed(2); n.style.zIndex = String(Math.round(110 + z2 * 100));
      const l = lns[i]; l.setAttribute('x1', cx.toFixed(1)); l.setAttribute('y1', cy.toFixed(1)); l.setAttribute('x2', X.toFixed(1)); l.setAttribute('y2', Y.toFixed(1)); l.style.opacity = (0.08 + 0.5 * k * k).toFixed(2);
    }
    // VM 기능 궤도: 항목 구와 같은 카메라(rotY, rotX)로 투영, 궤도 위 같은 간격, 구와 반대 방향(ringA)
    const pj = function (p) { const x1 = p.x * cyy - p.z * sy; const z1 = p.x * sy + p.z * cyy; const y2 = p.y * cxx - z1 * sx; const z2 = p.y * sx + z1 * cxx; const f = 1 / (1 - z2 * 0.22); return { X: cx + x1 * R2 * f, Y: cy + y2 * R2 * f, z: z2 }; };
    let d = ''; for (let a = 0; a <= 48; a++) { const q = pj(ringPt(a / 48 * Math.PI * 2)); d += (a ? 'L' : 'M') + q.X.toFixed(1) + ' ' + q.Y.toFixed(1); } orbit.setAttribute('d', d);
    for (let j = 0; j < MN; j++) {
      const q = pj(ringPt(ringA + j * Math.PI * 2 / MN)); const k = (q.z + 1) / 2; const n = mNodes[j]; const s = (0.7 + 0.36 * k) * (j === armed ? 1.12 : 1) * fz0;
      n.style.transform = 'translate3d(' + q.X.toFixed(1) + 'px,' + q.Y.toFixed(1) + 'px,0) translate(-50%,-50%) scale(' + s.toFixed(3) + ')';
      n.style.opacity = (j === armed ? 1 : 0.3 + 0.7 * k).toFixed(2); n.style.zIndex = String(Math.round(110 + q.z * 100));
    }
  }
  function angDiff(a, b) { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; }
  function tick(t) {
    raf = 0; if (!on || document.visibilityState === 'hidden') return;
    const dt = lastT ? Math.min(64, t - lastT) : 16; lastT = t; let more = false; jvTickN++;
    // 2026-12-08 사용자 'Pulse 의 회전이 보이지 않습니다': 마우스 올림 멈춤(skyHold, ringHold)은 pointerout 을 못 받으면(단추가 숨거나 옮겨짐, 창 밖으로 바로 나감) 남아서 회전이 멈춘 채로 있었음. 마우스가 실제로 단추 위에 없으면 풂
    if (skyHold && !sky.querySelector('.jv-n:hover')) skyHold = false; if (ringHold && !ring.querySelector('.jv-m:hover')) ringHold = false;
    if (tgY != null) {
      const dy = angDiff(rotY, tgY), dx = tgX - rotX; const a = reduce && !JV_MOTION.focusAnim ? 1 : Math.min(1, dt / 160);
      rotY += dy * a; rotX += dx * a; if (Math.abs(dy) < 0.002 && Math.abs(dx) < 0.002) { rotY = tgY; rotX = tgX; tgY = tgX = null; } else more = true;
    } else if (!drag && !sels.length) { if (t > idleAt && !skyHold && (!reduce || JV_MOTION.spin)) rotY += dt * 0.00012; more = true; } // 2026-12-02 수정: 선택 해제 뒤 대기(idleAt) 중에도 루프를 이어야 회전이 다시 시작됨
    // 2026-12-08 15:1x 사용자 '회전 원인을 확실하게': 실제 창 기록(pulse_diag.json) = 움직임 줄이기 켜짐(reduce true, body vscode-reduce-motion), 막는 조건 0개. 자동 회전은 움직임 줄이기와 관계없이 돎(한 바퀴 52초). 확대 고리, 운석 같은 효과는 그대로 끔
    if (MN && (!reduce || JV_MOTION.ring) && !ringHold && armed < 0 && !drag && !sels.length && t > idleAt) { ringA -= dt * 0.0002; more = true; } // 궤도 = 구와 반대 방향
    // 2026-12-07 사용자 '마우스를 클릭하거나 회전을 멈추는 상황이 되면 캐릭터가 돌아다니는 것도 멈추도록': 구 회전이 멈추는 조건(끌기, 고른 칸, 마우스 올림, 고른 메뉴, 고른 객체로 돌아가는 중, 선택 해제 뒤 대기)을 점프 로봇(hopClient)에 알림
    window.jvHold = !!(drag || sels.length || skyHold || ringHold || armed >= 0 || tgY != null || t <= idleAt);
    layout(); if (more || drag || gMove) loop();
  }
  function loop() { if (!raf && on) raf = requestAnimationFrame(tick); }
  // 2026-12-08 사용자 '회전을 하지 않네요, 원인을 확실하게': 실제 창의 회전 조건 값을 2초마다 VM 에 보냄(.vibe/orch/pulse_diag.json, 바뀔 때 pulse_diag.jsonl). 화면 밖 시험으로는 재현되지 않아 실제 값으로 원인을 가림
  let jvTickN = 0, jvDiagT = performance.now(), jvDiagN = 0;
  setInterval(function () { if (!on) return; const now = performance.now(); try { const ask = document.getElementById('jvAsk');
    vscode.postMessage({ type: 'orch:jvDiag', d: { vis: document.visibilityState, focus: document.hasFocus(), reduce: reduce, raf: !!raf, ticks: jvTickN - jvDiagN, gapMs: Math.round(now - jvDiagT), rotY: Number(rotY.toFixed(3)), ringA: Number(ringA.toFixed(3)), sels: sels.slice(), drag: !!drag, skyHold: skyHold, ringHold: ringHold, armed: armed, tgY: tgY == null ? null : Number(Number(tgY).toFixed(3)), idleIn: Math.round(idleAt - now), gm: gm, view: view, zoomed: zI, dist: Number(dist.toFixed(3)), body: document.body.className, stage: [stage.clientWidth, stage.clientHeight], n0: nodes[0] ? nodes[0].style.transform : '', hover: !!document.querySelector('.jv-n:hover,.jv-m:hover'), ask: !!(ask && ask.classList.contains('on')) } }); } catch (e) { } jvDiagN = jvTickN; jvDiagT = now; }, 2000);
  function wake() { lastT = 0; loop(); }

  // 고른 객체를 앞쪽 가운데로 돌림
  // 앞쪽에 오되 가운데 VM 아이콘을 가리지 않게 아이콘 아래(화면 y 0.42)에 둠
  function face(i) { if (gm === 'menu') setGm('both'); const p = P[i]; tgY = Math.atan2(p.x, p.z); const z1 = Math.sqrt(p.x * p.x + p.z * p.z); tgX = Math.atan2(p.y, z1) - Math.asin(0.42); wake(); }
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
    if (dockHid(o.k)) { const pb = document.createElement('button'); pb.className = 'sec jvsp'; pb.textContent = KO ? '왼쪽 고정' : 'Pin left'; pb.title = KO ? '왼쪽 고정 칸으로 다시 보이기' : 'Show in the left dock again';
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
  show = function (t) { show0(t); if (!on || syncing) return; const c = cur; const j = O.findIndex(function (o) { return o.tab === c; });
    if (zI >= 0) { if (j >= 0 && j !== zI) zOpen(j); return; } // ZOOM 중이면 그 객체 세계로 바꿈
    if (!sels.length) return; if (j >= 0 && !isSel(j)) pick(j); };

  // 2026-12-03 사용자 지시: 상세 보기 방식 ZOOM(프레지 방식). 객체를 누르면 그 객체 세계로 확대해 들어감(단계 1).
  //   세계 안에서 테두리가 보이는 영역을 누르면 그 영역만 남기고 한 단계 더 확대(최대 7단계). ZOOM OUT, Esc, Backspace, 마우스 뒤로 단추 = 한 단계 나옴.
  //   내용 이동은 오른쪽 칸과 같은 mkSlot/rmSlot(탭 화면 또는 상황판 영역 상자). 기존 오른쪽 칸 방식은 그대로
  let view = 'zoom', zI = -1, zPath = [], zFrom = null, zPend = null, zKn = 0; const zb = $('jvZb');
  const ZSKIP = /^(SCRIPT|STYLE|TEMPLATE|BUTTON|INPUT|SELECT|TEXTAREA|LABEL|A|BR|HR|svg|SVG)$/, ZLEAF = /^(TABLE|PRE|CANVAS|svg|SVG|SELECT|TEXTAREA)$/;
  function zKids(c) { // c 안의 확대 대상. 보이는 자식이 하나뿐이면 그 안으로 내려가 찾음(4단까지)
    for (let d = 0; d < 4 && c; d++) {
      if (ZLEAF.test(c.tagName)) return [];
      const k = Array.prototype.filter.call(c.children, function (e) { return !ZSKIP.test(e.tagName) && !e.hidden && e.offsetHeight >= 36 && e.offsetWidth >= 80; });
      if (k.length !== 1) return k.length >= 2 ? k : [];
      c = k[0];
    }
    return [];
  }
  function zMark() {
    Array.prototype.forEach.call(document.querySelectorAll('.jvzt'), function (e) { e.classList.remove('jvzt'); }); zKn = 0;
    if (zI < 0 || zPath.length >= 7) return; const k = zKids(zPath[zPath.length - 1]); zKn = k.length; k.forEach(function (e) { e.classList.add('jvzt'); });
  }
  function zName(e) {
    const h = e.matches('h1,h2,h3,h4,summary,legend') ? e : e.querySelector('h1,h2,h3,h4,summary,legend'); let t = '';
    if (h) { t = Array.prototype.filter.call(h.childNodes, function (n) { return n.nodeType === 3; }).map(function (n) { return n.textContent; }).join(' '); if (!t.trim()) t = h.textContent; }
    if (!String(t).trim()) t = e.getAttribute('aria-label') || e.title || e.textContent || '';
    t = String(t).replace(/\s+/g, ' ').trim(); return t.length > 34 ? t.slice(0, 33) + '…' : (t || '…');
  }
  function zBar(grow) {
    if (zI < 0) { zb.innerHTML = ''; return; }
    const cr = [KO ? '전체' : 'All', O[zI].en].concat(zPath.slice(1).map(zName));
    zb.innerHTML = '<button id="jvZo" title="' + (KO ? '한 단계 나옴(Esc)' : 'Step back (Esc)') + '"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>ZOOM OUT</button>'
      + cr.map(function (t, k) { return (k ? '<span class="zs">›</span>' : '') + '<button class="zc' + (grow && k === cr.length - 1 ? ' new' : '') + '" data-z="' + k + '">' + esc(t) + '</button>'; }).join('')
      + '<span class="sp"></span><span class="zd" aria-hidden="true">' + [1, 2, 3, 4, 5, 6, 7].slice(0, Math.max(zPath.length + (zKn ? 1 : 0), 2)).map(function (k) { return '<i' + (k <= zPath.length ? ' class="on"' : '') + '></i>'; }).join('') + '</span><span class="zl">' + (KO ? '단계 ' + zPath.length + ' · ' + (zKn ? '테두리가 보이는 영역을 누르면 더 확대' : '더 확대할 영역 없음') : 'Level ' + zPath.length + ' · ' + (zKn ? 'click an outlined area to zoom in' : 'no deeper level')) + '</span>';
  }
  function zApply() { // 경로 표시: 확대한 영역(.jvzf)과 그 조상(.jvzp)만 보이고 나머지 형제는 숨김
    const w = zPath[0]; if (!w) return;
    Array.prototype.forEach.call(w.querySelectorAll('.jvzp,.jvzf'), function (x) { x.classList.remove('jvzp', 'jvzf'); }); w.classList.remove('jvzp');
    if (zPath.length < 2) return; const f = zPath[zPath.length - 1]; f.classList.add('jvzf');
    for (let p = f.parentElement; p; p = p.parentElement) { p.classList.add('jvzp'); if (p === w) break; }
  }
  // FLIP: r0(이전 자리)에서 지금 자리로 크기와 위치를 옮기며 보임
  function zFlip(el, r0, op, ms) {
    if ((reduce && !JV_MOTION.zoomAnim) || !r0 || !r0.width) return; const r1 = el.getBoundingClientRect(); if (!r1.width) return;
    const s = Math.max(0.04, r0.width / r1.width); ms = ms || 520;
    el.style.transition = 'none';
    // 크기가 거의 같으면(이미 넓은 영역) 움직임이 안 보이므로 가운데 기준 0.9배(들어감) 또는 1.06배(나옴)에서 시작
    if (Math.abs(s - 1) < 0.08 && Math.abs(r0.top - r1.top) < 40) { el.style.transformOrigin = '50% 30%'; el.style.transform = 'scale(' + (op != null ? 0.9 : 1.06) + ')'; }
    else { el.style.transformOrigin = '0 0'; el.style.transform = 'translate(' + (r0.left - r1.left).toFixed(1) + 'px,' + (r0.top - r1.top).toFixed(1) + 'px) scale(' + s.toFixed(4) + ')'; }
    if (op != null) el.style.opacity = String(op);
    void el.offsetWidth;
    el.style.transition = 'transform ' + ms + 'ms cubic-bezier(.22,.8,.2,1), opacity ' + Math.round(ms * 0.8) + 'ms ease-out'; el.style.transform = ''; el.style.opacity = '';
    clearTimeout(el._zt); el._zt = setTimeout(function () { el.style.transition = el.style.transformOrigin = ''; }, ms + 40);
  }
  function zRing(x, y, out) { if ((reduce && !JV_MOTION.zoomRing) || x == null) return; const r = document.createElement('div'); r.className = 'jvzr' + (out ? ' out' : ''); r.style.left = x + 'px'; r.style.top = y + 'px'; document.body.appendChild(r); setTimeout(function () { if (r.parentNode) r.parentNode.removeChild(r); }, 700); }
  function zCtr(r) { return r ? [r.left + r.width / 2, r.top + r.height / 2] : [null, null]; }
  function zOpen(i) {
    if (i < 0 || i >= N) return;
    if (zPend) { clearTimeout(zPend.t); zPend.fin(); zPend = null; }
    if (sels.length) { sels.slice().forEach(rmSlot); sels = []; paintSel(); }
    const from = nodes[i].getBoundingClientRect(); const was = zI >= 0;
    if (was) zShut(true);
    if (!was) { const sr = stage.getBoundingClientRect(); stage.style.transformOrigin = (from.left + from.width / 2 - sr.left).toFixed(0) + 'px ' + (from.top + from.height / 2 - sr.top).toFixed(0) + 'px'; zFrom = from; }
    zI = i; mkSlot(i); const s = slots[i]; if (!s || !s.body) { rmSlot(i); zI = -1; return; }
    syncing = true; try { show(O[i].tab || 'board'); } finally { syncing = false; }
    const w = s.body; w.classList.add('jvzw'); w.style.top = w.style.height = ''; zPath = [w];
    document.body.classList.add('jvzoom'); setW(); w.scrollTop = 0;
    const c = zCtr(from); zRing(c[0], c[1], false);
    w.classList.remove('jvzin'); void w.offsetWidth; w.classList.add('jvzin');
    zFlip(w, was ? null : from, 0.1, 620); zMark(); zBar(true); refresh(true);
  }
  function zIn(e, ev) {
    if (zI < 0 || !e) return; const w = zPath[0]; const r0 = e.getBoundingClientRect();
    zRing(ev ? ev.clientX : null, ev ? ev.clientY : null, false);
    zPath.push(e); zApply(); w.scrollTop = 0; zFlip(e, r0, 0.5, 480); zMark(); zBar(true);
  }
  function zOut() {
    if (zI < 0) return;
    if (zPath.length <= 1) { zShut(false); return; }
    const w = zPath[0], e = zPath.pop(); const r0 = e.getBoundingClientRect(); zApply(); zMark(); zBar(false);
    try { e.scrollIntoView({ block: 'nearest' }); } catch (x) { }
    zFlip(e, r0, null, 460); const c = zCtr(e.getBoundingClientRect()); zRing(c[0], c[1], true);
    e.classList.add('jvzback'); setTimeout(function () { e.classList.remove('jvzback'); }, 900); if (w) w.focus && w.focus();
  }
  function zTo(lv) { if (zI < 0 || lv >= zPath.length) return; if (lv <= 0) { zShut(false); return; } zPath.length = lv + 1; zOut(); }
  function zShut(now) {
    if (zI < 0) return; const i = zI, s = slots[i], w = s && s.body;
    zPath = w ? [w] : []; zApply(); zPath = []; zI = -1; zMark(); zBar();
    document.body.classList.remove('jvzoom');
    const fin = function () { if (w) { w.classList.remove('jvzw', 'jvzin'); w.style.transform = w.style.opacity = w.style.transition = w.style.transformOrigin = ''; } if (slots[i] === s) rmSlot(i); };
    if (now || (reduce && !JV_MOTION.zoomAnim) || !w || !zFrom) { fin(); return; }
    const r1 = w.getBoundingClientRect(); const sc = Math.max(0.04, zFrom.width / (r1.width || 1));
    w.style.transformOrigin = '0 0'; w.style.transition = 'transform .46s cubic-bezier(.5,0,.75,0), opacity .42s ease-in';
    w.style.transform = 'translate(' + (zFrom.left - r1.left).toFixed(1) + 'px,' + (zFrom.top - r1.top).toFixed(1) + 'px) scale(' + sc.toFixed(4) + ')'; w.style.opacity = '0';
    const c = zCtr(zFrom); setTimeout(function () { zRing(c[0], c[1], true); }, 260);
    zPend = { fin: fin, t: setTimeout(function () { zPend = null; fin(); const n = nodes[i]; if (n) n.focus(); }, 480) };
    idleAt = performance.now() + 1500; wake();
  }
  function zHeal() { // 내용이 다시 그려져 확대한 영역이 사라지면 같은 id 로 다시 찾고, 없으면 그 단계에서 나옴
    if (zI < 0) return; const w = zPath[0]; let cut = -1;
    for (let k = 1; k < zPath.length; k++) { if (w.contains(zPath[k])) continue; const id = zPath[k].id; const n = id ? document.getElementById(id) : null; if (n && w.contains(n)) zPath[k] = n; else { cut = k; break; } }
    if (cut > 0) { zPath.length = cut; zApply(); zBar(false); }
    if (cut > 0 || !w.querySelector('.jvzt') || zPath.length > 1) { zApply(); zMark(); }
  }
  function openObj(i) { if (view === 'zoom') { if (zI === i) zShut(false); else zOpen(i); } else if (isSel(i)) drop(i); else pick(i); }
  function setView(v, save) {
    view = v === 'zoom' ? 'zoom' : 'side'; Array.prototype.forEach.call(document.querySelectorAll('#jvView input'), function (r) { r.checked = r.value === view; });
    if (view === 'zoom') close(); else zShut(true);
    if (save) { try { vscode.setState(Object.assign({}, st00(), { jvView2: view })); } catch (e) { } }
  }
  $('jvView').addEventListener('change', function (e) { if (e.target && e.target.name === 'jvView') setView(e.target.value, true); });
  zb.addEventListener('click', function (e) { const b = e.target.closest && e.target.closest('button'); if (!b) return; if (b.id === 'jvZo') zOut(); else zTo(Number(b.dataset.z)); });
  document.addEventListener('click', function (e) {
    if (zI < 0 || !e.target || !e.target.closest) return; const w = zPath[0]; const t = e.target.closest('.jvzt'); if (!w || !t || !w.contains(t)) return;
    for (let x = e.target; x && x !== t; x = x.parentElement) { if (/^(BUTTON|A|INPUT|SELECT|TEXTAREA|LABEL|SUMMARY|OPTION)$/.test(x.tagName) || x.isContentEditable || x.getAttribute('role') === 'button' || x.onclick || getComputedStyle(x).cursor === 'pointer') return; }
    if (window.getSelection && String(window.getSelection())) return; // 글자를 고르는 중이면 확대 안 함
    e.preventDefault(); zIn(t, e);
  });
  document.addEventListener('mouseup', function (e) { if (zI >= 0 && e.button === 3) { e.preventDefault(); zOut(); } });

  // 건수와 상태 색
  function num(s) { const m = String(s || '').replace(/,/g, '').match(/\d+/); return m ? Number(m[0]) : 0; }
  function stat(o) {
    if (o.kind === 'srv') { const ks = Array.prototype.slice.call(document.querySelectorAll('#bSrv .kpi')); if (!ks.length) return { t: '', l: '' };
      const up = ks.filter(function (k) { return k.classList.contains('up'); }).length; const dn = ks.some(function (k) { return k.classList.contains('down'); }); const ls = ks.some(function (k) { return k.classList.contains('listen'); });
      return { t: up + '/' + ks.length, l: dn ? 'bad' : ls ? 'warn' : 'ok' }; }
    if (o.kind === 'note') { const nd = $('bNeed'); const n = nd && !nd.hidden ? nd.querySelectorAll('.nr').length : 0; const eg = $('bEng'); const ne = eg && !eg.hidden ? Math.max(1, eg.querySelectorAll('.nr').length) : 0; const lg = $('bLong'); const nl = lg && !lg.hidden ? lg.querySelectorAll('.nr').length : 0;
      const t = n + ne + nl; /* 2026-12-08 Overview 알림 칸(bNote) 뺌, 긴 대화(bLong) 더함 */ return { t: t ? String(t) : '', l: n ? 'bad' : ne || nl ? 'warn' : t ? 'acc' : '' }; }
    if (o.kind === 'log') { const a = $('dbe'), b = $('dfe'); const st = [a, b].map(function (d) { return d ? (d.className.match(/\b(up|listen|down)\b/) || [])[1] || '' : ''; });
      return { t: st.map(function (s, i) { return (i ? 'FE ' : 'BE ') + (s === 'up' ? 'ON' : s === 'down' ? 'OFF' : s === 'listen' ? '…' : '-'); }).join(' '), l: st.indexOf('down') >= 0 ? 'bad' : st.indexOf('listen') >= 0 ? 'warn' : st[0] === 'up' && st[1] === 'up' ? 'ok' : '' }; }
    if (!o.cnt) return { t: '', l: '' };
    const e = [].concat(o.cnt).map(function (id) { return $(id); }).find(function (x) { return x && x.style.display !== 'none' && !(x.closest('[hidden]')) && String(x.textContent || '').trim(); }); if (!e) return { t: '', l: '' }; // 건수 칸 여러 개 = 앞에서부터 보이는 칸
    const tx = String(e.textContent || '').trim(); if (!tx) return { t: '', l: '' };
    if (o.raw) return { t: tx.length > 18 ? tx.slice(0, 17) + '…' : tx, l: num(tx) ? o.lvl : '', tip: String(e.title || '') }; // 사용자 지시 R542: 숫자 묶음(0/0/0)의 항목 이름은 원본 칸 title 에 있음
    const n = num(tx); return { t: n ? String(n) : '', l: n ? o.lvl : '' };
  }
  function refresh(force) {
    if (!on) return; const t = Date.now(); if (!force && t - refT < 1200) return; refT = t; if (zI >= 0 && !force) zHeal();
    O.forEach(function (o, i) { const s = stat(o); const n = nodes[i]; const c = n.querySelector('.jv-c'); if (c.textContent !== s.t) c.textContent = s.t; if (n.dataset.l !== s.l) n.dataset.l = s.l;
      const tt = s.tip || s.t; n.title = (KO ? o.ko : o.en) + (tt ? ' · ' + tt : '');
      const sl = slots[i]; if (sl) { const sc = sl.hd.querySelector('.jv-c'); if (sc.textContent !== s.t) sc.textContent = s.t; sl.hd.dataset.l = s.l; const ht = s.tip ? n.title : ''; if (sl.hd.title !== ht) sl.hd.title = ht; } });
    const rb = band.querySelector('.jvb[data-k=run]'); if (rb) { const r = num(($('bRunN') || {}).textContent); rb.querySelector('b').textContent = String(r) + (KO ? '건' : ''); rb.dataset.c = r ? '' : 'na'; }
  }
  setInterval(function () { if (on && document.visibilityState !== 'hidden') refresh(false); }, 1500);

  // 부하 띠. aLoad(d) 가 부름. 기준 = 상황판 부하 고리와 같음
  function bar(lbl, val, pct, c, tip, id) { return '<span class="jvb"' + (id ? ' data-k="' + id + '"' : '') + ' data-c="' + c + '" title="' + esc(tip || '') + '"><s>' + lbl + '</s><b>' + val + '</b>' + (pct == null ? '' : '<i><u style="width:' + Math.max(0, Math.min(100, pct)).toFixed(0) + '%"></u></i>') + '</span>'; }
  // 2026-12-08 사용자 지시 '가로 1줄에 5개 항목이 scroll': PULSE 부하 보드(jvl) = 한 줄 창 안에서 3초마다 다음 항목(마우스를 올리면 멈춤). 휠로 넘긴 자리는 bIdx 로 따라감. 값을 다시 그려도 보던 항목 유지
  let bIdx = 0, bHover = false, bScrollT = 0;
  band.addEventListener('mouseenter', function () { bHover = true; });
  band.addEventListener('mouseleave', function () { bHover = false; });
  function bandH() { const e = band.querySelector('.jvb'); return (e && e.offsetHeight) || band.clientHeight; } // 항목 높이(보드 안쪽 높이는 테두리만큼 작음)
  // 2026-12-08 사용자 지시 '부하현황을 자연스럽게 위로 스크롤': 항상 위로만 흐름. 끝에 첫 항목 사본(.jvdup)을 두고, 사본까지 올라가면 보이지 않게 처음 자리(0)로 돌림(종전 = 마지막 다음 처음으로 거꾸로 뛰어내림).
  //   이동 = 0.7초 부드러운 가속·감속(ease-in-out), 이동 중에는 항목 맞춤(scroll-snap)을 꺼서 끊기지 않게 함
  let bAnim = 0;
  function bandReal() { return band.querySelectorAll('.jvb:not(.jvdup)').length; }
  function bandWrap() { const n = bandReal(), h = bandH(); if (n && h && bIdx >= n) { band.scrollTop = 0; bIdx = 0; } }
  band.addEventListener('scroll', function () { if (bAnim) return; clearTimeout(bScrollT); bScrollT = setTimeout(function () { const h = bandH(); if (h) bIdx = Math.round(band.scrollTop / h); bandWrap(); }, 150); });
  function bandGlide(to) {
    const from = band.scrollTop, d = to - from, t0 = performance.now(), dur = 700; cancelAnimationFrame(bAnim); band.classList.add('jvanim');
    const ease = function (x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    (function f(now) { const x = Math.min(1, (now - t0) / dur); band.scrollTop = from + d * ease(x); if (x < 1) bAnim = requestAnimationFrame(f); else { bAnim = 0; band.classList.remove('jvanim'); bandWrap(); } })(t0);
  }
  function bandStep() { if (!on || !band.classList.contains('jvl') || bHover || document.visibilityState === 'hidden') return false; const n = bandReal(), h = bandH(); if (!n || !h) return false; bIdx = Math.min(bIdx, n - 1) + 1; bandGlide(bIdx * h); return true; }
  setInterval(bandStep, 3000);
  window.jvLoad = function (L) {
    L = L || {}; const na = KO ? '미측정' : 'n/a';
    // 2026-12-10 개선안 20261210012218_SELF 단계 2: load.cpuShow 있으면 큰 값 = 카운터 지금(1초), 작은 글 = 30초 평균, 측정 시각, 입장 판단 값. 없으면 종전 표시
    const cs = L.cpuShow; const cv = cs ? cs.pct : L.cpu;
    const cpuC = cv == null ? 'na' : cv >= 80 ? 'bad' : cv >= 65 ? 'warn' : '';
    const memC = L.memFreeMB == null ? 'na' : L.memFreeMB < 3072 ? 'bad' : L.memFreeMB < 4608 ? 'warn' : '';
    const tcpC = L.tcp == null ? 'na' : L.tcp >= 14000 ? 'bad' : L.tcp >= 12000 ? 'warn' : '';
    const w = typeof aiWk === 'function' ? aiWk(L) : null; const r = num(($('bRunN') || {}).textContent);
    const ct = L.ctr; const ctrTxt = !ct ? '' : (ct.now == null || ct.stale) ? (KO ? ' · 카운터 미측정' : ' · counter n/a') : (KO ? ' · 카운터 1초 ' + Math.round(ct.now) + '% · 30초 평균 ' + Math.round(ct.avg) + '%' : ' · counter 1s ' + Math.round(ct.now) + '% · 30s avg ' + Math.round(ct.avg) + '%'); // 2026-12-10 개선안 20261209221206_SELF 단계 1
    const adm = cs ? (KO ? ' · 입장 판단 값 ' + (cs.admit == null ? na : cs.admit + '%') : ' · admit value ' + (cs.admit == null ? na : cs.admit + '%')) : '';
    const csTxt = !cs ? ctrTxt : cs.stale ? (KO ? ' · 카운터 미측정' + (cs.hms ? ' · 마지막 측정 ' + cs.hms : '') : ' · counter n/a' + (cs.hms ? ' · last ' + cs.hms : '')) + adm : (KO ? ' · 지금(1초) · ' + cs.avgSec + '초 평균 ' + cs.avg + '% · 측정 ' + cs.hms : ' · now (1s) · ' + cs.avgSec + 's avg ' + cs.avg + '% · at ' + cs.hms) + adm;
    band.innerHTML = bar('CPU', cv == null ? na : cv + '%', cv, cpuC, (KO ? '입장 기준 < 80%' : 'admit < 80%') + csTxt)
      + bar(KO ? '여유 메모리' : 'Free mem', L.memFreeMB == null ? na : L.memFreeMB.toLocaleString() + 'MB', L.memTotalMB ? 100 * L.memFreeMB / L.memTotalMB : null, memC, (KO ? '기준 ≥ 3,072MB · 전체 ' : 'min 3,072MB · total ') + (L.memTotalMB || 0).toLocaleString() + 'MB')
      + bar('TCP', L.tcp == null ? na : L.tcp.toLocaleString(), L.tcp == null ? null : 100 * L.tcp / 16000, tcpC, KO ? '경고 12,000 · 중단 14,000' : 'warn 12,000 · stop 14,000')
      + bar(KO ? 'AI 주간' : 'AI weekly', w ? w.pct + '%' : na, w ? w.pct : null, w ? w.cls : 'na', w ? w.title : '')
      + '<span class="sp"></span>' + bar(KO ? '실행 중' : 'Running', String(r) + (KO ? '건' : ''), null, r ? '' : 'na', '', 'run');
    const c0 = band.querySelector('.jvb'); if (c0) { const cp = c0.cloneNode(true); cp.classList.add('jvdup'); cp.setAttribute('aria-hidden', 'true'); band.appendChild(cp); } // 위로 이어 흐르기용 첫 항목 사본
    if (band.classList.contains('jvl') && !bAnim) band.scrollTop = Math.min(bIdx, bandReal() - 1) * bandH();
  };

  // 조작
  sky.addEventListener('click', function (e) { const b = e.target.closest && e.target.closest('.jv-n'); if (!b) return; e.stopPropagation(); const i = Number(b.dataset.i); openObj(i); });
  ring.addEventListener('click', function (e) {
    const b = e.target.closest && e.target.closest('.jv-m'); if (!b) return; e.stopPropagation(); const j = Number(b.dataset.j); clearTimeout(armT);
    if (armed === j) { armed = -1; ringPaint(); vscode.postMessage({ type: 'cmd', command: M[j].c }); wake(); return; } // 상단 메뉴(#vmiMenu)와 같은 메시지
    armed = j; ringPaint(); wake(); armT = setTimeout(function () { armed = -1; ringPaint(); wake(); }, 3000);
  });
  // 2026-12-08 사용자 'pulse 가 회전이 계속 보이지 않습니다': 멈춤을 pointerover 로 걸면 마우스를 가만히 둔 자리로 돌던 단추가 들어와도 멈추고(Edge 시험 6곳 중 3곳, 2.4~19.4초 뒤) 마우스를 움직일 때까지 계속 멈춤.
  //   멈춤 = 마우스를 움직여 단추 위에 있을 때만(pointermove). 단추가 커서 밑으로 지나가는 것은 멈추지 않음
  ring.addEventListener('pointermove', function (e) { if (!ringHold && e.target.closest && e.target.closest('.jv-m')) ringHold = true; });
  ring.addEventListener('pointerout', function (e) { if (!e.relatedTarget || !(e.relatedTarget.closest && e.relatedTarget.closest('.jv-m'))) { ringHold = false; wake(); } });
  // 2026-12-03 첫 은하도 단추에 마우스를 올리면 회전 멈춤(고르기 쉽게)
  sky.addEventListener('pointermove', function (e) { if (!skyHold && e.target.closest && e.target.closest('.jv-n')) skyHold = true; });
  sky.addEventListener('pointerout', function (e) { if (!e.relatedTarget || !(e.relatedTarget.closest && e.relatedTarget.closest('.jv-n'))) { skyHold = false; wake(); } });
  // 끌기 = 항목 구와 궤도를 같이 돌림(같은 카메라)
  function coreHit(x, y) { const r = stage.getBoundingClientRect(); const px = x - r.left, py = y - r.top; return Math.hypot(px - cA.x, py - cA.y) <= 50; }
  stage.addEventListener('dblclick', function (e) { if (!coreHit(e.clientX, e.clientY)) return; e.preventDefault(); setGm(GM[(GM.indexOf(gm) + 1) % GM.length]);
    core.classList.remove('jvgf'); void core.offsetWidth; core.classList.add('jvgf'); setTimeout(function () { core.classList.remove('jvgf'); }, 650); });
  stage.addEventListener('pointerdown', function (e) {
    if (e.button !== 0 || (e.target.closest && e.target.closest('.jv-n, .jv-m'))) return;
    drag = { x: e.clientX, y: e.clientY, core: coreHit(e.clientX, e.clientY), y0: rotY, x0: rotX, moved: false }; tgY = tgX = null; stage.classList.add('drag'); try { stage.setPointerCapture(e.pointerId); } catch (x) { } wake();
  });
  stage.addEventListener('pointermove', function (e) { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
    const ny = drag.y0 + dx * 0.006, nx = Math.max(-1.2, Math.min(1.2, drag.x0 + dy * 0.006));
    rotY = ny; rotX = nx; });
  stage.addEventListener('pointerup', function () { if (!drag) return; const mv = drag.moved, onCore = drag.core; drag = null; stage.classList.remove('drag'); idleAt = performance.now() + 2500; if (!mv && !onCore) close(); wake(); }); // 핵 누름 = 칸 닫지 않음(더블클릭 순환용)
  // 2026-12-08 사용자 'Pulse 의 회전이 보이지 않습니다': 놓기(pointerup) 없이 잡기가 풀리면(창 전환, 웹뷰 밖에서 놓음) drag 가 남아 회전이 멈춘 채로 있었음. 잡기 풀림도 끌기 끝으로 보고 회전을 다시 깨움
  function dragEnd() { if (!drag) return; drag = null; stage.classList.remove('drag'); idleAt = performance.now() + 1500; wake(); }
  stage.addEventListener('pointercancel', dragEnd); stage.addEventListener('lostpointercapture', function () { setTimeout(dragEnd, 0); }); // pointerup 이 먼저 오면 drag 가 이미 비어 있어 할 일 없음
  stage.addEventListener('wheel', function (e) { e.preventDefault(); zoomAt(Math.max(0.6, Math.min(1.5, dist * (e.deltaY > 0 ? 0.93 : 1.07))), e.clientX, e.clientY); dockScale(); wake();
    clearTimeout(distT); distT = setTimeout(function () { try { vscode.setState(Object.assign({}, st00(), { jvZ: Number(dist.toFixed(3)) })); } catch (x) { } }, 400); }, { passive: false });
  $('jvX').onclick = function () { close(); };
  document.addEventListener('keydown', function (e) {
    if (!on) return; const tg = e.target && e.target.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT' || (e.target && e.target.isContentEditable)) return;
    if (zI >= 0 && (e.key === 'Escape' || e.key === 'Backspace')) { e.preventDefault(); zOut(); }
    else if (e.key === 'Escape' && document.body.classList.contains('jvopen')) { e.preventDefault(); close(); }
    else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && e.target && e.target.classList && e.target.classList.contains('jv-n')) { e.preventDefault(); const i = Number(e.target.dataset.i); const n = nodes[(i + (e.key === 'ArrowRight' ? 1 : N - 1)) % N]; n.focus(); face(Number(n.dataset.i)); }
  });
  window.addEventListener('resize', function () { if (!on) return; setW(); place(); dockFit(); dockScale(); wake(); });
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
  function loadText() { const t = [...band.querySelectorAll('.jvb:not(.jvdup)')].map(function (e) { return e.textContent; }).join(' ').replace(/\s+/g, ' ').trim(); /* 2026-12-08 사본(.jvdup) 빼고 읽음 */ return t || (KO ? '부하 값 없음' : 'No load data'); }
  function runCmd(text, spoken) {
    const c = jvParse(text); let reply = '';
    if (c.act === 'pick') { const i = O.findIndex(function (o) { return o.k === c.k; }); if (i >= 0) { if (view === 'zoom') zOpen(i); else pick(i); const s = stat(O[i]); reply = nameOf(O[i]) + (s.t ? ', ' + s.t : ''); } }
    else if (c.act === 'drop') { const i = O.findIndex(function (o) { return o.k === c.k; }); if (i >= 0) { if (zI === i) zShut(false); else drop(i); reply = nameOf(O[i]) + (KO ? ' 닫음' : ' closed'); } }
    else if (c.act === 'close') { if (zI >= 0) zShut(false); else close(); reply = KO ? '전체 닫음' : 'Closed'; }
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

  // ORBIT 모드 고정 칸: 지금 실행 중(왼쪽 위), BATCH JOB(왼쪽 아래). 상황판 상자를 옮기고 원래 자리에 주석 표지를 남김.
  //   그 객체를 골라 오른쪽 칸으로 옮기면 고정 칸은 비어 숨고(:empty), 칸을 빼면 고정 칸으로 돌아옴
  const DOCKS = [{ k: 'run', id: 'bRun', box: 'jvDockRun' }, { k: 'bj', id: 'bjBody', box: 'jvDockBj' }]; const docked = [];
  function dockAll() { if (docked.length) return; DOCKS.forEach(function (d) { const e = $(d.id); const b = e && e.closest('section'); const box = $(d.box); if (!b || !box || box.contains(b)) return;
    const mark = document.createComment('jvdock:' + d.id); b.parentNode.insertBefore(mark, b); box.appendChild(b); docked.push({ el: b, mark: mark }); if (dockRO) dockRO.observe(b);
    if (d.k === 'bj' && typeof MutationObserver === 'function') { if (bjMO) bjMO.disconnect(); bjMO = new MutationObserver(function () { bjDirty = true; dockLater(); }); bjMO.observe(b, { childList: true, subtree: true, characterData: true }); bjDirty = true; } }); }
  // 2026-12-02 사용자 지시: 고정 칸 2개도 휠(구 거리)과 같이 커지고 작아짐. 기본 배율 0.8(거리 1), 0.55~1.2
  //   지금 실행 중 = 위, 내용 높이대로 다 보임(스크롤 없음)
  //   BATCH JOB = 아래(힌트 줄 위)에 붙임, 보이는 높이 = 화면 높이 30% 이하(내용이 적으면 내용만큼), 막대 없이 자동 스크롤(bjAuto)
  //   지금 실행 중이 길어 닿으면 BATCH JOB 을 6px 띄워 줄임
  let distT = 0; const DOCK_GAP = 6, BJ_PCT = 0.30;
  // 2026-12-08 사용자 지시 '부하내역을 지금 실행 중이 있으면 그 밑으로, 없으면 왼쪽 맨 위': 부하 보드(jvl) top = 실행 중 칸 아래 끝 + 간격, 칸이 없으면 --jvTop. 돌려주는 값 = 보드 아래 끝(보드가 없으면 0, BATCH JOB 칸 높이 계산용)
  function bandPlace(T, run) {
    if (!band.classList.contains('jvl') || getComputedStyle(band).display === 'none') { band.style.top = ''; return 0; }
    const top = run ? Math.round(run.getBoundingClientRect().bottom + DOCK_GAP) : Math.round(T); band.style.top = top + 'px';
    return top + band.getBoundingClientRect().height;
  }
  function dockScale() {
    const W = window.innerWidth, H = window.innerHeight; const narrow = W <= 760;
    // 2026-12-03 사용자 지시: 두 칸은 화면 왼쪽에 두고 은하가 움직이면(휠 확대·축소) 은하 왼쪽 끝까지만 차지하게 배율을 맞춤. 기본 배율 0.8, 0.55~1.2
    const runB = $('jvDockRun'), bjB = $('jvDockBj'); const anyDock = [runB, bjB].some(function (b) { return b && getComputedStyle(b).display !== 'none'; });
    const res0 = narrow || !anyDock ? 0 : Math.min(440 * 0.8, W * 0.4) + 24; if (res0 !== dockRes) { dockRes = res0; layout(); }
    const gRoom = narrow || !anyDock ? 440 : galLeft - 24;
    const sc = Math.max(0.55, Math.min(1.2, 0.8 * dist, gRoom / 440));
    const T = parseFloat(getComputedStyle(document.body).getPropertyValue('--jvTop')) || 48; const B = H - JV_BOT;
    const vw = Math.min(440 * sc, narrow ? W - 24 : W * 0.4);
    // 2026-12-08 사용자 지시 '부하내역의 전체 사이즈와 폰트는 스크롤 시 확대/축소 시 동기화': 부하 보드(jvl) 배율 = 고정 칸 배율 / 기본 0.8(기본 크기 1, 0.69~1.5). 글자, 막대, 보드 크기가 같이 바뀜
    band.style.setProperty('--jvBs', (sc / 0.8).toFixed(3));
    const run = $('jvDockRun'), bj = $('jvDockBj'); if (!run || !bj) { bandPlace(T, null); return; }
    [run, bj].forEach(function (b) { b.style.transform = 'scale(' + sc.toFixed(3) + ')'; b.style.width = (vw / sc).toFixed(0) + 'px'; b.dataset.sc = sc.toFixed(2); });
    const vis = function (b) { return getComputedStyle(b).display !== 'none'; };
    const rOn = vis(run), bOn = vis(bj);
    const rNat = rOn ? run.scrollHeight * sc : 0, bNat = bOn ? (bj.scrollHeight - bjPer(bj)) * sc : 0; // R554 이어 흐름 사본(.bj-loop) 높이는 뺌
    const rVis = rOn ? rNat : 0;
    run.style.maxHeight = 'none';
    const bTop = bandPlace(T, rOn ? run : null); const room = B - (bTop ? bTop + DOCK_GAP : (rOn ? T + rVis + DOCK_GAP : T));
    bj.style.top = 'auto'; bj.style.bottom = JV_BOT + 'px';
    bj.style.maxHeight = (Math.max(40, Math.min(bNat, H * BJ_PCT, room)) / sc).toFixed(0) + 'px';
    bjLoopSync(bjDirty); bjDirty = false;
  }
  // 2026-12-02 사용자 지시: BATCH JOB 자동 스크롤. 위 → 아래 천천히(초당 BJ_SPEED px). 마우스를 올리면 멈춤, 휠로 직접 움직이면 그 자리에서 3초 뒤 이어감. 움직임 줄이기 설정이면 자동 스크롤 안 함
  //   R554(2026-12-12): 끝에서 2초 멈춘 뒤 맨 위로 튀던 동작을 바꿈. 목록이 넘치면 끝에 표 사본(.bj-loop, aria-hidden, inert, id 없음, 누름 막음)을 붙이고
  //   원본 높이(bjPer)만큼 올라가면 그 높이를 빼서 끊김 없이 이어 흐름. 사본은 목록을 다시 그릴 때마다 새로 만듦(bjLoopSync). 넘치지 않으면 사본 없음
  const BJ_SPEED = 27, BJ_HOLD = 2000; let bjPos = 0, bjWait = 0, bjHover = false, bjT0 = 0, bjRaf = 0, bjMO = null, bjDirty = true;
  function bjLoopEl(bj) { const l = bj && bj.lastElementChild; return l && l.classList && l.classList.contains('bj-loop') ? l : null; }
  function bjSec(bj) { return bj ? Array.prototype.find.call(bj.children, function (c) { return c.tagName === 'SECTION'; }) || null : null; }
  function bjPer(bj) { const l = bjLoopEl(bj), s = bjSec(bj), c = l && l.firstElementChild; return c && s ? Math.max(0, c.offsetTop - s.offsetTop) : 0; }
  function bjLoopSync(force) {
    const bj = $('jvDockBj'); if (!bj) return; const old = bjLoopEl(bj), sec = bjSec(bj), per = bjPer(bj);
    const need = !!(on && sec && !(reduce && !JV_MOTION.bjScroll) && getComputedStyle(bj).display !== 'none' && (bj.scrollHeight - per) > bj.clientHeight + 1);
    if (need && old && !force) return; const st = bj.scrollTop;
    if (old) old.remove();
    if (!need) { if (old) { bjPos = Math.min(bjPos, Math.max(0, bj.scrollHeight - bj.clientHeight)); bj.scrollTop = bjPos; } return; }
    const w = document.createElement('div'); w.className = 'bj-loop'; w.setAttribute('aria-hidden', 'true'); w.setAttribute('inert', '');
    const c = sec.cloneNode(true); c.removeAttribute('id'); Array.prototype.forEach.call(c.querySelectorAll('[id]'), function (e) { e.removeAttribute('id'); });
    w.appendChild(c); bj.appendChild(w); bj.scrollTop = st;
  }
  function bjAuto(t) {
    bjRaf = 0; const bj = $('jvDockBj'); if (!on || (reduce && !JV_MOTION.bjScroll) || !bj || document.visibilityState === 'hidden' || getComputedStyle(bj).display === 'none') { bjT0 = 0; return; }
    const dt = bjT0 ? Math.min(100, t - bjT0) : 0; bjT0 = t; const max = bj.scrollHeight - bj.clientHeight; const per = bjPer(bj);
    if (per > 1 && bj.scrollTop >= per) { bj.scrollTop -= per; bjPos = Math.max(0, bjPos - per); } // 휠로 사본까지 내려간 자리도 원본 자리로 옮김(보이는 내용 같음)
    // 2026-12-02 사용자 지시: 멈춘 뒤 포커스가 벗어나면 다시 흐름. 들어올 때 세운 표시만 보면 나가는 신호(pointerleave)를 놓쳤을 때 계속 멈춰 있음 → 매 프레임 실제 :hover 로 판단
    const hv = bj.matches(':hover') && document.hasFocus(); if (bjHover && !hv) bjPos = bj.scrollTop; bjHover = hv;
    if (max <= 1) { bjPos = 0; if (bj.scrollTop) bj.scrollTop = 0; }
    else if (!bjHover && !window.jvHold && t >= bjWait) { // R488 은하 회전이 멈추면 자동 스크롤도 멈춤
      if (per > 1) { bjPos += BJ_SPEED * dt / 1000; if (bjPos >= per) bjPos -= per; bj.scrollTop = bjPos; }
      else if (bjPos >= max - 0.5) { if (!bj.dataset.end) { bj.dataset.end = '1'; bjWait = t + BJ_HOLD; } else { delete bj.dataset.end; bjPos = 0; bj.scrollTop = 0; } }
      else { bjPos = Math.min(max, bjPos + BJ_SPEED * dt / 1000); bj.scrollTop = bjPos; }
    }
    bjRaf = requestAnimationFrame(bjAuto);
  }
  function bjAutoStart() { if (!bjRaf && !(reduce && !JV_MOTION.bjScroll)) { bjT0 = 0; bjRaf = requestAnimationFrame(bjAuto); } }
  (function () { const bj = $('jvDockBj'); if (!bj) return;
    bj.addEventListener('pointerleave', function () { bjHover = false; bjPos = bj.scrollTop; });
    bj.addEventListener('wheel', function () { setTimeout(function () { bjPos = bj.scrollTop; delete bj.dataset.end; bjWait = performance.now() + 3000; }, 0); }, { passive: true }); })();
  document.addEventListener('visibilitychange', function () { if (document.visibilityState !== 'hidden' && on) bjAutoStart(); });
  window.jvBjAuto = { start: bjAutoStart, state: function () { return { pos: bjPos, wait: bjWait, hover: bjHover, running: !!bjRaf }; } };

  // 내용이 늘고 줄면 다시 배치
  let dockRaf = 0; function dockLater() { if (!dockRaf) dockRaf = requestAnimationFrame(function () { dockRaf = 0; if (on) dockScale(); }); }
  const dockRO = typeof ResizeObserver === 'function' ? new ResizeObserver(dockLater) : null; window.jvDockLater = dockLater;
  // 2026-12-02 사용자 지시: 왼쪽 칸 오른쪽 위 닫기 = 숨김(vscode.setState jvDockOff). 객체는 가운데 구에 그대로 있어 골라서 오른쪽 칸으로 봄
  let dockOff = [];
  function dockSave() { try { vscode.setState(Object.assign({}, st00(), { jvDockOff: dockOff.slice() })); } catch (e) { } }
  // 2026-12-07 사용자 '전체 화면에 좌우 여백이 없을 때 왼쪽에 보이는 지금 실행 중, BATCH JOB 현황은 초기값으로 안 보이게'
  //   여백 없음(dockTight) = 좁은 창(760px 이하), 또는 왼쪽 칸 자리를 비우고 은하를 놓아도(휠 거리 1, 끌어 옮김 없음) 은하 왼쪽 끝 - 24px 이 칸 최소 폭(440 × 0.55 = 242px)보다 작음.
  //   ORBIT 켤 때와 창 크기가 바뀔 때만 다시 셈(휠 확대·축소로는 바뀌지 않음). 여백 없음이면 두 칸 숨김. 칸 객체를 골라 '왼쪽 고정'을 누르면 이번 창에서는 보임(dockPin, 저장 안 함)
  let dockTight = false; const dockPin = [];
  function dockTightNow() {
    const W = window.innerWidth; if (W <= 760) return true;
    const w = stage.clientWidth || W, h = stage.clientHeight || window.innerHeight;
    const Wa = Math.max(240, w), L0 = Math.min(Math.min(440 * 0.8, W * 0.4) + 24, Math.max(0, Wa - 480)), Wb = Wa - L0;
    const S = Math.max(70, Math.min((Wb - 260) / 2.2, h * 0.4, Wb * 0.36)), cx = L0 + Wb / 2 - Math.min(90, Wb * 0.06);
    const R = gm === 'obj' ? S : S / RING_R, R2 = gm === 'obj' ? S * 0.3 : Math.max(S, Math.min(S * RING_GROW, (Wb - 200) / 2, h / 2 - 40));
    const gl = cx - Math.max(R * 1.35, gm === 'obj' ? 0 : R2 * 1.2) - 60;
    return gl - 24 < 440 * 0.55;
  }
  function dockHid(k) { return dockOff.indexOf(k) >= 0 || (dockTight && dockPin.indexOf(k) < 0); }
  function dockFit() { const t = dockTightNow(); if (t !== dockTight) { dockTight = t; dockPaint(); } }
  function dockPaint() { DOCKS.forEach(function (d) { const box = $(d.box); if (box) box.classList.toggle('off', dockHid(d.k)); }); dockLater(); }
  function dockOffK(k) { if (dockOff.indexOf(k) < 0) dockOff.push(k); const i = dockPin.indexOf(k); if (i >= 0) dockPin.splice(i, 1); dockSave(); dockPaint(); }
  function dockOn(k) { dockOff = dockOff.filter(function (x) { return x !== k; }); if (dockPin.indexOf(k) < 0) dockPin.push(k); dockSave(); dockPaint(); }
  Array.prototype.forEach.call(document.querySelectorAll('.jvdx'), function (x) { x.onclick = function (e) { e.stopPropagation(); dockOffK(x.dataset.k); }; });
  window.jvDock = { off: dockOffK, on: dockOn, list: function () { return dockOff.slice(); }, tight: function () { return dockTight; }, fit: dockFit };
  window.jvDockScale = dockScale;
  function undockAll() { if (dockRO) dockRO.disconnect(); if (bjMO) { bjMO.disconnect(); bjMO = null; } const bjL = bjLoopEl($('jvDockBj')); if (bjL) bjL.remove(); bjDirty = true; docked.splice(0).forEach(function (m) { if (m.mark.parentNode) { m.mark.parentNode.insertBefore(m.el, m.mark); m.mark.parentNode.removeChild(m.mark); } }); }

  const bandMark = document.createComment('jv:band'); band.parentNode.insertBefore(bandMark, band);
  // 2026-12-08 사용자 지시: PULSE 모드 부하 띠 = 원래 자리에 두고 왼쪽 가운데 세로 고정(class jvl). 보기 방식 라디오(jvView) = 상단 오른쪽(Normal 단추 왼쪽, 빈칸 .sp 뒤). 일반 모드 = 둘 다 원래 자리
  function bandTop(v) { /* 2026-12-10 사용자 지시: PULSE = 상단 바 제목 뒤 가로 펼침(class jvt, 12-07 방식), 왼쪽 가운데 보드(jvl) 쓰지 않음 */ const h1 = document.querySelector('.top h1'); if (v && h1) h1.parentNode.insertBefore(band, h1.nextSibling); else if (bandMark.parentNode && band.previousSibling !== bandMark) bandMark.parentNode.insertBefore(band, bandMark.nextSibling); band.classList.remove('jvl'); band.classList.toggle('jvt', !!(v && h1)); band.scrollTop = 0; const vw = $('jvView'); const sp = document.querySelector('.top>.sp'); if (!vw) return; if (v && sp) sp.parentNode.insertBefore(vw, sp.nextSibling); else if (band.parentNode) band.parentNode.insertBefore(vw, band.nextSibling); }
  // 2026-12-08 사용자 'pulse 모드에서 음성인식 아이콘을 왼쪽 VMO 오른쪽으로': PULSE 모드 = 음성 단추를 제목(VMO) 바로 뒤, 부하 띠 앞에 둠. 일반 모드 = 원래 자리(Pulse 단추 옆, 숨김)
  const micEl = $('jvMic'), micMark = document.createComment('jv:mic'); if (micEl && micEl.parentNode) micEl.parentNode.insertBefore(micMark, micEl);
  function micTop(v) { const h1 = document.querySelector('.top h1'); if (!micEl) return; if (v && h1) h1.parentNode.insertBefore(micEl, h1.nextSibling); else if (!v && micMark.parentNode) micMark.parentNode.insertBefore(micEl, micMark.nextSibling); }

  // 모드 전환
  function setMode(v, save) {
    on = !!v; document.body.classList.toggle('jv', on); const b = $('jvBtn');
    b.setAttribute('aria-pressed', on ? 'true' : 'false'); $('jvBtnL').textContent = on ? 'Normal' : 'Pulse'; // 2026-12-02 사용자 지시: 단추 글자는 언어와 관계없이 영문
    b.title = on ? (KO ? '일반 모드로 보기(전체 화면)' : 'Switch to normal view') : (KO ? 'PULSE 모드로 보기. 객체를 골라야 상세가 보이고 부하는 아래 띠에 계속 보임' : 'Switch to Pulse view');
    bandTop(on); micTop(on);
    if (window.jvBH) { if (on) window.jvBH.start(); else window.jvBH.stop(); } // 2026-12-04 블랙홀, 운석
    // 2026-12-07 사용자 '캐릭터는 취지는 좋은데 전체의 느낌에 맞지 않네요. 캐릭터는 일단 안보이도록': 로봇 끔(코드는 남김). 다시 켤 때 HOP_ON 을 true 로
    // 2026-12-07 사용자 지시 '올빗모드에서 외계인 표기 여부도 설정에 추가': VM 설정 orbitAlien(기본 끔)
    const HOP_ON = !!(window.JV_CFG && window.JV_CFG.alien);
    if (window.jvHop) { if (on && HOP_ON) window.jvHop.start(); else window.jvHop.stop(); } // 2026-12-07 객체 사이를 점프하는 VM 로봇
    if (!on) { zShut(true); vbox.classList.remove('on'); const had = sels.length; sels.slice().forEach(rmSlot); sels = []; undockAll(); document.body.classList.remove('jvopen'); nodes.forEach(function (x) { x.classList.remove('sel'); }); if (had) show(cur); }
    else { setW(); dockAll(); dockFit(); dockScale(); bjAutoStart(); refresh(true); wake(); }
    if (save) { try { vscode.setState(Object.assign({}, st00(), { uiMode: on ? 'jv' : '' })); } catch (e) { } }
    if (typeof window.jvAskCheck === 'function') window.jvAskCheck(); // 2026-12-08 ORBIT 모드 승인 팝업(orchestra.js jvAsk): 켜면 띄우고 끄면 닫음
  }
  $('jvBtn').onclick = function () { setMode(!on, true); };
  window.jvSetMode = setMode;
  let s0 = null; try { s0 = vscode.getState(); } catch (e) { }
  setAlpha(s0 && s0.jvA != null ? s0.jvA : JV_ALPHA, false);
  if (s0 && s0.jvZ >= 0.6 && s0.jvZ <= 1.5) dist = s0.jvZ;
  if (s0 && Array.isArray(s0.jvDockOff)) dockOff = s0.jvDockOff.filter(function (k) { return k === 'run' || k === 'bj'; });
  dockPaint();
  // 2026-12-07 사용자 'BOARD / ZOOM 초기 설정을 ZOOM 으로': 기본 = zoom. 예전 저장값(jvView)은 읽지 않고 이번부터 jvView2 에 저장(지금 BOARD 로 저장된 창도 ZOOM 으로 시작). BOARD 를 고르면 그 뒤로는 BOARD 유지
  setView(s0 && s0.jvView2 === 'side' ? 'side' : 'zoom', false);
  setMode(!!(s0 && s0.uiMode === 'jv'), false);
}

// 2026-12-04 사용자 지시 'ORBIT 모드 오른쪽 위 블랙홀(행성을 블랙홀처럼), 주위 것이 흡수되는 모습 · 지금 실행 중에서 끝난 항목 = 작은 운석으로 바뀌어 사라지고
//   별똥별처럼 흘러 블랙홀 근처에서 흡수됨 · V멍 할 수 있게 이쁘고 자연스럽게'
//   블랙홀 = #jvBH(무대 안 오른쪽 위, 칸 뒤): 사건의 지평선, 빛 고리, 휘어 보이는 뒤쪽 원반, 도는 강착 원반(안쪽 빠름, 한쪽 밝음), 나선으로 빨려 드는 먼지
//   운석 = #jvMet(화면 전체 위층, 누름 통과): 지금 실행 중 카드(#bRun .a-card)가 목록에서 빠지면 그 자리에서 카드 윤곽이 줄며 운석이 되고,
//   꼬리를 끌며 블랙홀로 떨어지다 가까이 가면 나선으로 돌며 흡수(빛 고리 번쩍임). 움직임 줄이기 설정이면 블랙홀만 정지 그림, 운석 없음
function bhClient() {
  const bh = $('jvBH'), mc = $('jvMet'); if (!bh || !mc || !bh.getContext) return;
  const reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const bx = bh.getContext('2d'), mx = mc.getContext('2d'); const TAU = Math.PI * 2;
  const R = 24, TILT = 0.28, W = 300, H = 300; // 사건의 지평선 반지름, 원반 눈높이(세로 압축), 그림 크기(CSS px)
  let light = false, raf = 0, run = false, last = 0, ht = 0, flare = 0, dpr = 0, MW = 0, MH = 0, snapAt = 0, absorbed = 0, prev = new Map();
  // 2026-12-04 08:2x 사용자 지시 '블랙홀 느낌 = 가운데 V 핵 정도, 검은 계열. 지금은 너무 화려함': 핵(.jv-core)과 같은 틀(원 + 테 + 고리)을 검은 색으로.
  //   원반, 별, 우주 배경은 뺌. 회전 = 테 위 옅은 호 2개가 천천히 돎. 흡수 = 고리가 바깥에서 안으로 줄며 사라짐(핵의 퍼지는 고리와 반대), 회색 먼지가 나선으로 빨려 듦
  // 2026-12-04 사용자 지시 '오른쪽 위에 바짝, 조금 더 작게, 그냥 보면 거의 안 보이고 자세히 보면 보이는 정도': 0.75 배(반지름 15 → 10.7px), 위치 = 무대 모서리에서 46px, 투명도 0.34
  const CR = R * 1.9 / 3 * 0.75; // 검은 핵 반지름(2026-12-04 '가운데 서클을 지금의 1/3' 15px → 같은 날 0.75 배)
  const dust = [], mets = [], rings = [];
  function newDust(any) { return { r: any ? CR * (1.1 + Math.random() * 1.6) : CR * (2.5 + Math.random() * 0.4), a: Math.random() * TAU, al: any ? 1 : 0 }; }
  for (let i = 0; i < 22; i++) dust.push(newDust(true));
  function fit() {
    const d = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    if (d !== dpr) { dpr = d; bh.width = W * d; bh.height = H * d; }
    const w = window.innerWidth, h = window.innerHeight; if (w * d !== MW || h * d !== MH) { MW = w * d; MH = h * d; mc.width = MW; mc.height = MH; }
  }
  let spin = 0; const HOLE_V = '72,74,82'; // 짙은 회색 V
  function drawHole(t) {
    const cx = W / 2, cy = H / 2; const rim = light ? '60,64,76' : '150,158,176';
    bx.setTransform(dpr, 0, 0, dpr, 0, 0); bx.clearRect(0, 0, W, H);
    // 바깥 그늘(핵의 36px 빛 대신 검은 그늘)
    let g = bx.createRadialGradient(cx, cy, CR * 0.9, cx, cy, CR * 1.9); g.addColorStop(0, 'rgba(0,0,0,' + (light ? 0.22 : 0.4) + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
    bx.fillStyle = g; bx.beginPath(); bx.arc(cx, cy, CR * 1.9, 0, TAU); bx.fill();
    // 안으로 줄어드는 고리(빨려 드는 느낌). 3.2초 주기, 둘이 엇갈림
    for (let k = 0; k < 2; k++) { const u = ((t / 3200) + k * 0.5) % 1; const r = CR * (1.62 - 0.55 * u); const al = Math.sin(u * Math.PI) * 0.32;
      bx.strokeStyle = 'rgba(' + rim + ',' + al.toFixed(3) + ')'; bx.lineWidth = 1; bx.beginPath(); bx.arc(cx, cy, r, 0, TAU); bx.stroke(); }
    // 흡수 때 퍼진 고리
    for (const rg of rings) { bx.strokeStyle = 'rgba(' + rim + ',' + (rg.al * 0.5).toFixed(3) + ')'; bx.lineWidth = 1; bx.beginPath(); bx.arc(cx, cy, rg.r, 0, TAU); bx.stroke(); }
    // 회색 먼지(사건의 지평선 쪽으로 나선)
    for (const d of dust) { const near = Math.max(0, 1 - (d.r - CR) / (CR * 1.6)); const al = d.al * (0.12 + 0.3 * near);
      bx.fillStyle = 'rgba(' + rim + ',' + al.toFixed(3) + ')'; bx.beginPath(); bx.arc(cx + Math.cos(d.a) * d.r, cy + Math.sin(d.a) * d.r, 0.9, 0, TAU); bx.fill(); }
    // 검은 핵(사건의 지평선): 핵과 같은 위 40% 중심 둥근 그러데이션
    g = bx.createRadialGradient(cx, cy - CR * 0.2, 0, cx, cy, CR * 1.06);
    g.addColorStop(0, 'rgba(0,0,0,0.96)'); g.addColorStop(0.64, 'rgba(8,9,14,0.9)'); g.addColorStop(0.94, 'rgba(26,28,38,0.55)'); g.addColorStop(1, 'rgba(26,28,38,0)');
    bx.fillStyle = g; bx.beginPath(); bx.arc(cx, cy, CR * 1.06, 0, TAU); bx.fill();
    // 빛 고리 대신 옅은 테 1px(흡수하면 잠깐 밝아짐)
    bx.strokeStyle = 'rgba(' + rim + ',' + (0.42 + flare * 0.4).toFixed(3) + ')'; bx.lineWidth = 1; bx.beginPath(); bx.arc(cx, cy, CR, 0, TAU); bx.stroke();
    // 천천히 도는 호 2개(회전)
    bx.lineCap = 'round'; bx.lineWidth = 1.4;
    for (let k = 0; k < 2; k++) { const a0 = spin + k * Math.PI; bx.strokeStyle = 'rgba(' + rim + ',0.32)'; bx.beginPath(); bx.arc(cx, cy, CR * 1.16, a0, a0 + Math.PI * 0.42); bx.stroke(); }
    // 2026-12-04 사용자 지시 '블랙홀의 홀 가운데 V 로고를 짙은 회색으로 은은하게': 검은 핵 안 V(핵 위 40% 중심과 같은 자리), 짙은 회색 투명도 0.55
    bx.strokeStyle = 'rgba(' + HOLE_V + ',0.55)'; bx.lineWidth = 1.5; bx.lineJoin = 'round'; bx.beginPath();
    bx.moveTo(cx - CR * 0.46, cy - CR * 0.36); bx.lineTo(cx, cy + CR * 0.4); bx.lineTo(cx + CR * 0.46, cy - CR * 0.36); bx.stroke();
  }
  function step(dt) {
    spin += dt * 0.00035; // 한 바퀴 약 18초
    for (let i = 0; i < dust.length; i++) {
      const d = dust[i]; d.a += dt * 0.0009 * Math.pow(CR / d.r, 1.5); d.r -= dt * 0.004; d.al = Math.min(1, d.al + dt * 0.0008);
      if (d.r < CR * 1.02) { dust[i] = newDust(false); flare = Math.min(1, flare + 0.03); }
    }
    for (let i = rings.length - 1; i >= 0; i--) { const rg = rings[i]; rg.r += dt * 0.03; rg.al -= dt * 0.0009; if (rg.al <= 0) rings.splice(i, 1); }
    flare = Math.max(0, flare - dt * 0.0012);
  }
  // 블랙홀 중심(화면 좌표). 무대가 숨으면 오른쪽 위 모서리
  function hole() { const r = bh.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: window.innerWidth - 60, y: 60 }; }
  // 지금 실행 중 카드 위치 기록: 키 = 첫 줄(화면, 이름, 창). 경과 시간은 키에 넣지 않음
  function cards() {
    const m = new Map(); const box = $('bRun'); if (!box || !document.body.classList.contains('jv')) return m;
    box.querySelectorAll('.a-card').forEach(function (c) {
      const l1 = c.querySelector('.a-l1'); if (!l1) return; const b = l1.querySelector('b'), sp = l1.querySelector('span');
      let k = (b ? b.textContent : '') + '|' + (sp ? sp.textContent : '') + '|' + Array.prototype.map.call(l1.querySelectorAll('.chip'), function (x) { return x.textContent; }).join(',');
      let n = 0; while (m.has(k + '#' + n)) n++; const r = c.getBoundingClientRect();
      m.set(k + '#' + n, { x: r.left, y: r.top, w: r.width, h: r.height });
    });
    return m;
  }
  function spawn(r) {
    if ((reduce && !JV_MOTION.meteor) || !r || !(r.w > 0) || mets.length >= 12) return false;
    const vw = window.innerWidth, vh = window.innerHeight; if (r.x > vw || r.y > vh || r.x + r.w < 0 || r.y + r.h < 0) return false;
    mets.push({ r: r, t: 0, ph: 0, x: r.x + r.w / 2, y: r.y + r.h / 2, tr: [], dur: 12000 + Math.random() * 4000, lift: 70 + Math.random() * 90, sp: [], rnd: wild() });
    bhWake(); return true;
  }
  function onCards() {
    const now = cards(); let n = 0;
    prev.forEach(function (r, k) { if (!now.has(k) && n < 6 && spawn(r)) n++; });
    prev = now; snapAt = performance.now();
  }
  const mo = window.MutationObserver ? new MutationObserver(function () { if (run) onCards(); }) : null;
  function watch() { const box = $('bRun'); if (mo && box) { mo.disconnect(); mo.observe(box, { childList: true }); } }
  function ease(u) { return u * u * (1.6 - 0.6 * u); } // 처음 느리고 끝으로 갈수록 빨라짐(끌려 떨어짐)
  // 가장자리 줄임: 남은 폭의 80% 까지는 그대로, 그 뒤는 부드럽게 눌러 남은 폭을 넘지 않음(딱 잘라 꺾이는 곳 없음)
  function soft(x, L) { if (L <= 0) return 0; const k = L * 0.8; return x <= k ? x : k + (L - k) * Math.tanh((x - k) / (L - k)); }
  // 블랙홀 둘레 큰 호 궤도의 u(0~1) 위치. 블랙홀이 오른쪽 위 구석이라 방향마다 남은 폭 안에 둠(아래 50px 은 안내 줄 자리)
  function orbit(m, u, T) {
    const e = ease(u), s = u * u * (3 - 2 * u);
    const q = m.rnd || { bg: 0.3, pw: 1.4, sq: 0.72, wa: 0, wf: 0, wp: 0, ta: 0, tf: 0, tp: 0 }, env = Math.pow(Math.sin(Math.PI * u), 2); // 제곱 = 출발, 흡수 직전에 출렁임의 기울기도 0
    const rEnd = CR * 3, rr = (m.r0 * (1 - e) + rEnd * e + m.r0 * q.bg * Math.sin(Math.PI * Math.min(1, u * 1.15))) * (1 + q.wa * env * Math.sin(TAU * q.wf * u + q.wp));
    const ang = m.a0 - m.sw * (0.25 * u + 0.75 * Math.pow(s, q.pw)) + q.ta * env * Math.sin(TAU * q.tf * u + q.tp); // 처음부터 옆으로도 돌기 시작(바깥으로만 튀어 나가지 않음), 끝으로 갈수록 빨리 감김
    const vw = window.innerWidth, vh = window.innerHeight; let dx = Math.cos(ang) * rr, dy = Math.sin(ang) * rr * q.sq;
    dx = dx > 0 ? soft(dx, vw - T.x - 16) : -soft(-dx, T.x - 40); dy = dy > 0 ? soft(dy, vh - T.y - 50) : -soft(-dy, T.y - 16);
    return [T.x + dx, T.y + dy];
  }
  // 2026-12-04 사용자 지시 '별똥별 궤적을 불규칙하게(재미)': 운석마다 부풂, 끝 각도, 감김 빠르기, 세로 눌림, 출렁임(1~2.5번)을 다르게 뽑음.
  //   출렁임은 sin²(πu) 를 곱해 출발과 흡수 직전에는 0 이라 시작 이음, 흡수 나선과 이어짐이 그대로(꺾임 없음)
  function wild() { const r = Math.random; return { bg: 0.15 + r() * 0.3, ae: Math.PI * (0.5 + r() * 0.18), pw: 1.1 + r() * 0.7, sq: 0.6 + r() * 0.25, wa: 0.03 + r() * 0.04, wf: 1 + r() * 1.5, wp: r() * TAU, ta: 0.03 + r() * 0.05, tf: 1 + r() * 1.2, tp: r() * TAU }; }
  function stepMet(m, dt, T) {
    if (!dt) return; // R488 멈춤: 같은 자리 점이 쌓여 꼬리가 사라지는 것을 막음
    m.t += dt;
    if (m.ph === 0) { if (m.t >= 1400) { m.ph = 1; m.t = 0; m.sx = m.x; m.sy = m.y; m.r0 = Math.max(R * 4, Math.hypot(m.y - T.y, m.x - T.x)); m.a0 = Math.atan2(m.y - T.y, m.x - T.x); if (m.a0 < 0) m.a0 += TAU; m.sw = Math.max(Math.PI * 0.3, m.a0 - (m.rnd ? m.rnd.ae : Math.PI * 0.58)); } return; } // 카드 윤곽이 줄며 운석이 됨
    if (m.ph === 1) {
      // 2026-12-04 사용자 지시 '궤적을 더 크게, 천천히 돌아서 가는 느낌': 블랙홀 둘레 큰 호 궤도. 블랙홀이 오른쪽 위 구석이라
      //   화면 안쪽(왼쪽 → 아래)으로만 돎. 처음에는 바깥으로 부풀었다가(크게 돎) 블랙홀 밑을 돌아 올라가며 반지름이 줄고 빨라짐
      const u = Math.min(1, m.t / m.dur), s = u * u * (3 - 2 * u); const P = orbit(m, u, T);
      // 2026-12-04 사용자 지시 '흐르기 시작할 때 각지게 꺾이는 곳 없게': 카드 자리와 궤도 시작점의 차이(세로 0.72 눌림, 가장자리 줄임)를
      //   흐름 앞쪽에서 부드럽게 0 으로 줄여 시작점이 튀지 않음
      if (m.ox === undefined) { const P0 = orbit(m, 0, T); m.ox = m.sx - P0[0]; m.oy = m.sy - P0[1]; }
      const vw = window.innerWidth, vh = window.innerHeight, fo = 1 - s;
      m.x = Math.max(8, Math.min(vw - 8, P[0] + m.ox * fo)); m.y = Math.max(8, Math.min(vh - 50, P[1] + m.oy * fo));
      // 2026-12-04 사용자 지시 '블랙홀은 3D 로 저 뒤쪽, 운석이 오른쪽에 어느 정도 오면 계속 가면서 뒤로 가며 작아지는 느낌': 깊이 크기 m.k.
      //   흐름의 45% 까지는 앞(1), 그 뒤 블랙홀로 갈수록 뒤로 멀어져 0.22 까지 작아짐
      const dz = Math.max(0, Math.min(1, (u - 0.45) / 0.55)); m.k = 1 - 0.78 * dz * dz * (3 - 2 * dz);
      if ((u > 0.6 && Math.hypot(T.x - m.x, T.y - m.y) < CR * 3.4) || u >= 1) { m.ph = 2; m.t = 0; m.ang = Math.atan2(m.y - T.y, m.x - T.x); m.rad = Math.max(CR * 1.2, Math.hypot(m.y - T.y, m.x - T.x)); m.k0 = m.k; m.sq0 = 1; }
    } else {
      // 2026-12-10 R446: ph 1 끝 위치는 눌림 없이 잰 rad, ang 이라 세로 눌림을 1 → 0.5 로 부드럽게 바꿔 전환 첫 그림이 튀지 않음
      const u = Math.min(1, m.t / 3000); m.ang -= dt * (0.0015 + u * 0.0045); const rr = m.rad * (1 - u) + CR * 0.2 * u;
      const sqs = u * u * (3 - 2 * u), sq0 = m.sq0 === undefined ? 0.5 : m.sq0, sq = sq0 * (1 - sqs) + 0.5 * sqs;
      m.x = T.x + Math.cos(m.ang) * rr; m.y = T.y + Math.sin(m.ang) * rr * sq; m.k = m.k0 * (1 - u) + 0.04 * u; // 뒤쪽 기울어진 면에서 돌며 더 작아져 사라짐
      if (u >= 1) { m.done = true; absorbed++; flare = 1; rings.push({ r: CR, al: 1 }); }
    }
    m.tr.push({ x: m.x, y: m.y, k: m.k === undefined ? 1 : m.k }); if (m.tr.length > 110) m.tr.shift();
    if (Math.random() < 0.08) m.sp.push({ x: m.x, y: m.y, vx: (Math.random() - 0.5) * 0.04, vy: (Math.random() - 0.5) * 0.04, al: 0.8 });
  }
  function drawMets() {
    mx.setTransform(dpr, 0, 0, dpr, 0, 0); mx.clearRect(0, 0, MW / dpr, MH / dpr); if (!mets.length) return;
    mx.globalCompositeOperation = light ? 'source-over' : 'lighter'; mx.lineCap = 'round';
    for (const m of mets) {
      if (m.ph === 0) { // 카드 윤곽이 가운데로 줄며 빛나는 점이 됨
        const u = Math.min(1, m.t / 1400), k = 1 - u * u, w = Math.max(4, m.r.w * k), h = Math.max(4, m.r.h * k);
        mx.strokeStyle = 'rgba(160,172,196,' + (0.4 * (1 - u) + 0.1).toFixed(3) + ')'; mx.lineWidth = 1;
        mx.beginPath(); if (mx.roundRect) mx.roundRect(m.x - w / 2, m.y - h / 2, w, h, Math.min(8, h / 2)); else mx.rect(m.x - w / 2, m.y - h / 2, w, h); mx.stroke();
        const g = mx.createRadialGradient(m.x, m.y, 0, m.x, m.y, 3 + u * 5); g.addColorStop(0, 'rgba(225,230,240,' + (u * 0.6).toFixed(3) + ')'); g.addColorStop(1, 'rgba(150,165,190,0)');
        mx.fillStyle = g; mx.beginPath(); mx.arc(m.x, m.y, 3 + u * 5, 0, TAU); mx.fill();
        continue;
      }
      const kk = m.k === undefined ? 1 : m.k, hr = Math.max(1.2, 5 * kk); // 깊이: 뒤로 갈수록 머리, 꼬리가 작고 옅어짐
      const fade = (m.ph === 2 ? Math.max(0, 1 - m.t / 3000) : 1) * (0.45 + 0.55 * kk);
      mx.globalCompositeOperation = 'source-over'; // 꼬리 이음매가 겹쳐 밝은 점이 되지 않게
      for (let i = 1; i < m.tr.length; i++) { // 꼬리: 머리 쪽일수록 굵고 밝음
        const q = i / m.tr.length, a = m.tr[i - 1], b = m.tr[i];
        mx.strokeStyle = light ? 'rgba(' + Math.round(80 + 30 * q) + ',' + Math.round(92 + 30 * q) + ',' + Math.round(120 + 30 * q) + ',' + (q * q * 0.45 * fade).toFixed(3) + ')' : 'rgba(' + Math.round(150 + 50 * q) + ',' + Math.round(160 + 50 * q) + ',' + Math.round(185 + 45 * q) + ',' + (q * q * 0.4 * fade).toFixed(3) + ')'; // 2026-12-04 은은하게(옅은 회청색, 밝기 절반)
        mx.lineWidth = (0.3 + q * 2.2) * b.k; mx.beginPath(); mx.moveTo(a.x, a.y); mx.lineTo(b.x, b.y); mx.stroke();
      }
      mx.globalCompositeOperation = light ? 'source-over' : 'lighter';
      const g = mx.createRadialGradient(m.x, m.y, 0, m.x, m.y, hr); g.addColorStop(0, (light ? 'rgba(90,100,125,' : 'rgba(228,232,242,') + (0.6 * fade).toFixed(3) + ')'); g.addColorStop(0.4, (light ? 'rgba(110,120,145,' : 'rgba(175,185,205,') + (0.28 * fade).toFixed(3) + ')'); g.addColorStop(1, 'rgba(150,165,190,0)');
      mx.fillStyle = g; mx.beginPath(); mx.arc(m.x, m.y, hr, 0, TAU); mx.fill();
      for (const s of m.sp) { mx.fillStyle = (light ? 'rgba(100,110,135,' : 'rgba(190,198,215,') + (s.al * 0.4 * fade).toFixed(3) + ')'; mx.beginPath(); mx.arc(s.x, s.y, 0.8 * kk, 0, TAU); mx.fill(); }
    }
    mx.globalCompositeOperation = 'source-over';
  }
  function bhTick(t) {
    raf = 0; if (!run) return;
    // 2026-12-12 R488: 은하 회전이 멈추면(window.jvHold) dt 0 으로 블랙홀, 유성도 멈추고 그리기만 함. 고리 시각 ht 도 dt 만큼만 감
    const hold = !!window.jvHold, dt = hold ? 0 : last ? Math.min(50, t - last) : 16; last = t; ht += dt; fit();
    if (t - snapAt > 300) { prev = cards(); snapAt = t; } // 카드 위치는 스크롤, 배율로 바뀜
    step(dt); drawHole(ht);
    const T = hole();
    for (const m of mets) { stepMet(m, dt, T); for (let i = m.sp.length - 1; i >= 0; i--) { const s = m.sp[i]; s.x += s.vx * dt; s.y += s.vy * dt; s.al -= dt * 0.002; if (s.al <= 0) m.sp.splice(i, 1); } }
    for (let i = mets.length - 1; i >= 0; i--) if (mets[i].done) mets.splice(i, 1);
    drawMets();
    if (document.visibilityState !== 'hidden') raf = requestAnimationFrame(bhTick);
  }
  function bhWake() { if (run && !raf && !(reduce && !JV_MOTION.blackhole)) { last = 0; raf = requestAnimationFrame(bhTick); } }
  function start() {
    run = true; light = /vscode-light|vscode-high-contrast-light/.test(document.body.className); fit(); watch(); prev = cards(); snapAt = performance.now();
    if (reduce && !JV_MOTION.blackhole) { drawHole(0); return; } bhWake();
  }
  function stop() { run = false; if (raf) cancelAnimationFrame(raf); raf = 0; mets.length = 0; if (mo) mo.disconnect(); try { mx.setTransform(1, 0, 0, 1, 0, 0); mx.clearRect(0, 0, mc.width, mc.height); } catch (e) { } }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState !== 'hidden') bhWake(); });
  window.addEventListener('resize', function () { if (run) fit(); });
  // 2026-12-04 사용자 지시 '블랙홀로의 유형을 보고 싶음': 검은 원을 누르면 미리 보기 운석(지금 실행 중 카드마다 1개, 카드가 없으면 그 칸 자리에서 3개). 카드는 그대로 둠
  function inCore(e) { const r = bh.getBoundingClientRect(); return r.width && Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) <= Math.max(28, CR * 1.25); }
  function demo() {
    const m = cards(); let n = 0; m.forEach(function (r) { if (n < 6 && spawn(r)) n++; });
    if (!n) { const box = $('jvDockRun'); const b = box && box.getBoundingClientRect(); const base = b && b.width ? b : { left: 20, top: 60, width: 320, height: 60 };
      for (let i = 0; i < 3; i++) spawn({ x: base.left + 20 + i * 60, y: base.top + 10 + i * 6, w: 120, h: 36 }); n = 3; }
    return n;
  }
  bh.title = 'Black Hole'; // 2026-12-04 사용자 지시 'TOOLTIP 으로 MOUSE 올라가면 블랙홀을 영문으로'(종전 '누르면 운석 미리 보기')
  bh.addEventListener('pointermove', function (e) { bh.classList.toggle('hot', !!inCore(e)); });
  bh.addEventListener('pointerdown', function (e) { if (inCore(e)) { e.stopPropagation(); e.preventDefault(); demo(); } });
  window.jvBH = { start: start, stop: stop, demo: demo, spawn: function (r) { return spawn(r); }, state: function () { return { run: run, raf: !!raf, mets: mets.length, absorbed: absorbed, dust: dust.length, flare: flare, prev: prev.size, pos: mets.map(function (m) { return [Math.round(m.x), Math.round(m.y), m.ph, Math.round((m.k === undefined ? 1 : m.k) * 100) / 100]; }) }; } };
}

// 2026-12-07 사용자 지시 'ORBIT 에서 각각의 객체 사이를 점프해서 뛰어다니는 일러스트 아이콘'. 시안 5개(개구리, 토끼, 우주인, VM 로봇, 별똥별) 중 VM 로봇 선택
//   보이는 객체(항목 은하 = .jv-n, 메뉴 궤도 = .jv-m, 은하 모드에 따라) 중 앞쪽(z 150 이상)에서 가까운 4개 중 하나로 포물선 점프.
//   점프 중에도 출발, 도착 객체의 지금 위치를 따라감(은하가 돌아도 그 객체 위에 내려앉음). 말풍선 = 객체 이름과 건수
//   2026-12-07 사용자 '조금 천천히': 점프 0.42~0.84초 → 0.7~1.4초, 머묾 0.8~1.7초 → 1.4~2.6초, 착지 눌림 0.14 → 0.22초, 도약 준비 0.16 → 0.26초, 먼지 0.42 → 0.56초
//   켜고 끄기 = setMode(window.jvHop.start/stop). 움직임 줄이기 설정, 창 숨김, 확대(jvzoom) 때는 멈춤
function hopClient() {
  const stage = $('jvStage'), el = $('jvHop'), bub = $('jvHopBub'); if (!stage || !el || !bub) return;
  const reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const SIT = '<line x1="20" y1="4" x2="20" y2="10" stroke="var(--vm,#7c9cff)" stroke-width="1.6"/><circle cx="20" cy="4" r="2" fill="var(--vm,#7c9cff)"/><rect x="9" y="10" width="22" height="16" rx="6" fill="var(--vm,#7c9cff)"/><rect x="12" y="13" width="16" height="9" rx="4" fill="#0f1626"/><circle cx="16.5" cy="17.5" r="2" fill="#7ff0ff"/><circle cx="23.5" cy="17.5" r="2" fill="#7ff0ff"/><rect x="13" y="27" width="14" height="9" rx="3" fill="var(--vm,#7c9cff)" opacity=".8"/><rect x="12" y="35" width="5" height="3" rx="1.5" fill="#556"/><rect x="23" y="35" width="5" height="3" rx="1.5" fill="#556"/>';
  const AIR = '<line x1="20" y1="2" x2="20" y2="8" stroke="var(--vm,#7c9cff)" stroke-width="1.6"/><circle cx="20" cy="2" r="2" fill="#fff"/><rect x="9" y="8" width="22" height="16" rx="6" fill="var(--vm,#7c9cff)"/><rect x="12" y="11" width="16" height="9" rx="4" fill="#0f1626"/><path d="M14.5 16 q2 -2.5 4 0 M21.5 16 q2 -2.5 4 0" stroke="#7ff0ff" stroke-width="1.6" fill="none" stroke-linecap="round"/><rect x="13" y="25" width="14" height="8" rx="3" fill="var(--vm,#7c9cff)" opacity=".8"/><path d="M15 34 l2 6 l2 -6 z M21 34 l2 6 l2 -6 z" fill="#ffb347"/>';
  let run = false, raf = 0, cur = null, nxt = null, st = 'sit', t0 = 0, wait = 1600, face = 1, sr = null;
  function paint(pose) { if (el.dataset.pose === pose) return; el.innerHTML = '<svg viewBox="0 0 40 40">' + (pose === 'air' ? AIR : SIT) + '</svg>'; el.dataset.pose = pose; }
  function pool() {
    const b = document.body.classList; const out = [];
    if (!b.contains('jvgm-menu')) out.push.apply(out, stage.querySelectorAll('#jvSky .jv-n'));
    if (!b.contains('jvgm-obj')) out.push.apply(out, stage.querySelectorAll('#jvRing .jv-m'));
    return out.filter(function (n) { return n.offsetParent !== null; });
  }
  // 2026-12-11 R445 '멀어질수록 작고 흐리게': 앉은 객체 깊이 k = (zIndex - 10) / 200(client 가 zIndex = 110 + z*100, z -1~1 로 줌). 깊이 값이 없으면 1(맨 앞)
  function depth(n) { const z = Number(n.style.zIndex); return z > 0 ? Math.max(0, Math.min(1, (z - 10) / 200)) : 1; }
  function spot(n) { const r = n.getBoundingClientRect(); return { x: r.left - sr.left + r.width / 2, y: r.top - sr.top + 2, k: depth(n) }; }
  function choose() {
    const all = pool().filter(function (n) { return n !== cur; }); const front = all.filter(function (n) { return Number(n.style.zIndex || 0) >= 150; });
    const p = front.length ? front : all; if (!p.length) return null;
    const c = cur && cur.isConnected ? spot(cur) : { x: sr.width / 2, y: sr.height / 2 };
    const d = p.map(function (n) { const q = spot(n); return { n: n, d: Math.hypot(q.x - c.x, q.y - c.y) }; }).sort(function (a, b) { return a.d - b.d; });
    return d[Math.floor(Math.random() * Math.min(4, d.length))].n;
  }
  function label(n) { const b = n.querySelector('b'), c = n.querySelector('.jv-c'); const t = b ? b.textContent : String(n.title || n.textContent || '').split(' · ')[0]; return (t + (c && c.textContent ? '  ' + c.textContent : '')).trim(); }
  // 2026-12-07 사용자 '사이즈를 20% 정도 줄이고, 확대/축소 시 사이즈 같이': 기본 40 → 8px(사용자 11:1x 정정 '현재의 20% 사이즈, 1/5'. 먼저 적용한 32px 는 잘못 해석) → 16px(11:2x '너무 작음, 지금의 2배'), 휠 확대/축소 배율(window.jvFz, 객체 글자와 같은 값)을 곱함. 말풍선 글자, 점프 높이도 같은 배율
  function zf() { const z = Number(window.jvFz); return z > 0 ? z : 1; }
  //   place 의 d = 깊이(0 뒤 ~ 1 앞). 크기 16px × 배율 × (0.62 + 0.38d), 불투명도 0.32 + 0.68d(객체 불투명도 식과 같음). d 를 안 주면(태어남) 크기 그대로, 불투명도는 부른 쪽이 정함
  function place(x, y, sx, sy, rot, d) { const z = zf(), w = 16 * z * (d == null ? 1 : 0.62 + 0.38 * d); if (d != null) el.style.opacity = (0.32 + 0.68 * d).toFixed(3); if (el.dataset.w !== w.toFixed(1)) { el.dataset.w = w.toFixed(1); el.style.width = el.style.height = w.toFixed(1) + 'px'; bub.style.fontSize = (11 * z).toFixed(1) + 'px'; } el.style.transform = 'translate(' + (x - w / 2).toFixed(1) + 'px,' + (y - w).toFixed(1) + 'px)'; const s = el.firstChild; if (s) s.style.transform = 'scale(' + (sx * face).toFixed(3) + ',' + sy.toFixed(3) + ') rotate(' + (rot || 0).toFixed(1) + 'deg)'; }
  function showBub(n, x, y) { const t = label(n); /* 2026-12-07 사용자 'Enter 글자는 빼는 게 좋겠음' */ if (bub.textContent !== t) bub.textContent = t; bub.style.opacity = '1'; bub.style.transform = 'translate(' + (x - bub.offsetWidth / 2).toFixed(1) + 'px,' + (y - (Number(el.dataset.w) || 16 * zf()) - 22).toFixed(1) + 'px)'; }
  function dust(x, y) { if (reduce && !JV_MOTION.dust) return; for (let i = 0; i < 6; i++) { const d = document.createElement('i'); d.className = 'jvHopDust'; stage.appendChild(d); const vx = (5 + Math.random() * 4) * (i % 2 ? 1 : -1); const a = d.animate([{ transform: 'translate(' + x + 'px,' + y + 'px) scale(1)', opacity: 0.9 }, { transform: 'translate(' + (x + vx) + 'px,' + (y - 3 - Math.random() * 3) + 'px) scale(.3)', opacity: 0 }], { duration: 560, easing: 'ease-out' }); a.onfinish = function () { d.remove(); }; } }
  // 2026-12-07 사용자 '캐릭터가 5분 정도 돌아다닌 후에는 블랙홀로 천천히 유영, 블랙홀로 들어간 다음에는 핵에서 다시 태어남'
  //   life = 점프해 다닌 시간(창이 보이고 확대가 아닐 때만 셈). 300초가 되면 객체에 앉아 있다가 st 'drift': 그 자리에서 블랙홀(#jvBH) 가운데로
  //   블랙홀 가까이에서 0.8바퀴 도는 나선을 그리며(무대 안으로 자름) 16초 동안 천천히 떠감. 위아래로 흔들리고, 가까워질수록 작아지고 빨리 돌며 끝 15% 에서 사라짐.
  //   → st 'gone': 블랙홀에 들어간 뒤 60초 쉼(사용자 '1분 정도 후에 다시 태어나게', 창이 보이고 확대가 아닐 때만 셈)
  //   → st 'born': 핵(#jvCore) 가운데에서 빛 고리와 함께 1.4초 동안 커지며 나타남 → 핵에서 가까운 객체로 첫 점프 → life 0 부터 다시 셈. 처음 켤 때도 핵에서 태어남
  const LIFE = 300000, DRIFT = 16000, GONE = 60000, BORN = 1400; let life = 0, lastT = 0, dr = null, gone = 0, vt = 0;
  //   2026-12-07 사용자 '회전이 멈추면 캐릭터도 멈춤': 점프, 유영, 태어남, 쉼, 5분 셈은 로봇 시계 vt 로 돎. vt 는 window.jvHold(client tick 이 알림)가 거짓일 때만 감
  function center(id) { const e = $(id); if (!e) return null; const r = e.getBoundingClientRect(); if (!r.width) return null; return { x: r.left - sr.left + r.width / 2, y: r.top - sr.top + r.height / 2 }; }
  function coreAt() { return center('jvCore') || { x: sr.width / 2, y: sr.height / 2 }; }
  function holeAt() { return center('jvBH') || { x: sr.width - 40, y: 40 }; }
  function glow(x, y) { const g = document.createElement('i'); g.className = 'jvHopGlow'; stage.appendChild(g); const w = 16 * zf(); const a = g.animate([{ transform: 'translate(' + (x - w) + 'px,' + (y - w) + 'px) scale(.2)', opacity: 0.95 }, { transform: 'translate(' + (x - w) + 'px,' + (y - w) + 'px) scale(2.4)', opacity: 0 }], { duration: 1100, easing: 'ease-out' }); g.style.width = g.style.height = (2 * w).toFixed(1) + 'px'; a.onfinish = function () { g.remove(); }; }
  function hop(t) {
    if (st === 'sit' && (!cur || !cur.isConnected || cur.offsetParent === null)) { cur = choose(); nxt = null; t0 = t; paint('sit'); if (!cur) return; }
    if (st === 'sit') {
      const p = spot(cur), u = t - t0; let sy = 1, sx = 1;
      if (u < 220) { const k = u / 220; sy = 0.72 + 0.28 * k; sx = 1.18 - 0.18 * k; } // 착지 눌림
      else if (u > wait - 260) { const k = Math.min(1, (u - (wait - 260)) / 260); sy = 1 - 0.22 * k; sx = 1 + 0.12 * k; } // 도약 준비
      else sy = 1 + Math.sin(u / 180) * 0.03;
      place(p.x, p.y, sx, sy, 0, p.k); showBub(cur, p.x, p.y);
      if (life >= LIFE && u > 400) { startDrift(t); return; } // 착지 눌림 뒤면 언제든(프레임이 드문 때도 놓치지 않게)
      if (u > wait) { nxt = choose(); t0 = t; if (nxt) { st = 'air'; paint('air'); bub.style.opacity = '0'; } }
      return;
    }
    if (!nxt || !nxt.isConnected || nxt.offsetParent === null) { nxt = choose(); t0 = t; if (!nxt) { if (cur) { st = 'sit'; paint('sit'); } return; } }
    // 태어난 뒤 첫 점프 출발점 = born 마지막 위치(c.y + 8*zf). 핵 가운데에서 출발하면 8*zf 만큼 튐(R446)
    const c0 = coreAt(), a = cur && cur.isConnected ? spot(cur) : { x: c0.x, y: c0.y + 8 * zf() }, b = spot(nxt), D = Math.hypot(b.x - a.x, b.y - a.y), dur = 700 + Math.min(700, D * 1.5), u = Math.min(1, (t - t0) / dur);
    const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, H = (36 + D * 0.32) * Math.min(1.4, zf());
    const ka = a.k == null ? 1 : a.k; // 태어난 자리 출발이면 깊이 1(태어남 크기와 같음)
    face = b.x >= a.x ? 1 : -1; place(a.x + (b.x - a.x) * e, a.y + (b.y - a.y) * e - Math.sin(Math.PI * u) * H, 0.92, 1.12, (u - 0.5) * 30 * face, ka + (b.k - ka) * e);
    if (u >= 1) { cur = nxt; nxt = null; st = 'sit'; t0 = t; wait = 1400 + Math.random() * 1200; paint('sit'); dust(b.x, b.y); }
  }
  function startDrift(t) { const p = cur ? spot(cur) : coreAt(), h = holeAt(); dr = { a: Math.atan2(p.y - h.y, p.x - h.x), r: Math.max(1, Math.hypot(p.x - h.x, p.y - h.y)), k: p.k == null ? 1 : p.k }; st = 'drift'; t0 = t; cur = nxt = null; paint('air'); bub.style.opacity = '0'; }
  function drift(t) {
    const h = holeAt(), u = Math.min(1, (t - t0) / DRIFT), e = u * u * (3 - 2 * u), dk = dr.k == null ? 1 : dr.k, w = 16 * zf() * (0.62 + 0.38 * dk);
    const r = dr.r * (1 - e), a = dr.a + Math.pow(e, 4) * Math.PI * 1.6, bob = Math.sin((t - t0) / 650) * 6 * (1 - e); // 도는 것은 블랙홀 가까이에서(e^4). 미리보기에서 e 비례 회전이 무대 밖(-148, -207)으로 나가 바꿈
    const k = 1 - 0.85 * Math.pow(u, 1.6); face = 1;
    place(Math.max(w / 2, Math.min(sr.width - w / 2, h.x + Math.cos(a) * r)), Math.max(w, Math.min(sr.height, h.y + Math.sin(a) * r + bob + (w / 2) * e)), k, k, ((t - t0) / 1000) * 40 * (0.3 + 2 * u), dk);
    el.style.opacity = ((0.32 + 0.68 * dk) * (u > 0.85 ? Math.max(0, (1 - u) / 0.15) : 1)).toFixed(3); // R445 출발 객체 깊이 유지
    if (u >= 1) { st = 'gone'; gone = 0; life = 0; el.style.opacity = '0'; }
  }
  function born(t) {
    if (t0 < 0) { t0 = t; const c0 = coreAt(); glow(c0.x, c0.y); }
    const c = coreAt(), u = Math.min(1, (t - t0) / BORN), k = u < 0.7 ? (u / 0.7) * 1.15 : 1.15 - 0.15 * ((u - 0.7) / 0.3);
    face = 1; paint('sit'); el.style.opacity = Math.min(1, u * 2.5).toFixed(3); place(c.x, c.y + 8 * zf(), Math.max(0.01, k), Math.max(0.01, k), 0);
    if (u >= 1) { el.style.opacity = '1'; cur = null; nxt = choose(); t0 = t; if (nxt) { st = 'air'; paint('air'); } else t0 = -1; }
  }
  function hopTick(t) {
    raf = 0; if (!run) return;
    if (document.visibilityState !== 'hidden' && !document.body.classList.contains('jvzoom')) {
      const dt = lastT ? Math.min(100, t - lastT) : 0, hold = !!window.jvHold; lastT = t; sr = stage.getBoundingClientRect(); if (!hold) vt += dt;
      if (st === 'gone') { if (!hold) gone += dt; if (gone >= GONE) { st = 'born'; t0 = -1; } } else if (st === 'born') born(vt); else if (st === 'drift') drift(vt); else { if (!hold) life += dt; hop(vt); }
    } else lastT = 0;
    raf = requestAnimationFrame(hopTick);
  }
  // 2026-12-09 사용자 'PULSE MODE 에서 외계인을 살렸는데, 보이지 않습니다': 실제 창 기록(pulse_diag.json 12-09 15:02) = 움직임 줄이기 켜짐(reduce true, Windows 애니메이션 표시 끔).
  //   종전 = 움직임 줄이기면 로봇을 숨기고(display none) 끝냄 → 설정 orbitAlien 을 켜도 안 보임. 설정에서 켠 것 = 사용자가 보겠다고 고른 것이라 움직임 줄이기와 관계없이 보임(12-08 자동 회전과 같은 기준). 착지 먼지만 끔
  function hopStart() { if (reduce && !JV_MOTION.robot) return; el.style.display = ''; bub.style.display = ''; if (!run) { run = true; cur = nxt = null; st = 'born'; t0 = -1; life = 0; lastT = 0; el.style.opacity = '0'; raf = requestAnimationFrame(hopTick); } }
  // 2026-12-07 사용자 '설정에서 외계인을 사용안함으로 변경했을 때, 잔상이 그대로 남아 있습니다': 종전 멈춤 = 움직임만 멈추고 로봇이 마지막 자리에 남음.
  //   멈추면 로봇 숨김(opacity 0, 그림 지움), 말풍선 숨김, 남은 먼지 지움. 다시 켜면 hopStart 가 태어남(born)부터 그림
  function hopStop() { run = false; if (raf) cancelAnimationFrame(raf); raf = 0; cur = nxt = null; bub.style.opacity = '0'; el.style.opacity = '0'; el.innerHTML = ''; el.dataset.pose = ''; stage.querySelectorAll('.jvHopDust').forEach(function (d) { try { d.getAnimations().forEach(function (a) { a.cancel(); }); } catch (e) { } d.remove(); }); }
  // 2026-12-07 사용자 지시 '캐릭터가 올라가 있는 상태에서 엔터 키 입력하면 해당 창 클릭과 동일하도록 반응'
  //   로봇이 앉아 있는(st sit) 객체에 click() = 마우스 누름과 같은 동작(항목 = 칸 열기/빼기, 메뉴 = 첫 누름 고름, 3초 안 다시 누름 실행).
  //   입력칸, 선택 상자, 무대 밖 단추에 초점이 있으면 그 쪽 Enter 그대로. 무대 안 객체에 초점이 있어도 로봇 쪽이 먼저(capture 단계, 기본 동작 막음).
  //   누른 뒤 같은 객체에 3.2초 이상 머묾(메뉴 다시 누름 실행 시간 3초 안에 다시 Enter 가능)
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !run || st !== 'sit' || !cur || !cur.isConnected || cur.offsetParent === null) return;
    const b = document.body.classList; if (!b.contains('jv') || b.contains('jvzoom')) return;
    const a = document.activeElement, tg = a && a.tagName;
    if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT' || (a && a.isContentEditable)) return;
    if (a && a !== document.body && !stage.contains(a)) return;
    e.preventDefault(); e.stopPropagation(); const n = cur; t0 = vt; wait = Math.max(wait, 3200); n.click();
  }, true);
  function hopEnter() { const n = cur; if (!run || st !== 'sit' || !n) return false; t0 = vt; wait = Math.max(wait, 3200); n.click(); return true; }
  window.jvHop = { start: hopStart, stop: hopStop, enter: hopEnter, ageTo: function (ms) { life = ms; }, goneTo: function (ms) { gone = ms; }, state: function () { return { run: run, raf: !!raf, pose: el.dataset.pose || '', on: cur ? label(cur) : '', st: st, life: Math.round(life / 1000), gone: Math.round(gone / 1000), hold: !!window.jvHold, vt: Math.round(vt) }; } };
}

// cfg = { alien(캐릭터 표시), galaxy(처음 은하) } · VM 설정 orbitAlien, orbitGalaxy(orchestra.js 가 넘김)
// 개선안 20261212072622_VISION: 움직임 줄이기(prefers-reduced-motion) 켜짐일 때 효과별로 움직일지 정하는 표 1개. true = 움직임 줄이기와 관계없이 움직임
//   근거 = 실제 창 기록(.vibe/orch/pulse_diag.jsonl) reduce true 가 2026-12-08 부터 계속, 사용자 지적 U96~U98(회전 안 보임), 12-09 외계인 안 보임
//   spin = 구 자동 회전, ring = 궤도 회전, robot = 점프 로봇. 나머지 효과는 움직임 줄이기면 끔. 효과를 더하면 이 표에 키를 더하고 웹뷰에서 JV_MOTION.<키> 로 봄
const MOTION_POLICY = { spin: true, ring: true, robot: true, bjScroll: false, blackhole: false, meteor: false, dust: false, zoomRing: false, zoomAnim: false, focusAnim: false, layoutAnim: false };
function script(cfg) {
  const c = { alien: !!(cfg && cfg.alien), galaxy: cfg && ['both', 'obj', 'menu'].includes(cfg.galaxy) ? cfg.galaxy : 'both' };
  return 'window.JV_CFG = ' + JSON.stringify(c) + ';\nwindow.addEventListener(\'message\', function (e) { const m = e.data || {}; if (m.type !== \'orbitCfg\' || !m.cfg) return; const g0 = (window.JV_CFG || {}).galaxy; window.JV_CFG = Object.assign({}, window.JV_CFG, m.cfg); if (m.cfg.galaxy && m.cfg.galaxy !== g0 && window.jvSetGm) window.jvSetGm(m.cfg.galaxy); if (window.jvHop && document.body.classList.contains(\'jv\')) { if (window.JV_CFG.alien) window.jvHop.start(); else window.jvHop.stop(); } });\nconst JV_MOTION = ' + JSON.stringify(MOTION_POLICY) + ';\nconst JV_OBJS = ' + JSON.stringify(OBJS) + ';\nconst JV_ALPHA = ' + ALPHA_DEF + ';\nconst VOICE_WORDS = ' + JSON.stringify(VOICE_WORDS) + ';\nconst jvParse = ' + parseCmd.toString() + ';\n(' + bhClient.toString() + ')();\n(' + hopClient.toString() + ')();\n(' + client.toString() + ')();\n';
}

module.exports = { MOTION_POLICY, OBJS, VOICE_WORDS, ALPHA_DEF, parseCmd, css, button, markup, script, client, bhClient, hopClient };

// VMO 자비스 모드 시험(2026-12-02, 플랜 Doc/VMO_JARVIS_MODE_PLAN_20261202.md J1~J7)
//   orchestra.js html() 결과에 자비스 모드 단추, 무대, 부하 띠, 스크립트가 들어갔는지, 객체 15개가 가리키는 영역이 화면에 있는지 본다(VS Code 없이)
//   사용: node test/t_orch_jarvis.js <VibeManager 폴더>
'use strict';
const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x === undefined ? '' : x); if (!c) ok = false; };
const J = require(path.join(dir, 'orch-jarvis'));
const fnBody = (js, name) => { const i = js.indexOf(`function ${name}(`); if (i < 0) return ''; let d = 0; for (let k = js.indexOf('{', i); k < js.length; k++) { if (js[k] === '{') d++; else if (js[k] === '}' && --d === 0) return js.slice(i, k + 1); } return ''; };

chk('객체 15개', J.OBJS.length === 15, J.OBJS.length);
chk('객체 키 중복 없음', new Set(J.OBJS.map(o => o.k)).size === J.OBJS.length);
chk('부하 영역은 객체에서 뺌(하단 띠로 보임)', !J.OBJS.some(o => (o.keep || []).includes('bLoad')));
chk('객체마다 탭 또는 상황판 영역 하나', J.OBJS.every(o => !!o.tab !== !!(o.keep && o.keep.length)));

for (const lang of ['ko', 'en']) {
  const html = require(path.join(dir, 'orchestra')).html({ root: 'C:\\x', vibeDir: 'C:\\x\\.vibe', extDir: dir, language: lang }, { tab: '' });
  const js = (html.match(/<script>([\s\S]*?)<\/script>/g) || []).map(s => s.replace(/^<script>|<\/script>$/g, '')).join('\n');
  let perr = ''; try { new Function(js); } catch (e) { perr = e.message; }
  chk(`${lang}: 웹뷰 스크립트 구문`, !perr, perr);
  // 2026-12-03 VM 기능 메뉴 회전 그룹(20:0x VMO 포함 9개, 순서 VMO, VMW, VMU, VMA, 나머지)
  const vmi = (html.match(/<button class="vmit[^"]*" role="menuitem" data-c="([^"]+)"/g) || []).map(x => x.replace(/.*data-c="|"$/g, ''));
  chk(`${lang}: 메뉴 그룹 원천 #vmiMenu 9개, 앞 4개 = VMO, VMW, VMU, VMA`, vmi.length === 9 && vmi.slice(0, 4).join() === 'vibeManager.openOrchestra,vibeManager.openJobs,vibeManager.openWorkbench,vibeManager.openWorkbenchFree' && vmi[4] === 'vibeManager.openFlow', vmi.join(','));
  chk(`${lang}: 메뉴 그룹 무대(#jvRing), 궤도(#jvOrbit) 각 1개`, ['jvRing', 'jvOrbit'].every(id => (html.match(new RegExp(`id="${id}"`, 'g')) || []).length === 1));
  chk(`${lang}: 메뉴 그룹 = #vmiMenu 순서 그대로(VMO 포함), 같은 'cmd' 메시지`, /#vmiMenu \.vmit/.test(js) && /\.filter\(function \(b\) \{ return !!b\.dataset\.c; \}\)/.test(js) && !/b\.dataset\.c !== 'vibeManager\.openOrchestra'/.test(js) && /type: 'cmd', command: M\[j\]\.c/.test(js));
  chk(`${lang}: 첫 누름 = 고름, 다시 누름 = 실행(3초)`, /if \(armed === j\) \{ armed = -1;[^}]*postMessage/.test(js) && /armT = setTimeout\(function \(\) \{ armed = -1;[\s\S]{0,40}\}, 3000\)/.test(js));
  chk(`${lang}: 메뉴 단추 누름은 끌기 회전으로 안 받음`, js.includes("e.target.closest('.jv-n, .jv-m')"));
  chk(`${lang}: 두 번째 은하 회전 = 첫 은하와 반대, 마우스 올림·고름·끌기·칸 열림이면 멈춤`, /if \(MN && !ringHold && armed < 0 && !drag && !sels\.length && !reduce && t > idleAt\) \{ ringA -= /.test(fnBody(js, 'tick')));
  // 2026-12-03 사용자 지시(13:41): 처음 방식 = 같은 핵 둘레 기울어진 궤도, 같은 카메라, 구와 반대 방향. 두 번째 은하 없음
  chk(`${lang}: 핵 1개(#jvCore), 두 번째 핵 없음`, (html.match(/id="jvCore"/g) || []).length === 1 && !html.includes('jvCore2'));
  const lay = fnBody(js, 'layout');
  chk(`${lang}: 궤도 = 같은 핵(cx, cy), 같은 카메라(rotY, rotX), 기울기 RING_TILT 1.12, 반지름 RING_R 1.32`, /RING_TILT = 1\.12, RING_R = 1\.32/.test(js) && /function ringPt\(a\)/.test(js) && /X: cx \+ x1 \* R2 \* f, Y: cy \+ y2 \* R2 \* f/.test(lay) && /pj\(ringPt\(ringA \+ j \* Math\.PI \* 2 \/ MN\)\)/.test(lay) && !/rotY2|cx2|cyB/.test(js));
  chk(`${lang}: 끌기 = 구와 궤도 같이 회전`, !/function nearB\(/.test(js) && /    rotY = ny; rotX = nx; \}\);/.test(js));
  chk(`${lang}: 첫 은하도 마우스 올림이면 회전 멈춤`, /t > idleAt && !skyHold/.test(fnBody(js, 'tick')) && /skyHold = true/.test(js));
  chk(`${lang}: 객체 이름 = 영문(항목·궤도 단추, 칸 머리, 메뉴 data-en)`, /<b>' \+ esc\(o\.en\) \+ '<\/b><span class="jv-c"><\/span><\/button>/.test(js) && /hd\.innerHTML = '<i class="jv-d"><\/i><b>' \+ esc\(o\.en\)/.test(js) && /t: b\.dataset\.en \|\|/.test(js)
    && (html.match(/class="vmit[^"]*" role="menuitem" data-c="[^"]+" data-en="[^"]+"/g) || []).length === 9);
  // 2026-12-03 사용자 지시: 휠 확대·축소 = 마우스 자리 기준, 두 칸(지금 실행 중, BATCH JOB)은 왼쪽 자리 비움 + 은하 왼쪽 끝까지 배율 맞춤
  chk(`${lang}: 휠 = zoomAt(마우스 자리), pan 으로 마우스 자리 고정`, /zoomAt\(Math\.max\(0\.6, Math\.min\(1\.5, dist \* \(e\.deltaY > 0 \? 0\.93 : 1\.07\)\)\), e\.clientX, e\.clientY\)/.test(js) && /pan = Math\.abs\(nd - 1\) < 0\.035 \? null : \{ x: px - \(px - p0\.x\) \* k, y: py - \(py - p0\.y\) \* k \}/.test(js));
  chk(`${lang}: 배치 = 기준 자리 계산 뒤 pan + 기준 × dist, 왼쪽 칸 자리(dockRes) 비움`, /const L0 = Math\.min\(dockRes/.test(lay) && /cx = pz\.x \+ cx \* dist/.test(lay) && !/h \* 0\.38\) \* dist/.test(lay));
  chk(`${lang}: 칸 배율 = 은하 왼쪽 끝까지(gRoom)`, /Math\.min\(1\.2, 0\.8 \* dist, gRoom \/ 440\)/.test(js));
  // 2026-12-03 사용자 지시: 상세 보기 방식 라디오(오른쪽 칸 / ZOOM) · ZOOM = 객체 세계로 확대, 영역 누르면 더 확대, ZOOM OUT 한 단계씩 · 애니메이션 · 화면 일부만 차지(뒤 은하 보임)
  chk(`${lang}: 보기 방식 라디오 1개(side 기본, zoom), 이동 막대 #jvZb 1개`, (html.match(/id="jvView"/g) || []).length === 1 && /name="jvView" value="side" checked/.test(html) && /name="jvView" value="zoom"/.test(html) && (html.match(/id="jvZb"/g) || []).length === 1);
  chk(`${lang}: 라디오 = 부하 띠 바로 옆으로 옮김`, /insertBefore\(vw, band\.nextSibling\)/.test(fnBody(js, 'bandTop')));
  chk(`${lang}: 객체 누름 = 방식에 따라 zOpen 또는 오른쪽 칸`, /function openObj\(i\) \{ if \(view === 'zoom'\)/.test(js) && /openObj\(i\); \}\);/.test(js));
  chk(`${lang}: 영역 누름 = zIn, 단추·입력·링크 누름은 확대 안 함`, /e\.preventDefault\(\); zIn\(t, e\);/.test(js) && /BUTTON\|A\|INPUT\|SELECT\|TEXTAREA\|LABEL\|SUMMARY\|OPTION/.test(js));
  chk(`${lang}: Esc, Backspace = 한 단계 나옴(zOut), 이동 막대 단계 누르면 그 단계로`, /zI >= 0 && \(e\.key === 'Escape' \|\| e\.key === 'Backspace'\)\) \{ e\.preventDefault\(\); zOut\(\); \}/.test(js) && /function zTo\(lv\)/.test(js));
  chk(`${lang}: 내용이 다시 그려지면 zHeal(같은 id 로 다시 찾음)`, /zI >= 0 && !force\) zHeal\(\)/.test(js) && /document\.getElementById\(id\)/.test(fnBody(js, 'zHeal')));
  chk(`${lang}: 애니메이션 = FLIP(zFlip) + 퍼지는 고리(zRing) + 은하 확대`, /function zFlip\(/.test(js) && /function zRing\(/.test(js) && html.includes('@keyframes jvZr{') && /body\.jv\.jvzoom #jvStage\{transform:scale\(1\.45\)/.test(html));
  chk(`${lang}: 세계 = 화면 일부(--jvZx 좌우 여백), 뒤 은하·왼쪽 칸 흐리게 남김`, html.includes('--jvZx:clamp(12px,9vw,170px)') && html.includes('left:var(--jvZx);right:var(--jvZx);width:auto') && /jvzoom #jvStage\{[^}]*opacity:\.42/.test(html) && /jvzoom \.jvdock\{opacity:\.35/.test(html));
  chk(`${lang}: 움직임 줄이기 설정이면 ZOOM 애니메이션 끔`, /@media \(prefers-reduced-motion:reduce\)\{body\.jv #jvStage\{transition:none\}/.test(html) && /if \(reduce \|\| !r0/.test(js));
  chk(`${lang}: 일반 모드로 바꾸면 ZOOM 닫음, 방식 저장 jvView`, /if \(!on\) \{ zShut\(true\);/.test(js) && /jvView: view/.test(js) && /s0\.jvView === 'zoom'/.test(js));
  // 2026-12-03 사용자 지시: 가운데 V 아이콘 더블클릭 = 은하 순환(항목 → 메뉴 → 둘 다 → 항목). 21:3x 사용자 지시: 처음 = 둘 다(기능과 메뉴 같이)
  chk(`${lang}: 은하 순환 순서 obj → menu → both, 처음 both(기능과 메뉴 같이)`, /const GM = \['obj', 'menu', 'both'\]; let gm = 'both'/.test(js) && /  setGm\('both'\);/.test(js) && !/  setGm\('obj'\);/.test(js) && /\? v : 'both';/.test(js) && /setGm\(GM\[\(GM\.indexOf\(gm\) \+ 1\) % GM\.length\]\)/.test(js));
  chk(`${lang}: 더블클릭 = 보이는 핵 자리만(coreHit), 핵 누름은 칸 닫지 않음`, /stage\.addEventListener\('dblclick', function \(e\) \{ if \(!coreHit\(/.test(js) && /if \(!mv && !onCore\) close\(\)/.test(js) && html.includes('body.jv .jv-core{pointer-events:auto;cursor:pointer'));
  chk(`${lang}: 숨김 CSS(항목만 = 궤도 숨김, 메뉴만 = 항목 구 숨김, 핵은 늘 보임)`, html.includes('body.jv.jvgm-obj #jvRing,body.jv.jvgm-obj #jvOrbitS,body.jv.jvgm-menu #jvSky{opacity:0;visibility:hidden') && html.includes('body.jv.jvgm-menu #jvLines line{stroke-opacity:0}'));
  chk(`${lang}: 바뀔 때 자리 부드럽게 이동(gC → 목표), 끝날 때까지 루프`, /gC\[k\] \+= \(tg\[k\] - gC\[k\]\) \* a/.test(js) && /if \(more \|\| drag \|\| gMove\) loop\(\)/.test(js) && /function face\(i\) \{ if \(gm === 'menu'\) setGm\('both'\);/.test(js));
  chk(`${lang}: 메뉴만 = 둘 다와 같은 모양(구 S / RING_R, 궤도 S × RING_GROW 를 화면 안으로 자름, 12-03 겹침 줄임), 항목만 = 구 S`, /R = gm === 'obj' \? S : S \/ RING_R, R2 = gm === 'obj' \? S \* 0\.3 : Math\.max\(S, Math\.min\(S \* RING_GROW, \(Wb - 200\) \/ 2, h \/ 2 - 40\)\);/.test(js) && /RING_GROW = 1\.3/.test(js));
  { let d = 0, bad = 0; const css = (html.match(/<style>([\s\S]*?)<\/style>/) || [])[1] || ''; for (const ch of css) { if (ch === '(') d++; else if (ch === ')') d--; if (d < 0) bad++; } chk(`${lang}: CSS 괄호 짝 맞음(규칙 깨짐 방지)`, d === 0 && bad === 0, d); }
  chk(`${lang}: 마우스 올린 단추 = 맨 앞, 불투명`, html.includes('.jv-n:hover,.jv-m:hover,.jv-m.arm{opacity:1!important;z-index:400!important}'));
  chk(`${lang}: 모드 단추 1개(#jvBtn), 상단 #stop 앞`, (html.match(/id="jvBtn"/g) || []).length === 1 && html.indexOf('id="jvBtn"') < html.indexOf('id="stop"'));
  chk(`${lang}: 무대, 상세 머리, 부하 띠 각 1개`, ['jvStage', 'jvHd', 'jvBand', 'jvSky', 'jvX'].every(id => (html.match(new RegExp(`id="${id}"`, 'g')) || []).length === 1));
  chk(`${lang}: 자비스 CSS 가 <style> 안`, html.indexOf('body.jv .pane{display:none!important}') > 0 && html.indexOf('body.jv .pane{display:none!important}') < html.indexOf('</style>'));
  chk(`${lang}: 스크립트가 처음 show() 뒤`, js.indexOf('const JV_OBJS') > js.indexOf("(st0&&st0.tab) || 'board');"));
  chk(`${lang}: aLoad 끝에서 jvLoad 호출`, /function aLoad\(d\)\{[\s\S]*?window\.jvLoad\(L\)[\s\S]*?\n\}/.test(js));
  for (const o of J.OBJS) {
    if (o.tab) chk(`${lang}: ${o.k} 탭 화면 #${o.tab}`, html.includes(`class="pane" id="${o.tab}"`));
    for (const id of o.keep || []) chk(`${lang}: ${o.k} 상황판 영역 #${id}`, html.includes(`id="${id}"`));
    if (o.cnt) chk(`${lang}: ${o.k} 건수 원천 #${o.cnt}`, html.includes(`id="${o.cnt}"`));
  }
  chk(`${lang}: 일반 모드 탭 8개 유지`, (html.match(/<button class="tab" data-t=/g) || []).length === 8);
  // 2026-12-02 추가: 투명도 조절, VM 아이콘 핵, 음성 명령
  chk(`${lang}: 음성 단추, 명령 줄, 불투명도 조절 각 1개`, ['jvMic', 'jvVoice', 'jvVoiceT', 'jvCmd', 'jvA', 'jvAv'].every(id => (html.match(new RegExp(`id="${id}"`, 'g')) || []).length === 1));
  chk(`${lang}: 가운데 핵 = VM 아이콘(글자 VMO 아님)`, /id="jvCore"[^>]*><svg[^>]*>.*M4 5\.2 L9\.4 15\.6/.test(html) && !/id="jvCore"[^>]*>VMO</.test(html));
  chk(`${lang}: 상세 창 배경 = 조절 값(--jvBg)`, html.includes('background:var(--jvBg,var(--vscode-editor-background,#808080))'));
  chk(`${lang}: 웹뷰가 jvVoice 결과를 받음`, /m\.type==='jvVoice'/.test(js));
  // 2026-12-02 모드 단추 = 둥근 칩, 지금 실행 중·BATCH JOB 고정 칸
  chk(`${lang}: 모드 단추 = chip 클래스(다른 칩과 같은 둥근 단추)`, /<button class="chip jvBtn" id="jvBtn"/.test(html));
  chk(`${lang}: 고정 칸 2개(왼쪽 위 jvDockRun, 왼쪽 아래 jvDockBj)`, ['jvDockRun', 'jvDockBj'].every(id => (html.match(new RegExp(`id="${id}"`, 'g')) || []).length === 1) && html.includes('body.jv #jvDockRun{top:var(--jvTop)') && html.includes('body.jv #jvDockBj{bottom:36px'));
  chk(`${lang}: 고정 칸 옮기기·되돌리기 함수`, js.includes('function dockAll()') && js.includes('function undockAll()') && /undockAll\(\)/.test(fnBody(js, 'setMode')));
  chk(`${lang}: 고정 칸 크기 = 휠 거리와 같이 변함(dockScale, 휠에서 호출, 기본 0.8배)`, js.includes('function dockScale()') && /addEventListener\('wheel'[\s\S]{0,200}dockScale\(\)/.test(js) && js.includes('0.8 * dist'));
  // 2026-12-02 세로 유동 배치, 닫기
  chk(`${lang}: BATCH JOB 위치 = 아래에 붙임, 높이 화면 30% 이하, 지금 실행 중과 6px`, /bj\.style\.bottom = JV_BOT/.test(fnBody(js, 'dockScale')) && /H \* BJ_PCT/.test(js) && js.includes('BJ_PCT = 0.30') && /T \+ rVis \+ DOCK_GAP/.test(js));
  chk(`${lang}: 내용 높이 변화 감시(ResizeObserver)`, /new ResizeObserver\(dockLater\)/.test(js) && /dockRO\.observe\(b\)/.test(js));
  chk(`${lang}: 칸 안 목록 높이 제한 풂`, html.includes('.jvdock #bRun,.jvdock .bj-tw{max-height:none!important'));
  chk(`${lang}: 닫기 단추 2개(run, bj), 닫으면 숨김`, (html.match(/class="ib jvdx" data-k="(run|bj)"/g) || []).length === 2 && html.includes('body.jv .jvdock:has(>section):not(.off){display:block'));
  chk(`${lang}: 닫은 상태 저장·복원(jvDockOff), 오른쪽 칸 '왼쪽 고정'`, js.includes('jvDockOff: dockOff.slice()') && /s0\.jvDockOff/.test(js) && /dockOn\(o\.k\); drop\(i\)/.test(js));
  chk(`${lang}: 부하 띠 = 자비스 모드에서 상단 h1 뒤로 옮김(투명), 일반 모드 원래 자리`, /function bandTop\(v\)/.test(js) && /bandTop\(on\)/.test(fnBody(js, 'setMode')) && html.includes('body.jv .top #jvBand{flex:1 1 auto') && /\.top #jvBand\{[^}]*background:transparent/.test(html));
  chk(`${lang}: 부하 항목 상단 오른쪽 정렬`, html.includes('body.jv .top #jvBand>.jvb:first-child{margin-left:auto}') && html.includes('body.jv .top>.sp{display:none}'));
  chk(`${lang}: 지금 실행 중 = 막대 없이 다 보임(높이 제한 없음, overflow hidden)`, html.includes('body.jv #jvDockRun{overflow:hidden!important}') && /run\.style\.maxHeight = 'none'/.test(fnBody(js, 'dockScale')));
  chk(`${lang}: BATCH JOB 막대 숨김`, html.includes('body.jv #jvDockBj::-webkit-scrollbar{display:none}'));
  chk(`${lang}: BATCH JOB 이름 줄 칸 위 고정, 이름 = 요청 이름 + 전체 요청 진척율`, html.includes('body.jv #jvDockBj .bj-top{position:sticky;top:0') && html.includes('function bjName(d)') && html.includes('j.done+\'/\'+j.total+\' (\'+j.pct+\'%)</b>') && html.includes('<div class="bj-top">\'+bjName(d)'));
  chk(`${lang}: 두 칸 내용 흐리게(불투명도 45%, 마우스 올리면 90%)`, html.includes('body.jv .jvdock>section{opacity:.45') && html.includes('body.jv .jvdock:hover>section{opacity:.9}'));
  chk(`${lang}: BATCH JOB 자동 스크롤(끝 2초 머문 뒤 처음으로)`, js.includes('BJ_SPEED = 27, BJ_HOLD = 2000; let bjPos = 0') && /bjPos = 0; bj\.scrollTop = 0/.test(fnBody(js, 'bjAuto')) && /bjAutoStart\(\)/.test(fnBody(js, 'setMode')));
  chk(`${lang}: 두 칸 유리 음영(흐림 16px)`, html.includes('backdrop-filter:blur(16px) saturate(120%)!important'));
  chk(`${lang}: 선택 해제 뒤 대기 중에도 회전 루프 유지`, /!drag && !sels\.length && !reduce\) \{ if \(t > idleAt && !skyHold\) rotY \+= [^;]+; more = true; \}/.test(fnBody(js, 'tick')));
  chk(`${lang}: BATCH JOB 멈춤 = 매 프레임 실제 :hover 로 판단(나가면 다시 흐름)`, /bj\.matches\(':hover'\)/.test(fnBody(js, 'bjAuto')) && !/pointerenter', function \(\) \{ bjHover = true/.test(js));
  // 2026-12-02 여러 개 선택(오른쪽 위아래 분할)
  chk(`${lang}: 칸 CSS(.pane.jvslot, .jvbs, .jvsh)`, ['body.jv .pane.jvslot{display:flex!important', 'body.jv .jvbs{display:flex', 'body.jv .jvsh{display:flex'].every(x => html.includes(x)));
  chk(`${lang}: 한 칸만 보이던 .pane.on 규칙 없음`, !html.includes('body.jv.jvopen .pane.on{'));
  chk(`${lang}: 음성 drop = 그 칸만 닫음(zoom 중이면 그 세계만), 전체 닫기와 따로`, /else if \(c\.act === 'drop'\) \{ const i = O\.findIndex[^}]*\}\); if \(i >= 0\) \{ if \(zI === i\) zShut\(false\); else drop\(i\);/.test(fnBody(js, 'runCmd')));
  chk(`${lang}: 칸 만들기·빼기·배치 함수`, ['function mkSlot(i)', 'function rmSlot(i)', 'function place()', 'function drop(i)', 'function maxSel()'].every(x => js.includes(x)));
  chk(`${lang}: 상황판 영역은 주석 표지로 원래 자리에 되돌림`, /createComment\('jv:'/.test(js) && /insertBefore\(m\.el, m\.mark\)/.test(js));
}

// 명령 해석
const P = J.parseCmd;
for (const [t, act, k] of [['사건 보여줘', 'pick', 'inc'], ['개선안', 'pick', 'prop'], ['시간별 흐름 열어', 'pick', 'tl'], ['오늘 흐름', 'pick', 'flow'], ['서버 상태', 'pick', 'srv'],
  ['배치 잡', 'pick', 'bj'], ['로그 보여줘', 'pick', 'log'], ['닫아', 'close'], ['일반 모드로', 'normal'], ['부하 알려줘', 'load'], ['CPU 얼마야', 'load'], ['요약해줘', 'brief'],
  ['show incidents', 'pick', 'inc'], ['close', 'close'], ['', 'none'], ['날씨 어때', 'none'],
  // 2026-12-03 R358: 닫기 낱말 + 객체 낱말 = 그 칸만 닫기
  ['사건 닫아', 'drop', 'inc'], ['로그 그만', 'drop', 'log'], ['close incidents', 'drop', 'inc'], ['시간별 흐름 닫아', 'drop', 'tl']]) {
  const r = P(t); chk(`명령 '${t}' → ${act}${k ? ' ' + k : ''}`, r.act === act && (!k || r.k === k), JSON.stringify(r));
}
chk('음성 낱말이 가리키는 객체 키 = 15개 전부', Object.keys(J.VOICE_WORDS).sort().join() === J.OBJS.map(o => o.k).sort().join());
chk('상세 창 기본 불투명도 50% 미만(뒤 배경 보임)', J.ALPHA_DEF >= 0 && J.ALPHA_DEF < 50, J.ALPHA_DEF);

// 음성 스크립트: PS 5.1 이 BOM 없는 파일을 ANSI 로 읽으므로 ASCII 만
for (const f of ['listen.ps1', 'say.ps1']) { const b = require('fs').readFileSync(path.join(dir, 'voice', f)); chk(`voice/${f} ASCII 만`, b.every(x => x < 128)); }

// 일반 모드 화면 변경 = 자비스 삽입 4곳 + aLoad 1줄뿐인지(삽입분을 빼면 백업본과 같음)
try {
  const fs = require('fs'); const bak = path.join(dir, 'orchestra.js.bak_20261202_jarvis');
  if (fs.existsSync(bak)) {
    const strip = s => s.replace(/\r\n/g, '\n')
      .replace("${require('./orch-jarvis').css()}\n", '')
      .replace("  ${require('./orch-jarvis').button(T)}<button", '  <button')
      .replace("${require('./orch-jarvis').markup(T)}\n", '')
      .replace("// 2026-12-02 자비스 모드(orch-jarvis.js, 플랜 Doc/VMO_JARVIS_MODE_PLAN_20261202.md)\n${require('./orch-jarvis').script()}\n", '')
      .replace("  if(typeof window.jvLoad==='function') window.jvLoad(L); // 2026-12-02 자비스 모드 하단 부하 띠(orch-jarvis.js)\n", '')
      .replace("  if(m.type==='jvVoice'){ if(typeof window.jvVoice==='function') window.jvVoice(m); return; } // 2026-12-02 자비스 모드 음성 명령 결과(orch-jarvis.js, orch-voice.js)\n", '');
    const cur = strip(fs.readFileSync(path.join(dir, 'orchestra.js'), 'utf8')); const old = fs.readFileSync(bak, 'utf8').replace(/\r\n/g, '\n');
    // 다른 세션이 그 뒤 orchestra.js 를 고쳤으면 비교하지 않음(시각 비교)
    if (fs.statSync(path.join(dir, 'orchestra.js')).mtimeMs - fs.statSync(bak).mtimeMs < 3600000) chk('일반 모드 코드 = 백업본 + 삽입 5곳', cur === old, cur.length + ' / ' + old.length);
    else console.log('INFO 백업 뒤 1시간 넘게 지나 일반 모드 동일성 비교 생략');
  }
} catch (e) { chk('일반 모드 동일성 비교', false, e.message); }
// 2026-12-03 사용자 지시: BOARD 보기에서 오른쪽 칸이 열리면 왼쪽 고정 칸 2개 숨김, 다 닫으면 다시 보임(jvopen = 고른 칸 수 > 0)
{ const jsrc = require('fs').readFileSync(path.join(dir, 'orch-jarvis.js'), 'utf8');
  chk('BOARD 칸 열림 = 왼쪽 고정 칸 숨김(ZOOM 은 제외), 다 닫으면 jvopen 빠져 다시 보임', /body\.jv\.jvopen:not\(\.jvzoom\) \.jvdock\{display:none!important\}/.test(jsrc) && /document\.body\.classList\.toggle\('jvopen', n > 0\)/.test(jsrc) && /setW\(\); place\(\); refresh\(true\); dockLater\(\);/.test(jsrc)); }

console.log(ok ? 'ALL PASS' : 'SOME FAIL');
process.exit(ok ? 0 : 1);

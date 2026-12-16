// VMO ORBIT 모드 시험(2026-12-02, 플랜 Doc/VMO_JARVIS_MODE_PLAN_20261202.md J1~J7)
//   orchestra.js html() 결과에 ORBIT 모드 단추, 무대, 부하 띠, 스크립트가 들어갔는지, 객체 15개가 가리키는 영역이 화면에 있는지 본다(VS Code 없이)
//   사용: node test/t_orch_orbit.js <VibeManager 폴더>
'use strict';
const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x === undefined ? '' : x); if (!c) ok = false; };
const J = require(path.join(dir, 'orch-orbit'));
const fnBody = (js, name) => { const i = js.indexOf(`function ${name}(`); if (i < 0) return ''; let d = 0; for (let k = js.indexOf('{', i); k < js.length; k++) { if (js[k] === '{') d++; else if (js[k] === '}' && --d === 0) return js.slice(i, k + 1); } return ''; };

chk('객체 16개(2026-12-08 역할 추가, Overall Review 뺌, 15:1x 상황판 Role 진행 현황 더함)', J.OBJS.length === 16, J.OBJS.length);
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
  chk(`${lang}: 두 번째 은하 회전 = 첫 은하와 반대, 마우스 올림·고름·끌기·칸 열림이면 멈춤`, /if \(MN && \(!reduce \|\| JV_MOTION\.ring\) && !ringHold && armed < 0 && !drag && !sels\.length && t > idleAt\) \{ ringA -= /.test(fnBody(js, 'tick')));
  // 2026-12-03 사용자 지시(13:41): 처음 방식 = 같은 핵 둘레 기울어진 궤도, 같은 카메라, 구와 반대 방향. 두 번째 은하 없음
  // 2026-12-14 사용자 지시(R592): 일반 모드 상단에 부하를 보이지 않음. 부하 = Overview 부하 고리(#bLoad), PULSE 모드 띠(#jvBand)
  chk(`${lang}: 일반 모드 상단 부하 칩 없음`, !html.includes('cload'));
  chk(`${lang}: Overview 부하 고리, PULSE 부하 띠는 남음, 띠는 일반 모드에서 숨김`, (html.match(/id="bLoad"/g) || []).length === 1 && (html.match(/id="jvBand"/g) || []).length === 1 && html.includes('#jvStage,#jvBand,#jvHd{display:none}'));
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
  chk(`${lang}: 보기 방식 라디오 1개(side, zoom 기본), 이동 막대 #jvZb 1개`, (html.match(/id="jvView"/g) || []).length === 1 && /name="jvView" value="side">/.test(html) && /name="jvView" value="zoom" checked/.test(html) && (html.match(/id="jvZb"/g) || []).length === 1);
  chk(`${lang}: 라디오 = PULSE 모드 상단 빈칸(.sp) 뒤, 일반 모드 부하 띠 바로 옆`, /insertBefore\(vw, sp\.nextSibling\)/.test(fnBody(js, 'bandTop')) && /insertBefore\(vw, band\.nextSibling\)/.test(fnBody(js, 'bandTop')));
  chk(`${lang}: 객체 누름 = 방식에 따라 zOpen 또는 오른쪽 칸`, /function openObj\(i\) \{ if \(view === 'zoom'\)/.test(js) && /openObj\(i\); \}\);/.test(js));
  chk(`${lang}: 영역 누름 = zIn, 단추·입력·링크 누름은 확대 안 함`, /e\.preventDefault\(\); zIn\(t, e\);/.test(js) && /BUTTON\|A\|INPUT\|SELECT\|TEXTAREA\|LABEL\|SUMMARY\|OPTION/.test(js));
  chk(`${lang}: Esc, Backspace = 한 단계 나옴(zOut), 이동 막대 단계 누르면 그 단계로`, /zI >= 0 && \(e\.key === 'Escape' \|\| e\.key === 'Backspace'\)\) \{ e\.preventDefault\(\); zOut\(\); \}/.test(js) && /function zTo\(lv\)/.test(js));
  chk(`${lang}: 내용이 다시 그려지면 zHeal(같은 id 로 다시 찾음)`, /zI >= 0 && !force\) zHeal\(\)/.test(js) && /document\.getElementById\(id\)/.test(fnBody(js, 'zHeal')));
  chk(`${lang}: 애니메이션 = FLIP(zFlip) + 퍼지는 고리(zRing) + 은하 확대`, /function zFlip\(/.test(js) && /function zRing\(/.test(js) && html.includes('@keyframes jvZr{') && /body\.jv\.jvzoom #jvStage\{transform:scale\(1\.45\)/.test(html));
  chk(`${lang}: 세계 = 화면 일부(--jvZx 좌우 여백), 뒤 은하·왼쪽 칸 흐리게 남김`, html.includes('--jvZx:clamp(12px,9vw,170px)') && html.includes('left:var(--jvZx);right:var(--jvZx);width:auto') && /jvzoom #jvStage\{[^}]*opacity:\.42/.test(html) && /jvzoom \.jvdock\{opacity:\.35/.test(html));
  chk(`${lang}: 움직임 줄이기 설정이면 ZOOM 애니메이션 끔`, /@media \(prefers-reduced-motion:reduce\)\{body\.jv #jvStage\{transition:none\}/.test(html) && /if \(\(reduce && !JV_MOTION\.zoomAnim\) \|\| !r0/.test(js));
  chk(`${lang}: 일반 모드로 바꾸면 ZOOM 닫음, 방식 저장 jvView`, /if \(!on\) \{ zShut\(true\);/.test(js) && /jvView2: view/.test(js) && /setView\(s0 && s0\.jvView2 === 'side' \? 'side' : 'zoom', false\);/.test(js) && /let view = 'zoom',/.test(js));
  // 2026-12-03 사용자 지시: 가운데 V 아이콘 더블클릭 = 은하 순환(항목 → 메뉴 → 둘 다 → 항목). 21:3x 사용자 지시: 처음 = 둘 다(기능과 메뉴 같이)
  chk(`${lang}: 은하 순환 순서 obj → menu → both, 처음 both(기능과 메뉴 같이)`, /const GM = \['obj', 'menu', 'both'\]; let gm = 'both'/.test(js) && /  setGm\(\(window\.JV_CFG && window\.JV_CFG\.galaxy\) \|\| 'both'\);/.test(js) && !/  setGm\('obj'\);/.test(js) && /\? v : 'both';/.test(js) && /setGm\(GM\[\(GM\.indexOf\(gm\) \+ 1\) % GM\.length\]\)/.test(js));
  chk(`${lang}: 더블클릭 = 보이는 핵 자리만(coreHit), 핵 누름은 칸 닫지 않음`, /stage\.addEventListener\('dblclick', function \(e\) \{ if \(!coreHit\(/.test(js) && /if \(!mv && !onCore\) close\(\)/.test(js) && html.includes('body.jv .jv-core{pointer-events:auto;cursor:pointer'));
  chk(`${lang}: 숨김 CSS(항목만 = 궤도 숨김, 메뉴만 = 항목 구 숨김, 핵은 늘 보임)`, html.includes('body.jv.jvgm-obj #jvRing,body.jv.jvgm-obj #jvOrbitS,body.jv.jvgm-menu #jvSky{opacity:0;visibility:hidden') && html.includes('body.jv.jvgm-menu #jvLines line{stroke-opacity:0}'));
  chk(`${lang}: 바뀔 때 자리 부드럽게 이동(gC → 목표), 끝날 때까지 루프`, /gC\[k\] \+= \(tg\[k\] - gC\[k\]\) \* a/.test(js) && /if \(more \|\| drag \|\| gMove\) loop\(\)/.test(js) && /function face\(i\) \{ if \(gm === 'menu'\) setGm\('both'\);/.test(js));
  chk(`${lang}: 메뉴만 = 둘 다와 같은 모양(구 S / RING_R, 궤도 S × RING_GROW 를 화면 안으로 자름, 12-03 겹침 줄임), 항목만 = 구 S`, /R = gm === 'obj' \? S : S \/ RING_R, R2 = gm === 'obj' \? S \* 0\.3 : Math\.max\(S, Math\.min\(S \* RING_GROW, \(Wb - 200\) \/ 2, h \/ 2 - 40\)\);/.test(js) && /RING_GROW = 1\.3/.test(js));
  { let d = 0, bad = 0; const css = (html.match(/<style>([\s\S]*?)<\/style>/) || [])[1] || ''; for (const ch of css) { if (ch === '(') d++; else if (ch === ')') d--; if (d < 0) bad++; } chk(`${lang}: CSS 괄호 짝 맞음(규칙 깨짐 방지)`, d === 0 && bad === 0, d); }
  chk(`${lang}: 마우스 올린 단추 = 맨 앞, 불투명`, html.includes('.jv-n:hover,.jv-m:hover,.jv-m.arm{opacity:1!important;z-index:400!important}'));
  chk(`${lang}: 모드 단추 1개(#jvBtn), 상단 #stop 앞`, (html.match(/id="jvBtn"/g) || []).length === 1 && html.indexOf('id="jvBtn"') < html.indexOf('id="stop"'));
  chk(`${lang}: 무대, 상세 머리, 부하 띠 각 1개`, ['jvStage', 'jvHd', 'jvBand', 'jvSky', 'jvX'].every(id => (html.match(new RegExp(`id="${id}"`, 'g')) || []).length === 1));
  chk(`${lang}: ORBIT CSS 가 <style> 안`, html.indexOf('body.jv .pane{display:none!important}') > 0 && html.indexOf('body.jv .pane{display:none!important}') < html.indexOf('</style>'));
  chk(`${lang}: 스크립트가 처음 show() 뒤`, js.indexOf('const JV_OBJS') > js.indexOf("(st0&&st0.tab) || 'board');"));
  chk(`${lang}: aLoad 끝에서 jvLoad 호출`, /function aLoad\(d\)\{[\s\S]*?window\.jvLoad\(L\)[\s\S]*?\n\}/.test(js));
  for (const o of J.OBJS) {
    if (o.tab) chk(`${lang}: ${o.k} 탭 화면 #${o.tab}`, html.includes(`class="pane" id="${o.tab}"`));
    for (const id of o.keep || []) chk(`${lang}: ${o.k} 상황판 영역 #${id}`, html.includes(`id="${id}"`));
    if (o.cnt) chk(`${lang}: ${o.k} 건수 원천 #${o.cnt}`, html.includes(`id="${o.cnt}"`));
  }
  chk(`${lang}: 일반 모드 탭 5개 + Issues 묶음 1개 + 하위 탭 4개(2026-12-08 History 이동)`, (html.match(/<button class="tab" data-t=/g) || []).length === 5 && (html.match(/<button class="tab tgrp" data-t="fix"/g) || []).length === 1 && (html.match(/<button class="tab stab" data-t=/g) || []).length === 4);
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
  // 2026-12-08 사용자 지시 'pulse 모드에서 부하를 왼쪽 가운데 투명하게 세로로'
  // 2026-12-10 사용자 지시 '좌측 가운데 → 예전과 같이 상단 바, 전체 펼쳐 한꺼번에, 글자와 선 투명하게 은은하게'(12-08 왼쪽 고정 jvl 기대값을 바꿈)
  chk(`${lang}: 부하 띠 = PULSE 모드 상단 바 제목 뒤 가로 펼침(jvt), 왼쪽 보드(jvl) 안 씀, 글자 .45 선 옅게`, /function bandTop\(v\)/.test(js) && /bandTop\(on\)/.test(fnBody(js, 'setMode')) && /h1\.parentNode\.insertBefore\(band, h1\.nextSibling\)/.test(fnBody(js, 'bandTop')) && /classList\.remove\('jvl'\)/.test(fnBody(js, 'bandTop')) && /classList\.toggle\('jvt'/.test(fnBody(js, 'bandTop')) && /body\.jv \.top #jvBand\.jvt\{position:static;flex:1 1 auto/.test(html) && /#jvBand\.jvt \.jvb\{opacity:\.45/.test(html) && /#jvBand\.jvt \.jvb i\{width:36px;height:2px;background:rgba\(128,128,128,\.08\)\}/.test(html) && /border:none;background:transparent;box-shadow:none/.test(html));
  { const bp = fnBody(js, 'bandPlace'), ds = fnBody(js, 'dockScale'); chk(`${lang}: 부하 보드 위치 = 실행 중 칸 아래(+간격), 없으면 왼쪽 맨 위(--jvTop)`, bp.includes('run ? Math.round(run.getBoundingClientRect().bottom + DOCK_GAP) : Math.round(T)') && ds.includes('bandPlace(T, rOn ? run : null)') && ds.includes('bandPlace(T, null); return;')); }
  // 2026-12-08 '부하내역의 전체 사이즈와 폰트는 스크롤 시 확대/축소 시 동기화': 휠 확대(dockScale)가 보드 배율 --jvBs 를 고정 칸 배율/0.8 로 맞춤
  chk(`${lang}: 부하 보드 크기, 글자 = 휠 확대, 축소와 같이 바뀜(dockScale → --jvBs)`, /band\.style\.setProperty\('--jvBs', \(sc \/ 0\.8\)/.test(fnBody(js, 'dockScale')) && /addEventListener\('wheel'[^\n]*dockScale\(\)/.test(js));
  // 2026-12-08 같은 날 '글자 1/2, 가로 1줄에 5개 항목 scroll, 더 흐릿하게, 3d 눌림 투명 보드'
  chk(`${lang}: 보드 = 항목 1개 높이(16px) 가로 한 줄, 세로 스크롤 맞춤, 3D 눌림(안쪽 그림자), 유리(흐림), 글자 8.25px, 9px(12-08 50% 키움), 눌림 은은(테두리 .06), 흐림(.5), 막대 27x2.5`, /#jvBand\.jvl\{[^}]*height:16px[^}]*border:1px solid rgba\(0,0,0,\.06\)[^}]*backdrop-filter:blur\(6px\)[^}]*box-shadow:inset 0 1px 3px rgba\(0,0,0,\.12\)[^}]*overflow-y:auto;scroll-snap-type:y mandatory/.test(html) && /#jvBand\.jvl \.jvb\{height:16px[^}]*scroll-snap-align:start;opacity:\.5/.test(html) && html.includes('body.jv #jvBand.jvl .jvb s{font-size:8.25px') && html.includes('body.jv #jvBand.jvl .jvb b{font-size:9px') && html.includes('body.jv #jvBand.jvl .jvb i{width:27px;height:2.5px}') && !/writing-mode:vertical-rl/.test(html));
  chk(`${lang}: 보드 3초마다 다음 항목(마우스 올리면 멈춤), 다시 그려도 보던 항목 유지`, /function bandStep\(\)/.test(js) && /setInterval\(bandStep, 3000\)/.test(js) && /bHover/.test(fnBody(js, 'bandStep')) && /band\.scrollTop = Math\.min\(bIdx, bandReal\(\) - 1\) \* bandH\(\)/.test(js));
  // 2026-12-08 '부하현황을 자연스럽게 위로 스크롤': 첫 항목 사본(.jvdup) 끝에 두고 위로만 흐름, 사본에 닿으면 0 으로, 0.7초 가속·감속, 이동 중 맞춤 끔, 음성 읽기는 사본 뺌
  chk(`${lang}: 부하 보드 위로만 흐름(사본 .jvdup, 0 으로 돌림, 0.7초 ease, 이동 중 snap 끔)`, /cp\.classList\.add\('jvdup'\)/.test(js) && /bIdx >= n\) \{ band\.scrollTop = 0; bIdx = 0;/.test(fnBody(js, 'bandWrap')) && /dur = 700/.test(fnBody(js, 'bandGlide')) && /bIdx = Math\.min\(bIdx, n - 1\) \+ 1; bandGlide\(bIdx \* h\)/.test(fnBody(js, 'bandStep')) && html.includes('body.jv #jvBand.jvl.jvanim{scroll-snap-type:none}') && html.includes('#jvBand .jvdup{display:none!important}') && /\.jvb:not\(\.jvdup\)/.test(fnBody(js, 'loadText')));
  chk(`${lang}: 상단 빈칸(.sp) 숨기지 않음, 세로 띠 안 빈칸 숨김`, !html.includes('body.jv .top>.sp{display:none}') && html.includes('body.jv #jvBand.jvl .sp{display:none}'));
  chk(`${lang}: 지금 실행 중 = 막대 없이 다 보임(높이 제한 없음, overflow hidden)`, html.includes('body.jv #jvDockRun{overflow:hidden!important}') && /run\.style\.maxHeight = 'none'/.test(fnBody(js, 'dockScale')));
  chk(`${lang}: BATCH JOB 막대 숨김`, html.includes('body.jv #jvDockBj::-webkit-scrollbar{display:none}'));
  chk(`${lang}: BATCH JOB 이름 줄 칸 위 고정, 이름 = 요청 이름 + 전체 요청 진척율`, html.includes('body.jv #jvDockBj .bj-top{position:sticky;top:0') && html.includes('function bjName(d)') && html.includes('j.done+\'/\'+j.total+\' (\'+j.pct+\'%)</b>') && html.includes('<div class="bj-top">\'+bjName(d)'));
  chk(`${lang}: 두 칸 내용 흐리게(불투명도 45%, 마우스 올리면 90%)`, html.includes('body.jv .jvdock>section{opacity:.45') && html.includes('body.jv .jvdock:hover>section{opacity:.9}'));
  chk(`${lang}: BATCH JOB 자동 스크롤(R554 끝에 표 사본을 붙여 맨 위로 튀지 않고 이어 흐름)`, js.includes('BJ_SPEED = 27, BJ_HOLD = 2000; let bjPos = 0') && /if \(bjPos >= per\) bjPos -= per/.test(fnBody(js, 'bjAuto')) && /bjAutoStart\(\)/.test(fnBody(js, 'setMode'))
    && /'bj-loop'/.test(fnBody(js, 'bjLoopSync')) && /aria-hidden/.test(fnBody(js, 'bjLoopSync')) && /'inert'/.test(fnBody(js, 'bjLoopSync')) && /removeAttribute\('id'\)/.test(fnBody(js, 'bjLoopSync'))
    && /bj\.scrollHeight - bjPer\(bj\)/.test(fnBody(js, 'dockScale')) && /bjLoopSync\(bjDirty\)/.test(fnBody(js, 'dockScale')) && /new MutationObserver/.test(fnBody(js, 'dockAll')) && /bjLoopEl\(/.test(fnBody(js, 'undockAll'))
    && html.includes('body.jv #jvDockBj .bj-loop{pointer-events:none'));
  chk(`${lang}: 두 칸 유리 음영(흐림 16px)`, html.includes('backdrop-filter:blur(16px) saturate(120%)!important'));
  chk(`${lang}: 선택 해제 뒤 대기 중에도 회전 루프 유지(12-08 움직임 줄이기여도 회전)`, /!drag && !sels\.length\) \{ if \(t > idleAt && !skyHold && \(!reduce \|\| JV_MOTION\.spin\)\) rotY \+= [^;]+; more = true; \}/.test(fnBody(js, 'tick')));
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
chk('음성 낱말이 가리키는 객체 키 = 16개 전부', Object.keys(J.VOICE_WORDS).sort().join() === J.OBJS.map(o => o.k).sort().join());
chk('상세 창 기본 불투명도 50% 미만(뒤 배경 보임)', J.ALPHA_DEF >= 0 && J.ALPHA_DEF < 50, J.ALPHA_DEF);

// 음성 스크립트: PS 5.1 이 BOM 없는 파일을 ANSI 로 읽으므로 ASCII 만
for (const f of ['listen.ps1', 'say.ps1']) { const b = require('fs').readFileSync(path.join(dir, 'voice', f)); chk(`voice/${f} ASCII 만`, b.every(x => x < 128)); }

// 일반 모드 화면 변경 = ORBIT 삽입 4곳 + aLoad 1줄뿐인지(삽입분을 빼면 백업본과 같음)
try {
  const fs = require('fs'); const bak = path.join(dir, 'orchestra.js.bak_20261202_jarvis');
  if (fs.existsSync(bak)) {
    const strip = s => s.replace(/\r\n/g, '\n')
      .replace("${require('./orch-orbit').css()}\n", '')
      .replace("  ${require('./orch-orbit').button(T)}<button", '  <button')
      .replace("${require('./orch-orbit').markup(T)}\n", '')
      .replace("// 2026-12-02 ORBIT 모드(orch-orbit.js, 플랜 Doc/VMO_JARVIS_MODE_PLAN_20261202.md)\n${require('./orch-orbit').script()}\n", '')
      .replace("  if(typeof window.jvLoad==='function') window.jvLoad(L); // 2026-12-02 ORBIT 모드 하단 부하 띠(orch-orbit.js)\n", '')
      .replace("  if(m.type==='jvVoice'){ if(typeof window.jvVoice==='function') window.jvVoice(m); return; } // 2026-12-02 ORBIT 모드 음성 명령 결과(orch-orbit.js, orch-voice.js)\n", '');
    const cur = strip(fs.readFileSync(path.join(dir, 'orchestra.js'), 'utf8')); const old = fs.readFileSync(bak, 'utf8').replace(/\r\n/g, '\n');
    // 다른 세션이 그 뒤 orchestra.js 를 고쳤으면 비교하지 않음(시각 비교)
    if (fs.statSync(path.join(dir, 'orchestra.js')).mtimeMs - fs.statSync(bak).mtimeMs < 3600000) chk('일반 모드 코드 = 백업본 + 삽입 5곳', cur === old, cur.length + ' / ' + old.length);
    else console.log('INFO 백업 뒤 1시간 넘게 지나 일반 모드 동일성 비교 생략');
  }
} catch (e) { chk('일반 모드 동일성 비교', false, e.message); }
// 2026-12-03 사용자 지시: BOARD 보기에서 오른쪽 칸이 열리면 왼쪽 고정 칸 2개 숨김, 다 닫으면 다시 보임(jvopen = 고른 칸 수 > 0)
{ const jsrc = require('fs').readFileSync(path.join(dir, 'orch-orbit.js'), 'utf8');
  chk('BOARD 칸 열림 = 왼쪽 고정 칸 숨김(ZOOM 은 제외), 다 닫으면 jvopen 빠져 다시 보임', /body\.jv\.jvopen:not\(\.jvzoom\) \.jvdock\{display:none!important\}/.test(jsrc) && /document\.body\.classList\.toggle\('jvopen', n > 0\)/.test(jsrc) && /setW\(\); place\(\); refresh\(true\); dockLater\(\);/.test(jsrc)); }

// 2026-12-07 사용자 지시 'ORBIT 객체 사이를 점프해 다니는 일러스트 아이콘' → 시안 5개 중 VM 로봇
{ const jsrc = require('fs').readFileSync(path.join(dir, 'orch-orbit.js'), 'utf8'); const hb = fnBody(jsrc, 'hopClient');
  chk('점프 로봇: 무대 안 #jvHop, #jvHopBub(누름 통과, 객체 위 z 215)', J.markup((k) => k).includes('<div id="jvHop" aria-hidden="true"></div><div id="jvHopBub" aria-hidden="true"></div>') && /body\.jv #jvHop\{display:block;position:absolute;[^}]*z-index:215/.test(J.css()) && /#jvHop,#jvHopBub\{display:none;pointer-events:none\}/.test(J.css()));
  chk('점프 로봇: script 가 hopClient 를 client 앞에 실행, setMode 가 start/stop', J.script().indexOf('function hopClient(') > 0 && J.script().indexOf('function hopClient(') < J.script().indexOf('function client(') && /if \(window\.jvHop\) \{ if \(on && HOP_ON\) window\.jvHop\.start\(\); else window\.jvHop\.stop\(\); \}/.test(jsrc));
  chk('점프 로봇: 대상 = 은하 모드별(.jv-n / .jv-m), 앞쪽 z 150 이상, 가까운 4개 중 하나', /jvgm-menu'\)\) out\.push\.apply\(out, stage\.querySelectorAll\('#jvSky \.jv-n'\)\)/.test(hb) && /jvgm-obj'\)\) out\.push\.apply\(out, stage\.querySelectorAll\('#jvRing \.jv-m'\)\)/.test(hb) && /zIndex \|\| 0\) >= 150/.test(hb) && /Math\.min\(4, d\.length\)/.test(hb));
  // 2026-12-09 사용자 'PULSE MODE 에서 외계인을 살렸는데, 보이지 않습니다': 움직임 줄이기여도 설정에서 켜면 보임(먼지만 끔). 창 숨김, 확대 때는 멈춤 그대로
  chk('점프 로봇: 움직임 줄이기여도 보임(먼지만 끔), 창 숨김, 확대 때 멈춤', !/if \(reduce\) \{ el\.style\.display = 'none'/.test(hb) && /function hopStart\(\) \{ if \(reduce && !JV_MOTION\.robot\) return; el\.style\.display = ''; bub\.style\.display = '';/.test(hb) && J.MOTION_POLICY.robot === true && /function dust\(x, y\) \{ if \(reduce && !JV_MOTION\.dust\) return;/.test(hb) && J.MOTION_POLICY.dust === false && /visibilityState !== 'hidden' && !document\.body\.classList\.contains\('jvzoom'\)/.test(hb) && /body\.jv\.jvzoom #jvHop,body\.jv\.jvzoom #jvHopBub\{display:none\}/.test(J.css()));
  chk('점프 로봇: 그림 = VM 색(--vm) 로봇, 앉음/공중 2자세', /const SIT = '<line[^']*var\(--vm,#7c9cff\)/.test(hb) && /const AIR = '/.test(hb) && /paint\('air'\)/.test(hb));
  chk('점프 로봇 천천히(사용자 \'조금 천천히\'): 점프 0.7~1.4초, 머묾 1.4~2.6초, 함수 이름 hopTick(client tick 과 안 겹침)', /dur = 700 \+ Math\.min\(700, D \* 1\.5\)/.test(hb) && /wait = 1400 \+ Math\.random\(\) \* 1200/.test(hb) && /function hopTick\(t\)/.test(hb) && !/function tick\(/.test(hb));
  chk('점프 로봇 Enter = 앉은 객체 누름(입력칸, 무대 밖 초점 제외, capture, 3.2초 머묾), 말풍선에 Enter 글자 없음(사용자 12-07)', /if \(e\.key !== 'Enter' \|\| e\.repeat[^\n]*st !== 'sit'/.test(hb) && /if \(a && a !== document\.body && !stage\.contains\(a\)\) return;/.test(hb) && /wait = Math\.max\(wait, 3200\); n\.click\(\);\r?\n  \}, true\);/.test(hb) && !/' · Enter'/.test(hb) && /const t = label\(n\);/.test(hb) && /enter: hopEnter/.test(hb));
  chk('점프 로봇 크기 = 기본 16px(8px 의 2배, 사용자 12-07) × 휠 확대/축소 배율(window.jvFz), 말풍선 글자도 같은 배율', /#jvHop\{[^}]*width:16px;height:16px;/.test(J.css()) && /core\.style\.scale = fz\.toFixed\(3\); window\.jvFz = fz;/.test(jsrc) && /const z = zf\(\), w = 16 \* z \* \(d == null \? 1 : 0\.62 \+ 0\.38 \* d\);/.test(hb) /* R445 깊이 1(맨 앞)이면 16px × 배율 */ && !/32 \* zf\(\)/.test(hb) && /bub\.style\.fontSize = \(11 \* z\)/.test(hb) && /\(x - w \/ 2\)/.test(hb));
  chk('점프 로봇 수명: 5분 점프 → 블랙홀로 16초 유영(가까이에서 회전, 무대 안 자름) → 60초 쉼 → 핵에서 빛 고리와 함께 태어남 → 첫 점프는 핵에서', /const LIFE = 300000, DRIFT = 16000, GONE = 60000, BORN = 1400;/.test(hb) && /if \(life >= LIFE && u > 400\) \{ startDrift\(t\); return; \}/.test(hb) && /Math\.pow\(e, 4\) \* Math\.PI \* 1\.6/.test(hb) && /Math\.min\(sr\.width - w \/ 2,/.test(hb) && /st = 'gone'; gone = 0; life = 0;/.test(hb) && /if \(st === 'gone'\) \{ if \(!hold\) gone \+= dt; if \(gone >= GONE\) \{ st = 'born'; t0 = -1; \} \}/.test(hb) && /glow\(c0\.x, c0\.y\)/.test(hb) && /c0 = coreAt\(\), a = cur && cur\.isConnected \? spot\(cur\) : \{ x: c0\.x, y: c0\.y \+ 8 \* zf\(\) \}/.test(hb) && /st = 'born'; t0 = -1; life = 0;/.test(hb) && /\.jvHopGlow\{/.test(J.css()));
  chk('점프 로봇 시간은 창이 보이고 확대가 아닐 때만 셈(숨김이면 lastT 0)', /\} else lastT = 0;/.test(hb) && /if \(!hold\) life \+= dt; hop\(vt\);/.test(hb));
  // 2026-12-07 사용자 '마우스를 클릭하거나 회전을 멈추는 상황이 되면 캐릭터가 돌아다니는 것도 멈추도록'
  // 2026-12-07 사용자 '전체 화면에 좌우 여백이 없을 때 왼쪽에 보이는 지금 실행 중, BATCH JOB 현황은 초기값으로 안 보이게'
  chk('여백 없음이면 왼쪽 두 칸 기본 숨김(좁은 창 또는 은하 왼쪽 자리 242px 미만), ORBIT 켤 때와 창 크기 바뀔 때만 셈', /function dockTightNow\(\) \{/.test(jsrc) && /if \(W <= 760\) return true;/.test(jsrc) && /return gl - 24 < 440 \* 0\.55;/.test(jsrc) && /dockAll\(\); dockFit\(\); dockScale\(\);/.test(jsrc) && /place\(\); dockFit\(\); dockScale\(\);/.test(jsrc));
  chk('여백 없어 숨긴 칸도 칸 객체의 왼쪽 고정으로 이번 창에서 보임(dockPin), 닫기 누르면 고정 해제', /function dockHid\(k\) \{ return dockOff\.indexOf\(k\) >= 0 \|\| \(dockTight && dockPin\.indexOf\(k\) < 0\); \}/.test(jsrc) && /if \(dockHid\(o\.k\)\) \{ const pb/.test(jsrc) && /if \(dockPin\.indexOf\(k\) < 0\) dockPin\.push\(k\);/.test(jsrc) && /dockPin\.splice\(i, 1\)/.test(jsrc));
  // 2026-12-07 사용자 '캐릭터는 일단 안보이도록'
  chk('점프 로봇 = VM 설정 orbitAlien(기본 끔, 12-07): 켜짐일 때만 ORBIT 켜면 start, 끌 때 stop', jsrc.includes('const HOP_ON = !!(window.JV_CFG && window.JV_CFG.alien);') &&jsrc.includes('if (on && HOP_ON) window.jvHop.start(); else window.jvHop.stop();'));
  chk('구 회전이 멈추는 조건을 window.jvHold 로 알림', jsrc.includes('window.jvHold = !!(drag || sels.length || skyHold || ringHold || armed >= 0 || tgY != null || t <= idleAt);'));
  chk('점프 로봇 시계 vt 는 회전이 멈추면 멈춤(점프, 유영, 태어남, 5분, 1분 셈)', /hold = !!window\.jvHold/.test(hb) && /if \(!hold\) vt \+= dt;/.test(hb) && /born\(vt\)/.test(hb) && /drift\(vt\)/.test(hb) && !/t0 = performance\.now\(\)/.test(hb)); }
// R446: 앉은 자리 → 유영, 태어남 → 첫 점프 전환에서 위치가 튀지 않음
{ const jsrc = require('fs').readFileSync(path.join(dir, 'orch-orbit.js'), 'utf8'); const hb = fnBody(jsrc, 'hopClient') || jsrc;
  const m = hb.match(/function drift\(t\) \{[\s\S]*?\n  \}/);
  chk('유영 drift 함수를 찾음', !!m);
  if (m) {
    let got = null; const p = { x: 300, y: 200 }, h = { x: 100, y: 50 };
    const run = new Function('holeAt', 'zf', 'place', 'el', 'sr', 'dr', 'DRIFT', 't0', 'let face, st, gone, life; return (' + m[0] + ')');
    const drift = run(() => h, () => 1, (x, y) => { got = { x, y }; }, { style: {} }, { width: 1000, height: 1000 }, { a: Math.atan2(p.y - h.y, p.x - h.x), r: Math.hypot(p.x - h.x, p.y - h.y) }, 9000, 0);
    try { drift(0); } catch (e) { got = null; }
    chk('유영 시작 위치 = 앉은 자리(튀지 않음)', !!got && Math.abs(got.x - p.x) < 0.01 && Math.abs(got.y - p.y) < 0.01);
  }
  chk('첫 점프 출발점 = 태어난 자리(coreAt + 8*zf)', /a = cur && cur\.isConnected \? spot\(cur\) : \{ x: c0\.x, y: c0\.y \+ 8 \* zf\(\) \}/.test(hb) && /place\(c\.x, c\.y \+ 8 \* zf\(\)/.test(hb)); }
// R445: 점프 로봇이 앉은 객체 깊이(zIndex)를 따라 뒤쪽이면 작고 흐리게
{ const jsrc = require('fs').readFileSync(path.join(dir, 'orch-orbit.js'), 'utf8'); const hb = fnBody(jsrc, 'hopClient') || jsrc;
  const dm = hb.match(/function depth\(n\) \{[^\n]*\}/), pm = hb.match(/function place\(x, y, sx, sy, rot, d\) \{[^\n]*\}/);
  chk('R445 depth, place(d) 함수를 찾음', !!dm && !!pm);
  if (dm && pm) {
    const depth = new Function('return (' + dm[0] + ')')();
    chk('R445 깊이: zIndex 210 = 1, 110 = 0.5, 10 = 0, 없음 = 1', depth({ style: { zIndex: '210' } }) === 1 && depth({ style: { zIndex: '110' } }) === 0.5 && depth({ style: { zIndex: '10' } }) === 0 && depth({ style: { zIndex: '' } }) === 1);
    const el = { dataset: {}, style: {}, firstChild: null }, bub = { style: {} };
    const place = new Function('el', 'bub', 'zf', 'face', 'return (' + pm[0] + ')')(el, bub, () => 1, 1);
    place(100, 100, 1, 1, 0, 1); const wF = parseFloat(el.style.width), oF = parseFloat(el.style.opacity);
    place(100, 100, 1, 1, 0, 0); const wB = parseFloat(el.style.width), oB = parseFloat(el.style.opacity);
    el.style.opacity = '0.5'; place(100, 100, 1, 1, 0); const wN = parseFloat(el.style.width), oN = el.style.opacity;
    chk('R445 크기, 불투명도: 앞 16px/1, 뒤 9.9px/0.32, 깊이 없음(태어남) 16px 불투명도 그대로', wF === 16 && oF === 1 && Math.abs(wB - 9.9) < 0.05 && Math.abs(oB - 0.32) < 0.001 && wN === 16 && oN === '0.5', `${wF}/${oF} ${wB}/${oB} ${wN}/${oN}`);
  }
  chk('R445 앉음, 점프(출발 → 도착 깊이 e 보간), 유영(출발 깊이 유지)이 깊이를 넘김', /place\(p\.x, p\.y, sx, sy, 0, p\.k\)/.test(hb) && /ka \+ \(b\.k - ka\) \* e\)/.test(hb) && /k: p\.k == null \? 1 : p\.k/.test(hb) && /\(0\.32 \+ 0\.68 \* dk\) \*/.test(hb)); }
// R446: 별똥별 ph 1 → ph 2(흡수 나선) 전환 첫 그림에서 세로 위치가 튀지 않고, 끝에서는 세로 눌림 0.5
{ const jsrc = require('fs').readFileSync(path.join(dir, 'orch-orbit.js'), 'utf8'); const sb = fnBody(jsrc, 'stepMet');
  chk('별똥별 stepMet 함수를 찾음', !!sb);
  chk('ph 2 로 넘어갈 때 m.sq0 = 1', /m\.k0 = m\.k; m\.sq0 = 1; \}/.test(sb));
  if (sb) {
    const mk = new Function('TAU', 'R', 'CR', 'orbit', 'window', 'rings', 'let absorbed = 0, flare = 0; return (' + sb + ')');
    const stepMet = mk(Math.PI * 2, 10, 20, () => [0, 0], { innerWidth: 1000, innerHeight: 1000 }, []);
    const T = { x: 500, y: 300 }, P = { x: 420, y: 380 };
    const m = { ph: 2, t: 0, ang: Math.atan2(P.y - T.y, P.x - T.x), rad: Math.hypot(P.y - T.y, P.x - T.x), k0: 1, sq0: 1, tr: [], sp: [] };
    let err = ''; try { stepMet(m, 0.001, T); } catch (e) { err = e.message; }
    chk('ph 2 첫 그림 위치 = ph 1 끝 위치(세로 차이 0.1px 미만)', !err && Math.abs(m.x - P.x) < 0.1 && Math.abs(m.y - P.y) < 0.1, err || `dx ${(m.x - P.x).toFixed(3)} dy ${(m.y - P.y).toFixed(3)}`);
    const m2 = { ph: 2, t: 2999.999, ang: Math.PI / 2, rad: 100, k0: 1, sq0: 1, tr: [], sp: [] };
    try { stepMet(m2, 0.001, T); } catch (e) { err = e.message; }
    const rr = 20 * 0.2; chk('ph 2 끝 세로 눌림 0.5', !err && Math.abs((m2.y - T.y) - Math.sin(m2.ang) * rr * 0.5) < 0.01, err || (m2.y - T.y).toFixed(3));
  } }
// R488: 은하 회전이 멈추면(window.jvHold) 블랙홀, 유성 루프(bhTick)와 BATCH JOB 자동 스크롤(bjAuto)도 멈추고 풀리면 이어감
{ const jsrc = require('fs').readFileSync(path.join(dir, 'orch-orbit.js'), 'utf8'); const tb = fnBody(jsrc, 'bhTick'), ab = fnBody(jsrc, 'bjAuto'), sb = fnBody(jsrc, 'stepMet');
  chk('R488 bhTick, bjAuto 함수를 찾음', !!tb && !!ab);
  if (tb && ab) {
    const win = { jvHold: false }, doc = { visibilityState: 'visible', hasFocus: () => false }, raf = () => 1;
    const log = { step: [], met: [], hole: [], draw: 0 }; const mets = [{ sp: [{ x: 0, y: 0, vx: 1, vy: 1, al: 0.8 }] }];
    const bhTick = new Function('window', 'document', 'requestAnimationFrame', 'log', 'mets', 'let raf = 0, run = true, last = 0, snapAt = 0, prev = null, ht = 0; const fit = () => {}, cards = () => null, hole = () => ({ x: 0, y: 0 }), step = d => log.step.push(d), drawHole = t => log.hole.push(t), stepMet = (m, d) => log.met.push(d), drawMets = () => { log.draw++; }; return (' + tb + ')')(win, doc, raf, log, mets);
    bhTick(1000); bhTick(1020); win.jvHold = true; const sx = mets[0].sp[0].x; bhTick(1040); bhTick(1060); const held = mets[0].sp[0].x === sx; win.jvHold = false; bhTick(1080);
    chk('R488 bhTick: 멈춤 동안 step, stepMet 의 dt = 0, 그리기는 계속, 풀리면 dt 20', log.step.join() === '16,20,0,0,20' && log.met.join() === '16,20,0,0,20' && held && log.draw === 5, log.step.join());
    chk('R488 drawHole 시각도 멈춤 동안 그대로(안으로 줄어드는 고리)', log.hole[1] === log.hole[2] && log.hole[2] === log.hole[3] && log.hole[4] - log.hole[3] === 20, log.hole.join());
    const bj = { scrollHeight: 1000, clientHeight: 100, scrollTop: 0, dataset: {}, matches: () => false }; win.jvHold = false;
    const bjAuto = new Function('window', 'document', 'requestAnimationFrame', '$', 'getComputedStyle', 'bjPer', 'const on = true, reduce = false, BJ_SPEED = 27, BJ_HOLD = 2000; let bjPos = 0, bjWait = 0, bjHover = false, bjT0 = 0, bjRaf = 0; return (' + ab + ')')(win, doc, raf, () => bj, () => ({ display: 'block' }), () => 0);
    bjAuto(1000); bjAuto(1100); const p1 = bj.scrollTop; win.jvHold = true; bjAuto(1200); bjAuto(1300); const p2 = bj.scrollTop; win.jvHold = false; bjAuto(1400); const p3 = bj.scrollTop;
    chk('R488 bjAuto: 멈춤 동안 스크롤 그대로, 풀리면 그 자리에서 이어감', p1 > 0 && p2 === p1 && Math.abs(p3 - p1 * 2) < 0.001, `${p1} ${p2} ${p3}`);
    // R554: 사본이 있으면(bjPer = 원본 높이 500) 끝에서 멈추지 않고 원본 높이를 빼서 이어 흐름(맨 위 0 으로 튀지 않음)
    const bj2 = { scrollHeight: 1000, clientHeight: 100, scrollTop: 0, dataset: {}, matches: () => false };
    const mk = per => new Function('window', 'document', 'requestAnimationFrame', '$', 'getComputedStyle', 'bjPer', 'const on = true, reduce = false, BJ_SPEED = 27, BJ_HOLD = 2000; let bjPos = 0, bjWait = 0, bjHover = false, bjT0 = 0, bjRaf = 0; return (' + ab + ')')(win, doc, raf, () => bj2, () => ({ display: 'block' }), () => per);
    const lp = mk(500); bj2.scrollTop = 0; let tt = 1000, seen = [], ends = 0; for (let i = 0; i < 260; i++) { lp(tt); tt += 100; seen.push(bj2.scrollTop); if (bj2.dataset.end) ends++; }
    const drops = seen.slice(1).map((v, i) => seen[i] - v).filter(d => d > 0); const step = 27 * 0.1;
    chk('R554 bjAuto: 사본이 있으면 끝 멈춤 없이 원본 높이(500)만 빼서 이어감, 위치는 0~500', ends === 0 && drops.length >= 1 && drops.every(d => Math.abs(d - (500 - step)) < 0.01) && seen.every(v => v >= 0 && v < 500), `ends ${ends} drops ${drops.slice(0, 3).join()} max ${Math.max(...seen).toFixed(1)}`);
  }
  if (sb) {
    const stepMet = new Function('TAU', 'R', 'CR', 'orbit', 'window', 'rings', 'let absorbed = 0, flare = 0; return (' + sb + ')')(Math.PI * 2, 10, 20, () => [0, 0], { innerWidth: 1000, innerHeight: 1000 }, []);
    const m = { ph: 2, t: 500, ang: 1, rad: 100, k0: 1, sq0: 1, x: 1, y: 2, tr: [{ x: 0, y: 0, k: 1 }], sp: [] }; for (let i = 0; i < 200; i++) stepMet(m, 0, { x: 500, y: 300 });
    chk('R488 stepMet dt 0: 꼬리 점과 불꽃이 쌓이지 않음(오래 멈춰도 꼬리 모양 유지)', m.tr.length === 1 && m.sp.length === 0 && m.t === 500, `${m.tr.length} ${m.sp.length}`);
  } }

console.log(ok ? 'ALL PASS' : 'SOME FAIL');
process.exit(ok ? 0 : 1);

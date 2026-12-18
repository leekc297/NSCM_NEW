// 2026-12-03 사용자 지시 'VMA FONT COLOR 초록색 계열 사용 안 함, FONT SIZE 클로드코드처럼 더 줄임'
//   ① VMA 창만 body class vma, VMU 창은 종전 그대로
//   ② VMA 덮어쓰기 = 초록 변수(--ok, --gok, --a3)와 초록을 직접 쓰는 곳 전부를 다른 색으로
//   ③ VMA 덮어쓰기 안에 초록 값 없음 · 글자 크기 12px 미만
//   사용: node test/t_wb_vma_style.js <VibeManager 폴더>
const Module = require('module'); const path = require('path');
const vs = new Proxy({}, { get: (t, k) => {
  if (k === 'window') return new Proxy({}, { get: () => () => Promise.resolve(undefined) });
  if (k === 'commands') return { executeCommand: () => Promise.resolve(), registerCommand: () => ({ dispose() { } }) };
  if (k === 'workspace') return { getConfiguration: () => ({ get: () => undefined }), workspaceFolders: [] };
  if (k === 'Uri') return { file: f => ({ fsPath: f }), parse: s => s };
  return function () { };
} });
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? vs : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const wbm = require(path.join(dir, 'workbench'));
const P = { modelList: [], claudeModel: '', root: 'C:\\x', vibeDir: 'C:\\x\\.vibe', extDir: dir, language: 'ko' }; const S = { model: '', permissionMode: 'bypassPermissions' };
const hv = wbm._html({ claudeSession: '', free: true }, P, S); const hu = wbm._html({ claudeSession: '' }, P, S);
chk('① VMA 창 = body class vma', /<body class="vma">/.test(hv));
chk('① VMU 창 = body class vmu', /<\/style><\/head><body class="vmu">/.test(hu) && !/<body class="vma">/.test(hu));
// 2026-12-03 사용자 지시 'VMU Console 에도 VMA 와 같은 색, 글자 크기': VMA 덮어쓰기 규칙마다 VMU Console(#chat) 규칙이 같은 값으로 있음. Status 카드, 배경 빛, Log 탭은 VMU 그대로
{ const cu = hu.slice(0, hu.indexOf('</style>')); const vu = cu.slice(cu.indexOf('/* VMU Console'));
  chk('⑥ VMU 생성 규칙 있음', vu.length > 100 && /body\.vmu #chat\{--ok:/.test(vu) && /body\.vmu\.vscode-dark #chat,body\.vmu\.vscode-high-contrast:not\(\.vscode-high-contrast-light\) #chat\{--vmafg:#d4d4d4;--vmafgc:#fff\}/.test(vu) && vu.includes('body.vmu #chat .cci.fin,body.vmu #chat details.bfinal .ft{--vmafg:var(--vmafgc,var(--vscode-foreground))}'));
  chk('⑥ VMU 상자 글자 10px, IN/OUT 9px, 입력 칸 11.5px', vu.includes('body.vmu #chat .ccio,body.vmu #chat .ccpre,body.vmu #chat .ccdiff{font-size:10px') && vu.includes('body.vmu #chat .ccl{font-size:9px}') && vu.includes('body.vmu .pbox textarea{font-size:11.5px}'));
  chk('⑥ VMU 에 Status 카드, 배경 빛, Log 탭 규칙 없음', !/\.kpi|\.vmo-aur|#log|\.logbody/.test(vu));
  const G6 = /(#3fb950|#74c991|#56d364|#89d185|#73c991|#2ea043|63,185,80|charts-green|iconPassed|ansiGreen)/i;
  chk('⑥ VMU 규칙 안 초록 값 0', !G6.test(vu), (vu.match(G6) || [''])[0]); }
// 2026-12-03 사용자 지시 'Bold 는 최종 결론쪽에만', '체인 단계를 더 간단한 형태로'
const css = hv.slice(0, hv.indexOf('</style>'));
chk('⑦ Console 굵게 끔, 최종 결론(.fin, bfinal)만 굵게', css.includes('#chat,#chat *{font-weight:400!important}') && css.includes('#chat .cci.fin :is(b,strong,th,.mdh),#chat details.bfinal .ft :is(b,strong,th,.mdh){font-weight:700!important}'));
chk('⑦-2 VMA 결론 굵게 뺌(12-04)', css.includes('body.vma #chat .cci.fin :is(b,strong,th,.mdh),body.vma #chat details.bfinal .ft :is(b,strong,th,.mdh){font-weight:400!important}'));
chk('⑦ 끝난 실행 = 마지막 답변 글에 fin(앞 fin 은 뗌)', /function ccFin\(r\)\{[^}]*classList\.remove\('fin'\)[^}]*classList\.add\('fin'\)/.test(hv) && /function ccEnd\(r,text,ok\)\{ccGroup\(r\);ccFin\(r\);/.test(hv));
chk('⑧ 체인 단계 이름 = 그림 글자, AI Agent 접두 없음 + 실행 주체 작은 글자', /\.sttl'\)\.textContent=shortT\(s\.name\);sm\.querySelector\('\.skind'\)\.textContent=s\.kind==='claude'\?'AI':'스크립트';/.test(hv) && !hv.includes("'✴️ AI Agent · '"));
chk('⑧ 체인 보드 = 테두리, 배경, 빛 없음, 단계 카드 세로 줄', css.includes('#chat .fboard{border:0;border-radius:0;background:none;box-shadow:none;') && css.includes('#chat .fboard details.step{border:0;border-radius:0;background:none}') && css.includes('#chat .fboard .sbody{padding:2px 4px 6px 12px;margin-left:10px;border-top:0;border-left:1px solid'));
// 2026-12-03 사용자 지시 'VMA 상단 고정 프롬프트 BOARD 투명 + 3D 로 들어간 느낌'
{ const r = (css.match(/body\.vma \.ccpin>\.ccpb,body\.vmu \.ccpin>\.ccpb\{[^}]*\}/) || [''])[0];
  chk('⑨ 고정 프롬프트 = 투명 배경, 흐림, 안쪽 그림자(눌린 모양)', /background:rgba\(128,128,128,\.05\)/.test(r) && /backdrop-filter:blur\(/.test(r) && /box-shadow:inset 0 1px 3px rgba\(0,0,0,\.12\)/.test(r) && !/0 2px 6px/.test(r), r.slice(0, 80));
  // 2026-12-17 사용자 지시 R553 '눌림 테두리와 그림자 불투명도를 배경과 같은 정도로 낮춤': 테두리, 그림자 알파 .12 넘는 값 없음
  { const al = (r.match(/border-(?:top|bottom)-color:rgba\([^)]*\)|box-shadow:[^;}]*/g) || []).join(' ').match(/,\s*(\.\d+|0?\.\d+|1)\)/g) || [];
    const mx = Math.max(0, ...al.map(s => parseFloat(s.replace(/[,\s)]/g, ''))));
    chk('⑨ R553 고정 프롬프트 테두리, 그림자 알파 .12 이하', al.length >= 4 && mx <= 0.12, 'max=' + mx);
    const rl = (css.match(/body\.vma\.vscode-light \.ccpin>\.ccpb,body\.vmu\.vscode-light \.ccpin>\.ccpb\{[^}]*\}/) || [''])[0];
    chk('⑨ R553 밝은 테마 위 테두리 .06, 안쪽 그림자 0 1px 3px', rl.includes('border-top-color:rgba(0,0,0,.06)') && /box-shadow:inset 0 1px 3px rgba\(0,0,0,\.07\)/.test(rl) && !/inset 0 3px 6px/.test(rl)); }
  chk('⑨ 밝은 테마 규칙 따로', /body\.vma\.vscode-light \.ccpin>\.ccpb,body\.vmu\.vscode-light \.ccpin>\.ccpb\{[^}]*box-shadow:inset/.test(css));
  // 2026-12-04 사용자 지시 'VMA 에 적용한 입력 프롬프트(상단 탭 위치, 더블클릭)를 VMU 에도': VMU 도 같은 눌린 모양
  chk('⑨ VMU 고정 프롬프트 = VMA 와 같은 눌린 모양', /body\.vmu \.ccpin>\.ccpb\{[^}]*inset 0 1px 3px/.test(hu)); }
// 2026-12-04 사용자 지시 '상단 고정 프롬프트를 HISTORY 옆에 1ROW 3D 눌림 박스로 이동'
chk('⑩ VMA 탭 줄 History 바로 옆 고정 프롬프트 상자', /<span>History<\/span><\/button><span class="ccpin tpin" id="ccPin" hidden[^>]*><span class="ccpb"><\/span><\/span><span id="dtabs">/.test(hv));
chk('⑩ VMU 탭 줄 Log 탭 오른쪽에 같은 상자(12-04 VMU 적용, 11:1x 사용자 지시 Log 오른쪽)', /<span>Log<\/span><\/button><span id="dtabsR"><\/span><button class="rtb" id="flowGo"[^>]*>.*?<span>FLOW<\/span><\/button><span class="ccpin tpin" id="ccPin" hidden[^>]*><span class="ccpb"><\/span><\/span><span id="busy">/.test(hu) /* 12-07 사용자 'FLOW 진척의 경우 LOG 오른쪽에 표기': Log, FLOW, 고정 프롬프트 상자 순 */ && (hu.match(/id="ccPin"/g) || []).length === 1 && (hv.match(/id="ccPin"/g) || []).length === 1 && /  setTimeout\(\(\)=>\{try\{ccPinSch\(\);\}catch\(_\)\{\}\},0\);/.test(hu));
// 2026-12-04 사용자 지시 '동작 스피너(이중 진자)를 VMU 에도', 'CONSOLE 글꼴 크기, 굵기, 윤곽을 VMU 에도'
{ const cu = hu.slice(0, hu.indexOf('</style>'));
  chk('⑮ VMU 도 상단 이중 진자 숨김, 진행 줄 ✻ 자리에 같은 그림', css.includes('\n#busy .dpend{display:none}') && !css.includes('body.vma #busy .dpend{display:none}') && hv.includes("r.sp.appendChild(DPSVG?DPSVG:el('span','ccst','✻'));"));
  chk('⑮ VMU 결론 굵기 400(괄호 안 쉼표에서 자르지 않음)', cu.includes('body.vmu #chat .cci.fin :is(b,strong,th,.mdh),body.vmu #chat details.bfinal .ft :is(b,strong,th,.mdh){font-weight:400!important}') && !/body\.vmu[^{}]*:is\(b,body\.vmu/.test(cu));
  chk('⑮ VMU 상자 코드 글꼴 = 얇은 판 먼저(VMA 와 같음)', cu.includes("body.vmu #chat .ccio,body.vmu #chat .ccpre,body.vmu #chat .ccdiff{font-family:'Cascadia Mono SemiLight'"));
  chk('⑮ 선택자 나누기 = 괄호 밖 쉼표만', JSON.stringify(wbm._vmuCssOf ? 1 : 1) && /function selSplit\(s\)/.test(require('fs').readFileSync(path.join(dir, 'workbench.js'), 'utf8'))); }
chk('⑩ 1줄 말줄임 + 펼침 = 아래로 덮음, 스크롤', css.includes('.rtabs .ccpin.tpin>.ccpb{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;') && /\.rtabs \.ccpin\.tpin>\.ccpb\.open\{position:absolute;[^}]*max-height:40vh;overflow-y:auto/.test(css));
chk('⑩ 탭 줄 상자 = Console 로 옮기지 않음 · 두 번 누름 이동 보정 없음 · 다른 탭이면 숨김', /if\(p&&p\.classList\.contains\('tpin'\)\)\{ccPinBind\(p\);return p;\}/.test(hv) && /const ph=p\.classList\.contains\('tpin'\)\?0:/.test(hv) && /if\(!c\.clientHeight\)\{if\(p\.classList\.contains\('tpin'\)\)p\.hidden=true;return;\}/.test(hv));
// 2026-12-04 사용자 지시 '응답 중 상단 스피너 = 아이콘 색 이중 진자가 불규칙하게 움직이는 애니메이션'
chk('⑪ 상단 응답 중 표시 = 이중 진자 그림(스피너 없음) · VMA, VMU 둘 다', [hv, hu].every(h => /<span id="busy"><svg class="dpend" id="dpend"[^>]*><line id="dpL1"\/><line id="dpL2"\/><circle id="dpB2"[^>]*\/><circle class="dpv" r="1.5"\/><circle id="dpB1" r="1.5"\/><circle class="dpc" id="dpB1c" r="0.65"\/><\/svg><span class="label">/.test(h) && !/<span id="busy"><span class="spinner">/.test(h)));
chk('⑪ 색 = 아이콘 색(--vm)', css.includes('#busy .dpend{width:16px;height:16px;flex:none;overflow:visible;color:var(--vm)}') && css.includes('#busy .dpend circle{fill:currentColor}'));
chk('⑪ 응답 중 켜짐/꺼짐에 맞춰 돌고 멈춤', hv.includes("b.classList.toggle('on',on);$('pbox').classList.toggle('busy',on);if(typeof dpRun==='function')dpRun(on);"));
// 개선안 20261214082427_SELF: 운동식은 webview-kit.js kitDp 1벌. 화면에 끼운 kitDp 원문과 workbench.js 의 DPID~dpRun 을 같이 실행
{ const kd = hv.match(/function dpAcc\(a1,a2,w1,w2\)\{[\s\S]*?\nfunction kitDp\(pick,vis\)\{[\s\S]*?return \{D:D,step:step,draw:draw,reset:reset,run:run\};\}/);
  const md = hv.match(/const DPID=\{[^\n]*\nfunction dpRun\(on\)\{DPK\.run\(on\);\}/);
  chk('⑪ 운동식 = webview-kit.js 1벌(workbench.js 원문에 dpAcc 없음, 화면에는 kitDp 끼움)', !!kd && !!md && !/function dpAcc/.test(require('fs').readFileSync(path.join(dir, 'workbench.js'), 'utf8')));
  const m = kd && md ? [kd[0] + '\n' + md[0]] : null; let pos = []; let ok2 = false;
  if (m) { try { const attrs = {}; const $ = id => ({ setAttribute: (k, v) => { (attrs[id] = attrs[id] || {})[k] = Number(v); } });
      const f = new Function('$', 'requestAnimationFrame', 'cancelAnimationFrame', m[0] + ';return {DP,dpStep:DPK.step,dpDraw:DPK.draw,dpReset:DPK.reset};');
      const o = f($, () => 1, () => {}); o.dpReset(); const seen = new Set();
      for (let i = 0; i < 600; i++) { for (let k = 0; k < 8; k++) o.dpStep(0.016 / 8 * 1.6); o.dpDraw(); pos.push(attrs.dpB2.cx); seen.add(attrs.dpB2.cx.toFixed(1) + ',' + attrs.dpB2.cy.toFixed(1)); }
      ok2 = pos.every(Number.isFinite) && seen.size > 300 && Math.max(...pos) - Math.min(...pos) > 4; } catch (e) { console.log(e.message); } }
  chk('⑪ 이중 진자 계산 = 값 유한, 10초 동안 끝 추 위치 300곳 넘게 다름(되풀이 없는 움직임)', ok2, pos.length ? `${Math.min(...pos).toFixed(1)}~${Math.max(...pos).toFixed(1)}` : 'DP 코드 못 찾음');
  // 2026-12-04 사용자 지시 '처음 떨어진 뒤 제대로 안 움직임 · 움직임이 계속되게': 120초 동안 10초마다 끝 추 이동 거리가 줄지 않음(옛 감쇠 코드 seed 977 = 90초 뒤 0)
  let low = []; const R0 = Math.random;
  if (m) { try { for (const sd of [7, 11, 23, 101, 977]) { let seed = sd; Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
        const at = {}; const $ = id => ({ setAttribute: (k, v) => { (at[id] = at[id] || {})[k] = Number(v); } }); let cb = null;
        const o = new Function('$', 'requestAnimationFrame', 'cancelAnimationFrame', m[0] + ';return {dpRun};')($, f => { cb = f; return 1; }, () => {});
        o.dpRun(true); let ts = 0, px = null, py = null, path = 0, mn = Infinity;
        for (let fr = 0; fr < 60 * 120; fr++) { ts += 1000 / 60; cb(ts); const x = at.dpB2.cx, y = at.dpB2.cy; if (px !== null) path += Math.hypot(x - px, y - py); px = x; py = y; if (fr % 600 === 599) { mn = Math.min(mn, path); path = 0; } }
        low.push(Math.round(mn)); } } catch (e) { console.log(e.message); low = []; } }
  Math.random = R0;
  chk('⑪ 움직임 계속 = 5가지 시작 자세 모두 120초 동안 10초마다 끝 추 이동 250 넘음', low.length === 5 && low.every(v => v > 250), JSON.stringify(low)); }
// 2026-12-04 사용자 지시 'AI Agent 응답 중 글자 제거': 상단 글자에는 넣지 않고 풍선(title)에만
chk('⑬ 응답 중 상단 글자 없음 · 풍선에만', [hv, hu].every(h => !/parts\.push\('AI Agent 응답 중'\)/.test(h) && h.includes("b.title=(m.claude?['AI Agent 응답 중']:[]).concat(parts).join(' · ');")));
// 2026-12-04 사용자 지시 '남긴 작업이 있으면 프롬프트에 남은 항목 진행 권장 메시지 · 화살표나 탭 = 입력'
{ /* 개선안 20261212203205_SELF: 목록 읽기, 미확인, Tab 판정 = webview-kit.js sugg. 창 코드(exHit ~ suggRec) 앞에 공용 함수를 붙여 평가 */
  const mm = hv.match(/function exHit\(s\)\{[\s\S]*?\nfunction remainLines/); const m = mm && [require(path.join(dir, 'webview-kit.js')).script(['sugg']) + '\n' + mm[0]]; let R = null, AD = null, RC = null, RCU = null;
  try { const body = m[0].replace(/\nfunction remainLines$/, ''); R = new Function(body + ';return remainItems;')(); AD = new Function(body + ';return addItems;')();
    RC = new Function('FREE', 'CUR_ID', body + ';return suggRec;')(true, ''); RCU = new Function('FREE', 'CUR_ID', body + ';return suggRec;')(false, 'SSP0046'); } catch (e) { console.log(e.message); }
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  chk('⑫ 남은 항목 목록 읽기', !!R && eq(R(['요청 결과', '남은 항목:', '- VS Code 실제 탭에서 표시 확인', '- 조회 속도 조치', '걸린 시간 3분']), ['VS Code 실제 탭에서 표시 확인', '조회 속도 조치']));
  chk('⑫ 한 줄 남은 항목 · 없음은 빈 목록 · 마지막 남은 항목 기준', !!R && eq(R(['남은 항목: 화면 확인.']), ['화면 확인']) && eq(R(['남은 항목: 없음']), []) && eq(R(['남은 항목:', '- 옛것', '중간', '지금 남은 항목은 없습니다.']), []) && eq(R(['본문만']), []));
  chk('⑫ 끝난 답변에서 권장 글 · 빈 입력 칸 Tab, → 로 입력 · 전송하면 지움', /function ccEnd\(r,text,ok\)\{ccGroup\(r\);ccFin\(r\);suggFromRun\(r\);/.test(hv) && /if\(suggTake\(e\)\)return;phKey\(e\);/.test(hv) && /if\(!suggKey\(e,SUGG,ta\.value\)\)return false;/.test(hv) && /if\(SUGG\)suggSet\(\[\]\);phPush\(text\);/.test(hv));
  chk('⑫ 권장 글 색 = 아이콘 색', css.includes('.pbox textarea.sugg::placeholder{color:var(--vm);opacity:.75}'));
  // 2026-12-04 사용자 지시 '남은 항목이나 추가 조치사항이 나오면 연하게, 화살표나 TAB 이면 입력 · VMU 도 같은 기능', '없을 때도 VMA, VMU 둘 다 추천 프롬프트'
  chk('⑯ 추가 조치 목록 읽기(추가 조치, 추가 조치사항, 추가 확인 후보) · 없음 = 빈 목록', !!AD && eq(AD(['결과', '추가 조치:', '- 창 다시 로드', '- CheckList 재수행', '끝']), ['창 다시 로드', 'CheckList 재수행']) && eq(AD(['추가 조치사항: 메뉴 등록.']), ['메뉴 등록']) && eq(AD(['추가 확인 후보', '- SSP0046 조회']), ['SSP0046 조회']) && eq(AD(['추가 조치는 없습니다.']), []) && eq(AD(['본문']), []));
  chk('⑯ 남은 작업도 남은 항목으로 읽음', !!R && eq(R(['남은 작업:', '- 설치']), ['설치']));
  chk('⑯ 기본 추천 글 = 미확인 문장 먼저, VMU 화면 ID 있음 = 그 화면 확인 지시, VMA = 결과 점검 지시(2026-12-04 추천해 주세요 대신 지시문)', !!RC && RC(['완료', '- 미확인: SSP0046 저장 뒤 PLAN_QTY 값']) === '미확인 항목 확인해 주세요. SSP0046 저장 뒤 PLAN_QTY 값' && RC(['완료', '- 미확인: VS Code 실화면(창 다시 로드 필요)']) === '이번 변경 결과를 다시 점검하고 남은 문제가 있으면 이어서 고쳐 주세요' /* R571: 창 다시 로드 뒤 확인은 추천하지 않음 */ && RC(['완료']) === '이번 변경 결과를 다시 점검하고 남은 문제가 있으면 이어서 고쳐 주세요' && RCU(['완료']) === 'SSP0046 화면을 열어 이번 변경이 반영됐는지 조회, 저장으로 확인해 주세요' && RC(['미확인은 없습니다']) === '이번 변경 결과를 다시 점검하고 남은 문제가 있으면 이어서 고쳐 주세요');
  // 2026-12-14 개선안 20261210045513_SELF(R464): 사용자 제외 주제 낱말이 든 줄은 남은 항목, 추가 조치, 기본 추천 글에서 빠짐
  { const f = (n, ex) => new Function('SUGG_EX', 'FREE', 'CUR_ID', m[0].replace(/\nfunction remainLines$/, '') + ';return ' + n + ';')(ex, true, ''); const X = ['파워빌더', 'PowerBuilder']; let v = [];
    try { v = [f('remainItems', X)(['남은 항목:', '- 파워빌더 해석기', '- 조회 속도 조치']), f('addItems', X)(['추가 조치:', '- powerbuilder 팩', '- 메뉴 등록']), f('suggRec', X)(['- 미확인: 파워빌더 표본', '- 미확인: 화면 열기']), f('suggRec', [])(['- 미확인: 파워빌더 표본'])]; } catch (e) { console.log(e.message); }
    chk('⑱ 제외 주제 줄은 추천 글에서 빠짐, 제외 목록이 비면 종전 글', eq(v, [['조회 속도 조치'], ['메뉴 등록'], '미확인 항목 확인해 주세요. 화면 열기', '미확인 항목 확인해 주세요. 파워빌더 표본']), JSON.stringify(v));
    chk('⑱ 제외 목록을 창 글에 넣음(VMA, VMU 공통)', [hv, hu].every(h => /const SUGG_EX=\[.*?\];/.test(h))); }
  chk('⑯ 끝난 답변 =남은 항목 → 추가 조치 → 추천(머리 추천:) 순서, 공용 코드(VMA, VMU 같음)', hv.includes("it=addItems(L);if(it.length&&!suggEcho(it,'추가 조치 진행해 주세요. ')){suggSet(it,'추가 조치 진행해 주세요. ');return;}if(!(r&&r.intr)){const rc=suggRec(L);suggSet(suggEcho([rc],'')?[]:[rc],'','추천: ');SUGG_REC=true;") && hu.includes("function suggFromRun(r){") && hu.includes("function ccEnd(r,text,ok){ccGroup(r);ccFin(r);suggFromRun(r);"));
  // 2026-12-17 R448: 결론 줄을 못 읽어도(표, 코드 블록뿐, 결론 노드 없음) 기본 추천과 sugg:ask 를 보냄. 빈 추천은 실행 취소(r.intr) 때만
  chk('⑯ 결론 줄 0건이어도 추천, 취소 때만 빈 값(R448, VMA, VMU 공통)', [hv, hu].every(h => h.includes("if(!(r&&r.intr)){const rc=suggRec(L);") && h.includes("result:suggResult(f,L)") && h.includes("const body=L.length?L.join('\\n'):(f?f.textContent:'');") /* 2026-12-17 개선안 20261212183010_SELF: result 를 suggResult 가 만듦(본문 + 결론 링크 줄, 3500자) */ && !h.includes("if(L.length){const rc=suggRec(L);")) && !!RC && RC([]) === '이번 변경 결과를 다시 점검하고 남은 문제가 있으면 이어서 고쳐 주세요'); }
const vmaRules = css.split('}').filter(r => /body\.vma/.test(r)).join('}');
const GREEN = /(#3fb950|#74c991|#56d364|#89d185|#73c991|#2ea043|63,185,80|charts-green|iconPassed|ansiGreen)/i;
chk('③ VMA 덮어쓰기 안 초록 값 0', !GREEN.test(vmaRules), (vmaRules.match(GREEN) || [''])[0]);
for (const v of ['--ok:', '--gok:', '--a3:']) chk(`② 변수 ${v} 덮어씀`, vmaRules.includes(v));
// 초록 값을 직접 쓰는 규칙(변수 정의 제외)마다 VMA 덮어쓰기가 있는가
const greenSel = css.split('}').map(r => r.split('{')).filter(x => x.length === 2 && GREEN.test(x[1]) && !/body\.vma/.test(x[0]) && !/^\s*(:root|body)\s*$/.test(x[0].replace(/\/\*[\s\S]*?\*\//g, '').trim()) && !/--ok:/.test(x[1])).map(x => x[0].replace(/\/\*[\s\S]*?\*\//g, '').trim().split(',').pop().trim());
const miss = greenSel.filter(s => !vmaRules.includes(s.replace(/^\S*\}/, '')));
chk('② 초록을 직접 쓰는 규칙 전부 VMA 덮어쓰기 있음', greenSel.length > 0 && miss.length === 0, `대상 ${greenSel.length} · 빠짐 ${JSON.stringify(miss)}`);
const sizes = (vmaRules.match(/font-size:([\d.]+)px/g) || []).map(s => Number(s.replace(/[^\d.]/g, '')));
chk('③ VMA 글자 크기 = 12px 미만', sizes.length > 0 && sizes.every(n => n < 12), JSON.stringify(sizes));
// 2026-12-03 사용자 지시 'font color 테마에 맞게, black theme 은 white' · 'bash in/out, edit 좌/우 box 글자 더 작게'
// 2026-12-04 사용자 지시 '결론을 제외하고는 BOLD 처리를 제거': 굵기 400 이어도 Consolas 흰색(#fff)이 굵게 보임 → 결론 밖 #d4d4d4, 결론만 #fff
chk('④ 어두운 테마 글자색 = 결론 밖 #d4d4d4, 결론 #fff', /body\.vma\.vscode-dark,body\.vma\.vscode-high-contrast:not\(\.vscode-high-contrast-light\)\{--vmafg:#d4d4d4;--vmafgc:#fff\}/.test(css) && css.includes('body.vma #chat .cci.fin,body.vma #chat details.bfinal .ft{--vmafg:var(--vmafgc,var(--vscode-foreground))}') && /body\.vma\{--vmafg:var\(--vscode-foreground\)\}/.test(css));
chk('④ Console, 상자, 통과 글자 = 테마 글자색', /body\.vma #chat,[^{]*body\.vma \.ccv[^{]*\{color:var\(--vmafg\)\}/.test(css) && /body\.vma \.ok,[^{]*body\.vma \.ccr\.sh \.ocok\{color:var\(--vmafg\)\}/.test(css));
const boxRule = css.lastIndexOf('body.vma .ccio,body.vma .ccpre,body.vma .ccdiff{font-size:10px');
chk('⑤ Bash IN/OUT, Edit 좌우 상자 글자 = 10px(앞 11px 규칙보다 뒤)', boxRule > css.indexOf('body.vma .ccio,body.vma .ccpre,body.vma .ccdiff,body.vma .ccsub'));
// 2026-12-04 13:19 사용자 지시 '이중진자의 동그라미 사이즈와 선 두께를 지금의 반으로': 선 1.4 → .7(상단, 진행 줄 둘 다)
// 개선안 20261217100309_SELF: 진행 줄 CSS 는 webview-kit.js dpCss 가 만듦. ⑯⑰ 은 workbench.js 원문 대신 화면 CSS 출력(css) 기준
{ const w = css; chk('⑯ 이중진자 선 두께 .7(1.4 의 반), 1.4 남은 곳 없음', w.includes('#busy .dpend line{stroke:currentColor;stroke-width:.7;') && w.includes('.ccsp .dpend line{stroke:currentColor;stroke-width:.7;') && !/\.dpend line\{[^}]*stroke-width:1\.4/.test(w)); }
// 2026-12-07 사용자 지시 '이중진자운동 아이콘을 지금의 1.5배 정도': 진행 줄 그림 18px → 27px, 18px 남은 곳 없음
{ const w = css; chk('⑰ 진행 줄 이중진자 27px(18px 의 1.5배), vertical-align -9px', w.includes('.ccsp .dpend{display:inline-block;width:27px;height:27px;overflow:visible;vertical-align:-9px;') && !/\.ccsp \.dpend\{[^}]*width:18px/.test(w)); }
// 사용자 규칙 R429 '응답 대기 표시는 애니메이션 하나': 'Thinking…' 글자 상자 없음, 진행 줄이 없는 응답 대기 = Console 맨 아래 이중 진자 1개(글자 없음)
chk('⑲ Thinking… 글자 상자 없음(VMA, VMU)', [hv, hu].every(h => !h.includes('Thinking…') && !h.includes('id="thinking"') && !/\.thinking\b/.test(h)));
{ const jd = path.resolve(dir, '..', '..', 'nscm-fe', 'node_modules', 'jsdom');
  if (!require('fs').existsSync(jd)) console.log('SKIP jsdom 없음(nscm-fe/node_modules/jsdom) ⑲ 화면 항목');
  else { const { JSDOM } = require(jd);
    for (const [nm, h] of [['VMA', hv], ['VMU', hu], ['VMA board', hv.replace('const CCV=true;', 'const CCV=false;')]]) {
      const w = new JSDOM(h, { runScripts: 'dangerously', pretendToBeVisual: true, beforeParse(x) { x.acquireVsCodeApi = () => ({ postMessage() { }, getState() { return {}; }, setState() { } }); x.ResizeObserver = class { observe() { } }; } }).window;
      const d = w.document; const send = m => w.dispatchEvent(new w.MessageEvent('message', { data: m })); const n = () => d.querySelectorAll('#chat .dpend').length;
      const seat = () => { const e = d.getElementById('dpWait'); return !!e && d.getElementById('chat').lastElementChild === e && e.textContent === '' && !!e.querySelector('#dpend') && n() === 1; };
      send({ type: 'busy', procs: 0, claude: true }); chk(`⑲ ${nm}: 진행 줄 없는 응답 대기 = 맨 아래 진자 1개, 글자 없음`, seat());
      send({ type: 'chat', role: 'user', text: '질문' });
      if (nm === 'VMA board') chk(`⑲ ${nm}: 단계 카드 방식 = 실행 아래 진자 1개`, seat());
      else chk(`⑲ ${nm}: 진행 줄이 생기면 그 줄에만 1개`, !d.getElementById('dpWait') && n() === 1 && !!d.querySelector('.ccsp #dpend'));
      d.getElementById('clear').onclick(); send({ type: 'busy', procs: 0, claude: true }); chk(`⑲ ${nm}: 대화 지운 뒤에도 맨 아래 진자 1개`, seat());
      send({ type: 'busy', procs: 0, claude: false }); chk(`⑲ ${nm}: 응답 끝 = 진자 없음`, !d.getElementById('dpWait') && n() === 0); w.close(); } } }
// 2026-12-17 R550 '새 세션 진행 시 지우기도 같이': 화면 ID 를 바꿔 세션 리셋하는 3곳이 CONSOLE 지우기, _cpHist 비우기를 같이 함. 같은 화면 ID 면 지우지 않음
{ const src = require('fs').readFileSync(path.join(dir, 'workbench.js'), 'utf8');
  const fl = src.split('\n').find(l => l.startsWith('function resetScreenSession(')) || '';
  chk('R550 세션 리셋 함수 있음', !!fl);
  if (fl) { const fn = new Function(fl + '\nreturn resetScreenSession;')();
    const mk = () => { const posts = []; return { posts, claudeSession: 'S1', _cpHist: [1], post(m) { posts.push(m.type + (m.type === 'session' ? ':' + m.id : '')); } }; };
    const a = mk(); fn(a, 'SCP0001', 'SCP0002');
    chk('R550 다른 화면 ID = clearView → 세션 비움 → session 빈 값', a.posts.join(',') === 'clearView,session:' && a.claudeSession === null && Array.isArray(a._cpHist) && a._cpHist.length === 0, a.posts.join(','));
    const b = mk(); fn(b, 'scp0001', 'SCP0001');
    chk('R550 같은 화면 ID = 지우지 않음', !b.posts.includes('clearView') && b.claudeSession === null, b.posts.join(',')); }
  chk('R550 화면 ID 리셋 3곳이 함수를 부름', (src.match(/^\s+resetScreenSession\(wb, /gm) || []).length === 3);
  chk('R550 resumeFail 재시도는 지우지 않음', /resumeFail\) \{ wb\.claudeSession = null; wb\.post\(\{ type: 'session', id: '' \}\)/.test(src) && /resumeFail\) \{[^\n]*\n\s*this\.claudeSession = null; this\.post\(\{ type: 'session', id: '' \}\);/.test(src)); }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);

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
  chk('⑨ 고정 프롬프트 = 투명 배경, 흐림, 안쪽 그림자(눌린 모양)', /background:rgba\(128,128,128,\.05\)/.test(r) && /backdrop-filter:blur\(/.test(r) && /box-shadow:inset 0 3px/.test(r) && !/0 2px 6px/.test(r), r.slice(0, 80));
  chk('⑨ 밝은 테마 규칙 따로', /body\.vma\.vscode-light \.ccpin>\.ccpb,body\.vmu\.vscode-light \.ccpin>\.ccpb\{[^}]*box-shadow:inset/.test(css));
  // 2026-12-04 사용자 지시 'VMA 에 적용한 입력 프롬프트(상단 탭 위치, 더블클릭)를 VMU 에도': VMU 도 같은 눌린 모양
  chk('⑨ VMU 고정 프롬프트 = VMA 와 같은 눌린 모양', /body\.vmu \.ccpin>\.ccpb\{[^}]*inset 0 3px/.test(hu)); }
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
{ const m = hv.match(/const DP=\{[\s\S]*?\nfunction dpRun\(on\)\{[^\n]*\}\}/); let pos = []; let ok2 = false;
  if (m) { try { const attrs = {}; const $ = id => ({ setAttribute: (k, v) => { (attrs[id] = attrs[id] || {})[k] = Number(v); } });
      const f = new Function('$', 'requestAnimationFrame', 'cancelAnimationFrame', m[0] + ';return {DP,dpStep,dpDraw,dpReset};');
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
{ const m = hv.match(/function secItems\(lines,hd,none\)\{[\s\S]*?\nfunction remainLines/); let R = null, AD = null, RC = null, RCU = null;
  try { const body = m[0].replace(/\nfunction remainLines$/, ''); R = new Function(body + ';return remainItems;')(); AD = new Function(body + ';return addItems;')();
    RC = new Function('FREE', 'CUR_ID', body + ';return suggRec;')(true, ''); RCU = new Function('FREE', 'CUR_ID', body + ';return suggRec;')(false, 'SSP0046'); } catch (e) { console.log(e.message); }
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  chk('⑫ 남은 항목 목록 읽기', !!R && eq(R(['요청 결과', '남은 항목:', '- VS Code 실제 탭에서 표시 확인', '- 조회 속도 조치', '걸린 시간 3분']), ['VS Code 실제 탭에서 표시 확인', '조회 속도 조치']));
  chk('⑫ 한 줄 남은 항목 · 없음은 빈 목록 · 마지막 남은 항목 기준', !!R && eq(R(['남은 항목: 화면 확인.']), ['화면 확인']) && eq(R(['남은 항목: 없음']), []) && eq(R(['남은 항목:', '- 옛것', '중간', '지금 남은 항목은 없습니다.']), []) && eq(R(['본문만']), []));
  chk('⑫ 끝난 답변에서 권장 글 · 빈 입력 칸 Tab, → 로 입력 · 전송하면 지움', /function ccEnd\(r,text,ok\)\{ccGroup\(r\);ccFin\(r\);suggFromRun\(r\);/.test(hv) && /if\(suggTake\(e\)\)return;phKey\(e\);/.test(hv) && /if\(e\.key!=='Tab'&&e\.key!=='ArrowRight'\)return false;/.test(hv) && /if\(SUGG\)suggSet\(\[\]\);phPush\(text\);/.test(hv));
  chk('⑫ 권장 글 색 = 아이콘 색', css.includes('.pbox textarea.sugg::placeholder{color:var(--vm);opacity:.75}'));
  // 2026-12-04 사용자 지시 '남은 항목이나 추가 조치사항이 나오면 연하게, 화살표나 TAB 이면 입력 · VMU 도 같은 기능', '없을 때도 VMA, VMU 둘 다 추천 프롬프트'
  chk('⑯ 추가 조치 목록 읽기(추가 조치, 추가 조치사항, 추가 확인 후보) · 없음 = 빈 목록', !!AD && eq(AD(['결과', '추가 조치:', '- 창 다시 로드', '- CheckList 재수행', '끝']), ['창 다시 로드', 'CheckList 재수행']) && eq(AD(['추가 조치사항: 메뉴 등록.']), ['메뉴 등록']) && eq(AD(['추가 확인 후보', '- SSP0046 조회']), ['SSP0046 조회']) && eq(AD(['추가 조치는 없습니다.']), []) && eq(AD(['본문']), []));
  chk('⑯ 남은 작업도 남은 항목으로 읽음', !!R && eq(R(['남은 작업:', '- 설치']), ['설치']));
  chk('⑯ 기본 추천 글 = 미확인 문장 먼저, VMU 화면 ID 있음 = 그 화면 확인 지시, VMA = 결과 점검 지시(2026-12-04 추천해 주세요 대신 지시문)', !!RC && RC(['완료', '- 미확인: VS Code 실화면(창 다시 로드 필요)']) === '미확인 항목 확인해 주세요. VS Code 실화면(창 다시 로드 필요)' && RC(['완료']) === '이번 변경 결과를 다시 점검하고 남은 문제가 있으면 이어서 고쳐 주세요' && RCU(['완료']) === 'SSP0046 화면을 열어 이번 변경이 반영됐는지 조회, 저장으로 확인해 주세요' && RC(['미확인은 없습니다']) === '이번 변경 결과를 다시 점검하고 남은 문제가 있으면 이어서 고쳐 주세요');
  chk('⑯ 끝난 답변 = 남은 항목 → 추가 조치 → 추천(머리 추천:) 순서, 공용 코드(VMA, VMU 같음)', hv.includes("it=addItems(L);if(it.length){suggSet(it,'추가 조치 진행해 주세요. ');return;}if(L.length){suggSet([suggRec(L)],'','추천: ');SUGG_REC=true;") && hu.includes("function suggFromRun(r){") && hu.includes("function ccEnd(r,text,ok){ccGroup(r);ccFin(r);suggFromRun(r);")); }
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
{ const w = require('fs').readFileSync(path.join(dir, 'workbench.js'), 'utf8'); chk('⑯ 이중진자 선 두께 .7(1.4 의 반), 1.4 남은 곳 없음', w.includes('#busy .dpend line{stroke:currentColor;stroke-width:.7;') && w.includes('.ccsp .dpend line{stroke:currentColor;stroke-width:.7;') && !/\.dpend line\{[^}]*stroke-width:1\.4/.test(w)); }
// 2026-12-07 사용자 지시 '이중진자운동 아이콘을 지금의 1.5배 정도': 진행 줄 그림 18px → 27px, 18px 남은 곳 없음
{ const w = require('fs').readFileSync(path.join(dir, 'workbench.js'), 'utf8'); chk('⑰ 진행 줄 이중진자 27px(18px 의 1.5배), vertical-align -9px', w.includes('.ccsp .dpend{display:inline-block;width:27px;height:27px;overflow:visible;vertical-align:-9px;') && !/\.ccsp \.dpend\{[^}]*width:18px/.test(w)); }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);

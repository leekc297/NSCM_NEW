// 2026-12-18 개선안 20261218070504_SELF(L4 20261218070316_VISION 단계 1): 남은 항목 주인 판정 webview-kit.js itemOwner
//   사용자 지적 U115, U117, U119, U120 원문(user_checks.json) = 다시 로드, 사용자 몫은 AI 몫에서 빠짐 · U119 는 AI 몫(CPU 상위 함수 확인)이 남음
//   AI 몫 표본 5건 = 지나친 거르기 없음(원문 그대로 ai)
//   사용: node test/t_sugg_owner.js <VibeManager 폴더>
'use strict';
const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x)); if (!c) ok = false; };
const kit = require(path.join(dir, 'webview-kit.js'));
const own = kit.itemOwner;
chk('① itemOwner 내보냄', typeof own === 'function');
if (typeof own !== 'function') { console.log('FAIL'); process.exit(1); }
const eq = (n, s, owner, text) => { const r = own(s); chk(n, r && r.owner === owner && r.text === text, r); };

// U115 2026-12-15 23:35 "남은 항목 진행해 주세요. 1건: VS Code 창 다시 로드"
eq('② U115 1건: VS Code 창 다시 로드 = reload', '1건: VS Code 창 다시 로드', 'reload', '');
// U117 2026-12-16 00:56
eq('③ U117 1) 1건: VS Code 창 다시 로드 = reload', '1건: VS Code 창 다시 로드', 'reload', '');
eq('④ U117 2) 회신 없는 지난번 질문 = user', '지난번 질문(게이트를 막는 안과 흔들리는 시험 안도 BATCH JOB 항목과 번갈아 반영할지)은 아직 회신이 없습니다.', 'user', '');
// U119 2026-12-16 01:35
eq('⑤ U119 1) 반영 결과 확인 = ai', '2~5번 항목 반영 결과 확인(01:33:04 기준 2번 승인, 3~5번 대기)', 'ai', '2~5번 항목 반영 결과 확인(01:33:04 기준 2번 승인, 3~5번 대기)');
eq('⑥ U119 2) 다시 로드와 CPU 상위 함수 확인 = mixed, AI 몫만 남음', '1번 항목 적용을 위한 VS Code 창 다시 로드와, 다시 로드한 뒤 멈춤 기록의 CPU 상위 함수 확인', 'mixed', '멈춤 기록의 CPU 상위 함수 확인');
// U120 2026-12-16 07:17
eq('⑦ U120 1) VS Code 창 다시 로드(사용자 작업) = reload', 'VS Code 창 다시 로드(사용자 작업). 다시 로드하면 1~5번 항목의 코드가 적용됩니다.', 'reload', '');
eq('⑧ U120 2) 다시 로드한 뒤 확인 + 조건 문장 = mixed, AI 몫만 남음', '다시 로드한 뒤 멈춤 기록의 CPU 상위 함수 확인. 새 멈춤이 기록된 뒤에 할 수 있습니다.', 'mixed', '멈춤 기록의 CPU 상위 함수 확인');
// U115~U120 원문 전체: AI 몫 글에 '다시 로드' 가 남지 않음
const all = ['1건: VS Code 창 다시 로드', '지난번 질문(게이트를 막는 안과 흔들리는 시험 안도 BATCH JOB 항목과 번갈아 반영할지)은 아직 회신이 없습니다.', '1번 항목 적용을 위한 VS Code 창 다시 로드와, 다시 로드한 뒤 멈춤 기록의 CPU 상위 함수 확인', 'VS Code 창 다시 로드(사용자 작업). 다시 로드하면 1~5번 항목의 코드가 적용됩니다.', '다시 로드한 뒤 멈춤 기록의 CPU 상위 함수 확인. 새 멈춤이 기록된 뒤에 할 수 있습니다.'];
chk('⑨ 지적 원문 AI 몫 글에 다시 로드 0건', all.every(s => !/다시\s*로드|리로드/.test(own(s).text)), all.map(s => own(s).text));

// AI 몫 표본 5건: 원문 그대로 ai
const AI = [
  'SCP0027 힌트 보완판 작성',
  'test/t_orch_usercheck.js 에 U115 통과, 실패 표본 추가',
  'BE 서버 재기동 뒤 SCP0031 조회 시간 측정',
  'reloadWebview 함수 중복 호출 원인 확인(workbench.js)',
  'SSP0045 PKG 사내 적용 뒤 82/P 조회 시간 재측정과, 결과 표 정리',
];
AI.forEach((s, i) => eq('⑩-' + (i + 1) + ' AI 몫 표본 = ai, 원문 그대로', s, 'ai', s));

// 사용자 몫(R407) 표본
eq('⑪ 클라우드 적용(사용자) = user', 'SSP0045 패키지 클라우드에 적용', 'user', '');
eq('⑫ Reload Window = reload', 'Developer: Reload Window 실행', 'reload', '');
eq('⑬ 빈 글 = ai, 빈 글', '', 'ai', '');

// 웹뷰에 끼워 넣는 코드(script)에도 들어가고 그 원문으로 같은 판정
const code = kit.script(['sugg']);
chk('⑭ script(sugg) 에 itemOwner 포함', code.includes('function itemOwner('));
let bo = null; try { bo = new Function(code + ';return itemOwner;')(); } catch (e) { console.log(e && e.message); }
chk('⑮ 웹뷰 코드 원문 판정 = Node 판정(U119)', !!bo && bo(all[2]).owner === 'mixed' && bo(all[2]).text === '멈춤 기록의 CPU 상위 함수 확인');

console.log(ok ? 'OK' : 'FAIL');
process.exit(ok ? 0 : 1);

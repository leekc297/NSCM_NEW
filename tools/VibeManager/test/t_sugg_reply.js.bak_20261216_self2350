// 2026-12-04 사용자 지시 '점검 쿼리를 생성한 후 다음 추천 프롬프트 = "점검 결과 회신합니다." 다음 스텝 추천은 작업 순서 무시'(VMA, VMU 공통 화면 글)
//   ① 결론에 클라우드, 점검 쿼리 회신 대기 = '점검 결과 회신합니다.' · ② 검증 쿼리만 = '검증 결과 회신합니다.' · ③ 회신 대기 없음 = 추천 안 함(종전 흐름)
//   ④ 남은 항목, AI 추천보다 먼저 봄 · ⑤ AI 추천 지시문에도 같은 규칙
//   사용: node test/t_sugg_reply.js <VibeManager 폴더>
'use strict';
const fs = require('fs'); const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x)); if (!c) ok = false; };
const src = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
const m = src.match(/function replyWait\(L\)\{[^\n]*\}/); let rw = null; try { rw = new Function(m[0] + ';return replyWait;')(); } catch (e) { console.log(e.message); }
const L1 = ['남은 항목', '- 상세 점검 쿼리 클라우드 실행 결과 회신 대기. 받으면 오래 걸린 회차와 시간이 몰린 문장, 원문 줄을 표로 정리합니다.', '- 그다음 사내 측정, 개선안, 사내 적용, 클라우드 패키지 순서로 진행할지 결정이 필요합니다.']; // 16:14 실제 결론(PR_SCP_XLS_PSI_GLOBAL)
chk('① 점검 쿼리 회신 대기 = 점검 결과 회신합니다.', !!rw && rw(L1) === '점검 결과 회신합니다.', rw && rw(L1));
chk('② 검증 쿼리 회신 대기 = 검증 결과 회신합니다.', !!rw && rw(['- SSP0045 검증 쿼리를 클라우드에서 실행한 뒤 결과를 회신 주시면 원인을 정리합니다.']) === '검증 결과 회신합니다.');
chk('③ 회신 대기 없음, 회신 대기 0건 = 추천 안 함', !!rw && rw(['- 남은 항목 없음', '점검 쿼리 결과를 표로 정리함']) === '' && rw(['클라우드 회신 대기 없음']) === '');
chk('④ 남은 항목, AI 추천보다 먼저(suggFromRun 맨 앞)', src.includes("const L=remainLines(f);const rw=replyWait(L);if(rw){suggSet([rw],'','추천: ');return;}let it=remainItems(L);"));
const np = require(path.join(dir, 'next-prompt'));
chk('⑤ AI 추천 지시문 = 회신 대기면 점검 결과 회신합니다.', np.PROMPT.includes("회신을 기다리면 다음 단계 대신 '점검 결과 회신합니다.' 만 쓴다"));
chk('⑥ AI 추천 지시문 = 제안해 주세요도 금지 예시(R450)', np.PROMPT.includes("'제안해 주세요'"));
chk('⑦ AI 추천 정리 = 사용자 제외 주제 낱말 든 글 버림(R464)', np.clean('파워빌더 소스 분석을 이어서 해 주세요', ['파워빌더']) === null && np.clean('점검 결과 회신합니다.', ['파워빌더']) === '점검 결과 회신합니다.');
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);

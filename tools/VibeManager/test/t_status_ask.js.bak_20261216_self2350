// 2026-11-30 건수 현황판 자동 표시 판별(status-ask.js) 시험
//   사용: node test/t_status_ask.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const { statusAsk } = require(path.join(dir, 'status-ask.js'));
const pre = '[화면 SSP0003] · 룰: tools/VibeManager/rules/10_RULES_KEEP.md — 참고 후: ';
const reply = ['CHECK QUERY 에 대한 회신 ', '', 'VQ|HEAD|SSP0003|VQ1|OCGSCMQ_P01|SCM_MGR', '', '[1] 화면 로그 오류 종류 (최근 30일) ', 'VQ|1|OK|0건 ', '[7] 프로시저 인자 등록 건수 11개 ', 'VQ|7|OK|0건 ', '[8] 시트 컬럼, 측정값 건수 (사내와 다르면 확인) ', '  155.7초 ', 'VQ|END|이상 0건|점검 15개 ', 'PL/SQL 프로시저가 성공적으로 완료되었습니다.'].join('\n');
chk('점검 결과 회신 = 안 그림', !statusAsk(reply));
chk('앞 질문에 합쳐진 회신 = 안 그림', !statusAsk(`${pre}클라우드 점검 쿼리 제공해주세요.\n${reply}`));
chk('회신 + 현황 요청 문장 = 그림', !!statusAsk(`${reply}\nCheckList 건수 현황도 보여주세요.`));
for (const t of ['CHECKLIST 건수현황 보여주세요.', '건수 현황', 'CHECKLIST 건수 확인해주세요', '미검증은 몇 건인가요?', 'CheckList 오류 건수 알려주세요', 'CheckList 가 끝났습니다. 몇 건인가요?', 'CheckList 전체 건수 현황 알려주세요.']) chk(`그림: ${t}`, !!statusAsk(pre + t));
for (const t of ['조회 건수 알려주세요', '승인자 이름이 빈 요청은 몇 건인가요?', '이관 진행율은 얼마인가요?', 'SCM_ADM_USER_M 건수 현황 알려주세요', '지금의 경우 CHECKLIST 와 아무 상관없는 작업을 진행하고 있는데 CHECKLIST  건수 현황이 나온 이유에 대해서 이해가 안됩니다.', '갑자기 건수현황이 나온 이유는 무엇인가요? 버그로 보이는데 수정해주세요.', '진행해주세요', '건수현황을 보여주지 않도록 해주세요.', 'select count(*) from scm_adm_user_m', '===== 4. 임시 테이블 단계별 건수 =====\n|A|1|\n|B|2|\n|C|3|']) chk(`안 그림: ${t.slice(0, 30)}`, !statusAsk(pre + t));
chk('화면 ID = 질문 문장 것', (statusAsk(`${pre}scp0096 의 checklist 건수현황 보여주세요`) || {}).sid === 'SCP0096');
chk('화면 ID 없으면 빈 값(창의 화면을 씀)', (statusAsk(`${pre}건수현황 보여주세요`) || {}).sid === '');
chk('workbench 가 이 판별을 씀', fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8').includes("require('./status-ask').statusAsk(prompt)"));
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);

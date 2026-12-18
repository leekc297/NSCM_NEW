# 개념 재정립: 보고의 남은 항목과 추천 프롬프트에서 'VS Code 창 다시 로드' 다루기

## 목적(사용자 원문)
- 2026-12-10 VMA: "창을 다시 로드한뒤에 확인을 하는 것은 남은 항목에서 제외해주세요." (user_rules.json R571, 10_RULES_KEEP.md:79 19번)
- 2026-12-04: "프롬프트 추천에 제가 해야할 일은 굳이 넣지 않아도 됩니다. 제공해주신 쿼리를 클라우드에 적용하는 것은 제가 해야 할 일입니다." (R407, memory feedback_next_prompt_no_user_tasks_20261204.md)
- 지적 원문(user_checks.json:1341-1398, 상태 pending-detector)
  - U115 2026-12-15 23:35 "남은 항목 진행해 주세요. 1건: VS Code 창 다시 로드"
  - U117 2026-12-16 00:56 "남은 항목 진행해 주세요. 1) 1건: VS Code 창 다시 로드 2) 지난번 질문(게이트를 막는 안과 흔들리는 시험 안도 BATCH JOB 항목과 번갈아 반영할지)은 아직 회신이 없습니다."
  - U119 2026-12-16 01:35 "남은 항목 진행해 주세요. 1) 2~5번 항목 반영 결과 확인(01:33:04 기준 2번 승인, 3~5번 대기) 2) 1번 항목 적용을 위한 VS Code 창 다시 로드와, 다시 로드한 뒤 멈춤 기록의 CPU 상위 함수 확인"
  - U120 2026-12-16 07:17 "남은 항목 진행해 주세요. 1) VS Code 창 다시 로드(사용자 작업). 다시 로드하면 1~5번 항목의 코드가 적용됩니다. 2) 다시 로드한 뒤 멈춤 기록의 CPU 상위 함수 확인. 새 멈춤이 기록된 뒤에 할 수 있습니다."

## 지금 개념
남은 일을 끝까지 하게 하려고 AI 보고 끝에 '남은 항목' 목록 1개를 쓰게 한다(run-rule.js:29 1번 '남은 항목이 1건이라도 있으면 완료라고 쓰지 않고'). 이 목록에는 AI 할 일, 사용자 할 일, 반영 조건(창 다시 로드)이 함께 들어간다. 추천 프롬프트는 이 목록을 '남은 항목 진행해 주세요. ' 머리말로 그대로 이어 붙인다(webview-kit.js:136 suggRemain, workbench.js:3709 suggSet, orchestra.js:1129 sgPick). 사용자 몫은 금지 낱말 정규식으로 뺀다. userOwn 은 workbench.js:3698 '클라우드 적용', '(사용자)', '사용자 몫/실행/적용'을 보고, reloadChk 는 workbench.js:3700 '다시 로드'와 '확인'이 같이 든 항목만 뺀다. orchestra.js:1128-1131 sgPick 과 next-prompt.js:17-28 clean 에는 다시 로드 거르기가 없다.

## 어긋난 근거
| 사례 | 근거 | L3 조치 | 그 뒤 |
|---|---|---|---|
| U115 '1건: VS Code 창 다시 로드' | user_checks.json:1343, .vibe/history/_공통/20261215_233553_claude/meta.json | 12-17 12:29 reloadChk(workbench.js:3700) | '확인' 낱말이 없어 reloadChk 거짓, userOwn 거짓. 지금 코드로도 통과함(정규식 정적 대입, 실행 미측정) |
| U117 같은 글 + 회신 대기 질문 | user_checks.json:1363 | 같음 | 위와 같이 통과함(정적 대입) |
| U119 다시 로드와 CPU 상위 함수 확인이 한 항목 | user_checks.json:1383 | 같음 | '확인'이 들어 reloadChk 참. 항목 전체가 빠져 AI 몫인 'CPU 상위 함수 확인'도 사라짐(지나친 거르기) |
| U120 '(사용자 작업)' 표시 | user_checks.json:1393 | 같음 | userOwn 은 '(사용자)'만 보고 '(사용자 작업)'은 보지 못함. reloadChk 도 '확인'이 다른 문장에 있어 항목 나눔에 따라 달라짐(미확인) |
| AI 보고가 다시 로드를 남은 항목에 씀 | run-rule.js:29 18) 문구 12-16 12:21 반영(CHANGELOG.md:2199-2201). 같은 안이 12:09 반영 → 12:15 되돌림 → 12:21 다시 반영(CHANGELOG.md:2235, 2275) | 문구 1줄 추가 | 12-16 12:21 뒤 보낸 글 재발 0건. 12-17 세션 meta.json 46개 Grep 0건 |
| VMO 창 추천, AI 추천 | orchestra.js:1129 거르기 없음, next-prompt.js clean 에 다시 로드 판정 없음. CHANGELOG.md:644 는 next-prompt.js 변경을 적었으나 파일 목록에 없고 소스에도 없음 | 개선안 20261217122939_SELF 열림 | 미반영 |
| 12-10 A-19 지시 전 재발 | .vibe/history/_공통 20261205_090002, 20261205_090148, 20261205_094951, 20261208_151528, 20261210_000931 | 없음 | 같은 글이 12-05~12-10 에 5개 세션 |

정리: 7일 안에 4건이면 L4 올림 조건은 참이다. 4건 모두 run-rule.js 18) 반영 전 일이라 '구조를 고친 뒤에도 재발'했다는 근거는 아직 없다. 다만 다시 로드를 가려내는 판정이 금지 낱말 대조뿐이라 U115, U117, U120 같은 글은 지금도 통과하고, 판정이 창 3곳(VMA·VMU, VMO, AI 추천)에 따로 있거나 아예 없다. AI 문구가 지켜지는 동안만 막히는 구조다.

## 대안 개념
### A 금지 낱말 보강(지금 개념 유지)
- reloadChk 에서 '확인' 조건을 빼고 '(사용자 작업)'을 userOwn 에 더한 뒤 orchestra.js, next-prompt.js 에 복사함.
- 목적 충족: U115, U117, U120 은 빠짐. U119 는 AI 몫 항목까지 계속 빠짐.
- 새로 할 일: 정규식 3곳 수정. 버리는 것: 없음.
- 한계: AI 가 새 표현('반영하려면 재시작', 'Reload Window')을 쓰면 또 통과함. 사용자 몫 종류(클라우드 실행, 회신, 다시 로드, 승인)마다 낱말 목록을 계속 늘려야 함.

### B 항목마다 주인 판정, 추천은 AI 몫만
- 남은 항목을 AI 몫, 사용자 몫, 반영 조건 셋으로 나눈다. 판정 함수 1개(webview-kit.js itemOwner)를 VMA, VMU, VMO, next-prompt.js 가 같이 쓴다. 추천 프롬프트는 AI 몫만 잇는다.
- 한 항목에 다시 로드와 AI 작업이 섞이면(U119) 다시 로드 구절만 떼고 AI 몫(CPU 상위 함수 확인)은 남긴다.
- run-rule.js 1번 문구를 '남은 항목 = AI 가 할 일만, 사용자 할 일은 사용자 할 일 줄, 다시 로드는 본문 1줄'로 바꾼다. AI 보고에서부터 주인이 갈린다.
- 목적 충족: R571, R407 을 판정 1곳에서 함께 지킨다. 4건 모두 추천 글에서 다시 로드가 빠지고 U119 의 AI 몫은 남는다.
- 새로 할 일: 판정 함수, 시험 1개, 호출 4곳, 문구 1줄. 버리는 것: workbench.js userOwn, reloadChk 따로 판정.

### C 다시 로드는 VM 상태로만 보임
- 반영 대기를 VM 이 직접 센다(orchestra.js:1182 S8 '로드 대기' 값과 reload-ask.js 팝업이 이미 있음). AI 글 안의 다시 로드 언급은 추천 전부에서 무조건 뺀다.
- 목적 충족: 다시 로드가 남은 항목, 추천 어디에도 들어가지 않음. 사용자는 VMO 상단 상태로 반영 대기를 봄.
- 한계: 클라우드 실행, 회신 대기 같은 다른 사용자 몫(R407)은 풀지 못함. 다시 로드 하나만 따로 처리함.

## 권장안과 이유
B. 이번 지적 4건의 공통 원인은 '남은 항목' 목록 1개에 주인이 다른 일이 섞인 것이다. 금지 낱말(A)은 이미 12-04(R407), 12-17(R571) 두 번 보강했는데 U115 표현을 놓쳤다. C 는 다시 로드만 풀고 같은 틀의 R407 은 남긴다. B 는 C 의 '반영 대기는 VM 상태로 보임'을 반영 조건 분류 안에 담을 수 있다.

## 전환(바뀌는 것 · 버리는 것 · 단계 · 확인 · 위험 · 되돌리기)
- 바뀌는 것: tools/VibeManager/webview-kit.js(itemOwner 추가), workbench.js(remainItems, addItems, suggRec), orchestra.js(sgPick), next-prompt.js(PROMPT 1줄, clean), run-rule.js(1번 문구), 시험 test/t_sugg_owner.js(새 파일), t_sugg_reply.js, t_next_prompt_echo.js, t_orch_busy.js 표본.
- 버리는 것: workbench.js:3698 userOwn, 3700 reloadChk 단독 판정(itemOwner 로 옮김).
- 단계
- 단계 1: webview-kit.js 에 itemOwner(항목) 추가. 결과는 ai, user, reload, mixed 중 하나이고 mixed 는 다시 로드 구절을 뗀 AI 몫 글을 함께 돌려줌. 확인 = 새 시험 t_sugg_owner.js 에 U115, U117, U119, U120 원문과 AI 몫 표본 5건 넣고 node tools/VibeManager/test/t_sugg_owner.js 통과
- 단계 2: workbench.js remainItems, addItems, suggRec 와 orchestra.js sgPick 이 itemOwner 결과 ai 와 mixed 의 AI 몫만 씀. 확인 = node test/t_sugg_reply.js, t_wb_vma_style.js, t_vma_vmo_label.js 통과, node test/t_webview_syntax.js tools/VibeManager 통과
- 단계 3: next-prompt.js PROMPT 에 '창 다시 로드, 사용자 할 일은 지시문으로 쓰지 않음' 1줄 추가, clean() 이 itemOwner 가 ai 가 아닌 글을 버림. 확인 = t_next_prompt_echo.js 에 U115 원문 표본 추가 후 통과
- 단계 4: run-rule.js 1번 문구를 '남은 항목 = AI 가 할 일만. 사용자 할 일은 사용자 할 일 줄, 다시 로드는 본문 1줄'로 바꿈. 확인 = t_orch_busy.js 문구 검사 통과
- 단계 5: 감지기 reloadInRemaining 을 개선안 20261218024830_SELF 로 반영하고 판정을 itemOwner 로 맞춤. 확인 = test/t_orch_usercheck.js 통과·실패 표본, user_checks.json U115, U117, U119, U120 상태 active
- 단계 6(관찰): 효력 뒤 7일 동안 .vibe/history 보낸 글 중 '남은 항목 진행해 주세요' 안에 다시 로드가 든 글 수와, 다시 로드가 빠진 뒤 AI 몫 항목이 남은 글 수를 셈. 확인 = Grep 건수 0건, U119 형 글에서 AI 몫 유지
- 위험: itemOwner 가 AI 몫을 사용자 몫으로 잘못 보면 남은 AI 일이 추천에서 빠짐. 단계 1 표본에 AI 몫 5건을 넣어 막음. run-rule.js 문구 변경은 모든 AI 호출 앞 글이 바뀜.
- 되돌리기: 각 파일 .bak_<날짜>_orch 백업으로 복원. 판정 1곳이라 itemOwner 가 ai 만 돌려주게 바꾸면 거르기 전 동작이 됨.

## 반증
- 권장안이 틀렸다면 효력 뒤 7일 동안 다시 로드가 든 추천 글이 다시 나와야 함(판정 누락). 또는 AI 몫 항목이 추천에서 빠졌다고 지적하는 사용자 글이 나와야 함(지나친 거르기).
- 지금 확인한 값: 12-16 12:21 run-rule.js 18) 반영 뒤 12-17 세션 meta.json 46개에서 재발 0건. 이 값만 보면 AI 문구만으로 이미 풀렸을 수 있다. 이 경우 B 의 효과는 '다음 표현 변화 방어'와 'VMO 창, AI 추천 판정 통일'로 줄어든다. 판단은 사용자 몫이다.

## 미확인
- workbench.js userOwn, reloadChk 를 원문 4건에 실행한 결과. node 실행이 승인 대기로 막혀 정규식 정적 대입만 함.
- 12-16 12:21~23:59 세션 수. 12-17 세션 46개만 셈.
- 지적 4건이 VMA, VMU, VMO 중 어느 창의 추천에서 나왔는지. meta.json 출처 칸을 보지 않음.
- U120 항목 나눔에서 reloadChk 결과(항목이 문장 단위로 나뉘는지 suggSec 동작 미확인).
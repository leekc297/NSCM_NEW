# VMO 컨설팅 검토 2026-12-02 14:14:08

- 요청 주제: 방금 끝난 VM 작업: 체인 🔎 CheckList 전체기능 재점검 화면 SSP0046 실패(단계 1) · 4분 · 결과 Doc\gen\SSP0046\FULLRUN.md / 작업 목록 🔎 CheckList 전체기능 재점검 끝(done · 실패 1). 이 작업을 돌리며 드러난 VM·VMO·VMW 의 결함, 느린 단계, 사람이 손으로 한 일, 빠진 기능을 결과 파일·로그·events.jsonl 에서 찾아 바로 개발할 개선안으로 올린다.
- 전문가 역할: UI/UX 전문가 · 쓴 스킬 frontend-design

SSP0046 실패 원인은 진입 확인에서 화면이 'Not Found'(404)로 열린 것이고, 결과 파일과 사건 제목의 '원장 없음'은 뒤따른 미검증 분류 줄이 원인을 가린 것임(문구 2건은 VMO 가 14:02~14:08 에 고침). 404 의 원인은 미확인이며 menu.csv ROUTE_PATH 'demand/shipment-request-ssp0046' 과 페이지 폴더 index.ts 는 둘 다 있음. 남은 결함은 같은 방법의 진입 재확인 65.1초, 엔진 점검 76.1초 뒤에야 진입 실패를 아는 순서, 판정 줄과 다음 할 일이 진입 실패를 말하지 않는 것, 작업 목록 끝 표기 'done · 실패 1'이며 5건을 올림.

## 현황 진단
| 영역 | 판단 | 근거 |
|---|---|---|
| CheckList | 위험 | Doc/verify/SSP0046/_timing.csv: engine_selfcheck.py 76.1초 rc 0, screen_sync.py 4.0초, 진입 확인 131.2초 rc 7, 전체 213.0초. 측정은 시작하지 않았고 3.5분이 모두 시작 구간에서 쓰임(실행 로그 50줄) |
| 시험 | 약점 | run_verify.py:288~289 는 Not Found 일 때 고친 것 없이 '1번 더 확인' 함. 실행 로그 35줄 65.9초, 46줄 65.1초, 두 번 다 notFound true. A-13 7항 '같은 방법 재시도 금지'와 어긋남. 회당 1.0분이 걸린 원인은 nscm.ts:368 에서 404 를 찾은 뒤에도 374~376 의 본문 대기(30초)와 383~387 의 주소 재확인(8초)을 하는 것으로 보이며, 시간 분해는 미측정 |
| UI 개발 | 위험 | open_check.json(14:02:29) authorized true, notFound true. Doc/tobefacts/db/menu.csv:181 ROUTE_PATH demand/shipment-request-ssp0046(12-01 20:10 스냅샷), features/demand/src/pages/shipment-request-ssp0046/index.ts 있음(12-02 09:10 수정), viewRegistry.tsx:24, 69~73 이 같은 키로 찾음. 등록은 맞는데 404 가 남. 원인(계정 메뉴 목록, FE 개발 서버 반영)은 미확인 |
| UI/UX | 약점 | Doc/gen/SSP0046/FULLRUN.md 3~5줄 '이번 실행 판정 결과 없음 / 다음: 실행 기록에서 단계 결과 확인', 14줄 '다음 할 일: 1단계 ... Task Log 에서 확인'. 다음 행동 줄이 2개이고 서로 다르며 둘 다 화면 404 를 말하지 않음(workbench.js:339~340, 1345~1347). frontend-design 기준 '오류는 무엇이 잘못됐고 어떻게 고치는지 적음', '한 행동은 한 이름' 미달 |
| UI/UX | 약점 | events.jsonl 14727 job.end status 'done', counts fail 1(화면 1개 전부 실패). orch-afterwork.js:35 가 '끝(done · 실패 1)' 로 영어 상태 코드를 그대로 씀. job-runner.js:323 은 running 이면 결과와 관계없이 done. frontend-design 기준 '일관된 용어, 사용자가 이해하는 이름' 미달 |
| VMO | 강점 | 사건 20261202_140229_R1_SSP0046 을 14:02:30~14:08:52 에 처리함. run_verify.py:294~308(진입 실패 [ERROR] 표식, 404 사유 분리)과 checklist_run.py:450~453(원장 없으면 분류 건너뜀)을 고치고 개선안 2건(20261202140849_INC, 20261202140851_INC)을 올림 |
| VMO | 약점 | 같은 사건 처리에 368초, 105턴, 3.98 USD 가 들었고 끝 상태는 need-user 임(events.jsonl 14735, 14738). 알림(14739)은 원인만 적고 사용자가 할 일(어느 계정 메뉴, 어느 서버를 확인할지)은 적지 않음 |
| 운영 | 위험 | 측정 중인 13:58:56~14:02:29 에 VMO BATCH JOB 반영 게이트 자가진단이 115초 돌고(events.jsonl 14713) 14:00:41 에 vibe_ctx.py 를 반영함. 같은 구간 부하 기록 CPU 최대 66.6%(실행 로그 30줄). 진입 확인 소요에 준 영향은 미측정 |
| 보완 | 강점 | screen_sync.json state latest, 파일 22건 동일, deps added/missing 0. 소스 받기 4.0초로 끝남(실행 로그 7~24줄) |

## 개선 로드맵
| 시점 | 항목 | 이유 | 효과 측정 |
|---|---|---|---|
| 지금 | 진입 확인 Not Found 는 같은 방법 재확인 안 함 | 고친 것 없는 재확인이 65.1초를 더 씀 | _timing.csv '진입 확인' sec, Not Found 실패 1회당 open_check 실행 횟수(지금 2) |
| 지금 | Not Found 진입 실패 때 등록 대조 결과를 사유에 붙임 | 등록이 맞는데 404 인 경우와 등록이 빠진 경우를 사람이 손으로 대조함(이번 확인에 menu.csv, viewRegistry.tsx, 폴더를 따로 열어 봄) | open_check.json 의 route 대조 항목 채움 여부, 사건 처리 턴 수(지금 105) |
| 지금 | CheckList 체인 판정 줄과 다음 할 일을 진입 실패 사유로 채움 | FULLRUN.md 의 다음 행동 2줄이 원인을 말하지 않음 | 측정 전 멈춘 체인의 FULLRUN.md 중 '실행 기록에서 단계 결과 확인' 문구 건수 |
| 지금 | 작업 목록 끝 표기를 화면 결과로 요약 | 전부 실패한 작업이 'done' 으로 보고됨 | afterwork 주제 문장 중 'done' 이면서 실패 수 = 전체 수인 건수 |
| 다음 | 진입 확인을 엔진 점검보다 먼저 실행 | UI/DB MODE 에서 새 화면은 페이지 등록이 자주 바뀌어 진입 실패가 늘 수 있음. 이번에는 76.1초 엔진 점검 뒤 실패함 | 진입 실패 실행의 시작 구간 소요(지금 211.3초 = 76.1 + 4.0 + 131.2) |
| 다음 | 측정 중 VMO 반영 게이트 동시 실행 영향 측정 | 측정 구간과 115초 자가진단이 겹침. 영향은 미측정 | load_samples.csv CPU 와 같은 시각 selfcheck 이벤트 겹침 건수, 겹친 실행과 안 겹친 실행의 진입 확인 sec |
| 나중 | nscm.ts openScreen 에서 404 를 찾으면 본문 대기를 건너뜀 | E2E 전 시험이 같은 함수를 써서 404 화면마다 최대 38초를 기다림(374~387줄). 공용 라이브러리라 영향 범위 확인 뒤 반영 | open.body 시간(tp 기록), 404 화면 openScreen 1회 소요 |

## 이번에 올린 개선안
1. 진입 확인이 Not Found(권한 있음)면 같은 방법으로 다시 확인하지 않음 (20261202141408_VISION) · fix · 대상 tools/Harness/verify/run_verify.py
2. Not Found 진입 실패 때 메뉴 경로와 화면 폴더 대조 결과를 사유와 open_check.json 에 적음 (20261202141409_VISION) · fix · 대상 tools/Harness/verify/run_verify.py
3. CheckList 체인이 측정 전에 멈추면 판정 줄과 다음 할 일에 진입 실패 사유와 결과 파일 링크를 씀 (20261202141409_VISION_2) · fix · 대상 tools/VibeManager/workbench.js, tools/VibeManager/test/t_job_verdict.js
4. 작업 목록 끝 보고를 화면 결과로 요약('done · 실패 1' → '실패 1/1') (20261202141410_VISION) · fix · 대상 tools/VibeManager/orch-afterwork.js, tools/VibeManager/test/t_afterwork_joblabel.js
5. run_verify 시작 구간 순서를 진입 확인 → 엔진 점검으로 바꿈(진입 실패면 엔진 점검 생략) (20261202141410_VISION_2) · core · 대상 tools/Harness/verify/run_verify.py

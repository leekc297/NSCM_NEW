# VMO 컨설팅 검토 2026-12-14 23:06:43

VM 확장은 2026-12-14 20:00~23:01 에 2초 이상 멈춤이 831건, 합계 3,035초이고 최근 8건 중 6건은 멈춘 작업 이름이 기록되지 않음. 끝나지 않은 개선안 505건 중 33건은 10:50 에 이미 반영된 orch-improve.js 고침을 함께 담고 있어 대상 파일이 겹치고 묶음에 1건씩만 들어감. 마지막 CheckList 성공은 2026-12-02 04:20 작업이라 UI/DB MODE 전환 전에 화면 1개 실행이 필요함.

## 현황 진단
| 영역 | 판단 | 근거 |
|---|---|---|
| 운영 | 위험 | .vibe/orch/host_block.jsonl 끝 831건(2026-12-14 20:00~23:01) 합계 3,035,034ms, 최대 44,271ms. 최근 8건(22:59~23:01) 중 6건은 tasks 빈 배열, 나머지 2건은 'VMO 감시 tick' 20ms, 24ms 만 적힘. 8건 모두 profiles 빈 배열 |
| 운영 | 강점 | 60초 이상 멈춤은 2026-12-14 12:30 까지 15~30분 간격으로 240~860초씩 났고 그 뒤 23:01 까지 1건(17:40, 67.7초)임. workbench.js:4703 에 저장 알림을 1초 동안 모아 개선안 목록을 1번만 보내는 2026-12-14 변경이 있음. 두 사실의 인과는 미확인 |
| VMO | 위험 | open_proposals.md 505건 중 33건의 제목에 't_orch_agent.js 실패 원인(조치 중 사건에 담당이 붙음)을 함께 고침'이 있고 33건 모두 대상에 orch-improve.js 가 있음. 이 고침은 20261212192641_INC 가 2026-12-14 10:50 에 반영함(orch-improve.js:218). orch-improve.js 는 묶음에 1건만 들어감(orch-batch.js:831, 852) |
| VMO | 약점 | 동시 수 10으로 골랐으나 events.jsonl selfcheck.solo 가 2026-12-14 08:14~15:25 에만 60건이고 사유는 '같이 할 수 있는 안 없음'. BATCH JOB B20261212_102540 은 417/513, 실행 단계 3,616분째(result.json U3). 24시간 반영 실패는 게이트 시험 21건, 실행 끊김 3건, 반영 안 됨 3건, 검증 3건(U21) |
| VMO | 약점 | 지난 컨설팅 안 5건(20261212192216, 192218, 192221, 192224, 192226 _VISION)이 모두 pending. 멈춤 원인을 줄이는 안도 BATCH JOB 마무리 뒤로 미뤄짐 |
| VMO | 약점 | result.json S13 U17 'VMW 작업 목록 판정 못 함': .vibe/jobs 폴더 17개인데 목록 0건. S13 은 엔진 프로세스에서 돌고(orch-selfcheck.js:781, 799) 엔진은 job-runner 를 초기화하지 않음(vmo-engine.js:83~85). 사용자 지적 감지기 1개가 fail 판정을 내지 못함 |
| UI/UX | 약점 | result.json S7: 미해결 사건 24시간 넘음 65건, 사람 확인 0건. 화면에 나온 10건은 24~37시간째 acting 임. orchestra.js:782, 818 은 acting 을 모두 '조치 중'으로 표시해, 조치 중인 사건과 개선안 반영을 기다리는 사건을 나눌 수 없음 |
| 시험 | 약점 | result.json S2(22:54): 시험 파일 309/310 통과, PASS 9139, FAIL 2. 실패는 t_packs.js 1개로 SCM 팩 약어 미등록이 원인이며 사건 20261213_172713 은 29시간째임. 고침 안 20261213164846_SELF 는 대기 중. 동시 실행에서 흔들린 시험은 t_orch_usercheck.js 5회, t_orch_batch_yield.js 3회(7일) |
| 시험 | 강점 | 시험 310개 파일을 163.9초에 끝냄(result.json S2). 개입 장부 7일 781건 중 맞음 695, 효과 없음 86, 오판 0(S14) |
| CheckList | 위험 | events_20261214_080455.jsonl job.end: 마지막 성공 포함 작업 J20261201_200901(2026-12-02 04:20, done 1, fail 1, warn 1). 마지막 작업 J20261204_163913 은 2026-12-04 16:39 에 cancel 1. 그 뒤 작업 시작 기록 없음 |
| UI 개발 | 위험 | harness.json:15 repairScope DB_ONLY. FE 변경 게이트 탐색(S16 FE)의 마지막 실행은 2026-12-03 15:01 이고 바뀐 화면 0, 측정 0건. 화면 생성부터 CheckList 까지 이어진 최근 실행 기록은 확인하지 못함 |
| 보완 | 약점 | 승인 뒤 기다리는 안 3건(20261201155212_SELF, 20261202092746_INC, 20261203190022_SELF)은 DB MODE 라 FE, BE 파일을 고치지 못함(result.json U3). UI/DB MODE 로 바꾼 뒤 반영 대상임 |
| 파싱 | 약점 | result.json S16 FACTS(2026-12-11 18:34): 해석 못 한 항목 55건, 업무 클래스 못 찾음 120건, 콤보 해석 못 함 61건, 오래된 입력 1건. AS-IS 실측은 화면 열기 실패 39건(2026-12-13 08:02) |
| 분석 | 미확인 | 이번에 분석 산출물 생성 경로의 실행 기록을 읽지 않음 |
| DB 개발 | 미확인 | 이번에 DB 객체 생성, 이관 도구의 실행 기록을 읽지 않음 |
| 운영 | 약점 | result.json S17 24시간: AI 세션 233개, 맥락 5.48억 토큰. 이 중 반영 세션 136개가 1.35억 토큰. orch-usercheck.js 를 크게 읽는 일이 7번이고 경고가 16번 연속임 |

## 개선 로드맵
| 시점 | 항목 | 이유 | 효과 측정 |
|---|---|---|---|
| 지금 | 대기 안 33건에서 이미 반영된 고침과 그 대상 파일을 빼서 병렬 반영을 늘림 | orch-improve.js 가 겹쳐 33건이 한 줄로 섬 | open_proposals.md 에서 제목에 't_orch_agent.js 실패 원인'이 있고 대상에 orch-improve.js 가 있는 안 수(지금 33건), events.jsonl selfcheck.solo 하루 건수 |
| 지금 | VMO 화면이 5초마다 하는 BATCH JOB 계산의 파일 읽기를 줄이고, 화면 전송 작업 이름을 멈춤 기록에 남김 | VMA, VMU 입력과 Claude Code 창이 같은 스레드를 써서 같이 멈춤 | host_block.jsonl 3시간 합계 초(지금 3,035초), tasks 빈 배열 비율 |
| 지금 | 지난 컨설팅 안 4건(20261212192216, 192218, 192221, 192224 _VISION)을 VMO 창에서 직접 승인 | 사람이 승인한 안은 BATCH JOB 순서 앞에 섬(orch-batch.js:43 approvedWait). 지금은 마무리 뒤로 미뤄져 있음. 승인은 사용자가 함 | 4건의 status 와 반영 시각, 반영 전후 host_block.jsonl 3시간 합계 초 |
| 지금 | CheckList 화면 1개 실행 | 2026-12-04 16:39 뒤 작업 기록이 없어 그동안 바뀐 하네스와 E2E 경로가 화면 실행으로 확인되지 않음. 실행은 사용자가 함 | job.end 의 counts 에 done 1 이고 fail, cancel 이 없는지, 실패하면 그 단계 이름 |
| 다음 | UI/DB MODE 로 바꾼 직후 화면 1개로 생성, 게이트, 시험, CheckList 를 끝까지 실행 | DB MODE 기간에 FE 변경 게이트 측정이 0건이라 전환 첫 주에 결함이 몰리는지 알 수 없음 | chain.end 의 ok 값, 단계별 실패 건수, S16 FE 의 측정 화면 수(지금 0) |
| 다음 | DB MODE 때문에 기다리는 승인 안 3건 반영 | 작업 모드가 바뀌면 막는 조건이 없어짐 | result.json U3 'approvedQueue' 건수(지금 3건) |
| 다음 | BATCH JOB 앞자리 조건을 한 기준으로 정리 | orch-batch.js:43 urgent 는 조건 7개를 이어 붙인 식이고, 2026-12-14 하루에 조건을 더하는 안이 5건 반영됨. 급한 안 종류가 생길 때마다 조건이 늘어남 | urgent 조건 수(지금 7개), 조건을 더하는 안의 주간 반영 건수 |
| 나중 | VMO 화면 자료 계산을 엔진 프로세스로 이전 | 파일 읽기를 줄인 뒤에도 남는 멈춤의 작업 이름을 보고 범위를 정함 | host_block.jsonl 의 작업 이름별 멈춤 합계 초 |

## 이번에 올린 개선안
1. 대기 안에 함께 담긴 고침이 이미 소스에 있으면 그 부분과 대상 파일을 빼서 같은 파일 겹침을 없앰 (20261214230644_VISION) · fix · 대상 tools/VibeManager/orch-cofix.js, tools/VibeManager/orch-batch.js, tools/VibeManager/test/t_orch_cofix.js
2. 반영 실패 진단이 다른 안에서 고치는 공통 실패를 새 안에 함께 담지 않고, 그 안이 반영된 뒤 다시 시도하게 함 (20261214230645_VISION) · fix · 대상 tools/VibeManager/orch-selfcheck.js, tools/VibeManager/test/t_repair_blocker.js
3. BATCH JOB 카드 계산이 개선안 파일을 안마다 다시 읽지 않게 하고, 바뀌지 않은 개선안 파일은 읽은 값을 씀 (20261214230646_VISION) · fix · 대상 tools/VibeManager/orch-batch.js, tools/VibeManager/orch-selfcheck.js, tools/VibeManager/test/t_batch_view_reads.js
4. VMO 화면 전송 작업 5종의 이름을 확장 멈춤 기록에 남김 (20261214230647_VISION) · fix · 대상 tools/VibeManager/workbench.js, tools/VibeManager/test/t_host_lag_post.js
5. VMW 작업 목록 감지기(U17)가 엔진 프로세스에서도 목록을 읽어 판정하게 함 (20261214230648_VISION) · fix · 대상 tools/VibeManager/job-runner.js, tools/VibeManager/orch-usercheck.js, tools/VibeManager/test/t_joblist_engine.js
6. VMO 사건 목록에서 '조치 중'과 '개선안 반영 대기'를 나눠 표시하고 기다리는 개선안으로 바로 이동 (20261214230649_VISION) · fix · 대상 tools/VibeManager/workbench.js, tools/VibeManager/orchestra.js, tools/VibeManager/test/t_inc_wait_label.js

## BATCH JOB 연결
- 요청 BQ20261214_230649: 이번에 올린 개선안 6건. 지금 BATCH JOB 이 끝난 뒤 시작

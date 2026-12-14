# VMO 컨설팅 검토 2026-12-12 19:22:15

확장 호스트 멈춤의 주된 작업 2개를 CPU 프로파일에서 찾음. 변경 파일 61,196개를 도는 gitDirty 와 BATCH JOB 묶음 계산의 harness.json 반복 읽기임. CheckList 작업은 2026-12-02 04:20 이후 성공이 0건인데 그 뒤 tools/Harness, tools/E2E 대상 개선안 213건이 반영되어 UI MODE 전환 전 화면 1개 실행이 필요함.

## 현황 진단
| 영역 | 판단 | 근거 |
|---|---|---|
| 운영 | 위험 | events.jsonl host.block: 2026-12-12 17:05 창 로드(pid 29720) 뒤 60초 이상 멈춤 10건(최대 103,993ms). 19:13:56~19:15:52 의 116초 중 7건 합계 109.9초가 멈춤. 17:05~19:16 의 2초 이상 멈춤은 host_block.jsonl 817건 |
| VMO | 위험 | Temp/exthost-e874b9.cpuprofile(2026-12-12 17:41, 5.2초): approveHeld → changedSince → gitDirty 아래 표본 2,573개, orch-batch.js waves → group → noPar, isCore → cfg → readJson 아래 표본 2,312개. 표본 10개 이상 함수 합계 7,443개 기준 35%와 31%. exthost-797015, exthost-ab15ac 에도 gitDirty 와 cfg 읽기가 나옴 |
| VMO | 약점 | 2026-12-12 이름으로 만든 개선안 파일 114개, 그중 pending 92개. 같은 날 반영 97건. 끝나지 않은 안 517건(open_proposals.md 19:15:58) 중 orch-usercheck.js 대상 72건, orch-batch.js 42건, orch-selfcheck.js 39건. 같은 파일 안은 병렬 묶음에서 빠짐(orch-batch.js:630) |
| VMO | 강점 | 자가진단 S2 시험 304개 파일 중 303개 통과, 125.8초(selfcheck/result.json). 자가진단은 엔진 프로세스로 옮겨져 엔진 쪽 최근 멈춤 5건은 2.0~13.0초임(host_block_engine.jsonl) |
| CheckList | 위험 | events.jsonl job.end: 마지막 성공 J20261201_200901(2026-12-02 04:20, done 1, fail 1, warn 1). 그 뒤 4건은 fail 1, paused, interrupted, cancel 1. 2026-12-02 17:26 이후 반영 993건, 그중 tools/Harness, tools/E2E 대상 213건 |
| 시험 | 약점 | selfcheck/result.json S6: 창 로드 뒤 화면 확인만 남음 1,093건, 실측 미실행 82건, 7일 넘은 항목 1,271건. 코드 시험은 돌지만 실제 화면 실행으로 닫힌 항목은 늘지 않음 |
| CheckList | 약점 | S16 125건(selfcheck/result.json). 예: 미검증 묶음 X-ROW ERROR 278행/25화면, D1 ERROR 228행/10화면, 다른 그리드 측정 흔적 22행/4화면 |
| UI 개발 | 위험 | harness.json:15 repairScope DB_ONLY. 12-04 16:39 뒤 job.end 기록이 없어 화면 생성 경로의 최근 실행 상태는 미확인 |
| 보완 | 약점 | batch_slow.md: 20261204090536_SELF 1건이 34분 37초로 보류되면서 앞 차례로 걸린 12건이 같이 보류됨(2026-12-11 15:12:59~15:13:11) |
| UI/UX | 약점 | host_block.jsonl 최근 멈춤 12건 중 9건은 tasks 가 빈 배열이고 나머지 3건은 18ms 이하 'VMO 감시 tick' 만 적힘. profiles 칸에 파일 경로가 있는 줄이 342건인데 그 안의 함수 이름은 화면과 기록에 나오지 않음(host-lag.js:52) |
| 운영 | 위험 | snap/prop_20261210203209_INC/before.json(2026-12-12 13:44) 의 git 변경 파일 61,196개(.vibe 4,386개, tools 9,765개, 이름에 .bak 이 든 파일 11,344개). 이 기록 파일 1개가 4,816,973바이트임 |
| 파싱 | 미확인 | 12-04 뒤 작업 기록이 없어 AS-IS 사실 도구의 최근 실행 결과는 이번에 확인하지 않음 |

## 개선 로드맵
| 시점 | 항목 | 이유 | 효과 측정 |
|---|---|---|---|
| 지금 | 확장 메인 스레드에서 gitDirty, 경로 계산, 묶음 계산의 반복 작업 제거 | VMA, VMU 입력과 Claude Code 창이 같은 스레드를 써서 같이 멈춤 | events.jsonl host.block 중 blockMs 60000 이상 건수(17:05~19:16 에 10건), 10분 구간의 멈춤 합계 초 |
| 지금 | 멈춤 기록에 프로파일 상위 함수 이름을 남김 | 프로파일이 저장돼도 사람이 열어야 원인을 앎 | host_block.jsonl 에서 profiles 가 있는 줄 중 top 칸이 채워진 비율(지금 342건 중 0건) |
| 지금 | CheckList 1화면 실행으로 반영분 213건의 경로 확인 | 마지막 성공 뒤 10일 동안 하네스와 E2E 가 바뀌었고 화면 실행 확인이 없음 | job.end status done 이고 counts 에 fail, cancel 이 없는 작업 건수, 실패 단계 이름. 실행은 사용자가 함 |
| 다음 | UI/DB MODE 전환 전 화면 1개로 생성 → 게이트 → 시험 → CheckList 를 끝까지 실행 | DB MODE 기간에는 화면 생성 경로가 돌지 않아 전환 첫 주에 결함이 몰림 | chain.end 의 ok 값, 단계별 실패 건수, _timing.csv 의 단계별 초 |
| 다음 | 같은 파일을 고치는 작은 안을 1회 반영으로 묶는 방식 검토 | orch-usercheck.js 대상 72건은 겹침 때문에 1건씩 돌며 안마다 AI 호출과 게이트가 붙음 | 하루 생성 건수와 반영 건수(12-12 생성 114, 반영 97), 안 1건당 AI 호출 수와 게이트 수 |
| 다음 | 앞 차례 1건이 보류될 때 뒤 안의 실제 의존 여부 다시 판정 | 1건 보류로 12건이 같이 보류됨 | batch_slow.md 의 '앞 차례 보류' 건수(지금 12건) |
| 다음 | git 변경 파일 수 줄이기(커밋 주기, 이름에 .bak 이 든 파일 처리) | 변경 파일 수가 반영 전후 비교 시간과 before.json 크기를 정함 | before.json 의 git 항목 수(지금 61,196개)와 파일 크기(지금 4.8MB) |
| 나중 | 감시 tick, BATCH JOB 판단을 엔진 프로세스로 이전 | CONCEPT.md:26 에 남은 단계로 적혀 있음. 반복 읽기를 줄인 뒤 남는 멈춤을 보고 범위를 정함 | 확장 쪽 host_block.jsonl 에서 top 함수가 orch-batch.js, orch-watch.js 인 건수 |

## 이번에 올린 개선안
1. 반영 전후 변경 파일 비교(gitDirty)를 비동기로 바꾸고 파일마다 경로를 다시 계산하지 않음 (20261212192216_VISION) · fix · 대상 tools/VibeManager/orch-agent.js, tools/VibeManager/orch-improve.js, tools/VibeManager/test/t_git_dirty.js
2. paths() 가 기억한 값을 돌려줄 때마다 모델 목록을 다시 정렬하는 결함 수정 (20261212192218_VISION) · fix · 대상 tools/VibeManager/extension.js, tools/VibeManager/test/t_paths_memo.js
3. BATCH JOB 묶음 계산 한 번에 harness.json 을 1번만 읽고 안별 대상 목록을 다시 쓰게 함 (20261212192221_VISION) · fix · 대상 tools/VibeManager/orch-batch.js, tools/VibeManager/test/t_batch_cfg_once.js
4. 확장 멈춤 기록에 CPU 프로파일 상위 함수 5개를 자동으로 남김 (20261212192224_VISION) · fix · 대상 tools/VibeManager/host-lag.js, tools/VibeManager/host-lag-prof.js, tools/VibeManager/test/t_host_lag_prof.js
5. 자가진단에 마지막 CheckList 성공 뒤 쌓인 하네스, E2E 반영 건수와 다음 행동 표시 (20261212192226_VISION) · fix · 대상 tools/VibeManager/orch-selfcheck.js, tools/VibeManager/test/t_self_realrun.js

## BATCH JOB 연결
- 요청 BQ20261212_192227: 이번에 올린 개선안 5건. 지금 BATCH JOB 이 끝난 뒤 시작

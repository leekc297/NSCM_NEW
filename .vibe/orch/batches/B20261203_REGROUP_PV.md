# 요청 BATCH JOB B20261203_REGROUP_PV

- 범위 확정 2026-12-04 12:33:41 · 항목 40개 · 시작 2026-12-04 12:33:41
- 진행 45/45 · 단계 run · 기록 시각 2026-12-04 19:36:00
- 플랜: 반영 확인된 2건(185736 = vm-project-switch.js:97 notifyWindows 가 jobs.projectChanged 호출, 172707 = 남은 직접 키 extension.js:39,44 claudeVer 는 프로젝트 무관 CLI 캐시)을 먼저 닫고, 사건 기록 emit(at, ms)과 중복 실행 막기(runChain, jobs.dupBlocked)처럼 다른 안이 기대는 바탕을 앞에 둠. job-runner 의 화면 규칙, waitAt, 입장 조건(admitWhy)을 setPar, 대기 표시보다 먼저 하고, chain.unv 형식(REVIEW_3 → 112955_2 → 112956 → 043221_VISION_2)과 run_verify 진입 실패 구분(140851 → 141410 → 042419 → 141409 → 043221_VISION_2 runVerdict)을 순서대로 이음. 프로젝트 도입 6건(111246, 133231, 133233, 190358, 
- 요청: VM 멀티 프로젝트 VM 전환 연결(workbench, extension)과 선행
- 범위: 요청에 적힌 안 39건 중 39건

| 순서 | 개선안 | 제목 | 상태 |
|---|---|---|---|
| 1 | 20261202185736_SELF | 프로젝트 전환 때 VMW 창에 'project' 메시지 보내기 연결 | 반영 |
| 2 | 20261202172707_SELF | 창 상태 키 호출부를 vm-state-key.js key() 로 연결 | 반영 |
| 3 | 20261201065648_REVIEW_3 | 사건 기록의 시각(at)을 데이터가 덮어써 chain.unv 5줄의 at 이 기록 시각과 다른 값, 다른 형식으로 남는 결함 | 반영 |
| 4 | 20261202100408_REVIEW | 측정 추가: 체인, 프롬프트 Claude 끝 기록에 결과 줄 여부, 마지막 줄 종류, 턴 수, 시간 초과를 남김 | 반영 |
| 5 | 20261201090238_SELF_2 | 사용자 지시 R319 같은 문제: tools/VibeManager/jobs.js:594 작업 재개와 다시 실행 단추를 눌러도 즉시 잠기지 않음. 시작하지 못한 결 | 반영 |
| 6 | 20261201090236_SELF_2 | 사용자 지시 R319 같은 문제: tools/VibeManager/workbench.js:1269 Workbench 체인 실행(업무 메뉴 3670행, flow 메 | 반영 |
| 7 | 20261201090236_SELF | 사용자 지시 R319 같은 문제: tools/VibeManager/workbench.js:3285 VMW 작업재개가 같은 업무의 다른 작업에서 실행 중인 화면을  | 반영 |
| 8 | 20261201090237_SELF | 사용자 지시 R319 같은 문제: tools/VibeManager/workbench.js:1634 단일 작업 실행(Status 단계 3463행, 업무 메뉴 366 | 반영 |
| 9 | 20261203055421_SELF | package.json keywords 'LGES', 설정 설명의 종전 기본 폴더 'C:\Projects\NSCM' 문구 | 반영 |
| 10 | 20261201185119_SELF | jobs.js 의 화면 범위 규칙 중복 필터 삭제, job-runner.js screenRules 를 공용 읽기로 바꿈 | 반영 |
| 11 | 20261201195806_SELF | 메뉴 대조에 ui_design_split.csv meta_id 적용 | 반영 |
| 12 | 20261201191832_SELF_2 | jobs.js 화면 카드, 진행률, 끝 알림 건수에서 s.out 화면을 뺌 | 반영 |
| 13 | 20261201212257_SELF | R311 나머지: job-runner.js 에서 입장 대기(admit), 다른 곳에서 실행 중(busy) 시작 시각 waitAt 을 남김 | 반영 |
| 14 | 20261202174938_SELF | 사용자 지시 R346 같은 문제: tools/VibeManager/job-runner.js:284 작업 목록의 동시 화면 입장을 여유 메모리 3072MB 이상인지 | 반영 |
| 15 | 20261201104233_SELF | 사용자 지시 R320 같은 문제: tools/VibeManager/job-runner.js:99 VMW 작업의 순차·동시와 최대 화면 수를 만들 때 값으로 끝까지 | 반영 |
| 16 | 20261201104235_SELF | 사용자 지시 R320 같은 문제: tools/VibeManager/jobs.js:581 동시·순차 단추와 최대 화면 수를 바꿔도 안내 글만 다시 그림. 실행 중  | 반영 |
| 17 | 20261202022014_SELF | VMW 에서 입장 대기(admit, busy) 중인 화면도 Workbench 상단에 대기 사유 표시 | 반영 |
| 18 | 20261201212329_SELF | U34 생산자: jobs.js paintRunBar 가 줄에 그린 작업 ID(barIds)를 uiStat job 보고에 실음 | 반영 |
| 19 | 20261201112955_SELF_2 | 사용자 지시 R325 같은 문제: tools/VibeManager/workbench.js:1351 회차 단계 이름(1351), 회차 판단 줄(1353), chai | 반영 |
| 20 | 20261201112956_SELF | 사용자 지시 R325 같은 문제: tools/VibeManager/jobs.js:470 VMW 카드가 미검증 합계와 처리 대상만 보임. 담당 결정, 집계 행과 증 | 반영 |
| 21 | 20261201112959_SELF | 사용자 지시 R328 같은 문제: tools/VibeManager/vq-route.js:10 프롬프트 전체 글에 정규식을 바로 검. verify_query.py  | 반려 |
| 22 | 20261201112953_SELF | 사용자 지시 R323 같은 문제: tools/VibeManager/vq-route.js:20 결과 회신 프롬프트에도 요약 5줄과 링크만 적으라고 지시함. 원인,  | 반영 |
| 23 | 20261201113000_SELF_2 | 사용자 지시 R328 같은 문제: tools/VibeManager/workbench.js:2523 LITE 예측이 화면 접두만 떼고 글 전체 길이와 낱말로 정함. | 반영 |
| 24 | 20261202140851_INC | run_verify 종료 코드 7 이 진입 실패와 판정 단계 실패를 함께 씀 | 반영 |
| 25 | 20261202141410_VISION_2 | 컨설팅: run_verify 시작 구간 순서를 진입 확인 → 엔진 점검으로 바꿈(진입 실패면 엔진 점검 생략) | 반영 |
| 26 | 20261203042419_SELF | 진입 확인 화면 없음일 때 디스크 화면 폴더와 실행 중 Vite 화면 목록 대조, 빠졌으면 'Vite 재시작 필요' 원인 표시 | 반영 |
| 27 | 20261202141409_VISION_2 | 컨설팅: CheckList 체인이 측정 전에 멈추면 판정 줄과 다음 할 일에 진입 실패 사유와 결과 파일 링크를 씀 | 반영 |
| 28 | 20261202043221_VISION_2 | 컨설팅: CheckList 카드의 미검증 건수를 해소 원장에서 읽고, 보완 뒤 문서가 갱신되지 않은 화면과 소스 받기 실패를 판정 줄에 표시 | 반영 |
| 29 | 20261202043221_VISION | 컨설팅: FULLRUN.md, 작업 보고, 카드의 실패 단계 번호를 화면에 보이는 번호로 통일 | 반영 |
| 30 | 20261202043220_VISION | 컨설팅: 실패로 끝난 체인을 실패한 단계부터 이어서 실행하는 버튼과 요청(resume) 추가 | 반영 |
| 31 | 20261201160653_VISION_2 | 새 화면 체인 3개의 자동 보완 뒤와, 4개 체인의 CheckList 재판정 뒤에 화면 최종 게이트 추가(UI/DB MODE 만) | 반영 |
| 32 | 20261202073120_SELF | row_run 이 시험별 완료 여부와 검사기 지문을 row_run_runs.jsonl 에 남김 | 반영 |
| 33 | 20261202100407_REVIEW | 퇴행 확인에서 판정 행이 미검증으로 바뀌어도 체인이 정상으로 끝남: 바뀐 행을 해소 원장 열린 행으로 올리고 작업 카드 사유에 행 수를 적음 | 반영 |
| 34 | 20261202091417_SELF | U8 누락 기록에 누락 종류(잘려서 안 보냄, 보냈는데 시각이 다름)를 남겨 진단이 한쪽 유형만 고치지 않게 함 | 반영 |
| 35 | 20261202111246_SELF | 사용자 지시 R334 같은 문제: tools/VibeManager/workbench.js:3865 프로젝트 설정 없이 NSCM 값을 직접 씀. 3865 화면 소스 | 반영 |
| 36 | 20261202133231_SELF | 사용자 지시 R341 같은 문제: tools/VibeManager/workbench.js:3866 Source Upload(UI)가 프로젝트 Git 원격과 계정을 | 반영 |
| 37 | 20261202133233_SELF | 사용자 지시 R341 같은 문제: tools/VibeManager/workbench.js:3948 Source Backup이 quick.json credUser가 | 반영 |
| 38 | 20261202190358_SELF | extension.js 에 전환 모듈 연결 | 반영 |
| 39 | 20261202191228_SELF | 창 사용 중 projectRoot 설정 변경이 활성화 때 넣은 VIBE_PROJECT 에 가려짐 | 반영 |
| 40 | 20261202174943_SELF | 사용자 지시 R350 같은 문제: tools/VibeManager/extension.js:161 runs.log(212,732B)와 같은 파일 758줄 orch/ | 반영 |
| 41 | 20261204150426_SELF | VMW 에서 입장 대기(admit, busy) 중인 화면도 Workbench 상단에 대기 사유 표시(확인 명령 축소) | 반영 |
| 42 | 20261204152707_SELF | R350 나눈 첫 조각: .vibe/runs.log 를 날짜별 runs_<yyyymmdd>.log 로 나눠 쓰고 읽는 곳 3곳을 최근 파일 이어 읽기로 바꾸고 보 | 반영 |
| 43 | 20261204164535_SELF | 컨설팅: run_verify 시작 구간 순서를 진입 확인 → 엔진 점검으로 바꿈(진입 실패면 엔진 점검 생략) + 차단 시험 t_gate_why.js 호출 대상을 | 반영 |
| 44 | 20261204174237_SELF | 실패로 끝난 체인을 실패한 단계부터 이어서 실행하는 버튼과 요청(resume) 추가(검증 명령을 새 시험 1개로 줄임) | 반영 |
| 45 | 20261204190219_SELF | VMW 에서 입장 대기(admit, busy) 중인 화면도 Workbench 상단에 대기 사유 표시(기존 대기 복귀 문장 유지, clearWait 에서 표시 갱신 | 반영 |

추가 항목(마무리 뒤 일괄) 65개: 20261204105010_SELF, 20261204105009_SELF, 20261204105008_SELF, 20261204105007_SELF, 20261204105006_SELF, 20261204101618_SELF, 20261204095423_SELF, 20261204095115_SELF, 20261204092412_SELF, 20261204091332_SELF, 20261204091010_INC, 20261204090824_INC, 20261204090534_SELF, 20261204085857_INC, 20261204085337_INC, 20261204075340_INC, 20261204071809_SELF, 20261204044616_SELF, 20261204044432_VISION_2, 20261204042623_SELF_2, 20261204035314_SELF, 20261204035043_VISION, 20261204034730_SELF, 20261204030917_SELF, 20261204030538_SELF, 20261204025619_INC, 20261204001506_SELF, 20261203230157_SELF, 20261203230155_SELF, 20261203224106_SELF, 20261203224105_SELF, 20261203215442_SELF, 20261203214758_SELF, 20261203201719_SELF, 20261203201717_SELF, 20261203201715_SELF, 20261203201152_SELF, 20261203201151_SELF, 20261203200056_SELF, 20261203200053_SELF, 20261203194149_SELF, 20261203194147_SELF, 20261203192545_SELF, 20261203192510_SELF, 20261203183818_SELF, 20261202163134_SELF, 20261204124405_SELF, 20261204130234_SELF, 20261204134509_SELF, 20261204140253_SELF, 20261204140252_SELF, 20261204141319_SELF, 20261204153630_SELF, 20261204160557_SELF, 20261204161208_SELF, 20261204171621_SELF, 20261204175823_SELF, 20261204181243_SELF, 20261204185543_SELF, 20261204192319_INC, 20261204191841_INC, 20261204193557_SELF, 20261204193045_REVIEW, 20261204193039_REVIEW, 20261204192811_INC

마무리 2026-12-04 19:36:00 · 끝 45/45건 · 플랜이 적은 범위 밖: orch-state.js:46 chain.unv 스냅샷이 round, go, total, actionable, human, at 만 복사함. 112955_SELF_2 가 더하는 decide, aggregate, added 가 VMO 카드까지 가지 않음. 대상 orch-state.js(REVIEW_3 와 같은 줄), 20261201112957_SELF(orchestra.js)와 일부만 같아 dupOf 아님 / job-runner.js unvOf(237, 492행)와 orch-evkind.js STEP_TAIL 정규식은 112955_SELF_2 before_after 에 있으나 112955_SELF_2, 112956_SELF targets 밖. 같이 맞추지 않으면 VMW 카드 미검증 줄이 비게 됨 / 111246_SELF, 133231_SELF 는 harness.json 프로젝트 설정(project.feRepoUrl, git.upload.url, credUser)에 NSCM 현재 값(eunjoo-hwang/nscm-fe.git, gyucheollee297)을 넣어야 동작이 유지되나 harness.json 은 targets 밖이고 설정 파일이라 승인 대상 / 2026-12-04 13:58:58 사용자 지시 2026-12-04 BATCH JOB 점검 반영: 20261203055421_SELF(NSCM 고정 문구 제거, 프로젝트 도입)를 보완 묶음에서 이 묶음으로 옮김. 20261204121619_SELF, 20261204025620_INC 는 이미 통과한 GATE 라 superseded

# VMO 컨설팅 검토 2026-12-02 04:32:19

- 요청 주제: 방금 끝난 VM 작업: 체인 🔎 CheckList 전체기능 재점검 화면 SSP0014 성공 · 123분 · 결과 Doc\gen\SSP0014\FULLRUN.md / 체인 🔎 CheckList 전체기능 재점검 화면 SCP0028 성공 · 166분 · 결과 Doc\gen\SCP0028\FULLRUN.md / 체인 🔎 CheckList 전체기능 재점검 화면 SSP0005 실패(단계 15) · 492분 · 결과 Doc\gen\SSP0005\FULLRUN.md / 작업 목록 🔎 CheckList 전체기능 재점검 끝(done · 실패 1). 이 작업을 돌리며 드러난 VM·VMO·VMW 의 결함, 느린 단계, 사람이 손으로 한 일, 빠진 기능을 결과 파일·로그·events.jsonl 에서 찾아 바로 개발할 개선안으로 올린다.
- 전문가 역할: UI/UX 전문가 · 쓴 스킬 frontend-design

SSP0005 실패(492분)의 원인은 DB MODE 가이드 행 2건을 연 게이트와 조회 0행 대기이며 둘 다 12-02 에 고쳐졌으나, 실패 단계부터 이어서 실행하는 길이 없어 8, 9단계가 사용자 몫으로 남았고 CheckList v8 은 보완 전 1판임. 그 밖에 동시 git fetch 로 SSP0005, SSP0014 가 소스 받기에 실패한 채 측정했고, 퇴행 확인이 권장안 적용 행 5건을 스스로 미검증으로 되돌렸으며, 시험 시간 초과 연쇄를 감시가 올리지 않음. 판정 2건, 재개 1건, 감시 1건, 표시 2건을 올리며 시험과 실화면 확인은 미실행임.

## 현황 진단
| 영역 | 판단 | 근거 |
|---|---|---|
| CheckList | 위험 | Doc/verify/SSP0014/regress_rows.json 5행(V-62f2170d, V-3bb51520, T-d1bd8978, T-bab6f023, T-f5883fbb)은 ai_recommend.csv 에 12-01 22:02:42 applied 로 있는 행과 같음. judge.py:939~945 가 실행마다 권장안을 되돌리고(로그 REC_RESET 2) row_run.py:199 fold, 383 regress 는 다시 적용하지 않음. 해소 게이트는 열린 행 0 으로 통과했고 CheckList v12 에는 ERROR 6 이 적힘 |
| CheckList | 위험 | SSP0005 체인은 04:20:49 게이트 실패로 8. 퇴행 확인, 9. 문서 갱신이 안 돎. 해소 원장은 1회차에 148행을 닫았으나 산출물 v8 은 01:01 문서 1판(미검증 152행)임. 사건 20261202_042049_R1_SSP0005 의 next_for_user 가 두 명령을 사용자에게 넘김 |
| UI 개발 | 위험 | SSP0005.log:22~29, SSP0014.log:26~29 'cannot lock ref refs/remotes/common/main'. 3화면이 20:09 같이 시작함. common_sync.py:452~453 은 fetch 실패 1회로 끝남. Doc/verify/SSP0014/screen_sync.json state error, rc 2. SUMMARY.md 와 카드에는 표시 없음 |
| 시험 | 위험 | SSP0005.log:1942~2214 [차례] 시간 초과 14건, 시험 상한 합 7,020초(117분). run_timing.json seq_min 149.4, e2e 202.6분, 전체 249.2분. 같은 화면 11-20 기록은 e2e 143.7분. 원인은 T791(같은 조회 120.9초 → 4.9초, 12-02)로 1회차 보완이 01:01 에 시작될 때까지 사람도 감시도 올리지 않음 |
| VMO | 약점 | 이 작업 중 사건은 R4 2건(SCP0028), R6 2건, R1 1건과 R12 임. 시간 초과 사건 없음. R3 은 단계가 끝날 때만, 같은 단계와 화면 표본 3개 이상일 때 판정함(orch-watch.js:183~191). step_stats.json 의 S8.checklistRun:--no-docs/SSP0005 표본은 1개 |
| UI/UX | 약점 | FULLRUN.md 제목과 다음 할 일은 '15단계', 표는 11행, 단계 이름은 '7. 미검증 해소 게이트', 로그는 [11/11]. 표는 pos(i), 제목은 fail.no 를 씀(workbench.js:1340, 1341, 1344). orch-afterwork.js:37 도 failNo 를 그대로 써 '실패(단계 15)' 로 보고함. frontend-design 기준 '번호는 실제 순서일 때만' 미달 |
| UI/UX | 약점 | job.json 3화면 모두 unv null. job-runner.js:487 unvOf 는 '미검증 N건 · 처리 대상 N건' 글자를 찾는데 로그는 '↻ 반복 2회차 없음(반복 끝): continue = 0' 임. workbench.js:1395 는 JSON 의 after 를 읽고 quick.json:318~327 은 unverified_worklist.json(open, total, closed)을 씀. VMO 카드용 chain.unv 사건(1397)도 같은 조건임 |
| 보완 | 강점 | SSP0005 1회차에서 처리 대상 148행이 닫히고 T791~T823 이 _checker_defects.md 에 기록됨. 검사기 게이트 2회 통과. SCP0028 은 58행 닫힘, 퇴행 0행 |
| 보완 | 약점 | SSP0005 4단계 11,228초, 재측정 8회(_unverified_work.md 라운드 2). 같은 절에 저장 시험이 일자 칸 182개를 하나씩 저장한 사고(T819)와 e2e_results.json 763건이 156건으로 준 사고(T821)가 있고 둘 다 복구와 결함 기록이 끝남 |
| 운영 | 약점 | '[WARN] AI ... 호출 0건' 이 화면마다 3~4줄씩 나옴. 대상 0건인 정상 실행(예: 사용자의견 0건, 설명 문장 작성 대상 0)에도 WARN 임(run_verify.py:190~191) |
| 운영 | 강점 | SCP0028 5,798초, SSP0014 3,921초에 측정 단계가 끝나고 두 체인은 문서 갱신까지 자동으로 끝남(FULLRUN.md) |
| 파싱 | 강점 | SSP0005 facts 단계 0.3분, static 0.7분(run_timing.json 20:09:04) |

## 개선 로드맵
| 시점 | 항목 | 이유 | 효과 측정 |
|---|---|---|---|
| 지금 | 권장안 적용 행이 퇴행으로 나오지 않게 함 | 결정이 남은 화면마다 문서에 미검증이 되살아남. SSP0005 에는 결정 행 11건이 대기함 | regress_rows.json 중 ai_recommend.csv applied 행 건수(지금 5), CheckList 문서 ERROR 건수(지금 6) |
| 지금 | 공통 소스 받기 동시 실행 보호 | 3화면 중 2화면이 받기에 실패하고 옛 소스로 측정함 | screen_sync.json state error 건수(지금 2/3) |
| 지금 | 실패 단계부터 이어서 실행 | 492분 뒤 남은 2단계를 위해 화면 전체를 다시 돌리거나 명령을 손으로 실행해야 함 | 실패로 끝난 체인 중 이어서 실행으로 끝난 건수, 이어서 실행의 소요 초 |
| 지금 | 시간 초과 연쇄 알림 | 같은 원인으로 14시험이 상한까지 기다렸고 감시가 모름 | 첫 시간 초과부터 알림까지의 분, 알림 뒤 중지 여부 |
| 다음 | AI 호출 0건 WARN 을 대상 0건과 호출 누락으로 나눔 | 화면마다 3~4줄이 정상인데 WARN 이라 다른 경고와 섞임 | 정상 실행의 WARN 줄 수(지금 화면당 3~4) |
| 다음 | UI/DB MODE 전환 전 화면 소스 받기 실패 시 동작 결정 | DB MODE 는 로컬 소스로 계속 측정함. UI/DB MODE 에서 같은 규칙을 쓸지 미결정 | 결정 목록 등록 여부, 전환 뒤 screen_sync.json error 건수 |
| 다음 | SSP0005 퇴행 확인과 문서 갱신 마무리 | 04:27 고친 게이트로 단독 재실행만 통과했고 체인 8, 9단계는 미실행 | CheckList v9 생성 여부, 퇴행 행 수 |
| 나중 | 행만 다시 재는 실행의 저장 시험 범위 자동 확인 | T819 처럼 동적 칸이 하나씩 저장되는 사고의 재발 여부를 실행 전에 보는 단계가 없음(확인한 근거는 기록뿐) | 저장 시험 1회 실행의 저장 칸 수, 원복 뒤 DB 차이 행 수 |

## 이번에 올린 개선안
1. 퇴행 확인과 행 단위 재측정 뒤에 권장안 적용 행을 다시 적용해 스스로 만든 미검증이 문서에 남지 않게 함 (20261202043219_VISION) · fix · 대상 tools/Harness/verify/decide_apply.py, tools/Harness/verify/row_run.py, tools/Harness/verify/test_decide_reapply.py, Doc/verify/_checker_defects.md
2. 공통 소스 받기(git fetch) 동시 실행 실패를 한 번에 하나씩 받게 하고, 잠금 충돌이면 다시 받음 (20261202043219_VISION_2) · fix · 대상 tools/CommonSync/common_sync.py, tools/CommonSync/test_fetch_lock.py
3. 실패로 끝난 체인을 실패한 단계부터 이어서 실행하는 버튼과 요청(resume) 추가 (20261202043220_VISION) · core · 대상 tools/VibeManager/workbench.js, tools/VibeManager/job-runner.js, tools/VibeManager/jobs.js, tools/VibeManager/test/t_resume_failed.js
4. 시험 시간 초과 연쇄를 실행 중에 알림(R17): 같은 위치에서 서로 다른 시험 3개 이상 시간 초과 (20261202043220_VISION_2) · fix · 대상 tools/VibeManager/orch-watch.js, tools/VibeManager/test/t_orch_timeout_burst.js
5. FULLRUN.md, 작업 보고, 카드의 실패 단계 번호를 화면에 보이는 번호로 통일 (20261202043221_VISION) · fix · 대상 tools/VibeManager/workbench.js, tools/VibeManager/orch-afterwork.js, tools/VibeManager/test/t_fail_step_no.js
6. CheckList 카드의 미검증 건수를 해소 원장에서 읽고, 보완 뒤 문서가 갱신되지 않은 화면과 소스 받기 실패를 판정 줄에 표시 (20261202043221_VISION_2) · fix · 대상 tools/VibeManager/workbench.js, tools/VibeManager/job-runner.js, tools/VibeManager/jobs.js, tools/VibeManager/test/t_job_unv.js, tools/VibeManager/test/t_job_verdict.js

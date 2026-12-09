# VM 멀티 프로젝트 P12 결과 폴더 밖 변경 판정

- 개선안 20261208230537_SELF, BATCH JOB B20261202_110738xxxxxxxxxxx 항목 42
- 시작 기준: BATCH 범위 확정 2026-12-08 23:00:09. 수정 시각이 이 뒤인 파일을 시작 뒤 변경으로 셈
- 반영 전 측정: 2026-12-09 03:52:13 git status --porcelain -uall 47,780줄, 이 중 시작 뒤 1,107줄. 측정 6.6초
- 시작 뒤 커밋 0건(git log --since 2026-12-08 23:00:09)
- 대조 스크립트: %TEMP%\p12_outside\p12_outside.py, p12_who.py, p12_attr.py(저장소 밖, git 쓰기 명령 없음). p12_outside.py 는 p7_outside.py 를 불러 시작 시각, 결과 폴더, 대상 개선안만 바꾸고 시험 프로젝트 2개 Git 상태 읽기를 더함. 결과 p12_outside_before.json
- 대상 개선안 46개: 항목 1~41, 45~49. 항목 42 는 이 판정이고 항목 43(NSCM 게이트 1~6), 44(REPORT.md, GATE_PASS)는 반영 전이라 뺌
- P12 변경 = 대상 개선안 result.changed_files 에 있는 파일. .vibe/orch, 세션 기록, 다른 작업, user_checks.json, user_rules.json, 검사 부산물, 백업은 따로 적고 판정에서 뺌
- 결과 폴더 = Doc/vm_multi_project/p12
- 한계 1: 시작 전에 이미 M 이던 파일은 수정 시각으로만 셈
- 한계 2: .gitignore 대상은 git status 에 없음
- 한계 3: 반영 세션 로그 대조는 Edit, Write 도구 기록만 셈. 세션이 돌린 스크립트가 쓴 파일은 Bash 명령 문구와 VMO 개선안 기록(history files)으로만 확인함

## 시작 뒤 변경 1,107건 나눔

| 묶음 | git status |
|---|---|
| p12 결과 폴더 | 8 |
| P12 밖 변경(개선안 changed_files) | 100 |
| .vibe/orch | 347 |
| 다른 작업 개선안 changed_files | 0 |
| VMA, VMU 세션 기록, 작업 고르기 목록(.vibe/history 3, .vibe/prompt_catalog 56) | 59 |
| 그 밖(다른 세션, 검사 부산물, VMO 기록) | 572 |
| 백업(.bak) | 21 |
| user_checks.json, user_rules.json | 0 |
| 합 | 1,107 |

- 03:52:13 측정에 이 파일과 git_same.md 는 아직 없음. 반영 뒤 재측정 값은 끝 절
- 지금 다른 작업이 고치는 .claude/hooks/attach-context.ps1(VMO 반영 20261201113001_SELF)은 시작 뒤 수정 없음

## P12 변경 파일 = 개선안 changed_files 합

- 대상 개선안 46개 changed_files 합 110건(경로 기준, 중복 제거) = p12 밖 102건 + p12 폴더 8건
- p12 폴더 8건 = git status 8건(copy_check.py, copy_check.json, flow_test.py, flow_test.json, scale_compare.py, scale_compare.json, scale_diff_check.json, smartmes_concepts.md). 차이 0건
- p12 밖 102건 중 git status 시작 뒤 100건. changed_files 에만 있는 파일 2건, 변경에만 있는 파일 0건
- changed_files 에만 있는 2건 = tools/packs/domain/mes/pack.json, tools/packs/domain/scm/pack.json. superseded 개선안 230503, 230507, 235230 의 changed_files 에만 있고 파일이 없음. 대신 반영한 000121, 002337 은 modules.csv 만 만들고 pack.json 을 뒤로 미룸. pack.json 은 대기 개선안 20261209004406_SELF, 20261209010106_SELF, 20261209011626_SELF 가 맡음
- applied 개선안 41개만 합하면 108건 = git 기준 P12 변경 108건(p12 밖 100, p12 폴더 8). 차이 0건
- p12 밖 100건 영역: tools/packs/domain 61, tools/Harness/generative 16, tools/VibeManager/test 8, tools/Harness 그 밖 6, tools/VibeManager 그 밖 4, tools/packs 그 밖 3, tools/catalog 1, Doc/verify/_TWO_SCREENS_DECISIONS.md 1
- 저장소 밖 changed_files 0건

### 개선안별 changed_files

| 개선안 | 상태 | changed_files | 반영 세션 Edit, Write 중 changed_files 밖 저장소 파일 |
|---|---|---|---|
| 20261208230452_SELF | applied | 1 | 0 |
| 20261208230456_SELF | applied | 2 | 0 |
| 20261208230500_SELF | applied | 2 | 0 |
| 20261208230512_SELF | applied | 1 | 0 |
| 20261208230513_SELF | applied | 2 | 0 |
| 20261208230503_SELF | superseded | 2 | 0 |
| 20261208230504_SELF | applied | 3 | 0 |
| 20261208230505_SELF | applied | 14 | 1 |
| 20261208230506_SELF | applied | 13 | 0 |
| 20261208230507_SELF | superseded | 2 | 0 |
| 20261208230508_SELF | applied | 5 | 0 |
| 20261208230509_SELF | applied | 22 | 0 |
| 20261208230510_SELF | applied | 2 | 0 |
| 20261208230502_SELF | applied | 3 | 0 |
| 20261208230514_SELF | applied | 3 | 0 |
| 20261205194526_SELF | applied | 2 | 2 |
| 20261205194528_SELF | applied | 1 | 0 |
| 20261205194530_SELF | applied | 1 | 0 |
| 20261205181803_SELF | applied | 1 | 0 |
| 20261208230516_SELF | applied | 2 | 0 |
| 20261208230517_SELF | applied | 2 | 0 |
| 20261208230518_SELF | applied | 2 | 0 |
| 20261208230519_SELF | applied | 2 | 0 |
| 20261208230520_SELF | applied | 2 | 0 |
| 20261208230521_SELF | applied | 2 | 0 |
| 20261208230522_SELF | applied | 2 | 0 |
| 20261208230523_SELF | applied | 1 | 0 |
| 20261208230523_SELF_2 | applied | 2 | 0 |
| 20261208230524_SELF | applied | 2 | 0 |
| 20261208230525_SELF | applied | 1 | 0 |
| 20261208230526_SELF | applied | 1 | 0 |
| 20261208230527_SELF | applied | 2 | 0 |
| 20261208230528_SELF | applied | 2 | 0 |
| 20261208230529_SELF | applied | 2 | 0 |
| 20261208230530_SELF | applied | 4 | 0 |
| 20261208230531_SELF | applied | 1 | 0 |
| 20261208230532_SELF | applied | 2 | 0 |
| 20261208230533_SELF | applied | 1 | 0 |
| 20261208230534_SELF | superseded | 0 | 0 |
| 20261208230535_SELF | superseded | 2 | 0 |
| 20261208230536_SELF | applied | 1 | 0 |
| 20261208235230_SELF | superseded | 2 | 0 |
| 20261209000121_SELF | applied | 1 | 0 |
| 20261209002337_SELF | applied | 1 | 0 |
| 20261209031104_SELF | applied | 1 | 0 |
| 20261209033114_SELF | applied | 2 | 0 |

- 반영 세션 로그 56개 전부 읽음. 없는 로그 0
- changed_files 밖 Edit, Write 3건은 지금 파일이 없음: 230505 의 .vibe/orch/tmp/gen_mes_20261208230505.py(생성 보조 스크립트), 194526 의 Doc/vm_multi_project/p11/_tmp_cmp/cmp.js, preload.js(비교용 임시 파일). git status 에 없음
- 세션 Bash, PowerShell 명령 중 git add, commit, push, fetch, pull, reset, checkout, config 0건

## 그 밖 변경(P12 변경 합 밖, 572건)

| 영역 | 건수 | 수정 시각 | 근거 |
|---|---|---|---|
| Doc/tobefacts(screens 409, csv 10), tools/TobeFacts/src 1 | 420 | 00:47:46~00:48:05 | VS Code 세션 13282a52 의 TobeFacts 실행. P12 반영 세션 명령에 TobeFacts 0건 |
| tools/Role, Doc/VMO_ROLES, Doc/VMO_ROLES_PLAN_20261208.md, .claude/skills/role-* | 102 | 23:02:20~03:28:51 | VMO Role 작업 세션(roleRT*, rolescan* 로그)과 VS Code 세션 3개. 쓴 세션 확인 75건, 미확인 27건 |
| Doc/PERF_점검/BATCH | 24 | 23:12:00~03:08:30 | 배치 미종료 점검 쿼리. Role dbeng, dba 세션 로그에 PERF_점검 문구 있음 |
| tools/VibeManager orch-roles.js, orch-skills.js, orch-orbit.js, test 6개 | 9 | 23:17:07~03:06:25 | Role, ORBIT 작업 세션(13282a52, 3db17d4d, b855c53d, claude_wb1, roleRT consultant). t_task_pick.js, t_task_pick_edge.js, t_orch_batch_yield.js 3건은 쓴 세션 미확인 |
| Doc/_doc_style/*.style.csv | 7 | 23:02:39~03:28:31 | doc_style.py 검사 결과. _TWO_SCREENS_DECISIONS.md.style.csv 는 230452 반영 세션 doc_style 실행 |
| Doc/vm_multi_project/p11/flow_test.json | 1 | 23:46:33 | 194526, 194528, 194530 반영 세션의 p11 flow_test.py 회귀 실행. 194528 로그 시작 23:45:11 |
| tools/Harness/plan_state.json | 1 | 01:32:44 | 230519 반영 세션 plan_state.py 실행(로그 01:29:54 시작) |
| Doc/verify/_engine_selfcheck.json | 1 | 03:04:09 | engine_selfcheck 실행. 쓴 세션 미확인 |
| Doc/verify/SCP0007/fixlist.csv | 1 | 03:11:26 | Role dba, fe 세션 로그에 SCP0007 문구 있음. 쓴 세션 미확인 |
| Doc/verify/_llm_usage.csv, Doc/verify/_PROMPT_CATALOG/llm_usage.csv | 2 | 23:20:30 | 작업 고르기 AI 사용량 기록 |
| tools/Harness/README.md | 1 | 23:04:15 | P12 반영 세션 Edit, Write 기록 0건. 쓴 세션 미확인 |
| tools/Harness/gate_baseline.tsv | 1 | 00:55:15 | 종료 게이트 기준선. 쓴 명령 미확인 |
| tools/VibeManager/CHANGELOG.md, WORKLOG.md | 2 | 03:09:52, 03:47:03 | VMO 반영 기록 |

- 백업 21건: gen.js 2, orch-roles.js 2, orch-skills.js 1, t_gen_db.js 2, t_gen_flow.js 7, t_orch_skills.js 1, t_wizard_model.js 1, t_wizard_panel.js 1, vm-wizard-model.js 1, vm-wizard-panel.js 1, domain_check.js 1, fixlist.csv 1 의 .bak_*(VMO 반영 전 백업, Role 실패 백업)
- .vibe/orch 347건은 VMO 상황 기록, 개선안, 사건 파일
- 다른 작업 개선안 changed_files, user_checks.json, user_rules.json 은 시작 뒤 수정 0건

## 판정

- applied 개선안 changed_files 합 108건 = git 기준 P12 변경 108건(p12 밖 100, p12 폴더 8). 차이 0건
- superseded 개선안에만 있는 2건(MES, SCM pack.json)은 만들지 않은 파일이고 대기 개선안 3건이 맡음
- P12 반영 세션이 changed_files 밖 저장소 파일에 남긴 Edit, Write 3건은 임시 파일이고 지금 없음
- 그 밖 572건, .vibe/orch 347, 세션 기록 59, 백업 21 은 P12 변경으로 세지 않음
- 쓴 세션 미확인: Role 영역 27건, tools/Harness/README.md, gate_baseline.tsv, _engine_selfcheck.json, SCP0007 fixlist.csv, t_task_pick.js, t_task_pick_edge.js, t_orch_batch_yield.js

## 반영 뒤 재측정

- 2026-12-09 03:54:32 git status 47,782줄, 시작 뒤 1,109줄, 시작 뒤 커밋 0건. 결과 p12_outside_after.json
- applied 개선안 changed_files 합 108건 = git 기준 P12 변경 108건(p12 밖 100, p12 폴더 8). 차이 0건
- 늘어난 2줄: p12/changed_outside.md, p12/git_same.md(결과 폴더 안). 그 밖 572, .vibe/orch 347, 세션 기록 59, 백업 21 은 반영 전과 같음
- 문장 검사 tools/Docs/doc_style.py: changed_outside.md 문장 56 위반 0, git_same.md 문장 36 위반 0

## include 반영 뒤 다시 셈

- 개선안 20261209045959_SELF, BATCH JOB B20261202_110738xxxxxxxxxxxg1 항목 16. 측정 2026-12-09 06:52:20, 4.3초
- 대조 스크립트 %TEMP%\p12_gates_r2\p12_changed_r2.py, outside_r2.py(git status 읽기만). 결과 p12_changed.json, outside_r2.json
- 대상 개선안 67개 = 앞 BATCH JOB '반영' 50개 + include BATCH JOB '반영' 17개. 대기 3개(20261209045959_SELF, 20261209042908_SELF, 20261205151600_SELF)는 뺌
- changed_files 가 빈 4개(20261208230534_SELF, 20261208230538_SELF, 20261209012340_SELF, 20261209013439_SELF)는 targets 로 셈. 012340, 013439 는 같은 원인으로 닫은 안이라 P12 변경 파일 수가 늘어나는 쪽으로만 셈
- git status 47,904줄, 시작 뒤 1,223줄(03:54:32 1,109줄)

| 묶음 | 건수 |
|---|---|
| changed_files 합(경로 기준, 중복 제거) | 123 |
| p12 폴더 | 17 |
| p12 밖 | 106 |
| include BATCH JOB 에서만 나온 파일 | 3 |
| p12 폴더 중 git 시작 뒤 변경에 있음 | 17 |
| p12 밖 중 git 시작 뒤 변경에 있음 | 103 |
| changed_files 에만 있음 | 3 |

- include BATCH JOB 에서만 나온 3건 = Doc/VM_MULTI_PROJECT_PLAN_20261202.md(06:13:39), tools/VibeManager/test/t_project_create.js(05:07:30), tools/VibeManager/vm-project-create.js(05:07:09). 3건 git 시작 뒤 변경에 있음
- include BATCH JOB changed_files 18건 git 시작 뒤 변경에 있음. 03:54:32 에 '그 밖'으로 센 파일이 이번 합에 들어온 것 0건
- changed_files 에만 있는 3건 = tools/packs/domain/mes/pack.json, tools/packs/domain/scm/pack.json(파일 없음, 앞 절과 같음), %TEMP%/p12_gates/p12_gates.py(개선안 20261209040258_SELF, 저장소 밖 경로라 git status 대상 아님)
- p12 밖 106건 영역: tools/packs/domain 63, tools/Harness/generative 16, tools/VibeManager/test 9, tools/VibeManager 그 밖 6, tools/Harness 그 밖 6, tools/packs 그 밖 3, Doc 2, tools/catalog 1, 저장소 밖 1
- 03:54:32 뒤 새로 생긴 시작 뒤 변경 중 changed_files 밖 123건 = .vibe/orch 55, p12 폴더 백업(.bak) 19, 그 밖 백업(.bak) 49. 백업 아닌 저장소 파일 0건

### 판정(06:52:20)

- changed_files 합 123건 중 저장소 안 122건, git 시작 뒤 변경과 일치 120건(p12 폴더 17, p12 밖 103). 차이 2건은 만들지 않은 MES, SCM pack.json
- 03:54:32 뒤 changed_files 밖 변경은 .vibe/orch, 백업만 있음. P12 변경으로 세지 않음

## GATE 판정 전 다시 셈

- 개선안 20261209080106_SELF, BATCH JOB B20261202_110738xxxxxxxxxxxg2 항목 7. 측정 2026-12-09 08:31:24, 3.9초
- 대조 스크립트 %TEMP%\p12_gates_r2\p12_changed_r3.py(읽기만). 결과 changed_r3.json. 06:52:20 스크립트 p12_changed_r2.py 를 08:30:01 에 다시 돌린 값은 124건(앞 BATCH JOB 50개, g1 19개)
- 대상 개선안 73개 = 앞 BATCH JOB '반영' 50개 + g1 '반영' 19개 + g2 '반영' 4개(항목 1~4). g1 항목 18(20261205151600_SELF)은 '보완 프로젝트로 보류', g2 항목 5~9 는 pending 이라 뺌
- g2 항목 4(20261209080103_SELF)는 항목 3 과 대상이 같은 scale_compare.py 이고 08:20 에 반영됨. 개선안 범위 '항목 1~3' 밖이지만 반영된 안이라 넣음. 새 경로 0건
- git status 48,238줄, 시작 뒤 1,556줄(06:52:20 1,223줄)

| 06:52:20 뒤 반영 개선안 | 상태 | changed_files | 06:52:20 합에 없던 경로 |
|---|---|---|---|
| 20261209045959_SELF(g1 16) | applied | p12 gate1~gate6 결과 6건, changed_outside.md | 0 |
| 20261209042908_SELF(g1 17) | already_applied | 0건(targets gate3_paths.json, p0/baseline.json) | 0 |
| 20261209062826_SELF(g2 1) | applied | tools/Harness/generative/g8_test.js | 0 |
| 20261209080102_SELF(g2 2) | applied | tools/Harness/generative/g8_test.js | 0 |
| 20261209060258_SELF(g2 3) | applied | p12/scale_compare.py | 0 |
| 20261209080103_SELF(g2 4) | applied | p12/scale_compare.py | 0 |

- 042908 은 결과에 '바꿀 내용 없음', changed_files 0건. 반영 로그(2026-12-09T06-59-37) Edit, Write 0건. gate3_paths.json 수정 06:50:58 은 045959 실행 시각이고 p0/baseline.json 수정 2026-12-02 12:34:03
- p12_changed_r3.py 는 06:52:20 규칙대로 changed_files 가 빈 안을 targets 로 셈. 이 규칙이면 p0/baseline.json 1건이 늘어 124건. changed_files 기준은 123건
- g2 항목 1~4 반영 로그 Edit, Write 대상은 g8_test.js, scale_compare.py 2건. 같은 로그에서 읽은 judge.py(수정 12-08 23:15:36), g4_db.js(수정 12-09 06:02:11)는 세션 시작 전 수정이라 고친 파일 아님
- Doc/verify/_TWO_SCREENS_DECISIONS.md 수정 08:28:28 은 g2 항목 5(20261209080104_SELF, pending) 반영 중 변경. 경로는 앞 BATCH JOB 230452 로 이미 합에 있음

| 묶음 | 06:52:20 | 08:31:24 |
|---|---|---|
| changed_files 합(경로 기준, 중복 제거) | 123 | 123 |
| targets 대체 포함 합 | 123 | 124 |
| p12 폴더 | 17 | 17 |
| p12 밖(저장소 밖 1건 포함) | 106 | 106 |
| p12 폴더 중 git 시작 뒤 변경에 있음 | 17 | 17 |
| p12 밖 중 git 시작 뒤 변경에 있음 | 103 | 103 |
| 합에만 있음(저장소 안) | 2 | 2(targets 대체 포함 3) |

- 합에만 있는 저장소 안 파일 = tools/packs/domain/mes/pack.json, tools/packs/domain/scm/pack.json(파일 없음, 앞 절과 같음). targets 대체 포함이면 p0/baseline.json 이 더해지고 이 파일은 시작 전 수정, git 변경 없음
- 저장소 밖 1건 %TEMP%/p12_gates/p12_gates.py 는 앞 절과 같음

### 06:52:20 뒤 새로 생긴 시작 뒤 변경 중 changed_files 밖 353건

| 묶음 | 건수 | 내용 |
|---|---|---|
| 세션 기록 | 242 | .vibe/prompt_catalog 240, .vibe/history 2 |
| .vibe/orch | 56 | VMO 상황 기록, 개선안, 사건 파일 |
| 그 밖 | 40 | tools/Role 20, Doc/VMO_ROLES 8, .claude/skills/role-* 7, Doc/_doc_style 1, tools/VibeManager 4 |
| p12 폴더 백업(.bak) | 11 | changed_outside.md, git_same.md, flow_test.json 2, gate3_paths.json, scale_compare.json 2, scale_compare.py 2, scale_diff_check.json 2 |
| 그 밖 백업(.bak) | 4 | _TWO_SCREENS_DECISIONS.md, g8_test.js, orch-batch.js, t_orch_batch_park.js |

- 그 밖 tools/VibeManager 4건 = orch-batch.js, test/t_orch_batch_park.js(BATCH JOB 보류 기능 작업, 백업 이름 .bak_20261209_park), user_checks.json, user_rules.json. P12 개선안 changed_files 에 없음. 쓴 세션 미확인
- tools/Role, Doc/VMO_ROLES, .claude/skills/role-* 35건은 앞 절 Role 작업 영역과 같은 묶음
- 03:54:32 절에서 0건이던 user_checks.json, user_rules.json 이 06:52:20 뒤 수정됨. P12 변경으로 세지 않음

### 판정(08:31:24)

- changed_files 합 123건 = 06:52:20 123건. g1 042908 과 g2 항목 1~4 가 더한 새 경로 0건
- 저장소 안 122건 중 git 시작 뒤 변경과 일치 120건(p12 폴더 17, p12 밖 103). 차이 2건은 만들지 않은 MES, SCM pack.json
- 06:52:20 뒤 changed_files 밖 변경 353건은 세션 기록, .vibe/orch, Role 작업, 보류 기능 작업, 백업. P12 변경으로 세지 않음

## 20261209082421_SELF 반영 뒤 다시 셈

- 개선안 20261209100014_SELF, BATCH JOB B20261202_110738xxxxxxxxxxxg1. 측정 2026-12-09 10:02:34, 2.8초
- 대조 스크립트 %TEMP%\p12_gates_r2\p12_changed_r4.py(읽기만). 결과 changed_r4.json. 기준 = changed_r3.json '반영' 73개
- git status 48,364줄, 시작 뒤 1,682줄(08:31:24 1,556줄)

| 20261209082421_SELF 경로 | 구분 | 08:31:24 합에 있음 | 먼저 고친 개선안 | git | 수정 시각 |
|---|---|---|---|---|---|
| tools/Harness/verify/judge.py | changed_files | 있음 | 20261205194530_SELF | M | 2026-12-09 09:51:23 |
| tools/Harness/generative/g7_build.js | targets | 있음 | 20261208230525_SELF | ?? | 2026-12-09 02:27:34 |

- 20261209082421_SELF 상태 applied, 더한 새 경로 0건(add_new_paths 빈 목록)
- judge.py 를 182줄에서 세션 시작 전 수정(12-08 23:15:36)으로 적었고 이번 수정 시각은 09:51:23. 경로는 08:31:24 합에 이미 있어 건수는 그대로임
- 앞 안 20261209092211_SELF 기대값 124건은 judge.py 를 새 경로로 셈. 실제 새 경로 0건이라 123건이 맞음

| 묶음 | 08:31:24 | 10:02:34 |
|---|---|---|
| changed_files 합(경로 기준, 중복 제거) | 123 | 123 |
| targets 대체 포함 합 | 124 | 124 |
| p12 폴더 | 17 | 17 |
| p12 밖(저장소 밖 1건 포함) | 106 | 106 |
| p12 폴더 중 git 시작 뒤 변경에 있음 | 17 | 17 |
| p12 밖 중 git 시작 뒤 변경에 있음 | 103 | 103 |
| 합에만 있음(저장소 안) | 2 | 2 |

- 합에만 있는 2건 = tools/packs/domain/mes/pack.json, tools/packs/domain/scm/pack.json(파일 없음, 앞 절과 같음)
- 저장소 밖 1건 %TEMP%/p12_gates/p12_gates.py 는 앞 절과 같음
- 같은 스크립트가 따로 센 새 g1 반영 안 4개 중 20261209094609_SELF 가 tools/Harness/verify/judge_msgcsv_selftest.py 1건을 더함. 기준 73개 밖이라 합에 넣지 않음. 20261209092209_SELF, 20261209092210_SELF, 20261209092211_SELF_2 새 경로 0건

### 판정(10:02:34)

- changed_files 합 123건 = 08:31:24 123건. 20261209082421_SELF 가 더한 새 경로 0건
- 저장소 안 122건 중 git 시작 뒤 변경과 일치 120건(p12 폴더 17, p12 밖 103). 차이 2건은 만들지 않은 MES, SCM pack.json

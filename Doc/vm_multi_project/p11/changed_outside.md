# VM 멀티 프로젝트 P11 결과 폴더 밖 변경 판정

- 개선안 20261205162013_SELF, BATCH JOB B20261202_110738xxxxxxxxxx 항목 37
- 시작 기준: BATCH 범위 확정 2026-12-05 16:11:24. 수정 시각이 이 뒤인 파일을 시작 뒤 변경으로 셈
- 반영 전 측정: 2026-12-05 20:01:38 git status --porcelain -uall 51,387줄, 이 중 시작 뒤 480줄. 측정 5.9초
- 시작 뒤 커밋 0건(git log --since 2026-12-05 16:11:24)
- 대조 스크립트: %TEMP%\p11_outside\p11_outside.py, p11_who.py(저장소 밖, git 쓰기 명령 없음). p11_outside.py 는 p7_outside.py 를 불러 시작 시각, 결과 폴더, 대상 개선안만 바꿈. 결과 p11_outside_before.json
- 대상 개선안 39개: 항목 1~36, 39~41. 항목 37 은 이 판정이고 항목 38(REPORT.md, 문장 규칙 검사)은 아직 반영 전이라 뺌
- P11 변경 = 대상 개선안 result.changed_files 에 있는 파일. .vibe/orch, 세션 기록, 다른 작업, user_checks.json, user_rules.json, 검사 부산물, 백업은 따로 적고 판정에서 뺌
- 결과 폴더 = Doc/vm_multi_project/p11
- 한계 1: 시작 전에 이미 M 이던 파일은 수정 시각으로만 셈
- 한계 2: .gitignore 대상은 git status 에 없음. p11/__pycache__/na_tools.cpython-311.pyc 1건은 .gitignore 대상이고 changed_files 에 없음(na_tools.py 실행 부산물)
- 한계 3: 반영 세션 로그 대조는 Edit, Write 도구 기록만 셈. 세션이 돌린 스크립트가 쓴 파일은 Bash 명령 문구와 VMO 개선안 기록(history files)으로만 확인함

## 시작 뒤 변경 480건 나눔

| 묶음 | git status |
|---|---|
| p11 결과 폴더 | 17 |
| P11 밖 변경(개선안 changed_files) | 86 |
| .vibe/orch | 323 |
| 다른 작업 개선안 changed_files | 0 |
| VMA, VMU 세션 기록, 작업 고르기 목록(.vibe/history, .vibe/prompt_catalog, .vibe/jobs) | 16 |
| 그 밖(검사 부산물, VMO 기록, 쓴 세션 미확인) | 26 |
| 백업(.bak) | 12 |
| user_checks.json, user_rules.json | 0 |
| 합 | 480 |

- 20:01:38 측정에 이 파일과 git_same.md 는 아직 없음. 반영 뒤 재측정 값은 끝 절
- 지금 다른 작업이 고치는 .claude/hooks/attach-context.ps1(VMO 반영 20261201113001_SELF)은 시작 뒤 수정 없음

## P11 변경 파일 = 개선안 changed_files 합

- 대상 개선안 39개 changed_files 합 103건(경로 기준, 중복 제거) = p11 밖 86건 + p11 폴더 17건
- p11 밖 86건 = git status 시작 뒤 86건. changed_files 에만 있는 파일 0건, 변경에만 있는 파일 0건
- p11 폴더 17건 = git status 17건. changed_files 에만 있는 파일 0건, 변경에만 있는 파일 0건
- 저장소 밖 changed_files 3건: 20261205195310_SELF 의 %TEMP%/p11_gates/p11_changed.json, gates.log, g6.log. 판정 대상 아님
- superseded 3개(161957_SELF, 162012_SELF, 195136_SELF)의 changed_files 도 합에 넣음. 162012, 195136 은 changed_files 0건

### 개선안별 changed_files

| 개선안 | 상태 | changed_files | 반영 세션 Edit, Write 중 changed_files 밖 저장소 파일 |
|---|---|---|---|
| 161937_SELF | applied | 1 | 0 |
| 161938_SELF | applied | 2 | 0 |
| 161939_SELF | applied | 2 | 0 |
| 161940_SELF | applied | 2 | 0 |
| 161947_SELF | applied | 3 | 0 |
| 161941_SELF | applied | 4 | 0 |
| 161943_SELF | applied | 2 | 0 |
| 161944_SELF | applied | 1 | 0 |
| 161945_SELF | applied | 2 | 0 |
| 162006_SELF | applied | 3 | 0 |
| 162007_SELF | applied | 2 | 0 |
| 162008_SELF | applied | 2 | 0 |
| 162009_SELF | applied | 1 | 0 |
| 161946_SELF | applied | 1 | 0 |
| 161948_SELF | applied | 1 | 0 |
| 161949_SELF | applied | 1 | 0 |
| 161950_SELF | applied | 1 | 0 |
| 161951_SELF | applied | 2 | 0 |
| 161952_SELF | applied | 1 | 0 |
| 161953_SELF | applied | 3 | 0 |
| 161954_SELF | applied | 16 | 0 |
| 161955_SELF | applied | 15 | 0 |
| 161956_SELF | applied | 5 | 0 |
| 161957_SELF | superseded | 3 | 0 |
| 162010_SELF | applied | 2 | 0 |
| 161958_SELF | applied | 2 | 0 |
| 161959_SELF | applied | 2 | 0 |
| 162003_SELF | applied | 2 | 0 |
| 162000_SELF | applied | 3 | 0 |
| 162001_SELF | applied | 2 | 0 |
| 162002_SELF | applied | 1 | 0 |
| 162004_SELF | applied | 3 | 0 |
| 162005_SELF | applied | 3 | 0 |
| 161957_SELF_2 | applied | 2 | 0 |
| 162011_SELF | applied | 2 | 0 |
| 162012_SELF | superseded | 0 | 0 |
| 192500_SELF | applied | 2 | 0 |
| 195136_SELF | superseded | 0 | 0 |
| 195310_SELF | applied | 6 | 0 |

- 개선안 번호는 날짜 20261205 뒤 6자리
- 반영 세션 로그 45개 전부 읽음. 없는 로그 0
- 반영 세션 Edit, Write 기록 중 changed_files 밖 저장소 파일 0건. 저장소 밖 쓰기(%TEMP%)는 셈에서 뺌
- 세션 Bash, PowerShell 명령 중 git add, commit, push, fetch, pull, reset, checkout, config 0건

## 그 밖 변경(P11 변경 합 밖, 26건)

| 파일 | 건수 | 수정 시각 | 근거 |
|---|---|---|---|
| Doc/gen/DMF0004, SCP0096, SCP0104, SSP0020 의 CHECK.md, CHECK.result.json, DOD.md | 12 | 17:52:06~17:52:41 | 화면 점검 결과(tools/Harness/check.js 출력). VMO 기록상 161949, 161951, 161954, 161955, 162010 반영 시간대 변경. 4화면을 한 번에 쓴 명령 미확인 |
| Doc/verify/_doc_proof.csv, _doc_proof_c.csv, _doc_proof_rows.csv | 3 | 18:23:59~18:24:00 | 161953 반영 세션 doc_proof.py 실행(반영 전후 cmp 명령) |
| Doc/verify/_engine_selfcheck.json | 1 | 19:56:43 | 195310 게이트 2 실행. gate2_selfcheck.txt 와 같은 시각, 195310 결과 '대상 목록 밖 변경 1개' |
| Doc/_doc_style/extension.js.style.csv, workbench.js.style.csv, t_job_runner.js.style.csv | 3 | 19:08:08, 19:16:00 | 162000, 162001, 162003 반영 세션 doc_style.py 검사 결과 |
| tools/Harness/plan_state.json | 1 | 19:20:43 | 반영 세션들의 plan_state.py set, done 호출(161946 명령 확인). 마지막 쓴 세션 미확인 |
| Doc/verify/_llm_usage.csv, Doc/verify/_PROMPT_CATALOG/llm_usage.csv | 2 | 16:13:36 | 작업 고르기 AI 사용량 기록. .vibe/prompt_catalog/ai_fix.json 과 같은 시각 |
| tools/Harness/gate_baseline.tsv | 1 | 16:13:21 | 종료 게이트 기준선. 쓴 명령 미확인 |
| tools/Harness/README.md | 1 | 19:35:42 | P11 반영 세션 Edit, Write 기록 0건. 쓴 세션 미확인 |
| tools/VibeManager/CHANGELOG.md | 1 | 20:00:08 | VMO 반영 기록 |
| tools/VibeManager/WORKLOG.md | 1 | 19:03:25 | VMO 기록. 쓴 명령 미확인 |

- 백업 12건: vibe_ctx.py, extension.js, steps.json, t_chain_skip_post.js, t_vibe_merge.js, t_wizard_panel.js 3건, vibe-ctx.js, vibe-merge.js, contract_v1.json, selftest_all.js 의 .bak_20261205_self*(VMO 반영 전 백업)
- .vibe/orch 323건은 VMO 상황 기록, 개선안, 사건 파일
- 세션 기록 묶음 16건은 VMA 대화 기록 2건과 작업 고르기 캐시, 목록 14건
- 다른 작업 개선안 changed_files, user_checks.json, user_rules.json 은 시작 뒤 수정 0건

## 판정

- 개선안 changed_files 합 103건 = git 기준 P11 변경 103건(p11 밖 86, p11 폴더 17). 차이 0건
- P11 반영 세션이 changed_files 밖 저장소 파일에 남긴 Edit, Write 0건
- 그 밖 26건(검사 부산물과 사용량 기록 22, VMO 기록 2, 쓴 세션 미확인 2), .vibe/orch 323, 세션 기록 16, 백업 12 는 P11 변경으로 세지 않음
- 쓴 세션 미확인 2건: tools/Harness/README.md, tools/Harness/gate_baseline.tsv. 쓴 명령 미확인은 Doc/gen 점검 결과 12건, WORKLOG.md 1건 더 있음

## 반영 뒤 재측정

- 2026-12-05 20:03:43 git status 51,390줄, 시작 뒤 483줄, 시작 뒤 커밋 0건. 결과 p11_outside_after.json
- changed_files 합 103건 = git 기준 P11 변경 103건(p11 밖 86, p11 폴더 17). 차이 0건
- 늘어난 3줄: p11/changed_outside.md, p11/git_same.md(결과 폴더 안), .vibe/orch 1건(323 → 324). 그 밖 26, 세션 기록 16, 백업 12 는 반영 전과 같음
- 문장 검사 tools/Docs/doc_style.py 20:03:50: changed_outside.md 문장 52 위반 0, git_same.md 문장 31 위반 0

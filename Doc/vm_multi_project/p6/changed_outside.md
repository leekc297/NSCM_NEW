# VM 멀티 프로젝트 P6 결과 폴더 밖 변경 판정

- 개선안 20261204194559_SELF, BATCH JOB B20261202_110738xxxxx 항목 32
- 시작 기준: BATCH 범위 확정 2026-12-04 19:36:53. 수정 시각이 이 뒤인 파일을 시작 뒤 변경으로 셈
- 반영 전 측정: 2026-12-04 22:18:25 git status --porcelain -uall 49,785줄, 이 중 시작 뒤 296줄
- 시작 뒤 커밋 0건(git log --since 2026-12-04 19:36:53). P5 와 달리 백업 커밋 쪽 나눔이 없음
- 대조 스크립트: %TEMP%\p6_outside\ p6_outside.py, p6_who.py, p6_gitcmp.py(저장소 밖, git 쓰기 명령 없음). P5 스크립트 4개를 한 파일로 합치고 방법은 같게 둠. 결과 p6_outside_before.json
- 대상 개선안 33개: 항목 1~31, 36, 37. 항목 32 는 이 판정이고 항목 33~35(REPORT.md, 문장 검사, GATE_PASS)는 아직 반영 전이라 뺌
- P6 변경 = 대상 개선안 changed_files 에 있는 파일. .vibe/orch, 다른 작업, user_checks.json, user_rules.json, 검사 부산물, 백업은 따로 적고 판정에서 뺌
- 결과 폴더 = Doc/vm_multi_project/p6
- 한계 1: 시작 전에 이미 M 이던 파일은 수정 시각으로만 셈
- 한계 2: .gitignore 대상은 git status 에 없음. changed_files 에 있는 .gitignore 대상 1건은 파일 수정 시각으로 따로 확인함
- 한계 3: 반영 세션 로그 대조는 Edit, Write 도구 기록만 셈. 세션이 돌린 스크립트가 쓴 파일은 Bash 명령 문구로만 확인함

## 시작 뒤 변경 296건 나눔

| 묶음 | git status |
|---|---|
| p6 결과 폴더 | 12 |
| P6 밖 변경(개선안 changed_files) | 41 |
| .vibe/orch | 216 |
| 다른 작업 개선안 changed_files | 0 |
| VMA, VMU 세션 기록, 작업 고르기 목록(.vibe/history, .vibe/prompt_catalog, .vibe/jobs) | 0 |
| 검사 부산물, VMO 기록 | 5 |
| 백업(.bak) | 22 |
| user_checks.json, user_rules.json | 0 |
| 합 | 296 |

- 22:18:25 측정에 이 파일과 git_same.md 는 아직 없음. 반영 뒤 재측정 값은 끝 절
- 지금 다른 작업이 고치는 .claude/hooks/attach-context.ps1(VMO 반영 20261201113001_SELF)은 시작 뒤 수정 없음

## P6 변경 파일 = 개선안 changed_files 합

- 대상 개선안 33개 changed_files 합 77줄(같은 파일을 여러 안이 적은 줄 포함). 저장소 밖 %TEMP% 2줄(220457_SELF 의 p6_gates.py, p6_gate6.py)을 빼면 저장소 파일 54건(경로 기준, 중복 제거) = p6 폴더 12건 + p6 밖 42건
- p6 밖 42건 중 41건은 git status 에 있고 수정 시각이 시작 뒤임
- 나머지 1건 tools/VibeManager/templates/project/.env.example.tpl 은 .gitignore 20행 '.env.*' 대상이라 git status 에 없음. 파일 있음, 수정 시각 20:13:47(시작 뒤). 194541_SELF 반영 세션 Write 기록에 있음
- 시작 뒤 변경 중 P6 밖 변경 42건(git status 41 + .gitignore 대상 1) = changed_files 합 42건. changed_files 에만 있는 파일 0건, 변경에만 있는 파일 0건
- p6 폴더 12건(create_test.js, create_test.json, gate1_run_all.txt, gate2_selfcheck.txt, gate3_paths.json, gate4_factpack.json, gate5_ledger.json, gate6_assets.json, install_sha.md, settings_class.csv, skills_test.json, tobe_test.json)도 시작 뒤 변경 12건과 같음
- 194553_SELF 는 설치 폴더(~/.vscode/extensions)에 복사함. 저장소 밖이라 changed_files 에 install_sha.md 1건만 있고 판정에 영향 없음

### 개선안별 changed_files

| 개선안 | 상태 | changed_files | 반영 세션 Edit, Write 중 changed_files 밖 저장소 파일 |
|---|---|---|---|
| 194526_SELF | applied | 1 | 0 |
| 194527_SELF | applied | 1 | 0 |
| 194528_SELF | applied | 1 | 0 |
| 194529_SELF | applied | 1 | 0 |
| 194531_SELF | applied | 1 | 0 |
| 194554_SELF | applied | 3 | 0 |
| 194544_SELF | applied | 2 | 0 |
| 194545_SELF | applied | 2 | 0 |
| 194541_SELF | applied | 12 | 5(쓰기 거부, 파일 없음) |
| 194546_SELF | applied | 4 | 0 |
| 194547_SELF | applied | 3 | 0 |
| 194548_SELF | superseded | 0 | 0 |
| 194532_SELF | applied | 2 | 0 |
| 194533_SELF | applied | 2 | 0 |
| 194539_SELF | applied | 2 | 0 |
| 194535_SELF | applied | 2 | 0 |
| 194536_SELF | applied | 2 | 0 |
| 194537_SELF | applied | 1 | 0 |
| 194538_SELF | applied | 2 | 0 |
| 194540_SELF | applied | 2 | 0 |
| 194542_SELF | applied | 2 | 0 |
| 194543_SELF | applied | 2 | 0 |
| 194549_SELF | applied | 2 | 0 |
| 194550_SELF | applied | 2 | 0 |
| 194551_SELF | applied | 3 | 0 |
| 194552_SELF | applied | 3 | 0 |
| 194553_SELF | applied | 1 | 0 |
| 194555_SELF | applied | 2 | 0 |
| 194556_SELF | applied | 1 | 0 |
| 194557_SELF | applied | 1 | 0 |
| 194558_SELF | superseded | 0 | 0 |
| 204054_SELF | applied | 4 | 0 |
| 220457_SELF | applied | 8 | 0 |

- 개선안 번호는 20261204 뒤 6자리. 220457_SELF 8줄 중 2줄은 %TEMP%
- 194548_SELF 는 204054_SELF 로, 194558_SELF 는 220457_SELF 로 대체됨. 194558_SELF 세션 Write 5건은 전부 %TEMP%\p6_gates 아래
- 194541_SELF 의 5건은 templates/project/.claude/ 아래 Write 시도. 로그 결과 'which is a sensitive file' 오류로 거부됐고 같은 파일을 _claude/ 아래에 씀. 지금 templates/project/.claude 폴더 없음
- 반영 세션 로그 34개(개선안 history 의 log, 194558_SELF 2개) 전부 읽음. 없는 로그 0
- 세션 Bash, PowerShell 명령 중 리다이렉션, 지움, 복사 문구가 있는 명령 145건: %TEMP% 출력, %TEMP% 스크립트 지움, 저장소 안 임시 파일 3개(.vibe/tmp_runall.txt, tpc_before.tmp, tools/VibeManager/test/_wiz_out.tmp) 쓰고 지움, 읽기 명령의 2>&1. 임시 파일 3개는 22:18 지금 없음
- git add, commit, push, fetch, pull, reset, checkout, config 명령 0건. 쓰인 git 명령은 diff, status(194547, 194543, 194552, 194556)

## 그 밖 변경(P6 산출 아님)

| 파일 | 수정 시각 | 근거 |
|---|---|---|
| tools/Harness/plan_state.json | 21:13:07 | 194549_SELF 세션의 plan_state.py set, done 호출(구현 남은 항목 기록) |
| Doc/_doc_style/workbench.js.style.csv | 21:33:55 | 21:27 반영 세션 로그의 doc_style.py workbench.js 검사 결과 |
| Doc/verify/_engine_selfcheck.json | 22:10:47 | 220457_SELF 게이트 2 실행(p6_gates.py 2). gate2_selfcheck.txt 와 같은 시각 |
| tools/VibeManager/CHANGELOG.md | 22:14:10 | VMO 반영 기록. 세션 0af975be 기록 Edit 에도 있음 |
| tools/VibeManager/WORKLOG.md | 21:27:31 | VMO 기록. 쓴 명령 미확인 |

- 백업 22건은 VMO 반영 전 백업(.bak_20261204_self2005, self2016, self2026, self2034, self2042, self2054, self2058, self2116, self2126). 대상 파일 t_project_create.js, t_skills.js, t_tobe_propose.js, t_vibe_ctx.js, t_wizard_model.js, t_wizard_panel.js, vibe-ctx.js, vm-project-create.js, vm-skills.js, vm-tobe-propose.js, vm-wizard-model.js, vm-wizard-panel.js
- .vibe/orch 216건은 VMO 상황 기록, 개선안, 사건 파일
- 다른 작업 개선안 changed_files, 세션 기록 묶음, user_checks.json, user_rules.json 은 시작 뒤 수정 0건

## 판정

- P6 변경 54건 = 개선안 changed_files 합 54건(p6 폴더 12, p6 밖 42). 차이 0건
- P6 반영 세션이 changed_files 밖 저장소 파일에 쓴 기록 0건. 쓰기 거부된 시도 5건은 파일 없음
- 그 밖 243건(.vibe/orch 216, 검사 부산물과 VMO 기록 5, 백업 22)은 P6 변경으로 세지 않음

## 반영 뒤 재측정

- 2026-12-04 22:20:38 git status 49,787줄, 시작 뒤 298줄, 시작 뒤 커밋 0건. 결과 p6_outside_after.json
- P6 변경 54건 = changed_files 합 54건, 차이 0건. p6 밖 git status 41 + .gitignore 대상 1(.env.example.tpl)
- 늘어난 2줄: p6/changed_outside.md, p6/git_same.md(결과 폴더 안). 그 밖 묶음 파일 목록 반영 전과 같음(.vibe/orch 216, 그 밖 5, 백업 22)

## GATE 판정 전 다시 잼 (개선안 20261204224306_SELF)

- 측정 2026-12-04 22:56:06, 16.5초. 대상 개선안 37개 = 앞 33개 + 194600, 194601, 194602, 224305(BATCH JOB B20261202_110738xxxxxg1 항목 1)
- 스크립트 %TEMP%\p6_gate_rejudge\outside_rerun.py. p6_outside.py 를 그대로 부르고 대상 개선안만 늘림. 결과 p6_gate_rejudge\p6_outside_rejudge.json
- git status 49,823줄, 시작 뒤 326줄, 시작 뒤 커밋 0건
- changed_files 합 58건 = p6 폴더 16 + p6 밖 42. 22:20:38 대비 p6 폴더 4건 늘어남(194601 REPORT.md, 194600 _doc_style 3건). 224305 의 tools/VibeManager 3건은 앞 개선안 changed_files 에 이미 있음
- p6 밖 42건 = git status 41 + .gitignore 대상 1(.env.example.tpl). 차이 0건
- p6 폴더 16건 = git status 15 + .gitignore 대상 1(_doc_style/run.log, .gitignore 78행 '**/*.log', 수정 22:28:20). git status p6 폴더 18줄 중 3줄은 VMO 백업(REPORT.md, changed_outside.md 의 .bak_20261204_self2253, install_sha.md 의 .bak_20261204_self2245). 차이 0건
- 194600, 194601, 194602, 224305 반영 세션 Edit, Write 중 changed_files 밖 저장소 파일 0건, git 쓰기 명령 0건

| 묶음 | 22:20:38 | 22:56:06 | 늘어난 파일 |
|---|---|---|---|
| p6 결과 폴더(이 파일, git_same.md 제외) | 12 | 18 | REPORT.md, _doc_style 2건, VMO 백업 3건 |
| P6 밖 변경(개선안 changed_files) | 41 | 41 | 없음 |
| .vibe/orch | 216 | 233 | VMO 상황 기록 17건 |
| 검사 부산물, VMO 기록 | 5 | 5 | 없음. CHANGELOG.md 수정 22:52:33(VMO 224305 기록), WORKLOG.md 22:27:45 |
| 백업(.bak) | 22 | 27 | _TWO_SCREENS_DECISIONS.md, extension.js, t_wb_load.js, t_wizard_panel.js, vm-wizard-panel.js 백업 |
| 이 파일, git_same.md | 2 | 2 | 없음 |
| 합 | 298 | 326 | 28 |

- Git 설정: NSCM .git/config 수정 22:55:52. 바뀐 줄은 gk-last-accessed, gk-last-modified 2줄이고 remote, user, credential 값 22:20:38 대비 차이 0. nscm-fe, nscm-be .git/config, ~/.gitconfig sha256 같음. project.json git d698f1c69556ae7c 같음. 원격 기록 시작 뒤 0건, origin/main 마지막 push 2026-12-04 11:55:20 그대로
- 판정: P6 변경 58건 = changed_files 합 58건, 차이 0건. Git 동작 차이 0

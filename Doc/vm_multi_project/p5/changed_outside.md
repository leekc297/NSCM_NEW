# VM 멀티 프로젝트 P5 결과 폴더 밖 변경 판정

- 개선안 20261204080752_SELF, BATCH JOB B20261202_110738xxxx 항목 16
- 시작 기준: BATCH 범위 확정 2026-12-04 08:01:29. 수정 시각이 이 뒤인 파일을 시작 뒤 변경으로 셈
- 끝 측정: 2026-12-04 12:05:39 git status --porcelain -uall 46,401줄, 이 중 시작 뒤 120줄
- 백업 커밋 8c2624d71(BACKUP_20261204_115200, 11:54:44, 파일 10,353개)이 시작 뒤에 있음. 커밋 뒤 다시 바뀌지 않은 파일은 git status 에 없어서 커밋 파일 목록 중 시작 뒤 수정 434건을 따로 셈
- 대조 스크립트: %TEMP%\p5_outside\ p5_outside.py, p5_commit.py, p5_sessions.py, p5_attrib.py(저장소 밖, git 쓰기 명령 없음). 결과 p5_outside_before.json, p5_commit_before.json, p5_sessions_before.json, p5_attrib_before.json
- 대상 개선안 17개: 항목 1~15, 18, 19. 항목 16 은 이 판정이고 항목 17(REPORT.md, GATE_PASS)은 아직 반영 전이라 뺌
- P5 변경 = 대상 개선안 changed_files 에 있는 파일. .vibe/orch, 다른 작업, user_checks.json, user_rules.json, 검사 부산물은 따로 적고 판정에서 뺌
- 결과 폴더 = Doc/vm_multi_project/p5
- 한계 1: 시작 전에 이미 M 이던 파일은 수정 시각으로만 셈
- 한계 2: .gitignore 대상은 git status 와 커밋에 없어 세지 않음
- 한계 3: P5 반영 세션 로그 대조는 Edit, Write 도구 기록만 셈. 세션이 돌린 스크립트가 쓴 파일은 Bash 명령 문구로만 확인함

## 시작 뒤 변경 554건 나눔

| 묶음 | git status | 백업 커밋 | 합 |
|---|---|---|---|
| p5 결과 폴더 | 3 | 3 | 6 |
| P5 밖 변경(개선안 changed_files) | 1 | 32 | 33 |
| .vibe/orch | 98 | 143 | 241 |
| 다른 작업 개선안 changed_files | 2 | 11 | 13 |
| VMA, VMU 세션 기록, 작업 고르기 목록(.vibe/history, .vibe/prompt_catalog, .vibe/jobs) | 10 | 190 | 200 |
| 그 밖 다른 세션, VMO 기록, 검사 부산물 | 6 | 41 | 47 |
| 백업(.bak) | 0 | 12 | 12 |
| user_checks.json, user_rules.json | 0 | 2 | 2 |
| 합 | 120 | 434 | 554 |

- 12:05:39 측정에 이 파일과 git_same.md 는 아직 없음. 반영 뒤 재측정 값은 끝 절

## P5 변경 파일 = 개선안 changed_files 합

- 대상 개선안 17개 changed_files 합 39건(경로 기준, 중복 제거) = p5 폴더 6건 + p5 밖 33건
- p5 밖 33건 중 32건은 백업 커밋 8c2624d71 에 들어 있고 커밋 뒤 수정 없음. 1건(Doc/verify/_TWO_SCREENS_DECISIONS.md)은 git status M
- 시작 뒤 변경 중 P5 밖 변경 33건 = changed_files 합 33건. changed_files 에만 있는 파일 0건, 변경에만 있는 파일 0건
- p5 폴더 6건(pack_members.csv, pack_name_map.csv, hook_drafts/check-work-mode.draft.md, pack_selftest.json, gate6_assets.json, gate1_run_all.txt)도 시작 뒤 변경 6건과 같음
- 111245_SELF changed_files 에 '%TEMP%/p5_gates/gates.log' 1줄이 있음. 저장소 밖이라 판정에 영향 없음

### 개선안별 changed_files

| 개선안 | 상태 | changed_files | 반영 세션 Edit, Write 중 changed_files 밖 저장소 파일 |
|---|---|---|---|
| 080740_SELF | applied | 1 | 0 |
| 080741_SELF | applied | 2 | 0 |
| 080750_SELF_2 | applied | 1 | 0 |
| 080741_SELF_2 | applied | 3 | 0 |
| 080742_SELF | applied | 3 | 0 |
| 080743_SELF | applied | 3 | 0 |
| 080744_SELF | applied | 3 | 0 |
| 080745_SELF | applied | 3 | 0 |
| 080746_SELF | applied | 3 | 0 |
| 080747_SELF | applied | 4 | 0 |
| 080747_SELF_2 | applied | 3 | 0 |
| 080748_SELF | superseded | 4 | 0 |
| 080749_SELF | applied | 3 | 0 |
| 080750_SELF | applied | 1 | 0 |
| 080751_SELF | superseded | 0 | 0 |
| 105005_SELF | applied | 5 | 0 |
| 111245_SELF | applied | 4 | 0 |

- 개선안 번호는 20261204 뒤 6자리
- 반영 세션 로그 21개(.vibe/logs, 개선안 history 와 repair 의 log) 전부 읽음. 저장소 밖 쓰기는 %TEMP% 아래 스크립트, 로그 12건
- 세션 Bash 명령 중 리다이렉션, 지움, 복사 문구가 있는 명령 63건: %TEMP% 출력, tools/packs 아래 __pycache__ 지움, %TEMP% 스크립트 지움, p5 폴더 기록, 읽기 명령의 2>&1. git add, commit, push, fetch, pull, reset, checkout, config 명령 0건

## 그 밖 변경(P5 산출 아님)

| 묶음 | 건 | 근거 |
|---|---|---|
| 다른 작업 개선안 20261201113001_SELF_2 | 9 | SSP0045 속도 점검 SQL 4개, Doc/verify/_vq 2개, harness-gen-context.ps1, t_jv_blackhole.js, orch-jarvis.js |
| 다른 작업 개선안 20261130144533_SELF | 4 | auto-improve-on-stop.js, t_auto_improve_stop.js, t_wb_vma_style.js, workbench.js |
| 세션 d352ef74, 0af975be(VMU, VMA 작업) | 22 | tools/VibeManager 아래 js, package.json 9개, 시험 13개. 세션 기록 Edit, Write 에 있음 |
| VMO 반영 20261201113001_SELF | 1 | .claude/hooks/attach-context.ps1. 11:23:08 orch 로그 Edit 에 있음 |
| SSP0045 속도 작업 세션 e1e427b2 | 12 | Doc/PERF_점검/UI/SSP0045 SQL 3개, _artifacts/_diagnostics/SSP0045_PERF_20261203 7개, Doc/verify/SSP0045 검증 쿼리 회신 xlsx 2개 |
| VMO, 검사 기록, 규칙 파일 | 8 | CHANGELOG.md, WORKLOG.md, gate_baseline.tsv, Doc/_doc_style 2개, _llm_usage.csv 2개, 10_RULES_KEEP.md. CHANGELOG.md 는 세션 d352ef74, 0af975be 기록 Edit 에도 있음 |
| 쓴 작업 미확인 | 4 | Doc/vm_media/VM_JARVIS_BLACKHOLE_20261204.webm, t_vma_restore.js, t_wb_free.js, vma-title.js. P5 반영 세션 로그에 쓰기 기록 없음 |

- 세션 d352ef74 은 이번 요청이 알려 준 다른 작업이고 대상 10_RULES_KEEP.md, t_jv_fontsync.js, t_wb_ask_list.js, workbench.js, orch-agent.js 가 위 묶음과 겹침
- SSP0045 묶음 12건 중 SQL 3개, 진단 py 2개는 세션 기록 Edit, Write 에 있음. 나머지 7개(41_watch.py, 42_run_cloud_sql.py, out_IX06 tsv 3개, 회신 xlsx 2개)는 쓴 명령 미확인. 경로가 SSP0045 작업 폴더이고 P5 반영 세션 로그에 쓰기 기록 없음
- .vibe/history 37건, .vibe/prompt_catalog 162건, .vibe/jobs 1건은 VM 세션 기록과 작업 고르기 목록 갱신
- user_checks.json, user_rules.json 수정 시각 09:13:32. P5 반영 세션 로그에 쓰기 기록 없음. 쓴 작업 미확인
- 백업 12건은 VMO 반영 전 백업(.bak_20261204_self1017, self1041, self1052)과 .bak_20261204_twin 2건

## 판정

- P5 변경 39건 = 개선안 changed_files 합 39건. 차이 0건
- P5 반영 세션이 changed_files 밖 저장소 파일에 쓴 기록 0건
- 그 밖 515건(.vibe/orch 241, 다른 작업과 세션 기록과 검사 부산물 260, 백업 12, user_checks.json, user_rules.json 2)은 P5 변경으로 세지 않음

## 반영 뒤 재측정

- 2026-12-04 12:09:16 git status 46,404줄, 시작 뒤 123줄. 백업 커밋 쪽 434건 나눔 같음. 결과 p5_outside_after.json, p5_commit_after.json
- P5 변경 39건 = changed_files 합 39건, 차이 0건, 빠진 파일 0
- 늘어난 3줄: p5/changed_outside.md, p5/git_same.md(결과 폴더 안), .vibe/orch 1줄. 그 밖 묶음 줄 수 반영 전과 같음

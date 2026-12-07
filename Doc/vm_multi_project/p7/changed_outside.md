# VM 멀티 프로젝트 P7 결과 폴더 밖 변경 판정

- 개선안 20261204230940_SELF, BATCH JOB B20261202_110738xxxxxx 항목 23
- 시작 기준: BATCH 범위 확정 2026-12-04 23:03:12. 수정 시각이 이 뒤인 파일을 시작 뒤 변경으로 셈
- 반영 전 측정: 2026-12-05 13:12:06 git status --porcelain -uall 50,670줄, 이 중 시작 뒤 970줄. 측정 8.6초
- 시작 뒤 커밋 0건(git log --since 2026-12-04 23:03:12)
- 대조 스크립트: %TEMP%\p7_outside\ p7_outside.py, p7_who.py, p7_gitcmp.py(저장소 밖, git 쓰기 명령 없음). p6_outside.py 를 복사해 시작 시각, 결과 폴더, 대상 개선안만 바꾸고 SAMWON .git 파일 읽기를 더함. 결과 p7_outside_before.json
- 대상 개선안 28개: 항목 1~22, 27~32. 항목 23 은 이 판정이고 항목 24~26(REPORT.md, 문장 규칙 검사, GATE_PASS)은 아직 반영 전이라 뺌
- P7 변경 = 대상 개선안 changed_files 에 있는 파일. .vibe/orch, 세션 기록, 다른 작업, 검사 부산물, 백업은 따로 적고 판정에서 뺌
- 결과 폴더 = Doc/vm_multi_project/p7
- 한계 1: 시작 전에 이미 M 이던 파일은 수정 시각으로만 셈
- 한계 2: .gitignore 대상은 git status 에 없음. changed_files 에 있는 .gitignore 대상 2건은 파일 수정 시각으로 따로 확인함
- 한계 3: 반영 세션 로그 대조는 Edit, Write 도구 기록만 셈. 세션이 돌린 스크립트가 쓴 파일은 Bash 명령 문구로만 확인함

## 시작 뒤 변경 970건 나눔

| 묶음 | git status |
|---|---|
| p7 결과 폴더 | 56 |
| P7 밖 변경(개선안 changed_files) | 35 |
| .vibe/orch | 521 |
| 다른 작업 개선안 changed_files | 0 |
| VMA, VMU 세션 기록, 작업 고르기 목록(.vibe/history, .vibe/prompt_catalog, .vibe/jobs) | 337 |
| 그 밖(P7 기록 누락 3, 다른 세션 6, 검사 부산물과 VMO 기록 8) | 17 |
| 백업(.bak) | 4 |
| user_checks.json, user_rules.json | 0 |
| 합 | 970 |

- 13:12:06 측정에 이 파일과 git_same.md 는 아직 없음. 반영 뒤 재측정 값은 끝 절
- 지금 다른 작업이 고치는 .claude/hooks/attach-context.ps1(VMO 반영 20261201113001_SELF)은 시작 뒤 수정 없음

## P7 변경 파일 = 개선안 changed_files 합

- 대상 개선안 28개 changed_files 합 60건(경로 기준, 중복 제거, 저장소 밖 0) = p7 밖 35건 + p7 폴더 25건
- p7 밖 35건 = git status 시작 뒤 35건. changed_files 에만 있는 파일 0건, 변경에만 있는 파일 0건
- p7 폴더 25건 = git status 23건 + .gitignore 대상 2건(tobefacts/_check.log 11:31:57, tobefacts/_run.log 11:31:56, .gitignore 78행 '**/*.log'). 2건 파일 있음, 수정 시각 시작 뒤
- superseded 6개(230924, 230926, 230928, 230931, 230933, 230937)의 changed_files 도 합에 넣음. 대체한 안이 같은 파일을 다시 적었고 230924 의 crosscheck_pb.py 만 대체 안 20261205000542_SELF changed_files 에 없음

### changed_files 에 없는 P7 변경 34건(기록 누락)

| 파일 | 건수 | 수정 시각 | 쓴 세션 | 개선안 targets |
|---|---|---|---|---|
| tools/packs/asis-lang/powerbuilder/parser/factpack.js | 1 | 10:17:59 | 230921 반영 세션 로그 31개 중 다수의 Write | 230921 targets 'parser/factpack.js (신규)' |
| tools/packs/asis-lang/powerbuilder/fixtures/synth/d_synth_release_2025.srd | 1 | 10:40:19 | 2026-12-05T10-38-31_claude_orch.log Write | 230925 targets 'fixtures/ (신규)' |
| tools/packs/asis-lang/powerbuilder/fixtures/synth/truncated_dw_cm_check_list_010.srd | 1 | 10:39:52 | 같은 로그의 node -e 명령(real/dw_cm_check_list_010.srd 를 잘라 씀) | 230925 targets 'fixtures/ (신규)' |
| Doc/vm_multi_project/p7/factpack/ 화면 3개 폴더 CSV 30개, _gen_summary.json | 31 | 11:05:45 | 2026-12-05T11-02-55_claude_orch.log(230926 첫 시도)의 node _gen.js | 230926 targets 'p7/factpack/ (신규)' |

- 230921 결과 note: 'factpack.js 가 이번 세션 시작 전에 있었고 수정 없음'. 같은 안의 앞 시도들이 쓴 파일이라 마지막 시도 changed_files 가 0건으로 남음
- 230926 결과 note: '11:05 이전 시도가 만든 화면 폴더 CSV 30개는 다시 생성한 결과와 같아 그대로 둠'. changed_files 는 _check_result.json 1건
- 10-38-31 로그를 history 에 적은 개선안은 없음. 230925 history 로그 10-43-46 이 두 srd 의 sha1 을 읽고 manifest.json 에 적음
- 34건이 해당 개선안 targets 안. 범위 밖 파일 변경 0건

### 개선안별 changed_files

| 개선안 | 상태 | changed_files | 반영 세션 Edit, Write 중 changed_files 밖 저장소 파일 |
|---|---|---|---|
| 230915_SELF | applied | 1 | 0 |
| 230916_SELF | applied | 1 | 0 |
| 230919_SELF | applied | 2 | 0 |
| 230920_SELF | applied | 2 | 0 |
| 230921_SELF | applied | 0 | 1(factpack.js, 기록 누락 표) |
| 230923_SELF | applied | 1 | 0 |
| 230924_SELF | superseded | 2 | 0 |
| 230917_SELF | applied | 2 | 0 |
| 230925_SELF | applied | 2 | 0 |
| 230926_SELF | superseded | 1 | 2(factpack/_check.py, _gen.js, VMO 가 .bak_failed_20261204230926_SELF 로 이름 바꿈) |
| 230927_SELF | applied | 1 | 0 |
| 230928_SELF | superseded | 3 | 0 |
| 230931_SELF | superseded | 3 | 0 |
| 230929_SELF | applied | 14 | 1(tobefacts/_diff_cols.py, 지금 없음) |
| 230930_SELF | applied | 4 | 0 |
| 230932_SELF | applied | 4 | 0 |
| 230933_SELF | superseded | 3 | 0 |
| 230934_SELF | applied | 3 | 0 |
| 230937_SELF | superseded | 1 | 0 |
| 230936_SELF | applied | 1 | 0 |
| 230938_SELF | applied | 1 | 0 |
| 230939_SELF | applied | 6 | 0 |
| 233833_SELF | applied | 3 | 0 |
| 233642_SELF | applied | 3 | 0 |
| 233545_SELF | applied | 3 | 1(.tmp_rv/extract.py, 지금 없음) |
| 000542_SELF | applied | 1 | 2(.vibe/orch/tmp/cc0542/scan.py 남아 있음, crosscheck_pb.py 는 230924 changed_files) |
| 112606_SELF | applied | 2 | 0 |
| 124735_SELF | applied | 1 | 0 |

- 개선안 번호는 날짜 뒤 6자리. 230915~233833 은 20261204, 000542~124735 는 20261205
- 반영 세션 로그 전부 읽음. 없는 로그 0
- 세션 Bash, PowerShell 명령 중 git add, commit, push, fetch, pull, reset, checkout, config 0건

## 그 밖 변경(P7 변경 합 밖, 17건)

| 파일 | 수정 시각 | 근거 |
|---|---|---|
| tools/packs/asis-lang/powerbuilder/parser/factpack.js | 10:17:59 | P7 기록 누락(위 표) |
| tools/packs/asis-lang/powerbuilder/fixtures/synth/ srd 2개 | 10:39:52, 10:40:19 | P7 기록 누락(위 표) |
| tools/Harness/harness.json | 10:33:57 | 세션 0af975be, VMU 로그 2026-12-05T10-17-29_claude_wb1.log 의 AI 한도 설정 작업 |
| tools/VibeManager/orch-agent.js, test/t_orch_ailimit.js | 10:33:57, 10:34:10 | 같은 VMU 로그, 세션 d352ef74 Edit |
| tools/VibeManager/orch-consult.js | 10:34:37 | 세션 0af975be Edit |
| tools/VibeManager/test/t_wave_early_close.js | 09:54:16 | VMU 로그 09-49-51 이 %TEMP%\vmacheck\stage_1205 사본을 고침. 저장소 파일 쓴 명령 미확인 |
| tools/Harness/gate_baseline.tsv | 10:37:47 | 종료 게이트 기준선. 쓴 명령 미확인, 세션 d352ef74 끝 10:37:50 과 같은 분 |
| Doc/verify/_llm_usage.csv, Doc/verify/_PROMPT_CATALOG/llm_usage.csv | 10:38:01 | 작업 고르기 AI 사용량 기록. .vibe/prompt_catalog/ai_fix.json 과 같은 시각 |
| tools/Harness/plan_state.json | 11:46:07 | P7 반영 세션들의 plan_state.py set 호출. 마지막 쓴 세션 미확인 |
| Doc/verify/_engine_selfcheck.json | 13:03:15 | 230939 게이트 2 실행. gate2_selfcheck.txt 와 같은 시각 |
| Doc/_doc_style/sp-first.md.style.csv | 04:19:19 | 230932 반영 세션 doc_style.py 검사 결과 |
| Doc/_doc_style/count_compare.md.style.csv | 12:07:44 | 230927 반영 세션 doc_style.py 검사 결과 |
| tools/VibeManager/CHANGELOG.md | 13:06:55 | VMO 반영 기록 |
| tools/VibeManager/WORKLOG.md | 12:54:31 | VMO 기록. 쓴 명령 미확인 |

- 다른 세션 6건(harness.json, orch-agent.js, t_orch_ailimit.js, orch-consult.js, t_wave_early_close.js, gate_baseline.tsv)은 P7 개선안 targets 밖이고 P7 반영 세션 Edit, Write 기록 0건
- 백업 4건: orch-improve.js, t_wave_early_close.js 의 .bak_20261205_self1153(112606 반영 전 VMO 백업), fixtures/manifest.json 의 .bak_failed_20261204230925_SELF, tanstack-table-v8/fixtures/samwon_screen.html 의 .bak_failed_20261204230930_SELF
- p7 폴더 56건 = changed_files 23 + 기록 누락 31 + VMO 백업 2(factpack/_check.py, _gen.js 의 .bak_failed_20261204230926_SELF)
- .vibe/orch 521건은 VMO 상황 기록, 개선안, 사건 파일. 000542 반영 세션이 쓴 .vibe/orch/tmp/cc0542/scan.py 포함
- 세션 기록 묶음 337건은 VMA, VMU 대화 기록과 작업 고르기 캐시
- 다른 작업 개선안 changed_files, user_checks.json, user_rules.json 은 시작 뒤 수정 0건

## 판정

- 개선안 changed_files 합 60건 = git 기준 P7 변경 60건(p7 밖 35, p7 폴더 25). 차이 0건
- changed_files 에 없는 P7 변경 34건(p7 밖 3, p7 폴더 31)은 230921, 230925, 230926 기록 누락이고 파일 변경은 각 개선안 targets 안
- P7 반영 세션이 개선안 targets 밖 저장소 파일에 남긴 변경 1건(.vibe/orch/tmp/cc0542/scan.py, VMO 기록 폴더 안 임시 스크립트)
- 그 밖 14건(다른 세션 6, 검사 부산물과 VMO 기록 8), .vibe/orch 521, 세션 기록 337, 백업 4 는 P7 변경으로 세지 않음

## 반영 뒤 재측정

- 2026-12-05 13:14:57 git status 50,672줄, 시작 뒤 972줄, 시작 뒤 커밋 0건. 측정 8.9초. 결과 p7_outside_after.json, 비교 p7_cmp_after.py
- changed_files 합 60건 = git 기준 P7 변경 60건(p7 밖 35, p7 폴더 25). 차이 0건
- 늘어난 2줄: p7/changed_outside.md, p7/git_same.md(결과 폴더 안). 그 밖 묶음 파일 목록 반영 전과 같음(.vibe/orch 521, 세션 기록 337, 그 밖 17, 백업 4, p7 폴더 56)
- Git 설정 파일 5개 sha256, 수정 시각, project.json git 항목, remotes, HEAD, FETCH_HEAD 기록 반영 전과 같음. P7 반영 세션 git 쓰기 명령 0건
- 문장 검사 수정 뒤 13:15:52 다시 잼(p7_outside_after.json 을 이 값으로 덮어씀): 시작 뒤 973줄. 13:14:57 대비 늘어난 1줄은 VMO 사건 파일 .vibe/orch/incidents/20261205_131504_R18_ALL.json. changed_files 합 60 = P7 변경 60, 차이 0건, 커밋 0건

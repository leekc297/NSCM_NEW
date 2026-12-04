# VM 멀티 프로젝트 P4 결과 폴더 밖 변경 판정

- 개선안 20261202234733_SELF_2, BATCH JOB B20261202_110738xxx 항목 25(요청 번호 29)
- 시작 기준: BATCH 범위 확정 2026-12-02 23:41:06. 시작 전 git status 기록이 없어 끝 git status 줄 중 수정 시각이 23:41:06 이후인 줄을 시작 뒤 변경으로 셈
- 끝: 2026-12-03 03:57:41 git status --porcelain -uall 48,943줄, 이 중 수정 시각 23:41:06 이후 772줄
- 대조 스크립트: %TEMP%\p4_outside\p4_outside.py(저장소 밖, git 쓰기 명령 없음). 결과 p4_outside_before.json
- 대상 개선안 24개: 항목 1~24(20261202234718_SELF ~ 234733_SELF). 항목 25 는 이 판정이라 changed_files 없음
- P4 변경 = 대상 개선안 changed_files 에 있는 파일만 셈. 다른 세션, .vibe/orch, user_checks.json, user_rules.json, 검사 부산물은 따로 적음
- 한계 1: 시작 전에 이미 M 이던 파일은 수정 시각으로만 셈
- 한계 2: .gitignore 대상(*.log 등)은 git status 에 없어 세지 않음
- 결과 폴더 = Doc/vm_multi_project/p4

## 772줄 나눔

| 묶음 | 줄 |
|---|---|
| p4 결과 폴더 | 76 |
| P4 밖 변경(개선안 changed_files) | 179 |
| .vibe/orch | 490 |
| 백업(.bak) | 2 |
| 다른 세션, VMO 기록, 검사 부산물 | 25 |
| user_checks.json, user_rules.json | 0 |

- 03:57:41 p4 결과 폴더 76줄에 이 파일과 git_same.md 는 아직 없음. 반영 뒤 재측정 값은 끝 절

## P4 변경 파일 = 묶음 원장 파일 합

- 대상 개선안 24개 changed_files 합 386건(파일 경로 기준, 중복 제거) = p4 폴더 24건 + p4 밖 362건
- p4 밖 362건 중 183건은 묶음1(검증 도구, 항목 7~9 의 234723_SELF_2, 234724_SELF, 234725_SELF). 02:00:11 게이트 1 실패 처리로 p4/B1/ledger.json 사본으로 되돌림(B1/revert.json 되돌린 파일 183개). 지금 변경 없음
- 묶음 원장 합 = p4 밖 362건 - 되돌린 183건 = 179건
- git status 시작 뒤 P4 밖 변경 179건. 묶음 원장 합에만 있는 파일 0건, git status 에만 있는 파일 0건, 묶음 원장 합 중 git status 에 없는 파일 0건
- p4/B1/ledger.json 212개 중 지금 원장과 다른 파일 18개. 18개는 묶음6 최상위 도구(234729_SELF, tools/Harness/*.js 등) changed_files. 묶음1 변경 남은 파일 0

### 개선안별 P4 밖 변경

| 개선안 | 묶음 | 파일 |
|---|---|---|
| 234719_SELF | 해석기 Python | 1 |
| 234719_SELF_2 | 해석기 JS, 시험 | 3 |
| 234719_SELF_2, 234730_SELF | vibe-ctx.js | 1 |
| 234726_SELF | 묶음2 E2E 설정 | 5 |
| 234727_SELF | 묶음2 E2E lib | 40 |
| 234727_SELF_2 | 묶음3 AsisLive | 28 |
| 234728_SELF | 묶음4 DbConn | 5 |
| 234728_SELF_2 | 묶음5 Docs | 12 |
| 234729_SELF | 묶음6 tools/Harness 최상위 | 18 |
| 234730_SELF | 묶음6 VM 코드 | 26 |
| 234730_SELF, 234731_SELF | extension.js | 1 |
| 234731_SELF | package.json, t_wb_load.js | 2 |
| 234731_SELF_2 | 묶음6 그 밖 폴더 | 36 |
| 234718_SELF_2, 234722_SELF, 234730_SELF_2, 234731_SELF_2 | Doc/verify/_TWO_SCREENS_DECISIONS.md | 1 |

- 합 179. 개선안 번호는 20261202 뒤 6자리
- 234727_SELF changed_files 41건 중 1건은 p4/B2/lib_rows.csv(결과 폴더 안)

### changed_files 기록 2건: 경로 아닌 항목

- 234725_SELF_2(항목 10, 상태 apply-failed) changed_files 에 'Doc/vm_multi_project/p4/B1/gate1.json, gate1_run_all.txt, summary.json, revert.json, STOP (게이트 도구가 작성)', 'tools/Harness/verify/ 183파일 (게이트 도구가 실패 처리로 원장 사본 복원)' 2줄이 있음
- 앞 줄은 결과 폴더 안. 뒷 줄 183파일은 위 되돌린 183건과 같고 지금 변경 없음. 판정에 영향 없음

## p4 결과 폴더 76줄

- changed_files 중 p4 폴더 24건: git status 22건. 2건 차이
- p4/b1_verify/REPORT.md: 항목 10 실패 처리로 REPORT.md.bak_failed_20261202234725_SELF_2 로 바뀜
- p4/b1_verify/gates_run.log: 파일 있음(02:00). .gitignore 78줄 **/*.log 대상이라 git status 에 없음
- changed_files 밖 54줄: p4_bundle.py 가 만든 B1 아래 파일과 backup 사본, 묶음별 _b2~_b6o, _w9 측정 스크립트와 전후 값, targets_summary.md.bak_failed_20261202234718_SELF. 결과 폴더 안이라 판정에 영향 없음

## 그 밖 변경(P4 산출 아님)

| 묶음 | 줄 | 근거 |
|---|---|---|
| .vibe/orch | 490 | VMO 자체 기록 |
| tools/VibeManager/CHANGELOG.md, WORKLOG.md | 2 | VMO 반영 기록(03:53:36, 03:13:50) |
| 자비스 모드 작업 | 2 | tools/VibeManager/orch-jarvis.js(00:20:24), test/t_log_retention.js(00:29:45). 대상 개선안 changed_files 에 없음 |
| Doc/recon 대사표 | 5 | index.html, 대사표.md, 대사표_SP.csv, 대사표_시트.csv, 대사표_화면.csv(03:24:41~03:24:43). 대상 개선안 changed_files 에 없음 |
| .vibe/b6_* 묶음6 측정 부산물 | 11 | b6_before, b6_after, b6_after2 의 runall, summary, wv 9개와 b6_value.js, b6_verify.js(02:50:02~02:57:30) |
| Doc/_doc_style 문장 규칙 검사 결과 | 3 | extension.js.style.csv, orch-jarvis.js.style.csv, targets_summary.md.style.csv |
| Doc/verify 검사 결과 | 2 | _engine_selfcheck.json(01:54:54, 묶음1 게이트 2), _llm_effect.csv(01:38:19) |

- user_checks.json, user_rules.json 시작 뒤 수정 0줄
- orch-jarvis.js 는 ?? 상태. 메모리 기록상 12-02 자비스 모드 작업 파일이고 P4 targets 에 없음
- t_log_retention.js 를 쓴 작업은 미확인. 대상 개선안 24개 changed_files 에 없음
- Doc/recon 5개는 03:24 개선안 20261202234731_SELF_2 확인 중 recon.js --help 실행이 씀. 대상 개선안 24개 changed_files 에 없음

## 백업(.bak) 2줄

| 파일 | 수정 시각 | 작업 |
|---|---|---|
| Doc/verify/_TWO_SCREENS_DECISIONS.md.bak_20261203_self0103 | 01:00:55 | VMO 반영 전 백업 |
| tools/VibeManager/extension.js.bak_20261203_self0307 | 02:52:43 | VMO 반영 전 백업 |

## 판정

- P4 변경 179건 = 묶음 원장 합 179건. 차이 0건
- 묶음1 183건은 되돌려 지금 변경 0. 항목 10 은 사람 판단 대기
- 그 밖 517줄(.vibe/orch 490, 백업 2, 다른 세션과 VMO 기록과 검사 부산물 25)은 P4 변경으로 세지 않음

## 반영 뒤 재측정

- 2026-12-03 03:59:07 git status 48,945줄, 시작 뒤 774줄. 결과 p4_outside_after.json
- P4 변경 179건 = 묶음 원장 합 179건, 차이 0건, 빠진 파일 0
- 늘어난 2줄: p4/changed_outside.md, p4/git_same.md. 2건 결과 폴더 안. 그 밖 묶음 줄 수 반영 전과 같음

## 다시 판정 재측정

- 2026-12-04 07:44:14 git status 56,649줄, 시작 뒤 7,209줄. 결과 %TEMP%\p4_outside\p4_outside_regate.json(개선안 20261204035313_SELF)
- 묶음 원장 합 362(도구 집계), git status 에 보이는 P4 변경 86, 원장 밖 P4 변경 0
- 원장에 있고 git status 에 없는 276건은 백업 커밋 403a1d74e(2026-12-03 09:52:57) 변경 목록에 276건 있음
- user_checks.json, user_rules.json 은 2026-12-04 04:26:22 수정. P4 개선안 changed_files 밖이고 P4 마무리 뒤 수정

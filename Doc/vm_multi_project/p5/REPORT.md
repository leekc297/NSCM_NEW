# VM 멀티 프로젝트 P5 REPORT

- BATCH JOB B20261202_110738xxxx, 항목 19개, 범위 확정 2026-12-04 08:01:29
- 작성 2026-12-04 12:13, 개선안 20261204080753_SELF(항목 17)
- 요청: VM 멀티 프로젝트 P5 팩 구분(NSCM)
- 완료 조건: 게이트 1~6, 팩 selftest(플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md 500줄). 게이트 기준 443~450줄. GATE_PASS 는 게이트 1~6 통과 때만 작성, 게이트 7 은 사용자 확인 대기(같은 플랜 530~531줄)

## 판정

- 2026-12-04 12:30 p5/GATE_PASS 작성. 게이트 1~6, 팩 selftest, 결과 폴더 밖 변경, Git 동작 차이 통과(근거는 'GATE 판정' 절)
- 게이트 7 은 사용자 확인 대기
- P6 는 p5/GATE_PASS 가 있어 시작할 수 있음

## 1. 선행 조건

- Doc/vm_multi_project/p4/GATE_PASS 있음. 첫 줄 '2026-12-04 07:46 P4 GATE_PASS 다시 판정 통과'

## 2. 구현 항목

| 순서 | 개선안 | 내용 | 상태 |
|---|---|---|---|
| 1 | 080740_SELF | 계약 정의 tools/packs/contract_v1.json | 반영 |
| 2 | 080741_SELF | 팩 소속 목록 pack_members.csv, 팩 이름 정규화 pack_name_map.csv | 반영 |
| 3 | 080750_SELF_2 | 결정 목록 L1~L5 | 반영 |
| 4~10 | 080741_SELF_2, 080742~080747_SELF | 팩 7개 pack.json, 계약 감쌈, selftest | 반영 |
| 11 | 080747_SELF_2 | 맥락 해석기 팩 목록 함수(JS, PY) | 반영 |
| 12 | 080748_SELF | VMO 점검 S10, S16, 감시 R6, R13 감쌈 | 18번이 대신함 |
| 13 | 080749_SELF | 팩 selftest 일괄 실행 tools/packs/selftest_all.js, 결정 N1 | 반영 |
| 14 | 080750_SELF | check-work-mode.ps1 팩 경유 초안 hook_drafts/check-work-mode.draft.md(적용 안 함) | 반영 |
| 15 | 080751_SELF | 게이트 1~6 측정 | 19번이 대신함(게이트 1, 6, selftest 만) |
| 16 | 080752_SELF | 결과 폴더 밖 변경, Git 동작 차이 | 반영 |
| 17 | 080753_SELF | 이 보고서 | 이번 반영 |
| 18 | 105005_SELF | 12번 다시 반영(BE 팩 자기 시험의 S10 문구 읽기를 실행 값으로) | 반영 |
| 19 | 111245_SELF | 팩 selftest, 게이트 6, 게이트 1 기록 | 반영 |

- 개선안 번호는 20261204 뒤 6자리
- 사람 결정 1건(check-work-mode.ps1 팩 경유 적용)은 권장안대로 초안만 둠. 적용은 P9 이동 때

## 3. 게이트 표

| 게이트 | 값 | 측정 시각 | 출처 파일 | 판정 |
|---|---|---|---|---|
| 팩 selftest | 팩 7/7 통과, 종료 코드 0, 33.5초 | 11:58:47~11:59:20 | pack_selftest.json | 통과 |
| 1 VM 시험 run_all.js | 파일 219/219, PASS 5148, FAIL 0, 종료 코드 0, 116.7초 | 11:59:27~12:01:23 | gate1_run_all.txt 1~5줄 | 통과 |
| 2 engine_selfcheck.py, inventory_check.py | 종료 코드 0, 0, 검사 10종 0건(신규 0), selftest JS 49개, PY 100개 | 12:25:51~12:27:32 | gate2_selfcheck.txt 1~3줄 | 통과 |
| 3 paths() 전후 비교 | 3경우 키 33, 종전 계산 대비 차이 0, 기준 대비 rulesDir 1키 차이로 종료 코드 1(파일 pass false), P5 원인 차이 0 | 12:27:35 | gate3_paths.json diff_keys, p5_cause_diff | 통과(P5 밖 차이) |
| 4 Fact Pack 재생성 해시(SCP0005, DMF0042, SSP0014) | 재생성 종료 코드 0, 생성 77개 기준과 같음, 다름 0, 기준에 없는 생성 0, 지금 폴더 다름 2(P5 밖) | 12:27:47~12:28:41 | gate4_factpack.json pass | 통과 |
| 5 원장 재생성 행 비교(같은 3화면) | 1357, 2685, 1068행, 2회 행 차이 0, P4 행 수와 차이 0, verify_ledger.csv sha256 전후 같음 | 12:28:52~12:29:13 | gate5_ledger.json pass | 통과 |
| 6 룰, hook, 프롬프트 목록 이름과 해시 | 비교 280, 이름 차이 3, 해시 차이 11. P5 원인 이름 차이 0, 해시 차이 0, 해석기와 디스크 불일치 0 | 11:59:22, 1.2초 | gate6_assets.json verdict | 통과 |
| 결과 폴더 밖 변경 | P5 변경 39건 = 개선안 changed_files 합 39건, 차이 0 | 12:05:39, 다시 잼 12:09:16 | changed_outside.md 판정 절 | 통과 |
| Git 동작 차이 | git 설정 값 차이 0, project.json git 항목 d698f1c69556ae7c 같음, P5 반영 세션 push, fetch, 커밋 0 | 12:05:39, 다시 잼 12:09:16 | git_same.md | 통과 |
| 7 NSCM 화면 1개 CheckList 판정 건수 전후 | 미측정 | 없음 | 없음 | 사용자 확인 대기 |

- 측정 일자는 전부 2026-12-04
- 게이트 1 은 구현 항목 1~14, 18 반영 뒤에 잼
- 게이트 2~5: 080751_SELF 반영 세션이 11:08:41 백그라운드로 띄웠으나 세션 종료로 끊김. 122402_SELF 가 12:25~12:29 python -u %TEMP%\p5_gates\p5_gates.py 2, 3, 4, 5 로 게이트마다 1번씩 잼(게이트 5 는 백그라운드 1회, 로그 %TEMP%\p5_gates\g5.log)

### 게이트 6 차이 원인

- 이름 차이 3건, 해시 차이 9건은 P4 다시 판정(07:44:07) 때 이미 있던 차이
- 해시 차이 2건은 P5 시작 뒤 수정이고 P5 개선안 changed_files 밖
- 해석기 vibe-ctx.js 는 P5 변경 파일(10:12:17 수정)이고 해석기 원인 해시 차이 0

### 팩 selftest 팩별 값

| 팩 | 축 | 시험 | 빈 키 | 확인 못 한 계약 |
|---|---|---|---|---|
| csharp-winforms | asisLang | selftest.py | 없음 | 없음 |
| mssql | asisDb | selftest.py | skills, members | 없음 |
| react18-nscm | tobeFe | selftest.js | members | 없음 |
| wijmo-flexgrid | tobeGrid | selftest.js | skills, requires, members | 없음 |
| springboot35-mybatis | tobeBe | selftest.js | requires, members | genGate.scaffold, check |
| oracle19c | tobeDb | selftest.py | members | 없음 |
| db-first | devMode | selftest.js | skills | 없음 |

- 빈 키는 결정 N1(skills, requires, members 없음 = 실패 아님)에 따라 통과로 셈
- 팩마다 빠진 소속 파일 0

## 4. 결정 목록

- Doc/verify/_TWO_SCREENS_DECISIONS.md 340줄 L1~L5(팩 폴더 tools/packs/<축>/<이름>, 계약 파일 contract_v1.json, playwright 는 CORE 시험 도구, 섞인 파일은 주 팩과 보조 팩, selftest 는 DB 접속과 화면 실행 없이), 361줄 N1(pack.json 빈 키 처리)

## 5. GATE 판정

- 판정 2026-12-04 12:30, 개선안 20261204122402_SELF. GATE_PASS 작성
- 실행 전 확인: 12:26 python 프로세스 0개. CheckList, 검증 실행 없음
- 다시 확인: 팩 selftest(pack_selftest.json exit 0, 7/7), 게이트 1(gate1_run_all.txt 3줄 FAIL 0), 게이트 6(gate6_assets.json verdict pass true) 값과 시각이 3절 표와 같음
- 결과 폴더 밖 변경 12:29:18 다시 잼. 대상 개선안에 항목 17(080753_SELF)을 더함(18, 19 는 12:09:16 측정에 있음). 결과 %TEMP%\p5_outside\p5_outside_gate.json
- P5 밖 변경 33건 = changed_files 합 33건(git status 1, 백업 커밋 32). 차이 0
- git status 시작 뒤 줄 123 → 159. 늘어난 36줄 = .vibe/orch 27, p5 결과 폴더 6(REPORT.md, REPORT.md.bak_20261204_self1225, 게이트 2~5 결과 4), 결과 폴더 밖 3(tools/VibeManager/WORKLOG.md VMO 기록, Doc/verify/_engine_selfcheck.json, Doc/_doc_style/git_same.md.style.csv). 줄어든 줄 0
- Git 설정 값 12:09:16 대비 차이 0, project.json git sha256 같음, 원격 기록 같음. NSCM .git/config 수정 시각 12:24:04 는 gk- 줄만 바뀜(줄 수 2 → 2)
- p1 결과 파일 paths_after.json, paths_diff.json 수정 시각 2026-12-02 14:39:01, sha256 이 게이트 3 기록과 같음

| 실패 항목 | 나눔 | 근거 |
|---|---|---|
| 게이트 3 3경우 종료 코드 1 | 다른 작업 | p1_paths_diff.js 154줄은 종전 계산 차이와 기준 대비 환경 밖 차이 합이 1 이상일 때 1. 종전 계산 차이 0, 기준 대비 rulesDir 1키뿐. 원인 개선안 20261202120659_SELF, P4 GATE_PASS 4줄과 같음 |
| 게이트 4 지금 폴더 다름 2개 | 다른 작업 | DMF0042 edit_expect.csv, lock_rules.csv 수정 00:24:44(P5 시작 08:01:29 전), P5 changed_files 밖 |
| Doc/verify/_engine_selfcheck.json 12:27:32 수정 | 검사 도구 부산물 | 게이트 2 engine_selfcheck.py 끝 시각과 같음 |
| Doc/_doc_style/git_same.md.style.csv | 검사 도구 부산물 | doc_style.py 결과 csv |

- P5 결과 결함 0건

## 6. 남은 항목

- 게이트 7 사용자 CheckList 실행

# VM 멀티 프로젝트 P7 REPORT

- BATCH JOB B20261202_110738xxxxxx, 항목 32개, 범위 확정 2026-12-04 23:03:12
- 작성 2026-12-05 13:19, 개선안 20261204230941_SELF(항목 24)
- 요청: VM 멀티 프로젝트 P7 SAMWON 팩
- 완료 조건: 파서 교차검증 차이 0, 화면 3개 Fact Pack, 기존 산출물(samwon_func_spec.json)과 건수 대조. 플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md 502줄. 게이트 1~6 은 P6 과 같은 기준. GATE_PASS 는 항목 26(20261204230944_SELF)에서 판정, 게이트 7 은 사용자 확인 대기

## 판정

- 이 보고서 작성 때 p7/GATE_PASS 없음(13:18:34 폴더 목록)
- 화면 3개 Fact Pack, 건수 대조, 게이트 1, 2, 4, 5, 6 결과 파일 pass true
- 교차검증 결과 차이 1,977행(파일 526개). 원인 분류 안 된 행 0. 플랜 문구 '차이 0'은 충족하지 않음. 원인 분류만으로 통과로 볼지는 항목 26 판정 대상
- 게이트 3 결과 파일 pass false. 3경우 종료 코드 1, 원인 rulesDir 1키(P6 게이트 3 과 같은 차이), P7 원인 차이 0
- 팩 selftest 종료 코드 1, 13팩 중 7팩 ok. 새 팩 6개 ok false 원인은 판정기(tools/packs/selftest_all.js:75)가 축마다 팩 1개만 받는 것. 보완 개선안 20261204233547_SELF 는 추가 항목(마무리 뒤 일괄)에 있음
- 결과 폴더 밖 변경 차이 0, Git 동작 차이 0, SAMWON 저장소 변경 0
- 게이트 7 은 사용자 확인 대기

## 1. 선행 조건

- Doc/vm_multi_project/p6/GATE_PASS 있음(2026-12-04 22:57 작성)

## 2. 구현 항목

| 순서 | 개선안 | 내용 | 상태 |
|---|---|---|---|
| 1 | 230915_SELF | 결정 목록 P7-1~P7-5 | 반영 |
| 2 | 230916_SELF | PowerBuilder Fact Pack 확장 열 정의(factpack_ext.json) | 반영 |
| 3~5 | 230919, 230920, 230921_SELF | 구현 A: srd 해석기, PowerScript 객체와 SQL 해석기, 상속 해석과 Fact Pack CSV 출력 | 반영 |
| 6 | 230923_SELF | 구현 B: Python 독립 파서 parser_py/pb_parse.py | 반영 |
| 7 | 230924_SELF | 교차검증 도구 | 30번이 대신함 |
| 8 | 230917_SELF | powerbuilder 팩 pack.json, contract.js | 반영 |
| 9 | 230925_SELF | 판 지원 시험(5, 8, 10.5, 2025 합성), fixtures/manifest.json | 반영 |
| 10 | 230926_SELF | 화면 3개 Fact Pack 생성 | 반영 |
| 11 | 230927_SELF | samwon_*.json 건수 대조 | 반영 |
| 12, 13, 17 | 230928, 230931, 230933_SELF | react19-vite-tailwind, express-mssql, tobe-db mssql 팩 | 29, 28, 27번이 대신함 |
| 14 | 230929_SELF | SAMWON TO-BE 사실 추출 시험 출력(p7/tobefacts) | 반영 |
| 15 | 230930_SELF | tanstack-table-v8 프로브 팩 | 반영 |
| 16 | 230932_SELF | sp-first 개발 방식 팩 | 반영 |
| 18 | 230934_SELF | 새 팩으로 기대값이 바뀌는 기존 시험 3개 조정 | 반영 |
| 19 | 230937_SELF | 팩 selftest 전체 실행 기록 | 32번이 대신함 |
| 20 | 230936_SELF | TO-BE 구성 후보 SAMWON 형 갱신 | 반영 |
| 21 | 230938_SELF | SAMWON 저장소 무변경 확인 | 반영 |
| 22 | 230939_SELF | 게이트 1~6 측정 | 반영 |
| 23 | 230940_SELF | 결과 폴더 밖 변경, Git 동작 차이 | 반영 |
| 24 | 230941_SELF | 이 보고서 | 이번 반영 |
| 25 | 230943_SELF | 문장 규칙 검사 | 반영 전 |
| 26 | 230944_SELF | GATE_PASS 판정 | 반영 전 |
| 27~29 | 233833, 233642, 233545_SELF | tobe-db mssql, express-mssql, react19-vite-tailwind 팩 검증 기대값 정정 | 반영 |
| 30 | 000542_SELF | 교차검증 도구와 전체 실행, 차이 원인 분류 | 반영 |
| 31 | 112606_SELF | 게이트 반영 전후 비교에서 시험 소요 초 값 제외 | 반영 |
| 32 | 124735_SELF | 팩 selftest 전체 실행 기록(판정기 보완 전 결과) | 반영 |

- 개선안 번호는 날짜 뒤 6자리. 230915~233833 은 20261204, 000542~124735 는 20261205
- 이미 반영 5건(P6 GATE_PASS, SAMWON 분석 도구 검토, PowerBuilder 표본과 계약 차이 조사, 마법사 PowerBuilder 확장자 인식, TO-BE 분석 tanstack table, express 인식)은 BATCH 목록 11~15줄

## 3. 완료 조건

| 조건 | 값 | 측정 시각 | 출처 파일 | 판정 |
|---|---|---|---|---|
| 파서 교차검증 | 원본 3,864파일(zip 1개 제외), 구현 A(parser/*.js)와 구현 B(parser_py/pb_parse.py) 비교. 차이 1,977행, 차이 있는 파일 526개, 원인 분류 안 된 행 0, 원인 23종. 40.5초 | 10:22:06~10:22:47 | crosscheck.json result, unclassified_rows, causes | 차이 0 미충족(원인 분류 끝) |
| 화면 3개 Fact Pack | w_pr_master_060 821행, w_cm_master_115 368행, w_pr_master_270 649행. 화면마다 CSV 10개, unresolved.csv 0행. 원본 대조 24항목 일치 24, 불일치 0 | 생성 11:05:45, 대조 11:20:23 | factpack/_gen_summary.json, factpack/_check_result.json | 통과 |
| 기존 산출물 건수 대조 | 화면 941 = 941, DW 2,352 = 2,352, 함수 349 = 349, DW SQL 종류 차이 0, SP 호출 곳 43 = 43. SQL 4,213 대 4,198(차이 15, 커서 선언 분류 차이, 더하면 4,213). SP 이름 종 수 12 대 28(기존 도구가 한글 SP 이름을 자름) | 12:20:44~12:21:07 | count_compare.md 1~3절 | 통과(차이 원인 확인) |

- 측정 일자는 전부 2026-12-05

### 교차검증 차이 원인 상위

| 원인 | 행 |
|---|---:|
| C02 단독 CR 줄바꿈: B 는 줄로 세고 A 는 세지 않음 | 728 |
| C42 pbm_ 붙은 이벤트 선언: B 정규식이 받지 않음 | 483 |
| C10a WITH 절 CTE 이름: A 는 표에서 빼고 B 는 표로 셈 | 186 |
| C32 객체 메서드 .open( 호출 | 74 |
| C35 & 로 이어 쓴 문장의 호출 줄 번호 | 74 |
| C04 중첩 블록 주석 | 72 |
| C41 within 없는 type 줄 | 71 |
| 그 밖 16종 | 289 |

- 전체 목록 crosscheck.json causes, cause_codes. 파서 결함 수정은 이번 범위 밖이고 추가 항목으로 남음

## 4. 게이트 표

| 게이트 | 값 | 측정 시각 | 출처 파일 | 판정 |
|---|---|---|---|---|
| 1 VM 시험 run_all.js | 파일 236/236, PASS 5868, FAIL 0, 종료 코드 0, 83.7초. P6 235/235 PASS 5843 대비 실패 파일 0 | 13:00:07~13:01:30 | gate1_run_all.txt 1~8줄 | 통과 |
| 2 inventory_check.py, engine_selfcheck.py | 종료 코드 0, 0. 검사 10종 0건(신규 0), selftest JS 49개, PY 100개(DB 필요 4개 미실행), 104.4초 | 13:01:30~13:03:15 | gate2_selfcheck.txt 1~6줄 | 통과 |
| 3 paths() 전후 비교 | 3경우 키 33, 종전 계산 대비 차이 0, 기준 대비 rulesDir 1키로 종료 코드 1, 1, 1(파일 pass false), P7 원인 차이 0, P6 대비 차이 0 | 13:03:15 | gate3_paths.json diff_keys, p7_cause_diff | P7 원인 차이 0(파일 pass false) |
| 4 Fact Pack 재생성 해시(SCP0005, DMF0042, SSP0014) | 재생성 종료 코드 0, 생성 77개 기준과 같음, 다름 0, 기준에 없는 생성 0, 지금 폴더 다름 2(P7 밖). AsisFacts.exe sha256 P6 와 같음 | 13:03:15~13:04:03 | gate4_factpack.json pass | 통과 |
| 5 원장 재생성 행 비교(같은 3화면) | 1357, 2685, 1068행, 2회 행 차이 0, P6 행 수와 차이 0, verify_ledger.csv sha256 전후 같음 | 13:04:03~13:04:23 | gate5_ledger.json pass | 통과 |
| 6 룰, hook, 프롬프트 목록 이름과 해시 | 비교 280, 이름 차이 3, 해시 차이 11(전부 P6 게이트 6 에 있던 차이). P7 원인 0, 해석기와 디스크 불일치 0, 0.7초 | 13:04:23 | gate6_assets.json verdict | 통과 |
| 결과 폴더 밖 변경 | changed_files 합 60건 = git 기준 P7 변경 60건(p7 밖 35, p7 폴더 25), 차이 0. 기록 누락 34건은 해당 개선안 targets 안 | 13:12:06, 다시 잼 13:15:52 | changed_outside.md 판정 절 | 통과 |
| Git 동작 차이 | git 설정 값 차이 0, project.json git 항목 d698f1c69556ae7c P6 와 같음, P7 반영 세션 push, fetch, 커밋 0 | 13:12:06, 다시 잼 13:14:57 | git_same.md | 통과 |
| SAMWON 저장소 무변경 | 작업 시작 2026-12-02 12:01:52 뒤 추적 파일 변경 0, 새 파일 0, asis_source 변경 0, HEAD 이동 없음 | 12:43:24 | source_untouched.json result PASS | 통과 |
| 7 NSCM 화면 1개 CheckList 판정 건수 전후 | 미측정 | 없음 | 없음 | 사용자 확인 대기 |

- 측정 일자는 전부 2026-12-05
- 게이트 1~6 은 항목 22(230939_SELF)가 구현 항목 반영 뒤에 잼. 실행 전 확인 13:00:07, 프로세스 417개 중 CheckList, 검증 실행 0건(gate3~5 precheck busy 빈 목록)

### 게이트 3, 4, 6 차이 원인

- 게이트 3 rulesDir 1키는 개선안 20261202120659_SELF(package.json rulesDir 기본값) 원인. P6 게이트 3 에 같은 차이(p6_known true). extDir, claude 2키는 환경 차이로 판정에서 뺌
- 게이트 4 지금 폴더 다름 2개: DMF0042 edit_expect.csv, lock_rules.csv 수정 2026-12-04 00:24:44(P7 시작 전), P6 게이트 4 에 같은 차이
- 게이트 6 이름 차이 3건, 해시 차이 11건은 P6 게이트 6 결과에 있던 차이. 해석기 vibe-ctx.js 수정 2026-12-04 20:44:32, P7 변경 파일 아님

## 5. 팩 selftest

| 값 | 측정 시각 | 출처 파일 |
|---|---|---|
| node tools/packs/selftest_all.js 종료 코드 1, 13팩 중 ok 7. NSCM 팩 7개 ok, 새 팩 6개(powerbuilder, sp-first, express-mssql, tobe-db mssql, react19-vite-tailwind, tanstack-table-v8) ok false. 새 팩 6개 각 selftest 종료 코드 0. 36.1초 | 12:49:27~12:50:03 | pack_selftest.json fail_cause, note |

- ok false 원인: selftest_all.js:75 가 축마다 contract_v1.json axes[].nscm 팩 이름 1개만 받음. 오류 문구 예 '축 asisLang 팩 이름 csharp-winforms 과 다름(powerbuilder)'
- 판 지원 2025 는 합성 표본만 시험함(결정 P7-3). 실물 표본은 사용자 결정 대기

## 6. 결정 목록

- Doc/verify/_TWO_SCREENS_DECISIONS.md 498~506줄 P7-1~P7-5(메뉴 소스, 파이프라인, 빌드 설정 Fact Pack 종류 신설 안 함, tobe-db mssql 팩 포함, 2025 형식 합성 표본 시험, 화면 키 = 창 파일명, 표본 화면 3개). 5건 사용자 회신 미확인, 권장안으로 진행
- BATCH 목록 8~10줄 사람 결정 3건: SAMWON DB 접속 정보, PowerBuilder 2025 저장 형식 실표본, 게이트 7 NSCM CheckList

## 7. 미측정

| 항목 | 이유 | 확인 방법 |
|---|---|---|
| 게이트 7 | 사용자 CheckList 실행 항목 | NSCM 화면 1개 CheckList 실행 뒤 판정 건수 전후 대조 |
| SP 반환 컬럼 대소문자 DB 조회 검사 | SAMWON MSSQL 접속 정보 없음. docs/samwon_erp_sp.sql 원문 정적 검사만 함 | 접속 정보를 SAMWON .env 에 넣은 뒤 P8 에서 DB 검사 |
| PowerBuilder 2025 실물 형식 | 2025 형식 객체 0개(pb_gap.md 35줄) | 2025 에서 저장한 srd, srw 1개씩으로 release 값 확인 |

## 8. 걸린 시간

- 범위 확정 2026-12-04 23:03:12 → 이 보고서 2026-12-05 13:19, 14시간 16분(BATCH 진행 중, 항목 25, 26 남음)
- 오래 걸린 단계(결과 파일 기록 기준): 게이트 2 104.4초, 게이트 1 83.7초, 게이트 4 48초(13:03:15~13:04:03), 교차검증 40.5초, 팩 selftest 36.1초. 구현 항목별 소요는 이 결과 폴더에 기록 없음(미측정)

## 9. 남은 항목

- 항목 25 문장 규칙 검사, 항목 26 GATE_PASS 판정
- 게이트 7 사용자 CheckList 실행
- 사용자 결정 3건(SAMWON DB 접속 정보, 2025 실표본, 게이트 7)

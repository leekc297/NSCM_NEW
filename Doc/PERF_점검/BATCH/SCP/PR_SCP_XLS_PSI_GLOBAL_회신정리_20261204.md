# PR_SCP_XLS_PSI_GLOBAL 클라우드 회신 정리 (2026-12-04)

- 근거 회신: [BATCH_상세점검_PR_SCP_XLS_PSI_GLOBAL_20261204_1613_일괄.sql](BATCH_상세점검_PR_SCP_XLS_PSI_GLOBAL_20261204_1613_일괄.sql) 클라우드 실행 결과(2026-12-04 16:15:35 ~ 16:16:00, 대화 회신)
- 자동 회신 해석: [COMMON_20261204_161716_258.md](../../../verify/_vq/last/COMMON_20261204_161716_258.md)
- 2차 회신: [BATCH_상세점검2_PR_SCP_XLS_PSI_GLOBAL_20261204_1622_일괄.sql](BATCH_상세점검2_PR_SCP_XLS_PSI_GLOBAL_20261204_1622_일괄.sql) 클라우드 실행 결과(2026-12-04 16:24:07 ~ 16:24:22, 대화 회신). 자동 회신 해석 [COMMON_20261204_162524_347.md](../../../verify/_vq/last/COMMON_20261204_162524_347.md) 은 결과 줄 0개로 판정 못함. 아래 6장은 회신 글을 직접 읽어 정리함

## 1. 회차별 소요

| 시작 | 소요(분) | 끝 | 사업부, 계획(END 로그 설명) |
|---|---|---|---|
| 12-03 17:27 | 77.1 | END | [81::WEEKLY][1472::MA::1][77:06] |
| 12-01 11:49 | 70.2 | END | [81::WEEKLY][1472::MA::3][70:09] |
| 11-30 22:18 | 61.8 | END | [81::WEEKLY][1472::MA::2][61:45] |
| 12-04 14:14 ~ 16:14 5회 | 0.1 ~ 0.8 | END | 81_ST(PR), 81_UC, 81_HD, 81_HG, 81_HM(FN) |
| 11-27 16:19, 11-30 13:52, 16:36, 19:03, 20:03 | 2.5 ~ 4.9 | ERROR | ORA-30926, 원문 2583줄 |
| 12-03 15:34, 11-30 21:06 | 종료 기록 없음 | 없음 | 다음 START 까지 END, ERROR 로그 없음 |

- 오래 걸린 회차 3개는 81 사업부 MA 계획(1472) 회차임. 81 하위 사업부 회차와 FN, PR 계획 회차는 1분 안에 끝남
- 사내 81 사업부 회차는 FN 계획 1470 기준 1분 21초 ~ 1분 42초(11-27 사내 로그)임. 사내에서 MA 계획 회차는 미측정
- JOB 이력 0건. 로그 작성자 scp_batch

## 2. 원문 판

- 클라우드 5340줄, 사내 5340줄, 내용 같음. 클라우드 LAST_DDL_TIME 2026-11-27 13:24:40
- 원문에 단계 주석 0개. 로그는 START, TXN, END 만 남겨 단계별 소요는 로그로 볼 수 없음

## 3. 1차 상세 블록 결과

| 블록 | 결과 | 해석 |
|---|---|---|
| 회차별 AWR 표본, SQL 상위, 구간 통계, 계획 줄 | 0행 | 표본을 진입 객체 = PR_SCP_XLS_PSI_GLOBAL 로 찾음. 같은 조건의 사내 결과는 2행(사내는 직접 실행). 클라우드에서 다른 프로그램이 부르는지, AWR 표본이 없는지 미확인 |
| 지금 공유 풀 SQL 상위(12-04 회차 5번 누적) | 50행 | 4727줄 INSERT GT_XGLB_PSI_GLOBAL_AUTO 43.3초(1회 8.66초, 읽기 9,106,103). 524줄 INSERT GT_XGLB_LINE_ASSIGN 17.9초(디스크 읽기 677,300). 81 MA 회차 값 아님 |
| 사용 테이블 통계 | 40행 | SCP_ANL_SHIPMENT_PLAN_FG 261,369,476행, SCP_ANL_PRODUCTION_PLAN 135,053,388행, SCP_ANL_SHIPMENT_PLAN_SEMI 42,708,795행, SCP_ANL_TACT_TIME 8,802,747행. 임시 테이블 GT_XGLB_ 12개 |

## 4. 2차 점검 쿼리 내용

- 대상 회차: 배치 로그에서 START 다음 END, ERROR 까지 10분 이상 걸린 회차(7일)
- AWR 표본: 회차 시간대 안에서, 이 프로시저 문장(공유 풀 SQL_ID)을 실행한 세션의 표본 전부
- 블록: E0 대상 회차, E1 회차별 세션과 호출한 프로그램, E2 회차별 SQL 상위 20개, E3 SQL 구간 통계, E4 계획 줄별 표본(공유 풀 계획)
- 사내 확인: 10분 기준 0행 PASS(사내 회차 1.6분 이하). 1분 기준 자기 시험 E0 6행, E1 3행, E2 22행, E3 6행, E4 11행, 느린 블록 0건

## 5. 추가 확인 후보

- ORA-30926(2583줄 MERGE INTO GT_XGLB_PSI_GLOBAL_AUTO, 같은 행 두 번 갱신) 5회. 11-30 20:03 이후 회차는 오류 없음. 원인 데이터 미확인
- 12-03 15:34, 11-30 21:06 시작 회차는 종료 로그 없음. 세션 종료 여부 미확인

## 6. 2차 상세 블록 결과(12-04 16:24 회신)

### 6-1. 호출 경로

| 회차 | 세션 | 진입 객체 | 프로그램 | 표본 |
|---|---|---|---|---|
| 12-03 17:27 | 8460 | SCM_MGR.PKG_SCP0134 | Bootstrap | 461 |
| 12-01 11:49 | 6266 | SCM_MGR.PKG_SCP0134 | Bootstrap | 418 |
| 11-30 22:18 | 318 | SCM_MGR.PR_SCP_ENG_CONTROL | DBeaver | 369 |

- 1차 블록 0행 원인 확인함. 진입 객체가 PKG_SCP0134, PR_SCP_ENG_CONTROL 이라 진입 객체 = PR_SCP_XLS_PSI_GLOBAL 조건에 걸리지 않았음

### 6-2. 회차별 SQL 표본 상위

| 원문 | SQL_ID | 12-03 표본(비율) | 12-01 표본(비율) | 11-30 표본(비율) | 대기 |
|---|---|---|---|---|---|
| PR_SCP_XLS_PSI_GLOBAL 4727줄 INSERT GT_XGLB_PSI_GLOBAL_AUTO | 2s1j3ta543knr | 379(82.2%) | 332(79.4%) | 301(81.6%) | ON CPU |
| PR_SCP_XLS_PSI_GLOBAL 5095줄 MERGE INTO GT_XGLB_PSI_GLOBAL_AUTO | f393dndwd108b | 25(5.4%) | 29(6.9%) | 25(6.8%) | ON CPU |
| PR_SCP_XLS_PSI_GLOBAL_S 143줄 INSERT GT_XGLS_LINELOAD | 2acuwp4jnc43c | 24(5.2%) | 28(6.7%) | 25(6.8%) | ON CPU |
| PR_SCP_XLS_PSI_GLOBAL 524줄 INSERT GT_XGLB_LINE_ASSIGN | 6agdrg9v5rk59 | 9(2.0%) | 8(1.9%) | 3(0.8%) | 플래시 캐시 읽기 |

- 표본 1개 = 10초. 나머지 SQL 은 회차당 표본 5개 이하

### 6-3. 4727줄 구간 통계(AWR SQLSTAT)

| 회차 | 소요(초) | CPU(초) | 논리 읽기 | 넣은 행 | 행당 논리 읽기 |
|---|---|---|---|---|---|
| 12-01 11:49 | 3,337.2 | 3,318.4 | 597,088,005 | 120,850 | 4,941 |
| 11-30 22:18 | 3,017.4 | 2,985.0 | 529,644,010 | 111,163 | 4,764 |
| 12-03 17:27 | 1,705.5(17시 구간만) | 1,687.5 | 288,156,198 | 미확인 | 미확인 |

- 12-01 회차 70.2분(4,212초) 중 4727줄 3,337.2초, 5095줄 293.1초, PR_SCP_XLS_PSI_GLOBAL_S 143줄 279.2초. 세 문장 합 3,909.5초(92.8%)
- 11-30 회차 61.8분(3,708초) 중 세 문장 합 3,514.2초(94.8%)
- 12-03 회차 18시 구간 4727줄 행이 회신에 없음. 원인 미확인

### 6-4. 4727줄 계획(계획 번호 2746639046, 세 회차 같음)

| 계획 줄 | 동작 | 대상 | 표본 |
|---|---|---|---|
| 15 | INDEX RANGE SCAN | PK_SCP_ANL_PRODUCTION_PLAN | 722 |
| 16 | INDEX RANGE SCAN | IDX01_SCM_WORK_CALENDAR_M | 285 |
| 14 | TABLE ACCESS BY GLOBAL INDEX ROWID BATCHED | SCP_ANL_PRODUCTION_PLAN | 2 |
| 5, 11, 17 | HASH JOIN, NESTED LOOPS OUTER, SCP_ANL_TACT_TIME 읽기 | | 3 |

- 세 회차 4727줄 표본 1,012개 중 15줄 722개(71.3%), 16줄 285개(28.2%)
- 15줄 조건: 앞 5개 열(DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP)로 찾고, A.PROD_LINE = LINE_ID, A.ATTRIBUTE9 = OPERATION_ID, A.YYYYMMDD 는 걸러내기로 확인함. 바깥 GT_XGLB_PSI_GLOBAL_AUTO 행의 조인 조건(원문 4839 ~ 4844줄)이 인라인 뷰 B(원문 4772 ~ 4837줄, SCP_ANL_PRODUCTION_PLAN 집계) 안으로 들어가, 바깥 행마다 생산 계획 색인을 다시 읽는 계획임
- 계획의 예상 행 수 1, 비용 74. 바깥 임시 테이블 행 수 예상값과 실제값은 미확인
- 원문 4723줄 주석: AS-IS 는 #LineLoad 임시 테이블에 먼저 담고 넣었음. TO-BE 는 인라인 뷰 B 로 옮김. 원문 4836줄 주석: AS-IS HASH JOIN 3곳은 TO-BE 에 넣지 않음
- 16줄 IDX01_SCM_WORK_CALENDAR_M 열 순서(사내): DIVISION_ID, PLANT_ID, OPERATION_ID, FACTORY_ID, LINE_ID, WORK_DATE, COMPANY_ID, SITE_ID, ELECTRODE_TYPE, LOSS_CODE, TIME_TERM. 조건에 FACTORY_ID 가 없어 LINE_ID, WORK_DATE, LOSS_CODE 는 걸러내기로 처리함. 5095줄(계획 8줄 표본 79개), PR_SCP_XLS_PSI_GLOBAL_S 143줄(계획 13줄 표본 76개)도 같은 색인을 같은 조건으로 읽음. 클라우드 색인 열 순서는 미확인

### 6-5. 사내 대조(12-04 16:29 조회)

- SCP_ANL_PRODUCTION_PLAN 122,407,445행(통계 11-24), PLAN_START_YYYYMMDD_DATE 기준 분할
- SCM_WORK_CALENDAR_M(FP_MGR) 1,105,096행(통계 11-25). 원문은 동의어 SCM_WORK_CALENDAR_M_SN 으로 읽음

### 6-6. 개선 후보(미적용)

| 순서 | 대상 | 내용 | 확인 방법 |
|---|---|---|---|
| 1 | 4727줄 | 인라인 뷰 B 를 AS-IS 처럼 임시 테이블에 한 번 담은 뒤 GT_XGLB_PSI_GLOBAL_AUTO 와 조인 | 사내 81 MA 회차 재현 전후 소요, 넣은 행 수, 결과 행 비교 |
| 2 | 5095줄, PR_SCP_XLS_PSI_GLOBAL_S 143줄 | SCM_WORK_CALENDAR_M 을 LOSS_CODE = 'XC031' 행만 먼저 줄여 조인하거나 FACTORY_ID 없는 조건에 맞는 색인 검토 | 같은 회차 문장별 소요 비교 |

- 사내에서 MA 계획 회차는 미측정. 개선 전 사내 측정이 먼저임(작업 매뉴얼 1단계)

## 7. 사내 측정, 개선, 적용(12-04 16:33 ~ 17:24)

### 7-1. 개선 내용 [E20261204-LINELOAD]

- 4727줄 INSERT GT_XGLB_PSI_GLOBAL_AUTO 의 인라인 뷰 B(원문 4772 ~ 4837줄)를 GT_XGLS_LINELOAD 에 먼저 담고 조인함. 원문 5340줄 → 5365줄
- 힌트, 새 객체 없음(결정 B8)

### 7-2. 클라우드 계획 재현

- 사내 기본 설정 EXPLAIN 은 개선 전 문장도 해시 조인
- 세션 optimizer_dynamic_sampling = 0 이면 임시 테이블 예상 1행, 계획 비용 74 의 NL 계획이 나와 클라우드 계획(2746639046)과 같음(07_explain.log)
- 클라우드 동적 표본 설정값은 미확인. 3차 점검 쿼리 [F5] 로 확인

### 7-3. 측정(81 MA 1470::MA::1, 계획 20261116 SEQ 1)

| 측정 | 개선 전 | 개선 후 |
|---|---|---|
| 4727줄 문장, 동적 표본 0 | 1,388.2초에 중단(끝나지 않음), 논리 읽기 307,167,224, 표본 1,389개 전부 계획 17번 줄 PK 범위 읽기 | 1.54초, 논리 읽기 89,012 |
| 4727줄 문장, 사내 기본 1회차 | 75.03초 | 1.77초 |
| 4727줄 문장, 사내 기본 2회차 | 2.84초 | 1.66초 |
| 프로시저 전체(ROLLBACK) | 128.3초, 논리 읽기 11,969,175 | 87.0초, 논리 읽기 11,953,012 |

- 결과 대조: GT_XGLB_PSI_GLOBAL_AUTO 623,679행 양방향 차이 0건(3회). SCP_XLS_PSI_GLOBAL(81) 17,389행 양방향 차이 0건
- 첫 전체 실행(16:35:40)은 디스크 대기로 16:45:16 중단(결정 B9)

### 7-4. 적용, 이관

- 사내 ZIOUI1 17:12:49 적용. VALID, 5365줄, 오류 0. 기록 _artifacts/_apply_corporate/SCP_XLS_PSI_GLOBAL_LINELOAD_20261204/APPLIED_OPERATIONS.md
- 클라우드 패키지 _artifacts/_deploy_packages/SCP_XLS_PSI_GLOBAL_PERF_CLOUD_20261204. 사내 sqlplus 리허설 5회(적용, 건너뜀, 원복, 재적용, 원문 다름 멈춤) 기대값 일치
- 3차 점검 쿼리 BATCH_상세점검3_PR_SCP_XLS_PSI_GLOBAL_20261204_1636_일괄.sql. [F1] IDX01_SCM_WORK_CALENDAR_M 열 순서, [F2] 표, 임시 테이블 통계, [F3] 12-03 16 ~ 21시 스냅샷, [F4] SQL 3개 구간 통계, [F5] 옵티마이저 설정. 사내 16:36:22 실행 오류 0

### 7-5. 남은 일

- 클라우드 패키지 적용(00, 10, 90 실행 뒤 회신)
- 3차 점검 쿼리 회신
- 적용 뒤 다음 81 MA 회차 소요 확인(2차 점검 [E0] ~ [E2])
- 5095줄, PR_SCP_XLS_PSI_GLOBAL_S 143줄 근무 달력 색인 후보. 미측정
- 새 GT_XGLS_LINELOAD 적재 문장의 클라우드 소요. 미측정

### 7-6. 적용본 사내 전체 실행(12-04 17:32 ~ 17:41)

- 클라우드 77.1분 회차는 81::WEEKLY 1472::MA::1(진입 PKG_SCP0134 → PR_SCP_ENG_CONTROL). 사내에는 1472 계획과 20261123 이후 81 생산 계획이 0행이라 같은 회차를 돌릴 수 없음. 사내에 있는 1470::MA::1 로 실행함

| 실행 | 소요 | 논리 읽기 | 결과 | 표본 상위 |
|---|---|---|---|---|
| 사내 기본 설정 | 84.6초 | 11,941,970 | 17,389행, 해시 같음 | PR_SCP_XLS_PSI_GLOBAL_S 2418줄 19개, 251줄 18개 |
| 동적 표본 0(클라우드 계획 조건) | 395.9초 | 53,654,838 | 17,389행, 해시 같음 | 5095줄 MERGE INTO GT_XGLB_PSI_GLOBAL_AUTO 288개(계획 8번 줄 INDEX RANGE SCAN) |

- 4727줄 문장은 동적 표본 0 에서 표본 0개(개선 전 1,388초 넘음)
- 클라우드 계획 조건에서 남는 병목은 5095줄 MERGE. 실행 395.9초 중 표본 288개. 다음 개선 대상 후보(미착수)

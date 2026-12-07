# PR_SCP_XLS_PSI_GLOBAL 속도 개선 클라우드 이관 패키지 (2026-12-04)

- 대상: SCM_MGR.PR_SCP_XLS_PSI_GLOBAL(표식 [E20261204-LINELOAD], [E20261204-DS2]), SCM_MGR.PR_SCP_XLS_PSI_GLOBAL_S(표식 [E20261204-DS2])
- 바뀐 곳: 원문 4727줄 INSERT GT_XGLB_PSI_GLOBAL_AUTO 의 생산 부하 집계(인라인 뷰 B, 원문 4772 ~ 4837줄)를 임시 테이블 GT_XGLS_LINELOAD 에 먼저 담고 조인함. 머리 주석 이력 1줄 추가. 새 객체, 힌트 없음
- 추가(12-04 17:52): 두 프로시저 본문 BEGIN 다음 줄에 동적 표본 2 세션 설정 2줄(EXECUTE IMMEDIATE 'ALTER SESSION SET optimizer_dynamic_sampling = 2'). 임시 테이블을 쓰는 SP 진입 직후 설정하는 기준(2026-08-06 사용자 지시)을 빠뜨렸던 것을 보완함
- 근거: 클라우드 81 MA 계획 회차(77.1분, 70.2분, 61.8분)의 AWR 표본 79.4 ~ 82.2% 가 4727줄. 바깥 GT_XGLB_PSI_GLOBAL_AUTO 행마다 PK_SCP_ANL_PRODUCTION_PLAN 을 다시 읽는 계획(계획 비용 74)
- 사내 적용: ZIOUI1 2026-12-04 17:54:39. PR_SCP_XLS_PSI_GLOBAL 5367줄, PR_SCP_XLS_PSI_GLOBAL_S 4054줄, VALID, 오류 0
- 클라우드 원문 기준: 2026-12-04 16:16 회신에서 클라우드 원문과 사내 원문이 같음(5340줄)

## 실행 순서

| 순서 | 파일 | 하는 일 | 기대값 |
|---|---|---|---|
| 1 | A_DB/00_PRECHECK.sql | 접속 DB, 실행 중 세션, GT_XGLS_LINELOAD 칸, 대상 상태 조회 | 2번 0행, 3번 13행, 4번 VALID, LINELOAD_YN N, DS2_YN N, 5340줄과 4052줄 |
| 2 | A_DB/10_PATCH.sql | 원문 보관(ZB_SCP_XLS_PSI_GLOBAL_20261204) 뒤 바꿀 곳 1건 치환, 컴파일 | [적용] PR_SCP_XLS_PSI_GLOBAL, 컴파일 오류 0건 |
| 3 | A_DB/12_PATCH_DS2.sql | 두 프로시저 원문 보관 뒤 BEGIN 다음 줄에 동적 표본 2 설정 추가, 컴파일 | [적용] 2줄, MARK_CNT 각 1 |
| 4 | A_DB/90_VERIFY.sql | 상태, 부르는 객체 INVALID, 보관 원문 확인 | VALID, ERR_CNT 0, LINELOAD_YN 본체 Y, DS2_YN 2개 Y, LINES_CHARS = CORP_LINES_CHARS(5367 / 257604, 4054 / 265821), 2번 0행, 3번 2행 |
| 원복 | A_DB/99_ROLLBACK.sql | 보관 원문으로 되돌림 | [원복] 2줄, VALID, 5340줄과 4052줄 |
| 진단 | A_DB/15_DIFF_SOURCE.sql | 10_PATCH 가 '바꿀 곳 0건' 으로 멈췄을 때만. 4700 ~ 4850줄과 줄 수, 해시 조회 | 결과 회신 |

- 파일마다 전체 실행(F5, SQL*Plus @파일). 값 입력 없음
- 10_PATCH, 12_PATCH_DS2 를 다시 실행하면 [건너뜀] 으로 끝남. 순서는 10 → 12
- 바꿀 곳이 원문과 다르면 ORA-20999 로 멈추고 바꾼 것 없음. 컴파일 오류면 원문으로 되돌리고 ORA-20998

## 사내 측정(ZIOUI1, 81 사업부 MA 계획 20261116 SEQ 1)

| 측정 | 개선 전 | 개선 후 | 근거 로그 |
|---|---|---|---|
| 4727줄 문장, 클라우드 계획 재현(세션 동적 표본 0) | 1,388.2초 넘어 중단, 논리 읽기 307,167,224(끝나지 않음) | 1.54초, 논리 읽기 89,012 | 06_equiv_EQ2.log, 06_equiv_EQ2_live.log |
| 4727줄 문장, 사내 기본 설정 1회차 | 75.03초(디스크 읽기 41,654) | 1.77초 | 06_equiv_EQ1.log |
| 4727줄 문장, 사내 기본 설정 2회차 | 2.84초, 논리 읽기 84,954 | 1.66초, 논리 읽기 89,557 | 06_equiv_EQ1.log |
| 프로시저 전체 실행(실행 뒤 ROLLBACK) | 128.3초, 논리 읽기 11,969,175 | 87.0초, 논리 읽기 11,953,012 | 02_measure_BASE2.log, 02_measure_AFTER1.log |
| 프로시저 전체 실행, 세션 동적 표본 0(클라우드 조건) | 미측정(4727줄 문장만 1,388초 넘음) | LINELOAD 만 395.9초(5095줄 MERGE 표본 288개), LINELOAD + 동적 표본 2 설정 87.5초 | 02_measure_AFTER3DS0.log, 02_measure_AFTER4DS2.log |

- 결과 같음: 4727줄 뒤 GT_XGLB_PSI_GLOBAL_AUTO 623,679행 양방향 차이 0건, 해시 같음(EQ1 2회, EQ2 1회). 전체 실행 결과 SCP_XLS_PSI_GLOBAL(81) 17,389행 양방향 차이 0건, 해시 같음
- 사내 기본 설정에서는 개선 전 계획도 해시 조인이라 차이가 작음. 클라우드 계획 비용 74 와 같은 계획은 세션 동적 표본 0 에서 나옴(사내 EXPLAIN 07_explain.log). 클라우드 동적 표본 설정은 3차 점검 쿼리 [F5] 회신으로 확인 예정(미확인)
- 진단 폴더: _artifacts/_diagnostics/SCP_XLS_PSI_GLOBAL_PERF_20261204

## 사내 리허설(sqlplus 파일 전체 실행)

| 순서 | 결과 | 로그 |
|---|---|---|
| 00 → 10 → 90 | 첫 판 10_PATCH ORA-01756(주석 안 작은따옴표). 고친 뒤 [적용], 90 기대값 일치, 원문 = 사내 TOBE | 12_test_R1_*, 12_test_R2_* |
| 10 다시 → 99 | [건너뜀], [원복] 뒤 원문 = 착수 원문 | 12_test_R3_* |
| 10 → 90 | [적용], 원문 = 사내 TOBE | 12_test_R4_* |
| 12 → 12 다시 | [적용] 2개, [건너뜀] 2개 | 12_test_R6_* |
| 99 → 00 → 10 → 12 → 90 | [원복] 뒤 두 원문 = 착수 원문. 다시 적용 뒤 90 기대값 일치, 두 원문 = 사내 적용본(해시 같음) | 12_test_R7_*, 12_test_R8_*, 17_snap_R7a.log, 17_snap_R8.log |
| 원문 1줄 다름 → 10 | ORA-20999 바꿀 곳 0건, 원문 그대로 | 12_test_R5_* |

## 시험하지 않은 경로

- 클라우드 실제 회차 소요. 적용 뒤 다음 81 MA 회차의 배치 로그로 확인(2차 점검 쿼리 [E0] ~ [E2] 다시 실행)
- 개선 후 남는 문장: GT_XGLS_LINELOAD 적재 문장은 PR_SCP_XLS_PSI_GLOBAL_S 143줄과 같은 근무 달력 색인 읽기를 함. 클라우드 143줄은 회차당 246 ~ 279초(2회 실행). 이번 개선 문장의 클라우드 소요는 미측정

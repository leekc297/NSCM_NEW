# 사내 ZIOUI1 적용 기록 · PR_SCP_XLS_PSI_GLOBAL [E20261204-LINELOAD] (2026-12-04)

| 시각 | 작업 | 대상 | 결과 | 근거 |
|---|---|---|---|---|
| 16:37:53, 16:41:43 | CREATE PROCEDURE(시험 사본) | SCM_MGR.PR_SCP_XLS_PSI_GLOBAL_T1204 | VALID, 오류 0 | 04_compile_T1204.log |
| 16:44:27 | CREATE PROCEDURE(4727줄 직전에서 멈추는 측정 사본) | SCM_MGR.PR_SCP_XLS_PSI_GLOBAL_P1204 | VALID, 오류 0 | 04_compile_P1204.log |
| 16:45:16 | KILL SESSION(기준 전체 실행 중단, 자동 ROLLBACK) | 세션 871,56773 | 81 결과 17,360행 그대로 | 02_measure_BASE1_partial_ash.log |
| 17:11:05 | 적용(FRESH-GATE 원문 == ASIS) | SCM_MGR.PR_SCP_XLS_PSI_GLOBAL | VALID, 5365줄 | 09_apply.log |
| 17:11:17 ~ 17:12:49 | 이관 패키지 리허설(원복, 10, 90, 10 건너뜀, 99, 10, 원문 다름 시험) | SCM_MGR.PR_SCP_XLS_PSI_GLOBAL | 최종 VALID, 5365줄, 표식 3줄, 원문 == TOBE | 09_restore.log, 09_apply.log, 12_test_R1 ~ R5 |
| 17:12:12 | CREATE TABLE(10_PATCH 가 만든 원문 보관 표) | SCM_MGR.ZB_SCP_XLS_PSI_GLOBAL_20261204 | 1행(착수 원문 257,115자) | 12_test_R2_10_PATCH.sql.log |
| 17:13:07 | CREATE PROCEDURE(개선 전 사본) | SCM_MGR.PR_SCP_XLS_PSI_GLOBAL_A1204 | VALID, 오류 0 | 04_compile_A1204.log |
| 17:13:15 ~ 17:17:06 | 전체 실행 2회(개선 전 사본, 개선 후 본체), 각각 ROLLBACK | 81 MA 1470::MA::1 | 결과 17,389행 같음 | 02_measure_BASE2.log, 02_measure_AFTER1.log, 05_compare_BASE2_AFTER1.log |
| 17:23:46 | KILL SESSION(클라우드 계획 재현 개선 전 문장, 1,390초) | 세션 519,62513 | GT 만 사용, 자동 ROLLBACK | 06_equiv_EQ2_live.log |
| 17:24:05 | DROP PROCEDURE | T1204, P1204, A1204 | 3개 삭제 | 13_cleanup.log |
| 17:32:48 ~ 17:41:05 | 적용본 전체 실행 2회(사내 기본, 동적 표본 0), 각각 ROLLBACK | 81 MA 1470::MA::1 | 84.6초, 395.9초. 결과 17,389행 같음 | 02_measure_AFTER2.log, 02_measure_AFTER3DS0.log |
| 17:52:09 | 동적 표본 2 설정 적용(12_PATCH_DS2, sqlplus) | PR_SCP_XLS_PSI_GLOBAL, PR_SCP_XLS_PSI_GLOBAL_S | VALID, 표식 각 1. PR_SCP_XLS_PSI_GLOBAL_S 원문 보관 표에 추가 | 12_test_R6_12_PATCH_DS2.sql.log |
| 17:52:18 ~ 17:53:54 | 전체 실행(세션 동적 표본 0 에서 호출), ROLLBACK | 81 MA 1470::MA::1 | 87.5초, 결과 17,389행 해시 같음 | 02_measure_AFTER4DS2.log |
| 17:54:30 ~ 17:54:40 | 리허설 99 원복 → 00 → 10 → 12 → 90 | 두 프로시저 | 최종 5367줄, 4054줄, VALID, 해시 = 17:52 적용본 | 12_test_R7_*, 12_test_R8_*, 17_snap_R8.log |

- 배치 로그(SCM_SYS_LOG_BATCH)에 측정 실행의 START, TXN, END 행이 남음(자율 트랜잭션). 작성자 SCP_batch
- 원복: python _artifacts/_diagnostics/SCP_XLS_PSI_GLOBAL_PERF_20261204/09_apply_tuning.py restore

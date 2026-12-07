# 사내 ZIOUI1 적용 기록 · PR_SCP_XLS_PSI_GLOBAL_SMALL [E20261204-DS2] (2026-12-04)

| 시각 | 작업 | 대상 | 결과 | 근거 |
|---|---|---|---|---|
| 17:58:19 ~ 18:11:50 | 전체 실행 2회(사내 기본, 세션 동적 표본 0), 각각 ROLLBACK | 40 1470::MA::1 | 262.9초, 525.7초. 결과 20,350행 해시 같음 | 06_measure_BASE_MA.log, 06_measure_BASE_MA_DS0.log |
| 18:12:53 | 동적 표본 2 설정 적용(12_PATCH_DS2, sqlplus). CREATE TABLE ZB_SCP_XLS_PSI_GLOBAL_SMALL_20261204(원문 2행) | PR_SCP_XLS_PSI_GLOBAL_SMALL, PR_SCP_XLS_PSI_GLOBAL_SMALL_S | VALID, 표식 각 1 | 12_test_S1_* |
| 18:13:05 ~ 18:14:32 | 전체 실행(세션 동적 표본 0 에서 호출), ROLLBACK | 40 1470::MA::1 | 75.9초, 결과 20,350행 해시 같음 | 06_measure_DS2_MA_DS0.log |
| 18:14:42 ~ 18:14:51 | 리허설 99 원복 → 00 → 12 → 90 | 두 프로시저 | 최종 6541줄, 8802줄, VALID, 해시 = 18:12 적용본 | 12_test_S2_*, 12_test_S3_*, 10_snap_S3.log |

- 배치 로그(SCM_SYS_LOG_BATCH)에 측정 실행의 START, TXN, END 행이 남음(자율 트랜잭션)
- 원복: 이관 패키지 A_DB/99_ROLLBACK.sql 을 사내에서 실행

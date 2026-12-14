# SSP0026 Pack 조회 속도 개선 사내 ZIOUI1 적용 기록 (2026-12-09)

표식 `[E20261209-SSP0026RUN]`. 작업 폴더 Doc/PERF_점검/UI/SSP0026/_work, 실행 로그 Doc/PERF_점검/UI/SSP0026/_work/run.

| 시각 | 작업 | 대상 | 결과 |
|---|---|---|---|
| 18:29:55 | 적용 전 점검 | 00_PRECHECK, 95_PERF_CHECK, 05_SOURCE_DUMP | 종료코드 0, LAST_DDL 2026-11-24 13:56:18, 6175줄 |
| 18:30:42 | 적용 | SCM_MGR.PKG_SSP0026 PACKAGE BODY = 10_PATCH(1751줄 힌트 1개) | FRESH-GATE(LAST_DDL 2026-11-24 13:56:18 = 작업 시작 원문) 통과, VALID, ALL_ERRORS 0, SCM_MGR INVALID 43 → 43 |
| 18:31:11 ~ 18:31:28 | 이관 패키지 시험 | 10(건너뜀) → 99(원복) → 00 → 10(재적용) → 90 → 10 → 95 | 종료코드 0, 최종 원문 = PKG_SSP0026.BODY.20261209_TOBE.sql |
| 18:32 | 멈춤 시험 | 찾는 원문 1낱말 바꾼 10_PATCH 사본 | ORA-20999, LAST_DDL 18:31:28 그대로, 사본 삭제 |

결과 비교: 화면 호출 로그 인자 8개 조건에서 적용 전후 RC1 순서 포함 일치(Doc/PERF_점검/UI/SSP0026/_work/base_before.json, base_after.json).

보관 표 SCM_MGR.ZB_SSP0026_PERF_20261209 1행(적용 전 원문, CR 포함) 남겨 둠.

되돌리기: 99_ROLLBACK.sql 실행, 또는 `ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR` 뒤 `CREATE OR REPLACE` + PKG_SSP0026.BODY.20261209_ASIS.sql.

GRANT, 시노님, 인덱스 변경 없음.

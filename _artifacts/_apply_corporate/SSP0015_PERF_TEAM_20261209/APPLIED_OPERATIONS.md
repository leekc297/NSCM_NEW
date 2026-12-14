# SSP0015 조회 속도 개선 사내 ZIOUI1 적용 기록 (2026-12-09)

표식 `[E20261209-SSP0015TEAM]`, `[E20261209-SSP0015WHS]`(16:38 추가). 작업 폴더 `_artifacts/_diagnostics/SSP0015_PERF_20261209`.

| 시각 | 작업 | 대상 | 결과 |
|---|---|---|---|
| 15:46:41 | 시험 패키지 생성 | SCM_MGR.PKG_SSP0015_PT (SHIPMENT_RESULT 1개) | VALID, 15:51:29 적용 뒤 재측정을 마치고 DROP, 남은 객체 0 |
| 15:50:57 | 잘못 만든 객체 | SYSTEM.PKG_SSP0015 PACKAGE BODY (적용 스크립트가 스키마 지정 없이 실행) | INVALID 상태로 생성됨, 같은 시각 생성 확인 뒤 DROP, 남은 객체 0 |
| 15:51:29 | 적용 | SCM_MGR.PKG_SSP0015 PACKAGE BODY = 10_PKG_SSP0015.BODY.TOBE.sql | FRESH-GATE(DB 원문 = ASIS, LAST_DDL 2026-12-02 10:15:00) 통과, VALID, ALL_ERRORS 0, DB 원문 = TOBE, SCM_MGR INVALID 43 → 43 |
| 15:54:36 ~ 16:09:02 | 이관 패키지 리허설 | 같은 PACKAGE BODY 를 ASIS 로 되돌린 뒤 SQL*Plus 00 → 95 → 10 → 90 → 10 → 99 → 10 (2회) | 오류 0, 최종 원문 = TOBE(LAST_DDL 16:09:02), 보관 표 ZB_SSP0015_PERF_20261209 DROP |

| 16:32 ~ 16:36 | 시험 패키지 생성 | SCM_MGR.PKG_SSP0015_PT (본문 전체 + WH_STOCK 변경) | VALID, 측정 뒤 16:38:24 DROP, 남은 객체 0 |
| 16:38:24 | 적용 | SCM_MGR.PKG_SSP0015 PACKAGE BODY = 20_PKG_SSP0015.BODY.TOBE2.sql (PSI [I]WH_STOCK 적재문 B, IA 뷰에 ROWNUM > 0) | FRESH-GATE(DB 원문 = TOBE, CR 제외 비교) 통과, VALID, ALL_ERRORS 0, DB 원문 = TOBE2, SCM_MGR INVALID 43 → 43 |
| 16:40:09 ~ 16:41:02 | 이관 패키지 리허설 | ASIS 상태, TEAM 만 적용된 상태 두 경우 SQL*Plus 00 → 10 → 90 → 10 → 99, 00 → 10 → 95 → 99 | 오류 0, 최종 원문 = TOBE2(LAST_DDL 16:41:02), 보관 표 DROP |

되돌리기(WH_STOCK 변경만): `ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR` 뒤 `CREATE OR REPLACE` + 10_PKG_SSP0015.BODY.TOBE.sql 실행.

되돌리기(전체): `ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR` 뒤 `CREATE OR REPLACE` + 99_PKG_SSP0015.BODY.ASIS_rollback.sql 실행.

GRANT, 시노님, 인덱스 변경 없음.

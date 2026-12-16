# SCP0098 클라우드 이관 패키지(DB)(수정본)

- 생성 2026-12-15 19:45 · 12-15 17:15 판(SCP0098_CLOUD_DB_MOD_20261215_1715) 틀에 20 파일만 새로 만듦(_artifacts/_apply_corporate/SCP0098_PERF_20261215/gen_cloud8.py)
- 선행 조건 = 1715 판 20 파일 적용(클라우드 BODY LAST_DDL 12-15 17:53:15, 점검 쿼리 1810 회신 4단계 확인됨)
- 변경 = 결과 일 칸을 품목 x 월 CAPA(KM) x 라인 x 일 곱할 값(LD) 곱으로 계산. 품목 x 일 769,032행 피벗 없앰. 변경 표시 [E20261215-SCP0098KMLD] 7건
- 사내 측정 = 같은 세션 반복 프로시저+결과 읽기 1.07~1.13초 → 0.58~0.69초, 표본 추정 0 세션 1.17~1.25초 → 0.61~0.70초. 조건 6건 결과 해시 일치, 로컬 BE 응답 17,643,154바이트 바이트 일치
- 20 파일 가드 = KMLD 7건이면 SKIP, FACTOR 3건 아니거나 KMLD 있으면 -20014 중단, SCM_MGR.SCP_MST_CAPA PK 7칸 아니면 -20015 중단
- 적용 뒤 점검 = Doc/PERF_점검/UI/SCP0098/UI_적용점검_SCP0098_20261215_1945.sql (R4 단계 5 기대)
- 원천 사내 ZIOUI1 (SERVER_HOST=localhost) 조회 2026-12-15 19:37:52(사내 적용 직후 원문 = AFTER8 일치) — SOURCE-FRESH
- 이관 범위 = 수정본 — 이관 기준선 없음 → 사내 수정 시각 2026-12-15 14:00:00 이후 바뀐 것만(최근 수정분 · 코드/테이블 LAST_DDL · META 행 CREATION/LAST_UPDATE_DATE). 그 이전 수정 268건 제외 — 그 이전 수정분이 클라우드에 없으면 전체 메뉴 또는 --since 로 기준 시각을 앞당긴다
- 사내 리허설 = OK

## 실행 순서 (클라우드, SCM_MGR, 파일마다 전체 F5)

1. `A_DB/00_PRECHECK_CLOUD.sql` — 사전 확인(읽기 전용) — 공용 객체 누락·컬럼 누락이 있으면 멈추고 전달
1. `A_DB/05_BACKUP_CLOUD.sql` — 현재 상태 백업(ZB_* 표) — 원복 대비
1. `A_DB/20_PKG_PKG_SCP0098.sql` — PKG/코드 — 수정본: 바뀐 구간만 패치(클라우드 USER_SOURCE 치환) · 전체: 지문 다른 SPEC·BODY 만 교체 · Output 창에서 SKIP/APPLY 확인
1. `A_DB/40_GRANT_SCP0098.sql` — 권한·시노님
1. `A_DB/90_VERIFY.sql` — 확인(읽기 전용)
1. `A_DB/99_ROLLBACK.sql` — 원복(문제 시에만)

## 이관 축 점검표

| 축 | 대상 | 이관 | 구분 | 근거 |
|---|---|---|---|---|
| PKG/코드 | PACKAGE PKG_SCP0098 | 포함 | 화면 전용 | 변경 없음 — 적용 안 함(클라우드 같음 확인만 · LAST_DDL 2026-11-17 17:17:12 < 기준 시각 2026-12-15 14:00:00 — 이번 수정분 아님) · LAST_DDL 2026-11-17 17:17:12 |
| PKG/코드 | PACKAGE BODY PKG_SCP0098 | 포함 | 화면 전용 | 수정분만 패치 7개 구간(기준본: 사내 12-15 17:10:28 적용본 PKG_SCP0098.BODY.AFTER7.sql) · 사내 LAST_DDL 2026-12-15 19:37:52 |
| GTT | GT_SCP0098_CAPA_YMD | 제외(기준 시각 2026-12-15 14:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0098_CAPA_YMD_CALC | 제외(기준 시각 2026-12-15 14:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0098_DAILYCAPA_DAY | 제외(기준 시각 2026-12-15 14:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0098_ITEM_LIST | 제외(기준 시각 2026-12-15 14:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0098_ITEM_LIST_TERM | 제외(기준 시각 2026-12-15 14:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0098_ITEM_LIST_YYYYMM | 제외(기준 시각 2026-12-15 14:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0098_ITEM_MEASURE | 제외(기준 시각 2026-12-15 14:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0098_LINE_MEASURE | 제외(기준 시각 2026-12-15 14:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0098_LINE_MEAS_DIST | 제외(기준 시각 2026-12-15 14:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0098_MEAS_CAPA | 제외(기준 시각 2026-12-15 14:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0098_MEAS_CAPA_NOWORK | 제외(기준 시각 2026-12-15 14:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0098_MEAS_WORK | 제외(기준 시각 2026-12-15 14:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0098_OEE_TERM | 제외(기준 시각 2026-12-15 14:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0098_PROD_READY_RATE | 제외(기준 시각 2026-12-15 14:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0098_STD_ITEM_DATA | 제외(기준 시각 2026-12-15 14:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0098_STD_LINE_DATA | 제외(기준 시각 2026-12-15 14:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0098_TARGET_MEASURE | 제외(기준 시각 2026-12-15 14:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| META | SCM_ADM_MNU_M (메뉴 행 (메뉴 트리·노출은 클라우드 운영값 존중 — 없을 때만)) | 0/1행 | 공용·권한·메뉴 | insert · 키 MNU_ID (PK) |
| META | SCM_ADM_API_M (화면 전용 API) | 0/7행 | 화면 전용 | upsert · 키 API_ID (PK) |
| META | SCM_ADM_API_M (공용 API(이 화면 버튼이 씀)) | 0/0행 | 공용·권한·메뉴 | insert · 키 API_ID (PK) |
| META | SCM_ADM_MNU_BTN_MPG_M (버튼 → API 매핑) | 0/10행 | 화면 전용 | upsert · 키 MNU_ID, SHT_NM, MNU_BTN_CD (PK) |
| META | SCM_ADM_PROC_M (화면 PKG 프로시저 파라미터) | 0/56행 | 화면 전용 | upsert · 키 PROC_NM, COL_NM, COL_TP_CD (PK) |
| META | SCM_ADM_PROC_M (공용 프로시저 파라미터) | 0/21행 | 공용·권한·메뉴 | insert · 키 PROC_NM, COL_NM, COL_TP_CD (PK) |
| META | SCM_ADM_USER_GR_MNU_MPG_M (그룹 메뉴 권한) | 0/6행 | 공용·권한·메뉴 | insert · 키 USER_GR_ID, MNU_ID (PK) |
| META | SCM_ADM_USER_GR_MNU_BTN_MPG_M (그룹 버튼 권한) | 0/49행 | 공용·권한·메뉴 | insert · 키 USER_GR_ID, MNU_ID, SHT_NM, MNU_BTN_CD (PK) |
| META | SCM_MST_SHEET_COLUMNS (시트 컬럼) | 0/19행 | 화면 전용 | upsert · 키 PROGRAM_ID, SHEET_NAME, COLUMN_NAME (유일 키 실측(PK 없음)) |
| META | SCM_MST_SHEET_MEASURE (시트 Measure) | 0/4행 | 화면 전용 | upsert · 키 PROGRAM_ID, SHEET_NAME, COLUMN_NAME (유일 키 실측(PK 없음)) |
| META | SCM_ADM_MSG_M (문구(MSG/LBL/MNU) — INSERT NOT EXISTS 전용(#140)) | 0/69행 | 공용·권한·메뉴 | insert · 키 MSG_ID, LANG_CD (논리 키(MSG_ID, LANG_CD)) |
| META | SCM_ADM_CMBO_SQL_M (콤보 SQL(공용) — 없을 때만) | 0/8행 | 공용·권한·메뉴 | insert · 키 SQL_ID, MDU_DIVS_CD (PK) |
| 공용 참조 | FUNCTION SCM_MGR.FN_GET_ITEM_NICKNAME | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 13:38:32 |
| 공용 참조 | SYNONYM SCM_MGR.FP_INSTANCE_FACTORY_M_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | PROCEDURE SCM_MGR.PR_SCM_SYS_LOG_BATCH | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 13:38:36 |
| 공용 참조 | PROCEDURE SCM_MGR.PR_SCM_SYS_LOG_BATCH_CALL_TRAN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 13:38:34 |
| 공용 참조 | TABLE SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-11-17 17:01:47 |
| 공용 참조 | FUNCTION SCM_MGR.SCM_ARR_SPL_CNT | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-11-26 17:11:17 |
| 공용 참조 | FUNCTION SCM_MGR.SCM_ARR_SPL_VAL | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-11-26 17:11:17 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_FACTORY_M_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_ITEM_M_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_LINE_HIERARCHY_V_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-11-16 12:34:52 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_LINE_M_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_MST_COMPANY_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_MST_ITEM_LINE_ASSIGN_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | TABLE SCM_MGR.SCM_MST_SHEET_MEASURE | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-13 09:50:22 |
| 공용 참조 | TABLE SCM_MGR.SCM_MST_TITLESET_USER | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 21:19:15 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_OPERATION_M_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_PLANT_M_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_SITE_M_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | TABLE SCM_MGR.SCM_SYS_CALENDAR_M | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-11-25 00:21:05 |
| 공용 참조 | TABLE SCM_MGR.SCM_SYS_LOG_BATCH | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 13:38:05 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_SYS_LOOKUP_VALUE_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | TABLE SCM_MGR.SCP_MST_CAPA | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-11-25 00:21:40 |
| 공용 참조 | TABLE SCM_MGR.SCP_MST_CAPA_WORK | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-11-25 00:18:05 |
| 공용 참조 | FUNCTION SCM_MGR.STRING_SPLIT | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 13:38:33 |

## ⚠ 공용 객체 변경 감지 — 이 화면 몫 패치 파일 없음

기준선 이후 사내에서 바뀐 공용 객체다. 이 화면 작업 때문이면 Doc/gen/SCP0098/<객체>_<멤버>_SCP0098.sql 로 이 화면 몫만 남기고 다시 만들 것(다른 작업자 변경일 수 있음 — 임의 포함 안 함).

- FUNCTION SCM_MGR.SCM_ARR_SPL_CNT · LAST_DDL 2026-11-26 17:11:17
- FUNCTION SCM_MGR.SCM_ARR_SPL_VAL · LAST_DDL 2026-11-26 17:11:17

## 사내 리허설 (DRY·ROLLBACK — 사내 변경 없음)

| 파일 | 문장 | 실패 | 요약 |
|---|---|---|---|
| 00_PRECHECK_CLOUD.sql | 17 | 0 | > OK      실행 계정 SCM_MGR · CURRENT_SCHEMA SCM_MGR · SELECT 19행 · SELECT 0행 · SELECT 0행 · SELECT 0행 · SELECT 0행 |
| 05_BACKUP_CLOUD.sql | 2 | 0 | > OK      실행 계정 SCM_MGR · CURRENT_SCHEMA SCM_MGR · 권한 CREATE TABLE |
| 20_PKG_PKG_SCP0098.sql | 5 | 0 | > OK      실행 계정 SCM_MGR · CURRENT_SCHEMA SCM_MGR · 권한 CREATE PROCEDURE · > > SKIP  PACKAGE PKG_SCP0098 — 변경 없음 · 클라우드 원문 = 사내 · > > SKIP  PACKAGE BODY PKG_SCP0098 — 이미 사내와 같음 · 원문 무변경 · SELECT 2행 — [('PKG_SCP0098', 'PACKAGE', 'VALID', '2026-11-17 17:17:12'), ('PKG_SCP0098', 'PACKAGE BODY', 'VALID', '2026-12-15 14:57:24')] · SELECT 0행 |
| 40_GRANT_SCP0098.sql | 2 | 0 | > OK      실행 계정 SCM_MGR · CURRENT_SCHEMA SCM_MGR · > GRANT   EXECUTE ON PKG_SCP0098 TO RL_SCM_SEL · > GRANT   EXECUTE ON PKG_SCP0098 TO SCMP_APP |
| 90_VERIFY.sql | 20 | 0 | > OK      실행 계정 SCM_MGR · CURRENT_SCHEMA SCM_MGR · SELECT 2행 — [('PKG_SCP0098', 'PACKAGE', 'VALID'), ('PKG_SCP0098', 'PACKAGE BODY', 'VALID')] · SELECT 0행 · SELECT 0행 · SELECT 1행 — [('SCM_ADM_MNU_M', '메뉴 행 (메뉴 트리·노출은 클라우드 운영값 존중 — 없을 때만)', 1, 0)] · SELECT 1행 — [('SCM_ADM_API_M', '화면 전용 API', 7, 0)] |
| 99_ROLLBACK.sql | 3 | 0 | > OK      실행 계정 SCM_MGR · CURRENT_SCHEMA SCM_MGR · 권한 CREATE PROCEDURE · > DRY     META ROLLBACK · > DRY     RESTORE PACKAGE PKG_SCP0098 (3202자) · > DRY     RESTORE PACKAGE BODY PKG_SCP0098 (169185자) · > ROLLBACK 완료 (DRY) · SELECT 2행 — [('PKG_SCP0098', 'PACKAGE', 'VALID'), ('PKG_SCP0098', 'PACKAGE BODY', 'VALID')] |
| (정리) | 2 | 0 | 리허설 백업표 2개 삭제 |

## 백업 표 정리 (클라우드 적용·확인 후)

```sql
BEGIN FOR t IN (SELECT TABLE_NAME FROM USER_TABLES WHERE TABLE_NAME LIKE 'ZB\_SCP0098_202612151945\_%' ESCAPE '\') LOOP EXECUTE IMMEDIATE 'DROP TABLE ' || t.TABLE_NAME || ' PURGE'; END LOOP; END;
/
```

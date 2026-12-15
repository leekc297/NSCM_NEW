# SCP0049 클라우드 이관 패키지(DB)(수정본)

- 생성 2026-12-15 11:43 · tools/CloudPkg/cloud_pkg.py 1.4.1 (결정적 빌더 — Claude 미사용)
- 원천 사내 ZIOUI1 (SERVER_HOST=localhost) 조회 2026-12-15 11:43:13 — SOURCE-FRESH
- 이관 범위 = 수정본 — 이관 기준선 없음 → 사내 수정 시각 2026-12-15 00:00:00 이후 바뀐 것만(최근 수정분 · 코드/테이블 LAST_DDL · META 행 CREATION/LAST_UPDATE_DATE). 그 이전 수정 595건 제외 — 그 이전 수정분이 클라우드에 없으면 전체 메뉴 또는 --since 로 기준 시각을 앞당긴다
- 사내 리허설 = OK

## 실행 순서 (클라우드, SCM_MGR, 파일마다 전체 F5)

1. `A_DB/00_PRECHECK_CLOUD.sql` — 사전 확인(읽기 전용) — 공용 객체 누락·컬럼 누락이 있으면 멈추고 전달
1. `A_DB/05_BACKUP_CLOUD.sql` — 현재 상태 백업(ZB_* 표) — 원복 대비
1. `A_DB/20_PKG_PKG_SCP0049.sql` — PKG/코드 — 수정본: 바뀐 구간만 패치(클라우드 USER_SOURCE 치환) · 전체: 지문 다른 SPEC·BODY 만 교체 · Output 창에서 SKIP/APPLY 확인
1. `A_DB/40_GRANT_SCP0049.sql` — 권한·시노님
1. `A_DB/90_VERIFY.sql` — 확인(읽기 전용)
1. `A_DB/99_ROLLBACK.sql` — 원복(문제 시에만)

## 이관 축 점검표

| 축 | 대상 | 이관 | 구분 | 근거 |
|---|---|---|---|---|
| PKG/코드 | PACKAGE PKG_SCP0049 | 포함 | 화면 전용 | 변경 없음 — 적용 안 함(클라우드 같음 확인만 · LAST_DDL 2026-11-17 17:17:12 < 기준 시각 2026-12-15 00:00:00 — 이번 수정분 아님) · LAST_DDL 2026-11-17 17:17:12 |
| PKG/코드 | PACKAGE BODY PKG_SCP0049 | 포함 | 화면 전용 | **수정분만 패치 3개 구간** (기준본: 사내 적용 백업 _artifacts\_apply_corporate\SCP0049_PERF_20261215\PKG_SCP0049_BODY.BEFORE.sql) · LAST_DDL 2026-12-15 11:41:06 |
| GTT | GT_SCP0049 | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_ADD_STD | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_ALL | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_AVG | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_AVG_DATA | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_AVG_MIN_MAX | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_CAL_MM | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_CAPA_HIST | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_DELETE | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_DMY | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_DS | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_INC_VIRTAUL_LINE | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_LANE_SYNC | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_LIMITS_VALID | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_LOOKUP | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_LOSS | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_LTY | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_LTY_RESULT | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_NEW_MODEL | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_NEW_MODEL_MONTH | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_SAVE_DATA | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_SAVE_LOSS_UTIL_LOSS | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_SAVE_LOSS_UTIL_TACT | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_SAVE_NEW_MODEL | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_STD | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_STD_ITEM | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_STD_ITEM_DATA | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_STD_ITEM_TACT | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_STD_ITEM_YIELD | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_TACT_DD | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_TACT_MM | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_UPL_DATA | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_UPL_LU_TACT_DAY | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_UPL_VALID | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_VER_DAY_OF_MONTH | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_VER_LOOKUP | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_VER_MM | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_VER_STD | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_VER_STD_CAL | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SCP0049_VER_STD_SUM | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SC_SCP0049 | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SC_SCP0049_DELETE | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SC_SCP0049_INC_VIRTAUL_LINE | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_SC_SCP0049_LOSS | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_XPGT_SCP0049_ADD_STD | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_XPGT_SCP0049_ALL | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_XPGT_SCP0049_AVG | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_XPGT_SCP0049_AVG_DATA | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_XPGT_SCP0049_AVG_MIN_MAX | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_XPGT_SCP0049_DAILY | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_XPGT_SCP0049_DMY | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_XPGT_SCP0049_LOOKUP | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_XPGT_SCP0049_LTY | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_XPGT_SCP0049_LTY_RESULT | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_XPGT_SCP0049_MM | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_XPGT_SCP0049_STD | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| GTT | GT_XPGT_SCP0049_YEAR | 제외(기준 시각 2026-12-15 00:00:00 이전 수정) | 화면 전용 | 구조 동기화 |
| META | SCM_ADM_MNU_M (메뉴 행 (메뉴 트리·노출은 클라우드 운영값 존중 — 없을 때만)) | 0/1행 | 공용·권한·메뉴 | insert · 키 MNU_ID (PK) |
| META | SCM_ADM_API_M (화면 전용 API) | 0/13행 | 화면 전용 | upsert · 키 API_ID (PK) |
| META | SCM_ADM_API_M (공용 API(이 화면 버튼이 씀)) | 0/1행 | 공용·권한·메뉴 | insert · 키 API_ID (PK) |
| META | SCM_ADM_MNU_BTN_MPG_M (버튼 → API 매핑) | 0/15행 | 화면 전용 | upsert · 키 MNU_ID, SHT_NM, MNU_BTN_CD (PK) |
| META | SCM_ADM_PROC_M (화면 PKG 프로시저 파라미터) | 0/146행 | 화면 전용 | upsert · 키 PROC_NM, COL_NM, COL_TP_CD (PK) |
| META | SCM_ADM_PROC_M (공용 프로시저 파라미터) | 0/20행 | 공용·권한·메뉴 | insert · 키 PROC_NM, COL_NM, COL_TP_CD (PK) |
| META | SCM_ADM_USER_GR_MNU_MPG_M (그룹 메뉴 권한) | 0/9행 | 공용·권한·메뉴 | insert · 키 USER_GR_ID, MNU_ID (PK) |
| META | SCM_ADM_USER_GR_MNU_BTN_MPG_M (그룹 버튼 권한) | 0/120행 | 공용·권한·메뉴 | insert · 키 USER_GR_ID, MNU_ID, SHT_NM, MNU_BTN_CD (PK) |
| META | SCM_MST_SHEET_COLUMNS (시트 컬럼) | 0/70행 | 화면 전용 | upsert · 키 PROGRAM_ID, SHEET_NAME, COLUMN_NAME (유일 키 실측(PK 없음)) |
| META | SCM_MST_SHEET_MEASURE (시트 Measure) | 0/0행 | 화면 전용 | upsert · 키 PROGRAM_ID, SHEET_NAME (유일 키 실측(PK 없음)) |
| META | SCM_ADM_MSG_M (문구(MSG/LBL/MNU) — INSERT NOT EXISTS 전용(#140)) | 0/129행 | 공용·권한·메뉴 | insert · 키 MSG_ID, LANG_CD (논리 키(MSG_ID, LANG_CD)) |
| META | SCM_ADM_CMBO_SQL_M (콤보 SQL(공용) — 없을 때만) | 0/13행 | 공용·권한·메뉴 | insert · 키 SQL_ID, MDU_DIVS_CD (PK) |
| 공용 참조 | SYNONYM SCM_MGR.BUF_ITEM_CONV_CALC_M | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-30 15:29:25 |
| 공용 참조 | FUNCTION SCM_MGR.FN_MULTY_TIME | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 13:38:32 |
| 공용 참조 | SYNONYM SCM_MGR.FP_INSTANCE_FACTORY_M_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.HIST_SCM_ITEM_LINE_ASSIGN_M_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.HIST_SCM_LOSS_M_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.HIST_SCM_TACT_TIME_M_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.HIST_SCM_WORK_CALENDAR_M_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.HIST_SCM_YIELD_M_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.HIS_ITEM_CONV_CALC_M | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-30 15:29:26 |
| 공용 참조 | SYNONYM SCM_MGR.HIS_ITEM_LINE_ASSIGN_EXCEPT_M_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.HIS_ITEM_LINE_ASSIGN_M_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.HIS_TACT_TIME_EXCEPT_M_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.HIS_TACT_TIME_M_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.HIS_YIELD_EXCEPT_M_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.HIS_YIELD_M_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | PROCEDURE SCM_MGR.PR_SCM_ITEM_LINE_VERSION | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-11-17 17:17:13 |
| 공용 참조 | PROCEDURE SCM_MGR.PR_SCM_SYS_LOG_BATCH | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 13:38:36 |
| 공용 참조 | PROCEDURE SCM_MGR.PR_UI_SQL_LOG | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-11-17 17:17:14 |
| 공용 참조 | TABLE SCM_MGR.SCM_ADM_EXCEL_UPLOAD | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 21:19:22 |
| 공용 참조 | TABLE SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-11-17 17:01:47 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_ADM_LOOKUP_VALUE_FP_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | TABLE SCM_MGR.SCM_ADM_USER_GR_MPG_M | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 21:19:22 |
| 공용 참조 | TABLE SCM_MGR.SCM_ADM_USER_M | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 21:19:22 |
| 공용 참조 | FUNCTION SCM_MGR.SCM_ARR_SPL_CNT | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-11-26 17:11:17 |
| 공용 참조 | FUNCTION SCM_MGR.SCM_ARR_SPL_VAL | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-11-26 17:11:17 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_CAPA_MAIL_SEND_H_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_FACTORY_M | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_FACTORY_M_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_ITEM_CONV_CALC_M | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_ITEM_LANE_M_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_ITEM_LINE_ASSIGN_VER_H_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_ITEM_M_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_LINE_ASSIGN_EXCT_VER_H_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_LINE_HIERARCHY_V_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-11-16 12:34:52 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_LINE_M_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_LOSS_M_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_LOSS_REPORT_VER_H_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_LOSS_VER_H_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_MASTER_MANAGER_M_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_MASTER_MANAGER_VER_H_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_MASTER_VERSION_INFO_H_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_MODEL_COMP_TEMP_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_MST_BOM_ENG_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_MST_COMPANY_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | TABLE SCM_MGR.SCM_MST_ITEM_CLASS_M | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-11-25 00:26:00 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_MST_ITEM_CONV_CALC_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_MST_ITEM_CONV_CALC_USE_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_MST_ITEM_LINE_ASSIGN_EXCEPT_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_MST_ITEM_LINE_ASSIGN_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_MST_LINE_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | TABLE SCM_MGR.SCM_MST_SHEET_COLUMNS | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-11-04 12:40:38 |
| 공용 참조 | TABLE SCM_MGR.SCM_MST_SSO_DEPT_INFO | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-11-25 00:19:25 |
| 공용 참조 | TABLE SCM_MGR.SCM_MST_SSO_USER_INFO | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-11-25 00:04:16 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_MST_TACT_TIME_EXCEPT_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_MST_TACT_TIME_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | TABLE SCM_MGR.SCM_MST_TITLESET_USER | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 21:19:15 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_MST_YIELD_EXCEPT_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_MST_YIELD_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_OPERATION_M_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_PLANT_M_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_SITE_M_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | FUNCTION SCM_MGR.SCM_SITE_TIME | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 13:38:32 |
| 공용 참조 | TABLE SCM_MGR.SCM_SYS_CALENDAR_M | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-11-25 00:21:05 |
| 공용 참조 | TABLE SCM_MGR.SCM_SYS_LOG_BATCH | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 13:38:05 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_SYS_LOOKUP_VALUE | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_SYS_LOOKUP_VALUE_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_TACT_TIME_EXCT_VER_H_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_TACT_TIME_VER_H_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_WORK_CALENDAR_M_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_WORK_CAL_VER_H_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_YIELD_EXCT_VER_H_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SYNONYM SCM_MGR.SCM_YIELD_VER_H_SN | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | SEQUENCE SCM_MGR.SEQ1_BUF_ITEM_CONV_CALC_M | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:23 |
| 공용 참조 | SEQUENCE SCM_MGR.SEQ1_HIS_ITEM_CONV_CALC_M | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-11-23 14:27:43 |
| 공용 참조 | FUNCTION SCM_MGR.STRING_SPLIT | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 13:38:33 |
| 공용 참조 | SYNONYM SCM_MGR.XIF_ERP_ITEM_LINE_ASSIGN_S | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-10-09 10:24:22 |
| 공용 참조 | PROCEDURE SCM_MGR.PR_SCP_CAPA_HIST_DATASET | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-11-17 17:17:13 |
| 공용 참조 | PROCEDURE SCM_MGR.PR_SCP_CAPA_LINE_ASSIGN_DELETE_DATASET | 제외 | 공용 | 존재·VALID·컬럼 PRECHECK · LAST_DDL 2026-11-17 17:17:13 |

이름에 화면 ID 가 있지만 백업·임시 사본으로 보고 제외: SCM_ADM_CMBO_SQL_M_BAK20261021_SCP0049, SCM_ADM_EXCEL_COLUMNS_SCP0049_BAK20260922, SCM_MST_SHEET_COLUMNS_BAK20261014_SCP0049, SCM_MST_SHEET_COLUMNS_BAK20261014_SCP0049_SORT, SCM_MST_TITLESET_USER_BAK20261016_SCP0049

## 사내 리허설 (DRY·ROLLBACK — 사내 변경 없음)

| 파일 | 문장 | 실패 | 요약 |
|---|---|---|---|
| 00_PRECHECK_CLOUD.sql | 17 | 0 | > OK      실행 계정 SCM_MGR · CURRENT_SCHEMA SCM_MGR · SELECT 59행 · SELECT 0행 · SELECT 0행 · SELECT 0행 · SELECT 0행 |
| 05_BACKUP_CLOUD.sql | 2 | 0 | > OK      실행 계정 SCM_MGR · CURRENT_SCHEMA SCM_MGR · 권한 CREATE TABLE |
| 20_PKG_PKG_SCP0049.sql | 5 | 0 | > OK      실행 계정 SCM_MGR · CURRENT_SCHEMA SCM_MGR · 권한 CREATE PROCEDURE · > > SKIP  PACKAGE PKG_SCP0049 — 변경 없음 · 클라우드 원문 = 사내 · > > SKIP  PACKAGE BODY PKG_SCP0049 — 이미 사내와 같음 · 원문 무변경 · SELECT 2행 — [('PKG_SCP0049', 'PACKAGE', 'VALID', '2026-11-17 17:17:12'), ('PKG_SCP0049', 'PACKAGE BODY', 'VALID', '2026-12-15 11:41:06')] · SELECT 0행 |
| 40_GRANT_SCP0049.sql | 2 | 0 | > OK      실행 계정 SCM_MGR · CURRENT_SCHEMA SCM_MGR · > GRANT   EXECUTE ON PKG_SCP0049 TO RL_SCM_SEL · > GRANT   EXECUTE ON PKG_SCP0049 TO SCMP_APP |
| 90_VERIFY.sql | 20 | 0 | > OK      실행 계정 SCM_MGR · CURRENT_SCHEMA SCM_MGR · SELECT 2행 — [('PKG_SCP0049', 'PACKAGE', 'VALID'), ('PKG_SCP0049', 'PACKAGE BODY', 'VALID')] · SELECT 0행 · SELECT 0행 · SELECT 1행 — [('SCM_ADM_MNU_M', '메뉴 행 (메뉴 트리·노출은 클라우드 운영값 존중 — 없을 때만)', 1, 0)] · SELECT 1행 — [('SCM_ADM_API_M', '화면 전용 API', 13, 0)] |
| 99_ROLLBACK.sql | 3 | 0 | > OK      실행 계정 SCM_MGR · CURRENT_SCHEMA SCM_MGR · 권한 CREATE PROCEDURE · > DRY     META ROLLBACK · > DRY     RESTORE PACKAGE PKG_SCP0049 (6868자) · > DRY     RESTORE PACKAGE BODY PKG_SCP0049 (1198912자) · > ROLLBACK 완료 (DRY) · SELECT 2행 — [('PKG_SCP0049', 'PACKAGE', 'VALID'), ('PKG_SCP0049', 'PACKAGE BODY', 'VALID')] |
| (정리) | 2 | 0 | 리허설 백업표 2개 삭제 |

## 백업 표 정리 (클라우드 적용·확인 후)

```sql
BEGIN FOR t IN (SELECT TABLE_NAME FROM USER_TABLES WHERE TABLE_NAME LIKE 'ZB\_SCP0049_202612151143\_%' ESCAPE '\') LOOP EXECUTE IMMEDIATE 'DROP TABLE ' || t.TABLE_NAME || ' PURGE'; END LOOP; END;
/
```

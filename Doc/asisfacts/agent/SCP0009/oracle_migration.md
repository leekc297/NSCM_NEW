# SCP0009 Oracle 전환 분석

## 1. 호출 SP 인벤토리 (12개)

| SP | 호출 엔드포인트 | 구분 | 쓰기 대상 | 하위 EXEC |
|---|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | DM.DM0003_GET_BUCKET_TYPE_CODE | 조회 | 없음 | 없음 |
| SCP0009_GET_SHIPMENT_PLAN_FG | SCP.SCP0009_GET_SHIPMENT_PLAN_FG | 조회 | 임시 테이블만 | 없음 |
| SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL | SCP.SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL | 조회 | 임시 테이블만 | 없음 |
| SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_WEEKLY | SCP\Analysis\SCP0009_Shipment_Plan_FG#SaveShipmentPlanFGWeekly | 저장 | SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_FG_H, SCP_ANL_SHIPMENT_PLAN_FIX_H, SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH_CALL_TRAN, PR_SCP_ANL_SHIPMENT_PLAN_FG_FIX_HIST_DATASET, PR_SCP_ANL_SHIPMENT_PLAN_FG_HIST_DATASET |
| SCP0013_GET_PLAN_TYPE_SAVE_YN | SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN | 조회 | 없음 | 없음 |
| SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING | SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING | 조회 | 없음 | 없음 |
| SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM | SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM | 조회 | 없음 | 없음 |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | 조회 | 없음 | 없음 |
| SCM0001_GET_SCP_DAILY_PLAN_PERIOD | SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD | 조회 | 없음 | 없음 |
| SCM0001_GET_SCP_DAY_PERIOD | SCP.SCM0001_GET_SCP_DAY_PERIOD | 조회 | 없음 | 없음 |
| SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX_DATASET | SCP\Analysis\SCP0009_Shipment_Plan_FG#SaveShipmentPlanFGFix | 저장 | SCP_ANL_SHIPMENT_PLAN_FIX, SCP_ANL_SHIPMENT_PLAN_FIX_H, SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH, PR_SCP_ANL_SHIPMENT_PLAN_FG_FIX_HIST_DATASET |
| PR_SCM_SYS_LOG_BATCH | SCP.PR_SCM_SYS_LOG_BATCH | 로그 | SCM_SYS_LOG_BATCH | 없음 |

## 2. SP별 참조 객체

| SP | 원장, 마스터 | 함수 | 임시 테이블 | 동적 SQL |
|---|---|---|---|---|
| SCP0009_GET_SHIPMENT_PLAN_FG | SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCM_MST_SHEET_MEASURE, SCP_ANL_BOD_N_V_PLAN_H, SCP_ANL_SHIPMENT_PLAN_FG, HIST_SCP_ANL_SHIPMENT_PLAN_FG, SCM_ITEM_M_SN, SCM_MST_SITE, SCM_ADM_LOOKUP_MASTER_DETAIL, SSP_MST_MODEL_USER, SCM_DNM_EXFACTORY_RESULT, SCM_DNM_SCS_SHIP_RESULT, SCP_MST_FINAL_ITEM, SSP_ANL_SHIP_CONFIRM, SCM_MST_SITE_ITEM, SCM_MST_PLAN_DETAIL, SCM_MST_MODELING, SCM_MST_PLAN, SCP_PLAN_VERSION_V, SCP_ANL_SHIPMENT_PLAN_FIX, SCM_MST_ITEM_SN, SCM_MST_DIVISION | STRING_SPLIT, FN_GET_ITEM_LIKE_CONDITION, FN_GET_ITEM_NICKNAME, FN_GET_DIVISION_DIV, FN_SCM_GET_WHERE_SQL, SCM_ARR_SPL_VAL, FN_SCM_SPLIT | 9개 (#TMP_SCP0009_MEASURE, #TMP_SCP0009_STD, #TMPSCP0009_RESULT_TEMP, #TMP_SCP0009_FG_VALUE, #TMP_SCP0009_ADD_MEASURE, #TMP_SCP0009_PLAN, #TMP_SCP0009_RSLT_TMP, #TMP_SCP0009_RSLT, #TMP_SCP0009_FNL_RSLT_PLAN) | 있음 |
| SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL | 위 목록에서 SCM_ITEM_M_SN 없음, 나머지 같음 | 위와 같음 | 11개 (위 목록에서 #TMP_SCP0009_FG_VALUE 없음, #TMP_SCP0009_ADD_CALENDAR, #TMP_SCP0009_RSLT_TMP2, #TMPSCP0009_RESULT_TEMP0 추가) | 있음 |
| SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_WEEKLY | SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_FIX, SCP_MST_BOD_N_V, SCM_SYS_CALENDAR_M, SCP_MST_SHIPMENT_LOT_SIZE, SCM_ADM_LOOKUP_MASTER_DETAIL | FN_MULTY_TIME, FN_WEEKOFDAY_DATE | 4개 (#TBLDYNAMIC_SCP0009, #LAST_INFO_TABLE, #SHIPMENT_EXIST_DATA, #SHIPMENT_EXIST_INFO) | 있음 |
| SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX_DATASET | SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_FIX | 없음 | 1개 (#TBLDYNAMIC_SCP0009FIX) | 없음 |
| SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING | SCP_ANL_PROBLEM_REPORT_PEGGING, SCM_ADM_LOOKUP_MASTER_DETAIL | FN_GET_LOOKUP_CODE_DESC, FN_SCM_SPLIT | 없음 | 없음 |
| SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM | SCP_ANL_PROBLEM_REPORT_DESC | FN_SCM_SPLIT | 없음 | 없음 |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M | 없음 | 없음 | 없음 |
| SCM0001_GET_SCP_DAILY_PLAN_PERIOD | SCM_MST_DIVISION | 없음 | 없음 | 없음 |
| SCM0001_GET_SCP_DAY_PERIOD | SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL, CTE_DATE | FN_MULTY_TIME, FN_WEEKOFDAY_DATE | 없음 | 없음 |
| SCP0013_GET_PLAN_TYPE_SAVE_YN | SCM_MST_MODELING, SCM_MST_PLAN_DETAIL, SCM_MST_PLAN, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | 없음 | 없음 |
| DM0003_GET_BUCKET_TYPE_CODE | SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | 없음 | 없음 |
| PR_SCM_SYS_LOG_BATCH | SCM_SYS_LOG_BATCH | 없음 | 없음 | 없음 |

GET 2종의 PLAN_SSP, RESULT_ERP_C_EXIST, RESULT_ERP_C_NON 은 SELECT 대상으로 잡혔음. 테이블과 CTE 구분 확인 필요.

## 3. 공통코드 분기 (CommonData.CommonDataList)

| code | 호출 위치 | 처리 SP | 참조 테이블 |
|---|---|---|---|
| LookupCommon | InitControls:499, 502 | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| EndCustomerByDivision40 | clbTeam_SelectedIndexChanged:4740 | UP_FX_GetCommonDataList | SCM_MST_SITE_ITEM, SCM_MST_SSO_USER_INFO, SCM_MST_SSO_DEPT_INFO, SCM_ADM_LOOKUP_MASTER_DETAIL, STRING_SPLIT |
| SiteByEndCustomer40 | clbTeam_SelectedIndexChanged:4743 | UP_FX_GetCommonDataList, UP_FX_GETCOMMONDATALIST_DM | SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_MST_SSO_USER_INFO, SCM_MST_SSO_DEPT_INFO, TB_FX_USERGROUPAUTHEXTENTION, SCM_ADM_LOOKUP_MASTER_DETAIL, STRING_SPLIT |

LookupCommon 2회 호출의 lookup 코드값은 Fact Pack 에 없어 확인 필요. clbTeam 분기는 UserInfoContext.Current NowGroupID 를 읽음.

## 4. FoxQuery 미등록, 직접 호출

| 엔드포인트 | 경로 | SP |
|---|---|---|
| `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFGWeekly] | DataNoSql.ExcuteProcedure > DataService.CommonRunProcedure > DataService.CommonRunProcedure2 > DataService._innerRunProcedureCustomTable | SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_WEEKLY |
| `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFGFix] | 위와 같음 | SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX_DATASET |

저장 2종은 FoxQuery 키(fox) 대신 procedure 키 `SCP\Analysis\SCP0009_Shipment_Plan_FG#...` 로 SP 를 찾고 DataTable 을 통째로 넘기는 CustomTable 방식임. 나머지 조회 SP 10개는 FoxQuery MATCH 임.

## 5. 저장 파라미터

| SP | 화면이 넘기는 컬럼 |
|---|---|
| SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_WEEKLY | A, p_active_flag, p_division_id, p_plan_start_yyyymmdd, p_plan_type, p_seq, p_biz_type, p_project_code, p_item_id, p_to_site, p_incoterms, p_from_site, p_bod_id, p_measure, p_yyyymmdd, p_qty, p_origin_from_division_id, p_origin_to_division_id, p_electrode_type, p_created_by, p_last_updated_by, p_time_zone, p_bucket_type, p_trans_mode, debug_mode, p_first_row, p_last_row |
| SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX_DATASET | p_active_flag, p_division_id, p_plan_start_yyyymmdd, p_plan_type, p_seq, p_biz_type, p_item_id, p_to_site, p_from_site, p_project_code, p_incoterms, p_bod_id, p_yyyymmdd, p_qty, p_origin_from_division_id, p_origin_to_division_id, p_electrode_type, p_fix_reason, p_bucket_type, p_created_by, p_last_updated_by, p_time_zone, debug_mode |

결과는 result.Rows[0] 의 result_code, result_cnt, err_message 를 읽음. dRow 쪽은 p_trans_mode 가 목록에 없음. 두 경로 차이 확인 필요.

## 6. Oracle 전환 확인 포인트

| 번호 | 대상 | 내용 |
|---:|---|---|
| 1 | STRING_SPLIT | SCP0009_GET_SHIPMENT_PLAN_FG, SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL, UP_FX_GetCommonDataList, UP_FX_GETCOMMONDATALIST_DM 에서 사용. MSSQL 전용 함수라 대체 필요 |
| 2 | 임시 테이블 | GET 2종 합계 20개, SAVE 2종 합계 5개. GTT 또는 WITH 절 전환 필요 |
| 3 | 동적 SQL | SCP0009_GET_SHIPMENT_PLAN_FG, SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL, SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_WEEKLY 3개. FN_SCM_GET_WHERE_SQL 이 만든 조건문 문법 변환 필요 |
| 4 | CustomTable 저장 | 저장 2종은 화면 DataTable 을 #TBLDYNAMIC_SCP0009, #TBLDYNAMIC_SCP0009FIX 로 받음. Oracle 에서 배열 파라미터 또는 GTT 적재 방식 결정 필요 |
| 5 | 트랜잭션 로그 | WEEKLY 는 PR_SCM_SYS_LOG_BATCH_CALL_TRAN, FIX_DATASET 은 PR_SCM_SYS_LOG_BATCH 를 내부 EXEC. 화면도 SCM_SYS_LOG_BATCH:4707 에서 PR_SCM_SYS_LOG_BATCH 를 별도 호출함. 자율 트랜잭션 여부 확인 필요 |
| 6 | 이력 SP | PR_SCP_ANL_SHIPMENT_PLAN_FG_FIX_HIST_DATASET, PR_SCP_ANL_SHIPMENT_PLAN_FG_HIST_DATASET 는 이번 Fact Pack 에 본문 없음. 별도 전환 대상 확인 필요 |
| 7 | 별칭 DML | UPDATE:A, UPDATE:B, UPDATE:X, DELETE:A 의 실제 테이블 확인 필요. Oracle UPDATE FROM 문법 없음 |
| 8 | 함수 | FN_MULTY_TIME, FN_WEEKOFDAY_DATE, FN_GET_ITEM_LIKE_CONDITION, FN_GET_ITEM_NICKNAME, FN_GET_DIVISION_DIV, FN_GET_LOOKUP_CODE_DESC, FN_SCM_SPLIT, SCM_ARR_SPL_VAL 전환 여부 확인 필요 |
| 9 | 주석 처리된 SP | SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG, SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX, SCP0011_GET_LAST_PLAN_VERSION, SCM0001_GET_SCP_PERIOD, GET_DATE_RANGE_1MONTH 는 주석 처리됨. 전환 대상 아님 |

## 7. 난이도 근거

| SP | 근거 |
|---|---|
| SCP0009_GET_SHIPMENT_PLAN_FG | 원장, 마스터 22개, 함수 7개, 임시 테이블 9개, 동적 SQL |
| SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL | 원장, 마스터 21개, 함수 7개, 임시 테이블 11개, 동적 SQL |
| SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_WEEKLY | 테이블 쓰기 4개, 하위 EXEC 3개, 임시 테이블 4개, 동적 SQL |
| SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX_DATASET | 테이블 쓰기 3개, 하위 EXEC 2개, 임시 테이블 1개 |
| 그 외 8개 | 참조 테이블 1~4개, 임시 테이블, 동적 SQL 없음 |

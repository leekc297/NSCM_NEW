# SCP0025 Oracle 전환 분석

## 1. 호출 SP 인벤토리

| SP | 엔드포인트 | 호출 지점 | EXEC 체인 | 참조 객체 |
|---|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | DM.DM0003_GET_BUCKET_TYPE_CODE | GetBucketType:227 | 없음 | SELECT SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCP0025_GET_SHIPMENT_PLAN_FIX | SCP.SCP0025_GET_SHIPMENT_PLAN_FIX | FindData_Main:541 | 없음 | SELECT SCP_ANL_SHIPMENT_PLAN_FIX, SCP_MST_BOD_N_V, SCM_SYS_CALENDAR_M, SCM_MST_DIVISION. CREATE, INSERT #TBLDYNAMICPIVOT_SCP0025. REF FN_GET_DIVISION_DIV, STRING_SPLIT. 동적 SQL |
| SCM0001_GET_SCP_DAILY_PLAN_PERIOD | SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GetLastRange:729 | 없음 | SELECT SCM_MST_DIVISION |
| SCM0001_GET_SCP_DAY_PERIOD | SCP.SCM0001_GET_SCP_DAY_PERIOD | GetDayRange:743 | 없음 | SELECT SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL, CTE_DATE. REF FN_MULTY_TIME, FN_WEEKOFDAY_DATE |
| SCP0025_SAVE_SHIPMENT_PLAN_FIX_DATASET | SCP\Analysis\SCP0025_ShipmentPlanFix#SaveShipmentPlanFix | SaveData_FixInfo_U:1097 | EXEC PR_SCM_SYS_LOG_BATCH | 아래 1-1 |
| PR_SCM_SYS_LOG_BATCH | SCP.PR_SCM_SYS_LOG_BATCH | SCM_SYS_LOG_BATCH:1156 | 없음 | INSERT SCM_SYS_LOG_BATCH |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | GetSpdTitle:1182 | 없음 | SELECT SCM_SYS_CALENDAR_M |

### 1-1. SCP0025_SAVE_SHIPMENT_PLAN_FIX_DATASET 참조 객체 (23건)

| 구분 | 객체 |
|---|---|
| 쓰기 | INSERT SCP_ANL_SHIPMENT_PLAN_FIX_H, INSERT SCM_SYS_LOG_BATCH, DELETE A (별칭 A 실제 테이블 확인 필요) |
| 읽기 | SCP_ANL_SHIPMENT_PLAN_FIX, SCP_PLAN_INFO, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_DIVISION, SCP_MST_BOD, SCP_MST_BOD_ITEM, SCM_MST_BUCKET, SCM_MST_PLANT_SN, SCM_MST_SITE, BOD_ITEM |
| 임시 테이블 | #JV_ESS_SCM_SITE_MAP, #DIVISION_LAST_PLAN_INFO, #BOD_ITEM (각각 INSERT 후 SELECT) |
| 함수 | FN_GET_JV_REAL_ESS_VIRTUAL_SITE_MAP |
| 하위 SP | EXEC PR_SCM_SYS_LOG_BATCH |

화면 입력 파라미터(SaveData_FixInfo_U): p_active_flag, p_division_id, p_operation_group, p_item_id, p_to_site, p_from_site, p_bod_id, p_yyyymmdd, p_project_code, p_incoterms, p_qty, p_origin_from_division_id, p_origin_to_division_id, p_electrode_type, p_created_by (15개). 반환: result_code, result_cnt, err_message.

## 2. 공통코드 분기

| 호출 | code | 처리 SP | 테이블 | 호출 지점 |
|---|---|---|---|---|
| biz:CommonData.CommonDataList | LookupCommon | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | InitControls:192, 195 |
| biz:CommonData.CommonDataList | SpreadTitle | UP_FX_GetCommonDataList | SCM_MST_SHEET_COLUMNS | GetSpdTitle:280 |

LookupCommon 2회 호출의 LOOKUP 코드값 미확인.

## 3. FoxQuery 미등록, 직접호출 SP

| 구분 | 건수 | 내용 |
|---|---:|---|
| FoxQuery 미등록 | 0 | fox 호출 7건 MATCH |
| 프로시저명 직접 실행 | 1 | GeneralRunProcedureCustomTable [procedure=SaveShipmentPlanFix] → SCP0025_SAVE_SHIPMENT_PLAN_FIX_DATASET |
| 주석 처리됨 | 2 | SCP.GET_DATE_RANGE_1MONTH(709), SCP.SCM0001_GET_SCP_PERIOD(710). 전환 대상 아님 |
| 도메인 외 호출 | 1 | DM.DM0003_GET_BUCKET_TYPE_CODE (DM 도메인 SP) |

## 4. 전환 확인 포인트

| SP | 확인 포인트 | 난이도 | 근거 |
|---|---|---|---|
| SCP0025_GET_SHIPMENT_PLAN_FIX | STRING_SPLIT 은 MSSQL 키워드(절대 금지 ⑩). Oracle 분할 방식으로 바꿈. #TBLDYNAMICPIVOT_SCP0025 임시 테이블 대체 필요. 동적 피벗 SQL 은 Oracle 칸 수 1000 한도(ORA-01792) 점검 대상. FN_GET_DIVISION_DIV Oracle 존재 여부 확인 필요 | 상 | 참조 10건, 임시 테이블 1, 동적 SQL 1 |
| SCP0025_SAVE_SHIPMENT_PLAN_FIX_DATASET | 임시 테이블 3개 대체 필요. DELETE A 별칭 대상 확인 필요. FN_GET_JV_REAL_ESS_VIRTUAL_SITE_MAP 존재 여부 확인 필요. BOD_ITEM 이 CTE 인지 테이블인지 확인 필요. 하위 EXEC PR_SCM_SYS_LOG_BATCH 와 화면 1156 호출이 겹침 | 상 | 참조 23건, 쓰기 3건, 임시 테이블 3 |
| SCM0001_GET_SCP_DAY_PERIOD | CTE_DATE 재귀 여부 확인 필요. FN_MULTY_TIME, FN_WEEKOFDAY_DATE 존재 여부 확인 필요 | 중 | 함수 2, CTE 1 |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | 결과 컬럼(COLUMN_NAME, COLUMN_LABEL_NAME, DAY_CODE, LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME)을 날짜 컬럼 생성에 씀. 컬럼명, 순서 유지 필요 | 하 | 참조 1건 |
| SCM0001_GET_SCP_DAILY_PLAN_PERIOD | 결과값으로 btnWLast 텍스트를 만듦 | 하 | 참조 1건 |
| DM0003_GET_BUCKET_TYPE_CODE | Bucket 코드값 DAILY, WEEKLY, MONTHLY 를 화면 코드가 문자열 비교함. 코드값 유지 필요 | 하 | 참조 1건 |
| PR_SCM_SYS_LOG_BATCH | INSERT 1건. 공용 로그 SP | 하 | 참조 1건 |

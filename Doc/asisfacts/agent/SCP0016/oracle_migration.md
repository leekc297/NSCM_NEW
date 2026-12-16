# SCP0016 Oracle 전환 분석

## 1. 호출 SP 인벤토리

| SP | 호출 위치 | 참조 테이블 | 함수 | 임시 테이블 | 동적 SQL |
|---|---|---|---|---|---|
| SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL | FindData_Main:739 | SCM_MST_TITLESET_USER, SCP_MST_BOD_N_V, SCM_SYS_CALENDAR_M, SCM_MST_DIVISION | FN_GET_IN_STR, FN_GET_DIVISION_DIV, FN_SCM_SPLIT | #TMP_SCP0016_DATA1, #TMP_SCP0016_BOD_N_V, #TBLDYNAMICPIVOT_SCP0016 | 있음 |
| SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL | FindData_Main:782 | SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCM_MST_DIVISION | FN_GET_IN_STR, FN_GET_DIVISION_DIV, FN_SCM_SPLIT | #TBLDYNAMICPIVOT_SCP0016 | 있음 |
| SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | GetSpdTitle:1123 | SCM_SYS_CALENDAR_M | 없음 | #T_M, #T_W, #T_D, #T_WHOLE | 없음 |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GetSpdTitle:1123 | SCM_SYS_CALENDAR_M | 없음 | 없음 | 없음 |

### EXEC 체인

- SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL: 다른 SP EXEC 없음. #TMP_SCP0016_BOD_N_V 에 SCP_MST_BOD_N_V 결과를 INSERT 함
- SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL: 다른 SP EXEC 없음
- SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO: SCM_SYS_CALENDAR_M → #T_M → #T_W → #T_D → #T_WHOLE 순서로 적재함
- SCP0009_GET_SHEET_CALENDAR_3SPAN: SCM_SYS_CALENDAR_M 단일 SELECT 임
- SCP0009 계열 2개는 SP 이름 접두어가 SCP0009 임. 다른 화면 공용 여부 미확인

## 2. 공통코드 분기

| 엔드포인트 | code | SP | 테이블 | 호출 줄 |
|---|---|---|---|---|
| biz:CommonData.CommonDataList | LookupCommon | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | InitControls:207, 210 |

- LOOKUP 코드 값(어느 콤보에 어떤 LOOKUP_TYPE 인지) 확인 필요

## 3. FoxQuery 미등록, 직접 호출 SP

| 구분 | 건수 |
|---|---:|
| FoxQuery 미등록 | 0 |
| 직접 호출 SP | 0 |
| 주석 처리됨 | 4 |

- 주석 처리됨 4건: SCP.SCP0011_GET_LAST_PLAN_VERSION(267줄), SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL(825줄), SCP.GET_DATE_RANGE_1MONTH(1156줄), SCP.SCM0001_GET_SCP_PERIOD(1157줄). 전환 대상에서 제외함

## 4. 전환 확인 포인트

| 번호 | 대상 | 확인 내용 |
|---:|---|---|
| 1 | #TMP_SCP0016_DATA1, #TMP_SCP0016_BOD_N_V, #TBLDYNAMICPIVOT_SCP0016 | MSSQL 임시 테이블 3개. GTT 또는 WITH 절 전환 필요 |
| 2 | #T_M, #T_W, #T_D, #T_WHOLE | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO 임시 테이블 4개. GTT 또는 WITH 절 전환 필요 |
| 3 | DYNAMIC@SCP0016 2개 SP | 동적 피벗. EXECUTE IMMEDIATE, SYS_REFCURSOR 반환 구조 필요. 피벗 컬럼 수가 Period 길이에 비례하므로 ORA-01792(1000컬럼) 한도 점검 필요 |
| 4 | FN_GET_IN_STR, FN_GET_DIVISION_DIV, FN_SCM_SPLIT | Oracle 동일 함수 존재 여부 미확인 |
| 5 | SCM_MST_TITLESET_USER | 2개 SCP0016 SP 공통 참조. 메타 20행(SCP0016 값 보유) |
| 6 | SCP_MST_BOD_N_V | 뷰 여부, Oracle 이관 여부 미확인 |
| 7 | 반환 컬럼 | SP 실행 결과 미확보. 메타 28컬럼과 결과 컬럼 대조 필요 |
| 8 | GetSpdTitle 반환 컬럼 | COLUMN_NAME, COLUMN_LABEL_NAME, MMDD_LABEL_NAME, LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME, DAY_CODE, SORT_ORDER_NO 를 화면이 읽음. Oracle 결과 컬럼명 일치 필요 |
| 9 | MSSQL 키워드 | SP 본문 미확보. DATEADD, CHARINDEX, ISNULL 등 잔존 여부 확인 필요 |

## 5. 난이도

| SP | 근거 | 난이도 |
|---|---|---|
| SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL | 동적 SQL, 임시 테이블 3개, 함수 3개, 테이블 4개 | 상 |
| SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL | 동적 SQL, 임시 테이블 1개, 함수 3개, 테이블 3개 | 상 |
| SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | 임시 테이블 4개, 테이블 1개 | 중 |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | 테이블 1개 SELECT | 하 |

- 기준: 동적 SQL 있으면 상, 임시 테이블만 있으면 중, 단일 SELECT 하

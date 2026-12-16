# SCP0018 Oracle 전환 분석

## 1. 호출 SP 인벤토리

| SP | 호출 위치 | 참조 테이블 | 임시 객체 | 함수 | 동적 SQL |
|---|---|---|---|---|---|
| SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL | FindData_Main:680 | SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M | #TBLDYNAMICPIVOT_SCP0018 | FN_GET_IN_STR, FN_SCM_SPLIT | 있음 |
| SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | GetSpdTitle:999 | SCM_SYS_CALENDAR_M | #T_M, #T_W, #T_D, #T_WHOLE | 없음 | 없음 |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GetSpdTitle:999 | SCM_SYS_CALENDAR_M | 없음 | 없음 | 없음 |
| UP_FX_GetCommonDataList | CommonData.CommonDataList (InitControls:199, SetChangedControl:585, 590) | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 미추출 | 미추출 | 미추출 |

### 1-1. EXEC 체인

| 진입 SP | 체인 |
|---|---|
| SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL | EXEC SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL → SELECT SCM_MST_TITLESET_USER → CREATE #TBLDYNAMICPIVOT_SCP0018 → 동적 SQL → SELECT SCM_SYS_CALENDAR_M |
| SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | SELECT SCM_SYS_CALENDAR_M → INSERT #T_M → INSERT #T_W → INSERT #T_D → CREATE, INSERT #T_WHOLE → SELECT #T_WHOLE |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | SELECT SCM_SYS_CALENDAR_M |

다른 SP 를 EXEC 하는 하위 호출은 3개 SP 에 없음.

## 2. 공통코드 분기

| 엔드포인트 | code | 분기 SP | 테이블 | 채우는 컨트롤 |
|---|---|---|---|---|
| biz:CommonData.CommonDataList | LookupCommon | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 확인 필요 (호출 3건) |

LOOKUP 코드값(LOOKUP_TYPE 등)은 Fact Pack에 없음. 콤보별 코드값 확인 필요.

## 3. FoxQuery 미등록, 직접호출 SP

| 구분 | 건수 | 내용 |
|---|---:|---|
| FoxQuery 미등록 | 0 | 활성 엔드포인트 3개 상태 MATCH |
| 직접 호출 SQL | 0 | 없음 |
| 확인 필요 키 | 0 | Fact Pack 7장 0건 |
| 주석 처리됨 | 2 | SCP.GET_DATE_RANGE_1MONTH(1024), SCP.SCM0001_GET_SCP_PERIOD(1025). 전환 대상 아님 |

## 4. 메타 테이블 행

| 메타 테이블 | 행 수 | 전환 대상 |
|---|---:|---|
| SCM_MST_SHEET_COLUMNS | 24 | 시트 "Waterfall Shipment Plan" 컬럼 메타 |
| SCM_MST_SHEET_MEASURE | 13 | CELL 5행, ELECTRODE 8행 |
| TB_FX_SearchCondition | 27 | 조회조건 저장값 |
| TB_FX_GroupMenuAuth | 13 | 그룹별 메뉴 권한 |
| TB_FX_Favorite | 3 | 즐겨찾기 |
| TB_FX_MenuItemInfo | 1 | 메뉴 |
| TB_FX_ProgramInfo | 1 | 프로그램 |
| SCM_ADM_DB_SCRIPT_BACKUP | 4 | 스크립트 백업. 이관 대상 여부 확인 필요 |

## 5. Oracle 전환 시 확인 포인트

| 번호 | SP | 항목 | 근거 |
|---:|---|---|---|
| 1 | SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL | #TBLDYNAMICPIVOT_SCP0018 임시 테이블을 GTT 또는 WITH 절로 바꿈 | CREATE:#TBLDYNAMICPIVOT_SCP0018 |
| 2 | SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL | 동적 피벗 SQL 을 Oracle 동적 SQL(OPEN FOR, SYS_REFCURSOR)로 바꿈. 기간 컬럼 수가 Oracle SELECT 칸 한도 1000(ORA-01792)를 넘는 기간 확인 필요 | DYNAMIC@ |
| 3 | SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL | FN_GET_IN_STR, FN_SCM_SPLIT 의 Oracle 대응 함수 유무 | REF 2건. Oracle 존재 여부 미확인 |
| 4 | SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL | SCM_MST_TITLESET_USER 사용자별 타이틀 설정 읽기 유지 | SELECT:SCM_MST_TITLESET_USER |
| 5 | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | #T_M, #T_W, #T_D, #T_WHOLE 4개 임시 테이블 처리. ISO 주차 계산 함수 대응 확인 필요 | INSERT, SELECT 체인 |
| 6 | SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M 단일 SELECT | 체인 1단계 |
| 7 | SCP0009 SP 2개 | SCP0009 화면과 공용 SP 임. SCP0018 전용으로 바꾸지 않고 공용 PKG 로 둘지 확인 필요 | SP 이름 접두어 SCP0009 |
| 8 | 결과 컬럼 | 날짜 컬럼 COLUMN_NAME 에 "B_" 포함 여부, DAY_CODE(SAT, SUN), LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME, MMDD_LABEL_NAME 컬럼명을 그대로 반환해야 함 | InitSpreadDateColumnISO, InitSpreadDateColumnNotISO |
| 9 | 결과 컬럼 | 소문자 필드명(key_idx, division_id 등 21개)과 대문자 필드명(DIVISION_NAME, ELECTRODE_TYPE 등)이 섞여 있음. Oracle 반환 별칭 대소문자 처리 확인 필요 | InitSpread:255~275 |

## 6. 난이도

| SP | 난이도 | 근거 |
|---|---|---|
| SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL | 상 | 임시 테이블 1개, 동적 SQL, 함수 2개 |
| SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | 중 | 임시 테이블 4개, 참조 테이블 1개 |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | 하 | 참조 테이블 1개 SELECT |
| UP_FX_GetCommonDataList | 하 | 프레임워크 공통 조회. TO-BE 공통 콤보 사용 여부 확인 필요 |

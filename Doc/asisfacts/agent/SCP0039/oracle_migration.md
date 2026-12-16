# SCP0039 Oracle 전환 점검

## 1. 호출 SP 인벤토리

| SP | 호출 위치 | 참조 객체 | EXEC 체인 | 전환 확인 포인트 |
|---|---|---|---|---|
| SCP0121_GET_SEARCH_INFO | GetSearchInfo:248 | SELECT: SCM_MST_DIVISION, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_LINE_OSP, SCM_MST_SITE, SCM_MST_VENDOR, SCP_MST_CAPA_LINE, SCP_OPMZ_PLAN_GR_M, SCM_ADM_LOOKUP_MASTER, SCM_OPERATION_M_SN | 자기 자신 1단계 | 임시 테이블 #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO 3개 INSERT 후 SELECT. GTT 또는 WITH 절로 바꿈. SP 이름이 SCP0121 이므로 SCP0121 화면과 공용 여부 확인 필요 |
| SCM0003_GET_LOOKUP_MASTER_DETAIL | getLookupMasterValidation:520 | SELECT: SCM_ADM_LOOKUP_MASTER_DETAIL | 자기 자신 1단계 | 단일 테이블 조회. SCM0003 화면과 공용 여부 확인 필요 |
| UP_FX_GetGSCMAuthenticationMenuList | GoPage:1144 | SELECT: TB_FX_MENUITEMINFO, TB_FX_USER, TB_FX_USERGROUPINFO, TB_FX_GROUPMENUAUTH, SCM_ADM_LOOKUP_MASTER_DETAIL, TB_FX_USERGROUPAUTHEXTENTION, TB_FX_PROGRAMINFO | 자기 자신 1단계 | CTE MENUCTE1 사용. 재귀 여부 확인 후 Oracle 재귀 WITH 또는 CONNECT BY 로 바꿈. 프레임워크 공통 메뉴 권한 SP 임 |
| UP_FX_GetCommonDataList | SetCalendar:1238, 1255 | SELECT: SCM_SYS_CALENDAR_M, REF: FN_MULTY_TIME | biz:CommonData.CommonDataList 경유 | 공통코드 분기 SP. FN_MULTY_TIME 함수 Oracle 이관 여부 확인 필요 |

## 2. 공통코드 분기

| code | 호출 위치 | SP | 참조 테이블 | 읽는 값 |
|---|---|---|---|---|
| PERIOD_DEFAULT | SetCalendar:1238 | UP_FX_GetCommonDataList | SCM_SYS_CALENDAR_M, 함수 FN_MULTY_TIME | dt.Rows[0] FROM_VALUE, TO_VALUE |
| CalendarMonth | SetCalendar:1255 | UP_FX_GetCommonDataList | SCM_SYS_CALENDAR_M | YYYYMM, YYYYMM_NAME 로 월 컬럼 생성 |

## 3. FoxQuery 미등록, 동적 호출 SP

| 엔드포인트 | 위치 | 상태 | 내용 |
|---|---|---|---|
| `{?arg:pProcedureNm}` | FindDataAll:556 | UNRESOLVED | 호출할 프로시저명을 실행 시점 값으로 넘김 |
| `{?arg:pProcedureNm}` | SpdMain_CellClick:990 | UNRESOLVED | 같음 |
| `{p:pProcedureNm}` | FindData:623 | TEMPLATE | 받은 프로시저명으로 FoxQuery 호출 |

- Validation Info 의 PROCEDURE_NAME 컬럼은 dtMasterValidation SEGMENT5 값을 씀(InsertBaseRow:832, 850). pProcedureNm 출처가 이 값인지 확인 필요
- 동적 호출 대상 SP 목록은 SCM_ADM_LOOKUP_MASTER_DETAIL SEGMENT5 값 조회로 확정해야 함. 목록 미확인
- 대상 SP 별 Oracle 이관 여부, 결과 컬럼이 16개 메타 시트 컬럼과 맞는지 확인 필요
- FindData 가 GetCheckedListValue(609, 629줄)로 Plan Group 체크값을 넘김. 파라미터 구성 확인 필요

## 4. 메타 테이블 데이터 (SCP0039 값 보유 행)

| 메타 테이블 | 행 수 | 이관 확인 |
|---|---:|---|
| SCM_MST_SHEET_COLUMNS | 183 | 시트 17개 컬럼 메타 |
| SCM_ADM_LOOKUP_MASTER_DETAIL | 1 | Validation 항목 원본 후보 |
| SCM_ADM_LOOKUP_MASTER_DETAIL_H | 1 | 이력 |
| TB_FX_SearchCondition | 10 | 조회조건 저장값 |
| TB_FX_GroupMenuAuth | 9 | 그룹 메뉴 권한 |
| TB_FX_Favorite | 13 | 즐겨찾기 |
| TB_FX_MenuItemInfo | 1 | 메뉴 |
| TB_FX_ProgramInfo | 1 | 프로그램 |
| SCM_ADM_DB_SCRIPT_BACKUP | 1270 | 스크립트 백업. 이관 대상 여부 확인 필요 |

- SCM_ADM_LOOKUP_MASTER_DETAIL 에 SCP0039 값 행이 1건임. Validation Info 가 여러 행이면 다른 키로 조회하는지 확인 필요

## 5. 난이도

| 대상 | 근거 | 난이도 |
|---|---|---|
| SCP0121_GET_SEARCH_INFO | 임시 테이블 3개, 참조 테이블 11개 | 상 |
| SCM0003_GET_LOOKUP_MASTER_DETAIL | 단일 테이블 SELECT | 하 |
| UP_FX_GetGSCMAuthenticationMenuList | CTE 1개, 참조 테이블 7개, 프레임워크 공통 | 중 |
| UP_FX_GetCommonDataList | 공통코드 분기, 함수 1개 | 하 |
| pProcedureNm 동적 SP | 대상 목록 미확인 | 판정 불가 |

# SCP0039 Validation Master AS-IS 분석

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0039 |
| 클래스 | SCP0039_ValidationMaster |
| 도메인 | SCP, 경로 `06.UIL\GSCM.SCP.Forms.UIL\Master` |
| 폼 Text | "SCP0039_ValidationMaster" |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.csproj |
| 저장, 삭제 호출 | 0건. 조회 전용 화면임 |
| 주석 처리된 호출 | 0건 |

### 1-1. 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | SCP0039_ValidationMaster\Properties\AssemblyInfo.cs | 37 |
| current | SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs | 1376 |
| current | SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs | 616 |
| shared | 없음 | 0 |
| legacy | 없음 | 0 |

### 1-2. 화면 구성 요약
- 조회조건: cboDivision, clbPlanGroup, txtItemId와 btnItemId, btnSearch
- 왼쪽 Grid spdMain: 'Validation Info' 시트 1개를 CreateSpread:269 에서 생성함
- 오른쪽 Grid spdProjectRouteInfo: spdMain 각 행의 VALIDATION_TYPE 값을 시트명으로 써서 시트를 동적으로 생성함(InsertBaseRow:876)
- 검증 항목 목록: dtMasterValidation 의 SEGMENT2, SEGMENT4, SEGMENT5, ATTRIBUTE1~3 값으로 Validation Info 행을 만듦

## 2. 기능 흐름

| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP |
|---|---|---:|---|---|---|
| event:btnSearch.Click | BtnSearch_Click > FindDataAll | 556 | `{?arg:pProcedureNm}` | UNRESOLVED | 확인 필요 |
| event:btnSearch.Click | BtnSearch_Click > FindDataAll > FindData | 623 | `{p:pProcedureNm}` | TEMPLATE | 확인 필요 |
| button:FindButton | FindButton > FindDataAll | 556 | `{?arg:pProcedureNm}` | UNRESOLVED | 확인 필요 |
| button:FindButton | FindButton > FindDataAll > FindData | 623 | `{p:pProcedureNm}` | TEMPLATE | 확인 필요 |
| event:spdMain.CellClick | SpdMain_CellClick | 990 | `{?arg:pProcedureNm}` | UNRESOLVED | 확인 필요 |
| event:spdMain.CellClick | SpdMain_CellClick > FindData | 623 | `{p:pProcedureNm}` | TEMPLATE | 확인 필요 |
| event:spdMain.CellClick | SpdMain_CellClick > GoPage | 1144 | `MenuContainer.UP_FX_GetGSCMAuthenticationMenuList` | MATCH | UP_FX_GetGSCMAuthenticationMenuList |
| 진입점 미연결 | GetSearchInfo | 248 | `SCP.SCP0121_GET_SEARCH_INFO` | MATCH | SCP0121_GET_SEARCH_INFO |
| 진입점 미연결 | getLookupMasterValidation | 520 | `SCM.SCM0003_GET_LOOKUP_MASTER_DETAIL` | MATCH | SCM0003_GET_LOOKUP_MASTER_DETAIL |
| 진입점 미연결 | SetCalendar | 1238 | `biz:CommonData.CommonDataList` [code=PERIOD_DEFAULT] | BIZ_MATCH | UP_FX_GetCommonDataList |
| 진입점 미연결 | SetCalendar | 1255 | `biz:CommonData.CommonDataList` [code=CalendarMonth] | BIZ_MATCH | UP_FX_GetCommonDataList |

- 진입점 미연결 4건은 정적 파서가 이벤트, 버튼에서 호출 경로를 찾지 못한 건임. Form_Load, InitControls, RefreshPlanGroupByDivision 안에서 호출하는지 확인 필요
- FindData 는 프로시저명을 파라미터 pProcedureNm 로 받음. 호출부 556, 990 의 인자 식은 정적으로 결정하지 못함

## 3. 엔드포인트 전체

| 엔드포인트 | 상태 | 호출 수 | 호출 위치 | SP | 참조 테이블 |
|---|---|---:|---|---|---|
| `{?arg:pProcedureNm}` | UNRESOLVED | 2 | FindDataAll:556, SpdMain_CellClick:990 | 확인 필요 | 확인 필요 |
| `{p:pProcedureNm}` | TEMPLATE | 1 | FindData:623 | 호출부 값에 따름 | 확인 필요 |
| `SCP.SCP0121_GET_SEARCH_INFO` | MATCH | 1 | GetSearchInfo:248 | SCP0121_GET_SEARCH_INFO | SCM_MST_DIVISION, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_LINE_OSP, SCM_MST_SITE, SCM_MST_VENDOR, SCP_MST_CAPA_LINE, SCP_OPMZ_PLAN_GR_M, SCM_ADM_LOOKUP_MASTER, SCM_OPERATION_M_SN, 임시 테이블 #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO |
| `SCM.SCM0003_GET_LOOKUP_MASTER_DETAIL` | MATCH | 1 | getLookupMasterValidation:520 | SCM0003_GET_LOOKUP_MASTER_DETAIL | SCM_ADM_LOOKUP_MASTER_DETAIL |
| `MenuContainer.UP_FX_GetGSCMAuthenticationMenuList` | MATCH | 1 | GoPage:1144 | UP_FX_GetGSCMAuthenticationMenuList | TB_FX_MENUITEMINFO, TB_FX_USER, TB_FX_USERGROUPINFO, TB_FX_GROUPMENUAUTH, SCM_ADM_LOOKUP_MASTER_DETAIL, TB_FX_USERGROUPAUTHEXTENTION, TB_FX_PROGRAMINFO, CTE MENUCTE1 |
| `biz:CommonData.CommonDataList` [code=PERIOD_DEFAULT] | BIZ_MATCH | 1 | SetCalendar:1238 | UP_FX_GetCommonDataList | SCM_SYS_CALENDAR_M, 함수 FN_MULTY_TIME |
| `biz:CommonData.CommonDataList` [code=CalendarMonth] | BIZ_MATCH | 1 | SetCalendar:1255 | UP_FX_GetCommonDataList | SCM_SYS_CALENDAR_M |

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 등록 위치 |
|---|---|---|---|
| this.btnItemId | Click | `btnItemId_Click_1` | Designer InitializeComponent:274 |
| this | Load | `Form_Load` | .ctor:146 |
| this | Load | `Form_Load` | .ctor:161 |
| spdMain | CellClick | `SpdMain_CellClick` | InitEvent:437 |
| cboDivision | SelectedIndexChanged | `ClbDivision_SelectedIndexChanged` | InitEvent:444 |
| clbPlanGroup | SelectedIndexChanged | `ClbPlanGroup_SelectedIndexChanged` | InitEvent:445 |
| btnSearch | Click | `BtnSearch_Click` | InitEvent:446 |
| this | FormClosing | `SCP0039_ValidationMaster_FormClosing` | InitEvent:447 |

- Form_Load 가 .ctor 146줄, 161줄에서 2번 등록됨. 두 줄이 서로 다른 분기 안에 있는지, Load 때 2번 실행되는지 확인 필요
- btnItemId_Click(1307줄)과 btnItemId_Click_1(1333줄) 두 메서드가 txtItemId.Text 에 sItemId 를 넣음. 이벤트에 연결된 것은 btnItemId_Click_1 1개임
- FindButton 진입점이 BtnSearch_Click 과 같은 FindDataAll 경로를 탐. 프레임워크 공통 조회 버튼 연결 방식은 확인 필요

## 5. Validation Info 행 구성 (InsertBaseRow)

| 줄 | Validation Info 컬럼 | 같은 줄에서 읽는 dtMasterValidation 컬럼 |
|---:|---|---|
| 820 | 대상 행 판정 | VALID_YN |
| 827, 845 | VALIDATION_TYPE | SEGMENT2 |
| 828, 846 | COUNT | 없음 |
| 829, 847 | IMPACT | ATTRIBUTE3 |
| 830, 848 | SHEET_NAME | SEGMENT2 |
| 831, 849 | PROGRAM_ID | SEGMENT4 |
| 832, 850 | PROCEDURE_NAME | SEGMENT5 |
| 833, 851 | CONSTRAINTS01 | ATTRIBUTE1 |
| 839 | 분기 판정 | ATTRIBUTE2 |

- 827~833줄과 845~851줄 두 블록이 같은 컬럼을 채움. 839줄 ATTRIBUTE2 값으로 블록을 나누는지 확인 필요
- dtMasterValidation 의 조회 출처가 getLookupMasterValidation:520 SCM0003_GET_LOOKUP_MASTER_DETAIL 인지 확인 필요
- SCM_ADM_LOOKUP_MASTER_DETAIL 에 SCP0039 값이 있는 행 1건 있음

## 6. Grid 구성 방식

구성 방식: `HYBRID: META(프레임워크) + DB루프(코드) (+코드 표시/라벨 변경)`

| 구분 | 내용 | 위치 |
|---|---|---|
| 메타 헤더 | SetSheetHeaderColumn 이 SCM_MST_SHEET_COLUMNS 메타로 컬럼을 만듦 | InitSpread:383 (Validation Info), InitSpread:427 (그 외 시트) |
| 코드 시트 생성 | spdMain 에 'Validation Info' AddSheet | CreateSpread:269 |
| 코드 시트 생성 | spdProjectRouteInfo 에 VALIDATION_TYPE 값 이름으로 AddSheet, ChangeSheet | InsertBaseRow:876, 879 |
| 시트 전환 | 조회 결과 테이블이 1개 이상이면 sheetName 으로 ChangeSheet, ChangeActiveSheet | FindData:648, 649 |
| 시트 전환 | QUERY, OPEN 컬럼이 아닌 셀 클릭 시 해당 행 VALIDATION_TYPE 시트로 전환 | SpdMain_CellClick:1000, 1001 |
| 표시 변경 | IsPopup 아님: IMPACT 숨김, QUERY 70, OPEN 70 표시 | SetVisibleSheetColumns:463~465 |
| 표시 변경 | IsPopup: IMPACT 70 표시, QUERY 숨김, OPEN 숨김 | SetVisibleSheetColumns:469~471 |
| DB 루프 | dtCalendar 행마다 YYYYMM_NAME 헤더, YYYYMM 필드, 너비 75 숫자 컬럼 추가 | SetCalendar:1264 |
| Designer 설정 | 컬럼 헤더 HorizontalAlignment, VerticalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced | Designer:424~427, 475~478 |

### 6-1. division별 차이
- 메타 시트 17개, 메타 행 183건
- 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 시트별 표시 컬럼 수 동일함
- 코드 분기 중 division 비교 0건. 표시 변경 분기는 IsPopup 1개임
- 시트명 'Outsourcing Capacity [40]', 'Tact Time(OSP) [82]' 에 division 표기가 있으나 메타 전개 결과 division 구분 없음. 해당 division 에서만 시트가 생기는지 확인 필요

### 6-2. 메타 시트와 코드 연결
- 정적 파서 결과 'Validation Info' 1개만 META+코드연결, 나머지 16개는 코드 미참조임
- spdProjectRouteInfo 시트는 VALIDATION_TYPE 값(SEGMENT2)으로 이름을 정하고 InitSpread:427 else 분기로 메타 헤더를 구성함. 16개 메타 시트명과 SEGMENT2 값이 같으면 동적으로 사용됨. SCM_ADM_LOOKUP_MASTER_DETAIL 값 대조 확인 필요
- SetCalendar:1264 월 컬럼이 붙는 시트명 확인 필요

## 7. 컨트롤 활성 제어

| 위치 | 대상 | 값 |
|---|---|---|
| InitControls:214, 215 | Division, lciPlanGroup | Enabled false |
| InitControls:223, 224 | Division, lciPlanGroup | Enabled true |
| SpdMain_CellClick:1011~1014 | cboDivision, clbPlanGroup, txtItemId, btnItemId | Enabled true |
| SpdMain_CellClick:1027, 1032, 1036, 1037 | cboDivision, clbPlanGroup, txtItemId, btnItemId | Enabled false |

- InitControls, SpdMain_CellClick 의 활성 분기 조건 확인 필요

## 8. 확인 필요 항목

| 번호 | 줄 | 메서드 | 내용 |
|---:|---:|---|---|
| 1 | 556 | FindDataAll | `{?arg:pProcedureNm}` 인자 식 확인 필요. Validation Info 의 PROCEDURE_NAME 값(SEGMENT5)을 넘기는지 확인 필요 |
| 2 | 990 | SpdMain_CellClick | `{?arg:pProcedureNm}` 인자 식 확인 필요 |
| 3 | 1000 | SpdMain_CellClick | QUERY 클릭, OPEN 클릭 분기와 FindData, GoPage 호출 대응 확인 필요 |
| 4 | 146, 161 | .ctor | Form_Load 2회 등록 여부 확인 필요 |
| 5 | 248, 520, 1238, 1255 | GetSearchInfo 외 | 진입점 미연결 4건 호출 경로 확인 필요 |
| 6 | 876 | InsertBaseRow | VALIDATION_TYPE 값 목록과 메타 시트 16개 대응 확인 필요 |
| 7 | 1264 | SetCalendar | 월 컬럼 추가 대상 시트 확인 필요 |
| 8 | 없음 | 없음 | SCM0003 조회 결과의 SEGMENT5 프로시저 목록 확인 필요. FoxQuery 등록 여부 미확인 |

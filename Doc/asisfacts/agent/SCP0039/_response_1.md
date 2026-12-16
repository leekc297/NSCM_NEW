=== FILE: analysis.md ===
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

=== FILE: source_links.md ===
# SCP0039 소스 링크

기준 폴더: AS-IS `06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0039_ValidationMaster.cs:248](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L248) | GetSearchInfo | 248 | SCP.SCP0121_GET_SEARCH_INFO 호출 |
| [SCP0039_ValidationMaster.cs:520](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L520) | getLookupMasterValidation | 520 | SCM.SCM0003_GET_LOOKUP_MASTER_DETAIL 호출 |
| [SCP0039_ValidationMaster.cs:556](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L556) | FindDataAll | 556 | FindData 호출, 프로시저명 `{?arg:pProcedureNm}` UNRESOLVED |
| [SCP0039_ValidationMaster.cs:623](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L623) | FindData | 623 | `{p:pProcedureNm}` 파라미터로 FoxQuery 호출 |
| [SCP0039_ValidationMaster.cs:990](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L990) | SpdMain_CellClick | 990 | FindData 호출, 프로시저명 `{?arg:pProcedureNm}` UNRESOLVED |
| [SCP0039_ValidationMaster.cs:1144](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L1144) | GoPage | 1144 | MenuContainer.UP_FX_GetGSCMAuthenticationMenuList 호출 |
| [SCP0039_ValidationMaster.cs:1238](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L1238) | SetCalendar | 1238 | biz:CommonData.CommonDataList [code=PERIOD_DEFAULT], Data.CallBizCommonData 경유 |
| [SCP0039_ValidationMaster.cs:1255](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L1255) | SetCalendar | 1255 | biz:CommonData.CommonDataList [code=CalendarMonth], Data.Common Type.CalendarMonth 경유 |

## 2. 이벤트 등록

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0039_ValidationMaster.Designer.cs:274](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.Designer.cs#L274) | InitializeComponent | 274 | btnItemId.Click += btnItemId_Click_1 |
| [SCP0039_ValidationMaster.cs:146](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L146) | .ctor | 146 | Load += Form_Load |
| [SCP0039_ValidationMaster.cs:161](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L161) | .ctor | 161 | Load += Form_Load |
| [SCP0039_ValidationMaster.cs:437](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L437) | InitEvent | 437 | spdMain.CellClick += SpdMain_CellClick |
| [SCP0039_ValidationMaster.cs:444](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L444) | InitEvent | 444 | cboDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |
| [SCP0039_ValidationMaster.cs:445](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L445) | InitEvent | 445 | clbPlanGroup.SelectedIndexChanged += ClbPlanGroup_SelectedIndexChanged |
| [SCP0039_ValidationMaster.cs:446](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L446) | InitEvent | 446 | btnSearch.Click += BtnSearch_Click |
| [SCP0039_ValidationMaster.cs:447](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L447) | InitEvent | 447 | FormClosing += SCP0039_ValidationMaster_FormClosing |

## 3. Grid 코드

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0039_ValidationMaster.cs:269](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L269) | CreateSpread | 269 | spdMain AddSheet 'Validation Info' |
| [SCP0039_ValidationMaster.cs:270](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L270) | CreateSpread | 270 | GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) |
| [SCP0039_ValidationMaster.cs:382](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L382) | InitSpread | 382~383 | SheetName == "Validation Info" 이면 InitSheet, SetSheetHeaderColumn |
| [SCP0039_ValidationMaster.cs:426](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L426) | InitSpread | 426~427 | 그 외 시트 InitSheet, SetSheetHeaderColumn |
| [SCP0039_ValidationMaster.cs:452](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L452) | RefreshPlanGroupByDivision | 452 | GetCheckedListValue |
| [SCP0039_ValidationMaster.cs:463](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L463) | SetVisibleSheetColumns | 463~465 | IsPopup 아님: IMPACT 0 false, QUERY 70 true, OPEN 70 true |
| [SCP0039_ValidationMaster.cs:469](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L469) | SetVisibleSheetColumns | 469~471 | IsPopup: IMPACT 70 true, QUERY 0 false, OPEN 0 false |
| [SCP0039_ValidationMaster.cs:544](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L544) | FindDataAll | 544 | GetCheckedListValue |
| [SCP0039_ValidationMaster.cs:609](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L609) | FindData | 609, 629 | GetCheckedListValue |
| [SCP0039_ValidationMaster.cs:648](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L648) | FindData | 648~649 | ds.Tables.Count > 0 이면 ChangeSheet, ChangeActiveSheet(sheetName) |
| [SCP0039_ValidationMaster.cs:820](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L820) | InsertBaseRow | 820~851 | dtMasterValidation 값으로 Validation Info 행 생성 |
| [SCP0039_ValidationMaster.cs:876](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L876) | InsertBaseRow | 876~879 | spdProjectRouteInfo 에 VALIDATION_TYPE 이름 시트 AddSheet, GetSheetInfo, ChangeSheet |
| [SCP0039_ValidationMaster.cs:1000](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L1000) | SpdMain_CellClick | 1000~1001 | QUERY, OPEN 외 셀 클릭 시 ChangeSheet, ChangeActiveSheet |
| [SCP0039_ValidationMaster.cs:1247](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L1247) | SetCalendar | 1247~1248 | dt.Rows[0] FROM_VALUE, TO_VALUE 읽음 |
| [SCP0039_ValidationMaster.cs:1264](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L1264) | SetCalendar | 1264 | dtCalendar 루프 AddNumColumn(YYYYMM_NAME, YYYYMM, 75) |
| [SCP0039_ValidationMaster.Designer.cs:424](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.Designer.cs#L424) | InitializeComponent | 424~427 | 컬럼 헤더 정렬, NoteIndicatorColor, Parent |
| [SCP0039_ValidationMaster.Designer.cs:475](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.Designer.cs#L475) | InitializeComponent | 475~478 | 컬럼 헤더 정렬, NoteIndicatorColor, Parent |

## 4. 컨트롤 속성 변경

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0039_ValidationMaster.cs:214](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L214) | InitControls | 214~215 | Division, lciPlanGroup Enabled false |
| [SCP0039_ValidationMaster.cs:223](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L223) | InitControls | 223~224 | Division, lciPlanGroup Enabled true |
| [SCP0039_ValidationMaster.cs:1011](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L1011) | SpdMain_CellClick | 1011~1014 | 조회조건 4개 Enabled true |
| [SCP0039_ValidationMaster.cs:1027](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L1027) | SpdMain_CellClick | 1027, 1032, 1036, 1037 | 조회조건 4개 Enabled false |
| [SCP0039_ValidationMaster.cs:1307](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L1307) | btnItemId_Click | 1307 | txtItemId.Text = sItemId, 이벤트 미연결 |
| [SCP0039_ValidationMaster.cs:1333](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L1333) | btnItemId_Click_1 | 1333 | txtItemId.Text = sItemId |

## 5. Designer 레이아웃

| 파일 | 줄 | 내용 |
|---|---:|---|
| [SCP0039_ValidationMaster.Designer.cs:105](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.Designer.cs#L105) | 105~110 | usrConditionPanel1 Dock Top, 1093x41, HidePanel |
| [SCP0039_ValidationMaster.Designer.cs:383](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.Designer.cs#L383) | 383~396 | splitContainer1 Dock Fill, 1093x533, SplitterDistance 400 |
| [SCP0039_ValidationMaster.Designer.cs:402](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.Designer.cs#L402) | 402~407 | spdMain Dock Fill, 400x533 |
| [SCP0039_ValidationMaster.Designer.cs:453](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.Designer.cs#L453) | 453~458 | spdProjectRouteInfo Dock Fill, 689x533 |
| [SCP0039_ValidationMaster.Designer.cs:531](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.Designer.cs#L531) | 531 | btnSearch Text "Search" |

=== FILE: web_components.md ===
# SCP0039 화면 구성과 React/Wijmo 매핑

## 1. 컨트롤 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | TO-BE 컴포넌트 후보 | 비고 |
|---|---|---|---|---|
| cboDivision | UsrCombo | LayoutControlItem 'Division' Text 미추출, 확인 필요 | Wijmo ComboBox | 160x20. SelectedIndexChanged 연결 |
| clbPlanGroup | UsrCheckedList2 | "Plan Group" | Wijmo MultiSelect | 154x21. SelectedIndexChanged 연결 |
| txtItemId | UsrMultiLineEditor | "Model / Nickname" | 여러 줄 입력 컴포넌트 | 170x21 |
| btnItemId | UsrButton | Text 없음 | 아이콘 버튼 | 30x25. 클릭 시 txtItemId 에 값 채움 |
| btnSearch | UsrButton | "Search" | 조회 버튼 | 100x25 |
| usrConditionPanel1 | UsrConditionPanel | 없음 | 조회조건 영역 | Dock Top, HidePanel |
| splitContainer1 | SplitContainer | 없음 | 좌/우 분할 영역 | Dock Fill |
| spdMain | FpSpread | 없음 | Wijmo FlexGrid | Panel1. 시트 'Validation Info' |
| spdProjectRouteInfo | FpSpread | 없음 | Wijmo FlexGrid와 탭 | Panel2. 시트 동적 생성 |
| spdMain_Sheet1, spdUserInfo_Sheet1 | SheetView | 없음 | 없음 | Designer 기본 시트. spdUserInfo_Sheet1 이름이 컨트롤명과 다름 |
| usrLayoutControl1 | UsrLayoutControl | "usrLayoutControl2" 아님, Text 미추출 | 없음 | 657x184, Dock Fill. 화면 배치 위치 확인 필요 |
| emptySpaceItem1~3 | EmptySpaceItem | "emptySpaceItem1" | 여백 | 196x29, 10x29, 10x29 |

## 2. 화면 배치

| 영역 | 속성 | 값 |
|---|---|---|
| 조회조건 | usrConditionPanel1 Dock, Size | Top, 1093x41 |
| 조회조건 행 | layoutControlGroup2 Size | 1093x49 |
| 조회조건 항목 너비 | Division, lciPlanGroup, lblModel, lciBtnItem, lciBtnSearch | 208, 222, 289, 34, 100 |
| 본문 | splitContainer1 Dock, Size | Fill, 1093x533 |
| 분할 방향 | splitContainer1 Orientation | 미지정. WinForms 기본값 Vertical 로 좌/우 분할 |
| 분할 위치 | SplitterDistance | 400 |
| 왼쪽 | spdMain Size | 400x533, 1093 대비 36.6% |
| 오른쪽 | spdProjectRouteInfo Size | 689x533, 1093 대비 63.0% |

- 왼쪽 400 + 오른쪽 689 = 1089. 나머지 4는 분할선 너비임

## 3. 시트별 Grid 컬럼

규칙: SCM_MST_SHEET_COLUMNS 메타 183건 기준. 14개 division 표시 컬럼 동일. 표시는 grid_effective '기본', 숨김은 '숨김' 값임. 컬럼 순서는 메타 정렬 컬럼 확인 필요(아래는 컬럼명 순).

| 시트 | 표시 수 | 표시 컬럼 | 숨김 컬럼 |
|---|---:|---|---|
| BOD | 0 | 없음 | CUSTOMER=Customer, DIVISION_ID=Division, FROM_CITY=From City, FROM_SITE_CODE=From Site, INCOTERMS=Incoterms, PRIORITY=Priority, ROUTE_CNT=Route Count, SAFETY_STOCK=Safety Stock, TO_CITY=To City, TO_SITE_CODE=To Site, TRANSPORT_MODE=Trans Mode, VMI_YN=To Site VMI |
| BOD / BOD Item | 10 | DIVISION_ID=Division, INCOTERMS_LINE=INCOTERMS, ITEM_ID=Model, MASTER_INVLD_CTN=VALID INFO, MASTER_INVLD_MSG=ERROR MESSAGE, NICK_NAME=Nick Name, PLAN_GROUP=Basic Nick/PLAN GROUP, PROJECT_OPERATION=PROJECT/OPERATION ID, QTY=QTY, SALES_PLANT_SITE=SALES SITE | 없음 |
| BOM | 10 | DIVISION_ID=Division, INCOTERMS_LINE=INCOTERMS, ITEM_ID=Model, MASTER_INVLD_CTN=VALID INFO, MASTER_INVLD_MSG=ERROR MESSAGE, NICK_NAME=Nick Name, PLAN_GROUP=Basic Nick/PLAN GROUP, PROJECT_OPERATION=PROJECT, QTY=QTY, SALES_PLANT_SITE=SALES SITE | PLANT_PER_ITEM=Plant/Item, PROJECT_CODE=Project, SCM_SITE_NAME=Sales Site |
| Capa : Line Assign | 10 | DIVISION_ID=Division, INCOTERMS_LINE=INCOTERMS/LINE, ITEM_ID=Model, MASTER_INVLD_CTN=VALID INFO, MASTER_INVLD_MSG=ERROR MESSAGE, NICK_NAME=Nick Name, PLAN_GROUP=Basic Nick/PLAN GROUP, PROJECT_OPERATION=PROJECT/OPERATION ID, QTY=QTY, SALES_PLANT_SITE=SALES/PLANT SITE | 없음 |
| Capa : Tact Time | 10 | Capa : Line Assign 과 같은 10개 컬럼, 같은 라벨 | 없음 |
| CAPA : Yield (Formation) | 11 | DIVISION_ID=Division, FROM_UI=FROM UI, INCOTERMS_LINE=INCOTERMS, ITEM_ID=Model, MASTER_INVLD_CTN=VALID INFO, MASTER_INVLD_MSG=ERROR MESSAGE, NICK_NAME=Nick Name, PLAN_GROUP=Basic Nick/PLAN GROUP, PROJECT_OPERATION=PROJECT/OPERATION ID, SALES_PLANT_SITE=SALES SITE, YIELD=YIELD (INPUT DATA) | 없음 |
| INTRANSIT INVENTORY | 15 | BOD_ID=BOD, DELIVERY_QTY=QTY, DIVISION_ID=Division, EXFACTORY_DATE=Ex-Factory Date, F_DEST_ETA_DATE=Incoterms    F.Dest Date(ETA), INCOTERMS=INCOTERMS, ITEM_ID=Model, MASTER_INVLD_CD=VALID INFO, MASTER_INVLD_MSG=ERROR MESSAGE, NICK_NAME=Nick Name, PLAN_GROUP=Basic Nick/PLAN GROUP, PLANT_SITE=PLANT SITE, RESULT_TYPE=RESULT TYPE, SALES_SITE=SALES SITE, SHIPMENT_NO=Shipment No | 없음 |
| Line Assign | 12 | CATEGORY=Category, CHILD_ITEM_ID=Child Item, COMPANY_ID=Company, DESCRIPTION=Description, DIVISION_ID=Division, ITEM_ID=Material, NICK_NAME=Nick Name, OPERATION_ID=Operation ID, PLANT_ID=Plant, PROJECT_CODE=Project Code, SHOP_GROUP_ID=Group, SITE_ID=Site | 없음 |
| Outsourcing Capacity [40] | 10 | Capa : Line Assign 과 같은 10개 컬럼, 같은 라벨 | 없음 |
| PJT ROUTE (ELEC) | 0 | 없음 | Capa : Line Assign 과 같은 10개 컬럼, 같은 라벨 |
| Plan Group | 9 | DIVISION_ID=Division, INCOTERMS_LINE=INCOTERMS/LINE, ITEM_ID=Model, MASTER_INVLD_MSG=ERROR MESSAGE, NICK_NAME=Nick Name, PLAN_GROUP=PLAN_GROUP, PROJECT_OPERATION=PROJECT/OPERATION ID, QTY=QTY, SALES_PLANT_SITE=SALES/PLANT SITE | 없음 |
| Project Route | 10 | DIVISION_ID=Division, INCOTERMS_LINE=INCOTERMS/LINE, MASTER_INVLD_CTN=VALID INFO, MASTER_INVLD_MSG=ERROR MESSAGE, MODEL_ID=Model, NICK_NAME=Nick Name, PLAN_GROUP=Basic Nick/PLAN GROUP, PROJECT_OPERATION=PROJECT/OPERATION ID, QTY=QTY, SALES_PLANT_SITE=SALES/PLANT SITE | ITEM_ID=Model, PLANT_PER_ITEM=Plant/Item, PROJECT_CODE=Project, SCM_SITE_NAME=Sales Site |
| Project Route (Elec) | 10 | Capa : Line Assign 과 같은 10개 컬럼, 같은 라벨 | 없음 |
| Stock OSP | 10 | DIVISION_ID=Division, SCM_SITE_ID, SITE_DESCRIPTION, W-1_ITEM_COUNT, W-2_ITEM_COUNT, W-3_ITEM_COUNT, W-4_ITEM_COUNT, W0, W0_ITEM_COUNT, W0_LAST_UPDATE_DATE. DIVISION_ID 외 라벨은 컬럼명과 같음 | 없음 |
| Tact Time | 7 | BOM_MIN_DUE_DATE=Due Date, DIVISION_ID=Division, ITEM_ID=Model, MODEL_SITE=Model Site, NICK_NAME=Nick Name, OPERATION_NAME=Operation, PLANT_SITE_NAME=Plant Site | 없음 |
| Tact Time(OSP) [82] | 10 | Capa : Line Assign 과 같은 10개 컬럼, 같은 라벨 | 없음 |
| Validation Info | 9 | CONSTRAINTS01=CONSTRAINTS01, COUNT=Count, IMPACT=Impact, OPEN=Action, PROCEDURE_NAME=PROCEDURE_NAME, PROGRAM_ID=PROGRAM_ID, QUERY=Action, SHEET_NAME=SHEET_NAME, VALIDATION_TYPE=Validation Type | ACTION=Action |

### 3-1. 코드 표시 변경 (Validation Info)

| 조건 | IMPACT | QUERY | OPEN | 위치 |
|---|---|---|---|---|
| IsPopup 아님 | 숨김, 너비 0 | 표시, 너비 70 | 표시, 너비 70 | SetVisibleSheetColumns:463~465 |
| IsPopup | 표시, 너비 70 | 숨김, 너비 0 | 숨김, 너비 0 | SetVisibleSheetColumns:469~471 |

- 메상 표시 9개에서 일반 화면은 IMPACT 를 숨겨 8개, 팝업은 QUERY, OPEN 을 숨겨 7개임
- QUERY, OPEN, ACTION 라벨이 모두 "Action" 원문임

### 3-2. 코드 추가 컬럼
- SetCalendar:1264 가 dtCalendar 행마다 숫자 컬럼 1개 추가. 헤더 YYYYMM_NAME, 필드 YYYYMM, 너비 75, 병합 없음
- 추가 대상 시트 확인 필요. 월 범위는 PERIOD_DEFAULT 의 FROM_VALUE, TO_VALUE(1247, 1248줄)

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 위치 Grid |
|---|---|---|
| Validation Info | META+코드연결. CreateSpread:269 AddSheet, InitSpread:383 메타 헤더 | spdMain |
| 나머지 16개 시트 | 정적 파서 기준 코드 미참조. 시트명이 코드 리터럴로 나오지 않음 | spdProjectRouteInfo 후보 |

- spdProjectRouteInfo 시트는 InsertBaseRow:876 에서 Validation Info 각 행의 VALIDATION_TYPE 값으로 생성함
- 생성 뒤 InitSpread:427 else 분기에서 SetSheetHeaderColumn 으로 메타 헤더를 구성함
- spdMain 셀 클릭(QUERY, OPEN 외)과 FindData 결과 수신 시 같은 이름 시트로 전환함
- 16개 시트명과 SCM_ADM_LOOKUP_MASTER_DETAIL SEGMENT2 값 대조 확인 필요. 표시 컬럼 0개인 BOD, PJT ROUTE (ELEC) 의 사용 여부 확인 필요

=== FILE: oracle_migration.md ===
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

=== FILE: tobe_design.md ===
# SCP0039 TO-BE 설계 입력

## 1. 조회조건

| 순번 | AS-IS 컨트롤 | 라벨 원문 | TO-BE 유형 | 연동 |
|---:|---|---|---|---|
| 1 | cboDivision | 확인 필요 | 단일 콤보 | 변경 시 ClbDivision_SelectedIndexChanged. Plan Group 다시 채움 후보(RefreshPlanGroupByDivision) |
| 2 | clbPlanGroup | "Plan Group" | 멀티 선택 | 변경 시 ClbPlanGroup_SelectedIndexChanged |
| 3 | txtItemId | "Model / Nickname" | 여러 줄 입력 | btnItemId 클릭 값이 채워짐 |
| 4 | btnItemId | Text 없음 | 아이콘 버튼 | btnItemId_Click_1 |

- InitControls 에서 Division, Plan Group 활성 분기가 있음(214, 215, 223, 224줄). 조건 확인 필요
- spdMain 셀 클릭 후 조회조건 4개 활성 상태가 바뀜(1011~1037줄)
- TB_FX_SearchCondition 에 SCP0039 저장 조회조건 10건 있음

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | AS-IS 호출 | TO-BE API 후보 |
|---|---|---|---|
| 화면 진입 | Form_Load | 진입점 미연결 4건 중 실제 호출 확인 필요 | Division, Plan Group 목록 조회 1건, Validation 항목 조회 1건, 기간 조회 1건 |
| Division 변경 | ClbDivision_SelectedIndexChanged | 확인 필요 | Plan Group 목록 조회(SCP0121_GET_SEARCH_INFO 기반 후보) |
| Search 버튼 | BtnSearch_Click > FindDataAll > FindData | `{?arg:pProcedureNm}` 항목마다 호출 | Validation 항목별 조회 API. 프로시저명은 서버에서 허용 목록으로 결정 |
| Validation Info 셀 클릭 | SpdMain_CellClick > FindData | `{p:pProcedureNm}` | 선택 항목 1건 상세 조회 |
| Validation Info 셀 클릭 | SpdMain_CellClick > GoPage | UP_FX_GetGSCMAuthenticationMenuList | 메뉴 권한 확인 후 PROGRAM_ID 화면 열기. 공통 메뉴 이동 기능 사용 |
| 화면 닫기 | SCP0039_ValidationMaster_FormClosing | 엔드포인트 없음 | 처리 내용 확인 필요 |

- 프로시저명을 클라이언트에서 받아 실행하는 구조는 TO-BE 에서 서버 허용 목록(SEGMENT5 값)으로 제한해야 함
- 저장, 삭제 API 없음

## 3. Grid 구성

| Grid | 시트 | 구성 |
|---|---|---|
| 왼쪽 spdMain | Validation Info | 메타 9개 표시. 일반 화면 IMPACT 숨김, 팝업 QUERY, OPEN 숨김 |
| 오른쪽 spdProjectRouteInfo | VALIDATION_TYPE 값별 동적 시트 | 메타 시트 16개 후보. 탭 형태 FlexGrid |

- division별 Grid 변형: 14개 division 표시 컬럼 수 동일. division 분기 코드 0건
- 시트별 표시 컬럼 수: BOD 0, BOD / BOD Item 10, BOM 10, Capa : Line Assign 10, Capa : Tact Time 10, CAPA : Yield (Formation) 11, INTRANSIT INVENTORY 15, Line Assign 12, Outsourcing Capacity [40] 10, PJT ROUTE (ELEC) 0, Plan Group 9, Project Route 10, Project Route (Elec) 10, Stock OSP 10, Tact Time 7, Tact Time(OSP) [82] 10
- 월 컬럼 동적 추가 1건(SetCalendar:1264). 대상 시트 미확정
- 좌/우 비율 400:689. 조회조건 영역 높이 41

## 4. 권한 (C/R/U/D)

| 구분 | 사실 |
|---|---|
| R | 조회 호출만 있음. FindData, GetSearchInfo, getLookupMasterValidation, SetCalendar |
| C, U, D | 호출 0건 |
| 메뉴 권한 | TB_FX_GroupMenuAuth 에 SCP0039 행 9건. 그룹별 C/R/U/D 값 미확인 |
| 화면 이동 권한 | GoPage:1144 가 UP_FX_GetGSCMAuthenticationMenuList 로 TB_FX_GROUPMENUAUTH, TB_FX_USERGROUPAUTHEXTENTION 을 조회함 |

## 5. 미확정 사항

| 번호 | 항목 | 확인 방법 |
|---:|---|---|
| 1 | pProcedureNm 실제 값과 SP 목록 | FindDataAll:556, SpdMain_CellClick:990 인자 식 확인, SCM_ADM_LOOKUP_MASTER_DETAIL SEGMENT5 조회 |
| 2 | VALIDATION_TYPE 값과 메타 시트 16개 대응 | SEGMENT2 값 조회 후 SCM_MST_SHEET_COLUMNS SHEET_NAME 대조 |
| 3 | QUERY, OPEN 클릭별 동작 | SpdMain_CellClick:990~1037 분기 확인 |
| 4 | Form_Load 2회 등록 | .ctor:146, 161 분기 확인 |
| 5 | Division 라벨 원문 | Designer 'Division' LayoutControlItem Text 확인 |
| 6 | 진입점 미연결 4건 호출 시점 | Form_Load, InitControls, RefreshPlanGroupByDivision 본문 확인 |
| 7 | 월 컬럼 대상 시트 | SetCalendar:1264 앞뒤 시트 지정 확인 |
| 8 | FormClosing 처리 | SCP0039_ValidationMaster_FormClosing 본문 확인 |
| 9 | usrLayoutControl1 배치 위치 | Designer Controls.Add 순서 확인 |

=== FILE: analysis.md ===
# SCP0016 Waterfall Shipment Plan FG AS-IS 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0016 |
| 클래스 | SCP0016_WaterfallShipmentPlanFG |
| 도메인 | SCP, Analysis 폴더 |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.csproj |
| 폼 Text 원문 | `",."` (Designer.cs:906) |
| 화면 성격 | 조회 전용. 저장, 삭제 엔드포인트 없음 |

### 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | SCP0016_WaterfallShipmentPlanFG.cs | 1359 |
| current | SCP0016_WaterfallShipmentPlanFG.Designer.cs | 975 |
| current | Properties\AssemblyInfo.cs | 34 |
| shared | 없음 | 0 |
| legacy | 없음 | 0 |

## 2. 기능 흐름

| 진입점 | 경로 | 줄 | 엔드포인트 | SP |
|---|---|---:|---|---|
| Form_Load | Form_Load > InitControls | 207 | biz:CommonData.CommonDataList [code=LookupCommon] | UP_FX_GetCommonDataList |
| Form_Load | Form_Load > InitControls | 210 | biz:CommonData.CommonDataList [code=LookupCommon] | UP_FX_GetCommonDataList |
| Form_Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | 1123 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO |
| Form_Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | 1123 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | SCP0009_GET_SHEET_CALENDAR_3SPAN |
| FindButton | FindButton > FindData_Main | 739 | SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL | SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL |
| FindButton | FindButton > FindData_Main | 782 | SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL | SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL |
| FindButton | FindButton > FindData_Main > InitSpread_2 > GetSpdTitle | 1123 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO |
| FindButton | FindButton > FindData_Main > InitSpread_2 > GetSpdTitle | 1123 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | SCP0009_GET_SHEET_CALENDAR_3SPAN |
| cboBucketType_SelectedIndexChanged | cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle | 1123 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | 위 2개 SP |
| dCalendar_ValueChanged | dCalendar_ValueChanged > cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle | 1123 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | 위 2개 SP |
| btnMeasure_Click | btnMeasure_Click > InitSpread_2 > GetSpdTitle | 1123 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | 위 2개 SP |
| BtnColumn_Click | BtnColumn_Click > InitSpread_2 > GetSpdTitle | 1123 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | 위 2개 SP |

- GetSpdTitle:1123 한 줄에서 ISO, 비 ISO SP 2개가 추출됨. 어느 SP 를 부르는지 정하는 분기 조건 확인 필요
- FindData_Main 이 SetSpreadColumn 을 부르는 조건은 `dsBinding.Tables[0].Rows.Count > 0` (901줄)
- FindData_Main 671, 674, 679, 680줄에서 GetCheckedListValue 로 체크 리스트 CODE 값을 읽음

## 3. 엔드포인트 전체

| 엔드포인트 | 상태 | 호출 수 | SP | 참조 객체 |
|---|---|---:|---|---|
| biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH | 2 | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL | MATCH | 1 | SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL | SCM_MST_TITLESET_USER, SCP_MST_BOD_N_V, SCM_SYS_CALENDAR_M, SCM_MST_DIVISION, FN_GET_IN_STR, FN_GET_DIVISION_DIV, FN_SCM_SPLIT, #TMP_SCP0016_DATA1, #TMP_SCP0016_BOD_N_V, #TBLDYNAMICPIVOT_SCP0016, 동적 SQL |
| SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL | MATCH | 1 | SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL | SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCM_MST_DIVISION, FN_GET_IN_STR, FN_GET_DIVISION_DIV, FN_SCM_SPLIT, #TBLDYNAMICPIVOT_SCP0016, 동적 SQL |
| SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | MATCH | 1 | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | SCM_SYS_CALENDAR_M, #T_M, #T_W, #T_D, #T_WHOLE |
| SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | 1 | SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M |

### 주석 처리됨

| 줄 | 값 |
|---:|---|
| 267 | SCP.SCP0011_GET_LAST_PLAN_VERSION |
| 825 | SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL |
| 1156 | SCP.GET_DATE_RANGE_1MONTH |
| 1157 | SCP.SCM0001_GET_SCP_PERIOD |

- 4건 주석 처리됨. 현행 기능에서 제외함

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 배선 위치 | 확인된 동작 |
|---|---|---|---|---|
| this | Load | Form_Load | .ctor:171 | InitControls, CreateSpread 호출 |
| cboDivision | SelectedIndexChanged | CboDivision_SelectedIndexChanged | InitEvent:564 | 확인 필요 |
| clbVersion | SelectedIndexChanged | ClbVersion_SelectedIndexChanged | InitEvent:565 | 확인 필요 |
| cboBucketType | SelectedIndexChanged | cboBucketType_SelectedIndexChanged | InitEvent:566 | InitSpread_2 재구성, siMain 있으면 SetSpreadColumn(1202줄) |
| dCalendar | ValueChanged | dCalendar_ValueChanged | InitEvent:567 | cboBucketType_SelectedIndexChanged 호출 |
| chkSum | CheckedChanged | chkSum_CheckedChanged | InitEvent:570 | siMain 있으면 SetSpreadColumn(1213줄) |
| btnProject | Click | BtnProject_Click | InitEvent:572 | txtProject.Text = sProjectCode (1323줄) |
| btnItem_Id | Click | BtnItem_Id_Click | InitEvent:573 | txtItem_Id.Text = sItemId (1303줄) |
| btnMeasure | Click | btnMeasure_Click | InitEvent:574 | InitSpread_2 재구성 |
| spdMain | CellDoubleClick | SpdMain_CellDoubleClick | InitEvent:576 | 확인 필요 |
| spdMain | TopChange | SpdMain_TopChange | InitEvent:577 | 확인 필요 |
| btnColumn | Click | BtnColumn_Click | InitEvent:580 | InitSpread_2 재구성 |

## 5. Grid 구성 방식

구성 방식: `HYBRID: META(프레임워크) + DB루프(코드) (+코드 표시/라벨 변경)`

| 구간 | 출처 | 위치 | 내용 |
|---|---|---|---|
| 시트 생성 | 코드 | CreateSpread:294 | AddSheet 시트명 Waterfall Shipment Plan, 인자 3, 1, 35 |
| 고정 컬럼 | 메타 | InitSpread_2:308 | SetSheetHeaderColumn(spreadInfo, 3). SCM_MST_SHEET_COLUMNS 28행, 헤더 3줄 |
| 날짜 컬럼 | DB 루프 | InitSpread_2:310 > InitSpreadDateColumn | GetSpdTitle 결과 행마다 컬럼 추가 |
| ISO 분기 | 코드 | InitSpreadDateColumn:554 | cboBucketType = "WEEKLY_ISO" 이면 InitSpreadDateColumnISO, 그 외 InitSpreadDateColumnNotISO |
| 표시 전환 | 코드 | SetSpreadColumn:1235~1277 | Bucket 값과 chkSum 값으로 일, 주, 월 컬럼 Visible 변경 |
| 주말 색 | 코드 | InitSpreadDateColumnNotISO:507 | DAY_CODE SAT 파랑, SUN 빨강 |

### division별 차이

- 메타 기준 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 14개 division 표시 컬럼 20개로 같음
- 코드 분기에 division 비교 없음. 분기 조건 판단불가 0건
- 날짜 컬럼 수는 Period, Bucket 값과 SP 결과로 정해지며 division 과 무관함

## 6. 확인 필요

| 번호 | 대상 | 내용 |
|---:|---|---|
| 1 | GetSpdTitle:1123 | ISO, 비 ISO SP 선택 조건 확인 필요 |
| 2 | InitControls:207, 210 | LookupCommon 결과를 받는 컨트롤 2개 확인 필요 |
| 3 | CboDivision_SelectedIndexChanged, ClbVersion_SelectedIndexChanged | 엔드포인트 호출 없음. 내부 동작 확인 필요 |
| 4 | SpdMain_CellDoubleClick, SpdMain_TopChange | 엔드포인트 호출 없음. 팝업 호출, 스크롤 동기화 여부 확인 필요 |
| 5 | SetChangedControl:245, 249 | clbElecType Enabled false/true 전환 조건 확인 필요 |
| 6 | SetSpreadColumn DAILY | 1235줄 isDaily\|\|isWeekly, 1240줄 isMonthly\|\|isWeekly 조건에 isWeekly 중복. Weekly 컬럼 최종 Visible 확인 필요 |
| 7 | SCM_MST_SHEET_MEASURE | 시트명 Shipment Plan FG 8행. 코드 시트명 Waterfall Shipment Plan 과 다름. btnMeasure 와 연결 여부 확인 필요 |
| 8 | AddSheet 인자 | 3, 1, 35 중 1, 35 의미 확인 필요 |
| 9 | usrButton1 | parent 없음, Size 75x23. 화면 배치 여부 확인 필요 |
| 10 | SP 실행 결과 | grid 단계 미실행. SP 결과 컬럼과 메타 28행 대조 확인 필요 |

=== FILE: source_links.md ===
# SCP0016 소스 위치

기준 폴더: `06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\`

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0016_WaterfallShipmentPlanFG.cs | .ctor | 171 | this.Load += Form_Load |
| SCP0016_WaterfallShipmentPlanFG.cs | InitControls | 207 | biz:CommonData.CommonDataList [code=LookupCommon] 호출 |
| SCP0016_WaterfallShipmentPlanFG.cs | InitControls | 210 | biz:CommonData.CommonDataList [code=LookupCommon] 호출 |
| SCP0016_WaterfallShipmentPlanFG.cs | SetChangedControl | 232 | GetCheckedListValue 호출 |
| SCP0016_WaterfallShipmentPlanFG.cs | SetChangedControl | 245 | clbElecType.Enabled = false |
| SCP0016_WaterfallShipmentPlanFG.cs | SetChangedControl | 249 | clbElecType.Enabled = true |
| SCP0016_WaterfallShipmentPlanFG.cs | (주석) | 267 | SCP.SCP0011_GET_LAST_PLAN_VERSION 주석 처리됨 |
| SCP0016_WaterfallShipmentPlanFG.cs | CreateSpread | 294 | AddSheet Waterfall Shipment Plan |
| SCP0016_WaterfallShipmentPlanFG.cs | CreateSpread | 295 | GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) |
| SCP0016_WaterfallShipmentPlanFG.cs | CreateSpread | 296 | ChangeSheet |
| SCP0016_WaterfallShipmentPlanFG.cs | InitSpread_2 | 304 | InitSheet(spreadInfo.SheetName) |
| SCP0016_WaterfallShipmentPlanFG.cs | InitSpread_2 | 306 | GetSpdTitle 호출 |
| SCP0016_WaterfallShipmentPlanFG.cs | InitSpread_2 | 308 | SetSheetHeaderColumn(spreadInfo, 3) |
| SCP0016_WaterfallShipmentPlanFG.cs | InitSpread_2 | 310 | InitSpreadDateColumn(spreadInfo, spreadInfo.nIdxData) |
| SCP0016_WaterfallShipmentPlanFG.cs | InitSpread_2 | 312 | SetSpreadColumn(siMain) |
| SCP0016_WaterfallShipmentPlanFG.cs | InitSpreadDateColumnISO | 420 | AddNumColumn, 너비 100 |
| SCP0016_WaterfallShipmentPlanFG.cs | InitSpreadDateColumnISO | 426~428 | 헤더 0줄 MMDD_LABEL_NAME, 1줄 COLUMN_LABEL_NAME, 2줄 "SUM" |
| SCP0016_WaterfallShipmentPlanFG.cs | InitSpreadDateColumnNotISO | 493 | COLUMN_NAME 에 "B_" 포함 시 AddTextColumn, 너비 0, 숨김 |
| SCP0016_WaterfallShipmentPlanFG.cs | InitSpreadDateColumnNotISO | 501 | 그 외 AddNumColumn, 너비 70 |
| SCP0016_WaterfallShipmentPlanFG.cs | InitSpreadDateColumnNotISO | 507 | SAT 파랑, SUN 빨강 ForeColor |
| SCP0016_WaterfallShipmentPlanFG.cs | InitSpreadDateColumnNotISO | 515~547 | LARGE_CLASS, SMALL_CLASS 헤더 병합, "SUM" 헤더 |
| SCP0016_WaterfallShipmentPlanFG.cs | InitSpreadDateColumn | 554 | WEEKLY_ISO 이면 InitSpreadDateColumnISO |
| SCP0016_WaterfallShipmentPlanFG.cs | InitSpreadDateColumn | 558 | 그 외 InitSpreadDateColumnNotISO |
| SCP0016_WaterfallShipmentPlanFG.cs | InitEvent | 564~580 | 이벤트 11건 배선 |
| SCP0016_WaterfallShipmentPlanFG.cs | FindData_Main | 671, 674, 679, 680 | GetCheckedListValue 호출 |
| SCP0016_WaterfallShipmentPlanFG.cs | FindData_Main | 739 | SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL 호출 |
| SCP0016_WaterfallShipmentPlanFG.cs | FindData_Main | 782 | SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL 호출 |
| SCP0016_WaterfallShipmentPlanFG.cs | (주석) | 825 | SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL 주석 처리됨 |
| SCP0016_WaterfallShipmentPlanFG.cs | FindData_Main | 901 | 결과 행 1건 이상이면 SetSpreadColumn |
| SCP0016_WaterfallShipmentPlanFG.cs | SetOperationGroupByDivision | 927 | GetCheckedListValue 호출 |
| SCP0016_WaterfallShipmentPlanFG.cs | GetSpdTitle | 1123 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO 호출 |
| SCP0016_WaterfallShipmentPlanFG.cs | GetSpdTitle | 1123 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN 호출 |
| SCP0016_WaterfallShipmentPlanFG.cs | GetDayRange | 1148 | GetCheckedListValue 호출 |
| SCP0016_WaterfallShipmentPlanFG.cs | (주석) | 1156 | SCP.GET_DATE_RANGE_1MONTH 주석 처리됨 |
| SCP0016_WaterfallShipmentPlanFG.cs | (주석) | 1157 | SCP.SCM0001_GET_SCP_PERIOD 주석 처리됨 |
| SCP0016_WaterfallShipmentPlanFG.cs | cboBucketType_SelectedIndexChanged | 1202 | SetSpreadColumn |
| SCP0016_WaterfallShipmentPlanFG.cs | chkSum_CheckedChanged | 1213 | SetSpreadColumn |
| SCP0016_WaterfallShipmentPlanFG.cs | SetSpreadColumn | 1235~1277 | Bucket별 컬럼 Visible 전환 |
| SCP0016_WaterfallShipmentPlanFG.cs | BtnItem_Id_Click | 1303 | txtItem_Id.Text = sItemId |
| SCP0016_WaterfallShipmentPlanFG.cs | BtnProject_Click | 1323 | txtProject.Text = sProjectCode |
| SCP0016_WaterfallShipmentPlanFG.Designer.cs | InitializeComponent | 33~67 | 컨트롤 35개 선언 |
| SCP0016_WaterfallShipmentPlanFG.Designer.cs | InitializeComponent | 132~137 | usrConditionPanel1 Dock Top, 1129x95, HidePanel |
| SCP0016_WaterfallShipmentPlanFG.Designer.cs | InitializeComponent | 677~842 | LayoutControlItem 라벨, 연결 컨트롤 |
| SCP0016_WaterfallShipmentPlanFG.Designer.cs | InitializeComponent | 861~864 | 컬럼 헤더 정렬, NoteIndicatorColor, Parent ColumnHeaderDefaultEnhanced |
| SCP0016_WaterfallShipmentPlanFG.Designer.cs | InitializeComponent | 890~895 | spdMain Dock Fill, 1129x554 |
| SCP0016_WaterfallShipmentPlanFG.Designer.cs | InitializeComponent | 906 | 폼 Text ",." |

=== FILE: web_components.md ===
# SCP0016 Web 컴포넌트 매핑

## 1. 컨트롤 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | Size | TO-BE 후보 |
|---|---|---|---|---|
| cboBizType | UsrCombo | Operation Group* | 99x20 | 공용 콤보, 필수 |
| cboDivision | UsrCombo | Division* | 136x20 | 공용 콤보, 필수 |
| clbVersion | UsrCheckedList | Version* | 135x21 | Wijmo MultiSelect, 필수 |
| dCalendar | UsrDateRangePicker3 | Period* | 210x22 | 기간 From~To 컴포넌트, 필수 |
| cboBucketType | UsrCombo | Bucket | 161x20 | 공용 콤보 |
| clbElecType | UsrCheckedList | Electrode | 189x21 | Wijmo MultiSelect, 활성 전환 있음 |
| txtProject | UsrMultiLineEditor | Project | 100x21 | 여러 줄 입력 |
| btnProject | UsrButton | 없음 | 39x25 | 팝업 버튼, 결과를 txtProject 에 넣음 |
| txtItem_Id | UsrMultiLineEditor | Model | 122x21 | 여러 줄 입력 |
| btnItem_Id | UsrButton | 없음 | 39x25 | 팝업 버튼, 결과를 txtItem_Id 에 넣음 |
| chkSum | UsrCheckBox | Sum | 448x20 | 체크박스 |
| btnMeasure | UsrButton | 없음 | 39x25 | Measure 선택 버튼, 기능 확인 필요 |
| btnColumn | UsrButton | 없음 | 39x25 | 컬럼 설정 버튼, 기능 확인 필요 |
| usrButton1 | UsrButton | 없음 | 75x23 | parent 없음, 배치 확인 필요 |
| spdMain | FpSpread | 없음 | 1129x554 | Wijmo FlexGrid |

- 라벨 뒤 `*` 표시 4개: Operation Group, Division, Version, Period

## 2. 화면 배치

| 영역 | 컨트롤 | Dock | 높이 | 비율 |
|---|---|---|---:|---:|
| 상단 조회조건 | usrConditionPanel1 > usrLayoutControl2 | Top | 95 | 14.6% |
| 하단 Grid | spdMain | Fill | 554 | 85.4% |

- SplitContainer 없음. 상하 2단 구성임
- usrConditionPanel1 UsrPanelType = HidePanel
- 조회조건 폭 1129, layoutControlGroup2 1129x100

## 3. 시트별 Grid 컬럼

### Waterfall Shipment Plan

연결 규칙: META+코드연결. 메타 SCM_MST_SHEET_COLUMNS 28행, 헤더 3줄.

| 컬럼 | 라벨 | 구분 | 14개 division |
|---|---|---|---|
| biz_type | biz_type | META | 숨김 |
| biz_type_name | Operation Group | META | 필수 |
| bod_id | bod_id | META | 숨김 |
| boh | BOH (To Site) | META | 필수 |
| DEPT_NAME_KO | Team | META | 기본 |
| DIVISION_ID | Division | META | 필수 |
| ELECTRODE_TYPE | Electrode Type | META | 기본 |
| from_site | from_site | META | 숨김 |
| from_site_name | From Site | META | 필수 |
| incoterms | Incoterms | META | 필수 |
| item_id | Model | META | 필수 |
| ITEM_TYPE | Item Type | META | 기본 |
| KEY_IDX | KEY_IDX | META | 숨김 |
| lt_day | L/T(Day) | META | 필수 |
| measure | measure | META | 숨김 |
| measure_label | Measure | META | 필수 |
| measure_order_no | MEASURE_ORDER_NO | META | 숨김 |
| nick_name | Nick Name | META | 필수 |
| ORIGIN_FROM_DIVISION_ID | Origin From Div | META | 기본 |
| ORIGIN_TO_DIVISION_ID | Origin To Div | META | 기본 |
| project_code | Project Code | META | 필수 |
| PROJECT_NAME | Project | META | 기본 |
| PROJECT_OWNER | Project Owner | META | 기본 |
| to_site | to_site | META | 숨김 |
| to_site_name | To Site | META | 필수 |
| to_yyyymmdd | to_yyyymmdd | META | 숨김 |
| transport_mode | Trans Mode | META | 필수 |
| version_no | Version | META | 필수 |

- 표시 20개(필수 13, 기본 7), 숨김 8개
- 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 표시 컬럼 수 같음

### 날짜 컬럼 (코드 DB 루프)

| Bucket | 생성 메서드 | 컬럼 | 헤더 0줄 | 헤더 1줄 | 헤더 2줄 |
|---|---|---|---|---|---|
| WEEKLY_ISO | InitSpreadDateColumnISO | AddNumColumn, 너비 100 | MMDD_LABEL_NAME | COLUMN_LABEL_NAME | "SUM" |
| 그 외 | InitSpreadDateColumnNotISO | AddNumColumn, 너비 70 | LARGE_CLASS_LABEL_NAME 병합 | SMALL_CLASS_LABEL_NAME 병합 | "SUM" |
| 그 외, COLUMN_NAME 에 "B_" 포함 | InitSpreadDateColumnNotISO | AddTextColumn, 너비 0, 숨김 | 위와 같음 | 위와 같음 | 위와 같음 |

- 비 ISO 날짜 컬럼 글자색: DAY_CODE SAT 파랑, SUN 빨강
- 컬럼 목록 출처: SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, SCP0009_GET_SHEET_CALENDAR_3SPAN 결과

### Bucket별 표시 전환 (SetSpreadColumn)

| Bucket | Daily 컬럼 | Weekly 컬럼 | Monthly 컬럼 | Weekly ISO 컬럼 |
|---|---|---|---|---|
| DAILY | 표시 | 표시, 1240줄 조건과 겹침 확인 필요 | chkSum 값 | 확인 필요 |
| WEEKLY | 숨김 | 표시 | chkSum 값 | 확인 필요 |
| WEEKLY_ISO | isWeeklyISO 값 | isWeeklyISO 값 | isWeeklyISO 값 | 표시 |
| MONTHLY | 숨김 | 숨김 | 표시 | 확인 필요 |

## 4. 시트 연결 규칙

| 시트 | 연결 | 근거 |
|---|---|---|
| Waterfall Shipment Plan | META+코드연결 | CreateSpread:294 AddSheet, InitSpread_2:308 SetSheetHeaderColumn |
| Shipment Plan FG | 메타 SCM_MST_SHEET_MEASURE 8행. 코드 시트명 참조 없음 | btnMeasure 연결 여부 확인 필요 |

- 시트 1개, 탭 없음
- 컬럼 헤더 스타일: 정렬 General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced (Designer.cs:861~864)

=== FILE: oracle_migration.md ===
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

=== FILE: tobe_design.md ===
# SCP0016 TO-BE 설계 입력

## 1. 조회조건

| 순서 | 라벨 원문 | AS-IS 컨트롤 | 유형 | 필수 | 비고 |
|---:|---|---|---|---|---|
| 1 | Operation Group* | cboBizType | 콤보 | Y | SetOperationGroupByDivision:927 에서 Division 기준 값 설정 |
| 2 | Division* | cboDivision | 콤보 | Y | 변경 이벤트 CboDivision_SelectedIndexChanged, 동작 확인 필요 |
| 3 | Version* | clbVersion | 다중 선택 | Y | 변경 이벤트 ClbVersion_SelectedIndexChanged, 동작 확인 필요 |
| 4 | Period* | dCalendar | 기간 | Y | 변경 시 날짜 컬럼 재구성 |
| 5 | Bucket | cboBucketType | 콤보 | N | 값 DAILY, WEEKLY, WEEKLY_ISO, MONTHLY |
| 6 | Electrode | clbElecType | 다중 선택 | N | SetChangedControl:245, 249 에서 활성 전환 |
| 7 | Project | txtProject + btnProject | 여러 줄 입력 + 팝업 | N | 팝업 화면ID 확인 필요 |
| 8 | Model | txtItem_Id + btnItem_Id | 여러 줄 입력 + 팝업 | N | 팝업 화면ID 확인 필요 |
| 9 | Sum | chkSum | 체크박스 | N | Monthly 컬럼 표시 전환 |

- 조회조건 배치 순서는 Designer 위치 값 미추출. 화면 캡처 대조 필요
- TB_FX_SearchCondition SCP0016 63행 보유. 저장된 조회조건 복원 대상임

## 2. 액션별 API 후보

| 액션 | AS-IS 핸들러 | AS-IS 엔드포인트 | TO-BE API 후보 |
|---|---|---|---|
| 화면 열기 | Form_Load | biz:CommonData.CommonDataList [code=LookupCommon] 2회 | 공통 콤보 조회 API |
| 화면 열기 | Form_Load > CreateSpread | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO 또는 SCP0009_GET_SHEET_CALENDAR_3SPAN | 날짜 헤더 조회 API |
| 조회 | FindButton > FindData_Main | SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL | 메인 조회 API |
| 조회 | FindButton > FindData_Main | SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL | 피벗 헤더 조회 API. 메인 조회와 합칠지 확인 필요 |
| Bucket 변경 | cboBucketType_SelectedIndexChanged | 날짜 헤더 SP | 날짜 헤더 조회 API 재호출 |
| Period 변경 | dCalendar_ValueChanged | 날짜 헤더 SP | 날짜 헤더 조회 API 재호출 |
| Sum 체크 | chkSum_CheckedChanged | 없음 | FE 컬럼 표시 전환 |
| Measure 버튼 | btnMeasure_Click | 날짜 헤더 SP | Measure 선택 팝업 + 헤더 재조회. 팝업 확인 필요 |
| Column 버튼 | BtnColumn_Click | 날짜 헤더 SP | 컬럼 설정 팝업 + 헤더 재조회. 팝업 확인 필요 |
| Project 버튼 | BtnProject_Click | 없음 | Project 팝업 |
| Model 버튼 | BtnItem_Id_Click | 없음 | Model 팝업 |
| Grid 더블클릭 | SpdMain_CellDoubleClick | 없음 | 동작 확인 필요 |
| Grid 스크롤 | SpdMain_TopChange | 없음 | 동작 확인 필요 |

## 3. division별 Grid 변형

- 14개 division 표시 컬럼 20개로 같음. division 분기 Grid 없음
- 변형 요인은 Bucket 4종과 chkSum 값임
- WEEKLY_ISO 는 헤더 구성이 다름. 0줄 MMDD, 1줄 COLUMN_LABEL, 2줄 SUM
- 그 외 Bucket 은 LARGE_CLASS, SMALL_CLASS 병합 헤더 사용함
- 숨김 컬럼 8개(biz_type, bod_id, from_site, KEY_IDX, measure, measure_order_no, to_site, to_yyyymmdd)는 데이터 키로 유지 필요

## 4. 권한

| 항목 | 사실 |
|---|---|
| 메뉴 | TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 |
| 그룹 권한 | TB_FX_GroupMenuAuth 13행. C/R/U/D 값 미추출 |
| 즐겨찾기 | TB_FX_Favorite 6행 |
| 코드 사용 권한 | 조회(R)만 사용함. 저장, 삭제, 엑셀 업로드 엔드포인트 없음 |

## 5. 미확정 사항

| 번호 | 내용 |
|---:|---|
| 1 | GetSpdTitle:1123 ISO, 비 ISO SP 선택 조건 |
| 2 | InitControls:207, 210 LookupCommon 대상 콤보 2개 |
| 3 | CboDivision_SelectedIndexChanged, ClbVersion_SelectedIndexChanged 동작 |
| 4 | SpdMain_CellDoubleClick, SpdMain_TopChange 동작 |
| 5 | btnMeasure, btnColumn, btnProject, btnItem_Id 가 여는 팝업 화면ID |
| 6 | SCM_MST_SHEET_MEASURE 시트 Shipment Plan FG 8행 사용처 |
| 7 | SetSpreadColumn DAILY 구간 Weekly 컬럼 최종 표시 값 |
| 8 | clbElecType 활성 전환 조건 |
| 9 | SP 실행 결과 컬럼과 메타 28행 대조 |
| 10 | TB_FX_GroupMenuAuth 13행 C/R/U/D 값 |

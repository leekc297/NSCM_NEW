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

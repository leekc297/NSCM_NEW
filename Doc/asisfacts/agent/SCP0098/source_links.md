# SCP0098 소스 위치

기준 폴더: `06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L52) | <field:dtElectrodeType> | 52 | `biz:CommonData.CommonDataList [code=LookupCommon]`, 진입점 미연결 |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L702) | FindData_Main | 702 | `SCP.SCP0098_GET_CAPA_MobilityIT` |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L1874) | SetChangedControl | 1874 | `biz:CommonData.CommonDataList [code=PlantByDivisionOperation]` |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L1883) | SetChangedControl | 1883 | `biz:CommonData.CommonDataList [code=DATE_WEEKLY]` |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L1890) | SetChangedControl | 1890 | `biz:CommonData.CommonDataList [code=LineByOperation]` |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L2219) | SaveDataFull | 2219 | `SCP.SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE` |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L2275) | SaveDataFull | 2275 | `SCP.SCP0098_SAVE_SCP_CAPA` |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L2332) | SaveDataFull | 2332 | `SCP.SCP0098_SAVE_SCP_CAPA_WORK` |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L2764) | SaveData_CAPA | 2764 | `SCP.SCP0098_SAVE_SCP_CAPA`, 진입점 미연결 |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L2832) | SaveData_CAPA_PRODUCT_RATE | 2832 | `SCP.SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE`, 진입점 미연결 |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L2900) | SaveData_CAPA_PRODUCT_RATE_OLD | 2900 | `SCP.SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE`, 진입점 미연결 |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L2969) | SaveData_CAPA_WORK | 2969 | `SCP.SCP0098_SAVE_SCP_CAPA_WORK`, 진입점 미연결 |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L3040) | GetSpdTitle | 3040 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L3075) | GetLastRange | 3075 | `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L3095) | GetDayRange | 3095 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L3336) | SCM_SYS_LOG_BATCH | 3336 | `SCP.PR_SCM_SYS_LOG_BATCH` |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L3363) | GetSpdTitle2 | 3363 | `SCM.SCM_SYS_GET_SPREAD_TITLE` |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L3762) | btnCopyData_Click | 3762 | `biz:AppService.GeneralRunProcedureCustomTable [procedure=SCP0098_COPY_MONTH_WEEK]` |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L3762) | btnCopyData_Click | 3762 | `SCP\Master\SCP0098_CAPAReprotSmall#SCP0098_COPY_MONTH_WEEK` |

## 2. 이벤트 배선 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0098_CopySelect_Popup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/POPUP/SCP0098_CopySelect_Popup.Designer.cs#L93) | InitializeComponent | 93 | this.Load += MeasureSetForm_Load |
| [SCP0098_CopySelect_Popup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/POPUP/SCP0098_CopySelect_Popup.Designer.cs#L94) | InitializeComponent | 94 | this.SizeChanged += MeasureSetForm_SizeChanged |
| [SCP0098_CopySelect_Popup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/POPUP/SCP0098_CopySelect_Popup.cs#L86) | MeasureSetForm_Load | 86 | rbOpt1.CheckedChanged += rbOpt1_Click |
| [SCP0098_CopySelect_Popup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/POPUP/SCP0098_CopySelect_Popup.cs#L87) | MeasureSetForm_Load | 87 | rbOpt2.CheckedChanged += rbOpt2_Click |
| [SCP0098_CAPAReprotSmall.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.Designer.cs#L211) | InitializeComponent | 211 | btnInput.Click += btnInput_Click |
| [SCP0098_CAPAReprotSmall.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.Designer.cs#L250) | InitializeComponent | 250 | btnCopyData.Click += btnCopyData_Click |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L162) | .ctor | 162 | this.Load += Form_Load |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L176) | Form_Load | 176 | dsdmLine.Changed += SpdMain_Changed |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L390) | InitEvent | 390~405 | spdMain, cboBucketType, btnItemId, cboDivision, clbPlantSite, btnMeasure, chkDetail 이벤트 12건 |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L644) | FindData_Main | 644 | dsdmLine.Changed -= SpdMain_Changed |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L780) | FindData_Main | 780 | dsdmLine.Changed += SpdMain_Changed |

## 3. Grid, 컨트롤 처리 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L183) | Form_Load | 183 | cboDivision.Enabled = false |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L241) | InitControls | 241 | GetCheckedListValue |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L247) | CreateSpread | 247 | AddSheet CAPA_SMALL |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L260) | InitSpread | 260 | ChangeActiveSheet CAPA_SMALL |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L265) | SetSpreadInit | 265 | GetSpdTitle |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L267) | SetSpreadInit | 267 | SetSheetHeaderColumn(spdInfo, 3) |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L271) | SetSpreadInit | 271 | InitSpreadDateColumn 호출 |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L279) | SetSpreadInit | 279 | Tag = "월\r\nCapa/일(OEE 반영)" |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L336) | InitSpreadDateColumn | 336~383 | 날짜 컬럼 AddNumColumn, 주말 색, 헤더 병합 |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L429) | EditButton | 429 | GetSheetInfo(spdMain) |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L547) | ExcelButton | 547 | select_popup.Text = "SELECT Excel Export Option" |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L654) | FindData_Main | 654~660 | GetCheckedListValue 4건 |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L753) | FindData_Main | 753 | 행 수 0 초과일 때 SetSpreadColumn |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L3202) | SetLayout | 3202, 3204 | DAILY D_, M_ 컬럼 표시 전환 |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L3234) | SetSpreadColumn | 3234~3249 | DAILY 접두어별 Visible, CellType, 정렬 |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L3411) | btnItemId_Click | 3411 | txtItemId.Text = sItemId |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L3733) | btnCopyData_Click | 3733 | select_popup.Text = "Copy Type" |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L3766) | btnCopyData_Click | 3766~3775 | result_code, err_code, err_message 읽기 |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L4134) | GetDayOfWeek | 4134, 4135 | COLUMN_NAME, DAY_CODE 읽기 |
| [SCP0098_CopySelect_Popup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/POPUP/SCP0098_CopySelect_Popup.cs#L80) | MeasureSetForm_Load | 80 | InitSheet 호출 |
| [SCP0098_CopySelect_Popup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/POPUP/SCP0098_CopySelect_Popup.cs#L100) | SetOption | 100, 102 | rbOpt1, rbOpt2 Text = option_name |

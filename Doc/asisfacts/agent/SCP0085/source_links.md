# SCP0085 소스 링크

기준 폴더: `06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/`
- cs = SCP0085_EndingInventory.cs
- designer = SCP0085_EndingInventory.designer.cs

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L238) | GetSearchInfo | 238 | SCP.SCP0085_GET_SEARCH_INFO (NOT_IN_FOXQUERY) |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L441) | Find_Data | 441 | SCP.SCP0085_GET_ENDING_INVENTORY (MATCH) |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L441) | Find_Data | 441 | SCP.SCP0085_GET_ENDING_INVENTORY_DAILY (MATCH) |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L498) | GetMonthRange | 498 | SCP.SCP0084_GET_MONTH_RANGE (MATCH) |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L175) | .ctor | 175 | this.Load += Form_Load |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L365) | InitEvent | 365 | cboDivision.SelectedIndexChanged += CboDivision_SelectedIndexChanged |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L366) | InitEvent | 366 | clbPlant.SelectedIndexChanged += clbPlant_SelectedIndexChanged |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L368) | InitEvent | 368 | this.btnItem_Id.Click += BtnItem_Id_Click |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L369) | InitEvent | 369 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L371) | InitEvent | 371 | RdoMonth.CheckedChanged += rdButton_Changed |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L372) | InitEvent | 372 | RdoDate.CheckedChanged += rdButton_Changed |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L373) | InitEvent | 373 | datePicker.ValueChanged += DatePicker_ValueChanged |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L374) | InitEvent | 374 | monthPicker.ValueChanged += MonthPicker_ValueChanged |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L375) | InitEvent | 375 | chkDetail.CheckedChanged += ChkDetail_CheckedChanged |

## 3. 조회 조건, 컨트롤 값 처리

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L221) | InitControls | 221 | chkDetail.Checked = false |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L252) | SetChangedControl | 252 | GetCheckedListValue |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L269) | RefreshProfitByDivisionPlant | 269 | GetCheckedListValue |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L273) | RefreshProfitByDivisionPlant | 273 | GetCheckedListValue |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L413) | Find_Data | 413 | GetCheckedListValue |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L414) | Find_Data | 414 | GetCheckedListValue |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L415) | Find_Data | 415 | GetCheckedListValue |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L417) | Find_Data | 417 | GetCheckedListValue |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L509) | SetMonthRange | 509 | dtMonthRange.Rows[0]["MAX_YYYYMM"] |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L511) | SetMonthRange | 511 | dtMonthRange.Rows[0]["MAX_YYYYMM"] |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L555) | BtnItem_Id_Click | 555 | txtItem_Id.Text = itemId |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L612) | MonthPicker_ValueChanged | 612 | datePicker.Text = date |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L628) | DatePicker_ValueChanged | 628 | monthPicker.Text = month |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L651) | SetRadioControl | 651~654 | RdoMonth.Checked = false, monthPicker 숨김, datePicker 표시 |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L662) | SetRadioControl | 662 | emptySpaceItem3.Text = MSG00378 |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L672) | SetRadioControl | 672 | RdoDate.Checked = false |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L678) | SetRadioControl | 678~682 | emptySpaceItem3.Text = MSG00379, monthPicker 표시, datePicker 숨김 |

## 4. Grid 정의

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L312) | CreateSpread | 312~314 | AddSheet, GetSheetInfo, ChangeSheet |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L322) | InitSpread | 322~324 | ChangeSheet(0), ChangeActiveSheet, SetSpreadColumn |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L330) | SetSpreadInit | 330 | SetSheetHeaderColumn(spdInfo, 1) |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L489) | Find_Data | 489 | dsRowCount > 0 이면 SetSpreadColumn |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L591) | SetHeaderViewDetail | 591~599 | UNRESTRICTED_QTY, BLOCKED_STOCK, IN_TRANSIT 표시 전환 |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L704) | SetHeaderDaily | 704~710 | YYYYMMDD, VALUATION_TYPE 표시 전환 |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L724) | SetHeaderDivision | 724, 728 | CELL_TYPE_GR 표시 전환 |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L746) | SetLayout | 746~784 | M1~M13 QUANTITY, AMOUNT, AMOUNT_KRW 39개 VisibleColumns |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L843) | SetSheetVisible | 843, 847 | isVisible_Sheet, isVisible_Excel |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L938) | ExportExcelData | 938, 950 | 엑셀용 컬럼 숨김, 표시 전환 |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L997) | ExportExcelData | 997, 1007 | newSheet 셀 Text = sText |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L1013) | ExportExcelData | 1013 | Formula 비움 |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L1054) | ExportExcelData | 1054 | DefaultStyle = siNewColHeader |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L1142) | SetColumnFooterData | 1142 | ColumnFooter Text 를 셀로 복사 |

## 5. Designer

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [designer](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.designer.cs#L94) | InitializeComponent | 94~99 | usrConditionPanel1 Dock Top, Size 1525x74, HidePanel |
| [designer](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.designer.cs#L156) | InitializeComponent | 156~158 | chkDetail Text "Devaluation Age", Visible false |
| [designer](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.designer.cs#L389) | InitializeComponent | 389 | RdoMonth.Checked = true |
| [designer](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.designer.cs#L420) | InitializeComponent | 420 | RdoMonth Text "월마감 기준" |
| [designer](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.designer.cs#L456) | InitializeComponent | 456 | RdoDate Text "일별 기준" |
| [designer](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.designer.cs#L577) | InitializeComponent | 577~722 | LayoutControlItem 라벨 (Division, Month, Plant, Material, Date, Profit Center, Item Type) |
| [designer](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.designer.cs#L751) | InitializeComponent | 751~756 | spdMain Dock Fill, Size 1525x517 |
| [designer](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.designer.cs#L773) | InitializeComponent | 773~776 | 컬럼 헤더 정렬 General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced |
| [designer](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.designer.cs#L816) | InitializeComponent | 816 | this.Text "SCP0085_EndingInventory" |

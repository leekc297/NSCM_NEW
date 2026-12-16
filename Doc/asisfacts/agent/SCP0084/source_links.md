# SCP0084 소스 위치

기준 폴더: `06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\`

## 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0084_LongTermStock.cs | Find_Data | 308 | SCP.SCP0084_GET_LONG_TERM_STOCK 호출 |
| SCP0084_LongTermStock.cs | GetMonthRange | 354 | SCP.SCP0084_GET_MONTH_RANGE 호출 |
| SCP0084_LongTermStock.cs | SaveData_Memo | 450 | biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveLongTermStockMemo] 호출 |
| SCP0084_LongTermStock.cs | SaveData_Memo | 450 | SCP\Report\SCP0084_LongTermStock#SaveLongTermStockMemo 로 해석됨 |
| SCP0084_LongTermStock.cs | SCM_SYS_LOG_BATCH | 514 | SCP.PR_SCM_SYS_LOG_BATCH 호출 |

## 이벤트, 초기화

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0084_LongTermStock.cs | .ctor | 117 | this.Load += Form_Load |
| SCP0084_LongTermStock.cs | InitControls | 155~156 | dataRow CODE, NAME 읽음 |
| SCP0084_LongTermStock.cs | InitControls | 159~160 | dataRow CODE, NAME 읽음 |
| SCP0084_LongTermStock.cs | InitControls | 163~164 | dataRow CODE, NAME 읽음 |
| SCP0084_LongTermStock.cs | SetChangedControl | 175 | GetCheckedListValue 호출 |
| SCP0084_LongTermStock.cs | CreateSpread | 186 | AddSheet Long Term Stock |
| SCP0084_LongTermStock.cs | CreateSpread | 188 | GetSheetInfo(spdMain.Name, ActiveSheetIndex) |
| SCP0084_LongTermStock.cs | CreateSpread | 190 | ChangeSheet |
| SCP0084_LongTermStock.cs | InitSpread | 199 | ChangeSheet(0) |
| SCP0084_LongTermStock.cs | InitSpread | 200 | ChangeActiveSheet(SpdSheet.shtMain) |
| SCP0084_LongTermStock.cs | SetSpreadInit | 205 | SetSheetHeaderColumn(spdInfo, 1) |
| SCP0084_LongTermStock.cs | InitEvent | 213 | cboDivision.SelectedIndexChanged += CboDivision_SelectedIndexChanged |
| SCP0084_LongTermStock.cs | EditButton | 232 | GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex) |

## 조회, 저장

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0084_LongTermStock.cs | Find_Data | 294~296 | GetCheckedListValue 3회 |
| SCP0084_LongTermStock.cs | SetMonthRange | 365~367 | MAX_YYYYMM, MIN_YYYYMM 읽음 |
| SCP0084_LongTermStock.cs | SaveData_Memo | 411~420 | 저장 파라미터 10개 설정 |
| SCP0084_LongTermStock.cs | SaveData_Memo | 455 | result_code 판정 |
| SCP0084_LongTermStock.cs | SaveData_Memo | 463, 465 | err_code, err_message 읽음 |

## Excel 내보내기

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0084_LongTermStock.cs | ExportExcelData | 614 | 화면 컬럼 6개 Visible = false |
| SCP0084_LongTermStock.cs | ExportExcelData | 622 | _XLS 컬럼 6개 Visible = true |
| SCP0084_LongTermStock.cs | ExportExcelData | 655, 665 | 셀 Text = sText |
| SCP0084_LongTermStock.cs | ExportExcelData | 671 | Formula 제거 |
| SCP0084_LongTermStock.cs | ExportExcelData | 713 | DefaultStyle = siNewColHeader |
| SCP0084_LongTermStock.cs | SetColumnFooterData | 801 | ColumnFooter 값을 셀로 복사 |

## 디자이너

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0084_LongTermStock.designer.cs | InitializeComponent | 67~72 | usrConditionPanel1 Dock Top, 1525x64, HidePanel |
| SCP0084_LongTermStock.designer.cs | InitializeComponent | 121 | monthPicker 131x21 |
| SCP0084_LongTermStock.designer.cs | InitializeComponent | 160 | cboDivision 202x21 |
| SCP0084_LongTermStock.designer.cs | InitializeComponent | 201 | clbPlant 214x21 |
| SCP0084_LongTermStock.designer.cs | InitializeComponent | 242 | "Division" |
| SCP0084_LongTermStock.designer.cs | InitializeComponent | 257 | "Plant" |
| SCP0084_LongTermStock.designer.cs | InitializeComponent | 269 | "Month" |
| SCP0084_LongTermStock.designer.cs | InitializeComponent | 275~280 | spdMain Dock Fill, 1525x527 |
| SCP0084_LongTermStock.designer.cs | InitializeComponent | 297~300 | 헤더 정렬 General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced |
| SCP0084_LongTermStock.designer.cs | InitializeComponent | 364 | cboLongTermType 149x21 |
| SCP0084_LongTermStock.designer.cs | InitializeComponent | 382 | "Long Term Type" |
| SCP0084_LongTermStock.designer.cs | InitializeComponent | 396 | 폼 Text "SCP0084_LongTermStock" |

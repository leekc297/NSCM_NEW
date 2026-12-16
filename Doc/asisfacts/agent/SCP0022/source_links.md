# SCP0022 소스 링크

기준 경로: `06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L845) | SaveData_Main | 845 | SCP.SCP0022_SAVE_Formation 호출 |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L955) | SaveExcept | 955 | SCP.SCP0022_SAVE_FORMATION_EXCEPT 호출 |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L1097) | SaveExceptLT | 1097 | SCP.SCP0022_SAVE_FORMATION_EXCEPT_LT 호출 |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L1690) | FindData_Main | 1690 | SCP.SCP0022_GET_FORMATION 호출 |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L1767) | FindData_Except | 1767 | SCP.SCP0022_GET_FORMATION_EXCEPT 호출 |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L1817) | FindData_ExceptLT | 1817 | SCP.SCP0022_GET_FORMATION_EXCEPT_LT 호출 |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L1753) | FindData_Except | 1753 | 주석 처리됨. SCP.SCP0022_GET_FORMATION_EXCEPT |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L213) | .ctor | 213 | Load += Form_Load |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L349) | InitEvent | 349 | btnItemId.Click += btnItemId_Click |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L350) | InitEvent | 350 | cboDivision.SelectedIndexChanged += CboDivision_SelectedIndexChanged |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L353) | InitEvent | 353 | spdMain.CellClick += SpdMain_CellClick |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L355) | InitEvent | 355 | spdMain.EditChange += SpdMain_EditChange |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L356) | InitEvent | 356 | spdMain.EditModeOff += SpdMain_EditModeOff |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L358) | InitEvent | 358 | spdExcept.EditChange += SpdExcept_EditChange |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L359) | InitEvent | 359 | spdExcept.EditModeOff += SpdExcept_EditModeOff |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L363) | InitEvent | 363 | dsdmMain.Changed += SpdMain_Changed |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L366) | InitEvent | 366 | dsdmExcept.Changed += SpdExcept_Changed |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L370) | InitEvent | 370 | spdExcept.ActiveSheetChanged += SpdExcept_ActiveSheetChanged |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L371) | InitEvent | 371 | spdExcept.ActiveSheetChanging += SpdExcept_ActiveSheetChanging |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L1892) | btnItemId_Click | 1892 | txtItemId.Text = itemId |

## 3. Grid 생성, 시트 전환

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L272) | CreateSpread | 272 | AddSheet spdMain, SpdSheet.shtMain ("Formation") |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L273) | CreateSpread | 273 | GetSheetInfo spdMain.Name, 0 |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L276) | CreateSpread | 276 | AddSheet spdExcept, SpdSheet.shtExcept ("Formation Except") |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L277) | CreateSpread | 277 | AddSheet spdExcept, SpdSheet.shtExceptLT ("Formation Except LT") |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L279) | CreateSpread | 279~280 | GetSheetInfo shtExcept, shtExceptLT |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L282) | CreateSpread | 282~292 | ChangeSheet shtExcept, shtExceptLT |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L302) | InitSpread | 302~304 | InitSheet, SetSheetHeaderColumn (Formation) |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L318) | InitSpread | 318~320 | InitSheet, SetSheetHeaderColumn (Formation Except) |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L333) | InitSpread | 333~335 | InitSheet, SetSheetHeaderColumn (Formation Except LT) |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L651) | FindButton | 651~666 | ChangeSheet, ChangeActiveSheet (shtExcept, shtExceptLT) |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L722) | EditButton | 722 | GetSheetInfo spdMain |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L736) | EditButton | 736 | GetSheetInfo spdExcept, _sActiveSheetName == "Formation Except" |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L745) | EditButton | 745 | GetSheetInfo spdExcept, _sActiveSheetName == "Formation Except LT" |

## 4. 조회 조건 값, 오류 메시지

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L1656) | SetChangedControl | 1656 | GetCheckedListValue (CODE) |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L1672) | FindData_Main | 1672~1673 | GetCheckedListValue (CODE) |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L1736) | FindData_Except | 1736~1737 | GetCheckedListValue (CODE) |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L1801) | FindData_ExceptLT | 1801~1802 | GetCheckedListValue (CODE) |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L1020) | SaveExcept | 1020 | dtErr.Rows[0]["ERR_MESSAGE"] |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L1161) | SaveExceptLT | 1161 | dtErr.Rows[0]["ERR_MESSAGE"] |

## 5. Designer

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0022_Formation.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.Designer.cs#L33) | 필드 선언 | 33~50 | 컨트롤 18개 |
| [SCP0022_Formation.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.Designer.cs#L299) | InitializeComponent | 299 | Division Text "Division*" |
| [SCP0022_Formation.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.Designer.cs#L313) | InitializeComponent | 313 | layoutControlItem7 Text "Plant Site" |
| [SCP0022_Formation.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.Designer.cs#L331) | InitializeComponent | 331 | lblItemId Text "Material" |
| [SCP0022_Formation.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.Designer.cs#L354) | InitializeComponent | 354~364 | splitContainer1 Horizontal, Size 1084x554, SplitterDistance 409 |
| [SCP0022_Formation.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.Designer.cs#L392) | InitializeComponent | 392~395 | 헤더 스타일 4종 |
| [SCP0022_Formation.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.Designer.cs#L443) | InitializeComponent | 443~446 | 헤더 스타일 4종 |
| [SCP0022_Formation.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.Designer.cs#L477) | InitializeComponent | 477 | 폼 Text "Formation" |

# SCP0097 소스 링크

기준 폴더: AS-IS GSCM 소스 루트. 경로는 06.UIL 부터 적음.

## 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0097_SCP_BOM_Elec.cs:307](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L307) | FindData_Main | 307 | SCP.SCP0097_GET_SCP_BOM_ELEC 호출 |
| [SCP0097_SCP_BOM_Elec.cs:401](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L401) | SaveData_Main | 401 | SCP.SCP0097_SAVE_SCP_BOM_ELEC 호출 |
| [SCP0097_SCP_BOM_Elec.cs:427](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L427) | SaveData_Main | 427 | dtErr.Rows[0]["ERR_MESSAGE"] 읽음 |

## 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0097_SCP_BOM_Elec.Designer.cs:309](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.Designer.cs#L309) | InitializeComponent | 309 | this.spdMain.EditChange += SpdMain_EditChange |
| [SCP0097_SCP_BOM_Elec.cs:87](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L87) | .ctor | 87 | this.Load += Form_Load |
| [SCP0097_SCP_BOM_Elec.cs:205](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L205) | InitEvent | 205 | cboDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |
| [SCP0097_SCP_BOM_Elec.cs:207](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L207) | InitEvent | 207 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [SCP0097_SCP_BOM_Elec.cs:208](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L208) | InitEvent | 208 | spdMain.TopChange += SpdMain_TopChange |
| [SCP0097_SCP_BOM_Elec.cs:209](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L209) | InitEvent | 209 | spdMain.CellClick += SpdMain_CellClick |
| [SCP0097_SCP_BOM_Elec.cs:212](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L212) | InitEvent | 212 | dsdmMain.Changed += SpdMain_Changed |
| [SCP0097_SCP_BOM_Elec.cs:214](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L214) | InitEvent | 214 | spdMain.ClipboardPasted += SpdMain_ClipboardPasted |
| [SCP0097_SCP_BOM_Elec.cs:216](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L216) | InitEvent | 216 | this.spdMain.ActiveSheetChanged += SpdMain_ActiveSheetChanged |

## 프레임워크 메타 소비

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0097_SCP_BOM_Elec.cs:106](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L106) | DefineProperty | 106 | GetCheckedListValue (CODE) |
| [SCP0097_SCP_BOM_Elec.cs:197](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L197) | SetSpreadInit | 197 | SetSheetHeaderColumn(siMain, 1) |
| [SCP0097_SCP_BOM_Elec.cs:253](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L253) | EditButton | 253 | GetCheckedListValue (CODE) |
| [SCP0097_SCP_BOM_Elec.cs:289](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L289) | FindData_Main | 289 | GetCheckedListValue (CODE) |
| [SCP0097_SCP_BOM_Elec.cs:585](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L585) | OnShown | 585 | BaseForm.OnShown (NowGroupID, USER_ID) |

## Grid 시트 처리

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0097_SCP_BOM_Elec.cs:176](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L176) | CreateSpread | 176 | AddSheet(spdMain, SpdSheet.shtMain, SpdSheet.shtMain, 1, 1, 30) |
| [SCP0097_SCP_BOM_Elec.cs:177](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L177) | CreateSpread | 177 | GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) |
| [SCP0097_SCP_BOM_Elec.cs:179](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L179) | CreateSpread | 179 | ChangeSheet |
| [SCP0097_SCP_BOM_Elec.cs:187](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L187) | InitSpread | 187 | ChangeSheet(0) |
| [SCP0097_SCP_BOM_Elec.cs:188](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L188) | InitSpread | 188 | ChangeActiveSheet(SpdSheet.shtMain) |
| [SCP0097_SCP_BOM_Elec.cs:195](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L195) | SetSpreadInit | 195 | if(sheetName.Equals("SCP BOM Elec")) ChangeSheet(0) |
| [SCP0097_SCP_BOM_Elec.cs:196](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L196) | SetSpreadInit | 196 | InitSheet(0) |
| [SCP0097_SCP_BOM_Elec.cs:250](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L250) | EditButton | 250 | if(fps.Name == "spdMain" && spdMain.ActiveSheetIndex == 0) GetSheetInfo |
| [SCP0097_SCP_BOM_Elec.cs:292](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L292) | FindData_Main | 292 | ChangeSheet(SpdSheet.shtMain) |
| [SCP0097_SCP_BOM_Elec.cs:499](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L499) | SpdMain_ActiveSheetChanged | 499 | ChangeSheet(SpdSheet.shtMain) |
| [SCP0097_SCP_BOM_Elec.cs:500](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L500) | SpdMain_ActiveSheetChanged | 500 | ChangeActiveSheet(SpdSheet.shtMain) |
| [SCP0097_SCP_BOM_Elec.Designer.cs:325](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.Designer.cs#L325) | InitializeComponent | 325~328 | ColumnHeaderDefaultEnhanced 스타일 속성 4건 |

## 컨트롤 선언과 라벨

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0097_SCP_BOM_Elec.Designer.cs:37](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.Designer.cs#L37) | 선언부 | 37 | cboDivision (UsrCombo) |
| [SCP0097_SCP_BOM_Elec.Designer.cs:38](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.Designer.cs#L38) | 선언부 | 38 | txtParentID (UsrMultiLineEditor) |
| [SCP0097_SCP_BOM_Elec.Designer.cs:39](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.Designer.cs#L39) | 선언부 | 39 | txtChildID (UsrMultiLineEditor) |
| [SCP0097_SCP_BOM_Elec.Designer.cs:47](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.Designer.cs#L47) | 선언부 | 47 | spdMain (FpSpread) |
| [SCP0097_SCP_BOM_Elec.Designer.cs:49](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.Designer.cs#L49) | 선언부 | 49 | spdExcept_Sheet1 (SheetView) |
| [SCP0097_SCP_BOM_Elec.Designer.cs:240](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.Designer.cs#L240) | InitializeComponent | 240 | layoutControlItem1.Text = "Division*" |
| [SCP0097_SCP_BOM_Elec.Designer.cs:255](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.Designer.cs#L255) | InitializeComponent | 255 | layoutControlItem5.Text = "Parent Item" |
| [SCP0097_SCP_BOM_Elec.Designer.cs:270](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.Designer.cs#L270) | InitializeComponent | 270 | layoutControlItem6.Text = "Child Item" |
| [SCP0097_SCP_BOM_Elec.Designer.cs:375](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.Designer.cs#L375) | InitializeComponent | 375 | this.Text = "SCP BOM(Elec)" |

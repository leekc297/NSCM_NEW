# SCP0128 소스 링크

경로 기준: AS-IS 소스 루트. 파일 약어 `CS` = 06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs, `DS` = 같은 폴더 SCP0128_SafetyStock.Designer.cs

## 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:176](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L176) | InitControls | 176 | UsrComboBox.DataBind(Type.YesOrNo) → `biz:CommonData.YesOrNo` |
| [CS:205](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L205) | GetSearchInfo | 205 | `SCP.SCP0128_GET_SEARCH_INFO` |
| [CS:432](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L432) | FindData_Main | 432 | `SCP.SCP0128_GET_SAFETY_STOCK` |
| [CS:800](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L800) | SaveData | 800 | `SCP.SCP0128_SAVE_SAFETY_STOCK` |

## 이벤트 등록

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:133](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L133) | .ctor | 133 | this.Load += Form_Load |
| [CS:317](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L317) | InitEvent | 317 | spdMain.TopChange += SpdMain_TopChange |
| [CS:318](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L318) | InitEvent | 318 | spdMain.CellClick += spdMain_CellClick |
| [CS:319](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L319) | InitEvent | 319 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [CS:320](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L320) | InitEvent | 320 | spdMain.ClipboardPasted += SpdMain_ClipboardPasted |
| [CS:321](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L321) | InitEvent | 321 | btnItemId.Click += btnItemId_Click |
| [CS:324](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L324) | InitEvent | 324 | cboDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |

## Grid 구성

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:286](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L286) | CreateSpread | 286 | AddSheet(spdMain, SpdSheet.shtMain, SpdSheet.shtMain, 1, 1, 35) |
| [CS:287](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L287) | CreateSpread | 287 | GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) |
| [CS:288](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L288) | CreateSpread | 288 | ChangeSheet |
| [CS:299](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L299) | InitSpread | 299 | InitSheet(SpdSheet.shtMain) |
| [CS:311](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L311) | InitSpread | 311 | SetSheetHeaderColumnSCP(siMain, 1, false, "") |
| [CS:368](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L368) | EditButton | 368 | if(spdMain != null) GetSheetInfo |
| [CS:402](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L402) | FindData_Main | 402 | ChangeSheet(SpdSheet.shtMain) |
| [DS:102](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.Designer.cs#L102) | InitializeComponent | 102 | HorizontalAlignment = General |
| [DS:103](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.Designer.cs#L103) | InitializeComponent | 103 | NoteIndicatorColor = Red |
| [DS:104](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.Designer.cs#L104) | InitializeComponent | 104 | Parent = "ColumnHeaderDefaultEnhanced" |
| [DS:105](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.Designer.cs#L105) | InitializeComponent | 105 | VerticalAlignment = General |

## 조회조건 값, 메타 사용

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:255](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L255) | RefreshPlanGroupByDivision | 255 | GetCheckedListValue (CODE) |
| [CS:262](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L262) | RefreshSiteByDivision | 262 | GetCheckedListValue (CODE) |
| [CS:278](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L278) | RefreshStageByDivision | 278 | GetCheckedListValue (CODE) |
| [CS:379](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L379) | SaveButton | 379 | SaveData 호출. PersonalSettingPopup.SaveData 로 매칭됨, 확인 필요 |
| [CS:404](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L404) | FindData_Main | 404 | GetCheckedListValue (CODE) |
| [CS:405](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L405) | FindData_Main | 405 | GetCheckedListValue (CODE) |
| [CS:411](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L411) | FindData_Main | 411 | GetCheckedListValue (CODE) |
| [CS:511](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L511) | Insert_Row | 511 | GetCheckedListValue (CODE) |
| [CS:738](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L738) | SaveData | 738 | GetCheckedListValue (CODE) |
| [CS:1107](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L1107) | btnItemId_Click | 1107 | txtItemId.Text = itemId |
| [CS:1123](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L1123) | SpdMain_ClipboardPasted | 1123 | dtPlanGroup NAME 일치 행의 CODE 조회 |

## 화면 배치 (Designer)

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [DS:131](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.Designer.cs#L131) | InitializeComponent | 131 | spdMain Dock Fill |
| [DS:136](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.Designer.cs#L136) | InitializeComponent | 136 | spdMain Size 1415, 574 |
| [DS:524](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.Designer.cs#L524) | InitializeComponent | 524 | pnlCondition Dock Top |
| [DS:527](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.Designer.cs#L527) | InitializeComponent | 527 | pnlCondition Size 1415, 75 |
| [DS:529](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.Designer.cs#L529) | InitializeComponent | 529 | pnlCondition UsrPanelType HidePanel |
| [DS:683](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.Designer.cs#L683) | InitializeComponent | 683 | this.Text "Integration PSI" |

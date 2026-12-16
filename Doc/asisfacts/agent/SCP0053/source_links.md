# SCP0053 소스 링크

기준 경로: `06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\`

## 1. 엔드포인트 호출 지점
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0053_SCPBOM.cs | FindData_Main | 387 | SCP.SCP0053_GET_SCP_BOM 호출 |
| SCP0053_SCPBOM.cs | SaveData_Main | 496 | SCP.SCP0053_SAVE_SCP_BOM 호출 |
| SCP0053_SCPBOM.cs | SaveData_Main | 530 | dtErr.Rows[0]["ERR_MESSAGE"] 읽음 |

## 2. 초기화, Grid
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0053_SCPBOM.cs | .ctor | 97 | Load += Form_Load |
| SCP0053_SCPBOM.cs | DefineProperty | 116 | GetCheckedListValue |
| SCP0053_SCPBOM.cs | SetChangedControl | 184 | GetCheckedListValue |
| SCP0053_SCPBOM.cs | SetChangedControl | 189 | GetCheckedListValue |
| SCP0053_SCPBOM.cs | CreateSpread | 195 | AddSheet "SCP BOM" |
| SCP0053_SCPBOM.cs | CreateSpread | 196 | GetSheetInfo |
| SCP0053_SCPBOM.cs | CreateSpread | 198 | ChangeSheet |
| SCP0053_SCPBOM.cs | InitSpread | 206 | ChangeSheet(0) |
| SCP0053_SCPBOM.cs | InitSpread | 207 | ChangeActiveSheet(SpdSheet.shtMain) |
| SCP0053_SCPBOM.cs | SetSpreadInit | 214 | ChangeSheet(0) |
| SCP0053_SCPBOM.cs | SetSpreadInit | 215 | InitSheet(0) |
| SCP0053_SCPBOM.cs | SetSpreadInit | 216 | SetSheetHeaderColumn(siMain, 1) |
| SCP0053_SCPBOM.cs | EditButton | 279 | GetSheetInfo |
| SCP0053_SCPBOM.cs | EditButton | 282 | GetCheckedListValue |
| SCP0053_SCPBOM.cs | FindData_Main | 366 | GetCheckedListValue |
| SCP0053_SCPBOM.cs | FindData_Main | 369 | ChangeSheet(SpdSheet.shtMain) |
| SCP0053_SCPBOM.cs | FindData_Main | 371 | GetCheckedListValue |
| SCP0053_SCPBOM.cs | OnShown | 669 | BaseForm.OnShown (NowGroupID, USER_ID) |

## 3. 이벤트
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0053_SCPBOM.Designer.cs | InitializeComponent | 272 | btnItemId.Click += btnItemId_Click |
| SCP0053_SCPBOM.Designer.cs | InitializeComponent | 558 | spdMain.EditModeOff += SpdMain_EditModeOff |
| SCP0053_SCPBOM.Designer.cs | InitializeComponent | 559 | spdMain.EditChange += SpdMain_EditChange |
| SCP0053_SCPBOM.Designer.cs | InitializeComponent | 560 | spdMain.TextChanged += spdMain_TextChanged |
| SCP0053_SCPBOM.cs | InitEvent | 224 | cboDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |
| SCP0053_SCPBOM.cs | InitEvent | 225 | clbPlantSite.SelectedIndexChanged += ClbPlantSite_SelectedIndexChanged |
| SCP0053_SCPBOM.cs | InitEvent | 227 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| SCP0053_SCPBOM.cs | InitEvent | 228 | spdMain.TopChange += SpdMain_TopChange |
| SCP0053_SCPBOM.cs | InitEvent | 229 | spdMain.CellClick += SpdMain_CellClick |
| SCP0053_SCPBOM.cs | InitEvent | 232 | dsdmMain.Changed += SpdMain_Changed |
| SCP0053_SCPBOM.cs | InitEvent | 234 | spdMain.ClipboardPasted += SpdMain_ClipboardPasted |
| SCP0053_SCPBOM.cs | InitEvent | 236 | spdMain.ActiveSheetChanged += SpdMain_ActiveSheetChanged |
| SCP0053_SCPBOM.cs | ClbPlantSite_SelectedIndexChanged | 570 | GetCheckedListValue |
| SCP0053_SCPBOM.cs | ClbPlantSite_SelectedIndexChanged | 574 | GetCheckedListValue |
| SCP0053_SCPBOM.cs | btnItemId_Click | 595 | txtModelID.Text = sItemId |
| SCP0053_SCPBOM.cs | SpdMain_ActiveSheetChanged | 641 | ChangeSheet(SpdSheet.shtMain) |
| SCP0053_SCPBOM.cs | SpdMain_ActiveSheetChanged | 642 | ChangeActiveSheet(SpdSheet.shtMain) |

## 4. Designer 속성
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0053_SCPBOM.Designer.cs | InitializeComponent | 107 | usrConditionPanel1 Dock Top |
| SCP0053_SCPBOM.Designer.cs | InitializeComponent | 112 | usrConditionPanel1 HidePanel |
| SCP0053_SCPBOM.Designer.cs | InitializeComponent | 165 | ucbAltBOM Text "Alter BOM" |
| SCP0053_SCPBOM.Designer.cs | InitializeComponent | 413 | layoutControlItem2 Text "Plant Site" |
| SCP0053_SCPBOM.Designer.cs | InitializeComponent | 427 | layoutControlItem1 Text "Division*" |
| SCP0053_SCPBOM.Designer.cs | InitializeComponent | 449 | layoutControlItem3 Text "Model" |
| SCP0053_SCPBOM.Designer.cs | InitializeComponent | 476 | layoutControlItem5 Text "Parent Item" |
| SCP0053_SCPBOM.Designer.cs | InitializeComponent | 491 | layoutControlItem6 Text "Child Item" |
| SCP0053_SCPBOM.Designer.cs | InitializeComponent | 551 | spdMain Dock Fill |
| SCP0053_SCPBOM.Designer.cs | InitializeComponent | 576~579 | ColumnHeader 스타일 4건 |
| SCP0053_SCPBOM.Designer.cs | InitializeComponent | 626 | 폼 Text "Tac Time" |

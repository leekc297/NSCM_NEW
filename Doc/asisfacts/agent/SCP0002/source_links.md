# SCP0002 소스 링크

기준 폴더: `06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0002_LineMaster\`

## 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0002_LineMaster.cs:54](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L54) | 필드 dtYesOrNo | 54 | `biz:CommonData.YesOrNo` (Data.Common → Data.CallBizData) |
| [SCP0002_LineMaster.cs:146](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L146) | InitControls | 146 | `biz:CommonData.YesOrNo` (UsrComboBox.DataBind) |
| [SCP0002_LineMaster.cs:166](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L166) | RefreshOperationByBuilding | 166 | `biz:CommonData.CommonDataList` [code=LocationGroupByCapa] |
| [SCP0002_LineMaster.cs:468](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L468) | FindData_Plant | 468 | `SCP.SCP0002_GET_LINE_MASTER` |
| [SCP0002_LineMaster.cs:544](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L544) | Find_Packer | 544 | `SCP.SCP0002_GET_LINE_MASTER_OSP` |
| [SCP0002_LineMaster.cs:674](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L674) | Save_Data | 674 | `SCP.SCP0002_SAVE_LINE_MASTER_OSP` |

## 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0002_LineMaster.cs:114](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L114) | .ctor | 114 | this.Load += Form_Load |
| [SCP0002_LineMaster.cs:295](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L295) | InitEvent | 295 | cboDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |
| [SCP0002_LineMaster.cs:296](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L296) | InitEvent | 296 | clbPlantSite.SelectedIndexChanged += ClbPlantSite_SelectedIndexChanged |
| [SCP0002_LineMaster.cs:297](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L297) | InitEvent | 297 | clbBuilding.SelectedIndexChanged += ClbBuilding_SelectedIndexChanged |
| [SCP0002_LineMaster.cs:298](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L298) | InitEvent | 298 | clbOperation.SelectedIndexChanged += ClbOperation_SelectedIndexChanged |
| [SCP0002_LineMaster.cs:300](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L300) | InitEvent | 300 | spdMain.ActiveSheetChanged += SpdMain_ActiveSheetChanged |
| [SCP0002_LineMaster.cs:301](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L301) | InitEvent | 301 | spdMain.ComboSelChange += SpdMain_ComboSelChange |
| [SCP0002_LineMaster.cs:302](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L302) | InitEvent | 302 | spdMain.ClipboardPasted += SpdMain_ClipboardPasted |

## 조회 조건 연쇄 (GetCheckedListValue, CODE 읽기)

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0002_LineMaster.cs:173](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L173) | RefreshPlantSiteByDivision | 173 | CString.GetCheckedListValue |
| [SCP0002_LineMaster.cs:181](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L181) | RefreshBuildingByPlantSite | 181 | CString.GetCheckedListValue |
| [SCP0002_LineMaster.cs:189](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L189) | RefreshLine | 189~192 | CString.GetCheckedListValue 4회 |
| [SCP0002_LineMaster.cs:210](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L210) | RefreshtLineByPlantPacker | 210~211 | CString.GetCheckedListValue 2회 |

## Grid 구성

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0002_LineMaster.cs:255](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L255) | CreateSpread | 255~256 | AddSheet(spdMain, SpdSheet.shtMain, 1, 1, 30), GetSheetInfo |
| [SCP0002_LineMaster.cs:258](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L258) | CreateSpread | 258~261 | AddSheet(spdMain, SpdSheet.shtPacker, 1, 1, 30), GetSheetInfo, ChangeSheet |
| [SCP0002_LineMaster.cs:271](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L271) | InitSpread | 271~272 | ChangeSheet(0), ChangeActiveSheet(SpdSheet.shtMain) |
| [SCP0002_LineMaster.cs:279](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L279) | SetSpreadInit | 279~285 | sheetName.Equals("Plant") 분기 ChangeSheet/InitSheet 0 또는 1 |
| [SCP0002_LineMaster.cs:287](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L287) | SetSpreadInit | 287 | SetSheetHeaderColumn(siMain, 1) |
| [SCP0002_LineMaster.cs:312](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L312) | SpdMain_ActiveSheetChanged | 312~313 | Plant 시트 ChangeSheet, ChangeActiveSheet |
| [SCP0002_LineMaster.cs:322](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L322) | SpdMain_ActiveSheetChanged | 322~323 | Packer 시트 ChangeSheet, ChangeActiveSheet |
| [SCP0002_LineMaster.cs:376](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L376) | EditButton | 376 | GetSheetInfo, 조건 spdMain != null 이고 ActiveSheetIndex != 0 |
| [SCP0002_LineMaster.cs:449](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L449) | FindData_Plant | 449 | ChangeSheet(SpdSheet.shtMain) |
| [SCP0002_LineMaster.cs:523](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L523) | Find_Packer | 523 | ChangeSheet(SpdSheet.shtPacker) |
| [SCP0002_LineMaster.cs:607](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L607) | Insert_Row | 607 | SCM_SITE_ID SetCellTypeCombo(dtPlantRowIns), Packer 시트 |
| [SCP0002_LineMaster.Designer.cs:447](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.Designer.cs#L447) | InitializeComponent | 447~450 | ColumnHeaderDefaultEnhanced 정렬 General, NoteIndicatorColor Red |

## 데이터 컬럼 읽기

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0002_LineMaster.cs:245](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L245) | SetChangedControl_Osp | 245~246 | drRow, dr 의 CODE, NAME |
| [SCP0002_LineMaster.cs:598](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L598) | Insert_Row | 598~599 | drRow 의 CODE, NAME, dr 의 CODE |

## Designer 배치

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0002_LineMaster.Designer.cs:96](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.Designer.cs#L96) | InitializeComponent | 96~101 | usrConditionPanel1 Dock Top, 1093x65, HidePanel |
| [SCP0002_LineMaster.Designer.cs:350](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.Designer.cs#L350) | InitializeComponent | 350~417 | 조회 조건 LayoutControlItem 6개 Control, Text |
| [SCP0002_LineMaster.Designer.cs:425](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.Designer.cs#L425) | InitializeComponent | 425~430 | spdMain Dock Fill, 1093x509 |
| [SCP0002_LineMaster.Designer.cs:487](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.Designer.cs#L487) | InitializeComponent | 487 | Form Text "SCP0002_LineMaster" |

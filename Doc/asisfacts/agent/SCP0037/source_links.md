# SCP0037 소스 링크

기준 폴더: `06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/`

## 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L50) | 필드 dtPlantSiteByDivisionForSpread | 50 | biz:CommonData.CommonDataList [code=PlantSiteByDivision] |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L55) | 필드 dtOperationLT | 55 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L56) | 필드 dtYesOrNo | 56 | biz:CommonData.YesOrNo |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L178) | InitControls | 178 | biz:CommonData.YesOrNo (UsrComboBox.DataBind, cboValid 추정) |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L338) | FindData | 338 | SCP.SCP0037_GET_OPERATION_LT |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L476) | SaveData | 476 | SCP.SCP0037_SAVE_OPERATION_LT |

- 178줄 DataBind 대상 컨트롤은 Fact Pack 에 없음. cboValid 는 UsrComboBox 1개뿐이라 추정으로 적음. 확인 필요.

## 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L103) | .ctor | 103 | this.Load += Form_Load |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L252) | InitEvent | 252 | cboDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L253) | InitEvent | 253 | cboLTOperation.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L254) | InitEvent | 254 | spdMain.CellClick += SpdMain_CellClick |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L255) | InitEvent | 255 | spdMain.ComboSelChange += SpdMain_ComboSelChange |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L256) | InitEvent | 256 | spdMain.ClipboardPasted += SpdMain_ClipboardPasted |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L257) | InitEvent | 257 | spdMain.KeyPress += SpdMain_KeyPress |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L259) | InitEvent | 259 | this.btnItemId.Click += btnItemId_Click |

## Grid 구성, 컬럼 표시

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L230) | CreateSpread | 230 | AddSheet "Operation LT" |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L231) | CreateSpread | 231 | GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L232) | CreateSpread | 232 | ChangeSheet |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L239) | InitSpread | 239 | InitSheet(siMain.SheetName) |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L241) | InitSpread | 241 | SetSheetHeaderColumn(siMain, 1) |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L246) | InitSpread | 246 | INV_FLAG Visible = false |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L277) | EditButton | 277 | GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex) |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L357) | FindData | 357 | LT Operation = "PRE_INSP" 이면 INV_FLAG Visible = true |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L856) | ClbDivision_SelectedIndexChanged | 856 | "PRE_INSP" 이면 INV_FLAG Visible = true |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L860) | ClbDivision_SelectedIndexChanged | 860 | 그 외 INV_FLAG Visible = false |
| [SCP0037_OperationLT.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.Designer.cs#L426) | InitializeComponent | 426~429 | 헤더 정렬 General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced" |

## 셀 콤보 설정 (SetCellTypeCombo)

| 파일 | 메서드 | 줄 | 조건 | 데이터 |
|---|---|---:|---|---|
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L586) | SpdMain_CellClick | 586 | SCM_SITE_ID, pLTOperation "SLITTING" 또는 "PRE_INSP" | dtPlantSiteByDivisionForIns |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L605) | SpdMain_CellClick | 605 | SCM_SITE_ID, "OSP_LT" | dtPlantSiteByDivisionForIns |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L623) | SpdMain_CellClick | 623 | SCM_SITE_ID, "CTP_LT" | dtPlantSiteByDivisionForIns |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L644) | SpdMain_CellClick | 644 | SCM_SITE_ID, 그 외 | dtPlantSiteByDivisionForIns |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L653) | SpdMain_CellClick | 653 | DIVISION_ID 셀 | dtMyDivisionIns |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L785) | SpdMain_ClipboardPasted | 785 | DIVISION_ID 붙여넣기, 값 빈값 | dtEmpty |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L893) | setScmSiteId | 893 | "SLITTING" 또는 "PRE_INSP" | dtPlantSiteByDivisionForIns |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L913) | setScmSiteId | 913 | "OSP_LT" | dtPlantSiteByDivisionForIns |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L931) | setScmSiteId | 931 | 그 외 | dtPlantSiteByDivisionForIns |

## 조회 조건 값 읽기 (GetCheckedListValue)

| 파일 | 메서드 | 줄 |
|---|---|---|
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L186) | SetChangedControl | 186, 187 |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L323) | FindData | 323, 324, 327, 355 |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L394) | InsertRow | 394, 395 |

## 기타

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L130) | DefineProperty | 130~159 | CODE, NAME, OSP_YN, OPERATION_GROUP, DIVISION_ID 읽기 |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L304) | SaveButton | 304 | SaveData 호출 |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L843) | btnItemId_Click | 843 | txtItemId.Text = itemId |

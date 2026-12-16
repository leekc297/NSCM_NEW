# SCP0133 소스 링크

경로 기준: AS-IS 소스 루트 아래 06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/

## 1. 엔드포인트 호출 지점
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0133_WarehouseCapacity.cs:52](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L52) | 필드 dtValidYn | 52 | biz:CommonData.YesOrNo, 진입점 미연결 |
| [SCP0133_WarehouseCapacity.cs:184](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L184) | InitControls | 184 | UsrComboBox.DataBind → biz:CommonData.YesOrNo |
| [SCP0133_WarehouseCapacity.cs:250](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L250) | GetSearchInfo | 250 | SCP.SCP0133_GET_SEARCH_INFO |
| [SCP0133_WarehouseCapacity.cs:644](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L644) | FindData_Main | 644 | SCP.SCP0133_GET_WAREHOUSE_CAPACITY, SCP.SCP0133_GET_WAREHOUSE_ITEM_MAPPING |
| [SCP0133_WarehouseCapacity.cs:878](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L878) | SaveData_WhCapa | 878 | SCP.SCP0133_SAVE_WAREHOUSE_CAPACITY |
| [SCP0133_WarehouseCapacity.cs:1071](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L1071) | SaveData_ItemMapping | 1071 | SCP.SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING |

## 2. 이벤트 배선
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0133_WarehouseCapacity.cs:153](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L153) | .ctor | 153 | this.Load += Form_Load |
| [SCP0133_WarehouseCapacity.cs:480](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L480) | InitEvent | 480 | cboDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |
| [SCP0133_WarehouseCapacity.cs:481](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L481) | InitEvent | 481 | clbPlanGroup.SelectedIndexChanged += CboPlanGroup_SelectedIndexChanged |
| [SCP0133_WarehouseCapacity.cs:483](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L483) | InitEvent | 483 | spdMain.TopChange += SpdMain_TopChange |
| [SCP0133_WarehouseCapacity.cs:484](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L484) | InitEvent | 484 | spdMain.CellClick += spdMain_CellClick |
| [SCP0133_WarehouseCapacity.cs:485](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L485) | InitEvent | 485 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [SCP0133_WarehouseCapacity.cs:486](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L486) | InitEvent | 486 | spdMain.ClipboardPasted += SpdMain_ClipboardPasted |
| [SCP0133_WarehouseCapacity.cs:487](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L487) | InitEvent | 487 | spdMain.ActiveSheetChanged += SpdMain_ActiveSheetChanged |
| [SCP0133_WarehouseCapacity.cs:488](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L488) | InitEvent | 488 | spdMain.ActiveSheetChanging += spdSub_ActiveSheetChanging |
| [SCP0133_WarehouseCapacity.cs:489](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L489) | InitEvent | 489 | spdMain.ComboSelChange += SpdMain_ComboSelChange |
| [SCP0133_WarehouseCapacity.cs:490](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L490) | InitEvent | 490 | btnItemId.Click += btnItemId_Click |
| [SCP0133_WarehouseCapacity.cs:493](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L493) | InitEvent | 493 | spdMain.EditChange += SpdMain_EditChange |
| [SCP0133_WarehouseCapacity.cs:494](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L494) | InitEvent | 494 | spdMain.EditModeOff += SpdMain_EditModeOff |
| [SCP0133_WarehouseCapacity.cs:497](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L497) | InitEvent | 497 | dsdmMain.Changed += SpdMain_Changed |
| [SCP0133_WarehouseCapacity.cs:500](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L500) | InitEvent | 500 | dsdmExcept.Changed += SpdMain_Changed |

## 3. 컨트롤 초기화, 데이터 읽기
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0133_WarehouseCapacity.cs:208](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L208) | InitControls | 208, 209, 213, 214 | row["CODE"], row["NAME"] 읽음 |
| [SCP0133_WarehouseCapacity.cs:228](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L228) | InitControls | 228 | btnItemId.Visible = false |
| [SCP0133_WarehouseCapacity.cs:309](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L309) | CopyPlantSite | 309, 310 | row.Field("CODE"), row.Field("NAME") |
| [SCP0133_WarehouseCapacity.cs:325](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L325) | RefreshPlanGroupByDivision | 325 | GetCheckedListValue(CODE) |
| [SCP0133_WarehouseCapacity.cs:338](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L338) | RefreshSiteByPlanGroup | 338 | GetCheckedListValue(CODE) |
| [SCP0133_WarehouseCapacity.cs:355](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L355) | RefreshSiteByDivision | 355 | GetCheckedListValue(CODE) |
| [SCP0133_WarehouseCapacity.cs:378](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L378) | RefreshStageByDivision | 378 | GetCheckedListValue(CODE) |
| [SCP0133_WarehouseCapacity.cs:387](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L387) | RefreshWarehouse | 387, 393 | GetCheckedListValue(CODE) |
| [SCP0133_WarehouseCapacity.cs:1294](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L1294) | SpdMain_ClipboardPasted | 1294 | dtPlanGroup NAME → CODE 읽음 |
| [SCP0133_WarehouseCapacity.cs:1309](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L1309) | SpdMain_ClipboardPasted | 1309, 1310 | dtWarehouseTemp.Rows[0] SCM_SITE_ID, STAGE |
| [SCP0133_WarehouseCapacity.cs:1361](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L1361) | btnItemId_Click | 1361 | txtItemId.Text = itemId |
| [SCP0133_WarehouseCapacity.cs:1381](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L1381) | SpdMain_ComboSelChange | 1381, 1382 | dtWarehouseTemp.Rows[0] SCM_SITE_ID, STAGE |
| [SCP0133_WarehouseCapacity.cs:1421](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L1421) | SpdMain_ActiveSheetChanged | 1421 | btnItemId.Visible = false |
| [SCP0133_WarehouseCapacity.cs:1437](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L1437) | SpdMain_ActiveSheetChanged | 1437 | btnItemId.Visible = true |

## 4. Grid 구성
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0133_WarehouseCapacity.cs:412](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L412) | CreateSpread | 412, 413 | AddSheet Warehouse Capacity, Warehouse Item Mapping |
| [SCP0133_WarehouseCapacity.cs:415](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L415) | CreateSpread | 415, 418, 421 | GetSheetInfo 2회, ChangeSheet |
| [SCP0133_WarehouseCapacity.cs:432](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L432) | InitSpread | 432, 441 | 시트명 분기 InitSheet |
| [SCP0133_WarehouseCapacity.cs:451](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L451) | InitSpread | 451 | SetSheetHeaderColumnSCP(spreadInfo, 1, false, "") |
| [SCP0133_WarehouseCapacity.cs:461](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L461) | InitSpread | 461, 462 | ChangeSheet(0), ChangeActiveSheet(Warehouse Capacity) |
| [SCP0133_WarehouseCapacity.cs:471](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L471) | SetSpreadInit | 471, 472, 475 | ChangeSheet(0), InitSheet(0), SetSheetHeaderColumnSCP(siObj, 1, false, "") |
| [SCP0133_WarehouseCapacity.cs:515](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L515) | SetVisibleSheetColumns | 515 | GetCheckedListValue(CODE) → division |
| [SCP0133_WarehouseCapacity.cs:522](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L522) | SetVisibleSheetColumns | 522 | STOR_LOC_NAME 폭 80 표시(81_UC 포함) |
| [SCP0133_WarehouseCapacity.cs:526](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L526) | SetVisibleSheetColumns | 526 | STOR_LOC_NAME 폭 0 숨김(그 외) |
| [SCP0133_WarehouseCapacity.cs:560](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L560) | EditButton | 560 | GetSheetInfo(spdMain.Name, ActiveSheetIndex) |
| [SCP0133_WarehouseCapacity.cs:603](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L603) | FindData_Main | 603, 610 | 활성 시트별 ChangeSheet |
| [SCP0133_WarehouseCapacity.cs:619](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L619) | FindData_Main | 619 | GetCheckedListValue(CODE) |

## 5. Designer
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0133_WarehouseCapacity.Designer.cs:33](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.Designer.cs#L33) | 필드 선언 | 33~61 | 컨트롤 29개 |
| [SCP0133_WarehouseCapacity.Designer.cs:102](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.Designer.cs#L102) | InitializeComponent | 102~105 | 컬럼 헤더 스타일 |
| [SCP0133_WarehouseCapacity.Designer.cs:131](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.Designer.cs#L131) | InitializeComponent | 131, 136 | spdMain Dock Fill, 1415x574 |
| [SCP0133_WarehouseCapacity.Designer.cs:410](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.Designer.cs#L410) | InitializeComponent | 410 | lblCombo1 "Division*" |
| [SCP0133_WarehouseCapacity.Designer.cs:561](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.Designer.cs#L561) | InitializeComponent | 561~566 | pnlCondition Dock Top, 1415x75, HidePanel |
| [SCP0133_WarehouseCapacity.Designer.cs:720](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.Designer.cs#L720) | InitializeComponent | 720 | this.Text "Integration PSI" |

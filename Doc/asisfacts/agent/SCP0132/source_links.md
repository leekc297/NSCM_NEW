# SCP0132 소스 링크

| 약칭 | 경로 |
|---|---|
| cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.cs |
| designer | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs |

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| cs | <field:dtValidYn> | 50 | biz:CommonData.YesOrNo |
| cs | InitControls | 171 | biz:CommonData.YesOrNo, cboValid DataBind |
| cs | GetSearchInfo | 217 | SCP.SCP0132_GET_SEARCH_INFO |
| cs | FindData_Main | 464 | SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY |
| cs | SaveData | 814 | SCP.SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| cs | .ctor | 141 | this.Load += Form_Load |
| cs | InitEvent | 350 | spdMain.TopChange += SpdMain_TopChange |
| cs | InitEvent | 351 | spdMain.CellClick += spdMain_CellClick |
| cs | InitEvent | 352 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| cs | InitEvent | 353 | spdMain.ClipboardPasted += SpdMain_ClipboardPasted |
| cs | InitEvent | 354 | spdMain.EditChange += SpdMain_EditChange |
| cs | InitEvent | 355 | spdMain.KeyDown += SpdMain_KeyDown |
| cs | InitEvent | 356 | btnItemId.Click += btnItemId_Click |
| cs | InitEvent | 358 | cboDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |

## 3. 조회조건 값 수집

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| cs | RefreshPlanGroupByDivision | 267 | GetCheckedListValue |
| cs | RefreshSiteByDivision | 274 | GetCheckedListValue |
| cs | RefreshStageByDivision | 294 | GetCheckedListValue |
| cs | RefreshStageByModelGroup | 302 | GetCheckedListValue |
| cs | RefreshItemByDivision | 310 | GetCheckedListValue |
| cs | FindData_Main | 440 | GetCheckedListValue |
| cs | FindData_Main | 441 | GetCheckedListValue |
| cs | FindData_Main | 442 | GetCheckedListValue |
| cs | btnItemId_Click | 1048 | txtItemId.Text = itemId |
| cs | SpdMain_ClipboardPasted | 1112 | dtPlanGroup NAME → CODE 변환 |

## 4. Grid 구성

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| cs | CreateSpread | 317 | AddSheet "Constraint Of Shipment Qty" |
| cs | CreateSpread | 318 | GetSheetInfo |
| cs | CreateSpread | 319 | ChangeSheet |
| cs | InitSpread | 330 | InitSheet SpdSheet.shtMain |
| cs | InitSpread | 344 | SetSheetHeaderColumnSCP |
| cs | EditButton | 404 | GetSheetInfo, if(spdMain != null) |
| cs | SaveButton | 415 | SaveData 호출 |
| cs | FindData_Main | 438 | ChangeSheet SpdSheet.shtMain |
| designer | InitializeComponent | 604 | HorizontalAlignment General |
| designer | InitializeComponent | 605 | NoteIndicatorColor Red |
| designer | InitializeComponent | 606 | Parent "ColumnHeaderDefaultEnhanced" |
| designer | InitializeComponent | 607 | VerticalAlignment General |

## 5. 컨트롤 선언과 라벨

| 파일 | 대상 | 줄 | 내용 |
|---|---|---:|---|
| designer | pnlCondition | 115, 118, 120 | Dock Top, Size 1377x75, HidePanel |
| designer | lblCombo1 | 426, 434 | cboDivision, "Division*" |
| designer | lblItemId | 454, 462 | txtItemId, "Model" |
| designer | lblItemIdButton | 469, 477 | btnItemId, "layoutControlItem1" |
| designer | lblPeriod | 522, 530 | dCalendar, "Period*" |
| designer | lblModelGroup | 537, 545 | clbModelGroup, "Model Group" |
| designer | lblValid | 550, 559 | cboValid, "Valid" |
| designer | lblStage | 566, 574 | clbStage, "Stage" |
| designer | spdMain | 582, 587 | Dock Fill, Size 1377x499 |
| designer | lblPlanGroup | 671, 679 | clbPlanGroup, "Plan Group" |
| designer | lblFromSite | 725, 733 | clbFromSite, "From Site" |
| designer | lblToSite | 779, 787 | clbToSite, "To Site" |
| designer | this | 801 | "SCP0132_ConstraintOfShipmentQty" |

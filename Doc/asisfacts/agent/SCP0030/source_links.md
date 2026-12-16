# SCP0030 소스 링크

기준 폴더: `06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L55) | 필드 dtIncoterms | 55 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L56) | 필드 dtTransMode | 56 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L57) | 필드 dtValidYN | 57 | biz:CommonData.YesOrNo |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L674) | FindData_Main | 674 | SCP.SCP0030_GET_BOD_ITEM |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L771) | FindData_Sub | 771 | SCP.SCP0030_GET_BOD_EXCLUDED_ITEM |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L836) | GetSearchInfo | 836 | SCP.SCP0130_GET_SEARCH_INFO |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L987) | SaveData_Main | 987 | SCP.SCP0030_SAVE_BOD_ITEM |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L1168) | SaveData_Sub | 1168 | SCP.SCP0030_SAVE_BOD_EXCLUDED_ITEM |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L159) | .ctor | 159 | this.Load += Form_Load |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L178) | InitEvent | 178 | clbDivision.SelectedIndexChanged += cboDivision_SelectedIndexChanged |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L180) | InitEvent | 180 | spdMain.TopChange += SpdMain_TopChange |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L181) | InitEvent | 181 | spdMain.CellClick += SpdMain_CellClick |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L182) | InitEvent | 182 | btnItemId.Click += btnItemId_Click |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L185) | InitEvent | 185 | dsdm.Changed += spdMain_Change |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L188) | InitEvent | 188 | this.spdMain.ActiveSheetChanged += SpdMain_ActiveSheetChanged |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L189) | InitEvent | 189 | this.spdMain.ActiveSheetChanging += spdSub_ActiveSheetChanging |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L192) | InitEvent | 192 | dsdmExcept.Changed += spdMain_Change |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L193) | InitEvent | 193 | this.spdMain.SheetTabClick += spdMain_SheetTabClick |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L195) | InitEvent | 195 | this.spdMain.CellDoubleClick += SpdMain_CellDoubleClick |

## 3. Grid, 메타 처리

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L246) | getDivision | 246 | GetCheckedListValue |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L340) | CreateSpread | 340 | AddSheet BOD ITEM (1, 1, 35) |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L341) | CreateSpread | 341 | AddSheet Excluded Item (2, 1, 60) |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L343) | CreateSpread | 343 | GetSheetInfo BOD ITEM |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L344) | CreateSpread | 344 | ChangeSheet BOD ITEM |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L347) | CreateSpread | 347 | GetSheetInfo Excluded Item |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L348) | CreateSpread | 348 | ChangeSheet Excluded Item |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L352) | CreateSpread | 352 | ChangeSheet (식) |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L379) | InitSpread | 379 | InitSheet, 조건 SheetName == "BOD ITEM" |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L384) | InitSpread | 384 | SetSheetHeaderColumn(siMain, 1) |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L398) | InitSpread | 398 | InitSheet, 조건 SheetName == "Excluded Item" |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L399) | InitSpread | 399 | SetSheetHeaderColumn(spreadInfo, 2) |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L582) | Insert_Row | 582 | GetCheckedListValue |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L606) | EditButton | 606 | GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex) |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L645) | FindData_Main | 645~649, 652 | GetCheckedListValue 6건 |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L1656) | btnItemId_Click | 1656 | txtItemId.Text = sItemId |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L1820) | SpdMain_CellDoubleClick | 1820 | dtItem.Rows[0]["OPERATION_GROUP"] |
| [SCP0030_BOD_ITEM.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.Designer.cs#L633) | InitializeComponent | 633~636 | 컬럼 헤더 정렬, NoteIndicatorColor, Parent |

## 4. 화면 배치 (Designer.cs)

| 파일 | 줄 | 내용 |
|---|---:|---|
| [SCP0030_BOD_ITEM.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.Designer.cs#L110) | 110, 113 | usrConditionPanel1 Dock Top, 1168x69 |
| [SCP0030_BOD_ITEM.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.Designer.cs#L115) | 115 | usrConditionPanel1 UsrPanelType HidePanel |
| [SCP0030_BOD_ITEM.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.Designer.cs#L467) | 467~603 | 조회 조건 LayoutControlItem 라벨 |
| [SCP0030_BOD_ITEM.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.Designer.cs#L611) | 611, 616 | spdMain Dock Fill, 1168x523 |
| [SCP0030_BOD_ITEM.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.Designer.cs#L706) | 706~714 | lCI_Plan_group → clbPlanGroup, "Plan Group" |

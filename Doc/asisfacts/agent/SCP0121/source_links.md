# SCP0121 소스 링크

경로 앞부분 `06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/` 는 아래 표에서 생략함.

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0121_OwnerPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.cs#L226) | GetSpdTitle | 226 | DM.DMF0000_GET_COMMON_SPREAD_TITLE 호출 |
| [SCP0121_OwnerPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.cs#L283) | GetOwnerData | 283 | SCP.SCP0121_GET_OWNER_DATA_POPUP 호출 |
| [SCP0121_PlanGroupInfoPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupInfoPopup.cs#L225) | FindData | 225 | SCP.SCP0121_GET_PLAN_GROUP_POPUP 호출 |
| [SCP0121_PlanGroupInfoPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupInfoPopup.cs#L314) | SaveData | 314 | SCP.SCP0121_SAVE_PLAN_GROUP_POPUP 호출 |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L169) | GetSearchInfo | 169 | SCP.SCP0121_GET_SEARCH_INFO 호출 |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L421) | FindData_PlanGroup | 421 | SCP.SCP0121_GET_PLAN_GROUP_LINE 호출 |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L791) | Save_Data | 791 | SCP.SCP0121_SAVE_PLAN_GROUP_LINE 호출 |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0121_OwnerPopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.Designer.cs#L158) | InitializeComponent | 158 | usrButtonList1 += usrButtonList1_UsrButtonList_Click_Detected |
| [SCP0121_OwnerPopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.Designer.cs#L210) | InitializeComponent | 210 | btnButtonList += btnButtonList_UsrButtonList_Click_Detected |
| [SCP0121_OwnerPopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.Designer.cs#L310) | InitializeComponent | 310 | spdBase.CellDoubleClick += spdBase_CellDoubleClick |
| [SCP0121_OwnerPopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.Designer.cs#L329) | InitializeComponent | 329 | spdUser.RowDragMove += spdUser_RowDragMove |
| [SCP0121_OwnerPopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.Designer.cs#L331) | InitializeComponent | 331 | spdUser.CellDoubleClick += spdUser_CellDoubleClick |
| [SCP0121_OwnerPopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.Designer.cs#L332) | InitializeComponent | 332 | spdUser.ButtonClicked += spdUser_ButtonClicked |
| [SCP0121_OwnerPopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.Designer.cs#L365) | InitializeComponent | 365 | btnRight.Click += btnRight_Click |
| [SCP0121_OwnerPopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.Designer.cs#L375) | InitializeComponent | 375 | btnLeft.Click += btnLeft_Click |
| [SCP0121_OwnerPopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.Designer.cs#L389) | InitializeComponent | 389 | Load += Form_Load |
| [SCP0121_OwnerPopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.Designer.cs#L390) | InitializeComponent | 390 | SizeChanged += TitleSetForm_SizeChanged |
| [SCP0121_PlanGroupInfoPopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupInfoPopup.Designer.cs#L179) | InitializeComponent | 179 | btnButtonList += btnButtonList_UsrButtonList_Click_Detected |
| [SCP0121_PlanGroupInfoPopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupInfoPopup.Designer.cs#L301) | InitializeComponent | 301 | FormClosing += SCP0121_PlanGroupInfoPopup_FormClosing |
| [SCP0121_PlanGroupInfoPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupInfoPopup.cs#L90) | .ctor | 90 | Load += Form_Load |
| [SCP0121_PlanGroupInfoPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupInfoPopup.cs#L164) | InitEvent | 164 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L104) | .ctor | 104 | Load += Form_Load |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L313) | InitEvent | 313 | cboDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L314) | InitEvent | 314 | clbOperation.SelectedIndexChanged += ClbOperation_SelectedIndexChanged |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L315) | InitEvent | 315 | clbPlant.SelectedIndexChanged += ClbPlantSite_SelectedIndexChanged |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L316) | InitEvent | 316 | clbBuilding.SelectedIndexChanged += ClbBuilding_SelectedIndexChanged |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L317) | InitEvent | 317 | clbPlanGroup.SelectedIndexChanged += ClbPlanGroup_SelectedIndexChanged |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L318) | InitEvent | 318 | btnPlanGroupReg.Click += BtnPlanGroupReg_Click |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L320) | InitEvent | 320 | spdMain.CellClick += spdMain_CellClick |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L321) | InitEvent | 321 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L324) | InitEvent | 324 | spdMain.ClipboardPasted += SpdMain_ClipboardPasted |

## 3. Grid 생성, 메타 소비

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0121_OwnerPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.cs#L152) | CreateSpread | 152 | AddSheet Owner Base (spdBase) |
| [SCP0121_OwnerPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.cs#L155) | CreateSpread | 155 | AddSheet Owner User (spdUser) |
| [SCP0121_OwnerPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.cs#L169) | InitSpread | 169 | CreateSheetHeaderColumn(spreadInfo, 1, GetSpdTitle(SheetName)) |
| [SCP0121_OwnerPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.cs#L188) | InitControl | 188~189 | splMain.SplitterDistance 계산식 |
| [SCP0121_OwnerPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.cs#L256) | ResetWidth | 256 | splMain.SplitterDistance = this.Width / 2 - iWidth2 |
| [SCP0121_OwnerPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.cs#L420) | SetTitleSet | 420~425 | 선택 사용자 셀 Text 대입 6건 |
| [SCP0121_OwnerPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.cs#L521) | spdUser_ButtonClicked | 521 | sv.Columns["SUB_TOTAL_FLAG"] |
| [SCP0121_OwnerPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.cs#L542) | spdUser_RowDragMove | 542 | sv.Columns["USER_SELECTABLE_FLAG"] |
| [SCP0121_PlanGroupInfoPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupInfoPopup.cs#L86) | .ctor | 86 | lblDivision.Text = pDiVTxt |
| [SCP0121_PlanGroupInfoPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupInfoPopup.cs#L141) | CreateSpread | 141 | AddSheet PlanGroupInfoPopup (spdMain) |
| [SCP0121_PlanGroupInfoPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupInfoPopup.cs#L155) | InitSpread | 155 | SetSheetHeaderColumn(spdInfo, 1) |
| [SCP0121_PlanGroupInfoPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupInfoPopup.cs#L178) | EditButton | 178 | GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex) |
| [SCP0121_PlanGroupInfoPopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupInfoPopup.Designer.cs#L269) | InitializeComponent | 269~272 | 헤더 스타일 ColumnHeaderDefaultEnhanced |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L146) | InitControls | 146 | FoxUserInfoContext.Current NowGroupID 읽음 |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L184) | RefreshOperationByDivision | 184 | GetCheckedListValue |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L208) | RefreshPlantIdByDivision | 208 | GetCheckedListValue |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L217) | RefreshBuildingByPlantId | 217 | GetCheckedListValue |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L225) | RefreshLine | 225~228 | GetCheckedListValue 4건 |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L247) | RefreshPlanGroupByDivision | 247 | GetCheckedListValue |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L279) | CreateSpread | 279 | AddSheet Plan Group Master (spdMain) |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L292) | InitSpread | 292 | ChangeActiveSheet Plan Group Master |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L306) | SetSpreadInit | 306 | SetSheetHeaderColumnSCP(siObj, 1, false, "") |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L334) | SpdMain_ActiveSheetChanged | 334~335 | Plan Group Master 시트 전환 |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L373) | EditButton | 373 | GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L403) | FindData_PlanGroup | 403 | ChangeSheet Plan Group Master |
| [SCP0121_PlanGroupMaster.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.cs#L958) | SpdMain_ClipboardPasted | 958 | dtPlanGroup NAME 일치 행의 CODE 로 변환 |
| [SCP0121_PlanGroupMaster.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_PlanGroupMaster.Designer.cs#L566) | InitializeComponent | 566~569 | 헤더 스타일 ColumnHeaderDefaultEnhanced |

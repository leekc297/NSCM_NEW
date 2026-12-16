# SSP0046 소스 위치 표

## 파일 약칭

| 약칭 | 경로 |
|---|---|
| F1 | 06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs |
| F2 | 06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs |
| P1 | 06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs |
| P1D | 06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.Designer.cs |
| P2 | 06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.cs |
| P2D | 06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.Designer.cs |
| P3 | 06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.cs |
| P3D | 06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.Designer.cs |
| P4 | 06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs |
| P4D | 06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.Designer.cs |
| L1 | 06.UIL\GSCM.SSP.Plan.UIL\SSP0046_ShipmentRequest.cs (legacy) |
| L2 | 06.UIL\GSCM.SSP.Plan.UIL\SSP0046_ShipmentRequest.Designer.cs (legacy) |

## 1. 엔드포인트 호출 지점 (32건)

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| F1 | InitControls | 201 | biz:CommonData.CommonDataList [code=MyDivision] |
| F1 | InitControls | 232 | biz:CommonData.CommonDataList [code=Measure] |
| F1 | FindData | 597 | biz:CommonData.CommonDataList [code=Measure] |
| F1 | FindData | 624 | SSP.SSP0046_GET_SHIPMENT_REQUEST |
| F1 | SaveData | 913 | SSP.SSP0046_SAVE_SHIPMENT_REQUEST |
| F1 | InsertRow | 1018 | biz:CommonData.CommonDataList [code=FCST_TYPE] |
| F1 | InsertRow | 1021 | biz:CommonData.CommonDataList [code=Measure] |
| F1 | spdMain_ComboSelChange | 1211 | biz:CommonData.CommonDataList [code=MktFcstEditMeasure] |
| F1 | spdMain_Changed | 1771 | biz:CommonData.CommonDataList [code=DefaultBucketDay] |
| F1 | spdMain_Changed | 1833 | biz:CommonData.CommonDataList [code=DefaultBucketDay] |
| F1 | GetSpdTitle | 2276 | SSP.SSP0046_GET_SPREAD_TITLE |
| F1 | GetBucketType | 2293 | SSP.SSP0046_GET_BUCKET_TYPE_CODE |
| F1 | GetBizTypebyDivision | 2305 | SSP.SSP0046_GET_BIZ_TYPE_BY_DIVISION. 진입점 미연결 |
| F1 | GetSSPUserCheck | 2339 | SSP.SSP0002_GET_USER_INFO_LIST |
| P1 | FindData | 297 | SSP.SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP |
| P2 | InitControls | 223 | biz:CommonData.CommonDataList [code=MyDivision] |
| P2 | InitControls | 241 | biz:CommonData.CommonDataList [code=EndCustomerByDivision40] |
| P2 | FindData | 386 | SSP.SSP0046_GET_ITEM_BY_DIVISION_POPUPEx |
| P2 | GetSpdTitle | 481 | SSP.SSP0046_GET_COMMON_SPREAD_TITLE |
| P2 | GetDivision | 559 | SSP.SSP0046_GET_DIVISION. 진입점 미연결 |
| P2 | GetDivisionbyScmSite | 573 | SSP.SSP0046_GET_SITE_BY_DIVISION |
| P2 | GetTeambyDivision | 590 | SSP.SSP0046_GET_TEAM_BY_DIVISION. 진입점 미연결 |
| P2 | GetEndCustomerbyDivision | 604 | SSP.SSP0046_GET_CUSTOMER_BY_DIVISION. 진입점 미연결 |
| P3 | InitControls | 219 | biz:CommonData.CommonDataList [code=MyDivision] |
| P3 | FindData | 368 | SSP.SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX |
| P3 | GetSpdTitle | 452 | SSP.SSP0046_GET_COMMON_SPREAD_TITLE_EX |
| P3 | GetDivision | 534 | SSP.SSP0046_GET_DIVISION. 진입점 미연결 |
| P3 | GetTeambyDivision | 547 | SSP.SSP0046_GET_TEAM_BY_DIVISION. 진입점 미연결 |
| P3 | GetEndCustomerbyDivision | 561 | SSP.SSP0046_GET_CUSTOMER_BY_DIVISION. 진입점 미연결 |
| P3 | GetScmSitebyDivision | 576 | SSP.SSP0046__GET_SITE_BY_DIVISION. NOT_IN_FOXQUERY, 진입점 미연결 |
| P4 | GetTitleSet | 243 | SSP.SSP0046_GET_TITLESET_POPUP |
| P4 | SaveTitleSet | 509 | SSP.SSP0046_SET_TITLESET_POPUP |

## 2. 주석 처리 호출 (5건)

| 파일 | 줄 | 내용 |
|---|---:|---|
| P2 | 385 | DM_H.SCM0002_GET_ITEM_BY_DIVISION_POPUPEx 주석 처리됨 |
| P2 | 480 | DM_H.DM0000_GET_COMMON_SPREAD_TITLE 주석 처리됨 |
| P2 | 560 | DM.Get_Division 주석 처리됨 |
| P3 | 535 | DM.Get_Division 주석 처리됨 |
| P4 | 242 | SCM.SCM0002_GET_TITLESET_POPUP 주석 처리됨 |

## 3. 이벤트 배선 위치

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| F2 | InitializeComponent | 210 | btnMeasure.Click += btnMeasure_Click |
| F2 | InitializeComponent | 245 | cboDivision.SelectedIndexChanged += cboDivision_SelectedIndexChanged |
| F2 | InitializeComponent | 282 | chkSum.CheckedChanged += chkSum_CheckedChanged |
| F2 | InitializeComponent | 359 | btnColumn.Click += btnColumn_Click |
| F2 | InitializeComponent | 395 | btnProject.Click += btnProject_Click |
| F2 | InitializeComponent | 465 | btnItemId.Click += btnItemId_Click |
| F2 | InitializeComponent | 502 | cboBucketType.SelectedIndexChanged += cboBucketType_SelectedIndexChanged |
| F2 | InitializeComponent | 657 | clbCustomer.SelectedIndexChanged += clbCustomer_SelectedIndexChanged |
| F2 | InitializeComponent | 697 | clbTeam.SelectedIndexChanged += clbTeam_SelectedIndexChanged |
| F2 | InitializeComponent | 982 | spdMain.CellDoubleClick += spdMain_CellDoubleClick |
| F2 | InitializeComponent | 983 | spdMain.ComboSelChange += spdMain_ComboSelChange |
| F2 | InitializeComponent | 984 | spdMain.TopChange += spdMain_TopChange |
| F2 | InitializeComponent | 985 | spdMain.KeyUp += spdMain_KeyUp |
| F1 | .ctor | 166 | Load += Form_Load |
| F1 | InitEvent | 399 | dsdmPack.Changed += spdMain_Changed |
| F1 | InitEvent | 402 | dsdmCell.Changed += spdMain_Changed |
| P1D | InitializeComponent | 147 | btnButtonList.UsrButtonList_Click_Detected += btnButtonList_UsrButtonList_Click_Detected |
| P1D | InitializeComponent | 203 | spdMain.CellDoubleClick += spdMain_CellDoubleClick |
| P1 | .ctor | 168 | Load += Form_Load |
| P2D | InitializeComponent | 130 | txtItemID.KeyDown += txtItemID_KeyDown |
| P2D | InitializeComponent | 170 | clbDivision.SelectedIndexChanged += clbDivision_SelectedIndexChanged |
| P2D | InitializeComponent | 264 | btnButtonList.UsrButtonList_Click_Detected += btnButtonList_UsrButtonList_Click_Detected |
| P2D | InitializeComponent | 506 | spdMain.CellDoubleClick += spdMain_CellDoubleClick |
| P2 | .ctor | 151 | Load += Form_Load |
| P3D | InitializeComponent | 135 | txtProject.KeyDown += txtProject_KeyDown |
| P3D | InitializeComponent | 228 | btnButtonList.UsrButtonList_Click_Detected += btnButtonList_UsrButtonList_Click_Detected |
| P3D | InitializeComponent | 475 | spdMain.CellDoubleClick += spdMain_CellDoubleClick |
| P3 | .ctor | 162 | Load += Form_Load |
| P4D | InitializeComponent | 159 | usrButtonList1.UsrButtonList_Click_Detected += usrButtonList1_UsrButtonList_Click_Detected |
| P4D | InitializeComponent | 190 | spdBase.CellDoubleClick += spdBase_CellDoubleClick |
| P4D | InitializeComponent | 208 | spdUser.RowDragMove += spdUser_RowDragMove |
| P4D | InitializeComponent | 209 | spdUser.RowDragMoveCompleted += spdUser_RowDragMoveCompleted |
| P4D | InitializeComponent | 210 | spdUser.CellDoubleClick += spdUser_CellDoubleClick |
| P4D | InitializeComponent | 211 | spdUser.ButtonClicked += spdUser_ButtonClicked |
| P4D | InitializeComponent | 244 | btnRight.Click += btnRight_Click |
| P4D | InitializeComponent | 254 | btnLeft.Click += btnLeft_Click |
| P4D | InitializeComponent | 267 | Load += TitleSetForm_Load |
| P4D | InitializeComponent | 268 | SizeChanged += TitleSetForm_SizeChanged |

## 4. Grid 정의 위치

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| F1 | CreateSpread | 263~265 | Pack Biz AddSheet, GetSheetInfo, ChangeSheet |
| F1 | CreateSpread | 268~270 | Cell Biz AddSheet, GetSheetInfo, ChangeSheet |
| F1 | CreateSpread | 273 | ChangeSheet Pack Biz |
| F1 | InitSpread | 279, 283, 303 | GetSpdTitle 호출 |
| F1 | InitSpread | 280, 284, 304 | CreateSheetHeaderColumn 호출 |
| F1 | InitSpread | 284~285 | SetSpreadHeaderSpan, SetSpreadColumn 호출 |
| F1 | InitSpreadFooterSum | 293 | ColumnFooter Visible=true |
| F1 | SetSpreadHeaderSpan | 335~389 | 머리글 병합, "SUM" 머리글, B_ 열 숨김(343), 토일 글자색(354) |
| F1 | EditButton | 461 | GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex) |
| F1 | FindData | 669 | SetSpreadColumn 호출 |
| F1 | Set_SumValues | 751 | MEASURE 열 읽음 |
| F1 | SaveData | 824 | GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex) |
| F1 | InsertRow | 1020, 1022 | FCST_TYPE, MEASURE 콤보 설정 |
| F1 | cboBucketType_SelectedIndexChanged | 1153 | SetSpreadColumn 호출 |
| F1 | spdMain_ComboSelChange | 1175, 1212 | FROM_SITE, MEASURE 콤보 설정 |
| F1 | spdMain_CellDoubleClick | 1228, 1234, 1250 | M_, W_, D_ 열 표시 전환 |
| F1 | btnProject_Click | 2115 | txtProject.Text 설정 |
| F1 | btnItemId_Click | 2141 | txtItemId.Text 설정 |
| F1 | chkSum_CheckedChanged | 2163 | SetSpreadColumn 호출 |
| F1 | SetSpreadColumn | 2179~2211 | Bucket별 D_, W_, M_ 열 표시 |
| F2 | InitializeComponent | 1001~1004 | 머리글 정렬, NoteIndicatorColor, Parent 설정 |
| P1 | CreateSpread | 198~200 | BOD Item Master AddSheet(2, 1, 30) |
| P1 | InitSpread | 205 | InitSheet |
| P1 | InitSpread | 208~231 | AddTextColumn 24개 |
| P1 | InitSpread | 234~249 | ColumnHeaderSpan. 249행 "Voyage" 7열 병합 |
| P4 | InitSheet | 167~168 | _dtTitleSet LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME 읽음 |
| P4 | InitSheet | 179~190 | 시트 0 9열, Locked |
| P4 | InitSheet | 197~209 | 시트 0 9열, USER_SORT_METHOD_CODE 콤보, 잠금, 배경색 |
| P4 | ResetWidth | 217~218 | spdUser 열 너비 |
| P4 | SetTitleSet | 290~411 | svSource → svTarget 행 이동 |
| P4 | SaveTitleSet | 459~491 | COLUMN_NAME, USER_SORT_METHOD_CODE, SUB_TOTAL_FLAG 읽음 |
| P4 | spdUser_ButtonClicked | 592 | SUB_TOTAL_FLAG |
| P4 | spdUser_RowDragMove | 630 | USER_SELECTABLE_FLAG |

## 5. 사용자 정보 읽기 위치 (NowGroupID)

| 파일 | 메서드 | 줄 |
|---|---|---|
| F1 | InitControls | 201, 210, 211, 215, 220, 223 |
| F1 | InsertRow | 1017 |
| F1 | cboDivision_SelectedIndexChanged | 1111, 1116, 1121, 1124 |
| F1 | clbTeam_SelectedIndexChanged | 1133, 1137 |
| F1 | clbCustomer_SelectedIndexChanged | 1145 |
| F1 | spdMain_ComboSelChange | 1174 |
| P2 | InitControls | 223, 231, 241, 246, 256 |
| P3 | InitControls | 219, 225, 231, 238 |

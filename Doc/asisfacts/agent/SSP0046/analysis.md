# SSP0046 ShipmentRequest AS-IS 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SSP0046 |
| 도메인 | SSP |
| Form Text | "ShipmentRequest" (Designer 1041행) |
| 메인 클래스 | SSP0046_ShipmentRequest |
| 메인 프로젝트 | 06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.UIL.csproj |
| .sln 등록 | 미등록. files.csv sln_registered=N이며 current로 취급함 |
| 공용 팝업 | 4개. SSP0046_GetBODItemPrjRoutePopup, SSP0046_ItembyDivisionPopupEx, SSP0046_ProjectbyDivisionPopupEx, SSP0046_TitleSetForm_Popup |
| Grid 구성 방식 | `HYBRID: META(프레임워크) + HARDCODED (+코드 표시/라벨 변경)` |
| 활성 엔드포인트 | 19종, 호출 지점 32건 |
| 주석 처리 호출 | 5건. 활성 집계에서 제외함 |

### 1-1. 파일 구성

| 약칭 | 구분 | 파일 | 줄수 |
|---|---|---|---:|
| F1 | current | 06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs | 2358 |
| F2 | current | 06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs | 1133 |
| F3 | current | 06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\Properties\AssemblyInfo.cs | 37 |
| F4 | current | 06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\Properties\Resources.Designer.cs | 64 |
| F5 | current | 06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\Properties\Settings.Designer.cs | 27 |
| P1 | shared | 06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs | 354 |
| P1D | shared | 06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.Designer.cs | 289 |
| P2 | shared | 06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.cs | 622 |
| P2D | shared | 06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.Designer.cs | 608 |
| P3 | shared | 06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.cs | 600 |
| P3D | shared | 06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.Designer.cs | 629 |
| P4 | shared | 06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs | 665 |
| P4D | shared | 06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.Designer.cs | 303 |
| L1 | legacy | 06.UIL\GSCM.SSP.Plan.UIL\SSP0046_ShipmentRequest.cs | 2350 |
| L2 | legacy | 06.UIL\GSCM.SSP.Plan.UIL\SSP0046_ShipmentRequest.Designer.cs | 1129 |

L1은 F1보다 8줄, L2는 F2보다 4줄 적음. 차이 내용은 확인 필요.

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)

### 2-1. 메인 화면 F1

| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 |
|---|---|---:|---|---|
| this.Load | Form_Load > InitControls | 201 | biz:CommonData.CommonDataList [code=MyDivision] | BIZ_MATCH |
| this.Load | Form_Load > InitControls | 232 | biz:CommonData.CommonDataList [code=Measure] | BIZ_MATCH |
| this.Load | Form_Load > InitControls > GetBucketType | 2293 | SSP.SSP0046_GET_BUCKET_TYPE_CODE | MATCH |
| this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | 2276 | SSP.SSP0046_GET_SPREAD_TITLE | MATCH |
| FindButton | FindButton > FindData | 597 | biz:CommonData.CommonDataList [code=Measure] | BIZ_MATCH |
| FindButton | FindButton > FindData | 624 | SSP.SSP0046_GET_SHIPMENT_REQUEST | MATCH |
| FindButton | FindButton > FindData > InitSpread > GetSpdTitle | 2276 | SSP.SSP0046_GET_SPREAD_TITLE | MATCH |
| SaveButton | SaveButton > SaveData | 913 | SSP.SSP0046_SAVE_SHIPMENT_REQUEST | MATCH |
| SaveButton | SaveButton > SaveData > FindData | 597, 624 | biz Measure, SSP.SSP0046_GET_SHIPMENT_REQUEST | 저장 뒤 재조회함 |
| SaveButton | SaveButton > SaveData > FindData > InitSpread > GetSpdTitle | 2276 | SSP.SSP0046_GET_SPREAD_TITLE | MATCH |
| InsertButton | InsertButton > InsertRow | 1018 | biz:CommonData.CommonDataList [code=FCST_TYPE] | BIZ_MATCH |
| InsertButton | InsertButton > InsertRow | 1021 | biz:CommonData.CommonDataList [code=Measure] | BIZ_MATCH |
| EditButton | EditButton > GetSSPUserCheck | 2339 | SSP.SSP0002_GET_USER_INFO_LIST | MATCH |
| this.cboBucketType.SelectedIndexChanged | cboBucketType_SelectedIndexChanged > EditButton > GetSSPUserCheck | 2339 | SSP.SSP0002_GET_USER_INFO_LIST | MATCH |
| this.cboDivision.SelectedIndexChanged | cboDivision_SelectedIndexChanged > InitSpread > GetSpdTitle | 2276 | SSP.SSP0046_GET_SPREAD_TITLE | MATCH |
| this.btnMeasure.Click | btnMeasure_Click > InitSpread > GetSpdTitle | 2276 | SSP.SSP0046_GET_SPREAD_TITLE | MATCH |
| this.btnColumn.Click | btnColumn_Click > InitSpread > GetSpdTitle | 2276 | SSP.SSP0046_GET_SPREAD_TITLE | MATCH. btnColumn Visible=false |
| this.spdMain.ComboSelChange | spdMain_ComboSelChange | 1211 | biz:CommonData.CommonDataList [code=MktFcstEditMeasure] | BIZ_MATCH |
| dsdmPack.Changed, dsdmCell.Changed | spdMain_Changed | 1771, 1833 | biz:CommonData.CommonDataList [code=DefaultBucketDay] | BIZ_MATCH |
| 진입점 미연결 | GetBizTypebyDivision | 2305 | SSP.SSP0046_GET_BIZ_TYPE_BY_DIVISION | MATCH, DB에 SP 없음 |

### 2-2. 팝업 P1 SSP0046_GetBODItemPrjRoutePopup

| 진입점 | 경로 | 줄 | 엔드포인트 |
|---|---|---:|---|
| this.Load | Form_Load > FindData | 297 | SSP.SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP |
| FindButton | FindButton > FindData | 297 | SSP.SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP |

### 2-3. 팝업 P2 SSP0046_ItembyDivisionPopupEx

| 진입점 | 경로 | 줄 | 엔드포인트 |
|---|---|---:|---|
| this.Load | Form_Load > InitControls | 223 | biz:CommonData.CommonDataList [code=MyDivision] |
| this.Load | Form_Load > InitControls | 241 | biz:CommonData.CommonDataList [code=EndCustomerByDivision40] |
| this.Load, FindButton, btnButtonList, txtItemID.KeyDown | > FindData | 386 | SSP.SSP0046_GET_ITEM_BY_DIVISION_POPUPEx |
| this.Load, FindButton, btnButtonList, txtItemID.KeyDown | > FindData > InitSpread > GetSpdTitle | 481 | SSP.SSP0046_GET_COMMON_SPREAD_TITLE |
| this.clbDivision.SelectedIndexChanged | clbDivision_SelectedIndexChanged > GetDivisionbyScmSite | 573 | SSP.SSP0046_GET_SITE_BY_DIVISION |
| 진입점 미연결 | GetDivision | 559 | SSP.SSP0046_GET_DIVISION |
| 진입점 미연결 | GetTeambyDivision | 590 | SSP.SSP0046_GET_TEAM_BY_DIVISION |
| 진입점 미연결 | GetEndCustomerbyDivision | 604 | SSP.SSP0046_GET_CUSTOMER_BY_DIVISION |

### 2-4. 팝업 P3 SSP0046_ProjectbyDivisionPopupEx

| 진입점 | 경로 | 줄 | 엔드포인트 |
|---|---|---:|---|
| this.Load | Form_Load > InitControls | 219 | biz:CommonData.CommonDataList [code=MyDivision] |
| this.Load, FindButton, btnButtonList, txtProject.KeyDown | > FindData | 368 | SSP.SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX |
| this.Load, FindButton, btnButtonList, txtProject.KeyDown | > FindData > InitSpread > GetSpdTitle | 452 | SSP.SSP0046_GET_COMMON_SPREAD_TITLE_EX |
| 진입점 미연결 | GetDivision | 534 | SSP.SSP0046_GET_DIVISION |
| 진입점 미연결 | GetTeambyDivision | 547 | SSP.SSP0046_GET_TEAM_BY_DIVISION |
| 진입점 미연결 | GetEndCustomerbyDivision | 561 | SSP.SSP0046_GET_CUSTOMER_BY_DIVISION |
| 진입점 미연결 | GetScmSitebyDivision | 576 | SSP.SSP0046__GET_SITE_BY_DIVISION |

### 2-5. 팝업 P4 SSP0046_TitleSetForm_Popup

| 진입점 | 경로 | 줄 | 엔드포인트 |
|---|---|---:|---|
| .ctor | .ctor > GetTitleSet | 243 | SSP.SSP0046_GET_TITLESET_POPUP |
| this.usrButtonList1.UsrButtonList_Click_Detected | usrButtonList1_UsrButtonList_Click_Detected > SaveTitleSet | 509 | SSP.SSP0046_SET_TITLESET_POPUP |

메인 화면에서 P1~P4를 여는 위치는 Fact Pack에 없음. btnProject_Click(2115행)은 txtProject.Text에 sProjectCode를, btnItemId_Click(2141행)은 txtItemId.Text에 sItemId를 넣음. 어느 팝업을 여는지는 확인 필요.

## 3. 엔드포인트 전체 표

| 엔드포인트 | 상태 | 호출 수 | SP | 참조 테이블 (임시 테이블 제외) |
|---|---|---:|---|---|
| biz:CommonData.CommonDataList [code=MyDivision] | BIZ_MATCH | 3 | UP_FX_GetCommonDataList | SCM_MST_DIVISION, TB_FX_USERGROUPAUTHEXTENTION |
| biz:CommonData.CommonDataList [code=Measure] | BIZ_MATCH | 3 | UP_FX_GetCommonDataList | SCM_MST_SHEET_MEASURE, DM_MST_CUSTOMER_FCST |
| biz:CommonData.CommonDataList [code=FCST_TYPE] | BIZ_MATCH | 1 | UP_FX_GetCommonDataList, UP_FX_GETCOMMONDATALIST_DM | SCM_ADM_LOOKUP_MASTER_DETAIL |
| biz:CommonData.CommonDataList [code=MktFcstEditMeasure] | BIZ_MATCH | 1 | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_SITE, DM_MST_CUSTOMER_FCST |
| biz:CommonData.CommonDataList [code=DefaultBucketDay] | BIZ_MATCH | 2 | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER_DETAIL |
| biz:CommonData.CommonDataList [code=EndCustomerByDivision40] | BIZ_MATCH | 1 | UP_FX_GetCommonDataList | SCM_MST_SITE_ITEM, SCM_MST_SSO_USER_INFO, SCM_MST_SSO_DEPT_INFO, SCM_ADM_LOOKUP_MASTER_DETAIL, STRING_SPLIT 참조 |
| SSP.SSP0046_GET_SHIPMENT_REQUEST | MATCH | 1 | SSP0046_GET_SHIPMENT_REQUEST | TB_FX_USER, SCM_MST_TITLESET_USER(SELECT, INSERT), SCM_MST_SHEET_MEASURE, DM_PLN_SHIPMENT_REQ, SCM_MST_SITE, SCM_MST_ITEM_SN, SCM_MST_SSO_DEPT_INFO, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_PLAN_VERSION_V, SCP_MST_BOD_N_V, SCP_PLN_SHIPMENT_PLAN_PEGGING, SCP_PLN_SHIPMENT_PLAN, SCM_SYS_CALENDAR_M, SCP_MST_BOD_V, DM_PLN_MKT_FCST, SSP_ANL_SHIP_CONFIRM, SCM_DNM_CELL_INHOUSE_PLAN_SN, SSP_DNM_FP_PLAN_FROZEN, SCP_ANL_PRODUCTION_PLAN, SSP_DNM_STOCK_C, SCM_MST_LOCATION, SCP_MST_FINAL_ITEM, SSP_DNM_ESS_PACKER_STOCK_V |
| SSP.SSP0046_SAVE_SHIPMENT_REQUEST | MATCH | 1 | SSP0046_SAVE_SHIPMENT_REQUEST | SCP_MST_BOD_N_V, DM_PLN_SHIPMENT_REQ(SELECT, INSERT), DM_PLN_SHIPMENT_REQ_H(INSERT), SCM_SYS_LOG_BATCH(INSERT) |
| SSP.SSP0046_GET_SPREAD_TITLE | MATCH | 1 | SSP0046_GET_SPREAD_TITLE | SCM_MST_SHEET_COLUMNS, SCM_SYS_CALENDAR_M |
| SSP.SSP0046_GET_BUCKET_TYPE_CODE | MATCH | 1 | SSP0046_GET_BUCKET_TYPE_CODE | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SSP.SSP0046_GET_BIZ_TYPE_BY_DIVISION | MATCH | 1 | SSP0046_GET_BIZ_TYPE_BY_DIVISION | DB에 SP 없음 |
| SSP.SSP0002_GET_USER_INFO_LIST | MATCH | 1 | SSP0002_GET_USER_INFO_LIST | SCM_MST_SSO_DEPT_INFO, TB_FX_GROUPINFO, TB_FX_USERGROUPINFO, TB_FX_USER, TB_FX_USERGROUPAUTHEXTENTION |
| SSP.SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP | MATCH | 1 | SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP | SCP_MST_BOD_V, SCP_MST_BOD_ITEM, SCP_MST_BOD, SCM_MST_SITE, SCP_MST_DISTRIBUTION_ROUTE, SCM_MST_SSO_DEPT_INFO |
| SSP.SSP0046_GET_ITEM_BY_DIVISION_POPUPEx | MATCH | 1 | SSP0046_GET_ITEM_BY_DIVISION_POPUPEx | SCM_MST_DIVISION, SCM_MST_SITE_ITEM, SCM_MST_PROJECT, SCM_MST_SITE, DM_MST_ITEM_SINGLE_V, SCM_MST_SSO_DEPT_INFO, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN |
| SSP.SSP0046_GET_COMMON_SPREAD_TITLE | MATCH | 1 | SSP0046_GET_COMMON_SPREAD_TITLE | SCM_MST_TITLESET_USER, SCM_MST_SHEET_COLUMNS |
| SSP.SSP0046_GET_DIVISION | MATCH | 2 | SSP0046_GET_DIVISION | DB에 SP 없음 |
| SSP.SSP0046_GET_SITE_BY_DIVISION | MATCH | 1 | SSP0046_GET_SITE_BY_DIVISION | SCM_MST_SITE |
| SSP.SSP0046_GET_TEAM_BY_DIVISION | MATCH | 2 | SSP0046_GET_TEAM_BY_DIVISION | SCM_MST_SITE, SCM_MST_SSO_DEPT_INFO |
| SSP.SSP0046_GET_CUSTOMER_BY_DIVISION | MATCH | 2 | SSP0046_GET_CUSTOMER_BY_DIVISION | SCM_MST_SITE, SCM_MST_SSO_DEPT_INFO |
| SSP.SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX | MATCH | 1 | SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX | SCM_MST_PROJECT, SCM_MST_DIVISION, SCM_MST_SITE_ITEM, SCM_MST_SITE, SCM_MST_SSO_DEPT_INFO, SCM_ADM_LOOKUP_MASTER_DETAIL |
| SSP.SSP0046_GET_COMMON_SPREAD_TITLE_EX | MATCH | 1 | SSP0046_GET_COMMON_SPREAD_TITLE_EX | SCM_MST_TITLESET_USER, SCM_MST_SHEET_COLUMNS |
| SSP.SSP0046__GET_SITE_BY_DIVISION | NOT_IN_FOXQUERY | 1 | 없음 | FoxQuery, DB 둘 다 없음. 밑줄 2개 표기 원문 그대로임 |
| SSP.SSP0046_GET_TITLESET_POPUP | MATCH | 1 | SSP0046_GET_TITLESET_POPUP | SCM_MST_SHEET_COLUMNS, SCM_MST_TITLESET_USER(SELECT, INSERT), SCM_MST_SHEET_MEASURE. EXEC SCM0002_SET_DEFAULT_TITLESET_POPUP |
| SSP.SSP0046_SET_TITLESET_POPUP | MATCH | 1 | SSP0046_SET_TITLESET_POPUP | SCM_MST_TITLESET_USER(DELETE, INSERT, SELECT), SCM_MST_SHEET_COLUMNS, SCM_SYS_LOG_BATCH(INSERT) |

SSP0046_GET_SHIPMENT_REQUEST는 조회 SP이지만 SCM_MST_TITLESET_USER에 INSERT 문이 있음.

## 4. 이벤트 배선

| 파일 | 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|---|
| F2 | this.btnMeasure | Click | btnMeasure_Click | InitializeComponent:210 |
| F2 | this.cboDivision | SelectedIndexChanged | cboDivision_SelectedIndexChanged | InitializeComponent:245 |
| F2 | this.chkSum | CheckedChanged | chkSum_CheckedChanged | InitializeComponent:282 |
| F2 | this.btnColumn | Click | btnColumn_Click | InitializeComponent:359 |
| F2 | this.btnProject | Click | btnProject_Click | InitializeComponent:395 |
| F2 | this.btnItemId | Click | btnItemId_Click | InitializeComponent:465 |
| F2 | this.cboBucketType | SelectedIndexChanged | cboBucketType_SelectedIndexChanged | InitializeComponent:502 |
| F2 | this.clbCustomer | SelectedIndexChanged | clbCustomer_SelectedIndexChanged | InitializeComponent:657 |
| F2 | this.clbTeam | SelectedIndexChanged | clbTeam_SelectedIndexChanged | InitializeComponent:697 |
| F2 | this.spdMain | CellDoubleClick | spdMain_CellDoubleClick | InitializeComponent:982 |
| F2 | this.spdMain | ComboSelChange | spdMain_ComboSelChange | InitializeComponent:983 |
| F2 | this.spdMain | TopChange | spdMain_TopChange | InitializeComponent:984 |
| F2 | this.spdMain | KeyUp | spdMain_KeyUp | InitializeComponent:985 |
| F1 | this | Load | Form_Load | .ctor:166 |
| F1 | dsdmPack | Changed | spdMain_Changed | InitEvent:399 |
| F1 | dsdmCell | Changed | spdMain_Changed | InitEvent:402 |
| P1D | this.btnButtonList | UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected | InitializeComponent:147 |
| P1D | this.spdMain | CellDoubleClick | spdMain_CellDoubleClick | InitializeComponent:203 |
| P1 | this | Load | Form_Load | .ctor:168 |
| P2D | this.txtItemID | KeyDown | txtItemID_KeyDown | InitializeComponent:130 |
| P2D | this.clbDivision | SelectedIndexChanged | clbDivision_SelectedIndexChanged | InitializeComponent:170 |
| P2D | this.btnButtonList | UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected | InitializeComponent:264 |
| P2D | this.spdMain | CellDoubleClick | spdMain_CellDoubleClick | InitializeComponent:506 |
| P2 | this | Load | Form_Load | .ctor:151 |
| P3D | this.txtProject | KeyDown | txtProject_KeyDown | InitializeComponent:135 |
| P3D | this.btnButtonList | UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected | InitializeComponent:228 |
| P3D | this.spdMain | CellDoubleClick | spdMain_CellDoubleClick | InitializeComponent:475 |
| P3 | this | Load | Form_Load | .ctor:162 |
| P4D | this.usrButtonList1 | UsrButtonList_Click_Detected | usrButtonList1_UsrButtonList_Click_Detected | InitializeComponent:159 |
| P4D | this.spdBase | CellDoubleClick | spdBase_CellDoubleClick | InitializeComponent:190 |
| P4D | this.spdUser | RowDragMove | spdUser_RowDragMove | InitializeComponent:208 |
| P4D | this.spdUser | RowDragMoveCompleted | spdUser_RowDragMoveCompleted | InitializeComponent:209 |
| P4D | this.spdUser | CellDoubleClick | spdUser_CellDoubleClick | InitializeComponent:210 |
| P4D | this.spdUser | ButtonClicked | spdUser_ButtonClicked | InitializeComponent:211 |
| P4D | this.btnRight | Click | btnRight_Click | InitializeComponent:244 |
| P4D | this.btnLeft | Click | btnLeft_Click | InitializeComponent:254 |
| P4D | this | Load | TitleSetForm_Load | InitializeComponent:267 |
| P4D | this | SizeChanged | TitleSetForm_SizeChanged | InitializeComponent:268 |

배선 38건, 고유 핸들러 29개. FindButton, SaveButton, InsertButton, EditButton은 이벤트 배선이 없는 BaseForm 재정의 메서드임.

### 4-1. 핸들러별 동작 (사실 확인분)

| 핸들러 | 동작 |
|---|---|
| cboDivision_SelectedIndexChanged | NowGroupID 읽음(1111, 1116, 1121, 1124행). GetCheckedListValue 호출(1103, 1114, 1119행). InitSpread 재실행함 |
| cboBucketType_SelectedIndexChanged | SetSpreadColumn 호출(1153행), EditButton 호출함 |
| chkSum_CheckedChanged | SetSpreadColumn 호출(2163행)함 |
| clbTeam_SelectedIndexChanged | NowGroupID 읽음(1133, 1137행). 갱신 대상 컨트롤 확인 필요 |
| clbCustomer_SelectedIndexChanged | NowGroupID 읽음(1145행). 갱신 대상 컨트롤 확인 필요 |
| spdMain_ComboSelChange | END_CUSTOMER 변경 시 FROM_SITE 콤보를 Data.UserSiteByEndCustomer 또는 Data.UserSiteByEndCustomerAuth로 다시 채움(1175행). FROM_SITE 변경 시 MEASURE 콤보를 다시 채움(1211~1212행) |
| spdMain_CellDoubleClick | 열 머리글 더블클릭 시 Tag M_ 머리글은 W_ 열 표시 전환, 보이는 D_ 열 숨김(1228, 1234행). W_ 머리글은 D_ 열 표시 전환(1250행) |
| spdMain_Changed | DefaultBucketDay 공통코드 조회(1771, 1833행) |
| btnProject_Click | txtProject.Text = sProjectCode (2115행) |
| btnItemId_Click | txtItemId.Text = sItemId (2141행) |
| spdMain_TopChange, spdMain_KeyUp | 본문 동작 확인 필요 |
| spdUser_RowDragMove | USER_SELECTABLE_FLAG 읽음(P4 630행) |
| spdUser_ButtonClicked | SUB_TOTAL_FLAG 읽음(P4 592행) |
| btnRight_Click, btnLeft_Click, spdBase_CellDoubleClick, spdUser_CellDoubleClick, spdUser_RowDragMoveCompleted | SetTitleSet(P4 290~411행) 호출 여부 확인 필요 |
| TitleSetForm_Load, TitleSetForm_SizeChanged | ResetWidth(P4 217~218행) 호출 여부 확인 필요 |

## 5. Grid 구성 방식

구성 방식은 `HYBRID: META(프레임워크) + HARDCODED (+코드 표시/라벨 변경)` 임.

| 시트 | 화면 | 연결 규칙 | 구성 |
|---|---|---|---|
| Pack Biz | 메인 spdMain | META+코드연결 | AddSheet(…, 3, 1, 40) F1 263행. CreateSheetHeaderColumn 헤더 3행 F1 280행. 날짜 열은 SSP0046_GET_SPREAD_TITLE 결과로 생성함 |
| Cell Biz | 메인 spdMain | META+코드연결 | AddSheet(…, 3, 1, 40) F1 268행. 나머지는 Pack Biz와 같음 |
| ItemPopup | P2 spdMain | META+코드연결 | SSP0046_GET_COMMON_SPREAD_TITLE 결과로 헤더 생성함 |
| ProjectPopup | P3 spdMain | META+코드연결 | SSP0046_GET_COMMON_SPREAD_TITLE_EX 결과로 헤더 생성함 |
| BOD Item Master | P1 spdMain | 코드 하드코딩 전용 | AddSheet(…, 2, 1, 30) P1 198행. AddTextColumn 24개 P1 208~231행 |
| 0 | P4 spdBase, spdUser | 코드 하드코딩 전용 | InitSheet 9열 2벌 P4 179~188행, 197~206행 |

### 5-1. 코드 표시 변경 (메인 spdMain)

| 메서드 | 줄 | 조건 | 결과 |
|---|---:|---|---|
| SetSpreadHeaderSpan | 343 | COLUMN_NAME에 "B_"가 1번째 글자 뒤에 있음 | 열 숨김 |
| SetSpreadHeaderSpan | 354 | DAY_CODE = SAT 또는 SUN | 머리글 글자색 SAT Blue, SUN Red |
| SetSpreadHeaderSpan | 360~389 | LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME 변경 지점 | 머리글 병합, "SUM" 머리글 추가 |
| SetSpreadColumn | 2179, 2184 | cboBucketType = DAILY | D_, W_ 열 표시. M_, W_ 열은 chkSum.Checked 따름 |
| SetSpreadColumn | 2191, 2195, 2200 | cboBucketType = WEEKLY | D_ 숨김, W_ 표시, M_ 은 chkSum.Checked 따름 |
| SetSpreadColumn | 2207, 2211 | cboBucketType = MONTHLY | D_, W_ 숨김, M_ 표시 |
| InitSpreadFooterSum | 293 | 없음 | ColumnFooter Visible=true |

DAILY 분기 2179행과 2184행은 W_ 열을 둘 다 대상으로 함. 실행 순서상 최종 W_ 표시값은 실행 확인 필요.

### 5-2. Division별 차이 (grid_effective 기준 표시 열 수)

| 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 |
| BOD Item Master | 24 | 24 | 24 | 24 | 24 | 24 | 24 | 24 | 24 | 24 | 24 | 24 | 24 | 24 |
| Cell Biz | 없음 | 13 | 13 | 없음 | 13 | 13 | 13 | 13 | 없음 | 없음 | 없음 | 없음 | 없음 | 없음 |
| ItemPopup | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 |
| Pack Biz | 없음 | 13 | 13 | 없음 | 13 | 13 | 13 | 13 | 없음 | 없음 | 없음 | 없음 | 없음 | 없음 |
| ProjectPopup | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 |

- Cell Biz, Pack Biz 열 메타는 81, 81_HD, 81_HM, 81_ST, 81_UC, 82 6개 division에만 있음. 40, 81_HG, EE 계열 7개는 메타 없음
- SCM_MST_SHEET_MEASURE는 Cell Biz 12건, Pack Biz 10건이며 81, 81_HM, 81_ST, 81_UC, 82 5개 division에 있음. 81_HD는 열 메타는 있고 Measure 메타는 없음
- BOD Item Master 24열 중 9열은 AddTextColumn bVisible=false임. 화면 표시 열은 15열임
- SP 실행 결과 대조 56개 시트×division, 차이 1478건(grid_diff.csv). 날짜 열은 메타에 없는 열로 집계됨

## 6. 주석 처리 호출 (현행 기능 아님)

| 파일 | 줄 | 값 | 상태 |
|---|---:|---|---|
| P2 | 385 | DM_H.SCM0002_GET_ITEM_BY_DIVISION_POPUPEx | 주석 처리됨 |
| P2 | 480 | DM_H.DM0000_GET_COMMON_SPREAD_TITLE | 주석 처리됨 |
| P2 | 560 | DM.Get_Division | 주석 처리됨 |
| P3 | 535 | DM.Get_Division | 주석 처리됨 |
| P4 | 242 | SCM.SCM0002_GET_TITLESET_POPUP | 주석 처리됨 |

## 7. DB 메타 데이터 (화면ID 값 보유 행)

| 메타 테이블 | 행 수 |
|---|---:|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 113 |
| dbo.SCM_MST_SHEET_COLUMNS | 61 |
| dbo.SCM_MST_SHEET_MEASURE | 23 |
| dbo.SCM_MST_TITLESET_USER | 304 |
| dbo.TB_FX_Favorite | 22 |
| dbo.TB_FX_GroupMenuAuth | 13 |
| dbo.TB_FX_MenuItemInfo | 1 |
| dbo.TB_FX_ProgramInfo | 1 |
| dbo.TB_FX_SearchCondition | 91 |

## 8. 확인 필요 항목

| 번호 | 항목 | 근거 |
|---|---|---|
| 1 | SSP.SSP0046__GET_SITE_BY_DIVISION 폐기 여부 | P3 576행 GetScmSitebyDivision. FoxQuery, DB 둘 다 없음. 진입점 미연결 |
| 2 | SSP0046_GET_DIVISION, SSP0046_GET_BIZ_TYPE_BY_DIVISION DB 미존재 | FoxQuery는 MATCH, DB에 SP 없음. 호출 메서드 진입점 미연결 |
| 3 | 진입점 미연결 메서드 7개 이관 여부 | F1 GetBizTypebyDivision, P2 GetDivision, GetTeambyDivision, GetEndCustomerbyDivision, P3 GetDivision, GetTeambyDivision, GetEndCustomerbyDivision, GetScmSitebyDivision |
| 4 | 메인 화면에서 팝업 P1~P4 여는 위치 | Fact Pack에 호출 지점 없음 |
| 5 | SaveButton:587 SaveData 해석 | 4-2 표가 PersonalSettingPopup.SaveData로 연결함. F1 SaveData(913행)와 다름 |
| 6 | lblItemType("Item Type"), layoutControlItem6, layoutControlItem7 연결 컨트롤 | props.csv에 Control 값 없음 |
| 7 | chkETC 소속 파일 | controls.csv 잘린 구간에 있음 |
| 8 | InsertRow, spdMain_ComboSelChange MEASURE 콤보 데이터 3가지 중 선택 조건 | 1022, 1212행 Data.Common(Measure), Data.Common(Measure, false, "SSP0046", SheetName), Data.Common(MktFcstEditMeasure, …) |
| 9 | FROM_SITE 콤보 UserSiteByEndCustomer, UserSiteByEndCustomerAuth 선택 조건 | 1175행 |
| 10 | SetSpreadColumn DAILY 분기 W_ 열 최종 표시값 | 2179, 2184행 |
| 11 | SSP0046_GET_SHIPMENT_REQUEST의 SCM_MST_TITLESET_USER INSERT 조건 | 조회 SP 안 INSERT |
| 12 | Period 라벨 Text | props.csv에 값 없음 |

=== FILE: analysis.md ===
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

=== FILE: source_links.md ===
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

=== FILE: web_components.md ===
# SSP0046 화면 컴포넌트 매핑

## 1. 메인 화면 컨트롤 → React/Wijmo

| 컨트롤 | AS-IS 유형 | 라벨 원문 | 크기 | TO-BE 후보 | 비고 |
|---|---|---|---|---|---|
| cboDivision | UsrCombo | "Division" (LayoutControlItem clbDivision) | 257×20 | Wijmo ComboBox | MyDivision 공통코드 |
| cboBucketType | UsrCombo | "Bucket" (lblBucket) | 256×20 | Wijmo ComboBox | SSP0046_GET_BUCKET_TYPE_CODE. 값 DAILY, WEEKLY, MONTHLY |
| drpPeriod | UsrDateRangePicker | Period 라벨 Text 확인 필요 | 180×20 | Wijmo InputDate 2개 | Enabled=false |
| clbPlantSite | UsrCheckedList | "Plant Site" (lblPlantSite) | 242×21 | Wijmo MultiSelect | 데이터 출처 확인 필요 |
| clbSalesSite | UsrCheckedList | "Sales Site" (lblSalesSite) | 242×21 | Wijmo MultiSelect | 데이터 출처 확인 필요 |
| clbTeam | UsrCheckedList | "Team" (lblTeam) | 306×21 | Wijmo MultiSelect | SelectedIndexChanged 있음 |
| clbCustomer | UsrCheckedList | "End Customer" (lblCustomer) | 247×21 | Wijmo MultiSelect | SelectedIndexChanged 있음 |
| txtProject | UsrMultiLineEditor | "Project" (lblProject) | 255×21 | 여러 값 입력 + 팝업 버튼 | btnProject와 한 쌍 |
| btnProject | UsrButton | 없음 | 39×21 | 아이콘 버튼 | btnProject_Click |
| txtItemId | UsrMultiLineEditor | "Model" (lblModel) | 255×21 | 여러 값 입력 + 팝업 버튼 | btnItemId와 한 쌍 |
| btnItemId | UsrButton | 없음 | 37×21 | 아이콘 버튼 | btnItemId_Click |
| chkSum | UsrCheckBox | "Sum" | 70×21 | 체크박스 | M_, W_ 합계 열 표시 |
| btnMeasure | UsrButton | 없음 | 34×21 | 버튼 | InitSpread 재실행 |
| btnColumn | UsrButton | 없음 | 40×21 | 버튼 | Visible=false |
| lblItemType | LayoutControlItem | "Item Type" | 297×24 | 확인 필요 | 연결 컨트롤 확인 필요 |
| chkETC | UsrCheckBox | 확인 필요 | 확인 필요 | 체크박스 | 소속 파일 확인 필요 |
| usrConditionPanel1 | UsrConditionPanel | 없음 | 1284×95 | 조회조건 패널 | Dock Top, HidePanel |
| spdMain | FpSpread | 없음 | 1284×479 | Wijmo FlexGrid, 시트 탭 2개 | Dock Fill, Pack Biz, Cell Biz |
| imageList1 | ImageList | 없음 | 없음 | 해당 없음 | 사용처 확인 필요 |

layoutControlItem6(128×25), layoutControlItem7(146×25)의 연결 컨트롤은 props.csv에 없음. 확인 필요.

## 2. 팝업 컨트롤 → React/Wijmo

| 팝업 | 컨트롤 | AS-IS 유형 | TO-BE 후보 | 비고 |
|---|---|---|---|---|
| P1 BOD Item | btnButtonList | UsrButtonList | 팝업 버튼 영역 | FindData 호출 |
| P1 BOD Item | spdMain | FpSpread | FlexGrid | 시트 BOD Item Master |
| P2 Item | txtItemID | TextBox | 입력 | KeyDown 시 조회 |
| P2 Item | clbDivision | UsrCheckedList | MultiSelect | 변경 시 SSP0046_GET_SITE_BY_DIVISION |
| P2 Item | clbScmSite | UsrCheckedList | MultiSelect | 라벨 lblScmSite Text 확인 필요 |
| P2 Item | txtProject | UsrMultiLineEditor | 여러 값 입력 | 라벨 lblProject Text 확인 필요 |
| P2 Item | clbTeam | UsrCheckedList | MultiSelect | 라벨 Team Text 확인 필요 |
| P2 Item | clbEndCustomer | UsrCheckedList | MultiSelect | EndCustomerByDivision40 공통코드 |
| P2 Item | btnButtonList | UsrButtonList | 팝업 버튼 영역 | FindData 호출 |
| P2 Item | spdMain | FpSpread | FlexGrid | 시트 ItemPopup |
| P3 Project | txtProject | TextBox | 입력 | KeyDown 시 조회 |
| P3 Project | clbDivision | UsrCheckedList | MultiSelect | MyDivision 공통코드 |
| P3 Project | clbTeam | UsrCheckedList | MultiSelect | 라벨 Text 확인 필요 |
| P3 Project | clbEndCustomer | UsrCheckedList | MultiSelect | 라벨 Text 확인 필요 |
| P3 Project | clbSalesSite | UsrCheckedList | MultiSelect | 라벨 lblSalesSite Text 확인 필요 |
| P3 Project | btnButtonList | UsrButtonList | 팝업 버튼 영역 | FindData 호출 |
| P3 Project | spdMain | FpSpread | FlexGrid | 시트 ProjectPopup |
| P4 TitleSet | spdBase | FpSpread | FlexGrid 왼쪽 | 시트 0 |
| P4 TitleSet | spdUser | FpSpread | FlexGrid 오른쪽, 행 끌어 옮기기 | 시트 0 |
| P4 TitleSet | btnRight, btnLeft | Button | 이동 버튼 2개 | 좌우 목록 이동 |
| P4 TitleSet | usrButtonList1 | UsrButtonList | 저장 버튼 영역 | SSP0046_SET_TITLESET_POPUP |
| P4 TitleSet | usrButtonList2 | UsrButtonList | 확인 필요 | 이벤트 배선 없음 |
| P4 TitleSet | pnlBottom, pnlCenter, pnlCenterButton | Panel | 레이아웃 영역 | 크기 확인 필요 |
| P4 TitleSet | splMain | SplitContainer | 좌우 분할 영역 | 분할 값 확인 필요 |

## 3. 화면 배치

| 화면 | 영역 | 값 | 비율 |
|---|---|---|---|
| 메인 | 상단 조회조건 usrConditionPanel1 | Dock Top, 1284×95 | 높이 16.6% |
| 메인 | 하단 Grid spdMain | Dock Fill, 1284×479 | 높이 83.4% |
| 메인 | 조회조건 줄 수 | 항목 높이 25, emptySpaceItem8 10×75 | 3줄 |
| P1~P3 | 상단 usrConditionPanel1 Dock Top, 하단 spdMain | 크기 값 props.csv 잘린 구간 | 확인 필요 |
| P4 | splMain Orientation, SplitterDistance, Size | props.csv 잘린 구간 | 확인 필요 |

비율은 95 ÷ (95 + 479), 479 ÷ (95 + 479)로 계산함. 메인 화면에는 SplitContainer가 없음. 조회조건 항목 배치 순서(Location)는 Fact Pack에 없음.

조회조건 LayoutControlItem 폭: Division 303, Bucket 316, Period 236, Plant Site 303, Sales Site 303, Team 359, End Customer 346, Project 316, Model 309, Item Type 297, Sum 61, btnColumn 44, btnProject 43, btnItemId 41, btnMeasure 38.

## 4. 시트별 Grid 컬럼

### 4-1. Pack Biz, Cell Biz (메인 spdMain)

헤더 3행, 메타 SCM_MST_SHEET_COLUMNS + 코드 표시 변경. 두 시트 메타 열 구성 같음.

| COLUMN_NAME | 라벨 원문 | 81, 81_HD, 81_HM, 81_ST, 81_UC, 82 | 40, 81_HG, EE 계열 |
|---|---|---|---|
| DIVISION_ID | Division* | 필수 | 메타 없음 |
| END_CUSTOMER | End Customer | 필수 | 메타 없음 |
| TEAM_NAME_KO | Team | 필수 | 메타 없음 |
| LAST_UPDATED_BY | Requestor | 필수 | 메타 없음 |
| FCST_TYPE | FCST Type* | 기본 | 메타 없음 |
| FROM_SITE | From ( Plant )* | 기본 | 메타 없음 |
| TO_SITE | To ( Sales-Site )* | 기본 | 메타 없음 |
| INCOTERMS | Incoterms* | 기본 | 메타 없음 |
| TR_MODE | Trans Mode* | 기본 | 메타 없음 |
| PROJECT_CODE | Project Code* | 기본 | 메타 없음 |
| ITEM_ID | Model* | 기본 | 메타 없음 |
| NICK_NAME | Nick Name | 기본 | 메타 없음 |
| MEASURE | Measure* | 기본 | 메타 없음 |
| BOD_ID | BOD ID* | 숨김 | 메타 없음 |
| MEASURE_COLOR | MEASUR_COLOR | 숨김 | 메타 없음 |
| SHIP_FROZEN | SSP0046 | 숨김 | 메타 없음 |

- 표시 13열, 숨김 3열
- 날짜 열은 SSP0046_GET_SPREAD_TITLE이 SCM_SYS_CALENDAR_M에서 만듦. Tag 앞글자 D_(일), W_(주), M_(월)
- Bucket별 표시: DAILY = D_, W_ 표시, M_ 은 Sum 체크 따름. WEEKLY = D_ 숨김, W_ 표시, M_ 은 Sum 체크 따름. MONTHLY = D_, W_ 숨김, M_ 표시
- COLUMN_NAME에 "B_" 포함 열(위치 1 이상) 숨김
- DAY_CODE SAT 머리글 Blue, SUN 머리글 Red
- LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME 기준 머리글 병합, 병합 묶음마다 "SUM" 머리글 1열
- 머리글 더블클릭 시 M_ → W_ 전환, W_ → D_ 전환
- ColumnFooter 표시(합계 행)
- 콤보 열: FCST_TYPE(FCST_TYPE 공통코드), MEASURE(Measure 또는 MktFcstEditMeasure), FROM_SITE(END_CUSTOMER 선택값 기준)
- SCM_MST_SHEET_MEASURE: Cell Biz 12건, Pack Biz 10건. 81_HD에는 Measure 메타 없음. Measure 이름 목록 확인 필요

### 4-2. ItemPopup (P2 spdMain, 14개 division 같음)

| COLUMN_NAME | 라벨 원문 | 표시 |
|---|---|---|
| DIVISION_NAME | Division | 필수 |
| DEPT_NAME_KO | Team | 필수 |
| END_CUSTOMER | End Customer | 필수 |
| PROJECT_CODE | Project Code | 필수 |
| PROJECT_NAME | Project | 필수 |
| ITEM_ID | Model Code | 필수 |
| ITEM_NAME | Model | 필수 |
| NICK_NAME | Nick Name | 필수 |
| ITEM_TYPE_NAME | Type | 필수 |
| ITEM_CLASS_NAME | Module Type | 필수 |
| SCM_SITE_ID | Sales Site Code | 필수 |
| SITE_DESCRIPTION | Sales Site | 필수 |
| CURRENCY | Currency | 필수 |
| DIVISION_ID | Division Code | 숨김 |
| DEPT_ID | Team Code | 숨김 |
| ITEM_TYPE | Type Code | 숨김 |

### 4-3. ProjectPopup (P3 spdMain, 14개 division 같음)

| COLUMN_NAME | 라벨 원문 | 표시 |
|---|---|---|
| DIVISION_NAME | Division | 필수 |
| DEPT_NAME_KO | Team | 필수 |
| END_CUSTOMER | End Customer | 필수 |
| BIZ_TYPE_NAME | Biz.Type | 필수 |
| PROJECT_CODE | Project Code | 필수 |
| PROJECT_NAME | Project | 필수 |
| PROJECT_OWNER | Owner | 필수 |
| PROJECT_STATUS | Status | 필수 |
| PROJECT_VER_SEQ | Version Seq | 필수 |
| CURRENCY | Currency | 필수 |
| BIZ_TYPE | Biz.Type Code | 숨김 |
| DEPT_ID | Team Code | 숨김 |
| DIVISION_ID | Division Code | 숨김 |

### 4-4. BOD Item Master (P1 spdMain, 코드 하드코딩)

헤더 2행, 머리글 높이 30.

| 줄 | 필드 | 헤더 원문 | 폭 | 표시 | 정렬 |
|---:|---|---|---:|---|---|
| 208 | LOCK | LOCK | 90 | 숨김 | Center |
| 209 | FROM_SITE | FROM_SITE | 110 | 숨김 | Left |
| 210 | FROM_DIVISION_ID | FROM_DIVISION_ID | 110 | 숨김 | Left |
| 211 | FROM_SITE_NAME | From Site | 140 | 표시 | Left |
| 212 | TO_SITE | TO_SITE | 110 | 숨김 | Left |
| 213 | TO_DIVISION_ID | TO_DIVISION_ID | 110 | 숨김 | Left |
| 214 | TO_SITE_NAME | To Site | 140 | 표시 | Left |
| 215 | ITEM_ID | Model | 150 | 표시 | Left |
| 216 | PRIORITY | Priority | 70 | 표시 | Center |
| 217 | BOD_ID | BOD_ID | 110 | 숨김 | Left |
| 218 | FROZEN_YYYYMMDD | FROZEN_YYYYMMDD | 110 | 숨김 | Left |
| 219 | INCOTERMS | Incoterms | 70 | 표시 | Left |
| 220 | TRANSPORT_MODE | Trans Mode | 70 | 표시 | Left |
| 221 | BOD_ITEM_VALID | BOD Item Valid | 60 | 표시 | Center |
| 222~228 | DAYS_MON ~ DAYS_SUN | Mon, Tue, Wed, Thu, Fri, Sat, Sun | 45 | 표시 | Center |
| 229 | LEAD_TIME | L/T(Day) | 90 | 표시 | Right |
| 230 | END_CUSTOMER | END_CUSTOMER | 90 | 숨김 | Right |
| 231 | DEPT_NAME_KO | DEPT_NAME_KO | 90 | 숨김 | Right |

24열 중 표시 15열, 숨김 9열. DAYS_MON부터 7열 위에 "Voyage" 병합 머리글(249행). grid_effective는 숨김 여부를 빼고 24열로 셈.

### 4-5. 시트 0 (P4 spdBase, spdUser)

| 필드 | 헤더 원문 | 179~188행 정의 | 197~206행 정의 |
|---|---|---|---|
| COLUMN_NAME | ColumnName | Text | Text |
| LARGE_CLASS_LABEL_NAME | LargeClass | Text | Text |
| SMALL_CLASS_LABEL_NAME | SmallClass | Text | Text |
| COLUMN_LABEL_NAME | Column \|\| Measure | Text | Text, Locked(208행) |
| SORT_METHOD_CODE | Sort | Text | Text |
| SORT_ORDER_NO | Seq | Num | Num |
| USER_SORT_METHOD_CODE | Sort | Text | Combo, 편집 가능 배경색(209행) |
| SUB_TOTAL_FLAG | Sub Total | Check | Check, 편집 가능 배경색(209행) |
| USER_SELECTABLE_FLAG | USER_SELECTABLE_FLAG | Text | Text |

179~188행 정의는 190행에서 시트 전체 Locked=true. 208~209행이 spdUser.Sheets[0]를 읽으므로 197~206행 정의가 spdUser임. 179~188행 대상 Spread는 확인 필요.

## 5. 시트 연결 규칙

| 시트 | 연결 규칙 | 메타 열 생성 | 코드 보정 |
|---|---|---|---|
| Pack Biz | META+코드연결 | CreateSheetHeaderColumn F1 280/284/304행 | SetSpreadHeaderSpan, SetSpreadColumn, CellDoubleClick |
| Cell Biz | META+코드연결 | 같음 | 같음 |
| ItemPopup | META+코드연결 | SSP0046_GET_COMMON_SPREAD_TITLE 결과 | 확인 필요 |
| ProjectPopup | META+코드연결 | SSP0046_GET_COMMON_SPREAD_TITLE_EX 결과 | 확인 필요 |
| BOD Item Master | 코드 하드코딩 전용 | 없음 | AddTextColumn 24개 |
| 0 | 코드 하드코딩 전용 | 없음 | InitSheet 9열 2벌 |

CreateSheetHeaderColumn이 읽는 메타 컬럼: CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, LARGE_CLASS_LABEL_NAME, PROGRAM_ID, SHEET_NAME, SMALL_CLASS_LABEL_NAME, UPPERCASE_APPLY_FLAG, VALID_YN.

=== FILE: oracle_migration.md ===
# SSP0046 Oracle 전환 분석

## 1. 호출 SP 인벤토리

| SP | 호출 위치 | 구분 | 참조 테이블 | 임시 테이블 | 함수, 하위 EXEC | 난이도 | 근거 |
|---|---|---|---|---|---|---|---|
| SSP0046_GET_SHIPMENT_REQUEST | F1 FindData 624 | 조회 | 23개. TB_FX_USER, SCM_MST_TITLESET_USER, SCM_MST_SHEET_MEASURE, DM_PLN_SHIPMENT_REQ, SCM_MST_SITE, SCM_MST_ITEM_SN, SCM_MST_SSO_DEPT_INFO, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_PLAN_VERSION_V, SCP_MST_BOD_N_V, SCP_PLN_SHIPMENT_PLAN_PEGGING, SCP_PLN_SHIPMENT_PLAN, SCM_SYS_CALENDAR_M, SCP_MST_BOD_V, DM_PLN_MKT_FCST, SSP_ANL_SHIP_CONFIRM, SCM_DNM_CELL_INHOUSE_PLAN_SN, SSP_DNM_FP_PLAN_FROZEN, SCP_ANL_PRODUCTION_PLAN, SSP_DNM_STOCK_C, SCM_MST_LOCATION, SCP_MST_FINAL_ITEM, SSP_DNM_ESS_PACKER_STOCK_V | 9개. #TBL_LOC, #TBLDYNAMIC_MEASURE, #TBLDYNAMIC_SHIP_REQ, #TBLDYNAMIC_PLAN, #TBLDYNAMIC_SHIP_ROW, #TBLDYNAMIC_CAL_QTY, #TMP_SCP_ANL_SHIPMENT_PLAN_FG, #TBLDYNAMIC_REQUESTOR, #TBLDYNAMIC_SHIP_PIVOT | STRING_SPLIT, FN_GET_SSP_ETD_DATE, FN_GET_ANL_SHIP_FROZEN_DAY_CNT, FN_NEXT_DAY. 동적 SQL 있음 | 상 | 테이블 23개, 임시 테이블 9개, 동적 피벗, 조회 SP 안 INSERT |
| SSP0046_SAVE_SHIPMENT_REQUEST | F1 SaveData 913 | 저장 | SCP_MST_BOD_N_V, DM_PLN_SHIPMENT_REQ(SELECT, INSERT), DM_PLN_SHIPMENT_REQ_H(INSERT), SCM_SYS_LOG_BATCH(INSERT) | #TBLDYNAMIC_SSP0046_SHPIMENTREQ | EXEC PR_SCM_SYS_LOG_BATCH, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | 중 | 문자열 배열 분해 함수 2개, 임시 테이블 1개, 이력 테이블 INSERT |
| SSP0046_GET_SPREAD_TITLE | F1 GetSpdTitle 2276 | Grid 머리글 | SCM_MST_SHEET_COLUMNS, SCM_SYS_CALENDAR_M | 없음 | STRING_SPLIT | 중 | 날짜 열 생성, STRING_SPLIT |
| SSP0046_GET_BUCKET_TYPE_CODE | F1 GetBucketType 2293 | 콤보 | SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | 없음 | 하 | 단일 테이블 |
| SSP0046_GET_BIZ_TYPE_BY_DIVISION | F1 GetBizTypebyDivision 2305 | 콤보 | 확인 필요 | 확인 필요 | 확인 필요 | 판정 불가 | DB에 SP 없음, 진입점 미연결 |
| SSP0002_GET_USER_INFO_LIST | F1 GetSSPUserCheck 2339 | 권한 확인 | SCM_MST_SSO_DEPT_INFO, TB_FX_GROUPINFO, TB_FX_USERGROUPINFO, TB_FX_USER, TB_FX_USERGROUPAUTHEXTENTION | 없음 | 없음 | 하 | 조회 테이블 5개, 특수 구문 없음 |
| SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP | P1 FindData 297 | 팝업 조회 | SCP_MST_BOD_V, SCP_MST_BOD_ITEM, SCP_MST_BOD, SCM_MST_SITE, SCP_MST_DISTRIBUTION_ROUTE, SCM_MST_SSO_DEPT_INFO | 없음 | 없음 | 하 | 조회 테이블 6개, 특수 구문 없음 |
| SSP0046_GET_ITEM_BY_DIVISION_POPUPEx | P2 FindData 386 | 팝업 조회 | SCM_MST_DIVISION, SCM_MST_SITE_ITEM, SCM_MST_PROJECT, SCM_MST_SITE, DM_MST_ITEM_SINGLE_V, SCM_MST_SSO_DEPT_INFO, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN | 없음 | UF_FX_STRING_SPLITFORIN, UF_FX_STRING_SPLIT, SPLIT 참조 | 중 | 문자열 분해 함수 2개 |
| SSP0046_GET_COMMON_SPREAD_TITLE | P2 GetSpdTitle 481 | Grid 머리글 | SCM_MST_TITLESET_USER, SCM_MST_SHEET_COLUMNS | 없음 | FN_GET_DIVISION_YN, STRING_SPLIT | 중 | STRING_SPLIT |
| SSP0046_GET_DIVISION | P2 559, P3 534 | 콤보 | 확인 필요 | 확인 필요 | 확인 필요 | 판정 불가 | DB에 SP 없음, 진입점 미연결 |
| SSP0046_GET_SITE_BY_DIVISION | P2 GetDivisionbyScmSite 573 | 콤보 | SCM_MST_SITE | 없음 | XML VALUE, NODES | 중 | XML 파라미터 분해 |
| SSP0046_GET_TEAM_BY_DIVISION | P2 590, P3 547 | 콤보 | SCM_MST_SITE, SCM_MST_SSO_DEPT_INFO | 없음 | XML VALUE, NODES | 중 | XML 파라미터 분해, 진입점 미연결 |
| SSP0046_GET_CUSTOMER_BY_DIVISION | P2 604, P3 561 | 콤보 | SCM_MST_SITE, SCM_MST_SSO_DEPT_INFO | 없음 | XML VALUE, NODES | 중 | XML 파라미터 분해, 진입점 미연결 |
| SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX | P3 FindData 368 | 팝업 조회 | SCM_MST_PROJECT, SCM_MST_DIVISION, SCM_MST_SITE_ITEM, SCM_MST_SITE, SCM_MST_SSO_DEPT_INFO, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | UF_FX_STRING_SPLITFORIN, UF_FX_STRING_SPLIT, SPLIT 참조 | 중 | 문자열 분해 함수 2개 |
| SSP0046_GET_COMMON_SPREAD_TITLE_EX | P3 GetSpdTitle 452 | Grid 머리글 | SCM_MST_TITLESET_USER, SCM_MST_SHEET_COLUMNS | 없음 | 없음 | 하 | 조회 테이블 2개 |
| SSP0046_GET_TITLESET_POPUP | P4 GetTitleSet 243 | 열 설정 조회 | SCM_MST_SHEET_COLUMNS, SCM_MST_TITLESET_USER(SELECT, INSERT), SCM_MST_SHEET_MEASURE | 없음 | EXEC SCM0002_SET_DEFAULT_TITLESET_POPUP, FN_SCM_SYS_NVL, STRING_SPLIT | 중 | 하위 SP 1개, STRING_SPLIT, 조회 중 INSERT |
| SSP0046_SET_TITLESET_POPUP | P4 SaveTitleSet 509 | 열 설정 저장 | SCM_MST_TITLESET_USER(DELETE, INSERT, SELECT), SCM_MST_SHEET_COLUMNS, SCM_SYS_LOG_BATCH(INSERT) | 없음 | EXEC PR_SCM_SYS_LOG_BATCH, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | 중 | 삭제 후 재등록, 문자열 배열 분해 함수 2개 |

SP 17개. 난이도는 Fact Pack의 참조 객체 수, 임시 테이블, 동적 SQL, MSSQL 전용 구문 유무로만 매김.

## 2. EXEC 체인

| 상위 SP | 하위 객체 |
|---|---|
| SSP0046_GET_TITLESET_POPUP | SCM0002_SET_DEFAULT_TITLESET_POPUP |
| SSP0046_SAVE_SHIPMENT_REQUEST | PR_SCM_SYS_LOG_BATCH |
| SSP0046_SET_TITLESET_POPUP | PR_SCM_SYS_LOG_BATCH |
| SSP0046_GET_SHIPMENT_REQUEST | DYNAMIC@SSP0046_GET_SHIPMENT_REQUEST (동적 SQL) |

## 3. 공통코드 분기 (CommonData.CommonDataList)

| code | 호출 위치 | SP | 참조 테이블 |
|---|---|---|---|
| MyDivision | F1 201, P2 223, P3 219 | UP_FX_GetCommonDataList | SCM_MST_DIVISION, TB_FX_USERGROUPAUTHEXTENTION |
| Measure | F1 232, 597, 1021 | UP_FX_GetCommonDataList | SCM_MST_SHEET_MEASURE, DM_MST_CUSTOMER_FCST |
| FCST_TYPE | F1 1018 | UP_FX_GetCommonDataList, UP_FX_GETCOMMONDATALIST_DM | SCM_ADM_LOOKUP_MASTER_DETAIL |
| MktFcstEditMeasure | F1 1211 | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_SITE, DM_MST_CUSTOMER_FCST |
| DefaultBucketDay | F1 1771, 1833 | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER_DETAIL |
| EndCustomerByDivision40 | P2 241 | UP_FX_GetCommonDataList | SCM_MST_SITE_ITEM, SCM_MST_SSO_USER_INFO, SCM_MST_SSO_DEPT_INFO, SCM_ADM_LOOKUP_MASTER_DETAIL. STRING_SPLIT 참조 |

FCST_TYPE은 UP_FX_GetCommonDataList, UP_FX_GETCOMMONDATALIST_DM 두 SP에 분기가 있음. SSP0046이 어느 SP를 타는지 확인 필요.

## 4. FoxQuery 미등록, DB 미존재

| 값 | 위치 | 상태 | 조치 |
|---|---|---|---|
| SSP.SSP0046__GET_SITE_BY_DIVISION | P3 GetScmSitebyDivision 576 | NOT_IN_FOXQUERY, DB에도 없음 | 진입점 미연결. 이관 제외 여부 확인 필요 |
| SSP0046_GET_DIVISION | P2 559, P3 534 | FoxQuery MATCH, DB에 SP 없음 | 진입점 미연결. 이관 제외 여부 확인 필요 |
| SSP0046_GET_BIZ_TYPE_BY_DIVISION | F1 2305 | FoxQuery MATCH, DB에 SP 없음 | 진입점 미연결. 이관 제외 여부 확인 필요 |

주석 처리된 호출 5건(DM_H.SCM0002_GET_ITEM_BY_DIVISION_POPUPEx, DM_H.DM0000_GET_COMMON_SPREAD_TITLE, DM.Get_Division 2건, SCM.SCM0002_GET_TITLESET_POPUP)은 주석 처리됨. 전환 대상 아님.

## 5. Oracle 전환 확인 포인트

| 번호 | 대상 SP | 항목 | 내용 |
|---|---|---|---|
| 1 | SSP0046_GET_SPREAD_TITLE, SSP0046_GET_COMMON_SPREAD_TITLE, SSP0046_GET_TITLESET_POPUP, SSP0046_GET_SHIPMENT_REQUEST, UP_FX_GetCommonDataList | STRING_SPLIT | MSSQL 전용 함수 잔존 금지 대상. Oracle 분해 함수로 바꿈 |
| 2 | SSP0046_GET_SITE_BY_DIVISION, SSP0046_GET_TEAM_BY_DIVISION, SSP0046_GET_CUSTOMER_BY_DIVISION | XML .nodes(), .value() | XMLTABLE 또는 문자열 파라미터로 바꿈. 입력 형식 확인 필요 |
| 3 | SSP0046_GET_SHIPMENT_REQUEST | 임시 테이블 9개 | GTT 또는 WITH 절로 바꿈 |
| 4 | SSP0046_GET_SHIPMENT_REQUEST | 동적 피벗 SQL | 날짜 열 수만큼 SELECT 열이 늘어남. Bucket DAILY 기간별 열 수와 Oracle 열 1000개 한도 대조 필요 |
| 5 | SSP0046_GET_SHIPMENT_REQUEST | SCM_MST_TITLESET_USER INSERT | 조회 SP에서 쓰기 발생. INSERT 조건 확인 필요 |
| 6 | SSP0046_GET_SHIPMENT_REQUEST | UPDATE A, DELETE A, UPDATE TOT | 별칭 대상 UPDATE, DELETE. Oracle MERGE 또는 서브쿼리 UPDATE로 바꿈 |
| 7 | SSP0046_SAVE_SHIPMENT_REQUEST, SSP0046_SET_TITLESET_POPUP | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | 배열 문자열 분해 함수 Oracle 존재 여부 확인 필요 |
| 8 | SSP0046_SAVE_SHIPMENT_REQUEST | DM_PLN_SHIPMENT_REQ, DM_PLN_SHIPMENT_REQ_H | 본 테이블, 이력 테이블 INSERT 순서와 NOT NULL 컬럼 확인 필요 |
| 9 | SSP0046_GET_SHIPMENT_REQUEST | FN_GET_SSP_ETD_DATE, FN_GET_ANL_SHIP_FROZEN_DAY_CNT, FN_NEXT_DAY | Oracle 함수 존재 여부 확인 필요 |
| 10 | SSP0046_GET_COMMON_SPREAD_TITLE | FN_GET_DIVISION_YN | Oracle 함수 존재 여부 확인 필요 |
| 11 | SSP0046_GET_TITLESET_POPUP | FN_SCM_SYS_NVL, SCM0002_SET_DEFAULT_TITLESET_POPUP | Oracle 객체 존재 여부 확인 필요 |
| 12 | SSP0046_GET_ITEM_BY_DIVISION_POPUPEx, SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX | UF_FX_STRING_SPLITFORIN, UF_FX_STRING_SPLIT | Oracle 함수 존재 여부 확인 필요 |
| 13 | SSP0046_GET_SHIPMENT_REQUEST, SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP | 뷰 SCP_PLAN_VERSION_V, SCP_MST_BOD_N_V, SCP_MST_BOD_V, SSP_DNM_ESS_PACKER_STOCK_V, DM_MST_ITEM_SINGLE_V | Oracle 뷰 존재 여부 확인 필요 |

## 6. 메타 테이블 이관 대상

| 메타 테이블 | SSP0046 행 수 |
|---|---:|
| SCM_MST_SHEET_COLUMNS | 61 |
| SCM_MST_SHEET_MEASURE | 23 |
| SCM_MST_TITLESET_USER | 304 |
| TB_FX_GroupMenuAuth | 13 |
| TB_FX_MenuItemInfo | 1 |
| TB_FX_ProgramInfo | 1 |
| TB_FX_SearchCondition | 91 |
| TB_FX_Favorite | 22 |
| SCM_ADM_DB_SCRIPT_BACKUP | 113 |

SCM_MST_SHEET_COLUMNS 61행은 Pack Biz 16, Cell Biz 16, ItemPopup 16, ProjectPopup 13 합계와 일치함.

=== FILE: tobe_design.md ===
# SSP0046 TO-BE 설계 입력

## 1. 조회조건

| 라벨 원문 | AS-IS 컨트롤 | 입력 형태 | 데이터 출처 | 비고 |
|---|---|---|---|---|
| Division | cboDivision | 단일 선택 | biz:CommonData.CommonDataList [code=MyDivision] | 변경 시 Grid 머리글 다시 만듦 |
| Bucket | cboBucketType | 단일 선택 | SSP0046_GET_BUCKET_TYPE_CODE | DAILY, WEEKLY, MONTHLY. 변경 시 열 표시 바꾸고 EditButton 호출 |
| Period | drpPeriod | 기간 | 없음 | Enabled=false. 기본값 산정 확인 필요 |
| Plant Site | clbPlantSite | 다중 선택 | 확인 필요 | |
| Sales Site | clbSalesSite | 다중 선택 | 확인 필요 | |
| Team | clbTeam | 다중 선택 | 확인 필요 | 변경 이벤트 있음 |
| End Customer | clbCustomer | 다중 선택 | 확인 필요 | 변경 이벤트 있음 |
| Project | txtProject, btnProject | 여러 값 입력 + 팝업 | 팝업 연결 확인 필요 | |
| Model | txtItemId, btnItemId | 여러 값 입력 + 팝업 | 팝업 연결 확인 필요 | |
| Item Type | lblItemType | 확인 필요 | 확인 필요 | 연결 컨트롤 확인 필요 |
| Sum | chkSum | 체크 | 없음 | 합계 열 M_, W_ 표시 |

조회조건 저장 메타 TB_FX_SearchCondition 91행 있음.

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 진입점 | 호출 SP, 코드 | API 후보 |
|---|---|---|---|
| 화면 열기 | Form_Load > InitControls, CreateSpread | MyDivision, Measure 공통코드, SSP0046_GET_BUCKET_TYPE_CODE, SSP0046_GET_SPREAD_TITLE | 초기 콤보 조회 1건, 머리글 조회 1건 |
| 조회 | FindButton > FindData | Measure 공통코드, SSP0046_GET_SHIPMENT_REQUEST, SSP0046_GET_SPREAD_TITLE | 메인 조회 1건, 머리글 조회 1건 |
| 저장 | SaveButton > SaveData | SSP0046_SAVE_SHIPMENT_REQUEST, 이어서 FindData | 저장 1건, 저장 뒤 재조회 |
| 행 추가 | InsertButton > InsertRow | FCST_TYPE, Measure 공통코드 | 행 콤보 조회. 시트 잠금 아닐 때만 실행 |
| 편집 | EditButton > GetSSPUserCheck | SSP0002_GET_USER_INFO_LIST | 사용자 권한 조회 1건 |
| Division 변경 | cboDivision_SelectedIndexChanged | SSP0046_GET_SPREAD_TITLE | 머리글 재조회 |
| Bucket 변경 | cboBucketType_SelectedIndexChanged | SSP0002_GET_USER_INFO_LIST | 열 표시 전환은 화면 처리 |
| Measure 버튼 | btnMeasure_Click | SSP0046_GET_SPREAD_TITLE | 머리글 재조회 |
| Grid 콤보 변경 | spdMain_ComboSelChange | MktFcstEditMeasure 공통코드, UserSiteByEndCustomer 계열 | 행 단위 콤보 조회 |
| Grid 값 변경 | spdMain_Changed | DefaultBucketDay 공통코드 | 공통코드 조회 |
| 머리글 더블클릭 | spdMain_CellDoubleClick | 없음 | 화면 처리 |
| Project 팝업 | P3 Form_Load, FindData | MyDivision 공통코드, SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX, SSP0046_GET_COMMON_SPREAD_TITLE_EX | 팝업 조회 |
| Model 팝업 | P2 Form_Load, FindData | MyDivision, EndCustomerByDivision40 공통코드, SSP0046_GET_ITEM_BY_DIVISION_POPUPEx, SSP0046_GET_COMMON_SPREAD_TITLE, SSP0046_GET_SITE_BY_DIVISION | 팝업 조회 |
| BOD Item 팝업 | P1 Form_Load, FindData | SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP | 팝업 조회 |
| 열 설정 팝업 열기 | P4 .ctor > GetTitleSet | SSP0046_GET_TITLESET_POPUP | 열 설정 조회 |
| 열 설정 저장 | P4 usrButtonList1 > SaveTitleSet | SSP0046_SET_TITLESET_POPUP | 열 설정 저장 |

진입점 미연결 메서드 7개가 호출하는 SSP0046_GET_DIVISION, SSP0046_GET_TEAM_BY_DIVISION, SSP0046_GET_CUSTOMER_BY_DIVISION, SSP0046__GET_SITE_BY_DIVISION, SSP0046_GET_BIZ_TYPE_BY_DIVISION은 API 후보에서 뺌. 제외 확정은 확인 필요.

## 3. Division별 Grid 변형

| Division | Pack Biz, Cell Biz | ItemPopup | ProjectPopup | Measure 메타 |
|---|---|---|---|---|
| 81, 81_HM, 81_ST, 81_UC, 82 | 표시 13열 | 13열 | 10열 | Cell Biz 12건, Pack Biz 10건 |
| 81_HD | 표시 13열 | 13열 | 10열 | 없음 |
| 40, 81_HG, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 메타 없음 | 13열 | 10열 | 없음 |

- 메타 없는 8개 division에서 메인 Grid 동작은 확인 필요
- 날짜 열 수는 SSP0046_GET_SPREAD_TITLE 결과에 따라 바뀜
- BOD Item Master(표시 15열), 시트 0(9열)은 division 차이 없음

## 4. 권한 (C/R/U/D) 관련 사실

| 구분 | 사실 |
|---|---|
| R | FindButton 재정의 있음 |
| C | InsertButton 재정의 있음. InsertRow는 siMain.IsLock(SheetName) == false 조건에서만 행 추가함 |
| U | SaveButton, EditButton 재정의 있음. EditButton이 SSP0002_GET_USER_INFO_LIST로 사용자 그룹 확인함 |
| D | DeleteButton 재정의 사실 없음. 확인 필요 |
| 메뉴 권한 메타 | TB_FX_GroupMenuAuth 13행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 |
| Division 권한 | MyDivision 공통코드가 TB_FX_USERGROUPAUTHEXTENTION 참조함 |
| Site 권한 | FROM_SITE 콤보가 Data.UserSiteByEndCustomer 또는 Data.UserSiteByEndCustomerAuth 사용. 선택 조건 확인 필요 |
| 사용자 그룹 | NowGroupID를 F1 13곳, P2 5곳, P3 4곳에서 읽음 |
| 잠금 열 | BOD Item Master에 LOCK 열 있음(숨김) |

## 5. 미확정 사항

| 번호 | 항목 |
|---|---|
| 1 | 메인 화면에서 P1~P4 팝업 여는 위치 |
| 2 | Plant Site, Sales Site, Team, End Customer 조회조건 데이터 출처 |
| 3 | Item Type 조회조건 컨트롤, layoutControlItem6, layoutControlItem7, chkETC 연결 |
| 4 | Period 라벨, 기본 기간 산정 방식 |
| 5 | 진입점 미연결 메서드 7개, DB 미존재 SP 3개 이관 제외 여부 |
| 6 | 메타 없는 division 8개의 메인 Grid 동작 |
| 7 | Bucket DAILY 분기 W_ 열 최종 표시값 |
| 8 | MEASURE, FROM_SITE 콤보 데이터 선택 조건 |
| 9 | DeleteButton 유무 |
| 10 | SSP0046_GET_SHIPMENT_REQUEST의 SCM_MST_TITLESET_USER INSERT 조건 |
| 11 | P4 시트 0 179~188행 정의 대상 Spread, splMain 분할 값 |
| 12 | spdMain_TopChange, spdMain_KeyUp 본문 동작 |
| 13 | SaveButton:587 SaveData가 PersonalSettingPopup.SaveData로 해석된 건 |

# SSP0046 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.
> ⚠ .sln 미등록 전용 프로젝트(current 로 취급 · files.csv sln_registered=N): 06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.UIL.csproj

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.UIL.csproj | 37 |
| current | 06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\Properties\Resources.Designer.cs | 06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.UIL.csproj | 64 |
| current | 06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\Properties\Settings.Designer.cs | 06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.UIL.csproj | 27 |
| current | 06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs | 06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.UIL.csproj | 2358 |
| current | 06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs | 06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.UIL.csproj | 1133 |
| shared | 06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs | 06.UIL\GSCM.SSP.Plan.UIL\GSCM.SSP.Plan.UIL.csproj | 354 |
| shared | 06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.Designer.cs | 06.UIL\GSCM.SSP.Plan.UIL\GSCM.SSP.Plan.UIL.csproj | 289 |
| shared | 06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.cs | 06.UIL\GSCM.SSP.Plan.UIL\GSCM.SSP.Plan.UIL.csproj | 622 |
| shared | 06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.Designer.cs | 06.UIL\GSCM.SSP.Plan.UIL\GSCM.SSP.Plan.UIL.csproj | 608 |
| shared | 06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.cs | 06.UIL\GSCM.SSP.Plan.UIL\GSCM.SSP.Plan.UIL.csproj | 600 |
| shared | 06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.Designer.cs | 06.UIL\GSCM.SSP.Plan.UIL\GSCM.SSP.Plan.UIL.csproj | 629 |
| shared | 06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs | 06.UIL\GSCM.SSP.Plan.UIL\GSCM.SSP.Plan.UIL.csproj | 665 |
| shared | 06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.Designer.cs | 06.UIL\GSCM.SSP.Plan.UIL\GSCM.SSP.Plan.UIL.csproj | 303 |
| legacy | 06.UIL\GSCM.SSP.Plan.UIL\SSP0046_ShipmentRequest.cs | 06.UIL\GSCM.SSP.Plan.UIL\GSCM.SSP.Plan.UIL.csproj | 2350 |
| legacy | 06.UIL\GSCM.SSP.Plan.UIL\SSP0046_ShipmentRequest.Designer.cs | 06.UIL\GSCM.SSP.Plan.UIL\GSCM.SSP.Plan.UIL.csproj | 1129 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| ctor:.ctor | .ctor > GetTitleSet | 243 | SSP.SSP0046_GET_TITLESET_POPUP | MATCH | SP SSP0046_GET_TITLESET_POPUP |
| event:dsdmCell.Changed | spdMain_Changed | 1771 | biz:CommonData.CommonDataList [code=DefaultBucketDay] | BIZ_MATCH |  |
| event:dsdmCell.Changed | spdMain_Changed | 1833 | biz:CommonData.CommonDataList [code=DefaultBucketDay] | BIZ_MATCH |  |
| event:dsdmPack.Changed | spdMain_Changed | 1771 | biz:CommonData.CommonDataList [code=DefaultBucketDay] | BIZ_MATCH |  |
| event:dsdmPack.Changed | spdMain_Changed | 1833 | biz:CommonData.CommonDataList [code=DefaultBucketDay] | BIZ_MATCH |  |
| button:EditButton | EditButton > GetSSPUserCheck | 2339 | SSP.SSP0002_GET_USER_INFO_LIST | MATCH | SP SSP0002_GET_USER_INFO_LIST |
| button:FindButton | FindButton > FindData | 297 | SSP.SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP | MATCH | SP SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP |
| button:FindButton | FindButton > FindData | 368 | SSP.SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX | MATCH | SP SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX |
| button:FindButton | FindButton > FindData | 386 | SSP.SSP0046_GET_ITEM_BY_DIVISION_POPUPEx | MATCH | SP SSP0046_GET_ITEM_BY_DIVISION_POPUPEx |
| button:FindButton | FindButton > FindData > InitSpread > GetSpdTitle | 452 | SSP.SSP0046_GET_COMMON_SPREAD_TITLE_EX | MATCH | SP SSP0046_GET_COMMON_SPREAD_TITLE_EX |
| button:FindButton | FindButton > FindData > InitSpread > GetSpdTitle | 481 | SSP.SSP0046_GET_COMMON_SPREAD_TITLE | MATCH | SP SSP0046_GET_COMMON_SPREAD_TITLE |
| button:FindButton | FindButton > FindData | 597 | biz:CommonData.CommonDataList [code=Measure] | BIZ_MATCH |  |
| button:FindButton | FindButton > FindData | 624 | SSP.SSP0046_GET_SHIPMENT_REQUEST | MATCH | SP SSP0046_GET_SHIPMENT_REQUEST |
| button:FindButton | FindButton > FindData > InitSpread > GetSpdTitle | 2276 | SSP.SSP0046_GET_SPREAD_TITLE | MATCH | SP SSP0046_GET_SPREAD_TITLE |
| button:InsertButton | InsertButton > InsertRow | 1018 | biz:CommonData.CommonDataList [code=FCST_TYPE] | BIZ_MATCH |  |
| button:InsertButton | InsertButton > InsertRow | 1021 | biz:CommonData.CommonDataList [code=Measure] | BIZ_MATCH |  |
| button:SaveButton | SaveButton > SaveData > FindData | 597 | biz:CommonData.CommonDataList [code=Measure] | BIZ_MATCH |  |
| button:SaveButton | SaveButton > SaveData > FindData | 624 | SSP.SSP0046_GET_SHIPMENT_REQUEST | MATCH | SP SSP0046_GET_SHIPMENT_REQUEST |
| button:SaveButton | SaveButton > SaveData | 913 | SSP.SSP0046_SAVE_SHIPMENT_REQUEST | MATCH | SP SSP0046_SAVE_SHIPMENT_REQUEST |
| button:SaveButton | SaveButton > SaveData > FindData > InitSpread > GetSpdTitle | 2276 | SSP.SSP0046_GET_SPREAD_TITLE | MATCH | SP SSP0046_GET_SPREAD_TITLE |
| event:this.btnButtonList.UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected > FindData | 368 | SSP.SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX | MATCH | SP SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX |
| event:this.btnButtonList.UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected > FindData | 386 | SSP.SSP0046_GET_ITEM_BY_DIVISION_POPUPEx | MATCH | SP SSP0046_GET_ITEM_BY_DIVISION_POPUPEx |
| event:this.btnButtonList.UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected > FindData > InitSpread > GetSpdTitle | 452 | SSP.SSP0046_GET_COMMON_SPREAD_TITLE_EX | MATCH | SP SSP0046_GET_COMMON_SPREAD_TITLE_EX |
| event:this.btnButtonList.UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected > FindData > InitSpread > GetSpdTitle | 481 | SSP.SSP0046_GET_COMMON_SPREAD_TITLE | MATCH | SP SSP0046_GET_COMMON_SPREAD_TITLE |
| event:this.btnColumn.Click | btnColumn_Click > InitSpread > GetSpdTitle | 2276 | SSP.SSP0046_GET_SPREAD_TITLE | MATCH | SP SSP0046_GET_SPREAD_TITLE |
| event:this.btnMeasure.Click | btnMeasure_Click > InitSpread > GetSpdTitle | 2276 | SSP.SSP0046_GET_SPREAD_TITLE | MATCH | SP SSP0046_GET_SPREAD_TITLE |
| event:this.cboBucketType.SelectedIndexChanged | cboBucketType_SelectedIndexChanged > EditButton > GetSSPUserCheck | 2339 | SSP.SSP0002_GET_USER_INFO_LIST | MATCH | SP SSP0002_GET_USER_INFO_LIST |
| event:this.cboDivision.SelectedIndexChanged | cboDivision_SelectedIndexChanged > InitSpread > GetSpdTitle | 2276 | SSP.SSP0046_GET_SPREAD_TITLE | MATCH | SP SSP0046_GET_SPREAD_TITLE |
| event:this.clbDivision.SelectedIndexChanged | clbDivision_SelectedIndexChanged > GetDivisionbyScmSite | 573 | SSP.SSP0046_GET_SITE_BY_DIVISION | MATCH | SP SSP0046_GET_SITE_BY_DIVISION |
| event:this.Load | Form_Load > InitControls | 201 | biz:CommonData.CommonDataList [code=MyDivision] | BIZ_MATCH |  |
| event:this.Load | Form_Load > InitControls | 219 | biz:CommonData.CommonDataList [code=MyDivision] | BIZ_MATCH |  |
| event:this.Load | Form_Load > InitControls | 223 | biz:CommonData.CommonDataList [code=MyDivision] | BIZ_MATCH |  |
| event:this.Load | Form_Load > InitControls | 232 | biz:CommonData.CommonDataList [code=Measure] | BIZ_MATCH |  |
| event:this.Load | Form_Load > InitControls | 241 | biz:CommonData.CommonDataList [code=EndCustomerByDivision40] | BIZ_MATCH |  |
| event:this.Load | Form_Load > FindData | 297 | SSP.SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP | MATCH | SP SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP |
| event:this.Load | Form_Load > FindData | 368 | SSP.SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX | MATCH | SP SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX |
| event:this.Load | Form_Load > FindData | 386 | SSP.SSP0046_GET_ITEM_BY_DIVISION_POPUPEx | MATCH | SP SSP0046_GET_ITEM_BY_DIVISION_POPUPEx |
| event:this.Load | Form_Load > FindData > InitSpread > GetSpdTitle | 452 | SSP.SSP0046_GET_COMMON_SPREAD_TITLE_EX | MATCH | SP SSP0046_GET_COMMON_SPREAD_TITLE_EX |
| event:this.Load | Form_Load > FindData > InitSpread > GetSpdTitle | 481 | SSP.SSP0046_GET_COMMON_SPREAD_TITLE | MATCH | SP SSP0046_GET_COMMON_SPREAD_TITLE |
| event:this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | 2276 | SSP.SSP0046_GET_SPREAD_TITLE | MATCH | SP SSP0046_GET_SPREAD_TITLE |
| event:this.Load | Form_Load > InitControls > GetBucketType | 2293 | SSP.SSP0046_GET_BUCKET_TYPE_CODE | MATCH | SP SSP0046_GET_BUCKET_TYPE_CODE |
| event:this.spdMain.ComboSelChange | spdMain_ComboSelChange | 1211 | biz:CommonData.CommonDataList [code=MktFcstEditMeasure] | BIZ_MATCH |  |
| event:this.txtItemID.KeyDown | txtItemID_KeyDown > FindButton > FindData | 386 | SSP.SSP0046_GET_ITEM_BY_DIVISION_POPUPEx | MATCH | SP SSP0046_GET_ITEM_BY_DIVISION_POPUPEx |
| event:this.txtItemID.KeyDown | txtItemID_KeyDown > FindButton > FindData > InitSpread > GetSpdTitle | 481 | SSP.SSP0046_GET_COMMON_SPREAD_TITLE | MATCH | SP SSP0046_GET_COMMON_SPREAD_TITLE |
| event:this.txtProject.KeyDown | txtProject_KeyDown > FindButton > FindData | 368 | SSP.SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX | MATCH | SP SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX |
| event:this.txtProject.KeyDown | txtProject_KeyDown > FindButton > FindData > InitSpread > GetSpdTitle | 452 | SSP.SSP0046_GET_COMMON_SPREAD_TITLE_EX | MATCH | SP SSP0046_GET_COMMON_SPREAD_TITLE_EX |
| event:this.usrButtonList1.UsrButtonList_Click_Detected | usrButtonList1_UsrButtonList_Click_Detected > SaveTitleSet | 509 | SSP.SSP0046_SET_TITLESET_POPUP | MATCH | SP SSP0046_SET_TITLESET_POPUP |
| unreached:(진입점 미연결) | GetDivision | 534 | SSP.SSP0046_GET_DIVISION | MATCH | SP SSP0046_GET_DIVISION |
| unreached:(진입점 미연결) | GetTeambyDivision | 547 | SSP.SSP0046_GET_TEAM_BY_DIVISION | MATCH | SP SSP0046_GET_TEAM_BY_DIVISION |
| unreached:(진입점 미연결) | GetDivision | 559 | SSP.SSP0046_GET_DIVISION | MATCH | SP SSP0046_GET_DIVISION |
| unreached:(진입점 미연결) | GetEndCustomerbyDivision | 561 | SSP.SSP0046_GET_CUSTOMER_BY_DIVISION | MATCH | SP SSP0046_GET_CUSTOMER_BY_DIVISION |
| unreached:(진입점 미연결) | GetScmSitebyDivision | 576 | SSP.SSP0046__GET_SITE_BY_DIVISION | NOT_IN_FOXQUERY |  |
| unreached:(진입점 미연결) | GetTeambyDivision | 590 | SSP.SSP0046_GET_TEAM_BY_DIVISION | MATCH | SP SSP0046_GET_TEAM_BY_DIVISION |
| unreached:(진입점 미연결) | GetEndCustomerbyDivision | 604 | SSP.SSP0046_GET_CUSTOMER_BY_DIVISION | MATCH | SP SSP0046_GET_CUSTOMER_BY_DIVISION |
| unreached:(진입점 미연결) | GetBizTypebyDivision | 2305 | SSP.SSP0046_GET_BIZ_TYPE_BY_DIVISION | MATCH | SP SSP0046_GET_BIZ_TYPE_BY_DIVISION |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| biz:CommonData.CommonDataList [code=DefaultBucketDay] | BIZ_MATCH | 2 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |
| biz:CommonData.CommonDataList [code=EndCustomerByDivision40] | BIZ_MATCH | 1 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_MST_SITE_ITEM, UP_FX_GetCommonDataList:SELECT:SCM_MST_SSO_USER_INFO, UP_FX_GetCommonDataList:SELECT:SCM_MST_SSO_DEPT_INFO, UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, UP_FX_GetCommonDataList:REF:STRING_SPLIT |
| biz:CommonData.CommonDataList [code=FCST_TYPE] | BIZ_MATCH | 1 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, UP_FX_GETCOMMONDATALIST_DM:SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |
| biz:CommonData.CommonDataList [code=Measure] | BIZ_MATCH | 3 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_MST_SHEET_MEASURE, UP_FX_GetCommonDataList:SELECT:DM_MST_CUSTOMER_FCST |
| biz:CommonData.CommonDataList [code=MktFcstEditMeasure] | BIZ_MATCH | 1 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, UP_FX_GetCommonDataList:SELECT:SCM_MST_SITE, UP_FX_GetCommonDataList:SELECT:DM_MST_CUSTOMER_FCST |
| biz:CommonData.CommonDataList [code=MyDivision] | BIZ_MATCH | 3 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_MST_DIVISION, UP_FX_GetCommonDataList:SELECT:TB_FX_USERGROUPAUTHEXTENTION |
| SSP.SSP0002_GET_USER_INFO_LIST | MATCH | 1 | SP SSP0002_GET_USER_INFO_LIST | EXEC:SSP0002_GET_USER_INFO_LIST, SELECT:SCM_MST_SSO_DEPT_INFO, SELECT:TB_FX_GROUPINFO, SELECT:TB_FX_USERGROUPINFO, SELECT:TB_FX_USER, SELECT:TB_FX_USERGROUPAUTHEXTENTION |  |
| SSP.SSP0046__GET_SITE_BY_DIVISION | NOT_IN_FOXQUERY | 1 |  |  | DB에도 없음 (폐기/오타 가능) |
| SSP.SSP0046_GET_BIZ_TYPE_BY_DIVISION | MATCH | 1 | SP SSP0046_GET_BIZ_TYPE_BY_DIVISION | EXEC:SSP0046_GET_BIZ_TYPE_BY_DIVISION | ⚠ DB에 SP 없음 |
| SSP.SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP | MATCH | 1 | SP SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP | EXEC:SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP, SELECT:SCP_MST_BOD_V, SELECT:SCP_MST_BOD_ITEM, SELECT:SCP_MST_BOD, SELECT:SCM_MST_SITE, SELECT:SCP_MST_DISTRIBUTION_ROUTE, SELECT:SCM_MST_SSO_DEPT_INFO |  |
| SSP.SSP0046_GET_BUCKET_TYPE_CODE | MATCH | 1 | SP SSP0046_GET_BUCKET_TYPE_CODE | EXEC:SSP0046_GET_BUCKET_TYPE_CODE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |  |
| SSP.SSP0046_GET_COMMON_SPREAD_TITLE | MATCH | 1 | SP SSP0046_GET_COMMON_SPREAD_TITLE | EXEC:SSP0046_GET_COMMON_SPREAD_TITLE, SELECT:SCM_MST_TITLESET_USER, REF:FN_GET_DIVISION_YN, SELECT:SCM_MST_SHEET_COLUMNS, REF:STRING_SPLIT |  |
| SSP.SSP0046_GET_COMMON_SPREAD_TITLE_EX | MATCH | 1 | SP SSP0046_GET_COMMON_SPREAD_TITLE_EX | EXEC:SSP0046_GET_COMMON_SPREAD_TITLE_EX, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_MST_SHEET_COLUMNS |  |
| SSP.SSP0046_GET_CUSTOMER_BY_DIVISION | MATCH | 2 | SP SSP0046_GET_CUSTOMER_BY_DIVISION | EXEC:SSP0046_GET_CUSTOMER_BY_DIVISION, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SSO_DEPT_INFO, REF:VALUE, REF:NODES |  |
| SSP.SSP0046_GET_DIVISION | MATCH | 2 | SP SSP0046_GET_DIVISION | EXEC:SSP0046_GET_DIVISION | ⚠ DB에 SP 없음 |
| SSP.SSP0046_GET_ITEM_BY_DIVISION_POPUPEx | MATCH | 1 | SP SSP0046_GET_ITEM_BY_DIVISION_POPUPEx | EXEC:SSP0046_GET_ITEM_BY_DIVISION_POPUPEX, SELECT:SCM_MST_DIVISION, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_PROJECT, SELECT:SCM_MST_SITE, SELECT:DM_MST_ITEM_SINGLE_V, SELECT:SCM_MST_SSO_DEPT_INFO, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_MST_ITEM_SN, REF:UF_FX_STRING_SPLITFORIN, REF:UF_FX_STRING_SPLIT, SELECT:SPLIT |  |
| SSP.SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX | MATCH | 1 | SP SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX | EXEC:SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX, SELECT:SCM_MST_PROJECT, SELECT:SCM_MST_DIVISION, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SSO_DEPT_INFO, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, REF:UF_FX_STRING_SPLITFORIN, REF:UF_FX_STRING_SPLIT, SELECT:SPLIT |  |
| SSP.SSP0046_GET_SHIPMENT_REQUEST | MATCH | 1 | SP SSP0046_GET_SHIPMENT_REQUEST | EXEC:SSP0046_GET_SHIPMENT_REQUEST, SELECT:TB_FX_USER, CREATE:#TBL_LOC, INSERT:#TBL_LOC, CREATE:#TBLDYNAMIC_MEASURE, INSERT:#TBLDYNAMIC_MEASURE, SELECT:SCM_MST_TITLESET_USER, INSERT:SCM_MST_TITLESET_USER, SELECT:SCM_MST_SHEET_MEASURE, UPDATE:A, SELECT:#TBLDYNAMIC_MEASURE, CREATE:#TBLDYNAMIC_SHIP_REQ, CREATE:#TBLDYNAMIC_PLAN, CREATE:#TBLDYNAMIC_SHIP_ROW, CREATE:#TBLDYNAMIC_CAL_QTY, INSERT:#TBLDYNAMIC_SHIP_REQ, SELECT:DM_PLN_SHIPMENT_REQ, SELECT:SCM_MST_SITE, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_SSO_DEPT_INFO, REF:STRING_SPLIT, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCP_PLAN_VERSION_V, INSERT:#TMP_SCP_ANL_SHIPMENT_PLAN_FG, SELECT:SCP_MST_BOD_N_V, SELECT:SCP_PLN_SHIPMENT_PLAN_PEGGING, SELECT:SCP_PLN_SHIPMENT_PLAN, INSERT:#TBLDYNAMIC_PLAN, SELECT:#TMP_SCP_ANL_SHIPMENT_PLAN_FG, SELECT:SCM_SYS_CALENDAR_M, REF:FN_GET_SSP_ETD_DATE, SELECT:SCP_MST_BOD_V, SELECT:DM_PLN_MKT_FCST, SELECT:SSP_ANL_SHIP_CONFIRM, SELECT:SCM_DNM_CELL_INHOUSE_PLAN_SN, SELECT:#TBLDYNAMIC_SHIP_REQ, REF:FN_GET_ANL_SHIP_FROZEN_DAY_CNT, SELECT:#TBLDYNAMIC_PLAN, SELECT:SSP_DNM_FP_PLAN_FROZEN, SELECT:SCP_ANL_PRODUCTION_PLAN, REF:FN_NEXT_DAY, INSERT:#TBLDYNAMIC_SHIP_ROW, SELECT:SSP_DNM_STOCK_C, SELECT:#TBLDYNAMIC_SHIP_ROW, SELECT:SCM_MST_LOCATION, SELECT:#TBL_LOC, SELECT:SCP_MST_FINAL_ITEM, SELECT:SSP_DNM_ESS_PACKER_STOCK_V, DELETE:A, INSERT:#TBLDYNAMIC_REQUESTOR, INSERT:#TBLDYNAMIC_SHIP_PIVOT, SELECT:#TBLDYNAMIC_SHIP_PIVOT, UPDATE:TOT, DYNAMIC@SSP0046_GET_SHIPMENT_REQUEST |  |
| SSP.SSP0046_GET_SITE_BY_DIVISION | MATCH | 1 | SP SSP0046_GET_SITE_BY_DIVISION | EXEC:SSP0046_GET_SITE_BY_DIVISION, SELECT:SCM_MST_SITE, REF:VALUE, REF:NODES |  |
| SSP.SSP0046_GET_SPREAD_TITLE | MATCH | 1 | SP SSP0046_GET_SPREAD_TITLE | EXEC:SSP0046_GET_SPREAD_TITLE, SELECT:SCM_MST_SHEET_COLUMNS, REF:STRING_SPLIT, SELECT:SCM_SYS_CALENDAR_M |  |
| SSP.SSP0046_GET_TEAM_BY_DIVISION | MATCH | 2 | SP SSP0046_GET_TEAM_BY_DIVISION | EXEC:SSP0046_GET_TEAM_BY_DIVISION, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SSO_DEPT_INFO, REF:VALUE, REF:NODES |  |
| SSP.SSP0046_GET_TITLESET_POPUP | MATCH | 1 | SP SSP0046_GET_TITLESET_POPUP | EXEC:SSP0046_GET_TITLESET_POPUP, EXEC:SCM0002_SET_DEFAULT_TITLESET_POPUP, REF:FN_SCM_SYS_NVL, SELECT:SCM_MST_SHEET_COLUMNS, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_MST_SHEET_MEASURE, REF:STRING_SPLIT, INSERT:SCM_MST_TITLESET_USER |  |
| SSP.SSP0046_SAVE_SHIPMENT_REQUEST | MATCH | 1 | SP SSP0046_SAVE_SHIPMENT_REQUEST | EXEC:SSP0046_SAVE_SHIPMENT_REQUEST, CREATE:#TBLDYNAMIC_SSP0046_SHPIMENTREQ, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, INSERT:#TBLDYNAMIC_SSP0046_SHPIMENTREQ, UPDATE:A, SELECT:#TBLDYNAMIC_SSP0046_SHPIMENTREQ, SELECT:SCP_MST_BOD_N_V, SELECT:DM_PLN_SHIPMENT_REQ, INSERT:DM_PLN_SHIPMENT_REQ, INSERT:DM_PLN_SHIPMENT_REQ_H, INSERT:SCM_SYS_LOG_BATCH |  |
| SSP.SSP0046_SET_TITLESET_POPUP | MATCH | 1 | SP SSP0046_SET_TITLESET_POPUP | EXEC:SSP0046_SET_TITLESET_POPUP, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, DELETE:SCM_MST_TITLESET_USER, REF:SCM_ARR_SPL_VAL, INSERT:SCM_MST_TITLESET_USER, SELECT:SCM_MST_SHEET_COLUMNS, SELECT:SCM_MST_TITLESET_USER, INSERT:SCM_SYS_LOG_BATCH |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| cboDivision_SelectedIndexChanged | UserInfoContext.Current | NowGroupID |
| clbCustomer_SelectedIndexChanged | UserInfoContext.Current | NowGroupID |
| clbTeam_SelectedIndexChanged | UserInfoContext.Current | NowGroupID |
| InitControls | UserInfoContext.Current | NowGroupID |
| InitControls | dtDivision.Rows[i] | CODE |
| InitSheet | _dtTitleSet.Rows[0] | LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME |
| InitSheet | spdUser.Sheets[0].Columns | COLUMN_LABEL_NAME, USER_SORT_METHOD_CODE, SUB_TOTAL_FLAG |
| InsertRow | UserInfoContext.Current | NowGroupID |
| ResetWidth | spdUser.ActiveSheet.Columns | SMALL_CLASS_LABEL_NAME, LARGE_CLASS_LABEL_NAME |
| SaveTitleSet | sv.Columns | COLUMN_NAME, USER_SORT_METHOD_CODE, SUB_TOTAL_FLAG |
| Set_SumValues | dsBinding.Tables[0].Columns | MEASURE |
| SetTitleSet | svSource.Columns | SUB_TOTAL_FLAG, USER_SELECTABLE_FLAG, SORT_ORDER_NO, COLUMN_NAME, LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME, COLUMN_LABEL_NAME, SORT_METHOD_CODE, USER_SORT_METHOD_CODE |
| SetTitleSet | svTarget.Columns | COLUMN_NAME, COLUMN_LABEL_NAME, SMALL_CLASS_LABEL_NAME, LARGE_CLASS_LABEL_NAME, SORT_METHOD_CODE, SORT_ORDER_NO, USER_SORT_METHOD_CODE, USER_SELECTABLE_FLAG |
| spdMain_ComboSelChange | UserInfoContext.Current | NowGroupID |
| spdUser_ButtonClicked | sv.Columns | SUB_TOTAL_FLAG |
| spdUser_RowDragMove | sv.Columns | USER_SELECTABLE_FLAG |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| OnShown | OnShown:182 | BaseForm.OnShown | NowGroupID, USER_ID |
| GetCheckedListValue | OnShown:184, InitControls:208, InitControls:214, InitControls:218, FindData:602, cboDivision_SelectedIndexChanged:1103, cboDivision_SelectedIndexChanged:1114, cboDivision_SelectedIndexChanged:1119 | CString.GetCheckedListValue | CODE |
| GetSpdTitle | InitSpread:279, InitSpread:303, InitSpread:283 | SpreadInfo.GetSpdTitle | COLUMN_NAME, SORT_ORDER_NO |
| CreateSheetHeaderColumn | InitSpread:280, InitSpread:304, InitSpread:284 | SpreadInfo.CreateSheetHeaderColumn | CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, LARGE_CLASS_LABEL_NAME, PROGRAM_ID, SHEET_NAME, SMALL_CLASS_LABEL_NAME, UPPERCASE_APPLY_FLAG, VALID_YN |
| SaveData | SaveButton:587 | PersonalSettingPopup.SaveData | DefaultGroupID, Default_GroupID, Language, TimeZone, USER_ID |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this.btnMeasure | Click | btnMeasure_Click | InitializeComponent:210 |
| this.cboDivision | SelectedIndexChanged | cboDivision_SelectedIndexChanged | InitializeComponent:245 |
| this.chkSum | CheckedChanged | chkSum_CheckedChanged | InitializeComponent:282 |
| this.btnColumn | Click | btnColumn_Click | InitializeComponent:359 |
| this.btnProject | Click | btnProject_Click | InitializeComponent:395 |
| this.btnItemId | Click | btnItemId_Click | InitializeComponent:465 |
| this.cboBucketType | SelectedIndexChanged | cboBucketType_SelectedIndexChanged | InitializeComponent:502 |
| this.clbCustomer | SelectedIndexChanged | clbCustomer_SelectedIndexChanged | InitializeComponent:657 |
| this.clbTeam | SelectedIndexChanged | clbTeam_SelectedIndexChanged | InitializeComponent:697 |
| this.spdMain | CellDoubleClick | spdMain_CellDoubleClick | InitializeComponent:982 |
| this.spdMain | ComboSelChange | spdMain_ComboSelChange | InitializeComponent:983 |
| this.spdMain | TopChange | spdMain_TopChange | InitializeComponent:984 |
| this.spdMain | KeyUp | spdMain_KeyUp | InitializeComponent:985 |
| this | Load | Form_Load | .ctor:166 |
| dsdmPack | Changed | spdMain_Changed | InitEvent:399 |
| dsdmCell | Changed | spdMain_Changed | InitEvent:402 |
| this.btnButtonList | UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected | InitializeComponent:147 |
| this.spdMain | CellDoubleClick | spdMain_CellDoubleClick | InitializeComponent:203 |
| this | Load | Form_Load | .ctor:168 |
| this.txtItemID | KeyDown | txtItemID_KeyDown | InitializeComponent:130 |
| this.clbDivision | SelectedIndexChanged | clbDivision_SelectedIndexChanged | InitializeComponent:170 |
| this.btnButtonList | UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected | InitializeComponent:264 |
| this.spdMain | CellDoubleClick | spdMain_CellDoubleClick | InitializeComponent:506 |
| this | Load | Form_Load | .ctor:151 |
| this.txtProject | KeyDown | txtProject_KeyDown | InitializeComponent:135 |
| this.btnButtonList | UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected | InitializeComponent:228 |
| this.spdMain | CellDoubleClick | spdMain_CellDoubleClick | InitializeComponent:475 |
| this | Load | Form_Load | .ctor:162 |
| this.usrButtonList1 | UsrButtonList_Click_Detected | usrButtonList1_UsrButtonList_Click_Detected | InitializeComponent:159 |
| this.spdBase | CellDoubleClick | spdBase_CellDoubleClick | InitializeComponent:190 |
| this.spdUser | RowDragMove | spdUser_RowDragMove | InitializeComponent:208 |
| this.spdUser | RowDragMoveCompleted | spdUser_RowDragMoveCompleted | InitializeComponent:209 |
| this.spdUser | CellDoubleClick | spdUser_CellDoubleClick | InitializeComponent:210 |
| this.spdUser | ButtonClicked | spdUser_ButtonClicked | InitializeComponent:211 |
| this.btnRight | Click | btnRight_Click | InitializeComponent:244 |
| this.btnLeft | Click | btnLeft_Click | InitializeComponent:254 |
| this | Load | TitleSetForm_Load | InitializeComponent:267 |
| this | SizeChanged | TitleSetForm_SizeChanged | InitializeComponent:268 |

## 6. 컨트롤 (116개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 32 | lblItemType, layoutControlItem5, layoutControlItem6, layoutControlItem2, layoutControlItem7, lblTeam, lblCustomer, Period, lblSalesSite, lblModel, lblProject, layoutControlItem3, layoutControlItem1, lblPlantSite, clbDivision … |
| EmptySpaceItem | 13 | emptySpaceItem8, emptySpaceItem1, emptySpaceItem12, emptySpaceItem2, emptySpaceItem3, emptySpaceItem6, emptySpaceItem1, emptySpaceItem2, emptySpaceItem1, emptySpaceItem1, emptySpaceItem4, emptySpaceItem5, emptySpaceItem2 |
| UsrCheckedList | 12 | clbPlantSite, clbSalesSite, clbCustomer, clbTeam, clbDivision, clbScmSite, clbTeam, clbEndCustomer, clbDivision, clbTeam, clbEndCustomer, clbSalesSite |
| LayoutControlGroup | 9 | layoutControlGroup1, layoutControlGroup2, layoutControlGroup1, layoutControlGroup2, Root, layoutControlGroup1, layoutControlGroup2, layoutControlGroup1, layoutControlGroup2 |
| UsrLayoutControl | 8 | usrLayoutControl1, usrLayoutControl2, usrLayoutControl1, usrLayoutControl2, usrLayoutControl1, usrLayoutControl2, usrLayoutControl1, usrLayoutControl2 |
| FpSpread | 6 | spdMain, spdMain, spdMain, spdMain, spdBase, spdUser |
| SheetView | 6 | spdMain_Sheet1, spdMain_Sheet1, spdMain_Sheet1, spdMain_Sheet1, spdBase_Sheet1, spdUser_Sheet1 |
| UsrButtonList | 5 | btnButtonList, btnButtonList, btnButtonList, usrButtonList2, usrButtonList1 |
| UsrConditionPanel | 4 | usrConditionPanel1, usrConditionPanel1, usrConditionPanel1, usrConditionPanel1 |
| UsrButton | 4 | btnMeasure, btnColumn, btnProject, btnItemId |
| UsrMultiLineEditor | 3 | txtProject, txtItemId, txtProject |
| Panel | 3 | pnlBottom, pnlCenter, pnlCenterButton |
| UsrCombo | 2 | cboDivision, cboBucketType |
| UsrCheckBox | 2 | chkSum, chkETC |
| TextBox | 2 | txtItemID, txtProject |
| Button | 2 | btnRight, btnLeft |
| UsrDateRangePicker | 1 | drpPeriod |
| ImageList | 1 | imageList1 |
| SplitContainer | 1 | splMain |

## 7. 확인 필요 (1건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|
| 576 | GetScmSitebyDivision | SSP.SSP0046__GET_SITE_BY_DIVISION | NOT_IN_FOXQUERY | DB에도 없음 (폐기/오타 가능) · SP 직접호출 또는 미등록 — DB 단계에서 확인 |

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 113 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 61 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.SCM_MST_SHEET_MEASURE | 23 | dbmeta_dbo_SCM_MST_SHEET_MEASURE.csv |
| dbo.SCM_MST_TITLESET_USER | 304 | dbmeta_dbo_SCM_MST_TITLESET_USER.csv |
| dbo.TB_FX_Favorite | 22 | dbmeta_dbo_TB_FX_Favorite.csv |
| dbo.TB_FX_GroupMenuAuth | 13 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| dbo.TB_FX_MenuItemInfo | 1 | dbmeta_dbo_TB_FX_MenuItemInfo.csv |
| dbo.TB_FX_ProgramInfo | 1 | dbmeta_dbo_TB_FX_ProgramInfo.csv |
| dbo.TB_FX_SearchCondition | 91 | dbmeta_dbo_TB_FX_SearchCondition.csv |

## 9. 주석/비활성 처리된 호출 (5건, 활성 집계 제외)
| 줄 | 값 | 상태 |
|---:|---|---|
| 385 | DM_H.SCM0002_GET_ITEM_BY_DIVISION_POPUPEx | commented:MATCH |
| 480 | DM_H.DM0000_GET_COMMON_SPREAD_TITLE | commented:MATCH |
| 560 | DM.Get_Division | commented:NOT_IN_FOXQUERY |
| 535 | DM.Get_Division | commented:NOT_IN_FOXQUERY |
| 242 | SCM.SCM0002_GET_TITLESET_POPUP | commented:MATCH |

## 10. Division별 Grid 정의 (메타 규칙 전개, 상세 grid_rule.csv)
규칙: DIVISION_ID 빈값=전체 / VISIBLE_FLAG·VALID_YN='Y' / USER_SELECTABLE_FLAG='N'=필수 / DEFAULT_FLAG='Y'=기본 / 그 외=선택. 셀 값은 `필수+기본/선택` 컬럼 수.

| 테이블 | 프로그램 | 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCM_MST_SHEET_COLUMNS | SSP0046 | Cell Biz | · | 13/0 | 13/0 | · | 13/0 | 13/0 | 13/0 | 13/0 | · | · | · | · | · | · |
| SCM_MST_SHEET_COLUMNS | SSP0046 | ItemPopup | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 |
| SCM_MST_SHEET_COLUMNS | SSP0046 | Pack Biz | · | 13/0 | 13/0 | · | 13/0 | 13/0 | 13/0 | 13/0 | · | · | · | · | · | · |
| SCM_MST_SHEET_COLUMNS | SSP0046 | ProjectPopup | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 |
| SCM_MST_SHEET_MEASURE | SSP0046 | Cell Biz | · | 12/0 | · | · | 12/0 | 12/0 | 12/0 | 12/0 | · | · | · | · | · | · |
| SCM_MST_SHEET_MEASURE | SSP0046 | Pack Biz | · | 10/0 | · | · | 10/0 | 10/0 | 10/0 | 10/0 | · | · | · | · | · | · |

실제 SP 실행 결과 대조: 56개 시트×division 비교, 차이 1478건 (grid_diff.csv). 날짜 컬럼 등 SP가 생성하는 컬럼은 '메타에 없음'으로 표시됩니다.

## 11. 코드로 정의된 Grid — 구성 방식: **HYBRID: META(프레임워크) + HARDCODED (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: Pack Biz, Cell Biz, BOD Item Master, ItemPopup, ProjectPopup, Base, User
- 메타 컬럼 생성 호출(프레임워크): CreateSheetHeaderColumn@InitSpread:280, CreateSheetHeaderColumn@InitSpread:304, CreateSheetHeaderColumn@InitSpread:284
- 화면이 직접 정의한 Grid 메서드(프레임워크와 이름만 같음, 내부 코드가 위 표에 전개됨): SetSpreadHeaderSpan, SetSpreadColumn, InitSheet

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| SetSpreadHeaderSpan |  | 343 | 표시/라벨 변경 | VisibleColumns | 0 |  | foreach(dr in dt.Rows) ⟫ else!("0"<= iSmallStartCol) ⟫ if(dr["COLUMN_NAME"].ToString().IndexOf("B_") > 0) |
| SetSpreadHeaderSpan |  | 354 | 표시/라벨 변경 | set:ForeColor | ForeColor = {?dr["DAY_CODE"].ToString() == "SAT"? Color.Blue : Color.Red} |  | foreach(dr in dt.Rows) ⟫ else!("0"<= iSmallStartCol) ⟫ else!(dr["COLUMN_NAME"].ToString().IndexOf("B_") > 0) ⟫ if(dr["DAY_CODE"].ToString() == "SAT"\|\| dr["DAY_CODE"].ToString() == "SUN") |
| spdMain_CellDoubleClick |  | 1228 | 표시/라벨 변경 | set:Visible | Visible = {?!siMain.ActiveSheet.Columns[iCol].Visible} |  | if(e.ColumnHeader) ⟫ if(siMain.GetColumnTag(e.Column).IndexOf("M_") == 0) ⟫ for(iCol < siMain.GetMaxColumnIndex()) ⟫ if(siMain.GetColumnTag(iCol).IndexOf("W_") == 0) |
| spdMain_CellDoubleClick |  | 1234 | 표시/라벨 변경 | set:Visible | Visible = {?!siMain.ActiveSheet.Columns[iCol].Visible} |  | if(e.ColumnHeader) ⟫ if(siMain.GetColumnTag(e.Column).IndexOf("M_") == 0) ⟫ for(iCol < siMain.GetMaxColumnIndex()) ⟫ else!(siMain.GetColumnTag(iCol).IndexOf("W_") == 0) ⟫ if(siMain.GetColumnTag(iCol).IndexOf("D_") == 0) ⟫ if(siMain.ActiveSheet.Columns[iCol].Visible) |
| spdMain_CellDoubleClick |  | 1250 | 표시/라벨 변경 | set:Visible | Visible = {?!siMain.ActiveSheet.Columns[iCol].Visible} |  | if(e.ColumnHeader) ⟫ else!(siMain.GetColumnTag(e.Column).IndexOf("M_") == 0) ⟫ if(siMain.GetColumnTag(e.Column).IndexOf("W_") == 0) ⟫ for(iCol < siMain.GetMaxColumnIndex()) ⟫ if(siMain.GetColumnTag(iCol).IndexOf("D_") == 0) |
| SetSpreadColumn |  | 2179 | 표시/라벨 변경 | set:Visible | Visible = {?true} |  | for(iCol <= siMain.GetMaxColumnIndex()) ⟫ if(cboBucketType.ControlValues == "DAILY") ⟫ if(siMain.GetColumnTag(iCol).IndexOf("D_") == 0 \|\| siMain.GetColumnTag(iCol).IndexOf("W_") == 0) |
| SetSpreadColumn |  | 2184 | 표시/라벨 변경 | set:Visible | Visible = {?chkSum.Checked} |  | for(iCol <= siMain.GetMaxColumnIndex()) ⟫ if(cboBucketType.ControlValues == "DAILY") ⟫ if(siMain.GetColumnTag(iCol).IndexOf("M_") == 0 \|\| siMain.GetColumnTag(iCol).IndexOf("W_") == 0) |
| SetSpreadColumn |  | 2191 | 표시/라벨 변경 | set:Visible | Visible = {?false} |  | for(iCol <= siMain.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == "DAILY") ⟫ if(cboBucketType.ControlValues == "WEEKLY") ⟫ if(siMain.GetColumnTag(iCol).IndexOf("D_") == 0) |
| SetSpreadColumn |  | 2195 | 표시/라벨 변경 | set:Visible | Visible = {?true} |  | for(iCol <= siMain.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == "DAILY") ⟫ if(cboBucketType.ControlValues == "WEEKLY") ⟫ else!(siMain.GetColumnTag(iCol).IndexOf("D_") == 0) ⟫ if(siMain.GetColumnTag(iCol).IndexOf("W_") == 0) |
| SetSpreadColumn |  | 2200 | 표시/라벨 변경 | set:Visible | Visible = {?chkSum.Checked} |  | for(iCol <= siMain.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == "DAILY") ⟫ if(cboBucketType.ControlValues == "WEEKLY") ⟫ if(siMain.GetColumnTag(iCol).IndexOf("M_") == 0) |
| SetSpreadColumn |  | 2207 | 표시/라벨 변경 | set:Visible | Visible = {?false} |  | for(iCol <= siMain.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == "DAILY") ⟫ else!(cboBucketType.ControlValues == "WEEKLY") ⟫ if(cboBucketType.ControlValues == "MONTHLY") ⟫ if(siMain.GetColumnTag(iCol).IndexOf("D_") == 0 \|\| siMain.GetColumnTag(iCol).IndexOf("W_") == 0) |
| SetSpreadColumn |  | 2211 | 표시/라벨 변경 | set:Visible | Visible = {?true} |  | for(iCol <= siMain.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == "DAILY") ⟫ else!(cboBucketType.ControlValues == "WEEKLY") ⟫ if(cboBucketType.ControlValues == "MONTHLY") ⟫ else!(siMain.GetColumnTag(iCol).IndexOf("D_") == 0 \|\| siMain.GetColumnTag(iCol).IndexOf("W_") == 0) ⟫ if(siMain.GetColumnTag(iCol).IndexOf("M_") == 0) |
| InitializeComponent |  | 1001 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 1002 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 1003 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 1004 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |
| InitSpread |  | 208 | 하드코딩 | AddTextColumn | LOCK | LOCK |  |
| InitSpread |  | 209 | 하드코딩 | AddTextColumn | FROM_SITE | FROM_SITE |  |
| InitSpread |  | 210 | 하드코딩 | AddTextColumn | FROM_DIVISION_ID | FROM_DIVISION_ID |  |
| InitSpread |  | 211 | 하드코딩 | AddTextColumn | From Site | FROM_SITE_NAME |  |
| InitSpread |  | 212 | 하드코딩 | AddTextColumn | TO_SITE | TO_SITE |  |
| InitSpread |  | 213 | 하드코딩 | AddTextColumn | TO_DIVISION_ID | TO_DIVISION_ID |  |
| InitSpread |  | 214 | 하드코딩 | AddTextColumn | To Site | TO_SITE_NAME |  |
| InitSpread |  | 215 | 하드코딩 | AddTextColumn | Model | ITEM_ID |  |
| InitSpread |  | 216 | 하드코딩 | AddTextColumn | Priority | PRIORITY |  |
| InitSpread |  | 217 | 하드코딩 | AddTextColumn | BOD_ID | BOD_ID |  |
| InitSpread |  | 218 | 하드코딩 | AddTextColumn | FROZEN_YYYYMMDD | FROZEN_YYYYMMDD |  |
| InitSpread |  | 219 | 하드코딩 | AddTextColumn | Incoterms | INCOTERMS |  |
| InitSpread |  | 220 | 하드코딩 | AddTextColumn | Trans Mode | TRANSPORT_MODE |  |
| InitSpread |  | 221 | 하드코딩 | AddTextColumn | BOD Item Valid | BOD_ITEM_VALID |  |
| InitSpread |  | 222 | 하드코딩 | AddTextColumn | Mon | DAYS_MON |  |
| InitSpread |  | 223 | 하드코딩 | AddTextColumn | Tue | DAYS_TUE |  |
| InitSpread |  | 224 | 하드코딩 | AddTextColumn | Wed | DAYS_WED |  |
| InitSpread |  | 225 | 하드코딩 | AddTextColumn | Thu | DAYS_THU |  |
| InitSpread |  | 226 | 하드코딩 | AddTextColumn | Fri | DAYS_FRI |  |
| InitSpread |  | 227 | 하드코딩 | AddTextColumn | Sat | DAYS_SAT |  |
| InitSpread |  | 228 | 하드코딩 | AddTextColumn | Sun | DAYS_SUN |  |
| InitSpread |  | 229 | 하드코딩 | AddTextColumn | L/T(Day) | LEAD_TIME |  |
| InitSpread |  | 230 | 하드코딩 | AddTextColumn | END_CUSTOMER | END_CUSTOMER |  |
| InitSpread |  | 231 | 하드코딩 | AddTextColumn | DEPT_NAME_KO | DEPT_NAME_KO |  |
| InitializeComponent |  | 219 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 220 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 221 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 222 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |
| InitializeComponent |  | 522 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 523 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 524 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 525 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |
| InitializeComponent |  | 491 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 492 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 493 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 494 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |
| InitSheet | 0 | 179 | 하드코딩 | AddTextColumn | ColumnName | COLUMN_NAME |  |
| InitSheet | 0 | 181 | 하드코딩 | AddTextColumn | LargeClass | LARGE_CLASS_LABEL_NAME |  |
| InitSheet | 0 | 182 | 하드코딩 | AddTextColumn | SmallClass | SMALL_CLASS_LABEL_NAME |  |
| InitSheet | 0 | 183 | 하드코딩 | AddTextColumn | Column \|\| Measure | COLUMN_LABEL_NAME |  |
| InitSheet | 0 | 184 | 하드코딩 | AddTextColumn | Sort | SORT_METHOD_CODE |  |
| InitSheet | 0 | 185 | 하드코딩 | AddNumColumn | Seq | SORT_ORDER_NO |  |
| InitSheet | 0 | 186 | 하드코딩 | AddTextColumn | Sort | USER_SORT_METHOD_CODE |  |
| InitSheet | 0 | 187 | 하드코딩 | AddCheckColumn | Sub Total | SUB_TOTAL_FLAG |  |
| InitSheet | 0 | 188 | 하드코딩 | AddTextColumn | USER_SELECTABLE_FLAG | USER_SELECTABLE_FLAG |  |
| InitSheet | 0 | 190 | 표시/라벨 변경 | set:Locked | Locked = {?true} |  |  |
| InitSheet | 0 | 197 | 하드코딩 | AddTextColumn | ColumnName | COLUMN_NAME |  |
| InitSheet | 0 | 199 | 하드코딩 | AddTextColumn | LargeClass | LARGE_CLASS_LABEL_NAME |  |
| InitSheet | 0 | 200 | 하드코딩 | AddTextColumn | SmallClass | SMALL_CLASS_LABEL_NAME |  |
| InitSheet | 0 | 201 | 하드코딩 | AddTextColumn | Column \|\| Measure | COLUMN_LABEL_NAME |  |
| InitSheet | 0 | 202 | 하드코딩 | AddTextColumn | Sort | SORT_METHOD_CODE |  |
| InitSheet | 0 | 203 | 하드코딩 | AddNumColumn | Seq | SORT_ORDER_NO |  |
| InitSheet | 0 | 204 | 하드코딩 | AddComboColumn | Sort | USER_SORT_METHOD_CODE |  |
| InitSheet | 0 | 205 | 하드코딩 | AddCheckColumn | Sub Total | SUB_TOTAL_FLAG |  |
| InitSheet | 0 | 206 | 하드코딩 | AddTextColumn | USER_SELECTABLE_FLAG | USER_SELECTABLE_FLAG |  |
| InitSheet | 0 | 208 | 표시/라벨 변경 | set:Locked | Locked = {?true} | COLUMN_LABEL_NAME |  |
| InitSheet | 0 | 209 | 표시/라벨 변경 | set:BackColor | BackColor = {?ControlColor.UnLockColor} | USER_SORT_METHOD_CODE \|\| SUB_TOTAL_FLAG |  |
| SetTitleSet | 0 | 291 | 표시/라벨 변경 | set:Value | Value = {?true} | SUB_TOTAL_FLAG | for(r < svSource.Rows.Count) ⟫ if(svSource.Cells["0", svSource.Columns["SUB_TOTAL_FLAG"].Index].Text == "Y") |
| SetTitleSet | 0 | 382 | 표시/라벨 변경 | set:Text | Text = {?sColumnName} | COLUMN_NAME | foreach(i in selectIndex.Keys) |
| SetTitleSet | 0 | 383 | 표시/라벨 변경 | set:Text | Text = {?sLabelName} | COLUMN_LABEL_NAME | foreach(i in selectIndex.Keys) |
| SetTitleSet | 0 | 384 | 표시/라벨 변경 | set:Text | Text = {?sSLabelName} | SMALL_CLASS_LABEL_NAME | foreach(i in selectIndex.Keys) |
| SetTitleSet | 0 | 385 | 표시/라벨 변경 | set:Text | Text = {?sLLabelName} | LARGE_CLASS_LABEL_NAME | foreach(i in selectIndex.Keys) |
| SetTitleSet | 0 | 386 | 표시/라벨 변경 | set:Text | Text = {?sSortMethod} | SORT_METHOD_CODE | foreach(i in selectIndex.Keys) |
| SetTitleSet | 0 | 387 | 표시/라벨 변경 | set:Text | Text = {?sSortOrderNo} | SORT_ORDER_NO | foreach(i in selectIndex.Keys) |
| SetTitleSet | 0 | 388 | 표시/라벨 변경 | set:Text | Text = {?sUSortMethod} | USER_SORT_METHOD_CODE | foreach(i in selectIndex.Keys) |
| SetTitleSet | 0 | 389 | 표시/라벨 변경 | set:Text | Text = {?sUserSelectedFlag} | USER_SELECTABLE_FLAG | foreach(i in selectIndex.Keys) |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0 | 코드 하드코딩 전용(메타 없음) | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 |
| BOD Item Master | 코드 하드코딩 전용(메타 없음) | 24 | 24 | 24 | 24 | 24 | 24 | 24 | 24 | 24 | 24 | 24 | 24 | 24 | 24 |
| Cell Biz | META+코드연결 | · | 13 | 13 | · | 13 | 13 | 13 | 13 | · | · | · | · | · | · |
| ItemPopup | META+코드연결 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 |
| Pack Biz | META+코드연결 | · | 13 | 13 | · | 13 | 13 | 13 | 13 | · | · | · | · | · | · |
| ProjectPopup | META+코드연결 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (32 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","InitControls","201","derived","biz","CommonData.CommonDataList [code=MyDivision]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.MyDivision:Type.MyDivision] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","InitControls","232","derived","biz","CommonData.CommonDataList [code=Measure]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.Measure:Type.Measure] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","FindData","597","derived","biz","CommonData.CommonDataList [code=Measure]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.Measure:Type.Measure] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","FindData","624","ctor","fox","SSP.SSP0046_GET_SHIPMENT_REQUEST","SSP.SSP0046_GET_SHIPMENT_REQUEST","MATCH","SP SSP0046_GET_SHIPMENT_REQUEST","EXEC:SSP0046_GET_SHIPMENT_REQUEST, SELECT:TB_FX_USER, CREATE:#TBL_LOC, INSERT:#TBL_LOC, CREATE:#TBLDYNAMIC_MEASURE, INSERT:#TBLDYNAMIC_MEASURE, SELECT:SCM_MST_TITLESET_USER, INSERT:SCM_MST_TITLESET_USER, SELECT:SCM_MST_SHEET_MEASURE, UPDATE:A, SELECT:#TBLDYNAMIC_MEASURE, CREATE:#TBLDYNAMIC_SHIP_REQ, CREATE:#TBLDYNAMIC_PLAN, CREATE:#TBLDYNAMIC_SHIP_ROW, CREATE:#TBLDYNAMIC_CAL_QTY, INSERT:#TBLDYNAMIC_SHIP_REQ, SELECT:DM_PLN_SHIPMENT_REQ, SELECT:SCM_MST_SITE, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_SSO_DEPT_INFO, REF:STRING_SPLIT, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCP_PLAN_VERSION_V, INSERT:#TMP_SCP_ANL_SHIPMENT_PLAN_FG, SELECT:SCP_MST_BOD_N_V, SELECT:SCP_PLN_SHIPMENT_PLAN_PEGGING, SELECT:SCP_PLN_SHIPMENT_PLAN, INSERT:#TBLDYNAMIC_PLAN, SELECT:#TMP_SCP_ANL_SHIPMENT_PLAN_FG, SELECT:SCM_SYS_CALENDAR_M, REF:FN_GET_SSP_ETD_DATE, SELECT:SCP_MST_BOD_V, SELECT:DM_PLN_MKT_FCST, SELECT:SSP_ANL_SHIP_CONFIRM, SELECT:SCM_DNM_CELL_INHOUSE_PLAN_SN, SELECT:#TBLDYNAMIC_SHIP_REQ, REF:FN_GET_ANL_SHIP_FROZEN_DAY_CNT, SELECT:#TBLDYNAMIC_PLAN, SELECT:SSP_DNM_FP_PLAN_FROZEN, SELECT:SCP_ANL_PRODUCTION_PLAN, REF:FN_NEXT_DAY, INSERT:#TBLDYNAMIC_SHIP_ROW, SELECT:SSP_DNM_STOCK_C, SELECT:#TBLDYNAMIC_SHIP_ROW, SELECT:SCM_MST_LOCATION, SELECT:#TBL_LOC, SELECT:SCP_MST_FINAL_ITEM, SELECT:SSP_DNM_ESS_PACKER_STOCK_V, DELETE:A, INSERT:#TBLDYNAMIC_REQUESTOR, INSERT:#TBLDYNAMIC_SHIP_PIVOT, SELECT:#TBLDYNAMIC_SHIP_PIVOT, UPDATE:TOT, DYNAMIC@SSP0046_GET_SHIPMENT_REQUEST","",""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","SaveData","913","ctor","fox","SSP.SSP0046_SAVE_SHIPMENT_REQUEST","SSP.SSP0046_SAVE_SHIPMENT_REQUEST","MATCH","SP SSP0046_SAVE_SHIPMENT_REQUEST","EXEC:SSP0046_SAVE_SHIPMENT_REQUEST, CREATE:#TBLDYNAMIC_SSP0046_SHPIMENTREQ, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, INSERT:#TBLDYNAMIC_SSP0046_SHPIMENTREQ, UPDATE:A, SELECT:#TBLDYNAMIC_SSP0046_SHPIMENTREQ, SELECT:SCP_MST_BOD_N_V, SELECT:DM_PLN_SHIPMENT_REQ, INSERT:DM_PLN_SHIPMENT_REQ, INSERT:DM_PLN_SHIPMENT_REQ_H, INSERT:SCM_SYS_LOG_BATCH","",""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","InsertRow","1018","derived","biz","CommonData.CommonDataList [code=FCST_TYPE]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.FCST_TYPE:Type.FCST_TYPE] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","InsertRow","1021","derived","biz","CommonData.CommonDataList [code=Measure]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.Measure:Type.Measure] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","spdMain_ComboSelChange","1211","derived","biz","CommonData.CommonDataList [code=MktFcstEditMeasure]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.MktFcstEditMeasure:Type.MktFcstEditMeasure] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","spdMain_Changed","1771","derived","biz","CommonData.CommonDataList [code=DefaultBucketDay]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.DefaultBucketDay:Type.DefaultBucketDay] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","spdMain_Changed","1833","derived","biz","CommonData.CommonDataList [code=DefaultBucketDay]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.DefaultBucketDay:Type.DefaultBucketDay] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","GetSpdTitle","2276","ctor","fox","SSP.SSP0046_GET_SPREAD_TITLE","SSP.SSP0046_GET_SPREAD_TITLE","MATCH","SP SSP0046_GET_SPREAD_TITLE","EXEC:SSP0046_GET_SPREAD_TITLE, SELECT:SCM_MST_SHEET_COLUMNS, REF:STRING_SPLIT, SELECT:SCM_SYS_CALENDAR_M","",""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","GetBucketType","2293","ctor","fox","SSP.SSP0046_GET_BUCKET_TYPE_CODE","SSP.SSP0046_GET_BUCKET_TYPE_CODE","MATCH","SP SSP0046_GET_BUCKET_TYPE_CODE","EXEC:SSP0046_GET_BUCKET_TYPE_CODE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL","",""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","GetBizTypebyDivision","2305","ctor","fox","SSP.SSP0046_GET_BIZ_TYPE_BY_DIVISION","SSP.SSP0046_GET_BIZ_TYPE_BY_DIVISION","MATCH","SP SSP0046_GET_BIZ_TYPE_BY_DIVISION","EXEC:SSP0046_GET_BIZ_TYPE_BY_DIVISION","",""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","GetSSPUserCheck","2339","ctor","fox","SSP.SSP0002_GET_USER_INFO_LIST","SSP.SSP0002_GET_USER_INFO_LIST","MATCH","SP SSP0002_GET_USER_INFO_LIST","EXEC:SSP0002_GET_USER_INFO_LIST, SELECT:SCM_MST_SSO_DEPT_INFO, SELECT:TB_FX_GROUPINFO, SELECT:TB_FX_USERGROUPINFO, SELECT:TB_FX_USER, SELECT:TB_FX_USERGROUPAUTHEXTENTION","",""
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","FindData","297","ctor","fox","SSP.SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP","SSP.SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP","MATCH","SP SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP","EXEC:SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP, SELECT:SCP_MST_BOD_V, SELECT:SCP_MST_BOD_ITEM, SELECT:SCP_MST_BOD, SELECT:SCM_MST_SITE, SELECT:SCP_MST_DISTRIBUTION_ROUTE, SELECT:SCM_MST_SSO_DEPT_INFO","",""
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.cs","SSP0046_ItembyDivisionPopupEx","InitControls","223","derived","biz","CommonData.CommonDataList [code=MyDivision]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.MyDivision:Type.MyDivision] > Data.CallBizCommonData",""
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.cs","SSP0046_ItembyDivisionPopupEx","InitControls","241","derived","biz","CommonData.CommonDataList [code=EndCustomerByDivision40]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.EndCustomerByDivision40:Type.EndCustomerByDivision40] > Data.CallBizCommonData",""
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.cs","SSP0046_ItembyDivisionPopupEx","FindData","386","ctor","fox","SSP.SSP0046_GET_ITEM_BY_DIVISION_POPUPEx","SSP.SSP0046_GET_ITEM_BY_DIVISION_POPUPEx","MATCH","SP SSP0046_GET_ITEM_BY_DIVISION_POPUPEx","EXEC:SSP0046_GET_ITEM_BY_DIVISION_POPUPEX, SELECT:SCM_MST_DIVISION, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_PROJECT, SELECT:SCM_MST_SITE, SELECT:DM_MST_ITEM_SINGLE_V, SELECT:SCM_MST_SSO_DEPT_INFO, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_MST_ITEM_SN, REF:UF_FX_STRING_SPLITFORIN, REF:UF_FX_STRING_SPLIT, SELECT:SPLIT","",""
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.cs","SSP0046_ItembyDivisionPopupEx","GetSpdTitle","481","ctor","fox","SSP.SSP0046_GET_COMMON_SPREAD_TITLE","SSP.SSP0046_GET_COMMON_SPREAD_TITLE","MATCH","SP SSP0046_GET_COMMON_SPREAD_TITLE","EXEC:SSP0046_GET_COMMON_SPREAD_TITLE, SELECT:SCM_MST_TITLESET_USER, REF:FN_GET_DIVISION_YN, SELECT:SCM_MST_SHEET_COLUMNS, REF:STRING_SPLIT","",""
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.cs","SSP0046_ItembyDivisionPopupEx","GetDivision","559","ctor","fox","SSP.SSP0046_GET_DIVISION","SSP.SSP0046_GET_DIVISION","MATCH","SP SSP0046_GET_DIVISION","EXEC:SSP0046_GET_DIVISION","",""
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.cs","SSP0046_ItembyDivisionPopupEx","GetDivisionbyScmSite","573","ctor","fox","SSP.SSP0046_GET_SITE_BY_DIVISION","SSP.SSP0046_GET_SITE_BY_DIVISION","MATCH","SP SSP0046_GET_SITE_BY_DIVISION","EXEC:SSP0046_GET_SITE_BY_DIVISION, SELECT:SCM_MST_SITE, REF:VALUE, REF:NODES","",""
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.cs","SSP0046_ItembyDivisionPopupEx","GetTeambyDivision","590","ctor","fox","SSP.SSP0046_GET_TEAM_BY_DIVISION","SSP.SSP0046_GET_TEAM_BY_DIVISION","MATCH","SP SSP0046_GET_TEAM_BY_DIVISION","EXEC:SSP0046_GET_TEAM_BY_DIVISION, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SSO_DEPT_INFO, REF:VALUE, REF:NODES","",""
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.cs","SSP0046_ItembyDivisionPopupEx","GetEndCustomerbyDivision","604","ctor","fox","SSP.SSP0046_GET_CUSTOMER_BY_DIVISION","SSP.SSP0046_GET_CUSTOMER_BY_DIVISION","MATCH","SP SSP0046_GET_CUSTOMER_BY_DIVISION","EXEC:SSP0046_GET_CUSTOMER_BY_DIVISION, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SSO_DEPT_INFO, REF:VALUE, REF:NODES","",""
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.cs","SSP0046_ProjectbyDivisionPopupEx","InitControls","219","derived","biz","CommonData.CommonDataList [code=MyDivision]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.MyDivision:Type.MyDivision] > Data.CallBizCommonData",""
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.cs","SSP0046_ProjectbyDivisionPopupEx","FindData","368","ctor","fox","SSP.SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX","SSP.SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX","MATCH","SP SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX","EXEC:SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX, SELECT:SCM_MST_PROJECT, SELECT:SCM_MST_DIVISION, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SSO_DEPT_INFO, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, REF:UF_FX_STRING_SPLITFORIN, REF:UF_FX_STRING_SPLIT, SELECT:SPLIT","",""
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.cs","SSP0046_ProjectbyDivisionPopupEx","GetSpdTitle","452","ctor","fox","SSP.SSP0046_GET_COMMON_SPREAD_TITLE_EX","SSP.SSP0046_GET_COMMON_SPREAD_TITLE_EX","MATCH","SP SSP0046_GET_COMMON_SPREAD_TITLE_EX","EXEC:SSP0046_GET_COMMON_SPREAD_TITLE_EX, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_MST_SHEET_COLUMNS","",""
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.cs","SSP0046_ProjectbyDivisionPopupEx","GetDivision","534","ctor","fox","SSP.SSP0046_GET_DIVISION","SSP.SSP0046_GET_DIVISION","MATCH","SP SSP0046_GET_DIVISION","EXEC:SSP0046_GET_DIVISION","",""
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.cs","SSP0046_ProjectbyDivisionPopupEx","GetTeambyDivision","547","ctor","fox","SSP.SSP0046_GET_TEAM_BY_DIVISION","SSP.SSP0046_GET_TEAM_BY_DIVISION","MATCH","SP SSP0046_GET_TEAM_BY_DIVISION","EXEC:SSP0046_GET_TEAM_BY_DIVISION, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SSO_DEPT_INFO, REF:VALUE, REF:NODES","",""
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.cs","SSP0046_ProjectbyDivisionPopupEx","GetEndCustomerbyDivision","561","ctor","fox","SSP.SSP0046_GET_CUSTOMER_BY_DIVISION","SSP.SSP0046_GET_CUSTOMER_BY_DIVISION","MATCH","SP SSP0046_GET_CUSTOMER_BY_DIVISION","EXEC:SSP0046_GET_CUSTOMER_BY_DIVISION, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SSO_DEPT_INFO, REF:VALUE, REF:NODES","",""
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.cs","SSP0046_ProjectbyDivisionPopupEx","GetScmSitebyDivision","576","ctor","fox","SSP.SSP0046__GET_SITE_BY_DIVISION","SSP.SSP0046__GET_SITE_BY_DIVISION","NOT_IN_FOXQUERY","","","","SP 직접호출 또는 미등록 — DB 단계에서 확인"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","GetTitleSet","243","ctor","fox","SSP.SSP0046_GET_TITLESET_POPUP","SSP.SSP0046_GET_TITLESET_POPUP","MATCH","SP SSP0046_GET_TITLESET_POPUP","EXEC:SSP0046_GET_TITLESET_POPUP, EXEC:SCM0002_SET_DEFAULT_TITLESET_POPUP, REF:FN_SCM_SYS_NVL, SELECT:SCM_MST_SHEET_COLUMNS, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_MST_SHEET_MEASURE, REF:STRING_SPLIT, INSERT:SCM_MST_TITLESET_USER","",""
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","SaveTitleSet","509","ctor","fox","SSP.SSP0046_SET_TITLESET_POPUP","SSP.SSP0046_SET_TITLESET_POPUP","MATCH","SP SSP0046_SET_TITLESET_POPUP","EXEC:SSP0046_SET_TITLESET_POPUP, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, DELETE:SCM_MST_TITLESET_USER, REF:SCM_ARR_SPL_VAL, INSERT:SCM_MST_TITLESET_USER, SELECT:SCM_MST_SHEET_COLUMNS, SELECT:SCM_MST_TITLESET_USER, INSERT:SCM_SYS_LOG_BATCH","",""
```

### FILE flow.csv (55 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","event","this.btnMeasure.Click","btnMeasure_Click > InitSpread > GetSpdTitle","GetSpdTitle","2276","SSP.SSP0046_GET_SPREAD_TITLE","MATCH","SP SSP0046_GET_SPREAD_TITLE","EXEC:SSP0046_GET_SPREAD_TITLE, SELECT:SCM_MST_SHEET_COLUMNS, REF:STRING_SPLIT, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","event","this.cboDivision.SelectedIndexChanged","cboDivision_SelectedIndexChanged > InitSpread > GetSpdTitle","GetSpdTitle","2276","SSP.SSP0046_GET_SPREAD_TITLE","MATCH","SP SSP0046_GET_SPREAD_TITLE","EXEC:SSP0046_GET_SPREAD_TITLE, SELECT:SCM_MST_SHEET_COLUMNS, REF:STRING_SPLIT, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","event","this.btnColumn.Click","btnColumn_Click > InitSpread > GetSpdTitle","GetSpdTitle","2276","SSP.SSP0046_GET_SPREAD_TITLE","MATCH","SP SSP0046_GET_SPREAD_TITLE","EXEC:SSP0046_GET_SPREAD_TITLE, SELECT:SCM_MST_SHEET_COLUMNS, REF:STRING_SPLIT, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","event","this.cboBucketType.SelectedIndexChanged","cboBucketType_SelectedIndexChanged > EditButton > GetSSPUserCheck","GetSSPUserCheck","2339","SSP.SSP0002_GET_USER_INFO_LIST","MATCH","SP SSP0002_GET_USER_INFO_LIST","EXEC:SSP0002_GET_USER_INFO_LIST, SELECT:SCM_MST_SSO_DEPT_INFO, SELECT:TB_FX_GROUPINFO, SELECT:TB_FX_USERGROUPINFO, SELECT:TB_FX_USER, SELECT:TB_FX_USERGROUPAUTHEXTENTION"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","event","this.spdMain.ComboSelChange","spdMain_ComboSelChange","spdMain_ComboSelChange","1211","biz:CommonData.CommonDataList [code=MktFcstEditMeasure]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","event","this.Load","Form_Load > CreateSpread > InitSpread > GetSpdTitle","GetSpdTitle","2276","SSP.SSP0046_GET_SPREAD_TITLE","MATCH","SP SSP0046_GET_SPREAD_TITLE","EXEC:SSP0046_GET_SPREAD_TITLE, SELECT:SCM_MST_SHEET_COLUMNS, REF:STRING_SPLIT, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","event","this.Load","Form_Load > InitControls","InitControls","201","biz:CommonData.CommonDataList [code=MyDivision]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","event","this.Load","Form_Load > InitControls","InitControls","232","biz:CommonData.CommonDataList [code=Measure]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","event","this.Load","Form_Load > InitControls > GetBucketType","GetBucketType","2293","SSP.SSP0046_GET_BUCKET_TYPE_CODE","MATCH","SP SSP0046_GET_BUCKET_TYPE_CODE","EXEC:SSP0046_GET_BUCKET_TYPE_CODE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","event","dsdmPack.Changed","spdMain_Changed","spdMain_Changed","1771","biz:CommonData.CommonDataList [code=DefaultBucketDay]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","event","dsdmPack.Changed","spdMain_Changed","spdMain_Changed","1833","biz:CommonData.CommonDataList [code=DefaultBucketDay]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","event","dsdmCell.Changed","spdMain_Changed","spdMain_Changed","1771","biz:CommonData.CommonDataList [code=DefaultBucketDay]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","event","dsdmCell.Changed","spdMain_Changed","spdMain_Changed","1833","biz:CommonData.CommonDataList [code=DefaultBucketDay]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","button","FindButton","FindButton > FindData","FindData","624","SSP.SSP0046_GET_SHIPMENT_REQUEST","MATCH","SP SSP0046_GET_SHIPMENT_REQUEST","EXEC:SSP0046_GET_SHIPMENT_REQUEST, SELECT:TB_FX_USER, CREATE:#TBL_LOC, INSERT:#TBL_LOC, CREATE:#TBLDYNAMIC_MEASURE, INSERT:#TBLDYNAMIC_MEASURE, SELECT:SCM_MST_TITLESET_USER, INSERT:SCM_MST_TITLESET_USER, SELECT:SCM_MST_SHEET_MEASURE, UPDATE:A, SELECT:#TBLDYNAMIC_MEASURE, CREATE:#TBLDYNAMIC_SHIP_REQ, CREATE:#TBLDYNAMIC_PLAN, CREATE:#TBLDYNAMIC_SHIP_ROW, CREATE:#TBLDYNAMIC_CAL_QTY, INSERT:#TBLDYNAMIC_SHIP_REQ, SELECT:DM_PLN_SHIPMENT_REQ, SELECT:SCM_MST_SITE, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_SSO_DEPT_INFO, REF:STRING_SPLIT, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCP_PLAN_VERSION_V, INSERT:#TMP_SCP_ANL_SHIPMENT_PLAN_FG, SELECT:SCP_MST_BOD_N_V, SELECT:SCP_PLN_SHIPMENT_PLAN_PEGGING, SELECT:SCP_PLN_SHIPMENT_PLAN, INSERT:#TBLDYNAMIC_PLAN, SELECT:#TMP_SCP_ANL_SHIPMENT_PLAN_FG, SELECT:SCM_SYS_CALENDAR_M, REF:FN_GET_SSP_ETD_DATE, SELECT:SCP_MST_BOD_V, SELECT:DM_PLN_MKT_FCST, SELECT:SSP_ANL_SHIP_CONFIRM, SELECT:SCM_DNM_CELL_INHOUSE_PLAN_SN, SELECT:#TBLDYNAMIC_SHIP_REQ, REF:FN_GET_ANL_SHIP_FROZEN_DAY_CNT, SELECT:#TBLDYNAMIC_PLAN, SELECT:SSP_DNM_FP_PLAN_FROZEN, SELECT:SCP_ANL_PRODUCTION_PLAN, REF:FN_NEXT_DAY, INSERT:#TBLDYNAMIC_SHIP_ROW, SELECT:SSP_DNM_STOCK_C, SELECT:#TBLDYNAMIC_SHIP_ROW, SELECT:SCM_MST_LOCATION, SELECT:#TBL_LOC, SELECT:SCP_MST_FINAL_ITEM, SELECT:SSP_DNM_ESS_PACKER_STOCK_V, DELETE:A, INSERT:#TBLDYNAMIC_REQUESTOR, INSERT:#TBLDYNAMIC_SHIP_PIVOT, SELECT:#TBLDYNAMIC_SHIP_PIVOT, UPDATE:TOT, DYNAMIC@SSP0046_GET_SHIPMENT_REQUEST"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","button","FindButton","FindButton > FindData","FindData","597","biz:CommonData.CommonDataList [code=Measure]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","button","FindButton","FindButton > FindData > InitSpread > GetSpdTitle","GetSpdTitle","2276","SSP.SSP0046_GET_SPREAD_TITLE","MATCH","SP SSP0046_GET_SPREAD_TITLE","EXEC:SSP0046_GET_SPREAD_TITLE, SELECT:SCM_MST_SHEET_COLUMNS, REF:STRING_SPLIT, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","button","InsertButton","InsertButton > InsertRow","InsertRow","1021","biz:CommonData.CommonDataList [code=Measure]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","button","InsertButton","InsertButton > InsertRow","InsertRow","1018","biz:CommonData.CommonDataList [code=FCST_TYPE]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","button","EditButton","EditButton > GetSSPUserCheck","GetSSPUserCheck","2339","SSP.SSP0002_GET_USER_INFO_LIST","MATCH","SP SSP0002_GET_USER_INFO_LIST","EXEC:SSP0002_GET_USER_INFO_LIST, SELECT:SCM_MST_SSO_DEPT_INFO, SELECT:TB_FX_GROUPINFO, SELECT:TB_FX_USERGROUPINFO, SELECT:TB_FX_USER, SELECT:TB_FX_USERGROUPAUTHEXTENTION"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","button","SaveButton","SaveButton > SaveData","SaveData","913","SSP.SSP0046_SAVE_SHIPMENT_REQUEST","MATCH","SP SSP0046_SAVE_SHIPMENT_REQUEST","EXEC:SSP0046_SAVE_SHIPMENT_REQUEST, CREATE:#TBLDYNAMIC_SSP0046_SHPIMENTREQ, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, INSERT:#TBLDYNAMIC_SSP0046_SHPIMENTREQ, UPDATE:A, SELECT:#TBLDYNAMIC_SSP0046_SHPIMENTREQ, SELECT:SCP_MST_BOD_N_V, SELECT:DM_PLN_SHIPMENT_REQ, INSERT:DM_PLN_SHIPMENT_REQ, INSERT:DM_PLN_SHIPMENT_REQ_H, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","button","SaveButton","SaveButton > SaveData > FindData","FindData","624","SSP.SSP0046_GET_SHIPMENT_REQUEST","MATCH","SP SSP0046_GET_SHIPMENT_REQUEST","EXEC:SSP0046_GET_SHIPMENT_REQUEST, SELECT:TB_FX_USER, CREATE:#TBL_LOC, INSERT:#TBL_LOC, CREATE:#TBLDYNAMIC_MEASURE, INSERT:#TBLDYNAMIC_MEASURE, SELECT:SCM_MST_TITLESET_USER, INSERT:SCM_MST_TITLESET_USER, SELECT:SCM_MST_SHEET_MEASURE, UPDATE:A, SELECT:#TBLDYNAMIC_MEASURE, CREATE:#TBLDYNAMIC_SHIP_REQ, CREATE:#TBLDYNAMIC_PLAN, CREATE:#TBLDYNAMIC_SHIP_ROW, CREATE:#TBLDYNAMIC_CAL_QTY, INSERT:#TBLDYNAMIC_SHIP_REQ, SELECT:DM_PLN_SHIPMENT_REQ, SELECT:SCM_MST_SITE, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_SSO_DEPT_INFO, REF:STRING_SPLIT, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCP_PLAN_VERSION_V, INSERT:#TMP_SCP_ANL_SHIPMENT_PLAN_FG, SELECT:SCP_MST_BOD_N_V, SELECT:SCP_PLN_SHIPMENT_PLAN_PEGGING, SELECT:SCP_PLN_SHIPMENT_PLAN, INSERT:#TBLDYNAMIC_PLAN, SELECT:#TMP_SCP_ANL_SHIPMENT_PLAN_FG, SELECT:SCM_SYS_CALENDAR_M, REF:FN_GET_SSP_ETD_DATE, SELECT:SCP_MST_BOD_V, SELECT:DM_PLN_MKT_FCST, SELECT:SSP_ANL_SHIP_CONFIRM, SELECT:SCM_DNM_CELL_INHOUSE_PLAN_SN, SELECT:#TBLDYNAMIC_SHIP_REQ, REF:FN_GET_ANL_SHIP_FROZEN_DAY_CNT, SELECT:#TBLDYNAMIC_PLAN, SELECT:SSP_DNM_FP_PLAN_FROZEN, SELECT:SCP_ANL_PRODUCTION_PLAN, REF:FN_NEXT_DAY, INSERT:#TBLDYNAMIC_SHIP_ROW, SELECT:SSP_DNM_STOCK_C, SELECT:#TBLDYNAMIC_SHIP_ROW, SELECT:SCM_MST_LOCATION, SELECT:#TBL_LOC, SELECT:SCP_MST_FINAL_ITEM, SELECT:SSP_DNM_ESS_PACKER_STOCK_V, DELETE:A, INSERT:#TBLDYNAMIC_REQUESTOR, INSERT:#TBLDYNAMIC_SHIP_PIVOT, SELECT:#TBLDYNAMIC_SHIP_PIVOT, UPDATE:TOT, DYNAMIC@SSP0046_GET_SHIPMENT_REQUEST"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","button","SaveButton","SaveButton > SaveData > FindData","FindData","597","biz:CommonData.CommonDataList [code=Measure]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","button","SaveButton","SaveButton > SaveData > FindData > InitSpread > GetSpdTitle","GetSpdTitle","2276","SSP.SSP0046_GET_SPREAD_TITLE","MATCH","SP SSP0046_GET_SPREAD_TITLE","EXEC:SSP0046_GET_SPREAD_TITLE, SELECT:SCM_MST_SHEET_COLUMNS, REF:STRING_SPLIT, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","unreached","(진입점 미연결)","GetBizTypebyDivision","GetBizTypebyDivision","2305","SSP.SSP0046_GET_BIZ_TYPE_BY_DIVISION","MATCH","SP SSP0046_GET_BIZ_TYPE_BY_DIVISION","EXEC:SSP0046_GET_BIZ_TYPE_BY_DIVISION"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","event","this.Load","Form_Load > FindData","FindData","297","SSP.SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP","MATCH","SP SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP","EXEC:SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP, SELECT:SCP_MST_BOD_V, SELECT:SCP_MST_BOD_ITEM, SELECT:SCP_MST_BOD, SELECT:SCM_MST_SITE, SELECT:SCP_MST_DISTRIBUTION_ROUTE, SELECT:SCM_MST_SSO_DEPT_INFO"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","button","FindButton","FindButton > FindData","FindData","297","SSP.SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP","MATCH","SP SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP","EXEC:SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP, SELECT:SCP_MST_BOD_V, SELECT:SCP_MST_BOD_ITEM, SELECT:SCP_MST_BOD, SELECT:SCM_MST_SITE, SELECT:SCP_MST_DISTRIBUTION_ROUTE, SELECT:SCM_MST_SSO_DEPT_INFO"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.cs","SSP0046_ItembyDivisionPopupEx","event","this.txtItemID.KeyDown","txtItemID_KeyDown > FindButton > FindData","FindData","386","SSP.SSP0046_GET_ITEM_BY_DIVISION_POPUPEx","MATCH","SP SSP0046_GET_ITEM_BY_DIVISION_POPUPEx","EXEC:SSP0046_GET_ITEM_BY_DIVISION_POPUPEX, SELECT:SCM_MST_DIVISION, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_PROJECT, SELECT:SCM_MST_SITE, SELECT:DM_MST_ITEM_SINGLE_V, SELECT:SCM_MST_SSO_DEPT_INFO, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_MST_ITEM_SN, REF:UF_FX_STRING_SPLITFORIN, REF:UF_FX_STRING_SPLIT, SELECT:SPLIT"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.cs","SSP0046_ItembyDivisionPopupEx","event","this.txtItemID.KeyDown","txtItemID_KeyDown > FindButton > FindData > InitSpread > GetSpdTitle","GetSpdTitle","481","SSP.SSP0046_GET_COMMON_SPREAD_TITLE","MATCH","SP SSP0046_GET_COMMON_SPREAD_TITLE","EXEC:SSP0046_GET_COMMON_SPREAD_TITLE, SELECT:SCM_MST_TITLESET_USER, REF:FN_GET_DIVISION_YN, SELECT:SCM_MST_SHEET_COLUMNS, REF:STRING_SPLIT"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.cs","SSP0046_ItembyDivisionPopupEx","event","this.clbDivision.SelectedIndexChanged","clbDivision_SelectedIndexChanged > GetDivisionbyScmSite","GetDivisionbyScmSite","573","SSP.SSP0046_GET_SITE_BY_DIVISION","MATCH","SP SSP0046_GET_SITE_BY_DIVISION","EXEC:SSP0046_GET_SITE_BY_DIVISION, SELECT:SCM_MST_SITE, REF:VALUE, REF:NODES"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.cs","SSP0046_ItembyDivisionPopupEx","event","this.btnButtonList.UsrButtonList_Click_Detected","btnButtonList_UsrButtonList_Click_Detected > FindData","FindData","386","SSP.SSP0046_GET_ITEM_BY_DIVISION_POPUPEx","MATCH","SP SSP0046_GET_ITEM_BY_DIVISION_POPUPEx","EXEC:SSP0046_GET_ITEM_BY_DIVISION_POPUPEX, SELECT:SCM_MST_DIVISION, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_PROJECT, SELECT:SCM_MST_SITE, SELECT:DM_MST_ITEM_SINGLE_V, SELECT:SCM_MST_SSO_DEPT_INFO, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_MST_ITEM_SN, REF:UF_FX_STRING_SPLITFORIN, REF:UF_FX_STRING_SPLIT, SELECT:SPLIT"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.cs","SSP0046_ItembyDivisionPopupEx","event","this.btnButtonList.UsrButtonList_Click_Detected","btnButtonList_UsrButtonList_Click_Detected > FindData > InitSpread > GetSpdTitle","GetSpdTitle","481","SSP.SSP0046_GET_COMMON_SPREAD_TITLE","MATCH","SP SSP0046_GET_COMMON_SPREAD_TITLE","EXEC:SSP0046_GET_COMMON_SPREAD_TITLE, SELECT:SCM_MST_TITLESET_USER, REF:FN_GET_DIVISION_YN, SELECT:SCM_MST_SHEET_COLUMNS, REF:STRING_SPLIT"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.cs","SSP0046_ItembyDivisionPopupEx","event","this.Load","Form_Load > FindData","FindData","386","SSP.SSP0046_GET_ITEM_BY_DIVISION_POPUPEx","MATCH","SP SSP0046_GET_ITEM_BY_DIVISION_POPUPEx","EXEC:SSP0046_GET_ITEM_BY_DIVISION_POPUPEX, SELECT:SCM_MST_DIVISION, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_PROJECT, SELECT:SCM_MST_SITE, SELECT:DM_MST_ITEM_SINGLE_V, SELECT:SCM_MST_SSO_DEPT_INFO, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_MST_ITEM_SN, REF:UF_FX_STRING_SPLITFORIN, REF:UF_FX_STRING_SPLIT, SELECT:SPLIT"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.cs","SSP0046_ItembyDivisionPopupEx","event","this.Load","Form_Load > FindData > InitSpread > GetSpdTitle","GetSpdTitle","481","SSP.SSP0046_GET_COMMON_SPREAD_TITLE","MATCH","SP SSP0046_GET_COMMON_SPREAD_TITLE","EXEC:SSP0046_GET_COMMON_SPREAD_TITLE, SELECT:SCM_MST_TITLESET_USER, REF:FN_GET_DIVISION_YN, SELECT:SCM_MST_SHEET_COLUMNS, REF:STRING_SPLIT"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.cs","SSP0046_ItembyDivisionPopupEx","event","this.Load","Form_Load > InitControls","InitControls","223","biz:CommonData.CommonDataList [code=MyDivision]","BIZ_MATCH","",""
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.cs","SSP0046_ItembyDivisionPopupEx","event","this.Load","Form_Load > InitControls","InitControls","241","biz:CommonData.CommonDataList [code=EndCustomerByDivision40]","BIZ_MATCH","",""
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.cs","SSP0046_ItembyDivisionPopupEx","button","FindButton","FindButton > FindData","FindData","386","SSP.SSP0046_GET_ITEM_BY_DIVISION_POPUPEx","MATCH","SP SSP0046_GET_ITEM_BY_DIVISION_POPUPEx","EXEC:SSP0046_GET_ITEM_BY_DIVISION_POPUPEX, SELECT:SCM_MST_DIVISION, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_PROJECT, SELECT:SCM_MST_SITE, SELECT:DM_MST_ITEM_SINGLE_V, SELECT:SCM_MST_SSO_DEPT_INFO, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_MST_ITEM_SN, REF:UF_FX_STRING_SPLITFORIN, REF:UF_FX_STRING_SPLIT, SELECT:SPLIT"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.cs","SSP0046_ItembyDivisionPopupEx","button","FindButton","FindButton > FindData > InitSpread > GetSpdTitle","GetSpdTitle","481","SSP.SSP0046_GET_COMMON_SPREAD_TITLE","MATCH","SP SSP0046_GET_COMMON_SPREAD_TITLE","EXEC:SSP0046_GET_COMMON_SPREAD_TITLE, SELECT:SCM_MST_TITLESET_USER, REF:FN_GET_DIVISION_YN, SELECT:SCM_MST_SHEET_COLUMNS, REF:STRING_SPLIT"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.cs","SSP0046_ItembyDivisionPopupEx","unreached","(진입점 미연결)","GetDivision","GetDivision","559","SSP.SSP0046_GET_DIVISION","MATCH","SP SSP0046_GET_DIVISION","EXEC:SSP0046_GET_DIVISION"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.cs","SSP0046_ItembyDivisionPopupEx","unreached","(진입점 미연결)","GetTeambyDivision","GetTeambyDivision","590","SSP.SSP0046_GET_TEAM_BY_DIVISION","MATCH","SP SSP0046_GET_TEAM_BY_DIVISION","EXEC:SSP0046_GET_TEAM_BY_DIVISION, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SSO_DEPT_INFO, REF:VALUE, REF:NODES"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.cs","SSP0046_ItembyDivisionPopupEx","unreached","(진입점 미연결)","GetEndCustomerbyDivision","GetEndCustomerbyDivision","604","SSP.SSP0046_GET_CUSTOMER_BY_DIVISION","MATCH","SP SSP0046_GET_CUSTOMER_BY_DIVISION","EXEC:SSP0046_GET_CUSTOMER_BY_DIVISION, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SSO_DEPT_INFO, REF:VALUE, REF:NODES"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.cs","SSP0046_ProjectbyDivisionPopupEx","event","this.txtProject.KeyDown","txtProject_KeyDown > FindButton > FindData","FindData","368","SSP.SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX","MATCH","SP SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX","EXEC:SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX, SELECT:SCM_MST_PROJECT, SELECT:SCM_MST_DIVISION, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SSO_DEPT_INFO, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, REF:UF_FX_STRING_SPLITFORIN, REF:UF_FX_STRING_SPLIT, SELECT:SPLIT"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.cs","SSP0046_ProjectbyDivisionPopupEx","event","this.txtProject.KeyDown","txtProject_KeyDown > FindButton > FindData > InitSpread > GetSpdTitle","GetSpdTitle","452","SSP.SSP0046_GET_COMMON_SPREAD_TITLE_EX","MATCH","SP SSP0046_GET_COMMON_SPREAD_TITLE_EX","EXEC:SSP0046_GET_COMMON_SPREAD_TITLE_EX, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_MST_SHEET_COLUMNS"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.cs","SSP0046_ProjectbyDivisionPopupEx","event","this.btnButtonList.UsrButtonList_Click_Detected","btnButtonList_UsrButtonList_Click_Detected > FindData","FindData","368","SSP.SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX","MATCH","SP SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX","EXEC:SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX, SELECT:SCM_MST_PROJECT, SELECT:SCM_MST_DIVISION, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SSO_DEPT_INFO, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, REF:UF_FX_STRING_SPLITFORIN, REF:UF_FX_STRING_SPLIT, SELECT:SPLIT"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.cs","SSP0046_ProjectbyDivisionPopupEx","event","this.btnButtonList.UsrButtonList_Click_Detected","btnButtonList_UsrButtonList_Click_Detected > FindData > InitSpread > GetSpdTitle","GetSpdTitle","452","SSP.SSP0046_GET_COMMON_SPREAD_TITLE_EX","MATCH","SP SSP0046_GET_COMMON_SPREAD_TITLE_EX","EXEC:SSP0046_GET_COMMON_SPREAD_TITLE_EX, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_MST_SHEET_COLUMNS"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.cs","SSP0046_ProjectbyDivisionPopupEx","event","this.Load","Form_Load > FindData","FindData","368","SSP.SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX","MATCH","SP SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX","EXEC:SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX, SELECT:SCM_MST_PROJECT, SELECT:SCM_MST_DIVISION, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SSO_DEPT_INFO, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, REF:UF_FX_STRING_SPLITFORIN, REF:UF_FX_STRING_SPLIT, SELECT:SPLIT"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.cs","SSP0046_ProjectbyDivisionPopupEx","event","this.Load","Form_Load > FindData > InitSpread > GetSpdTitle","GetSpdTitle","452","SSP.SSP0046_GET_COMMON_SPREAD_TITLE_EX","MATCH","SP SSP0046_GET_COMMON_SPREAD_TITLE_EX","EXEC:SSP0046_GET_COMMON_SPREAD_TITLE_EX, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_MST_SHEET_COLUMNS"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.cs","SSP0046_ProjectbyDivisionPopupEx","event","this.Load","Form_Load > InitControls","InitControls","219","biz:CommonData.CommonDataList [code=MyDivision]","BIZ_MATCH","",""
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.cs","SSP0046_ProjectbyDivisionPopupEx","button","FindButton","FindButton > FindData","FindData","368","SSP.SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX","MATCH","SP SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX","EXEC:SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX, SELECT:SCM_MST_PROJECT, SELECT:SCM_MST_DIVISION, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SSO_DEPT_INFO, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, REF:UF_FX_STRING_SPLITFORIN, REF:UF_FX_STRING_SPLIT, SELECT:SPLIT"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.cs","SSP0046_ProjectbyDivisionPopupEx","button","FindButton","FindButton > FindData > InitSpread > GetSpdTitle","GetSpdTitle","452","SSP.SSP0046_GET_COMMON_SPREAD_TITLE_EX","MATCH","SP SSP0046_GET_COMMON_SPREAD_TITLE_EX","EXEC:SSP0046_GET_COMMON_SPREAD_TITLE_EX, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_MST_SHEET_COLUMNS"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.cs","SSP0046_ProjectbyDivisionPopupEx","unreached","(진입점 미연결)","GetDivision","GetDivision","534","SSP.SSP0046_GET_DIVISION","MATCH","SP SSP0046_GET_DIVISION","EXEC:SSP0046_GET_DIVISION"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.cs","SSP0046_ProjectbyDivisionPopupEx","unreached","(진입점 미연결)","GetTeambyDivision","GetTeambyDivision","547","SSP.SSP0046_GET_TEAM_BY_DIVISION","MATCH","SP SSP0046_GET_TEAM_BY_DIVISION","EXEC:SSP0046_GET_TEAM_BY_DIVISION, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SSO_DEPT_INFO, REF:VALUE, REF:NODES"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.cs","SSP0046_ProjectbyDivisionPopupEx","unreached","(진입점 미연결)","GetEndCustomerbyDivision","GetEndCustomerbyDivision","561","SSP.SSP0046_GET_CUSTOMER_BY_DIVISION","MATCH","SP SSP0046_GET_CUSTOMER_BY_DIVISION","EXEC:SSP0046_GET_CUSTOMER_BY_DIVISION, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SSO_DEPT_INFO, REF:VALUE, REF:NODES"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.cs","SSP0046_ProjectbyDivisionPopupEx","unreached","(진입점 미연결)","GetScmSitebyDivision","GetScmSitebyDivision","576","SSP.SSP0046__GET_SITE_BY_DIVISION","NOT_IN_FOXQUERY","",""
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","event","this.usrButtonList1.UsrButtonList_Click_Detected","usrButtonList1_UsrButtonList_Click_Detected > SaveTitleSet","SaveTitleSet","509","SSP.SSP0046_SET_TITLESET_POPUP","MATCH","SP SSP0046_SET_TITLESET_POPUP","EXEC:SSP0046_SET_TITLESET_POPUP, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, DELETE:SCM_MST_TITLESET_USER, REF:SCM_ARR_SPL_VAL, INSERT:SCM_MST_TITLESET_USER, SELECT:SCM_MST_SHEET_COLUMNS, SELECT:SCM_MST_TITLESET_USER, INSERT:SCM_SYS_LOG_BATCH"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","ctor",".ctor",".ctor > GetTitleSet","GetTitleSet","243","SSP.SSP0046_GET_TITLESET_POPUP","MATCH","SP SSP0046_GET_TITLESET_POPUP","EXEC:SSP0046_GET_TITLESET_POPUP, EXEC:SCM0002_SET_DEFAULT_TITLESET_POPUP, REF:FN_SCM_SYS_NVL, SELECT:SCM_MST_SHEET_COLUMNS, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_MST_SHEET_MEASURE, REF:STRING_SPLIT, INSERT:SCM_MST_TITLESET_USER"
```

### FILE events.csv (38 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","210","this.btnMeasure","Click","btnMeasure_Click","+="
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","245","this.cboDivision","SelectedIndexChanged","cboDivision_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","282","this.chkSum","CheckedChanged","chkSum_CheckedChanged","+="
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","359","this.btnColumn","Click","btnColumn_Click","+="
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","395","this.btnProject","Click","btnProject_Click","+="
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","465","this.btnItemId","Click","btnItemId_Click","+="
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","502","this.cboBucketType","SelectedIndexChanged","cboBucketType_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","657","this.clbCustomer","SelectedIndexChanged","clbCustomer_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","697","this.clbTeam","SelectedIndexChanged","clbTeam_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","982","this.spdMain","CellDoubleClick","spdMain_CellDoubleClick","+="
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","983","this.spdMain","ComboSelChange","spdMain_ComboSelChange","+="
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","984","this.spdMain","TopChange","spdMain_TopChange","+="
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","985","this.spdMain","KeyUp","spdMain_KeyUp","+="
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest",".ctor","166","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","InitEvent","399","dsdmPack","Changed","spdMain_Changed","+="
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","InitEvent","402","dsdmCell","Changed","spdMain_Changed","+="
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.Designer.cs","SSP0046_GetBODItemPrjRoutePopup","InitializeComponent","147","this.btnButtonList","UsrButtonList_Click_Detected","btnButtonList_UsrButtonList_Click_Detected","+="
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.Designer.cs","SSP0046_GetBODItemPrjRoutePopup","InitializeComponent","203","this.spdMain","CellDoubleClick","spdMain_CellDoubleClick","+="
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup",".ctor","168","this","Load","Form_Load","+="
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.Designer.cs","SSP0046_ItembyDivisionPopupEx","InitializeComponent","130","this.txtItemID","KeyDown","txtItemID_KeyDown","+="
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.Designer.cs","SSP0046_ItembyDivisionPopupEx","InitializeComponent","170","this.clbDivision","SelectedIndexChanged","clbDivision_SelectedIndexChanged","+="
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.Designer.cs","SSP0046_ItembyDivisionPopupEx","InitializeComponent","264","this.btnButtonList","UsrButtonList_Click_Detected","btnButtonList_UsrButtonList_Click_Detected","+="
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.Designer.cs","SSP0046_ItembyDivisionPopupEx","InitializeComponent","506","this.spdMain","CellDoubleClick","spdMain_CellDoubleClick","+="
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.cs","SSP0046_ItembyDivisionPopupEx",".ctor","151","this","Load","Form_Load","+="
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.Designer.cs","SSP0046_ProjectbyDivisionPopupEx","InitializeComponent","135","this.txtProject","KeyDown","txtProject_KeyDown","+="
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.Designer.cs","SSP0046_ProjectbyDivisionPopupEx","InitializeComponent","228","this.btnButtonList","UsrButtonList_Click_Detected","btnButtonList_UsrButtonList_Click_Detected","+="
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.Designer.cs","SSP0046_ProjectbyDivisionPopupEx","InitializeComponent","475","this.spdMain","CellDoubleClick","spdMain_CellDoubleClick","+="
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.cs","SSP0046_ProjectbyDivisionPopupEx",".ctor","162","this","Load","Form_Load","+="
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.Designer.cs","SSP0046_TitleSetForm_Popup","InitializeComponent","159","this.usrButtonList1","UsrButtonList_Click_Detected","usrButtonList1_UsrButtonList_Click_Detected","+="
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.Designer.cs","SSP0046_TitleSetForm_Popup","InitializeComponent","190","this.spdBase","CellDoubleClick","spdBase_CellDoubleClick","+="
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.Designer.cs","SSP0046_TitleSetForm_Popup","InitializeComponent","208","this.spdUser","RowDragMove","spdUser_RowDragMove","+="
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.Designer.cs","SSP0046_TitleSetForm_Popup","InitializeComponent","209","this.spdUser","RowDragMoveCompleted","spdUser_RowDragMoveCompleted","+="
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.Designer.cs","SSP0046_TitleSetForm_Popup","InitializeComponent","210","this.spdUser","CellDoubleClick","spdUser_CellDoubleClick","+="
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.Designer.cs","SSP0046_TitleSetForm_Popup","InitializeComponent","211","this.spdUser","ButtonClicked","spdUser_ButtonClicked","+="
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.Designer.cs","SSP0046_TitleSetForm_Popup","InitializeComponent","244","this.btnRight","Click","btnRight_Click","+="
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.Designer.cs","SSP0046_TitleSetForm_Popup","InitializeComponent","254","this.btnLeft","Click","btnLeft_Click","+="
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.Designer.cs","SSP0046_TitleSetForm_Popup","InitializeComponent","267","this","Load","TitleSetForm_Load","+="
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.Designer.cs","SSP0046_TitleSetForm_Popup","InitializeComponent","268","this","SizeChanged","TitleSetForm_SizeChanged","+="
```

### FILE controls.csv (116 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","usrLayoutControl1","GSCM.Windows.Forms.Controls.UsrLayoutControl","","33"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","layoutControlGroup1","DevExpress.XtraLayout.LayoutControlGroup","","34"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","35"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","36"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","btnMeasure","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","37"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","cboDivision","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","38"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","chkSum","GSCM.Windows.Forms.Controls.UsrCheckBox","usrLayoutControl2","39"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","clbPlantSite","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","40"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","btnColumn","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","41"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","btnProject","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","42"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","txtProject","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","43"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","btnItemId","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","44"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","cboBucketType","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","45"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","drpPeriod","GSCM.Windows.Forms.Controls.UsrDateRangePicker","usrLayoutControl2","46"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","clbSalesSite","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","47"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","txtItemId","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","48"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","clbCustomer","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","49"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","clbTeam","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","50"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","lblItemType","DevExpress.XtraLayout.LayoutControlItem","","51"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","layoutControlItem5","DevExpress.XtraLayout.LayoutControlItem","","52"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","layoutControlItem6","DevExpress.XtraLayout.LayoutControlItem","","53"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","layoutControlItem2","DevExpress.XtraLayout.LayoutControlItem","","54"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","layoutControlItem7","DevExpress.XtraLayout.LayoutControlItem","","55"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","56"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","lblTeam","DevExpress.XtraLayout.LayoutControlItem","","57"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","lblCustomer","DevExpress.XtraLayout.LayoutControlItem","","58"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","Period","DevExpress.XtraLayout.LayoutControlItem","","59"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","lblSalesSite","DevExpress.XtraLayout.LayoutControlItem","","60"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","emptySpaceItem8","DevExpress.XtraLayout.EmptySpaceItem","","61"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","lblModel","DevExpress.XtraLayout.LayoutControlItem","","62"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","lblProject","DevExpress.XtraLayout.LayoutControlItem","","63"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","layoutControlItem3","DevExpress.XtraLayout.LayoutControlItem","","64"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","layoutControlItem1","DevExpress.XtraLayout.LayoutControlItem","","65"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","66"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","lblPlantSite","DevExpress.XtraLayout.LayoutControlItem","","67"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","emptySpaceItem12","DevExpress.XtraLayout.EmptySpaceItem","","68"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","emptySpaceItem2","DevExpress.XtraLayout.EmptySpaceItem","","69"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","emptySpaceItem3","DevExpress.XtraLayout.EmptySpaceItem","","70"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","clbDivision","DevExpress.XtraLayout.LayoutControlItem","","71"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","lblBucket","DevExpress.XtraLayout.LayoutControlItem","","72"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","emptySpaceItem6","DevExpress.XtraLayout.EmptySpaceItem","","73"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","layoutControlItem4","DevExpress.XtraLayout.LayoutControlItem","","74"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","spdMain","FarPoint.Win.Spread.FpSpread","this","75"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","76"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","imageList1","System.Windows.Forms.ImageList","","77"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.Designer.cs","SSP0046_GetBODItemPrjRoutePopup","usrLayoutControl1","GSCM.Windows.Forms.Controls.UsrLayoutControl","","35"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.Designer.cs","SSP0046_GetBODItemPrjRoutePopup","layoutControlGroup1","DevExpress.XtraLayout.LayoutControlGroup","","36"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.Designer.cs","SSP0046_GetBODItemPrjRoutePopup","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","37"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.Designer.cs","SSP0046_GetBODItemPrjRoutePopup","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","38"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.Designer.cs","SSP0046_GetBODItemPrjRoutePopup","btnButtonList","GSCM.Windows.Forms.Controls.UsrButtonList","usrLayoutControl2","39"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.Designer.cs","SSP0046_GetBODItemPrjRoutePopup","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","40"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.Designer.cs","SSP0046_GetBODItemPrjRoutePopup","Root","DevExpress.XtraLayout.LayoutControlGroup","","41"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.Designer.cs","SSP0046_GetBODItemPrjRoutePopup","layoutControlItem3","DevExpress.XtraLayout.LayoutControlItem","","42"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.Designer.cs","SSP0046_GetBODItemPrjRoutePopup","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","43"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.Designer.cs","SSP0046_GetBODItemPrjRoutePopup","spdMain","FarPoint.Win.Spread.FpSpread","this","44"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.Designer.cs","SSP0046_GetBODItemPrjRoutePopup","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","45"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.Designer.cs","SSP0046_ItembyDivisionPopupEx","usrLayoutControl1","GSCM.Windows.Forms.Controls.UsrLayoutControl","","36"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.Designer.cs","SSP0046_ItembyDivisionPopupEx","layoutControlGroup1","DevExpress.XtraLayout.LayoutControlGroup","","37"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.Designer.cs","SSP0046_ItembyDivisionPopupEx","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","38"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.Designer.cs","SSP0046_ItembyDivisionPopupEx","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","39"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.Designer.cs","SSP0046_ItembyDivisionPopupEx","txtItemID","System.Windows.Forms.TextBox","usrLayoutControl2","40"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.Designer.cs","SSP0046_ItembyDivisionPopupEx","clbDivision","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","41"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.Designer.cs","SSP0046_ItembyDivisionPopupEx","clbScmSite","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","42"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.Designer.cs","SSP0046_ItembyDivisionPopupEx","btnButtonList","GSCM.Windows.Forms.Controls.UsrButtonList","usrLayoutControl2","43"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.Designer.cs","SSP0046_ItembyDivisionPopupEx","txtProject","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","44"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.Designer.cs","SSP0046_ItembyDivisionPopupEx","clbTeam","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","45"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.Designer.cs","SSP0046_ItembyDivisionPopupEx","clbEndCustomer","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","46"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.Designer.cs","SSP0046_ItembyDivisionPopupEx","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","47"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.Designer.cs","SSP0046_ItembyDivisionPopupEx","layoutControlItem1","DevExpress.XtraLayout.LayoutControlItem","","48"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.Designer.cs","SSP0046_ItembyDivisionPopupEx","lblDivision","DevExpress.XtraLayout.LayoutControlItem","","49"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.Designer.cs","SSP0046_ItembyDivisionPopupEx","emptySpaceItem2","DevExpress.XtraLayout.EmptySpaceItem","","50"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.Designer.cs","SSP0046_ItembyDivisionPopupEx","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","51"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.Designer.cs","SSP0046_ItembyDivisionPopupEx","Team","DevExpress.XtraLayout.LayoutControlItem","","52"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.Designer.cs","SSP0046_ItembyDivisionPopupEx","lblDivision2","DevExpress.XtraLayout.LayoutControlItem","","53"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.Designer.cs","SSP0046_ItembyDivisionPopupEx","lblScmSite","DevExpress.XtraLayout.LayoutControlItem","","54"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.Designer.cs","SSP0046_ItembyDivisionPopupEx","lblProject","DevExpress.XtraLayout.LayoutControlItem","","55"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.Designer.cs","SSP0046_ItembyDivisionPopupEx","layoutControlItem2","DevExpress.XtraLayout.LayoutControlItem","","56"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.Designer.cs","SSP0046_ItembyDivisionPopupEx","spdMain","FarPoint.Win.Spread.FpSpread","this","57"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.Designer.cs","SSP0046_ItembyDivisionPopupEx","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","58"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.Designer.cs","SSP0046_ProjectbyDivisionPopupEx","usrLayoutControl1","GSCM.Windows.Forms.Controls.UsrLayoutControl","","35"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.Designer.cs","SSP0046_ProjectbyDivisionPopupEx","layoutControlGroup1","DevExpress.XtraLayout.LayoutControlGroup","","36"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.Designer.cs","SSP0046_ProjectbyDivisionPopupEx","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","37"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.Designer.cs","SSP0046_ProjectbyDivisionPopupEx","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","38"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.Designer.cs","SSP0046_ProjectbyDivisionPopupEx","txtProject","System.Windows.Forms.TextBox","usrLayoutControl2","39"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.Designer.cs","SSP0046_ProjectbyDivisionPopupEx","clbDivision","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","40"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.Designer.cs","SSP0046_ProjectbyDivisionPopupEx","btnButtonList","GSCM.Windows.Forms.Controls.UsrButtonList","usrLayoutControl2","41"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.Designer.cs","SSP0046_ProjectbyDivisionPopupEx","clbTeam","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","42"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.Designer.cs","SSP0046_ProjectbyDivisionPopupEx","clbEndCustomer","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","43"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.Designer.cs","SSP0046_ProjectbyDivisionPopupEx","clbSalesSite","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","44"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.Designer.cs","SSP0046_ProjectbyDivisionPopupEx","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","45"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.Designer.cs","SSP0046_ProjectbyDivisionPopupEx","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","46"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.Designer.cs","SSP0046_ProjectbyDivisionPopupEx","layoutControlItem4","DevExpress.XtraLayout.LayoutControlItem","","47"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.Designer.cs","SSP0046_ProjectbyDivisionPopupEx","lblDivision","DevExpress.XtraLayout.LayoutControlItem","","48"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.Designer.cs","SSP0046_ProjectbyDivisionPopupEx","lblDivision2","DevExpress.XtraLayout.LayoutControlItem","","49"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.Designer.cs","SSP0046_ProjectbyDivisionPopupEx","emptySpaceItem4","DevExpress.XtraLayout.EmptySpaceItem","","50"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.Designer.cs","SSP0046_ProjectbyDivisionPopupEx","Team","DevExpress.XtraLayout.LayoutControlItem","","51"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.Designer.cs","SSP0046_ProjectbyDivisionPopupEx","lblSalesSite","DevExpress.XtraLayout.LayoutControlItem","","52"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.Designer.cs","SSP0046_ProjectbyDivisionPopupEx","emptySpaceItem5","DevExpress.XtraLayout.EmptySpaceItem","","53"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.Designer.cs","SSP0046_ProjectbyDivisionPopupEx","emptySpaceItem2","DevExpress.XtraLayout.EmptySpaceItem","","54"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.Designer.cs","SSP0046_ProjectbyDivisionPopupEx","layoutControlItem1","DevExpress.XtraLayout.LayoutControlItem","","55"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.Designer.cs","SSP0046_ProjectbyDivisionPopupEx","spdMain","FarPoint.Win.Spread.FpSpread","this","56"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popu
… (truncated, 2611 chars more — 전체는 Fact Pack CSV 참조)
```

### FILE props.csv (243 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","118","usrLayoutControl1","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","122","usrLayoutControl1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","131","layoutControlGroup1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","136","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","139","usrConditionPanel1","Size","new System.Drawing.Size(1284, 95)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","141","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","160","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","171","usrLayoutControl2","Size","new System.Drawing.Size(1284, 95)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","173","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","204","btnMeasure","Size","new System.Drawing.Size(34, 21)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","242","cboDivision","Size","new System.Drawing.Size(257, 20)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","277","chkSum","Size","new System.Drawing.Size(70, 21)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","280","chkSum","Text","""Sum"""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","316","clbPlantSite","Size","new System.Drawing.Size(242, 21)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","352","btnColumn","Size","new System.Drawing.Size(40, 21)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","358","btnColumn","Visible","false"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","390","btnProject","Size","new System.Drawing.Size(39, 21)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","427","txtProject","Size","new System.Drawing.Size(255, 21)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","460","btnItemId","Size","new System.Drawing.Size(37, 21)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","499","cboBucketType","Size","new System.Drawing.Size(256, 20)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","517","drpPeriod","Enabled","false"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","538","drpPeriod","Size","new System.Drawing.Size(180, 20)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","578","clbSalesSite","Size","new System.Drawing.Size(242, 21)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","615","txtItemId","Size","new System.Drawing.Size(255, 21)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","651","clbCustomer","Size","new System.Drawing.Size(247, 21)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","691","clbTeam","Size","new System.Drawing.Size(306, 21)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","704","lblItemType","Size","new System.Drawing.Size(297, 24)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","705","lblItemType","Text","""Item Type"""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","710","layoutControlItem5","Control","this.chkSum"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","714","layoutControlItem5","Size","new System.Drawing.Size(61, 25)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","726","layoutControlItem6","Size","new System.Drawing.Size(128, 25)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","733","layoutControlItem2","Control","this.btnColumn"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","738","layoutControlItem2","Size","new System.Drawing.Size(44, 25)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","748","layoutControlItem7","Size","new System.Drawing.Size(146, 25)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","778","layoutControlGroup2","Size","new System.Drawing.Size(1284, 95)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","783","lblTeam","Control","this.clbTeam"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","787","lblTeam","Size","new System.Drawing.Size(359, 25)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","788","lblTeam","Text","""Team"""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","795","lblCustomer","Control","this.clbCustomer"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","799","lblCustomer","Size","new System.Drawing.Size(346, 25)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","800","lblCustomer","Text","""End Customer"""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","807","Period","Control","this.drpPeriod"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","813","Period","Size","new System.Drawing.Size(236, 25)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","821","lblSalesSite","Control","this.clbSalesSite"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","825","lblSalesSite","Size","new System.Drawing.Size(303, 25)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","826","lblSalesSite","Text","""Sales Site"""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","836","emptySpaceItem8","Size","new System.Drawing.Size(10, 75)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","841","lblModel","Control","this.txtItemId"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","845","lblModel","Size","new System.Drawing.Size(309, 25)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","846","lblModel","Text","""Model"""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","853","lblProject","Control","this.txtProject"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","857","lblProject","Size","new System.Drawing.Size(316, 25)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","858","lblProject","Text","""Project"""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","865","layoutControlItem3","Control","this.btnProject"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","870","layoutControlItem3","Size","new System.Drawing.Size(43, 25)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","877","layoutControlItem1","Control","this.btnItemId"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","882","layoutControlItem1","Size","new System.Drawing.Size(41, 25)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","893","emptySpaceItem1","Size","new System.Drawing.Size(194, 25)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","899","lblPlantSite","Control","this.clbPlantSite"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","902","lblPlantSite","Size","new System.Drawing.Size(303, 25)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","903","lblPlantSite","Text","""Plant Site"""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","913","emptySpaceItem12","Size","new System.Drawing.Size(43, 25)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","921","emptySpaceItem2","Size","new System.Drawing.Size(10, 25)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","929","emptySpaceItem3","Size","new System.Drawing.Size(592, 25)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","934","clbDivision","Control","this.cboDivision"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","937","clbDivision","Size","new System.Drawing.Size(303, 25)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","938","clbDivision","Text","""Division"""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","943","lblBucket","Control","this.cboBucketType"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","948","lblBucket","Size","new System.Drawing.Size(316, 25)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","950","lblBucket","Text","""Bucket"""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","960","emptySpaceItem6","Size","new System.Drawing.Size(10, 25)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","965","layoutControlItem4","Control","this.btnMeasure"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","968","layoutControlItem4","Size","new System.Drawing.Size(38, 25)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","975","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","980","spdMain","Size","new System.Drawing.Size(1284, 479)"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","1041","this","Text","""ShipmentRequest"""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","InitSpreadFooterSum","293","siMain.ActiveSheet.ColumnFooter","Visible","true"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","spdMain_CellDoubleClick","1228","siMain.ActiveSheet.Columns[iCol]","Visible","!siMain.ActiveSheet.Columns[iCol].Visible"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","spdMain_CellDoubleClick","1234","siMain.ActiveSheet.Columns[iCol]","Visible","!siMain.ActiveSheet.Columns[iCol].Visible"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","spdMain_CellDoubleClick","1250","siMain.ActiveSheet.Columns[iCol]","Visible","!siMain.ActiveSheet.Columns[iCol].Visible"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","btnProject_Click","2115","txtProject","Text","sProjectCode"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","btnItemId_Click","2141","txtItemId","Text","sItemId"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","SetSpreadColumn","2179","siMain.ActiveSheet.Columns[iCol]","Visible","true"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","SetSpreadColumn","2184","siMain.ActiveSheet.Columns[iCol]","Visible","chkSum.Checked"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","SetSpreadColumn","2191","siMain.ActiveSheet.Columns[iCol]","Visible","false"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","SetSpreadColumn","2195","siMain.ActiveSheet.Columns[iCol]","Visible","true"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","SetSpreadColumn","2200","siMain.ActiveSheet.Columns[iCol]","Visible","chkSum.Checked"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","SetSpreadColumn","2207","siMain.ActiveSheet.Columns[iCol]","Visible","false"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","SetSpreadColumn","2211","siMain.ActiveSheet.Columns[iCol]","Visible","true"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.Designer.cs","SSP0046_GetBODItemPrjRoutePopup","InitializeComponent","64","usrLayoutControl1","Dock","System.Windows.Forms.DockStyle.Fill"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.Designer.cs","SSP0046_GetBODItemPrjRoutePopup","InitializeComponent","68","usrLayoutControl1","Size","new System.Drawing.Size(657, 184)"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.Designer.cs","SSP0046_GetBODItemPrjRoutePopup","InitializeComponent","77","layoutControlGroup1","Size","new System.Drawing.Size(657, 184)"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.Designer.cs","SSP0046_GetBODItemPrjRoutePopup","InitializeComponent","82","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.Designer.cs","SSP0046_GetBODItemPrjRoutePopup","InitializeComponent","85","usrConditionPanel1","Size","new System.Drawi
… (truncated, 29020 chars more — 전체는 Fact Pack CSV 참조)
```

### FILE grid_effective.csv (94 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"0","코드 하드코딩 전용(메타 없음)","COLUMN_LABEL_NAME","Column || Measure","CODE","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가"
"0","코드 하드코딩 전용(메타 없음)","COLUMN_NAME","ColumnName","CODE","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가"
"0","코드 하드코딩 전용(메타 없음)","LARGE_CLASS_LABEL_NAME","LargeClass","CODE","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가"
"0","코드 하드코딩 전용(메타 없음)","SMALL_CLASS_LABEL_NAME","SmallClass","CODE","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가"
"0","코드 하드코딩 전용(메타 없음)","SORT_METHOD_CODE","Sort","CODE","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가"
"0","코드 하드코딩 전용(메타 없음)","SORT_ORDER_NO","Seq","CODE","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가"
"0","코드 하드코딩 전용(메타 없음)","SUB_TOTAL_FLAG","Sub Total","CODE","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가"
"0","코드 하드코딩 전용(메타 없음)","USER_SELECTABLE_FLAG","USER_SELECTABLE_FLAG","CODE","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가"
"0","코드 하드코딩 전용(메타 없음)","USER_SORT_METHOD_CODE","Sort","CODE","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가"
"BOD Item Master","코드 하드코딩 전용(메타 없음)","BOD_ID","BOD_ID","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"BOD Item Master","코드 하드코딩 전용(메타 없음)","BOD_ITEM_VALID","BOD Item Valid","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"BOD Item Master","코드 하드코딩 전용(메타 없음)","DAYS_FRI","Fri","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"BOD Item Master","코드 하드코딩 전용(메타 없음)","DAYS_MON","Mon","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"BOD Item Master","코드 하드코딩 전용(메타 없음)","DAYS_SAT","Sat","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"BOD Item Master","코드 하드코딩 전용(메타 없음)","DAYS_SUN","Sun","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"BOD Item Master","코드 하드코딩 전용(메타 없음)","DAYS_THU","Thu","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"BOD Item Master","코드 하드코딩 전용(메타 없음)","DAYS_TUE","Tue","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"BOD Item Master","코드 하드코딩 전용(메타 없음)","DAYS_WED","Wed","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"BOD Item Master","코드 하드코딩 전용(메타 없음)","DEPT_NAME_KO","DEPT_NAME_KO","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"BOD Item Master","코드 하드코딩 전용(메타 없음)","END_CUSTOMER","END_CUSTOMER","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"BOD Item Master","코드 하드코딩 전용(메타 없음)","FROM_DIVISION_ID","FROM_DIVISION_ID","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"BOD Item Master","코드 하드코딩 전용(메타 없음)","FROM_SITE","FROM_SITE","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"BOD Item Master","코드 하드코딩 전용(메타 없음)","FROM_SITE_NAME","From Site","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"BOD Item Master","코드 하드코딩 전용(메타 없음)","FROZEN_YYYYMMDD","FROZEN_YYYYMMDD","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"BOD Item Master","코드 하드코딩 전용(메타 없음)","INCOTERMS","Incoterms","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"BOD Item Master","코드 하드코딩 전용(메타 없음)","ITEM_ID","Model","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"BOD Item Master","코드 하드코딩 전용(메타 없음)","LEAD_TIME","L/T(Day)","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"BOD Item Master","코드 하드코딩 전용(메타 없음)","LOCK","LOCK","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"BOD Item Master","코드 하드코딩 전용(메타 없음)","PRIORITY","Priority","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"BOD Item Master","코드 하드코딩 전용(메타 없음)","TO_DIVISION_ID","TO_DIVISION_ID","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"BOD Item Master","코드 하드코딩 전용(메타 없음)","TO_SITE","TO_SITE","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"BOD Item Master","코드 하드코딩 전용(메타 없음)","TO_SITE_NAME","To Site","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"BOD Item Master","코드 하드코딩 전용(메타 없음)","TRANSPORT_MODE","Trans Mode","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Cell Biz","META+코드연결","BOD_ID","BOD ID*","META","","숨김","숨김","","숨김","숨김","숨김","숨김","","","","","",""
"Cell Biz","META+코드연결","DIVISION_ID","Division*","META","","필수","필수","","필수","필수","필수","필수","","","","","",""
"Cell Biz","META+코드연결","END_CUSTOMER","End Customer","META","","필수","필수","","필수","필수","필수","필수","","","","","",""
"Cell Biz","META+코드연결","FCST_TYPE","FCST Type*","META","","기본","기본","","기본","기본","기본","기본","","","","","",""
"Cell Biz","META+코드연결","FROM_SITE","From ( Plant )*","META","","기본","기본","","기본","기본","기본","기본","","","","","",""
"Cell Biz","META+코드연결","INCOTERMS","Incoterms*","META","","기본","기본","","기본","기본","기본","기본","","","","","",""
"Cell Biz","META+코드연결","ITEM_ID","Model*","META","","기본","기본","","기본","기본","기본","기본","","","","","",""
"Cell Biz","META+코드연결","LAST_UPDATED_BY","Requestor","META","","필수","필수","","필수","필수","필수","필수","","","","","",""
"Cell Biz","META+코드연결","MEASURE","Measure*","META","","기본","기본","","기본","기본","기본","기본","","","","","",""
"Cell Biz","META+코드연결","MEASURE_COLOR","MEASUR_COLOR","META","","숨김","숨김","","숨김","숨김","숨김","숨김","","","","","",""
"Cell Biz","META+코드연결","NICK_NAME","Nick Name","META","","기본","기본","","기본","기본","기본","기본","","","","","",""
"Cell Biz","META+코드연결","PROJECT_CODE","Project Code*","META","","기본","기본","","기본","기본","기본","기본","","","","","",""
"Cell Biz","META+코드연결","SHIP_FROZEN","SSP0046","META","","숨김","숨김","","숨김","숨김","숨김","숨김","","","","","",""
"Cell Biz","META+코드연결","TEAM_NAME_KO","Team","META","","필수","필수","","필수","필수","필수","필수","","","","","",""
"Cell Biz","META+코드연결","TO_SITE","To ( Sales-Site )*","META","","기본","기본","","기본","기본","기본","기본","","","","","",""
"Cell Biz","META+코드연결","TR_MODE","Trans Mode*","META","","기본","기본","","기본","기본","기본","기본","","","","","",""
"ItemPopup","META+코드연결","CURRENCY","Currency","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"ItemPopup","META+코드연결","DEPT_ID","Team Code","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"ItemPopup","META+코드연결","DEPT_NAME_KO","Team","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"ItemPopup","META+코드연결","DIVISION_ID","Division Code","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"ItemPopup","META+코드연결","DIVISION_NAME","Division","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"ItemPopup","META+코드연결","END_CUSTOMER","End Customer","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"ItemPopup","META+코드연결","ITEM_CLASS_NAME","Module Type","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"ItemPopup","META+코드연결","ITEM_ID","Model Code","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"ItemPopup","META+코드연결","ITEM_NAME","Model","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"ItemPopup","META+코드연결","ITEM_TYPE","Type Code","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"ItemPopup","META+코드연결","ITEM_TYPE_NAME","Type","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"ItemPopup","META+코드연결","NICK_NAME","Nick Name","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"ItemPopup","META+코드연결","PROJECT_CODE","Project Code","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"ItemPopup","META+코드연결","PROJECT_NAME","Project","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"ItemPopup","META+코드연결","SCM_SITE_ID","Sales Site Code","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"ItemPopup","META+코드연결","SITE_DESCRIPTION","Sales Site","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"Pack Biz","META+코드연결","BOD_ID","BOD ID*","META","","숨김","숨김","","숨김","숨김","숨김","숨김","","","","","",""
"Pack Biz","META+코드연결","DIVISION_ID","Division*","META","","필수","필수","","필수","필수","필수","필수","","","","","",""
"Pack Biz","META+코드연결","END_CUSTOMER","End Customer","META","","필수","필수","","필수","필수","필수","필수","","","","","",""
"Pack Biz","META+코드연결","FCST_TYPE","FCST Type*","META","","기본","기본","","기본","기본","기본","기본","","","","","",""
"Pack Biz","META+코드연결","FROM_SITE","From ( Plant )*","META","","기본","기본","","기본","기본","기본","기본","","","","","",""
"Pack Biz","META+코드연결","INCOTERMS","Incoterms*","META","","기본","기본","","기본","기본","기본","기본","","","","","",""
"Pack Biz","META+코드연결","ITEM_ID","Model*","META","","기본","기본","","기본","기본","기본","기본","","","","","",""
"Pack Biz","META+코드연결","LAST_UPDATED_BY","Requestor","META","","필수","필수","","필수","필수","필수","필수","","","","","",""
"Pack Biz","META+코드연결","MEASURE","Measure*","META","","기본","기본","","기본","기본","기본","기본","","","","","",""
"Pack Biz","META+코드연결","MEASURE_COLOR","MEASUR_COLOR","META","","숨김","숨김","","숨김","숨김","숨김","숨김","","","","","",""
"Pack Biz","META+코드연결","NICK_NAME","Nick Name","META","","기본","기본","","기본","기본","기본","기본","","","","","",""
"Pack Biz","META+코드연결","PROJECT_CODE","Project Code*","META","","기본","기본","","기본","기본","기본","기본","","","","","",""
"Pack Biz","META+코드연결","SHIP_FROZEN","SSP0046","META","","숨김","숨김","","숨김","숨김","숨김","숨김","","","","","",""
"Pack Biz","META+코드연결","TEAM_NAME_KO","Team","META","","필수","필수","","필수","필수","필수","필수","","","","","",""
"Pack Biz","META+코드연결","TO_SITE","To ( Sales-Site )*","META","","기본","기본","","기본","기본","기본","기본","","","","","",""
"Pack Biz","META+코드연결","TR_MODE","Trans Mode*","META","","기본","기본","","기본","기본","기본","기본","","","","","",""
"ProjectPopup","META+코드연결","BIZ_TYPE","Biz.Type Code","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"ProjectPopup","META+코드연결","BIZ_TYPE_NAME","Biz.Type","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"ProjectPopup","META+코드연결","CURRENCY","Currency","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"ProjectPopup","META+코드연결","DEPT_ID","Team Code","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"ProjectPopup","META+코드연결","DEPT_NAME_KO","Team","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"ProjectPopup","META+코드연결","DIVISION_ID","Division Code","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"ProjectPopup","META+코드연결","DIVISION_NAME","Division","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"ProjectPopup","META+코드연결","END_CUSTOMER","End Customer","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"ProjectPopup","META+코드연결","PROJECT_CODE","Project Code","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"ProjectPopup","META+코드연결","PROJECT_NAME","Project","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"ProjectPopup","META+코드연결","PROJECT_OWNER","Owner","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"ProjectPopup","META+코드연결","PROJECT_STATUS","Status","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"ProjectPopup","META+코드연결","PROJECT_VER_SEQ","Version Seq","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
```

### FILE grid_code.csv (158 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","CreateSpread","263","Pack Biz","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Pack Biz ¦ Pack Biz ¦ 3 ¦ 1 ¦ 40","","","spdMain ¦ SpdSheet.shtPack ¦ SpdSheet.shtPack ¦ 3 ¦ 1 ¦ 40"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","CreateSpread","264","Pack Biz","SHEET","GetSheetInfo","HARDCODED","","","","{?spdMain.Name} ¦ Pack Biz","","","spdMain.Name ¦ SpdSheet.shtPack"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","CreateSpread","265","Pack Biz","SHEET","ChangeSheet","HARDCODED","","","","Pack Biz","","","SpdSheet.shtPack"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","CreateSpread","268","Cell Biz","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Cell Biz ¦ Cell Biz ¦ 3 ¦ 1 ¦ 40","","","spdMain ¦ SpdSheet.shtCell ¦ SpdSheet.shtCell ¦ 3 ¦ 1 ¦ 40"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","CreateSpread","269","Cell Biz","SHEET","GetSheetInfo","HARDCODED","","","","{?spdMain.Name} ¦ Cell Biz","","","spdMain.Name ¦ SpdSheet.shtCell"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","CreateSpread","270","Cell Biz","SHEET","ChangeSheet","HARDCODED","","","","Cell Biz","","","SpdSheet.shtCell"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","CreateSpread","273","Pack Biz","SHEET","ChangeSheet","HARDCODED","","","","Pack Biz","","","SpdSheet.shtPack"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","InitSpread","280","","META_BUILD","CreateSheetHeaderColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, SpdSheet.shtPack)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtCell)} || {?GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex)} ¦ 3 ¦ {?client.ExecuteDataSet(request).DataSet.Tables[0]}","siObj,iColumnHeaderRowCount,dtSheetColumnConfig","","siMain ¦ 3 ¦ dtTitle"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","InitSpread","284","","LOCAL_METHOD","local:SetSpreadHeaderSpan","EXPR","","","","{?client.ExecuteDataSet(request).DataSet.Tables[0]}","","if(dtTitle != null && dtTitle.Rows.Count > 0)","dtTitle"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","InitSpread","285","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","","","if(dtTitle != null && dtTitle.Rows.Count > 0)",""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","SetSpreadHeaderSpan","335","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","0 ¦ 0 ¦ 3 ¦ 1 ¦ 20 ¦ {?string.Empty} || {?dr[DefColumns.ColumnLabel]} || {?dr[DefColumns.LargeLabelName]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dt.Rows) ⟫ if(""0""<= iSmallStartCol)","0 ¦ iCellCnt ¦ 3 ¦ 1 ¦ 20 ¦ sColumnLabel ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","SetSpreadHeaderSpan","343","","OVERRIDE","VisibleColumns","EXPR","","","","0 ¦ {?false}","iIndex,bVisible","foreach(dr in dt.Rows) ⟫ else!(""0""<= iSmallStartCol) ⟫ if(dr[""COLUMN_NAME""].ToString().IndexOf(""B_"") > 0)","iCellCnt ¦ false"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","SetSpreadHeaderSpan","354","","OVERRIDE","set:ForeColor","DB_DRIVEN","","","","{?dr[""DAY_CODE""].ToString() == ""SAT""? Color.Blue : Color.Red}","ForeColor","foreach(dr in dt.Rows) ⟫ else!(""0""<= iSmallStartCol) ⟫ else!(dr[""COLUMN_NAME""].ToString().IndexOf(""B_"") > 0) ⟫ if(dr[""DAY_CODE""].ToString() == ""SAT""|| dr[""DAY_CODE""].ToString() == ""SUN"")","dr[DefColumns.DayCode].ToString() == DefColumnsLabel.Saturda…"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","SetSpreadHeaderSpan","360","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","0 ¦ {?siMain.GetColumnIndex(DefColumns.Requestor)}1 || {?iLargeStartCol}1 || {?iLargeStartCol}0 ¦ 1 ¦ 1 || 0 ¦ 20 ¦ {?dt.Rows[0][7]} || {?dr[DefColumns.LargeLabelName]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dt.Rows) ⟫ else!(""0""<= iSmallStartCol) ⟫ if(sLargeSpanName != sLargeLabelName)","0 ¦ iLargeStartCol ¦ 1 ¦ iLargeSpanCnt ¦ 20 ¦ sLargeSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","SetSpreadHeaderSpan","361","","OTHER","ColumnHeaderSpan","EXPR","","","","1 ¦ {?siMain.GetColumnIndex(DefColumns.Requestor)}1 || {?iLargeStartCol}1 || {?iLargeStartCol}0 ¦ 2 ¦ 1 ¦ 20 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dt.Rows) ⟫ else!(""0""<= iSmallStartCol) ⟫ if(sLargeSpanName != sLargeLabelName)","1 ¦ iLargeStartCol ¦ 2 ¦ 1 ¦ 20 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","SetSpreadHeaderSpan","366","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","1 ¦ {?siMain.GetColumnIndex(DefColumns.Requestor)}1 || {?iSmallStartCol}1 || {?iSmallStartCol}0 ¦ 1 ¦ 1 || 0 ¦ 20 ¦ {?dt.Rows[0][6]} || {?dr[DefColumns.SmallLabelName]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dt.Rows) ⟫ else!(""0""<= iSmallStartCol) ⟫ if(sLargeSpanName != sLargeLabelName)","1 ¦ iSmallStartCol ¦ 1 ¦ iSmallSpanCnt ¦ 20 ¦ sSmallSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","SetSpreadHeaderSpan","367","","OTHER","ColumnHeaderSpan","EXPR","","","","2 ¦ {?siMain.GetColumnIndex(DefColumns.Requestor)}1 || {?iSmallStartCol}1 || {?iSmallStartCol}0 ¦ 1 ¦ 1 ¦ 30 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dt.Rows) ⟫ else!(""0""<= iSmallStartCol) ⟫ if(sLargeSpanName != sLargeLabelName)","2 ¦ iSmallStartCol ¦ 1 ¦ 1 ¦ 30 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","SetSpreadHeaderSpan","374","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","1 ¦ {?siMain.GetColumnIndex(DefColumns.Requestor)}1 || {?iSmallStartCol}1 || {?iSmallStartCol}0 ¦ 1 ¦ 1 || 0 ¦ 20 ¦ {?dt.Rows[0][6]} || {?dr[DefColumns.SmallLabelName]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dt.Rows) ⟫ else!(""0""<= iSmallStartCol) ⟫ else!(sLargeSpanName != sLargeLabelName) ⟫ if(sSmallSpanName != sSmallLabelName)","1 ¦ iSmallStartCol ¦ 1 ¦ iSmallSpanCnt ¦ 20 ¦ sSmallSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","SetSpreadHeaderSpan","375","","OTHER","ColumnHeaderSpan","EXPR","","","","2 ¦ {?siMain.GetColumnIndex(DefColumns.Requestor)}1 || {?iSmallStartCol}1 || {?iSmallStartCol}0 ¦ 1 ¦ 1 ¦ 20 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dt.Rows) ⟫ else!(""0""<= iSmallStartCol) ⟫ else!(sLargeSpanName != sLargeLabelName) ⟫ if(sSmallSpanName != sSmallLabelName)","2 ¦ iSmallStartCol ¦ 1 ¦ 1 ¦ 20 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","SetSpreadHeaderSpan","386","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","1 ¦ {?siMain.GetColumnIndex(DefColumns.Requestor)}1 || {?iSmallStartCol}1 || {?iSmallStartCol}0 ¦ 1 ¦ 1 || 0 ¦ 20 ¦ {?dt.Rows[0][6]} || {?dr[DefColumns.SmallLabelName]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ iSmallStartCol ¦ 1 ¦ iSmallSpanCnt ¦ 20 ¦ sSmallSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","SetSpreadHeaderSpan","387","","OTHER","ColumnHeaderSpan","EXPR","","","","2 ¦ {?siMain.GetColumnIndex(DefColumns.Requestor)}1 || {?iSmallStartCol}1 || {?iSmallStartCol}0 ¦ 1 ¦ 1 ¦ 20 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","2 ¦ iSmallStartCol ¦ 1 ¦ 1 ¦ 20 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","SetSpreadHeaderSpan","388","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","0 ¦ {?siMain.GetColumnIndex(DefColumns.Requestor)}1 || {?iLargeStartCol}1 || {?iLargeStartCol}0 ¦ 1 ¦ 1 || 0 ¦ 20 ¦ {?dt.Rows[0][7]} || {?dr[DefColumns.LargeLabelName]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","0 ¦ iLargeStartCol ¦ 1 ¦ iLargeSpanCnt ¦ 20 ¦ sLargeSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","SetSpreadHeaderSpan","389","","OTHER","ColumnHeaderSpan","EXPR","","","","1 ¦ {?siMain.GetColumnIndex(DefColumns.Requestor)}1 || {?iLargeStartCol}1 || {?iLargeStartCol}0 ¦ 2 ¦ 1 ¦ 20 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ iLargeStartCol ¦ 2 ¦ 1 ¦ 20 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","EditButton","461","","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?fps.ActiveSheetIndex}","","if(this.fps != null)","spdMain.Name ¦ fps.ActiveSheetIndex"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","FindData","669","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","","","if(siMain.GetMaxRowIndex() >= 0)",""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","SaveData","824","","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?fps.ActiveSheetIndex}","","","spdMain.Name ¦ fps.ActiveSheetIndex"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","InsertRow","1020","","OTHER","SetCellTypeCombo","EXPR","","","FCST_TYPE","{?siMain.ActiveRowIndex} ¦ {?siMain.GetColumnIndex(DefColumns.FcstType)} ¦ {?Data.Common(Data.Type.FCST_TYPE)}","iRow,iCol,dt","if(siMain != null && siMain.IsLock(siMain.SheetName) == false) ⟫ if(siMain.SheetName == siMain.ActiveSheet.SheetName)","siMain.ActiveRowIndex ¦ siMain.GetColumnIndex(DefColumns.FcstType) ¦ dtFcstType"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","InsertRow","1022","","OTHER","SetCellTypeCombo","EXPR","","","MEASURE","{?siMain.ActiveRowIndex} ¦ {?siMain.GetColumnIndex(DefColumns.Measure)} ¦ {?Data.Common(Data.Type.Measure)} || {?Data.Common(Data.Type.Measure, false, ""SSP0046"", siMain.ActiveSheet.SheetName)} || {?Data.Common(Data.Type.MktFcstEditMeasure, false, sDivisionID, sScmSiteID, """", """", """")}","iRow,iCol,dt","if(siMain != null && siMain.IsLock(siMain.SheetName) == false) ⟫ if(siMain.SheetName == siMain.ActiveSheet.SheetName)","siMain.ActiveRowIndex ¦ siMain.GetColumnIndex(DefColumns.Measure) ¦ dtMeasure"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","cboBucketType_SelectedIndexChanged","1153","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","","","if(siMain != null)",""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","spdMain_ComboSelChange","1175","","OTHER","SetCellTypeCombo","EXPR","","","FROM_SITE","{?e.Row} ¦ {?siMain.GetColumnIndex(DefColumns.FromSite)} ¦ {?Data.UserSiteByEndCustomer(UserInfoContext.Current[""NowGroupID""], UserInfoContext.Current.UserId, sDivision, sEndCustome…} || {?Data.UserSiteByEndCustomerAuth(UserInfoContext.Current[""NowGroupID""], UserInfoContext.Current.UserId, sDivision, sEndCus…}","iRow,iCol,dt","if(e.Column == siMain.GetColumnIndex(""END_CUSTOMER""))","e.Row ¦ siMain.GetColumnIndex(DefColumns.FromSite) ¦ dtSalesSite"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","spdMain_ComboSelChange","1212","","OTHER","SetCellTypeCombo","EXPR","","","MEASURE","{?siMain.ActiveRowIndex} ¦ {?siMain.GetColumnIndex(DefColumns.Measure)} ¦ {?Data.Common(Data.Type.Measure)} || {?Data.Common(Data.Type.Measure, false, ""SSP0046"", siMain.ActiveSheet.SheetName)} || {?Data.Common(Data.Type.MktFcstEditMeasure, false, sDivisionID, sScmSiteID, """", """", """")}","iRow,iCol,dt","else!(e.Column == siMain.GetColumnIndex(""END_CUSTOMER"")) ⟫ if(e.Column == siMain.GetColumnIndex(""FROM_SITE"")) ⟫ if(siMain.GetColumnIndex(DefColumns.Division) != -1 && siMain.GetColumnIndex(""FROM_SITE"") != -1)","siMain.ActiveRowIndex ¦ siMain.GetColumnIndex(DefColumns.Measure) ¦ dtMeasure"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","spdMain_CellDoubleClick","1228","","OVERRIDE","set:Visible","EXPR","","","","{?!siMain.ActiveSheet.Columns[iCol].Visible}","Visible","if(e.ColumnHeader) ⟫ if(siMain.GetColumnTag(e.Column).IndexOf(""M_"") == 0) ⟫ for(iCol < siMain.GetMaxColumnIndex()) ⟫ if(siMain.GetColumnTag(iCol).IndexOf(""W_"") == 0)","!siMain.ActiveSheet.Columns[iCol].Visible"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","spdMain_CellDoubleClick","1234","","OVERRIDE","set:Visible","EXPR","","","","{?!siMain.ActiveSheet.Columns[iCol].Visible}","Visible","if(e.ColumnHeader) ⟫ if(siMain.GetColumnTag(e.Column).IndexOf(""M_"") == 0) ⟫ for(iCol < siMain.GetMaxColumnIndex()) ⟫ else!(siMain.GetColumnTag(iCol).IndexOf(""W_"") == 0) ⟫ if(siMain.GetColumnTag(iCol).IndexOf(""D_"") == 0) ⟫ if(siMain.ActiveSheet.Columns[iCol].Visible)","!siMain.ActiveSheet.Columns[iCol].Visible"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","spdMain_CellDoubleClick","1250","","OVERRIDE","set:Visible","EXPR","","","","{?!siMain.ActiveSheet.Columns[iCol].Visible}","Visible","if(e.ColumnHeader) ⟫ else!(siMain.GetColumnTag(e.Column).IndexOf(""M_"") == 0) ⟫ if(siMain.GetColumnTag(e.Column).IndexOf(""W_"") == 0) ⟫ for(iCol < siMain.GetMaxColumnIndex()) ⟫ if(siMain.GetColumnTag(iCol).IndexOf(""D_"") == 0)","!siMain.ActiveSheet.Columns[iCol].Visible"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","chkSum_CheckedChanged","2163","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","","","if(siMain != null)",""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","SetSpreadColumn","2179","","OVERRIDE","set:Visible","EXPR","","","","{?true}","Visible","for(iCol <= siMain.GetMaxColumnIndex()) ⟫ if(cboBucketType.ControlValues == ""DAILY"") ⟫ if(siMain.GetColumnTag(iCol).IndexOf(""D_"") == 0 || siMain.GetColumnTag(iCol).IndexOf(""W_"") == 0)","true"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","SetSpreadColumn","2184","","OVERRIDE","set:Visible","EXPR","","","","{?chkSum.Checked}","Visible","for(iCol <= siMain.GetMaxColumnIndex()) ⟫ if(cboBucketType.ControlValues == ""DAILY"") ⟫ if(siMain.GetColumnTag(iCol).IndexOf(""M_"") == 0 || siMain.GetColumnTag(iCol).IndexOf(""W_"") == 0)","chkSum.Checked"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","SetSpreadColumn","2191","","OVERRIDE","set:Visible","EXPR","","","","{?false}","Visible","for(iCol <= siMain.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == ""DAILY"") ⟫ if(cboBucketType.ControlValues == ""WEEKLY"") ⟫ if(siMain.GetColumnTag(iCol).IndexOf(""D_"") == 0)","false"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","SetSpreadColumn","2195","","OVERRIDE","set:Visible","EXPR","","","","{?true}","Visible","for(iCol <= siMain.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == ""DAILY"") ⟫ if(cboBucketType.ControlValues == ""WEEKLY"") ⟫ else!(siMain.GetColumnTag(iCol).IndexOf(""D_"") == 0) ⟫ if(siMain.GetColumnTag(iCol).IndexOf(""W_"") == 0)","true"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","SetSpreadColumn","2200","","OVERRIDE","set:Visible","EXPR","","","","{?chkSum.Checked}","Visible","for(iCol <= siMain.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == ""DAILY"") ⟫ if(cboBucketType.ControlValues == ""WEEKLY"") ⟫ if(siMain.GetColumnTag(iCol).IndexOf(""M_"") == 0)","chkSum.Checked"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","SetSpreadColumn","2207","","OVERRIDE","set:Visible","EXPR","","","","{?false}","Visible","for(iCol <= siMain.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == ""DAILY"") ⟫ else!(cboBucketType.ControlValues == ""WEEKLY"") ⟫ if(cboBucketType.ControlValues == ""MONTHLY"") ⟫ if(siMain.GetColumnTag(iCol).IndexOf(""D_"") == 0 || siMain.GetColumnTag(iCol).IndexOf(""W_"") == 0)","false"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","SetSpreadColumn","2211","","OVERRIDE","set:Visible","EXPR","","","","{?true}","Visible","for(iCol <= siMain.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == ""DAILY"") ⟫ else!(cboBucketType.ControlValues == ""WEEKLY"") ⟫ if(cboBucketType.ControlValues == ""MONTHLY"") ⟫ else!(siMain.GetColumnTag(iCol).IndexOf(""D_"") == 0 || siMain.GetColumnTag(iCol).IndexOf(""W_"") == 0) ⟫ if(siMain.GetColumnTag(iCol).IndexOf(""M_"") == 0)","true"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","1001","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","1002","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","1003","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.Designer.cs","SSP0046_ShipmentRequest","InitializeComponent","1004","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","CreateSpread","198","BOD Item Master","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ BOD Item Master ¦ BOD Item Master ¦ 2 ¦ 1 ¦ 30","","","spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 2 ¦ 1 ¦ 30"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","CreateSpread","199","BOD Item Master","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?spdMain.ActiveSheetIndex}","","","spdMain.Name ¦ spdMain.ActiveSheetIndex"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","CreateSpread","200","BOD Item Master","SHEET","ChangeSheet","EXPR","","","","","","",""
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","205","","SHEET","InitSheet","EXPR","","","","{?siMain.SheetName}","","","siMain.SheetName"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","208","","COLUMN","AddTextColumn","HARDCODED","LOCK","LOCK","","LOCK ¦ LOCK ¦ {?FPMerge.None} ¦ 90 ¦ {?false} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefColumnLabel.LOCK ¦ DefColumns.LOCK ¦ FPMerge.None ¦ 90 ¦ false ¦ FPHAlign.Center ¦ FPVAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","209","","COLUMN","AddTextColumn","HARDCODED","FROM_SITE","FROM_SITE","","FROM_SITE ¦ FROM_SITE ¦ {?FPMerge.None} ¦ 110 ¦ {?false} ¦ {?FPHAlign.Left} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefColumnLabel.FROM_SITE ¦ DefColumns.FROM_SITE ¦ FPMerge.None ¦ 110 ¦ false ¦ FPHAlign.Left ¦ FPVAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","210","","COLUMN","AddTextColumn","HARDCODED","FROM_DIVISION_ID","FROM_DIVISION_ID","","FROM_DIVISION_ID ¦ FROM_DIVISION_ID ¦ {?FPMerge.None} ¦ 110 ¦ {?false} ¦ {?FPHAlign.Left} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefColumnLabel.FROM_DIVISION_ID ¦ DefColumns.FROM_DIVISION_ID ¦ FPMerge.None ¦ 110 ¦ false ¦ FPHAlign.Left ¦ FPVAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","211","","COLUMN","AddTextColumn","HARDCODED","From Site","FROM_SITE_NAME","","From Site ¦ FROM_SITE_NAME ¦ {?FPMerge.None} ¦ 140 ¦ {?true} ¦ {?FPHAlign.Left} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefColumnLabel.FROM_SITE_NAME ¦ DefColumns.FROM_SITE_NAME ¦ FPMerge.None ¦ 140 ¦ true ¦ FPHAlign.Left ¦ FPVAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","212","","COLUMN","AddTextColumn","HARDCODED","TO_SITE","TO_SITE","","TO_SITE ¦ TO_SITE ¦ {?FPMerge.None} ¦ 110 ¦ {?false} ¦ {?FPHAlign.Left} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefColumnLabel.TO_SITE ¦ DefColumns.TO_SITE ¦ FPMerge.None ¦ 110 ¦ false ¦ FPHAlign.Left ¦ FPVAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","213","","COLUMN","AddTextColumn","HARDCODED","TO_DIVISION_ID","TO_DIVISION_ID","","TO_DIVISION_ID ¦ TO_DIVISION_ID ¦ {?FPMerge.None} ¦ 110 ¦ {?false} ¦ {?FPHAlign.Left} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefColumnLabel.TO_DIVISION_ID ¦ DefColumns.TO_DIVISION_ID ¦ FPMerge.None ¦ 110 ¦ false ¦ FPHAlign.Left ¦ FPVAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","214","","COLUMN","AddTextColumn","HARDCODED","To Site","TO_SITE_NAME","","To Site ¦ TO_SITE_NAME ¦ {?FPMerge.None} ¦ 140 ¦ {?true} ¦ {?FPHAlign.Left} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefColumnLabel.TO_SITE_NAME ¦ DefColumns.TO_SITE_NAME ¦ FPMerge.None ¦ 140 ¦ true ¦ FPHAlign.Left ¦ FPVAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","215","","COLUMN","AddTextColumn","HARDCODED","Model","ITEM_ID","","Model ¦ ITEM_ID ¦ {?FPMerge.None} ¦ 150 ¦ {?true} ¦ {?FPHAlign.Left} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefColumnLabel.ITEM_ID ¦ DefColumns.ITEM_ID ¦ FPMerge.None ¦ 150 ¦ true ¦ FPHAlign.Left ¦ FPVAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","216","","COLUMN","AddTextColumn","HARDCODED","Priority","PRIORITY","","Priority ¦ PRIORITY ¦ {?FPMerge.None} ¦ 70 ¦ {?true} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefColumnLabel.PRIORITY ¦ DefColumns.PRIORITY ¦ FPMerge.None ¦ 70 ¦ true ¦ FPHAlign.Center ¦ FPVAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","217","","COLUMN","AddTextColumn","HARDCODED","BOD_ID","BOD_ID","","BOD_ID ¦ BOD_ID ¦ {?FPMerge.None} ¦ 110 ¦ {?false} ¦ {?FPHAlign.Left} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefColumnLabel.BOD_ID ¦ DefColumns.BOD_ID ¦ FPMerge.None ¦ 110 ¦ false ¦ FPHAlign.Left ¦ FPVAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","218","","COLUMN","AddTextColumn","HARDCODED","FROZEN_YYYYMMDD","FROZEN_YYYYMMDD","","FROZEN_YYYYMMDD ¦ FROZEN_YYYYMMDD ¦ {?FPMerge.None} ¦ 110 ¦ {?false} ¦ {?FPHAlign.Left} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefColumnLabel.FROZEN_YYYYMMDD ¦ DefColumns.FROZEN_YYYYMMDD ¦ FPMerge.None ¦ 110 ¦ false ¦ FPHAlign.Left ¦ FPVAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","219","","COLUMN","AddTextColumn","HARDCODED","Incoterms","INCOTERMS","","Incoterms ¦ INCOTERMS ¦ {?FPMerge.None} ¦ 70 ¦ {?true} ¦ {?FPHAlign.Left} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefColumnLabel.INCOTERMS ¦ DefColumns.INCOTERMS ¦ FPMerge.None ¦ 70 ¦ true ¦ FPHAlign.Left ¦ FPVAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","220","","COLUMN","AddTextColumn","HARDCODED","Trans Mode","TRANSPORT_MODE","","Trans Mode ¦ TRANSPORT_MODE ¦ {?FPMerge.None} ¦ 70 ¦ {?true} ¦ {?FPHAlign.Left} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefColumnLabel.TRANSPORT_MODE ¦ DefColumns.TRANSPORT_MODE ¦ FPMerge.None ¦ 70 ¦ true ¦ FPHAlign.Left ¦ FPVAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","221","","COLUMN","AddTextColumn","HARDCODED","BOD Item Valid","BOD_ITEM_VALID","","BOD Item Valid ¦ BOD_ITEM_VALID ¦ {?FPMerge.None} ¦ 60 ¦ {?true} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefColumnLabel.BOD_ITEM_VALID ¦ DefColumns.BOD_ITEM_VALID ¦ FPMerge.None ¦ 60 ¦ true ¦ FPHAlign.Center ¦ FPVAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","222","","COLUMN","AddTextColumn","HARDCODED","Mon","DAYS_MON","","Mon ¦ DAYS_MON ¦ {?FPMerge.None} ¦ 45 ¦ {?true} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefColumnLabel.VOYAGE_MON ¦ DefColumns.VOYAGE_MON ¦ FPMerge.None ¦ 45 ¦ true ¦ FPHAlign.Center ¦ FPVAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","223","","COLUMN","AddTextColumn","HARDCODED","Tue","DAYS_TUE","","Tue ¦ DAYS_TUE ¦ {?FPMerge.None} ¦ 45 ¦ {?true} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefColumnLabel.VOYAGE_TUE ¦ DefColumns.VOYAGE_TUE ¦ FPMerge.None ¦ 45 ¦ true ¦ FPHAlign.Center ¦ FPVAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","224","","COLUMN","AddTextColumn","HARDCODED","Wed","DAYS_WED","","Wed ¦ DAYS_WED ¦ {?FPMerge.None} ¦ 45 ¦ {?true} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefColumnLabel.VOYAGE_WED ¦ DefColumns.VOYAGE_WED ¦ FPMerge.None ¦ 45 ¦ true ¦ FPHAlign.Center ¦ FPVAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","225","","COLUMN","AddTextColumn","HARDCODED","Thu","DAYS_THU","","Thu ¦ DAYS_THU ¦ {?FPMerge.None} ¦ 45 ¦ {?true} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefColumnLabel.VOYAGE_THU ¦ DefColumns.VOYAGE_THU ¦ FPMerge.None ¦ 45 ¦ true ¦ FPHAlign.Center ¦ FPVAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","226","","COLUMN","AddTextColumn","HARDCODED","Fri","DAYS_FRI","","Fri ¦ DAYS_FRI ¦ {?FPMerge.None} ¦ 45 ¦ {?true} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefColumnLabel.VOYAGE_FRI ¦ DefColumns.VOYAGE_FRI ¦ FPMerge.None ¦ 45 ¦ true ¦ FPHAlign.Center ¦ FPVAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","227","","COLUMN","AddTextColumn","HARDCODED","Sat","DAYS_SAT","","Sat ¦ DAYS_SAT ¦ {?FPMerge.None} ¦ 45 ¦ {?true} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefColumnLabel.VOYAGE_SAT ¦ DefColumns.VOYAGE_SAT ¦ FPMerge.None ¦ 45 ¦ true ¦ FPHAlign.Center ¦ FPVAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","228","","COLUMN","AddTextColumn","HARDCODED","Sun","DAYS_SUN","","Sun ¦ DAYS_SUN ¦ {?FPMerge.None} ¦ 45 ¦ {?true} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefColumnLabel.VOYAGE_SUN ¦ DefColumns.VOYAGE_SUN ¦ FPMerge.None ¦ 45 ¦ true ¦ FPHAlign.Center ¦ FPVAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","229","","COLUMN","AddTextColumn","HARDCODED","L/T(Day)","LEAD_TIME","","L/T(Day) ¦ LEAD_TIME ¦ {?FPMerge.None} ¦ 90 ¦ {?true} ¦ {?FPHAlign.Right} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefColumnLabel.LEAD_TIME ¦ DefColumns.LEAD_TIME ¦ FPMerge.None ¦ 90 ¦ true ¦ FPHAlign.Right ¦ FPVAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","230","","COLUMN","AddTextColumn","HARDCODED","END_CUSTOMER","END_CUSTOMER","","END_CUSTOMER ¦ END_CUSTOMER ¦ {?FPMerge.None} ¦ 90 ¦ {?false} ¦ {?FPHAlign.Right} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefColumnLabel.END_CUSTOMER ¦ DefColumns.END_CUSTOMER ¦ FPMerge.None ¦ 90 ¦ false ¦ FPHAlign.Right ¦ FPVAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","231","","COLUMN","AddTextColumn","HARDCODED","DEPT_NAME_KO","DEPT_NAME_KO","","DEPT_NAME_KO ¦ DEPT_NAME_KO ¦ {?FPMerge.None} ¦ 90 ¦ {?false} ¦ {?FPHAlign.Right} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefColumnLabel.DEPT_NAME_KO ¦ DefColumns.DEPT_NAME_KO ¦ FPMerge.None ¦ 90 ¦ false ¦ FPHAlign.Right ¦ FPVAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","234","","OTHER","ColumnHeaderSpan","EXPR","","","LOCK","0 ¦ {?siMain.GetColumnIndex(DefColumns.LOCK)} ¦ 2 ¦ 1 ¦ 30 ¦ LOCK ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","0 ¦ siMain.GetColumnIndex(DefColumns.LOCK) ¦ 2 ¦ 1 ¦ 30 ¦ DefColumnLabel.LOCK ¦ FPHAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","235","","OTHER","ColumnHeaderSpan","EXPR","","","FROM_SITE","0 ¦ {?siMain.GetColumnIndex(DefColumns.FROM_SITE)} ¦ 2 ¦ 1 ¦ 30 ¦ FROM_SITE ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","0 ¦ siMain.GetColumnIndex(DefColumns.FROM_SITE) ¦ 2 ¦ 1 ¦ 30 ¦ DefColumnLabel.FROM_SITE ¦ FPHAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","236","","OTHER","ColumnHeaderSpan","EXPR","","","FROM_DIVISION_ID","0 ¦ {?siMain.GetColumnIndex(DefColumns.FROM_DIVISION_ID)} ¦ 2 ¦ 1 ¦ 30 ¦ FROM_DIVISION_ID ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","0 ¦ siMain.GetColumnIndex(DefColumns.FROM_DIVISION_ID) ¦ 2 ¦ 1 ¦ 30 ¦ DefColumnLabel.FROM_DIVISION_ID ¦ FPHAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","237","","OTHER","ColumnHeaderSpan","EXPR","","","FROM_SITE_NAME","0 ¦ {?siMain.GetColumnIndex(DefColumns.FROM_SITE_NAME)} ¦ 2 ¦ 1 ¦ 30 ¦ From Site ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","0 ¦ siMain.GetColumnIndex(DefColumns.FROM_SITE_NAME) ¦ 2 ¦ 1 ¦ 30 ¦ DefColumnLabel.FROM_SITE_NAME ¦ FPHAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","238","","OTHER","ColumnHeaderSpan","EXPR","","","TO_SITE","0 ¦ {?siMain.GetColumnIndex(DefColumns.TO_SITE)} ¦ 2 ¦ 1 ¦ 30 ¦ TO_SITE ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","0 ¦ siMain.GetColumnIndex(DefColumns.TO_SITE) ¦ 2 ¦ 1 ¦ 30 ¦ DefColumnLabel.TO_SITE ¦ FPHAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","239","","OTHER","ColumnHeaderSpan","EXPR","","","TO_DIVISION_ID","0 ¦ {?siMain.GetColumnIndex(DefColumns.TO_DIVISION_ID)} ¦ 2 ¦ 1 ¦ 30 ¦ TO_DIVISION_ID ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","0 ¦ siMain.GetColumnIndex(DefColumns.TO_DIVISION_ID) ¦ 2 ¦ 1 ¦ 30 ¦ DefColumnLabel.TO_DIVISION_ID ¦ FPHAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","240","","OTHER","ColumnHeaderSpan","EXPR","","","TO_SITE_NAME","0 ¦ {?siMain.GetColumnIndex(DefColumns.TO_SITE_NAME)} ¦ 2 ¦ 1 ¦ 30 ¦ To Site ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","0 ¦ siMain.GetColumnIndex(DefColumns.TO_SITE_NAME) ¦ 2 ¦ 1 ¦ 30 ¦ DefColumnLabel.TO_SITE_NAME ¦ FPHAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","241","","OTHER","ColumnHeaderSpan","EXPR","","","ITEM_ID","0 ¦ {?siMain.GetColumnIndex(DefColumns.ITEM_ID)} ¦ 2 ¦ 1 ¦ 30 ¦ Model ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","0 ¦ siMain.GetColumnIndex(DefColumns.ITEM_ID) ¦ 2 ¦ 1 ¦ 30 ¦ DefColumnLabel.ITEM_ID ¦ FPHAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","242","","OTHER","ColumnHeaderSpan","EXPR","","","PRIORITY","0 ¦ {?siMain.GetColumnIndex(DefColumns.PRIORITY)} ¦ 2 ¦ 1 ¦ 30 ¦ Priority ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","0 ¦ siMain.GetColumnIndex(DefColumns.PRIORITY) ¦ 2 ¦ 1 ¦ 30 ¦ DefColumnLabel.PRIORITY ¦ FPHAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","243","","OTHER","ColumnHeaderSpan","EXPR","","","BOD_ID","0 ¦ {?siMain.GetColumnIndex(DefColumns.BOD_ID)} ¦ 2 ¦ 1 ¦ 30 ¦ BOD_ID ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","0 ¦ siMain.GetColumnIndex(DefColumns.BOD_ID) ¦ 2 ¦ 1 ¦ 30 ¦ DefColumnLabel.BOD_ID ¦ FPHAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","244","","OTHER","ColumnHeaderSpan","EXPR","","","FROZEN_YYYYMMDD","0 ¦ {?siMain.GetColumnIndex(DefColumns.FROZEN_YYYYMMDD)} ¦ 2 ¦ 1 ¦ 30 ¦ FROZEN_YYYYMMDD ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","0 ¦ siMain.GetColumnIndex(DefColumns.FROZEN_YYYYMMDD) ¦ 2 ¦ 1 ¦ 30 ¦ DefColumnLabel.FROZEN_YYYYMMDD ¦ FPHAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","245","","OTHER","ColumnHeaderSpan","EXPR","","","INCOTERMS","0 ¦ {?siMain.GetColumnIndex(DefColumns.INCOTERMS)} ¦ 2 ¦ 1 ¦ 30 ¦ Incoterms ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","0 ¦ siMain.GetColumnIndex(DefColumns.INCOTERMS) ¦ 2 ¦ 1 ¦ 30 ¦ DefColumnLabel.INCOTERMS ¦ FPHAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","246","","OTHER","ColumnHeaderSpan","EXPR","","","TRANSPORT_MODE","0 ¦ {?siMain.GetColumnIndex(DefColumns.TRANSPORT_MODE)} ¦ 2 ¦ 1 ¦ 30 ¦ Trans Mode ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","0 ¦ siMain.GetColumnIndex(DefColumns.TRANSPORT_MODE) ¦ 2 ¦ 1 ¦ 30 ¦ DefColumnLabel.TRANSPORT_MODE ¦ FPHAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","247","","OTHER","ColumnHeaderSpan","EXPR","","","BOD_ITEM_VALID","0 ¦ {?siMain.GetColumnIndex(DefColumns.BOD_ITEM_VALID)} ¦ 2 ¦ 1 ¦ 30 ¦ BOD Item Valid ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","0 ¦ siMain.GetColumnIndex(DefColumns.BOD_ITEM_VALID) ¦ 2 ¦ 1 ¦ 30 ¦ DefColumnLabel.BOD_ITEM_VALID ¦ FPHAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","248","","OTHER","ColumnHeaderSpan","EXPR","","","LEAD_TIME","0 ¦ {?siMain.GetColumnIndex(DefColumns.LEAD_TIME)} ¦ 2 ¦ 1 ¦ 30 ¦ L/T(Day) ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","0 ¦ siMain.GetColumnIndex(DefColumns.LEAD_TIME) ¦ 2 ¦ 1 ¦ 30 ¦ DefColumnLabel.LEAD_TIME ¦ FPHAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_GetBODItemPrjRoutePopup.cs","SSP0046_GetBODItemPrjRoutePopup","InitSpread","249","","OTHER","ColumnHeaderSpan","EXPR","","","DAYS_MON","0 ¦ {?siMain.GetColumnIndex(DefColumns.VOYAGE_MON)} ¦ 1 ¦ 7 ¦ 30 ¦ Voyage ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","0 ¦ siMain.GetColumnIndex(DefColumns.VOYAGE_MON) ¦ 1 ¦ 7 ¦ 30 ¦ ""Voyage"" ¦ FPHAlign.Center"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_Ge
… (truncated, 22467 chars more — 전체는 Fact Pack CSV 참조)
```

### FILE meta_reads.csv (68 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","InitControls","201","UserInfoContext.Current","NowGroupID","[]"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","InitControls","204","dtDivision.Rows[i]","CODE","[]"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","InitControls","210","UserInfoContext.Current","NowGroupID","[]"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","InitControls","211","UserInfoContext.Current","NowGroupID","[]"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","InitControls","215","UserInfoContext.Current","NowGroupID","[]"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","InitControls","220","UserInfoContext.Current","NowGroupID","[]"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","InitControls","223","UserInfoContext.Current","NowGroupID","[]"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","Set_SumValues","751","dsBinding.Tables[0].Columns","MEASURE","[]"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","InsertRow","1017","UserInfoContext.Current","NowGroupID","[]"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","cboDivision_SelectedIndexChanged","1111","UserInfoContext.Current","NowGroupID","[]"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","cboDivision_SelectedIndexChanged","1116","UserInfoContext.Current","NowGroupID","[]"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","cboDivision_SelectedIndexChanged","1121","UserInfoContext.Current","NowGroupID","[]"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","cboDivision_SelectedIndexChanged","1124","UserInfoContext.Current","NowGroupID","[]"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","clbTeam_SelectedIndexChanged","1133","UserInfoContext.Current","NowGroupID","[]"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","clbTeam_SelectedIndexChanged","1137","UserInfoContext.Current","NowGroupID","[]"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","clbCustomer_SelectedIndexChanged","1145","UserInfoContext.Current","NowGroupID","[]"
"current","06.UIL\GSCM.SSP.Forms.UIL\Plan\SSP0046_ShipmentRequest.UIL\SSP0046_ShipmentRequest.cs","SSP0046_ShipmentRequest","spdMain_ComboSelChange","1174","UserInfoContext.Current","NowGroupID","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.cs","SSP0046_ItembyDivisionPopupEx","InitControls","223","UserInfoContext.Current","NowGroupID","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.cs","SSP0046_ItembyDivisionPopupEx","InitControls","231","UserInfoContext.Current","NowGroupID","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.cs","SSP0046_ItembyDivisionPopupEx","InitControls","241","UserInfoContext.Current","NowGroupID","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.cs","SSP0046_ItembyDivisionPopupEx","InitControls","246","UserInfoContext.Current","NowGroupID","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.cs","SSP0046_ItembyDivisionPopupEx","InitControls","256","UserInfoContext.Current","NowGroupID","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.cs","SSP0046_ProjectbyDivisionPopupEx","InitControls","219","UserInfoContext.Current","NowGroupID","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.cs","SSP0046_ProjectbyDivisionPopupEx","InitControls","225","UserInfoContext.Current","NowGroupID","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.cs","SSP0046_ProjectbyDivisionPopupEx","InitControls","231","UserInfoContext.Current","NowGroupID","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.cs","SSP0046_ProjectbyDivisionPopupEx","InitControls","238","UserInfoContext.Current","NowGroupID","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","InitSheet","167","_dtTitleSet.Rows[0]","LARGE_CLASS_LABEL_NAME","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","InitSheet","168","_dtTitleSet.Rows[0]","SMALL_CLASS_LABEL_NAME","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","InitSheet","208","spdUser.Sheets[0].Columns","COLUMN_LABEL_NAME","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","InitSheet","209","spdUser.Sheets[0].Columns","USER_SORT_METHOD_CODE","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","InitSheet","209","spdUser.Sheets[0].Columns","SUB_TOTAL_FLAG","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","ResetWidth","217","spdUser.ActiveSheet.Columns","SMALL_CLASS_LABEL_NAME","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","ResetWidth","218","spdUser.ActiveSheet.Columns","LARGE_CLASS_LABEL_NAME","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","SetTitleSet","290","svSource.Columns","SUB_TOTAL_FLAG","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","SetTitleSet","291","svSource.Columns","SUB_TOTAL_FLAG","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","SetTitleSet","326","svSource.Columns","USER_SELECTABLE_FLAG","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","SetTitleSet","328","svSource.Columns","SORT_ORDER_NO","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","SetTitleSet","330","svSource.Columns","SORT_ORDER_NO","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","SetTitleSet","331","svSource.Columns","SORT_ORDER_NO","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","SetTitleSet","343","svSource.Columns","SORT_ORDER_NO","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","SetTitleSet","345","svSource.Columns","SORT_ORDER_NO","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","SetTitleSet","346","svSource.Columns","SORT_ORDER_NO","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","SetTitleSet","357","svSource.Columns","COLUMN_NAME","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","SetTitleSet","358","svSource.Columns","LARGE_CLASS_LABEL_NAME","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","SetTitleSet","359","svSource.Columns","SMALL_CLASS_LABEL_NAME","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","SetTitleSet","360","svSource.Columns","COLUMN_LABEL_NAME","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","SetTitleSet","361","svSource.Columns","SORT_METHOD_CODE","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","SetTitleSet","362","svSource.Columns","SORT_ORDER_NO","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","SetTitleSet","363","svSource.Columns","USER_SORT_METHOD_CODE","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","SetTitleSet","365","svSource.Columns","USER_SELECTABLE_FLAG","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","SetTitleSet","382","svTarget.Columns","COLUMN_NAME","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","SetTitleSet","383","svTarget.Columns","COLUMN_LABEL_NAME","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","SetTitleSet","384","svTarget.Columns","SMALL_CLASS_LABEL_NAME","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","SetTitleSet","385","svTarget.Columns","LARGE_CLASS_LABEL_NAME","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","SetTitleSet","386","svTarget.Columns","SORT_METHOD_CODE","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","SetTitleSet","387","svTarget.Columns","SORT_ORDER_NO","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","SetTitleSet","388","svTarget.Columns","USER_SORT_METHOD_CODE","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","SetTitleSet","389","svTarget.Columns","USER_SELECTABLE_FLAG","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","SetTitleSet","407","svTarget.Columns","SORT_ORDER_NO","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","SetTitleSet","411","svTarget.Columns","SORT_ORDER_NO","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","SaveTitleSet","459","sv.Columns","COLUMN_NAME","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","SaveTitleSet","460","sv.Columns","USER_SORT_METHOD_CODE","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","SaveTitleSet","468","sv.Columns","SUB_TOTAL_FLAG","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","SaveTitleSet","482","sv.Columns","COLUMN_NAME","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","SaveTitleSet","483","sv.Columns","USER_SORT_METHOD_CODE","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","SaveTitleSet","491","sv.Columns","SUB_TOTAL_FLAG","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","spdUser_ButtonClicked","592","sv.Columns","SUB_TOTAL_FLAG","[]"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","SSP0046_TitleSetForm_Popup","spdUser_RowDragMove","630","sv.Columns","USER_SELECTABLE_FLAG","[]"
```

### FILE commented_calls.csv (5 rows)
```csv
"variant","file","line","kind","candidate","key","status"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.cs","385","fox","DM_H.SCM0002_GET_ITEM_BY_DIVISION_POPUPEx","DM_H.SCM0002_GET_ITEM_BY_DIVISION_POPUPEx","commented:MATCH"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.cs","480","fox","DM_H.DM0000_GET_COMMON_SPREAD_TITLE","DM_H.DM0000_GET_COMMON_SPREAD_TITLE","commented:MATCH"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ItembyDivisionPopupEx.cs","560","fox","DM.Get_Division","DM.Get_Division","commented:NOT_IN_FOXQUERY"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_ProjectbyDivisionPopupEx.cs","535","fox","DM.Get_Division","DM.Get_Division","commented:NOT_IN_FOXQUERY"
"shared","06.UIL\GSCM.SSP.Plan.UIL\Popup\SSP0046_TitleSetForm_Popup.cs","242","fox","SCM.SCM0002_GET_TITLESET_POPUP","SCM.SCM0002_GET_TITLESET_POPUP","commented:MATCH"
```

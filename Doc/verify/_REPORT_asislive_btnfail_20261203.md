# AS-IS 실측 버튼 실패 '컨트롤 없음' 원인 분류 (2026-12-10)

- 개선안: 20261203090811_SELF_2
- 입력: Doc/asislive/_scen_run_fail.csv 50행(why 칸 '컨트롤 없음' 50건), 화면 폴더 scenarios_cov.csv, run_*/dump_*.json, controls.json
- 대조 소스: GSCM/06.UIL 아래 .cs, .Designer.cs. 메뉴 클래스 파일은 tools/AsisLive/asis_live_scen_run.py screen_src_file 로 찾음
- 대상: 50건 중 레이아웃 항목 이름 3건(DMF0021 layoutControlItem3, layoutControlItem7, DMF0048 layoutControlItem3)을 뺀 47건. 3건은 Designer 에서 btnProject, chkColor 를 담는 레이아웃 항목이고 연결된 btnProject, chkColor 는 실측 덤프에 있음

## 원인별 건수

| 원인 | 건수 | 판정 기준 |
|---|---|---|
| 팝업 소속 | 22 | 컨트롤 선언이 메인 폼이 아닌 팝업 폼 Designer 에만 있음 |
| 처리기 이름과 컨트롤 이름 다름 | 11 | 처리기 이름에서 _Click 을 뗀 이름으로 눌렀음. 처리기는 다른 이름 컨트롤에 연결됨 |
| 다른 화면 또는 사본 소스 | 7 | 시나리오 원문이 메뉴 클래스와 다른 파일(DMF0003_1, DMF0051_1, 복사본, Contribute_View) |
| 연결 끊긴 처리기 | 6 | 처리기 함수만 있고 연결이 주석이거나 없음. 컨트롤 선언 0건 |
| 동적 생성(오른쪽 메뉴 항목) | 1 | 코드가 오른쪽 메뉴 항목으로 만듦. 폼 컨트롤 아님 |
| 합계 | 47 | |

- 개선안 before_after 의 4종 대조: 팝업 소속 22건, 탭 숨김 0건, 동적 생성 1건, 폴더 이름 불일치 0건
- 폴더 이름 불일치로 보던 SCM0014, SSP0006, SSP0011, SSP0027 은 평면 폴더(GSCM.SCM.Validation.UIL, GSCM.SSP.Plan.UIL)에 소스가 있음. 원인은 처리기 이름 다름(SCM0014, SSP0006 btnItemId) 또는 연결 끊긴 처리기(SSP0006 btnMeasure, SSP0011, SSP0027)임
- 탭 숨김: 선언이 있는 컨트롤의 부모(Controls.Add 대상)는 usrLayoutControl, panel, pnlCenterButton, tableLayoutPanel 이고 TabPage 0건. 해당 파일 안 Visible 지정 0건

## 컨트롤별 원인

| No | 화면ID | 컨트롤 | 원인 | 근거 |
|---|---|---|---|---|
| 1 | DMF0003 | btnFindPSI | 다른 화면 또는 사본 소스 | 시나리오 원문 DMF0003_1_MktFcst.cs, 메뉴 클래스 파일 DMF0003_MktFcst.cs 에 이름 0건 |
| 2 | DMF0003 | btnUpDown | 다른 화면 또는 사본 소스 | 시나리오 원문 DMF0003_1_MktFcst.cs, 메뉴 클래스 파일 DMF0003_MktFcst.cs 에 이름 0건 |
| 3 | DMF0003 | txtMarketShare | 다른 화면 또는 사본 소스 | 시나리오 원문 DMF0003_1_MktFcst.cs, 메뉴 클래스 파일 DMF0003_MktFcst.cs 에 이름 0건 |
| 4 | DMF0020 | usrButton2 | 팝업 소속 | GSCM.DM.Plan.UIL/POPUP/DMF0020_SaveSalesFuturePrice_Popup.Designer.cs:42 팝업 폼 Designer 선언, 메인 폼 DMF0020_SalesFuturePrice.cs 에 이름 0건 |
| 5 | DMF0021 | btnCutOff | 다른 화면 또는 사본 소스 | 시나리오 원문 DMF0021_SalesPlan - 복사본.cs, 메뉴 클래스 파일 DMF0021_SalesPlan.cs 에 이름 0건 |
| 6 | DMF0035 | usrButton1 | 처리기 이름과 컨트롤 이름 다름 | DMF0035_MktFcstWaterfall.Designer.cs:232 처리기 usrButton1_Click 이 btnDrawTest 에 연결. 실측 덤프에 btnDrawTest 있음 |
| 7 | DMF0040 | btnMeasure | 연결 끊긴 처리기 | DMF0040_MktFcst_Comparison.cs:1345 처리기만 있음, 372줄 툴팁 주석, 화면 Designer 선언 0건 |
| 8 | DMF0043 | btnColumn | 다른 화면 또는 사본 소스 | 시나리오 원문 DMF0043_ContributeRatePopup.cs, DMF0043_Contribute_Main.cs, DMF0043_Contribute_View.cs, DMF0043_VersionPopup.cs, 메뉴 클래스 파일 DMF0043_Contribute_Main.cs 에 이름 0건, DMF0043_Contribute_View 는 Main 폴더 소스에서 참조 0건 |
| 9 | DMF0043 | btnSPVer | 다른 화면 또는 사본 소스 | 시나리오 원문 DMF0043_Contribute_View.cs, 메뉴 클래스 파일 DMF0043_Contribute_Main.cs 에 이름 0건, DMF0043_Contribute_View 는 Main 폴더 소스에서 참조 0건 |
| 10 | DMF0051 | btnBPCutOff | 다른 화면 또는 사본 소스 | 시나리오 원문 DMF0051_1_BizPlanWaterfall.cs, 메뉴 클래스 파일 DMF0051_BizPlanWaterfall.cs 에 이름 0건 |
| 11 | DMF0051 | btnOwner | 처리기 이름과 컨트롤 이름 다름 | DMF0051_BizPlanWaterfall.Designer.cs:1113 처리기 btnOwner_Click 이 usrButton1 에 연결. 실측 덤프에 usrButton1 있음 |
| 12 | DMF0082 | usrButton1 | 팝업 소속 | GSCM.DM.Plan.UIL/POPUP/DMF0082_SaveSalesFuturePrice_Popup.Designer.cs:43 팝업 폼 Designer 선언, 메인 폼 DMF0082_FcstNPrice_Mgmt.cs 에 이름 0건 |
| 13 | DMF0082 | usrButton2 | 팝업 소속 | GSCM.DM.Plan.UIL/POPUP/DMF0082_SaveSalesFuturePrice_Popup.Designer.cs:42 팝업 폼 Designer 선언, 메인 폼 DMF0082_FcstNPrice_Mgmt.cs 에 이름 0건 |
| 14 | SCM0014 | BtnProject | 처리기 이름과 컨트롤 이름 다름 | SCM0014_ValidationShipmentResult.cs:137 처리기 BtnProject_Click 이 btnProjectID 에 연결. 실측 덤프에 btnProjectID 있음 |
| 15 | SCP0007 | btnFromSrch | 팝업 소속 | GSCM.SCM.Popup.UIL/SCP0007_DistributionRoutePopup.Designer.cs:42 팝업 폼 Designer 선언, 메인 폼 SCP0007_BOD.cs 에 이름 0건 |
| 16 | SCP0007 | btnToSrch | 팝업 소속 | GSCM.SCM.Popup.UIL/SCP0007_DistributionRoutePopup.Designer.cs:40 팝업 폼 Designer 선언, 메인 폼 SCP0007_BOD.cs 에 이름 0건 |
| 17 | SCP0014 | btnItemId | 처리기 이름과 컨트롤 이름 다름 | SCP0014_Problem_Report.cs:584 처리기 btnItemId_Click 이 btnItem_Id 에 연결. 실측 덤프에 btnItem_Id 있음 |
| 18 | SCP0014 | btnMeasure | 연결 끊긴 처리기 | SCP0014_Problem_Report.cs:589 연결 주석(//this.btnMeasure.Click), 처리기 660줄, 선언 0건 |
| 19 | SCP0049 | BtnVersionInfo | 처리기 이름과 컨트롤 이름 다름 | SCP0049_CAPA.cs:477 처리기 BtnVersionInfo_Click 이 buttonVersionInfo 에 연결. SCP0049 실측 덤프 0건이라 buttonVersionInfo 유무 미확인 |
| 20 | SCP0049 | rbOpt1 | 팝업 소속 | GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_ExcelSelect_Popup.Designer.cs:34 팝업 폼 Designer 선언, 메인 폼 SCP0049_CAPA.cs 에 이름 0건 |
| 21 | SCP0049 | rbOpt2 | 팝업 소속 | GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_ExcelSelect_Popup.Designer.cs:33 팝업 폼 Designer 선언, 메인 폼 SCP0049_CAPA.cs 에 이름 0건 |
| 22 | SCP0050 | btnCheckAll | 팝업 소속 | GSCM.FP.Forms.UIL/CAPA/SCP0050_CAPA_PIC.UIL/SCP0050_ExcelPopup.designer.cs:63 팝업 폼 Designer 선언, 메인 폼 SCP0050_CAPA_PIC.cs 에 이름 0건 |
| 23 | SCP0050 | btnFind | 팝업 소속 | 시나리오 원문 SCP0050_CAPAPICUserInfoPopup.cs, SCP0050_ExcelPopup.cs(팝업 폼), 메인 폼 SCP0050_CAPA_PIC.cs 에 이름 0건 |
| 24 | SCP0050 | btnLeft | 팝업 소속 | GSCM.FP.Forms.UIL/CAPA/SCP0050_CAPA_PIC.UIL/SCP0050_ColumnSet_Popup.Designer.cs:46 팝업 폼 Designer 선언, 메인 폼 SCP0050_CAPA_PIC.cs 에 이름 0건 |
| 25 | SCP0050 | btnRight | 팝업 소속 | GSCM.FP.Forms.UIL/CAPA/SCP0050_CAPA_PIC.UIL/SCP0050_ColumnSet_Popup.Designer.cs:45 팝업 폼 Designer 선언, 메인 폼 SCP0050_CAPA_PIC.cs 에 이름 0건 |
| 26 | SCP0050 | btnUncheckAll | 팝업 소속 | GSCM.FP.Forms.UIL/CAPA/SCP0050_CAPA_PIC.UIL/SCP0050_ExcelPopup.designer.cs:69 팝업 폼 Designer 선언, 메인 폼 SCP0050_CAPA_PIC.cs 에 이름 0건 |
| 27 | SCP0104 | btnItem | 처리기 이름과 컨트롤 이름 다름 | SCP0104_CAPA_Line_Assign.cs:2218 처리기 btnItem_Click 이 btnItemId 에 연결. 실측 덤프에 btnItemId 있음 |
| 28 | SCP0105 | btnItem | 처리기 이름과 컨트롤 이름 다름 | SCP0105_CAPA_Speed_Plan.cs:1415 처리기 btnItem_Click 이 btnItemId 에 연결. 실측 덤프에 btnItemId 있음 |
| 29 | SCP0106 | btnItem | 처리기 이름과 컨트롤 이름 다름 | SCP0106_CAPA_Loss_Plan.cs:1880 처리기 btnItem_Click 이 btnItemId 에 연결. 실측 덤프에 btnItemId 있음 |
| 30 | SCP0107 | btnLeft | 팝업 소속 | GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/POPUP/SCP0107_CAPAReportPopup.designer.cs:43 팝업 폼 Designer 선언, 메인 폼 SCP0107_CAPA_TEEP_Report.cs 에 이름 0건 |
| 31 | SCP0107 | btnRight | 팝업 소속 | GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/POPUP/SCP0107_CAPAReportPopup.designer.cs:42 팝업 폼 Designer 선언, 메인 폼 SCP0107_CAPA_TEEP_Report.cs 에 이름 0건 |
| 32 | SCP0108 | btnItem | 처리기 이름과 컨트롤 이름 다름 | SCP0108_CAPA_LOB_Report.cs:1249 처리기 btnItem_Click 이 btnItemId 에 연결. 실측 덤프에 btnItemId 있음 |
| 33 | SCP0121 | btnLeft | 팝업 소속 | GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.Designer.cs:50 팝업 폼 Designer 선언, 메인 폼 SCP0121_PlanGroupMaster.cs 에 이름 0건 |
| 34 | SCP0121 | btnRight | 팝업 소속 | GSCM.SCP.Forms.UIL/Master/SCP0121_PlanGroupMaster/SCP0121_OwnerPopup.Designer.cs:49 팝업 폼 Designer 선언, 메인 폼 SCP0121_PlanGroupMaster.cs 에 이름 0건 |
| 35 | SCP0126 | btnExit | 팝업 소속 | GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_SingleDatePopup.designer.cs:58 팝업 폼 Designer 선언, 메인 폼 SCP0126_CAPA.cs 에 이름 0건 |
| 36 | SCP0126 | btn_NextMonth | 팝업 소속 | GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_SingleDatePopup.designer.cs:45 팝업 폼 Designer 선언, 메인 폼 SCP0126_CAPA.cs 에 이름 0건 |
| 37 | SCP0126 | btn_PrevMonth | 팝업 소속 | GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_SingleDatePopup.designer.cs:46 팝업 폼 Designer 선언, 메인 폼 SCP0126_CAPA.cs 에 이름 0건 |
| 38 | SCP0126 | exitButton | 팝업 소속 | SCP0126_SingleDatePopup.designer.cs:356 exitButton_Click 처리기가 팝업 btnExit 에 연결, 처리기 이름에서 뗀 이름 exitButton 은 선언 0건 |
| 39 | SCP0126 | lbl_Today | 연결 끊긴 처리기 | SCP0126_SingleDatePopup.cs:565 처리기만 있음, 연결 0건, 선언 0건 |
| 40 | SSP0006 | btnItemId | 처리기 이름과 컨트롤 이름 다름 | GSCM.SSP.Plan.UIL/SSP0006_Plan_Problem.cs:582 처리기 btnItemId_Click 이 btnItem_Id 에 연결. 실측 덤프에 btnItem_Id 있음 |
| 41 | SSP0006 | btnMeasure | 연결 끊긴 처리기 | GSCM.SSP.Plan.UIL/SSP0006_Plan_Problem.cs:587 연결 주석, 처리기 659줄, 선언 0건 |
| 42 | SSP0011 | BtnNickName | 연결 끊긴 처리기 | GSCM.SSP.Plan.UIL/SSP0011_PSI.cs:418 연결 주석(18.04.04 조회조건 삭제), 처리기 492줄, 선언 0건 |
| 43 | SSP0015 | TsmNotepad | 동적 생성(오른쪽 메뉴 항목) | SSP0015_ShipmentPSI.cs:628 contextMenu.MenuItems.Add("&Memo", TsmNotepad_Click). 폼 컨트롤 아님 |
| 44 | SSP0023 | BtnMaterialId2 | 처리기 이름과 컨트롤 이름 다름 | SSP0023_ShipmentPlanElectrode.cs:798 처리기 BtnMaterialId2_Click 이 btnItemId2 에 연결. 실측 덤프에 btnItemId2 있음 |
| 45 | SSP0027 | BtnMaterialId2 | 연결 끊긴 처리기 | GSCM.SSP.Plan.UIL/SSP0027_ShipmentPlanEss.cs:794 연결 주석, 처리기 816줄, 선언 0건 |
| 46 | SSP0046 | btnLeft | 팝업 소속 | GSCM.SSP.Plan.UIL/Popup/SSP0046_TitleSetForm_Popup.Designer.cs:46 팝업 폼 Designer 선언, 메인 폼 SSP0046_ShipmentRequest.cs 에 이름 0건 |
| 47 | SSP0046 | btnRight | 팝업 소속 | GSCM.SSP.Plan.UIL/Popup/SSP0046_TitleSetForm_Popup.Designer.cs:45 팝업 폼 Designer 선언, 메인 폼 SSP0046_ShipmentRequest.cs 에 이름 0건 |

## 실행기 쪽 원인

- tools/AsisLive/asis_live_scen_run.py:94~109 plan() 이 진입점 칸의 event:X_Click, event:this.Y.Click 을 둘 다 누를 컨트롤로 넣음. 처리기 이름 다름 11건이 여기서 생김
- 같은 plan() 은 시나리오 원문 파일이 팝업 폼, 다른 화면 파일이어도 메인 화면에서 누름. 팝업 소속 22건, 다른 화면 또는 사본 소스 7건이 여기서 생김
- 연결 끊긴 처리기 6건, 오른쪽 메뉴 항목 1건은 누를 컨트롤이 없는 분기임

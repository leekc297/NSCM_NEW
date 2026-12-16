# SCP0049 소스 위치

## 파일 약어

| 약어 | 파일 |
|---|---|
| XU | [CapaExcelUploadForm.cs](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/CapaExcelUploadForm.cs) |
| XUD | [CapaExcelUploadForm.designer.cs](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/CapaExcelUploadForm.designer.cs) |
| FP | [SCP0049_CAPA.cs (FP 판)](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs) |
| FPD | [SCP0049_CAPA.designer.cs (FP 판)](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.designer.cs) |
| NM | [SCP0049_CAPANewModelPopup.cs](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPANewModelPopup.cs) |
| NMD | [SCP0049_CAPANewModelPopup.Designer.cs](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPANewModelPopup.Designer.cs) |
| NC | [SCP0049_CAPANewVersionConfirmPopup.cs](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPANewVersionConfirmPopup.cs) |
| NI | [SCP0049_CAPANewVersionInfoPopup.cs](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPANewVersionInfoPopup.cs) |
| NID | [SCP0049_CAPANewVersionInfoPopup.Designer.cs](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPANewVersionInfoPopup.Designer.cs) |
| XS | [SCP0049_ExcelSelect_Popup.cs](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_ExcelSelect_Popup.cs) |
| XSD | [SCP0049_ExcelSelect_Popup.Designer.cs](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_ExcelSelect_Popup.Designer.cs) |
| SCP | [SCP0049_CAPA.cs (SCP 판)](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0049_CAPA/SCP0049_CAPA.cs) |
| SCPD | [SCP0049_CAPA.designer.cs (SCP 판)](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0049_CAPA/SCP0049_CAPA.designer.cs) |

## 1. 엔드포인트 호출 지점 (endpoints.csv 67행, 호출 지점 60곳)

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [XU](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/CapaExcelUploadForm.cs#L64) | SaveUploadExcel | 64 | biz:FPCommonDataBLL.GeneralUpdateBatch [batchId=save_excel_month], FP\Capa\CAPA#save_excel_month. 진입점 미연결 |
| [XU](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/CapaExcelUploadForm.cs#L82) | ValidateUpload | 82 | biz:FPCommonDataBLL.GeneralExecuteNonQuery [batchId=validate_excel_upload], FP\Capa\CAPA#validate_excel_upload. 진입점 미연결 |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L467) | GetDivision | 467 | biz:AppService.GeneralExecuteQuery [batchId=MyDivision], SCM\COMMON\BigFilter#MyDivision |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L590) | LoadAuthority | 590 | biz:CommonData.CommonDataList [code=LocationGroupByCapa] |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L621) | LoadAuthority | 621 | FP_Master.PR_UI_FP01886_AUTHORITY_REQUEST |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L691) | SetChangedControl | 691 | biz:CommonData.CommonDataList [code=OperationByLine] |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L1701) | FindData_MyAddedAuthList | 1701 | SystemManager.UP_FX_GetReqAuthMyListAdded |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L1911) | FindData_Main | 1911 | SCP.SCP0049_GET_CAPA |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L2445) | SaveData_Main | 2445 | biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveCapa], SCM\CAPA\Capa#SaveCapa |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L2507) | SCM_SYS_LOG_BATCH | 2507 | SCP.PR_SCM_SYS_LOG_BATCH |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L2571) | RequestData | 2571 | SCP.SCP0049_SAVE_MAIL_SEND_REQUEST |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L2623) | GetSpdTitle | 2623 | SCP.SCP0049_GET_SHEET_CALENDAR |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L2642) | GetUserTitle | 2642 | SCP.SCP0049_GET_SHEET_USER_TITLE |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L2721) | GetDayRange | 2721 | SCP.SCP0049_GET_DAY_RANGE |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L2734) | GetDayRange_Day | 2734 | SCP.SCP0049_GET_DAY_RANGE |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L2768) | GetTactTime | 2768 | FP_Master.PR_UI_SCP0049_FIND |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L2825) | GetLossNoRun | 2825 | FP_Master.PR_UI_SCP0049_FIND |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L2882) | GetExcelDown | 2882 | FP_Master.PR_UI_SCP0049_FIND |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L4835) | cblPlant_changed | 4835 | biz:FPCommonDataBLL.GeneralExecuteQuery [batchId=list_release_building], FP\COMMON\BigFilter_FP#list_release_building |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L4842) | clbBuilding_changed | 4842 | biz:AppService.GeneralExecuteQuery [batchId=LineByShop], FP\COMMON\BigFilter#LineByShop |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L4882) | cboLine_changed | 4882 | biz:FPCommonDataBLL.GeneralExecuteQuery [batchId=OperationByShop], FP\COMMON\BigFilter_FP#OperationByShop |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L5208) | EXECUTE_GENERATE | 5208 | FP_Master.PR_UI_FP03033_MODEL_MEASURECONVERSION |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L5348) | FindData_Excel_DownLoad | 5348 | SCP.SCP0049_GET_CAPA (selected == 0 분기) |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L5435) | FindData_Excel_DownLoad | 5435 | SCP.SCP0049_GET_CAPA (else 분기) |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L5563) | SetChangeControl | 5563 | biz:FPCommonDataBLL.GeneralExecuteQuery [batchId=list_release_building], FP\COMMON\BigFilter_FP#list_release_building |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L5572) | SetChangeControl | 5572 | biz:AppService.GeneralExecuteQuery [batchId=LineByShop], FP\COMMON\BigFilter#LineByShop |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L5581) | SetChangeControl | 5581 | biz:FPCommonDataBLL.GeneralExecuteQuery [batchId=OperationByShop], FP\COMMON\BigFilter_FP#OperationByShop |
| [NM](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPANewModelPopup.cs#L261) | InitControls | 261 | biz:CommonData.CommonDataList [code=MyDivision] |
| [NM](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPANewModelPopup.cs#L282) | InitControls | 282 | biz:CommonData.CommonDataList [code=OperationByLine] |
| [NM](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPANewModelPopup.cs#L333) | LoadAuthority | 333 | biz:CommonData.CommonDataList [code=LocationGroupByCapa] |
| [NM](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPANewModelPopup.cs#L364) | LoadAuthority | 364 | FP_Master.PR_UI_FP01886_AUTHORITY_REQUEST |
| [NM](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPANewModelPopup.cs#L411) | FindData_MyAddedAuthList | 411 | SystemManager.UP_FX_GetReqAuthMyListAdded |
| [NM](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPANewModelPopup.cs#L445) | SetChangedControl | 445 | biz:CommonData.CommonDataList [code=OperationByLine] |
| [NM](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPANewModelPopup.cs#L945) | FindData | 945 | SCP.SCP0049_GET_NEW_MODEL |
| [NM](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPANewModelPopup.cs#L1278) | SaveData | 1278 | SCP.SCP0049_SAVE_NEW_MODEL |
| [NM](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPANewModelPopup.cs#L1385) | RequestData | 1385 | SCP.SCP0049_SAVE_MAIL_SEND_REQUEST |
| [NM](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPANewModelPopup.cs#L1488) | CboGroup_SelectedIndexChanged | 1488 | biz:CommonData.CommonDataList [code=OperationByLine] |
| [NM](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPANewModelPopup.cs#L1509) | ClbPlant_SelectedIndexChanged | 1509 | biz:CommonData.CommonDataList [code=OperationByLine] |
| [NM](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPANewModelPopup.cs#L1525) | ClbBuilding_SelectedIndexChanged | 1525 | biz:CommonData.CommonDataList [code=OperationByLine] |
| [NM](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPANewModelPopup.cs#L1537) | ClbLine_SelectedIndexChanged | 1537 | biz:CommonData.CommonDataList [code=OperationByLine] |
| [NM](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPANewModelPopup.cs#L1609) | GetSpdTitle | 1609 | SCP.SCP0049_GET_SHEET_CALENDAR_POPUP |
| [NC](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPANewVersionConfirmPopup.cs#L76) | InitControls | 76 | biz:CommonData.CommonDataList [code=SysLookup] |
| [NC](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPANewVersionConfirmPopup.cs#L145) | SaveData | 145 | SCP.SCP0049_SAVE_NEW_VERSION |
| [NI](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPANewVersionInfoPopup.cs#L215) | FindData | 215 | SCP.SCP0049_GET_NEW_VERSION_INFO |
| [SCP](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0049_CAPA/SCP0049_CAPA.cs#L390) | SetChangedControl | 390 | biz:CommonData.CommonDataList [code=OperationByLine] |
| [SCP](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0049_CAPA/SCP0049_CAPA.cs#L844) | FindData_Main | 844 | SCP.SCP0049_GET_CAPA |
| [SCP](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0049_CAPA/SCP0049_CAPA.cs#L1210) | SaveData_Main | 1210 | dbo.SCP0049_SAVE_CAPA, DataSql.ExcuteProcedure 직접 호출, FoxQuery 미등록 |
| [SCP](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0049_CAPA/SCP0049_CAPA.cs#L1272) | SCM_SYS_LOG_BATCH | 1272 | SCP.PR_SCM_SYS_LOG_BATCH |
| [SCP](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0049_CAPA/SCP0049_CAPA.cs#L1336) | RequestData | 1336 | SCP.SCP0049_SAVE_MAIL_SEND_REQUEST |
| [SCP](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0049_CAPA/SCP0049_CAPA.cs#L1388) | GetSpdTitle | 1388 | SCP.SCP0049_GET_SHEET_CALENDAR |
| [SCP](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0049_CAPA/SCP0049_CAPA.cs#L1407) | GetUserTitle | 1407 | SCP.SCP0049_GET_SHEET_USER_TITLE |
| [SCP](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0049_CAPA/SCP0049_CAPA.cs#L1485) | GetDayRange | 1485 | SCP.SCP0049_GET_DAY_RANGE |
| [SCP](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0049_CAPA/SCP0049_CAPA.cs#L2317) | CboGroup_SelectedIndexChanged | 2317 | biz:CommonData.CommonDataList [code=OperationByLine] |
| [SCP](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0049_CAPA/SCP0049_CAPA.cs#L2336) | ClbPlant_SelectedIndexChanged | 2336 | biz:CommonData.CommonDataList [code=OperationByLine] |
| [SCP](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0049_CAPA/SCP0049_CAPA.cs#L2352) | ClbBuilding_SelectedIndexChanged | 2352 | biz:CommonData.CommonDataList [code=OperationByLine] |
| [SCP](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0049_CAPA/SCP0049_CAPA.cs#L2397) | ClbLine_SelectedIndexChanged | 2397 | biz:CommonData.CommonDataList [code=OperationByLine] |
| [SCP](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0049_CAPA/SCP0049_CAPA.cs#L2717) | FindData_Excel_DownLoad | 2717 | SCP.SCP0049_GET_CAPA |

## 2. 이벤트 배선 위치

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [XUD](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/CapaExcelUploadForm.designer.cs#L79) | InitializeComponent | 79, 92, 104, 220 | btnCancel_Click, btnOK_Click, btnOpen_Click, ExcelUpload_Load |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L300) | .ctor | 300 | Form_Load |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L763) | InitEvent | 763 ~ 790 | 메인 이벤트 23건 |
| [FPD](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.designer.cs#L656) | InitializeComponent | 656, 698 | btnExcelFormDownload_Click, btnExcelUpload_Click |
| [NMD](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPANewModelPopup.Designer.cs#L538) | InitializeComponent | 538 | btnButtonList_UsrButtonList_Click_Detected |
| [NM](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPANewModelPopup.cs#L218) | .ctor, InitEvent | 218, 458 ~ 471 | Form_Load 외 이벤트 10건 |
| [NC](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPANewVersionConfirmPopup.cs#L58) | .ctor, InitEvent | 58, 99 ~ 101 | Form_Load, BtnConfirm_Click, ChkBP_CheckedChanged, ChkRP_CheckedChanged |
| [NID](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPANewVersionInfoPopup.Designer.cs#L280) | InitializeComponent | 280 | btnButtonList_UsrButtonList_Click_Detected |
| [NI](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPANewVersionInfoPopup.cs#L97) | .ctor, InitEvent | 97, 135 | Form_Load, TxtVersionName_KeyDown |
| [XSD](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_ExcelSelect_Popup.Designer.cs#L92) | InitializeComponent | 92, 93 | MeasureSetForm_Load, MeasureSetForm_SizeChanged |
| [XS](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_ExcelSelect_Popup.cs#L86) | MeasureSetForm_Load | 86, 87 | rbOpt1_Click, rbOpt2_Click |
| [SCP](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0049_CAPA/SCP0049_CAPA.cs#L246) | .ctor | 246 | Form_Load |
| [SCP](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0049_CAPA/SCP0049_CAPA.cs#L457) | InitEvent | 457 ~ 483 | 메인 이벤트 22건 |
| [SCPD](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0049_CAPA/SCP0049_CAPA.designer.cs#L610) | InitializeComponent | 610, 652 | btnExcelFormDownload_Click, btnExcelUpload_Click |

## 3. Grid, 화면 값 처리 위치 (FP 판)

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L352) | InitControls | 352 ~ 356 | checkLoss false, checkLineAssign, checkTactTime, checkYield, checkRESULT true |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L697) | CreateSpread | 697, 698 | AddSheet CAPA, CAPA EXCEL |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L745) | SetSpreadInit | 745, 750 | SetSheetHeaderColumn CAPA 2행, CAPA EXCEL 1행 |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L2015) | FindData_Main | 2015 ~ 2019 | txtTotal, txtAuto, txtSmall, txtElec, txtPIC 값 채움 |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L2403) | SaveData_Main | 2403 ~ 2419 | 저장 파라미터 p_* 17개 |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L2450) | SaveData_Main | 2450 ~ 2461 | result_code, result_cnt, err_message 처리 |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L2665) | InitSpreadDateColumn | 2665 ~ 2694 | 날짜 컬럼 DB루프, 주말 색, 헤더 병합 |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L2707) | InitSpreadRequestColumn | 2707 ~ 2713 | Mail REQ 체크 컬럼 |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L4388) | SetSpreadColumnRESULT | 4388 ~ 4395 | RESULT 표시 전환 |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L4408) | SetSpreadColumnTitle | 4408 ~ 4420 | BEF_M* 헤더 yyyy-MM 변경 |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L4437) | SetSpreadColumn | 4437, 4441 | M_, Y_ 표시, D_ 숨김 |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L4849) | CboVersionId_SelectedIndexChanged | 4849 ~ 4853 | 요약 텍스트 5개 비움 |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L4969) | spdMain_CellDoubleClick | 4969 | D_ 컬럼 표시 전환 |
| [FP](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPA.cs#L5299) | FindData_Excel_DownLoad | 5299, 5319, 5406 | "Excel Down" 선택 팝업, selected 분기 |
| [NM](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/SCP0049_CAPANewModelPopup.cs#L478) | CreateSpread, InitSpread | 478, 491 ~ 524 | ItemPopup 시트, 하드코딩 컬럼 24개 |
| [XU](06.UIL/GSCM.FP.Forms.UIL/CAPA/SCP0049_CAPA.UIL/CapaExcelUploadForm.cs#L114) | InitSheet | 114 ~ 153 | Upload Result, Error Detail 시트 |

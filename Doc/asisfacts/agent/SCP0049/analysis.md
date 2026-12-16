# SCP0049 As-is 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0049 |
| 도메인 | SCP |
| 현행 구현 | FP 판(`GSCM.FP.Forms.UIL\CAPA\SCP0049_CAPA.UIL`), SCP 판(`GSCM.SCP.Forms.UIL\Master\SCP0049_CAPA`) 2벌 |
| 시트 | `0`(엑셀 업로드 결과), `CAPA`, `CAPA EXCEL`, `ItemPopup` |
| 주석 처리된 호출 | commented_calls.csv 0건 |

### 1-1. 파일 구성

| 구분 | 파일 | 줄수 | 비고 |
|---|---|---:|---|
| current | 06.UIL\GSCM.FP.Forms.UIL\CAPA\SCP0049_CAPA.UIL\SCP0049_CAPA.cs | 5605 | FP 판 메인 |
| current | 06.UIL\GSCM.FP.Forms.UIL\CAPA\SCP0049_CAPA.UIL\SCP0049_CAPA.designer.cs | 2324 | FP 판 디자이너 |
| current | 06.UIL\GSCM.FP.Forms.UIL\CAPA\SCP0049_CAPA.UIL\CapaExcelUploadForm.cs | 262 | 엑셀 업로드 팝업 |
| current | 06.UIL\GSCM.FP.Forms.UIL\CAPA\SCP0049_CAPA.UIL\CapaExcelUploadForm.designer.cs | 250 | |
| current | 06.UIL\GSCM.FP.Forms.UIL\CAPA\SCP0049_CAPA.UIL\SCP0049_CAPANewModelPopup.cs | 1660 | New Model 팝업 |
| current | 06.UIL\GSCM.FP.Forms.UIL\CAPA\SCP0049_CAPA.UIL\SCP0049_CAPANewModelPopup.Designer.cs | 897 | |
| current | 06.UIL\GSCM.FP.Forms.UIL\CAPA\SCP0049_CAPA.UIL\SCP0049_CAPANewVersionConfirmPopup.cs | 174 | New Version 팝업 |
| current | 06.UIL\GSCM.FP.Forms.UIL\CAPA\SCP0049_CAPA.UIL\SCP0049_CAPANewVersionConfirmPopup.Designer.cs | 301 | |
| current | 06.UIL\GSCM.FP.Forms.UIL\CAPA\SCP0049_CAPA.UIL\SCP0049_CAPANewVersionInfoPopup.cs | 276 | Version Info 팝업 |
| current | 06.UIL\GSCM.FP.Forms.UIL\CAPA\SCP0049_CAPA.UIL\SCP0049_CAPANewVersionInfoPopup.Designer.cs | 530 | |
| current | 06.UIL\GSCM.FP.Forms.UIL\CAPA\SCP0049_CAPA.UIL\SCP0049_ExcelSelect_Popup.cs | 146 | Excel Down 선택 팝업 |
| current | 06.UIL\GSCM.FP.Forms.UIL\CAPA\SCP0049_CAPA.UIL\SCP0049_ExcelSelect_Popup.Designer.cs | 111 | |
| current | 06.UIL\GSCM.FP.Forms.UIL\CAPA\SCP0049_CAPA.UIL\TestCode.cs | 48 | 엔드포인트 호출 없음 |
| current | 06.UIL\GSCM.FP.Forms.UIL\CAPA\SCP0049_CAPA.UIL\Properties\AssemblyInfo.cs, Resources.Designer.cs | 37, 64 | |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0049_CAPA\SCP0049_CAPA.cs | 2779 | SCP 판 메인 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0049_CAPA\SCP0049_CAPA.designer.cs | 2278 | SCP 판 디자이너 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0049_CAPA\Properties\AssemblyInfo.cs | 37 | |
| shared | 없음 | | Fact Pack 에 shared 구분 0건 |
| legacy | FPXXXXX_INSTAUTH.UIL 팝업 3종 사본 6파일 | | NewModelPopup.cs 1150줄 |
| legacy | SCP0201_CAPA.UIL 팝업 3종 사본 6파일 | | NewModelPopup.cs 1150줄 |
| legacy | SCX0049_CAPA.UIL 메인, 팝업 4종 사본 10파일 | | SCP0049_CAPA.cs 5436줄 |
| legacy | GSCM.SCP.Master.UIL\POPUP 팝업 3종 사본 6파일 | | NewModelPopup.cs 1559줄 |

legacy 28파일은 분석 범위에서 제외함. 본문 표는 current 18파일 기준임.

### 1-2. FP 판과 SCP 판 차이 (Fact Pack 기준)

| 항목 | FP 판 | SCP 판 |
|---|---|---|
| 저장 호출 | `biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveCapa]` → `SCM\CAPA\Capa#SaveCapa` (SaveData_Main:2445) | `dbo.SCP0049_SAVE_CAPA` 직접 호출, DataSql.ExcuteProcedure (SaveData_Main:1210) |
| 권한 조회 | LoadAuthority:590, 621 + FindData_MyAddedAuthList:1701 | 호출 없음 |
| Division 조회 | GetDivision:467 `SCM\COMMON\BigFilter#MyDivision` | 호출 없음 |
| 조직 콤보 연쇄 | SetChangeControl:5563, 5572, 5581 (FoxQuery 3종) | CommonDataList code=OperationByLine 4곳 (2317, 2336, 2352, 2397) |
| Tact Time, Loss 조회 | GetTactTime:2768, GetLossNoRun:2825 `FP_Master.PR_UI_SCP0049_FIND` | 호출 없음 |
| 일 단위 기간 | GetDayRange:2721, GetDayRange_Day:2734 | GetDayRange:1485 |
| 엑셀 다운로드 | FindData_Excel_DownLoad:5348, 5435 + GetExcelDown:2882 | FindData_Excel_DownLoad:2717 |
| btnColumn2 | 있음 (InitEvent:785) | 없음 |
| Division 이벤트 핸들러 | clbDivision_changed, cblPlant_changed, clbBuilding_changed, cboLine_changed | ClbDivision_SelectedIndexChanged, ClbPlant_SelectedIndexChanged, ClbBuilding_SelectedIndexChanged, ClbLine_SelectedIndexChanged |

TO-BE 기준 판(FP 판, SCP 판) 선택은 확인 필요.

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)

줄 번호의 파일은 source_links.md 에 있음. FP = FP 판 SCP0049_CAPA.cs, SCP = SCP 판 SCP0049_CAPA.cs, NM = NewModelPopup.cs, NC = NewVersionConfirmPopup.cs, NI = NewVersionInfoPopup.cs, XU = CapaExcelUploadForm.cs.

| 진입점 | 경로 | 파일:줄 | 엔드포인트 | 상태 |
|---|---|---|---|---|
| Form_Load (FP) | InitControls > GetDivision | FP:467 | `biz:AppService.GeneralExecuteQuery [batchId=MyDivision]`, `SCM\COMMON\BigFilter#MyDivision` | BIZ_MATCH, MATCH |
| Form_Load (FP) | InitControls > LoadAuthority | FP:590 | `biz:CommonData.CommonDataList [code=LocationGroupByCapa]` | BIZ_MATCH |
| Form_Load (FP) | InitControls > LoadAuthority | FP:621 | `FP_Master.PR_UI_FP01886_AUTHORITY_REQUEST` | MATCH |
| Form_Load (FP) | InitControls > LoadAuthority > FindData_MyAddedAuthList | FP:1701 | `SystemManager.UP_FX_GetReqAuthMyListAdded` | MATCH |
| Form_Load (FP) | InitControls > SetChangedControl | FP:691 | `biz:CommonData.CommonDataList [code=OperationByLine]` | BIZ_MATCH |
| Form_Load (FP) | InitControls > GetDayRange | FP:2721 | `SCP.SCP0049_GET_DAY_RANGE` | MATCH |
| Form_Load (FP) | InitControls > cblPlant_changed | FP:4835 | `biz:FPCommonDataBLL.GeneralExecuteQuery [batchId=list_release_building]`, `FP\COMMON\BigFilter_FP#list_release_building` | BIZ_MATCH, MATCH |
| Form_Load (FP) | InitControls > clbBuilding_changed | FP:4842 | `biz:AppService.GeneralExecuteQuery [batchId=LineByShop]`, `FP\COMMON\BigFilter#LineByShop` | BIZ_MATCH, MATCH |
| Form_Load (FP) | InitControls > cboLine_changed | FP:4882 | `biz:FPCommonDataBLL.GeneralExecuteQuery [batchId=OperationByShop]`, `FP\COMMON\BigFilter_FP#OperationByShop` | BIZ_MATCH, MATCH |
| Form_Load (FP) | InitControls > cboLine_changed > SetChangeControl | FP:5563, 5572, 5581 | list_release_building, LineByShop, OperationByShop | MATCH |
| Form_Load (FP, SCP) | CreateSpread > InitSpread > SetSpreadInit > GetSpdTitle | FP:2623, SCP:1388 | `SCP.SCP0049_GET_SHEET_CALENDAR` | MATCH |
| Form_Load (FP, SCP) | CreateSpread > InitSpread > GetUserTitle | FP:2642, SCP:1407 | `SCP.SCP0049_GET_SHEET_USER_TITLE` | MATCH |
| Form_Load (SCP) | InitControls > SetChangedControl | SCP:390 | `biz:CommonData.CommonDataList [code=OperationByLine]` | BIZ_MATCH |
| Form_Load (SCP) | InitControls > GetDayRange | SCP:1485 | `SCP.SCP0049_GET_DAY_RANGE` | MATCH |
| Form_Load (SCP) | InitControls > CboGroup_SelectedIndexChanged | SCP:2317 | `biz:CommonData.CommonDataList [code=OperationByLine]` | BIZ_MATCH |
| clbDivision, cboGroup, clbPlant, clbBuilding, clbLine 변경 (FP) | 각 핸들러 > SetChangeControl | FP:5563, 5572, 5581 | `FP\COMMON\BigFilter_FP#list_release_building`, `FP\COMMON\BigFilter#LineByShop`, `FP\COMMON\BigFilter_FP#OperationByShop` | MATCH |
| cboGroup, clbPlant, clbBuilding, clbLine 변경 (SCP) | 각 핸들러 | SCP:2317, 2336, 2352, 2397 | `biz:CommonData.CommonDataList [code=OperationByLine]` | BIZ_MATCH |
| clbBucket 변경 | ClbBucket_SelectedIndexChanged > GetDayRange, GetDayRange_Day | FP:2721, 2734, SCP:1485 | `SCP.SCP0049_GET_DAY_RANGE` | MATCH |
| 조회 버튼(FindButton), txtModelId, txtMaterialId, txtNickName KeyDown | FindData_Main | FP:1911, SCP:844 | `SCP.SCP0049_GET_CAPA` | MATCH |
| 조회 버튼 (FP) | FindData_Main > PlannerTypeLogic > FindData_MyAddedAuthList | FP:1701 | `SystemManager.UP_FX_GetReqAuthMyListAdded` | MATCH |
| 조회 버튼 (FP) | FindData_Main > GetTactTime, GetLossNoRun | FP:2768, 2825 | `FP_Master.PR_UI_SCP0049_FIND` | MATCH |
| 조회 버튼 | FindData_Main > InitSpread | FP:2623, 2642, SCP:1388, 1407 | `SCP.SCP0049_GET_SHEET_CALENDAR`, `SCP.SCP0049_GET_SHEET_USER_TITLE` | MATCH |
| 저장 버튼(SaveButton) (FP) | SaveData_Main | FP:2445 | `biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveCapa]`, `SCM\CAPA\Capa#SaveCapa` | BIZ_MATCH, MATCH |
| 저장 버튼 (SCP) | SaveData_Main | SCP:1210 | `dbo.SCP0049_SAVE_CAPA` | NOT_IN_FOXQUERY |
| 저장 버튼 | SaveData_Main > SCM_SYS_LOG_BATCH | FP:2507, SCP:1272 | `SCP.PR_SCM_SYS_LOG_BATCH` | MATCH |
| btnRequest.Click | BtnRequest_Click > RequestData | FP:2571, SCP:1336 | `SCP.SCP0049_SAVE_MAIL_SEND_REQUEST` | MATCH |
| btnColumn.Click, btnColumn2.Click | BtnColumn_Click > InitSpread | FP:2623, 2642, SCP:1388, 1407 | `SCP.SCP0049_GET_SHEET_CALENDAR`, `SCP.SCP0049_GET_SHEET_USER_TITLE` | MATCH |
| formDown.Click | btnExcelFormDownload_Click > FindData_Excel_DownLoad | FP:5348, 5435, SCP:2717 | `SCP.SCP0049_GET_CAPA` | MATCH |
| formDown.Click (FP) | FindData_Excel_DownLoad > InitSpread_day > SetSpreadInit_day > GetExcelDown | FP:2882 | `FP_Master.PR_UI_SCP0049_FIND` | MATCH |
| btnExcelUpload.Click, buttonNewModel.Click (FP) | EXECUTE_GENERATE | FP:5208 | `FP_Master.PR_UI_FP03033_MODEL_MEASURECONVERSION` | MATCH |
| btnExcelUpload.Click, buttonNewModel.Click | FindData_Main 재조회 | FP:1911, SCP:844 | `SCP.SCP0049_GET_CAPA` 외 조회 체인 | MATCH |
| NewModelPopup Form_Load | InitControls | NM:261, 282 | `biz:CommonData.CommonDataList [code=MyDivision]`, `[code=OperationByLine]` | BIZ_MATCH |
| NewModelPopup Form_Load | InitControls > LoadAuthority | NM:333, 364, 411 | `biz:CommonData.CommonDataList [code=LocationGroupByCapa]`, `FP_Master.PR_UI_FP01886_AUTHORITY_REQUEST`, `SystemManager.UP_FX_GetReqAuthMyListAdded` | BIZ_MATCH, MATCH |
| NewModelPopup cboDivision, clbGroup, clbPlant, clbBuilding, clbLine 변경 | SetChangedControl 외 | NM:445, 1488, 1509, 1525, 1537 | `biz:CommonData.CommonDataList [code=OperationByLine]` | BIZ_MATCH |
| NewModelPopup 조회 | FindData | NM:945 | `SCP.SCP0049_GET_NEW_MODEL` | MATCH |
| NewModelPopup 조회 | FindData > InitSpread > GetSpdTitle | NM:1609 | `SCP.SCP0049_GET_SHEET_CALENDAR_POPUP` | MATCH |
| NewModelPopup 저장 | SaveData | NM:1278 | `SCP.SCP0049_SAVE_NEW_MODEL` | MATCH |
| NewModelPopup btnRequest.Click | BtnRequest_Click > RequestData | NM:1385 | `SCP.SCP0049_SAVE_MAIL_SEND_REQUEST` | MATCH |
| NewVersionConfirmPopup Form_Load | InitControls | NC:76 | `biz:CommonData.CommonDataList [code=SysLookup]` | BIZ_MATCH |
| NewVersionConfirmPopup btnConfirm.Click | BtnConfirm_Click > SaveData | NC:145 | `SCP.SCP0049_SAVE_NEW_VERSION` | MATCH |
| NewVersionInfoPopup 조회, txtVersionName KeyDown | FindData | NI:215 | `SCP.SCP0049_GET_NEW_VERSION_INFO` | MATCH |
| 진입점 미연결 | SaveUploadExcel | XU:64 | `biz:FPCommonDataBLL.GeneralUpdateBatch [batchId=save_excel_month]`, `FP\Capa\CAPA#save_excel_month` | BIZ_MATCH, MATCH |
| 진입점 미연결 | ValidateUpload | XU:82 | `biz:FPCommonDataBLL.GeneralExecuteNonQuery [batchId=validate_excel_upload]`, `FP\Capa\CAPA#validate_excel_upload` | BIZ_MATCH, MATCH |

## 3. 엔드포인트 전체 (29종)

| # | 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 테이블 (EXEC 전이 포함) |
|---:|---|---|---:|---|---|
| 1 | `biz:FPCommonDataBLL.GeneralUpdateBatch` [batchId=save_excel_month] | BIZ_MATCH | 1 | 없음 | 없음 |
| 2 | `FP\Capa\CAPA#save_excel_month` | MATCH | 1 | update-batch, SQL 원문 경로 없음 | 미확인 |
| 3 | `biz:FPCommonDataBLL.GeneralExecuteNonQuery` [batchId=validate_excel_upload] | BIZ_MATCH | 1 | 없음 | 없음 |
| 4 | `FP\Capa\CAPA#validate_excel_upload` | MATCH | 1 | foxquery_sql\FP_Capa_CAPA_validate_excel_upload.sql | SY_SCM_ADM_EXCEL_COLUMNS, EXEC 대상 이름 빈칸 |
| 5 | `biz:AppService.GeneralExecuteQuery` [batchId=MyDivision, LineByShop] | BIZ_MATCH | 3 | 없음 | 없음 |
| 6 | `SCM\COMMON\BigFilter#MyDivision` | MATCH | 1 | foxquery_sql\SCM_Common_BigFilter_MyDivision.sql | SCM_MST_DIVISION, TB_FX_USERGROUPAUTHEXTENTION |
| 7 | `biz:CommonData.CommonDataList` [code=LocationGroupByCapa 2, MyDivision 1, OperationByLine 12, SysLookup 1] | BIZ_MATCH | 16 | UP_FX_GetCommonDataList 코드 분기 | oracle_migration.md §2 |
| 8 | `FP_Master.PR_UI_FP01886_AUTHORITY_REQUEST` | MATCH | 2 | SP PR_UI_FP01886_AUTHORITY_REQUEST | DB 에 SP 없음 |
| 9 | `SystemManager.UP_FX_GetReqAuthMyListAdded` | MATCH | 2 | SP UP_FX_GetReqAuthMyListAdded | SCM_MST_AUTH_REQUEST, TB_FX_GROUPINFO, SCM_MST_DIVISION, TB_FX_USER, SCM_MST_PLANT_SN, SCM_MST_VENDOR, TB_FX_USERGROUPAUTHEXTENTION |
| 10 | `SCP.SCP0049_GET_CAPA` | MATCH | 5 | SP SCP0049_GET_CAPA | SCM_SYS_CALENDAR_M, SCM_MASTER_VERSION_INFO_H_SN, SCM_SYS_LOOKUP_VALUE_SN, SCM_LINE_HIERARCHY_V_SN, SCM_MST_ITEM_LINE_ASSIGN_SN, XIF_ERP_ITEM_LINE_ASSIGN_S_SN, SCM_ITEM_M_SN, SCM_MST_ITEM_CLASS_M, SCM_WORK_CALENDAR_M_SN, SCM_LOSS_M_SN, HIST_SCM_WORK_CALENDAR_M_SN, HIST_SCM_LOSS_M_SN, HIST_SCM_ITEM_LINE_ASSIGN_M_SN, SCM_MST_TACT_TIME_SN, HIST_SCM_TACT_TIME_M_SN, SCM_MST_YIELD_SN, HIST_SCM_YIELD_M_SN, SCM_MST_ITEM_LINE_ASSIGN_EXCEPT_SN, SCM_MST_TACT_TIME_EXCEPT_SN, SCM_MST_YIELD_EXCEPT_SN |
| 11 | `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveCapa] | BIZ_MATCH | 1 | 없음 | 없음 |
| 12 | `SCM\CAPA\Capa#SaveCapa` | MATCH | 1 | SP SCP0049_SAVE_CAPA | oracle_migration.md §1 |
| 13 | `SCP.PR_SCM_SYS_LOG_BATCH` | MATCH | 2 | SP PR_SCM_SYS_LOG_BATCH | INSERT SCM_SYS_LOG_BATCH |
| 14 | `SCP.SCP0049_SAVE_MAIL_SEND_REQUEST` | MATCH | 3 | SP SCP0049_SAVE_MAIL_SEND_REQUEST | INSERT, UPDATE SCM_CAPA_MAIL_SEND_H_SN, SELECT SCM_MASTER_MANAGER_M_SN, EXEC PR_SCM_SYS_LOG_BATCH |
| 15 | `SCP.SCP0049_GET_SHEET_CALENDAR` | MATCH | 2 | SP SCP0049_GET_SHEET_CALENDAR | SCM_SYS_CALENDAR_M |
| 16 | `SCP.SCP0049_GET_SHEET_USER_TITLE` | MATCH | 2 | SP SCP0049_GET_SHEET_USER_TITLE | SCM_MST_TITLESET_USER, SCM_MST_SHEET_COLUMNS |
| 17 | `SCP.SCP0049_GET_DAY_RANGE` | MATCH | 3 | SP SCP0049_GET_DAY_RANGE | TB_FX_USER, SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL, FN_MULTY_TIME, FN_WEEKOFDAY_DATE, CTE_DATE |
| 18 | `FP_Master.PR_UI_SCP0049_FIND` | MATCH | 3 | SP PR_UI_SCP0049_FIND | DB 에 SP 없음 |
| 19 | `biz:FPCommonDataBLL.GeneralExecuteQuery` [batchId=list_release_building, OperationByShop] | BIZ_MATCH | 4 | 없음 | 없음 |
| 20 | `FP\COMMON\BigFilter_FP#list_release_building` | MATCH | 2 | foxquery_sql\FP_Common_BigFilter_FP_list_release_building.sql | FP_RELEASE_PLAN_INFO_H |
| 21 | `FP\COMMON\BigFilter#LineByShop` | MATCH | 2 | foxquery_sql\FP_Common_BigFilter_LineByShop.sql | SCM_LINE_HIERARCHY_V_SN, SCM_SYS_LOOKUP_VALUE_SN |
| 22 | `FP\COMMON\BigFilter_FP#OperationByShop` | MATCH | 2 | foxquery_sql\FP_Common_BigFilter_FP_OperationByShop.sql | SCM_LINE_HIERARCHY_V, SCM_OPERATION_M |
| 23 | `FP_Master.PR_UI_FP03033_MODEL_MEASURECONVERSION` | MATCH | 1 | SP PR_UI_FP03033_MODEL_MEASURECONVERSION | DB 에 SP 없음 |
| 24 | `SCP.SCP0049_GET_NEW_MODEL` | MATCH | 1 | SP SCP0049_GET_NEW_MODEL | SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_MASTER_MANAGER_M_SN, SCM_ITEM_LANE_M_SN, SCM_LINE_M_SN, SCM_SYS_CALENDAR_M, 동적 SQL 있음 |
| 25 | `SCP.SCP0049_SAVE_NEW_MODEL` | MATCH | 1 | SP SCP0049_SAVE_NEW_MODEL | oracle_migration.md §1 |
| 26 | `SCP.SCP0049_GET_SHEET_CALENDAR_POPUP` | MATCH | 1 | SP SCP0049_GET_SHEET_CALENDAR_POPUP | SCM_SYS_CALENDAR_M |
| 27 | `SCP.SCP0049_SAVE_NEW_VERSION` | MATCH | 1 | SP SCP0049_SAVE_NEW_VERSION | oracle_migration.md §1 |
| 28 | `SCP.SCP0049_GET_NEW_VERSION_INFO` | MATCH | 1 | SP SCP0049_GET_NEW_VERSION_INFO | SCM_MASTER_VERSION_INFO_H_SN, SCM_MST_SSO_USER_INFO, SCM_MST_SSO_DEPT_INFO |
| 29 | `dbo.SCP0049_SAVE_CAPA` | NOT_IN_FOXQUERY | 1 | FoxQuery 미등록, DB 객체(P) 존재 | `SCM\CAPA\Capa#SaveCapa` 와 같은 SP SCP0049_SAVE_CAPA |

## 4. 이벤트 배선

### 4-1. 메인 화면 (FP 판, SCP 판)

| 대상 | 이벤트 | FP 판 핸들러 | FP 줄 | SCP 판 핸들러 | SCP 줄 |
|---|---|---|---:|---|---:|
| this | Load | Form_Load | .ctor:300 | Form_Load | .ctor:246 |
| clbDivision (SCP 판 cboDivision) | SelectedIndexChanged | clbDivision_changed | InitEvent:763 | ClbDivision_SelectedIndexChanged | InitEvent:457 |
| cboGroup | SelectedIndexChanged | CboGroup_SelectedIndexChanged | 764 | CboGroup_SelectedIndexChanged | 458 |
| clbPlant | SelectedIndexChanged | cblPlant_changed | 765 | ClbPlant_SelectedIndexChanged | 459 |
| clbBuilding | SelectedIndexChanged | clbBuilding_changed | 766 | ClbBuilding_SelectedIndexChanged | 460 |
| clbLine | SelectedIndexChanged | cboLine_changed | 767 | ClbLine_SelectedIndexChanged | 461 |
| cboVersionId | SelectedIndexChanged | CboVersionId_SelectedIndexChanged | 768 | CboVersionId_SelectedIndexChanged | 462 |
| cboVersionId | Click | CboVersionId_Click | 769 | CboVersionId_Click | 463 |
| clbBucket | SelectedIndexChanged | ClbBucket_SelectedIndexChanged | 771 | ClbBucket_SelectedIndexChanged | 465 |
| checkRESULT | CheckedChanged | CheckRESULT_CheckedChanged | 772 | CheckRESULT_CheckedChanged | 466 |
| spdMain | ClipboardPasted | SpdMain_ClipboardPasted | 774 | SpdMain_ClipboardPasted | 468 |
| spdMain | CellClick | SpdMain_CellClick | 775 | SpdMain_CellClick | 469 |
| spdMain | CellDoubleClick | spdMain_CellDoubleClick | 776 | spdMain_CellDoubleClick | 470 |
| dsdm | Changed | shtMain_Changed | 779 | shtMain_Changed | 473 |
| buttonNewModel | Click | BtnNewModel_Click | 781 | BtnNewModel_Click | 475 |
| buttonNewVersion | Click | BtnNewVersion_Click | 782 | BtnNewVersion_Click | 476 |
| buttonVersionInfo | Click | BtnVersionInfo_Click | 783 | BtnVersionInfo_Click | 477 |
| btnColumn | Click | BtnColumn_Click | 784 | BtnColumn_Click | 478 |
| btnColumn2 | Click | BtnColumn_Click | 785 | 없음 | |
| btnRequest | Click | BtnRequest_Click | 786 | BtnRequest_Click | 479 |
| txtModelId | KeyDown | TxtModelId_KeyDown | 788 | TxtModelId_KeyDown | 481 |
| txtMaterialId | KeyDown | TxtMaterialId_KeyDown | 789 | TxtMaterialId_KeyDown | 482 |
| txtNickName | KeyDown | TxtNickName_KeyDown | 790 | TxtNickName_KeyDown | 483 |
| formDown | Click | btnExcelFormDownload_Click | designer:656 | btnExcelFormDownload_Click | designer:610 |
| btnExcelUpload | Click | btnExcelUpload_Click | designer:698 | btnExcelUpload_Click | designer:652 |

### 4-2. 팝업

| 파일 | 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|---|
| CapaExcelUploadForm.designer.cs | btnCancel | Click | btnCancel_Click | InitializeComponent:79 |
| CapaExcelUploadForm.designer.cs | btnOK | Click | btnOK_Click | InitializeComponent:92 |
| CapaExcelUploadForm.designer.cs | btnOpen | Click | btnOpen_Click | InitializeComponent:104 |
| CapaExcelUploadForm.designer.cs | this | Load | ExcelUpload_Load | InitializeComponent:220 |
| SCP0049_CAPANewModelPopup.Designer.cs | btnButtonList | UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected | InitializeComponent:538 |
| SCP0049_CAPANewModelPopup.cs | this | Load | Form_Load | .ctor:218 |
| SCP0049_CAPANewModelPopup.cs | cboDivision | SelectedIndexChanged | ClbDivision_SelectedIndexChanged | InitEvent:458 |
| SCP0049_CAPANewModelPopup.cs | clbGroup | SelectedIndexChanged | CboGroup_SelectedIndexChanged | InitEvent:459 |
| SCP0049_CAPANewModelPopup.cs | clbPlant | SelectedIndexChanged | ClbPlant_SelectedIndexChanged | InitEvent:460 |
| SCP0049_CAPANewModelPopup.cs | clbBuilding | SelectedIndexChanged | ClbBuilding_SelectedIndexChanged | InitEvent:461 |
| SCP0049_CAPANewModelPopup.cs | clbLine | SelectedIndexChanged | ClbLine_SelectedIndexChanged | InitEvent:462 |
| SCP0049_CAPANewModelPopup.cs | txtModelId | KeyDown | TxtModelId_KeyDown | InitEvent:463 |
| SCP0049_CAPANewModelPopup.cs | txtMaterialId | KeyDown | TxtMaterialId_KeyDown | InitEvent:464 |
| SCP0049_CAPANewModelPopup.cs | txtNickName | KeyDown | TxtNickName_KeyDown | InitEvent:465 |
| SCP0049_CAPANewModelPopup.cs | btnRequest | Click | BtnRequest_Click | InitEvent:466 |
| SCP0049_CAPANewModelPopup.cs | dsdm | Changed | shtMain_Changed | InitEvent:471 |
| SCP0049_CAPANewVersionConfirmPopup.cs | this | Load | Form_Load | .ctor:58 |
| SCP0049_CAPANewVersionConfirmPopup.cs | btnConfirm | Click | BtnConfirm_Click | InitEvent:99 |
| SCP0049_CAPANewVersionConfirmPopup.cs | chkBP | CheckedChanged | ChkBP_CheckedChanged | InitEvent:100 |
| SCP0049_CAPANewVersionConfirmPopup.cs | chkRP | CheckedChanged | ChkRP_CheckedChanged | InitEvent:101 |
| SCP0049_CAPANewVersionInfoPopup.Designer.cs | btnButtonList | UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected | InitializeComponent:280 |
| SCP0049_CAPANewVersionInfoPopup.cs | this | Load | Form_Load | .ctor:97 |
| SCP0049_CAPANewVersionInfoPopup.cs | txtVersionName | KeyDown | TxtVersionName_KeyDown | InitEvent:135 |
| SCP0049_ExcelSelect_Popup.Designer.cs | this | Load | MeasureSetForm_Load | InitializeComponent:92 |
| SCP0049_ExcelSelect_Popup.Designer.cs | this | SizeChanged | MeasureSetForm_SizeChanged | InitializeComponent:93 |
| SCP0049_ExcelSelect_Popup.cs | rbOpt1 | CheckedChanged | rbOpt1_Click | MeasureSetForm_Load:86 |
| SCP0049_ExcelSelect_Popup.cs | rbOpt2 | CheckedChanged | rbOpt2_Click | MeasureSetForm_Load:87 |

핸들러 41종 집계: btnCancel_Click, btnOK_Click, btnOpen_Click, ExcelUpload_Load, Form_Load, clbDivision_changed, CboGroup_SelectedIndexChanged, cblPlant_changed, clbBuilding_changed, cboLine_changed, CboVersionId_SelectedIndexChanged, CboVersionId_Click, ClbBucket_SelectedIndexChanged, CheckRESULT_CheckedChanged, SpdMain_ClipboardPasted, SpdMain_CellClick, spdMain_CellDoubleClick, shtMain_Changed, BtnNewModel_Click, BtnNewVersion_Click, BtnVersionInfo_Click, BtnColumn_Click, BtnRequest_Click, TxtModelId_KeyDown, TxtMaterialId_KeyDown, TxtNickName_KeyDown, btnExcelFormDownload_Click, btnExcelUpload_Click, btnButtonList_UsrButtonList_Click_Detected, ClbDivision_SelectedIndexChanged, ClbPlant_SelectedIndexChanged, ClbBuilding_SelectedIndexChanged, ClbLine_SelectedIndexChanged, BtnConfirm_Click, ChkBP_CheckedChanged, ChkRP_CheckedChanged, TxtVersionName_KeyDown, MeasureSetForm_Load, MeasureSetForm_SizeChanged, rbOpt1_Click, rbOpt2_Click.

## 5. Grid 구성 방식

구성 방식: `HYBRID: META(프레임워크) + DB루프(코드) + HARDCODED (+코드 표시/라벨 변경)`

| 시트 | 구성 | 근거 (FP 판 줄) |
|---|---|---|
| `CAPA` | META: SetSheetHeaderColumn(헤더 2행, dsUserTitle.Tables[0]) | SetSpreadInit:745 |
| `CAPA` | 사용자 컬럼 순서: SCP0049_GET_SHEET_USER_TITLE | GetUserTitle:2642 |
| `CAPA` | DB루프: SCP0049_GET_SHEET_CALENDAR 결과 행마다 AddNumColumnEx(폭 70, 소수 2자리) | InitSpreadDateColumn:2665 |
| `CAPA` | DB루프 서식: DAY_CODE SAT 파랑, SUN 빨강 글자색 | InitSpreadDateColumn:2671 |
| `CAPA` | HARDCODED: REQUEST_CHK 체크 컬럼, 헤더 "Mail REQ", 폭 60 | InitSpreadRequestColumn:2707, 2713 |
| `CAPA` | 라벨 변경: BEF_M6 ~ BEF_M1, BEF_M6_RESULT ~ BEF_M1_RESULT 헤더를 오늘 기준 -6 ~ -1개월 "yyyy-MM" 으로 바꿈 | SetSpreadColumnTitle:4408 ~ 4420 |
| `CAPA` | 표시 변경: checkRESULT 체크 시 BEF_M*_RESULT, BEF_BEST_RESULT, BEF_WORST_RESULT 표시, BEF_M*, BEF_BEST, BEF_WORST 숨김 | SetSpreadColumnRESULT:4388 ~ 4395 |
| `CAPA` | 표시 변경: 태그 M_, Y_ 표시, D_ 숨김 | SetSpreadColumn:4437, 4441 |
| `CAPA` | 표시 변경: M_ 헤더 더블클릭 시 D_ 컬럼 표시 전환 | spdMain_CellDoubleClick:4969 |
| `CAPA` | 헤더 병합: CONFIRM_FLAG 다음 컬럼부터 끝 컬럼까지 ColumnHeaderSpanRow | InitSpreadDateColumn:2694 |
| `CAPA EXCEL` | META: SetSheetHeaderColumn(헤더 1행) | SetSpreadInit:750, SetSpreadInit_day:5513 |
| `CAPA EXCEL` | DB루프: 헤더 텍스트에서 "D_", "M_" 제거, DAY_CODE 빈값 LightGreen 배경 | InitSpreadDateColumn:2677, 2687 |
| `ItemPopup` | HARDCODED: AddCheckColumn "SAVE" + AddTextColumn 23개 | NewModelPopup InitSpread:491 ~ 515 |
| `0` | HARDCODED: Success, Success Count, Error, Error Count, Total, Total Count + sTitleSet 루프 ATTRIBUTE 컬럼 + Message | CapaExcelUploadForm InitSheet:122 ~ 153 |

### 5-1. division별 차이

- grid_effective.csv division 14종: 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC
- `CAPA` 56컬럼, `CAPA EXCEL` 16컬럼, `ItemPopup` 34컬럼, `0` 8컬럼 기준 division 14종 값 같음. division별 표시 차이 없음
- `ItemPopup` LANE_QTY 14종 모두 "코드추가 →표시? →숨김?" 표기임. NewModelPopup Form_Load:231 SetColumnVisible 조건 확인 필요

## 6. 확인 필요

| # | 항목 | 근거 |
|---:|---|---|
| 1 | TO-BE 기준 판 선택 (FP 판 5605줄, SCP 판 2779줄) | 1-2 차이표 |
| 2 | SaveUploadExcel:64, ValidateUpload:82 진입점 미연결. 프레임워크 OnSave_Click(ExcelUploadForm2), SaveUploadTableSet 경유 호출 여부 확인 필요 | flow.csv unreached 4행 |
| 3 | btnExcelUpload_Click 에서 CapaExcelUploadForm 을 여는지 미확인 | events.csv, flow.csv |
| 4 | btnExcelUpload_Click, BtnNewModel_Click 경로의 EXECUTE_GENERATE:5208 PR_UI_FP03033_MODEL_MEASURECONVERSION 호출 조건 확인 필요 | flow.csv |
| 5 | PR_UI_FP01886_AUTHORITY_REQUEST, PR_UI_SCP0049_FIND, PR_UI_FP03033_MODEL_MEASURECONVERSION 3개 DB 에 SP 없음 | 엔드포인트 목록 DB 보강 |
| 6 | flow 표 event:cboDivision 행에 FP 판 SetChangedControl:691 이 같이 묶임. FP 판 clbDivision_changed 에서 691 호출 여부 확인 필요 | 2절 flow 원본 |
| 7 | 4-2 SaveData 행이 PersonalSettingPopup.SaveData 로 매핑됨. 파서 이름 충돌 여부 확인 필요 | 4-2 프레임워크 메타 소비 표 |
| 8 | ItemPopup 컬럼 중 BP_USE_FLAG, RP_USE_FLAG, SCP_USE_FLAG, CONFIRMED_BY, REQUEST_CHK, VERSION_DATE, VERSION_ID, VERSION_NAME, VERSION_TIME, VERSION_WEEK 10개 정의 파일:줄 미확인 | grid_code.csv 발췌 밖 |
| 9 | LayoutControlItem.Text 라벨, SplitContainer 값 미확인 | props.csv 발췌 밖 |
| 10 | GET_CAPA 결과 Tables[1] 4값, Tables[2] 1값을 txtTotal, txtAuto, txtSmall, txtElec, txtPIC 에 넣음. 각 값 뜻 확인 필요 | FindData_Main:2015 ~ 2019 |

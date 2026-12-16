=== FILE: analysis.md ===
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

=== FILE: source_links.md ===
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

=== FILE: web_components.md ===
# SCP0049 웹 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑 (FP 판 메인)

라벨 열은 props.csv 컨트롤 Text 원문임. LayoutControlItem.Text 는 Fact Pack 발췌 밖이라 미확인.

| 컨트롤 | AS-IS 타입 | 라벨 원문 | 크기 | TO-BE 후보 | 비고 |
|---|---|---|---|---|---|
| clbDivision | UsrCombo | 미확인 | 158x20 | Wijmo ComboBox | SCP 판 이름 cboDivision |
| cboGroup | UsrCombo | 미확인 | 150x20 | Wijmo ComboBox | |
| clbPlant | UsrCheckedList2 | 미확인 | 174x21 | Wijmo MultiSelect | |
| clbBuilding | UsrCheckedList2 | 미확인 | 160x21 | Wijmo MultiSelect | |
| clbLine | UsrCheckedList2 | 미확인 | 175x21 | Wijmo MultiSelect | |
| clbOperation | UsrCheckedList2 | 미확인 | 147x21 | Wijmo MultiSelect | |
| clbBucket | UsrCheckedList2 | 미확인 | 50x21 | Wijmo MultiSelect 또는 ComboBox | 선택 시 SCP0049_GET_DAY_RANGE |
| drpPeriodMonth | UsrMonthRangePicker | 미확인 | 152x20 | 월 범위 InputDate 2개 | |
| cboVersionId | UsrCombo | 미확인 | 201x20 | Wijmo ComboBox | |
| txtModelId | UsrMultiLineEditor | 미확인 | 169x21 | 여러 줄 입력 | KeyDown 조회 |
| txtMaterialId | UsrMultiLineEditor | 미확인 | 160x21 | 여러 줄 입력 | KeyDown 조회 |
| txtNickName | UsrMultiLineEditor | 미확인 | 190x21 | 여러 줄 입력 | KeyDown 조회 |
| txtTotal | UsrTextBox | 미확인 | 56x21 | 읽기 전용 TextBox | Enabled false |
| txtAuto | UsrTextBox | 미확인 | 56x21 | 읽기 전용 TextBox | Enabled false |
| txtSmall | UsrTextBox | 미확인 | 56x21 | 읽기 전용 TextBox | Enabled false |
| txtElec | UsrTextBox | 미확인 | 56x21 | 읽기 전용 TextBox | Enabled false |
| txtPIC | UsrTextBox | 미확인 | 61x21 | 읽기 전용 TextBox | Enabled false |
| checkEmpty | UsrCheckBox | "Empty Value" | 218x20 | CheckBox | |
| checkRESULT | UsrCheckBox | "RESULT" | 95x24 | CheckBox | 초기값 true |
| checkYield | UsrCheckBox | "Yield" | 90x24 | CheckBox | 초기값 true |
| checkTactTime | UsrCheckBox | "Tact Time" | 93x24 | CheckBox | 초기값 true |
| checkLineAssign | UsrCheckBox | "Line Assign" | 113x24 | CheckBox | 초기값 true |
| checkLoss | UsrCheckBox | "Loss" | 74x20 | CheckBox | 초기값 false |
| btnColumn | UsrButton | 미확인 | 34x22 | Button | |
| btnColumn2 | UsrButton | "Column" | 126x22 | Button | FP 판만 있음 |
| btnRequest | UsrButton | "Mail Request" | 106x22 | Button | |
| formDown | UsrButton | "Excel Form" | 105x21 | Button | |
| btnExcelUpload | UsrButton | "Upload" | 105x21 | Button | |
| buttonVersionInfo | UsrButton | "Version Info" | 105x21 | Button | Version Info 팝업 |
| buttonNewModel | UsrButton | "New Model" | 105x21 | Button | New Model 팝업 |
| buttonNewVersion | UsrButton | "New Version" | 105x21 | Button | New Version 팝업 |
| spdMain | FpSpread | | | Wijmo FlexGrid | 시트 `CAPA` |
| spdExcel | FpSpread | | | Wijmo FlexGrid (숨김 엑셀용) | 시트 `CAPA EXCEL` |

### 1-1. 팝업 컨트롤

| 팝업 | 컨트롤 | 타입 | 라벨 원문 | TO-BE 후보 |
|---|---|---|---|---|
| CapaExcelUploadForm | txtFileName | TextBox 440x21 | | 파일 선택 입력 |
| CapaExcelUploadForm | lblExcelFile | UsrLabel | "Excel File :" | Label |
| CapaExcelUploadForm | btnOpen | Button 28x22 | | 파일 열기 버튼 |
| CapaExcelUploadForm | btnOK | Button 50x22 | "OK" | Button, 초기 Enabled false |
| CapaExcelUploadForm | btnCancel | Button 76x22 | "Cancel" | Button |
| CapaExcelUploadForm | sprdResult | FpSpread | | FlexGrid 시트 `0` (Upload Result) |
| CapaExcelUploadForm | sprdDetail | FpSpread | | FlexGrid 시트 `0` (Error Detail) |
| NewModelPopup | clbGroup | UsrCombo | 미확인 | ComboBox |
| NewModelPopup | clbPlant, clbBuilding, clbLine, clbOperation | UsrCheckedList2 | 미확인 | MultiSelect |
| NewModelPopup | btnRequest | UsrButton | 미확인 | Button |
| NewModelPopup | spdMain | FpSpread | | FlexGrid 시트 `ItemPopup` |
| NewVersionConfirmPopup | btnConfirm, chkBP, chkRP | 미확인 | 미확인 | Button, CheckBox |
| NewVersionInfoPopup | txtVersionName | 미확인 | 미확인 | TextBox |
| SCP0049_ExcelSelect_Popup | rbOpt1, rbOpt2 | RadioButton | 미확인, 창 제목 "Excel Down" | RadioGroup |

## 2. 화면 배치

| 화면 | 영역 | Dock | Size | 비율 |
|---|---|---|---|---|
| SCP0049_CAPA | usrConditionPanel1 | Top, HidePanel | 1798x108 | 조회조건 높이 108 고정 |
| SCP0049_CAPA | usrLayoutControl2 | Fill (조건 패널 안) | 1798x108 | |
| SCP0049_CAPA | spdMain | 미확인 | 미확인 | 조건 패널 아래 나머지 영역 |
| CapaExcelUploadForm | pnlFindControl | Top | 807x42 | 높이 42 / 391 |
| CapaExcelUploadForm | sprdResult | Top | 807x38 | 높이 38 / 391 |
| CapaExcelUploadForm | sprdDetail | Fill | 807x311 | 높이 311 / 391 |

SplitContainer Orientation, SplitterDistance 값은 props.csv 발췌에 없음. 상하, 좌우 분할 비율 미확인.

## 3. 시트별 Grid 컬럼 (grid_effective 기준)

division 14종(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 값 같음. division별 표시 차이 없음.

### 3-1. `CAPA` (spdMain, META+코드연결, 56컬럼)

| 구분 | 컬럼 (라벨) | 건수 | 출처 |
|---|---|---:|---|
| 코드 추가 | REQUEST_CHK (Mail REQ) | 1 | InitSpreadRequestColumn:2707, 체크박스 폭 60 |
| 필수 표시 | BEF_BEST (Best), BEF_BEST_RESULT (Best), BEF_WORST (Worst), BEF_WORST_RESULT (Worst), BEF_M1 ~ BEF_M6, BEF_M1_RESULT ~ BEF_M6_RESULT | 16 | META |
| 기본 표시 | CATEGORY_ID (Level 1), KEY_ID (Level 2), SITE_NAME (Site), PLANT_ID (Plant), FACTORY_ID (BLD ID), FACTORY_NAME (BLD Name), LINE_ID (Line ID), LINE_NAME (Line Name), OPERATION_GROUP_NAME (Group), OPERATION_ID (Operation ID), OPERATION_NAME (Operation Name), WORK_CENTER_ID (Work Center), ELECTRODE_TYPE (Line Type), ITEM_ID (Material), LANE_QTY (Lane), UOM (UOM), DEPARTMENT (PIC(Team)), MANAGER (PIC(Person)), CONFIRM_FLAG (Finish), ERP_SEND_FLAG (ERP Send) | 20 | META |
| 숨김 | COMPANY_ID, DATA_TABLE, DIVISION_ID, EDITORBLE_YN, LOSS_CODE, PLANT_TYPE, PROD_VERSION_TYPE (Prod version type), ROW_RANKING, SITE_ID, USER_ID_1 ~ USER_ID_10 | 19 | META |
| 날짜 컬럼 | SCP0049_GET_SHEET_CALENDAR 결과 행 수만큼 (태그 D_, M_, Y_) | 조회 결과 | InitSpreadDateColumn:2665, 폭 70, 소수 2자리 |

코드 표시, 라벨 변경 규칙:

| 규칙 | 조건 | 줄 |
|---|---|---:|
| BEF_M6 ~ BEF_M1, BEF_M6_RESULT ~ BEF_M1_RESULT 헤더 | 오늘 -6 ~ -1개월 "yyyy-MM" | 4408 ~ 4420 |
| BEF_M*, BEF_BEST, BEF_WORST 표시 | checkRESULT 체크 해제 | 4388, 4392, 4393 |
| BEF_M*_RESULT, BEF_BEST_RESULT, BEF_WORST_RESULT 표시 | checkRESULT 체크 | 4389, 4394, 4395 |
| 태그 M_, Y_ 컬럼 | 표시 | 4437 |
| 태그 D_ 컬럼 | 숨김, M_ 헤더 더블클릭 시 표시 전환 | 4441, 4969 |
| DAY_CODE SAT, SUN | 글자색 SAT 파랑, SUN 빨강 | 2671 |
| 헤더 2행 병합 | CONFIRM_FLAG 다음 컬럼 ~ 마지막 컬럼 | 2694 |

### 3-2. `CAPA EXCEL` (spdExcel, META+코드연결, 16컬럼)

| 컬럼 | 라벨 | 구분 |
|---|---|---|
| REQUEST_CHK | Mail REQ | 코드 컬럼, division 값 빈칸 |
| DIVISION_ID | Div | 기본 |
| COMPANY_ID | Company | 기본 |
| SITE_ID | Site | 기본 |
| PLANT_ID | Plant | 기본 |
| FACTORY_ID | Factory | 기본 |
| LINE_ID | Line* | 기본 |
| OPERATION_GROUP_NAME | Group | 기본 |
| OPERATION_ID | Operation* | 기본 |
| ELECTRODE_TYPE | Line Type* | 기본 |
| ITEM_ID | Material * | 기본 |
| CATEGORY_ID | Level 1* | 기본 |
| KEY_ID | Level 2* | 기본 |
| LANE_QTY | Lane* | 기본 |
| UOM | UOM | 기본 |
| CONFIRM_FLAG | Finish | 기본 |

날짜 컬럼 헤더는 컬럼명에서 "D_", "M_" 을 뺀 값임(2677). DAY_CODE 빈값 컬럼 배경 LightGreen(2687).

### 3-3. `ItemPopup` (NewModelPopup spdMain, 코드 하드코딩 전용, 34컬럼)

| 컬럼 | 라벨 | 폭 | 표시 | 정의 줄 |
|---|---|---:|---|---|
| chk | SAVE | 50 | 표시, 체크박스 | 491 |
| DIVISION_ID | Division | 50 | 표시 | 493 |
| COMPANY_ID | Company | 50 | 숨김 | 494 |
| SITE_ID | Site | 50 | 표시 | 495 |
| PLANT_ID | Plant | 50 | 표시 | 496 |
| FACTORY_ID | Building | 60 | 표시 | 497 |
| LINE_ID | Line | 80 | 표시 | 498 |
| LINE_NAME | Line Name | 80 | 표시 | 499 |
| OPERATION_ID | Operation | 50 | 표시 | 500 |
| ITEM_ID | Material | 90 | 표시 | 501 |
| NICK_NAME | Nick Name | 70 | 표시, Left | 502 |
| LANE_QTY | Lane | 50 | 표시, Form_Load:231 SetColumnVisible 변경 확인 필요 | 503 |
| ELECTRODE_TYPE | Line Type | 80 | 표시 | 504 |
| USER_ID_1 ~ USER_ID_10 | USER_ID_1 ~ USER_ID_10 | 80 | 숨김 | 505 ~ 514 |
| PLANT_TYPE | PLANT_TYPE | 80 | 숨김 | 515 |
| BP_USE_FLAG, RP_USE_FLAG, SCP_USE_FLAG | BP, RP, SCP | 미확인 | 미확인 | 미확인 |
| REQUEST_CHK | REQ | 미확인 | 미확인 | 미확인 |
| CONFIRMED_BY | Confirmed By | 미확인 | 미확인 | 미확인 |
| VERSION_ID, VERSION_NAME, VERSION_DATE, VERSION_WEEK, VERSION_TIME | Version Id, Version Name, Date, Week, Time | 미확인 | 미확인 | 미확인. NewVersionInfoPopup 시트 이름 공유 여부 확인 필요 |

### 3-4. `0` (CapaExcelUploadForm, 코드 하드코딩 전용)

| 시트 | 컬럼 | 라벨 | 폭 | 정렬 |
|---|---|---|---:|---|
| Upload Result (sprdResult) | success_title | Success | 80 | Right |
| Upload Result | success_count | Success Count | 80 | Right, 숫자 |
| Upload Result | error_title | Error | 80 | Right |
| Upload Result | error_count | Error Count | 80 | Right, 숫자 |
| Upload Result | total_title | Total | 80 | Right |
| Upload Result | total_count | Total Count | 80 | Right, 숫자 |
| Error Detail (sprdDetail) | ATTRIBUTE1 ~ ATTRIBUTEn | sTitleSet[i] | 라벨 길이 x 6 또는 8 | Left, 병합 Restricted |
| Error Detail | message_text | Message | 200 | Left |

Upload Result 셀 [0,0], [0,2], [0,4] 텍스트 "Success", "Error", "Total", 배경 LightGray(InitSheet:136 ~ 142).

## 4. 시트 연결 규칙

| 연결 | 규칙 | 근거 |
|---|---|---|
| `CAPA` → `CAPA EXCEL` | 같은 SetSpreadInit, InitSpreadDateColumn 에서 SheetName 분기로 함께 구성함 | SetSpreadInit:745, 750 |
| `CAPA EXCEL` 데이터 | Excel Form 버튼에서 SCP0049_GET_CAPA 재조회 후 채움. 선택 팝업 selected 0 과 그 외 2분기 | FindData_Excel_DownLoad:5319, 5348, 5406, 5435 |
| `CAPA` 날짜 컬럼 | clbBucket 선택 → SCP0049_GET_DAY_RANGE → 조회 시 SCP0049_GET_SHEET_CALENDAR 로 컬럼 생성 | ClbBucket_SelectedIndexChanged, GetSpdTitle:2623 |
| `CAPA` 컬럼 순서 | SCP0049_GET_SHEET_USER_TITLE (SCM_MST_TITLESET_USER) | GetUserTitle:2642 |
| `ItemPopup` → `CAPA` | New Model 팝업 저장 뒤 메인 FindData_Main 재조회 | flow: BtnNewModel_Click > FindData_Main |
| `0` | 엑셀 업로드 팝업 안에서만 씀. 메인 시트와 키 연결 미확인 | |

=== FILE: oracle_migration.md ===
# SCP0049 Oracle 전환 자료

## 1. 호출 SP 인벤토리 (16개)

| # | SP | 호출 키 | 호출 수 | 쓰기 대상 | EXEC 체인 | DB 보강 |
|---:|---|---|---:|---|---|---|
| 1 | PR_UI_FP01886_AUTHORITY_REQUEST | FP_Master | 2 | 미확인 | 미확인 | DB 에 SP 없음 |
| 2 | UP_FX_GetReqAuthMyListAdded | SystemManager | 2 | 없음 (SELECT 7개: SCM_MST_AUTH_REQUEST, TB_FX_GROUPINFO, SCM_MST_DIVISION, TB_FX_USER, SCM_MST_PLANT_SN, SCM_MST_VENDOR, TB_FX_USERGROUPAUTHEXTENTION) | 없음 | |
| 3 | SCP0049_GET_CAPA | SCP | 5 | #TMP 만 씀 | 없음 | |
| 4 | SCP0049_SAVE_CAPA | `SCM\CAPA\Capa#SaveCapa`(FP 판), dbo 직접(SCP 판) | 2 | 아래 1-1 | PR_SCM_SYS_LOG_BATCH, PR_SCP_CAPA_HIST_DATASET, PR_SCP_CAPA_LINE_ASSIGN_DELETE_DATASET | DB 객체(P) 있음, FoxQuery 미등록 경로 1곳 |
| 5 | PR_SCM_SYS_LOG_BATCH | SCP | 2 | INSERT SCM_SYS_LOG_BATCH | 없음 | |
| 6 | SCP0049_SAVE_MAIL_SEND_REQUEST | SCP | 3 | INSERT, UPDATE SCM_CAPA_MAIL_SEND_H_SN | PR_SCM_SYS_LOG_BATCH | |
| 7 | SCP0049_GET_SHEET_CALENDAR | SCP | 2 | 없음 (SCM_SYS_CALENDAR_M) | 없음 | |
| 8 | SCP0049_GET_SHEET_USER_TITLE | SCP | 2 | 없음 (SCM_MST_TITLESET_USER, SCM_MST_SHEET_COLUMNS) | 없음 | |
| 9 | SCP0049_GET_DAY_RANGE | SCP | 3 | 없음 (TB_FX_USER, SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL) | 함수 FN_MULTY_TIME, FN_WEEKOFDAY_DATE | |
| 10 | PR_UI_SCP0049_FIND | FP_Master | 3 | 미확인 | 미확인 | DB 에 SP 없음 |
| 11 | PR_UI_FP03033_MODEL_MEASURECONVERSION | FP_Master | 1 | 미확인 | 미확인 | DB 에 SP 없음 |
| 12 | SCP0049_GET_NEW_MODEL | SCP | 1 | #TMP 만 씀 | 없음, 동적 SQL 있음 | |
| 13 | SCP0049_SAVE_NEW_MODEL | SCP | 1 | 아래 1-2 | PR_SCM_SYS_LOG_BATCH, PR_SCP_CAPA_HIST_DATASET, PR_SCP_CAPA_LINE_ASSIGN_DELETE_DATASET | |
| 14 | SCP0049_GET_SHEET_CALENDAR_POPUP | SCP | 1 | 없음 (SCM_SYS_CALENDAR_M) | 없음 | |
| 15 | SCP0049_SAVE_NEW_VERSION | SCP | 1 | 아래 1-3 | PR_SCM_SYS_LOG_BATCH | |
| 16 | SCP0049_GET_NEW_VERSION_INFO | SCP | 1 | 없음 (SCM_MASTER_VERSION_INFO_H_SN, SCM_MST_SSO_USER_INFO, SCM_MST_SSO_DEPT_INFO) | 없음 | |

### 1-1. SCP0049_SAVE_CAPA 쓰기 대상

| 작업 | 테이블 |
|---|---|
| MERGE 10개 | SCM_WORK_CALENDAR_M_SN, SCM_LOSS_M_SN, SCM_ITEM_LANE_M_SN, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_MST_ITEM_CONV_CALC_USE_SN, SCM_MST_ITEM_LINE_ASSIGN_EXCEPT_SN, SCM_MST_TACT_TIME_SN, SCM_MST_TACT_TIME_EXCEPT_SN, SCM_MST_YIELD_SN, SCM_MST_YIELD_EXCEPT_SN |
| UPDATE 3개 | SCM_MASTER_MANAGER_M_SN, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_MST_ITEM_LINE_ASSIGN_EXCEPT_SN |
| DELETE 3개 + 별칭 X | SCM_WORK_CALENDAR_M_SN, SCM_ITEM_LANE_M_SN, SCM_MST_YIELD_EXCEPT_SN, DELETE:X |
| INSERT 이력 6개 (EXEC 전이) | HIS_ITEM_LINE_ASSIGN_M_SN, HIS_ITEM_LINE_ASSIGN_EXCEPT_M_SN, HIS_TACT_TIME_M_SN, HIS_TACT_TIME_EXCEPT_M_SN, HIS_YIELD_M_SN, HIS_YIELD_EXCEPT_M_SN |
| 임시 테이블 | #TMP_SCP0049_SAVE_DATA, #TMP_SCP0049_SAVE_LOSS_UTIL_TACT, #TMP_SCP0049_SAVE_LOSS_UTIL_LOSS, #TMP_CAPA_HIST |
| 읽기 | SCM_MST_LINE_SN, SCM_SYS_CALENDAR_M, SCM_LINE_M_SN, SCM_MST_ITEM_CONV_CALC_SN, SCM_SYS_LOOKUP_VALUE_SN |

`dbo.SCP0049_SAVE_CAPA` 행의 DB 보강 참조 객체는 20개, `SCM\CAPA\Capa#SaveCapa` 행은 56개임. 두 행 목록 차이 원인 확인 필요.

화면 전달 파라미터(SaveData_Main:2403 ~ 2419): p_division_id, p_company_id, p_site_id, p_plant_id, p_factory_id, p_line_id, p_operation_id, p_electrode_type, p_item_id, p_loss_code, p_data_table, p_data_type, p_day_name, p_day_qty, p_lane_qty, p_confirm_flag, p_update_id. 결과 컬럼 result_code, result_cnt, err_message.

### 1-2. SCP0049_SAVE_NEW_MODEL 쓰기 대상

| 작업 | 테이블 |
|---|---|
| MERGE 3개 | SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_ITEM_LANE_M_SN, SCM_MST_ITEM_LINE_ASSIGN_EXCEPT_SN |
| DELETE | SCM_ITEM_LANE_M_SN, #TMP_SCP0049_SAVE_NEW_MODEL, 별칭 PD, 별칭 X |
| INSERT 이력 6개 | HIS_ITEM_LINE_ASSIGN_M_SN, HIS_ITEM_LINE_ASSIGN_EXCEPT_M_SN, HIS_TACT_TIME_M_SN, HIS_TACT_TIME_EXCEPT_M_SN, HIS_YIELD_M_SN, HIS_YIELD_EXCEPT_M_SN |
| 읽기 | SCM_MST_LINE_SN, SCM_LINE_HIERARCHY_V_SN, SCM_ITEM_M_SN, SCM_MST_BOM_ENG_SN, SCM_LINE_M_SN, SCM_SYS_CALENDAR_M |
| 함수 | UF_FX_STRING_SPLIT |

### 1-3. SCP0049_SAVE_NEW_VERSION 쓰기 대상

| 작업 | 테이블 |
|---|---|
| INSERT 버전 이력 11개 | SCM_MASTER_VERSION_INFO_H_SN, SCM_WORK_CAL_VER_H_SN, SCM_LOSS_VER_H_SN, SCM_ITEM_LINE_ASSIGN_VER_H_SN, SCM_LINE_ASSIGN_EXCT_VER_H_SN, SCM_TACT_TIME_VER_H_SN, SCM_TACT_TIME_EXCT_VER_H_SN, SCM_YIELD_VER_H_SN, SCM_YIELD_EXCT_VER_H_SN, SCM_MASTER_MANAGER_VER_H_SN, SCM_LOSS_REPORT_VER_H_SN |
| 임시 테이블 CREATE 3개 | #TMP_SCP0049_VER_MM, #TMP_SCP0049_VER_STD_SUM, #TMP_SCP0049_VER_STD_CAL |
| 임시 테이블 INSERT 만 6개 | #TMP_SCP0049_VER_LOOKUP, #TMP_SCP0049_VER_DAY_OF_MONTH, #TMP_SCP0049_VER_STD, #TMP_SCP0049_VER_STD_ITEM, #TMP_SCP0049_VER_STD_ITEM_TACT, #TMP_SCP0049_VER_STD_ITEM_YIELD |
| 함수 | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL, STRING_SPLIT |

### 1-4. SCP0049_GET_CAPA 임시 테이블

| 구분 | 이름 | 건수 |
|---|---|---:|
| CREATE | #TMP_SCP0049_STD, STD_ITEM, STD_ITEM_DATA, STD_ITEM_TACT, STD_ITEM_YIELD, AVG_DATA, AVG, AVG_MIN_MAX, DMY, ADD_STD, LTY, LTY_RESULT, ALL | 13 |
| INSERT 만 (CREATE 행 없음) | #TMP_SCP0049_LOOKUP, DAILY, MM, YEAR | 4 |

읽는 HIST 테이블 5개: HIST_SCM_WORK_CALENDAR_M_SN, HIST_SCM_LOSS_M_SN, HIST_SCM_ITEM_LINE_ASSIGN_M_SN, HIST_SCM_TACT_TIME_M_SN, HIST_SCM_YIELD_M_SN. 별칭 DELETE:TD 1건 있음.

## 2. 공통코드 분기 (CommonDataList code=X → 테이블)

| code | 호출 수 | 분기 SP | 테이블 |
|---|---:|---|---|
| LocationGroupByCapa | 2 | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_OPERATION_SN, STRING_SPLIT |
| MyDivision | 1 | UP_FX_GetCommonDataList | SCM_MST_DIVISION, TB_FX_USERGROUPAUTHEXTENTION |
| OperationByLine | 12 | UP_FX_GetCommonDataList | SCM_LINE_HIERARCHY_V_SN, SCM_MST_OPERATION_SN, STRING_SPLIT |
| OperationByLine | 12 | UP_FX_GetCommonDataList_SCP_ALL | SCM_LINE_HIERARCHY_CPS_V_SN, SCM_MST_OPERATION_SN |
| SysLookup | 1 | UP_FX_GetCommonDataList | SCM_SYS_LOOKUP_VALUE_SN |

OperationByLine 이 두 SP 중 어느 쪽을 타는지 분기 조건 미확인.

## 3. FoxQuery 미등록, 직접 호출, FoxQuery SQL

| 키 | 구분 | 내용 |
|---|---|---|
| dbo.SCP0049_SAVE_CAPA | FoxQuery 미등록, 직접 호출 | SCP 판 SaveData_Main:1210, DataSql.ExcuteProcedure |
| FP\Capa\CAPA#save_excel_month | update-batch | SQL 원문 경로 없음, 대상 테이블 미확인 |
| FP\Capa\CAPA#validate_excel_upload | FoxQuery SQL | SY_SCM_ADM_EXCEL_COLUMNS 읽음, EXEC 대상 이름 빈칸 (미확인) |
| FP\COMMON\BigFilter_FP#list_release_building | FoxQuery SQL | FP_RELEASE_PLAN_INFO_H |
| FP\COMMON\BigFilter#LineByShop | FoxQuery SQL | SCM_LINE_HIERARCHY_V_SN, SCM_SYS_LOOKUP_VALUE_SN |
| FP\COMMON\BigFilter_FP#OperationByShop | FoxQuery SQL | SCM_LINE_HIERARCHY_V, SCM_OPERATION_M |
| SCM\COMMON\BigFilter#MyDivision | FoxQuery SQL | SCM_MST_DIVISION, TB_FX_USERGROUPAUTHEXTENTION |

## 4. Oracle 전환 확인 포인트

| # | 대상 SP | 확인 포인트 | 근거 |
|---:|---|---|---|
| 1 | SCP0049_GET_CAPA, SCP0049_SAVE_CAPA, SCP0049_SAVE_NEW_MODEL, SCP0049_SAVE_NEW_VERSION, SCP0049_GET_NEW_MODEL | #TMP 임시 테이블 → GTT 또는 WITH 절 전환 필요. CREATE 없이 INSERT 만 있는 #TMP 11개(GET_CAPA 4, SAVE_NEW_VERSION 6, GET_NEW_MODEL 1)는 SELECT INTO 여부 확인 필요 | 1-3, 1-4 |
| 2 | SCP0049_GET_CAPA, SCP0049_GET_NEW_MODEL, SCP0049_SAVE_NEW_VERSION, UP_FX_GetCommonDataList | STRING_SPLIT 전환 필요 (CLAUDE.md 금지 키워드) | 참조 객체 REF:STRING_SPLIT |
| 3 | SCP0049_SAVE_MAIL_SEND_REQUEST, SCP0049_SAVE_NEW_MODEL | UF_FX_STRING_SPLIT 함수 TO-BE 대응 확인 필요 | REF:UF_FX_STRING_SPLIT |
| 4 | SCP0049_SAVE_NEW_VERSION | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 함수 TO-BE 대응 확인 필요 | REF |
| 5 | SCP0049_GET_DAY_RANGE | FN_MULTY_TIME, FN_WEEKOFDAY_DATE 함수, CTE_DATE 재귀 여부 확인 필요 | REF, SELECT:CTE_DATE |
| 6 | SCP0049_GET_NEW_MODEL | 동적 SQL 1곳 원문 확인 필요 | DYNAMIC@SCP0049_GET_NEW_MODEL |
| 7 | SCP0049_SAVE_CAPA, SCP0049_SAVE_NEW_MODEL | MERGE 13건(10 + 3) Oracle MERGE 문법 대조 필요 | 1-1, 1-2 |
| 8 | SCP0049_GET_CAPA, SCP0049_SAVE_CAPA, SCP0049_SAVE_NEW_MODEL | 별칭 DELETE(TD, X, PD) 4건, 조인 DELETE 여부 확인 필요 | DELETE:TD, DELETE:X, DELETE:PD |
| 9 | PR_UI_FP01886_AUTHORITY_REQUEST, PR_UI_SCP0049_FIND, PR_UI_FP03033_MODEL_MEASURECONVERSION | DB 에 SP 없음. 원문 확보 전 전환 불가 | DB 보강 |
| 10 | 전체 | _SN 접미 테이블 33개 이상 TO-BE 테이블 이름 대응 미확인 | 참조 테이블 목록 |
| 11 | SCP0049_SAVE_CAPA | FP 판 FoxQuery 경로, SCP 판 직접 호출 경로 2개. TO-BE 단일 호출 경로 결정 필요 | 3절 |

난이도 기준: #TMP 5개 이상, MERGE 3개 이상, 동적 SQL 중 1개 이상이면 상, 함수 전환만 있으면 중, 단순 SELECT 면 하.

| SP | 난이도 | 근거 |
|---|---|---|
| SCP0049_GET_CAPA | 상 | #TMP 17개 |
| SCP0049_SAVE_CAPA | 상 | MERGE 10개, #TMP 4개, EXEC 3개 |
| SCP0049_SAVE_NEW_MODEL | 상 | MERGE 3개, EXEC 3개 |
| SCP0049_SAVE_NEW_VERSION | 상 | #TMP 9개, INSERT 버전 이력 11개 |
| SCP0049_GET_NEW_MODEL | 상 | 동적 SQL 1곳 |
| SCP0049_SAVE_MAIL_SEND_REQUEST | 중 | UF_FX_STRING_SPLIT |
| SCP0049_GET_DAY_RANGE | 중 | 함수 2개, CTE_DATE |
| UP_FX_GetReqAuthMyListAdded | 하 | SELECT 7개 |
| PR_SCM_SYS_LOG_BATCH | 하 | INSERT 1개 |
| SCP0049_GET_SHEET_CALENDAR | 하 | SELECT 1개 |
| SCP0049_GET_SHEET_CALENDAR_POPUP | 하 | SELECT 1개 |
| SCP0049_GET_SHEET_USER_TITLE | 하 | SELECT 2개 |
| SCP0049_GET_NEW_VERSION_INFO | 하 | SELECT 3개 |
| PR_UI_FP01886_AUTHORITY_REQUEST | 판정 불가 | DB 에 SP 없음 |
| PR_UI_SCP0049_FIND | 판정 불가 | DB 에 SP 없음 |
| PR_UI_FP03033_MODEL_MEASURECONVERSION | 판정 불가 | DB 에 SP 없음 |

=== FILE: tobe_design.md ===
# SCP0049 TO-BE 설계 입력

## 1. 조회조건 (FP 판 컨트롤 기준)

| 컨트롤 | 타입 | 데이터 출처 | 연쇄 | 초기값 |
|---|---|---|---|---|
| clbDivision | 단일 선택 | `SCM\COMMON\BigFilter#MyDivision` (GetDivision:467) | 변경 시 Building, Line, Operation 재조회 | 미확인 |
| cboGroup | 단일 선택 | 미확인 | 변경 시 SetChangeControl | 미확인 |
| clbPlant | 다중 선택 | 미확인 | 변경 시 `FP\COMMON\BigFilter_FP#list_release_building` | 미확인 |
| clbBuilding | 다중 선택 | list_release_building | 변경 시 `FP\COMMON\BigFilter#LineByShop` | 미확인 |
| clbLine | 다중 선택 | LineByShop | 변경 시 `FP\COMMON\BigFilter_FP#OperationByShop` | 미확인 |
| clbOperation | 다중 선택 | OperationByShop | 없음 | 미확인 |
| clbBucket | 선택 | 미확인 | 변경 시 SCP0049_GET_DAY_RANGE 로 기간 TO_VALUE, FROM_VALUE 설정 | Form_Load GetDayRange 결과 |
| drpPeriodMonth | 월 범위 | | | GetDayRange 결과 |
| cboVersionId | 단일 선택 | 미확인 | 변경 시 txtTotal, txtAuto, txtSmall, txtElec, txtPIC 비움 | 미확인 |
| txtModelId, txtMaterialId, txtNickName | 여러 줄 입력 | | KeyDown 시 조회 실행 | 빈값 |
| checkEmpty | 체크 | | | 미확인 |
| checkRESULT | 체크 | | 변경 시 RESULT 컬럼 표시 전환 | true |
| checkYield, checkTactTime, checkLineAssign | 체크 | | | true |
| checkLoss | 체크 | | | false |

SCP 판은 조직 연쇄를 CommonDataList code=OperationByLine 4곳(2317, 2336, 2352, 2397)으로 처리함.

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 핸들러 | 호출 SP | API 후보 |
|---|---|---|---|
| 화면 열기 | Form_Load | SCP0049_GET_DAY_RANGE, SCP0049_GET_SHEET_CALENDAR, SCP0049_GET_SHEET_USER_TITLE, 권한 SP 2개, MyDivision | 초기 데이터 조회 API 1건, 공통 콤보 API |
| 조회 | FindButton, TxtModelId_KeyDown, TxtMaterialId_KeyDown, TxtNickName_KeyDown | SCP0049_GET_CAPA, PR_UI_SCP0049_FIND (GetTactTime, GetLossNoRun), SCP0049_GET_SHEET_CALENDAR, SCP0049_GET_SHEET_USER_TITLE | 메인 조회 API, 컬럼 정의 조회 API |
| 저장 | SaveButton | SCP0049_SAVE_CAPA, PR_SCM_SYS_LOG_BATCH | 저장 API (p_* 17개 행 목록) |
| Mail Request | BtnRequest_Click | SCP0049_SAVE_MAIL_SEND_REQUEST | 메일 요청 저장 API |
| Column | BtnColumn_Click (btnColumn, btnColumn2) | SCP0049_GET_SHEET_CALENDAR, SCP0049_GET_SHEET_USER_TITLE | 컬럼 정의 조회 API 재사용 |
| Excel Form | btnExcelFormDownload_Click | SCP0049_GET_CAPA 2분기, PR_UI_SCP0049_FIND (GetExcelDown) | 엑셀 양식 조회 API, 선택 팝업 2옵션(rbOpt1, rbOpt2) |
| Upload | btnExcelUpload_Click | PR_UI_FP03033_MODEL_MEASURECONVERSION, SCP0049_GET_CAPA 재조회 | 업로드 API. save_excel_month, validate_excel_upload 연결 확인 필요 |
| New Model 팝업 조회 | 팝업 FindData | SCP0049_GET_NEW_MODEL, SCP0049_GET_SHEET_CALENDAR_POPUP | 팝업 조회 API |
| New Model 팝업 저장 | btnButtonList_UsrButtonList_Click_Detected > SaveData | SCP0049_SAVE_NEW_MODEL | 팝업 저장 API |
| New Model 팝업 Mail Request | BtnRequest_Click | SCP0049_SAVE_MAIL_SEND_REQUEST | 메일 요청 저장 API 재사용 |
| New Version 확정 | BtnConfirm_Click | SCP0049_SAVE_NEW_VERSION | 버전 생성 API. chkBP, chkRP 값 전달 |
| Version Info 조회 | 팝업 FindData, TxtVersionName_KeyDown | SCP0049_GET_NEW_VERSION_INFO | 버전 정보 조회 API |
| 엑셀 업로드 팝업 | btnOpen_Click, btnOK_Click | 프레임워크 OnOpen_Click, OnSave_Click | 공용 엑셀 업로드 컴포넌트 후보. 연결 확인 필요 |
| 그리드 붙여넣기, 셀 클릭 | SpdMain_ClipboardPasted, SpdMain_CellClick, shtMain_Changed | 없음 | FE 처리. 계산 로직 Set_Calculator(LOSS_RATE, TACT_TIME), Set_CalculatorBestWorst 이관 필요 |
| 헤더 더블클릭 | spdMain_CellDoubleClick | 없음 | FE 처리. D_ 컬럼 표시 전환 |

## 3. division별 Grid 변형

| 시트 | division 14종 차이 | 비고 |
|---|---|---|
| `CAPA` | 없음 | 컬럼 56개 + 날짜 컬럼 |
| `CAPA EXCEL` | 없음 | 컬럼 16개 + 날짜 컬럼 |
| `ItemPopup` | 없음 | LANE_QTY 표시 조건 확인 필요 |
| `0` | 없음 | |

표시 차이는 division 대신 checkRESULT 체크값, 컬럼 태그 D_, M_, Y_, 오늘 일자 기준 월 라벨로 생김.

## 4. 권한(C/R/U/D) 관련 사실

| 구분 | 사실 | 근거 |
|---|---|---|
| R | 조회 버튼 FindButton 연결 있음 | flow button:FindButton |
| U | 저장 버튼 SaveButton 연결 있음 | flow button:SaveButton |
| C | New Model 팝업 저장(SCP0049_SAVE_NEW_MODEL), New Version 생성(SCP0049_SAVE_NEW_VERSION) | NM:1278, NC:145 |
| D | 삭제 버튼 연결 없음. 저장 SP 안 DELETE 문 있음 | flow, 1-1 |
| 권한 요청 | LoadAuthority 가 PR_UI_FP01886_AUTHORITY_REQUEST 호출, MENU_AUTHORITY_ID, APPROVAL_FLAG 읽음 | FP:621, 648 ~ 653 |
| 승인 목록 | PlannerTypeLogic 이 UP_FX_GetReqAuthMyListAdded 결과의 group_id, approval_result, division_id 읽음 | FP:524 ~ 542 |
| 사용자 그룹 | UserInfoContext.Current.NowGroupID 를 InitControls, GetDivision, GoEdit, FindData_Main, FindData_Excel_DownLoad 에서 읽음 | meta_reads.csv |
| 편집 | EditButton, GoEdit 메서드 있음. 진입 버튼 미확인 | meta_reads.csv |
| SCP 판 | 권한 SP 호출 없음 | 1-2 차이표 (analysis.md) |

## 5. 미확정 사항

| # | 항목 |
|---:|---|
| 1 | TO-BE 기준 판(FP 판, SCP 판) 선택 |
| 2 | PR_UI_FP01886_AUTHORITY_REQUEST, PR_UI_SCP0049_FIND, PR_UI_FP03033_MODEL_MEASURECONVERSION 원문 확보 |
| 3 | 엑셀 업로드 경로에서 save_excel_month, validate_excel_upload 호출 여부 |
| 4 | LayoutControlItem 라벨, SplitContainer 분할 값 |
| 5 | ItemPopup 컬럼 10개 정의 위치와 NewVersionInfoPopup 시트 공유 여부 |
| 6 | txtTotal, txtAuto, txtSmall, txtElec, txtPIC 값 뜻 (GET_CAPA Tables[1], Tables[2]) |
| 7 | OperationByLine 분기 SP(UP_FX_GetCommonDataList, UP_FX_GetCommonDataList_SCP_ALL) 선택 조건 |
| 8 | CAPA 시트 AddSheet 인자 "2 ¦ 1 ¦ 30" 뜻 |
| 9 | checkEmpty, checkYield, checkTactTime, checkLineAssign, checkLoss 값이 조회 파라미터로 가는지 여부 |

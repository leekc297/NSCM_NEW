=== FILE: business_analysis.md ===
# SCP0049 업무분석서

## 1. 업무 목적, 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0049 |
| 도메인 | SCP |
| 업무 목적 | 라인, 공정, 자재별 CAPA 기준값(Line Assign, Tact Time, Yield, Loss, Work Calendar)을 조회, 편집, 저장함. 버전 생성, 신규 모델 등록, 담당자 메일 요청을 함께 처리함 |
| 현행 구현 | FP 판 `GSCM.FP.Forms.UIL\CAPA\SCP0049_CAPA.UIL`(SCP0049_CAPA.cs 5605줄), SCP 판 `GSCM.SCP.Forms.UIL\Master\SCP0049_CAPA`(SCP0049_CAPA.cs 2779줄) 2벌 |
| 팝업 | CapaExcelUploadForm(엑셀 업로드), SCP0049_CAPANewModelPopup(New Model), SCP0049_CAPANewVersionConfirmPopup(New Version), SCP0049_CAPANewVersionInfoPopup(Version Info), SCP0049_ExcelSelect_Popup(Excel Down 선택) |
| 분석 범위 | current 18파일. legacy 28파일(FPXXXXX_INSTAUTH.UIL, SCP0201_CAPA.UIL, SCX0049_CAPA.UIL, GSCM.SCP.Master.UIL\POPUP) 제외함 |
| 주석 처리 호출 | commented_calls 0건 |
| 엔드포인트 | 29종 |
| SP | 16개(직접 호출 SP 기준) |
| TO-BE 기준 판 | FP 판, SCP 판 중 선택 확인 필요 |

## 2. 사용자 시나리오

| # | 행위 | 처리 | 결과 |
|---:|---|---|---|
| S1 | 메뉴에서 화면을 엶 | Form_Load 가 Division, 조직 콤보, 권한, 기간, 그리드 컬럼을 구성함. FP 판은 `SCM\COMMON\BigFilter#MyDivision`, `FP_Master.PR_UI_FP01886_AUTHORITY_REQUEST`, `SystemManager.UP_FX_GetReqAuthMyListAdded`, `SCP.SCP0049_GET_DAY_RANGE`, `SCP.SCP0049_GET_SHEET_CALENDAR`, `SCP.SCP0049_GET_SHEET_USER_TITLE` 호출함 | 조회조건 초기값 설정, `CAPA` 시트 컬럼 생성 |
| S2 | Division, Group, Plant, Building, Line 을 고름 | FP 판은 SetChangeControl 이 `FP\COMMON\BigFilter_FP#list_release_building`, `FP\COMMON\BigFilter#LineByShop`, `FP\COMMON\BigFilter_FP#OperationByShop` 호출함. SCP 판은 `biz:CommonData.CommonDataList` code=OperationByLine 호출함 | 하위 콤보 목록 갱신 |
| S3 | Bucket 을 고름 | ClbBucket_SelectedIndexChanged 가 `SCP.SCP0049_GET_DAY_RANGE` 호출, 결과 1행 TO_VALUE, FROM_VALUE 읽음 | 기간 컨트롤 값 변경 |
| S4 | 조회 버튼 또는 txtModelId, txtMaterialId, txtNickName 에서 KeyDown | FindData_Main 이 `SCP.SCP0049_GET_CAPA` 호출. FP 판은 `FP_Master.PR_UI_SCP0049_FIND`(GetTactTime:2768, GetLossNoRun:2825), `SystemManager.UP_FX_GetReqAuthMyListAdded` 추가 호출함 | `CAPA` 시트 데이터 표시, txtTotal, txtAuto, txtSmall, txtElec, txtPIC 값 표시 |
| S5 | 그리드 셀 편집, 붙여넣기 | SpdMain_ClipboardPasted, SpdMain_CellClick, shtMain_Changed 가 처리함. Set_Calculator 가 LOSS_RATE, TACT_TIME 읽음 | 변경 행 표시, 계산값 반영 |
| S6 | 저장 버튼 | FP 판 SaveData_Main:2445 가 `biz:AppService.GeneralRunProcedureCustomTable` procedure=SaveCapa, `SCM\CAPA\Capa#SaveCapa` 호출. SCP 판 SaveData_Main:1210 이 `dbo.SCP0049_SAVE_CAPA` 직접 호출. 이어서 `SCP.PR_SCM_SYS_LOG_BATCH` 호출 | SP SCP0049_SAVE_CAPA 가 CAPA 마스터 저장. 결과 result_code, result_cnt, err_message 읽음 |
| S7 | Mail Request 버튼(btnRequest) | RequestData 가 `SCP.SCP0049_SAVE_MAIL_SEND_REQUEST` 호출, 결과 result_code 읽음 | SCM_CAPA_MAIL_SEND_H_SN 기록 |
| S8 | Column 버튼(btnColumn, btnColumn2) | BtnColumn_Click 이 InitSpread 재호출. `SCP.SCP0049_GET_SHEET_CALENDAR`, `SCP.SCP0049_GET_SHEET_USER_TITLE` 호출 | 컬럼 구성 재생성 |
| S9 | Excel Form 버튼(formDown) | FindData_Excel_DownLoad 가 SCP0049_ExcelSelect_Popup 선택값(0, 그 외) 2분기로 `SCP.SCP0049_GET_CAPA` 호출. FP 판은 GetExcelDown:2882 에서 `FP_Master.PR_UI_SCP0049_FIND` 호출 | `CAPA EXCEL` 시트 데이터 구성 |
| S10 | Upload 버튼(btnExcelUpload) | FP 판 EXECUTE_GENERATE:5208 이 `FP_Master.PR_UI_FP03033_MODEL_MEASURECONVERSION` 호출. FindData_Main 재조회 | 호출 조건, CapaExcelUploadForm 표시 여부 확인 필요 |
| S11 | New Model 버튼(buttonNewModel) | NewModelPopup 표시. 팝업 조회 `SCP.SCP0049_GET_NEW_MODEL`, `SCP.SCP0049_GET_SHEET_CALENDAR_POPUP`, 저장 `SCP.SCP0049_SAVE_NEW_MODEL`, 메일 요청 `SCP.SCP0049_SAVE_MAIL_SEND_REQUEST` | 팝업 종료 뒤 메인 FindData_Main 재조회 |
| S12 | New Version 버튼(buttonNewVersion) | NewVersionConfirmPopup 표시. Form_Load 가 `biz:CommonData.CommonDataList` code=SysLookup 호출. btnConfirm 이 `SCP.SCP0049_SAVE_NEW_VERSION` 호출 | 버전 이력 테이블(*_VER_H_SN) 생성 |
| S13 | Version Info 버튼(buttonVersionInfo) | NewVersionInfoPopup 조회, txtVersionName KeyDown 이 `SCP.SCP0049_GET_NEW_VERSION_INFO` 호출 | 버전 목록 표시 |
| S14 | 엑셀 업로드 팝업 OK | btnOK_Click 이 프레임워크 OnSave_Click(ExcelUploadForm2) 호출. SaveUploadExcel:64(`biz:FPCommonDataBLL.GeneralUpdateBatch`, `FP\Capa\CAPA#save_excel_month`), ValidateUpload:82(`biz:FPCommonDataBLL.GeneralExecuteNonQuery`, `FP\Capa\CAPA#validate_excel_upload`) 진입점 미연결 | 호출 경로 확인 필요 |

## 3. 업무 흐름도

```
[화면 열기] Form_Load
  → GetDivision(MyDivision) → LoadAuthority(LocationGroupByCapa, PR_UI_FP01886_AUTHORITY_REQUEST, UP_FX_GetReqAuthMyListAdded)
  → SetChangedControl(OperationByLine) → GetDayRange(SCP0049_GET_DAY_RANGE)
  → CreateSpread > InitSpread(SCP0049_GET_SHEET_CALENDAR, SCP0049_GET_SHEET_USER_TITLE)
[조회조건 변경] Division → Group → Plant → Building → Line → Operation 연쇄 갱신
[Bucket 변경] SCP0049_GET_DAY_RANGE → 기간 TO_VALUE, FROM_VALUE 설정
[조회] FindData_Main → SCP0049_GET_CAPA → (FP 판) PR_UI_SCP0049_FIND 2회 → InitSpread → CAPA 시트 표시
[편집] 셀 편집, 붙여넣기 → Set_Calculator, Set_CalculatorBestWorst
[저장] SaveData_Main → SCP0049_SAVE_CAPA → PR_SCM_SYS_LOG_BATCH
[메일 요청] RequestData → SCP0049_SAVE_MAIL_SEND_REQUEST
[New Model] 팝업 조회 SCP0049_GET_NEW_MODEL → 저장 SCP0049_SAVE_NEW_MODEL → 메인 재조회
[New Version] 확인 팝업 → SCP0049_SAVE_NEW_VERSION
[Version Info] SCP0049_GET_NEW_VERSION_INFO
[Excel Form] 선택 팝업 → SCP0049_GET_CAPA → CAPA EXCEL 시트 → 엑셀 파일
[Upload] PR_UI_FP03033_MODEL_MEASURECONVERSION → 메인 재조회
```

## 4. 업무 규칙

| # | 규칙 | 근거 |
|---:|---|---|
| R1 | 조회 시 UserInfoContext.Current.NowGroupID 를 읽음 | FindData_Main, FindData_Excel_DownLoad, InitControls, GetDivision, GoEdit meta_reads |
| R2 | Division 목록은 사용자 USER_ID, NowGroupId 기준으로 SCM_MST_DIVISION, TB_FX_USERGROUPAUTHEXTENTION 에서 읽음 | GetDivision:467, `SCM\COMMON\BigFilter#MyDivision` |
| R3 | 조직 연쇄 필터 키는 SHOP_GROUP_ID, PLANT_ID, FACTORY_ID, LINE_ID, OPERATION_ID 임 | SetChangeControl Filter |
| R4 | 권한 요청 결과 MENU_AUTHORITY_ID, APPROVAL_FLAG 를 읽음 | LoadAuthority:621, 648 ~ 653 |
| R5 | 승인 목록 결과 group_id, approval_result, division_id 를 읽음 | PlannerTypeLogic:524 ~ 542 |
| R6 | Bucket 변경 시 `SCP.SCP0049_GET_DAY_RANGE` 결과 1행 TO_VALUE, FROM_VALUE 로 기간 설정함. FP 판은 일 단위 GetDayRange_Day:2734 따로 있음 | ClbBucket_SelectedIndexChanged |
| R7 | 날짜 컬럼은 SCP0049_GET_SHEET_CALENDAR 결과 행마다 생성함. 폭 70, 소수 2자리. 태그 D_, M_, Y_ | InitSpreadDateColumn:2665 |
| R8 | DAY_CODE SAT 파랑, SUN 빨강 글자색 | InitSpreadDateColumn:2671 |
| R9 | BEF_M6 ~ BEF_M1, BEF_M6_RESULT ~ BEF_M1_RESULT 헤더는 오늘 기준 -6 ~ -1개월 "yyyy-MM" 임 | SetSpreadColumnTitle:4408 ~ 4420 |
| R10 | checkRESULT 체크 시 *_RESULT 컬럼 표시, 해제 시 BEF_M*, BEF_BEST, BEF_WORST 표시 | SetSpreadColumnRESULT:4388 ~ 4395 |
| R11 | 태그 M_, Y_ 표시, D_ 숨김. M_ 헤더 더블클릭 시 D_ 표시 전환 | SetSpreadColumn:4437, 4441, spdMain_CellDoubleClick:4969 |
| R12 | 저장 행 파라미터 17개: p_division_id, p_company_id, p_site_id, p_plant_id, p_factory_id, p_line_id, p_operation_id, p_electrode_type, p_item_id, p_loss_code, p_data_table, p_data_type, p_day_name, p_day_qty, p_lane_qty, p_confirm_flag, p_update_id | SaveData_Main dRow |
| R13 | 저장 결과 result_code, result_cnt, err_message 를 읽음. result_code 값별 분기 확인 필요 | SaveData_Main result.Rows[0] |
| R14 | 메일 요청 결과 result_code 를 읽음 | RequestData |
| R15 | 계산 로직은 LOSS_RATE, TACT_TIME 을 읽음. Best, Worst 계산은 Set_CalculatorBestWorst 가 처리함. 계산식 확인 필요 | Set_Calculator, Set_CalculatorBestWorst |
| R16 | 엑셀 업로드 검증은 PROGRAM_ID, SHEET_NAME, USER_ID 로 SY_SCM_ADM_EXCEL_COLUMNS 를 읽음 | ValidateUpload, `FP\Capa\CAPA#validate_excel_upload` |
| R17 | 엑셀 업로드 저장은 PROGRAM_ID, SHEET_NAME, CREATION_DATE 를 씀 | SaveUploadExcel |
| R18 | cboVersionId 변경 시 txtTotal, txtAuto, txtSmall, txtElec, txtPIC 를 비움 | CboVersionId_SelectedIndexChanged |
| R19 | SP 내부 분기 조건(IF, CASE)은 Fact Pack 에 없음 | 확인 필요 |
| R20 | 필수 입력 항목은 Fact Pack 에 없음. `CAPA EXCEL` 라벨에 * 표시 컬럼 8개(LINE_ID, OPERATION_ID, ELECTRODE_TYPE, ITEM_ID, CATEGORY_ID, KEY_ID, LANE_QTY)가 있음 | grid_effective |

## 5. 데이터 흐름

| 엔드포인트 | 상태 | SP / SQL | 읽기 | 쓰기 |
|---|---|---|---|---|
| `biz:FPCommonDataBLL.GeneralUpdateBatch` [batchId=save_excel_month] | BIZ_MATCH | 없음 | 없음 | 없음 |
| `FP\Capa\CAPA#save_excel_month` | MATCH | update-batch, SQL 원문 경로 없음 | 미확인 | 미확인 |
| `biz:FPCommonDataBLL.GeneralExecuteNonQuery` [batchId=validate_excel_upload] | BIZ_MATCH | 없음 | 없음 | 없음 |
| `FP\Capa\CAPA#validate_excel_upload` | MATCH | FP_Capa_CAPA_validate_excel_upload.sql | SY_SCM_ADM_EXCEL_COLUMNS | EXEC 대상 이름 빈칸, 확인 필요 |
| `biz:AppService.GeneralExecuteQuery` [batchId=MyDivision, LineByShop] | BIZ_MATCH | 없음 | 없음 | 없음 |
| `SCM\COMMON\BigFilter#MyDivision` | MATCH | SCM_Common_BigFilter_MyDivision.sql | SCM_MST_DIVISION, TB_FX_USERGROUPAUTHEXTENTION | 없음 |
| `biz:CommonData.CommonDataList` [code=LocationGroupByCapa, MyDivision, OperationByLine, SysLookup] | BIZ_MATCH | UP_FX_GetCommonDataList, UP_FX_GetCommonDataList_SCP_ALL 코드 분기 | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_OPERATION_SN, SCM_MST_DIVISION, TB_FX_USERGROUPAUTHEXTENTION, SCM_LINE_HIERARCHY_V_SN, SCM_LINE_HIERARCHY_CPS_V_SN, SCM_SYS_LOOKUP_VALUE_SN | 없음 |
| `FP_Master.PR_UI_FP01886_AUTHORITY_REQUEST` | MATCH | PR_UI_FP01886_AUTHORITY_REQUEST | DB 에 SP 없음, 확인 필요 | 확인 필요 |
| `SystemManager.UP_FX_GetReqAuthMyListAdded` | MATCH | UP_FX_GetReqAuthMyListAdded | SCM_MST_AUTH_REQUEST, TB_FX_GROUPINFO, SCM_MST_DIVISION, TB_FX_USER, SCM_MST_PLANT_SN, SCM_MST_VENDOR, TB_FX_USERGROUPAUTHEXTENTION | 없음 |
| `SCP.SCP0049_GET_CAPA` | MATCH | SCP0049_GET_CAPA | SCM_SYS_CALENDAR_M, SCM_MASTER_VERSION_INFO_H_SN, SCM_SYS_LOOKUP_VALUE_SN, SCM_LINE_HIERARCHY_V_SN, SCM_MST_ITEM_LINE_ASSIGN_SN, XIF_ERP_ITEM_LINE_ASSIGN_S_SN, SCM_ITEM_M_SN, SCM_MST_ITEM_CLASS_M, SCM_WORK_CALENDAR_M_SN, SCM_LOSS_M_SN, HIST_SCM_WORK_CALENDAR_M_SN, HIST_SCM_LOSS_M_SN, HIST_SCM_ITEM_LINE_ASSIGN_M_SN, SCM_MST_TACT_TIME_SN, HIST_SCM_TACT_TIME_M_SN, SCM_MST_YIELD_SN, HIST_SCM_YIELD_M_SN, SCM_MST_ITEM_LINE_ASSIGN_EXCEPT_SN, SCM_MST_TACT_TIME_EXCEPT_SN, SCM_MST_YIELD_EXCEPT_SN | 임시 테이블 #TMP_SCP0049_* 만 씀 |
| `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveCapa] | BIZ_MATCH | 없음 | 없음 | 없음 |
| `SCM\CAPA\Capa#SaveCapa` | MATCH | SCP0049_SAVE_CAPA | SCM_MST_LINE_SN, SCM_MASTER_MANAGER_M_SN, SCM_WORK_CALENDAR_M_SN, SCM_SYS_CALENDAR_M, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_MST_ITEM_LINE_ASSIGN_EXCEPT_SN, SCM_ITEM_LANE_M_SN, SCM_LINE_M_SN, SCM_MST_ITEM_CONV_CALC_SN, SCM_LOSS_M_SN, SCM_SYS_LOOKUP_VALUE_SN, SCM_MST_TACT_TIME_SN, SCM_MST_TACT_TIME_EXCEPT_SN, SCM_MST_YIELD_SN, SCM_MST_YIELD_EXCEPT_SN | UPDATE SCM_MASTER_MANAGER_M_SN, MERGE/DELETE SCM_WORK_CALENDAR_M_SN, MERGE SCM_LOSS_M_SN, UPDATE/MERGE SCM_MST_ITEM_LINE_ASSIGN_SN, UPDATE/MERGE SCM_MST_ITEM_LINE_ASSIGN_EXCEPT_SN, DELETE/MERGE SCM_ITEM_LANE_M_SN, MERGE SCM_MST_ITEM_CONV_CALC_USE_SN, MERGE SCM_MST_TACT_TIME_SN, MERGE SCM_MST_TACT_TIME_EXCEPT_SN, MERGE SCM_MST_YIELD_SN, MERGE/DELETE SCM_MST_YIELD_EXCEPT_SN, INSERT SCM_SYS_LOG_BATCH, INSERT HIS_ITEM_LINE_ASSIGN_M_SN, HIS_ITEM_LINE_ASSIGN_EXCEPT_M_SN, HIS_TACT_TIME_M_SN, HIS_TACT_TIME_EXCEPT_M_SN, HIS_YIELD_M_SN, HIS_YIELD_EXCEPT_M_SN. EXEC PR_SCM_SYS_LOG_BATCH, PR_SCP_CAPA_HIST_DATASET, PR_SCP_CAPA_LINE_ASSIGN_DELETE_DATASET |
| `dbo.SCP0049_SAVE_CAPA` | NOT_IN_FOXQUERY | SCP0049_SAVE_CAPA(DB 객체 P 존재, SCP 판 DataSql.ExcuteProcedure 직접 호출) | `SCM\CAPA\Capa#SaveCapa` 와 같음 | `SCM\CAPA\Capa#SaveCapa` 와 같음 |
| `SCP.PR_SCM_SYS_LOG_BATCH` | MATCH | PR_SCM_SYS_LOG_BATCH | 없음 | INSERT SCM_SYS_LOG_BATCH |
| `SCP.SCP0049_SAVE_MAIL_SEND_REQUEST` | MATCH | SCP0049_SAVE_MAIL_SEND_REQUEST | SCM_MASTER_MANAGER_M_SN, SCM_CAPA_MAIL_SEND_H_SN | INSERT/UPDATE SCM_CAPA_MAIL_SEND_H_SN, INSERT SCM_SYS_LOG_BATCH(EXEC PR_SCM_SYS_LOG_BATCH) |
| `SCP.SCP0049_GET_SHEET_CALENDAR` | MATCH | SCP0049_GET_SHEET_CALENDAR | SCM_SYS_CALENDAR_M | 없음 |
| `SCP.SCP0049_GET_SHEET_USER_TITLE` | MATCH | SCP0049_GET_SHEET_USER_TITLE | SCM_MST_TITLESET_USER, SCM_MST_SHEET_COLUMNS | 없음 |
| `SCP.SCP0049_GET_DAY_RANGE` | MATCH | SCP0049_GET_DAY_RANGE | TB_FX_USER, SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL. 함수 FN_MULTY_TIME, FN_WEEKOFDAY_DATE | 없음 |
| `FP_Master.PR_UI_SCP0049_FIND` | MATCH | PR_UI_SCP0049_FIND | DB 에 SP 없음, 확인 필요 | 확인 필요 |
| `biz:FPCommonDataBLL.GeneralExecuteQuery` [batchId=list_release_building, OperationByShop] | BIZ_MATCH | 없음 | 없음 | 없음 |
| `FP\COMMON\BigFilter_FP#list_release_building` | MATCH | FP_Common_BigFilter_FP_list_release_building.sql | FP_RELEASE_PLAN_INFO_H | 없음 |
| `FP\COMMON\BigFilter#LineByShop` | MATCH | FP_Common_BigFilter_LineByShop.sql | SCM_LINE_HIERARCHY_V_SN, SCM_SYS_LOOKUP_VALUE_SN | 없음 |
| `FP\COMMON\BigFilter_FP#OperationByShop` | MATCH | FP_Common_BigFilter_FP_OperationByShop.sql | SCM_LINE_HIERARCHY_V, SCM_OPERATION_M | 없음 |
| `FP_Master.PR_UI_FP03033_MODEL_MEASURECONVERSION` | MATCH | PR_UI_FP03033_MODEL_MEASURECONVERSION | DB 에 SP 없음, 확인 필요 | 확인 필요 |
| `SCP.SCP0049_GET_NEW_MODEL` | MATCH | SCP0049_GET_NEW_MODEL(동적 SQL 있음) | SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_MASTER_MANAGER_M_SN, SCM_ITEM_LANE_M_SN, SCM_LINE_M_SN, SCM_SYS_CALENDAR_M | 임시 테이블 #TMP_SCP0049_NEW_MODEL* 만 씀 |
| `SCP.SCP0049_SAVE_NEW_MODEL` | MATCH | SCP0049_SAVE_NEW_MODEL | SCM_MST_LINE_SN, SCM_LINE_HIERARCHY_V_SN, SCM_ITEM_M_SN, SCM_MST_BOM_ENG_SN, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_ITEM_LANE_M_SN, SCM_LINE_M_SN, SCM_SYS_CALENDAR_M, SCM_MST_ITEM_LINE_ASSIGN_EXCEPT_SN, SCM_MST_TACT_TIME_SN, SCM_MST_TACT_TIME_EXCEPT_SN, SCM_MST_YIELD_SN, SCM_MST_YIELD_EXCEPT_SN | MERGE SCM_MST_ITEM_LINE_ASSIGN_SN, DELETE/MERGE SCM_ITEM_LANE_M_SN, MERGE SCM_MST_ITEM_LINE_ASSIGN_EXCEPT_SN, INSERT SCM_SYS_LOG_BATCH, INSERT HIS_ITEM_LINE_ASSIGN_M_SN, HIS_ITEM_LINE_ASSIGN_EXCEPT_M_SN, HIS_TACT_TIME_M_SN, HIS_TACT_TIME_EXCEPT_M_SN, HIS_YIELD_M_SN, HIS_YIELD_EXCEPT_M_SN. EXEC PR_SCP_CAPA_HIST_DATASET, PR_SCP_CAPA_LINE_ASSIGN_DELETE_DATASET |
| `SCP.SCP0049_GET_SHEET_CALENDAR_POPUP` | MATCH | SCP0049_GET_SHEET_CALENDAR_POPUP | SCM_SYS_CALENDAR_M | 없음 |
| `SCP.SCP0049_SAVE_NEW_VERSION` | MATCH | SCP0049_SAVE_NEW_VERSION | SCM_LOSS_M_SN, SCM_SYS_LOOKUP_VALUE_SN, SCM_SYS_CALENDAR_M, SCM_MASTER_VERSION_INFO_H_SN, SCM_MASTER_MANAGER_M_SN, SCM_LINE_HIERARCHY_V_SN, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_ITEM_M_SN, SCM_WORK_CALENDAR_M_SN, SCM_LINE_M_SN, SCM_MST_ITEM_LINE_ASSIGN_EXCEPT_SN, SCM_MST_TACT_TIME_SN, SCM_MST_TACT_TIME_EXCEPT_SN, SCM_MST_YIELD_SN, SCM_MST_YIELD_EXCEPT_SN | INSERT SCM_MASTER_VERSION_INFO_H_SN, SCM_WORK_CAL_VER_H_SN, SCM_LOSS_VER_H_SN, SCM_ITEM_LINE_ASSIGN_VER_H_SN, SCM_LINE_ASSIGN_EXCT_VER_H_SN, SCM_TACT_TIME_VER_H_SN, SCM_TACT_TIME_EXCT_VER_H_SN, SCM_YIELD_VER_H_SN, SCM_YIELD_EXCT_VER_H_SN, SCM_MASTER_MANAGER_VER_H_SN, SCM_LOSS_REPORT_VER_H_SN, SCM_SYS_LOG_BATCH |
| `SCP.SCP0049_GET_NEW_VERSION_INFO` | MATCH | SCP0049_GET_NEW_VERSION_INFO | SCM_MASTER_VERSION_INFO_H_SN, SCM_MST_SSO_USER_INFO, SCM_MST_SSO_DEPT_INFO | 없음 |

SP 16개 호출 위치:

| SP | 호출 위치 |
|---|---|
| PR_UI_FP01886_AUTHORITY_REQUEST | FP LoadAuthority:621, NM LoadAuthority:364 |
| UP_FX_GetReqAuthMyListAdded | FP FindData_MyAddedAuthList:1701, NM FindData_MyAddedAuthList:411 |
| SCP0049_GET_CAPA | FP FindData_Main:1911, FindData_Excel_DownLoad:5348, 5435, SCP FindData_Main:844, FindData_Excel_DownLoad:2717 |
| SCP0049_SAVE_CAPA | FP SaveData_Main:2445(`SCM\CAPA\Capa#SaveCapa`), SCP SaveData_Main:1210(`dbo.SCP0049_SAVE_CAPA`) |
| PR_SCM_SYS_LOG_BATCH | FP SCM_SYS_LOG_BATCH:2507, SCP SCM_SYS_LOG_BATCH:1272 |
| SCP0049_SAVE_MAIL_SEND_REQUEST | FP RequestData:2571, SCP RequestData:1336, NM RequestData:1385 |
| SCP0049_GET_SHEET_CALENDAR | FP GetSpdTitle:2623, SCP GetSpdTitle:1388 |
| SCP0049_GET_SHEET_USER_TITLE | FP GetUserTitle:2642, SCP GetUserTitle:1407 |
| SCP0049_GET_DAY_RANGE | FP GetDayRange:2721, GetDayRange_Day:2734, SCP GetDayRange:1485 |
| PR_UI_SCP0049_FIND | FP GetTactTime:2768, GetLossNoRun:2825, GetExcelDown:2882 |
| PR_UI_FP03033_MODEL_MEASURECONVERSION | FP EXECUTE_GENERATE:5208 |
| SCP0049_GET_NEW_MODEL | NM FindData:945 |
| SCP0049_SAVE_NEW_MODEL | NM SaveData:1278 |
| SCP0049_GET_SHEET_CALENDAR_POPUP | NM GetSpdTitle:1609 |
| SCP0049_SAVE_NEW_VERSION | NC SaveData:145 |
| SCP0049_GET_NEW_VERSION_INFO | NI FindData:215 |

## 6. division, 권한별 변형

| 항목 | 내용 | 근거 |
|---|---|---|
| Grid division 차이 | division 14종(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 4개 시트 값 같음. division별 표시 차이 없음 | grid_effective.csv |
| Division 목록 | FP 판 GetDivision:467 이 NowGroupID 기준 `SCM\COMMON\BigFilter#MyDivision` 호출. SCP 판 호출 없음. NewModelPopup 은 `biz:CommonData.CommonDataList` code=MyDivision 호출 | flow.csv |
| 조직 연쇄 | FP 판 FoxQuery 3종(list_release_building, LineByShop, OperationByShop). SCP 판, NewModelPopup 은 code=OperationByLine. UP_FX_GetCommonDataList, UP_FX_GetCommonDataList_SCP_ALL 선택 조건 확인 필요 | 엔드포인트 목록 DB 보강 |
| 권한 요청 | FP 판, NewModelPopup 이 `biz:CommonData.CommonDataList` code=LocationGroupByCapa, `FP_Master.PR_UI_FP01886_AUTHORITY_REQUEST`, `SystemManager.UP_FX_GetReqAuthMyListAdded` 호출. SCP 판 호출 없음 | LoadAuthority |
| 승인 결과 사용 | PlannerTypeLogic 이 group_id, approval_result, division_id 읽음. 값에 따른 화면 제어 확인 필요 | meta_reads |
| ItemPopup LANE_QTY | 14종 "코드추가 →표시? →숨김?" 표기. NewModelPopup Form_Load:231 SetColumnVisible 조건 확인 필요 | grid_effective.csv |

## 7. 외부 인터페이스

| 대상 | 내용 | 근거 |
|---|---|---|
| ERP 수신 테이블 | SCP0049_GET_CAPA 가 XIF_ERP_ITEM_LINE_ASSIGN_S_SN 읽음 | 엔드포인트 목록 |
| ERP 전송 상태 | `CAPA` 시트 ERP_SEND_FLAG(ERP Send) 컬럼 있음. 전송 처리 SP 확인 필요 | grid_effective |
| SSO 사용자, 부서 | SCP0049_GET_NEW_VERSION_INFO 가 SCM_MST_SSO_USER_INFO, SCM_MST_SSO_DEPT_INFO 읽음 | 엔드포인트 목록 |
| 메일 | SCP0049_SAVE_MAIL_SEND_REQUEST 가 SCM_CAPA_MAIL_SEND_H_SN 기록. 실제 발송 주체 확인 필요 | 엔드포인트 목록 |

## 8. 미확정, 확인 필요

| # | 항목 |
|---:|---|
| 1 | TO-BE 기준 판(FP 판 5605줄, SCP 판 2779줄) 선택 |
| 2 | PR_UI_FP01886_AUTHORITY_REQUEST, PR_UI_SCP0049_FIND, PR_UI_FP03033_MODEL_MEASURECONVERSION 3개 DB 에 SP 없음. 원문 확보 필요 |
| 3 | SaveUploadExcel:64, ValidateUpload:82 진입점 미연결. OnSave_Click, SaveUploadTableSet 경유 여부 |
| 4 | btnExcelUpload_Click 이 CapaExcelUploadForm 을 여는지 여부 |
| 5 | EXECUTE_GENERATE:5208 호출 조건(btnExcelUpload_Click, BtnNewModel_Click 두 경로) |
| 6 | SP 내부 분기 조건, 필수값, 오류 메시지 원문 |
| 7 | txtTotal, txtAuto, txtSmall, txtElec, txtPIC 값 뜻(GET_CAPA Tables[1] 4값, Tables[2] 1값, FindData_Main:2015 ~ 2019) |
| 8 | checkEmpty, checkYield, checkTactTime, checkLineAssign, checkLoss 값이 조회 파라미터로 가는지 여부 |
| 9 | `FP\Capa\CAPA#validate_excel_upload` SQL 의 EXEC 대상 이름 빈칸 |
| 10 | flow event:cboDivision 행에 FP 판 SetChangedControl:691 묶임. clbDivision_changed 에서 691 호출 여부 |
| 11 | 4-2 SaveData 행이 PersonalSettingPopup.SaveData 로 매핑됨. 파서 이름 충돌 여부 |
| 12 | 메뉴 위치 |

=== FILE: screen_design.md ===
# SCP0049 화면설계서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0049 |
| 화면명 | CAPA(폴더명 SCP0049_CAPA 기준). 메뉴 표시명 확인 필요 |
| 메뉴 위치 | 확인 필요 |
| 현행 판 | FP 판, SCP 판 2벌. 컨트롤 표는 FP 판 기준, SCP 판 차이는 비고 열에 적음 |
| 시트 | `CAPA`(spdMain), `CAPA EXCEL`(spdExcel), `ItemPopup`(NewModelPopup spdMain), `0`(CapaExcelUploadForm sprdResult, sprdDetail) |
| 팝업 | CapaExcelUploadForm, SCP0049_CAPANewModelPopup, SCP0049_CAPANewVersionConfirmPopup, SCP0049_CAPANewVersionInfoPopup, SCP0049_ExcelSelect_Popup |
| 주석 처리 호출 | 0건 |

## 2. 화면 레이아웃

SplitContainer Orientation, SplitterDistance, Size 값은 props.csv 발췌에 없음. 분할 비율은 아래 Dock, Size 값으로만 적고 SplitContainer 분할은 확인 필요.

### 2-1. 메인 SCP0049_CAPA

```
SCP0049_CAPA (Form)
├─ usrConditionPanel1   Dock Top, HidePanel, 1798x108 (높이 108 고정)
│   └─ usrLayoutControl2  Dock Fill, 1798x108
│        조회조건: clbDivision, cboGroup, clbPlant, clbBuilding, clbLine, clbOperation,
│                 clbBucket, drpPeriodMonth, cboVersionId, txtModelId, txtMaterialId, txtNickName
│        체크:     checkEmpty, checkRESULT, checkYield, checkTactTime, checkLineAssign, checkLoss
│        요약값:   txtTotal, txtAuto, txtSmall, txtElec, txtPIC
│        버튼:     btnColumn, btnColumn2, btnRequest, formDown, btnExcelUpload,
│                 buttonVersionInfo, buttonNewModel, buttonNewVersion
│        (usrLayoutControl2 안 배치 순서, LayoutControlItem 라벨 확인 필요)
├─ usrLayoutControl1    parent, Dock 확인 필요
├─ spdMain / spdMain_Sheet1   시트 CAPA, 조건 패널 아래 나머지 영역. Dock 확인 필요
└─ spdExcel / spdExcel_Sheet1 시트 CAPA EXCEL, 엑셀 양식용. 표시 위치 확인 필요
```

### 2-2. CapaExcelUploadForm (전체 높이 391)

```
+-------------------------------------------------------------+
| pnlFindControl  Dock Top 807x42 (10.7%)                     |
|  lblExcelFile "Excel File :"  txtFileName  btnOpen  btnOK  btnCancel |
+-------------------------------------------------------------+
| sprdResult / sprdResult_Sheet1  Dock Top 807x38 (9.7%)      |
+-------------------------------------------------------------+
| sprdDetail / sprdDetail_Sheet1  Dock Fill 807x311 (79.5%)   |
+-------------------------------------------------------------+
```

### 2-3. 팝업

| 팝업 | 영역 | 컨트롤 | 비고 |
|---|---|---|---|
| SCP0049_CAPANewModelPopup | 조회조건 | cboDivision, clbGroup, clbPlant, clbBuilding, clbLine, clbOperation, txtModelId, txtMaterialId, txtNickName, usrMultiLineEditor1 | usrMultiLineEditor1 소속 확인 필요 |
| SCP0049_CAPANewModelPopup | 버튼 | btnButtonList, btnRequest | |
| SCP0049_CAPANewModelPopup | 그리드 | spdMain(시트 `ItemPopup`) | 분할 비율 확인 필요 |
| SCP0049_CAPANewVersionConfirmPopup | 입력, 버튼 | chkBP, chkRP, btnConfirm | chkSCP 소속 확인 필요 |
| SCP0049_CAPANewVersionInfoPopup | 조회조건, 버튼 | txtVersionName, btnButtonList | cboVersionDivision, drpPeriod 소속 확인 필요 |
| SCP0049_ExcelSelect_Popup | 선택 | rbOpt1, rbOpt2 | 창 제목 "Excel Down" |

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(props Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrConditionPanel1 | 조건 패널 | 미확인 | Dock Top, 높이 108 | 해당 없음 | 없음 | 조회조건 영역 |
| usrLayoutControl1 | LayoutControl | 미확인 | 확인 필요 | 해당 없음 | 없음 | 레이아웃 컨테이너 |
| usrLayoutControl2 | LayoutControl | 미확인 | Dock Fill | 해당 없음 | 없음 | 조회조건 그리드 레이아웃 |
| clbDivision | UsrCombo 158x20 | 미확인 | GetDivision 결과 | 확인 필요 | SelectedIndexChanged → clbDivision_changed | Wijmo ComboBox |
| cboGroup | UsrCombo 150x20 | 미확인 | 확인 필요 | 확인 필요 | SelectedIndexChanged → CboGroup_SelectedIndexChanged | Wijmo ComboBox |
| clbPlant | UsrCheckedList2 174x21 | 미확인 | 확인 필요 | 확인 필요 | SelectedIndexChanged → cblPlant_changed (SCP 판, NM: ClbPlant_SelectedIndexChanged) | Wijmo MultiSelect |
| clbBuilding | UsrCheckedList2 160x21 | 미확인 | 확인 필요 | 확인 필요 | SelectedIndexChanged → clbBuilding_changed (SCP 판, NM: ClbBuilding_SelectedIndexChanged) | Wijmo MultiSelect |
| clbLine | UsrCheckedList2 175x21 | 미확인 | 확인 필요 | 확인 필요 | SelectedIndexChanged → cboLine_changed (SCP 판, NM: ClbLine_SelectedIndexChanged) | Wijmo MultiSelect |
| clbOperation | UsrCheckedList2 147x21 | 미확인 | 확인 필요 | 확인 필요 | 없음 | Wijmo MultiSelect |
| clbBucket | UsrCheckedList2 50x21 | 미확인 | 확인 필요 | 확인 필요 | SelectedIndexChanged → ClbBucket_SelectedIndexChanged | Wijmo ComboBox |
| drpPeriodMonth | UsrMonthRangePicker 152x20 | 미확인 | GetDayRange 결과 | 확인 필요 | 없음 | 월 범위 InputDate 2개 |
| cboVersionId | UsrCombo 201x20 | 미확인 | 확인 필요 | 확인 필요 | SelectedIndexChanged → CboVersionId_SelectedIndexChanged, Click → CboVersionId_Click | Wijmo ComboBox |
| txtModelId | UsrMultiLineEditor 169x21 | 미확인 | 빈값 | 없음 | KeyDown → TxtModelId_KeyDown | 여러 줄 입력 |
| txtMaterialId | UsrMultiLineEditor 160x21 | 미확인 | 빈값 | 없음 | KeyDown → TxtMaterialId_KeyDown | 여러 줄 입력 |
| txtNickName | UsrMultiLineEditor 190x21 | 미확인 | 빈값 | 없음 | KeyDown → TxtNickName_KeyDown | 여러 줄 입력 |
| usrMultiLineEditor1 | UsrMultiLineEditor | 미확인 | 확인 필요 | 확인 필요 | 없음 | 여러 줄 입력 |
| txtTotal | UsrTextBox 56x21 | 미확인 | Enabled false | 해당 없음 | 없음 | 읽기 전용 InputNumber |
| txtAuto | UsrTextBox 56x21 | 미확인 | Enabled false | 해당 없음 | 없음 | 읽기 전용 InputNumber |
| txtSmall | UsrTextBox 56x21 | 미확인 | Enabled false | 해당 없음 | 없음 | 읽기 전용 InputNumber |
| txtElec | UsrTextBox 56x21 | 미확인 | Enabled false | 해당 없음 | 없음 | 읽기 전용 InputNumber |
| txtPIC | UsrTextBox 61x21 | 미확인 | Enabled false | 해당 없음 | 없음 | 읽기 전용 TextBox |
| checkEmpty | UsrCheckBox 218x20 | "Empty Value" | 확인 필요 | 없음 | 없음 | CheckBox |
| checkRESULT | UsrCheckBox 95x24 | "RESULT" | true | 없음 | CheckedChanged → CheckRESULT_CheckedChanged | CheckBox |
| checkYield | UsrCheckBox 90x24 | "Yield" | true | 없음 | 없음 | CheckBox |
| checkTactTime | UsrCheckBox 93x24 | "Tact Time" | true | 없음 | 없음 | CheckBox |
| checkLineAssign | UsrCheckBox 113x24 | "Line Assign" | true | 없음 | 없음 | CheckBox |
| checkLoss | UsrCheckBox 74x20 | "Loss" | false | 없음 | 없음 | CheckBox |
| btnColumn | UsrButton 34x22 | 미확인 | 활성 | 해당 없음 | Click → BtnColumn_Click | Button |
| btnColumn2 | UsrButton 126x22 | "Column" | 활성 | 해당 없음 | Click → BtnColumn_Click (FP 판만 있음) | Button |
| btnRequest | UsrButton 106x22 | "Mail Request" | 활성 | 해당 없음 | Click → BtnRequest_Click | Button |
| formDown | UsrButton 105x21 | "Excel Form" | 활성 | 해당 없음 | Click → btnExcelFormDownload_Click | Button |
| btnExcelUpload | UsrButton 105x21 | "Upload" | 활성 | 해당 없음 | Click → btnExcelUpload_Click | Button |
| buttonVersionInfo | UsrButton 105x21 | "Version Info" | 활성 | 해당 없음 | Click → BtnVersionInfo_Click | Button |
| buttonNewModel | UsrButton 105x21 | "New Model" | 활성 | 해당 없음 | Click → BtnNewModel_Click | Button |
| buttonNewVersion | UsrButton 105x21 | "New Version" | 활성 | 해당 없음 | Click → BtnNewVersion_Click | Button |
| spdMain | FpSpread | 없음 | 시트 `CAPA`(메인), `ItemPopup`(NM) | 해당 없음 | ClipboardPasted → SpdMain_ClipboardPasted, CellClick → SpdMain_CellClick, CellDoubleClick → spdMain_CellDoubleClick | Wijmo FlexGrid |
| spdMain_Sheet1 | FpSpread 시트 | 없음 | 확인 필요 | 해당 없음 | dsdm Changed → shtMain_Changed | FlexGrid itemsSource |
| spdExcel | FpSpread | 없음 | 시트 `CAPA EXCEL` | 해당 없음 | 없음 | Wijmo FlexGrid(엑셀 양식 전용, 화면 숨김 확인 필요) |
| spdExcel_Sheet1 | FpSpread 시트 | 없음 | 확인 필요 | 해당 없음 | 없음 | FlexGrid itemsSource |
| lblExcelFile | UsrLabel | "Excel File :" | 없음 | 해당 없음 | 없음 | Label |
| txtFileName | TextBox 440x21 | 없음 | 빈값 | 확인 필요 | 없음 | 파일 선택 입력 |
| btnOpen | Button 28x22 | 없음 | 활성 | 해당 없음 | Click → btnOpen_Click | 파일 열기 Button |
| btnOK | Button 50x22 | "OK" | Enabled false | 해당 없음 | Click → btnOK_Click | Button |
| btnCancel | Button 76x22 | "Cancel" | 활성 | 해당 없음 | Click → btnCancel_Click | Button |
| sprdResult | FpSpread | 없음 | 시트 `0`(Upload Result) | 해당 없음 | 없음 | Wijmo FlexGrid |
| sprdResult_Sheet1 | FpSpread 시트 | 없음 | 확인 필요 | 해당 없음 | 없음 | FlexGrid itemsSource |
| sprdDetail | FpSpread | 없음 | 시트 `0`(Error Detail) | 해당 없음 | 없음 | Wijmo FlexGrid |
| sprdDetail_Sheet1 | FpSpread 시트 | 없음 | 확인 필요 | 해당 없음 | 없음 | FlexGrid itemsSource |
| cboDivision | UsrCombo(NM, SCP 판 메인) | 미확인 | 확인 필요 | 확인 필요 | SelectedIndexChanged → ClbDivision_SelectedIndexChanged | Wijmo ComboBox |
| clbGroup | UsrCombo(NM) | 미확인 | 확인 필요 | 확인 필요 | SelectedIndexChanged → CboGroup_SelectedIndexChanged | Wijmo ComboBox |
| btnButtonList | UsrButtonList(NM, NI) | 미확인 | 확인 필요 | 해당 없음 | UsrButtonList_Click_Detected → btnButtonList_UsrButtonList_Click_Detected | 버튼 묶음(조회, 저장) |
| btnConfirm | 버튼(NC) | 미확인 | 확인 필요 | 해당 없음 | Click → BtnConfirm_Click | Button |
| chkBP | 체크(NC) | 미확인 | 확인 필요 | 확인 필요 | CheckedChanged → ChkBP_CheckedChanged | CheckBox |
| chkRP | 체크(NC) | 미확인 | 확인 필요 | 확인 필요 | CheckedChanged → ChkRP_CheckedChanged | CheckBox |
| chkSCP | 체크 | 미확인 | 확인 필요 | 확인 필요 | 없음 | CheckBox |
| txtVersionName | 텍스트(NI) | 미확인 | 빈값 | 없음 | KeyDown → TxtVersionName_KeyDown | TextBox |
| cboVersionDivision | 콤보 | 미확인 | 확인 필요 | 확인 필요 | 없음 | Wijmo ComboBox |
| drpPeriod | 기간 선택 | 미확인 | 확인 필요 | 확인 필요 | 없음 | InputDate 범위 |
| rbOpt1 | RadioButton | 미확인 | 확인 필요 | 해당 없음 | CheckedChanged → rbOpt1_Click | RadioGroup 항목 |
| rbOpt2 | RadioButton | 미확인 | 확인 필요 | 해당 없음 | CheckedChanged → rbOpt2_Click | RadioGroup 항목 |

폼 이벤트: 메인, NewModelPopup, NewVersionConfirmPopup, NewVersionInfoPopup Load → Form_Load. CapaExcelUploadForm Load → ExcelUpload_Load. SCP0049_ExcelSelect_Popup Load → MeasureSetForm_Load, SizeChanged → MeasureSetForm_SizeChanged.

## 4. 그리드 명세

division 14종(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 4개 시트 값 같음. 편집 가능 여부는 Fact Pack 에 없어 확인 필요.

### 4-1. `CAPA` (spdMain, 56컬럼 + 날짜 컬럼)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| REQUEST_CHK | Mail REQ | 체크, 폭 60 | HARDCODED(InitSpreadRequestColumn:2707, 2713) | 14종 같음 | 체크 가능 |
| CATEGORY_ID | Level 1 | 확인 필요 | META | 표시 | 확인 필요 |
| KEY_ID | Level 2 | 확인 필요 | META | 표시 | 확인 필요 |
| SITE_NAME | Site | 확인 필요 | META | 표시 | 확인 필요 |
| PLANT_ID | Plant | 확인 필요 | META | 표시 | 확인 필요 |
| FACTORY_ID | BLD ID | 확인 필요 | META | 표시 | 확인 필요 |
| FACTORY_NAME | BLD Name | 확인 필요 | META | 표시 | 확인 필요 |
| LINE_ID | Line ID | 확인 필요 | META | 표시 | 확인 필요 |
| LINE_NAME | Line Name | 확인 필요 | META | 표시 | 확인 필요 |
| OPERATION_GROUP_NAME | Group | 확인 필요 | META | 표시 | 확인 필요 |
| OPERATION_ID | Operation ID | 확인 필요 | META | 표시 | 확인 필요 |
| OPERATION_NAME | Operation Name | 확인 필요 | META | 표시 | 확인 필요 |
| WORK_CENTER_ID | Work Center | 확인 필요 | META | 표시 | 확인 필요 |
| ELECTRODE_TYPE | Line Type | 확인 필요 | META | 표시 | 확인 필요 |
| ITEM_ID | Material | 확인 필요 | META | 표시 | 확인 필요 |
| LANE_QTY | Lane | 확인 필요 | META | 표시 | 확인 필요 |
| UOM | UOM | 확인 필요 | META | 표시 | 확인 필요 |
| DEPARTMENT | PIC(Team) | 확인 필요 | META | 표시 | 확인 필요 |
| MANAGER | PIC(Person) | 확인 필요 | META | 표시 | 확인 필요 |
| CONFIRM_FLAG | Finish | 확인 필요 | META | 표시 | 확인 필요 |
| ERP_SEND_FLAG | ERP Send | 확인 필요 | META | 표시 | 확인 필요 |
| BEF_M6 ~ BEF_M1 | 오늘 -6 ~ -1개월 "yyyy-MM" | 숫자 | META, 라벨 코드 변경(4408 ~ 4420) | checkRESULT 해제 시 표시 | 확인 필요 |
| BEF_M6_RESULT ~ BEF_M1_RESULT | 오늘 -6 ~ -1개월 "yyyy-MM" | 숫자 | META, 라벨 코드 변경 | checkRESULT 체크 시 표시 | 확인 필요 |
| BEF_BEST | Best | 숫자 | META | checkRESULT 해제 시 표시 | 확인 필요 |
| BEF_WORST | Worst | 숫자 | META | checkRESULT 해제 시 표시 | 확인 필요 |
| BEF_BEST_RESULT | Best | 숫자 | META | checkRESULT 체크 시 표시 | 확인 필요 |
| BEF_WORST_RESULT | Worst | 숫자 | META | checkRESULT 체크 시 표시 | 확인 필요 |
| COMPANY_ID, DATA_TABLE, DIVISION_ID, EDITORBLE_YN, LOSS_CODE, PLANT_TYPE, PROD_VERSION_TYPE(Prod version type), ROW_RANKING, SITE_ID, USER_ID_1 ~ USER_ID_10 | 컬럼명 | 확인 필요 | META | 숨김 19개 | 해당 없음 |
| 날짜 컬럼(태그 D_, M_, Y_) | SCP0049_GET_SHEET_CALENDAR 결과 | 숫자, 폭 70, 소수 2자리 | DB루프(InitSpreadDateColumn:2665) | M_, Y_ 표시, D_ 숨김. M_ 헤더 더블클릭 시 D_ 표시 전환 | 확인 필요 |

서식: DAY_CODE SAT 파랑, SUN 빨강 글자색(2671). 헤더 2행, CONFIRM_FLAG 다음 컬럼 ~ 마지막 컬럼 ColumnHeaderSpanRow 병합(2694). 컬럼 순서 SCP0049_GET_SHEET_USER_TITLE(SCM_MST_TITLESET_USER).

### 4-2. `CAPA EXCEL` (spdExcel, 16컬럼 + 날짜 컬럼)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| REQUEST_CHK | Mail REQ | 확인 필요 | 코드 컬럼, division 값 빈칸 | 14종 같음 | 해당 없음 |
| DIVISION_ID | Div | 확인 필요 | META | 표시 | 해당 없음 |
| COMPANY_ID | Company | 확인 필요 | META | 표시 | 해당 없음 |
| SITE_ID | Site | 확인 필요 | META | 표시 | 해당 없음 |
| PLANT_ID | Plant | 확인 필요 | META | 표시 | 해당 없음 |
| FACTORY_ID | Factory | 확인 필요 | META | 표시 | 해당 없음 |
| LINE_ID | Line* | 확인 필요 | META | 표시 | 해당 없음 |
| OPERATION_GROUP_NAME | Group | 확인 필요 | META | 표시 | 해당 없음 |
| OPERATION_ID | Operation* | 확인 필요 | META | 표시 | 해당 없음 |
| ELECTRODE_TYPE | Line Type* | 확인 필요 | META | 표시 | 해당 없음 |
| ITEM_ID | Material * | 확인 필요 | META | 표시 | 해당 없음 |
| CATEGORY_ID | Level 1* | 확인 필요 | META | 표시 | 해당 없음 |
| KEY_ID | Level 2* | 확인 필요 | META | 표시 | 해당 없음 |
| LANE_QTY | Lane* | 확인 필요 | META | 표시 | 해당 없음 |
| UOM | UOM | 확인 필요 | META | 표시 | 해당 없음 |
| CONFIRM_FLAG | Finish | 확인 필요 | META | 표시 | 해당 없음 |
| 날짜 컬럼 | 컬럼명에서 "D_", "M_" 뺀 값(2677) | 숫자 | DB루프 | DAY_CODE 빈값 배경 LightGreen(2687) | 해당 없음 |

헤더 1행(SetSpreadInit:750, SetSpreadInit_day:5513).

### 4-3. `ItemPopup` (NewModelPopup spdMain, 34컬럼, HARDCODED)

| 컬럼 | 헤더 | 타입, 폭 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| chk | SAVE | 체크, 50 | HARDCODED 491 | 표시 | 체크 가능 |
| DIVISION_ID | Division | 텍스트, 50 | HARDCODED 493 | 표시 | 확인 필요 |
| COMPANY_ID | Company | 텍스트, 50 | HARDCODED 494 | 숨김 | 해당 없음 |
| SITE_ID | Site | 텍스트, 50 | HARDCODED 495 | 표시 | 확인 필요 |
| PLANT_ID | Plant | 텍스트, 50 | HARDCODED 496 | 표시 | 확인 필요 |
| FACTORY_ID | Building | 텍스트, 60 | HARDCODED 497 | 표시 | 확인 필요 |
| LINE_ID | Line | 텍스트, 80 | HARDCODED 498 | 표시 | 확인 필요 |
| LINE_NAME | Line Name | 텍스트, 80 | HARDCODED 499 | 표시 | 확인 필요 |
| OPERATION_ID | Operation | 텍스트, 50 | HARDCODED 500 | 표시 | 확인 필요 |
| ITEM_ID | Material | 텍스트, 90 | HARDCODED 501 | 표시 | 확인 필요 |
| NICK_NAME | Nick Name | 텍스트, 70, Left | HARDCODED 502 | 표시 | 확인 필요 |
| LANE_QTY | Lane | 텍스트, 50 | HARDCODED 503 | 14종 "코드추가 →표시? →숨김?", Form_Load:231 조건 확인 필요 | 확인 필요 |
| ELECTRODE_TYPE | Line Type | 텍스트, 80 | HARDCODED 504 | 표시 | 확인 필요 |
| USER_ID_1 ~ USER_ID_10 | USER_ID_1 ~ USER_ID_10 | 텍스트, 80 | HARDCODED 505 ~ 514 | 숨김 | 해당 없음 |
| PLANT_TYPE | PLANT_TYPE | 텍스트, 80 | HARDCODED 515 | 숨김 | 해당 없음 |
| BP_USE_FLAG, RP_USE_FLAG, SCP_USE_FLAG | BP, RP, SCP | 확인 필요 | 정의 줄 확인 필요 | 확인 필요 | 확인 필요 |
| REQUEST_CHK | REQ | 확인 필요 | 정의 줄 확인 필요 | 확인 필요 | 확인 필요 |
| CONFIRMED_BY | Confirmed By | 확인 필요 | 정의 줄 확인 필요 | 확인 필요 | 확인 필요 |
| VERSION_ID, VERSION_NAME, VERSION_DATE, VERSION_WEEK, VERSION_TIME | Version Id, Version Name, Date, Week, Time | 확인 필요 | 정의 줄 확인 필요. NewVersionInfoPopup 시트 이름 공유 여부 확인 필요 | 확인 필요 | 확인 필요 |

### 4-4. `0` (CapaExcelUploadForm, 8컬럼 + ATTRIBUTE 루프, HARDCODED)

| 그리드 | 컬럼 | 헤더 | 타입, 폭 | 출처 | 편집 |
|---|---|---|---|---|---|
| sprdResult | success_title | Success | 텍스트 80, Right | HARDCODED InitSheet:122 ~ 153 | 해당 없음 |
| sprdResult | success_count | Success Count | 숫자 80, Right | HARDCODED | 해당 없음 |
| sprdResult | error_title | Error | 텍스트 80, Right | HARDCODED | 해당 없음 |
| sprdResult | error_count | Error Count | 숫자 80, Right | HARDCODED | 해당 없음 |
| sprdResult | total_title | Total | 텍스트 80, Right | HARDCODED | 해당 없음 |
| sprdResult | total_count | Total Count | 숫자 80, Right | HARDCODED | 해당 없음 |
| sprdDetail | ATTRIBUTE1 ~ ATTRIBUTEn | sTitleSet[i] | 텍스트, 라벨 길이 x 6 또는 8, Left, 병합 Restricted | HARDCODED 루프 | 해당 없음 |
| sprdDetail | message_text | Message | 텍스트 200, Left | HARDCODED | 해당 없음 |

sprdResult 셀 [0,0], [0,2], [0,4] 텍스트 "Success", "Error", "Total", 배경 LightGray(InitSheet:136 ~ 142).

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 메인 Load | Form_Load | InitControls > GetDivision | `biz:AppService.GeneralExecuteQuery` [MyDivision], `SCM\COMMON\BigFilter#MyDivision` | clbDivision 목록 |
| 메인 Load | Form_Load | InitControls > LoadAuthority | `biz:CommonData.CommonDataList` [LocationGroupByCapa], `FP_Master.PR_UI_FP01886_AUTHORITY_REQUEST`, `SystemManager.UP_FX_GetReqAuthMyListAdded` | 권한 값 MENU_AUTHORITY_ID, APPROVAL_FLAG |
| 메인 Load | Form_Load | InitControls > SetChangedControl, GetDayRange | `biz:CommonData.CommonDataList` [OperationByLine], `SCP.SCP0049_GET_DAY_RANGE` | 조직 콤보, 기간 |
| 메인 Load | Form_Load | CreateSpread > InitSpread | `SCP.SCP0049_GET_SHEET_CALENDAR`, `SCP.SCP0049_GET_SHEET_USER_TITLE` | `CAPA`, `CAPA EXCEL` 컬럼 생성 |
| clbDivision 변경(FP 판) | clbDivision_changed | SetChangeControl | `biz:FPCommonDataBLL.GeneralExecuteQuery` [list_release_building, OperationByShop], `FP\COMMON\BigFilter_FP#list_release_building`, `biz:AppService.GeneralExecuteQuery` [LineByShop], `FP\COMMON\BigFilter#LineByShop`, `FP\COMMON\BigFilter_FP#OperationByShop` | clbBuilding, clbLine, clbOperation 갱신 |
| cboGroup 변경 | CboGroup_SelectedIndexChanged | FP 판 SetChangeControl, SCP 판 2317 | 위 FoxQuery 3종(FP 판), `biz:CommonData.CommonDataList` [OperationByLine](SCP 판) | 하위 콤보 갱신 |
| clbPlant 변경(FP 판) | cblPlant_changed | 4835 + SetChangeControl | `FP\COMMON\BigFilter_FP#list_release_building` 외 | clbBuilding 갱신 |
| clbBuilding 변경(FP 판) | clbBuilding_changed | 4842 + SetChangeControl | `FP\COMMON\BigFilter#LineByShop` 외 | clbLine 갱신 |
| clbLine 변경(FP 판) | cboLine_changed | 4882 + SetChangeControl | `FP\COMMON\BigFilter_FP#OperationByShop` 외 | clbOperation 갱신 |
| cboDivision 변경(SCP 판, NM) | ClbDivision_SelectedIndexChanged | SetChangedControl 390, 445 | `biz:CommonData.CommonDataList` [OperationByLine] | 하위 콤보 갱신 |
| clbPlant 변경(SCP 판, NM) | ClbPlant_SelectedIndexChanged | 2336, 1509 | `biz:CommonData.CommonDataList` [OperationByLine] | 하위 콤보 갱신 |
| clbBuilding 변경(SCP 판, NM) | ClbBuilding_SelectedIndexChanged | 2352, 1525 | `biz:CommonData.CommonDataList` [OperationByLine] | 하위 콤보 갱신 |
| clbLine 변경(SCP 판, NM) | ClbLine_SelectedIndexChanged | 2397, 1537 | `biz:CommonData.CommonDataList` [OperationByLine] | 하위 콤보 갱신 |
| cboVersionId 변경 | CboVersionId_SelectedIndexChanged | 요약값 비움 | 없음 | txtTotal, txtAuto, txtSmall, txtElec, txtPIC 빈값 |
| cboVersionId 클릭 | CboVersionId_Click | CODE, NAME 읽음 | 없음 | 처리 내용 확인 필요 |
| clbBucket 변경 | ClbBucket_SelectedIndexChanged | GetDayRange, GetDayRange_Day | `SCP.SCP0049_GET_DAY_RANGE` | 기간 TO_VALUE, FROM_VALUE |
| checkRESULT 변경 | CheckRESULT_CheckedChanged | SetSpreadColumnRESULT | 없음 | BEF_M*, BEF_M*_RESULT 표시 전환 |
| 조회(FindButton), KeyDown | TxtModelId_KeyDown, TxtMaterialId_KeyDown, TxtNickName_KeyDown | FindData_Main | `SCP.SCP0049_GET_CAPA`, `FP_Master.PR_UI_SCP0049_FIND`, `SystemManager.UP_FX_GetReqAuthMyListAdded`, `SCP.SCP0049_GET_SHEET_CALENDAR`, `SCP.SCP0049_GET_SHEET_USER_TITLE` | `CAPA` 데이터, 요약값 |
| 저장(SaveButton) FP 판 | SaveData_Main | 변경 행 p_* 17개 전송 | `biz:AppService.GeneralRunProcedureCustomTable` [SaveCapa], `SCM\CAPA\Capa#SaveCapa`, `SCP.PR_SCM_SYS_LOG_BATCH` | result_code, result_cnt, err_message |
| 저장(SaveButton) SCP 판 | SaveData_Main | DataSql.ExcuteProcedure | `dbo.SCP0049_SAVE_CAPA`, `SCP.PR_SCM_SYS_LOG_BATCH` | result_code, result_cnt, err_message |
| 그리드 붙여넣기 | SpdMain_ClipboardPasted | Set_Calculator 계산 확인 필요 | 없음 | 셀 값 반영 |
| 그리드 셀 클릭 | SpdMain_CellClick | 처리 확인 필요 | 없음 | 확인 필요 |
| 그리드 헤더 더블클릭 | spdMain_CellDoubleClick | D_ 컬럼 표시 전환(4969) | 없음 | D_ 컬럼 표시, 숨김 |
| 시트 값 변경 | shtMain_Changed | 변경 처리, 계산 | 없음 | 변경 행 표시 |
| btnColumn, btnColumn2 | BtnColumn_Click | InitSpread | `SCP.SCP0049_GET_SHEET_CALENDAR`, `SCP.SCP0049_GET_SHEET_USER_TITLE` | 컬럼 재구성 |
| btnRequest(메인, NM) | BtnRequest_Click | RequestData | `SCP.SCP0049_SAVE_MAIL_SEND_REQUEST` | result_code |
| formDown | btnExcelFormDownload_Click | 선택 팝업 → FindData_Excel_DownLoad | `SCP.SCP0049_GET_CAPA`, `FP_Master.PR_UI_SCP0049_FIND` | `CAPA EXCEL` 데이터, 엑셀 파일 |
| btnExcelUpload | btnExcelUpload_Click | EXECUTE_GENERATE → FindData_Main | `FP_Master.PR_UI_FP03033_MODEL_MEASURECONVERSION`, `SCP.SCP0049_GET_CAPA` | 메인 재조회 |
| buttonNewModel | BtnNewModel_Click | NewModelPopup LoadData, 종료 뒤 FindData_Main | `FP_Master.PR_UI_FP03033_MODEL_MEASURECONVERSION`, `SCP.SCP0049_GET_CAPA` | 메인 재조회 |
| buttonNewVersion | BtnNewVersion_Click | NewVersionConfirmPopup 표시 | 팝업 쪽 | 확인 필요 |
| buttonVersionInfo | BtnVersionInfo_Click | NewVersionInfoPopup 표시 | 팝업 쪽 | 확인 필요 |
| NM Load | Form_Load | InitControls, LoadAuthority | `biz:CommonData.CommonDataList` [MyDivision, OperationByLine, LocationGroupByCapa], `FP_Master.PR_UI_FP01886_AUTHORITY_REQUEST`, `SystemManager.UP_FX_GetReqAuthMyListAdded` | 팝업 조회조건 |
| NM clbGroup 변경 | CboGroup_SelectedIndexChanged | 1488 | `biz:CommonData.CommonDataList` [OperationByLine] | 하위 콤보 갱신 |
| NM 조회, 저장 | btnButtonList_UsrButtonList_Click_Detected | FindData, SaveData | `SCP.SCP0049_GET_NEW_MODEL`, `SCP.SCP0049_GET_SHEET_CALENDAR_POPUP`, `SCP.SCP0049_SAVE_NEW_MODEL` | `ItemPopup` 표시, 저장 |
| NC Load | Form_Load | InitControls | `biz:CommonData.CommonDataList` [SysLookup] | 확인 필요 |
| NC chkBP, chkRP | ChkBP_CheckedChanged, ChkRP_CheckedChanged | 처리 확인 필요 | 없음 | 확인 필요 |
| NC btnConfirm | BtnConfirm_Click | SaveData | `SCP.SCP0049_SAVE_NEW_VERSION` | 버전 생성 |
| NI Load | Form_Load | 처리 확인 필요 | 없음 | 확인 필요 |
| NI 조회, txtVersionName KeyDown | btnButtonList_UsrButtonList_Click_Detected, TxtVersionName_KeyDown | FindData | `SCP.SCP0049_GET_NEW_VERSION_INFO` | 버전 목록 |
| 업로드 팝업 Load | ExcelUpload_Load | InitSheet | 없음 | 시트 `0` 구성 |
| btnOpen | btnOpen_Click | OnOpen_Click > SaveUploadTableSet | 확인 필요 | success_count, error_count |
| btnOK | btnOK_Click | OnSave_Click(ExcelUploadForm2) | 확인 필요 | ERR_MESSAGE |
| btnCancel | btnCancel_Click | 창 닫기 확인 필요 | 없음 | 확인 필요 |
| 진입점 미연결 | SaveUploadExcel:64 | FP_UpdateBatch, ReadResult | `biz:FPCommonDataBLL.GeneralUpdateBatch` [save_excel_month], `FP\Capa\CAPA#save_excel_month` | COUNT, RESULT |
| 진입점 미연결 | ValidateUpload:82 | FP_ExecuteNonQuery | `biz:FPCommonDataBLL.GeneralExecuteNonQuery` [validate_excel_upload], `FP\Capa\CAPA#validate_excel_upload` | 확인 필요 |
| 선택 팝업 Load, 크기 변경 | MeasureSetForm_Load, MeasureSetForm_SizeChanged | rbOpt1, rbOpt2 이벤트 연결(86, 87) | 없음 | 확인 필요 |
| rbOpt1, rbOpt2 | rbOpt1_Click, rbOpt2_Click | 선택값 설정 | 없음 | FindData_Excel_DownLoad 분기 selected 0, 그 외 |

## 6. 검증, 메시지

| 위치 | 검증 | 메시지 |
|---|---|---|
| SaveData_Main | result_code, result_cnt, err_message 읽음 | 원문 확인 필요 |
| RequestData | result_code 읽음 | 원문 확인 필요 |
| Set_CalculatorValidate, Set_CalculatorBestWorstValidate | LOSS_RATE, TACT_TIME, value 검증 메서드 있음 | 조건, 원문 확인 필요 |
| ValidateUpload | PROGRAM_ID, SHEET_NAME, USER_ID 로 SY_SCM_ADM_EXCEL_COLUMNS 대조 | 확인 필요 |
| OnSave_Click | ERR_MESSAGE 읽음 | 확인 필요 |
| SaveUploadTableSet | UPLOAD_STATUS_CODE 읽음 | 확인 필요 |
| ReadResult | COUNT, EXCEPTION, RESULT 읽음 | 확인 필요 |

## 7. 권한(C/R/U/D)

| 구분 | 사실 | 근거 |
|---|---|---|
| C | NewModelPopup 저장 `SCP.SCP0049_SAVE_NEW_MODEL`, New Version `SCP.SCP0049_SAVE_NEW_VERSION` | NM:1278, NC:145 |
| R | 조회 FindButton 연결 | flow button:FindButton |
| U | 저장 SaveButton 연결 | flow button:SaveButton |
| D | 삭제 버튼 연결 없음. SP SCP0049_SAVE_CAPA 안에 DELETE 있음 | flow, 엔드포인트 목록 |
| 권한 요청 | LoadAuthority 가 MENU_AUTHORITY_ID, APPROVAL_FLAG 읽음 | FP:621, 648 ~ 653 |
| 편집 | EditButton, GoEdit 있음. 진입 버튼 확인 필요 | meta_reads |
| SCP 판 | 권한 SP 호출 없음 | 1차 분석서 1-2 |

## 8. To-Be 전환 메모

| 항목 | AS-IS | TO-BE |
|---|---|---|
| 그리드 | FpSpread 4개 시트 | Wijmo FlexGrid. 헤더 2행 병합은 columnHeaders 행 추가, D_, M_, Y_ 태그 표시 전환은 column visible 제어 |
| 날짜 컬럼 | SCP0049_GET_SHEET_CALENDAR 결과로 런타임 생성 | 컬럼 정의 API 결과로 동적 columns 생성 |
| 다중 선택 | UsrCheckedList2 | Wijmo MultiSelect |
| 저장 경로 | FP 판 FoxQuery SaveCapa, SCP 판 `dbo.SCP0049_SAVE_CAPA` 직접 | Oracle SP SCP0049_SAVE_CAPA 1개로 통일 |
| 임시 테이블 | #TMP_SCP0049_* (GET_CAPA, SAVE_CAPA, SAVE_NEW_MODEL, SAVE_NEW_VERSION, GET_NEW_MODEL) | Oracle GTT 또는 WITH 절로 바꿈 |
| 문자열 분리 | STRING_SPLIT, UF_FX_STRING_SPLIT | Oracle 함수로 바꿈(MSSQL 키워드 잔존 금지) |
| 동적 SQL | SCP0049_GET_NEW_MODEL | Oracle EXECUTE IMMEDIATE, 바인드 변수 |
| 미존재 SP | PR_UI_FP01886_AUTHORITY_REQUEST, PR_UI_SCP0049_FIND, PR_UI_FP03033_MODEL_MEASURECONVERSION | 원문 확보 뒤 변환 |
| 계산 로직 | Set_Calculator, Set_CalculatorBestWorst | FE 계산 함수로 이관, 계산식 확인 필요 |
| 엑셀 업로드 | CapaExcelUploadForm, 프레임워크 OnOpen_Click, OnSave_Click | 공용 엑셀 업로드 컴포넌트 후보 |

## 9. 미확정

| # | 항목 |
|---:|---|
| 1 | SplitContainer Orientation, SplitterDistance, LayoutControlItem 라벨 |
| 2 | usrLayoutControl1 parent, spdMain, spdExcel Dock |
| 3 | chkSCP, cboVersionDivision, drpPeriod, usrMultiLineEditor1 소속 팝업 |
| 4 | 그리드 편집 가능 컬럼 |
| 5 | 메시지 원문 |
| 6 | ItemPopup 컬럼 10개 정의 줄 |
| 7 | TO-BE 기준 판 |

=== FILE: unit_test.md ===
# SCP0049 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0049-001 | 초기화 | 로그인, 메뉴 권한 있음 | 화면을 엶 | 없음 | clbDivision 에 사용자 Division 목록 표시됨 | Form_Load, `biz:AppService.GeneralExecuteQuery`, `SCM\COMMON\BigFilter#MyDivision` |
| TC-SCP0049-002 | 권한 | FP 판 | 화면을 엶 | 없음 | 권한 값 MENU_AUTHORITY_ID, APPROVAL_FLAG 읽음 | Form_Load, `biz:CommonData.CommonDataList`, `FP_Master.PR_UI_FP01886_AUTHORITY_REQUEST`, PR_UI_FP01886_AUTHORITY_REQUEST |
| TC-SCP0049-003 | 권한 | FP 판 | 화면을 엶 | 없음 | 승인 목록 group_id, approval_result, division_id 읽음 | Form_Load, `SystemManager.UP_FX_GetReqAuthMyListAdded`, UP_FX_GetReqAuthMyListAdded |
| TC-SCP0049-004 | 초기화 | 없음 | 화면을 엶 | 없음 | drpPeriodMonth 에 TO_VALUE, FROM_VALUE 설정됨 | Form_Load, `SCP.SCP0049_GET_DAY_RANGE`, SCP0049_GET_DAY_RANGE |
| TC-SCP0049-005 | 그리드 | 없음 | 화면을 엶 | 없음 | spdMain 시트 `CAPA` 에 META 컬럼 56개, 날짜 컬럼 생성됨 | Form_Load, `SCP.SCP0049_GET_SHEET_CALENDAR`, `SCP.SCP0049_GET_SHEET_USER_TITLE`, SCP0049_GET_SHEET_CALENDAR, SCP0049_GET_SHEET_USER_TITLE, `CAPA` |
| TC-SCP0049-006 | 초기화 | 없음 | 화면을 엶 | 없음 | checkRESULT, checkYield, checkTactTime, checkLineAssign true, checkLoss false. txtTotal, txtAuto, txtSmall, txtElec, txtPIC 비활성 | Form_Load |
| TC-SCP0049-007 | 이벤트 | FP 판, Division 2개 이상 | clbDivision 값을 바꿈 | Division 코드 | clbBuilding, clbLine, clbOperation 목록 갱신됨 | clbDivision_changed, `biz:FPCommonDataBLL.GeneralExecuteQuery`, `FP\COMMON\BigFilter_FP#list_release_building` |
| TC-SCP0049-008 | 이벤트 | 화면 열림 | cboGroup 값을 바꿈 | Group 코드 | 하위 콤보 갱신됨 | CboGroup_SelectedIndexChanged, `biz:CommonData.CommonDataList` |
| TC-SCP0049-009 | 이벤트 | FP 판 | clbPlant 에서 Plant 선택 | PLANT_ID | clbBuilding 목록 갱신됨 | cblPlant_changed, `FP\COMMON\BigFilter_FP#list_release_building` |
| TC-SCP0049-010 | 이벤트 | FP 판 | clbBuilding 에서 Building 선택 | FACTORY_ID | clbLine 목록 갱신됨 | clbBuilding_changed, `FP\COMMON\BigFilter#LineByShop`, `biz:AppService.GeneralExecuteQuery` |
| TC-SCP0049-011 | 이벤트 | FP 판 | clbLine 에서 Line 선택 | LINE_ID | clbOperation 목록 갱신됨 | cboLine_changed, `FP\COMMON\BigFilter_FP#OperationByShop`, `biz:FPCommonDataBLL.GeneralExecuteQuery` |
| TC-SCP0049-012 | division | SCP 판 | cboDivision 값을 바꿈 | Division 코드 | 하위 콤보 갱신됨 | ClbDivision_SelectedIndexChanged, `biz:CommonData.CommonDataList` |
| TC-SCP0049-013 | 이벤트 | SCP 판 | clbPlant 선택 | PLANT_ID | 하위 콤보 갱신됨 | ClbPlant_SelectedIndexChanged, `biz:CommonData.CommonDataList` |
| TC-SCP0049-014 | 이벤트 | SCP 판 | clbBuilding 선택 | FACTORY_ID | 하위 콤보 갱신됨 | ClbBuilding_SelectedIndexChanged, `biz:CommonData.CommonDataList` |
| TC-SCP0049-015 | 이벤트 | SCP 판 | clbLine 선택 | LINE_ID | 하위 콤보 갱신됨 | ClbLine_SelectedIndexChanged, `biz:CommonData.CommonDataList` |
| TC-SCP0049-016 | 이벤트 | 조회 완료, 요약값 표시됨 | cboVersionId 값을 바꿈 | 버전 ID | txtTotal, txtAuto, txtSmall, txtElec, txtPIC 빈값 | CboVersionId_SelectedIndexChanged |
| TC-SCP0049-017 | 이벤트 | 화면 열림 | cboVersionId 클릭 | 없음 | CODE, NAME 읽음. 화면 반영 확인 필요 | CboVersionId_Click |
| TC-SCP0049-018 | 이벤트 | 화면 열림 | clbBucket 값을 바꿈 | Bucket 코드 | 기간 TO_VALUE, FROM_VALUE 변경됨 | ClbBucket_SelectedIndexChanged, `SCP.SCP0049_GET_DAY_RANGE` |
| TC-SCP0049-019 | 조회 | 조회조건 입력 | 조회 버튼 클릭 | Division, Plant, 기간 | spdMain 시트 `CAPA` 에 결과 표시, 요약값 표시됨 | FindData_Main, `SCP.SCP0049_GET_CAPA`, SCP0049_GET_CAPA |
| TC-SCP0049-020 | 조회 | FP 판 | 조회 버튼 클릭 | 조회조건 | Tact Time, Loss 값 반영됨 | FindData_Main, `FP_Master.PR_UI_SCP0049_FIND`, PR_UI_SCP0049_FIND |
| TC-SCP0049-021 | 조회 | 조회조건에 결과 없음 | 조회 버튼 클릭 | 존재하지 않는 ITEM_ID | spdMain 행 0건, 오류 없음 | `SCP.SCP0049_GET_CAPA` |
| TC-SCP0049-022 | 조회 | DB 오류 상황 | 조회 버튼 클릭 | 조회조건 | 오류 메시지 표시, 그리드 이전 상태 유지. 메시지 원문 확인 필요 | `SCP.SCP0049_GET_CAPA` |
| TC-SCP0049-023 | 이벤트 | 화면 열림 | txtModelId 입력 뒤 KeyDown | 모델 ID | 조회 실행됨 | TxtModelId_KeyDown, `SCP.SCP0049_GET_CAPA` |
| TC-SCP0049-024 | 이벤트 | 화면 열림 | txtMaterialId 입력 뒤 KeyDown | 자재 ID | 조회 실행됨 | TxtMaterialId_KeyDown, `SCP.SCP0049_GET_CAPA` |
| TC-SCP0049-025 | 이벤트 | 화면 열림 | txtNickName 입력 뒤 KeyDown | Nick Name | 조회 실행됨 | TxtNickName_KeyDown, `SCP.SCP0049_GET_CAPA` |
| TC-SCP0049-026 | 그리드 | 조회 완료 | checkRESULT 체크 해제 | false | BEF_M*, BEF_BEST, BEF_WORST 표시, *_RESULT 숨김 | CheckRESULT_CheckedChanged, `CAPA` |
| TC-SCP0049-027 | 그리드 | 조회 완료 | 날짜 헤더 확인 | 오늘 일자 | BEF_M6 ~ BEF_M1 헤더가 -6 ~ -1개월 "yyyy-MM" 임 | `CAPA` |
| TC-SCP0049-028 | 그리드 | 조회 완료 | spdMain M_ 헤더 더블클릭 | 없음 | D_ 컬럼 표시 전환됨 | spdMain_CellDoubleClick, `CAPA` |
| TC-SCP0049-029 | 그리드 | 조회 완료 | spdMain 셀 클릭 | 없음 | 처리 결과 확인 필요 | SpdMain_CellClick |
| TC-SCP0049-030 | 그리드 | 조회 완료 | spdMain 에 값 붙여넣기 | 숫자 값 | 셀 값 반영, 계산값 갱신됨 | SpdMain_ClipboardPasted |
| TC-SCP0049-031 | 그리드 | 조회 완료 | spdMain 셀 값 수정 | 숫자 값 | 변경 행 표시됨 | shtMain_Changed |
| TC-SCP0049-032 | 저장 | FP 판, 변경 행 있음 | 저장 버튼 클릭 | 변경 행 p_* 17개 | result_code 성공, 변경값 저장됨 | SaveData_Main, `biz:AppService.GeneralRunProcedureCustomTable`, `SCM\CAPA\Capa#SaveCapa`, SCP0049_SAVE_CAPA |
| TC-SCP0049-033 | 저장 | SCP 판, 변경 행 있음 | 저장 버튼 클릭 | 변경 행 p_* 17개 | result_code 성공, 변경값 저장됨 | SaveData_Main, `dbo.SCP0049_SAVE_CAPA`, SCP0049_SAVE_CAPA |
| TC-SCP0049-034 | 저장 | 저장 성공 | SCM_SYS_LOG_BATCH 조회 | 없음 | 로그 1행 추가됨 | `SCP.PR_SCM_SYS_LOG_BATCH`, PR_SCM_SYS_LOG_BATCH |
| TC-SCP0049-035 | 저장 | SP 오류 반환 조건 | 저장 버튼 클릭 | 오류 유발 값 | err_message 표시. 저장 안 됨 | `SCM\CAPA\Capa#SaveCapa` |
| TC-SCP0049-036 | 이벤트 | 조회 완료, REQUEST_CHK 체크 행 있음 | btnRequest 클릭 | 체크 행 | result_code 성공, SCM_CAPA_MAIL_SEND_H_SN 기록됨 | BtnRequest_Click, `SCP.SCP0049_SAVE_MAIL_SEND_REQUEST`, SCP0049_SAVE_MAIL_SEND_REQUEST |
| TC-SCP0049-037 | 이벤트 | 화면 열림 | btnColumn 클릭 | 없음 | 컬럼 재구성됨 | BtnColumn_Click, `SCP.SCP0049_GET_SHEET_CALENDAR`, `SCP.SCP0049_GET_SHEET_USER_TITLE` |
| TC-SCP0049-038 | 이벤트 | FP 판 | btnColumn2 클릭 | 없음 | 컬럼 재구성됨 | BtnColumn_Click |
| TC-SCP0049-039 | 이벤트 | 화면 열림 | formDown 클릭, rbOpt1 선택 | selected 0 | `CAPA EXCEL` 시트 데이터 구성, 엑셀 파일 생성됨 | btnExcelFormDownload_Click, rbOpt1_Click, `SCP.SCP0049_GET_CAPA`, `CAPA EXCEL` |
| TC-SCP0049-040 | 이벤트 | 화면 열림 | formDown 클릭, rbOpt2 선택 | selected 그 외 | 두 번째 분기 결과 생성됨 | btnExcelFormDownload_Click, rbOpt2_Click, `SCP.SCP0049_GET_CAPA` |
| TC-SCP0049-041 | 조회 | FP 판 | formDown 클릭 | 없음 | 일 단위 데이터 반영됨 | `FP_Master.PR_UI_SCP0049_FIND` |
| TC-SCP0049-042 | 그리드 | formDown 실행 | `CAPA EXCEL` 컬럼 확인 | 없음 | 16컬럼 표시, 날짜 헤더에서 "D_", "M_" 빠짐, DAY_CODE 빈값 배경 LightGreen | `CAPA EXCEL` |
| TC-SCP0049-043 | 이벤트 | SCP0049_ExcelSelect_Popup 열림 | 팝업 표시, 크기 변경 | 없음 | rbOpt1, rbOpt2 이벤트 연결됨 | MeasureSetForm_Load, MeasureSetForm_SizeChanged |
| TC-SCP0049-044 | 이벤트 | FP 판 | btnExcelUpload 클릭 | 없음 | 변환 실행 뒤 메인 재조회됨. 호출 조건 확인 필요 | btnExcelUpload_Click, `FP_Master.PR_UI_FP03033_MODEL_MEASURECONVERSION`, PR_UI_FP03033_MODEL_MEASURECONVERSION |
| TC-SCP0049-045 | 이벤트 | 화면 열림 | buttonNewModel 클릭, 팝업 닫음 | 없음 | NewModelPopup 표시, 닫은 뒤 메인 재조회됨 | BtnNewModel_Click, `SCP.SCP0049_GET_CAPA` |
| TC-SCP0049-046 | 이벤트 | 화면 열림 | buttonNewVersion 클릭 | 없음 | NewVersionConfirmPopup 표시됨 | BtnNewVersion_Click |
| TC-SCP0049-047 | 이벤트 | 화면 열림 | buttonVersionInfo 클릭 | 없음 | NewVersionInfoPopup 표시됨 | BtnVersionInfo_Click |
| TC-SCP0049-048 | 초기화 | NewModelPopup 열림 | 팝업 표시 | 없음 | cboDivision, clbGroup 목록, 권한 값 설정됨 | Form_Load, `biz:CommonData.CommonDataList`, `FP_Master.PR_UI_FP01886_AUTHORITY_REQUEST`, `SystemManager.UP_FX_GetReqAuthMyListAdded` |
| TC-SCP0049-049 | 이벤트 | NewModelPopup 열림 | clbGroup 값을 바꿈 | Group 코드 | 하위 콤보 갱신됨 | CboGroup_SelectedIndexChanged, `biz:CommonData.CommonDataList` |
| TC-SCP0049-050 | 조회 | NewModelPopup 열림 | btnButtonList 조회 클릭 | 조회조건 | spdMain 시트 `ItemPopup` 에 결과 표시됨 | btnButtonList_UsrButtonList_Click_Detected, `SCP.SCP0049_GET_NEW_MODEL`, SCP0049_GET_NEW_MODEL |
| TC-SCP0049-051 | 그리드 | NewModelPopup 조회 | 컬럼 확인 | 없음 | `ItemPopup` 34컬럼, chk 헤더 SAVE, COMPANY_ID, USER_ID_1 ~ USER_ID_10, PLANT_TYPE 숨김 | `ItemPopup`, `SCP.SCP0049_GET_SHEET_CALENDAR_POPUP`, SCP0049_GET_SHEET_CALENDAR_POPUP |
| TC-SCP0049-052 | 조회 | NewModelPopup 열림, 결과 없는 조건 | btnButtonList 조회 클릭 | 존재하지 않는 모델 | 행 0건 | `SCP.SCP0049_GET_NEW_MODEL` |
| TC-SCP0049-053 | 저장 | NewModelPopup, chk 체크 행 있음 | btnButtonList 저장 클릭 | chk 체크 행 | SCM_MST_ITEM_LINE_ASSIGN_SN 반영됨 | btnButtonList_UsrButtonList_Click_Detected, `SCP.SCP0049_SAVE_NEW_MODEL`, SCP0049_SAVE_NEW_MODEL |
| TC-SCP0049-054 | 이벤트 | NewModelPopup 열림 | txtModelId, txtMaterialId, txtNickName KeyDown | 모델, 자재, Nick Name | 팝업 조회 실행됨 | TxtModelId_KeyDown, TxtMaterialId_KeyDown, TxtNickName_KeyDown, `SCP.SCP0049_GET_NEW_MODEL` |
| TC-SCP0049-055 | 이벤트 | NewModelPopup 조회 완료 | btnRequest 클릭 | 선택 행 | result_code 성공 | BtnRequest_Click, `SCP.SCP0049_SAVE_MAIL_SEND_REQUEST` |
| TC-SCP0049-056 | 그리드 | NewModelPopup 조회 완료 | 셀 값 수정 | 값 | 변경 행 표시됨 | shtMain_Changed, `ItemPopup` |
| TC-SCP0049-057 | 초기화 | NewVersionConfirmPopup 열림 | 팝업 표시 | 없음 | SysLookup 값 설정됨 | Form_Load, `biz:CommonData.CommonDataList` |
| TC-SCP0049-058 | 이벤트 | NewVersionConfirmPopup 열림 | chkBP 체크 변경 | true, false | 처리 결과 확인 필요 | ChkBP_CheckedChanged |
| TC-SCP0049-059 | 이벤트 | NewVersionConfirmPopup 열림 | chkRP 체크 변경 | true, false | 처리 결과 확인 필요 | ChkRP_CheckedChanged |
| TC-SCP0049-060 | 저장 | NewVersionConfirmPopup 열림 | btnConfirm 클릭 | chkBP, chkRP 값 | SCM_MASTER_VERSION_INFO_H_SN 1행 추가, *_VER_H_SN 기록됨 | BtnConfirm_Click, `SCP.SCP0049_SAVE_NEW_VERSION`, SCP0049_SAVE_NEW_VERSION |
| TC-SCP0049-061 | 초기화 | NewVersionInfoPopup 열림 | 팝업 표시 | 없음 | 초기 상태 확인 필요 | Form_Load |
| TC-SCP0049-062 | 조회 | NewVersionInfoPopup 열림 | btnButtonList 조회 클릭 | 기간 | 버전 목록 표시됨 | btnButtonList_UsrButtonList_Click_Detected, `SCP.SCP0049_GET_NEW_VERSION_INFO`, SCP0049_GET_NEW_VERSION_INFO |
| TC-SCP0049-063 | 이벤트 | NewVersionInfoPopup 열림 | txtVersionName 입력 뒤 KeyDown | 버전명 | 조회 실행됨 | TxtVersionName_KeyDown, `SCP.SCP0049_GET_NEW_VERSION_INFO` |
| TC-SCP0049-064 | 초기화 | CapaExcelUploadForm 열림 | 팝업 표시 | 없음 | btnOK 비활성, sprdResult 시트 `0` 셀 "Success", "Error", "Total" 배경 LightGray | ExcelUpload_Load, `0` |
| TC-SCP0049-065 | 이벤트 | CapaExcelUploadForm 열림 | btnOpen 클릭, 파일 선택 | 엑셀 파일 | txtFileName 에 경로 표시, success_count, error_count 표시됨 | btnOpen_Click, `0` |
| TC-SCP0049-066 | 저장 | 파일 열기 완료 | btnOK 클릭 | 없음 | 업로드 저장, ERR_MESSAGE 있으면 sprdDetail 에 표시됨 | btnOK_Click |
| TC-SCP0049-067 | 이벤트 | CapaExcelUploadForm 열림 | btnCancel 클릭 | 없음 | 팝업 닫힘 확인 필요 | btnCancel_Click |
| TC-SCP0049-068 | 저장 | SaveUploadExcel 진입점 연결 확인 후 수행 | 업로드 저장 실행 | PROGRAM_ID, SHEET_NAME, CREATION_DATE | COUNT, RESULT 반환. 결과 확인 필요 | `biz:FPCommonDataBLL.GeneralUpdateBatch`, `FP\Capa\CAPA#save_excel_month` |
| TC-SCP0049-069 | 저장 | ValidateUpload 진입점 연결 확인 후 수행 | 업로드 검증 실행 | PROGRAM_ID, SHEET_NAME, USER_ID | SY_SCM_ADM_EXCEL_COLUMNS 대조 결과 확인 필요 | `biz:FPCommonDataBLL.GeneralExecuteNonQuery`, `FP\Capa\CAPA#validate_excel_upload` |
| TC-SCP0049-070 | division | division 14종 사용자 | division 별로 조회 | 40, 81, 82, EE 등 14종 | `CAPA` 56컬럼, `CAPA EXCEL` 16컬럼 표시 같음 | `CAPA`, `CAPA EXCEL`, grid_effective |
| TC-SCP0049-071 | division | NewModelPopup, division 14종 | LANE_QTY 표시 확인 | division 코드 | 표시 조건 확인 필요(Form_Load:231) | `ItemPopup` |
| TC-SCP0049-072 | 권한 | SCP 판 | 화면을 엶 | 없음 | 권한 SP 호출 없음 | Form_Load |

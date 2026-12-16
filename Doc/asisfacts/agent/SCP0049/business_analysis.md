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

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

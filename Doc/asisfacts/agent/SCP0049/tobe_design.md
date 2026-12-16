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

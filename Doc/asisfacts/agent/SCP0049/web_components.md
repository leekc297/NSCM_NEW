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

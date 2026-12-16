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

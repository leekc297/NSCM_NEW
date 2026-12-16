# SCP0098 화면설계서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0098 |
| 화면명 원문 | "Production Plan Line" |
| AS-IS 클래스 | SCP0098_CAPAReprotSmall, 팝업 SCP0098_CopySelect_Popup |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1행 원문 미첨부) |
| Grid | spdMain 1개, 시트 CAPA_SMALL |
| 폼 크기 기준 | 폭 1336, 높이 649 (usrConditionPanel1 96 + spdMain 553) |

## 2. 화면 레이아웃

SplitContainer 없음(props.csv Orientation, SplitterDistance 0건). Dock 기준 상/하 2단임.

분할 트리 (controls.csv parent 체인)

```
this (SCP0098_CAPAReprotSmall, 1336 x 649)
├─ usrConditionPanel1  Dock=Top  1336 x 96  (14.8%)  UsrPanelType=HidePanel
│   └─ usrLayoutControl2  Dock=Fill  1336 x 96
│       └─ layoutControlGroup2  1336 x 97
│           ├─ LayoutControlItem 15개, EmptySpaceItem 4개
├─ spdMain  Dock=Fill  1336 x 553  (85.2%)
│   └─ spdMain_Sheet1 (시트 CAPA_SMALL)
└─ usrButton1  parent 없음  75 x 23
```

조회조건 와이어프레임 (Size 기준. 항목 높이 25 인 6개 폭 합 1316, 높이 26 인 13개 폭 합 2632 = 1316 x 2. 3행 구성임. 행 안 순서와 2, 3행 배분은 Location 미추출로 확인 필요)

```
┌──────────────────────────────── usrConditionPanel1 (1336 x 96) ────────────────────────────────┐
│ 1행(높이 25): [Div * cboDivision 290] [empty1 158] [Plant Site clbPlantSite 277]                  │
│               [Material txtItemId 270][btnItemId 43] [Nick Name txtNickName 278]                  │
│ 2~3행(높이 26): [Period* dCalendar 290] [btnMeasure 43] [Line clbLine 277] [Bucket cboBucketType 205]│
│               [chkDetail 100] [Copy Data btnCopyData 109] [Category cboCategory 290]              │
│               [Day Type cboDayWeek 277] [Input btnInput 100] [Input Value txtInpuValue 269]       │
│               [empty2 380] [empty3 271] [empty4 21]                                              │
├──────────────────────────────────── spdMain (1336 x 553) ──────────────────────────────────────┤
│ 시트 CAPA_SMALL: 메타 컬럼 19개(표시 10) + 날짜 컬럼(D_, W_, M_, PR_M_) / 헤더 3단            │
└──────────────────────────────────────────────────────────────────────────────────────────────┘
```

팝업 SCP0098_CopySelect_Popup

```
┌── "Select Copy Type" (호출 시 "Copy Type") ──┐
│ label_msg 394 x 43                           │
│  Week : 전 주 데이터를 금 주로 복사          │
│  Month : 전 월 데이터를 금 월로 복사         │
│ panel1 403 x 52                              │
│  (o) rbOpt1 92 x 16   (o) rbOpt2 92 x 16     │
└──────────────────────────────────────────────┘
```

| 영역 | 컨트롤 |
|---|---|
| 조회조건 | cboDivision, clbPlantSite, dCalendar, clbLine, txtItemId, btnItemId, txtNickName, cboBucketType, btnMeasure, cboCategory, cboDayWeek, txtInpuValue, chkDetail |
| 버튼 | btnInput, btnCopyData, 공통 FindButton, SaveButton, ExcelButton, EditButton |
| 그리드 | spdMain, spdMain_Sheet1 |
| 팝업 | SCP0098_CopySelect_Popup(rbOpt1, rbOpt2), Excel 옵션 팝업, 품목 팝업(btnItemId, 종류 확인 필요) |

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(props.csv Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | Dock Top, HidePanel | 해당없음 | 없음 | 조회조건 접이식 패널 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | Dock Fill | 해당없음 | 없음 | 조회조건 그리드 레이아웃 |
| cboDivision | UsrCombo | "Div *" | Enabled=false(Form_Load:183) | Y | CboDivision_SelectedIndexChanged | Wijmo ComboBox |
| clbPlantSite | UsrCheckedList2 | "Plant Site" | 확인 필요 | 미표기 | ClbPlantSite_SelectedIndexChanged | Wijmo MultiSelect |
| dCalendar | UsrDateRangePicker3 | "Period*" | SCM0001_GET_SCP_DAILY_PLAN_PERIOD, SCM0001_GET_SCP_DAY_PERIOD 결과 | Y | 없음 | 기간 선택(from~to) |
| clbLine | UsrCheckedList2 | "Line" | 확인 필요 | 미표기 | 없음 | Wijmo MultiSelect |
| txtItemId | UsrTextBox | "Material" | 빈값 | 미표기 | 없음 | Input |
| btnItemId | UsrButton | 없음(layoutControlItem4 Text 미추출) | 해당없음 | 해당없음 | btnItemId_Click | 아이콘 버튼 + 품목 팝업 |
| txtNickName | TextBox | "Nick Name" | 빈값 | 미표기 | 없음 | Input |
| cboBucketType | UsrCombo | "Bucket" | 확인 필요. lblBucket Enabled=false | 미표기 | cboBucketType_SelectedIndexChanged | Wijmo ComboBox |
| btnMeasure | UsrButton | "layoutControlItem10" (layoutControlItem14 Text) | 해당없음 | 해당없음 | BtnMeasure_Click | 아이콘 버튼. 라벨 표시 여부 확인 필요 |
| cboCategory | UsrCombo | "Category" | 확인 필요 | 미표기 | 없음 | Wijmo ComboBox |
| cboDayWeek | UsrCombo | "Day Type" | 확인 필요 | 미표기 | 없음 | Wijmo ComboBox |
| txtInpuValue | TextBox | "Input Value" | 빈값 | 미표기 | 없음 | InputNumber |
| btnInput | UsrButton | "Input" | 해당없음 | 해당없음 | btnInput_Click | Button |
| btnCopyData | UsrButton | "Copy Data" | 해당없음 | 해당없음 | btnCopyData_Click | Button |
| chkDetail | UsrCheckBox | "Detail" | Checked=true, Visible=false | 해당없음 | ChkDetail_CheckedChanged | CheckBox(숨김) |
| usrButton1 | UsrButton | 없음 | 75 x 23, parent 없음 | 해당없음 | 없음 | 미매핑. 사용 여부 확인 필요 |
| spdMain | FpSpread | 없음 | Dock Fill | 해당없음 | SpdMain_CellDoubleClick, SpdMain_TopChange, SpdMain_CellClick, SpdMain_ClipboardPasting, SpdMain_ClipboardPasted | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | 시트 CAPA_SMALL | 해당없음 | SpdMain_Changed(dsdmLine.Changed) | FlexGrid 데이터 소스 |
| rbOpt1 | RadioButton | "radioButton1" → SetOption:100 option_name | 확인 필요 | 해당없음 | rbOpt1_Click(CheckedChanged) | Radio |
| rbOpt2 | RadioButton | "radioButton2" → SetOption:102 option_name | 확인 필요 | 해당없음 | rbOpt2_Click(CheckedChanged) | Radio |

팝업 폼 이벤트: MeasureSetForm_Load(this.Load), MeasureSetForm_SizeChanged(this.SizeChanged). 메인 폼 이벤트: Form_Load(this.Load).

## 4. 그리드 명세

### CAPA_SMALL

- 생성: AddSheet(spdMain, CAPA_SMALL, CAPA_SMALL, 3, 1, 35) CreateSpread:247. 인자 3, 1, 35 의미 확인 필요
- 메타 헤더: SetSheetHeaderColumn(spdInfo, 3) SetSpreadInit:267. 헤더 3단
- 구성 방식: HYBRID(META + DB 루프 코드)
- 편집 가능 여부: 메타 FIXED_FLAG 등 원문 미첨부로 확인 필요

#### 4-1. 메타 컬럼 (SCM_MST_SHEET_COLUMNS 19행)

| 순 | 컬럼 | 헤더 원문 | 타입 | 출처 | division별 표시(14개 동일) | 편집 |
|---:|---|---|---|---|---|---|
| 1 | COMPANY_ID | COMPANY_ID | 확인 필요 | META | 숨김 | 확인 필요 |
| 2 | DIVISION_ID | DIVISION_ID | 확인 필요 | META | 숨김 | 확인 필요 |
| 3 | FACTORY_ID | BLD ID | 확인 필요 | META | 기본 | 확인 필요 |
| 4 | FACTORY_NAME | BLD Name | 확인 필요 | META | 기본 | 확인 필요 |
| 5 | ITEM_ID | Material | 확인 필요 | META | 기본 | 확인 필요 |
| 6 | ITEM_NAME | Nick Name | 확인 필요 | META | 기본 | 확인 필요 |
| 7 | LINE_ID | Line | 확인 필요 | META | 기본 | 확인 필요 |
| 8 | LINE_NAME | Line Name | 확인 필요 | META | 기본 | 확인 필요 |
| 9 | LOAD_RATE | LOAD_RATE | 확인 필요 | META | 숨김 | 확인 필요 |
| 10 | MEASURE_NAME | Measure | 확인 필요 | META | 기본 | 확인 필요 |
| 11 | MEASURE_UI | Measure | 확인 필요 | META | 숨김 | 확인 필요 |
| 12 | NICK_NAME | Nick Name | 확인 필요 | META | 숨김 | 확인 필요 |
| 13 | NO_WORK | NO_WORK | 확인 필요 | META | 숨김 | 확인 필요 |
| 14 | NO_WORK_CALC | NO_WORK_CALC | 확인 필요 | META | 숨김 | 확인 필요 |
| 15 | OEE | Capa/일 (OEE 반영) | 확인 필요 | META | 숨김 | 확인 필요 |
| 16 | OPERATION_ID | Operation ID | 확인 필요 | META | 기본 | 확인 필요 |
| 17 | PLANT_ID | Plant | 확인 필요 | META | 기본 | 확인 필요 |
| 18 | PRODUCT_READY | 생산준비 (%) | 확인 필요 | META | 기본 | 확인 필요 |
| 19 | RAMP_UP | RAMP_UP | 확인 필요 | META | 숨김 | 확인 필요 |

순서는 grid_effective.csv 행 순서임. 화면 순서(SORT_ORDER_NO)는 확인 필요. Measure 행 4개(SCM_MST_SHEET_MEASURE) 값은 확인 필요.

#### 4-2. 코드 생성 컬럼

| 컬럼 | 헤더 | 타입 | 출처 | 표시 규칙 | 편집 |
|---|---|---|---|---|---|
| D_* | 0행 LARGE_CLASS_LABEL_NAME, 1행 SMALL_CLASS_LABEL_NAME, 2행 COLUMN_LABEL_NAME | AddNumColumn 폭 75. DAILY 에서 텍스트 셀, 오른쪽 정렬 | HARDCODED(DB 루프, SCP0009_GET_SHEET_CALENDAR_3SPAN) | DAILY: 표시, SetLayout 에서 chkDetail.Checked | 확인 필요 |
| M_* | 같음 | AddNumColumn 폭 75 | 같음 | DAILY: 표시, SetLayout 에서 !isDetail | 확인 필요 |
| W_* | 같음 | AddNumColumn 폭 75 | 같음 | DAILY: 숨김 | 확인 필요 |
| PR_M_* | 같음 | AddNumColumn 폭 75 | 같음 | DAILY: 숨김 | 확인 필요 |
| "Capa/일" 헤더 | 1~2행 세로 병합(349, 379), 2행 높이 30(356) | 헤더 | HARDCODED | 대분류 시작 컬럼 | 해당없음 |
| "SUM" 헤더 | 2행(365) | 헤더 | HARDCODED | 소분류 시작 컬럼 | 해당없음 |

- COLUMN_NAME 1번째 이후 위치에 "B_" 가 있으면 컬럼을 만들지 않음
- DAY_CODE SAT 글자색 Blue, SUN 글자색 Red
- 컬럼 헤더 기본 스타일: HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced" (Designer.cs:990~993)
- 시트 Tag: "{현재월}월\r\nCapa/일(OEE 반영)" (SetSpreadInit:279). 화면 표시 위치 확인 필요
- DAILY 외 Bucket 규칙 확인 필요

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 Load | Form_Load | InitControls > SetChangedControl, GetLastRange, GetDayRange. CreateSpread > InitSpread. GetSpdTitle2. dsdmLine.Changed += SpdMain_Changed(176) | `biz:CommonData.CommonDataList`(PlantByDivisionOperation, DATE_WEEKLY, LineByOperation), `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, `SCM.SCM_SYS_GET_SPREAD_TITLE` | 조회조건 후보, dCalendar 기본 기간, CAPA_SMALL 헤더 |
| cboDivision 변경 | CboDivision_SelectedIndexChanged | SetChangedControl, GetLastRange | `biz:CommonData.CommonDataList`, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | 후보 목록, 기간 재설정 |
| clbPlantSite 변경 | ClbPlantSite_SelectedIndexChanged | 미추출 | 없음 | 확인 필요 |
| cboBucketType 변경 | cboBucketType_SelectedIndexChanged | InitSpread > SetSpreadInit > GetSpdTitle | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | CAPA_SMALL 날짜 컬럼 재생성 |
| btnMeasure 클릭 | BtnMeasure_Click | InitSpread > SetSpreadInit > GetSpdTitle | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | CAPA_SMALL 재초기화 |
| chkDetail 변경 | ChkDetail_CheckedChanged | 미추출. SetLayout 이 chkDetail.Checked 를 읽음 | 없음 | D_, M_ 컬럼 표시 전환. 핸들러 연결 확인 필요 |
| btnItemId 클릭 | btnItemId_Click | txtItemId.Text = sItemId(3411) | 없음 | txtItemId 값 |
| btnInput 클릭 | btnInput_Click | 미추출 | 없음 | 확인 필요 |
| 조회(FindButton) | FindData_Main | 644 Changed 해제 → 조회 → InitSpread → RowCount > 0 이면 SetSpreadColumn → 780 Changed 재연결 | `SCP.SCP0098_GET_CAPA_MobilityIT`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | CAPA_SMALL 데이터 |
| 저장(SaveButton) | SaveDataFull | 2219 → 2275 → 2332 → FindData_Main | `SCP.SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE`, `SCP.SCP0098_SAVE_SCP_CAPA`, `SCP.SCP0098_SAVE_SCP_CAPA_WORK`, `SCP.SCP0098_GET_CAPA_MobilityIT`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 저장 후 재조회 |
| btnCopyData 클릭 | btnCopyData_Click | 팝업 → SCP0098_COPY_MONTH_WEEK 실행(3762) → result_code, err_code, err_message 확인 → SCM_SYS_LOG_BATCH(3336) → FindData_Main | `biz:AppService.GeneralRunProcedureCustomTable`, `SCP\Master\SCP0098_CAPAReprotSmall#SCP0098_COPY_MONTH_WEEK`, `SCP.PR_SCM_SYS_LOG_BATCH`, `SCP.SCP0098_GET_CAPA_MobilityIT`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 복사 후 재조회 |
| 팝업 Load | MeasureSetForm_Load | rbOpt1, rbOpt2 CheckedChanged 연결(86, 87). InitSheet 호출(80) | 없음 | 팝업 표시 |
| 팝업 크기 변경 | MeasureSetForm_SizeChanged | 미추출 | 없음 | 확인 필요 |
| rbOpt1 선택 | rbOpt1_Click | 미추출 | 없음 | 복사 구분 선택. 값 확인 필요 |
| rbOpt2 선택 | rbOpt2_Click | 미추출 | 없음 | 복사 구분 선택. 값 확인 필요 |
| Grid 셀 값 변경 | SpdMain_Changed | 미추출 | 없음 | 확인 필요 |
| Grid 셀 클릭 | SpdMain_CellClick | 미추출 | 없음 | 확인 필요 |
| Grid 더블클릭 | SpdMain_CellDoubleClick | 미추출 | 없음 | 확인 필요 |
| Grid 스크롤 | SpdMain_TopChange | 미추출 | 없음 | 확인 필요 |
| Grid 붙여넣기 전 | SpdMain_ClipboardPasting | 미추출 | 없음 | 확인 필요 |
| Grid 붙여넣기 후 | SpdMain_ClipboardPasted | 미추출 | 없음 | 확인 필요 |
| Excel(ExcelButton) | ExcelButton | select_popup "SELECT Excel Export Option"(547) | 없음 | 확인 필요 |

## 6. 검증·메시지

| 항목 | 내용 |
|---|---|
| 필수값 | cboDivision("Div *"), dCalendar("Period*"). 미입력 시 메시지 원문 미추출, 확인 필요 |
| 복사 결과 | result_code(3766) 판정, err_code(3773), err_message(3775) 사용. 메시지 표시 방식 확인 필요 |
| 팝업 안내 | "Week : 전 주 데이터를 금 주로 복사\r\nMonth : 전 월 데이터를 금 월로 복사" |
| 저장 확인, 저장 완료 메시지 | 미추출, 확인 필요 |
| 빈 조회 결과 | RowCount 0 이면 SetSpreadColumn 미실행(753). 메시지 확인 필요 |

## 7. 권한(C/R/U/D)

| 근거 | 내용 |
|---|---|
| TB_FX_ProgramInfo | 1행 |
| TB_FX_MenuItemInfo | 1행 |
| TB_FX_GroupMenuAuth | 3행. 그룹별 C/R/U/D 값 확인 필요 |
| 오버라이드 버튼 | FindButton(R), SaveButton(U), ExcelButton, EditButton. 권한 매핑 확인 필요 |
| 화면 자체 버튼 | btnInput, btnCopyData. 권한 체크 코드 미추출 |

## 8. To-Be 전환 메모

| 항목 | AS-IS | To-Be |
|---|---|---|
| Grid | FpSpread 헤더 3단, ColumnHeaderSpan 병합 | FlexGrid columnHeaders 행 3개 + allowMerging. 날짜 컬럼은 SCP0009_GET_SHEET_CALENDAR_3SPAN 결과로 동적 생성 |
| 주말 색 | ForeColor SAT Blue, SUN Red | formatItem 에서 DAY_CODE 기준 class 지정 (inline style 금지) |
| Bucket, Detail 표시 | SetSpreadColumn, SetLayout 컬럼 Visible | 컬럼 visible 바인딩. DAILY 외 규칙 확인 후 반영 |
| 이벤트 해제/재연결 | FindData_Main 644, 780 | 조회 중 변경 추적 끔(collectionView.trackChanges 처리 순서) |
| 붙여넣기 | ClipboardPasting, ClipboardPasted | FlexGrid pasting, pasted 이벤트 |
| 다중 선택 | UsrCheckedList2 | Wijmo MultiSelect, GetCheckedListValue 는 CODE 목록 파라미터 |
| 복사 실행 | GeneralRunProcedureCustomTable 경유 SP 실행 | BE 서비스 1건, result_code, err_code, err_message 반환 |
| 조회 SP | SCP0098_GET_CAPA_MobilityIT 임시 테이블 23개, STRING_SPLIT, 동적 SQL | Oracle 19c 에 #임시 테이블, STRING_SPLIT 없음. GTT 또는 WITH 절, 분할 함수 대체 필요 |
| 저장 SP | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 배열 파라미터, MERGE | Oracle MERGE 문법으로 변환. 배열 파라미터 형식 확인 필요 |
| 저장 트랜잭션 | SP 3개 순차 호출 | 한 트랜잭션 묶음 여부 확인 필요 |
| usrButton1 | parent 없음 | 구현 제외 후보, 확인 필요 |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | 조회조건 행 안 순서, 2~3행 배분 (Location 미추출) |
| 2 | 공통코드 3종 대상 컨트롤 연결 |
| 3 | cboBucketType, cboCategory 값 목록과 초기값 |
| 4 | 메타 컬럼 타입, 편집 가능 여부, SORT_ORDER_NO |
| 5 | SCM_MST_SHEET_MEASURE 4행 값 |
| 6 | 처리 미추출 핸들러 11개 (§5 '미추출' 행) |
| 7 | rbOpt1, rbOpt2 표시값 |
| 8 | 메뉴 위치, TB_FX_GroupMenuAuth 값 |
| 9 | btnMeasure 라벨 "layoutControlItem10" 표시 여부 |
| 10 | grid_diff.csv 112건 내역 |

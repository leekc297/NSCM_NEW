# SCP0098 화면 컴포넌트 매핑

## 1. 화면 배치

| 영역 | 컨트롤 | Dock | Size | 비율 |
|---|---|---|---|---:|
| 상단 조회조건 | usrConditionPanel1 (UsrPanelType HidePanel) | Top | 1336 x 96 | 14.8% |
| 하단 Grid | spdMain | Fill | 1336 x 553 | 85.2% |

- SplitContainer 없음. 상/하 2단 구성임.
- 조회조건 영역은 usrLayoutControl2(1336 x 96) 안 LayoutControlItem 15개, EmptySpaceItem 4개임.

## 2. 컨트롤 → React/Wijmo 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | Size | TO-BE 컴포넌트 | 비고 |
|---|---|---|---|---|---|
| cboDivision | UsrCombo | "Div *" | 209 x 20 | Wijmo ComboBox | Form_Load:183 Enabled=false, 필수 |
| clbPlantSite | UsrCheckedList2 | "Plant Site" | 186 x 21 | Wijmo MultiSelect | code=PlantByDivisionOperation 후보, 확인 필요 |
| dCalendar | UsrDateRangePicker3 | "Period*" | 210 x 22 | 기간 선택 컴포넌트(from~to) | 필수 |
| clbLine | UsrCheckedList2 | "Line" | 186 x 21 | Wijmo MultiSelect | code=LineByOperation 후보, 확인 필요 |
| txtItemId | UsrTextBox | "Material" | 189 x 21 | Input | btnItemId_Click 결과 입력(3411) |
| btnItemId | UsrButton | 없음 | 39 x 21 | 아이콘 버튼 + 품목 팝업 | 팝업 종류 확인 필요 |
| txtNickName | TextBox | "Nick Name" | 177 x 21 | Input | |
| cboBucketType | UsrCombo | "Bucket" | 123 x 20 | Wijmo ComboBox | lblBucket Enabled=false |
| btnMeasure | UsrButton | "layoutControlItem10" (LayoutItem Text) | 39 x 25 | 아이콘 버튼 + Measure 선택 | 라벨 표시 여부 확인 필요 |
| cboCategory | UsrCombo | "Category" | 209 x 20 | Wijmo ComboBox | 데이터 출처 확인 필요 |
| cboDayWeek | UsrCombo | "Day Type" | 186 x 20 | Wijmo ComboBox | code=DATE_WEEKLY 후보, 확인 필요 |
| txtInpuValue | TextBox | "Input Value" | 188 x 21 | InputNumber | |
| btnInput | UsrButton | "Input" | 96 x 22 | Button | btnInput_Click |
| btnCopyData | UsrButton | "Copy Data" | 105 x 21 | Button | 팝업 후 SCP0098_COPY_MONTH_WEEK |
| chkDetail | UsrCheckBox | "Detail" | 96 x 22 | CheckBox | Visible=false, Checked=true |
| usrButton1 | UsrButton | 없음 | 75 x 23 | 미매핑 | 부모 없음, 사용 확인 필요 |
| spdMain | FpSpread | 없음 | 1336 x 553 | Wijmo FlexGrid | 시트 CAPA_SMALL |

### 2-1. Copy 팝업 (SCP0098_CopySelect_Popup)

| AS-IS 컨트롤 | 라벨 원문 | TO-BE 컴포넌트 |
|---|---|---|
| this | "Select Copy Type" (호출부 3733줄에서 "Copy Type" 으로 바꿈) | Modal |
| label_msg | "Week : 전 주 데이터를 금 주로 복사\r\nMonth : 전 월 데이터를 금 월로 복사" | 안내 문구 |
| rbOpt1 | Designer "radioButton1", SetOption:100 option_name 으로 바꿈 | Radio |
| rbOpt2 | Designer "radioButton2", SetOption:102 option_name 으로 바꿈 | Radio |
| panel1 | 403 x 52 | Radio 그룹 |

## 3. 시트별 Grid 컬럼

### CAPA_SMALL

- 연결 규칙: META+코드연결 (AddSheet CreateSpread:247, ChangeActiveSheet InitSpread:260).
- 헤더 3단 (SetSheetHeaderColumn 두 번째 인자 3).
- division 14개 표시 컬럼 수 10, 차이 없음.

#### 3-1. 메타 컬럼 (SCM_MST_SHEET_COLUMNS 19행, grid_effective 기준)

| 순 | COLUMN_NAME | 라벨 원문 | 14개 division 표시 |
|---:|---|---|---|
| 1 | COMPANY_ID | COMPANY_ID | 숨김 |
| 2 | DIVISION_ID | DIVISION_ID | 숨김 |
| 3 | FACTORY_ID | BLD ID | 기본 |
| 4 | FACTORY_NAME | BLD Name | 기본 |
| 5 | ITEM_ID | Material | 기본 |
| 6 | ITEM_NAME | Nick Name | 기본 |
| 7 | LINE_ID | Line | 기본 |
| 8 | LINE_NAME | Line Name | 기본 |
| 9 | LOAD_RATE | LOAD_RATE | 숨김 |
| 10 | MEASURE_NAME | Measure | 기본 |
| 11 | MEASURE_UI | Measure | 숨김 |
| 12 | NICK_NAME | Nick Name | 숨김 |
| 13 | NO_WORK | NO_WORK | 숨김 |
| 14 | NO_WORK_CALC | NO_WORK_CALC | 숨김 |
| 15 | OEE | Capa/일 (OEE 반영) | 숨김 |
| 16 | OPERATION_ID | Operation ID | 기본 |
| 17 | PLANT_ID | Plant | 기본 |
| 18 | PRODUCT_READY | 생산준비 (%) | 기본 |
| 19 | RAMP_UP | RAMP_UP | 숨김 |

순서는 grid_effective.csv 행 순서임. 화면 표시 순서(SORT_ORDER_NO)는 dbmeta CSV 미첨부로 확인 필요.

#### 3-2. Measure 행 (SCM_MST_SHEET_MEASURE 4행)

- 14개 division 4/0 (필수+기본 4, 선택 0).
- MEASURE 값 4개는 dbmeta_dbo_SCM_MST_SHEET_MEASURE.csv 원문 확인 필요.

#### 3-3. 코드 생성 컬럼

| 메서드:줄 | 컬럼 | 규칙 |
|---|---|---|
| InitSpreadDateColumn:336 | 날짜 컬럼(D_, W_, M_, PR_M_ 접두어) | SCP0009_GET_SHEET_CALENDAR_3SPAN 결과 행마다 숫자 컬럼, 폭 75. 1번째 이후 위치에 "B_" 포함 시 제외 |
| InitSpreadDateColumn:340 | 주말 컬럼 글자색 | SAT Blue, SUN Red |
| InitSpreadDateColumn:348, 378 | 헤더 0행 | LARGE_CLASS_LABEL_NAME 병합 |
| InitSpreadDateColumn:355, 364, 383 | 헤더 1행 | SMALL_CLASS_LABEL_NAME 병합 |
| InitSpreadDateColumn:349, 379 | 헤더 1~2행 | "Capa/일" 세로 2칸 병합 |
| InitSpreadDateColumn:356 | 헤더 2행 | "Capa/일" 높이 30 |
| InitSpreadDateColumn:365 | 헤더 2행 | "SUM" |
| SetSpreadInit:279 | Tag | "{현재월}월\r\nCapa/일(OEE 반영)" |
| Designer.cs:990~993 | 컬럼 헤더 기본 스타일 | HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced" |

#### 3-4. Bucket, Detail 표시 규칙 (cboBucketType = DAILY)

| 접두어 | SetSpreadColumn (3234~3249) | SetLayout (3202, 3204) |
|---|---|---|
| D_ | 표시, 텍스트 셀, 오른쪽 정렬 | 표시 = chkDetail.Checked |
| M_ | 표시 | 표시 = !isDetail |
| W_ | 숨김 | |
| PR_M_ | 숨김 | |

DAILY 외 Bucket 값의 규칙은 추출되지 않음. 확인 필요.

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 메타 행 | 코드 참조 |
|---|---|---:|---|
| CAPA_SMALL | META+코드연결 | SHEET_COLUMNS 19, SHEET_MEASURE 4, TITLESET_USER 28 | AddSheet:247, ChangeActiveSheet:260 |

- SCM_MST_TITLESET_USER 28행은 사용자별 컬럼 설정임. SCP0098_GET_CAPA_MobilityIT, SCM_SYS_GET_SPREAD_TITLE 가 읽음.

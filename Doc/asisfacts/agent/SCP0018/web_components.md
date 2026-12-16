# SCP0018 Web 컴포넌트 매핑

## 1. 화면 배치

SplitContainer 없음. 2단 세로 배치임.

| 영역 | 컨트롤 | Dock | Size | 높이 비율 |
|---|---|---|---|---:|
| 상단 조회조건 | pnlCondition (UsrConditionPanel, HidePanel) > usrLayoutControl2 | Top / Fill | 1113 x 75 | 11.6% |
| 하단 Grid | spdMain (FpSpread) | Fill | 1113 x 574 | 88.4% |

비율은 75 / (75 + 574), 574 / (75 + 574) 로 계산함.

## 2. 컨트롤 → React/Wijmo 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 컴포넌트 후보 | 비고 |
|---|---|---|---|---|---|
| cboDivision | UsrCombo | "Division*" (lblCombo1) | 113 x 20 | 단일 선택 콤보 | 필수 표시 |
| cboOperGroup | UsrCombo | "Operation Group*" (layoutControlItem1) | 102 x 20 | 단일 선택 콤보 | 필수 표시 |
| clbVersion | UsrCheckedList | "Version*" (layoutControlItem2) | 112 x 21 | 다중 선택 콤보 | 필수 표시 |
| dCalendar | UsrDateRangePicker3 | "Period*" (layoutControlItem6) | 210 x 22 | 기간 선택 | 필수 표시 |
| cboBucketType | UsrCombo | "Bucket" (lblBucket) | 164 x 20 | 단일 선택 콤보 | 값 DAILY, WEEKLY, WEEKLY_ISO, MONTHLY (코드 switch 기준) |
| txtItemId | UsrMultiLineEditor | "Model" (lblItemId) | 176 x 21 | 여러 줄 입력 | |
| btnItem_Id | UsrButton | 라벨 없음 (layoutControlItem4) | 37 x 23 | 버튼 + 모델 선택 팝업 | 팝업 종류 확인 필요 |
| clbElecType | UsrCheckedList | "Electrode" (layoutControlItem5) | 194 x 21 | 다중 선택 콤보 | Enabled 전환 (SetChangedControl 603, 607) |
| chkSum | UsrCheckBox | "Sum" (lciSum) | 127 x 20 | 체크박스 | 합계 컬럼 표시 |
| btnMeasure | UsrButton | 라벨 없음 (layoutControlItem3) | 39 x 25 | 버튼 + Measure 선택 팝업 | 팝업 종류 확인 필요 |
| usrButton1 | UsrButton | Text 없음 | 75 x 23 | 확인 필요 | parent 빈값 |
| spdMain | FpSpread | 시트 "Waterfall Shipment Plan" | 1113 x 574 | Wijmo FlexGrid | 헤더 3행 |
| emptySpaceItem1, 2, 4, 6 | EmptySpaceItem | - | 70x29, 70x26, 88x29, 255x26 | 배치 여백 | |

## 3. 시트별 Grid 컬럼

### 3-1. Waterfall Shipment Plan 고정 컬럼

grid_effective.csv 와 InitSpread 하드코딩 기준. 표시 열의 81 은 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 를, EE 는 EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 를 가리킴.

| 순서 | 필드 | 헤더 원문 | 유형 | 폭 | 정렬 | 81 표시 | EE 표시 | 근거 |
|---:|---|---|---|---:|---|---|---|---|
| 1 | key_idx | KEY_IDX | Text | 60 | Left | 숨김 | 숨김 | InitSpread:255 |
| 2 | division_id | Division | Text | 40 | Center | 표시 | 표시 | 256 |
| 3 | operation_group_name | Operation Group | Text | 65 | Left | 표시 | 표시 | 257 |
| 4 | item_id | Model | Text | 103 | Left | 표시 | 표시 | 258 |
| 5 | nick_name | Nick Name | Text | 65 | Left | 표시 | 표시 | 259 |
| 6 | from_site_name | From Site | Text | 65 | Left | 표시 | 표시 | 260 |
| 7 | boh | BOH (From Site) | Num | 75 | Right | 표시 | 표시 | 261 |
| 8 | to_site_name | To Site | Text | 65 | Left | 표시 | 표시 | 262 |
| 9 | transport_mode | Trans Mode | Text | 40 | Left | 표시 | 표시 | 263 |
| 10 | lt_day | L/T(Day) | Text | 40 | Right | 표시 | 표시 | 264 |
| 11 | version_no | Version | Text | 100 | Left | 표시 | 표시 | 265 |
| 12 | measure_label | Measure | Text | 110 | Left | 표시 | 표시 | 266 |
| 13 | measure | Measure | Text | 80 | Left | 숨김 | 숨김 | 267 |
| 14 | DIVISION_NAME | Division Name | Text | 60 | Left | 숨김 | 숨김 | 268 |
| 15 | operation_group | Operation Group | Text | 90 | Left | 숨김 | 숨김 | 269 |
| 16 | from_site | from_site | Text | 110 | Left | 숨김 | 숨김 | 270 |
| 17 | to_site | to_site | Text | 110 | Left | 숨김 | 숨김 | 271 |
| 18 | bod_id | BOD ID | Text | 110 | Right | 숨김 | 숨김 | 272 |
| 19 | measure_order_no | MEASURE_ORDER_NO | Text | 140 | Center | 숨김 | 숨김 | 273 |
| 20 | from_yyyymmdd | from_yyyymmdd | Text | 140 | Center | 숨김 | 숨김 | 274 |
| 21 | to_yyyymmdd | to_yyyymmdd | Text | 140 | Center | 숨김 | 숨김 | 275 |
| 22 | ELECTRODE_TYPE | Electrode Type | 메타 | - | - | 숨김 | 표시 | META, InitSpread_2:238, 244 |
| 23 | ORIGIN_FROM_DIVISION_ID | Origin From Div | 메타 | - | - | 숨김 | 표시 | META, 239, 245 |
| 24 | ORIGIN_TO_DIVISION_ID | Origin To Div | 메타 | - | - | 숨김 | 표시 | META, 240, 246 |

순서 22~24 의 폭, 정렬, 위치는 SCM_MST_SHEET_COLUMNS 메타 값으로 정해짐. 값은 Fact Pack에 없어 확인 필요.

| division 묶음 | grid_effective 컬럼 수 | 화면 표시 고정 컬럼 |
|---|---:|---:|
| 81 계열 8개 | 21 | 11 |
| EE 계열 6개 | 24 | 14 |

### 3-2. 날짜 컬럼 (DB루프)

| Bucket | 메서드 | 컬럼 | 헤더 0행 | 헤더 1행 | 헤더 2행 | 표시 |
|---|---|---|---|---|---|---|
| WEEKLY_ISO | InitSpreadDateColumnISO:344 | GetSpdTitle 행마다 Num, 폭 100 | MMDD_LABEL_NAME | COLUMN_LABEL_NAME | "SUM" | SetSpreadColumn:554 isWeeklyISO |
| DAILY, WEEKLY, MONTHLY | InitSpreadDateColumnNotISO:413, 421 | COLUMN_NAME 에 "B_" 포함 시 Text 폭 0 숨김, 그 외 Num 폭 70 | LARGE_CLASS_LABEL_NAME 병합, "SUM" | SMALL_CLASS_LABEL_NAME 병합, "SUM" | "SUM" | SetSpreadColumn:524~566 |

NotISO 날짜 컬럼 글자색: DAY_CODE "SAT" 파랑, "SUN" 빨강 (427).

### 3-3. Bucket, Sum 표시 규칙

| Bucket | 일 컬럼 | 주 컬럼 | 월 컬럼 |
|---|---|---|---|
| DAILY | 표시 | 표시 또는 chkSum.Checked (524, 529 중복) | chkSum.Checked |
| WEEKLY | 숨김 | 표시 | chkSum.Checked |
| WEEKLY_ISO | isWeeklyISO 값 | isWeeklyISO 값 | isWeeklyISO 값 |
| MONTHLY | 숨김 | 숨김 | 표시 |

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 설명 |
|---|---|---|
| Waterfall Shipment Plan | META+코드연결 | CreateSpread:212 AddSheet 로 시트 생성, InitSpread_2:226 SetSheetHeaderColumn 으로 메타 컬럼 생성, InitSpread:255~275 하드코딩 컬럼 정의 |
| CELL (SCM_MST_SHEET_MEASURE) | 메타 5행 | 화면 코드 참조 미추출. btnMeasure 연결 확인 필요 |
| ELECTRODE (SCM_MST_SHEET_MEASURE) | 메타 8행 | 화면 코드 참조 미추출. btnMeasure 연결 확인 필요 |

시트는 1개이며 상세 Grid, 팝업 Grid 연결 없음. SpdMain_CellDoubleClick 동작은 확인 필요.

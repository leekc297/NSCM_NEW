# SCP0010 화면 구성 요소 매핑

## 1. 조회 조건 컨트롤 → React/Wijmo

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 컴포넌트 후보 | 비고 |
|---|---|---|---|---|---|
| cboDivision | UsrCombo | Division* | 193x20 | Wijmo ComboBox | 필수 표시 `*` 있음 |
| cboOperGroup | UsrCombo | Operation Group* | 105x20 | Wijmo ComboBox | LookupCommon 공통코드 |
| cboBucketType | UsrCombo | Bucket | 177x20 | Wijmo ComboBox | DM0003_GET_BUCKET_TYPE_CODE. 값 DAILY, WEEKLY, MONTHLY 코드에서 비교 |
| cboPlanDate | UsrCombo | Plan-date* | 183x20 | Wijmo ComboBox | |
| cboPlanType | UsrCombo | Plan-type* | 145x20 | Wijmo ComboBox | |
| cboPlanSeq | UsrCombo | Seq* | 185x20 | Wijmo ComboBox | |
| txtItemId | UsrMultiLineEditor | Model | 164x21 | 여러 줄 입력 (textarea 계열) | |
| btnItem_Id | UsrButton | 텍스트 원문 없음 | 39x25 | 버튼 | Model 옆 버튼, 동작 확인 필요 |
| clbFromSite | UsrCheckedList | From Site | 163x21 | Wijmo MultiSelect | |
| clbToSite | UsrCheckedList | To Site | 100x21 | Wijmo MultiSelect | |
| clbElecType | UsrCheckedList | Electrode | 151x21 | Wijmo MultiSelect | |
| dCalendar | UsrDateRangePicker3 | LayoutControlItem 라벨 확인 필요 | 210x22 | 기간 선택 (InputDate 2개) | layoutControlItem12, 13 속성 잘림 |
| btnW26 | UsrButton | W26 | 56x25 | 버튼 | GetDayRange |
| btnW52 | UsrButton | W52 | 56x25 | 버튼 | GetDayRange |
| btnWLast | UsrButton | W | 56x25 | 버튼 | GetDayRange |
| chkSum | UsrCheckBox | Sum | 89x20 | 체크박스 | 날짜 SUM 컬럼 표시 |
| chkAll | UsrCheckBox | ALL | 54x23 | 해당 없음 | Designer 1209 줄 Visible=false |
| btnMeasure | UsrButton | 텍스트 원문 없음 | 39x25 | 버튼 | InitSpread_2 재호출 |
| btnFix | UsrButton | Fix | 98x21 | 버튼 | |
| btnUnfix | UsrButton | Unfix | 98x21 | 버튼 | |
| btnNew | UsrButton | New | 98x21 | 버튼 | 감싼 layoutControlItem10 Text 원문 "layoutControlItem5" |
| usrButton1 | UsrButton | 텍스트 원문 없음 | 75x23 | 확인 필요 | 부모 컨트롤 없음 |
| spdMain | FpSpread | 시트 Shipment Plan SEMI | 확인 필요 | Wijmo FlexGrid | 부모 this |

## 2. 화면 배치

| 영역 | 컨트롤 | 속성 원문 | 배치 |
|---|---|---|---|
| 조회 조건 | pnlCondition (UsrConditionPanel) | Dock=Top, Size 1167x101, UsrPanelType=HidePanel | 상단 고정 높이 101 |
| 조회 조건 내부 | usrLayoutControl2 | Dock=Fill, Size 1167x101 | 조건 패널 채움 |
| 본문 | spdMain (FpSpread) | Dock 값 Fact Pack 에서 잘림 | 상단 패널 아래 Grid 1개. Dock 확인 필요 |

- SplitContainer 없음 (controls.csv 53건에 SplitContainer 유형 없음). 상하·좌우 분할 없음
- 조건 영역 LayoutControlItem 높이 25~29, 3행 구성(101 높이)으로 보임. 행 배치 좌표는 Fact Pack 에 없음. 확인 필요

## 3. 시트 Grid 컬럼: Shipment Plan SEMI

헤더: 3행 (CreateSpread:366, AddSheet 인자 3, 1, 20). 고정 컬럼은 ColumnHeaderSpan 으로 3행 병합함(437~457 줄).

### 3-1. 고정 컬럼 (grid_effective 기준)

| 순서(코드) | 필드 | 헤더 원문 | 출처 | 폭 | 정렬 | 비EE 8개 division | EE 6개 division |
|---:|---|---|---|---:|---|---|---|
| 1 | key_idx | KEY_IDX | META + 코드 410 | 60 | Left | 숨김 | 숨김 |
| 2 | division_id | Division | META + 코드 411 | 40 | Center | 표시 | 표시 |
| 3 | OPERATION_GROUP_DESC | Operation Group | META + 코드 412 | 65 | Left | 표시 | 표시 |
| 4 | item_id | Model | META + 코드 413 | 103 | Left | 표시 | 표시 |
| 5 | nick_name | Nick Name | META + 코드 414 | 65 | Left | 표시 | 표시 |
| 6 | FROM_SITE_DESCRIPTION | From Site | META + 코드 416 | 75 | Left | 표시 | 표시 |
| 7 | boh | BOH (From Site) | META + 코드 417 (Num) | 75 | Right | 표시 | 표시 |
| 8 | T0_SITE_DESCRIPTION | To Site | META + 코드 418 | 65 | Left, 굵게 | 표시 | 표시 |
| 9 | transport_mode | Trans Mode | META + 코드 419 | 40 | Left, 굵게 | 표시 | 표시 |
| 10 | lt_day | L/T(Day) | META + 코드 420 | 40 | Right | 표시 | 표시 |
| 11 | measure_label | Measure | META + 코드 422 | 110 | Left | 표시 | 표시 |
| 12 | measure | Measure | META + 코드 423 | 80 | Left | 숨김 | 숨김 |
| 13 | division_name | Division Name (메타 라벨 Div Name) | META + 코드 424 | 60 | Left | 숨김 | 숨김 |
| 14 | operation_group | Operation Group | META + 코드 425 | 90 | Left | 숨김 | 숨김 |
| 15 | from_site | from_site | META + 코드 426 | 110 | Left | 숨김 | 숨김 |
| 16 | to_site | to_site | META + 코드 428 | 110 | Left | 숨김 | 숨김 |
| 17 | bod_id | BOD ID | META + 코드 429 | 110 | Right | 숨김 | 숨김 |
| 18 | measure_order_no | MEASURE_ORDER_NO | META + 코드 430 | 140 | Center | 숨김 | 숨김 |
| 19 | SHIP_FROZEN | SHIP_FROZEN | META + 코드 431 (Date) | 90 | Left | 숨김 | 숨김 |
| 20 | from_yyyymmdd | from_yyyymmdd | META + 코드 432 | 140 | Center | 숨김 | 숨김 |
| 21 | to_yyyymmdd | to_yyyymmdd | META + 코드 434 | 140 | Center | 숨김 | 숨김 |
| 메타 | ELECTRODE_TYPE | Electrode Type | META 기본 | 메타 | 메타 | 숨김 (393 줄) | 표시 (399 줄) |
| 메타 | ORIGIN_FROM_DIVISION_ID | Origin From Div | META 기본 | 메타 | 메타 | 숨김 (394 줄) | 표시 (400 줄) |
| 메타 | ORIGIN_TO_DIVISION_ID | Origin To Div | META 기본 | 메타 | 메타 | 숨김 (395 줄) | 표시 (401 줄) |
| 메타 | BOD_FROM_YYYYMMDD | BOD_FROM_YYYYMMDD | META | 메타 | 메타 | 숨김 | 숨김 |
| 메타 | BOD_TO_YYYYMMDD | BOD_TO_YYYYMMDD | META | 메타 | 메타 | 숨김 | 숨김 |
| 메타 | Dept_Day | Dept_Day | META | 메타 | 메타 | 숨김 | 숨김 |

- 비EE 8개: 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82. EE 6개: EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC
- grid_effective 집계 21/24 는 코드 bVisible=false 11건 포함 수. 보이는 고정 컬럼은 비EE 10건, EE 13건임
- 메타 컬럼 폭, 정렬은 SCM_MST_SHEET_COLUMNS 원문 확인 필요

### 3-2. 날짜 컬럼 (DB 루프)

| 규칙 | 근거 |
|---|---|
| SCP0009_GET_SHEET_CALENDAR_3SPAN 결과 행마다 1컬럼 | InitSpreadDateColumn:502, 507 |
| 컬럼명에 `B_` 포함 → Text, 폭 0, 숨김 | 502 줄 |
| 그 외 → Num, 폭 70, 표시 | 507 줄 |
| DAY_CODE SAT 글자색 Blue, SUN 글자색 Red | 512 줄 |
| 헤더 0행 = LARGE_CLASS_LABEL_NAME 병합, 1행 = SMALL_CLASS_LABEL_NAME 병합, 2행 = COLUMN_LABEL_NAME | 519~548 줄 |
| 대·소분류 시작 컬럼에 SUM 헤더 | 520, 526, 535, 546, 548 줄 |
| 컬럼 태그 D_, W_, M_ 와 cboBucketType, chkSum 값으로 표시 결정 | SetSpreadColumn:658~690 |

### 3-3. Measure 메타 (SCM_MST_SHEET_MEASURE)

| 시트 | 필수 | 선택 | 대상 division |
|---|---:|---:|---|
| CELL | 3 | 2 | 14개 division 같음 |
| ELECTRODE | 6 | 2 | 14개 division 같음 |

- Measure 이름 원문은 dbmeta_dbo_SCM_MST_SHEET_MEASURE.csv 13행 확인 필요

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 설명 |
|---|---|---|
| Shipment Plan SEMI | META+코드연결 | 메타 시트를 코드가 AddSheet(366 줄), InitSheet(377, 407 줄)로 사용함. 메타 13행과 코드 하드코딩 20건, 날짜 DB 루프를 합쳐 컬럼을 만듦 |

- SP 실행 결과와 매칭되는 시트 없음 (grid 단계 미실행 또는 시트명 불일치). SP 결과 컬럼과 대조 확인 필요

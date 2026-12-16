# SCP0016 Web 컴포넌트 매핑

## 1. 컨트롤 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | Size | TO-BE 후보 |
|---|---|---|---|---|
| cboBizType | UsrCombo | Operation Group* | 99x20 | 공용 콤보, 필수 |
| cboDivision | UsrCombo | Division* | 136x20 | 공용 콤보, 필수 |
| clbVersion | UsrCheckedList | Version* | 135x21 | Wijmo MultiSelect, 필수 |
| dCalendar | UsrDateRangePicker3 | Period* | 210x22 | 기간 From~To 컴포넌트, 필수 |
| cboBucketType | UsrCombo | Bucket | 161x20 | 공용 콤보 |
| clbElecType | UsrCheckedList | Electrode | 189x21 | Wijmo MultiSelect, 활성 전환 있음 |
| txtProject | UsrMultiLineEditor | Project | 100x21 | 여러 줄 입력 |
| btnProject | UsrButton | 없음 | 39x25 | 팝업 버튼, 결과를 txtProject 에 넣음 |
| txtItem_Id | UsrMultiLineEditor | Model | 122x21 | 여러 줄 입력 |
| btnItem_Id | UsrButton | 없음 | 39x25 | 팝업 버튼, 결과를 txtItem_Id 에 넣음 |
| chkSum | UsrCheckBox | Sum | 448x20 | 체크박스 |
| btnMeasure | UsrButton | 없음 | 39x25 | Measure 선택 버튼, 기능 확인 필요 |
| btnColumn | UsrButton | 없음 | 39x25 | 컬럼 설정 버튼, 기능 확인 필요 |
| usrButton1 | UsrButton | 없음 | 75x23 | parent 없음, 배치 확인 필요 |
| spdMain | FpSpread | 없음 | 1129x554 | Wijmo FlexGrid |

- 라벨 뒤 `*` 표시 4개: Operation Group, Division, Version, Period

## 2. 화면 배치

| 영역 | 컨트롤 | Dock | 높이 | 비율 |
|---|---|---|---:|---:|
| 상단 조회조건 | usrConditionPanel1 > usrLayoutControl2 | Top | 95 | 14.6% |
| 하단 Grid | spdMain | Fill | 554 | 85.4% |

- SplitContainer 없음. 상하 2단 구성임
- usrConditionPanel1 UsrPanelType = HidePanel
- 조회조건 폭 1129, layoutControlGroup2 1129x100

## 3. 시트별 Grid 컬럼

### Waterfall Shipment Plan

연결 규칙: META+코드연결. 메타 SCM_MST_SHEET_COLUMNS 28행, 헤더 3줄.

| 컬럼 | 라벨 | 구분 | 14개 division |
|---|---|---|---|
| biz_type | biz_type | META | 숨김 |
| biz_type_name | Operation Group | META | 필수 |
| bod_id | bod_id | META | 숨김 |
| boh | BOH (To Site) | META | 필수 |
| DEPT_NAME_KO | Team | META | 기본 |
| DIVISION_ID | Division | META | 필수 |
| ELECTRODE_TYPE | Electrode Type | META | 기본 |
| from_site | from_site | META | 숨김 |
| from_site_name | From Site | META | 필수 |
| incoterms | Incoterms | META | 필수 |
| item_id | Model | META | 필수 |
| ITEM_TYPE | Item Type | META | 기본 |
| KEY_IDX | KEY_IDX | META | 숨김 |
| lt_day | L/T(Day) | META | 필수 |
| measure | measure | META | 숨김 |
| measure_label | Measure | META | 필수 |
| measure_order_no | MEASURE_ORDER_NO | META | 숨김 |
| nick_name | Nick Name | META | 필수 |
| ORIGIN_FROM_DIVISION_ID | Origin From Div | META | 기본 |
| ORIGIN_TO_DIVISION_ID | Origin To Div | META | 기본 |
| project_code | Project Code | META | 필수 |
| PROJECT_NAME | Project | META | 기본 |
| PROJECT_OWNER | Project Owner | META | 기본 |
| to_site | to_site | META | 숨김 |
| to_site_name | To Site | META | 필수 |
| to_yyyymmdd | to_yyyymmdd | META | 숨김 |
| transport_mode | Trans Mode | META | 필수 |
| version_no | Version | META | 필수 |

- 표시 20개(필수 13, 기본 7), 숨김 8개
- 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 표시 컬럼 수 같음

### 날짜 컬럼 (코드 DB 루프)

| Bucket | 생성 메서드 | 컬럼 | 헤더 0줄 | 헤더 1줄 | 헤더 2줄 |
|---|---|---|---|---|---|
| WEEKLY_ISO | InitSpreadDateColumnISO | AddNumColumn, 너비 100 | MMDD_LABEL_NAME | COLUMN_LABEL_NAME | "SUM" |
| 그 외 | InitSpreadDateColumnNotISO | AddNumColumn, 너비 70 | LARGE_CLASS_LABEL_NAME 병합 | SMALL_CLASS_LABEL_NAME 병합 | "SUM" |
| 그 외, COLUMN_NAME 에 "B_" 포함 | InitSpreadDateColumnNotISO | AddTextColumn, 너비 0, 숨김 | 위와 같음 | 위와 같음 | 위와 같음 |

- 비 ISO 날짜 컬럼 글자색: DAY_CODE SAT 파랑, SUN 빨강
- 컬럼 목록 출처: SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, SCP0009_GET_SHEET_CALENDAR_3SPAN 결과

### Bucket별 표시 전환 (SetSpreadColumn)

| Bucket | Daily 컬럼 | Weekly 컬럼 | Monthly 컬럼 | Weekly ISO 컬럼 |
|---|---|---|---|---|
| DAILY | 표시 | 표시, 1240줄 조건과 겹침 확인 필요 | chkSum 값 | 확인 필요 |
| WEEKLY | 숨김 | 표시 | chkSum 값 | 확인 필요 |
| WEEKLY_ISO | isWeeklyISO 값 | isWeeklyISO 값 | isWeeklyISO 값 | 표시 |
| MONTHLY | 숨김 | 숨김 | 표시 | 확인 필요 |

## 4. 시트 연결 규칙

| 시트 | 연결 | 근거 |
|---|---|---|
| Waterfall Shipment Plan | META+코드연결 | CreateSpread:294 AddSheet, InitSpread_2:308 SetSheetHeaderColumn |
| Shipment Plan FG | 메타 SCM_MST_SHEET_MEASURE 8행. 코드 시트명 참조 없음 | btnMeasure 연결 여부 확인 필요 |

- 시트 1개, 탭 없음
- 컬럼 헤더 스타일: 정렬 General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced (Designer.cs:861~864)

# SCP0017 화면 컴포넌트 매핑

## 1. 조회조건 컨트롤 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 후보 |
|---|---|---|---|---|
| cboDivision | UsrCombo | Division* | 193x20 | Wijmo ComboBox, 필수 |
| cboOperationGroup | UsrCombo | Operation Group* | 155x20 | Wijmo ComboBox, 필수 |
| clbPlantSite | UsrCheckedList | Plant Site | 184x21 | Wijmo MultiSelect |
| clbVersion | UsrCheckedList | Version* | 192x21 | Wijmo MultiSelect, 필수 |
| txtNickName | TextBox | Nick Name | 116x25 | input text |
| dCalendar | UsrDateRangePicker3 | Period* | 210x22 | 기간 선택(From, To), 필수 |
| cboBucketType | UsrCombo | Bucket | 198x20 | Wijmo ComboBox. 값 DAILY, WEEKLY, WEEKLY_ISO, MONTHLY(코드 분기 기준) |
| cboElectrode | UsrCheckedList | Electrode | 147x21 | Wijmo MultiSelect |
| clbLine | UsrCheckedList2 | Line  | 157x21 | Wijmo MultiSelect |
| txtModelId | UsrMultiLineEditor | Model | 141x21 | 여러 줄 입력 |
| txtItemId | UsrMultiLineEditor | Material | 252x21 | 여러 줄 입력 |
| btnItemId | UsrButton | 라벨 없음(layoutControlItem2) | 39x25 | 버튼. 동작 확인 필요 |
| btnMeasure | UsrButton | layoutControlItem10(LayoutControlItem14 Text 원문) | 39x25 | 버튼 |
| btnColumn | UsrButton | 확인 필요 | 39x25 | 버튼 |
| clbUOM | UsrCheckedList | 확인 필요(lciUOM) | 60x21 | Wijmo MultiSelect |
| chkGap | UsrCheckBox | Gap | 47x20 | Designer Visible false, Checked true |
| chkALL | UsrCheckBox | ALL | 51x20 | Designer Visible false |
| chkSum | UsrCheckBox | Sum | 54x20 | Designer Visible false, Checked true |
| usrButton1 | UsrButton | 없음 | 75x23 | 부모 없음. 사용 확인 필요 |

btnColumn, clbUOM, chkGap, chkALL, chkSum과 layoutControlItem4, layoutControlItem10, layoutControlItem12, layoutControlItem6, lciUOM 연결은 props.csv 잘린 구간이라 확인 필요.

## 2. 화면 배치

| 영역 | 컨트롤 | 속성 |
|---|---|---|
| 상단 조회조건 | usrConditionPanel1 | Dock Top, 1584x81, HidePanel |
| 조회조건 내부 | usrLayoutControl2 | Dock Fill, 1584x81. layoutControlGroup2 1584x88 |
| 본문 | spdMain | 부모 this. Dock 값 확인 필요 |

SplitContainer는 controls.csv 50건 중 0건임. 상/하, 좌/우 분할 없음. 조회조건 영역은 항목 높이 29 기준 2줄(emptySpaceItem 높이 58)임.

## 3. 시트별 Grid 컬럼

### 3-1. MODEL (META+코드연결)

헤더 3행(SetSheetHeaderColumn 인자 3). 고정 컬럼 뒤에 날짜 컬럼을 붙임.

| 컬럼 | 라벨 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC |
|---|---|---|---|
| DIVISION_ID | Div | 기본 | 기본 |
| ORIGIN_DIVISION_ID | Origin Div | 기본 → 숨김(InitSpread:632) | 기본 → 표시(InitSpread:637) |
| ELECTRODE_TYPE | Electrode Type | 기본 → 숨김(InitSpread:633) | 기본 → 표시(InitSpread:638) |
| VERSION_NO | Version | 기본 | 기본 |
| OPERATION_GROUP_NAME | Operation Group | 기본 | 기본 |
| SCM_SITE_DESCRIPTION | Plant Site | 기본 | 기본 |
| LINE_ID | Line | 기본 | 기본 |
| MODEL_ID | Model | 기본 | 기본 |
| ITEM_ID | Material | 기본 | 기본 |
| NICK_NAME | Nick Name | 기본 | 기본 |
| UOM | Unit | 기본 | 기본 |
| MEASURE_NAME | Measure | 필수 | 필수 |
| CELL_NICKNAME | Cell Nickname | 선택 | 선택 |
| PRODUCT_LEVEL1 | Product Level1 | 선택 | 선택 |
| PRODUCT_LEVEL2 | Product Level2 | 선택 | 선택 |
| PRODUCT_LEVEL3 | Product Level3 | 선택 | 선택 |
| BOH, DIVISION_NAME, FROM_YYYYMMDD, KEY_IDX, MEASURE, OPERATION_GROUP, OPERATION_ID, SCM_SITE_ID, TO_YYYYMMDD | 원문 라벨 | 숨김 9건 | 숨김 9건 |

컬럼 순서는 grid_effective.csv 알파벳 순이라 실제 순서는 SCM_MST_SHEET_COLUMNS SORT_ORDER_NO 확인 필요. 표시 컬럼 수 EE 외 10, EE 12.

날짜 컬럼(DB 루프):

| 구분 | 메서드:줄 | 헤더 0행 | 헤더 1행 | 헤더 2행 | 폭 |
|---|---|---|---|---|---:|
| WEEKLY_ISO | InitSpreadDateColumnISO:747~755 | MMDD_LABEL_NAME | COLUMN_LABEL_NAME | "SUM" | 100 |
| 그 외 Bucket | InitSpreadDateColumnNotISO:823~864 | LARGE_CLASS_LABEL_NAME 병합 | SMALL_CLASS_LABEL_NAME 병합 | "SUM" | 70 |

NotISO 날짜 컬럼은 DAY_CODE SAT 파랑, SUN 빨강 글자색임. COLUMN_NAME에 "B_"가 1번째 자리 뒤에 있는 행은 AddNumColumn 분기에서 빠짐. 그 행 처리 확인 필요.

Bucket별 날짜, 합계 컬럼 표시(SetSpreadColumn):

| Bucket | 줄 | 조건 | Visible |
|---|---:|---|---|
| DAILY | 1175 | isDaily 또는 isWeekly | true |
| DAILY | 1180 | isMonthly 또는 isWeekly | chkSum.Checked |
| WEEKLY | 1189 | isDaily | false |
| WEEKLY | 1193 | isWeekly | true |
| WEEKLY | 1198 | isMonthly | chkSum.Checked |
| WEEKLY_ISO | 1205 | 전체 | isWeeklyISO |
| MONTHLY | 1211 | 전체 | isMonthly |

DAILY 1175, 1180줄 조건에 isWeekly가 겹침. 적용 순서 확인 필요.

### 3-2. LINE (메타 정의만, 코드 미참조)

| 컬럼 | 라벨 | 전 division |
|---|---|---|
| DIVISION_ID | Div | 기본 |
| ORIGIN_DIVISION_ID | Origin Div | 기본 |
| ELECTRODE_TYPE | Electrode Type | 기본 |
| OPERATION_GROUP_NAME | Operation Group | 기본 |
| OPERATION_ID | Operation | 기본 |
| SCM_SITE_DESCRIPTION | Plant Site | 기본 |
| LINE_ID | Line | 기본 |
| MODEL_ID | Model | 기본 |
| ITEM_ID | Material | 기본 |
| NICK_NAME | Nick Name | 기본 |
| UOM | Unit | 기본 |
| MEASURE_NAME | Measure | 기본 |
| DIVISION_NAME, LINE_NAME, MEASURE, OPERATION_GROUP, SCM_SITE_ID, VERSION_NO | 원문 라벨 | 숨김 6건 |

표시 컬럼 수 14개 division 12건 동일. 코드에서 LINE 시트를 AddSheet 하지 않음.

## 4. 시트 연결 규칙

| 시트 | 규칙 | 근거 |
|---|---|---|
| MODEL | META+코드연결 | CreateSpread:541 AddSheet MODEL, InitSpread:620 조건 SheetName == "MODEL" |
| LINE | 메타 정의만, 코드 미참조 | SCM_MST_SHEET_COLUMNS LINE 12/0, SCM_MST_SHEET_MEASURE LINE 3/0. 코드 시트 생성 0건 |

chkSum_CheckedChanged:1095, 1101과 FindData_Line:1535가 siLine을 쓰지만 spdLine 컨트롤은 controls.csv에 없음. LINE 시트 사용 여부 확인 필요.

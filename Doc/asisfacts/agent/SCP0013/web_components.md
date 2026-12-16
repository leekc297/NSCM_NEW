# SCP0013 화면 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑 (본 화면)

| 컨트롤 | AS-IS 유형 | 라벨/Text 원문 | 크기 | TO-BE 컴포넌트 | 비고 |
|---|---|---|---|---|---|
| cboDivision | UsrCombo | Division* | 165×20 | Wijmo ComboBox | 필수 표시 |
| cboOperationGroup | UsrCombo | Operation Group* | 94×20 | Wijmo ComboBox | 필수 표시 |
| cboPlanDate | UsrCombo | 확인 필요 (LayoutItem PlanDate) | 153×20 | Wijmo ComboBox | props.csv 잘림 |
| cboPlanType | UsrCombo | 확인 필요 (LayoutItem PlanType) | 134×20 | Wijmo ComboBox | props.csv 잘림 |
| cboPlanSeq | UsrCombo | 확인 필요 (LayoutItem SEQ) | 150×20 | Wijmo ComboBox | props.csv 잘림 |
| cboBucketType | UsrCombo | 확인 필요 (LayoutItem lblBucket) | 90×20 | Wijmo ComboBox | 값 DAILY/WEEKLY/MONTHLY |
| cboCellTypeGr | UsrCheckedList | Cell Type Gr | 134×21 | Wijmo MultiSelect | 변경 시 Line 목록 재조회 |
| cboElectrode | UsrCheckedList | Electrode | 100×21 | Wijmo MultiSelect | |
| clbPlantSite | UsrCheckedList2 | 확인 필요 | 161×21 | Wijmo MultiSelect | |
| clbLine | UsrCheckedList2 | 확인 필요 | 142×21 | Wijmo MultiSelect | |
| clbExtraSpec | UsrCheckedList2 | Extra Spec | 142×21 | Wijmo MultiSelect | |
| dCalendar | UsrDateRangePicker3 | 확인 필요 | 210×22 | Wijmo InputDate 2개(기간) | |
| txtItemId | UsrTextBox | 확인 필요 | 210×23 | input text | btnItemId 와 짝 |
| btnItemId | UsrButton | 확인 필요 | 39×23 | 버튼 | |
| txtModel | UsrTextBox | 확인 필요 (LayoutItem layModel) | 168×23 | input text | |
| txtNickName | TextBox | 확인 필요 | 109×23 | input text | |
| chkAll | UsrCheckBox | ALL | 59×23 | checkbox | LayoutItem lbChkAll |
| chkSum | UsrCheckBox | Sum | 59×21 | checkbox | Checked true, Visible false |
| chkLineAssign | UsrCheckBox | Line Assign | 141×23 | checkbox | Checked true, Visible false |
| btnW26 | UsrButton | W26 | 56×21 | 버튼 | |
| btnW52 | UsrButton | W52 | 56×21 | 버튼 | |
| btnWLast | UsrButton | W | 56×21 | 버튼 | |
| btnLoad | UsrButton | Load% | 80×21 | 버튼 | |
| btnFix | UsrButton | Fix | 48×23 | 버튼 | |
| btnUnfix | UsrButton | Unfix | 80×23 | 버튼 | |
| btnNew | UsrButton | NEW | 68×23 | 버튼 | |
| btnMeasure | UsrButton | 확인 필요 | 39×25 | 버튼 | |
| usrButton1 | UsrButton | 확인 필요 | 75×23 | 확인 필요 | 부모 없음, 사용 여부 확인 필요 |
| spdMain | FpSpread | 시트 Line | 확인 필요 | Wijmo FlexGrid | 헤더 3행, 병합 |
| FindButton, SaveButton | 프레임워크 버튼 | 조회, 저장 | | 공통 버튼 영역 | |

## 2. 컨트롤 매핑 (팝업 SCP0013_ProductionPlanLineLoadPopup)

| 컨트롤 | AS-IS 유형 | Text 원문 | 크기 | TO-BE 컴포넌트 |
|---|---|---|---|---|
| this | Form | Line Load(%) Popup | | 모달 팝업 |
| baseInfoLbl | EmptySpaceItem | lblTxt (InitControls:131 에서 설정) | 619×32 | 안내 텍스트 |
| btnButtonList | UsrButtonList | 확인 필요 | 185×28 | 버튼 묶음 |
| spdMain | FpSpread | 시트 LinLoad | 1199×561 | Wijmo FlexGrid |

## 3. 화면 배치

props.csv 에 SplitContainer 없음. 상하 배치는 Dock 값으로 정함.

| 화면 | 영역 | Dock | Size | 비율 |
|---|---|---|---|---|
| 본 화면 | usrConditionPanel1 (조회조건, HidePanel) | Top | 1336×97 | 높이 97px 고정 |
| 본 화면 | spdMain | 확인 필요 (부모 this) | 확인 필요 | 나머지 영역 |
| 팝업 | usrConditionPanel1 (HidePanel) | Top | 1199×52 | 52 / 613 = 8.5% |
| 팝업 | spdMain | Fill | 1199×561 | 561 / 613 = 91.5% |

조회조건 LayoutControlItem 크기(props.csv 확인분): Division 220×25, Operation Group* 201×25, Cell Type Gr 209×25, Electrode 161×25, Extra Spec 161×25, W26·W52·W 버튼 칸 60×25. 나머지 항목 위치는 props.csv 잘림, 확인 필요.

## 4. 시트별 Grid 컬럼

### 4-1. Line (본 화면, META+코드연결)

메타 컬럼 (SCM_MST_SHEET_COLUMNS, grid_effective 기준):

| 컬럼 | 라벨 | 메타 | 코드 변경 | 40 | 81·81_HD·81_HG·81_HM·81_ST·81_UC·82 | EE·EE_HD·EE_HG·EE_HM·EE_ST·EE_UC |
|---|---|---|---|---|---|---|
| DIVISION_ID | Div | 기본 | 없음 | 표시 | 표시 | 표시 |
| SCM_SITE_DESCRIPTION | Plant Site | 기본 | 없음 | 표시 | 표시 | 표시 |
| OPERATION_GROUP_NAME | Operation Group | 기본 | 없음 | 표시 | 표시 | 표시 |
| OPERATION_ID | Operation ID | 기본 | 없음 | 표시 | 표시 | 표시 |
| LINE_ID | Line | 기본 | 없음 | 표시 | 표시 | 표시 |
| ITEM_ID | Material | 기본 | 없음 | 표시 | 표시 | 표시 |
| MODEL_ID | Model | 기본 | SetColumnModelVisible 대상 여부 확인 필요 | 표시 | 표시 | 표시 |
| NICK_NAME | Nick Name | 기본 | 없음 | 표시 | 표시 | 표시 |
| MEASURE_NAME | Measure | 기본 | 없음 | 표시 | 표시 | 표시 |
| EXTRA_SPEC | Extra Spec | 기본 | 370: division == "40" | 표시 | 숨김 | 숨김 |
| CELL_TYPE_GROUP_CODE | Cell Type Gr | 기본 | 346, 348, 356 | 표시 | 숨김 | 숨김 |
| ORIGIN_DIVISION_ID | Origin Div | 기본 | 341, 354 | 숨김 | 숨김 | 표시 |
| ELECTRODE_TYPE | Electrode Type | 기본 | 342, 355 | 숨김 | 숨김 | 표시 |
| UNIT | Unit | 기본 | 343, 360, 365 | 숨김 | 숨김 | Operation Group "E" 일 때 표시 |
| CELL_ID | Cell Model | 기본 | 350, 361, 366 | 숨김 | 숨김 | Operation Group "E" 일 때 표시 |
| CP_KEY, DIVISION_NAME, FIX_KEY, FROM_YYYYMMDD, KEY_IDX, MEASURE, OPERATION_GROUP, PLAN_SEQ, PLAN_START_YYYYMMDD, PLAN_TYPE, SCM_SITE_ID, TO_YYYYMMDD | 컬럼명과 같거나 Div/Measure/Operation Group/Plant Site Id | 숨김 | 없음 | 숨김 | 숨김 | 숨김 |

division 열 값은 코드 분기 조건을 division 값에 대입한 결과임. division 변수 출처는 확인 필요. grid_effective 파서 집계는 40 = 12 (판단불가 5), 나머지 13개 = 11 (판단불가 5)임.

날짜 컬럼 (코드 DB 루프, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 결과):

| 조건 | API | 폭 | 표시 |
|---|---|---:|---|
| COLUMN_NAME 에 "B_" 포함 | AddTextColumn | 0 | 숨김 |
| 그 외 | AddNumColumn | 70 | 표시, SAT 파랑, SUN 빨강 |
| 태그 D_/W_/M_ | SetSpreadColumn | | cboBucketType, chkSum 으로 표시 (analysis.md 5장 표) |

헤더: 3행. 0행 LARGE_CLASS_LABEL_NAME 병합, 1행 SMALL_CLASS_LABEL_NAME 병합, "SUM" 헤더 병합 있음.

### 4-2. LinLoad (팝업, 코드 하드코딩 전용)

| 순서 | 헤더 | 필드 | 유형 | 폭 | 데이터 출처 | 병합 |
|---:|---|---|---|---:|---|---|
| 1 | Plant Site | SCM_SITE_ID | Combo | 150 | Data_SCP.Common(AllPlantSite) | Restricted |
| 2 | Building | FACTORY_NAME | Text | 160 | | Restricted |
| 3 | Operation | OPERATION_ID | Combo | 150 | LookupCommon SCP_PLAN_OPERATION | Restricted |
| 4 | Line | LINE_NAME | Text | 80 | | Restricted |
| 5~ | 날짜 컬럼 | DB 루프 | Num 70 / Text 0 | | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | |

정렬 Left/Center. 1~4 컬럼은 ColumnHeaderSpanRow(162~165)로 헤더 행 병합함. 날짜 컬럼은 D_ 숨김, W_ 표시, M_ 숨김이고 14개 division 차이 없음.

## 5. 시트 연결 규칙

| 시트 | 폼 | 규칙 | 연결 |
|---|---|---|---|
| Line | SCP0013_ProductionPlanLine | META+코드연결 | 메타 SCM_MST_SHEET_COLUMNS 27행, SCM_MST_SHEET_MEASURE 7행(LINE 6행 기본) |
| LinLoad | SCP0013_ProductionPlanLineLoadPopup | 코드 하드코딩 전용 | 메타 없음 |

Line → LinLoad 연결(btnLoad 클릭 시 팝업 호출, 넘기는 조건값)은 정적 연결 없음, 확인 필요. BtnLoad_Click 917, 931~933 줄에서 GetCheckedListValue 로 체크 목록 값을 읽음.

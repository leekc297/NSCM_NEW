# SCP0024 화면 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑

TO-BE 컴포넌트는 후보임. 공용 컴포넌트 이름은 reference 화면 DMF0004~0006 기준으로 확정 필요.

| AS-IS 컨트롤 | 유형 | 라벨 (원문) | 크기 | TO-BE 후보 | 비고 |
|---|---|---|---|---|---|
| cboDivision | UsrCombo | Division* | 216x20 | ComboBox | 필수. 변경 시 GetLastRange 호출 |
| cboOperationGroup | UsrCombo | Operation Group* | 148x20 | ComboBox | 필수 |
| clbPlantSite | UsrCheckedList | Plant Site | 210x21 | MultiSelect | |
| clbLine | UsrCheckedList | Line | 224x21 | MultiSelect | |
| cboBucketType | UsrCombo | Bucket | 202x20 | ComboBox | 항목 DM0003_GET_BUCKET_TYPE_CODE. 값 DAILY, WEEKLY, MONTHLY |
| txtItemId | UsrMultiLineEditor | Material | 171x21 | 여러 줄 입력 | |
| btnItemId | UsrButton | (Text 없음) | 39x25 | 버튼 | txtItemId 에 값 채움. 팝업 여부 확인 필요 |
| cboElectrode | UsrCheckedList | Electrode | 133x21 | MultiSelect | Enabled 전환 있음 (836, 840) |
| chkSum | UsrCheckBox | Sum | 109x20 | CheckBox | Designer true, DefineProperty false |
| dCalendar | UsrDateRangePicker3 | Period* | 210x22 | 시작일, 종료일 InputDate 2개 | 필수 |
| btnW26 | UsrButton | W26 | 56x25 | 버튼 | 기간 설정 |
| btnW52 | UsrButton | W52 | 56x25 | 버튼 | 기간 설정 |
| btnWLast | UsrButton | W (실행 시 "W" + dailyPlanPeriod) | 56x25 | 버튼 | 라벨이 division 에 따라 바뀜 |
| btnUnfix | UsrButton | Unfix | 98x25 | 버튼 | 저장 동작 |
| usrButton1 | UsrButton | (Text 없음) | 75x23 | 없음 | 부모 없음. 표시 여부 확인 필요 |
| spdMain / spdMain_Sheet1 | FpSpread / SheetView | | 1294x579 | FlexGrid | Model 시트 |
| usrConditionPanel1 | UsrConditionPanel | | 1294x70 | 조회 조건 영역 | HidePanel 유형 |

## 2. 화면 배치

| 영역 | 컨트롤 | Dock | 크기 | 높이 비율 |
|---|---|---|---|---:|
| 상단 조회 조건 | usrConditionPanel1 > usrLayoutControl2 | Top / Fill | 1294x70 | 10.8% |
| 하단 Grid | spdMain | Fill | 1294x579 | 89.2% |

- SplitContainer 없음. 상하 2단 고정 배치임.
- 조건 영역 LayoutControlItem 높이는 25, 29 두 종류로 2줄 배치임. 항목 좌우 순서는 Location 미추출로 확인 필요.

## 3. 시트별 Grid 컬럼

### 3-1. Model 시트 고정 컬럼 (SCM_MST_SHEET_COLUMNS 12행)

| 컬럼 | 라벨 | 출처 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC |
|---|---|---|---|---|
| DIVISION_ID | Division | META | 표시 | 표시 |
| OPERATION_GROUP | Operation Group | META | 숨김 | 숨김 |
| OPERATION_GROUP_NAME | Operation Group | META | 표시 | 표시 |
| SCM_SITE_ID | Plant Site | META | 숨김 | 숨김 |
| SCM_SITE_DESCRIPTION | Plant Site | META | 표시 | 표시 |
| LINE_ID | Line | META | 표시 | 표시 |
| ITEM_ID | Material | META | 표시 | 표시 |
| NICK_NAME | Nick Name | META | 표시 | 표시 |
| OPERATION_ID | Operation ID | META | 표시 | 표시 |
| ORIGIN_DIVISION_ID | Origin Div | META + 코드 | 숨김 (InitSpread:475) | 표시 (InitSpread:480) |
| ELECTRODE_TYPE | Electrode Type | META + 코드 | 숨김 (InitSpread:476) | 표시 (InitSpread:481) |
| MEASURE | Measure | META | 표시 | 표시 |
| 표시 컬럼 수 | | | 8 | 10 |

- 컬럼 순서는 SORT_ORDER_NO 기준이며 값은 확인 필요.
- 컬럼 폭, 정렬, 고정 여부는 메타 COLUMN_WIDTH, HORIZONTAL_ALIGN_CODE, FIXED_FLAG 값 확인 필요.
- MEASURE 값 목록은 SCM_MST_SHEET_MEASURE PRODUCTION_PLAN_FIX 시트 2행 확인 필요.

### 3-2. Model 시트 날짜 컬럼 (코드 DB 루프)

| 규칙 | 줄 | TO-BE 반영 |
|---|---:|---|
| SCP0009_GET_SHEET_CALENDAR_3SPAN 결과 행마다 컬럼 1개 추가 | 520, 524 | 조회 응답의 컬럼 목록으로 동적 생성 |
| COLUMN_NAME 에 "B_" 포함 (0번째 자리 제외) → 폭 0, 숨김 | 520 | 숨김 컬럼 |
| 그 외 폭 70 | 524 | 폭 70 |
| DAY_CODE SAT 파란색, SUN 빨간색 | 528 | 헤더 글자색 |
| 헤더 3행: LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME, COLUMN_LABEL_NAME 병합, 그룹별 "SUM" | 535~564 | columnHeaders 3행 병합 |
| Bucket, Sum 체크에 따른 D_, W_, M_ 표시 전환 | 719~751 | analysis.md 6-3 표 그대로 |

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 내용 |
|---|---|---|
| Model | META+코드연결 | AddSheet(CreateSpread:449)로 만든 시트에 SetSheetHeaderColumn(InitSpread:465)이 메타 컬럼을 넣고 InitSpreadDateColumn 이 날짜 컬럼을 덧붙임 |
| PRODUCTION_PLAN_FIX | SCM_MST_SHEET_MEASURE 2행 | Model 시트 MEASURE 값 정의로 추정되나 연결 코드 미추출. 확인 필요 |

- 시트 간 마스터-디테일 연결 없음 (시트 1개).

# SCP0019 화면 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | 초기 상태 | TO-BE 후보 |
|---|---|---|---|---|---|
| cboDivision | UsrCombo | Division* | 196x20 | 필수 표시(*) | ComboBox (단일 선택) |
| dCalendar | UsrDateRangePicker3 | Period* | 210x22 | 필수 표시(*) | 기간 선택 (From~To) |
| clbPlantSite | UsrCheckedList | Plant Site | 159x21 | - | MultiSelect |
| clbBuilding | UsrCheckedList | Building | 100x21 | Visible false | MultiSelect (숨김) |
| clbOperation | UsrCheckedList | Operation | 247x21 | - | MultiSelect |
| clbLine | UsrCheckedList | Line | 220x21 | - | MultiSelect |
| cboBucketType | UsrCombo | Bucket | 235x20 | - | ComboBox |
| chkSum | UsrCheckBox | Sum | 192x20 | Visible false, Checked false | CheckBox (숨김) |
| cboDayWeek | UsrCombo | Day of the week | 149x20 | - | ComboBox |
| txtInpuValue | TextBox | Input Value | 178x20 | CboDayWeek 변경 시 Enabled 전환 | InputNumber 후보. 입력 형식 확인 필요 |
| btnInput | UsrButton | Input | 77x20 | - | Button |
| usrButton1 | UsrButton | Text 없음 | 75x23 | 부모 없음 | 확인 필요 |
| spdMain | FpSpread | - | 1192x553 | Dock Fill | Wijmo FlexGrid |
| usrConditionPanel1 | UsrConditionPanel | - | 1192x96 | Dock Top, HidePanel | 조회조건 영역 |

## 2. 화면 배치

- SplitContainer 없음
- usrConditionPanel1 Dock Top 높이 96, spdMain Dock Fill 높이 553
- 상/하 비율 96 : 553 (14.8% : 85.2%)
- 조회조건 영역 안 usrLayoutControl2(1192x96) 가 컨트롤 11개 배치함

## 3. 시트별 Grid 컬럼

### 3-1. Working Time (메타 SCM_MST_SHEET_COLUMNS, 연결 규칙 META+코드연결)

| 순서 | 컬럼 | 라벨 | 출처 | 표시 (14개 division 공통) |
|---:|---|---|---|---|
| 1 | DIVISION_ID | Division | META | 표시 |
| 2 | DIVISION_NAME | Division | META | 숨김 |
| 3 | PLANT_SITE_ID | PLANT_SITE_ID | META | 숨김 |
| 4 | PLANT_SITE_NAME | Plant Site | META | 표시 |
| 5 | FACTORY_ID | FACTORY_ID | META | 숨김 |
| 6 | FACTORY_NAME | Building | META | 표시 |
| 7 | OPERATION_ID | OPERATION_ID | META | 숨김 |
| 8 | OPERATION_NAME | Operation | META | 표시 |
| 9 | LINE_ID | Line Code | META | 표시 |
| 10 | LINE_NAME | Line | META | 표시 |
| 11 | MEASURE | Measure | META | 표시 |
| 12 | WORKING_TIME_DEFAULT | Working Time Default | META | 표시 |
| 13 | LAST_INPUT_DATE | Last Input Date | META | 표시 |
| 14 | OSP_YN | OSP_YN | META | 표시 |
| 15~ | COLUMN_NAME (SCP0009_GET_SHEET_CALENDAR_3SPAN 결과) | COLUMN_LABEL_NAME | DB루프 | Bucket, Sum 기준 표시 전환 |

- 순서 1~14 는 grid_effective.csv 행 순서와 다름. 메타 SORT_ORDER_NO 값 확인 필요
- 날짜 컬럼은 OSP_YN 다음부터 추가함 (InitSpread:286)
- 날짜 컬럼: 숫자형, 폭 70, SAT 글자 파랑, SUN 글자 빨강
- 컬럼 헤더 3행. 0행 LARGE_CLASS_LABEL_NAME 병합, 1행 SMALL_CLASS_LABEL_NAME 병합
- 헤더 셀 NoteIndicatorColor Red, 정렬 General (Designer.cs:755~758)

### 3-2. 날짜 컬럼 표시 규칙 (SetSpreadColumn)

| Bucket | D_ | W_ | M_ |
|---|---|---|---|
| DAILY | 표시 | Sum 체크 값 (530 표시 후 535 재설정, 원문 확인 필요) | Sum 체크 값 |
| WEEKLY | 숨김 | 표시 | Sum 체크 값 |
| MONTHLY | 숨김 | 숨김 | 표시 |

### 3-3. division별 표시 차이

| 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Working Time | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 |

- division 분기 코드 0건. 차이 없음

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 근거 |
|---|---|---|
| Working Time | META+코드연결 | CreateSpread:229 AddSheet, InitSpread:248 SheetName 비교 후 SetSheetHeaderColumn:283 |

- 시트 1개. 마스터-디테일 연결 없음

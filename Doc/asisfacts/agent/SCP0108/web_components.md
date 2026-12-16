# SCP0108 화면 컴포넌트 매핑

## 1. 화면 배치

| 영역 | 컨트롤 | Dock | Size | 세로 비율 |
|---|---|---|---|---:|
| 상단 조회조건 | usrConditionPanel1 (HidePanel) | Top | 1346×110 | 19.2% |
| 하단 Grid | spdMain | Fill | 1346×464 | 80.8% |

- SplitContainer 없음. Orientation, SplitterDistance 추출값 없음
- 비율은 110 / 574, 464 / 574 로 계산함
- 조회조건 레이아웃 usrLayoutControl2 1346×110, layoutControlGroup2 1346×116
- usrLayoutControl1(657×184, Dock Fill) 배치 위치 확인 필요

## 2. 컨트롤 → React/Wijmo 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | LayoutControlItem | Size | TO-BE 컴포넌트 후보 | 비고 |
|---|---|---|---|---|---|---|
| cboDivision | UsrCombo | 확인 필요 | Division | 148×20 | Wijmo ComboBox | 변경 시 헤더 갱신 |
| cboVersion | UsrCombo | Plan Month | Division1 | 126×20 | Wijmo ComboBox | 변경 시 헤더 갱신 |
| cboVersionSeq | UsrCombo | Version | VersionSeq | 87×20 | Wijmo ComboBox | 변경 시 헤더 갱신 |
| txtPlanType | TextBox | 확인 필요 | PlanType | 37×21 | 읽기 전용 Input | Enabled false, RefreshPlanType 1015줄 값 대입 |
| cboProgressStatus | UsrCombo | Status | Division3 | 100×20 | 읽기 전용 ComboBox | Enabled false |
| clbSite | UsrCheckedList | Site | layoutControlItem8 | 166×21 | Wijmo MultiSelect | |
| clbPlant | UsrCheckedList | Plant | layoutControlItem2 | 160×21 | Wijmo MultiSelect | |
| clbFactory | UsrCheckedList | Building | layoutControlItem4 | 246×21 | Wijmo MultiSelect | |
| clbLine | UsrCheckedList | Line | layoutControlItem6 | 265×21 | Wijmo MultiSelect | |
| clbOperation | UsrCheckedList | Operation | lciOperation | 133×21 | Wijmo MultiSelect | |
| clbElectrodeType | UsrCheckedList | Line Type | lciElectrodeType | 133×21 | Wijmo MultiSelect | 이벤트 배선 없음 |
| txtItem | TextBox | Basic Nickname | layoutControlItem11 | 175×24 | Input | btnItem_Click 결과 nicknames 대입 |
| btnItemId | UsrButton | layoutControlItem2 | layoutControlItem10 | 24×24 | 팝업 버튼 | ShowItem, LookupService |
| cboBottleneck | UsrComboBox | Bottleneck | layoutControlItem9 | 60×20 | Wijmo ComboBox | YesOrNo 공통 데이터 |
| rgrpDivisionType | RadioGroup | 확인 필요 | lciDivisionType | 292×24 | Radio 그룹 | 항목 값 확인 필요 |
| btnColumn | UsrButton | 확인 필요 | layoutControlItem1 | 24×24 | 컬럼 설정 버튼 | 헤더 갱신 |
| spdMain | FpSpread | - | - | 1346×464 | Wijmo FlexGrid | 시트 CURRENT, CUTOFF |

- btnItemId 의 LayoutControlItem Text 원문 "layoutControlItem2" 는 Designer 기본값이며 화면 표시 여부 확인 필요
- EmptySpaceItem 3개: emptySpaceItem4 641×32, emptySpaceItem1 491×32, emptySpaceItem2 141×32

## 3. 시트별 Grid 컬럼 (grid_effective 기준)

division 14개(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 동일함.

### 3-1. CURRENT (14컬럼, META+코드연결)

| 컬럼 | 라벨 | 구분 |
|---|---|---|
| COMPANY_ID | Company | 기본 |
| DIVISION_ID | Div | 기본 |
| ELTR_LN_TP_CD | Line Type | 필수 |
| LINE_ID | Line | 기본 |
| LINE_NAME | Line Name | 기본 |
| NICK_NAME | Basic Nickname | 필수 |
| OPERATION_ID | Operation | 기본 |
| OPERATION_NAME | Operation Name | 필수 |
| PLANT_ID | Plant | 기본 |
| PLANT_NAME | Plant Name | 기본 |
| SITE_ID | Site | 기본 |
| SITE_NAME | Site Name | 기본 |
| VER_ID | Ver | 기본 |
| VER_SEQ | Seq | 기본 |

### 3-2. CUTOFF (15컬럼, META+코드연결)

CURRENT 14컬럼에 DV(라벨 "DV", 기본) 1개 추가함.

### 3-3. MAIN (메타 15행, 코드 미참조)

| 컬럼 | 라벨 | 구분 |
|---|---|---|
| COMPANY_ID | Company | 숨김 |
| DIVISION_ID | Div | 숨김 |
| ELTR_LN_TP_CD | Line Type | 숨김 |
| FACTORY_ID | Building | 숨김 |
| FACTORY_NAME | Building | 숨김 |
| LINE_ID | Line | 숨김 |
| LINE_NAME | Line | 숨김 |
| NICK_NAME | Basic Nickname | 숨김 |
| OPERATION_ID | Operation | 숨김 |
| PLANT_ID | Plant | 숨김 |
| PLANT_NAME | Plant | 숨김 |
| SITE_ID | Site | 숨김 |
| SITE_NAME | Site | 숨김 |
| VER_ID | Ver | 숨김 |
| VER_SEQ | Seq | 숨김 |

- MAIN 은 FACTORY_ID, FACTORY_NAME 이 있고 OPERATION_NAME 이 없음. 폐기 후보임

### 3-4. 코드 하드코딩, 표시 변경

| 메서드 | 줄 | 내용 |
|---|---:|---|
| CreateSpread | 1167, 1168 | AddSheet CURRENT, CUTOFF (인자 3, 1, 35 의미 확인 필요) |
| RefreshSheetHeader | 1213 | SetSheetHeaderColumnSCP 헤더 행 3, 고정 컬럼 _fixed_column_name |
| SetVisibleSheetColumns | 1347 | SetVisibleSheetColumn, columnNames null |
| Designer InitializeComponent | 998~1001 | 헤더 정렬 General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced" |

- 날짜 컬럼은 SP 동적 SQL 이 생성함. 메타에 없음
- division별 코드 분기 0건

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 근거 |
|---|---|---|
| CURRENT | META+코드연결 | CreateSpread:1167 AddSheet |
| CUTOFF | META+코드연결 | CreateSpread:1168 AddSheet |
| MAIN | 메타 정의만, 코드 미참조 | 코드 참조 0건 |

- 표시 시트 선택은 InitSpread 1203줄 InitSheet(_sheet_idx), 1205줄 ChangeSheet 에서 함. _sheet_idx 결정 조건 확인 필요
- CURRENT 시트와 SCP0108_GET_CAPA_LOB_CURRENT, CUTOFF 시트와 SCP0108_GET_CAPA_LOB 대응 여부 확인 필요

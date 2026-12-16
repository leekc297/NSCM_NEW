# SCP0106 화면 구성 → React/Wijmo 매핑

## 1. 컨트롤 매핑

라벨은 props.csv 원문. 라벨 행이 없으면 '확인 필요'로 적음.

| AS-IS 컨트롤 | 유형 | 라벨 원문 (LayoutControlItem) | 크기 | TO-BE 컴포넌트 후보 |
|---|---|---|---|---|
| cboDivision | UsrCombo | 확인 필요 (Division 항목 Text 없음) | 148×20 | Wijmo ComboBox |
| cboVersion | UsrCombo | "Plan Month" (Division1) | 126×20 | Wijmo ComboBox |
| cboVersionSeq | UsrCombo | "Version" (VersionSeq) | 87×20 | Wijmo ComboBox |
| txtPlanType | TextBox | 확인 필요 (PlanType 항목 Text 없음) | 37×21, Enabled false | 읽기 전용 Input |
| cboProgressStatus | UsrCombo | "Status" (Division3) | 100×20 | Wijmo ComboBox |
| cboSheetType | UsrCombo | "Status" (ucpSheetType) | 80×20 | Wijmo ComboBox. 라벨이 cboProgressStatus 와 같음, 확인 필요 |
| rgrpDivisionType | RadioGroup | 확인 필요 (lciDivisionType 항목 Text 없음) | 292×24 | Radio 그룹 |
| clbSite | UsrCheckedList | "Site" (layoutControlItem8) | 166×21 | Wijmo MultiSelect |
| clbPlant | UsrCheckedList | "Plant" (layoutControlItem2) | 160×21 | Wijmo MultiSelect |
| clbFactory | UsrCheckedList | "Building" (layoutControlItem4) | 246×21 | Wijmo MultiSelect |
| clbLine | UsrCheckedList | "Line" (layoutControlItem6) | 265×21 | Wijmo MultiSelect |
| clbOperation | UsrCheckedList | "Operation" (lciOperation) | 133×21 | Wijmo MultiSelect |
| clbElectrodeType | UsrCheckedList | "Line Type" (lciElectrodeType) | 133×21 | Wijmo MultiSelect |
| txtItem | TextBox | "Basic Nickname" (lciItem). 런타임에 ScpCapa.ItemNames.NICK_NAME 또는 ItemNames.MODEL 로 바뀜 | 175×24 | Input + 팝업 버튼 |
| btnItemId | UsrButton | "layoutControlItem2" (layoutControlItem10, 디자이너 기본값) | 24×24 | 아이콘 버튼. 품목 팝업 |
| chkShowRate | UsrCheckBox | "Show Rate Columns" (컨트롤 Text), Checked true | 296×20 | CheckBox, 기본 체크 |
| btnColumn | UsrButton | 확인 필요 (layoutControlItem1 항목 Text 없음) | 24×24 | 아이콘 버튼. 헤더 다시 그림 |
| spdMain | FpSpread | 해당 없음 | 1346×464, Dock Fill | Wijmo FlexGrid, 시트 8종 전환 |
| usrConditionPanel1 | UsrConditionPanel | 해당 없음 | 1346×110, Dock Top, HidePanel | 접기 가능한 조회 패널 |

- 조회 툴바 버튼은 프레임워크 FindButton, SaveButton, EditButton 오버라이드임.
- emptySpaceItem1 641×32, emptySpaceItem2 491×32, emptySpaceItem4 141×32 는 빈 칸.

## 2. 화면 배치

- SplitContainer 없음. Orientation, SplitterDistance 값 없음.
- 상단 usrConditionPanel1 Dock Top 높이 110, 하단 spdMain Dock Fill 높이 464.
- 상/하 비율 110 : 464 = 19.2% : 80.8% (디자이너 크기 기준).
- 조회 패널 안 layoutControlGroup2 는 1346×116. 항목 높이 32 기준 행 배치 순서는 Designer.cs Location 값 확인 필요.

## 3. 시트별 Grid 컬럼

### 3-1. 공통 규칙

- 메타 SCM_MST_SHEET_COLUMNS 226행, PROGRAM_ID SCP0106.
- 헤더 3행. SetSheetHeaderColumnSCP 가 메타 컬럼을 만들고, MergeKeyColumns 가 같은 라벨 키 컬럼을 0~2행 병합함.
- 날짜 컬럼은 메타에 없음. 조회 SP 가 #TBLSCP0106_DATE_COLS 로 만듦. 폭 편집 모드 140, 조회 모드 80.
- PFRSLT_QTY, BASE_QTY 폭 편집 모드 140, 조회 모드 80 (EditButton:2555~2561).
- `_ASSIGN_PRIORITY` 포함 컬럼 Resizable false. `M_00` 시작 컬럼은 show 값으로 Resizable 결정. `M_01` 또는 `Y_` 시작 컬럼 Resizable true.
- 14개 division 에서 표시 컬럼 수 같음. division별 표시 차이 없음.

### 3-2. 컬럼 × 시트 (grid_effective 기준)

약어: CA = CURRENT_ASSEMBLY, CE = CURRENT_ELTR, MA = CUTOFF_MODEL_ASSEMBLY, ME = CUTOFF_MODEL_ELTR, 1A = 1ST_CUTOFF_LINE_ASSEMBLY, 1E = 1ST_CUTOFF_LINE_ELTR, 2A = 2ND_CUTOFF_LINE_ASSEMBLY, 2E = 2ND_CUTOFF_LINE_ELTR. '-' 는 메타 행 없음.

| 컬럼 | 라벨 원문 | CA | CE | MA | ME | 1A | 1E | 2A | 2E |
|---|---|---|---|---|---|---|---|---|---|
| VER_ID | Ver | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| VER_SEQ | Seq | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| DIVISION_ID | Div | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| COMPANY_ID | Company | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| SITE_ID | Site | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| SITE_NAME | Site Name | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| PLANT_ID | Plant | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| PLANT_NAME | Plant Name | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| FACTORY_ID | Building | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| FACTORY_NAME | Building Name | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| LINE_ID | Line | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| LINE_NAME | Line Name | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| LINE_IDX | LINE_IDX | - | 기본 | - | - | 기본 | 기본 | 기본 | 기본 |
| IDX | IDX | - | - | - | - | 기본 | 기본 | 기본 | 기본 |
| OPERATION_ID | Operation | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| OPERATION_NAME | Operation Name | 필수 | 기본 | 필수 | 기본 | 필수 | 기본 | 필수 | 기본 |
| ELTR_LN_TP_CD | A: Line Type / E: Equipment Type | 필수 | 기본 | 필수 | 기본 | - | - | - | - |
| ELTR_TP_NM_EN | CE: Equipment Type / ME: LineType | - | 기본 | - | 기본 | - | - | - | - |
| EQUIPMENT_NAME | Equipment Name | - | 기본 | - | - | - | - | - | - |
| NICK_NAME | A: Basic Nickname / E: Model | 필수 | 필수 | 필수 | 필수 | 필수 | 필수 | 필수 | 필수 |
| BASIC_NICK_NAME | Nickname | - | 필수 | - | 필수 | - | 필수 | - | 필수 |
| ITEM_CNT | ITEM_CNT | - | 기본 | - | - | - | - | - | - |
| MEASURE_GROUP | Level 1 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| MEASURE_GROUP_NAME | Level 1 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| MEASURE | Level 2 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| MEASURE_NAME | Level 2 | 필수 | 필수 | 기본 | 필수 | 필수 | 필수 | 필수 | 필수 |
| PFRSLT_QTY | Result | 기본 | 기본 | 기본 | 기본 | - | - | - | - |
| BASE_QTY | Base | 기본 | 기본 | 기본 | 기본 | - | - | - | - |
| DAY_CNT_BASE | DAY_CNT_BASE | 기본 | - | - | - | - | - | - | - |
| SORT_ORDER_NO | SORT_ORDER_NO | 기본 | 기본 | 기본 | 기본 | 숨김 | 숨김 | 숨김 | 숨김 |
| SORT_ORDER_NO_GR | SORT_ORDER_NO_GR | - | - | - | - | 숨김 | 숨김 | 숨김 | 숨김 |
| SPEED_PPM | SPEED_PPM | 기본 | 기본 | 기본 | 기본 | 숨김 | 숨김 | 숨김 | 숨김 |
| SPEED_BASE_PPM | SPEED_BASE_PPM | 기본 | 기본 | 기본 | 기본 | 숨김 | 숨김 | 숨김 | 숨김 |
| IPRV_GOL_DIVS_CD | Improvement/Goal | 숨김 | 숨김 | 숨김 | 숨김 | - | - | - | - |
| IPRV_GOL_DIVS_NM | Improvement/Goal | 숨김 | 숨김 | 숨김 | 숨김 | - | - | - | - |
| SCP_PRDN_PLAN_REF_ST_YM | SCP_PRDN_PLAN_REF_ST_YM | - | - | - | - | 숨김 | 숨김 | 숨김 | 숨김 |
| SCP_PRDN_PLAN_REF_END_YM | SCP_PRDN_PLAN_REF_END_YM | - | - | - | - | 숨김 | 숨김 | 숨김 | 숨김 |
| 표시 합계 | | 26 | 30 | 25 | 27 | 21 | 22 | 21 | 22 |

- MEASURE 와 MEASURE_NAME 라벨이 "Level 2" 로 같고, MEASURE_GROUP 과 MEASURE_GROUP_NAME 라벨이 "Level 1" 로 같음. MergeKeyColumns 병합 대상임.
- SCP_PRDN_PLAN_REF_ST_YM, SCP_PRDN_PLAN_REF_END_YM 은 숨김이지만 SetLockColumnsAll, SetLockColumnsOneRow 가 잠금 기준으로 읽음.

### 3-3. 측정 행 (SCM_MST_SHEET_MEASURE)

| 시트 | 측정 행 수 |
|---|---:|
| CURRENT_ASSEMBLY | 20 |
| CURRENT_ELTR | 20 |
| CUTOFF_MODEL_ASSEMBLY | 25 |
| CUTOFF_MODEL_ELTR | 20 |
| 1ST_CUTOFF_LINE_ASSEMBLY | 6 |
| 1ST_CUTOFF_LINE_ELTR | 6 |
| 2ND_CUTOFF_LINE_ASSEMBLY | 6 |
| 2ND_CUTOFF_LINE_ELTR | 6 |

측정 코드 목록과 편집 가능 여부는 dbmeta_dbo_SCM_MST_SHEET_MEASURE.csv 확인 필요.

## 4. 시트 연결 규칙

- grid_effective 연결 규칙 값은 8개 시트 '메타 정의만, 코드 미참조(미사용 가능)'.
- 코드는 CreateSpread:1587 에서 `this._SHEETS` 키로 AddSheet 하고, SetQueryInfoGet:3037 에서 `_sheet_name` 으로 SP 를 고름. 시트 이름 8개와 SP 접미사 8개가 일치하므로 폐기 후보로 보지 않음. `_SHEETS` 키 원문 확인 필요.
- 한 번에 1개 시트만 Visible (InitSpread:1629).
- ASSEMBLY 4시트와 ELTR 4시트로 나뉨. ELTR 시트는 BASIC_NICK_NAME 추가, NICK_NAME 라벨 "Model".

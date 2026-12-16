# SCP0105 웹 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑

| AS-IS 컨트롤 | 유형 | 라벨 (LayoutControlItem.Text 원문) | 크기 | TO-BE 컴포넌트 | 비고 |
|---|---|---|---|---|---|
| cboDivision | UsrCombo | 확인 필요 (Division) | 148×20 | Wijmo ComboBox | 변경 시 헤더 재생성 |
| cboVersion | UsrCombo | "Plan Month" | 126×20 | Wijmo ComboBox | 변경 시 헤더 재생성 |
| cboVersionSeq | UsrCombo | "Version" | 87×20 | Wijmo ComboBox | 변경 시 헤더 재생성 |
| txtPlanType | TextBox | 확인 필요 (PlanType) | 37×21 | 읽기 전용 Input | Enabled=false, RefreshPlanType:1046 에서 _plan_type 표시 |
| cboProgressStatus | UsrCombo | "Status" | 100×20 | Wijmo ComboBox | 변경 시 헤더 재생성 |
| rgrpDivisionType | RadioGroup | 확인 필요 (lciDivisionType) | 292×24 | Radio 그룹 | 변경 시 헤더 재생성 |
| clbSite | UsrCheckedList | "Site" | 166×21 | Wijmo MultiSelect | |
| clbPlant | UsrCheckedList | "Plant" | 160×21 | Wijmo MultiSelect | |
| clbFactory | UsrCheckedList | "Building" | 246×21 | Wijmo MultiSelect | |
| clbLine | UsrCheckedList | "Line" | 265×21 | Wijmo MultiSelect | |
| clbOperation | UsrCheckedList | "Operation" | 133×21 | Wijmo MultiSelect | |
| clbElectrodeType | UsrCheckedList | "Line Type" | 133×21 | Wijmo MultiSelect | 이벤트 연결 없음 |
| txtItem | TextBox | "Basic Nickname" | 175×24 | Input + 팝업 버튼 | SetVisibleElectrodeType 에서 라벨을 ItemNames.NICK_NAME(2478), ItemNames.MODEL(2485)로 바꿈 |
| btnItemId | UsrButton | "layoutControlItem2" | 24×24 | 아이콘 버튼 | btnItem_Click, 결과를 txtItem 에 넣음(3162) |
| btnColumn | UsrButton | 확인 필요 (layoutControlItem1) | 24×24 | 아이콘 버튼 | btnColumn_Click, 헤더 재생성 |
| spdMain | FpSpread | | 1346×464 | Wijmo FlexGrid | 시트 2개(ASSEMBLY, ELTR) |
| fpSpread1 | FpSpread | | 1346×481 | 확인 필요 | parent 없음 |
| usrLayoutControl1 | UsrLayoutControl | | 657×184 | 확인 필요 | parent 없음 |
| usrConditionPanel1 | UsrConditionPanel | | 1346×110 | 조회조건 영역 | UsrPanelType = HidePanel |

## 2. 화면 배치

- SplitContainer 없음
- usrConditionPanel1 Dock=Top, 높이 110
- spdMain Dock=Fill, 높이 464
- 상(조회조건) : 하(Grid) = 110 : 464, 비율 19 : 81
- 조회조건 내부 layoutControlGroup2 크기 1346×116. 행 높이 32, 항목 폭 200~300
- VersionSeq 항목 크기 155×96. 세로 3행 차지 여부 확인 필요

## 3. 시트별 Grid 컬럼

division 14종(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 결과 같음. 코드 하드코딩 컬럼 없음. 날짜 컬럼은 SP가 생성하며 메타에 없음.

### ASSEMBLY (메타 32행, 표시 31)

| 컬럼 | 라벨 | 판정 |
|---|---|---|
| ELTR_LN_TP_CD | Line Type | 필수 |
| MEASURE_NAME | Measure | 필수 |
| NICK_NAME | Basic Nickname | 필수 |
| OPERATION_NAME | Operation Name | 필수 |
| BASE_EDITABLE_YN | BASE_EDITABLE_YN | 기본 |
| BASE_QTY | Base | 기본 |
| COMPANY_ID | Company | 기본 |
| DIVISION_ID | Div | 기본 |
| DUMMY_YN | Assign Dummy | 기본 |
| EDITABLE_YN | EDITABLE_YN | 기본 |
| ELTR_QTY | Base | 기본 |
| FACTORY_ID | Building | 기본 |
| FACTORY_NAME | Building Name | 기본 |
| IDX | IDX | 기본 |
| ITEM_ID | Model | 기본 |
| LINE_ID | Line | 기본 |
| LINE_NAME | Line Name | 기본 |
| MMS_CF | MMS_CF | 기본 |
| MSR_TP_CD | Measure | 기본 |
| NICK_NAME_DUMMY_YN | Dummy | 기본 |
| OPERATION_ID | Operation | 기본 |
| PFRSLT_QTY | Result | 기본 |
| PLANT_ID | Plant | 기본 |
| PLANT_NAME | Plant Name | 기본 |
| SITE_ID | Site | 기본 |
| SITE_NAME | Site Name | 기본 |
| SORT_ORDER_NO | SORT_ORDER_NO | 기본 |
| SPEED_UNIT_GROUP_SEQ | SPEED_UNIT_GROUP_SEQ | 기본 |
| UI_UPD_YN | Dummy | 기본 |
| VER_ID | Ver | 기본 |
| VER_SEQ | Seq | 기본 |
| MEASURE_COLOR | MEASURE_COLOR | 숨김 |

- 같은 라벨 3쌍: BASE_QTY, ELTR_QTY "Base" / MEASURE_NAME, MSR_TP_CD "Measure" / NICK_NAME_DUMMY_YN, UI_UPD_YN "Dummy"
- SCM_MST_SHEET_MEASURE 6행. Measure 값 목록 확인 필요

### ELTR (메타 31행, 표시 29)

| 컬럼 | 라벨 | 판정 |
|---|---|---|
| ITEM_ID | Model | 필수 |
| NICK_NAME | Nickname | 필수 |
| BASE_QTY | Base | 기본 |
| COMPANY_ID | Company | 기본 |
| DIVISION_ID | Div | 기본 |
| ELTR_LN_TP_CD | Equipment Type* | 기본 |
| EQUIPMENT_ID | Equipment | 기본 |
| EQUIPMENT_NAME | Equipment Name | 기본 |
| FACTORY_ID | Building | 기본 |
| FACTORY_NAME | Building Name | 기본 |
| IDX | IDX | 기본 |
| LINE_ID | Line | 기본 |
| LINE_NAME | Line Name | 기본 |
| MEASURE_NAME | Measure | 기본 |
| MMS_CF | MMS_CF | 기본 |
| MSR_TP_CD | Measure | 기본 |
| NICK_NAME_DUMMY_YN | Dummy | 기본 |
| OPERATION_ID | Operation | 기본 |
| OPERATION_NAME | Operation Name | 기본 |
| PFRSLT_QTY | Result | 기본 |
| PLANT_ID | Plant | 기본 |
| PLANT_NAME | Plant Name | 기본 |
| SITE_ID | Site | 기본 |
| SITE_NAME | Site Name | 기본 |
| SORT_ORDER_NO | SORT_ORDER_NO | 기본 |
| SPEED_UNIT_GROUP_SEQ | SPEED_UNIT_GROUP_SEQ | 기본 |
| UI_UPD_YN | Dummy | 기본 |
| VER_ID | Ver | 기본 |
| VER_SEQ | Seq | 기본 |
| ELTR_TP_NM_EN | Equipment Type* | 숨김 |
| MEASURE_COLOR | MEASURE_COLOR | 숨김 |

- SCM_MST_SHEET_MEASURE 1행
- ASSEMBLY 에 없고 ELTR 에만 있는 컬럼: EQUIPMENT_ID, EQUIPMENT_NAME, ELTR_TP_NM_EN
- ELTR 에 없고 ASSEMBLY 에만 있는 컬럼: BASE_EDITABLE_YN, DUMMY_YN, EDITABLE_YN, ELTR_QTY

### 코드 적용 규칙

- SetSheetHeaderColumnSCP 컬럼 헤더 3행, 고정 컬럼 기준 _fixed_column_name (값 확인 필요)
- 이름에 "_ASSIGN_PRIORITY" 가 들어간 컬럼 Resizable = false. 이 컬럼은 메타에 없어 SP 결과 컬럼으로 판단 필요
- SetVisibleSheetColumn 에 IsEditMode 전달함

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 생성 | 조회 키 후보 | 저장 키 후보 |
|---|---|---|---|---|
| ASSEMBLY | META+코드연결 | AddSheet 1302 | SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY, SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY | SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY |
| ELTR | META+코드연결 | AddSheet 1303 | SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR, SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR | SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR |

- 한 번에 1개 시트만 보임(InitSpread:1343, i == _sheet_idx)
- _sheet_idx 를 바꾸는 컨트롤은 확인 필요. rgrpDivisionType 변경이 RefreshSheetHeader 로 이어지는 것만 확인함
- 시트와 키 후보 대응은 키 이름 끝(ASSEMBLY, ELTR) 기준임. _sheet_name, _division_type_name 값 생성 로직 확인 필요

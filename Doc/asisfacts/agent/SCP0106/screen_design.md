# SCP0106 CAPA Loss Plan 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0106 |
| 명칭 | SCP0106_CAPA_Loss_Plan (폼 Text 원문) |
| 메뉴 위치 | 확인 필요. TB_FX_MenuItemInfo 1행 있음, 값 미확인 |
| 도메인 | SCP |
| Grid 구성 방식 | META 프레임워크 + 코드 표시, 라벨 변경 |
| 시트 | 8종. 한 번에 1개만 Visible (InitSpread:1629) |

## 2. 화면 레이아웃

SplitContainer 없음. props.csv 에 Orientation, SplitterDistance 값 없음. 분할은 Dock 으로만 정해짐.

```
SCP0106_CAPA_Loss_Plan (Form)
│
├─[상 19.2%] usrConditionPanel1   Dock Top, 1346×110, UsrPanelType HidePanel
│   └─ usrLayoutControl2           Dock Fill, 1346×110
│       └─ layoutControlGroup2     1346×116 (parent 미추출, Root 여부 확인 필요)
│          ┌───────────────────────────────────────────────────────────────┐
│          │ 조회조건 영역 (항목 높이 32, 행 배치 순서 확인 필요)             │
│          │ Division          300  → cboDivision        148×20            │
│          │ Division1         300  → cboVersion         126×20 "Plan Month"│
│          │ VersionSeq        155  → cboVersionSeq       87×20 "Version"   │
│          │ PlanType           45  → txtPlanType         37×21            │
│          │ Division3         145  → cboProgressStatus  100×20 "Status"    │
│          │ ucpSheetType      105  → cboSheetType        80×20 "Status"    │
│          │ lciDivisionType   300  → rgrpDivisionType   292×24            │
│          │ layoutControlItem8 300 → clbSite            166×21 "Site"      │
│          │ layoutControlItem2 300 → clbPlant           160×21 "Plant"     │
│          │ layoutControlItem4 200 → clbFactory         246×21 "Building"  │
│          │ layoutControlItem6 250 → clbLine            265×21 "Line"      │
│          │ lciOperation      200  → clbOperation       133×21 "Operation" │
│          │ lciElectrodeType  200  → clbElectrodeType   133×21 "Line Type" │
│          │ lciItem           270  → txtItem            175×24 "Basic Nickname" │
│          │ layoutControlItem10 30 → btnItemId           24×24 (품목 팝업)  │
│          │ lciShowRate       200  → chkShowRate        296×20            │
│          │ layoutControlItem1 141 → btnColumn           24×24 (헤더 갱신)  │
│          │ emptySpaceItem1 641, emptySpaceItem2 491, emptySpaceItem4 141  │
│          └───────────────────────────────────────────────────────────────┘
│
├─[하 80.8%] spdMain               Dock Fill, 1346×464 (FpSpread)
│   ├─ spdMain_Sheet1              디자이너 기본 시트
│   └─ 런타임 시트 8종              CreateSpread:1587 AddSheet(헤더 3행, 1, 35)
│
├─ 버튼 영역: 프레임워크 툴바 FindButton, SaveButton, EditButton
├─ 팝업: 품목 팝업 LookupService (ShowItem:4312)
│
└─[부모 없음] usrLayoutControl1    Dock Fill, 657×184 / layoutControlGroup1 657×184. 사용 여부 확인 필요
```

상하 비율은 디자이너 높이 110 : 464 기준임. 조회조건 항목 폭 합계가 1346 의 정수배와 맞지 않아 행 구성은 Designer.cs Location 값으로 확인 필요.

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨 (props.csv Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrLayoutControl1 | UsrLayoutControl | 없음 | Dock Fill, 657×184 | 해당 없음 | 없음 | 사용 여부 확인 필요 |
| usrConditionPanel1 | UsrConditionPanel | 없음 | Dock Top, HidePanel | 해당 없음 | 없음 | 접기 가능한 조회 패널 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | Dock Fill | 해당 없음 | 없음 | 조회조건 레이아웃 |
| cboDivision | UsrCombo | 확인 필요 (Division 항목 Text 없음) | 확인 필요 | 확인 필요 | cboDivision_SelectedIndexChanged | Wijmo ComboBox |
| cboVersion | UsrCombo | "Plan Month" | 확인 필요 | 확인 필요 | cboVersion_SelectedIndexChanged | Wijmo ComboBox |
| cboVersionSeq | UsrCombo | "Version" | 확인 필요 | 확인 필요 | cboVersionSeq_SelectedIndexChanged | Wijmo ComboBox |
| txtPlanType | TextBox | 확인 필요 (PlanType 항목 Text 없음) | Enabled false, Text = _plan_type | 해당 없음 | 없음 | 읽기 전용 Input |
| cboProgressStatus | UsrCombo | "Status" | 확인 필요 | 확인 필요 | cboProgressStatus_SelectedIndexChanged | Wijmo ComboBox |
| cboSheetType | UsrCombo | "Status" | 확인 필요 | 확인 필요 | cboSheetType_SelectedIndexChanged | Wijmo ComboBox. cboProgressStatus 와 라벨 같음 |
| rgrpDivisionType | RadioGroup | 확인 필요 (lciDivisionType 항목 Text 없음) | 확인 필요 | 확인 필요 | rgrpDivisionType_SelectedIndexChanged | Radio 그룹 |
| clbSite | UsrCheckedList | "Site" | 확인 필요 | 확인 필요 | clbSite_SelectedIndexChanged | Wijmo MultiSelect |
| clbPlant | UsrCheckedList | "Plant" | 확인 필요 | 확인 필요 | clbPlant_SelectedIndexChanged | Wijmo MultiSelect |
| clbFactory | UsrCheckedList | "Building" | 확인 필요 | 확인 필요 | clbFactory_SelectedIndexChanged | Wijmo MultiSelect |
| clbLine | UsrCheckedList | "Line" | 확인 필요 | 확인 필요 | clbLine_SelectedIndexChanged | Wijmo MultiSelect |
| clbOperation | UsrCheckedList | "Operation" | 확인 필요 | 확인 필요 | clbOperation_SelectedIndexChanged | Wijmo MultiSelect |
| clbElectrodeType | UsrCheckedList | "Line Type" | 확인 필요 | 확인 필요 | 없음 | Wijmo MultiSelect |
| txtItem | TextBox | "Basic Nickname". 런타임에 ScpCapa.ItemNames.NICK_NAME 또는 ItemNames.MODEL 로 바뀜 | 확인 필요 | 확인 필요 | 없음 | Input + 팝업 버튼 |
| btnItemId | UsrButton | "layoutControlItem2" (layoutControlItem10 Text) | 없음 | 해당 없음 | btnItem_Click | 아이콘 버튼, 품목 팝업 |
| chkShowRate | UsrCheckBox | "Show Rate Columns" | Checked true | 해당 없음 | chkShowRate_CheckedChanged | CheckBox |
| btnColumn | UsrButton | 확인 필요 (layoutControlItem1 Text 없음) | 없음 | 해당 없음 | btnColumn_Click | 아이콘 버튼, 헤더 갱신 |
| spdMain | FpSpread | 없음 | Dock Fill, 1346×464 | 해당 없음 | spdMain_KeyDown | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | 디자이너 기본 시트 | 해당 없음 | 없음 | 런타임 시트 8종으로 대체 |

## 4. 그리드 명세

### 4-1. 시트별 요약

| 시트 | 표시 컬럼 수 | 측정 행 메타 | 조회 SP | 저장 SP |
|---|---:|---:|---|---|
| CURRENT_ASSEMBLY | 26 | 20 | SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY | 확인 필요 |
| CURRENT_ELTR | 30 | 20 | SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR | 확인 필요 |
| CUTOFF_MODEL_ASSEMBLY | 25 | 25 | SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY | 확인 필요 |
| CUTOFF_MODEL_ELTR | 27 | 20 | SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ELTR | 확인 필요 |
| 1ST_CUTOFF_LINE_ASSEMBLY | 21 | 6 | SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ASSEMBLY | 확인 필요 |
| 1ST_CUTOFF_LINE_ELTR | 22 | 6 | SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ELTR | 확인 필요 |
| 2ND_CUTOFF_LINE_ASSEMBLY | 21 | 6 | SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ASSEMBLY | 확인 필요 |
| 2ND_CUTOFF_LINE_ELTR | 22 | 6 | SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ELTR | 확인 필요 |

저장 SP 는 시트가 아닌 _division_type_name 으로 정해짐. 시트와 모델, 라인 저장 SP 연결은 확인 필요.

### 4-2. 컬럼 × 시트

표기: 필수 = USER_SELECTABLE_FLAG 'N', 기본 = DEFAULT_FLAG 'Y', 숨김 = 메타 행 있고 비표시, '-' = 메타 행 없음. division 14종 표시 같음. 셀 타입은 CELL_CONTROL_OBJECT_TYPE_CODE 값 미추출로 확인 필요.

| 컬럼 | 헤더 원문 | 출처 | CURRENT_ASSEMBLY | CURRENT_ELTR | CUTOFF_MODEL_ASSEMBLY | CUTOFF_MODEL_ELTR | 1ST_CUTOFF_LINE_ASSEMBLY | 1ST_CUTOFF_LINE_ELTR | 2ND_CUTOFF_LINE_ASSEMBLY | 2ND_CUTOFF_LINE_ELTR | division 차이 | 편집 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| VER_ID | Ver | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| VER_SEQ | Seq | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| DIVISION_ID | Div | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| COMPANY_ID | Company | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| SITE_ID | Site | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| SITE_NAME | Site Name | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| PLANT_ID | Plant | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| PLANT_NAME | Plant Name | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| FACTORY_ID | Building | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| FACTORY_NAME | Building Name | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| LINE_ID | Line | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| LINE_NAME | Line Name | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| LINE_IDX | LINE_IDX | META | - | 기본 | - | - | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| IDX | IDX | META | - | - | - | - | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| OPERATION_ID | Operation | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| OPERATION_NAME | Operation Name | META | 필수 | 기본 | 필수 | 기본 | 필수 | 기본 | 필수 | 기본 | 없음 | 확인 필요 |
| ELTR_LN_TP_CD | ASSEMBLY "Line Type", ELTR "Equipment Type" | META | 필수 | 기본 | 필수 | 기본 | - | - | - | - | 없음 | 확인 필요 |
| ELTR_TP_NM_EN | CURRENT_ELTR "Equipment Type", CUTOFF_MODEL_ELTR "LineType" | META | - | 기본 | - | 기본 | - | - | - | - | 없음 | 확인 필요 |
| EQUIPMENT_NAME | Equipment Name | META | - | 기본 | - | - | - | - | - | - | 없음 | 확인 필요 |
| NICK_NAME | ASSEMBLY "Basic Nickname", ELTR "Model" | META | 필수 | 필수 | 필수 | 필수 | 필수 | 필수 | 필수 | 필수 | 없음 | 확인 필요 |
| BASIC_NICK_NAME | Nickname | META | - | 필수 | - | 필수 | - | 필수 | - | 필수 | 없음 | 확인 필요 |
| ITEM_CNT | ITEM_CNT | META | - | 기본 | - | - | - | - | - | - | 없음 | 확인 필요 |
| MEASURE_GROUP | Level 1 | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| MEASURE_GROUP_NAME | Level 1 | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| MEASURE | Level 2 | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| MEASURE_NAME | Level 2 | META | 필수 | 필수 | 기본 | 필수 | 필수 | 필수 | 필수 | 필수 | 없음 | 확인 필요 |
| PFRSLT_QTY | Result | META | 기본 | 기본 | 기본 | 기본 | - | - | - | - | 없음 | 편집 모드 폭 140, 조회 모드 80. 셀 편집 여부 확인 필요 |
| BASE_QTY | Base | META | 기본 | 기본 | 기본 | 기본 | - | - | - | - | 없음 | 편집 모드 폭 140, 조회 모드 80. 셀 편집 여부 확인 필요 |
| DAY_CNT_BASE | DAY_CNT_BASE | META | 기본 | - | - | - | - | - | - | - | 없음 | 확인 필요 |
| SORT_ORDER_NO | SORT_ORDER_NO | META | 기본 | 기본 | 기본 | 기본 | 숨김 | 숨김 | 숨김 | 숨김 | 없음 | 확인 필요 |
| SORT_ORDER_NO_GR | SORT_ORDER_NO_GR | META | - | - | - | - | 숨김 | 숨김 | 숨김 | 숨김 | 없음 | 확인 필요 |
| SPEED_PPM | SPEED_PPM | META | 기본 | 기본 | 기본 | 기본 | 숨김 | 숨김 | 숨김 | 숨김 | 없음 | 확인 필요 |
| SPEED_BASE_PPM | SPEED_BASE_PPM | META | 기본 | 기본 | 기본 | 기본 | 숨김 | 숨김 | 숨김 | 숨김 | 없음 | 확인 필요 |
| IPRV_GOL_DIVS_CD | Improvement/Goal | META | 숨김 | 숨김 | 숨김 | 숨김 | - | - | - | - | 없음 | 확인 필요 |
| IPRV_GOL_DIVS_NM | Improvement/Goal | META | 숨김 | 숨김 | 숨김 | 숨김 | - | - | - | - | 없음 | 확인 필요 |
| SCP_PRDN_PLAN_REF_ST_YM | SCP_PRDN_PLAN_REF_ST_YM | META | - | - | - | - | 숨김 | 숨김 | 숨김 | 숨김 | 없음 | 잠금 기준값 |
| SCP_PRDN_PLAN_REF_END_YM | SCP_PRDN_PLAN_REF_END_YM | META | - | - | - | - | 숨김 | 숨김 | 숨김 | 숨김 | 없음 | 잠금 기준값 |
| 날짜 컬럼 | SP 생성 | SP (#TBLSCP0106_DATE_COLS) | 표시 | 확인 필요 | 확인 필요 | 확인 필요 | 확인 필요 | 확인 필요 | 확인 필요 | 확인 필요 | 없음 | 편집 모드 폭 140, 조회 모드 80. 잠금 범위 확인 필요 |
| 표시 합계 | | | 26 | 30 | 25 | 27 | 21 | 22 | 21 | 22 | | |

HARDCODED 컬럼 0건. 코드는 메타 컬럼의 표시, 폭, 이름만 바꿈.

### 4-3. 코드 표시 규칙

| 메서드:줄 | 규칙 |
|---|---|
| CreateSpread:1587 | this._SHEETS 키마다 AddSheet(spdMain, 키, 키, 3, 1, 35) |
| InitSpread:1629 | spdMain.Sheets[i].Visible = (i == this._sheet_idx) |
| GetSpdTitle:1601 | SCP.SCP0104_GET_SPREAD_TITLE 결과 COLUMN_NAME, SORT_ORDER_NO 읽음 |
| RefreshSheetHeader:1834 | SetSheetHeaderColumnSCP 로 메타 컬럼 생성. 헤더 3행 |
| MergeKeyColumns:1820~1822 | 헤더 0~2행 ColumnHeaderSpan, 높이 20, Center. 같은 헤더 "Level 1", "Level 2" 병합 |
| RefreshColumnsVisible:1899 | 이름에 _ASSIGN_PRIORITY 포함 컬럼 Resizable false |
| RefreshColumnsVisible:1909, 1915 | M_00 시작 컬럼은 show true 이면 Resizable true, false 이면 false |
| RefreshColumnsVisible:1922 | M_01 또는 Y_ 시작 컬럼 Resizable true |
| RefreshColumnsVisible:1929 | SetVisibleSheetColumn 실행 |
| EditButton:2555~2574 | IsEditMode 이면 PFRSLT_QTY, BASE_QTY, 날짜 컬럼 폭 140, 아니면 80 |
| ChangeColumnNameToCodeName:1105, 1110 | 결과 테이블 컬럼명을 CODE, NAME 으로 바꿈 |
| InitializeComponent:1079~1082 | 헤더 HorizontalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced, VerticalAlignment General |

## 5. 액션 명세

```
biz:CommonData.YesOrNo
biz:CommonData.CommonDataList
SCP.SCP0104_GET_SPREAD_TITLE
SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ELTR|SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ELTR|SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ELTR
SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY|SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ELTR
SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY|SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ELTR
```

| 버튼/이벤트 | 핸들러 | 배선 위치 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|---|
| 화면 Load | Form_Load | .ctor:1078 | InitControls → RefreshAll → RefreshOperation. CreateSpread → RefreshSheetHeader → GetSpdTitle | biz:CommonData.CommonDataList, SCP.SCP0104_GET_SPREAD_TITLE | clbOperation 목록, spdMain 시트 8종 헤더 |
| 필드 초기화 | 없음 (dtYesOrNo:75) | 진입점 미연결 | Data.Common[Type.YesOrNo] → Data.CallBizData | biz:CommonData.YesOrNo | 사용처 확인 필요 |
| btnColumn Click | btnColumn_Click | InitializeComponent:212 | BeforeFindData → RefreshSheetHeader → GetSpdTitle | SCP.SCP0104_GET_SPREAD_TITLE | 시트 헤더 다시 그림 |
| cboDivision 변경 | cboDivision_SelectedIndexChanged | InitEvent:1859 | RefreshAll → RefreshOperation, BeforeFindData → GetSpdTitle | biz:CommonData.CommonDataList, SCP.SCP0104_GET_SPREAD_TITLE | Operation 목록, 시트 헤더 |
| cboVersion 변경 | cboVersion_SelectedIndexChanged | InitEvent:1860 | 위와 같음 | biz:CommonData.CommonDataList, SCP.SCP0104_GET_SPREAD_TITLE | Operation 목록, 시트 헤더 |
| cboVersionSeq 변경 | cboVersionSeq_SelectedIndexChanged | InitEvent:1861 | 위와 같음 | biz:CommonData.CommonDataList, SCP.SCP0104_GET_SPREAD_TITLE | Operation 목록, 시트 헤더 |
| cboProgressStatus 변경 | cboProgressStatus_SelectedIndexChanged | InitEvent:1862 | cboSheetType_SelectedIndexChanged 호출 | biz:CommonData.CommonDataList, SCP.SCP0104_GET_SPREAD_TITLE | Operation 목록, 시트 헤더 |
| cboSheetType 변경 | cboSheetType_SelectedIndexChanged | InitEvent:1863 | RefreshOperation, BeforeFindData → GetSpdTitle | biz:CommonData.CommonDataList, SCP.SCP0104_GET_SPREAD_TITLE | Operation 목록, 시트 헤더 |
| clbSite 변경 | clbSite_SelectedIndexChanged | InitEvent:1864 | RefreshOperation | biz:CommonData.CommonDataList | Operation 목록 |
| clbPlant 변경 | clbPlant_SelectedIndexChanged | InitEvent:1865 | RefreshOperation | biz:CommonData.CommonDataList | Operation 목록 |
| clbFactory 변경 | clbFactory_SelectedIndexChanged | InitEvent:1866 | RefreshOperation | biz:CommonData.CommonDataList | Operation 목록 |
| clbLine 변경 | clbLine_SelectedIndexChanged | InitEvent:1867 | RefreshOperation | biz:CommonData.CommonDataList | Operation 목록 |
| clbOperation 변경 | clbOperation_SelectedIndexChanged | InitEvent:1868 | 처리 확인 필요 | 없음 | 확인 필요 |
| spdMain KeyDown | spdMain_KeyDown | InitEvent:1873 | 키 동작 확인 필요 | 없음 | 확인 필요 |
| btnItemId Click | btnItem_Click | InitEvent:1880 | ShowItem:4312 LookupService.Init | 없음 (프레임워크 팝업) | txtItem.Text = nicknames (4343) |
| chkShowRate 변경 | chkShowRate_CheckedChanged | InitEvent:1882 | 비율 컬럼 표시 전환. RefreshColumnsVisible show 연결 확인 필요 | 없음 | M_00 컬럼 Resizable 변경 확인 필요 |
| rgrpDivisionType 변경 | rgrpDivisionType_SelectedIndexChanged | InitEvent:1884 | RefreshAll → RefreshOperation, BeforeFindData → GetSpdTitle | biz:CommonData.CommonDataList, SCP.SCP0104_GET_SPREAD_TITLE | Operation 목록, 시트 헤더 |
| 데이터 변경 | _defaultDataModel_Changed | AfterFindData:2758 해제, 2761 재연결 | 조회 바인딩 중 변경 이벤트 막음. 변경 처리 내용 확인 필요 | 없음 | 확인 필요 |
| 조회 버튼 | FindButton | 프레임워크 오버라이드 | FindData → FindDataMain → SetQueryInfoGet:3037, _sheet_name 으로 SP 선택 | SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ELTR\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ASSEMBLY\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ELTR\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ASSEMBLY\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ELTR | 선택 시트 바인딩, 잠금 적용 |
| 편집 버튼 | EditButton | 프레임워크 오버라이드 | IsEditMode 전환, 폭 변경 | 없음 | 날짜, PFRSLT_QTY, BASE_QTY 폭 140/80 |
| 저장 버튼 (모델) | SaveButton | 프레임워크 오버라이드 | SaveData → SaveDataMain → SetQueryInfoSaveModel:3078, _division_type_name 으로 SP 선택 | SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY\|SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ELTR | AfterSaveData result_code, result_cnt |
| 저장 버튼 (라인) | SaveButton | 프레임워크 오버라이드 | SaveData → SaveDataMain → SetQueryInfoSaveLine:3277 | SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY\|SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ELTR | AfterSaveData result_code, result_cnt |
| 저장 버튼 (조회) | SaveButton | 프레임워크 오버라이드 | SaveDataMain → SetQueryInfoGet:3037. 호출 순서 확인 필요 | SCP.SCP0106_GET_CAPA_LOSS_PLAN_ 시트 8종 중 1개 | 확인 필요 |

## 6. 검증, 메시지

| 항목 | 내용 |
|---|---|
| 저장 결과 판정 | AfterSaveData 가 result_code, result_cnt 읽음. 코드값별 메시지 원문 확인 필요 |
| 셀 잠금 | SetLockColumnsAll, SetLockColumnsOneRow 가 SCP_PRDN_PLAN_REF_ST_YM, SCP_PRDN_PLAN_REF_END_YM 기준으로 잠금. 범위 확인 필요 |
| 버전 상태 | GetCurrVersionProgessStatus PROG_STAT. 값별 편집 허용 확인 필요 |
| 편집 가능 측정 | 조회 SP 가 #TBLSCP0106_MEASURE_EDITABLE 생성. 판정 조건 확인 필요 |
| 필수 입력 검증 | 코드 미추출, 확인 필요 |
| 메시지 원문 | Fact Pack 에 메시지 문자열 없음, 확인 필요 |

## 7. 권한 (C/R/U/D)

| 구분 | 사실 |
|---|---|
| C, U | SaveButton. 저장 SP 4종 MERGE 라 등록, 수정이 같은 호출임 |
| R | FindButton. 조회 SP 8종 |
| D | 삭제 SP 없음 |
| 메뉴 권한 메타 | TB_FX_GroupMenuAuth 5행. 그룹별 C/R/U/D 값 미확인 |
| 조회조건 저장 | TB_FX_SearchCondition 12행, TB_FX_Favorite 4행, SCM_MST_TITLESET_USER 244행 |

## 8. To-Be 전환 메모

| AS-IS | To-Be |
|---|---|
| FpSpread spdMain, 시트 8종 AddSheet | FlexGrid 1개 + 시트 구분값으로 컬럼 정의 전환. 시트 전환 UI 형태 확인 필요 |
| 헤더 3행, MergeKeyColumns 병합 | FlexGrid columnHeaders 3행 + allowMerging |
| SP 생성 날짜 컬럼 | 조회 응답 컬럼 목록으로 동적 컬럼 생성. 폭 편집 140, 조회 80 유지 |
| GetSpdTitle (SCP.SCP0104_GET_SPREAD_TITLE) | 헤더 타이틀 API. SCP0104 와 공용 여부 확인 필요 |
| 조회 SP 8종 이름 조합 | 조회 API 1개 + 시트 구분 파라미터, PKG 안에서 8종 분기 |
| 저장 SP 4종 이름 조합 | 저장 API 1개 + ASSEMBLY/ELTR, 모델/라인 구분 파라미터 |
| MSSQL STRING_SPLIT, # 임시 테이블, 동적 SQL (DYNAMIC@) | Oracle 19c 문법으로 바꿈. 임시 테이블은 GTT 또는 WITH 절 |
| MERGE | Oracle MERGE 유지 |
| AssemblyUtils.cs, EltrUtils.cs 계산 | FE 이관과 DB 이관 중 위치 결정 필요 |
| GetCheckedListValueNone 다중 선택 문자열 | MultiSelect 선택값 배열 → 같은 구분자 문자열 |
| usrConditionPanel1 HidePanel | 접기 가능한 조회 패널 |
| cboProgressStatus, cboSheetType 라벨 "Status" 중복 | To-Be 라벨 결정 필요 |

## 9. 미확정

| No | 항목 |
|---|---|
| U01 | 조회조건 행 배치 순서 (Designer.cs Location) |
| U02 | cboDivision, txtPlanType, rgrpDivisionType, btnColumn 라벨 원문 |
| U03 | this._SHEETS 키, _sheet_name, _division_type_name 결정 조건 |
| U04 | 시트별 저장 SP 연결 |
| U05 | clbOperation_SelectedIndexChanged, spdMain_KeyDown, chkShowRate_CheckedChanged, _defaultDataModel_Changed 처리 내용 |
| U06 | 셀 타입 (CELL_CONTROL_OBJECT_TYPE_CODE), 셀 편집 가능 여부 |
| U07 | usrLayoutControl1, layoutControlGroup1 사용 여부 |
| U08 | 메뉴 위치, 권한 그룹별 값 |

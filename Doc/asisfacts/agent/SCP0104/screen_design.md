# SCP0104 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0104 |
| 화면명 | 확인 필요. 보조 폼 SCP0104_CAPA_Line 의 폼 Text "CAPA Line Search" |
| 메뉴 위치 | 확인 필요(TB_FX_MenuItemInfo 1행 내용 미포함) |
| 폼 구성 | SCP0104_CAPA_Line_Assign(메인), SCP0104_CAPA_Line, SCP0104_CAPA_Line_Assign_Model |
| Grid 구성 방식 | HYBRID. 메타(SCM_MST_SHEET_COLUMNS) + 코드 하드코딩(CHK 컬럼) + SP 생성 날짜 컬럼 |
| 시트 | ASSEMBLY, ELTR, SOP_ASSEMBLY, SOP_ELTR(메인), LINE(SCP0104_CAPA_Line), SOP_MODEL_ASSEMBLY, SOP_MODEL_ELTR(SCP0104_CAPA_Line_Assign_Model) |

## 2. 화면 레이아웃

controls.csv 와 props.csv 에 SplitContainer 0건임. 분할 트리는 Dock 속성과 parent 체인으로 그림.

### 2-1. SCP0104_CAPA_Line_Assign

```
SCP0104_CAPA_Line_Assign (Form)
├─ usrConditionPanel1        Dock Top, 1346×110, HidePanel      [조회조건 영역]
│   └─ usrLayoutControl2     (layoutControlGroup2 1346×116, 행 높이 32)
│       ├─ cboDivision 148×20   ├─ cboVersion 126×20   ├─ cboVersionSeq 87×20
│       ├─ txtPlanType 37×21 (Enabled false)
│       ├─ clbSite 166×21   ├─ clbPlant 160×21   ├─ clbFactory 246×21   ├─ clbLine 265×21
│       ├─ clbOperation 133×21   ├─ clbElectrodeType 133×21
│       ├─ txtItem 175×24 + btnItemId 24×24
│       ├─ cboValid 60×20
│       ├─ rgrpDivisionType 292×24
│       └─ btnColumn 24×24
├─ tbcAll (TabControl, parent this)   크기 확인 필요            [그리드 영역]
│   ├─ tabAssign
│   │   └─ spdAssign (FpSpread) ─ spdMain_Sheet1 / 시트 ASSEMBLY, ELTR
│   └─ tabSOP
│       ├─ spdSOP (FpSpread) ─ spdSOP_Sheet1 / 시트 SOP_ASSEMBLY, SOP_ELTR
│       └─ panel1                                              [버튼 영역]
│           └─ btnSopNew
└─ (parent 미기록) usrLayoutControl1, btnAddVersion
상:하 비율 = usrConditionPanel1 110 : tbcAll 확인 필요
조회조건 행 수 = 116 / 32 기준 3행, 컨트롤별 행 위치 확인 필요
```

### 2-2. SCP0104_CAPA_Line (CAPA Line Search)

```
SCP0104_CAPA_Line (Form)
├─ usrConditionPanel1   Dock Top, 1484×68, HidePanel     11.8%   [조회조건 영역]
│   └─ usrLayoutControl2 (layoutControlGroup2 1484×78, 행 높이 29, 2행)
│       ├─ cboDivision 206×20  ├─ clbSite 224×21  ├─ clbPlant 264×21
│       ├─ clbFactory 180×21   ├─ clbLine 203×21
│       ├─ rgrpDivisionType 296×24 (Enabled false)
│       └─ btnButtonList 254×25                             [버튼 영역]
└─ spdAssign            Dock Fill, 1484×506              88.2%   [그리드 영역]
    └─ spdMain_Sheet1 / 시트 LINE
좌우 분할 없음
```

### 2-3. SCP0104_CAPA_Line_Assign_Model

```
SCP0104_CAPA_Line_Assign_Model (Form)
├─ usrConditionPanel1   크기 확인 필요                    [조회조건 영역]
│   └─ usrLayoutControl2
│       ├─ cboDivision ├─ clbSite ├─ clbPlant ├─ clbFactory ├─ clbLine
│       ├─ clbOperation ├─ clbElectrodeType
│       └─ btnButtonList                                    [버튼 영역]
└─ spdAssign            크기 확인 필요                    [그리드 영역]
    └─ spdMain_Sheet1 / 시트 SOP_MODEL_ASSEMBLY, SOP_MODEL_ELTR
상:하 비율 확인 필요, 좌우 분할 없음
```

팝업: btnItemId 클릭 때 ShowItem:5860 이 품목 팝업을 엶. 팝업 화면ID 확인 필요.

## 3. 컨트롤 명세

라벨은 props.csv LayoutControlItem.Text 원문임. props.csv 309행 중 일부만 받아 미수록 라벨은 확인 필요로 둠.

| 컨트롤명 | 폼 | 타입 | 라벨(Text 원문) | 초기값 | 필수여부 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|---|
| usrLayoutControl1 | 3개 폼 | UsrLayoutControl | 없음 | 없음 | 해당없음 | 없음 | 레이아웃 컨테이너. parent 미기록, 용도 확인 필요 |
| usrConditionPanel1 | 3개 폼 | UsrConditionPanel | 없음 | HidePanel | 해당없음 | 없음 | 조회조건 패널(접기) |
| usrLayoutControl2 | 3개 폼 | UsrLayoutControl | 없음 | 없음 | 해당없음 | 없음 | 조회조건 그리드 레이아웃 |
| cboDivision | 3개 폼 | UsrCombo | 확인 필요(LayoutControlItem Division) | 확인 필요 | 확인 필요 | cboDivision_SelectedIndexChanged | Wijmo ComboBox |
| cboVersion | Assign | UsrCombo | 확인 필요(LayoutControlItem Division1) | 확인 필요 | 확인 필요 | cboVersion_SelectedIndexChanged | Wijmo ComboBox |
| cboVersionSeq | Assign | UsrCombo | 확인 필요(LayoutControlItem VersionSeq) | 확인 필요 | 확인 필요 | cboVersionSeq_SelectedIndexChanged | Wijmo ComboBox |
| txtPlanType | Assign | TextBox | 확인 필요(LayoutControlItem PlanType) | Enabled false | 해당없음 | 없음 | 읽기 전용 input |
| clbSite | 3개 폼 | UsrCheckedList | Line 폼 "Site", 나머지 확인 필요 | 확인 필요 | 확인 필요 | clbSite_SelectedIndexChanged | Wijmo MultiSelect |
| clbPlant | 3개 폼 | UsrCheckedList | Line 폼 "Plant", 나머지 확인 필요 | 확인 필요 | 확인 필요 | clbPlant_SelectedIndexChanged | Wijmo MultiSelect |
| clbFactory | 3개 폼 | UsrCheckedList | Line 폼 "Building", 나머지 확인 필요 | 확인 필요 | 확인 필요 | clbFactory_SelectedIndexChanged | Wijmo MultiSelect |
| clbLine | 3개 폼 | UsrCheckedList | Line 폼 "Line", 나머지 확인 필요 | 확인 필요 | 확인 필요 | clbLine_SelectedIndexChanged(Assign, Model) | Wijmo MultiSelect |
| clbOperation | Assign, Model | UsrCheckedList | 확인 필요(LayoutControlItem lciOperation) | 확인 필요 | 확인 필요 | clbOperation_SelectedIndexChanged | Wijmo MultiSelect |
| clbElectrodeType | Assign, Model | UsrCheckedList | 확인 필요(LayoutControlItem lciElectrodeType) | 확인 필요 | 확인 필요 | 등록 0건 | Wijmo MultiSelect |
| txtItem | Assign | TextBox | Basic Nickname | 확인 필요 | 확인 필요 | 없음 | input |
| btnItemId | Assign | UsrButton | layoutControlItem2 | 없음 | 해당없음 | btnItem_Click | 팝업 버튼 |
| cboValid | Assign | UsrComboBox | Valid | 확인 필요 | 확인 필요 | 없음. 목록 E03 | Wijmo ComboBox |
| rgrpDivisionType | 3개 폼 | RadioGroup | 확인 필요(LayoutControlItem lciDivisionType) | Line 폼 Enabled false | 확인 필요 | rgrpDivisionType_SelectedIndexChanged | 라디오 그룹 |
| btnColumn | Assign | UsrButton | 확인 필요 | 없음 | 해당없음 | btnColumn_Click | 버튼 |
| btnButtonList | Line, Model | UsrButtonList | 없음 | 없음 | 해당없음 | btnButtonList_UsrButtonList_Click_Detected | 공통 버튼 목록 |
| tbcAll | Assign | TabControl | 없음 | 확인 필요 | 해당없음 | 없음 | 탭 |
| tabAssign | Assign | TabPage | 확인 필요 | 없음 | 해당없음 | 없음 | 탭 1 |
| tabSOP | Assign | TabPage | 확인 필요 | 없음 | 해당없음 | 없음 | 탭 2 |
| spdAssign | 3개 폼 | FpSpread | 없음 | Line 폼 Dock Fill | 해당없음 | spdAssign_CellClick, spdAssign_Change, spdAssign_ComboSelChange, spdAssign_CellDoubleClick, spdAssign_TopChange | Wijmo FlexGrid |
| spdMain_Sheet1 | 3개 폼 | SheetView | 없음 | 없음 | 해당없음 | 없음 | FlexGrid 기본 시트 |
| spdSOP | Assign | FpSpread | 없음 | 확인 필요 | 해당없음 | 등록 0건 | Wijmo FlexGrid |
| spdSOP_Sheet1 | Assign | SheetView | 없음 | 없음 | 해당없음 | 없음 | FlexGrid 기본 시트 |
| panel1 | Assign | Panel | 없음 | 없음 | 해당없음 | 없음 | tabSOP 버튼 영역 |
| btnSopNew | Assign | Button | 확인 필요 | 없음 | 해당없음 | btnSopNew_Click | 버튼 |
| btnAddVersion | Assign | UsrButton | 확인 필요 | 없음 | 해당없음 | 등록 0건 | 버튼. 구현 여부 확인 필요 |

## 4. 그리드 명세

### 4-1. 시트 요약

| 시트 | Spread | 폼 | 탭 | 헤더 행 | 표시 컬럼 수 | 날짜 컬럼 | division별 표시 | 편집 가능 여부 |
|---|---|---|---|---:|---:|---|---|---|
| ASSEMBLY | spdAssign | Assign | tabAssign | 3 | 20 | SCP0104_GET_SPREAD_TITLE 생성 | 14개 division 같음 | 컬럼별 LOCK 메타 미포함, 확인 필요 |
| ELTR | spdAssign | Assign | tabAssign | 3 | 21 | SCP0104_GET_SPREAD_TITLE 생성 | 14개 division 같음 | 확인 필요 |
| SOP_ASSEMBLY | spdSOP | Assign | tabSOP | 1 | 20 | 없음 | 14개 division 같음 | 확인 필요 |
| SOP_ELTR | spdSOP | Assign | tabSOP | 1 | 20 | 없음 | 14개 division 같음 | 확인 필요 |
| LINE | spdAssign | SCP0104_CAPA_Line | 없음 | 1 | 14 | 없음 | 14개 division 같음 | CHK 체크 가능. 나머지 확인 필요 |
| SOP_MODEL_ASSEMBLY | spdAssign | Model | 없음 | 1 | 17 | 없음 | 14개 division 같음 | CHK 체크 가능. 나머지 확인 필요 |
| SOP_MODEL_ELTR | spdAssign | Model | 없음 | 1 | 17 | 없음 | 14개 division 같음 | CHK 체크 가능. 나머지 확인 필요 |

division 14개: 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC.

### 4-2. 시트별 컬럼

셀 값: 기본, 필수(USER_SELECTABLE_FLAG 'N'), 숨김, '-'(시트에 없음). 타입은 메타 CELL_CONTROL_OBJECT_TYPE_CODE 값 미포함이라 CHK 외 확인 필요.

| 컬럼 | 헤더 | 타입 | 출처 | ASSEMBLY | ELTR | LINE | SOP_ASSEMBLY | SOP_ELTR | SOP_MODEL_ASSEMBLY | SOP_MODEL_ELTR |
|---|---|---|---|---|---|---|---|---|---|---|
| CHK | V | CheckBox(chk, 폭 25, Center) | HARDCODED | - | - | 기본 | - | - | 기본 | 기본 |
| COMPANY_ID | Company* | 확인 필요 | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| COMPANY_NAME | Company Name | 확인 필요 | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| DIVISION_ID | Div* | 확인 필요 | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| DUMMY_YN | Dummy | 확인 필요 | META | 기본 | 기본 | - | - | - | - | - |
| ELTR_LN_TP_CD | 시트별 상이(4-3) | 확인 필요 | META | 필수 | 기본 | - | 기본 | 기본 | 기본 | 기본 |
| EQUIPMENT_ID | Equipment | 확인 필요 | META | - | 숨김 | - | - | - | - | - |
| EQUIPMENT_NAME | Equipment Name | 확인 필요 | META | - | 숨김 | - | - | - | - | - |
| FACTORY_ID | Building* | 확인 필요 | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| FACTORY_NAME | Building Name | 확인 필요 | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| ITEM_ID | 시트별 상이(4-3) | 확인 필요 | META | 기본 | 필수 | - | - | - | 숨김 | 숨김 |
| LANE_QTY | Lane Number | 확인 필요 | META | - | 필수 | - | - | - | - | - |
| LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | - | - | 기본 | 기본 | 기본 | - | - |
| LAST_UPDATED_BY | Last Updated By | 확인 필요 | META | - | - | 기본 | 기본 | 기본 | - | - |
| LINE_ID | Line* | 확인 필요 | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| LINE_NAME | Line Name | 확인 필요 | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| NICK_NAME | 시트별 상이(4-3) | 확인 필요 | META | 필수 | 필수 | - | - | - | 숨김 | 숨김 |
| OPERATION_ID | Operation* | 확인 필요 | META | 기본 | 기본 | - | 기본 | 기본 | 기본 | 기본 |
| OPERATION_NAME | Operation Name | 확인 필요 | META | 필수 | 기본 | - | 기본 | 기본 | 기본 | 기본 |
| PLANT_ID | Plant* | 확인 필요 | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| PLANT_NAME | Plant Name | 확인 필요 | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| SITE_ID | Site* | 확인 필요 | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| SITE_NAME | Site Name | 확인 필요 | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| SOP_DDN | SOP_DDN | 확인 필요 | META | - | - | - | 숨김 | 숨김 | - | - |
| SOP_DT | SOP | 확인 필요 | META | - | - | - | 기본 | 기본 | - | - |
| SOP_YM | SOP_YM | 확인 필요 | META | - | - | - | 숨김 | 숨김 | - | - |
| VALID_YN | Valid | 확인 필요 | META | 필수 | 필수 | - | 기본 | 기본 | - | - |
| VER_ID | Ver | 확인 필요 | META | 기본 | 기본 | - | 기본 | 기본 | 기본 | 기본 |
| VER_SEQ | Seq | 확인 필요 | META | 기본 | 기본 | - | 기본 | 기본 | 기본 | 기본 |
| (날짜 컬럼) | SP 결과 | 확인 필요 | SP 생성(SCP0104_GET_SPREAD_TITLE) | 있음 | 있음 | - | - | - | - | - |
| 표시 합계(날짜 제외) | | | | 20 | 21 | 14 | 20 | 20 | 17 | 17 |

### 4-3. 시트별 라벨 차이

| 컬럼 | ASSEMBLY | ELTR | SOP_ASSEMBLY | SOP_ELTR | SOP_MODEL_ASSEMBLY | SOP_MODEL_ELTR |
|---|---|---|---|---|---|---|
| ELTR_LN_TP_CD | Line Type* | Equipment Type | Line Type* | Equipment Type | Line Type* | Equipment Type |
| ITEM_ID | Model | Model* | - | - | Model | Model |
| NICK_NAME | Basic Nickname* | Nickname | - | - | Basic Nickname | Nickname* |

### 4-4. 코드 표시 변경

| 대상 | 조건 | 처리 | 근거 |
|---|---|---|---|
| ASSEMBLY, ELTR 의 DIVISION_ID, LINE_NAME, PLANT_NAME, FACTORY_NAME, OPERATION_NAME | IsEditModes["DIC_GET_CAPA_LINE_ASSIGN"] false | 폭 0 | SetVisibleSheetColumns:4424~4443 |
| 같은 5개 컬럼 | IsEditModes["DIC_GET_CAPA_LINE_ASSIGN"] true | 폭 40, 120, 140, 120, 120 | SetVisibleSheetColumns:4468~4487 |
| SOP_ASSEMBLY, SOP_ELTR | isPageSOP | IsEditModes["DIC_GET_CAPA_LINE_SOP"] 기준 표시 컬럼 목록 적용. 목록 원문 확인 필요 | SetVisibleSheetColumns:4378 |
| LINE | 항상 | 현재 시트만 Visible | InitSpread:566 |
| 헤더 스타일 | 항상 | Parent "ColumnHeaderDefaultEnhanced", NoteIndicatorColor Red, 정렬 General | InitializeComponent |

## 5. 액션 명세

엔드포인트 원문:

- E01 `SCP.SCP0104_CHECK_NAME_ON_DUMMY_CODE`
- E02 `SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR`
- E03 `biz:CommonData.YesOrNo`
- E04 `SCP.SCP0104_GET_SPREAD_TITLE`
- E05 `SCP.SCP0104_ADD_CAPA_NEW_VERSION`
- E06 `SCP.SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_ELTR|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR`
- E07 `SCP.SCP0104_GET_CAPA_LINE_SOP_ASSEMBLY|SCP.SCP0104_GET_CAPA_LINE_SOP_ELTR`
- E08 `SCP.SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY`
- E09 `SCP.SCP0104_SAVE_CAPA_LINE_ASSIGN_ELTR`
- E10 `SCP.SCP0104_SAVE_CAPA_LINE_SOP_ASSEMBLY|SCP.SCP0104_SAVE_CAPA_LINE_SOP_ELTR`
- E11 `XIF_DW.DW0105_GET_RESULT`
- E12 `SCP.SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_ELTR|SCP.SCP0104_GET_CAPA_LINE_SOP_ASSEMBLY|SCP.SCP0104_GET_CAPA_LINE_SOP_ELTR|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR|SCP.SCP0104_GET_CAPA_LINE_ASSEMBLY|SCP.SCP0104_GET_CAPA_LINE_ELTR`

| No | 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|---|
| A01 | 화면 열기(Assign) | `Form_Load` | InitControls → RefreshValid. CreateSpread → RefreshSheetHeaderAssign → GetSpdTitleAssign | E03 `biz:CommonData.YesOrNo`, E04 `SCP.SCP0104_GET_SPREAD_TITLE` | cboValid 목록, ASSEMBLY, ELTR 헤더 |
| A02 | 화면 열기(Line) | `Form_Load` | _FindData → FindData → SetQueryInfoGet:826 | E12 `SCP.SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_ELTR\|SCP.SCP0104_GET_CAPA_LINE_SOP_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_SOP_ELTR\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR\|SCP.SCP0104_GET_CAPA_LINE_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_ELTR` | LINE 시트 |
| A03 | 화면 열기(Model) | `Form_Load` | _FindData → FindData → SetQueryInfoGet:1084 | E02 `SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR` | SOP_MODEL_ASSEMBLY 또는 SOP_MODEL_ELTR 시트 |
| A04 | cboDivision 변경 | `cboDivision_SelectedIndexChanged` | BeforeFindDataAssign → RefreshSheetHeaderAssign → GetSpdTitleAssign | E04 `SCP.SCP0104_GET_SPREAD_TITLE` | spdAssign 헤더 재생성 |
| A05 | cboVersion 변경 | `cboVersion_SelectedIndexChanged` | A04 와 같음 | E04 | spdAssign 헤더 재생성 |
| A06 | cboVersionSeq 변경 | `cboVersionSeq_SelectedIndexChanged` | A04 와 같음 | E04 | spdAssign 헤더 재생성 |
| A07 | rgrpDivisionType 변경 | `rgrpDivisionType_SelectedIndexChanged` | A04 와 같음. ASSEMBLY, ELTR 시트 전환 연결 확인 필요 | E04 | spdAssign 헤더 재생성 |
| A08 | btnColumn 클릭 | `btnColumn_Click` | A04 와 같음 | E04 | spdAssign 헤더 재생성 |
| A09 | clbSite 변경 | `clbSite_SelectedIndexChanged` | 엔드포인트 추출 0건. 하위 목록 갱신 확인 필요 | 없음 | 확인 필요 |
| A10 | clbPlant 변경 | `clbPlant_SelectedIndexChanged` | 엔드포인트 추출 0건 | 없음 | 확인 필요 |
| A11 | clbFactory 변경 | `clbFactory_SelectedIndexChanged` | 엔드포인트 추출 0건 | 없음 | 확인 필요 |
| A12 | clbLine 변경 | `clbLine_SelectedIndexChanged` | 엔드포인트 추출 0건 | 없음 | 확인 필요 |
| A13 | clbOperation 변경 | `clbOperation_SelectedIndexChanged` | 엔드포인트 추출 0건 | 없음 | 확인 필요 |
| A14 | 조회(tabAssign) | FindButton | _FindDataAssign → FindDataAssign → SetQueryInfoGetAssign:4633. AfterFindDataAssign 이 `_defaultDataModel_Changed` 해제 → 재등록 | E06 `SCP.SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_ELTR\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR` | ASSEMBLY 또는 ELTR 시트 |
| A15 | 조회(tabSOP) | FindButton | _FindDataSOP → FindDataSOP → SetQueryInfoGetSOP:4666 | E07 `SCP.SCP0104_GET_CAPA_LINE_SOP_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_SOP_ELTR` | SOP_ASSEMBLY 또는 SOP_ELTR 시트 |
| A16 | 저장(tabAssign) | SaveButton | SaveData → SaveDataAssign → SetQueryInfoSaveAssign → ASSEMBLY:4952 또는 ELTR:5051. 같은 경로에 SetQueryInfoGetAssign | E08 `SCP.SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY`, E09 `SCP.SCP0104_SAVE_CAPA_LINE_ASSIGN_ELTR`, E06 | AfterSaveData result_code, result_cnt |
| A17 | 저장(tabSOP) | SaveButton | SaveData → SaveDataSOP → SetQueryInfoSaveSOP:5157. 같은 경로에 SetQueryInfoGetSOP | E10 `SCP.SCP0104_SAVE_CAPA_LINE_SOP_ASSEMBLY\|SCP.SCP0104_SAVE_CAPA_LINE_SOP_ELTR`, E07 | AfterSaveData result_code, result_cnt |
| A18 | btnButtonList 클릭(Line) | `btnButtonList_UsrButtonList_Click_Detected` | FindButton → _FindData → FindData → SetQueryInfoGet:826 | E12 | LINE 시트 |
| A19 | btnButtonList 클릭(Model) | `btnButtonList_UsrButtonList_Click_Detected` | FindButton → _FindData → FindData → SetQueryInfoGet:1084 | E02 | SOP_MODEL_ASSEMBLY 또는 SOP_MODEL_ELTR 시트 |
| A20 | spdAssign 셀 변경 | `spdAssign_Change` | CheckDummyName → CheckValidName → CheckNameOnDummyCodeDB:2970 | E01 `SCP.SCP0104_CHECK_NAME_ON_DUMMY_CODE` | 결과 CODE 읽음. 셀 반영 확인 필요 |
| A21 | 데이터 모델 변경 | `_defaultDataModel_Changed` | 2566, 2567 해제 → CheckDummyName → CheckValidName → CheckNameOnDummyCodeDB → 2660, 2661 재등록 | E01 | A20 과 같음 |
| A22 | spdAssign 셀 더블클릭 | `spdAssign_CellDoubleClick` | 5737, 5738 해제 → 처리 → 5746, 5747 재등록. 엔드포인트 추출 0건 | 없음 | 확인 필요 |
| A23 | spdAssign 콤보 선택 | `spdAssign_ComboSelChange` | 엔드포인트 추출 0건 | 없음 | 확인 필요 |
| A24 | spdAssign 셀 클릭 | `spdAssign_CellClick` | 3개 폼 등록. 엔드포인트 추출 0건 | 없음 | 확인 필요 |
| A25 | spdAssign 스크롤 | `spdAssign_TopChange` | Assign 등록(2211). Line, Model 은 해제 행만 있음 | 없음 | 확인 필요 |
| A26 | btnSopNew 클릭 | `btnSopNew_Click` | 엔드포인트 추출 0건 | 없음 | 확인 필요 |
| A27 | btnItemId 클릭 | `btnItem_Click` | ShowItem:5860 | 없음 | txtItem 반영 여부 확인 필요 |
| A28 | btnAddVersion | 등록 0건 | SetQueryInfoAddNewVersion:4608, AfterAddNewVersion:4342 result_code. 진입점 미연결 | E05 `SCP.SCP0104_ADD_CAPA_NEW_VERSION` | 확인 필요 |
| A29 | 없음 | 등록 0건 | SetQueryInfoTestIF:6085. 진입점 미연결, DB 에 SP 없음 | E11 `XIF_DW.DW0105_GET_RESULT` | 해당없음 |

## 6. 검증·메시지

| 검증 | 시점 | 근거 | 메시지 |
|---|---|---|---|
| Dummy 이름 검증 | spdAssign_Change, _defaultDataModel_Changed | CheckDummyName → CheckValidName → CheckNameOnDummyCodeDB(E01) | 문구 확인 필요 |
| 저장 결과 판정 | 저장 뒤 | AfterSaveData result_code, result_cnt | 문구 확인 필요 |
| 버전 추가 결과 | 진입점 미연결 | AfterAddNewVersion result_code | 문구 확인 필요 |
| 버전 진행 상태 | 확인 필요 | GetCurrVersionProgessStatus PROG_STAT | 저장 차단 여부, 문구 확인 필요 |
| 입력 필수 | 확인 필요 | 헤더 '*' 컬럼(4-2). 검증 코드 추출 0건 | 확인 필요 |

메시지 원문(SCM_ADM_MSG_M 키 포함) 추출 0건, 확인 필요.

## 7. 권한

| 구분 | 사실 |
|---|---|
| TB_FX_GroupMenuAuth | SCP0104 5행. C/R/U/D 값 미포함, 확인 필요 |
| R | FindButton, btnButtonList_UsrButtonList_Click_Detected |
| C/U | SaveButton |
| D | 진입점 추출 0건 |
| 버튼 권한 | btnSopNew, btnItemId, btnColumn, btnAddVersion 권한 연결 확인 필요 |

## 8. To-Be 전환 메모

| 대상 | AS-IS | To-Be 변경 |
|---|---|---|
| 그리드 | FpSpread 2개(spdAssign, spdSOP), 시트 전환 방식 | FlexGrid. 시트 7개를 화면별 컬럼 정의로 나눔. ASSEMBLY, ELTR 는 헤더 3행이라 columnHeaders 행 3개 필요 |
| 날짜 컬럼 | SCP0104_GET_SPREAD_TITLE 결과로 런타임 추가 | 헤더 조회 API 결과로 FlexGrid 컬럼 동적 생성 |
| 멀티 선택 | UsrCheckedList, GetCheckedListValue(CODE) | MultiSelect. 선택값 CODE 목록 전달 |
| 편집 모드 폭 | IsEditModes 로 컬럼 5개 폭 0 ↔ 40~140 | visible 또는 width 바인딩 |
| 이벤트 재진입 방지 | 핸들러 해제 → 재등록(2566~2661, 4507~4510, 5737~5747) | cellEditEnded 처리 중 플래그로 대체 |
| SP 이름 조합 | `_{?_sheet_name}`, `_{?_division_type_name}` 문자열 조합 | ASSEMBLY, ELTR 구분값으로 PKG 프로시저를 명시 호출. 조합 SQL ID 금지 |
| SQL 문법 | SP 안 STRING_SPLIT, #임시 테이블(#TBLSCP0104_*, #T_SCP0104_*), 동적 SQL 2곳, MERGE | Oracle 19c 로 변환. STRING_SPLIT 대체, 임시 테이블은 GTT 또는 WITH 절, 동적 SQL 은 피벗 컬럼 수 1000 한도 점검 |
| 셀 변경 SP | 셀 변경마다 E01(MERGE 포함) 호출 | 호출 시점(셀 변경, 저장)과 MERGE 유지 여부 결정 필요 |
| 제외 후보 | E05(진입점 미연결), E11(DB 에 SP 없음) | 구현 여부 결정 필요 |

## 9. 미확정

| No | 항목 |
|---|---|
| 1 | 라벨 원문 미수록 컨트롤: cboDivision, cboVersion, cboVersionSeq, txtPlanType, Assign 폼 clbSite, clbPlant, clbFactory, clbLine, clbOperation, clbElectrodeType, rgrpDivisionType, btnColumn, tabAssign, tabSOP, btnSopNew, btnAddVersion |
| 2 | tbcAll 크기, Model 폼 영역 크기, 조회조건 컨트롤별 행 위치 |
| 3 | usrLayoutControl1, btnAddVersion parent |
| 4 | 컬럼별 셀 타입, 편집 가능 여부(메타 CELL_CONTROL_OBJECT_TYPE_CODE, LOCK 값) |
| 5 | SOP 탭 표시 컬럼 목록 원문(SetVisibleSheetColumns:4378) |
| 6 | 품목 팝업 화면ID, 팝업 결과 반영 컨트롤 |
| 7 | 메시지 원문 |

# SCP0080 화면 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 초기값, 표시 | TO-BE 후보 |
|---|---|---|---|---|
| cboDivision | UsrCombo | "Division*" (lblCombo1) | 필수 표시 * | Wijmo ComboBox |
| clbOperation | UsrCheckedList2 | "Operation" (layoutOperation) | | Wijmo MultiSelect |
| txtNickname | UsrMultiLineEditor | "NickName" (layoutNickName) | | 여러 줄 입력 컴포넌트, 공용 컴포넌트명 확인 필요 |
| txtModel | UsrMultiLineEditor | "Model" (layoutModel) | | 여러 줄 입력 컴포넌트, 공용 컴포넌트명 확인 필요 |
| chkFCST | UsrCheckBox | "FCST" | Checked false (.cs:490) | CheckBox |
| chkProduction | UsrCheckBox | "Production" | Checked false (.cs:491) | CheckBox |
| chkActive | UsrCheckBox | "Active" | Checked false (.cs:492), Visible false (designer:415) | 화면 미표시 |
| chkBOM | UsrCheckBox | "BOM" | Visible false (designer:454) | 화면 미표시 |
| spd81 | FpSpread | 시트 "Group Code Management - 81" | DockStyle.Fill 전환 | Wijmo FlexGrid |
| spd81_UC | FpSpread | 시트 "Group Code Management - 81_UC" | DockStyle.Fill 전환 | Wijmo FlexGrid |
| spd81_HM | FpSpread | 시트 "Group Code Management - 81_HM" | DockStyle.Fill 전환 | Wijmo FlexGrid |
| spd81_ST | FpSpread | 시트 "Group Code Management - 81_ST" | DockStyle.Fill 전환 | Wijmo FlexGrid |
| spd40 | FpSpread | 시트 "Group Code Management - 40" | DockStyle.Fill 전환 | Wijmo FlexGrid |
| spd82 | FpSpread | 시트 "Group Code Management - 82" | DockStyle.Fill 전환 | Wijmo FlexGrid |
| spdEtc | FpSpread | 시트 "Group Code Management" | DockStyle.Fill 전환 | Wijmo FlexGrid |

- layoutControlItem3(chkActive), layoutControlItem4(chkBOM) Text 는 "layoutControlItem1" 로 남아 있음. 화면 라벨로 쓰지 않음
- usrLayoutControl1(Dock Fill, 657x184)과 layoutControlGroup1 의 부모, 배치 대상은 Fact Pack 에 없음. 확인 필요
- imageList1 사용처 확인 필요

## 2. 화면 배치

- props.csv 에 SplitContainer 행 0건. 상하, 좌우 분할 없음
- 상단: usrConditionPanel1, Dock Top, 1798x41, UsrPanelType HidePanel. 안쪽 usrLayoutControl2(Dock Fill, 1798x41)에 조회조건 배치
- 조회조건 칸 크기: layoutModel 210x25, layoutNickName 210x25, layoutOperation 210x25, lblCombo1 201x25, layoutControlItem1(chkFCST) 59x25, layoutControlItem2(chkProduction) 82x25, emptySpaceItem1 688x25
- 본문: Spread 7개가 폼(this)에 겹쳐 있음. 디자이너 크기 179x72. SetVisibleSheet 가 1개만 DockStyle.Fill, Visible true 로 바꿈
- 조회조건 칸의 좌우 순서는 Location 값이 Fact Pack 에 없어 확인 필요

## 3. 시트별 Grid 컬럼

규칙: SCM_MST_SHEET_COLUMNS, PROGRAM_ID = SCP0080. 표시 = VISIBLE_FLAG, VALID_YN 'Y'. 헤더 2행. division 14종에서 컬럼 구성 차이 0건. 코드 하드코딩 컬럼 0건, 코드 변경은 ChangeColumnTitle:1786 의 Label 변경 1곳.

### 3-1. Group Code Management (spdEtc)

메타 24행, 표시 19, 숨김 5.

| 컬럼 | 라벨 | 표시 |
|---|---|---|
| BASIC_MODEL_CELL | Code | 기본 |
| BASIC_MODEL_PACK | Code | 기본 |
| BASIC_NICKNAME_CELL | NickName | 기본 |
| BASIC_NICKNAME_PACK | NickName | 기본 |
| CELL_MODEL | Code | 기본 |
| CELL_MODEL_NICKNAME | NickName | 기본 |
| DIVISION_ID | Division | 기본 |
| GROUP_CODE1 | Cell Group | 기본 |
| GROUP_CODE2 | Pack Group | 기본 |
| GROUP_CODE3 | Level2 | 기본 |
| GROUP_CODE4 | Level3 | 기본 |
| GROUP_CODE5 | Level4 | 기본 |
| ITEM_ID | Production Model | 기본 |
| ITEM_ID_ASSY | Assy Code | 기본 |
| NICK_NAME | NickName | 기본 |
| OPERATION_ID | Operation | 기본 |
| PIC_ID | ID | 기본 |
| PIC_NAME | Name | 기본 |
| REMARK | Remark | 기본 |
| SALES_FROM_YYYYMMDD | Effective Start | 숨김 |
| SALES_MODEL | Sales Model | 숨김 |
| SALES_PRIORITY | Priority | 숨김 |
| SALES_TO_YYYYMMDD | Effective End | 숨김 |
| SALES_VALID_YN | Valid | 숨김 |

### 3-2. Group Code Management - 40 (spd40)

메타 36행, 표시 34, 숨김 2.

| 컬럼 | 라벨 | 표시 |
|---|---|---|
| ATTRIBUTE7 | Discontinuation of SCP | 기본 |
| BASIC_CELL_CAPACITY | Cell Capacity | 숨김 |
| BASIC_END_CUSTOMER | End Customer | 기본 |
| BASIC_FINISHED_PRODUCT | Biz Type | 기본 |
| BASIC_MODEL_CELL | Code | 기본 |
| BASIC_MODEL_PACK | Code | 기본 |
| BASIC_NICKNAME_CELL | NickName | 기본 |
| BASIC_NICKNAME_CELL40 | Product level2 | 기본 |
| BASIC_NICKNAME_PACK | NickName | 기본 |
| BASIC_TOTAL_CAPACITY | Total Capacity(Wh) | 기본 |
| CELL_CF | GPLM Cell Conversion factor | 기본 |
| CELL_MODEL | Code | 기본 |
| CELL_MODEL_NICKNAME | NickName | 기본 |
| CELL_TYPE_GROUP_NAME | Product level1 | 기본 |
| DIVISION_ID | Division | 기본 |
| GROUP_CODE1 | Cell Group | 기본 |
| GROUP_CODE2 | Pack Group | 기본 |
| GROUP_CODE3 | Process (S&OP Report) | 기본 |
| GROUP_CODE9 | Product level4 | 기본 |
| ITEM_ID | Production Model | 기본 |
| ITEM_ID_ASSY | Assy Code | 기본 |
| MODEL_TYPE_NAME_40 | Model Type | 기본 |
| NICK_NAME | NickName | 기본 |
| NICKNAME_40 | Product level3 | 기본 |
| OPERATION_ID | Operation | 기본 |
| PIC_ID | ID | 기본 |
| PIC_NAME | Name | 기본 |
| PLANT_ID | Plant code | 기본 |
| PLANT_NAME | Plant | 기본 |
| REMARK | Remark | 기본 |
| SALES_MODEL | Sales Model | 숨김 |
| SCP_EXTRA_SPEC | Extra spec | 기본 |
| STATUS_ACTIVE | Active | 기본 |
| STATUS_MASS | Plan | 기본 |
| STATUS_NEW | New | 기본 |
| STATUS_PROTOTYPE | Prototype | 기본 |

### 3-3. Group Code Management - 81 계열 (spd81)

`Group Code Management - 81`, `Group Code Management - 81_HD`, `Group Code Management - 81_HG`, `Group Code Management - 81_HM` 4개 시트는 메타 44행, 표시 35, 숨김 9 이고 컬럼과 라벨이 같음. `Group Code Management - 81_ST` 는 Fact Pack 에 보이는 GROUP_CODE7 행까지 같고 이후 행은 잘림. `Group Code Management - 81_UC` 행은 Fact Pack 에서 잘림. 81_ST, 81_UC 표시 35건은 12장 집계값이고 컬럼 목록은 grid_effective.csv 원본 확인 필요.

| 컬럼 | 라벨 | 표시 |
|---|---|---|
| APPLICATION_NAME | Application | 기본 |
| ATTRIBUTE7 | Discontinuation of SCP | 기본 |
| BASIC_APPLICATION | Application | 숨김 |
| BASIC_CELL_CAPACITY | Cell Capacity | 숨김 |
| BASIC_CELL_TYPE | Cell Type | 기본 |
| BASIC_END_CUSTOMER | End Customer | 기본 |
| BASIC_FINISHED_PRODUCT | Biz Type | 기본 |
| BASIC_MODEL_CELL | Code | 기본 |
| BASIC_MODEL_PACK | Code | 기본 |
| BASIC_NICKNAME_CELL | NickName | 기본 |
| BASIC_NICKNAME_PACK | NickName | 기본 |
| BASIC_TOTAL_CAPACITY | Total Capacity | 숨김 |
| BIZ_TYPE | Model Type | 기본 |
| CELL_CF | GPLM Cell Conversion factor | 기본 |
| CELL_MODEL | Code | 기본 |
| CELL_MODEL_NICKNAME | NickName | 기본 |
| DIVISION_ID | Division | 기본 |
| GROUP_CODE1 | Cell Nickname | 기본 |
| GROUP_CODE2 | Pack Group | 기본 |
| GROUP_CODE3 | Demand management | 기본 |
| GROUP_CODE4 | Supply management | 기본 |
| GROUP_CODE5 | Product level3 | 기본 |
| GROUP_CODE6 | Product level1 | 기본 |
| GROUP_CODE7 | Product level2 | 기본 |
| ITEM_ID | Production Model | 기본 |
| ITEM_ID_ASSY | Assy Code | 기본 |
| LEVEL1_GROUP | Level1 Group | 숨김 |
| LEVEL2_CODE | Replacement  code | 기본 |
| MKT_DEPT | Marketing department | 기본 |
| NICK_NAME | NickName | 기본 |
| OPERATION_ID | Operation | 기본 |
| PIC_ID | ID | 기본 |
| PIC_NAME | Name | 기본 |
| REMARK | Remark | 기본 |
| REPLACEMENT | Replacement Y/N | 기본 |
| SALES_FROM_YYYYMMDD | Effective Start | 숨김 |
| SALES_MODEL | Sales Model | 숨김 |
| SALES_PRIORITY | Priority | 숨김 |
| SALES_TO_YYYYMMDD | Effective End | 숨김 |
| SALES_VALID_YN | Use | 숨김 |
| STATUS_ACTIVE | Active | 기본 |
| STATUS_MASS | Plan | 기본 |
| STATUS_NEW | New | 기본 |
| STATUS_PROTOTYPE | Prototype | 기본 |

### 3-4. Group Code Management - 82 (spd82)

표시 34건(12장 집계). 컬럼 목록은 Fact Pack 에서 잘림. grid_effective.csv 원본 확인 필요.

### 3-5. 시트 간 라벨 차이

| 컬럼 | Group Code Management | - 40 | - 81 계열 |
|---|---|---|---|
| GROUP_CODE1 | Cell Group | Cell Group | Cell Nickname |
| GROUP_CODE3 | Level2 | Process (S&OP Report) | Demand management |
| GROUP_CODE4 | Level3 | 메타 없음 | Supply management |
| GROUP_CODE5 | Level4 | 메타 없음 | Product level3 |
| BASIC_TOTAL_CAPACITY | 메타 없음 | Total Capacity(Wh), 표시 | Total Capacity, 숨김 |
| SALES_VALID_YN | Valid, 숨김 | 메타 없음 | Use, 숨김 |

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | Spread | 시트명 상수 |
|---|---|---|---|
| Group Code Management | META+코드연결 | spdEtc | SHEET_NAME_ETC |
| Group Code Management - 40 | META+코드연결 | spd40 | SHEET_NAME_40 |
| Group Code Management - 81 | META+코드연결 | spd81 | SHEET_NAME_81 |
| Group Code Management - 81_HD | 메타 정의만, 코드 미참조 | 없음 | 없음 |
| Group Code Management - 81_HG | 메타 정의만, 코드 미참조 | 없음 | 없음 |
| Group Code Management - 81_HM | META+코드연결 | spd81_HM | SHEET_NAME_81_HM |
| Group Code Management - 81_ST | META+코드연결 | spd81_ST | SHEET_NAME_81_ST |
| Group Code Management - 81_UC | META+코드연결 | spd81_UC | SHEET_NAME_81_UC |
| Group Code Management - 82 | META+코드연결 | spd82 | SHEET_NAME_82 |

- AddSheet 인수 끝 3개 값 `2 ¦ 1 ¦ 30` 은 7개 시트가 같음. 각 값의 뜻은 프레임워크 AddSheet 시그니처 확인 필요
- InitSpread81(605)은 SheetInfo 를 매개변수 si 로 받음. 81, 81_UC, 81_HM, 81_ST 4개 시트가 이 메서드를 같이 쓰는지 확인 필요

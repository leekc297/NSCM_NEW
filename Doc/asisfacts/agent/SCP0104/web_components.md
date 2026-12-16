# SCP0104 화면 컴포넌트

## 1. 컨트롤 → React/Wijmo 매핑

라벨은 props.csv 의 LayoutControlItem.Text 원문임. props.csv 309행 중 앞부분만 받아 라벨 미수록 항목은 확인 필요로 둠.

### 1-1. SCP0104_CAPA_Line_Assign

| 컨트롤 | AS-IS 유형 | LayoutControlItem | 라벨 원문 | 크기 | TO-BE 후보 |
|---|---|---|---|---|---|
| cboDivision | UsrCombo | Division | 확인 필요 | 148×20 | Wijmo ComboBox |
| cboVersion | UsrCombo | Division1 | 확인 필요 | 126×20 | Wijmo ComboBox |
| cboVersionSeq | UsrCombo | VersionSeq | 확인 필요 | 87×20 | Wijmo ComboBox |
| txtPlanType | TextBox | PlanType | 확인 필요 | 37×21, Enabled false | 읽기 전용 input |
| clbSite | UsrCheckedList | 확인 필요 | 확인 필요 | 166×21 | Wijmo MultiSelect |
| clbPlant | UsrCheckedList | 확인 필요 | 확인 필요 | 160×21 | Wijmo MultiSelect |
| clbFactory | UsrCheckedList | 확인 필요 | 확인 필요 | 246×21 | Wijmo MultiSelect |
| clbLine | UsrCheckedList | 확인 필요 | 확인 필요 | 265×21 | Wijmo MultiSelect |
| clbOperation | UsrCheckedList | lciOperation | 확인 필요 | 133×21 | Wijmo MultiSelect |
| clbElectrodeType | UsrCheckedList | lciElectrodeType | 확인 필요 | 133×21 | Wijmo MultiSelect |
| txtItem | TextBox | lciItem | Basic Nickname | 175×24 | input + 팝업 버튼 |
| btnItemId | UsrButton | layoutControlItem10 | layoutControlItem2 | 24×24 | 팝업 버튼 |
| cboValid | UsrComboBox | layoutControlItem9 | Valid | 60×20 | Wijmo ComboBox (YesOrNo) |
| rgrpDivisionType | RadioGroup | lciDivisionType | 확인 필요 | 292×24 | 라디오 그룹 |
| btnColumn | UsrButton | layoutControlItem1 | 확인 필요 | 24×24 | 버튼 |
| tbcAll | TabControl | | | 확인 필요 | 탭 |
| tabAssign | TabPage | | 확인 필요 | | 탭 1 |
| spdAssign | FpSpread | | | 확인 필요 | Wijmo FlexGrid (ASSEMBLY, ELTR) |
| tabSOP | TabPage | | 확인 필요 | | 탭 2 |
| spdSOP | FpSpread | | | 확인 필요 | Wijmo FlexGrid (SOP_ASSEMBLY, SOP_ELTR) |
| panel1 | Panel | | | 확인 필요 | tabSOP 안 버튼 영역 |
| btnSopNew | Button | | 확인 필요 | 확인 필요 | 버튼 |
| btnAddVersion | UsrButton | 확인 필요 | 확인 필요 | 확인 필요 | 버튼. 이벤트 등록 0건 |

### 1-2. SCP0104_CAPA_Line (폼 Text "CAPA Line Search")

| 컨트롤 | AS-IS 유형 | LayoutControlItem | 라벨 원문 | 크기 | TO-BE 후보 |
|---|---|---|---|---|---|
| cboDivision | UsrCombo | Division | 확인 필요 | 206×20 | Wijmo ComboBox |
| clbSite | UsrCheckedList | layoutControlItem8 | Site | 224×21 | Wijmo MultiSelect |
| clbPlant | UsrCheckedList | layoutControlItem2 | Plant | 264×21 | Wijmo MultiSelect |
| clbFactory | UsrCheckedList | layoutControlItem4 | Building | 180×21 | Wijmo MultiSelect |
| clbLine | UsrCheckedList | layoutControlItem6 | Line | 203×21 | Wijmo MultiSelect |
| rgrpDivisionType | RadioGroup | lciDivisionType | 확인 필요 | 296×24, Enabled false | 라디오 그룹 (비활성) |
| btnButtonList | UsrButtonList | layoutControlItem1 | | 254×25 | 버튼 목록 |
| spdAssign | FpSpread | | | 1484×506, Dock Fill | Wijmo FlexGrid (LINE) |

### 1-3. SCP0104_CAPA_Line_Assign_Model

controls.csv 에 cboDivision, clbSite, clbPlant, clbFactory, clbLine, clbOperation, clbElectrodeType, btnButtonList, spdAssign 이 있음. 라벨, 크기는 props.csv 잘림으로 확인 필요. Grid 는 SOP_MODEL_ASSEMBLY, SOP_MODEL_ELTR 시트를 씀.

## 2. 화면 배치

controls.csv 에 SplitContainer 0건임. 분할은 Dock 기준으로 산출함.

| 클래스 | 상단 | 하단 | 상:하 비율 | 좌우 분할 |
|---|---|---|---|---|
| SCP0104_CAPA_Line | usrConditionPanel1 Dock Top 1484×68, HidePanel | spdAssign Dock Fill 1484×506 | 68:506 = 11.8%:88.2% | 없음 |
| SCP0104_CAPA_Line_Assign | usrConditionPanel1 Dock Top 1346×110, HidePanel | tbcAll(tabAssign, tabSOP) | tbcAll 크기 확인 필요 | 없음 |
| SCP0104_CAPA_Line_Assign_Model | usrConditionPanel1 | spdAssign | 확인 필요 | 없음 |

- SCP0104_CAPA_Line_Assign 조회조건 그룹 layoutControlGroup2 크기 1346×116, 행 높이 32 기준 3행 배치임(116 / 32 ≒ 3.6, 행 수 확인 필요).
- SCP0104_CAPA_Line 조회조건 그룹 layoutControlGroup2 크기 1484×78, 행 높이 29 기준 2행 배치임.

## 3. 시트별 Grid 컬럼 (grid_effective 기준)

division 14개(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 값이 같아 division 열은 생략함. 셀 값은 기본, 필수, 숨김, 코드추가, '-' (시트에 없음).

| COLUMN | 라벨 | ASSEMBLY | ELTR | LINE | SOP_ASSEMBLY | SOP_ELTR | SOP_MODEL_ASSEMBLY | SOP_MODEL_ELTR |
|---|---|---|---|---|---|---|---|---|
| CHK | V | - | - | 기본, 코드추가 | - | - | 기본, 코드추가 | 기본, 코드추가 |
| COMPANY_ID | Company* | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| COMPANY_NAME | Company Name | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| DIVISION_ID | Div* | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| DUMMY_YN | Dummy | 기본 | 기본 | - | - | - | - | - |
| ELTR_LN_TP_CD | 시트별 상이 | 필수 | 기본 | - | 기본 | 기본 | 기본 | 기본 |
| EQUIPMENT_ID | Equipment | - | 숨김 | - | - | - | - | - |
| EQUIPMENT_NAME | Equipment Name | - | 숨김 | - | - | - | - | - |
| FACTORY_ID | Building* | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| FACTORY_NAME | Building Name | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| ITEM_ID | 시트별 상이 | 기본 | 필수 | - | - | - | 숨김 | 숨김 |
| LANE_QTY | Lane Number | - | 필수 | - | - | - | - | - |
| LAST_UPDATE_DATE | Last Update Date | - | - | 기본 | 기본 | 기본 | - | - |
| LAST_UPDATED_BY | Last Updated By | - | - | 기본 | 기본 | 기본 | - | - |
| LINE_ID | Line* | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| LINE_NAME | Line Name | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| NICK_NAME | 시트별 상이 | 필수 | 필수 | - | - | - | 숨김 | 숨김 |
| OPERATION_ID | Operation* | 기본 | 기본 | - | 기본 | 기본 | 기본 | 기본 |
| OPERATION_NAME | Operation Name | 필수 | 기본 | - | 기본 | 기본 | 기본 | 기본 |
| PLANT_ID | Plant* | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| PLANT_NAME | Plant Name | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| SITE_ID | Site* | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| SITE_NAME | Site Name | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| SOP_DDN | SOP_DDN | - | - | - | 숨김 | 숨김 | - | - |
| SOP_DT | SOP | - | - | - | 기본 | 기본 | - | - |
| SOP_YM | SOP_YM | - | - | - | 숨김 | 숨김 | - | - |
| VALID_YN | Valid | 필수 | 필수 | - | 기본 | 기본 | - | - |
| VER_ID | Ver | 기본 | 기본 | - | 기본 | 기본 | 기본 | 기본 |
| VER_SEQ | Seq | 기본 | 기본 | - | 기본 | 기본 | 기본 | 기본 |
| 표시 합계 | | 20 | 21 | 14 | 20 | 20 | 17 | 17 |

시트별 라벨 차이:

| COLUMN | ASSEMBLY | ELTR | SOP_ASSEMBLY | SOP_ELTR | SOP_MODEL_ASSEMBLY | SOP_MODEL_ELTR |
|---|---|---|---|---|---|---|
| ELTR_LN_TP_CD | Line Type* | Equipment Type | Line Type* | Equipment Type | Line Type* | Equipment Type |
| ITEM_ID | Model | Model* | - | - | Model | Model |
| NICK_NAME | Basic Nickname* | Nickname | - | - | Basic Nickname | Nickname* |

코드 하드코딩, 표시 변경:

- CHK: AddCheckColumn 헤더 "V", 폭 25, FPMerge.None, Center/Center. LINE(Line:548), SOP_MODEL 2개 시트(Model:678)에 적용함.
- ASSEMBLY, ELTR: 메타 컬럼 뒤에 SP 생성 날짜 컬럼이 붙음. 고정 컬럼 기준 이름 `_fixed_column_name`, 헤더 3행임.
- ASSEMBLY, ELTR: 편집 모드가 아니면 DIVISION_ID, LINE_NAME, PLANT_NAME, FACTORY_NAME, OPERATION_NAME 폭 0. 편집 모드면 40, 120, 140, 120, 120 임(Assign:4424~4487).
- SOP_ASSEMBLY, SOP_ELTR: IsEditModes[DIC_GET_CAPA_LINE_SOP] 기준으로 표시 컬럼 목록 적용함(Assign:4378). 목록 원문은 잘림으로 확인 필요.
- 헤더 스타일: Parent = "ColumnHeaderDefaultEnhanced", NoteIndicatorColor Red, 정렬 General.

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | Spread | 탭 | 선택 조건 |
|---|---|---|---|---|
| ASSEMBLY | META+코드연결 | spdAssign | tabAssign | _sheet_name = ASSEMBLY |
| ELTR | META+코드연결 | spdAssign | tabAssign | _sheet_name = ELTR |
| SOP_ASSEMBLY | META+코드연결 | spdSOP | tabSOP | _sheet_name = ASSEMBLY |
| SOP_ELTR | META+코드연결 | spdSOP | tabSOP | _sheet_name = ELTR |
| LINE | META+코드연결 | spdAssign (SCP0104_CAPA_Line) | 없음 | 시트 1개 |
| SOP_MODEL_ASSEMBLY | META+코드연결 | spdAssign (Model) | 없음 | _sheet_name = ASSEMBLY |
| SOP_MODEL_ELTR | META+코드연결 | spdAssign (Model) | 없음 | _sheet_name = ELTR |

- 선택 조건 열은 SP 이름 패턴(`_{?_sheet_name}`)에서 옮긴 값임. _sheet_name 을 rgrpDivisionType 값에서 정하는 줄은 확인 필요.
- SCP0104_CAPA_Line InitSpread:566 에서 `spdAssign.Sheets[i].Visible = (i == this._sheet_idx)` 로 현재 시트만 표시함.

=== FILE: analysis.md ===
# SCP0080 Group Code Management AS-IS 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0080 |
| 클래스 | SCP0080_GroupCodeManagement |
| 도메인 | SCP (Master) |
| 폼 Text | "SCP0080_GroupCodeManagement" (designer.cs:973) |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.csproj |
| Grid 구성 방식 | META(프레임워크) (+코드 표시/라벨 변경) |
| 엔드포인트 | 3건, 3건 MATCH |
| 주석 처리된 호출 | 0건 |

### 1-1. 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs | 1792 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs | 1059 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\Properties\AssemblyInfo.cs | 37 |
| shared | Fact Pack 표에 없음 | |
| legacy | Fact Pack 표에 없음, CSV 원본 확인 필요 | |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)

| 진입점 | 경로 | 호출 줄 | 엔드포인트 | SP |
|---|---|---:|---|---|
| FindButton | FindButton → FindData → FindDataMain → SetQueryInfoGet | 988 | `SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT` | SCP0080_GET_GROUP_CODE_MANAGEMENT |
| SaveButton | SaveButton → SaveData_Main → SaveData → SetQueryInfoSave | 1063 | `SCP.SCP0080_SAVE_GROUP_CODE_MANAGEMENT` | SCP0080_SAVE_GROUP_CODE_MANAGEMENT |
| SaveButton | SaveButton → SaveData_Main → SaveData → SetQueryInfoGet | 988 | `SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT` | SCP0080_GET_GROUP_CODE_MANAGEMENT |
| spd40.Change | SpdMain_Change → CheckUser | 1754 | `SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP` | SCP0050_GET_CAPA_PIC_USERINFO_POPUP |
| spd81.Change | SpdMain_Change → CheckUser | 1754 | `SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP` | SCP0050_GET_CAPA_PIC_USERINFO_POPUP |
| spd82.Change | SpdMain_Change → CheckUser | 1754 | `SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP` | SCP0050_GET_CAPA_PIC_USERINFO_POPUP |
| spdEtc.Change | SpdMain_Change → CheckUser | 1754 | `SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP` | SCP0050_GET_CAPA_PIC_USERINFO_POPUP |

- 저장 경로에서 SetQueryInfoGet 과 SetQueryInfoSave 를 둘 다 거침. 두 호출 순서와 저장 뒤 재조회 여부는 SaveData 본문 확인 필요
- 저장 결과는 AfterSaveData 가 `result.Tables[0].Rows[0]` 의 result_code(955행), result_cnt(957행)로 판정함
- CheckUser 는 SP 결과에서 USER_ID 를 읽음(1768행)

## 3. 엔드포인트 전체

| 엔드포인트 | 상태 | 호출 수 | SP | 참조 테이블 |
|---|---|---:|---|---|
| `SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT` | MATCH | 1 | SCP0080_GET_GROUP_CODE_MANAGEMENT | SCM_MST_SHEET_COLUMNS, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_ADM_LOOKUP_MASTER, DM_PLN_MKT_FCST_RESULT, SCM_MST_ITEM_SN, SCM_MST_SITE_ITEM_PRIORITY, SCM_MST_SITE, SCM_MST_PLANT_SN, SCM_MST_VENDOR, SCM_PLANT_M_SN, SCP_MST_FINAL_ITEM, SCP_MST_ITEM_CELL_CF, SCM_MST_SSO_USER_INFO, SCP_MST_CELL_PROD_ASSY_MAP, SCM_MST_MODEL_FINAL_ITEM_BOM_V, SCM_SYS_CALENDAR_M, SCP_ANL_PRODUCTION_PLAN_N, SCM_CODE_LOOKUP_VALUE (SELECT 18건) |
| `SCP.SCP0080_SAVE_GROUP_CODE_MANAGEMENT` | MATCH | 1 | SCP0080_SAVE_GROUP_CODE_MANAGEMENT | SCP_MST_FINAL_ITEM (SELECT, MERGE), SCP_MST_CELL_PROD_ASSY_MAP (SELECT), SCP_MST_FINAL_ITEM_H (INSERT), SCM_SYS_LOG_BATCH (INSERT) |
| `SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP` | MATCH | 1 | SCP0050_GET_CAPA_PIC_USERINFO_POPUP | SCM_MST_SSO_USER_INFO, SCM_MST_SSO_DEPT_INFO |

함수, 임시 테이블, 동적 SQL 목록은 oracle_migration.md 에 적음.

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 배선 위치 |
|---|---|---|---|
| this | Load | `Form_Load` | .ctor:449 |
| cboDivision | SelectedIndexChanged | `cboDivision_SelectedIndexChanged` | InitEvent:779 |
| spd81 | CellDoubleClick | `spdMain_CellDoubleClick` | InitEvent:781 |
| spd81 | KeyPress | `spdMain_KeyPress` | InitEvent:782 |
| spd81 | Change | `SpdMain_Change` | InitEvent:783 |
| spd82 | CellDoubleClick | `spdMain_CellDoubleClick` | InitEvent:785 |
| spd82 | KeyPress | `spdMain_KeyPress` | InitEvent:786 |
| spd82 | Change | `SpdMain_Change` | InitEvent:787 |
| spd40 | CellDoubleClick | `spdMain_CellDoubleClick` | InitEvent:789 |
| spd40 | KeyPress | `spdMain_KeyPress` | InitEvent:790 |
| spd40 | Change | `SpdMain_Change` | InitEvent:791 |
| spdEtc | CellDoubleClick | `spdMain_CellDoubleClick` | InitEvent:793 |
| spdEtc | KeyPress | `spdMain_KeyPress` | InitEvent:794 |
| spdEtc | Change | `SpdMain_Change` | InitEvent:795 |

- spd81_HM, spd81_UC, spd81_ST 3개 Spread 는 events.csv 에 배선 행 0건임. 이 3개 시트에서 CheckUser 가 호출되지 않음
- spdMain_CellDoubleClick, spdMain_KeyPress 본문의 동작은 Fact Pack 에 없음. 확인 필요

## 5. Grid 구성 방식

구성 방식: `META(프레임워크) (+코드 표시/라벨 변경)`

- 컬럼 정의: SpreadInfo.SetSheetHeaderColumn 이 SCM_MST_SHEET_COLUMNS 를 읽어 만듦. 호출 위치 InitSpread:543, InitSpreadEtc:549, InitSpread40:555, InitSpread81:605, InitSpread82:614. 헤더 행 수 2
- 읽는 메타 컬럼: ATTRIBUTE1~5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG
- 시트 생성: CreateSpread 507~513 에서 AddSheet 7회, 515~521 GetSheetInfo 7회, 523~529 ChangeSheet 7회. InitSpreadMain:925 에서 `ChangeSheet(this._sheetName)`
- 코드 변경: ChangeColumnTitle:1786 에서 컬럼 Label 을 `title` 값으로 바꿈. 대상 컬럼과 호출 조건은 확인 필요
- designer.cs 632~935 의 7개 블록(Spread 1개당 4줄)은 ColumnHeaderDefaultEnhanced 스타일 정렬 General, NoteIndicatorColor Red 설정임

### 5-1. Spread 7개와 시트

| Spread | 시트명 | 메타 표시 컬럼 수 | 이벤트 배선 |
|---|---|---:|---|
| spd81 | Group Code Management - 81 | 35 | 있음 |
| spd81_UC | Group Code Management - 81_UC | 35 | 없음 |
| spd81_HM | Group Code Management - 81_HM | 35 | 없음 |
| spd81_ST | Group Code Management - 81_ST | 35 | 없음 |
| spd40 | Group Code Management - 40 | 34 | 있음 |
| spd82 | Group Code Management - 82 | 34 | 있음 |
| spdEtc | Group Code Management | 19 | 있음 |
| (Spread 없음) | Group Code Management - 81_HD | 35 | 해당없음 |
| (Spread 없음) | Group Code Management - 81_HG | 35 | 해당없음 |

### 5-2. division별 차이

- 메타 규칙 전개 결과 9개 시트는 division 14종(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC)에서 표시 컬럼 수가 같음. 메타의 DIVISION_ID 로 갈리는 컬럼 0건
- division 차이는 표시할 Spread 를 고르는 데서 생김. SetVisibleSheet(1521~1583)가 Spread 7개를 Visible false, DockStyle.None 으로 숨긴 뒤 1개를 DockStyle.Fill, Visible true 로 바꿈
- SetVisibleSheet 의 분기 조건(division 값과 Spread 대응)은 Fact Pack 에 없음. 확인 필요
- 81_HD, 81_HG 시트는 메타에만 있고 코드에서 이름을 쓰지 않음. 81_HD, 81_HG division 에서 어느 Spread 가 열리는지 확인 필요
- EE 계열 6종은 메타 전개 대상이지만 EE 전용 시트명이 없음. spdEtc 로 가는지 확인 필요

## 6. 확인 필요 항목

| 번호 | 내용 | 근거 위치 |
|---:|---|---|
| 1 | SetVisibleSheet 의 division → Spread 분기 조건 | .cs:1521~1583 |
| 2 | 81_HD, 81_HG 메타 시트 사용 여부 | SCM_MST_SHEET_COLUMNS, grid_effective.csv |
| 3 | spd81_HM, spd81_UC, spd81_ST 에 이벤트 배선이 없는 이유와 TO-BE 반영 여부 | InitEvent:779~795 |
| 4 | SaveData_Main:1489 의 SaveData 가 PersonalSettingPopup.SaveData 로 매칭됨. flow.csv 는 폼 SaveData 로 이어짐. 파서 매칭 오류 여부 | .cs:1489 |
| 5 | 저장 경로의 SetQueryInfoGet 호출 목적 | .cs:988 |
| 6 | ChangeColumnTitle 대상 컬럼과 title 값 | .cs:1786 |
| 7 | spdMain_CellDoubleClick, spdMain_KeyPress, cboDivision_SelectedIndexChanged 본문 동작 | .cs 본문 |
| 8 | getDivision:61, getOperation:75 의 콤보 데이터 출처 SP 또는 SQL | .cs:61, 75 |
| 9 | grid_effective.csv 81_ST 후반, 81_UC, 82 행이 Fact Pack 에서 잘림 | grid_effective.csv 원본 |

=== FILE: source_links.md ===
# SCP0080 소스 위치

기준 폴더: AS-IS GSCM 소스 루트. 경로 약칭

- CS = `06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs`
- DS = `06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.designer.cs`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:988](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L988) | SetQueryInfoGet | 988 | `SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT` 지정 |
| [CS:1063](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L1063) | SetQueryInfoSave | 1063 | `SCP.SCP0080_SAVE_GROUP_CODE_MANAGEMENT` 지정 |
| [CS:1754](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L1754) | CheckUser | 1754 | `SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP` 호출 |

## 2. 결과 컬럼 읽기

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:955](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L955) | AfterSaveData | 955 | `result.Tables[0].Rows[0]["result_code"]` |
| [CS:957](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L957) | AfterSaveData | 957 | `result.Tables[0].Rows[0]["result_cnt"]` |
| [CS:1768](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L1768) | CheckUser | 1768 | `x.Field<T>("USER_ID")` |

## 3. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:449](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L449) | .ctor | 449 | this.Load += Form_Load |
| [CS:779](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L779) | InitEvent | 779 | cboDivision.SelectedIndexChanged += cboDivision_SelectedIndexChanged |
| [CS:781](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L781) | InitEvent | 781~783 | spd81 CellDoubleClick, KeyPress, Change |
| [CS:785](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L785) | InitEvent | 785~787 | spd82 CellDoubleClick, KeyPress, Change |
| [CS:789](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L789) | InitEvent | 789~791 | spd40 CellDoubleClick, KeyPress, Change |
| [CS:793](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L793) | InitEvent | 793~795 | spdEtc CellDoubleClick, KeyPress, Change |

## 4. Grid 구성

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:61](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L61) | getDivision | 61 | CString.GetCheckedListValue (CODE) |
| [CS:75](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L75) | getOperation | 75 | CString.GetCheckedListValue (CODE) |
| [CS:490](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L490) | InitControls | 490~492 | chkFCST, chkProduction, chkActive Checked = false |
| [CS:507](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L507) | CreateSpread | 507~513 | AddSheet 7회 (81, 81_UC, 81_HM, 81_ST, 40, 82, Etc) |
| [CS:515](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L515) | CreateSpread | 515~521 | GetSheetInfo 7회 |
| [CS:523](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L523) | CreateSpread | 523~529 | ChangeSheet 7회 |
| [CS:542](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L542) | InitSpread | 542~543 | InitSheet, SetSheetHeaderColumn(_si, 2) |
| [CS:548](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L548) | InitSpreadEtc | 548~549 | InitSheet, SetSheetHeaderColumn(siEtc, 2) |
| [CS:554](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L554) | InitSpread40 | 554~555 | InitSheet, SetSheetHeaderColumn(si40, 2) |
| [CS:604](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L604) | InitSpread81 | 604~605 | InitSheet, SetSheetHeaderColumn(si, 2), si 는 매개변수 |
| [CS:613](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L613) | InitSpread82 | 613~614 | InitSheet, SetSheetHeaderColumn(si82, 2) |
| [CS:925](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L925) | InitSpreadMain | 925 | ChangeSheet(this._sheetName) |
| [CS:1489](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L1489) | SaveData_Main | 1489 | SaveData 호출 |
| [CS:1521](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L1521) | SetVisibleSheet | 1521~1540 | Spread 7개 Visible false, DockStyle.None |
| [CS:1546](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L1546) | SetVisibleSheet | 1546~1583 | 선택 Spread 1개 DockStyle.Fill, Visible true |
| [CS:1786](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L1786) | ChangeColumnTitle | 1786 | 컬럼 Label = title |

## 5. designer.cs 속성

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [DS:126](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.designer.cs#L126) | InitializeComponent | 126~132 | usrConditionPanel1 Dock Top, Size 1798x41, HidePanel |
| [DS:415](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.designer.cs#L415) | InitializeComponent | 415 | chkActive Visible = false |
| [DS:454](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.designer.cs#L454) | InitializeComponent | 454 | chkBOM Visible = false |
| [DS:563](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.designer.cs#L563) | InitializeComponent | 563 | lblCombo1 Text = "Division*" |
| [DS:632](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.designer.cs#L632) | InitializeComponent | 632~935 | Spread 7개 헤더 스타일 (블록 시작 632, 682, 732, 782, 832, 882, 932) |
| [DS:973](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.designer.cs#L973) | InitializeComponent | 973 | 폼 Text = "SCP0080_GroupCodeManagement" |

=== FILE: web_components.md ===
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

=== FILE: oracle_migration.md ===
# SCP0080 Oracle 전환 분석

## 1. 호출 SP 인벤토리

| SP | FoxQuery 키 | 호출 위치 | 참조 객체 수 |
|---|---|---|---:|
| `SCP0080_GET_GROUP_CODE_MANAGEMENT` | SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT | SetQueryInfoGet:988 | 24 |
| `SCP0080_SAVE_GROUP_CODE_MANAGEMENT` | SCP.SCP0080_SAVE_GROUP_CODE_MANAGEMENT | SetQueryInfoSave:1063 | 21 |
| `SCP0050_GET_CAPA_PIC_USERINFO_POPUP` | SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP | CheckUser:1754 | 3 |

### 1-1. SCP0080_GET_GROUP_CODE_MANAGEMENT

| 구분 | 객체 |
|---|---|
| SELECT 테이블, 뷰 | SCM_MST_SHEET_COLUMNS, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_ADM_LOOKUP_MASTER, SCM_CODE_LOOKUP_VALUE, DM_PLN_MKT_FCST_RESULT, SCM_MST_ITEM_SN, SCM_MST_SITE_ITEM_PRIORITY, SCM_MST_SITE, SCM_MST_PLANT_SN, SCM_MST_VENDOR, SCM_PLANT_M_SN, SCP_MST_FINAL_ITEM, SCP_MST_ITEM_CELL_CF, SCM_MST_SSO_USER_INFO, SCP_MST_CELL_PROD_ASSY_MAP, SCM_MST_MODEL_FINAL_ITEM_BOM_V, SCM_SYS_CALENDAR_M, SCP_ANL_PRODUCTION_PLAN_N |
| 함수 | FN_SCP0080_GET_GROUP_CODE_MANAGEMENT_TABLE, FN_GET_LOOKUP_VALUE, STRING_SPLIT |
| 임시 테이블 | #TBLGROUPCODE_SP0080 (INSERT) |
| 동적 SQL | DYNAMIC@SCP0080_GET_GROUP_CODE_MANAGEMENT |
| EXEC 체인 | 자기 자신 외 0건 |

### 1-2. SCP0080_SAVE_GROUP_CODE_MANAGEMENT

| 구분 | 객체 |
|---|---|
| 쓰기 대상 | SCP_MST_FINAL_ITEM (MERGE), SCP_MST_FINAL_ITEM_H (INSERT), SCM_SYS_LOG_BATCH (INSERT) |
| SELECT 테이블 | SCP_MST_FINAL_ITEM, SCP_MST_CELL_PROD_ASSY_MAP |
| 함수 | UF_FX_STRING_SPLIT |
| 임시 테이블 | #T_SCP0080_SAVE_SPLIT_DATA_A, _B, _G, _T (INSERT, SELECT), #T_SCP0080_SAVE_GROUP_CODE_MANAGEMENT (CREATE, INSERT, SELECT), #T_SCP0080_SAVE_GROUP_CODE_MANAGEMENT_CA (INSERT, SELECT) |
| EXEC 체인 | PR_SCM_SYS_LOG_BATCH |

### 1-3. SCP0050_GET_CAPA_PIC_USERINFO_POPUP

| 구분 | 객체 |
|---|---|
| SELECT 테이블 | SCM_MST_SSO_USER_INFO, SCM_MST_SSO_DEPT_INFO |
| EXEC 체인 | 없음 |
| 비고 | SCP0050 화면 SP 를 SCP0080 이 같이 씀. TO-BE 에서 공용 API 로 둘지 확인 필요 |

## 2. 공통코드 분기

- GET SP 가 FN_GET_LOOKUP_VALUE, SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_CODE_LOOKUP_VALUE 를 참조함
- code=X → 테이블 분기 값은 Fact Pack 에 추출 0건. SP 본문 확인 필요
- 화면 콤보: getDivision:61, getOperation:75 가 GetCheckedListValue 로 CODE 를 읽음. 콤보 원천 SP 또는 SQL 확인 필요

## 3. FoxQuery 미등록, 직접 호출 SP

- FoxQuery 미등록 0건. 엔드포인트 3건 MATCH
- 직접 호출 SQL 0건
- 주석 처리된 호출 0건

## 4. Oracle 전환 확인 포인트

| 번호 | SP | 대상 | 내용 |
|---:|---|---|---|
| 1 | SCP0080_GET_GROUP_CODE_MANAGEMENT | STRING_SPLIT | MSSQL 금지 키워드. Oracle 분리 함수나 REGEXP_SUBSTR 로 바꿈 |
| 2 | SCP0080_GET_GROUP_CODE_MANAGEMENT | DYNAMIC@ | 동적 SQL 문자열 안의 MSSQL 문법(ISNULL, + 문자열 연결, N'' 등) 확인 필요 |
| 3 | SCP0080_GET_GROUP_CODE_MANAGEMENT | FN_SCP0080_GET_GROUP_CODE_MANAGEMENT_TABLE | 테이블 반환 함수. Oracle PIPELINED 함수나 SELECT 내장 여부 결정 필요 |
| 4 | SCP0080_GET_GROUP_CODE_MANAGEMENT | SCM_MST_SHEET_COLUMNS | SP 가 시트 메타를 읽어 결과 컬럼을 만듦. 2번 동적 SQL 과 연결 여부 확인 필요 |
| 5 | SCP0080_GET_GROUP_CODE_MANAGEMENT | #TBLGROUPCODE_SP0080 | 임시 테이블 1개. GTT 또는 WITH 절 |
| 6 | SCP0080_SAVE_GROUP_CODE_MANAGEMENT | UF_FX_STRING_SPLIT | 분리 결과를 임시 테이블 4개(A, B, G, T)에 넣음. 각 접미사가 어느 그리드 값인지 확인 필요 |
| 7 | SCP0080_SAVE_GROUP_CODE_MANAGEMENT | 임시 테이블 6개 | CREATE 1건은 Oracle 런타임 DDL 불가. GTT 사전 생성 필요 |
| 8 | SCP0080_SAVE_GROUP_CODE_MANAGEMENT | MERGE SCP_MST_FINAL_ITEM | MSSQL MERGE 의 WHEN NOT MATCHED BY SOURCE 사용 여부 확인 필요. Oracle MERGE 는 미지원 |
| 9 | SCP0080_SAVE_GROUP_CODE_MANAGEMENT | SCP_MST_FINAL_ITEM_H | 이력 INSERT 의 OUTPUT 절 사용 여부 확인 필요 |
| 10 | SCP0080_SAVE_GROUP_CODE_MANAGEMENT | PR_SCM_SYS_LOG_BATCH | 공용 로그 SP. Oracle 판 존재 여부 확인 필요 |
| 11 | SCP0080_SAVE_GROUP_CODE_MANAGEMENT | 반환값 | 화면이 result_code, result_cnt 를 읽음(.cs:955, 957). Oracle SP 출력 커서 컬럼명 유지 필요 |
| 12 | SCP0050_GET_CAPA_PIC_USERINFO_POPUP | 반환값 | 화면이 USER_ID 를 읽음(.cs:1768) |

### 4-1. 난이도 근거

| SP | 근거 |
|---|---|
| SCP0080_GET_GROUP_CODE_MANAGEMENT | SELECT 18개 객체, 함수 3개, 임시 테이블 1개, 동적 SQL 1건, MSSQL 키워드 STRING_SPLIT 1건 |
| SCP0080_SAVE_GROUP_CODE_MANAGEMENT | 임시 테이블 6개(CREATE 1건 포함), MERGE 1건, 이력 INSERT 1건, 로그 SP EXEC 1건, 분리 함수 1개 |
| SCP0050_GET_CAPA_PIC_USERINFO_POPUP | SELECT 2개 테이블, 함수, 임시 테이블, 동적 SQL 0건 |

## 5. 메타 데이터

| 메타 테이블 | 행 수 | 전환 대상 |
|---|---:|---|
| dbo.SCM_MST_SHEET_COLUMNS | 359 | 시트 9개 컬럼 정의 이관 |
| dbo.TB_FX_SearchCondition | 62 | 조회조건 저장값 |
| dbo.TB_FX_Favorite | 16 | 즐겨찾기 |
| dbo.TB_FX_GroupMenuAuth | 6 | 메뉴 권한 |
| dbo.TB_FX_MenuItemInfo | 1 | 메뉴 |
| dbo.TB_FX_ProgramInfo | 1 | 프로그램 |
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 21 | SP 원문 백업. 이관 대상 여부 확인 필요 |

=== FILE: tobe_design.md ===
# SCP0080 TO-BE 설계 입력

## 1. 조회조건

| AS-IS 컨트롤 | 라벨 원문 | 필수 | 초기값 | 화면 표시 | SP 파라미터 |
|---|---|---|---|---|---|
| cboDivision | Division* | Y | 확인 필요 | 표시 | 확인 필요 |
| clbOperation | Operation | 확인 필요 | 확인 필요 | 표시 | 확인 필요 |
| txtNickname | NickName | 확인 필요 | 빈값 | 표시, 여러 줄 입력 | 확인 필요 |
| txtModel | Model | 확인 필요 | 빈값 | 표시, 여러 줄 입력 | 확인 필요 |
| chkFCST | FCST | N | false | 표시 | 확인 필요 |
| chkProduction | Production | N | false | 표시 | 확인 필요 |
| chkActive | Active | N | false | 미표시(Visible false) | 확인 필요 |
| chkBOM | BOM | N | 확인 필요 | 미표시(Visible false) | 확인 필요 |

- cboDivision 값이 바뀌면 cboDivision_SelectedIndexChanged 가 실행됨. 본문에서 SetVisibleSheet 를 부르는지 확인 필요
- chkActive, chkBOM 은 화면에 없지만 값이 SP 로 넘어가는지 확인 필요

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | 엔드포인트 | TO-BE API 후보 |
|---|---|---|---|
| 조회 | FindButton → FindData → FindDataMain → SetQueryInfoGet | SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT | 조회 API 1개 |
| 저장 | SaveButton → SaveData_Main → SaveData → SetQueryInfoSave | SCP.SCP0080_SAVE_GROUP_CODE_MANAGEMENT | 저장 API 1개 |
| 저장 경로 조회 | SaveButton → SaveData_Main → SaveData → SetQueryInfoGet | SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT | 저장 뒤 재조회 여부 확인 필요 |
| 셀 값 변경 | SpdMain_Change → CheckUser (spd40, spd81, spd82, spdEtc) | SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP | 사용자 확인 API. 대상 컬럼은 PIC_ID 로 추정되나 미확인 |
| 셀 더블클릭 | spdMain_CellDoubleClick | 엔드포인트 0건 | 동작 확인 필요 |
| 키 입력 | spdMain_KeyPress | 엔드포인트 0건 | 동작 확인 필요 |
| 화면 열기 | Form_Load | 엔드포인트 0건 | 시트 생성, 이벤트 배선 |
| Division 변경 | cboDivision_SelectedIndexChanged | 엔드포인트 0건 | 표시 Grid 전환 확인 필요 |

- 저장 결과 판정: result_code, result_cnt 2개 값
- 사용자 확인 결과: USER_ID 1개 값

## 3. division별 Grid 변형

| Grid | 시트 | 표시 컬럼 | 셀 변경 이벤트 |
|---|---|---:|---|
| spd81 | Group Code Management - 81 | 35 | 있음 |
| spd81_UC | Group Code Management - 81_UC | 35 | 없음 |
| spd81_HM | Group Code Management - 81_HM | 35 | 없음 |
| spd81_ST | Group Code Management - 81_ST | 35 | 없음 |
| spd40 | Group Code Management - 40 | 34 | 있음 |
| spd82 | Group Code Management - 82 | 34 | 있음 |
| spdEtc | Group Code Management | 19 | 있음 |

- 메타의 DIVISION_ID 조건으로 갈리는 컬럼 0건. division 14종에서 시트별 컬럼 수 같음
- 화면에는 Grid 1개만 보임. TO-BE 는 FlexGrid 1개에 division 별 시트명으로 컬럼 메타를 다시 읽는 방식이 후보임
- division → 시트 대응표는 SetVisibleSheet(1521~1583) 분기 확인 뒤 확정
- 81_HD, 81_HG 메타 시트는 코드 미참조. 이관 여부 결정 필요

## 4. 권한(C/R/U/D)

- 버튼 진입점 2개: FindButton(R), SaveButton(C/U, 삭제 포함 여부 확인 필요)
- 행 추가, 삭제 버튼 진입점은 Fact Pack 에 없음
- dbo.TB_FX_GroupMenuAuth 에 SCP0080 행 6건 있음. 그룹별 권한 값은 dbmeta_dbo_TB_FX_GroupMenuAuth.csv 확인 필요
- SAVE SP 는 SCP_MST_FINAL_ITEM 을 MERGE 함. MERGE 안의 DELETE 분기 여부 확인 필요

## 5. 미확정 사항

| 번호 | 내용 | 확인 방법 |
|---:|---|---|
| 1 | division → Spread 대응 | .cs SetVisibleSheet 1521~1583, cboDivision_SelectedIndexChanged 본문 |
| 2 | 조회조건 SP 파라미터 매핑 | .cs SetQueryInfoGet:988 주변 파라미터 설정 |
| 3 | 저장 파라미터와 분리 문자열 형식(A, B, G, T) | .cs SetQueryInfoSave:1063, SAVE SP 본문 |
| 4 | spd81_HM, spd81_UC, spd81_ST 셀 변경 시 사용자 확인 누락 처리 | InitEvent:779~795 |
| 5 | 81_HD, 81_HG 시트 이관 여부 | SCM_MST_SHEET_COLUMNS |
| 6 | ChangeColumnTitle 라벨 변경 대상 | .cs:1786 |
| 7 | 82, 81_UC, 81_ST 컬럼 상세 | grid_effective.csv 원본 |
| 8 | Division, Operation 콤보 데이터 원천 | .cs getDivision:61, getOperation:75 |
| 9 | SaveData_Main:1489 의 PersonalSettingPopup.SaveData 매칭 | 파서 결과와 .cs 본문 대조 |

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

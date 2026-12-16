# SCP0080 Group Code Management 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0080 |
| 화면명 | Group Code Management |
| 폼 Text | "SCP0080_GroupCodeManagement" |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1건) |
| Grid 구성 | META(프레임워크), ChangeColumnTitle:1786 라벨 변경 1곳 |
| 엔드포인트 | `SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT`, `SCP.SCP0080_SAVE_GROUP_CODE_MANAGEMENT`, `SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP` |

## 2. 화면 레이아웃

props.csv 에 SplitContainer 행 0건임. 상하, 좌우 분할 없음. 조회조건 패널 Dock Top, 본문 Spread 1개 Dock Fill 구성임. 폼 전체 높이가 Fact Pack 에 없어 상하 비율 미확인. 폭은 조회조건, 본문 100% 임.

```
this  SCP0080_GroupCodeManagement  (폼 Size 미확인)
│
├─ usrConditionPanel1   Dock Top, 1798x41, UsrPanelType HidePanel        [조회조건 영역]
│   └─ usrLayoutControl2   Dock Fill, 1798x41
│       └─ layoutControlGroup2   1798x45  (parent 미기재, 배치 순서 미확인)
│           ├─ lblCombo1          201x25  "Division*"  → cboDivision   146x20
│           ├─ layoutOperation    210x25  "Operation"  → clbOperation  147x21
│           ├─ layoutNickName     210x25  "NickName"   → txtNickname   150x21
│           ├─ layoutModel        210x25  "Model"      → txtModel      169x21
│           ├─ layoutControlItem1  59x25               → chkFCST        57x20 "FCST"
│           ├─ layoutControlItem2  82x25               → chkProduction  80x20 "Production"
│           ├─ layoutControlItem3  59x25               → chkActive      57x20 "Active"  Visible false
│           ├─ layoutControlItem4  59x25               → chkBOM         57x20 "BOM"     Visible false
│           └─ emptySpaceItem1    688x25
│
├─ [Grid 영역]  Spread 7개가 this 에 겹쳐 있음. 디자이너 크기 179x72
│   SetVisibleSheet 가 1개만 DockStyle.Fill, Visible true. 나머지 Visible false, DockStyle.None
│   ├─ spd81     → spd81_Sheet1
│   ├─ spd81_UC  → spd81_UC_Sheet1
│   ├─ spd81_HM  → spd81_HM_Sheet1
│   ├─ spd81_ST  → spd81_ST_Sheet1
│   ├─ spd40     → spd40_Sheet1
│   ├─ spd82     → spd82_Sheet1
│   └─ spdEtc    → spdEtc_Sheet1
│
└─ 위치 미확인: usrLayoutControl1 (Dock Fill, 657x184), layoutControlGroup1 (657x184),
               emptySpaceItem6 (90x10), imageList1
```

- 버튼 영역: FindButton, SaveButton 은 프레임워크 공통 버튼 진입점임. 화면 안 버튼 컨트롤 0건
- 팝업 영역: 화면 안 팝업 컨트롤 0건. CheckUser 가 쓰는 SP 이름에 POPUP 이 있으나 팝업 표시 여부 확인 필요
- 조회조건 칸 좌우 순서는 Location 값이 Fact Pack 에 없어 확인 필요. 위 표기 순서는 designer 선언 순서와 다름

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(props.csv Text 원문) | 초기값, 크기 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrLayoutControl1 | UsrLayoutControl | Text 없음 | Dock Fill, 657x184 | 해당없음 | 없음 | 배치 위치 확인 뒤 결정 |
| usrConditionPanel1 | UsrConditionPanel | Text 없음 | Dock Top, 1798x41, HidePanel | 해당없음 | 없음 | 조회조건 패널 공용 컴포넌트 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" (화면 라벨 아님) | Dock Fill, 1798x41 | 해당없음 | 없음 | 조회조건 레이아웃 |
| cboDivision | UsrCombo | "Division*" (lblCombo1) | 확인 필요, 146x20 | Y | cboDivision_SelectedIndexChanged | Wijmo ComboBox |
| clbOperation | UsrCheckedList2 | "Operation" (layoutOperation) | 확인 필요, 147x21 | 확인 필요 | 없음 | Wijmo MultiSelect |
| txtNickname | UsrMultiLineEditor | "NickName" (layoutNickName) | 확인 필요, 150x21 | 확인 필요 | 없음 | 여러 줄 입력 공용 컴포넌트 |
| txtModel | UsrMultiLineEditor | "Model" (layoutModel) | 확인 필요, 169x21 | 확인 필요 | 없음 | 여러 줄 입력 공용 컴포넌트 |
| chkFCST | UsrCheckBox | "FCST" | Checked false (.cs:490), 57x20 | N | 없음 | CheckBox |
| chkProduction | UsrCheckBox | "Production" | Checked false (.cs:491), 80x20 | N | 없음 | CheckBox |
| chkActive | UsrCheckBox | "Active" | Checked false (.cs:492), Visible false | N | 없음 | 화면 미표시. SP 전달 여부 확인 필요 |
| chkBOM | UsrCheckBox | "BOM" | Visible false (designer:454) | N | 없음 | 화면 미표시. SP 전달 여부 확인 필요 |
| spd40 | FpSpread | 시트 "Group Code Management - 40" | 179x72 | 해당없음 | spdMain_CellDoubleClick, spdMain_KeyPress, SpdMain_Change | Wijmo FlexGrid |
| spd40_Sheet1 | SheetView | 없음 | designer 기본 시트 | 해당없음 | 없음 | FlexGrid 컬럼 정의 |
| spdEtc | FpSpread | 시트 "Group Code Management" | 179x72 | 해당없음 | spdMain_CellDoubleClick, spdMain_KeyPress, SpdMain_Change | Wijmo FlexGrid |
| spdEtc_Sheet1 | SheetView | 없음 | designer 기본 시트 | 해당없음 | 없음 | FlexGrid 컬럼 정의 |
| spd81 | FpSpread | 시트 "Group Code Management - 81" | 179x72 | 해당없음 | spdMain_CellDoubleClick, spdMain_KeyPress, SpdMain_Change | Wijmo FlexGrid |
| spd81_Sheet1 | SheetView | 없음 | designer 기본 시트 | 해당없음 | 없음 | FlexGrid 컬럼 정의 |
| spd82 | FpSpread | 시트 "Group Code Management - 82" | 179x72 | 해당없음 | spdMain_CellDoubleClick, spdMain_KeyPress, SpdMain_Change | Wijmo FlexGrid |
| spd82_Sheet1 | SheetView | 없음 | designer 기본 시트 | 해당없음 | 없음 | FlexGrid 컬럼 정의 |
| spd81_HM | FpSpread | 시트 "Group Code Management - 81_HM" | 179x72 | 해당없음 | 없음 (배선 0건) | Wijmo FlexGrid |
| spd81_HM_Sheet1 | SheetView | 없음 | designer 기본 시트 | 해당없음 | 없음 | FlexGrid 컬럼 정의 |
| spd81_UC | FpSpread | 시트 "Group Code Management - 81_UC" | 179x72 | 해당없음 | 없음 (배선 0건) | Wijmo FlexGrid |
| spd81_UC_Sheet1 | SheetView | 없음 | designer 기본 시트 | 해당없음 | 없음 | FlexGrid 컬럼 정의 |
| spd81_ST | FpSpread | 시트 "Group Code Management - 81_ST" | 179x72 | 해당없음 | 없음 (배선 0건) | Wijmo FlexGrid |
| spd81_ST_Sheet1 | SheetView | 없음 | designer 기본 시트 | 해당없음 | 없음 | FlexGrid 컬럼 정의 |

- layoutControlItem3(chkActive), layoutControlItem4(chkBOM) Text 는 "layoutControlItem1" 로 남아 있음. 화면 라벨로 쓰지 않음
- designer 기본 시트(_Sheet1)와 CreateSpread AddSheet 로 추가한 시트의 관계는 확인 필요
- imageList1 사용처 확인 필요

## 4. Grid 명세

공통 사항:
- 출처: 전 컬럼 META(SCM_MST_SHEET_COLUMNS, PROGRAM_ID SCP0080). HARDCODED 컬럼 0건
- 헤더 2행(SetSheetHeaderColumn 인수 2). 상단 묶음 헤더 텍스트 출처 확인 필요
- division별 표시: 메타 전개 division 14종에서 컬럼별 표시 값 같음. 아래 표의 표시 열은 14종 공통 값임
- 타입, 편집 가능 여부: CELL_CONTROL_OBJECT_TYPE_CODE, 잠금 설정 값이 Fact Pack 에 없음. 전 컬럼 확인 필요
- ColumnHeaderDefaultEnhanced 스타일 정렬 General, NoteIndicatorColor Red (designer.cs 632~935, Spread 7개)
- AddSheet 인수 끝 3개 값 `2 ¦ 1 ¦ 30` 은 7개 시트가 같음. 값의 뜻은 프레임워크 AddSheet 시그니처 확인 필요

### 4-1. Group Code Management (spdEtc, spdEtc_Sheet1)

메타 24행, 표시 19, 숨김 5. 생성 InitSpreadEtc:549.

| 컬럼 | 헤더 | 출처 | 표시 |
|---|---|---|---|
| BASIC_MODEL_CELL | Code | META | 기본 |
| BASIC_MODEL_PACK | Code | META | 기본 |
| BASIC_NICKNAME_CELL | NickName | META | 기본 |
| BASIC_NICKNAME_PACK | NickName | META | 기본 |
| CELL_MODEL | Code | META | 기본 |
| CELL_MODEL_NICKNAME | NickName | META | 기본 |
| DIVISION_ID | Division | META | 기본 |
| GROUP_CODE1 | Cell Group | META | 기본 |
| GROUP_CODE2 | Pack Group | META | 기본 |
| GROUP_CODE3 | Level2 | META | 기본 |
| GROUP_CODE4 | Level3 | META | 기본 |
| GROUP_CODE5 | Level4 | META | 기본 |
| ITEM_ID | Production Model | META | 기본 |
| ITEM_ID_ASSY | Assy Code | META | 기본 |
| NICK_NAME | NickName | META | 기본 |
| OPERATION_ID | Operation | META | 기본 |
| PIC_ID | ID | META | 기본 |
| PIC_NAME | Name | META | 기본 |
| REMARK | Remark | META | 기본 |
| SALES_FROM_YYYYMMDD | Effective Start | META | 숨김 |
| SALES_MODEL | Sales Model | META | 숨김 |
| SALES_PRIORITY | Priority | META | 숨김 |
| SALES_TO_YYYYMMDD | Effective End | META | 숨김 |
| SALES_VALID_YN | Valid | META | 숨김 |

### 4-2. Group Code Management - 40 (spd40, spd40_Sheet1)

메타 36행, 표시 34, 숨김 2. 생성 InitSpread40:555.

| 컬럼 | 헤더 | 출처 | 표시 |
|---|---|---|---|
| ATTRIBUTE7 | Discontinuation of SCP | META | 기본 |
| BASIC_CELL_CAPACITY | Cell Capacity | META | 숨김 |
| BASIC_END_CUSTOMER | End Customer | META | 기본 |
| BASIC_FINISHED_PRODUCT | Biz Type | META | 기본 |
| BASIC_MODEL_CELL | Code | META | 기본 |
| BASIC_MODEL_PACK | Code | META | 기본 |
| BASIC_NICKNAME_CELL | NickName | META | 기본 |
| BASIC_NICKNAME_CELL40 | Product level2 | META | 기본 |
| BASIC_NICKNAME_PACK | NickName | META | 기본 |
| BASIC_TOTAL_CAPACITY | Total Capacity(Wh) | META | 기본 |
| CELL_CF | GPLM Cell Conversion factor | META | 기본 |
| CELL_MODEL | Code | META | 기본 |
| CELL_MODEL_NICKNAME | NickName | META | 기본 |
| CELL_TYPE_GROUP_NAME | Product level1 | META | 기본 |
| DIVISION_ID | Division | META | 기본 |
| GROUP_CODE1 | Cell Group | META | 기본 |
| GROUP_CODE2 | Pack Group | META | 기본 |
| GROUP_CODE3 | Process (S&OP Report) | META | 기본 |
| GROUP_CODE9 | Product level4 | META | 기본 |
| ITEM_ID | Production Model | META | 기본 |
| ITEM_ID_ASSY | Assy Code | META | 기본 |
| MODEL_TYPE_NAME_40 | Model Type | META | 기본 |
| NICK_NAME | NickName | META | 기본 |
| NICKNAME_40 | Product level3 | META | 기본 |
| OPERATION_ID | Operation | META | 기본 |
| PIC_ID | ID | META | 기본 |
| PIC_NAME | Name | META | 기본 |
| PLANT_ID | Plant code | META | 기본 |
| PLANT_NAME | Plant | META | 기본 |
| REMARK | Remark | META | 기본 |
| SALES_MODEL | Sales Model | META | 숨김 |
| SCP_EXTRA_SPEC | Extra spec | META | 기본 |
| STATUS_ACTIVE | Active | META | 기본 |
| STATUS_MASS | Plan | META | 기본 |
| STATUS_NEW | New | META | 기본 |
| STATUS_PROTOTYPE | Prototype | META | 기본 |

### 4-3. Group Code Management - 81 계열

대상 시트와 Spread:

| 시트 | Spread | 생성 | 컬럼 목록 |
|---|---|---|---|
| Group Code Management - 81 | spd81, spd81_Sheet1 | InitSpread81:605 | 아래 표 |
| Group Code Management - 81_HM | spd81_HM, spd81_HM_Sheet1 | InitSpread81:605 공유 여부 확인 필요 | 아래 표와 44행 같음 |
| Group Code Management - 81_ST | spd81_ST, spd81_ST_Sheet1 | InitSpread81:605 공유 여부 확인 필요 | GROUP_CODE7 행까지 같음. 이후 행은 Fact Pack 에서 잘림, grid_effective.csv 원본 확인 필요 |
| Group Code Management - 81_UC | spd81_UC, spd81_UC_Sheet1 | InitSpread81:605 공유 여부 확인 필요 | Fact Pack 에서 잘림. 표시 35건(12장 집계), grid_effective.csv 원본 확인 필요 |
| Group Code Management - 81_HD | 없음 | 코드 미참조 | 아래 표와 44행 같음. 화면 미사용 |
| Group Code Management - 81_HG | 없음 | 코드 미참조 | 아래 표와 44행 같음. 화면 미사용 |

메타 44행, 표시 35, 숨김 9.

| 컬럼 | 헤더 | 출처 | 표시 |
|---|---|---|---|
| APPLICATION_NAME | Application | META | 기본 |
| ATTRIBUTE7 | Discontinuation of SCP | META | 기본 |
| BASIC_APPLICATION | Application | META | 숨김 |
| BASIC_CELL_CAPACITY | Cell Capacity | META | 숨김 |
| BASIC_CELL_TYPE | Cell Type | META | 기본 |
| BASIC_END_CUSTOMER | End Customer | META | 기본 |
| BASIC_FINISHED_PRODUCT | Biz Type | META | 기본 |
| BASIC_MODEL_CELL | Code | META | 기본 |
| BASIC_MODEL_PACK | Code | META | 기본 |
| BASIC_NICKNAME_CELL | NickName | META | 기본 |
| BASIC_NICKNAME_PACK | NickName | META | 기본 |
| BASIC_TOTAL_CAPACITY | Total Capacity | META | 숨김 |
| BIZ_TYPE | Model Type | META | 기본 |
| CELL_CF | GPLM Cell Conversion factor | META | 기본 |
| CELL_MODEL | Code | META | 기본 |
| CELL_MODEL_NICKNAME | NickName | META | 기본 |
| DIVISION_ID | Division | META | 기본 |
| GROUP_CODE1 | Cell Nickname | META | 기본 |
| GROUP_CODE2 | Pack Group | META | 기본 |
| GROUP_CODE3 | Demand management | META | 기본 |
| GROUP_CODE4 | Supply management | META | 기본 |
| GROUP_CODE5 | Product level3 | META | 기본 |
| GROUP_CODE6 | Product level1 | META | 기본 |
| GROUP_CODE7 | Product level2 | META | 기본 |
| ITEM_ID | Production Model | META | 기본 |
| ITEM_ID_ASSY | Assy Code | META | 기본 |
| LEVEL1_GROUP | Level1 Group | META | 숨김 |
| LEVEL2_CODE | Replacement  code | META | 기본 |
| MKT_DEPT | Marketing department | META | 기본 |
| NICK_NAME | NickName | META | 기본 |
| OPERATION_ID | Operation | META | 기본 |
| PIC_ID | ID | META | 기본 |
| PIC_NAME | Name | META | 기본 |
| REMARK | Remark | META | 기본 |
| REPLACEMENT | Replacement Y/N | META | 기본 |
| SALES_FROM_YYYYMMDD | Effective Start | META | 숨김 |
| SALES_MODEL | Sales Model | META | 숨김 |
| SALES_PRIORITY | Priority | META | 숨김 |
| SALES_TO_YYYYMMDD | Effective End | META | 숨김 |
| SALES_VALID_YN | Use | META | 숨김 |
| STATUS_ACTIVE | Active | META | 기본 |
| STATUS_MASS | Plan | META | 기본 |
| STATUS_NEW | New | META | 기본 |
| STATUS_PROTOTYPE | Prototype | META | 기본 |

### 4-4. Group Code Management - 82 (spd82, spd82_Sheet1)

표시 34건(12장 집계). 생성 InitSpread82:614. 컬럼 목록은 Fact Pack 에서 잘림. grid_effective.csv 원본 확인 필요.

### 4-5. 시트 간 헤더 차이

| 컬럼 | Group Code Management | Group Code Management - 40 | Group Code Management - 81 계열 |
|---|---|---|---|
| GROUP_CODE1 | Cell Group | Cell Group | Cell Nickname |
| GROUP_CODE3 | Level2 | Process (S&OP Report) | Demand management |
| GROUP_CODE4 | Level3 | 메타 없음 | Supply management |
| GROUP_CODE5 | Level4 | 메타 없음 | Product level3 |
| BASIC_TOTAL_CAPACITY | 메타 없음 | Total Capacity(Wh), 표시 | Total Capacity, 숨김 |
| SALES_VALID_YN | Valid, 숨김 | 메타 없음 | Use, 숨김 |

## 5. 액션 명세

| 액션 | 핸들러, 경로 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 열기 | Form_Load (.ctor:449) | InitControls 초기값 설정, CreateSpread 시트 7개 생성, InitEvent 배선 13건. 호출 순서 확인 필요 | 없음 | 조회조건, Spread 7개 생성 |
| Division 변경 | cboDivision_SelectedIndexChanged (InitEvent:779) | 본문 확인 필요 | 없음 | 표시 Spread 전환 여부 확인 필요 |
| 조회 | FindButton → FindData → FindDataMain → SetQueryInfoGet:988 | 조회조건 파라미터 구성 확인 필요 | `SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT` | 표시 Spread 데이터 반영. 반영 코드 확인 필요 |
| 저장 | SaveButton → SaveData_Main → SaveData → SetQueryInfoSave:1063 | 변경 행 문자열 구성 확인 필요 | `SCP.SCP0080_SAVE_GROUP_CODE_MANAGEMENT` | AfterSaveData 가 result_code, result_cnt 판정 |
| 저장 경로 조회 | SaveButton → SaveData_Main → SaveData → SetQueryInfoGet:988 | 저장 전후 순서 확인 필요 | `SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT` | 재조회 여부 확인 필요 |
| 셀 값 변경 | SpdMain_Change → CheckUser:1754 (spd40, spd81, spd82, spdEtc) | 대상 컬럼 확인 필요 | `SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP` | USER_ID 읽음(1768). 후속 처리 확인 필요 |
| 셀 더블클릭 | spdMain_CellDoubleClick (spd40, spd81, spd82, spdEtc) | 본문 확인 필요 | 없음 | 확인 필요 |
| 키 입력 | spdMain_KeyPress (spd40, spd81, spd82, spdEtc) | 본문 확인 필요 | 없음 | 확인 필요 |

## 6. 검증, 메시지

- Fact Pack 에 메시지 원문 0건
- cboDivision 필수 표시 "Division*" 있음. 빈값 검증 위치, 메시지 확인 필요
- 저장 결과 메시지: result_code, result_cnt 로 분기함. 메시지 키와 원문 확인 필요
- CheckUser 결과 USER_ID 가 없을 때 메시지 확인 필요
- 확인 필요 항목 0건(Fact Pack 7장)

## 7. 권한

| 구분 | 사실 |
|---|---|
| R | FindButton 진입점 있음 |
| C, U | SaveButton 진입점 있음. SCP_MST_FINAL_ITEM MERGE |
| D | 행 삭제 진입점 Fact Pack 에 없음. MERGE DELETE 분기 확인 필요 |
| 메뉴 권한 | dbo.TB_FX_GroupMenuAuth 6건. 그룹별 값 확인 필요 |

## 8. To-Be 전환 메모

- Spread 7개 겹침 구조 → FlexGrid 1개에 division 별 시트명으로 컬럼 메타를 다시 읽는 방식이 후보임. division → 시트 대응표 확정 뒤 결정함
- 셀 변경 사용자 확인 이벤트를 spd81_HM, spd81_UC, spd81_ST 에도 붙일지 결정 필요. AS-IS 배선 0건
- 81_HD, 81_HG 메타 시트 이관 여부 결정 필요
- 조회 SP: 임시 테이블 #TBLGROUPCODE_SP0080 → GTT 또는 WITH 절로 전환함. STRING_SPLIT → Oracle 분리 함수로 전환함. 동적 SQL → EXECUTE IMMEDIATE 또는 SYS_REFCURSOR 로 전환함
- 저장 SP: 임시 테이블 6개 → GTT 로 전환함. UF_FX_STRING_SPLIT → Oracle 분리 함수로 전환함. MERGE 는 Oracle MERGE 문법으로 다시 씀. MSSQL MERGE 의 WHEN NOT MATCHED BY SOURCE 사용 여부 확인 필요
- 저장 결과 컬럼 result_code, result_cnt 이름 유지함
- ColumnHeaderDefaultEnhanced 정렬 General, NoteIndicatorColor Red 는 FlexGrid 헤더 스타일로 옮김
- chkActive, chkBOM 은 화면에 두지 않음. SP 전달 값이 있으면 고정값으로 넘김. 전달 여부 확인 필요

## 9. 미확정

| 번호 | 내용 |
|---:|---|
| 1 | SetVisibleSheet(1521~1583) division → Spread 분기 조건 |
| 2 | cboDivision_SelectedIndexChanged, spdMain_CellDoubleClick, spdMain_KeyPress 본문 |
| 3 | 조회조건 칸 좌우 순서, 폼 크기 |
| 4 | Grid 컬럼 타입, 편집 가능 여부, 2행 헤더 묶음 텍스트 |
| 5 | Group Code Management - 82, Group Code Management - 81_UC 컬럼 목록, Group Code Management - 81_ST GROUP_CODE7 이후 행 |
| 6 | ChangeColumnTitle:1786 대상 컬럼, title 값 |
| 7 | InitSpread81:605 를 81, 81_UC, 81_HM, 81_ST 4개 시트가 같이 쓰는지 |
| 8 | usrLayoutControl1, layoutControlGroup1, emptySpaceItem6, imageList1 배치와 사용처 |
| 9 | 메뉴 위치 |

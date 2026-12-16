=== FILE: business_analysis.md ===
# SCP0080 Group Code Management 업무분석서

## 1. 업무 목적, 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0080 |
| 화면명 | Group Code Management |
| 폼 Text | "SCP0080_GroupCodeManagement" (designer.cs:973) |
| AS-IS 클래스 | SCP0080_GroupCodeManagement |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.csproj |
| 도메인 | SCP Master |
| 목적 | SCP_MST_FINAL_ITEM 품목의 그룹 코드 컬럼(GROUP_CODE1~GROUP_CODE7, GROUP_CODE9)과 담당자 컬럼(PIC_ID, PIC_NAME)을 Division 단위로 조회하고 저장함. 업무 정의 원문은 미확인 |
| 범위 | 엔드포인트 3건, SP 3건, Spread 7개, 메타 시트 9개, 이벤트 핸들러 5종, 진입 버튼 2개(FindButton, SaveButton) |
| 주석 처리 호출 | 0건 |

## 2. 사용자 시나리오

| 번호 | 행위 | 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 열기 | Form_Load 실행(.ctor:449 배선). InitControls 가 chkFCST, chkProduction, chkActive 를 Checked false 로 설정함. CreateSpread 가 AddSheet 7회, GetSheetInfo 7회, ChangeSheet 7회 실행함 | 조회조건 표시, Spread 7개 생성. 세 메서드 호출 순서는 확인 필요 |
| 2 | Division 선택 | cboDivision_SelectedIndexChanged 실행 | 본문 미확인. SetVisibleSheet 호출 여부 확인 필요 |
| 3 | 조회 | FindButton → FindData → FindDataMain → SetQueryInfoGet 에서 `SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT` 호출. SP SCP0080_GET_GROUP_CODE_MANAGEMENT 실행 | 결과를 받는 Spread 와 바인딩 코드는 확인 필요 |
| 4 | Grid 셀 값 변경 | spd40, spd81, spd82, spdEtc 의 SpdMain_Change → CheckUser 에서 `SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP` 호출. SP SCP0050_GET_CAPA_PIC_USERINFO_POPUP 실행 | 결과에서 USER_ID 를 읽음(1768행). 대상 컬럼과 후속 처리는 확인 필요 |
| 5 | Grid 셀 더블클릭, 키 입력 | spdMain_CellDoubleClick, spdMain_KeyPress 실행 | 본문 미확인. 엔드포인트 호출 0건 |
| 6 | 저장 | SaveButton → SaveData_Main → SaveData → SetQueryInfoSave 에서 `SCP.SCP0080_SAVE_GROUP_CODE_MANAGEMENT` 호출. SP SCP0080_SAVE_GROUP_CODE_MANAGEMENT 실행 | AfterSaveData 가 결과 첫 행의 result_code(955행), result_cnt(957행)를 읽음 |
| 7 | 저장 경로 조회 | SaveButton → SaveData_Main → SaveData → SetQueryInfoGet 에서 `SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT` 호출 | 저장 전후 순서와 재조회 여부는 확인 필요 |

## 3. 업무 흐름도

```
[화면 열기]
  Form_Load
    InitControls      chkFCST, chkProduction, chkActive = false
    CreateSpread      AddSheet 7 → GetSheetInfo 7 → ChangeSheet 7
    InitEvent         배선 13건 (779~795)
    (세 메서드 호출 순서 확인 필요)

[Division 선택]
  cboDivision_SelectedIndexChanged
    SetVisibleSheet 호출 여부 확인 필요
    SetVisibleSheet: Spread 7개 Visible false, DockStyle.None → 1개 DockStyle.Fill, Visible true

[조회]
  FindButton → FindData → FindDataMain → SetQueryInfoGet(988)
    → SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT
    → SCP0080_GET_GROUP_CODE_MANAGEMENT

[셀 변경]  spd40, spd81, spd82, spdEtc 4개만
  SpdMain_Change → CheckUser(1754)
    → SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP
    → SCP0050_GET_CAPA_PIC_USERINFO_POPUP
    → USER_ID 읽음(1768)

[저장]
  SaveButton → SaveData_Main → SaveData → SetQueryInfoSave(1063)
    → SCP.SCP0080_SAVE_GROUP_CODE_MANAGEMENT
    → SCP0080_SAVE_GROUP_CODE_MANAGEMENT
    → AfterSaveData: result_code(955), result_cnt(957)
  SaveData → SetQueryInfoGet(988) → SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT
    (저장 전후 순서 확인 필요)
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 |
|---|---|---|
| R01 | cboDivision 라벨 "Division*" 에 필수 표시 있음. 빈값 검증 코드와 메시지 원문은 확인 필요 | designer.cs:563 |
| R02 | chkFCST, chkProduction, chkActive 초기값 false | .cs:490~492 |
| R03 | chkActive, chkBOM 은 Visible false 임. SP 파라미터 전달 여부 확인 필요 | designer.cs:415, 454 |
| R04 | Spread 7개 중 1개만 표시함. SetVisibleSheet 가 7개를 Visible false, DockStyle.None 으로 바꾼 뒤 1개를 DockStyle.Fill, Visible true 로 바꿈. Division 값과 Spread 대응 조건은 확인 필요 | .cs:1521~1583 |
| R05 | 시트 컬럼은 SCM_MST_SHEET_COLUMNS 의 PROGRAM_ID SCP0080 행으로 만듦. VISIBLE_FLAG, VALID_YN 이 'Y' 인 컬럼만 표시함. 헤더 2행 | SetSheetHeaderColumn 5곳(543, 549, 555, 605, 614) |
| R06 | 메타 DIVISION_ID 조건으로 갈리는 컬럼 0건. 메타 전개 division 14종에서 시트별 표시 컬럼 수 같음 | Fact Pack 10장, 12장 |
| R07 | 컬럼 Label 을 코드에서 바꾸는 곳 1곳 있음(ChangeColumnTitle:1786). 대상 컬럼과 title 값은 확인 필요 | grid_code.csv |
| R08 | Division, Operation 체크 목록 값은 GetCheckedListValue 가 CODE 컬럼을 읽어 만듦. 데이터 원천 SP, SQL 확인 필요 | getDivision:61, getOperation:75 |
| R09 | 저장 SP 가 입력 문자열을 UF_FX_STRING_SPLIT 로 나눠 #T_SCP0080_SAVE_SPLIT_DATA_A, #T_SCP0080_SAVE_SPLIT_DATA_B, #T_SCP0080_SAVE_SPLIT_DATA_G, #T_SCP0080_SAVE_SPLIT_DATA_T 에 넣음. 문자열 형식과 구분자는 확인 필요 | endpoints.csv SAVE 행 |
| R10 | 저장 SP 가 SCP_MST_CELL_PROD_ASSY_MAP, SCP_MST_FINAL_ITEM 을 읽고 SCP_MST_FINAL_ITEM 에 MERGE 함. MERGE 안 DELETE 분기 여부 확인 필요 | endpoints.csv SAVE 행 |
| R11 | 저장 SP 가 SCP_MST_FINAL_ITEM_H 에 INSERT 함 | endpoints.csv SAVE 행 |
| R12 | 저장 SP 가 PR_SCM_SYS_LOG_BATCH 를 실행하고 SCM_SYS_LOG_BATCH 에 INSERT 함 | endpoints.csv SAVE 행 |
| R13 | 저장 성공, 실패 판정 값은 결과 첫 행 result_code, result_cnt 임. 성공 코드 값과 메시지는 확인 필요 | AfterSaveData:955, 957 |
| R14 | 셀 변경 사용자 확인은 spd40, spd81, spd82, spdEtc 4개 Spread 만 함. spd81_HM, spd81_UC, spd81_ST 배선 0건 | InitEvent:779~795 |
| R15 | 조회 SP 가 SCM_SYS_CALENDAR_M, SCP_ANL_PRODUCTION_PLAN_N, DM_PLN_MKT_FCST_RESULT 를 읽음. chkFCST, chkProduction 조건과 연결 여부, 날짜, 버킷 규칙은 Fact Pack 에 없음 | endpoints.csv GET 행 |
| R16 | 조회 SP 에 동적 SQL 있음(DYNAMIC@SCP0080_GET_GROUP_CODE_MANAGEMENT). 함수 FN_SCP0080_GET_GROUP_CODE_MANAGEMENT_TABLE, FN_GET_LOOKUP_VALUE, STRING_SPLIT 사용. 임시 테이블 #TBLGROUPCODE_SP0080 사용 | endpoints.csv GET 행 |

## 5. 데이터 흐름

| 엔드포인트 | SP | 호출 위치 | 읽기 테이블 | 쓰기 테이블 | 화면 반환 값 |
|---|---|---|---|---|---|
| `SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT` | SCP0080_GET_GROUP_CODE_MANAGEMENT | SetQueryInfoGet:988 (FindButton, SaveButton 경로) | SCM_MST_SHEET_COLUMNS, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_ADM_LOOKUP_MASTER, DM_PLN_MKT_FCST_RESULT, SCM_MST_ITEM_SN, SCM_MST_SITE_ITEM_PRIORITY, SCM_MST_SITE, SCM_MST_PLANT_SN, SCM_MST_VENDOR, SCM_PLANT_M_SN, SCP_MST_FINAL_ITEM, SCP_MST_ITEM_CELL_CF, SCM_MST_SSO_USER_INFO, SCP_MST_CELL_PROD_ASSY_MAP, SCM_MST_MODEL_FINAL_ITEM_BOM_V, SCM_SYS_CALENDAR_M, SCP_ANL_PRODUCTION_PLAN_N, SCM_CODE_LOOKUP_VALUE (18건) | 임시 테이블 #TBLGROUPCODE_SP0080 만 | Grid 데이터. 결과 컬럼 목록 확인 필요 |
| `SCP.SCP0080_SAVE_GROUP_CODE_MANAGEMENT` | SCP0080_SAVE_GROUP_CODE_MANAGEMENT | SetQueryInfoSave:1063 (SaveButton 경로) | SCP_MST_CELL_PROD_ASSY_MAP, SCP_MST_FINAL_ITEM | SCP_MST_FINAL_ITEM (MERGE), SCP_MST_FINAL_ITEM_H (INSERT), SCM_SYS_LOG_BATCH (INSERT, PR_SCM_SYS_LOG_BATCH 경유), 임시 테이블 6개 | result_code, result_cnt |
| `SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP` | SCP0050_GET_CAPA_PIC_USERINFO_POPUP | CheckUser:1754 (SpdMain_Change 경로) | SCM_MST_SSO_USER_INFO, SCM_MST_SSO_DEPT_INFO | 없음 | USER_ID |

저장 SP 임시 테이블 6개: #T_SCP0080_SAVE_SPLIT_DATA_A, #T_SCP0080_SAVE_SPLIT_DATA_B, #T_SCP0080_SAVE_SPLIT_DATA_G, #T_SCP0080_SAVE_SPLIT_DATA_T, #T_SCP0080_SAVE_GROUP_CODE_MANAGEMENT, #T_SCP0080_SAVE_GROUP_CODE_MANAGEMENT_CA.

## 6. division, 권한별 변형

### 6-1. division

메타 전개 division 14종: 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC. cboDivision 콤보에 실제로 나오는 값은 확인 필요.

| Spread | 시트명 상수 | 시트 | 표시 컬럼 수 | 셀 변경 사용자 확인 |
|---|---|---|---:|---|
| spd81 | SHEET_NAME_81 | Group Code Management - 81 | 35 | 있음 |
| spd81_UC | SHEET_NAME_81_UC | Group Code Management - 81_UC | 35 | 없음 |
| spd81_HM | SHEET_NAME_81_HM | Group Code Management - 81_HM | 35 | 없음 |
| spd81_ST | SHEET_NAME_81_ST | Group Code Management - 81_ST | 35 | 없음 |
| spd40 | SHEET_NAME_40 | Group Code Management - 40 | 34 | 있음 |
| spd82 | SHEET_NAME_82 | Group Code Management - 82 | 34 | 있음 |
| spdEtc | SHEET_NAME_ETC | Group Code Management | 19 | 있음 |
| 없음 | 없음 | Group Code Management - 81_HD | 35 | 해당없음 |
| 없음 | 없음 | Group Code Management - 81_HG | 35 | 해당없음 |

- division 값과 Spread 대응은 SetVisibleSheet(1521~1583) 분기 조건 확인 필요
- 81_HD, 81_HG 시트는 메타에만 있고 코드 미참조임. 81_HD, 81_HG division 에서 열리는 Spread 확인 필요
- EE 계열 6종 전용 시트명 없음. spdEtc 로 가는지 확인 필요

### 6-2. 권한

- 진입 버튼 2개: FindButton(R), SaveButton(C, U). SaveButton 의 D 포함 여부는 MERGE 분기 확인 필요
- 행 추가, 행 삭제 진입점은 Fact Pack 에 없음
- dbo.TB_FX_GroupMenuAuth 에 SCP0080 행 6건 있음. 그룹별 권한 값은 dbmeta_dbo_TB_FX_GroupMenuAuth.csv 확인 필요
- 그 밖의 메타 행: TB_FX_MenuItemInfo 1건, TB_FX_ProgramInfo 1건, TB_FX_SearchCondition 62건, TB_FX_Favorite 16건, SCM_ADM_DB_SCRIPT_BACKUP 21건

## 7. 외부 인터페이스

- 외부 시스템 연동 사실 없음
- SCP0050_GET_CAPA_PIC_USERINFO_POPUP 은 SP 이름 접두어가 SCP0050 임. SCP0050 화면과 공유 여부 확인 필요

## 8. 미확정, 확인 필요

| 번호 | 내용 | 확인 위치 |
|---:|---|---|
| 1 | SetVisibleSheet 의 division → Spread 분기 조건 | .cs:1521~1583 |
| 2 | cboDivision_SelectedIndexChanged, spdMain_CellDoubleClick, spdMain_KeyPress 본문 | .cs 본문 |
| 3 | 조회조건 컨트롤 → SP 파라미터 매핑 | SetQueryInfoGet:988 주변 |
| 4 | 저장 파라미터 문자열 형식(A, B, G, T 분리) | SetQueryInfoSave:1063, SAVE SP 본문 |
| 5 | 저장 경로 SetQueryInfoGet 호출 목적과 순서 | .cs:988, SaveData 본문 |
| 6 | SaveData_Main:1489 의 SaveData 가 PersonalSettingPopup.SaveData 로 매칭됨. flow.csv 는 폼 SaveData 로 이어짐. 파서 매칭 오류 여부 | .cs:1489 |
| 7 | result_code 성공 값, 저장 결과 메시지 원문 | AfterSaveData:955~957 |
| 8 | CheckUser 대상 컬럼, USER_ID 0건일 때 처리 | .cs:1754~1768 |
| 9 | spd81_HM, spd81_UC, spd81_ST 에 이벤트 배선이 없는 사유와 TO-BE 반영 여부 | InitEvent:779~795 |
| 10 | 81_HD, 81_HG 메타 시트 이관 여부 | SCM_MST_SHEET_COLUMNS |
| 11 | getDivision, getOperation 데이터 원천 | .cs:61, 75 |
| 12 | chkActive, chkBOM 값의 SP 전달 여부 | SetQueryInfoGet 주변 |
| 13 | SAVE SP MERGE 의 DELETE 분기 여부 | SCP0080_SAVE_GROUP_CODE_MANAGEMENT 본문 |
| 14 | 메뉴 위치 | dbmeta_dbo_TB_FX_MenuItemInfo.csv |

=== FILE: screen_design.md ===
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

=== FILE: unit_test.md ===
# SCP0080 Group Code Management 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0080-001 | 초기화 | 메뉴 권한 있는 사용자 로그인 | 화면 열기 | 없음 | chkFCST, chkProduction, chkActive Checked false. chkActive, chkBOM 미표시 | Form_Load, InitControls .cs:490~492, designer:415, 454 |
| TC-SCP0080-002 | 초기화 | 없음 | 화면 열기 뒤 usrConditionPanel1, usrLayoutControl2 표시 확인 | 없음 | usrConditionPanel1 Dock Top, 높이 41. 라벨 "Division*", "Operation", "NickName", "Model", "FCST", "Production" 표시 | Form_Load, designer.cs:126~563 |
| TC-SCP0080-003 | 초기화 | 없음 | 화면 열기 뒤 Spread 생성 확인 | 없음 | spd81, spd81_UC, spd81_HM, spd81_ST, spd40, spd82, spdEtc 에 시트 7개 생성. 1개만 표시 | Form_Load, CreateSpread 507~529, SetVisibleSheet 1521~1583 |
| TC-SCP0080-004 | 이벤트 | 화면 열림 | cboDivision 값 변경 | Division 값 1개(값 확인 필요) | AS-IS 와 같은 Spread 가 표시됨. 본문 동작 확인 필요 | cboDivision_SelectedIndexChanged InitEvent:779 |
| TC-SCP0080-005 | 조회 | Division 선택 | FindButton 클릭 | cboDivision, clbOperation, txtNickname, txtModel, chkFCST, chkProduction 값 | SP 1회 실행. 표시 Spread 에 결과 행 표시. 행 수 AS-IS 와 같음 | `SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT`, SCP0080_GET_GROUP_CODE_MANAGEMENT, SetQueryInfoGet:988 |
| TC-SCP0080-006 | 조회 | Division 선택 | FindButton 클릭 | 결과 0건이 되는 txtModel 값 | Grid 0행. 메시지 원문 확인 필요 | `SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT`, SCP0080_GET_GROUP_CODE_MANAGEMENT |
| TC-SCP0080-007 | 조회 | cboDivision 빈값 | FindButton 클릭 | cboDivision 빈값 | 조회 차단. 검증 메시지 원문 확인 필요 | lblCombo1 "Division*", `SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT` |
| TC-SCP0080-008 | 조회 | Division 선택 | chkFCST, chkProduction 체크 후 FindButton 클릭 | chkFCST true, chkProduction true | 결과 행 수 AS-IS 와 같음. SP 파라미터 매핑 확인 필요 | `SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT`, SCP0080_GET_GROUP_CODE_MANAGEMENT |
| TC-SCP0080-009 | 저장 | 조회 완료, 셀 1건 수정 | SaveButton 클릭 | GROUP_CODE2 값 변경 1건 | result_code 성공 값, result_cnt 1. SCP_MST_FINAL_ITEM 반영, SCP_MST_FINAL_ITEM_H 1건 이상 INSERT, SCM_SYS_LOG_BATCH INSERT | `SCP.SCP0080_SAVE_GROUP_CODE_MANAGEMENT`, SCP0080_SAVE_GROUP_CODE_MANAGEMENT, AfterSaveData:955, 957 |
| TC-SCP0080-010 | 저장 | 조회 완료 | SaveButton 클릭 | SP 가 오류 result_code 를 돌려주는 값(값 확인 필요) | 저장 실패 메시지 표시, SCP_MST_FINAL_ITEM 변경 없음. 메시지 원문 확인 필요 | `SCP.SCP0080_SAVE_GROUP_CODE_MANAGEMENT`, SCP0080_SAVE_GROUP_CODE_MANAGEMENT, AfterSaveData:955 |
| TC-SCP0080-011 | 저장 | 조회 완료, 변경 0건 | SaveButton 클릭 | 없음 | AS-IS 와 같은 동작. 메시지 원문 확인 필요 | `SCP.SCP0080_SAVE_GROUP_CODE_MANAGEMENT`, SaveData_Main:1489 |
| TC-SCP0080-012 | 저장 | 저장 성공 | 저장 직후 Grid 확인 | TC-SCP0080-009 결과 | 저장 경로 조회 실행 여부와 Grid 값 AS-IS 와 같음 | `SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT`, SetQueryInfoGet:988 |
| TC-SCP0080-013 | 이벤트 | spd81 표시, 조회 완료 | spd81 셀 값 수정 | 존재하는 사용자 ID | SP 1회 실행, USER_ID 읽음. 후속 표시 확인 필요 | SpdMain_Change InitEvent:783, CheckUser:1754, `SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP`, SCP0050_GET_CAPA_PIC_USERINFO_POPUP |
| TC-SCP0080-014 | 이벤트 | spd40 표시, 조회 완료 | spd40 셀 값 수정 | 존재하는 사용자 ID | SP 1회 실행, USER_ID 읽음 | SpdMain_Change InitEvent:791, `SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP` |
| TC-SCP0080-015 | 이벤트 | spd82 표시, 조회 완료 | spd82 셀 값 수정 | 존재하는 사용자 ID | SP 1회 실행, USER_ID 읽음 | SpdMain_Change InitEvent:787, `SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP` |
| TC-SCP0080-016 | 이벤트 | spdEtc 표시, 조회 완료 | spdEtc 셀 값 수정 | 존재하는 사용자 ID | SP 1회 실행, USER_ID 읽음 | SpdMain_Change InitEvent:795, `SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP` |
| TC-SCP0080-017 | 이벤트 | spd81 표시, 조회 완료 | spd81 셀 값 수정 | 없는 사용자 ID | SP 결과 0행. 메시지, 셀 값 처리 확인 필요 | SpdMain_Change, CheckUser:1768, `SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP` |
| TC-SCP0080-018 | 이벤트 | spd81_HM, spd81_UC, spd81_ST 중 1개 표시 | 셀 값 수정 | 사용자 ID | SP 호출 0건(AS-IS 배선 0건) | InitEvent:779~795, SpdMain_Change |
| TC-SCP0080-019 | 이벤트 | spd81 표시, 조회 완료 | spd81 셀 더블클릭 | 행 1건 | AS-IS 와 같은 동작. 본문 확인 필요 | spdMain_CellDoubleClick InitEvent:781 |
| TC-SCP0080-020 | 이벤트 | spd40 표시, 조회 완료 | spd40 셀에서 키 입력 | 영문 소문자 1자 | AS-IS 와 같은 동작. 본문 확인 필요 | spdMain_KeyPress InitEvent:790 |
| TC-SCP0080-021 | 그리드 | spdEtc 표시 | 조회 뒤 헤더 확인 | 없음 | 표시 컬럼 19개, 헤더 2행. SALES_FROM_YYYYMMDD, SALES_MODEL, SALES_PRIORITY, SALES_TO_YYYYMMDD, SALES_VALID_YN 숨김 | Group Code Management, InitSpreadEtc:549 |
| TC-SCP0080-022 | 그리드 | spd40 표시 | 조회 뒤 헤더 확인 | 없음 | 표시 컬럼 34개. BASIC_CELL_CAPACITY, SALES_MODEL 숨김. BASIC_TOTAL_CAPACITY 헤더 "Total Capacity(Wh)" | Group Code Management - 40, InitSpread40:555 |
| TC-SCP0080-023 | 그리드 | spd81 표시 | 조회 뒤 헤더 확인 | 없음 | 표시 컬럼 35개, 숨김 9개. GROUP_CODE1 헤더 "Cell Nickname" | Group Code Management - 81, InitSpread81:605 |
| TC-SCP0080-024 | 그리드 | spd81_HM 표시 | 조회 뒤 헤더 확인 | 없음 | 표시 컬럼 35개. 컬럼, 헤더가 Group Code Management - 81 과 같음 | Group Code Management - 81_HM |
| TC-SCP0080-025 | 그리드 | spd81_ST 표시 | 조회 뒤 헤더 확인 | 없음 | 표시 컬럼 35개. GROUP_CODE7 이후 컬럼은 grid_effective.csv 원본과 대조 | Group Code Management - 81_ST |
| TC-SCP0080-026 | 그리드 | spd81_UC 표시 | 조회 뒤 헤더 확인 | 없음 | 표시 컬럼 35개. 컬럼 목록은 grid_effective.csv 원본과 대조 | Group Code Management - 81_UC |
| TC-SCP0080-027 | 그리드 | spd82 표시 | 조회 뒤 헤더 확인 | 없음 | 표시 컬럼 34개. 컬럼 목록은 grid_effective.csv 원본과 대조 | Group Code Management - 82, InitSpread82:614 |
| TC-SCP0080-028 | 그리드 | 없음 | SCM_MST_SHEET_COLUMNS 메타와 화면 시트 대조 | SHEET_NAME 'Group Code Management - 81_HD' | 화면 Spread 7개 중 이 시트를 쓰는 Spread 0개. 이관 여부 결정 필요 | Group Code Management - 81_HD |
| TC-SCP0080-029 | 그리드 | 없음 | SCM_MST_SHEET_COLUMNS 메타와 화면 시트 대조 | SHEET_NAME 'Group Code Management - 81_HG' | 화면 Spread 7개 중 이 시트를 쓰는 Spread 0개. 이관 여부 결정 필요 | Group Code Management - 81_HG |
| TC-SCP0080-030 | division | 화면 열림 | cboDivision 선택 뒤 FindButton 클릭 | Division 40 | Spread 7개 중 1개만 Visible true. 표시 Spread 와 컬럼 수 AS-IS 와 같음(대응 미확인) | SetVisibleSheet 1521~1583, Group Code Management - 40 |
| TC-SCP0080-031 | division | 화면 열림 | cboDivision 선택 뒤 FindButton 클릭 | Division 81 | Spread 1개만 Visible true. 표시 Spread AS-IS 와 같음(대응 미확인) | SetVisibleSheet, Group Code Management - 81 |
| TC-SCP0080-032 | division | 화면 열림 | cboDivision 선택 뒤 FindButton 클릭 | Division 81_HM | Spread 1개만 Visible true. 표시 Spread AS-IS 와 같음(대응 미확인) | SetVisibleSheet, Group Code Management - 81_HM |
| TC-SCP0080-033 | division | 화면 열림 | cboDivision 선택 뒤 FindButton 클릭 | Division 81_ST | Spread 1개만 Visible true. 표시 Spread AS-IS 와 같음(대응 미확인) | SetVisibleSheet, Group Code Management - 81_ST |
| TC-SCP0080-034 | division | 화면 열림 | cboDivision 선택 뒤 FindButton 클릭 | Division 81_UC | Spread 1개만 Visible true. 표시 Spread AS-IS 와 같음(대응 미확인) | SetVisibleSheet, Group Code Management - 81_UC |
| TC-SCP0080-035 | division | 화면 열림 | cboDivision 선택 뒤 FindButton 클릭 | Division 82 | Spread 1개만 Visible true. 표시 Spread AS-IS 와 같음(대응 미확인) | SetVisibleSheet, Group Code Management - 82 |
| TC-SCP0080-036 | division | 화면 열림 | cboDivision 선택 뒤 FindButton 클릭 | Division 81_HD, 81_HG 각각 | 표시 Spread AS-IS 와 같음. 전용 Spread 없음 | SetVisibleSheet, Group Code Management - 81_HD, Group Code Management - 81_HG |
| TC-SCP0080-037 | division | 화면 열림 | cboDivision 선택 뒤 FindButton 클릭 | Division EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 각각 | 표시 Spread AS-IS 와 같음. spdEtc 표시 여부 확인 필요 | SetVisibleSheet, Group Code Management |
| TC-SCP0080-038 | 권한 | 조회 권한만 있는 그룹 사용자 | FindButton, SaveButton 사용 가능 여부 확인 | TB_FX_GroupMenuAuth 그룹 1개 | 권한 값대로 버튼 활성. 그룹별 값 확인 필요 | dbo.TB_FX_GroupMenuAuth 6건, `SCP.SCP0080_SAVE_GROUP_CODE_MANAGEMENT` |
| TC-SCP0080-039 | 조회 | 서버 응답 오류 상태 | FindButton 클릭 | 정상 조건 | 오류 메시지 표시, Grid 이전 값 유지 여부 AS-IS 와 같음 | `SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT` |

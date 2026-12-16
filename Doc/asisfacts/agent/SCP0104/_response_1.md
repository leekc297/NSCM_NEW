=== FILE: analysis.md ===
# SCP0104 As-is 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0104 |
| 도메인 | SCP |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0104_CAPA_Line_Assign\SCP0104_CAPA_Line_Assign.csproj |
| .sln 등록 | 미등록임. files.csv sln_registered=N, current 로 취급함 |
| 폼 클래스 | SCP0104_CAPA_Line_Assign, SCP0104_CAPA_Line, SCP0104_CAPA_Line_Assign_Model |
| 폼 Text | SCP0104_CAPA_Line = "CAPA Line Search". 나머지 2개 클래스 Text 는 props.csv 잘림으로 확인 필요 |
| 메뉴 메타 | TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행, TB_FX_GroupMenuAuth 5행, TB_FX_Favorite 3행, TB_FX_SearchCondition 10행 |
| Grid 메타 | SCM_MST_SHEET_COLUMNS 139행, SCM_MST_SHEET_COLUMNS_SCP0104_valid_N 4행, SCM_MST_TITLESET_USER 181행 |

### 1-1. 파일 구성

공통 경로 `06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0104_CAPA_Line_Assign\` 이하. current 9건, shared 0건, legacy 0건.

| 구분 | 파일 | 클래스 | 줄수 |
|---|---|---|---:|
| current | Properties\AssemblyInfo.cs | | 37 |
| current | Properties\Resources.Designer.cs | | 64 |
| current | SCP0104_CAPA_Line_Assign.cs | SCP0104_CAPA_Line_Assign | 6108 |
| current | SCP0104_CAPA_Line_Assign.Designer.cs | SCP0104_CAPA_Line_Assign | 1201 |
| current | SCP0104_CAPA_Linen.Designer.cs | SCP0104_CAPA_Line_Assign | 1279 |
| current | SCP0104_CAPA_Line.cs | SCP0104_CAPA_Line | 1110 |
| current | SCP0104_CAPA_Line.Designer.cs | SCP0104_CAPA_Line | 733 |
| current | SCP0104_CAPA_Line_Assign_Model.cs | SCP0104_CAPA_Line_Assign_Model | 1373 |
| current | SCP0104_CAPA_Line_Assign_Model.Designer.cs | SCP0104_CAPA_Line_Assign_Model | 903 |

SCP0104_CAPA_Linen.Designer.cs 와 SCP0104_CAPA_Line_Assign.Designer.cs 가 같은 클래스 SCP0104_CAPA_Line_Assign 의 InitializeComponent 를 가짐. csproj Compile 포함 여부 확인 필요.

## 2. 기능 흐름

엔드포인트 ID(E01~E12)는 3장 표의 ID 임.

| 진입점 | 클래스 | 경로 | 호출 줄 | 엔드포인트 | 상태 |
|---|---|---|---:|---|---|
| this.Load | SCP0104_CAPA_Line_Assign | Form_Load → InitControls → RefreshValid | 1737 | E03 | BIZ_MATCH |
| this.Load | SCP0104_CAPA_Line_Assign | Form_Load → CreateSpread → RefreshSheetHeaderAssign → GetSpdTitleAssign | 2094 | E04 | MATCH |
| this.cboDivision.SelectedIndexChanged | SCP0104_CAPA_Line_Assign | cboDivision_SelectedIndexChanged → BeforeFindDataAssign → RefreshSheetHeaderAssign → GetSpdTitleAssign | 2094 | E04 | MATCH |
| this.cboVersion.SelectedIndexChanged | SCP0104_CAPA_Line_Assign | cboVersion_SelectedIndexChanged → BeforeFindDataAssign → RefreshSheetHeaderAssign → GetSpdTitleAssign | 2094 | E04 | MATCH |
| this.cboVersionSeq.SelectedIndexChanged | SCP0104_CAPA_Line_Assign | cboVersionSeq_SelectedIndexChanged → BeforeFindDataAssign → RefreshSheetHeaderAssign → GetSpdTitleAssign | 2094 | E04 | MATCH |
| this.rgrpDivisionType.SelectedIndexChanged | SCP0104_CAPA_Line_Assign | rgrpDivisionType_SelectedIndexChanged → BeforeFindDataAssign → RefreshSheetHeaderAssign → GetSpdTitleAssign | 2094 | E04 | MATCH |
| this.btnColumn.Click | SCP0104_CAPA_Line_Assign | btnColumn_Click → BeforeFindDataAssign → RefreshSheetHeaderAssign → GetSpdTitleAssign | 2094 | E04 | MATCH |
| FindButton | SCP0104_CAPA_Line_Assign | FindButton → _FindDataAssign → FindDataAssign → SetQueryInfoGetAssign | 4633 | E06 | MATCH_PATTERN |
| FindButton | SCP0104_CAPA_Line_Assign | FindButton → _FindDataSOP → FindDataSOP → SetQueryInfoGetSOP | 4666 | E07 | MATCH_PATTERN |
| SaveButton | SCP0104_CAPA_Line_Assign | SaveButton → SaveData → SaveDataAssign → SetQueryInfoGetAssign | 4633 | E06 | MATCH_PATTERN |
| SaveButton | SCP0104_CAPA_Line_Assign | SaveButton → SaveData → SaveDataAssign → SetQueryInfoSaveAssign → SetQueryInfoSaveAssignASSEMBLY | 4952 | E08 | MATCH |
| SaveButton | SCP0104_CAPA_Line_Assign | SaveButton → SaveData → SaveDataAssign → SetQueryInfoSaveAssign → SetQueryInfoSaveAssignELTR | 5051 | E09 | MATCH |
| SaveButton | SCP0104_CAPA_Line_Assign | SaveButton → SaveData → SaveDataSOP → SetQueryInfoGetSOP | 4666 | E07 | MATCH_PATTERN |
| SaveButton | SCP0104_CAPA_Line_Assign | SaveButton → SaveData → SaveDataSOP → SetQueryInfoSaveSOP | 5157 | E10 | MATCH_PATTERN |
| this.spdAssign.Change | SCP0104_CAPA_Line_Assign | spdAssign_Change → CheckDummyName → CheckValidName → CheckNameOnDummyCodeDB | 2970 | E01 | MATCH |
| _defaultDataModel.Changed | SCP0104_CAPA_Line_Assign | _defaultDataModel_Changed → CheckDummyName → CheckValidName → CheckNameOnDummyCodeDB | 2970 | E01 | MATCH |
| this.Load | SCP0104_CAPA_Line | Form_Load → _FindData → FindData → SetQueryInfoGet | 826 | E12 | MATCH_PATTERN |
| FindButton | SCP0104_CAPA_Line | FindButton → _FindData → FindData → SetQueryInfoGet | 826 | E12 | MATCH_PATTERN |
| this.btnButtonList.UsrButtonList_Click_Detected | SCP0104_CAPA_Line | btnButtonList_UsrButtonList_Click_Detected → FindButton → _FindData → FindData → SetQueryInfoGet | 826 | E12 | MATCH_PATTERN |
| this.Load | SCP0104_CAPA_Line_Assign_Model | Form_Load → _FindData → FindData → SetQueryInfoGet | 1084 | E02 | MATCH_PATTERN |
| FindButton | SCP0104_CAPA_Line_Assign_Model | FindButton → _FindData → FindData → SetQueryInfoGet | 1084 | E02 | MATCH_PATTERN |
| this.btnButtonList.UsrButtonList_Click_Detected | SCP0104_CAPA_Line_Assign_Model | btnButtonList_UsrButtonList_Click_Detected → FindButton → _FindData → FindData → SetQueryInfoGet | 1084 | E02 | MATCH_PATTERN |
| 진입점 미연결 | SCP0104_CAPA_Line_Assign | field dtYesOrNo | 67 | E03 | BIZ_MATCH |
| 진입점 미연결 | SCP0104_CAPA_Line_Assign_Model | CheckNameOnDummyCodeDB | 843 | E01 | MATCH |
| 진입점 미연결 | SCP0104_CAPA_Line_Assign | SetQueryInfoAddNewVersion | 4608 | E05 | MATCH |
| 진입점 미연결 | SCP0104_CAPA_Line_Assign | SetQueryInfoTestIF | 6085 | E11 | MATCH |

## 3. 엔드포인트 전체 표

| ID | 상태 | 호출 수 | 호출 메서드:줄 | SP | 참조 테이블 (임시 테이블 제외) |
|---|---|---:|---|---|---|
| E01 | MATCH | 2 | CheckNameOnDummyCodeDB Assign:2970, Model:843 | SCP0104_CHECK_NAME_ON_DUMMY_CODE | SCP_MST_CAPA_DUMMY_CODE SELECT, MERGE. PR_SCM_SYS_LOG_BATCH 거쳐 SCM_SYS_LOG_BATCH INSERT |
| E02 | MATCH_PATTERN | 1 | SetQueryInfoGet Model:1084 | SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY, SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR | SCP_MST_CAPA_VERSION, SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_MST_CAPA_LINE, SCM_MST_OPERATION_SN, SCP_MST_CAPA_LINE_ASSIGN, SCM_MST_DIVISION, SCP_MST_CAPA_ELTR_LINE, SCP_MST_CAPA_ELTR_LINE_ASSIGN |
| E03 | BIZ_MATCH | 2 | RefreshValid Assign:1737, field dtYesOrNo Assign:67 | 없음. Data.Common[Type.YesOrNo] → Data.CallBizData | 확인 필요 |
| E04 | MATCH | 1 | GetSpdTitleAssign Assign:2094 | SCP0104_GET_SPREAD_TITLE | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_SYS_CALENDAR_M, 함수 FN_SCP0104_GET_SPREAD_TITLE |
| E05 | MATCH | 1 | SetQueryInfoAddNewVersion Assign:4608 | SCP0104_ADD_CAPA_NEW_VERSION | SCP_MST_CAPA_VERSION SELECT, MERGE. SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_SYS_CALENDAR_M, SCM_SYS_LOG_BATCH |
| E06 | MATCH_PATTERN | 1 | SetQueryInfoGetAssign Assign:4633 | SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY, SCP0104_GET_CAPA_LINE_ASSIGN_ELTR 외 MDL 2건 | SCM_MST_OPERATION_SN, SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_MST_CAPA_LINE, SCP_MST_CAPA_VERSION, SCP_MST_CAPA_LINE_ASSIGN_CUTF, SCP_MST_CAPA_LINE_ASSIGN, SCM_SYS_CALENDAR_M, SCM_MST_DIVISION, SCP_MST_CAPA_ELTR_LINE, SCM_MST_ITEM_CONV_CALC_SN, SCM_LINE_M_SN, SCM_ITEM_LANE_M_SN, SCM_MST_EQUIPMENT_SN, SCP_MST_CAPA_ELTR_LINE_ASSIGN_CUTF, SCP_MST_CAPA_ELTR_LINE_ASSIGN, SCP_MST_FINAL_ITEM, SCM_MST_ITEM_SN. 동적 SQL 2곳 |
| E07 | MATCH_PATTERN | 1 | SetQueryInfoGetSOP Assign:4666 | SCP0104_GET_CAPA_LINE_SOP_ASSEMBLY, SCP0104_GET_CAPA_LINE_SOP_ELTR | SCP_MST_CAPA_LINE_SOP, SCP_MST_CAPA_LINE, SCM_MST_OPERATION_SN, SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_DIVISION, SCP_MST_CAPA_ELTR_LINE_SOP, SCP_MST_CAPA_ELTR_LINE |
| E08 | MATCH | 1 | SetQueryInfoSaveAssignASSEMBLY Assign:4952 | SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY | SCM_SITE_HIERARCHY_CPS_V_SN, SCM_MST_FACTORY_SN, SCM_LINE_HIERARCHY_CPS_V_SN, SCM_SYS_LOOKUP_VALUE_SN, SCP_MST_CAPA_LINE_ASSIGN SELECT, UPDATE:A 별칭 대상, SCM_SYS_LOG_BATCH |
| E09 | MATCH | 1 | SetQueryInfoSaveAssignELTR Assign:5051 | SCP0104_SAVE_CAPA_LINE_ASSIGN_ELTR | SCM_SITE_HIERARCHY_CPS_V_SN, SCM_MST_FACTORY_SN, SCM_LINE_HIERARCHY_CPS_V_SN, SCM_SYS_LOOKUP_VALUE_SN, SCM_MST_EQUIPMENT_SN, SCP_MST_CAPA_ELTR_LINE_ASSIGN SELECT |
| E10 | MATCH_PATTERN | 1 | SetQueryInfoSaveSOP Assign:5157 | SCP0104_SAVE_CAPA_LINE_SOP_ASSEMBLY, SCP0104_SAVE_CAPA_LINE_SOP_ELTR | MERGE SCP_MST_CAPA_LINE_SOP, SCP_MST_CAPA_LOSS_PLAN_MDL, SCP_MST_CAPA_ELTR_LINE_SOP, SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL. SELECT SCP_MST_CAPA_SPEED_PLAN, SCP_MST_CAPA_ELTR_SPEED_PLAN. SCM_SYS_LOG_BATCH |
| E11 | MATCH | 1 | SetQueryInfoTestIF Assign:6085 | DW0105_GET_RESULT | DB에 SP 없음 |
| E12 | MATCH_PATTERN | 1 | SetQueryInfoGet Line:826 | 패턴 SCP.SCP0104_GET_CAPA_LINE_{?_division_type_name}, 후보 8건 | E06, E07 참조 테이블과 같음. 후보 중 SCP0104_GET_CAPA_LINE_ASSEMBLY, SCP0104_GET_CAPA_LINE_ELTR 의 SP 본문 추출 확인 필요 |

ID별 엔드포인트 원문:

- E01: `SCP.SCP0104_CHECK_NAME_ON_DUMMY_CODE`
- E02: `SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR`
- E03: `biz:CommonData.YesOrNo`
- E04: `SCP.SCP0104_GET_SPREAD_TITLE`
- E05: `SCP.SCP0104_ADD_CAPA_NEW_VERSION`
- E06: `SCP.SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_ELTR|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR`
- E07: `SCP.SCP0104_GET_CAPA_LINE_SOP_ASSEMBLY|SCP.SCP0104_GET_CAPA_LINE_SOP_ELTR`
- E08: `SCP.SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY`
- E09: `SCP.SCP0104_SAVE_CAPA_LINE_ASSIGN_ELTR`
- E10: `SCP.SCP0104_SAVE_CAPA_LINE_SOP_ASSEMBLY|SCP.SCP0104_SAVE_CAPA_LINE_SOP_ELTR`
- E11: `XIF_DW.DW0105_GET_RESULT`
- E12: `SCP.SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_ELTR|SCP.SCP0104_GET_CAPA_LINE_SOP_ASSEMBLY|SCP.SCP0104_GET_CAPA_LINE_SOP_ELTR|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR|SCP.SCP0104_GET_CAPA_LINE_ASSEMBLY|SCP.SCP0104_GET_CAPA_LINE_ELTR`

주석 처리됨 3건: SCP0104_CAPA_Line_Assign.cs 4713 `SCP.SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY`, 4830 `SCP.SCP0104_SAVE_CAPA_LINE_ASSIGN_ELTR`, 6050 `SELECT * FROM  TBL_TEST1`. 활성 집계에서 제외함.

## 4. 이벤트 배선

클래스 약칭 Line = SCP0104_CAPA_Line, Assign = SCP0104_CAPA_Line_Assign, Model = SCP0104_CAPA_Line_Assign_Model.

| 핸들러 | 대상.이벤트 | 등록(+=) | 해제(-=) |
|---|---|---|---|
| Form_Load | this.Load | Line .ctor:360, Assign .ctor:1339, Model .ctor:451 | 없음 |
| cboDivision_SelectedIndexChanged | cboDivision.SelectedIndexChanged | Line InitEvent:593, Assign InitEvent:2194, Model InitEvent:725 | Line ClearEvent:649, Model ClearEvent:783 |
| clbSite_SelectedIndexChanged | clbSite.SelectedIndexChanged | Line 594, Assign 2197, Model 726 | Line 650, 651, Model 784 |
| clbPlant_SelectedIndexChanged | clbPlant.SelectedIndexChanged | Line 595, Assign 2198, Model 727 | Line 652, Model 785 |
| clbFactory_SelectedIndexChanged | clbFactory.SelectedIndexChanged | Line 596, Assign 2199, Model 728 | Line 653, Model 786 |
| clbLine_SelectedIndexChanged | clbLine.SelectedIndexChanged | Assign 2200, Model 729 | Model 787 |
| clbOperation_SelectedIndexChanged | clbOperation.SelectedIndexChanged | Assign 2201, Model 730 | Model 788 |
| spdAssign_CellClick | spdAssign.CellClick | Line 600, Assign 2210, Model 734 | Line 657, Model 792 |
| spdAssign_TopChange | spdAssign.TopChange | Assign 2211 | Line 658, Model 793 |
| spdAssign_ComboSelChange | spdAssign.ComboSelChange | Assign 2205 | 없음 |
| spdAssign_Change | spdAssign.Change | Assign InitEvent:2207, _defaultDataModel_Changed:2661, spdAssign_CellDoubleClick:5747 | _defaultDataModel_Changed:2567, spdAssign_CellDoubleClick:5738 |
| spdAssign_CellDoubleClick | spdAssign.CellDoubleClick | Assign 2209 | 없음 |
| btnButtonList_UsrButtonList_Click_Detected | btnButtonList.UsrButtonList_Click_Detected | Line 605, Model 739 | Line 662, Model 797 |
| rgrpDivisionType_SelectedIndexChanged | rgrpDivisionType.SelectedIndexChanged | Line 607, Assign 2220, Model 741 | Line 664, Model 799 |
| btnColumn_Click | btnColumn.Click | Assign.Designer InitializeComponent:213 | 없음 |
| cboVersion_SelectedIndexChanged | cboVersion.SelectedIndexChanged | Assign 2195 | 없음 |
| cboVersionSeq_SelectedIndexChanged | cboVersionSeq.SelectedIndexChanged | Assign 2196 | 없음 |
| btnSopNew_Click | btnSopNew.Click | Assign 2215 | 없음 |
| btnItem_Click | btnItemId.Click | Assign 2218 | 없음 |
| _defaultDataModel_Changed | _defaultDataModel.Changed | _defaultDataModel_Changed:2660, AfterFindDataAssign:4510, spdAssign_CellDoubleClick:5746 | _defaultDataModel_Changed:2566, AfterFindDataAssign:4507, spdAssign_CellDoubleClick:5737 |

- Assign 클래스 ClearEvent 행 추출 0건임.
- Line, Model 의 spdAssign_TopChange 는 해제만 있고 등록 행 없음.
- Line ClearEvent 에서 clbSite 해제가 650, 651 두 줄임.
- _defaultDataModel_Changed 는 핸들러 안에서 자신과 spdAssign_Change 를 해제(2566, 2567)한 뒤 다시 등록(2660, 2661)함. AfterFindDataAssign, spdAssign_CellDoubleClick 도 같은 순서로 해제 → 등록함.

## 5. Grid 구성 방식

구성 방식: `HYBRID: META(프레임워크) + HARDCODED (+코드 표시/라벨 변경)`

| 시트 | Spread | 클래스 | AddSheet 줄 | AddSheet 인자 끝 3개 | 헤더 생성 호출 | iColumnHeaderRowCount | datePreColumnName | 표시 컬럼 수 |
|---|---|---|---:|---|---|---:|---|---:|
| ASSEMBLY | spdAssign | Assign | 2064 | 3, 1, 35 | SetSheetHeaderColumnSetInfo:2161, SetSheetHeaderColumnSCP:2163 | 3 | _fixed_column_name | 20 |
| ELTR | spdAssign | Assign | 2065 | 3, 1, 35 | SetSheetHeaderColumnSetInfo:2161, SetSheetHeaderColumnSCP:2163 | 3 | _fixed_column_name | 21 |
| SOP_ASSEMBLY | spdSOP | Assign | 2067 | 1, 1, 20 | SetSheetHeaderColumnSCP:2187 | 1 | VALID_YN | 20 |
| SOP_ELTR | spdSOP | Assign | 2068 | 1, 1, 20 | SetSheetHeaderColumnSCP:2187 | 1 | VALID_YN | 20 |
| LINE | spdAssign | Line | 538 | 1, 1, 20 | SetSheetHeaderColumnSCP:586 | 1 | LINE_NAME | 14 |
| SOP_MODEL_ASSEMBLY | spdAssign | Model | 667 | 1, 1, 20 | SetSheetHeaderColumnSCP:718 | 1 | VALID_YN | 17 |
| SOP_MODEL_ELTR | spdAssign | Model | 668 | 1, 1, 20 | SetSheetHeaderColumnSCP:718 | 1 | VALID_YN | 17 |

코드 하드코딩과 표시 변경:

- AddSelectCheckColumn: CHK 컬럼 헤더 "V", 폭 25, Center 정렬로 추가함(Line:548, Model:678). CellType chk, Value false, Border bevelbrdr 지정함.
- ChangeColumnNameToCodeName: 결과 테이블 컬럼명을 CODE, NAME 으로 바꿈(Assign:1380, 1385 / Line:390, 395 / Model:490, 495).
- SetVisibleSheetColumns(Assign:4378~4487): isPageSOP 이면 IsEditModes[DIC_GET_CAPA_LINE_SOP] 기준으로 표시 컬럼 목록 적용함. 그 외에는 IsEditModes[DIC_GET_CAPA_LINE_ASSIGN] 기준으로 DIVISION_ID, LINE_NAME, PLANT_NAME, FACTORY_NAME, OPERATION_NAME 폭을 바꿈.

| 컬럼 | 편집 모드 아님 폭 | 편집 모드 폭 |
|---|---:|---:|
| DIVISION_ID | 0 | 40 |
| LINE_NAME | 0 | 120 |
| PLANT_NAME | 0 | 140 |
| FACTORY_NAME | 0 | 120 |
| OPERATION_NAME | 0 | 120 |

- SetVisibleSheetColumn 의 컬럼 목록 인자(new List<string>() { DefColumns.SITE_ID , DefColumns.SITE_NA…)는 추출 잘림으로 확인 필요.
- ASSEMBLY, ELTR 시트의 날짜 컬럼은 SP 가 만듦. 근거: SCP0104_GET_SPREAD_TITLE, FN_SCP0104_GET_SPREAD_TITLE, #TBLSCP0104_DATE_COLS. 메타 대조 grid_diff 98개 시트×division 비교에서 차이 2940건이며 날짜 컬럼은 '메타에 없음'으로 집계됨.

division별 차이:

- division 14개(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC)에서 7개 시트 컬럼 수가 같음.
- 코드의 division 비교 분기 0건, 판단불가 분기 0건임.
- 시트 선택은 division 값이 아닌 `_sheet_name`, `_division_type_name` 변수로 정해짐(ASSEMBLY, ELTR). 변수 값을 정하는 줄은 확인 필요.

## 6. 확인 필요 항목

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | SetQueryInfoGet Line:826 실행 SP. 패턴 후보 8건 중 실제 이름 | SCP.SCP0104_GET_CAPA_LINE_{?_division_type_name} |
| 2 | SetQueryInfoGetAssign:4633 후보 4건, SetQueryInfoGetSOP:4666 후보 2건, SetQueryInfoSaveSOP:5157 후보 2건, Model SetQueryInfoGet:1084 후보 2건 | 실행 시 결정 |
| 3 | SetQueryInfoAddNewVersion:4608 호출 경로. AfterAddNewVersion:4342 가 result_code 를 읽고 UsrButton btnAddVersion 이 있으나 이벤트 등록 행 0건 | 진입점 미연결 |
| 4 | SetQueryInfoTestIF:6085 와 XIF_DW.DW0105_GET_RESULT. DB에 SP 없음 | 진입점 미연결 |
| 5 | SCP0104_CHECK_NAME_ON_DUMMY_CODE 가 SCP_MST_CAPA_DUMMY_CODE MERGE 를 가짐. spdAssign_Change 때마다 쓰기 발생 여부 | SP 참조 객체 |
| 6 | SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY 의 UPDATE:A 별칭 대상, SCP0104_SAVE_CAPA_LINE_ASSIGN_ELTR 의 최종 쓰기 테이블 | 추출 목록에 원장 INSERT, MERGE 없음 |
| 7 | PROG_STAT, PROG_STAT_NAME(GetCurrVersionProgessStatus:1580, RefreshProgressStatus:1602), RefreshLine CODE, SEQ1, SEQ2, SetCodeName NAME 의 데이터 출처 SP | 엔드포인트 추출 0건 |
| 8 | 4-2 표의 SaveButton:4329 → PersonalSettingPopup.SaveData, ShowItem:5860 → LookupService.Init 연결 | 메서드 이름 일치로 잡힌 행. 실제 호출 대상 확인 필요 |
| 9 | SCP0104_CAPA_Linen.Designer.cs 컴파일 포함 여부 | 같은 클래스 Designer 2개 |
| 10 | 메뉴에 연결된 폼 클래스. Line, Model 폼을 Assign 에서 여는 줄 | TB_FX_MenuItemInfo 1행 내용 미포함 |
| 11 | SCM_MST_SHEET_COLUMNS_SCP0104_valid_N 4행 내용 | 행 내용 미포함 |

=== FILE: source_links.md ===
# SCP0104 소스 링크

경로 앞부분 `06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0104_CAPA_Line_Assign\` 은 생략함.

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0104_CAPA_Line_Assign.cs | field dtYesOrNo | 67 | biz:CommonData.YesOrNo |
| SCP0104_CAPA_Line_Assign.cs | RefreshValid | 1737 | biz:CommonData.YesOrNo, UsrComboBox.DataBind |
| SCP0104_CAPA_Line_Assign.cs | GetSpdTitleAssign | 2094 | SCP.SCP0104_GET_SPREAD_TITLE |
| SCP0104_CAPA_Line_Assign.cs | CheckNameOnDummyCodeDB | 2970 | SCP.SCP0104_CHECK_NAME_ON_DUMMY_CODE |
| SCP0104_CAPA_Line_Assign.cs | SetQueryInfoAddNewVersion | 4608 | SCP.SCP0104_ADD_CAPA_NEW_VERSION |
| SCP0104_CAPA_Line_Assign.cs | SetQueryInfoGetAssign | 4633 | SCP.SCP0104_GET_CAPA_LINE_ASSIGN_{?_sheet_name} |
| SCP0104_CAPA_Line_Assign.cs | SetQueryInfoGetSOP | 4666 | SCP.SCP0104_GET_CAPA_LINE_SOP_{?_sheet_name} |
| SCP0104_CAPA_Line_Assign.cs | SetQueryInfoSaveAssignASSEMBLY | 4952 | SCP.SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY |
| SCP0104_CAPA_Line_Assign.cs | SetQueryInfoSaveAssignELTR | 5051 | SCP.SCP0104_SAVE_CAPA_LINE_ASSIGN_ELTR |
| SCP0104_CAPA_Line_Assign.cs | SetQueryInfoSaveSOP | 5157 | SCP.SCP0104_SAVE_CAPA_LINE_SOP_{?this._sheet_name} |
| SCP0104_CAPA_Line_Assign.cs | SetQueryInfoTestIF | 6085 | XIF_DW.DW0105_GET_RESULT |
| SCP0104_CAPA_Line.cs | SetQueryInfoGet | 826 | SCP.SCP0104_GET_CAPA_LINE_{?_division_type_name} |
| SCP0104_CAPA_Line_Assign_Model.cs | CheckNameOnDummyCodeDB | 843 | SCP.SCP0104_CHECK_NAME_ON_DUMMY_CODE |
| SCP0104_CAPA_Line_Assign_Model.cs | SetQueryInfoGet | 1084 | SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_{?_sheet_name} |

## 2. 주석 처리됨

| 파일 | 줄 | 내용 |
|---|---:|---|
| SCP0104_CAPA_Line_Assign.cs | 4713 | SCP.SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY |
| SCP0104_CAPA_Line_Assign.cs | 4830 | SCP.SCP0104_SAVE_CAPA_LINE_ASSIGN_ELTR |
| SCP0104_CAPA_Line_Assign.cs | 6050 | SELECT * FROM  TBL_TEST1 |

## 3. 결과 컬럼 읽기

| 파일 | 메서드 | 줄 | 컬럼 |
|---|---|---:|---|
| SCP0104_CAPA_Line_Assign.cs | GetCurrVersionProgessStatus | 1580 | PROG_STAT |
| SCP0104_CAPA_Line_Assign.cs | RefreshProgressStatus | 1602, 1604, 1605 | PROG_STAT, PROG_STAT_NAME |
| SCP0104_CAPA_Line_Assign.cs | RefreshLine | 1664~1693 | CODE, SEQ1, SEQ2 |
| SCP0104_CAPA_Line_Assign.cs | SetSpreadNameToCode | 1762~1801 | CODE, NAME |
| SCP0104_CAPA_Line_Assign.cs | SetCodeName | 2695, 2721, 2743, 2768, 2792, 2816 | NAME |
| SCP0104_CAPA_Line_Assign.cs | GetNameById | 2927 | NAME |
| SCP0104_CAPA_Line_Assign.cs | GetIdByName | 2949 | CODE |
| SCP0104_CAPA_Line_Assign.cs | CheckNameOnDummyCodeDB | 2990 | CODE |
| SCP0104_CAPA_Line_Assign.cs | AppendNewDummyCode | 3054~3056 | CODE_TP, CODE, NAME |
| SCP0104_CAPA_Line_Assign.cs | AfterAddNewVersion | 4342 | result_code |
| SCP0104_CAPA_Line_Assign.cs | SetVisibleSheetColumns | 4422~4485 | COLUMN_NAME |
| SCP0104_CAPA_Line_Assign.cs | AfterSaveData | 4569, 4572 | result_code, result_cnt |
| SCP0104_CAPA_Line_Assign_Model.cs | CheckNameOnDummyCodeDB | 863 | CODE |

## 4. Grid 정의

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0104_CAPA_Line_Assign.cs | CreateSpread | 2064, 2065 | AddSheet ASSEMBLY, ELTR (spdAssign) |
| SCP0104_CAPA_Line_Assign.cs | CreateSpread | 2067, 2068 | AddSheet SOP_ASSEMBLY, SOP_ELTR (spdSOP) |
| SCP0104_CAPA_Line_Assign.cs | InitSpreadAssign | 2127, 2131, 2133 | GetSheetInfo, InitSheet, ChangeSheet |
| SCP0104_CAPA_Line_Assign.cs | InitSpreadSOP | 2147, 2151, 2153 | GetSheetInfo, InitSheet, ChangeSheet |
| SCP0104_CAPA_Line_Assign.cs | RefreshSheetHeaderAssign | 2161, 2163 | SetSheetHeaderColumnSetInfo, SetSheetHeaderColumnSCP |
| SCP0104_CAPA_Line_Assign.cs | RefreshSheetHeaderSOP | 2187 | SetSheetHeaderColumnSCP |
| SCP0104_CAPA_Line_Assign.cs | SetVisibleSheetColumns | 4378, 4404, 4424~4443, 4450, 4468~4487 | SetVisibleSheetColumn |
| SCP0104_CAPA_Line_Assign.cs | ChangeColumnNameToCodeName | 1380, 1385 | ColumnName = CODE, NAME |
| SCP0104_CAPA_Line.cs | CreateSpread | 538 | AddSheet LINE |
| SCP0104_CAPA_Line.cs | AddSelectCheckColumn | 548~557 | CHK 컬럼 |
| SCP0104_CAPA_Line.cs | InitSpread | 566~577 | Sheets[i].Visible, GetSheetInfo, InitSheet, AddSelectCheckColumn, ChangeSheet |
| SCP0104_CAPA_Line.cs | RefreshSheetHeader | 586 | SetSheetHeaderColumnSCP |
| SCP0104_CAPA_Line.cs | ChangeColumnNameToCodeName | 390, 395 | ColumnName = CODE, NAME |
| SCP0104_CAPA_Line_Assign_Model.cs | CreateSpread | 667, 668 | AddSheet SOP_MODEL_ASSEMBLY, SOP_MODEL_ELTR |
| SCP0104_CAPA_Line_Assign_Model.cs | AddSelectCheckColumn | 678~688 | CHK 컬럼 |
| SCP0104_CAPA_Line_Assign_Model.cs | InitSpread | 701~709 | GetSheetInfo, InitSheet, AddSelectCheckColumn, ChangeSheet |
| SCP0104_CAPA_Line_Assign_Model.cs | RefreshSheetHeader | 718 | SetSheetHeaderColumnSCP |
| SCP0104_CAPA_Line_Assign_Model.cs | ChangeColumnNameToCodeName | 490, 495 | ColumnName = CODE, NAME |
| SCP0104_CAPA_Line_Assign.Designer.cs | InitializeComponent | 984~987, 1047~1050 | 헤더 스타일 ColumnHeaderDefaultEnhanced |
| SCP0104_CAPA_Linen.Designer.cs | InitializeComponent | 1050~1053, 1113~1116 | 헤더 스타일 ColumnHeaderDefaultEnhanced |
| SCP0104_CAPA_Line.Designer.cs | InitializeComponent | 627~630 | 헤더 스타일 ColumnHeaderDefaultEnhanced |
| SCP0104_CAPA_Line_Assign_Model.Designer.cs | InitializeComponent | 759~762 | 헤더 스타일 ColumnHeaderDefaultEnhanced |

## 5. 이벤트 등록 위치

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0104_CAPA_Line_Assign.cs | .ctor | 1339 | this.Load += Form_Load |
| SCP0104_CAPA_Line_Assign.cs | InitEvent | 2194~2220 | cboDivision, cboVersion, cboVersionSeq, clbSite, clbPlant, clbFactory, clbLine, clbOperation, spdAssign 5종, btnSopNew, btnItemId, rgrpDivisionType |
| SCP0104_CAPA_Line_Assign.cs | _defaultDataModel_Changed | 2566, 2567, 2660, 2661 | 해제 → 재등록 |
| SCP0104_CAPA_Line_Assign.cs | AfterFindDataAssign | 4507, 4510 | _defaultDataModel.Changed 해제 → 재등록 |
| SCP0104_CAPA_Line_Assign.cs | spdAssign_CellDoubleClick | 5737, 5738, 5746, 5747 | 해제 → 재등록 |
| SCP0104_CAPA_Line_Assign.Designer.cs | InitializeComponent | 213 | btnColumn.Click += btnColumn_Click |
| SCP0104_CAPA_Line.cs | .ctor | 360 | this.Load += Form_Load |
| SCP0104_CAPA_Line.cs | InitEvent | 593~607 | 등록 8줄 |
| SCP0104_CAPA_Line.cs | ClearEvent | 649~664 | 해제 9줄 |
| SCP0104_CAPA_Line_Assign_Model.cs | .ctor | 451 | this.Load += Form_Load |
| SCP0104_CAPA_Line_Assign_Model.cs | InitEvent | 725~741 | 등록 10줄 |
| SCP0104_CAPA_Line_Assign_Model.cs | ClearEvent | 783~799 | 해제 11줄 |

=== FILE: web_components.md ===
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

=== FILE: oracle_migration.md ===
# SCP0104 Oracle 전환

## 1. 호출 SP 인벤토리

| SP | 호출 엔드포인트 | 상태 | EXEC 체인 | 참조 테이블 (임시 테이블 제외) | 쓰기 |
|---|---|---|---|---|---|
| SCP0104_CHECK_NAME_ON_DUMMY_CODE | SCP.SCP0104_CHECK_NAME_ON_DUMMY_CODE | MATCH | PR_SCM_SYS_LOG_BATCH | SCP_MST_CAPA_DUMMY_CODE | MERGE SCP_MST_CAPA_DUMMY_CODE, INSERT SCM_SYS_LOG_BATCH |
| SCP0104_GET_SPREAD_TITLE | SCP.SCP0104_GET_SPREAD_TITLE | MATCH | 없음 | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_SYS_CALENDAR_M, 함수 FN_SCP0104_GET_SPREAD_TITLE | 없음 |
| SCP0104_ADD_CAPA_NEW_VERSION | SCP.SCP0104_ADD_CAPA_NEW_VERSION | MATCH, 진입점 미연결 | PR_SCM_SYS_LOG_BATCH | SCP_MST_CAPA_VERSION, SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_SYS_CALENDAR_M | MERGE SCP_MST_CAPA_VERSION, INSERT SCM_SYS_LOG_BATCH |
| SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY | ASSIGN 조회 패턴 | MATCH_PATTERN | 없음 | SCM_MST_OPERATION_SN, SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_MST_CAPA_LINE, SCP_MST_CAPA_VERSION, SCP_MST_CAPA_LINE_ASSIGN_CUTF, SCP_MST_CAPA_LINE_ASSIGN, SCM_SYS_CALENDAR_M, SCM_MST_DIVISION, 함수 FN_SCP0104_GET_SPREAD_TITLE, FN_GET_DIVISION_NAME | 없음 |
| SCP0104_GET_CAPA_LINE_ASSIGN_ELTR | ASSIGN 조회 패턴 | MATCH_PATTERN | 없음 | SCP_MST_CAPA_ELTR_LINE, SCM_MST_ITEM_CONV_CALC_SN, SCM_LINE_M_SN, SCM_ITEM_LANE_M_SN, SCM_MST_EQUIPMENT_SN, SCP_MST_CAPA_ELTR_LINE_ASSIGN_CUTF, SCP_MST_CAPA_ELTR_LINE_ASSIGN, SCP_MST_FINAL_ITEM, SCM_MST_ITEM_SN, 함수 FN_SCM0002_GET_CAPA_ITEM_POPUP | 없음 |
| SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY | MDL 조회 패턴 | MATCH_PATTERN | 없음 | SCP_MST_CAPA_VERSION, SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_MST_CAPA_LINE, SCM_MST_OPERATION_SN, SCP_MST_CAPA_LINE_ASSIGN, SCM_MST_DIVISION | 없음 |
| SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR | MDL 조회 패턴 | MATCH_PATTERN | 없음 | SCP_MST_CAPA_ELTR_LINE, SCP_MST_CAPA_ELTR_LINE_ASSIGN | 없음 |
| SCP0104_GET_CAPA_LINE_SOP_ASSEMBLY | SOP 조회 패턴 | MATCH_PATTERN | 없음 | SCP_MST_CAPA_LINE_SOP, SCP_MST_CAPA_LINE, SCM_MST_OPERATION_SN, SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_DIVISION, 함수 FN_CHAR_TO_DATE, FN_GET_DIVISION_NAME | 없음 |
| SCP0104_GET_CAPA_LINE_SOP_ELTR | SOP 조회 패턴 | MATCH_PATTERN | 없음 | SCP_MST_CAPA_ELTR_LINE_SOP, SCP_MST_CAPA_ELTR_LINE | 없음 |
| SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY | SCP.SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY | MATCH | PR_SCM_SYS_LOG_BATCH | SCM_SITE_HIERARCHY_CPS_V_SN, SCM_MST_FACTORY_SN, SCM_LINE_HIERARCHY_CPS_V_SN, SCM_SYS_LOOKUP_VALUE_SN, SCP_MST_CAPA_LINE_ASSIGN, 함수 FN_SCM0002_GET_CAPA_ITEM_POPUP, SCM_ARR_SPL_CNT | UPDATE:A 별칭 대상 확인 필요 |
| SCP0104_SAVE_CAPA_LINE_ASSIGN_ELTR | SCP.SCP0104_SAVE_CAPA_LINE_ASSIGN_ELTR | MATCH | PR_SCM_SYS_LOG_BATCH | SCM_SITE_HIERARCHY_CPS_V_SN, SCM_MST_FACTORY_SN, SCM_LINE_HIERARCHY_CPS_V_SN, SCM_SYS_LOOKUP_VALUE_SN, SCM_MST_EQUIPMENT_SN, SCP_MST_CAPA_ELTR_LINE_ASSIGN, 함수 FN_SCM0002_GET_CAPA_ITEM_POPUP, SCM_ARR_SPL_CNT | 원장 쓰기 추출 0건, 확인 필요 |
| SCP0104_SAVE_CAPA_LINE_SOP_ASSEMBLY | SOP 저장 패턴 | MATCH_PATTERN | PR_SCM_SYS_LOG_BATCH | SCP_MST_CAPA_LINE_SOP, SCP_MST_CAPA_LOSS_PLAN_MDL, SCP_MST_CAPA_SPEED_PLAN | MERGE SCP_MST_CAPA_LINE_SOP, MERGE SCP_MST_CAPA_LOSS_PLAN_MDL, INSERT SCM_SYS_LOG_BATCH |
| SCP0104_SAVE_CAPA_LINE_SOP_ELTR | SOP 저장 패턴 | MATCH_PATTERN | 확인 필요 | SCP_MST_CAPA_ELTR_SPEED_PLAN, SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL | MERGE SCP_MST_CAPA_ELTR_LINE_SOP, MERGE SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL |
| DW0105_GET_RESULT | XIF_DW.DW0105_GET_RESULT | MATCH, 진입점 미연결 | 없음 | 확인 필요 | DB에 SP 없음 |
| SCP0104_GET_CAPA_LINE_ASSEMBLY, SCP0104_GET_CAPA_LINE_ELTR | E12 패턴 후보 | 후보만 있음 | 확인 필요 | 확인 필요 | 확인 필요 |

- 패턴 엔드포인트 4건은 참조 객체 목록이 SP별로 나뉘지 않고 합쳐 추출됨. SP별 구분은 EXEC 표시 뒤 순서로 나눈 값이며 SP 원문 대조 필요.
- MDL 조회 SP 참조 목록의 TBL_RAW, TBLSCP0104_SITE, TBLSCP0104_COMPANY, TBLSCP0104_PLANT, TBLSCP0104_FACTORY, TBLSCP0104_LINE, TBL_OPERATION, SOP 조회 SP 의 TBL_SITE 등은 # 표시가 없음. 물리 테이블인지 CTE 인지 확인 필요.

## 2. 공통코드 분기

| 호출 | 분기 | 테이블 |
|---|---|---|
| biz:CommonData.YesOrNo (RefreshValid:1737 → cboValid, field dtYesOrNo:67) | Data.Common[case Type.YesOrNo] → Data.CallBizData | 확인 필요 |
| SP 내부 코드 조회 | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL (GET_SPREAD_TITLE, ADD_CAPA_NEW_VERSION, ASSIGN, MDL, SOP 조회 SP) | 조회 코드값 확인 필요 |
| SAVE ASSIGN SP 내부 | SCM_SYS_LOOKUP_VALUE_SN | 조회 코드값 확인 필요 |

## 3. FoxQuery 미등록, 직접 호출

- FoxQuery 미등록 활성 호출 0건임.
- 주석 처리됨 SQL 1건: SCP0104_CAPA_Line_Assign.cs 6050 `SELECT * FROM  TBL_TEST1` (NOT_IN_FOXQUERY).
- XIF_DW.DW0105_GET_RESULT 는 FoxQuery 에 있으나 DB에 SP 없음. 진입점 미연결 SetQueryInfoTestIF:6085 에서만 쓰임.

## 4. Oracle 전환 확인 포인트

| 번호 | 대상 | 사실 | 전환 확인 |
|---:|---|---|---|
| 1 | STRING_SPLIT | GET ASSIGN 2개, MDL, SOP 조회, SAVE ASSIGN 2개, SAVE SOP 에서 REF 됨 | MSSQL 내장 함수임. Oracle 분리 함수 또는 REGEXP 방식으로 바꿈 |
| 2 | 임시 테이블 | SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY 27개(#T_SCP0104_P1~P16 포함), SCP0104_SAVE_CAPA_LINE_ASSIGN_ELTR 28개(P1~P17 포함), GET ASSIGN ASSEMBLY 9개, ELTR 쪽 추가 7개 | GTT 또는 WITH 절로 바꿈. 세션 범위 확인 |
| 3 | 동적 SQL | DYNAMIC@SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY, DYNAMIC@SCP0104_GET_CAPA_LINE_ASSIGN_ELTR | 날짜 컬럼 피벗 구문. EXECUTE IMMEDIATE 또는 OPEN cursor FOR 로 바꿈. 칸 수 1000 한도(ORA-01792) 점검 |
| 4 | 날짜 컬럼 입력 | SAVE ASSIGN 2개가 #T_SCP0104_DATE_COLUMNS, #T_SCP0104_DATE_VALUES 로 날짜 컬럼, 값 문자열을 분해함. SCM_ARR_SPL_CNT 사용 | 파라미터 문자열 형식 유지 여부 결정 |
| 5 | UPDATE 별칭 | SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY 에 UPDATE:A | MSSQL UPDATE … FROM 조인 구문 여부 확인. Oracle MERGE 또는 서브쿼리 UPDATE 로 바꿈 |
| 6 | MERGE | CHECK_NAME_ON_DUMMY_CODE, ADD_CAPA_NEW_VERSION, SAVE SOP 2개 | WHEN NOT MATCHED BY SOURCE, OUTPUT 절 사용 여부 미확인 |
| 7 | 결과 반환 | AfterSaveData 가 result_code, result_cnt 를 읽음(4569, 4572). AfterAddNewVersion 이 result_code 를 읽음(4342) | SYS_REFCURSOR 출력 컬럼명 유지 |
| 8 | 로그 | PR_SCM_SYS_LOG_BATCH 를 CHECK_NAME_ON_DUMMY_CODE, ADD_CAPA_NEW_VERSION, SAVE 3종이 부름 | Oracle 측 PR_SCM_SYS_LOG_BATCH 존재 확인 |
| 9 | 함수 | FN_SCP0104_GET_SPREAD_TITLE, FN_GET_DIVISION_NAME, FN_SCM0002_GET_CAPA_ITEM_POPUP, FN_CHAR_TO_DATE, SCM_ARR_SPL_CNT | Oracle 측 존재 확인 |
| 10 | DW0105_GET_RESULT | DB에 SP 없음, 진입점 미연결 | 전환 대상 제외 여부 결정 |
| 11 | 조회 SP 쓰기 | SCP0104_CHECK_NAME_ON_DUMMY_CODE 가 셀 변경(spdAssign_Change) 때 호출되며 MERGE 를 가짐 | COMMIT 위치 확인 |

## 5. 난이도

| SP | 난이도 | 근거 |
|---|---|---|
| SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY | 상 | 임시 테이블 27개, STRING_SPLIT, UPDATE 별칭, 날짜 문자열 분해 |
| SCP0104_SAVE_CAPA_LINE_ASSIGN_ELTR | 상 | 임시 테이블 28개, STRING_SPLIT, 날짜 문자열 분해, 원장 쓰기 대상 미추출 |
| SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY | 상 | 동적 SQL, 임시 테이블 9개, STRING_SPLIT |
| SCP0104_GET_CAPA_LINE_ASSIGN_ELTR | 상 | 동적 SQL, 임시 테이블 추가 7개, STRING_SPLIT |
| SCP0104_SAVE_CAPA_LINE_SOP_ASSEMBLY, SCP0104_SAVE_CAPA_LINE_SOP_ELTR | 중 | MERGE 4곳, 임시 테이블 4개, STRING_SPLIT |
| SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY, SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR | 중 | STRING_SPLIT, # 없는 TBL 이름 7개 확인 필요 |
| SCP0104_GET_CAPA_LINE_SOP_ASSEMBLY, SCP0104_GET_CAPA_LINE_SOP_ELTR | 중 | STRING_SPLIT, # 없는 TBL 이름 6개 확인 필요 |
| SCP0104_ADD_CAPA_NEW_VERSION | 하 | MERGE 1곳, 임시 테이블 0개 |
| SCP0104_CHECK_NAME_ON_DUMMY_CODE | 하 | MERGE 1곳, 임시 테이블 0개 |
| SCP0104_GET_SPREAD_TITLE | 하 | 함수 1개, 테이블 2개 |
| DW0105_GET_RESULT | 판정 불가 | DB에 SP 없음 |

=== FILE: tobe_design.md ===
# SCP0104 TO-BE 설계 입력

## 1. 조회조건 (SCP0104_CAPA_Line_Assign 기준)

| 컨트롤 | 라벨 원문 | 유형 | 변경 이벤트 | 비고 |
|---|---|---|---|---|
| cboDivision | 확인 필요 | 단일 선택 | cboDivision_SelectedIndexChanged → SCP.SCP0104_GET_SPREAD_TITLE | Grid 헤더 다시 만듦 |
| cboVersion | 확인 필요 | 단일 선택 | cboVersion_SelectedIndexChanged → SCP.SCP0104_GET_SPREAD_TITLE | 콤보 데이터 출처 확인 필요 |
| cboVersionSeq | 확인 필요 | 단일 선택 | cboVersionSeq_SelectedIndexChanged → SCP.SCP0104_GET_SPREAD_TITLE | 콤보 데이터 출처 확인 필요 |
| txtPlanType | 확인 필요 | 표시 전용 | 없음 | Enabled false |
| clbSite | 확인 필요 | 다중 선택 | clbSite_SelectedIndexChanged | 하위 목록 갱신 여부 확인 필요 |
| clbPlant | 확인 필요 | 다중 선택 | clbPlant_SelectedIndexChanged | |
| clbFactory | 확인 필요 | 다중 선택 | clbFactory_SelectedIndexChanged | Grid 라벨은 Building |
| clbLine | 확인 필요 | 다중 선택 | clbLine_SelectedIndexChanged | RefreshLine 이 CODE, SEQ1, SEQ2 사용 |
| clbOperation | 확인 필요 | 다중 선택 | clbOperation_SelectedIndexChanged | |
| clbElectrodeType | 확인 필요 | 다중 선택 | 등록 행 없음 | |
| txtItem, btnItemId | Basic Nickname | 입력 + 팝업 | btnItem_Click | ShowItem:5860 |
| cboValid | Valid | 단일 선택 | 없음 | biz:CommonData.YesOrNo |
| rgrpDivisionType | 확인 필요 | 라디오 | rgrpDivisionType_SelectedIndexChanged → SCP.SCP0104_GET_SPREAD_TITLE | ASSEMBLY, ELTR 시트 전환 연결 확인 필요 |

SCP0104_CAPA_Line 조회조건은 Division, Site, Plant, Building, Line, rgrpDivisionType(Enabled false) 임.

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | API 후보 (SP) | 구분 |
|---|---|---|---|
| 화면 열기 | Form_Load → InitControls → RefreshValid | 공통코드 YesOrNo | 조회 |
| 화면 열기, 조회조건 변경, btnColumn 클릭 | RefreshSheetHeaderAssign → GetSpdTitleAssign | SCP0104_GET_SPREAD_TITLE | 조회 (헤더) |
| 조회, tabAssign | FindButton → _FindDataAssign | SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY 또는 SCP0104_GET_CAPA_LINE_ASSIGN_ELTR | 조회 |
| 조회, tabSOP | FindButton → _FindDataSOP | SCP0104_GET_CAPA_LINE_SOP_ASSEMBLY 또는 SCP0104_GET_CAPA_LINE_SOP_ELTR | 조회 |
| 저장, tabAssign | SaveButton → SaveDataAssign | SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY 또는 SCP0104_SAVE_CAPA_LINE_ASSIGN_ELTR, 저장 뒤 ASSIGN 재조회 | 저장 |
| 저장, tabSOP | SaveButton → SaveDataSOP | SCP0104_SAVE_CAPA_LINE_SOP_ASSEMBLY 또는 SCP0104_SAVE_CAPA_LINE_SOP_ELTR, 저장 뒤 SOP 재조회 | 저장 |
| Grid 셀 변경 | spdAssign_Change, _defaultDataModel_Changed → CheckDummyName | SCP0104_CHECK_NAME_ON_DUMMY_CODE | 검증 + MERGE |
| Grid 더블클릭 | spdAssign_CellDoubleClick | 호출 SP 추출 0건 | 확인 필요 |
| Grid 콤보 선택 | spdAssign_ComboSelChange | 호출 SP 추출 0건 | 확인 필요 |
| btnSopNew 클릭 | btnSopNew_Click | 호출 SP 추출 0건 | 확인 필요 |
| 버전 추가 | SetQueryInfoAddNewVersion (진입점 미연결) | SCP0104_ADD_CAPA_NEW_VERSION | 구현 여부 결정 필요 |
| CAPA Line Search 조회 | SCP0104_CAPA_Line FindButton, btnButtonList | SCP.SCP0104_GET_CAPA_LINE_{?_division_type_name} | 조회 |
| Model 조회 | SCP0104_CAPA_Line_Assign_Model FindButton, btnButtonList | SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY 또는 SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR | 조회 |

- 주석 처리됨 저장 호출 2건(4713, 4830)은 현행 기능에서 제외함.
- SetQueryInfoTestIF(XIF_DW.DW0105_GET_RESULT)는 진입점 미연결, DB에 SP 없음으로 제외 후보임.

## 3. division별 Grid 변형

- division 14개에서 7개 시트 표시 컬럼 수 같음. ASSEMBLY 20, ELTR 21, LINE 14, SOP_ASSEMBLY 20, SOP_ELTR 20, SOP_MODEL_ASSEMBLY 17, SOP_MODEL_ELTR 17.
- 변형 기준은 division 값이 아닌 ASSEMBLY, ELTR 구분임. ELTR 쪽에만 LANE_QTY 필수, EQUIPMENT_ID, EQUIPMENT_NAME 숨김이 있음. ASSEMBLY 쪽에만 OPERATION_NAME, ELTR_LN_TP_CD 가 필수임.
- 편집 모드(IsEditModes[DIC_GET_CAPA_LINE_ASSIGN]) 여부로 DIVISION_ID, LINE_NAME, PLANT_NAME, FACTORY_NAME, OPERATION_NAME 폭이 0 ↔ 40~140 으로 바뀜.
- ASSEMBLY, ELTR 는 헤더 3행에 SP 생성 날짜 컬럼이 붙음. 날짜 컬럼 수는 SCP0104_GET_SPREAD_TITLE 결과로 정해짐.

## 4. 권한 관련 사실

| 항목 | 사실 |
|---|---|
| TB_FX_GroupMenuAuth | SCP0104 행 5건. C/R/U/D 컬럼 값 미포함, 확인 필요 |
| 조회(R) 진입점 | FindButton, btnButtonList_UsrButtonList_Click_Detected |
| 저장(C/U) 진입점 | SaveButton |
| 삭제(D) 진입점 | 추출 0건 |
| 기타 버튼 | btnSopNew, btnItemId, btnColumn, btnAddVersion. 버튼 권한 연결 확인 필요 |
| 저장 전 상태 확인 | GetCurrVersionProgessStatus 가 PROG_STAT 를 읽음. 저장 차단 조건 여부 확인 필요 |

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | 라벨 원문 미수록 컨트롤 17건 (props.csv 잘림) |
| 2 | _sheet_name, _division_type_name 값 결정 위치와 rgrpDivisionType 항목 값 |
| 3 | SCP0104_CAPA_Line, SCP0104_CAPA_Line_Assign_Model 을 여는 위치. 팝업인지 별도 메뉴인지 |
| 4 | btnAddVersion, SCP0104_ADD_CAPA_NEW_VERSION 구현 여부 |
| 5 | SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY, SCP0104_SAVE_CAPA_LINE_ASSIGN_ELTR 최종 쓰기 테이블 |
| 6 | SCP0104_CHECK_NAME_ON_DUMMY_CODE 셀 변경 시 MERGE 동작을 TO-BE 에서 유지할지 |
| 7 | cboVersion, cboVersionSeq, txtPlanType, PROG_STAT 데이터 출처 SP |
| 8 | SetVisibleSheetColumn 컬럼 목록 원문 (Assign:4378, 4404, 4450) |
| 9 | SCM_MST_SHEET_COLUMNS_SCP0104_valid_N 4행, TB_FX_SearchCondition 10행 내용 |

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

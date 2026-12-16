# SCP0104 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0104 |
| 도메인 | SCP |
| 대상 업무 | CAPA 라인 배정과 라인 SOP 를 버전, 버전 순번 단위로 조회하고 저장함. 대상 원장은 SP 참조 객체 기준 SCP_MST_CAPA_LINE_ASSIGN, SCP_MST_CAPA_ELTR_LINE_ASSIGN, SCP_MST_CAPA_LINE_SOP, SCP_MST_CAPA_ELTR_LINE_SOP 임. 현업 업무 정의 문구 확인 필요 |
| 폼 클래스 | SCP0104_CAPA_Line_Assign(메인, 탭 tabAssign, tabSOP), SCP0104_CAPA_Line(폼 Text "CAPA Line Search"), SCP0104_CAPA_Line_Assign_Model |
| 구분 축 | ASSEMBLY, ELTR 두 구분으로 SP, 시트가 나뉨. division 값으로 나뉘는 코드 분기 0건 |
| 소스 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0104_CAPA_Line_Assign\SCP0104_CAPA_Line_Assign.csproj. .sln 미등록, current 로 취급함 |
| 메뉴 메타 | TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행, TB_FX_GroupMenuAuth 5행, TB_FX_Favorite 3행, TB_FX_SearchCondition 10행 |
| Grid 메타 | SCM_MST_SHEET_COLUMNS 139행, SCM_MST_SHEET_COLUMNS_SCP0104_valid_N 4행, SCM_MST_TITLESET_USER 181행 |
| 범위 제외 | 주석 처리 호출 3건. SCP0104_CAPA_Line_Assign.cs 4713, 4830, 6050 줄. 현행 기능에서 제외함 |

## 2. 사용자 시나리오

| No | 행위 | 시스템 처리 | 결과 |
|---|---|---|---|
| S01 | SCP0104_CAPA_Line_Assign 화면 열기 | Form_Load → InitControls → RefreshValid 가 E03 호출. Form_Load → CreateSpread → RefreshSheetHeaderAssign → GetSpdTitleAssign 가 E04 호출 | cboValid 에 YesOrNo 목록(CODE, NAME) 바인딩됨. spdAssign 에 ASSEMBLY, ELTR 시트 헤더 3행과 날짜 컬럼 생성됨 |
| S02 | cboDivision, cboVersion, cboVersionSeq, rgrpDivisionType 값 변경 또는 btnColumn 클릭 | 각 핸들러 → BeforeFindDataAssign → RefreshSheetHeaderAssign → GetSpdTitleAssign 가 E04 호출 | spdAssign 헤더와 날짜 컬럼 다시 만듦 |
| S03 | tabAssign 에서 조회 | FindButton → _FindDataAssign → FindDataAssign → SetQueryInfoGetAssign 가 E06 호출 | spdAssign 의 ASSEMBLY 또는 ELTR 시트에 결과 표시됨 |
| S04 | tabSOP 에서 조회 | FindButton → _FindDataSOP → FindDataSOP → SetQueryInfoGetSOP 가 E07 호출 | spdSOP 의 SOP_ASSEMBLY 또는 SOP_ELTR 시트에 결과 표시됨 |
| S05 | spdAssign 셀 값 변경 | spdAssign_Change 또는 _defaultDataModel_Changed → CheckDummyName → CheckValidName → CheckNameOnDummyCodeDB 가 E01 호출 | 결과 첫 행 CODE 읽음. 화면 반영 방식 확인 필요 |
| S06 | tabAssign 에서 저장 | SaveButton → SaveData → SaveDataAssign → SetQueryInfoSaveAssign → SetQueryInfoSaveAssignASSEMBLY(E08) 또는 SetQueryInfoSaveAssignELTR(E09). 같은 경로에 SetQueryInfoGetAssign(E06) 호출 있음 | AfterSaveData 가 result_code, result_cnt 읽음. 저장, 재조회 순서 확인 필요 |
| S07 | tabSOP 에서 저장 | SaveButton → SaveData → SaveDataSOP → SetQueryInfoSaveSOP(E10). 같은 경로에 SetQueryInfoGetSOP(E07) 호출 있음 | SOP 원장과 LOSS PLAN 원장 MERGE 됨 |
| S08 | CAPA Line Search(SCP0104_CAPA_Line) 열기, 조회 | Form_Load, FindButton, btnButtonList_UsrButtonList_Click_Detected → _FindData → FindData → SetQueryInfoGet 가 E12 호출 | spdAssign LINE 시트에 결과 표시됨 |
| S09 | SCP0104_CAPA_Line_Assign_Model 열기, 조회 | Form_Load, FindButton, btnButtonList_UsrButtonList_Click_Detected → _FindData → FindData → SetQueryInfoGet 가 E02 호출 | spdAssign SOP_MODEL_ASSEMBLY 또는 SOP_MODEL_ELTR 시트에 결과 표시됨 |
| S10 | btnItemId 클릭 | btnItem_Click → ShowItem:5860 | 품목 팝업 연결 대상(LookupService.Init) 확인 필요 |

## 3. 업무 흐름도

```
[화면 열기] Form_Load
  ├─ InitControls → RefreshValid ............ E03 biz:CommonData.YesOrNo (cboValid)
  └─ CreateSpread → RefreshSheetHeaderAssign → GetSpdTitleAssign ... E04 (헤더, 날짜 컬럼)
        │
[조회조건 변경] cboDivision / cboVersion / cboVersionSeq / rgrpDivisionType / btnColumn
  └─ BeforeFindDataAssign → RefreshSheetHeaderAssign → GetSpdTitleAssign ... E04
        │
[조회] FindButton
  ├─ tabAssign: _FindDataAssign → FindDataAssign → SetQueryInfoGetAssign ... E06
  │     └─ AfterFindDataAssign: _defaultDataModel_Changed 해제(4507) → 재등록(4510)
  └─ tabSOP  : _FindDataSOP → FindDataSOP → SetQueryInfoGetSOP ............. E07
        │
[셀 편집] spdAssign_Change / _defaultDataModel_Changed
  └─ CheckDummyName → CheckValidName → CheckNameOnDummyCodeDB ......... E01
        │
[저장] SaveButton → SaveData
  ├─ SaveDataAssign → SetQueryInfoSaveAssign
  │     ├─ SetQueryInfoSaveAssignASSEMBLY ... E08
  │     ├─ SetQueryInfoSaveAssignELTR ....... E09
  │     └─ SetQueryInfoGetAssign ............ E06
  └─ SaveDataSOP
        ├─ SetQueryInfoSaveSOP .............. E10
        └─ SetQueryInfoGetSOP ............... E07
  └─ AfterSaveData: result_code, result_cnt 확인

[별도 폼] SCP0104_CAPA_Line  : Form_Load / FindButton / btnButtonList → SetQueryInfoGet:826 ... E12
[별도 폼] SCP0104_CAPA_Line_Assign_Model : Form_Load / FindButton / btnButtonList → SetQueryInfoGet:1084 ... E02
[진입점 미연결] SetQueryInfoAddNewVersion:4608 ... E05 / SetQueryInfoTestIF:6085 ... E11
```

## 4. 업무 규칙

| No | 규칙 | 근거 |
|---|---|---|
| R01 | 배정 조회 SP 이름은 `SCP.SCP0104_GET_CAPA_LINE_ASSIGN_{?_sheet_name}` 패턴으로 정함. 후보 4건. _sheet_name 값을 정하는 줄 확인 필요 | SetQueryInfoGetAssign:4633 |
| R02 | SOP 조회 SP 이름은 `SCP.SCP0104_GET_CAPA_LINE_SOP_{?_sheet_name}` 패턴임. 후보 2건 | SetQueryInfoGetSOP:4666 |
| R03 | SOP 저장 SP 이름은 `SCP.SCP0104_SAVE_CAPA_LINE_SOP_{?this._sheet_name}` 패턴임. 후보 2건 | SetQueryInfoSaveSOP:5157 |
| R04 | 배정 저장은 SetQueryInfoSaveAssign 아래 ASSEMBLY(4952), ELTR(5051) 두 메서드로 나뉨. 분기 조건식 확인 필요 | SetQueryInfoSaveAssignASSEMBLY, SetQueryInfoSaveAssignELTR |
| R05 | CAPA Line Search 조회 SP 이름은 `SCP.SCP0104_GET_CAPA_LINE_{?_division_type_name}` 패턴임. 후보 8건 | SCP0104_CAPA_Line SetQueryInfoGet:826 |
| R06 | Model 조회 SP 이름은 `SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_{?_sheet_name}` 패턴임. 후보 2건 | SCP0104_CAPA_Line_Assign_Model SetQueryInfoGet:1084 |
| R07 | ASSEMBLY, ELTR 시트 날짜 컬럼은 SCP0104_GET_SPREAD_TITLE 결과로 만듦. SP 가 FN_SCP0104_GET_SPREAD_TITLE, SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL 참조함. 버킷 단위(일, 주, 월)와 기간 확인 필요 | GetSpdTitleAssign:2094 |
| R08 | ASSEMBLY, ELTR 시트는 헤더 3행(iColumnHeaderRowCount 3), 고정 컬럼 기준 이름 `_fixed_column_name` 임. SOP_ASSEMBLY, SOP_ELTR, LINE, SOP_MODEL_ASSEMBLY, SOP_MODEL_ELTR 는 헤더 1행임 | AddSheet 2064, 2065, 2067, 2068, Line 538, Model 667, 668 |
| R09 | 배정 저장 SP 는 날짜 컬럼과 값을 STRING_SPLIT, SCM_ARR_SPL_CNT 로 나눠 #T_SCP0104_DATE_COLUMNS, #T_SCP0104_DATE_VALUES 에 담음. 임시 테이블 ASSEMBLY P1~P16, ELTR P1~P17 사용함. 화면이 넘기는 문자열 형식 확인 필요 | SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY, SCP0104_SAVE_CAPA_LINE_ASSIGN_ELTR 참조 객체 |
| R10 | 셀 변경 때 Dummy 이름 검증으로 SCP0104_CHECK_NAME_ON_DUMMY_CODE 를 호출하고 결과 첫 행 CODE 를 읽음. SP 안에 SCP_MST_CAPA_DUMMY_CODE MERGE 가 있음. 호출마다 MERGE 가 실행되는지 확인 필요 | CheckNameOnDummyCodeDB Assign:2970, Model:843 |
| R11 | _defaultDataModel_Changed 는 시작 때 자신과 spdAssign_Change 를 해제(2566, 2567)하고 끝에 다시 등록(2660, 2661)함. AfterFindDataAssign(4507 → 4510), spdAssign_CellDoubleClick(5737, 5738 → 5746, 5747)도 같은 순서임 | events.csv |
| R12 | 탭이 tabSOP 이면(isPageSOP) IsEditModes["DIC_GET_CAPA_LINE_SOP"] 기준으로 표시 컬럼을 정함. 컬럼 목록 원문 확인 필요 | SetVisibleSheetColumns:4378 |
| R13 | 탭이 tabAssign 이면 IsEditModes["DIC_GET_CAPA_LINE_ASSIGN"] 기준으로 DIVISION_ID, LINE_NAME, PLANT_NAME, FACTORY_NAME, OPERATION_NAME 폭을 정함. 편집 모드 아님 0, 편집 모드 40, 120, 140, 120, 120 | SetVisibleSheetColumns:4404~4487 |
| R14 | 메타 '필수'는 USER_SELECTABLE_FLAG 'N' 이라 사용자가 컬럼을 숨길 수 없다는 뜻임. 입력 필수 검증 코드 추출 0건, 확인 필요 | SCM_MST_SHEET_COLUMNS |
| R15 | 헤더에 '*' 가 붙은 컬럼: Company*, Div*, Site*, Plant*, Building*, Line*, Operation*, ASSEMBLY Line Type*, Basic Nickname*, ELTR Model*, SOP_MODEL_ELTR Nickname*. 입력 필수와 연결되는지 확인 필요 | grid_effective |
| R16 | 저장 결과는 AfterSaveData 가 result.Tables[0].Rows[0] 의 result_code, result_cnt 로 판정함. 값별 처리 확인 필요 | AfterSaveData |
| R17 | 버전 진행 상태 PROG_STAT 를 GetCurrVersionProgessStatus:1580, RefreshProgressStatus:1602 가 읽음(PROG_STAT_NAME 포함). 저장 차단 조건인지, 데이터 출처 SP 확인 필요 | 4장 컬럼 사용 |
| R18 | CAPA Line Search 는 InitSpread:566 에서 현재 시트(_sheet_idx)만 Visible 로 둠 | SCP0104_CAPA_Line |
| R19 | 결과 테이블 코드, 이름 컬럼을 CODE, NAME 으로 바꿈(ChangeColumnNameToCodeName). SetSpreadNameToCode, GetIdByName, GetNameById 도 CODE, NAME 사용함 | Assign:1380, 1385 / Line:390, 395 / Model:490, 495 |

## 5. 데이터 흐름

엔드포인트 원문(ID 는 세 문서 공통):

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

읽기, 쓰기 테이블은 임시 테이블(#) 제외함.

| ID | 엔드포인트 | 호출 위치 | SP | 읽기 테이블 | 쓰기 테이블 |
|---|---|---|---|---|---|
| E01 | `SCP.SCP0104_CHECK_NAME_ON_DUMMY_CODE` | CheckNameOnDummyCodeDB Assign:2970, Model:843 | SCP0104_CHECK_NAME_ON_DUMMY_CODE | SCP_MST_CAPA_DUMMY_CODE | MERGE SCP_MST_CAPA_DUMMY_CODE, PR_SCM_SYS_LOG_BATCH 거쳐 INSERT SCM_SYS_LOG_BATCH |
| E02 | `SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR` | Model SetQueryInfoGet:1084 | SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY, SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR | SCP_MST_CAPA_VERSION, SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_MST_CAPA_LINE, SCM_MST_OPERATION_SN, SCP_MST_CAPA_LINE_ASSIGN, SCM_MST_DIVISION, SCP_MST_CAPA_ELTR_LINE, SCP_MST_CAPA_ELTR_LINE_ASSIGN | 없음 |
| E03 | `biz:CommonData.YesOrNo` | RefreshValid Assign:1737, field dtYesOrNo Assign:67 | 없음. Data.Common[Type.YesOrNo] → Data.CallBizData | 확인 필요 | 없음 |
| E04 | `SCP.SCP0104_GET_SPREAD_TITLE` | GetSpdTitleAssign Assign:2094 | SCP0104_GET_SPREAD_TITLE | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_SYS_CALENDAR_M, 함수 FN_SCP0104_GET_SPREAD_TITLE | 없음 |
| E05 | `SCP.SCP0104_ADD_CAPA_NEW_VERSION` | SetQueryInfoAddNewVersion Assign:4608(진입점 미연결) | SCP0104_ADD_CAPA_NEW_VERSION | SCP_MST_CAPA_VERSION, SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_SYS_CALENDAR_M | MERGE SCP_MST_CAPA_VERSION, INSERT SCM_SYS_LOG_BATCH |
| E06 | `SCP.SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_ELTR\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR` | SetQueryInfoGetAssign Assign:4633 | SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY, SCP0104_GET_CAPA_LINE_ASSIGN_ELTR, SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY, SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR | SCM_MST_OPERATION_SN, SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_MST_CAPA_LINE, SCP_MST_CAPA_VERSION, SCP_MST_CAPA_LINE_ASSIGN_CUTF, SCP_MST_CAPA_LINE_ASSIGN, SCM_SYS_CALENDAR_M, SCM_MST_DIVISION, SCP_MST_CAPA_ELTR_LINE, SCM_MST_ITEM_CONV_CALC_SN, SCM_LINE_M_SN, SCM_ITEM_LANE_M_SN, SCM_MST_EQUIPMENT_SN, SCP_MST_CAPA_ELTR_LINE_ASSIGN_CUTF, SCP_MST_CAPA_ELTR_LINE_ASSIGN, SCP_MST_FINAL_ITEM, SCM_MST_ITEM_SN. 동적 SQL 2곳 | 없음 |
| E07 | `SCP.SCP0104_GET_CAPA_LINE_SOP_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_SOP_ELTR` | SetQueryInfoGetSOP Assign:4666 | SCP0104_GET_CAPA_LINE_SOP_ASSEMBLY, SCP0104_GET_CAPA_LINE_SOP_ELTR | SCP_MST_CAPA_LINE_SOP, SCP_MST_CAPA_LINE, SCM_MST_OPERATION_SN, SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_DIVISION, SCP_MST_CAPA_ELTR_LINE_SOP, SCP_MST_CAPA_ELTR_LINE | 없음 |
| E08 | `SCP.SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY` | SetQueryInfoSaveAssignASSEMBLY Assign:4952 | SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY | SCM_SITE_HIERARCHY_CPS_V_SN, SCM_MST_FACTORY_SN, SCM_LINE_HIERARCHY_CPS_V_SN, SCM_SYS_LOOKUP_VALUE_SN, SCP_MST_CAPA_LINE_ASSIGN | UPDATE 별칭 A(대상 테이블 확인 필요), EXEC PR_SCM_SYS_LOG_BATCH |
| E09 | `SCP.SCP0104_SAVE_CAPA_LINE_ASSIGN_ELTR` | SetQueryInfoSaveAssignELTR Assign:5051 | SCP0104_SAVE_CAPA_LINE_ASSIGN_ELTR | SCM_SITE_HIERARCHY_CPS_V_SN, SCM_MST_FACTORY_SN, SCM_LINE_HIERARCHY_CPS_V_SN, SCM_SYS_LOOKUP_VALUE_SN, SCM_MST_EQUIPMENT_SN, SCP_MST_CAPA_ELTR_LINE_ASSIGN | 원장 쓰기 추출 0건, 확인 필요. EXEC PR_SCM_SYS_LOG_BATCH |
| E10 | `SCP.SCP0104_SAVE_CAPA_LINE_SOP_ASSEMBLY\|SCP.SCP0104_SAVE_CAPA_LINE_SOP_ELTR` | SetQueryInfoSaveSOP Assign:5157 | SCP0104_SAVE_CAPA_LINE_SOP_ASSEMBLY, SCP0104_SAVE_CAPA_LINE_SOP_ELTR | SCP_MST_CAPA_LINE_SOP, SCP_MST_CAPA_LOSS_PLAN_MDL, SCP_MST_CAPA_SPEED_PLAN, SCP_MST_CAPA_ELTR_SPEED_PLAN, SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL | MERGE SCP_MST_CAPA_LINE_SOP, SCP_MST_CAPA_LOSS_PLAN_MDL, SCP_MST_CAPA_ELTR_LINE_SOP, SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL. INSERT SCM_SYS_LOG_BATCH |
| E11 | `XIF_DW.DW0105_GET_RESULT` | SetQueryInfoTestIF Assign:6085(진입점 미연결) | DW0105_GET_RESULT | DB 에 SP 없음 | 없음 |
| E12 | `SCP.SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_ELTR\|SCP.SCP0104_GET_CAPA_LINE_SOP_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_SOP_ELTR\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR\|SCP.SCP0104_GET_CAPA_LINE_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_ELTR` | SCP0104_CAPA_Line SetQueryInfoGet:826 | 후보 8건. SCP0104_GET_CAPA_LINE_ASSEMBLY, SCP0104_GET_CAPA_LINE_ELTR 본문 추출 확인 필요 | E06, E07 과 같은 테이블 + SCP_MST_CAPA_LINE_SOP | 없음 |

## 6. division·권한별 변형

| 구분 | 내용 |
|---|---|
| division | 메타 division 14개(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC)에서 7개 시트 표시 컬럼 수 같음. ASSEMBLY 20, ELTR 21, LINE 14, SOP_ASSEMBLY 20, SOP_ELTR 20, SOP_MODEL_ASSEMBLY 17, SOP_MODEL_ELTR 17 |
| division 코드 분기 | 0건. 판단불가 분기 0건 |
| ASSEMBLY, ELTR 변형 | ELTR 시트에만 LANE_QTY 표시, EQUIPMENT_ID, EQUIPMENT_NAME 숨김 컬럼 있음. ASSEMBLY 시트는 ELTR_LN_TP_CD, OPERATION_NAME 이 메타 '필수'임. 라벨은 ELTR_LN_TP_CD(Line Type*, Equipment Type), ITEM_ID(Model, Model*), NICK_NAME(Basic Nickname*, Nickname) 로 다름 |
| 편집 모드 변형 | IsEditModes["DIC_GET_CAPA_LINE_ASSIGN"] 값으로 컬럼 5개 폭이 바뀜(R13) |
| 권한 | TB_FX_GroupMenuAuth SCP0104 5행. C/R/U/D 컬럼 값 미포함, 확인 필요 |
| 권한 진입점 | 조회 FindButton, btnButtonList_UsrButtonList_Click_Detected. 저장 SaveButton. 삭제 진입점 추출 0건 |

## 7. 외부 인터페이스

| 항목 | 내용 |
|---|---|
| XIF_DW.DW0105_GET_RESULT | SetQueryInfoTestIF:6085 에서만 참조함. 진입점 미연결, DB 에 SP 없음. 현행 사용 여부 확인 필요 |
| 로그 | SCP0104_CHECK_NAME_ON_DUMMY_CODE, SCP0104_ADD_CAPA_NEW_VERSION, SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY, SCP0104_SAVE_CAPA_LINE_ASSIGN_ELTR, SCP0104_SAVE_CAPA_LINE_SOP_ASSEMBLY 가 PR_SCM_SYS_LOG_BATCH 호출함 |

## 8. 미확정·확인 필요

| No | 항목 | 근거 |
|---|---|---|
| 1 | _sheet_name, _division_type_name 값을 정하는 줄과 rgrpDivisionType 항목 값 | R01~R06 패턴 SP |
| 2 | SCP0104_CAPA_Line SetQueryInfoGet:826 실행 SP. 후보 8건 중 SCP0104_GET_CAPA_LINE_ASSEMBLY, SCP0104_GET_CAPA_LINE_ELTR 본문 | E12 |
| 3 | SCP0104_ADD_CAPA_NEW_VERSION 호출 경로. AfterAddNewVersion:4342 가 result_code 를 읽으나 btnAddVersion 이벤트 등록 0건 | E05 |
| 4 | SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY UPDATE 별칭 A 대상, SCP0104_SAVE_CAPA_LINE_ASSIGN_ELTR 최종 쓰기 테이블 | E08, E09 |
| 5 | 셀 변경마다 SCP_MST_CAPA_DUMMY_CODE MERGE 실행 여부 | E01 |
| 6 | 날짜 컬럼 버킷 단위, 기간, 저장 때 넘기는 문자열 형식 | R07, R09 |
| 7 | cboVersion, cboVersionSeq, txtPlanType, clbLine(RefreshLine CODE, SEQ1, SEQ2), PROG_STAT 데이터 출처 SP | 엔드포인트 추출 0건 |
| 8 | SaveButton:4329 → PersonalSettingPopup.SaveData, ShowItem:5860 → LookupService.Init 연결 | 메서드 이름 일치로 잡힌 행 |
| 9 | 저장 SP 호출과 재조회(E06, E07) 순서 | SaveDataAssign, SaveDataSOP 경로 |
| 10 | SCP0104_CAPA_Line, SCP0104_CAPA_Line_Assign_Model 을 여는 위치. 메뉴에 연결된 폼 클래스 | TB_FX_MenuItemInfo 1행 내용 미포함 |
| 11 | SCP0104_CAPA_Linen.Designer.cs 컴파일 포함 여부. SCP0104_CAPA_Line_Assign 클래스 Designer 2개 | files.csv |
| 12 | SCM_MST_SHEET_COLUMNS_SCP0104_valid_N 4행, TB_FX_SearchCondition 10행 내용 | 행 내용 미포함 |
| 13 | 메뉴 위치, 업무 정의 문구 | 미확인 |

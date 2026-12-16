=== FILE: business_analysis.md ===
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

=== FILE: screen_design.md ===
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

=== FILE: unit_test.md ===
# SCP0104 단위테스트

## 엔드포인트 ID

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

주석 처리 호출 3건(4713, 4830, 6050)은 테스트 대상에서 제외함.

## 테스트 케이스

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0104-001 | 초기화 | SCP0104 메뉴 권한 있음 | SCP0104_CAPA_Line_Assign 화면을 엶. cboValid 목록 확인 | 없음 | cboValid 에 YesOrNo 목록(CODE, NAME) 바인딩됨 | `Form_Load`, RefreshValid:1737, E03 `biz:CommonData.YesOrNo` |
| TC-SCP0104-002 | 초기화 | TC-001 과 같음 | 화면을 열고 tabAssign 의 spdAssign 헤더 확인 | 없음 | ASSEMBLY, ELTR 시트 헤더 3행 생성. 메타 컬럼 뒤에 날짜 컬럼 붙음. 날짜 컬럼 수는 SP 결과 행 수와 같음 | `Form_Load`, GetSpdTitleAssign:2094, E04 `SCP.SCP0104_GET_SPREAD_TITLE`, SP SCP0104_GET_SPREAD_TITLE, 시트 ASSEMBLY, ELTR |
| TC-SCP0104-003 | 초기화 | TC-001 과 같음 | tabSOP 를 누르고 spdSOP 헤더 확인 | 없음 | SOP_ASSEMBLY, SOP_ELTR 시트 헤더 1행. 표시 컬럼 20개 | AddSheet 2067, 2068, 시트 SOP_ASSEMBLY, SOP_ELTR |
| TC-SCP0104-004 | 초기화 | SCP0104_CAPA_Line 여는 경로 확인됨 | SCP0104_CAPA_Line 을 엶 | 없음 | spdAssign 에 LINE 시트만 Visible. 조회 결과 표시됨. rgrpDivisionType Enabled false | `Form_Load`, SetQueryInfoGet:826, InitSpread:566, E12 `SCP.SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_ELTR\|SCP.SCP0104_GET_CAPA_LINE_SOP_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_SOP_ELTR\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR\|SCP.SCP0104_GET_CAPA_LINE_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_ELTR`, 시트 LINE |
| TC-SCP0104-005 | 초기화 | SCP0104_CAPA_Line_Assign_Model 여는 경로 확인됨 | SCP0104_CAPA_Line_Assign_Model 을 엶 | 없음 | spdAssign 에 조회 결과 표시됨 | `Form_Load`, SetQueryInfoGet:1084, E02 `SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR` |
| TC-SCP0104-006 | 이벤트 | 화면 열림 | cboDivision 값을 바꿈 | division 81 → 82 | E04 호출, spdAssign 헤더와 날짜 컬럼 다시 만듦 | `cboDivision_SelectedIndexChanged`, BeforeFindDataAssign, E04 `SCP.SCP0104_GET_SPREAD_TITLE` |
| TC-SCP0104-007 | 이벤트 | 화면 열림, cboVersion 목록 2건 이상 | cboVersion 값을 바꿈 | 버전 값 확인 필요 | E04 호출, 헤더 다시 만듦 | `cboVersion_SelectedIndexChanged`, E04 `SCP.SCP0104_GET_SPREAD_TITLE` |
| TC-SCP0104-008 | 이벤트 | 화면 열림, cboVersionSeq 목록 2건 이상 | cboVersionSeq 값을 바꿈 | 순번 값 확인 필요 | E04 호출, 헤더 다시 만듦 | `cboVersionSeq_SelectedIndexChanged`, E04 `SCP.SCP0104_GET_SPREAD_TITLE` |
| TC-SCP0104-009 | division | 화면 열림 | rgrpDivisionType 을 바꾼 뒤 조회 | ASSEMBLY → ELTR | E04 호출. 조회 때 spdAssign 이 ELTR 시트로 바뀌고 LANE_QTY 표시됨. 항목 값과 시트 연결 확인 필요 | `rgrpDivisionType_SelectedIndexChanged`, E04 `SCP.SCP0104_GET_SPREAD_TITLE`, 시트 ASSEMBLY, ELTR |
| TC-SCP0104-010 | 이벤트 | 화면 열림 | btnColumn 클릭 | 없음 | E04 호출, 헤더 다시 만듦 | `btnColumn_Click`, E04 `SCP.SCP0104_GET_SPREAD_TITLE` |
| TC-SCP0104-011 | 이벤트 | 화면 열림 | clbSite 항목 선택을 바꿈 | Site 1건 선택 | 오류 없이 처리됨. clbPlant 목록 갱신 여부 확인 필요 | `clbSite_SelectedIndexChanged` |
| TC-SCP0104-012 | 이벤트 | clbSite 선택됨 | clbPlant 항목 선택을 바꿈 | Plant 1건 선택 | 오류 없이 처리됨. clbFactory 목록 갱신 여부 확인 필요 | `clbPlant_SelectedIndexChanged` |
| TC-SCP0104-013 | 이벤트 | clbPlant 선택됨 | clbFactory 항목 선택을 바꿈 | Building 1건 선택 | 오류 없이 처리됨. clbLine 목록 갱신 여부 확인 필요 | `clbFactory_SelectedIndexChanged` |
| TC-SCP0104-014 | 이벤트 | clbFactory 선택됨 | clbLine 항목 선택을 바꿈 | Line 1건 선택 | 오류 없이 처리됨. 후속 처리 확인 필요 | `clbLine_SelectedIndexChanged` |
| TC-SCP0104-015 | 이벤트 | 화면 열림 | clbOperation 항목 선택을 바꿈 | Operation 1건 선택 | 오류 없이 처리됨. 후속 처리 확인 필요 | `clbOperation_SelectedIndexChanged` |
| TC-SCP0104-016 | 조회 | tabAssign, rgrpDivisionType ASSEMBLY | 조회조건 입력 후 조회 | cboDivision, cboVersion, cboVersionSeq, clbSite 값 확인 필요 | SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY 호출. ASSEMBLY 시트 메타 컬럼 20개와 날짜 컬럼에 값 표시됨 | FindButton, SetQueryInfoGetAssign:4633, E06 `SCP.SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_ELTR\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR`, 시트 ASSEMBLY |
| TC-SCP0104-017 | 조회 | tabAssign, rgrpDivisionType ELTR | 조회 | TC-016 과 같음 | SCP0104_GET_CAPA_LINE_ASSIGN_ELTR 호출. ELTR 시트 메타 컬럼 21개 표시, EQUIPMENT_ID, EQUIPMENT_NAME 숨김 | E06, SP SCP0104_GET_CAPA_LINE_ASSIGN_ELTR, 시트 ELTR |
| TC-SCP0104-018 | 조회 | tabSOP, ASSEMBLY | 조회 | TC-016 과 같음 | SCP0104_GET_CAPA_LINE_SOP_ASSEMBLY 호출. SOP_ASSEMBLY 시트에 SOP_DT 표시, SOP_DDN, SOP_YM 숨김 | FindButton, SetQueryInfoGetSOP:4666, E07 `SCP.SCP0104_GET_CAPA_LINE_SOP_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_SOP_ELTR`, 시트 SOP_ASSEMBLY |
| TC-SCP0104-019 | 조회 | tabSOP, ELTR | 조회 | TC-016 과 같음 | SCP0104_GET_CAPA_LINE_SOP_ELTR 호출. SOP_ELTR 시트 컬럼 20개 표시 | E07, SP SCP0104_GET_CAPA_LINE_SOP_ELTR, 시트 SOP_ELTR |
| TC-SCP0104-020 | 조회 | tabAssign | 결과가 없는 조건으로 조회 | 데이터 없는 Line 지정 | 결과 0행. 헤더 유지됨. 안내 메시지 문구 확인 필요 | E06, 시트 ASSEMBLY |
| TC-SCP0104-021 | 조회 | DB 오류 상황 준비(SP 권한 회수 등) | 조회 | TC-016 과 같음 | 오류 메시지 표시. 문구와 그리드 처리 확인 필요 | E06, SP SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY |
| TC-SCP0104-022 | 조회 | SCP0104_CAPA_Line 열림 | btnButtonList 조회 버튼 클릭 | cboDivision, clbSite, clbPlant, clbFactory, clbLine 선택 | LINE 시트에 14개 컬럼 표시. CHK 헤더 "V" | `btnButtonList_UsrButtonList_Click_Detected`, SetQueryInfoGet:826, E12 `SCP.SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_ELTR\|SCP.SCP0104_GET_CAPA_LINE_SOP_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_SOP_ELTR\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR\|SCP.SCP0104_GET_CAPA_LINE_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_ELTR`, 시트 LINE |
| TC-SCP0104-023 | 조회 | SCP0104_CAPA_Line_Assign_Model 열림, ASSEMBLY | btnButtonList 조회 버튼 클릭 | cboDivision, clbSite, clbOperation 선택 | SOP_MODEL_ASSEMBLY 시트 17개 컬럼 표시. ITEM_ID, NICK_NAME 숨김 | `btnButtonList_UsrButtonList_Click_Detected`, SetQueryInfoGet:1084, E02 `SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR`, 시트 SOP_MODEL_ASSEMBLY |
| TC-SCP0104-024 | 조회 | SCP0104_CAPA_Line_Assign_Model 열림, ELTR | btnButtonList 조회 버튼 클릭 | TC-023 과 같음 | SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR 호출. SOP_MODEL_ELTR 시트 17개 컬럼 표시 | E02, SP SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR, 시트 SOP_MODEL_ELTR |
| TC-SCP0104-025 | 저장 | TC-016 조회 완료 | spdAssign ASSEMBLY 시트 날짜 컬럼 값 1건 수정 후 저장 | 날짜 컬럼 값 확인 필요 | SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY 호출. AfterSaveData 가 result_code, result_cnt 읽음. 재조회 값에 수정값 반영됨 | SaveButton, SetQueryInfoSaveAssignASSEMBLY:4952, E08 `SCP.SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY`, E06, 시트 ASSEMBLY |
| TC-SCP0104-026 | 저장 | TC-017 조회 완료 | spdAssign ELTR 시트 값 1건 수정 후 저장 | 값 확인 필요 | SCP0104_SAVE_CAPA_LINE_ASSIGN_ELTR 호출. result_code, result_cnt 확인. SCP_MST_CAPA_ELTR_LINE_ASSIGN 반영 여부 확인 필요 | SaveButton, SetQueryInfoSaveAssignELTR:5051, E09 `SCP.SCP0104_SAVE_CAPA_LINE_ASSIGN_ELTR`, 시트 ELTR |
| TC-SCP0104-027 | 저장 | TC-018 조회 완료 | spdSOP SOP_DT 1건 수정 후 저장 | SOP 일자 확인 필요 | SCP0104_SAVE_CAPA_LINE_SOP_ASSEMBLY 호출. SCP_MST_CAPA_LINE_SOP, SCP_MST_CAPA_LOSS_PLAN_MDL MERGE. 재조회 값 반영됨 | SaveButton, SetQueryInfoSaveSOP:5157, E10 `SCP.SCP0104_SAVE_CAPA_LINE_SOP_ASSEMBLY\|SCP.SCP0104_SAVE_CAPA_LINE_SOP_ELTR`, E07, 시트 SOP_ASSEMBLY |
| TC-SCP0104-028 | 저장 | TC-019 조회 완료 | spdSOP SOP_DT 1건 수정 후 저장 | SOP 일자 확인 필요 | SCP0104_SAVE_CAPA_LINE_SOP_ELTR 호출. SCP_MST_CAPA_ELTR_LINE_SOP, SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL MERGE | E10, SP SCP0104_SAVE_CAPA_LINE_SOP_ELTR, 시트 SOP_ELTR |
| TC-SCP0104-029 | 저장 | 저장 SP 가 실패 result_code 반환하도록 준비 | 저장 | 실패 데이터 확인 필요 | 실패 메시지 표시, 재조회 여부 확인 필요 | AfterSaveData result_code, E08 `SCP.SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY` |
| TC-SCP0104-030 | 그리드 | TC-016 조회 완료 | spdAssign NICK_NAME 셀 값 변경 | Dummy 이름 값 확인 필요 | SCP0104_CHECK_NAME_ON_DUMMY_CODE 호출, 결과 첫 행 CODE 읽음. SCP_MST_CAPA_DUMMY_CODE MERGE 여부 확인 필요 | `spdAssign_Change`, CheckNameOnDummyCodeDB:2970, E01 `SCP.SCP0104_CHECK_NAME_ON_DUMMY_CODE`, 시트 ASSEMBLY |
| TC-SCP0104-031 | 그리드 | TC-016 조회 완료 | 데이터 모델 값 변경 발생시킴 | 셀 값 1건 | 처리 중 `_defaultDataModel_Changed`, `spdAssign_Change` 해제(2566, 2567), 끝에 재등록(2660, 2661). 중복 호출 0건 | `_defaultDataModel_Changed`, E01 `SCP.SCP0104_CHECK_NAME_ON_DUMMY_CODE` |
| TC-SCP0104-032 | 그리드 | TC-016 조회 완료 | spdAssign 셀 더블클릭 | 셀 1개 | 처리 전 핸들러 해제(5737, 5738), 처리 뒤 재등록(5746, 5747). 처리 내용 확인 필요 | `spdAssign_CellDoubleClick` |
| TC-SCP0104-033 | 그리드 | 콤보 셀 있는 시트 조회 완료 | spdAssign 콤보 셀에서 항목 선택 | 콤보 셀 컬럼 확인 필요 | 오류 없이 처리됨. 처리 내용 확인 필요 | `spdAssign_ComboSelChange` |
| TC-SCP0104-034 | 그리드 | TC-022 조회 완료 | spdAssign LINE 시트 CHK 셀 클릭 | 행 1개 | CHK 체크 상태 바뀜(초기 false) | `spdAssign_CellClick`, AddSelectCheckColumn Line:548, 시트 LINE |
| TC-SCP0104-035 | 그리드 | TC-016 조회 완료 | spdAssign 세로 스크롤 | 결과 행 수 > 화면 행 수 | 오류 없이 처리됨. 처리 내용 확인 필요 | `spdAssign_TopChange` |
| TC-SCP0104-036 | 이벤트 | tabSOP 선택 | panel1 의 btnSopNew 클릭 | 없음 | 오류 없이 처리됨. spdSOP 행 추가 여부 확인 필요 | `btnSopNew_Click`, 시트 SOP_ASSEMBLY |
| TC-SCP0104-037 | 이벤트 | 화면 열림 | btnItemId 클릭 | txtItem 값 확인 필요 | ShowItem:5860 팝업 열림. 선택값 txtItem 반영 여부 확인 필요 | `btnItem_Click` |
| TC-SCP0104-038 | 그리드 | tabAssign, 편집 모드 아님 | 조회 후 컬럼 폭 확인 | IsEditModes["DIC_GET_CAPA_LINE_ASSIGN"] false | DIVISION_ID, LINE_NAME, PLANT_NAME, FACTORY_NAME, OPERATION_NAME 폭 0 | SetVisibleSheetColumns:4424~4443, 시트 ASSEMBLY, ELTR |
| TC-SCP0104-039 | 그리드 | tabAssign, 편집 모드 | 조회 후 컬럼 폭 확인 | IsEditModes["DIC_GET_CAPA_LINE_ASSIGN"] true | 같은 5개 컬럼 폭 40, 120, 140, 120, 120 | SetVisibleSheetColumns:4468~4487, 시트 ASSEMBLY, ELTR |
| TC-SCP0104-040 | 그리드 | 7개 시트 조회 완료 | 시트별 라벨 확인 | 없음 | ELTR_LN_TP_CD 라벨 ASSEMBLY 계열 "Line Type*", ELTR 계열 "Equipment Type". NICK_NAME 라벨 ASSEMBLY "Basic Nickname*", SOP_MODEL_ELTR "Nickname*" | 시트 ASSEMBLY, ELTR, SOP_ASSEMBLY, SOP_ELTR, SOP_MODEL_ASSEMBLY, SOP_MODEL_ELTR |
| TC-SCP0104-041 | division | 7개 시트 | division 14개 각각 선택 후 조회 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 표시 컬럼 수 ASSEMBLY 20, ELTR 21, LINE 14, SOP_ASSEMBLY 20, SOP_ELTR 20, SOP_MODEL_ASSEMBLY 17, SOP_MODEL_ELTR 17. division 간 차이 0건 | grid_effective, `cboDivision_SelectedIndexChanged` |
| TC-SCP0104-042 | 권한 | TB_FX_GroupMenuAuth 5행 값 확인됨 | 조회만 허용된 그룹 계정으로 화면 열고 저장 시도 | 그룹 계정 확인 필요 | 기대 동작 확인 필요 | TB_FX_GroupMenuAuth, SaveButton |
| TC-SCP0104-043 | 초기화 | 화면 열림 | btnAddVersion 클릭 경로 확인 | 없음 | 이벤트 등록 0건이라 E05 호출 없음. 구현 여부 결정 대상 | SetQueryInfoAddNewVersion:4608, E05 `SCP.SCP0104_ADD_CAPA_NEW_VERSION` |
| TC-SCP0104-044 | 초기화 | 없음 | DB 에서 DW0105_GET_RESULT 객체 존재 확인 | 없음 | 객체 없음. 화면 진입점 0건 | SetQueryInfoTestIF:6085, E11 `XIF_DW.DW0105_GET_RESULT` |

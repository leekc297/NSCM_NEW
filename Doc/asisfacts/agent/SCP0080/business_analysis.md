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

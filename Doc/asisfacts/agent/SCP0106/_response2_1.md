=== FILE: business_analysis.md ===
# SCP0106 CAPA Loss Plan 업무분석서

## 0. 엔드포인트, SP 원문

```
EP-Y   biz:CommonData.YesOrNo
EP-C   biz:CommonData.CommonDataList
EP-T   SCP.SCP0104_GET_SPREAD_TITLE
EP-G   SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ELTR|SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ELTR|SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ELTR
EP-SM  SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY|SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ELTR
EP-SL  SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY|SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ELTR
```

```
SP  SCP0104_GET_SPREAD_TITLE
SP  SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY
SP  SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR
SP  SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY
SP  SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ELTR
SP  SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ASSEMBLY
SP  SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ELTR
SP  SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ASSEMBLY
SP  SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ELTR
SP  SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY
SP  SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ELTR
SP  SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY
SP  SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ELTR
SP  UP_FX_GetCommonDataList
```

## 1. 업무 목적, 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0106 |
| 클래스 | SCP0106_CAPA_Loss_Plan (폼 Text 원문 "SCP0106_CAPA_Loss_Plan", Designer.cs:1113) |
| 목적 | 라인별, 모델별 CAPA Loss 계획을 측정 항목 단위로 조회하고 모델 계획, 라인 계획을 저장함. 업무 정의 원문은 확인 필요 |
| 조회 범위 | 시트 8종. CURRENT_ASSEMBLY, CURRENT_ELTR, CUTOFF_MODEL_ASSEMBLY, CUTOFF_MODEL_ELTR, 1ST_CUTOFF_LINE_ASSEMBLY, 1ST_CUTOFF_LINE_ELTR, 2ND_CUTOFF_LINE_ASSEMBLY, 2ND_CUTOFF_LINE_ELTR |
| 저장 범위 | 모델 저장 SP 2종, 라인 저장 SP 2종. ASSEMBLY, ELTR 구분 |
| 측정 항목 메타 | SCM_MST_SHEET_MEASURE 109행 (시트별 20, 20, 25, 20, 6, 6, 6, 6) |
| 컬럼 메타 | SCM_MST_SHEET_COLUMNS 226행, PROGRAM_ID SCP0106 |
| 대상 division | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 14개 |
| 소스 | SCP0106_CAPA_Loss_Plan.cs 4373줄, Designer.cs 1203줄, AssemblyUtils.cs 1733줄, EltrUtils.cs 2490줄, AssemblyInfo.cs 37줄. .sln 미등록 |
| 현행 제외 | 주석 처리된 호출 1건 (3172줄). 현행 기능에서 뺌 |

## 2. 사용자 시나리오

| No | 행위 | 시스템 처리 | 결과 |
|---|---|---|---|
| S01 | 화면 열기 | Form_Load → InitControls → RefreshAll → RefreshOperation 가 biz:CommonData.CommonDataList 호출. Form_Load → CreateSpread → RefreshSheetHeader → GetSpdTitle 가 SCP.SCP0104_GET_SPREAD_TITLE 호출 | clbOperation 목록 채움. spdMain 시트 8종 생성, 선택 시트 1개만 표시 |
| S02 | Division, Plan Month, Version 변경 | cboDivision_SelectedIndexChanged, cboVersion_SelectedIndexChanged, cboVersionSeq_SelectedIndexChanged 가 RefreshAll → RefreshOperation, BeforeFindData → RefreshSheetHeader → GetSpdTitle 실행 | Operation 목록, 시트 헤더 다시 그림 |
| S03 | cboProgressStatus 변경 | cboProgressStatus_SelectedIndexChanged 가 cboSheetType_SelectedIndexChanged 호출 | S04 와 같음 |
| S04 | cboSheetType 변경 | cboSheetType_SelectedIndexChanged 가 RefreshOperation, BeforeFindData → RefreshSheetHeader → GetSpdTitle 실행 | Operation 목록, 시트 헤더 다시 그림 |
| S05 | rgrpDivisionType 변경 | rgrpDivisionType_SelectedIndexChanged 가 RefreshAll → RefreshOperation, BeforeFindData → RefreshSheetHeader → GetSpdTitle 실행 | Operation 목록, 시트 헤더 다시 그림 |
| S06 | Site, Plant, Building, Line 선택 변경 | clbSite_SelectedIndexChanged, clbPlant_SelectedIndexChanged, clbFactory_SelectedIndexChanged, clbLine_SelectedIndexChanged 가 RefreshOperation 실행 | Operation 목록 다시 읽음 |
| S07 | Operation 선택 변경 | clbOperation_SelectedIndexChanged 실행. 엔드포인트 호출 없음 | 처리 내용 확인 필요 |
| S08 | Basic Nickname 팝업 버튼 클릭 | btnItem_Click → ShowItem:4312 LookupService.Init | 선택값이 txtItem.Text 에 들어감 (4343줄 nicknames) |
| S09 | Show Rate Columns 체크 변경 | chkShowRate_CheckedChanged 실행. 엔드포인트 호출 없음 | 비율 컬럼 표시 전환. RefreshColumnsVisible show 값 연결 확인 필요 |
| S10 | btnColumn 클릭 | btnColumn_Click → BeforeFindData → RefreshSheetHeader → GetSpdTitle | 시트 헤더 다시 그림 |
| S11 | 조회 | FindButton → FindData → FindDataMain → SetQueryInfoGet:3037. SP 이름은 _sheet_name 으로 정함 | 선택 시트에 결과 바인딩. AfterFindData 2758줄 _defaultDataModel_Changed 해제, 2761줄 재연결 |
| S12 | 편집 모드 전환 | EditButton 이 날짜 컬럼, PFRSLT_QTY, BASE_QTY 폭 변경 | 편집 모드 폭 140, 조회 모드 폭 80 |
| S13 | 셀 입력 | spdMain_KeyDown, _defaultDataModel_Changed 실행 | 처리 내용 확인 필요 |
| S14 | 저장 | SaveButton → SaveData → SaveDataMain → SetQueryInfoSaveModel:3078 또는 SetQueryInfoSaveLine:3277. 같은 경로에 SetQueryInfoGet:3037 있음 | AfterSaveData 가 result_code, result_cnt 읽음. 모델, 라인 호출 조건과 재조회 순서 확인 필요 |

## 3. 업무 흐름도

```
[1] 화면 열기 Form_Load
    ├ RefreshOperation   → biz:CommonData.CommonDataList (UP_FX_GetCommonDataList)
    └ RefreshSheetHeader → SCP.SCP0104_GET_SPREAD_TITLE
[2] 조회조건 선택
    ├ cboDivision, cboVersion, cboVersionSeq, rgrpDivisionType → RefreshAll + BeforeFindData
    ├ cboProgressStatus → cboSheetType_SelectedIndexChanged
    ├ cboSheetType → RefreshOperation + BeforeFindData
    ├ clbSite, clbPlant, clbFactory, clbLine → RefreshOperation
    └ clbOperation, clbElectrodeType, txtItem(btnItemId), chkShowRate → 엔드포인트 호출 없음
[3] 조회 FindButton → SetQueryInfoGet:3037
    └ SCP.SCP0106_GET_CAPA_LOSS_PLAN_ + _sheet_name (8종 중 1개)
[4] 편집 EditButton → spdMain 셀 입력
[5] 저장 SaveButton → SaveDataMain
    ├ SetQueryInfoSaveModel:3078 → SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ + _division_type_name
    ├ SetQueryInfoSaveLine:3277  → SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ + _division_type_name
    ├ SetQueryInfoGet:3037       → 조회 SP (호출 순서 확인 필요)
    └ AfterSaveData → result_code, result_cnt
```

## 4. 업무 규칙

| No | 규칙 | 근거 |
|---|---|---|
| R01 | 조회 SP 이름 = 'SCP.SCP0106_GET_CAPA_LOSS_PLAN_' + _sheet_name. 후보 8종, 시트 이름 8개와 접미사 일치함 | SetQueryInfoGet:3037 |
| R02 | 모델 저장 SP 이름 = 'SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_' + _division_type_name. 후보 ASSEMBLY, ELTR | SetQueryInfoSaveModel:3078 |
| R03 | 라인 저장 SP 이름 = 'SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_' + _division_type_name. 후보 ASSEMBLY, ELTR | SetQueryInfoSaveLine:3277 |
| R04 | _sheet_name, _division_type_name 값을 정하는 조건 확인 필요. 관련 컨트롤 후보 cboSheetType, cboProgressStatus, rgrpDivisionType | Fact Pack 7장 |
| R05 | 저장 SP 4종은 실테이블에 MERGE 만 함. 등록, 수정이 같은 호출임. DELETE 대상은 #T_SCP0106_ 임시 테이블뿐임 | endpoints.csv objects |
| R06 | 저장 SP 가 PR_SCM_SYS_LOG_BATCH 실행, SCM_SYS_LOG_BATCH INSERT 함. ASSEMBLY SP 구간에서 추출됨. ELTR SP 는 목록 중복 제거로 미표시, 확인 필요 | endpoints.csv objects |
| R07 | 날짜 컬럼은 조회 SP 가 #TBLSCP0106_DATE_COLS 로 만듦. FN_SCP0104_GET_SPREAD_TITLE, SCM_SYS_CALENDAR_M 참조함. SCM_MST_SHEET_COLUMNS 에 날짜 컬럼 없음 | endpoints.csv, grid_diff.csv 6720건 |
| R08 | 저장 SP 는 날짜 컬럼 값을 STRING_SPLIT, SCM_ARR_SPL_CNT 로 나눠 #T_SCP0106_DATE_COLUMNS, #T_SCP0106_DATE_VALUES 에 담음. 구분자 확인 필요 | endpoints.csv objects |
| R09 | 조회 SP 는 SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_SHEET_MEASURE 를 읽어 #TBLSCP0106_MEASURE_ALL, #TBLSCP0106_MEASURE_EDITABLE, #TBLSCP0106_MEASURE_VISIBLE 를 만듦. 편집 가능 측정 판정 조건 확인 필요 | SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY objects |
| R10 | 모델 저장은 #T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_BASE 를 만들어 SCP_MST_CAPA_LOSS_PLAN_MDL 에 MERGE 함. ELTR 은 SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL 에 MERGE 함 | SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY, _ELTR |
| R11 | 라인 저장은 SCP_MST_CAPA_LOSS_PLAN_LN, SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF 를 읽고 SCP_PROD_PLAN, SCP_PROD_PLAN_DDN 임시 테이블을 만든 뒤 두 테이블에 MERGE 함. ELTR 은 SCP_MST_CAPA_ELTR_LOSS_PLAN_LN, SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_CUTF 대상임 | SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY, _ELTR |
| R12 | SetLockColumnsAll, SetLockColumnsOneRow 가 _tblOriginal 첫 행의 SCP_PRDN_PLAN_REF_ST_YM, SCP_PRDN_PLAN_REF_END_YM 을 읽어 셀을 잠금. 잠금 범위 확인 필요 | Fact Pack 4장 |
| R13 | GetCurrVersionProgessStatus 가 PROG_STAT 를 읽음. 값별 편집 허용 여부 확인 필요 | Fact Pack 4장 |
| R14 | 측정값 계산은 클라이언트 AssemblyUtils.cs, EltrUtils.cs 에 있음. 대상 PROD_CAPA_M, PROD_CAPA_D, THRY_CAPA_D, TEEP, PROD_OP_RT, SPEED_PPM, SPEED_BASE_PPM, SCP_PROD_PLAN, SCP_PROD_PLAN_DDN, ITEM_CNT, LINE_IDX, DAY_CNT, 비율 19종 (ADJ_ULD_RT, AV_RT, BM_RT, CM_RT, ID_RT, LD_RT, MC_RT, MR_RT, NM_RT, OP_RT, PD_RT, PF_RT, PM_RT, PP_RT, QL_RT, SD_RT, TD_RT, UD_RT, WT_RT). 계산식 확인 필요 | Fact Pack 4장 |
| R15 | 측정 행 위치는 LOSS_CD, MEASURE, IDX 로 찾음 | GetMeasureIndexOfTable, GetValueFromMeasureTable |
| R16 | 다중 선택 조건 7종은 GetCheckedListValueNone 으로 CODE 값을 문자열로 만듦. 대상 getDivision:229, getSite:623, getPlant:661, getFactory:685, getLine:709, getOperation:733, getElectrodeType:781. 구분자 확인 필요 | Fact Pack 4-2 |
| R17 | Line 목록은 CODE, SEQ1, SEQ2 를, Operation 목록은 NAME 을 읽음 | RefreshLine, RefreshOperation |
| R18 | txtPlanType 은 Enabled false 이고 Text 에 _plan_type 을 넣음 | Designer:724, RefreshPlanType:1237 |
| R19 | 저장 결과는 result.Tables[0].Rows[0] 의 result_code, result_cnt 로 판정함. 코드값별 메시지 확인 필요 | AfterSaveData |
| R20 | 조회, 저장 필수값 검증 코드 미추출. 확인 필요 | Fact Pack 전체 |

## 5. 데이터 흐름

| 엔드포인트 | 호출 위치 | SP | 읽기 테이블 | 쓰기 테이블 |
|---|---|---|---|---|
| biz:CommonData.YesOrNo | 필드 dtYesOrNo:75, 진입점 미연결 | 확인 필요 | 확인 필요 | 없음 |
| biz:CommonData.CommonDataList | RefreshOperation:1420 [code=LookupCommon] | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 |
| SCP.SCP0104_GET_SPREAD_TITLE | GetSpdTitle:1601 | SCP0104_GET_SPREAD_TITLE | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_SYS_CALENDAR_M, 함수 FN_SCP0104_GET_SPREAD_TITLE | 없음 |
| SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ELTR\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ASSEMBLY\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ELTR\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ASSEMBLY\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ELTR | SetQueryInfoGet:3037 | 아래 8행 | 아래 8행 | 실테이블 없음 |
| SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY | 위와 같음 | SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_SHEET_MEASURE, SCP_MST_CAPA_LINE, SCM_MST_OPERATION_SN, SCM_ADM_LOOKUP_MASTER, SCP_MST_CAPA_LOSS_PLAN_MDL_V, SCM_SYS_CALENDAR_M, 함수 FN_SCP0104_GET_SPREAD_TITLE | 없음 |
| SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR | 위와 같음 | SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR | SCP_MST_CAPA_ELTR_LINE, SCM_MST_EQUIPMENT_SN, SCM_MMD_EQPT_PRDT_SPEED_SN, SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_V, SCP_MST_FINAL_ITEM, SCM_MST_ITEM_SN, 함수 FN_SCM0002_GET_CAPA_ITEM_POPUP. 앞 SP 와 겹치는 테이블은 중복 제거로 미표시, 확인 필요 | 없음 |
| SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY | 위와 같음 | SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY | SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF. 겹치는 테이블 확인 필요 | 없음 |
| SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ELTR | 위와 같음 | SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ELTR | 원문 미추출, 확인 필요 | 확인 필요 |
| SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ASSEMBLY | 위와 같음 | SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ASSEMBLY | 원문 미추출, 확인 필요 | 확인 필요 |
| SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ELTR | 위와 같음 | SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ELTR | 원문 미추출, 확인 필요 | 확인 필요 |
| SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ASSEMBLY | 위와 같음 | SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ASSEMBLY | 원문 미추출, 확인 필요 | 확인 필요 |
| SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ELTR | 위와 같음 | SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ELTR | 원문 미추출, 확인 필요 | 확인 필요 |
| SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY\|SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ELTR | SetQueryInfoSaveModel:3078 | SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY | 임시 테이블만 | MERGE SCP_MST_CAPA_LOSS_PLAN_MDL, INSERT SCM_SYS_LOG_BATCH, EXEC PR_SCM_SYS_LOG_BATCH |
| 위와 같음 | SetQueryInfoSaveModel:3078 | SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ELTR | 임시 테이블만 | MERGE SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL. 로그 기록 확인 필요 |
| SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY\|SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ELTR | SetQueryInfoSaveLine:3277 | SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY | SCP_MST_CAPA_LOSS_PLAN_LN, SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF | MERGE SCP_MST_CAPA_LOSS_PLAN_LN, MERGE SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF, INSERT SCM_SYS_LOG_BATCH, EXEC PR_SCM_SYS_LOG_BATCH |
| 위와 같음 | SetQueryInfoSaveLine:3277 | SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ELTR | SCP_MST_CAPA_ELTR_LOSS_PLAN_LN, SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_CUTF | MERGE SCP_MST_CAPA_ELTR_LOSS_PLAN_LN, MERGE SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_CUTF. 로그 기록 확인 필요 |

SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF 는 라인 저장 SP 가 MERGE 하고 SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY 가 읽음.

## 6. division, 권한별 변형

| 구분 | 사실 |
|---|---|
| division 14종 | 시트별 표시 컬럼 수 같음 (CURRENT_ASSEMBLY 26, CURRENT_ELTR 30, CUTOFF_MODEL_ASSEMBLY 25, CUTOFF_MODEL_ELTR 27, 1ST_CUTOFF_LINE_ASSEMBLY 21, 1ST_CUTOFF_LINE_ELTR 22, 2ND_CUTOFF_LINE_ASSEMBLY 21, 2ND_CUTOFF_LINE_ELTR 22). 메타 행 DIVISION_ID 빈값만 있음 |
| division 코드 분기 | 0건 |
| ASSEMBLY, ELTR | 조회 SP 4종씩, 저장 SP 2종씩 나뉨. ELTR 시트에 BASIC_NICK_NAME 추가, NICK_NAME 헤더 "Model", OPERATION_NAME 필수 → 기본 |
| 조회조건 라벨 | lciItem Text 가 SetVisibleElectrodeType:3460 에서 ScpCapa.ItemNames.NICK_NAME, 3464 에서 ItemNames.MODEL 로 바뀜. 분기 조건 확인 필요 |
| 메뉴 권한 메타 | TB_FX_GroupMenuAuth 5행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행. 그룹별 C/R/U/D 값 미확인 |
| 조회조건 저장 메타 | TB_FX_SearchCondition 12행, TB_FX_Favorite 4행, SCM_MST_TITLESET_USER 244행 |
| 개인 설정 | SaveButton:2661 의 SaveData 가 PersonalSettingPopup.SaveData 로 해석됨. 화면 SaveData 와 같은 호출인지 확인 필요 |

## 7. 외부 인터페이스

Fact Pack 에 외부 시스템 연계 없음. PR_SCM_SYS_LOG_BATCH, SCM_SYS_LOG_BATCH 는 내부 배치 로그임. 품목 팝업은 프레임워크 LookupService 를 씀.

## 8. 미확정, 확인 필요

| No | 항목 | 근거 |
|---|---|---|
| Q01 | this._SHEETS 키 목록, _sheet_name 결정 조건 | CreateSpread:1587, SetQueryInfoGet:3037 |
| Q02 | _division_type_name 결정 위치, rgrpDivisionType 항목 값 | SetQueryInfoSaveModel:3078, SetQueryInfoSaveLine:3277 |
| Q03 | 저장 시 모델 SP, 라인 SP 호출 조건. 시트별로 1개만 부르는지 | SaveDataMain |
| Q04 | 저장 경로의 SetQueryInfoGet 이 저장 전 조회인지 저장 뒤 재조회인지 | flow.csv SaveButton 경로 |
| Q05 | 조회 SP 5종 원문. SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ELTR, _1ST_CUTOFF_LINE_ASSEMBLY, _1ST_CUTOFF_LINE_ELTR, _2ND_CUTOFF_LINE_ASSEMBLY, _2ND_CUTOFF_LINE_ELTR | endpoints.csv sp_or_sql |
| Q06 | biz:CommonData.YesOrNo 사용처 | 필드 dtYesOrNo:75 |
| Q07 | AssemblyUtils.cs, EltrUtils.cs 측정값 계산식 | Fact Pack 4장 |
| Q08 | SCP_PRDN_PLAN_REF_ST_YM, SCP_PRDN_PLAN_REF_END_YM 잠금 범위, PROG_STAT 값별 편집 허용 | SetLockColumnsAll, GetCurrVersionProgessStatus |
| Q09 | result_code 값별 메시지 원문 | AfterSaveData |
| Q10 | 조회, 저장 필수값 검증 | 미추출 |
| Q11 | 3172줄 주석 처리된 저장 호출은 FoxQuery 미등록 상태임. 현행 기능 아님 | Fact Pack 9장 |
| Q12 | 업무 용어 CAPA Loss, CUTOFF, 1ST, 2ND 정의 | 현업 확인 |

=== FILE: screen_design.md ===
# SCP0106 CAPA Loss Plan 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0106 |
| 명칭 | SCP0106_CAPA_Loss_Plan (폼 Text 원문) |
| 메뉴 위치 | 확인 필요. TB_FX_MenuItemInfo 1행 있음, 값 미확인 |
| 도메인 | SCP |
| Grid 구성 방식 | META 프레임워크 + 코드 표시, 라벨 변경 |
| 시트 | 8종. 한 번에 1개만 Visible (InitSpread:1629) |

## 2. 화면 레이아웃

SplitContainer 없음. props.csv 에 Orientation, SplitterDistance 값 없음. 분할은 Dock 으로만 정해짐.

```
SCP0106_CAPA_Loss_Plan (Form)
│
├─[상 19.2%] usrConditionPanel1   Dock Top, 1346×110, UsrPanelType HidePanel
│   └─ usrLayoutControl2           Dock Fill, 1346×110
│       └─ layoutControlGroup2     1346×116 (parent 미추출, Root 여부 확인 필요)
│          ┌───────────────────────────────────────────────────────────────┐
│          │ 조회조건 영역 (항목 높이 32, 행 배치 순서 확인 필요)             │
│          │ Division          300  → cboDivision        148×20            │
│          │ Division1         300  → cboVersion         126×20 "Plan Month"│
│          │ VersionSeq        155  → cboVersionSeq       87×20 "Version"   │
│          │ PlanType           45  → txtPlanType         37×21            │
│          │ Division3         145  → cboProgressStatus  100×20 "Status"    │
│          │ ucpSheetType      105  → cboSheetType        80×20 "Status"    │
│          │ lciDivisionType   300  → rgrpDivisionType   292×24            │
│          │ layoutControlItem8 300 → clbSite            166×21 "Site"      │
│          │ layoutControlItem2 300 → clbPlant           160×21 "Plant"     │
│          │ layoutControlItem4 200 → clbFactory         246×21 "Building"  │
│          │ layoutControlItem6 250 → clbLine            265×21 "Line"      │
│          │ lciOperation      200  → clbOperation       133×21 "Operation" │
│          │ lciElectrodeType  200  → clbElectrodeType   133×21 "Line Type" │
│          │ lciItem           270  → txtItem            175×24 "Basic Nickname" │
│          │ layoutControlItem10 30 → btnItemId           24×24 (품목 팝업)  │
│          │ lciShowRate       200  → chkShowRate        296×20            │
│          │ layoutControlItem1 141 → btnColumn           24×24 (헤더 갱신)  │
│          │ emptySpaceItem1 641, emptySpaceItem2 491, emptySpaceItem4 141  │
│          └───────────────────────────────────────────────────────────────┘
│
├─[하 80.8%] spdMain               Dock Fill, 1346×464 (FpSpread)
│   ├─ spdMain_Sheet1              디자이너 기본 시트
│   └─ 런타임 시트 8종              CreateSpread:1587 AddSheet(헤더 3행, 1, 35)
│
├─ 버튼 영역: 프레임워크 툴바 FindButton, SaveButton, EditButton
├─ 팝업: 품목 팝업 LookupService (ShowItem:4312)
│
└─[부모 없음] usrLayoutControl1    Dock Fill, 657×184 / layoutControlGroup1 657×184. 사용 여부 확인 필요
```

상하 비율은 디자이너 높이 110 : 464 기준임. 조회조건 항목 폭 합계가 1346 의 정수배와 맞지 않아 행 구성은 Designer.cs Location 값으로 확인 필요.

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨 (props.csv Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrLayoutControl1 | UsrLayoutControl | 없음 | Dock Fill, 657×184 | 해당 없음 | 없음 | 사용 여부 확인 필요 |
| usrConditionPanel1 | UsrConditionPanel | 없음 | Dock Top, HidePanel | 해당 없음 | 없음 | 접기 가능한 조회 패널 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | Dock Fill | 해당 없음 | 없음 | 조회조건 레이아웃 |
| cboDivision | UsrCombo | 확인 필요 (Division 항목 Text 없음) | 확인 필요 | 확인 필요 | cboDivision_SelectedIndexChanged | Wijmo ComboBox |
| cboVersion | UsrCombo | "Plan Month" | 확인 필요 | 확인 필요 | cboVersion_SelectedIndexChanged | Wijmo ComboBox |
| cboVersionSeq | UsrCombo | "Version" | 확인 필요 | 확인 필요 | cboVersionSeq_SelectedIndexChanged | Wijmo ComboBox |
| txtPlanType | TextBox | 확인 필요 (PlanType 항목 Text 없음) | Enabled false, Text = _plan_type | 해당 없음 | 없음 | 읽기 전용 Input |
| cboProgressStatus | UsrCombo | "Status" | 확인 필요 | 확인 필요 | cboProgressStatus_SelectedIndexChanged | Wijmo ComboBox |
| cboSheetType | UsrCombo | "Status" | 확인 필요 | 확인 필요 | cboSheetType_SelectedIndexChanged | Wijmo ComboBox. cboProgressStatus 와 라벨 같음 |
| rgrpDivisionType | RadioGroup | 확인 필요 (lciDivisionType 항목 Text 없음) | 확인 필요 | 확인 필요 | rgrpDivisionType_SelectedIndexChanged | Radio 그룹 |
| clbSite | UsrCheckedList | "Site" | 확인 필요 | 확인 필요 | clbSite_SelectedIndexChanged | Wijmo MultiSelect |
| clbPlant | UsrCheckedList | "Plant" | 확인 필요 | 확인 필요 | clbPlant_SelectedIndexChanged | Wijmo MultiSelect |
| clbFactory | UsrCheckedList | "Building" | 확인 필요 | 확인 필요 | clbFactory_SelectedIndexChanged | Wijmo MultiSelect |
| clbLine | UsrCheckedList | "Line" | 확인 필요 | 확인 필요 | clbLine_SelectedIndexChanged | Wijmo MultiSelect |
| clbOperation | UsrCheckedList | "Operation" | 확인 필요 | 확인 필요 | clbOperation_SelectedIndexChanged | Wijmo MultiSelect |
| clbElectrodeType | UsrCheckedList | "Line Type" | 확인 필요 | 확인 필요 | 없음 | Wijmo MultiSelect |
| txtItem | TextBox | "Basic Nickname". 런타임에 ScpCapa.ItemNames.NICK_NAME 또는 ItemNames.MODEL 로 바뀜 | 확인 필요 | 확인 필요 | 없음 | Input + 팝업 버튼 |
| btnItemId | UsrButton | "layoutControlItem2" (layoutControlItem10 Text) | 없음 | 해당 없음 | btnItem_Click | 아이콘 버튼, 품목 팝업 |
| chkShowRate | UsrCheckBox | "Show Rate Columns" | Checked true | 해당 없음 | chkShowRate_CheckedChanged | CheckBox |
| btnColumn | UsrButton | 확인 필요 (layoutControlItem1 Text 없음) | 없음 | 해당 없음 | btnColumn_Click | 아이콘 버튼, 헤더 갱신 |
| spdMain | FpSpread | 없음 | Dock Fill, 1346×464 | 해당 없음 | spdMain_KeyDown | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | 디자이너 기본 시트 | 해당 없음 | 없음 | 런타임 시트 8종으로 대체 |

## 4. 그리드 명세

### 4-1. 시트별 요약

| 시트 | 표시 컬럼 수 | 측정 행 메타 | 조회 SP | 저장 SP |
|---|---:|---:|---|---|
| CURRENT_ASSEMBLY | 26 | 20 | SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY | 확인 필요 |
| CURRENT_ELTR | 30 | 20 | SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR | 확인 필요 |
| CUTOFF_MODEL_ASSEMBLY | 25 | 25 | SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY | 확인 필요 |
| CUTOFF_MODEL_ELTR | 27 | 20 | SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ELTR | 확인 필요 |
| 1ST_CUTOFF_LINE_ASSEMBLY | 21 | 6 | SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ASSEMBLY | 확인 필요 |
| 1ST_CUTOFF_LINE_ELTR | 22 | 6 | SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ELTR | 확인 필요 |
| 2ND_CUTOFF_LINE_ASSEMBLY | 21 | 6 | SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ASSEMBLY | 확인 필요 |
| 2ND_CUTOFF_LINE_ELTR | 22 | 6 | SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ELTR | 확인 필요 |

저장 SP 는 시트가 아닌 _division_type_name 으로 정해짐. 시트와 모델, 라인 저장 SP 연결은 확인 필요.

### 4-2. 컬럼 × 시트

표기: 필수 = USER_SELECTABLE_FLAG 'N', 기본 = DEFAULT_FLAG 'Y', 숨김 = 메타 행 있고 비표시, '-' = 메타 행 없음. division 14종 표시 같음. 셀 타입은 CELL_CONTROL_OBJECT_TYPE_CODE 값 미추출로 확인 필요.

| 컬럼 | 헤더 원문 | 출처 | CURRENT_ASSEMBLY | CURRENT_ELTR | CUTOFF_MODEL_ASSEMBLY | CUTOFF_MODEL_ELTR | 1ST_CUTOFF_LINE_ASSEMBLY | 1ST_CUTOFF_LINE_ELTR | 2ND_CUTOFF_LINE_ASSEMBLY | 2ND_CUTOFF_LINE_ELTR | division 차이 | 편집 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| VER_ID | Ver | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| VER_SEQ | Seq | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| DIVISION_ID | Div | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| COMPANY_ID | Company | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| SITE_ID | Site | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| SITE_NAME | Site Name | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| PLANT_ID | Plant | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| PLANT_NAME | Plant Name | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| FACTORY_ID | Building | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| FACTORY_NAME | Building Name | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| LINE_ID | Line | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| LINE_NAME | Line Name | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| LINE_IDX | LINE_IDX | META | - | 기본 | - | - | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| IDX | IDX | META | - | - | - | - | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| OPERATION_ID | Operation | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| OPERATION_NAME | Operation Name | META | 필수 | 기본 | 필수 | 기본 | 필수 | 기본 | 필수 | 기본 | 없음 | 확인 필요 |
| ELTR_LN_TP_CD | ASSEMBLY "Line Type", ELTR "Equipment Type" | META | 필수 | 기본 | 필수 | 기본 | - | - | - | - | 없음 | 확인 필요 |
| ELTR_TP_NM_EN | CURRENT_ELTR "Equipment Type", CUTOFF_MODEL_ELTR "LineType" | META | - | 기본 | - | 기본 | - | - | - | - | 없음 | 확인 필요 |
| EQUIPMENT_NAME | Equipment Name | META | - | 기본 | - | - | - | - | - | - | 없음 | 확인 필요 |
| NICK_NAME | ASSEMBLY "Basic Nickname", ELTR "Model" | META | 필수 | 필수 | 필수 | 필수 | 필수 | 필수 | 필수 | 필수 | 없음 | 확인 필요 |
| BASIC_NICK_NAME | Nickname | META | - | 필수 | - | 필수 | - | 필수 | - | 필수 | 없음 | 확인 필요 |
| ITEM_CNT | ITEM_CNT | META | - | 기본 | - | - | - | - | - | - | 없음 | 확인 필요 |
| MEASURE_GROUP | Level 1 | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| MEASURE_GROUP_NAME | Level 1 | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| MEASURE | Level 2 | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 없음 | 확인 필요 |
| MEASURE_NAME | Level 2 | META | 필수 | 필수 | 기본 | 필수 | 필수 | 필수 | 필수 | 필수 | 없음 | 확인 필요 |
| PFRSLT_QTY | Result | META | 기본 | 기본 | 기본 | 기본 | - | - | - | - | 없음 | 편집 모드 폭 140, 조회 모드 80. 셀 편집 여부 확인 필요 |
| BASE_QTY | Base | META | 기본 | 기본 | 기본 | 기본 | - | - | - | - | 없음 | 편집 모드 폭 140, 조회 모드 80. 셀 편집 여부 확인 필요 |
| DAY_CNT_BASE | DAY_CNT_BASE | META | 기본 | - | - | - | - | - | - | - | 없음 | 확인 필요 |
| SORT_ORDER_NO | SORT_ORDER_NO | META | 기본 | 기본 | 기본 | 기본 | 숨김 | 숨김 | 숨김 | 숨김 | 없음 | 확인 필요 |
| SORT_ORDER_NO_GR | SORT_ORDER_NO_GR | META | - | - | - | - | 숨김 | 숨김 | 숨김 | 숨김 | 없음 | 확인 필요 |
| SPEED_PPM | SPEED_PPM | META | 기본 | 기본 | 기본 | 기본 | 숨김 | 숨김 | 숨김 | 숨김 | 없음 | 확인 필요 |
| SPEED_BASE_PPM | SPEED_BASE_PPM | META | 기본 | 기본 | 기본 | 기본 | 숨김 | 숨김 | 숨김 | 숨김 | 없음 | 확인 필요 |
| IPRV_GOL_DIVS_CD | Improvement/Goal | META | 숨김 | 숨김 | 숨김 | 숨김 | - | - | - | - | 없음 | 확인 필요 |
| IPRV_GOL_DIVS_NM | Improvement/Goal | META | 숨김 | 숨김 | 숨김 | 숨김 | - | - | - | - | 없음 | 확인 필요 |
| SCP_PRDN_PLAN_REF_ST_YM | SCP_PRDN_PLAN_REF_ST_YM | META | - | - | - | - | 숨김 | 숨김 | 숨김 | 숨김 | 없음 | 잠금 기준값 |
| SCP_PRDN_PLAN_REF_END_YM | SCP_PRDN_PLAN_REF_END_YM | META | - | - | - | - | 숨김 | 숨김 | 숨김 | 숨김 | 없음 | 잠금 기준값 |
| 날짜 컬럼 | SP 생성 | SP (#TBLSCP0106_DATE_COLS) | 표시 | 확인 필요 | 확인 필요 | 확인 필요 | 확인 필요 | 확인 필요 | 확인 필요 | 확인 필요 | 없음 | 편집 모드 폭 140, 조회 모드 80. 잠금 범위 확인 필요 |
| 표시 합계 | | | 26 | 30 | 25 | 27 | 21 | 22 | 21 | 22 | | |

HARDCODED 컬럼 0건. 코드는 메타 컬럼의 표시, 폭, 이름만 바꿈.

### 4-3. 코드 표시 규칙

| 메서드:줄 | 규칙 |
|---|---|
| CreateSpread:1587 | this._SHEETS 키마다 AddSheet(spdMain, 키, 키, 3, 1, 35) |
| InitSpread:1629 | spdMain.Sheets[i].Visible = (i == this._sheet_idx) |
| GetSpdTitle:1601 | SCP.SCP0104_GET_SPREAD_TITLE 결과 COLUMN_NAME, SORT_ORDER_NO 읽음 |
| RefreshSheetHeader:1834 | SetSheetHeaderColumnSCP 로 메타 컬럼 생성. 헤더 3행 |
| MergeKeyColumns:1820~1822 | 헤더 0~2행 ColumnHeaderSpan, 높이 20, Center. 같은 헤더 "Level 1", "Level 2" 병합 |
| RefreshColumnsVisible:1899 | 이름에 _ASSIGN_PRIORITY 포함 컬럼 Resizable false |
| RefreshColumnsVisible:1909, 1915 | M_00 시작 컬럼은 show true 이면 Resizable true, false 이면 false |
| RefreshColumnsVisible:1922 | M_01 또는 Y_ 시작 컬럼 Resizable true |
| RefreshColumnsVisible:1929 | SetVisibleSheetColumn 실행 |
| EditButton:2555~2574 | IsEditMode 이면 PFRSLT_QTY, BASE_QTY, 날짜 컬럼 폭 140, 아니면 80 |
| ChangeColumnNameToCodeName:1105, 1110 | 결과 테이블 컬럼명을 CODE, NAME 으로 바꿈 |
| InitializeComponent:1079~1082 | 헤더 HorizontalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced, VerticalAlignment General |

## 5. 액션 명세

```
biz:CommonData.YesOrNo
biz:CommonData.CommonDataList
SCP.SCP0104_GET_SPREAD_TITLE
SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ELTR|SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ELTR|SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ELTR
SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY|SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ELTR
SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY|SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ELTR
```

| 버튼/이벤트 | 핸들러 | 배선 위치 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|---|
| 화면 Load | Form_Load | .ctor:1078 | InitControls → RefreshAll → RefreshOperation. CreateSpread → RefreshSheetHeader → GetSpdTitle | biz:CommonData.CommonDataList, SCP.SCP0104_GET_SPREAD_TITLE | clbOperation 목록, spdMain 시트 8종 헤더 |
| 필드 초기화 | 없음 (dtYesOrNo:75) | 진입점 미연결 | Data.Common[Type.YesOrNo] → Data.CallBizData | biz:CommonData.YesOrNo | 사용처 확인 필요 |
| btnColumn Click | btnColumn_Click | InitializeComponent:212 | BeforeFindData → RefreshSheetHeader → GetSpdTitle | SCP.SCP0104_GET_SPREAD_TITLE | 시트 헤더 다시 그림 |
| cboDivision 변경 | cboDivision_SelectedIndexChanged | InitEvent:1859 | RefreshAll → RefreshOperation, BeforeFindData → GetSpdTitle | biz:CommonData.CommonDataList, SCP.SCP0104_GET_SPREAD_TITLE | Operation 목록, 시트 헤더 |
| cboVersion 변경 | cboVersion_SelectedIndexChanged | InitEvent:1860 | 위와 같음 | biz:CommonData.CommonDataList, SCP.SCP0104_GET_SPREAD_TITLE | Operation 목록, 시트 헤더 |
| cboVersionSeq 변경 | cboVersionSeq_SelectedIndexChanged | InitEvent:1861 | 위와 같음 | biz:CommonData.CommonDataList, SCP.SCP0104_GET_SPREAD_TITLE | Operation 목록, 시트 헤더 |
| cboProgressStatus 변경 | cboProgressStatus_SelectedIndexChanged | InitEvent:1862 | cboSheetType_SelectedIndexChanged 호출 | biz:CommonData.CommonDataList, SCP.SCP0104_GET_SPREAD_TITLE | Operation 목록, 시트 헤더 |
| cboSheetType 변경 | cboSheetType_SelectedIndexChanged | InitEvent:1863 | RefreshOperation, BeforeFindData → GetSpdTitle | biz:CommonData.CommonDataList, SCP.SCP0104_GET_SPREAD_TITLE | Operation 목록, 시트 헤더 |
| clbSite 변경 | clbSite_SelectedIndexChanged | InitEvent:1864 | RefreshOperation | biz:CommonData.CommonDataList | Operation 목록 |
| clbPlant 변경 | clbPlant_SelectedIndexChanged | InitEvent:1865 | RefreshOperation | biz:CommonData.CommonDataList | Operation 목록 |
| clbFactory 변경 | clbFactory_SelectedIndexChanged | InitEvent:1866 | RefreshOperation | biz:CommonData.CommonDataList | Operation 목록 |
| clbLine 변경 | clbLine_SelectedIndexChanged | InitEvent:1867 | RefreshOperation | biz:CommonData.CommonDataList | Operation 목록 |
| clbOperation 변경 | clbOperation_SelectedIndexChanged | InitEvent:1868 | 처리 확인 필요 | 없음 | 확인 필요 |
| spdMain KeyDown | spdMain_KeyDown | InitEvent:1873 | 키 동작 확인 필요 | 없음 | 확인 필요 |
| btnItemId Click | btnItem_Click | InitEvent:1880 | ShowItem:4312 LookupService.Init | 없음 (프레임워크 팝업) | txtItem.Text = nicknames (4343) |
| chkShowRate 변경 | chkShowRate_CheckedChanged | InitEvent:1882 | 비율 컬럼 표시 전환. RefreshColumnsVisible show 연결 확인 필요 | 없음 | M_00 컬럼 Resizable 변경 확인 필요 |
| rgrpDivisionType 변경 | rgrpDivisionType_SelectedIndexChanged | InitEvent:1884 | RefreshAll → RefreshOperation, BeforeFindData → GetSpdTitle | biz:CommonData.CommonDataList, SCP.SCP0104_GET_SPREAD_TITLE | Operation 목록, 시트 헤더 |
| 데이터 변경 | _defaultDataModel_Changed | AfterFindData:2758 해제, 2761 재연결 | 조회 바인딩 중 변경 이벤트 막음. 변경 처리 내용 확인 필요 | 없음 | 확인 필요 |
| 조회 버튼 | FindButton | 프레임워크 오버라이드 | FindData → FindDataMain → SetQueryInfoGet:3037, _sheet_name 으로 SP 선택 | SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ELTR\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ASSEMBLY\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ELTR\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ASSEMBLY\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ELTR | 선택 시트 바인딩, 잠금 적용 |
| 편집 버튼 | EditButton | 프레임워크 오버라이드 | IsEditMode 전환, 폭 변경 | 없음 | 날짜, PFRSLT_QTY, BASE_QTY 폭 140/80 |
| 저장 버튼 (모델) | SaveButton | 프레임워크 오버라이드 | SaveData → SaveDataMain → SetQueryInfoSaveModel:3078, _division_type_name 으로 SP 선택 | SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY\|SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ELTR | AfterSaveData result_code, result_cnt |
| 저장 버튼 (라인) | SaveButton | 프레임워크 오버라이드 | SaveData → SaveDataMain → SetQueryInfoSaveLine:3277 | SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY\|SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ELTR | AfterSaveData result_code, result_cnt |
| 저장 버튼 (조회) | SaveButton | 프레임워크 오버라이드 | SaveDataMain → SetQueryInfoGet:3037. 호출 순서 확인 필요 | SCP.SCP0106_GET_CAPA_LOSS_PLAN_ 시트 8종 중 1개 | 확인 필요 |

## 6. 검증, 메시지

| 항목 | 내용 |
|---|---|
| 저장 결과 판정 | AfterSaveData 가 result_code, result_cnt 읽음. 코드값별 메시지 원문 확인 필요 |
| 셀 잠금 | SetLockColumnsAll, SetLockColumnsOneRow 가 SCP_PRDN_PLAN_REF_ST_YM, SCP_PRDN_PLAN_REF_END_YM 기준으로 잠금. 범위 확인 필요 |
| 버전 상태 | GetCurrVersionProgessStatus PROG_STAT. 값별 편집 허용 확인 필요 |
| 편집 가능 측정 | 조회 SP 가 #TBLSCP0106_MEASURE_EDITABLE 생성. 판정 조건 확인 필요 |
| 필수 입력 검증 | 코드 미추출, 확인 필요 |
| 메시지 원문 | Fact Pack 에 메시지 문자열 없음, 확인 필요 |

## 7. 권한 (C/R/U/D)

| 구분 | 사실 |
|---|---|
| C, U | SaveButton. 저장 SP 4종 MERGE 라 등록, 수정이 같은 호출임 |
| R | FindButton. 조회 SP 8종 |
| D | 삭제 SP 없음 |
| 메뉴 권한 메타 | TB_FX_GroupMenuAuth 5행. 그룹별 C/R/U/D 값 미확인 |
| 조회조건 저장 | TB_FX_SearchCondition 12행, TB_FX_Favorite 4행, SCM_MST_TITLESET_USER 244행 |

## 8. To-Be 전환 메모

| AS-IS | To-Be |
|---|---|
| FpSpread spdMain, 시트 8종 AddSheet | FlexGrid 1개 + 시트 구분값으로 컬럼 정의 전환. 시트 전환 UI 형태 확인 필요 |
| 헤더 3행, MergeKeyColumns 병합 | FlexGrid columnHeaders 3행 + allowMerging |
| SP 생성 날짜 컬럼 | 조회 응답 컬럼 목록으로 동적 컬럼 생성. 폭 편집 140, 조회 80 유지 |
| GetSpdTitle (SCP.SCP0104_GET_SPREAD_TITLE) | 헤더 타이틀 API. SCP0104 와 공용 여부 확인 필요 |
| 조회 SP 8종 이름 조합 | 조회 API 1개 + 시트 구분 파라미터, PKG 안에서 8종 분기 |
| 저장 SP 4종 이름 조합 | 저장 API 1개 + ASSEMBLY/ELTR, 모델/라인 구분 파라미터 |
| MSSQL STRING_SPLIT, # 임시 테이블, 동적 SQL (DYNAMIC@) | Oracle 19c 문법으로 바꿈. 임시 테이블은 GTT 또는 WITH 절 |
| MERGE | Oracle MERGE 유지 |
| AssemblyUtils.cs, EltrUtils.cs 계산 | FE 이관과 DB 이관 중 위치 결정 필요 |
| GetCheckedListValueNone 다중 선택 문자열 | MultiSelect 선택값 배열 → 같은 구분자 문자열 |
| usrConditionPanel1 HidePanel | 접기 가능한 조회 패널 |
| cboProgressStatus, cboSheetType 라벨 "Status" 중복 | To-Be 라벨 결정 필요 |

## 9. 미확정

| No | 항목 |
|---|---|
| U01 | 조회조건 행 배치 순서 (Designer.cs Location) |
| U02 | cboDivision, txtPlanType, rgrpDivisionType, btnColumn 라벨 원문 |
| U03 | this._SHEETS 키, _sheet_name, _division_type_name 결정 조건 |
| U04 | 시트별 저장 SP 연결 |
| U05 | clbOperation_SelectedIndexChanged, spdMain_KeyDown, chkShowRate_CheckedChanged, _defaultDataModel_Changed 처리 내용 |
| U06 | 셀 타입 (CELL_CONTROL_OBJECT_TYPE_CODE), 셀 편집 가능 여부 |
| U07 | usrLayoutControl1, layoutControlGroup1 사용 여부 |
| U08 | 메뉴 위치, 권한 그룹별 값 |

=== FILE: unit_test.md ===
# SCP0106 CAPA Loss Plan 단위테스트

```
biz:CommonData.YesOrNo
biz:CommonData.CommonDataList
SCP.SCP0104_GET_SPREAD_TITLE
SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ELTR|SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ELTR|SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ELTR
SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY|SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ELTR
SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY|SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ELTR
```

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0106-001 | 초기화 | 메뉴 권한 있는 사용자 로그인 | SCP0106 화면 열기 | 없음 | clbOperation 목록 채움. spdMain 선택 시트 헤더 3행 생성됨 | Form_Load, biz:CommonData.CommonDataList, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0106-002 | 초기화 | 화면 열림 | chkShowRate, txtPlanType 상태 확인 | 없음 | chkShowRate 체크됨. txtPlanType 입력 불가, _plan_type 값 표시함 | Form_Load, RefreshPlanType:1237 |
| TC-SCP0106-003 | 초기화 | 화면 열림 | dtYesOrNo 초기화 호출 확인 | 없음 | Data.CallBizData 1회 호출함. 결과 사용처 확인 필요 | biz:CommonData.YesOrNo |
| TC-SCP0106-004 | 초기화 | 화면 열림 | spdMain 시트 수, Visible 시트 수 확인 | 없음 | 시트 8종 생성, Visible 시트 1개 | Form_Load, CreateSpread:1587, CURRENT_ASSEMBLY, CURRENT_ELTR, CUTOFF_MODEL_ASSEMBLY, CUTOFF_MODEL_ELTR, 1ST_CUTOFF_LINE_ASSEMBLY, 1ST_CUTOFF_LINE_ELTR, 2ND_CUTOFF_LINE_ASSEMBLY, 2ND_CUTOFF_LINE_ELTR |
| TC-SCP0106-005 | 이벤트 | 화면 열림 | cboDivision 값 변경 | division 40 → 81 | Operation 목록 다시 읽음. 시트 헤더 다시 그림 | cboDivision_SelectedIndexChanged, biz:CommonData.CommonDataList, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0106-006 | 이벤트 | 화면 열림 | cboVersion 값 변경 | Plan Month 다른 월 | Operation 목록 다시 읽음. 시트 헤더 날짜 컬럼 다시 그림 | cboVersion_SelectedIndexChanged, biz:CommonData.CommonDataList, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0106-007 | 이벤트 | 화면 열림 | cboVersionSeq 값 변경 | Version 다른 차수 | Operation 목록 다시 읽음. 시트 헤더 다시 그림 | cboVersionSeq_SelectedIndexChanged, biz:CommonData.CommonDataList, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0106-008 | 이벤트 | 화면 열림 | cboProgressStatus 값 변경 | Status 다른 값 | cboSheetType_SelectedIndexChanged 처리와 같은 결과 나옴 | cboProgressStatus_SelectedIndexChanged, biz:CommonData.CommonDataList, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0106-009 | 이벤트 | 화면 열림 | cboSheetType 값 변경 | Status 다른 값 | Operation 목록 다시 읽음. 표시 시트 바뀜, 헤더 다시 그림 | cboSheetType_SelectedIndexChanged, biz:CommonData.CommonDataList, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0106-010 | 이벤트 | 화면 열림 | rgrpDivisionType 선택 변경 | ASSEMBLY → ELTR 항목 (항목 값 확인 필요) | Operation 목록 다시 읽음. ELTR 시트 헤더 표시함 | rgrpDivisionType_SelectedIndexChanged, biz:CommonData.CommonDataList, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0106-011 | 이벤트 | 화면 열림 | clbSite 체크 변경 | Site 1건 체크 | Operation 목록 다시 읽음. 시트 헤더 호출 없음 | clbSite_SelectedIndexChanged, biz:CommonData.CommonDataList |
| TC-SCP0106-012 | 이벤트 | clbSite 선택됨 | clbPlant 체크 변경 | Plant 1건 체크 | Operation 목록 다시 읽음 | clbPlant_SelectedIndexChanged, biz:CommonData.CommonDataList |
| TC-SCP0106-013 | 이벤트 | clbPlant 선택됨 | clbFactory 체크 변경 | Building 1건 체크 | Operation 목록 다시 읽음 | clbFactory_SelectedIndexChanged, biz:CommonData.CommonDataList |
| TC-SCP0106-014 | 이벤트 | clbFactory 선택됨 | clbLine 체크 변경 | Line 1건 체크 | Operation 목록 다시 읽음 | clbLine_SelectedIndexChanged, biz:CommonData.CommonDataList |
| TC-SCP0106-015 | 이벤트 | Operation 목록 채워짐 | clbOperation 체크 변경 | Operation 1건 체크 | 엔드포인트 호출 없음. 화면 변화는 AS-IS 실측 결과와 같음 | clbOperation_SelectedIndexChanged |
| TC-SCP0106-016 | 이벤트 | 화면 열림 | btnColumn 클릭 | 없음 | 시트 헤더 다시 그림 | btnColumn_Click, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0106-017 | 이벤트 | 화면 열림 | btnItemId 클릭 → 팝업에서 품목 2건 선택 → 확인 | Nickname 2건 | txtItem 에 선택한 nicknames 표시함 | btnItem_Click, ShowItem:4312 |
| TC-SCP0106-018 | 이벤트 | CURRENT_ASSEMBLY 조회 완료 | chkShowRate 체크 해제 후 다시 체크 | false → true | 엔드포인트 호출 없음. 비율 컬럼 표시 전환 결과가 AS-IS 실측과 같음 | chkShowRate_CheckedChanged, RefreshColumnsVisible:1909 |
| TC-SCP0106-019 | 이벤트 | 편집 모드 | spdMain 셀 선택 후 키 입력 | Delete, Ctrl+V (키 목록 확인 필요) | 키 동작이 AS-IS 실측과 같음 | spdMain_KeyDown |
| TC-SCP0106-020 | 이벤트 | 조회 완료 | 조회 바인딩 중 변경 이벤트 확인 → 편집 모드에서 셀 값 수정 | 측정값 1셀 | 바인딩 중 이벤트 발생 없음. 수정 뒤 이벤트 1회 발생 | _defaultDataModel_Changed, AfterFindData:2758, 2761 |
| TC-SCP0106-021 | 조회 | 조회조건 입력됨 | 조회 버튼 클릭 | 시트별 조건 | _sheet_name 에 맞는 SP 1개 호출, 선택 시트에 결과 표시 | FindButton, SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ELTR\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ASSEMBLY\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ELTR\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ASSEMBLY\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ELTR |
| TC-SCP0106-022 | 그리드 | CURRENT_ASSEMBLY 시트 선택 | 조회 버튼 클릭 | division 81 | 표시 컬럼 26개, NICK_NAME 헤더 "Basic Nickname", DAY_CNT_BASE 표시, 측정 메타 20행 기준 MEASURE 표시, 날짜 컬럼 SP 생성 | CURRENT_ASSEMBLY, SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY, SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY |
| TC-SCP0106-023 | 그리드 | CURRENT_ELTR 시트 선택 | 조회 버튼 클릭 | division 81 | 표시 컬럼 30개, NICK_NAME 헤더 "Model", BASIC_NICK_NAME, EQUIPMENT_NAME, ITEM_CNT, LINE_IDX 표시, 측정 메타 20행 | CURRENT_ELTR, SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR |
| TC-SCP0106-024 | 그리드 | CUTOFF_MODEL_ASSEMBLY 시트 선택 | 조회 버튼 클릭 | division 81 | 표시 컬럼 25개, MEASURE_NAME 기본, 측정 메타 25행 | CUTOFF_MODEL_ASSEMBLY, SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY |
| TC-SCP0106-025 | 그리드 | CUTOFF_MODEL_ELTR 시트 선택 | 조회 버튼 클릭 | division 81 | 표시 컬럼 27개, ELTR_TP_NM_EN 헤더 "LineType", 측정 메타 20행 | CUTOFF_MODEL_ELTR, SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ELTR |
| TC-SCP0106-026 | 그리드 | 1ST_CUTOFF_LINE_ASSEMBLY 시트 선택 | 조회 버튼 클릭 | division 81 | 표시 컬럼 21개, IDX, LINE_IDX 표시, SORT_ORDER_NO, SPEED_PPM 숨김, 측정 메타 6행 | 1ST_CUTOFF_LINE_ASSEMBLY, SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ASSEMBLY |
| TC-SCP0106-027 | 그리드 | 1ST_CUTOFF_LINE_ELTR 시트 선택 | 조회 버튼 클릭 | division 81 | 표시 컬럼 22개, BASIC_NICK_NAME 표시, 측정 메타 6행 | 1ST_CUTOFF_LINE_ELTR, SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ELTR |
| TC-SCP0106-028 | 그리드 | 2ND_CUTOFF_LINE_ASSEMBLY 시트 선택 | 조회 버튼 클릭 | division 81 | 표시 컬럼 21개, SCP_PRDN_PLAN_REF_ST_YM, SCP_PRDN_PLAN_REF_END_YM 숨김, 측정 메타 6행 | 2ND_CUTOFF_LINE_ASSEMBLY, SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ASSEMBLY |
| TC-SCP0106-029 | 그리드 | 2ND_CUTOFF_LINE_ELTR 시트 선택 | 조회 버튼 클릭 | division 81 | 표시 컬럼 22개, NICK_NAME 헤더 "Model", 측정 메타 6행 | 2ND_CUTOFF_LINE_ELTR, SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ELTR |
| TC-SCP0106-030 | 그리드 | CURRENT_ASSEMBLY 조회 완료 | 헤더 병합 확인 | 없음 | 헤더 3행, MEASURE_GROUP, MEASURE_GROUP_NAME 이 "Level 1" 로 병합, MEASURE, MEASURE_NAME 이 "Level 2" 로 병합 | MergeKeyColumns:1820, CURRENT_ASSEMBLY |
| TC-SCP0106-031 | 그리드 | CURRENT_ELTR 조회 완료 | EditButton 클릭 → 다시 클릭 | 편집 → 조회 모드 | 날짜 컬럼, PFRSLT_QTY, BASE_QTY 폭 140 → 80 | EditButton:2555, CURRENT_ELTR |
| TC-SCP0106-032 | 그리드 | 1ST_CUTOFF_LINE_ASSEMBLY 조회 완료 | 편집 모드에서 잠금 셀 입력 시도 | 기준월 밖 날짜 셀 | 잠금 셀 입력 불가. 잠금 범위는 AS-IS 실측과 같음 | SetLockColumnsAll, 1ST_CUTOFF_LINE_ASSEMBLY |
| TC-SCP0106-033 | 그리드 | CURRENT_ASSEMBLY 조회 완료 | 컬럼 Resizable 확인 | 없음 | _ASSIGN_PRIORITY 포함 컬럼 false, M_01, Y_ 시작 컬럼 true | RefreshColumnsVisible:1899, 1922, CURRENT_ASSEMBLY |
| TC-SCP0106-034 | 조회 | 데이터 없는 조건 | 조회 버튼 클릭 | 데이터 없는 Plan Month | 그리드 0행. 오류 없음. 안내 메시지 원문 확인 필요 | FindButton, SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY |
| TC-SCP0106-035 | 조회 | SP 오류 유발 조건 | 조회 버튼 클릭 | DB 연결 끊김 | 오류 메시지 표시, 그리드 이전 값 유지 여부 AS-IS 실측과 같음 | FindButton, SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ELTR |
| TC-SCP0106-036 | 저장 | ASSEMBLY 모델 저장 대상 시트 조회 (시트 확인 필요) | 편집 모드 → 측정값 수정 → 저장 버튼 | 날짜 셀 1개 값 변경 | SCP_MST_CAPA_LOSS_PLAN_MDL 에 MERGE, SCM_SYS_LOG_BATCH 1행 추가, result_code, result_cnt 반환 | SaveButton, SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY\|SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ELTR, SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY |
| TC-SCP0106-037 | 저장 | ELTR 모델 저장 대상 시트 조회 | 편집 모드 → 측정값 수정 → 저장 버튼 | 날짜 셀 1개 값 변경 | SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL 에 MERGE, result_code, result_cnt 반환 | SaveButton, SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ELTR |
| TC-SCP0106-038 | 저장 | ASSEMBLY 라인 시트 조회 (1ST_CUTOFF_LINE_ASSEMBLY 또는 2ND_CUTOFF_LINE_ASSEMBLY, 확인 필요) | 편집 모드 → 측정값 수정 → 저장 버튼 | 날짜 셀 1개 값 변경 | SCP_MST_CAPA_LOSS_PLAN_LN, SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF 에 MERGE, SCM_SYS_LOG_BATCH 1행 추가 | SaveButton, SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY\|SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ELTR, SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY |
| TC-SCP0106-039 | 저장 | ELTR 라인 시트 조회 | 편집 모드 → 측정값 수정 → 저장 버튼 | 날짜 셀 1개 값 변경 | SCP_MST_CAPA_ELTR_LOSS_PLAN_LN, SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_CUTF 에 MERGE | SaveButton, SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ELTR |
| TC-SCP0106-040 | 저장 | TC-SCP0106-036 저장 완료 | 저장 뒤 그리드 값 확인 | 없음 | 조회 SP 호출 뒤 수정값 표시함. 호출 순서 확인 필요 | SaveButton, SetQueryInfoGet:3037, SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY |
| TC-SCP0106-041 | 저장 | 편집 모드, 값 수정됨 | 저장 중 SP 오류 유발 | 잘못된 날짜 컬럼 문자열 | result_code 오류값 반환, 오류 메시지 표시. 메시지 원문 확인 필요 | SaveButton, AfterSaveData, SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY |
| TC-SCP0106-042 | 저장 | 조회 완료, 수정 없음 | 저장 버튼 클릭 | 없음 | AS-IS 실측과 같은 동작. SP 호출 여부 확인 필요 | SaveButton, SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY |
| TC-SCP0106-043 | 권한 | 조회 권한만 있는 그룹 사용자 (TB_FX_GroupMenuAuth 5행 중) | 화면 열기 → 저장 버튼 상태 확인 | 없음 | 저장 버튼 비활성. 그룹별 값 확인 필요 | SaveButton, FindButton, SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY |
| TC-SCP0106-044 | division | 화면 열림 | cboDivision 을 14종으로 바꿔 가며 CURRENT_ASSEMBLY 조회 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | division 14종 표시 컬럼 26개로 같음 | cboDivision_SelectedIndexChanged, CURRENT_ASSEMBLY, SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY |
| TC-SCP0106-045 | division | 화면 열림 | cboDivision 을 14종으로 바꿔 가며 2ND_CUTOFF_LINE_ELTR 조회 | division 14종 | division 14종 표시 컬럼 22개로 같음 | cboDivision_SelectedIndexChanged, 2ND_CUTOFF_LINE_ELTR, SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ELTR |
| TC-SCP0106-046 | division | 화면 열림 | rgrpDivisionType ASSEMBLY → ELTR 변경 후 txtItem 라벨 확인 | ASSEMBLY, ELTR | txtItem 라벨 ScpCapa.ItemNames.NICK_NAME ↔ ItemNames.MODEL 전환 | rgrpDivisionType_SelectedIndexChanged, SetVisibleElectrodeType:3460, 3464 |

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

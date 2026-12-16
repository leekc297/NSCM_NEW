# SCP0009 Shipment Plan FG 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0009 |
| 화면명 | Shipment Plan FG (클래스 SCP0009_Shipment_Plan_FG) |
| 도메인 | SCP Analysis |
| AS-IS 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0009_Shipment_Plan_FG\SCP0009_Shipment_Plan_FG.csproj |
| 메뉴 위치 | 확인 필요. TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 내용 미확인 |
| 업무 범위 | FG 출하 계획 조회, 주간 출하 계획 저장, 일자별 수량 Fix와 Unfix, 계획 행의 Pegging 및 Problem 상세 조회 |
| 조회 원장 | SCP_ANL_SHIPMENT_PLAN_FG, HIST_SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_BOD_N_V_PLAN_H, SCP_ANL_SHIPMENT_PLAN_FIX |
| 저장 원장 | SCP_ANL_SHIPMENT_PLAN_FG(주간 저장), SCP_ANL_SHIPMENT_PLAN_FIX(Fix 저장) |
| 상세 원장 | SCP_ANL_PROBLEM_REPORT_PEGGING, SCP_ANL_PROBLEM_REPORT_DESC |
| 시트 | Shipment Request(spdMain), Pegging Info(spdPeggingInfo), Plan Problem(spdPlanProblem) |
| 활성 엔드포인트 | 14종, 호출 지점 19곳 |
| 제외 범위 | 주석 처리 호출 9건. 현행 기능에 넣지 않음 (§8) |

## 2. 사용자 시나리오

| 번호 | 행위 | 시스템 처리 | 결과 |
|---|---|---|---|
| S1 | 화면 열기 | Form_Load > InitControls 가 `biz:CommonData.CommonDataList` [code=LookupCommon] 2회, `DM.DM0003_GET_BUCKET_TYPE_CODE`, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`, `SCP.SCM0001_GET_SCP_DAY_PERIOD` 호출. CreateSpread > InitSpread_2 > GetSpdTitle 이 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 호출 | 조회조건 콤보, 기간, 시트 3개 생성 |
| S2 | Division 변경 | CboDivision_SelectedIndexChanged > SetChangedControl > GetLastRange 가 `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` 호출 | 기간 재설정. 반영 컨트롤 확인 필요 |
| S3 | Plan-date 변경 | CboPlanDate_SelectedIndexChanged > GetDayRange 가 `SCP.SCM0001_GET_SCP_DAY_PERIOD` 호출 | dCalendar 기간 재설정. 반영 값 확인 필요 |
| S4 | Team 선택 변경 | clbTeam_SelectedIndexChanged 가 `biz:CommonData.CommonDataList` [code=EndCustomerByDivision40], [code=SiteByEndCustomer40] 호출 | Customer, Site 목록 재구성. 대상 컨트롤 확인 필요 |
| S5 | W, W26, W52 버튼 클릭 | BtnWLast_Click, BtnW26_Click, BtnW52_Click > GetDayRange 가 `SCP.SCM0001_GET_SCP_DAY_PERIOD` 호출 | 기간 단축 설정. 버튼별 기간 값 확인 필요 |
| S6 | Bucket 변경 | cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle 가 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 호출. chkAll 체크 시 SetSpreadColumn 호출 | 날짜 컬럼 재구성, D_, W_, M_ 컬럼 표시 전환 |
| S7 | Sum 체크 변경 | chkSum_CheckedChanged > SetSpreadColumn | M_, W_ 합계 컬럼 표시 전환. 엔드포인트 없음 |
| S8 | 조회 | FindButton > FindData_Main 이 `SCP.SCP0009_GET_SHIPMENT_PLAN_FG` 또는 `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL` 호출 | Shipment Request 시트에 Measure 행별 날짜 수량 표시 |
| S9 | 계획 행 더블클릭 | SpdMain_CellDoubleClick > FindData_PeggingInfo 가 `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING` 호출, FindData_PlanProblem 이 `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM` 호출 | Pegging Info, Plan Problem 시트 채움 |
| S10 | 저장 | SaveButton > SaveData_Main 이 `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFGWeekly], `SCP\Analysis\SCP0009_Shipment_Plan_FG#SaveShipmentPlanFGWeekly`, `SCP.PR_SCM_SYS_LOG_BATCH` 호출 뒤 FindData_Main 재호출 | SCP_ANL_SHIPMENT_PLAN_FG 반영, 재조회 |
| S11 | Fix | BtnFix_Click 이 `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` 호출, SaveData_FixInfo 가 `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFGFix], `SCP\Analysis\SCP0009_Shipment_Plan_FG#SaveShipmentPlanFGFix`, `SCP.PR_SCM_SYS_LOG_BATCH` 호출 뒤 FindData_Main 재호출 | SCP_ANL_SHIPMENT_PLAN_FIX 반영, 재조회 |
| S12 | Unfix | BtnUnfix_Click 이 S11 과 같은 엔드포인트 호출 | Fix 해제 반영, 재조회. Fix 와 구분하는 파라미터 확인 필요 |
| S13 | New | BtnNew_Click 이 `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` 호출 뒤 FindData_Main 호출 | 조회 SP 재호출. New 의 업무 의미 확인 필요 |
| S14 | Measure, Column 버튼 | btnMeasure_Click, BtnColumn_Click > InitSpread_2 > GetSpdTitle 가 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 호출 | 시트 재구성. 팝업 여부 확인 필요 |
| S15 | Project, Model 팝업 버튼 | BtnProject_Click, BtnItem_Id_Click | 정적 추출 엔드포인트 없음. 동작 확인 필요 |

## 3. 업무 흐름도

```
[1] 화면 열기 (Form_Load)
    InitControls
      biz:CommonData.CommonDataList [code=LookupCommon] 2회 (499, 502)
      GetBucketType  → DM.DM0003_GET_BUCKET_TYPE_CODE
      GetLastRange   → SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD
      GetDayRange    → SCP.SCM0001_GET_SCP_DAY_PERIOD
    CreateSpread → Shipment Request, Pegging Info, Plan Problem 생성
      InitSpread_2 → GetSpdTitle → SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN

[2] 조회조건 변경
    cboDivision  → SetChangedControl → GetLastRange → SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD
    cboPlanDate  → GetDayRange → SCP.SCM0001_GET_SCP_DAY_PERIOD
    btnWLast, btnW26, btnW52 → GetDayRange → SCP.SCM0001_GET_SCP_DAY_PERIOD
    clbTeam      → biz:CommonData.CommonDataList [EndCustomerByDivision40], [SiteByEndCustomer40]
    cboBucketType, btnMeasure, btnColumn → InitSpread_2 → SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN
    chkSum       → SetSpreadColumn (DB 호출 없음)

[3] 조회 (FindButton → FindData_Main)
    InitSpread_2 → SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN
    SCP.SCP0009_GET_SHIPMENT_PLAN_FG (1438, 1529) 또는 SCP.SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL (1486)
    → spdMain (Shipment Request)

[4] 상세 (spdMain 더블클릭)
    FindData_PeggingInfo → SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING → spdPeggingInfo (Pegging Info)
    FindData_PlanProblem → SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM → spdPlanProblem (Plan Problem)
                         → InitSpread_2 → SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN

[5] 저장 (SaveButton → SaveData_Main)
    Get_IsSaveYn → SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN
    biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveShipmentPlanFGWeekly]
      → SCP\Analysis\SCP0009_Shipment_Plan_FG#SaveShipmentPlanFGWeekly → SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_WEEKLY
    SCM_SYS_LOG_BATCH → SCP.PR_SCM_SYS_LOG_BATCH
    FindData_Main (재조회, [3] 과 같은 호출)

[6] Fix, Unfix (BtnFix_Click, BtnUnfix_Click)
    Get_IsSaveYn → SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN
    SaveData_FixInfo
      biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveShipmentPlanFGFix]
        → SCP\Analysis\SCP0009_Shipment_Plan_FG#SaveShipmentPlanFGFix → SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX_DATASET
      SCM_SYS_LOG_BATCH → SCP.PR_SCM_SYS_LOG_BATCH
      FindData_Main (재조회)

[7] New (BtnNew_Click)
    Get_IsSaveYn → SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN
    FindData_Main ([3] 과 같은 호출)
```

[5], [6] 의 줄 번호 3682, 4707 은 메서드 정의 위치임. Get_IsSaveYn, 저장 호출, 로그 호출의 실행 선후는 미확인.

## 4. 업무 규칙

| 번호 | 규칙 | 근거 |
|---|---|---|
| R1 | 필수 조회조건 5개: Division*, Operation Group*, Plan-date*, Plan-type*, Seq*. 미입력 검증 코드와 메시지는 Fact Pack 에 없음, 확인 필요 | props.csv LayoutControlItem Text |
| R2 | 저장, Fix, Unfix, New 전에 Get_IsSaveYn 이 `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` 호출함. SP 는 SCM_MST_MODELING, SCM_MST_PLAN_DETAIL, SCM_MST_PLAN, SCM_ADM_LOOKUP_MASTER_DETAIL 을 읽음. 판정 값과 불가 시 처리 확인 필요 | flow.csv 3682 |
| R3 | GetIsEditable 이 dtEditable.Rows[0] is_editable, dr PLAN_STATUS, founded[0] confirm_yn 을 읽음. 값을 주는 SP 확인 필요 | Fact Pack §4 |
| R4 | 주간 저장 파라미터: dr 경로 25개(A, p_active_flag, p_division_id, p_plan_start_yyyymmdd, p_plan_type, p_seq, p_biz_type, p_project_code, p_item_id, p_to_site, p_incoterms, p_from_site, p_bod_id, p_measure, p_yyyymmdd, p_qty, p_origin_from_division_id, p_origin_to_division_id, p_electrode_type, p_created_by, p_last_updated_by, p_time_zone, p_bucket_type, p_trans_mode, debug_mode). dRow 경로 24개는 p_trans_mode 없음. 두 경로 선택 조건 확인 필요 | SaveData_Main |
| R5 | saveDS.Tables[0] 첫 행에 p_first_row, 마지막 행(iCount - 1)에 p_last_row 설정함. SP 쪽 용도 확인 필요 | SaveData_Main |
| R6 | Fix 파라미터 23개: p_active_flag, p_division_id, p_plan_start_yyyymmdd, p_plan_type, p_seq, p_biz_type, p_item_id, p_to_site, p_from_site, p_project_code, p_incoterms, p_bod_id, p_yyyymmdd, p_qty, p_origin_from_division_id, p_origin_to_division_id, p_electrode_type, p_fix_reason, p_bucket_type, p_created_by, p_last_updated_by, p_time_zone, debug_mode. Fix, Unfix 구분 값 확인 필요 | SaveData_FixInfo |
| R7 | 저장 결과는 result.Rows[0] 의 result_code, result_cnt, err_message 로 판정함. 코드 값별 처리 확인 필요 | SaveData_Main, SaveData_FixInfo |
| R8 | 저장, Fix, Unfix 뒤 화면이 `SCP.PR_SCM_SYS_LOG_BATCH` 호출해 SCM_SYS_LOG_BATCH 에 INSERT 함. 저장 SP 2종도 내부에서 SCM_SYS_LOG_BATCH INSERT 함 | flow.csv 4707, endpoints.csv |
| R9 | 저장, Fix, Unfix 뒤 FindData_Main 으로 재조회함 | flow.csv |
| R10 | Bucket DAILY: D_, W_ 표시(4091). M_, W_ 는 chkSum 값으로 표시(4095). W_ 최종 표시 확인 필요 | SetSpreadColumn |
| R11 | Bucket WEEKLY: D_ 숨김, W_ 표시, M_ 는 chkSum 값으로 표시 | SetSpreadColumn 4100, 4103, 4107 |
| R12 | Bucket MONTHLY: D_, W_ 숨김, 그 외 표시 | SetSpreadColumn 4112, 4115 |
| R13 | 날짜 컬럼은 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 결과로 생성함. 컬럼명에 "B_" 포함이면 Text 컬럼 폭 0 숨김, 그 외 숫자 컬럼 폭 70. DAY_CODE SAT 파랑, SUN 빨강 | InitSpreadDateColumn 901, 904, 908 |
| R14 | 기간 단축 버튼 W(btnWLast), W26(btnW26), W52(btnW52) 는 GetDayRange 로 `SCP.SCM0001_GET_SCP_DAY_PERIOD` 호출함. 버튼별 주 수 파라미터 확인 필요 | flow.csv 4057 |
| R15 | Division 변경 시 `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` 가 SCM_MST_DIVISION 을 읽어 기간을 정함 | flow.csv 4043 |
| R16 | FindData_Main 이 조회 결과 dsBinding.Tables[1].Rows[0] plan_start_date 를 읽음. 용도 확인 필요 | Fact Pack §4 |
| R17 | 조회 SP 는 `SCP.SCP0009_GET_SHIPMENT_PLAN_FG`(1438, 1529), `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL`(1486) 3곳. 분기 조건 확인 필요 | endpoints.csv |
| R18 | clbTeam 변경 시 UserInfoContext.Current.NowGroupID 를 읽고 EndCustomerByDivision40, SiteByEndCustomer40 을 호출함 | clbTeam_SelectedIndexChanged 4740, 4743 |
| R19 | Set_FixButtonEnabled 가 CODE 값을 읽어 Fix 버튼 활성을 정함. Set_FixCellColor 가 yyyymmdd 로 Fix 셀 색을 정함. 기준 코드 확인 필요 | Fact Pack §4 |
| R20 | Set_SumValues 가 to_yyyymmdd, measure 컬럼으로 합계를 계산함. 계산식 확인 필요 | Fact Pack §4 |
| R21 | Measure 행 기준은 SCM_MST_SHEET_MEASURE 10행(시트 "Shipment Plan FG"). 14개 division 같은 값. 행 내용 확인 필요 | Fact Pack §10 |

## 5. 데이터 흐름

| 엔드포인트 | SP | 읽기 테이블 | 쓰기 테이블 | 호출 핸들러 |
|---|---|---|---|---|
| `biz:CommonData.CommonDataList` [code=LookupCommon] | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | Form_Load |
| `biz:CommonData.CommonDataList` [code=EndCustomerByDivision40] | UP_FX_GetCommonDataList | SCM_MST_SITE_ITEM, SCM_MST_SSO_USER_INFO, SCM_MST_SSO_DEPT_INFO, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | clbTeam_SelectedIndexChanged |
| `biz:CommonData.CommonDataList` [code=SiteByEndCustomer40] | UP_FX_GetCommonDataList, UP_FX_GETCOMMONDATALIST_DM | SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_MST_SSO_USER_INFO, SCM_MST_SSO_DEPT_INFO, TB_FX_USERGROUPAUTHEXTENTION, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | clbTeam_SelectedIndexChanged |
| `DM.DM0003_GET_BUCKET_TYPE_CODE` | DM0003_GET_BUCKET_TYPE_CODE | SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | Form_Load |
| `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | SCM_MST_DIVISION | 없음 | Form_Load, CboDivision_SelectedIndexChanged |
| `SCP.SCM0001_GET_SCP_DAY_PERIOD` | SCM0001_GET_SCP_DAY_PERIOD | SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL. 함수 FN_MULTY_TIME, FN_WEEKOFDAY_DATE | 없음 | Form_Load, CboPlanDate_SelectedIndexChanged, BtnW26_Click, BtnW52_Click, BtnWLast_Click |
| `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M | 없음 | Form_Load, FindButton, SaveButton, BtnFix_Click, BtnUnfix_Click, BtnNew_Click, SpdMain_CellDoubleClick, cboBucketType_SelectedIndexChanged, btnMeasure_Click, BtnColumn_Click |
| `SCP.SCP0009_GET_SHIPMENT_PLAN_FG` | SCP0009_GET_SHIPMENT_PLAN_FG | SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCM_MST_SHEET_MEASURE, SCP_ANL_BOD_N_V_PLAN_H, SCP_ANL_SHIPMENT_PLAN_FG, HIST_SCP_ANL_SHIPMENT_PLAN_FG, SCM_ITEM_M_SN, PLAN_SSP, RESULT_ERP_C_EXIST, RESULT_ERP_C_NON, SCM_MST_SITE, SCM_ADM_LOOKUP_MASTER_DETAIL, SSP_MST_MODEL_USER, SCM_DNM_EXFACTORY_RESULT, SCM_DNM_SCS_SHIP_RESULT, SCP_MST_FINAL_ITEM, SSP_ANL_SHIP_CONFIRM, SCM_MST_SITE_ITEM, SCM_MST_PLAN_DETAIL, SCM_MST_MODELING, SCM_MST_PLAN, SCP_PLAN_VERSION_V, SCP_ANL_SHIPMENT_PLAN_FIX, SCM_MST_ITEM_SN, SCM_MST_DIVISION | 임시 테이블 9개(#TMP_SCP0009_MEASURE 외), UPDATE:A 대상 확인 필요. 동적 SQL 있음 | FindButton, SaveButton, BtnFix_Click, BtnUnfix_Click, BtnNew_Click |
| `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL` | SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL | 위 행에서 SCM_ITEM_M_SN 뺀 원장 목록 | 임시 테이블 11개(#TMP_SCP0009_ADD_CALENDAR, #TMP_SCP0009_RSLT_TMP2, #TMPSCP0009_RESULT_TEMP0 포함). 동적 SQL 있음 | FindButton, SaveButton, BtnFix_Click, BtnUnfix_Click, BtnNew_Click |
| `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING` | SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING | SCP_ANL_PROBLEM_REPORT_PEGGING, SCM_ADM_LOOKUP_MASTER_DETAIL. 함수 FN_GET_LOOKUP_CODE_DESC | 없음 | SpdMain_CellDoubleClick |
| `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM` | SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM | SCP_ANL_PROBLEM_REPORT_DESC | 없음 | SpdMain_CellDoubleClick |
| `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` | SCP0013_GET_PLAN_TYPE_SAVE_YN | SCM_MST_MODELING, SCM_MST_PLAN_DETAIL, SCM_MST_PLAN, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | SaveButton, BtnFix_Click, BtnUnfix_Click, BtnNew_Click |
| `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFGWeekly] | 아래 행 SP 로 연결 | DataNoSql.ExcuteProcedure > DataService.CommonRunProcedure > DataService.CommonRunProcedure2 > DataService._innerRunProcedureCustomTable | 아래 행 | SaveButton |
| `SCP\Analysis\SCP0009_Shipment_Plan_FG#SaveShipmentPlanFGWeekly` | SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_WEEKLY | SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_FIX, SCP_MST_BOD_N_V, SCM_SYS_CALENDAR_M, SCP_MST_SHIPMENT_LOT_SIZE, SCM_ADM_LOOKUP_MASTER_DETAIL | INSERT SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_FG_H, SCP_ANL_SHIPMENT_PLAN_FIX_H, SCM_SYS_LOG_BATCH. UPDATE:A, UPDATE:B, DELETE:A 대상 확인 필요. EXEC PR_SCP_ANL_SHIPMENT_PLAN_FG_FIX_HIST_DATASET, PR_SCP_ANL_SHIPMENT_PLAN_FG_HIST_DATASET, PR_SCM_SYS_LOG_BATCH_CALL_TRAN | SaveButton |
| `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFGFix] | 아래 행 SP 로 연결 | 위와 같은 연결 경로 | 아래 행 | BtnFix_Click, BtnUnfix_Click |
| `SCP\Analysis\SCP0009_Shipment_Plan_FG#SaveShipmentPlanFGFix` | SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX_DATASET | SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_FIX | INSERT SCP_ANL_SHIPMENT_PLAN_FIX, SCP_ANL_SHIPMENT_PLAN_FIX_H, SCM_SYS_LOG_BATCH. UPDATE:X, UPDATE:B, UPDATE:A, DELETE:A 대상 확인 필요. EXEC PR_SCM_SYS_LOG_BATCH, PR_SCP_ANL_SHIPMENT_PLAN_FG_FIX_HIST_DATASET | BtnFix_Click, BtnUnfix_Click |
| `SCP.PR_SCM_SYS_LOG_BATCH` | PR_SCM_SYS_LOG_BATCH | 없음 | INSERT SCM_SYS_LOG_BATCH | SaveButton, BtnFix_Click, BtnUnfix_Click |

PLAN_SSP, RESULT_ERP_C_EXIST, RESULT_ERP_C_NON 이 실테이블인지 SP 안 CTE 인지 확인 필요.

## 6. division·권한별 변형

### 6-1. division별 시트 표시 컬럼 수

| 시트 | 40 | 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC |
|---|---:|---:|---:|
| Shipment Request | 27 | 17 | 20 |
| Pegging Info | 19 | 19 | 22 |
| Plan Problem | 12 | 12 | 12 |

| 조건 | 시트 | 컬럼 | 결과 |
|---|---|---|---|
| division 앞 2자리 EE 아님 | Shipment Request, Pegging Info | ORIGIN_TO_DIVISION_ID, ELECTRODE_TYPE, ORIGIN_FROM_DIVISION_ID | 숨김 |
| division 앞 2자리 EE | Shipment Request, Pegging Info | 위 3개 | 표시 |
| division == "40" | Shipment Request | EXTRA_SPEC | 표시, 그 외 숨김 |
| division 40 아님 | Shipment Request | product_group, cell_model, cell_pack_count, application, min_capacity, soldto_customer, model_spec, model_version, spec_version | 숨김 |
| division 40 | Shipment Request | 위 9개 | 표시 |

SCM_MST_SHEET_COLUMNS 는 14개 division 같은 값임. 표시 차이는 InitSpread_2 코드 분기(686~739)에서만 생김. 메타 필수(USER_SELECTABLE_FLAG='N') ELECTRODE_TYPE, ORIGIN_TO_DIVISION_ID, EXTRA_SPEC 3개를 코드가 숨김.

### 6-2. 권한

| 항목 | 사실 |
|---|---|
| 메뉴 권한 메타 | TB_FX_GroupMenuAuth 13행. 그룹별 C/R/U/D 값 확인 필요 |
| 사용자 그룹 사용 | InitControls, RefreshTeam, clbTeam_SelectedIndexChanged 가 NowGroupID 를 읽음 |
| Site 권한 | SiteByEndCustomer40 이 TB_FX_USERGROUPAUTHEXTENTION 을 읽음 |
| 저장 가능 판정 | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` (R2) |
| 편집 가능 판정 | GetIsEditable (R3) |

## 7. 외부 인터페이스

Fact Pack 에 외부 시스템 호출 없음. 조회 SP 가 읽는 SCM_DNM_EXFACTORY_RESULT, SCM_DNM_SCS_SHIP_RESULT, SSP_ANL_SHIP_CONFIRM 의 적재 경로 확인 필요.

## 8. 미확정·확인 필요

| 번호 | 항목 | 상태 |
|---:|---|---|
| 1 | FindData_Main 1438, 1486, 1529 조회 SP 선택 조건 | 확인 필요 |
| 2 | Get_IsSaveYn 판정 값과 불가 시 처리, 저장 호출과의 실행 순서 | 확인 필요 |
| 3 | SaveData_Main dr, dRow 경로 선택 조건(p_trans_mode 유무) | 확인 필요 |
| 4 | Fix, Unfix 구분 파라미터 | 확인 필요 |
| 5 | result_code 값별 처리와 메시지 원문 | 확인 필요 |
| 6 | 필수 조회조건 미입력 검증 메시지 | 확인 필요 |
| 7 | GetIsEditable 값 출처 SP | 확인 필요 |
| 8 | SCM_MST_SHEET_MEASURE 10행 Measure 목록 | 확인 필요 |
| 9 | 더블클릭 시 Pegging, Problem 조회 키 컬럼 | 확인 필요 |
| 10 | 엔드포인트 없는 핸들러 8개(BtnProject_Click, BtnItem_Id_Click, SpdMain_CellClick, SpdMain_TopChange, SpdMain_KeyUp, CboBizType_SelectedIndexChanged, CboPlanType_SelectedIndexChanged, CboPlanSeq_SelectedIndexChanged) 내부 동작 | 확인 필요 |
| 11 | SP 내부 별칭 UPDATE:A, UPDATE:B, UPDATE:X, DELETE:A 대상 테이블 | 확인 필요 |
| 12 | grid 단계 SP 실행 결과 매칭 | 미실행 |
| 13 | 주석 처리 호출 9건(595 SCP.SCP0011_GET_LAST_PLAN_VERSION, 3409 빈 값, 3421~3423 SCP.SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG, 3899 SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING, 4024 SCP.GET_DATE_RANGE_1MONTH, 4025 SCP.SCM0001_GET_SCP_PERIOD, 4638 SCP.SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX) | 현행 기능 제외 |

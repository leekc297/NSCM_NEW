=== FILE: business_analysis.md ===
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

=== FILE: screen_design.md ===
# SCP0009 Shipment Plan FG 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0009 |
| 화면명 | Shipment Plan FG |
| AS-IS 클래스 | SCP0009_Shipment_Plan_FG (cs 4749줄, Designer.cs 2005줄) |
| 메뉴 위치 | 확인 필요 |
| 시트 | Shipment Request, Pegging Info, Plan Problem |
| Grid 구성 방식 | HYBRID: META(프레임워크) + DB루프(코드) (+코드 표시/라벨 변경) |
| 컨트롤 | 75개 (화면 표시 대상 36개는 §3) |
| 이벤트 배선 | 23건 |

## 2. 화면 레이아웃

### 2-1. 분할 트리

controls.csv parent 체인 기준임. splitContainer1, splitContainer2 의 Orientation, SplitterDistance, Size 는 props.csv 잘림 구간에 있어 분할 방향과 비율(%) 확인 필요.

```
SCP0009_Shipment_Plan_FG (this)
├─ usrConditionPanel1        Dock Top, 1453x97, UsrPanelType HidePanel
│   └─ usrLayoutControl2     Dock Fill, 1453x97
│       └─ layoutControlGroup2 (1453x99)  조회조건 + 버튼 26개
├─ splitContainer1           Orientation 확인 필요, SplitterDistance 확인 필요
│   ├─ Panel1
│   │   └─ spdMain / spdMain_Sheet1                 [Shipment Request]
│   └─ Panel2
│       └─ splitContainer2   Orientation 확인 필요, SplitterDistance 확인 필요
│           ├─ Panel1
│           │   └─ spdPeggingInfo / spdPeggingInfo_Sheet1   [Pegging Info]
│           └─ Panel2
│               ├─ usrCheckBox1
│               └─ spdPlanProblem / spdPlanProblem_Sheet1   [Plan Problem]
└─ usrButton1                parent 없음, 75x23. 화면 표시 여부 확인 필요
```

### 2-2. 텍스트 와이어프레임

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ 조회조건 (usrConditionPanel1, 높이 97)                                        │
│ Division* [cboDivision] Operation Group* [cboBizType] Plan-date* [cboPlanDate]│
│ Plan-type* [cboPlanType] Seq* [cboPlanSeq] Bucket [cboBucketType] [ ]Sum      │
│ Project [txtProject][btnProject] Model [txtItem_Id][btnItem_Id]               │
│ Electrode [clbElecType] [clbTeam] [clbCustomer] [clbFromSite] [clbToSite]     │
│ [dCalendar] [W][W26][W52] [ ]ALL [btnMeasure][btnColumn] [New][Fix][Unfix]    │
├──────────────────────────────────────────────────────────────────────────────┤
│ Shipment Request (spdMain)                       splitContainer1.Panel1       │
├──────────────────────────────────────────────────────────────────────────────┤
│ Pegging Info (spdPeggingInfo)     │ [usrCheckBox1]                            │
│ splitContainer2.Panel1            │ Plan Problem (spdPlanProblem)             │
│                                   │ splitContainer2.Panel2                    │
└──────────────────────────────────────────────────────────────────────────────┘
```

조회조건 행 배치와 순서는 LayoutControlItem 위치값 미확인으로 확인 필요. 하단 좌우 배치는 splitContainer2 Orientation 확인 뒤 확정함.

## 3. 컨트롤 명세

라벨은 props.csv Text 원문임. 초기값은 Fact Pack 에 없어 확인 필요로 적음.

| 컨트롤명 | 타입 | 라벨 | 크기 | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | 1453x97 | HidePanel | - | 없음 | 공통 조회조건 패널 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 1453x97 | - | - | 없음 | 조회조건 그리드 레이아웃 |
| cboDivision | UsrCombo | Division* | 136x20 | 확인 필요 | Y | CboDivision_SelectedIndexChanged | 단일 선택 콤보 |
| cboBizType | UsrCombo | Operation Group* | 77x20 | 확인 필요 | Y | CboBizType_SelectedIndexChanged | 단일 선택 콤보 |
| cboPlanDate | UsrCombo | Plan-date* | 126x20 | 확인 필요 | Y | CboPlanDate_SelectedIndexChanged | 단일 선택 콤보 |
| cboPlanType | UsrCombo | Plan-type* | 117x20 | 확인 필요 | Y | CboPlanType_SelectedIndexChanged | 단일 선택 콤보 |
| cboPlanSeq | UsrCombo | Seq* | 138x20 | 확인 필요 | Y | CboPlanSeq_SelectedIndexChanged | 단일 선택 콤보 |
| cboBucketType | UsrCombo | Bucket | 82x20 | 확인 필요 | N | cboBucketType_SelectedIndexChanged | 단일 선택 콤보 (DAILY, WEEKLY, MONTHLY) |
| txtProject | UsrMultiLineEditor | Project | 100x21 | 빈 값 확인 필요 | N | 없음 | 다건 입력 텍스트 |
| btnProject | UsrButton | 없음 | 39x25 | - | - | BtnProject_Click | 팝업 호출 아이콘 버튼 |
| txtItem_Id | UsrMultiLineEditor | Model | 100x21 | 빈 값 확인 필요 | N | 없음 | 다건 입력 텍스트 |
| btnItem_Id | UsrButton | 없음 | 39x25 | - | - | BtnItem_Id_Click | 팝업 호출 아이콘 버튼 |
| clbElecType | UsrCheckedList | Electrode | 114x21 | 확인 필요 | N | 없음 | 다중 선택 콤보 |
| clbTeam | UsrCheckedList2 | 확인 필요 | 100x21 | 확인 필요 | 확인 필요 | clbTeam_SelectedIndexChanged | 다중 선택 콤보 |
| clbCustomer | UsrCheckedList2 | 확인 필요 | 311x21 | 확인 필요 | 확인 필요 | 없음 | 다중 선택 콤보 |
| clbFromSite | UsrCheckedList2 | 확인 필요 | 221x21 | 확인 필요 | 확인 필요 | 없음 | 다중 선택 콤보 |
| clbToSite | UsrCheckedList2 | 확인 필요 (항목 lblToSite) | 101x21 | 확인 필요 | 확인 필요 | 없음 | 다중 선택 콤보 |
| dCalendar | UsrDateRangePicker3 | 확인 필요 | 210x22 | GetDayRange 결과 | 확인 필요 | 없음 | 기간 선택 |
| btnWLast | UsrButton | W | 56x21 | - | - | BtnWLast_Click | 기간 단축 버튼 |
| btnW26 | UsrButton | W26 | 56x21 | - | - | BtnW26_Click | 기간 단축 버튼 |
| btnW52 | UsrButton | W52 | 56x21 | - | - | BtnW52_Click | 기간 단축 버튼 |
| chkAll | UsrCheckBox | ALL | 56x25 | 확인 필요 | N | 없음 (cboBucketType_SelectedIndexChanged 안에서 값 참조) | 체크박스 |
| chkSum | UsrCheckBox | Sum | 42x20 | 확인 필요 | N | chkSum_CheckedChanged | 체크박스 |
| btnMeasure | UsrButton | 없음 | 39x25 | - | - | btnMeasure_Click | Measure 선택 버튼 |
| btnColumn | UsrButton | 항목 Text "layoutControlItem2" | 40x25 | - | - | BtnColumn_Click | 컬럼 설정 버튼 |
| btnNew | UsrButton | New | 98x21 | - | - | BtnNew_Click | 버튼 |
| btnFix | UsrButton | Fix | 98x21 | Set_FixButtonEnabled 결과 | - | BtnFix_Click | 버튼 |
| btnUnfix | UsrButton | Unfix | 98x21 | 확인 필요 | - | BtnUnfix_Click | 버튼 |
| usrButton1 | UsrButton | 확인 필요 | 75x23 | - | - | 없음 | 부모 없음. 전환 대상 여부 확인 필요 |
| spdMain | FpSpread | 시트 Shipment Request | 확인 필요 | 헤더 3행 | - | SpdMain_CellDoubleClick, SpdMain_CellClick, SpdMain_TopChange, SpdMain_KeyUp | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | Shipment Request | - | - | - | 없음 | FlexGrid 컬럼 정의 |
| spdPeggingInfo | FpSpread | 시트 Pegging Info | 확인 필요 | 헤더 1행 | - | 없음 | Wijmo FlexGrid (읽기) |
| spdPeggingInfo_Sheet1 | SheetView | Pegging Info | - | - | - | 없음 | FlexGrid 컬럼 정의 |
| usrCheckBox1 | UsrCheckBox | 확인 필요 | 확인 필요 | 확인 필요 | - | 없음 | 체크박스. 용도 확인 필요 |
| spdPlanProblem | FpSpread | 시트 Plan Problem | 확인 필요 | 헤더 1행 | - | 없음 | Wijmo FlexGrid (읽기) |
| spdPlanProblem_Sheet1 | SheetView | Plan Problem | - | - | - | 없음 | FlexGrid 컬럼 정의 |

화면 공통 버튼 FindButton(조회), SaveButton(저장)은 프레임워크 버튼임. EditButton:1278 에서 GetSheetInfo 호출함.

## 4. 그리드 명세

AddSheet 인자: Shipment Request (3, 1, 35), Pegging Info (1, 1, 50), Plan Problem (1, 1, 35). 인자 의미 확인 필요. 메타 컬럼은 SpreadInfo.SetSheetHeaderColumn 이 SCM_MST_SHEET_COLUMNS 에서 읽음(InitSpread_2:662, 726, 745). 컬럼 타입(CELL_CONTROL_OBJECT_TYPE_CODE)과 표 순서(SORT_ORDER)는 메타 값 미확인으로 확인 필요.

### 4-1. Shipment Request (spdMain, 헤더 3행)

메타 44행 중 숨김 14행, 표시 대상 30행.

| 컬럼 | 헤더 | 타입 | 출처 | 40 | 81 계열, 82 | EE 계열 | 편집 |
|---|---|---|---|---|---|---|---|
| DIVISION_ID | Division | 확인 필요 | META 필수 | 표시 | 표시 | 표시 | 확인 필요 |
| biz_type_name | Operation Group | 확인 필요 | META 필수 | 표시 | 표시 | 표시 | 확인 필요 |
| item_id | Model | 확인 필요 | META 필수 | 표시 | 표시 | 표시 | 확인 필요 |
| nick_name | Nick Name | 확인 필요 | META 필수 | 표시 | 표시 | 표시 | 확인 필요 |
| to_site_name | To Site | 확인 필요 | META 필수 | 표시 | 표시 | 표시 | 확인 필요 |
| boh | BOH (To Site) | 확인 필요 | META 필수 | 표시 | 표시 | 표시 | 확인 필요 |
| ELECTRODE_TYPE | Electrode Type | 확인 필요 | META 필수 + 코드 687, 693 | 숨김 | 숨김 | 표시 | 확인 필요 |
| ORIGIN_TO_DIVISION_ID | Origin To Div | 확인 필요 | META 필수 + 코드 686, 692 | 숨김 | 숨김 | 표시 | 확인 필요 |
| EXTRA_SPEC | Extra Spec | 확인 필요 | META 필수 + 코드 697 | 표시 | 숨김 | 숨김 | 확인 필요 |
| ORIGIN_FROM_DIVISION_ID | Origin From Div | 확인 필요 | META 기본 + 코드 688, 694 | 숨김 | 숨김 | 표시 | 확인 필요 |
| product_group | Product Group | 확인 필요 | META 기본 + 코드 701, 713 | 표시 | 숨김 | 숨김 | 확인 필요 |
| cell_model | Cell Model | 확인 필요 | META 기본 + 코드 702, 714 | 표시 | 숨김 | 숨김 | 확인 필요 |
| cell_pack_count | Cell Pack Count | 확인 필요 | META 기본 + 코드 703, 715 | 표시 | 숨김 | 숨김 | 확인 필요 |
| application | Application | 확인 필요 | META 기본 + 코드 704, 716 | 표시 | 숨김 | 숨김 | 확인 필요 |
| min_capacity | Min Capacity | 확인 필요 | META 기본 + 코드 705, 717 | 표시 | 숨김 | 숨김 | 확인 필요 |
| soldto_customer | Sold Customer | 확인 필요 | META 기본 + 코드 706, 718 | 표시 | 숨김 | 숨김 | 확인 필요 |
| model_spec | Model Spec | 확인 필요 | META 기본 + 코드 707, 719 | 표시 | 숨김 | 숨김 | 확인 필요 |
| model_version | Model Version | 확인 필요 | META 기본 + 코드 708, 720 | 표시 | 숨김 | 숨김 | 확인 필요 |
| spec_version | Spec && Version | 확인 필요 | META 기본 + 코드 709, 721 | 표시 | 숨김 | 숨김 | 확인 필요 |
| DEPT_NAME_KO | Team | 확인 필요 | META 기본 | 표시 | 표시 | 표시 | 확인 필요 |
| ENERGY | Energy kWh | 확인 필요 | META 기본 | 표시 | 표시 | 표시 | 확인 필요 |
| from_site_name | From Site | 확인 필요 | META 기본, Bold(666) | 표시 | 표시 | 표시 | 확인 필요 |
| incoterms | Incoterms | 확인 필요 | META 기본 | 표시 | 표시 | 표시 | 확인 필요 |
| ITEM_TYPE | Item Type | 확인 필요 | META 기본 | 표시 | 표시 | 표시 | 확인 필요 |
| lt_day | L/T(Day) | 확인 필요 | META 기본 | 표시 | 표시 | 표시 | 확인 필요 |
| measure_label | Measure | 확인 필요 | META 기본 | 표시 | 표시 | 표시 | 확인 필요 |
| project_code | Project Code | 확인 필요 | META 기본 | 표시 | 표시 | 표시 | 확인 필요 |
| PROJECT_NAME | Project | 확인 필요 | META 기본 | 표시 | 표시 | 표시 | 확인 필요 |
| PROJECT_OWNER | Project Owner | 확인 필요 | META 기본 | 표시 | 표시 | 표시 | 확인 필요 |
| transport_mode | Trans Mode | 확인 필요 | META 기본, Bold(667) | 표시 | 표시 | 표시 | 확인 필요 |
| 표시 합계 | | | | 27 | 17 | 20 | |

메타 숨김 14개: biz_type, BOD_FROM_YYYYMMDD, bod_id, BOD_TO_YYYYMMDD, from_site, KEY_IDX, measure, measure_order_no, plan_start_yyyymmdd, plan_type, seq, SHIP_FROZEN, to_site, to_yyyymmdd.

날짜 컬럼 (HARDCODED, DB 루프):

| 항목 | 규칙 |
|---|---|
| 출처 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 결과 COLUMN_NAME, COLUMN_LABEL_NAME, DAY_CODE, LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME |
| "B_" 포함 컬럼 | AddTextColumn, 폭 0, 숨김 |
| 그 외 | AddNumColumn, 폭 70 |
| 헤더 0행 | LARGE_CLASS_LABEL_NAME 병합, 시작 칸 "SUM" |
| 헤더 1행 | SMALL_CLASS_LABEL_NAME 병합, "SUM" |
| 헤더 2행 | COLUMN_LABEL_NAME |
| 글자색 | DAY_CODE SAT 파랑, SUN 빨강 |
| Bucket 표시 | 컬럼 Tag 접두어 D_, W_, M_ 와 cboBucketType, chkSum 값으로 전환 (업무분석서 R10~R12) |
| 편집 | GetIsEditable(is_editable, PLAN_STATUS, confirm_yn) 기준. 셀 단위 규칙 확인 필요 |
| Fix 셀 색 | Set_FixCellColor 가 yyyymmdd 기준으로 지정. 색 값 확인 필요 |

### 4-2. Pegging Info (spdPeggingInfo, 헤더 1행)

메타 24행 중 숨김 2행(PROBLEM_TYPE, REQUIRED_QTY), 표시 대상 22행. 편집 컬럼 없음 확인 필요.

| 컬럼 | 헤더 | 타입 | 출처 | 40, 81 계열, 82 | EE 계열 |
|---|---|---|---|---|---|
| DIVISION_ID | Division | 확인 필요 | META | 표시 | 표시 |
| biz_type_name | Operation Group | 확인 필요 | META | 표시 | 표시 |
| OPERATION_GROUP | Operation Group | 확인 필요 | META | 표시 | 표시 |
| item_id | Model | 확인 필요 | META | 표시 | 표시 |
| FROM_SITE | From Site | 확인 필요 | META | 표시 | 표시 |
| to_site | To Site | 확인 필요 | META | 표시 | 표시 |
| ELECTRODE_TYPE | Electrode Type | 확인 필요 | META + 코드 731, 737 | 숨김 | 표시 |
| ORIGIN_FROM_DIVISION_ID | Origin From Div | 확인 필요 | META + 코드 732, 738 | 숨김 | 표시 |
| ORIGIN_TO_DIVISION_ID | Origin To Div | 확인 필요 | META + 코드 733, 739 | 숨김 | 표시 |
| problem_seq | Problem Seq | 확인 필요 | META | 표시 | 표시 |
| ENG_PROBLEM_TYPE | Problem Type | 확인 필요 | META | 표시 | 표시 |
| ENG_PROBLEM_DESC | Problem Desc | 확인 필요 | META | 표시 | 표시 |
| problem_qty | Problem Qty | 확인 필요 | META | 표시 | 표시 |
| PEGGING_OPERATION | Pegging Operation | 확인 필요 | META | 표시 | 표시 |
| STOCK_PLAN_LOT_ID | Stock Plan Lot Id | 확인 필요 | META | 표시 | 표시 |
| PLANNED_QTY | Planned Qty | 확인 필요 | META | 표시 | 표시 |
| PLAN_START_DATE | Start Date | 확인 필요 | META | 표시 | 표시 |
| PLAN_END_DATE | End Date | 확인 필요 | META | 표시 | 표시 |
| DUE_DATE | Due Date | 확인 필요 | META | 표시 | 표시 |
| LPST | LPST | 확인 필요 | META | 표시 | 표시 |
| REQUEST_TIME | Request Date | 확인 필요 | META | 표시 | 표시 |
| RESPONSE_TIME | Response Date | 확인 필요 | META | 표시 | 표시 |
| 표시 합계 | | | | 19 | 22 |

### 4-3. Plan Problem (spdPlanProblem, 헤더 1행)

메타 12행. 14개 division 12컬럼, division 차이 없음. 편집 컬럼 없음 확인 필요.

| 컬럼 | 헤더 | 타입 | 출처 |
|---|---|---|---|
| nick_name | Nick Name | 확인 필요 | META |
| to_site_name | To Site | 확인 필요 | META |
| boh | BOH (To Site) | 확인 필요 | META |
| ELECTRODE_TYPE | Electrode Type | 확인 필요 | META |
| ORIGIN_TO_DIVISION_ID | Origin To Div | 확인 필요 | META |
| EXTRA_SPEC | Extra Spec | 확인 필요 | META |
| problem_seq | Problem Seq | 확인 필요 | META |
| ENG_PROBLEM_TYPE | Problem Type | 확인 필요 | META |
| ENG_PROBLEM_DESC | Problem Desc | 확인 필요 | META |
| problem_qty | Problem Qty | 확인 필요 | META |
| REQUEST_TIME | Request Date | 확인 필요 | META |
| RESPONSE_TIME | Response Date | 확인 필요 | META |

grid_effective 에 Pegging Info 10건, Plan Problem 10건이 메타 행 없이 CODE_ONLY_CHANGE 로 잡힘. 코드 분기가 Shipment Request 조건 안에 있어 실제 대상 시트 확인 필요.

## 5. 액션 명세

| 트리거 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 열기 | Form_Load | InitControls, GetBucketType, GetLastRange, GetDayRange, CreateSpread, InitSpread_2, GetSpdTitle | `biz:CommonData.CommonDataList` [code=LookupCommon] 2회, `DM.DM0003_GET_BUCKET_TYPE_CODE`, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 콤보, cboBucketType, dCalendar, 시트 3개 |
| 조회 버튼 | FindButton | FindData_Main, InitSpread_2 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, `SCP.SCP0009_GET_SHIPMENT_PLAN_FG`, `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL` | spdMain (Shipment Request) |
| 저장 버튼 | SaveButton | SaveData_Main, Get_IsSaveYn, SCM_SYS_LOG_BATCH, FindData_Main | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFGWeekly], `SCP\Analysis\SCP0009_Shipment_Plan_FG#SaveShipmentPlanFGWeekly`, `SCP.PR_SCM_SYS_LOG_BATCH`, 조회 SP 재호출 | 저장 뒤 spdMain 재조회 |
| btnFix 클릭 | BtnFix_Click | Get_IsSaveYn, SaveData_FixInfo, SCM_SYS_LOG_BATCH, FindData_Main | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFGFix], `SCP\Analysis\SCP0009_Shipment_Plan_FG#SaveShipmentPlanFGFix`, `SCP.PR_SCM_SYS_LOG_BATCH`, 조회 SP 재호출 | spdMain 재조회, Fix 셀 색 |
| btnUnfix 클릭 | BtnUnfix_Click | BtnFix_Click 과 같은 경로 | BtnFix_Click 과 같음 | spdMain 재조회 |
| btnNew 클릭 | BtnNew_Click | Get_IsSaveYn, FindData_Main. GetCheckedListValue(1122) 호출 | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, `SCP.SCP0009_GET_SHIPMENT_PLAN_FG`, `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | spdMain |
| spdMain 더블클릭 | SpdMain_CellDoubleClick | FindData_PeggingInfo, FindData_PlanProblem, InitSpread_2 | `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING`, `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | spdPeggingInfo (Pegging Info), spdPlanProblem (Plan Problem) |
| spdMain 클릭 | SpdMain_CellClick | 확인 필요 | 없음 | 확인 필요 |
| spdMain 스크롤 | SpdMain_TopChange | 확인 필요 | 없음 | 확인 필요 |
| spdMain 키 입력 | SpdMain_KeyUp | 확인 필요 | 없음 | 확인 필요 |
| cboBucketType 변경 | cboBucketType_SelectedIndexChanged | InitSpread_2. chkAll 체크 시 SetSpreadColumn(4071) | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | spdMain 날짜 컬럼 재구성, D_, W_, M_ 표시 |
| chkSum 변경 | chkSum_CheckedChanged | SetSpreadColumn(4082) | 없음 | M_, W_ 컬럼 표시 |
| btnMeasure 클릭 | btnMeasure_Click | InitSpread_2 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 시트 재구성. Measure 선택 팝업 여부 확인 필요 |
| btnColumn 클릭 | BtnColumn_Click | InitSpread_2 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 시트 재구성. 컬럼 설정 팝업 여부 확인 필요 |
| btnW26 클릭 | BtnW26_Click | GetDayRange | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | dCalendar |
| btnW52 클릭 | BtnW52_Click | GetDayRange | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | dCalendar |
| btnWLast 클릭 | BtnWLast_Click | GetDayRange | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | dCalendar |
| cboDivision 변경 | CboDivision_SelectedIndexChanged | SetChangedControl, GetLastRange | `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | 기간. 다른 콤보 재구성 여부 확인 필요 |
| cboBizType 변경 | CboBizType_SelectedIndexChanged | 확인 필요 | 없음 | 확인 필요 |
| cboPlanDate 변경 | CboPlanDate_SelectedIndexChanged | GetDayRange | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | dCalendar |
| cboPlanType 변경 | CboPlanType_SelectedIndexChanged | 확인 필요 | 없음 | 확인 필요 |
| cboPlanSeq 변경 | CboPlanSeq_SelectedIndexChanged | 확인 필요 | 없음 | 확인 필요 |
| clbTeam 변경 | clbTeam_SelectedIndexChanged | NowGroupID 사용 | `biz:CommonData.CommonDataList` [code=EndCustomerByDivision40], [code=SiteByEndCustomer40] | clbCustomer, clbFromSite, clbToSite 확인 필요 |
| btnProject 클릭 | BtnProject_Click | 확인 필요 | 없음 | txtProject 확인 필요 |
| btnItem_Id 클릭 | BtnItem_Id_Click | 확인 필요 | 없음 | txtItem_Id 확인 필요 |

## 6. 검증·메시지

| 번호 | 검증 | 근거 | 메시지 |
|---|---|---|---|
| V1 | 필수 조회조건 5개(cboDivision, cboBizType, cboPlanDate, cboPlanType, cboPlanSeq) | 라벨 '*' | 원문 확인 필요 |
| V2 | 저장 가능 판정 | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` | 원문 확인 필요 |
| V3 | 편집 가능 판정 | GetIsEditable | 원문 확인 필요 |
| V4 | 저장 결과 | result_code, result_cnt, err_message | err_message 표시 여부 확인 필요 |

## 7. 권한

| 구분 | 사실 |
|---|---|
| C, U | SaveButton(주간 저장), BtnFix_Click, BtnUnfix_Click |
| R | FindButton, SpdMain_CellDoubleClick |
| D | 화면 삭제 버튼 없음. 저장 SP 2종 안 DELETE:A 있음 |
| 메뉴 권한 | TB_FX_GroupMenuAuth 13행. 그룹별 값 확인 필요 |
| 그룹 기준 데이터 | NowGroupID (InitControls, RefreshTeam, clbTeam_SelectedIndexChanged) |
| 편집 버튼 | EditButton:1278 GetSheetInfo. 권한 연결 확인 필요 |

## 8. To-Be 전환 메모

| 항목 | AS-IS | To-Be |
|---|---|---|
| 그리드 | FarPoint FpSpread 3개 | Wijmo FlexGrid 3개 |
| 3행 헤더 병합 | InitSpreadDateColumn 914~942 | FlexGrid columnHeaders 3행, allowMerging ColumnHeaders |
| 날짜 컬럼 | 3SPAN 결과 루프로 AddNumColumn | 3SPAN 응답으로 컬럼 배열 생성. "B_" 컬럼 visible false |
| Bucket 표시 | SetSpreadColumn Tag 접두어 | 컬럼 binding 접두어 D_, W_, M_ 로 visible 전환. 서버 호출 없음 |
| division 컬럼 숨김 | InitSpread_2 코드 분기 | 메타 DIVISION_ID 행으로 옮길지 FE 분기로 둘지 결정 필요 |
| 저장 전달 | GeneralRunProcedureCustomTable 로 DataTable 전달 | 행 배열 전달 방식(GTT 적재 또는 반복 호출) 결정 필요 |
| SP 변환 | STRING_SPLIT, #임시 테이블, 동적 SQL, FN_SCM_SPLIT, SCM_ARR_SPL_VAL | Oracle 19c: 분리 함수 대체, GTT 또는 WITH 절, EXECUTE IMMEDIATE 또는 SYS_REFCURSOR |
| 로그 | PR_SCM_SYS_LOG_BATCH, PR_SCM_SYS_LOG_BATCH_CALL_TRAN | 같은 이름 Oracle 프로시저 존재 여부 확인 필요 |
| 하단 분할 | splitContainer1, splitContainer2 | 분할 방향, 비율 확인 뒤 Splitter 구성 |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | splitContainer1, splitContainer2 Orientation, SplitterDistance, Size |
| 2 | clbTeam, clbCustomer, clbFromSite, clbToSite, dCalendar, usrCheckBox1, usrButton1 라벨 원문 |
| 3 | 조회조건 컨트롤 초기값과 배치 순서 |
| 4 | 메타 컬럼 타입, 표 순서, 편집 가능 컬럼 |
| 5 | 엔드포인트 없는 핸들러 8개 동작 |
| 6 | 검증 메시지 원문 |
| 7 | FindData_Main 조회 SP 분기 조건 |

=== FILE: unit_test.md ===
# SCP0009 Shipment Plan FG 단위테스트

사전 공통: 사내 DB(ZIOUI1)에 SCP0009 메타(SCM_MST_SHEET_COLUMNS, SCM_MST_SHEET_MEASURE 10행) 적재됨. 주석 처리 호출 9건은 대상 아님.

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0009-001 | 초기화 | 로그인 완료 | 화면 열기 | 없음 | cboDivision, cboBizType 등 공통 콤보 값 채움 | Form_Load, `biz:CommonData.CommonDataList` [code=LookupCommon] 2회 |
| TC-SCP0009-002 | 초기화 | 001 과 같음 | 화면 열기 뒤 cboBucketType 목록 확인 | 없음 | DAILY, WEEKLY, MONTHLY 항목 표시 | Form_Load, `DM.DM0003_GET_BUCKET_TYPE_CODE`, DM0003_GET_BUCKET_TYPE_CODE |
| TC-SCP0009-003 | 초기화 | 001 과 같음 | 화면 열기 뒤 dCalendar 기간 확인 | 없음 | SCM0001 2종 결과 기간 표시 | Form_Load, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, SCM0001_GET_SCP_DAILY_PLAN_PERIOD, SCM0001_GET_SCP_DAY_PERIOD |
| TC-SCP0009-004 | 초기화 | 001 과 같음 | 화면 열기 뒤 시트 영역 확인 | 없음 | spdMain(Shipment Request, 헤더 3행), spdPeggingInfo(Pegging Info, 헤더 1행), spdPlanProblem(Plan Problem, 헤더 1행) 생성 | Form_Load, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, SCP0009_GET_SHEET_CALENDAR_3SPAN, Shipment Request, Pegging Info, Plan Problem |
| TC-SCP0009-005 | 조회 | 필수 조건 5개 선택 | 조회 버튼 클릭 | cboDivision=81, cboBucketType=DAILY | spdMain 에 Measure 행별 날짜 수량 표시 | FindButton, `SCP.SCP0009_GET_SHIPMENT_PLAN_FG`, SCP0009_GET_SHIPMENT_PLAN_FG |
| TC-SCP0009-006 | 조회 | FindData_Main 1486 분기 조건 확정 | 분기 조건을 만족하는 값으로 조회 버튼 클릭 | 분기 조건 확인 필요 | TITLE_PARAL 결과로 spdMain 표시 | FindButton, `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL`, SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL |
| TC-SCP0009-007 | 조회 | 데이터 없는 조건 준비 | 조회 버튼 클릭 | txtItem_Id=존재하지 않는 모델 | spdMain 0행. 오류 없음. 안내 메시지 원문 확인 필요 | FindButton, `SCP.SCP0009_GET_SHIPMENT_PLAN_FG` |
| TC-SCP0009-008 | 조회 | cboPlanSeq 미선택 | 조회 버튼 클릭 | cboPlanSeq 빈 값 | 조회 SP 미호출, 필수 메시지 표시. 메시지 원문 확인 필요 | FindButton |
| TC-SCP0009-009 | 조회 | 조회 SP 오류 상황 준비 | 조회 버튼 클릭 | 잘못된 cboPlanDate 값 | 오류 메시지 표시, spdMain 이전 상태 유지 여부 확인 | FindButton, `SCP.SCP0009_GET_SHIPMENT_PLAN_FG` |
| TC-SCP0009-010 | 저장 | 005 조회 완료, 편집 가능 셀 존재 | spdMain 날짜 수량 셀 수정 뒤 저장 버튼 클릭 | 수량 1건 변경 | SCP_ANL_SHIPMENT_PLAN_FG 반영, SCM_SYS_LOG_BATCH 1행 이상 추가, spdMain 재조회 | SaveButton, `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFGWeekly], `SCP\Analysis\SCP0009_Shipment_Plan_FG#SaveShipmentPlanFGWeekly`, SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_WEEKLY, SCP0013_GET_PLAN_TYPE_SAVE_YN |
| TC-SCP0009-011 | 저장 | 010 과 같음 | 저장 뒤 로그 테이블 조회 | 없음 | SCM_SYS_LOG_BATCH 에 저장 시각 행 존재 | SaveButton, `SCP.PR_SCM_SYS_LOG_BATCH`, PR_SCM_SYS_LOG_BATCH |
| TC-SCP0009-012 | 저장 | SCP0013 저장 불가 판정 Plan 준비 | 저장 버튼 클릭 | 저장 불가 cboPlanType | 저장 SP 미호출. 메시지 원문 확인 필요 | SaveButton, `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` |
| TC-SCP0009-013 | 저장 | 저장 SP 오류 응답 준비 | 저장 버튼 클릭 | result_code 오류 값 | err_message 표시, 재조회 여부 확인 | SaveButton, `SCP\Analysis\SCP0009_Shipment_Plan_FG#SaveShipmentPlanFGWeekly` |
| TC-SCP0009-014 | 저장 | 변경 셀 없음 | 저장 버튼 클릭 | 없음 | 저장 SP 미호출 여부 확인. 메시지 원문 확인 필요 | SaveButton |
| TC-SCP0009-015 | 저장 | 005 조회 완료, btnFix 활성 | spdMain 날짜 셀 선택 뒤 btnFix 클릭 | 셀 1건 | SCP_ANL_SHIPMENT_PLAN_FIX, SCP_ANL_SHIPMENT_PLAN_FIX_H 반영, Fix 셀 색 표시 | BtnFix_Click, `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFGFix], `SCP\Analysis\SCP0009_Shipment_Plan_FG#SaveShipmentPlanFGFix`, `SCP.PR_SCM_SYS_LOG_BATCH`, SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX_DATASET |
| TC-SCP0009-016 | 저장 | 015 Fix 셀 존재 | Fix 셀 선택 뒤 btnUnfix 클릭 | 셀 1건 | Fix 해제 반영, spdMain 재조회, 셀 색 해제 | BtnUnfix_Click, `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFGFix], `SCP\Analysis\SCP0009_Shipment_Plan_FG#SaveShipmentPlanFGFix` |
| TC-SCP0009-017 | 저장 | Fix SP 오류 응답 준비 | btnFix 클릭 | result_code 오류 값 | err_message 표시 | BtnFix_Click, `SCP\Analysis\SCP0009_Shipment_Plan_FG#SaveShipmentPlanFGFix` |
| TC-SCP0009-018 | 이벤트 | 필수 조건 5개 선택 | btnNew 클릭 | 없음 | SCP0013 호출 뒤 spdMain 재조회 | BtnNew_Click, `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, `SCP.SCP0009_GET_SHIPMENT_PLAN_FG` |
| TC-SCP0009-019 | 이벤트 | 005 조회 완료 | spdMain 계획 행 더블클릭 | 행 1건 | spdPeggingInfo(Pegging Info), spdPlanProblem(Plan Problem) 채움 | SpdMain_CellDoubleClick, `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING`, `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM`, SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING, SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM, Pegging Info, Plan Problem |
| TC-SCP0009-020 | 이벤트 | Problem 데이터 없는 행 준비 | spdMain 행 더블클릭 | 행 1건 | spdPeggingInfo, spdPlanProblem 0행. 오류 없음 | SpdMain_CellDoubleClick, `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM` |
| TC-SCP0009-021 | 이벤트 | 005 조회 완료 | spdMain 셀 클릭 | 셀 1건 | 동작 확인 필요 | SpdMain_CellClick |
| TC-SCP0009-022 | 이벤트 | 005 조회 완료, 행 100건 이상 | spdMain 세로 스크롤 | 없음 | 동작 확인 필요 | SpdMain_TopChange |
| TC-SCP0009-023 | 이벤트 | 005 조회 완료 | spdMain 셀 선택 뒤 키 입력 | 숫자 키 | 동작 확인 필요 | SpdMain_KeyUp |
| TC-SCP0009-024 | 그리드 | 005 조회 완료 | cboBucketType 을 DAILY 로 변경 | chkSum 해제 | D_ 컬럼 표시, M_ 컬럼 숨김. W_ 최종 표시 확인 필요 | cboBucketType_SelectedIndexChanged, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0009-025 | 그리드 | 005 조회 완료 | cboBucketType 을 WEEKLY 로 변경 | chkSum 체크 | D_ 숨김, W_ 표시, M_ 표시 | cboBucketType_SelectedIndexChanged |
| TC-SCP0009-026 | 그리드 | 005 조회 완료 | cboBucketType 을 MONTHLY 로 변경 | 없음 | D_, W_ 숨김, 그 외 표시 | cboBucketType_SelectedIndexChanged |
| TC-SCP0009-027 | 그리드 | cboBucketType=WEEKLY | chkSum 체크 해제 | chkSum 해제 | M_ 컬럼 숨김. 서버 호출 없음 | chkSum_CheckedChanged |
| TC-SCP0009-028 | 이벤트 | 화면 열기 완료 | btnMeasure 클릭 | 없음 | 3SPAN 호출, 시트 재구성 | btnMeasure_Click, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0009-029 | 이벤트 | 화면 열기 완료 | btnColumn 클릭 | 없음 | 3SPAN 호출, 시트 재구성 | BtnColumn_Click, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0009-030 | 이벤트 | 화면 열기 완료 | btnW26 클릭 | 없음 | dCalendar 기간 변경. 기간 값 확인 필요 | BtnW26_Click, `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| TC-SCP0009-031 | 이벤트 | 화면 열기 완료 | btnW52 클릭 | 없음 | dCalendar 기간 변경. 기간 값 확인 필요 | BtnW52_Click, `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| TC-SCP0009-032 | 이벤트 | 화면 열기 완료 | btnWLast 클릭 | 없음 | dCalendar 기간 변경. 기간 값 확인 필요 | BtnWLast_Click, `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| TC-SCP0009-033 | 이벤트 | 화면 열기 완료 | cboDivision 변경 | 81 → EE | 기간 재설정 | CboDivision_SelectedIndexChanged, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` |
| TC-SCP0009-034 | 이벤트 | 화면 열기 완료 | cboPlanDate 변경 | 다른 Plan-date | dCalendar 재설정 | CboPlanDate_SelectedIndexChanged, `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| TC-SCP0009-035 | 이벤트 | 화면 열기 완료 | cboBizType 변경 | 다른 Operation Group | 동작 확인 필요 | CboBizType_SelectedIndexChanged |
| TC-SCP0009-036 | 이벤트 | 화면 열기 완료 | cboPlanType 변경 | 다른 Plan-type | 동작 확인 필요 | CboPlanType_SelectedIndexChanged |
| TC-SCP0009-037 | 이벤트 | 화면 열기 완료 | cboPlanSeq 변경 | 다른 Seq | 동작 확인 필요 | CboPlanSeq_SelectedIndexChanged |
| TC-SCP0009-038 | 이벤트 | cboDivision=40 | clbTeam 항목 체크 | Team 1건 | clbCustomer, clbFromSite, clbToSite 목록 재구성. 대상 확인 필요 | clbTeam_SelectedIndexChanged, `biz:CommonData.CommonDataList` [code=EndCustomerByDivision40], [code=SiteByEndCustomer40] |
| TC-SCP0009-039 | 이벤트 | 화면 열기 완료 | btnProject 클릭 | 없음 | 동작 확인 필요 | BtnProject_Click |
| TC-SCP0009-040 | 이벤트 | 화면 열기 완료 | btnItem_Id 클릭 | 없음 | 동작 확인 필요 | BtnItem_Id_Click |
| TC-SCP0009-041 | division | 필수 조건 선택 | 조회 버튼 클릭 | cboDivision=40 | Shipment Request 표시 컬럼 27개. EXTRA_SPEC, product_group 외 8개 표시, ELECTRODE_TYPE, ORIGIN_TO_DIVISION_ID, ORIGIN_FROM_DIVISION_ID 숨김 | FindButton, InitSpread_2, Shipment Request |
| TC-SCP0009-042 | division | 필수 조건 선택 | 조회 버튼 클릭 | cboDivision=81 | Shipment Request 표시 컬럼 17개 | FindButton, Shipment Request |
| TC-SCP0009-043 | division | 필수 조건 선택 | 조회 버튼 클릭 | cboDivision=82 | Shipment Request 표시 컬럼 17개 | FindButton, Shipment Request |
| TC-SCP0009-044 | division | 필수 조건 선택 | 조회 버튼 클릭 | cboDivision=EE | Shipment Request 표시 컬럼 20개. ELECTRODE_TYPE, ORIGIN_TO_DIVISION_ID, ORIGIN_FROM_DIVISION_ID 표시, EXTRA_SPEC 숨김 | FindButton, Shipment Request |
| TC-SCP0009-045 | division | cboDivision=81_HD, 조회 완료 | spdMain 행 더블클릭 | 행 1건 | Pegging Info 표시 컬럼 19개 | SpdMain_CellDoubleClick, Pegging Info |
| TC-SCP0009-046 | division | cboDivision=EE_HD, 조회 완료 | spdMain 행 더블클릭 | 행 1건 | Pegging Info 표시 컬럼 22개 | SpdMain_CellDoubleClick, Pegging Info |
| TC-SCP0009-047 | 그리드 | cboDivision=40 과 EE 각각 조회 | spdMain 행 더블클릭 | 행 1건 | Plan Problem 12개 컬럼, 두 division 같음 | SpdMain_CellDoubleClick, Plan Problem |
| TC-SCP0009-048 | 그리드 | 005 조회 완료 | spdMain 날짜 헤더 확인 | 없음 | 0행 LARGE_CLASS_LABEL_NAME, 1행 SMALL_CLASS_LABEL_NAME, 2행 COLUMN_LABEL_NAME. "B_" 컬럼 숨김, SAT 파랑, SUN 빨강, from_site_name, transport_mode 굵은 글꼴 | InitSpreadDateColumn, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, Shipment Request |
| TC-SCP0009-049 | 권한 | TB_FX_GroupMenuAuth 13행 중 조회 전용 그룹 계정 | 화면 열기 뒤 저장 버튼, btnFix 확인 | 조회 전용 계정 | 저장, Fix 불가. 그룹별 값 확인 필요 | SaveButton, BtnFix_Click |
| TC-SCP0009-050 | 권한 | 조회 완료, PLAN_STATUS 확정 상태 Plan | spdMain 날짜 셀 수정 시도 | 확정 Plan | 편집 불가. GetIsEditable 기준 값 확인 필요 | SaveButton, GetIsEditable |

담당별 커버리지: 이벤트 핸들러 23개, 엔드포인트 14개, 시트 3개 각 1건 이상. division 40, 81, 82, EE, 81_HD, EE_HD 포함.

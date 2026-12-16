=== FILE: business_analysis.md ===
# SCP0010 Shipment Plan SEMI 업무분석서

| 항목 | 값 |
|---|---|
| 화면ID | SCP0010 |
| 화면명 | Shipment Plan SEMI |
| AS-IS 클래스 | SCP0010_Shipment_Plan_SEMI |
| AS-IS 파일 | SCP0010_Shipment_Plan_SEMI.cs 5258줄, SCP0010_Shipment_Plan_SEMI.Designer.cs 1462줄, Properties\AssemblyInfo.cs 34줄 |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0010_Shipment_Plan_SEMI\SCP0010_Shipment_Plan_SEMI.csproj |
| 활성 엔드포인트 | 호출 20건, 고유 키 14건 |
| 주석 처리 호출 | 9건, 현행 기능에서 제외함 |
| 작성 근거 | AsisFacts Fact Pack(정적 추출), 1차 분석서 analysis.md, web_components.md, tobe_design.md |

## 1 업무 목적, 범위

### 1-1 목적
- SCP_ANL_SHIPMENT_PLAN_SEMI 출하 계획을 Division, Operation Group, Plan-date, Plan-type, Seq 조건으로 조회함
- Grid 에서 날짜 칸 수량을 고쳐 저장함. 저장 SP 는 SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_WEEKLY, SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_DATASET 2개임
- 날짜 칸 Fix, Unfix 결과를 SCP_ANL_SHIPMENT_PLAN_FIX 에 기록함. SP 는 SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_FIX_DATASET 임
- 저장, Fix, Unfix, New 전에 SCP0013_GET_PLAN_TYPE_SAVE_YN 으로 저장 가능 여부를 판정함
- 업무상 SEMI 의 정의, 화면 사용 부서는 Fact Pack 에 없음. 확인 필요

### 1-2 범위

| 구분 | 포함 | 제외 |
|---|---|---|
| 기능 | 화면 열기, 조회, 저장, Fix, Unfix, New, 기간 버튼(W26, W52, W), Bucket 변경, Measure 버튼, Sum 체크 | 주석 처리 호출 9건(2959, 2969, 2970, 2971, 3015, 4304, 4629, 4639, 4640 줄) |
| 시트 | Shipment Plan SEMI 1개 | 없음 |
| 진입점 미연결 메서드 | GetLastPlanVersion(836 줄), GetDivision(4583 줄), SetChangedPeriod(4596, 4600 줄). 호출 지점 확인 필요 | 없음 |

## 2 사용자 시나리오

| # | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| S1 | 메뉴에서 화면 열기 | `Form_Load` > InitControls 가 `biz:CommonData.CommonDataList`(LookupCommon, 337 줄), `DM.DM0003_GET_BUCKET_TYPE_CODE`(1706 줄), `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`(4655 줄), `SCP.SCM0001_GET_SCP_DAY_PERIOD`(4669 줄) 호출. SetChangedControl > RefreshOperationGroup 이 `biz:CommonData.CommonDataList`(700, 704 줄) 호출. CreateSpread > InitSpread_2 > GetSpdTitle 이 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`(4619 줄) 호출 | 조회 조건 콤보 채움, 기간 설정, Shipment Plan SEMI 시트 헤더 3행 생성 |
| S2 | Division 변경 | `CboDivision_SelectedIndexChanged` > RefreshOperationGroup 이 `biz:CommonData.CommonDataList` 2회 호출. GetLastRange 가 `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` 호출 | Operation Group 목록, 기간 다시 설정 |
| S3 | Plan-date 변경 | `CboPlanDate_SelectedIndexChanged` > GetDayRange 가 `SCP.SCM0001_GET_SCP_DAY_PERIOD` 호출 | dCalendar 기간 다시 설정. 반영 대상 컨트롤 확인 필요 |
| S4 | W26, W52, W 버튼 클릭 | `BtnW26_Click`, `BtnW52_Click`, `BtnWLast_Click` > GetDayRange 가 `SCP.SCM0001_GET_SCP_DAY_PERIOD` 호출 | 기간 다시 계산. 버튼별 전달 값 확인 필요 |
| S5 | Bucket 변경 | `CboBucketType_SelectedIndexChanged` > InitSpread_2 > GetSpdTitle 이 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 호출 | 날짜 컬럼 다시 생성. SetSpreadColumn 은 chkAll.Checked 일 때만 실행됨 |
| S6 | Measure 버튼 클릭 | `btnMeasure_Click` > InitSpread_2 > GetSpdTitle 이 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 호출 | 시트 다시 구성 |
| S7 | Sum 체크 변경 | `ChkSum_CheckedChanged` > SetSpreadColumn(4777 줄). 서버 호출 없음 | W_, M_ 합계 컬럼 표시 전환 |
| S8 | 조회(FindButton) | FindData_Main 이 `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`(1026 줄) 호출. InitSpread_2 > GetSpdTitle 이 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 호출 | Grid 에 계획 행 표시. dsBinding.Tables[1].Rows[0] plan_start_date 읽음 |
| S9 | 저장(SaveButton) | Get_IsSaveYn 이 `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`(1504 줄) 호출. SaveData_Main 이 `biz:AppService.GeneralRunProcedureCustomTable` 로 `SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiWeekly`(2911 줄) 또는 `SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiDataset`(2915 줄) 실행. SCM_SYS_LOG_BATCH 메서드가 `SCP.PR_SCM_SYS_LOG_BATCH`(5002 줄) 호출. FindData_Main 재조회 | SCP_ANL_SHIPMENT_PLAN_SEMI 저장, 결과 result_code, result_cnt, err_message 읽음 |
| S10 | Fix 클릭 | `BtnFix_Click` > Get_IsSaveYn 이 `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` 호출. SaveData_FixInfo 가 `biz:AppService.GeneralRunProcedureCustomTable` 로 `SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiFix`(4254 줄) 실행. `SCP.PR_SCM_SYS_LOG_BATCH` 호출. 재조회 | SCP_ANL_SHIPMENT_PLAN_FIX 기록 |
| S11 | Unfix 클릭 | `BtnUnfix_Click` 경로가 S10 과 같음 | Fix 해제. Fix 와 구분 값 확인 필요 |
| S12 | New 클릭 | `BtnNew_Click` > Get_IsSaveYn 이 `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` 호출. FindData_Main 이 `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI` 호출 | 행 추가 여부 확인 필요. InsertRow 가 dtCaller 의 ELECTRODE_TYPE, ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID 읽음 |
| S13 | Grid 셀 클릭, 더블클릭, 키 입력, 스크롤, 값 변경 | `spdMain_CellClick`, `SpdMain_CellDoubleClick`, `SpdMain_KeyUp`, `SpdMain_TopChange`, `spdMain_Changed`. 서버 호출 없음 | 처리 내용 본문 미추출. 확인 필요 |
| S14 | Model 버튼 클릭 | `BtnItem_Id_Click`. 서버 호출 없음 | 처리 내용 확인 필요 |
| S15 | Operation Group 변경 | `cboOperGrp_SelectedIndexChanged`(561 줄), `CboOperGroup_SelectedIndexChanged`(572 줄) 2개 실행. 서버 호출 없음 | 처리 내용, 실행 순서 확인 필요 |
| S16 | Plan-type, Seq 변경 | `CboPlanType_SelectedIndexChanged`, `CboPlanSeq_SelectedIndexChanged`. 서버 호출 없음 | 처리 내용 확인 필요 |

## 3 업무 흐름도

```
[1] 화면 열기 (Form_Load)
     공통코드 LookupCommon → Bucket 코드 → 일일 계획 기간 → 일 기간 → 시트 헤더(날짜 컬럼)
[2] 조회 조건 설정
     Division 변경 → Operation Group 재조회 → 일일 계획 기간 재조회
     Plan-date 변경, W26/W52/W 클릭 → 일 기간 재조회
     Bucket 변경, Measure 클릭 → 시트 헤더 재조회
[3] 조회 (FindButton)
     SCP0010_GET_SHIPMENT_PLAN_SEMI → SCP0009_GET_SHEET_CALENDAR_3SPAN → Grid 표시
[4] 수정 (Grid 날짜 칸 입력)
     spdMain_Changed 등 셀 이벤트, 편집 가능 판정 GetIsEditable(규칙 확인 필요)
[5] 저장 (SaveButton)
     SCP0013_GET_PLAN_TYPE_SAVE_YN → WEEKLY 또는 DATASET 저장 SP → PR_SCM_SYS_LOG_BATCH → 재조회
[6] Fix / Unfix
     SCP0013_GET_PLAN_TYPE_SAVE_YN → SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_FIX_DATASET → PR_SCM_SYS_LOG_BATCH → 재조회
[7] New
     SCP0013_GET_PLAN_TYPE_SAVE_YN → SCP0010_GET_SHIPMENT_PLAN_SEMI
```

- [5] 에서 WEEKLY 와 DATASET 중 하나를 고르는 분기 조건은 Fact Pack 에 없음. 확인 필요

## 4 업무 규칙

| # | 구분 | 규칙 | 근거 |
|---:|---|---|---|
| R1 | 필수값 | 라벨에 `*` 표시된 조건 5개: `Division*`, `Operation Group*`, `Plan-date*`, `Plan-type*`, `Seq*` | props.csv lblCombo1, layoutControlItem1, PlanDate, PlanType, SEQ Text |
| R2 | 필수값 검증 | 미입력 때 검증 코드, 메시지 원문 미추출. 확인 필요 | Fact Pack 에 없음 |
| R3 | 저장 가능 판정 | 저장, Fix, Unfix, New 전에 `SCP0013_GET_PLAN_TYPE_SAVE_YN` 호출함. SP 는 SCM_MST_MODELING, SCM_MST_PLAN_DETAIL, SCM_MST_PLAN, SCM_ADM_LOOKUP_MASTER_DETAIL 읽음. 반환 값과 불가 때 처리 확인 필요 | flow.csv Get_IsSaveYn 1504 줄 |
| R4 | 저장 SP 선택 | SaveData_Main 이 2911 줄 `SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_WEEKLY` 또는 2915 줄 `SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_DATASET` 실행함. 선택 조건 확인 필요 | endpoints.csv |
| R5 | 저장 전달 컬럼 | dRow 행: A, p_active_flag, p_division_id, p_plan_start_yyyymmdd, p_plan_type, p_seq, p_operation_group, p_biz_type, p_item_id, p_from_site, p_bod_id, p_measure, p_yyyymmdd, p_to_site, p_qty, p_origin_from_division_id, p_origin_to_division_id, p_electrode_type, p_bucket_type, p_created_by, p_last_updated_by, p_time_zone, p_trans_mode, debug_mode (24개) | Fact Pack 4장 SaveData_Main dRow |
| R6 | 저장 전달 컬럼 | dr 행: dRow 와 같은 컬럼 24개. 컬럼 순서만 다름. 1차 분석서의 'dr 행에 p_bucket_type, p_trans_mode 없음' 기재는 Fact Pack 4장과 다름. 확인 필요 | Fact Pack 4장 SaveData_Main dr |
| R7 | 저장 범위 | saveDS.Tables[0] 첫 행 p_first_row, 마지막 행 p_last_row 읽음. 사용처 확인 필요 | Fact Pack 4장 |
| R8 | 저장 결과 | result.Rows[0] 의 result_code, result_cnt, err_message 읽음. 성공 코드 값 확인 필요 | Fact Pack 4장 SaveData_Main, SaveData_FixInfo |
| R9 | Fix 전달 컬럼 | p_active_flag, p_division_id, p_biz_type, p_item_id, p_to_site, p_from_site, p_bod_id, p_yyyymmdd, p_qty, p_origin_from_division_id, p_origin_to_division_id, p_electrode_type, p_fix_reason, p_created_by, p_last_updated_by, p_time_zone, debug_mode (17개) | Fact Pack 4장 SaveData_FixInfo |
| R10 | Fix, Unfix 구분 | 두 핸들러가 같은 SP 호출함. p_active_flag 로 구분하는지 확인 필요 | flow.csv 4254 줄 |
| R11 | 행 편집 가능 | GetIsEditable 이 is_editable, PLAN_STATUS, confirm_yn 읽음. 판정 규칙 확인 필요 | Fact Pack 4장 |
| R12 | Fix 버튼 활성 | Set_FixButtonEnabled 가 CODE 읽음. 값 출처 확인 필요 | Fact Pack 4장 |
| R13 | Fix 셀 색 | Set_FixCellColor 가 yyyymmdd 읽음. 색 값 확인 필요 | Fact Pack 4장 |
| R14 | Division 분기 | `if(!division.Substring(0, 2).Equals("EE"))` 참이면 ELECTRODE_TYPE, ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID 숨김. 거짓이면 표시 | grid_code InitSpread_2 393~401 줄 |
| R15 | 날짜 컬럼 생성 | `SCP0009_GET_SHEET_CALENDAR_3SPAN` 결과 행마다 1컬럼. 컬럼명에 `B_` 포함이면 Text 숨김, 그 외 Num | InitSpreadDateColumn 502, 507 줄 |
| R16 | 요일 색 | DAY_CODE SAT 는 Blue, SUN 은 Red | InitSpreadDateColumn 512 줄 |
| R17 | Bucket 표시 | DAILY: D_, W_ 표시 후 M_, W_ 는 chkSum.Checked 값. WEEKLY: D_ 숨김, W_ 표시, M_ 는 chkSum.Checked 값. MONTHLY: D_, W_ 숨김, M_ 표시 | SetSpreadColumn 658~690 줄 |
| R18 | Bucket 값 | cboBucketType 코드 비교 값 DAILY, WEEKLY, MONTHLY. 목록은 `DM0003_GET_BUCKET_TYPE_CODE` 가 SCM_ADM_LOOKUP_MASTER_DETAIL 에서 읽음 | SetSpreadColumn, endpoints.csv |
| R19 | 기간 | 일일 계획 기간은 `SCM0001_GET_SCP_DAILY_PLAN_PERIOD`(SCM_MST_DIVISION), 일 기간은 `SCM0001_GET_SCP_DAY_PERIOD`(SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL, FN_MULTY_TIME, FN_WEEKOFDAY_DATE) 가 계산함. 버튼별 기간 길이 확인 필요 | endpoints.csv |
| R20 | 이벤트 중복 방지 | GetLastPlanVersion 이 825~827 줄에서 cboPlanDate, cboPlanType, cboPlanSeq SelectedIndexChanged 해제, 864~866 줄에서 다시 연결함 | events.csv |
| R21 | 사용자 컬럼 설정 | `SCP0010_GET_SHIPMENT_PLAN_SEMI` 가 SCM_MST_TITLESET_USER 읽음. 메타 13행 | endpoints.csv, Fact Pack 8장 |

## 5 데이터 흐름

| 엔드포인트 | 호출 메서드:줄 | SP | 읽기 테이블 | 쓰기 테이블 |
|---|---|---|---|---|
| `biz:CommonData.CommonDataList` | InitControls:337, RefreshOperationGroup:700, 704 (code=LookupCommon). SetChangedPeriod:4596, 4600 (code=PERIOD_{p:value}, PERIOD2_{p:value}) | UP_FX_GetCommonDataList (LookupCommon). PERIOD 코드 SP 확인 필요 | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 |
| `SCP.SCP0011_GET_LAST_PLAN_VERSION` | GetLastPlanVersion:836 | `SCP0011_GET_LAST_PLAN_VERSION` | SCP_PLAN_VERSION_V, FN_GET_SCP_LAST_PLAN_VERSION_ID, FN_SCM_SPLIT | 없음 |
| `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI` | FindData_Main:1026 | `SCP0010_GET_SHIPMENT_PLAN_SEMI` | SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCM_MST_SHEET_MEASURE, SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_ANL_BOD_N_V_PLAN_H, SCM_DNM_EXFACTORY_RESULT, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_PLN_PLANT_ONHAND, SCM_MST_SITE, SCM_MST_PLAN_DETAIL, SCM_MST_MODELING, SCM_MST_PLAN, SCP_PLAN_VERSION_V, SCP_MST_FINAL_ITEM, SCM_MST_DIVISION | 임시 테이블만(#TBLDYNAMICPIVOT_SCP0010_*, #BOH_E, #BOH_A, #ESS_TYPE_INFO) |
| `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` | Get_IsSaveYn:1504 | `SCP0013_GET_PLAN_TYPE_SAVE_YN` | SCM_MST_MODELING, SCM_MST_PLAN_DETAIL, SCM_MST_PLAN, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 |
| `DM.DM0003_GET_BUCKET_TYPE_CODE` | GetBucketType:1706 | `DM0003_GET_BUCKET_TYPE_CODE` | SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 |
| `biz:AppService.GeneralRunProcedureCustomTable` | SaveData_Main:2911, 2915, SaveData_FixInfo:4254 | procedure 키 SaveShipmentPlanSemiWeekly, SaveShipmentPlanSemiDataset, SaveShipmentPlanSemiFix 실행 경로 | 아래 3행 | 아래 3행 |
| `SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiWeekly` | SaveData_Main:2911 | `SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_WEEKLY` | SCP_PLAN_INFO, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_DIVISION, SCP_MST_BOD, SCP_MST_BOD_ITEM, SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_ANL_SHIPMENT_PLAN_FIX, SCP_MST_BOD_N_V, SCM_SYS_CALENDAR_M, SCP_MST_SHIPMENT_LOT_SIZE, SCM_MST_PLANT_SN, SCM_MST_SITE, SCM_ADM_LOOKUP_MASTER_DETAIL | INSERT SCP_ANL_SHIPMENT_PLAN_SEMI, SCM_SYS_LOG_BATCH, SCP_ANL_SHIPMENT_PLAN_FIX_H, SCP_ANL_SHIPMENT_PLAN_SEMI_H. UPDATE A, B, DELETE A 별칭 대상 확인 필요. EXEC PR_SCM_SYS_LOG_BATCH_CALL_TRAN, PR_SCP_ANL_SHIPMENT_PLAN_SEMI_FIX_HIST_DATASET, PR_SCP_ANL_SHIPMENT_PLAN_SEMI_HIST_DATASET |
| `SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiDataset` | SaveData_Main:2915 | `SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_DATASET` | SCP_PLAN_INFO, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_DIVISION, SCP_MST_BOD, SCP_MST_BOD_ITEM, SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_ANL_SHIPMENT_PLAN_FIX, SCM_MST_PLANT_SN, SCM_MST_SITE, SCM_ADM_LOOKUP_MASTER_DETAIL | INSERT SCP_ANL_SHIPMENT_PLAN_SEMI, SCM_SYS_LOG_BATCH, SCP_ANL_SHIPMENT_PLAN_FIX_H, SCP_ANL_SHIPMENT_PLAN_SEMI_H. UPDATE A, B, DELETE A 별칭 대상 확인 필요. EXEC 3건 WEEKLY 와 같음 |
| `SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiFix` | SaveData_FixInfo:4254 | `SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_FIX_DATASET` | SCP_PLAN_INFO, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_DIVISION, SCP_MST_BOD, SCP_MST_BOD_ITEM, SCM_MST_BUCKET, SCP_ANL_SHIPMENT_PLAN_FIX, SCM_MST_PLANT_SN, SCM_MST_SITE | INSERT SCP_ANL_SHIPMENT_PLAN_FIX, SCM_SYS_LOG_BATCH, SCP_ANL_SHIPMENT_PLAN_FIX_H. UPDATE A, B, DELETE A 별칭 대상 확인 필요. EXEC PR_SCM_SYS_LOG_BATCH, PR_SCP_ANL_SHIPMENT_PLAN_SEMI_FIX_HIST_DATASET |
| `SCM.SCM0001_GET_DIVISION` | GetDivision:4583 | `SCM0001_GET_DIVISION` | SCM_MST_DIVISION | 없음 |
| `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | GetSpdTitle:4619 | `SCP0009_GET_SHEET_CALENDAR_3SPAN` | SCM_SYS_CALENDAR_M | 없음 |
| `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | GetLastRange:4655 | `SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | SCM_MST_DIVISION | 없음 |
| `SCP.SCM0001_GET_SCP_DAY_PERIOD` | GetDayRange:4669 | `SCM0001_GET_SCP_DAY_PERIOD` | SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL, FN_MULTY_TIME, FN_WEEKOFDAY_DATE | 없음 |
| `SCP.PR_SCM_SYS_LOG_BATCH` | SCM_SYS_LOG_BATCH:5002 | `PR_SCM_SYS_LOG_BATCH` | 없음 | INSERT SCM_SYS_LOG_BATCH |

- biz 호출 경로: DataNoSql.ExcuteProcedure > DataService.CommonRunProcedure > DataService.CommonRunProcedure2 > DataService._innerRunProcedureCustomTable
- 저장 SP 3개 안에서도 SCM_SYS_LOG_BATCH 에 INSERT 함. 화면도 `SCP.PR_SCM_SYS_LOG_BATCH` 를 따로 호출함. 로그 중복 기록 여부 확인 필요

## 6 Division, 권한별 변형

### 6-1 Division

| 구분 | Division | Grid 차이 | 메타 컬럼(필수/선택) | Measure CELL | Measure ELECTRODE |
|---|---|---|---|---|---|
| 비EE | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 (8개) | ELECTRODE_TYPE, ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID 숨김. 보이는 고정 컬럼 10개 | 13/0 | 3/2 | 6/2 |
| EE | EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC (6개) | 3개 컬럼 표시. 보이는 고정 컬럼 13개 | 13/0 | 3/2 | 6/2 |

- grid_effective 최종 컬럼 수: 비EE 21, EE 24. 코드에서 bVisible=false 로 넣은 11건 포함 수임
- 조회 SP 안 Division 분기(FN_GET_DIVISION_DIV 참조)의 조건은 Fact Pack 에 없음. 확인 필요

### 6-2 권한

| 항목 | 사실 | 상태 |
|---|---|---|
| 메뉴 권한 | TB_FX_GroupMenuAuth 13행 | C/R/U/D 값 확인 필요 |
| 메뉴 정보 | TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 | 메뉴 위치 확인 필요 |
| 권한별 화면 변형 | Fact Pack 에 없음 | 확인 필요 |

## 7 외부 인터페이스

- Fact Pack 에 외부 시스템 연계 없음
- 저장 SP 가 FN_GET_JV_REAL_ESS_VIRTUAL_SITE_MAP 함수를 참조함. JV, ESS 사이트 매핑의 원천 시스템 확인 필요

## 8 미확정, 확인 필요

| # | 항목 | 근거 |
|---:|---|---|
| 1 | SaveData_Main 의 WEEKLY(2911 줄), DATASET(2915 줄) SP 선택 조건 | 분기 조건 미추출 |
| 2 | GetLastPlanVersion, GetDivision, SetChangedPeriod 호출 지점 | flow.csv unreached 4건 |
| 3 | code=PERIOD_{p:value}, PERIOD2_{p:value} 공통코드 SP, 테이블 | DB 보강 결과 없음 |
| 4 | Fix, Unfix 구분 값 | p_active_flag 사용 여부 미확인 |
| 5 | SCP0013_GET_PLAN_TYPE_SAVE_YN 반환 값과 저장 불가 처리 | 메서드 본문 미추출 |
| 6 | 필수값 검증 메시지 원문, 저장 성공, 실패 메시지 원문 | 미추출 |
| 7 | 저장 SP UPDATE A, B, DELETE A 별칭 실제 테이블 | endpoints.csv objects |
| 8 | 화면 로그 호출과 SP 내부 로그 중복 여부 | 5장 |
| 9 | GetIsEditable, Set_FixButtonEnabled, Set_FixCellColor 규칙 | 메서드 본문 미추출 |
| 10 | dr, dRow 컬럼 목록 차이(1차 분석서와 Fact Pack 4장 불일치) | R6 |
| 11 | cboOperGroup 핸들러 2개 순서와 역할 | events.csv 561, 572 줄 |
| 12 | 주석 처리 호출 9건 | 현행 기능 제외. TO-BE 구현 대상 아님 |

=== FILE: screen_design.md ===
# SCP0010 Shipment Plan SEMI 화면설계서

## 1 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0010 |
| 화면명 | Shipment Plan SEMI |
| 도메인 | SCP (Analysis) |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1행 원문 미확인) |
| AS-IS 폼 | SCP0010_Shipment_Plan_SEMI (Designer.cs 1462줄) |
| 컨트롤 | 53개 (LayoutControlItem 21, UsrButton 9, UsrCombo 6, EmptySpaceItem 5, UsrCheckedList 3, UsrCheckBox 2, 기타 7) |
| 시트 | Shipment Plan SEMI 1개 (spdMain, spdMain_Sheet1) |
| Grid 구성 | HYBRID: META(프레임워크) + DB루프(코드) + HARDCODED |

## 2 화면 레이아웃

### 2-1 분할 구조
- props.csv 에 SplitContainer 0건. controls.csv 53건에 SplitContainer 유형 없음. 상하, 좌우 분할 없음
- 상단 pnlCondition 은 Dock=Top, 높이 101 고정. 아래 영역은 spdMain 이 차지함. spdMain Dock 값은 props.csv 잘림으로 확인 필요
- 폭 기준: pnlCondition, usrLayoutControl2, layoutControlGroup2 폭 1167 = 100%
- 높이 비율: 폼 전체 높이 미확인이라 % 계산 불가. 조건 영역 101 고정, Grid 나머지

### 2-2 텍스트 와이어프레임 (parent 체인)

```
SCP0010_Shipment_Plan_SEMI (this)
├─ pnlCondition        UsrConditionPanel  Dock=Top  1167x101  UsrPanelType=HidePanel   [조회조건 영역, 폭 100%]
│  └─ usrLayoutControl2  UsrLayoutControl  Dock=Fill 1167x101  Text="usrLayoutControl2"
│     └─ layoutControlGroup2  1167x101
│        ├─ 높이 25 항목: lblCombo1[cboDivision] 248 | layoutControlItem1[cboOperGroup] 212 | lblBucket[cboBucketType] 222
│        │               | layoutControlItem7[btnFix] 102 | layoutControlItem5[btnUnfix] 102 | layoutControlItem10[btnNew] 102
│        │               | lblToSite[clbToSite] 149 | emptySpaceItem3 10
│        ├─ 높이 27 항목: PlanDate[cboPlanDate] 248 | PlanType[cboPlanType] 212 | SEQ[cboPlanSeq] 222
│        │               | layoutControlItem2[chkSum] 93 | emptySpaceItem2 92
│        └─ 높이 29 항목: lblItemId[txtItemId] 205 | layoutControlItem4[btnItem_Id] 43 | layoutControlItem8[clbElecType] 212
│                        | lblFromSite[clbFromSite] 222 | lbchkAll[chkAll] 60 | layoutControlItem3[btnMeasure] 43
│                        | layoutControlItem9[btnW26] 60 | layoutControlItem11[btnW52] 크기 잘림 | emptySpaceItem1 182
│                        (dCalendar, btnWLast 를 감싼 layoutControlItem12, layoutControlItem13 속성 잘림. 확인 필요)
├─ spdMain             FpSpread  parent=this  Dock 확인 필요   [그리드 영역, 조건 영역 아래]
│  └─ spdMain_Sheet1   SheetView  시트명 "Shipment Plan SEMI"  헤더 3행
└─ usrButton1          UsrButton  parent 없음  75x23   [배치 위치 확인 필요]
```

- 높이별 묶음은 LayoutControlItem Size 값 기준임. 행, 열 좌표는 Fact Pack 에 없음. 확인 필요
- 버튼 영역: btnFix, btnUnfix, btnNew, btnW26, btnW52, btnWLast, btnMeasure, btnItem_Id 가 조회조건 영역 안에 있음. 조회, 저장 버튼(FindButton, SaveButton)은 프레임워크 공통 버튼임
- 팝업: BtnItem_Id_Click, SpdMain_CellDoubleClick 이 팝업을 여는지 확인 필요

## 3 컨트롤 명세

| 컨트롤명 | 타입 | 라벨 (props.csv Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| pnlCondition | UsrConditionPanel | 없음 | Dock=Top, 1167x101, HidePanel | 해당 없음 | 없음 | 조회조건 패널 |
| usrLayoutControl2 | UsrLayoutControl | usrLayoutControl2 | Dock=Fill, 1167x101 | 해당 없음 | 없음 | 조회조건 레이아웃 |
| cboDivision | UsrCombo | Division* (lblCombo1) | 확인 필요 | 필수 | CboDivision_SelectedIndexChanged | Wijmo ComboBox |
| cboOperGroup | UsrCombo | Operation Group* (layoutControlItem1) | 확인 필요 | 필수 | cboOperGrp_SelectedIndexChanged, CboOperGroup_SelectedIndexChanged | Wijmo ComboBox |
| cboBucketType | UsrCombo | Bucket (lblBucket) | 확인 필요 | 선택 | CboBucketType_SelectedIndexChanged | Wijmo ComboBox |
| cboPlanDate | UsrCombo | Plan-date* (PlanDate) | 확인 필요 | 필수 | CboPlanDate_SelectedIndexChanged | Wijmo ComboBox |
| cboPlanType | UsrCombo | Plan-type* (PlanType) | 확인 필요 | 필수 | CboPlanType_SelectedIndexChanged | Wijmo ComboBox |
| cboPlanSeq | UsrCombo | Seq* (SEQ) | 확인 필요 | 필수 | CboPlanSeq_SelectedIndexChanged | Wijmo ComboBox |
| txtItemId | UsrMultiLineEditor | Model (lblItemId) | 빈 값 확인 필요 | 선택 | 없음 | 여러 줄 입력 |
| btnItem_Id | UsrButton | Text 없음 | 해당 없음 | 해당 없음 | BtnItem_Id_Click | 버튼 |
| clbFromSite | UsrCheckedList | From Site (lblFromSite) | 확인 필요 | 선택 | 없음 | Wijmo MultiSelect |
| clbToSite | UsrCheckedList | To Site (lblToSite) | 확인 필요 | 선택 | 없음 | Wijmo MultiSelect |
| clbElecType | UsrCheckedList | Electrode (layoutControlItem8) | 확인 필요 | 선택 | 없음 | Wijmo MultiSelect |
| dCalendar | UsrDateRangePicker3 | 확인 필요 (layoutControlItem12, 13 잘림) | GetDayRange 결과 | 확인 필요 | 없음 | 기간 입력 InputDate 2개 |
| btnW26 | UsrButton | W26 | 해당 없음 | 해당 없음 | BtnW26_Click | 버튼 |
| btnW52 | UsrButton | W52 | 해당 없음 | 해당 없음 | BtnW52_Click | 버튼 |
| btnWLast | UsrButton | W | 해당 없음 | 해당 없음 | BtnWLast_Click | 버튼 |
| chkSum | UsrCheckBox | Sum | 확인 필요 | 선택 | ChkSum_CheckedChanged | 체크박스 |
| chkAll | UsrCheckBox | ALL | Visible=false (Designer 1209 줄) | 해당 없음 | 없음 | 구현 제외 검토. CboBucketType_SelectedIndexChanged 분기에서 값 참조함 |
| btnMeasure | UsrButton | Text 없음 | 해당 없음 | 해당 없음 | btnMeasure_Click | 버튼 |
| btnFix | UsrButton | Fix | 활성 여부 Set_FixButtonEnabled 결정 | 해당 없음 | BtnFix_Click | 버튼 |
| btnUnfix | UsrButton | Unfix | 확인 필요 | 해당 없음 | BtnUnfix_Click | 버튼 |
| btnNew | UsrButton | New (감싼 layoutControlItem10 Text 원문 "layoutControlItem5") | 해당 없음 | 해당 없음 | BtnNew_Click | 버튼 |
| usrButton1 | UsrButton | Text 없음 | 75x23, parent 없음 | 해당 없음 | 없음 | 확인 필요 |
| spdMain | FpSpread | 해당 없음 | parent this | 해당 없음 | SpdMain_CellDoubleClick, SpdMain_TopChange, spdMain_CellClick, SpdMain_KeyUp. dsdm.Changed → spdMain_Changed | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 시트명 Shipment Plan SEMI | 헤더 3행, 높이 20 (CreateSpread 366 줄) | 해당 없음 | 없음 | FlexGrid 컬럼 정의 |

## 4 그리드 명세

### 4-1 시트 Shipment Plan SEMI 고정 컬럼

| 순서 | 컬럼 | 헤더 | 타입 | 출처 | 폭 | 정렬 | 비EE 8개 | EE 6개 | 편집 |
|---:|---|---|---|---|---:|---|---|---|---|
| 1 | key_idx | KEY_IDX | Text | META+HARDCODED (410 줄) | 60 | Left | 숨김 | 숨김 | 불가 확인 필요 |
| 2 | division_id | Division | Text | META+HARDCODED (411) | 40 | Center | 표시 | 표시 | 확인 필요 |
| 3 | OPERATION_GROUP_DESC | Operation Group | Text | META+HARDCODED (412) | 65 | Left | 표시 | 표시 | 확인 필요 |
| 4 | item_id | Model | Text | META+HARDCODED (413) | 103 | Left | 표시 | 표시 | 확인 필요 |
| 5 | nick_name | Nick Name | Text | META+HARDCODED (414) | 65 | Left | 표시 | 표시 | 확인 필요 |
| 6 | FROM_SITE_DESCRIPTION | From Site | Text | META+HARDCODED (416) | 75 | Left | 표시 | 표시 | 확인 필요 |
| 7 | boh | BOH (From Site) | Num | META+HARDCODED (417) | 75 | Right | 표시 | 표시 | 확인 필요 |
| 8 | T0_SITE_DESCRIPTION | To Site | Text, 굵게 (385) | META+HARDCODED (418) | 65 | Left | 표시 | 표시 | 확인 필요 |
| 9 | transport_mode | Trans Mode | Text, 굵게 (386) | META+HARDCODED (419) | 40 | Left | 표시 | 표시 | 확인 필요 |
| 10 | lt_day | L/T(Day) | Text | META+HARDCODED (420) | 40 | Right | 표시 | 표시 | 확인 필요 |
| 11 | measure_label | Measure | Text | META+HARDCODED (422) | 110 | Left | 표시 | 표시 | 확인 필요 |
| 12 | measure | Measure | Text | META+HARDCODED (423) | 80 | Left | 숨김 | 숨김 | 확인 필요 |
| 13 | division_name | Division Name (메타 라벨 Div Name) | Text | META+HARDCODED (424) | 60 | Left | 숨김 | 숨김 | 확인 필요 |
| 14 | operation_group | Operation Group | Text | META+HARDCODED (425) | 90 | Left | 숨김 | 숨김 | 확인 필요 |
| 15 | from_site | from_site | Text | META+HARDCODED (426) | 110 | Left | 숨김 | 숨김 | 확인 필요 |
| 16 | to_site | to_site | Text | META+HARDCODED (428) | 110 | Left | 숨김 | 숨김 | 확인 필요 |
| 17 | bod_id | BOD ID | Text | META+HARDCODED (429) | 110 | Right | 숨김 | 숨김 | 확인 필요 |
| 18 | measure_order_no | MEASURE_ORDER_NO | Text | META+HARDCODED (430) | 140 | Center | 숨김 | 숨김 | 확인 필요 |
| 19 | SHIP_FROZEN | SHIP_FROZEN | Date | META+HARDCODED (431) | 90 | Left | 숨김 | 숨김 | 확인 필요 |
| 20 | from_yyyymmdd | from_yyyymmdd | Text | META+HARDCODED (432) | 140 | Center | 숨김 | 숨김 | 확인 필요 |
| 21 | to_yyyymmdd | to_yyyymmdd | Text | META+HARDCODED (434) | 140 | Center | 숨김 | 숨김 | 확인 필요 |
| 메타 | ELECTRODE_TYPE | Electrode Type | 메타 | META | 메타 | 메타 | 숨김 (393) | 표시 (399) | 확인 필요 |
| 메타 | ORIGIN_FROM_DIVISION_ID | Origin From Div | 메타 | META | 메타 | 메타 | 숨김 (394) | 표시 (400) | 확인 필요 |
| 메타 | ORIGIN_TO_DIVISION_ID | Origin To Div | 메타 | META | 메타 | 메타 | 숨김 (395) | 표시 (401) | 확인 필요 |
| 메타 | BOD_FROM_YYYYMMDD | BOD_FROM_YYYYMMDD | 메타 | META | 메타 | 메타 | 숨김 | 숨김 | 확인 필요 |
| 메타 | BOD_TO_YYYYMMDD | BOD_TO_YYYYMMDD | 메타 | META | 메타 | 메타 | 숨김 | 숨김 | 확인 필요 |
| 메타 | Dept_Day | Dept_Day | 메타 | META | 메타 | 메타 | 숨김 | 숨김 | 확인 필요 |

- 비EE 8개: 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82. EE 6개: EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC
- 보이는 고정 컬럼: 비EE 10개, EE 13개
- 폭, 정렬, 타입은 InitSpread(410~434 줄) 값임. Form_Load 는 InitSpread_2(메타 SetSheetHeaderColumn) 경로로 감. InitSpread 호출 지점 확인 필요. 메타 SCM_MST_SHEET_COLUMNS 의 COLUMN_WIDTH, HORIZONTAL_ALIGN_CODE 원문과 대조 필요
- 편집 가능 여부는 GetIsEditable(is_editable, PLAN_STATUS, confirm_yn) 규칙 확인 뒤 확정함

### 4-2 날짜 컬럼 (DB루프)

| 항목 | 규칙 | 근거 |
|---|---|---|
| 생성 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 결과 행마다 1컬럼 | InitSpreadDateColumn 502, 507 줄 |
| 숨김 컬럼 | 컬럼명에 `B_` 포함 → Text, 폭 0, 숨김 | 502 줄 |
| 수량 컬럼 | 그 외 → Num, 폭 70, 표시 | 507 줄 |
| 요일 색 | DAY_CODE SAT → Blue, SUN → Red | 512 줄 |
| 헤더 | 0행 LARGE_CLASS_LABEL_NAME 병합, 1행 SMALL_CLASS_LABEL_NAME 병합, 2행 COLUMN_LABEL_NAME. 분류 시작 컬럼에 SUM 헤더 | 519~548 줄 |
| Bucket 표시 | DAILY: D_ 표시, W_, M_ 는 chkSum.Checked. WEEKLY: D_ 숨김, W_ 표시, M_ 는 chkSum.Checked. MONTHLY: D_, W_ 숨김, M_ 표시 | SetSpreadColumn 658~690 줄 |
| 편집 | 확인 필요. Fix 셀 색은 Set_FixCellColor(yyyymmdd) 결정 | Fact Pack 4장 |

### 4-3 Measure 메타 (SCM_MST_SHEET_MEASURE 13행)

| 시트 | 필수 | 선택 | Division |
|---|---:|---:|---|
| CELL | 3 | 2 | 14개 같음 |
| ELECTRODE | 6 | 2 | 14개 같음 |

- Measure 이름 원문 확인 필요

## 5 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 열기 | Form_Load | InitControls, SetChangedControl, GetBucketType, GetLastRange, GetDayRange, CreateSpread | `biz:CommonData.CommonDataList`, `DM.DM0003_GET_BUCKET_TYPE_CODE`, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | cboOperGroup, cboBucketType, dCalendar 채움. spdMain 헤더 생성 |
| FindButton | FindData_Main | 조회 후 헤더 재구성 | `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | spdMain 행 표시 |
| SaveButton | SaveData_Main | 저장 가능 판정 → 저장 → 로그 → 재조회 | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, `biz:AppService.GeneralRunProcedureCustomTable`, `SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiWeekly`, `SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiDataset`, `SCP.PR_SCM_SYS_LOG_BATCH`, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI` | 저장 후 spdMain 재조회 |
| btnFix | BtnFix_Click | 저장 가능 판정 → SaveData_FixInfo → 로그 → 재조회 | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, `biz:AppService.GeneralRunProcedureCustomTable`, `SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiFix`, `SCP.PR_SCM_SYS_LOG_BATCH`, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | Fix 셀 색 변경 확인 필요 |
| btnUnfix | BtnUnfix_Click | btnFix 와 같은 경로 | btnFix 와 같음 | Fix 해제 |
| btnNew | BtnNew_Click | 저장 가능 판정 → 재조회 | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 행 추가 여부 확인 필요 |
| cboDivision 변경 | CboDivision_SelectedIndexChanged | RefreshOperationGroup, GetLastRange | `biz:CommonData.CommonDataList`(700, 704 줄), `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | cboOperGroup, 기간 갱신 |
| cboOperGroup 변경 | cboOperGrp_SelectedIndexChanged | 확인 필요 | 없음 | 확인 필요 |
| cboOperGroup 변경 | CboOperGroup_SelectedIndexChanged | 확인 필요 | 없음 | 확인 필요 |
| cboPlanDate 변경 | CboPlanDate_SelectedIndexChanged | GetDayRange | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | dCalendar 갱신 확인 필요 |
| cboPlanType 변경 | CboPlanType_SelectedIndexChanged | 확인 필요 | 없음 | 확인 필요 |
| cboPlanSeq 변경 | CboPlanSeq_SelectedIndexChanged | 확인 필요 | 없음 | 확인 필요 |
| cboBucketType 변경 | CboBucketType_SelectedIndexChanged | InitSpread_2. chkAll.Checked 면 SetSpreadColumn | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 날짜 컬럼 재생성 |
| btnMeasure | btnMeasure_Click | InitSpread_2 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 시트 재구성 |
| chkSum | ChkSum_CheckedChanged | SetSpreadColumn | 없음 | W_, M_ 컬럼 표시 전환 |
| btnW26 | BtnW26_Click | GetDayRange | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | 기간 갱신 |
| btnW52 | BtnW52_Click | GetDayRange | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | 기간 갱신 |
| btnWLast | BtnWLast_Click | GetDayRange | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | 기간 갱신 |
| btnItem_Id | BtnItem_Id_Click | 확인 필요 | 없음 | 확인 필요 |
| spdMain 더블클릭 | SpdMain_CellDoubleClick | 확인 필요 | 없음 | 확인 필요 |
| spdMain 클릭 | spdMain_CellClick | 확인 필요 | 없음 | 확인 필요 |
| spdMain 키 입력 | SpdMain_KeyUp | 확인 필요 | 없음 | 확인 필요 |
| spdMain 스크롤 | SpdMain_TopChange | 확인 필요 | 없음 | 확인 필요 |
| dsdm 값 변경 | spdMain_Changed | 확인 필요 | 없음 | 확인 필요 |
| 진입점 미연결 | GetLastPlanVersion | 콤보 이벤트 해제(825~827) → 조회 → 재연결(864~866) | `SCP.SCP0011_GET_LAST_PLAN_VERSION` | PLAN_START_YYYYMMDD, PLAN_TYPE, PLAN_SEQ 읽음. 호출 지점 확인 필요 |
| 진입점 미연결 | GetDivision | Division 목록 조회 | `SCM.SCM0001_GET_DIVISION` | 호출 지점 확인 필요 |
| 진입점 미연결 | SetChangedPeriod | 기간 공통코드 조회 | `biz:CommonData.CommonDataList` (PERIOD_, PERIOD2_) | FROM_VALUE, TO_VALUE 읽음. 호출 지점 확인 필요 |

## 6 검증, 메시지

| # | 대상 | 검증 | 메시지 |
|---:|---|---|---|
| V1 | cboDivision, cboOperGroup, cboPlanDate, cboPlanType, cboPlanSeq | 라벨 `*` 필수 표시 | 원문 확인 필요 |
| V2 | 저장, Fix, Unfix, New | `SCP0013_GET_PLAN_TYPE_SAVE_YN` 판정 | 불가 때 메시지 확인 필요 |
| V3 | 저장, Fix 결과 | result_code, result_cnt, err_message 읽음 | err_message 표시 방식 확인 필요 |
| V4 | Grid 행 편집 | GetIsEditable 판정 | 확인 필요 |

## 7 권한 (C/R/U/D)

| 항목 | 사실 | 상태 |
|---|---|---|
| 그룹 메뉴 권한 | TB_FX_GroupMenuAuth 13행 | C/R/U/D 값 확인 필요 |
| 프로그램 정보 | TB_FX_ProgramInfo 1행 | 확인 필요 |
| 버튼 권한 | Fix 버튼 활성은 Set_FixButtonEnabled(CODE) 결정 | 값 출처 확인 필요 |

## 8 To-Be 전환 메모

| # | AS-IS | To-Be |
|---:|---|---|
| 1 | FpSpread 헤더 3행, ColumnHeaderSpan 병합 | FlexGrid columnHeaders 3행, 대분류, 소분류 병합 |
| 2 | 날짜 컬럼을 SCP0009_GET_SHEET_CALENDAR_3SPAN 결과로 런타임 생성 | 헤더 API 결과로 FlexGrid 컬럼 동적 생성. B_ 컬럼 숨김 유지 |
| 3 | SetSpreadColumn 의 D_, W_, M_ 표시 | Bucket, Sum 값으로 컬럼 visible 갱신 |
| 4 | ForeColor SAT Blue, SUN Red | formatItem 에서 헤더 글자색 지정 |
| 5 | Division 앞 2자리 EE 분기 | Division 값으로 ELECTRODE_TYPE, ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID visible 지정 |
| 6 | GeneralRunProcedureCustomTable 테이블 파라미터 저장 | 변경 행 목록을 저장 API 본문으로 전달. Oracle PKG 가 행 단위 처리 |
| 7 | SCP0010_GET_SHIPMENT_PLAN_SEMI 의 STRING_SPLIT, 임시 테이블 #TBLDYNAMICPIVOT_SCP0010_*, 동적 SQL | Oracle 19c 변환. STRING_SPLIT 은 MSSQL 키워드라 대체 필요. 임시 테이블은 GTT 또는 WITH 절, 동적 피벗은 REF CURSOR |
| 8 | 저장 SP 3개의 #TBLDYNAMIC_SCP0010, #TBLDYNAMIC_SCP0010FIX, #LAST_INFO_TABLE 등 | GTT 또는 PKG 내부 컬렉션 |
| 9 | chkAll Visible=false 인데 CboBucketType 분기에서 참조 | 구현 여부 확인 필요 |
| 10 | usrButton1 parent 없음 | 화면 미배치 여부 확인 필요 |

## 9 미확정

| # | 항목 |
|---:|---|
| 1 | 메뉴 위치 |
| 2 | spdMain Dock 값, 폼 전체 크기, LayoutControlItem 좌표 |
| 3 | dCalendar 라벨 원문 (layoutControlItem12, 13 잘림) |
| 4 | btnItem_Id, btnMeasure, usrButton1 버튼 텍스트와 동작 |
| 5 | 조회조건 컨트롤 초기값 |
| 6 | InitSpread(410~464 줄) 호출 지점과 메타 폭, 정렬 대조 |
| 7 | 그리드 편집 가능 컬럼 |
| 8 | 저장 SP WEEKLY, DATASET 선택 조건 |
| 9 | Grid 셀 이벤트 5종, BtnItem_Id_Click, cboOperGroup 핸들러 2개, CboPlanType_SelectedIndexChanged, CboPlanSeq_SelectedIndexChanged 처리 내용 |
| 10 | 메시지 원문 |
| 11 | 컬럼명 T0_SITE_DESCRIPTION(숫자 0)과 SP 결과 컬럼명 일치 여부 |

=== FILE: unit_test.md ===
# SCP0010 Shipment Plan SEMI 단위테스트

| 항목 | 값 |
|---|---|
| 화면ID | SCP0010 |
| 대상 시트 | Shipment Plan SEMI |
| 케이스 수 | 68건 |
| 공통 사전조건 | SCP0010 메뉴 권한 있는 사용자로 로그인함 |

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0010-001 | 초기화 | 화면 닫힘 | 메뉴에서 SCP0010 열기 | 없음 | cboOperGroup 목록이 LookupCommon 공통코드로 채워짐 | Form_Load, `biz:CommonData.CommonDataList`, UP_FX_GetCommonDataList |
| TC-SCP0010-002 | 초기화 | 화면 닫힘 | 메뉴에서 SCP0010 열기 | 없음 | cboBucketType 목록이 SCM_ADM_LOOKUP_MASTER_DETAIL 값으로 채워짐. DAILY, WEEKLY, MONTHLY 포함 확인함 | Form_Load, `DM.DM0003_GET_BUCKET_TYPE_CODE`, DM0003_GET_BUCKET_TYPE_CODE |
| TC-SCP0010-003 | 초기화 | 화면 닫힘 | 메뉴에서 SCP0010 열기 | 없음 | cboDivision 기준 일일 계획 기간이 설정됨 | Form_Load, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`, SCM0001_GET_SCP_DAILY_PLAN_PERIOD |
| TC-SCP0010-004 | 초기화 | 화면 닫힘 | 메뉴에서 SCP0010 열기 | 없음 | dCalendar 시작일, 종료일이 SP 결과로 설정됨 | Form_Load, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, SCM0001_GET_SCP_DAY_PERIOD |
| TC-SCP0010-005 | 초기화 | 화면 닫힘 | 메뉴에서 SCP0010 열기 | 없음 | spdMain 에 시트 Shipment Plan SEMI 생성, 헤더 3행. 날짜 컬럼이 SP 결과 행 수만큼 생김 | Form_Load, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, Shipment Plan SEMI |
| TC-SCP0010-006 | 초기화 | 화면 열림 | 조회조건 영역 확인 | 없음 | chkAll 미표시(Visible=false). pnlCondition 높이 101 | Form_Load, Shipment Plan SEMI |
| TC-SCP0010-007 | 조회 | 화면 열림 | cboDivision, cboOperGroup, cboPlanDate, cboPlanType, cboPlanSeq 선택함. FindButton 클릭함 | Division 81, 데이터 있는 Plan-date | spdMain 에 계획 행 표시. plan_start_date 를 dsBinding.Tables[1] 에서 읽음 | FindButton, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, SCP0010_GET_SHIPMENT_PLAN_SEMI, Shipment Plan SEMI |
| TC-SCP0010-008 | 조회 | 화면 열림 | 데이터 없는 조건 선택 후 FindButton 클릭함 | txtItemId 에 없는 Model 입력 | spdMain 0행. 안내 메시지 원문 확인 필요 | FindButton, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI` |
| TC-SCP0010-009 | 조회 | 화면 열림 | cboPlanSeq 비움. FindButton 클릭함 | Seq 빈 값 | 조회 중단 여부, 메시지 원문 확인 필요 | FindButton, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI` |
| TC-SCP0010-010 | 조회 | DB 오류 유발 환경 | FindButton 클릭함 | SP 오류 | 오류 메시지 표시, spdMain 기존 값 유지 여부 확인 필요 | FindButton, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI` |
| TC-SCP0010-011 | 조회 | 화면 열림 | txtItemId 에 Model 2줄 입력 후 FindButton 클릭함 | Model 2건 | 2개 Model 행만 표시 | FindButton, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI` |
| TC-SCP0010-012 | 그리드 | 비EE Division 조회 완료 | spdMain 고정 컬럼 확인 | Division 40 | 표시 10개: Division, Operation Group, Model, Nick Name, From Site, BOH (From Site), To Site, Trans Mode, L/T(Day), Measure | Shipment Plan SEMI, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI` |
| TC-SCP0010-013 | 그리드 | 조회 완료 | 날짜 컬럼 확인 | 없음 | `B_` 포함 컬럼 숨김. 나머지 Num 폭 70 표시 | Shipment Plan SEMI, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0010-014 | 그리드 | 조회 완료, 기간에 토, 일 포함 | 날짜 헤더 색 확인 | 없음 | SAT 컬럼 Blue, SUN 컬럼 Red | Shipment Plan SEMI, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0010-015 | 그리드 | 조회 완료 | 헤더 3행 확인 | 없음 | 0행 LARGE_CLASS_LABEL_NAME 병합, 1행 SMALL_CLASS_LABEL_NAME 병합, 2행 COLUMN_LABEL_NAME. 분류 시작 컬럼 SUM 헤더 | Shipment Plan SEMI |
| TC-SCP0010-016 | 그리드 | 조회 완료 | To Site, Trans Mode 글꼴 확인 | 없음 | T0_SITE_DESCRIPTION, transport_mode 굵게 표시 | Shipment Plan SEMI |
| TC-SCP0010-017 | 그리드 | 조회 완료 | cboBucketType DAILY 선택함. chkSum 해제함 | DAILY, Sum 해제 | D_ 컬럼 표시. W_, M_ 컬럼 숨김 | CboBucketType_SelectedIndexChanged, ChkSum_CheckedChanged, Shipment Plan SEMI |
| TC-SCP0010-018 | 그리드 | 조회 완료 | cboBucketType WEEKLY 선택함. chkSum 해제함 | WEEKLY, Sum 해제 | D_ 숨김, W_ 표시, M_ 숨김 | CboBucketType_SelectedIndexChanged, Shipment Plan SEMI |
| TC-SCP0010-019 | 그리드 | 조회 완료 | cboBucketType MONTHLY 선택함 | MONTHLY | D_, W_ 숨김, M_ 표시 | CboBucketType_SelectedIndexChanged, Shipment Plan SEMI |
| TC-SCP0010-020 | 이벤트 | 화면 열림 | cboBucketType 값 변경 | DAILY → WEEKLY | 날짜 헤더 재조회 후 컬럼 재생성. chkAll 미체크라 SetSpreadColumn 미실행 확인함 | CboBucketType_SelectedIndexChanged, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0010-021 | 이벤트 | WEEKLY 조회 완료 | chkSum 체크함 | Sum 체크 | M_ 컬럼 표시. 서버 호출 없음 | ChkSum_CheckedChanged, Shipment Plan SEMI |
| TC-SCP0010-022 | 이벤트 | 화면 열림 | btnMeasure 클릭함 | 없음 | 시트 헤더 재조회, 재구성 | btnMeasure_Click, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0010-023 | 이벤트 | 화면 열림 | cboDivision 변경 | 81 → EE | cboOperGroup 목록 재조회(2회 호출), 일일 계획 기간 재설정 | CboDivision_SelectedIndexChanged, `biz:CommonData.CommonDataList`, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` |
| TC-SCP0010-024 | 이벤트 | 화면 열림 | cboOperGroup 변경 | 목록 두 번째 값 | 서버 호출 없음. 처리 결과 확인 필요 | cboOperGrp_SelectedIndexChanged |
| TC-SCP0010-025 | 이벤트 | 화면 열림 | cboOperGroup 변경 | 목록 두 번째 값 | 서버 호출 없음. cboOperGrp_SelectedIndexChanged 다음 실행 여부 확인함 | CboOperGroup_SelectedIndexChanged |
| TC-SCP0010-026 | 이벤트 | 화면 열림 | cboPlanDate 변경 | 다른 Plan-date | dCalendar 기간 재설정 | CboPlanDate_SelectedIndexChanged, `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| TC-SCP0010-027 | 이벤트 | 화면 열림 | cboPlanType 변경 | 다른 Plan-type | 서버 호출 없음. 처리 결과 확인 필요 | CboPlanType_SelectedIndexChanged |
| TC-SCP0010-028 | 이벤트 | 화면 열림 | cboPlanSeq 변경 | 다른 Seq | 서버 호출 없음. 처리 결과 확인 필요 | CboPlanSeq_SelectedIndexChanged |
| TC-SCP0010-029 | 이벤트 | 화면 열림 | btnW26 클릭함 | 없음 | dCalendar 기간 재설정. 기간 길이 확인 필요 | BtnW26_Click, `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| TC-SCP0010-030 | 이벤트 | 화면 열림 | btnW52 클릭함 | 없음 | dCalendar 기간 재설정. 기간 길이 확인 필요 | BtnW52_Click, `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| TC-SCP0010-031 | 이벤트 | 화면 열림 | btnWLast 클릭함 | 없음 | dCalendar 기간 재설정. 기간 길이 확인 필요 | BtnWLast_Click, `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| TC-SCP0010-032 | 이벤트 | 화면 열림 | btnItem_Id 클릭함 | 없음 | 서버 호출 없음. 팝업 여부 확인 필요 | BtnItem_Id_Click |
| TC-SCP0010-033 | 이벤트 | 조회 완료 | spdMain 날짜 셀 더블클릭 | 1행 첫 날짜 셀 | 서버 호출 없음. 처리 결과 확인 필요 | SpdMain_CellDoubleClick, Shipment Plan SEMI |
| TC-SCP0010-034 | 이벤트 | 조회 완료 | spdMain 셀 클릭 | 1행 첫 날짜 셀 | 서버 호출 없음. btnFix 활성 변경 여부 확인 필요 | spdMain_CellClick, Shipment Plan SEMI |
| TC-SCP0010-035 | 이벤트 | 조회 완료 | spdMain 셀 선택 후 키 입력 | Delete 키 | 서버 호출 없음. 처리 결과 확인 필요 | SpdMain_KeyUp, Shipment Plan SEMI |
| TC-SCP0010-036 | 이벤트 | 행 100건 이상 조회 완료 | spdMain 세로 스크롤 | 아래로 스크롤 | 서버 호출 없음. 처리 결과 확인 필요 | SpdMain_TopChange, Shipment Plan SEMI |
| TC-SCP0010-037 | 이벤트 | 조회 완료 | spdMain 날짜 셀 값 수정 | 수량 100 | dsdm Changed 발생. 합계 재계산 여부 확인 필요 | spdMain_Changed, Shipment Plan SEMI |
| TC-SCP0010-038 | 저장 | 날짜 셀 수정 완료 | SaveButton 클릭함 | 저장 가능 Plan-type | 저장 가능 판정 통과 후 저장 진행 | SaveButton, `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, SCP0013_GET_PLAN_TYPE_SAVE_YN |
| TC-SCP0010-039 | 저장 | 날짜 셀 수정 완료 | SaveButton 클릭함 | 저장 불가 Plan-type | 저장 중단, 메시지 원문 확인 필요 | SaveButton, `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` |
| TC-SCP0010-040 | 저장 | WEEKLY 분기 조건 충족(조건 확인 필요) | SaveButton 클릭함 | 수량 100 | p_bucket_type, p_trans_mode 포함 전달. SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_ANL_SHIPMENT_PLAN_SEMI_H 기록 | SaveButton, `biz:AppService.GeneralRunProcedureCustomTable`, `SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiWeekly`, SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_WEEKLY |
| TC-SCP0010-041 | 저장 | DATASET 분기 조건 충족(조건 확인 필요) | SaveButton 클릭함 | 수량 100 | SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_ANL_SHIPMENT_PLAN_SEMI_H 기록 | SaveButton, `biz:AppService.GeneralRunProcedureCustomTable`, `SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiDataset`, SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_DATASET |
| TC-SCP0010-042 | 저장 | 저장 성공 | 저장 뒤 로그, 재조회 확인 | 없음 | SCM_SYS_LOG_BATCH 1건 이상 INSERT. spdMain 재조회 | SaveButton, `SCP.PR_SCM_SYS_LOG_BATCH`, PR_SCM_SYS_LOG_BATCH, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI` |
| TC-SCP0010-043 | 저장 | 날짜 셀 수정 완료 | SaveButton 클릭함 | SP 오류 유발 값 | result_code 실패, err_message 표시. 재조회 여부 확인 필요 | SaveButton, `SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiDataset` |
| TC-SCP0010-044 | 저장 | 조회 완료, 날짜 셀 선택 | btnFix 클릭함 | Fix 사유 입력 방식 확인 필요 | SCP_ANL_SHIPMENT_PLAN_FIX, SCP_ANL_SHIPMENT_PLAN_FIX_H 기록. 로그 기록 후 재조회 | BtnFix_Click, `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, `biz:AppService.GeneralRunProcedureCustomTable`, `SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiFix`, SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_FIX_DATASET, `SCP.PR_SCM_SYS_LOG_BATCH` |
| TC-SCP0010-045 | 저장 | Fix 된 셀 선택 | btnUnfix 클릭함 | 없음 | Fix 해제 반영 후 재조회. 구분 값 p_active_flag 확인 필요 | BtnUnfix_Click, `SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiFix`, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0010-046 | 저장 | 날짜 셀 선택 | btnFix 클릭함 | SP 오류 유발 값 | result_code 실패, err_message 표시 | BtnFix_Click, `SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiFix` |
| TC-SCP0010-047 | 저장 | 저장 불가 Plan-type 조회 | btnFix 클릭함 | 저장 불가 Plan-type | Fix 중단, 메시지 원문 확인 필요 | BtnFix_Click, `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` |
| TC-SCP0010-048 | 이벤트 | 화면 열림 | btnNew 클릭함 | 저장 가능 Plan-type | 저장 가능 판정 후 재조회. 행 추가 여부 확인 필요 | BtnNew_Click, `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI` |
| TC-SCP0010-049 | 조회 | GetLastPlanVersion 호출 지점 확인 필요 | GetLastPlanVersion 실행 | Division 81 | PLAN_START_YYYYMMDD, PLAN_TYPE, PLAN_SEQ 로 cboPlanDate, cboPlanType, cboPlanSeq 설정. 설정 중 CboPlanDate_SelectedIndexChanged 미실행 | `SCP.SCP0011_GET_LAST_PLAN_VERSION`, SCP0011_GET_LAST_PLAN_VERSION |
| TC-SCP0010-050 | 조회 | GetDivision 호출 지점 확인 필요 | GetDivision 실행 | 없음 | cboDivision 목록이 SCM_MST_DIVISION 값으로 채워짐 | `SCM.SCM0001_GET_DIVISION`, SCM0001_GET_DIVISION |
| TC-SCP0010-051 | 조회 | SetChangedPeriod 호출 지점 확인 필요 | SetChangedPeriod 실행 | PERIOD_ 코드 값 확인 필요 | FROM_VALUE, TO_VALUE 로 기간 설정 | `biz:CommonData.CommonDataList` (code=PERIOD_{p:value}, PERIOD2_{p:value}) |
| TC-SCP0010-052 | 권한 | 조회 권한만 있는 그룹 사용자 | 화면 열고 SaveButton 상태 확인 | 없음 | TB_FX_GroupMenuAuth 값대로 저장 버튼 제어. C/R/U/D 값 확인 필요 | SaveButton, `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` |
| TC-SCP0010-053 | 권한 | 확정 상태 계획 조회 | 날짜 셀 수정 시도 | PLAN_STATUS 확정 값 확인 필요 | GetIsEditable 판정대로 편집 차단 | spdMain_Changed, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, Shipment Plan SEMI |
| TC-SCP0010-054 | 권한 | 조회 완료 | btnFix 활성 확인 | CODE 값 확인 필요 | Set_FixButtonEnabled 판정대로 활성, 비활성 | BtnFix_Click, Shipment Plan SEMI |
| TC-SCP0010-055 | division | 화면 열림 | cboDivision 선택 후 FindButton 클릭함 | 40 | ELECTRODE_TYPE, ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID 숨김. 보이는 고정 컬럼 10개 | CboDivision_SelectedIndexChanged, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, Shipment Plan SEMI |
| TC-SCP0010-056 | division | 화면 열림 | cboDivision 선택 후 FindButton 클릭함 | 81 | 3개 컬럼 숨김. 보이는 고정 컬럼 10개 | CboDivision_SelectedIndexChanged, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, Shipment Plan SEMI |
| TC-SCP0010-057 | division | 화면 열림 | cboDivision 선택 후 FindButton 클릭함 | 81_HD | 3개 컬럼 숨김. 보이는 고정 컬럼 10개 | CboDivision_SelectedIndexChanged, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, Shipment Plan SEMI |
| TC-SCP0010-058 | division | 화면 열림 | cboDivision 선택 후 FindButton 클릭함 | 81_HG | 3개 컬럼 숨김. 보이는 고정 컬럼 10개 | CboDivision_SelectedIndexChanged, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, Shipment Plan SEMI |
| TC-SCP0010-059 | division | 화면 열림 | cboDivision 선택 후 FindButton 클릭함 | 81_HM | 3개 컬럼 숨김. 보이는 고정 컬럼 10개 | CboDivision_SelectedIndexChanged, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, Shipment Plan SEMI |
| TC-SCP0010-060 | division | 화면 열림 | cboDivision 선택 후 FindButton 클릭함 | 81_ST | 3개 컬럼 숨김. 보이는 고정 컬럼 10개 | CboDivision_SelectedIndexChanged, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, Shipment Plan SEMI |
| TC-SCP0010-061 | division | 화면 열림 | cboDivision 선택 후 FindButton 클릭함 | 81_UC | 3개 컬럼 숨김. 보이는 고정 컬럼 10개 | CboDivision_SelectedIndexChanged, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, Shipment Plan SEMI |
| TC-SCP0010-062 | division | 화면 열림 | cboDivision 선택 후 FindButton 클릭함 | 82 | 3개 컬럼 숨김. 보이는 고정 컬럼 10개 | CboDivision_SelectedIndexChanged, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, Shipment Plan SEMI |
| TC-SCP0010-063 | division | 화면 열림 | cboDivision 선택 후 FindButton 클릭함 | EE | Electrode Type, Origin From Div, Origin To Div 표시. 보이는 고정 컬럼 13개 | CboDivision_SelectedIndexChanged, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, Shipment Plan SEMI |
| TC-SCP0010-064 | division | 화면 열림 | cboDivision 선택 후 FindButton 클릭함 | EE_HD | 3개 컬럼 표시. 보이는 고정 컬럼 13개 | CboDivision_SelectedIndexChanged, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, Shipment Plan SEMI |
| TC-SCP0010-065 | division | 화면 열림 | cboDivision 선택 후 FindButton 클릭함 | EE_HG | 3개 컬럼 표시. 보이는 고정 컬럼 13개 | CboDivision_SelectedIndexChanged, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, Shipment Plan SEMI |
| TC-SCP0010-066 | division | 화면 열림 | cboDivision 선택 후 FindButton 클릭함 | EE_HM | 3개 컬럼 표시. 보이는 고정 컬럼 13개 | CboDivision_SelectedIndexChanged, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, Shipment Plan SEMI |
| TC-SCP0010-067 | division | 화면 열림 | cboDivision 선택 후 FindButton 클릭함 | EE_ST | 3개 컬럼 표시. 보이는 고정 컬럼 13개 | CboDivision_SelectedIndexChanged, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, Shipment Plan SEMI |
| TC-SCP0010-068 | division | 화면 열림 | cboDivision 선택 후 FindButton 클릭함 | EE_UC | 3개 컬럼 표시. 보이는 고정 컬럼 13개 | CboDivision_SelectedIndexChanged, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, Shipment Plan SEMI |

- 주석 처리 호출 9건은 케이스 대상에서 제외함
- 기대결과에 '확인 필요'가 있는 케이스 33건은 AS-IS 실측 또는 메서드 본문 확인 뒤 기대값을 확정함

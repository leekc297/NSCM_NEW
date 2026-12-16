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

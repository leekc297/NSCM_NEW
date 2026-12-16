# SCP0013 업무분석서 (Production Plan Line)

## 1. 업무 목적, 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0013 |
| 클래스 | SCP0013_ProductionPlanLine, 팝업 SCP0013_ProductionPlanLineLoadPopup |
| 도메인 | SCP (Analysis) |
| 업무 목적 | 라인별 생산계획 수량 조회, 수정 저장, Fix/Unfix 지정, 라인 부하율(Load%) 팝업 조회 |
| 메뉴 위치 | 확인 필요 |
| 대상 시트 | Line(본 화면), LinLoad(팝업) |
| 활성 엔드포인트 | 17건(키 기준). MATCH 14건, BIZ_MATCH 3건 |
| 범위 제외 | 주석 처리 호출 10건(2385, 2751, 2763, 2764, 2765, 3258, 3387, 3708, 4083, 4084 줄)은 현행 기능에서 제외함 |
| 소스 | SCP0013_ProductionPlanLine.cs 4172줄, Designer.cs 1812줄, 팝업 .cs 580줄, 팝업 Designer.cs 291줄 |

## 2. 사용자 시나리오

| # | 행위 | 처리 | 결과 |
|---:|---|---|---|
| S1 | 화면 열기 | Form_Load 가 `DM.DM0003_GET_BUCKET_TYPE_CODE`, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, `SCM.SCM_SYS_GET_SPREAD_TITLE`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 호출함 | cboBucketType 목록, dCalendar 기간, Line 시트 헤더 3행 생성됨 |
| S2 | Division 변경 | CboDivision_SelectedIndexChanged 가 GetLastRange(`SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`), InitSpread(`SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`) 호출함 | 기간 재계산, Line 헤더 재생성, division 별 컬럼 표시 변경됨 |
| S3 | Plan Date, Plan Type, SEQ 변경 | Set_FixButtonEnabled 실행 후 InitSpread 호출함. Plan Date 변경은 GetDayRange(`SCP.SCM0001_GET_SCP_DAY_PERIOD`) 추가 호출함 | Fix 버튼 활성 판정, 헤더 재생성됨 |
| S4 | Cell Type Gr 변경 | GetLineList 가 `SCP.SCP0013_GET_LINE_LIST` 호출함 | clbLine 목록 재구성됨 |
| S5 | 조회(FindButton) | Get_IsEditInfo(`SCP.SCP0013_GET_PLAN_EDIT_INFO`), FindData_Main(`SCP.SCP0013_GET_PRODUCTION_PLAN_LINEBY`), InitSpread(`SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`) 호출함 | Line 시트 표시. Set_Ratio, Set_FixCellColor, Set_FPOperationColor, SetSpreadColumn 후처리함 |
| S6 | 계획 수량 수정 | SpdMain_Changed 가 CalculateSum, CalculateDailyQty, CalculateDailyQty2 화면 계산 실행함. 서버 호출 없음 | 합계, 일 수량 재계산됨 |
| S7 | 저장(SaveButton) | SaveData_Line_DT 경로: Get_IsSaveYn(`SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`) → `biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveProductionPlanLine]` → `SCP\Analysis\SCP0013_ProductionPlanLine#SaveProductionPlanLine`(SCP0013_SAVE_PRODUCTION_PLAN_LINE_ROW_DATASET) → `SCP.PR_SCM_SYS_LOG_BATCH` → FindData_Main 재조회 | SCP_ANL_PRODUCTION_PLAN 계열 반영, 이력 SCP_ANL_PRODUCTION_PLAN_H 기록 |
| S8 | Fix 클릭 | btnFix_Click: Get_IsSaveYn → SaveData_FixInfo(`biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveProductionPlanFix]` → `SCP\Analysis\SCP0013_ProductionPlanLine#SaveProductionPlanFix`, SP SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET) → `SCP.PR_SCM_SYS_LOG_BATCH` → 재조회 | SCP_ANL_PRODUCTION_PLAN_FIX 반영, FIX_KEY 셀 색 표시 |
| S9 | Unfix 클릭 | btnUnfix_Click: S8 과 같은 SaveData_FixInfo 사용함 | p_active_flag 값 차이 확인 필요 |
| S10 | NEW 클릭 | BtnNew_Click 이 `SCP.SCP0013_GET_PLAN_EDIT_INFO`, `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, `SCP.SCP0013_GET_PRODUCTION_PLAN_LINEBY` 호출함 | 조회(S5)와 동작 차이 확인 필요 |
| S11 | W26, W52, W 클릭 | BtnW26_Click, BtnW52_Click, BtnWLast_Click 이 GetDayRange(`SCP.SCM0001_GET_SCP_DAY_PERIOD`) 호출함 | dCalendar 기간 설정됨. 버튼별 기간 값 확인 필요 |
| S12 | Measure 버튼 클릭 | BtnMeasure_Click 이 InitSpread(`SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`) 호출함 | Line 헤더 재생성됨 |
| S13 | Load% 클릭 | BtnLoad_Click 이 GetCheckedListValue 로 체크 목록 값 읽음(917, 931~933 줄). 팝업 호출 연결 정적 추출 없음 | 팝업 SCP0013_ProductionPlanLineLoadPopup 열림 여부 확인 필요 |
| S14 | 팝업 열림, 팝업 조회 버튼 | 팝업 Form_Load, btnButtonList_UsrButtonList_Click_Detected 가 FindDataMain(`SCM.SCP0013_PRODUCTION_PLAN_LINE_LOAD_POPUP`), InitSpread(`SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`) 호출함 | LinLoad 시트 표시 |

## 3. 업무 흐름도

```
[화면 열기] Form_Load
  → InitControls: GetBucketType(DM0003_GET_BUCKET_TYPE_CODE), GetLastRange(SCM0001_GET_SCP_DAILY_PLAN_PERIOD), GetDayRange(SCM0001_GET_SCP_DAY_PERIOD)
  → GetSpdTitle2(SCM_SYS_GET_SPREAD_TITLE)
  → CreateSpread → InitSpread → GetSpdTitle(SCP0009_GET_SHEET_CALENDAR_3SPAN)

[조회조건 변경]
  cboDivision → GetLastRange + InitSpread
  cboOperationGroup, cboBucketType, chkAll, btnMeasure → InitSpread
  cboPlanDate → Set_FixButtonEnabled → InitSpread, GetDayRange
  cboPlanType, cboPlanSeq → Set_FixButtonEnabled → InitSpread
  cboCellTypeGr → GetLineList(SCP0013_GET_LINE_LIST)
  btnW26, btnW52, btnWLast → GetDayRange

[조회] FindButton
  → Get_IsEditInfo(SCP0013_GET_PLAN_EDIT_INFO)
  → FindData_Main(SCP0013_GET_PRODUCTION_PLAN_LINEBY) → InitSpread
  → Set_Ratio, Set_FixCellColor, Set_FPOperationColor, SetSpreadColumn

[수정] spdMain 값 변경 → SpdMain_Changed → CalculateSum, CalculateDailyQty, CalculateDailyQty2

[저장] SaveButton → SaveData_Line_DT
  → Get_IsSaveYn(SCP0013_GET_PLAN_TYPE_SAVE_YN)
  → SaveProductionPlanLine(SCP0013_SAVE_PRODUCTION_PLAN_LINE_ROW_DATASET)
  → SCM_SYS_LOG_BATCH(PR_SCM_SYS_LOG_BATCH)
  → FindData_Main 재조회

[Fix, Unfix] btnFix, btnUnfix
  → Get_IsSaveYn → SaveData_FixInfo(SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET)
  → SCM_SYS_LOG_BATCH → FindData_Main 재조회

[Load% 팝업] btnLoad → (팝업 연결 확인 필요)
  팝업 Form_Load, btnButtonList → FindDataMain(SCP0013_PRODUCTION_PLAN_LINE_LOAD_POPUP) → InitSpread
```

메서드 안 호출 순서는 경로 추출 기준임. 소스 줄 순서 확인 필요.

## 4. 업무 규칙

| ID | 구분 | 규칙 | 근거 |
|---|---|---|---|
| BR-01 | 저장 가능 판정 | 저장, Fix, Unfix 앞에 `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` 호출함. 결과값별 분기 조건 확인 필요 | Get_IsSaveYn:3442 |
| BR-02 | 저장 순서 | 저장 판정 → 저장 SP → PR_SCM_SYS_LOG_BATCH → FindData_Main 재조회 경로로 연결됨 | flow.csv SaveButton, btnFix, btnUnfix |
| BR-03 | 저장 파라미터 | SaveData_Line_DT 행 컬럼: A, p_active_flag, p_division_id, p_plan_start_yyyymmdd, p_plan_type, p_seq, p_operation_group, p_scm_site_id, p_item_id, p_line_id, p_operation_id, p_measure, p_origin_division_id, p_electrode_type, p_yyyymmdd, p_qty, p_fix, p_loc_flag, p_user_id, p_bucket_type, p_from_yyyymmdd, p_to_yyyymmdd, p_program_id, debug_mode | Fact Pack 4장 |
| BR-04 | p_loc_flag | dsInput 첫 행과 마지막 행(nRowCnt - 1)의 p_loc_flag 읽음. 용도 확인 필요 | SaveData_Line_DT |
| BR-05 | Fix 파라미터 | SaveData_FixInfo 행 컬럼: p_active_flag, p_division_id, p_plan_start_yyyymmdd, p_plan_type, p_seq, p_operation_group, p_scm_site_id, p_line_id, p_item_id, p_operation_id, p_yyyymmdd, p_qty, p_fix_reason, p_origin_division_id, p_electrode_type, p_user_id, p_bucket_type | Fact Pack 4장 |
| BR-06 | Fix, Unfix 구분 | btnFix_Click, btnUnfix_Click 이 같은 SaveData_FixInfo 사용함. p_active_flag 값 차이 확인 필요 | flow.csv |
| BR-07 | 저장 결과 | 저장 결과 result_code, err_code, err_message 읽음. Fix 결과 result_code, result_cnt, err_message 읽음. 코드값별 처리 확인 필요 | Fact Pack 4장 |
| BR-08 | 편집 가능 판정 | `SCP.SCP0013_GET_PLAN_EDIT_INFO` 결과 osp_yn, fp_plan_period, offset, edit_start_date, confirm_yn, date_chk, is_editable, plan_start_yyyymmdd, plan_type, plan_seq, new_edit_mode 를 EditButton, Set_FPOperationColor 가 읽음 | Fact Pack 4장 |
| BR-09 | Plan 코드 기준 | EditButton, Set_FPOperationColor 가 dtPlanType 마지막 행 CODE, dtPlanSeq 첫 행 CODE 읽음. Set_FixButtonEnabled 가 dtPlanSeq 첫 행 CODE 읽음 | Fact Pack 4장 |
| BR-10 | 필수값 | cboDivision 라벨 "Division*", cboOperationGroup 라벨 "Operation Group*" 에 별표 있음. 빈 값 검증 로직 확인 필요 | web_components 1장 |
| BR-11 | 버킷 표시 | cboBucketType DAILY: D_, W_ 표시(1220), M_, W_ 는 chkSum.Checked(1225). WEEKLY: D_ 숨김, W_ 표시, M_ 는 chkSum.Checked. MONTHLY: D_, W_ 숨김, M_ 표시. DAILY 의 W_ 최종값 확인 필요 | SetSpreadColumn 1220~1252 |
| BR-12 | 날짜 컬럼 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 결과 행마다 컬럼 생성함. COLUMN_NAME 에 "B_" 포함 시 Text 컬럼 폭 0 숨김, 그 외 Num 컬럼 폭 70. DAY_CODE "SAT" 파랑, "SUN" 빨강 | InitSpreadDateColumn 410~419 |
| BR-13 | 헤더 병합 | LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME 기준 병합, "SUM" 헤더 병합함. Line 헤더 3행 | InitSpread:331 |
| BR-14 | Fix 셀 색 | Set_FixCellColor 가 division_id, operation_group, scm_site_id, item_id, line_id, operation_id, origin_division_id, electrode_type, FIX_KEY 와 YYYYMMDD, basis_yyyymm, iso_week 로 셀 찾음. 색 값 확인 필요 | Fact Pack 4장 |
| BR-15 | 비율 계산 | Set_Ratio 가 DIVISION_ID, SCM_SITE_ID, OPERATION_ID, LINE_ID, MEASURE 키로 두 행 대조함. 계산식 확인 필요 | Fact Pack 4장 |
| BR-16 | 화면 계산 중 이벤트 | CalculateSum(1269/1430, 1438/1554), CalculateDailyQty(1563/1611, 1669), CalculateDailyQty2(1690/1747), FindData_Main(1976/2139)에서 SpdMain_Changed 해제 후 재연결함. CalculateDailyQty 는 해제 1회, 재연결 2회. 중복 연결 여부 확인 필요 | events.csv |
| BR-17 | 최종 계획 버전 | GetLastPlanVersion 이 PLAN_START_YYYYMMDD, PLAN_TYPE, PLAN_SEQ 읽고 cboPlanDate, cboPlanType, cboPlanSeq 핸들러를 1912~1914 해제, 1959~1961 재연결함. 호출 진입점 확인 필요 | Fact Pack 4장 |
| BR-18 | Measure 컬럼 | CalculateSum, SetFormationYield 가 measure 값으로 분기함. 메타 SCM_MST_SHEET_MEASURE LINE 6행(기본) | Fact Pack 4장, 10장 |
| BR-19 | Model 컬럼 | SetColumnModelVisible 이 pOperationGroup "A" 표시(3916), "P" 숨김(3919). 대상 컬럼 확인 필요 | grid_code |

## 5. 데이터 흐름

| 엔드포인트 | SP | 읽기 테이블 | 쓰기 테이블 | 호출 지점 |
|---|---|---|---|---|
| `biz:CommonData.CommonDataList [code=LookupCommon]` | UP_FX_GetCommonDataList(코드 분기) | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | 필드 dtElectrodeType(77), 팝업 필드 dtOperation(40). 진입점 미연결 |
| `SCP.SCP0013_GET_EXTRA_SPEC` | SCP0013_GET_EXTRA_SPEC | SCM_MST_ITEM_SN | 없음 | GetExtraSpecAll(469). 진입점 미연결 |
| `DM.DM0003_GET_BUCKET_TYPE_CODE` | DM0003_GET_BUCKET_TYPE_CODE | SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | GetBucketType(1760) |
| `SCP.SCP0011_GET_LAST_PLAN_VERSION` | SCP0011_GET_LAST_PLAN_VERSION | SCP_PLAN_VERSION_V | 없음 | GetLastPlanVersion(1922). 진입점 미연결 |
| `SCP.SCP0013_GET_PRODUCTION_PLAN_LINEBY` | SCP0013_GET_PRODUCTION_PLAN_LINEBY | SCM_MST_DIVISION, SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCM_MST_PLANT_SN, SCM_MST_LINE_SN, SCM_MST_SITE, SCP_ANL_PRODUCTION_PLAN, SCM_DNM_PRODUCT_RESULT_V, HIST_SCP_ANL_PRODUCTION_PLAN, SCP_MST_TACT_TIME, SCP_MST_FINAL_ITEM_V, SCM_MST_VENDOR, SCM_MST_SITE_ITEM_PRIORITY, SCP_MST_OUTSOURCING_CAPA, SCP_MST_TACT_TIME_OSP, SCM_MST_LINE_OSP, SCP_MST_FINAL_ITEM, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_MST_ITEM_SN, SCP_MST_ITEM_CELL_CF, SCM_MST_ITEM_CONV_CALC_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_ANL_TACT_TIME, SCP_ANL_WORKING_TIME, SCM_MST_SHEET_MEASURE, SCM_MST_BOM_SN, SCM_MST_ITEM_CLASS_M, SCM_MST_FINAL_ITEM_V | 임시 테이블만(#TBLDYNAMICPIVOT_SCP0013 계열, #JV_ESS_MAP, #ISUZU_SCP0013) | FindData_Main(2051) |
| `biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveProductionPlanLine]` | 다음 행으로 연결 | | | SaveData_Line_DT(2699) |
| `SCP\Analysis\SCP0013_ProductionPlanLine#SaveProductionPlanLine` | SCP0013_SAVE_PRODUCTION_PLAN_LINE_ROW_DATASET | SCP_PLAN_INFO, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_DIVISION, SCM_SYS_CALENDAR_M, SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX, SCM_MST_LINE_SN, SCM_MST_PLANT_SN, SCM_MST_SITE | SCM_SYS_LOG_BATCH, SCP_ANL_PRODUCTION_PLAN_H, SCP_ANL_PRODUCTION_PLAN_FIX_H, UPDATE 별칭 A(대상 확인 필요). 내부 EXEC PR_SCM_SYS_LOG_BATCH_CALL_TRAN, PR_SCP_ANL_PRODUCTION_PLAN_HIST_DATASET, PR_SCP_ANL_PRODUCTION_PLAN_FIX_HIST_DATASET | SaveData_Line_DT(2699) |
| `biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveProductionPlanFix]` | 다음 행으로 연결 | | | SaveData_FixInfo(3170) |
| `SCP\Analysis\SCP0013_ProductionPlanLine#SaveProductionPlanFix` | SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET | SCP_PLAN_INFO, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_DIVISION, SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX, SCM_MST_LINE_SN, SCM_MST_PLANT_SN, SCM_MST_SITE | SCP_ANL_PRODUCTION_PLAN_FIX, SCM_SYS_LOG_BATCH, SCP_ANL_PRODUCTION_PLAN_FIX_H, UPDATE 별칭 A, B, X, DELETE 별칭 A(대상 확인 필요). 내부 EXEC PR_SCM_SYS_LOG_BATCH, PR_SCP_ANL_PRODUCTION_PLAN_FIX_HIST_DATASET | SaveData_FixInfo(3170) |
| `SCP.SCP0013_GET_PLAN_EDIT_INFO` | SCP0013_GET_PLAN_EDIT_INFO | SCM_MST_PLAN_DETAIL, SCM_MST_PLAN, SCM_MST_MODELING, SCM_SYS_CALENDAR_M, SCM_MST_SITE, SCM_MST_DIVISION | 없음 | Get_IsEditInfo(3360) |
| `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` | SCP0013_GET_PLAN_TYPE_SAVE_YN | SCM_MST_MODELING, SCM_MST_PLAN_DETAIL, SCM_MST_PLAN, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | Get_IsSaveYn(3442) |
| `SCP.PR_SCM_SYS_LOG_BATCH` | PR_SCM_SYS_LOG_BATCH | 없음 | SCM_SYS_LOG_BATCH | SCM_SYS_LOG_BATCH(3693) |
| `SCM.SCM_SYS_GET_SPREAD_TITLE` | SCM_SYS_GET_SPREAD_TITLE | SCM_MST_TITLESET_USER, SCM_MST_SHEET_COLUMNS | 없음 | GetSpdTitle2(3759) |
| `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M | 없음 | GetSpdTitle(본 화면 4061, 팝업 568) |
| `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | SCM_MST_DIVISION | 없음 | GetLastRange(4101) |
| `SCP.SCM0001_GET_SCP_DAY_PERIOD` | SCM0001_GET_SCP_DAY_PERIOD | SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | GetDayRange(4116) |
| `SCP.SCP0013_GET_LINE_LIST` | SCP0013_GET_LINE_LIST | SCP_ANL_PRODUCTION_PLAN, SCP_MST_FINAL_ITEM, SCM_MST_LINE_SN | 임시 #TMP_LINE | GetLineList(4152) |
| `SCM.SCP0013_PRODUCTION_PLAN_LINE_LOAD_POPUP` | SCP0013_PRODUCTION_PLAN_LINE_LOAD_POPUP | SCP_ANL_PRODUCTION_PLAN, SCM_MST_SITE, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCP_ANL_WORKING_TIME, SCP_ANL_TACT_TIME, SCM_SYS_CALENDAR_M | 임시 #TBLDYNAMICPIVOT_SCP0013_QTY, _BASE, _SUM. 동적 SQL 있음 | 팝업 FindDataMain(240) |

Fix 저장은 화면이 `SCP.PR_SCM_SYS_LOG_BATCH` 를 호출하고 SP0024 안에서도 PR_SCM_SYS_LOG_BATCH 를 EXEC 함. 로그 중복 기록 여부 확인 필요.

## 6. division, 권한별 변형

Line 시트 메타(SCM_MST_SHEET_COLUMNS)는 14개 division 에서 필수+기본 15컬럼, 선택 0컬럼으로 같음. 차이는 InitSpread 341~370 코드 분기에서 생김.

| 컬럼 | division 앞 2자리 ≠ "EE"(40 제외) | division = "40" | division 앞 2자리 = "EE" |
|---|---|---|---|
| ORIGIN_DIVISION_ID | 숨김 | 숨김 | 표시 |
| ELECTRODE_TYPE | 숨김 | 숨김 | 표시 |
| UNIT | 숨김 | 숨김 | operationGroup "E" 표시, 그 외 숨김 |
| CELL_ID | 숨김 | 숨김 | operationGroup "E" 표시, 그 외 숨김 |
| CELL_TYPE_GROUP_CODE | 숨김 | 표시 | 숨김 |
| EXTRA_SPEC | 숨김 | 표시 | 숨김 |

- 대상 division: 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC
- grid_effective 파서 집계: 40 은 12컬럼(판단불가 5), 그 외 13개 division 은 11컬럼(판단불가 5)
- division, operationGroup 변수가 cboDivision, cboOperationGroup 값인지 확인 필요
- LinLoad 시트는 14개 division 에서 하드코딩 4컬럼으로 같음
- 권한: TB_FX_GroupMenuAuth 13행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 있음. C/R/U/D 컬럼 값은 Fact Pack 에 없음, 확인 필요
- 저장 파라미터에 p_user_id, p_program_id 있음

## 7. 외부 인터페이스

Fact Pack 에 외부 시스템 인터페이스 없음. SP 안 JV ESS 매핑 함수 FN_GET_JV_REAL_ESS_VIRTUAL_LINE_MAP, FN_GET_JV_REAL_ESS_VIRTUAL_SITE_MAP 은 DB 내부 함수임.

## 8. 미확정, 확인 필요

| # | 항목 | 근거 |
|---:|---|---|
| 1 | GetExtraSpecAll(469) 호출 진입점 | 진입점 미연결. RefreshExtraSpec:484 와 관계 확인 필요 |
| 2 | GetLastPlanVersion(1922) 호출 진입점 | 진입점 미연결 |
| 3 | dtElectrodeType(77) LookupCommon 코드값 | 파서 미추출 |
| 4 | BtnLoad_Click 와 팝업 연결, 넘기는 조건값 | 정적 연결 없음 |
| 5 | btnFix, btnUnfix 의 p_active_flag 값 | 같은 SaveData_FixInfo 사용 |
| 6 | SCP0013_GET_PLAN_TYPE_SAVE_YN 결과값별 저장 차단 조건 | 결과 컬럼 미추출 |
| 7 | 저장 result_code 값별 메시지 | 메시지 원문 미추출 |
| 8 | DAILY 버킷 W_ 컬럼 최종 표시값 | 1220, 1225 중복 조건 |
| 9 | SetColumnModelVisible 대상 컬럼 | field 미추출 |
| 10 | Fix 저장 로그 중복 | 화면 호출, SP 안 EXEC 둘 다 있음 |
| 11 | 조회 SP 파라미터 목록, 동적 피벗 컬럼 수 | SP 본문 미추출 |
| 12 | 메뉴 권한 C/R/U/D 값 | 컬럼 값 미추출 |
| 13 | 저장 SP UPDATE, DELETE 별칭 A, B, X 의 실제 테이블 | 별칭만 추출됨 |
| 14 | 주석 처리 호출 10건 | 현행 기능 제외함 |

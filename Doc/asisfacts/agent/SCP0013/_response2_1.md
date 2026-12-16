=== FILE: business_analysis.md ===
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

=== FILE: screen_design.md ===
# SCP0013 화면설계서 (Production Plan Line)

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0013 |
| 화면명 | Production Plan Line(클래스 SCP0013_ProductionPlanLine) |
| 팝업 | SCP0013_ProductionPlanLineLoadPopup, Text "Line Load(%) Popup" |
| 메뉴 위치 | 확인 필요 |
| 시트 | Line(본 화면 spdMain), LinLoad(팝업 spdMain) |
| Grid 구성 | HYBRID: META(프레임워크) + DB루프(코드) + HARDCODED |
| 공통 버튼 | FindButton(조회), SaveButton(저장) |

## 2. 화면 레이아웃

props.csv 에 SplitContainer 없음. 분할은 Dock 값과 controls.csv parent 체인으로 정함.

### 2-1. 본 화면

```
SCP0013_ProductionPlanLine (this)
├─ usrConditionPanel1  [Dock Top, 1336×97, UsrPanelType HidePanel]  ← 조회조건 영역, 높이 97px 고정
│   └─ usrLayoutControl2  [Dock Fill, 1336×97, Text "usrLayoutControl2"]
│       ├─ 콤보: cboDivision, cboOperationGroup, cboPlanDate, cboPlanType, cboPlanSeq, cboBucketType
│       ├─ 체크 목록: cboCellTypeGr, cboElectrode, clbPlantSite, clbLine, clbExtraSpec
│       ├─ 입력: dCalendar, txtItemId, txtModel, txtNickName
│       ├─ 체크박스: chkAll, chkSum, chkLineAssign
│       └─ 버튼: btnItemId, btnW26, btnW52, btnWLast, btnLoad, btnFix, btnUnfix, btnNew, btnMeasure
├─ spdMain  [parent this, Dock 확인 필요, Size 확인 필요]  ← 그리드 영역, 나머지 높이
│   └─ spdMain_Sheet1 → 시트 Line
└─ usrButton1  [parent 없음, 75×23]  ← 배치 위치 확인 필요
```

| 영역 | 높이 | 비율 |
|---|---|---|
| 조회조건 usrConditionPanel1 | 97px | 폼 전체 높이 미추출, 비율 확인 필요 |
| 그리드 spdMain | 나머지 | 확인 필요 |

조회조건 LayoutControlItem 크기(props.csv 확인분): Division 220×25, Operation Group* 201×25, Cell Type Gr 209×25, Electrode 161×25, Extra Spec 161×25, W26, W52, W 버튼 칸 60×25. 나머지 항목 좌표 확인 필요.

### 2-2. 팝업 SCP0013_ProductionPlanLineLoadPopup

```
SCP0013_ProductionPlanLineLoadPopup (this, Text "Line Load(%) Popup")
├─ usrConditionPanel1  [Dock Top, 1199×52, HidePanel]  ← 8.5% (52/613)
│   └─ usrLayoutControl2  [Dock Fill, 1199×52]
│       ├─ baseInfoLbl  [EmptySpaceItem 619×32, Text = lblTxt]
│       ├─ emptySpaceItem1  [371×32]
│       └─ layoutControlItem6 [189×32] → btnButtonList [185×28]
├─ spdMain  [Dock Fill, 1199×561]  ← 91.5% (561/613)
│   └─ spdMain_Sheet1 → 시트 LinLoad
└─ usrLayoutControl1  [Dock Fill, 657×184, parent 미추출]  ← 사용 위치 확인 필요
```

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(props.csv Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrLayoutControl1 | UsrLayoutControl(팝업) | 확인 필요 | | | | 레이아웃 영역 |
| usrConditionPanel1 | UsrConditionPanel(본 화면, 팝업) | 없음 | HidePanel | | | 조회조건 패널 |
| usrLayoutControl2 | UsrLayoutControl(본 화면, 팝업) | "usrLayoutControl2" | | | | 조회조건 레이아웃 |
| btnButtonList | UsrButtonList(팝업) | 확인 필요 | | | btnButtonList_UsrButtonList_Click_Detected | 팝업 버튼 묶음 |
| spdMain | FpSpread(본 화면, 팝업) | 없음 | | | SpdMain_CellDoubleClick, SpdMain_TopChange, SpdMain_CellClick, SpdMain_ClipboardPasting, SpdMain_ClipboardPasted | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 시트 Line / LinLoad | | | dsdmLine.Changed → SpdMain_Changed | FlexGrid 데이터 |
| usrButton1 | UsrButton | 확인 필요 | | | 없음 | 용도 확인 필요 |
| dCalendar | UsrDateRangePicker3 | 확인 필요 | GetDayRange 결과 | 확인 필요 | 없음 | Wijmo InputDate 2개(기간) |
| chkAll | UsrCheckBox | "ALL" | 확인 필요 | N | ChkAll_CheckedChanged | 체크박스 |
| btnWLast | UsrButton | "W" | | | BtnWLast_Click | 버튼 |
| btnW52 | UsrButton | "W52" | | | BtnW52_Click | 버튼 |
| btnW26 | UsrButton | "W26" | | | BtnW26_Click | 버튼 |
| clbLine | UsrCheckedList2 | 확인 필요 | `SCP.SCP0013_GET_LINE_LIST` 결과 | 확인 필요 | 없음 | Wijmo MultiSelect |
| clbPlantSite | UsrCheckedList2 | 확인 필요 | 확인 필요 | 확인 필요 | ClbPlantSite_SelectedIndexChanged | Wijmo MultiSelect |
| btnLoad | UsrButton | "Load%" | | | BtnLoad_Click | 버튼, 팝업 열기 |
| btnUnfix | UsrButton | "Unfix" | | | btnUnfix_Click | 버튼 |
| btnFix | UsrButton | "Fix" | 활성 여부 Set_FixButtonEnabled 결정 | | btnFix_Click | 버튼 |
| btnItemId | UsrButton | 확인 필요 | | | btnItemId_Click | 버튼 |
| txtItemId | UsrTextBox | 확인 필요 | | N | 없음 | input text |
| cboOperationGroup | UsrCombo | "Operation Group*" | 확인 필요 | Y | CboOperationGroup_SelectedIndexChanged | Wijmo ComboBox |
| cboDivision | UsrCombo | "Division*" | 확인 필요 | Y | CboDivision_SelectedIndexChanged | Wijmo ComboBox |
| cboPlanSeq | UsrCombo | 확인 필요(LayoutItem SEQ) | 확인 필요 | 확인 필요 | CboPlanSeq_SelectedIndexChanged | Wijmo ComboBox |
| cboPlanDate | UsrCombo | 확인 필요(LayoutItem PlanDate) | 확인 필요 | 확인 필요 | CboPlanDate_SelectedIndexChanged | Wijmo ComboBox |
| cboPlanType | UsrCombo | 확인 필요(LayoutItem PlanType) | 확인 필요 | 확인 필요 | CboPlanType_SelectedIndexChanged | Wijmo ComboBox |
| cboBucketType | UsrCombo | 확인 필요(LayoutItem lblBucket) | `DM.DM0003_GET_BUCKET_TYPE_CODE` 결과. 값 DAILY, WEEKLY, MONTHLY | 확인 필요 | cboBucketType_SelectedIndexChanged | Wijmo ComboBox |
| cboElectrode | UsrCheckedList | "Electrode" | LookupCommon 코드 확인 필요 | N | 없음 | Wijmo MultiSelect |
| btnNew | UsrButton | "NEW" | | | BtnNew_Click | 버튼 |
| txtNickName | TextBox | 확인 필요 | | N | 없음 | input text |
| btnMeasure | UsrButton | 확인 필요 | | | BtnMeasure_Click | 버튼 |
| chkSum | UsrCheckBox | "Sum" | Checked true, Visible false | N | chkSum_CheckedChanged | 숨김 체크박스 |
| cboCellTypeGr | UsrCheckedList | "Cell Type Gr" | 확인 필요 | N | CboCellTypeGr_SelectedIndexChanged | Wijmo MultiSelect |
| chkLineAssign | UsrCheckBox | "Line Assign" | Checked true, Visible false | N | 없음 | 숨김 체크박스 |
| txtModel | UsrTextBox | 확인 필요(LayoutItem layModel) | | N | 없음 | input text |
| clbExtraSpec | UsrCheckedList2 | "Extra Spec" | `SCP.SCP0013_GET_EXTRA_SPEC` 결과(진입점 확인 필요) | N | 없음 | Wijmo MultiSelect |

## 4. 그리드 명세

### 4-1. Line (본 화면, META+코드연결)

메타 컬럼(SCM_MST_SHEET_COLUMNS 27행, SetSheetHeaderColumn@InitSpread:331). 컬럼 타입은 메타 CELL_CONTROL_OBJECT_TYPE_CODE 값 미추출, 확인 필요. 편집 가능 여부는 FIXED_FLAG, is_editable 값 미추출, 확인 필요.

| 컬럼 | 헤더 | 출처 | 40 | 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 편집 |
|---|---|---|---|---|---|---|
| DIVISION_ID | Div | META | 표시 | 표시 | 표시 | 확인 필요 |
| SCM_SITE_DESCRIPTION | Plant Site | META | 표시 | 표시 | 표시 | 확인 필요 |
| OPERATION_GROUP_NAME | Operation Group | META | 표시 | 표시 | 표시 | 확인 필요 |
| OPERATION_ID | Operation ID | META | 표시 | 표시 | 표시 | 확인 필요 |
| LINE_ID | Line | META | 표시 | 표시 | 표시 | 확인 필요 |
| ITEM_ID | Material | META | 표시 | 표시 | 표시 | 확인 필요 |
| MODEL_ID | Model | META | 표시 | 표시 | 표시 | 확인 필요. SetColumnModelVisible 대상 여부 확인 필요 |
| NICK_NAME | Nick Name | META | 표시 | 표시 | 표시 | 확인 필요 |
| MEASURE_NAME | Measure | META | 표시 | 표시 | 표시 | 확인 필요 |
| EXTRA_SPEC | Extra Spec | META + 코드 370 | 표시 | 숨김 | 숨김 | 확인 필요 |
| CELL_TYPE_GROUP_CODE | Cell Type Gr | META + 코드 346, 348, 356 | 표시 | 숨김 | 숨김 | 확인 필요 |
| ORIGIN_DIVISION_ID | Origin Div | META + 코드 341, 354 | 숨김 | 숨김 | 표시 | 확인 필요 |
| ELECTRODE_TYPE | Electrode Type | META + 코드 342, 355 | 숨김 | 숨김 | 표시 | 확인 필요 |
| UNIT | Unit | META + 코드 343, 360, 365 | 숨김 | 숨김 | Operation Group "E" 표시 | 확인 필요 |
| CELL_ID | Cell Model | META + 코드 350, 361, 366 | 숨김 | 숨김 | Operation Group "E" 표시 | 확인 필요 |
| CP_KEY, DIVISION_NAME, FIX_KEY, FROM_YYYYMMDD, KEY_IDX, MEASURE, OPERATION_GROUP, PLAN_SEQ, PLAN_START_YYYYMMDD, PLAN_TYPE, SCM_SITE_ID, TO_YYYYMMDD | 컬럼명 또는 Div, Measure, Operation Group, Plant Site Id | META 숨김 | 숨김 | 숨김 | 숨김 | 해당 없음 |

날짜 컬럼(DB루프, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 결과 dsSpdTitle):

| 조건 | 생성 | 폭 | 표시 |
|---|---|---:|---|
| COLUMN_NAME 에 "B_" 포함 | AddTextColumn | 0 | 숨김 |
| 그 외 | AddNumColumn | 70 | 표시. DAY_CODE "SAT" 파랑, "SUN" 빨강 |

| cboBucketType | D_ | W_ | M_ |
|---|---|---|---|
| DAILY | 표시 | 1220 표시, 1225 chkSum.Checked. 최종값 확인 필요 | chkSum.Checked |
| WEEKLY | 숨김 | 표시 | chkSum.Checked |
| MONTHLY | 숨김 | 숨김 | 표시 |

헤더 3행. 0행 LARGE_CLASS_LABEL_NAME 병합, 1행 SMALL_CLASS_LABEL_NAME 병합, "SUM" 헤더 병합 있음. 날짜 컬럼 편집 가능 범위는 SCP0013_GET_PLAN_EDIT_INFO 결과(edit_start_date, is_editable 등)로 정함, 조건식 확인 필요.

### 4-2. LinLoad (팝업, 코드 하드코딩 전용)

| 순서 | 컬럼 | 헤더 | 타입 | 폭 | 출처 | 편집 |
|---:|---|---|---|---:|---|---|
| 1 | SCM_SITE_ID | Plant Site | Combo | 150 | HARDCODED(157), 데이터 Data_SCP.Common(AllPlantSite) | 확인 필요 |
| 2 | FACTORY_NAME | Building | Text | 160 | HARDCODED(158) | 확인 필요 |
| 3 | OPERATION_ID | Operation | Combo | 150 | HARDCODED(159), LookupCommon SCP_PLAN_OPERATION | 확인 필요 |
| 4 | LINE_NAME | Line | Text | 80 | HARDCODED(160) | 확인 필요 |
| 5~ | 날짜 컬럼 | COLUMN_LABEL_NAME | Num 70 / Text 0 | | DB루프(321, 325) | 확인 필요 |

1~4 컬럼은 ColumnHeaderSpanRow(162~165)로 헤더 행 병합함. 날짜 컬럼 D_ 숨김, W_ 표시, M_ 숨김(SetSpreadColumn 394~404). 14개 division 차이 없음.

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 Load | Form_Load(본 화면) | InitControls, GetSpdTitle2, CreateSpread | `DM.DM0003_GET_BUCKET_TYPE_CODE`, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, `SCM.SCM_SYS_GET_SPREAD_TITLE`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | cboBucketType, dCalendar, Line 헤더 |
| FindButton | FindButton | Get_IsEditInfo, FindData_Main | `SCP.SCP0013_GET_PLAN_EDIT_INFO`, `SCP.SCP0013_GET_PRODUCTION_PLAN_LINEBY`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | Line 데이터, Fix 셀 색, 편집 영역 색 |
| SaveButton | SaveButton | SaveData_Line_DT | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveProductionPlanLine], `SCP\Analysis\SCP0013_ProductionPlanLine#SaveProductionPlanLine`, `SCP.PR_SCM_SYS_LOG_BATCH`, `SCP.SCP0013_GET_PRODUCTION_PLAN_LINEBY` | 저장 후 재조회 |
| btnFix | btnFix_Click | Get_IsSaveYn, SaveData_FixInfo | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveProductionPlanFix], `SCP\Analysis\SCP0013_ProductionPlanLine#SaveProductionPlanFix`, `SCP.PR_SCM_SYS_LOG_BATCH`, `SCP.SCP0013_GET_PRODUCTION_PLAN_LINEBY` | Fix 저장 후 재조회 |
| btnUnfix | btnUnfix_Click | Get_IsSaveYn, SaveData_FixInfo | btnFix 와 같음 | Unfix 저장 후 재조회 |
| btnNew | BtnNew_Click | FindData_Main, Get_IsEditInfo, Get_IsSaveYn | `SCP.SCP0013_GET_PRODUCTION_PLAN_LINEBY`, `SCP.SCP0013_GET_PLAN_EDIT_INFO`, `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 조회와 차이 확인 필요 |
| btnMeasure | BtnMeasure_Click | InitSpread | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | Line 헤더 재생성 |
| btnW26 | BtnW26_Click | GetDayRange | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | dCalendar |
| btnW52 | BtnW52_Click | GetDayRange | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | dCalendar |
| btnWLast | BtnWLast_Click | GetDayRange | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | dCalendar |
| btnLoad | BtnLoad_Click | GetCheckedListValue 917, 931~933 | 정적 연결 없음 | 팝업 호출 확인 필요 |
| btnItemId | btnItemId_Click | GetCheckedListValue 826 | 없음 | 확인 필요 |
| cboBucketType 변경 | cboBucketType_SelectedIndexChanged | InitSpread | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 버킷 컬럼 표시 |
| chkSum 변경 | chkSum_CheckedChanged | 확인 필요 | 없음 | M_, W_ 표시(SetSpreadColumn 기준) |
| chkAll 변경 | ChkAll_CheckedChanged | InitSpread | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | Line 헤더 재생성 |
| cboOperationGroup 변경 | CboOperationGroup_SelectedIndexChanged | InitSpread | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | UNIT, CELL_ID 표시 변경(EE) |
| cboDivision 변경 | CboDivision_SelectedIndexChanged | InitSpread, GetLastRange | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | division 컬럼 표시, 기간 |
| clbPlantSite 변경 | ClbPlantSite_SelectedIndexChanged | 확인 필요 | 없음 | 확인 필요 |
| cboPlanDate 변경 | CboPlanDate_SelectedIndexChanged | Set_FixButtonEnabled, InitSpread, GetDayRange | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, `SCP.SCM0001_GET_SCP_DAY_PERIOD` | btnFix 활성, 기간 |
| cboPlanType 변경 | CboPlanType_SelectedIndexChanged | Set_FixButtonEnabled, InitSpread | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | btnFix 활성 |
| cboPlanSeq 변경 | CboPlanSeq_SelectedIndexChanged | Set_FixButtonEnabled, InitSpread | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | btnFix 활성 |
| cboCellTypeGr 변경 | CboCellTypeGr_SelectedIndexChanged | GetLineList | `SCP.SCP0013_GET_LINE_LIST` | clbLine 목록 |
| 셀 값 변경 | SpdMain_Changed | CalculateSum, CalculateDailyQty, CalculateDailyQty2 | 없음 | 합계, 일 수량 |
| 셀 클릭 | SpdMain_CellClick | 확인 필요 | 없음 | 확인 필요 |
| 셀 더블클릭 | SpdMain_CellDoubleClick | 확인 필요 | 없음 | 확인 필요 |
| 스크롤 | SpdMain_TopChange | 확인 필요 | 없음 | 확인 필요 |
| 붙여넣기 전 | SpdMain_ClipboardPasting | 확인 필요 | 없음 | 확인 필요 |
| 붙여넣기 후 | SpdMain_ClipboardPasted | 확인 필요 | 없음 | 확인 필요 |
| 팝업 Load | Form_Load(팝업) | FindDataMain, InitSpread | `SCM.SCP0013_PRODUCTION_PLAN_LINE_LOAD_POPUP`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | LinLoad 데이터 |
| 팝업 버튼 | btnButtonList_UsrButtonList_Click_Detected | FindDataMain, InitSpread | `SCM.SCP0013_PRODUCTION_PLAN_LINE_LOAD_POPUP`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | LinLoad 재조회 |
| 진입점 미연결 | GetExtraSpecAll(469) | 확인 필요 | `SCP.SCP0013_GET_EXTRA_SPEC` | clbExtraSpec 목록 추정 불가, 확인 필요 |
| 진입점 미연결 | GetLastPlanVersion(1922) | 콤보 핸들러 해제 후 값 설정, 재연결 | `SCP.SCP0011_GET_LAST_PLAN_VERSION` | cboPlanDate, cboPlanType, cboPlanSeq |
| 진입점 미연결 | 필드 dtElectrodeType(77), 팝업 dtOperation(40) | 코드 목록 조회 | `biz:CommonData.CommonDataList` [code=LookupCommon] | cboElectrode, LinLoad OPERATION_ID 콤보 |

## 6. 검증, 메시지

| 항목 | 내용 |
|---|---|
| 필수 표시 | cboDivision "Division*", cboOperationGroup "Operation Group*". 빈 값 메시지 원문 확인 필요 |
| 저장 가능 판정 | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` 결과로 저장, Fix, Unfix 진행 여부 판정함. 차단 메시지 확인 필요 |
| 저장 결과 | result_code, err_code, err_message 읽음. 표시 메시지 원문 확인 필요 |
| Fix 결과 | result_code, result_cnt, err_message 읽음. 표시 메시지 원문 확인 필요 |
| 편집 영역 | `SCP.SCP0013_GET_PLAN_EDIT_INFO` 결과 is_editable, edit_start_date, confirm_yn, date_chk 등으로 편집 가능 셀 판정함. 조건식 확인 필요 |

## 7. 권한

| 항목 | 사실 |
|---|---|
| 메뉴 권한 메타 | TB_FX_GroupMenuAuth 13행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 |
| C/R/U/D 값 | Fact Pack 에 없음, 확인 필요 |
| 기록 사용자 | 저장 파라미터 p_user_id, p_program_id |
| 버튼 활성 | btnFix 는 Set_FixButtonEnabled 가 결정함. btnUnfix, SaveButton 활성 조건 확인 필요 |

## 8. To-Be 전환 메모

| 항목 | AS-IS | To-Be |
|---|---|---|
| Grid | FpSpread, 헤더 3행 병합 | Wijmo FlexGrid, columnHeaders 3행 + allowMerging |
| 날짜 컬럼 | SCP0009_GET_SHEET_CALENDAR_3SPAN 결과로 InitSpreadDateColumn 루프 생성 | 같은 결과로 컬럼 배열 동적 생성. "B_" 컬럼 숨김, SAT/SUN 글자색 유지 |
| 버킷 표시 | SetSpreadColumn 태그 접두어 D_, W_, M_ | 컬럼 visible 을 cboBucketType, chkSum 상태로 계산 |
| division 표시 | InitSpread 341~370 코드 분기 | DB MODE 기준 메타(SCM_MST_SHEET_COLUMNS DIVISION_ID 행)로 옮길 수 있는지 확인 필요 |
| 계산 중 이벤트 | dsdmLine.Changed 해제, 재연결 | 계산 중 cellEditEnded 처리 억제 플래그 사용 |
| 체크 목록 | UsrCheckedList, UsrCheckedList2 | Wijmo MultiSelect |
| BIZ 저장 | `biz:AppService.GeneralRunProcedureCustomTable` | BE Service → MyBatis SP 호출 |
| SP 변환 | #TBLDYNAMICPIVOT_SCP0013 계열 임시 테이블, STRING_SPLIT(SCP0013_GET_PRODUCTION_PLAN_LINEBY, SCP0013_GET_LINE_LIST, SCP0013_PRODUCTION_PLAN_LINE_LOAD_POPUP) | Oracle 19c GTT 또는 WITH 절, STRING_SPLIT 대체 함수로 변환. 동적 피벗 컬럼 수 1000 한도 확인 필요 |
| 팝업 | 별도 Form | 모달 팝업. btnLoad 에서 넘기는 조건값 확인 필요 |

## 9. 미확정

| # | 항목 |
|---:|---|
| 1 | 조회조건 라벨 원문 10건(cboPlanDate, cboPlanType, cboPlanSeq, cboBucketType, dCalendar, clbPlantSite, clbLine, txtItemId, txtModel, txtNickName) |
| 2 | spdMain Dock, Size, 본 화면 그리드 비율 |
| 3 | usrButton1, 팝업 usrLayoutControl1 배치와 용도 |
| 4 | BtnLoad_Click 와 팝업 연결 |
| 5 | btnFix, btnUnfix 의 p_active_flag 값 |
| 6 | DAILY 버킷 W_ 최종 표시값 |
| 7 | SetColumnModelVisible 대상 컬럼 |
| 8 | ClbPlantSite_SelectedIndexChanged, btnItemId_Click, SpdMain_CellClick, SpdMain_CellDoubleClick, SpdMain_TopChange, SpdMain_ClipboardPasting, SpdMain_ClipboardPasted, chkSum_CheckedChanged 처리 내용 |
| 9 | Line 컬럼 타입, 편집 가능 여부 |
| 10 | 메시지 원문, 권한 C/R/U/D 값 |

=== FILE: unit_test.md ===
# SCP0013 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0013-001 | 초기화 | 로그인, 메뉴 권한 있음 | 화면 열기 | 없음 | cboBucketType 에 DAILY, WEEKLY, MONTHLY 목록 표시됨 | Form_Load, GetBucketType, `DM.DM0003_GET_BUCKET_TYPE_CODE`, DM0003_GET_BUCKET_TYPE_CODE |
| TC-SCP0013-002 | 초기화 | 화면 열림 | 화면 열린 뒤 dCalendar 기간 확인 | 없음 | dCalendar 에 SP 결과 기간 설정됨 | Form_Load, GetDayRange, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, SCM0001_GET_SCP_DAY_PERIOD |
| TC-SCP0013-003 | 초기화 | 화면 열림 | GetLastRange 호출 결과 확인 | 기본 cboDivision 값 | SCM0001_GET_SCP_DAILY_PLAN_PERIOD 결과로 기간 범위 설정됨. 반영 컨트롤 확인 필요 | Form_Load, GetLastRange, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` |
| TC-SCP0013-004 | 초기화 | 화면 열림 | 사용자 컬럼 설정 조회 확인 | SCM_MST_TITLESET_USER 행 있는 사용자 | SCM_SYS_GET_SPREAD_TITLE 결과 1건 이상 반환됨 | Form_Load, GetSpdTitle2, `SCM.SCM_SYS_GET_SPREAD_TITLE`, SCM_SYS_GET_SPREAD_TITLE |
| TC-SCP0013-005 | 그리드 | 화면 열림 | spdMain 헤더 확인 | 없음 | 시트 Line 헤더 3행. LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME 병합, "SUM" 병합 있음 | Line, CreateSpread, InitSpread, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, SCP0009_GET_SHEET_CALENDAR_3SPAN |
| TC-SCP0013-006 | 그리드 | 화면 열림 | spdMain 메타 컬럼 표시 확인 | cboDivision = 81 | DIVISION_ID, SCM_SITE_DESCRIPTION, OPERATION_GROUP_NAME, OPERATION_ID, LINE_ID, ITEM_ID, MODEL_ID, NICK_NAME, MEASURE_NAME 표시. CP_KEY, FIX_KEY 등 숨김 12컬럼 미표시 | Line, SetSheetHeaderColumn |
| TC-SCP0013-007 | 그리드 | 화면 열림 | 날짜 컬럼 확인 | 토, 일 포함 기간 | "B_" 포함 컬럼 폭 0 숨김. 그 외 Num 폭 70. SAT 파랑, SUN 빨강 | Line, InitSpreadDateColumn, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0013-008 | 그리드 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 결과 0행 | cboDivision 변경으로 InitSpread 실행 | SCM_SYS_CALENDAR_M 에 기간 행 없음 | 날짜 컬럼 생성 0건, 메타 컬럼만 표시. 오류 메시지 여부 확인 필요 | Line, InitSpreadDateColumn, SCP0009_GET_SHEET_CALENDAR_3SPAN |
| TC-SCP0013-009 | 조회 | cboDivision, cboOperationGroup, cboPlanDate, cboPlanType, cboPlanSeq 선택 | FindButton 클릭 | Division 81, Operation Group 확인 필요 | Line 데이터 표시. SetSpreadColumn, Set_Ratio 실행됨 | FindButton, FindData_Main, `SCP.SCP0013_GET_PRODUCTION_PLAN_LINEBY`, SCP0013_GET_PRODUCTION_PLAN_LINEBY |
| TC-SCP0013-010 | 조회 | TC-009 조건 | FindButton 클릭 후 편집 영역 색 확인 | 같음 | GET_PLAN_EDIT_INFO 결과 is_editable, edit_start_date 기준으로 Set_FPOperationColor 색 표시. 색 값 확인 필요 | FindButton, Get_IsEditInfo, `SCP.SCP0013_GET_PLAN_EDIT_INFO`, SCP0013_GET_PLAN_EDIT_INFO |
| TC-SCP0013-011 | 조회 | 조건에 맞는 SCP_ANL_PRODUCTION_PLAN 행 없음 | FindButton 클릭 | 데이터 없는 txtItemId 값 | Line 데이터 0행. 헤더 유지. 안내 메시지 확인 필요 | FindButton, `SCP.SCP0013_GET_PRODUCTION_PLAN_LINEBY` |
| TC-SCP0013-012 | 조회 | Fix 저장된 행 있음 | FindButton 클릭 | FIX_KEY 값 있는 행 | FIX_KEY, YYYYMMDD 일치 셀에 Set_FixCellColor 색 표시 | Set_FixCellColor, `SCP.SCP0013_GET_PRODUCTION_PLAN_LINEBY` |
| TC-SCP0013-013 | 저장 | 조회 완료, 편집 가능 셀 있음 | spdMain 수량 수정 후 SaveButton 클릭 | p_qty 변경 1건 | 저장 전 SCP0013_GET_PLAN_TYPE_SAVE_YN 호출됨 | SaveButton, SaveData_Line_DT, Get_IsSaveYn, `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, SCP0013_GET_PLAN_TYPE_SAVE_YN |
| TC-SCP0013-014 | 저장 | SAVE_YN 결과 저장 불가 | SaveButton 클릭 | 저장 불가 Plan Type | 저장 SP 호출 안 함. 차단 메시지 원문 확인 필요 | SaveButton, `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` |
| TC-SCP0013-015 | 저장 | SAVE_YN 결과 저장 가능 | SaveButton 클릭 | p_qty 변경 1건 | SCP_ANL_PRODUCTION_PLAN 수량 반영. SCP_ANL_PRODUCTION_PLAN_H 이력 1건 이상 | SaveButton, `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveProductionPlanLine], `SCP\Analysis\SCP0013_ProductionPlanLine#SaveProductionPlanLine`, SCP0013_SAVE_PRODUCTION_PLAN_LINE_ROW_DATASET |
| TC-SCP0013-016 | 저장 | TC-015 저장 성공 | 저장 후 로그 테이블 확인 | 없음 | SCM_SYS_LOG_BATCH 행 추가됨. 이후 Line 재조회됨 | SaveButton, SCM_SYS_LOG_BATCH, `SCP.PR_SCM_SYS_LOG_BATCH`, PR_SCM_SYS_LOG_BATCH, FindData_Main |
| TC-SCP0013-017 | 저장 | SP 오류 반환 조건 | SaveButton 클릭 | 오류 유발 데이터 확인 필요 | result_code 오류값, err_code, err_message 표시. 재조회 여부 확인 필요 | SaveData_Line_DT, `SCP\Analysis\SCP0013_ProductionPlanLine#SaveProductionPlanLine` |
| TC-SCP0013-018 | 저장 | 조회 완료, btnFix 활성 | 셀 선택 후 btnFix 클릭 | 선택 셀 1건 | Get_IsSaveYn 호출 후 SCP_ANL_PRODUCTION_PLAN_FIX 반영. FIX_KEY 색 표시 | btnFix_Click, SaveData_FixInfo, `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveProductionPlanFix], `SCP\Analysis\SCP0013_ProductionPlanLine#SaveProductionPlanFix`, SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET |
| TC-SCP0013-019 | 저장 | TC-018 실행 | Fix 후 이력, 로그 확인 | 없음 | SCP_ANL_PRODUCTION_PLAN_FIX_H, SCM_SYS_LOG_BATCH 행 추가. 로그 건수(화면 호출, SP 안 EXEC) 확인 필요 | btnFix_Click, `SCP.PR_SCM_SYS_LOG_BATCH`, SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET |
| TC-SCP0013-020 | 저장 | Fix SP 오류 조건 | btnFix 클릭 | 오류 유발 데이터 확인 필요 | result_code 오류값, err_message 표시. result_cnt 확인 | btnFix_Click, SaveData_FixInfo |
| TC-SCP0013-021 | 저장 | Fix 된 셀 있음 | 셀 선택 후 btnUnfix 클릭 | FIX_KEY 셀 1건 | Fix 해제 반영 후 재조회. p_active_flag 값 확인 필요 | btnUnfix_Click, SaveData_FixInfo, `SCP\Analysis\SCP0013_ProductionPlanLine#SaveProductionPlanFix`, `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` |
| TC-SCP0013-022 | 이벤트 | 조회조건 선택 | btnNew 클릭 | TC-009 조건 | GET_PLAN_EDIT_INFO, GET_PLAN_TYPE_SAVE_YN, GET_PRODUCTION_PLAN_LINEBY 호출됨. FindButton 과 차이 확인 필요 | BtnNew_Click, `SCP.SCP0013_GET_PRODUCTION_PLAN_LINEBY`, `SCP.SCP0013_GET_PLAN_EDIT_INFO`, `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` |
| TC-SCP0013-023 | 이벤트 | 화면 열림 | btnMeasure 클릭 | 없음 | Line 헤더 재생성됨 | BtnMeasure_Click, InitSpread, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0013-024 | 이벤트 | 화면 열림 | btnW26 클릭 | 없음 | dCalendar 기간 변경. 26주 기간 값 확인 필요 | BtnW26_Click, GetDayRange, `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| TC-SCP0013-025 | 이벤트 | 화면 열림 | btnW52 클릭 | 없음 | dCalendar 기간 변경. 52주 기간 값 확인 필요 | BtnW52_Click, GetDayRange, `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| TC-SCP0013-026 | 이벤트 | 화면 열림 | btnWLast 클릭 | 없음 | dCalendar 기간 변경. 기간 값 확인 필요 | BtnWLast_Click, GetDayRange, `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| TC-SCP0013-027 | 이벤트 | clbPlantSite, clbLine, cboElectrode 체크 | btnLoad 클릭 | 체크 값 1건 이상 | GetCheckedListValue 로 체크 값 읽음. 팝업 SCP0013_ProductionPlanLineLoadPopup 열림 여부 확인 필요 | BtnLoad_Click |
| TC-SCP0013-028 | 그리드 | 팝업 열림 | 팝업 Load 확인 | 본 화면 조건값(확인 필요) | LinLoad 데이터 표시 | Form_Load(팝업), FindDataMain, `SCM.SCP0013_PRODUCTION_PLAN_LINE_LOAD_POPUP`, SCP0013_PRODUCTION_PLAN_LINE_LOAD_POPUP |
| TC-SCP0013-029 | 그리드 | 팝업 열림 | spdMain 컬럼 확인 | 없음 | Plant Site(150), Building(160), Operation(150), Line(80) 4컬럼, 헤더 병합. 날짜 D_ 숨김, W_ 표시, M_ 숨김 | LinLoad, InitSpread, SetSpreadColumn, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0013-030 | 이벤트 | 팝업 열림 | btnButtonList 클릭 | 없음 | LinLoad 재조회됨 | btnButtonList_UsrButtonList_Click_Detected, `SCM.SCP0013_PRODUCTION_PLAN_LINE_LOAD_POPUP` |
| TC-SCP0013-031 | 조회 | 팝업 조건에 데이터 없음 | 팝업 Load | 데이터 없는 라인 | LinLoad 0행, 헤더 유지 | LinLoad, `SCM.SCP0013_PRODUCTION_PLAN_LINE_LOAD_POPUP` |
| TC-SCP0013-032 | 이벤트 | 조회 완료 | cboBucketType DAILY 선택 | DAILY, chkSum Checked true | D_ 표시, M_ 표시. W_ 최종값 확인 필요 | cboBucketType_SelectedIndexChanged, SetSpreadColumn, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0013-033 | 이벤트 | 조회 완료 | cboBucketType WEEKLY 선택 | WEEKLY, chkSum Checked true | D_ 숨김, W_ 표시, M_ 표시 | cboBucketType_SelectedIndexChanged, Line |
| TC-SCP0013-034 | 이벤트 | 조회 완료 | cboBucketType MONTHLY 선택 | MONTHLY | D_, W_ 숨김, M_ 표시 | cboBucketType_SelectedIndexChanged, Line |
| TC-SCP0013-035 | 이벤트 | chkSum 숨김 상태 | chkSum.Checked 값 변경(코드 시험) | false | WEEKLY 에서 M_ 숨김. 핸들러 처리 확인 필요 | chkSum_CheckedChanged, SetSpreadColumn |
| TC-SCP0013-036 | 이벤트 | 화면 열림 | chkAll 체크 변경 | true → false | Line 헤더 재생성됨. 표시 차이 확인 필요 | ChkAll_CheckedChanged, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0013-037 | 이벤트 | cboDivision = EE | cboOperationGroup 변경 | "E" → 그 외 | UNIT, CELL_ID 표시 → 숨김 | CboOperationGroup_SelectedIndexChanged, InitSpread, Line |
| TC-SCP0013-038 | 이벤트 | 화면 열림 | cboDivision 변경 | 81 → 40 | 기간 재계산, Line 헤더 재생성, CELL_TYPE_GROUP_CODE, EXTRA_SPEC 표시 | CboDivision_SelectedIndexChanged, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0013-039 | 이벤트 | 화면 열림 | clbPlantSite 선택 변경 | Plant Site 1건 | 서버 호출 없음. 화면 처리 확인 필요 | ClbPlantSite_SelectedIndexChanged |
| TC-SCP0013-040 | 이벤트 | 화면 열림 | cboPlanDate 변경 | 다른 Plan Date | Set_FixButtonEnabled 실행, btnFix 활성 변경, dCalendar 기간 변경 | CboPlanDate_SelectedIndexChanged, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0013-041 | 이벤트 | 화면 열림 | cboPlanType 변경 | 다른 Plan Type | Set_FixButtonEnabled 실행, Line 헤더 재생성 | CboPlanType_SelectedIndexChanged, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0013-042 | 이벤트 | 화면 열림 | cboPlanSeq 변경 | 다른 SEQ | dtPlanSeq 첫 행 CODE 기준 btnFix 활성 판정 | CboPlanSeq_SelectedIndexChanged, Set_FixButtonEnabled |
| TC-SCP0013-043 | 이벤트 | 화면 열림 | cboCellTypeGr 체크 변경 | Cell Type Gr 1건 | clbLine 목록 재구성됨 | CboCellTypeGr_SelectedIndexChanged, GetLineList, `SCP.SCP0013_GET_LINE_LIST`, SCP0013_GET_LINE_LIST |
| TC-SCP0013-044 | 이벤트 | 해당 Cell Type Gr 라인 없음 | cboCellTypeGr 체크 변경 | 라인 없는 값 | clbLine 0건 | CboCellTypeGr_SelectedIndexChanged, `SCP.SCP0013_GET_LINE_LIST` |
| TC-SCP0013-045 | 이벤트 | txtItemId 입력 가능 | btnItemId 클릭 | 확인 필요 | 서버 호출 없음. 처리 확인 필요 | btnItemId_Click |
| TC-SCP0013-046 | 그리드 | 조회 완료 | spdMain 날짜 셀 수량 수정 | 100 | 합계, 일 수량 재계산. 계산 중 SpdMain_Changed 재진입 없음 | SpdMain_Changed, CalculateSum, CalculateDailyQty, CalculateDailyQty2, Line |
| TC-SCP0013-047 | 이벤트 | 조회 완료 | spdMain 셀 클릭 | 아무 셀 | 처리 확인 필요 | SpdMain_CellClick |
| TC-SCP0013-048 | 이벤트 | 조회 완료 | spdMain 셀 더블클릭 | 아무 셀 | 처리 확인 필요 | SpdMain_CellDoubleClick |
| TC-SCP0013-049 | 이벤트 | 조회 완료, 행 50건 이상 | spdMain 세로 스크롤 | 없음 | 처리 확인 필요 | SpdMain_TopChange |
| TC-SCP0013-050 | 이벤트 | 조회 완료 | 엑셀 값 복사 후 spdMain 붙여넣기 | 숫자 3셀 | 붙여넣기 전 처리 확인 필요 | SpdMain_ClipboardPasting |
| TC-SCP0013-051 | 이벤트 | TC-050 | 붙여넣기 완료 후 값 확인 | 숫자 3셀 | 값 반영, 합계 재계산 여부 확인 필요 | SpdMain_ClipboardPasted |
| TC-SCP0013-052 | division | 화면 열림 | cboDivision 40 조회 | 40 | 기본 9컬럼 + CELL_TYPE_GROUP_CODE, EXTRA_SPEC 표시. ORIGIN_DIVISION_ID, ELECTRODE_TYPE, UNIT, CELL_ID 숨김 | Line, InitSpread 341~370 |
| TC-SCP0013-053 | division | 화면 열림 | cboDivision 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 각각 조회 | 7개 값 | 기본 9컬럼만 표시. 6컬럼 숨김 | Line, InitSpread |
| TC-SCP0013-054 | division | 화면 열림 | cboDivision EE 계열 조회 | EE, Operation Group "E" | 기본 9컬럼 + ORIGIN_DIVISION_ID, ELECTRODE_TYPE, UNIT, CELL_ID 표시 | Line, InitSpread 354~361 |
| TC-SCP0013-055 | division | 화면 열림 | cboDivision EE 계열 조회 | EE_HD, Operation Group "E" 외 | 기본 9컬럼 + ORIGIN_DIVISION_ID, ELECTRODE_TYPE 표시. UNIT, CELL_ID 숨김 | Line, InitSpread 365, 366 |
| TC-SCP0013-056 | division | 팝업 열림 | division 40, 81, EE 로 팝업 열기 | 3개 값 | LinLoad 4컬럼 같음 | LinLoad |
| TC-SCP0013-057 | 그리드 | 조회 완료 | Operation Group 값 바꿔 SetColumnModelVisible 실행 | "A", "P" | "A" 표시, "P" 숨김. 대상 컬럼 확인 필요 | SetColumnModelVisible, Line |
| TC-SCP0013-058 | 초기화 | 진입점 확인 필요 | clbExtraSpec 목록 확인 | 없음 | SCM_MST_ITEM_SN 기준 Extra Spec 목록. 호출 시점 확인 필요 | GetExtraSpecAll, `SCP.SCP0013_GET_EXTRA_SPEC`, SCP0013_GET_EXTRA_SPEC |
| TC-SCP0013-059 | 초기화 | 진입점 확인 필요 | 최종 계획 버전 설정 확인 | cboDivision 81 | cboPlanDate, cboPlanType, cboPlanSeq 에 PLAN_START_YYYYMMDD, PLAN_TYPE, PLAN_SEQ 설정. 설정 중 콤보 핸들러 미실행 | GetLastPlanVersion, `SCP.SCP0011_GET_LAST_PLAN_VERSION`, SCP0011_GET_LAST_PLAN_VERSION |
| TC-SCP0013-060 | 초기화 | 화면 열림 | cboElectrode 목록 확인 | 없음 | LookupCommon 코드 목록 표시. 코드값 확인 필요 | dtElectrodeType, `biz:CommonData.CommonDataList` [code=LookupCommon] |
| TC-SCP0013-061 | 그리드 | 팝업 열림 | LinLoad Operation 콤보 목록 확인 | 없음 | LookupCommon SCP_PLAN_OPERATION 목록 표시 | dtOperation, `biz:CommonData.CommonDataList` [code=LookupCommon], LinLoad |
| TC-SCP0013-062 | 권한 | 조회 권한만 있는 사용자 | 화면 열고 SaveButton, btnFix, btnUnfix 확인 | TB_FX_GroupMenuAuth 그룹 1건 | 저장 버튼 비활성 여부 확인 필요 | TB_FX_GroupMenuAuth, SaveButton, btnFix_Click, btnUnfix_Click |
| TC-SCP0013-063 | 권한 | 저장 권한 있는 사용자 | TC-015 저장 후 이력 확인 | p_user_id | SCP_ANL_PRODUCTION_PLAN_H 에 로그인 사용자 기록 | SaveData_Line_DT, `SCP\Analysis\SCP0013_ProductionPlanLine#SaveProductionPlanLine` |

---

산출물 3개(`business_analysis.md`, `screen_design.md`, `unit_test.md`)를 위 구분자 형식으로 작성했습니다. 파일로 저장하지 않았고, 필수 조건 7개 기계 검사도 돌리지 않았습니다.

- **입력이 잘린 부분:** props.csv 가 191행 중 47행까지만 와서, 컨트롤 10개의 라벨이 '확인 필요'로 남았습니다. 대상은 cboPlanDate, cboPlanType, cboPlanSeq, cboBucketType, dCalendar, clbPlantSite, clbLine, txtItemId, txtModel, txtNickName 입니다. 1차 분석서에 원문이 있는 라벨(Division*, Operation Group*, Cell Type Gr, Electrode, Extra Spec, Sum, Line Assign, NEW)은 그 값을 썼습니다.
- **레이아웃:** props.csv 에 SplitContainer 가 없어서 분할 트리는 Dock 값과 parent 체인으로 그렸습니다. 팝업 비율 8.5%와 91.5%는 Size 값으로 계산했습니다. 본 화면은 spdMain 의 Dock과 Size가 없어 비율을 '확인 필요'로 두었습니다.
- **주석 처리 호출 10건:** 줄 번호만 범위 제외로 적었고, 기능 설명과 테스트 케이스에는 넣지 않았습니다.
- **진입점 미연결 엔드포인트:** `SCP.SCP0013_GET_EXTRA_SPEC`, `SCP.SCP0011_GET_LAST_PLAN_VERSION`, `biz:CommonData.CommonDataList` 는 조건 1, 6을 맞추려고 TC-058~061 을 만들었습니다. 사전조건에는 '진입점 확인 필요'를 적었습니다.
- **분석 중 발견한 사항:** Fix 저장 때 로그가 두 번 기록되는지 확인이 필요해 업무분석서 §8 10번에 올렸습니다. 화면이 `SCP.PR_SCM_SYS_LOG_BATCH` 를 부르고, SCP0024 SP 안에서도 PR_SCM_SYS_LOG_BATCH 를 EXEC 합니다.

# SCP0024 Production Plan Fix 업무분석서

## 1. 업무 목적, 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0024 |
| 화면명 | Production Plan Fix (Designer.cs:963 this.Text) |
| 도메인 | SCP (GSCM.SCP.Forms.UIL\Analysis) |
| AS-IS 파일 | SCP0024_ProductionPlanFix.cs 1752줄, SCP0024_ProductionPlanFix.Designer.cs 1033줄, AssemblyInfo.cs 34줄 |
| 업무 목적 | SCP_ANL_PRODUCTION_PLAN_FIX 의 생산계획 고정 정보를 기간, Bucket 별로 조회하고 btnUnfix 로 고정을 해제함. 업무 정의 원문은 Fact Pack 에 없음, 확인 필요 |
| 범위 | 화면 열기 1종(Form_Load), 조회 1종(FindButton), 고정 해제 저장 1종(btnUnfix), 기간 버튼 3종(btnW26, btnW52, btnWLast), Grid 표시 전환 2종(cboBucketType, chkSum) |
| 활성 엔드포인트 | 10개, 호출 지점 11곳 |
| 진입점 미연결 | SaveData:1012, SaveData_FixInfo:1684, <field:dtElectrodeType>:291. TO-BE 포함 여부 확인 필요 |
| 주석 처리된 호출 | 0건 |

## 2. 사용자 시나리오

| No | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| S01 | 화면 열기 | Form_Load → InitControls → RefreshBucketType → GetBucketType:765 (`DM.DM0003_GET_BUCKET_TYPE_CODE`). InitControls → GetLastRange:1177 (`SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`), GetDayRange:1190 (`SCP.SCM0001_GET_SCP_DAY_PERIOD`) 호출함 | cboBucketType 항목 채움. btnWLast.Text = "W" + dailyPlanPeriod (InitControls:444). 기간 초기값 조회함 |
| S02 | 화면 열기 (Grid) | Form_Load → CreateSpread:449 AddSheet(Model) → InitSpread → GetSpdTitle:1151 (`SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`) | Model 시트 고정 컬럼 12개, 날짜 컬럼, 헤더 3행 생성함 |
| S03 | cboDivision 변경 | CboDivision_SelectedIndexChanged → GetLastRange:1177 (`SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`) | btnWLast.Text = "W" + dailyPlanPeriod (1116) |
| S04 | btnW26, btnW52, btnWLast 클릭 | BtnW26_Click, BtnW52_Click, BtnWLast_Click → GetDayRange:1190 (`SCP.SCM0001_GET_SCP_DAY_PERIOD`) | 기간 범위 조회함. dCalendar 반영 코드 줄은 미추출, 확인 필요 |
| S05 | 조회 (프레임워크 FindButton) | FindButton → FindData_Main:876 (`SCP.SCP0024_GET_PRODUCTION_PLAN_FIX`) → InitSpread → GetSpdTitle:1151 (`SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`) | Grid 를 다시 만들고 결과를 채움. siMain.GetMaxRowIndex() > 0 이면 SetSpreadColumn 호출함 (919) |
| S06 | cboBucketType 변경 | cboBucketType_SelectedIndexChanged → SetSpreadColumn(siMain) (644) | 재조회 없이 D_, W_, M_ 컬럼 표시 바꿈 |
| S07 | chkSum 체크 변경 | chkSum_CheckedChanged → SetSpreadColumn(siMain) (706) | 재조회 없이 합계 컬럼 표시 바꿈 |
| S08 | btnItemId 클릭 | btnItemId_Click | txtItemId.Text = itemId (660). itemId 출처, 팝업 여부 확인 필요 |
| S09 | btnUnfix 클릭 | BtnUnfix_Click → SaveData_FixInfo_U:1494 (`biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveProductionPlanFix], `SCP\Analysis\SCP0024_ProductionPlanFix#SaveProductionPlanFix`). SCM_SYS_LOG_BATCH:1553 (`SCP.PR_SCM_SYS_LOG_BATCH`). FindData_Main 재조회 | SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET 가 고정 정보를 저장함. result_code, result_cnt, err_message 로 결과 판정 후 재조회함 |
| S10 | spdMain 더블클릭, 스크롤 | SpdMain_CellDoubleClick, SpdMain_TopChange | 엔드포인트 호출 없음. 동작 확인 필요 |
| S11 | cboOperationGroup, clbPlantSite 변경 | CboOperationGroup_SelectedIndexChanged, ClbPlantSite_SelectedIndexChanged | 엔드포인트 호출 없음. 동작 확인 필요 |

## 3. 업무 흐름도

```
[화면 열기] Form_Load (.ctor:387 배선)
  1. InitControls  (1-1 ~ 1-3 호출 순서 미확인)
     1-1. RefreshBucketType → GetBucketType:765 → DM0003_GET_BUCKET_TYPE_CODE → cboBucketType 항목
     1-2. GetLastRange:1177 → SCM0001_GET_SCP_DAILY_PLAN_PERIOD → btnWLast.Text (444)
     1-3. GetDayRange:1190 → SCM0001_GET_SCP_DAY_PERIOD → 기간 초기값
  2. CreateSpread:449 AddSheet(spdMain, Model, Model, 3, 1, 35)
     → InitSpread → GetSpdTitle:1151 → SCP0009_GET_SHEET_CALENDAR_3SPAN
     → SetSheetHeaderColumn(spdInfo, 3) (465) → InitSpreadDateColumn (467) → SetSpreadColumn (469)

[조회] FindButton
  → FindData_Main:876 → SCP0024_GET_PRODUCTION_PLAN_FIX
  → InitSpread → GetSpdTitle:1151 → SCP0009_GET_SHEET_CALENDAR_3SPAN
  → siMain.GetMaxRowIndex() > 0 이면 SetSpreadColumn (919)

[Division 변경] CboDivision_SelectedIndexChanged → GetLastRange:1177 → btnWLast.Text (1116)

[기간 버튼] BtnW26_Click, BtnW52_Click, BtnWLast_Click → GetDayRange:1190 → SCM0001_GET_SCP_DAY_PERIOD

[표시 전환] cboBucketType_SelectedIndexChanged (644), chkSum_CheckedChanged (706) → SetSpreadColumn

[Unfix] BtnUnfix_Click
  → SaveData_FixInfo_U
     → 저장 행 생성 (1393~1405 블록, 1445~1457 블록. 분기 조건 확인 필요)
     → GeneralRunProcedureCustomTable[SaveProductionPlanFix]:1494 → SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET
     → result_code 판정 (1499, 1507), result_cnt (1502), err_message (1509)
     → SCM_SYS_LOG_BATCH:1553 → PR_SCM_SYS_LOG_BATCH  (1494 와 선후 미확인)
     → FindData_Main:876 → SCP0024_GET_PRODUCTION_PLAN_FIX → GetSpdTitle:1151
```

## 4. 업무 규칙

| No | 구분 | 규칙 | 근거 |
|---|---|---|---|
| R01 | 필수값 | 라벨 "Division*", "Operation Group*", "Period*" 에 * 표시 있음. 조회 전 검증 코드와 메시지 원문은 미추출, 확인 필요 | props Division:723, layoutControlItem1:734, layoutControlItem13:898 |
| R02 | division Grid | _division.Substring(0, 2) 가 "EE" 가 아니면 ORIGIN_DIVISION_ID, ELECTRODE_TYPE 숨김. "EE" 이면 표시 | InitSpread:475, 476, 480, 481 |
| R03 | Bucket DAILY | D_ 로 시작하는 컬럼 표시(719). M_, W_ 로 시작하는 컬럼 Visible = chkSum.Checked (724) | SetSpreadColumn:719, 724 |
| R04 | Bucket DAILY W_ | W_ 컬럼은 719 조건과 724 조건에 둘 다 걸림. 두 if 가 별도로 추출됨(724 조건에 719 부정 없음). 최종값 실행 확인 필요 | SetSpreadColumn:719, 724 |
| R05 | Bucket WEEKLY | D_ 숨김(731), W_ 표시(735), M_ Visible = chkSum.Checked (740) | SetSpreadColumn:731, 735, 740 |
| R06 | Bucket MONTHLY | D_, W_ 숨김(747), M_ 표시(751) | SetSpreadColumn:747, 751 |
| R07 | 날짜 컬럼 생성 | SCP0009_GET_SHEET_CALENDAR_3SPAN 결과 1행마다 컬럼 1개 추가. COLUMN_NAME 의 "B_" 위치가 0보다 크면 폭 0, 숨김(520). 그 외 폭 70, 표시(524) | InitSpreadDateColumn:520, 524 |
| R08 | 날짜 색 | DAY_CODE "SAT" 파란색, "SUN" 빨간색 | InitSpreadDateColumn:528 |
| R09 | 헤더 병합 | 0행 LARGE_CLASS_LABEL_NAME, 1행 SMALL_CLASS_LABEL_NAME 으로 병합. 대분류 시작 컬럼 1~2행, 소분류 시작 컬럼 2행에 "SUM" 넣음 | InitSpreadDateColumn:535~564 |
| R10 | 조회 후 표시 | siMain.GetMaxRowIndex() > 0 일 때만 SetSpreadColumn 호출. 결과 0행, 1행일 때 표시 상태 실행 확인 필요 | FindData_Main:919 |
| R11 | Unfix 저장 항목 | 저장 행 13컬럼: p_active_flag, p_division_id, p_operation_group, p_scm_site_id, p_line_id, p_item_id, p_operation_id, p_yyyymmdd, p_qty, p_fix_reason, p_origin_division_id, p_electrode_type, p_user_id | SaveData_FixInfo_U:1393~1405, 1445~1457 |
| R12 | Unfix 저장 행 블록 | 같은 13컬럼 대입 블록 2곳 있음. 분기 조건과 p_active_flag 값 확인 필요 | SaveData_FixInfo_U:1393, 1445 |
| R13 | Unfix 결과 판정 | result.Rows[0] 의 result_code 2회(1499, 1507), result_cnt(1502), err_message(1509) 읽음. 성공, 실패 코드 값 확인 필요 | SaveData_FixInfo_U |
| R14 | Unfix 후 재조회 | 저장 뒤 FindData_Main 호출함 | flow BtnUnfix_Click > SaveData_FixInfo_U > FindData_Main |
| R15 | 고정 저장 SP | SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET 가 SCP_ANL_PRODUCTION_PLAN_FIX 에 INSERT, UPDATE, DELETE 함. 분기 조건 원문 미추출, 확인 필요 | endpoints.csv SaveProductionPlanFix |
| R16 | 고정 이력 | PR_SCP_ANL_PRODUCTION_PLAN_FIX_HIST_DATASET 호출, SCP_ANL_PRODUCTION_PLAN_FIX_H INSERT | endpoints.csv SaveProductionPlanFix |
| R17 | JV ESS 매핑 | FN_GET_JV_REAL_ESS_VIRTUAL_LINE_MAP, FN_GET_JV_REAL_ESS_VIRTUAL_SITE_MAP 결과를 #JV_ESS_LINE_MAP, #JV_ESS_SCM_SITE_MAP 에 담음. 적용 조건 확인 필요 | endpoints.csv SaveProductionPlanFix |
| R18 | division 최종 계획 | SCP_PLAN_INFO, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_DIVISION 을 읽어 #DIVISION_LAST_PLAN_INFO 에 담음. 선택 기준 확인 필요 | endpoints.csv SaveProductionPlanFix |
| R19 | 기간 버튼 | btnW26 라벨 "W26", btnW52 라벨 "W52", btnWLast 라벨 "W" + dailyPlanPeriod. GetDayRange 에 넘기는 버튼별 인자값 확인 필요 | props 248, 284, 320, 444, 1116 |
| R20 | 기간 SP | SCM0001_GET_SCP_DAY_PERIOD 가 SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL 을 읽고 FN_MULTY_TIME, FN_WEEKOFDAY_DATE 사용함 | endpoints.csv GetDayRange |
| R21 | 조회 SP | SCP0024_GET_PRODUCTION_PLAN_FIX 가 STRING_SPLIT 로 조건을 나누고 #TBLDYNAMICPIVOT_SCP0024 에 담아 동적 SQL 로 피벗함 | endpoints.csv FindData_Main |
| R22 | chkSum 초기값 | Designer true(507), DefineProperty false(409). 화면 표시값 실행 확인 필요 | props |

## 5. 데이터 흐름 표

임시 테이블(#)은 제외함.

| 엔드포인트 | SP | 읽기 테이블 | 쓰기 테이블 | 호출 메서드:줄 | 진입점 |
|---|---|---|---|---|---|
| `DM.DM0003_GET_BUCKET_TYPE_CODE` | DM0003_GET_BUCKET_TYPE_CODE | SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | GetBucketType:765 | Form_Load |
| `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | SCM_MST_DIVISION | 없음 | GetLastRange:1177 | Form_Load, CboDivision_SelectedIndexChanged |
| `SCP.SCM0001_GET_SCP_DAY_PERIOD` | SCM0001_GET_SCP_DAY_PERIOD | SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | GetDayRange:1190 | Form_Load, BtnW26_Click, BtnW52_Click, BtnWLast_Click |
| `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M | 없음 | GetSpdTitle:1151 | Form_Load, FindButton, BtnUnfix_Click |
| `SCP.SCP0024_GET_PRODUCTION_PLAN_FIX` | SCP0024_GET_PRODUCTION_PLAN_FIX | SCP_ANL_PRODUCTION_PLAN_FIX, SCM_SYS_CALENDAR_M | 없음 | FindData_Main:876 | FindButton, BtnUnfix_Click |
| `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveProductionPlanFix] | 아래 행 SP 실행 경로 | 아래 행 | 아래 행 | SaveData_FixInfo_U:1494 | BtnUnfix_Click |
| `SCP\Analysis\SCP0024_ProductionPlanFix#SaveProductionPlanFix` | SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET | SCP_PLAN_INFO, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_DIVISION, SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX, SCM_MST_LINE_SN, SCM_MST_PLANT_SN, SCM_MST_SITE | SCP_ANL_PRODUCTION_PLAN_FIX (I, U, D), SCM_SYS_LOG_BATCH (I), SCP_ANL_PRODUCTION_PLAN_FIX_H (I) | SaveData_FixInfo_U:1494 | BtnUnfix_Click |
| `SCP.PR_SCM_SYS_LOG_BATCH` | PR_SCM_SYS_LOG_BATCH | 없음 | SCM_SYS_LOG_BATCH (I) | SCM_SYS_LOG_BATCH:1553 | BtnUnfix_Click |
| `SCP.SCP0024_SAVE_PRODUCTION_PLAN_FIX` | SCP0024_SAVE_PRODUCTION_PLAN_FIX | SCP_ANL_PRODUCTION_PLAN_FIX | SCP_ANL_PRODUCTION_PLAN_FIX (I, U, D), SCM_SYS_LOG_BATCH (I), SCP_ANL_PRODUCTION_PLAN_FIX_H (I) | SaveData:1012, SaveData_FixInfo:1684 | 진입점 미연결 |
| `biz:CommonData.CommonDataList` [code=LookupCommon] | UP_FX_GetCommonDataList (코드분기) | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | <field:dtElectrodeType>:291 | 진입점 미연결 |

- `biz:AppService.GeneralRunProcedureCustomTable` 경로: DataNoSql.ExcuteProcedure > DataService.CommonRunProcedure > DataService.CommonRunProcedure2 > DataService._innerRunProcedureCustomTable.
- `biz:CommonData.CommonDataList` 경로: Data.Common[case Type.LookupCommon] > Data.CallBizCommonData.
- SCP0024_SAVE_PRODUCTION_PLAN_FIX 는 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 로 배열 문자열을 나누고 PR_SCP_ANL_PRODUCTION_PLAN_FIX_HIST, PR_SCM_SYS_LOG_BATCH 를 호출함.

## 6. division, 권한별 변형

| division | Model 시트 고정 컬럼 표시 수 | 차이 |
|---|---:|---|
| 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | 8 | ORIGIN_DIVISION_ID, ELECTRODE_TYPE 숨김 (InitSpread:475, 476) |
| EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 10 | ORIGIN_DIVISION_ID, ELECTRODE_TYPE 표시 (InitSpread:480, 481) |

- OPERATION_GROUP, SCM_SITE_ID 는 메타 숨김. 14개 division 공통임.
- 날짜 컬럼은 division 차이 없음.
- SCM_MST_SHEET_MEASURE PRODUCTION_PLAN_FIX 시트 2행, 14개 division 공통 2/0. MEASURE 값 확인 필요.

| 권한 메타 | 건수 | 내용 |
|---|---:|---|
| TB_FX_GroupMenuAuth | 13 | 그룹별 C, R, U, D 값은 Fact Pack 에 없음, 확인 필요 |
| TB_FX_MenuItemInfo | 1 | 메뉴 위치 확인 필요 |
| TB_FX_ProgramInfo | 1 | |
| TB_FX_Favorite | 12 | |
| TB_FX_SearchCondition | 109 | 저장 조회 조건 유지 여부 확인 필요 |

- btnUnfix 권한 제어 코드는 미추출, 확인 필요.

## 7. 외부 인터페이스

Fact Pack 에 외부 시스템 연계 없음. biz 경로 2건(`biz:AppService.GeneralRunProcedureCustomTable`, `biz:CommonData.CommonDataList`)은 프레임워크 내부 호출임.

## 8. 미확정, 확인 필요

| No | 대상 | 내용 |
|---:|---|---|
| 1 | SaveData:1012, SaveData_FixInfo:1684 | `SCP.SCP0024_SAVE_PRODUCTION_PLAN_FIX` 호출 메서드 진입점 미연결. 프레임워크 저장 버튼 연결 여부 확인 필요 |
| 2 | <field:dtElectrodeType>:291 | `biz:CommonData.CommonDataList` 진입점 미연결. cboElectrode 항목 출처 확인 필요 |
| 3 | SetChangedControl:836, 840 | cboElectrode Enabled false, true 전환 조건 확인 필요 |
| 4 | SpdMain_CellDoubleClick, SpdMain_TopChange, CboOperationGroup_SelectedIndexChanged, ClbPlantSite_SelectedIndexChanged | 핸들러 본문 동작 확인 필요 |
| 5 | SaveData_FixInfo_U:1393, 1445 | 저장 행 블록 2곳 분기 조건, p_active_flag 값 확인 필요 |
| 6 | SaveData_FixInfo_U:1494, SCM_SYS_LOG_BATCH:1553 | 저장, 로그 호출 순서 미확인 |
| 7 | SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET | INSERT, UPDATE, DELETE 분기 조건 원문 미추출 |
| 8 | SCM_MST_SHEET_MEASURE | PRODUCTION_PLAN_FIX 시트 2행 MEASURE 값 확인 필요 |
| 9 | SetSpreadColumn:719, 724 | DAILY 에서 W_ 컬럼 최종 표시값 실행 확인 필요 |
| 10 | GetDayRange | btnW26, btnW52, btnWLast 별 인자값, dCalendar 반영 줄 확인 필요 |
| 11 | btnItemId_Click:660 | itemId 출처, 팝업 여부 확인 필요 |
| 12 | 조회 검증 | 필수값 검증 코드, 메시지 원문 미추출 |
| 13 | SCP0024_GET_PRODUCTION_PLAN_FIX | 피벗 컬럼 수 미측정. Oracle 컬럼 1000개 한도 점검 대상 |

=== FILE: business_analysis.md ===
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

=== FILE: screen_design.md ===
# SCP0024 Production Plan Fix 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0024 |
| 화면명 | Production Plan Fix |
| 클래스 | SCP0024_ProductionPlanFix |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1건, 값 미추출) |
| Grid | spdMain 1개, 시트 Model 1개 |
| Grid 구성 방식 | HYBRID: META(프레임워크) + DB루프(코드) (+코드 표시/라벨 변경) |
| 컨트롤 | 36개 (LayoutControlItem 14, UsrButton 6, UsrCheckedList 3, UsrCombo 3, EmptySpaceItem 2, 기타 8) |

## 2. 화면 레이아웃

props.csv 에 SplitContainer 없음. Dock 과 Size 로 상하 2단 고정 배치임. 비율은 높이 70, 579 기준(합 649).

```
SCP0024_ProductionPlanFix (Form, Text="Production Plan Fix")
├─ usrConditionPanel1   UsrConditionPanel   Dock=Top   1294x70   10.8%   UsrPanelType=HidePanel
│   └─ usrLayoutControl2   UsrLayoutControl   Dock=Fill   1294x70
│       ├─ layoutControlGroup2   1294x74   (parent 미추출)
│       ├─ 높이 29 항목 10개, 폭 합 1274
│       │    Division(271) cboDivision / layoutControlItem1(255) cboOperationGroup /
│       │    layoutControlItem2(219) txtItemId / layoutControlItem4(43) btnItemId /
│       │    layoutControlItem11(194) cboElectrode / layoutControlItem9(102) btnUnfix /
│       │    emptySpaceItem2(10) / layoutControlItem5(60) btnW26 /
│       │    layoutControlItem10(60) btnW52 / layoutControlItem12(60) btnWLast
│       └─ 높이 25 항목 6개, 폭 합 1274
│            layoutControlItem7(271) clbPlantSite / lblBucket(262) cboBucketType /
│            layoutControlItem3(255) clbLine / emptySpaceItem1(113) /
│            layoutControlItem8(113) chkSum / layoutControlItem13(260) dCalendar
└─ spdMain   FpSpread   Dock=Fill   1294x579   89.2%
    └─ spdMain_Sheet1   SheetView   → 코드에서 Model 시트로 사용 (CreateSpread:449)

부모 없음: usrButton1   UsrButton   75x23   (화면 표시 여부 확인 필요)
```

- 높이 29 항목과 높이 25 항목의 폭 합이 각각 1274 라서 2줄 배치로 나눔. 줄 배정과 좌우 순서는 Location 미추출, 확인 필요.

```
+------------------------------------------------------------------------------------------------+
| [조회조건 usrConditionPanel1  1294x70]                                                          |
| Division*[cboDivision] Operation Group*[cboOperationGroup] Material[txtItemId][btnItemId]      |
|   Electrode[cboElectrode] [btnUnfix Unfix] [btnW26 W26][btnW52 W52][btnWLast W]                |
| Plant Site[clbPlantSite] Bucket[cboBucketType] Line[clbLine]  [chkSum Sum]  Period*[dCalendar]  |
+------------------------------------------------------------------------------------------------+
| [Grid spdMain  1294x579  Model 시트]                                                            |
| 헤더 3행 | 고정 컬럼 12 | 날짜 컬럼 (SCP0009_GET_SHEET_CALENDAR_3SPAN 결과 행 수)                  |
+------------------------------------------------------------------------------------------------+
팝업: btnItemId 팝업 여부 확인 필요
```

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨 (props.csv Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| cboDivision | UsrCombo | "Division*" (Division:723) | 확인 필요 | Y | CboDivision_SelectedIndexChanged | Wijmo ComboBox |
| cboOperationGroup | UsrCombo | "Operation Group*" (layoutControlItem1:734) | 확인 필요 | Y | CboOperationGroup_SelectedIndexChanged | Wijmo ComboBox |
| clbPlantSite | UsrCheckedList | "Plant Site" (layoutControlItem7:747) | 확인 필요 | N | ClbPlantSite_SelectedIndexChanged | Wijmo MultiSelect |
| clbLine | UsrCheckedList | "Line" (layoutControlItem3:771) | 확인 필요 | N | 없음 | Wijmo MultiSelect |
| cboBucketType | UsrCombo | "Bucket" (lblBucket:760) | DM0003_GET_BUCKET_TYPE_CODE 결과 | 확인 필요 | cboBucketType_SelectedIndexChanged | Wijmo ComboBox |
| txtItemId | UsrMultiLineEditor | "Material" (layoutControlItem2:782) | 빈 값 | N | 없음 (btnItemId_Click 이 값 대입) | 여러 줄 입력 |
| btnItemId | UsrButton | Text 없음 | | | btnItemId_Click | 버튼 |
| cboElectrode | UsrCheckedList | "Electrode" (layoutControlItem11:813) | 확인 필요. Enabled 전환 (SetChangedControl:836, 840) | N | 없음 | Wijmo MultiSelect |
| chkSum | UsrCheckBox | "Sum" (538) | Designer true (507), DefineProperty false (409) | N | chkSum_CheckedChanged | CheckBox |
| dCalendar | UsrDateRangePicker3 | "Period*" (layoutControlItem13:898) | SCM0001_GET_SCP_DAY_PERIOD 결과 | Y | 없음 | Wijmo InputDate 2개 (시작, 종료) |
| btnW26 | UsrButton | "W26" (320) | | | BtnW26_Click | 버튼 |
| btnW52 | UsrButton | "W52" (284) | | | BtnW52_Click | 버튼 |
| btnWLast | UsrButton | "W" (248). 실행 시 "W" + dailyPlanPeriod (444, 1116) | | | BtnWLast_Click | 버튼 (라벨 동적) |
| btnUnfix | UsrButton | "Unfix" (687) | | | BtnUnfix_Click | 버튼 |
| usrButton1 | UsrButton | Text 없음 | | | 없음 | 부모 없음. 전환 대상 여부 확인 필요 |
| usrConditionPanel1 | UsrConditionPanel | Text 없음 | HidePanel | | 없음 | 조회 조건 영역 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" (164) | | | 없음 | 조회 조건 배치 |
| spdMain | FpSpread | Text 없음 | | | SpdMain_CellDoubleClick, SpdMain_TopChange | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | Text 없음 | | | 없음 | FlexGrid 시트 Model |

- To-Be 컴포넌트 이름은 reference 화면 DMF0004~0006 공용 컴포넌트 기준으로 확정 필요.

## 4. 그리드 명세

### 4-1. Model 시트 고정 컬럼 (SCM_MST_SHEET_COLUMNS 12행)

| 컬럼 | 헤더 | 타입 | 출처 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 편집 |
|---|---|---|---|---|---|---|
| DIVISION_ID | Division | 확인 필요 | META | 표시 | 표시 | 확인 필요 |
| OPERATION_GROUP | Operation Group | 확인 필요 | META | 숨김 | 숨김 | 확인 필요 |
| OPERATION_GROUP_NAME | Operation Group | 확인 필요 | META | 표시 | 표시 | 확인 필요 |
| SCM_SITE_ID | Plant Site | 확인 필요 | META | 숨김 | 숨김 | 확인 필요 |
| SCM_SITE_DESCRIPTION | Plant Site | 확인 필요 | META | 표시 | 표시 | 확인 필요 |
| LINE_ID | Line | 확인 필요 | META | 표시 | 표시 | 확인 필요 |
| ITEM_ID | Material | 확인 필요 | META | 표시 | 표시 | 확인 필요 |
| NICK_NAME | Nick Name | 확인 필요 | META | 표시 | 표시 | 확인 필요 |
| OPERATION_ID | Operation ID | 확인 필요 | META | 표시 | 표시 | 확인 필요 |
| ORIGIN_DIVISION_ID | Origin Div | 확인 필요 | META + 코드 (InitSpread:475, 480) | 숨김 | 표시 | 확인 필요 |
| ELECTRODE_TYPE | Electrode Type | 확인 필요 | META + 코드 (InitSpread:476, 481) | 숨김 | 표시 | 확인 필요 |
| MEASURE | Measure | 확인 필요 | META | 표시 | 표시 | 확인 필요 |
| 표시 컬럼 수 | | | | 8 | 10 | |

- 타입은 메타 CELL_CONTROL_OBJECT_TYPE_CODE, 편집은 메타 ATTRIBUTE, VISIBLE_FLAG 값 미추출, 확인 필요.
- 순서 SORT_ORDER_NO, 폭 COLUMN_WIDTH, 정렬 HORIZONTAL_ALIGN_CODE, 고정 FIXED_FLAG 값 확인 필요.
- MEASURE 값은 SCM_MST_SHEET_MEASURE PRODUCTION_PLAN_FIX 2행. 값 확인 필요.

### 4-2. Model 시트 날짜 컬럼

| 컬럼 | 헤더 | 타입 | 출처 | 폭, 표시 | 편집 |
|---|---|---|---|---|---|
| COLUMN_NAME 에 "B_" 가 1번째 자리 뒤에 있는 컬럼 | COLUMN_LABEL_NAME | Text (AddTextColumn) | DB_DRIVEN (SCP0009_GET_SHEET_CALENDAR_3SPAN) | 폭 0, 숨김 (520) | 확인 필요 |
| D_ 로 시작하는 컬럼 | COLUMN_LABEL_NAME | Text | DB_DRIVEN | 폭 70 (524). Bucket 규칙 4-3 | 확인 필요 |
| W_ 로 시작하는 컬럼 | COLUMN_LABEL_NAME | Text | DB_DRIVEN | 폭 70. Bucket 규칙 4-3 | 확인 필요 |
| M_ 로 시작하는 컬럼 | COLUMN_LABEL_NAME | Text | DB_DRIVEN | 폭 70. Bucket 규칙 4-3 | 확인 필요 |

- 헤더 3행 (AddSheet 인자 3, SetSheetHeaderColumn(spdInfo, 3)). 0행 LARGE_CLASS_LABEL_NAME 병합, 1행 SMALL_CLASS_LABEL_NAME 병합. 대분류 시작 컬럼 1~2행 "SUM" (536, 564), 소분류 시작 컬럼 2행 "SUM" (542, 551, 562).
- DAY_CODE "SAT" 파란색, "SUN" 빨간색 글자 (528).
- division 차이 없음.
- AddSheet 인자 1, 35 의미 확인 필요.
- Designer 헤더 스타일: HorizontalAlignment General (928), NoteIndicatorColor Red (929), Parent "ColumnHeaderDefaultEnhanced" (930), VerticalAlignment General (931).

### 4-3. Bucket, Sum 표시 규칙 (SetSpreadColumn)

| cboBucketType | D_ | W_ | M_ | 줄 |
|---|---|---|---|---|
| DAILY | 표시 | 719 표시 후 724 chkSum.Checked. 최종값 실행 확인 필요 | chkSum.Checked | 719, 724 |
| WEEKLY | 숨김 | 표시 | chkSum.Checked | 731, 735, 740 |
| MONTHLY | 숨김 | 숨김 | 표시 | 747, 751 |

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 열기 | Form_Load | InitControls → RefreshBucketType → GetBucketType:765 | `DM.DM0003_GET_BUCKET_TYPE_CODE` | cboBucketType 항목 |
| 화면 열기 | Form_Load | InitControls → GetLastRange:1177 | `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | btnWLast.Text (444) |
| 화면 열기 | Form_Load | InitControls → GetDayRange:1190 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | dCalendar 초기 기간 |
| 화면 열기 | Form_Load | CreateSpread → InitSpread → GetSpdTitle:1151 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | Model 시트 날짜 컬럼, 헤더 |
| 조회 (FindButton) | FindData_Main | 메인 조회 후 Grid 재생성 | `SCP.SCP0024_GET_PRODUCTION_PLAN_FIX`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | spdMain 데이터. GetMaxRowIndex() > 0 이면 SetSpreadColumn (919) |
| cboDivision 변경 | CboDivision_SelectedIndexChanged | GetLastRange:1177 | `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | btnWLast.Text = "W" + dailyPlanPeriod (1116) |
| btnW26 클릭 | BtnW26_Click | GetDayRange:1190 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | 기간 범위 |
| btnW52 클릭 | BtnW52_Click | GetDayRange:1190 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | 기간 범위 |
| btnWLast 클릭 | BtnWLast_Click | GetDayRange:1190 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | 기간 범위 |
| btnUnfix 클릭 | BtnUnfix_Click | SaveData_FixInfo_U:1494 저장 행 13컬럼 전달 | `biz:AppService.GeneralRunProcedureCustomTable`, `SCP\Analysis\SCP0024_ProductionPlanFix#SaveProductionPlanFix` | result_code, result_cnt, err_message 판정 |
| btnUnfix 클릭 | BtnUnfix_Click | SCM_SYS_LOG_BATCH:1553 화면 로그 | `SCP.PR_SCM_SYS_LOG_BATCH` | SCM_SYS_LOG_BATCH 1행 |
| btnUnfix 클릭 | BtnUnfix_Click | FindData_Main 재조회 | `SCP.SCP0024_GET_PRODUCTION_PLAN_FIX`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | spdMain 갱신 |
| cboBucketType 변경 | cboBucketType_SelectedIndexChanged | SetSpreadColumn (644) | 없음 | 4-3 표시 규칙 |
| chkSum 변경 | chkSum_CheckedChanged | SetSpreadColumn (706) | 없음 | 4-3 표시 규칙 |
| btnItemId 클릭 | btnItemId_Click | txtItemId.Text = itemId (660) | 없음 | txtItemId 값 |
| cboOperationGroup 변경 | CboOperationGroup_SelectedIndexChanged | 확인 필요 | 없음 | 확인 필요 |
| clbPlantSite 변경 | ClbPlantSite_SelectedIndexChanged | 확인 필요 | 없음 | 확인 필요 |
| spdMain 더블클릭 | SpdMain_CellDoubleClick | 확인 필요 | 없음 | 확인 필요 |
| spdMain 스크롤 | SpdMain_TopChange | 확인 필요 | 없음 | 확인 필요 |
| 진입점 미연결 | SaveData:1012, SaveData_FixInfo:1684 | 저장 SP 호출 | `SCP.SCP0024_SAVE_PRODUCTION_PLAN_FIX` | 실행 경로 확인 필요 |
| 진입점 미연결 | <field:dtElectrodeType>:291 | LookupCommon 조회 | `biz:CommonData.CommonDataList` | cboElectrode 항목 출처 확인 필요 |

## 6. 검증, 메시지

| 대상 | 내용 |
|---|---|
| cboDivision, cboOperationGroup, dCalendar | 라벨 * 표시 있음. 검증 코드, 메시지 원문 미추출, 확인 필요 |
| btnUnfix | result_code 판정 2회 (1499, 1507). 실패 시 err_message (1509) 읽음. 메시지 표시 방식 확인 필요 |
| SaveData_FixInfo (미연결) | dtErr.Rows[0]["ERR_MESSAGE"] 읽음 (1719) |
| 조회 결과 0행 | SetSpreadColumn (919) 미호출. 안내 메시지 여부 확인 필요 |

## 7. 권한 (C/R/U/D)

| 구분 | 사실 |
|---|---|
| C | 화면 전용 생성 버튼 없음 |
| R | 프레임워크 FindButton 사용 |
| U | btnUnfix 가 SCP_ANL_PRODUCTION_PLAN_FIX 를 INSERT, UPDATE, DELETE 함 |
| D | 화면 전용 삭제 버튼 없음 |
| 메타 | TB_FX_GroupMenuAuth 13건. 그룹별 값, btnUnfix 권한 제어 코드 확인 필요 |

## 8. To-Be 전환 메모

| No | AS-IS | TO-BE |
|---:|---|---|
| 1 | FpSpread 헤더 3행, ColumnHeaderSpan 병합 | FlexGrid columnHeaders 3행, allowMerging 으로 병합. "SUM" 헤더 위치 유지 |
| 2 | 조회마다 InitSpread 로 Grid 재생성 | SCP0009_GET_SHEET_CALENDAR_3SPAN 응답으로 날짜 컬럼 목록을 만들고 데이터 바인딩 |
| 3 | SetSpreadColumn 컬럼 Visible 전환 | FE 에서 cboBucketType, chkSum 값으로 D_, W_, M_ 컬럼 visible 계산. 재조회 없음 |
| 4 | DAY_CODE 글자색 (528) | FlexGrid formatItem 에서 헤더 글자색 지정 |
| 5 | InitSpread:475~481 EE 분기 | division 앞 2자리 "EE" 판정 유지. 메타 DIVISION_ID 분리 여부 확인 필요 |
| 6 | SCP0024_GET_PRODUCTION_PLAN_FIX STRING_SPLIT, #TBLDYNAMICPIVOT_SCP0024, 동적 SQL | Oracle 19c 변환 대상. STRING_SPLIT 은 MSSQL 키워드라 Oracle 함수로 바꿈. 피벗 컬럼 수 Oracle 1000 한도 미측정 |
| 7 | SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET #TBLDYNAMIC_SCP0013FIX, #JV_ESS_LINE_MAP, #JV_ESS_SCM_SITE_MAP, #DIVISION_LAST_PLAN_INFO | Oracle GTT 또는 PKG 내부 컬렉션으로 변환 |
| 8 | GeneralRunProcedureCustomTable 에 DataTable 13컬럼 전달 | BE 저장 API 요청 본문을 행 목록(13컬럼)으로 받음. 응답 result_code, result_cnt, err_message 유지 |
| 9 | chkSum 초기값 Designer true, DefineProperty false | AS-IS 실행값 확인 후 TO-BE 초기값 확정 |
| 10 | btnWLast 라벨 "W" + dailyPlanPeriod | division 변경 시 SCM0001_GET_SCP_DAILY_PLAN_PERIOD 결과로 라벨 갱신 |

## 9. 미확정

| No | 항목 |
|---:|---|
| 1 | 조회 조건 줄 배정, 좌우 순서 (Location 미추출) |
| 2 | usrButton1 표시 여부 |
| 3 | btnItemId 팝업 여부, itemId 출처 |
| 4 | cboElectrode 항목 출처, Enabled 전환 조건 (836, 840) |
| 5 | SpdMain_CellDoubleClick, SpdMain_TopChange, CboOperationGroup_SelectedIndexChanged, ClbPlantSite_SelectedIndexChanged 동작 |
| 6 | Model 시트 메타 컬럼 타입, 편집 여부, 폭, 순서 |
| 7 | DAILY 에서 W_ 컬럼 최종 표시값 |
| 8 | SaveData, SaveData_FixInfo 진입점과 SCP0024_SAVE_PRODUCTION_PLAN_FIX 전환 포함 여부 |
| 9 | 필수값 검증 메시지 원문 |
| 10 | 메뉴 위치 |

=== FILE: unit_test.md ===
# SCP0024 Production Plan Fix 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0024-001 | 초기화 | 로그인, SCP0024 메뉴 권한 있음 | 화면 열기. cboBucketType 항목 확인 | 없음 | cboBucketType 항목이 DM0003_GET_BUCKET_TYPE_CODE 결과와 같음 | Form_Load, `DM.DM0003_GET_BUCKET_TYPE_CODE`, DM0003_GET_BUCKET_TYPE_CODE |
| TC-SCP0024-002 | 초기화 | 기본 division 값 있음 | 화면 열기. btnWLast 라벨 확인 | 없음 | btnWLast 라벨이 "W" + dailyPlanPeriod 임 (444) | Form_Load, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`, SCM0001_GET_SCP_DAILY_PLAN_PERIOD |
| TC-SCP0024-003 | 초기화 | 없음 | 화면 열기. dCalendar 시작일, 종료일 확인 | 없음 | dCalendar 값이 SCM0001_GET_SCP_DAY_PERIOD 결과와 같음 | Form_Load, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, SCM0001_GET_SCP_DAY_PERIOD |
| TC-SCP0024-004 | 초기화 | 없음 | 화면 열기. spdMain 헤더 확인 | 없음 | Model 시트 헤더 3행, 날짜 컬럼 수가 SCP0009_GET_SHEET_CALENDAR_3SPAN 결과 행 수와 같음 | Form_Load, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, SCP0009_GET_SHEET_CALENDAR_3SPAN, Model |
| TC-SCP0024-005 | 초기화 | 없음 | 화면 열기. chkSum 상태 확인 | 없음 | chkSum 체크 해제 (DefineProperty:409). AS-IS 실행값과 비교함 | Form_Load, chkSum_CheckedChanged |
| TC-SCP0024-006 | 조회 | 고정 데이터 1행 이상 있는 조건 | cboDivision, cboOperationGroup, dCalendar 입력 후 조회 | cboDivision=81, cboOperationGroup, dCalendar 기간 (테스트 데이터 확인 필요) | spdMain 행이 SCP0024_GET_PRODUCTION_PLAN_FIX 결과와 같음. Grid 재생성됨 | FindData_Main, `SCP.SCP0024_GET_PRODUCTION_PLAN_FIX`, SCP0024_GET_PRODUCTION_PLAN_FIX, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, Model |
| TC-SCP0024-007 | 조회 | 결과 0행 조건 | 데이터 없는 dCalendar 기간으로 조회 | 데이터 없는 기간 | spdMain 0행. SetSpreadColumn (919) 미호출. 안내 메시지는 AS-IS 와 비교함 | FindData_Main, `SCP.SCP0024_GET_PRODUCTION_PLAN_FIX`, SCP0024_GET_PRODUCTION_PLAN_FIX |
| TC-SCP0024-008 | 조회 | 결과 1행 조건 | 1행만 나오는 조건으로 조회 | 결과 1행 조건 | GetMaxRowIndex() = 0 이라 SetSpreadColumn (919) 미호출. 컬럼 표시 상태를 AS-IS 와 비교함 | FindData_Main, `SCP.SCP0024_GET_PRODUCTION_PLAN_FIX`, Model |
| TC-SCP0024-009 | 조회 | 없음 | cboDivision 비우고 조회 | cboDivision 빈 값 | AS-IS 메시지 원문과 같은 메시지 표시함. 원문 확인 필요 | FindData_Main, `SCP.SCP0024_GET_PRODUCTION_PLAN_FIX` |
| TC-SCP0024-010 | 이벤트 | 화면 열림 | cboDivision 값 변경 | cboDivision 81 → EE | btnWLast 라벨이 "W" + dailyPlanPeriod 로 바뀜 (1116) | CboDivision_SelectedIndexChanged, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`, SCM0001_GET_SCP_DAILY_PLAN_PERIOD |
| TC-SCP0024-011 | 이벤트 | 화면 열림 | btnW26 클릭 | 없음 | dCalendar 기간이 SCM0001_GET_SCP_DAY_PERIOD 결과로 바뀜 | BtnW26_Click, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, SCM0001_GET_SCP_DAY_PERIOD |
| TC-SCP0024-012 | 이벤트 | 화면 열림 | btnW52 클릭 | 없음 | dCalendar 기간이 SCM0001_GET_SCP_DAY_PERIOD 결과로 바뀜 | BtnW52_Click, `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| TC-SCP0024-013 | 이벤트 | 화면 열림 | btnWLast 클릭 | 없음 | dCalendar 기간이 SCM0001_GET_SCP_DAY_PERIOD 결과로 바뀜 | BtnWLast_Click, `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| TC-SCP0024-014 | 그리드 | TC-006 조회 완료, chkSum 해제 | cboBucketType 을 DAILY 로 변경 | DAILY, chkSum 해제 | D_ 표시, M_ 숨김. W_ 최종값을 AS-IS 와 비교함 (719, 724) | cboBucketType_SelectedIndexChanged, Model |
| TC-SCP0024-015 | 그리드 | TC-006 조회 완료, chkSum 체크 | cboBucketType 을 DAILY 로 변경 | DAILY, chkSum 체크 | D_, W_, M_ 표시 | cboBucketType_SelectedIndexChanged, Model |
| TC-SCP0024-016 | 그리드 | TC-006 조회 완료 | cboBucketType 을 WEEKLY 로 변경. chkSum 해제, 체크 각 1회 | WEEKLY | D_ 숨김, W_ 표시. M_ 는 chkSum 해제 시 숨김, 체크 시 표시 (731, 735, 740) | cboBucketType_SelectedIndexChanged, Model |
| TC-SCP0024-017 | 그리드 | TC-006 조회 완료 | cboBucketType 을 MONTHLY 로 변경 | MONTHLY | D_, W_ 숨김, M_ 표시 (747, 751). 재조회 호출 없음 | cboBucketType_SelectedIndexChanged, Model |
| TC-SCP0024-018 | 이벤트 | TC-006 조회 완료, cboBucketType=WEEKLY | chkSum 체크 변경 | chkSum 해제 → 체크 | M_ 컬럼 숨김 → 표시. 재조회 호출 없음 | chkSum_CheckedChanged, Model |
| TC-SCP0024-019 | 이벤트 | 화면 열림 | btnItemId 클릭 | 확인 필요 | txtItemId 에 itemId 값 들어감 (660). 팝업 여부 확인 필요 | btnItemId_Click |
| TC-SCP0024-020 | 이벤트 | 화면 열림 | cboOperationGroup 값 변경 | 다른 Operation Group 값 | 엔드포인트 호출 없음. 화면 변화를 AS-IS 와 비교함 | CboOperationGroup_SelectedIndexChanged |
| TC-SCP0024-021 | 이벤트 | 화면 열림 | clbPlantSite 항목 선택 변경 | Plant Site 1건 선택 | 엔드포인트 호출 없음. 화면 변화를 AS-IS 와 비교함 | ClbPlantSite_SelectedIndexChanged |
| TC-SCP0024-022 | 이벤트 | TC-006 조회 완료 | spdMain 데이터 셀 더블클릭 | 1행 날짜 셀 | 엔드포인트 호출 없음. 동작을 AS-IS 와 비교함 | SpdMain_CellDoubleClick, Model |
| TC-SCP0024-023 | 이벤트 | TC-006 조회 완료, 행 수가 화면보다 많음 | spdMain 세로 스크롤 | 스크롤 1페이지 | 엔드포인트 호출 없음. 동작을 AS-IS 와 비교함 | SpdMain_TopChange, Model |
| TC-SCP0024-024 | 저장 | TC-006 조회 완료, 고정 행 있음 | spdMain 행 선택 후 btnUnfix 클릭 | 선택 행 1건 | 13컬럼(p_active_flag ~ p_user_id) 전달. SCP_ANL_PRODUCTION_PLAN_FIX 반영, result_code 성공. 재조회로 spdMain 갱신됨 | BtnUnfix_Click, `biz:AppService.GeneralRunProcedureCustomTable`, `SCP\Analysis\SCP0024_ProductionPlanFix#SaveProductionPlanFix`, SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET, `SCP.SCP0024_GET_PRODUCTION_PLAN_FIX` |
| TC-SCP0024-025 | 저장 | TC-024 실행 | SCP_ANL_PRODUCTION_PLAN_FIX_H 조회 | TC-024 행 키 | 이력 1행 이상 INSERT 됨 | BtnUnfix_Click, SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET |
| TC-SCP0024-026 | 저장 | TC-024 실행 | SCM_SYS_LOG_BATCH 조회 | 실행 시각 | 화면 로그 행 INSERT 됨 | BtnUnfix_Click, `SCP.PR_SCM_SYS_LOG_BATCH`, PR_SCM_SYS_LOG_BATCH |
| TC-SCP0024-027 | 저장 | SP 가 실패 result_code 를 돌려주는 데이터 | btnUnfix 클릭 | 실패 데이터 (조건 확인 필요) | err_message (1509) 표시. 표시 문구를 AS-IS 와 비교함 | BtnUnfix_Click, `SCP\Analysis\SCP0024_ProductionPlanFix#SaveProductionPlanFix`, SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET |
| TC-SCP0024-028 | 저장 | TC-006 조회 완료 | 행 선택 없이 btnUnfix 클릭 | 선택 0건 | AS-IS 동작과 같음. 처리 코드 확인 필요 | BtnUnfix_Click, `biz:AppService.GeneralRunProcedureCustomTable` |
| TC-SCP0024-029 | 그리드 | TC-006 조회 완료 | spdMain 고정 컬럼 확인 | cboDivision=81 | Model 시트 메타 12컬럼 중 OPERATION_GROUP, SCM_SITE_ID 숨김. 헤더 라벨이 4-1 표와 같음 | Model, InitSpread |
| TC-SCP0024-030 | 그리드 | TC-006 조회 완료 | 날짜 컬럼 폭, 표시 확인 | 없음 | "B_" 포함 컬럼 폭 0 숨김 (520). 그 외 폭 70 (524) | Model, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0024-031 | 그리드 | 기간에 토, 일 포함 | 날짜 헤더 색 확인 | 토, 일 포함 기간 | SAT 파란색, SUN 빨간색 (528) | Model, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0024-032 | 그리드 | TC-006 조회 완료 | 헤더 병합 확인 | 없음 | 0행 LARGE_CLASS_LABEL_NAME, 1행 SMALL_CLASS_LABEL_NAME 병합. 그룹 시작 컬럼 "SUM" 헤더 (535~564) | Model, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0024-033 | division | 계정에 해당 division 권한 있음 | division 마다 cboDivision 선택 후 조회 반복 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | 고정 컬럼 표시 8개. ORIGIN_DIVISION_ID, ELECTRODE_TYPE 숨김 (475, 476) | Model, InitSpread, `SCP.SCP0024_GET_PRODUCTION_PLAN_FIX` |
| TC-SCP0024-034 | division | 계정에 해당 division 권한 있음 | division 마다 cboDivision 선택 후 조회 반복 | EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 고정 컬럼 표시 10개. ORIGIN_DIVISION_ID, ELECTRODE_TYPE 표시 (480, 481) | Model, InitSpread, `SCP.SCP0024_GET_PRODUCTION_PLAN_FIX` |
| TC-SCP0024-035 | 초기화 | 화면 열림 | cboElectrode 항목, Enabled 상태 확인 | cboDivision 81, EE 각 1회 | 항목이 LookupCommon 결과와 같음. Enabled 전환 (836, 840) 조건 확인 필요 | `biz:CommonData.CommonDataList`, SetChangedControl |
| TC-SCP0024-036 | 저장 | AS-IS 실행 환경 | 프레임워크 저장 버튼 클릭 후 SP 호출 로그 확인 | 없음 | SCP0024_SAVE_PRODUCTION_PLAN_FIX 호출 여부 기록. 호출되면 TO-BE 범위에 넣음 | `SCP.SCP0024_SAVE_PRODUCTION_PLAN_FIX`, SCP0024_SAVE_PRODUCTION_PLAN_FIX, SaveData, SaveData_FixInfo |
| TC-SCP0024-037 | 권한 | TB_FX_GroupMenuAuth 그룹 13건 중 조회 권한만 있는 그룹 계정 | 화면 열기, 조회, btnUnfix 클릭 | 그룹 값 확인 필요 | 조회 가능. btnUnfix 동작을 AS-IS 와 비교함 | FindData_Main, BtnUnfix_Click, `SCP.SCP0024_GET_PRODUCTION_PLAN_FIX` |

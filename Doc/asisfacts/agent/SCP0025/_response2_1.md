=== FILE: business_analysis.md ===
# SCP0025 Shipment Plan Fix 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0025 |
| 화면 제목 | "Shipment Plan Fix" (Designer.cs:849) |
| 목적 | SCP_ANL_SHIPMENT_PLAN_FIX 데이터 조회, Unfix 버튼 저장 처리임. 업무 정의 원문 없음, 현업 확인 필요 |
| 조회 범위 | Operation Group, Division, Bucket, Model, Electrode, Period 조건으로 SCP0025_GET_SHIPMENT_PLAN_FIX 조회함 |
| 저장 범위 | Unfix 1건. SCP0025_SAVE_SHIPMENT_PLAN_FIX_DATASET 실행 후 PR_SCM_SYS_LOG_BATCH 호출, 재조회함 |
| 시트 | Shipment Plan Fix 1개 |
| 엔드포인트 | 9개 (호출 위치 기준 11건) |
| SP | 7개, 공통 SP UP_FX_GetCommonDataList 별도 |

## 2. 사용자 시나리오

| 번호 | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| S1 | 화면 열기 | Form_Load 실행. InitControls 에서 `biz:CommonData.CommonDataList` [code=LookupCommon] 2회(192, 195), `DM.DM0003_GET_BUCKET_TYPE_CODE`(227), `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`(729) 호출. CreateSpread 에서 `SCP.SCM0001_GET_SCP_DAY_PERIOD`(743), `biz:CommonData.CommonDataList` [code=SpreadTitle](280), `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`(1182) 호출 | 콤보 목록 설정, btnWLast 텍스트 "W" + dailyPlanPeriod(221), Period 설정, 시트 Shipment Plan Fix 헤더 생성 |
| S2 | Division 변경 | CboDivision_SelectedIndexChanged 실행. GetCheckedListValue(440) 후 `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` 호출 | btnWLast 텍스트 "W" + dailyPlanPeriod 로 바뀜(443) |
| S3 | W26, W52, W 버튼 클릭 | BtnW26_Click, BtnW52_Click, BtnWLast_Click 실행. GetDayRange 에서 `SCP.SCM0001_GET_SCP_DAY_PERIOD` 호출 | Period 값 설정. 버튼별 전달 파라미터 확인 필요 |
| S4 | Model 팝업 버튼 클릭 | BtnItem_Id_Click 실행. 팝업 화면 확인 필요 | txtItem_Id.Text = sItemId(1263) |
| S5 | 조회 버튼 클릭 | FindButton → FindData_Main. `SCP.SCP0025_GET_SHIPMENT_PLAN_FIX`(541) 호출. InitSpread_2 에서 날짜 헤더를 `biz:CommonData.CommonDataList` [code=SpreadTitle], `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 로 다시 만듦 | 결과 행이 1건 이상이면 SetSpreadColumn(568) 실행 |
| S6 | Bucket 변경 | cboBucketType_SelectedIndexChanged 실행. siMain 이 있으면 SetSpreadColumn(1192) | 날짜 컬럼 표시 전환. 서버 호출 없음 |
| S7 | Sum 체크 변경 | chkSum_CheckedChanged 실행. siMain 이 있으면 SetSpreadColumn(1197) | W_, M_ 컬럼 표시 전환. 서버 호출 없음 |
| S8 | Unfix 버튼 클릭 | BtnUnfix_Click 실행. GetCheckedListValue(765), dtPlanExecYn.Rows[0] PLAN_STATUS 확인(766), SaveData_FixInfo_U 실행. `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFix] 로 `SCP\Analysis\SCP0025_ShipmentPlanFix#SaveShipmentPlanFix`(1097) 실행 | result_code, result_cnt, err_message 확인(1102~1112) 후 `SCP.PR_SCM_SYS_LOG_BATCH`(1156) 호출, FindData_Main 재조회 |
| S9 | 그리드 스크롤 | SpdMain_TopChange 실행 | 동작 확인 필요 |
| S10 | 그리드 셀 더블클릭 | SpdMain_CellDoubleClick 실행 | 동작 확인 필요 |

## 3. 업무 흐름도

```
[화면 열기]
Form_Load
  → InitControls
      → LookupCommon 192, 195 → 콤보 목록
      → GetBucketType → DM0003_GET_BUCKET_TYPE_CODE → cboBucketType 목록
      → GetLastRange → SCM0001_GET_SCP_DAILY_PLAN_PERIOD → btnWLast 텍스트
  → CreateSpread
      → AddSheet(Shipment Plan Fix) → GetSheetInfo → ChangeSheet
      → GetDayRange → SCM0001_GET_SCP_DAY_PERIOD → dCalendar
      → InitSpread_2 → SetSheetHeaderColumn(메타 20행)
                     → GetSpdTitle → SpreadTitle, SCP0009_GET_SHEET_CALENDAR_3SPAN
                     → InitSpreadDateColumn → SetSpreadColumn
                     → division 앞 2자리 EE 판정 → 3개 컬럼 표시/숨김

[조회]
FindButton → FindData_Main → SCP0025_GET_SHIPMENT_PLAN_FIX
  → InitSpread_2 (날짜 헤더 재생성)
  → 결과 1건 이상 → SetSpreadColumn

[Unfix]
BtnUnfix_Click → PLAN_STATUS 확인
  → SaveData_FixInfo_U → p_* 15개 파라미터 행 생성(1009~1023 또는 1046~1060)
  → SaveShipmentPlanFix → SCP0025_SAVE_SHIPMENT_PLAN_FIX_DATASET
  → result_code, result_cnt, err_message 확인
  → PR_SCM_SYS_LOG_BATCH
  → FindData_Main 재조회
```

## 4. 업무 규칙

| 번호 | 구분 | 규칙 | 근거 |
|---:|---|---|---|
| R1 | 필수값 | 라벨에 * 표시 3개: "Operation Group*", "Division*", "Period*". 코드 검증 로직 미추출, 확인 필요 | props.csv 598, 610, 835 |
| R2 | 버킷 | DAILY 선택 시 D_ 표시. W_ 는 1206 에서 표시 후 1210 에서 chkSum.Checked 로 덮어씀. M_ 는 chkSum.Checked | SetSpreadColumn 1206, 1210 |
| R3 | 버킷 | WEEKLY 선택 시 D_ 숨김, W_ 표시, M_ 는 chkSum.Checked | SetSpreadColumn 1215, 1218, 1222 |
| R4 | 버킷 | MONTHLY 선택 시 D_, W_ 숨김. 그 외 컬럼 전체 표시. 루프 시작 인덱스 미확인 | SetSpreadColumn 1227, 1230 |
| R5 | 버킷 | Bucket 목록 원천은 DM0003_GET_BUCKET_TYPE_CODE 이고 SCM_ADM_LOOKUP_MASTER_DETAIL 을 읽음. 비교 코드값 DAILY, WEEKLY, MONTHLY | GetBucketType 227, SetSpreadColumn |
| R6 | 날짜 | 날짜 컬럼은 GetSpdTitle 결과 행마다 생성함. COLUMN_NAME 에 "B_" 포함이면 문자 컬럼 폭 0 숨김, 그 외 숫자 컬럼 폭 70 | InitSpreadDateColumn 374, 378 |
| R7 | 날짜 | DAY_CODE "SAT" 글자색 파랑, "SUN" 빨강 | InitSpreadDateColumn 382 |
| R8 | 날짜 | 헤더 0행 LARGE_CLASS_LABEL_NAME, 1행 SMALL_CLASS_LABEL_NAME 병합. 대분류, 소분류마다 "SUM" 헤더 병합 | InitSpreadDateColumn 388~416 |
| R9 | 날짜 | 조회 기간 버튼 W26, W52, W 는 SCM0001_GET_SCP_DAY_PERIOD 호출함. SP 가 SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL, FN_MULTY_TIME, FN_WEEKOFDAY_DATE 를 참조함. 버튼별 기간 값 확인 필요 | GetDayRange 743 |
| R10 | 날짜 | W 버튼 텍스트는 "W" + dailyPlanPeriod. dailyPlanPeriod 는 SCM0001_GET_SCP_DAILY_PLAN_PERIOD 결과이며 SP 가 SCM_MST_DIVISION 을 읽음 | InitControls 221, CboDivision_SelectedIndexChanged 443 |
| R11 | division | division 앞 2자리가 "EE" 가 아니면 ELECTRODE_TYPE, ORIGIN_TO_DIVISION_ID, ORIGIN_FROM_DIVISION_ID 숨김, "EE" 이면 표시 | InitSpread_2 264~272 |
| R12 | 저장 전 검증 | Unfix 전 dtPlanExecYn.Rows[0] PLAN_STATUS 확인함. 판정 값, 조회 SP 미추출, 확인 필요 | BtnUnfix_Click 766 |
| R13 | 저장 | 저장 파라미터 15개: p_active_flag, p_division_id, p_operation_group, p_item_id, p_to_site, p_from_site, p_bod_id, p_yyyymmdd, p_project_code, p_incoterms, p_qty, p_origin_from_division_id, p_origin_to_division_id, p_electrode_type, p_created_by. 생성 블록 2개(1009, 1046) 분기 조건 확인 필요 | SaveData_FixInfo_U |
| R14 | 저장 결과 | result_code, result_cnt 확인 후 오류면 err_message 사용함. 코드값별 처리 확인 필요 | SaveData_FixInfo_U 1102, 1105, 1110, 1112 |
| R15 | 조회 후 | 조회 결과 행이 0건이면 SetSpreadColumn(568) 실행 안 함 | FindData_Main 568 if(tran.Tables[0].Rows.Count > 0) |
| R16 | 콤보 | clbElecType Enabled false(205, 881), true(209, 885) 전환함. 조건 확인 필요 | props.csv |

## 5. 데이터 흐름

| 엔드포인트 | SP | 읽기 | 쓰기 | 호출 위치 |
|---|---|---|---|---|
| `biz:CommonData.CommonDataList` [code=LookupCommon] | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | InitControls:192, 195 |
| `biz:CommonData.CommonDataList` [code=SpreadTitle] | UP_FX_GetCommonDataList | SCM_MST_SHEET_COLUMNS | 없음 | GetSpdTitle:280 |
| `DM.DM0003_GET_BUCKET_TYPE_CODE` | DM0003_GET_BUCKET_TYPE_CODE | SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | GetBucketType:227 |
| `SCP.SCP0025_GET_SHIPMENT_PLAN_FIX` | SCP0025_GET_SHIPMENT_PLAN_FIX | SCP_ANL_SHIPMENT_PLAN_FIX, SCP_MST_BOD_N_V, SCM_SYS_CALENDAR_M, SCM_MST_DIVISION. 참조 FN_GET_DIVISION_DIV, STRING_SPLIT, 동적 SQL | 임시 #TBLDYNAMICPIVOT_SCP0025 (CREATE, INSERT) | FindData_Main:541 |
| `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | SCM_MST_DIVISION | 없음 | GetLastRange:729 |
| `SCP.SCM0001_GET_SCP_DAY_PERIOD` | SCM0001_GET_SCP_DAY_PERIOD | SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL, CTE_DATE. 참조 FN_MULTY_TIME, FN_WEEKOFDAY_DATE | 없음 | GetDayRange:743 |
| `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFix] | 아래 행 SP 실행 | DataNoSql.ExcuteProcedure > DataService.CommonRunProcedure > CommonRunProcedure2 > _innerRunProcedureCustomTable | 아래 행 | SaveData_FixInfo_U:1097 |
| `SCP\Analysis\SCP0025_ShipmentPlanFix#SaveShipmentPlanFix` | SCP0025_SAVE_SHIPMENT_PLAN_FIX_DATASET | SCP_PLAN_INFO, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_DIVISION, BOD_ITEM, SCP_MST_BOD, SCP_MST_BOD_ITEM, SCM_MST_BUCKET, SCP_ANL_SHIPMENT_PLAN_FIX, SCM_MST_PLANT_SN, SCM_MST_SITE. 참조 FN_GET_JV_REAL_ESS_VIRTUAL_SITE_MAP | INSERT SCP_ANL_SHIPMENT_PLAN_FIX_H, INSERT SCM_SYS_LOG_BATCH, DELETE 별칭 A(대상 테이블 확인 필요), 임시 #JV_ESS_SCM_SITE_MAP, #DIVISION_LAST_PLAN_INFO, #BOD_ITEM. 내부 EXEC PR_SCM_SYS_LOG_BATCH | SaveData_FixInfo_U:1097 |
| `SCP.PR_SCM_SYS_LOG_BATCH` | PR_SCM_SYS_LOG_BATCH | 없음 | INSERT SCM_SYS_LOG_BATCH | SCM_SYS_LOG_BATCH:1156 |
| `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M | 없음 | GetSpdTitle:1182 |

## 6. division·권한별 변형

| 구분 | 대상 | 변형 내용 | 근거 |
|---|---|---|---|
| 비EE division | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | ELECTRODE_TYPE, ORIGIN_TO_DIVISION_ID, ORIGIN_FROM_DIVISION_ID 숨김. 표시 고정 컬럼 11개 | InitSpread_2 264~266, grid_effective |
| EE division | EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 위 3개 컬럼 표시. 표시 고정 컬럼 14개 | InitSpread_2 270~272, grid_effective |
| 메타 | 14개 division 공통 | SCM_MST_SHEET_COLUMNS 필수+기본 14, 선택 0. division 차이는 코드 분기에서만 생김 | Fact Pack 10장 |
| 여러 division 선택 | 미확인 | GetCheckedListValue(261) 결과의 Substring(0, 2) 판정 대상 확인 필요 | InitSpread_2 261 |
| 권한 | TB_FX_GroupMenuAuth 13행 | C/R/U/D 값 미확인. btnUnfix 권한 제어 코드 Fact Pack 에 없음 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| 메뉴 | TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 | 메뉴 위치 확인 필요 | Fact Pack 8장 |

## 7. 외부 인터페이스

Fact Pack 에 외부 시스템 호출 없음.

## 8. 미확정·확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | InitSpread(289~338) 호출자 미확인. 하드코딩 16컬럼 사용 여부 확인 필요 | grid_code.csv, flow.csv |
| 2 | Unfix 전 PLAN_STATUS 조회 원천과 차단 값 미확인 | meta_reads 766 |
| 3 | SaveData_FixInfo_U 파라미터 블록 1009~1023, 1046~1060 분기 조건 미확인 | meta_reads.csv |
| 4 | SCP0025_SAVE_SHIPMENT_PLAN_FIX_DATASET 내부 EXEC PR_SCM_SYS_LOG_BATCH 와 화면 1156 호출로 로그 2회 기록 여부 미확인 | endpoints.csv |
| 5 | 저장 SP 의 DELETE 별칭 A 대상 테이블 미확인 | endpoints.csv objects |
| 6 | LookupCommon 192, 195 조회 코드값과 대상 콤보 미확인 | endpoints.csv |
| 7 | FindData_Main 517, 520, 522 GetCheckedListValue 대상 컨트롤 미확인 | Fact Pack 4-2 |
| 8 | clbElecType Enabled 전환 조건, SetOperationGroupByDivision 호출자 미확인 | props.csv 205, 209, 881, 885 |
| 9 | Set_FixReason(FIX_REASON, 698), Set_SumValues(measure, 813~814) 호출 시점 미확인 | meta_reads.csv |
| 10 | SpdMain_TopChange, SpdMain_CellDoubleClick 동작 미확인 | events.csv |
| 11 | btnItem_Id 팝업 화면ID 미확인 | props.csv 1263 |
| 12 | W26, W52, W 버튼이 GetDayRange 에 넘기는 값 미확인 | flow.csv |
| 13 | 업무 목적 정의, Unfix 업무 의미 현업 확인 필요 | Fact Pack 에 업무 설명 없음 |
| 14 | 실제 SP 실행 결과와 매칭된 시트 없음. 그리드 실측 미실행 | Fact Pack 10장 |

=== FILE: screen_design.md ===
# SCP0025 Shipment Plan Fix 화면설계서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0025 |
| 명칭 | Shipment Plan Fix |
| AS-IS 클래스 | SCP0025_ShipmentPlanFix |
| AS-IS 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0025_ShipmentPlanFix\SCP0025_ShipmentPlanFix.csproj |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1행) |
| 시트 | Shipment Plan Fix 1개 |
| Grid 구성 | HYBRID: META(프레임워크) + DB루프(코드) + HARDCODED (+코드 표시/라벨 변경) |

## 2. 화면 레이아웃

SplitContainer 없음. props.csv 에 Orientation, SplitterDistance 항목 0건. Dock 2단 배치임.

```
this : SCP0025 Shipment Plan Fix  (1129 x 649)
│
├─ usrConditionPanel1   Dock Top   1129x75   상 11.6%   UsrPanelType HidePanel
│   └─ usrLayoutControl2   Dock Fill   1129x75
│       └─ layoutControlGroup2   1129x75
│           ┌───────────────────────────────────────────────────────────────────────────┐
│           │ 높이 29 항목 (폭 합 1109)                                                  │
│           │ [Operation Group* cboBizType 221][Division* cboDivision 217]               │
│           │ [Model txtItem_Id 150][btnItem_Id 43][Electrode clbElecType 168]           │
│           │ [btnUnfix 102][btnW26 60][btnW52 60][btnWLast 60][emptySpaceItem1 28]     │
│           ├───────────────────────────────────────────────────────────────────────────┤
│           │ 높이 26 항목 (폭 합 1109)                                                  │
│           │ [Bucket cboBucketType 217][chkSum 154][Period* dCalendar 260]              │
│           │ [emptySpaceItem3 478]                                                      │
│           └───────────────────────────────────────────────────────────────────────────┘
│
├─ spdMain   Dock Fill   1129x574   하 88.4%
│   └─ spdMain_Sheet1 → 시트 Shipment Plan Fix (헤더 3행)
│
└─ usrButton1   75x23   parent 없음, 배치 위치 미확인
```

| 영역 | 컨트롤 | 비율 | 비고 |
|---|---|---:|---|
| 조회조건 | usrConditionPanel1 > usrLayoutControl2 | 11.6% | 75 / 649 |
| 버튼 | btnUnfix, btnW26, btnW52, btnWLast, btnItem_Id | 조회조건 안 | 조회 버튼은 프레임워크 FindButton |
| 그리드 | spdMain | 88.4% | 574 / 649 |
| 팝업 | btnItem_Id 클릭 팝업 | - | 팝업 화면ID 확인 필요 |

LayoutControlItem 좌표값 미추출. 같은 높이 항목끼리 폭 합 1109 로 같음. 항목 순서는 Designer 선언 순서로 적었고 실제 순서 확인 필요.

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨 (props.csv Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrButton1 | UsrButton | 없음 | 확인 필요 | - | 없음 | 매핑 없음. parent 없음, 배치 여부 확인 필요 |
| usrConditionPanel1 | UsrConditionPanel | 없음 | Dock Top, HidePanel | - | 없음 | 조회조건 패널 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | Dock Fill | - | 없음 | 조회조건 레이아웃 |
| btnWLast | UsrButton | "W" | InitControls:221 에서 "W" + dailyPlanPeriod | - | Click → BtnWLast_Click | Button |
| btnW52 | UsrButton | "W52" | - | - | Click → BtnW52_Click | Button |
| btnW26 | UsrButton | "W26" | - | - | Click → BtnW26_Click | Button |
| chkSum | UsrCheckBox | "Sum" | 체크 초기값 확인 필요 | N | CheckedChanged → chkSum_CheckedChanged | CheckBox |
| btnItem_Id | UsrButton | 없음 (layoutControlItem4 Text 없음) | - | - | Click → BtnItem_Id_Click | 팝업 버튼 |
| txtItem_Id | UsrMultiLineEditor | "Model" (lblItemId) | 빈 값 확인 필요 | N | 없음. BtnItem_Id_Click 1263 에서 값 설정 | textarea |
| cboBizType | UsrCombo | "Operation Group*" (lblCombo) | LookupCommon 결과 확인 필요 | Y (라벨 *) | 없음 | Wijmo ComboBox |
| cboDivision | UsrCombo | "Division*" (lblCombo1) | LookupCommon 결과 확인 필요 | Y (라벨 *) | SelectedIndexChanged → CboDivision_SelectedIndexChanged | Wijmo ComboBox |
| cboBucketType | UsrCombo | "Bucket" (lblBucket) | DM0003_GET_BUCKET_TYPE_CODE 결과. 기본값 확인 필요 | N | SelectedIndexChanged → cboBucketType_SelectedIndexChanged | Wijmo ComboBox |
| clbElecType | UsrCheckedList | "Electrode" (layoutControlItem3) | Enabled false(205) 또는 true(209), 조건 확인 필요 | N | 없음 | Wijmo MultiSelect |
| btnUnfix | UsrButton | "Unfix" (layoutControlItem1 Text "layoutControlItem9") | - | - | Click → BtnUnfix_Click | Button |
| spdMain_Sheet1 | SheetView | 없음 | CreateSpread:234 에서 시트 Shipment Plan Fix 추가 | - | 없음 | FlexGrid 시트 정의 |
| spdMain | FpSpread | 없음 | Dock Fill 1129x574 | - | TopChange → SpdMain_TopChange, CellDoubleClick → SpdMain_CellDoubleClick | Wijmo FlexGrid |
| dCalendar | UsrDateRangePicker3 | "Period*" (layoutControlItem8) | Form_Load > CreateSpread > GetDayRange 결과 | Y (라벨 *) | 없음 | Wijmo InputDate 2개(시작, 종료) |

## 4. 그리드 명세

### 4-1. 시트 Shipment Plan Fix 고정 컬럼

헤더 3행. 고정 컬럼 헤더는 0행부터 3행 병합(ColumnHeaderSpan 313~331, 높이 20), FPMerge.Restricted 임. 폭, 정렬은 InitSpread 하드코딩 값이며 InitSpread 호출자 미확인.

| 컬럼 | 헤더 | 타입 | 폭 | 정렬 | 출처 | 비EE (40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82) | EE (EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) | 편집 |
|---|---|---|---:|---|---|---|---|---|
| division_id | Division | 문자 | 40 | Center | META, HARDCODED | 표시 | 표시 | 확인 필요 |
| biz_type_name | Operation Group | 문자 | 80 | Left | META, HARDCODED | 표시 | 표시 | 확인 필요 |
| item_id | Model | 문자 | 95 | Left | META, HARDCODED | 표시 | 표시 | 확인 필요 |
| nick_name | Nick Name | 문자 | 65 | Left | META, HARDCODED | 표시 | 표시 | 확인 필요 |
| to_site_description | To Site | 문자 | 65 | Left | META, HARDCODED | 표시 | 표시 | 확인 필요 |
| from_site_description | From Site | 문자 | 70 | Left | META, HARDCODED | 표시 | 표시 | 확인 필요 |
| incoterms | Incoterms | 문자 | 45 | Left | META, HARDCODED | 표시 | 표시 | 확인 필요 |
| project_code | Project Code | 문자 | 85 | Left | META, HARDCODED | 표시 | 표시 | 확인 필요 |
| transport_mode | Trans Mode | 문자 | 40 | Left | META, HARDCODED | 표시 | 표시 | 확인 필요 |
| lt_total | L/T(Day) | 문자 | 45 | Right | META, HARDCODED | 표시 | 표시 | 확인 필요 |
| measure | Measure | 문자 | 80 | Left | META, HARDCODED | 표시 | 표시 | 확인 필요 |
| ELECTRODE_TYPE | Electrode Type | 확인 필요 | - | - | META | 숨김 | 표시 | 확인 필요 |
| ORIGIN_TO_DIVISION_ID | Origin To Div | 확인 필요 | - | - | META | 숨김 | 표시 | 확인 필요 |
| ORIGIN_FROM_DIVISION_ID | Origin From Div | 확인 필요 | - | - | META | 숨김 | 표시 | 확인 필요 |
| division_name | Division | 문자 | 80 | Left | META, HARDCODED | 숨김 | 숨김 | 확인 필요 |
| biz_type | BIZ_TYPE | 문자 | 110 | Right | META, HARDCODED | 숨김 | 숨김 | 확인 필요 |
| to_site | To Site | 문자 | 110 | Left | META, HARDCODED | 숨김 | 숨김 | 확인 필요 |
| from_site | FROM_SITE | 문자 | 110 | Left | META, HARDCODED | 숨김 | 숨김 | 확인 필요 |
| to_yyyymmdd | to_yyyymmdd | 문자 | 140 | Center | META, HARDCODED | 숨김 | 숨김 | 확인 필요 |
| BOD_ID | BOD_ID | 확인 필요 | - | - | META | 숨김 | 숨김 | 확인 필요 |

표시 고정 컬럼 수: 비EE 11개, EE 14개. grid_effective 집계 16/19 에는 bVisible=false 5개가 들어 있음.

### 4-2. 날짜 컬럼 (DB루프)

| 항목 | 값 |
|---|---|
| 원천 | GetSpdTitle 결과. `biz:CommonData.CommonDataList` [code=SpreadTitle], `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| 시작 위치 | InitSpread_2 는 spdInfo.nIdxData, InitSpread 는 to_yyyymmdd 다음 열 |
| "B_" 포함 컬럼 | AddTextColumn, 폭 0, 숨김 |
| 그 외 | AddNumColumn, 폭 70, 표시, FPMerge.None |
| 헤더 0행 | LARGE_CLASS_LABEL_NAME 병합, "SUM" 병합 |
| 헤더 1행 | SMALL_CLASS_LABEL_NAME 병합, "SUM" 병합 |
| 헤더 2행 | COLUMN_LABEL_NAME |
| 주말 색 | DAY_CODE "SAT" 파랑, "SUN" 빨강 |
| 편집 | 확인 필요 |

### 4-3. Bucket, Sum 표시 규칙 (SetSpreadColumn)

| cboBucketType | D_ | W_ | M_ | 근거 줄 |
|---|---|---|---|---|
| DAILY | 표시 | chkSum.Checked | chkSum.Checked | 1206, 1210 |
| WEEKLY | 숨김 | 표시 | chkSum.Checked | 1215, 1218, 1222 |
| MONTHLY | 숨김 | 숨김 | 표시 | 1227, 1230 |

MONTHLY 는 1230 else 분기가 D_, W_ 아닌 컬럼 전체를 표시로 바꿈. 루프 시작 인덱스 미확인.

### 4-4. 그리드 공통 속성

Designer 739~742: 헤더 HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced".

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 로드 | Form_Load | InitControls, CreateSpread | `biz:CommonData.CommonDataList` [code=LookupCommon] 2회, `DM.DM0003_GET_BUCKET_TYPE_CODE`, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, `biz:CommonData.CommonDataList` [code=SpreadTitle], `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | cboBizType, cboDivision, cboBucketType 목록, btnWLast 텍스트, dCalendar, spdMain 헤더 |
| 조회 (프레임워크 FindButton) | FindData_Main | 조회 후 InitSpread_2 로 날짜 헤더 재생성. 결과 1건 이상이면 SetSpreadColumn(568) | `SCP.SCP0025_GET_SHIPMENT_PLAN_FIX`, `biz:CommonData.CommonDataList` [code=SpreadTitle], `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | spdMain 데이터 바인딩 |
| cboDivision 변경 | CboDivision_SelectedIndexChanged | GetCheckedListValue(440) → GetLastRange | `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | btnWLast.Text = "W" + dailyPlanPeriod (443) |
| btnItem_Id 클릭 | BtnItem_Id_Click | 팝업 호출, 팝업 화면 확인 필요 | 없음 | txtItem_Id.Text = sItemId (1263) |
| cboBucketType 변경 | cboBucketType_SelectedIndexChanged | siMain 존재 시 SetSpreadColumn(1192) | 없음 | 날짜 컬럼 표시 전환 |
| chkSum 변경 | chkSum_CheckedChanged | siMain 존재 시 SetSpreadColumn(1197) | 없음 | W_, M_ 컬럼 표시 전환 |
| spdMain 스크롤 | SpdMain_TopChange | 확인 필요 | 없음 | 확인 필요 |
| spdMain 더블클릭 | SpdMain_CellDoubleClick | 확인 필요 | 없음 | 확인 필요 |
| btnUnfix 클릭 | BtnUnfix_Click | GetCheckedListValue(765), PLAN_STATUS 확인(766), SaveData_FixInfo_U | `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFix], `SCP\Analysis\SCP0025_ShipmentPlanFix#SaveShipmentPlanFix`, `SCP.PR_SCM_SYS_LOG_BATCH`, 재조회 `SCP.SCP0025_GET_SHIPMENT_PLAN_FIX` | result_code, result_cnt, err_message 확인 후 spdMain 재조회 |
| btnW26 클릭 | BtnW26_Click | GetDayRange | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | dCalendar 기간 설정 |
| btnW52 클릭 | BtnW52_Click | GetDayRange | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | dCalendar 기간 설정 |
| btnWLast 클릭 | BtnWLast_Click | GetDayRange | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | dCalendar 기간 설정 |

## 6. 검증·메시지

| 번호 | 시점 | 검증 | 메시지 |
|---:|---|---|---|
| V1 | 조회 | 필수 표시 cboBizType, cboDivision, dCalendar. 검증 코드 미추출 | 확인 필요 |
| V2 | Unfix 전 | dtPlanExecYn.Rows[0] PLAN_STATUS 확인(766). 차단 값 미확인 | 확인 필요 |
| V3 | Unfix 후 | result.Rows[0] result_code(1102, 1110), result_cnt(1105) 확인 | 오류 시 err_message(1112) 사용. 출력 방식 확인 필요 |
| V4 | 조회 후 | 결과 0건이면 SetSpreadColumn(568) 미실행 | 빈 결과 메시지 확인 필요 |

## 7. 권한 (C/R/U/D)

| 메타 테이블 | 행 수 | 사실 |
|---|---:|---|
| TB_FX_GroupMenuAuth | 13 | 그룹별 메뉴 권한 행 있음. C/R/U/D 값 미확인 |
| TB_FX_MenuItemInfo | 1 | 메뉴 등록 1건 |
| TB_FX_ProgramInfo | 1 | 프로그램 등록 1건 |
| TB_FX_Favorite | 9 | 즐겨찾기 9건 |
| TB_FX_SearchCondition | 58 | 저장 조회조건 58건 |

저장 액션은 btnUnfix 1개. 버튼 권한 제어 코드 Fact Pack 에 없음, 확인 필요.

## 8. To-Be 전환 메모

| 번호 | AS-IS | To-Be |
|---:|---|---|
| 1 | FpSpread spdMain, 헤더 3행 병합 | Wijmo FlexGrid columnHeaders 3행, allowMerging 으로 고정 컬럼 세로 3행 병합, 날짜 대분류, 소분류 가로 병합 구성 |
| 2 | InitSpreadDateColumn 날짜 컬럼 동적 생성 | SCP0009_GET_SHEET_CALENDAR_3SPAN, SpreadTitle 결과로 컬럼 배열 생성. "B_" 포함 컬럼 visible false, 숫자 컬럼 width 70 |
| 3 | DAY_CODE 주말 글자색 | FlexGrid formatItem 에서 SAT 파랑, SUN 빨강 적용 |
| 4 | SetSpreadColumn 컬럼 태그 접두어(D_, W_, M_) 판정 | 컬럼 binding 접두어로 visible 전환. 서버 호출 없음 |
| 5 | InitSpread_2 division 앞 2자리 "EE" 판정 | 같은 판정으로 ELECTRODE_TYPE, ORIGIN_TO_DIVISION_ID, ORIGIN_FROM_DIVISION_ID visible 전환 |
| 6 | SCP0025_GET_SHIPMENT_PLAN_FIX 의 STRING_SPLIT, #TBLDYNAMICPIVOT_SCP0025, 동적 SQL | Oracle 19c 전환 대상. STRING_SPLIT 대체 구문, 임시 테이블 대체 구조 결정 필요 |
| 7 | SCP0025_SAVE_SHIPMENT_PLAN_FIX_DATASET 의 #JV_ESS_SCM_SITE_MAP, #DIVISION_LAST_PLAN_INFO, #BOD_ITEM | Oracle 19c 전환 대상. 임시 테이블 대체 구조 결정 필요 |
| 8 | `biz:AppService.GeneralRunProcedureCustomTable` 로 SaveShipmentPlanFix 키 실행 | BE Controller → Service → MyBatis 로 SP 호출. API 경로 미확정 |
| 9 | 저장 후 `SCP.PR_SCM_SYS_LOG_BATCH` 화면 호출과 SP 내부 EXEC | 로그 2회 기록 여부 확인 후 To-Be 호출 위치 결정 |
| 10 | UsrDateRangePicker3 dCalendar | Wijmo InputDate 시작, 종료. W26, W52, W 버튼 값 설정 유지 |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | InitSpread 하드코딩 16컬럼 사용 여부. 호출자 미확인 |
| 2 | 조회조건 행 배치 좌표, 항목 순서 |
| 3 | usrButton1 배치 여부 |
| 4 | btnItem_Id 팝업 화면ID |
| 5 | cboBizType, cboDivision, clbElecType 원천 SP 와 LOOKUP 코드값 |
| 6 | clbElecType Enabled 전환 조건 |
| 7 | PLAN_STATUS 원천과 차단 값 |
| 8 | SpdMain_TopChange, SpdMain_CellDoubleClick 동작 |
| 9 | 그리드 컬럼 편집 가능 여부 |
| 10 | 메뉴 위치, C/R/U/D 값 |
| 11 | 여러 Division 선택 시 EE 판정 기준 |
| 12 | MONTHLY 선택 시 1230 else 분기가 숨김 컬럼(biz_type 등)을 표시로 바꾸는지 여부 |

=== FILE: unit_test.md ===
# SCP0025 Shipment Plan Fix 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0025-001 | 초기화 | 메뉴 권한 있음 | 화면 SCP0025 열기 | 없음 | cboBizType, cboDivision 목록 채워짐. 대상 콤보 매핑 확인 필요 | Form_Load, `biz:CommonData.CommonDataList` [code=LookupCommon], UP_FX_GetCommonDataList, InitControls:192, 195 |
| TC-SCP0025-002 | 초기화 | 화면 열림 | cboBucketType 목록 펼치기 | 없음 | DAILY, WEEKLY, MONTHLY 코드 항목 표시. 기본 선택값 확인 필요 | `DM.DM0003_GET_BUCKET_TYPE_CODE`, DM0003_GET_BUCKET_TYPE_CODE, GetBucketType:227 |
| TC-SCP0025-003 | 초기화 | 화면 열림 | btnWLast 텍스트 확인 | 없음 | btnWLast 텍스트 "W" + dailyPlanPeriod 표시 | `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`, SCM0001_GET_SCP_DAILY_PLAN_PERIOD, InitControls:221 |
| TC-SCP0025-004 | 초기화 | 화면 열림 | dCalendar 기간 확인 | 없음 | SP 결과 기간이 dCalendar 에 설정됨 | Form_Load > CreateSpread > GetDayRange, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, SCM0001_GET_SCP_DAY_PERIOD |
| TC-SCP0025-005 | 초기화 | 화면 열림 | spdMain 헤더 확인 | 없음 | 시트 Shipment Plan Fix 생성, 헤더 3행. 날짜 헤더 0행 LARGE_CLASS_LABEL_NAME, 1행 SMALL_CLASS_LABEL_NAME, 2행 COLUMN_LABEL_NAME | Shipment Plan Fix, `biz:CommonData.CommonDataList` [code=SpreadTitle], `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, SCP0009_GET_SHEET_CALENDAR_3SPAN, InitSpreadDateColumn 388~416 |
| TC-SCP0025-006 | 초기화 | 화면 열림 | clbElecType 활성 상태 확인 | 없음 | Enabled false(205) 또는 true(209). 판정 조건 확인 필요 | Form_Load, InitControls 205, 209 |
| TC-SCP0025-007 | 조회 | 조회 대상 데이터 있음 | cboBizType, cboDivision, cboBucketType, dCalendar 선택 후 조회 버튼 클릭 | Division 81, Bucket DAILY, Period 기본값 | spdMain 에 SCP_ANL_SHIPMENT_PLAN_FIX 결과 표시. SetSpreadColumn(568) 실행 | FindData_Main, `SCP.SCP0025_GET_SHIPMENT_PLAN_FIX`, SCP0025_GET_SHIPMENT_PLAN_FIX |
| TC-SCP0025-008 | 조회 | 화면 열림 | txtItem_Id 에 Model 여러 줄 입력 후 조회 | Model 2건 줄바꿈 입력 | 입력 Model 조건으로 조회됨. 구분자 처리 확인 필요 | `SCP.SCP0025_GET_SHIPMENT_PLAN_FIX`, SCP0025_GET_SHIPMENT_PLAN_FIX (STRING_SPLIT 참조) |
| TC-SCP0025-009 | 조회 | 조건에 맞는 데이터 없음 | 조회 버튼 클릭 | 데이터 없는 Period | 그리드 0행. SetSpreadColumn(568) 미실행. 안내 메시지 확인 필요 | FindData_Main 568, `SCP.SCP0025_GET_SHIPMENT_PLAN_FIX` |
| TC-SCP0025-010 | 조회 | SP 오류 발생 상태 | 조회 버튼 클릭 | SP 오류 유발 조건 | 오류 메시지 표시, 그리드 미갱신. 메시지 원문 확인 필요 | `SCP.SCP0025_GET_SHIPMENT_PLAN_FIX`, SCP0025_GET_SHIPMENT_PLAN_FIX |
| TC-SCP0025-011 | 조회 | 화면 열림 | cboDivision 비운 뒤 조회 버튼 클릭 | Division 없음 | 필수값 차단 여부 확인 필요 (라벨 "Division*") | FindData_Main, `SCP.SCP0025_GET_SHIPMENT_PLAN_FIX` |
| TC-SCP0025-012 | 조회 | 조회 1회 완료 | Period 바꾼 뒤 다시 조회 | 기간 변경 | 날짜 헤더가 새 기간으로 다시 생성됨 | FindData_Main > InitSpread_2 > GetSpdTitle, `biz:CommonData.CommonDataList` [code=SpreadTitle], `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0025-013 | division | 조회 데이터 있음 | cboDivision 에서 비EE division 선택 후 조회 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 각각 | ELECTRODE_TYPE, ORIGIN_TO_DIVISION_ID, ORIGIN_FROM_DIVISION_ID 숨김. 표시 고정 컬럼 11개 | Shipment Plan Fix, InitSpread_2 264~266 |
| TC-SCP0025-014 | division | 조회 데이터 있음 | cboDivision 에서 EE division 선택 후 조회 | EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 각각 | 위 3개 컬럼 표시. 표시 고정 컬럼 14개 | Shipment Plan Fix, InitSpread_2 270~272 |
| TC-SCP0025-015 | division | 조회 데이터 있음 | cboDivision 에서 EE 와 81 함께 선택 후 조회 | EE, 81 | 판정 기준 확인 필요 | InitSpread_2 261, 264~272 |
| TC-SCP0025-016 | 그리드 | TC-SCP0025-007 완료 | spdMain 고정 컬럼 헤더, 폭, 정렬 확인 | 없음 | division_id 40 Center, biz_type_name 80 Left, item_id 95 Left, nick_name 65, to_site_description 65, from_site_description 70, incoterms 45, project_code 85, transport_mode 40, lt_total 45 Right, measure 80. 고정 컬럼 헤더 3행 병합 | Shipment Plan Fix, InitSpread 292~331 (호출자 확인 필요) |
| TC-SCP0025-017 | 그리드 | TC-SCP0025-007 완료 | 숨김 컬럼 확인 | 없음 | division_name, biz_type, to_site, from_site, to_yyyymmdd, BOD_ID 숨김 | Shipment Plan Fix, grid_effective |
| TC-SCP0025-018 | 그리드 | TC-SCP0025-007 완료 | 날짜 컬럼 확인 | 없음 | "B_" 포함 컬럼 폭 0 숨김, 그 외 숫자 컬럼 폭 70 표시 | Shipment Plan Fix, InitSpreadDateColumn 374, 378 |
| TC-SCP0025-019 | 그리드 | 조회 기간에 토, 일 포함 | 날짜 컬럼 글자색 확인 | 없음 | DAY_CODE SAT 파랑, SUN 빨강 | Shipment Plan Fix, InitSpreadDateColumn 382 |
| TC-SCP0025-020 | 이벤트 | 조회 완료, chkSum 해제 | cboBucketType DAILY 선택 | DAILY | D_ 표시, W_ 숨김, M_ 숨김 | cboBucketType_SelectedIndexChanged, SetSpreadColumn 1206, 1210 |
| TC-SCP0025-021 | 이벤트 | 조회 완료, chkSum 해제 | cboBucketType WEEKLY 선택 | WEEKLY | D_ 숨김, W_ 표시, M_ 숨김 | cboBucketType_SelectedIndexChanged, SetSpreadColumn 1215, 1218, 1222 |
| TC-SCP0025-022 | 이벤트 | 조회 완료 | cboBucketType MONTHLY 선택 | MONTHLY | D_, W_ 숨김, M_ 표시. 숨김 고정 컬럼 표시 전환 여부 확인 필요 | cboBucketType_SelectedIndexChanged, SetSpreadColumn 1227, 1230 |
| TC-SCP0025-023 | 이벤트 | 조회 완료, cboBucketType DAILY | chkSum 체크 → 해제 | 체크, 해제 | 체크 시 W_, M_ 표시, 해제 시 숨김. D_ 표시 유지 | chkSum_CheckedChanged, SetSpreadColumn 1197, 1210 |
| TC-SCP0025-024 | 이벤트 | 조회 완료, cboBucketType WEEKLY | chkSum 체크 | 체크 | M_ 표시, W_ 표시 유지 | chkSum_CheckedChanged, SetSpreadColumn 1222 |
| TC-SCP0025-025 | 이벤트 | 화면 열림 | cboDivision 값 변경 | 81 → EE | btnWLast 텍스트 "W" + dailyPlanPeriod 로 갱신 | CboDivision_SelectedIndexChanged, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`, SCM0001_GET_SCP_DAILY_PLAN_PERIOD, 443 |
| TC-SCP0025-026 | 이벤트 | 화면 열림 | btnItem_Id 클릭, 팝업에서 Model 선택 | Model 1건 | txtItem_Id 에 선택 값 입력됨 | BtnItem_Id_Click 1263 |
| TC-SCP0025-027 | 이벤트 | 화면 열림 | btnW26 클릭 | 없음 | dCalendar 기간 변경. 기간 값 확인 필요 | BtnW26_Click, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, SCM0001_GET_SCP_DAY_PERIOD |
| TC-SCP0025-028 | 이벤트 | 화면 열림 | btnW52 클릭 | 없음 | dCalendar 기간 변경. 기간 값 확인 필요 | BtnW52_Click, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, SCM0001_GET_SCP_DAY_PERIOD |
| TC-SCP0025-029 | 이벤트 | 화면 열림 | btnWLast 클릭 | 없음 | dCalendar 기간 변경. 기간 값 확인 필요 | BtnWLast_Click, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, SCM0001_GET_SCP_DAY_PERIOD |
| TC-SCP0025-030 | 이벤트 | 조회 결과 화면 높이 초과 | spdMain 세로 스크롤 | 없음 | 동작 확인 필요. 서버 호출 없음 | SpdMain_TopChange |
| TC-SCP0025-031 | 이벤트 | 조회 완료 | spdMain 셀 더블클릭 | 데이터 셀 1개 | 동작 확인 필요. 서버 호출 없음 | SpdMain_CellDoubleClick |
| TC-SCP0025-032 | 저장 | 조회 완료, Unfix 대상 행 있음, PLAN_STATUS 통과 상태 | spdMain 에서 대상 선택 후 btnUnfix 클릭 | p_* 15개 파라미터 | SCP0025_SAVE_SHIPMENT_PLAN_FIX_DATASET 실행, result_code 정상, result_cnt 건수 반환. SCP_ANL_SHIPMENT_PLAN_FIX_H INSERT 확인 | BtnUnfix_Click, `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFix], `SCP\Analysis\SCP0025_ShipmentPlanFix#SaveShipmentPlanFix`, SCP0025_SAVE_SHIPMENT_PLAN_FIX_DATASET |
| TC-SCP0025-033 | 저장 | TC-SCP0025-032 완료 | SCM_SYS_LOG_BATCH 행 조회 | 저장 시각 | 로그 행 INSERT 확인. 1회, 2회 기록 여부 기록 | `SCP.PR_SCM_SYS_LOG_BATCH`, PR_SCM_SYS_LOG_BATCH, SCM_SYS_LOG_BATCH:1156 |
| TC-SCP0025-034 | 저장 | TC-SCP0025-032 완료 | spdMain 재조회 결과 확인 | 없음 | FindData_Main 재실행, 저장 결과 반영된 행 표시 | BtnUnfix_Click > SaveData_FixInfo_U > FindData_Main, `SCP.SCP0025_GET_SHIPMENT_PLAN_FIX` |
| TC-SCP0025-035 | 저장 | PLAN_STATUS 차단 상태 | btnUnfix 클릭 | PLAN_STATUS 차단 값 (확인 필요) | 저장 미실행. 메시지 원문 확인 필요 | BtnUnfix_Click 766 |
| TC-SCP0025-036 | 저장 | SP 오류 결과 반환 상태 | btnUnfix 클릭 | 오류 유발 데이터 | result_code 오류, err_message 표시. 재조회 여부 확인 필요 | SaveData_FixInfo_U 1110, 1112, `SCP\Analysis\SCP0025_ShipmentPlanFix#SaveShipmentPlanFix` |
| TC-SCP0025-037 | 권한 | TB_FX_GroupMenuAuth 13행 중 조회만 가진 그룹 계정 | 화면 SCP0025 열고 btnUnfix 상태 확인 | 그룹 계정 | btnUnfix 사용 가능 여부 확인 필요. C/R/U/D 값 미확인 | BtnUnfix_Click, TB_FX_GroupMenuAuth |

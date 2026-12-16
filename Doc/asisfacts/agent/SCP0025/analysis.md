# SCP0025 Shipment Plan Fix AS-IS 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0025 |
| 도메인 | SCP (06.UIL\GSCM.SCP.Forms.UIL\Analysis) |
| 화면 제목 | "Shipment Plan Fix" (Designer.cs:849 this.Text) |
| 클래스 | SCP0025_ShipmentPlanFix |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0025_ShipmentPlanFix\SCP0025_ShipmentPlanFix.csproj |
| Grid 구성 방식 | `HYBRID: META(프레임워크) + DB루프(코드) + HARDCODED (+코드 표시/라벨 변경)` |
| 시트 | Shipment Plan Fix 1개 |

### 1-1. 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | SCP0025_ShipmentPlanFix.cs | 1271 |
| current | SCP0025_ShipmentPlanFix.Designer.cs | 913 |
| current | Properties\AssemblyInfo.cs | 34 |
| shared | 없음 | - |
| legacy | 없음 | - |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)

| 진입점 | 경로 | 줄 | 엔드포인트 | SP |
|---|---|---:|---|---|
| Form Load | Form_Load > InitControls | 192 | `biz:CommonData.CommonDataList` [code=LookupCommon] | UP_FX_GetCommonDataList |
| Form Load | Form_Load > InitControls | 195 | `biz:CommonData.CommonDataList` [code=LookupCommon] | UP_FX_GetCommonDataList |
| Form Load | Form_Load > InitControls > GetBucketType | 227 | `DM.DM0003_GET_BUCKET_TYPE_CODE` | DM0003_GET_BUCKET_TYPE_CODE |
| Form Load | Form_Load > InitControls > GetLastRange | 729 | `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | SCM0001_GET_SCP_DAILY_PLAN_PERIOD |
| Form Load | Form_Load > CreateSpread > GetDayRange | 743 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | SCM0001_GET_SCP_DAY_PERIOD |
| Form Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | 280 | `biz:CommonData.CommonDataList` [code=SpreadTitle] | UP_FX_GetCommonDataList |
| Form Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | 1182 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | SCP0009_GET_SHEET_CALENDAR_3SPAN |
| FindButton (프레임워크 조회 버튼) | FindButton > FindData_Main | 541 | `SCP.SCP0025_GET_SHIPMENT_PLAN_FIX` | SCP0025_GET_SHIPMENT_PLAN_FIX |
| FindButton | FindButton > FindData_Main > InitSpread_2 > GetSpdTitle | 280 | `biz:CommonData.CommonDataList` [code=SpreadTitle] | UP_FX_GetCommonDataList |
| FindButton | FindButton > FindData_Main > InitSpread_2 > GetSpdTitle | 1182 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | SCP0009_GET_SHEET_CALENDAR_3SPAN |
| cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > GetLastRange | 729 | `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | SCM0001_GET_SCP_DAILY_PLAN_PERIOD |
| btnW26.Click | BtnW26_Click > GetDayRange | 743 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | SCM0001_GET_SCP_DAY_PERIOD |
| btnW52.Click | BtnW52_Click > GetDayRange | 743 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | SCM0001_GET_SCP_DAY_PERIOD |
| btnWLast.Click | BtnWLast_Click > GetDayRange | 743 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | SCM0001_GET_SCP_DAY_PERIOD |
| btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U | 1097 | `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFix] | SCP0025_SAVE_SHIPMENT_PLAN_FIX_DATASET |
| btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U | 1097 | `SCP\Analysis\SCP0025_ShipmentPlanFix#SaveShipmentPlanFix` | SCP0025_SAVE_SHIPMENT_PLAN_FIX_DATASET |
| btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U > SCM_SYS_LOG_BATCH | 1156 | `SCP.PR_SCM_SYS_LOG_BATCH` | PR_SCM_SYS_LOG_BATCH |
| btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U > FindData_Main | 541 | `SCP.SCP0025_GET_SHIPMENT_PLAN_FIX` | SCP0025_GET_SHIPMENT_PLAN_FIX |
| btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U > FindData_Main > InitSpread_2 > GetSpdTitle | 280 | `biz:CommonData.CommonDataList` [code=SpreadTitle] | UP_FX_GetCommonDataList |
| btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U > FindData_Main > InitSpread_2 > GetSpdTitle | 1182 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | SCP0009_GET_SHEET_CALENDAR_3SPAN |

Unfix 저장 순서는 SaveShipmentPlanFix 호출(1097) → 결과 result_code, result_cnt, err_message 확인(1102~1112) → PR_SCM_SYS_LOG_BATCH 호출(1156) → FindData_Main 재조회임.

## 3. 엔드포인트 전체 표

| 엔드포인트 | 상태 | 호출 수 | 호출 위치 | SP | 참조 테이블 |
|---|---|---:|---|---|---|
| `biz:CommonData.CommonDataList` [code=LookupCommon] | BIZ_MATCH | 2 | InitControls:192, 195 | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| `biz:CommonData.CommonDataList` [code=SpreadTitle] | BIZ_MATCH | 1 | GetSpdTitle:280 | UP_FX_GetCommonDataList | SCM_MST_SHEET_COLUMNS |
| `DM.DM0003_GET_BUCKET_TYPE_CODE` | MATCH | 1 | GetBucketType:227 | DM0003_GET_BUCKET_TYPE_CODE | SCM_ADM_LOOKUP_MASTER_DETAIL |
| `SCP.SCP0025_GET_SHIPMENT_PLAN_FIX` | MATCH | 1 | FindData_Main:541 | SCP0025_GET_SHIPMENT_PLAN_FIX | SCP_ANL_SHIPMENT_PLAN_FIX, SCP_MST_BOD_N_V, SCM_SYS_CALENDAR_M, SCM_MST_DIVISION, #TBLDYNAMICPIVOT_SCP0025, FN_GET_DIVISION_DIV, STRING_SPLIT, 동적 SQL |
| `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | MATCH | 1 | GetLastRange:729 | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | SCM_MST_DIVISION |
| `SCP.SCM0001_GET_SCP_DAY_PERIOD` | MATCH | 1 | GetDayRange:743 | SCM0001_GET_SCP_DAY_PERIOD | SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL, FN_MULTY_TIME, FN_WEEKOFDAY_DATE, CTE_DATE |
| `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFix] | BIZ_MATCH | 1 | SaveData_FixInfo_U:1097 | 아래 행으로 연결 | - |
| `SCP\Analysis\SCP0025_ShipmentPlanFix#SaveShipmentPlanFix` | MATCH | 1 | SaveData_FixInfo_U:1097 | SCP0025_SAVE_SHIPMENT_PLAN_FIX_DATASET | SCP_ANL_SHIPMENT_PLAN_FIX, SCP_ANL_SHIPMENT_PLAN_FIX_H, SCP_PLAN_INFO, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_DIVISION, SCP_MST_BOD, SCP_MST_BOD_ITEM, SCM_MST_BUCKET, SCM_SYS_LOG_BATCH, SCM_MST_PLANT_SN, SCM_MST_SITE, BOD_ITEM, #JV_ESS_SCM_SITE_MAP, #DIVISION_LAST_PLAN_INFO, #BOD_ITEM, FN_GET_JV_REAL_ESS_VIRTUAL_SITE_MAP, EXEC PR_SCM_SYS_LOG_BATCH |
| `SCP.PR_SCM_SYS_LOG_BATCH` | MATCH | 1 | SCM_SYS_LOG_BATCH:1156 | PR_SCM_SYS_LOG_BATCH | SCM_SYS_LOG_BATCH (INSERT) |
| `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | MATCH | 1 | GetSpdTitle:1182 | SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M |

호출 경로: GeneralRunProcedureCustomTable 은 DataNoSql.ExcuteProcedure > DataService.CommonRunProcedure > CommonRunProcedure2 > _innerRunProcedureCustomTable 로 SaveShipmentPlanFix 키를 실행함.

### 3-1. 주석 처리된 호출 (현행 기능 아님)

| 줄 | 값 | 상태 |
|---:|---|---|
| 709 | SCP.GET_DATE_RANGE_1MONTH | 주석 처리됨 |
| 710 | SCP.SCM0001_GET_SCP_PERIOD | 주석 처리됨 |

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 배선 위치 | 확인된 동작 |
|---|---|---|---|---|
| this.chkSum | CheckedChanged | `chkSum_CheckedChanged` | Designer InitializeComponent:300 | siMain 존재 시 SetSpreadColumn 호출(1197) |
| this | Load | `Form_Load` | .ctor:162 | InitControls, CreateSpread 실행 |
| this.cboDivision | SelectedIndexChanged | `CboDivision_SelectedIndexChanged` | InitEvent:423 | GetCheckedListValue(440), GetLastRange 호출, btnWLast.Text = "W" + dailyPlanPeriod(443) |
| this.btnItem_Id | Click | `BtnItem_Id_Click` | InitEvent:424 | txtItem_Id.Text = sItemId(1263). 팝업 출처 확인 필요 |
| this.cboBucketType | SelectedIndexChanged | `cboBucketType_SelectedIndexChanged` | InitEvent:425 | siMain 존재 시 SetSpreadColumn 호출(1192) |
| this.spdMain | TopChange | `SpdMain_TopChange` | InitEvent:427 | 엔드포인트 호출 없음. 본문 확인 필요 |
| this.spdMain | CellDoubleClick | `SpdMain_CellDoubleClick` | InitEvent:428 | 엔드포인트 호출 없음. 본문 확인 필요 |
| btnUnfix | Click | `BtnUnfix_Click` | InitEvent:430 | GetCheckedListValue(765), dtPlanExecYn PLAN_STATUS 확인(766), SaveData_FixInfo_U 실행 |
| this.btnW26 | Click | `BtnW26_Click` | InitEvent:431 | GetDayRange 호출 |
| this.btnW52 | Click | `BtnW52_Click` | InitEvent:432 | GetDayRange 호출 |
| this.btnWLast | Click | `BtnWLast_Click` | InitEvent:433 | GetDayRange 호출 |

FindButton 은 프레임워크 조회 버튼이며 FindData_Main 을 호출함.

## 5. Grid 구성 방식

구성 방식: `HYBRID: META(프레임워크) + DB루프(코드) + HARDCODED (+코드 표시/라벨 변경)`

| 층 | 위치 | 내용 |
|---|---|---|
| META | InitSpread_2:252 SetSheetHeaderColumn(siMain, 3) | SCM_MST_SHEET_COLUMNS 20행(PROGRAM_ID=SCP0025, 시트 Shipment Plan Fix). 필수+기본 14, 숨김 6. 헤더 3행 |
| DB루프 | InitSpreadDateColumn:374, 378 | GetSpdTitle 결과 행마다 날짜 컬럼 생성. COLUMN_NAME 에 "B_" 포함 시 AddTextColumn 폭 0 숨김, 그 외 AddNumColumn 폭 70 표시 |
| DB루프 헤더 | InitSpreadDateColumn:388~416 | 0행 LARGE_CLASS_LABEL_NAME, 1행 SMALL_CLASS_LABEL_NAME 병합, "SUM" 헤더 병합 |
| HARDCODED | InitSpread:292~310 | AddTextColumn 16개(표시 11, bVisible=false 5). InitSpread 호출 경로 미확인 |
| 표시 변경 | InitSpread_2:264~272 | division 앞 2자리 "EE" 아니면 ELECTRODE_TYPE, ORIGIN_TO_DIVISION_ID, ORIGIN_FROM_DIVISION_ID 숨김, "EE" 이면 표시 |
| 표시 변경 | SetSpreadColumn:1206~1230 | cboBucketType 값(DAILY, WEEKLY, MONTHLY)과 컬럼 태그 접두어(D_, W_, M_), chkSum.Checked 로 표시 결정 |
| 표시 변경 | InitSpreadDateColumn:382 | DAY_CODE SAT 파랑, SUN 빨강 글자색 |

### 5-1. Bucket 별 날짜 컬럼 표시 (SetSpreadColumn)

| Bucket | D_ | W_ | M_ | 근거 줄 |
|---|---|---|---|---|
| DAILY | 표시 | chkSum.Checked | chkSum.Checked | 1206, 1210 |
| WEEKLY | 숨김 | 표시 | chkSum.Checked | 1215, 1218, 1222 |
| MONTHLY | 숨김 | 숨김 | 표시 | 1227, 1230 |

DAILY 는 1206 의 if(D_ 또는 W_)와 1210 의 if(M_ 또는 W_)가 else 없이 이어짐. W_ 컬럼 최종값은 chkSum.Checked 임. MONTHLY 는 1230 else 분기가 D_, W_ 아닌 컬럼 전체를 표시로 바꿈. 루프 시작 인덱스 미확인.

### 5-2. division별 차이

| division | 메타 필수+기본/선택 | grid_effective 표시 수 | 차이 컬럼 |
|---|---|---:|---|
| 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 (8개) | 14/0 | 16 | ELECTRODE_TYPE, ORIGIN_TO_DIVISION_ID, ORIGIN_FROM_DIVISION_ID 숨김 |
| EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC (6개) | 14/0 | 19 | 위 3개 표시 |

grid_effective 16/19 에는 코드가 bVisible=false 로 추가한 5개(biz_type, division_name, to_site, from_site, to_yyyymmdd)가 들어 있음. 화면에 보이는 고정 컬럼은 비EE 11개, EE 14개이며 날짜 컬럼은 별도임.

## 6. 확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | InitSpread(289~338) 호출자 미확인. flow 에는 CreateSpread > InitSpread_2 만 있음. 하드코딩 16컬럼 사용 여부 확인 필요 | grid_code InitSpread, flow.csv |
| 2 | BtnUnfix_Click 766 dtPlanExecYn 출처 엔드포인트 미추출. PLAN_STATUS 판정 값 확인 필요 | meta_reads 766 |
| 3 | SaveData_FixInfo_U 1009~1023, 1046~1060 두 곳에서 p_* 15개 파라미터 행을 만듦. 두 블록 분기 조건 확인 필요 | meta_reads |
| 4 | SP SCP0025_SAVE_SHIPMENT_PLAN_FIX_DATASET 안에서 PR_SCM_SYS_LOG_BATCH 를 EXEC 하고, 화면도 1156 에서 다시 호출함. 로그 2회 기록 여부 확인 필요 | endpoints.csv |
| 5 | InitSpread_2 division 변수는 GetCheckedListValue(261) 결과임. 여러 division 선택 시 Substring(0, 2) 판정 대상 확인 필요 | grid_code 264~272 |
| 6 | FindData_Main 517, 520, 522 GetCheckedListValue 3회 대상 컨트롤 미확인 | 4-2 표 |
| 7 | LookupCommon 192, 195 조회 코드값 미확인 | endpoints.csv |
| 8 | clbElecType Enabled 전환 조건(InitControls 205/209, SetOperationGroupByDivision 881/885) 미확인. SetOperationGroupByDivision 호출자 미확인 | props.csv |
| 9 | Set_FixReason(FIX_REASON, 698), Set_SumValues(measure, 813~814) 호출자 미확인 | meta_reads |
| 10 | SpdMain_TopChange, SpdMain_CellDoubleClick 동작 미확인 | events.csv |
| 11 | usrButton1 parent 없음(Designer:33). 화면 배치 여부 미확인 | controls.csv |
| 12 | 실제 SP 실행 결과와 매칭되는 시트 없음. grid 실측 미실행 | Fact Pack 10장 |

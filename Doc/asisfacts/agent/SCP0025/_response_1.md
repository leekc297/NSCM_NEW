=== FILE: analysis.md ===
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

=== FILE: source_links.md ===
# SCP0025 소스 링크

기준 폴더: `06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/` (AS-IS 소스 루트 미확인)

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0025_ShipmentPlanFix.cs:192](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L192) | InitControls | 192 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0025_ShipmentPlanFix.cs:195](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L195) | InitControls | 195 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0025_ShipmentPlanFix.cs:227](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L227) | GetBucketType | 227 | DM.DM0003_GET_BUCKET_TYPE_CODE |
| [SCP0025_ShipmentPlanFix.cs:280](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L280) | GetSpdTitle | 280 | biz:CommonData.CommonDataList [code=SpreadTitle] |
| [SCP0025_ShipmentPlanFix.cs:541](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L541) | FindData_Main | 541 | SCP.SCP0025_GET_SHIPMENT_PLAN_FIX |
| [SCP0025_ShipmentPlanFix.cs:729](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L729) | GetLastRange | 729 | SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD |
| [SCP0025_ShipmentPlanFix.cs:743](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L743) | GetDayRange | 743 | SCP.SCM0001_GET_SCP_DAY_PERIOD |
| [SCP0025_ShipmentPlanFix.cs:1097](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L1097) | SaveData_FixInfo_U | 1097 | biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveShipmentPlanFix] → SCP\Analysis\SCP0025_ShipmentPlanFix#SaveShipmentPlanFix → SP SCP0025_SAVE_SHIPMENT_PLAN_FIX_DATASET |
| [SCP0025_ShipmentPlanFix.cs:1156](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L1156) | SCM_SYS_LOG_BATCH | 1156 | SCP.PR_SCM_SYS_LOG_BATCH |
| [SCP0025_ShipmentPlanFix.cs:1182](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L1182) | GetSpdTitle | 1182 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |

## 2. 주석 처리된 호출

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0025_ShipmentPlanFix.cs:709](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L709) | 미확인 | 709 | SCP.GET_DATE_RANGE_1MONTH 주석 처리됨 |
| [SCP0025_ShipmentPlanFix.cs:710](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L710) | 미확인 | 710 | SCP.SCM0001_GET_SCP_PERIOD 주석 처리됨 |

## 3. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0025_ShipmentPlanFix.Designer.cs:300](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.Designer.cs#L300) | InitializeComponent | 300 | chkSum.CheckedChanged += chkSum_CheckedChanged |
| [SCP0025_ShipmentPlanFix.cs:162](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L162) | .ctor | 162 | Load += Form_Load |
| [SCP0025_ShipmentPlanFix.cs:423](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L423) | InitEvent | 423 | cboDivision.SelectedIndexChanged += CboDivision_SelectedIndexChanged |
| [SCP0025_ShipmentPlanFix.cs:424](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L424) | InitEvent | 424 | btnItem_Id.Click += BtnItem_Id_Click |
| [SCP0025_ShipmentPlanFix.cs:425](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L425) | InitEvent | 425 | cboBucketType.SelectedIndexChanged += cboBucketType_SelectedIndexChanged |
| [SCP0025_ShipmentPlanFix.cs:427](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L427) | InitEvent | 427 | spdMain.TopChange += SpdMain_TopChange |
| [SCP0025_ShipmentPlanFix.cs:428](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L428) | InitEvent | 428 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [SCP0025_ShipmentPlanFix.cs:430](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L430) | InitEvent | 430 | btnUnfix.Click += BtnUnfix_Click |
| [SCP0025_ShipmentPlanFix.cs:431](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L431) | InitEvent | 431 | btnW26.Click += BtnW26_Click |
| [SCP0025_ShipmentPlanFix.cs:432](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L432) | InitEvent | 432 | btnW52.Click += BtnW52_Click |
| [SCP0025_ShipmentPlanFix.cs:433](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L433) | InitEvent | 433 | btnWLast.Click += BtnWLast_Click |

## 4. Grid 정의, 컨트롤 상태 변경

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0025_ShipmentPlanFix.cs:234](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L234) | CreateSpread | 234 | AddSheet spdMain, SpdSheet.shtMain, 인자 3, 1, 35 |
| [SCP0025_ShipmentPlanFix.cs:252](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L252) | InitSpread_2 | 252 | SetSheetHeaderColumn(siMain, 3) 메타 컬럼 생성 |
| [SCP0025_ShipmentPlanFix.cs:255](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L255) | InitSpread_2 | 255 | InitSpreadDateColumn(spdInfo, spdInfo.nIdxData) |
| [SCP0025_ShipmentPlanFix.cs:264](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L264) | InitSpread_2 | 264~272 | division 비EE 숨김, EE 표시(ELECTRODE_TYPE, ORIGIN_TO_DIVISION_ID, ORIGIN_FROM_DIVISION_ID) |
| [SCP0025_ShipmentPlanFix.cs:292](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L292) | InitSpread | 292~310 | AddTextColumn 하드코딩 16개 |
| [SCP0025_ShipmentPlanFix.cs:374](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L374) | InitSpreadDateColumn | 374, 378 | "B_" 컬럼 AddTextColumn 숨김, 그 외 AddNumColumn 폭 70 |
| [SCP0025_ShipmentPlanFix.cs:382](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L382) | InitSpreadDateColumn | 382 | SAT 파랑, SUN 빨강 |
| [SCP0025_ShipmentPlanFix.cs:1206](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L1206) | SetSpreadColumn | 1206~1230 | Bucket 별 D_, W_, M_ 표시 |
| [SCP0025_ShipmentPlanFix.cs:205](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L205) | InitControls | 205, 209 | clbElecType.Enabled false/true |
| [SCP0025_ShipmentPlanFix.cs:221](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L221) | InitControls | 221 | btnWLast.Text = "W" + dailyPlanPeriod |
| [SCP0025_ShipmentPlanFix.cs:443](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L443) | CboDivision_SelectedIndexChanged | 443 | btnWLast.Text = "W" + dailyPlanPeriod |
| [SCP0025_ShipmentPlanFix.cs:881](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L881) | SetOperationGroupByDivision | 881, 885 | clbElecType.Enabled false/true |
| [SCP0025_ShipmentPlanFix.cs:1263](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L1263) | BtnItem_Id_Click | 1263 | txtItem_Id.Text = sItemId |

## 5. 데이터 컬럼 읽기

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0025_ShipmentPlanFix.cs:698](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L698) | Set_FixReason | 698 | dr["FIX_REASON"] |
| [SCP0025_ShipmentPlanFix.cs:766](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L766) | BtnUnfix_Click | 766 | dtPlanExecYn.Rows[0]["PLAN_STATUS"] |
| [SCP0025_ShipmentPlanFix.cs:813](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L813) | Set_SumValues | 813, 814 | dsBinding.Tables[0].Columns["measure"] |
| [SCP0025_ShipmentPlanFix.cs:1009](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L1009) | SaveData_FixInfo_U | 1009~1023 | 저장 파라미터 p_* 15개 1차 블록 |
| [SCP0025_ShipmentPlanFix.cs:1046](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L1046) | SaveData_FixInfo_U | 1046~1060 | 저장 파라미터 p_* 15개 2차 블록 |
| [SCP0025_ShipmentPlanFix.cs:1102](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0025_ShipmentPlanFix/SCP0025_ShipmentPlanFix.cs#L1102) | SaveData_FixInfo_U | 1102~1112 | result_code, result_cnt, err_message |

=== FILE: web_components.md ===
# SCP0025 웹 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 컴포넌트 후보 | 비고 |
|---|---|---|---|---|---|
| cboBizType | UsrCombo | "Operation Group*" (lblCombo) | 114x20 | Wijmo ComboBox | 필수 표시(*) |
| cboDivision | UsrCombo | "Division*" (lblCombo1) | 162x20 | Wijmo ComboBox | 필수. 변경 시 SCM0001_GET_SCP_DAILY_PLAN_PERIOD 호출 |
| cboBucketType | UsrCombo | "Bucket" (lblBucket) | 172x20 | Wijmo ComboBox | 목록 DM0003_GET_BUCKET_TYPE_CODE. 값 DAILY, WEEKLY, MONTHLY 코드 비교 |
| txtItem_Id | UsrMultiLineEditor | "Model" (lblItemId) | 109x21 | textarea 입력 | 여러 줄 Model 입력 |
| btnItem_Id | UsrButton | 텍스트 없음 (layoutControlItem4) | 39x25 | 팝업 버튼 | 결과를 txtItem_Id 에 넣음(1263). 팝업 화면 확인 필요 |
| clbElecType | UsrCheckedList | "Electrode" (layoutControlItem3) | 107x21 | Wijmo MultiSelect | Enabled 전환 205, 209, 881, 885 |
| dCalendar | UsrDateRangePicker3 | "Period*" (layoutControlItem8) | 210x22 | Wijmo InputDateRange | 필수 |
| btnW26 | UsrButton | "W26" | 56x25 | Button | Period 설정 |
| btnW52 | UsrButton | "W52" | 56x25 | Button | Period 설정 |
| btnWLast | UsrButton | "W" | 56x25 | Button | 실행 중 "W" + dailyPlanPeriod 로 바뀜 |
| chkSum | UsrCheckBox | "Sum" | 150x20 | CheckBox | W_, M_ 합계 컬럼 표시 전환 |
| btnUnfix | UsrButton | "Unfix" | 98x25 | Button | 저장 액션. LayoutControlItem 텍스트 "layoutControlItem9" 화면 노출 여부 확인 필요 |
| spdMain | FpSpread | - | 1129x574 | Wijmo FlexGrid | 시트 Shipment Plan Fix |
| usrButton1 | UsrButton | 없음 | 75x23 | 매핑 없음 | parent 없음. 배치 여부 확인 필요 |

## 2. 화면 배치

SplitContainer 없음. Dock 배치 2단임.

| 영역 | 컨트롤 | Dock | 크기 | 세로 비율 |
|---|---|---|---|---:|
| 상단 조회조건 | usrConditionPanel1 > usrLayoutControl2 | Top | 1129x75 | 11.6% |
| 하단 Grid | spdMain | Fill | 1129x574 | 88.4% |

비율 계산: 75 / (75 + 574) = 11.6%, 574 / 649 = 88.4%. usrConditionPanel1 UsrPanelType 은 HidePanel 임.

조회조건 LayoutControlItem 폭(px): Operation Group 221, Division 217, Bucket 217, Model 150, 팝업 버튼 43, Sum 154, Electrode 168, Unfix 102, W26 60, W52 60, W 60, Period 260.

## 3. 시트별 Grid 컬럼

### 3-1. Shipment Plan Fix 고정 컬럼

grid_effective 기준. 폭, 정렬은 InitSpread 하드코딩 값(호출 경로 미확인)임.

| 컬럼 | 라벨 | 메타 | 코드 폭 | 정렬 | 비EE (40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82) | EE (EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) |
|---|---|---|---:|---|---|---|
| division_id | Division | 기본 | 40 | Center | 표시 | 표시 |
| biz_type_name | Operation Group | 기본 | 80 | Left | 표시 | 표시 |
| item_id | Model | 기본 | 95 | Left | 표시 | 표시 |
| nick_name | Nick Name | 기본 | 65 | Left | 표시 | 표시 |
| to_site_description | To Site | 기본 | 65 | Left | 표시 | 표시 |
| from_site_description | From Site | 기본 | 70 | Left | 표시 | 표시 |
| incoterms | Incoterms | 기본 | 45 | Left | 표시 | 표시 |
| project_code | Project Code | 기본 | 85 | Left | 표시 | 표시 |
| transport_mode | Trans Mode | 기본 | 40 | Left | 표시 | 표시 |
| lt_total | L/T(Day) | 기본 | 45 | Right | 표시 | 표시 |
| measure | Measure | 기본 | 80 | Left | 표시 | 표시 |
| ELECTRODE_TYPE | Electrode Type | 기본 | - | - | 숨김 | 표시 |
| ORIGIN_TO_DIVISION_ID | Origin To Div | 기본 | - | - | 숨김 | 표시 |
| ORIGIN_FROM_DIVISION_ID | Origin From Div | 기본 | - | - | 숨김 | 표시 |
| division_name | Division | 숨김 | 80 | Left | 숨김(bVisible=false) | 숨김(bVisible=false) |
| biz_type | BIZ_TYPE | 숨김 | 110 | Right | 숨김(bVisible=false) | 숨김(bVisible=false) |
| to_site | To Site | 숨김 | 110 | Left | 숨김(bVisible=false) | 숨김(bVisible=false) |
| from_site | FROM_SITE | 숨김 | 110 | Left | 숨김(bVisible=false) | 숨김(bVisible=false) |
| to_yyyymmdd | to_yyyymmdd | 숨김 | 140 | Center | 숨김(bVisible=false) | 숨김(bVisible=false) |
| BOD_ID | BOD_ID | 숨김 | - | - | 숨김 | 숨김 |

grid_effective 집계는 비EE 16, EE 19 이며 bVisible=false 5개를 포함함. 화면 표시 고정 컬럼은 비EE 11, EE 14 임.

고정 컬럼 헤더는 0행부터 3행 병합(ColumnHeaderSpan 313~331, 높이 20), 병합 방식 FPMerge.Restricted 임.

### 3-2. 날짜 컬럼 (DB 루프)

| 규칙 | 값 |
|---|---|
| 원천 | GetSpdTitle 결과(SCP0009_GET_SHEET_CALENDAR_3SPAN, CommonDataList SpreadTitle) |
| 헤더 | 0행 LARGE_CLASS_LABEL_NAME 병합, 1행 SMALL_CLASS_LABEL_NAME 병합, 2행 COLUMN_LABEL_NAME. 대분류, 소분류마다 "SUM" 헤더 병합 |
| "B_" 포함 컬럼 | 문자 컬럼, 폭 0, 숨김 |
| 그 외 | 숫자 컬럼, 폭 70, 표시, FPMerge.None |
| 주말 색 | DAY_CODE SAT 파랑, SUN 빨강 |
| 표시 전환 | Bucket, chkSum 기준(analysis.md 5-1) |
| 시작 위치 | InitSpread_2 에서 spdInfo.nIdxData, InitSpread 에서 to_yyyymmdd 다음 열 |

### 3-3. Grid 공통 속성

Designer 739~742: 헤더 HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced".

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 생성 위치 |
|---|---|---|
| Shipment Plan Fix | META+코드연결 | CreateSpread:234 AddSheet(SpdSheet.shtMain), 235 GetSheetInfo, 236 ChangeSheet |

시트 1개, 메타 시트명과 코드 시트명 일치함.

=== FILE: oracle_migration.md ===
# SCP0025 Oracle 전환 분석

## 1. 호출 SP 인벤토리

| SP | 엔드포인트 | 호출 지점 | EXEC 체인 | 참조 객체 |
|---|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | DM.DM0003_GET_BUCKET_TYPE_CODE | GetBucketType:227 | 없음 | SELECT SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCP0025_GET_SHIPMENT_PLAN_FIX | SCP.SCP0025_GET_SHIPMENT_PLAN_FIX | FindData_Main:541 | 없음 | SELECT SCP_ANL_SHIPMENT_PLAN_FIX, SCP_MST_BOD_N_V, SCM_SYS_CALENDAR_M, SCM_MST_DIVISION. CREATE, INSERT #TBLDYNAMICPIVOT_SCP0025. REF FN_GET_DIVISION_DIV, STRING_SPLIT. 동적 SQL |
| SCM0001_GET_SCP_DAILY_PLAN_PERIOD | SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GetLastRange:729 | 없음 | SELECT SCM_MST_DIVISION |
| SCM0001_GET_SCP_DAY_PERIOD | SCP.SCM0001_GET_SCP_DAY_PERIOD | GetDayRange:743 | 없음 | SELECT SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL, CTE_DATE. REF FN_MULTY_TIME, FN_WEEKOFDAY_DATE |
| SCP0025_SAVE_SHIPMENT_PLAN_FIX_DATASET | SCP\Analysis\SCP0025_ShipmentPlanFix#SaveShipmentPlanFix | SaveData_FixInfo_U:1097 | EXEC PR_SCM_SYS_LOG_BATCH | 아래 1-1 |
| PR_SCM_SYS_LOG_BATCH | SCP.PR_SCM_SYS_LOG_BATCH | SCM_SYS_LOG_BATCH:1156 | 없음 | INSERT SCM_SYS_LOG_BATCH |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | GetSpdTitle:1182 | 없음 | SELECT SCM_SYS_CALENDAR_M |

### 1-1. SCP0025_SAVE_SHIPMENT_PLAN_FIX_DATASET 참조 객체 (23건)

| 구분 | 객체 |
|---|---|
| 쓰기 | INSERT SCP_ANL_SHIPMENT_PLAN_FIX_H, INSERT SCM_SYS_LOG_BATCH, DELETE A (별칭 A 실제 테이블 확인 필요) |
| 읽기 | SCP_ANL_SHIPMENT_PLAN_FIX, SCP_PLAN_INFO, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_DIVISION, SCP_MST_BOD, SCP_MST_BOD_ITEM, SCM_MST_BUCKET, SCM_MST_PLANT_SN, SCM_MST_SITE, BOD_ITEM |
| 임시 테이블 | #JV_ESS_SCM_SITE_MAP, #DIVISION_LAST_PLAN_INFO, #BOD_ITEM (각각 INSERT 후 SELECT) |
| 함수 | FN_GET_JV_REAL_ESS_VIRTUAL_SITE_MAP |
| 하위 SP | EXEC PR_SCM_SYS_LOG_BATCH |

화면 입력 파라미터(SaveData_FixInfo_U): p_active_flag, p_division_id, p_operation_group, p_item_id, p_to_site, p_from_site, p_bod_id, p_yyyymmdd, p_project_code, p_incoterms, p_qty, p_origin_from_division_id, p_origin_to_division_id, p_electrode_type, p_created_by (15개). 반환: result_code, result_cnt, err_message.

## 2. 공통코드 분기

| 호출 | code | 처리 SP | 테이블 | 호출 지점 |
|---|---|---|---|---|
| biz:CommonData.CommonDataList | LookupCommon | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | InitControls:192, 195 |
| biz:CommonData.CommonDataList | SpreadTitle | UP_FX_GetCommonDataList | SCM_MST_SHEET_COLUMNS | GetSpdTitle:280 |

LookupCommon 2회 호출의 LOOKUP 코드값 미확인.

## 3. FoxQuery 미등록, 직접호출 SP

| 구분 | 건수 | 내용 |
|---|---:|---|
| FoxQuery 미등록 | 0 | fox 호출 7건 MATCH |
| 프로시저명 직접 실행 | 1 | GeneralRunProcedureCustomTable [procedure=SaveShipmentPlanFix] → SCP0025_SAVE_SHIPMENT_PLAN_FIX_DATASET |
| 주석 처리됨 | 2 | SCP.GET_DATE_RANGE_1MONTH(709), SCP.SCM0001_GET_SCP_PERIOD(710). 전환 대상 아님 |
| 도메인 외 호출 | 1 | DM.DM0003_GET_BUCKET_TYPE_CODE (DM 도메인 SP) |

## 4. 전환 확인 포인트

| SP | 확인 포인트 | 난이도 | 근거 |
|---|---|---|---|
| SCP0025_GET_SHIPMENT_PLAN_FIX | STRING_SPLIT 은 MSSQL 키워드(절대 금지 ⑩). Oracle 분할 방식으로 바꿈. #TBLDYNAMICPIVOT_SCP0025 임시 테이블 대체 필요. 동적 피벗 SQL 은 Oracle 칸 수 1000 한도(ORA-01792) 점검 대상. FN_GET_DIVISION_DIV Oracle 존재 여부 확인 필요 | 상 | 참조 10건, 임시 테이블 1, 동적 SQL 1 |
| SCP0025_SAVE_SHIPMENT_PLAN_FIX_DATASET | 임시 테이블 3개 대체 필요. DELETE A 별칭 대상 확인 필요. FN_GET_JV_REAL_ESS_VIRTUAL_SITE_MAP 존재 여부 확인 필요. BOD_ITEM 이 CTE 인지 테이블인지 확인 필요. 하위 EXEC PR_SCM_SYS_LOG_BATCH 와 화면 1156 호출이 겹침 | 상 | 참조 23건, 쓰기 3건, 임시 테이블 3 |
| SCM0001_GET_SCP_DAY_PERIOD | CTE_DATE 재귀 여부 확인 필요. FN_MULTY_TIME, FN_WEEKOFDAY_DATE 존재 여부 확인 필요 | 중 | 함수 2, CTE 1 |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | 결과 컬럼(COLUMN_NAME, COLUMN_LABEL_NAME, DAY_CODE, LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME)을 날짜 컬럼 생성에 씀. 컬럼명, 순서 유지 필요 | 하 | 참조 1건 |
| SCM0001_GET_SCP_DAILY_PLAN_PERIOD | 결과값으로 btnWLast 텍스트를 만듦 | 하 | 참조 1건 |
| DM0003_GET_BUCKET_TYPE_CODE | Bucket 코드값 DAILY, WEEKLY, MONTHLY 를 화면 코드가 문자열 비교함. 코드값 유지 필요 | 하 | 참조 1건 |
| PR_SCM_SYS_LOG_BATCH | INSERT 1건. 공용 로그 SP | 하 | 참조 1건 |

=== FILE: tobe_design.md ===
# SCP0025 TO-BE 설계 기초

## 1. 조회조건

| 순서 | 라벨 원문 | AS-IS 컨트롤 | 필수 | 데이터 원천 | 연동 |
|---:|---|---|---|---|---|
| 1 | Operation Group* | cboBizType | Y | 미확인(LookupCommon 192, 195 후보) | - |
| 2 | Division* | cboDivision | Y | 미확인(LookupCommon 192, 195 후보) | 변경 시 SCM0001_GET_SCP_DAILY_PLAN_PERIOD, W 버튼 텍스트 갱신 |
| 3 | Bucket | cboBucketType | N | DM0003_GET_BUCKET_TYPE_CODE | 변경 시 날짜 컬럼 표시 전환(조회 없음) |
| 4 | Model | txtItem_Id + btnItem_Id | N | 팝업 확인 필요 | 여러 줄 입력 |
| 5 | Electrode | clbElecType | N | 미확인 | Enabled 전환 조건 확인 필요 |
| 6 | Period* | dCalendar | Y | SCM0001_GET_SCP_DAY_PERIOD (Form Load, W 버튼) | - |
| 7 | Sum | chkSum | N | - | 합계 컬럼 표시 전환(조회 없음) |

## 2. 액션별 호출 API 후보

API 경로는 미확정. SP 대응만 확정함.

| 액션 | AS-IS 핸들러 | 호출 SP | 비고 |
|---|---|---|---|
| 화면 진입 | Form_Load | UP_FX_GetCommonDataList(LookupCommon 2회), DM0003_GET_BUCKET_TYPE_CODE, SCM0001_GET_SCP_DAILY_PLAN_PERIOD, SCM0001_GET_SCP_DAY_PERIOD, UP_FX_GetCommonDataList(SpreadTitle), SCP0009_GET_SHEET_CALENDAR_3SPAN | 그리드 헤더 생성 포함 |
| 조회 | FindButton > FindData_Main | SCP0025_GET_SHIPMENT_PLAN_FIX, UP_FX_GetCommonDataList(SpreadTitle), SCP0009_GET_SHEET_CALENDAR_3SPAN | 조회마다 날짜 헤더 재생성 |
| Division 변경 | CboDivision_SelectedIndexChanged | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | btnWLast 텍스트 "W" + dailyPlanPeriod |
| W26, W52, W 클릭 | BtnW26_Click, BtnW52_Click, BtnWLast_Click | SCM0001_GET_SCP_DAY_PERIOD | Period 설정 |
| Unfix | BtnUnfix_Click > SaveData_FixInfo_U | SCP0025_SAVE_SHIPMENT_PLAN_FIX_DATASET, PR_SCM_SYS_LOG_BATCH, 이후 조회 SP 재호출 | PLAN_STATUS 사전 확인(766). 출처 미확인 |
| Bucket 변경 | cboBucketType_SelectedIndexChanged | 없음 | 클라이언트 컬럼 표시 전환 |
| Sum 체크 | chkSum_CheckedChanged | 없음 | 클라이언트 컬럼 표시 전환 |
| Model 팝업 | BtnItem_Id_Click | 미확인 | txtItem_Id 값 설정 |
| Grid 더블클릭 | SpdMain_CellDoubleClick | 미확인 | 동작 확인 필요 |
| Grid 스크롤 | SpdMain_TopChange | 미확인 | 동작 확인 필요 |

## 3. division별 Grid 변형

| division 그룹 | 대상 | ELECTRODE_TYPE, ORIGIN_TO_DIVISION_ID, ORIGIN_FROM_DIVISION_ID | 표시 고정 컬럼 |
|---|---|---|---:|
| 비EE | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | 숨김 | 11 |
| EE | EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 표시 | 14 |

판정은 division 앞 2자리 "EE" 비교임(InitSpread_2:264~272). 메타(SCM_MST_SHEET_COLUMNS) 는 division 구분 없이 14/0 이며 차이는 코드 분기에서 생김.

## 4. 권한 (C/R/U/D) 관련 사실

| 메타 테이블 | 행 수 | 내용 |
|---|---:|---|
| TB_FX_GroupMenuAuth | 13 | 그룹별 메뉴 권한. C/R/U/D 값 미확인 |
| TB_FX_MenuItemInfo | 1 | 메뉴 등록 1건 |
| TB_FX_ProgramInfo | 1 | 프로그램 등록 1건 |
| TB_FX_Favorite | 9 | 즐겨찾기 9건 |
| TB_FX_SearchCondition | 58 | 저장 조회조건 58건 |

저장 액션은 Unfix 1개임. Unfix 버튼 권한 제어 코드는 Fact Pack 에 없음. 확인 필요.

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | InitSpread 하드코딩 16컬럼 실제 사용 여부(호출자 미확인) |
| 2 | Unfix 전 PLAN_STATUS 조회 SP 와 차단 조건 |
| 3 | SaveData_FixInfo_U 파라미터 블록 2개(1009, 1046) 분기 조건 |
| 4 | 저장 SP 안 로그 기록과 화면 1156 로그 기록 중복 여부 |
| 5 | Operation Group, Division, Electrode 콤보 원천 SP 와 LOOKUP 코드값 |
| 6 | Model 팝업 화면ID |
| 7 | SpdMain_CellDoubleClick, SpdMain_TopChange 동작 |
| 8 | MONTHLY 선택 시 SetSpreadColumn else 분기가 숨김 컬럼(biz_type 등)을 표시로 바꾸는지 여부. 루프 시작 인덱스 미확인 |
| 9 | 여러 Division 선택 시 EE 판정 기준 |
| 10 | Set_FixReason(FIX_REASON), Set_SumValues(measure) 호출 시점 |
| 11 | 메뉴 권한 C/R/U/D 값 |

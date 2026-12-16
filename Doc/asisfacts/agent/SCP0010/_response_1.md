=== FILE: analysis.md ===
# SCP0010 Shipment Plan SEMI AS-IS 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0010 |
| 클래스 | SCP0010_Shipment_Plan_SEMI |
| 도메인 | SCP (Analysis) |
| 시트 | Shipment Plan SEMI 1개 (FpSpread `spdMain`, 시트 `spdMain_Sheet1`) |
| 컨트롤 수 | 53개 |
| 이벤트 배선 | 28건 (`+=` 25건, `-=` 3건) |
| 활성 엔드포인트 | 20건 (고유 키 14건) |
| 주석 처리됨 호출 | 9건 (활성 집계 제외) |
| Grid 구성 방식 | `HYBRID: META(프레임워크) + DB루프(코드) + HARDCODED (+코드 표시/라벨 변경)` |

### 1-1. 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0010_Shipment_Plan_SEMI\SCP0010_Shipment_Plan_SEMI.cs | 5258 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0010_Shipment_Plan_SEMI\SCP0010_Shipment_Plan_SEMI.Designer.cs | 1462 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0010_Shipment_Plan_SEMI\Properties\AssemblyInfo.cs | 34 |
| shared | Fact Pack 에 없음 | 확인 필요 |
| legacy | Fact Pack 본문에 없음 (CSV 에 함께 있다고 기재됨) | 확인 필요 |

프로젝트: 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0010_Shipment_Plan_SEMI\SCP0010_Shipment_Plan_SEMI.csproj

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)

### 2-1. 화면 열기 (`Form_Load`)

| 경로 | 줄 | 엔드포인트 | SP |
|---|---:|---|---|
| Form_Load > InitControls | 337 | `biz:CommonData.CommonDataList` [code=LookupCommon] | UP_FX_GetCommonDataList |
| Form_Load > InitControls > SetChangedControl > RefreshOperationGroup | 700 | `biz:CommonData.CommonDataList` [code=LookupCommon] | UP_FX_GetCommonDataList |
| Form_Load > InitControls > SetChangedControl > RefreshOperationGroup | 704 | `biz:CommonData.CommonDataList` [code=LookupCommon] | UP_FX_GetCommonDataList |
| Form_Load > InitControls > GetBucketType | 1706 | `DM.DM0003_GET_BUCKET_TYPE_CODE` | DM0003_GET_BUCKET_TYPE_CODE |
| Form_Load > InitControls > GetLastRange | 4655 | `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | SCM0001_GET_SCP_DAILY_PLAN_PERIOD |
| Form_Load > InitControls > GetDayRange | 4669 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | SCM0001_GET_SCP_DAY_PERIOD |
| Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | 4619 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | SCP0009_GET_SHEET_CALENDAR_3SPAN |

### 2-2. 조회 (FindButton)

| 경로 | 줄 | 엔드포인트 | SP |
|---|---:|---|---|
| FindButton > FindData_Main | 1026 | `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI` | SCP0010_GET_SHIPMENT_PLAN_SEMI |
| FindButton > FindData_Main > InitSpread_2 > GetSpdTitle | 4619 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | SCP0009_GET_SHEET_CALENDAR_3SPAN |

### 2-3. 저장 (SaveButton)

| 경로 | 줄 | 엔드포인트 | SP |
|---|---:|---|---|
| SaveButton > SaveData_Main > Get_IsSaveYn | 1504 | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` | SCP0013_GET_PLAN_TYPE_SAVE_YN |
| SaveButton > SaveData_Main | 2911 | `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanSemiWeekly] | 아래 행과 같은 호출 |
| SaveButton > SaveData_Main | 2911 | `SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiWeekly` | SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_WEEKLY |
| SaveButton > SaveData_Main | 2915 | `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanSemiDataset] | 아래 행과 같은 호출 |
| SaveButton > SaveData_Main | 2915 | `SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiDataset` | SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_DATASET |
| SaveButton > SaveData_Main > SCM_SYS_LOG_BATCH | 5002 | `SCP.PR_SCM_SYS_LOG_BATCH` | PR_SCM_SYS_LOG_BATCH |
| SaveButton > SaveData_Main > FindData_Main | 1026 | `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI` | SCP0010_GET_SHIPMENT_PLAN_SEMI |
| SaveButton > SaveData_Main > FindData_Main > InitSpread_2 > GetSpdTitle | 4619 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | SCP0009_GET_SHEET_CALENDAR_3SPAN |

- 2911 줄(Weekly)과 2915 줄(Dataset) 중 하나를 고르는 분기 조건은 Fact Pack 에 없음. 확인 필요
- Weekly 쪽 행(`dRow`)만 p_bucket_type, p_trans_mode, p_biz_type 를 넣음. `dr` 행은 p_bucket_type, p_trans_mode 없음 (meta_reads 2338~2361 줄, 2303~2331 줄)

### 2-4. Fix, Unfix (`BtnFix_Click`, `BtnUnfix_Click`)

두 핸들러의 호출 경로 동일함.

| 경로 | 줄 | 엔드포인트 | SP |
|---|---:|---|---|
| BtnFix_Click / BtnUnfix_Click > Get_IsSaveYn | 1504 | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` | SCP0013_GET_PLAN_TYPE_SAVE_YN |
| … > SaveData_FixInfo | 4254 | `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanSemiFix] | 아래 행과 같은 호출 |
| … > SaveData_FixInfo | 4254 | `SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiFix` | SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_FIX_DATASET |
| … > SaveData_FixInfo > SCM_SYS_LOG_BATCH | 5002 | `SCP.PR_SCM_SYS_LOG_BATCH` | PR_SCM_SYS_LOG_BATCH |
| … > SaveData_FixInfo > FindData_Main | 1026 | `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI` | SCP0010_GET_SHIPMENT_PLAN_SEMI |
| … > FindData_Main > InitSpread_2 > GetSpdTitle | 4619 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | SCP0009_GET_SHEET_CALENDAR_3SPAN |

- Fix, Unfix 구분값은 SaveData_FixInfo 의 p_active_flag 로 넘기는지 확인 필요 (전달 컬럼 목록에 p_active_flag, p_fix_reason 있음)

### 2-5. New (`BtnNew_Click`)

| 경로 | 줄 | 엔드포인트 |
|---|---:|---|
| BtnNew_Click > Get_IsSaveYn | 1504 | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` |
| BtnNew_Click > FindData_Main | 1026 | `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI` |
| BtnNew_Click > FindData_Main > InitSpread_2 > GetSpdTitle | 4619 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |

- 메서드 안에서 행 추가 여부는 Fact Pack 에 없음. InsertRow(dtCaller 의 ELECTRODE_TYPE, ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID 읽음)와의 연결 확인 필요

### 2-6. 조회 조건 변경, 기간 버튼

| 진입점 | 경로 | 줄 | 엔드포인트 |
|---|---|---:|---|
| `CboDivision_SelectedIndexChanged` | > SetChangedControl > RefreshOperationGroup | 700, 704 | `biz:CommonData.CommonDataList` [code=LookupCommon] |
| `CboDivision_SelectedIndexChanged` | > GetLastRange | 4655 | `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` |
| `CboPlanDate_SelectedIndexChanged` | > GetDayRange | 4669 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| `BtnW26_Click` | > GetDayRange | 4669 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| `BtnW52_Click` | > GetDayRange | 4669 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| `BtnWLast_Click` | > GetDayRange | 4669 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| `CboBucketType_SelectedIndexChanged` | > InitSpread_2 > GetSpdTitle | 4619 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| `btnMeasure_Click` | > InitSpread_2 > GetSpdTitle | 4619 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |

### 2-7. 진입점 미연결 (정적 추적 기준)

| 메서드 | 줄 | 엔드포인트 | 비고 |
|---|---:|---|---|
| GetLastPlanVersion | 836 | `SCP.SCP0011_GET_LAST_PLAN_VERSION` | 825~827 줄에서 cboPlanDate, cboPlanType, cboPlanSeq 이벤트 해제, 864~866 줄에서 다시 연결함. 호출하는 곳 확인 필요 |
| GetDivision | 4583 | `SCM.SCM0001_GET_DIVISION` | 호출하는 곳 확인 필요 |
| SetChangedPeriod | 4596 | `biz:CommonData.CommonDataList` [code=PERIOD_{p:value}] | 호출하는 곳 확인 필요 |
| SetChangedPeriod | 4600 | `biz:CommonData.CommonDataList` [code=PERIOD2_{p:value}] | 호출하는 곳 확인 필요 |

## 3. 엔드포인트 전체 표

| # | 엔드포인트 | 상태 | 호출 수 | 호출 줄 | SP | 참조 테이블 (SELECT/INSERT/UPDATE/DELETE, 임시 테이블 제외) |
|---:|---|---|---:|---|---|---|
| 1 | `biz:CommonData.CommonDataList` | BIZ_MATCH | 5 | 337, 700, 704, 4596, 4600 | UP_FX_GetCommonDataList (code=LookupCommon) | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| 2 | `SCP.SCP0011_GET_LAST_PLAN_VERSION` | MATCH | 1 | 836 | SCP0011_GET_LAST_PLAN_VERSION | SCP_PLAN_VERSION_V, FN_GET_SCP_LAST_PLAN_VERSION_ID, FN_SCM_SPLIT |
| 3 | `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI` | MATCH | 1 | 1026 | SCP0010_GET_SHIPMENT_PLAN_SEMI | SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCM_MST_SHEET_MEASURE, SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_ANL_BOD_N_V_PLAN_H, SCM_DNM_EXFACTORY_RESULT, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_PLN_PLANT_ONHAND, SCM_MST_SITE, SCM_MST_PLAN_DETAIL, SCM_MST_MODELING, SCM_MST_PLAN, SCP_PLAN_VERSION_V, SCP_MST_FINAL_ITEM, SCM_MST_DIVISION |
| 4 | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` | MATCH | 1 | 1504 | SCP0013_GET_PLAN_TYPE_SAVE_YN | SCM_MST_MODELING, SCM_MST_PLAN_DETAIL, SCM_MST_PLAN, SCM_ADM_LOOKUP_MASTER_DETAIL |
| 5 | `DM.DM0003_GET_BUCKET_TYPE_CODE` | MATCH | 1 | 1706 | DM0003_GET_BUCKET_TYPE_CODE | SCM_ADM_LOOKUP_MASTER_DETAIL |
| 6 | `biz:AppService.GeneralRunProcedureCustomTable` | BIZ_MATCH | 3 | 2911, 2915, 4254 | procedure 키 3종 (7~9행) | 7~9행 참조 |
| 7 | `SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiWeekly` | MATCH | 1 | 2911 | SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_WEEKLY | SCP_PLAN_INFO, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_DIVISION, SCP_MST_BOD, SCP_MST_BOD_ITEM, SCP_ANL_SHIPMENT_PLAN_SEMI(INSERT), SCP_ANL_SHIPMENT_PLAN_FIX, SCP_MST_BOD_N_V, SCM_SYS_CALENDAR_M, SCP_MST_SHIPMENT_LOT_SIZE, SCM_SYS_LOG_BATCH(INSERT), SCM_MST_PLANT_SN, SCM_MST_SITE, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_ANL_SHIPMENT_PLAN_FIX_H(INSERT), SCP_ANL_SHIPMENT_PLAN_SEMI_H(INSERT) |
| 8 | `SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiDataset` | MATCH | 1 | 2915 | SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_DATASET | SCP_PLAN_INFO, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_DIVISION, SCP_MST_BOD, SCP_MST_BOD_ITEM, SCP_ANL_SHIPMENT_PLAN_SEMI(INSERT), SCP_ANL_SHIPMENT_PLAN_FIX, SCM_SYS_LOG_BATCH(INSERT), SCM_MST_PLANT_SN, SCM_MST_SITE, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_ANL_SHIPMENT_PLAN_FIX_H(INSERT), SCP_ANL_SHIPMENT_PLAN_SEMI_H(INSERT) |
| 9 | `SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiFix` | MATCH | 1 | 4254 | SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_FIX_DATASET | SCP_PLAN_INFO, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_DIVISION, SCP_MST_BOD, SCP_MST_BOD_ITEM, SCM_MST_BUCKET, SCP_ANL_SHIPMENT_PLAN_FIX(INSERT), SCM_SYS_LOG_BATCH(INSERT), SCM_MST_PLANT_SN, SCM_MST_SITE, SCP_ANL_SHIPMENT_PLAN_FIX_H(INSERT) |
| 10 | `SCM.SCM0001_GET_DIVISION` | MATCH | 1 | 4583 | SCM0001_GET_DIVISION | SCM_MST_DIVISION |
| 11 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | MATCH | 1 | 4619 | SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M |
| 12 | `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | MATCH | 1 | 4655 | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | SCM_MST_DIVISION |
| 13 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | MATCH | 1 | 4669 | SCM0001_GET_SCP_DAY_PERIOD | SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL, FN_MULTY_TIME, FN_WEEKOFDAY_DATE |
| 14 | `SCP.PR_SCM_SYS_LOG_BATCH` | MATCH | 1 | 5002 | PR_SCM_SYS_LOG_BATCH | SCM_SYS_LOG_BATCH(INSERT) |

- 6행의 biz 호출 경로: DataNoSql.ExcuteProcedure > DataService.CommonRunProcedure > DataService.CommonRunProcedure2 > DataService._innerRunProcedureCustomTable
- 1행 code=PERIOD_{p:value}, PERIOD2_{p:value} 는 DB 보강 결과 없음. 확인 필요

### 3-1. 주석 처리됨 호출 (9건, 현행 기능 아님)

| 줄 | 값 |
|---:|---|
| 2959 | (빈 값) 주석 처리됨 |
| 2969, 2970, 2971 | SCP.SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI 주석 처리됨 |
| 3015 | SCP.SCM0001_GET_SCP_DAY_PERIOD 주석 처리됨 |
| 4304 | SCP.SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_FIX 주석 처리됨 |
| 4629, 4639 | SCP.GET_DATE_RANGE_1MONTH 주석 처리됨 |
| 4640 | SCP.SCM0001_GET_SCP_PERIOD 주석 처리됨 |

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 위치 | 엔드포인트 호출 |
|---|---|---|---|---|
| this.btnMeasure | Click | `btnMeasure_Click` | Designer InitializeComponent:577 | SCP0009_GET_SHEET_CALENDAR_3SPAN |
| this | Load | `Form_Load` | .ctor:229 | 2-1 표 7건 |
| dsdm | Changed | `spdMain_Changed` | InitEvent:555 | 없음 |
| this.btnItem_Id | Click | `BtnItem_Id_Click` | InitEvent:557 | 없음 |
| this.spdMain | CellDoubleClick | `SpdMain_CellDoubleClick` | InitEvent:558 | 없음 |
| this.chkSum | CheckedChanged | `ChkSum_CheckedChanged` | InitEvent:559 | 없음 (SetSpreadColumn 4777 줄) |
| this.cboBucketType | SelectedIndexChanged | `CboBucketType_SelectedIndexChanged` | InitEvent:560 | SCP0009_GET_SHEET_CALENDAR_3SPAN |
| this.cboOperGroup | SelectedIndexChanged | `cboOperGrp_SelectedIndexChanged` | InitEvent:561 | 없음 |
| this.spdMain | TopChange | `SpdMain_TopChange` | InitEvent:563 | 없음 |
| this.spdMain | CellClick | `spdMain_CellClick` | InitEvent:564 | 없음 |
| this.spdMain | KeyUp | `SpdMain_KeyUp` | InitEvent:565 | 없음 |
| this.btnFix | Click | `BtnFix_Click` | InitEvent:568 | 2-4 표 |
| this.btnUnfix | Click | `BtnUnfix_Click` | InitEvent:569 | 2-4 표 |
| cboDivision | SelectedIndexChanged | `CboDivision_SelectedIndexChanged` | InitEvent:571 | CommonDataList, SCM0001_GET_SCP_DAILY_PLAN_PERIOD |
| cboOperGroup | SelectedIndexChanged | `CboOperGroup_SelectedIndexChanged` | InitEvent:572 | 없음 |
| cboPlanDate | SelectedIndexChanged | `CboPlanDate_SelectedIndexChanged` | InitEvent:573 | SCM0001_GET_SCP_DAY_PERIOD |
| cboPlanType | SelectedIndexChanged | `CboPlanType_SelectedIndexChanged` | InitEvent:574 | 없음 |
| cboPlanSeq | SelectedIndexChanged | `CboPlanSeq_SelectedIndexChanged` | InitEvent:575 | 없음 |
| this.btnNew | Click | `BtnNew_Click` | InitEvent:578 | 2-5 표 |
| this.btnW26 | Click | `BtnW26_Click` | InitEvent:580 | SCM0001_GET_SCP_DAY_PERIOD |
| this.btnW52 | Click | `BtnW52_Click` | InitEvent:581 | SCM0001_GET_SCP_DAY_PERIOD |
| this.btnWLast | Click | `BtnWLast_Click` | InitEvent:582 | SCM0001_GET_SCP_DAY_PERIOD |
| cboPlanDate, cboPlanType, cboPlanSeq | SelectedIndexChanged | 해제(`-=`) | GetLastPlanVersion:825~827 | 해당 없음 |
| cboPlanDate, cboPlanType, cboPlanSeq | SelectedIndexChanged | 재연결(`+=`) | GetLastPlanVersion:864~866 | 해당 없음 |

- cboOperGroup 에 핸들러 2개 연결됨(`cboOperGrp_SelectedIndexChanged` 561 줄, `CboOperGroup_SelectedIndexChanged` 572 줄). 실행 순서와 역할 차이 확인 필요
- 4712 줄 `chkSum_CheckedChanged`(소문자 시작) 메서드는 배선 없음. 4777 줄 `ChkSum_CheckedChanged` 만 연결됨
- 4764 줄 CboBucketType_SelectedIndexChanged 의 SetSpreadColumn 호출은 `if(chkAll.Checked)` 안에 있음. chkAll 은 Designer 1209 줄에서 Visible=false 임

## 5. Grid 구성 방식

구성: `HYBRID: META(프레임워크) + DB루프(코드) + HARDCODED (+코드 표시/라벨 변경)`

| 층 | 메서드:줄 | 내용 |
|---|---|---|
| 시트 생성 | CreateSpread:366 | AddSheet("Shipment Plan SEMI", 헤더 3행, 높이 20) |
| META | InitSpread_2:381 | SetSheetHeaderColumn(spdInfo, 3). SCM_MST_SHEET_COLUMNS 13행 사용 |
| DB루프 | InitSpread_2:383, InitSpread:462 > InitSpreadDateColumn:502/507 | SCP0009_GET_SHEET_CALENDAR_3SPAN 결과 행마다 날짜 컬럼 추가. 컬럼명에 `B_` 포함이면 Text(폭 0, 숨김), 그 외 Num(폭 70, 표시) |
| HARDCODED | InitSpread:410~434 | AddTextColumn 18건, AddNumColumn 1건(boh), AddDateColumn 1건(SHIP_FROZEN) |
| 표시 변경 | InitSpread_2:385~401, InitSpreadDateColumn:512, SetSpreadColumn:658~690 | 굵은 글꼴 2건, division 분기 숨김/표시 6건, 토요일·일요일 글자색, Bucket 별 D_/W_/M_ 컬럼 표시 |

- InitSpread(410~464 줄)와 InitSpread_2(376~401 줄) 두 초기화 경로가 있음. Form_Load 는 CreateSpread > InitSpread_2 로 감. InitSpread 호출 지점은 Fact Pack 에 없음. 확인 필요

### 5-1. Division 별 차이

| Division | 메타 컬럼(필수/선택) | 메타 Measure CELL | 메타 Measure ELECTRODE | 최종 컬럼 수(grid_effective) | ELECTRODE_TYPE, ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID |
|---|---|---|---|---:|---|
| 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | 13/0 | 3/2 | 6/2 | 21 | 숨김 (InitSpread_2:393~395) |
| EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 13/0 | 3/2 | 6/2 | 24 | 표시 (InitSpread_2:399~401) |

- 분기 조건 원문: `if(!division.Substring(0, 2).Equals("EE"))`
- 최종 컬럼 수 21/24 에는 코드에서 bVisible=false 로 넣은 11건(key_idx, division_name, operation_group, from_site, to_site, bod_id, measure_order_no, SHIP_FROZEN, from_yyyymmdd, to_yyyymmdd, measure)이 들어 있음. 화면에 보이는 고정 컬럼은 비EE 10건, EE 13건임
- 날짜 컬럼 수는 SCP0009_GET_SHEET_CALENDAR_3SPAN 결과에 따라 바뀜. 고정 컬럼 수에 포함 안 됨

### 5-2. Bucket 별 날짜 컬럼 표시 (SetSpreadColumn)

| cboBucketType | D_ 컬럼 | W_ 컬럼 | M_ 컬럼 | 줄 |
|---|---|---|---|---|
| DAILY | 표시 | 표시 후 chkSum.Checked 값으로 다시 지정 | chkSum.Checked | 658, 663 |
| WEEKLY | 숨김 | 표시 | chkSum.Checked | 670, 674, 679 |
| MONTHLY | 숨김 | 숨김 | 표시 | 686, 690 |

- DAILY 에서 W_ 는 658 줄, 663 줄 조건에 함께 걸림. 두 if 가 else-if 인지 확인 필요

## 6. 확인 필요 항목

| # | 항목 | 근거 |
|---:|---|---|
| 1 | SaveData_Main 에서 Weekly(2911)와 Dataset(2915) SP 를 고르는 조건 | 분기 조건 Fact Pack 에 없음 |
| 2 | GetLastPlanVersion, GetDivision, SetChangedPeriod 호출 지점 | 정적 추적 진입점 미연결 4건 |
| 3 | code=PERIOD_{p:value}, PERIOD2_{p:value} 공통코드 대상 테이블 | DB 보강 결과 없음 |
| 4 | InitSpread(410~464 줄) 호출 지점 | 흐름 표에 없음 |
| 5 | cboOperGroup 핸들러 2개의 순서와 역할 | InitEvent:561, 572 |
| 6 | Grid 셀 이벤트 4종(`SpdMain_CellDoubleClick`, `spdMain_CellClick`, `SpdMain_KeyUp`, `SpdMain_TopChange`)과 `spdMain_Changed`, `BtnItem_Id_Click` 동작 | 엔드포인트 호출 없음, 본문 미추출 |
| 7 | 필드명 `T0_SITE_DESCRIPTION`(숫자 0) | grid_code 418 줄 DefMain.TO_SITE_DESCRIPTION 값이 T0_SITE_DESCRIPTION 임. SP 결과 컬럼명 대조 필요 |
| 8 | GetIsEditable 편집 가능 판정(is_editable, PLAN_STATUS, confirm_yn) 규칙 | 메서드 본문 미추출 |
| 9 | Set_FixButtonEnabled 의 CODE 값 출처 | 메서드 본문 미추출 |
| 10 | SP 결과와 매칭되는 시트 없음 | Fact Pack 10장: grid 단계 미실행 또는 시트명 불일치 |

=== FILE: source_links.md ===
# SCP0010 소스 링크

기준 폴더: `06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0010_Shipment_Plan_SEMI.cs:337](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L337) | InitControls | 337 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0010_Shipment_Plan_SEMI.cs:700](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L700) | RefreshOperationGroup | 700 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0010_Shipment_Plan_SEMI.cs:704](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L704) | RefreshOperationGroup | 704 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0010_Shipment_Plan_SEMI.cs:836](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L836) | GetLastPlanVersion | 836 | SCP.SCP0011_GET_LAST_PLAN_VERSION (진입점 미연결) |
| [SCP0010_Shipment_Plan_SEMI.cs:1026](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L1026) | FindData_Main | 1026 | SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI |
| [SCP0010_Shipment_Plan_SEMI.cs:1504](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L1504) | Get_IsSaveYn | 1504 | SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN |
| [SCP0010_Shipment_Plan_SEMI.cs:1706](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L1706) | GetBucketType | 1706 | DM.DM0003_GET_BUCKET_TYPE_CODE |
| [SCP0010_Shipment_Plan_SEMI.cs:2911](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L2911) | SaveData_Main | 2911 | biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveShipmentPlanSemiWeekly], SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiWeekly |
| [SCP0010_Shipment_Plan_SEMI.cs:2915](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L2915) | SaveData_Main | 2915 | biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveShipmentPlanSemiDataset], SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiDataset |
| [SCP0010_Shipment_Plan_SEMI.cs:4254](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L4254) | SaveData_FixInfo | 4254 | biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveShipmentPlanSemiFix], SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiFix |
| [SCP0010_Shipment_Plan_SEMI.cs:4583](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L4583) | GetDivision | 4583 | SCM.SCM0001_GET_DIVISION (진입점 미연결) |
| [SCP0010_Shipment_Plan_SEMI.cs:4596](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L4596) | SetChangedPeriod | 4596 | biz:CommonData.CommonDataList [code=PERIOD_{p:value}] (진입점 미연결) |
| [SCP0010_Shipment_Plan_SEMI.cs:4600](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L4600) | SetChangedPeriod | 4600 | biz:CommonData.CommonDataList [code=PERIOD2_{p:value}] (진입점 미연결) |
| [SCP0010_Shipment_Plan_SEMI.cs:4619](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L4619) | GetSpdTitle | 4619 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| [SCP0010_Shipment_Plan_SEMI.cs:4655](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L4655) | GetLastRange | 4655 | SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD |
| [SCP0010_Shipment_Plan_SEMI.cs:4669](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L4669) | GetDayRange | 4669 | SCP.SCM0001_GET_SCP_DAY_PERIOD |
| [SCP0010_Shipment_Plan_SEMI.cs:5002](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L5002) | SCM_SYS_LOG_BATCH | 5002 | SCP.PR_SCM_SYS_LOG_BATCH |

## 2. 주석 처리됨 호출

| 파일 | 줄 | 내용 |
|---|---:|---|
| [SCP0010_Shipment_Plan_SEMI.cs:2959](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L2959) | 2959 | 빈 값, 주석 처리됨 |
| [SCP0010_Shipment_Plan_SEMI.cs:2969](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L2969) | 2969 | SCP.SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI 주석 처리됨 |
| [SCP0010_Shipment_Plan_SEMI.cs:2970](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L2970) | 2970 | SCP.SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI 주석 처리됨 |
| [SCP0010_Shipment_Plan_SEMI.cs:2971](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L2971) | 2971 | SCP.SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI 주석 처리됨 |
| [SCP0010_Shipment_Plan_SEMI.cs:3015](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L3015) | 3015 | SCP.SCM0001_GET_SCP_DAY_PERIOD 주석 처리됨 |
| [SCP0010_Shipment_Plan_SEMI.cs:4304](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L4304) | 4304 | SCP.SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_FIX 주석 처리됨 |
| [SCP0010_Shipment_Plan_SEMI.cs:4629](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L4629) | 4629 | SCP.GET_DATE_RANGE_1MONTH 주석 처리됨 |
| [SCP0010_Shipment_Plan_SEMI.cs:4639](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L4639) | 4639 | SCP.GET_DATE_RANGE_1MONTH 주석 처리됨 |
| [SCP0010_Shipment_Plan_SEMI.cs:4640](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L4640) | 4640 | SCP.SCM0001_GET_SCP_PERIOD 주석 처리됨 |

## 3. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0010_Shipment_Plan_SEMI.cs:229](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L229) | .ctor | 229 | this.Load += Form_Load |
| [SCP0010_Shipment_Plan_SEMI.cs:555](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L555) | InitEvent | 555 | dsdm.Changed += spdMain_Changed |
| [SCP0010_Shipment_Plan_SEMI.cs:557](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L557) | InitEvent | 557 | btnItem_Id.Click += BtnItem_Id_Click |
| [SCP0010_Shipment_Plan_SEMI.cs:558](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L558) | InitEvent | 558 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [SCP0010_Shipment_Plan_SEMI.cs:559](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L559) | InitEvent | 559 | chkSum.CheckedChanged += ChkSum_CheckedChanged |
| [SCP0010_Shipment_Plan_SEMI.cs:560](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L560) | InitEvent | 560 | cboBucketType.SelectedIndexChanged += CboBucketType_SelectedIndexChanged |
| [SCP0010_Shipment_Plan_SEMI.cs:561](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L561) | InitEvent | 561 | cboOperGroup.SelectedIndexChanged += cboOperGrp_SelectedIndexChanged |
| [SCP0010_Shipment_Plan_SEMI.cs:563](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L563) | InitEvent | 563 | spdMain.TopChange += SpdMain_TopChange |
| [SCP0010_Shipment_Plan_SEMI.cs:564](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L564) | InitEvent | 564 | spdMain.CellClick += spdMain_CellClick |
| [SCP0010_Shipment_Plan_SEMI.cs:565](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L565) | InitEvent | 565 | spdMain.KeyUp += SpdMain_KeyUp |
| [SCP0010_Shipment_Plan_SEMI.cs:568](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L568) | InitEvent | 568 | btnFix.Click += BtnFix_Click |
| [SCP0010_Shipment_Plan_SEMI.cs:569](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L569) | InitEvent | 569 | btnUnfix.Click += BtnUnfix_Click |
| [SCP0010_Shipment_Plan_SEMI.cs:571](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L571) | InitEvent | 571 | cboDivision.SelectedIndexChanged += CboDivision_SelectedIndexChanged |
| [SCP0010_Shipment_Plan_SEMI.cs:572](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L572) | InitEvent | 572 | cboOperGroup.SelectedIndexChanged += CboOperGroup_SelectedIndexChanged |
| [SCP0010_Shipment_Plan_SEMI.cs:573](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L573) | InitEvent | 573 | cboPlanDate.SelectedIndexChanged += CboPlanDate_SelectedIndexChanged |
| [SCP0010_Shipment_Plan_SEMI.cs:574](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L574) | InitEvent | 574 | cboPlanType.SelectedIndexChanged += CboPlanType_SelectedIndexChanged |
| [SCP0010_Shipment_Plan_SEMI.cs:575](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L575) | InitEvent | 575 | cboPlanSeq.SelectedIndexChanged += CboPlanSeq_SelectedIndexChanged |
| [SCP0010_Shipment_Plan_SEMI.cs:578](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L578) | InitEvent | 578 | btnNew.Click += BtnNew_Click |
| [SCP0010_Shipment_Plan_SEMI.cs:580](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L580) | InitEvent | 580 | btnW26.Click += BtnW26_Click |
| [SCP0010_Shipment_Plan_SEMI.cs:581](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L581) | InitEvent | 581 | btnW52.Click += BtnW52_Click |
| [SCP0010_Shipment_Plan_SEMI.cs:582](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L582) | InitEvent | 582 | btnWLast.Click += BtnWLast_Click |
| [SCP0010_Shipment_Plan_SEMI.cs:825](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L825) | GetLastPlanVersion | 825~827 | cboPlanDate, cboPlanType, cboPlanSeq 이벤트 해제 |
| [SCP0010_Shipment_Plan_SEMI.cs:864](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L864) | GetLastPlanVersion | 864~866 | cboPlanDate, cboPlanType, cboPlanSeq 이벤트 재연결 |
| [SCP0010_Shipment_Plan_SEMI.Designer.cs:577](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.Designer.cs#L577) | InitializeComponent | 577 | btnMeasure.Click += btnMeasure_Click |

## 4. Grid 정의

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0010_Shipment_Plan_SEMI.cs:366](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L366) | CreateSpread | 366 | AddSheet Shipment Plan SEMI, 헤더 3행 |
| [SCP0010_Shipment_Plan_SEMI.cs:381](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L381) | InitSpread_2 | 381 | SetSheetHeaderColumn (메타 컬럼) |
| [SCP0010_Shipment_Plan_SEMI.cs:385](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L385) | InitSpread_2 | 385~386 | T0_SITE_DESCRIPTION, transport_mode 굵은 글꼴 |
| [SCP0010_Shipment_Plan_SEMI.cs:393](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L393) | InitSpread_2 | 393~401 | EE 분기 ELECTRODE_TYPE, ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID 표시 |
| [SCP0010_Shipment_Plan_SEMI.cs:410](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L410) | InitSpread | 410~434 | 하드코딩 컬럼 20건 |
| [SCP0010_Shipment_Plan_SEMI.cs:437](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L437) | InitSpread | 437~457 | 고정 컬럼 헤더 3행 병합 |
| [SCP0010_Shipment_Plan_SEMI.cs:502](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L502) | InitSpreadDateColumn | 502~548 | 날짜 컬럼 DB 루프, 토요일·일요일 글자색, 대·소분류 헤더 병합, SUM 헤더 |
| [SCP0010_Shipment_Plan_SEMI.cs:658](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L658) | SetSpreadColumn | 658~690 | Bucket 별 D_, W_, M_ 컬럼 표시 |
| [SCP0010_Shipment_Plan_SEMI.cs:1087](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L1087) | FindData_Main | 1087 | 조회 결과 1건 이상이면 SetSpreadColumn 호출 |
| [SCP0010_Shipment_Plan_SEMI.cs:4764](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L4764) | CboBucketType_SelectedIndexChanged | 4764 | chkAll.Checked 일 때 SetSpreadColumn |
| [SCP0010_Shipment_Plan_SEMI.cs:4777](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L4777) | ChkSum_CheckedChanged | 4777 | SetSpreadColumn |
| [SCP0010_Shipment_Plan_SEMI.Designer.cs:1319](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.Designer.cs#L1319) | InitializeComponent | 1319~1322 | 헤더 기본 스타일 ColumnHeaderDefaultEnhanced |

## 5. 저장 파라미터, 결과 읽기

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0010_Shipment_Plan_SEMI.cs:2303](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L2303) | SaveData_Main | 2303~2331 | dr 저장 행 구성 (p_bucket_type, p_trans_mode 없음) |
| [SCP0010_Shipment_Plan_SEMI.cs:2338](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L2338) | SaveData_Main | 2338~2361 | dRow 저장 행 구성 (p_biz_type, p_bucket_type, p_trans_mode, debug_mode 포함) |
| [SCP0010_Shipment_Plan_SEMI.cs:2377](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L2377) | SaveData_Main | 2377~2405 | dr 저장 행 구성 두 번째 블록 |
| [SCP0010_Shipment_Plan_SEMI.cs:2413](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L2413) | SaveData_Main | 2413~ | dRow 저장 행 구성 두 번째 블록 |
| [SCP0010_Shipment_Plan_SEMI.cs:845](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L845) | GetLastPlanVersion | 845~847 | PLAN_START_YYYYMMDD, PLAN_TYPE, PLAN_SEQ 읽음 |
| [SCP0010_Shipment_Plan_SEMI.cs:1077](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L1077) | FindData_Main | 1077 | Tables[1] plan_start_date 읽음 |
| [SCP0010_Shipment_Plan_SEMI.cs:1343](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L1343) | GetIsEditable | 1343~1453 | is_editable, PLAN_STATUS, confirm_yn 읽음 |
| [SCP0010_Shipment_Plan_SEMI.cs:1200](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0010_Shipment_Plan_SEMI/SCP0010_Shipment_Plan_SEMI.cs#L1200) | Set_FixCellColor | 1200 | yyyymmdd 읽음 |

=== FILE: web_components.md ===
# SCP0010 화면 구성 요소 매핑

## 1. 조회 조건 컨트롤 → React/Wijmo

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 컴포넌트 후보 | 비고 |
|---|---|---|---|---|---|
| cboDivision | UsrCombo | Division* | 193x20 | Wijmo ComboBox | 필수 표시 `*` 있음 |
| cboOperGroup | UsrCombo | Operation Group* | 105x20 | Wijmo ComboBox | LookupCommon 공통코드 |
| cboBucketType | UsrCombo | Bucket | 177x20 | Wijmo ComboBox | DM0003_GET_BUCKET_TYPE_CODE. 값 DAILY, WEEKLY, MONTHLY 코드에서 비교 |
| cboPlanDate | UsrCombo | Plan-date* | 183x20 | Wijmo ComboBox | |
| cboPlanType | UsrCombo | Plan-type* | 145x20 | Wijmo ComboBox | |
| cboPlanSeq | UsrCombo | Seq* | 185x20 | Wijmo ComboBox | |
| txtItemId | UsrMultiLineEditor | Model | 164x21 | 여러 줄 입력 (textarea 계열) | |
| btnItem_Id | UsrButton | 텍스트 원문 없음 | 39x25 | 버튼 | Model 옆 버튼, 동작 확인 필요 |
| clbFromSite | UsrCheckedList | From Site | 163x21 | Wijmo MultiSelect | |
| clbToSite | UsrCheckedList | To Site | 100x21 | Wijmo MultiSelect | |
| clbElecType | UsrCheckedList | Electrode | 151x21 | Wijmo MultiSelect | |
| dCalendar | UsrDateRangePicker3 | LayoutControlItem 라벨 확인 필요 | 210x22 | 기간 선택 (InputDate 2개) | layoutControlItem12, 13 속성 잘림 |
| btnW26 | UsrButton | W26 | 56x25 | 버튼 | GetDayRange |
| btnW52 | UsrButton | W52 | 56x25 | 버튼 | GetDayRange |
| btnWLast | UsrButton | W | 56x25 | 버튼 | GetDayRange |
| chkSum | UsrCheckBox | Sum | 89x20 | 체크박스 | 날짜 SUM 컬럼 표시 |
| chkAll | UsrCheckBox | ALL | 54x23 | 해당 없음 | Designer 1209 줄 Visible=false |
| btnMeasure | UsrButton | 텍스트 원문 없음 | 39x25 | 버튼 | InitSpread_2 재호출 |
| btnFix | UsrButton | Fix | 98x21 | 버튼 | |
| btnUnfix | UsrButton | Unfix | 98x21 | 버튼 | |
| btnNew | UsrButton | New | 98x21 | 버튼 | 감싼 layoutControlItem10 Text 원문 "layoutControlItem5" |
| usrButton1 | UsrButton | 텍스트 원문 없음 | 75x23 | 확인 필요 | 부모 컨트롤 없음 |
| spdMain | FpSpread | 시트 Shipment Plan SEMI | 확인 필요 | Wijmo FlexGrid | 부모 this |

## 2. 화면 배치

| 영역 | 컨트롤 | 속성 원문 | 배치 |
|---|---|---|---|
| 조회 조건 | pnlCondition (UsrConditionPanel) | Dock=Top, Size 1167x101, UsrPanelType=HidePanel | 상단 고정 높이 101 |
| 조회 조건 내부 | usrLayoutControl2 | Dock=Fill, Size 1167x101 | 조건 패널 채움 |
| 본문 | spdMain (FpSpread) | Dock 값 Fact Pack 에서 잘림 | 상단 패널 아래 Grid 1개. Dock 확인 필요 |

- SplitContainer 없음 (controls.csv 53건에 SplitContainer 유형 없음). 상하·좌우 분할 없음
- 조건 영역 LayoutControlItem 높이 25~29, 3행 구성(101 높이)으로 보임. 행 배치 좌표는 Fact Pack 에 없음. 확인 필요

## 3. 시트 Grid 컬럼: Shipment Plan SEMI

헤더: 3행 (CreateSpread:366, AddSheet 인자 3, 1, 20). 고정 컬럼은 ColumnHeaderSpan 으로 3행 병합함(437~457 줄).

### 3-1. 고정 컬럼 (grid_effective 기준)

| 순서(코드) | 필드 | 헤더 원문 | 출처 | 폭 | 정렬 | 비EE 8개 division | EE 6개 division |
|---:|---|---|---|---:|---|---|---|
| 1 | key_idx | KEY_IDX | META + 코드 410 | 60 | Left | 숨김 | 숨김 |
| 2 | division_id | Division | META + 코드 411 | 40 | Center | 표시 | 표시 |
| 3 | OPERATION_GROUP_DESC | Operation Group | META + 코드 412 | 65 | Left | 표시 | 표시 |
| 4 | item_id | Model | META + 코드 413 | 103 | Left | 표시 | 표시 |
| 5 | nick_name | Nick Name | META + 코드 414 | 65 | Left | 표시 | 표시 |
| 6 | FROM_SITE_DESCRIPTION | From Site | META + 코드 416 | 75 | Left | 표시 | 표시 |
| 7 | boh | BOH (From Site) | META + 코드 417 (Num) | 75 | Right | 표시 | 표시 |
| 8 | T0_SITE_DESCRIPTION | To Site | META + 코드 418 | 65 | Left, 굵게 | 표시 | 표시 |
| 9 | transport_mode | Trans Mode | META + 코드 419 | 40 | Left, 굵게 | 표시 | 표시 |
| 10 | lt_day | L/T(Day) | META + 코드 420 | 40 | Right | 표시 | 표시 |
| 11 | measure_label | Measure | META + 코드 422 | 110 | Left | 표시 | 표시 |
| 12 | measure | Measure | META + 코드 423 | 80 | Left | 숨김 | 숨김 |
| 13 | division_name | Division Name (메타 라벨 Div Name) | META + 코드 424 | 60 | Left | 숨김 | 숨김 |
| 14 | operation_group | Operation Group | META + 코드 425 | 90 | Left | 숨김 | 숨김 |
| 15 | from_site | from_site | META + 코드 426 | 110 | Left | 숨김 | 숨김 |
| 16 | to_site | to_site | META + 코드 428 | 110 | Left | 숨김 | 숨김 |
| 17 | bod_id | BOD ID | META + 코드 429 | 110 | Right | 숨김 | 숨김 |
| 18 | measure_order_no | MEASURE_ORDER_NO | META + 코드 430 | 140 | Center | 숨김 | 숨김 |
| 19 | SHIP_FROZEN | SHIP_FROZEN | META + 코드 431 (Date) | 90 | Left | 숨김 | 숨김 |
| 20 | from_yyyymmdd | from_yyyymmdd | META + 코드 432 | 140 | Center | 숨김 | 숨김 |
| 21 | to_yyyymmdd | to_yyyymmdd | META + 코드 434 | 140 | Center | 숨김 | 숨김 |
| 메타 | ELECTRODE_TYPE | Electrode Type | META 기본 | 메타 | 메타 | 숨김 (393 줄) | 표시 (399 줄) |
| 메타 | ORIGIN_FROM_DIVISION_ID | Origin From Div | META 기본 | 메타 | 메타 | 숨김 (394 줄) | 표시 (400 줄) |
| 메타 | ORIGIN_TO_DIVISION_ID | Origin To Div | META 기본 | 메타 | 메타 | 숨김 (395 줄) | 표시 (401 줄) |
| 메타 | BOD_FROM_YYYYMMDD | BOD_FROM_YYYYMMDD | META | 메타 | 메타 | 숨김 | 숨김 |
| 메타 | BOD_TO_YYYYMMDD | BOD_TO_YYYYMMDD | META | 메타 | 메타 | 숨김 | 숨김 |
| 메타 | Dept_Day | Dept_Day | META | 메타 | 메타 | 숨김 | 숨김 |

- 비EE 8개: 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82. EE 6개: EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC
- grid_effective 집계 21/24 는 코드 bVisible=false 11건 포함 수. 보이는 고정 컬럼은 비EE 10건, EE 13건임
- 메타 컬럼 폭, 정렬은 SCM_MST_SHEET_COLUMNS 원문 확인 필요

### 3-2. 날짜 컬럼 (DB 루프)

| 규칙 | 근거 |
|---|---|
| SCP0009_GET_SHEET_CALENDAR_3SPAN 결과 행마다 1컬럼 | InitSpreadDateColumn:502, 507 |
| 컬럼명에 `B_` 포함 → Text, 폭 0, 숨김 | 502 줄 |
| 그 외 → Num, 폭 70, 표시 | 507 줄 |
| DAY_CODE SAT 글자색 Blue, SUN 글자색 Red | 512 줄 |
| 헤더 0행 = LARGE_CLASS_LABEL_NAME 병합, 1행 = SMALL_CLASS_LABEL_NAME 병합, 2행 = COLUMN_LABEL_NAME | 519~548 줄 |
| 대·소분류 시작 컬럼에 SUM 헤더 | 520, 526, 535, 546, 548 줄 |
| 컬럼 태그 D_, W_, M_ 와 cboBucketType, chkSum 값으로 표시 결정 | SetSpreadColumn:658~690 |

### 3-3. Measure 메타 (SCM_MST_SHEET_MEASURE)

| 시트 | 필수 | 선택 | 대상 division |
|---|---:|---:|---|
| CELL | 3 | 2 | 14개 division 같음 |
| ELECTRODE | 6 | 2 | 14개 division 같음 |

- Measure 이름 원문은 dbmeta_dbo_SCM_MST_SHEET_MEASURE.csv 13행 확인 필요

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 설명 |
|---|---|---|
| Shipment Plan SEMI | META+코드연결 | 메타 시트를 코드가 AddSheet(366 줄), InitSheet(377, 407 줄)로 사용함. 메타 13행과 코드 하드코딩 20건, 날짜 DB 루프를 합쳐 컬럼을 만듦 |

- SP 실행 결과와 매칭되는 시트 없음 (grid 단계 미실행 또는 시트명 불일치). SP 결과 컬럼과 대조 확인 필요

=== FILE: oracle_migration.md ===
# SCP0010 Oracle 전환 분석

## 1. 호출 SP 인벤토리

| # | SP | 호출 키 | 호출 줄 | 쓰기 대상 | 하위 EXEC | 임시 테이블 | 동적 SQL |
|---:|---|---|---|---|---|---:|---|
| 1 | SCP0011_GET_LAST_PLAN_VERSION | SCP.SCP0011_GET_LAST_PLAN_VERSION | 836 (진입점 미연결) | 없음 | 없음 | 0 | 없음 |
| 2 | SCP0010_GET_SHIPMENT_PLAN_SEMI | SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI | 1026 | 임시 테이블만 | 없음 | 9 | 있음 (DYNAMIC@SCP0010_GET_SHIPMENT_PLAN_SEMI) |
| 3 | SCP0013_GET_PLAN_TYPE_SAVE_YN | SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN | 1504 | 없음 | 없음 | 0 | 없음 |
| 4 | DM0003_GET_BUCKET_TYPE_CODE | DM.DM0003_GET_BUCKET_TYPE_CODE | 1706 | 없음 | 없음 | 0 | 없음 |
| 5 | SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_WEEKLY | SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiWeekly | 2911 | SCP_ANL_SHIPMENT_PLAN_SEMI, SCM_SYS_LOG_BATCH, SCP_ANL_SHIPMENT_PLAN_FIX_H, SCP_ANL_SHIPMENT_PLAN_SEMI_H, 별칭 A/B UPDATE, 별칭 A DELETE | PR_SCM_SYS_LOG_BATCH_CALL_TRAN, PR_SCP_ANL_SHIPMENT_PLAN_SEMI_FIX_HIST_DATASET, PR_SCP_ANL_SHIPMENT_PLAN_SEMI_HIST_DATASET | 7 | 있음 (DYNAMIC@SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_WEEKLY) |
| 6 | SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_DATASET | SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiDataset | 2915 | SCP_ANL_SHIPMENT_PLAN_SEMI, SCM_SYS_LOG_BATCH, SCP_ANL_SHIPMENT_PLAN_FIX_H, SCP_ANL_SHIPMENT_PLAN_SEMI_H, 별칭 A/B UPDATE, 별칭 A DELETE | PR_SCM_SYS_LOG_BATCH_CALL_TRAN, PR_SCP_ANL_SHIPMENT_PLAN_SEMI_FIX_HIST_DATASET, PR_SCP_ANL_SHIPMENT_PLAN_SEMI_HIST_DATASET | 4 | 없음 |
| 7 | SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_FIX_DATASET | SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiFix | 4254 | SCP_ANL_SHIPMENT_PLAN_FIX, SCM_SYS_LOG_BATCH, SCP_ANL_SHIPMENT_PLAN_FIX_H, 별칭 A/B UPDATE, 별칭 A DELETE | PR_SCM_SYS_LOG_BATCH, PR_SCP_ANL_SHIPMENT_PLAN_SEMI_FIX_HIST_DATASET | 4 | 없음 |
| 8 | SCM0001_GET_DIVISION | SCM.SCM0001_GET_DIVISION | 4583 (진입점 미연결) | 없음 | 없음 | 0 | 없음 |
| 9 | SCP0009_GET_SHEET_CALENDAR_3SPAN | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | 4619 | 없음 | 없음 | 0 | 없음 |
| 10 | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD | 4655 | 없음 | 없음 | 0 | 없음 |
| 11 | SCM0001_GET_SCP_DAY_PERIOD | SCP.SCM0001_GET_SCP_DAY_PERIOD | 4669 | 없음 | 없음 | 0 | 없음 |
| 12 | PR_SCM_SYS_LOG_BATCH | SCP.PR_SCM_SYS_LOG_BATCH | 5002 | SCM_SYS_LOG_BATCH | 없음 | 0 | 없음 |

### 1-1. SP 별 참조 객체

| SP | 읽기 테이블·뷰 | 함수 |
|---|---|---|
| SCP0011_GET_LAST_PLAN_VERSION | SCP_PLAN_VERSION_V | FN_GET_SCP_LAST_PLAN_VERSION_ID, FN_SCM_SPLIT |
| SCP0010_GET_SHIPMENT_PLAN_SEMI | SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCM_MST_SHEET_MEASURE, SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_ANL_BOD_N_V_PLAN_H, SCM_DNM_EXFACTORY_RESULT, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_PLN_PLANT_ONHAND, SCM_MST_SITE, SCM_MST_PLAN_DETAIL, SCM_MST_MODELING, SCM_MST_PLAN, SCP_PLAN_VERSION_V, SCP_MST_FINAL_ITEM, SCM_MST_DIVISION, ESS_TYPE_INFO | STRING_SPLIT, FN_GET_ITEM_LIKE_CONDITION, FN_GET_DIVISION_DIV |
| SCP0013_GET_PLAN_TYPE_SAVE_YN | SCM_MST_MODELING, SCM_MST_PLAN_DETAIL, SCM_MST_PLAN, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 |
| DM0003_GET_BUCKET_TYPE_CODE | SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 |
| SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_WEEKLY | SCP_PLAN_INFO, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_DIVISION, BOD_ITEM, SCP_MST_BOD, SCP_MST_BOD_ITEM, SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_ANL_SHIPMENT_PLAN_FIX, SCP_MST_BOD_N_V, SCM_SYS_CALENDAR_M, SCP_MST_SHIPMENT_LOT_SIZE, SCM_MST_PLANT_SN, SCM_MST_SITE, SCM_ADM_LOOKUP_MASTER_DETAIL, CTE_DATE | FN_GET_JV_REAL_ESS_VIRTUAL_SITE_MAP, FN_MULTY_TIME, FN_WEEKOFDAY_DATE |
| SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_DATASET | SCP_PLAN_INFO, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_DIVISION, BOD_ITEM, SCP_MST_BOD, SCP_MST_BOD_ITEM, SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_ANL_SHIPMENT_PLAN_FIX, SCM_MST_PLANT_SN, SCM_MST_SITE, SCM_ADM_LOOKUP_MASTER_DETAIL, CTE_DATE | FN_GET_JV_REAL_ESS_VIRTUAL_SITE_MAP, FN_MULTY_TIME, FN_WEEKOFDAY_DATE |
| SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_FIX_DATASET | SCP_PLAN_INFO, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_DIVISION, BOD_ITEM, SCP_MST_BOD, SCP_MST_BOD_ITEM, SCM_MST_BUCKET, SCP_ANL_SHIPMENT_PLAN_FIX, SCM_MST_PLANT_SN, SCM_MST_SITE | FN_GET_JV_REAL_ESS_VIRTUAL_SITE_MAP |
| SCM0001_GET_DIVISION | SCM_MST_DIVISION | 없음 |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M | 없음 |
| SCM0001_GET_SCP_DAILY_PLAN_PERIOD | SCM_MST_DIVISION | 없음 |
| SCM0001_GET_SCP_DAY_PERIOD | SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL, CTE_DATE | FN_MULTY_TIME, FN_WEEKOFDAY_DATE |
| PR_SCM_SYS_LOG_BATCH | 없음 | 없음 |

- BOD_ITEM, ESS_TYPE_INFO, CTE_DATE 는 `#` 없는 이름으로 추출됨. CTE 이름인지 확인 필요

### 1-2. 임시 테이블 목록

| SP | 임시 테이블 |
|---|---|
| SCP0010_GET_SHIPMENT_PLAN_SEMI | #TBLDYNAMICPIVOT_SCP0010_MEASURE, #TBLDYNAMICPIVOT_SCP0010_STD, #TBLDYNAMICPIVOT_SCP0010_VALUE_1, #TBLDYNAMICPIVOT_SCP0010_VALUE_2, #TBLDYNAMICPIVOT_SCP0010_DATA, #TBLDYNAMICPIVOT_SCP0010_01, #BOH_E, #BOH_A, #ESS_TYPE_INFO |
| SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_WEEKLY | #TBLDYNAMIC_SCP0010, #LAST_INFO_TABLE, #JV_ESS_SCM_SITE_MAP, #DIVISION_LAST_PLAN_INFO, #BOD_ITEM, #SHIPMENT_EXIST_DATA, #SHIPMENT_EXIST_INFO |
| SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_DATASET | #TBLDYNAMIC_SCP0010, #JV_ESS_SCM_SITE_MAP, #DIVISION_LAST_PLAN_INFO, #BOD_ITEM |
| SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_FIX_DATASET | #TBLDYNAMIC_SCP0010FIX, #JV_ESS_SCM_SITE_MAP, #DIVISION_LAST_PLAN_INFO, #BOD_ITEM |

### 1-3. EXEC 체인

```
SaveButton
  SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_WEEKLY 또는 SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_DATASET (분기 조건 확인 필요)
    PR_SCM_SYS_LOG_BATCH_CALL_TRAN
    PR_SCP_ANL_SHIPMENT_PLAN_SEMI_FIX_HIST_DATASET → SCP_ANL_SHIPMENT_PLAN_FIX_H
    PR_SCP_ANL_SHIPMENT_PLAN_SEMI_HIST_DATASET → SCP_ANL_SHIPMENT_PLAN_SEMI_H
  PR_SCM_SYS_LOG_BATCH (화면 5002 줄)
  SCP0010_GET_SHIPMENT_PLAN_SEMI (재조회)

BtnFix_Click / BtnUnfix_Click
  SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_FIX_DATASET
    PR_SCM_SYS_LOG_BATCH
    PR_SCP_ANL_SHIPMENT_PLAN_SEMI_FIX_HIST_DATASET → SCP_ANL_SHIPMENT_PLAN_FIX_H
  PR_SCM_SYS_LOG_BATCH (화면 5002 줄)
  SCP0010_GET_SHIPMENT_PLAN_SEMI (재조회)
```

- 하위 SP 3개(PR_SCM_SYS_LOG_BATCH_CALL_TRAN, PR_SCP_ANL_SHIPMENT_PLAN_SEMI_FIX_HIST_DATASET, PR_SCP_ANL_SHIPMENT_PLAN_SEMI_HIST_DATASET)의 참조 테이블은 상위 SP 목록에 합쳐 추출됨. SP 별 분리 확인 필요

## 2. 공통코드 분기

| 호출 줄 | code | 처리 SP | 테이블 |
|---|---|---|---|
| 337, 700, 704 | LookupCommon | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| 4596 | PERIOD_{p:value} | 확인 필요 | 확인 필요 |
| 4600 | PERIOD2_{p:value} | 확인 필요 | 확인 필요 |

- LookupCommon 호출 3건의 LOOKUP_TYPE 인자 값은 Fact Pack 에 없음. 확인 필요

## 3. FoxQuery 미등록, 직접 호출 SP

| 구분 | 키 | SP | 호출 경로 |
|---|---|---|---|
| 프로시저 키 호출 | SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiWeekly | SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_WEEKLY | biz:AppService.GeneralRunProcedureCustomTable (DataNoSql.ExcuteProcedure > DataService.CommonRunProcedure > DataService.CommonRunProcedure2 > DataService._innerRunProcedureCustomTable) |
| 프로시저 키 호출 | SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiDataset | SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_DATASET | 같은 경로 |
| 프로시저 키 호출 | SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiFix | SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_FIX_DATASET | 같은 경로 |
| 공통 biz | biz:CommonData.CommonDataList | UP_FX_GetCommonDataList | Data.Common > Data.CallBizCommonData |

- 세 저장 SP 는 DataTable 을 통째로 넘기는 CustomTable 방식임. 화면 결과 행(result_code, result_cnt, err_message)을 읽음
- 저장 파라미터: p_active_flag, p_division_id, p_plan_start_yyyymmdd, p_plan_type, p_seq, p_operation_group, p_biz_type, p_item_id, p_from_site, p_bod_id, p_measure, p_yyyymmdd, p_to_site, p_qty, p_origin_from_division_id, p_origin_to_division_id, p_electrode_type, p_bucket_type, p_created_by, p_last_updated_by, p_time_zone, p_trans_mode, debug_mode, p_first_row, p_last_row
- Fix 파라미터: p_active_flag, p_division_id, p_biz_type, p_item_id, p_to_site, p_from_site, p_bod_id, p_yyyymmdd, p_qty, p_origin_from_division_id, p_origin_to_division_id, p_electrode_type, p_fix_reason, p_created_by, p_last_updated_by, p_time_zone, debug_mode

### 3-1. 주석 처리됨 SP (전환 대상 아님)

| 줄 | SP |
|---|---|
| 2969, 2970, 2971 | SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI 주석 처리됨 |
| 4304 | SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_FIX 주석 처리됨 |
| 4629, 4639 | GET_DATE_RANGE_1MONTH 주석 처리됨 |
| 4640 | SCM0001_GET_SCP_PERIOD 주석 처리됨 |
| 3015 | SCM0001_GET_SCP_DAY_PERIOD 주석 처리됨 (4669 줄 활성 호출은 별도) |

## 4. Oracle 전환 확인 포인트

| # | 대상 SP | 사실 | 확인 포인트 |
|---:|---|---|---|
| 1 | SCP0010_GET_SHIPMENT_PLAN_SEMI | REF:STRING_SPLIT 있음 | Oracle 19c 에 STRING_SPLIT 없음. 대체 함수(FN_SCM_SPLIT 등) 결정 필요 |
| 2 | SCP0010_GET_SHIPMENT_PLAN_SEMI | 임시 테이블 9개, 동적 SQL 1건 (피벗 이름 #TBLDYNAMICPIVOT_*) | 날짜 컬럼 피벗 방식, 컬럼 수 1000 한도(ORA-01792) 점검 필요 |
| 3 | SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_WEEKLY | 임시 테이블 7개, 동적 SQL 1건 | 동적 SQL 본문 Oracle 문법 변환 필요 |
| 4 | 저장 SP 3개 | UPDATE:A, UPDATE:B, DELETE:A 별칭 대상 | 별칭이 가리키는 실제 테이블 확인 필요. MSSQL UPDATE FROM 구문이면 MERGE 변환 필요 |
| 5 | 저장 SP 3개 | 화면에서 DataTable 을 SP 로 넘김 (CustomTable) | Oracle 쪽 전달 방식(배열, GTT 적재 등) 결정 필요 |
| 6 | SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_WEEKLY, _DATASET | PR_SCM_SYS_LOG_BATCH_CALL_TRAN 호출 | 트랜잭션 분리 로그 SP. Oracle 자율 트랜잭션 대응 여부 확인 필요 |
| 7 | GET SP, 저장 SP, SCM0001_GET_SCP_DAY_PERIOD | FN_MULTY_TIME, FN_WEEKOFDAY_DATE, FN_GET_ITEM_LIKE_CONDITION, FN_GET_DIVISION_DIV, FN_GET_JV_REAL_ESS_VIRTUAL_SITE_MAP 참조 | 함수 5종 Oracle 존재 여부 확인 필요 |
| 8 | SCP0011_GET_LAST_PLAN_VERSION | FN_GET_SCP_LAST_PLAN_VERSION_ID, FN_SCM_SPLIT 참조 | 화면 진입점 미연결. 전환 대상 포함 여부 확인 필요 |
| 9 | SCM0001_GET_DIVISION | 화면 진입점 미연결 | 전환 대상 포함 여부 확인 필요 |
| 10 | SCM0001_GET_SCP_DAY_PERIOD, 저장 SP | CTE_DATE 참조 | 재귀 CTE 이면 Oracle WITH 재귀 문법 변환 필요 |

### 4-1. 난이도 근거

| SP | 임시 테이블 | 동적 SQL | 하위 EXEC | 미지원 함수 |
|---|---:|---|---:|---|
| SCP0010_GET_SHIPMENT_PLAN_SEMI | 9 | 1 | 0 | STRING_SPLIT |
| SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_WEEKLY | 7 | 1 | 3 | 없음 |
| SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_DATASET | 4 | 0 | 3 | 없음 |
| SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_FIX_DATASET | 4 | 0 | 2 | 없음 |
| 나머지 8개 | 0 | 0 | 0 | 없음 |

=== FILE: tobe_design.md ===
# SCP0010 TO-BE 설계 입력

## 1. 조회 조건

| 순서 | 라벨 원문 | AS-IS 컨트롤 | 필수 | 값 출처 | 연동 |
|---:|---|---|---|---|---|
| 1 | Division* | cboDivision | Y | 미확인 (GetDivision 진입점 미연결) | 변경 시 Operation Group 재조회(LookupCommon), 기간 재조회(SCM0001_GET_SCP_DAILY_PLAN_PERIOD) |
| 2 | Operation Group* | cboOperGroup | Y | CommonDataList LookupCommon | 핸들러 2개 연결 |
| 3 | Bucket | cboBucketType | N | DM0003_GET_BUCKET_TYPE_CODE | 변경 시 날짜 헤더 재구성(SCP0009_GET_SHEET_CALENDAR_3SPAN) |
| 4 | Plan-date* | cboPlanDate | Y | 확인 필요 | 변경 시 기간 재조회(SCM0001_GET_SCP_DAY_PERIOD) |
| 5 | Plan-type* | cboPlanType | Y | 확인 필요 | |
| 6 | Seq* | cboPlanSeq | Y | 확인 필요 | |
| 7 | Model | txtItemId + btnItem_Id | N | 입력 | 여러 줄 입력 |
| 8 | From Site | clbFromSite | N | 확인 필요 | |
| 9 | To Site | clbToSite | N | 확인 필요 | |
| 10 | Electrode | clbElecType | N | 확인 필요 | |
| 11 | 기간 | dCalendar + W26, W52, W | 확인 필요 | SCM0001_GET_SCP_DAY_PERIOD | 버튼 3개가 기간 재계산 |
| 12 | Sum | chkSum | N | 체크 | 날짜 SUM 컬럼 표시 |

- chkAll(ALL)은 Visible=false 라 화면 조건에서 제외함. CboBucketType 변경 때 SetSpreadColumn 은 chkAll.Checked 일 때만 실행됨

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 진입점 | API 후보 (SP 대응) | 순서 |
|---|---|---|---|
| 화면 열기 | `Form_Load` | 공통코드 조회(LookupCommon), Bucket 조회(DM0003_GET_BUCKET_TYPE_CODE), 기간 조회(SCM0001_GET_SCP_DAILY_PLAN_PERIOD, SCM0001_GET_SCP_DAY_PERIOD), 날짜 헤더 조회(SCP0009_GET_SHEET_CALENDAR_3SPAN) | 1 → 5 |
| Division 변경 | `CboDivision_SelectedIndexChanged` | 공통코드 조회 2회(700, 704 줄), SCM0001_GET_SCP_DAILY_PLAN_PERIOD | |
| Plan-date 변경 | `CboPlanDate_SelectedIndexChanged` | SCM0001_GET_SCP_DAY_PERIOD | |
| W26, W52, W | `BtnW26_Click`, `BtnW52_Click`, `BtnWLast_Click` | SCM0001_GET_SCP_DAY_PERIOD | |
| Bucket 변경, Measure 버튼 | `CboBucketType_SelectedIndexChanged`, `btnMeasure_Click` | SCP0009_GET_SHEET_CALENDAR_3SPAN | |
| 조회 | FindButton | SCP0010_GET_SHIPMENT_PLAN_SEMI, SCP0009_GET_SHEET_CALENDAR_3SPAN | 헤더 → 데이터 |
| 저장 | SaveButton | SCP0013_GET_PLAN_TYPE_SAVE_YN → SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_WEEKLY 또는 SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_DATASET → PR_SCM_SYS_LOG_BATCH → 재조회 | 저장 가능 판정 → 저장 → 로그 → 재조회 |
| Fix | `BtnFix_Click` | SCP0013_GET_PLAN_TYPE_SAVE_YN → SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_FIX_DATASET → PR_SCM_SYS_LOG_BATCH → 재조회 | |
| Unfix | `BtnUnfix_Click` | Fix 와 같은 SP | Fix 와 구분 값 확인 필요 |
| New | `BtnNew_Click` | SCP0013_GET_PLAN_TYPE_SAVE_YN → SCP0010_GET_SHIPMENT_PLAN_SEMI | |
| Grid 셀 조작 | `SpdMain_CellDoubleClick`, `spdMain_CellClick`, `SpdMain_KeyUp`, `SpdMain_TopChange`, `spdMain_Changed` | 서버 호출 없음 | 동작 확인 필요 |

- 저장 SP 2개 중 선택 기준 미확인. API 1개로 묶을지 2개로 나눌지 분기 조건 확인 뒤 결정함
- 저장 전후 PR_SCM_SYS_LOG_BATCH 를 화면에서 별도 호출함. 저장 SP 안에서도 로그 SP 를 부름. TO-BE 에서 중복 기록 여부 확인 필요

## 3. Division 별 Grid 변형

| 구분 | Division | 추가 표시 컬럼 | 보이는 고정 컬럼 수 |
|---|---|---|---:|
| 비EE | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | 없음 | 10 |
| EE | EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | ELECTRODE_TYPE(Electrode Type), ORIGIN_FROM_DIVISION_ID(Origin From Div), ORIGIN_TO_DIVISION_ID(Origin To Div) | 13 |

- 판정 원문: `if(!division.Substring(0, 2).Equals("EE"))`
- Measure 메타: CELL 필수 3, 선택 2. ELECTRODE 필수 6, 선택 2. 14개 division 같음
- 날짜 컬럼은 Bucket(DAILY, WEEKLY, MONTHLY)과 Sum 체크로 D_, W_, M_ 표시가 바뀜. division 과 무관함

## 4. 권한, 편집 관련 사실

| 항목 | 사실 | 상태 |
|---|---|---|
| 메뉴 권한 | TB_FX_GroupMenuAuth 13행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 | C/R/U/D 값 확인 필요 |
| 사용자 저장 조건 | TB_FX_SearchCondition 360행, TB_FX_Favorite 58행 | 이관 대상 여부 확인 필요 |
| 저장 가능 판정 | SCP0013_GET_PLAN_TYPE_SAVE_YN 을 저장, Fix, Unfix, New 전에 호출 | 확인됨 |
| 행 편집 가능 판정 | GetIsEditable 이 is_editable, PLAN_STATUS, confirm_yn 읽음 | 판정 규칙 확인 필요 |
| Fix 버튼 활성 | Set_FixButtonEnabled 가 CODE 읽음 | 값 출처 확인 필요 |
| Fix 셀 색 | Set_FixCellColor 가 yyyymmdd 읽음 | 색 규칙 확인 필요 |
| 사용자 컬럼 설정 | SCM_MST_TITLESET_USER 13행, SCP0010_GET_SHIPMENT_PLAN_SEMI 가 읽음 | 확인됨 |

## 5. 미확정 사항

| # | 항목 |
|---:|---|
| 1 | SaveData_Main 의 Weekly, Dataset 저장 SP 선택 조건 |
| 2 | GetLastPlanVersion(SCP0011_GET_LAST_PLAN_VERSION), GetDivision(SCM0001_GET_DIVISION), SetChangedPeriod(PERIOD_, PERIOD2_) 호출 지점 |
| 3 | dCalendar 라벨 원문, spdMain Dock 값 (props.csv 잘림) |
| 4 | btnItem_Id, btnMeasure, usrButton1 버튼 텍스트와 동작 |
| 5 | cboOperGroup 핸들러 2개(`cboOperGrp_SelectedIndexChanged`, `CboOperGroup_SelectedIndexChanged`) 역할 |
| 6 | Unfix 와 Fix 구분 값 (p_active_flag 여부) |
| 7 | DAILY 에서 W_ 컬럼 최종 표시 값 (658, 663 줄 조건 겹침) |
| 8 | InitSpread(410~464 줄) 호출 지점 |
| 9 | 필드명 T0_SITE_DESCRIPTION 과 SP 결과 컬럼명 일치 여부 |
| 10 | 메뉴 권한 C/R/U/D 값 |

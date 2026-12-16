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

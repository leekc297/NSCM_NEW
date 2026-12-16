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

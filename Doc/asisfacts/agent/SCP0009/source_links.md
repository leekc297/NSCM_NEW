# SCP0009 소스 링크

기준 경로: `06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/`

## 1. 엔드포인트 호출 지점 (19곳)

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L499) | InitControls | 499 | `biz:CommonData.CommonDataList` [code=LookupCommon] |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L502) | InitControls | 502 | `biz:CommonData.CommonDataList` [code=LookupCommon] |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L537) | GetBucketType | 537 | `DM.DM0003_GET_BUCKET_TYPE_CODE` |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L1438) | FindData_Main | 1438 | `SCP.SCP0009_GET_SHIPMENT_PLAN_FG` |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L1486) | FindData_Main | 1486 | `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL` |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L1529) | FindData_Main | 1529 | `SCP.SCP0009_GET_SHIPMENT_PLAN_FG` |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L3364) | SaveData_Main | 3364 | `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFGWeekly] |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L3364) | SaveData_Main | 3364 | `SCP\Analysis\SCP0009_Shipment_Plan_FG#SaveShipmentPlanFGWeekly` → SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_WEEKLY |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L3682) | Get_IsSaveYn | 3682 | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L3832) | FindData_PeggingInfo | 3832 | `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING` |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L3900) | FindData_PlanProblem | 3900 | `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM` |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L4011) | GetSpdTitle | 4011 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L4043) | GetLastRange | 4043 | `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L4057) | GetDayRange | 4057 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L4587) | SaveData_FixInfo | 4587 | `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFGFix] |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L4587) | SaveData_FixInfo | 4587 | `SCP\Analysis\SCP0009_Shipment_Plan_FG#SaveShipmentPlanFGFix` → SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX_DATASET |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L4707) | SCM_SYS_LOG_BATCH | 4707 | `SCP.PR_SCM_SYS_LOG_BATCH` |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L4740) | clbTeam_SelectedIndexChanged | 4740 | `biz:CommonData.CommonDataList` [code=EndCustomerByDivision40] |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L4743) | clbTeam_SelectedIndexChanged | 4743 | `biz:CommonData.CommonDataList` [code=SiteByEndCustomer40] |

## 2. 이벤트 배선 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0009_Shipment_Plan_FG.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.Designer.cs#L524) | InitializeComponent | 524 | clbTeam.SelectedIndexChanged += clbTeam_SelectedIndexChanged |
| [SCP0009_Shipment_Plan_FG.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.Designer.cs#L756) | InitializeComponent | 756 | chkSum.CheckedChanged += chkSum_CheckedChanged |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L295) | .ctor | 295 | Load += Form_Load |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L950) | InitEvent | 950 | btnProject.Click += BtnProject_Click |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L951) | InitEvent | 951 | btnItem_Id.Click += BtnItem_Id_Click |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L952) | InitEvent | 952 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L953) | InitEvent | 953 | cboBucketType.SelectedIndexChanged += cboBucketType_SelectedIndexChanged |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L954) | InitEvent | 954 | btnMeasure.Click += btnMeasure_Click |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L957) | InitEvent | 957 | spdMain.CellClick += SpdMain_CellClick |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L958) | InitEvent | 958 | spdMain.TopChange += SpdMain_TopChange |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L959) | InitEvent | 959 | spdMain.KeyUp += SpdMain_KeyUp |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L962) | InitEvent | 962 | btnFix.Click += BtnFix_Click |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L963) | InitEvent | 963 | btnUnfix.Click += BtnUnfix_Click |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L965) | InitEvent | 965 | btnNew.Click += BtnNew_Click |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L968) | InitEvent | 968 | btnColumn.Click += BtnColumn_Click |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L970) | InitEvent | 970 | btnW26.Click += BtnW26_Click |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L971) | InitEvent | 971 | btnW52.Click += BtnW52_Click |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L972) | InitEvent | 972 | btnWLast.Click += BtnWLast_Click |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L974) | InitEvent | 974 | cboDivision.SelectedIndexChanged += CboDivision_SelectedIndexChanged |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L975) | InitEvent | 975 | cboBizType.SelectedIndexChanged += CboBizType_SelectedIndexChanged |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L976) | InitEvent | 976 | cboPlanDate.SelectedIndexChanged += CboPlanDate_SelectedIndexChanged |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L977) | InitEvent | 977 | cboPlanType.SelectedIndexChanged += CboPlanType_SelectedIndexChanged |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L978) | InitEvent | 978 | cboPlanSeq.SelectedIndexChanged += CboPlanSeq_SelectedIndexChanged |

## 3. Grid 구성 코드

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L634) | CreateSpread | 634 | AddSheet Shipment Request (3, 1, 35) |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L638) | CreateSpread | 638 | AddSheet Pegging Info (1, 1, 50) |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L641) | CreateSpread | 641 | AddSheet Plan Problem (1, 1, 35) |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L660) | InitSpread_2 | 660 | GetSpdTitle 호출 |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L662) | InitSpread_2 | 662 | SetSheetHeaderColumn(spdInfo, 3) Shipment Request |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L664) | InitSpread_2 | 664 | InitSpreadDateColumn(spdInfo, siMain.nIdxData) |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L666) | InitSpread_2 | 666~667 | from_site_name, transport_mode Bold |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L686) | InitSpread_2 | 686~694 | EE 여부로 ORIGIN_TO_DIVISION_ID, ELECTRODE_TYPE, ORIGIN_FROM_DIVISION_ID 표시 전환 |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L697) | InitSpread_2 | 697 | EXTRA_SPEC Visible = (division == "40") |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L701) | InitSpread_2 | 701~721 | division 40 여부로 9개 컬럼 표시 전환 |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L726) | InitSpread_2 | 726 | SetSheetHeaderColumn(spdInfo, 1) Pegging Info |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L731) | InitSpread_2 | 731~739 | Pegging Info EE 여부 3개 컬럼 표시 전환 |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L745) | InitSpread_2 | 745 | SetSheetHeaderColumn(spdInfo, 1) Plan Problem |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L901) | InitSpreadDateColumn | 901, 904 | "B_" 컬럼 AddTextColumn 폭 0, 그 외 AddNumColumn 폭 70 |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L908) | InitSpreadDateColumn | 908 | SAT 파랑, SUN 빨강 |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L914) | InitSpreadDateColumn | 914~942 | ColumnHeaderSpan 대분류, 소분류, "SUM" |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L1586) | FindData_Main | 1586 | 조회 결과 1행 이상이면 SetSpreadColumn |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L4071) | cboBucketType_SelectedIndexChanged | 4071 | chkAll 체크, siMain 있음 조건 SetSpreadColumn |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L4082) | chkSum_CheckedChanged | 4082 | siMain 있음 조건 SetSpreadColumn |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L4091) | SetSpreadColumn | 4091~4115 | Bucket 별 D_, W_, M_ 컬럼 표시 전환 |

## 4. 저장 파라미터 구성

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L2951) | SaveData_Main | 2951~2998 | dr 에 p_active_flag ~ p_time_zone 설정 |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L3006) | SaveData_Main | 3006~ | dRow 에 같은 파라미터 설정. 끝 줄은 meta_reads.csv 잘림으로 확인 필요 |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L1575) | FindData_Main | 1575 | dsBinding.Tables[1].Rows[0]["plan_start_date"] 읽음 |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L2103) | InsertRow | 2103~2277 | dr, row 에서 division_id, ITEM_ID, MEASURE_LABEL 등 복사 |

## 5. 주석 처리된 호출

| 파일 | 줄 | 내용 |
|---|---:|---|
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L595) | 595 | SCP.SCP0011_GET_LAST_PLAN_VERSION 주석 처리됨 |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L3409) | 3409 | 빈 값 주석 처리됨 |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L3421) | 3421~3423 | SCP.SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG 3줄 주석 처리됨 |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L3899) | 3899 | SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING 주석 처리됨 |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L4024) | 4024 | SCP.GET_DATE_RANGE_1MONTH 주석 처리됨 |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L4025) | 4025 | SCP.SCM0001_GET_SCP_PERIOD 주석 처리됨 |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L4638) | 4638 | SCP.SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX 주석 처리됨 |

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

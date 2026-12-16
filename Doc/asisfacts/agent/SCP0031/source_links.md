# SCP0031 소스 링크

경로 기준: AS-IS 소스 루트 `06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0031_GlobalPSI.cs:425](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L425) | SetChangedControl | 425 | biz:CommonData.CommonDataList [code=FromSiteByDivision], NowGroupID 전달 |
| [SCP0031_GlobalPSI.cs:450](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L450) | SetChangedControl | 450 | biz:CommonData.CommonDataList [code=ToSiteByDivision], NowGroupID 전달 |
| [SCP0031_GlobalPSI.cs:575](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L575) | FindData_Main | 575 | SCP.SCP0031_GET_GLOBAL_PSI |
| [SCP0031_GlobalPSI.cs:805](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L805) | GetBucketType | 805 | DM.DM0003_GET_BUCKET_TYPE_CODE |
| [SCP0031_GlobalPSI.cs:827](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L827) | GetSpdTitle | 827 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0031_GlobalPSI.Designer.cs:405](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.Designer.cs#L405) | InitializeComponent | 405 | btnMeasure.Click += btnMeasure_Click |
| [SCP0031_GlobalPSI.cs:151](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L151) | .ctor | 151 | Load += Form_Load |
| [SCP0031_GlobalPSI.cs:330](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L330) | InitEvent | 330 | btnItem_Id.Click += BtnItem_Id_Click |
| [SCP0031_GlobalPSI.cs:331](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L331) | InitEvent | 331 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [SCP0031_GlobalPSI.cs:332](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L332) | InitEvent | 332 | chkSum.CheckedChanged += ChkSum_CheckedChanged |
| [SCP0031_GlobalPSI.cs:333](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L333) | InitEvent | 333 | cboBucketType.SelectedIndexChanged += CboBucketType_SelectedIndexChanged |
| [SCP0031_GlobalPSI.cs:335](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L335) | InitEvent | 335 | chkAll.CheckedChanged += ChkAll_CheckedChanged |
| [SCP0031_GlobalPSI.cs:337](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L337) | InitEvent | 337 | spdMain.TopChange += SpdMain_TopChange |
| [SCP0031_GlobalPSI.cs:339](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L339) | InitEvent | 339 | cboDivision.SelectedIndexChanged += CboDivision_SelectedIndexChanged |
| [SCP0031_GlobalPSI.cs:340](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L340) | InitEvent | 340 | cboPlanDate.SelectedIndexChanged += CboPlanDate_SelectedIndexChanged |
| [SCP0031_GlobalPSI.cs:341](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L341) | InitEvent | 341 | cboPlanType.SelectedIndexChanged += CboPlanType_SelectedIndexChanged |
| [SCP0031_GlobalPSI.cs:342](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L342) | InitEvent | 342 | cboPlanSeq.SelectedIndexChanged += CboPlanSeq_SelectedIndexChanged |

## 3. Grid 정의

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0031_GlobalPSI.cs:232](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L232) | CreateSpread | 232 | AddSheet(spdMain, SpdSheet.shtMain, SpdSheet.shtMain, 3, 1, 20) |
| [SCP0031_GlobalPSI.cs:233](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L233) | CreateSpread | 233~234 | GetSheetInfo, ChangeSheet |
| [SCP0031_GlobalPSI.cs:241](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L241) | InitSpread | 241 | InitSheet(SpdSheet.shtMain) |
| [SCP0031_GlobalPSI.cs:242](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L242) | InitSpread | 242 | GetSpdTitle 호출 |
| [SCP0031_GlobalPSI.cs:244](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L244) | InitSpread | 244 | SetSheetHeaderColumn(spdInfo, 3) |
| [SCP0031_GlobalPSI.cs:245](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L245) | InitSpread | 245 | InitSpreadDateColumn(spdInfo, spdInfo.nIdxData) |
| [SCP0031_GlobalPSI.cs:247](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L247) | InitSpread | 247 | SetSpreadColumn(siMain) |
| [SCP0031_GlobalPSI.cs:282](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L282) | InitSpreadDateColumn | 282 | "B_" 컬럼 AddTextColumn 폭 0 숨김 |
| [SCP0031_GlobalPSI.cs:286](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L286) | InitSpreadDateColumn | 286 | AddNumColumn 폭 70 |
| [SCP0031_GlobalPSI.cs:290](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L290) | InitSpreadDateColumn | 290 | SAT Blue, SUN Red |
| [SCP0031_GlobalPSI.cs:296](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L296) | InitSpreadDateColumn | 296~324 | ColumnHeaderSpan 대분류, 소분류, "SUM" 병합 12건 |
| [SCP0031_GlobalPSI.cs:357](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L357) | SetSpreadColumn | 357~361 | DAILY 표시 규칙 |
| [SCP0031_GlobalPSI.cs:366](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L366) | SetSpreadColumn | 366~373 | WEEKLY 표시 규칙 |
| [SCP0031_GlobalPSI.cs:378](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L378) | SetSpreadColumn | 378~382 | MONTHLY 표시 규칙 |
| [SCP0031_GlobalPSI.cs:869](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L869) | CboBucketType_SelectedIndexChanged | 869 | chkAll.Checked, siMain != null 이면 SetSpreadColumn |
| [SCP0031_GlobalPSI.cs:880](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L880) | ChkSum_CheckedChanged | 880 | siMain != null 이면 SetSpreadColumn |
| [SCP0031_GlobalPSI.Designer.cs:892](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.Designer.cs#L892) | InitializeComponent | 892~895 | 헤더 스타일 General 정렬, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced |

## 4. 데이터 컬럼 읽기, 기타

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0031_GlobalPSI.cs:181](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L181) | InitControls | 181~189 | dr, dataRow 의 CODE, NAME |
| [SCP0031_GlobalPSI.cs:390](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L390) | RefreshPlanDate | 390 | GetCheckedListValue |
| [SCP0031_GlobalPSI.cs:397](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L397) | RefreshPlanType | 397~398 | GetCheckedListValue 2건 |
| [SCP0031_GlobalPSI.cs:407](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L407) | RefreshPlanSeq | 407~409 | GetCheckedListValue 3건 |
| [SCP0031_GlobalPSI.cs:420](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L420) | SetChangedControl | 420 | GetCheckedListValue |
| [SCP0031_GlobalPSI.cs:432](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L432) | SetChangedControl | 432~442 | From Site 결과 dr1, drRow, drtmp 의 CODE, NAME |
| [SCP0031_GlobalPSI.cs:457](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L457) | SetChangedControl | 457~467 | To Site 결과 dr1, drRow, drtmp 의 CODE, NAME |
| [SCP0031_GlobalPSI.cs:532](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L532) | FindData_Main | 532 | GetCheckedListValue 조회 파라미터 |
| [SCP0031_GlobalPSI.cs:634](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L634) | Set_SumValues | 634 | dsBinding.Tables[0].Columns["measure"] |
| [SCP0031_GlobalPSI.cs:935](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L935) | BtnItem_Id_Click | 935 | txtItemId.Text = itemId |
| [SCP0031_GlobalPSI.cs:1062](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L1062) | SCPPlan.GetPeriodRange | 1062~1063 | HORIZON_END_DATE, DIFF_WEEK |
| [SCP0031_GlobalPSI.Designer.cs:938](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.Designer.cs#L938) | InitializeComponent | 938 | 폼 Text "Shipment Plan SEMI" |

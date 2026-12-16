# SCP0018 소스 링크

기준 폴더: `06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0018_WaterfallShipmentPlanSemi.cs:199](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L199) | InitControls | 199 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0018_WaterfallShipmentPlanSemi.cs:585](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L585) | SetChangedControl | 585 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0018_WaterfallShipmentPlanSemi.cs:590](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L590) | SetChangedControl | 590 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0018_WaterfallShipmentPlanSemi.cs:680](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L680) | FindData_Main | 680 | SCP.SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL |
| [SCP0018_WaterfallShipmentPlanSemi.cs:999](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L999) | GetSpdTitle | 999 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO |
| [SCP0018_WaterfallShipmentPlanSemi.cs:999](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L999) | GetSpdTitle | 999 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |

## 2. 주석 처리된 호출

| 파일 | 줄 | 내용 |
|---|---:|---|
| [SCP0018_WaterfallShipmentPlanSemi.cs:1024](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L1024) | 1024 | SCP.GET_DATE_RANGE_1MONTH 주석 처리됨 |
| [SCP0018_WaterfallShipmentPlanSemi.cs:1025](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L1025) | 1025 | SCP.SCM0001_GET_SCP_PERIOD 주석 처리됨 |

## 3. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0018_WaterfallShipmentPlanSemi.Designer.cs:272](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.Designer.cs#L272) | InitializeComponent | 272 | chkSum.CheckedChanged += chkSum_CheckedChanged |
| [SCP0018_WaterfallShipmentPlanSemi.cs:161](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L161) | .ctor | 161 | this.Load += Form_Load |
| [SCP0018_WaterfallShipmentPlanSemi.cs:487](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L487) | InitEvent | 487 | cboDivision.SelectedIndexChanged += CboDivision_SelectedIndexChanged1 |
| [SCP0018_WaterfallShipmentPlanSemi.cs:488](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L488) | InitEvent | 488 | clbVersion.SelectedIndexChanged += ClbVersion_SelectedIndexChanged |
| [SCP0018_WaterfallShipmentPlanSemi.cs:489](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L489) | InitEvent | 489 | cboBucketType.SelectedIndexChanged += CboBucketType_SelectedIndexChanged |
| [SCP0018_WaterfallShipmentPlanSemi.cs:492](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L492) | InitEvent | 492 | btnItem_Id.Click += BtnItem_Id_Click |
| [SCP0018_WaterfallShipmentPlanSemi.cs:493](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L493) | InitEvent | 493 | btnMeasure.Click += btnMeasure_Click |
| [SCP0018_WaterfallShipmentPlanSemi.cs:494](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L494) | InitEvent | 494 | chkSum.CheckedChanged += ChkSum_CheckedChanged |
| [SCP0018_WaterfallShipmentPlanSemi.cs:496](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L496) | InitEvent | 496 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [SCP0018_WaterfallShipmentPlanSemi.cs:497](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L497) | InitEvent | 497 | spdMain.TopChange += SpdMain_TopChange |

## 4. Grid 정의

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0018_WaterfallShipmentPlanSemi.cs:212](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L212) | CreateSpread | 212 | AddSheet "Waterfall Shipment Plan" 헤더 3행 |
| [SCP0018_WaterfallShipmentPlanSemi.cs:224](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L224) | InitSpread_2 | 224 | GetSpdTitle 호출 |
| [SCP0018_WaterfallShipmentPlanSemi.cs:226](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L226) | InitSpread_2 | 226 | SetSheetHeaderColumn(spreadInfo, 3) 메타 컬럼 생성 |
| [SCP0018_WaterfallShipmentPlanSemi.cs:228](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L228) | InitSpread_2 | 228 | InitSpreadDateColumn 호출 |
| [SCP0018_WaterfallShipmentPlanSemi.cs:230](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L230) | InitSpread_2 | 230 | SetSpreadColumn 호출 |
| [SCP0018_WaterfallShipmentPlanSemi.cs:234](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L234) | InitSpread_2 | 234 | GetCheckedListValue |
| [SCP0018_WaterfallShipmentPlanSemi.cs:238](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L238) | InitSpread_2 | 238~246 | EE 외 division 3개 컬럼 숨김, EE 표시 |
| [SCP0018_WaterfallShipmentPlanSemi.cs:252](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L252) | InitSpread | 252~275 | InitSheet, 하드코딩 컬럼 21개 |
| [SCP0018_WaterfallShipmentPlanSemi.cs:278](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L278) | InitSpread | 278~298 | ColumnHeaderSpan 3행 병합 |
| [SCP0018_WaterfallShipmentPlanSemi.cs:300](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L300) | InitSpread | 300~306 | GetSpdTitle, InitSpreadDateColumn, SetSpreadColumn |
| [SCP0018_WaterfallShipmentPlanSemi.cs:344](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L344) | InitSpreadDateColumnISO | 344~352 | ISO 주차 날짜 컬럼 DB루프 |
| [SCP0018_WaterfallShipmentPlanSemi.cs:413](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L413) | InitSpreadDateColumnNotISO | 413~470 | 일, 주, 월 날짜 컬럼 DB루프와 헤더 병합 |
| [SCP0018_WaterfallShipmentPlanSemi.cs:477](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L477) | InitSpreadDateColumn | 477, 481 | WEEKLY_ISO 분기 |
| [SCP0018_WaterfallShipmentPlanSemi.cs:524](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L524) | SetSpreadColumn | 524~566 | Bucket별 날짜 컬럼 Visible |

## 5. 컨트롤 상태 변경, 값 읽기

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0018_WaterfallShipmentPlanSemi.cs:577](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L577) | SetChangedControl | 577 | GetCheckedListValue |
| [SCP0018_WaterfallShipmentPlanSemi.cs:603](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L603) | SetChangedControl | 603, 607 | clbElecType.Enabled false, true |
| [SCP0018_WaterfallShipmentPlanSemi.cs:653](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L653) | FindData_Main | 653, 654, 661, 662 | GetCheckedListValue 조회 파라미터 |
| [SCP0018_WaterfallShipmentPlanSemi.cs:852](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L852) | SetOperationGroupByDivision | 852 | GetCheckedListValue |
| [SCP0018_WaterfallShipmentPlanSemi.cs:1033](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L1033) | GetDayRange | 1033 | GetCheckedListValue |
| [SCP0018_WaterfallShipmentPlanSemi.cs:1150](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L1150) | BtnItem_Id_Click | 1150 | txtItemId.Text = sItemId |

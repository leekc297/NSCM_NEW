# SCP0017 소스 링크

기준 폴더: `06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\`
cs = SCP0017_WaterfallProductionPlan.cs, Designer = SCP0017_WaterfallProductionPlan.Designer.cs

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| cs | 필드 dtElectrodeType | 301 | biz:CommonData.CommonDataList [code=LookupCommon] |
| cs | SetQueryInfoGetModel | 1381 | SCP.SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL |
| cs | FindData_Line | 1498 | SCP.SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL |
| cs | GetDivision | 2441 | SCM.SCM0001_GET_DIVISION |
| cs | SetChangedPeriod | 2456 | biz:CommonData.CommonDataList [code=PERIOD_{p:value}] |
| cs | SetChangedPeriod | 2460 | biz:CommonData.CommonDataList [code=PERIOD2_{p:value}] |
| cs | GetSpdTitle | 2518 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO |
| cs | GetSpdTitle | 2518 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |

## 2. 주석 처리된 호출

| 파일 | 줄 | 내용 |
|---|---:|---|
| cs | 1225 | DM.DM0003_GET_BUCKET_TYPE_CODE 주석 처리됨 |
| cs | 2495 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN 주석 처리됨 |
| cs | 2532 | SCP.GET_DATE_RANGE_1MONTH 주석 처리됨 |
| cs | 2537 | SCP.SCM0001_GET_SCP_PERIOD 주석 처리됨 |

## 3. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| cs | .ctor | 411 | this.Load += Form_Load |
| cs | InitEvent | 870 | btnMeasure.Click += btnMeasure_Click |
| cs | InitEvent | 871 | btnItemId.Click += btnItemId_Click |
| cs | InitEvent | 872 | btnColumn.Click += btnColumn_Click |
| cs | InitEvent | 874 | cboDivision.SelectedIndexChanged += cboDivision_SelectedIndexChanged |
| cs | InitEvent | 875 | cboOperationGroup.SelectedIndexChanged += cboOperationGroup_SelectedIndexChanged |
| cs | InitEvent | 876 | clbPlantSite.SelectedIndexChanged += clbPlantSite_SelectedIndexChanged |
| cs | InitEvent | 877 | clbVersion.SelectedIndexChanged += cboVersion_SelectedIndexChanged |
| cs | InitEvent | 878 | cboBucketType.SelectedIndexChanged += cboBucketType_SelectedIndexChanged |
| cs | InitEvent | 879 | chkSum.CheckedChanged += chkSum_CheckedChanged |
| cs | InitEvent | 880 | clbUOM.SelectedIndexChanged += clbUOM_SelectedIndexChanged |
| cs | InitEvent | 881 | chkALL.CheckedChanged += chkAll_CheckedChanged |
| cs | InitEvent | 884 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| cs | InitEvent | 886 | spdMain.TopChange += SpdMain_TopChange |

## 4. Grid 구성 코드

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| cs | CreateSpread | 541 | AddSheet MODEL |
| cs | CreateSpread | 542, 548 | GetSheetInfo, ChangeSheet |
| cs | InitSpread_2 | 559 | InitSheet |
| cs | InitSpread_2 | 561 | GetSpdTitle 호출 |
| cs | InitSpread_2 | 563 | SetSheetHeaderColumn2(헤더 3행, chkAll, MEASURE_NAME) |
| cs | InitSpread_2 | 565, 567 | InitSpreadDateColumn, SetSpreadColumn |
| cs | InitSpread | 580 | GetSpdTitle 호출 |
| cs | InitSpread | 620 | SetSheetHeaderColumn(헤더 3행), 조건 SheetName == "MODEL" |
| cs | InitSpread | 622, 624 | InitSpreadDateColumn, SetSpreadColumn |
| cs | InitSpread | 632, 633 | EE 외 division: ORIGIN_DIVISION_ID, ELECTRODE_TYPE 숨김 |
| cs | InitSpread | 637, 638 | EE division: ORIGIN_DIVISION_ID, ELECTRODE_TYPE 표시 |
| cs | InitSpreadDateColumn | 708, 712 | WEEKLY_ISO면 ISO 메서드, 그 외 NotISO 메서드 |
| cs | InitSpreadDateColumnISO | 747 | AddNumColumn, 폭 100 |
| cs | InitSpreadDateColumnISO | 753~755 | 헤더 0행 MMDD_LABEL_NAME, 1행 COLUMN_LABEL_NAME, 2행 "SUM" |
| cs | InitSpreadDateColumnNotISO | 823 | AddNumColumn, 폭 70 |
| cs | InitSpreadDateColumnNotISO | 827 | SAT 파랑, SUN 빨강 ForeColor |
| cs | InitSpreadDateColumnNotISO | 834~864 | LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME 헤더 병합, "SUM" |
| cs | cboBucketType_SelectedIndexChanged | 1033~1048 | GetSpdTitle, SetSheetHeaderColumn2, InitSpreadDateColumn, SetSpreadColumn |
| cs | chkSum_CheckedChanged | 1091~1101 | SetSpreadColumn(siMain, siLine) |
| cs | SetSpreadColumn | 1175~1211 | Bucket별 컬럼 Visible |
| cs | InitSpreadMain | 1327 | ChangeSheet |
| cs | AfterFindDataModel | 1349 | 조회 행 0 초과 시 SetSpreadColumn |
| cs | FindData_Line | 1535 | SetSpreadColumn(siLine) |
| cs | SetColumnModelVisible | 2314, 2317 | _operation_group A 표시, P 숨김 |
| Designer | InitializeComponent | 1218~1221 | 헤더 정렬 General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced |

## 5. 데이터 컬럼 읽기

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| cs | InitUOM | 461, 462 | r1["CODE"], r1["NAME"] |
| cs | InitUOM | 465, 466 | r2["CODE"], r2["NAME"] |
| cs | CalculateSum | 1757, 2115 | dr["measure"] |
| cs | SetChangedPeriod | 2451 | GetCheckedListValue |
| cs | SetChangedPeriod | 2467, 2468 | dt.Rows[0]["FROM_VALUE"], ["TO_VALUE"] |
| cs | getDivision 외 | 68, 82, 96, 166, 180, 185, 260 | GetCheckedListValue(getDivision, getOperationGroup, getPlantSite, getVersion, getLine 2건, getUOM) |

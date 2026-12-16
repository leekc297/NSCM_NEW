# SCP0024 소스 링크

기준 경로: `06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\`
- CS = `SCP0024_ProductionPlanFix.cs`
- DS = `SCP0024_ProductionPlanFix.Designer.cs`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| CS | <field:dtElectrodeType> | 291 | biz:CommonData.CommonDataList [code=LookupCommon], 진입점 미연결 |
| CS | GetBucketType | 765 | DM.DM0003_GET_BUCKET_TYPE_CODE |
| CS | FindData_Main | 876 | SCP.SCP0024_GET_PRODUCTION_PLAN_FIX |
| CS | SaveData | 1012 | SCP.SCP0024_SAVE_PRODUCTION_PLAN_FIX, 진입점 미연결 |
| CS | GetSpdTitle | 1151 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| CS | GetLastRange | 1177 | SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD |
| CS | GetDayRange | 1190 | SCP.SCM0001_GET_SCP_DAY_PERIOD |
| CS | SaveData_FixInfo_U | 1494 | biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveProductionPlanFix] |
| CS | SaveData_FixInfo_U | 1494 | SCP\Analysis\SCP0024_ProductionPlanFix#SaveProductionPlanFix → SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET |
| CS | SCM_SYS_LOG_BATCH | 1553 | SCP.PR_SCM_SYS_LOG_BATCH |
| CS | SaveData_FixInfo | 1684 | SCP.SCP0024_SAVE_PRODUCTION_PLAN_FIX, 진입점 미연결 |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| CS | .ctor | 387 | this.Load += Form_Load |
| CS | InitEvent | 570 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| CS | InitEvent | 572 | spdMain.TopChange += SpdMain_TopChange |
| CS | InitEvent | 575 | cboBucketType.SelectedIndexChanged += cboBucketType_SelectedIndexChanged |
| CS | InitEvent | 576 | chkSum.CheckedChanged += chkSum_CheckedChanged |
| CS | InitEvent | 577 | btnItemId.Click += btnItemId_Click |
| CS | InitEvent | 579 | cboOperationGroup.SelectedIndexChanged += CboOperationGroup_SelectedIndexChanged |
| CS | InitEvent | 581 | cboDivision.SelectedIndexChanged += CboDivision_SelectedIndexChanged |
| CS | InitEvent | 582 | clbPlantSite.SelectedIndexChanged += ClbPlantSite_SelectedIndexChanged |
| CS | InitEvent | 584 | btnUnfix.Click += BtnUnfix_Click |
| CS | InitEvent | 586 | btnW26.Click += BtnW26_Click |
| CS | InitEvent | 587 | btnW52.Click += BtnW52_Click |
| CS | InitEvent | 588 | btnWLast.Click += BtnWLast_Click |

## 3. 조회 조건 값 수집 (GetCheckedListValue, CODE 컬럼)

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| CS | getDivision | 58 | Division 값 |
| CS | getOperationGroup | 82 | Operation Group 값 |
| CS | getPlantSite | 106 | Plant Site 값 |
| CS | getLine | 131 | Line 값 |
| CS | getElectrodeType | 227 | Electrode 값 |

## 4. Grid 정의

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| CS | CreateSpread | 449 | AddSheet(spdMain, Model, Model, 3, 1, 35) |
| CS | CreateSpread | 450 | GetSheetInfo(spdMain.Name, 0) |
| CS | CreateSpread | 452 | ChangeSheet |
| CS | InitSpread | 459 | GetSpdTitle |
| CS | InitSpread | 463 | InitSheet(Model) |
| CS | InitSpread | 465 | SetSheetHeaderColumn(spdInfo, 3) |
| CS | InitSpread | 467 | InitSpreadDateColumn(spdInfo, spdInfo.nIdxData) |
| CS | InitSpread | 469 | SetSpreadColumn(siMain) |
| CS | InitSpread | 475 | ORIGIN_DIVISION_ID Visible=false (EE 외) |
| CS | InitSpread | 476 | ELECTRODE_TYPE Visible=false (EE 외) |
| CS | InitSpread | 480 | ORIGIN_DIVISION_ID Visible=true (EE) |
| CS | InitSpread | 481 | ELECTRODE_TYPE Visible=true (EE) |
| CS | InitSpreadDateColumn | 520 | "B_" 컬럼 AddTextColumn 폭 0, 숨김 |
| CS | InitSpreadDateColumn | 524 | 날짜 컬럼 AddTextColumn 폭 70 |
| CS | InitSpreadDateColumn | 528 | SAT 파란색, SUN 빨간색 |
| CS | InitSpreadDateColumn | 535, 536, 541, 542, 550, 551, 561~564 | ColumnHeaderSpan, "SUM" 헤더 |
| CS | cboBucketType_SelectedIndexChanged | 644 | SetSpreadColumn(siMain) |
| CS | chkSum_CheckedChanged | 706 | SetSpreadColumn(siMain) |
| CS | SetSpreadColumn | 719, 724 | DAILY 표시 전환 |
| CS | SetSpreadColumn | 731, 735, 740 | WEEKLY 표시 전환 |
| CS | SetSpreadColumn | 747, 751 | MONTHLY 표시 전환 |
| CS | FindData_Main | 919 | 행이 있으면 SetSpreadColumn(siMain) |
| DS | InitializeComponent | 928~931 | 헤더 스타일 ColumnHeaderDefaultEnhanced, 정렬 General, NoteIndicatorColor Red |

## 5. 컨트롤 속성 변경 (코드)

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| CS | DefineProperty | 409 | chkSum.Checked = false |
| CS | InitControls | 444 | btnWLast.Text = "W" + dailyPlanPeriod |
| CS | btnItemId_Click | 660 | txtItemId.Text = itemId |
| CS | SetChangedControl | 836 | cboElectrode.Enabled = false |
| CS | SetChangedControl | 840 | cboElectrode.Enabled = true |
| CS | CboDivision_SelectedIndexChanged | 1116 | btnWLast.Text = "W" + dailyPlanPeriod |

## 6. 저장 파라미터, 결과 읽기

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| CS | SaveData_FixInfo_U | 1393~1405 | dr["p_active_flag"] ~ dr["p_user_id"] 13개, 1차 블록 |
| CS | SaveData_FixInfo_U | 1445~1457 | 같은 13개, 2차 블록 |
| CS | SaveData_FixInfo_U | 1499, 1507 | result.Rows[0]["result_code"] |
| CS | SaveData_FixInfo_U | 1502 | result.Rows[0]["result_cnt"] |
| CS | SaveData_FixInfo_U | 1509 | result.Rows[0]["err_message"] |
| CS | SaveData_FixInfo | 1719 | dtErr.Rows[0]["ERR_MESSAGE"] |

## 7. Designer 배치

| 파일 | 대상 | 줄 | 내용 |
|---|---|---:|---|
| DS | usrConditionPanel1 | 133, 136, 138 | Dock Top, 1294x70, HidePanel |
| DS | usrLayoutControl2 | 157, 162 | Dock Fill, 1294x70 |
| DS | layoutControlGroup2 | 714 | 1294x74 |
| DS | spdMain | 906, 911 | Dock Fill, 1294x579 |
| DS | chkSum | 507, 538 | Checked true, Text "Sum" |
| DS | btnWLast, btnW52, btnW26 | 248, 284, 320 | Text "W", "W52", "W26" |
| DS | btnUnfix | 687 | Text "Unfix" |
| DS | LayoutControlItem Text | 723, 734, 747, 760, 771, 782, 813, 898 | Division*, Operation Group*, Plant Site, Bucket, Line, Material, Electrode, Period* |
| DS | this | 963 | Text "Production Plan Fix" |

# SCP0125 소스 링크

기준 경로: AS-IS 소스 루트 아래 `06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0125_Workbench.cs:61](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L61) | 필드 dtFcstType | 61 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0125_Workbench.cs:62](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L62) | 필드 dtIncoterms | 62 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0125_Workbench.cs:63](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L63) | 필드 dtStockType | 63 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0125_Workbench.cs:64](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L64) | 필드 dtDivision_GM | 64 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0125_Workbench.cs:68](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L68) | 필드 dtBefore_YN | 68 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0125_Workbench.cs:241](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L241) | GetSearchInfo | 241 | SCP.SCP0125_GET_SEARCH_INFO |
| [SCP0125_Workbench.cs:659](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L659) | FindData_Main | 659 | SCP.SCP0125_GET_MKT_FCST_ADJ |
| [SCP0125_Workbench.cs:659](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L659) | FindData_Main | 659 | SCP.SCP0125_GET_STOCK_ADJ |
| [SCP0125_Workbench.cs:659](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L659) | FindData_Main | 659 | SCP.SCP0125_GET_STOCK_ADJ_UC |
| [SCP0125_Workbench.cs:659](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L659) | FindData_Main | 659 | SCP.SCP0125_GET_STOCK_ELEC_PLNT |
| [SCP0125_Workbench.cs:659](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L659) | FindData_Main | 659 | SCP.SCP0125_GET_STOCK_ELEC_PLNT_UC |
| [SCP0125_Workbench.cs:659](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L659) | FindData_Main | 659 | SCP.SCP0125_GET_MKT_FCST_ELEC_DEMAND |
| [SCP0125_Workbench.cs:659](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L659) | FindData_Main | 659 | SCP.SCP0125_GET_STOCK_SECOND_OCV |
| [SCP0125_Workbench.cs:1100](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L1100) | Save_Data | 1100 | SCP.SCP0125_SAVE_MKT_FCST_ADJ |
| [SCP0125_Workbench.cs:1400](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L1400) | Save_Data | 1400 | SCP.SCP0125_SAVE_STOCK_ADJ |
| [SCP0125_Workbench.cs:1661](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L1661) | Save_Data | 1661 | SCP.SCP0125_SAVE_MKT_FCST_ELEC_DEMAND |
| [SCP0125_Workbench.cs:1923](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L1923) | Save_SecondOcv | 1923 | SCP.SCP0125_SAVE_STOCK_SECOND_OCV |

## 2. 이벤트 연결

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0125_Workbench.cs:164](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L164) | .ctor | 164 | this.Load += Form_Load |
| [SCP0125_Workbench.cs:427](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L427) | InitEvent | 427 | cboDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |
| [SCP0125_Workbench.cs:428](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L428) | InitEvent | 428 | cboPlanDate.SelectedIndexChanged += CboPlanDate_SelectedIndexChanged |
| [SCP0125_Workbench.cs:430](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L430) | InitEvent | 430 | spdMain.CellClick += spdMain_CellClick |
| [SCP0125_Workbench.cs:431](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L431) | InitEvent | 431 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [SCP0125_Workbench.cs:432](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L432) | InitEvent | 432 | spdMain.ActiveSheetChanged += SpdMain_ActiveSheetChanged |
| [SCP0125_Workbench.cs:433](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L433) | InitEvent | 433 | spdMain.ActiveSheetChanging += spdSub_ActiveSheetChanging |
| [SCP0125_Workbench.cs:434](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L434) | InitEvent | 434 | spdMain.ClipboardPasted += SpdMain_ClipboardPasted |
| [SCP0125_Workbench.cs:435](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L435) | InitEvent | 435 | spdMain.ComboSelChange += SpdMain_ComboSelChange |

## 3. Grid 시트, 컬럼 정의

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0125_Workbench.cs:312](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L312) | CreateSpread | 312~316 | AddSheet MKT FCST, Stock, Stock(Elec. Plant), Elec. Demand, Stock(2nd OCV) |
| [SCP0125_Workbench.cs:318](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L318) | CreateSpread | 318~333 | GetSheetInfo 시트 5개 |
| [SCP0125_Workbench.cs:336](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L336) | CreateSpread | 336 | ChangeSheet |
| [SCP0125_Workbench.cs:355](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L355) | InitSpread | 345, 355 | MKT FCST InitSheet, SetSheetHeaderColumn |
| [SCP0125_Workbench.cs:375](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L375) | InitSpread | 360, 363~364, 375 | Stock InitSheet, drLine CODE/NAME, SetSheetHeaderColumn |
| [SCP0125_Workbench.cs:383](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L383) | InitSpread | 381, 383 | Stock(Elec. Plant) InitSheet, SetSheetHeaderColumn |
| [SCP0125_Workbench.cs:390](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L390) | InitSpread | 388, 390 | Elec. Demand InitSheet, SetSheetHeaderColumn |
| [SCP0125_Workbench.cs:399](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L399) | InitSpread | 397, 399 | Stock(2nd OCV) InitSheet, SetSheetHeaderColumn |
| [SCP0125_Workbench.cs:409](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L409) | InitSpread | 409~410 | ChangeSheet(0), ChangeActiveSheet MKT FCST |
| [SCP0125_Workbench.cs:418](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L418) | SetSpreadInit | 418~422 | ChangeSheet(0), InitSheet(0), SetSheetHeaderColumnSCP |
| [SCP0125_Workbench.cs:440](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L440) | SetVisibleSheetColumns | 440 | GetCheckedListValue (division) |
| [SCP0125_Workbench.cs:447](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L447) | SetVisibleSheetColumns | 447~453 | MKT FCST PROJECT_CODE, PROJECT_CODE_40 표시 전환 |
| [SCP0125_Workbench.cs:461](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L461) | SetVisibleSheetColumns | 461~468 | Stock LINE_ID, BEFORE_DEGAS 표시 전환 (81_UC) |
| [SCP0125_Workbench.cs:473](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L473) | SetVisibleSheetColumns | 473 | Elec. Demand LINE_ID 표시 |
| [SCP0125_Workbench.cs:516](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L516) | EditButton | 516 | GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) |
| [SCP0125_Workbench.cs:561](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L561) | FindData_Main | 561, 564 | MKT FCST 분기, GetCheckedListValue |
| [SCP0125_Workbench.cs:572](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L572) | FindData_Main | 572, 577 | Stock 분기, GetCheckedListValue |
| [SCP0125_Workbench.cs:588](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L588) | FindData_Main | 588, 593 | Stock(Elec. Plant) 분기, GetCheckedListValue |
| [SCP0125_Workbench.cs:603](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L603) | FindData_Main | 603 | Elec. Demand 분기 |
| [SCP0125_Workbench.cs:612](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L612) | FindData_Main | 612 | Stock(2nd OCV) 분기 |
| [SCP0125_Workbench.Designer.cs:428](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.Designer.cs#L428) | InitializeComponent | 428~431 | 컬럼 헤더 스타일 HorizontalAlignment, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced, VerticalAlignment |

## 4. 데이터 컬럼 읽기, 조회조건 값

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0125_Workbench.cs:214](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L214) | InitControls | 214~216 | dr CODE, NAME, DIVISION_ID / dtPlantSiteAll PLANT_ID, DIVISION_ID |
| [SCP0125_Workbench.cs:256](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L256) | RefreshPlanDate | 256 | GetCheckedListValue |
| [SCP0125_Workbench.cs:268](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L268) | RefreshPlanDate | 268 | dpPlanDate_Days.Text = DateTime.Now.ToShortDateString() |
| [SCP0125_Workbench.cs:283](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L283) | RefreshVersionNo | 283~284 | GetCheckedListValue 2회 |
| [SCP0125_Workbench.cs:294](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L294) | RefreshSiteByDivision | 294 | GetCheckedListValue |
| [SCP0125_Workbench.cs:732](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L732) | Insert_Row | 732 | dtVersionNo 필터(DIVISION_ID, CODE) 결과 YYYYMMDD |
| [SCP0125_Workbench.cs:2039](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L2039) | SpdMain_ActiveSheetChanged | 2039 | dpPlanDate_Days.Text = DateTime.Now.ToShortDateString() |
| [SCP0125_Workbench.cs:2247](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L2247) | SpdMain_ClipboardPasted | 2247 | dtFcstType NAME → CODE |
| [SCP0125_Workbench.cs:2264](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L2264) | SpdMain_ClipboardPasted | 2264 | dtStockType NAME → CODE |
| [SCP0125_Workbench.cs:2306](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L2306) | SpdMain_ComboSelChange | 2306 | dtFcstType NAME → CODE |
| [SCP0125_Workbench.cs:2315](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L2315) | SpdMain_ComboSelChange | 2315 | dtStockType NAME → CODE |
| [SCP0125_Workbench.cs:2328](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L2328) | SpdMain_ComboSelChange | 2328 | dtPlant.Rows[0] PLANT_ID |
| [SCP0125_Workbench.cs:2347](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L2347) | SpdMain_ComboSelChange | 2347 | dtPlant.Rows[0] PLANT_ID |
| [SCP0125_Workbench.cs:2369](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L2369) | SpdMain_ComboSelChange | 2369 | dtStockType NAME → CODE |
| [SCP0125_Workbench.cs:2386](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L2386) | GetOperationByLine | 2386 | dtPlant.Rows[0] PLANT_ID |
| [SCP0125_Workbench.cs:2393](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L2393) | GetOperationByLine | 2393 | dtTemp.Rows[0] OPERATION_ID |

## 5. 컨트롤 선언, 속성 (Designer.cs)

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0125_Workbench.Designer.cs:33](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.Designer.cs#L33) | 필드 선언 | 33~54 | 컨트롤 22개 |
| [SCP0125_Workbench.Designer.cs:98](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.Designer.cs#L98) | InitializeComponent | 98~103 | usrConditionPanel1 Dock Top, 1093x45, HidePanel |
| [SCP0125_Workbench.Designer.cs:318](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.Designer.cs#L318) | InitializeComponent | 311~318 | lciVersion "MKT FCST Ver." → cboVersion |
| [SCP0125_Workbench.Designer.cs:334](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.Designer.cs#L334) | InitializeComponent | 327~334 | lciPlanDate "Plan Date" → cboPlanDate |
| [SCP0125_Workbench.Designer.cs:343](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.Designer.cs#L343) | InitializeComponent | 343~349 | Division → cboDivision |
| [SCP0125_Workbench.Designer.cs:372](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.Designer.cs#L372) | InitializeComponent | 365~372 | layoutControlItem1 "Nick Name" → txtNickName |
| [SCP0125_Workbench.Designer.cs:384](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.Designer.cs#L384) | InitializeComponent | 377~384 | layoutControlItem3 "Model" → txtItem |
| [SCP0125_Workbench.Designer.cs:398](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.Designer.cs#L398) | InitializeComponent | 391~398 | lciPlanDate_Days "Plan Date" → dpPlanDate_Days |
| [SCP0125_Workbench.Designer.cs:406](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.Designer.cs#L406) | InitializeComponent | 406~411 | spdMain Dock Fill, 1093x529 |
| [SCP0125_Workbench.Designer.cs:469](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.Designer.cs#L469) | InitializeComponent | 469 | 폼 Text "SCP0125_Workbench" |

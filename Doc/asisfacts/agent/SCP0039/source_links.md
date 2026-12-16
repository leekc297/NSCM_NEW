# SCP0039 소스 링크

기준 폴더: AS-IS `06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0039_ValidationMaster.cs:248](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L248) | GetSearchInfo | 248 | SCP.SCP0121_GET_SEARCH_INFO 호출 |
| [SCP0039_ValidationMaster.cs:520](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L520) | getLookupMasterValidation | 520 | SCM.SCM0003_GET_LOOKUP_MASTER_DETAIL 호출 |
| [SCP0039_ValidationMaster.cs:556](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L556) | FindDataAll | 556 | FindData 호출, 프로시저명 `{?arg:pProcedureNm}` UNRESOLVED |
| [SCP0039_ValidationMaster.cs:623](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L623) | FindData | 623 | `{p:pProcedureNm}` 파라미터로 FoxQuery 호출 |
| [SCP0039_ValidationMaster.cs:990](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L990) | SpdMain_CellClick | 990 | FindData 호출, 프로시저명 `{?arg:pProcedureNm}` UNRESOLVED |
| [SCP0039_ValidationMaster.cs:1144](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L1144) | GoPage | 1144 | MenuContainer.UP_FX_GetGSCMAuthenticationMenuList 호출 |
| [SCP0039_ValidationMaster.cs:1238](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L1238) | SetCalendar | 1238 | biz:CommonData.CommonDataList [code=PERIOD_DEFAULT], Data.CallBizCommonData 경유 |
| [SCP0039_ValidationMaster.cs:1255](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L1255) | SetCalendar | 1255 | biz:CommonData.CommonDataList [code=CalendarMonth], Data.Common Type.CalendarMonth 경유 |

## 2. 이벤트 등록

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0039_ValidationMaster.Designer.cs:274](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.Designer.cs#L274) | InitializeComponent | 274 | btnItemId.Click += btnItemId_Click_1 |
| [SCP0039_ValidationMaster.cs:146](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L146) | .ctor | 146 | Load += Form_Load |
| [SCP0039_ValidationMaster.cs:161](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L161) | .ctor | 161 | Load += Form_Load |
| [SCP0039_ValidationMaster.cs:437](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L437) | InitEvent | 437 | spdMain.CellClick += SpdMain_CellClick |
| [SCP0039_ValidationMaster.cs:444](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L444) | InitEvent | 444 | cboDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |
| [SCP0039_ValidationMaster.cs:445](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L445) | InitEvent | 445 | clbPlanGroup.SelectedIndexChanged += ClbPlanGroup_SelectedIndexChanged |
| [SCP0039_ValidationMaster.cs:446](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L446) | InitEvent | 446 | btnSearch.Click += BtnSearch_Click |
| [SCP0039_ValidationMaster.cs:447](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L447) | InitEvent | 447 | FormClosing += SCP0039_ValidationMaster_FormClosing |

## 3. Grid 코드

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0039_ValidationMaster.cs:269](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L269) | CreateSpread | 269 | spdMain AddSheet 'Validation Info' |
| [SCP0039_ValidationMaster.cs:270](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L270) | CreateSpread | 270 | GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) |
| [SCP0039_ValidationMaster.cs:382](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L382) | InitSpread | 382~383 | SheetName == "Validation Info" 이면 InitSheet, SetSheetHeaderColumn |
| [SCP0039_ValidationMaster.cs:426](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L426) | InitSpread | 426~427 | 그 외 시트 InitSheet, SetSheetHeaderColumn |
| [SCP0039_ValidationMaster.cs:452](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L452) | RefreshPlanGroupByDivision | 452 | GetCheckedListValue |
| [SCP0039_ValidationMaster.cs:463](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L463) | SetVisibleSheetColumns | 463~465 | IsPopup 아님: IMPACT 0 false, QUERY 70 true, OPEN 70 true |
| [SCP0039_ValidationMaster.cs:469](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L469) | SetVisibleSheetColumns | 469~471 | IsPopup: IMPACT 70 true, QUERY 0 false, OPEN 0 false |
| [SCP0039_ValidationMaster.cs:544](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L544) | FindDataAll | 544 | GetCheckedListValue |
| [SCP0039_ValidationMaster.cs:609](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L609) | FindData | 609, 629 | GetCheckedListValue |
| [SCP0039_ValidationMaster.cs:648](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L648) | FindData | 648~649 | ds.Tables.Count > 0 이면 ChangeSheet, ChangeActiveSheet(sheetName) |
| [SCP0039_ValidationMaster.cs:820](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L820) | InsertBaseRow | 820~851 | dtMasterValidation 값으로 Validation Info 행 생성 |
| [SCP0039_ValidationMaster.cs:876](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L876) | InsertBaseRow | 876~879 | spdProjectRouteInfo 에 VALIDATION_TYPE 이름 시트 AddSheet, GetSheetInfo, ChangeSheet |
| [SCP0039_ValidationMaster.cs:1000](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L1000) | SpdMain_CellClick | 1000~1001 | QUERY, OPEN 외 셀 클릭 시 ChangeSheet, ChangeActiveSheet |
| [SCP0039_ValidationMaster.cs:1247](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L1247) | SetCalendar | 1247~1248 | dt.Rows[0] FROM_VALUE, TO_VALUE 읽음 |
| [SCP0039_ValidationMaster.cs:1264](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L1264) | SetCalendar | 1264 | dtCalendar 루프 AddNumColumn(YYYYMM_NAME, YYYYMM, 75) |
| [SCP0039_ValidationMaster.Designer.cs:424](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.Designer.cs#L424) | InitializeComponent | 424~427 | 컬럼 헤더 정렬, NoteIndicatorColor, Parent |
| [SCP0039_ValidationMaster.Designer.cs:475](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.Designer.cs#L475) | InitializeComponent | 475~478 | 컬럼 헤더 정렬, NoteIndicatorColor, Parent |

## 4. 컨트롤 속성 변경

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0039_ValidationMaster.cs:214](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L214) | InitControls | 214~215 | Division, lciPlanGroup Enabled false |
| [SCP0039_ValidationMaster.cs:223](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L223) | InitControls | 223~224 | Division, lciPlanGroup Enabled true |
| [SCP0039_ValidationMaster.cs:1011](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L1011) | SpdMain_CellClick | 1011~1014 | 조회조건 4개 Enabled true |
| [SCP0039_ValidationMaster.cs:1027](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L1027) | SpdMain_CellClick | 1027, 1032, 1036, 1037 | 조회조건 4개 Enabled false |
| [SCP0039_ValidationMaster.cs:1307](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L1307) | btnItemId_Click | 1307 | txtItemId.Text = sItemId, 이벤트 미연결 |
| [SCP0039_ValidationMaster.cs:1333](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.cs#L1333) | btnItemId_Click_1 | 1333 | txtItemId.Text = sItemId |

## 5. Designer 레이아웃

| 파일 | 줄 | 내용 |
|---|---:|---|
| [SCP0039_ValidationMaster.Designer.cs:105](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.Designer.cs#L105) | 105~110 | usrConditionPanel1 Dock Top, 1093x41, HidePanel |
| [SCP0039_ValidationMaster.Designer.cs:383](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.Designer.cs#L383) | 383~396 | splitContainer1 Dock Fill, 1093x533, SplitterDistance 400 |
| [SCP0039_ValidationMaster.Designer.cs:402](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.Designer.cs#L402) | 402~407 | spdMain Dock Fill, 400x533 |
| [SCP0039_ValidationMaster.Designer.cs:453](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.Designer.cs#L453) | 453~458 | spdProjectRouteInfo Dock Fill, 689x533 |
| [SCP0039_ValidationMaster.Designer.cs:531](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0039_ValidationMaster/SCP0039_ValidationMaster.Designer.cs#L531) | 531 | btnSearch Text "Search" |

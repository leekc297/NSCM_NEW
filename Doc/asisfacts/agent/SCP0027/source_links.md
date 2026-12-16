# SCP0027 소스 링크

기준 폴더: `06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0027_ProjectRoute_Electrode\`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0027_ProjectRoute_Electrode.cs | 필드 dtYesOrNo | 163 | biz:CommonData.YesOrNo (진입점 미연결) |
| SCP0027_ProjectRoute_Electrode.cs | InitControls | 287 | cboValid DataBind, biz:CommonData.YesOrNo |
| SCP0027_ProjectRoute_Electrode.cs | InitControls | 289 | biz:CommonData.CommonDataList [code=LookupCommon] |
| SCP0027_ProjectRoute_Electrode.cs | InitControls | 294 | biz:CommonData.CommonDataList [code=PERIOD_ \|\| PERIOD_DEFAULT] |
| SCP0027_ProjectRoute_Electrode.cs | FindDataMain | 500 | SCP.SCP0027_GET_ProjectRoute_Electrode |
| SCP0027_ProjectRoute_Electrode.cs | SetChangedPeriod | 528 | biz:CommonData.CommonDataList [code=PERIOD_{p:value} \|\| PERIOD_DEFAULT] |
| SCP0027_ProjectRoute_Electrode.cs | SaveData | 698 | SCP.SCP0027_SAVE_PROJECTROUTE_ELECTRODE |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0027_ProjectRoute_Electrode.cs | .ctor | 238 | this.Load += Form_Load |
| SCP0027_ProjectRoute_Electrode.cs | InitEvent | 271 | cboOperationGroup.SelectedIndexChanged += cboOperationGroup_SelectedIndexChanged |
| SCP0027_ProjectRoute_Electrode.cs | InitEvent | 275 | dsdm.Changed += spdMain_Change |
| SCP0027_ProjectRoute_Electrode.cs | InitControls | 296 | clbDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |
| SCP0027_ProjectRoute_Electrode.cs | InitControls | 298 | btnItemId.Click += btnItemId_Click |
| SCP0027_ProjectRoute_Electrode.cs | InitControls | 300 | spdMain.CellClick += SpdMain_CellClick |
| SCP0027_ProjectRoute_Electrode.cs | InitControls | 301 | spdMain.CellDoubleClick += spdMain_CellDoubleClick |
| SCP0027_ProjectRoute_Electrode.cs | BeforeFindData | 349 | dsdm.Changed -= spdMain_Change |
| SCP0027_ProjectRoute_Electrode.cs | AfterFindData | 379 | dsdm.Changed += spdMain_Change |
| SCP0027_ProjectRoute_Electrode.cs | SpdMain_ClipboardPasted | 816 | dsdm.Changed -= spdMain_Change |
| SCP0027_ProjectRoute_Electrode.cs | SpdMain_ClipboardPasted | 821 | dsdm.Changed += spdMain_Change |
| SCP0027_ProjectRoute_Electrode.cs | SpdMain_CellClick | 1017 | dsdm.Changed -= spdMain_Change |
| SCP0027_ProjectRoute_Electrode.cs | SpdMain_CellClick | 1039 | dsdm.Changed += spdMain_Change |

## 3. 조회 조건, Grid, 검증

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0027_ProjectRoute_Electrode.cs | getDivision | 46 | clbDivision GetCheckedListValue (CODE) |
| SCP0027_ProjectRoute_Electrode.cs | getPlantSite | 60 | clbPlantSite GetCheckedListValue (CODE) |
| SCP0027_ProjectRoute_Electrode.cs | getOperationGroup | 74 | GetCheckedListValue (CODE) |
| SCP0027_ProjectRoute_Electrode.cs | CreateSpread | 330 | AddSheet spdMain, SpdSheet.shtMain |
| SCP0027_ProjectRoute_Electrode.cs | CreateSpread | 331 | GetSheetInfo |
| SCP0027_ProjectRoute_Electrode.cs | CreateSpread | 332 | ChangeSheet |
| SCP0027_ProjectRoute_Electrode.cs | InitSpread | 339 | InitSheet siMain.SheetName |
| SCP0027_ProjectRoute_Electrode.cs | InitSpread | 340 | SetSheetHeaderColumn(siMain, 1) |
| SCP0027_ProjectRoute_Electrode.cs | SaveButton | 404 | SaveData 호출 |
| SCP0027_ProjectRoute_Electrode.cs | btnItemId_Click | 481 | txtItemId.Text = sItemId |
| SCP0027_ProjectRoute_Electrode.cs | InsertRow | 554 | DIVISION_ID 셀 콤보 설정 |
| SCP0027_ProjectRoute_Electrode.cs | InsertRow | 558 | GetCheckedListValue (CODE) |
| SCP0027_ProjectRoute_Electrode.cs | RefreshPlantSiteForSpread | 792 | Plant Site 셀 콤보 필터 |
| SCP0027_ProjectRoute_Electrode.cs | spdMain_Change | 938 | drs[0]["nick_name"] |
| SCP0027_ProjectRoute_Electrode.cs | SpdMain_CellClick | 1026 | PLANT_SITE_ID 셀 콤보, division 빈값이면 빈 목록 |
| SCP0027_ProjectRoute_Electrode.cs | checkValidN6 | 1486 | VALID_YN, ORG_TO_YYYYMMDD |
| SCP0027_ProjectRoute_Electrode.cs | checkValidN6 | 1505~1509 | VALID_YN, DIVISION_ID, SCM_SITE_ID, PROJECT_CODE, ITEM_ID, ORG_TO_YYYYMMDD |
| SCP0027_ProjectRoute_Electrode.Designer.cs | InitializeComponent | 354~357 | 컬럼 헤더 정렬, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced |
| SCP0027_ProjectRoute_Electrode.Designer.cs | InitializeComponent | 445 | 폼 Text |

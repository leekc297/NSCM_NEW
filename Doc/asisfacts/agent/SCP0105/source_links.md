# SCP0105 소스 링크

기준 경로: AS-IS 소스 루트 상대 경로 `06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L74) | <field:dtYesOrNo> | 74 | biz:CommonData.YesOrNo (진입점 미연결) |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1316) | GetSpdTitle | 1316 | SCP.SCP0104_GET_SPREAD_TITLE |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L2238) | SetQueryInfoGet | 2238 | SCP.SCP0105_GET_CAPA_SPEED_PLAN_{_sheet_name} (후보 4건) |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L2273) | SetQueryInfoSave | 2273 | SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_{_division_type_name} (후보 2건) |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.Designer.cs#L661) | InitializeComponent | 661 | btnColumn.Click += btnColumn_Click |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L870) | .ctor | 870 | this.Load += Form_Load |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1403) | InitEvent | 1403 | cboDivision.SelectedIndexChanged |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1404) | InitEvent | 1404 | cboVersion.SelectedIndexChanged |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1405) | InitEvent | 1405 | cboVersionSeq.SelectedIndexChanged |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1406) | InitEvent | 1406 | cboProgressStatus.SelectedIndexChanged |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1407) | InitEvent | 1407 | clbSite.SelectedIndexChanged |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1408) | InitEvent | 1408 | clbPlant.SelectedIndexChanged |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1409) | InitEvent | 1409 | clbFactory.SelectedIndexChanged |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1410) | InitEvent | 1410 | clbLine.SelectedIndexChanged |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1411) | InitEvent | 1411 | clbOperation.SelectedIndexChanged |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1413) | InitEvent | 1413 | spdMain.CellClick += SpdMain_CellClick |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1415) | InitEvent | 1415 | btnItemId.Click += btnItem_Click |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1417) | InitEvent | 1417 | rgrpDivisionType.SelectedIndexChanged |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L2068) | AfterFindData | 2068 | _defaultDataModel.Changed -= _defaultDataModel_Changed |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L2071) | AfterFindData | 2071 | _defaultDataModel.Changed += _defaultDataModel_Changed |

## 3. Grid 정의 코드

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L896) | ChangeColumnNameToCodeName | 896 | ColumnName = "CODE" |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L901) | ChangeColumnNameToCodeName | 901 | ColumnName = "NAME" |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1302) | CreateSpread | 1302 | AddSheet(spdMain, SHEETS.ASSEMBLY, SHEETS.ASSEMBLY, 3, 1, 35) |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1303) | CreateSpread | 1303 | AddSheet(spdMain, SHEETS.ELTR, SHEETS.ELTR, 3, 1, 35) |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1343) | InitSpread | 1343 | spdMain.Sheets[i].Visible = (i == this._sheet_idx) |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1346) | InitSpread | 1346 | GetSheetInfo(spdMain.Name, _sheet_idx) |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1350) | InitSpread | 1350 | InitSheet(this._sheet_idx) |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1352) | InitSpread | 1352 | ChangeSheet(this._sheet_idx) |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1357) | RefreshSheetHeader | 1357 | GetSpdTitle |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1359) | RefreshSheetHeader | 1359 | SetSheetHeaderColumnSCP(_si, 3, refreshAllColumn, _fixed_column_name) |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1392) | RefreshColumnsVisible | 1392 | "_ASSIGN_PRIORITY" 컬럼 Resizable = false |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1396) | RefreshColumnsVisible | 1396 | SetVisibleSheetColumn(_si, this.IsEditMode, null) |
| [Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.Designer.cs#L967) | InitializeComponent | 967~970 | 헤더 스타일 ColumnHeaderDefaultEnhanced, NoteIndicatorColor Red |

## 4. 메타·데이터 컬럼 읽기

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L225) | getDivision | 225 | GetCheckedListValueNone (CODE) |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L361) | getSite | 361 | GetCheckedListValueNone (CODE) |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L399) | getPlant | 399 | GetCheckedListValueNone (CODE) |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L423) | getFactory | 423 | GetCheckedListValueNone (CODE) |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L447) | getLine | 447 | GetCheckedListValueNone (CODE) |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L471) | getOperation | 471 | GetCheckedListValueNone (CODE) |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L519) | getElectrodeType | 519 | GetCheckedListValueNone (CODE) |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1061) | GetCurrVersionProgessStatus | 1061 | dtProgressStatusCurr.Rows[0]["PROG_STAT"] |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1161) | RefreshLine | 1161~1190 | _dt.Rows[i] CODE, SEQ1, SEQ2 |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L2034) | SaveButton | 2034 | SaveData 호출 |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L2162) | AfterSaveData | 2162 | result.Tables[0].Rows[0]["result_code"] |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L2165) | AfterSaveData | 2165 | result.Tables[0].Rows[0]["result_cnt"] |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L3130) | ShowItem | 3130 | LookupService.Init (USER_ID) |

## 5. 런타임 속성 변경

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1046) | RefreshPlanType | 1046 | txtPlanType.Text = _plan_type |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L2478) | SetVisibleElectrodeType | 2478 | lciItem.Text = ItemNames.NICK_NAME |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L2485) | SetVisibleElectrodeType | 2485 | lciItem.Text = ItemNames.MODEL |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L3162) | btnItem_Click | 3162 | txtItem.Text = nicknames |

# SCP0108 소스 링크

기준 폴더: `06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L69) | 필드 dtYesOrNo | 69 | biz:CommonData.YesOrNo (진입점 미연결) |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L882) | RefreshBottleneck | 882 | cboBottleneck DataBind → biz:CommonData.YesOrNo |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1179) | GetSpdTitle | 1179 | SCP.SCP0104_GET_SPREAD_TITLE |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1448) | SetQueryInfoGet | 1448 | SCP.SCP0108_GET_CAPA_LOB_CURRENT |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1452) | SetQueryInfoGet | 1452 | SCP.SCP0108_GET_CAPA_LOB |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0108_CAPA_LOB_Report.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.Designer.cs#L208) | InitializeComponent | 208 | btnColumn.Click += btnColumn_Click |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L860) | .ctor | 860 | Load += Form_Load |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1236) | InitEvent | 1236 | cboDivision.SelectedIndexChanged |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1237) | InitEvent | 1237 | cboVersion.SelectedIndexChanged |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1238) | InitEvent | 1238 | cboVersionSeq.SelectedIndexChanged |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1239) | InitEvent | 1239 | clbSite.SelectedIndexChanged |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1240) | InitEvent | 1240 | clbPlant.SelectedIndexChanged |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1241) | InitEvent | 1241 | clbFactory.SelectedIndexChanged |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1242) | InitEvent | 1242 | clbLine.SelectedIndexChanged |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1243) | InitEvent | 1243 | clbOperation.SelectedIndexChanged |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1245) | InitEvent | 1245 | rgrpDivisionType.SelectedIndexChanged |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1247) | InitEvent | 1247 | spdMain.TopChange |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1249) | InitEvent | 1249 | btnItemId.Click += btnItem_Click |

## 3. Grid, 메타 처리

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L890) | ChangeColumnNameToCodeName | 890 | ColumnName = "CODE" |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L895) | ChangeColumnNameToCodeName | 895 | ColumnName = "NAME" |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1167) | CreateSpread | 1167 | AddSheet CURRENT |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1168) | CreateSpread | 1168 | AddSheet CUTOFF |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1199) | InitSpread | 1199 | GetSheetInfo(spdMain.Name, 0) |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1203) | InitSpread | 1203 | InitSheet(_sheet_idx) |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1205) | InitSpread | 1205 | ChangeSheet |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1211) | RefreshSheetHeader | 1211 | GetSpdTitle 호출 |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1213) | RefreshSheetHeader | 1213 | SetSheetHeaderColumnSCP(_si, 3, refreshAllColumn, _fixed_column_name) |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1347) | SetVisibleSheetColumns | 1347 | SetVisibleSheetColumn(_si, this.IsEditMode, null) |
| [SCP0108_CAPA_LOB_Report.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.Designer.cs#L998) | InitializeComponent | 998~1001 | 헤더 정렬, NoteIndicatorColor, Parent 지정 |

## 4. 조회조건 값 수집, 기타

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L148) | GetCurrVersionProgessStatus | 148 | PROG_STAT 읽음 |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L198) | getDivision | 198 | GetCheckedListValueNone (CODE) |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L410) | getSite | 410 | GetCheckedListValueNone (CODE) |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L448) | getPlant | 448 | GetCheckedListValueNone (CODE) |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L472) | getFactory | 472 | GetCheckedListValueNone (CODE) |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L496) | getLine | 496 | GetCheckedListValueNone (CODE) |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L520) | getOperation | 520 | GetCheckedListValueNone (CODE) |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L568) | getElectrodeType | 568 | GetCheckedListValueNone (CODE) |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1015) | RefreshPlanType | 1015 | txtPlanType.Text = _plan_type |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1588) | ShowItem | 1588 | LookupService.Init (USER_ID) |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1610) | btnItem_Click | 1610 | txtItem.Text = nicknames |

# SCP0107 소스 위치

경로 기준: AS-IS 소스 루트 아래 `06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0107_CAPA_TEEP_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/SCP0107_CAPA_TEEP_Report.cs#L70) | <field:dtYesOrNo> | 70 | biz:CommonData.YesOrNo, 진입점 미연결 |
| [SCP0107_CAPA_TEEP_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/SCP0107_CAPA_TEEP_Report.cs#L1204) | GetSpdTitle | 1204 | SCP.SCP0104_GET_SPREAD_TITLE |
| [SCP0107_CAPA_TEEP_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/SCP0107_CAPA_TEEP_Report.cs#L1598) | SetQueryInfoGet | 1598 | SCP.SCP0107_GET_CAPA_TEEP_{?_sheet_name}, 후보 ASSEMBLY, ELTR |
| [SCP0107_CAPAReportPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/POPUP/SCP0107_CAPAReportPopup.cs#L410) | GetTitleSet | 410 | SCM.SCM0002_GET_TITLESET_POPUP |
| [SCP0107_CAPAReportPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/POPUP/SCP0107_CAPAReportPopup.cs#L445) | FindData | 445 | SCP.SCP0083_GET_DIO_REPORT_H |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0107_CAPAReportPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/POPUP/SCP0107_CAPAReportPopup.cs#L82) | .ctor | 82 | this.Load += Form_Load |
| [SCP0107_CAPA_TEEP_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/SCP0107_CAPA_TEEP_Report.cs#L787) | .ctor | 787 | this.Load += Form_Load |
| [SCP0107_CAPA_TEEP_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/SCP0107_CAPA_TEEP_Report.cs#L1321) | InitEvent | 1321 | clbDivision.SelectedIndexChanged |
| [SCP0107_CAPA_TEEP_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/SCP0107_CAPA_TEEP_Report.cs#L1322) | InitEvent | 1322 | cboVersion.SelectedIndexChanged |
| [SCP0107_CAPA_TEEP_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/SCP0107_CAPA_TEEP_Report.cs#L1323) | InitEvent | 1323 | cboVersionSeq.SelectedIndexChanged |
| [SCP0107_CAPA_TEEP_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/SCP0107_CAPA_TEEP_Report.cs#L1324) | InitEvent | 1324 | clbSite.SelectedIndexChanged |
| [SCP0107_CAPA_TEEP_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/SCP0107_CAPA_TEEP_Report.cs#L1325) | InitEvent | 1325 | clbPlant.SelectedIndexChanged |
| [SCP0107_CAPA_TEEP_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/SCP0107_CAPA_TEEP_Report.cs#L1326) | InitEvent | 1326 | clbFactory.SelectedIndexChanged |
| [SCP0107_CAPA_TEEP_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/SCP0107_CAPA_TEEP_Report.cs#L1327) | InitEvent | 1327 | clbLine.SelectedIndexChanged |
| [SCP0107_CAPA_TEEP_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/SCP0107_CAPA_TEEP_Report.cs#L1328) | InitEvent | 1328 | clbOperation.SelectedIndexChanged |
| [SCP0107_CAPA_TEEP_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/SCP0107_CAPA_TEEP_Report.cs#L1330) | InitEvent | 1330 | rgrpDivisionType.SelectedIndexChanged |
| [SCP0107_CAPA_TEEP_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/SCP0107_CAPA_TEEP_Report.cs#L1331) | InitEvent | 1331 | btnColumn.Click |

## 3. 프레임워크 메타 소비 호출

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0107_CAPAReportPopup.cs | InitSpread | 150 | SetSheetHeaderColumn(siSpdBase, 1) |
| SCP0107_CAPAReportPopup.cs | InitSpread | 157 | SetSheetHeaderColumn(siSpdUser, 1) |
| SCP0107_CAPA_TEEP_Report.cs | getDivision | 203 | GetCheckedListValue, CODE |
| SCP0107_CAPA_TEEP_Report.cs | getSite | 363 | GetCheckedListValueNone, CODE |
| SCP0107_CAPA_TEEP_Report.cs | getPlant | 401 | GetCheckedListValueNone, CODE |
| SCP0107_CAPA_TEEP_Report.cs | getFactory | 425 | GetCheckedListValueNone, CODE |
| SCP0107_CAPA_TEEP_Report.cs | getLine | 449 | GetCheckedListValueNone, CODE |
| SCP0107_CAPA_TEEP_Report.cs | getOperation | 473 | GetCheckedListValueNone, CODE |
| SCP0107_CAPA_TEEP_Report.cs | getElectrodeType | 497 | GetCheckedListValueNone, CODE |
| SCP0107_CAPA_TEEP_Report.cs | RefreshSheetHeader | 1277 | GetSpdTitle, COLUMN_NAME, SORT_ORDER_NO |
| SCP0107_CAPA_TEEP_Report.cs | RefreshSheetHeader | 1279 | SetSheetHeaderColumnSCP(_si, 3, refreshAllColumn, _fixed_column_name) |

## 4. Grid 정의 코드

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0107_CAPAReportPopup.cs | CreateSpread | 133 | AddSheet SpdBase (1, 1, 30) |
| SCP0107_CAPAReportPopup.cs | CreateSpread | 137 | AddSheet SpdUser (1, 1, 30) |
| SCP0107_CAPAReportPopup.cs | InitSpread | 151~152 | SpdBase AddTextColumn COLUMN_NAME(80, 숨김), COLUMN_LABEL_NAME(200) |
| SCP0107_CAPAReportPopup.cs | InitSpread | 158~159 | SpdUser AddTextColumn COLUMN_NAME(80, 숨김), COLUMN_LABEL_NAME(200) |
| SCP0107_CAPAReportPopup.cs | SetTitleSet | 231~287 | svSource 컬럼 읽기 |
| SCP0107_CAPAReportPopup.cs | SetTitleSet | 304~311 | svTarget 셀 Text 8개 설정 |
| SCP0107_CAPAReportPopup.cs | SetFixColumnStatus | 352 | svSource COLUMN_NAME 읽기 |
| SCP0107_CAPAReportPopup.cs | ResetWidth | 370~377 | COLUMN_LABEL_NAME 폭, SplitterDistance = this.Width / 2 - iWidth2 |
| SCP0107_CAPAReportPopup.cs | FindData | 437 | SetColumnHeader SEL_COLUMN, SEL_COLUMN_TEXT |
| SCP0107_CAPA_TEEP_Report.cs | ChangeColumnNameToCodeName | 814, 819 | ColumnName = "CODE", "NAME" |
| SCP0107_CAPA_TEEP_Report.cs | GetCurrVersionProgessStatus | 979 | dtProgressStatusCurr PROG_STAT 읽기 |
| SCP0107_CAPA_TEEP_Report.cs | RefreshLine | 1041~1070 | _dt CODE, SEQ1, SEQ2 읽기 |
| SCP0107_CAPA_TEEP_Report.cs | CreateSpread | 1190 | foreach _SHEETS AddSheet(kvp.Key, 3, 1, 35) |
| SCP0107_CAPA_TEEP_Report.cs | InitSpread | 1234~1240 | GetSheetInfo, InitSheet, ChangeSheet(_sheet_idx) |
| SCP0107_CAPA_TEEP_Report.cs | MergeKeyColumns | 1265~1267 | ColumnHeaderSpan 0~2행, 높이 20, Center |
| SCP0107_CAPA_TEEP_Report.cs | SetVisibleSheetColumns | 1459 | SetVisibleSheetColumn(_si, IsEditMode, VER_ID, VER_SEQ …) |
| SCP0107_CAPA_TEEP_Report.Designer.cs | InitializeComponent | 800~803 | 머리글 스타일 General 정렬, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced |

## 5. 화면 배치 속성

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0107_CAPA_TEEP_Report.Designer.cs | InitializeComponent | 127~132 | usrConditionPanel1 Dock Top, 1346×110, HidePanel |
| SCP0107_CAPA_TEEP_Report.Designer.cs | InitializeComponent | 603~759 | LayoutControlItem 와 조회조건 컨트롤 연결, 라벨 Text |
| SCP0107_CAPA_TEEP_Report.Designer.cs | InitializeComponent | 778 | spdMain Dock (값 잘림) |
| SCP0107_CAPAReportPopup.cs | InitControl | 116~128 | pnlBottom Bottom, pnlCenter Left, 폼 600×400, SplitterDistance 식 2개 |
| SCP0107_CAPAReportPopup.designer.cs | InitializeComponent | 77~78 | splMain 509×158, SplitterDistance 217 |
| SCP0107_CAPAReportPopup.designer.cs | InitializeComponent | 192~244 | usrButtonList2 Left 숨김, usrButtonList1 Right |
| SCP0107_CAPAReportPopup.designer.cs | InitializeComponent | 279 | 폼 Text "CAPA Column Setting" |

# SCP0101 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.csproj | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.csproj | 1023 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.csproj | 622 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| button:ExcelButton | ExcelButton > ExportExcelData > SCM_SYS_LOG_BATCH | 659 | SCP.PR_SCM_SYS_LOG_BATCH | MATCH | SP PR_SCM_SYS_LOG_BATCH |
| button:FindButton | FindButton > Find_Data | 301 | SCP.SCP0101_GET_INVENTORY_TREND | MATCH | SP SCP0101_GET_INVENTORY_TREND |
| event:this.Load | Form_Load > InitControls > GetMonthRange | 634 | SCP.SCP0084_GET_MONTH_RANGE | MATCH | SP SCP0084_GET_MONTH_RANGE |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| SCP.PR_SCM_SYS_LOG_BATCH | MATCH | 1 | SP PR_SCM_SYS_LOG_BATCH | EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:SCM_SYS_LOG_BATCH |  |
| SCP.SCP0084_GET_MONTH_RANGE | MATCH | 1 | SP SCP0084_GET_MONTH_RANGE | EXEC:SCP0084_GET_MONTH_RANGE, SELECT:SCP_ANL_LONG_TERM_STOCK |  |
| SCP.SCP0101_GET_INVENTORY_TREND | MATCH | 1 | SP SCP0101_GET_INVENTORY_TREND | EXEC:SCP0101_GET_INVENTORY_TREND, EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:#TMP_SCP_ANL_LONG_TERM_STOCK_FOCUS, SELECT:SCP_ANL_LONG_TERM_STOCK, REF:STRING_SPLIT, INSERT:#TMP_SCP_ANL_LONG_TERM_STOCK_MONTH, INSERT:#TMP_SCP_ANL_LONG_TERM_STOCK, SELECT:#TMP_SCP_ANL_LONG_TERM_STOCK_FOCUS, SELECT:#TMP_SCP_ANL_LONG_TERM_STOCK_MONTH, INSERT:#TMP_SCP_ANL_LONG_TERM_STOC_MONTH_SUM, INSERT:#W_CELL_CF, SELECT:SCP_MST_ITEM_CELL_CF, INSERT:#W_CELL_CF_BOM, SELECT:SCM_MODEL_COMP_TEMP_SN, SELECT:SCM_ITEM_M_SN, SELECT:SCM_MST_ITEM_CLASS_SN, INSERT:#SCP_MST_FINAL_ITEM, SELECT:SCP_MST_FINAL_ITEM, INSERT:#TMP_ITEM_CLASS, SELECT:SCM_MST_ITEM_SN, INSERT:#TMP_LONG_TERM_STOCK_FINISH, SELECT:#TMP_SCP_ANL_LONG_TERM_STOC_MONTH_SUM, SELECT:#SCP_MST_FINAL_ITEM, SELECT:#W_CELL_CF_BOM, SELECT:#TMP_SCP_ANL_LONG_TERM_STOCK, SELECT:W_PLANT, SELECT:W_EXTRA_SPEC, SELECT:SCM_MST_ITEM_CLASS_M, SELECT:#W_CELL_CF, SELECT:W_SI, SELECT:SCM_PLANT_M_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:#TMP_ITEM_CLASS, CREATE:#TMP_MONTH_END_STOCK, INSERT:#TMP_MONTH_END_STOCK, SELECT:SCP_ANL_MONTH_END_STOCK_R, INSERT:#TMP_MONTH_END_STOCK_MONTH, INSERT:#TMP_SCP_ANL_LONG_TERM_STOCK_JOIN, SELECT:#TMP_LONG_TERM_STOCK_FINISH, INSERT:#TMP_MONTH_END_STOCK_JOIN, SELECT:#TMP_SCP_ANL_LONG_TERM_STOCK_JOIN, SELECT:#TMP_MONTH_END_STOCK, INSERT:#TMP_MONTH_END_STOCK_FINISH, SELECT:#TMP_MONTH_END_STOCK_MONTH, SELECT:#TMP_MONTH_END_STOCK_JOIN, SELECT:#TMP_MONTH_END_STOCK_FINISH, INSERT:SCM_SYS_LOG_BATCH |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| SetMonthRange | dtMonthRange.Rows[0] | MAX_YYYYMM, MIN_YYYYMM |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| GetCheckedListValue | SetChangedControl:163, Find_Data:287, Find_Data:288 | CString.GetCheckedListValue | CODE |
| SetSheetHeaderColumn | SetSpreadInit:190 | SpreadInfo.SetSheetHeaderColumn | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this | Load | Form_Load | .ctor:125 |
| cboDivision | SelectedIndexChanged | CboDivision_SelectedIndexChanged | InitEvent:204 |
| this.btnColumn | Click | BtnColumn_Click | InitEvent:205 |
| this.btnItem_Id | Click | BtnItem_Id_Click | InitEvent:206 |
| monthPicker | ValueChanged | MonthPicker_ValueChanged | InitEvent:207 |
| chkDetail | CheckedChanged | ChkDetail_CheckedChanged | InitEvent:208 |

## 6. 컨트롤 (22개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 7 | layoutDivision1, layoutControlItem1, layoutPlant1, layoutBtnColumn, lblItemId, layoutControlItem4, layoutDetail |
| EmptySpaceItem | 3 | emptySpaceItem2, emptySpaceItem1, emptySpaceItem6 |
| UsrCheckedList2 | 2 | cboDivision, clbPlant |
| UsrButton | 2 | btnColumn, btnItem_Id |
| UsrConditionPanel | 1 | usrConditionPanel1 |
| UsrLayoutControl | 1 | usrLayoutControl2 |
| UsrMonthPicker | 1 | monthPicker |
| UsrMultiLineEditor | 1 | txtItem_Id |
| UsrCheckBox | 1 | chkDetail |
| LayoutControlGroup | 1 | layoutControlGroup2 |
| FpSpread | 1 | spdMain |
| SheetView | 1 | spdMain_Sheet |

## 7. 확인 필요 (0건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 107 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 47 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.SCM_MST_TITLESET_USER | 84 | dbmeta_dbo_SCM_MST_TITLESET_USER.csv |
| dbo.TB_FX_GroupMenuAuth | 4 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| dbo.TB_FX_MenuItemInfo | 1 | dbmeta_dbo_TB_FX_MenuItemInfo.csv |
| dbo.TB_FX_ProgramInfo | 1 | dbmeta_dbo_TB_FX_ProgramInfo.csv |

## 9. 주석/비활성 처리된 호출 (0건, 활성 집계 제외)
| 줄 | 값 | 상태 |
|---:|---|---|

## 10. Division별 Grid 정의 (메타 규칙 전개, 상세 grid_rule.csv)
규칙: DIVISION_ID 빈값=전체 / VISIBLE_FLAG·VALID_YN='Y' / USER_SELECTABLE_FLAG='N'=필수 / DEFAULT_FLAG='Y'=기본 / 그 외=선택. 셀 값은 `필수+기본/선택` 컬럼 수.

| 테이블 | 프로그램 | 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCM_MST_SHEET_COLUMNS | SCP0101 | Inventory Trend | 41/0 | 41/0 | 41/0 | 41/0 | 41/0 | 41/0 | 41/0 | 41/0 | 41/0 | 41/0 | 41/0 | 41/0 | 41/0 | 41/0 |

실제 SP 실행 결과와 매칭되는 시트가 없습니다 (grid 단계 미실행 또는 시트명 불일치).

## 11. 코드로 정의된 Grid — 구성 방식: **META(프레임워크) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: Inventory Trend
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumn@SetSpreadInit:190

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| SetSpreadHeader |  | 365 | 표시/라벨 변경 | set:Text | Text = {?month1} |  | for(iCol <= siMain.GetMaxColumnIndex()) ⟫ switch(colName)case "QTY_MONTH1" |
| SetSpreadHeader |  | 368 | 표시/라벨 변경 | set:Text | Text = {?month2} |  | for(iCol <= siMain.GetMaxColumnIndex()) ⟫ switch(colName)case "QTY_MONTH2" |
| SetSpreadHeader |  | 371 | 표시/라벨 변경 | set:Text | Text = {?month3} |  | for(iCol <= siMain.GetMaxColumnIndex()) ⟫ switch(colName)case "QTY_MONTH3" |
| SetSpreadHeader |  | 374 | 표시/라벨 변경 | set:Text | Text = {?month4} |  | for(iCol <= siMain.GetMaxColumnIndex()) ⟫ switch(colName)case "QTY_MONTH4" |
| SetSpreadHeader |  | 377 | 표시/라벨 변경 | set:Text | Text = {?month5} |  | for(iCol <= siMain.GetMaxColumnIndex()) ⟫ switch(colName)case "QTY_MONTH5" |
| SetSpreadHeader |  | 380 | 표시/라벨 변경 | set:Text | Text = {?monthFocus} |  | for(iCol <= siMain.GetMaxColumnIndex()) ⟫ switch(colName)case "QTY_MONTH_FOCUS" |
| SetSpreadHeader |  | 381 | 표시/라벨 변경 | set:ForeColor | ForeColor = {?colorFocus} |  | for(iCol <= siMain.GetMaxColumnIndex()) ⟫ switch(colName)case "QTY_MONTH_FOCUS" |
| SetSpreadHeader |  | 382 | 표시/라벨 변경 | set:Font | Font = {?fontFocus} |  | for(iCol <= siMain.GetMaxColumnIndex()) ⟫ switch(colName)case "QTY_MONTH_FOCUS" |
| SetSpreadHeader |  | 385 | 표시/라벨 변경 | set:Text | Text = Amount KRW |  | for(iCol <= siMain.GetMaxColumnIndex()) ⟫ switch(colName)case "LONG_TERM_STOCK_AMOUNT" |
| SetSpreadHeader |  | 386 | 표시/라벨 변경 | set:Text | Text = {?monthFocus} |  | for(iCol <= siMain.GetMaxColumnIndex()) ⟫ switch(colName)case "LONG_TERM_STOCK_AMOUNT" |
| SetSpreadHeader |  | 394 | 표시/라벨 변경 | set:Text | Text = {?string.Format("{0} {1}", monthFocus, "Inventory Status")} |  | for(iCol <= siMain.GetMaxColumnIndex()) ⟫ switch(colName)case "INV_STATUS_AVAILABLE"/"INV_STATUS_HOLDING"/"INV_STATUS_QT"/"INV_STATUS_BLOCKED" |
| SetLayout |  | 425 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex("ITEM_NAME")} | ITEM_NAME |  |
| SetLayout |  | 426 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex("PROCESS_DETAIL")} | PROCESS_DETAIL |  |
| SetLayout |  | 427 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex("GPLM_CELL_MODEL")} | GPLM_CELL_MODEL |  |
| SetLayout |  | 428 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex("MDM_NICK_NAME")} | MDM_NICK_NAME |  |
| SetLayout |  | 429 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex("SCP_EXTRA_SPEC")} | SCP_EXTRA_SPEC |  |
| SetLayout |  | 430 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex("GPLM_CELL_CONVERSION_FACTOR")} | GPLM_CELL_CONVERSION_FACTOR |  |
| SetLayout |  | 431 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex("LEVEL_1_NAME")} | LEVEL_1_NAME |  |
| SetLayout |  | 432 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex("LEVEL_2_NAME")} | LEVEL_2_NAME |  |
| SetLayout |  | 433 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex("LEVEL_3_NAME")} | LEVEL_3_NAME |  |
| SetLayout |  | 434 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex("LEVEL_4_NAME")} | LEVEL_4_NAME |  |
| SetLayout |  | 435 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex("VALUATION_CLASS")} | VALUATION_CLASS |  |
| SetLayout |  | 436 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex("UNIT_PRICE_KRW")} | UNIT_PRICE_KRW |  |
| SetLayout |  | 438 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex("INV_STATUS_QT")} | INV_STATUS_QT |  |
| SetLayout |  | 439 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex("INV_STATUS_HOLD")} | INV_STATUS_HOLD |  |
| SetLayout |  | 440 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex("INV_STATUS_BLOCKED")} | INV_STATUS_BLOCKED |  |
| SetLayout |  | 442 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex("CURRENCY")} | CURRENCY |  |
| SetLayout |  | 443 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex("AMOUNT")} | AMOUNT |  |
| SetLayout |  | 444 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex("UNIT_PRICE")} | UNIT_PRICE |  |
| SetLayout |  | 445 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex("EX_TO_BAMT")} | EX_TO_BAMT |  |
| SetLayout |  | 446 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex("CELL_TYPE_GR")} | CELL_TYPE_GR |  |
| SetLayout |  | 447 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex("CELL_GROUP")} | CELL_GROUP |  |
| SetLayout |  | 448 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex("PACK_GROUP")} | PACK_GROUP |  |
| ExportExcelData |  | 816 | 표시/라벨 변경 | set:Formula | Formula =  |  | for(iSheetIndex < spSpread.Sheets.Count) ⟫ for(i >= 0) ⟫ else!(newSheet.Columns[i].Visible == false) ⟫ if(newSheet.Columns[i].CellType != null) ⟫ else!(newSheet.Columns[i].CellType.GetType().FullName == "FarPoint.Win.Spread.CellType.ComboBoxCellType") ⟫ else!(newSheet.Columns[i].CellType.GetType().FullName == "FarPoint.Win.Spread.CellType.MultiColumnComboBoxCellType") ⟫ if(newSheet.Columns[i].Formula != string.Empty) |
| ExportExcelData |  | 858 | 표시/라벨 변경 | set:DefaultStyle | DefaultStyle = {?siNewColHeader} |  |  |
| InitializeComponent |  | 525 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 526 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 527 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 528 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Inventory Trend | META+코드연결 | 42 (?22) | 42 (?22) | 42 (?22) | 42 (?22) | 42 (?22) | 42 (?22) | 42 (?22) | 42 (?22) | 42 (?22) | 42 (?22) | 42 (?22) | 42 (?22) | 42 (?22) | 42 (?22) |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (3 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","Find_Data","301","ctor","fox","SCP.SCP0101_GET_INVENTORY_TREND","SCP.SCP0101_GET_INVENTORY_TREND","MATCH","SP SCP0101_GET_INVENTORY_TREND","EXEC:SCP0101_GET_INVENTORY_TREND, EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:#TMP_SCP_ANL_LONG_TERM_STOCK_FOCUS, SELECT:SCP_ANL_LONG_TERM_STOCK, REF:STRING_SPLIT, INSERT:#TMP_SCP_ANL_LONG_TERM_STOCK_MONTH, INSERT:#TMP_SCP_ANL_LONG_TERM_STOCK, SELECT:#TMP_SCP_ANL_LONG_TERM_STOCK_FOCUS, SELECT:#TMP_SCP_ANL_LONG_TERM_STOCK_MONTH, INSERT:#TMP_SCP_ANL_LONG_TERM_STOC_MONTH_SUM, INSERT:#W_CELL_CF, SELECT:SCP_MST_ITEM_CELL_CF, INSERT:#W_CELL_CF_BOM, SELECT:SCM_MODEL_COMP_TEMP_SN, SELECT:SCM_ITEM_M_SN, SELECT:SCM_MST_ITEM_CLASS_SN, INSERT:#SCP_MST_FINAL_ITEM, SELECT:SCP_MST_FINAL_ITEM, INSERT:#TMP_ITEM_CLASS, SELECT:SCM_MST_ITEM_SN, INSERT:#TMP_LONG_TERM_STOCK_FINISH, SELECT:#TMP_SCP_ANL_LONG_TERM_STOC_MONTH_SUM, SELECT:#SCP_MST_FINAL_ITEM, SELECT:#W_CELL_CF_BOM, SELECT:#TMP_SCP_ANL_LONG_TERM_STOCK, SELECT:W_PLANT, SELECT:W_EXTRA_SPEC, SELECT:SCM_MST_ITEM_CLASS_M, SELECT:#W_CELL_CF, SELECT:W_SI, SELECT:SCM_PLANT_M_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:#TMP_ITEM_CLASS, CREATE:#TMP_MONTH_END_STOCK, INSERT:#TMP_MONTH_END_STOCK, SELECT:SCP_ANL_MONTH_END_STOCK_R, INSERT:#TMP_MONTH_END_STOCK_MONTH, INSERT:#TMP_SCP_ANL_LONG_TERM_STOCK_JOIN, SELECT:#TMP_LONG_TERM_STOCK_FINISH, INSERT:#TMP_MONTH_END_STOCK_JOIN, SELECT:#TMP_SCP_ANL_LONG_TERM_STOCK_JOIN, SELECT:#TMP_MONTH_END_STOCK, INSERT:#TMP_MONTH_END_STOCK_FINISH, SELECT:#TMP_MONTH_END_STOCK_MONTH, SELECT:#TMP_MONTH_END_STOCK_JOIN, SELECT:#TMP_MONTH_END_STOCK_FINISH, INSERT:SCM_SYS_LOG_BATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","GetMonthRange","634","ctor","fox","SCP.SCP0084_GET_MONTH_RANGE","SCP.SCP0084_GET_MONTH_RANGE","MATCH","SP SCP0084_GET_MONTH_RANGE","EXEC:SCP0084_GET_MONTH_RANGE, SELECT:SCP_ANL_LONG_TERM_STOCK","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SCM_SYS_LOG_BATCH","659","ctor","fox","SCP.PR_SCM_SYS_LOG_BATCH","SCP.PR_SCM_SYS_LOG_BATCH","MATCH","SP PR_SCM_SYS_LOG_BATCH","EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:SCM_SYS_LOG_BATCH","",""
```

### FILE flow.csv (3 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","event","this.Load","Form_Load > InitControls > GetMonthRange","GetMonthRange","634","SCP.SCP0084_GET_MONTH_RANGE","MATCH","SP SCP0084_GET_MONTH_RANGE","EXEC:SCP0084_GET_MONTH_RANGE, SELECT:SCP_ANL_LONG_TERM_STOCK"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","button","FindButton","FindButton > Find_Data","Find_Data","301","SCP.SCP0101_GET_INVENTORY_TREND","MATCH","SP SCP0101_GET_INVENTORY_TREND","EXEC:SCP0101_GET_INVENTORY_TREND, EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:#TMP_SCP_ANL_LONG_TERM_STOCK_FOCUS, SELECT:SCP_ANL_LONG_TERM_STOCK, REF:STRING_SPLIT, INSERT:#TMP_SCP_ANL_LONG_TERM_STOCK_MONTH, INSERT:#TMP_SCP_ANL_LONG_TERM_STOCK, SELECT:#TMP_SCP_ANL_LONG_TERM_STOCK_FOCUS, SELECT:#TMP_SCP_ANL_LONG_TERM_STOCK_MONTH, INSERT:#TMP_SCP_ANL_LONG_TERM_STOC_MONTH_SUM, INSERT:#W_CELL_CF, SELECT:SCP_MST_ITEM_CELL_CF, INSERT:#W_CELL_CF_BOM, SELECT:SCM_MODEL_COMP_TEMP_SN, SELECT:SCM_ITEM_M_SN, SELECT:SCM_MST_ITEM_CLASS_SN, INSERT:#SCP_MST_FINAL_ITEM, SELECT:SCP_MST_FINAL_ITEM, INSERT:#TMP_ITEM_CLASS, SELECT:SCM_MST_ITEM_SN, INSERT:#TMP_LONG_TERM_STOCK_FINISH, SELECT:#TMP_SCP_ANL_LONG_TERM_STOC_MONTH_SUM, SELECT:#SCP_MST_FINAL_ITEM, SELECT:#W_CELL_CF_BOM, SELECT:#TMP_SCP_ANL_LONG_TERM_STOCK, SELECT:W_PLANT, SELECT:W_EXTRA_SPEC, SELECT:SCM_MST_ITEM_CLASS_M, SELECT:#W_CELL_CF, SELECT:W_SI, SELECT:SCM_PLANT_M_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:#TMP_ITEM_CLASS, CREATE:#TMP_MONTH_END_STOCK, INSERT:#TMP_MONTH_END_STOCK, SELECT:SCP_ANL_MONTH_END_STOCK_R, INSERT:#TMP_MONTH_END_STOCK_MONTH, INSERT:#TMP_SCP_ANL_LONG_TERM_STOCK_JOIN, SELECT:#TMP_LONG_TERM_STOCK_FINISH, INSERT:#TMP_MONTH_END_STOCK_JOIN, SELECT:#TMP_SCP_ANL_LONG_TERM_STOCK_JOIN, SELECT:#TMP_MONTH_END_STOCK, INSERT:#TMP_MONTH_END_STOCK_FINISH, SELECT:#TMP_MONTH_END_STOCK_MONTH, SELECT:#TMP_MONTH_END_STOCK_JOIN, SELECT:#TMP_MONTH_END_STOCK_FINISH, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","button","ExcelButton","ExcelButton > ExportExcelData > SCM_SYS_LOG_BATCH","SCM_SYS_LOG_BATCH","659","SCP.PR_SCM_SYS_LOG_BATCH","MATCH","SP PR_SCM_SYS_LOG_BATCH","EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:SCM_SYS_LOG_BATCH"
```

### FILE events.csv (6 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend",".ctor","125","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","InitEvent","204","cboDivision","SelectedIndexChanged","CboDivision_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","InitEvent","205","this.btnColumn","Click","BtnColumn_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","InitEvent","206","this.btnItem_Id","Click","BtnItem_Id_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","InitEvent","207","monthPicker","ValueChanged","MonthPicker_ValueChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","InitEvent","208","chkDetail","CheckedChanged","ChkDetail_CheckedChanged","+="
```

### FILE controls.csv (22 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","monthPicker","GSCM.Windows.Forms.Controls.UsrMonthPicker","usrLayoutControl2","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","cboDivision","GSCM.Windows.Forms.Controls.UsrCheckedList2","usrLayoutControl2","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","clbPlant","GSCM.Windows.Forms.Controls.UsrCheckedList2","usrLayoutControl2","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","btnColumn","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","txtItem_Id","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","btnItem_Id","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","chkDetail","GSCM.Windows.Forms.Controls.UsrCheckBox","usrLayoutControl2","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","layoutDivision1","DevExpress.XtraLayout.LayoutControlItem","","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","layoutControlItem1","DevExpress.XtraLayout.LayoutControlItem","","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","layoutPlant1","DevExpress.XtraLayout.LayoutControlItem","","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","layoutBtnColumn","DevExpress.XtraLayout.LayoutControlItem","","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","emptySpaceItem2","DevExpress.XtraLayout.EmptySpaceItem","","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","lblItemId","DevExpress.XtraLayout.LayoutControlItem","","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","layoutControlItem4","DevExpress.XtraLayout.LayoutControlItem","","49"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","50"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","layoutDetail","DevExpress.XtraLayout.LayoutControlItem","","51"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","spdMain","FarPoint.Win.Spread.FpSpread","this","52"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","spdMain_Sheet","FarPoint.Win.Spread.SheetView","","53"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","emptySpaceItem6","DevExpress.XtraLayout.EmptySpaceItem","","54"
```

### FILE props.csv (53 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetSpreadHeader","365","siMain.ActiveSheet.ColumnHeader.Cells[1, iCol]","Text","month1"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetSpreadHeader","368","siMain.ActiveSheet.ColumnHeader.Cells[1, iCol]","Text","month2"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetSpreadHeader","371","siMain.ActiveSheet.ColumnHeader.Cells[1, iCol]","Text","month3"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetSpreadHeader","374","siMain.ActiveSheet.ColumnHeader.Cells[1, iCol]","Text","month4"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetSpreadHeader","377","siMain.ActiveSheet.ColumnHeader.Cells[1, iCol]","Text","month5"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetSpreadHeader","380","siMain.ActiveSheet.ColumnHeader.Cells[1, iCol]","Text","monthFocus"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetSpreadHeader","385","siMain.ActiveSheet.ColumnHeader.Cells[0, iCol]","Text","""Amount KRW"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetSpreadHeader","386","siMain.ActiveSheet.ColumnHeader.Cells[1, iCol]","Text","monthFocus"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetSpreadHeader","394","siMain.ActiveSheet.ColumnHeader.Cells[0, iCol]","Text","string.Format(""{0} {1}"", monthFocus, ""Inventory Status"")"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","ExportExcelData","800","newSheet.Cells[idx.Index, i]","Text","sText"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","ExportExcelData","810","newSheet.Cells[idx.Index, i]","Text","sText"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetColumnFooterData","946","sv.Cells[newIdx, col]","Text","sv.ColumnFooter.Cells[0, col].Text"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","BtnItem_Id_Click","987","txtItem_Id","Text","sItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","78","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","81","usrConditionPanel1","Size","new System.Drawing.Size(1525, 64)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","83","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","95","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","100","usrLayoutControl2","Size","new System.Drawing.Size(1525, 64)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","102","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","135","monthPicker","Size","new System.Drawing.Size(111, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","175","cboDivision","Size","new System.Drawing.Size(165, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","217","clbPlant","Size","new System.Drawing.Size(167, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","256","btnColumn","Size","new System.Drawing.Size(30, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","293","txtItem_Id","Size","new System.Drawing.Size(166, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","326","btnItem_Id","Size","new System.Drawing.Size(39, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","361","chkDetail","Size","new System.Drawing.Size(85, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","364","chkDetail","Text","""Detail"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","366","chkDetail","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","384","layoutControlGroup2","Size","new System.Drawing.Size(1525, 64)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","389","layoutDivision1","Control","this.cboDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","395","layoutDivision1","Size","new System.Drawing.Size(213, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","397","layoutDivision1","Text","""Division"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","404","layoutControlItem1","Control","this.monthPicker"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","410","layoutControlItem1","Size","new System.Drawing.Size(153, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","412","layoutControlItem1","Text","""Month"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","417","layoutPlant1","Control","this.clbPlant"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","423","layoutPlant1","Size","new System.Drawing.Size(203, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","425","layoutPlant1","Text","""Plant"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","432","layoutBtnColumn","Control","this.btnColumn"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","438","layoutBtnColumn","Size","new System.Drawing.Size(34, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","448","emptySpaceItem2","Size","new System.Drawing.Size(554, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","453","lblItemId","Control","this.txtItem_Id"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","459","lblItemId","Size","new System.Drawing.Size(216, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","461","lblItemId","Text","""Material"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","468","layoutControlItem4","Control","this.btnItem_Id"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","474","layoutControlItem4","Size","new System.Drawing.Size(43, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","484","emptySpaceItem1","Size","new System.Drawing.Size(1505, 15)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","489","layoutDetail","Control","this.chkDetail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","495","layoutDetail","Size","new System.Drawing.Size(89, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","503","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","508","spdMain","Size","new System.Drawing.Size(1525, 527)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","556","emptySpaceItem6","Size","new System.Drawing.Size(90, 10)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","568","this","Text","""SCP0101_InventoryTrend"""
```

### FILE grid_effective.csv (48 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"Inventory Trend","META+코드연결","INV_STATUS_HOLD","","CODE_ONLY_CHANGE","→표시?숨김","→표시?숨김","→표시?숨김","→표시?숨김","→표시?숨김","→표시?숨김","→표시?숨김","→표시?숨김","→표시?숨김","→표시?숨김","→표시?숨김","→표시?숨김","→표시?숨김","→표시?숨김"
"Inventory Trend","META+코드연결","AMOUNT","Amount","META","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김"
"Inventory Trend","META+코드연결","AMOUNT_KRW","AMOUNT KRW","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Inventory Trend","META+코드연결","AMOUNT_XLS","Amount","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Inventory Trend","META+코드연결","CELL_GROUP","CELL GROUP","META","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김"
"Inventory Trend","META+코드연결","CELL_TYPE_GR","Cell Type Gr","META","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김"
"Inventory Trend","META+코드연결","CHK_QTY","CHK_QTY","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Inventory Trend","META+코드연결","CURRENCY","Currency","META","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김"
"Inventory Trend","META+코드연결","DIVISION_ID","DIV","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"Inventory Trend","META+코드연결","EX_TO_BAMT","Exchange Rate","META","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김"
"Inventory Trend","META+코드연결","GPLM_CELL_CONVERSION_FACTOR","GPLM Cell Conversion factor","META","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김"
"Inventory Trend","META+코드연결","GPLM_CELL_MODEL","GPLM Cell Model","META","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김"
"Inventory Trend","META+코드연결","INV_STATUS_AVAILABLE","Available","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"Inventory Trend","META+코드연결","INV_STATUS_BLOCKED","Blocked","META","필수 →표시?숨김","필수 →표시?숨김","필수 →표시?숨김","필수 →표시?숨김","필수 →표시?숨김","필수 →표시?숨김","필수 →표시?숨김","필수 →표시?숨김","필수 →표시?숨김","필수 →표시?숨김","필수 →표시?숨김","필수 →표시?숨김","필수 →표시?숨김","필수 →표시?숨김"
"Inventory Trend","META+코드연결","INV_STATUS_HOLDING","Holding","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"Inventory Trend","META+코드연결","INV_STATUS_QT","QT","META","필수 →표시?숨김","필수 →표시?숨김","필수 →표시?숨김","필수 →표시?숨김","필수 →표시?숨김","필수 →표시?숨김","필수 →표시?숨김","필수 →표시?숨김","필수 →표시?숨김","필수 →표시?숨김","필수 →표시?숨김","필수 →표시?숨김","필수 →표시?숨김","필수 →표시?숨김"
"Inventory Trend","META+코드연결","INVENTORY_TYPE","Inventory Type","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"Inventory Trend","META+코드연결","INVENTORY_TYPE_DESC","Inv.Type Description","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"Inventory Trend","META+코드연결","ITEM_ID","Material","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"Inventory Trend","META+코드연결","ITEM_NAME","Description","META","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김"
"Inventory Trend","META+코드연결","ITEM_TYPE","Item Type","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"Inventory Trend","META+코드연결","ITEM_UOM","Unit","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"Inventory Trend","META+코드연결","LEVEL_1_NAME","MDM class_Lv1","META","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김"
"Inventory Trend","META+코드연결","LEVEL_2_NAME","MDM class_Lv2","META","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김"
"Inventory Trend","META+코드연결","LEVEL_3_NAME","MDM class_Lv3","META","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김"
"Inventory Trend","META+코드연결","LEVEL_4_NAME","MDM class_Lv4","META","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김"
"Inventory Trend","META+코드연결","LONG_TERM_STOCK_AMOUNT","Month Amount","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"Inventory Trend","META+코드연결","LONG_TERM_STOCK_AMOUNT_XLS","Amount(KRW)","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Inventory Trend","META+코드연결","MDM_NICK_NAME","MDM Project Nick name","META","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김"
"Inventory Trend","META+코드연결","PACK_GROUP","PACK GROUP","META","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김"
"Inventory Trend","META+코드연결","PLANT_DESCRIPTION","Plant Site","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"Inventory Trend","META+코드연결","PLANT_ID","Plant","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"Inventory Trend","META+코드연결","PROCESS_DETAIL","Material Group","META","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김"
"Inventory Trend","META+코드연결","PROCESS_GROUP","Process Group","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"Inventory Trend","META+코드연결","QTY_MONTH_FOCUS","MONTH FOCUS","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"Inventory Trend","META+코드연결","QTY_MONTH1","MONTH1","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"Inventory Trend","META+코드연결","QTY_MONTH2","MONTH2","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"Inventory Trend","META+코드연결","QTY_MONTH3","MONTH3","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"Inventory Trend","META+코드연결","QTY_MONTH4","MONTH4","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"Inventory Trend","META+코드연결","QTY_MONTH5","MONTH5","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"Inventory Trend","META+코드연결","REPORT_TYPE","Report Type","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"Inventory Trend","META+코드연결","SCP_EXTRA_SPEC","Extra Spec","META","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김"
"Inventory Trend","META+코드연결","UNIT_PRICE","Unit Price","META","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김"
"Inventory Trend","META+코드연결","UNIT_PRICE_KRW","Unit Price(KRW)","META","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김"
"Inventory Trend","META+코드연결","UNIT_PRICE_KRW_XLS","Unit Price(KRW)","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Inventory Trend","META+코드연결","UNIT_PRICE_XLS","Unit Price","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Inventory Trend","META+코드연결","VALUATION_CLASS","Valuation class","META","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김"
"Inventory Trend","META+코드연결","YYYYMM","CutOff YY.MM","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
```

### FILE grid_code.csv (46 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","CreateSpread","170","Inventory Trend","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Inventory Trend ¦ Inventory Trend ¦ 2 ¦ 1 ¦ 30","","","spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 2 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","CreateSpread","171","Inventory Trend","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?spdMain.ActiveSheetIndex}","","","spdMain.Name ¦ spdMain.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","CreateSpread","173","Inventory Trend","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","InitSpread","182","0","SHEET","ChangeSheet","EXPR","","","","0","","","0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","InitSpread","183","Inventory Trend","SHEET","ChangeActiveSheet","HARDCODED","","","","Inventory Trend","sSheetName","","SpdSheet.shtMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetSpreadInit","190","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:spdInfo} ¦ 2","siObj,iColumnHeaderRowCount","","spdInfo ¦ 2"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","EditButton","227","","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?fps.ActiveSheetIndex}","","","spdMain.Name ¦ fps.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetSpreadHeader","365","","OVERRIDE","set:Text","EXPR","","","","{?month1}","Text","for(iCol <= siMain.GetMaxColumnIndex()) ⟫ switch(colName)case ""QTY_MONTH1""","month1"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetSpreadHeader","368","","OVERRIDE","set:Text","EXPR","","","","{?month2}","Text","for(iCol <= siMain.GetMaxColumnIndex()) ⟫ switch(colName)case ""QTY_MONTH2""","month2"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetSpreadHeader","371","","OVERRIDE","set:Text","EXPR","","","","{?month3}","Text","for(iCol <= siMain.GetMaxColumnIndex()) ⟫ switch(colName)case ""QTY_MONTH3""","month3"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetSpreadHeader","374","","OVERRIDE","set:Text","EXPR","","","","{?month4}","Text","for(iCol <= siMain.GetMaxColumnIndex()) ⟫ switch(colName)case ""QTY_MONTH4""","month4"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetSpreadHeader","377","","OVERRIDE","set:Text","EXPR","","","","{?month5}","Text","for(iCol <= siMain.GetMaxColumnIndex()) ⟫ switch(colName)case ""QTY_MONTH5""","month5"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetSpreadHeader","380","","OVERRIDE","set:Text","EXPR","","","","{?monthFocus}","Text","for(iCol <= siMain.GetMaxColumnIndex()) ⟫ switch(colName)case ""QTY_MONTH_FOCUS""","monthFocus"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetSpreadHeader","381","","OVERRIDE","set:ForeColor","EXPR","","","","{?colorFocus}","ForeColor","for(iCol <= siMain.GetMaxColumnIndex()) ⟫ switch(colName)case ""QTY_MONTH_FOCUS""","colorFocus"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetSpreadHeader","382","","OVERRIDE","set:Font","EXPR","","","","{?fontFocus}","Font","for(iCol <= siMain.GetMaxColumnIndex()) ⟫ switch(colName)case ""QTY_MONTH_FOCUS""","fontFocus"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetSpreadHeader","385","","OVERRIDE","set:Text","HARDCODED","","","","Amount KRW","Text","for(iCol <= siMain.GetMaxColumnIndex()) ⟫ switch(colName)case ""LONG_TERM_STOCK_AMOUNT""","""Amount KRW"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetSpreadHeader","386","","OVERRIDE","set:Text","EXPR","","","","{?monthFocus}","Text","for(iCol <= siMain.GetMaxColumnIndex()) ⟫ switch(colName)case ""LONG_TERM_STOCK_AMOUNT""","monthFocus"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetSpreadHeader","394","","OVERRIDE","set:Text","EXPR","","","","{?string.Format(""{0} {1}"", monthFocus, ""Inventory Status"")}","Text","for(iCol <= siMain.GetMaxColumnIndex()) ⟫ switch(colName)case ""INV_STATUS_AVAILABLE""/""INV_STATUS_HOLDING""/""INV_STATUS_QT""/""INV_STATUS_BLOCKED""","string.Format(""{0} {1}"", monthFocus, ""Inventory Status"")"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetLayout","425","","OVERRIDE","VisibleColumns","EXPR","","","ITEM_NAME","{?siMain.GetColumnIndex(""ITEM_NAME"")} ¦ {?chkDetail.Checked}","iIndex,bVisible","","siMain.GetColumnIndex(""ITEM_NAME"") ¦ isDetail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetLayout","426","","OVERRIDE","VisibleColumns","EXPR","","","PROCESS_DETAIL","{?siMain.GetColumnIndex(""PROCESS_DETAIL"")} ¦ {?chkDetail.Checked}","iIndex,bVisible","","siMain.GetColumnIndex(""PROCESS_DETAIL"") ¦ isDetail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetLayout","427","","OVERRIDE","VisibleColumns","EXPR","","","GPLM_CELL_MODEL","{?siMain.GetColumnIndex(""GPLM_CELL_MODEL"")} ¦ {?chkDetail.Checked}","iIndex,bVisible","","siMain.GetColumnIndex(""GPLM_CELL_MODEL"") ¦ isDetail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetLayout","428","","OVERRIDE","VisibleColumns","EXPR","","","MDM_NICK_NAME","{?siMain.GetColumnIndex(""MDM_NICK_NAME"")} ¦ {?chkDetail.Checked}","iIndex,bVisible","","siMain.GetColumnIndex(""MDM_NICK_NAME"") ¦ isDetail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetLayout","429","","OVERRIDE","VisibleColumns","EXPR","","","SCP_EXTRA_SPEC","{?siMain.GetColumnIndex(""SCP_EXTRA_SPEC"")} ¦ {?chkDetail.Checked}","iIndex,bVisible","","siMain.GetColumnIndex(""SCP_EXTRA_SPEC"") ¦ isDetail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetLayout","430","","OVERRIDE","VisibleColumns","EXPR","","","GPLM_CELL_CONVERSION_FACTOR","{?siMain.GetColumnIndex(""GPLM_CELL_CONVERSION_FACTOR"")} ¦ {?chkDetail.Checked}","iIndex,bVisible","","siMain.GetColumnIndex(""GPLM_CELL_CONVERSION_FACTOR"") ¦ isDetail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetLayout","431","","OVERRIDE","VisibleColumns","EXPR","","","LEVEL_1_NAME","{?siMain.GetColumnIndex(""LEVEL_1_NAME"")} ¦ {?chkDetail.Checked}","iIndex,bVisible","","siMain.GetColumnIndex(""LEVEL_1_NAME"") ¦ isDetail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetLayout","432","","OVERRIDE","VisibleColumns","EXPR","","","LEVEL_2_NAME","{?siMain.GetColumnIndex(""LEVEL_2_NAME"")} ¦ {?chkDetail.Checked}","iIndex,bVisible","","siMain.GetColumnIndex(""LEVEL_2_NAME"") ¦ isDetail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetLayout","433","","OVERRIDE","VisibleColumns","EXPR","","","LEVEL_3_NAME","{?siMain.GetColumnIndex(""LEVEL_3_NAME"")} ¦ {?chkDetail.Checked}","iIndex,bVisible","","siMain.GetColumnIndex(""LEVEL_3_NAME"") ¦ isDetail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetLayout","434","","OVERRIDE","VisibleColumns","EXPR","","","LEVEL_4_NAME","{?siMain.GetColumnIndex(""LEVEL_4_NAME"")} ¦ {?chkDetail.Checked}","iIndex,bVisible","","siMain.GetColumnIndex(""LEVEL_4_NAME"") ¦ isDetail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetLayout","435","","OVERRIDE","VisibleColumns","EXPR","","","VALUATION_CLASS","{?siMain.GetColumnIndex(""VALUATION_CLASS"")} ¦ {?chkDetail.Checked}","iIndex,bVisible","","siMain.GetColumnIndex(""VALUATION_CLASS"") ¦ isDetail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetLayout","436","","OVERRIDE","VisibleColumns","EXPR","","","UNIT_PRICE_KRW","{?siMain.GetColumnIndex(""UNIT_PRICE_KRW"")} ¦ {?chkDetail.Checked}","iIndex,bVisible","","siMain.GetColumnIndex(""UNIT_PRICE_KRW"") ¦ isDetail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetLayout","438","","OVERRIDE","VisibleColumns","EXPR","","","INV_STATUS_QT","{?siMain.GetColumnIndex(""INV_STATUS_QT"")} ¦ {?chkDetail.Checked}","iIndex,bVisible","","siMain.GetColumnIndex(""INV_STATUS_QT"") ¦ isDetail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetLayout","439","","OVERRIDE","VisibleColumns","EXPR","","","INV_STATUS_HOLD","{?siMain.GetColumnIndex(""INV_STATUS_HOLD"")} ¦ {?chkDetail.Checked}","iIndex,bVisible","","siMain.GetColumnIndex(""INV_STATUS_HOLD"") ¦ isDetail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetLayout","440","","OVERRIDE","VisibleColumns","EXPR","","","INV_STATUS_BLOCKED","{?siMain.GetColumnIndex(""INV_STATUS_BLOCKED"")} ¦ {?chkDetail.Checked}","iIndex,bVisible","","siMain.GetColumnIndex(""INV_STATUS_BLOCKED"") ¦ isDetail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetLayout","442","","OVERRIDE","VisibleColumns","EXPR","","","CURRENCY","{?siMain.GetColumnIndex(""CURRENCY"")} ¦ {?chkDetail.Checked}","iIndex,bVisible","","siMain.GetColumnIndex(""CURRENCY"") ¦ isDetail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetLayout","443","","OVERRIDE","VisibleColumns","EXPR","","","AMOUNT","{?siMain.GetColumnIndex(""AMOUNT"")} ¦ {?chkDetail.Checked}","iIndex,bVisible","","siMain.GetColumnIndex(""AMOUNT"") ¦ isDetail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetLayout","444","","OVERRIDE","VisibleColumns","EXPR","","","UNIT_PRICE","{?siMain.GetColumnIndex(""UNIT_PRICE"")} ¦ {?chkDetail.Checked}","iIndex,bVisible","","siMain.GetColumnIndex(""UNIT_PRICE"") ¦ isDetail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetLayout","445","","OVERRIDE","VisibleColumns","EXPR","","","EX_TO_BAMT","{?siMain.GetColumnIndex(""EX_TO_BAMT"")} ¦ {?chkDetail.Checked}","iIndex,bVisible","","siMain.GetColumnIndex(""EX_TO_BAMT"") ¦ isDetail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetLayout","446","","OVERRIDE","VisibleColumns","EXPR","","","CELL_TYPE_GR","{?siMain.GetColumnIndex(""CELL_TYPE_GR"")} ¦ {?chkDetail.Checked}","iIndex,bVisible","","siMain.GetColumnIndex(""CELL_TYPE_GR"") ¦ isDetail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetLayout","447","","OVERRIDE","VisibleColumns","EXPR","","","CELL_GROUP","{?siMain.GetColumnIndex(""CELL_GROUP"")} ¦ {?chkDetail.Checked}","iIndex,bVisible","","siMain.GetColumnIndex(""CELL_GROUP"") ¦ isDetail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetLayout","448","","OVERRIDE","VisibleColumns","EXPR","","","PACK_GROUP","{?siMain.GetColumnIndex(""PACK_GROUP"")} ¦ {?chkDetail.Checked}","iIndex,bVisible","","siMain.GetColumnIndex(""PACK_GROUP"") ¦ isDetail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","ExportExcelData","816","","OVERRIDE","set:Formula","EXPR","","","","","Formula","for(iSheetIndex < spSpread.Sheets.Count) ⟫ for(i >= 0) ⟫ else!(newSheet.Columns[i].Visible == false) ⟫ if(newSheet.Columns[i].CellType != null) ⟫ else!(newSheet.Columns[i].CellType.GetType().FullName == ""FarPoint.Win.Spread.CellType.ComboBoxCellType"") ⟫ else!(newSheet.Columns[i].CellType.GetType().FullName == ""FarPoint.Win.Spread.CellType.MultiColumnComboBoxCellType"") ⟫ if(newSheet.Columns[i].Formula != string.Empty)",""""""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","ExportExcelData","858","","OVERRIDE","set:DefaultStyle","EXPR","","","","{?siNewColHeader}","DefaultStyle","","siNewColHeader"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","525","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","526","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","527","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.designer.cs","SCP0101_InventoryTrend","InitializeComponent","528","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (3 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetMonthRange","645","dtMonthRange.Rows[0]","MAX_YYYYMM","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetMonthRange","646","dtMonthRange.Rows[0]","MIN_YYYYMM","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs","SCP0101_InventoryTrend","SetMonthRange","647","dtMonthRange.Rows[0]","MAX_YYYYMM","[]"
```

### FILE commented_calls.csv (0 rows)
```csv
"variant","file","line","kind","candidate","key","status"
```

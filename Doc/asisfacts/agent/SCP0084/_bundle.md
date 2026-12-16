# SCP0084 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.csproj | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.csproj | 816 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.csproj | 439 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| button:ExcelButton | ExcelButton > ExportExcelData > SCM_SYS_LOG_BATCH | 514 | SCP.PR_SCM_SYS_LOG_BATCH | MATCH | SP PR_SCM_SYS_LOG_BATCH |
| button:FindButton | FindButton > Find_Data | 308 | SCP.SCP0084_GET_LONG_TERM_STOCK | MATCH | SP SCP0084_GET_LONG_TERM_STOCK |
| button:SaveButton | SaveButton > SaveData_Memo > Find_Data | 308 | SCP.SCP0084_GET_LONG_TERM_STOCK | MATCH | SP SCP0084_GET_LONG_TERM_STOCK |
| button:SaveButton | SaveButton > SaveData_Memo | 450 | biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveLongTermStockMemo] | BIZ_MATCH |  |
| button:SaveButton | SaveButton > SaveData_Memo | 450 | SCP\Report\SCP0084_LongTermStock#SaveLongTermStockMemo | MATCH | SP SCP0084_SAVE_LONG_TERM_STOCK_MEMO_ROW_DATASET |
| button:SaveButton | SaveButton > SaveData_Memo > SCM_SYS_LOG_BATCH | 514 | SCP.PR_SCM_SYS_LOG_BATCH | MATCH | SP PR_SCM_SYS_LOG_BATCH |
| event:this.Load | Form_Load > InitControls > GetMonthRange | 354 | SCP.SCP0084_GET_MONTH_RANGE | MATCH | SP SCP0084_GET_MONTH_RANGE |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveLongTermStockMemo] | BIZ_MATCH | 1 |  |  |  |
| SCP.PR_SCM_SYS_LOG_BATCH | MATCH | 1 | SP PR_SCM_SYS_LOG_BATCH | EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:SCM_SYS_LOG_BATCH |  |
| SCP.SCP0084_GET_LONG_TERM_STOCK | MATCH | 1 | SP SCP0084_GET_LONG_TERM_STOCK | EXEC:SCP0084_GET_LONG_TERM_STOCK, SELECT:W_CELL_CF_BOM, SELECT:SCP_ANL_LONG_TERM_STOCK, SELECT:SCM_PLANT_M_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_ITEM_CLASS_M, SELECT:W_CELL_CF, SELECT:SCP_MST_PIC_INFO, SELECT:SCP_MST_NO_USE_3M, REF:STRING_SPLIT, SELECT:SCP_MST_ITEM_CELL_CF, SELECT:SCM_MODEL_COMP_TEMP_SN, SELECT:SCM_ITEM_M_SN, SELECT:SCM_MST_ITEM_CLASS_SN |  |
| SCP.SCP0084_GET_MONTH_RANGE | MATCH | 1 | SP SCP0084_GET_MONTH_RANGE | EXEC:SCP0084_GET_MONTH_RANGE, SELECT:SCP_ANL_LONG_TERM_STOCK |  |
| SCP\Report\SCP0084_LongTermStock#SaveLongTermStockMemo | MATCH | 1 | SP SCP0084_SAVE_LONG_TERM_STOCK_MEMO_ROW_DATASET | EXEC:SCP0084_SAVE_LONG_TERM_STOCK_MEMO_ROW_DATASET, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, UPDATE:A, SELECT:SCP_ANL_LONG_TERM_STOCK, INSERT:SCM_SYS_LOG_BATCH |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| InitControls | dataRow | CODE, NAME |
| SaveData_Memo | dr | YYYYMM, PLANT_ID, DIVISION_ID, ITEM_ID, CHARG, DEVALUATION_AGE, MEMO, USER_ID, PROGRAM_ID, DEBUG_MODE |
| SaveData_Memo | result.Rows[0] | result_code, err_code, err_message |
| SetMonthRange | dtMonthRange.Rows[0] | MAX_YYYYMM, MIN_YYYYMM |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| GetCheckedListValue | SetChangedControl:175, Find_Data:294, Find_Data:295, Find_Data:296 | CString.GetCheckedListValue | CODE |
| SetSheetHeaderColumn | SetSpreadInit:205 | SpreadInfo.SetSheetHeaderColumn | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this | Load | Form_Load | .ctor:117 |
| cboDivision | SelectedIndexChanged | CboDivision_SelectedIndexChanged | InitEvent:213 |

## 6. 컨트롤 (15개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 4 | layoutDivision1, layoutPlant1, layoutControlItem1, layoutLongTermType |
| UsrCheckedList2 | 3 | cboDivision, clbPlant, cboLongTermType |
| EmptySpaceItem | 2 | emptySpaceItem1, emptySpaceItem6 |
| UsrConditionPanel | 1 | usrConditionPanel1 |
| UsrLayoutControl | 1 | usrLayoutControl2 |
| UsrMonthPicker | 1 | monthPicker |
| LayoutControlGroup | 1 | layoutControlGroup2 |
| FpSpread | 1 | spdMain |
| SheetView | 1 | spdMain_Sheet |

## 7. 확인 필요 (0건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 29 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 59 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.TB_FX_Favorite | 7 | dbmeta_dbo_TB_FX_Favorite.csv |
| dbo.TB_FX_GroupMenuAuth | 8 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| dbo.TB_FX_MenuItemInfo | 1 | dbmeta_dbo_TB_FX_MenuItemInfo.csv |
| dbo.TB_FX_ProgramInfo | 1 | dbmeta_dbo_TB_FX_ProgramInfo.csv |
| dbo.TB_FX_SearchCondition | 30 | dbmeta_dbo_TB_FX_SearchCondition.csv |

## 9. 주석/비활성 처리된 호출 (0건, 활성 집계 제외)
| 줄 | 값 | 상태 |
|---:|---|---|

## 10. Division별 Grid 정의 (메타 규칙 전개, 상세 grid_rule.csv)
규칙: DIVISION_ID 빈값=전체 / VISIBLE_FLAG·VALID_YN='Y' / USER_SELECTABLE_FLAG='N'=필수 / DEFAULT_FLAG='Y'=기본 / 그 외=선택. 셀 값은 `필수+기본/선택` 컬럼 수.

| 테이블 | 프로그램 | 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCM_MST_SHEET_COLUMNS | SCP0084 | Long Term Stock | 46/0 | 46/0 | 46/0 | 46/0 | 46/0 | 46/0 | 46/0 | 46/0 | 46/0 | 46/0 | 46/0 | 46/0 | 46/0 | 46/0 |

실제 SP 실행 결과와 매칭되는 시트가 없습니다 (grid 단계 미실행 또는 시트명 불일치).

## 11. 코드로 정의된 Grid — 구성 방식: **META(프레임워크) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: Long Term Stock
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumn@SetSpreadInit:205

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| ExportExcelData |  | 614 | 표시/라벨 변경 | set:Visible | Visible = {?false} |  | for(iSheetIndex < spSpread.Sheets.Count) ⟫ for(i >= 0) ⟫ switch(columnName)case "CELL_CONVER_QUANTITY"/"LONG_TERM_STOCK_QTY"/"LONG_TERM_STOCK_AMOUNT"/"UNIT_PRICE"/"AMOUNT"/"UNIT_PRICE_KRW" |
| ExportExcelData |  | 622 | 표시/라벨 변경 | set:Visible | Visible = {?true} |  | for(iSheetIndex < spSpread.Sheets.Count) ⟫ for(i >= 0) ⟫ switch(columnName)case "CELL_CONVER_QUANTITY_XLS"/"LONG_TERM_STOCK_QTY_XLS"/"LONG_TERM_STOCK_AMOUNT_XLS"/"UNIT_PRICE_XLS"/"AMOUNT_XLS"/"UNIT_PRICE_KRW_XLS" |
| ExportExcelData |  | 671 | 표시/라벨 변경 | set:Formula | Formula =  |  | for(iSheetIndex < spSpread.Sheets.Count) ⟫ for(i >= 0) ⟫ else!(newSheet.Columns[i].Visible == false) ⟫ if(newSheet.Columns[i].CellType != null) ⟫ else!(newSheet.Columns[i].CellType.GetType().FullName == "FarPoint.Win.Spread.CellType.ComboBoxCellType") ⟫ else!(newSheet.Columns[i].CellType.GetType().FullName == "FarPoint.Win.Spread.CellType.MultiColumnComboBoxCellType") ⟫ if(newSheet.Columns[i].Formula != string.Empty) |
| ExportExcelData |  | 713 | 표시/라벨 변경 | set:DefaultStyle | DefaultStyle = {?siNewColHeader} |  |  |
| InitializeComponent |  | 297 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 298 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 299 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 300 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Long Term Stock | META+코드연결 | 46 | 46 | 46 | 46 | 46 | 46 | 46 | 46 | 46 | 46 | 46 | 46 | 46 | 46 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (5 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","Find_Data","308","ctor","fox","SCP.SCP0084_GET_LONG_TERM_STOCK","SCP.SCP0084_GET_LONG_TERM_STOCK","MATCH","SP SCP0084_GET_LONG_TERM_STOCK","EXEC:SCP0084_GET_LONG_TERM_STOCK, SELECT:W_CELL_CF_BOM, SELECT:SCP_ANL_LONG_TERM_STOCK, SELECT:SCM_PLANT_M_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_ITEM_CLASS_M, SELECT:W_CELL_CF, SELECT:SCP_MST_PIC_INFO, SELECT:SCP_MST_NO_USE_3M, REF:STRING_SPLIT, SELECT:SCP_MST_ITEM_CELL_CF, SELECT:SCM_MODEL_COMP_TEMP_SN, SELECT:SCM_ITEM_M_SN, SELECT:SCM_MST_ITEM_CLASS_SN","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","GetMonthRange","354","ctor","fox","SCP.SCP0084_GET_MONTH_RANGE","SCP.SCP0084_GET_MONTH_RANGE","MATCH","SP SCP0084_GET_MONTH_RANGE","EXEC:SCP0084_GET_MONTH_RANGE, SELECT:SCP_ANL_LONG_TERM_STOCK","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","SaveData_Memo","450","derived","biz","AppService.GeneralRunProcedureCustomTable [procedure=SaveLongTermStockMemo]","biz:AppService.GeneralRunProcedureCustomTable","BIZ_MATCH","","","DataNoSql.ExcuteProcedure > DataService.CommonRunProcedure > DataService.CommonRunProcedure2 > DataService._innerRunProcedureCustomTable",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","SaveData_Memo","450","derived","biz","SCP\Report\SCP0084_LongTermStock#SaveLongTermStockMemo","SCP\Report\SCP0084_LongTermStock#SaveLongTermStockMemo","MATCH","SP SCP0084_SAVE_LONG_TERM_STOCK_MEMO_ROW_DATASET","EXEC:SCP0084_SAVE_LONG_TERM_STOCK_MEMO_ROW_DATASET, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, UPDATE:A, SELECT:SCP_ANL_LONG_TERM_STOCK, INSERT:SCM_SYS_LOG_BATCH","DataNoSql.ExcuteProcedure > DataService.CommonRunProcedure > DataService.CommonRunProcedure2 > DataService._innerRunProcedureCustomTable",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","SCM_SYS_LOG_BATCH","514","ctor","fox","SCP.PR_SCM_SYS_LOG_BATCH","SCP.PR_SCM_SYS_LOG_BATCH","MATCH","SP PR_SCM_SYS_LOG_BATCH","EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:SCM_SYS_LOG_BATCH","",""
```

### FILE flow.csv (7 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","event","this.Load","Form_Load > InitControls > GetMonthRange","GetMonthRange","354","SCP.SCP0084_GET_MONTH_RANGE","MATCH","SP SCP0084_GET_MONTH_RANGE","EXEC:SCP0084_GET_MONTH_RANGE, SELECT:SCP_ANL_LONG_TERM_STOCK"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","button","FindButton","FindButton > Find_Data","Find_Data","308","SCP.SCP0084_GET_LONG_TERM_STOCK","MATCH","SP SCP0084_GET_LONG_TERM_STOCK","EXEC:SCP0084_GET_LONG_TERM_STOCK, SELECT:W_CELL_CF_BOM, SELECT:SCP_ANL_LONG_TERM_STOCK, SELECT:SCM_PLANT_M_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_ITEM_CLASS_M, SELECT:W_CELL_CF, SELECT:SCP_MST_PIC_INFO, SELECT:SCP_MST_NO_USE_3M, REF:STRING_SPLIT, SELECT:SCP_MST_ITEM_CELL_CF, SELECT:SCM_MODEL_COMP_TEMP_SN, SELECT:SCM_ITEM_M_SN, SELECT:SCM_MST_ITEM_CLASS_SN"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","button","SaveButton","SaveButton > SaveData_Memo","SaveData_Memo","450","biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveLongTermStockMemo]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","button","SaveButton","SaveButton > SaveData_Memo","SaveData_Memo","450","SCP\Report\SCP0084_LongTermStock#SaveLongTermStockMemo","MATCH","SP SCP0084_SAVE_LONG_TERM_STOCK_MEMO_ROW_DATASET","EXEC:SCP0084_SAVE_LONG_TERM_STOCK_MEMO_ROW_DATASET, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, UPDATE:A, SELECT:SCP_ANL_LONG_TERM_STOCK, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","button","SaveButton","SaveButton > SaveData_Memo > Find_Data","Find_Data","308","SCP.SCP0084_GET_LONG_TERM_STOCK","MATCH","SP SCP0084_GET_LONG_TERM_STOCK","EXEC:SCP0084_GET_LONG_TERM_STOCK, SELECT:W_CELL_CF_BOM, SELECT:SCP_ANL_LONG_TERM_STOCK, SELECT:SCM_PLANT_M_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_ITEM_CLASS_M, SELECT:W_CELL_CF, SELECT:SCP_MST_PIC_INFO, SELECT:SCP_MST_NO_USE_3M, REF:STRING_SPLIT, SELECT:SCP_MST_ITEM_CELL_CF, SELECT:SCM_MODEL_COMP_TEMP_SN, SELECT:SCM_ITEM_M_SN, SELECT:SCM_MST_ITEM_CLASS_SN"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","button","SaveButton","SaveButton > SaveData_Memo > SCM_SYS_LOG_BATCH","SCM_SYS_LOG_BATCH","514","SCP.PR_SCM_SYS_LOG_BATCH","MATCH","SP PR_SCM_SYS_LOG_BATCH","EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","button","ExcelButton","ExcelButton > ExportExcelData > SCM_SYS_LOG_BATCH","SCM_SYS_LOG_BATCH","514","SCP.PR_SCM_SYS_LOG_BATCH","MATCH","SP PR_SCM_SYS_LOG_BATCH","EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:SCM_SYS_LOG_BATCH"
```

### FILE events.csv (2 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock",".ctor","117","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","InitEvent","213","cboDivision","SelectedIndexChanged","CboDivision_SelectedIndexChanged","+="
```

### FILE controls.csv (15 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","monthPicker","GSCM.Windows.Forms.Controls.UsrMonthPicker","usrLayoutControl2","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","cboDivision","GSCM.Windows.Forms.Controls.UsrCheckedList2","usrLayoutControl2","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","clbPlant","GSCM.Windows.Forms.Controls.UsrCheckedList2","usrLayoutControl2","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","layoutDivision1","DevExpress.XtraLayout.LayoutControlItem","","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","layoutPlant1","DevExpress.XtraLayout.LayoutControlItem","","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","layoutControlItem1","DevExpress.XtraLayout.LayoutControlItem","","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","spdMain","FarPoint.Win.Spread.FpSpread","this","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","spdMain_Sheet","FarPoint.Win.Spread.SheetView","","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","emptySpaceItem6","DevExpress.XtraLayout.EmptySpaceItem","","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","cboLongTermType","GSCM.Windows.Forms.Controls.UsrCheckedList2","usrLayoutControl2","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","layoutLongTermType","DevExpress.XtraLayout.LayoutControlItem","","47"
```

### FILE props.csv (33 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","ExportExcelData","614","newSheet.Columns[i]","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","ExportExcelData","622","newSheet.Columns[i]","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","ExportExcelData","655","newSheet.Cells[idx.Index, i]","Text","sText"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","ExportExcelData","665","newSheet.Cells[idx.Index, i]","Text","sText"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","SetColumnFooterData","801","sv.Cells[newIdx, col]","Text","sv.ColumnFooter.Cells[0, col].Text"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","InitializeComponent","67","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","InitializeComponent","70","usrConditionPanel1","Size","new System.Drawing.Size(1525, 64)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","InitializeComponent","72","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","InitializeComponent","81","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","InitializeComponent","86","usrLayoutControl2","Size","new System.Drawing.Size(1525, 64)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","InitializeComponent","88","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","InitializeComponent","121","monthPicker","Size","new System.Drawing.Size(131, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","InitializeComponent","160","cboDivision","Size","new System.Drawing.Size(202, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","InitializeComponent","201","clbPlant","Size","new System.Drawing.Size(214, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","InitializeComponent","221","layoutControlGroup2","Size","new System.Drawing.Size(1525, 64)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","InitializeComponent","229","emptySpaceItem1","Size","new System.Drawing.Size(1505, 19)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","InitializeComponent","234","layoutDivision1","Control","this.cboDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","InitializeComponent","240","layoutDivision1","Size","new System.Drawing.Size(250, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","InitializeComponent","242","layoutDivision1","Text","""Division"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","InitializeComponent","249","layoutPlant1","Control","this.clbPlant"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","InitializeComponent","255","layoutPlant1","Size","new System.Drawing.Size(250, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","InitializeComponent","257","layoutPlant1","Text","""Plant"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","InitializeComponent","264","layoutControlItem1","Control","this.monthPicker"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","InitializeComponent","268","layoutControlItem1","Size","new System.Drawing.Size(173, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","InitializeComponent","269","layoutControlItem1","Text","""Month"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","InitializeComponent","275","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","InitializeComponent","280","spdMain","Size","new System.Drawing.Size(1525, 527)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","InitializeComponent","328","emptySpaceItem6","Size","new System.Drawing.Size(90, 10)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","InitializeComponent","364","cboLongTermType","Size","new System.Drawing.Size(149, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","InitializeComponent","374","layoutLongTermType","Control","this.cboLongTermType"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","InitializeComponent","380","layoutLongTermType","Size","new System.Drawing.Size(832, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","InitializeComponent","382","layoutLongTermType","Text","""Long Term Type"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","InitializeComponent","396","this","Text","""SCP0084_LongTermStock"""
```

### FILE grid_effective.csv (59 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"Long Term Stock","META+코드연결","AMOUNT","Amount","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","AMOUNT_KRW","AMOUNT KRW","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Long Term Stock","META+코드연결","AMOUNT_XLS","Amount","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Long Term Stock","META+코드연결","CHARG","CHARG","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Long Term Stock","META+코드연결","CURRENCY","Currency","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","DEVALUATION_AGE","Devaluation Age","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","DIVISION_ID","DIV","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","ENDING_STOCK_CONVERSION_QTY","Q'ty(Cell)","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Long Term Stock","META+코드연결","ENDING_STOCK_QTY","Q'ty(All)","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Long Term Stock","META+코드연결","EX_TO_BAMT","Exchange Rate","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","EXHT_TP_CD","소진방안 유형","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","EXHT_TP_CTN","소진방안 상","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","EXTH_TP_CTN","EXTH_TP_CTN","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Long Term Stock","META+코드연결","GPLM_CELL_CONVERSION_FACTOR","GPLM Cell Conversion factor","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","GPLM_CELL_MODEL","GPLM Cell Model","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","ITEM_ID","Material","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","ITEM_NAME","Description","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","ITEM_TYPE","Item Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","ITEM_UOM","Unit","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","LEVEL_1_NAME","MDM class_Lv1","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","LEVEL_2_NAME","MDM class_Lv2","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","LEVEL_3_NAME","MDM class_Lv3","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","LEVEL_4_NAME","MDM class_Lv4","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","LONG_TERM_STOCK_AMOUNT","Amount(KRW)","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","LONG_TERM_STOCK_AMOUNT_XLS","Amount(KRW)","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Long Term Stock","META+코드연결","LONG_TERM_STOCK_QTY","Quantity","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","LONG_TERM_STOCK_QTY_XLS","Quantity","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Long Term Stock","META+코드연결","LONG_TERM_TYPE","Long term Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","MDM_NICK_NAME","MDM Project Nick name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","MEMO","Memo","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","NO_USAGE_IN_3M","No usage in 3M","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Long Term Stock","META+코드연결","OCCR_RSN_CD","발생사유 유형","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","OCCR_RSN_CD_ATTRIBUTE1","Test OCC_RSN_CD","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Long Term Stock","META+코드연결","OCCR_RSN_CTN","발생사유 상세","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","PIC","PIC","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","PLANT_DESCRIPTION","Plant Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","PLANT_ID","Plant","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","PROCESS_DETAIL","Material Group","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","PROCESS_GROUP","Process Group","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","QTY_1","QTY_1","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","QTY_10","QTY_10","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","QTY_11","QTY_11","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","QTY_12","QTY_12","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","QTY_2","QTY_2","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","QTY_3","QTY_3","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","QTY_4","QTY_4","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","QTY_5","QTY_5","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","QTY_6","QTY_6","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","QTY_7","QTY_7","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","QTY_8","QTY_8","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","QTY_9","QTY_9","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","SCP_EXTRA_SPEC","Extra Spec","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","UNIT_PRICE","Unit Price","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","UNIT_PRICE_KRW","Unit Price(KRW)","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","UNIT_PRICE_KRW_XLS","Unit Price(KRW)","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Long Term Stock","META+코드연결","UNIT_PRICE_XLS","Unit Price","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Long Term Stock","META+코드연결","VALUATION_CLASS","Valuation class","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","YYYYMM","YY.MM","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Long Term Stock","META+코드연결","YYYYMM_VAL","YYYYMM_VAL","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
```

### FILE grid_code.csv (15 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","CreateSpread","186","Long Term Stock","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Long Term Stock ¦ Long Term Stock ¦ 1 ¦ 1 ¦ 30","","","spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 1 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","CreateSpread","188","Long Term Stock","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?spdMain.ActiveSheetIndex}","","","spdMain.Name ¦ spdMain.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","CreateSpread","190","Long Term Stock","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","InitSpread","199","0","SHEET","ChangeSheet","EXPR","","","","0","","","0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","InitSpread","200","Long Term Stock","SHEET","ChangeActiveSheet","HARDCODED","","","","Long Term Stock","sSheetName","","SpdSheet.shtMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","SetSpreadInit","205","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:spdInfo} ¦ 1","siObj,iColumnHeaderRowCount","","spdInfo ¦ 1"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","EditButton","232","","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?fps.ActiveSheetIndex}","","","spdMain.Name ¦ fps.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","ExportExcelData","614","","OVERRIDE","set:Visible","EXPR","","","","{?false}","Visible","for(iSheetIndex < spSpread.Sheets.Count) ⟫ for(i >= 0) ⟫ switch(columnName)case ""CELL_CONVER_QUANTITY""/""LONG_TERM_STOCK_QTY""/""LONG_TERM_STOCK_AMOUNT""/""UNIT_PRICE""/""AMOUNT""/""UNIT_PRICE_KRW""","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","ExportExcelData","622","","OVERRIDE","set:Visible","EXPR","","","","{?true}","Visible","for(iSheetIndex < spSpread.Sheets.Count) ⟫ for(i >= 0) ⟫ switch(columnName)case ""CELL_CONVER_QUANTITY_XLS""/""LONG_TERM_STOCK_QTY_XLS""/""LONG_TERM_STOCK_AMOUNT_XLS""/""UNIT_PRICE_XLS""/""AMOUNT_XLS""/""UNIT_PRICE_KRW_XLS""","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","ExportExcelData","671","","OVERRIDE","set:Formula","EXPR","","","","","Formula","for(iSheetIndex < spSpread.Sheets.Count) ⟫ for(i >= 0) ⟫ else!(newSheet.Columns[i].Visible == false) ⟫ if(newSheet.Columns[i].CellType != null) ⟫ else!(newSheet.Columns[i].CellType.GetType().FullName == ""FarPoint.Win.Spread.CellType.ComboBoxCellType"") ⟫ else!(newSheet.Columns[i].CellType.GetType().FullName == ""FarPoint.Win.Spread.CellType.MultiColumnComboBoxCellType"") ⟫ if(newSheet.Columns[i].Formula != string.Empty)",""""""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","ExportExcelData","713","","OVERRIDE","set:DefaultStyle","EXPR","","","","{?siNewColHeader}","DefaultStyle","","siNewColHeader"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","InitializeComponent","297","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","InitializeComponent","298","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","InitializeComponent","299","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.designer.cs","SCP0084_LongTermStock","InitializeComponent","300","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (22 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","InitControls","155","dataRow","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","InitControls","156","dataRow","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","InitControls","159","dataRow","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","InitControls","160","dataRow","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","InitControls","163","dataRow","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","InitControls","164","dataRow","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","SetMonthRange","365","dtMonthRange.Rows[0]","MAX_YYYYMM","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","SetMonthRange","366","dtMonthRange.Rows[0]","MIN_YYYYMM","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","SetMonthRange","367","dtMonthRange.Rows[0]","MAX_YYYYMM","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","SaveData_Memo","411","dr","YYYYMM","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","SaveData_Memo","412","dr","PLANT_ID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","SaveData_Memo","413","dr","DIVISION_ID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","SaveData_Memo","414","dr","ITEM_ID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","SaveData_Memo","415","dr","CHARG","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","SaveData_Memo","416","dr","DEVALUATION_AGE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","SaveData_Memo","417","dr","MEMO","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","SaveData_Memo","418","dr","USER_ID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","SaveData_Memo","419","dr","PROGRAM_ID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","SaveData_Memo","420","dr","DEBUG_MODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","SaveData_Memo","455","result.Rows[0]","result_code","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","SaveData_Memo","463","result.Rows[0]","err_code","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.cs","SCP0084_LongTermStock","SaveData_Memo","465","result.Rows[0]","err_message","[]"
```

### FILE commented_calls.csv (0 rows)
```csv
"variant","file","line","kind","candidate","key","status"
```

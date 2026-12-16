# SCP0127 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.
> ⚠ .sln 미등록 전용 프로젝트(current 로 취급 · files.csv sln_registered=N): 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.csproj

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.csproj | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.csproj | 1138 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.csproj | 746 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| button:FindButton | FindButton > FindData_Main | 434 | SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY | MATCH | SP SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY |
| button:SaveButton | SaveButton > SaveData > GetSearchInfo | 207 | SCP.SCP0127_GET_SEARCH_INFO | MATCH | SP SCP0127_GET_SEARCH_INFO |
| button:SaveButton | SaveButton > SaveData > FindData_Main | 434 | SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY | MATCH | SP SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY |
| button:SaveButton | SaveButton > SaveData | 786 | SCP.SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY | MATCH | SP SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY |
| event:this.Load | Form_Load > InitControls | 178 | biz:CommonData.YesOrNo | BIZ_MATCH |  |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| biz:CommonData.YesOrNo | BIZ_MATCH | 1 |  |  |  |
| SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY | MATCH | 1 | SP SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY | EXEC:SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY, SELECT:SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY, REF:STRING_SPLIT, SELECT:SCP_OPMZ_PLAN_GR_M |  |
| SCP.SCP0127_GET_SEARCH_INFO | MATCH | 1 | SP SCP0127_GET_SEARCH_INFO | EXEC:SCP0127_GET_SEARCH_INFO, SELECT:SCP_OPMZ_PLAN_GR_M, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_MST_ITEM_SN, REF:STRING_SPLIT, SELECT:SCP_OPMZ_VIRTUAL_BOM |  |
| SCP.SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY | MATCH | 1 | SP SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY | EXEC:SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY, INSERT:SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY, UPDATE:SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY, DELETE:SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY, INSERT:SCM_SYS_LOG_BATCH |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| SpdMain_ClipboardPasted | dtPlanGroup.Select().Where(c => c["NAME"].ToString() == siMain.ActiveSheet.Cells[iRow, iCol].Text).FirstOrDefault() | CODE |
| SpdMain_ClipboardPasted | c | NAME |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| DataBind | InitControls:178 | UsrComboBox.DataBind | CODE, NAME |
| GetCheckedListValue | RefreshPlanGroupByDivision:257, RefreshSiteByDivision:264, RefreshStageByDivision:280, FindData_Main:406, FindData_Main:407, FindData_Main:413, Insert_Row:513, SaveData:725 | CString.GetCheckedListValue | CODE |
| SetSheetHeaderColumnSCP | InitSpread:313 | SpreadInfo.SetSheetHeaderColumnSCP | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |
| SaveData | SaveButton:381 | PersonalSettingPopup.SaveData | DefaultGroupID, Default_GroupID, Language, TimeZone, USER_ID |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this | Load | Form_Load | .ctor:135 |
| this.spdMain | TopChange | SpdMain_TopChange | InitEvent:319 |
| this.spdMain | CellClick | spdMain_CellClick | InitEvent:320 |
| this.spdMain | CellDoubleClick | SpdMain_CellDoubleClick | InitEvent:321 |
| this.spdMain | ClipboardPasted | SpdMain_ClipboardPasted | InitEvent:322 |
| this.btnItemId | Click | btnItemId_Click | InitEvent:323 |
| cboDivision | SelectedIndexChanged | ClbDivision_SelectedIndexChanged | InitEvent:326 |

## 6. 컨트롤 (29개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 9 | lblCombo1, lblItemId, lblType, lblValid, lblItemIdButton, lblStage, lblPeriod, lblSite, lblPlanGroup |
| EmptySpaceItem | 5 | emptySpaceItem5, emptySpaceItem6, emptySpaceItem2, emptySpaceItem3, emptySpaceItem7 |
| UsrComboBox | 3 | cboValid, cboStage, cboType |
| UsrButton | 2 | btnItemId, usrButton1 |
| UsrCheckedList | 2 | clbSite, clbPlanGroup |
| SheetView | 1 | spdMain_Sheet1 |
| FpSpread | 1 | spdMain |
| UsrLayoutControl | 1 | usrLayoutControl2 |
| UsrCombo | 1 | cboDivision |
| UsrMultiLineEditor | 1 | txtItemId |
| UsrDateRangePicker3 | 1 | dCalendar |
| LayoutControlGroup | 1 | layoutControlGroup2 |
| UsrConditionPanel | 1 | pnlCondition |

## 7. 확인 필요 (0건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 56 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 17 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.TB_FX_GroupMenuAuth | 3 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| dbo.TB_FX_MenuItemInfo | 1 | dbmeta_dbo_TB_FX_MenuItemInfo.csv |
| dbo.TB_FX_ProgramInfo | 1 | dbmeta_dbo_TB_FX_ProgramInfo.csv |
| dbo.TB_FX_SearchCondition | 6 | dbmeta_dbo_TB_FX_SearchCondition.csv |

## 9. 주석/비활성 처리된 호출 (0건, 활성 집계 제외)
| 줄 | 값 | 상태 |
|---:|---|---|

## 10. Division별 Grid 정의 (메타 규칙 전개, 상세 grid_rule.csv)
규칙: DIVISION_ID 빈값=전체 / VISIBLE_FLAG·VALID_YN='Y' / USER_SELECTABLE_FLAG='N'=필수 / DEFAULT_FLAG='Y'=기본 / 그 외=선택. 셀 값은 `필수+기본/선택` 컬럼 수.

| 테이블 | 프로그램 | 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCM_MST_SHEET_COLUMNS | SCP0127 | PRECEDE / SAFETY STOCK DAY | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 |

실제 SP 실행 결과와 매칭되는 시트가 없습니다 (grid 단계 미실행 또는 시트명 불일치).

## 11. 코드로 정의된 Grid — 구성 방식: **META(프레임워크) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: PRECEDE / SAFETY STOCK DAY
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumnSCP@InitSpread:313

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| InitializeComponent |  | 102 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 103 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 104 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 105 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| PRECEDE / SAFETY STOCK DAY | META+코드연결 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (4 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.cs","SCP0127_PrecedeSafetyStockDay","InitControls","178","derived","biz","CommonData.YesOrNo","biz:CommonData.YesOrNo","BIZ_MATCH","","","UsrComboBox.DataBind[case Type.YesOrNo:Type.YesOrNo] > Data.Common[case param:Type.YesOrNo] > Data.CallBizData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.cs","SCP0127_PrecedeSafetyStockDay","GetSearchInfo","207","ctor","fox","SCP.SCP0127_GET_SEARCH_INFO","SCP.SCP0127_GET_SEARCH_INFO","MATCH","SP SCP0127_GET_SEARCH_INFO","EXEC:SCP0127_GET_SEARCH_INFO, SELECT:SCP_OPMZ_PLAN_GR_M, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_MST_ITEM_SN, REF:STRING_SPLIT, SELECT:SCP_OPMZ_VIRTUAL_BOM","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.cs","SCP0127_PrecedeSafetyStockDay","FindData_Main","434","ctor","fox","SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY","SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY","MATCH","SP SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY","EXEC:SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY, SELECT:SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY, REF:STRING_SPLIT, SELECT:SCP_OPMZ_PLAN_GR_M","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.cs","SCP0127_PrecedeSafetyStockDay","SaveData","786","ctor","fox","SCP.SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY","SCP.SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY","MATCH","SP SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY","EXEC:SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY, INSERT:SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY, UPDATE:SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY, DELETE:SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY, INSERT:SCM_SYS_LOG_BATCH","",""
```

### FILE flow.csv (5 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.cs","SCP0127_PrecedeSafetyStockDay","event","this.Load","Form_Load > InitControls","InitControls","178","biz:CommonData.YesOrNo","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.cs","SCP0127_PrecedeSafetyStockDay","button","FindButton","FindButton > FindData_Main","FindData_Main","434","SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY","MATCH","SP SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY","EXEC:SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY, SELECT:SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY, REF:STRING_SPLIT, SELECT:SCP_OPMZ_PLAN_GR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.cs","SCP0127_PrecedeSafetyStockDay","button","SaveButton","SaveButton > SaveData","SaveData","786","SCP.SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY","MATCH","SP SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY","EXEC:SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY, INSERT:SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY, UPDATE:SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY, DELETE:SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.cs","SCP0127_PrecedeSafetyStockDay","button","SaveButton","SaveButton > SaveData > FindData_Main","FindData_Main","434","SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY","MATCH","SP SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY","EXEC:SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY, SELECT:SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY, REF:STRING_SPLIT, SELECT:SCP_OPMZ_PLAN_GR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.cs","SCP0127_PrecedeSafetyStockDay","button","SaveButton","SaveButton > SaveData > GetSearchInfo","GetSearchInfo","207","SCP.SCP0127_GET_SEARCH_INFO","MATCH","SP SCP0127_GET_SEARCH_INFO","EXEC:SCP0127_GET_SEARCH_INFO, SELECT:SCP_OPMZ_PLAN_GR_M, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_MST_ITEM_SN, REF:STRING_SPLIT, SELECT:SCP_OPMZ_VIRTUAL_BOM"
```

### FILE events.csv (7 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.cs","SCP0127_PrecedeSafetyStockDay",".ctor","135","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.cs","SCP0127_PrecedeSafetyStockDay","InitEvent","319","this.spdMain","TopChange","SpdMain_TopChange","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.cs","SCP0127_PrecedeSafetyStockDay","InitEvent","320","this.spdMain","CellClick","spdMain_CellClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.cs","SCP0127_PrecedeSafetyStockDay","InitEvent","321","this.spdMain","CellDoubleClick","SpdMain_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.cs","SCP0127_PrecedeSafetyStockDay","InitEvent","322","this.spdMain","ClipboardPasted","SpdMain_ClipboardPasted","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.cs","SCP0127_PrecedeSafetyStockDay","InitEvent","323","this.btnItemId","Click","btnItemId_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.cs","SCP0127_PrecedeSafetyStockDay","InitEvent","326","cboDivision","SelectedIndexChanged","ClbDivision_SelectedIndexChanged","+="
```

### FILE controls.csv (29 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","spdMain","FarPoint.Win.Spread.FpSpread","this","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","pnlCondition","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","cboValid","GSCM.Windows.Forms.Controls.UsrComboBox","usrLayoutControl2","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","cboStage","GSCM.Windows.Forms.Controls.UsrComboBox","usrLayoutControl2","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","cboType","GSCM.Windows.Forms.Controls.UsrComboBox","usrLayoutControl2","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","cboDivision","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","txtItemId","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","btnItemId","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","dCalendar","GSCM.Windows.Forms.Controls.UsrDateRangePicker3","usrLayoutControl2","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","lblCombo1","DevExpress.XtraLayout.LayoutControlItem","","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","emptySpaceItem5","DevExpress.XtraLayout.EmptySpaceItem","","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","emptySpaceItem6","DevExpress.XtraLayout.EmptySpaceItem","","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","lblItemId","DevExpress.XtraLayout.LayoutControlItem","","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","lblType","DevExpress.XtraLayout.LayoutControlItem","","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","emptySpaceItem2","DevExpress.XtraLayout.EmptySpaceItem","","49"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","emptySpaceItem3","DevExpress.XtraLayout.EmptySpaceItem","","50"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","lblValid","DevExpress.XtraLayout.LayoutControlItem","","51"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","emptySpaceItem7","DevExpress.XtraLayout.EmptySpaceItem","","52"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","lblItemIdButton","DevExpress.XtraLayout.LayoutControlItem","","53"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","lblStage","DevExpress.XtraLayout.LayoutControlItem","","54"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","lblPeriod","DevExpress.XtraLayout.LayoutControlItem","","55"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","pnlCondition","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","56"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","usrButton1","GSCM.Windows.Forms.Controls.UsrButton","","57"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","clbSite","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","58"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","lblSite","DevExpress.XtraLayout.LayoutControlItem","","59"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","clbPlanGroup","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","60"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","lblPlanGroup","DevExpress.XtraLayout.LayoutControlItem","","61"
```

### FILE props.csv (53 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","131","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","136","spdMain","Size","new System.Drawing.Size(1415, 574)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","151","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","156","usrLayoutControl2","Size","new System.Drawing.Size(1415, 75)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","158","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","167","cboValid","Size","new System.Drawing.Size(86, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","177","cboStage","Size","new System.Drawing.Size(146, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","187","cboType","Size","new System.Drawing.Size(138, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","220","cboDivision","Size","new System.Drawing.Size(181, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","254","txtItemId","Size","new System.Drawing.Size(194, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","287","btnItemId","Size","new System.Drawing.Size(35, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","332","dCalendar","Size","new System.Drawing.Size(210, 22)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","364","layoutControlGroup2","Size","new System.Drawing.Size(1415, 78)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","369","lblCombo1","Control","this.cboDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","375","lblCombo1","Size","new System.Drawing.Size(250, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","377","lblCombo1","Text","""Division*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","388","emptySpaceItem5","Size","new System.Drawing.Size(370, 58)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","398","emptySpaceItem6","Size","new System.Drawing.Size(12, 58)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","404","lblItemId","Control","this.txtItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","410","lblItemId","Size","new System.Drawing.Size(250, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","412","lblItemId","Text","""Model"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","419","lblType","Control","this.cboType"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","426","lblType","Size","new System.Drawing.Size(260, 27)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","428","lblType","Text","""Type"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","441","emptySpaceItem2","Size","new System.Drawing.Size(12, 58)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","452","emptySpaceItem3","Size","new System.Drawing.Size(12, 58)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","458","lblValid","Control","this.cboValid"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","463","lblValid","Size","new System.Drawing.Size(190, 27)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","465","lblValid","Text","""Valid"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","475","emptySpaceItem7","Size","new System.Drawing.Size(39, 30)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","480","lblItemIdButton","Control","this.btnItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","486","lblItemIdButton","Size","new System.Drawing.Size(39, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","488","lblItemIdButton","Text","""layoutControlItem1"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","494","lblStage","Control","this.cboStage"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","499","lblStage","Size","new System.Drawing.Size(190, 31)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","501","lblStage","Text","""Stage"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","508","lblPeriod","Control","this.dCalendar"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","514","lblPeriod","Size","new System.Drawing.Size(260, 31)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","516","lblPeriod","Text","""Period*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","524","pnlCondition","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","527","pnlCondition","Size","new System.Drawing.Size(1415, 75)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","529","pnlCondition","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","560","usrButton1","Size","new System.Drawing.Size(75, 23)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","598","clbSite","Size","new System.Drawing.Size(194, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","607","lblSite","Control","this.clbSite"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","613","lblSite","Size","new System.Drawing.Size(250, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","615","lblSite","Text","""SCM Site"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","652","clbPlanGroup","Size","new System.Drawing.Size(181, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","661","lblPlanGroup","Control","this.clbPlanGroup"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","667","lblPlanGroup","Size","new System.Drawing.Size(250, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","669","lblPlanGroup","Text","""Plan Group"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","683","this","Text","""Integration PSI"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.cs","SCP0127_PrecedeSafetyStockDay","btnItemId_Click","1092","txtItemId","Text","itemId"
```

### FILE grid_effective.csv (17 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"PRECEDE / SAFETY STOCK DAY","META+코드연결","CREATED_BY","Create By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"PRECEDE / SAFETY STOCK DAY","META+코드연결","CREATION_DATE","Creation Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"PRECEDE / SAFETY STOCK DAY","META+코드연결","DIVISION_ID","Division*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"PRECEDE / SAFETY STOCK DAY","META+코드연결","FROM_YYYYMMDD","Valid From*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"PRECEDE / SAFETY STOCK DAY","META+코드연결","ITEM_ID","Model*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"PRECEDE / SAFETY STOCK DAY","META+코드연결","LAST_UPDATE_DATE","Last Update Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"PRECEDE / SAFETY STOCK DAY","META+코드연결","LAST_UPDATED_BY","Last Update By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"PRECEDE / SAFETY STOCK DAY","META+코드연결","OPMZ_PLAN_GR_ID","Plan Group*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"PRECEDE / SAFETY STOCK DAY","META+코드연결","OPMZ_PLAN_GR_NAME","PLAN_GROUP_NAME","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"PRECEDE / SAFETY STOCK DAY","META+코드연결","PRE_KEY_VALUES","PRE_KEY_VALUES","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"PRECEDE / SAFETY STOCK DAY","META+코드연결","SCM_SITE_ID","SCM site*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"PRECEDE / SAFETY STOCK DAY","META+코드연결","STAGE","Stage*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"PRECEDE / SAFETY STOCK DAY","META+코드연결","TO_YYYYMMDD","Valid To*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"PRECEDE / SAFETY STOCK DAY","META+코드연결","TYPE_APPLY_DAY","Day*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"PRECEDE / SAFETY STOCK DAY","META+코드연결","VALID_YN","Valid","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"PRECEDE / SAFETY STOCK DAY","META+코드연결","VALUE_DESCRIPTION","Description","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"PRECEDE / SAFETY STOCK DAY","META+코드연결","VALUE_TYPE","Type*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
```

### FILE grid_code.csv (11 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.cs","SCP0127_PrecedeSafetyStockDay","CreateSpread","288","PRECEDE / SAFETY STOCK DAY","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ PRECEDE / SAFETY STOCK DAY ¦ PRECEDE / SAFETY STOCK DAY ¦ 1 ¦ 1 ¦ 35","","","spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 1 ¦ 1 ¦ 35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.cs","SCP0127_PrecedeSafetyStockDay","CreateSpread","289","PRECEDE / SAFETY STOCK DAY","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?spdMain.ActiveSheetIndex}","","","spdMain.Name ¦ spdMain.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.cs","SCP0127_PrecedeSafetyStockDay","CreateSpread","290","PRECEDE / SAFETY STOCK DAY","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.cs","SCP0127_PrecedeSafetyStockDay","InitSpread","301","PRECEDE / SAFETY STOCK DAY","SHEET","InitSheet","HARDCODED","","","","PRECEDE / SAFETY STOCK DAY","","","SpdSheet.shtMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.cs","SCP0127_PrecedeSafetyStockDay","InitSpread","313","PRECEDE / SAFETY STOCK DAY","META_BUILD","SetSheetHeaderColumnSCP","EXPR","","","","{?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} ¦ 1 ¦ {?false} ¦ ","siObj,iColumnHeaderRowCount,chkAll,datePreColumnName","","siMain ¦ 1 ¦ false ¦ """""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.cs","SCP0127_PrecedeSafetyStockDay","EditButton","370","","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?spdMain.ActiveSheetIndex}","","if(spdMain != null)","spdMain.Name ¦ spdMain.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.cs","SCP0127_PrecedeSafetyStockDay","FindData_Main","404","PRECEDE / SAFETY STOCK DAY","SHEET","ChangeSheet","HARDCODED","","","","PRECEDE / SAFETY STOCK DAY","","","SpdSheet.shtMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","102","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","103","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","104","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.Designer.cs","SCP0127_PrecedeSafetyStockDay","InitializeComponent","105","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (2 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.cs","SCP0127_PrecedeSafetyStockDay","SpdMain_ClipboardPasted","1110","dtPlanGroup.Select().Where(c => c[""NAME""].ToString() == siMain.ActiveSheet.Cells[iRow, iCol].Text).FirstOrDefault()","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.cs","SCP0127_PrecedeSafetyStockDay","SpdMain_ClipboardPasted","1110","c","NAME","[]"
```

### FILE commented_calls.csv (0 rows)
```csv
"variant","file","line","kind","candidate","key","status"
```

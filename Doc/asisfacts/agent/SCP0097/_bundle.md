# SCP0097 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.csproj | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.csproj | 594 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.csproj | 421 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| button:FindButton | FindButton > Find_Data > FindData_Main | 307 | SCP.SCP0097_GET_SCP_BOM_ELEC | MATCH | SP SCP0097_GET_SCP_BOM_ELEC |
| button:SaveButton | SaveButton > SaveData_Main > FindData_Main | 307 | SCP.SCP0097_GET_SCP_BOM_ELEC | MATCH | SP SCP0097_GET_SCP_BOM_ELEC |
| button:SaveButton | SaveButton > SaveData_Main | 401 | SCP.SCP0097_SAVE_SCP_BOM_ELEC | MATCH | SP SCP0097_SAVE_SCP_BOM_ELEC |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| SCP.SCP0097_GET_SCP_BOM_ELEC | MATCH | 1 | SP SCP0097_GET_SCP_BOM_ELEC | EXEC:SCP0097_GET_SCP_BOM_ELEC, SELECT:SCM_MST_ITEM_SN, SELECT:SCP_MST_BOM_ELEC, REF:STRING_SPLIT |  |
| SCP.SCP0097_SAVE_SCP_BOM_ELEC | MATCH | 1 | SP SCP0097_SAVE_SCP_BOM_ELEC | EXEC:SCP0097_SAVE_SCP_BOM_ELEC, EXEC:PR_SCM_SYS_LOG_BATCH, CREATE:#SCP0097_SAVE_SCP_BOM_ELEC, INSERT:#SPLIT_DATA, REF:UF_FX_STRING_SPLIT, INSERT:#SCP0097_SAVE_SCP_BOM_ELEC, SELECT:#SPLIT_DATA, MERGE:SCP_MST_BOM_ELEC, SELECT:#SCP0097_SAVE_SCP_BOM_ELEC, INSERT:SCM_SYS_LOG_BATCH |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| SaveData_Main | dtErr.Rows[0] | ERR_MESSAGE |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| GetCheckedListValue | DefineProperty:106, EditButton:253, FindData_Main:289 | CString.GetCheckedListValue | CODE |
| SetSheetHeaderColumn | SetSpreadInit:197 | SpreadInfo.SetSheetHeaderColumn | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |
| OnShown | OnShown:585 | BaseForm.OnShown | NowGroupID, USER_ID |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this.spdMain | EditChange | SpdMain_EditChange | InitializeComponent:309 |
| this | Load | Form_Load | .ctor:87 |
| cboDivision | SelectedIndexChanged | ClbDivision_SelectedIndexChanged | InitEvent:205 |
| spdMain | CellDoubleClick | SpdMain_CellDoubleClick | InitEvent:207 |
| spdMain | TopChange | SpdMain_TopChange | InitEvent:208 |
| spdMain | CellClick | SpdMain_CellClick | InitEvent:209 |
| dsdmMain | Changed | SpdMain_Changed | InitEvent:212 |
| spdMain | ClipboardPasted | SpdMain_ClipboardPasted | InitEvent:214 |
| this.spdMain | ActiveSheetChanged | SpdMain_ActiveSheetChanged | InitEvent:216 |

## 6. 컨트롤 (17개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 3 | layoutControlItem1, layoutControlItem5, layoutControlItem6 |
| EmptySpaceItem | 3 | emptySpaceItem2, emptySpaceItem6, emptySpaceItem7 |
| UsrLayoutControl | 2 | usrLayoutControl1, usrLayoutControl2 |
| LayoutControlGroup | 2 | layoutControlGroup1, layoutControlGroup2 |
| UsrMultiLineEditor | 2 | txtParentID, txtChildID |
| SheetView | 2 | spdMain_Sheet1, spdExcept_Sheet1 |
| UsrConditionPanel | 1 | usrConditionPanel1 |
| UsrCombo | 1 | cboDivision |
| FpSpread | 1 | spdMain |

## 7. 확인 필요 (0건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 4 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 13 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.TB_FX_Favorite | 2 | dbmeta_dbo_TB_FX_Favorite.csv |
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
| SCM_MST_SHEET_COLUMNS | SCP0097 | SCP BOM Elec | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 |

실제 SP 실행 결과와 매칭되는 시트가 없습니다 (grid 단계 미실행 또는 시트명 불일치).

## 11. 코드로 정의된 Grid — 구성 방식: **META(프레임워크) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: SCP BOM Elec
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumn@SetSpreadInit:197

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| InitializeComponent |  | 325 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 326 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 327 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 328 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCP BOM Elec | META+코드연결 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (2 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.cs","SCP0097_SCP_BOM_Elec","FindData_Main","307","ctor","fox","SCP.SCP0097_GET_SCP_BOM_ELEC","SCP.SCP0097_GET_SCP_BOM_ELEC","MATCH","SP SCP0097_GET_SCP_BOM_ELEC","EXEC:SCP0097_GET_SCP_BOM_ELEC, SELECT:SCM_MST_ITEM_SN, SELECT:SCP_MST_BOM_ELEC, REF:STRING_SPLIT","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.cs","SCP0097_SCP_BOM_Elec","SaveData_Main","401","ctor","fox","SCP.SCP0097_SAVE_SCP_BOM_ELEC","SCP.SCP0097_SAVE_SCP_BOM_ELEC","MATCH","SP SCP0097_SAVE_SCP_BOM_ELEC","EXEC:SCP0097_SAVE_SCP_BOM_ELEC, EXEC:PR_SCM_SYS_LOG_BATCH, CREATE:#SCP0097_SAVE_SCP_BOM_ELEC, INSERT:#SPLIT_DATA, REF:UF_FX_STRING_SPLIT, INSERT:#SCP0097_SAVE_SCP_BOM_ELEC, SELECT:#SPLIT_DATA, MERGE:SCP_MST_BOM_ELEC, SELECT:#SCP0097_SAVE_SCP_BOM_ELEC, INSERT:SCM_SYS_LOG_BATCH","",""
```

### FILE flow.csv (3 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.cs","SCP0097_SCP_BOM_Elec","button","FindButton","FindButton > Find_Data > FindData_Main","FindData_Main","307","SCP.SCP0097_GET_SCP_BOM_ELEC","MATCH","SP SCP0097_GET_SCP_BOM_ELEC","EXEC:SCP0097_GET_SCP_BOM_ELEC, SELECT:SCM_MST_ITEM_SN, SELECT:SCP_MST_BOM_ELEC, REF:STRING_SPLIT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.cs","SCP0097_SCP_BOM_Elec","button","SaveButton","SaveButton > SaveData_Main","SaveData_Main","401","SCP.SCP0097_SAVE_SCP_BOM_ELEC","MATCH","SP SCP0097_SAVE_SCP_BOM_ELEC","EXEC:SCP0097_SAVE_SCP_BOM_ELEC, EXEC:PR_SCM_SYS_LOG_BATCH, CREATE:#SCP0097_SAVE_SCP_BOM_ELEC, INSERT:#SPLIT_DATA, REF:UF_FX_STRING_SPLIT, INSERT:#SCP0097_SAVE_SCP_BOM_ELEC, SELECT:#SPLIT_DATA, MERGE:SCP_MST_BOM_ELEC, SELECT:#SCP0097_SAVE_SCP_BOM_ELEC, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.cs","SCP0097_SCP_BOM_Elec","button","SaveButton","SaveButton > SaveData_Main > FindData_Main","FindData_Main","307","SCP.SCP0097_GET_SCP_BOM_ELEC","MATCH","SP SCP0097_GET_SCP_BOM_ELEC","EXEC:SCP0097_GET_SCP_BOM_ELEC, SELECT:SCM_MST_ITEM_SN, SELECT:SCP_MST_BOM_ELEC, REF:STRING_SPLIT"
```

### FILE events.csv (9 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","InitializeComponent","309","this.spdMain","EditChange","SpdMain_EditChange","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.cs","SCP0097_SCP_BOM_Elec",".ctor","87","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.cs","SCP0097_SCP_BOM_Elec","InitEvent","205","cboDivision","SelectedIndexChanged","ClbDivision_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.cs","SCP0097_SCP_BOM_Elec","InitEvent","207","spdMain","CellDoubleClick","SpdMain_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.cs","SCP0097_SCP_BOM_Elec","InitEvent","208","spdMain","TopChange","SpdMain_TopChange","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.cs","SCP0097_SCP_BOM_Elec","InitEvent","209","spdMain","CellClick","SpdMain_CellClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.cs","SCP0097_SCP_BOM_Elec","InitEvent","212","dsdmMain","Changed","SpdMain_Changed","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.cs","SCP0097_SCP_BOM_Elec","InitEvent","214","spdMain","ClipboardPasted","SpdMain_ClipboardPasted","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.cs","SCP0097_SCP_BOM_Elec","InitEvent","216","this.spdMain","ActiveSheetChanged","SpdMain_ActiveSheetChanged","+="
```

### FILE controls.csv (17 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","usrLayoutControl1","GSCM.Windows.Forms.Controls.UsrLayoutControl","","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","layoutControlGroup1","DevExpress.XtraLayout.LayoutControlGroup","","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","cboDivision","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","txtParentID","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","txtChildID","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","layoutControlItem1","DevExpress.XtraLayout.LayoutControlItem","","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","layoutControlItem5","DevExpress.XtraLayout.LayoutControlItem","","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","layoutControlItem6","DevExpress.XtraLayout.LayoutControlItem","","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","emptySpaceItem2","DevExpress.XtraLayout.EmptySpaceItem","","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","emptySpaceItem6","DevExpress.XtraLayout.EmptySpaceItem","","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","emptySpaceItem7","DevExpress.XtraLayout.EmptySpaceItem","","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","spdMain","FarPoint.Win.Spread.FpSpread","this","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","spdExcept_Sheet1","FarPoint.Win.Spread.SheetView","","49"
```

### FILE props.csv (28 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","InitializeComponent","72","usrLayoutControl1","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","InitializeComponent","76","usrLayoutControl1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","InitializeComponent","85","layoutControlGroup1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","InitializeComponent","90","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","InitializeComponent","93","usrConditionPanel1","Size","new System.Drawing.Size(1267, 38)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","InitializeComponent","95","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","InitializeComponent","103","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","InitializeComponent","107","usrLayoutControl2","Size","new System.Drawing.Size(1267, 38)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","InitializeComponent","109","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","InitializeComponent","143","cboDivision","Size","new System.Drawing.Size(163, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","InitializeComponent","177","txtParentID","Size","new System.Drawing.Size(175, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","InitializeComponent","211","txtChildID","Size","new System.Drawing.Size(186, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","InitializeComponent","228","layoutControlGroup2","Size","new System.Drawing.Size(1267, 45)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","InitializeComponent","233","layoutControlItem1","Control","this.cboDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","InitializeComponent","238","layoutControlItem1","Size","new System.Drawing.Size(218, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","InitializeComponent","240","layoutControlItem1","Text","""Division*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","InitializeComponent","247","layoutControlItem5","Control","this.txtParentID"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","InitializeComponent","253","layoutControlItem5","Size","new System.Drawing.Size(250, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","InitializeComponent","255","layoutControlItem5","Text","""Parent Item"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","InitializeComponent","262","layoutControlItem6","Control","this.txtChildID"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","InitializeComponent","268","layoutControlItem6","Size","new System.Drawing.Size(250, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","InitializeComponent","270","layoutControlItem6","Text","""Child Item"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","InitializeComponent","280","emptySpaceItem2","Size","new System.Drawing.Size(10, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","InitializeComponent","288","emptySpaceItem6","Size","new System.Drawing.Size(11, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","InitializeComponent","296","emptySpaceItem7","Size","new System.Drawing.Size(508, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","InitializeComponent","302","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","InitializeComponent","307","spdMain","Size","new System.Drawing.Size(1267, 536)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","InitializeComponent","375","this","Text","""SCP BOM(Elec)"""
```

### FILE grid_effective.csv (13 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"SCP BOM Elec","META+코드연결","CHILD_ITEM_ID","Child Item","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"SCP BOM Elec","META+코드연결","CHILD_ITEM_NAME","Child Item Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"SCP BOM Elec","META+코드연결","CREATED_BY","Created By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"SCP BOM Elec","META+코드연결","CREATION_DATE","Creation Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"SCP BOM Elec","META+코드연결","DIVISION_ID","Division","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"SCP BOM Elec","META+코드연결","ELECTRODE_TYPE","Electrode Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"SCP BOM Elec","META+코드연결","LAST_UPDATE_DATE","Last Update Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"SCP BOM Elec","META+코드연결","LAST_UPDATED_BY","Last Updated By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"SCP BOM Elec","META+코드연결","PARENT_ITEM_ID","Parent Item","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"SCP BOM Elec","META+코드연결","PARENT_ITEM_NAME","Parent Item Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"SCP BOM Elec","META+코드연결","SCP_YN","SCP YN","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"SCP BOM Elec","META+코드연결","STOCK_SUM","STOCK SUM","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"SCP BOM Elec","META+코드연결","USAGE","Usage","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
```

### FILE grid_code.csv (16 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.cs","SCP0097_SCP_BOM_Elec","CreateSpread","176","SCP BOM Elec","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ SCP BOM Elec ¦ SCP BOM Elec ¦ 1 ¦ 1 ¦ 30","","","spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 1 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.cs","SCP0097_SCP_BOM_Elec","CreateSpread","177","SCP BOM Elec","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?spdMain.ActiveSheetIndex}","","","spdMain.Name ¦ spdMain.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.cs","SCP0097_SCP_BOM_Elec","CreateSpread","179","SCP BOM Elec","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.cs","SCP0097_SCP_BOM_Elec","InitSpread","187","0","SHEET","ChangeSheet","EXPR","","","","0","","","0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.cs","SCP0097_SCP_BOM_Elec","InitSpread","188","SCP BOM Elec","SHEET","ChangeActiveSheet","HARDCODED","","","","SCP BOM Elec","sSheetName","","SpdSheet.shtMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.cs","SCP0097_SCP_BOM_Elec","SetSpreadInit","195","0","SHEET","ChangeSheet","EXPR","","","","0","","if(sheetName.Equals(""SCP BOM Elec""))","0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.cs","SCP0097_SCP_BOM_Elec","SetSpreadInit","196","0","SHEET","InitSheet","EXPR","","","","0","","if(sheetName.Equals(""SCP BOM Elec""))","0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.cs","SCP0097_SCP_BOM_Elec","SetSpreadInit","197","0","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} || {?GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex)} ¦ 1","siObj,iColumnHeaderRowCount","if(sheetName.Equals(""SCP BOM Elec""))","siMain ¦ 1"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.cs","SCP0097_SCP_BOM_Elec","EditButton","250","","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?fps.ActiveSheetIndex}","","if(fps != null) ⟫ if(fps.Name == ""spdMain"" && spdMain.ActiveSheetIndex == 0)","spdMain.Name ¦ fps.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.cs","SCP0097_SCP_BOM_Elec","FindData_Main","292","SCP BOM Elec","SHEET","ChangeSheet","HARDCODED","","","","SCP BOM Elec","","","SpdSheet.shtMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.cs","SCP0097_SCP_BOM_Elec","SpdMain_ActiveSheetChanged","499","SCP BOM Elec","SHEET","ChangeSheet","HARDCODED","","","","SCP BOM Elec","","if(((FarPoint.Win.Spread.FpSpread)sender).ActiveSheet.SheetName == ""SCP BOM Elec"")","SpdSheet.shtMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.cs","SCP0097_SCP_BOM_Elec","SpdMain_ActiveSheetChanged","500","SCP BOM Elec","SHEET","ChangeActiveSheet","HARDCODED","","","","SCP BOM Elec","sSheetName","if(((FarPoint.Win.Spread.FpSpread)sender).ActiveSheet.SheetName == ""SCP BOM Elec"")","SpdSheet.shtMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","InitializeComponent","325","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","InitializeComponent","326","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","InitializeComponent","327","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs","SCP0097_SCP_BOM_Elec","InitializeComponent","328","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (1 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.cs","SCP0097_SCP_BOM_Elec","SaveData_Main","427","dtErr.Rows[0]","ERR_MESSAGE","[]"
```

### FILE commented_calls.csv (0 rows)
```csv
"variant","file","line","kind","candidate","key","status"
```

# SCP0133 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.
> ⚠ .sln 미등록 전용 프로젝트(current 로 취급 · files.csv sln_registered=N): 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.csproj

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.csproj | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.csproj | 1559 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.csproj | 783 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| button:FindButton | FindButton > FindData_Main | 644 | SCP.SCP0133_GET_WAREHOUSE_CAPACITY | MATCH | SP SCP0133_GET_WAREHOUSE_CAPACITY |
| button:FindButton | FindButton > FindData_Main | 644 | SCP.SCP0133_GET_WAREHOUSE_ITEM_MAPPING | MATCH | SP SCP0133_GET_WAREHOUSE_ITEM_MAPPING |
| button:SaveButton | SaveButton > SaveData_WhCapa > GetSearchInfo | 250 | SCP.SCP0133_GET_SEARCH_INFO | MATCH | SP SCP0133_GET_SEARCH_INFO |
| button:SaveButton | SaveButton > SaveData_ItemMapping > FindData_Main | 644 | SCP.SCP0133_GET_WAREHOUSE_CAPACITY | MATCH | SP SCP0133_GET_WAREHOUSE_CAPACITY |
| button:SaveButton | SaveButton > SaveData_ItemMapping > FindData_Main | 644 | SCP.SCP0133_GET_WAREHOUSE_ITEM_MAPPING | MATCH | SP SCP0133_GET_WAREHOUSE_ITEM_MAPPING |
| button:SaveButton | SaveButton > SaveData_WhCapa | 878 | SCP.SCP0133_SAVE_WAREHOUSE_CAPACITY | MATCH | SP SCP0133_SAVE_WAREHOUSE_CAPACITY |
| button:SaveButton | SaveButton > SaveData_ItemMapping | 1071 | SCP.SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING | MATCH | SP SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING |
| event:this.Load | Form_Load > InitControls | 184 | biz:CommonData.YesOrNo | BIZ_MATCH |  |
| event:this.spdMain.ActiveSheetChanged | SpdMain_ActiveSheetChanged > GetSearchInfo | 250 | SCP.SCP0133_GET_SEARCH_INFO | MATCH | SP SCP0133_GET_SEARCH_INFO |
| unreached:(진입점 미연결) | <field:dtValidYn> | 52 | biz:CommonData.YesOrNo | BIZ_MATCH |  |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| biz:CommonData.YesOrNo | BIZ_MATCH | 2 |  |  |  |
| SCP.SCP0133_GET_SEARCH_INFO | MATCH | 1 | SP SCP0133_GET_SEARCH_INFO | EXEC:SCP0133_GET_SEARCH_INFO, SELECT:SCP_OPMZ_PLAN_GR_M, INSERT:#SCM_SITE, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SITE_ITEM, SELECT:#SCM_SITE, SELECT:SCP_OPMZ_WAREHOUSE_CAPACITY, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCP_MST_FINAL_ITEM |  |
| SCP.SCP0133_GET_WAREHOUSE_CAPACITY | MATCH | 1 | SP SCP0133_GET_WAREHOUSE_CAPACITY | EXEC:SCP0133_GET_WAREHOUSE_CAPACITY, SELECT:SCP_OPMZ_WAREHOUSE_CAPACITY, REF:STRING_SPLIT |  |
| SCP.SCP0133_GET_WAREHOUSE_ITEM_MAPPING | MATCH | 1 | SP SCP0133_GET_WAREHOUSE_ITEM_MAPPING | EXEC:SCP0133_GET_WAREHOUSE_ITEM_MAPPING, SELECT:SCP_OPMZ_WAREHOUSE_ITEM_MAPPING, REF:STRING_SPLIT |  |
| SCP.SCP0133_SAVE_WAREHOUSE_CAPACITY | MATCH | 1 | SP SCP0133_SAVE_WAREHOUSE_CAPACITY | EXEC:SCP0133_SAVE_WAREHOUSE_CAPACITY, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_OPMZ_WAREHOUSE_CAPACITY, INSERT:SCP_OPMZ_WAREHOUSE_CAPACITY, UPDATE:SCP_OPMZ_WAREHOUSE_CAPACITY, DELETE:SCP_OPMZ_WAREHOUSE_CAPACITY, INSERT:SCM_SYS_LOG_BATCH |  |
| SCP.SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING | MATCH | 1 | SP SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING | EXEC:SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_OPMZ_WAREHOUSE_ITEM_MAPPING, INSERT:SCP_OPMZ_WAREHOUSE_ITEM_MAPPING, UPDATE:SCP_OPMZ_WAREHOUSE_ITEM_MAPPING, DELETE:SCP_OPMZ_WAREHOUSE_ITEM_MAPPING, INSERT:SCM_SYS_LOG_BATCH |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| CopyPlantSite | row | CODE, NAME |
| InitControls | row | CODE, NAME |
| SpdMain_ClipboardPasted | dtPlanGroup.Select().Where(c => c["NAME"].ToString() == siMain.ActiveSheet.Cells[iRow, iCol].Text).FirstOrDefault() | CODE |
| SpdMain_ClipboardPasted | c | NAME |
| SpdMain_ClipboardPasted | dtWarehouseTemp.Rows[0] | SCM_SITE_ID, STAGE |
| SpdMain_ComboSelChange | dtWarehouseTemp.Rows[0] | SCM_SITE_ID, STAGE |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| DataBind | InitControls:184 | UsrComboBox.DataBind | CODE, NAME |
| GetCheckedListValue | RefreshPlanGroupByDivision:325, RefreshSiteByPlanGroup:338, RefreshSiteByDivision:355, RefreshStageByDivision:378, RefreshWarehouse:387, RefreshWarehouse:393, SetVisibleSheetColumns:515, FindData_Main:619 | CString.GetCheckedListValue | CODE |
| SetSheetHeaderColumnSCP | InitSpread:451, SetSpreadInit:475 | SpreadInfo.SetSheetHeaderColumnSCP | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this | Load | Form_Load | .ctor:153 |
| cboDivision | SelectedIndexChanged | ClbDivision_SelectedIndexChanged | InitEvent:480 |
| clbPlanGroup | SelectedIndexChanged | CboPlanGroup_SelectedIndexChanged | InitEvent:481 |
| this.spdMain | TopChange | SpdMain_TopChange | InitEvent:483 |
| this.spdMain | CellClick | spdMain_CellClick | InitEvent:484 |
| this.spdMain | CellDoubleClick | SpdMain_CellDoubleClick | InitEvent:485 |
| this.spdMain | ClipboardPasted | SpdMain_ClipboardPasted | InitEvent:486 |
| this.spdMain | ActiveSheetChanged | SpdMain_ActiveSheetChanged | InitEvent:487 |
| this.spdMain | ActiveSheetChanging | spdSub_ActiveSheetChanging | InitEvent:488 |
| this.spdMain | ComboSelChange | SpdMain_ComboSelChange | InitEvent:489 |
| this.btnItemId | Click | btnItemId_Click | InitEvent:490 |
| this.spdMain | EditChange | SpdMain_EditChange | InitEvent:493 |
| this.spdMain | EditModeOff | SpdMain_EditModeOff | InitEvent:494 |
| dsdmMain | Changed | SpdMain_Changed | InitEvent:497 |
| dsdmExcept | Changed | SpdMain_Changed | InitEvent:500 |

## 6. 컨트롤 (29개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 9 | lblCombo1, lblStage, lblValid, lblPeriod, lblWarehouse, lblItemId, lblItemIdButton, lblPlanGroup, lblSite |
| EmptySpaceItem | 5 | emptySpaceItem5, emptySpaceItem6, emptySpaceItem4, emptySpaceItem1, emptySpaceItem8 |
| UsrComboBox | 2 | cboValid, cboStage |
| UsrButton | 2 | btnItemId, usrButton1 |
| UsrCheckedList | 2 | clbPlanGroup, clbSite |
| SheetView | 1 | spdMain_Sheet1 |
| FpSpread | 1 | spdMain |
| UsrLayoutControl | 1 | usrLayoutControl2 |
| UsrCheckedList2 | 1 | clbWarehouse |
| UsrCombo | 1 | cboDivision |
| UsrDateRangePicker3 | 1 | dCalendar |
| UsrMultiLineEditor | 1 | txtItemId |
| LayoutControlGroup | 1 | layoutControlGroup2 |
| UsrConditionPanel | 1 | pnlCondition |

## 7. 확인 필요 (0건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 80 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 31 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.TB_FX_Favorite | 1 | dbmeta_dbo_TB_FX_Favorite.csv |
| dbo.TB_FX_GroupMenuAuth | 3 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| dbo.TB_FX_MenuItemInfo | 1 | dbmeta_dbo_TB_FX_MenuItemInfo.csv |
| dbo.TB_FX_ProgramInfo | 1 | dbmeta_dbo_TB_FX_ProgramInfo.csv |

## 9. 주석/비활성 처리된 호출 (0건, 활성 집계 제외)
| 줄 | 값 | 상태 |
|---:|---|---|

## 10. Division별 Grid 정의 (메타 규칙 전개, 상세 grid_rule.csv)
규칙: DIVISION_ID 빈값=전체 / VISIBLE_FLAG·VALID_YN='Y' / USER_SELECTABLE_FLAG='N'=필수 / DEFAULT_FLAG='Y'=기본 / 그 외=선택. 셀 값은 `필수+기본/선택` 컬럼 수.

| 테이블 | 프로그램 | 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCM_MST_SHEET_COLUMNS | SCP0133 | Warehouse Capacity | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 |
| SCM_MST_SHEET_COLUMNS | SCP0133 | Warehouse Item Mapping | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 |

실제 SP 실행 결과와 매칭되는 시트가 없습니다 (grid 단계 미실행 또는 시트명 불일치).

## 11. 코드로 정의된 Grid — 구성 방식: **META(프레임워크) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: Warehouse Capacity, Warehouse Item Mapping
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumnSCP@InitSpread:451, SetSheetHeaderColumnSCP@SetSpreadInit:475

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| SetVisibleSheetColumns |  | 522 | 표시/라벨 변경 | SetVisibleSheetColumn | {?GetSheetInfo(spdMain.Name, SpdSheet.sht01WhCapa)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.sht02ItemMap)} \|\| {?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} |  | if(_sActiveSheetName == "Warehouse Item Mapping") ⟫ if(division.IndexOf("81_UC") >= 0) |
| SetVisibleSheetColumns |  | 526 | 표시/라벨 변경 | SetVisibleSheetColumn | {?GetSheetInfo(spdMain.Name, SpdSheet.sht01WhCapa)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.sht02ItemMap)} \|\| {?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} |  | if(_sActiveSheetName == "Warehouse Item Mapping") ⟫ else!(division.IndexOf("81_UC") >= 0) |
| InitializeComponent |  | 102 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 103 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 104 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 105 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Warehouse Capacity | META+코드연결 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 |
| Warehouse Item Mapping | META+코드연결 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (7 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","<field:dtValidYn>","52","derived","biz","CommonData.YesOrNo","biz:CommonData.YesOrNo","BIZ_MATCH","","","Data.Common[case Type.YesOrNo:Type.YesOrNo] > Data.CallBizData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","InitControls","184","derived","biz","CommonData.YesOrNo","biz:CommonData.YesOrNo","BIZ_MATCH","","","UsrComboBox.DataBind[case Type.YesOrNo:Type.YesOrNo] > Data.Common[case param:Type.YesOrNo] > Data.CallBizData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","GetSearchInfo","250","ctor","fox","SCP.SCP0133_GET_SEARCH_INFO","SCP.SCP0133_GET_SEARCH_INFO","MATCH","SP SCP0133_GET_SEARCH_INFO","EXEC:SCP0133_GET_SEARCH_INFO, SELECT:SCP_OPMZ_PLAN_GR_M, INSERT:#SCM_SITE, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SITE_ITEM, SELECT:#SCM_SITE, SELECT:SCP_OPMZ_WAREHOUSE_CAPACITY, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCP_MST_FINAL_ITEM","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","FindData_Main","644","ctor","fox","SCP.SCP0133_GET_WAREHOUSE_CAPACITY","SCP.SCP0133_GET_WAREHOUSE_CAPACITY","MATCH","SP SCP0133_GET_WAREHOUSE_CAPACITY","EXEC:SCP0133_GET_WAREHOUSE_CAPACITY, SELECT:SCP_OPMZ_WAREHOUSE_CAPACITY, REF:STRING_SPLIT","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","FindData_Main","644","ctor","fox","SCP.SCP0133_GET_WAREHOUSE_ITEM_MAPPING","SCP.SCP0133_GET_WAREHOUSE_ITEM_MAPPING","MATCH","SP SCP0133_GET_WAREHOUSE_ITEM_MAPPING","EXEC:SCP0133_GET_WAREHOUSE_ITEM_MAPPING, SELECT:SCP_OPMZ_WAREHOUSE_ITEM_MAPPING, REF:STRING_SPLIT","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","SaveData_WhCapa","878","ctor","fox","SCP.SCP0133_SAVE_WAREHOUSE_CAPACITY","SCP.SCP0133_SAVE_WAREHOUSE_CAPACITY","MATCH","SP SCP0133_SAVE_WAREHOUSE_CAPACITY","EXEC:SCP0133_SAVE_WAREHOUSE_CAPACITY, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_OPMZ_WAREHOUSE_CAPACITY, INSERT:SCP_OPMZ_WAREHOUSE_CAPACITY, UPDATE:SCP_OPMZ_WAREHOUSE_CAPACITY, DELETE:SCP_OPMZ_WAREHOUSE_CAPACITY, INSERT:SCM_SYS_LOG_BATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","SaveData_ItemMapping","1071","ctor","fox","SCP.SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING","SCP.SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING","MATCH","SP SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING","EXEC:SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_OPMZ_WAREHOUSE_ITEM_MAPPING, INSERT:SCP_OPMZ_WAREHOUSE_ITEM_MAPPING, UPDATE:SCP_OPMZ_WAREHOUSE_ITEM_MAPPING, DELETE:SCP_OPMZ_WAREHOUSE_ITEM_MAPPING, INSERT:SCM_SYS_LOG_BATCH","",""
```

### FILE flow.csv (10 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","event","this.Load","Form_Load > InitControls","InitControls","184","biz:CommonData.YesOrNo","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","event","this.spdMain.ActiveSheetChanged","SpdMain_ActiveSheetChanged > GetSearchInfo","GetSearchInfo","250","SCP.SCP0133_GET_SEARCH_INFO","MATCH","SP SCP0133_GET_SEARCH_INFO","EXEC:SCP0133_GET_SEARCH_INFO, SELECT:SCP_OPMZ_PLAN_GR_M, INSERT:#SCM_SITE, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SITE_ITEM, SELECT:#SCM_SITE, SELECT:SCP_OPMZ_WAREHOUSE_CAPACITY, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCP_MST_FINAL_ITEM"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","button","FindButton","FindButton > FindData_Main","FindData_Main","644","SCP.SCP0133_GET_WAREHOUSE_CAPACITY","MATCH","SP SCP0133_GET_WAREHOUSE_CAPACITY","EXEC:SCP0133_GET_WAREHOUSE_CAPACITY, SELECT:SCP_OPMZ_WAREHOUSE_CAPACITY, REF:STRING_SPLIT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","button","FindButton","FindButton > FindData_Main","FindData_Main","644","SCP.SCP0133_GET_WAREHOUSE_ITEM_MAPPING","MATCH","SP SCP0133_GET_WAREHOUSE_ITEM_MAPPING","EXEC:SCP0133_GET_WAREHOUSE_ITEM_MAPPING, SELECT:SCP_OPMZ_WAREHOUSE_ITEM_MAPPING, REF:STRING_SPLIT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","button","SaveButton","SaveButton > SaveData_ItemMapping","SaveData_ItemMapping","1071","SCP.SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING","MATCH","SP SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING","EXEC:SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_OPMZ_WAREHOUSE_ITEM_MAPPING, INSERT:SCP_OPMZ_WAREHOUSE_ITEM_MAPPING, UPDATE:SCP_OPMZ_WAREHOUSE_ITEM_MAPPING, DELETE:SCP_OPMZ_WAREHOUSE_ITEM_MAPPING, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","button","SaveButton","SaveButton > SaveData_ItemMapping > FindData_Main","FindData_Main","644","SCP.SCP0133_GET_WAREHOUSE_CAPACITY","MATCH","SP SCP0133_GET_WAREHOUSE_CAPACITY","EXEC:SCP0133_GET_WAREHOUSE_CAPACITY, SELECT:SCP_OPMZ_WAREHOUSE_CAPACITY, REF:STRING_SPLIT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","button","SaveButton","SaveButton > SaveData_ItemMapping > FindData_Main","FindData_Main","644","SCP.SCP0133_GET_WAREHOUSE_ITEM_MAPPING","MATCH","SP SCP0133_GET_WAREHOUSE_ITEM_MAPPING","EXEC:SCP0133_GET_WAREHOUSE_ITEM_MAPPING, SELECT:SCP_OPMZ_WAREHOUSE_ITEM_MAPPING, REF:STRING_SPLIT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","button","SaveButton","SaveButton > SaveData_WhCapa","SaveData_WhCapa","878","SCP.SCP0133_SAVE_WAREHOUSE_CAPACITY","MATCH","SP SCP0133_SAVE_WAREHOUSE_CAPACITY","EXEC:SCP0133_SAVE_WAREHOUSE_CAPACITY, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_OPMZ_WAREHOUSE_CAPACITY, INSERT:SCP_OPMZ_WAREHOUSE_CAPACITY, UPDATE:SCP_OPMZ_WAREHOUSE_CAPACITY, DELETE:SCP_OPMZ_WAREHOUSE_CAPACITY, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","button","SaveButton","SaveButton > SaveData_WhCapa > GetSearchInfo","GetSearchInfo","250","SCP.SCP0133_GET_SEARCH_INFO","MATCH","SP SCP0133_GET_SEARCH_INFO","EXEC:SCP0133_GET_SEARCH_INFO, SELECT:SCP_OPMZ_PLAN_GR_M, INSERT:#SCM_SITE, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SITE_ITEM, SELECT:#SCM_SITE, SELECT:SCP_OPMZ_WAREHOUSE_CAPACITY, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCP_MST_FINAL_ITEM"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","unreached","(진입점 미연결)","<field:dtValidYn>","<field:dtValidYn>","52","biz:CommonData.YesOrNo","BIZ_MATCH","",""
```

### FILE events.csv (15 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity",".ctor","153","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","InitEvent","480","cboDivision","SelectedIndexChanged","ClbDivision_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","InitEvent","481","clbPlanGroup","SelectedIndexChanged","CboPlanGroup_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","InitEvent","483","this.spdMain","TopChange","SpdMain_TopChange","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","InitEvent","484","this.spdMain","CellClick","spdMain_CellClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","InitEvent","485","this.spdMain","CellDoubleClick","SpdMain_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","InitEvent","486","this.spdMain","ClipboardPasted","SpdMain_ClipboardPasted","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","InitEvent","487","this.spdMain","ActiveSheetChanged","SpdMain_ActiveSheetChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","InitEvent","488","this.spdMain","ActiveSheetChanging","spdSub_ActiveSheetChanging","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","InitEvent","489","this.spdMain","ComboSelChange","SpdMain_ComboSelChange","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","InitEvent","490","this.btnItemId","Click","btnItemId_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","InitEvent","493","this.spdMain","EditChange","SpdMain_EditChange","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","InitEvent","494","this.spdMain","EditModeOff","SpdMain_EditModeOff","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","InitEvent","497","dsdmMain","Changed","SpdMain_Changed","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","InitEvent","500","dsdmExcept","Changed","SpdMain_Changed","+="
```

### FILE controls.csv (29 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","spdMain","FarPoint.Win.Spread.FpSpread","this","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","pnlCondition","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","clbWarehouse","GSCM.Windows.Forms.Controls.UsrCheckedList2","usrLayoutControl2","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","cboValid","GSCM.Windows.Forms.Controls.UsrComboBox","usrLayoutControl2","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","cboDivision","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","cboStage","GSCM.Windows.Forms.Controls.UsrComboBox","usrLayoutControl2","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","dCalendar","GSCM.Windows.Forms.Controls.UsrDateRangePicker3","usrLayoutControl2","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","txtItemId","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","btnItemId","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","lblCombo1","DevExpress.XtraLayout.LayoutControlItem","","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","emptySpaceItem5","DevExpress.XtraLayout.EmptySpaceItem","","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","emptySpaceItem6","DevExpress.XtraLayout.EmptySpaceItem","","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","emptySpaceItem4","DevExpress.XtraLayout.EmptySpaceItem","","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","lblStage","DevExpress.XtraLayout.LayoutControlItem","","49"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","lblValid","DevExpress.XtraLayout.LayoutControlItem","","50"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","lblPeriod","DevExpress.XtraLayout.LayoutControlItem","","51"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","emptySpaceItem8","DevExpress.XtraLayout.EmptySpaceItem","","52"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","lblWarehouse","DevExpress.XtraLayout.LayoutControlItem","","53"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","lblItemId","DevExpress.XtraLayout.LayoutControlItem","","54"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","lblItemIdButton","DevExpress.XtraLayout.LayoutControlItem","","55"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","pnlCondition","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","56"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","usrButton1","GSCM.Windows.Forms.Controls.UsrButton","","57"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","clbPlanGroup","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","58"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","lblPlanGroup","DevExpress.XtraLayout.LayoutControlItem","","59"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","clbSite","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","60"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","lblSite","DevExpress.XtraLayout.LayoutControlItem","","61"
```

### FILE props.csv (56 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","131","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","136","spdMain","Size","new System.Drawing.Size(1415, 574)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","151","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","156","usrLayoutControl2","Size","new System.Drawing.Size(1415, 75)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","158","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","194","clbWarehouse","Size","new System.Drawing.Size(191, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","210","cboValid","Size","new System.Drawing.Size(63, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","243","cboDivision","Size","new System.Drawing.Size(181, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","254","cboStage","Size","new System.Drawing.Size(79, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","296","dCalendar","Size","new System.Drawing.Size(210, 22)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","337","txtItemId","Size","new System.Drawing.Size(154, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","370","btnItemId","Size","new System.Drawing.Size(33, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","397","layoutControlGroup2","Size","new System.Drawing.Size(1415, 78)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","402","lblCombo1","Control","this.cboDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","408","lblCombo1","Size","new System.Drawing.Size(250, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","410","lblCombo1","Text","""Division*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","421","emptySpaceItem5","Size","new System.Drawing.Size(85, 58)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","431","emptySpaceItem6","Size","new System.Drawing.Size(10, 58)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","442","emptySpaceItem4","Size","new System.Drawing.Size(280, 58)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","453","emptySpaceItem1","Size","new System.Drawing.Size(10, 58)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","459","lblStage","Control","this.cboStage"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","465","lblStage","Size","new System.Drawing.Size(130, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","467","lblStage","Text","""Stage"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","474","lblValid","Control","this.cboValid"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","481","lblValid","Size","new System.Drawing.Size(110, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","483","lblValid","Text","""Valid"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","491","lblPeriod","Control","this.dCalendar"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","497","lblPeriod","Size","new System.Drawing.Size(260, 30)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","499","lblPeriod","Text","""Period*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","511","emptySpaceItem8","Size","new System.Drawing.Size(20, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","517","lblWarehouse","Control","this.clbWarehouse"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","522","lblWarehouse","Size","new System.Drawing.Size(250, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","524","lblWarehouse","Text","""Name"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","531","lblItemId","Control","this.txtItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","537","lblItemId","Size","new System.Drawing.Size(213, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","539","lblItemId","Text","""Model"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","546","lblItemIdButton","Control","this.btnItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","552","lblItemIdButton","Size","new System.Drawing.Size(37, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","554","lblItemIdButton","Text","""layoutControlItem1"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","561","pnlCondition","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","564","pnlCondition","Size","new System.Drawing.Size(1415, 75)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","566","pnlCondition","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","597","usrButton1","Size","new System.Drawing.Size(75, 23)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","635","clbPlanGroup","Size","new System.Drawing.Size(181, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","644","lblPlanGroup","Control","this.clbPlanGroup"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","650","lblPlanGroup","Size","new System.Drawing.Size(250, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","652","lblPlanGroup","Text","""Plan Group"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","689","clbSite","Size","new System.Drawing.Size(194, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","698","lblSite","Control","this.clbSite"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","704","lblSite","Size","new System.Drawing.Size(500, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","706","lblSite","Text","""SCM Site"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","720","this","Text","""Integration PSI"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","InitControls","228","btnItemId","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","btnItemId_Click","1361","txtItemId","Text","itemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","SpdMain_ActiveSheetChanged","1421","btnItemId","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","SpdMain_ActiveSheetChanged","1437","btnItemId","Visible","true"
```

### FILE grid_effective.csv (31 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"Warehouse Capacity","META+코드연결","CREATED_BY","Create By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Warehouse Capacity","META+코드연결","CREATION_DATE","Creation Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Warehouse Capacity","META+코드연결","DIVISION_ID","Division*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Warehouse Capacity","META+코드연결","FROM_YYYYMMDD","Valid From*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Warehouse Capacity","META+코드연결","LAST_UPDATE_DATE","Last Update Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Warehouse Capacity","META+코드연결","LAST_UPDATED_BY","Last Update By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Warehouse Capacity","META+코드연결","MAX_CAPA","Max Capa*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Warehouse Capacity","META+코드연결","OPMZ_PLAN_GR_ID","Plan Group*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Warehouse Capacity","META+코드연결","PRE_KEY_VALUES","PRE_KEY_VALUES","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Warehouse Capacity","META+코드연결","SCM_SITE_ID","Site*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Warehouse Capacity","META+코드연결","STAGE","Stage*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Warehouse Capacity","META+코드연결","TO_YYYYMMDD","Valid To*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Warehouse Capacity","META+코드연결","VALID_YN","Valid","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Warehouse Capacity","META+코드연결","VALUE_DESCRIPTION","Description","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Warehouse Capacity","META+코드연결","WH_NM","Warehouse Name*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Warehouse Item Mapping","META+코드연결","CREATED_BY","Create By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Warehouse Item Mapping","META+코드연결","CREATION_DATE","Creation Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Warehouse Item Mapping","META+코드연결","DIVISION_ID","Division*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Warehouse Item Mapping","META+코드연결","ITEM_ID","Model*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Warehouse Item Mapping","META+코드연결","LAST_UPDATE_DATE","Last Update Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Warehouse Item Mapping","META+코드연결","LAST_UPDATED_BY","Last Update By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Warehouse Item Mapping","META+코드연결","OPMZ_PLAN_GR_ID","Plan Group*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Warehouse Item Mapping","META+코드연결","PRE_KEY_VALUES","PRE_KEY_VALUES","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Warehouse Item Mapping","META+코드연결","SCM_SITE_ID","Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Warehouse Item Mapping","META+코드연결","STAGE","Stage*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Warehouse Item Mapping","META+코드연결","STOR_LOC","Storage Loc","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Warehouse Item Mapping","META+코드연결","STOR_LOC_NAME","Storage Loc","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Warehouse Item Mapping","META+코드연결","STOR_PER","Storage Per*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Warehouse Item Mapping","META+코드연결","VALID_YN","Valid","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Warehouse Item Mapping","META+코드연결","VALUE_DESCRIPTION","Description","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Warehouse Item Mapping","META+코드연결","WH_NM","Warehouse Name*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
```

### FILE grid_code.csv (22 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","CreateSpread","412","Warehouse Capacity","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Warehouse Capacity ¦ Warehouse Capacity ¦ 1 ¦ 1 ¦ 30","","","spdMain ¦ SpdSheet.sht01WhCapa ¦ SpdSheet.sht01WhCapa ¦ 1 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","CreateSpread","413","Warehouse Item Mapping","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Warehouse Item Mapping ¦ Warehouse Item Mapping ¦ 1 ¦ 1 ¦ 30","","","spdMain ¦ SpdSheet.sht02ItemMap ¦ SpdSheet.sht02ItemMap ¦ 1 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","CreateSpread","415","Warehouse Capacity","SHEET","GetSheetInfo","HARDCODED","","","","{?spdMain.Name} ¦ Warehouse Capacity","","","spdMain.Name ¦ SpdSheet.sht01WhCapa"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","CreateSpread","418","Warehouse Item Mapping","SHEET","GetSheetInfo","HARDCODED","","","","{?spdMain.Name} ¦ Warehouse Item Mapping","","","spdMain.Name ¦ SpdSheet.sht02ItemMap"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","CreateSpread","421","Warehouse Item Mapping","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","InitSpread","432","","SHEET","InitSheet","EXPR","","","","{?spreadInfo.SheetName}","","if(spreadInfo.SheetName == ""Warehouse Capacity"")","spreadInfo.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","InitSpread","441","","SHEET","InitSheet","EXPR","","","","{?spreadInfo.SheetName}","","else!(spreadInfo.SheetName == ""Warehouse Capacity"") ⟫ if(spreadInfo.SheetName == ""Warehouse Item Mapping"")","spreadInfo.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","InitSpread","451","","META_BUILD","SetSheetHeaderColumnSCP","EXPR","","","","{p:spreadInfo} ¦ 1 ¦ {?false} ¦ ","siObj,iColumnHeaderRowCount,chkAll,datePreColumnName","","spreadInfo ¦ 1 ¦ false ¦ """""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","InitSpread","461","0","SHEET","ChangeSheet","EXPR","","","","0","","","0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","InitSpread","462","Warehouse Capacity","SHEET","ChangeActiveSheet","HARDCODED","","","","Warehouse Capacity","sSheetName","","SpdSheet.sht01WhCapa"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","SetSpreadInit","471","0","SHEET","ChangeSheet","EXPR","","","","0","","if(sheetName.Equals(""Warehouse Capacity""))","0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","SetSpreadInit","472","0","SHEET","InitSheet","EXPR","","","","0","","if(sheetName.Equals(""Warehouse Capacity""))","0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","SetSpreadInit","475","0","META_BUILD","SetSheetHeaderColumnSCP","EXPR","","","","{p:siObj} ¦ 1 ¦ {?false} ¦ ","siObj,iColumnHeaderRowCount,chkAll,datePreColumnName","","siObj ¦ 1 ¦ false ¦ """""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","SetVisibleSheetColumns","522","","OVERRIDE","SetVisibleSheetColumn","HARDCODED","","","","{?GetSheetInfo(spdMain.Name, SpdSheet.sht01WhCapa)} || {?GetSheetInfo(spdMain.Name, SpdSheet.sht02ItemMap)} || {?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} ¦ STOR_LOC_NAME ¦ 80 ¦ {?true}","si,columnName,columnWidth,visible","if(_sActiveSheetName == ""Warehouse Item Mapping"") ⟫ if(division.IndexOf(""81_UC"") >= 0)","siMain ¦ DefColumns.STOR_LOC_NAME ¦ 80 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","SetVisibleSheetColumns","526","","OVERRIDE","SetVisibleSheetColumn","HARDCODED","","","","{?GetSheetInfo(spdMain.Name, SpdSheet.sht01WhCapa)} || {?GetSheetInfo(spdMain.Name, SpdSheet.sht02ItemMap)} || {?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} ¦ STOR_LOC_NAME ¦ 0 ¦ {?false}","si,columnName,columnWidth,visible","if(_sActiveSheetName == ""Warehouse Item Mapping"") ⟫ else!(division.IndexOf(""81_UC"") >= 0)","siMain ¦ DefColumns.STOR_LOC_NAME ¦ 0 ¦ false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","EditButton","560","","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?spdMain.ActiveSheetIndex}","","if(spdMain != null)","spdMain.Name ¦ spdMain.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","FindData_Main","603","Warehouse Capacity","SHEET","ChangeSheet","HARDCODED","","","","Warehouse Capacity","","if(_sActiveSheetName == ""Warehouse Capacity"")","SpdSheet.sht01WhCapa"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","FindData_Main","610","Warehouse Item Mapping","SHEET","ChangeSheet","HARDCODED","","","","Warehouse Item Mapping","","else!(_sActiveSheetName == ""Warehouse Capacity"")","SpdSheet.sht02ItemMap"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","102","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","103","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","104","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.Designer.cs","SCP0133_WarehouseCapacity","InitializeComponent","105","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (12 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","InitControls","208","row","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","InitControls","209","row","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","InitControls","213","row","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","InitControls","214","row","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","CopyPlantSite","309","row","CODE","Field"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","CopyPlantSite","310","row","NAME","Field"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","SpdMain_ClipboardPasted","1294","dtPlanGroup.Select().Where(c => c[""NAME""].ToString() == siMain.ActiveSheet.Cells[iRow, iCol].Text).FirstOrDefault()","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","SpdMain_ClipboardPasted","1294","c","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","SpdMain_ClipboardPasted","1309","dtWarehouseTemp.Rows[0]","SCM_SITE_ID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","SpdMain_ClipboardPasted","1310","dtWarehouseTemp.Rows[0]","STAGE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","SpdMain_ComboSelChange","1381","dtWarehouseTemp.Rows[0]","SCM_SITE_ID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.cs","SCP0133_WarehouseCapacity","SpdMain_ComboSelChange","1382","dtWarehouseTemp.Rows[0]","STAGE","[]"
```

### FILE commented_calls.csv (0 rows)
```csv
"variant","file","line","kind","candidate","key","status"
```

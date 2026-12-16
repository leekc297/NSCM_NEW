# SCP0022 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.csproj | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.csproj | 1921 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.csproj | 524 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| button:FindButton | FindButton > FindData_Main | 1690 | SCP.SCP0022_GET_FORMATION | MATCH | SP SCP0022_GET_FORMATION |
| button:FindButton | FindButton > FindData_Except | 1767 | SCP.SCP0022_GET_FORMATION_EXCEPT | MATCH | SP SCP0022_GET_FORMATION_EXCEPT |
| button:FindButton | FindButton > FindData_ExceptLT | 1817 | SCP.SCP0022_GET_FORMATION_EXCEPT_LT | MATCH | SP SCP0022_GET_FORMATION_EXCEPT_LT |
| button:SaveButton | SaveButton > SaveData_Main | 845 | SCP.SCP0022_SAVE_Formation | MATCH | SP SCP0022_SAVE_FORMATION |
| button:SaveButton | SaveButton > SaveExcept | 955 | SCP.SCP0022_SAVE_FORMATION_EXCEPT | MATCH | SP SCP0022_SAVE_FORMATION_EXCEPT |
| button:SaveButton | SaveButton > SaveExceptLT | 1097 | SCP.SCP0022_SAVE_FORMATION_EXCEPT_LT | MATCH | SP SCP0022_SAVE_FORMATION_EXCEPT_LT |
| button:SaveButton | SaveButton > SaveData_Main > FindData_Main | 1690 | SCP.SCP0022_GET_FORMATION | MATCH | SP SCP0022_GET_FORMATION |
| button:SaveButton | SaveButton > SaveExcept > FindData_Except | 1767 | SCP.SCP0022_GET_FORMATION_EXCEPT | MATCH | SP SCP0022_GET_FORMATION_EXCEPT |
| button:SaveButton | SaveButton > SaveExceptLT > FindData_ExceptLT | 1817 | SCP.SCP0022_GET_FORMATION_EXCEPT_LT | MATCH | SP SCP0022_GET_FORMATION_EXCEPT_LT |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| SCP.SCP0022_GET_FORMATION | MATCH | 1 | SP SCP0022_GET_FORMATION | EXEC:SCP0022_GET_FORMATION, REF:FN_GET_SCM_SITE_DESCRIPTION, REF:FN_GET_ITEM_NICKNAME, SELECT:SCM_MST_ITEM_SN, SELECT:SCP_MST_FINAL_ITEM, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_SITE_ITEM_PRIORITY, SELECT:SCM_MST_FINAL_ITEM_V, REF:STRING_SPLIT, SELECT:SCP_MST_FORMATION, SELECT:SSP_MST_MODEL_USER, SELECT:SCM_MST_SSO_USER_INFO, SELECT:SCM_MST_SITE |  |
| SCP.SCP0022_GET_FORMATION_EXCEPT | MATCH | 1 | SP SCP0022_GET_FORMATION_EXCEPT | EXEC:SCP0022_GET_FORMATION_EXCEPT, REF:FN_GET_SCM_SITE_DESCRIPTION, REF:FN_GET_ITEM_NICKNAME, SELECT:SCP_MST_FORMATION, SELECT:SCP_MST_FORMATION_EXCEPT, REF:STRING_SPLIT, SELECT:SCM_MST_SITE, SELECT:SCM_MST_ITEM_SN |  |
| SCP.SCP0022_GET_FORMATION_EXCEPT_LT | MATCH | 1 | SP SCP0022_GET_FORMATION_EXCEPT_LT | EXEC:SCP0022_GET_FORMATION_EXCEPT_LT, REF:FN_GET_SCM_SITE_DESCRIPTION, REF:FN_GET_ITEM_NICKNAME, SELECT:SCP_MST_FORMATION, SELECT:SCP_OPMZ_MST_FORMATION_EXCEPT_LT, REF:STRING_SPLIT, SELECT:SCM_MST_SITE, SELECT:SCM_MST_ITEM_SN |  |
| SCP.SCP0022_SAVE_Formation | MATCH | 1 | SP SCP0022_SAVE_FORMATION | EXEC:SCP0022_SAVE_FORMATION, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCM_MST_SITE, SELECT:SCM_MST_PLANT_SN, EXEC:PR_SCP_MST_FORMATION_HIST, MERGE:SCP_MST_FORMATION, INSERT:#SCP_MST_FORMATION_VIRTUAL_SITE, SELECT:SCP_MST_FORMATION, INSERT:SCP_MST_FORMATION_H, SELECT:#SCP_MST_FORMATION_VIRTUAL_SITE, UPDATE:TG, INSERT:SCP_MST_FORMATION, INSERT:SCM_SYS_LOG_BATCH |  |
| SCP.SCP0022_SAVE_FORMATION_EXCEPT | MATCH | 1 | SP SCP0022_SAVE_FORMATION_EXCEPT | EXEC:SCP0022_SAVE_FORMATION_EXCEPT, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCM_MST_SITE, SELECT:SCM_MST_PLANT_SN, SELECT:SCP_MST_FORMATION_EXCEPT, MERGE:SCP_MST_FORMATION_EXCEPT, EXEC:PR_SCP_MST_FORMATION_EXCEPT_HIST, INSERT:#SCP_MST_FORMATION_EXECPT_VIRTUAL_SITE, INSERT:SCP_MST_FORMATION_EXCEPT_H, SELECT:#SCP_MST_FORMATION_EXECPT_VIRTUAL_SITE, DELETE:TG, UPDATE:TG, INSERT:SCP_MST_FORMATION_EXCEPT, INSERT:#SCP_MST_FORMATION_EXECPT_VIRTUAL_SITE_TO_DELETE, SELECT:#SCP_MST_FORMATION_EXECPT_VIRTUAL_SITE_TO_DELETE, DELETE:SCP_MST_FORMATION_EXCEPT, INSERT:SCM_SYS_LOG_BATCH |  |
| SCP.SCP0022_SAVE_FORMATION_EXCEPT_LT | MATCH | 1 | SP SCP0022_SAVE_FORMATION_EXCEPT_LT | EXEC:SCP0022_SAVE_FORMATION_EXCEPT_LT, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCM_MST_SITE, SELECT:SCM_MST_PLANT_SN, SELECT:SCP_OPMZ_MST_FORMATION_EXCEPT_LT, MERGE:SCP_OPMZ_MST_FORMATION_EXCEPT_LT, EXEC:PR_SCP_MST_FORMATION_EXCEPT_LT_HIST, INSERT:#SCP_MST_FORMATION_EXECPT_LT_VIRTUAL, INSERT:SCP_OPMZ_MST_FORMATION_EXCEPT_LT_H, SELECT:#SCP_MST_FORMATION_EXECPT_LT_VIRTUAL, DELETE:TG, UPDATE:TG, INSERT:SCP_OPMZ_MST_FORMATION_EXCEPT_LT, INSERT:#SCP_MST_FORMATION_EXECPT_LT_VIRTUAL_TO_DEL, SELECT:#SCP_MST_FORMATION_EXECPT_LT_VIRTUAL_TO_DEL, DELETE:SCP_OPMZ_MST_FORMATION_EXCEPT_LT, INSERT:SCM_SYS_LOG_BATCH |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| SaveExcept | dtErr.Rows[0] | ERR_MESSAGE |
| SaveExceptLT | dtErr.Rows[0] | ERR_MESSAGE |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| SetSheetHeaderColumn | InitSpread:304, InitSpread:320, InitSpread:335 | SpreadInfo.SetSheetHeaderColumn | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |
| GetCheckedListValue | SetChangedControl:1656, FindData_Main:1672, FindData_Main:1673, FindData_Except:1736, FindData_Except:1737, FindData_ExceptLT:1801, FindData_ExceptLT:1802 | CString.GetCheckedListValue | CODE |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this | Load | Form_Load | .ctor:213 |
| this.btnItemId | Click | btnItemId_Click | InitEvent:349 |
| cboDivision | SelectedIndexChanged | CboDivision_SelectedIndexChanged | InitEvent:350 |
| this.spdMain | CellClick | SpdMain_CellClick | InitEvent:353 |
| this.spdMain | EditChange | SpdMain_EditChange | InitEvent:355 |
| this.spdMain | EditModeOff | SpdMain_EditModeOff | InitEvent:356 |
| this.spdExcept | EditChange | SpdExcept_EditChange | InitEvent:358 |
| this.spdExcept | EditModeOff | SpdExcept_EditModeOff | InitEvent:359 |
| dsdmMain | Changed | SpdMain_Changed | InitEvent:363 |
| dsdmExcept | Changed | SpdExcept_Changed | InitEvent:366 |
| this.spdExcept | ActiveSheetChanged | SpdExcept_ActiveSheetChanged | InitEvent:370 |
| this.spdExcept | ActiveSheetChanging | SpdExcept_ActiveSheetChanging | InitEvent:371 |

## 6. 컨트롤 (18개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 4 | Division, layoutControlItem7, lblItemId, layoutControlItem4 |
| UsrButton | 2 | usrButton1, btnItemId |
| FpSpread | 2 | spdMain, spdExcept |
| SheetView | 2 | spdMain_Sheet1, spdExcept_Sheet1 |
| UsrConditionPanel | 1 | usrConditionPanel1 |
| UsrLayoutControl | 1 | usrLayoutControl2 |
| UsrCombo | 1 | cboDivision |
| UsrCheckedList | 1 | clbPlantSite |
| UsrMultiLineEditor | 1 | txtItemId |
| LayoutControlGroup | 1 | layoutControlGroup2 |
| EmptySpaceItem | 1 | emptySpaceItem1 |
| SplitContainer | 1 | splitContainer1 |

## 7. 확인 필요 (0건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 119 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 55 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.TB_FX_Favorite | 52 | dbmeta_dbo_TB_FX_Favorite.csv |
| dbo.TB_FX_GroupMenuAuth | 13 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| dbo.TB_FX_MenuItemInfo | 1 | dbmeta_dbo_TB_FX_MenuItemInfo.csv |
| dbo.TB_FX_ProgramInfo | 1 | dbmeta_dbo_TB_FX_ProgramInfo.csv |
| dbo.TB_FX_SearchCondition | 66 | dbmeta_dbo_TB_FX_SearchCondition.csv |

## 9. 주석/비활성 처리된 호출 (1건, 활성 집계 제외)
| 줄 | 값 | 상태 |
|---:|---|---|
| 1753 | SCP.SCP0022_GET_FORMATION_EXCEPT | commented:MATCH |

## 10. Division별 Grid 정의 (메타 규칙 전개, 상세 grid_rule.csv)
규칙: DIVISION_ID 빈값=전체 / VISIBLE_FLAG·VALID_YN='Y' / USER_SELECTABLE_FLAG='N'=필수 / DEFAULT_FLAG='Y'=기본 / 그 외=선택. 셀 값은 `필수+기본/선택` 컬럼 수.

| 테이블 | 프로그램 | 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCM_MST_SHEET_COLUMNS | SCP0022 | Formation | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 |
| SCM_MST_SHEET_COLUMNS | SCP0022 | Formation Except | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 |
| SCM_MST_SHEET_COLUMNS | SCP0022 | Formation Except LT | 19/0 | 19/0 | 19/0 | 19/0 | 19/0 | 19/0 | 19/0 | 19/0 | 19/0 | 19/0 | 19/0 | 19/0 | 19/0 | 19/0 |

실제 SP 실행 결과와 매칭되는 시트가 없습니다 (grid 단계 미실행 또는 시트명 불일치).

## 11. 코드로 정의된 Grid — 구성 방식: **META(프레임워크) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: Formation, Formation Except, Formation Except LT
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumn@InitSpread:304, SetSheetHeaderColumn@InitSpread:320, SetSheetHeaderColumn@InitSpread:335

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| InitializeComponent |  | 392 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 393 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 394 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 395 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |
| InitializeComponent |  | 443 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 444 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 445 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 446 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Formation | META+코드연결 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 |
| Formation Except | META+코드연결 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 |
| Formation Except LT | META+코드연결 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (6 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","SaveData_Main","845","ctor","fox","SCP.SCP0022_SAVE_Formation","SCP.SCP0022_SAVE_Formation","MATCH","SP SCP0022_SAVE_FORMATION","EXEC:SCP0022_SAVE_FORMATION, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCM_MST_SITE, SELECT:SCM_MST_PLANT_SN, EXEC:PR_SCP_MST_FORMATION_HIST, MERGE:SCP_MST_FORMATION, INSERT:#SCP_MST_FORMATION_VIRTUAL_SITE, SELECT:SCP_MST_FORMATION, INSERT:SCP_MST_FORMATION_H, SELECT:#SCP_MST_FORMATION_VIRTUAL_SITE, UPDATE:TG, INSERT:SCP_MST_FORMATION, INSERT:SCM_SYS_LOG_BATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","SaveExcept","955","ctor","fox","SCP.SCP0022_SAVE_FORMATION_EXCEPT","SCP.SCP0022_SAVE_FORMATION_EXCEPT","MATCH","SP SCP0022_SAVE_FORMATION_EXCEPT","EXEC:SCP0022_SAVE_FORMATION_EXCEPT, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCM_MST_SITE, SELECT:SCM_MST_PLANT_SN, SELECT:SCP_MST_FORMATION_EXCEPT, MERGE:SCP_MST_FORMATION_EXCEPT, EXEC:PR_SCP_MST_FORMATION_EXCEPT_HIST, INSERT:#SCP_MST_FORMATION_EXECPT_VIRTUAL_SITE, INSERT:SCP_MST_FORMATION_EXCEPT_H, SELECT:#SCP_MST_FORMATION_EXECPT_VIRTUAL_SITE, DELETE:TG, UPDATE:TG, INSERT:SCP_MST_FORMATION_EXCEPT, INSERT:#SCP_MST_FORMATION_EXECPT_VIRTUAL_SITE_TO_DELETE, SELECT:#SCP_MST_FORMATION_EXECPT_VIRTUAL_SITE_TO_DELETE, DELETE:SCP_MST_FORMATION_EXCEPT, INSERT:SCM_SYS_LOG_BATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","SaveExceptLT","1097","ctor","fox","SCP.SCP0022_SAVE_FORMATION_EXCEPT_LT","SCP.SCP0022_SAVE_FORMATION_EXCEPT_LT","MATCH","SP SCP0022_SAVE_FORMATION_EXCEPT_LT","EXEC:SCP0022_SAVE_FORMATION_EXCEPT_LT, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCM_MST_SITE, SELECT:SCM_MST_PLANT_SN, SELECT:SCP_OPMZ_MST_FORMATION_EXCEPT_LT, MERGE:SCP_OPMZ_MST_FORMATION_EXCEPT_LT, EXEC:PR_SCP_MST_FORMATION_EXCEPT_LT_HIST, INSERT:#SCP_MST_FORMATION_EXECPT_LT_VIRTUAL, INSERT:SCP_OPMZ_MST_FORMATION_EXCEPT_LT_H, SELECT:#SCP_MST_FORMATION_EXECPT_LT_VIRTUAL, DELETE:TG, UPDATE:TG, INSERT:SCP_OPMZ_MST_FORMATION_EXCEPT_LT, INSERT:#SCP_MST_FORMATION_EXECPT_LT_VIRTUAL_TO_DEL, SELECT:#SCP_MST_FORMATION_EXECPT_LT_VIRTUAL_TO_DEL, DELETE:SCP_OPMZ_MST_FORMATION_EXCEPT_LT, INSERT:SCM_SYS_LOG_BATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","FindData_Main","1690","ctor","fox","SCP.SCP0022_GET_FORMATION","SCP.SCP0022_GET_FORMATION","MATCH","SP SCP0022_GET_FORMATION","EXEC:SCP0022_GET_FORMATION, REF:FN_GET_SCM_SITE_DESCRIPTION, REF:FN_GET_ITEM_NICKNAME, SELECT:SCM_MST_ITEM_SN, SELECT:SCP_MST_FINAL_ITEM, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_SITE_ITEM_PRIORITY, SELECT:SCM_MST_FINAL_ITEM_V, REF:STRING_SPLIT, SELECT:SCP_MST_FORMATION, SELECT:SSP_MST_MODEL_USER, SELECT:SCM_MST_SSO_USER_INFO, SELECT:SCM_MST_SITE","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","FindData_Except","1767","ctor","fox","SCP.SCP0022_GET_FORMATION_EXCEPT","SCP.SCP0022_GET_FORMATION_EXCEPT","MATCH","SP SCP0022_GET_FORMATION_EXCEPT","EXEC:SCP0022_GET_FORMATION_EXCEPT, REF:FN_GET_SCM_SITE_DESCRIPTION, REF:FN_GET_ITEM_NICKNAME, SELECT:SCP_MST_FORMATION, SELECT:SCP_MST_FORMATION_EXCEPT, REF:STRING_SPLIT, SELECT:SCM_MST_SITE, SELECT:SCM_MST_ITEM_SN","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","FindData_ExceptLT","1817","ctor","fox","SCP.SCP0022_GET_FORMATION_EXCEPT_LT","SCP.SCP0022_GET_FORMATION_EXCEPT_LT","MATCH","SP SCP0022_GET_FORMATION_EXCEPT_LT","EXEC:SCP0022_GET_FORMATION_EXCEPT_LT, REF:FN_GET_SCM_SITE_DESCRIPTION, REF:FN_GET_ITEM_NICKNAME, SELECT:SCP_MST_FORMATION, SELECT:SCP_OPMZ_MST_FORMATION_EXCEPT_LT, REF:STRING_SPLIT, SELECT:SCM_MST_SITE, SELECT:SCM_MST_ITEM_SN","",""
```

### FILE flow.csv (9 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","button","FindButton","FindButton > FindData_ExceptLT","FindData_ExceptLT","1817","SCP.SCP0022_GET_FORMATION_EXCEPT_LT","MATCH","SP SCP0022_GET_FORMATION_EXCEPT_LT","EXEC:SCP0022_GET_FORMATION_EXCEPT_LT, REF:FN_GET_SCM_SITE_DESCRIPTION, REF:FN_GET_ITEM_NICKNAME, SELECT:SCP_MST_FORMATION, SELECT:SCP_OPMZ_MST_FORMATION_EXCEPT_LT, REF:STRING_SPLIT, SELECT:SCM_MST_SITE, SELECT:SCM_MST_ITEM_SN"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","button","FindButton","FindButton > FindData_Except","FindData_Except","1767","SCP.SCP0022_GET_FORMATION_EXCEPT","MATCH","SP SCP0022_GET_FORMATION_EXCEPT","EXEC:SCP0022_GET_FORMATION_EXCEPT, REF:FN_GET_SCM_SITE_DESCRIPTION, REF:FN_GET_ITEM_NICKNAME, SELECT:SCP_MST_FORMATION, SELECT:SCP_MST_FORMATION_EXCEPT, REF:STRING_SPLIT, SELECT:SCM_MST_SITE, SELECT:SCM_MST_ITEM_SN"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","button","FindButton","FindButton > FindData_Main","FindData_Main","1690","SCP.SCP0022_GET_FORMATION","MATCH","SP SCP0022_GET_FORMATION","EXEC:SCP0022_GET_FORMATION, REF:FN_GET_SCM_SITE_DESCRIPTION, REF:FN_GET_ITEM_NICKNAME, SELECT:SCM_MST_ITEM_SN, SELECT:SCP_MST_FINAL_ITEM, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_SITE_ITEM_PRIORITY, SELECT:SCM_MST_FINAL_ITEM_V, REF:STRING_SPLIT, SELECT:SCP_MST_FORMATION, SELECT:SSP_MST_MODEL_USER, SELECT:SCM_MST_SSO_USER_INFO, SELECT:SCM_MST_SITE"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","button","SaveButton","SaveButton > SaveExceptLT","SaveExceptLT","1097","SCP.SCP0022_SAVE_FORMATION_EXCEPT_LT","MATCH","SP SCP0022_SAVE_FORMATION_EXCEPT_LT","EXEC:SCP0022_SAVE_FORMATION_EXCEPT_LT, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCM_MST_SITE, SELECT:SCM_MST_PLANT_SN, SELECT:SCP_OPMZ_MST_FORMATION_EXCEPT_LT, MERGE:SCP_OPMZ_MST_FORMATION_EXCEPT_LT, EXEC:PR_SCP_MST_FORMATION_EXCEPT_LT_HIST, INSERT:#SCP_MST_FORMATION_EXECPT_LT_VIRTUAL, INSERT:SCP_OPMZ_MST_FORMATION_EXCEPT_LT_H, SELECT:#SCP_MST_FORMATION_EXECPT_LT_VIRTUAL, DELETE:TG, UPDATE:TG, INSERT:SCP_OPMZ_MST_FORMATION_EXCEPT_LT, INSERT:#SCP_MST_FORMATION_EXECPT_LT_VIRTUAL_TO_DEL, SELECT:#SCP_MST_FORMATION_EXECPT_LT_VIRTUAL_TO_DEL, DELETE:SCP_OPMZ_MST_FORMATION_EXCEPT_LT, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","button","SaveButton","SaveButton > SaveExceptLT > FindData_ExceptLT","FindData_ExceptLT","1817","SCP.SCP0022_GET_FORMATION_EXCEPT_LT","MATCH","SP SCP0022_GET_FORMATION_EXCEPT_LT","EXEC:SCP0022_GET_FORMATION_EXCEPT_LT, REF:FN_GET_SCM_SITE_DESCRIPTION, REF:FN_GET_ITEM_NICKNAME, SELECT:SCP_MST_FORMATION, SELECT:SCP_OPMZ_MST_FORMATION_EXCEPT_LT, REF:STRING_SPLIT, SELECT:SCM_MST_SITE, SELECT:SCM_MST_ITEM_SN"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","button","SaveButton","SaveButton > SaveExcept","SaveExcept","955","SCP.SCP0022_SAVE_FORMATION_EXCEPT","MATCH","SP SCP0022_SAVE_FORMATION_EXCEPT","EXEC:SCP0022_SAVE_FORMATION_EXCEPT, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCM_MST_SITE, SELECT:SCM_MST_PLANT_SN, SELECT:SCP_MST_FORMATION_EXCEPT, MERGE:SCP_MST_FORMATION_EXCEPT, EXEC:PR_SCP_MST_FORMATION_EXCEPT_HIST, INSERT:#SCP_MST_FORMATION_EXECPT_VIRTUAL_SITE, INSERT:SCP_MST_FORMATION_EXCEPT_H, SELECT:#SCP_MST_FORMATION_EXECPT_VIRTUAL_SITE, DELETE:TG, UPDATE:TG, INSERT:SCP_MST_FORMATION_EXCEPT, INSERT:#SCP_MST_FORMATION_EXECPT_VIRTUAL_SITE_TO_DELETE, SELECT:#SCP_MST_FORMATION_EXECPT_VIRTUAL_SITE_TO_DELETE, DELETE:SCP_MST_FORMATION_EXCEPT, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","button","SaveButton","SaveButton > SaveExcept > FindData_Except","FindData_Except","1767","SCP.SCP0022_GET_FORMATION_EXCEPT","MATCH","SP SCP0022_GET_FORMATION_EXCEPT","EXEC:SCP0022_GET_FORMATION_EXCEPT, REF:FN_GET_SCM_SITE_DESCRIPTION, REF:FN_GET_ITEM_NICKNAME, SELECT:SCP_MST_FORMATION, SELECT:SCP_MST_FORMATION_EXCEPT, REF:STRING_SPLIT, SELECT:SCM_MST_SITE, SELECT:SCM_MST_ITEM_SN"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","button","SaveButton","SaveButton > SaveData_Main","SaveData_Main","845","SCP.SCP0022_SAVE_Formation","MATCH","SP SCP0022_SAVE_FORMATION","EXEC:SCP0022_SAVE_FORMATION, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCM_MST_SITE, SELECT:SCM_MST_PLANT_SN, EXEC:PR_SCP_MST_FORMATION_HIST, MERGE:SCP_MST_FORMATION, INSERT:#SCP_MST_FORMATION_VIRTUAL_SITE, SELECT:SCP_MST_FORMATION, INSERT:SCP_MST_FORMATION_H, SELECT:#SCP_MST_FORMATION_VIRTUAL_SITE, UPDATE:TG, INSERT:SCP_MST_FORMATION, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","button","SaveButton","SaveButton > SaveData_Main > FindData_Main","FindData_Main","1690","SCP.SCP0022_GET_FORMATION","MATCH","SP SCP0022_GET_FORMATION","EXEC:SCP0022_GET_FORMATION, REF:FN_GET_SCM_SITE_DESCRIPTION, REF:FN_GET_ITEM_NICKNAME, SELECT:SCM_MST_ITEM_SN, SELECT:SCP_MST_FINAL_ITEM, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_SITE_ITEM_PRIORITY, SELECT:SCM_MST_FINAL_ITEM_V, REF:STRING_SPLIT, SELECT:SCP_MST_FORMATION, SELECT:SSP_MST_MODEL_USER, SELECT:SCM_MST_SSO_USER_INFO, SELECT:SCM_MST_SITE"
```

### FILE events.csv (12 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation",".ctor","213","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","InitEvent","349","this.btnItemId","Click","btnItemId_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","InitEvent","350","cboDivision","SelectedIndexChanged","CboDivision_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","InitEvent","353","this.spdMain","CellClick","SpdMain_CellClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","InitEvent","355","this.spdMain","EditChange","SpdMain_EditChange","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","InitEvent","356","this.spdMain","EditModeOff","SpdMain_EditModeOff","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","InitEvent","358","this.spdExcept","EditChange","SpdExcept_EditChange","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","InitEvent","359","this.spdExcept","EditModeOff","SpdExcept_EditModeOff","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","InitEvent","363","dsdmMain","Changed","SpdMain_Changed","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","InitEvent","366","dsdmExcept","Changed","SpdExcept_Changed","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","InitEvent","370","this.spdExcept","ActiveSheetChanged","SpdExcept_ActiveSheetChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","InitEvent","371","this.spdExcept","ActiveSheetChanging","SpdExcept_ActiveSheetChanging","+="
```

### FILE controls.csv (18 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","usrButton1","GSCM.Windows.Forms.Controls.UsrButton","","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","cboDivision","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","clbPlantSite","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","txtItemId","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","btnItemId","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","Division","DevExpress.XtraLayout.LayoutControlItem","","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","layoutControlItem7","DevExpress.XtraLayout.LayoutControlItem","","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","lblItemId","DevExpress.XtraLayout.LayoutControlItem","","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","layoutControlItem4","DevExpress.XtraLayout.LayoutControlItem","","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","splitContainer1","System.Windows.Forms.SplitContainer","this","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","spdMain","FarPoint.Win.Spread.FpSpread","splitContainer1.Panel1","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","spdExcept","FarPoint.Win.Spread.FpSpread","splitContainer1.Panel2","49"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","spdExcept_Sheet1","FarPoint.Win.Spread.SheetView","","50"
```

### FILE props.csv (34 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","101","usrButton1","Size","new System.Drawing.Size(75, 23)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","110","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","113","usrConditionPanel1","Size","new System.Drawing.Size(1084, 48)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","115","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","124","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","129","usrLayoutControl2","Size","new System.Drawing.Size(1084, 48)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","131","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","165","cboDivision","Size","new System.Drawing.Size(145, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","201","clbPlantSite","Size","new System.Drawing.Size(127, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","238","txtItemId","Size","new System.Drawing.Size(100, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","271","btnItemId","Size","new System.Drawing.Size(39, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","289","layoutControlGroup2","Size","new System.Drawing.Size(1084, 49)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","294","Division","Control","this.cboDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","298","Division","Size","new System.Drawing.Size(200, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","299","Division","Text","""Division*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","306","layoutControlItem7","Control","this.clbPlantSite"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","311","layoutControlItem7","Size","new System.Drawing.Size(186, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","313","layoutControlItem7","Text","""Plant Site"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","321","emptySpaceItem1","Size","new System.Drawing.Size(485, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","326","lblItemId","Control","this.txtItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","330","lblItemId","Size","new System.Drawing.Size(150, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","331","lblItemId","Text","""Material"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","338","layoutControlItem4","Control","this.btnItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","344","layoutControlItem4","Size","new System.Drawing.Size(43, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","351","splitContainer1","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","354","splitContainer1","Orientation","System.Windows.Forms.Orientation.Horizontal"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","363","splitContainer1","Size","new System.Drawing.Size(1084, 554)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","364","splitContainer1","SplitterDistance","409"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","370","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","375","spdMain","Size","new System.Drawing.Size(1084, 409)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","421","spdExcept","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","426","spdExcept","Size","new System.Drawing.Size(1084, 141)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","477","this","Text","""Formation"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","btnItemId_Click","1892","txtItemId","Text","itemId"
```

### FILE grid_effective.csv (55 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"Formation","META+코드연결","ADD_LT_FORMATION","Formation Add L/T (Days)","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation","META+코드연결","CHAR_YIELD","Characteristic Yield(%)","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation","META+코드연결","CREATED_BY","Created By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation","META+코드연결","CREATION_DATE","Creation Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation","META+코드연결","DIVISION_ID","Division","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation","META+코드연결","FORMATION_TOTAL_YIELD","Formation Total Yield(%)","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation","META+코드연결","FORMATION_YIELD","Formation Yield(%)","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation","META+코드연결","ITEM_ID","Material","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation","META+코드연결","LAST_UPDATE_DATE","Last Update Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation","META+코드연결","LAST_UPDATED_BY","Last Updated By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation","META+코드연결","LT_FORMATION","Foramtion L/T (Days)","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation","META+코드연결","NICK_NAME","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation","META+코드연결","plant_site_id","PLANT_SITE_ID","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Formation","META+코드연결","plant_site_name","Plant Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation","META+코드연결","SHIPMENT_PIC_USER","Model PIC","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation","META+코드연결","SSP_MODIFY_YIELD","User Modify Yield(%)","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation Except","META+코드연결","CHAR_YIELD","Characteristic Yield(%)*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation Except","META+코드연결","created_by","Created By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation Except","META+코드연결","creation_date","Creation Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation Except","META+코드연결","division_id","Division","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation Except","META+코드연결","except_comment","Comment","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation Except","META+코드연결","formation_end_date","End Date*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation Except","META+코드연결","formation_start_date","Start Date*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation Except","META+코드연결","FORMATION_TOTAL_YIELD","Formation Total Yield(%)","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation Except","META+코드연결","formation_yield","Formation Yield(%)*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation Except","META+코드연결","item_id","Material","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation Except","META+코드연결","last_update_date","Last Update Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation Except","META+코드연결","last_updated_by","Last Updated By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation Except","META+코드연결","nick_name","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation Except","META+코드연결","ORG_DIVISION_ID","ORG_DIVISION_ID","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Formation Except","META+코드연결","ORG_FORMATION_END_DATE","ORG_FORMATION_END_DATE","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Formation Except","META+코드연결","ORG_FORMATION_START_DATE","ORG_FORMATION_START_DATE","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Formation Except","META+코드연결","ORG_ITEM_ID","ORG_ITEM_ID","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Formation Except","META+코드연결","ORG_PLANT_SITE_ID","ORG_PLANT_SITE_ID","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Formation Except","META+코드연결","plant_site_id","PLANT_SITE_ID","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Formation Except","META+코드연결","plant_site_name","Plant Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation Except LT","META+코드연결","ADD_LT_FORMATION","Formation Add L/T (Days)","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation Except LT","META+코드연결","created_by","Created By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation Except LT","META+코드연결","creation_date","Creation Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation Except LT","META+코드연결","DIVISION_ID","Division","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation Except LT","META+코드연결","except_comment","Comment","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation Except LT","META+코드연결","formation_end_date","End Date*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation Except LT","META+코드연결","formation_start_date","Start Date*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation Except LT","META+코드연결","ITEM_ID","Material","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation Except LT","META+코드연결","last_update_date","Last Update Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation Except LT","META+코드연결","last_updated_by","Last Updated By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation Except LT","META+코드연결","LT_FORMATION","Foramtion L/T (Days)*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation Except LT","META+코드연결","NICK_NAME","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation Except LT","META+코드연결","ORG_DIVISION_ID","ORG_DIVISION_ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation Except LT","META+코드연결","ORG_FORMATION_END_DATE","ORG_FORMATION_END_DATE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation Except LT","META+코드연결","ORG_FORMATION_START_DATE","ORG_FORMATION_START_DATE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation Except LT","META+코드연결","ORG_ITEM_ID","ORG_ITEM_ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation Except LT","META+코드연결","ORG_PLANT_SITE_ID","ORG_PLANT_SITE_ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation Except LT","META+코드연결","plant_site_id","PLANT_SITE_ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Formation Except LT","META+코드연결","plant_site_name","Plant Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
```

### FILE grid_code.csv (33 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","CreateSpread","272","Formation","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Formation ¦ Formation ¦ 1 ¦ 1 ¦ 35","","","spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 1 ¦ 1 ¦ 35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","CreateSpread","273","0","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ 0","","","spdMain.Name ¦ 0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","CreateSpread","276","Formation Except","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Formation Except ¦ Formation Except ¦ 1 ¦ 1 ¦ 35","","","spdExcept ¦ SpdSheet.shtExcept ¦ SpdSheet.shtExcept ¦ 1 ¦ 1 ¦ 35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","CreateSpread","277","Formation Except LT","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Formation Except LT ¦ Formation Except LT ¦ 1 ¦ 1 ¦ 35","","","spdExcept ¦ SpdSheet.shtExceptLT ¦ SpdSheet.shtExceptLT ¦ 1 ¦ 1 ¦ 35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","CreateSpread","279","Formation Except","SHEET","GetSheetInfo","HARDCODED","","","","{?spdExcept.Name} ¦ Formation Except","","","spdExcept.Name ¦ SpdSheet.shtExcept"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","CreateSpread","280","Formation Except LT","SHEET","GetSheetInfo","HARDCODED","","","","{?spdExcept.Name} ¦ Formation Except LT","","","spdExcept.Name ¦ SpdSheet.shtExceptLT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","CreateSpread","282","Formation Except","SHEET","ChangeSheet","HARDCODED","","","","Formation Except","","","SpdSheet.shtExcept"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","CreateSpread","285","Formation Except LT","SHEET","ChangeSheet","HARDCODED","","","","Formation Except LT","","","SpdSheet.shtExceptLT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","CreateSpread","288","Formation Except","SHEET","ChangeSheet","HARDCODED","","","","Formation Except","","","SpdSheet.shtExcept"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","CreateSpread","292","Formation Except","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","InitSpread","302","Formation","SHEET","InitSheet","HARDCODED","","","","Formation","","if(spdInfo.SheetName == ""Formation"")","SpdSheet.shtMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","InitSpread","304","Formation","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:spdInfo} ¦ 1","siObj,iColumnHeaderRowCount","if(spdInfo.SheetName == ""Formation"")","spdInfo ¦ 1"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","InitSpread","318","Formation","SHEET","InitSheet","EXPR","","","","{?spdInfo.SheetName}","","if(spdInfo.SheetName == ""Formation Except"")","spdInfo.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","InitSpread","320","Formation","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:spdInfo} ¦ 1","siObj,iColumnHeaderRowCount","if(spdInfo.SheetName == ""Formation Except"")","spdInfo ¦ 1"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","InitSpread","333","Formation","SHEET","InitSheet","EXPR","","","","{?spdInfo.SheetName}","","if(spdInfo.SheetName == ""Formation Except LT"")","spdInfo.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","InitSpread","335","Formation","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:spdInfo} ¦ 1","siObj,iColumnHeaderRowCount","if(spdInfo.SheetName == ""Formation Except LT"")","spdInfo ¦ 1"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","FindButton","651","Formation Except","SHEET","ChangeSheet","HARDCODED","","","","Formation Except","","","SpdSheet.shtExcept"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","FindButton","652","Formation Except","SHEET","ChangeActiveSheet","HARDCODED","","","","Formation Except","sSheetName","","SpdSheet.shtExcept"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","FindButton","658","Formation Except LT","SHEET","ChangeSheet","HARDCODED","","","","Formation Except LT","","","SpdSheet.shtExceptLT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","FindButton","659","Formation Except LT","SHEET","ChangeActiveSheet","HARDCODED","","","","Formation Except LT","sSheetName","","SpdSheet.shtExceptLT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","FindButton","665","Formation Except","SHEET","ChangeSheet","HARDCODED","","","","Formation Except","","","SpdSheet.shtExcept"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","FindButton","666","Formation Except","SHEET","ChangeActiveSheet","HARDCODED","","","","Formation Except","sSheetName","","SpdSheet.shtExcept"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","EditButton","722","","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?spdMain.ActiveSheetIndex}","","if(spdMain != null) ⟫ if(fps != null) ⟫ if(fps.Name.Equals(spdMain.Name))","spdMain.Name ¦ spdMain.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","EditButton","736","","SHEET","GetSheetInfo","EXPR","","","","{?spdExcept.Name} ¦ {?spdExcept.ActiveSheetIndex}","","if(spdMain != null) ⟫ if(fps != null) ⟫ else!(fps.Name.Equals(spdMain.Name)) ⟫ if(fps.Name.Equals(spdExcept.Name)) ⟫ if(_sActiveSheetName == ""Formation Except"")","spdExcept.Name ¦ spdExcept.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","EditButton","745","","SHEET","GetSheetInfo","EXPR","","","","{?spdExcept.Name} ¦ {?spdExcept.ActiveSheetIndex}","","if(spdMain != null) ⟫ if(fps != null) ⟫ else!(fps.Name.Equals(spdMain.Name)) ⟫ if(fps.Name.Equals(spdExcept.Name)) ⟫ else!(_sActiveSheetName == ""Formation Except"") ⟫ if(_sActiveSheetName == ""Formation Except LT"")","spdExcept.Name ¦ spdExcept.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","392","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","393","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","394","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","395","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","443","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","444","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","445","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs","SCP0022_Formation","InitializeComponent","446","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (2 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","SaveExcept","1020","dtErr.Rows[0]","ERR_MESSAGE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","SCP0022_Formation","SaveExceptLT","1161","dtErr.Rows[0]","ERR_MESSAGE","[]"
```

### FILE commented_calls.csv (1 rows)
```csv
"variant","file","line","kind","candidate","key","status"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs","1753","fox","SCP.SCP0022_GET_FORMATION_EXCEPT","SCP.SCP0022_GET_FORMATION_EXCEPT","commented:MATCH"
```

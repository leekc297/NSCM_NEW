# SCP0053 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.csproj | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.csproj | 677 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.csproj | 690 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| button:FindButton | FindButton > Find_Data > FindData_Main | 387 | SCP.SCP0053_GET_SCP_BOM | MATCH | SP SCP0053_GET_SCP_BOM |
| button:SaveButton | SaveButton > SaveData_Main > FindData_Main | 387 | SCP.SCP0053_GET_SCP_BOM | MATCH | SP SCP0053_GET_SCP_BOM |
| button:SaveButton | SaveButton > SaveData_Main | 496 | SCP.SCP0053_SAVE_SCP_BOM | MATCH | SP SCP0053_SAVE_SCP_BOM |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| SCP.SCP0053_GET_SCP_BOM | MATCH | 1 | SP SCP0053_GET_SCP_BOM | EXEC:SCP0053_GET_SCP_BOM, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#TBLSCP0053_PARENTITEM, SELECT:SCM_MST_ITEM_SN, INSERT:#TBLSCP0053_CHILDITEM, INSERT:#TBLSCP0053_ALTERRAW, SELECT:SCM_MST_BOM_SN, SELECT:SCM_MST_ALTER_BOM_MODEL, REF:STRING_SPLIT, SELECT:#TBLSCP0053_PARENTITEM, SELECT:#TBLSCP0053_CHILDITEM, SELECT:#TBLSCP0053_ALTERRAW, SELECT:SCM_MST_BOM_ENG_SN, REF:FN_NEXT_DAY, SELECT:SCM_MST_ALTER_BOM, INSERT:#TBLSCP0053_RAW, INSERT:#TBLSCP0053_ALLRAW, SELECT:#TBLSCP0053_RAW, SELECT:#TBLSCP0053_ALLRAW |  |
| SCP.SCP0053_SAVE_SCP_BOM | MATCH | 1 | SP SCP0053_SAVE_SCP_BOM | EXEC:SCP0053_SAVE_SCP_BOM, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, EXEC:PR_SCM_MST_ALTER_BOM_H, UPDATE:SCM_MST_ALTER_BOM, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCM_MST_ALTER_BOM_H, SELECT:SCM_MST_ALTER_BOM |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| SaveData_Main | dtErr.Rows[0] | ERR_MESSAGE |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| GetCheckedListValue | DefineProperty:116, SetChangedControl:184, SetChangedControl:189, EditButton:282, FindData_Main:366, FindData_Main:371, ClbPlantSite_SelectedIndexChanged:570, ClbPlantSite_SelectedIndexChanged:574 | CString.GetCheckedListValue | CODE |
| SetSheetHeaderColumn | SetSpreadInit:216 | SpreadInfo.SetSheetHeaderColumn | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |
| OnShown | OnShown:669 | BaseForm.OnShown | NowGroupID, USER_ID |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this.btnItemId | Click | btnItemId_Click | InitializeComponent:272 |
| this.spdMain | EditModeOff | SpdMain_EditModeOff | InitializeComponent:558 |
| this.spdMain | EditChange | SpdMain_EditChange | InitializeComponent:559 |
| this.spdMain | TextChanged | spdMain_TextChanged | InitializeComponent:560 |
| this | Load | Form_Load | .ctor:97 |
| cboDivision | SelectedIndexChanged | ClbDivision_SelectedIndexChanged | InitEvent:224 |
| clbPlantSite | SelectedIndexChanged | ClbPlantSite_SelectedIndexChanged | InitEvent:225 |
| spdMain | CellDoubleClick | SpdMain_CellDoubleClick | InitEvent:227 |
| spdMain | TopChange | SpdMain_TopChange | InitEvent:228 |
| spdMain | CellClick | SpdMain_CellClick | InitEvent:229 |
| dsdmMain | Changed | SpdMain_Changed | InitEvent:232 |
| spdMain | ClipboardPasted | SpdMain_ClipboardPasted | InitEvent:234 |
| this.spdMain | ActiveSheetChanged | SpdMain_ActiveSheetChanged | InitEvent:236 |

## 6. 컨트롤 (28개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 7 | layoutControlItem2, layoutControlItem1, layoutControlItem3, layoutControlItem4, layoutControlItem5, layoutControlItem6, layoutControlItem7 |
| EmptySpaceItem | 6 | emptySpaceItem3, emptySpaceItem2, emptySpaceItem4, emptySpaceItem5, emptySpaceItem6, emptySpaceItem7 |
| UsrMultiLineEditor | 3 | txtModelID, txtParentID, txtChildID |
| UsrLayoutControl | 2 | usrLayoutControl1, usrLayoutControl2 |
| LayoutControlGroup | 2 | layoutControlGroup1, layoutControlGroup2 |
| SheetView | 2 | spdMain_Sheet1, spdExcept_Sheet1 |
| UsrConditionPanel | 1 | usrConditionPanel1 |
| UsrCheckBox | 1 | ucbAltBOM |
| UsrCombo | 1 | cboDivision |
| UsrButton | 1 | btnItemId |
| UsrCheckedList | 1 | clbPlantSite |
| FpSpread | 1 | spdMain |

## 7. 확인 필요 (0건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 66 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 27 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.TB_FX_Favorite | 6 | dbmeta_dbo_TB_FX_Favorite.csv |
| dbo.TB_FX_GroupMenuAuth | 14 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| dbo.TB_FX_MenuItemInfo | 1 | dbmeta_dbo_TB_FX_MenuItemInfo.csv |
| dbo.TB_FX_ProgramInfo | 1 | dbmeta_dbo_TB_FX_ProgramInfo.csv |
| dbo.TB_FX_SearchCondition | 27 | dbmeta_dbo_TB_FX_SearchCondition.csv |

## 9. 주석/비활성 처리된 호출 (0건, 활성 집계 제외)
| 줄 | 값 | 상태 |
|---:|---|---|

## 10. Division별 Grid 정의 (메타 규칙 전개, 상세 grid_rule.csv)
규칙: DIVISION_ID 빈값=전체 / VISIBLE_FLAG·VALID_YN='Y' / USER_SELECTABLE_FLAG='N'=필수 / DEFAULT_FLAG='Y'=기본 / 그 외=선택. 셀 값은 `필수+기본/선택` 컬럼 수.

| 테이블 | 프로그램 | 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCM_MST_SHEET_COLUMNS | SCP0053 | SCP BOM | 18/0 | 18/0 | 18/0 | 18/0 | 18/0 | 18/0 | 18/0 | 18/0 | 18/0 | 18/0 | 18/0 | 18/0 | 18/0 | 18/0 |

실제 SP 실행 결과와 매칭되는 시트가 없습니다 (grid 단계 미실행 또는 시트명 불일치).

## 11. 코드로 정의된 Grid — 구성 방식: **META(프레임워크) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: SCP BOM
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumn@SetSpreadInit:216

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| InitializeComponent |  | 576 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 577 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 578 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 579 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCP BOM | META+코드연결 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (2 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.cs","SCP0053_SCPBOM","FindData_Main","387","ctor","fox","SCP.SCP0053_GET_SCP_BOM","SCP.SCP0053_GET_SCP_BOM","MATCH","SP SCP0053_GET_SCP_BOM","EXEC:SCP0053_GET_SCP_BOM, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#TBLSCP0053_PARENTITEM, SELECT:SCM_MST_ITEM_SN, INSERT:#TBLSCP0053_CHILDITEM, INSERT:#TBLSCP0053_ALTERRAW, SELECT:SCM_MST_BOM_SN, SELECT:SCM_MST_ALTER_BOM_MODEL, REF:STRING_SPLIT, SELECT:#TBLSCP0053_PARENTITEM, SELECT:#TBLSCP0053_CHILDITEM, SELECT:#TBLSCP0053_ALTERRAW, SELECT:SCM_MST_BOM_ENG_SN, REF:FN_NEXT_DAY, SELECT:SCM_MST_ALTER_BOM, INSERT:#TBLSCP0053_RAW, INSERT:#TBLSCP0053_ALLRAW, SELECT:#TBLSCP0053_RAW, SELECT:#TBLSCP0053_ALLRAW","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.cs","SCP0053_SCPBOM","SaveData_Main","496","ctor","fox","SCP.SCP0053_SAVE_SCP_BOM","SCP.SCP0053_SAVE_SCP_BOM","MATCH","SP SCP0053_SAVE_SCP_BOM","EXEC:SCP0053_SAVE_SCP_BOM, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, EXEC:PR_SCM_MST_ALTER_BOM_H, UPDATE:SCM_MST_ALTER_BOM, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCM_MST_ALTER_BOM_H, SELECT:SCM_MST_ALTER_BOM","",""
```

### FILE flow.csv (3 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.cs","SCP0053_SCPBOM","button","FindButton","FindButton > Find_Data > FindData_Main","FindData_Main","387","SCP.SCP0053_GET_SCP_BOM","MATCH","SP SCP0053_GET_SCP_BOM","EXEC:SCP0053_GET_SCP_BOM, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#TBLSCP0053_PARENTITEM, SELECT:SCM_MST_ITEM_SN, INSERT:#TBLSCP0053_CHILDITEM, INSERT:#TBLSCP0053_ALTERRAW, SELECT:SCM_MST_BOM_SN, SELECT:SCM_MST_ALTER_BOM_MODEL, REF:STRING_SPLIT, SELECT:#TBLSCP0053_PARENTITEM, SELECT:#TBLSCP0053_CHILDITEM, SELECT:#TBLSCP0053_ALTERRAW, SELECT:SCM_MST_BOM_ENG_SN, REF:FN_NEXT_DAY, SELECT:SCM_MST_ALTER_BOM, INSERT:#TBLSCP0053_RAW, INSERT:#TBLSCP0053_ALLRAW, SELECT:#TBLSCP0053_RAW, SELECT:#TBLSCP0053_ALLRAW"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.cs","SCP0053_SCPBOM","button","SaveButton","SaveButton > SaveData_Main","SaveData_Main","496","SCP.SCP0053_SAVE_SCP_BOM","MATCH","SP SCP0053_SAVE_SCP_BOM","EXEC:SCP0053_SAVE_SCP_BOM, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, EXEC:PR_SCM_MST_ALTER_BOM_H, UPDATE:SCM_MST_ALTER_BOM, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCM_MST_ALTER_BOM_H, SELECT:SCM_MST_ALTER_BOM"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.cs","SCP0053_SCPBOM","button","SaveButton","SaveButton > SaveData_Main > FindData_Main","FindData_Main","387","SCP.SCP0053_GET_SCP_BOM","MATCH","SP SCP0053_GET_SCP_BOM","EXEC:SCP0053_GET_SCP_BOM, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#TBLSCP0053_PARENTITEM, SELECT:SCM_MST_ITEM_SN, INSERT:#TBLSCP0053_CHILDITEM, INSERT:#TBLSCP0053_ALTERRAW, SELECT:SCM_MST_BOM_SN, SELECT:SCM_MST_ALTER_BOM_MODEL, REF:STRING_SPLIT, SELECT:#TBLSCP0053_PARENTITEM, SELECT:#TBLSCP0053_CHILDITEM, SELECT:#TBLSCP0053_ALTERRAW, SELECT:SCM_MST_BOM_ENG_SN, REF:FN_NEXT_DAY, SELECT:SCM_MST_ALTER_BOM, INSERT:#TBLSCP0053_RAW, INSERT:#TBLSCP0053_ALLRAW, SELECT:#TBLSCP0053_RAW, SELECT:#TBLSCP0053_ALLRAW"
```

### FILE events.csv (13 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","272","this.btnItemId","Click","btnItemId_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","558","this.spdMain","EditModeOff","SpdMain_EditModeOff","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","559","this.spdMain","EditChange","SpdMain_EditChange","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","560","this.spdMain","TextChanged","spdMain_TextChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.cs","SCP0053_SCPBOM",".ctor","97","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.cs","SCP0053_SCPBOM","InitEvent","224","cboDivision","SelectedIndexChanged","ClbDivision_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.cs","SCP0053_SCPBOM","InitEvent","225","clbPlantSite","SelectedIndexChanged","ClbPlantSite_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.cs","SCP0053_SCPBOM","InitEvent","227","spdMain","CellDoubleClick","SpdMain_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.cs","SCP0053_SCPBOM","InitEvent","228","spdMain","TopChange","SpdMain_TopChange","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.cs","SCP0053_SCPBOM","InitEvent","229","spdMain","CellClick","SpdMain_CellClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.cs","SCP0053_SCPBOM","InitEvent","232","dsdmMain","Changed","SpdMain_Changed","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.cs","SCP0053_SCPBOM","InitEvent","234","spdMain","ClipboardPasted","SpdMain_ClipboardPasted","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.cs","SCP0053_SCPBOM","InitEvent","236","this.spdMain","ActiveSheetChanged","SpdMain_ActiveSheetChanged","+="
```

### FILE controls.csv (28 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","usrLayoutControl1","GSCM.Windows.Forms.Controls.UsrLayoutControl","","32"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","layoutControlGroup1","DevExpress.XtraLayout.LayoutControlGroup","","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","ucbAltBOM","GSCM.Windows.Forms.Controls.UsrCheckBox","usrLayoutControl2","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","cboDivision","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","txtModelID","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","btnItemId","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","clbPlantSite","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","txtParentID","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","txtChildID","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","layoutControlItem2","DevExpress.XtraLayout.LayoutControlItem","","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","layoutControlItem1","DevExpress.XtraLayout.LayoutControlItem","","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","emptySpaceItem3","DevExpress.XtraLayout.EmptySpaceItem","","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","layoutControlItem3","DevExpress.XtraLayout.LayoutControlItem","","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","layoutControlItem4","DevExpress.XtraLayout.LayoutControlItem","","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","layoutControlItem5","DevExpress.XtraLayout.LayoutControlItem","","49"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","layoutControlItem6","DevExpress.XtraLayout.LayoutControlItem","","50"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","layoutControlItem7","DevExpress.XtraLayout.LayoutControlItem","","51"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","emptySpaceItem2","DevExpress.XtraLayout.EmptySpaceItem","","52"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","emptySpaceItem4","DevExpress.XtraLayout.EmptySpaceItem","","53"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","emptySpaceItem5","DevExpress.XtraLayout.EmptySpaceItem","","54"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","emptySpaceItem6","DevExpress.XtraLayout.EmptySpaceItem","","55"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","emptySpaceItem7","DevExpress.XtraLayout.EmptySpaceItem","","56"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","spdMain","FarPoint.Win.Spread.FpSpread","this","57"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","58"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","spdExcept_Sheet1","FarPoint.Win.Spread.SheetView","","59"
```

### FILE props.csv (47 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","89","usrLayoutControl1","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","93","usrLayoutControl1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","102","layoutControlGroup1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","107","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","110","usrConditionPanel1","Size","new System.Drawing.Size(1267, 38)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","112","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","124","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","128","usrLayoutControl2","Size","new System.Drawing.Size(1267, 38)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","130","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","162","ucbAltBOM","Size","new System.Drawing.Size(112, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","165","ucbAltBOM","Text","""Alter BOM"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","200","cboDivision","Size","new System.Drawing.Size(149, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","234","txtModelID","Size","new System.Drawing.Size(180, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","267","btnItemId","Size","new System.Drawing.Size(39, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","306","clbPlantSite","Size","new System.Drawing.Size(151, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","343","txtParentID","Size","new System.Drawing.Size(142, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","377","txtChildID","Size","new System.Drawing.Size(107, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","401","layoutControlGroup2","Size","new System.Drawing.Size(1267, 48)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","406","layoutControlItem2","Control","this.clbPlantSite"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","411","layoutControlItem2","Size","new System.Drawing.Size(212, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","413","layoutControlItem2","Text","""Plant Site"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","420","layoutControlItem1","Control","this.cboDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","425","layoutControlItem1","Size","new System.Drawing.Size(204, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","427","layoutControlItem1","Text","""Division*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","437","emptySpaceItem3","Size","new System.Drawing.Size(11, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","442","layoutControlItem3","Control","this.txtModelID"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","447","layoutControlItem3","Size","new System.Drawing.Size(221, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","449","layoutControlItem3","Text","""Model"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","456","layoutControlItem4","Control","this.btnItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","461","layoutControlItem4","Size","new System.Drawing.Size(43, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","468","layoutControlItem5","Control","this.txtParentID"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","474","layoutControlItem5","Size","new System.Drawing.Size(217, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","476","layoutControlItem5","Text","""Parent Item"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","483","layoutControlItem6","Control","this.txtChildID"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","489","layoutControlItem6","Size","new System.Drawing.Size(171, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","491","layoutControlItem6","Text","""Child Item"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","498","layoutControlItem7","Control","this.ucbAltBOM"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","503","layoutControlItem7","Size","new System.Drawing.Size(116, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","513","emptySpaceItem2","Size","new System.Drawing.Size(10, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","521","emptySpaceItem4","Size","new System.Drawing.Size(10, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","529","emptySpaceItem5","Size","new System.Drawing.Size(11, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","537","emptySpaceItem6","Size","new System.Drawing.Size(11, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","545","emptySpaceItem7","Size","new System.Drawing.Size(10, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","551","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","556","spdMain","Size","new System.Drawing.Size(1267, 536)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","626","this","Text","""Tac Time"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.cs","SCP0053_SCPBOM","btnItemId_Click","595","txtModelID","Text","sItemId"
```

### FILE grid_effective.csv (27 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"SCP BOM","META+코드연결","ALT_ID","Alt ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"SCP BOM","META+코드연결","ALT_PRIORITY","Alt Priority","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"SCP BOM","META+코드연결","BOM_LEVEL","BOM Level","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"SCP BOM","META+코드연결","CHILD_ITEM","Child Item","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"SCP BOM","META+코드연결","CHILD_ITEM_ID","Child Item","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"SCP BOM","META+코드연결","CHILD_ITEM_NAME","Child Item Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"SCP BOM","META+코드연결","CHILD_MATERIAL","Child Mateial","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"SCP BOM","META+코드연결","CHILD_MATERIAL_NAME","Child Mateial Name","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"SCP BOM","META+코드연결","COMMON_CELL_YN","Common Cell","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"SCP BOM","META+코드연결","DIVISION_ID","Div","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"SCP BOM","META+코드연결","DIVSION_ID","Div","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"SCP BOM","META+코드연결","ECO_CODE","Eco Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"SCP BOM","META+코드연결","EFF_END_DATE","Effective End Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"SCP BOM","META+코드연결","EFF_START_DATE","Effective Start Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"SCP BOM","META+코드연결","MODEL_ID","Model","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"SCP BOM","META+코드연결","MODEL_NAME","Model Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"SCP BOM","META+코드연결","NLEVEL","BOM Level","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"SCP BOM","META+코드연결","PARENT_ITEM_ID","Parent Item","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"SCP BOM","META+코드연결","PARENT_ITEM_NAME","Parent Item Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"SCP BOM","META+코드연결","PARENT_MATERIAL","Parent Mateial","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"SCP BOM","META+코드연결","PARENT_MATERIAL_NAME","Parent Mateial Name","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"SCP BOM","META+코드연결","PLANT_CD","Plant Code","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"SCP BOM","META+코드연결","PLANT_ID","Plant Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"SCP BOM","META+코드연결","SCP_PLAN_YN","SCP YN","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"SCP BOM","META+코드연결","SCP_YN","SCP YN","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"SCP BOM","META+코드연결","SI_ALT_PRIORITY","Simulator Alt Priority","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"SCP BOM","META+코드연결","SI_SCP_YN","Simulator SCP YN","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
```

### FILE grid_code.csv (16 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.cs","SCP0053_SCPBOM","CreateSpread","195","SCP BOM","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ SCP BOM ¦ SCP BOM ¦ 1 ¦ 1 ¦ 30","","","spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 1 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.cs","SCP0053_SCPBOM","CreateSpread","196","SCP BOM","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?spdMain.ActiveSheetIndex}","","","spdMain.Name ¦ spdMain.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.cs","SCP0053_SCPBOM","CreateSpread","198","SCP BOM","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.cs","SCP0053_SCPBOM","InitSpread","206","0","SHEET","ChangeSheet","EXPR","","","","0","","","0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.cs","SCP0053_SCPBOM","InitSpread","207","SCP BOM","SHEET","ChangeActiveSheet","HARDCODED","","","","SCP BOM","sSheetName","","SpdSheet.shtMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.cs","SCP0053_SCPBOM","SetSpreadInit","214","0","SHEET","ChangeSheet","EXPR","","","","0","","if(sheetName.Equals(""SCP BOM""))","0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.cs","SCP0053_SCPBOM","SetSpreadInit","215","0","SHEET","InitSheet","EXPR","","","","0","","if(sheetName.Equals(""SCP BOM""))","0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.cs","SCP0053_SCPBOM","SetSpreadInit","216","0","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} || {?GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex)} ¦ 1","siObj,iColumnHeaderRowCount","if(sheetName.Equals(""SCP BOM""))","siMain ¦ 1"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.cs","SCP0053_SCPBOM","EditButton","279","","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?fps.ActiveSheetIndex}","","if(fps != null) ⟫ if(fps.Name == ""spdMain"" && spdMain.ActiveSheetIndex == 0)","spdMain.Name ¦ fps.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.cs","SCP0053_SCPBOM","FindData_Main","369","SCP BOM","SHEET","ChangeSheet","HARDCODED","","","","SCP BOM","","","SpdSheet.shtMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.cs","SCP0053_SCPBOM","SpdMain_ActiveSheetChanged","641","SCP BOM","SHEET","ChangeSheet","HARDCODED","","","","SCP BOM","","if(((FarPoint.Win.Spread.FpSpread)sender).ActiveSheet.SheetName == ""SCP BOM"")","SpdSheet.shtMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.cs","SCP0053_SCPBOM","SpdMain_ActiveSheetChanged","642","SCP BOM","SHEET","ChangeActiveSheet","HARDCODED","","","","SCP BOM","sSheetName","if(((FarPoint.Win.Spread.FpSpread)sender).ActiveSheet.SheetName == ""SCP BOM"")","SpdSheet.shtMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","576","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","577","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","578","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.Designer.cs","SCP0053_SCPBOM","InitializeComponent","579","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (1 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.cs","SCP0053_SCPBOM","SaveData_Main","530","dtErr.Rows[0]","ERR_MESSAGE","[]"
```

### FILE commented_calls.csv (0 rows)
```csv
"variant","file","line","kind","candidate","key","status"
```

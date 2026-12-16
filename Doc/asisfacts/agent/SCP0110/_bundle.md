# SCP0110 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.csproj | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\Properties\Resources.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.csproj | 64 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.csproj | 1104 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.csproj | 631 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| button:FindButton | FindButton > FindData_Main_Sub | 397 | SCP.SCP0110_GET_GROUP_MASTER | MATCH | SP SCP0110_GET_GROUP_MASTER |
| button:FindButton | FindButton > FindData_Main_Sub | 434 | SCP.SCP0110_GET_MODEL_LIST | MATCH | SP SCP0110_GET_MODEL_LIST |
| button:SaveButton | SaveButton > SaveData > RefreshModelList | 219 | SCP.SCP0110_GET_MODEL_LIST | MATCH | SP SCP0110_GET_MODEL_LIST |
| button:SaveButton | SaveButton > SaveData > FindData_Main_Sub | 397 | SCP.SCP0110_GET_GROUP_MASTER | MATCH | SP SCP0110_GET_GROUP_MASTER |
| button:SaveButton | SaveButton > SaveData > FindData_Main_Sub | 434 | SCP.SCP0110_GET_MODEL_LIST | MATCH | SP SCP0110_GET_MODEL_LIST |
| button:SaveButton | SaveButton > SaveData | 733 | SCP.SCP0110_SAVE_GROUP_MASTER | MATCH | SP SCP0110_SAVE_GROUP_MASTER |
| button:SaveButton | SaveButton > SaveData | 884 | SCP.SCP0110_SAVE_MODEL_LIST | MATCH | SP SCP0110_SAVE_MODEL_LIST |
| event:this.Load | Form_Load > DefineProperty | 152 | biz:CommonData.CommonDataList [code=LineByOperation] | BIZ_MATCH |  |
| event:this.Load | Form_Load > InitControls | 201 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| event:this.Load | Form_Load > InitControls > SetChangedControl > RefreshModelList | 219 | SCP.SCP0110_GET_MODEL_LIST | MATCH | SP SCP0110_GET_MODEL_LIST |
| event:this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_Sub | 573 | SCP.SCP0110_GET_MODEL_LIST | MATCH | SP SCP0110_GET_MODEL_LIST |
| unreached:(진입점 미연결) | FindData_Main | 498 | SCP.SCP0110_GET_GROUP_MASTER | MATCH | SP SCP0110_GET_GROUP_MASTER |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| biz:CommonData.CommonDataList [code=LineByOperation] | BIZ_MATCH | 1 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_MST_LINE_SN, UP_FX_GetCommonDataList:SELECT:SCM_MST_SITE, UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, UP_FX_GetCommonDataList:REF:STRING_SPLIT |
| biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH | 1 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER, UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCP.SCP0110_GET_GROUP_MASTER | MATCH | 2 | SP SCP0110_GET_GROUP_MASTER | EXEC:SCP0110_GET_GROUP_MASTER, SELECT:SCP_MST_ITEM_GROUP |  |
| SCP.SCP0110_GET_MODEL_LIST | MATCH | 3 | SP SCP0110_GET_MODEL_LIST | EXEC:SCP0110_GET_MODEL_LIST, SELECT:SCP_MST_ITEM_GROUP_DETAIL, SELECT:SCP_MST_ITEM_GROUP, SELECT:SCP_MST_FINAL_ITEM, SELECT:SCM_MST_PROJECT, REF:STRING_SPLIT |  |
| SCP.SCP0110_SAVE_GROUP_MASTER | MATCH | 1 | SP SCP0110_SAVE_GROUP_MASTER | EXEC:SCP0110_SAVE_GROUP_MASTER, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_MST_ITEM_GROUP, UPDATE:SCP_MST_ITEM_GROUP, INSERT:SCP_MST_ITEM_GROUP, UPDATE:SCP_MST_ITEM_GROUP_DETAIL, DELETE:SCP_MST_ITEM_GROUP, INSERT:SCM_SYS_LOG_BATCH |  |
| SCP.SCP0110_SAVE_MODEL_LIST | MATCH | 1 | SP SCP0110_SAVE_MODEL_LIST | EXEC:SCP0110_SAVE_MODEL_LIST, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_MST_ITEM_GROUP_DETAIL, UPDATE:SCP_MST_ITEM_GROUP_DETAIL, INSERT:SCM_SYS_LOG_BATCH |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| InitControls | dr | CODE, NAME |
| InitControls | dataRow | CODE, NAME |
| SaveData | dtGroupMaster.Rows[k] | CODE, NAME |
| SaveData | dtModelListAll.Rows[k] | PROJECT_CODE, GROUP_ID |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| GetCheckedListValue | DefineProperty:151, RefreshModelList:212, InitSpread:283, InitSpread:284, FindData_Main_Sub:382, FindData_Main_Sub:383, FindData_Main:486, FindData_Sub:558 | CString.GetCheckedListValue | CODE |
| SetSheetHeaderColumn | InitSpread:274 | SpreadInfo.SetSheetHeaderColumn | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |
| SetSheetHeaderColumnSCP | InitSpread:290 | SpreadInfo.SetSheetHeaderColumnSCP | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |
| SaveData | SaveButton:362 | PersonalSettingPopup.SaveData | DefaultGroupID, Default_GroupID, Language, TimeZone, USER_ID |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this.spdSub | ActiveSheetChanging | spdSub_ActiveSheetChanging | InitializeComponent:164 |
| this.spdSub | CellDoubleClick | spdSub_CellDoubleClick | InitializeComponent:165 |
| this.spdSub | ComboSelChange | SpdSub_ComboSelChange | InitializeComponent:166 |
| this.spdSub | EditChange | spdSub_EditChange | InitializeComponent:167 |
| this.spdSub | TopChange | spdSub_TopChange | InitializeComponent:168 |
| this.btnProject | Click | btnProject_Click | InitializeComponent:395 |
| this.btnItemId | Click | btnItemId_Click | InitializeComponent:432 |
| this | Load | Form_Load | .ctor:106 |
| this.spdMain | CellDoubleClick | SpdMain_CellDoubleClick | .ctor:108 |
| this.spdMain | KeyPress | SpdMain_KeyPress | .ctor:110 |
| this.spdSub | KeyPress | SpdMain_KeyPress | .ctor:114 |
| this.spdSub | ClipboardPasted | SpdSub_ClipboardPasted | .ctor:115 |
| spdSub | ActiveSheetChanged | SpdSub_ActiveSheetChanged | InitEvent:146 |
| dsdm | Changed | Dsdm_Changed | CreateSpread:261 |
| dsdmMain | Changed | spdMainDsdm_Changed | CreateSpread:264 |

## 6. 컨트롤 (25개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 7 | layoutControlItem4, layoutControlItem3, layoutControlItem2, layoutControlItem8, layoutControlItem5, layoutControlItem6, layoutControlItem9 |
| FpSpread | 2 | spdMain, spdSub |
| SheetView | 2 | spdMain_Sheet1, spdSub_Sheet1 |
| UsrMultiLineEditor | 2 | txtItemId, txtProject |
| UsrButton | 2 | btnProject, btnItemId |
| EmptySpaceItem | 2 | emptySpaceItem1, emptySpaceItem3 |
| SplitContainer | 1 | splitContainer1 |
| UsrConditionPanel | 1 | usrConditionPanel1 |
| UsrLayoutControl | 1 | usrLayoutControl1 |
| UsrCombo | 1 | cboDivision |
| UsrComboBox | 1 | cboOperationGroup |
| TextBox | 1 | txtGroupName |
| LayoutControlGroup | 1 | layoutControlGroup1 |
| ImageList | 1 | imageList1 |

## 7. 확인 필요 (0건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 13 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 11 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.TB_FX_Favorite | 1 | dbmeta_dbo_TB_FX_Favorite.csv |
| dbo.TB_FX_GroupMenuAuth | 4 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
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
| SCM_MST_SHEET_COLUMNS | SCP0110 | Group Name | 5/0 | 5/0 | 5/0 | 5/0 | 5/0 | 5/0 | 5/0 | 5/0 | 5/0 | 5/0 | 5/0 | 5/0 | 5/0 | 5/0 |
| SCM_MST_SHEET_COLUMNS | SCP0110 | Model List | 5/0 | 5/0 | 5/0 | 5/0 | 5/0 | 5/0 | 5/0 | 5/0 | 5/0 | 5/0 | 5/0 | 5/0 | 5/0 | 5/0 |

실제 SP 실행 결과와 매칭되는 시트가 없습니다 (grid 단계 미실행 또는 시트명 불일치).

## 11. 코드로 정의된 Grid — 구성 방식: **META(프레임워크) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: Group Name, Model List
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumn@InitSpread:274, SetSheetHeaderColumnSCP@InitSpread:290

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| InitializeComponent |  | 128 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 129 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 130 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 131 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |
| InitializeComponent |  | 184 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 185 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 186 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 187 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Group Name | META+코드연결 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| Model List | META+코드연결 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (9 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","DefineProperty","152","derived","biz","CommonData.CommonDataList [code=LineByOperation]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.LineByOperation:Type.LineByOperation] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","InitControls","201","derived","biz","CommonData.CommonDataList [code=LookupCommon]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.LookupCommon:Type.LookupCommon] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","RefreshModelList","219","ctor","fox","SCP.SCP0110_GET_MODEL_LIST","SCP.SCP0110_GET_MODEL_LIST","MATCH","SP SCP0110_GET_MODEL_LIST","EXEC:SCP0110_GET_MODEL_LIST, SELECT:SCP_MST_ITEM_GROUP_DETAIL, SELECT:SCP_MST_ITEM_GROUP, SELECT:SCP_MST_FINAL_ITEM, SELECT:SCM_MST_PROJECT, REF:STRING_SPLIT","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","FindData_Main_Sub","397","ctor","fox","SCP.SCP0110_GET_GROUP_MASTER","SCP.SCP0110_GET_GROUP_MASTER","MATCH","SP SCP0110_GET_GROUP_MASTER","EXEC:SCP0110_GET_GROUP_MASTER, SELECT:SCP_MST_ITEM_GROUP","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","FindData_Main_Sub","434","ctor","fox","SCP.SCP0110_GET_MODEL_LIST","SCP.SCP0110_GET_MODEL_LIST","MATCH","SP SCP0110_GET_MODEL_LIST","EXEC:SCP0110_GET_MODEL_LIST, SELECT:SCP_MST_ITEM_GROUP_DETAIL, SELECT:SCP_MST_ITEM_GROUP, SELECT:SCP_MST_FINAL_ITEM, SELECT:SCM_MST_PROJECT, REF:STRING_SPLIT","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","FindData_Main","498","ctor","fox","SCP.SCP0110_GET_GROUP_MASTER","SCP.SCP0110_GET_GROUP_MASTER","MATCH","SP SCP0110_GET_GROUP_MASTER","EXEC:SCP0110_GET_GROUP_MASTER, SELECT:SCP_MST_ITEM_GROUP","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","FindData_Sub","573","ctor","fox","SCP.SCP0110_GET_MODEL_LIST","SCP.SCP0110_GET_MODEL_LIST","MATCH","SP SCP0110_GET_MODEL_LIST","EXEC:SCP0110_GET_MODEL_LIST, SELECT:SCP_MST_ITEM_GROUP_DETAIL, SELECT:SCP_MST_ITEM_GROUP, SELECT:SCP_MST_FINAL_ITEM, SELECT:SCM_MST_PROJECT, REF:STRING_SPLIT","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","SaveData","733","ctor","fox","SCP.SCP0110_SAVE_GROUP_MASTER","SCP.SCP0110_SAVE_GROUP_MASTER","MATCH","SP SCP0110_SAVE_GROUP_MASTER","EXEC:SCP0110_SAVE_GROUP_MASTER, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_MST_ITEM_GROUP, UPDATE:SCP_MST_ITEM_GROUP, INSERT:SCP_MST_ITEM_GROUP, UPDATE:SCP_MST_ITEM_GROUP_DETAIL, DELETE:SCP_MST_ITEM_GROUP, INSERT:SCM_SYS_LOG_BATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","SaveData","884","ctor","fox","SCP.SCP0110_SAVE_MODEL_LIST","SCP.SCP0110_SAVE_MODEL_LIST","MATCH","SP SCP0110_SAVE_MODEL_LIST","EXEC:SCP0110_SAVE_MODEL_LIST, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_MST_ITEM_GROUP_DETAIL, UPDATE:SCP_MST_ITEM_GROUP_DETAIL, INSERT:SCM_SYS_LOG_BATCH","",""
```

### FILE flow.csv (12 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","event","this.Load","Form_Load > DefineProperty","DefineProperty","152","biz:CommonData.CommonDataList [code=LineByOperation]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","event","this.Load","Form_Load > InitControls","InitControls","201","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","event","this.Load","Form_Load > InitControls > SetChangedControl > RefreshModelList","RefreshModelList","219","SCP.SCP0110_GET_MODEL_LIST","MATCH","SP SCP0110_GET_MODEL_LIST","EXEC:SCP0110_GET_MODEL_LIST, SELECT:SCP_MST_ITEM_GROUP_DETAIL, SELECT:SCP_MST_ITEM_GROUP, SELECT:SCP_MST_FINAL_ITEM, SELECT:SCM_MST_PROJECT, REF:STRING_SPLIT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","event","this.spdMain.CellDoubleClick","SpdMain_CellDoubleClick > FindData_Sub","FindData_Sub","573","SCP.SCP0110_GET_MODEL_LIST","MATCH","SP SCP0110_GET_MODEL_LIST","EXEC:SCP0110_GET_MODEL_LIST, SELECT:SCP_MST_ITEM_GROUP_DETAIL, SELECT:SCP_MST_ITEM_GROUP, SELECT:SCP_MST_FINAL_ITEM, SELECT:SCM_MST_PROJECT, REF:STRING_SPLIT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","button","FindButton","FindButton > FindData_Main_Sub","FindData_Main_Sub","397","SCP.SCP0110_GET_GROUP_MASTER","MATCH","SP SCP0110_GET_GROUP_MASTER","EXEC:SCP0110_GET_GROUP_MASTER, SELECT:SCP_MST_ITEM_GROUP"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","button","FindButton","FindButton > FindData_Main_Sub","FindData_Main_Sub","434","SCP.SCP0110_GET_MODEL_LIST","MATCH","SP SCP0110_GET_MODEL_LIST","EXEC:SCP0110_GET_MODEL_LIST, SELECT:SCP_MST_ITEM_GROUP_DETAIL, SELECT:SCP_MST_ITEM_GROUP, SELECT:SCP_MST_FINAL_ITEM, SELECT:SCM_MST_PROJECT, REF:STRING_SPLIT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","button","SaveButton","SaveButton > SaveData","SaveData","733","SCP.SCP0110_SAVE_GROUP_MASTER","MATCH","SP SCP0110_SAVE_GROUP_MASTER","EXEC:SCP0110_SAVE_GROUP_MASTER, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_MST_ITEM_GROUP, UPDATE:SCP_MST_ITEM_GROUP, INSERT:SCP_MST_ITEM_GROUP, UPDATE:SCP_MST_ITEM_GROUP_DETAIL, DELETE:SCP_MST_ITEM_GROUP, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","button","SaveButton","SaveButton > SaveData","SaveData","884","SCP.SCP0110_SAVE_MODEL_LIST","MATCH","SP SCP0110_SAVE_MODEL_LIST","EXEC:SCP0110_SAVE_MODEL_LIST, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_MST_ITEM_GROUP_DETAIL, UPDATE:SCP_MST_ITEM_GROUP_DETAIL, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","button","SaveButton","SaveButton > SaveData > RefreshModelList","RefreshModelList","219","SCP.SCP0110_GET_MODEL_LIST","MATCH","SP SCP0110_GET_MODEL_LIST","EXEC:SCP0110_GET_MODEL_LIST, SELECT:SCP_MST_ITEM_GROUP_DETAIL, SELECT:SCP_MST_ITEM_GROUP, SELECT:SCP_MST_FINAL_ITEM, SELECT:SCM_MST_PROJECT, REF:STRING_SPLIT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","button","SaveButton","SaveButton > SaveData > FindData_Main_Sub","FindData_Main_Sub","397","SCP.SCP0110_GET_GROUP_MASTER","MATCH","SP SCP0110_GET_GROUP_MASTER","EXEC:SCP0110_GET_GROUP_MASTER, SELECT:SCP_MST_ITEM_GROUP"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","button","SaveButton","SaveButton > SaveData > FindData_Main_Sub","FindData_Main_Sub","434","SCP.SCP0110_GET_MODEL_LIST","MATCH","SP SCP0110_GET_MODEL_LIST","EXEC:SCP0110_GET_MODEL_LIST, SELECT:SCP_MST_ITEM_GROUP_DETAIL, SELECT:SCP_MST_ITEM_GROUP, SELECT:SCP_MST_FINAL_ITEM, SELECT:SCM_MST_PROJECT, REF:STRING_SPLIT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","unreached","(진입점 미연결)","FindData_Main","FindData_Main","498","SCP.SCP0110_GET_GROUP_MASTER","MATCH","SP SCP0110_GET_GROUP_MASTER","EXEC:SCP0110_GET_GROUP_MASTER, SELECT:SCP_MST_ITEM_GROUP"
```

### FILE events.csv (15 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","164","this.spdSub","ActiveSheetChanging","spdSub_ActiveSheetChanging","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","165","this.spdSub","CellDoubleClick","spdSub_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","166","this.spdSub","ComboSelChange","SpdSub_ComboSelChange","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","167","this.spdSub","EditChange","spdSub_EditChange","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","168","this.spdSub","TopChange","spdSub_TopChange","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","395","this.btnProject","Click","btnProject_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","432","this.btnItemId","Click","btnItemId_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping",".ctor","106","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping",".ctor","108","this.spdMain","CellDoubleClick","SpdMain_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping",".ctor","110","this.spdMain","KeyPress","SpdMain_KeyPress","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping",".ctor","114","this.spdSub","KeyPress","SpdMain_KeyPress","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping",".ctor","115","this.spdSub","ClipboardPasted","SpdSub_ClipboardPasted","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","InitEvent","146","spdSub","ActiveSheetChanged","SpdSub_ActiveSheetChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","CreateSpread","261","dsdm","Changed","Dsdm_Changed","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","CreateSpread","264","dsdmMain","Changed","spdMainDsdm_Changed","+="
```

### FILE controls.csv (25 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","splitContainer1","System.Windows.Forms.SplitContainer","this","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","spdMain","FarPoint.Win.Spread.FpSpread","splitContainer1.Panel1","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","spdSub","FarPoint.Win.Spread.FpSpread","splitContainer1.Panel2","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","spdSub_Sheet1","FarPoint.Win.Spread.SheetView","","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","usrLayoutControl1","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","txtItemId","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl1","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","txtProject","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl1","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","cboDivision","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl1","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","cboOperationGroup","GSCM.Windows.Forms.Controls.UsrComboBox","usrLayoutControl1","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","txtGroupName","System.Windows.Forms.TextBox","usrLayoutControl1","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","btnProject","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl1","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","btnItemId","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl1","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","layoutControlGroup1","DevExpress.XtraLayout.LayoutControlGroup","","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","layoutControlItem4","DevExpress.XtraLayout.LayoutControlItem","","49"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","layoutControlItem3","DevExpress.XtraLayout.LayoutControlItem","","50"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","emptySpaceItem3","DevExpress.XtraLayout.EmptySpaceItem","","51"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","layoutControlItem2","DevExpress.XtraLayout.LayoutControlItem","","52"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","layoutControlItem8","DevExpress.XtraLayout.LayoutControlItem","","53"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","layoutControlItem5","DevExpress.XtraLayout.LayoutControlItem","","54"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","layoutControlItem6","DevExpress.XtraLayout.LayoutControlItem","","55"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","layoutControlItem9","DevExpress.XtraLayout.LayoutControlItem","","56"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","imageList1","System.Windows.Forms.ImageList","","57"
```

### FILE props.csv (47 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","87","splitContainer1","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","99","splitContainer1","Size","new System.Drawing.Size(1192, 610)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","100","splitContainer1","SplitterDistance","566"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","106","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","111","spdMain","Size","new System.Drawing.Size(566, 610)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","157","spdSub","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","162","spdSub","Size","new System.Drawing.Size(622, 610)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","213","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","216","usrConditionPanel1","Size","new System.Drawing.Size(1192, 39)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","218","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","230","usrLayoutControl1","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","234","usrLayoutControl1","Size","new System.Drawing.Size(1192, 39)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","236","usrLayoutControl1","Text","""usrLayoutControl1"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","269","txtItemId","Size","new System.Drawing.Size(145, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","304","txtProject","Size","new System.Drawing.Size(164, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","339","cboDivision","Size","new System.Drawing.Size(162, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","350","cboOperationGroup","Size","new System.Drawing.Size(110, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","357","txtGroupName","Size","new System.Drawing.Size(168, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","390","btnProject","Size","new System.Drawing.Size(39, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","427","btnItemId","Size","new System.Drawing.Size(39, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","450","layoutControlGroup1","Size","new System.Drawing.Size(1192, 45)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","458","emptySpaceItem1","Size","new System.Drawing.Size(10, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","463","layoutControlItem4","Control","this.cboDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","466","layoutControlItem4","Size","new System.Drawing.Size(210, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","467","layoutControlItem4","Text","""Division"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","474","layoutControlItem3","Control","this.cboOperationGroup"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","477","layoutControlItem3","Size","new System.Drawing.Size(210, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","478","layoutControlItem3","Text","""Operation Group"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","488","emptySpaceItem3","Size","new System.Drawing.Size(10, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","493","layoutControlItem2","Control","this.txtGroupName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","498","layoutControlItem2","Size","new System.Drawing.Size(245, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","500","layoutControlItem2","Text","""Group Name"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","507","layoutControlItem8","Control","this.txtProject"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","510","layoutControlItem8","Size","new System.Drawing.Size(210, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","511","layoutControlItem8","Text","""Project"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","516","layoutControlItem5","Control","this.txtItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","519","layoutControlItem5","Size","new System.Drawing.Size(191, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","520","layoutControlItem5","Text","""Model"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","525","layoutControlItem6","Control","this.btnProject"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","531","layoutControlItem6","Size","new System.Drawing.Size(43, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","533","layoutControlItem6","Text","""layoutControlItem4"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","541","layoutControlItem9","Control","this.btnItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","547","layoutControlItem9","Size","new System.Drawing.Size(43, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","549","layoutControlItem9","Text","""layoutControlItem4"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","570","this","Text","""SCP0110_DemandGroupMaster"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","btnProject_Click","988","txtProject","Text","sProject"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","btnItemId_Click","1010","txtItemId","Text","sItemId"
```

### FILE grid_effective.csv (11 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"Group Name","META+코드연결","DIVISION_ID","Div","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Name","META+코드연결","GROUP_ID","Group ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Name","META+코드연결","GROUP_NAME","Group Name*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Name","META+코드연결","ONLY_STOCK","Only Stock","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Name","META+코드연결","OPERATION_GROUP","Operation Group*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Name","META+코드연결","PRE_KEY_VALUES","PRE_KEY_VALUES","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Model List","META+코드연결","DIVISION_ID","Div","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Model List","META+코드연결","GROUP_ID","Group","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Model List","META+코드연결","ITEM_ID","Model","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Model List","META+코드연결","PROJECT_CODE","Project Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Model List","META+코드연결","PROJECT_NAME","Project Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
```

### FILE grid_code.csv (22 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","CreateSpread","243","Group Name","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Group Name ¦ Group Name ¦ 1 ¦ 1 ¦ 30","","","spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 1 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","CreateSpread","244","Group Name","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?spdMain.ActiveSheetIndex}","","","spdMain.Name ¦ spdMain.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","CreateSpread","247","Model List","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Model List ¦ Model List ¦ 1 ¦ 1 ¦ 30","","","spdSub ¦ SpdSheet.shtSub ¦ SpdSheet.shtSub ¦ 1 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","CreateSpread","249","Model List","SHEET","GetSheetInfo","HARDCODED","","","","{?spdSub.Name} ¦ Model List","","","spdSub.Name ¦ SpdSheet.shtSub"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","CreateSpread","251","Model List","SHEET","ChangeSheet","HARDCODED","","","","Model List","","","SpdSheet.shtSub"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","CreateSpread","254","Model List","SHEET","ChangeSheet","HARDCODED","","","","Model List","","","SpdSheet.shtSub"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","CreateSpread","258","Model List","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","InitSpread","271","","SHEET","InitSheet","EXPR","","","","{?spreadInfo.SheetName}","","if(spreadInfo.SheetName == ""Group Name"")","spreadInfo.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","InitSpread","274","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:spreadInfo} ¦ 1","siObj,iColumnHeaderRowCount","if(spreadInfo.SheetName == ""Group Name"")","spreadInfo ¦ 1"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","InitSpread","280","","SHEET","InitSheet","EXPR","","","","{?spreadInfo.SheetName}","","if(spreadInfo.SheetName == ""Model List"")","spreadInfo.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","InitSpread","290","","META_BUILD","SetSheetHeaderColumnSCP","EXPR","","","","{p:spreadInfo} ¦ 1 ¦ {?false} ¦ ","siObj,iColumnHeaderRowCount,chkAll,datePreColumnName","if(spreadInfo.SheetName == ""Model List"")","spreadInfo ¦ 1 ¦ false ¦ """""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","EditButton","333","","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?fps.ActiveSheetIndex}","","if(fps != null) ⟫ if(fps.Name == ""spdMain"")","spdMain.Name ¦ fps.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","EditButton","349","","SHEET","GetSheetInfo","EXPR","","","","{?spdSub.Name} ¦ {?fps.ActiveSheetIndex}","","if(fps != null) ⟫ if(fps.Name == ""spdSub"")","spdSub.Name ¦ fps.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","spdSub_CellDoubleClick","1070","","SHEET","ChangeSheet","EXPR","","","","","","if(!siSub.IsLock(siSub.SheetName))",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","128","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","129","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","130","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","131","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","184","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","185","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","186","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.Designer.cs","SCP0110_GroupModelMapping","InitializeComponent","187","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (9 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","InitControls","174","dr","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","InitControls","177","dataRow","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","InitControls","177","dr","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","InitControls","178","dataRow","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","InitControls","178","dr","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","SaveData","674","dtGroupMaster.Rows[k]","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","SaveData","675","dtGroupMaster.Rows[k]","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","SaveData","849","dtModelListAll.Rows[k]","PROJECT_CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.cs","SCP0110_GroupModelMapping","SaveData","850","dtModelListAll.Rows[k]","GROUP_ID","[]"
```

### FILE commented_calls.csv (0 rows)
```csv
"variant","file","line","kind","candidate","key","status"
```

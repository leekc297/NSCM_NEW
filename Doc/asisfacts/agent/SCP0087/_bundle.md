# SCP0087 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.csproj | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.csproj | 420 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.csproj | 335 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| button:FindButton | FindButton > FindData_Main | 216 | SCP.SCP0087_GET_MDM_CLASS_MASTER | MATCH | SP SCP0087_GET_MDM_CLASS_MASTER |
| button:SaveButton | SaveButton > SaveData_Main > FindData_Main | 216 | SCP.SCP0087_GET_MDM_CLASS_MASTER | MATCH | SP SCP0087_GET_MDM_CLASS_MASTER |
| button:SaveButton | SaveButton > SaveData_Main | 330 | biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveMDMClassMaster] | BIZ_MATCH |  |
| button:SaveButton | SaveButton > SaveData_Main | 330 | SCP\Master\SCP0087_MDMClassMaster#SaveMDMClassMaster | MATCH | SP SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET |
| button:SaveButton | SaveButton > SaveData_Main > SCM_SYS_LOG_BATCH | 395 | SCP.PR_SCM_SYS_LOG_BATCH | MATCH | SP PR_SCM_SYS_LOG_BATCH |
| event:this.Load | Form_Load > InitControls | 113 | biz:CommonData.YesOrNo | BIZ_MATCH |  |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveMDMClassMaster] | BIZ_MATCH | 1 |  |  |  |
| biz:CommonData.YesOrNo | BIZ_MATCH | 1 |  |  |  |
| SCP.PR_SCM_SYS_LOG_BATCH | MATCH | 1 | SP PR_SCM_SYS_LOG_BATCH | EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:SCM_SYS_LOG_BATCH |  |
| SCP.SCP0087_GET_MDM_CLASS_MASTER | MATCH | 1 | SP SCP0087_GET_MDM_CLASS_MASTER | EXEC:SCP0087_GET_MDM_CLASS_MASTER, INSERT:SCM_MST_ITEM_CLASS_M, SELECT:SCM_MST_ITEM_CLASS_SN, SELECT:SCM_MST_ITEM_CLASS_M |  |
| SCP\Master\SCP0087_MDMClassMaster#SaveMDMClassMaster | MATCH | 1 | SP SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET | EXEC:SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, UPDATE:A, SELECT:SCM_MST_ITEM_CLASS_M, INSERT:SCM_SYS_LOG_BATCH |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| SaveData_Main | dr | CLASS_ID, ITEM_TYPE, PROCESS_GROUP, PROCESS_DETAIL, USE_FLAG, USER_ID, PROGRAM_ID, DEBUG_MODE |
| SaveData_Main | result.Rows[0] | result_code, err_code, err_message |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| DataBind | InitControls:113 | UsrComboBox.DataBind | CODE, NAME |
| SetSheetHeaderColumn | InitSpread:129 | SpreadInfo.SetSheetHeaderColumn | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this | Load | Form_Load | .ctor:89 |

## 6. 컨트롤 (16개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 3 | layoutClassId, layoutClassName, layoutControlItem6 |
| UsrLayoutControl | 2 | usrLayoutControl1, usrLayoutControl2 |
| LayoutControlGroup | 2 | layoutControlGroup1, layoutControlGroup2 |
| TextBox | 2 | txtClassName, txtClassId |
| EmptySpaceItem | 2 | emptySpaceItem1, emptySpaceItem6 |
| UsrConditionPanel | 1 | usrConditionPanel1 |
| UsrComboBox | 1 | cboUseFlag |
| FpSpread | 1 | spdMain |
| SheetView | 1 | spdMain_Sheet1 |
| ImageList | 1 | imageList1 |

## 7. 확인 필요 (0건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 3 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 23 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.TB_FX_GroupMenuAuth | 6 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| dbo.TB_FX_MenuItemInfo | 1 | dbmeta_dbo_TB_FX_MenuItemInfo.csv |
| dbo.TB_FX_ProgramInfo | 1 | dbmeta_dbo_TB_FX_ProgramInfo.csv |
| dbo.TB_FX_SearchCondition | 1 | dbmeta_dbo_TB_FX_SearchCondition.csv |

## 9. 주석/비활성 처리된 호출 (0건, 활성 집계 제외)
| 줄 | 값 | 상태 |
|---:|---|---|

## 10. Division별 Grid 정의 (메타 규칙 전개, 상세 grid_rule.csv)
규칙: DIVISION_ID 빈값=전체 / VISIBLE_FLAG·VALID_YN='Y' / USER_SELECTABLE_FLAG='N'=필수 / DEFAULT_FLAG='Y'=기본 / 그 외=선택. 셀 값은 `필수+기본/선택` 컬럼 수.

| 테이블 | 프로그램 | 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCM_MST_SHEET_COLUMNS | SCP0087 | MDM Class Master | 23/0 | 23/0 | 23/0 | 23/0 | 23/0 | 23/0 | 23/0 | 23/0 | 23/0 | 23/0 | 23/0 | 23/0 | 23/0 | 23/0 |

실제 SP 실행 결과와 매칭되는 시트가 없습니다 (grid 단계 미실행 또는 시트명 불일치).

## 11. 코드로 정의된 Grid — 구성 방식: **META(프레임워크) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: MDM Class Master
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumn@InitSpread:129

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| InitializeComponent |  | 245 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 246 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 247 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 248 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| MDM Class Master | META+코드연결 | 23 | 23 | 23 | 23 | 23 | 23 | 23 | 23 | 23 | 23 | 23 | 23 | 23 | 23 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (5 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.cs","SCP0087_MDMClassMaster","InitControls","113","derived","biz","CommonData.YesOrNo","biz:CommonData.YesOrNo","BIZ_MATCH","","","UsrComboBox.DataBind[case Type.YesOrNo:Type.YesOrNo] > Data.Common[case param:Type.YesOrNo] > Data.CallBizData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.cs","SCP0087_MDMClassMaster","FindData_Main","216","ctor","fox","SCP.SCP0087_GET_MDM_CLASS_MASTER","SCP.SCP0087_GET_MDM_CLASS_MASTER","MATCH","SP SCP0087_GET_MDM_CLASS_MASTER","EXEC:SCP0087_GET_MDM_CLASS_MASTER, INSERT:SCM_MST_ITEM_CLASS_M, SELECT:SCM_MST_ITEM_CLASS_SN, SELECT:SCM_MST_ITEM_CLASS_M","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.cs","SCP0087_MDMClassMaster","SaveData_Main","330","derived","biz","AppService.GeneralRunProcedureCustomTable [procedure=SaveMDMClassMaster]","biz:AppService.GeneralRunProcedureCustomTable","BIZ_MATCH","","","DataNoSql.ExcuteProcedure > DataService.CommonRunProcedure > DataService.CommonRunProcedure2 > DataService._innerRunProcedureCustomTable",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.cs","SCP0087_MDMClassMaster","SaveData_Main","330","derived","biz","SCP\Master\SCP0087_MDMClassMaster#SaveMDMClassMaster","SCP\Master\SCP0087_MDMClassMaster#SaveMDMClassMaster","MATCH","SP SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET","EXEC:SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, UPDATE:A, SELECT:SCM_MST_ITEM_CLASS_M, INSERT:SCM_SYS_LOG_BATCH","DataNoSql.ExcuteProcedure > DataService.CommonRunProcedure > DataService.CommonRunProcedure2 > DataService._innerRunProcedureCustomTable",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.cs","SCP0087_MDMClassMaster","SCM_SYS_LOG_BATCH","395","ctor","fox","SCP.PR_SCM_SYS_LOG_BATCH","SCP.PR_SCM_SYS_LOG_BATCH","MATCH","SP PR_SCM_SYS_LOG_BATCH","EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:SCM_SYS_LOG_BATCH","",""
```

### FILE flow.csv (6 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.cs","SCP0087_MDMClassMaster","event","this.Load","Form_Load > InitControls","InitControls","113","biz:CommonData.YesOrNo","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.cs","SCP0087_MDMClassMaster","button","FindButton","FindButton > FindData_Main","FindData_Main","216","SCP.SCP0087_GET_MDM_CLASS_MASTER","MATCH","SP SCP0087_GET_MDM_CLASS_MASTER","EXEC:SCP0087_GET_MDM_CLASS_MASTER, INSERT:SCM_MST_ITEM_CLASS_M, SELECT:SCM_MST_ITEM_CLASS_SN, SELECT:SCM_MST_ITEM_CLASS_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.cs","SCP0087_MDMClassMaster","button","SaveButton","SaveButton > SaveData_Main","SaveData_Main","330","biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveMDMClassMaster]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.cs","SCP0087_MDMClassMaster","button","SaveButton","SaveButton > SaveData_Main","SaveData_Main","330","SCP\Master\SCP0087_MDMClassMaster#SaveMDMClassMaster","MATCH","SP SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET","EXEC:SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, UPDATE:A, SELECT:SCM_MST_ITEM_CLASS_M, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.cs","SCP0087_MDMClassMaster","button","SaveButton","SaveButton > SaveData_Main > FindData_Main","FindData_Main","216","SCP.SCP0087_GET_MDM_CLASS_MASTER","MATCH","SP SCP0087_GET_MDM_CLASS_MASTER","EXEC:SCP0087_GET_MDM_CLASS_MASTER, INSERT:SCM_MST_ITEM_CLASS_M, SELECT:SCM_MST_ITEM_CLASS_SN, SELECT:SCM_MST_ITEM_CLASS_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.cs","SCP0087_MDMClassMaster","button","SaveButton","SaveButton > SaveData_Main > SCM_SYS_LOG_BATCH","SCM_SYS_LOG_BATCH","395","SCP.PR_SCM_SYS_LOG_BATCH","MATCH","SP PR_SCM_SYS_LOG_BATCH","EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:SCM_SYS_LOG_BATCH"
```

### FILE events.csv (1 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.cs","SCP0087_MDMClassMaster",".ctor","89","this","Load","Form_Load","+="
```

### FILE controls.csv (16 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","usrLayoutControl1","GSCM.Windows.Forms.Controls.UsrLayoutControl","","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","layoutControlGroup1","DevExpress.XtraLayout.LayoutControlGroup","","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","txtClassName","System.Windows.Forms.TextBox","usrLayoutControl2","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","txtClassId","System.Windows.Forms.TextBox","usrLayoutControl2","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","cboUseFlag","GSCM.Windows.Forms.Controls.UsrComboBox","usrLayoutControl2","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","layoutClassId","DevExpress.XtraLayout.LayoutControlItem","","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","layoutClassName","DevExpress.XtraLayout.LayoutControlItem","","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","layoutControlItem6","DevExpress.XtraLayout.LayoutControlItem","","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","spdMain","FarPoint.Win.Spread.FpSpread","this","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","imageList1","System.Windows.Forms.ImageList","","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","emptySpaceItem6","DevExpress.XtraLayout.EmptySpaceItem","","48"
```

### FILE props.csv (27 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","InitializeComponent","69","usrLayoutControl1","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","InitializeComponent","73","usrLayoutControl1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","InitializeComponent","82","layoutControlGroup1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","InitializeComponent","87","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","InitializeComponent","91","usrConditionPanel1","Size","new System.Drawing.Size(2055, 50)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","InitializeComponent","93","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","InitializeComponent","101","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","InitializeComponent","107","usrLayoutControl2","Size","new System.Drawing.Size(2055, 50)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","InitializeComponent","109","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","InitializeComponent","122","txtClassName","Size","new System.Drawing.Size(146, 23)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","InitializeComponent","135","txtClassId","Size","new System.Drawing.Size(145, 23)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","InitializeComponent","148","cboUseFlag","Size","new System.Drawing.Size(80, 23)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","InitializeComponent","163","layoutControlGroup2","Size","new System.Drawing.Size(2055, 52)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","InitializeComponent","168","layoutClassId","Control","this.txtClassId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","InitializeComponent","174","layoutClassId","Size","new System.Drawing.Size(210, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","InitializeComponent","177","layoutClassId","Text","""Class ID"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","InitializeComponent","184","layoutClassName","Control","this.txtClassName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","InitializeComponent","191","layoutClassName","Size","new System.Drawing.Size(232, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","InitializeComponent","194","layoutClassName","Text","""Class Name"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","InitializeComponent","204","emptySpaceItem1","Size","new System.Drawing.Size(1440, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","InitializeComponent","209","layoutControlItem6","Control","this.cboUseFlag"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","InitializeComponent","213","layoutControlItem6","Size","new System.Drawing.Size(147, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","InitializeComponent","214","layoutControlItem6","Text","""Use Flag"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","InitializeComponent","222","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","InitializeComponent","228","spdMain","Size","new System.Drawing.Size(2055, 691)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","InitializeComponent","282","emptySpaceItem6","Size","new System.Drawing.Size(90, 10)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","InitializeComponent","294","this","Text","""MDM Class Master"""
```

### FILE grid_effective.csv (23 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"MDM Class Master","META+코드연결","CLASS_ID","Class ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MDM Class Master","META+코드연결","CLASS_NAME","Class Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MDM Class Master","META+코드연결","INSERT_ID","Insert ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MDM Class Master","META+코드연결","INSERT_TIME","Insert Time","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MDM Class Master","META+코드연결","ITEM_TYPE","Item Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MDM Class Master","META+코드연결","LEVEL","Level","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MDM Class Master","META+코드연결","LEVEL_1_CODE","Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MDM Class Master","META+코드연결","LEVEL_1_ID","ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MDM Class Master","META+코드연결","LEVEL_1_NAME","Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MDM Class Master","META+코드연결","LEVEL_2_CODE","Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MDM Class Master","META+코드연결","LEVEL_2_ID","ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MDM Class Master","META+코드연결","LEVEL_2_NAME","Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MDM Class Master","META+코드연결","LEVEL_3_CODE","Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MDM Class Master","META+코드연결","LEVEL_3_ID","ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MDM Class Master","META+코드연결","LEVEL_3_NAME","Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MDM Class Master","META+코드연결","LEVEL_4_CODE","Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MDM Class Master","META+코드연결","LEVEL_4_ID","ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MDM Class Master","META+코드연결","LEVEL_4_NAME","Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MDM Class Master","META+코드연결","PROCESS_DETAIL","Process Detail","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MDM Class Master","META+코드연결","PROCESS_GROUP","Process Group","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MDM Class Master","META+코드연결","UPDATE_ID","Update ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MDM Class Master","META+코드연결","UPDATE_TIME","Update Time","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MDM Class Master","META+코드연결","USE_FLAG","Use Flag","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
```

### FILE grid_code.csv (11 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.cs","SCP0087_MDMClassMaster","CreateSpread","118","MDM Class Master","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ MDM Class Master ¦ MDM Class Master ¦ 2 ¦ 1 ¦ 30","","","spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 2 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.cs","SCP0087_MDMClassMaster","CreateSpread","119","MDM Class Master","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?spdMain.ActiveSheetIndex}","","","spdMain.Name ¦ spdMain.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.cs","SCP0087_MDMClassMaster","CreateSpread","121","MDM Class Master","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.cs","SCP0087_MDMClassMaster","InitSpread","128","","SHEET","InitSheet","EXPR","","","","{?siMain.SheetName}","","","siMain.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.cs","SCP0087_MDMClassMaster","InitSpread","129","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} || {?GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex)} ¦ 2","siObj,iColumnHeaderRowCount","","siMain ¦ 2"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.cs","SCP0087_MDMClassMaster","EditButton","159","","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?fps.ActiveSheetIndex}","","","spdMain.Name ¦ fps.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.cs","SCP0087_MDMClassMaster","FindData_Main","201","MDM Class Master","SHEET","ChangeSheet","HARDCODED","","","","MDM Class Master","","","SpdSheet.shtMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","InitializeComponent","245","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","InitializeComponent","246","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","InitializeComponent","247","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs","SCP0087_MDMClassMaster","InitializeComponent","248","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (11 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.cs","SCP0087_MDMClassMaster","SaveData_Main","298","dr","CLASS_ID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.cs","SCP0087_MDMClassMaster","SaveData_Main","299","dr","ITEM_TYPE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.cs","SCP0087_MDMClassMaster","SaveData_Main","300","dr","PROCESS_GROUP","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.cs","SCP0087_MDMClassMaster","SaveData_Main","301","dr","PROCESS_DETAIL","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.cs","SCP0087_MDMClassMaster","SaveData_Main","302","dr","USE_FLAG","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.cs","SCP0087_MDMClassMaster","SaveData_Main","303","dr","USER_ID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.cs","SCP0087_MDMClassMaster","SaveData_Main","304","dr","PROGRAM_ID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.cs","SCP0087_MDMClassMaster","SaveData_Main","305","dr","DEBUG_MODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.cs","SCP0087_MDMClassMaster","SaveData_Main","335","result.Rows[0]","result_code","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.cs","SCP0087_MDMClassMaster","SaveData_Main","343","result.Rows[0]","err_code","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.cs","SCP0087_MDMClassMaster","SaveData_Main","345","result.Rows[0]","err_message","[]"
```

### FILE commented_calls.csv (0 rows)
```csv
"variant","file","line","kind","candidate","key","status"
```

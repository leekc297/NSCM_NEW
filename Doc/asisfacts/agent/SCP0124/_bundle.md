# SCP0124 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.
> ⚠ .sln 미등록 전용 프로젝트(current 로 취급 · files.csv sln_registered=N): 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.csproj

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.csproj | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\Properties\Resources.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.csproj | 72 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\Properties\Settings.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.csproj | 31 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.csproj | 381 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.csproj | 459 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| button:FindButton | FindButton > FindData_Main | 321 | SCP.SCP0124_GET_PLAN_GROUP_DASHBOARD | MATCH | SP SCP0124_GET_PLAN_GROUP_DASHBOARD |
| event:this.Load | Form_Load > InitControls | 135 | biz:CommonData.YesOrNo | BIZ_MATCH |  |
| unreached:(진입점 미연결) | <field:dtProcessCdAll> | 46 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| unreached:(진입점 미연결) | GetSearchInfo | 187 | SCP.SCP0121_GET_SEARCH_INFO | MATCH | SP SCP0121_GET_SEARCH_INFO |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH | 1 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER, UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |
| biz:CommonData.YesOrNo | BIZ_MATCH | 1 |  |  |  |
| SCP.SCP0121_GET_SEARCH_INFO | MATCH | 1 | SP SCP0121_GET_SEARCH_INFO | EXEC:SCP0121_GET_SEARCH_INFO, INSERT:#DIVISION_INFO, SELECT:SCM_MST_DIVISION, INSERT:#LINE_MASTER, SELECT:SCM_MST_LINE_SN, SELECT:SCM_MST_FACTORY_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#OSP_PLANT_INFO, SELECT:SCM_MST_LINE_OSP, SELECT:SCM_MST_SITE, SELECT:SCM_MST_VENDOR, SELECT:#LINE_MASTER, SELECT:#DIVISION_INFO, SELECT:SCP_MST_CAPA_LINE, SELECT:#OSP_PLANT_INFO, SELECT:SCP_OPMZ_PLAN_GR_M, SELECT:SCM_ADM_LOOKUP_MASTER, SELECT:SCM_OPERATION_M_SN |  |
| SCP.SCP0124_GET_PLAN_GROUP_DASHBOARD | MATCH | 1 | SP SCP0124_GET_PLAN_GROUP_DASHBOARD | EXEC:SCP0124_GET_PLAN_GROUP_DASHBOARD, INSERT:#OPMZ_LAST_ACTV_CD, SELECT:SCP_OPMZ_PLAN_GR_ACTV_M, SELECT:SCP_OPMZ_PLAN_GR_M, REF:STRING_SPLIT, REF:FN_CHAR_TO_DATE, SELECT:SCP_OPMZ_PLAN_CTRL_ACTV_M, SELECT:SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M, SELECT:#OPMZ_LAST_ACTV_CD, SELECT:OPMZ_ACTIVITY, SELECT:SCM_SYS_CALENDAR_M, SELECT:SCP_OPMZ_PLAN_GR_LINE_M, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| DataBind | InitControls:135 | UsrComboBox.DataBind | CODE, NAME |
| GetCheckedListValue | RefreshPlantIdByDivision:216, RefreshPlanGroupByDivision:225, FindData_Main:301, FindData_Main:304 | CString.GetCheckedListValue | CODE |
| SetSheetHeaderColumnSCP | SetSpreadInit:264 | SpreadInfo.SetSheetHeaderColumnSCP | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this | Load | Form_Load | .ctor:106 |
| cboDivision | SelectedIndexChanged | ClbDivision_SelectedIndexChanged | InitEvent:269 |
| cboPlanGroup | SelectedIndexChanged | CboPlanGroup_SelectedIndexChanged | InitEvent:270 |

## 6. 컨트롤 (18개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 5 | layoutControlItem2, layoutControlItem3, layoutControlItem9, layoutControlItem6, Division |
| UsrLayoutControl | 2 | usrLayoutControl1, usrLayoutControl2 |
| LayoutControlGroup | 2 | layoutControlGroup1, layoutControlGroup2 |
| UsrComboBox | 2 | cboPlanGroup, cboCompleted |
| UsrConditionPanel | 1 | usrConditionPanel1 |
| UsrDateRangePicker3 | 1 | dCalendar |
| UsrCheckedList2 | 1 | clbPlant |
| UsrCombo | 1 | cboDivision |
| EmptySpaceItem | 1 | emptySpaceItem1 |
| FpSpread | 1 | spdMain |
| SheetView | 1 | spdMain_Sheet1 |

## 7. 확인 필요 (0건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 17 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 13 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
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
| SCM_MST_SHEET_COLUMNS | SCP0124 | Plan Group Dashboard | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 |

실제 SP 실행 결과와 매칭되는 시트가 없습니다 (grid 단계 미실행 또는 시트명 불일치).

## 11. 코드로 정의된 Grid — 구성 방식: **META(프레임워크) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: Plan Group Dashboard
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumnSCP@SetSpreadInit:264

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| InitializeComponent |  | 376 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 377 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 378 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 379 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Plan Group Dashboard | META+코드연결 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (4 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.cs","SCP0124_PlanGroupDashboard","<field:dtProcessCdAll>","46","derived","biz","CommonData.CommonDataList [code=LookupCommon]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.LookupCommon:Type.LookupCommon] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.cs","SCP0124_PlanGroupDashboard","InitControls","135","derived","biz","CommonData.YesOrNo","biz:CommonData.YesOrNo","BIZ_MATCH","","","UsrComboBox.DataBind[case Type.YesOrNo:Type.YesOrNo] > Data.Common[case param:Type.YesOrNo] > Data.CallBizData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.cs","SCP0124_PlanGroupDashboard","GetSearchInfo","187","ctor","fox","SCP.SCP0121_GET_SEARCH_INFO","SCP.SCP0121_GET_SEARCH_INFO","MATCH","SP SCP0121_GET_SEARCH_INFO","EXEC:SCP0121_GET_SEARCH_INFO, INSERT:#DIVISION_INFO, SELECT:SCM_MST_DIVISION, INSERT:#LINE_MASTER, SELECT:SCM_MST_LINE_SN, SELECT:SCM_MST_FACTORY_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#OSP_PLANT_INFO, SELECT:SCM_MST_LINE_OSP, SELECT:SCM_MST_SITE, SELECT:SCM_MST_VENDOR, SELECT:#LINE_MASTER, SELECT:#DIVISION_INFO, SELECT:SCP_MST_CAPA_LINE, SELECT:#OSP_PLANT_INFO, SELECT:SCP_OPMZ_PLAN_GR_M, SELECT:SCM_ADM_LOOKUP_MASTER, SELECT:SCM_OPERATION_M_SN","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.cs","SCP0124_PlanGroupDashboard","FindData_Main","321","ctor","fox","SCP.SCP0124_GET_PLAN_GROUP_DASHBOARD","SCP.SCP0124_GET_PLAN_GROUP_DASHBOARD","MATCH","SP SCP0124_GET_PLAN_GROUP_DASHBOARD","EXEC:SCP0124_GET_PLAN_GROUP_DASHBOARD, INSERT:#OPMZ_LAST_ACTV_CD, SELECT:SCP_OPMZ_PLAN_GR_ACTV_M, SELECT:SCP_OPMZ_PLAN_GR_M, REF:STRING_SPLIT, REF:FN_CHAR_TO_DATE, SELECT:SCP_OPMZ_PLAN_CTRL_ACTV_M, SELECT:SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M, SELECT:#OPMZ_LAST_ACTV_CD, SELECT:OPMZ_ACTIVITY, SELECT:SCM_SYS_CALENDAR_M, SELECT:SCP_OPMZ_PLAN_GR_LINE_M, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL","",""
```

### FILE flow.csv (4 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.cs","SCP0124_PlanGroupDashboard","event","this.Load","Form_Load > InitControls","InitControls","135","biz:CommonData.YesOrNo","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.cs","SCP0124_PlanGroupDashboard","button","FindButton","FindButton > FindData_Main","FindData_Main","321","SCP.SCP0124_GET_PLAN_GROUP_DASHBOARD","MATCH","SP SCP0124_GET_PLAN_GROUP_DASHBOARD","EXEC:SCP0124_GET_PLAN_GROUP_DASHBOARD, INSERT:#OPMZ_LAST_ACTV_CD, SELECT:SCP_OPMZ_PLAN_GR_ACTV_M, SELECT:SCP_OPMZ_PLAN_GR_M, REF:STRING_SPLIT, REF:FN_CHAR_TO_DATE, SELECT:SCP_OPMZ_PLAN_CTRL_ACTV_M, SELECT:SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M, SELECT:#OPMZ_LAST_ACTV_CD, SELECT:OPMZ_ACTIVITY, SELECT:SCM_SYS_CALENDAR_M, SELECT:SCP_OPMZ_PLAN_GR_LINE_M, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.cs","SCP0124_PlanGroupDashboard","unreached","(진입점 미연결)","GetSearchInfo","GetSearchInfo","187","SCP.SCP0121_GET_SEARCH_INFO","MATCH","SP SCP0121_GET_SEARCH_INFO","EXEC:SCP0121_GET_SEARCH_INFO, INSERT:#DIVISION_INFO, SELECT:SCM_MST_DIVISION, INSERT:#LINE_MASTER, SELECT:SCM_MST_LINE_SN, SELECT:SCM_MST_FACTORY_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#OSP_PLANT_INFO, SELECT:SCM_MST_LINE_OSP, SELECT:SCM_MST_SITE, SELECT:SCM_MST_VENDOR, SELECT:#LINE_MASTER, SELECT:#DIVISION_INFO, SELECT:SCP_MST_CAPA_LINE, SELECT:#OSP_PLANT_INFO, SELECT:SCP_OPMZ_PLAN_GR_M, SELECT:SCM_ADM_LOOKUP_MASTER, SELECT:SCM_OPERATION_M_SN"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.cs","SCP0124_PlanGroupDashboard","unreached","(진입점 미연결)","<field:dtProcessCdAll>","<field:dtProcessCdAll>","46","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
```

### FILE events.csv (3 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.cs","SCP0124_PlanGroupDashboard",".ctor","106","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.cs","SCP0124_PlanGroupDashboard","InitEvent","269","cboDivision","SelectedIndexChanged","ClbDivision_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.cs","SCP0124_PlanGroupDashboard","InitEvent","270","cboPlanGroup","SelectedIndexChanged","CboPlanGroup_SelectedIndexChanged","+="
```

### FILE controls.csv (18 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","usrLayoutControl1","GSCM.Windows.Forms.Controls.UsrLayoutControl","","32"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","layoutControlGroup1","DevExpress.XtraLayout.LayoutControlGroup","","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","dCalendar","GSCM.Windows.Forms.Controls.UsrDateRangePicker3","usrLayoutControl2","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","clbPlant","GSCM.Windows.Forms.Controls.UsrCheckedList2","usrLayoutControl2","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","cboPlanGroup","GSCM.Windows.Forms.Controls.UsrComboBox","usrLayoutControl2","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","cboCompleted","GSCM.Windows.Forms.Controls.UsrComboBox","usrLayoutControl2","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","cboDivision","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","layoutControlItem2","DevExpress.XtraLayout.LayoutControlItem","","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","layoutControlItem3","DevExpress.XtraLayout.LayoutControlItem","","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","layoutControlItem9","DevExpress.XtraLayout.LayoutControlItem","","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","layoutControlItem6","DevExpress.XtraLayout.LayoutControlItem","","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","Division","DevExpress.XtraLayout.LayoutControlItem","","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","spdMain","FarPoint.Win.Spread.FpSpread","this","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","49"
```

### FILE props.csv (33 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","73","usrLayoutControl1","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","77","usrLayoutControl1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","86","layoutControlGroup1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","91","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","94","usrConditionPanel1","Size","new System.Drawing.Size(1093, 43)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","96","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","106","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","110","usrLayoutControl2","Size","new System.Drawing.Size(1093, 43)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","112","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","153","dCalendar","Size","new System.Drawing.Size(230, 22)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","199","clbPlant","Size","new System.Drawing.Size(164, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","214","cboPlanGroup","Size","new System.Drawing.Size(132, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","224","cboCompleted","Size","new System.Drawing.Size(26, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","257","cboDivision","Size","new System.Drawing.Size(141, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","274","layoutControlGroup2","Size","new System.Drawing.Size(1093, 48)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","282","emptySpaceItem1","Size","new System.Drawing.Size(110, 49)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","287","layoutControlItem2","Control","this.cboCompleted"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","290","layoutControlItem2","Size","new System.Drawing.Size(94, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","291","layoutControlItem2","Text","""Completed"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","300","layoutControlItem3","Control","this.clbPlant"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","305","layoutControlItem3","Size","new System.Drawing.Size(200, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","307","layoutControlItem3","Text","""Plant"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","314","layoutControlItem9","Control","this.cboPlanGroup"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","319","layoutControlItem9","Size","new System.Drawing.Size(200, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","321","layoutControlItem9","Text","""Plan Group"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","328","layoutControlItem6","Control","this.dCalendar"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","333","layoutControlItem6","Size","new System.Drawing.Size(280, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","335","layoutControlItem6","Text","""Period*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","342","Division","Control","this.cboDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","346","Division","Size","new System.Drawing.Size(189, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","354","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","359","spdMain","Size","new System.Drawing.Size(1093, 531)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","411","this","Text","""SCP0124_PlanGroupDashboard"""
```

### FILE grid_effective.csv (13 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"Plan Group Dashboard","META+코드연결","COMPLETED_YN","Completed","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plan Group Dashboard","META+코드연결","DIVISION_ID","Div.","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plan Group Dashboard","META+코드연결","FP_TARGET_YN","FP Target Y/N","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plan Group Dashboard","META+코드연결","LAST_UPDATE_DATE","Update time","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plan Group Dashboard","META+코드연결","LAST_UPDATED_BY","Update User","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plan Group Dashboard","META+코드연결","OPMZ_ACTV_CD","Actv CD","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plan Group Dashboard","META+코드연결","OPMZ_ACTV_NAME","Progress Status","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plan Group Dashboard","META+코드연결","OPMZ_PLAN_GR_ID","Plan Group ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plan Group Dashboard","META+코드연결","OPMZ_PLAN_GR_NAME","Plan Group","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plan Group Dashboard","META+코드연결","OPMZ_PLAN_ID","Plan ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plan Group Dashboard","META+코드연결","OPMZ_PRS_CD","Process CD","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plan Group Dashboard","META+코드연결","OWNER","Owner","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plan Group Dashboard","META+코드연결","PLAN_START_YYYYMMDD","Plan Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
```

### FILE grid_code.csv (13 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.cs","SCP0124_PlanGroupDashboard","CreateSpread","240","Plan Group Dashboard","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Plan Group Dashboard ¦ Plan Group Dashboard ¦ 1 ¦ 1 ¦ 30","","","spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 1 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.cs","SCP0124_PlanGroupDashboard","CreateSpread","241","Plan Group Dashboard","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?spdMain.ActiveSheetIndex}","","","spdMain.Name ¦ spdMain.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.cs","SCP0124_PlanGroupDashboard","CreateSpread","243","Plan Group Dashboard","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.cs","SCP0124_PlanGroupDashboard","InitSpread","252","0","SHEET","ChangeSheet","EXPR","","","","0","","","0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.cs","SCP0124_PlanGroupDashboard","InitSpread","253","Plan Group Dashboard","SHEET","ChangeActiveSheet","HARDCODED","","","","Plan Group Dashboard","sSheetName","","SpdSheet.shtMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.cs","SCP0124_PlanGroupDashboard","SetSpreadInit","260","0","SHEET","ChangeSheet","EXPR","","","","0","","if(sheetName.Equals(""Plan Group Dashboard""))","0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.cs","SCP0124_PlanGroupDashboard","SetSpreadInit","261","0","SHEET","InitSheet","EXPR","","","","0","","if(sheetName.Equals(""Plan Group Dashboard""))","0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.cs","SCP0124_PlanGroupDashboard","SetSpreadInit","264","0","META_BUILD","SetSheetHeaderColumnSCP","EXPR","","","","{p:siObj} ¦ 1 ¦ {?false} ¦ ","siObj,iColumnHeaderRowCount,chkAll,datePreColumnName","","siObj ¦ 1 ¦ false ¦ """""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.cs","SCP0124_PlanGroupDashboard","FindData_Main","299","Plan Group Dashboard","SHEET","ChangeSheet","HARDCODED","","","","Plan Group Dashboard","","","SpdSheet.shtMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","376","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","377","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","378","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.Designer.cs","SCP0124_PlanGroupDashboard","InitializeComponent","379","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (0 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
```

### FILE commented_calls.csv (0 rows)
```csv
"variant","file","line","kind","candidate","key","status"
```

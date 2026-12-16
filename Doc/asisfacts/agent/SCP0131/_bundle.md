# SCP0131 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.
> ⚠ .sln 미등록 전용 프로젝트(current 로 취급 · files.csv sln_registered=N): 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.csproj

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.csproj | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\Properties\Resources.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.csproj | 64 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\Properties\Settings.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.csproj | 27 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.csproj | 1075 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.csproj | 699 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| button:FindButton | FindButton > FindData_Main | 434 | SCP.SCP0131_GET_SALES_SITE_PRIORITY | MATCH | SP SCP0131_GET_SALES_SITE_PRIORITY |
| button:SaveButton | SaveButton > SaveData > GetSearchInfo | 199 | SCP.SCP0128_GET_SEARCH_INFO | MATCH | SP SCP0128_GET_SEARCH_INFO |
| button:SaveButton | SaveButton > SaveData > FindData_Main | 434 | SCP.SCP0131_GET_SALES_SITE_PRIORITY | MATCH | SP SCP0131_GET_SALES_SITE_PRIORITY |
| button:SaveButton | SaveButton > SaveData | 743 | SCP.SCP0131_SAVE_SALES_SITE_PRIORITY | MATCH | SP SCP0131_SAVE_SALES_SITE_PRIORITY |
| event:this.Load | Form_Load > InitControls | 170 | biz:CommonData.YesOrNo | BIZ_MATCH |  |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| biz:CommonData.YesOrNo | BIZ_MATCH | 1 |  |  |  |
| SCP.SCP0128_GET_SEARCH_INFO | MATCH | 1 | SP SCP0128_GET_SEARCH_INFO | EXEC:SCP0128_GET_SEARCH_INFO, SELECT:SCP_OPMZ_PLAN_GR_M, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_MST_ITEM_SN, REF:STRING_SPLIT, SELECT:SCP_OPMZ_VIRTUAL_BOM |  |
| SCP.SCP0131_GET_SALES_SITE_PRIORITY | MATCH | 1 | SP SCP0131_GET_SALES_SITE_PRIORITY | EXEC:SCP0131_GET_SALES_SITE_PRIORITY, SELECT:SCP_OPMZ_SALES_SITE_PRIORITY, REF:STRING_SPLIT |  |
| SCP.SCP0131_SAVE_SALES_SITE_PRIORITY | MATCH | 1 | SP SCP0131_SAVE_SALES_SITE_PRIORITY | EXEC:SCP0131_SAVE_SALES_SITE_PRIORITY, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_OPMZ_SALES_SITE_PRIORITY, INSERT:SCP_OPMZ_SALES_SITE_PRIORITY, UPDATE:SCP_OPMZ_SALES_SITE_PRIORITY, DELETE:SCP_OPMZ_SALES_SITE_PRIORITY, INSERT:SCM_SYS_LOG_BATCH |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| SpdMain_ClipboardPasted | dtPlanGroup.Select().Where(c => c["NAME"].ToString() == siMain.ActiveSheet.Cells[iRow, iCol].Text).FirstOrDefault() | CODE |
| SpdMain_ClipboardPasted | c | NAME |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| DataBind | InitControls:170 | UsrComboBox.DataBind | CODE, NAME |
| GetCheckedListValue | RefreshPlanGroupByDivision:249, RefreshSiteByDivision:256, FindData_Main:409, FindData_Main:410, FindData_Main:417, Insert_Row:512, SaveData:687, spdMain_CellClick:872 | CString.GetCheckedListValue | CODE |
| SetSheetHeaderColumnSCP | InitSpread:315 | SpreadInfo.SetSheetHeaderColumnSCP | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |
| SaveData | SaveButton:384 | PersonalSettingPopup.SaveData | DefaultGroupID, Default_GroupID, Language, TimeZone, USER_ID |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this | Load | Form_Load | .ctor:126 |
| this.spdMain | TopChange | SpdMain_TopChange | InitEvent:321 |
| this.spdMain | CellClick | spdMain_CellClick | InitEvent:322 |
| this.spdMain | CellDoubleClick | SpdMain_CellDoubleClick | InitEvent:323 |
| this.spdMain | ClipboardPasted | SpdMain_ClipboardPasted | InitEvent:324 |
| this.btnItemId | Click | btnItemId_Click | InitEvent:326 |
| cboDivision | SelectedIndexChanged | ClbDivision_SelectedIndexChanged | InitEvent:328 |

## 6. 컨트롤 (27개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 7 | lblCombo1, lblItemId, lblItemIdButton, lblValid, lblPeriod, lblPlanGroup, lblSite |
| EmptySpaceItem | 6 | emptySpaceItem1, emptySpaceItem6, emptySpaceItem3, emptySpaceItem2, emptySpaceItem4, emptySpaceItem5 |
| UsrLayoutControl | 2 | usrLayoutControl1, usrLayoutControl2 |
| LayoutControlGroup | 2 | layoutControlGroup1, layoutControlGroup2 |
| UsrCheckedList | 2 | clbPlanGroup, clbSite |
| UsrConditionPanel | 1 | pnlCondition |
| UsrCombo | 1 | cboDivision |
| UsrMultiLineEditor | 1 | txtItemId |
| UsrButton | 1 | btnItemId |
| UsrComboBox | 1 | cboValid |
| UsrDateRangePicker3 | 1 | dCalendar |
| FpSpread | 1 | spdMain |
| SheetView | 1 | spdMain_Sheet1 |

## 7. 확인 필요 (0건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 12 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_ADM_LOOKUP_MASTER_DETAIL_H | 3 | dbmeta_dbo_SCM_ADM_LOOKUP_MASTER_DETAIL_H.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 14 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.TB_FX_GroupMenuAuth | 3 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| dbo.TB_FX_MenuItemInfo | 1 | dbmeta_dbo_TB_FX_MenuItemInfo.csv |
| dbo.TB_FX_ProgramInfo | 1 | dbmeta_dbo_TB_FX_ProgramInfo.csv |
| dbo.TB_FX_SearchCondition | 4 | dbmeta_dbo_TB_FX_SearchCondition.csv |

## 9. 주석/비활성 처리된 호출 (0건, 활성 집계 제외)
| 줄 | 값 | 상태 |
|---:|---|---|

## 10. Division별 Grid 정의 (메타 규칙 전개, 상세 grid_rule.csv)
규칙: DIVISION_ID 빈값=전체 / VISIBLE_FLAG·VALID_YN='Y' / USER_SELECTABLE_FLAG='N'=필수 / DEFAULT_FLAG='Y'=기본 / 그 외=선택. 셀 값은 `필수+기본/선택` 컬럼 수.

| 테이블 | 프로그램 | 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCM_MST_SHEET_COLUMNS | SCP0131 | Sales Site Priority | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 |

실제 SP 실행 결과와 매칭되는 시트가 없습니다 (grid 단계 미실행 또는 시트명 불일치).

## 11. 코드로 정의된 Grid — 구성 방식: **META(프레임워크) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: Sales Site Priority
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumnSCP@InitSpread:315

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| InitializeComponent |  | 492 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 493 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 494 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 495 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Sales Site Priority | META+코드연결 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (4 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.cs","SCP0131_SalesSitePriority","InitControls","170","derived","biz","CommonData.YesOrNo","biz:CommonData.YesOrNo","BIZ_MATCH","","","UsrComboBox.DataBind[case Type.YesOrNo:Type.YesOrNo] > Data.Common[case param:Type.YesOrNo] > Data.CallBizData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.cs","SCP0131_SalesSitePriority","GetSearchInfo","199","ctor","fox","SCP.SCP0128_GET_SEARCH_INFO","SCP.SCP0128_GET_SEARCH_INFO","MATCH","SP SCP0128_GET_SEARCH_INFO","EXEC:SCP0128_GET_SEARCH_INFO, SELECT:SCP_OPMZ_PLAN_GR_M, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_MST_ITEM_SN, REF:STRING_SPLIT, SELECT:SCP_OPMZ_VIRTUAL_BOM","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.cs","SCP0131_SalesSitePriority","FindData_Main","434","ctor","fox","SCP.SCP0131_GET_SALES_SITE_PRIORITY","SCP.SCP0131_GET_SALES_SITE_PRIORITY","MATCH","SP SCP0131_GET_SALES_SITE_PRIORITY","EXEC:SCP0131_GET_SALES_SITE_PRIORITY, SELECT:SCP_OPMZ_SALES_SITE_PRIORITY, REF:STRING_SPLIT","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.cs","SCP0131_SalesSitePriority","SaveData","743","ctor","fox","SCP.SCP0131_SAVE_SALES_SITE_PRIORITY","SCP.SCP0131_SAVE_SALES_SITE_PRIORITY","MATCH","SP SCP0131_SAVE_SALES_SITE_PRIORITY","EXEC:SCP0131_SAVE_SALES_SITE_PRIORITY, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_OPMZ_SALES_SITE_PRIORITY, INSERT:SCP_OPMZ_SALES_SITE_PRIORITY, UPDATE:SCP_OPMZ_SALES_SITE_PRIORITY, DELETE:SCP_OPMZ_SALES_SITE_PRIORITY, INSERT:SCM_SYS_LOG_BATCH","",""
```

### FILE flow.csv (5 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.cs","SCP0131_SalesSitePriority","event","this.Load","Form_Load > InitControls","InitControls","170","biz:CommonData.YesOrNo","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.cs","SCP0131_SalesSitePriority","button","FindButton","FindButton > FindData_Main","FindData_Main","434","SCP.SCP0131_GET_SALES_SITE_PRIORITY","MATCH","SP SCP0131_GET_SALES_SITE_PRIORITY","EXEC:SCP0131_GET_SALES_SITE_PRIORITY, SELECT:SCP_OPMZ_SALES_SITE_PRIORITY, REF:STRING_SPLIT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.cs","SCP0131_SalesSitePriority","button","SaveButton","SaveButton > SaveData","SaveData","743","SCP.SCP0131_SAVE_SALES_SITE_PRIORITY","MATCH","SP SCP0131_SAVE_SALES_SITE_PRIORITY","EXEC:SCP0131_SAVE_SALES_SITE_PRIORITY, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_OPMZ_SALES_SITE_PRIORITY, INSERT:SCP_OPMZ_SALES_SITE_PRIORITY, UPDATE:SCP_OPMZ_SALES_SITE_PRIORITY, DELETE:SCP_OPMZ_SALES_SITE_PRIORITY, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.cs","SCP0131_SalesSitePriority","button","SaveButton","SaveButton > SaveData > FindData_Main","FindData_Main","434","SCP.SCP0131_GET_SALES_SITE_PRIORITY","MATCH","SP SCP0131_GET_SALES_SITE_PRIORITY","EXEC:SCP0131_GET_SALES_SITE_PRIORITY, SELECT:SCP_OPMZ_SALES_SITE_PRIORITY, REF:STRING_SPLIT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.cs","SCP0131_SalesSitePriority","button","SaveButton","SaveButton > SaveData > GetSearchInfo","GetSearchInfo","199","SCP.SCP0128_GET_SEARCH_INFO","MATCH","SP SCP0128_GET_SEARCH_INFO","EXEC:SCP0128_GET_SEARCH_INFO, SELECT:SCP_OPMZ_PLAN_GR_M, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_MST_ITEM_SN, REF:STRING_SPLIT, SELECT:SCP_OPMZ_VIRTUAL_BOM"
```

### FILE events.csv (7 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.cs","SCP0131_SalesSitePriority",".ctor","126","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.cs","SCP0131_SalesSitePriority","InitEvent","321","this.spdMain","TopChange","SpdMain_TopChange","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.cs","SCP0131_SalesSitePriority","InitEvent","322","this.spdMain","CellClick","spdMain_CellClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.cs","SCP0131_SalesSitePriority","InitEvent","323","this.spdMain","CellDoubleClick","SpdMain_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.cs","SCP0131_SalesSitePriority","InitEvent","324","this.spdMain","ClipboardPasted","SpdMain_ClipboardPasted","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.cs","SCP0131_SalesSitePriority","InitEvent","326","this.btnItemId","Click","btnItemId_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.cs","SCP0131_SalesSitePriority","InitEvent","328","cboDivision","SelectedIndexChanged","ClbDivision_SelectedIndexChanged","+="
```

### FILE controls.csv (27 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","usrLayoutControl1","GSCM.Windows.Forms.Controls.UsrLayoutControl","","32"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","layoutControlGroup1","DevExpress.XtraLayout.LayoutControlGroup","","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","pnlCondition","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","pnlCondition","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","cboDivision","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","txtItemId","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","btnItemId","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","cboValid","GSCM.Windows.Forms.Controls.UsrComboBox","usrLayoutControl2","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","dCalendar","GSCM.Windows.Forms.Controls.UsrDateRangePicker3","usrLayoutControl2","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","lblCombo1","DevExpress.XtraLayout.LayoutControlItem","","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","emptySpaceItem6","DevExpress.XtraLayout.EmptySpaceItem","","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","emptySpaceItem3","DevExpress.XtraLayout.EmptySpaceItem","","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","lblItemId","DevExpress.XtraLayout.LayoutControlItem","","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","lblItemIdButton","DevExpress.XtraLayout.LayoutControlItem","","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","lblValid","DevExpress.XtraLayout.LayoutControlItem","","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","emptySpaceItem2","DevExpress.XtraLayout.EmptySpaceItem","","49"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","lblPeriod","DevExpress.XtraLayout.LayoutControlItem","","50"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","emptySpaceItem4","DevExpress.XtraLayout.EmptySpaceItem","","51"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","emptySpaceItem5","DevExpress.XtraLayout.EmptySpaceItem","","52"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","spdMain","FarPoint.Win.Spread.FpSpread","this","53"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","54"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","clbPlanGroup","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","55"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","lblPlanGroup","DevExpress.XtraLayout.LayoutControlItem","","56"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","clbSite","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","57"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","lblSite","DevExpress.XtraLayout.LayoutControlItem","","58"
```

### FILE props.csv (52 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","89","usrLayoutControl1","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","93","usrLayoutControl1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","102","layoutControlGroup1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","107","pnlCondition","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","110","pnlCondition","Size","new System.Drawing.Size(1377, 43)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","112","pnlCondition","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","124","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","128","usrLayoutControl2","Size","new System.Drawing.Size(1377, 43)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","130","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","162","cboDivision","Size","new System.Drawing.Size(211, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","196","txtItemId","Size","new System.Drawing.Size(199, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","229","btnItemId","Size","new System.Drawing.Size(35, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","243","cboValid","Size","new System.Drawing.Size(113, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","285","dCalendar","Size","new System.Drawing.Size(210, 22)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","316","layoutControlGroup2","Size","new System.Drawing.Size(1509, 49)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","324","emptySpaceItem1","Size","new System.Drawing.Size(10, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","329","lblCombo1","Control","this.cboDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","335","lblCombo1","Size","new System.Drawing.Size(250, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","337","lblCombo1","Text","""Division*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","351","emptySpaceItem6","Size","new System.Drawing.Size(10, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","363","emptySpaceItem3","Size","new System.Drawing.Size(10, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","365","emptySpaceItem3","Text","""emptySpaceItem2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","370","lblItemId","Control","this.txtItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","376","lblItemId","Size","new System.Drawing.Size(240, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","378","lblItemId","Text","""Model"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","385","lblItemIdButton","Control","this.btnItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","391","lblItemIdButton","Size","new System.Drawing.Size(39, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","393","lblItemIdButton","Text","""layoutControlItem1"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","399","lblValid","Control","this.cboValid"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","406","lblValid","Size","new System.Drawing.Size(150, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","408","lblValid","Text","""Valid"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","421","emptySpaceItem2","Size","new System.Drawing.Size(10, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","423","emptySpaceItem2","Text","""emptySpaceItem6"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","428","lblPeriod","Control","this.dCalendar"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","434","lblPeriod","Size","new System.Drawing.Size(260, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","436","lblPeriod","Text","""Period*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","449","emptySpaceItem4","Size","new System.Drawing.Size(10, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","451","emptySpaceItem4","Text","""emptySpaceItem2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","462","emptySpaceItem5","Size","new System.Drawing.Size(10, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","464","emptySpaceItem5","Text","""emptySpaceItem2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","470","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","475","spdMain","Size","new System.Drawing.Size(1377, 531)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","550","clbPlanGroup","Size","new System.Drawing.Size(181, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","559","lblPlanGroup","Control","this.clbPlanGroup"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","565","lblPlanGroup","Size","new System.Drawing.Size(250, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","567","lblPlanGroup","Text","""Plan Group"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","604","clbSite","Size","new System.Drawing.Size(184, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","613","lblSite","Control","this.clbSite"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","619","lblSite","Size","new System.Drawing.Size(240, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","621","lblSite","Text","""SCM Site"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","635","this","Text","""SCP0131_SalesSitePriority"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.cs","SCP0131_SalesSitePriority","btnItemId_Click","969","txtItemId","Text","itemId"
```

### FILE grid_effective.csv (14 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"Sales Site Priority","META+코드연결","CREATED_BY","Create By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Sales Site Priority","META+코드연결","CREATION_DATE","Creation Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Sales Site Priority","META+코드연결","DIVISION_ID","Division*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Sales Site Priority","META+코드연결","FROM_YYYYMMDD","Valid From*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Sales Site Priority","META+코드연결","ITEM_ID","Model*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Sales Site Priority","META+코드연결","LAST_UPDATE_DATE","Last Update Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Sales Site Priority","META+코드연결","LAST_UPDATED_BY","Last Update By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Sales Site Priority","META+코드연결","OPMZ_PLAN_GR_ID","Plan Group*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Sales Site Priority","META+코드연결","PRE_KEY_VALUES","PRE_KEY_VALUES","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Sales Site Priority","META+코드연결","PRIO_RANK","Priority*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Sales Site Priority","META+코드연결","SCM_SITE_ID","SCM site*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Sales Site Priority","META+코드연결","TO_YYYYMMDD","Valid To*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Sales Site Priority","META+코드연결","VALID_YN","Valid","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Sales Site Priority","META+코드연결","VALUE_DESCRIPTION","Description","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
```

### FILE grid_code.csv (11 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.cs","SCP0131_SalesSitePriority","CreateSpread","290","Sales Site Priority","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Sales Site Priority ¦ Sales Site Priority ¦ 1 ¦ 1 ¦ 35","","","spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 1 ¦ 1 ¦ 35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.cs","SCP0131_SalesSitePriority","CreateSpread","291","Sales Site Priority","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?spdMain.ActiveSheetIndex}","","","spdMain.Name ¦ spdMain.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.cs","SCP0131_SalesSitePriority","CreateSpread","292","Sales Site Priority","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.cs","SCP0131_SalesSitePriority","InitSpread","303","Sales Site Priority","SHEET","InitSheet","HARDCODED","","","","Sales Site Priority","","","SpdSheet.shtMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.cs","SCP0131_SalesSitePriority","InitSpread","315","Sales Site Priority","META_BUILD","SetSheetHeaderColumnSCP","EXPR","","","","{?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} ¦ 1 ¦ {?false} ¦ ","siObj,iColumnHeaderRowCount,chkAll,datePreColumnName","","siMain ¦ 1 ¦ false ¦ """""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.cs","SCP0131_SalesSitePriority","EditButton","373","","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?spdMain.ActiveSheetIndex}","","if(spdMain != null)","spdMain.Name ¦ spdMain.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.cs","SCP0131_SalesSitePriority","FindData_Main","407","Sales Site Priority","SHEET","ChangeSheet","HARDCODED","","","","Sales Site Priority","","","SpdSheet.shtMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","492","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","493","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","494","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.Designer.cs","SCP0131_SalesSitePriority","InitializeComponent","495","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (2 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.cs","SCP0131_SalesSitePriority","SpdMain_ClipboardPasted","1062","dtPlanGroup.Select().Where(c => c[""NAME""].ToString() == siMain.ActiveSheet.Cells[iRow, iCol].Text).FirstOrDefault()","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.cs","SCP0131_SalesSitePriority","SpdMain_ClipboardPasted","1062","c","NAME","[]"
```

### FILE commented_calls.csv (0 rows)
```csv
"variant","file","line","kind","candidate","key","status"
```

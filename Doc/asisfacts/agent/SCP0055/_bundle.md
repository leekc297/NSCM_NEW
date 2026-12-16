# SCP0055 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.csproj | 34 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.csproj | 1516 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.csproj | 1448 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| button:FindButton | FindButton > FindData_Main > RefreshGrid | 779 | SCP.SCP0055_GET_SHIPMENT_ALLO_PLAN | MATCH | SP SCP0055_GET_SHIPMENT_ALLO_PLAN |
| button:FindButton | FindButton > FindData_Main > RefreshNote | 1049 | SCP.SCP0055_GET_SHIPMENT_ALLO_NOTE | MATCH | SP SCP0055_GET_SHIPMENT_ALLO_NOTE |
| button:SaveButton | SaveButton > SaveData_Main > FindData_Main > RefreshGrid | 779 | SCP.SCP0055_GET_SHIPMENT_ALLO_PLAN | MATCH | SP SCP0055_GET_SHIPMENT_ALLO_PLAN |
| button:SaveButton | SaveButton > SaveData_Main > FindData_Main > RefreshNote | 1049 | SCP.SCP0055_GET_SHIPMENT_ALLO_NOTE | MATCH | SP SCP0055_GET_SHIPMENT_ALLO_NOTE |
| button:SaveButton | SaveButton > SaveData_Main | 1274 | SCP.SCP0055_SAVE_SHIPMENT_ALLO_PLAN | MATCH | SP SCP0055_SAVE_SHIPMENT_ALLO_PLAN |
| event:this.Load | Form_Load > InitControls | 154 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| event:this.Load | Form_Load > InitControls > GetBucketType | 271 | DM.DM0003_GET_BUCKET_TYPE_CODE | MATCH | SP DM0003_GET_BUCKET_TYPE_CODE |
| unreached:(진입점 미연결) | SCM_SYS_LOG_BATCH | 1431 | SCP.PR_SCM_SYS_LOG_BATCH | MATCH | SP PR_SCM_SYS_LOG_BATCH |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH | 1 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER, UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |
| DM.DM0003_GET_BUCKET_TYPE_CODE | MATCH | 1 | SP DM0003_GET_BUCKET_TYPE_CODE | EXEC:DM0003_GET_BUCKET_TYPE_CODE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |  |
| SCP.PR_SCM_SYS_LOG_BATCH | MATCH | 1 | SP PR_SCM_SYS_LOG_BATCH | EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:SCM_SYS_LOG_BATCH |  |
| SCP.SCP0055_GET_SHIPMENT_ALLO_NOTE | MATCH | 1 | SP SCP0055_GET_SHIPMENT_ALLO_NOTE | EXEC:SCP0055_GET_SHIPMENT_ALLO_NOTE, SELECT:SCM_SHIP_ALLO_REPORT |  |
| SCP.SCP0055_GET_SHIPMENT_ALLO_PLAN | MATCH | 1 | SP SCP0055_GET_SHIPMENT_ALLO_PLAN | EXEC:SCP0055_GET_SHIPMENT_ALLO_PLAN, SELECT:SCM_SYS_CALENDAR_M, REF:STRING_SPLIT, SELECT:TEMP_PLAN, SELECT:SCP_PLAN_VERSION_V, INSERT:#TMP_SCP0055_PLAN_FG, SELECT:SCM_MST_SITE, SELECT:SCM_MST_ITEM_SN, SELECT:SCP_ANL_SHIPMENT_PLAN_FG, SELECT:SCP_MST_FINAL_ITEM, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_SSO_USER_INFO, SELECT:SCM_MST_SSO_DEPT_INFO, INSERT:#TMP_SCP0055_PLAN_SEMI, SELECT:SCP_ANL_SHIPMENT_PLAN_SEMI, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#TMP_SCP0055_PLAN, SELECT:#TMP_SCP0055_PLAN_FG, SELECT:#TMP_SCP0055_PLAN_SEMI, INSERT:#TMP_SCP0055_PLAN_TOTAL, SELECT:#TMP_SCP0055_PLAN, SELECT:#TMP_SCP0055_PLAN_TOTAL, INSERT:#TMP_SCP0055_RESULT1, SELECT:SCM_DNM_EXFACTORY_RESULT, SELECT:SSP_ANL_SHIP_CONFIRM, INSERT:#TMP_SCP0055_RESULT2, INSERT:#TMP_SCP0055_RESULT11, SELECT:#TMP_SCP0055_RESULT1, INSERT:#TMP_SCP0055_RESULT22, SELECT:#TMP_SCP0055_RESULT2, INSERT:#TMP_SCP0055_RESULT3, SELECT:#TMP_SCP0055_RESULT11, SELECT:#TMP_SCP0055_RESULT22, INSERT:#TMP_SCP0055_PLAN_RESULT, SELECT:#TMP_SCP0055_RESULT3, SELECT:#TMP_SCP0055_PLAN_RESULT |  |
| SCP.SCP0055_SAVE_SHIPMENT_ALLO_PLAN | MATCH | 1 | SP SCP0055_SAVE_SHIPMENT_ALLO_PLAN | EXEC:SCP0055_SAVE_SHIPMENT_ALLO_PLAN, UPDATE:SCM_SHIP_ALLO_REPORT, INSERT:SCM_SHIP_ALLO_REPORT |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| RefreshGrid | row | SITE_NAME, SITE_ID, EXTRA_SPEC, NICK_NAME, DEPT_ID, DEPT_NAME, YYYYMMDD, QTY |
| RefreshTeam | UserInfoContext.Current | NowGroupID |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| SetSheetHeaderColumn | InitSpreadDateColumn:188, SetSpreadInit:401 | SpreadInfo.SetSheetHeaderColumn | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |
| GetCheckedListValue | RefreshOperationGroup:279, RefreshFromSite:295, RefreshFromSite:296, RefreshTeam:325, RefreshGapDate:337, RefreshPlanDate:346, CboPlanDate_SelectedIndexChanged:470, CboPlanType_SelectedIndexChanged:474 | CString.GetCheckedListValue | CODE |
| InitSpreadDateColumn | FindData_Main:579, FindData_Main:582 | SpreadInfo.InitSpreadDateColumn | COLUMN_LABEL_NAME, COLUMN_NAME, DAY_CODE, LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME |
| OnShown | OnShown:1458 | BaseForm.OnShown | NowGroupID, USER_ID |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this.clbTeam | SelectedIndexChanged | clbTeam_SelectedIndexChanged | InitializeComponent:536 |
| this | Load | Form_Load | .ctor:123 |
| this.btnModel_ID | Click | btnModel_ID_Click | InitEvent:408 |
| this.btnNickName | Click | btnNickName_Click | InitEvent:409 |
| this.spdMain | CellDoubleClick | SpdMain_CellDoubleClick | InitEvent:410 |
| this.cboBucketType | SelectedIndexChanged | cboBucketType_SelectedIndexChanged | InitEvent:411 |
| this.cboPlanDate | SelectedIndexChanged | cboPlanDate_SelectedIndexChanged | InitEvent:412 |
| cboDivision | SelectedIndexChanged | CboDivision_SelectedIndexChanged | InitEvent:414 |
| cboOperationGroup | SelectedIndexChanged | CboBizType_SelectedIndexChanged | InitEvent:415 |
| cboPlanDate | SelectedIndexChanged | CboPlanDate_SelectedIndexChanged | InitEvent:416 |

## 6. 컨트롤 (59개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 17 | lblCombo, lblCombo1, lblItemId, PlanDate, layoutControlItem4, lblBucket, layoutControlItem2, layoutControlItem8, layoutControlItem12, layoutControlItem3, layoutControlItem1, layoutControlItem5, layoutControlItem7, layoutControlItem6, layoutControlItem10 … |
| EmptySpaceItem | 14 | emptySpaceItem4, emptySpaceItem8, emptySpaceItem9, emptySpaceItem2, emptySpaceItem1, emptySpaceItem10, emptySpaceItem11, emptySpaceItem15, emptySpaceItem16, emptySpaceItem5, emptySpaceItem3, emptySpaceItem6, emptySpaceItem7, emptySpaceItem13 |
| UsrCombo | 6 | cboGapDate, cboCellTypeGr, cboOperationGroup, cboPlanDate, cboDivision, cboBucketType |
| UsrButton | 3 | usrButton1, btnModel_ID, btnNickName |
| UsrLabel | 2 | ulPlanType_Seq2, ulPlanType_Seq1 |
| UsrMonthPicker | 2 | umpMonthTo, umpMonthFrom |
| UsrMultiLineEditor | 2 | txtNickName, txtModel_ID |
| UsrCheckedList2 | 2 | clbFromSite, clbTeam |
| FpSpread | 2 | spdMain, spdGap |
| SheetView | 2 | spdMain_Sheet1, spdGap_Sheet1 |
| TabPage | 2 | tabPage1, tabPage2 |
| UsrConditionPanel | 1 | usrConditionPanel1 |
| UsrLayoutControl | 1 | usrLayoutControl2 |
| LayoutControlGroup | 1 | layoutControlGroup2 |
| TabControl | 1 | tabControl1 |
| UsrCheckBox | 1 | chkFCST |

## 7. 확인 필요 (0건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 22 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 6 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.TB_FX_Favorite | 36 | dbmeta_dbo_TB_FX_Favorite.csv |
| dbo.TB_FX_GroupMenuAuth | 11 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| dbo.TB_FX_MenuItemInfo | 1 | dbmeta_dbo_TB_FX_MenuItemInfo.csv |
| dbo.TB_FX_ProgramInfo | 1 | dbmeta_dbo_TB_FX_ProgramInfo.csv |
| dbo.TB_FX_SearchCondition | 190 | dbmeta_dbo_TB_FX_SearchCondition.csv |

## 9. 주석/비활성 처리된 호출 (0건, 활성 집계 제외)
| 줄 | 값 | 상태 |
|---:|---|---|

## 10. Division별 Grid 정의 (메타 규칙 전개, 상세 grid_rule.csv)
규칙: DIVISION_ID 빈값=전체 / VISIBLE_FLAG·VALID_YN='Y' / USER_SELECTABLE_FLAG='N'=필수 / DEFAULT_FLAG='Y'=기본 / 그 외=선택. 셀 값은 `필수+기본/선택` 컬럼 수.

| 테이블 | 프로그램 | 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCM_MST_SHEET_COLUMNS | SCP0055 | Shipment(Allo) Report | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 |

실제 SP 실행 결과와 매칭되는 시트가 없습니다 (grid 단계 미실행 또는 시트명 불일치).

## 11. 코드로 정의된 Grid — 구성 방식: **HYBRID: META(프레임워크) + DB루프(코드) + HARDCODED (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: Shipment(Allo) Report
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumn@InitSpreadDateColumn:188, SetSheetHeaderColumn@SetSpreadInit:401
- 화면이 직접 정의한 Grid 메서드(프레임워크와 이름만 같음, 내부 코드가 위 표에 전개됨): InitSpreadDateColumn, SetSpreadColumn

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| InitSpreadDateColumn |  | 200 | 식 | AddNumColumn | {?dtCurrent.ToString("yy/MM")} | {?dtCurrent.ToString("yyMM")} | while(dtCurrent <= dtTo) ⟫ if((dtCurrent.Year < dtBase.Year) \|\| ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month < dtBase.Month))) |
| InitSpreadDateColumn |  | 203 | 표시/라벨 변경 | SetColumnHeader | 0 |  | while(dtCurrent <= dtTo) ⟫ if((dtCurrent.Year < dtBase.Year) \|\| ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month < dtBase.Month))) |
| InitSpreadDateColumn |  | 204 | 표시/라벨 변경 | SetColumnHeader | 1 |  | while(dtCurrent <= dtTo) ⟫ if((dtCurrent.Year < dtBase.Year) \|\| ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month < dtBase.Month))) |
| InitSpreadDateColumn |  | 209 | 식 | AddNumColumn | {?dtCurrent.ToString("yy/MM")} | {?dtCurrent.ToString("yyMM")} | while(dtCurrent <= dtTo) ⟫ else!((dtCurrent.Year < dtBase.Year) \|\| ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month < dtBase.Month))) ⟫ if((dtCurrent.Year > dtBase.Year) \|\| ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month > dtBase.Month))) |
| InitSpreadDateColumn |  | 212 | 표시/라벨 변경 | SetColumnHeader | 0 |  | while(dtCurrent <= dtTo) ⟫ else!((dtCurrent.Year < dtBase.Year) \|\| ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month < dtBase.Month))) ⟫ if((dtCurrent.Year > dtBase.Year) \|\| ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month > dtBase.Month))) |
| InitSpreadDateColumn |  | 213 | 표시/라벨 변경 | SetColumnHeader | 1 |  | while(dtCurrent <= dtTo) ⟫ else!((dtCurrent.Year < dtBase.Year) \|\| ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month < dtBase.Month))) ⟫ if((dtCurrent.Year > dtBase.Year) \|\| ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month > dtBase.Month))) |
| InitSpreadDateColumn |  | 218 | 식 | AddNumColumn | {?dtCurrent.ToString("yy/MM")} | {?dtCurrent.ToString("yyMM")} | while(dtCurrent <= dtTo) ⟫ else!((dtCurrent.Year < dtBase.Year) \|\| ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month < dtBase.Month))) ⟫ else!((dtCurrent.Year > dtBase.Year) \|\| ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month > dtBase.Month))) |
| InitSpreadDateColumn |  | 221 | 표시/라벨 변경 | SetColumnHeader | 0 |  | while(dtCurrent <= dtTo) ⟫ else!((dtCurrent.Year < dtBase.Year) \|\| ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month < dtBase.Month))) ⟫ else!((dtCurrent.Year > dtBase.Year) \|\| ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month > dtBase.Month))) |
| InitSpreadDateColumn |  | 222 | 표시/라벨 변경 | SetColumnHeader | 1 |  | while(dtCurrent <= dtTo) ⟫ else!((dtCurrent.Year < dtBase.Year) \|\| ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month < dtBase.Month))) ⟫ else!((dtCurrent.Year > dtBase.Year) \|\| ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month > dtBase.Month))) |
| InitSpreadDateColumn |  | 225 | 식 | AddNumColumn | {?dtCurrent.ToString("yy/MM")} | {?dtCurrent.ToString("yyMM")} | while(dtCurrent <= dtTo) ⟫ else!((dtCurrent.Year < dtBase.Year) \|\| ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month < dtBase.Month))) ⟫ else!((dtCurrent.Year > dtBase.Year) \|\| ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month > dtBase.Month))) |
| InitSpreadDateColumn |  | 228 | 표시/라벨 변경 | SetColumnHeader | 0 |  | while(dtCurrent <= dtTo) ⟫ else!((dtCurrent.Year < dtBase.Year) \|\| ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month < dtBase.Month))) ⟫ else!((dtCurrent.Year > dtBase.Year) \|\| ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month > dtBase.Month))) |
| InitSpreadDateColumn |  | 229 | 표시/라벨 변경 | SetColumnHeader | 1 |  | while(dtCurrent <= dtTo) ⟫ else!((dtCurrent.Year < dtBase.Year) \|\| ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month < dtBase.Month))) ⟫ else!((dtCurrent.Year > dtBase.Year) \|\| ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month > dtBase.Month))) |
| InitSpreadDateColumn |  | 232 | 식 | AddNumColumn | {?dtCurrent.ToString("yy/MM")} | {?dtCurrent.ToString("yyMM")} | while(dtCurrent <= dtTo) ⟫ else!((dtCurrent.Year < dtBase.Year) \|\| ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month < dtBase.Month))) ⟫ else!((dtCurrent.Year > dtBase.Year) \|\| ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month > dtBase.Month))) |
| InitSpreadDateColumn |  | 235 | 표시/라벨 변경 | SetColumnHeader | 0 |  | while(dtCurrent <= dtTo) ⟫ else!((dtCurrent.Year < dtBase.Year) \|\| ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month < dtBase.Month))) ⟫ else!((dtCurrent.Year > dtBase.Year) \|\| ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month > dtBase.Month))) |
| InitSpreadDateColumn |  | 236 | 표시/라벨 변경 | SetColumnHeader | 1 |  | while(dtCurrent <= dtTo) ⟫ else!((dtCurrent.Year < dtBase.Year) \|\| ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month < dtBase.Month))) ⟫ else!((dtCurrent.Year > dtBase.Year) \|\| ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month > dtBase.Month))) |
| InitSpreadDateColumn |  | 247 | 하드코딩 | AddNumColumn | SUBTOTAL | SUBTOTAL |  |
| InitSpreadDateColumn |  | 249 | 표시/라벨 변경 | SetColumnHeader | 0 |  |  |
| InitSpreadDateColumn |  | 254 | 하드코딩 | AddNumColumn | GAP | GAP |  |
| InitSpreadDateColumn |  | 256 | 표시/라벨 변경 | SetColumnHeader | 0 |  |  |
| InitSpreadDateColumn |  | 261 | 하드코딩 | AddTextColumn | 비고 | 비고 |  |
| InitSpreadDateColumn |  | 262 | 표시/라벨 변경 | SetColumnHeader | 0 |  |  |
| MergeGrid |  | 726 | 표시/라벨 변경 | set:Width | Width = {?svMain.Columns["0"].GetPreferredWidth() + 10} |  | for(i <= iColIdx_DEPT_NAME) |
| MergeGrid |  | 727 | 표시/라벨 변경 | set:Width | Width = {?svGap.Columns["0"].GetPreferredWidth() + 10} |  | for(i <= iColIdx_DEPT_NAME) |
| RefreshGrid |  | 983 | 표시/라벨 변경 | set:Width | Width = {?svView.Columns[iColIdx_SUB_TOTAL].GetPreferredWidth() + 10} |  | if(dsResult.Tables.Count >= 4) |
| RefreshGridGAP |  | 1136 | 표시/라벨 변경 | set:Width | Width = {?svMain.Columns[iColIdx_GAP].GetPreferredWidth() + 10} |  |  |
| InitializeComponent |  | 1139 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 1140 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 1141 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 1142 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |
| InitializeComponent |  | 1255 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 1256 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 1257 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 1258 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Shipment(Allo) Report | META+코드연결 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (6 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitControls","154","derived","biz","CommonData.CommonDataList [code=LookupCommon]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.LookupCommon:Type.LookupCommon] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","GetBucketType","271","ctor","fox","DM.DM0003_GET_BUCKET_TYPE_CODE","DM.DM0003_GET_BUCKET_TYPE_CODE","MATCH","SP DM0003_GET_BUCKET_TYPE_CODE","EXEC:DM0003_GET_BUCKET_TYPE_CODE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","RefreshGrid","779","ctor","fox","SCP.SCP0055_GET_SHIPMENT_ALLO_PLAN","SCP.SCP0055_GET_SHIPMENT_ALLO_PLAN","MATCH","SP SCP0055_GET_SHIPMENT_ALLO_PLAN","EXEC:SCP0055_GET_SHIPMENT_ALLO_PLAN, SELECT:SCM_SYS_CALENDAR_M, REF:STRING_SPLIT, SELECT:TEMP_PLAN, SELECT:SCP_PLAN_VERSION_V, INSERT:#TMP_SCP0055_PLAN_FG, SELECT:SCM_MST_SITE, SELECT:SCM_MST_ITEM_SN, SELECT:SCP_ANL_SHIPMENT_PLAN_FG, SELECT:SCP_MST_FINAL_ITEM, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_SSO_USER_INFO, SELECT:SCM_MST_SSO_DEPT_INFO, INSERT:#TMP_SCP0055_PLAN_SEMI, SELECT:SCP_ANL_SHIPMENT_PLAN_SEMI, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#TMP_SCP0055_PLAN, SELECT:#TMP_SCP0055_PLAN_FG, SELECT:#TMP_SCP0055_PLAN_SEMI, INSERT:#TMP_SCP0055_PLAN_TOTAL, SELECT:#TMP_SCP0055_PLAN, SELECT:#TMP_SCP0055_PLAN_TOTAL, INSERT:#TMP_SCP0055_RESULT1, SELECT:SCM_DNM_EXFACTORY_RESULT, SELECT:SSP_ANL_SHIP_CONFIRM, INSERT:#TMP_SCP0055_RESULT2, INSERT:#TMP_SCP0055_RESULT11, SELECT:#TMP_SCP0055_RESULT1, INSERT:#TMP_SCP0055_RESULT22, SELECT:#TMP_SCP0055_RESULT2, INSERT:#TMP_SCP0055_RESULT3, SELECT:#TMP_SCP0055_RESULT11, SELECT:#TMP_SCP0055_RESULT22, INSERT:#TMP_SCP0055_PLAN_RESULT, SELECT:#TMP_SCP0055_RESULT3, SELECT:#TMP_SCP0055_PLAN_RESULT","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","RefreshNote","1049","ctor","fox","SCP.SCP0055_GET_SHIPMENT_ALLO_NOTE","SCP.SCP0055_GET_SHIPMENT_ALLO_NOTE","MATCH","SP SCP0055_GET_SHIPMENT_ALLO_NOTE","EXEC:SCP0055_GET_SHIPMENT_ALLO_NOTE, SELECT:SCM_SHIP_ALLO_REPORT","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","SaveData_Main","1274","ctor","fox","SCP.SCP0055_SAVE_SHIPMENT_ALLO_PLAN","SCP.SCP0055_SAVE_SHIPMENT_ALLO_PLAN","MATCH","SP SCP0055_SAVE_SHIPMENT_ALLO_PLAN","EXEC:SCP0055_SAVE_SHIPMENT_ALLO_PLAN, UPDATE:SCM_SHIP_ALLO_REPORT, INSERT:SCM_SHIP_ALLO_REPORT","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","SCM_SYS_LOG_BATCH","1431","ctor","fox","SCP.PR_SCM_SYS_LOG_BATCH","SCP.PR_SCM_SYS_LOG_BATCH","MATCH","SP PR_SCM_SYS_LOG_BATCH","EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:SCM_SYS_LOG_BATCH","",""
```

### FILE flow.csv (8 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","event","this.Load","Form_Load > InitControls","InitControls","154","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","event","this.Load","Form_Load > InitControls > GetBucketType","GetBucketType","271","DM.DM0003_GET_BUCKET_TYPE_CODE","MATCH","SP DM0003_GET_BUCKET_TYPE_CODE","EXEC:DM0003_GET_BUCKET_TYPE_CODE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","button","FindButton","FindButton > FindData_Main > RefreshNote","RefreshNote","1049","SCP.SCP0055_GET_SHIPMENT_ALLO_NOTE","MATCH","SP SCP0055_GET_SHIPMENT_ALLO_NOTE","EXEC:SCP0055_GET_SHIPMENT_ALLO_NOTE, SELECT:SCM_SHIP_ALLO_REPORT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","button","FindButton","FindButton > FindData_Main > RefreshGrid","RefreshGrid","779","SCP.SCP0055_GET_SHIPMENT_ALLO_PLAN","MATCH","SP SCP0055_GET_SHIPMENT_ALLO_PLAN","EXEC:SCP0055_GET_SHIPMENT_ALLO_PLAN, SELECT:SCM_SYS_CALENDAR_M, REF:STRING_SPLIT, SELECT:TEMP_PLAN, SELECT:SCP_PLAN_VERSION_V, INSERT:#TMP_SCP0055_PLAN_FG, SELECT:SCM_MST_SITE, SELECT:SCM_MST_ITEM_SN, SELECT:SCP_ANL_SHIPMENT_PLAN_FG, SELECT:SCP_MST_FINAL_ITEM, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_SSO_USER_INFO, SELECT:SCM_MST_SSO_DEPT_INFO, INSERT:#TMP_SCP0055_PLAN_SEMI, SELECT:SCP_ANL_SHIPMENT_PLAN_SEMI, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#TMP_SCP0055_PLAN, SELECT:#TMP_SCP0055_PLAN_FG, SELECT:#TMP_SCP0055_PLAN_SEMI, INSERT:#TMP_SCP0055_PLAN_TOTAL, SELECT:#TMP_SCP0055_PLAN, SELECT:#TMP_SCP0055_PLAN_TOTAL, INSERT:#TMP_SCP0055_RESULT1, SELECT:SCM_DNM_EXFACTORY_RESULT, SELECT:SSP_ANL_SHIP_CONFIRM, INSERT:#TMP_SCP0055_RESULT2, INSERT:#TMP_SCP0055_RESULT11, SELECT:#TMP_SCP0055_RESULT1, INSERT:#TMP_SCP0055_RESULT22, SELECT:#TMP_SCP0055_RESULT2, INSERT:#TMP_SCP0055_RESULT3, SELECT:#TMP_SCP0055_RESULT11, SELECT:#TMP_SCP0055_RESULT22, INSERT:#TMP_SCP0055_PLAN_RESULT, SELECT:#TMP_SCP0055_RESULT3, SELECT:#TMP_SCP0055_PLAN_RESULT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","button","SaveButton","SaveButton > SaveData_Main","SaveData_Main","1274","SCP.SCP0055_SAVE_SHIPMENT_ALLO_PLAN","MATCH","SP SCP0055_SAVE_SHIPMENT_ALLO_PLAN","EXEC:SCP0055_SAVE_SHIPMENT_ALLO_PLAN, UPDATE:SCM_SHIP_ALLO_REPORT, INSERT:SCM_SHIP_ALLO_REPORT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","button","SaveButton","SaveButton > SaveData_Main > FindData_Main > RefreshNote","RefreshNote","1049","SCP.SCP0055_GET_SHIPMENT_ALLO_NOTE","MATCH","SP SCP0055_GET_SHIPMENT_ALLO_NOTE","EXEC:SCP0055_GET_SHIPMENT_ALLO_NOTE, SELECT:SCM_SHIP_ALLO_REPORT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","button","SaveButton","SaveButton > SaveData_Main > FindData_Main > RefreshGrid","RefreshGrid","779","SCP.SCP0055_GET_SHIPMENT_ALLO_PLAN","MATCH","SP SCP0055_GET_SHIPMENT_ALLO_PLAN","EXEC:SCP0055_GET_SHIPMENT_ALLO_PLAN, SELECT:SCM_SYS_CALENDAR_M, REF:STRING_SPLIT, SELECT:TEMP_PLAN, SELECT:SCP_PLAN_VERSION_V, INSERT:#TMP_SCP0055_PLAN_FG, SELECT:SCM_MST_SITE, SELECT:SCM_MST_ITEM_SN, SELECT:SCP_ANL_SHIPMENT_PLAN_FG, SELECT:SCP_MST_FINAL_ITEM, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_SSO_USER_INFO, SELECT:SCM_MST_SSO_DEPT_INFO, INSERT:#TMP_SCP0055_PLAN_SEMI, SELECT:SCP_ANL_SHIPMENT_PLAN_SEMI, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#TMP_SCP0055_PLAN, SELECT:#TMP_SCP0055_PLAN_FG, SELECT:#TMP_SCP0055_PLAN_SEMI, INSERT:#TMP_SCP0055_PLAN_TOTAL, SELECT:#TMP_SCP0055_PLAN, SELECT:#TMP_SCP0055_PLAN_TOTAL, INSERT:#TMP_SCP0055_RESULT1, SELECT:SCM_DNM_EXFACTORY_RESULT, SELECT:SSP_ANL_SHIP_CONFIRM, INSERT:#TMP_SCP0055_RESULT2, INSERT:#TMP_SCP0055_RESULT11, SELECT:#TMP_SCP0055_RESULT1, INSERT:#TMP_SCP0055_RESULT22, SELECT:#TMP_SCP0055_RESULT2, INSERT:#TMP_SCP0055_RESULT3, SELECT:#TMP_SCP0055_RESULT11, SELECT:#TMP_SCP0055_RESULT22, INSERT:#TMP_SCP0055_PLAN_RESULT, SELECT:#TMP_SCP0055_RESULT3, SELECT:#TMP_SCP0055_PLAN_RESULT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","unreached","(진입점 미연결)","SCM_SYS_LOG_BATCH","SCM_SYS_LOG_BATCH","1431","SCP.PR_SCM_SYS_LOG_BATCH","MATCH","SP PR_SCM_SYS_LOG_BATCH","EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:SCM_SYS_LOG_BATCH"
```

### FILE events.csv (10 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","536","this.clbTeam","SelectedIndexChanged","clbTeam_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report",".ctor","123","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitEvent","408","this.btnModel_ID","Click","btnModel_ID_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitEvent","409","this.btnNickName","Click","btnNickName_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitEvent","410","this.spdMain","CellDoubleClick","SpdMain_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitEvent","411","this.cboBucketType","SelectedIndexChanged","cboBucketType_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitEvent","412","this.cboPlanDate","SelectedIndexChanged","cboPlanDate_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitEvent","414","cboDivision","SelectedIndexChanged","CboDivision_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitEvent","415","cboOperationGroup","SelectedIndexChanged","CboBizType_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitEvent","416","cboPlanDate","SelectedIndexChanged","CboPlanDate_SelectedIndexChanged","+="
```

### FILE controls.csv (59 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","usrButton1","GSCM.Windows.Forms.Controls.UsrButton","","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","ulPlanType_Seq2","GSCM.Windows.Forms.Controls.UsrLabel","usrLayoutControl2","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","ulPlanType_Seq1","GSCM.Windows.Forms.Controls.UsrLabel","usrLayoutControl2","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","umpMonthTo","GSCM.Windows.Forms.Controls.UsrMonthPicker","usrLayoutControl2","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","umpMonthFrom","GSCM.Windows.Forms.Controls.UsrMonthPicker","usrLayoutControl2","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","txtNickName","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","cboGapDate","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","cboCellTypeGr","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","clbFromSite","GSCM.Windows.Forms.Controls.UsrCheckedList2","usrLayoutControl2","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","clbTeam","GSCM.Windows.Forms.Controls.UsrCheckedList2","usrLayoutControl2","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","btnModel_ID","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","txtModel_ID","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","cboOperationGroup","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","cboPlanDate","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","cboDivision","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","49"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","cboBucketType","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","50"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","btnNickName","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","51"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","52"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","lblCombo","DevExpress.XtraLayout.LayoutControlItem","","53"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","lblCombo1","DevExpress.XtraLayout.LayoutControlItem","","54"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","lblItemId","DevExpress.XtraLayout.LayoutControlItem","","55"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","PlanDate","DevExpress.XtraLayout.LayoutControlItem","","56"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","layoutControlItem4","DevExpress.XtraLayout.LayoutControlItem","","57"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","lblBucket","DevExpress.XtraLayout.LayoutControlItem","","58"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","emptySpaceItem4","DevExpress.XtraLayout.EmptySpaceItem","","59"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","emptySpaceItem8","DevExpress.XtraLayout.EmptySpaceItem","","60"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","emptySpaceItem9","DevExpress.XtraLayout.EmptySpaceItem","","61"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","emptySpaceItem2","DevExpress.XtraLayout.EmptySpaceItem","","62"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","63"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","emptySpaceItem10","DevExpress.XtraLayout.EmptySpaceItem","","64"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","layoutControlItem2","DevExpress.XtraLayout.LayoutControlItem","","65"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","emptySpaceItem11","DevExpress.XtraLayout.EmptySpaceItem","","66"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","layoutControlItem8","DevExpress.XtraLayout.LayoutControlItem","","67"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","layoutControlItem12","DevExpress.XtraLayout.LayoutControlItem","","68"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","layoutControlItem3","DevExpress.XtraLayout.LayoutControlItem","","69"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","emptySpaceItem15","DevExpress.XtraLayout.EmptySpaceItem","","70"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","emptySpaceItem16","DevExpress.XtraLayout.EmptySpaceItem","","71"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","layoutControlItem1","DevExpress.XtraLayout.LayoutControlItem","","72"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","emptySpaceItem5","DevExpress.XtraLayout.EmptySpaceItem","","73"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","layoutControlItem5","DevExpress.XtraLayout.LayoutControlItem","","74"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","layoutControlItem7","DevExpress.XtraLayout.LayoutControlItem","","75"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","layoutControlItem6","DevExpress.XtraLayout.LayoutControlItem","","76"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","layoutControlItem10","DevExpress.XtraLayout.LayoutControlItem","","77"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","layoutControlItem11","DevExpress.XtraLayout.LayoutControlItem","","78"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","spdMain","FarPoint.Win.Spread.FpSpread","tabPage1","79"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","80"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","emptySpaceItem3","DevExpress.XtraLayout.EmptySpaceItem","","81"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","emptySpaceItem6","DevExpress.XtraLayout.EmptySpaceItem","","82"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","emptySpaceItem7","DevExpress.XtraLayout.EmptySpaceItem","","83"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","emptySpaceItem13","DevExpress.XtraLayout.EmptySpaceItem","","84"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","tabControl1","System.Windows.Forms.TabControl","this","85"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","tabPage1","System.Windows.Forms.TabPage","tabControl1","86"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","tabPage2","System.Windows.Forms.TabPage","tabControl1","87"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","spdGap","FarPoint.Win.Spread.FpSpread","tabPage2","88"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","spdGap_Sheet1","FarPoint.Win.Spread.SheetView","","89"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","chkFCST","GSCM.Windows.Forms.Controls.UsrCheckBox","usrLayoutControl2","90"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","layoutFCST","DevExpress.XtraLayout.LayoutControlItem","","91"
```

### FILE props.csv (126 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","168","usrButton1","Size","new System.Drawing.Size(75, 23)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","177","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","180","usrConditionPanel1","Size","new System.Drawing.Size(1453, 97)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","182","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","204","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","209","usrLayoutControl2","Size","new System.Drawing.Size(1453, 97)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","211","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","242","ulPlanType_Seq2","Size","new System.Drawing.Size(101, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","276","ulPlanType_Seq1","Size","new System.Drawing.Size(110, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","311","umpMonthTo","Size","new System.Drawing.Size(76, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","347","umpMonthFrom","Size","new System.Drawing.Size(75, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","383","txtNickName","Size","new System.Drawing.Size(136, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","417","cboGapDate","Size","new System.Drawing.Size(125, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","451","cboCellTypeGr","Size","new System.Drawing.Size(118, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","488","clbFromSite","Size","new System.Drawing.Size(141, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","529","clbTeam","Size","new System.Drawing.Size(153, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","567","btnModel_ID","Size","new System.Drawing.Size(39, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","603","txtModel_ID","Size","new System.Drawing.Size(103, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","637","cboOperationGroup","Size","new System.Drawing.Size(80, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","673","cboPlanDate","Size","new System.Drawing.Size(126, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","707","cboDivision","Size","new System.Drawing.Size(137, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","743","cboBucketType","Size","new System.Drawing.Size(110, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","776","btnNickName","Size","new System.Drawing.Size(39, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","816","layoutControlGroup2","Size","new System.Drawing.Size(1453, 97)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","821","lblCombo","Control","this.cboOperationGroup"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","827","lblCombo","Size","new System.Drawing.Size(187, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","829","lblCombo","Text","""Operation Group*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","836","lblCombo1","Control","this.cboDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","842","lblCombo1","Size","new System.Drawing.Size(192, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","844","lblCombo1","Text","""Division*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","851","lblItemId","Control","this.txtModel_ID"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","856","lblItemId","Size","new System.Drawing.Size(144, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","858","lblItemId","Text","""Model"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","865","PlanDate","Control","this.cboPlanDate"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","869","PlanDate","Size","new System.Drawing.Size(192, 27)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","870","PlanDate","Text","""Plan Date*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","877","layoutControlItem4","Control","this.btnModel_ID"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","882","layoutControlItem4","Size","new System.Drawing.Size(43, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","889","lblBucket","Control","this.cboBucketType"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","894","lblBucket","Size","new System.Drawing.Size(155, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","895","lblBucket","Text","""Bucket"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","905","emptySpaceItem4","Size","new System.Drawing.Size(64, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","915","emptySpaceItem8","Size","new System.Drawing.Size(10, 77)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","926","emptySpaceItem9","Size","new System.Drawing.Size(10, 77)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","937","emptySpaceItem2","Size","new System.Drawing.Size(10, 77)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","946","emptySpaceItem1","Size","new System.Drawing.Size(343, 77)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","956","emptySpaceItem10","Size","new System.Drawing.Size(10, 77)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","962","layoutControlItem2","Control","this.clbFromSite"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","966","layoutControlItem2","Size","new System.Drawing.Size(202, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","968","layoutControlItem2","Text","""From Site"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","980","emptySpaceItem11","Size","new System.Drawing.Size(10, 77)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","986","layoutControlItem8","Control","this.cboCellTypeGr"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","989","layoutControlItem8","Size","new System.Drawing.Size(197, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","990","layoutControlItem8","Text","""Cell Type GR"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","997","layoutControlItem12","Control","this.clbTeam"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1000","layoutControlItem12","Size","new System.Drawing.Size(197, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1001","layoutControlItem12","Text","""Team """
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1008","layoutControlItem3","Control","this.cboGapDate"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1011","layoutControlItem3","Size","new System.Drawing.Size(192, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1012","layoutControlItem3","Text","""Gap Date*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1023","emptySpaceItem15","Size","new System.Drawing.Size(245, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1032","emptySpaceItem16","Size","new System.Drawing.Size(197, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1037","layoutControlItem1","Control","this.txtNickName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1041","layoutControlItem1","Size","new System.Drawing.Size(202, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1043","layoutControlItem1","Text","""Nick Name"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1053","emptySpaceItem5","Size","new System.Drawing.Size(43, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1058","layoutControlItem5","Control","this.btnNickName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1064","layoutControlItem5","Size","new System.Drawing.Size(43, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1066","layoutControlItem5","Text","""layoutControlItem4"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1072","layoutControlItem7","Control","this.umpMonthFrom"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1076","layoutControlItem7","Size","new System.Drawing.Size(125, 27)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1078","layoutControlItem7","Text","""Period*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1085","layoutControlItem6","Control","this.umpMonthTo"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1089","layoutControlItem6","Size","new System.Drawing.Size(94, 27)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1091","layoutControlItem6","Text","""~"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1098","layoutControlItem10","Control","this.ulPlanType_Seq1"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1101","layoutControlItem10","Size","new System.Drawing.Size(114, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1107","layoutControlItem11","Control","this.ulPlanType_Seq2"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1110","layoutControlItem11","Size","new System.Drawing.Size(105, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1117","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1122","spdMain","Size","new System.Drawing.Size(1439, 549)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1170","emptySpaceItem3","Size","new System.Drawing.Size(93, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1178","emptySpaceItem6","Size","new System.Drawing.Size(58, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1186","emptySpaceItem7","Size","new System.Drawing.Size(793, 10)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1194","emptySpaceItem13","Size","new System.Drawing.Size(146, 78)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1201","tabControl1","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report
… (truncated, 8665 chars more — 전체는 Fact Pack CSV 참조)
```

### FILE grid_effective.csv (9 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"Shipment(Allo) Report","META+코드연결","비고","비고","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Shipment(Allo) Report","META+코드연결","GAP","GAP","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Shipment(Allo) Report","META+코드연결","SUBTOTAL","SUBTOTAL","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Shipment(Allo) Report","META+코드연결","DEPT_ID","DEPT_ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Shipment(Allo) Report","META+코드연결","EXTRA_SPEC","Extra Spec","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Shipment(Allo) Report","META+코드연결","FROM_SITE","From Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Shipment(Allo) Report","META+코드연결","NICK_NAME","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Shipment(Allo) Report","META+코드연결","SITE_ID","SITE_ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Shipment(Allo) Report","META+코드연결","TEAM_NAME","Team","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
```

### FILE grid_code.csv (54 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitSpreadDateColumn","188","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:spdInfo} ¦ 2","siObj,iColumnHeaderRowCount","","spdInfo ¦ 2"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitSpreadDateColumn","200","","COLUMN","AddNumColumn","EXPR","{?dtCurrent.ToString(""yy/MM"")}","{?dtCurrent.ToString(""yyMM"")}","","{?dtCurrent.ToString(""yy/MM"")} ¦ {?dtCurrent.ToString(""yyMM"")} ¦ {?FPMerge.None} ¦ 70 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","while(dtCurrent <= dtTo) ⟫ if((dtCurrent.Year < dtBase.Year) || ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month < dtBase.Month)))","sCurLabel ¦ sCurColName ¦ FPMerge.None ¦ 70 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitSpreadDateColumn","203","","OVERRIDE","SetColumnHeader","EXPR","","","","0 ¦ {p:iIdxData} ¦ {?dtCurrent.ToString(""yy/MM"")}","RowIndex,ColumnIndex,sHeaderText","while(dtCurrent <= dtTo) ⟫ if((dtCurrent.Year < dtBase.Year) || ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month < dtBase.Month)))","0 ¦ iCurIdx ¦ sCurLabel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitSpreadDateColumn","204","","OVERRIDE","SetColumnHeader","HARDCODED","","","","1 ¦ {p:iIdxData} ¦ Result","RowIndex,ColumnIndex,sHeaderText","while(dtCurrent <= dtTo) ⟫ if((dtCurrent.Year < dtBase.Year) || ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month < dtBase.Month)))","1 ¦ iCurIdx ¦ ""Result"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitSpreadDateColumn","209","","COLUMN","AddNumColumn","EXPR","{?dtCurrent.ToString(""yy/MM"")}","{?dtCurrent.ToString(""yyMM"")}","","{?dtCurrent.ToString(""yy/MM"")} ¦ {?dtCurrent.ToString(""yyMM"")} ¦ {?FPMerge.None} ¦ 70 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","while(dtCurrent <= dtTo) ⟫ else!((dtCurrent.Year < dtBase.Year) || ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month < dtBase.Month))) ⟫ if((dtCurrent.Year > dtBase.Year) || ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month > dtBase.Month)))","sCurLabel ¦ sCurColName ¦ FPMerge.None ¦ 70 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitSpreadDateColumn","212","","OVERRIDE","SetColumnHeader","EXPR","","","","0 ¦ {p:iIdxData} ¦ {?dtCurrent.ToString(""yy/MM"")}","RowIndex,ColumnIndex,sHeaderText","while(dtCurrent <= dtTo) ⟫ else!((dtCurrent.Year < dtBase.Year) || ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month < dtBase.Month))) ⟫ if((dtCurrent.Year > dtBase.Year) || ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month > dtBase.Month)))","0 ¦ iCurIdx ¦ sCurLabel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitSpreadDateColumn","213","","OVERRIDE","SetColumnHeader","HARDCODED","","","","1 ¦ {p:iIdxData} ¦ Plan","RowIndex,ColumnIndex,sHeaderText","while(dtCurrent <= dtTo) ⟫ else!((dtCurrent.Year < dtBase.Year) || ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month < dtBase.Month))) ⟫ if((dtCurrent.Year > dtBase.Year) || ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month > dtBase.Month)))","1 ¦ iCurIdx ¦ ""Plan"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitSpreadDateColumn","218","","COLUMN","AddNumColumn","EXPR","{?dtCurrent.ToString(""yy/MM"")}","{?dtCurrent.ToString(""yyMM"")}","","{?dtCurrent.ToString(""yy/MM"")} ¦ {?dtCurrent.ToString(""yyMM"")} ¦ {?FPMerge.None} ¦ 70 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","while(dtCurrent <= dtTo) ⟫ else!((dtCurrent.Year < dtBase.Year) || ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month < dtBase.Month))) ⟫ else!((dtCurrent.Year > dtBase.Year) || ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month > dtBase.Month)))","sCurLabel ¦ sCurColName ¦ FPMerge.None ¦ 70 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitSpreadDateColumn","221","","OVERRIDE","SetColumnHeader","EXPR","","","","0 ¦ {p:iIdxData} ¦ {?dtCurrent.ToString(""yy/MM"")}","RowIndex,ColumnIndex,sHeaderText","while(dtCurrent <= dtTo) ⟫ else!((dtCurrent.Year < dtBase.Year) || ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month < dtBase.Month))) ⟫ else!((dtCurrent.Year > dtBase.Year) || ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month > dtBase.Month)))","0 ¦ iCurIdx ¦ sCurLabel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitSpreadDateColumn","222","","OVERRIDE","SetColumnHeader","HARDCODED","","","","1 ¦ {p:iIdxData} ¦ Result","RowIndex,ColumnIndex,sHeaderText","while(dtCurrent <= dtTo) ⟫ else!((dtCurrent.Year < dtBase.Year) || ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month < dtBase.Month))) ⟫ else!((dtCurrent.Year > dtBase.Year) || ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month > dtBase.Month)))","1 ¦ iCurIdx ¦ ""Result"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitSpreadDateColumn","225","","COLUMN","AddNumColumn","EXPR","{?dtCurrent.ToString(""yy/MM"")}","{?dtCurrent.ToString(""yyMM"")}","","{?dtCurrent.ToString(""yy/MM"")} ¦ {?dtCurrent.ToString(""yyMM"")} ¦ {?FPMerge.None} ¦ 70 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","while(dtCurrent <= dtTo) ⟫ else!((dtCurrent.Year < dtBase.Year) || ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month < dtBase.Month))) ⟫ else!((dtCurrent.Year > dtBase.Year) || ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month > dtBase.Month)))","sCurLabel ¦ sCurColName ¦ FPMerge.None ¦ 70 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitSpreadDateColumn","228","","OVERRIDE","SetColumnHeader","EXPR","","","","0 ¦ {p:iIdxData} ¦ {?dtCurrent.ToString(""yy/MM"")}","RowIndex,ColumnIndex,sHeaderText","while(dtCurrent <= dtTo) ⟫ else!((dtCurrent.Year < dtBase.Year) || ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month < dtBase.Month))) ⟫ else!((dtCurrent.Year > dtBase.Year) || ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month > dtBase.Month)))","0 ¦ iCurIdx ¦ sCurLabel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitSpreadDateColumn","229","","OVERRIDE","SetColumnHeader","HARDCODED","","","","1 ¦ {p:iIdxData} ¦ Plan","RowIndex,ColumnIndex,sHeaderText","while(dtCurrent <= dtTo) ⟫ else!((dtCurrent.Year < dtBase.Year) || ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month < dtBase.Month))) ⟫ else!((dtCurrent.Year > dtBase.Year) || ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month > dtBase.Month)))","1 ¦ iCurIdx ¦ ""Plan"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitSpreadDateColumn","232","","COLUMN","AddNumColumn","EXPR","{?dtCurrent.ToString(""yy/MM"")}","{?dtCurrent.ToString(""yyMM"")}","","{?dtCurrent.ToString(""yy/MM"")} ¦ {?dtCurrent.ToString(""yyMM"")} ¦ {?FPMerge.None} ¦ 70 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","while(dtCurrent <= dtTo) ⟫ else!((dtCurrent.Year < dtBase.Year) || ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month < dtBase.Month))) ⟫ else!((dtCurrent.Year > dtBase.Year) || ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month > dtBase.Month)))","sCurLabel ¦ sCurColName ¦ FPMerge.None ¦ 70 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitSpreadDateColumn","235","","OVERRIDE","SetColumnHeader","EXPR","","","","0 ¦ {p:iIdxData} ¦ {?dtCurrent.ToString(""yy/MM"")}","RowIndex,ColumnIndex,sHeaderText","while(dtCurrent <= dtTo) ⟫ else!((dtCurrent.Year < dtBase.Year) || ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month < dtBase.Month))) ⟫ else!((dtCurrent.Year > dtBase.Year) || ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month > dtBase.Month)))","0 ¦ iCurIdx ¦ sCurLabel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitSpreadDateColumn","236","","OVERRIDE","SetColumnHeader","HARDCODED","","","","1 ¦ {p:iIdxData} ¦ Total","RowIndex,ColumnIndex,sHeaderText","while(dtCurrent <= dtTo) ⟫ else!((dtCurrent.Year < dtBase.Year) || ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month < dtBase.Month))) ⟫ else!((dtCurrent.Year > dtBase.Year) || ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month > dtBase.Month)))","1 ¦ iCurIdx ¦ ""Total"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitSpreadDateColumn","239","","OTHER","ColumnHeaderSpan","EXPR","","","","0 ¦ {?iCurIdx-2} ¦ 1 ¦ 3 ¦ 20 ¦ {?dtCurrent.ToString(""yy/MM"")} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","while(dtCurrent <= dtTo) ⟫ else!((dtCurrent.Year < dtBase.Year) || ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month < dtBase.Month))) ⟫ else!((dtCurrent.Year > dtBase.Year) || ((dtCurrent.Year == dtBase.Year) && (dtCurrent.Month > dtBase.Month)))","0 ¦ iCurIdx-2 ¦ 1 ¦ 3 ¦ 20 ¦ sCurLabel ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitSpreadDateColumn","247","","COLUMN","AddNumColumn","HARDCODED","SUBTOTAL","SUBTOTAL","","SUBTOTAL ¦ SUBTOTAL ¦ {?FPMerge.None} ¦ 70 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","","""SUBTOTAL"" ¦ ""SUBTOTAL"" ¦ FPMerge.None ¦ 70 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitSpreadDateColumn","249","","OVERRIDE","SetColumnHeader","HARDCODED","","","","0 ¦ {p:iIdxData} ¦ 소계","RowIndex,ColumnIndex,sHeaderText","","0 ¦ iCurIdx ¦ ""소계"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitSpreadDateColumn","250","","OTHER","ColumnHeaderSpan","EXPR","","","","0 ¦ {p:iIdxData} ¦ 2 ¦ 1 ¦ 20 ¦ 소계 ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","0 ¦ iCurIdx ¦ 2 ¦ 1 ¦ 20 ¦ ""소계"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitSpreadDateColumn","254","","COLUMN","AddNumColumn","HARDCODED","GAP","GAP","","GAP ¦ GAP ¦ {?FPMerge.None} ¦ 70 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","","""GAP"" ¦ ""GAP"" ¦ FPMerge.None ¦ 70 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitSpreadDateColumn","256","","OVERRIDE","SetColumnHeader","HARDCODED","","","","0 ¦ {p:iIdxData} ¦ GAP","RowIndex,ColumnIndex,sHeaderText","","0 ¦ iCurIdx ¦ ""GAP"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitSpreadDateColumn","257","","OTHER","ColumnHeaderSpan","EXPR","","","","0 ¦ {p:iIdxData} ¦ 2 ¦ 1 ¦ 20 ¦ GAP ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","0 ¦ iCurIdx ¦ 2 ¦ 1 ¦ 20 ¦ ""GAP"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitSpreadDateColumn","261","","COLUMN","AddTextColumn","HARDCODED","비고","비고","","비고 ¦ 비고 ¦ {?FPMerge.None} ¦ 200 ¦ {?true} ¦ {?FPHAlign.Left} ¦ {?FPVAlign.Center} ¦ {?false} ¦ {?false} ¦ 500","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv,bMultiText,bUpper,maxLength","","""비고"" ¦ ""비고"" ¦ FPMerge.None ¦ 200 ¦ true ¦ FPHAlign.Left ¦ FPVAlign.Center ¦ false ¦ false ¦ 500"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitSpreadDateColumn","262","","OVERRIDE","SetColumnHeader","HARDCODED","","","","0 ¦ {p:iIdxData} ¦ 비고","RowIndex,ColumnIndex,sHeaderText","","0 ¦ iCurIdx ¦ ""비고"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitSpreadDateColumn","263","","OTHER","ColumnHeaderSpan","EXPR","","","","0 ¦ {p:iIdxData} ¦ 2 ¦ 1 ¦ 20 ¦ 비고 ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","0 ¦ iCurIdx ¦ 2 ¦ 1 ¦ 20 ¦ ""비고"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","CreateSpread","374","Shipment(Allo) Report","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Shipment(Allo) Report ¦ Shipment(Allo) Report ¦ 2 ¦ 1 ¦ 30","","","spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 2 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","CreateSpread","375","Shipment(Allo) Report","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?spdMain.ActiveSheetIndex}","","","spdMain.Name ¦ spdMain.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","CreateSpread","376","Shipment(Allo) Report","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","CreateSpread","378","Shipment(Allo) Report","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Shipment(Allo) Report ¦ Shipment(Allo) Report ¦ 2 ¦ 1 ¦ 30","","","spdGap ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 2 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","CreateSpread","379","Shipment(Allo) Report","SHEET","GetSheetInfo","EXPR","","","","{?spdGap.Name} ¦ {?spdGap.ActiveSheetIndex}","","","spdGap.Name ¦ spdGap.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","CreateSpread","380","Shipment(Allo) Report","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitSpread","389","0","SHEET","ChangeSheet","EXPR","","","","0","","","0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","InitSpread","390","Shipment(Allo) Report","SHEET","ChangeActiveSheet","HARDCODED","","","","Shipment(Allo) Report","sSheetName","","SpdSheet.shtMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","SetSpreadInit","399","0","SHEET","ChangeSheet","EXPR","","","","0","","if(sheetName.Equals(""Shipment(Allo) Report""))","0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","SetSpreadInit","400","0","SHEET","InitSheet","EXPR","","","","0","","if(sheetName.Equals(""Shipment(Allo) Report""))","0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","SetSpreadInit","401","0","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:siObj} ¦ 1","siObj,iColumnHeaderRowCount","if(sheetName.Equals(""Shipment(Allo) Report""))","siObj ¦ 1"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","EditButton","502","","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?fps.ActiveSheetIndex}","","if(fps != null)","spdMain.Name ¦ fps.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","FindData_Main","579","","LOCAL_METHOD","local:InitSpreadDateColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} || {?GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex)} ¦ {?siMain.nIdxData} ¦ {?new GSCM.Windows.Forms.Controls.UsrCombo()}","","","siMain ¦ siMain.nIdxData ¦ cboPlanDate"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","FindData_Main","582","","LOCAL_METHOD","local:InitSpreadDateColumn","EXPR","","","","{?GetSheetInfo(spdGap.Name, spdGap.ActiveSheetIndex)} ¦ {?siGap.nIdxData} ¦ {?new GSCM.Windows.Forms.Controls.UsrCombo()}","","","siGap ¦ siGap.nIdxData ¦ cboGapDate"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","MergeGrid","726","","OVERRIDE","set:Width","EXPR","","","","{?svMain.Columns[""0""].GetPreferredWidth() + 10}","Width","for(i <= iColIdx_DEPT_NAME)","svMain.Columns[i].GetPreferredWidth() + 10"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","MergeGrid","727","","OVERRIDE","set:Width","EXPR","","","","{?svGap.Columns[""0""].GetPreferredWidth() + 10}","Width","for(i <= iColIdx_DEPT_NAME)","svGap.Columns[i].GetPreferredWidth() + 10"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","RefreshGrid","983","","OVERRIDE","set:Width","EXPR","","","","{?svView.Columns[iColIdx_SUB_TOTAL].GetPreferredWidth() + 10}","Width","if(dsResult.Tables.Count >= 4)","svView.Columns[iColIdx_SUB_TOTAL].GetPreferredWidth() + 10"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","RefreshGridGAP","1136","","OVERRIDE","set:Width","EXPR","","","","{?svMain.Columns[iColIdx_GAP].GetPreferredWidth() + 10}","Width","","svMain.Columns[iColIdx_GAP].GetPreferredWidth() + 10"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","cboBucketType_SelectedIndexChanged","1355","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} || {?GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex)}","","if(siMain != null)","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","chkSum_CheckedChanged","1366","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} || {?GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex)}","","if(siMain != null)","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1139","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1140","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1141","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1142","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1255","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1256","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1257","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.Designer.cs","SCP0055_Shipment_Allo_Report","InitializeComponent","1258","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (21 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","RefreshTeam","328","UserInfoContext.Current","NowGroupID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","RefreshTeam","330","UserInfoContext.Current","NowGroupID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","RefreshGrid","822","row","SITE_NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","RefreshGrid","823","row","SITE_ID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","RefreshGrid","825","row","EXTRA_SPEC","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","RefreshGrid","826","row","NICK_NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","RefreshGrid","827","row","DEPT_ID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","RefreshGrid","828","row","DEPT_NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","RefreshGrid","848","row","SITE_NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","RefreshGrid","849","row","EXTRA_SPEC","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","RefreshGrid","850","row","NICK_NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","RefreshGrid","851","row","DEPT_ID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","RefreshGrid","852","row","DEPT_NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","RefreshGrid","853","row","YYYYMMDD","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","RefreshGrid","854","row","QTY","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","RefreshGrid","913","row","SITE_NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","RefreshGrid","914","row","EXTRA_SPEC","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","RefreshGrid","915","row","NICK_NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","RefreshGrid","916","row","DEPT_NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","RefreshGrid","917","row","YYYYMMDD","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.cs","SCP0055_Shipment_Allo_Report","RefreshGrid","918","row","QTY","[]"
```

### FILE commented_calls.csv (0 rows)
```csv
"variant","file","line","kind","candidate","key","status"
```

# SCP0031 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.csproj | 34 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.csproj | 1181 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.csproj | 1008 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| event:cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | 425 | biz:CommonData.CommonDataList [code=FromSiteByDivision] | BIZ_MATCH |  |
| event:cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | 450 | biz:CommonData.CommonDataList [code=ToSiteByDivision] | BIZ_MATCH |  |
| button:FindButton | FindButton > FindData_Main | 575 | SCP.SCP0031_GET_GLOBAL_PSI | MATCH | SP SCP0031_GET_GLOBAL_PSI |
| button:FindButton | FindButton > FindData_Main > InitSpread > GetSpdTitle | 827 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| event:this.btnMeasure.Click | btnMeasure_Click > InitSpread > GetSpdTitle | 827 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| event:this.cboBucketType.SelectedIndexChanged | CboBucketType_SelectedIndexChanged > InitSpread > GetSpdTitle | 827 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| event:this.chkAll.CheckedChanged | ChkAll_CheckedChanged > InitSpread > GetSpdTitle | 827 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| event:this.Load | Form_Load > InitControls > SetChangedControl | 425 | biz:CommonData.CommonDataList [code=FromSiteByDivision] | BIZ_MATCH |  |
| event:this.Load | Form_Load > InitControls > SetChangedControl | 450 | biz:CommonData.CommonDataList [code=ToSiteByDivision] | BIZ_MATCH |  |
| event:this.Load | Form_Load > InitControls > GetBucketType | 805 | DM.DM0003_GET_BUCKET_TYPE_CODE | MATCH | SP DM0003_GET_BUCKET_TYPE_CODE |
| event:this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | 827 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| biz:CommonData.CommonDataList [code=FromSiteByDivision] | BIZ_MATCH | 1 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_MST_SITE, UP_FX_GetCommonDataList:REF:STRING_SPLIT, UP_FX_GetCommonDataList:SELECT:TB_FX_USERGROUPAUTHEXTENTION, UP_FX_GetCommonDataList_SCP:SELECT:SCM_MST_SITE, UP_FX_GetCommonDataList_SCP:REF:STRING_SPLIT, UP_FX_GetCommonDataList_SCP:SELECT:TB_FX_USERGROUPAUTHEXTENTION |
| biz:CommonData.CommonDataList [code=ToSiteByDivision] | BIZ_MATCH | 1 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_MST_SITE, UP_FX_GetCommonDataList:REF:STRING_SPLIT, UP_FX_GetCommonDataList:SELECT:TB_FX_USERGROUPAUTHEXTENTION, UP_FX_GetCommonDataList_SCP:SELECT:SCM_MST_SITE, UP_FX_GetCommonDataList_SCP:REF:STRING_SPLIT, UP_FX_GetCommonDataList_SCP:SELECT:TB_FX_USERGROUPAUTHEXTENTION |
| DM.DM0003_GET_BUCKET_TYPE_CODE | MATCH | 1 | SP DM0003_GET_BUCKET_TYPE_CODE | EXEC:DM0003_GET_BUCKET_TYPE_CODE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |  |
| SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | 1 | SP SCP0009_GET_SHEET_CALENDAR_3SPAN | EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M |  |
| SCP.SCP0031_GET_GLOBAL_PSI | MATCH | 1 | SP SCP0031_GET_GLOBAL_PSI | EXEC:SCP0031_GET_GLOBAL_PSI, REF:STRING_SPLIT, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_SYS_CALENDAR_M, INSERT:#TBLDYNAMICPIVOT_SCP0031_NICKITEM, SELECT:SCM_MST_ITEM_SN, INSERT:#TBLDYNAMICPIVOT_SCP0031_RANK, SELECT:SCP_ANL_PSI_GLOBAL, INSERT:#TBLDYNAMICPIVOT_SCP0031_ITEM, SELECT:#TBLDYNAMICPIVOT_SCP0031_RANK, REF:UF_FX_STRING_SPLIT, SELECT:#TBLDYNAMICPIVOT_SCP0031_NICKITEM, INSERT:#TBLDYNAMICPIVOT_SCP0031_MEASURE, SELECT:SCM_MST_SHEET_MEASURE, CREATE:#TBLDYNAMICPIVOT_SCP0031, CREATE:#TBLDYNAMICPIVOT_SCP0031_RESULT, DYNAMIC@SCP0031_GET_GLOBAL_PSI, INSERT:#TBLDYNAMICPIVOT_SCP0031_TEMP, SELECT:SCP_ANL_WORKING_TIME, SELECT:SCP_ANL_TACT_TIME, INSERT:#TBLDYNAMICPIVOT_SCP0031_RESULT, SELECT:#TBLDYNAMICPIVOT_SCP0031, INSERT:#TBLDYNAMICPIVOT_SCP0031_LOAD, SELECT:#TBLDYNAMICPIVOT_SCP0031_TEMP, SELECT:#TBLDYNAMICPIVOT_SCP0031_MEASURE, INSERT:#TBLDYNAMICPIVOT_SCP0031, SELECT:#TBLDYNAMICPIVOT_SCP0031_LOAD, SELECT:SCM_DNM_PRODUCT_RESULT_V, SELECT:SCP_MST_FINAL_ITEM, SELECT:#TBLDYNAMICPIVOT_SCP0031_RESULT, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_MST_SITE, SELECT:SCM_DNM_EXFACTORY_RESULT, SELECT:DM_PLN_SALES_PLAN_RESULT, INSERT:#TBLDYNAMICPIVOT_SCP0031_FNL, SELECT:#TBLDYNAMICPIVOT_SCP0031_FNL, UPDATE:A, REF:FN_GET_DIVISION_DIV, SELECT:SCM_MST_DIVISION |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| GetPeriodRange | dtPlanPeriodRange.Rows[0] | HORIZON_END_DATE, DIFF_WEEK |
| InitControls | dr | CODE, NAME |
| InitControls | dataRow | CODE, NAME |
| Set_SumValues | dsBinding.Tables[0].Columns | measure |
| SetChangedControl | UserInfoContext.Current | NowGroupID |
| SetChangedControl | dr1 | CODE, NAME |
| SetChangedControl | drRow | CODE, NAME |
| SetChangedControl | drtmp | CODE, NAME |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| GetSpdTitle | InitSpread:242 | SpreadInfo.GetSpdTitle | COLUMN_NAME, SORT_ORDER_NO |
| SetSheetHeaderColumn | InitSpread:244 | SpreadInfo.SetSheetHeaderColumn | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |
| InitSpreadDateColumn | InitSpread:245 | SpreadInfo.InitSpreadDateColumn | COLUMN_LABEL_NAME, COLUMN_NAME, DAY_CODE, LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME |
| GetCheckedListValue | RefreshPlanDate:390, RefreshPlanType:397, RefreshPlanType:398, RefreshPlanSeq:407, RefreshPlanSeq:408, RefreshPlanSeq:409, SetChangedControl:420, FindData_Main:532 | CString.GetCheckedListValue | CODE |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this.btnMeasure | Click | btnMeasure_Click | InitializeComponent:405 |
| this | Load | Form_Load | .ctor:151 |
| this.btnItem_Id | Click | BtnItem_Id_Click | InitEvent:330 |
| this.spdMain | CellDoubleClick | SpdMain_CellDoubleClick | InitEvent:331 |
| this.chkSum | CheckedChanged | ChkSum_CheckedChanged | InitEvent:332 |
| this.cboBucketType | SelectedIndexChanged | CboBucketType_SelectedIndexChanged | InitEvent:333 |
| this.chkAll | CheckedChanged | ChkAll_CheckedChanged | InitEvent:335 |
| this.spdMain | TopChange | SpdMain_TopChange | InitEvent:337 |
| cboDivision | SelectedIndexChanged | CboDivision_SelectedIndexChanged | InitEvent:339 |
| cboPlanDate | SelectedIndexChanged | CboPlanDate_SelectedIndexChanged | InitEvent:340 |
| cboPlanType | SelectedIndexChanged | CboPlanType_SelectedIndexChanged | InitEvent:341 |
| cboPlanSeq | SelectedIndexChanged | CboPlanSeq_SelectedIndexChanged | InitEvent:342 |

## 6. 컨트롤 (36개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 14 | lblCombo1, lblItemId, layoutControlItem3, layoutControlItem4, PlanDate, PlanType, SEQ, layoutControlItem2, lblBucket, layoutControlItem13, lblToSite, layoutControlItem1, layoutControlItem5, layoutControlItem7 |
| UsrCombo | 5 | cboDivision, cboBucketType, cboPlanDate, cboPlanType, cboPlanSeq |
| UsrButton | 3 | usrButton1, btnMeasure, btnItem_Id |
| UsrCheckBox | 2 | chkAll, chkSum |
| UsrCheckedList2 | 2 | clbFromSite, clbToSite |
| EmptySpaceItem | 2 | emptySpaceItem1, emptySpaceItem3 |
| UsrConditionPanel | 1 | pnlCondition |
| UsrLayoutControl | 1 | usrLayoutControl2 |
| UsrDateRangePicker3 | 1 | dCalendar |
| UsrMultiLineEditor | 1 | txtItemId |
| TextBox | 1 | txtNickName |
| LayoutControlGroup | 1 | layoutControlGroup2 |
| SheetView | 1 | spdMain_Sheet1 |
| FpSpread | 1 | spdMain |

## 7. 확인 필요 (0건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 31 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 19 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.SCM_MST_SHEET_MEASURE | 16 | dbmeta_dbo_SCM_MST_SHEET_MEASURE.csv |
| dbo.SCM_MST_TITLESET_USER | 128 | dbmeta_dbo_SCM_MST_TITLESET_USER.csv |
| dbo.TB_FX_Favorite | 85 | dbmeta_dbo_TB_FX_Favorite.csv |
| dbo.TB_FX_GroupMenuAuth | 12 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| dbo.TB_FX_MenuItemInfo | 1 | dbmeta_dbo_TB_FX_MenuItemInfo.csv |
| dbo.TB_FX_ProgramInfo | 1 | dbmeta_dbo_TB_FX_ProgramInfo.csv |
| dbo.TB_FX_SearchCondition | 873 | dbmeta_dbo_TB_FX_SearchCondition.csv |

## 9. 주석/비활성 처리된 호출 (0건, 활성 집계 제외)
| 줄 | 값 | 상태 |
|---:|---|---|

## 10. Division별 Grid 정의 (메타 규칙 전개, 상세 grid_rule.csv)
규칙: DIVISION_ID 빈값=전체 / VISIBLE_FLAG·VALID_YN='Y' / USER_SELECTABLE_FLAG='N'=필수 / DEFAULT_FLAG='Y'=기본 / 그 외=선택. 셀 값은 `필수+기본/선택` 컬럼 수.

| 테이블 | 프로그램 | 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCM_MST_SHEET_COLUMNS | SCP0031 | Global PSI | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 |
| SCM_MST_SHEET_MEASURE | SCP0031 | Global PSI | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 |

실제 SP 실행 결과와 매칭되는 시트가 없습니다 (grid 단계 미실행 또는 시트명 불일치).

## 11. 코드로 정의된 Grid — 구성 방식: **HYBRID: META(프레임워크) + DB루프(코드) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: Global PSI
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumn@InitSpread:244
- 화면이 직접 정의한 Grid 메서드(프레임워크와 이름만 같음, 내부 코드가 위 표에 전개됨): InitSpreadDateColumn, SetSpreadColumn

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| InitSpreadDateColumn |  | 282 | DB루프 | AddTextColumn | {?dr[DefMain.COLUMN_LABEL_NAME]} | {?dr[DefMain.COLUMN_NAME]} | foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sColumnName.IndexOf("B_") > 0) |
| InitSpreadDateColumn |  | 286 | DB루프 | AddNumColumn | {?dr[DefMain.COLUMN_LABEL_NAME]} | {?dr[DefMain.COLUMN_NAME]} | foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sColumnName.IndexOf("B_") > 0) |
| InitSpreadDateColumn |  | 290 | 표시/라벨 변경 | set:ForeColor | ForeColor = {?sDayCode == "SAT"? Color.Blue : Color.Red} |  | foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sColumnName.IndexOf("B_") > 0) ⟫ if(sDayCode == "SAT"\|\| sDayCode == "SUN") |
| SetSpreadColumn |  | 357 | 표시/라벨 변경 | set:Visible | Visible = {?true} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ if(cboBucketType.ControlValues == "DAILY") ⟫ if(siObj.GetColumnTag(iCol).IndexOf("D_") == 0 \|\| siObj.GetColumnTag(iCol).IndexOf("W_") == 0) |
| SetSpreadColumn |  | 361 | 표시/라벨 변경 | set:Visible | Visible = {?chkSum.Checked} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ if(cboBucketType.ControlValues == "DAILY") ⟫ if(siObj.GetColumnTag(iCol).IndexOf("M_") == 0 \|\| siObj.GetColumnTag(iCol).IndexOf("W_") == 0) |
| SetSpreadColumn |  | 366 | 표시/라벨 변경 | set:Visible | Visible = {?false} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == "DAILY") ⟫ if(cboBucketType.ControlValues == "WEEKLY") ⟫ if(siObj.GetColumnTag(iCol).IndexOf("D_") == 0) |
| SetSpreadColumn |  | 369 | 표시/라벨 변경 | set:Visible | Visible = {?true} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == "DAILY") ⟫ if(cboBucketType.ControlValues == "WEEKLY") ⟫ else!(siObj.GetColumnTag(iCol).IndexOf("D_") == 0) ⟫ if(siObj.GetColumnTag(iCol).IndexOf("W_") == 0) |
| SetSpreadColumn |  | 373 | 표시/라벨 변경 | set:Visible | Visible = {?chkSum.Checked} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == "DAILY") ⟫ if(cboBucketType.ControlValues == "WEEKLY") ⟫ if(siObj.GetColumnTag(iCol).IndexOf("M_") == 0) |
| SetSpreadColumn |  | 378 | 표시/라벨 변경 | set:Visible | Visible = {?false} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == "DAILY") ⟫ else!(cboBucketType.ControlValues == "WEEKLY") ⟫ if(cboBucketType.ControlValues == "MONTHLY") ⟫ if(siObj.GetColumnTag(iCol).IndexOf("D_") == 0 \|\| siObj.GetColumnTag(iCol).IndexOf("W_") == 0) |
| SetSpreadColumn |  | 382 | 표시/라벨 변경 | set:Visible | Visible = {?true} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == "DAILY") ⟫ else!(cboBucketType.ControlValues == "WEEKLY") ⟫ if(cboBucketType.ControlValues == "MONTHLY") ⟫ else!(siObj.GetColumnTag(iCol).IndexOf("D_") == 0 \|\| siObj.GetColumnTag(iCol).IndexOf("W_") == 0) ⟫ if(siObj.GetColumnTag(iCol).IndexOf("M_") == 0) |
| InitializeComponent |  | 892 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 893 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 894 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 895 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Global PSI | META+코드연결 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (5 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","SetChangedControl","425","derived","biz","CommonData.CommonDataList [code=FromSiteByDivision]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.FromSiteByDivision:Type.FromSiteByDivision] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","SetChangedControl","450","derived","biz","CommonData.CommonDataList [code=ToSiteByDivision]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.ToSiteByDivision:Type.ToSiteByDivision] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","FindData_Main","575","ctor","fox","SCP.SCP0031_GET_GLOBAL_PSI","SCP.SCP0031_GET_GLOBAL_PSI","MATCH","SP SCP0031_GET_GLOBAL_PSI","EXEC:SCP0031_GET_GLOBAL_PSI, REF:STRING_SPLIT, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_SYS_CALENDAR_M, INSERT:#TBLDYNAMICPIVOT_SCP0031_NICKITEM, SELECT:SCM_MST_ITEM_SN, INSERT:#TBLDYNAMICPIVOT_SCP0031_RANK, SELECT:SCP_ANL_PSI_GLOBAL, INSERT:#TBLDYNAMICPIVOT_SCP0031_ITEM, SELECT:#TBLDYNAMICPIVOT_SCP0031_RANK, REF:UF_FX_STRING_SPLIT, SELECT:#TBLDYNAMICPIVOT_SCP0031_NICKITEM, INSERT:#TBLDYNAMICPIVOT_SCP0031_MEASURE, SELECT:SCM_MST_SHEET_MEASURE, CREATE:#TBLDYNAMICPIVOT_SCP0031, CREATE:#TBLDYNAMICPIVOT_SCP0031_RESULT, DYNAMIC@SCP0031_GET_GLOBAL_PSI, INSERT:#TBLDYNAMICPIVOT_SCP0031_TEMP, SELECT:SCP_ANL_WORKING_TIME, SELECT:SCP_ANL_TACT_TIME, INSERT:#TBLDYNAMICPIVOT_SCP0031_RESULT, SELECT:#TBLDYNAMICPIVOT_SCP0031, INSERT:#TBLDYNAMICPIVOT_SCP0031_LOAD, SELECT:#TBLDYNAMICPIVOT_SCP0031_TEMP, SELECT:#TBLDYNAMICPIVOT_SCP0031_MEASURE, INSERT:#TBLDYNAMICPIVOT_SCP0031, SELECT:#TBLDYNAMICPIVOT_SCP0031_LOAD, SELECT:SCM_DNM_PRODUCT_RESULT_V, SELECT:SCP_MST_FINAL_ITEM, SELECT:#TBLDYNAMICPIVOT_SCP0031_RESULT, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_MST_SITE, SELECT:SCM_DNM_EXFACTORY_RESULT, SELECT:DM_PLN_SALES_PLAN_RESULT, INSERT:#TBLDYNAMICPIVOT_SCP0031_FNL, SELECT:#TBLDYNAMICPIVOT_SCP0031_FNL, UPDATE:A, REF:FN_GET_DIVISION_DIV, SELECT:SCM_MST_DIVISION","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","GetBucketType","805","ctor","fox","DM.DM0003_GET_BUCKET_TYPE_CODE","DM.DM0003_GET_BUCKET_TYPE_CODE","MATCH","SP DM0003_GET_BUCKET_TYPE_CODE","EXEC:DM0003_GET_BUCKET_TYPE_CODE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","GetSpdTitle","827","ctor","fox","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M","",""
```

### FILE flow.csv (11 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","event","this.btnMeasure.Click","btnMeasure_Click > InitSpread > GetSpdTitle","GetSpdTitle","827","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","event","this.Load","Form_Load > CreateSpread > InitSpread > GetSpdTitle","GetSpdTitle","827","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","event","this.Load","Form_Load > InitControls > GetBucketType","GetBucketType","805","DM.DM0003_GET_BUCKET_TYPE_CODE","MATCH","SP DM0003_GET_BUCKET_TYPE_CODE","EXEC:DM0003_GET_BUCKET_TYPE_CODE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","event","this.Load","Form_Load > InitControls > SetChangedControl","SetChangedControl","425","biz:CommonData.CommonDataList [code=FromSiteByDivision]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","event","this.Load","Form_Load > InitControls > SetChangedControl","SetChangedControl","450","biz:CommonData.CommonDataList [code=ToSiteByDivision]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","event","this.cboBucketType.SelectedIndexChanged","CboBucketType_SelectedIndexChanged > InitSpread > GetSpdTitle","GetSpdTitle","827","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","event","this.chkAll.CheckedChanged","ChkAll_CheckedChanged > InitSpread > GetSpdTitle","GetSpdTitle","827","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","event","cboDivision.SelectedIndexChanged","CboDivision_SelectedIndexChanged > SetChangedControl","SetChangedControl","425","biz:CommonData.CommonDataList [code=FromSiteByDivision]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","event","cboDivision.SelectedIndexChanged","CboDivision_SelectedIndexChanged > SetChangedControl","SetChangedControl","450","biz:CommonData.CommonDataList [code=ToSiteByDivision]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","button","FindButton","FindButton > FindData_Main","FindData_Main","575","SCP.SCP0031_GET_GLOBAL_PSI","MATCH","SP SCP0031_GET_GLOBAL_PSI","EXEC:SCP0031_GET_GLOBAL_PSI, REF:STRING_SPLIT, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_SYS_CALENDAR_M, INSERT:#TBLDYNAMICPIVOT_SCP0031_NICKITEM, SELECT:SCM_MST_ITEM_SN, INSERT:#TBLDYNAMICPIVOT_SCP0031_RANK, SELECT:SCP_ANL_PSI_GLOBAL, INSERT:#TBLDYNAMICPIVOT_SCP0031_ITEM, SELECT:#TBLDYNAMICPIVOT_SCP0031_RANK, REF:UF_FX_STRING_SPLIT, SELECT:#TBLDYNAMICPIVOT_SCP0031_NICKITEM, INSERT:#TBLDYNAMICPIVOT_SCP0031_MEASURE, SELECT:SCM_MST_SHEET_MEASURE, CREATE:#TBLDYNAMICPIVOT_SCP0031, CREATE:#TBLDYNAMICPIVOT_SCP0031_RESULT, DYNAMIC@SCP0031_GET_GLOBAL_PSI, INSERT:#TBLDYNAMICPIVOT_SCP0031_TEMP, SELECT:SCP_ANL_WORKING_TIME, SELECT:SCP_ANL_TACT_TIME, INSERT:#TBLDYNAMICPIVOT_SCP0031_RESULT, SELECT:#TBLDYNAMICPIVOT_SCP0031, INSERT:#TBLDYNAMICPIVOT_SCP0031_LOAD, SELECT:#TBLDYNAMICPIVOT_SCP0031_TEMP, SELECT:#TBLDYNAMICPIVOT_SCP0031_MEASURE, INSERT:#TBLDYNAMICPIVOT_SCP0031, SELECT:#TBLDYNAMICPIVOT_SCP0031_LOAD, SELECT:SCM_DNM_PRODUCT_RESULT_V, SELECT:SCP_MST_FINAL_ITEM, SELECT:#TBLDYNAMICPIVOT_SCP0031_RESULT, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_MST_SITE, SELECT:SCM_DNM_EXFACTORY_RESULT, SELECT:DM_PLN_SALES_PLAN_RESULT, INSERT:#TBLDYNAMICPIVOT_SCP0031_FNL, SELECT:#TBLDYNAMICPIVOT_SCP0031_FNL, UPDATE:A, REF:FN_GET_DIVISION_DIV, SELECT:SCM_MST_DIVISION"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","button","FindButton","FindButton > FindData_Main > InitSpread > GetSpdTitle","GetSpdTitle","827","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
```

### FILE events.csv (12 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","405","this.btnMeasure","Click","btnMeasure_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI",".ctor","151","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","InitEvent","330","this.btnItem_Id","Click","BtnItem_Id_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","InitEvent","331","this.spdMain","CellDoubleClick","SpdMain_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","InitEvent","332","this.chkSum","CheckedChanged","ChkSum_CheckedChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","InitEvent","333","this.cboBucketType","SelectedIndexChanged","CboBucketType_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","InitEvent","335","this.chkAll","CheckedChanged","ChkAll_CheckedChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","InitEvent","337","this.spdMain","TopChange","SpdMain_TopChange","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","InitEvent","339","cboDivision","SelectedIndexChanged","CboDivision_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","InitEvent","340","cboPlanDate","SelectedIndexChanged","CboPlanDate_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","InitEvent","341","cboPlanType","SelectedIndexChanged","CboPlanType_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","InitEvent","342","cboPlanSeq","SelectedIndexChanged","CboPlanSeq_SelectedIndexChanged","+="
```

### FILE controls.csv (36 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","usrButton1","GSCM.Windows.Forms.Controls.UsrButton","","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","pnlCondition","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","pnlCondition","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","dCalendar","GSCM.Windows.Forms.Controls.UsrDateRangePicker3","usrLayoutControl2","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","chkAll","GSCM.Windows.Forms.Controls.UsrCheckBox","usrLayoutControl2","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","clbFromSite","GSCM.Windows.Forms.Controls.UsrCheckedList2","usrLayoutControl2","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","clbToSite","GSCM.Windows.Forms.Controls.UsrCheckedList2","usrLayoutControl2","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","chkSum","GSCM.Windows.Forms.Controls.UsrCheckBox","usrLayoutControl2","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","btnMeasure","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","btnItem_Id","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","txtItemId","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","cboDivision","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","cboBucketType","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","cboPlanDate","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","cboPlanType","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","cboPlanSeq","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","txtNickName","System.Windows.Forms.TextBox","usrLayoutControl2","49"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","50"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","lblCombo1","DevExpress.XtraLayout.LayoutControlItem","","51"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","lblItemId","DevExpress.XtraLayout.LayoutControlItem","","52"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","layoutControlItem3","DevExpress.XtraLayout.LayoutControlItem","","53"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","layoutControlItem4","DevExpress.XtraLayout.LayoutControlItem","","54"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","PlanDate","DevExpress.XtraLayout.LayoutControlItem","","55"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","PlanType","DevExpress.XtraLayout.LayoutControlItem","","56"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","SEQ","DevExpress.XtraLayout.LayoutControlItem","","57"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","layoutControlItem2","DevExpress.XtraLayout.LayoutControlItem","","58"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","lblBucket","DevExpress.XtraLayout.LayoutControlItem","","59"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","60"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","layoutControlItem13","DevExpress.XtraLayout.LayoutControlItem","","61"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","emptySpaceItem3","DevExpress.XtraLayout.EmptySpaceItem","","62"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","lblToSite","DevExpress.XtraLayout.LayoutControlItem","","63"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","layoutControlItem1","DevExpress.XtraLayout.LayoutControlItem","","64"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","layoutControlItem5","DevExpress.XtraLayout.LayoutControlItem","","65"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","layoutControlItem7","DevExpress.XtraLayout.LayoutControlItem","","66"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","67"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","spdMain","FarPoint.Win.Spread.FpSpread","this","68"
```

### FILE props.csv (75 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","124","usrButton1","Size","new System.Drawing.Size(75, 23)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","133","pnlCondition","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","136","pnlCondition","Size","new System.Drawing.Size(1415, 75)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","138","pnlCondition","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","157","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","162","usrLayoutControl2","Size","new System.Drawing.Size(1415, 75)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","164","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","205","dCalendar","Size","new System.Drawing.Size(210, 22)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","245","chkAll","Size","new System.Drawing.Size(33, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","248","chkAll","Text","""ALL"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","285","clbFromSite","Size","new System.Drawing.Size(191, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","327","clbToSite","Size","new System.Drawing.Size(162, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","364","chkSum","Size","new System.Drawing.Size(280, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","367","chkSum","Text","""Sum"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","399","btnMeasure","Size","new System.Drawing.Size(39, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","437","btnItem_Id","Size","new System.Drawing.Size(39, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","473","txtItemId","Size","new System.Drawing.Size(168, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","507","cboDivision","Size","new System.Drawing.Size(182, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","543","cboBucketType","Size","new System.Drawing.Size(129, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","579","cboPlanDate","Size","new System.Drawing.Size(172, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","615","cboPlanType","Size","new System.Drawing.Size(151, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","651","cboPlanSeq","Size","new System.Drawing.Size(105, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","659","txtNickName","Size","new System.Drawing.Size(76, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","685","layoutControlGroup2","Size","new System.Drawing.Size(1415, 75)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","690","lblCombo1","Control","this.cboDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","694","lblCombo1","Size","new System.Drawing.Size(237, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","695","lblCombo1","Text","""Division*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","702","lblItemId","Control","this.txtItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","706","lblItemId","Size","new System.Drawing.Size(218, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","707","lblItemId","Text","""Material"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","714","layoutControlItem3","Control","this.btnMeasure"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","719","layoutControlItem3","Size","new System.Drawing.Size(43, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","726","layoutControlItem4","Control","this.btnItem_Id"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","731","layoutControlItem4","Size","new System.Drawing.Size(43, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","738","PlanDate","Control","this.cboPlanDate"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","742","PlanDate","Size","new System.Drawing.Size(237, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","743","PlanDate","Text","""Plan-date*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","750","PlanType","Control","this.cboPlanType"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","754","PlanType","Size","new System.Drawing.Size(218, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","755","PlanType","Text","""Plan-type*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","762","SEQ","Control","this.cboPlanSeq"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","767","SEQ","Size","new System.Drawing.Size(142, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","769","SEQ","Text","""Seq*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","776","layoutControlItem2","Control","this.chkSum"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","779","layoutControlItem2","Size","new System.Drawing.Size(284, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","787","lblBucket","Control","this.cboBucketType"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","793","lblBucket","Size","new System.Drawing.Size(174, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","795","lblBucket","Text","""Bucket"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","805","emptySpaceItem1","Size","new System.Drawing.Size(241, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","810","layoutControlItem13","Control","this.txtNickName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","815","layoutControlItem13","Size","new System.Drawing.Size(142, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","817","layoutControlItem13","Text","""Nick Name"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","827","emptySpaceItem3","Size","new System.Drawing.Size(43, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","832","lblToSite","Control","this.clbToSite"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","836","lblToSite","Size","new System.Drawing.Size(221, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","838","lblToSite","Text","""To Site"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","843","layoutControlItem1","Control","this.clbFromSite"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","848","layoutControlItem1","Size","new System.Drawing.Size(250, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","850","layoutControlItem1","Text","""From Site"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","855","layoutControlItem5","Control","this.chkAll"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","858","layoutControlItem5","Size","new System.Drawing.Size(37, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","866","layoutControlItem7","Control","this.dCalendar"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","871","layoutControlItem7","Size","new System.Drawing.Size(260, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","873","layoutControlItem7","Text","""Period*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","921","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","926","spdMain","Size","new System.Drawing.Size(1415, 574)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","938","this","Text","""Shipment Plan SEMI"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","SetSpreadColumn","357","siObj.ActiveSheet.Columns[iCol]","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","SetSpreadColumn","361","siObj.ActiveSheet.Columns[iCol]","Visible","chkSum.Checked"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","SetSpreadColumn","366","siObj.ActiveSheet.Columns[iCol]","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","SetSpreadColumn","369","siObj.ActiveSheet.Columns[iCol]","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","SetSpreadColumn","373","siObj.ActiveSheet.Columns[iCol]","Visible","chkSum.Checked"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","SetSpreadColumn","378","siObj.ActiveSheet.Columns[iCol]","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","SetSpreadColumn","382","siObj.ActiveSheet.Columns[iCol]","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","BtnItem_Id_Click","935","txtItemId","Text","itemId"
```

### FILE grid_effective.csv (19 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"Global PSI","META+코드연결","CELL_ITEM_ID","Cell Item ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Global PSI","META+코드연결","CELL_QTY_PACK","Cell qty/Pack","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Global PSI","META+코드연결","DEPT_NAME","Team","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Global PSI","META+코드연결","DIVISION_ID","Division","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Global PSI","META+코드연결","FROM_BOH_QTY","BOH (From Site)","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Global PSI","META+코드연결","FROM_SITE_DESCRIPTION","From Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Global PSI","META+코드연결","INCOTERMS","Incoterms","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Global PSI","META+코드연결","ITEM_ID","Material","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Global PSI","META+코드연결","LT_DAY","L/T(Day)","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Global PSI","META+코드연결","measure","Measure","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Global PSI","META+코드연결","MEASURE_COLOR","MEASURE_COLOR","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Global PSI","META+코드연결","measure_label","Measure","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Global PSI","META+코드연결","MEASURE_ORDER_NO","MEASURE_ORDER_NO","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Global PSI","META+코드연결","NICK_NAME","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Global PSI","META+코드연결","OPERATION_GROUP","Operation Group","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Global PSI","META+코드연결","OPERATION_GROUP_NAME","Operation Group","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Global PSI","META+코드연결","TO_BOH_QTY","BOH (To Site)","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Global PSI","META+코드연결","TO_SITE_DESCRIPTION","To Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Global PSI","META+코드연결","TRANSPORT_MODE_LINE","Trans Mode or Line","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
```

### FILE grid_code.csv (33 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","CreateSpread","232","Global PSI","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Global PSI ¦ Global PSI ¦ 3 ¦ 1 ¦ 20","","","spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 3 ¦ 1 ¦ 20"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","CreateSpread","233","Global PSI","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?spdMain.ActiveSheetIndex}","","","spdMain.Name ¦ spdMain.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","CreateSpread","234","Global PSI","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","InitSpread","241","Global PSI","SHEET","InitSheet","HARDCODED","","","","Global PSI","","","SpdSheet.shtMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","InitSpread","244","Global PSI","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:spdInfo} ¦ 3","siObj,iColumnHeaderRowCount","","spdInfo ¦ 3"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","InitSpread","245","Global PSI","LOCAL_METHOD","local:InitSpreadDateColumn","EXPR","","","","{p:spdInfo} ¦ {?spdInfo.nIdxData}","","","spdInfo ¦ spdInfo.nIdxData"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","InitSpread","247","Global PSI","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)}","","","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","InitSpreadDateColumn","282","","COLUMN","AddTextColumn","DB_DRIVEN","{?dr[DefMain.COLUMN_LABEL_NAME]}","{?dr[DefMain.COLUMN_NAME]}","","{?dr[DefMain.COLUMN_LABEL_NAME]} ¦ {?dr[DefMain.COLUMN_NAME]} ¦ {?FPMerge.None} ¦ 0 ¦ {?false}","sHeaderText,sFieldName,merge,fWidth,bVisible","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sColumnName.IndexOf(""B_"") > 0)","sColumnLabelname ¦ sColumnName ¦ FPMerge.None ¦ 0 ¦ false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","InitSpreadDateColumn","286","","COLUMN","AddNumColumn","DB_DRIVEN","{?dr[DefMain.COLUMN_LABEL_NAME]}","{?dr[DefMain.COLUMN_NAME]}","","{?dr[DefMain.COLUMN_LABEL_NAME]} ¦ {?dr[DefMain.COLUMN_NAME]} ¦ {?FPMerge.None} ¦ 70 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sColumnName.IndexOf(""B_"") > 0)","sColumnLabelname ¦ sColumnName ¦ FPMerge.None ¦ 70 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","InitSpreadDateColumn","290","","OVERRIDE","set:ForeColor","EXPR","","","","{?sDayCode == ""SAT""? Color.Blue : Color.Red}","ForeColor","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sColumnName.IndexOf(""B_"") > 0) ⟫ if(sDayCode == ""SAT""|| sDayCode == ""SUN"")","sDayCode == DefMainLabel.Saturday ? Color.Blue : Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","InitSpreadDateColumn","296","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","0 ¦ {p:nIdxData} || {?iLargeStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefMain.LARGE_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sLargeSpanName != sLargeLabelName)","0 ¦ iLargeStartCol ¦ 1 ¦ iLargeSpanCnt ¦ 20 ¦ sLargeSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","InitSpreadDateColumn","297","","OTHER","ColumnHeaderSpan","EXPR","","","","1 ¦ {p:nIdxData} || {?iLargeStartCol}0 ¦ 2 ¦ 1 ¦ 20 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sLargeSpanName != sLargeLabelName)","1 ¦ iLargeStartCol ¦ 2 ¦ 1 ¦ 20 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","InitSpreadDateColumn","302","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","1 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefMain.SMALL_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sLargeSpanName != sLargeLabelName)","1 ¦ iSmallStartCol ¦ 1 ¦ iSmallSpanCnt ¦ 20 ¦ sSmallSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","InitSpreadDateColumn","303","","OTHER","ColumnHeaderSpan","EXPR","","","","2 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 1 ¦ 30 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sLargeSpanName != sLargeLabelName)","2 ¦ iSmallStartCol ¦ 1 ¦ 1 ¦ 30 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","InitSpreadDateColumn","310","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","1 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefMain.SMALL_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sLargeSpanName != sLargeLabelName) ⟫ if(sSmallSpanName != sSmallLabelName)","1 ¦ iSmallStartCol ¦ 1 ¦ iSmallSpanCnt ¦ 20 ¦ sSmallSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","InitSpreadDateColumn","311","","OTHER","ColumnHeaderSpan","EXPR","","","","2 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 1 ¦ 20 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sLargeSpanName != sLargeLabelName) ⟫ if(sSmallSpanName != sSmallLabelName)","2 ¦ iSmallStartCol ¦ 1 ¦ 1 ¦ 20 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","InitSpreadDateColumn","321","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","1 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefMain.SMALL_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ iSmallStartCol ¦ 1 ¦ iSmallSpanCnt ¦ 20 ¦ sSmallSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","InitSpreadDateColumn","322","","OTHER","ColumnHeaderSpan","EXPR","","","","2 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 1 ¦ 20 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","2 ¦ iSmallStartCol ¦ 1 ¦ 1 ¦ 20 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","InitSpreadDateColumn","323","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","0 ¦ {p:nIdxData} || {?iLargeStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefMain.LARGE_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","0 ¦ iLargeStartCol ¦ 1 ¦ iLargeSpanCnt ¦ 20 ¦ sLargeSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","InitSpreadDateColumn","324","","OTHER","ColumnHeaderSpan","EXPR","","","","1 ¦ {p:nIdxData} || {?iLargeStartCol}0 ¦ 2 ¦ 1 ¦ 20 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ iLargeStartCol ¦ 2 ¦ 1 ¦ 20 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","SetSpreadColumn","357","","OVERRIDE","set:Visible","EXPR","","","","{?true}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ if(cboBucketType.ControlValues == ""DAILY"") ⟫ if(siObj.GetColumnTag(iCol).IndexOf(""D_"") == 0 || siObj.GetColumnTag(iCol).IndexOf(""W_"") == 0)","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","SetSpreadColumn","361","","OVERRIDE","set:Visible","EXPR","","","","{?chkSum.Checked}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ if(cboBucketType.ControlValues == ""DAILY"") ⟫ if(siObj.GetColumnTag(iCol).IndexOf(""M_"") == 0 || siObj.GetColumnTag(iCol).IndexOf(""W_"") == 0)","chkSum.Checked"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","SetSpreadColumn","366","","OVERRIDE","set:Visible","EXPR","","","","{?false}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == ""DAILY"") ⟫ if(cboBucketType.ControlValues == ""WEEKLY"") ⟫ if(siObj.GetColumnTag(iCol).IndexOf(""D_"") == 0)","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","SetSpreadColumn","369","","OVERRIDE","set:Visible","EXPR","","","","{?true}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == ""DAILY"") ⟫ if(cboBucketType.ControlValues == ""WEEKLY"") ⟫ else!(siObj.GetColumnTag(iCol).IndexOf(""D_"") == 0) ⟫ if(siObj.GetColumnTag(iCol).IndexOf(""W_"") == 0)","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","SetSpreadColumn","373","","OVERRIDE","set:Visible","EXPR","","","","{?chkSum.Checked}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == ""DAILY"") ⟫ if(cboBucketType.ControlValues == ""WEEKLY"") ⟫ if(siObj.GetColumnTag(iCol).IndexOf(""M_"") == 0)","chkSum.Checked"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","SetSpreadColumn","378","","OVERRIDE","set:Visible","EXPR","","","","{?false}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == ""DAILY"") ⟫ else!(cboBucketType.ControlValues == ""WEEKLY"") ⟫ if(cboBucketType.ControlValues == ""MONTHLY"") ⟫ if(siObj.GetColumnTag(iCol).IndexOf(""D_"") == 0 || siObj.GetColumnTag(iCol).IndexOf(""W_"") == 0)","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","SetSpreadColumn","382","","OVERRIDE","set:Visible","EXPR","","","","{?true}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == ""DAILY"") ⟫ else!(cboBucketType.ControlValues == ""WEEKLY"") ⟫ if(cboBucketType.ControlValues == ""MONTHLY"") ⟫ else!(siObj.GetColumnTag(iCol).IndexOf(""D_"") == 0 || siObj.GetColumnTag(iCol).IndexOf(""W_"") == 0) ⟫ if(siObj.GetColumnTag(iCol).IndexOf(""M_"") == 0)","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","CboBucketType_SelectedIndexChanged","869","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)}","","if(chkAll.Checked) ⟫ if(siMain != null)","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","ChkSum_CheckedChanged","880","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)}","","if(siMain != null)","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","892","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","893","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","894","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs","SCP0031_GlobalPSI","InitializeComponent","895","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (22 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","InitControls","181","dr","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","InitControls","188","dataRow","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","InitControls","188","dr","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","InitControls","189","dataRow","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","InitControls","189","dr","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","SetChangedControl","425","UserInfoContext.Current","NowGroupID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","SetChangedControl","432","dr1","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","SetChangedControl","433","dr1","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","SetChangedControl","441","drRow","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","SetChangedControl","441","drtmp","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","SetChangedControl","442","drRow","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","SetChangedControl","442","drtmp","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","SetChangedControl","450","UserInfoContext.Current","NowGroupID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","SetChangedControl","457","dr1","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","SetChangedControl","458","dr1","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","SetChangedControl","466","drRow","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","SetChangedControl","466","drtmp","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","SetChangedControl","467","drRow","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","SetChangedControl","467","drtmp","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCP0031_GlobalPSI","Set_SumValues","634","dsBinding.Tables[0].Columns","measure","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCPPlan","GetPeriodRange","1062","dtPlanPeriodRange.Rows[0]","HORIZON_END_DATE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs","SCPPlan","GetPeriodRange","1063","dtPlanPeriodRange.Rows[0]","DIFF_WEEK","[]"
```

### FILE commented_calls.csv (0 rows)
```csv
"variant","file","line","kind","candidate","key","status"
```

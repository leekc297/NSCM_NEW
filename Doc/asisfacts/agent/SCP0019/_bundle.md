# SCP0019 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.csproj | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.csproj | 1529 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.csproj | 927 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| button:FindButton | FindButton > FindData_Main | 713 | SCP.SCP0019_GET_WORKING_TIME | MATCH | SP SCP0019_GET_WORKING_TIME |
| button:FindButton | FindButton > FindData_Main > InitSpread > GetSpdTitle | 1494 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| button:SaveButton | SaveButton > SaveData_Main > FindData_Main | 713 | SCP.SCP0019_GET_WORKING_TIME | MATCH | SP SCP0019_GET_WORKING_TIME |
| button:SaveButton | SaveButton > SaveData_Main | 929 | SCP.SCP0019_SAVE_WORKING_TIME_ROW | MATCH | SP SCP0019_SAVE_WORKING_TIME_ROW |
| button:SaveButton | SaveButton > SaveData_Main | 930 | SCP.SCP0019_SAVE_WORKING_TIME_ROW | MATCH | SP SCP0019_SAVE_WORKING_TIME_ROW |
| button:SaveButton | SaveButton > SaveData_Main | 931 | SCP.SCP0019_SAVE_WORKING_TIME_ROW | MATCH | SP SCP0019_SAVE_WORKING_TIME_ROW |
| button:SaveButton | SaveButton > SaveData_Main > FindData_Main > InitSpread > GetSpdTitle | 1494 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| event:this.Load | Form_Load > InitControls > GetBucketType | 574 | DM.DM0003_GET_BUCKET_TYPE_CODE | MATCH | SP DM0003_GET_BUCKET_TYPE_CODE |
| event:this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | 1494 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| unreached:(진입점 미연결) | <field:dtDayWeek> | 59 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| unreached:(진입점 미연결) | GetDivision | 1456 | SCM.SCM0001_GET_DIVISION | MATCH | SP SCM0001_GET_DIVISION |
| unreached:(진입점 미연결) | SetChangedPeriod | 1464 | biz:CommonData.CommonDataList [code=PERIOD_{p:value}] | BIZ_MATCH |  |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH | 1 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER, UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |
| biz:CommonData.CommonDataList [code=PERIOD_{p:value}] | BIZ_MATCH | 1 |  |  |  |
| DM.DM0003_GET_BUCKET_TYPE_CODE | MATCH | 1 | SP DM0003_GET_BUCKET_TYPE_CODE | EXEC:DM0003_GET_BUCKET_TYPE_CODE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |  |
| SCM.SCM0001_GET_DIVISION | MATCH | 1 | SP SCM0001_GET_DIVISION | EXEC:SCM0001_GET_DIVISION, SELECT:SCM_MST_DIVISION |  |
| SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | 1 | SP SCP0009_GET_SHEET_CALENDAR_3SPAN | EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M |  |
| SCP.SCP0019_GET_WORKING_TIME | MATCH | 1 | SP SCP0019_GET_WORKING_TIME | EXEC:SCP0019_GET_WORKING_TIME, INSERT:#TBLDYNAMICPIVOT_SCP0019, SELECT:SCP_MST_WORKING_TIME, SELECT:SCM_MST_SITE, SELECT:SCM_SYS_CALENDAR_M, REF:STRING_SPLIT, SELECT:SCM_MST_LINE_OSP, SELECT:SCP_MST_WORKING_TIME_DEFAULT, DYNAMIC@SCP0019_GET_WORKING_TIME |  |
| SCP.SCP0019_SAVE_WORKING_TIME_ROW | MATCH | 3 | SP SCP0019_SAVE_WORKING_TIME_ROW | EXEC:SCP0019_SAVE_WORKING_TIME_ROW, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, EXEC:PR_SCP_MST_WORKING_TIME_HIST, MERGE:SCP_MST_WORKING_TIME, DELETE:SCP_MST_WORKING_TIME, MERGE:SCP_MST_WORKING_TIME_DEFAULT, DELETE:SCP_MST_WORKING_TIME_DEFAULT, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCP_MST_WORKING_TIME_H |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| GetDayOfWeek | row | COLUMN_NAME |
| GetDayOfWeek | dr | DAY_CODE |
| SaveData_Main | dr | A, p_active_flag, p_division_id, p_plant_site_id, p_factory_id, p_operation_id, p_line_id, p_created_by, p_last_updated_by, p_loc_flag, p_yyyymmdd, p_working_time, p_is_save_defalut, p_working_time_default, debug_mode |
| SaveData_Main | dsInput.Tables[0].Rows[0] | p_loc_flag |
| SaveData_Main | dsInput.Tables[0].Rows[nRowCnt - 1] | p_loc_flag |
| SaveData_Main | row | A |
| SetChangedPeriod | dt.Rows[0] | FROM_VALUE, TO_VALUE |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| GetSpdTitle | InitSpread:244 | SpreadInfo.GetSpdTitle | COLUMN_NAME, SORT_ORDER_NO |
| SetSheetHeaderColumn | InitSpread:283 | SpreadInfo.SetSheetHeaderColumn | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |
| InitSpreadDateColumn | InitSpread:286 | SpreadInfo.InitSpreadDateColumn | COLUMN_LABEL_NAME, COLUMN_NAME, DAY_CODE, LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME |
| GetCheckedListValue | RefreshPlantSiteByDivision:594, RefreshBuilding:603, RefreshLine:617, RefreshLine:618, RefreshLine:619, RefreshLine:624, FindData_Main:685, FindData_Main:686 | CString.GetCheckedListValue | CODE |
| GetChanges | SaveData_Main:932 | FPExtensions.GetChanges | ROW_ID |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this | Load | Form_Load | .ctor:155 |
| spdMain | CellDoubleClick | SpdMain_CellDoubleClick | InitEvent:381 |
| spdMain | TopChange | SpdMain_TopChange | InitEvent:382 |
| cboBucketType | SelectedIndexChanged | cboBucketType_SelectedIndexChanged | InitEvent:383 |
| chkSum | CheckedChanged | chkSum_CheckedChanged | InitEvent:384 |
| cboDivision | SelectedIndexChanged | CboDivision_SelectedIndexChanged | InitEvent:387 |
| clbPlantSite | SelectedIndexChanged | ClbPlantSite_SelectedIndexChanged | InitEvent:388 |
| clbBuilding | SelectedIndexChanged | ClbBuilding_SelectedIndexChanged | InitEvent:389 |
| clbOperation | SelectedIndexChanged | ClbOperation_SelectedIndexChanged | InitEvent:390 |
| cboDayWeek | SelectedIndexChanged | CboDayWeek_SelectedIndexChanged | InitEvent:392 |
| btnInput | Click | BtnInput_Click | InitEvent:394 |

## 6. 컨트롤 (36개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 11 | layoutControlItem7, layoutControlItem9, layoutControlItem4, layoutControlItem1, layoutControlItem10, layoutControlItem5, layoutControlItem3, layoutControlItem8, layoutControlItem11, lblBucket, layoutControlItem2 |
| EmptySpaceItem | 8 | emptySpaceItem2, emptySpaceItem4, emptySpaceItem9, emptySpaceItem10, emptySpaceItem1, emptySpaceItem3, emptySpaceItem5, emptySpaceItem6 |
| UsrCheckedList | 4 | clbLine, clbOperation, clbBuilding, clbPlantSite |
| UsrCombo | 3 | cboDayWeek, cboDivision, cboBucketType |
| UsrButton | 2 | usrButton1, btnInput |
| UsrConditionPanel | 1 | usrConditionPanel1 |
| UsrLayoutControl | 1 | usrLayoutControl2 |
| TextBox | 1 | txtInpuValue |
| UsrCheckBox | 1 | chkSum |
| LayoutControlGroup | 1 | layoutControlGroup2 |
| FpSpread | 1 | spdMain |
| SheetView | 1 | spdMain_Sheet1 |
| UsrDateRangePicker3 | 1 | dCalendar |

## 7. 확인 필요 (0건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 6 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 14 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.TB_FX_Favorite | 13 | dbmeta_dbo_TB_FX_Favorite.csv |
| dbo.TB_FX_GroupMenuAuth | 13 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| dbo.TB_FX_MenuItemInfo | 1 | dbmeta_dbo_TB_FX_MenuItemInfo.csv |
| dbo.TB_FX_ProgramInfo | 1 | dbmeta_dbo_TB_FX_ProgramInfo.csv |
| dbo.TB_FX_SearchCondition | 152 | dbmeta_dbo_TB_FX_SearchCondition.csv |

## 9. 주석/비활성 처리된 호출 (2건, 활성 집계 제외)
| 줄 | 값 | 상태 |
|---:|---|---|
| 1510 | SCP.SCM0001_GET_SCP_PERIOD | commented:MATCH |
| 1509 | SCP.GET_DATE_RANGE_1MONTH | commented:MATCH |

## 10. Division별 Grid 정의 (메타 규칙 전개, 상세 grid_rule.csv)
규칙: DIVISION_ID 빈값=전체 / VISIBLE_FLAG·VALID_YN='Y' / USER_SELECTABLE_FLAG='N'=필수 / DEFAULT_FLAG='Y'=기본 / 그 외=선택. 셀 값은 `필수+기본/선택` 컬럼 수.

| 테이블 | 프로그램 | 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCM_MST_SHEET_COLUMNS | SCP0019 | Working Time | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 |

실제 SP 실행 결과와 매칭되는 시트가 없습니다 (grid 단계 미실행 또는 시트명 불일치).

## 11. 코드로 정의된 Grid — 구성 방식: **HYBRID: META(프레임워크) + DB루프(코드) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: Working Time
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumn@InitSpread:283
- 화면이 직접 정의한 Grid 메서드(프레임워크와 이름만 같음, 내부 코드가 위 표에 전개됨): InitSpreadDateColumn, SetSpreadColumn

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| InitSpreadDateColumn |  | 336 | DB루프 | AddNumColumn | {?dr[DefColumns.COLUMN_LABEL_NAME]} | {?dr[DefColumns.COLUMN_NAME]} | foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sColumnName.IndexOf("B_") > 0) |
| InitSpreadDateColumn |  | 340 | 표시/라벨 변경 | set:ForeColor | ForeColor = {?sDayCode == "SAT"? Color.Blue : Color.Red} |  | foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sColumnName.IndexOf("B_") > 0) ⟫ if(sDayCode == "SAT"\|\| sDayCode == "SUN") |
| SetSpreadColumn |  | 530 | 표시/라벨 변경 | set:Visible | Visible = {?true} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ if(cboBucketType.ControlValues == "DAILY") ⟫ if(siObj.GetColumnTag(iCol).IndexOf("D_") == 0 \|\| siObj.GetColumnTag(iCol).IndexOf("W_") == 0) |
| SetSpreadColumn |  | 535 | 표시/라벨 변경 | set:Visible | Visible = {?chkSum.Checked} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ if(cboBucketType.ControlValues == "DAILY") ⟫ if(siObj.GetColumnTag(iCol).IndexOf("M_") == 0 \|\| siObj.GetColumnTag(iCol).IndexOf("W_") == 0) |
| SetSpreadColumn |  | 542 | 표시/라벨 변경 | set:Visible | Visible = {?false} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == "DAILY") ⟫ if(cboBucketType.ControlValues == "WEEKLY") ⟫ if(siObj.GetColumnTag(iCol).IndexOf("D_") == 0) |
| SetSpreadColumn |  | 546 | 표시/라벨 변경 | set:Visible | Visible = {?true} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == "DAILY") ⟫ if(cboBucketType.ControlValues == "WEEKLY") ⟫ else!(siObj.GetColumnTag(iCol).IndexOf("D_") == 0) ⟫ if(siObj.GetColumnTag(iCol).IndexOf("W_") == 0) |
| SetSpreadColumn |  | 551 | 표시/라벨 변경 | set:Visible | Visible = {?chkSum.Checked} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == "DAILY") ⟫ if(cboBucketType.ControlValues == "WEEKLY") ⟫ if(siObj.GetColumnTag(iCol).IndexOf("M_") == 0) |
| SetSpreadColumn |  | 558 | 표시/라벨 변경 | set:Visible | Visible = {?false} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == "DAILY") ⟫ else!(cboBucketType.ControlValues == "WEEKLY") ⟫ if(cboBucketType.ControlValues == "MONTHLY") ⟫ if(siObj.GetColumnTag(iCol).IndexOf("D_") == 0 \|\| siObj.GetColumnTag(iCol).IndexOf("W_") == 0) |
| SetSpreadColumn |  | 562 | 표시/라벨 변경 | set:Visible | Visible = {?true} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == "DAILY") ⟫ else!(cboBucketType.ControlValues == "WEEKLY") ⟫ if(cboBucketType.ControlValues == "MONTHLY") ⟫ else!(siObj.GetColumnTag(iCol).IndexOf("D_") == 0 \|\| siObj.GetColumnTag(iCol).IndexOf("W_") == 0) ⟫ if(siObj.GetColumnTag(iCol).IndexOf("M_") == 0) |
| InitializeComponent |  | 755 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 756 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 757 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 758 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Working Time | META+코드연결 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (9 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","<field:dtDayWeek>","59","derived","biz","CommonData.CommonDataList [code=LookupCommon]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.LookupCommon:Type.LookupCommon] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","GetBucketType","574","ctor","fox","DM.DM0003_GET_BUCKET_TYPE_CODE","DM.DM0003_GET_BUCKET_TYPE_CODE","MATCH","SP DM0003_GET_BUCKET_TYPE_CODE","EXEC:DM0003_GET_BUCKET_TYPE_CODE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","FindData_Main","713","ctor","fox","SCP.SCP0019_GET_WORKING_TIME","SCP.SCP0019_GET_WORKING_TIME","MATCH","SP SCP0019_GET_WORKING_TIME","EXEC:SCP0019_GET_WORKING_TIME, INSERT:#TBLDYNAMICPIVOT_SCP0019, SELECT:SCP_MST_WORKING_TIME, SELECT:SCM_MST_SITE, SELECT:SCM_SYS_CALENDAR_M, REF:STRING_SPLIT, SELECT:SCM_MST_LINE_OSP, SELECT:SCP_MST_WORKING_TIME_DEFAULT, DYNAMIC@SCP0019_GET_WORKING_TIME","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SaveData_Main","929","prop","fox","SCP.SCP0019_SAVE_WORKING_TIME_ROW","SCP.SCP0019_SAVE_WORKING_TIME_ROW","MATCH","SP SCP0019_SAVE_WORKING_TIME_ROW","EXEC:SCP0019_SAVE_WORKING_TIME_ROW, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, EXEC:PR_SCP_MST_WORKING_TIME_HIST, MERGE:SCP_MST_WORKING_TIME, DELETE:SCP_MST_WORKING_TIME, MERGE:SCP_MST_WORKING_TIME_DEFAULT, DELETE:SCP_MST_WORKING_TIME_DEFAULT, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCP_MST_WORKING_TIME_H","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SaveData_Main","930","prop","fox","SCP.SCP0019_SAVE_WORKING_TIME_ROW","SCP.SCP0019_SAVE_WORKING_TIME_ROW","MATCH","SP SCP0019_SAVE_WORKING_TIME_ROW","EXEC:SCP0019_SAVE_WORKING_TIME_ROW, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, EXEC:PR_SCP_MST_WORKING_TIME_HIST, MERGE:SCP_MST_WORKING_TIME, DELETE:SCP_MST_WORKING_TIME, MERGE:SCP_MST_WORKING_TIME_DEFAULT, DELETE:SCP_MST_WORKING_TIME_DEFAULT, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCP_MST_WORKING_TIME_H","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SaveData_Main","931","prop","fox","SCP.SCP0019_SAVE_WORKING_TIME_ROW","SCP.SCP0019_SAVE_WORKING_TIME_ROW","MATCH","SP SCP0019_SAVE_WORKING_TIME_ROW","EXEC:SCP0019_SAVE_WORKING_TIME_ROW, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, EXEC:PR_SCP_MST_WORKING_TIME_HIST, MERGE:SCP_MST_WORKING_TIME, DELETE:SCP_MST_WORKING_TIME, MERGE:SCP_MST_WORKING_TIME_DEFAULT, DELETE:SCP_MST_WORKING_TIME_DEFAULT, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCP_MST_WORKING_TIME_H","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","GetDivision","1456","ctor","fox","SCM.SCM0001_GET_DIVISION","SCM.SCM0001_GET_DIVISION","MATCH","SP SCM0001_GET_DIVISION","EXEC:SCM0001_GET_DIVISION, SELECT:SCM_MST_DIVISION","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SetChangedPeriod","1464","derived","biz","CommonData.CommonDataList [code=PERIOD_{p:value}]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","GetSpdTitle","1494","ctor","fox","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M","",""
```

### FILE flow.csv (12 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","event","this.Load","Form_Load > CreateSpread > InitSpread > GetSpdTitle","GetSpdTitle","1494","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","event","this.Load","Form_Load > InitControls > GetBucketType","GetBucketType","574","DM.DM0003_GET_BUCKET_TYPE_CODE","MATCH","SP DM0003_GET_BUCKET_TYPE_CODE","EXEC:DM0003_GET_BUCKET_TYPE_CODE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","button","FindButton","FindButton > FindData_Main","FindData_Main","713","SCP.SCP0019_GET_WORKING_TIME","MATCH","SP SCP0019_GET_WORKING_TIME","EXEC:SCP0019_GET_WORKING_TIME, INSERT:#TBLDYNAMICPIVOT_SCP0019, SELECT:SCP_MST_WORKING_TIME, SELECT:SCM_MST_SITE, SELECT:SCM_SYS_CALENDAR_M, REF:STRING_SPLIT, SELECT:SCM_MST_LINE_OSP, SELECT:SCP_MST_WORKING_TIME_DEFAULT, DYNAMIC@SCP0019_GET_WORKING_TIME"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","button","FindButton","FindButton > FindData_Main > InitSpread > GetSpdTitle","GetSpdTitle","1494","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","button","SaveButton","SaveButton > SaveData_Main","SaveData_Main","929","SCP.SCP0019_SAVE_WORKING_TIME_ROW","MATCH","SP SCP0019_SAVE_WORKING_TIME_ROW","EXEC:SCP0019_SAVE_WORKING_TIME_ROW, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, EXEC:PR_SCP_MST_WORKING_TIME_HIST, MERGE:SCP_MST_WORKING_TIME, DELETE:SCP_MST_WORKING_TIME, MERGE:SCP_MST_WORKING_TIME_DEFAULT, DELETE:SCP_MST_WORKING_TIME_DEFAULT, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCP_MST_WORKING_TIME_H"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","button","SaveButton","SaveButton > SaveData_Main","SaveData_Main","930","SCP.SCP0019_SAVE_WORKING_TIME_ROW","MATCH","SP SCP0019_SAVE_WORKING_TIME_ROW","EXEC:SCP0019_SAVE_WORKING_TIME_ROW, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, EXEC:PR_SCP_MST_WORKING_TIME_HIST, MERGE:SCP_MST_WORKING_TIME, DELETE:SCP_MST_WORKING_TIME, MERGE:SCP_MST_WORKING_TIME_DEFAULT, DELETE:SCP_MST_WORKING_TIME_DEFAULT, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCP_MST_WORKING_TIME_H"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","button","SaveButton","SaveButton > SaveData_Main","SaveData_Main","931","SCP.SCP0019_SAVE_WORKING_TIME_ROW","MATCH","SP SCP0019_SAVE_WORKING_TIME_ROW","EXEC:SCP0019_SAVE_WORKING_TIME_ROW, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, EXEC:PR_SCP_MST_WORKING_TIME_HIST, MERGE:SCP_MST_WORKING_TIME, DELETE:SCP_MST_WORKING_TIME, MERGE:SCP_MST_WORKING_TIME_DEFAULT, DELETE:SCP_MST_WORKING_TIME_DEFAULT, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCP_MST_WORKING_TIME_H"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","button","SaveButton","SaveButton > SaveData_Main > FindData_Main","FindData_Main","713","SCP.SCP0019_GET_WORKING_TIME","MATCH","SP SCP0019_GET_WORKING_TIME","EXEC:SCP0019_GET_WORKING_TIME, INSERT:#TBLDYNAMICPIVOT_SCP0019, SELECT:SCP_MST_WORKING_TIME, SELECT:SCM_MST_SITE, SELECT:SCM_SYS_CALENDAR_M, REF:STRING_SPLIT, SELECT:SCM_MST_LINE_OSP, SELECT:SCP_MST_WORKING_TIME_DEFAULT, DYNAMIC@SCP0019_GET_WORKING_TIME"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","button","SaveButton","SaveButton > SaveData_Main > FindData_Main > InitSpread > GetSpdTitle","GetSpdTitle","1494","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","unreached","(진입점 미연결)","GetDivision","GetDivision","1456","SCM.SCM0001_GET_DIVISION","MATCH","SP SCM0001_GET_DIVISION","EXEC:SCM0001_GET_DIVISION, SELECT:SCM_MST_DIVISION"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","unreached","(진입점 미연결)","SetChangedPeriod","SetChangedPeriod","1464","biz:CommonData.CommonDataList [code=PERIOD_{p:value}]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","unreached","(진입점 미연결)","<field:dtDayWeek>","<field:dtDayWeek>","59","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
```

### FILE events.csv (11 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime",".ctor","155","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","InitEvent","381","spdMain","CellDoubleClick","SpdMain_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","InitEvent","382","spdMain","TopChange","SpdMain_TopChange","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","InitEvent","383","cboBucketType","SelectedIndexChanged","cboBucketType_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","InitEvent","384","chkSum","CheckedChanged","chkSum_CheckedChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","InitEvent","387","cboDivision","SelectedIndexChanged","CboDivision_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","InitEvent","388","clbPlantSite","SelectedIndexChanged","ClbPlantSite_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","InitEvent","389","clbBuilding","SelectedIndexChanged","ClbBuilding_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","InitEvent","390","clbOperation","SelectedIndexChanged","ClbOperation_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","InitEvent","392","cboDayWeek","SelectedIndexChanged","CboDayWeek_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","InitEvent","394","btnInput","Click","BtnInput_Click","+="
```

### FILE controls.csv (36 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","usrButton1","GSCM.Windows.Forms.Controls.UsrButton","","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","txtInpuValue","System.Windows.Forms.TextBox","usrLayoutControl2","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","btnInput","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","cboDayWeek","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","cboDivision","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","clbLine","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","clbOperation","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","clbBuilding","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","chkSum","GSCM.Windows.Forms.Controls.UsrCheckBox","usrLayoutControl2","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","clbPlantSite","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","cboBucketType","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","layoutControlItem7","DevExpress.XtraLayout.LayoutControlItem","","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","emptySpaceItem2","DevExpress.XtraLayout.EmptySpaceItem","","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","emptySpaceItem4","DevExpress.XtraLayout.EmptySpaceItem","","49"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","emptySpaceItem9","DevExpress.XtraLayout.EmptySpaceItem","","50"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","emptySpaceItem10","DevExpress.XtraLayout.EmptySpaceItem","","51"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","layoutControlItem9","DevExpress.XtraLayout.LayoutControlItem","","52"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","layoutControlItem4","DevExpress.XtraLayout.LayoutControlItem","","53"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","layoutControlItem1","DevExpress.XtraLayout.LayoutControlItem","","54"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","layoutControlItem10","DevExpress.XtraLayout.LayoutControlItem","","55"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","layoutControlItem5","DevExpress.XtraLayout.LayoutControlItem","","56"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","layoutControlItem3","DevExpress.XtraLayout.LayoutControlItem","","57"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","layoutControlItem8","DevExpress.XtraLayout.LayoutControlItem","","58"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","layoutControlItem11","DevExpress.XtraLayout.LayoutControlItem","","59"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","lblBucket","DevExpress.XtraLayout.LayoutControlItem","","60"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","61"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","emptySpaceItem3","DevExpress.XtraLayout.EmptySpaceItem","","62"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","emptySpaceItem5","DevExpress.XtraLayout.EmptySpaceItem","","63"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","emptySpaceItem6","DevExpress.XtraLayout.EmptySpaceItem","","64"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","spdMain","FarPoint.Win.Spread.FpSpread","this","65"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","66"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","dCalendar","GSCM.Windows.Forms.Controls.UsrDateRangePicker3","usrLayoutControl2","67"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","layoutControlItem2","DevExpress.XtraLayout.LayoutControlItem","","68"
```

### FILE props.csv (77 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","127","usrButton1","Size","new System.Drawing.Size(75, 23)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","136","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","139","usrConditionPanel1","Size","new System.Drawing.Size(1192, 96)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","141","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","157","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","162","usrLayoutControl2","Size","new System.Drawing.Size(1192, 96)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","164","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","171","txtInpuValue","Size","new System.Drawing.Size(178, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","203","btnInput","Size","new System.Drawing.Size(77, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","206","btnInput","Text","""Input"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","242","cboDayWeek","Size","new System.Drawing.Size(149, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","278","cboDivision","Size","new System.Drawing.Size(196, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","314","clbLine","Size","new System.Drawing.Size(220, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","353","clbOperation","Size","new System.Drawing.Size(247, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","392","clbBuilding","Size","new System.Drawing.Size(100, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","398","clbBuilding","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","429","chkSum","Size","new System.Drawing.Size(192, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","432","chkSum","Text","""Sum"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","434","chkSum","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","468","clbPlantSite","Size","new System.Drawing.Size(159, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","507","cboBucketType","Size","new System.Drawing.Size(235, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","537","layoutControlGroup2","Size","new System.Drawing.Size(1192, 96)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","542","layoutControlItem7","Control","this.clbPlantSite"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","546","layoutControlItem7","Size","new System.Drawing.Size(220, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","548","layoutControlItem7","Text","""Plant Site"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","558","emptySpaceItem2","Size","new System.Drawing.Size(295, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","566","emptySpaceItem4","Size","new System.Drawing.Size(195, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","574","emptySpaceItem9","Size","new System.Drawing.Size(96, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","582","emptySpaceItem10","Size","new System.Drawing.Size(48, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","587","layoutControlItem9","Control","this.clbOperation"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","590","layoutControlItem9","Size","new System.Drawing.Size(310, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","591","layoutControlItem9","Text","""Operation"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","598","layoutControlItem4","Control","this.cboDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","602","layoutControlItem4","Size","new System.Drawing.Size(251, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","604","layoutControlItem4","Text","""Division*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","611","layoutControlItem1","Control","this.cboDayWeek"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","616","layoutControlItem1","Size","new System.Drawing.Size(251, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","618","layoutControlItem1","Text","""Day of the week"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","625","layoutControlItem10","Control","this.btnInput"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","630","layoutControlItem10","Size","new System.Drawing.Size(81, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","637","layoutControlItem5","Control","this.txtInpuValue"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","641","layoutControlItem5","Size","new System.Drawing.Size(251, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","643","layoutControlItem5","Text","""Input Value"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","650","layoutControlItem3","Control","this.clbBuilding"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","653","layoutControlItem3","Size","new System.Drawing.Size(150, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","654","layoutControlItem3","Text","""Building"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","662","layoutControlItem8","Control","this.chkSum"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","665","layoutControlItem8","Size","new System.Drawing.Size(196, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","672","layoutControlItem11","Control","this.clbLine"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","675","layoutControlItem11","Size","new System.Drawing.Size(251, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","676","layoutControlItem11","Text","""Line"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","683","lblBucket","Control","this.cboBucketType"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","689","lblBucket","Size","new System.Drawing.Size(295, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","691","lblBucket","Text","""Bucket"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","702","emptySpaceItem1","Size","new System.Drawing.Size(72, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","711","emptySpaceItem3","Size","new System.Drawing.Size(150, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","719","emptySpaceItem5","Size","new System.Drawing.Size(48, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","727","emptySpaceItem6","Size","new System.Drawing.Size(96, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","733","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","738","spdMain","Size","new System.Drawing.Size(1192, 553)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","820","dCalendar","Size","new System.Drawing.Size(210, 22)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","833","layoutControlItem2","Control","this.dCalendar"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","838","layoutControlItem2","Size","new System.Drawing.Size(260, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","840","layoutControlItem2","Text","""Period*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","854","this","Text","""Working Time"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","DefineProperty","178","chkSum","Checked","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SetSpreadColumn","522","chkSum","Checked","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SetSpreadColumn","530","siObj.ActiveSheet.Columns[iCol]","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SetSpreadColumn","535","siObj.ActiveSheet.Columns[iCol]","Visible","chkSum.Checked"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SetSpreadColumn","542","siObj.ActiveSheet.Columns[iCol]","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SetSpreadColumn","546","siObj.ActiveSheet.Columns[iCol]","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SetSpreadColumn","551","siObj.ActiveSheet.Columns[iCol]","Visible","chkSum.Checked"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SetSpreadColumn","558","siObj.ActiveSheet.Columns[iCol]","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SetSpreadColumn","562","siObj.ActiveSheet.Columns[iCol]","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","CboDayWeek_SelectedIndexChanged","1210","txtInpuValue","Enabled","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","CboDayWeek_SelectedIndexChanged","1213","txtInpuValue","Enabled","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","CboDayWeek_SelectedIndexChanged","1216","txtInpuValue","Text",""""""
```

### FILE grid_effective.csv (14 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"Working Time","META+코드연결","DIVISION_ID","Division","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Working Time","META+코드연결","DIVISION_NAME","Division","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Working Time","META+코드연결","FACTORY_ID","FACTORY_ID","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Working Time","META+코드연결","FACTORY_NAME","Building","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Working Time","META+코드연결","LAST_INPUT_DATE","Last Input Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Working Time","META+코드연결","LINE_ID","Line Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Working Time","META+코드연결","LINE_NAME","Line","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Working Time","META+코드연결","MEASURE","Measure","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Working Time","META+코드연결","OPERATION_ID","OPERATION_ID","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Working Time","META+코드연결","OPERATION_NAME","Operation","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Working Time","META+코드연결","OSP_YN","OSP_YN","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Working Time","META+코드연결","PLANT_SITE_ID","PLANT_SITE_ID","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Working Time","META+코드연결","PLANT_SITE_NAME","Plant Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Working Time","META+코드연결","WORKING_TIME_DEFAULT","Working Time Default","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
```

### FILE grid_code.csv (31 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","CreateSpread","229","Working Time","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Working Time ¦ Working Time ¦ 3 ¦ 1 ¦ 35","","","spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 3 ¦ 1 ¦ 35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","CreateSpread","230","0","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ 0","","","spdMain.Name ¦ 0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","CreateSpread","236","0","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","InitSpread","248","Working Time","SHEET","InitSheet","HARDCODED","","","","Working Time","","if(spdInfo.SheetName == ""Working Time"")","SpdSheet.shtMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","InitSpread","283","Working Time","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, 0)} || {?GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex)} ¦ 3","siObj,iColumnHeaderRowCount","if(spdInfo.SheetName == ""Working Time"")","siMain ¦ 3"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","InitSpread","286","Working Time","LOCAL_METHOD","local:InitSpreadDateColumn","EXPR","","","","{p:spdInfo} ¦ {?spdInfo.GetColumnIndex(DefColumns.OSP_YN)}1","","if(spdInfo.SheetName == ""Working Time"")","spdInfo ¦ nIdxDataMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","InitSpread","288","Working Time","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, 0)} || {?GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex)}","","if(spdInfo.SheetName == ""Working Time"")","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","InitSpreadDateColumn","336","","COLUMN","AddNumColumn","DB_DRIVEN","{?dr[DefColumns.COLUMN_LABEL_NAME]}","{?dr[DefColumns.COLUMN_NAME]}","","{?dr[DefColumns.COLUMN_LABEL_NAME]} ¦ {?dr[DefColumns.COLUMN_NAME]} ¦ {?FPMerge.None} ¦ 70 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sColumnName.IndexOf(""B_"") > 0)","sColumnLabelname ¦ sColumnName ¦ FPMerge.None ¦ 70 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","InitSpreadDateColumn","340","","OVERRIDE","set:ForeColor","EXPR","","","","{?sDayCode == ""SAT""? Color.Blue : Color.Red}","ForeColor","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sColumnName.IndexOf(""B_"") > 0) ⟫ if(sDayCode == ""SAT""|| sDayCode == ""SUN"")","sDayCode == DefColumnsLabel.Saturday ? Color.Blue : Color.Re…"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","InitSpreadDateColumn","347","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","0 ¦ {p:nIdxData} || {?iLargeStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefColumns.LARGE_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sLargeSpanName != sLargeLabelName)","0 ¦ iLargeStartCol ¦ 1 ¦ iLargeSpanCnt ¦ 20 ¦ sLargeSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","InitSpreadDateColumn","353","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","1 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[1][2]} || {?dr[DefColumns.SMALL_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sLargeSpanName != sLargeLabelName)","1 ¦ iSmallStartCol ¦ 1 ¦ iSmallSpanCnt ¦ 20 ¦ sSmallSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","InitSpreadDateColumn","363","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","1 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[1][2]} || {?dr[DefColumns.SMALL_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sLargeSpanName != sLargeLabelName) ⟫ if(sSmallSpanName != sSmallLabelName && ""0"">0)","1 ¦ iSmallStartCol ¦ 1 ¦ iSmallSpanCnt ¦ 20 ¦ sSmallSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","InitSpreadDateColumn","374","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","1 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[1][2]} || {?dr[DefColumns.SMALL_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ iSmallStartCol ¦ 1 ¦ iSmallSpanCnt ¦ 20 ¦ sSmallSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","InitSpreadDateColumn","376","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","0 ¦ {p:nIdxData} || {?iLargeStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefColumns.LARGE_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","0 ¦ iLargeStartCol ¦ 1 ¦ iLargeSpanCnt ¦ 20 ¦ sLargeSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","EditButton","430","","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?fps.ActiveSheetIndex}","","if(fps != null) ⟫ if(fps.Name == ""spdMain"")","spdMain.Name ¦ fps.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","cboBucketType_SelectedIndexChanged","488","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, 0)} || {?GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex)}","","if(fps != null) ⟫ if(fps.Name == ""spdMain"")","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","cboBucketType_SelectedIndexChanged","493","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, 0)} || {?GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex)}","","else!(fps != null)","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","chkSum_CheckedChanged","509","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, 0)} || {?GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex)}","","if(fps != null) ⟫ if(fps.Name == ""spdMain"")","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","chkSum_CheckedChanged","514","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, 0)} || {?GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex)}","","else!(fps != null)","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SetSpreadColumn","530","","OVERRIDE","set:Visible","EXPR","","","","{?true}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ if(cboBucketType.ControlValues == ""DAILY"") ⟫ if(siObj.GetColumnTag(iCol).IndexOf(""D_"") == 0 || siObj.GetColumnTag(iCol).IndexOf(""W_"") == 0)","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SetSpreadColumn","535","","OVERRIDE","set:Visible","EXPR","","","","{?chkSum.Checked}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ if(cboBucketType.ControlValues == ""DAILY"") ⟫ if(siObj.GetColumnTag(iCol).IndexOf(""M_"") == 0 || siObj.GetColumnTag(iCol).IndexOf(""W_"") == 0)","chkSum.Checked"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SetSpreadColumn","542","","OVERRIDE","set:Visible","EXPR","","","","{?false}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == ""DAILY"") ⟫ if(cboBucketType.ControlValues == ""WEEKLY"") ⟫ if(siObj.GetColumnTag(iCol).IndexOf(""D_"") == 0)","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SetSpreadColumn","546","","OVERRIDE","set:Visible","EXPR","","","","{?true}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == ""DAILY"") ⟫ if(cboBucketType.ControlValues == ""WEEKLY"") ⟫ else!(siObj.GetColumnTag(iCol).IndexOf(""D_"") == 0) ⟫ if(siObj.GetColumnTag(iCol).IndexOf(""W_"") == 0)","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SetSpreadColumn","551","","OVERRIDE","set:Visible","EXPR","","","","{?chkSum.Checked}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == ""DAILY"") ⟫ if(cboBucketType.ControlValues == ""WEEKLY"") ⟫ if(siObj.GetColumnTag(iCol).IndexOf(""M_"") == 0)","chkSum.Checked"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SetSpreadColumn","558","","OVERRIDE","set:Visible","EXPR","","","","{?false}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == ""DAILY"") ⟫ else!(cboBucketType.ControlValues == ""WEEKLY"") ⟫ if(cboBucketType.ControlValues == ""MONTHLY"") ⟫ if(siObj.GetColumnTag(iCol).IndexOf(""D_"") == 0 || siObj.GetColumnTag(iCol).IndexOf(""W_"") == 0)","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SetSpreadColumn","562","","OVERRIDE","set:Visible","EXPR","","","","{?true}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == ""DAILY"") ⟫ else!(cboBucketType.ControlValues == ""WEEKLY"") ⟫ if(cboBucketType.ControlValues == ""MONTHLY"") ⟫ else!(siObj.GetColumnTag(iCol).IndexOf(""D_"") == 0 || siObj.GetColumnTag(iCol).IndexOf(""W_"") == 0) ⟫ if(siObj.GetColumnTag(iCol).IndexOf(""M_"") == 0)","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","FindData_Main","754","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, 0)} || {?GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex)}","","if(siMain.GetMaxRowIndex() > 0)","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","755","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","756","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","757","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.Designer.cs","SCP0019_WorkingTime","InitializeComponent","758","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (26 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SaveData_Main","843","dr","A","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SaveData_Main","844","dr","p_active_flag","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SaveData_Main","845","dr","p_division_id","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SaveData_Main","846","dr","p_plant_site_id","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SaveData_Main","847","dr","p_factory_id","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SaveData_Main","848","dr","p_operation_id","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SaveData_Main","849","dr","p_line_id","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SaveData_Main","852","dr","p_created_by","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SaveData_Main","853","dr","p_last_updated_by","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SaveData_Main","854","dr","p_loc_flag","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SaveData_Main","861","dr","p_yyyymmdd","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SaveData_Main","862","dr","p_working_time","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SaveData_Main","863","dr","p_is_save_defalut","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SaveData_Main","864","dr","p_working_time_default","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SaveData_Main","869","dr","p_yyyymmdd","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SaveData_Main","870","dr","p_working_time","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SaveData_Main","871","dr","p_is_save_defalut","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SaveData_Main","872","dr","p_working_time_default","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SaveData_Main","874","dr","debug_mode","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SaveData_Main","906","dsInput.Tables[0].Rows[0]","p_loc_flag","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SaveData_Main","907","dsInput.Tables[0].Rows[nRowCnt - 1]","p_loc_flag","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SaveData_Main","921","row","A","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","GetDayOfWeek","1368","row","COLUMN_NAME","Field"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","GetDayOfWeek","1369","dr","DAY_CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SetChangedPeriod","1470","dt.Rows[0]","FROM_VALUE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","SCP0019_WorkingTime","SetChangedPeriod","1471","dt.Rows[0]","TO_VALUE","[]"
```

### FILE commented_calls.csv (2 rows)
```csv
"variant","file","line","kind","candidate","key","status"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","1510","fox","SCP.SCM0001_GET_SCP_PERIOD","SCP.SCM0001_GET_SCP_PERIOD","commented:MATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs","1509","fox","SCP.GET_DATE_RANGE_1MONTH","SCP.GET_DATE_RANGE_1MONTH","commented:MATCH"
```

# SCP0024 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.csproj | 34 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.csproj | 1752 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.csproj | 1033 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| event:btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U > FindData_Main | 876 | SCP.SCP0024_GET_PRODUCTION_PLAN_FIX | MATCH | SP SCP0024_GET_PRODUCTION_PLAN_FIX |
| event:btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U > FindData_Main > InitSpread > GetSpdTitle | 1151 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| event:btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U | 1494 | biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveProductionPlanFix] | BIZ_MATCH |  |
| event:btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U | 1494 | SCP\Analysis\SCP0024_ProductionPlanFix#SaveProductionPlanFix | MATCH | SP SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET |
| event:btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U > SCM_SYS_LOG_BATCH | 1553 | SCP.PR_SCM_SYS_LOG_BATCH | MATCH | SP PR_SCM_SYS_LOG_BATCH |
| event:cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > GetLastRange | 1177 | SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD | MATCH | SP SCM0001_GET_SCP_DAILY_PLAN_PERIOD |
| button:FindButton | FindButton > FindData_Main | 876 | SCP.SCP0024_GET_PRODUCTION_PLAN_FIX | MATCH | SP SCP0024_GET_PRODUCTION_PLAN_FIX |
| button:FindButton | FindButton > FindData_Main > InitSpread > GetSpdTitle | 1151 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| event:this.btnW26.Click | BtnW26_Click > GetDayRange | 1190 | SCP.SCM0001_GET_SCP_DAY_PERIOD | MATCH | SP SCM0001_GET_SCP_DAY_PERIOD |
| event:this.btnW52.Click | BtnW52_Click > GetDayRange | 1190 | SCP.SCM0001_GET_SCP_DAY_PERIOD | MATCH | SP SCM0001_GET_SCP_DAY_PERIOD |
| event:this.btnWLast.Click | BtnWLast_Click > GetDayRange | 1190 | SCP.SCM0001_GET_SCP_DAY_PERIOD | MATCH | SP SCM0001_GET_SCP_DAY_PERIOD |
| event:this.Load | Form_Load > InitControls > RefreshBucketType > GetBucketType | 765 | DM.DM0003_GET_BUCKET_TYPE_CODE | MATCH | SP DM0003_GET_BUCKET_TYPE_CODE |
| event:this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | 1151 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| event:this.Load | Form_Load > InitControls > GetLastRange | 1177 | SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD | MATCH | SP SCM0001_GET_SCP_DAILY_PLAN_PERIOD |
| event:this.Load | Form_Load > InitControls > GetDayRange | 1190 | SCP.SCM0001_GET_SCP_DAY_PERIOD | MATCH | SP SCM0001_GET_SCP_DAY_PERIOD |
| unreached:(진입점 미연결) | <field:dtElectrodeType> | 291 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| unreached:(진입점 미연결) | SaveData | 1012 | SCP.SCP0024_SAVE_PRODUCTION_PLAN_FIX | MATCH | SP SCP0024_SAVE_PRODUCTION_PLAN_FIX |
| unreached:(진입점 미연결) | SaveData_FixInfo | 1684 | SCP.SCP0024_SAVE_PRODUCTION_PLAN_FIX | MATCH | SP SCP0024_SAVE_PRODUCTION_PLAN_FIX |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveProductionPlanFix] | BIZ_MATCH | 1 |  |  |  |
| biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH | 1 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER, UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |
| DM.DM0003_GET_BUCKET_TYPE_CODE | MATCH | 1 | SP DM0003_GET_BUCKET_TYPE_CODE | EXEC:DM0003_GET_BUCKET_TYPE_CODE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |  |
| SCP.PR_SCM_SYS_LOG_BATCH | MATCH | 1 | SP PR_SCM_SYS_LOG_BATCH | EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:SCM_SYS_LOG_BATCH |  |
| SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD | MATCH | 1 | SP SCM0001_GET_SCP_DAILY_PLAN_PERIOD | EXEC:SCM0001_GET_SCP_DAILY_PLAN_PERIOD, SELECT:SCM_MST_DIVISION |  |
| SCP.SCM0001_GET_SCP_DAY_PERIOD | MATCH | 1 | SP SCM0001_GET_SCP_DAY_PERIOD | EXEC:SCM0001_GET_SCP_DAY_PERIOD, REF:FN_MULTY_TIME, SELECT:SCM_SYS_CALENDAR_M, REF:FN_WEEKOFDAY_DATE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:CTE_DATE |  |
| SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | 1 | SP SCP0009_GET_SHEET_CALENDAR_3SPAN | EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M |  |
| SCP.SCP0024_GET_PRODUCTION_PLAN_FIX | MATCH | 1 | SP SCP0024_GET_PRODUCTION_PLAN_FIX | EXEC:SCP0024_GET_PRODUCTION_PLAN_FIX, INSERT:#TBLDYNAMICPIVOT_SCP0024, SELECT:SCP_ANL_PRODUCTION_PLAN_FIX, REF:STRING_SPLIT, SELECT:SCM_SYS_CALENDAR_M, DYNAMIC@SCP0024_GET_PRODUCTION_PLAN_FIX |  |
| SCP.SCP0024_SAVE_PRODUCTION_PLAN_FIX | MATCH | 2 | SP SCP0024_SAVE_PRODUCTION_PLAN_FIX | EXEC:SCP0024_SAVE_PRODUCTION_PLAN_FIX, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_ANL_PRODUCTION_PLAN_FIX, EXEC:PR_SCP_ANL_PRODUCTION_PLAN_FIX_HIST, INSERT:SCP_ANL_PRODUCTION_PLAN_FIX, UPDATE:SCP_ANL_PRODUCTION_PLAN_FIX, DELETE:SCP_ANL_PRODUCTION_PLAN_FIX, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCP_ANL_PRODUCTION_PLAN_FIX_H |  |
| SCP\Analysis\SCP0024_ProductionPlanFix#SaveProductionPlanFix | MATCH | 1 | SP SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET | EXEC:SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET, CREATE:#TBLDYNAMIC_SCP0013FIX, EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:#JV_ESS_LINE_MAP, REF:FN_GET_JV_REAL_ESS_VIRTUAL_LINE_MAP, INSERT:#JV_ESS_SCM_SITE_MAP, REF:FN_GET_JV_REAL_ESS_VIRTUAL_SITE_MAP, INSERT:#DIVISION_LAST_PLAN_INFO, SELECT:SCP_PLAN_INFO, SELECT:SCM_MST_PLAN, SELECT:SCM_MST_PLAN_DETAIL, SELECT:SCM_MST_DIVISION, INSERT:#TBLDYNAMIC_SCP0013FIX, SELECT:#JV_ESS_SCM_SITE_MAP, SELECT:#JV_ESS_LINE_MAP, SELECT:#DIVISION_LAST_PLAN_INFO, UPDATE:X, SELECT:#TBLDYNAMIC_SCP0013FIX, SELECT:SCP_ANL_PRODUCTION_PLAN, UPDATE:#TBLDYNAMIC_SCP0013FIX, UPDATE:B, SELECT:SCP_ANL_PRODUCTION_PLAN_FIX, INSERT:SCP_ANL_PRODUCTION_PLAN_FIX, UPDATE:A, EXEC:PR_SCP_ANL_PRODUCTION_PLAN_FIX_HIST_DATASET, DELETE:A, INSERT:SCM_SYS_LOG_BATCH, SELECT:SCM_MST_LINE_SN, SELECT:SCM_MST_PLANT_SN, SELECT:SCM_MST_SITE, INSERT:SCP_ANL_PRODUCTION_PLAN_FIX_H |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| SaveData_FixInfo | dtErr.Rows[0] | ERR_MESSAGE |
| SaveData_FixInfo_U | dr | p_active_flag, p_division_id, p_operation_group, p_scm_site_id, p_line_id, p_item_id, p_operation_id, p_yyyymmdd, p_qty, p_fix_reason, p_origin_division_id, p_electrode_type, p_user_id |
| SaveData_FixInfo_U | result.Rows[0] | result_code, result_cnt, err_message |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| GetCheckedListValue | getDivision:58, getOperationGroup:82, getPlantSite:106, getLine:131, getElectrodeType:227 | CString.GetCheckedListValue | CODE |
| GetSpdTitle | InitSpread:459 | SpreadInfo.GetSpdTitle | COLUMN_NAME, SORT_ORDER_NO |
| SetSheetHeaderColumn | InitSpread:465 | SpreadInfo.SetSheetHeaderColumn | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |
| InitSpreadDateColumn | InitSpread:467 | SpreadInfo.InitSpreadDateColumn | COLUMN_LABEL_NAME, COLUMN_NAME, DAY_CODE, LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this | Load | Form_Load | .ctor:387 |
| this.spdMain | CellDoubleClick | SpdMain_CellDoubleClick | InitEvent:570 |
| this.spdMain | TopChange | SpdMain_TopChange | InitEvent:572 |
| this.cboBucketType | SelectedIndexChanged | cboBucketType_SelectedIndexChanged | InitEvent:575 |
| this.chkSum | CheckedChanged | chkSum_CheckedChanged | InitEvent:576 |
| this.btnItemId | Click | btnItemId_Click | InitEvent:577 |
| cboOperationGroup | SelectedIndexChanged | CboOperationGroup_SelectedIndexChanged | InitEvent:579 |
| cboDivision | SelectedIndexChanged | CboDivision_SelectedIndexChanged | InitEvent:581 |
| clbPlantSite | SelectedIndexChanged | ClbPlantSite_SelectedIndexChanged | InitEvent:582 |
| btnUnfix | Click | BtnUnfix_Click | InitEvent:584 |
| this.btnW26 | Click | BtnW26_Click | InitEvent:586 |
| this.btnW52 | Click | BtnW52_Click | InitEvent:587 |
| this.btnWLast | Click | BtnWLast_Click | InitEvent:588 |

## 6. 컨트롤 (36개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 14 | Division, layoutControlItem1, layoutControlItem7, lblBucket, layoutControlItem3, layoutControlItem2, layoutControlItem4, layoutControlItem11, layoutControlItem8, layoutControlItem9, layoutControlItem5, layoutControlItem10, layoutControlItem12, layoutControlItem13 |
| UsrButton | 6 | usrButton1, btnWLast, btnW52, btnW26, btnItemId, btnUnfix |
| UsrCheckedList | 3 | clbLine, clbPlantSite, cboElectrode |
| UsrCombo | 3 | cboOperationGroup, cboDivision, cboBucketType |
| EmptySpaceItem | 2 | emptySpaceItem1, emptySpaceItem2 |
| UsrConditionPanel | 1 | usrConditionPanel1 |
| UsrLayoutControl | 1 | usrLayoutControl2 |
| UsrDateRangePicker3 | 1 | dCalendar |
| UsrMultiLineEditor | 1 | txtItemId |
| UsrCheckBox | 1 | chkSum |
| LayoutControlGroup | 1 | layoutControlGroup2 |
| FpSpread | 1 | spdMain |
| SheetView | 1 | spdMain_Sheet1 |

## 7. 확인 필요 (0건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 26 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 12 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.SCM_MST_SHEET_MEASURE | 2 | dbmeta_dbo_SCM_MST_SHEET_MEASURE.csv |
| dbo.TB_FX_Favorite | 12 | dbmeta_dbo_TB_FX_Favorite.csv |
| dbo.TB_FX_GroupMenuAuth | 13 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| dbo.TB_FX_MenuItemInfo | 1 | dbmeta_dbo_TB_FX_MenuItemInfo.csv |
| dbo.TB_FX_ProgramInfo | 1 | dbmeta_dbo_TB_FX_ProgramInfo.csv |
| dbo.TB_FX_SearchCondition | 109 | dbmeta_dbo_TB_FX_SearchCondition.csv |

## 9. 주석/비활성 처리된 호출 (0건, 활성 집계 제외)
| 줄 | 값 | 상태 |
|---:|---|---|

## 10. Division별 Grid 정의 (메타 규칙 전개, 상세 grid_rule.csv)
규칙: DIVISION_ID 빈값=전체 / VISIBLE_FLAG·VALID_YN='Y' / USER_SELECTABLE_FLAG='N'=필수 / DEFAULT_FLAG='Y'=기본 / 그 외=선택. 셀 값은 `필수+기본/선택` 컬럼 수.

| 테이블 | 프로그램 | 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCM_MST_SHEET_COLUMNS | SCP0024 | Model | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 |
| SCM_MST_SHEET_MEASURE | SCP0024 | PRODUCTION_PLAN_FIX | 2/0 | 2/0 | 2/0 | 2/0 | 2/0 | 2/0 | 2/0 | 2/0 | 2/0 | 2/0 | 2/0 | 2/0 | 2/0 | 2/0 |

실제 SP 실행 결과와 매칭되는 시트가 없습니다 (grid 단계 미실행 또는 시트명 불일치).

## 11. 코드로 정의된 Grid — 구성 방식: **HYBRID: META(프레임워크) + DB루프(코드) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: Model
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumn@InitSpread:465
- 화면이 직접 정의한 Grid 메서드(프레임워크와 이름만 같음, 내부 코드가 위 표에 전개됨): InitSpreadDateColumn, SetSpreadColumn

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| InitSpread | Model | 475 | 표시/라벨 변경 | set:Visible | Visible = {?false} | ORIGIN_DIVISION_ID | if(spdInfo.SheetName == "Model") ⟫ if(!_division.Substring(0, 2).Equals("EE")) |
| InitSpread | Model | 476 | 표시/라벨 변경 | set:Visible | Visible = {?false} | ELECTRODE_TYPE | if(spdInfo.SheetName == "Model") ⟫ if(!_division.Substring(0, 2).Equals("EE")) |
| InitSpread | Model | 480 | 표시/라벨 변경 | set:Visible | Visible = {?true} | ORIGIN_DIVISION_ID | if(spdInfo.SheetName == "Model") ⟫ else!(!_division.Substring(0, 2).Equals("EE")) |
| InitSpread | Model | 481 | 표시/라벨 변경 | set:Visible | Visible = {?true} | ELECTRODE_TYPE | if(spdInfo.SheetName == "Model") ⟫ else!(!_division.Substring(0, 2).Equals("EE")) |
| InitSpreadDateColumn |  | 520 | DB루프 | AddTextColumn | {?dr[DefColumns.COLUMN_LABEL_NAME]} | {?dr[DefColumns.COLUMN_NAME]} | foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sColumnName.IndexOf("B_") > 0) |
| InitSpreadDateColumn |  | 524 | DB루프 | AddTextColumn | {?dr[DefColumns.COLUMN_LABEL_NAME]} | {?dr[DefColumns.COLUMN_NAME]} | foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sColumnName.IndexOf("B_") > 0) |
| InitSpreadDateColumn |  | 528 | 표시/라벨 변경 | set:ForeColor | ForeColor = {?sDayCode == "SAT"? Color.Blue : Color.Red} |  | foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sColumnName.IndexOf("B_") > 0) ⟫ if(sDayCode == "SAT"\|\| sDayCode == "SUN") |
| SetSpreadColumn |  | 719 | 표시/라벨 변경 | set:Visible | Visible = {?true} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ if(_bucket_type == "DAILY") ⟫ if(siObj.GetColumnTag(iCol).IndexOf("D_") == 0 \|\| siObj.GetColumnTag(iCol).IndexOf("W_") == 0) |
| SetSpreadColumn |  | 724 | 표시/라벨 변경 | set:Visible | Visible = {?chkSum.Checked} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ if(_bucket_type == "DAILY") ⟫ if(siObj.GetColumnTag(iCol).IndexOf("M_") == 0 \|\| siObj.GetColumnTag(iCol).IndexOf("W_") == 0) |
| SetSpreadColumn |  | 731 | 표시/라벨 변경 | set:Visible | Visible = {?false} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(_bucket_type == "DAILY") ⟫ if(_bucket_type == "WEEKLY") ⟫ if(siObj.GetColumnTag(iCol).IndexOf("D_") == 0) |
| SetSpreadColumn |  | 735 | 표시/라벨 변경 | set:Visible | Visible = {?true} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(_bucket_type == "DAILY") ⟫ if(_bucket_type == "WEEKLY") ⟫ else!(siObj.GetColumnTag(iCol).IndexOf("D_") == 0) ⟫ if(siObj.GetColumnTag(iCol).IndexOf("W_") == 0) |
| SetSpreadColumn |  | 740 | 표시/라벨 변경 | set:Visible | Visible = {?chkSum.Checked} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(_bucket_type == "DAILY") ⟫ if(_bucket_type == "WEEKLY") ⟫ if(siObj.GetColumnTag(iCol).IndexOf("M_") == 0) |
| SetSpreadColumn |  | 747 | 표시/라벨 변경 | set:Visible | Visible = {?false} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(_bucket_type == "DAILY") ⟫ else!(_bucket_type == "WEEKLY") ⟫ if(_bucket_type == "MONTHLY") ⟫ if(siObj.GetColumnTag(iCol).IndexOf("D_") == 0 \|\| siObj.GetColumnTag(iCol).IndexOf("W_") == 0) |
| SetSpreadColumn |  | 751 | 표시/라벨 변경 | set:Visible | Visible = {?true} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(_bucket_type == "DAILY") ⟫ else!(_bucket_type == "WEEKLY") ⟫ if(_bucket_type == "MONTHLY") ⟫ else!(siObj.GetColumnTag(iCol).IndexOf("D_") == 0 \|\| siObj.GetColumnTag(iCol).IndexOf("W_") == 0) ⟫ if(siObj.GetColumnTag(iCol).IndexOf("M_") == 0) |
| InitializeComponent |  | 928 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 929 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 930 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 931 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Model | META+코드연결 | 8 | 8 | 8 | 8 | 8 | 8 | 8 | 8 | 10 | 10 | 10 | 10 | 10 | 10 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (11 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","<field:dtElectrodeType>","291","derived","biz","CommonData.CommonDataList [code=LookupCommon]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.LookupCommon:Type.LookupCommon] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","GetBucketType","765","ctor","fox","DM.DM0003_GET_BUCKET_TYPE_CODE","DM.DM0003_GET_BUCKET_TYPE_CODE","MATCH","SP DM0003_GET_BUCKET_TYPE_CODE","EXEC:DM0003_GET_BUCKET_TYPE_CODE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","FindData_Main","876","ctor","fox","SCP.SCP0024_GET_PRODUCTION_PLAN_FIX","SCP.SCP0024_GET_PRODUCTION_PLAN_FIX","MATCH","SP SCP0024_GET_PRODUCTION_PLAN_FIX","EXEC:SCP0024_GET_PRODUCTION_PLAN_FIX, INSERT:#TBLDYNAMICPIVOT_SCP0024, SELECT:SCP_ANL_PRODUCTION_PLAN_FIX, REF:STRING_SPLIT, SELECT:SCM_SYS_CALENDAR_M, DYNAMIC@SCP0024_GET_PRODUCTION_PLAN_FIX","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData","1012","ctor","fox","SCP.SCP0024_SAVE_PRODUCTION_PLAN_FIX","SCP.SCP0024_SAVE_PRODUCTION_PLAN_FIX","MATCH","SP SCP0024_SAVE_PRODUCTION_PLAN_FIX","EXEC:SCP0024_SAVE_PRODUCTION_PLAN_FIX, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_ANL_PRODUCTION_PLAN_FIX, EXEC:PR_SCP_ANL_PRODUCTION_PLAN_FIX_HIST, INSERT:SCP_ANL_PRODUCTION_PLAN_FIX, UPDATE:SCP_ANL_PRODUCTION_PLAN_FIX, DELETE:SCP_ANL_PRODUCTION_PLAN_FIX, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCP_ANL_PRODUCTION_PLAN_FIX_H","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","GetSpdTitle","1151","ctor","fox","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","GetLastRange","1177","ctor","fox","SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD","SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD","MATCH","SP SCM0001_GET_SCP_DAILY_PLAN_PERIOD","EXEC:SCM0001_GET_SCP_DAILY_PLAN_PERIOD, SELECT:SCM_MST_DIVISION","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","GetDayRange","1190","ctor","fox","SCP.SCM0001_GET_SCP_DAY_PERIOD","SCP.SCM0001_GET_SCP_DAY_PERIOD","MATCH","SP SCM0001_GET_SCP_DAY_PERIOD","EXEC:SCM0001_GET_SCP_DAY_PERIOD, REF:FN_MULTY_TIME, SELECT:SCM_SYS_CALENDAR_M, REF:FN_WEEKOFDAY_DATE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:CTE_DATE","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData_FixInfo_U","1494","derived","biz","AppService.GeneralRunProcedureCustomTable [procedure=SaveProductionPlanFix]","biz:AppService.GeneralRunProcedureCustomTable","BIZ_MATCH","","","DataNoSql.ExcuteProcedure > DataService.CommonRunProcedure > DataService.CommonRunProcedure2 > DataService._innerRunProcedureCustomTable",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData_FixInfo_U","1494","derived","biz","SCP\Analysis\SCP0024_ProductionPlanFix#SaveProductionPlanFix","SCP\Analysis\SCP0024_ProductionPlanFix#SaveProductionPlanFix","MATCH","SP SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET","EXEC:SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET, CREATE:#TBLDYNAMIC_SCP0013FIX, EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:#JV_ESS_LINE_MAP, REF:FN_GET_JV_REAL_ESS_VIRTUAL_LINE_MAP, INSERT:#JV_ESS_SCM_SITE_MAP, REF:FN_GET_JV_REAL_ESS_VIRTUAL_SITE_MAP, INSERT:#DIVISION_LAST_PLAN_INFO, SELECT:SCP_PLAN_INFO, SELECT:SCM_MST_PLAN, SELECT:SCM_MST_PLAN_DETAIL, SELECT:SCM_MST_DIVISION, INSERT:#TBLDYNAMIC_SCP0013FIX, SELECT:#JV_ESS_SCM_SITE_MAP, SELECT:#JV_ESS_LINE_MAP, SELECT:#DIVISION_LAST_PLAN_INFO, UPDATE:X, SELECT:#TBLDYNAMIC_SCP0013FIX, SELECT:SCP_ANL_PRODUCTION_PLAN, UPDATE:#TBLDYNAMIC_SCP0013FIX, UPDATE:B, SELECT:SCP_ANL_PRODUCTION_PLAN_FIX, INSERT:SCP_ANL_PRODUCTION_PLAN_FIX, UPDATE:A, EXEC:PR_SCP_ANL_PRODUCTION_PLAN_FIX_HIST_DATASET, DELETE:A, INSERT:SCM_SYS_LOG_BATCH, SELECT:SCM_MST_LINE_SN, SELECT:SCM_MST_PLANT_SN, SELECT:SCM_MST_SITE, INSERT:SCP_ANL_PRODUCTION_PLAN_FIX_H","DataNoSql.ExcuteProcedure > DataService.CommonRunProcedure > DataService.CommonRunProcedure2 > DataService._innerRunProcedureCustomTable",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SCM_SYS_LOG_BATCH","1553","ctor","fox","SCP.PR_SCM_SYS_LOG_BATCH","SCP.PR_SCM_SYS_LOG_BATCH","MATCH","SP PR_SCM_SYS_LOG_BATCH","EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:SCM_SYS_LOG_BATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData_FixInfo","1684","ctor","fox","SCP.SCP0024_SAVE_PRODUCTION_PLAN_FIX","SCP.SCP0024_SAVE_PRODUCTION_PLAN_FIX","MATCH","SP SCP0024_SAVE_PRODUCTION_PLAN_FIX","EXEC:SCP0024_SAVE_PRODUCTION_PLAN_FIX, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_ANL_PRODUCTION_PLAN_FIX, EXEC:PR_SCP_ANL_PRODUCTION_PLAN_FIX_HIST, INSERT:SCP_ANL_PRODUCTION_PLAN_FIX, UPDATE:SCP_ANL_PRODUCTION_PLAN_FIX, DELETE:SCP_ANL_PRODUCTION_PLAN_FIX, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCP_ANL_PRODUCTION_PLAN_FIX_H","",""
```

### FILE flow.csv (18 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","event","this.Load","Form_Load > CreateSpread > InitSpread > GetSpdTitle","GetSpdTitle","1151","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","event","this.Load","Form_Load > InitControls > GetLastRange","GetLastRange","1177","SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD","MATCH","SP SCM0001_GET_SCP_DAILY_PLAN_PERIOD","EXEC:SCM0001_GET_SCP_DAILY_PLAN_PERIOD, SELECT:SCM_MST_DIVISION"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","event","this.Load","Form_Load > InitControls > RefreshBucketType > GetBucketType","GetBucketType","765","DM.DM0003_GET_BUCKET_TYPE_CODE","MATCH","SP DM0003_GET_BUCKET_TYPE_CODE","EXEC:DM0003_GET_BUCKET_TYPE_CODE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","event","this.Load","Form_Load > InitControls > GetDayRange","GetDayRange","1190","SCP.SCM0001_GET_SCP_DAY_PERIOD","MATCH","SP SCM0001_GET_SCP_DAY_PERIOD","EXEC:SCM0001_GET_SCP_DAY_PERIOD, REF:FN_MULTY_TIME, SELECT:SCM_SYS_CALENDAR_M, REF:FN_WEEKOFDAY_DATE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:CTE_DATE"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","event","cboDivision.SelectedIndexChanged","CboDivision_SelectedIndexChanged > GetLastRange","GetLastRange","1177","SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD","MATCH","SP SCM0001_GET_SCP_DAILY_PLAN_PERIOD","EXEC:SCM0001_GET_SCP_DAILY_PLAN_PERIOD, SELECT:SCM_MST_DIVISION"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","event","btnUnfix.Click","BtnUnfix_Click > SaveData_FixInfo_U","SaveData_FixInfo_U","1494","biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveProductionPlanFix]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","event","btnUnfix.Click","BtnUnfix_Click > SaveData_FixInfo_U","SaveData_FixInfo_U","1494","SCP\Analysis\SCP0024_ProductionPlanFix#SaveProductionPlanFix","MATCH","SP SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET","EXEC:SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET, CREATE:#TBLDYNAMIC_SCP0013FIX, EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:#JV_ESS_LINE_MAP, REF:FN_GET_JV_REAL_ESS_VIRTUAL_LINE_MAP, INSERT:#JV_ESS_SCM_SITE_MAP, REF:FN_GET_JV_REAL_ESS_VIRTUAL_SITE_MAP, INSERT:#DIVISION_LAST_PLAN_INFO, SELECT:SCP_PLAN_INFO, SELECT:SCM_MST_PLAN, SELECT:SCM_MST_PLAN_DETAIL, SELECT:SCM_MST_DIVISION, INSERT:#TBLDYNAMIC_SCP0013FIX, SELECT:#JV_ESS_SCM_SITE_MAP, SELECT:#JV_ESS_LINE_MAP, SELECT:#DIVISION_LAST_PLAN_INFO, UPDATE:X, SELECT:#TBLDYNAMIC_SCP0013FIX, SELECT:SCP_ANL_PRODUCTION_PLAN, UPDATE:#TBLDYNAMIC_SCP0013FIX, UPDATE:B, SELECT:SCP_ANL_PRODUCTION_PLAN_FIX, INSERT:SCP_ANL_PRODUCTION_PLAN_FIX, UPDATE:A, EXEC:PR_SCP_ANL_PRODUCTION_PLAN_FIX_HIST_DATASET, DELETE:A, INSERT:SCM_SYS_LOG_BATCH, SELECT:SCM_MST_LINE_SN, SELECT:SCM_MST_PLANT_SN, SELECT:SCM_MST_SITE, INSERT:SCP_ANL_PRODUCTION_PLAN_FIX_H"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","event","btnUnfix.Click","BtnUnfix_Click > SaveData_FixInfo_U > FindData_Main","FindData_Main","876","SCP.SCP0024_GET_PRODUCTION_PLAN_FIX","MATCH","SP SCP0024_GET_PRODUCTION_PLAN_FIX","EXEC:SCP0024_GET_PRODUCTION_PLAN_FIX, INSERT:#TBLDYNAMICPIVOT_SCP0024, SELECT:SCP_ANL_PRODUCTION_PLAN_FIX, REF:STRING_SPLIT, SELECT:SCM_SYS_CALENDAR_M, DYNAMIC@SCP0024_GET_PRODUCTION_PLAN_FIX"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","event","btnUnfix.Click","BtnUnfix_Click > SaveData_FixInfo_U > FindData_Main > InitSpread > GetSpdTitle","GetSpdTitle","1151","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","event","btnUnfix.Click","BtnUnfix_Click > SaveData_FixInfo_U > SCM_SYS_LOG_BATCH","SCM_SYS_LOG_BATCH","1553","SCP.PR_SCM_SYS_LOG_BATCH","MATCH","SP PR_SCM_SYS_LOG_BATCH","EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","event","this.btnW26.Click","BtnW26_Click > GetDayRange","GetDayRange","1190","SCP.SCM0001_GET_SCP_DAY_PERIOD","MATCH","SP SCM0001_GET_SCP_DAY_PERIOD","EXEC:SCM0001_GET_SCP_DAY_PERIOD, REF:FN_MULTY_TIME, SELECT:SCM_SYS_CALENDAR_M, REF:FN_WEEKOFDAY_DATE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:CTE_DATE"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","event","this.btnW52.Click","BtnW52_Click > GetDayRange","GetDayRange","1190","SCP.SCM0001_GET_SCP_DAY_PERIOD","MATCH","SP SCM0001_GET_SCP_DAY_PERIOD","EXEC:SCM0001_GET_SCP_DAY_PERIOD, REF:FN_MULTY_TIME, SELECT:SCM_SYS_CALENDAR_M, REF:FN_WEEKOFDAY_DATE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:CTE_DATE"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","event","this.btnWLast.Click","BtnWLast_Click > GetDayRange","GetDayRange","1190","SCP.SCM0001_GET_SCP_DAY_PERIOD","MATCH","SP SCM0001_GET_SCP_DAY_PERIOD","EXEC:SCM0001_GET_SCP_DAY_PERIOD, REF:FN_MULTY_TIME, SELECT:SCM_SYS_CALENDAR_M, REF:FN_WEEKOFDAY_DATE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:CTE_DATE"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","button","FindButton","FindButton > FindData_Main","FindData_Main","876","SCP.SCP0024_GET_PRODUCTION_PLAN_FIX","MATCH","SP SCP0024_GET_PRODUCTION_PLAN_FIX","EXEC:SCP0024_GET_PRODUCTION_PLAN_FIX, INSERT:#TBLDYNAMICPIVOT_SCP0024, SELECT:SCP_ANL_PRODUCTION_PLAN_FIX, REF:STRING_SPLIT, SELECT:SCM_SYS_CALENDAR_M, DYNAMIC@SCP0024_GET_PRODUCTION_PLAN_FIX"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","button","FindButton","FindButton > FindData_Main > InitSpread > GetSpdTitle","GetSpdTitle","1151","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","unreached","(진입점 미연결)","SaveData","SaveData","1012","SCP.SCP0024_SAVE_PRODUCTION_PLAN_FIX","MATCH","SP SCP0024_SAVE_PRODUCTION_PLAN_FIX","EXEC:SCP0024_SAVE_PRODUCTION_PLAN_FIX, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_ANL_PRODUCTION_PLAN_FIX, EXEC:PR_SCP_ANL_PRODUCTION_PLAN_FIX_HIST, INSERT:SCP_ANL_PRODUCTION_PLAN_FIX, UPDATE:SCP_ANL_PRODUCTION_PLAN_FIX, DELETE:SCP_ANL_PRODUCTION_PLAN_FIX, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCP_ANL_PRODUCTION_PLAN_FIX_H"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","unreached","(진입점 미연결)","SaveData_FixInfo","SaveData_FixInfo","1684","SCP.SCP0024_SAVE_PRODUCTION_PLAN_FIX","MATCH","SP SCP0024_SAVE_PRODUCTION_PLAN_FIX","EXEC:SCP0024_SAVE_PRODUCTION_PLAN_FIX, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_ANL_PRODUCTION_PLAN_FIX, EXEC:PR_SCP_ANL_PRODUCTION_PLAN_FIX_HIST, INSERT:SCP_ANL_PRODUCTION_PLAN_FIX, UPDATE:SCP_ANL_PRODUCTION_PLAN_FIX, DELETE:SCP_ANL_PRODUCTION_PLAN_FIX, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCP_ANL_PRODUCTION_PLAN_FIX_H"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","unreached","(진입점 미연결)","<field:dtElectrodeType>","<field:dtElectrodeType>","291","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
```

### FILE events.csv (13 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix",".ctor","387","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitEvent","570","this.spdMain","CellDoubleClick","SpdMain_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitEvent","572","this.spdMain","TopChange","SpdMain_TopChange","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitEvent","575","this.cboBucketType","SelectedIndexChanged","cboBucketType_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitEvent","576","this.chkSum","CheckedChanged","chkSum_CheckedChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitEvent","577","this.btnItemId","Click","btnItemId_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitEvent","579","cboOperationGroup","SelectedIndexChanged","CboOperationGroup_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitEvent","581","cboDivision","SelectedIndexChanged","CboDivision_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitEvent","582","clbPlantSite","SelectedIndexChanged","ClbPlantSite_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitEvent","584","btnUnfix","Click","BtnUnfix_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitEvent","586","this.btnW26","Click","BtnW26_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitEvent","587","this.btnW52","Click","BtnW52_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitEvent","588","this.btnWLast","Click","BtnWLast_Click","+="
```

### FILE controls.csv (36 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","usrButton1","GSCM.Windows.Forms.Controls.UsrButton","","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","dCalendar","GSCM.Windows.Forms.Controls.UsrDateRangePicker3","usrLayoutControl2","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","btnWLast","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","btnW52","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","btnW26","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","btnItemId","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","txtItemId","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","clbLine","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","cboOperationGroup","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","cboDivision","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","chkSum","GSCM.Windows.Forms.Controls.UsrCheckBox","usrLayoutControl2","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","clbPlantSite","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","cboBucketType","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","cboElectrode","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","btnUnfix","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","49"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","50"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","Division","DevExpress.XtraLayout.LayoutControlItem","","51"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","layoutControlItem1","DevExpress.XtraLayout.LayoutControlItem","","52"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","layoutControlItem7","DevExpress.XtraLayout.LayoutControlItem","","53"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","lblBucket","DevExpress.XtraLayout.LayoutControlItem","","54"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","layoutControlItem3","DevExpress.XtraLayout.LayoutControlItem","","55"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","layoutControlItem2","DevExpress.XtraLayout.LayoutControlItem","","56"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","layoutControlItem4","DevExpress.XtraLayout.LayoutControlItem","","57"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","58"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","layoutControlItem11","DevExpress.XtraLayout.LayoutControlItem","","59"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","layoutControlItem8","DevExpress.XtraLayout.LayoutControlItem","","60"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","layoutControlItem9","DevExpress.XtraLayout.LayoutControlItem","","61"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","emptySpaceItem2","DevExpress.XtraLayout.EmptySpaceItem","","62"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","layoutControlItem5","DevExpress.XtraLayout.LayoutControlItem","","63"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","layoutControlItem10","DevExpress.XtraLayout.LayoutControlItem","","64"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","layoutControlItem12","DevExpress.XtraLayout.LayoutControlItem","","65"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","layoutControlItem13","DevExpress.XtraLayout.LayoutControlItem","","66"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","spdMain","FarPoint.Win.Spread.FpSpread","this","67"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","68"
```

### FILE props.csv (86 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","124","usrButton1","Size","new System.Drawing.Size(75, 23)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","133","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","136","usrConditionPanel1","Size","new System.Drawing.Size(1294, 70)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","138","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","157","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","162","usrLayoutControl2","Size","new System.Drawing.Size(1294, 70)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","164","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","205","dCalendar","Size","new System.Drawing.Size(210, 22)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","245","btnWLast","Size","new System.Drawing.Size(56, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","248","btnWLast","Text","""W"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","281","btnW52","Size","new System.Drawing.Size(56, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","284","btnW52","Text","""W52"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","317","btnW26","Size","new System.Drawing.Size(56, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","320","btnW26","Text","""W26"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","353","btnItemId","Size","new System.Drawing.Size(39, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","389","txtItemId","Size","new System.Drawing.Size(171, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","425","clbLine","Size","new System.Drawing.Size(224, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","464","cboOperationGroup","Size","new System.Drawing.Size(148, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","500","cboDivision","Size","new System.Drawing.Size(216, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","507","chkSum","Checked","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","535","chkSum","Size","new System.Drawing.Size(109, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","538","chkSum","Text","""Sum"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","573","clbPlantSite","Size","new System.Drawing.Size(210, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","612","cboBucketType","Size","new System.Drawing.Size(202, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","648","cboElectrode","Size","new System.Drawing.Size(133, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","684","btnUnfix","Size","new System.Drawing.Size(98, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","687","btnUnfix","Text","""Unfix"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","714","layoutControlGroup2","Size","new System.Drawing.Size(1294, 74)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","719","Division","Control","this.cboDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","722","Division","Size","new System.Drawing.Size(271, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","723","Division","Text","""Division*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","730","layoutControlItem1","Control","this.cboOperationGroup"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","733","layoutControlItem1","Size","new System.Drawing.Size(255, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","734","layoutControlItem1","Text","""Operation Group*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","741","layoutControlItem7","Control","this.clbPlantSite"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","745","layoutControlItem7","Size","new System.Drawing.Size(271, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","747","layoutControlItem7","Text","""Plant Site"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","754","lblBucket","Control","this.cboBucketType"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","759","lblBucket","Size","new System.Drawing.Size(262, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","760","lblBucket","Text","""Bucket"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","767","layoutControlItem3","Control","this.clbLine"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","770","layoutControlItem3","Size","new System.Drawing.Size(255, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","771","layoutControlItem3","Text","""Line"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","778","layoutControlItem2","Control","this.txtItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","781","layoutControlItem2","Size","new System.Drawing.Size(219, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","782","layoutControlItem2","Text","""Material"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","787","layoutControlItem4","Control","this.btnItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","792","layoutControlItem4","Size","new System.Drawing.Size(43, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","802","emptySpaceItem1","Size","new System.Drawing.Size(113, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","808","layoutControlItem11","Control","this.cboElectrode"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","812","layoutControlItem11","Size","new System.Drawing.Size(194, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","813","layoutControlItem11","Text","""Electrode"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","820","layoutControlItem8","Control","this.chkSum"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","825","layoutControlItem8","Size","new System.Drawing.Size(113, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","834","layoutControlItem9","Control","this.btnUnfix"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","840","layoutControlItem9","Size","new System.Drawing.Size(102, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","850","emptySpaceItem2","Size","new System.Drawing.Size(10, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","855","layoutControlItem5","Control","this.btnW26"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","860","layoutControlItem5","Size","new System.Drawing.Size(60, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","867","layoutControlItem10","Control","this.btnW52"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","872","layoutControlItem10","Size","new System.Drawing.Size(60, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","879","layoutControlItem12","Control","this.btnWLast"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","884","layoutControlItem12","Size","new System.Drawing.Size(60, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","891","layoutControlItem13","Control","this.dCalendar"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","896","layoutControlItem13","Size","new System.Drawing.Size(260, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","898","layoutControlItem13","Text","""Period*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","906","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","911","spdMain","Size","new System.Drawing.Size(1294, 579)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","963","this","Text","""Production Plan Fix"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","DefineProperty","409","chkSum","Checked","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitControls","444","btnWLast","Text","""W"" + dailyPlanPeriod"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitSpread","475","spdInfo.ActiveSheet.Columns[siMain.GetColumnIndex(""ORIGIN_DIVISION_ID"")]","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitSpread","476","spdInfo.ActiveSheet.Columns[siMain.GetColumnIndex(""ELECTRODE_TYPE"")]","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitSpread","480","spdInfo.ActiveSheet.Columns[siMain.GetColumnIndex(""ORIGIN_DIVISION_ID"")]","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitSpread","481","spdInfo.ActiveSheet.Columns[siMain.GetColumnIndex(""ELECTRODE_TYPE"")]","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","btnItemId_Click","660","txtItemId","Text","itemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SetSpreadColumn","719","siObj.ActiveSheet.Columns[iCol]","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SetSpreadColumn","724","siObj.ActiveSheet.Columns[iCol]","Visible","chkSum.Checked"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SetSpreadColumn","731","siObj.ActiveSheet.Columns[iCol]","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SetSpreadColumn","735","siObj.ActiveSheet.Columns[iCol]","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SetSpreadColumn","740","siObj.ActiveSheet.Columns[iCol]","Visible","chkSum.Checked"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SetSpreadColumn","747","siObj.ActiveSheet.Columns[iCol]","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SetSpreadColumn","751","siObj.ActiveSheet.Columns[iCol]","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SetChangedControl","836","cboElectrode","Enabled","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SetChangedControl","840","cboElectrode","Enabled","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","CboDivision_SelectedIndexChanged","1116","btnWLast","Text","""W"" + dailyPlanPeriod"
```

### FILE grid_effective.csv (12 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"Model","META+코드연결","DIVISION_ID","Division","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Model","META+코드연결","ELECTRODE_TYPE","Electrode Type","META","기본 →숨김","기본 →숨김","기본 →숨김","기본 →숨김","기본 →숨김","기본 →숨김","기본 →숨김","기본 →숨김","기본 →표시","기본 →표시","기본 →표시","기본 →표시","기본 →표시","기본 →표시"
"Model","META+코드연결","ITEM_ID","Material","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Model","META+코드연결","LINE_ID","Line","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Model","META+코드연결","MEASURE","Measure","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Model","META+코드연결","NICK_NAME","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Model","META+코드연결","OPERATION_GROUP","Operation Group","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Model","META+코드연결","OPERATION_GROUP_NAME","Operation Group","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Model","META+코드연결","OPERATION_ID","Operation ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Model","META+코드연결","ORIGIN_DIVISION_ID","Origin Div","META","기본 →숨김","기본 →숨김","기본 →숨김","기본 →숨김","기본 →숨김","기본 →숨김","기본 →숨김","기본 →숨김","기본 →표시","기본 →표시","기본 →표시","기본 →표시","기본 →표시","기본 →표시"
"Model","META+코드연결","SCM_SITE_DESCRIPTION","Plant Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Model","META+코드연결","SCM_SITE_ID","Plant Site","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
```

### FILE grid_code.csv (38 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","CreateSpread","449","Model","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Model ¦ Model ¦ 3 ¦ 1 ¦ 35","","","spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 3 ¦ 1 ¦ 35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","CreateSpread","450","0","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ 0","","","spdMain.Name ¦ 0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","CreateSpread","452","0","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitSpread","463","Model","SHEET","InitSheet","HARDCODED","","","","Model","","if(spdInfo.SheetName == ""Model"")","SpdSheet.shtMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitSpread","465","Model","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:spdInfo} ¦ 3","siObj,iColumnHeaderRowCount","if(spdInfo.SheetName == ""Model"")","spdInfo ¦ 3"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitSpread","467","Model","LOCAL_METHOD","local:InitSpreadDateColumn","EXPR","","","","{p:spdInfo} ¦ {?spdInfo.nIdxData}","","if(spdInfo.SheetName == ""Model"")","spdInfo ¦ spdInfo.nIdxData"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitSpread","469","Model","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, 0)}","","if(spdInfo.SheetName == ""Model"")","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitSpread","475","Model","OVERRIDE","set:Visible","EXPR","","","ORIGIN_DIVISION_ID","{?false}","Visible","if(spdInfo.SheetName == ""Model"") ⟫ if(!_division.Substring(0, 2).Equals(""EE""))","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitSpread","476","Model","OVERRIDE","set:Visible","EXPR","","","ELECTRODE_TYPE","{?false}","Visible","if(spdInfo.SheetName == ""Model"") ⟫ if(!_division.Substring(0, 2).Equals(""EE""))","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitSpread","480","Model","OVERRIDE","set:Visible","EXPR","","","ORIGIN_DIVISION_ID","{?true}","Visible","if(spdInfo.SheetName == ""Model"") ⟫ else!(!_division.Substring(0, 2).Equals(""EE""))","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitSpread","481","Model","OVERRIDE","set:Visible","EXPR","","","ELECTRODE_TYPE","{?true}","Visible","if(spdInfo.SheetName == ""Model"") ⟫ else!(!_division.Substring(0, 2).Equals(""EE""))","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitSpreadDateColumn","520","","COLUMN","AddTextColumn","DB_DRIVEN","{?dr[DefColumns.COLUMN_LABEL_NAME]}","{?dr[DefColumns.COLUMN_NAME]}","","{?dr[DefColumns.COLUMN_LABEL_NAME]} ¦ {?dr[DefColumns.COLUMN_NAME]} ¦ {?FPMerge.None} ¦ 0 ¦ {?false}","sHeaderText,sFieldName,merge,fWidth,bVisible","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sColumnName.IndexOf(""B_"") > 0)","sColumnLabelname ¦ sColumnName ¦ FPMerge.None ¦ 0 ¦ false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitSpreadDateColumn","524","","COLUMN","AddTextColumn","DB_DRIVEN","{?dr[DefColumns.COLUMN_LABEL_NAME]}","{?dr[DefColumns.COLUMN_NAME]}","","{?dr[DefColumns.COLUMN_LABEL_NAME]} ¦ {?dr[DefColumns.COLUMN_NAME]} ¦ {?FPMerge.None} ¦ 70 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sColumnName.IndexOf(""B_"") > 0)","sColumnLabelname ¦ sColumnName ¦ FPMerge.None ¦ 70 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitSpreadDateColumn","528","","OVERRIDE","set:ForeColor","EXPR","","","","{?sDayCode == ""SAT""? Color.Blue : Color.Red}","ForeColor","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sColumnName.IndexOf(""B_"") > 0) ⟫ if(sDayCode == ""SAT""|| sDayCode == ""SUN"")","sDayCode == DefColumnsLabel.Saturday ? Color.Blue : Color.Re…"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitSpreadDateColumn","535","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","0 ¦ {p:nIdxData} || {?iLargeStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefColumns.LARGE_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sLargeSpanName != sLargeLabelName)","0 ¦ iLargeStartCol ¦ 1 ¦ iLargeSpanCnt ¦ 20 ¦ sLargeSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitSpreadDateColumn","536","","OTHER","ColumnHeaderSpan","EXPR","","","","1 ¦ {p:nIdxData} || {?iLargeStartCol}0 ¦ 2 ¦ 1 ¦ 20 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sLargeSpanName != sLargeLabelName)","1 ¦ iLargeStartCol ¦ 2 ¦ 1 ¦ 20 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitSpreadDateColumn","541","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","1 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefColumns.SMALL_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sLargeSpanName != sLargeLabelName)","1 ¦ iSmallStartCol ¦ 1 ¦ iSmallSpanCnt ¦ 20 ¦ sSmallSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitSpreadDateColumn","542","","OTHER","ColumnHeaderSpan","EXPR","","","","2 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 1 ¦ 30 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sLargeSpanName != sLargeLabelName)","2 ¦ iSmallStartCol ¦ 1 ¦ 1 ¦ 30 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitSpreadDateColumn","550","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","1 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefColumns.SMALL_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sLargeSpanName != sLargeLabelName) ⟫ if(sSmallSpanName != sSmallLabelName)","1 ¦ iSmallStartCol ¦ 1 ¦ iSmallSpanCnt ¦ 20 ¦ sSmallSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitSpreadDateColumn","551","","OTHER","ColumnHeaderSpan","EXPR","","","","2 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 1 ¦ 20 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sLargeSpanName != sLargeLabelName) ⟫ if(sSmallSpanName != sSmallLabelName)","2 ¦ iSmallStartCol ¦ 1 ¦ 1 ¦ 20 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitSpreadDateColumn","561","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","1 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefColumns.SMALL_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ iSmallStartCol ¦ 1 ¦ iSmallSpanCnt ¦ 20 ¦ sSmallSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitSpreadDateColumn","562","","OTHER","ColumnHeaderSpan","EXPR","","","","2 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 1 ¦ 20 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","2 ¦ iSmallStartCol ¦ 1 ¦ 1 ¦ 20 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitSpreadDateColumn","563","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","0 ¦ {p:nIdxData} || {?iLargeStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefColumns.LARGE_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","0 ¦ iLargeStartCol ¦ 1 ¦ iLargeSpanCnt ¦ 20 ¦ sLargeSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","InitSpreadDateColumn","564","","OTHER","ColumnHeaderSpan","EXPR","","","","1 ¦ {p:nIdxData} || {?iLargeStartCol}0 ¦ 2 ¦ 1 ¦ 20 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ iLargeStartCol ¦ 2 ¦ 1 ¦ 20 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","cboBucketType_SelectedIndexChanged","644","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, 0)}","","","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","chkSum_CheckedChanged","706","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, 0)}","","","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SetSpreadColumn","719","","OVERRIDE","set:Visible","EXPR","","","","{?true}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ if(_bucket_type == ""DAILY"") ⟫ if(siObj.GetColumnTag(iCol).IndexOf(""D_"") == 0 || siObj.GetColumnTag(iCol).IndexOf(""W_"") == 0)","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SetSpreadColumn","724","","OVERRIDE","set:Visible","EXPR","","","","{?chkSum.Checked}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ if(_bucket_type == ""DAILY"") ⟫ if(siObj.GetColumnTag(iCol).IndexOf(""M_"") == 0 || siObj.GetColumnTag(iCol).IndexOf(""W_"") == 0)","chkSum.Checked"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SetSpreadColumn","731","","OVERRIDE","set:Visible","EXPR","","","","{?false}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(_bucket_type == ""DAILY"") ⟫ if(_bucket_type == ""WEEKLY"") ⟫ if(siObj.GetColumnTag(iCol).IndexOf(""D_"") == 0)","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SetSpreadColumn","735","","OVERRIDE","set:Visible","EXPR","","","","{?true}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(_bucket_type == ""DAILY"") ⟫ if(_bucket_type == ""WEEKLY"") ⟫ else!(siObj.GetColumnTag(iCol).IndexOf(""D_"") == 0) ⟫ if(siObj.GetColumnTag(iCol).IndexOf(""W_"") == 0)","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SetSpreadColumn","740","","OVERRIDE","set:Visible","EXPR","","","","{?chkSum.Checked}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(_bucket_type == ""DAILY"") ⟫ if(_bucket_type == ""WEEKLY"") ⟫ if(siObj.GetColumnTag(iCol).IndexOf(""M_"") == 0)","chkSum.Checked"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SetSpreadColumn","747","","OVERRIDE","set:Visible","EXPR","","","","{?false}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(_bucket_type == ""DAILY"") ⟫ else!(_bucket_type == ""WEEKLY"") ⟫ if(_bucket_type == ""MONTHLY"") ⟫ if(siObj.GetColumnTag(iCol).IndexOf(""D_"") == 0 || siObj.GetColumnTag(iCol).IndexOf(""W_"") == 0)","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SetSpreadColumn","751","","OVERRIDE","set:Visible","EXPR","","","","{?true}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(_bucket_type == ""DAILY"") ⟫ else!(_bucket_type == ""WEEKLY"") ⟫ if(_bucket_type == ""MONTHLY"") ⟫ else!(siObj.GetColumnTag(iCol).IndexOf(""D_"") == 0 || siObj.GetColumnTag(iCol).IndexOf(""W_"") == 0) ⟫ if(siObj.GetColumnTag(iCol).IndexOf(""M_"") == 0)","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","FindData_Main","919","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, 0)}","","if(siMain.GetMaxRowIndex() > 0)","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","928","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","929","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","930","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs","SCP0024_ProductionPlanFix","InitializeComponent","931","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (31 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData_FixInfo_U","1393","dr","p_active_flag","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData_FixInfo_U","1394","dr","p_division_id","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData_FixInfo_U","1395","dr","p_operation_group","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData_FixInfo_U","1396","dr","p_scm_site_id","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData_FixInfo_U","1397","dr","p_line_id","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData_FixInfo_U","1398","dr","p_item_id","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData_FixInfo_U","1399","dr","p_operation_id","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData_FixInfo_U","1400","dr","p_yyyymmdd","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData_FixInfo_U","1401","dr","p_qty","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData_FixInfo_U","1402","dr","p_fix_reason","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData_FixInfo_U","1403","dr","p_origin_division_id","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData_FixInfo_U","1404","dr","p_electrode_type","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData_FixInfo_U","1405","dr","p_user_id","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData_FixInfo_U","1445","dr","p_active_flag","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData_FixInfo_U","1446","dr","p_division_id","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData_FixInfo_U","1447","dr","p_operation_group","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData_FixInfo_U","1448","dr","p_scm_site_id","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData_FixInfo_U","1449","dr","p_line_id","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData_FixInfo_U","1450","dr","p_item_id","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData_FixInfo_U","1451","dr","p_operation_id","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData_FixInfo_U","1452","dr","p_yyyymmdd","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData_FixInfo_U","1453","dr","p_qty","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData_FixInfo_U","1454","dr","p_fix_reason","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData_FixInfo_U","1455","dr","p_origin_division_id","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData_FixInfo_U","1456","dr","p_electrode_type","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData_FixInfo_U","1457","dr","p_user_id","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData_FixInfo_U","1499","result.Rows[0]","result_code","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData_FixInfo_U","1502","result.Rows[0]","result_cnt","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData_FixInfo_U","1507","result.Rows[0]","result_code","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData_FixInfo_U","1509","result.Rows[0]","err_message","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs","SCP0024_ProductionPlanFix","SaveData_FixInfo","1719","dtErr.Rows[0]","ERR_MESSAGE","[]"
```

### FILE commented_calls.csv (0 rows)
```csv
"variant","file","line","kind","candidate","key","status"
```

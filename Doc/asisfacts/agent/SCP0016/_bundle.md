# SCP0016 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.csproj | 34 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.csproj | 1359 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.csproj | 975 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| button:FindButton | FindButton > FindData_Main | 739 | SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL | MATCH | SP SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL |
| button:FindButton | FindButton > FindData_Main | 782 | SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL | MATCH | SP SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL |
| button:FindButton | FindButton > FindData_Main > InitSpread_2 > GetSpdTitle | 1123 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO |
| button:FindButton | FindButton > FindData_Main > InitSpread_2 > GetSpdTitle | 1123 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| event:this.btnColumn.Click | BtnColumn_Click > InitSpread_2 > GetSpdTitle | 1123 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO |
| event:this.btnColumn.Click | BtnColumn_Click > InitSpread_2 > GetSpdTitle | 1123 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| event:this.btnMeasure.Click | btnMeasure_Click > InitSpread_2 > GetSpdTitle | 1123 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO |
| event:this.btnMeasure.Click | btnMeasure_Click > InitSpread_2 > GetSpdTitle | 1123 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| event:this.cboBucketType.SelectedIndexChanged | cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle | 1123 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO |
| event:this.cboBucketType.SelectedIndexChanged | cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle | 1123 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| event:this.dCalendar.ValueChanged | dCalendar_ValueChanged > cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle | 1123 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO |
| event:this.dCalendar.ValueChanged | dCalendar_ValueChanged > cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle | 1123 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| event:this.Load | Form_Load > InitControls | 207 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| event:this.Load | Form_Load > InitControls | 210 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| event:this.Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | 1123 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO |
| event:this.Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | 1123 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH | 2 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER, UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | 1 | SP SCP0009_GET_SHEET_CALENDAR_3SPAN | EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M |  |
| SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | MATCH | 1 | SP SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, INSERT:#T_M, SELECT:SCM_SYS_CALENDAR_M, INSERT:#T_W, SELECT:#T_M, INSERT:#T_D, SELECT:#T_W, CREATE:#T_WHOLE, SELECT:#T_D, INSERT:#T_WHOLE, SELECT:#T_WHOLE |  |
| SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL | MATCH | 1 | SP SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL | EXEC:SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL, SELECT:SCM_MST_TITLESET_USER, REF:FN_GET_IN_STR, CREATE:#TMP_SCP0016_DATA1, DYNAMIC@SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL, INSERT:#TMP_SCP0016_BOD_N_V, SELECT:SCP_MST_BOD_N_V, CREATE:#TBLDYNAMICPIVOT_SCP0016, REF:FN_GET_DIVISION_DIV, SELECT:SCM_SYS_CALENDAR_M, REF:FN_SCM_SPLIT, SELECT:SCM_MST_DIVISION |  |
| SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL | MATCH | 1 | SP SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL | EXEC:SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL, REF:FN_GET_IN_STR, SELECT:SCM_MST_TITLESET_USER, CREATE:#TBLDYNAMICPIVOT_SCP0016, REF:FN_GET_DIVISION_DIV, DYNAMIC@SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL, SELECT:SCM_SYS_CALENDAR_M, REF:FN_SCM_SPLIT, SELECT:SCM_MST_DIVISION |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| GetCheckedListValue | SetChangedControl:232, FindData_Main:671, FindData_Main:674, FindData_Main:679, FindData_Main:680, SetOperationGroupByDivision:927, GetDayRange:1148 | CString.GetCheckedListValue | CODE |
| GetSpdTitle | InitSpread_2:306 | SpreadInfo.GetSpdTitle | COLUMN_NAME, SORT_ORDER_NO |
| SetSheetHeaderColumn | InitSpread_2:308 | SpreadInfo.SetSheetHeaderColumn | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |
| InitSpreadDateColumn | InitSpread_2:310 | SpreadInfo.InitSpreadDateColumn | COLUMN_LABEL_NAME, COLUMN_NAME, DAY_CODE, LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this | Load | Form_Load | .ctor:171 |
| cboDivision | SelectedIndexChanged | CboDivision_SelectedIndexChanged | InitEvent:564 |
| clbVersion | SelectedIndexChanged | ClbVersion_SelectedIndexChanged | InitEvent:565 |
| this.cboBucketType | SelectedIndexChanged | cboBucketType_SelectedIndexChanged | InitEvent:566 |
| this.dCalendar | ValueChanged | dCalendar_ValueChanged | InitEvent:567 |
| this.chkSum | CheckedChanged | chkSum_CheckedChanged | InitEvent:570 |
| this.btnProject | Click | BtnProject_Click | InitEvent:572 |
| this.btnItem_Id | Click | BtnItem_Id_Click | InitEvent:573 |
| this.btnMeasure | Click | btnMeasure_Click | InitEvent:574 |
| this.spdMain | CellDoubleClick | SpdMain_CellDoubleClick | InitEvent:576 |
| this.spdMain | TopChange | SpdMain_TopChange | InitEvent:577 |
| this.btnColumn | Click | BtnColumn_Click | InitEvent:580 |

## 6. 컨트롤 (35개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 13 | lblProject, lciSum, lblCombo, lblCombo1, layoutControlItem2, lblItemId, layoutControlItem4, layoutControlItem1, lblBucket, layoutControlItem3, layoutControlItem5, layoutControlItem7, layoutControlItem6 |
| UsrButton | 5 | usrButton1, btnColumn, btnMeasure, btnProject, btnItem_Id |
| UsrCombo | 3 | cboBizType, cboDivision, cboBucketType |
| EmptySpaceItem | 3 | emptySpaceItem1, emptySpaceItem3, emptySpaceItem2 |
| UsrMultiLineEditor | 2 | txtItem_Id, txtProject |
| UsrCheckedList | 2 | clbVersion, clbElecType |
| UsrConditionPanel | 1 | usrConditionPanel1 |
| UsrLayoutControl | 1 | usrLayoutControl2 |
| UsrDateRangePicker3 | 1 | dCalendar |
| UsrCheckBox | 1 | chkSum |
| LayoutControlGroup | 1 | layoutControlGroup2 |
| SheetView | 1 | spdMain_Sheet1 |
| FpSpread | 1 | spdMain |

## 7. 확인 필요 (0건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 21 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 28 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.SCM_MST_SHEET_MEASURE | 8 | dbmeta_dbo_SCM_MST_SHEET_MEASURE.csv |
| dbo.SCM_MST_TITLESET_USER | 20 | dbmeta_dbo_SCM_MST_TITLESET_USER.csv |
| dbo.TB_FX_Favorite | 6 | dbmeta_dbo_TB_FX_Favorite.csv |
| dbo.TB_FX_GroupMenuAuth | 13 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| dbo.TB_FX_MenuItemInfo | 1 | dbmeta_dbo_TB_FX_MenuItemInfo.csv |
| dbo.TB_FX_ProgramInfo | 1 | dbmeta_dbo_TB_FX_ProgramInfo.csv |
| dbo.TB_FX_SearchCondition | 63 | dbmeta_dbo_TB_FX_SearchCondition.csv |

## 9. 주석/비활성 처리된 호출 (4건, 활성 집계 제외)
| 줄 | 값 | 상태 |
|---:|---|---|
| 267 | SCP.SCP0011_GET_LAST_PLAN_VERSION | commented:MATCH |
| 825 | SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL | commented:MATCH |
| 1157 | SCP.SCM0001_GET_SCP_PERIOD | commented:MATCH |
| 1156 | SCP.GET_DATE_RANGE_1MONTH | commented:MATCH |

## 10. Division별 Grid 정의 (메타 규칙 전개, 상세 grid_rule.csv)
규칙: DIVISION_ID 빈값=전체 / VISIBLE_FLAG·VALID_YN='Y' / USER_SELECTABLE_FLAG='N'=필수 / DEFAULT_FLAG='Y'=기본 / 그 외=선택. 셀 값은 `필수+기본/선택` 컬럼 수.

| 테이블 | 프로그램 | 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCM_MST_SHEET_COLUMNS | SCP0016 | Waterfall Shipment Plan | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 |
| SCM_MST_SHEET_MEASURE | SCP0016 | Shipment Plan FG | 8/0 | 8/0 | 8/0 | 8/0 | 8/0 | 8/0 | 8/0 | 8/0 | 8/0 | 8/0 | 8/0 | 8/0 | 8/0 | 8/0 |

실제 SP 실행 결과와 매칭되는 시트가 없습니다 (grid 단계 미실행 또는 시트명 불일치).

## 11. 코드로 정의된 Grid — 구성 방식: **HYBRID: META(프레임워크) + DB루프(코드) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: Waterfall Shipment Plan
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumn@InitSpread_2:308
- 화면이 직접 정의한 Grid 메서드(프레임워크와 이름만 같음, 내부 코드가 위 표에 전개됨): InitSpreadDateColumn, SetSpreadColumn, InitSpreadDateColumnISO, InitSpreadDateColumnNotISO

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| InitSpreadDateColumnISO |  | 420 | DB루프 | AddNumColumn | {?dr[DefColumns.COLUMN_LABEL_NAME]} | {?dr[DefColumns.COLUMN_NAME]} | for(i <= dsSpdTitle.Tables[0].Rows.Count-1) |
| InitSpreadDateColumnNotISO |  | 493 | DB루프 | AddTextColumn | {?dr[DefColumns.COLUMN_LABEL_NAME]} | {?dr[DefColumns.COLUMN_NAME]} | foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(cCOLUMN_NAME.IndexOf("B_") > 0) |
| InitSpreadDateColumnNotISO |  | 501 | DB루프 | AddNumColumn | {?dr[DefColumns.COLUMN_LABEL_NAME]} | {?dr[DefColumns.COLUMN_NAME]} | foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(cCOLUMN_NAME.IndexOf("B_") > 0) |
| InitSpreadDateColumnNotISO |  | 507 | 표시/라벨 변경 | set:ForeColor | ForeColor = {?cDAY_CODE == "SAT"? Color.Blue : Color.Red} |  | foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(cCOLUMN_NAME.IndexOf("B_") > 0) ⟫ if(cDAY_CODE == "SAT"\|\| cDAY_CODE == "SUN") |
| SetSpreadColumn |  | 1235 | 표시/라벨 변경 | set:Visible | Visible = {?true} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ switch(cboBucketType.ControlValues)case "DAILY" ⟫ if(isDaily \|\| isWeekly) |
| SetSpreadColumn |  | 1240 | 표시/라벨 변경 | set:Visible | Visible = {?chkSum.Checked} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ switch(cboBucketType.ControlValues)case "DAILY" ⟫ if(isMonthly \|\| isWeekly) |
| SetSpreadColumn |  | 1249 | 표시/라벨 변경 | set:Visible | Visible = {?false} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ switch(cboBucketType.ControlValues)case "WEEKLY" ⟫ if(isDaily) |
| SetSpreadColumn |  | 1253 | 표시/라벨 변경 | set:Visible | Visible = {?true} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ switch(cboBucketType.ControlValues)case "WEEKLY" ⟫ else!(isDaily) ⟫ if(isWeekly) |
| SetSpreadColumn |  | 1258 | 표시/라벨 변경 | set:Visible | Visible = {?chkSum.Checked} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ switch(cboBucketType.ControlValues)case "WEEKLY" ⟫ if(isMonthly) |
| SetSpreadColumn |  | 1265 | 표시/라벨 변경 | set:Visible | Visible = {?isWeeklyISO} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ switch(cboBucketType.ControlValues)case "WEEKLY_ISO" |
| SetSpreadColumn |  | 1273 | 표시/라벨 변경 | set:Visible | Visible = {?false} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ switch(cboBucketType.ControlValues)case "MONTHLY" ⟫ if(isDaily \|\| isWeekly) |
| SetSpreadColumn |  | 1277 | 표시/라벨 변경 | set:Visible | Visible = {?true} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ switch(cboBucketType.ControlValues)case "MONTHLY" ⟫ else!(isDaily \|\| isWeekly) |
| InitializeComponent |  | 861 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 862 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 863 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 864 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Waterfall Shipment Plan | META+코드연결 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (6 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitControls","207","derived","biz","CommonData.CommonDataList [code=LookupCommon]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.LookupCommon:Type.LookupCommon] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitControls","210","derived","biz","CommonData.CommonDataList [code=LookupCommon]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.LookupCommon:Type.LookupCommon] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","FindData_Main","739","ctor","fox","SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL","SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL","MATCH","SP SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL","EXEC:SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL, SELECT:SCM_MST_TITLESET_USER, REF:FN_GET_IN_STR, CREATE:#TMP_SCP0016_DATA1, DYNAMIC@SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL, INSERT:#TMP_SCP0016_BOD_N_V, SELECT:SCP_MST_BOD_N_V, CREATE:#TBLDYNAMICPIVOT_SCP0016, REF:FN_GET_DIVISION_DIV, SELECT:SCM_SYS_CALENDAR_M, REF:FN_SCM_SPLIT, SELECT:SCM_MST_DIVISION","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","FindData_Main","782","ctor","fox","SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL","SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL","MATCH","SP SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL","EXEC:SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL, REF:FN_GET_IN_STR, SELECT:SCM_MST_TITLESET_USER, CREATE:#TBLDYNAMICPIVOT_SCP0016, REF:FN_GET_DIVISION_DIV, DYNAMIC@SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL, SELECT:SCM_SYS_CALENDAR_M, REF:FN_SCM_SPLIT, SELECT:SCM_MST_DIVISION","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","GetSpdTitle","1123","ctor","fox","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, INSERT:#T_M, SELECT:SCM_SYS_CALENDAR_M, INSERT:#T_W, SELECT:#T_M, INSERT:#T_D, SELECT:#T_W, CREATE:#T_WHOLE, SELECT:#T_D, INSERT:#T_WHOLE, SELECT:#T_WHOLE","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","GetSpdTitle","1123","ctor","fox","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M","",""
```

### FILE flow.csv (16 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","event","this.Load","Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle","GetSpdTitle","1123","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, INSERT:#T_M, SELECT:SCM_SYS_CALENDAR_M, INSERT:#T_W, SELECT:#T_M, INSERT:#T_D, SELECT:#T_W, CREATE:#T_WHOLE, SELECT:#T_D, INSERT:#T_WHOLE, SELECT:#T_WHOLE"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","event","this.Load","Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle","GetSpdTitle","1123","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","event","this.Load","Form_Load > InitControls","InitControls","207","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","event","this.Load","Form_Load > InitControls","InitControls","210","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","event","this.cboBucketType.SelectedIndexChanged","cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle","GetSpdTitle","1123","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, INSERT:#T_M, SELECT:SCM_SYS_CALENDAR_M, INSERT:#T_W, SELECT:#T_M, INSERT:#T_D, SELECT:#T_W, CREATE:#T_WHOLE, SELECT:#T_D, INSERT:#T_WHOLE, SELECT:#T_WHOLE"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","event","this.cboBucketType.SelectedIndexChanged","cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle","GetSpdTitle","1123","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","event","this.dCalendar.ValueChanged","dCalendar_ValueChanged > cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle","GetSpdTitle","1123","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, INSERT:#T_M, SELECT:SCM_SYS_CALENDAR_M, INSERT:#T_W, SELECT:#T_M, INSERT:#T_D, SELECT:#T_W, CREATE:#T_WHOLE, SELECT:#T_D, INSERT:#T_WHOLE, SELECT:#T_WHOLE"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","event","this.dCalendar.ValueChanged","dCalendar_ValueChanged > cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle","GetSpdTitle","1123","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","event","this.btnMeasure.Click","btnMeasure_Click > InitSpread_2 > GetSpdTitle","GetSpdTitle","1123","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, INSERT:#T_M, SELECT:SCM_SYS_CALENDAR_M, INSERT:#T_W, SELECT:#T_M, INSERT:#T_D, SELECT:#T_W, CREATE:#T_WHOLE, SELECT:#T_D, INSERT:#T_WHOLE, SELECT:#T_WHOLE"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","event","this.btnMeasure.Click","btnMeasure_Click > InitSpread_2 > GetSpdTitle","GetSpdTitle","1123","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","event","this.btnColumn.Click","BtnColumn_Click > InitSpread_2 > GetSpdTitle","GetSpdTitle","1123","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, INSERT:#T_M, SELECT:SCM_SYS_CALENDAR_M, INSERT:#T_W, SELECT:#T_M, INSERT:#T_D, SELECT:#T_W, CREATE:#T_WHOLE, SELECT:#T_D, INSERT:#T_WHOLE, SELECT:#T_WHOLE"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","event","this.btnColumn.Click","BtnColumn_Click > InitSpread_2 > GetSpdTitle","GetSpdTitle","1123","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","button","FindButton","FindButton > FindData_Main","FindData_Main","739","SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL","MATCH","SP SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL","EXEC:SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL, SELECT:SCM_MST_TITLESET_USER, REF:FN_GET_IN_STR, CREATE:#TMP_SCP0016_DATA1, DYNAMIC@SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL, INSERT:#TMP_SCP0016_BOD_N_V, SELECT:SCP_MST_BOD_N_V, CREATE:#TBLDYNAMICPIVOT_SCP0016, REF:FN_GET_DIVISION_DIV, SELECT:SCM_SYS_CALENDAR_M, REF:FN_SCM_SPLIT, SELECT:SCM_MST_DIVISION"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","button","FindButton","FindButton > FindData_Main","FindData_Main","782","SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL","MATCH","SP SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL","EXEC:SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL, REF:FN_GET_IN_STR, SELECT:SCM_MST_TITLESET_USER, CREATE:#TBLDYNAMICPIVOT_SCP0016, REF:FN_GET_DIVISION_DIV, DYNAMIC@SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL, SELECT:SCM_SYS_CALENDAR_M, REF:FN_SCM_SPLIT, SELECT:SCM_MST_DIVISION"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","button","FindButton","FindButton > FindData_Main > InitSpread_2 > GetSpdTitle","GetSpdTitle","1123","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, INSERT:#T_M, SELECT:SCM_SYS_CALENDAR_M, INSERT:#T_W, SELECT:#T_M, INSERT:#T_D, SELECT:#T_W, CREATE:#T_WHOLE, SELECT:#T_D, INSERT:#T_WHOLE, SELECT:#T_WHOLE"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","button","FindButton","FindButton > FindData_Main > InitSpread_2 > GetSpdTitle","GetSpdTitle","1123","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
```

### FILE events.csv (12 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG",".ctor","171","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitEvent","564","cboDivision","SelectedIndexChanged","CboDivision_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitEvent","565","clbVersion","SelectedIndexChanged","ClbVersion_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitEvent","566","this.cboBucketType","SelectedIndexChanged","cboBucketType_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitEvent","567","this.dCalendar","ValueChanged","dCalendar_ValueChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitEvent","570","this.chkSum","CheckedChanged","chkSum_CheckedChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitEvent","572","this.btnProject","Click","BtnProject_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitEvent","573","this.btnItem_Id","Click","BtnItem_Id_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitEvent","574","this.btnMeasure","Click","btnMeasure_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitEvent","576","this.spdMain","CellDoubleClick","SpdMain_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitEvent","577","this.spdMain","TopChange","SpdMain_TopChange","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitEvent","580","this.btnColumn","Click","BtnColumn_Click","+="
```

### FILE controls.csv (35 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","usrButton1","GSCM.Windows.Forms.Controls.UsrButton","","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","dCalendar","GSCM.Windows.Forms.Controls.UsrDateRangePicker3","usrLayoutControl2","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","btnColumn","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","btnMeasure","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","chkSum","GSCM.Windows.Forms.Controls.UsrCheckBox","usrLayoutControl2","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","btnProject","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","btnItem_Id","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","txtItem_Id","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","txtProject","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","cboBizType","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","cboDivision","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","cboBucketType","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","clbVersion","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","clbElecType","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","49"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","50"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","lblProject","DevExpress.XtraLayout.LayoutControlItem","","51"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","lciSum","DevExpress.XtraLayout.LayoutControlItem","","52"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","emptySpaceItem3","DevExpress.XtraLayout.EmptySpaceItem","","53"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","lblCombo","DevExpress.XtraLayout.LayoutControlItem","","54"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","lblCombo1","DevExpress.XtraLayout.LayoutControlItem","","55"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","layoutControlItem2","DevExpress.XtraLayout.LayoutControlItem","","56"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","lblItemId","DevExpress.XtraLayout.LayoutControlItem","","57"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","layoutControlItem4","DevExpress.XtraLayout.LayoutControlItem","","58"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","layoutControlItem1","DevExpress.XtraLayout.LayoutControlItem","","59"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","lblBucket","DevExpress.XtraLayout.LayoutControlItem","","60"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","emptySpaceItem2","DevExpress.XtraLayout.EmptySpaceItem","","61"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","layoutControlItem3","DevExpress.XtraLayout.LayoutControlItem","","62"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","layoutControlItem5","DevExpress.XtraLayout.LayoutControlItem","","63"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","layoutControlItem7","DevExpress.XtraLayout.LayoutControlItem","","64"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","layoutControlItem6","DevExpress.XtraLayout.LayoutControlItem","","65"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","66"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","spdMain","FarPoint.Win.Spread.FpSpread","this","67"
```

### FILE props.csv (74 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","123","usrButton1","Size","new System.Drawing.Size(75, 23)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","132","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","135","usrConditionPanel1","Size","new System.Drawing.Size(1129, 95)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","137","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","155","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","160","usrLayoutControl2","Size","new System.Drawing.Size(1129, 95)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","162","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","203","dCalendar","Size","new System.Drawing.Size(210, 22)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","243","btnColumn","Size","new System.Drawing.Size(39, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","279","btnMeasure","Size","new System.Drawing.Size(39, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","315","chkSum","Size","new System.Drawing.Size(448, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","318","chkSum","Text","""Sum"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","350","btnProject","Size","new System.Drawing.Size(39, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","385","btnItem_Id","Size","new System.Drawing.Size(39, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","421","txtItem_Id","Size","new System.Drawing.Size(122, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","455","txtProject","Size","new System.Drawing.Size(100, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","489","cboBizType","Size","new System.Drawing.Size(99, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","523","cboDivision","Size","new System.Drawing.Size(136, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","559","cboBucketType","Size","new System.Drawing.Size(161, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","595","clbVersion","Size","new System.Drawing.Size(135, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","634","clbElecType","Size","new System.Drawing.Size(189, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","664","layoutControlGroup2","Size","new System.Drawing.Size(1129, 100)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","672","emptySpaceItem1","Size","new System.Drawing.Size(712, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","677","lblProject","Control","this.txtProject"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","681","lblProject","Size","new System.Drawing.Size(148, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","682","lblProject","Text","""Project"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","689","lciSum","Control","this.chkSum"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","692","lciSum","Size","new System.Drawing.Size(452, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","701","emptySpaceItem3","Size","new System.Drawing.Size(366, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","706","lblCombo","Control","this.cboBizType"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","710","lblCombo","Size","new System.Drawing.Size(206, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","711","lblCombo","Text","""Operation Group*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","718","lblCombo1","Control","this.cboDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","722","lblCombo1","Size","new System.Drawing.Size(191, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","723","lblCombo1","Text","""Division*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","730","layoutControlItem2","Control","this.btnProject"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","735","layoutControlItem2","Size","new System.Drawing.Size(43, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","742","lblItemId","Control","this.txtItem_Id"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","746","lblItemId","Size","new System.Drawing.Size(163, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","747","lblItemId","Text","""Model"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","754","layoutControlItem4","Control","this.btnItem_Id"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","759","layoutControlItem4","Size","new System.Drawing.Size(43, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","766","layoutControlItem1","Control","this.btnMeasure"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","771","layoutControlItem1","Size","new System.Drawing.Size(43, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","778","lblBucket","Control","this.cboBucketType"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","783","lblBucket","Size","new System.Drawing.Size(206, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","784","lblBucket","Text","""Bucket"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","794","emptySpaceItem2","Size","new System.Drawing.Size(10, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","799","layoutControlItem3","Control","this.clbVersion"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","803","layoutControlItem3","Size","new System.Drawing.Size(191, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","804","layoutControlItem3","Text","""Version*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","811","layoutControlItem5","Control","this.btnColumn"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","816","layoutControlItem5","Size","new System.Drawing.Size(43, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","823","layoutControlItem7","Control","this.clbElecType"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","827","layoutControlItem7","Size","new System.Drawing.Size(250, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","828","layoutControlItem7","Text","""Electrode"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","835","layoutControlItem6","Control","this.dCalendar"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","840","layoutControlItem6","Size","new System.Drawing.Size(260, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","842","layoutControlItem6","Text","""Period*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","890","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","895","spdMain","Size","new System.Drawing.Size(1129, 554)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","906","this","Text",""",."""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","SetChangedControl","245","clbElecType","Enabled","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","SetChangedControl","249","clbElecType","Enabled","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","SetSpreadColumn","1235","siObj.ActiveSheet.Columns[iCol]","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","SetSpreadColumn","1240","siObj.ActiveSheet.Columns[iCol]","Visible","chkSum.Checked"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","SetSpreadColumn","1249","siObj.ActiveSheet.Columns[iCol]","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","SetSpreadColumn","1253","siObj.ActiveSheet.Columns[iCol]","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","SetSpreadColumn","1258","siObj.ActiveSheet.Columns[iCol]","Visible","chkSum.Checked"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","SetSpreadColumn","1265","siObj.ActiveSheet.Columns[iCol]","Visible","isWeeklyISO"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","SetSpreadColumn","1273","siObj.ActiveSheet.Columns[iCol]","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","SetSpreadColumn","1277","siObj.ActiveSheet.Columns[iCol]","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","BtnItem_Id_Click","1303","txtItem_Id","Text","sItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","BtnProject_Click","1323","txtProject","Text","sProjectCode"
```

### FILE grid_effective.csv (28 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"Waterfall Shipment Plan","META+코드연결","biz_type","biz_type","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Waterfall Shipment Plan","META+코드연결","biz_type_name","Operation Group","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"Waterfall Shipment Plan","META+코드연결","bod_id","bod_id","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Waterfall Shipment Plan","META+코드연결","boh","BOH (To Site)","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"Waterfall Shipment Plan","META+코드연결","DEPT_NAME_KO","Team","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Waterfall Shipment Plan","META+코드연결","DIVISION_ID","Division","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"Waterfall Shipment Plan","META+코드연결","ELECTRODE_TYPE","Electrode Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Waterfall Shipment Plan","META+코드연결","from_site","from_site","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Waterfall Shipment Plan","META+코드연결","from_site_name","From Site","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"Waterfall Shipment Plan","META+코드연결","incoterms","Incoterms","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"Waterfall Shipment Plan","META+코드연결","item_id","Model","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"Waterfall Shipment Plan","META+코드연결","ITEM_TYPE","Item Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Waterfall Shipment Plan","META+코드연결","KEY_IDX","KEY_IDX","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Waterfall Shipment Plan","META+코드연결","lt_day","L/T(Day)","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"Waterfall Shipment Plan","META+코드연결","measure","measure","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Waterfall Shipment Plan","META+코드연결","measure_label","Measure","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"Waterfall Shipment Plan","META+코드연결","measure_order_no","MEASURE_ORDER_NO","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Waterfall Shipment Plan","META+코드연결","nick_name","Nick Name","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"Waterfall Shipment Plan","META+코드연결","ORIGIN_FROM_DIVISION_ID","Origin From Div","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Waterfall Shipment Plan","META+코드연결","ORIGIN_TO_DIVISION_ID","Origin To Div","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Waterfall Shipment Plan","META+코드연결","project_code","Project Code","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"Waterfall Shipment Plan","META+코드연결","PROJECT_NAME","Project","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Waterfall Shipment Plan","META+코드연결","PROJECT_OWNER","Project Owner","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Waterfall Shipment Plan","META+코드연결","to_site","to_site","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Waterfall Shipment Plan","META+코드연결","to_site_name","To Site","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"Waterfall Shipment Plan","META+코드연결","to_yyyymmdd","to_yyyymmdd","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Waterfall Shipment Plan","META+코드연결","transport_mode","Trans Mode","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"Waterfall Shipment Plan","META+코드연결","version_no","Version","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
```

### FILE grid_code.csv (41 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","CreateSpread","294","Waterfall Shipment Plan","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Waterfall Shipment Plan ¦ Waterfall Shipment Plan ¦ 3 ¦ 1 ¦ 35","","","spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 3 ¦ 1 ¦ 35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","CreateSpread","295","Waterfall Shipment Plan","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?spdMain.ActiveSheetIndex}","","","spdMain.Name ¦ spdMain.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","CreateSpread","296","Waterfall Shipment Plan","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitSpread_2","304","","SHEET","InitSheet","EXPR","","","","{?spreadInfo.SheetName}","","","spreadInfo.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitSpread_2","308","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:spreadInfo} ¦ 3","siObj,iColumnHeaderRowCount","","spreadInfo ¦ 3"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitSpread_2","310","","LOCAL_METHOD","local:InitSpreadDateColumn","EXPR","","","","{p:spreadInfo} ¦ {?spreadInfo.nIdxData}","","","spreadInfo ¦ spreadInfo.nIdxData"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitSpread_2","312","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)}","","","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitSpreadDateColumnISO","420","","COLUMN","AddNumColumn","DB_DRIVEN","{?dr[DefColumns.COLUMN_LABEL_NAME]}","{?dr[DefColumns.COLUMN_NAME]}","","{?dr[DefColumns.COLUMN_LABEL_NAME]} ¦ {?dr[DefColumns.COLUMN_NAME]} ¦ {?FPMerge.None} ¦ {?colWidth = 100} || 100 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","for(i <= dsSpdTitle.Tables[0].Rows.Count-1)","cCOLUMN_LABEL_NAME ¦ cCOLUMN_NAME ¦ FPMerge.None ¦ colWidth ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitSpreadDateColumnISO","426","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","0 ¦ {p:nIdxData}0 ¦ 1 ¦ 1 ¦ 20 ¦ {?dr[DefColumns.MMDD_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","for(i <= dsSpdTitle.Tables[0].Rows.Count-1)","0 ¦ iSmallStartCol + i ¦ 1 ¦ 1 ¦ 20 ¦ cMMDD_LABEL_NAME ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitSpreadDateColumnISO","427","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","1 ¦ {p:nIdxData}0 ¦ 1 ¦ 1 ¦ 20 ¦ {?dr[DefColumns.COLUMN_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","for(i <= dsSpdTitle.Tables[0].Rows.Count-1)","1 ¦ iSmallStartCol + i ¦ 1 ¦ 1 ¦ 20 ¦ cCOLUMN_LABEL_NAME ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitSpreadDateColumnISO","428","","OTHER","ColumnHeaderSpan","EXPR","","","","2 ¦ {p:nIdxData}0 ¦ 1 ¦ 1 ¦ 20 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","for(i <= dsSpdTitle.Tables[0].Rows.Count-1)","2 ¦ iSmallStartCol + i ¦ 1 ¦ 1 ¦ 20 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitSpreadDateColumnNotISO","493","","COLUMN","AddTextColumn","DB_DRIVEN","{?dr[DefColumns.COLUMN_LABEL_NAME]}","{?dr[DefColumns.COLUMN_NAME]}","","{?dr[DefColumns.COLUMN_LABEL_NAME]} ¦ {?dr[DefColumns.COLUMN_NAME]} ¦ {?FPMerge.None} ¦ 0 ¦ {?false}","sHeaderText,sFieldName,merge,fWidth,bVisible","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(cCOLUMN_NAME.IndexOf(""B_"") > 0)","cCOLUMN_LABEL_NAME ¦ cCOLUMN_NAME ¦ FPMerge.None ¦ 0 ¦ false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitSpreadDateColumnNotISO","501","","COLUMN","AddNumColumn","DB_DRIVEN","{?dr[DefColumns.COLUMN_LABEL_NAME]}","{?dr[DefColumns.COLUMN_NAME]}","","{?dr[DefColumns.COLUMN_LABEL_NAME]} ¦ {?dr[DefColumns.COLUMN_NAME]} ¦ {?FPMerge.None} ¦ 70 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(cCOLUMN_NAME.IndexOf(""B_"") > 0)","cCOLUMN_LABEL_NAME ¦ cCOLUMN_NAME ¦ FPMerge.None ¦ colWidth ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitSpreadDateColumnNotISO","507","","OVERRIDE","set:ForeColor","EXPR","","","","{?cDAY_CODE == ""SAT""? Color.Blue : Color.Red}","ForeColor","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(cCOLUMN_NAME.IndexOf(""B_"") > 0) ⟫ if(cDAY_CODE == ""SAT""|| cDAY_CODE == ""SUN"")","cDAY_CODE == DefColumnsLabel.Saturday ? Color.Blue : Color.R…"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitSpreadDateColumnNotISO","515","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","0 ¦ {p:nIdxData} || {?iLargeStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefColumns.LARGE_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sLargeSpanName != cLARGE_CLASS_LABEL_NAME)","0 ¦ iLargeStartCol ¦ 1 ¦ iLargeSpanCnt ¦ 20 ¦ sLargeSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitSpreadDateColumnNotISO","516","","OTHER","ColumnHeaderSpan","EXPR","","","","1 ¦ {p:nIdxData} || {?iLargeStartCol}0 ¦ 2 ¦ 1 ¦ 20 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sLargeSpanName != cLARGE_CLASS_LABEL_NAME)","1 ¦ iLargeStartCol ¦ 2 ¦ 1 ¦ 20 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitSpreadDateColumnNotISO","522","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","1 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefColumns.SMALL_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sLargeSpanName != cLARGE_CLASS_LABEL_NAME)","1 ¦ iSmallStartCol ¦ 1 ¦ iSmallSpanCnt ¦ 20 ¦ sSmallSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitSpreadDateColumnNotISO","523","","OTHER","ColumnHeaderSpan","EXPR","","","","2 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 1 ¦ 30 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sLargeSpanName != cLARGE_CLASS_LABEL_NAME)","2 ¦ iSmallStartCol ¦ 1 ¦ 1 ¦ 30 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitSpreadDateColumnNotISO","532","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","1 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefColumns.SMALL_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sLargeSpanName != cLARGE_CLASS_LABEL_NAME) ⟫ if(sSmallSpanName != cSMALL_CLASS_LABEL_NAME)","1 ¦ iSmallStartCol ¦ 1 ¦ iSmallSpanCnt ¦ 20 ¦ sSmallSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitSpreadDateColumnNotISO","533","","OTHER","ColumnHeaderSpan","EXPR","","","","2 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 1 ¦ 20 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sLargeSpanName != cLARGE_CLASS_LABEL_NAME) ⟫ if(sSmallSpanName != cSMALL_CLASS_LABEL_NAME)","2 ¦ iSmallStartCol ¦ 1 ¦ 1 ¦ 20 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitSpreadDateColumnNotISO","544","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","1 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefColumns.SMALL_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ iSmallStartCol ¦ 1 ¦ iSmallSpanCnt ¦ 20 ¦ sSmallSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitSpreadDateColumnNotISO","545","","OTHER","ColumnHeaderSpan","EXPR","","","","2 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 1 ¦ 20 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","2 ¦ iSmallStartCol ¦ 1 ¦ 1 ¦ 20 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitSpreadDateColumnNotISO","546","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","0 ¦ {p:nIdxData} || {?iLargeStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefColumns.LARGE_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","0 ¦ iLargeStartCol ¦ 1 ¦ iLargeSpanCnt ¦ 20 ¦ sLargeSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitSpreadDateColumnNotISO","547","","OTHER","ColumnHeaderSpan","EXPR","","","","1 ¦ {p:nIdxData} || {?iLargeStartCol}0 ¦ 2 ¦ 1 ¦ 20 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ iLargeStartCol ¦ 2 ¦ 1 ¦ 20 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitSpreadDateColumn","554","","LOCAL_METHOD","local:InitSpreadDateColumnISO","EXPR","","","","{p:spdInfo} ¦ {p:nIdxData}","","if(cboBucketType.ControlValues == ""WEEKLY_ISO"")","spdInfo ¦ nIdxData"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","InitSpreadDateColumn","558","","LOCAL_METHOD","local:InitSpreadDateColumnNotISO","EXPR","","","","{p:spdInfo} ¦ {p:nIdxData}","","else!(cboBucketType.ControlValues == ""WEEKLY_ISO"")","spdInfo ¦ nIdxData"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","FindData_Main","901","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)}","","if(dsBinding.Tables[0].Rows.Count > 0)","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","cboBucketType_SelectedIndexChanged","1202","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)}","","if(siMain != null)","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","chkSum_CheckedChanged","1213","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)}","","if(siMain != null)","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","SetSpreadColumn","1235","","OVERRIDE","set:Visible","EXPR","","","","{?true}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ switch(cboBucketType.ControlValues)case ""DAILY"" ⟫ if(isDaily || isWeekly)","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","SetSpreadColumn","1240","","OVERRIDE","set:Visible","EXPR","","","","{?chkSum.Checked}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ switch(cboBucketType.ControlValues)case ""DAILY"" ⟫ if(isMonthly || isWeekly)","chkSum.Checked"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","SetSpreadColumn","1249","","OVERRIDE","set:Visible","EXPR","","","","{?false}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ switch(cboBucketType.ControlValues)case ""WEEKLY"" ⟫ if(isDaily)","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","SetSpreadColumn","1253","","OVERRIDE","set:Visible","EXPR","","","","{?true}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ switch(cboBucketType.ControlValues)case ""WEEKLY"" ⟫ else!(isDaily) ⟫ if(isWeekly)","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","SetSpreadColumn","1258","","OVERRIDE","set:Visible","EXPR","","","","{?chkSum.Checked}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ switch(cboBucketType.ControlValues)case ""WEEKLY"" ⟫ if(isMonthly)","chkSum.Checked"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","SetSpreadColumn","1265","","OVERRIDE","set:Visible","EXPR","","","","{?isWeeklyISO}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ switch(cboBucketType.ControlValues)case ""WEEKLY_ISO""","isWeeklyISO"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","SetSpreadColumn","1273","","OVERRIDE","set:Visible","EXPR","","","","{?false}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ switch(cboBucketType.ControlValues)case ""MONTHLY"" ⟫ if(isDaily || isWeekly)","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","SCP0016_WaterfallShipmentPlanFG","SetSpreadColumn","1277","","OVERRIDE","set:Visible","EXPR","","","","{?true}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ switch(cboBucketType.ControlValues)case ""MONTHLY"" ⟫ else!(isDaily || isWeekly)","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","861","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","862","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","863","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.Designer.cs","SCP0016_WaterfallShipmentPlanFG","InitializeComponent","864","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (0 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
```

### FILE commented_calls.csv (4 rows)
```csv
"variant","file","line","kind","candidate","key","status"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","267","fox","SCP.SCP0011_GET_LAST_PLAN_VERSION","SCP.SCP0011_GET_LAST_PLAN_VERSION","commented:MATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","825","fox","SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL","SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL","commented:MATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","1157","fox","SCP.SCM0001_GET_SCP_PERIOD","SCP.SCM0001_GET_SCP_PERIOD","commented:MATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.cs","1156","fox","SCP.GET_DATE_RANGE_1MONTH","SCP.GET_DATE_RANGE_1MONTH","commented:MATCH"
```

# SCP0017 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.csproj | 34 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.csproj | 2560 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.csproj | 1346 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| button:FindButton | FindButton > FindData_Model > SetQueryInfoGetModel | 1381 | SCP.SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL | MATCH | SP SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL |
| event:this.btnColumn.Click | btnColumn_Click > InitSpread > GetSpdTitle | 2518 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO |
| event:this.btnColumn.Click | btnColumn_Click > InitSpread > GetSpdTitle | 2518 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| event:this.btnMeasure.Click | btnMeasure_Click > InitSpread > GetSpdTitle | 2518 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO |
| event:this.btnMeasure.Click | btnMeasure_Click > InitSpread > GetSpdTitle | 2518 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| event:this.cboBucketType.SelectedIndexChanged | cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle | 2518 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO |
| event:this.cboBucketType.SelectedIndexChanged | cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle | 2518 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| event:this.cboDivision.SelectedIndexChanged | cboDivision_SelectedIndexChanged > InitSpread > GetSpdTitle | 2518 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO |
| event:this.cboDivision.SelectedIndexChanged | cboDivision_SelectedIndexChanged > InitSpread > GetSpdTitle | 2518 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| event:this.cboOperationGroup.SelectedIndexChanged | cboOperationGroup_SelectedIndexChanged > InitSpread > GetSpdTitle | 2518 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO |
| event:this.cboOperationGroup.SelectedIndexChanged | cboOperationGroup_SelectedIndexChanged > InitSpread > GetSpdTitle | 2518 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| event:this.chkALL.CheckedChanged | chkAll_CheckedChanged > InitSpread_2 > GetSpdTitle | 2518 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO |
| event:this.chkALL.CheckedChanged | chkAll_CheckedChanged > InitSpread_2 > GetSpdTitle | 2518 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| event:this.Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | 2518 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO |
| event:this.Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | 2518 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| unreached:(진입점 미연결) | <field:dtElectrodeType> | 301 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| unreached:(진입점 미연결) | FindData_Line | 1498 | SCP.SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL | MATCH | SP SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL |
| unreached:(진입점 미연결) | GetDivision | 2441 | SCM.SCM0001_GET_DIVISION | MATCH | SP SCM0001_GET_DIVISION |
| unreached:(진입점 미연결) | SetChangedPeriod | 2456 | biz:CommonData.CommonDataList [code=PERIOD_{p:value}] | BIZ_MATCH |  |
| unreached:(진입점 미연결) | SetChangedPeriod | 2460 | biz:CommonData.CommonDataList [code=PERIOD2_{p:value}] | BIZ_MATCH |  |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH | 1 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER, UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |
| biz:CommonData.CommonDataList [code=PERIOD_{p:value}] | BIZ_MATCH | 1 |  |  |  |
| biz:CommonData.CommonDataList [code=PERIOD2_{p:value}] | BIZ_MATCH | 1 |  |  |  |
| SCM.SCM0001_GET_DIVISION | MATCH | 1 | SP SCM0001_GET_DIVISION | EXEC:SCM0001_GET_DIVISION, SELECT:SCM_MST_DIVISION |  |
| SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | 1 | SP SCP0009_GET_SHEET_CALENDAR_3SPAN | EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M |  |
| SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | MATCH | 1 | SP SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, INSERT:#T_M, SELECT:SCM_SYS_CALENDAR_M, INSERT:#T_W, SELECT:#T_M, INSERT:#T_D, SELECT:#T_W, CREATE:#T_WHOLE, SELECT:#T_D, INSERT:#T_WHOLE, SELECT:#T_WHOLE |  |
| SCP.SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL | MATCH | 1 | SP SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL | EXEC:SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL, SELECT:SCM_MST_TITLESET_USER, INSERT:#TBLDYNAMICPIVOT_SCP0017_02, SELECT:SCM_MST_SHEET_MEASURE, SELECT:SCP_ANL_PRODUCTION_PLAN_C, SELECT:SCM_SYS_CALENDAR_M, DYNAMIC@SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL |  |
| SCP.SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL | MATCH | 1 | SP SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL | EXEC:SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_MST_TITLESET_USER, INSERT:#TBLDYNAMICPIVOT_SCP0017_COLUMN_ALL, SELECT:SCM_MST_SHEET_COLUMNS, SELECT:#TBLDYNAMICPIVOT_SCP0017_COLUMN_ALL, INSERT:#TBLDYNAMICPIVOT_SCP0017_COLUMN, SELECT:#TBLDYNAMICPIVOT_SCP0017_COLUMN, CREATE:#TBLDYNAMICPIVOT_SCP0017_UOM, INSERT:#TBLDYNAMICPIVOT_SCP0017_UOM, INSERT:#TBLDYNAMICPIVOT_SCP0017_CELL_TYPE_GROUP, SELECT:SCM_ADM_LOOKUP_MASTER, CREATE:#TBLDYNAMICPIVOT_SCP0017_NICKITEM, INSERT:#TBLDYNAMICPIVOT_SCP0017_NICKITEM, SELECT:SCM_MST_ITEM_SN, INSERT:#TBLDYNAMICPIVOT_SCP0017_PRE, SELECT:SCP_MST_FINAL_ITEM, REF:STRING_SPLIT, INSERT:#TBLDYNAMICPIVOT_SCP0017_FINAL_ITEM, SELECT:#TBLDYNAMICPIVOT_SCP0017_PRE, SELECT:#TBLDYNAMICPIVOT_SCP0017_CELL_TYPE_GROUP, CREATE:#TBLDYNAMICPIVOT_SCP0017_RAW, SELECT:SCM_SYS_CALENDAR_M, CREATE:#TBLDYNAMICPIVOT_SCP0017_STD, INSERT:#TBLDYNAMICPIVOT_SCP0017_STD_PLAN, SELECT:#TBLDYNAMICPIVOT_SCP0017_STD, INSERT:#TBLDYNAMICPIVOT_SCP0017_STD_RESULT_TEMP, INSERT:#TBLDYNAMICPIVOT_SCP0017_STD_RESULT, SELECT:SCP_ANL_PRODUCTION_PLAN_C, DYNAMIC@SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL, SELECT:SCM_MST_DIVISION, SELECT:SCM_DNM_PRODUCT_RESULT_V, SELECT:SCM_MST_SITE, REF:FN_GET_DIVISION_DIV, INSERT:#TBLDYNAMICPIVOT_SCP0017_STD, SELECT:#TBLDYNAMICPIVOT_SCP0017_STD_PLAN, SELECT:#TBLDYNAMICPIVOT_SCP0017_STD_RESULT, INSERT:#TBLDYNAMICPIVOT_SCP0017_STD_TEMP, DELETE:#TBLDYNAMICPIVOT_SCP0017_STD, SELECT:#TBLDYNAMICPIVOT_SCP0017_STD_TEMP, INSERT:#TBLDYNAMICPIVOT_SCP0017_RAW, REF:FN_GET_DIVISION_NAME, REF:FN_GET_ITEM_PROD_OP, SELECT:SCM_MST_SHEET_MEASURE, SELECT:#TBLDYNAMICPIVOT_SCP0017_FINAL_ITEM, DELETE:#TBLDYNAMICPIVOT_SCP0017_RAW, REF:FN_GET_ITEM_LIKE_CONDITION, UPDATE:A, SELECT:#TBLDYNAMICPIVOT_SCP0017_RAW, INSERT:#TBLDYNAMICPIVOT_SCP0017_RAW_PLAN_1, INSERT:#TBLDYNAMICPIVOT_SCP0017_RAW_PLAN_2, INSERT:#TBLDYNAMICPIVOT_SCP0017_GAP, SELECT:#TBLDYNAMICPIVOT_SCP0017_RAW_PLAN_2, SELECT:#TBLDYNAMICPIVOT_SCP0017_RAW_PLAN_1, SELECT:#TBLDYNAMICPIVOT_SCP0017_GAP, INSERT:#TBLDYNAMICPIVOT_SCP0017_RAW_ALL, SELECT:#TBLDYNAMICPIVOT_SCP0017_UOM, INSERT:#TBLDYNAMICPIVOT_SCP0017_RAW_ALL_UOM, SELECT:#TBLDYNAMICPIVOT_SCP0017_RAW_ALL, SELECT:SCP_MST_ITEM_CELL_CF |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| CalculateSum | dr | measure |
| InitUOM | r1 | CODE, NAME |
| InitUOM | r2 | CODE, NAME |
| SetChangedPeriod | dt.Rows[0] | FROM_VALUE, TO_VALUE |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| GetCheckedListValue | getDivision:68, getOperationGroup:82, getPlantSite:96, getVersion:166, getLine:180, getLine:185, getUOM:260, SetChangedPeriod:2451 | CString.GetCheckedListValue | CODE |
| GetSpdTitle | InitSpread_2:561, InitSpread:580, cboBucketType_SelectedIndexChanged:1033 | SpreadInfo.GetSpdTitle | COLUMN_NAME, SORT_ORDER_NO |
| SetSheetHeaderColumn2 | InitSpread_2:563, cboBucketType_SelectedIndexChanged:1036 | SpreadInfo.SetSheetHeaderColumn2 | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |
| InitSpreadDateColumn | InitSpread_2:565, InitSpread:622, cboBucketType_SelectedIndexChanged:1037 | SpreadInfo.InitSpreadDateColumn | COLUMN_LABEL_NAME, COLUMN_NAME, DAY_CODE, LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME |
| SetSheetHeaderColumn | InitSpread:620 | SpreadInfo.SetSheetHeaderColumn | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this | Load | Form_Load | .ctor:411 |
| this.btnMeasure | Click | btnMeasure_Click | InitEvent:870 |
| this.btnItemId | Click | btnItemId_Click | InitEvent:871 |
| this.btnColumn | Click | btnColumn_Click | InitEvent:872 |
| this.cboDivision | SelectedIndexChanged | cboDivision_SelectedIndexChanged | InitEvent:874 |
| this.cboOperationGroup | SelectedIndexChanged | cboOperationGroup_SelectedIndexChanged | InitEvent:875 |
| this.clbPlantSite | SelectedIndexChanged | clbPlantSite_SelectedIndexChanged | InitEvent:876 |
| this.clbVersion | SelectedIndexChanged | cboVersion_SelectedIndexChanged | InitEvent:877 |
| this.cboBucketType | SelectedIndexChanged | cboBucketType_SelectedIndexChanged | InitEvent:878 |
| this.chkSum | CheckedChanged | chkSum_CheckedChanged | InitEvent:879 |
| this.clbUOM | SelectedIndexChanged | clbUOM_SelectedIndexChanged | InitEvent:880 |
| this.chkALL | CheckedChanged | chkAll_CheckedChanged | InitEvent:881 |
| this.spdMain | CellDoubleClick | SpdMain_CellDoubleClick | InitEvent:884 |
| this.spdMain | TopChange | SpdMain_TopChange | InitEvent:886 |

## 6. 컨트롤 (50개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 18 | Division, layoutControlItem1, layoutControlItem7, layoutControlItem3, layoutControlItem13, layoutControlItem5, lblBucket1, layoutControlItem11, layoutControlItem9, lblIModel, lblItemId, layoutControlItem2, layoutControlItem14, layoutControlItem4, layoutControlItem10 … |
| EmptySpaceItem | 8 | emptySpaceItem5, emptySpaceItem6, emptySpaceItem7, emptySpaceItem8, emptySpaceItem10, emptySpaceItem2, emptySpaceItem11, emptySpaceItem3 |
| UsrButton | 4 | usrButton1, btnMeasure, btnColumn, btnItemId |
| UsrCheckedList | 4 | clbUOM, clbVersion, clbPlantSite, cboElectrode |
| UsrCombo | 3 | cboOperationGroup, cboDivision, cboBucketType |
| UsrCheckBox | 3 | chkGap, chkALL, chkSum |
| UsrMultiLineEditor | 2 | txtItemId, txtModelId |
| UsrConditionPanel | 1 | usrConditionPanel1 |
| UsrLayoutControl | 1 | usrLayoutControl2 |
| UsrDateRangePicker3 | 1 | dCalendar |
| TextBox | 1 | txtNickName |
| UsrCheckedList2 | 1 | clbLine |
| LayoutControlGroup | 1 | layoutControlGroup2 |
| FpSpread | 1 | spdMain |
| SheetView | 1 | spdMain_Sheet1 |

## 7. 확인 필요 (0건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 245 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 43 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.SCM_MST_SHEET_MEASURE | 12 | dbmeta_dbo_SCM_MST_SHEET_MEASURE.csv |
| dbo.SCM_MST_TITLESET_USER | 18 | dbmeta_dbo_SCM_MST_TITLESET_USER.csv |
| dbo.TB_FX_Favorite | 12 | dbmeta_dbo_TB_FX_Favorite.csv |
| dbo.TB_FX_GroupMenuAuth | 13 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| dbo.TB_FX_MenuItemInfo | 1 | dbmeta_dbo_TB_FX_MenuItemInfo.csv |
| dbo.TB_FX_ProgramInfo | 1 | dbmeta_dbo_TB_FX_ProgramInfo.csv |
| dbo.TB_FX_SearchCondition | 274 | dbmeta_dbo_TB_FX_SearchCondition.csv |

## 9. 주석/비활성 처리된 호출 (4건, 활성 집계 제외)
| 줄 | 값 | 상태 |
|---:|---|---|
| 1225 | DM.DM0003_GET_BUCKET_TYPE_CODE | commented:MATCH |
| 2495 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | commented:MATCH |
| 2537 | SCP.SCM0001_GET_SCP_PERIOD | commented:MATCH |
| 2532 | SCP.GET_DATE_RANGE_1MONTH | commented:MATCH |

## 10. Division별 Grid 정의 (메타 규칙 전개, 상세 grid_rule.csv)
규칙: DIVISION_ID 빈값=전체 / VISIBLE_FLAG·VALID_YN='Y' / USER_SELECTABLE_FLAG='N'=필수 / DEFAULT_FLAG='Y'=기본 / 그 외=선택. 셀 값은 `필수+기본/선택` 컬럼 수.

| 테이블 | 프로그램 | 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCM_MST_SHEET_COLUMNS | SCP0017 | LINE | 12/0 | 12/0 | 12/0 | 12/0 | 12/0 | 12/0 | 12/0 | 12/0 | 12/0 | 12/0 | 12/0 | 12/0 | 12/0 | 12/0 |
| SCM_MST_SHEET_COLUMNS | SCP0017 | MODEL | 12/4 | 12/4 | 12/4 | 12/4 | 12/4 | 12/4 | 12/4 | 12/4 | 12/4 | 12/4 | 12/4 | 12/4 | 12/4 | 12/4 |
| SCM_MST_SHEET_MEASURE | SCP0017 | LINE | 3/0 | 3/0 | 3/0 | 3/0 | 3/0 | 3/0 | 3/0 | 3/0 | 3/0 | 3/0 | 3/0 | 3/0 | 3/0 | 3/0 |
| SCM_MST_SHEET_MEASURE | SCP0017 | MODEL | 4/0 | 4/0 | 4/0 | 4/0 | 4/0 | 4/0 | 4/0 | 4/0 | 4/0 | 4/0 | 4/0 | 4/0 | 4/0 | 4/0 |

실제 SP 실행 결과와 매칭되는 시트가 없습니다 (grid 단계 미실행 또는 시트명 불일치).

## 11. 코드로 정의된 Grid — 구성 방식: **HYBRID: META(프레임워크) + DB루프(코드) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: MODEL
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumn2@InitSpread_2:563, SetSheetHeaderColumn@InitSpread:620, SetSheetHeaderColumn2@cboBucketType_SelectedIndexChanged:1036
- 화면이 직접 정의한 Grid 메서드(프레임워크와 이름만 같음, 내부 코드가 위 표에 전개됨): InitSpreadDateColumn, SetSpreadColumn, InitSpreadDateColumnISO, InitSpreadDateColumnNotISO

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| InitSpread |  | 632 | 표시/라벨 변경 | set:Visible | Visible = {?false} | ORIGIN_DIVISION_ID | if(spdInfo.SheetName == "MODEL") ⟫ if(!this._division.Substring(0, 2).Equals("EE")) |
| InitSpread |  | 633 | 표시/라벨 변경 | set:Visible | Visible = {?false} | ELECTRODE_TYPE | if(spdInfo.SheetName == "MODEL") ⟫ if(!this._division.Substring(0, 2).Equals("EE")) |
| InitSpread |  | 637 | 표시/라벨 변경 | set:Visible | Visible = {?true} | ORIGIN_DIVISION_ID | if(spdInfo.SheetName == "MODEL") ⟫ else!(!this._division.Substring(0, 2).Equals("EE")) |
| InitSpread |  | 638 | 표시/라벨 변경 | set:Visible | Visible = {?true} | ELECTRODE_TYPE | if(spdInfo.SheetName == "MODEL") ⟫ else!(!this._division.Substring(0, 2).Equals("EE")) |
| InitSpreadDateColumnISO |  | 747 | DB루프 | AddNumColumn | {?dr[DefColumns.COLUMN_LABEL_NAME]} | {?dr[DefColumns.COLUMN_NAME]} | for(i <= dsSpdTitle.Tables[0].Rows.Count - 1) |
| InitSpreadDateColumnNotISO |  | 823 | DB루프 | AddNumColumn | {?dr[DefColumns.COLUMN_LABEL_NAME]} | {?dr[DefColumns.COLUMN_NAME]} | foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sColumnName.IndexOf("B_") > 0) |
| InitSpreadDateColumnNotISO |  | 827 | 표시/라벨 변경 | set:ForeColor | ForeColor = {?sDayCode == "SAT"? Color.Blue : Color.Red} |  | foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sColumnName.IndexOf("B_") > 0) ⟫ if(sDayCode == "SAT"\|\| sDayCode == "SUN") |
| SetSpreadColumn |  | 1175 | 표시/라벨 변경 | set:Visible | Visible = {?true} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ switch(cboBucketType.ControlValues)case "DAILY" ⟫ if(isDaily \|\| isWeekly) |
| SetSpreadColumn |  | 1180 | 표시/라벨 변경 | set:Visible | Visible = {?chkSum.Checked} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ switch(cboBucketType.ControlValues)case "DAILY" ⟫ if(isMonthly \|\| isWeekly) |
| SetSpreadColumn |  | 1189 | 표시/라벨 변경 | set:Visible | Visible = {?false} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ switch(cboBucketType.ControlValues)case "WEEKLY" ⟫ if(isDaily) |
| SetSpreadColumn |  | 1193 | 표시/라벨 변경 | set:Visible | Visible = {?true} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ switch(cboBucketType.ControlValues)case "WEEKLY" ⟫ else!(isDaily) ⟫ if(isWeekly) |
| SetSpreadColumn |  | 1198 | 표시/라벨 변경 | set:Visible | Visible = {?chkSum.Checked} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ switch(cboBucketType.ControlValues)case "WEEKLY" ⟫ if(isMonthly) |
| SetSpreadColumn |  | 1205 | 표시/라벨 변경 | set:Visible | Visible = {?isWeeklyISO} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ switch(cboBucketType.ControlValues)case "WEEKLY_ISO" |
| SetSpreadColumn |  | 1211 | 표시/라벨 변경 | set:Visible | Visible = {?isMonthly} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ switch(cboBucketType.ControlValues)case "MONTHLY" |
| SetColumnModelVisible |  | 2314 | 표시/라벨 변경 | set:Visible | Visible = {?true} |  | switch(this._operation_group)case "A" |
| SetColumnModelVisible |  | 2317 | 표시/라벨 변경 | set:Visible | Visible = {?false} |  | switch(this._operation_group)case "P" |
| InitializeComponent |  | 1218 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 1219 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 1220 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 1221 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| LINE | 메타 정의만, 코드 미참조(미사용 가능) | 12 | 12 | 12 | 12 | 12 | 12 | 12 | 12 | 12 | 12 | 12 | 12 | 12 | 12 |
| MODEL | META+코드연결 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 12 | 12 | 12 | 12 | 12 | 12 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (8 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","<field:dtElectrodeType>","301","derived","biz","CommonData.CommonDataList [code=LookupCommon]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.LookupCommon:Type.LookupCommon] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","SetQueryInfoGetModel","1381","prop","fox","SCP.SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL","SCP.SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL","MATCH","SP SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL","EXEC:SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_MST_TITLESET_USER, INSERT:#TBLDYNAMICPIVOT_SCP0017_COLUMN_ALL, SELECT:SCM_MST_SHEET_COLUMNS, SELECT:#TBLDYNAMICPIVOT_SCP0017_COLUMN_ALL, INSERT:#TBLDYNAMICPIVOT_SCP0017_COLUMN, SELECT:#TBLDYNAMICPIVOT_SCP0017_COLUMN, CREATE:#TBLDYNAMICPIVOT_SCP0017_UOM, INSERT:#TBLDYNAMICPIVOT_SCP0017_UOM, INSERT:#TBLDYNAMICPIVOT_SCP0017_CELL_TYPE_GROUP, SELECT:SCM_ADM_LOOKUP_MASTER, CREATE:#TBLDYNAMICPIVOT_SCP0017_NICKITEM, INSERT:#TBLDYNAMICPIVOT_SCP0017_NICKITEM, SELECT:SCM_MST_ITEM_SN, INSERT:#TBLDYNAMICPIVOT_SCP0017_PRE, SELECT:SCP_MST_FINAL_ITEM, REF:STRING_SPLIT, INSERT:#TBLDYNAMICPIVOT_SCP0017_FINAL_ITEM, SELECT:#TBLDYNAMICPIVOT_SCP0017_PRE, SELECT:#TBLDYNAMICPIVOT_SCP0017_CELL_TYPE_GROUP, CREATE:#TBLDYNAMICPIVOT_SCP0017_RAW, SELECT:SCM_SYS_CALENDAR_M, CREATE:#TBLDYNAMICPIVOT_SCP0017_STD, INSERT:#TBLDYNAMICPIVOT_SCP0017_STD_PLAN, SELECT:#TBLDYNAMICPIVOT_SCP0017_STD, INSERT:#TBLDYNAMICPIVOT_SCP0017_STD_RESULT_TEMP, INSERT:#TBLDYNAMICPIVOT_SCP0017_STD_RESULT, SELECT:SCP_ANL_PRODUCTION_PLAN_C, DYNAMIC@SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL, SELECT:SCM_MST_DIVISION, SELECT:SCM_DNM_PRODUCT_RESULT_V, SELECT:SCM_MST_SITE, REF:FN_GET_DIVISION_DIV, INSERT:#TBLDYNAMICPIVOT_SCP0017_STD, SELECT:#TBLDYNAMICPIVOT_SCP0017_STD_PLAN, SELECT:#TBLDYNAMICPIVOT_SCP0017_STD_RESULT, INSERT:#TBLDYNAMICPIVOT_SCP0017_STD_TEMP, DELETE:#TBLDYNAMICPIVOT_SCP0017_STD, SELECT:#TBLDYNAMICPIVOT_SCP0017_STD_TEMP, INSERT:#TBLDYNAMICPIVOT_SCP0017_RAW, REF:FN_GET_DIVISION_NAME, REF:FN_GET_ITEM_PROD_OP, SELECT:SCM_MST_SHEET_MEASURE, SELECT:#TBLDYNAMICPIVOT_SCP0017_FINAL_ITEM, DELETE:#TBLDYNAMICPIVOT_SCP0017_RAW, REF:FN_GET_ITEM_LIKE_CONDITION, UPDATE:A, SELECT:#TBLDYNAMICPIVOT_SCP0017_RAW, INSERT:#TBLDYNAMICPIVOT_SCP0017_RAW_PLAN_1, INSERT:#TBLDYNAMICPIVOT_SCP0017_RAW_PLAN_2, INSERT:#TBLDYNAMICPIVOT_SCP0017_GAP, SELECT:#TBLDYNAMICPIVOT_SCP0017_RAW_PLAN_2, SELECT:#TBLDYNAMICPIVOT_SCP0017_RAW_PLAN_1, SELECT:#TBLDYNAMICPIVOT_SCP0017_GAP, INSERT:#TBLDYNAMICPIVOT_SCP0017_RAW_ALL, SELECT:#TBLDYNAMICPIVOT_SCP0017_UOM, INSERT:#TBLDYNAMICPIVOT_SCP0017_RAW_ALL_UOM, SELECT:#TBLDYNAMICPIVOT_SCP0017_RAW_ALL, SELECT:SCP_MST_ITEM_CELL_CF","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","FindData_Line","1498","ctor","fox","SCP.SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL","SCP.SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL","MATCH","SP SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL","EXEC:SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL, SELECT:SCM_MST_TITLESET_USER, INSERT:#TBLDYNAMICPIVOT_SCP0017_02, SELECT:SCM_MST_SHEET_MEASURE, SELECT:SCP_ANL_PRODUCTION_PLAN_C, SELECT:SCM_SYS_CALENDAR_M, DYNAMIC@SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","GetDivision","2441","ctor","fox","SCM.SCM0001_GET_DIVISION","SCM.SCM0001_GET_DIVISION","MATCH","SP SCM0001_GET_DIVISION","EXEC:SCM0001_GET_DIVISION, SELECT:SCM_MST_DIVISION","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","SetChangedPeriod","2456","derived","biz","CommonData.CommonDataList [code=PERIOD_{p:value}]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","SetChangedPeriod","2460","derived","biz","CommonData.CommonDataList [code=PERIOD2_{p:value}]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","GetSpdTitle","2518","ctor","fox","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, INSERT:#T_M, SELECT:SCM_SYS_CALENDAR_M, INSERT:#T_W, SELECT:#T_M, INSERT:#T_D, SELECT:#T_W, CREATE:#T_WHOLE, SELECT:#T_D, INSERT:#T_WHOLE, SELECT:#T_WHOLE","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","GetSpdTitle","2518","ctor","fox","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M","",""
```

### FILE flow.csv (20 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","event","this.Load","Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle","GetSpdTitle","2518","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, INSERT:#T_M, SELECT:SCM_SYS_CALENDAR_M, INSERT:#T_W, SELECT:#T_M, INSERT:#T_D, SELECT:#T_W, CREATE:#T_WHOLE, SELECT:#T_D, INSERT:#T_WHOLE, SELECT:#T_WHOLE"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","event","this.Load","Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle","GetSpdTitle","2518","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","event","this.btnMeasure.Click","btnMeasure_Click > InitSpread > GetSpdTitle","GetSpdTitle","2518","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, INSERT:#T_M, SELECT:SCM_SYS_CALENDAR_M, INSERT:#T_W, SELECT:#T_M, INSERT:#T_D, SELECT:#T_W, CREATE:#T_WHOLE, SELECT:#T_D, INSERT:#T_WHOLE, SELECT:#T_WHOLE"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","event","this.btnMeasure.Click","btnMeasure_Click > InitSpread > GetSpdTitle","GetSpdTitle","2518","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","event","this.btnColumn.Click","btnColumn_Click > InitSpread > GetSpdTitle","GetSpdTitle","2518","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, INSERT:#T_M, SELECT:SCM_SYS_CALENDAR_M, INSERT:#T_W, SELECT:#T_M, INSERT:#T_D, SELECT:#T_W, CREATE:#T_WHOLE, SELECT:#T_D, INSERT:#T_WHOLE, SELECT:#T_WHOLE"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","event","this.btnColumn.Click","btnColumn_Click > InitSpread > GetSpdTitle","GetSpdTitle","2518","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","event","this.cboDivision.SelectedIndexChanged","cboDivision_SelectedIndexChanged > InitSpread > GetSpdTitle","GetSpdTitle","2518","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, INSERT:#T_M, SELECT:SCM_SYS_CALENDAR_M, INSERT:#T_W, SELECT:#T_M, INSERT:#T_D, SELECT:#T_W, CREATE:#T_WHOLE, SELECT:#T_D, INSERT:#T_WHOLE, SELECT:#T_WHOLE"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","event","this.cboDivision.SelectedIndexChanged","cboDivision_SelectedIndexChanged > InitSpread > GetSpdTitle","GetSpdTitle","2518","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","event","this.cboOperationGroup.SelectedIndexChanged","cboOperationGroup_SelectedIndexChanged > InitSpread > GetSpdTitle","GetSpdTitle","2518","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, INSERT:#T_M, SELECT:SCM_SYS_CALENDAR_M, INSERT:#T_W, SELECT:#T_M, INSERT:#T_D, SELECT:#T_W, CREATE:#T_WHOLE, SELECT:#T_D, INSERT:#T_WHOLE, SELECT:#T_WHOLE"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","event","this.cboOperationGroup.SelectedIndexChanged","cboOperationGroup_SelectedIndexChanged > InitSpread > GetSpdTitle","GetSpdTitle","2518","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","event","this.cboBucketType.SelectedIndexChanged","cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle","GetSpdTitle","2518","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, INSERT:#T_M, SELECT:SCM_SYS_CALENDAR_M, INSERT:#T_W, SELECT:#T_M, INSERT:#T_D, SELECT:#T_W, CREATE:#T_WHOLE, SELECT:#T_D, INSERT:#T_WHOLE, SELECT:#T_WHOLE"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","event","this.cboBucketType.SelectedIndexChanged","cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle","GetSpdTitle","2518","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","event","this.chkALL.CheckedChanged","chkAll_CheckedChanged > InitSpread_2 > GetSpdTitle","GetSpdTitle","2518","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, INSERT:#T_M, SELECT:SCM_SYS_CALENDAR_M, INSERT:#T_W, SELECT:#T_M, INSERT:#T_D, SELECT:#T_W, CREATE:#T_WHOLE, SELECT:#T_D, INSERT:#T_WHOLE, SELECT:#T_WHOLE"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","event","this.chkALL.CheckedChanged","chkAll_CheckedChanged > InitSpread_2 > GetSpdTitle","GetSpdTitle","2518","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","button","FindButton","FindButton > FindData_Model > SetQueryInfoGetModel","SetQueryInfoGetModel","1381","SCP.SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL","MATCH","SP SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL","EXEC:SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_MST_TITLESET_USER, INSERT:#TBLDYNAMICPIVOT_SCP0017_COLUMN_ALL, SELECT:SCM_MST_SHEET_COLUMNS, SELECT:#TBLDYNAMICPIVOT_SCP0017_COLUMN_ALL, INSERT:#TBLDYNAMICPIVOT_SCP0017_COLUMN, SELECT:#TBLDYNAMICPIVOT_SCP0017_COLUMN, CREATE:#TBLDYNAMICPIVOT_SCP0017_UOM, INSERT:#TBLDYNAMICPIVOT_SCP0017_UOM, INSERT:#TBLDYNAMICPIVOT_SCP0017_CELL_TYPE_GROUP, SELECT:SCM_ADM_LOOKUP_MASTER, CREATE:#TBLDYNAMICPIVOT_SCP0017_NICKITEM, INSERT:#TBLDYNAMICPIVOT_SCP0017_NICKITEM, SELECT:SCM_MST_ITEM_SN, INSERT:#TBLDYNAMICPIVOT_SCP0017_PRE, SELECT:SCP_MST_FINAL_ITEM, REF:STRING_SPLIT, INSERT:#TBLDYNAMICPIVOT_SCP0017_FINAL_ITEM, SELECT:#TBLDYNAMICPIVOT_SCP0017_PRE, SELECT:#TBLDYNAMICPIVOT_SCP0017_CELL_TYPE_GROUP, CREATE:#TBLDYNAMICPIVOT_SCP0017_RAW, SELECT:SCM_SYS_CALENDAR_M, CREATE:#TBLDYNAMICPIVOT_SCP0017_STD, INSERT:#TBLDYNAMICPIVOT_SCP0017_STD_PLAN, SELECT:#TBLDYNAMICPIVOT_SCP0017_STD, INSERT:#TBLDYNAMICPIVOT_SCP0017_STD_RESULT_TEMP, INSERT:#TBLDYNAMICPIVOT_SCP0017_STD_RESULT, SELECT:SCP_ANL_PRODUCTION_PLAN_C, DYNAMIC@SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL, SELECT:SCM_MST_DIVISION, SELECT:SCM_DNM_PRODUCT_RESULT_V, SELECT:SCM_MST_SITE, REF:FN_GET_DIVISION_DIV, INSERT:#TBLDYNAMICPIVOT_SCP0017_STD, SELECT:#TBLDYNAMICPIVOT_SCP0017_STD_PLAN, SELECT:#TBLDYNAMICPIVOT_SCP0017_STD_RESULT, INSERT:#TBLDYNAMICPIVOT_SCP0017_STD_TEMP, DELETE:#TBLDYNAMICPIVOT_SCP0017_STD, SELECT:#TBLDYNAMICPIVOT_SCP0017_STD_TEMP, INSERT:#TBLDYNAMICPIVOT_SCP0017_RAW, REF:FN_GET_DIVISION_NAME, REF:FN_GET_ITEM_PROD_OP, SELECT:SCM_MST_SHEET_MEASURE, SELECT:#TBLDYNAMICPIVOT_SCP0017_FINAL_ITEM, DELETE:#TBLDYNAMICPIVOT_SCP0017_RAW, REF:FN_GET_ITEM_LIKE_CONDITION, UPDATE:A, SELECT:#TBLDYNAMICPIVOT_SCP0017_RAW, INSERT:#TBLDYNAMICPIVOT_SCP0017_RAW_PLAN_1, INSERT:#TBLDYNAMICPIVOT_SCP0017_RAW_PLAN_2, INSERT:#TBLDYNAMICPIVOT_SCP0017_GAP, SELECT:#TBLDYNAMICPIVOT_SCP0017_RAW_PLAN_2, SELECT:#TBLDYNAMICPIVOT_SCP0017_RAW_PLAN_1, SELECT:#TBLDYNAMICPIVOT_SCP0017_GAP, INSERT:#TBLDYNAMICPIVOT_SCP0017_RAW_ALL, SELECT:#TBLDYNAMICPIVOT_SCP0017_UOM, INSERT:#TBLDYNAMICPIVOT_SCP0017_RAW_ALL_UOM, SELECT:#TBLDYNAMICPIVOT_SCP0017_RAW_ALL, SELECT:SCP_MST_ITEM_CELL_CF"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","unreached","(진입점 미연결)","FindData_Line","FindData_Line","1498","SCP.SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL","MATCH","SP SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL","EXEC:SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL, SELECT:SCM_MST_TITLESET_USER, INSERT:#TBLDYNAMICPIVOT_SCP0017_02, SELECT:SCM_MST_SHEET_MEASURE, SELECT:SCP_ANL_PRODUCTION_PLAN_C, SELECT:SCM_SYS_CALENDAR_M, DYNAMIC@SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","unreached","(진입점 미연결)","GetDivision","GetDivision","2441","SCM.SCM0001_GET_DIVISION","MATCH","SP SCM0001_GET_DIVISION","EXEC:SCM0001_GET_DIVISION, SELECT:SCM_MST_DIVISION"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","unreached","(진입점 미연결)","SetChangedPeriod","SetChangedPeriod","2456","biz:CommonData.CommonDataList [code=PERIOD_{p:value}]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","unreached","(진입점 미연결)","SetChangedPeriod","SetChangedPeriod","2460","biz:CommonData.CommonDataList [code=PERIOD2_{p:value}]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","unreached","(진입점 미연결)","<field:dtElectrodeType>","<field:dtElectrodeType>","301","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
```

### FILE events.csv (14 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan",".ctor","411","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitEvent","870","this.btnMeasure","Click","btnMeasure_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitEvent","871","this.btnItemId","Click","btnItemId_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitEvent","872","this.btnColumn","Click","btnColumn_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitEvent","874","this.cboDivision","SelectedIndexChanged","cboDivision_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitEvent","875","this.cboOperationGroup","SelectedIndexChanged","cboOperationGroup_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitEvent","876","this.clbPlantSite","SelectedIndexChanged","clbPlantSite_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitEvent","877","this.clbVersion","SelectedIndexChanged","cboVersion_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitEvent","878","this.cboBucketType","SelectedIndexChanged","cboBucketType_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitEvent","879","this.chkSum","CheckedChanged","chkSum_CheckedChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitEvent","880","this.clbUOM","SelectedIndexChanged","clbUOM_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitEvent","881","this.chkALL","CheckedChanged","chkAll_CheckedChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitEvent","884","this.spdMain","CellDoubleClick","SpdMain_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitEvent","886","this.spdMain","TopChange","SpdMain_TopChange","+="
```

### FILE controls.csv (50 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","usrButton1","GSCM.Windows.Forms.Controls.UsrButton","","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","clbUOM","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","dCalendar","GSCM.Windows.Forms.Controls.UsrDateRangePicker3","usrLayoutControl2","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","clbVersion","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","cboOperationGroup","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","cboDivision","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","clbPlantSite","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","txtItemId","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","cboElectrode","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","txtNickName","System.Windows.Forms.TextBox","usrLayoutControl2","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","btnMeasure","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","btnColumn","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","chkGap","GSCM.Windows.Forms.Controls.UsrCheckBox","usrLayoutControl2","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","clbLine","GSCM.Windows.Forms.Controls.UsrCheckedList2","usrLayoutControl2","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","chkALL","GSCM.Windows.Forms.Controls.UsrCheckBox","usrLayoutControl2","49"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","chkSum","GSCM.Windows.Forms.Controls.UsrCheckBox","usrLayoutControl2","50"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","cboBucketType","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","51"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","txtModelId","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","52"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","btnItemId","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","53"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","54"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","Division","DevExpress.XtraLayout.LayoutControlItem","","55"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","layoutControlItem1","DevExpress.XtraLayout.LayoutControlItem","","56"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","layoutControlItem7","DevExpress.XtraLayout.LayoutControlItem","","57"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","layoutControlItem3","DevExpress.XtraLayout.LayoutControlItem","","58"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","layoutControlItem13","DevExpress.XtraLayout.LayoutControlItem","","59"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","layoutControlItem5","DevExpress.XtraLayout.LayoutControlItem","","60"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","lblBucket1","DevExpress.XtraLayout.LayoutControlItem","","61"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","layoutControlItem11","DevExpress.XtraLayout.LayoutControlItem","","62"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","layoutControlItem9","DevExpress.XtraLayout.LayoutControlItem","","63"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","lblIModel","DevExpress.XtraLayout.LayoutControlItem","","64"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","emptySpaceItem5","DevExpress.XtraLayout.EmptySpaceItem","","65"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","emptySpaceItem6","DevExpress.XtraLayout.EmptySpaceItem","","66"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","emptySpaceItem7","DevExpress.XtraLayout.EmptySpaceItem","","67"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","emptySpaceItem8","DevExpress.XtraLayout.EmptySpaceItem","","68"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","lblItemId","DevExpress.XtraLayout.LayoutControlItem","","69"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","emptySpaceItem10","DevExpress.XtraLayout.EmptySpaceItem","","70"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","layoutControlItem2","DevExpress.XtraLayout.LayoutControlItem","","71"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","emptySpaceItem2","DevExpress.XtraLayout.EmptySpaceItem","","72"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","layoutControlItem14","DevExpress.XtraLayout.LayoutControlItem","","73"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","emptySpaceItem11","DevExpress.XtraLayout.EmptySpaceItem","","74"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","layoutControlItem4","DevExpress.XtraLayout.LayoutControlItem","","75"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","layoutControlItem10","DevExpress.XtraLayout.LayoutControlItem","","76"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","layoutControlItem12","DevExpress.XtraLayout.LayoutControlItem","","77"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","layoutControlItem6","DevExpress.XtraLayout.LayoutControlItem","","78"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","lciUOM","DevExpress.XtraLayout.LayoutControlItem","","79"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","emptySpaceItem3","DevExpress.XtraLayout.EmptySpaceItem","","80"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","spdMain","FarPoint.Win.Spread.FpSpread","this","81"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","82"
```

### FILE props.csv (123 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","148","usrButton1","Size","new System.Drawing.Size(75, 23)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","157","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","160","usrConditionPanel1","Size","new System.Drawing.Size(1584, 81)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","162","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","185","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","190","usrLayoutControl2","Size","new System.Drawing.Size(1584, 81)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","192","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","226","clbUOM","Size","new System.Drawing.Size(60, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","272","dCalendar","Size","new System.Drawing.Size(210, 22)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","315","clbVersion","Size","new System.Drawing.Size(192, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","354","cboOperationGroup","Size","new System.Drawing.Size(155, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","390","cboDivision","Size","new System.Drawing.Size(193, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","426","clbPlantSite","Size","new System.Drawing.Size(184, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","463","txtItemId","Size","new System.Drawing.Size(252, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","499","cboElectrode","Size","new System.Drawing.Size(147, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","510","txtNickName","Size","new System.Drawing.Size(116, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","544","btnMeasure","Size","new System.Drawing.Size(39, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","580","btnColumn","Size","new System.Drawing.Size(39, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","590","chkGap","Checked","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","618","chkGap","Size","new System.Drawing.Size(47, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","621","chkGap","Text","""Gap"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","623","chkGap","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","659","clbLine","Size","new System.Drawing.Size(157, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","696","chkALL","Size","new System.Drawing.Size(51, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","699","chkALL","Text","""ALL"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","701","chkALL","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","706","chkSum","Checked","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","734","chkSum","Size","new System.Drawing.Size(54, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","737","chkSum","Text","""Sum"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","739","chkSum","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","773","cboBucketType","Size","new System.Drawing.Size(198, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","807","txtModelId","Size","new System.Drawing.Size(141, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","840","btnItemId","Size","new System.Drawing.Size(39, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","879","layoutControlGroup2","Size","new System.Drawing.Size(1584, 88)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","884","Division","Control","this.cboDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","888","Division","Size","new System.Drawing.Size(248, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","890","Division","Text","""Division*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","897","layoutControlItem1","Control","this.cboOperationGroup"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","902","layoutControlItem1","Size","new System.Drawing.Size(260, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","904","layoutControlItem1","Text","""Operation Group*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","909","layoutControlItem7","Control","this.clbPlantSite"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","913","layoutControlItem7","Size","new System.Drawing.Size(245, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","915","layoutControlItem7","Text","""Plant Site"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","922","layoutControlItem3","Control","this.clbVersion"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","926","layoutControlItem3","Size","new System.Drawing.Size(248, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","928","layoutControlItem3","Text","""Version*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","935","layoutControlItem13","Control","this.txtNickName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","940","layoutControlItem13","Size","new System.Drawing.Size(182, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","942","layoutControlItem13","Text","""Nick Name"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","949","layoutControlItem5","Control","this.dCalendar"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","954","layoutControlItem5","Size","new System.Drawing.Size(260, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","956","layoutControlItem5","Text","""Period*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","963","lblBucket1","Control","this.cboBucketType"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","968","lblBucket1","Size","new System.Drawing.Size(245, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","970","lblBucket1","Text","""Bucket"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","977","layoutControlItem11","Control","this.cboElectrode"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","982","layoutControlItem11","Size","new System.Drawing.Size(208, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","984","layoutControlItem11","Text","""Electrode"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","991","layoutControlItem9","Control","this.clbLine"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","996","layoutControlItem9","Size","new System.Drawing.Size(208, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","998","layoutControlItem9","Text","""Line """
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","1005","lblIModel","Control","this.txtModelId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","1009","lblIModel","Size","new System.Drawing.Size(182, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","1010","lblIModel","Text","""Model"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","1021","emptySpaceItem5","Size","new System.Drawing.Size(10, 58)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","1022","emptySpaceItem5","Text","""emptySpaceItem2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","1031","emptySpaceItem6","Size","new System.Drawing.Size(10, 58)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","1032","emptySpaceItem6","Text","""emptySpaceItem2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","1041","emptySpaceItem7","Size","new System.Drawing.Size(10, 58)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","1042","emptySpaceItem7","Text","""emptySpaceItem2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","1051","emptySpaceItem8","Size","new System.Drawing.Size(10, 58)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","1052","emptySpaceItem8","Text","""emptySpaceItem2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","1057","lblItemId","Control","this.txtItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","1061","lblItemId","Size","new System.Drawing.Size(302, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","1062","lblItemId","Text","""Material"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","1073","emptySpaceItem10","Size","new System.Drawing.Size(10, 58)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","1074","emptySpaceItem10","Text","""emptySpaceItem2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","1079","layoutControlItem2","Control","this.btnItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","1085","layoutControlItem2","Size","new System.Drawing.Size(43, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","1096","emptySpaceItem2","Size","new System.Drawing.Size(10, 58)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","1101","layoutControlItem14","Control","this.btnMeasure"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","1107","layoutControlItem14","Size","new System.Drawing.Size(43, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","1109","layoutControlItem14","Text","""layoutControlItem10"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","1119","emptySpaceItem11","Size","new System.Drawing.Size(1548, 10)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProduction
… (truncated, 9004 chars more — 전체는 Fact Pack CSV 참조)
```

### FILE grid_effective.csv (43 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"LINE","메타 정의만, 코드 미참조(미사용 가능)","DIVISION_ID","Div","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"LINE","메타 정의만, 코드 미참조(미사용 가능)","DIVISION_NAME","Div","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"LINE","메타 정의만, 코드 미참조(미사용 가능)","ELECTRODE_TYPE","Electrode Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"LINE","메타 정의만, 코드 미참조(미사용 가능)","ITEM_ID","Material","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"LINE","메타 정의만, 코드 미참조(미사용 가능)","LINE_ID","Line","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"LINE","메타 정의만, 코드 미참조(미사용 가능)","LINE_NAME","Line","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"LINE","메타 정의만, 코드 미참조(미사용 가능)","MEASURE","Measure","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"LINE","메타 정의만, 코드 미참조(미사용 가능)","MEASURE_NAME","Measure","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"LINE","메타 정의만, 코드 미참조(미사용 가능)","MODEL_ID","Model","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"LINE","메타 정의만, 코드 미참조(미사용 가능)","NICK_NAME","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"LINE","메타 정의만, 코드 미참조(미사용 가능)","OPERATION_GROUP","Operation Group","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"LINE","메타 정의만, 코드 미참조(미사용 가능)","OPERATION_GROUP_NAME","Operation Group","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"LINE","메타 정의만, 코드 미참조(미사용 가능)","OPERATION_ID","Operation","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"LINE","메타 정의만, 코드 미참조(미사용 가능)","ORIGIN_DIVISION_ID","Origin Div","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"LINE","메타 정의만, 코드 미참조(미사용 가능)","SCM_SITE_DESCRIPTION","Plant Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"LINE","메타 정의만, 코드 미참조(미사용 가능)","SCM_SITE_ID","Plant Site Id","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"LINE","메타 정의만, 코드 미참조(미사용 가능)","UOM","Unit","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"LINE","메타 정의만, 코드 미참조(미사용 가능)","VERSION_NO","VERSION_NO","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"MODEL","META+코드연결","BOH","BOH","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"MODEL","META+코드연결","CELL_NICKNAME","Cell Nickname","META","선택","선택","선택","선택","선택","선택","선택","선택","선택","선택","선택","선택","선택","선택"
"MODEL","META+코드연결","DIVISION_ID","Div","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MODEL","META+코드연결","DIVISION_NAME","Div","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"MODEL","META+코드연결","ELECTRODE_TYPE","Electrode Type","META","기본 →숨김","기본 →숨김","기본 →숨김","기본 →숨김","기본 →숨김","기본 →숨김","기본 →숨김","기본 →숨김","기본 →표시","기본 →표시","기본 →표시","기본 →표시","기본 →표시","기본 →표시"
"MODEL","META+코드연결","FROM_YYYYMMDD","FROM_YYYYMMDD","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"MODEL","META+코드연결","ITEM_ID","Material","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MODEL","META+코드연결","KEY_IDX","KEY_IDX","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"MODEL","META+코드연결","LINE_ID","Line","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MODEL","META+코드연결","MEASURE","Measure","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"MODEL","META+코드연결","MEASURE_NAME","Measure","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"MODEL","META+코드연결","MODEL_ID","Model","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MODEL","META+코드연결","NICK_NAME","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MODEL","META+코드연결","OPERATION_GROUP","Operation Group","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"MODEL","META+코드연결","OPERATION_GROUP_NAME","Operation Group","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MODEL","META+코드연결","OPERATION_ID","OPERATION_ID","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"MODEL","META+코드연결","ORIGIN_DIVISION_ID","Origin Div","META","기본 →숨김","기본 →숨김","기본 →숨김","기본 →숨김","기본 →숨김","기본 →숨김","기본 →숨김","기본 →숨김","기본 →표시","기본 →표시","기본 →표시","기본 →표시","기본 →표시","기본 →표시"
"MODEL","META+코드연결","PRODUCT_LEVEL1","Product Level1","META","선택","선택","선택","선택","선택","선택","선택","선택","선택","선택","선택","선택","선택","선택"
"MODEL","META+코드연결","PRODUCT_LEVEL2","Product Level2","META","선택","선택","선택","선택","선택","선택","선택","선택","선택","선택","선택","선택","선택","선택"
"MODEL","META+코드연결","PRODUCT_LEVEL3","Product Level3","META","선택","선택","선택","선택","선택","선택","선택","선택","선택","선택","선택","선택","선택","선택"
"MODEL","META+코드연결","SCM_SITE_DESCRIPTION","Plant Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MODEL","META+코드연결","SCM_SITE_ID","Plant Site Id","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"MODEL","META+코드연결","TO_YYYYMMDD","TO_YYYYMMDD","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"MODEL","META+코드연결","UOM","Unit","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MODEL","META+코드연결","VERSION_NO","Version","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
```

### FILE grid_code.csv (56 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","CreateSpread","541","MODEL","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ MODEL ¦ MODEL ¦ 3 ¦ 1 ¦ 35","","","spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 3 ¦ 1 ¦ 35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","CreateSpread","542","0","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ 0","","","spdMain.Name ¦ 0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","CreateSpread","548","0","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitSpread_2","559","","SHEET","InitSheet","EXPR","","","","{?spreadInfo.SheetName}","","","spreadInfo.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitSpread_2","563","","META_BUILD","SetSheetHeaderColumn2","EXPR","","","","{p:spreadInfo} ¦ 3 ¦ {p:chkAll} ¦ MEASURE_NAME","siObj,iColumnHeaderRowCount,chkAll,datePreColumnName","","spreadInfo ¦ 3 ¦ chkAll ¦ DefColumns.MEASURE_NAME"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitSpread_2","565","","LOCAL_METHOD","local:InitSpreadDateColumn","EXPR","","","","{p:spreadInfo} ¦ {?spreadInfo.nIdxData}","","","spreadInfo ¦ spreadInfo.nIdxData"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitSpread_2","567","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, 0)}","","","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitSpread","620","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:spdInfo} ¦ 3","siObj,iColumnHeaderRowCount","if(spdInfo.SheetName == ""MODEL"")","spdInfo ¦ 3"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitSpread","622","","LOCAL_METHOD","local:InitSpreadDateColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, 0)} ¦ {?spdInfo.GetMaxColumnIndex()}1","","if(spdInfo.SheetName == ""MODEL"")","siMain ¦ nIdxDataMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitSpread","624","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, 0)}","","if(spdInfo.SheetName == ""MODEL"")","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitSpread","632","","OVERRIDE","set:Visible","EXPR","","","ORIGIN_DIVISION_ID","{?false}","Visible","if(spdInfo.SheetName == ""MODEL"") ⟫ if(!this._division.Substring(0, 2).Equals(""EE""))","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitSpread","633","","OVERRIDE","set:Visible","EXPR","","","ELECTRODE_TYPE","{?false}","Visible","if(spdInfo.SheetName == ""MODEL"") ⟫ if(!this._division.Substring(0, 2).Equals(""EE""))","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitSpread","637","","OVERRIDE","set:Visible","EXPR","","","ORIGIN_DIVISION_ID","{?true}","Visible","if(spdInfo.SheetName == ""MODEL"") ⟫ else!(!this._division.Substring(0, 2).Equals(""EE""))","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitSpread","638","","OVERRIDE","set:Visible","EXPR","","","ELECTRODE_TYPE","{?true}","Visible","if(spdInfo.SheetName == ""MODEL"") ⟫ else!(!this._division.Substring(0, 2).Equals(""EE""))","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitSpreadDateColumn","708","","LOCAL_METHOD","local:InitSpreadDateColumnISO","EXPR","","","","{p:spdInfo} ¦ {p:nIdxData}","","if(cboBucketType.ControlValues == ""WEEKLY_ISO"")","spdInfo ¦ nIdxData"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitSpreadDateColumn","712","","LOCAL_METHOD","local:InitSpreadDateColumnNotISO","EXPR","","","","{p:spdInfo} ¦ {p:nIdxData}","","else!(cboBucketType.ControlValues == ""WEEKLY_ISO"")","spdInfo ¦ nIdxData"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitSpreadDateColumnISO","747","","COLUMN","AddNumColumn","DB_DRIVEN","{?dr[DefColumns.COLUMN_LABEL_NAME]}","{?dr[DefColumns.COLUMN_NAME]}","","{?dr[DefColumns.COLUMN_LABEL_NAME]} ¦ {?dr[DefColumns.COLUMN_NAME]} ¦ {?FPMerge.None} ¦ {?colWidth = 100} || 100 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","for(i <= dsSpdTitle.Tables[0].Rows.Count - 1)","cCOLUMN_LABEL_NAME ¦ cCOLUMN_NAME ¦ FPMerge.None ¦ colWidth ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitSpreadDateColumnISO","753","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","0 ¦ {p:nIdxData}0 ¦ 1 ¦ 1 ¦ 20 ¦ {?dr[DefColumns.MMDD_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","for(i <= dsSpdTitle.Tables[0].Rows.Count - 1)","0 ¦ iSmallStartCol + i ¦ 1 ¦ 1 ¦ 20 ¦ cMMDD_LABEL_NAME ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitSpreadDateColumnISO","754","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","1 ¦ {p:nIdxData}0 ¦ 1 ¦ 1 ¦ 20 ¦ {?dr[DefColumns.COLUMN_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","for(i <= dsSpdTitle.Tables[0].Rows.Count - 1)","1 ¦ iSmallStartCol + i ¦ 1 ¦ 1 ¦ 20 ¦ cCOLUMN_LABEL_NAME ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitSpreadDateColumnISO","755","","OTHER","ColumnHeaderSpan","EXPR","","","","2 ¦ {p:nIdxData}0 ¦ 1 ¦ 1 ¦ 20 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","for(i <= dsSpdTitle.Tables[0].Rows.Count - 1)","2 ¦ iSmallStartCol + i ¦ 1 ¦ 1 ¦ 20 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitSpreadDateColumnNotISO","823","","COLUMN","AddNumColumn","DB_DRIVEN","{?dr[DefColumns.COLUMN_LABEL_NAME]}","{?dr[DefColumns.COLUMN_NAME]}","","{?dr[DefColumns.COLUMN_LABEL_NAME]} ¦ {?dr[DefColumns.COLUMN_NAME]} ¦ {?FPMerge.None} ¦ 70 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sColumnName.IndexOf(""B_"") > 0)","sColumnLabelname ¦ sColumnName ¦ FPMerge.None ¦ 70 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitSpreadDateColumnNotISO","827","","OVERRIDE","set:ForeColor","EXPR","","","","{?sDayCode == ""SAT""? Color.Blue : Color.Red}","ForeColor","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sColumnName.IndexOf(""B_"") > 0) ⟫ if(sDayCode == ""SAT""|| sDayCode == ""SUN"")","sDayCode == DefColumnsLabel.Saturday ? Color.Blue : Color.Re…"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitSpreadDateColumnNotISO","834","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","0 ¦ {p:nIdxData} || {?iLargeStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefColumns.LARGE_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sLargeSpanName != sLargeLabelName)","0 ¦ iLargeStartCol ¦ 1 ¦ iLargeSpanCnt ¦ 20 ¦ sLargeSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitSpreadDateColumnNotISO","835","","OTHER","ColumnHeaderSpan","EXPR","","","","1 ¦ {p:nIdxData} || {?iLargeStartCol}0 ¦ 2 ¦ 1 ¦ 20 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sLargeSpanName != sLargeLabelName)","1 ¦ iLargeStartCol ¦ 2 ¦ 1 ¦ 20 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitSpreadDateColumnNotISO","841","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","1 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefColumns.SMALL_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sLargeSpanName != sLargeLabelName)","1 ¦ iSmallStartCol ¦ 1 ¦ iSmallSpanCnt ¦ 20 ¦ sSmallSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitSpreadDateColumnNotISO","842","","OTHER","ColumnHeaderSpan","EXPR","","","","2 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 1 ¦ 30 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sLargeSpanName != sLargeLabelName)","2 ¦ iSmallStartCol ¦ 1 ¦ 1 ¦ 30 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitSpreadDateColumnNotISO","850","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","1 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefColumns.SMALL_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sLargeSpanName != sLargeLabelName) ⟫ if(sSmallSpanName != sSmallLabelName)","1 ¦ iSmallStartCol ¦ 1 ¦ iSmallSpanCnt ¦ 20 ¦ sSmallSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitSpreadDateColumnNotISO","851","","OTHER","ColumnHeaderSpan","EXPR","","","","2 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 1 ¦ 20 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sLargeSpanName != sLargeLabelName) ⟫ if(sSmallSpanName != sSmallLabelName)","2 ¦ iSmallStartCol ¦ 1 ¦ 1 ¦ 20 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitSpreadDateColumnNotISO","861","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","1 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefColumns.SMALL_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ iSmallStartCol ¦ 1 ¦ iSmallSpanCnt ¦ 20 ¦ sSmallSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitSpreadDateColumnNotISO","862","","OTHER","ColumnHeaderSpan","EXPR","","","","2 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 1 ¦ 20 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","2 ¦ iSmallStartCol ¦ 1 ¦ 1 ¦ 20 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitSpreadDateColumnNotISO","863","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","0 ¦ {p:nIdxData} || {?iLargeStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefColumns.LARGE_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","0 ¦ iLargeStartCol ¦ 1 ¦ iLargeSpanCnt ¦ 20 ¦ sLargeSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitSpreadDateColumnNotISO","864","","OTHER","ColumnHeaderSpan","EXPR","","","","1 ¦ {p:nIdxData} || {?iLargeStartCol}0 ¦ 2 ¦ 1 ¦ 20 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ iLargeStartCol ¦ 2 ¦ 1 ¦ 20 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","cboBucketType_SelectedIndexChanged","1036","","META_BUILD","SetSheetHeaderColumn2","EXPR","","","","{?GetSheetInfo(spdMain.Name, 0)} ¦ 3 ¦ {?true} ¦ MEASURE_NAME","siObj,iColumnHeaderRowCount,chkAll,datePreColumnName","if(chkALL.Checked) ⟫ if(siMain != null) ⟫ if(cboBucketType.ControlValues == ""WEEKLY_ISO""|| beforeBucketType == ""WEEKLY_ISO"")","siMain ¦ 3 ¦ true ¦ DefColumns.MEASURE_NAME"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","cboBucketType_SelectedIndexChanged","1037","","LOCAL_METHOD","local:InitSpreadDateColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, 0)} ¦ {?siMain.nIdxData}","","if(chkALL.Checked) ⟫ if(siMain != null) ⟫ if(cboBucketType.ControlValues == ""WEEKLY_ISO""|| beforeBucketType == ""WEEKLY_ISO"")","siMain ¦ siMain.nIdxData"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","cboBucketType_SelectedIndexChanged","1039","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, 0)}","","if(chkALL.Checked) ⟫ if(siMain != null)","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","cboBucketType_SelectedIndexChanged","1048","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, 0)}","","else!(chkALL.Checked)","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","chkSum_CheckedChanged","1091","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, 0)}","","if(fps != null) ⟫ if(fps.Name == ""spdMain"")","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","chkSum_CheckedChanged","1095","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","","","if(fps != null) ⟫ else!(fps.Name == ""spdMain"") ⟫ if(fps.Name == ""spdLine"")","siLine"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","chkSum_CheckedChanged","1100","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, 0)}","","else!(fps != null)","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","chkSum_CheckedChanged","1101","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","","","else!(fps != null)","siLine"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","SetSpreadColumn","1175","","OVERRIDE","set:Visible","EXPR","","","","{?true}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ switch(cboBucketType.ControlValues)case ""DAILY"" ⟫ if(isDaily || isWeekly)","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","SetSpreadColumn","1180","","OVERRIDE","set:Visible","EXPR","","","","{?chkSum.Checked}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ switch(cboBucketType.ControlValues)case ""DAILY"" ⟫ if(isMonthly || isWeekly)","chkSum.Checked"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","SetSpreadColumn","1189","","OVERRIDE","set:Visible","EXPR","","","","{?false}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ switch(cboBucketType.ControlValues)case ""WEEKLY"" ⟫ if(isDaily)","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","SetSpreadColumn","1193","","OVERRIDE","set:Visible","EXPR","","","","{?true}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ switch(cboBucketType.ControlValues)case ""WEEKLY"" ⟫ else!(isDaily) ⟫ if(isWeekly)","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","SetSpreadColumn","1198","","OVERRIDE","set:Visible","EXPR","","","","{?chkSum.Checked}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ switch(cboBucketType.ControlValues)case ""WEEKLY"" ⟫ if(isMonthly)","chkSum.Checked"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","SetSpreadColumn","1205","","OVERRIDE","set:Visible","EXPR","","","","{?isWeeklyISO}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ switch(cboBucketType.ControlValues)case ""WEEKLY_ISO""","isWeeklyISO"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","SetSpreadColumn","1211","","OVERRIDE","set:Visible","EXPR","","","","{?isMonthly}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ switch(cboBucketType.ControlValues)case ""MONTHLY""","isMonthly"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitSpreadMain","1327","","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","AfterFindDataModel","1349","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, 0)}","","if(siMain.GetMaxRowIndex() > 0)","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","FindData_Line","1535","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","","","","siLine"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","SetColumnModelVisible","2314","","OVERRIDE","set:Visible","EXPR","","","","{?true}","Visible","switch(this._operation_group)case ""A""","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","SetColumnModelVisible","2317","","OVERRIDE","set:Visible","EXPR","","","","{?false}","Visible","switch(this._operation_group)case ""P""","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","1218","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","1219","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","1220","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs","SCP0017_WaterfallProductionPlan","InitializeComponent","1221","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (8 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitUOM","461","r1","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitUOM","462","r1","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitUOM","465","r2","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","InitUOM","466","r2","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","CalculateSum","1757","dr","measure","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","CalculateSum","2115","dr","measure","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","SetChangedPeriod","2467","dt.Rows[0]","FROM_VALUE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","SCP0017_WaterfallProductionPlan","SetChangedPeriod","2468","dt.Rows[0]","TO_VALUE","[]"
```

### FILE commented_calls.csv (4 rows)
```csv
"variant","file","line","kind","candidate","key","status"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","1225","fox","DM.DM0003_GET_BUCKET_TYPE_CODE","DM.DM0003_GET_BUCKET_TYPE_CODE","commented:MATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","2495","fox","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","commented:MATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","2537","fox","SCP.SCM0001_GET_SCP_PERIOD","SCP.SCM0001_GET_SCP_PERIOD","commented:MATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs","2532","fox","SCP.GET_DATE_RANGE_1MONTH","SCP.GET_DATE_RANGE_1MONTH","commented:MATCH"
```

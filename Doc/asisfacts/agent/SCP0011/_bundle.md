# SCP0011 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.csproj | 34 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.csproj | 3527 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.csproj | 1272 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| button:FindButton | FindButton > FindData_Model_Parallel | 1378 | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL | MATCH | SP SCP0011_GET_PRODUCTION_PLAN_MODEL |
| button:FindButton | FindButton > FindData_Model_Parallel | 1425 | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL | MATCH | SP SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL |
| button:FindButton | FindButton > FindData_Model_Parallel | 1494 | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL | MATCH | SP SCP0011_GET_PRODUCTION_PLAN_MODEL |
| button:FindButton | FindButton > FindData_Model_Parallel > FindData_Line | 1639 | SCP.SCP0011_GET_PRODUCTION_PLAN_LINE | MATCH | SP SCP0011_GET_PRODUCTION_PLAN_LINE |
| button:FindButton | FindButton > FindData_Model_Parallel > FindData_Line > InitSpread > GetSpdTitle | 3311 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| button:SaveButton | SaveButton > SaveData_Line > FindData_Model_Parallel | 1378 | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL | MATCH | SP SCP0011_GET_PRODUCTION_PLAN_MODEL |
| button:SaveButton | SaveButton > SaveData_Line > FindData_Model_Parallel | 1425 | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL | MATCH | SP SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL |
| button:SaveButton | SaveButton > SaveData_Line > FindData_Model_Parallel | 1494 | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL | MATCH | SP SCP0011_GET_PRODUCTION_PLAN_MODEL |
| button:SaveButton | SaveButton > SaveData_Line > FindData_Model_Parallel > FindData_Line | 1639 | SCP.SCP0011_GET_PRODUCTION_PLAN_LINE | MATCH | SP SCP0011_GET_PRODUCTION_PLAN_LINE |
| button:SaveButton | SaveButton > SaveData_Line | 2806 | SCP.SCP0011_SAVE_PRODUCTION_PLAN_LINE | MATCH | SP SCP0011_SAVE_PRODUCTION_PLAN_LINE |
| button:SaveButton | SaveButton > SaveData_Line > FindData_Model_Parallel > FindData_Line > InitSpread > GetSpdTitle | 3311 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| event:this.btnCal.Click | btnCal_Click > SaveChage_CalData > FindData_Model_Parallel | 1378 | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL | MATCH | SP SCP0011_GET_PRODUCTION_PLAN_MODEL |
| event:this.btnCal.Click | btnCal_Click > SaveChage_CalData > FindData_Model_Parallel | 1425 | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL | MATCH | SP SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL |
| event:this.btnCal.Click | btnCal_Click > SaveChage_CalData > FindData_Model_Parallel | 1494 | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL | MATCH | SP SCP0011_GET_PRODUCTION_PLAN_MODEL |
| event:this.btnCal.Click | btnCal_Click > SaveChage_CalData > FindData_Model_Parallel > FindData_Line | 1639 | SCP.SCP0011_GET_PRODUCTION_PLAN_LINE | MATCH | SP SCP0011_GET_PRODUCTION_PLAN_LINE |
| event:this.btnCal.Click | btnCal_Click > SaveChage_CalData > FindData_Model_Parallel > FindData_Line > InitSpread > GetSpdTitle | 3311 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| event:this.btnCal.Click | btnCal_Click > SaveChage_CalData | 3372 | SCP.PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND | MATCH | SP PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND |
| event:this.btnMeasure.Click | btnMeasure_Click > InitSpread > GetSpdTitle | 3311 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| event:this.Load | Form_Load > InitControls > GetBucketType | 979 | DM.DM0003_GET_BUCKET_TYPE_CODE | MATCH | SP DM0003_GET_BUCKET_TYPE_CODE |
| event:this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | 3311 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| event:this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_Line | 1639 | SCP.SCP0011_GET_PRODUCTION_PLAN_LINE | MATCH | SP SCP0011_GET_PRODUCTION_PLAN_LINE |
| event:this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > Get_IsEditInfo | 1771 | SCP.SCP0011_GET_PLAN_EDIT_INFO | MATCH | SP SCP0011_GET_PLAN_EDIT_INFO |
| event:this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_Line > InitSpread > GetSpdTitle | 3311 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| unreached:(진입점 미연결) | GetLastPlanVersion | 1134 | SCP.SCP0011_GET_LAST_PLAN_VERSION | MATCH | SP SCP0011_GET_LAST_PLAN_VERSION |
| unreached:(진입점 미연결) | FindData_Model | 1217 | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL | MATCH | SP SCP0011_GET_PRODUCTION_PLAN_MODEL |
| unreached:(진입점 미연결) | GetDivision | 3256 | SCM.SCM0001_GET_DIVISION | MATCH | SP SCM0001_GET_DIVISION |
| unreached:(진입점 미연결) | SetChangedPeriod | 3271 | biz:CommonData.CommonDataList [code=PERIOD_{p:value}] | BIZ_MATCH |  |
| unreached:(진입점 미연결) | SetChangedPeriod | 3275 | biz:CommonData.CommonDataList [code=PERIOD2_{p:value}] | BIZ_MATCH |  |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| biz:CommonData.CommonDataList [code=PERIOD_{p:value}] | BIZ_MATCH | 1 |  |  |  |
| biz:CommonData.CommonDataList [code=PERIOD2_{p:value}] | BIZ_MATCH | 1 |  |  |  |
| DM.DM0003_GET_BUCKET_TYPE_CODE | MATCH | 1 | SP DM0003_GET_BUCKET_TYPE_CODE | EXEC:DM0003_GET_BUCKET_TYPE_CODE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |  |
| SCM.SCM0001_GET_DIVISION | MATCH | 1 | SP SCM0001_GET_DIVISION | EXEC:SCM0001_GET_DIVISION, SELECT:SCM_MST_DIVISION |  |
| SCP.PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND | MATCH | 1 | SP PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND | EXEC:PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND, EXEC:PR_SCP_SYS_LOG_BATCH, UPDATE:X, SELECT:SCP_ANL_PRODUCTION_PLAN, INSERT:SCM_SYS_LOG_BATCH |  |
| SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | 1 | SP SCP0009_GET_SHEET_CALENDAR_3SPAN | EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M |  |
| SCP.SCP0011_GET_LAST_PLAN_VERSION | MATCH | 1 | SP SCP0011_GET_LAST_PLAN_VERSION | EXEC:SCP0011_GET_LAST_PLAN_VERSION, REF:FN_GET_SCP_LAST_PLAN_VERSION_ID, REF:FN_SCM_SPLIT, SELECT:SCP_PLAN_VERSION_V |  |
| SCP.SCP0011_GET_PLAN_EDIT_INFO | MATCH | 1 | SP SCP0011_GET_PLAN_EDIT_INFO | EXEC:SCP0011_GET_PLAN_EDIT_INFO, REF:FN_ZERO_LPAD, SELECT:SCM_MST_PLAN_DETAIL, SELECT:SCM_MST_PLAN, SELECT:SCM_MST_MODELING, REF:FN_GET_BUCKET_YYYYMMDD, SELECT:SCM_SYS_CALENDAR_M, SELECT:SCM_MST_SITE, REF:FN_DATE_TO_CHAR, REF:FN_GET_START_YYYYMMDD |  |
| SCP.SCP0011_GET_PRODUCTION_PLAN_LINE | MATCH | 1 | SP SCP0011_GET_PRODUCTION_PLAN_LINE | EXEC:SCP0011_GET_PRODUCTION_PLAN_LINE, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_SYS_CALENDAR_M, CREATE:#TBLDYNAMICPIVOT_SCP0011_02, INSERT:#TBLDYNAMICPIVOT_SCP0011_02, SELECT:SCM_MST_SHEET_MEASURE, SELECT:SCP_ANL_PRODUCTION_PLAN, REF:STRING_SPLIT, SELECT:SCM_DNM_PRODUCT_RESULT_V, SELECT:SCM_MST_DIVISION, SELECT:HIST_SCP_ANL_PRODUCTION_PLAN, DYNAMIC@SCP0011_GET_PRODUCTION_PLAN_LINE |  |
| SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL | MATCH | 3 | SP SCP0011_GET_PRODUCTION_PLAN_MODEL | EXEC:SCP0011_GET_PRODUCTION_PLAN_MODEL, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_SYS_CALENDAR_M, REF:STRING_SPLIT, INSERT:#TBLDYNAMICPIVOT_SCP0011_NICKITEM, SELECT:SCM_MST_ITEM_SN, CREATE:#TBLDYNAMICPIVOT_SCP0011_03, INSERT:#ISUZU, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCP_MST_FINAL_ITEM_V, DYNAMIC@SCP0011_GET_PRODUCTION_PLAN_MODEL, INSERT:#TBLDYNAMICPIVOT_SCP0011_01, SELECT:SCM_MST_SHEET_MEASURE, SELECT:#TBLDYNAMICPIVOT_SCP0011_03, UPDATE:A, SELECT:#TBLDYNAMICPIVOT_SCP0011_01, EXEC:SP_EXECUTESQL |  |
| SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL | MATCH | 1 | SP SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL | EXEC:SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_SYS_CALENDAR_M, REF:STRING_SPLIT, INSERT:#TBLDYNAMICPIVOT_SCP0011_NICKITEM, SELECT:SCM_MST_ITEM_SN, CREATE:#TBLDYNAMICPIVOT_SCP0011_02, INSERT:#ISUZU, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCP_MST_FINAL_ITEM_V, DYNAMIC@SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL, INSERT:#TBLDYNAMICPIVOT_SCP0011_01, SELECT:SCM_MST_SHEET_MEASURE, SELECT:#TBLDYNAMICPIVOT_SCP0011_02 |  |
| SCP.SCP0011_SAVE_PRODUCTION_PLAN_LINE | MATCH | 1 | SP SCP0011_SAVE_PRODUCTION_PLAN_LINE | EXEC:SCP0011_SAVE_PRODUCTION_PLAN_LINE, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, INSERT:#JV_ESS_LINE_MAP, REF:FN_GET_JV_REAL_ESS_VIRTUAL_LINE_MAP, INSERT:#JV_ESS_SCM_SITE_MAP, REF:FN_GET_JV_REAL_ESS_VIRTUAL_SITE_MAP, INSERT:#DIVISION_LAST_PLAN_INFO, SELECT:SCP_PLAN_INFO, SELECT:SCM_MST_PLAN, SELECT:SCM_MST_PLAN_DETAIL, SELECT:SCM_MST_DIVISION, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:#JV_ESS_LINE_MAP, SELECT:#JV_ESS_SCM_SITE_MAP, INSERT:#JV_LINE_SYNC_TARGET, EXEC:PR_SCP_ANL_PRODUCTION_PLAN_HIST, MERGE:SCP_ANL_PRODUCTION_PLAN, SELECT:SCP_ANL_PRODUCTION_PLAN, SELECT:#JV_LINE_SYNC_TARGET, SELECT:#DIVISION_LAST_PLAN_INFO, INSERT:SCP_ANL_PRODUCTION_PLAN_H, DELETE:SCP_ANL_PRODUCTION_PLAN, DELETE:PP, UPDATE:SCP_ANL_PRODUCTION_PLAN_FIX, SELECT:SCP_ANL_PRODUCTION_PLAN_FIX, EXEC:PR_SCP_ANL_PRODUCTION_PLAN_FIX_HIST, UPDATE:PF, INSERT:SCP_ANL_PRODUCTION_PLAN_FIX_H, INSERT:SCM_SYS_LOG_BATCH, SELECT:SCM_MST_LINE_SN, SELECT:SCM_MST_PLANT_SN, SELECT:SCM_MST_SITE |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| CalculateSum | dr | measure |
| EditButton | dtIsEditInfo.Rows[0] | osp_yn, fp_plan_period, offset, edit_start_date, confirm_yn, date_chk, is_editable, plan_start_yyyymmdd, plan_type, plan_seq |
| EditButton | dtPlanType.Rows[dtPlanType.Rows.Count - 1] | CODE |
| GetLastPlanVersion | dsBinding.Tables[0].Rows[0] | PLAN_START_YYYYMMDD, PLAN_TYPE, PLAN_SEQ |
| SaveData_Line | dtErr.Rows[0] | ERR_MESSAGE |
| Set_FPOperationColor | dtIsEditInfo.Rows[0] | osp_yn, fp_plan_period, offset, edit_start_date, confirm_yn, date_chk, is_editable, plan_start_yyyymmdd, plan_type, plan_seq |
| Set_FPOperationColor | dtPlanType.Rows[dtPlanType.Rows.Count - 1] | CODE |
| SetChangedPeriod | dt.Rows[0] | FROM_VALUE, TO_VALUE |
| SetFormationYield | dr | measure |
| SetFormationYield1 | dr | measure |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| GetCheckedListValue | InitSpread:276, InitSpread:325, _division:1004, _operationGroup:1011, _planDate:1019, _planType:1026, GetLastPlanVersion:1122, FindData_Model:1191 | CString.GetCheckedListValue | CODE |
| GetSpdTitle | InitSpread:279 | SpreadInfo.GetSpdTitle | COLUMN_NAME, SORT_ORDER_NO |
| SetSheetHeaderColumn | InitSpread:323, InitSpread:399 | SpreadInfo.SetSheetHeaderColumn | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |
| InitSpreadDateColumn | InitSpread:340, InitSpread:404 | SpreadInfo.InitSpreadDateColumn | COLUMN_LABEL_NAME, COLUMN_NAME, DAY_CODE, LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this.btnCal | Click | btnCal_Click | InitializeComponent:317 |
| this | Load | SCP0011_ProductionPlan_Load | InitializeComponent:1174 |
| this | Load | Form_Load | .ctor:175 |
| dsdmLine | Changed | SpdLine_Changed | SetDataTableDateColumn:513 |
| dsdmLine | Changed | SpdLine_Changed | SetDataTableDateColumn:525 |
| dsdmLine | Changed | SpdLine_Changed | SetDataTableQtyData:531 |
| dsdmLine | Changed | SpdLine_Changed | SetDataTableQtyData:564 |
| this.spdMain | CellDoubleClick | SpdMain_CellDoubleClick | InitEvent:571 |
| this.spdLine | CellDoubleClick | spdLine_CellDoubleClick | InitEvent:572 |
| this.spdMain | TopChange | SpdMain_TopChange | InitEvent:574 |
| this.spdLine | TopChange | SpdLine_TopChange | InitEvent:575 |
| this.btnMeasure | Click | btnMeasure_Click | InitEvent:577 |
| this.cboBucketType | SelectedIndexChanged | cboBucketType_SelectedIndexChanged | InitEvent:578 |
| this.chkSum | CheckedChanged | chkSum_CheckedChanged | InitEvent:579 |
| this.btnItemId | Click | btnItemId_Click | InitEvent:580 |
| cboDivision | SelectedIndexChanged | CboDivision_SelectedIndexChanged | InitEvent:582 |
| cboOperationGroup | SelectedIndexChanged | CboOperationGroup_SelectedIndexChanged | InitEvent:583 |
| cboPlanDate | SelectedIndexChanged | CboPlanDate_SelectedIndexChanged | InitEvent:584 |
| cboPlanType | SelectedIndexChanged | CboPlanType_SelectedIndexChanged | InitEvent:585 |
| cboPlanSeq | SelectedIndexChanged | CboPlanSeq_SelectedIndexChanged | InitEvent:586 |
| spdLine | SelectionChanged | SpdLine_SelectionChanged | InitEvent:587 |
| dsdmLine | Changed | SpdLine_Changed | InitEvent:590 |
| cboPlanDate | SelectedIndexChanged | CboPlanDate_SelectedIndexChanged | GetLastPlanVersion:1124 |
| cboPlanType | SelectedIndexChanged | CboPlanType_SelectedIndexChanged | GetLastPlanVersion:1125 |
| cboPlanSeq | SelectedIndexChanged | CboPlanSeq_SelectedIndexChanged | GetLastPlanVersion:1126 |
| cboPlanDate | SelectedIndexChanged | CboPlanDate_SelectedIndexChanged | GetLastPlanVersion:1165 |
| cboPlanType | SelectedIndexChanged | CboPlanType_SelectedIndexChanged | GetLastPlanVersion:1166 |
| cboPlanSeq | SelectedIndexChanged | CboPlanSeq_SelectedIndexChanged | GetLastPlanVersion:1167 |
| dsdmLine | Changed | SpdLine_Changed | SetFormationYield1:2308 |
| dsdmLine | Changed | SpdLine_Changed | SetFormationYield1:2327 |
| dsdmLine | Changed | SpdLine_Changed | SetFormationYield:2339 |
| dsdmLine | Changed | SpdLine_Changed | SetFormationYield:2443 |
| dsdmLine | Changed | SpdLine_Changed | CalculateSum:2456 |
| dsdmLine | Changed | SpdLine_Changed | CalculateSum:2568 |
| dsdmLine | Changed | SpdLine_Changed | CalculateSum:2576 |
| dsdmLine | Changed | SpdLine_Changed | CalculateSum:2693 |

## 6. 컨트롤 (50개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 17 | lblItemId, layoutControlItem2, layoutControlItem10, PlanType, PlanDate, Division, layoutControlItem1, SEQ, layoutControlItem7, layoutControlItem8, layoutControlItem3, layoutControlItem9, lbchkAll, layoutControlItem6, layoutControlItem5 … |
| EmptySpaceItem | 7 | emptySpaceItem10, emptySpaceItem9, emptySpaceItem3, emptySpaceItem1, emptySpaceItem7, emptySpaceItem2, emptySpaceItem6 |
| UsrCombo | 6 | cboOperationGroup, cboDivision, cboPlanSeq, cboPlanDate, cboPlanType, cboBucketType |
| UsrButton | 4 | usrButton1, btnCal, btnMeasure, btnItemId |
| UsrCheckBox | 2 | chkAll, chkSum |
| UsrCheckedList | 2 | clbPlantSite, cboElectrode |
| TextBox | 2 | txtNickName, txtModelId |
| FpSpread | 2 | spdMain, spdLine |
| SheetView | 2 | spdMain_Sheet1, spdLine_Sheet1 |
| UsrConditionPanel | 1 | usrConditionPanel1 |
| UsrLayoutControl | 1 | usrLayoutControl2 |
| UsrDateRangePicker3 | 1 | dCalendar |
| UsrMultiLineEditor | 1 | txtItemId |
| LayoutControlGroup | 1 | layoutControlGroup2 |
| SplitContainer | 1 | splitContainer1 |

## 7. 확인 필요 (0건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 72 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 38 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.SCM_MST_SHEET_MEASURE | 13 | dbmeta_dbo_SCM_MST_SHEET_MEASURE.csv |
| dbo.SCM_MST_TITLESET_USER | 38 | dbmeta_dbo_SCM_MST_TITLESET_USER.csv |
| dbo.TB_FX_Favorite | 34 | dbmeta_dbo_TB_FX_Favorite.csv |
| dbo.TB_FX_GroupMenuAuth | 13 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| dbo.TB_FX_MenuItemInfo | 1 | dbmeta_dbo_TB_FX_MenuItemInfo.csv |
| dbo.TB_FX_ProgramInfo | 1 | dbmeta_dbo_TB_FX_ProgramInfo.csv |
| dbo.TB_FX_SearchCondition | 966 | dbmeta_dbo_TB_FX_SearchCondition.csv |

## 9. 주석/비활성 처리된 호출 (1건, 활성 집계 제외)
| 줄 | 값 | 상태 |
|---:|---|---|
| 1218 | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL_tuning3 | commented:NOT_IN_FOXQUERY |

## 10. Division별 Grid 정의 (메타 규칙 전개, 상세 grid_rule.csv)
규칙: DIVISION_ID 빈값=전체 / VISIBLE_FLAG·VALID_YN='Y' / USER_SELECTABLE_FLAG='N'=필수 / DEFAULT_FLAG='Y'=기본 / 그 외=선택. 셀 값은 `필수+기본/선택` 컬럼 수.

| 테이블 | 프로그램 | 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCM_MST_SHEET_COLUMNS | SCP0011 | Line | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 |
| SCM_MST_SHEET_COLUMNS | SCP0011 | Model | 9/0 | 9/0 | 9/0 | 9/0 | 9/0 | 9/0 | 9/0 | 9/0 | 9/0 | 9/0 | 9/0 | 9/0 | 9/0 | 9/0 |
| SCM_MST_SHEET_MEASURE | SCP0011 | LINE | 3/0 | 3/0 | 3/0 | 3/0 | 3/0 | 3/0 | 3/0 | 3/0 | 3/0 | 3/0 | 3/0 | 3/0 | 3/0 | 3/0 |
| SCM_MST_SHEET_MEASURE | SCP0011 | MODEL | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 |

실제 SP 실행 결과와 매칭되는 시트가 없습니다 (grid 단계 미실행 또는 시트명 불일치).

## 11. 코드로 정의된 Grid — 구성 방식: **HYBRID: META(프레임워크) + DB루프(코드) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: Model, Line
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumn@InitSpread:323, SetSheetHeaderColumn@InitSpread:399
- 화면이 직접 정의한 Grid 메서드(프레임워크와 이름만 같음, 내부 코드가 위 표에 전개됨): SetSpreadColumn, InitSpreadDateColumn

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| InitSpread |  | 349 | 표시/라벨 변경 | set:Visible | Visible = {?false} | ORIGIN_DIVISION_ID | if(spdInfo.SheetName == "Model") ⟫ if(!this._isEE) |
| InitSpread |  | 350 | 표시/라벨 변경 | set:Visible | Visible = {?false} | ELECTRODE_TYPE | if(spdInfo.SheetName == "Model") ⟫ if(!this._isEE) |
| InitSpread |  | 354 | 표시/라벨 변경 | set:Visible | Visible = {?true} | ORIGIN_DIVISION_ID | if(spdInfo.SheetName == "Model") ⟫ else!(!this._isEE) |
| InitSpread |  | 355 | 표시/라벨 변경 | set:Visible | Visible = {?true} | ELECTRODE_TYPE | if(spdInfo.SheetName == "Model") ⟫ else!(!this._isEE) |
| InitSpread |  | 414 | 표시/라벨 변경 | set:Visible | Visible = {?false} | ORIGIN_DIVISION_ID | if(spdInfo.SheetName == "Line") ⟫ if(!this._isEE) |
| InitSpread |  | 415 | 표시/라벨 변경 | set:Visible | Visible = {?false} | ELECTRODE_TYPE | if(spdInfo.SheetName == "Line") ⟫ if(!this._isEE) |
| InitSpread |  | 419 | 표시/라벨 변경 | set:Visible | Visible = {?true} | ORIGIN_DIVISION_ID | if(spdInfo.SheetName == "Line") ⟫ else!(!this._isEE) |
| InitSpread |  | 420 | 표시/라벨 변경 | set:Visible | Visible = {?true} | ELECTRODE_TYPE | if(spdInfo.SheetName == "Line") ⟫ else!(!this._isEE) |
| InitSpreadDateColumn |  | 462 | DB루프 | AddTextColumn | {?dr[DefColumns.COLUMN_LABEL_NAME]} | {?dr[DefColumns.COLUMN_NAME]} | foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sColumnName.IndexOf("B_") > 0) |
| InitSpreadDateColumn |  | 466 | DB루프 | AddNumColumn | {?dr[DefColumns.COLUMN_LABEL_NAME]} | {?dr[DefColumns.COLUMN_NAME]} | foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sColumnName.IndexOf("B_") > 0) |
| InitSpreadDateColumn |  | 470 | 표시/라벨 변경 | set:ForeColor | ForeColor = {?sDayCode == "SAT"? Color.Blue : Color.Red} |  | foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sColumnName.IndexOf("B_") > 0) ⟫ if(sDayCode == "SAT"\|\| sDayCode == "SUN") |
| SetSpreadColumn |  | 933 | 표시/라벨 변경 | set:Visible | Visible = {?true} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ if(cboBucketType.ControlValues == "DAILY") ⟫ if(siObj.GetColumnTag(iCol).IndexOf("D_") == 0 \|\| siObj.GetColumnTag(iCol).IndexOf("W_") == 0) |
| SetSpreadColumn |  | 938 | 표시/라벨 변경 | set:Visible | Visible = {?chkSum.Checked} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ if(cboBucketType.ControlValues == "DAILY") ⟫ if(siObj.GetColumnTag(iCol).IndexOf("M_") == 0 \|\| siObj.GetColumnTag(iCol).IndexOf("W_") == 0) |
| SetSpreadColumn |  | 945 | 표시/라벨 변경 | set:Visible | Visible = {?false} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == "DAILY") ⟫ if(cboBucketType.ControlValues == "WEEKLY") ⟫ if(siObj.GetColumnTag(iCol).IndexOf("D_") == 0) |
| SetSpreadColumn |  | 949 | 표시/라벨 변경 | set:Visible | Visible = {?true} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == "DAILY") ⟫ if(cboBucketType.ControlValues == "WEEKLY") ⟫ else!(siObj.GetColumnTag(iCol).IndexOf("D_") == 0) ⟫ if(siObj.GetColumnTag(iCol).IndexOf("W_") == 0) |
| SetSpreadColumn |  | 954 | 표시/라벨 변경 | set:Visible | Visible = {?chkSum.Checked} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == "DAILY") ⟫ if(cboBucketType.ControlValues == "WEEKLY") ⟫ if(siObj.GetColumnTag(iCol).IndexOf("M_") == 0) |
| SetSpreadColumn |  | 961 | 표시/라벨 변경 | set:Visible | Visible = {?false} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == "DAILY") ⟫ else!(cboBucketType.ControlValues == "WEEKLY") ⟫ if(cboBucketType.ControlValues == "MONTHLY") ⟫ if(siObj.GetColumnTag(iCol).IndexOf("D_") == 0 \|\| siObj.GetColumnTag(iCol).IndexOf("W_") == 0) |
| SetSpreadColumn |  | 965 | 표시/라벨 변경 | set:Visible | Visible = {?true} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == "DAILY") ⟫ else!(cboBucketType.ControlValues == "WEEKLY") ⟫ if(cboBucketType.ControlValues == "MONTHLY") ⟫ else!(siObj.GetColumnTag(iCol).IndexOf("D_") == 0 \|\| siObj.GetColumnTag(iCol).IndexOf("W_") == 0) ⟫ if(siObj.GetColumnTag(iCol).IndexOf("M_") == 0) |
| SetColumnModelVisible |  | 3053 | 표시/라벨 변경 | set:Visible | Visible = {?true} |  | switch(pOperationGroup)case "A" |
| SetColumnModelVisible |  | 3056 | 표시/라벨 변경 | set:Visible | Visible = {?false} |  | switch(pOperationGroup)case "P" |
| InitializeComponent |  | 1103 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 1104 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 1105 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 1106 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Line | META+코드연결 | 11 (?2) | 11 (?2) | 11 (?2) | 11 (?2) | 11 (?2) | 11 (?2) | 11 (?2) | 11 (?2) | 11 (?2) | 11 (?2) | 11 (?2) | 11 (?2) | 11 (?2) | 11 (?2) |
| Model | META+코드연결 | 9 (?2) | 9 (?2) | 9 (?2) | 9 (?2) | 9 (?2) | 9 (?2) | 9 (?2) | 9 (?2) | 9 (?2) | 9 (?2) | 9 (?2) | 9 (?2) | 9 (?2) | 9 (?2) |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
판단불가(?) 분류: 런타임:호출파라미터 56, 정적평가 미지원식 56 — 런타임 분류는 실행 시점에만 결정되는 정상 동적 분기, '미지원식'만 파서 보완 대상.
분기 조건 판단불가 적용 112건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (14 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","GetBucketType","979","ctor","fox","DM.DM0003_GET_BUCKET_TYPE_CODE","DM.DM0003_GET_BUCKET_TYPE_CODE","MATCH","SP DM0003_GET_BUCKET_TYPE_CODE","EXEC:DM0003_GET_BUCKET_TYPE_CODE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","GetLastPlanVersion","1134","ctor","fox","SCP.SCP0011_GET_LAST_PLAN_VERSION","SCP.SCP0011_GET_LAST_PLAN_VERSION","MATCH","SP SCP0011_GET_LAST_PLAN_VERSION","EXEC:SCP0011_GET_LAST_PLAN_VERSION, REF:FN_GET_SCP_LAST_PLAN_VERSION_ID, REF:FN_SCM_SPLIT, SELECT:SCP_PLAN_VERSION_V","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","FindData_Model","1217","ctor","fox","SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL","SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL","MATCH","SP SCP0011_GET_PRODUCTION_PLAN_MODEL","EXEC:SCP0011_GET_PRODUCTION_PLAN_MODEL, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_SYS_CALENDAR_M, REF:STRING_SPLIT, INSERT:#TBLDYNAMICPIVOT_SCP0011_NICKITEM, SELECT:SCM_MST_ITEM_SN, CREATE:#TBLDYNAMICPIVOT_SCP0011_03, INSERT:#ISUZU, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCP_MST_FINAL_ITEM_V, DYNAMIC@SCP0011_GET_PRODUCTION_PLAN_MODEL, INSERT:#TBLDYNAMICPIVOT_SCP0011_01, SELECT:SCM_MST_SHEET_MEASURE, SELECT:#TBLDYNAMICPIVOT_SCP0011_03, UPDATE:A, SELECT:#TBLDYNAMICPIVOT_SCP0011_01, EXEC:SP_EXECUTESQL","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","FindData_Model_Parallel","1378","ctor","fox","SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL","SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL","MATCH","SP SCP0011_GET_PRODUCTION_PLAN_MODEL","EXEC:SCP0011_GET_PRODUCTION_PLAN_MODEL, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_SYS_CALENDAR_M, REF:STRING_SPLIT, INSERT:#TBLDYNAMICPIVOT_SCP0011_NICKITEM, SELECT:SCM_MST_ITEM_SN, CREATE:#TBLDYNAMICPIVOT_SCP0011_03, INSERT:#ISUZU, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCP_MST_FINAL_ITEM_V, DYNAMIC@SCP0011_GET_PRODUCTION_PLAN_MODEL, INSERT:#TBLDYNAMICPIVOT_SCP0011_01, SELECT:SCM_MST_SHEET_MEASURE, SELECT:#TBLDYNAMICPIVOT_SCP0011_03, UPDATE:A, SELECT:#TBLDYNAMICPIVOT_SCP0011_01, EXEC:SP_EXECUTESQL","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","FindData_Model_Parallel","1425","ctor","fox","SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL","SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL","MATCH","SP SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL","EXEC:SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_SYS_CALENDAR_M, REF:STRING_SPLIT, INSERT:#TBLDYNAMICPIVOT_SCP0011_NICKITEM, SELECT:SCM_MST_ITEM_SN, CREATE:#TBLDYNAMICPIVOT_SCP0011_02, INSERT:#ISUZU, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCP_MST_FINAL_ITEM_V, DYNAMIC@SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL, INSERT:#TBLDYNAMICPIVOT_SCP0011_01, SELECT:SCM_MST_SHEET_MEASURE, SELECT:#TBLDYNAMICPIVOT_SCP0011_02","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","FindData_Model_Parallel","1494","ctor","fox","SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL","SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL","MATCH","SP SCP0011_GET_PRODUCTION_PLAN_MODEL","EXEC:SCP0011_GET_PRODUCTION_PLAN_MODEL, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_SYS_CALENDAR_M, REF:STRING_SPLIT, INSERT:#TBLDYNAMICPIVOT_SCP0011_NICKITEM, SELECT:SCM_MST_ITEM_SN, CREATE:#TBLDYNAMICPIVOT_SCP0011_03, INSERT:#ISUZU, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCP_MST_FINAL_ITEM_V, DYNAMIC@SCP0011_GET_PRODUCTION_PLAN_MODEL, INSERT:#TBLDYNAMICPIVOT_SCP0011_01, SELECT:SCM_MST_SHEET_MEASURE, SELECT:#TBLDYNAMICPIVOT_SCP0011_03, UPDATE:A, SELECT:#TBLDYNAMICPIVOT_SCP0011_01, EXEC:SP_EXECUTESQL","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","FindData_Line","1639","ctor","fox","SCP.SCP0011_GET_PRODUCTION_PLAN_LINE","SCP.SCP0011_GET_PRODUCTION_PLAN_LINE","MATCH","SP SCP0011_GET_PRODUCTION_PLAN_LINE","EXEC:SCP0011_GET_PRODUCTION_PLAN_LINE, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_SYS_CALENDAR_M, CREATE:#TBLDYNAMICPIVOT_SCP0011_02, INSERT:#TBLDYNAMICPIVOT_SCP0011_02, SELECT:SCM_MST_SHEET_MEASURE, SELECT:SCP_ANL_PRODUCTION_PLAN, REF:STRING_SPLIT, SELECT:SCM_DNM_PRODUCT_RESULT_V, SELECT:SCM_MST_DIVISION, SELECT:HIST_SCP_ANL_PRODUCTION_PLAN, DYNAMIC@SCP0011_GET_PRODUCTION_PLAN_LINE","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","Get_IsEditInfo","1771","ctor","fox","SCP.SCP0011_GET_PLAN_EDIT_INFO","SCP.SCP0011_GET_PLAN_EDIT_INFO","MATCH","SP SCP0011_GET_PLAN_EDIT_INFO","EXEC:SCP0011_GET_PLAN_EDIT_INFO, REF:FN_ZERO_LPAD, SELECT:SCM_MST_PLAN_DETAIL, SELECT:SCM_MST_PLAN, SELECT:SCM_MST_MODELING, REF:FN_GET_BUCKET_YYYYMMDD, SELECT:SCM_SYS_CALENDAR_M, SELECT:SCM_MST_SITE, REF:FN_DATE_TO_CHAR, REF:FN_GET_START_YYYYMMDD","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","SaveData_Line","2806","ctor","fox","SCP.SCP0011_SAVE_PRODUCTION_PLAN_LINE","SCP.SCP0011_SAVE_PRODUCTION_PLAN_LINE","MATCH","SP SCP0011_SAVE_PRODUCTION_PLAN_LINE","EXEC:SCP0011_SAVE_PRODUCTION_PLAN_LINE, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, INSERT:#JV_ESS_LINE_MAP, REF:FN_GET_JV_REAL_ESS_VIRTUAL_LINE_MAP, INSERT:#JV_ESS_SCM_SITE_MAP, REF:FN_GET_JV_REAL_ESS_VIRTUAL_SITE_MAP, INSERT:#DIVISION_LAST_PLAN_INFO, SELECT:SCP_PLAN_INFO, SELECT:SCM_MST_PLAN, SELECT:SCM_MST_PLAN_DETAIL, SELECT:SCM_MST_DIVISION, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:#JV_ESS_LINE_MAP, SELECT:#JV_ESS_SCM_SITE_MAP, INSERT:#JV_LINE_SYNC_TARGET, EXEC:PR_SCP_ANL_PRODUCTION_PLAN_HIST, MERGE:SCP_ANL_PRODUCTION_PLAN, SELECT:SCP_ANL_PRODUCTION_PLAN, SELECT:#JV_LINE_SYNC_TARGET, SELECT:#DIVISION_LAST_PLAN_INFO, INSERT:SCP_ANL_PRODUCTION_PLAN_H, DELETE:SCP_ANL_PRODUCTION_PLAN, DELETE:PP, UPDATE:SCP_ANL_PRODUCTION_PLAN_FIX, SELECT:SCP_ANL_PRODUCTION_PLAN_FIX, EXEC:PR_SCP_ANL_PRODUCTION_PLAN_FIX_HIST, UPDATE:PF, INSERT:SCP_ANL_PRODUCTION_PLAN_FIX_H, INSERT:SCM_SYS_LOG_BATCH, SELECT:SCM_MST_LINE_SN, SELECT:SCM_MST_PLANT_SN, SELECT:SCM_MST_SITE","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","GetDivision","3256","ctor","fox","SCM.SCM0001_GET_DIVISION","SCM.SCM0001_GET_DIVISION","MATCH","SP SCM0001_GET_DIVISION","EXEC:SCM0001_GET_DIVISION, SELECT:SCM_MST_DIVISION","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","SetChangedPeriod","3271","derived","biz","CommonData.CommonDataList [code=PERIOD_{p:value}]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","SetChangedPeriod","3275","derived","biz","CommonData.CommonDataList [code=PERIOD2_{p:value}]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","GetSpdTitle","3311","ctor","fox","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","SaveChage_CalData","3372","ctor","fox","SCP.PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND","SCP.PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND","MATCH","SP PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND","EXEC:PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND, EXEC:PR_SCP_SYS_LOG_BATCH, UPDATE:X, SELECT:SCP_ANL_PRODUCTION_PLAN, INSERT:SCM_SYS_LOG_BATCH","",""
```

### FILE flow.csv (28 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","event","this.btnCal.Click","btnCal_Click > SaveChage_CalData","SaveChage_CalData","3372","SCP.PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND","MATCH","SP PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND","EXEC:PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND, EXEC:PR_SCP_SYS_LOG_BATCH, UPDATE:X, SELECT:SCP_ANL_PRODUCTION_PLAN, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","event","this.btnCal.Click","btnCal_Click > SaveChage_CalData > FindData_Model_Parallel","FindData_Model_Parallel","1378","SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL","MATCH","SP SCP0011_GET_PRODUCTION_PLAN_MODEL","EXEC:SCP0011_GET_PRODUCTION_PLAN_MODEL, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_SYS_CALENDAR_M, REF:STRING_SPLIT, INSERT:#TBLDYNAMICPIVOT_SCP0011_NICKITEM, SELECT:SCM_MST_ITEM_SN, CREATE:#TBLDYNAMICPIVOT_SCP0011_03, INSERT:#ISUZU, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCP_MST_FINAL_ITEM_V, DYNAMIC@SCP0011_GET_PRODUCTION_PLAN_MODEL, INSERT:#TBLDYNAMICPIVOT_SCP0011_01, SELECT:SCM_MST_SHEET_MEASURE, SELECT:#TBLDYNAMICPIVOT_SCP0011_03, UPDATE:A, SELECT:#TBLDYNAMICPIVOT_SCP0011_01, EXEC:SP_EXECUTESQL"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","event","this.btnCal.Click","btnCal_Click > SaveChage_CalData > FindData_Model_Parallel","FindData_Model_Parallel","1425","SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL","MATCH","SP SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL","EXEC:SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_SYS_CALENDAR_M, REF:STRING_SPLIT, INSERT:#TBLDYNAMICPIVOT_SCP0011_NICKITEM, SELECT:SCM_MST_ITEM_SN, CREATE:#TBLDYNAMICPIVOT_SCP0011_02, INSERT:#ISUZU, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCP_MST_FINAL_ITEM_V, DYNAMIC@SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL, INSERT:#TBLDYNAMICPIVOT_SCP0011_01, SELECT:SCM_MST_SHEET_MEASURE, SELECT:#TBLDYNAMICPIVOT_SCP0011_02"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","event","this.btnCal.Click","btnCal_Click > SaveChage_CalData > FindData_Model_Parallel","FindData_Model_Parallel","1494","SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL","MATCH","SP SCP0011_GET_PRODUCTION_PLAN_MODEL","EXEC:SCP0011_GET_PRODUCTION_PLAN_MODEL, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_SYS_CALENDAR_M, REF:STRING_SPLIT, INSERT:#TBLDYNAMICPIVOT_SCP0011_NICKITEM, SELECT:SCM_MST_ITEM_SN, CREATE:#TBLDYNAMICPIVOT_SCP0011_03, INSERT:#ISUZU, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCP_MST_FINAL_ITEM_V, DYNAMIC@SCP0011_GET_PRODUCTION_PLAN_MODEL, INSERT:#TBLDYNAMICPIVOT_SCP0011_01, SELECT:SCM_MST_SHEET_MEASURE, SELECT:#TBLDYNAMICPIVOT_SCP0011_03, UPDATE:A, SELECT:#TBLDYNAMICPIVOT_SCP0011_01, EXEC:SP_EXECUTESQL"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","event","this.btnCal.Click","btnCal_Click > SaveChage_CalData > FindData_Model_Parallel > FindData_Line","FindData_Line","1639","SCP.SCP0011_GET_PRODUCTION_PLAN_LINE","MATCH","SP SCP0011_GET_PRODUCTION_PLAN_LINE","EXEC:SCP0011_GET_PRODUCTION_PLAN_LINE, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_SYS_CALENDAR_M, CREATE:#TBLDYNAMICPIVOT_SCP0011_02, INSERT:#TBLDYNAMICPIVOT_SCP0011_02, SELECT:SCM_MST_SHEET_MEASURE, SELECT:SCP_ANL_PRODUCTION_PLAN, REF:STRING_SPLIT, SELECT:SCM_DNM_PRODUCT_RESULT_V, SELECT:SCM_MST_DIVISION, SELECT:HIST_SCP_ANL_PRODUCTION_PLAN, DYNAMIC@SCP0011_GET_PRODUCTION_PLAN_LINE"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","event","this.btnCal.Click","btnCal_Click > SaveChage_CalData > FindData_Model_Parallel > FindData_Line > InitSpread > GetSpdTitle","GetSpdTitle","3311","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","event","this.Load","Form_Load > CreateSpread > InitSpread > GetSpdTitle","GetSpdTitle","3311","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","event","this.Load","Form_Load > InitControls > GetBucketType","GetBucketType","979","DM.DM0003_GET_BUCKET_TYPE_CODE","MATCH","SP DM0003_GET_BUCKET_TYPE_CODE","EXEC:DM0003_GET_BUCKET_TYPE_CODE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","event","this.spdMain.CellDoubleClick","SpdMain_CellDoubleClick > FindData_Line","FindData_Line","1639","SCP.SCP0011_GET_PRODUCTION_PLAN_LINE","MATCH","SP SCP0011_GET_PRODUCTION_PLAN_LINE","EXEC:SCP0011_GET_PRODUCTION_PLAN_LINE, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_SYS_CALENDAR_M, CREATE:#TBLDYNAMICPIVOT_SCP0011_02, INSERT:#TBLDYNAMICPIVOT_SCP0011_02, SELECT:SCM_MST_SHEET_MEASURE, SELECT:SCP_ANL_PRODUCTION_PLAN, REF:STRING_SPLIT, SELECT:SCM_DNM_PRODUCT_RESULT_V, SELECT:SCM_MST_DIVISION, SELECT:HIST_SCP_ANL_PRODUCTION_PLAN, DYNAMIC@SCP0011_GET_PRODUCTION_PLAN_LINE"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","event","this.spdMain.CellDoubleClick","SpdMain_CellDoubleClick > FindData_Line > InitSpread > GetSpdTitle","GetSpdTitle","3311","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","event","this.spdMain.CellDoubleClick","SpdMain_CellDoubleClick > Get_IsEditInfo","Get_IsEditInfo","1771","SCP.SCP0011_GET_PLAN_EDIT_INFO","MATCH","SP SCP0011_GET_PLAN_EDIT_INFO","EXEC:SCP0011_GET_PLAN_EDIT_INFO, REF:FN_ZERO_LPAD, SELECT:SCM_MST_PLAN_DETAIL, SELECT:SCM_MST_PLAN, SELECT:SCM_MST_MODELING, REF:FN_GET_BUCKET_YYYYMMDD, SELECT:SCM_SYS_CALENDAR_M, SELECT:SCM_MST_SITE, REF:FN_DATE_TO_CHAR, REF:FN_GET_START_YYYYMMDD"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","event","this.btnMeasure.Click","btnMeasure_Click > InitSpread > GetSpdTitle","GetSpdTitle","3311","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","button","FindButton","FindButton > FindData_Model_Parallel","FindData_Model_Parallel","1378","SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL","MATCH","SP SCP0011_GET_PRODUCTION_PLAN_MODEL","EXEC:SCP0011_GET_PRODUCTION_PLAN_MODEL, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_SYS_CALENDAR_M, REF:STRING_SPLIT, INSERT:#TBLDYNAMICPIVOT_SCP0011_NICKITEM, SELECT:SCM_MST_ITEM_SN, CREATE:#TBLDYNAMICPIVOT_SCP0011_03, INSERT:#ISUZU, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCP_MST_FINAL_ITEM_V, DYNAMIC@SCP0011_GET_PRODUCTION_PLAN_MODEL, INSERT:#TBLDYNAMICPIVOT_SCP0011_01, SELECT:SCM_MST_SHEET_MEASURE, SELECT:#TBLDYNAMICPIVOT_SCP0011_03, UPDATE:A, SELECT:#TBLDYNAMICPIVOT_SCP0011_01, EXEC:SP_EXECUTESQL"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","button","FindButton","FindButton > FindData_Model_Parallel","FindData_Model_Parallel","1425","SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL","MATCH","SP SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL","EXEC:SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_SYS_CALENDAR_M, REF:STRING_SPLIT, INSERT:#TBLDYNAMICPIVOT_SCP0011_NICKITEM, SELECT:SCM_MST_ITEM_SN, CREATE:#TBLDYNAMICPIVOT_SCP0011_02, INSERT:#ISUZU, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCP_MST_FINAL_ITEM_V, DYNAMIC@SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL, INSERT:#TBLDYNAMICPIVOT_SCP0011_01, SELECT:SCM_MST_SHEET_MEASURE, SELECT:#TBLDYNAMICPIVOT_SCP0011_02"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","button","FindButton","FindButton > FindData_Model_Parallel","FindData_Model_Parallel","1494","SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL","MATCH","SP SCP0011_GET_PRODUCTION_PLAN_MODEL","EXEC:SCP0011_GET_PRODUCTION_PLAN_MODEL, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_SYS_CALENDAR_M, REF:STRING_SPLIT, INSERT:#TBLDYNAMICPIVOT_SCP0011_NICKITEM, SELECT:SCM_MST_ITEM_SN, CREATE:#TBLDYNAMICPIVOT_SCP0011_03, INSERT:#ISUZU, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCP_MST_FINAL_ITEM_V, DYNAMIC@SCP0011_GET_PRODUCTION_PLAN_MODEL, INSERT:#TBLDYNAMICPIVOT_SCP0011_01, SELECT:SCM_MST_SHEET_MEASURE, SELECT:#TBLDYNAMICPIVOT_SCP0011_03, UPDATE:A, SELECT:#TBLDYNAMICPIVOT_SCP0011_01, EXEC:SP_EXECUTESQL"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","button","FindButton","FindButton > FindData_Model_Parallel > FindData_Line","FindData_Line","1639","SCP.SCP0011_GET_PRODUCTION_PLAN_LINE","MATCH","SP SCP0011_GET_PRODUCTION_PLAN_LINE","EXEC:SCP0011_GET_PRODUCTION_PLAN_LINE, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_SYS_CALENDAR_M, CREATE:#TBLDYNAMICPIVOT_SCP0011_02, INSERT:#TBLDYNAMICPIVOT_SCP0011_02, SELECT:SCM_MST_SHEET_MEASURE, SELECT:SCP_ANL_PRODUCTION_PLAN, REF:STRING_SPLIT, SELECT:SCM_DNM_PRODUCT_RESULT_V, SELECT:SCM_MST_DIVISION, SELECT:HIST_SCP_ANL_PRODUCTION_PLAN, DYNAMIC@SCP0011_GET_PRODUCTION_PLAN_LINE"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","button","FindButton","FindButton > FindData_Model_Parallel > FindData_Line > InitSpread > GetSpdTitle","GetSpdTitle","3311","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","button","SaveButton","SaveButton > SaveData_Line","SaveData_Line","2806","SCP.SCP0011_SAVE_PRODUCTION_PLAN_LINE","MATCH","SP SCP0011_SAVE_PRODUCTION_PLAN_LINE","EXEC:SCP0011_SAVE_PRODUCTION_PLAN_LINE, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, INSERT:#JV_ESS_LINE_MAP, REF:FN_GET_JV_REAL_ESS_VIRTUAL_LINE_MAP, INSERT:#JV_ESS_SCM_SITE_MAP, REF:FN_GET_JV_REAL_ESS_VIRTUAL_SITE_MAP, INSERT:#DIVISION_LAST_PLAN_INFO, SELECT:SCP_PLAN_INFO, SELECT:SCM_MST_PLAN, SELECT:SCM_MST_PLAN_DETAIL, SELECT:SCM_MST_DIVISION, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:#JV_ESS_LINE_MAP, SELECT:#JV_ESS_SCM_SITE_MAP, INSERT:#JV_LINE_SYNC_TARGET, EXEC:PR_SCP_ANL_PRODUCTION_PLAN_HIST, MERGE:SCP_ANL_PRODUCTION_PLAN, SELECT:SCP_ANL_PRODUCTION_PLAN, SELECT:#JV_LINE_SYNC_TARGET, SELECT:#DIVISION_LAST_PLAN_INFO, INSERT:SCP_ANL_PRODUCTION_PLAN_H, DELETE:SCP_ANL_PRODUCTION_PLAN, DELETE:PP, UPDATE:SCP_ANL_PRODUCTION_PLAN_FIX, SELECT:SCP_ANL_PRODUCTION_PLAN_FIX, EXEC:PR_SCP_ANL_PRODUCTION_PLAN_FIX_HIST, UPDATE:PF, INSERT:SCP_ANL_PRODUCTION_PLAN_FIX_H, INSERT:SCM_SYS_LOG_BATCH, SELECT:SCM_MST_LINE_SN, SELECT:SCM_MST_PLANT_SN, SELECT:SCM_MST_SITE"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","button","SaveButton","SaveButton > SaveData_Line > FindData_Model_Parallel","FindData_Model_Parallel","1378","SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL","MATCH","SP SCP0011_GET_PRODUCTION_PLAN_MODEL","EXEC:SCP0011_GET_PRODUCTION_PLAN_MODEL, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_SYS_CALENDAR_M, REF:STRING_SPLIT, INSERT:#TBLDYNAMICPIVOT_SCP0011_NICKITEM, SELECT:SCM_MST_ITEM_SN, CREATE:#TBLDYNAMICPIVOT_SCP0011_03, INSERT:#ISUZU, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCP_MST_FINAL_ITEM_V, DYNAMIC@SCP0011_GET_PRODUCTION_PLAN_MODEL, INSERT:#TBLDYNAMICPIVOT_SCP0011_01, SELECT:SCM_MST_SHEET_MEASURE, SELECT:#TBLDYNAMICPIVOT_SCP0011_03, UPDATE:A, SELECT:#TBLDYNAMICPIVOT_SCP0011_01, EXEC:SP_EXECUTESQL"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","button","SaveButton","SaveButton > SaveData_Line > FindData_Model_Parallel","FindData_Model_Parallel","1425","SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL","MATCH","SP SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL","EXEC:SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_SYS_CALENDAR_M, REF:STRING_SPLIT, INSERT:#TBLDYNAMICPIVOT_SCP0011_NICKITEM, SELECT:SCM_MST_ITEM_SN, CREATE:#TBLDYNAMICPIVOT_SCP0011_02, INSERT:#ISUZU, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCP_MST_FINAL_ITEM_V, DYNAMIC@SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL, INSERT:#TBLDYNAMICPIVOT_SCP0011_01, SELECT:SCM_MST_SHEET_MEASURE, SELECT:#TBLDYNAMICPIVOT_SCP0011_02"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","button","SaveButton","SaveButton > SaveData_Line > FindData_Model_Parallel","FindData_Model_Parallel","1494","SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL","MATCH","SP SCP0011_GET_PRODUCTION_PLAN_MODEL","EXEC:SCP0011_GET_PRODUCTION_PLAN_MODEL, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_SYS_CALENDAR_M, REF:STRING_SPLIT, INSERT:#TBLDYNAMICPIVOT_SCP0011_NICKITEM, SELECT:SCM_MST_ITEM_SN, CREATE:#TBLDYNAMICPIVOT_SCP0011_03, INSERT:#ISUZU, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCP_MST_FINAL_ITEM_V, DYNAMIC@SCP0011_GET_PRODUCTION_PLAN_MODEL, INSERT:#TBLDYNAMICPIVOT_SCP0011_01, SELECT:SCM_MST_SHEET_MEASURE, SELECT:#TBLDYNAMICPIVOT_SCP0011_03, UPDATE:A, SELECT:#TBLDYNAMICPIVOT_SCP0011_01, EXEC:SP_EXECUTESQL"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","button","SaveButton","SaveButton > SaveData_Line > FindData_Model_Parallel > FindData_Line","FindData_Line","1639","SCP.SCP0011_GET_PRODUCTION_PLAN_LINE","MATCH","SP SCP0011_GET_PRODUCTION_PLAN_LINE","EXEC:SCP0011_GET_PRODUCTION_PLAN_LINE, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_SYS_CALENDAR_M, CREATE:#TBLDYNAMICPIVOT_SCP0011_02, INSERT:#TBLDYNAMICPIVOT_SCP0011_02, SELECT:SCM_MST_SHEET_MEASURE, SELECT:SCP_ANL_PRODUCTION_PLAN, REF:STRING_SPLIT, SELECT:SCM_DNM_PRODUCT_RESULT_V, SELECT:SCM_MST_DIVISION, SELECT:HIST_SCP_ANL_PRODUCTION_PLAN, DYNAMIC@SCP0011_GET_PRODUCTION_PLAN_LINE"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","button","SaveButton","SaveButton > SaveData_Line > FindData_Model_Parallel > FindData_Line > InitSpread > GetSpdTitle","GetSpdTitle","3311","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","unreached","(진입점 미연결)","GetLastPlanVersion","GetLastPlanVersion","1134","SCP.SCP0011_GET_LAST_PLAN_VERSION","MATCH","SP SCP0011_GET_LAST_PLAN_VERSION","EXEC:SCP0011_GET_LAST_PLAN_VERSION, REF:FN_GET_SCP_LAST_PLAN_VERSION_ID, REF:FN_SCM_SPLIT, SELECT:SCP_PLAN_VERSION_V"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","unreached","(진입점 미연결)","FindData_Model","FindData_Model","1217","SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL","MATCH","SP SCP0011_GET_PRODUCTION_PLAN_MODEL","EXEC:SCP0011_GET_PRODUCTION_PLAN_MODEL, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_SYS_CALENDAR_M, REF:STRING_SPLIT, INSERT:#TBLDYNAMICPIVOT_SCP0011_NICKITEM, SELECT:SCM_MST_ITEM_SN, CREATE:#TBLDYNAMICPIVOT_SCP0011_03, INSERT:#ISUZU, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCP_MST_FINAL_ITEM_V, DYNAMIC@SCP0011_GET_PRODUCTION_PLAN_MODEL, INSERT:#TBLDYNAMICPIVOT_SCP0011_01, SELECT:SCM_MST_SHEET_MEASURE, SELECT:#TBLDYNAMICPIVOT_SCP0011_03, UPDATE:A, SELECT:#TBLDYNAMICPIVOT_SCP0011_01, EXEC:SP_EXECUTESQL"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","unreached","(진입점 미연결)","GetDivision","GetDivision","3256","SCM.SCM0001_GET_DIVISION","MATCH","SP SCM0001_GET_DIVISION","EXEC:SCM0001_GET_DIVISION, SELECT:SCM_MST_DIVISION"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","unreached","(진입점 미연결)","SetChangedPeriod","SetChangedPeriod","3271","biz:CommonData.CommonDataList [code=PERIOD_{p:value}]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","unreached","(진입점 미연결)","SetChangedPeriod","SetChangedPeriod","3275","biz:CommonData.CommonDataList [code=PERIOD2_{p:value}]","BIZ_MATCH","",""
```

### FILE events.csv (36 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","317","this.btnCal","Click","btnCal_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","1174","this","Load","SCP0011_ProductionPlan_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan",".ctor","175","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","SetDataTableDateColumn","513","dsdmLine","Changed","SpdLine_Changed","-="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","SetDataTableDateColumn","525","dsdmLine","Changed","SpdLine_Changed","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","SetDataTableQtyData","531","dsdmLine","Changed","SpdLine_Changed","-="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","SetDataTableQtyData","564","dsdmLine","Changed","SpdLine_Changed","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitEvent","571","this.spdMain","CellDoubleClick","SpdMain_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitEvent","572","this.spdLine","CellDoubleClick","spdLine_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitEvent","574","this.spdMain","TopChange","SpdMain_TopChange","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitEvent","575","this.spdLine","TopChange","SpdLine_TopChange","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitEvent","577","this.btnMeasure","Click","btnMeasure_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitEvent","578","this.cboBucketType","SelectedIndexChanged","cboBucketType_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitEvent","579","this.chkSum","CheckedChanged","chkSum_CheckedChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitEvent","580","this.btnItemId","Click","btnItemId_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitEvent","582","cboDivision","SelectedIndexChanged","CboDivision_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitEvent","583","cboOperationGroup","SelectedIndexChanged","CboOperationGroup_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitEvent","584","cboPlanDate","SelectedIndexChanged","CboPlanDate_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitEvent","585","cboPlanType","SelectedIndexChanged","CboPlanType_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitEvent","586","cboPlanSeq","SelectedIndexChanged","CboPlanSeq_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitEvent","587","spdLine","SelectionChanged","SpdLine_SelectionChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitEvent","590","dsdmLine","Changed","SpdLine_Changed","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","GetLastPlanVersion","1124","cboPlanDate","SelectedIndexChanged","CboPlanDate_SelectedIndexChanged","-="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","GetLastPlanVersion","1125","cboPlanType","SelectedIndexChanged","CboPlanType_SelectedIndexChanged","-="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","GetLastPlanVersion","1126","cboPlanSeq","SelectedIndexChanged","CboPlanSeq_SelectedIndexChanged","-="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","GetLastPlanVersion","1165","cboPlanDate","SelectedIndexChanged","CboPlanDate_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","GetLastPlanVersion","1166","cboPlanType","SelectedIndexChanged","CboPlanType_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","GetLastPlanVersion","1167","cboPlanSeq","SelectedIndexChanged","CboPlanSeq_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","SetFormationYield1","2308","dsdmLine","Changed","SpdLine_Changed","-="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","SetFormationYield1","2327","dsdmLine","Changed","SpdLine_Changed","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","SetFormationYield","2339","dsdmLine","Changed","SpdLine_Changed","-="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","SetFormationYield","2443","dsdmLine","Changed","SpdLine_Changed","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","CalculateSum","2456","dsdmLine","Changed","SpdLine_Changed","-="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","CalculateSum","2568","dsdmLine","Changed","SpdLine_Changed","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","CalculateSum","2576","dsdmLine","Changed","SpdLine_Changed","-="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","CalculateSum","2693","dsdmLine","Changed","SpdLine_Changed","+="
```

### FILE controls.csv (50 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","usrButton1","GSCM.Windows.Forms.Controls.UsrButton","","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","dCalendar","GSCM.Windows.Forms.Controls.UsrDateRangePicker3","usrLayoutControl2","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","chkAll","GSCM.Windows.Forms.Controls.UsrCheckBox","usrLayoutControl2","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","btnCal","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","cboOperationGroup","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","cboDivision","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","cboPlanSeq","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","cboPlanDate","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","cboPlanType","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","chkSum","GSCM.Windows.Forms.Controls.UsrCheckBox","usrLayoutControl2","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","btnMeasure","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","btnItemId","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","clbPlantSite","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","txtItemId","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","cboBucketType","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","49"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","cboElectrode","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","50"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","txtNickName","System.Windows.Forms.TextBox","usrLayoutControl2","51"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","txtModelId","System.Windows.Forms.TextBox","usrLayoutControl2","52"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","53"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","lblItemId","DevExpress.XtraLayout.LayoutControlItem","","54"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","layoutControlItem2","DevExpress.XtraLayout.LayoutControlItem","","55"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","layoutControlItem10","DevExpress.XtraLayout.LayoutControlItem","","56"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","PlanType","DevExpress.XtraLayout.LayoutControlItem","","57"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","PlanDate","DevExpress.XtraLayout.LayoutControlItem","","58"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","Division","DevExpress.XtraLayout.LayoutControlItem","","59"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","layoutControlItem1","DevExpress.XtraLayout.LayoutControlItem","","60"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","SEQ","DevExpress.XtraLayout.LayoutControlItem","","61"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","layoutControlItem7","DevExpress.XtraLayout.LayoutControlItem","","62"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","emptySpaceItem10","DevExpress.XtraLayout.EmptySpaceItem","","63"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","layoutControlItem8","DevExpress.XtraLayout.LayoutControlItem","","64"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","layoutControlItem3","DevExpress.XtraLayout.LayoutControlItem","","65"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","emptySpaceItem9","DevExpress.XtraLayout.EmptySpaceItem","","66"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","layoutControlItem9","DevExpress.XtraLayout.LayoutControlItem","","67"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","emptySpaceItem3","DevExpress.XtraLayout.EmptySpaceItem","","68"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","69"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","emptySpaceItem7","DevExpress.XtraLayout.EmptySpaceItem","","70"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","lbchkAll","DevExpress.XtraLayout.LayoutControlItem","","71"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","emptySpaceItem2","DevExpress.XtraLayout.EmptySpaceItem","","72"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","layoutControlItem6","DevExpress.XtraLayout.LayoutControlItem","","73"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","layoutControlItem5","DevExpress.XtraLayout.LayoutControlItem","","74"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","layoutControlItem4","DevExpress.XtraLayout.LayoutControlItem","","75"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","lblBucket","DevExpress.XtraLayout.LayoutControlItem","","76"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","emptySpaceItem6","DevExpress.XtraLayout.EmptySpaceItem","","77"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","spdMain","FarPoint.Win.Spread.FpSpread","splitContainer1.Panel1","78"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","79"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","spdLine","FarPoint.Win.Spread.FpSpread","splitContainer1.Panel2","80"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","spdLine_Sheet1","FarPoint.Win.Spread.SheetView","","81"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","splitContainer1","System.Windows.Forms.SplitContainer","this","82"
```

### FILE props.csv (113 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","152","usrButton1","Size","new System.Drawing.Size(75, 23)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","161","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","164","usrConditionPanel1","Size","new System.Drawing.Size(1192, 97)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","166","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","188","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","193","usrLayoutControl2","Size","new System.Drawing.Size(1192, 97)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","195","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","236","dCalendar","Size","new System.Drawing.Size(210, 22)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","276","chkAll","Size","new System.Drawing.Size(47, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","279","chkAll","Text","""ALL"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","311","btnCal","Size","new System.Drawing.Size(30, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","314","btnCal","Text","""Calculate"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","351","cboOperationGroup","Size","new System.Drawing.Size(58, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","387","cboDivision","Size","new System.Drawing.Size(117, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","423","cboPlanSeq","Size","new System.Drawing.Size(203, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","459","cboPlanDate","Size","new System.Drawing.Size(105, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","495","cboPlanType","Size","new System.Drawing.Size(96, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","502","chkSum","Checked","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","530","chkSum","Size","new System.Drawing.Size(68, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","533","chkSum","Text","""Sum"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","565","btnMeasure","Size","new System.Drawing.Size(39, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","601","btnItemId","Size","new System.Drawing.Size(39, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","639","clbPlantSite","Size","new System.Drawing.Size(111, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","676","txtItemId","Size","new System.Drawing.Size(100, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","712","cboBucketType","Size","new System.Drawing.Size(149, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","748","cboElectrode","Size","new System.Drawing.Size(179, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","759","txtNickName","Size","new System.Drawing.Size(143, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","766","txtModelId","Size","new System.Drawing.Size(199, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","800","layoutControlGroup2","Size","new System.Drawing.Size(1192, 98)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","805","lblItemId","Control","this.txtItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","810","lblItemId","Size","new System.Drawing.Size(163, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","811","lblItemId","Text","""Material"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","818","layoutControlItem2","Control","this.btnItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","823","layoutControlItem2","Size","new System.Drawing.Size(43, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","830","layoutControlItem10","Control","this.btnMeasure"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","835","layoutControlItem10","Size","new System.Drawing.Size(43, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","842","PlanType","Control","this.cboPlanType"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","846","PlanType","Size","new System.Drawing.Size(163, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","848","PlanType","Text","""Plan-type*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","855","PlanDate","Control","this.cboPlanDate"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","859","PlanDate","Size","new System.Drawing.Size(172, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","861","PlanDate","Text","""Plan-date*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","868","Division","Control","this.cboDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","871","Division","Size","new System.Drawing.Size(172, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","872","Division","Text","""Division*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","879","layoutControlItem1","Control","this.cboOperationGroup"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","882","layoutControlItem1","Size","new System.Drawing.Size(163, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","883","layoutControlItem1","Text","""Operation Group*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","888","SEQ","Control","this.cboPlanSeq"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","892","SEQ","Size","new System.Drawing.Size(240, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","894","SEQ","Text","""Seq*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","901","layoutControlItem7","Control","this.clbPlantSite"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","905","layoutControlItem7","Size","new System.Drawing.Size(172, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","907","layoutControlItem7","Text","""Plant Site"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","917","emptySpaceItem10","Size","new System.Drawing.Size(185, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","922","layoutControlItem8","Control","this.chkSum"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","927","layoutControlItem8","Size","new System.Drawing.Size(72, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","934","layoutControlItem3","Control","this.btnCal"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","939","layoutControlItem3","Size","new System.Drawing.Size(34, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","949","emptySpaceItem9","Size","new System.Drawing.Size(43, 30)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","954","layoutControlItem9","Control","this.cboElectrode"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","958","layoutControlItem9","Size","new System.Drawing.Size(240, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","959","layoutControlItem9","Text","""Electrode"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","969","emptySpaceItem3","Size","new System.Drawing.Size(43, 19)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","977","emptySpaceItem1","Size","new System.Drawing.Size(301, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","985","emptySpaceItem7","Size","new System.Drawing.Size(179, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","990","lbchkAll","Control","this.chkAll"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","995","lbchkAll","Size","new System.Drawing.Size(51, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","997","lbchkAll","Text","""All"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","1006","emptySpaceItem2","Size","new System.Drawing.Size(109, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","1012","layoutControlItem6","Control","this.dCalendar"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","1017","layoutControlItem6","Size","new System.Drawing.Size(260, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","1019","layoutControlItem6","Text","""Period*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","1026","layoutControlItem5","Control","this.txtModelId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","1031","layoutControlItem5","Size","new System.Drawing.Size(240, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","1033","layoutControlItem5","Text","""Model"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","1040","layoutControlItem4","Control","this.txtNickName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","1045","layoutControlItem4","Size","new System.Drawing.Size(209, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","1047","layoutControlItem4","Text","""Nick Name"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","1054","lblBucket","Control","this.cboBucketType"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","1061","lblBucket","Size","new System.Drawing.Size(209, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","1063","lblBucket","Text","""Bucket"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","1074","emptySpaceItem6","Size","new System.Drawing.Size(10, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","1081","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","1086","spdMain","Size","new System.Drawing.Size(1192, 331)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","1132","spdLine","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","1137","spdLine","Size","new System.Drawing.Size(1192, 217)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","1147","splitContainer1","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","1150","splitContainer1","Orientation","System.Windows.Forms.Orientation.Horizontal"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","1160","splitContainer1","Size","new System.Drawing.Size(1192, 552)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","1161","splitContainer1","SplitterDistance","331"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","1173","this","Text","""Production Plan"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","DefineProperty","198","chkSum","Checked","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitSpread","349","spdInfo.ActiveSheet.Columns[siMain.GetColumnIndex(""ORIGIN_DIVISION_ID"")]","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitSpread","350","spdInfo.ActiveSheet.Columns[siMain.GetColumnIndex(""ELECTRODE_TYPE"")]","Visible","false"
"cu
… (truncated, 3759 chars more — 전체는 Fact Pack CSV 참조)
```

### FILE grid_effective.csv (38 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"Line","META+코드연결","DIVISION_ID","Div","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Line","META+코드연결","DIVISION_NAME","Div","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Line","META+코드연결","ELECTRODE_TYPE","Electrode Type","META","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?"
"Line","META+코드연결","ITEM_ID","Material","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Line","META+코드연결","LINE_ID","Line","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Line","META+코드연결","LINE_NAME","Line","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Line","META+코드연결","MEASURE","Measure","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Line","META+코드연결","MEASURE_NAME","Measure","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Line","META+코드연결","MODEL_ID","Model","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Line","META+코드연결","NICK_NAME","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Line","META+코드연결","OPERATION_GROUP","Operation Group","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Line","META+코드연결","OPERATION_GROUP_NAME","Operation Group","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Line","META+코드연결","OPERATION_ID","Operation","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Line","META+코드연결","ORIGIN_DIVISION_ID","Origin Div","META","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?"
"Line","META+코드연결","PLAN_SEQ","PLAN_SEQ","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Line","META+코드연결","PLAN_START_YYYYMMDD","PLAN_START_YYYYMMDD","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Line","META+코드연결","PLAN_TYPE","PLAN_TYPE","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Line","META+코드연결","SCM_SITE_DESCRIPTION","Plant Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Line","META+코드연결","SCM_SITE_ID","Plant Site Id","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Model","META+코드연결","DIVISION_ID","Div","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Model","META+코드연결","DIVISION_NAME","Div","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Model","META+코드연결","ELECTRODE_TYPE","Electrode Type","META","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?"
"Model","META+코드연결","FROM_YYYYMMDD","FROM_YYYYMMDD","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Model","META+코드연결","ITEM_ID","Material","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Model","META+코드연결","KEY_IDX","KEY_IDX","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Model","META+코드연결","MEASURE_NAME","Measure","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Model","META+코드연결","MODEL_ID","Model","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Model","META+코드연결","NICK_NAME","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Model","META+코드연결","OPERATION_GROUP","Operation Group","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Model","META+코드연결","OPERATION_GROUP_NAME","Operation Group","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Model","META+코드연결","OPERATION_ID","OPERATION_ID","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Model","META+코드연결","ORIGIN_DIVISION_ID","Origin Div","META","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?"
"Model","META+코드연결","PLAN_SEQ","PLAN_SEQ","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Model","META+코드연결","PLAN_START_YYYYMMDD","PLAN_START_YYYYMMDD","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Model","META+코드연결","PLAN_TYPE","PLAN_TYPE","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Model","META+코드연결","SCM_SITE_DESCRIPTION","Plant Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Model","META+코드연결","SCM_SITE_ID","Plant Site Id","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Model","META+코드연결","TO_YYYYMMDD","TO_YYYYMMDD","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
```

### FILE grid_code.csv (59 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","DefineProperty","199","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, 0)}","","","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","CreateSpread","259","Model","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Model ¦ Model ¦ 3 ¦ 1 ¦ 35","","","spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 3 ¦ 1 ¦ 35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","CreateSpread","260","0","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ 0","","","spdMain.Name ¦ 0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","CreateSpread","262","Line","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Line ¦ Line ¦ 3 ¦ 1 ¦ 35","","","spdLine ¦ SpdSheet.shtLine ¦ SpdSheet.shtLine ¦ 3 ¦ 1 ¦ 35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","CreateSpread","263","0","SHEET","GetSheetInfo","EXPR","","","","{?spdLine.Name} ¦ 0","","","spdLine.Name ¦ 0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","CreateSpread","266","0","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitSpread","323","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:spdInfo} ¦ 3","siObj,iColumnHeaderRowCount","if(spdInfo.SheetName == ""Model"")","spdInfo ¦ 3"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitSpread","340","","LOCAL_METHOD","local:InitSpreadDateColumn","EXPR","","","","{p:spdInfo} ¦ {?spdInfo.GetMaxColumnIndex()}1","","if(spdInfo.SheetName == ""Model"")","spdInfo ¦ nIdxDataMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitSpread","342","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, 0)}","","if(spdInfo.SheetName == ""Model"")","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitSpread","349","","OVERRIDE","set:Visible","EXPR","","","ORIGIN_DIVISION_ID","{?false}","Visible","if(spdInfo.SheetName == ""Model"") ⟫ if(!this._isEE)","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitSpread","350","","OVERRIDE","set:Visible","EXPR","","","ELECTRODE_TYPE","{?false}","Visible","if(spdInfo.SheetName == ""Model"") ⟫ if(!this._isEE)","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitSpread","354","","OVERRIDE","set:Visible","EXPR","","","ORIGIN_DIVISION_ID","{?true}","Visible","if(spdInfo.SheetName == ""Model"") ⟫ else!(!this._isEE)","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitSpread","355","","OVERRIDE","set:Visible","EXPR","","","ELECTRODE_TYPE","{?true}","Visible","if(spdInfo.SheetName == ""Model"") ⟫ else!(!this._isEE)","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitSpread","399","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:spdInfo} ¦ 3","siObj,iColumnHeaderRowCount","if(spdInfo.SheetName == ""Line"")","spdInfo ¦ 3"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitSpread","404","","LOCAL_METHOD","local:InitSpreadDateColumn","EXPR","","","","{p:spdInfo} ¦ {?spdInfo.GetMaxColumnIndex()}1","","if(spdInfo.SheetName == ""Line"")","spdInfo ¦ nIdxDataLine"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitSpread","406","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdLine.Name, 0)} || {?GetSheetInfo(spdLine.Name, fps.ActiveSheetIndex)}","","if(spdInfo.SheetName == ""Line"")","siLine"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitSpread","414","","OVERRIDE","set:Visible","EXPR","","","ORIGIN_DIVISION_ID","{?false}","Visible","if(spdInfo.SheetName == ""Line"") ⟫ if(!this._isEE)","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitSpread","415","","OVERRIDE","set:Visible","EXPR","","","ELECTRODE_TYPE","{?false}","Visible","if(spdInfo.SheetName == ""Line"") ⟫ if(!this._isEE)","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitSpread","419","","OVERRIDE","set:Visible","EXPR","","","ORIGIN_DIVISION_ID","{?true}","Visible","if(spdInfo.SheetName == ""Line"") ⟫ else!(!this._isEE)","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitSpread","420","","OVERRIDE","set:Visible","EXPR","","","ELECTRODE_TYPE","{?true}","Visible","if(spdInfo.SheetName == ""Line"") ⟫ else!(!this._isEE)","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitSpreadDateColumn","462","","COLUMN","AddTextColumn","DB_DRIVEN","{?dr[DefColumns.COLUMN_LABEL_NAME]}","{?dr[DefColumns.COLUMN_NAME]}","","{?dr[DefColumns.COLUMN_LABEL_NAME]} ¦ {?dr[DefColumns.COLUMN_NAME]} ¦ {?FPMerge.None} ¦ 0 ¦ {?false}","sHeaderText,sFieldName,merge,fWidth,bVisible","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sColumnName.IndexOf(""B_"") > 0)","sColumnLabelname ¦ sColumnName ¦ FPMerge.None ¦ 0 ¦ false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitSpreadDateColumn","466","","COLUMN","AddNumColumn","DB_DRIVEN","{?dr[DefColumns.COLUMN_LABEL_NAME]}","{?dr[DefColumns.COLUMN_NAME]}","","{?dr[DefColumns.COLUMN_LABEL_NAME]} ¦ {?dr[DefColumns.COLUMN_NAME]} ¦ {?FPMerge.None} ¦ 70 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sColumnName.IndexOf(""B_"") > 0)","sColumnLabelname ¦ sColumnName ¦ FPMerge.None ¦ 70 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitSpreadDateColumn","470","","OVERRIDE","set:ForeColor","EXPR","","","","{?sDayCode == ""SAT""? Color.Blue : Color.Red}","ForeColor","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sColumnName.IndexOf(""B_"") > 0) ⟫ if(sDayCode == ""SAT""|| sDayCode == ""SUN"")","sDayCode == DefColumnsLabel.Saturday ? Color.Blue : Color.Re…"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitSpreadDateColumn","477","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","0 ¦ {p:nIdxData} || {?iLargeStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefColumns.LARGE_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sLargeSpanName != sLargeLabelName)","0 ¦ iLargeStartCol ¦ 1 ¦ iLargeSpanCnt ¦ 20 ¦ sLargeSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitSpreadDateColumn","478","","OTHER","ColumnHeaderSpan","EXPR","","","","1 ¦ {p:nIdxData} || {?iLargeStartCol}0 ¦ 2 ¦ 1 ¦ 20 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sLargeSpanName != sLargeLabelName)","1 ¦ iLargeStartCol ¦ 2 ¦ 1 ¦ 20 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitSpreadDateColumn","483","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","1 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefColumns.SMALL_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sLargeSpanName != sLargeLabelName)","1 ¦ iSmallStartCol ¦ 1 ¦ iSmallSpanCnt ¦ 20 ¦ sSmallSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitSpreadDateColumn","484","","OTHER","ColumnHeaderSpan","EXPR","","","","2 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 1 ¦ 30 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sLargeSpanName != sLargeLabelName)","2 ¦ iSmallStartCol ¦ 1 ¦ 1 ¦ 30 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitSpreadDateColumn","492","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","1 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefColumns.SMALL_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sLargeSpanName != sLargeLabelName) ⟫ if(sSmallSpanName != sSmallLabelName)","1 ¦ iSmallStartCol ¦ 1 ¦ iSmallSpanCnt ¦ 20 ¦ sSmallSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitSpreadDateColumn","493","","OTHER","ColumnHeaderSpan","EXPR","","","","2 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 1 ¦ 20 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sLargeSpanName != sLargeLabelName) ⟫ if(sSmallSpanName != sSmallLabelName)","2 ¦ iSmallStartCol ¦ 1 ¦ 1 ¦ 20 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitSpreadDateColumn","503","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","1 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefColumns.SMALL_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ iSmallStartCol ¦ 1 ¦ iSmallSpanCnt ¦ 20 ¦ sSmallSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitSpreadDateColumn","504","","OTHER","ColumnHeaderSpan","EXPR","","","","2 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 1 ¦ 20 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","2 ¦ iSmallStartCol ¦ 1 ¦ 1 ¦ 20 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitSpreadDateColumn","505","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","0 ¦ {p:nIdxData} || {?iLargeStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefColumns.LARGE_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","0 ¦ iLargeStartCol ¦ 1 ¦ iLargeSpanCnt ¦ 20 ¦ sLargeSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","InitSpreadDateColumn","506","","OTHER","ColumnHeaderSpan","EXPR","","","","1 ¦ {p:nIdxData} || {?iLargeStartCol}0 ¦ 2 ¦ 1 ¦ 20 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ iLargeStartCol ¦ 2 ¦ 1 ¦ 20 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","EditButton","647","","SHEET","GetSheetInfo","EXPR","","","","{?spdLine.Name} ¦ {?fps.ActiveSheetIndex}","","if(fps != null) ⟫ if(fps.Name == ""spdLine"")","spdLine.Name ¦ fps.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","cboBucketType_SelectedIndexChanged","838","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, 0)}","","if(fps != null) ⟫ if(fps.Name == ""spdMain"") ⟫ if(chkAll.Checked) ⟫ if(siMain != null)","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","cboBucketType_SelectedIndexChanged","848","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdLine.Name, 0)} || {?GetSheetInfo(spdLine.Name, fps.ActiveSheetIndex)}","","if(fps != null) ⟫ else!(fps.Name == ""spdMain"") ⟫ if(fps.Name == ""spdLine"")","siLine"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","cboBucketType_SelectedIndexChanged","855","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, 0)}","","else!(fps != null)","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","cboBucketType_SelectedIndexChanged","856","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdLine.Name, 0)} || {?GetSheetInfo(spdLine.Name, fps.ActiveSheetIndex)}","","else!(fps != null)","siLine"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","chkSum_CheckedChanged","907","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, 0)}","","if(fps != null) ⟫ if(fps.Name == ""spdMain"")","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","chkSum_CheckedChanged","911","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdLine.Name, 0)} || {?GetSheetInfo(spdLine.Name, fps.ActiveSheetIndex)}","","if(fps != null) ⟫ else!(fps.Name == ""spdMain"") ⟫ if(fps.Name == ""spdLine"")","siLine"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","chkSum_CheckedChanged","917","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, 0)}","","else!(fps != null)","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","chkSum_CheckedChanged","918","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdLine.Name, 0)} || {?GetSheetInfo(spdLine.Name, fps.ActiveSheetIndex)}","","else!(fps != null)","siLine"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","SetSpreadColumn","933","","OVERRIDE","set:Visible","EXPR","","","","{?true}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ if(cboBucketType.ControlValues == ""DAILY"") ⟫ if(siObj.GetColumnTag(iCol).IndexOf(""D_"") == 0 || siObj.GetColumnTag(iCol).IndexOf(""W_"") == 0)","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","SetSpreadColumn","938","","OVERRIDE","set:Visible","EXPR","","","","{?chkSum.Checked}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ if(cboBucketType.ControlValues == ""DAILY"") ⟫ if(siObj.GetColumnTag(iCol).IndexOf(""M_"") == 0 || siObj.GetColumnTag(iCol).IndexOf(""W_"") == 0)","chkSum.Checked"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","SetSpreadColumn","945","","OVERRIDE","set:Visible","EXPR","","","","{?false}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == ""DAILY"") ⟫ if(cboBucketType.ControlValues == ""WEEKLY"") ⟫ if(siObj.GetColumnTag(iCol).IndexOf(""D_"") == 0)","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","SetSpreadColumn","949","","OVERRIDE","set:Visible","EXPR","","","","{?true}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == ""DAILY"") ⟫ if(cboBucketType.ControlValues == ""WEEKLY"") ⟫ else!(siObj.GetColumnTag(iCol).IndexOf(""D_"") == 0) ⟫ if(siObj.GetColumnTag(iCol).IndexOf(""W_"") == 0)","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","SetSpreadColumn","954","","OVERRIDE","set:Visible","EXPR","","","","{?chkSum.Checked}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == ""DAILY"") ⟫ if(cboBucketType.ControlValues == ""WEEKLY"") ⟫ if(siObj.GetColumnTag(iCol).IndexOf(""M_"") == 0)","chkSum.Checked"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","SetSpreadColumn","961","","OVERRIDE","set:Visible","EXPR","","","","{?false}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == ""DAILY"") ⟫ else!(cboBucketType.ControlValues == ""WEEKLY"") ⟫ if(cboBucketType.ControlValues == ""MONTHLY"") ⟫ if(siObj.GetColumnTag(iCol).IndexOf(""D_"") == 0 || siObj.GetColumnTag(iCol).IndexOf(""W_"") == 0)","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","SetSpreadColumn","965","","OVERRIDE","set:Visible","EXPR","","","","{?true}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(cboBucketType.ControlValues == ""DAILY"") ⟫ else!(cboBucketType.ControlValues == ""WEEKLY"") ⟫ if(cboBucketType.ControlValues == ""MONTHLY"") ⟫ else!(siObj.GetColumnTag(iCol).IndexOf(""D_"") == 0 || siObj.GetColumnTag(iCol).IndexOf(""W_"") == 0) ⟫ if(siObj.GetColumnTag(iCol).IndexOf(""M_"") == 0)","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","FindData_Model","1250","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, 0)}","","if(siMain.GetMaxRowIndex() > 0)","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","FindData_Model_Parallel","1538","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, 0)}","","if(siMain.GetMaxRowIndex() > 0)","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","FindData_Line","1676","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdLine.Name, 0)} || {?GetSheetInfo(spdLine.Name, fps.ActiveSheetIndex)}","","","siLine"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","Set_FPOperationColor","2897","","SHEET","GetSheetInfo","EXPR","","","","{?spdLine.Name} ¦ {?fps.ActiveSheetIndex}","","","spdLine.Name ¦ fps.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","SetColumnModelVisible","3053","","OVERRIDE","set:Visible","EXPR","","","","{?true}","Visible","switch(pOperationGroup)case ""A""","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","SetColumnModelVisible","3056","","OVERRIDE","set:Visible","EXPR","","","","{?false}","Visible","switch(pOperationGroup)case ""P""","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","1103","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","1104","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","1105","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.Designer.cs","SCP0011_ProductionPlan","InitializeComponent","1106","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (32 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","EditButton","676","dtIsEditInfo.Rows[0]","osp_yn","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","EditButton","677","dtIsEditInfo.Rows[0]","fp_plan_period","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","EditButton","678","dtIsEditInfo.Rows[0]","offset","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","EditButton","679","dtIsEditInfo.Rows[0]","edit_start_date","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","EditButton","680","dtIsEditInfo.Rows[0]","confirm_yn","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","EditButton","681","dtIsEditInfo.Rows[0]","date_chk","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","EditButton","682","dtIsEditInfo.Rows[0]","is_editable","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","EditButton","684","dtIsEditInfo.Rows[0]","plan_start_yyyymmdd","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","EditButton","685","dtIsEditInfo.Rows[0]","plan_type","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","EditButton","686","dtIsEditInfo.Rows[0]","plan_seq","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","EditButton","696","dtPlanType.Rows[dtPlanType.Rows.Count - 1]","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","GetLastPlanVersion","1145","dsBinding.Tables[0].Rows[0]","PLAN_START_YYYYMMDD","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","GetLastPlanVersion","1146","dsBinding.Tables[0].Rows[0]","PLAN_TYPE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","GetLastPlanVersion","1147","dsBinding.Tables[0].Rows[0]","PLAN_SEQ","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","SetFormationYield1","2317","dr","measure","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","SetFormationYield","2371","dr","measure","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","CalculateSum","2474","dr","measure","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","CalculateSum","2609","dr","measure","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","SaveData_Line","2857","dtErr.Rows[0]","ERR_MESSAGE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","Set_FPOperationColor","2912","dtIsEditInfo.Rows[0]","osp_yn","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","Set_FPOperationColor","2913","dtIsEditInfo.Rows[0]","fp_plan_period","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","Set_FPOperationColor","2914","dtIsEditInfo.Rows[0]","offset","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","Set_FPOperationColor","2915","dtIsEditInfo.Rows[0]","edit_start_date","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","Set_FPOperationColor","2916","dtIsEditInfo.Rows[0]","confirm_yn","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","Set_FPOperationColor","2917","dtIsEditInfo.Rows[0]","date_chk","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","Set_FPOperationColor","2918","dtIsEditInfo.Rows[0]","is_editable","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","Set_FPOperationColor","2920","dtIsEditInfo.Rows[0]","plan_start_yyyymmdd","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","Set_FPOperationColor","2921","dtIsEditInfo.Rows[0]","plan_type","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","Set_FPOperationColor","2922","dtIsEditInfo.Rows[0]","plan_seq","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","Set_FPOperationColor","2932","dtPlanType.Rows[dtPlanType.Rows.Count - 1]","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","SetChangedPeriod","3282","dt.Rows[0]","FROM_VALUE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","SCP0011_ProductionPlan","SetChangedPeriod","3283","dt.Rows[0]","TO_VALUE","[]"
```

### FILE commented_calls.csv (1 rows)
```csv
"variant","file","line","kind","candidate","key","status"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0011_ProductionPlan\SCP0011_ProductionPlan.cs","1218","fox","SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL_tuning3","SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL_tuning3","commented:NOT_IN_FOXQUERY"
```

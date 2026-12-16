# SCP0098 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\POPUP\SCP0098_CopySelect_Popup.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.csproj | 146 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\POPUP\SCP0098_CopySelect_Popup.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.csproj | 114 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.csproj | 34 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.csproj | 4201 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.csproj | 1105 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| event:cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | 1874 | biz:CommonData.CommonDataList [code=PlantByDivisionOperation] | BIZ_MATCH |  |
| event:cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | 1883 | biz:CommonData.CommonDataList [code=DATE_WEEKLY] | BIZ_MATCH |  |
| event:cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | 1890 | biz:CommonData.CommonDataList [code=LineByOperation] | BIZ_MATCH |  |
| event:cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > GetLastRange | 3075 | SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD | MATCH | SP SCM0001_GET_SCP_DAILY_PLAN_PERIOD |
| button:FindButton | FindButton > FindData_Main | 702 | SCP.SCP0098_GET_CAPA_MobilityIT | MATCH | SP SCP0098_GET_CAPA_MobilityIT |
| button:FindButton | FindButton > FindData_Main > InitSpread > SetSpreadInit > GetSpdTitle | 3040 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| button:SaveButton | SaveButton > SaveDataFull > FindData_Main | 702 | SCP.SCP0098_GET_CAPA_MobilityIT | MATCH | SP SCP0098_GET_CAPA_MobilityIT |
| button:SaveButton | SaveButton > SaveDataFull | 2219 | SCP.SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE | MATCH | SP SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE |
| button:SaveButton | SaveButton > SaveDataFull | 2275 | SCP.SCP0098_SAVE_SCP_CAPA | MATCH | SP SCP0098_SAVE_SCP_CAPA |
| button:SaveButton | SaveButton > SaveDataFull | 2332 | SCP.SCP0098_SAVE_SCP_CAPA_WORK | MATCH | SP SCP0098_SAVE_SCP_CAPA_WORK |
| button:SaveButton | SaveButton > SaveDataFull > FindData_Main > InitSpread > SetSpreadInit > GetSpdTitle | 3040 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| event:this.btnCopyData.Click | btnCopyData_Click > FindData_Main | 702 | SCP.SCP0098_GET_CAPA_MobilityIT | MATCH | SP SCP0098_GET_CAPA_MobilityIT |
| event:this.btnCopyData.Click | btnCopyData_Click > FindData_Main > InitSpread > SetSpreadInit > GetSpdTitle | 3040 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| event:this.btnCopyData.Click | btnCopyData_Click > SCM_SYS_LOG_BATCH | 3336 | SCP.PR_SCM_SYS_LOG_BATCH | MATCH | SP PR_SCM_SYS_LOG_BATCH |
| event:this.btnCopyData.Click | btnCopyData_Click | 3762 | biz:AppService.GeneralRunProcedureCustomTable [procedure=SCP0098_COPY_MONTH_WEEK] | BIZ_MATCH |  |
| event:this.btnCopyData.Click | btnCopyData_Click | 3762 | SCP\Master\SCP0098_CAPAReprotSmall#SCP0098_COPY_MONTH_WEEK | MATCH | SP SCP0098_COPY_MONTH_WEEK |
| event:this.btnMeasure.Click | BtnMeasure_Click > InitSpread > SetSpreadInit > GetSpdTitle | 3040 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| event:this.cboBucketType.SelectedIndexChanged | cboBucketType_SelectedIndexChanged > InitSpread > SetSpreadInit > GetSpdTitle | 3040 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| event:this.Load | Form_Load > InitControls > SetChangedControl | 1874 | biz:CommonData.CommonDataList [code=PlantByDivisionOperation] | BIZ_MATCH |  |
| event:this.Load | Form_Load > InitControls > SetChangedControl | 1883 | biz:CommonData.CommonDataList [code=DATE_WEEKLY] | BIZ_MATCH |  |
| event:this.Load | Form_Load > InitControls > SetChangedControl | 1890 | biz:CommonData.CommonDataList [code=LineByOperation] | BIZ_MATCH |  |
| event:this.Load | Form_Load > CreateSpread > InitSpread > SetSpreadInit > GetSpdTitle | 3040 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| event:this.Load | Form_Load > InitControls > GetLastRange | 3075 | SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD | MATCH | SP SCM0001_GET_SCP_DAILY_PLAN_PERIOD |
| event:this.Load | Form_Load > InitControls > GetDayRange | 3095 | SCP.SCM0001_GET_SCP_DAY_PERIOD | MATCH | SP SCM0001_GET_SCP_DAY_PERIOD |
| event:this.Load | Form_Load > GetSpdTitle2 | 3363 | SCM.SCM_SYS_GET_SPREAD_TITLE | MATCH | SP SCM_SYS_GET_SPREAD_TITLE |
| unreached:(진입점 미연결) | <field:dtElectrodeType> | 52 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| unreached:(진입점 미연결) | SaveData_CAPA | 2764 | SCP.SCP0098_SAVE_SCP_CAPA | MATCH | SP SCP0098_SAVE_SCP_CAPA |
| unreached:(진입점 미연결) | SaveData_CAPA_PRODUCT_RATE | 2832 | SCP.SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE | MATCH | SP SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE |
| unreached:(진입점 미연결) | SaveData_CAPA_PRODUCT_RATE_OLD | 2900 | SCP.SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE | MATCH | SP SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE |
| unreached:(진입점 미연결) | SaveData_CAPA_WORK | 2969 | SCP.SCP0098_SAVE_SCP_CAPA_WORK | MATCH | SP SCP0098_SAVE_SCP_CAPA_WORK |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| biz:AppService.GeneralRunProcedureCustomTable [procedure=SCP0098_COPY_MONTH_WEEK] | BIZ_MATCH | 1 |  |  |  |
| biz:CommonData.CommonDataList [code=DATE_WEEKLY] | BIZ_MATCH | 1 |  |  | 코드분기 UP_FX_GetCommonDataList:REF:FN_CHAR_TO_DATE, UP_FX_GetCommonDataList:SELECT:SCP_PLAN_VERSION_V, UP_FX_GetCommonDataList:SELECT:SCM_SYS_CALENDAR_M, UP_FX_GetCommonDataList:SELECT:SCP_PLN_INTERFACE_YN, UP_FX_GetCommonDataList:REF:FN_SPLITSTRING |
| biz:CommonData.CommonDataList [code=LineByOperation] | BIZ_MATCH | 1 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_MST_LINE_SN, UP_FX_GetCommonDataList:SELECT:SCM_MST_SITE, UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, UP_FX_GetCommonDataList:REF:STRING_SPLIT |
| biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH | 1 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER, UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |
| biz:CommonData.CommonDataList [code=PlantByDivisionOperation] | BIZ_MATCH | 1 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_MST_SITE, UP_FX_GetCommonDataList:REF:STRING_SPLIT |
| SCM.SCM_SYS_GET_SPREAD_TITLE | MATCH | 1 | SP SCM_SYS_GET_SPREAD_TITLE | EXEC:SCM_SYS_GET_SPREAD_TITLE, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_MST_SHEET_COLUMNS |  |
| SCP.PR_SCM_SYS_LOG_BATCH | MATCH | 1 | SP PR_SCM_SYS_LOG_BATCH | EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:SCM_SYS_LOG_BATCH |  |
| SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD | MATCH | 1 | SP SCM0001_GET_SCP_DAILY_PLAN_PERIOD | EXEC:SCM0001_GET_SCP_DAILY_PLAN_PERIOD, SELECT:SCM_MST_DIVISION |  |
| SCP.SCM0001_GET_SCP_DAY_PERIOD | MATCH | 1 | SP SCM0001_GET_SCP_DAY_PERIOD | EXEC:SCM0001_GET_SCP_DAY_PERIOD, REF:FN_MULTY_TIME, SELECT:SCM_SYS_CALENDAR_M, REF:FN_WEEKOFDAY_DATE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:CTE_DATE |  |
| SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | 1 | SP SCP0009_GET_SHEET_CALENDAR_3SPAN | EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M |  |
| SCP.SCP0098_GET_CAPA_MobilityIT | MATCH | 1 | SP SCP0098_GET_CAPA_MobilityIT | EXEC:SCP0098_GET_CAPA_MOBILITYIT, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#TMP_SCM_ITEM_M_SN, SELECT:SCM_ITEM_M_SN, INSERT:#TMP_SCP0098_ITEM_LIST, SELECT:SCM_LINE_HIERARCHY_V_SN, REF:STRING_SPLIT, SELECT:SCM_MST_ITEM_LINE_ASSIGN_SN, SELECT:#TMP_SCM_ITEM_M_SN, INSERT:#TMP_SCP0098_ITEM_LIST_YYYYMM, SELECT:#TMP_SCP0098_ITEM_LIST, INSERT:#TMP_SCP0098_STD_LINE_DATA, INSERT:#TMP_SCP0098_STD_ITEM_DATA, REF:FN_GET_ITEM_NICKNAME, INSERT:#TARGET_MEASURES, SELECT:TARGET_MEASURES, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_MST_SHEET_MEASURE, INSERT:#TMP_SCP0098_STD_LINE_MEASURE, SELECT:#TMP_SCP0098_STD_LINE_DATA, SELECT:#TARGET_MEASURES, INSERT:#TMP_SCP0098_STD_LINE_MEASURE_DISTINCT, SELECT:#TMP_SCP0098_STD_LINE_MEASURE, INSERT:#TMP_SCP0098_STD_ITEM_MEASURE, SELECT:#TMP_SCP0098_STD_ITEM_DATA, INSERT:#TMP_PROD_READY_RATE, SELECT:SCP_MST_CAPA_WORK, INSERT:#TMP_MEASURE_CAPA_WORK, INSERT:#TMP_MEASURE_CAPA_WORK_DAILYCAPA, SELECT:#TMP_MEASURE_CAPA_WORK, INSERT:#TMP_DAILYCAPA_DAY, SELECT:SCM_SYS_CALENDAR_M, INSERT:#TMP_SCP0098_ITEM_LIST_YYYYMM_TERM, SELECT:W_ITEM_LIST, SELECT:W_YYYYMMDD, SELECT:#TMP_DAILYCAPA_DAY, SELECT:#TMP_SCP0098_ITEM_LIST_YYYYMM, INSERT:#TMP_MEASURE_CAPA, SELECT:#TMP_SCP0098_ITEM_LIST_YYYYMM_TERM, SELECT:SCP_MST_CAPA, INSERT:#TMP_MEASURE_CAPA_NOWORK, INSERT:#TMP_OEE_TERM, INSERT:#SCP_MST_CAPA_YYYYMMDD, SELECT:#TMP_MEASURE_CAPA, INSERT:#TMP_MEASURE_CAPA_WORK_NOWORK, INSERT:#TMP_MEASURE_CAPA_WORK_LOADRATE, INSERT:#TMP_MEASURE_CAPA_WORK_RAMPUP, UPDATE:#SCP_MST_CAPA_YYYYMMDD, SELECT:#SCP_MST_CAPA_YYYYMMDD, SELECT:#TMP_MEASURE_CAPA_WORK_NOWORK, SELECT:#TMP_MEASURE_CAPA_WORK_LOADRATE, SELECT:#TMP_MEASURE_CAPA_WORK_RAMPUP, SELECT:#TMP_PROD_READY_RATE, SELECT:#TMP_MEASURE_CAPA_NOWORK, UPDATE:A, SELECT:SCM_MST_FACTORY_SN, INSERT:#SCP_MST_CAPA_YYYYMMDD_CALC, INSERT:#TMP_FIELD, SELECT:#TMP_FIELD, DYNAMIC@SCP0098_GET_CAPA_MOBILITYIT |  |
| SCP.SCP0098_SAVE_SCP_CAPA | MATCH | 2 | SP SCP0098_SAVE_SCP_CAPA | EXEC:SCP0098_SAVE_SCP_CAPA, REF:SCM_ARR_SPL_CNT, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_VAL, MERGE:SCP_MST_CAPA, INSERT:SCM_SYS_LOG_BATCH |  |
| SCP.SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE | MATCH | 3 | SP SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE | EXEC:SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE, REF:SCM_ARR_SPL_CNT, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_VAL, MERGE:SCP_MST_CAPA_WORK, INSERT:SCM_SYS_LOG_BATCH |  |
| SCP.SCP0098_SAVE_SCP_CAPA_WORK | MATCH | 2 | SP SCP0098_SAVE_SCP_CAPA_WORK | EXEC:SCP0098_SAVE_SCP_CAPA_WORK, REF:SCM_ARR_SPL_CNT, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_VAL, MERGE:SCP_MST_CAPA_WORK, INSERT:SCM_SYS_LOG_BATCH |  |
| SCP\Master\SCP0098_CAPAReprotSmall#SCP0098_COPY_MONTH_WEEK | MATCH | 1 | SP SCP0098_COPY_MONTH_WEEK | EXEC:SCP0098_COPY_MONTH_WEEK, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, SELECT:SCM_SYS_CALENDAR_M, MERGE:SCP_MST_CAPA_WORK, SELECT:SCP_MST_CAPA_WORK, MERGE:SCP_MST_CAPA, SELECT:SCP_MST_CAPA, INSERT:SCM_SYS_LOG_BATCH |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| btnCopyData_Click | result.Rows[0] | result_code, err_code, err_message |
| GetDayOfWeek | row | COLUMN_NAME |
| GetDayOfWeek | dr | DAY_CODE |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| GetCheckedListValue | InitControls:241, FindData_Main:654, FindData_Main:655, FindData_Main:657, FindData_Main:660, SetChangedControl:1860, SetChangedControl:1878, GetDayRange:3091 | CString.GetCheckedListValue | CODE |
| GetSpdTitle | SetSpreadInit:265 | SpreadInfo.GetSpdTitle | COLUMN_NAME, SORT_ORDER_NO |
| SetSheetHeaderColumn | SetSpreadInit:267 | SpreadInfo.SetSheetHeaderColumn | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |
| InitSpreadDateColumn | SetSpreadInit:271 | SpreadInfo.InitSpreadDateColumn | COLUMN_LABEL_NAME, COLUMN_NAME, DAY_CODE, LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this | Load | MeasureSetForm_Load | InitializeComponent:93 |
| this | SizeChanged | MeasureSetForm_SizeChanged | InitializeComponent:94 |
| rbOpt1 | CheckedChanged | rbOpt1_Click | MeasureSetForm_Load:86 |
| rbOpt2 | CheckedChanged | rbOpt2_Click | MeasureSetForm_Load:87 |
| this.btnInput | Click | btnInput_Click | InitializeComponent:211 |
| this.btnCopyData | Click | btnCopyData_Click | InitializeComponent:250 |
| this | Load | Form_Load | .ctor:162 |
| dsdmLine | Changed | SpdMain_Changed | Form_Load:176 |
| this.spdMain | CellDoubleClick | SpdMain_CellDoubleClick | InitEvent:390 |
| this.spdMain | TopChange | SpdMain_TopChange | InitEvent:392 |
| this.spdMain | CellClick | SpdMain_CellClick | InitEvent:393 |
| this.cboBucketType | SelectedIndexChanged | cboBucketType_SelectedIndexChanged | InitEvent:395 |
| this.btnItemId | Click | btnItemId_Click | InitEvent:396 |
| cboDivision | SelectedIndexChanged | CboDivision_SelectedIndexChanged | InitEvent:398 |
| clbPlantSite | SelectedIndexChanged | ClbPlantSite_SelectedIndexChanged | InitEvent:399 |
| this.btnMeasure | Click | BtnMeasure_Click | InitEvent:400 |
| this.spdMain | ClipboardPasting | SpdMain_ClipboardPasting | InitEvent:402 |
| this.spdMain | ClipboardPasted | SpdMain_ClipboardPasted | InitEvent:403 |
| chkDetail | CheckedChanged | ChkDetail_CheckedChanged | InitEvent:405 |
| dsdmLine | Changed | SpdMain_Changed | FindData_Main:644 |
| dsdmLine | Changed | SpdMain_Changed | FindData_Main:780 |

## 6. 컨트롤 (44개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 15 | Division, layoutControlItem16, layoutControlItem19, layoutControlItem14, layoutControlItem2, layoutControlItem7, layoutControlItem4, layoutControlItem13, lblBucket, layoutControlItem1, layoutControlItem3, layoutControlItem5, layoutControlItem6, layoutControlItem8, layoutControlItem9 |
| UsrButton | 5 | usrButton1, btnInput, btnCopyData, btnItemId, btnMeasure |
| UsrCombo | 4 | cboDivision, cboBucketType, cboCategory, cboDayWeek |
| EmptySpaceItem | 4 | emptySpaceItem1, emptySpaceItem2, emptySpaceItem3, emptySpaceItem4 |
| RadioButton | 2 | rbOpt2, rbOpt1 |
| UsrCheckedList2 | 2 | clbLine, clbPlantSite |
| TextBox | 2 | txtNickName, txtInpuValue |
| Panel | 1 | panel1 |
| Label | 1 | label_msg |
| UsrConditionPanel | 1 | usrConditionPanel1 |
| UsrLayoutControl | 1 | usrLayoutControl2 |
| UsrCheckBox | 1 | chkDetail |
| UsrDateRangePicker3 | 1 | dCalendar |
| UsrTextBox | 1 | txtItemId |
| LayoutControlGroup | 1 | layoutControlGroup2 |
| FpSpread | 1 | spdMain |
| SheetView | 1 | spdMain_Sheet1 |

## 7. 확인 필요 (0건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 179 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 19 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.SCM_MST_SHEET_MEASURE | 4 | dbmeta_dbo_SCM_MST_SHEET_MEASURE.csv |
| dbo.SCM_MST_TITLESET_USER | 28 | dbmeta_dbo_SCM_MST_TITLESET_USER.csv |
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
| SCM_MST_SHEET_COLUMNS | SCP0098 | CAPA_SMALL | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 |
| SCM_MST_SHEET_MEASURE | SCP0098 | CAPA_SMALL | 4/0 | 4/0 | 4/0 | 4/0 | 4/0 | 4/0 | 4/0 | 4/0 | 4/0 | 4/0 | 4/0 | 4/0 | 4/0 | 4/0 |

실제 SP 실행 결과 대조: 14개 시트×division 비교, 차이 112건 (grid_diff.csv). 날짜 컬럼 등 SP가 생성하는 컬럼은 '메타에 없음'으로 표시됩니다.

## 11. 코드로 정의된 Grid — 구성 방식: **HYBRID: META(프레임워크) + DB루프(코드) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: CAPA_SMALL
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumn@SetSpreadInit:267
- 화면이 직접 정의한 Grid 메서드(프레임워크와 이름만 같음, 내부 코드가 위 표에 전개됨): InitSheet, InitSpreadDateColumn, SetSpreadColumn

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| SetSpreadInit |  | 279 | 표시/라벨 변경 | set:Tag | Tag = {?string.Format(GetNowMonth(), "월\r\nCapa/일(OEE 반영)")} |  |  |
| InitSpreadDateColumn |  | 336 | DB루프 | AddNumColumn | {?string.Empty} \|\| {?dr[DefColumns.COLUMN_LABEL_NAME]} | {?string.Empty} \|\| {?dr[DefColumns.COLUMN_NAME]} | foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sColumnName.IndexOf("B_") > 0) |
| InitSpreadDateColumn |  | 340 | 표시/라벨 변경 | set:ForeColor | ForeColor = {?sDayCode == "SAT"? Color.Blue : Color.Red} |  | foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sColumnName.IndexOf("B_") > 0) ⟫ if(sDayCode == "SAT"\|\| sDayCode == "SUN") |
| SetLayout |  | 3202 | 표시/라벨 변경 | VisibleColumns | 0 |  | for(iCol <= siMain.GetMaxColumnIndex()) ⟫ switch(cboBucketType.ControlValues)case "DAILY" ⟫ if(colName.IndexOf("D_") == 0) |
| SetLayout |  | 3204 | 표시/라벨 변경 | VisibleColumns | 0 |  | for(iCol <= siMain.GetMaxColumnIndex()) ⟫ switch(cboBucketType.ControlValues)case "DAILY" ⟫ if(colName.IndexOf("M_") == 0) |
| SetSpreadColumn |  | 3234 | 표시/라벨 변경 | set:Visible | Visible = {?true} |  | for(iCol <= RowCount) ⟫ switch(cboBucketType.ControlValues)case "DAILY" ⟫ if(colName.IndexOf("D_") == 0) |
| SetSpreadColumn |  | 3235 | 표시/라벨 변경 | set:CellType | CellType = {?textType} |  | for(iCol <= RowCount) ⟫ switch(cboBucketType.ControlValues)case "DAILY" ⟫ if(colName.IndexOf("D_") == 0) |
| SetSpreadColumn |  | 3236 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?CellHorizontalAlignment.Right} |  | for(iCol <= RowCount) ⟫ switch(cboBucketType.ControlValues)case "DAILY" ⟫ if(colName.IndexOf("D_") == 0) |
| SetSpreadColumn |  | 3241 | 표시/라벨 변경 | set:Visible | Visible = {?true} |  | for(iCol <= RowCount) ⟫ switch(cboBucketType.ControlValues)case "DAILY" ⟫ else!(colName.IndexOf("D_") == 0) ⟫ if(colName.IndexOf("M_") == 0) |
| SetSpreadColumn |  | 3245 | 표시/라벨 변경 | set:Visible | Visible = {?false} |  | for(iCol <= RowCount) ⟫ switch(cboBucketType.ControlValues)case "DAILY" ⟫ else!(colName.IndexOf("D_") == 0) ⟫ else!(colName.IndexOf("M_") == 0) ⟫ if(colName.IndexOf("W_") == 0) |
| SetSpreadColumn |  | 3249 | 표시/라벨 변경 | set:Visible | Visible = {?false} |  | for(iCol <= RowCount) ⟫ switch(cboBucketType.ControlValues)case "DAILY" ⟫ else!(colName.IndexOf("D_") == 0) ⟫ else!(colName.IndexOf("M_") == 0) ⟫ else!(colName.IndexOf("W_") == 0) ⟫ if(colName.IndexOf("PR_M_") == 0) |
| InitializeComponent |  | 990 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 991 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 992 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 993 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| CAPA_SMALL | META+코드연결 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (19 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","<field:dtElectrodeType>","52","derived","biz","CommonData.CommonDataList [code=LookupCommon]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.LookupCommon:Type.LookupCommon] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","FindData_Main","702","ctor","fox","SCP.SCP0098_GET_CAPA_MobilityIT","SCP.SCP0098_GET_CAPA_MobilityIT","MATCH","SP SCP0098_GET_CAPA_MobilityIT","EXEC:SCP0098_GET_CAPA_MOBILITYIT, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#TMP_SCM_ITEM_M_SN, SELECT:SCM_ITEM_M_SN, INSERT:#TMP_SCP0098_ITEM_LIST, SELECT:SCM_LINE_HIERARCHY_V_SN, REF:STRING_SPLIT, SELECT:SCM_MST_ITEM_LINE_ASSIGN_SN, SELECT:#TMP_SCM_ITEM_M_SN, INSERT:#TMP_SCP0098_ITEM_LIST_YYYYMM, SELECT:#TMP_SCP0098_ITEM_LIST, INSERT:#TMP_SCP0098_STD_LINE_DATA, INSERT:#TMP_SCP0098_STD_ITEM_DATA, REF:FN_GET_ITEM_NICKNAME, INSERT:#TARGET_MEASURES, SELECT:TARGET_MEASURES, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_MST_SHEET_MEASURE, INSERT:#TMP_SCP0098_STD_LINE_MEASURE, SELECT:#TMP_SCP0098_STD_LINE_DATA, SELECT:#TARGET_MEASURES, INSERT:#TMP_SCP0098_STD_LINE_MEASURE_DISTINCT, SELECT:#TMP_SCP0098_STD_LINE_MEASURE, INSERT:#TMP_SCP0098_STD_ITEM_MEASURE, SELECT:#TMP_SCP0098_STD_ITEM_DATA, INSERT:#TMP_PROD_READY_RATE, SELECT:SCP_MST_CAPA_WORK, INSERT:#TMP_MEASURE_CAPA_WORK, INSERT:#TMP_MEASURE_CAPA_WORK_DAILYCAPA, SELECT:#TMP_MEASURE_CAPA_WORK, INSERT:#TMP_DAILYCAPA_DAY, SELECT:SCM_SYS_CALENDAR_M, INSERT:#TMP_SCP0098_ITEM_LIST_YYYYMM_TERM, SELECT:W_ITEM_LIST, SELECT:W_YYYYMMDD, SELECT:#TMP_DAILYCAPA_DAY, SELECT:#TMP_SCP0098_ITEM_LIST_YYYYMM, INSERT:#TMP_MEASURE_CAPA, SELECT:#TMP_SCP0098_ITEM_LIST_YYYYMM_TERM, SELECT:SCP_MST_CAPA, INSERT:#TMP_MEASURE_CAPA_NOWORK, INSERT:#TMP_OEE_TERM, INSERT:#SCP_MST_CAPA_YYYYMMDD, SELECT:#TMP_MEASURE_CAPA, INSERT:#TMP_MEASURE_CAPA_WORK_NOWORK, INSERT:#TMP_MEASURE_CAPA_WORK_LOADRATE, INSERT:#TMP_MEASURE_CAPA_WORK_RAMPUP, UPDATE:#SCP_MST_CAPA_YYYYMMDD, SELECT:#SCP_MST_CAPA_YYYYMMDD, SELECT:#TMP_MEASURE_CAPA_WORK_NOWORK, SELECT:#TMP_MEASURE_CAPA_WORK_LOADRATE, SELECT:#TMP_MEASURE_CAPA_WORK_RAMPUP, SELECT:#TMP_PROD_READY_RATE, SELECT:#TMP_MEASURE_CAPA_NOWORK, UPDATE:A, SELECT:SCM_MST_FACTORY_SN, INSERT:#SCP_MST_CAPA_YYYYMMDD_CALC, INSERT:#TMP_FIELD, SELECT:#TMP_FIELD, DYNAMIC@SCP0098_GET_CAPA_MOBILITYIT","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","SetChangedControl","1874","derived","biz","CommonData.CommonDataList [code=PlantByDivisionOperation]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.PlantByDivisionOperation:Type.PlantByDivisionOperation] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","SetChangedControl","1883","derived","biz","CommonData.CommonDataList [code=DATE_WEEKLY]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.DATE_WEEKLY:Type.DATE_WEEKLY] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","SetChangedControl","1890","derived","biz","CommonData.CommonDataList [code=LineByOperation]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.LineByOperation:Type.LineByOperation] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","SaveDataFull","2219","ctor","fox","SCP.SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE","SCP.SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE","MATCH","SP SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE","EXEC:SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE, REF:SCM_ARR_SPL_CNT, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_VAL, MERGE:SCP_MST_CAPA_WORK, INSERT:SCM_SYS_LOG_BATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","SaveDataFull","2275","ctor","fox","SCP.SCP0098_SAVE_SCP_CAPA","SCP.SCP0098_SAVE_SCP_CAPA","MATCH","SP SCP0098_SAVE_SCP_CAPA","EXEC:SCP0098_SAVE_SCP_CAPA, REF:SCM_ARR_SPL_CNT, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_VAL, MERGE:SCP_MST_CAPA, INSERT:SCM_SYS_LOG_BATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","SaveDataFull","2332","ctor","fox","SCP.SCP0098_SAVE_SCP_CAPA_WORK","SCP.SCP0098_SAVE_SCP_CAPA_WORK","MATCH","SP SCP0098_SAVE_SCP_CAPA_WORK","EXEC:SCP0098_SAVE_SCP_CAPA_WORK, REF:SCM_ARR_SPL_CNT, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_VAL, MERGE:SCP_MST_CAPA_WORK, INSERT:SCM_SYS_LOG_BATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","SaveData_CAPA","2764","ctor","fox","SCP.SCP0098_SAVE_SCP_CAPA","SCP.SCP0098_SAVE_SCP_CAPA","MATCH","SP SCP0098_SAVE_SCP_CAPA","EXEC:SCP0098_SAVE_SCP_CAPA, REF:SCM_ARR_SPL_CNT, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_VAL, MERGE:SCP_MST_CAPA, INSERT:SCM_SYS_LOG_BATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","SaveData_CAPA_PRODUCT_RATE","2832","ctor","fox","SCP.SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE","SCP.SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE","MATCH","SP SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE","EXEC:SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE, REF:SCM_ARR_SPL_CNT, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_VAL, MERGE:SCP_MST_CAPA_WORK, INSERT:SCM_SYS_LOG_BATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","SaveData_CAPA_PRODUCT_RATE_OLD","2900","ctor","fox","SCP.SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE","SCP.SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE","MATCH","SP SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE","EXEC:SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE, REF:SCM_ARR_SPL_CNT, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_VAL, MERGE:SCP_MST_CAPA_WORK, INSERT:SCM_SYS_LOG_BATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","SaveData_CAPA_WORK","2969","ctor","fox","SCP.SCP0098_SAVE_SCP_CAPA_WORK","SCP.SCP0098_SAVE_SCP_CAPA_WORK","MATCH","SP SCP0098_SAVE_SCP_CAPA_WORK","EXEC:SCP0098_SAVE_SCP_CAPA_WORK, REF:SCM_ARR_SPL_CNT, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_VAL, MERGE:SCP_MST_CAPA_WORK, INSERT:SCM_SYS_LOG_BATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","GetSpdTitle","3040","ctor","fox","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","GetLastRange","3075","ctor","fox","SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD","SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD","MATCH","SP SCM0001_GET_SCP_DAILY_PLAN_PERIOD","EXEC:SCM0001_GET_SCP_DAILY_PLAN_PERIOD, SELECT:SCM_MST_DIVISION","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","GetDayRange","3095","ctor","fox","SCP.SCM0001_GET_SCP_DAY_PERIOD","SCP.SCM0001_GET_SCP_DAY_PERIOD","MATCH","SP SCM0001_GET_SCP_DAY_PERIOD","EXEC:SCM0001_GET_SCP_DAY_PERIOD, REF:FN_MULTY_TIME, SELECT:SCM_SYS_CALENDAR_M, REF:FN_WEEKOFDAY_DATE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:CTE_DATE","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","SCM_SYS_LOG_BATCH","3336","ctor","fox","SCP.PR_SCM_SYS_LOG_BATCH","SCP.PR_SCM_SYS_LOG_BATCH","MATCH","SP PR_SCM_SYS_LOG_BATCH","EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:SCM_SYS_LOG_BATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","GetSpdTitle2","3363","ctor","fox","SCM.SCM_SYS_GET_SPREAD_TITLE","SCM.SCM_SYS_GET_SPREAD_TITLE","MATCH","SP SCM_SYS_GET_SPREAD_TITLE","EXEC:SCM_SYS_GET_SPREAD_TITLE, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_MST_SHEET_COLUMNS","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","btnCopyData_Click","3762","derived","biz","AppService.GeneralRunProcedureCustomTable [procedure=SCP0098_COPY_MONTH_WEEK]","biz:AppService.GeneralRunProcedureCustomTable","BIZ_MATCH","","","DataNoSql.ExcuteProcedure > DataService.CommonRunProcedure > DataService.CommonRunProcedure2 > DataService._innerRunProcedureCustomTable",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","btnCopyData_Click","3762","derived","biz","SCP\Master\SCP0098_CAPAReprotSmall#SCP0098_COPY_MONTH_WEEK","SCP\Master\SCP0098_CAPAReprotSmall#SCP0098_COPY_MONTH_WEEK","MATCH","SP SCP0098_COPY_MONTH_WEEK","EXEC:SCP0098_COPY_MONTH_WEEK, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, SELECT:SCM_SYS_CALENDAR_M, MERGE:SCP_MST_CAPA_WORK, SELECT:SCP_MST_CAPA_WORK, MERGE:SCP_MST_CAPA, SELECT:SCP_MST_CAPA, INSERT:SCM_SYS_LOG_BATCH","DataNoSql.ExcuteProcedure > DataService.CommonRunProcedure > DataService.CommonRunProcedure2 > DataService._innerRunProcedureCustomTable",""
```

### FILE flow.csv (30 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","event","this.btnCopyData.Click","btnCopyData_Click","btnCopyData_Click","3762","biz:AppService.GeneralRunProcedureCustomTable [procedure=SCP0098_COPY_MONTH_WEEK]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","event","this.btnCopyData.Click","btnCopyData_Click","btnCopyData_Click","3762","SCP\Master\SCP0098_CAPAReprotSmall#SCP0098_COPY_MONTH_WEEK","MATCH","SP SCP0098_COPY_MONTH_WEEK","EXEC:SCP0098_COPY_MONTH_WEEK, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, SELECT:SCM_SYS_CALENDAR_M, MERGE:SCP_MST_CAPA_WORK, SELECT:SCP_MST_CAPA_WORK, MERGE:SCP_MST_CAPA, SELECT:SCP_MST_CAPA, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","event","this.btnCopyData.Click","btnCopyData_Click > SCM_SYS_LOG_BATCH","SCM_SYS_LOG_BATCH","3336","SCP.PR_SCM_SYS_LOG_BATCH","MATCH","SP PR_SCM_SYS_LOG_BATCH","EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","event","this.btnCopyData.Click","btnCopyData_Click > FindData_Main","FindData_Main","702","SCP.SCP0098_GET_CAPA_MobilityIT","MATCH","SP SCP0098_GET_CAPA_MobilityIT","EXEC:SCP0098_GET_CAPA_MOBILITYIT, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#TMP_SCM_ITEM_M_SN, SELECT:SCM_ITEM_M_SN, INSERT:#TMP_SCP0098_ITEM_LIST, SELECT:SCM_LINE_HIERARCHY_V_SN, REF:STRING_SPLIT, SELECT:SCM_MST_ITEM_LINE_ASSIGN_SN, SELECT:#TMP_SCM_ITEM_M_SN, INSERT:#TMP_SCP0098_ITEM_LIST_YYYYMM, SELECT:#TMP_SCP0098_ITEM_LIST, INSERT:#TMP_SCP0098_STD_LINE_DATA, INSERT:#TMP_SCP0098_STD_ITEM_DATA, REF:FN_GET_ITEM_NICKNAME, INSERT:#TARGET_MEASURES, SELECT:TARGET_MEASURES, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_MST_SHEET_MEASURE, INSERT:#TMP_SCP0098_STD_LINE_MEASURE, SELECT:#TMP_SCP0098_STD_LINE_DATA, SELECT:#TARGET_MEASURES, INSERT:#TMP_SCP0098_STD_LINE_MEASURE_DISTINCT, SELECT:#TMP_SCP0098_STD_LINE_MEASURE, INSERT:#TMP_SCP0098_STD_ITEM_MEASURE, SELECT:#TMP_SCP0098_STD_ITEM_DATA, INSERT:#TMP_PROD_READY_RATE, SELECT:SCP_MST_CAPA_WORK, INSERT:#TMP_MEASURE_CAPA_WORK, INSERT:#TMP_MEASURE_CAPA_WORK_DAILYCAPA, SELECT:#TMP_MEASURE_CAPA_WORK, INSERT:#TMP_DAILYCAPA_DAY, SELECT:SCM_SYS_CALENDAR_M, INSERT:#TMP_SCP0098_ITEM_LIST_YYYYMM_TERM, SELECT:W_ITEM_LIST, SELECT:W_YYYYMMDD, SELECT:#TMP_DAILYCAPA_DAY, SELECT:#TMP_SCP0098_ITEM_LIST_YYYYMM, INSERT:#TMP_MEASURE_CAPA, SELECT:#TMP_SCP0098_ITEM_LIST_YYYYMM_TERM, SELECT:SCP_MST_CAPA, INSERT:#TMP_MEASURE_CAPA_NOWORK, INSERT:#TMP_OEE_TERM, INSERT:#SCP_MST_CAPA_YYYYMMDD, SELECT:#TMP_MEASURE_CAPA, INSERT:#TMP_MEASURE_CAPA_WORK_NOWORK, INSERT:#TMP_MEASURE_CAPA_WORK_LOADRATE, INSERT:#TMP_MEASURE_CAPA_WORK_RAMPUP, UPDATE:#SCP_MST_CAPA_YYYYMMDD, SELECT:#SCP_MST_CAPA_YYYYMMDD, SELECT:#TMP_MEASURE_CAPA_WORK_NOWORK, SELECT:#TMP_MEASURE_CAPA_WORK_LOADRATE, SELECT:#TMP_MEASURE_CAPA_WORK_RAMPUP, SELECT:#TMP_PROD_READY_RATE, SELECT:#TMP_MEASURE_CAPA_NOWORK, UPDATE:A, SELECT:SCM_MST_FACTORY_SN, INSERT:#SCP_MST_CAPA_YYYYMMDD_CALC, INSERT:#TMP_FIELD, SELECT:#TMP_FIELD, DYNAMIC@SCP0098_GET_CAPA_MOBILITYIT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","event","this.btnCopyData.Click","btnCopyData_Click > FindData_Main > InitSpread > SetSpreadInit > GetSpdTitle","GetSpdTitle","3040","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","event","this.Load","Form_Load > GetSpdTitle2","GetSpdTitle2","3363","SCM.SCM_SYS_GET_SPREAD_TITLE","MATCH","SP SCM_SYS_GET_SPREAD_TITLE","EXEC:SCM_SYS_GET_SPREAD_TITLE, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_MST_SHEET_COLUMNS"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","event","this.Load","Form_Load > CreateSpread > InitSpread > SetSpreadInit > GetSpdTitle","GetSpdTitle","3040","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","event","this.Load","Form_Load > InitControls > GetLastRange","GetLastRange","3075","SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD","MATCH","SP SCM0001_GET_SCP_DAILY_PLAN_PERIOD","EXEC:SCM0001_GET_SCP_DAILY_PLAN_PERIOD, SELECT:SCM_MST_DIVISION"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","event","this.Load","Form_Load > InitControls > GetDayRange","GetDayRange","3095","SCP.SCM0001_GET_SCP_DAY_PERIOD","MATCH","SP SCM0001_GET_SCP_DAY_PERIOD","EXEC:SCM0001_GET_SCP_DAY_PERIOD, REF:FN_MULTY_TIME, SELECT:SCM_SYS_CALENDAR_M, REF:FN_WEEKOFDAY_DATE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:CTE_DATE"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","event","this.Load","Form_Load > InitControls > SetChangedControl","SetChangedControl","1890","biz:CommonData.CommonDataList [code=LineByOperation]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","event","this.Load","Form_Load > InitControls > SetChangedControl","SetChangedControl","1874","biz:CommonData.CommonDataList [code=PlantByDivisionOperation]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","event","this.Load","Form_Load > InitControls > SetChangedControl","SetChangedControl","1883","biz:CommonData.CommonDataList [code=DATE_WEEKLY]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","event","this.cboBucketType.SelectedIndexChanged","cboBucketType_SelectedIndexChanged > InitSpread > SetSpreadInit > GetSpdTitle","GetSpdTitle","3040","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","event","cboDivision.SelectedIndexChanged","CboDivision_SelectedIndexChanged > GetLastRange","GetLastRange","3075","SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD","MATCH","SP SCM0001_GET_SCP_DAILY_PLAN_PERIOD","EXEC:SCM0001_GET_SCP_DAILY_PLAN_PERIOD, SELECT:SCM_MST_DIVISION"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","event","cboDivision.SelectedIndexChanged","CboDivision_SelectedIndexChanged > SetChangedControl","SetChangedControl","1890","biz:CommonData.CommonDataList [code=LineByOperation]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","event","cboDivision.SelectedIndexChanged","CboDivision_SelectedIndexChanged > SetChangedControl","SetChangedControl","1874","biz:CommonData.CommonDataList [code=PlantByDivisionOperation]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","event","cboDivision.SelectedIndexChanged","CboDivision_SelectedIndexChanged > SetChangedControl","SetChangedControl","1883","biz:CommonData.CommonDataList [code=DATE_WEEKLY]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","event","this.btnMeasure.Click","BtnMeasure_Click > InitSpread > SetSpreadInit > GetSpdTitle","GetSpdTitle","3040","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","button","FindButton","FindButton > FindData_Main","FindData_Main","702","SCP.SCP0098_GET_CAPA_MobilityIT","MATCH","SP SCP0098_GET_CAPA_MobilityIT","EXEC:SCP0098_GET_CAPA_MOBILITYIT, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#TMP_SCM_ITEM_M_SN, SELECT:SCM_ITEM_M_SN, INSERT:#TMP_SCP0098_ITEM_LIST, SELECT:SCM_LINE_HIERARCHY_V_SN, REF:STRING_SPLIT, SELECT:SCM_MST_ITEM_LINE_ASSIGN_SN, SELECT:#TMP_SCM_ITEM_M_SN, INSERT:#TMP_SCP0098_ITEM_LIST_YYYYMM, SELECT:#TMP_SCP0098_ITEM_LIST, INSERT:#TMP_SCP0098_STD_LINE_DATA, INSERT:#TMP_SCP0098_STD_ITEM_DATA, REF:FN_GET_ITEM_NICKNAME, INSERT:#TARGET_MEASURES, SELECT:TARGET_MEASURES, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_MST_SHEET_MEASURE, INSERT:#TMP_SCP0098_STD_LINE_MEASURE, SELECT:#TMP_SCP0098_STD_LINE_DATA, SELECT:#TARGET_MEASURES, INSERT:#TMP_SCP0098_STD_LINE_MEASURE_DISTINCT, SELECT:#TMP_SCP0098_STD_LINE_MEASURE, INSERT:#TMP_SCP0098_STD_ITEM_MEASURE, SELECT:#TMP_SCP0098_STD_ITEM_DATA, INSERT:#TMP_PROD_READY_RATE, SELECT:SCP_MST_CAPA_WORK, INSERT:#TMP_MEASURE_CAPA_WORK, INSERT:#TMP_MEASURE_CAPA_WORK_DAILYCAPA, SELECT:#TMP_MEASURE_CAPA_WORK, INSERT:#TMP_DAILYCAPA_DAY, SELECT:SCM_SYS_CALENDAR_M, INSERT:#TMP_SCP0098_ITEM_LIST_YYYYMM_TERM, SELECT:W_ITEM_LIST, SELECT:W_YYYYMMDD, SELECT:#TMP_DAILYCAPA_DAY, SELECT:#TMP_SCP0098_ITEM_LIST_YYYYMM, INSERT:#TMP_MEASURE_CAPA, SELECT:#TMP_SCP0098_ITEM_LIST_YYYYMM_TERM, SELECT:SCP_MST_CAPA, INSERT:#TMP_MEASURE_CAPA_NOWORK, INSERT:#TMP_OEE_TERM, INSERT:#SCP_MST_CAPA_YYYYMMDD, SELECT:#TMP_MEASURE_CAPA, INSERT:#TMP_MEASURE_CAPA_WORK_NOWORK, INSERT:#TMP_MEASURE_CAPA_WORK_LOADRATE, INSERT:#TMP_MEASURE_CAPA_WORK_RAMPUP, UPDATE:#SCP_MST_CAPA_YYYYMMDD, SELECT:#SCP_MST_CAPA_YYYYMMDD, SELECT:#TMP_MEASURE_CAPA_WORK_NOWORK, SELECT:#TMP_MEASURE_CAPA_WORK_LOADRATE, SELECT:#TMP_MEASURE_CAPA_WORK_RAMPUP, SELECT:#TMP_PROD_READY_RATE, SELECT:#TMP_MEASURE_CAPA_NOWORK, UPDATE:A, SELECT:SCM_MST_FACTORY_SN, INSERT:#SCP_MST_CAPA_YYYYMMDD_CALC, INSERT:#TMP_FIELD, SELECT:#TMP_FIELD, DYNAMIC@SCP0098_GET_CAPA_MOBILITYIT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","button","FindButton","FindButton > FindData_Main > InitSpread > SetSpreadInit > GetSpdTitle","GetSpdTitle","3040","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","button","SaveButton","SaveButton > SaveDataFull","SaveDataFull","2219","SCP.SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE","MATCH","SP SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE","EXEC:SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE, REF:SCM_ARR_SPL_CNT, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_VAL, MERGE:SCP_MST_CAPA_WORK, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","button","SaveButton","SaveButton > SaveDataFull","SaveDataFull","2275","SCP.SCP0098_SAVE_SCP_CAPA","MATCH","SP SCP0098_SAVE_SCP_CAPA","EXEC:SCP0098_SAVE_SCP_CAPA, REF:SCM_ARR_SPL_CNT, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_VAL, MERGE:SCP_MST_CAPA, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","button","SaveButton","SaveButton > SaveDataFull","SaveDataFull","2332","SCP.SCP0098_SAVE_SCP_CAPA_WORK","MATCH","SP SCP0098_SAVE_SCP_CAPA_WORK","EXEC:SCP0098_SAVE_SCP_CAPA_WORK, REF:SCM_ARR_SPL_CNT, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_VAL, MERGE:SCP_MST_CAPA_WORK, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","button","SaveButton","SaveButton > SaveDataFull > FindData_Main","FindData_Main","702","SCP.SCP0098_GET_CAPA_MobilityIT","MATCH","SP SCP0098_GET_CAPA_MobilityIT","EXEC:SCP0098_GET_CAPA_MOBILITYIT, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#TMP_SCM_ITEM_M_SN, SELECT:SCM_ITEM_M_SN, INSERT:#TMP_SCP0098_ITEM_LIST, SELECT:SCM_LINE_HIERARCHY_V_SN, REF:STRING_SPLIT, SELECT:SCM_MST_ITEM_LINE_ASSIGN_SN, SELECT:#TMP_SCM_ITEM_M_SN, INSERT:#TMP_SCP0098_ITEM_LIST_YYYYMM, SELECT:#TMP_SCP0098_ITEM_LIST, INSERT:#TMP_SCP0098_STD_LINE_DATA, INSERT:#TMP_SCP0098_STD_ITEM_DATA, REF:FN_GET_ITEM_NICKNAME, INSERT:#TARGET_MEASURES, SELECT:TARGET_MEASURES, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_MST_SHEET_MEASURE, INSERT:#TMP_SCP0098_STD_LINE_MEASURE, SELECT:#TMP_SCP0098_STD_LINE_DATA, SELECT:#TARGET_MEASURES, INSERT:#TMP_SCP0098_STD_LINE_MEASURE_DISTINCT, SELECT:#TMP_SCP0098_STD_LINE_MEASURE, INSERT:#TMP_SCP0098_STD_ITEM_MEASURE, SELECT:#TMP_SCP0098_STD_ITEM_DATA, INSERT:#TMP_PROD_READY_RATE, SELECT:SCP_MST_CAPA_WORK, INSERT:#TMP_MEASURE_CAPA_WORK, INSERT:#TMP_MEASURE_CAPA_WORK_DAILYCAPA, SELECT:#TMP_MEASURE_CAPA_WORK, INSERT:#TMP_DAILYCAPA_DAY, SELECT:SCM_SYS_CALENDAR_M, INSERT:#TMP_SCP0098_ITEM_LIST_YYYYMM_TERM, SELECT:W_ITEM_LIST, SELECT:W_YYYYMMDD, SELECT:#TMP_DAILYCAPA_DAY, SELECT:#TMP_SCP0098_ITEM_LIST_YYYYMM, INSERT:#TMP_MEASURE_CAPA, SELECT:#TMP_SCP0098_ITEM_LIST_YYYYMM_TERM, SELECT:SCP_MST_CAPA, INSERT:#TMP_MEASURE_CAPA_NOWORK, INSERT:#TMP_OEE_TERM, INSERT:#SCP_MST_CAPA_YYYYMMDD, SELECT:#TMP_MEASURE_CAPA, INSERT:#TMP_MEASURE_CAPA_WORK_NOWORK, INSERT:#TMP_MEASURE_CAPA_WORK_LOADRATE, INSERT:#TMP_MEASURE_CAPA_WORK_RAMPUP, UPDATE:#SCP_MST_CAPA_YYYYMMDD, SELECT:#SCP_MST_CAPA_YYYYMMDD, SELECT:#TMP_MEASURE_CAPA_WORK_NOWORK, SELECT:#TMP_MEASURE_CAPA_WORK_LOADRATE, SELECT:#TMP_MEASURE_CAPA_WORK_RAMPUP, SELECT:#TMP_PROD_READY_RATE, SELECT:#TMP_MEASURE_CAPA_NOWORK, UPDATE:A, SELECT:SCM_MST_FACTORY_SN, INSERT:#SCP_MST_CAPA_YYYYMMDD_CALC, INSERT:#TMP_FIELD, SELECT:#TMP_FIELD, DYNAMIC@SCP0098_GET_CAPA_MOBILITYIT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","button","SaveButton","SaveButton > SaveDataFull > FindData_Main > InitSpread > SetSpreadInit > GetSpdTitle","GetSpdTitle","3040","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","unreached","(진입점 미연결)","SaveData_CAPA","SaveData_CAPA","2764","SCP.SCP0098_SAVE_SCP_CAPA","MATCH","SP SCP0098_SAVE_SCP_CAPA","EXEC:SCP0098_SAVE_SCP_CAPA, REF:SCM_ARR_SPL_CNT, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_VAL, MERGE:SCP_MST_CAPA, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","unreached","(진입점 미연결)","SaveData_CAPA_PRODUCT_RATE","SaveData_CAPA_PRODUCT_RATE","2832","SCP.SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE","MATCH","SP SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE","EXEC:SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE, REF:SCM_ARR_SPL_CNT, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_VAL, MERGE:SCP_MST_CAPA_WORK, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","unreached","(진입점 미연결)","SaveData_CAPA_PRODUCT_RATE_OLD","SaveData_CAPA_PRODUCT_RATE_OLD","2900","SCP.SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE","MATCH","SP SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE","EXEC:SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE, REF:SCM_ARR_SPL_CNT, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_VAL, MERGE:SCP_MST_CAPA_WORK, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","unreached","(진입점 미연결)","SaveData_CAPA_WORK","SaveData_CAPA_WORK","2969","SCP.SCP0098_SAVE_SCP_CAPA_WORK","MATCH","SP SCP0098_SAVE_SCP_CAPA_WORK","EXEC:SCP0098_SAVE_SCP_CAPA_WORK, REF:SCM_ARR_SPL_CNT, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_VAL, MERGE:SCP_MST_CAPA_WORK, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","unreached","(진입점 미연결)","<field:dtElectrodeType>","<field:dtElectrodeType>","52","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
```

### FILE events.csv (21 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\POPUP\SCP0098_CopySelect_Popup.Designer.cs","SCP0098_CopySelect_Popup","InitializeComponent","93","this","Load","MeasureSetForm_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\POPUP\SCP0098_CopySelect_Popup.Designer.cs","SCP0098_CopySelect_Popup","InitializeComponent","94","this","SizeChanged","MeasureSetForm_SizeChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\POPUP\SCP0098_CopySelect_Popup.cs","SCP0098_CopySelect_Popup","MeasureSetForm_Load","86","rbOpt1","CheckedChanged","rbOpt1_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\POPUP\SCP0098_CopySelect_Popup.cs","SCP0098_CopySelect_Popup","MeasureSetForm_Load","87","rbOpt2","CheckedChanged","rbOpt2_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","211","this.btnInput","Click","btnInput_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","250","this.btnCopyData","Click","btnCopyData_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall",".ctor","162","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","Form_Load","176","dsdmLine","Changed","SpdMain_Changed","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","InitEvent","390","this.spdMain","CellDoubleClick","SpdMain_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","InitEvent","392","this.spdMain","TopChange","SpdMain_TopChange","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","InitEvent","393","this.spdMain","CellClick","SpdMain_CellClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","InitEvent","395","this.cboBucketType","SelectedIndexChanged","cboBucketType_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","InitEvent","396","this.btnItemId","Click","btnItemId_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","InitEvent","398","cboDivision","SelectedIndexChanged","CboDivision_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","InitEvent","399","clbPlantSite","SelectedIndexChanged","ClbPlantSite_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","InitEvent","400","this.btnMeasure","Click","BtnMeasure_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","InitEvent","402","this.spdMain","ClipboardPasting","SpdMain_ClipboardPasting","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","InitEvent","403","this.spdMain","ClipboardPasted","SpdMain_ClipboardPasted","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","InitEvent","405","chkDetail","CheckedChanged","ChkDetail_CheckedChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","FindData_Main","644","dsdmLine","Changed","SpdMain_Changed","-="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","FindData_Main","780","dsdmLine","Changed","SpdMain_Changed","+="
```

### FILE controls.csv (44 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\POPUP\SCP0098_CopySelect_Popup.Designer.cs","SCP0098_CopySelect_Popup","panel1","System.Windows.Forms.Panel","this","32"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\POPUP\SCP0098_CopySelect_Popup.Designer.cs","SCP0098_CopySelect_Popup","rbOpt2","System.Windows.Forms.RadioButton","panel1","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\POPUP\SCP0098_CopySelect_Popup.Designer.cs","SCP0098_CopySelect_Popup","rbOpt1","System.Windows.Forms.RadioButton","panel1","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\POPUP\SCP0098_CopySelect_Popup.Designer.cs","SCP0098_CopySelect_Popup","label_msg","System.Windows.Forms.Label","this","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","usrButton1","GSCM.Windows.Forms.Controls.UsrButton","","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","btnInput","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","btnCopyData","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","chkDetail","GSCM.Windows.Forms.Controls.UsrCheckBox","usrLayoutControl2","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","dCalendar","GSCM.Windows.Forms.Controls.UsrDateRangePicker3","usrLayoutControl2","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","clbLine","GSCM.Windows.Forms.Controls.UsrCheckedList2","usrLayoutControl2","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","clbPlantSite","GSCM.Windows.Forms.Controls.UsrCheckedList2","usrLayoutControl2","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","btnItemId","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","txtItemId","GSCM.Windows.Forms.Controls.UsrTextBox","usrLayoutControl2","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","cboDivision","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","cboBucketType","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","txtNickName","System.Windows.Forms.TextBox","usrLayoutControl2","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","btnMeasure","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","cboCategory","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","cboDayWeek","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","49"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","txtInpuValue","System.Windows.Forms.TextBox","usrLayoutControl2","50"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","51"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","Division","DevExpress.XtraLayout.LayoutControlItem","","52"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","53"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","layoutControlItem16","DevExpress.XtraLayout.LayoutControlItem","","54"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","layoutControlItem19","DevExpress.XtraLayout.LayoutControlItem","","55"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","layoutControlItem14","DevExpress.XtraLayout.LayoutControlItem","","56"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","emptySpaceItem2","DevExpress.XtraLayout.EmptySpaceItem","","57"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","emptySpaceItem3","DevExpress.XtraLayout.EmptySpaceItem","","58"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","layoutControlItem2","DevExpress.XtraLayout.LayoutControlItem","","59"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","layoutControlItem7","DevExpress.XtraLayout.LayoutControlItem","","60"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","layoutControlItem4","DevExpress.XtraLayout.LayoutControlItem","","61"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","layoutControlItem13","DevExpress.XtraLayout.LayoutControlItem","","62"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","lblBucket","DevExpress.XtraLayout.LayoutControlItem","","63"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","layoutControlItem1","DevExpress.XtraLayout.LayoutControlItem","","64"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","emptySpaceItem4","DevExpress.XtraLayout.EmptySpaceItem","","65"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","layoutControlItem3","DevExpress.XtraLayout.LayoutControlItem","","66"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","layoutControlItem5","DevExpress.XtraLayout.LayoutControlItem","","67"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","layoutControlItem6","DevExpress.XtraLayout.LayoutControlItem","","68"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","layoutControlItem8","DevExpress.XtraLayout.LayoutControlItem","","69"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","layoutControlItem9","DevExpress.XtraLayout.LayoutControlItem","","70"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","spdMain","FarPoint.Win.Spread.FpSpread","this","71"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","72"
```

### FILE props.csv (95 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\POPUP\SCP0098_CopySelect_Popup.Designer.cs","SCP0098_CopySelect_Popup","InitializeComponent","50","panel1","Size","new System.Drawing.Size(403, 52)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\POPUP\SCP0098_CopySelect_Popup.Designer.cs","SCP0098_CopySelect_Popup","InitializeComponent","58","rbOpt2","Size","new System.Drawing.Size(92, 16)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\POPUP\SCP0098_CopySelect_Popup.Designer.cs","SCP0098_CopySelect_Popup","InitializeComponent","60","rbOpt2","Text","""radioButton2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\POPUP\SCP0098_CopySelect_Popup.Designer.cs","SCP0098_CopySelect_Popup","InitializeComponent","68","rbOpt1","Size","new System.Drawing.Size(92, 16)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\POPUP\SCP0098_CopySelect_Popup.Designer.cs","SCP0098_CopySelect_Popup","InitializeComponent","70","rbOpt1","Text","""radioButton1"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\POPUP\SCP0098_CopySelect_Popup.Designer.cs","SCP0098_CopySelect_Popup","InitializeComponent","78","label_msg","Size","new System.Drawing.Size(394, 43)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\POPUP\SCP0098_CopySelect_Popup.Designer.cs","SCP0098_CopySelect_Popup","InitializeComponent","80","label_msg","Text","""Week : 전 주 데이터를 금 주로 복사\r\nMonth : 전 월 데이터를 금 월로 복사"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\POPUP\SCP0098_CopySelect_Popup.Designer.cs","SCP0098_CopySelect_Popup","InitializeComponent","92","this","Text","""Select Copy Type"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\POPUP\SCP0098_CopySelect_Popup.cs","SCP0098_CopySelect_Popup","SetOption","100","rbOpt1","Text","option_name"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\POPUP\SCP0098_CopySelect_Popup.cs","SCP0098_CopySelect_Popup","SetOption","102","rbOpt2","Text","option_name"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","133","usrButton1","Size","new System.Drawing.Size(75, 23)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","142","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","145","usrConditionPanel1","Size","new System.Drawing.Size(1336, 96)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","147","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","167","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","172","usrLayoutControl2","Size","new System.Drawing.Size(1336, 96)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","174","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","205","btnInput","Size","new System.Drawing.Size(96, 22)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","208","btnInput","Text","""Input"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","244","btnCopyData","Size","new System.Drawing.Size(105, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","247","btnCopyData","Text","""Copy Data"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","255","chkDetail","Checked","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","283","chkDetail","Size","new System.Drawing.Size(96, 22)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","286","chkDetail","Text","""Detail"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","288","chkDetail","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","329","dCalendar","Size","new System.Drawing.Size(210, 22)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","374","clbLine","Size","new System.Drawing.Size(186, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","416","clbPlantSite","Size","new System.Drawing.Size(186, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","454","btnItemId","Size","new System.Drawing.Size(39, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","489","txtItemId","Size","new System.Drawing.Size(189, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","525","cboDivision","Size","new System.Drawing.Size(209, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","561","cboBucketType","Size","new System.Drawing.Size(123, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","569","txtNickName","Size","new System.Drawing.Size(177, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","603","btnMeasure","Size","new System.Drawing.Size(39, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","642","cboCategory","Size","new System.Drawing.Size(209, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","678","cboDayWeek","Size","new System.Drawing.Size(186, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","687","txtInpuValue","Size","new System.Drawing.Size(188, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","716","layoutControlGroup2","Size","new System.Drawing.Size(1336, 97)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","721","Division","Control","this.cboDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","726","Division","Size","new System.Drawing.Size(290, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","728","Division","Text","""Div *"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","739","emptySpaceItem1","Size","new System.Drawing.Size(158, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","745","layoutControlItem16","Control","this.clbPlantSite"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","750","layoutControlItem16","Size","new System.Drawing.Size(277, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","752","layoutControlItem16","Text","""Plant Site"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","759","layoutControlItem19","Control","this.dCalendar"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","764","layoutControlItem19","Size","new System.Drawing.Size(290, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","766","layoutControlItem19","Text","""Period*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","773","layoutControlItem14","Control","this.btnMeasure"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","779","layoutControlItem14","Size","new System.Drawing.Size(43, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","781","layoutControlItem14","Text","""layoutControlItem10"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","793","emptySpaceItem2","Size","new System.Drawing.Size(380, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","804","emptySpaceItem3","Size","new System.Drawing.Size(271, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","810","layoutControlItem2","Control","this.txtItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","815","layoutControlItem2","Size","new System.Drawing.Size(270, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","817","layoutControlItem2","Text","""Material"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","824","layoutControlItem7","Control","this.clbLine"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","829","layoutControlItem7","Size","new System.Drawing.Size(277, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","831","layoutControlItem7","Text","""Line"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","838","layoutControlItem4","Control","this.btnItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","843","layoutControlItem4","Size","new System.Drawing.Size(43, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","852","layoutControlItem13","Control","this.txtNickName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","858","layoutControlItem13","Size","new System.Drawing.Size(278, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","860","layoutControlItem13","Text","""Nick Name"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","867","lblBucket","Control","this.cboBucketType"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","869","lblBucket","Enabled","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","874","lblBucket","Size","new System.Drawing.Size(205, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","876","lblBucket","Text","""Bucket"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","883","layoutControlItem1","Control","this.chkDetail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","888","layoutControlItem1","Size","new System.Drawing.Size(100, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","898","emptySpaceItem4","Size","new System.Drawing.Size(21, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","903","layoutControlItem3","Control","this.btnCopyData"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","906","layoutControlItem3","Size","new System.Drawing.Size(109, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","912","layoutControlItem5","Control","this.cboCategory"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","917","layoutControlItem5","Size","new System.Drawing.Size(290, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","919","layoutControlItem5","Text","""Category"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","926","layoutControlItem6","Control","this.cboDayWeek"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","931","layoutControlItem6","Size","new System.Drawing.Size(277, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","933","layoutControlItem6","Text","""Day Type"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","940","layoutControlItem8","Control","this.btnInput"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","945","layoutControlItem8","Size","new System.Drawing.Size(100, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","952","layoutControlItem9","Control","this.txtInpuValue"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","958","layoutControlItem9","Size","new System.Drawing.Size(269, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","960","layoutControlItem9","Text","""Input Value"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","968","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","973","spdMain","Size","new System.Drawing.Size(1336, 553)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","1025","this","Text","""Production Plan Line"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","Form_Load","183","cboDivision","Enabled","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","ExcelButton","547","select_popup","Text","""SELECT Excel Export Option"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","SetSpreadColumn","3234","siObj.ActiveSheet.Columns[iCol]","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","SetSpreadColumn","3241","siObj.ActiveSheet.Columns[iCol]","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","SetSpreadColumn","3245","siObj.ActiveSheet.Columns[iCol]","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","SetSpreadColumn","3249","siObj.ActiveSheet.Columns[iCol]","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","btnItemId_Click","3411","txtItemId","Text","sItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","btnCopyData_Click","3733","select_popup","Text","""Copy Type"""
```

### FILE grid_effective.csv (19 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"CAPA_SMALL","META+코드연결","COMPANY_ID","COMPANY_ID","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"CAPA_SMALL","META+코드연결","DIVISION_ID","DIVISION_ID","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"CAPA_SMALL","META+코드연결","FACTORY_ID","BLD ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CAPA_SMALL","META+코드연결","FACTORY_NAME","BLD Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CAPA_SMALL","META+코드연결","ITEM_ID","Material","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CAPA_SMALL","META+코드연결","ITEM_NAME","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CAPA_SMALL","META+코드연결","LINE_ID","Line","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CAPA_SMALL","META+코드연결","LINE_NAME","Line Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CAPA_SMALL","META+코드연결","LOAD_RATE","LOAD_RATE","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"CAPA_SMALL","META+코드연결","MEASURE_NAME","Measure","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CAPA_SMALL","META+코드연결","MEASURE_UI","Measure","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"CAPA_SMALL","META+코드연결","NICK_NAME","Nick Name","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"CAPA_SMALL","META+코드연결","NO_WORK","NO_WORK","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"CAPA_SMALL","META+코드연결","NO_WORK_CALC","NO_WORK_CALC","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"CAPA_SMALL","META+코드연결","OEE","Capa/일 (OEE 반영)","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"CAPA_SMALL","META+코드연결","OPERATION_ID","Operation ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CAPA_SMALL","META+코드연결","PLANT_ID","Plant","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CAPA_SMALL","META+코드연결","PRODUCT_READY","생산준비 (%)","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CAPA_SMALL","META+코드연결","RAMP_UP","RAMP_UP","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
```

### FILE grid_code.csv (35 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\POPUP\SCP0098_CopySelect_Popup.cs","SCP0098_CopySelect_Popup","MeasureSetForm_Load","80","","LOCAL_METHOD","local:InitSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","CreateSpread","247","CAPA_SMALL","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ CAPA_SMALL ¦ CAPA_SMALL ¦ 3 ¦ 1 ¦ 35","","","spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 3 ¦ 1 ¦ 35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","CreateSpread","248","0","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ 0","","","spdMain.Name ¦ 0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","CreateSpread","250","0","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","InitSpread","259","0","SHEET","ChangeSheet","EXPR","","","","0","","","0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","InitSpread","260","CAPA_SMALL","SHEET","ChangeActiveSheet","HARDCODED","","","","CAPA_SMALL","sSheetName","","SpdSheet.shtMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","SetSpreadInit","267","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:spdInfo} ¦ 3","siObj,iColumnHeaderRowCount","","spdInfo ¦ 3"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","SetSpreadInit","271","","LOCAL_METHOD","local:InitSpreadDateColumn","EXPR","","","","{p:spdInfo} ¦ 0 || {?spdInfo.GetMaxColumnIndex()}1 ¦ {?false}","","","spdInfo ¦ nIdxDataMain ¦ false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","SetSpreadInit","273","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, 0)} || {?GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex)}","","","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","SetSpreadInit","279","","OVERRIDE","set:Tag","EXPR","","","","{?string.Format(GetNowMonth(), ""월\r\nCapa/일(OEE 반영)"")}","Tag","","string.Format(GetNowMonth(), strOEE_Header)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","InitSpreadDateColumn","336","","COLUMN","AddNumColumn","DB_DRIVEN","{?string.Empty} || {?dr[DefColumns.COLUMN_LABEL_NAME]}","{?string.Empty} || {?dr[DefColumns.COLUMN_NAME]}","","{?string.Empty} || {?dr[DefColumns.COLUMN_LABEL_NAME]} ¦ {?string.Empty} || {?dr[DefColumns.COLUMN_NAME]} ¦ {?FPMerge.None} ¦ 75 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sColumnName.IndexOf(""B_"") > 0)","sColumnLabelname ¦ sColumnName ¦ FPMerge.None ¦ 75 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","InitSpreadDateColumn","340","","OVERRIDE","set:ForeColor","EXPR","","","","{?sDayCode == ""SAT""? Color.Blue : Color.Red}","ForeColor","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sColumnName.IndexOf(""B_"") > 0) ⟫ if(sDayCode == ""SAT""|| sDayCode == ""SUN"")","sDayCode == DefColumnsLabel.Saturday ? Color.Blue : Color.Re…"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","InitSpreadDateColumn","348","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","0 ¦ {p:nIdxData} || {?iLargeStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefColumns.LARGE_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sLargeSpanName != sLargeLabelName)","0 ¦ iLargeStartCol ¦ 1 ¦ iLargeSpanCnt ¦ 20 ¦ sLargeSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","InitSpreadDateColumn","349","","OTHER","ColumnHeaderSpan","EXPR","","","","1 ¦ {p:nIdxData} || {?iLargeStartCol}0 ¦ 2 ¦ 1 ¦ 20 ¦ Capa/일 ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sLargeSpanName != sLargeLabelName)","1 ¦ iLargeStartCol ¦ 2 ¦ 1 ¦ 20 ¦ prHeaderString ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","InitSpreadDateColumn","355","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","1 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefColumns.SMALL_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sLargeSpanName != sLargeLabelName)","1 ¦ iSmallStartCol ¦ 1 ¦ iSmallSpanCnt ¦ 20 ¦ sSmallSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","InitSpreadDateColumn","356","","OTHER","ColumnHeaderSpan","EXPR","","","","2 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 1 ¦ 30 ¦ Capa/일 ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sLargeSpanName != sLargeLabelName)","2 ¦ iSmallStartCol ¦ 1 ¦ 1 ¦ 30 ¦ prHeaderString ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","InitSpreadDateColumn","364","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","1 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefColumns.SMALL_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sLargeSpanName != sLargeLabelName) ⟫ if(sSmallSpanName != sSmallLabelName)","1 ¦ iSmallStartCol ¦ 1 ¦ iSmallSpanCnt ¦ 20 ¦ sSmallSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","InitSpreadDateColumn","365","","OTHER","ColumnHeaderSpan","EXPR","","","","2 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 1 ¦ 20 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sLargeSpanName != sLargeLabelName) ⟫ if(sSmallSpanName != sSmallLabelName)","2 ¦ iSmallStartCol ¦ 1 ¦ 1 ¦ 20 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","InitSpreadDateColumn","378","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","0 ¦ {p:nIdxData} || {?iLargeStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefColumns.LARGE_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","if(sLargeLabelName.Equals(sLargeSpanName_last))","0 ¦ iLargeStartCol ¦ 1 ¦ iLargeSpanCnt ¦ 20 ¦ sLargeSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","InitSpreadDateColumn","379","","OTHER","ColumnHeaderSpan","EXPR","","","","1 ¦ {p:nIdxData} || {?iLargeStartCol}0 ¦ 2 ¦ 1 ¦ 20 ¦ Capa/일 ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","if(sLargeLabelName.Equals(sLargeSpanName_last))","1 ¦ iLargeStartCol ¦ 2 ¦ 1 ¦ 20 ¦ prHeaderString ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","InitSpreadDateColumn","383","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","1 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefColumns.SMALL_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","if(sSmallLabelName.Equals(sSmallSpanName_last))","1 ¦ iSmallStartCol ¦ 1 ¦ iSmallSpanCnt ¦ 20 ¦ sSmallSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","EditButton","429","","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?fps.ActiveSheetIndex}","","if(fps.Name == ""spdMain"")","spdMain.Name ¦ fps.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","FindData_Main","753","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, 0)} || {?GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex)}","","if(RowCount > 0)","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","SetLayout","3202","","OVERRIDE","VisibleColumns","EXPR","","","","0 ¦ {?chkDetail.Checked}","iIndex,bVisible","for(iCol <= siMain.GetMaxColumnIndex()) ⟫ switch(cboBucketType.ControlValues)case ""DAILY"" ⟫ if(colName.IndexOf(""D_"") == 0)","iCol ¦ isDetail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","SetLayout","3204","","OVERRIDE","VisibleColumns","HARDCODED","","","","0 ¦ ?!isDetail","iIndex,bVisible","for(iCol <= siMain.GetMaxColumnIndex()) ⟫ switch(cboBucketType.ControlValues)case ""DAILY"" ⟫ if(colName.IndexOf(""M_"") == 0)","iCol ¦ !isDetail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","SetSpreadColumn","3234","","OVERRIDE","set:Visible","EXPR","","","","{?true}","Visible","for(iCol <= RowCount) ⟫ switch(cboBucketType.ControlValues)case ""DAILY"" ⟫ if(colName.IndexOf(""D_"") == 0)","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","SetSpreadColumn","3235","","OVERRIDE","set:CellType","EXPR","","","","{?textType}","CellType","for(iCol <= RowCount) ⟫ switch(cboBucketType.ControlValues)case ""DAILY"" ⟫ if(colName.IndexOf(""D_"") == 0)","textType"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","SetSpreadColumn","3236","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?CellHorizontalAlignment.Right}","HorizontalAlignment","for(iCol <= RowCount) ⟫ switch(cboBucketType.ControlValues)case ""DAILY"" ⟫ if(colName.IndexOf(""D_"") == 0)","CellHorizontalAlignment.Right"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","SetSpreadColumn","3241","","OVERRIDE","set:Visible","EXPR","","","","{?true}","Visible","for(iCol <= RowCount) ⟫ switch(cboBucketType.ControlValues)case ""DAILY"" ⟫ else!(colName.IndexOf(""D_"") == 0) ⟫ if(colName.IndexOf(""M_"") == 0)","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","SetSpreadColumn","3245","","OVERRIDE","set:Visible","EXPR","","","","{?false}","Visible","for(iCol <= RowCount) ⟫ switch(cboBucketType.ControlValues)case ""DAILY"" ⟫ else!(colName.IndexOf(""D_"") == 0) ⟫ else!(colName.IndexOf(""M_"") == 0) ⟫ if(colName.IndexOf(""W_"") == 0)","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","SetSpreadColumn","3249","","OVERRIDE","set:Visible","EXPR","","","","{?false}","Visible","for(iCol <= RowCount) ⟫ switch(cboBucketType.ControlValues)case ""DAILY"" ⟫ else!(colName.IndexOf(""D_"") == 0) ⟫ else!(colName.IndexOf(""M_"") == 0) ⟫ else!(colName.IndexOf(""W_"") == 0) ⟫ if(colName.IndexOf(""PR_M_"") == 0)","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","990","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","991","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","992","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs","SCP0098_CAPAReprotSmall","InitializeComponent","993","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (5 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","btnCopyData_Click","3766","result.Rows[0]","result_code","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","btnCopyData_Click","3773","result.Rows[0]","err_code","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","btnCopyData_Click","3775","result.Rows[0]","err_message","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","GetDayOfWeek","4134","row","COLUMN_NAME","Field"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs","SCP0098_CAPAReprotSmall","GetDayOfWeek","4135","dr","DAY_CODE","[]"
```

### FILE commented_calls.csv (0 rows)
```csv
"variant","file","line","kind","candidate","key","status"
```

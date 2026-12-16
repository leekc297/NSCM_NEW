# SCP0095 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.csproj | 34 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.csproj | 1110 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.csproj | 1000 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| button:FindButton | FindButton > FindData > FindDataMain | 763 | SCP.SCP0095_GET_GLOBAL_PSI_ELEC | MATCH | SP SCP0095_GET_GLOBAL_PSI_ELEC |
| event:this.btnMeasure.Click | btnMeasure_Click > InitSpread > InitSpread_2 > GetSpdTitle | 956 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| event:this.cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > GetDayRange | 830 | SCP.SCM0001_GET_SCP_DAY_PERIOD | MATCH | SP SCM0001_GET_SCP_DAY_PERIOD |
| event:this.Load | Form_Load > InitControls > GetBucketType | 393 | DM.DM0003_GET_BUCKET_TYPE_CODE | MATCH | SP DM0003_GET_BUCKET_TYPE_CODE |
| event:this.Load | Form_Load > InitControls > GetDayRange | 830 | SCP.SCM0001_GET_SCP_DAY_PERIOD | MATCH | SP SCM0001_GET_SCP_DAY_PERIOD |
| event:this.Load | Form_Load > CreateSpread > InitSpread > InitSpread_2 > GetSpdTitle | 956 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | SP SCP0009_GET_SHEET_CALENDAR_3SPAN |
| unreached:(진입점 미연결) | <field:dtCompanyAll> | 52 | biz:CommonData.CommonDataList [code=COMPANY_EE] | BIZ_MATCH |  |
| unreached:(진입점 미연결) | FindDataMainParallel | 799 | SCP.SCP0095_GET_GLOBAL_PSI_ELEC | MATCH | SP SCP0095_GET_GLOBAL_PSI_ELEC |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| biz:CommonData.CommonDataList [code=COMPANY_EE] | BIZ_MATCH | 1 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_MST_COMPANY_SN |
| DM.DM0003_GET_BUCKET_TYPE_CODE | MATCH | 1 | SP DM0003_GET_BUCKET_TYPE_CODE | EXEC:DM0003_GET_BUCKET_TYPE_CODE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |  |
| SCP.SCM0001_GET_SCP_DAY_PERIOD | MATCH | 1 | SP SCM0001_GET_SCP_DAY_PERIOD | EXEC:SCM0001_GET_SCP_DAY_PERIOD, REF:FN_MULTY_TIME, SELECT:SCM_SYS_CALENDAR_M, REF:FN_WEEKOFDAY_DATE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:CTE_DATE |  |
| SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | 1 | SP SCP0009_GET_SHEET_CALENDAR_3SPAN | EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M |  |
| SCP.SCP0095_GET_GLOBAL_PSI_ELEC | MATCH | 2 | SP SCP0095_GET_GLOBAL_PSI_ELEC | EXEC:SCP0095_GET_GLOBAL_PSI_ELEC, SELECT:SCM_MST_PLAN, EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:#T_SCP0095_MEASURE, REF:FN_SCM_SYS_NVL, SELECT:SCM_MST_SHEET_MEASURE, SELECT:SCM_MST_TITLESET_USER, CREATE:#T_SCP0095_ELEC_PIVOT, SELECT:SCP_RPT_ELEC_PSI, INSERT:#T_SCP0095_ELEC_RAW_ALL, SELECT:SCM_SYS_CALENDAR_M, REF:STRING_SPLIT, INSERT:#T_SCP0095_ELEC_RAW, SELECT:#T_SCP0095_ELEC_RAW_ALL, INSERT:#T_SCP0095_ELEC_DATA, SELECT:#T_SCP0095_ELEC_RAW, INSERT:#T_SCP0095_ELEC_DATA_ALL, INSERT:#T_SCP0095_ELEC_PIVOT, SELECT:#T_SCP0095_ELEC_DATA, INSERT:#T_SCP0095_ELEC_LT_RAW, SELECT:#T_SCP0095_ELEC_PIVOT, SELECT:SCP_MST_OPERATION_LT, SELECT:SCM_MST_SITE, INSERT:#T_SCP0095_ELEC_LT_RAW_ALL, SELECT:#T_SCP0095_ELEC_DATA_ALL, INSERT:#T_SCP0095_ELEC_LT_FIRST, SELECT:#T_SCP0095_ELEC_LT_RAW, SELECT:#T_SCP0095_ELEC_LT_RAW_ALL, INSERT:#T_SCP0095_ELEC_LT_ETC, UPDATE:A, SELECT:#T_SCP0095_ELEC_LT_FIRST, SELECT:#T_SCP0095_ELEC_LT_ETC, INSERT:#T_SCP0095_ELEC_DATA_SUM, INSERT:#T_SCP0095_ELEC_RAW_EOH, INSERT:#T_SCP0095_ELEC_DATA_EOH_SUB, SELECT:#T_SCP0095_ELEC_RAW_EOH, INSERT:#T_SCP0095_ELEC_DATA_EOH, SELECT:#T_SCP0095_ELEC_DATA_EOH_SUB, SELECT:#T_SCP0095_ELEC_DATA_SUM, SELECT:#T_SCP0095_ELEC_DATA_EOH, INSERT:#T_SCP0095_ELEC_PIVOT_SUM, INSERT:#T_SCP0095_EOH_RAW_EOH, INSERT:#T_SCP0095_EOH_RAW, SELECT:#T_SCP0095_EOH_RAW_EOH, SELECT:#T_SCP0095_ELEC_PIVOT_SUM, INSERT:#T_SCP0095_EOH_RAW_SUB, SELECT:#T_SCP0095_EOH_RAW, INSERT:#T_SCP0095_EOH_RAW_DATE_SUB1, SELECT:#T_SCP0095_EOH_RAW_SUB, INSERT:#T_SCP0095_EOH_RAW_DATE_SUB2, SELECT:#T_SCP0095_EOH_RAW_DATE_SUB1, INSERT:#T_SCP0095_EOH_RAW_DATE_SUB3, SELECT:#T_SCP0095_EOH_RAW_DATE_SUB2, INSERT:#T_SCP0095_EOH_RAW_DATE_SUB4, SELECT:#T_SCP0095_EOH_RAW_DATE_SUB3, UPDATE:#T_SCP0095_EOH_RAW_DATE_SUB4, INSERT:#T_SCP0095_EOH_RAW_DATE_SUB5, SELECT:#T_SCP0095_EOH_RAW_DATE_SUB4, SELECT:#T_SCP0095_EOH_RAW_DATE_SUB5, DELETE:#T_SCP0095_EOH_RAW_DATE_SUB4 |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| AfterFindDataParallel | r | COMPANY_ID, ELEC_MODEL, SORT_ORDER_NO, PSI |
| InitPlanType | r1 | CODE, NAME |
| InitPlanType | r2 | CODE, NAME |
| Set_SumValues | dsBinding.Tables[0].Columns | MEASURE |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| GetCheckedListValue | getDivision:153, getCompany:168 | CString.GetCheckedListValue | CODE |
| GetSpdTitle | InitSpread_2:417 | SpreadInfo.GetSpdTitle | COLUMN_NAME, SORT_ORDER_NO |
| SetSheetHeaderColumn | InitSpread_2:419 | SpreadInfo.SetSheetHeaderColumn | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |
| InitSpreadDateColumn | InitSpread_2:421 | SpreadInfo.InitSpreadDateColumn | COLUMN_LABEL_NAME, COLUMN_NAME, DAY_CODE, LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME |
| SetManualCondition | spdMain_CellDoubleClick:1100, spdMain_CellDoubleClick:1101, spdMain_CellDoubleClick:1102, spdMain_CellDoubleClick:1103, spdMain_CellDoubleClick:1104 | BaseForm.SetManualCondition | ControlName, ControlValue |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this | Load | Form_Load | .ctor:297 |
| this.cboDivision | SelectedIndexChanged | CboDivision_SelectedIndexChanged | InitEvent:513 |
| this.cboBucketType | SelectedIndexChanged | CboBucketType_SelectedIndexChanged | InitEvent:514 |
| this.cboPlanDate | SelectedIndexChanged | CboPlanDate_SelectedIndexChanged | InitEvent:515 |
| this.btnItem_Id | Click | btnItem_Id_Click | InitEvent:516 |
| this.chkSum | CheckedChanged | chkSum_CheckedChanged | InitEvent:517 |
| this.spdMain | TopChange | SpdMain_TopChange | InitEvent:518 |
| this.spdMain | CellDoubleClick | spdMain_CellDoubleClick | InitEvent:519 |
| this.btnMeasure | Click | btnMeasure_Click | InitEvent:520 |

## 6. 컨트롤 (38개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 10 | lblCombo1, PlanDate, layoutControlItem7, layoutControlItem4, lblItemId, layoutControlItem14, lblBucket, layoutControlItem9, layoutControlItem1, lblCombo2 |
| EmptySpaceItem | 10 | emptySpaceItem18, emptySpaceItem20, emptySpaceItem3, emptySpaceItem19, emptySpaceItem1, emptySpaceItem2, emptySpaceItem4, esiPlanType, emptySpaceItem7, emptySpaceItem5 |
| UsrCombo | 4 | cboDivision, cboBucketType, cboPlanDate, cboPlanType |
| UsrButton | 3 | usrButton1, btnItem_Id, btnMeasure |
| UsrCheckBox | 2 | usrCheckBox1, chkSum |
| UsrConditionPanel | 1 | usrConditionPanel1 |
| UsrLayoutControl | 1 | usrLayoutControl2 |
| UsrMultiLineEditor | 1 | txtItem_Id |
| UsrCheckedList | 1 | cboCompany |
| UsrDateRangePicker3 | 1 | dCalendar |
| LayoutControlGroup | 1 | layoutControlGroup2 |
| SheetView | 1 | spdMain_Sheet1 |
| FpSpread | 1 | spdMain |
| ImageList | 1 | imageList1 |

## 7. 확인 필요 (0건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 39 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 14 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.SCM_MST_SHEET_MEASURE | 10 | dbmeta_dbo_SCM_MST_SHEET_MEASURE.csv |
| dbo.SCM_MST_TITLESET_USER | 24 | dbmeta_dbo_SCM_MST_TITLESET_USER.csv |
| dbo.TB_FX_Favorite | 1 | dbmeta_dbo_TB_FX_Favorite.csv |
| dbo.TB_FX_GroupMenuAuth | 5 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| dbo.TB_FX_MenuItemInfo | 1 | dbmeta_dbo_TB_FX_MenuItemInfo.csv |
| dbo.TB_FX_ProgramInfo | 1 | dbmeta_dbo_TB_FX_ProgramInfo.csv |
| dbo.TB_FX_SearchCondition | 21 | dbmeta_dbo_TB_FX_SearchCondition.csv |

## 9. 주석/비활성 처리된 호출 (0건, 활성 집계 제외)
| 줄 | 값 | 상태 |
|---:|---|---|

## 10. Division별 Grid 정의 (메타 규칙 전개, 상세 grid_rule.csv)
규칙: DIVISION_ID 빈값=전체 / VISIBLE_FLAG·VALID_YN='Y' / USER_SELECTABLE_FLAG='N'=필수 / DEFAULT_FLAG='Y'=기본 / 그 외=선택. 셀 값은 `필수+기본/선택` 컬럼 수.

| 테이블 | 프로그램 | 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCM_MST_SHEET_COLUMNS | SCP0095 | Global PSI Elec | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 |
| SCM_MST_SHEET_MEASURE | SCP0095 | Global PSI Elec | 8/1 | 8/1 | 8/1 | 8/1 | 8/1 | 8/1 | 8/1 | 8/1 | 8/1 | 8/1 | 8/1 | 8/1 | 8/1 | 8/1 |

실제 SP 실행 결과와 매칭되는 시트가 없습니다 (grid 단계 미실행 또는 시트명 불일치).

## 11. 코드로 정의된 Grid — 구성 방식: **HYBRID: META(프레임워크) + DB루프(코드) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: Global PSI Elec
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumn@InitSpread_2:419
- 화면이 직접 정의한 Grid 메서드(프레임워크와 이름만 같음, 내부 코드가 위 표에 전개됨): SetSpreadColumn, InitSpreadDateColumn

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| InitSpreadDateColumn |  | 462 | DB루프 | AddTextColumn | {?dr[DefMain.COLUMN_LABEL_NAME]} | {?dr[DefMain.COLUMN_NAME]} | foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sColumnName.IndexOf("B_") > 0) |
| InitSpreadDateColumn |  | 467 | DB루프 | AddNumColumn | {?dr[DefMain.COLUMN_LABEL_NAME]} | {?dr[DefMain.COLUMN_NAME]} | foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sColumnName.IndexOf("B_") > 0) |
| InitSpreadDateColumn |  | 472 | 표시/라벨 변경 | set:ForeColor | ForeColor = {?sDayCode == "SAT"? Color.Blue : Color.Red} |  | foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sColumnName.IndexOf("B_") > 0) ⟫ if(sDayCode == "SAT"\|\| sDayCode == "SUN") |
| SetSpreadColumn |  | 986 | 표시/라벨 변경 | set:Visible | Visible = {?true} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ if(this._bucket_type == "DAILY") ⟫ if(siObj.GetColumnTag(iCol).IndexOf("D_") == 0 \|\| siObj.GetColumnTag(iCol).IndexOf("W_") == 0) |
| SetSpreadColumn |  | 991 | 표시/라벨 변경 | set:Visible | Visible = {?chkSum.Checked} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ if(this._bucket_type == "DAILY") ⟫ if(siObj.GetColumnTag(iCol).IndexOf("M_") == 0 \|\| siObj.GetColumnTag(iCol).IndexOf("W_") == 0) |
| SetSpreadColumn |  | 998 | 표시/라벨 변경 | set:Visible | Visible = {?false} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(this._bucket_type == "DAILY") ⟫ if(this._bucket_type == "WEEKLY") ⟫ if(siObj.GetColumnTag(iCol).IndexOf("D_") == 0) |
| SetSpreadColumn |  | 1002 | 표시/라벨 변경 | set:Visible | Visible = {?true} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(this._bucket_type == "DAILY") ⟫ if(this._bucket_type == "WEEKLY") ⟫ else!(siObj.GetColumnTag(iCol).IndexOf("D_") == 0) ⟫ if(siObj.GetColumnTag(iCol).IndexOf("W_") == 0) |
| SetSpreadColumn |  | 1007 | 표시/라벨 변경 | set:Visible | Visible = {?chkSum.Checked} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(this._bucket_type == "DAILY") ⟫ if(this._bucket_type == "WEEKLY") ⟫ if(siObj.GetColumnTag(iCol).IndexOf("M_") == 0) |
| SetSpreadColumn |  | 1014 | 표시/라벨 변경 | set:Visible | Visible = {?false} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(this._bucket_type == "DAILY") ⟫ else!(this._bucket_type == "WEEKLY") ⟫ if(this._bucket_type == "MONTHLY") ⟫ if(siObj.GetColumnTag(iCol).IndexOf("D_") == 0 \|\| siObj.GetColumnTag(iCol).IndexOf("W_") == 0) |
| SetSpreadColumn |  | 1018 | 표시/라벨 변경 | set:Visible | Visible = {?true} |  | for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(this._bucket_type == "DAILY") ⟫ else!(this._bucket_type == "WEEKLY") ⟫ if(this._bucket_type == "MONTHLY") ⟫ else!(siObj.GetColumnTag(iCol).IndexOf("D_") == 0 \|\| siObj.GetColumnTag(iCol).IndexOf("W_") == 0) |
| InitializeComponent |  | 873 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 874 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 875 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 876 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Global PSI Elec | META+코드연결 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (6 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","<field:dtCompanyAll>","52","derived","biz","CommonData.CommonDataList [code=COMPANY_EE]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.COMPANY_EE:Type.COMPANY_EE] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","GetBucketType","393","ctor","fox","DM.DM0003_GET_BUCKET_TYPE_CODE","DM.DM0003_GET_BUCKET_TYPE_CODE","MATCH","SP DM0003_GET_BUCKET_TYPE_CODE","EXEC:DM0003_GET_BUCKET_TYPE_CODE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","FindDataMain","763","prop","fox","SCP.SCP0095_GET_GLOBAL_PSI_ELEC","SCP.SCP0095_GET_GLOBAL_PSI_ELEC","MATCH","SP SCP0095_GET_GLOBAL_PSI_ELEC","EXEC:SCP0095_GET_GLOBAL_PSI_ELEC, SELECT:SCM_MST_PLAN, EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:#T_SCP0095_MEASURE, REF:FN_SCM_SYS_NVL, SELECT:SCM_MST_SHEET_MEASURE, SELECT:SCM_MST_TITLESET_USER, CREATE:#T_SCP0095_ELEC_PIVOT, SELECT:SCP_RPT_ELEC_PSI, INSERT:#T_SCP0095_ELEC_RAW_ALL, SELECT:SCM_SYS_CALENDAR_M, REF:STRING_SPLIT, INSERT:#T_SCP0095_ELEC_RAW, SELECT:#T_SCP0095_ELEC_RAW_ALL, INSERT:#T_SCP0095_ELEC_DATA, SELECT:#T_SCP0095_ELEC_RAW, INSERT:#T_SCP0095_ELEC_DATA_ALL, INSERT:#T_SCP0095_ELEC_PIVOT, SELECT:#T_SCP0095_ELEC_DATA, INSERT:#T_SCP0095_ELEC_LT_RAW, SELECT:#T_SCP0095_ELEC_PIVOT, SELECT:SCP_MST_OPERATION_LT, SELECT:SCM_MST_SITE, INSERT:#T_SCP0095_ELEC_LT_RAW_ALL, SELECT:#T_SCP0095_ELEC_DATA_ALL, INSERT:#T_SCP0095_ELEC_LT_FIRST, SELECT:#T_SCP0095_ELEC_LT_RAW, SELECT:#T_SCP0095_ELEC_LT_RAW_ALL, INSERT:#T_SCP0095_ELEC_LT_ETC, UPDATE:A, SELECT:#T_SCP0095_ELEC_LT_FIRST, SELECT:#T_SCP0095_ELEC_LT_ETC, INSERT:#T_SCP0095_ELEC_DATA_SUM, INSERT:#T_SCP0095_ELEC_RAW_EOH, INSERT:#T_SCP0095_ELEC_DATA_EOH_SUB, SELECT:#T_SCP0095_ELEC_RAW_EOH, INSERT:#T_SCP0095_ELEC_DATA_EOH, SELECT:#T_SCP0095_ELEC_DATA_EOH_SUB, SELECT:#T_SCP0095_ELEC_DATA_SUM, SELECT:#T_SCP0095_ELEC_DATA_EOH, INSERT:#T_SCP0095_ELEC_PIVOT_SUM, INSERT:#T_SCP0095_EOH_RAW_EOH, INSERT:#T_SCP0095_EOH_RAW, SELECT:#T_SCP0095_EOH_RAW_EOH, SELECT:#T_SCP0095_ELEC_PIVOT_SUM, INSERT:#T_SCP0095_EOH_RAW_SUB, SELECT:#T_SCP0095_EOH_RAW, INSERT:#T_SCP0095_EOH_RAW_DATE_SUB1, SELECT:#T_SCP0095_EOH_RAW_SUB, INSERT:#T_SCP0095_EOH_RAW_DATE_SUB2, SELECT:#T_SCP0095_EOH_RAW_DATE_SUB1, INSERT:#T_SCP0095_EOH_RAW_DATE_SUB3, SELECT:#T_SCP0095_EOH_RAW_DATE_SUB2, INSERT:#T_SCP0095_EOH_RAW_DATE_SUB4, SELECT:#T_SCP0095_EOH_RAW_DATE_SUB3, UPDATE:#T_SCP0095_EOH_RAW_DATE_SUB4, INSERT:#T_SCP0095_EOH_RAW_DATE_SUB5, SELECT:#T_SCP0095_EOH_RAW_DATE_SUB4, SELECT:#T_SCP0095_EOH_RAW_DATE_SUB5, DELETE:#T_SCP0095_EOH_RAW_DATE_SUB4","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","FindDataMainParallel","799","prop","fox","SCP.SCP0095_GET_GLOBAL_PSI_ELEC","SCP.SCP0095_GET_GLOBAL_PSI_ELEC","MATCH","SP SCP0095_GET_GLOBAL_PSI_ELEC","EXEC:SCP0095_GET_GLOBAL_PSI_ELEC, SELECT:SCM_MST_PLAN, EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:#T_SCP0095_MEASURE, REF:FN_SCM_SYS_NVL, SELECT:SCM_MST_SHEET_MEASURE, SELECT:SCM_MST_TITLESET_USER, CREATE:#T_SCP0095_ELEC_PIVOT, SELECT:SCP_RPT_ELEC_PSI, INSERT:#T_SCP0095_ELEC_RAW_ALL, SELECT:SCM_SYS_CALENDAR_M, REF:STRING_SPLIT, INSERT:#T_SCP0095_ELEC_RAW, SELECT:#T_SCP0095_ELEC_RAW_ALL, INSERT:#T_SCP0095_ELEC_DATA, SELECT:#T_SCP0095_ELEC_RAW, INSERT:#T_SCP0095_ELEC_DATA_ALL, INSERT:#T_SCP0095_ELEC_PIVOT, SELECT:#T_SCP0095_ELEC_DATA, INSERT:#T_SCP0095_ELEC_LT_RAW, SELECT:#T_SCP0095_ELEC_PIVOT, SELECT:SCP_MST_OPERATION_LT, SELECT:SCM_MST_SITE, INSERT:#T_SCP0095_ELEC_LT_RAW_ALL, SELECT:#T_SCP0095_ELEC_DATA_ALL, INSERT:#T_SCP0095_ELEC_LT_FIRST, SELECT:#T_SCP0095_ELEC_LT_RAW, SELECT:#T_SCP0095_ELEC_LT_RAW_ALL, INSERT:#T_SCP0095_ELEC_LT_ETC, UPDATE:A, SELECT:#T_SCP0095_ELEC_LT_FIRST, SELECT:#T_SCP0095_ELEC_LT_ETC, INSERT:#T_SCP0095_ELEC_DATA_SUM, INSERT:#T_SCP0095_ELEC_RAW_EOH, INSERT:#T_SCP0095_ELEC_DATA_EOH_SUB, SELECT:#T_SCP0095_ELEC_RAW_EOH, INSERT:#T_SCP0095_ELEC_DATA_EOH, SELECT:#T_SCP0095_ELEC_DATA_EOH_SUB, SELECT:#T_SCP0095_ELEC_DATA_SUM, SELECT:#T_SCP0095_ELEC_DATA_EOH, INSERT:#T_SCP0095_ELEC_PIVOT_SUM, INSERT:#T_SCP0095_EOH_RAW_EOH, INSERT:#T_SCP0095_EOH_RAW, SELECT:#T_SCP0095_EOH_RAW_EOH, SELECT:#T_SCP0095_ELEC_PIVOT_SUM, INSERT:#T_SCP0095_EOH_RAW_SUB, SELECT:#T_SCP0095_EOH_RAW, INSERT:#T_SCP0095_EOH_RAW_DATE_SUB1, SELECT:#T_SCP0095_EOH_RAW_SUB, INSERT:#T_SCP0095_EOH_RAW_DATE_SUB2, SELECT:#T_SCP0095_EOH_RAW_DATE_SUB1, INSERT:#T_SCP0095_EOH_RAW_DATE_SUB3, SELECT:#T_SCP0095_EOH_RAW_DATE_SUB2, INSERT:#T_SCP0095_EOH_RAW_DATE_SUB4, SELECT:#T_SCP0095_EOH_RAW_DATE_SUB3, UPDATE:#T_SCP0095_EOH_RAW_DATE_SUB4, INSERT:#T_SCP0095_EOH_RAW_DATE_SUB5, SELECT:#T_SCP0095_EOH_RAW_DATE_SUB4, SELECT:#T_SCP0095_EOH_RAW_DATE_SUB5, DELETE:#T_SCP0095_EOH_RAW_DATE_SUB4","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","GetDayRange","830","ctor","fox","SCP.SCM0001_GET_SCP_DAY_PERIOD","SCP.SCM0001_GET_SCP_DAY_PERIOD","MATCH","SP SCM0001_GET_SCP_DAY_PERIOD","EXEC:SCM0001_GET_SCP_DAY_PERIOD, REF:FN_MULTY_TIME, SELECT:SCM_SYS_CALENDAR_M, REF:FN_WEEKOFDAY_DATE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:CTE_DATE","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","GetSpdTitle","956","ctor","fox","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M","",""
```

### FILE flow.csv (8 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","event","this.Load","Form_Load > CreateSpread > InitSpread > InitSpread_2 > GetSpdTitle","GetSpdTitle","956","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","event","this.Load","Form_Load > InitControls > GetDayRange","GetDayRange","830","SCP.SCM0001_GET_SCP_DAY_PERIOD","MATCH","SP SCM0001_GET_SCP_DAY_PERIOD","EXEC:SCM0001_GET_SCP_DAY_PERIOD, REF:FN_MULTY_TIME, SELECT:SCM_SYS_CALENDAR_M, REF:FN_WEEKOFDAY_DATE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:CTE_DATE"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","event","this.Load","Form_Load > InitControls > GetBucketType","GetBucketType","393","DM.DM0003_GET_BUCKET_TYPE_CODE","MATCH","SP DM0003_GET_BUCKET_TYPE_CODE","EXEC:DM0003_GET_BUCKET_TYPE_CODE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","event","this.cboPlanDate.SelectedIndexChanged","CboPlanDate_SelectedIndexChanged > GetDayRange","GetDayRange","830","SCP.SCM0001_GET_SCP_DAY_PERIOD","MATCH","SP SCM0001_GET_SCP_DAY_PERIOD","EXEC:SCM0001_GET_SCP_DAY_PERIOD, REF:FN_MULTY_TIME, SELECT:SCM_SYS_CALENDAR_M, REF:FN_WEEKOFDAY_DATE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:CTE_DATE"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","event","this.btnMeasure.Click","btnMeasure_Click > InitSpread > InitSpread_2 > GetSpdTitle","GetSpdTitle","956","SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN","MATCH","SP SCP0009_GET_SHEET_CALENDAR_3SPAN","EXEC:SCP0009_GET_SHEET_CALENDAR_3SPAN, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","button","FindButton","FindButton > FindData > FindDataMain","FindDataMain","763","SCP.SCP0095_GET_GLOBAL_PSI_ELEC","MATCH","SP SCP0095_GET_GLOBAL_PSI_ELEC","EXEC:SCP0095_GET_GLOBAL_PSI_ELEC, SELECT:SCM_MST_PLAN, EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:#T_SCP0095_MEASURE, REF:FN_SCM_SYS_NVL, SELECT:SCM_MST_SHEET_MEASURE, SELECT:SCM_MST_TITLESET_USER, CREATE:#T_SCP0095_ELEC_PIVOT, SELECT:SCP_RPT_ELEC_PSI, INSERT:#T_SCP0095_ELEC_RAW_ALL, SELECT:SCM_SYS_CALENDAR_M, REF:STRING_SPLIT, INSERT:#T_SCP0095_ELEC_RAW, SELECT:#T_SCP0095_ELEC_RAW_ALL, INSERT:#T_SCP0095_ELEC_DATA, SELECT:#T_SCP0095_ELEC_RAW, INSERT:#T_SCP0095_ELEC_DATA_ALL, INSERT:#T_SCP0095_ELEC_PIVOT, SELECT:#T_SCP0095_ELEC_DATA, INSERT:#T_SCP0095_ELEC_LT_RAW, SELECT:#T_SCP0095_ELEC_PIVOT, SELECT:SCP_MST_OPERATION_LT, SELECT:SCM_MST_SITE, INSERT:#T_SCP0095_ELEC_LT_RAW_ALL, SELECT:#T_SCP0095_ELEC_DATA_ALL, INSERT:#T_SCP0095_ELEC_LT_FIRST, SELECT:#T_SCP0095_ELEC_LT_RAW, SELECT:#T_SCP0095_ELEC_LT_RAW_ALL, INSERT:#T_SCP0095_ELEC_LT_ETC, UPDATE:A, SELECT:#T_SCP0095_ELEC_LT_FIRST, SELECT:#T_SCP0095_ELEC_LT_ETC, INSERT:#T_SCP0095_ELEC_DATA_SUM, INSERT:#T_SCP0095_ELEC_RAW_EOH, INSERT:#T_SCP0095_ELEC_DATA_EOH_SUB, SELECT:#T_SCP0095_ELEC_RAW_EOH, INSERT:#T_SCP0095_ELEC_DATA_EOH, SELECT:#T_SCP0095_ELEC_DATA_EOH_SUB, SELECT:#T_SCP0095_ELEC_DATA_SUM, SELECT:#T_SCP0095_ELEC_DATA_EOH, INSERT:#T_SCP0095_ELEC_PIVOT_SUM, INSERT:#T_SCP0095_EOH_RAW_EOH, INSERT:#T_SCP0095_EOH_RAW, SELECT:#T_SCP0095_EOH_RAW_EOH, SELECT:#T_SCP0095_ELEC_PIVOT_SUM, INSERT:#T_SCP0095_EOH_RAW_SUB, SELECT:#T_SCP0095_EOH_RAW, INSERT:#T_SCP0095_EOH_RAW_DATE_SUB1, SELECT:#T_SCP0095_EOH_RAW_SUB, INSERT:#T_SCP0095_EOH_RAW_DATE_SUB2, SELECT:#T_SCP0095_EOH_RAW_DATE_SUB1, INSERT:#T_SCP0095_EOH_RAW_DATE_SUB3, SELECT:#T_SCP0095_EOH_RAW_DATE_SUB2, INSERT:#T_SCP0095_EOH_RAW_DATE_SUB4, SELECT:#T_SCP0095_EOH_RAW_DATE_SUB3, UPDATE:#T_SCP0095_EOH_RAW_DATE_SUB4, INSERT:#T_SCP0095_EOH_RAW_DATE_SUB5, SELECT:#T_SCP0095_EOH_RAW_DATE_SUB4, SELECT:#T_SCP0095_EOH_RAW_DATE_SUB5, DELETE:#T_SCP0095_EOH_RAW_DATE_SUB4"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","unreached","(진입점 미연결)","FindDataMainParallel","FindDataMainParallel","799","SCP.SCP0095_GET_GLOBAL_PSI_ELEC","MATCH","SP SCP0095_GET_GLOBAL_PSI_ELEC","EXEC:SCP0095_GET_GLOBAL_PSI_ELEC, SELECT:SCM_MST_PLAN, EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:#T_SCP0095_MEASURE, REF:FN_SCM_SYS_NVL, SELECT:SCM_MST_SHEET_MEASURE, SELECT:SCM_MST_TITLESET_USER, CREATE:#T_SCP0095_ELEC_PIVOT, SELECT:SCP_RPT_ELEC_PSI, INSERT:#T_SCP0095_ELEC_RAW_ALL, SELECT:SCM_SYS_CALENDAR_M, REF:STRING_SPLIT, INSERT:#T_SCP0095_ELEC_RAW, SELECT:#T_SCP0095_ELEC_RAW_ALL, INSERT:#T_SCP0095_ELEC_DATA, SELECT:#T_SCP0095_ELEC_RAW, INSERT:#T_SCP0095_ELEC_DATA_ALL, INSERT:#T_SCP0095_ELEC_PIVOT, SELECT:#T_SCP0095_ELEC_DATA, INSERT:#T_SCP0095_ELEC_LT_RAW, SELECT:#T_SCP0095_ELEC_PIVOT, SELECT:SCP_MST_OPERATION_LT, SELECT:SCM_MST_SITE, INSERT:#T_SCP0095_ELEC_LT_RAW_ALL, SELECT:#T_SCP0095_ELEC_DATA_ALL, INSERT:#T_SCP0095_ELEC_LT_FIRST, SELECT:#T_SCP0095_ELEC_LT_RAW, SELECT:#T_SCP0095_ELEC_LT_RAW_ALL, INSERT:#T_SCP0095_ELEC_LT_ETC, UPDATE:A, SELECT:#T_SCP0095_ELEC_LT_FIRST, SELECT:#T_SCP0095_ELEC_LT_ETC, INSERT:#T_SCP0095_ELEC_DATA_SUM, INSERT:#T_SCP0095_ELEC_RAW_EOH, INSERT:#T_SCP0095_ELEC_DATA_EOH_SUB, SELECT:#T_SCP0095_ELEC_RAW_EOH, INSERT:#T_SCP0095_ELEC_DATA_EOH, SELECT:#T_SCP0095_ELEC_DATA_EOH_SUB, SELECT:#T_SCP0095_ELEC_DATA_SUM, SELECT:#T_SCP0095_ELEC_DATA_EOH, INSERT:#T_SCP0095_ELEC_PIVOT_SUM, INSERT:#T_SCP0095_EOH_RAW_EOH, INSERT:#T_SCP0095_EOH_RAW, SELECT:#T_SCP0095_EOH_RAW_EOH, SELECT:#T_SCP0095_ELEC_PIVOT_SUM, INSERT:#T_SCP0095_EOH_RAW_SUB, SELECT:#T_SCP0095_EOH_RAW, INSERT:#T_SCP0095_EOH_RAW_DATE_SUB1, SELECT:#T_SCP0095_EOH_RAW_SUB, INSERT:#T_SCP0095_EOH_RAW_DATE_SUB2, SELECT:#T_SCP0095_EOH_RAW_DATE_SUB1, INSERT:#T_SCP0095_EOH_RAW_DATE_SUB3, SELECT:#T_SCP0095_EOH_RAW_DATE_SUB2, INSERT:#T_SCP0095_EOH_RAW_DATE_SUB4, SELECT:#T_SCP0095_EOH_RAW_DATE_SUB3, UPDATE:#T_SCP0095_EOH_RAW_DATE_SUB4, INSERT:#T_SCP0095_EOH_RAW_DATE_SUB5, SELECT:#T_SCP0095_EOH_RAW_DATE_SUB4, SELECT:#T_SCP0095_EOH_RAW_DATE_SUB5, DELETE:#T_SCP0095_EOH_RAW_DATE_SUB4"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","unreached","(진입점 미연결)","<field:dtCompanyAll>","<field:dtCompanyAll>","52","biz:CommonData.CommonDataList [code=COMPANY_EE]","BIZ_MATCH","",""
```

### FILE events.csv (9 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec",".ctor","297","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","InitEvent","513","this.cboDivision","SelectedIndexChanged","CboDivision_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","InitEvent","514","this.cboBucketType","SelectedIndexChanged","CboBucketType_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","InitEvent","515","this.cboPlanDate","SelectedIndexChanged","CboPlanDate_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","InitEvent","516","this.btnItem_Id","Click","btnItem_Id_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","InitEvent","517","this.chkSum","CheckedChanged","chkSum_CheckedChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","InitEvent","518","this.spdMain","TopChange","SpdMain_TopChange","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","InitEvent","519","this.spdMain","CellDoubleClick","spdMain_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","InitEvent","520","this.btnMeasure","Click","btnMeasure_Click","+="
```

### FILE controls.csv (38 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","usrButton1","GSCM.Windows.Forms.Controls.UsrButton","","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","usrCheckBox1","GSCM.Windows.Forms.Controls.UsrCheckBox","usrConditionPanel1","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","btnItem_Id","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","txtItem_Id","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","cboDivision","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","cboBucketType","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","cboCompany","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","dCalendar","GSCM.Windows.Forms.Controls.UsrDateRangePicker3","usrLayoutControl2","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","cboPlanDate","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","chkSum","GSCM.Windows.Forms.Controls.UsrCheckBox","usrLayoutControl2","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","btnMeasure","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","cboPlanType","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","lblCombo1","DevExpress.XtraLayout.LayoutControlItem","","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","PlanDate","DevExpress.XtraLayout.LayoutControlItem","","49"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","layoutControlItem7","DevExpress.XtraLayout.LayoutControlItem","","50"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","layoutControlItem4","DevExpress.XtraLayout.LayoutControlItem","","51"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","lblItemId","DevExpress.XtraLayout.LayoutControlItem","","52"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","emptySpaceItem18","DevExpress.XtraLayout.EmptySpaceItem","","53"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","emptySpaceItem20","DevExpress.XtraLayout.EmptySpaceItem","","54"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","layoutControlItem14","DevExpress.XtraLayout.LayoutControlItem","","55"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","lblBucket","DevExpress.XtraLayout.LayoutControlItem","","56"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","emptySpaceItem3","DevExpress.XtraLayout.EmptySpaceItem","","57"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","layoutControlItem9","DevExpress.XtraLayout.LayoutControlItem","","58"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","emptySpaceItem19","DevExpress.XtraLayout.EmptySpaceItem","","59"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","60"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","emptySpaceItem2","DevExpress.XtraLayout.EmptySpaceItem","","61"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","layoutControlItem1","DevExpress.XtraLayout.LayoutControlItem","","62"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","emptySpaceItem4","DevExpress.XtraLayout.EmptySpaceItem","","63"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","esiPlanType","DevExpress.XtraLayout.EmptySpaceItem","","64"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","lblCombo2","DevExpress.XtraLayout.LayoutControlItem","","65"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","emptySpaceItem7","DevExpress.XtraLayout.EmptySpaceItem","","66"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","emptySpaceItem5","DevExpress.XtraLayout.EmptySpaceItem","","67"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","68"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","spdMain","FarPoint.Win.Spread.FpSpread","this","69"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","imageList1","System.Windows.Forms.ImageList","","70"
```

### FILE props.csv (81 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","130","usrButton1","Size","new System.Drawing.Size(75, 23)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","140","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","143","usrConditionPanel1","Size","new System.Drawing.Size(1129, 92)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","145","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","176","usrCheckBox1","Size","new System.Drawing.Size(1105, 65)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","179","usrCheckBox1","Text","""Sum"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","181","usrCheckBox1","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","196","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","201","usrLayoutControl2","Size","new System.Drawing.Size(1129, 92)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","203","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","234","btnItem_Id","Size","new System.Drawing.Size(39, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","270","txtItem_Id","Size","new System.Drawing.Size(184, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","304","cboDivision","Size","new System.Drawing.Size(140, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","340","cboBucketType","Size","new System.Drawing.Size(20, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","376","cboCompany","Size","new System.Drawing.Size(153, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","422","dCalendar","Size","new System.Drawing.Size(217, 22)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","465","cboPlanDate","Size","new System.Drawing.Size(130, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","498","chkSum","Size","new System.Drawing.Size(257, 22)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","501","chkSum","Text","""Sum"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","503","chkSum","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","536","btnMeasure","Size","new System.Drawing.Size(39, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","576","cboPlanType","Size","new System.Drawing.Size(127, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","607","layoutControlGroup2","Size","new System.Drawing.Size(1129, 118)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","612","lblCombo1","Control","this.cboDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","616","lblCombo1","Size","new System.Drawing.Size(195, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","617","lblCombo1","Text","""Division*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","624","PlanDate","Control","this.cboPlanDate"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","628","PlanDate","Size","new System.Drawing.Size(195, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","629","PlanDate","Text","""Plan-date*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","636","layoutControlItem7","Control","this.cboCompany"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","641","layoutControlItem7","Size","new System.Drawing.Size(212, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","643","layoutControlItem7","Text","""Company"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","650","layoutControlItem4","Control","this.btnItem_Id"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","655","layoutControlItem4","Size","new System.Drawing.Size(43, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","662","lblItemId","Control","this.txtItem_Id"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","666","lblItemId","Size","new System.Drawing.Size(260, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","667","lblItemId","Text","""Elec Material"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","679","emptySpaceItem18","Size","new System.Drawing.Size(10, 50)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","681","emptySpaceItem18","Text","""emptySpaceItem3"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","691","emptySpaceItem20","Size","new System.Drawing.Size(10, 50)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","693","emptySpaceItem20","Text","""emptySpaceItem3"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","698","layoutControlItem14","Control","this.dCalendar"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","704","layoutControlItem14","Size","new System.Drawing.Size(260, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","706","layoutControlItem14","Text","""Period"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","713","lblBucket","Control","this.cboBucketType"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","718","lblBucket","Size","new System.Drawing.Size(65, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","719","lblBucket","Text","""Bucket"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","731","emptySpaceItem3","Size","new System.Drawing.Size(261, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","737","layoutControlItem9","Control","this.chkSum"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","742","layoutControlItem9","Size","new System.Drawing.Size(261, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","755","emptySpaceItem19","Size","new System.Drawing.Size(43, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","757","emptySpaceItem19","Text","""emptySpaceItem3"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","767","emptySpaceItem1","Size","new System.Drawing.Size(65, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","769","emptySpaceItem1","Text","""emptySpaceItem3"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","779","emptySpaceItem2","Size","new System.Drawing.Size(10, 50)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","781","emptySpaceItem2","Text","""emptySpaceItem3"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","786","layoutControlItem1","Control","this.btnMeasure"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","792","layoutControlItem1","Size","new System.Drawing.Size(43, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","794","layoutControlItem1","Text","""layoutControlItem10"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","807","emptySpaceItem4","Size","new System.Drawing.Size(43, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","809","emptySpaceItem4","Text","""emptySpaceItem3"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","818","esiPlanType","Size","new System.Drawing.Size(904, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","825","lblCombo2","Control","this.cboPlanType"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","829","lblCombo2","Size","new System.Drawing.Size(212, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","830","lblCombo2","Text","""Report Type*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","842","emptySpaceItem7","Size","new System.Drawing.Size(1109, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","844","emptySpaceItem7","Text","""emptySpaceItem3"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","854","emptySpaceItem5","Size","new System.Drawing.Size(205, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","856","emptySpaceItem5","Text","""emptySpaceItem3"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","902","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","907","spdMain","Size","new System.Drawing.Size(1129, 557)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","924","this","Text","""Shipment Request"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","InitPlanType","354","esiPlanType","Text","MessageHelper.GetMessageInfo(""MSG00411"", UserInfoContext.Current[UserInfoProperites.Language])"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","SetSpreadColumn","986","siObj.ActiveSheet.Columns[iCol]","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","SetSpreadColumn","991","siObj.ActiveSheet.Columns[iCol]","Visible","chkSum.Checked"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","SetSpreadColumn","998","siObj.ActiveSheet.Columns[iCol]","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","SetSpreadColumn","1002","siObj.ActiveSheet.Columns[iCol]","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","SetSpreadColumn","1007","siObj.ActiveSheet.Columns[iCol]","Visible","chkSum.Checked"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","SetSpreadColumn","1014","siObj.ActiveSheet.Columns[iCol]","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","SetSpreadColumn","1018","siObj.ActiveSheet.Columns[iCol]","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","btnItem_Id_Click","1032","txtItem_Id","Text","pop.ItemId"
```

### FILE grid_effective.csv (16 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"Global PSI Elec","META+코드연결","CELL_MODEL","Cell Material","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Global PSI Elec","META+코드연결","COMPANY_ID","Company","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Global PSI Elec","META+코드연결","ELEC_MODEL","Elec Material","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Global PSI Elec","META+코드연결","ELECTRODE_TYPE","Elec Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Global PSI Elec","META+코드연결","FROM_SITE","From Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Global PSI Elec","META+코드연결","MEASURE_NAME","Measure","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Global PSI Elec","META+코드연결","NICK_NAME","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Global PSI Elec","META+코드연결","ORG_DIVISION_ID","Org.Div","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Global PSI Elec","META+코드연결","PLANT_ID","plant","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Global PSI Elec","META+코드연결","PSI","PSI","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Global PSI Elec","META+코드연결","TO_SITE","To Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Global PSI Elec","META+코드연결","UNIT","Unit","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Global PSI Elec","META+코드연결","VALUE1","Elec Stock
(Pancake)","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Global PSI Elec","META+코드연결","VALUE2","Elec Stock
(Assy)","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
```

### FILE grid_code.csv (34 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","DefineProperty","328","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)}","","","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","CreateSpread","403","Global PSI Elec","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Global PSI Elec ¦ Global PSI Elec ¦ 3 ¦ 1 ¦ 35","","","spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 3 ¦ 1 ¦ 35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","CreateSpread","405","Global PSI Elec","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?spdMain.ActiveSheetIndex}","","","spdMain.Name ¦ spdMain.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","CreateSpread","407","Global PSI Elec","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","InitSpread_2","414","","SHEET","InitSheet","EXPR","","","","{?siMain.SheetName}","","","siMain.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","InitSpread_2","419","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} ¦ 3","siObj,iColumnHeaderRowCount","","siMain ¦ 3"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","InitSpread_2","421","","LOCAL_METHOD","local:InitSpreadDateColumn","EXPR","","","","{p:spdInfo} ¦ {?spdInfo.nIdxData}","","","spdInfo ¦ spdInfo.nIdxData"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","InitSpread_2","423","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{p:spdInfo}","","","spdInfo"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","InitSpreadDateColumn","462","","COLUMN","AddTextColumn","DB_DRIVEN","{?dr[DefMain.COLUMN_LABEL_NAME]}","{?dr[DefMain.COLUMN_NAME]}","","{?dr[DefMain.COLUMN_LABEL_NAME]} ¦ {?dr[DefMain.COLUMN_NAME]} ¦ {?FPMerge.None} ¦ 0 ¦ {?false}","sHeaderText,sFieldName,merge,fWidth,bVisible","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sColumnName.IndexOf(""B_"") > 0)","sColumnLabelname ¦ sColumnName ¦ FPMerge.None ¦ 0 ¦ false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","InitSpreadDateColumn","467","","COLUMN","AddNumColumn","DB_DRIVEN","{?dr[DefMain.COLUMN_LABEL_NAME]}","{?dr[DefMain.COLUMN_NAME]}","","{?dr[DefMain.COLUMN_LABEL_NAME]} ¦ {?dr[DefMain.COLUMN_NAME]} ¦ {?FPMerge.None} ¦ 70 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sColumnName.IndexOf(""B_"") > 0)","sColumnLabelname ¦ sColumnName ¦ FPMerge.None ¦ 70 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","InitSpreadDateColumn","472","","OVERRIDE","set:ForeColor","EXPR","","","","{?sDayCode == ""SAT""? Color.Blue : Color.Red}","ForeColor","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sColumnName.IndexOf(""B_"") > 0) ⟫ if(sDayCode == ""SAT""|| sDayCode == ""SUN"")","sDayCode == DefMainLabel.Saturday ? Color.Blue : Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","InitSpreadDateColumn","479","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","0 ¦ {p:nIdxData} || {?iLargeStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefMain.LARGE_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sLargeSpanName != sLargeLabelName)","0 ¦ iLargeStartCol ¦ 1 ¦ iLargeSpanCnt ¦ 20 ¦ sLargeSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","InitSpreadDateColumn","480","","OTHER","ColumnHeaderSpan","EXPR","","","","1 ¦ {p:nIdxData} || {?iLargeStartCol}0 ¦ 2 ¦ 1 ¦ 20 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sLargeSpanName != sLargeLabelName)","1 ¦ iLargeStartCol ¦ 2 ¦ 1 ¦ 20 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","InitSpreadDateColumn","485","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","1 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefMain.SMALL_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sLargeSpanName != sLargeLabelName)","1 ¦ iSmallStartCol ¦ 1 ¦ iSmallSpanCnt ¦ 20 ¦ sSmallSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","InitSpreadDateColumn","486","","OTHER","ColumnHeaderSpan","EXPR","","","","2 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 1 ¦ 30 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ if(sLargeSpanName != sLargeLabelName)","2 ¦ iSmallStartCol ¦ 1 ¦ 1 ¦ 30 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","InitSpreadDateColumn","494","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","1 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefMain.SMALL_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sLargeSpanName != sLargeLabelName) ⟫ if(sSmallSpanName != sSmallLabelName)","1 ¦ iSmallStartCol ¦ 1 ¦ iSmallSpanCnt ¦ 20 ¦ sSmallSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","InitSpreadDateColumn","495","","OTHER","ColumnHeaderSpan","EXPR","","","","2 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 1 ¦ 20 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","foreach(dr in dsSpdTitle.Tables[0].Rows) ⟫ else!(sLargeSpanName != sLargeLabelName) ⟫ if(sSmallSpanName != sSmallLabelName)","2 ¦ iSmallStartCol ¦ 1 ¦ 1 ¦ 20 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","InitSpreadDateColumn","505","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","1 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefMain.SMALL_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ iSmallStartCol ¦ 1 ¦ iSmallSpanCnt ¦ 20 ¦ sSmallSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","InitSpreadDateColumn","506","","OTHER","ColumnHeaderSpan","EXPR","","","","2 ¦ {p:nIdxData} || {?iSmallStartCol}0 ¦ 1 ¦ 1 ¦ 20 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","2 ¦ iSmallStartCol ¦ 1 ¦ 1 ¦ 20 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","InitSpreadDateColumn","507","","OTHER","ColumnHeaderSpan","DB_DRIVEN","","","","0 ¦ {p:nIdxData} || {?iLargeStartCol}0 ¦ 1 ¦ 0 ¦ 20 ¦ {?dsSpdTitle.Tables[0].Rows[0][2]} || {?dr[DefMain.LARGE_CLASS_LABEL_NAME]} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","0 ¦ iLargeStartCol ¦ 1 ¦ iLargeSpanCnt ¦ 20 ¦ sLargeSpanName ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","InitSpreadDateColumn","508","","OTHER","ColumnHeaderSpan","EXPR","","","","1 ¦ {p:nIdxData} || {?iLargeStartCol}0 ¦ 2 ¦ 1 ¦ 20 ¦ SUM ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ iLargeStartCol ¦ 2 ¦ 1 ¦ 20 ¦ ""SUM"" ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","CboBucketType_SelectedIndexChanged","967","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)}","","if(siMain != null)","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","chkSum_CheckedChanged","973","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)}","","if(siMain != null)","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","SetSpreadColumn","986","","OVERRIDE","set:Visible","EXPR","","","","{?true}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ if(this._bucket_type == ""DAILY"") ⟫ if(siObj.GetColumnTag(iCol).IndexOf(""D_"") == 0 || siObj.GetColumnTag(iCol).IndexOf(""W_"") == 0)","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","SetSpreadColumn","991","","OVERRIDE","set:Visible","EXPR","","","","{?chkSum.Checked}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ if(this._bucket_type == ""DAILY"") ⟫ if(siObj.GetColumnTag(iCol).IndexOf(""M_"") == 0 || siObj.GetColumnTag(iCol).IndexOf(""W_"") == 0)","chkSum.Checked"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","SetSpreadColumn","998","","OVERRIDE","set:Visible","EXPR","","","","{?false}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(this._bucket_type == ""DAILY"") ⟫ if(this._bucket_type == ""WEEKLY"") ⟫ if(siObj.GetColumnTag(iCol).IndexOf(""D_"") == 0)","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","SetSpreadColumn","1002","","OVERRIDE","set:Visible","EXPR","","","","{?true}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(this._bucket_type == ""DAILY"") ⟫ if(this._bucket_type == ""WEEKLY"") ⟫ else!(siObj.GetColumnTag(iCol).IndexOf(""D_"") == 0) ⟫ if(siObj.GetColumnTag(iCol).IndexOf(""W_"") == 0)","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","SetSpreadColumn","1007","","OVERRIDE","set:Visible","EXPR","","","","{?chkSum.Checked}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(this._bucket_type == ""DAILY"") ⟫ if(this._bucket_type == ""WEEKLY"") ⟫ if(siObj.GetColumnTag(iCol).IndexOf(""M_"") == 0)","chkSum.Checked"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","SetSpreadColumn","1014","","OVERRIDE","set:Visible","EXPR","","","","{?false}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(this._bucket_type == ""DAILY"") ⟫ else!(this._bucket_type == ""WEEKLY"") ⟫ if(this._bucket_type == ""MONTHLY"") ⟫ if(siObj.GetColumnTag(iCol).IndexOf(""D_"") == 0 || siObj.GetColumnTag(iCol).IndexOf(""W_"") == 0)","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","SetSpreadColumn","1018","","OVERRIDE","set:Visible","EXPR","","","","{?true}","Visible","for(iCol <= siObj.GetMaxColumnIndex()) ⟫ else!(this._bucket_type == ""DAILY"") ⟫ else!(this._bucket_type == ""WEEKLY"") ⟫ if(this._bucket_type == ""MONTHLY"") ⟫ else!(siObj.GetColumnTag(iCol).IndexOf(""D_"") == 0 || siObj.GetColumnTag(iCol).IndexOf(""W_"") == 0)","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","873","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","874","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","875","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.Designer.cs","SCP0095_GlobalPSI_Elec","InitializeComponent","876","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (9 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","InitPlanType","338","r1","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","InitPlanType","339","r1","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","InitPlanType","342","r2","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","InitPlanType","343","r2","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","AfterFindDataParallel","717","r","COMPANY_ID","Field"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","AfterFindDataParallel","718","r","ELEC_MODEL","Field"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","AfterFindDataParallel","719","r","SORT_ORDER_NO","Field"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","AfterFindDataParallel","722","r","PSI","Field"
"current","06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.cs","SCP0095_GlobalPSI_Elec","Set_SumValues","924","dsBinding.Tables[0].Columns","MEASURE","[]"
```

### FILE commented_calls.csv (0 rows)
```csv
"variant","file","line","kind","candidate","key","status"
```

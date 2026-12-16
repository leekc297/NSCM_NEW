# SCP0006 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.csproj | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.csproj | 2143 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.csproj | 886 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| button:FindButton | FindButton > FindDataSite | 726 | SCP.SCP0006_GET_PROJECT_ROUTE_SITE_82 | MATCH | SP SCP0006_GET_PROJECT_ROUTE_SITE_82 |
| button:FindButton | FindButton > FindDataSite | 730 | SCP.SCP0006_GET_PROJECT_ROUTE_SITE | MATCH | SP SCP0006_GET_PROJECT_ROUTE_SITE |
| button:SaveButton | SaveButton > SaveDataPlant > SaveData > SetQueryInfoGetBOM > GetQueryInfoGetBOM | 757 | SCP.SCP0006_GET_PROJECT_ROUTE_BOM_82 | MATCH | SP SCP0006_GET_PROJECT_ROUTE_BOM_82 |
| button:SaveButton | SaveButton > SaveDataPlant > SaveData > SetQueryInfoGetBOM > GetQueryInfoGetBOM | 761 | SCP.SCP0006_GET_PROJECT_ROUTE_BOM | MATCH | SP SCP0006_GET_PROJECT_ROUTE_BOM |
| button:SaveButton | SaveButton > SaveDataPlant > SaveData > SetQueryInfoGetPlant > GetQueryInfoGetPlant | 792 | SCP.SCP0006_GET_PROJECT_ROUTE_PLANT | MATCH | SP SCP0006_GET_PROJECT_ROUTE_PLANT |
| button:SaveButton | SaveButton > SaveDataPlant > SaveData > SetQueryInfoSavePlant > GetQueryInfoSavePlant | 823 | SCP.SCP0006_SAVE_PROJECT_ROUTE_PLANT | MATCH | SP SCP0006_SAVE_PROJECT_ROUTE_PLANT |
| event:spdBOM.CellDoubleClick | spdBOM_CellDoubleClick > FindDataPlant > SetQueryInfoGetPlant > GetQueryInfoGetPlant | 792 | SCP.SCP0006_GET_PROJECT_ROUTE_PLANT | MATCH | SP SCP0006_GET_PROJECT_ROUTE_PLANT |
| event:spdMain.CellDoubleClick | spdSite_CellDoubleClick > InitSpread > SetCalendar | 419 | biz:CommonData.CommonDataList [code=CalendarMonth] | BIZ_MATCH |  |
| event:spdMain.CellDoubleClick | spdSite_CellDoubleClick > FindDataBOM > SetQueryInfoGetBOM > GetQueryInfoGetBOM | 757 | SCP.SCP0006_GET_PROJECT_ROUTE_BOM_82 | MATCH | SP SCP0006_GET_PROJECT_ROUTE_BOM_82 |
| event:spdMain.CellDoubleClick | spdSite_CellDoubleClick > FindDataBOM > SetQueryInfoGetBOM > GetQueryInfoGetBOM | 761 | SCP.SCP0006_GET_PROJECT_ROUTE_BOM | MATCH | SP SCP0006_GET_PROJECT_ROUTE_BOM |
| event:this.btnAllFind.Click | btnAllFind_Click > FindButton > FindDataSite | 726 | SCP.SCP0006_GET_PROJECT_ROUTE_SITE_82 | MATCH | SP SCP0006_GET_PROJECT_ROUTE_SITE_82 |
| event:this.btnAllFind.Click | btnAllFind_Click > FindButton > FindDataSite | 730 | SCP.SCP0006_GET_PROJECT_ROUTE_SITE | MATCH | SP SCP0006_GET_PROJECT_ROUTE_SITE |
| event:this.Load | Form_Load > InitControls | 257 | biz:CommonData.CommonDataList [code=PERIOD_ \|\| PERIOD_DEFAULT] | BIZ_MATCH |  |
| event:this.Load | Form_Load > InitControls | 266 | biz:CommonData.YesOrNo | BIZ_MATCH |  |
| event:this.Load | Form_Load > CreateSpread > InitSpread > SetCalendar | 419 | biz:CommonData.CommonDataList [code=CalendarMonth] | BIZ_MATCH |  |
| event:this.Load | Form_Load > InitControls > SetChangedPeriod | 1112 | biz:CommonData.CommonDataList [code=PERIOD_{p:value} \|\| PERIOD_DEFAULT] | BIZ_MATCH |  |
| unreached:(진입점 미연결) | <field:dtYesOrNo> | 54 | biz:CommonData.YesOrNo | BIZ_MATCH |  |
| unreached:(진입점 미연결) | GetDayRange | 1134 | SCP.GET_DATE_RANGE_1MONTH | MATCH | [statement] foxquery_sql\SCP.GET_DATE_RANGE_1MONTH.sql |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| biz:CommonData.CommonDataList [code=CalendarMonth] | BIZ_MATCH | 1 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_SYS_CALENDAR_M |
| biz:CommonData.CommonDataList [code=PERIOD_ \|\| PERIOD_DEFAULT] | BIZ_MATCH | 1 |  |  |  |
| biz:CommonData.CommonDataList [code=PERIOD_{p:value} \|\| PERIOD_DEFAULT] | BIZ_MATCH | 1 |  |  |  |
| biz:CommonData.YesOrNo | BIZ_MATCH | 2 |  |  |  |
| SCP.GET_DATE_RANGE_1MONTH | MATCH | 1 | [statement] foxquery_sql\SCP.GET_DATE_RANGE_1MONTH.sql | SELECT:SCM_SYS_CALENDAR_M |  |
| SCP.SCP0006_GET_PROJECT_ROUTE_BOM | MATCH | 1 | SP SCP0006_GET_PROJECT_ROUTE_BOM | EXEC:SCP0006_GET_PROJECT_ROUTE_BOM, SELECT:SCP_MST_ITEM_GROUP_DETAIL, INSERT:#TBLDYNAMICPIVOT_SCP0006_BOM, REF:FN_GET_ITEM_NICKNAME, SELECT:SCM_MST_SITE_ITEM_PRIORITY, SELECT:SCM_MST_SITE, SELECT:SCM_MST_BOM_SN_V, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, REF:STRING_SPLIT, SELECT:SCM_MST_BOM_ENG_SN, SELECT:#TBLDYNAMICPIVOT_SCP0006_BOM |  |
| SCP.SCP0006_GET_PROJECT_ROUTE_BOM_82 | MATCH | 1 | SP SCP0006_GET_PROJECT_ROUTE_BOM_82 | EXEC:SCP0006_GET_PROJECT_ROUTE_BOM_82, SELECT:SCP_MST_ITEM_GROUP_DETAIL, INSERT:#TBLDYNAMICPIVOT_SCP0006_BOM_82, REF:FN_GET_ITEM_NICKNAME, SELECT:SCM_MST_SITE_ITEM_PRIORITY, SELECT:SCM_MST_SITE, SELECT:SCM_MST_BOM_SN_V, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, REF:STRING_SPLIT, SELECT:SCM_MST_BOM_ENG_SN, SELECT:#TBLDYNAMICPIVOT_SCP0006_BOM_82 |  |
| SCP.SCP0006_GET_PROJECT_ROUTE_PLANT | MATCH | 1 | SP SCP0006_GET_PROJECT_ROUTE_PLANT | EXEC:SCP0006_GET_PROJECT_ROUTE_PLANT, REF:FN_CHAR_TO_DATE, SELECT:SCM_MST_SITE_ITEM_PRIORITY, SELECT:SCM_MST_SITE, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_LINE_HIERARCHY_V_SN |  |
| SCP.SCP0006_GET_PROJECT_ROUTE_SITE | MATCH | 1 | SP SCP0006_GET_PROJECT_ROUTE_SITE | EXEC:SCP0006_GET_PROJECT_ROUTE_SITE, SELECT:SCM_SYS_CALENDAR_M, INSERT:#TBLDYNAMICPIVOT_SCP0006_02, REF:FN_GET_ITEM_OPERATION_GROUP, SELECT:SCM_MST_SITE_ITEM_PRIORITY, SELECT:DM_PLN_MKT_FCST, SELECT:SCM_MST_BOM_SN_V, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCM_MST_SITE, REF:STRING_SPLIT, SELECT:SCM_MST_BOM_ENG_SN, INSERT:#TBLDYNAMICPIVOT_SCP0006_01, REF:FN_GET_DIVISION_NAME, SELECT:DM_PLN_MKT_FCST_RESULT, SELECT:#TBLDYNAMICPIVOT_SCP0006_02, SELECT:SCM_MST_SITE_ITEM, DYNAMIC@SCP0006_GET_PROJECT_ROUTE_SITE, SELECT:SCM_MST_DIVISION |  |
| SCP.SCP0006_GET_PROJECT_ROUTE_SITE_82 | MATCH | 1 | SP SCP0006_GET_PROJECT_ROUTE_SITE_82 | EXEC:SCP0006_GET_PROJECT_ROUTE_SITE_82, SELECT:SCM_SYS_CALENDAR_M, INSERT:#TBLDYNAMICPIVOT_SCP0006_03, REF:FN_GET_ITEM_OPERATION_GROUP, SELECT:SCM_MST_SITE_ITEM_PRIORITY, SELECT:DM_PLN_MKT_FCST, SELECT:SCM_MST_BOM_SN_V, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCM_MST_SITE, REF:STRING_SPLIT, SELECT:SCM_MST_BOM_ENG_SN, INSERT:#TBLDYNAMICPIVOT_SCP0006_INACTIVE, REF:FN_GET_SCP_ITEM_INACTIVE, INSERT:#TBLDYNAMICPIVOT_SCP0006_02, REF:FN_GET_DIVISION_NAME, SELECT:DM_PLN_MKT_FCST_RESULT, SELECT:#TBLDYNAMICPIVOT_SCP0006_03, SELECT:#TBLDYNAMICPIVOT_SCP0006_INACTIVE, INSERT:#TBLDYNAMICPIVOT_SCP0006_04, SELECT:SCP_OPMZ_LOOKUP_MASTER_DETAIL, SELECT:#TBLDYNAMICPIVOT_SCP0006_02, INSERT:#TBLDYNAMICPIVOT_SCP0006_02_TEMP, DELETE:#TBLDYNAMICPIVOT_SCP0006_02, SELECT:#TBLDYNAMICPIVOT_SCP0006_02_TEMP, SELECT:#TBLDYNAMICPIVOT_SCP0006_04, DYNAMIC@SCP0006_GET_PROJECT_ROUTE_SITE_82, SELECT:SCM_MST_ITEM_CLASS_SN, SELECT:SCM_MST_DIVISION |  |
| SCP.SCP0006_SAVE_PROJECT_ROUTE_PLANT | MATCH | 1 | SP SCP0006_SAVE_PROJECT_ROUTE_PLANT | EXEC:SCP0006_SAVE_PROJECT_ROUTE_PLANT, EXEC:PR_SCM_SYS_LOG_BATCH, REF:STRING_SPLIT, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_SITE, MERGE:SCM_MST_SITE_ITEM, UPDATE:SCM_MST_SITE_ITEM_PRIORITY, INSERT:SCM_MST_SITE_ITEM_PRIORITY, INSERT:#TBLSCP0006_SAVE_CP, SELECT:SCM_MST_SITE_ITEM_PRIORITY, EXEC:PR_SCM_MST_SITE_ITEM_HIST, EXEC:PR_SCM_MST_SITE_ITEM_PRIORITY_HIST, SELECT:SCP_MST_FINAL_ITEM, INSERT:#TBLSCP0006_SAVE_CA_BOM_ITEMS, SELECT:SCM_MST_BOM_SN_V, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCM_MST_BOM_ENG_SN, INSERT:#TBLSCP0006_SAVE_CA_BOM_ITEMS_FINAL, SELECT:#TBLSCP0006_SAVE_CA_BOM_ITEMS, INSERT:#TBLSCP0006_SAVE_CA_CURR, SELECT:#TBLSCP0006_SAVE_CP, SELECT:#TBLSCP0006_SAVE_CA_BOM_ITEMS_FINAL, INSERT:#TBLSCP0006_SAVE_CA_ALL, SELECT:#TBLSCP0006_SAVE_CA_CURR, INSERT:#TBLSCP0006_SAVE_CA_OLD_ITEM, INSERT:#TBLSCP0006_SAVE_CA_OLD_SCM_MST_SITE_ITEM_PRIORITY, INSERT:SCM_MST_SITE_ITEM_H, SELECT:#TBLSCP0006_SAVE_CA_OLD_ITEM, DELETE:SCM_MST_SITE_ITEM_PRIORITY, DELETE:SMSIP, SELECT:#TBLSCP0006_SAVE_CA_ALL, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCM_MST_SITE_ITEM_PRIORITY_H |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| AfterSaveDataPlant | result.Tables[0].Rows[0] | result_code, result_cnt |
| checkValidN0 | dtChkSite.Rows[0] | packer_item_id_suffix, company_id, division_id, site_id |
| checkValidN6 | row | VALID_YN, ORG_TO_YYYYMMDD |
| ChkPlantOs | dtChkSite.Rows[0] | packer_item_id_suffix, company_id, division_id |
| SetChangedPeriod | dt.Rows[0] | FROM_VALUE, TO_VALUE |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| DataBind | InitControls:266 | UsrComboBox.DataBind | CODE, NAME |
| SetSheetHeaderColumn | InitSpread:317, InitSpread:362, InitSpread:411 | SpreadInfo.SetSheetHeaderColumn | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |
| GetCheckedListValue | btnAllFind_Click:539, FindDataSite:688, FindDataSite:689, SetChangedControl:1076 | CString.GetCheckedListValue | CODE |
| SaveData | SaveDataPlant:1017 | PersonalSettingPopup.SaveData | DefaultGroupID, Default_GroupID, Language, TimeZone, USER_ID |
| LoadData | spdPlant_CellDoubleClick:1439 | UsrCheckedListBox.LoadData | APPLFACTORY, APPLSITE, CODE, FACTORY, NAME, OPERGROUP, PANELFACTORY, PANELSITE, RESOURCE, SCHGROUP, SHIFTTYPE, SITE, ShiftType |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this.btnItemId | Click | btnItemId_Click | InitializeComponent:346 |
| this.btnProject | Click | btnProject_Click | InitializeComponent:382 |
| this | Load | SCP0006_ProjectRoute_Load | InitializeComponent:802 |
| this | Load | Form_Load | .ctor:193 |
| dsdm | Changed | spdPlant_Change | InitEvent:221 |
| cboDivision | SelectedIndexChanged | ClbDivision_SelectedIndexChanged | InitEvent:225 |
| spdMain | CellDoubleClick | spdSite_CellDoubleClick | InitEvent:227 |
| spdBOM | CellDoubleClick | spdBOM_CellDoubleClick | InitEvent:228 |
| this.btnAllFind | Click | btnAllFind_Click | InitEvent:229 |
| spdPlant | CellDoubleClick | spdPlant_CellDoubleClick | InitEvent:231 |

## 6. 컨트롤 (35개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 9 | layoutControlItem4, Model, layoutControlItem11, Project, Period, layoutControlItem2, Status, layoutControlItem1, layoutControlItem5 |
| EmptySpaceItem | 4 | emptySpaceItem4, emptySpaceItem1, emptySpaceItem2, emptySpaceItem3 |
| UsrButton | 3 | btnItemId, btnProject, btnAllFind |
| FpSpread | 3 | spdBOM, spdPlant, spdMain |
| SheetView | 3 | spdBOM_Sheet1, spdPlant_Sheet1, spdMain_Sheet1 |
| UsrLayoutControl | 2 | usrLayoutControl1, usrLayoutControl2 |
| LayoutControlGroup | 2 | layoutControlGroup1, layoutControlGroup2 |
| UsrMultiLineEditor | 2 | txtItemId, txtProject |
| SplitContainer | 2 | splitContainer1, splitContainer2 |
| UsrConditionPanel | 1 | usrConditionPanel1 |
| UsrCombo | 1 | cboDivision |
| UsrCheckedList | 1 | clbSalesSite |
| UsrComboBox | 1 | cboStatus |
| UsrMonthRangePicker | 1 | drpPeriod |

## 7. 확인 필요 (0건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 182 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_ADM_LOOKUP_MASTER_DETAIL | 1 | dbmeta_dbo_SCM_ADM_LOOKUP_MASTER_DETAIL.csv |
| dbo.SCM_ADM_LOOKUP_MASTER_DETAIL_H | 11 | dbmeta_dbo_SCM_ADM_LOOKUP_MASTER_DETAIL_H.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 47 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.TB_FX_Favorite | 44 | dbmeta_dbo_TB_FX_Favorite.csv |
| dbo.TB_FX_GroupMenuAuth | 13 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| dbo.TB_FX_MenuItemInfo | 1 | dbmeta_dbo_TB_FX_MenuItemInfo.csv |
| dbo.TB_FX_ProgramInfo | 1 | dbmeta_dbo_TB_FX_ProgramInfo.csv |
| dbo.TB_FX_SearchCondition | 165 | dbmeta_dbo_TB_FX_SearchCondition.csv |

## 9. 주석/비활성 처리된 호출 (0건, 활성 집계 제외)
| 줄 | 값 | 상태 |
|---:|---|---|

## 10. Division별 Grid 정의 (메타 규칙 전개, 상세 grid_rule.csv)
규칙: DIVISION_ID 빈값=전체 / VISIBLE_FLAG·VALID_YN='Y' / USER_SELECTABLE_FLAG='N'=필수 / DEFAULT_FLAG='Y'=기본 / 그 외=선택. 셀 값은 `필수+기본/선택` 컬럼 수.

| 테이블 | 프로그램 | 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCM_MST_SHEET_COLUMNS | SCP0006 | BOM Explosion | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 |
| SCM_MST_SHEET_COLUMNS | SCP0006 | Main | 8/0 | 8/0 | 8/0 | 8/0 | 8/0 | 8/0 | 8/0 | 8/0 | 8/0 | 8/0 | 8/0 | 8/0 | 8/0 | 8/0 |
| SCM_MST_SHEET_COLUMNS | SCP0006 | Plant Assign | 10/2 | 10/2 | 10/2 | 10/2 | 10/2 | 10/2 | 10/2 | 10/2 | 10/2 | 10/2 | 10/2 | 10/2 | 10/2 | 10/2 |

실제 SP 실행 결과와 매칭되는 시트가 없습니다 (grid 단계 미실행 또는 시트명 불일치).

## 11. 코드로 정의된 Grid — 구성 방식: **HYBRID: META(프레임워크) + DB루프(코드) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: Main, BOM Explosion, Plant Assign
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumn@InitSpread:317, SetSheetHeaderColumn@InitSpread:362, SetSheetHeaderColumn@InitSpread:411

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| SetCalendar |  | 429 | DB루프 | AddNumColumn | {?a.Field<string>(DefColumns.YYYYMM_NAME)} | {?a.Field<string>(DefColumns.YYYYMM)} | foreach(a in dtCalendar.AsEnumerable()) |
| InitializeComponent |  | 628 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 629 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 630 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 631 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |
| InitializeComponent |  | 668 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 669 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 670 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 671 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |
| InitializeComponent |  | 750 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 751 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 752 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 753 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| BOM Explosion | META+코드연결 | 6 | 6 | 6 | 6 | 6 | 6 | 6 | 6 | 6 | 6 | 6 | 6 | 6 | 6 |
| Main | META+코드연결 | 8 | 8 | 8 | 8 | 8 | 8 | 8 | 8 | 8 | 8 | 8 | 8 | 8 | 8 |
| Plant Assign | META+코드연결 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (12 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","<field:dtYesOrNo>","54","derived","biz","CommonData.YesOrNo","biz:CommonData.YesOrNo","BIZ_MATCH","","","Data.Common[case Type.YesOrNo:Type.YesOrNo] > Data.CallBizData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","InitControls","257","derived","biz","CommonData.CommonDataList [code=PERIOD_ || PERIOD_DEFAULT]","biz:CommonData.CommonDataList","BIZ_MATCH","","","SCP0006_ProjectRoute.SetChangedPeriod > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","InitControls","266","derived","biz","CommonData.YesOrNo","biz:CommonData.YesOrNo","BIZ_MATCH","","","UsrComboBox.DataBind[case Type.YesOrNo:Type.YesOrNo] > Data.Common[case param:Type.YesOrNo] > Data.CallBizData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","SetCalendar","419","derived","biz","CommonData.CommonDataList [code=CalendarMonth]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.CalendarMonth:Type.CalendarMonth] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","FindDataSite","726","prop","fox","SCP.SCP0006_GET_PROJECT_ROUTE_SITE_82","SCP.SCP0006_GET_PROJECT_ROUTE_SITE_82","MATCH","SP SCP0006_GET_PROJECT_ROUTE_SITE_82","EXEC:SCP0006_GET_PROJECT_ROUTE_SITE_82, SELECT:SCM_SYS_CALENDAR_M, INSERT:#TBLDYNAMICPIVOT_SCP0006_03, REF:FN_GET_ITEM_OPERATION_GROUP, SELECT:SCM_MST_SITE_ITEM_PRIORITY, SELECT:DM_PLN_MKT_FCST, SELECT:SCM_MST_BOM_SN_V, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCM_MST_SITE, REF:STRING_SPLIT, SELECT:SCM_MST_BOM_ENG_SN, INSERT:#TBLDYNAMICPIVOT_SCP0006_INACTIVE, REF:FN_GET_SCP_ITEM_INACTIVE, INSERT:#TBLDYNAMICPIVOT_SCP0006_02, REF:FN_GET_DIVISION_NAME, SELECT:DM_PLN_MKT_FCST_RESULT, SELECT:#TBLDYNAMICPIVOT_SCP0006_03, SELECT:#TBLDYNAMICPIVOT_SCP0006_INACTIVE, INSERT:#TBLDYNAMICPIVOT_SCP0006_04, SELECT:SCP_OPMZ_LOOKUP_MASTER_DETAIL, SELECT:#TBLDYNAMICPIVOT_SCP0006_02, INSERT:#TBLDYNAMICPIVOT_SCP0006_02_TEMP, DELETE:#TBLDYNAMICPIVOT_SCP0006_02, SELECT:#TBLDYNAMICPIVOT_SCP0006_02_TEMP, SELECT:#TBLDYNAMICPIVOT_SCP0006_04, DYNAMIC@SCP0006_GET_PROJECT_ROUTE_SITE_82, SELECT:SCM_MST_ITEM_CLASS_SN, SELECT:SCM_MST_DIVISION","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","FindDataSite","730","prop","fox","SCP.SCP0006_GET_PROJECT_ROUTE_SITE","SCP.SCP0006_GET_PROJECT_ROUTE_SITE","MATCH","SP SCP0006_GET_PROJECT_ROUTE_SITE","EXEC:SCP0006_GET_PROJECT_ROUTE_SITE, SELECT:SCM_SYS_CALENDAR_M, INSERT:#TBLDYNAMICPIVOT_SCP0006_02, REF:FN_GET_ITEM_OPERATION_GROUP, SELECT:SCM_MST_SITE_ITEM_PRIORITY, SELECT:DM_PLN_MKT_FCST, SELECT:SCM_MST_BOM_SN_V, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCM_MST_SITE, REF:STRING_SPLIT, SELECT:SCM_MST_BOM_ENG_SN, INSERT:#TBLDYNAMICPIVOT_SCP0006_01, REF:FN_GET_DIVISION_NAME, SELECT:DM_PLN_MKT_FCST_RESULT, SELECT:#TBLDYNAMICPIVOT_SCP0006_02, SELECT:SCM_MST_SITE_ITEM, DYNAMIC@SCP0006_GET_PROJECT_ROUTE_SITE, SELECT:SCM_MST_DIVISION","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","GetQueryInfoGetBOM","757","prop","fox","SCP.SCP0006_GET_PROJECT_ROUTE_BOM_82","SCP.SCP0006_GET_PROJECT_ROUTE_BOM_82","MATCH","SP SCP0006_GET_PROJECT_ROUTE_BOM_82","EXEC:SCP0006_GET_PROJECT_ROUTE_BOM_82, SELECT:SCP_MST_ITEM_GROUP_DETAIL, INSERT:#TBLDYNAMICPIVOT_SCP0006_BOM_82, REF:FN_GET_ITEM_NICKNAME, SELECT:SCM_MST_SITE_ITEM_PRIORITY, SELECT:SCM_MST_SITE, SELECT:SCM_MST_BOM_SN_V, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, REF:STRING_SPLIT, SELECT:SCM_MST_BOM_ENG_SN, SELECT:#TBLDYNAMICPIVOT_SCP0006_BOM_82","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","GetQueryInfoGetBOM","761","prop","fox","SCP.SCP0006_GET_PROJECT_ROUTE_BOM","SCP.SCP0006_GET_PROJECT_ROUTE_BOM","MATCH","SP SCP0006_GET_PROJECT_ROUTE_BOM","EXEC:SCP0006_GET_PROJECT_ROUTE_BOM, SELECT:SCP_MST_ITEM_GROUP_DETAIL, INSERT:#TBLDYNAMICPIVOT_SCP0006_BOM, REF:FN_GET_ITEM_NICKNAME, SELECT:SCM_MST_SITE_ITEM_PRIORITY, SELECT:SCM_MST_SITE, SELECT:SCM_MST_BOM_SN_V, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, REF:STRING_SPLIT, SELECT:SCM_MST_BOM_ENG_SN, SELECT:#TBLDYNAMICPIVOT_SCP0006_BOM","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","GetQueryInfoGetPlant","792","prop","fox","SCP.SCP0006_GET_PROJECT_ROUTE_PLANT","SCP.SCP0006_GET_PROJECT_ROUTE_PLANT","MATCH","SP SCP0006_GET_PROJECT_ROUTE_PLANT","EXEC:SCP0006_GET_PROJECT_ROUTE_PLANT, REF:FN_CHAR_TO_DATE, SELECT:SCM_MST_SITE_ITEM_PRIORITY, SELECT:SCM_MST_SITE, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_LINE_HIERARCHY_V_SN","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","GetQueryInfoSavePlant","823","prop","fox","SCP.SCP0006_SAVE_PROJECT_ROUTE_PLANT","SCP.SCP0006_SAVE_PROJECT_ROUTE_PLANT","MATCH","SP SCP0006_SAVE_PROJECT_ROUTE_PLANT","EXEC:SCP0006_SAVE_PROJECT_ROUTE_PLANT, EXEC:PR_SCM_SYS_LOG_BATCH, REF:STRING_SPLIT, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_SITE, MERGE:SCM_MST_SITE_ITEM, UPDATE:SCM_MST_SITE_ITEM_PRIORITY, INSERT:SCM_MST_SITE_ITEM_PRIORITY, INSERT:#TBLSCP0006_SAVE_CP, SELECT:SCM_MST_SITE_ITEM_PRIORITY, EXEC:PR_SCM_MST_SITE_ITEM_HIST, EXEC:PR_SCM_MST_SITE_ITEM_PRIORITY_HIST, SELECT:SCP_MST_FINAL_ITEM, INSERT:#TBLSCP0006_SAVE_CA_BOM_ITEMS, SELECT:SCM_MST_BOM_SN_V, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCM_MST_BOM_ENG_SN, INSERT:#TBLSCP0006_SAVE_CA_BOM_ITEMS_FINAL, SELECT:#TBLSCP0006_SAVE_CA_BOM_ITEMS, INSERT:#TBLSCP0006_SAVE_CA_CURR, SELECT:#TBLSCP0006_SAVE_CP, SELECT:#TBLSCP0006_SAVE_CA_BOM_ITEMS_FINAL, INSERT:#TBLSCP0006_SAVE_CA_ALL, SELECT:#TBLSCP0006_SAVE_CA_CURR, INSERT:#TBLSCP0006_SAVE_CA_OLD_ITEM, INSERT:#TBLSCP0006_SAVE_CA_OLD_SCM_MST_SITE_ITEM_PRIORITY, INSERT:SCM_MST_SITE_ITEM_H, SELECT:#TBLSCP0006_SAVE_CA_OLD_ITEM, DELETE:SCM_MST_SITE_ITEM_PRIORITY, DELETE:SMSIP, SELECT:#TBLSCP0006_SAVE_CA_ALL, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCM_MST_SITE_ITEM_PRIORITY_H","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","SetChangedPeriod","1112","derived","biz","CommonData.CommonDataList [code=PERIOD_{p:value} || PERIOD_DEFAULT]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","GetDayRange","1134","ctor","fox","SCP.GET_DATE_RANGE_1MONTH","SCP.GET_DATE_RANGE_1MONTH","MATCH","[statement] foxquery_sql\SCP.GET_DATE_RANGE_1MONTH.sql","SELECT:SCM_SYS_CALENDAR_M","",""
```

### FILE flow.csv (18 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","event","this.Load","Form_Load > CreateSpread > InitSpread > SetCalendar","SetCalendar","419","biz:CommonData.CommonDataList [code=CalendarMonth]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","event","this.Load","Form_Load > InitControls","InitControls","257","biz:CommonData.CommonDataList [code=PERIOD_ || PERIOD_DEFAULT]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","event","this.Load","Form_Load > InitControls","InitControls","266","biz:CommonData.YesOrNo","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","event","this.Load","Form_Load > InitControls > SetChangedPeriod","SetChangedPeriod","1112","biz:CommonData.CommonDataList [code=PERIOD_{p:value} || PERIOD_DEFAULT]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","event","spdMain.CellDoubleClick","spdSite_CellDoubleClick > FindDataBOM > SetQueryInfoGetBOM > GetQueryInfoGetBOM","GetQueryInfoGetBOM","757","SCP.SCP0006_GET_PROJECT_ROUTE_BOM_82","MATCH","SP SCP0006_GET_PROJECT_ROUTE_BOM_82","EXEC:SCP0006_GET_PROJECT_ROUTE_BOM_82, SELECT:SCP_MST_ITEM_GROUP_DETAIL, INSERT:#TBLDYNAMICPIVOT_SCP0006_BOM_82, REF:FN_GET_ITEM_NICKNAME, SELECT:SCM_MST_SITE_ITEM_PRIORITY, SELECT:SCM_MST_SITE, SELECT:SCM_MST_BOM_SN_V, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, REF:STRING_SPLIT, SELECT:SCM_MST_BOM_ENG_SN, SELECT:#TBLDYNAMICPIVOT_SCP0006_BOM_82"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","event","spdMain.CellDoubleClick","spdSite_CellDoubleClick > FindDataBOM > SetQueryInfoGetBOM > GetQueryInfoGetBOM","GetQueryInfoGetBOM","761","SCP.SCP0006_GET_PROJECT_ROUTE_BOM","MATCH","SP SCP0006_GET_PROJECT_ROUTE_BOM","EXEC:SCP0006_GET_PROJECT_ROUTE_BOM, SELECT:SCP_MST_ITEM_GROUP_DETAIL, INSERT:#TBLDYNAMICPIVOT_SCP0006_BOM, REF:FN_GET_ITEM_NICKNAME, SELECT:SCM_MST_SITE_ITEM_PRIORITY, SELECT:SCM_MST_SITE, SELECT:SCM_MST_BOM_SN_V, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, REF:STRING_SPLIT, SELECT:SCM_MST_BOM_ENG_SN, SELECT:#TBLDYNAMICPIVOT_SCP0006_BOM"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","event","spdMain.CellDoubleClick","spdSite_CellDoubleClick > InitSpread > SetCalendar","SetCalendar","419","biz:CommonData.CommonDataList [code=CalendarMonth]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","event","spdBOM.CellDoubleClick","spdBOM_CellDoubleClick > FindDataPlant > SetQueryInfoGetPlant > GetQueryInfoGetPlant","GetQueryInfoGetPlant","792","SCP.SCP0006_GET_PROJECT_ROUTE_PLANT","MATCH","SP SCP0006_GET_PROJECT_ROUTE_PLANT","EXEC:SCP0006_GET_PROJECT_ROUTE_PLANT, REF:FN_CHAR_TO_DATE, SELECT:SCM_MST_SITE_ITEM_PRIORITY, SELECT:SCM_MST_SITE, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_LINE_HIERARCHY_V_SN"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","event","this.btnAllFind.Click","btnAllFind_Click > FindButton > FindDataSite","FindDataSite","726","SCP.SCP0006_GET_PROJECT_ROUTE_SITE_82","MATCH","SP SCP0006_GET_PROJECT_ROUTE_SITE_82","EXEC:SCP0006_GET_PROJECT_ROUTE_SITE_82, SELECT:SCM_SYS_CALENDAR_M, INSERT:#TBLDYNAMICPIVOT_SCP0006_03, REF:FN_GET_ITEM_OPERATION_GROUP, SELECT:SCM_MST_SITE_ITEM_PRIORITY, SELECT:DM_PLN_MKT_FCST, SELECT:SCM_MST_BOM_SN_V, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCM_MST_SITE, REF:STRING_SPLIT, SELECT:SCM_MST_BOM_ENG_SN, INSERT:#TBLDYNAMICPIVOT_SCP0006_INACTIVE, REF:FN_GET_SCP_ITEM_INACTIVE, INSERT:#TBLDYNAMICPIVOT_SCP0006_02, REF:FN_GET_DIVISION_NAME, SELECT:DM_PLN_MKT_FCST_RESULT, SELECT:#TBLDYNAMICPIVOT_SCP0006_03, SELECT:#TBLDYNAMICPIVOT_SCP0006_INACTIVE, INSERT:#TBLDYNAMICPIVOT_SCP0006_04, SELECT:SCP_OPMZ_LOOKUP_MASTER_DETAIL, SELECT:#TBLDYNAMICPIVOT_SCP0006_02, INSERT:#TBLDYNAMICPIVOT_SCP0006_02_TEMP, DELETE:#TBLDYNAMICPIVOT_SCP0006_02, SELECT:#TBLDYNAMICPIVOT_SCP0006_02_TEMP, SELECT:#TBLDYNAMICPIVOT_SCP0006_04, DYNAMIC@SCP0006_GET_PROJECT_ROUTE_SITE_82, SELECT:SCM_MST_ITEM_CLASS_SN, SELECT:SCM_MST_DIVISION"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","event","this.btnAllFind.Click","btnAllFind_Click > FindButton > FindDataSite","FindDataSite","730","SCP.SCP0006_GET_PROJECT_ROUTE_SITE","MATCH","SP SCP0006_GET_PROJECT_ROUTE_SITE","EXEC:SCP0006_GET_PROJECT_ROUTE_SITE, SELECT:SCM_SYS_CALENDAR_M, INSERT:#TBLDYNAMICPIVOT_SCP0006_02, REF:FN_GET_ITEM_OPERATION_GROUP, SELECT:SCM_MST_SITE_ITEM_PRIORITY, SELECT:DM_PLN_MKT_FCST, SELECT:SCM_MST_BOM_SN_V, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCM_MST_SITE, REF:STRING_SPLIT, SELECT:SCM_MST_BOM_ENG_SN, INSERT:#TBLDYNAMICPIVOT_SCP0006_01, REF:FN_GET_DIVISION_NAME, SELECT:DM_PLN_MKT_FCST_RESULT, SELECT:#TBLDYNAMICPIVOT_SCP0006_02, SELECT:SCM_MST_SITE_ITEM, DYNAMIC@SCP0006_GET_PROJECT_ROUTE_SITE, SELECT:SCM_MST_DIVISION"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","button","FindButton","FindButton > FindDataSite","FindDataSite","726","SCP.SCP0006_GET_PROJECT_ROUTE_SITE_82","MATCH","SP SCP0006_GET_PROJECT_ROUTE_SITE_82","EXEC:SCP0006_GET_PROJECT_ROUTE_SITE_82, SELECT:SCM_SYS_CALENDAR_M, INSERT:#TBLDYNAMICPIVOT_SCP0006_03, REF:FN_GET_ITEM_OPERATION_GROUP, SELECT:SCM_MST_SITE_ITEM_PRIORITY, SELECT:DM_PLN_MKT_FCST, SELECT:SCM_MST_BOM_SN_V, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCM_MST_SITE, REF:STRING_SPLIT, SELECT:SCM_MST_BOM_ENG_SN, INSERT:#TBLDYNAMICPIVOT_SCP0006_INACTIVE, REF:FN_GET_SCP_ITEM_INACTIVE, INSERT:#TBLDYNAMICPIVOT_SCP0006_02, REF:FN_GET_DIVISION_NAME, SELECT:DM_PLN_MKT_FCST_RESULT, SELECT:#TBLDYNAMICPIVOT_SCP0006_03, SELECT:#TBLDYNAMICPIVOT_SCP0006_INACTIVE, INSERT:#TBLDYNAMICPIVOT_SCP0006_04, SELECT:SCP_OPMZ_LOOKUP_MASTER_DETAIL, SELECT:#TBLDYNAMICPIVOT_SCP0006_02, INSERT:#TBLDYNAMICPIVOT_SCP0006_02_TEMP, DELETE:#TBLDYNAMICPIVOT_SCP0006_02, SELECT:#TBLDYNAMICPIVOT_SCP0006_02_TEMP, SELECT:#TBLDYNAMICPIVOT_SCP0006_04, DYNAMIC@SCP0006_GET_PROJECT_ROUTE_SITE_82, SELECT:SCM_MST_ITEM_CLASS_SN, SELECT:SCM_MST_DIVISION"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","button","FindButton","FindButton > FindDataSite","FindDataSite","730","SCP.SCP0006_GET_PROJECT_ROUTE_SITE","MATCH","SP SCP0006_GET_PROJECT_ROUTE_SITE","EXEC:SCP0006_GET_PROJECT_ROUTE_SITE, SELECT:SCM_SYS_CALENDAR_M, INSERT:#TBLDYNAMICPIVOT_SCP0006_02, REF:FN_GET_ITEM_OPERATION_GROUP, SELECT:SCM_MST_SITE_ITEM_PRIORITY, SELECT:DM_PLN_MKT_FCST, SELECT:SCM_MST_BOM_SN_V, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCM_MST_SITE, REF:STRING_SPLIT, SELECT:SCM_MST_BOM_ENG_SN, INSERT:#TBLDYNAMICPIVOT_SCP0006_01, REF:FN_GET_DIVISION_NAME, SELECT:DM_PLN_MKT_FCST_RESULT, SELECT:#TBLDYNAMICPIVOT_SCP0006_02, SELECT:SCM_MST_SITE_ITEM, DYNAMIC@SCP0006_GET_PROJECT_ROUTE_SITE, SELECT:SCM_MST_DIVISION"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","button","SaveButton","SaveButton > SaveDataPlant > SaveData > SetQueryInfoGetPlant > GetQueryInfoGetPlant","GetQueryInfoGetPlant","792","SCP.SCP0006_GET_PROJECT_ROUTE_PLANT","MATCH","SP SCP0006_GET_PROJECT_ROUTE_PLANT","EXEC:SCP0006_GET_PROJECT_ROUTE_PLANT, REF:FN_CHAR_TO_DATE, SELECT:SCM_MST_SITE_ITEM_PRIORITY, SELECT:SCM_MST_SITE, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_LINE_HIERARCHY_V_SN"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","button","SaveButton","SaveButton > SaveDataPlant > SaveData > SetQueryInfoGetBOM > GetQueryInfoGetBOM","GetQueryInfoGetBOM","757","SCP.SCP0006_GET_PROJECT_ROUTE_BOM_82","MATCH","SP SCP0006_GET_PROJECT_ROUTE_BOM_82","EXEC:SCP0006_GET_PROJECT_ROUTE_BOM_82, SELECT:SCP_MST_ITEM_GROUP_DETAIL, INSERT:#TBLDYNAMICPIVOT_SCP0006_BOM_82, REF:FN_GET_ITEM_NICKNAME, SELECT:SCM_MST_SITE_ITEM_PRIORITY, SELECT:SCM_MST_SITE, SELECT:SCM_MST_BOM_SN_V, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, REF:STRING_SPLIT, SELECT:SCM_MST_BOM_ENG_SN, SELECT:#TBLDYNAMICPIVOT_SCP0006_BOM_82"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","button","SaveButton","SaveButton > SaveDataPlant > SaveData > SetQueryInfoGetBOM > GetQueryInfoGetBOM","GetQueryInfoGetBOM","761","SCP.SCP0006_GET_PROJECT_ROUTE_BOM","MATCH","SP SCP0006_GET_PROJECT_ROUTE_BOM","EXEC:SCP0006_GET_PROJECT_ROUTE_BOM, SELECT:SCP_MST_ITEM_GROUP_DETAIL, INSERT:#TBLDYNAMICPIVOT_SCP0006_BOM, REF:FN_GET_ITEM_NICKNAME, SELECT:SCM_MST_SITE_ITEM_PRIORITY, SELECT:SCM_MST_SITE, SELECT:SCM_MST_BOM_SN_V, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, REF:STRING_SPLIT, SELECT:SCM_MST_BOM_ENG_SN, SELECT:#TBLDYNAMICPIVOT_SCP0006_BOM"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","button","SaveButton","SaveButton > SaveDataPlant > SaveData > SetQueryInfoSavePlant > GetQueryInfoSavePlant","GetQueryInfoSavePlant","823","SCP.SCP0006_SAVE_PROJECT_ROUTE_PLANT","MATCH","SP SCP0006_SAVE_PROJECT_ROUTE_PLANT","EXEC:SCP0006_SAVE_PROJECT_ROUTE_PLANT, EXEC:PR_SCM_SYS_LOG_BATCH, REF:STRING_SPLIT, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_SITE, MERGE:SCM_MST_SITE_ITEM, UPDATE:SCM_MST_SITE_ITEM_PRIORITY, INSERT:SCM_MST_SITE_ITEM_PRIORITY, INSERT:#TBLSCP0006_SAVE_CP, SELECT:SCM_MST_SITE_ITEM_PRIORITY, EXEC:PR_SCM_MST_SITE_ITEM_HIST, EXEC:PR_SCM_MST_SITE_ITEM_PRIORITY_HIST, SELECT:SCP_MST_FINAL_ITEM, INSERT:#TBLSCP0006_SAVE_CA_BOM_ITEMS, SELECT:SCM_MST_BOM_SN_V, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCM_MST_BOM_ENG_SN, INSERT:#TBLSCP0006_SAVE_CA_BOM_ITEMS_FINAL, SELECT:#TBLSCP0006_SAVE_CA_BOM_ITEMS, INSERT:#TBLSCP0006_SAVE_CA_CURR, SELECT:#TBLSCP0006_SAVE_CP, SELECT:#TBLSCP0006_SAVE_CA_BOM_ITEMS_FINAL, INSERT:#TBLSCP0006_SAVE_CA_ALL, SELECT:#TBLSCP0006_SAVE_CA_CURR, INSERT:#TBLSCP0006_SAVE_CA_OLD_ITEM, INSERT:#TBLSCP0006_SAVE_CA_OLD_SCM_MST_SITE_ITEM_PRIORITY, INSERT:SCM_MST_SITE_ITEM_H, SELECT:#TBLSCP0006_SAVE_CA_OLD_ITEM, DELETE:SCM_MST_SITE_ITEM_PRIORITY, DELETE:SMSIP, SELECT:#TBLSCP0006_SAVE_CA_ALL, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCM_MST_SITE_ITEM_PRIORITY_H"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","unreached","(진입점 미연결)","GetDayRange","GetDayRange","1134","SCP.GET_DATE_RANGE_1MONTH","MATCH","[statement] foxquery_sql\SCP.GET_DATE_RANGE_1MONTH.sql","SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","unreached","(진입점 미연결)","<field:dtYesOrNo>","<field:dtYesOrNo>","54","biz:CommonData.YesOrNo","BIZ_MATCH","",""
```

### FILE events.csv (10 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","346","this.btnItemId","Click","btnItemId_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","382","this.btnProject","Click","btnProject_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","802","this","Load","SCP0006_ProjectRoute_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute",".ctor","193","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","InitEvent","221","dsdm","Changed","spdPlant_Change","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","InitEvent","225","cboDivision","SelectedIndexChanged","ClbDivision_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","InitEvent","227","spdMain","CellDoubleClick","spdSite_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","InitEvent","228","spdBOM","CellDoubleClick","spdBOM_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","InitEvent","229","this.btnAllFind","Click","btnAllFind_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","InitEvent","231","spdPlant","CellDoubleClick","spdPlant_CellDoubleClick","+="
```

### FILE controls.csv (35 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","usrLayoutControl1","GSCM.Windows.Forms.Controls.UsrLayoutControl","","32"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","layoutControlGroup1","DevExpress.XtraLayout.LayoutControlGroup","","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","cboDivision","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","clbSalesSite","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","cboStatus","GSCM.Windows.Forms.Controls.UsrComboBox","usrLayoutControl2","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","drpPeriod","GSCM.Windows.Forms.Controls.UsrMonthRangePicker","usrLayoutControl2","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","txtItemId","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","btnItemId","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","btnProject","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","txtProject","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","btnAllFind","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","layoutControlItem4","DevExpress.XtraLayout.LayoutControlItem","","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","emptySpaceItem4","DevExpress.XtraLayout.EmptySpaceItem","","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","Model","DevExpress.XtraLayout.LayoutControlItem","","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","layoutControlItem11","DevExpress.XtraLayout.LayoutControlItem","","49"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","Project","DevExpress.XtraLayout.LayoutControlItem","","50"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","51"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","emptySpaceItem2","DevExpress.XtraLayout.EmptySpaceItem","","52"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","Period","DevExpress.XtraLayout.LayoutControlItem","","53"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","layoutControlItem2","DevExpress.XtraLayout.LayoutControlItem","","54"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","Status","DevExpress.XtraLayout.LayoutControlItem","","55"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","layoutControlItem1","DevExpress.XtraLayout.LayoutControlItem","","56"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","layoutControlItem5","DevExpress.XtraLayout.LayoutControlItem","","57"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","emptySpaceItem3","DevExpress.XtraLayout.EmptySpaceItem","","58"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","spdBOM","FarPoint.Win.Spread.FpSpread","splitContainer2.Panel1","59"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","spdBOM_Sheet1","FarPoint.Win.Spread.SheetView","","60"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","spdPlant_Sheet1","FarPoint.Win.Spread.SheetView","","61"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","spdPlant","FarPoint.Win.Spread.FpSpread","splitContainer2.Panel2","62"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","splitContainer1","System.Windows.Forms.SplitContainer","this","63"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","spdMain","FarPoint.Win.Spread.FpSpread","splitContainer1.Panel1","64"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","65"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","splitContainer2","System.Windows.Forms.SplitContainer","splitContainer1.Panel2","66"
```

### FILE props.csv (70 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","109","usrLayoutControl1","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","113","usrLayoutControl1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","122","layoutControlGroup1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","127","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","130","usrConditionPanel1","Size","new System.Drawing.Size(1321, 70)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","132","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","146","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","150","usrLayoutControl2","Size","new System.Drawing.Size(1321, 70)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","152","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","186","cboDivision","Size","new System.Drawing.Size(237, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","222","clbSalesSite","Size","new System.Drawing.Size(177, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","236","cboStatus","Size","new System.Drawing.Size(185, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","274","drpPeriod","Size","new System.Drawing.Size(237, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","308","txtItemId","Size","new System.Drawing.Size(135, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","341","btnItemId","Size","new System.Drawing.Size(39, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","377","btnProject","Size","new System.Drawing.Size(39, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","414","txtProject","Size","new System.Drawing.Size(143, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","447","btnAllFind","Size","new System.Drawing.Size(98, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","450","btnAllFind","Text","""Input All"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","474","layoutControlGroup2","Size","new System.Drawing.Size(1321, 74)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","479","layoutControlItem4","Control","this.btnProject"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","484","layoutControlItem4","Size","new System.Drawing.Size(43, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","496","emptySpaceItem4","Size","new System.Drawing.Size(186, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","501","Model","Control","this.txtItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","504","Model","Size","new System.Drawing.Size(188, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","509","layoutControlItem11","Control","this.btnItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","514","layoutControlItem11","Size","new System.Drawing.Size(43, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","523","Project","Control","this.txtProject"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","526","Project","Size","new System.Drawing.Size(196, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","534","emptySpaceItem1","Size","new System.Drawing.Size(346, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","542","emptySpaceItem2","Size","new System.Drawing.Size(427, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","547","Period","Control","this.drpPeriod"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","550","Period","Size","new System.Drawing.Size(290, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","555","layoutControlItem2","Control","this.clbSalesSite"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","558","layoutControlItem2","Size","new System.Drawing.Size(238, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","559","layoutControlItem2","Text","""Sales Site"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","566","Status","Control","this.cboStatus"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","569","Status","Size","new System.Drawing.Size(238, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","574","layoutControlItem1","Control","this.cboDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","577","layoutControlItem1","Size","new System.Drawing.Size(290, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","578","layoutControlItem1","Text","""Division*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","583","layoutControlItem5","Control","this.btnAllFind"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","589","layoutControlItem5","Size","new System.Drawing.Size(102, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","599","emptySpaceItem3","Size","new System.Drawing.Size(15, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","605","spdBOM","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","610","spdBOM","Size","new System.Drawing.Size(556, 311)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","697","spdPlant","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","702","spdPlant","Size","new System.Drawing.Size(761, 311)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","708","splitContainer1","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","711","splitContainer1","Orientation","System.Windows.Forms.Orientation.Horizontal"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","720","splitContainer1","Size","new System.Drawing.Size(1321, 622)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","721","splitContainer1","SplitterDistance","307"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","727","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","732","spdMain","Size","new System.Drawing.Size(1321, 307)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","778","splitContainer2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","789","splitContainer2","Size","new System.Drawing.Size(1321, 311)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","790","splitContainer2","SplitterDistance","556"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","801","this","Text","""SCP0006_ProjectRoute"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","InitSpread","320","col","Visible","!isDivision82"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","InitSpread","323","col","Visible","!isDivision82"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","InitSpread","331","col","Visible","!isDivision82"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","SetChangedControl","1090","clbSalesSite","Enabled","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","SetChangedControl","1091","txtProject","Text",""""""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","SetChangedControl","1092","txtProject","Enabled","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","SetChangedControl","1093","btnProject","Enabled","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","SetChangedControl","1098","clbSalesSite","Enabled","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","SetChangedControl","1099","txtProject","Enabled","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","SetChangedControl","1100","btnProject","Enabled","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","btnProject_Click","1287","txtProject","Text","sProjectCode"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","btnItemId_Click","1310","txtItemId","Text","sItemId"
```

### FILE grid_effective.csv (47 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"BOM Explosion","META+코드연결","ALT_PRIORITY","SCP PLAN","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOM Explosion","META+코드연결","CELL_TYPE","Cell Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOM Explosion","META+코드연결","DIVISION_ID","Division ID","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"BOM Explosion","META+코드연결","ELECTRODE_TYPE","Electrode Type","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"BOM Explosion","META+코드연결","ITEM_ID","Item Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOM Explosion","META+코드연결","ITEM_NAME","Item","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOM Explosion","META+코드연결","OPERATION_GROUP","Operation Group","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOM Explosion","META+코드연결","OPERATION_GROUP_ID","OPERATION_GROUP_ID","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"BOM Explosion","META+코드연결","PRIMARY_PLANT","Primary Plant","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOM Explosion","META+코드연결","PROJECT_CODE","Project","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"BOM Explosion","META+코드연결","SCM_SITE_ID","Sales Site","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Main","META+코드연결","DIVISION_ID","Division","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Main","META+코드연결","DIVISION_NAME","Division","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Main","META+코드연결","ITEM_ID","Model","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Main","META+코드연결","NICK_NAME","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Main","META+코드연결","NO_DEMAND","NO_DEMAND","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Main","META+코드연결","PLANT_PER_ITEM","Plant/Item","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Main","META+코드연결","PROJECT_CODE","Project","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Main","META+코드연결","SALES_MODEL","Sales Model","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Main","META+코드연결","SCM_SITE_ID","Sales Site Code","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Main","META+코드연결","SCM_SITE_NAME","Sales Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Assign","META+코드연결","CREATED_BY","Created By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Assign","META+코드연결","CREATION_DATE","Creation Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Assign","META+코드연결","DIVISION_ID","Division ID","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Plant Assign","META+코드연결","FROM_YYYYMMDD","FROM*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Assign","META+코드연결","IS_PASS_N1","N1","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Plant Assign","META+코드연결","IS_PASS_N2","N2","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Plant Assign","META+코드연결","IS_PASS_N3","N3","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Plant Assign","META+코드연결","IS_PASS_N4","N4","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Plant Assign","META+코드연결","IS_PASS_N5","N5","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Plant Assign","META+코드연결","IS_PASS_N6","N6","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Plant Assign","META+코드연결","IS_PASS_N7","N7","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Plant Assign","META+코드연결","ITEM_ID","Item Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Assign","META+코드연결","LAST_UPDATE_DATE","Last Update Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Assign","META+코드연결","LAST_UPDATED_BY","Last Updated By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Assign","META+코드연결","OPERATION_GROUP_ID","OPERATION_GROUP_ID","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Plant Assign","META+코드연결","OPERATION_ID","OPERATION_ID","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Plant Assign","META+코드연결","ORG_FROM_YYYYMMDD","ORG_FROM_YYYYMMDD","META","선택","선택","선택","선택","선택","선택","선택","선택","선택","선택","선택","선택","선택","선택"
"Plant Assign","META+코드연결","ORG_TO_YYYYMMDD","ORG_TO_YYYYMMDD","META","선택","선택","선택","선택","선택","선택","선택","선택","선택","선택","선택","선택","선택","선택"
"Plant Assign","META+코드연결","PLANT_ID","PLANT_ID","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Plant Assign","META+코드연결","PLANT_SITE_ID","Plant Site*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Assign","META+코드연결","PRIORITY","Priority*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Assign","META+코드연결","PRIORITY_SEQ","PRIORITY_SEQ","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Plant Assign","META+코드연결","PROJECT_CODE","Project","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Plant Assign","META+코드연결","SCM_SITE_ID","SCM_SITE_ID","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Plant Assign","META+코드연결","TO_YYYYMMDD","TO*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Assign","META+코드연결","VALID_YN","Valid*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
```

### FILE grid_code.csv (32 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","CreateSpread","272","Main","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Main ¦ Main ¦ 1 ¦ 1 ¦ 35","","","spdMain ¦ SpdSheet.shtSite ¦ SpdSheet.shtSite ¦ 1 ¦ 1 ¦ 35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","CreateSpread","273","0","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ 0","","","spdMain.Name ¦ 0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","CreateSpread","275","BOM Explosion","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ BOM Explosion ¦ BOM Explosion ¦ 1 ¦ 1 ¦ 35","","","spdBOM ¦ SpdSheet.shtBOM ¦ SpdSheet.shtBOM ¦ 1 ¦ 1 ¦ 35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","CreateSpread","276","0","SHEET","GetSheetInfo","EXPR","","","","{?spdBOM.Name} ¦ 0","","","spdBOM.Name ¦ 0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","CreateSpread","278","Plant Assign","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Plant Assign ¦ Plant Assign ¦ 1 ¦ 1 ¦ 35","","","spdPlant ¦ SpdSheet.shtPlant ¦ SpdSheet.shtPlant ¦ 1 ¦ 1 ¦ 35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","CreateSpread","279","0","SHEET","GetSheetInfo","EXPR","","","","{?spdPlant.Name} ¦ 0","","","spdPlant.Name ¦ 0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","CreateSpread","281","0","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","InitSpread","301","","SHEET","InitSheet","EXPR","","","","{?spreadInfo.SheetName}","","if(spreadInfo.SheetName == ""Main"")","spreadInfo.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","InitSpread","317","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:spreadInfo} ¦ 1","siObj,iColumnHeaderRowCount","if(spreadInfo.SheetName == ""Main"")","spreadInfo ¦ 1"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","InitSpread","346","","SHEET","InitSheet","EXPR","","","","{?spreadInfo.SheetName}","","if(spreadInfo.SheetName == ""BOM Explosion"")","spreadInfo.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","InitSpread","362","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:spreadInfo} ¦ 1","siObj,iColumnHeaderRowCount","if(spreadInfo.SheetName == ""BOM Explosion"")","spreadInfo ¦ 1"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","InitSpread","368","","SHEET","InitSheet","EXPR","","","","{?spreadInfo.SheetName}","","if(spreadInfo.SheetName == ""Plant Assign"")","spreadInfo.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","InitSpread","411","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:spreadInfo} ¦ 1","siObj,iColumnHeaderRowCount","if(spreadInfo.SheetName == ""Plant Assign"")","spreadInfo ¦ 1"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","SetCalendar","429","","COLUMN","AddNumColumn","DB_DRIVEN","{?a.Field<string>(DefColumns.YYYYMM_NAME)}","{?a.Field<string>(DefColumns.YYYYMM)}","","{?a.Field<string>(DefColumns.YYYYMM_NAME)} ¦ {?a.Field<string>(DefColumns.YYYYMM)} ¦ {?FPMerge.None} ¦ 75 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","foreach(a in dtCalendar.AsEnumerable())","sYYYYMM_NAME ¦ sYYYYMM ¦ FPMerge.None ¦ 75 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","EditButton","515","","SHEET","GetSheetInfo","EXPR","","","","{?spdPlant.Name} ¦ {?fps.ActiveSheetIndex}","","if(fps != null) ⟫ if(fps.Name == ""spdPlant"")","spdPlant.Name ¦ fps.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","InitSpreadSite","562","Main","SHEET","ChangeSheet","HARDCODED","","","","Main","","","SpdSheet.shtSite"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","InitSpreadBOM","568","BOM Explosion","SHEET","ChangeSheet","HARDCODED","","","","BOM Explosion","","","SpdSheet.shtBOM"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","InitSpreadPlant","574","Plant Assign","SHEET","ChangeSheet","HARDCODED","","","","Plant Assign","","","SpdSheet.shtPlant"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","AfterFindDataSite","586","0","SHEET","GetSheetInfo","EXPR","","","","{?spdBOM.Name} ¦ 0","","","spdBOM.Name ¦ 0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","AfterFindDataSite","587","0","SHEET","GetSheetInfo","EXPR","","","","{?spdPlant.Name} ¦ 0","","","spdPlant.Name ¦ 0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","628","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","629","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","630","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","631","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","668","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","669","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","670","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","671","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","750","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","751","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","752","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs","SCP0006_ProjectRoute","InitializeComponent","753","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (14 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","AfterSaveDataPlant","650","result.Tables[0].Rows[0]","result_code","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","AfterSaveDataPlant","652","result.Tables[0].Rows[0]","result_cnt","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","SetChangedPeriod","1119","dt.Rows[0]","FROM_VALUE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","SetChangedPeriod","1120","dt.Rows[0]","TO_VALUE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","ChkPlantOs","1339","dtChkSite.Rows[0]","packer_item_id_suffix","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","ChkPlantOs","1340","dtChkSite.Rows[0]","company_id","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","ChkPlantOs","1341","dtChkSite.Rows[0]","division_id","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","checkValidN0","1492","dtChkSite.Rows[0]","packer_item_id_suffix","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","checkValidN0","1497","dtChkSite.Rows[0]","packer_item_id_suffix","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","checkValidN0","1499","dtChkSite.Rows[0]","company_id","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","checkValidN0","1500","dtChkSite.Rows[0]","division_id","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","checkValidN0","1501","dtChkSite.Rows[0]","site_id","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","checkValidN6","1872","row","VALID_YN","Field"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs","SCP0006_ProjectRoute","checkValidN6","1872","row","ORG_TO_YYYYMMDD","Field"
```

### FILE commented_calls.csv (0 rows)
```csv
"variant","file","line","kind","candidate","key","status"
```

# SCP0001 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.csproj | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.csproj | 2274 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.csproj | 458 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| event:dsdm.Changed | Dsdm_Changed | 1596 | biz:CommonData.CommonDataList [code=SaleSiteByDivision] | BIZ_MATCH |  |
| button:FindButton | FindButton > FindData_Main | 652 | SCP.SCP0001_GET_PLANT_SITE | MATCH | SP SCP0001_GET_PLANT_SITE |
| button:SaveButton | SaveButton > SaveData > FindData_Main | 652 | SCP.SCP0001_GET_PLANT_SITE | MATCH | SP SCP0001_GET_PLANT_SITE |
| button:SaveButton | SaveButton > SaveData > FindData_Sub | 747 | SCP.SCP0001_GET_LOCATION | MATCH | SP SCP0001_GET_LOCATION |
| button:SaveButton | SaveButton > SaveData > FindData_SubCustomer | 803 | DM.DM0004_GET_SALES_SITE_CUSTOMER_DATA | MATCH | SP DM0004_GET_SALES_SITE_CUSTOMER_DATA |
| button:SaveButton | SaveButton > SaveData > FindData_LocationOSP | 864 | SCP.SCP0001_GET_LOCATION_OSP | MATCH | SP SCP0001_GET_LOCATION_OSP |
| button:SaveButton | SaveButton > SaveData | 1001 | SCP.SCP0001_SAVE_PLANT_SITE | MATCH | SP SCP0001_SAVE_PLANT_SITE |
| button:SaveButton | SaveButton > SaveData | 1167 | SCP.SCP0001_SAVE_LOCATION | MATCH | SP SCP0001_SAVE_LOCATION |
| button:SaveButton | SaveButton > SaveData | 1294 | SCP.SCP0001_SAVE_PLANT_SITE_CUSTOMER_DATA | MATCH | SP SCP0001_SAVE_PLANT_SITE_CUSTOMER_DATA |
| button:SaveButton | SaveButton > SaveData | 1383 | SCP.SCP0001_SAVE_LOCATION_OSP | MATCH | SP SCP0001_SAVE_LOCATION_OSP |
| event:this.Load | Form_Load > InitControls | 266 | biz:CommonData.YesOrNo | BIZ_MATCH |  |
| event:this.Load | Form_Load > InitControls | 267 | biz:CommonData.YesOrNo | BIZ_MATCH |  |
| event:this.spdMain.CellClick | SpdMain_CellClick | 1658 | biz:CommonData.CommonDataList_SCP_ALL [code=LINK_PLANT_SITE_CODE] | BIZ_MATCH |  |
| event:this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_Sub | 747 | SCP.SCP0001_GET_LOCATION | MATCH | SP SCP0001_GET_LOCATION |
| event:this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_SubCustomer | 803 | DM.DM0004_GET_SALES_SITE_CUSTOMER_DATA | MATCH | SP DM0004_GET_SALES_SITE_CUSTOMER_DATA |
| event:this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_LocationOSP | 864 | SCP.SCP0001_GET_LOCATION_OSP | MATCH | SP SCP0001_GET_LOCATION_OSP |
| event:this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick | 1680 | biz:CommonData.CommonDataList [code=BuildingByPlant] | BIZ_MATCH |  |
| event:this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick | 1691 | biz:CommonData.CommonDataList [code=StorageID] | BIZ_MATCH |  |
| event:this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick | 1693 | biz:CommonData.CommonDataList [code=Location] | BIZ_MATCH |  |
| event:this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick | 1695 | biz:CommonData.CommonDataList [code=OperationByBuilding] | BIZ_MATCH |  |
| event:this.spdSub.ComboSelChange | SpdSub_ComboSelChange | 1923 | biz:CommonData.CommonDataList [code=SaleSiteByDivision] | BIZ_MATCH |  |
| unreached:(진입점 미연결) | <field:dtYesOrNo> | 52 | biz:CommonData.YesOrNo | BIZ_MATCH |  |
| unreached:(진입점 미연결) | <field:dtCountryTypeCode> | 53 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| unreached:(진입점 미연결) | <field:dtProdType> | 54 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| unreached:(진입점 미연결) | <field:dtFPPlanPeriod> | 55 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| unreached:(진입점 미연결) | <field:dtPlanPeriod> | 56 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| unreached:(진입점 미연결) | <field:dtBuildingByPlant> | 57 | biz:CommonData.CommonDataList [code=BuildingByPlant] | BIZ_MATCH |  |
| unreached:(진입점 미연결) | <field:dtElectrodeType> | 59 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| unreached:(진입점 미연결) | <field:dtStorage> | 60 | biz:CommonData.CommonDataList [code=StorageID] | BIZ_MATCH |  |
| unreached:(진입점 미연결) | <field:dtLocation> | 62 | biz:CommonData.CommonDataList [code=Location] | BIZ_MATCH |  |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| biz:CommonData.CommonDataList [code=BuildingByPlant] | BIZ_MATCH | 2 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_MST_FACTORY_SN, UP_FX_GetCommonDataList:REF:STRING_SPLIT |
| biz:CommonData.CommonDataList [code=Location] | BIZ_MATCH | 2 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER, UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |
| biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH | 5 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER, UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |
| biz:CommonData.CommonDataList [code=OperationByBuilding] | BIZ_MATCH | 1 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_MST_LINE_SN, UP_FX_GetCommonDataList:SELECT:SCM_MST_OPERATION_SN, UP_FX_GetCommonDataList:REF:STRING_SPLIT |
| biz:CommonData.CommonDataList [code=SaleSiteByDivision] | BIZ_MATCH | 2 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_MST_SITE, UP_FX_GetCommonDataList:REF:STRING_SPLIT |
| biz:CommonData.CommonDataList [code=StorageID] | BIZ_MATCH | 2 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_MST_SLOC, UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |
| biz:CommonData.CommonDataList_SCP_ALL [code=LINK_PLANT_SITE_CODE] | BIZ_MATCH | 1 |  |  | 코드분기 UP_FX_GetCommonDataList_SCP_ALL:SELECT:SCM_MST_SITE, UP_FX_GetCommonDataList_SCP_ALL:SELECT:SCM_MST_PLANT_SN |
| biz:CommonData.YesOrNo | BIZ_MATCH | 3 |  |  |  |
| DM.DM0004_GET_SALES_SITE_CUSTOMER_DATA | MATCH | 1 | SP DM0004_GET_SALES_SITE_CUSTOMER_DATA | EXEC:DM0004_GET_SALES_SITE_CUSTOMER_DATA, REF:FN_GET_DEPT_LIST, SELECT:SCM_MST_SITE_CUSTOMER, SELECT:SCM_MST_CUSTOMER, SELECT:SCM_MST_SITE, SELECT:TB_FX_USER, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |  |
| SCP.SCP0001_GET_LOCATION | MATCH | 1 | SP SCP0001_GET_LOCATION | EXEC:SCP0001_GET_LOCATION, SELECT:SCM_MST_LOCATION, SELECT:SCM_MST_FACTORY_SN, SELECT:SCM_MST_OPERATION_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |  |
| SCP.SCP0001_GET_LOCATION_OSP | MATCH | 1 | SP SCP0001_GET_LOCATION_OSP | EXEC:SCP0001_GET_LOCATION_OSP, SELECT:SCM_MST_OSP_SLOC, SELECT:SCM_MST_SITE |  |
| SCP.SCP0001_GET_PLANT_SITE | MATCH | 1 | SP SCP0001_GET_PLANT_SITE | EXEC:SCP0001_GET_PLANT_SITE, SELECT:SCM_MST_SITE, SELECT:SCM_MST_DIVISION, SELECT:SCM_MST_PLANT_SN, SELECT:SCM_MST_VENDOR, SELECT:SCM_PLANT_M_SN, REF:STRING_SPLIT |  |
| SCP.SCP0001_SAVE_LOCATION | MATCH | 1 | SP SCP0001_SAVE_LOCATION | EXEC:SCP0001_SAVE_LOCATION, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, EXEC:PR_SCM_MST_LOCATION_HIST, MERGE:SCM_MST_LOCATION, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCM_MST_LOCATION_H |  |
| SCP.SCP0001_SAVE_LOCATION_OSP | MATCH | 1 | SP SCP0001_SAVE_LOCATION_OSP | EXEC:SCP0001_SAVE_LOCATION_OSP, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, EXEC:PR_SCM_MST_LOCATION_OSP_HIST, MERGE:SCM_MST_OSP_SLOC, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCM_MST_OSP_SLOC_H |  |
| SCP.SCP0001_SAVE_PLANT_SITE | MATCH | 1 | SP SCP0001_SAVE_PLANT_SITE | EXEC:SCP0001_SAVE_PLANT_SITE, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCM_MST_SITE_SN, EXEC:PR_SCM_MST_SITE_HIST, EXEC:SCP0001_SAVE_SCM_MST_VENDOR, MERGE:SCM_MST_SITE, REF:FN_GET_CALC_SHIP_FROZEN_DAY_CNT, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCM_MST_SITE_H, UPDATE:A, SELECT:SCM_MST_VENDOR, SELECT:SCM_PLANT_M_SN |  |
| SCP.SCP0001_SAVE_PLANT_SITE_CUSTOMER_DATA | MATCH | 1 | SP SCP0001_SAVE_PLANT_SITE_CUSTOMER_DATA | EXEC:SCP0001_SAVE_PLANT_SITE_CUSTOMER_DATA, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, EXEC:PR_DM_MST_SITE_CUSTOMER_HIST, SELECT:SCM_MST_SITE_CUSTOMER, UPDATE:SCM_MST_SITE_CUSTOMER, INSERT:SCM_MST_SITE_CUSTOMER, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCM_MST_SITE_CUSTOMER_H |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| DefineProperty | drRow1 | CODE, NAME |
| DefineProperty | drRow2 | CODE, NAME |
| FindData_SubCustomer | UserInfoContext.Current | NowGroupID |
| InsertRow | dtPlanPeriod.Select().Where(c => c["code"].ToString() == DefColumns.SHIP_FROZEN).FirstOrDefault() | NAME |
| InsertRow | c | code |
| InsertRow | dtPlanPeriod.Select().Where(c => c["code"].ToString() == DefColumns.PROD_FROZEN).FirstOrDefault() | NAME |
| InsertRow | dtPlanPeriod.Select().Where(c => c["code"].ToString() == DefColumns.FP_PLAN_PERIOD).FirstOrDefault() | NAME |
| RefreshDetailSalesSite | UserInfoContext.Current | NowGroupID |
| SpdSub_ClipboardPasted | dtLocation.Select().Where(c => c["name"].ToString() == siSub.ActiveSheet.Cells[iRow, iCol].Text).FirstOrDefault() | CODE |
| SpdSub_ClipboardPasted | c | name |
| SpdSub_ClipboardPasted | dtBuildingByPlant.Select().Where(c => c["name"].ToString() == siSub.ActiveSheet.Cells[iRow, iCol].Text).FirstOrDefault() | CODE |
| SpdSub_ClipboardPasted | dtOperation.Select().Where(c => c["name"].ToString() == siSub.ActiveSheet.Cells[iRow, iCol].Text).FirstOrDefault() | CODE |
| SpdSub_ClipboardPasted | dtStorage.Select().Where(c => c["name"].ToString() == siSub.ActiveSheet.Cells[iRow, iCol].Text).FirstOrDefault() | CODE |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| DataBind | InitControls:266, InitControls:267 | UsrComboBox.DataBind | CODE, NAME |
| GetCheckedListValue | RefreshPlantSite:280, RefreshPlant:286, RefreshOperation:292, RefreshDetailSalesSite:299, RefreshStorageByDivPlant:304, SetChangedControl:310, FindData_Main:636 | CString.GetCheckedListValue | CODE |
| SetSheetHeaderColumn | InitSpread:392, InitSpread:425, InitSpread:447, InitSpread:456 | SpreadInfo.SetSheetHeaderColumn | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |
| SaveData | SaveButton:616 | PersonalSettingPopup.SaveData | DefaultGroupID, Default_GroupID, Language, TimeZone, USER_ID |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this.spdSub | ActiveSheetChanging | spdSub_ActiveSheetChanging | InitializeComponent:349 |
| this.spdSub | CellDoubleClick | spdSub_CellDoubleClick | InitializeComponent:350 |
| this.spdSub | ComboSelChange | SpdSub_ComboSelChange | InitializeComponent:351 |
| this.spdSub | EditChange | spdSub_EditChange | InitializeComponent:352 |
| this.spdSub | TopChange | spdSub_TopChange | InitializeComponent:353 |
| this | Load | Form_Load | .ctor:187 |
| this.spdMain | CellClick | SpdMain_CellClick | .ctor:188 |
| this.spdMain | CellDoubleClick | SpdMain_CellDoubleClick | .ctor:189 |
| this.spdMain | ComboSelChange | SpdMain_ComboSelChange | .ctor:190 |
| this.spdMain | KeyPress | SpdMain_KeyPress | .ctor:191 |
| this.spdSub | CellClick | spdSub_CellClick | .ctor:193 |
| this.spdSub | ComboSelChange | SpdSub_ComboSelChange | .ctor:194 |
| this.spdSub | KeyPress | SpdMain_KeyPress | .ctor:195 |
| this.spdSub | ClipboardPasted | SpdSub_ClipboardPasted | .ctor:196 |
| dsdm | Changed | shtCustomerDataModel_Changed | InitEvent:227 |
| spdSub | ActiveSheetChanged | SpdSub_ActiveSheetChanged | InitEvent:229 |
| clbDivision | SelectedIndexChanged | ClbDivision_SelectedIndexChanged | InitControls:275 |
| dsdm | Changed | Dsdm_Changed | CreateSpread:350 |
| dsdmMain | Changed | spdMainDsdm_Changed | CreateSpread:353 |
| dsdm | Changed | Dsdm_Changed | SpdSub_ComboSelChange:1862 |
| dsdm | Changed | Dsdm_Changed | SpdSub_ComboSelChange:1942 |
| dsdmMain | Changed | spdMainDsdm_Changed | spdMainDsdm_Changed:2248 |
| dsdmMain | Changed | spdMainDsdm_Changed | spdMainDsdm_Changed:2264 |

## 6. 컨트롤 (21개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 5 | layoutControlItem6, layoutControlItem3, layoutControlItem1, layoutControlItem5, layoutControlItem2 |
| FpSpread | 2 | spdMain, spdSub |
| SheetView | 2 | spdMain_Sheet1, spdSub_Sheet1 |
| UsrComboBox | 2 | cboOutsourcing, cboValid |
| TextBox | 2 | txtPlantVendor, txtPlantSite |
| EmptySpaceItem | 2 | emptySpaceItem1, emptySpaceItem3 |
| SplitContainer | 1 | splitContainer1 |
| UsrConditionPanel | 1 | usrConditionPanel1 |
| UsrLayoutControl | 1 | usrLayoutControl1 |
| UsrCheckedList | 1 | clbDivision |
| LayoutControlGroup | 1 | layoutControlGroup1 |
| ImageList | 1 | imageList1 |

## 7. 확인 필요 (0건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 33 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 73 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.TB_FX_Favorite | 13 | dbmeta_dbo_TB_FX_Favorite.csv |
| dbo.TB_FX_GroupMenuAuth | 13 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| dbo.TB_FX_MenuItemInfo | 1 | dbmeta_dbo_TB_FX_MenuItemInfo.csv |
| dbo.TB_FX_ProgramInfo | 1 | dbmeta_dbo_TB_FX_ProgramInfo.csv |
| dbo.TB_FX_SearchCondition | 30 | dbmeta_dbo_TB_FX_SearchCondition.csv |

## 9. 주석/비활성 처리된 호출 (0건, 활성 집계 제외)
| 줄 | 값 | 상태 |
|---:|---|---|

## 10. Division별 Grid 정의 (메타 규칙 전개, 상세 grid_rule.csv)
규칙: DIVISION_ID 빈값=전체 / VISIBLE_FLAG·VALID_YN='Y' / USER_SELECTABLE_FLAG='N'=필수 / DEFAULT_FLAG='Y'=기본 / 그 외=선택. 셀 값은 `필수+기본/선택` 컬럼 수.

| 테이블 | 프로그램 | 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCM_MST_SHEET_COLUMNS | SCP0001 | Customer | 12/0 | 12/0 | 12/0 | 12/0 | 12/0 | 12/0 | 12/0 | 12/0 | 12/0 | 12/0 | 12/0 | 12/0 | 12/0 | 12/0 |
| SCM_MST_SHEET_COLUMNS | SCP0001 | Location | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 |
| SCM_MST_SHEET_COLUMNS | SCP0001 | Location(OSP) | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 |
| SCM_MST_SHEET_COLUMNS | SCP0001 | Plant Site | 27/0 | 27/0 | 27/0 | 27/0 | 27/0 | 27/0 | 27/0 | 27/0 | 27/0 | 27/0 | 27/0 | 27/0 | 27/0 | 27/0 |

실제 SP 실행 결과와 매칭되는 시트가 없습니다 (grid 단계 미실행 또는 시트명 불일치).

## 11. 코드로 정의된 Grid — 구성 방식: **META(프레임워크) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: Plant Site, Location, Customer, Location(OSP)
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumn@InitSpread:392, SetSheetHeaderColumn@InitSpread:425, SetSheetHeaderColumn@InitSpread:447, SetSheetHeaderColumn@InitSpread:456

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| InitializeComponent |  | 120 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 121 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 122 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 123 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |
| InitializeComponent |  | 369 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 370 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 371 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 372 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Customer | META+코드연결 | 12 | 12 | 12 | 12 | 12 | 12 | 12 | 12 | 12 | 12 | 12 | 12 | 12 | 12 |
| Location | META+코드연결 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 |
| Location(OSP) | META+코드연결 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 |
| Plant Site | META+코드연결 | 27 | 27 | 27 | 27 | 27 | 27 | 27 | 27 | 27 | 27 | 27 | 27 | 27 | 27 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (26 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","<field:dtYesOrNo>","52","derived","biz","CommonData.YesOrNo","biz:CommonData.YesOrNo","BIZ_MATCH","","","Data.Common[case Type.YesOrNo:Type.YesOrNo] > Data.CallBizData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","<field:dtCountryTypeCode>","53","derived","biz","CommonData.CommonDataList [code=LookupCommon]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.LookupCommon:Type.LookupCommon] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","<field:dtProdType>","54","derived","biz","CommonData.CommonDataList [code=LookupCommon]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.LookupCommon:Type.LookupCommon] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","<field:dtFPPlanPeriod>","55","derived","biz","CommonData.CommonDataList [code=LookupCommon]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.LookupCommon:Type.LookupCommon] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","<field:dtPlanPeriod>","56","derived","biz","CommonData.CommonDataList [code=LookupCommon]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.LookupCommon:Type.LookupCommon] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","<field:dtBuildingByPlant>","57","derived","biz","CommonData.CommonDataList [code=BuildingByPlant]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.BuildingByPlant:Type.BuildingByPlant] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","<field:dtElectrodeType>","59","derived","biz","CommonData.CommonDataList [code=LookupCommon]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.LookupCommon:Type.LookupCommon] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","<field:dtStorage>","60","derived","biz","CommonData.CommonDataList [code=StorageID]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.StorageID:Type.StorageID] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","<field:dtLocation>","62","derived","biz","CommonData.CommonDataList [code=Location]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.Location:Type.Location] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","InitControls","266","derived","biz","CommonData.YesOrNo","biz:CommonData.YesOrNo","BIZ_MATCH","","","UsrComboBox.DataBind[case Type.YesOrNo:Type.YesOrNo] > Data.Common[case param:Type.YesOrNo] > Data.CallBizData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","InitControls","267","derived","biz","CommonData.YesOrNo","biz:CommonData.YesOrNo","BIZ_MATCH","","","UsrComboBox.DataBind[case Type.YesOrNo:Type.YesOrNo] > Data.Common[case param:Type.YesOrNo] > Data.CallBizData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","FindData_Main","652","ctor","fox","SCP.SCP0001_GET_PLANT_SITE","SCP.SCP0001_GET_PLANT_SITE","MATCH","SP SCP0001_GET_PLANT_SITE","EXEC:SCP0001_GET_PLANT_SITE, SELECT:SCM_MST_SITE, SELECT:SCM_MST_DIVISION, SELECT:SCM_MST_PLANT_SN, SELECT:SCM_MST_VENDOR, SELECT:SCM_PLANT_M_SN, REF:STRING_SPLIT","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","FindData_Sub","747","ctor","fox","SCP.SCP0001_GET_LOCATION","SCP.SCP0001_GET_LOCATION","MATCH","SP SCP0001_GET_LOCATION","EXEC:SCP0001_GET_LOCATION, SELECT:SCM_MST_LOCATION, SELECT:SCM_MST_FACTORY_SN, SELECT:SCM_MST_OPERATION_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","FindData_SubCustomer","803","ctor","fox","DM.DM0004_GET_SALES_SITE_CUSTOMER_DATA","DM.DM0004_GET_SALES_SITE_CUSTOMER_DATA","MATCH","SP DM0004_GET_SALES_SITE_CUSTOMER_DATA","EXEC:DM0004_GET_SALES_SITE_CUSTOMER_DATA, REF:FN_GET_DEPT_LIST, SELECT:SCM_MST_SITE_CUSTOMER, SELECT:SCM_MST_CUSTOMER, SELECT:SCM_MST_SITE, SELECT:TB_FX_USER, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","FindData_LocationOSP","864","ctor","fox","SCP.SCP0001_GET_LOCATION_OSP","SCP.SCP0001_GET_LOCATION_OSP","MATCH","SP SCP0001_GET_LOCATION_OSP","EXEC:SCP0001_GET_LOCATION_OSP, SELECT:SCM_MST_OSP_SLOC, SELECT:SCM_MST_SITE","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","SaveData","1001","ctor","fox","SCP.SCP0001_SAVE_PLANT_SITE","SCP.SCP0001_SAVE_PLANT_SITE","MATCH","SP SCP0001_SAVE_PLANT_SITE","EXEC:SCP0001_SAVE_PLANT_SITE, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCM_MST_SITE_SN, EXEC:PR_SCM_MST_SITE_HIST, EXEC:SCP0001_SAVE_SCM_MST_VENDOR, MERGE:SCM_MST_SITE, REF:FN_GET_CALC_SHIP_FROZEN_DAY_CNT, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCM_MST_SITE_H, UPDATE:A, SELECT:SCM_MST_VENDOR, SELECT:SCM_PLANT_M_SN","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","SaveData","1167","ctor","fox","SCP.SCP0001_SAVE_LOCATION","SCP.SCP0001_SAVE_LOCATION","MATCH","SP SCP0001_SAVE_LOCATION","EXEC:SCP0001_SAVE_LOCATION, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, EXEC:PR_SCM_MST_LOCATION_HIST, MERGE:SCM_MST_LOCATION, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCM_MST_LOCATION_H","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","SaveData","1294","ctor","fox","SCP.SCP0001_SAVE_PLANT_SITE_CUSTOMER_DATA","SCP.SCP0001_SAVE_PLANT_SITE_CUSTOMER_DATA","MATCH","SP SCP0001_SAVE_PLANT_SITE_CUSTOMER_DATA","EXEC:SCP0001_SAVE_PLANT_SITE_CUSTOMER_DATA, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, EXEC:PR_DM_MST_SITE_CUSTOMER_HIST, SELECT:SCM_MST_SITE_CUSTOMER, UPDATE:SCM_MST_SITE_CUSTOMER, INSERT:SCM_MST_SITE_CUSTOMER, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCM_MST_SITE_CUSTOMER_H","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","SaveData","1383","ctor","fox","SCP.SCP0001_SAVE_LOCATION_OSP","SCP.SCP0001_SAVE_LOCATION_OSP","MATCH","SP SCP0001_SAVE_LOCATION_OSP","EXEC:SCP0001_SAVE_LOCATION_OSP, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, EXEC:PR_SCM_MST_LOCATION_OSP_HIST, MERGE:SCM_MST_OSP_SLOC, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCM_MST_OSP_SLOC_H","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","Dsdm_Changed","1596","derived","biz","CommonData.CommonDataList [code=SaleSiteByDivision]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.SaleSiteByDivision:Type.SaleSiteByDivision] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","SpdMain_CellClick","1658","derived","biz","CommonData.CommonDataList_SCP_ALL [code=LINK_PLANT_SITE_CODE]","biz:CommonData.CommonDataList_SCP_ALL","BIZ_MATCH","","","Data_SCP.CallBizCommonDataAll",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","SpdMain_CellDoubleClick","1680","derived","biz","CommonData.CommonDataList [code=BuildingByPlant]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.BuildingByPlant:Type.BuildingByPlant] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","SpdMain_CellDoubleClick","1691","derived","biz","CommonData.CommonDataList [code=StorageID]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.StorageID:Type.StorageID] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","SpdMain_CellDoubleClick","1693","derived","biz","CommonData.CommonDataList [code=Location]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.Location:Type.Location] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","SpdMain_CellDoubleClick","1695","derived","biz","CommonData.CommonDataList [code=OperationByBuilding]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.OperationByBuilding:Type.OperationByBuilding] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","SpdSub_ComboSelChange","1923","derived","biz","CommonData.CommonDataList [code=SaleSiteByDivision]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.SaleSiteByDivision:Type.SaleSiteByDivision] > Data.CallBizCommonData",""
```

### FILE flow.csv (30 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","event","this.spdSub.ComboSelChange","SpdSub_ComboSelChange","SpdSub_ComboSelChange","1923","biz:CommonData.CommonDataList [code=SaleSiteByDivision]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","event","this.Load","Form_Load > InitControls","InitControls","266","biz:CommonData.YesOrNo","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","event","this.Load","Form_Load > InitControls","InitControls","267","biz:CommonData.YesOrNo","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","event","this.spdMain.CellClick","SpdMain_CellClick","SpdMain_CellClick","1658","biz:CommonData.CommonDataList_SCP_ALL [code=LINK_PLANT_SITE_CODE]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","event","this.spdMain.CellDoubleClick","SpdMain_CellDoubleClick","SpdMain_CellDoubleClick","1680","biz:CommonData.CommonDataList [code=BuildingByPlant]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","event","this.spdMain.CellDoubleClick","SpdMain_CellDoubleClick","SpdMain_CellDoubleClick","1695","biz:CommonData.CommonDataList [code=OperationByBuilding]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","event","this.spdMain.CellDoubleClick","SpdMain_CellDoubleClick","SpdMain_CellDoubleClick","1691","biz:CommonData.CommonDataList [code=StorageID]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","event","this.spdMain.CellDoubleClick","SpdMain_CellDoubleClick","SpdMain_CellDoubleClick","1693","biz:CommonData.CommonDataList [code=Location]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","event","this.spdMain.CellDoubleClick","SpdMain_CellDoubleClick > FindData_LocationOSP","FindData_LocationOSP","864","SCP.SCP0001_GET_LOCATION_OSP","MATCH","SP SCP0001_GET_LOCATION_OSP","EXEC:SCP0001_GET_LOCATION_OSP, SELECT:SCM_MST_OSP_SLOC, SELECT:SCM_MST_SITE"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","event","this.spdMain.CellDoubleClick","SpdMain_CellDoubleClick > FindData_SubCustomer","FindData_SubCustomer","803","DM.DM0004_GET_SALES_SITE_CUSTOMER_DATA","MATCH","SP DM0004_GET_SALES_SITE_CUSTOMER_DATA","EXEC:DM0004_GET_SALES_SITE_CUSTOMER_DATA, REF:FN_GET_DEPT_LIST, SELECT:SCM_MST_SITE_CUSTOMER, SELECT:SCM_MST_CUSTOMER, SELECT:SCM_MST_SITE, SELECT:TB_FX_USER, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","event","this.spdMain.CellDoubleClick","SpdMain_CellDoubleClick > FindData_Sub","FindData_Sub","747","SCP.SCP0001_GET_LOCATION","MATCH","SP SCP0001_GET_LOCATION","EXEC:SCP0001_GET_LOCATION, SELECT:SCM_MST_LOCATION, SELECT:SCM_MST_FACTORY_SN, SELECT:SCM_MST_OPERATION_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","event","dsdm.Changed","Dsdm_Changed","Dsdm_Changed","1596","biz:CommonData.CommonDataList [code=SaleSiteByDivision]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","button","FindButton","FindButton > FindData_Main","FindData_Main","652","SCP.SCP0001_GET_PLANT_SITE","MATCH","SP SCP0001_GET_PLANT_SITE","EXEC:SCP0001_GET_PLANT_SITE, SELECT:SCM_MST_SITE, SELECT:SCM_MST_DIVISION, SELECT:SCM_MST_PLANT_SN, SELECT:SCM_MST_VENDOR, SELECT:SCM_PLANT_M_SN, REF:STRING_SPLIT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","button","SaveButton","SaveButton > SaveData","SaveData","1001","SCP.SCP0001_SAVE_PLANT_SITE","MATCH","SP SCP0001_SAVE_PLANT_SITE","EXEC:SCP0001_SAVE_PLANT_SITE, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCM_MST_SITE_SN, EXEC:PR_SCM_MST_SITE_HIST, EXEC:SCP0001_SAVE_SCM_MST_VENDOR, MERGE:SCM_MST_SITE, REF:FN_GET_CALC_SHIP_FROZEN_DAY_CNT, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCM_MST_SITE_H, UPDATE:A, SELECT:SCM_MST_VENDOR, SELECT:SCM_PLANT_M_SN"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","button","SaveButton","SaveButton > SaveData","SaveData","1167","SCP.SCP0001_SAVE_LOCATION","MATCH","SP SCP0001_SAVE_LOCATION","EXEC:SCP0001_SAVE_LOCATION, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, EXEC:PR_SCM_MST_LOCATION_HIST, MERGE:SCM_MST_LOCATION, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCM_MST_LOCATION_H"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","button","SaveButton","SaveButton > SaveData","SaveData","1294","SCP.SCP0001_SAVE_PLANT_SITE_CUSTOMER_DATA","MATCH","SP SCP0001_SAVE_PLANT_SITE_CUSTOMER_DATA","EXEC:SCP0001_SAVE_PLANT_SITE_CUSTOMER_DATA, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, EXEC:PR_DM_MST_SITE_CUSTOMER_HIST, SELECT:SCM_MST_SITE_CUSTOMER, UPDATE:SCM_MST_SITE_CUSTOMER, INSERT:SCM_MST_SITE_CUSTOMER, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCM_MST_SITE_CUSTOMER_H"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","button","SaveButton","SaveButton > SaveData","SaveData","1383","SCP.SCP0001_SAVE_LOCATION_OSP","MATCH","SP SCP0001_SAVE_LOCATION_OSP","EXEC:SCP0001_SAVE_LOCATION_OSP, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, EXEC:PR_SCM_MST_LOCATION_OSP_HIST, MERGE:SCM_MST_OSP_SLOC, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCM_MST_OSP_SLOC_H"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","button","SaveButton","SaveButton > SaveData > FindData_LocationOSP","FindData_LocationOSP","864","SCP.SCP0001_GET_LOCATION_OSP","MATCH","SP SCP0001_GET_LOCATION_OSP","EXEC:SCP0001_GET_LOCATION_OSP, SELECT:SCM_MST_OSP_SLOC, SELECT:SCM_MST_SITE"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","button","SaveButton","SaveButton > SaveData > FindData_SubCustomer","FindData_SubCustomer","803","DM.DM0004_GET_SALES_SITE_CUSTOMER_DATA","MATCH","SP DM0004_GET_SALES_SITE_CUSTOMER_DATA","EXEC:DM0004_GET_SALES_SITE_CUSTOMER_DATA, REF:FN_GET_DEPT_LIST, SELECT:SCM_MST_SITE_CUSTOMER, SELECT:SCM_MST_CUSTOMER, SELECT:SCM_MST_SITE, SELECT:TB_FX_USER, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","button","SaveButton","SaveButton > SaveData > FindData_Sub","FindData_Sub","747","SCP.SCP0001_GET_LOCATION","MATCH","SP SCP0001_GET_LOCATION","EXEC:SCP0001_GET_LOCATION, SELECT:SCM_MST_LOCATION, SELECT:SCM_MST_FACTORY_SN, SELECT:SCM_MST_OPERATION_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","button","SaveButton","SaveButton > SaveData > FindData_Main","FindData_Main","652","SCP.SCP0001_GET_PLANT_SITE","MATCH","SP SCP0001_GET_PLANT_SITE","EXEC:SCP0001_GET_PLANT_SITE, SELECT:SCM_MST_SITE, SELECT:SCM_MST_DIVISION, SELECT:SCM_MST_PLANT_SN, SELECT:SCM_MST_VENDOR, SELECT:SCM_PLANT_M_SN, REF:STRING_SPLIT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","unreached","(진입점 미연결)","<field:dtYesOrNo>","<field:dtYesOrNo>","52","biz:CommonData.YesOrNo","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","unreached","(진입점 미연결)","<field:dtBuildingByPlant>","<field:dtBuildingByPlant>","57","biz:CommonData.CommonDataList [code=BuildingByPlant]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","unreached","(진입점 미연결)","<field:dtStorage>","<field:dtStorage>","60","biz:CommonData.CommonDataList [code=StorageID]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","unreached","(진입점 미연결)","<field:dtLocation>","<field:dtLocation>","62","biz:CommonData.CommonDataList [code=Location]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","unreached","(진입점 미연결)","<field:dtCountryTypeCode>","<field:dtCountryTypeCode>","53","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","unreached","(진입점 미연결)","<field:dtProdType>","<field:dtProdType>","54","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","unreached","(진입점 미연결)","<field:dtFPPlanPeriod>","<field:dtFPPlanPeriod>","55","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","unreached","(진입점 미연결)","<field:dtPlanPeriod>","<field:dtPlanPeriod>","56","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","unreached","(진입점 미연결)","<field:dtElectrodeType>","<field:dtElectrodeType>","59","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
```

### FILE events.csv (23 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","349","this.spdSub","ActiveSheetChanging","spdSub_ActiveSheetChanging","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","350","this.spdSub","CellDoubleClick","spdSub_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","351","this.spdSub","ComboSelChange","SpdSub_ComboSelChange","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","352","this.spdSub","EditChange","spdSub_EditChange","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","353","this.spdSub","TopChange","spdSub_TopChange","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite",".ctor","187","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite",".ctor","188","this.spdMain","CellClick","SpdMain_CellClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite",".ctor","189","this.spdMain","CellDoubleClick","SpdMain_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite",".ctor","190","this.spdMain","ComboSelChange","SpdMain_ComboSelChange","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite",".ctor","191","this.spdMain","KeyPress","SpdMain_KeyPress","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite",".ctor","193","this.spdSub","CellClick","spdSub_CellClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite",".ctor","194","this.spdSub","ComboSelChange","SpdSub_ComboSelChange","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite",".ctor","195","this.spdSub","KeyPress","SpdMain_KeyPress","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite",".ctor","196","this.spdSub","ClipboardPasted","SpdSub_ClipboardPasted","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","InitEvent","227","dsdm","Changed","shtCustomerDataModel_Changed","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","InitEvent","229","spdSub","ActiveSheetChanged","SpdSub_ActiveSheetChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","InitControls","275","clbDivision","SelectedIndexChanged","ClbDivision_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","CreateSpread","350","dsdm","Changed","Dsdm_Changed","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","CreateSpread","353","dsdmMain","Changed","spdMainDsdm_Changed","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","SpdSub_ComboSelChange","1862","dsdm","Changed","Dsdm_Changed","-="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","SpdSub_ComboSelChange","1942","dsdm","Changed","Dsdm_Changed","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","spdMainDsdm_Changed","2248","dsdmMain","Changed","spdMainDsdm_Changed","-="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","spdMainDsdm_Changed","2264","dsdmMain","Changed","spdMainDsdm_Changed","+="
```

### FILE controls.csv (21 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","splitContainer1","System.Windows.Forms.SplitContainer","this","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","spdMain","FarPoint.Win.Spread.FpSpread","splitContainer1.Panel1","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","splitContainer1.Panel1","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","usrLayoutControl1","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","cboOutsourcing","GSCM.Windows.Forms.Controls.UsrComboBox","usrLayoutControl1","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","cboValid","GSCM.Windows.Forms.Controls.UsrComboBox","usrLayoutControl1","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","clbDivision","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl1","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","txtPlantVendor","System.Windows.Forms.TextBox","usrLayoutControl1","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","txtPlantSite","System.Windows.Forms.TextBox","usrLayoutControl1","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","layoutControlGroup1","DevExpress.XtraLayout.LayoutControlGroup","","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","layoutControlItem6","DevExpress.XtraLayout.LayoutControlItem","","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","layoutControlItem3","DevExpress.XtraLayout.LayoutControlItem","","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","layoutControlItem1","DevExpress.XtraLayout.LayoutControlItem","","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","emptySpaceItem3","DevExpress.XtraLayout.EmptySpaceItem","","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","layoutControlItem5","DevExpress.XtraLayout.LayoutControlItem","","49"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","layoutControlItem2","DevExpress.XtraLayout.LayoutControlItem","","50"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","spdSub","FarPoint.Win.Spread.FpSpread","splitContainer1.Panel2","51"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","spdSub_Sheet1","FarPoint.Win.Spread.SheetView","","52"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","imageList1","System.Windows.Forms.ImageList","","53"
```

### FILE props.csv (38 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","77","splitContainer1","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","81","splitContainer1","Orientation","System.Windows.Forms.Orientation.Horizontal"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","91","splitContainer1","Size","new System.Drawing.Size(1192, 649)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","92","splitContainer1","SplitterDistance","380"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","98","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","103","spdMain","Size","new System.Drawing.Size(1192, 341)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","149","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","152","usrConditionPanel1","Size","new System.Drawing.Size(1192, 39)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","154","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","164","usrLayoutControl1","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","168","usrLayoutControl1","Size","new System.Drawing.Size(1192, 39)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","170","usrLayoutControl1","Text","""usrLayoutControl1"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","179","cboOutsourcing","Size","new System.Drawing.Size(199, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","189","cboValid","Size","new System.Drawing.Size(62, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","224","clbDivision","Size","new System.Drawing.Size(175, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","235","txtPlantVendor","Size","new System.Drawing.Size(150, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","242","txtPlantSite","Size","new System.Drawing.Size(175, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","259","layoutControlGroup1","Size","new System.Drawing.Size(1192, 45)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","267","emptySpaceItem1","Size","new System.Drawing.Size(91, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","272","layoutControlItem6","Control","this.cboValid"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","275","layoutControlItem6","Size","new System.Drawing.Size(96, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","276","layoutControlItem6","Text","""Valid"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","283","layoutControlItem3","Control","this.cboOutsourcing"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","286","layoutControlItem3","Size","new System.Drawing.Size(274, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","287","layoutControlItem3","Text","""Outsourcing"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","294","layoutControlItem1","Control","this.clbDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","297","layoutControlItem1","Size","new System.Drawing.Size(223, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","298","layoutControlItem1","Text","""Division"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","308","emptySpaceItem3","Size","new System.Drawing.Size(21, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","313","layoutControlItem5","Control","this.txtPlantVendor"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","318","layoutControlItem5","Size","new System.Drawing.Size(231, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","320","layoutControlItem5","Text","""Plant/Vendor"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","327","layoutControlItem2","Control","this.txtPlantSite"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","332","layoutControlItem2","Size","new System.Drawing.Size(236, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","334","layoutControlItem2","Text","""Plant Site"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","342","spdSub","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","347","spdSub","Size","new System.Drawing.Size(1192, 265)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","408","this","Text","""SCP0001_PlantSite"""
```

### FILE grid_effective.csv (73 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"Customer","META+코드연결","DIVISION_ID","Division","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Customer","META+코드연결","LAST_UPDATE_DATE","Last Update Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Customer","META+코드연결","LAST_UPDATED_BY","Last Updated By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Customer","META+코드연결","REP_YN","Rep*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Customer","META+코드연결","SCM_SITE_ID","Plant Site Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Customer","META+코드연결","SHIPTO_CITY_NAME","Ship-To City","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Customer","META+코드연결","SHIPTO_CODE","Ship-To*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Customer","META+코드연결","SHIPTO_DESCRIPTION","Ship-To Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Customer","META+코드연결","SHIPTO_REGION_NAME","Ship-To Region","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Customer","META+코드연결","SOLDTO_CODE","Sold-To*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Customer","META+코드연결","SOLDTO_DESCRIPTION","Sold-To Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Customer","META+코드연결","VALID_YN","Valid","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Location","META+코드연결","CREATED_BY","Created By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Location","META+코드연결","CREATION_DATE","Creation Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Location","META+코드연결","ELECTRODE_TYPE","Electrode Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Location","META+코드연결","FACTORY_ID","Building Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Location","META+코드연결","FACTORY_ID2","Building","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Location","META+코드연결","FACTORY_NAME","Building","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Location","META+코드연결","LAST_UPDATE_DATE","Last Update Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Location","META+코드연결","LAST_UPDATED_BY","Last Updated By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Location","META+코드연결","LOCATION_CODE","Location Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Location","META+코드연결","LOCATION_CODE2","Location*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Location","META+코드연결","LOCATION_DESCRIPTION","Location","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Location","META+코드연결","LOCATION_SEQ","Location Seq","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Location","META+코드연결","OPERATION_ID","Operation Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Location","META+코드연결","OPERATION_ID2","Operation","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Location","META+코드연결","OPERATION_NAME","Operation","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Location","META+코드연결","SSP_STORAGE_ID","SSP Storage","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Location","META+코드연결","STORAGE_ID","Storage","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Location","META+코드연결","VALID_YN","Valid","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Location(OSP)","META+코드연결","CREATED_BY","Created By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Location(OSP)","META+코드연결","CREATION_DATE","Creation Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Location(OSP)","META+코드연결","DESCRIPTION","Description","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Location(OSP)","META+코드연결","DIVISION_ID","Division","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Location(OSP)","META+코드연결","LAST_UPDATE_DATE","Last Update Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Location(OSP)","META+코드연결","LAST_UPDATED_BY","Last Updated By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Location(OSP)","META+코드연결","LOGISTIC_PLANT_ID","Logistic Plant","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Location(OSP)","META+코드연결","PLANT_ID","Plant*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Location(OSP)","META+코드연결","SCM_SITE_ID","Plant Site Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Location(OSP)","META+코드연결","SITE_DESCRIPTION","Plant Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Location(OSP)","META+코드연결","STORAGE_ID","Storage*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Location(OSP)","META+코드연결","VALID_YN","Valid","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Site","META+코드연결","BUILD_AHEAD","Build Ahead(day)*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Site","META+코드연결","CITY","City*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Site","META+코드연결","COMPANY_ID","Company","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Site","META+코드연결","COUNTRY","Country*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Site","META+코드연결","CREATED_BY","Created By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Site","META+코드연결","CREATION_DATE","Creation Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Site","META+코드연결","DIVISION_ID","Division","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Site","META+코드연결","DIVISION_NAME","Division","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Plant Site","META+코드연결","FP_PLAN_PERIOD","FP Plan Period(day)*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Site","META+코드연결","FROZEN_TYPE","Ship Frozen(day/week)*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Site","META+코드연결","HQ_VENDOR_CODE","HQ Vendor Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Site","META+코드연결","HQ_VENDOR_CODE_NAME","HQ Vendor","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Site","META+코드연결","LAST_UPDATE_DATE","Last Update Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Site","META+코드연결","LAST_UPDATED_BY","Last Updated By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Site","META+코드연결","LINK_PLANT_SITE","Link Plant Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Site","META+코드연결","LINK_PLANT_SITE_CODE","Link Plant Site Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Site","META+코드연결","LOGISTIC_PLANT_ID","Logistic Plant*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Site","META+코드연결","NEW_YN","New","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Plant Site","META+코드연결","OPERATION_GROUP","Operation Group","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Site","META+코드연결","OSP_YN","Outsourcing","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Site","META+코드연결","PACKER_ITEM_ID_SUFFIX","Packer Item Suffix","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Site","META+코드연결","PACKER_LINE_ACTIVE_YN","Packer Line Active","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Site","META+코드연결","PLANT_ID","Plant Code / Vendor Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Site","META+코드연결","PLANT_NAME","Plant/Vendor*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Site","META+코드연결","PROD_FROZEN","Prod Frozen(day)*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Site","META+코드연결","SCM_SITE_ID","Plant Site Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Site","META+코드연결","SCM_VENDOR_NAME","SCM Plant Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Site","META+코드연결","SEARCH","Search","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Plant Site","META+코드연결","SHIP_FROZEN","Ship Frozen(day)*","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Plant Site","META+코드연결","SITE_DESCRIPTION","Plant Site*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plant Site","META+코드연결","VALID_YN","Valid","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
```

### FILE grid_code.csv (48 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","CreateSpread","322","Plant Site","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Plant Site ¦ Plant Site ¦ 1 ¦ 1 ¦ 30","","","spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 1 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","CreateSpread","323","Plant Site","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?spdMain.ActiveSheetIndex}","","","spdMain.Name ¦ spdMain.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","CreateSpread","326","Location","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Location ¦ Location ¦ 1 ¦ 1 ¦ 30","","","spdSub ¦ SpdSheet.shtSub ¦ SpdSheet.shtSub ¦ 1 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","CreateSpread","327","Customer","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Customer ¦ Customer ¦ 1 ¦ 1 ¦ 30","","","spdSub ¦ SpdSheet.shtCustomer ¦ SpdSheet.shtCustomer ¦ 1 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","CreateSpread","328","Location(OSP)","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Location(OSP) ¦ Location(OSP) ¦ 1 ¦ 1 ¦ 30","","","spdSub ¦ SpdSheet.shtLocationOSP ¦ SpdSheet.shtLocationOSP ¦ 1 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","CreateSpread","330","Location","SHEET","GetSheetInfo","HARDCODED","","","","{?spdSub.Name} ¦ Location","","","spdSub.Name ¦ SpdSheet.shtSub"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","CreateSpread","331","Customer","SHEET","GetSheetInfo","HARDCODED","","","","{?spdSub.Name} ¦ Customer","","","spdSub.Name ¦ SpdSheet.shtCustomer"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","CreateSpread","332","Location(OSP)","SHEET","GetSheetInfo","HARDCODED","","","","{?spdSub.Name} ¦ Location(OSP)","","","spdSub.Name ¦ SpdSheet.shtLocationOSP"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","CreateSpread","334","Location","SHEET","ChangeSheet","HARDCODED","","","","Location","","","SpdSheet.shtSub"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","CreateSpread","337","Customer","SHEET","ChangeSheet","HARDCODED","","","","Customer","","","SpdSheet.shtCustomer"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","CreateSpread","340","Location(OSP)","SHEET","ChangeSheet","HARDCODED","","","","Location(OSP)","","","SpdSheet.shtLocationOSP"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","CreateSpread","343","Location","SHEET","ChangeSheet","HARDCODED","","","","Location","","","SpdSheet.shtSub"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","CreateSpread","347","Location","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","InitSpread","360","","SHEET","InitSheet","EXPR","","","","{?spreadInfo.SheetName}","","if(spreadInfo.SheetName == ""Plant Site"")","spreadInfo.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","InitSpread","392","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:spreadInfo} ¦ 1","siObj,iColumnHeaderRowCount","if(spreadInfo.SheetName == ""Plant Site"")","spreadInfo ¦ 1"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","InitSpread","398","","SHEET","InitSheet","EXPR","","","","{?spreadInfo.SheetName}","","if(spreadInfo.SheetName == ""Location"")","spreadInfo.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","InitSpread","425","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:spreadInfo} ¦ 1","siObj,iColumnHeaderRowCount","if(spreadInfo.SheetName == ""Location"")","spreadInfo ¦ 1"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","InitSpread","431","","SHEET","InitSheet","EXPR","","","","{?spreadInfo.SheetName}","","if(spreadInfo.SheetName == ""Customer"")","spreadInfo.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","InitSpread","447","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:spreadInfo} ¦ 1","siObj,iColumnHeaderRowCount","if(spreadInfo.SheetName == ""Customer"")","spreadInfo ¦ 1"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","InitSpread","453","","SHEET","InitSheet","EXPR","","","","{?spreadInfo.SheetName}","","if(spreadInfo.SheetName == ""Location(OSP)"")","spreadInfo.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","InitSpread","456","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:spreadInfo} ¦ 1","siObj,iColumnHeaderRowCount","if(spreadInfo.SheetName == ""Location(OSP)"")","spreadInfo ¦ 1"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","EditButton","516","","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?fps.ActiveSheetIndex}","","if(fps != null) ⟫ if(fps.Name == ""spdMain"")","spdMain.Name ¦ fps.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","EditButton","562","","SHEET","GetSheetInfo","EXPR","","","","{?spdSub.Name} ¦ {?fps.ActiveSheetIndex}","","if(fps != null) ⟫ if(fps.Name == ""spdSub"")","spdSub.Name ¦ fps.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","SetWarranty","716","","OTHER","SetCellTypeCombo","EXPR","","","OPERATION_GROUP","0 ¦ {?siMain.GetColumnIndex(DefColumns.OPERATION_GROUP)} ¦ {?dtProdType.Copy()}","iRow,iCol,dt","for(iRow < siMain.ActiveSheet.RowCount) ⟫ if(operationG == ""W"")","iRow ¦ siMain.GetColumnIndex(DefColumns.OPERATION_GROUP) ¦ dtProdTypeW"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","SetWarranty","717","","OTHER","SetCellTypeCombo","EXPR","","","LOGISTIC_PLANT_ID","0 ¦ {?siMain.GetColumnIndex(DefColumns.LOGISTIC_PLANT_ID)} ¦ {?new DataTable()}","iRow,iCol,dt","for(iRow < siMain.ActiveSheet.RowCount) ⟫ if(operationG == ""W"")","iRow ¦ siMain.GetColumnIndex(DefColumns.LOGISTIC_PLANT_ID) ¦ dtLogisticW"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","InsertRow","1437","","OTHER","SetCellTypeCombo","EXPR","","","DIVISION_ID","{?siMain.ActiveRowIndex} ¦ {?siMain.GetColumnIndex(DefColumns.DIVISION_ID)} ¦ {?BLUtils.GetDivisionWithoutEE(false, """")}","iRow,iCol,dt","if(siMain != null && siMain.IsLock(siMain.SheetName) == false) ⟫ if(siMain.SheetName == ""Plant Site"")","siMain.ActiveRowIndex ¦ siMain.GetColumnIndex(DefColumns.DIVISION_ID) ¦ dtMyDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","InsertRow","1493","","OTHER","SetCellTypeCombo","EXPR","","","DIVISION_ID","{?siSub.ActiveRowIndex} ¦ {?siSub.GetColumnIndex(DefColumns.DIVISION_ID)} ¦ {?BLUtils.GetDivisionWithoutEE(false, """")}","iRow,iCol,dt","if(siSub != null && siSub.IsLock(siSub.SheetName) == false) ⟫ else!(siSub.ActiveSheet.SheetName == ""Location"") ⟫ if(siSub.ActiveSheet.SheetName == ""Customer"")","siSub.ActiveRowIndex ¦ siSub.GetColumnIndex(DefColumns.DIVISION_ID) ¦ dtMyDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","Dsdm_Changed","1599","","OTHER","SetCellTypeCombo","EXPR","","","SCM_SITE_ID","{?e.Row} ¦ {?siSub.GetColumnIndex(DefColumns.SCM_SITE_ID)} ¦ {?Data.UserSiteByEndCustomer(UserInfoContext.Current[""NowGroupID""], UserInfoContext.Current.UserId, division, ""ALL"")} || {?Data.Common(Data.Type.SaleSiteByDivision, false, division)}","iRow,iCol,dt","if(siSub.IsLock(siSub.SheetName) == false) ⟫ else!(siSub.ActiveSheet.SheetName == ""Location"") ⟫ if(siSub.ActiveSheet.SheetName == ""Customer"") ⟫ if(e.Column == siSub.GetColumnIndex(DefColumns.DIVISION_ID))","e.Row ¦ siSub.GetColumnIndex(DefColumns.SCM_SITE_ID) ¦ dtDetailSalesSite"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","SpdMain_CellClick","1660","","OTHER","SetCellTypeCombo","EXPR","","","LINK_PLANT_SITE_CODE","{?e.Row} ¦ {?siMain.GetColumnIndex(DefColumns.LINK_PLANT_SITE_CODE)} ¦ {?Data_SCP.CallBizCommonDataAll(""LINK_PLANT_SITE_CODE"", scmSiteId, divisionId)}","iRow,iCol,dt","if(siMain.IsLock(siMain.SheetName) == false) ⟫ if(e.Column == siMain.GetColumnIndex(""LINK_PLANT_SITE_CODE""))","e.Row ¦ siMain.GetColumnIndex(DefColumns.LINK_PLANT_SITE_CODE) ¦ dtLinkPlantSite"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","SpdMain_CellDoubleClick","1705","Location","SHEET","ChangeSheet","HARDCODED","","","","Location","","if(siMain.IsLock(siMain.SheetName) == true)","SpdSheet.shtSub"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","SpdMain_CellDoubleClick","1706","Location","SHEET","ChangeActiveSheet","HARDCODED","","","","Location","sSheetName","if(siMain.IsLock(siMain.SheetName) == true)","SpdSheet.shtSub"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","SpdMain_CellDoubleClick","1723","Customer","SHEET","ChangeSheet","HARDCODED","","","","Customer","","if(siMain.IsLock(siMain.SheetName) == true)","SpdSheet.shtCustomer"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","SpdMain_CellDoubleClick","1724","Customer","SHEET","ChangeActiveSheet","HARDCODED","","","","Customer","sSheetName","if(siMain.IsLock(siMain.SheetName) == true)","SpdSheet.shtCustomer"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","SpdMain_CellDoubleClick","1733","Location(OSP)","SHEET","ChangeSheet","HARDCODED","","","","Location(OSP)","","if(siMain.IsLock(siMain.SheetName) == true)","SpdSheet.shtLocationOSP"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","SpdMain_CellDoubleClick","1734","Location(OSP)","SHEET","ChangeActiveSheet","HARDCODED","","","","Location(OSP)","sSheetName","if(siMain.IsLock(siMain.SheetName) == true)","SpdSheet.shtLocationOSP"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","SpdMain_CellDoubleClick","1753","Location(OSP)","SHEET","ChangeSheet","EXPR","","","","{?string.Empty} || {?siSub.ActiveSheet.SheetName} || {?((FarPoint.Win.Spread.FpSpread)sender).ActiveSheet.SheetName}","","if(siMain.IsLock(siMain.SheetName) == true)","_sActiveSheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","SpdMain_CellDoubleClick","1754","Location(OSP)","SHEET","ChangeActiveSheet","EXPR","","","","{?string.Empty} || {?siSub.ActiveSheet.SheetName} || {?((FarPoint.Win.Spread.FpSpread)sender).ActiveSheet.SheetName}","sSheetName","if(siMain.IsLock(siMain.SheetName) == true)","_sActiveSheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","SpdSub_ComboSelChange","1926","","OTHER","SetCellTypeCombo","EXPR","","","SCM_SITE_ID","{?e.Row} ¦ {?siSub.GetColumnIndex(DefColumns.SCM_SITE_ID)} ¦ {?Data.UserSiteByEndCustomer(UserInfoContext.Current[""NowGroupID""], UserInfoContext.Current.UserId, division, ""ALL"")} || {?Data.Common(Data.Type.SaleSiteByDivision, false, division)}","iRow,iCol,dt","if(siSub.IsLock(siSub.SheetName) == false) ⟫ else!(siSub.ActiveSheet.SheetName == ""Location"") ⟫ if(siSub.ActiveSheet.SheetName == ""Customer"") ⟫ if(e.Column == siSub.GetColumnIndex(DefColumns.DIVISION_ID))","e.Row ¦ siSub.GetColumnIndex(DefColumns.SCM_SITE_ID) ¦ dtDetailSalesSite"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","SpdSub_ComboSelChange","1938","","OTHER","SetCellTypeCombo","EXPR","","","STORAGE_ID","{?e.Row} ¦ {?siSub.GetColumnIndex(DefColumns.STORAGE_ID)} ¦ {?DBUtils.Filter(dtStorageByDivPlantAll, ""DIVISION_ID = '"" + division + ""'"",true)} || {?Data_SCP.Common(Data_SCP.Type.StorageByDivPlant, false, division, sPlant)}","iRow,iCol,dt","if(siSub.IsLock(siSub.SheetName) == false) ⟫ else!(siSub.ActiveSheet.SheetName == ""Location"") ⟫ else!(siSub.ActiveSheet.SheetName == ""Customer"") ⟫ if(siSub.ActiveSheet.SheetName == ""Location(OSP)"") ⟫ if(e.Column == siSub.GetColumnIndex(""PLANT_ID""))","e.Row ¦ siSub.GetColumnIndex(DefColumns.STORAGE_ID) ¦ dtStorageByDivPlant"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","spdSub_CellDoubleClick","2116","","SHEET","ChangeSheet","EXPR","","","","","","if(!siSub.IsLock(siSub.SheetName))",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","120","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","121","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","122","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","123","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","369","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","370","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","371","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs","SCP0001_PlantSite","InitializeComponent","372","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (20 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","DefineProperty","242","drRow1","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","DefineProperty","243","drRow1","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","DefineProperty","250","drRow2","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","DefineProperty","251","drRow2","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","RefreshDetailSalesSite","300","UserInfoContext.Current","NowGroupID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","FindData_SubCustomer","808","UserInfoContext.Current","NowGroupID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","InsertRow","1439","dtPlanPeriod.Select().Where(c => c[""code""].ToString() == DefColumns.SHIP_FROZEN).FirstOrDefault()","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","InsertRow","1439","c","code","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","InsertRow","1440","dtPlanPeriod.Select().Where(c => c[""code""].ToString() == DefColumns.PROD_FROZEN).FirstOrDefault()","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","InsertRow","1440","c","code","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","InsertRow","1441","dtPlanPeriod.Select().Where(c => c[""code""].ToString() == DefColumns.FP_PLAN_PERIOD).FirstOrDefault()","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","InsertRow","1441","c","code","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","SpdSub_ClipboardPasted","2211","dtLocation.Select().Where(c => c[""name""].ToString() == siSub.ActiveSheet.Cells[iRow, iCol].Text).FirstOrDefault()","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","SpdSub_ClipboardPasted","2211","c","name","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","SpdSub_ClipboardPasted","2218","dtBuildingByPlant.Select().Where(c => c[""name""].ToString() == siSub.ActiveSheet.Cells[iRow, iCol].Text).FirstOrDefault()","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","SpdSub_ClipboardPasted","2218","c","name","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","SpdSub_ClipboardPasted","2224","dtOperation.Select().Where(c => c[""name""].ToString() == siSub.ActiveSheet.Cells[iRow, iCol].Text).FirstOrDefault()","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","SpdSub_ClipboardPasted","2224","c","name","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","SpdSub_ClipboardPasted","2230","dtStorage.Select().Where(c => c[""name""].ToString() == siSub.ActiveSheet.Cells[iRow, iCol].Text).FirstOrDefault()","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs","SCP0001_PlantSite","SpdSub_ClipboardPasted","2230","c","name","[]"
```

### FILE commented_calls.csv (0 rows)
```csv
"variant","file","line","kind","candidate","key","status"
```

# SCP0125 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.
> ⚠ .sln 미등록 전용 프로젝트(current 로 취급 · files.csv sln_registered=N): 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.csproj

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.csproj | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\Properties\Resources.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.csproj | 72 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\Properties\Settings.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.csproj | 31 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.csproj | 2405 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.csproj | 523 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| button:FindButton | FindButton > FindData_Main | 659 | SCP.SCP0125_GET_MKT_FCST_ADJ | MATCH | SP SCP0125_GET_MKT_FCST_ADJ |
| button:FindButton | FindButton > FindData_Main | 659 | SCP.SCP0125_GET_STOCK_ADJ | MATCH | SP SCP0125_GET_STOCK_ADJ |
| button:FindButton | FindButton > FindData_Main | 659 | SCP.SCP0125_GET_STOCK_ADJ_UC | MATCH | SP SCP0125_GET_STOCK_ADJ_UC |
| button:FindButton | FindButton > FindData_Main | 659 | SCP.SCP0125_GET_STOCK_ELEC_PLNT | MATCH | SP SCP0125_GET_STOCK_ELEC_PLNT |
| button:FindButton | FindButton > FindData_Main | 659 | SCP.SCP0125_GET_STOCK_ELEC_PLNT_UC | MATCH | SP SCP0125_GET_STOCK_ELEC_PLNT_UC |
| button:FindButton | FindButton > FindData_Main | 659 | SCP.SCP0125_GET_MKT_FCST_ELEC_DEMAND | MATCH | SP SCP0125_GET_MKT_FCST_ELEC_DEMAND |
| button:FindButton | FindButton > FindData_Main | 659 | SCP.SCP0125_GET_STOCK_SECOND_OCV | MATCH | SP SCP0125_GET_STOCK_SECOND_OCV |
| button:SaveButton | SaveButton > Save_Data > Save_SecondOcv > FindData_Main | 659 | SCP.SCP0125_GET_MKT_FCST_ADJ | MATCH | SP SCP0125_GET_MKT_FCST_ADJ |
| button:SaveButton | SaveButton > Save_Data > Save_SecondOcv > FindData_Main | 659 | SCP.SCP0125_GET_STOCK_ADJ | MATCH | SP SCP0125_GET_STOCK_ADJ |
| button:SaveButton | SaveButton > Save_Data > Save_SecondOcv > FindData_Main | 659 | SCP.SCP0125_GET_STOCK_ADJ_UC | MATCH | SP SCP0125_GET_STOCK_ADJ_UC |
| button:SaveButton | SaveButton > Save_Data > Save_SecondOcv > FindData_Main | 659 | SCP.SCP0125_GET_STOCK_ELEC_PLNT | MATCH | SP SCP0125_GET_STOCK_ELEC_PLNT |
| button:SaveButton | SaveButton > Save_Data > Save_SecondOcv > FindData_Main | 659 | SCP.SCP0125_GET_STOCK_ELEC_PLNT_UC | MATCH | SP SCP0125_GET_STOCK_ELEC_PLNT_UC |
| button:SaveButton | SaveButton > Save_Data > Save_SecondOcv > FindData_Main | 659 | SCP.SCP0125_GET_MKT_FCST_ELEC_DEMAND | MATCH | SP SCP0125_GET_MKT_FCST_ELEC_DEMAND |
| button:SaveButton | SaveButton > Save_Data > Save_SecondOcv > FindData_Main | 659 | SCP.SCP0125_GET_STOCK_SECOND_OCV | MATCH | SP SCP0125_GET_STOCK_SECOND_OCV |
| button:SaveButton | SaveButton > Save_Data | 1100 | SCP.SCP0125_SAVE_MKT_FCST_ADJ | MATCH | SP SCP0125_SAVE_MKT_FCST_ADJ |
| button:SaveButton | SaveButton > Save_Data | 1400 | SCP.SCP0125_SAVE_STOCK_ADJ | MATCH | SP SCP0125_SAVE_STOCK_ADJ |
| button:SaveButton | SaveButton > Save_Data | 1661 | SCP.SCP0125_SAVE_MKT_FCST_ELEC_DEMAND | MATCH | SP SCP0125_SAVE_MKT_FCST_ELEC_DEMAND |
| button:SaveButton | SaveButton > Save_Data > Save_SecondOcv | 1923 | SCP.SCP0125_SAVE_STOCK_SECOND_OCV | MATCH | SP SCP0125_SAVE_STOCK_SECOND_OCV |
| unreached:(진입점 미연결) | <field:dtFcstType> | 61 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| unreached:(진입점 미연결) | <field:dtIncoterms> | 62 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| unreached:(진입점 미연결) | <field:dtStockType> | 63 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| unreached:(진입점 미연결) | <field:dtDivision_GM> | 64 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| unreached:(진입점 미연결) | <field:dtBefore_YN> | 68 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| unreached:(진입점 미연결) | GetSearchInfo | 241 | SCP.SCP0125_GET_SEARCH_INFO | MATCH | SP SCP0125_GET_SEARCH_INFO |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH | 5 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER, UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCP.SCP0125_GET_MKT_FCST_ADJ | MATCH | 1 | SP SCP0125_GET_MKT_FCST_ADJ | EXEC:SCP0125_GET_MKT_FCST_ADJ, SELECT:DM_PLN_NET_DEMAND, SELECT:SCM_MST_ITEM_SN, SELECT:SCP_OPMZ_DMD_ADJ, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |  |
| SCP.SCP0125_GET_MKT_FCST_ELEC_DEMAND | MATCH | 1 | SP SCP0125_GET_MKT_FCST_ELEC_DEMAND | EXEC:SCP0125_GET_MKT_FCST_ELEC_DEMAND, SELECT:SCP_ANL_PRODUCTION_PLAN, SELECT:SCM_MST_ITEM_SN, SELECT:SCP_OPMZ_DMD_ELEC |  |
| SCP.SCP0125_GET_SEARCH_INFO | MATCH | 1 | SP SCP0125_GET_SEARCH_INFO | EXEC:SCP0125_GET_SEARCH_INFO, SELECT:DM_MST_VERSION, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_PROJECT, SELECT:SCM_MST_SSO_USER_INFO, SELECT:SCM_MST_SSO_DEPT_INFO, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, REF:STRING_SPLIT, SELECT:SCM_MST_LINE_SN, SELECT:SCM_MST_FACTORY_SN |  |
| SCP.SCP0125_GET_STOCK_ADJ | MATCH | 1 | SP SCP0125_GET_STOCK_ADJ | EXEC:SCP0125_GET_STOCK_ADJ, SELECT:SCM_SYS_CALENDAR_M, SELECT:SCM_MST_MODELING, SELECT:DM_PLN_NET_DEMAND, SELECT:SCP_OPMZ_LOOKUP_MASTER_DETAIL, SELECT:SCM_MST_BOM_SN_V, SELECT:SCM_MST_SITE, SELECT:SCP_MST_FINAL_ITEM, INSERT:#NET_DEMAND, SELECT:DM_MST_VERSION, INSERT:#INVENTORY_ORG, SELECT:SCM_DNM_STOCK, SELECT:SCM_ITEM_M_SN, INSERT:#INVENTORY_AGING_ORG, SELECT:SCM_DNM_STOCK_AGING_V, INSERT:#SCP_INVENTORY_I, SELECT:#INVENTORY_ORG, REF:FN_GET_ITEM_OPERATION_GROUP, SELECT:SCM_DNM_INTRANSIT_C, UPDATE:#SCP_INVENTORY_I, SELECT:#SCP_INVENTORY_I, SELECT:#NET_DEMAND, SELECT:SCM_MST_LOCATION, SELECT:#INVENTORY_AGING_ORG, INSERT:#SCP_INTRANSIT_I, SELECT:SCM_DNM_INTRANSIT_V, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCM_MST_VMI_INT_SLOC, UPDATE:#SCP_INTRANSIT_I, SELECT:#SCP_INTRANSIT_I, INSERT:#CP_INFO, SELECT:SCP_MST_CELL_PROD_ASSY_MAP, SELECT:#CP_INFO, SELECT:SCP_OPMZ_INV_ADJ, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |  |
| SCP.SCP0125_GET_STOCK_ADJ_UC | MATCH | 1 | SP SCP0125_GET_STOCK_ADJ_UC | EXEC:SCP0125_GET_STOCK_ADJ_UC, SELECT:SCM_SYS_CALENDAR_M, SELECT:SCM_MST_MODELING, SELECT:DM_PLN_NET_DEMAND, SELECT:SCP_OPMZ_LOOKUP_MASTER_DETAIL, SELECT:SCM_MST_BOM_SN_V, SELECT:SCM_MST_SITE, SELECT:SCP_MST_FINAL_ITEM, INSERT:#NET_DEMAND, SELECT:DM_MST_VERSION, INSERT:#INVENTORY_ORG, SELECT:SCM_DNM_STOCK, SELECT:SCM_ITEM_M_SN, INSERT:#INVENTORY_AGING_ORG, SELECT:SCM_DNM_STOCK_AGING_V, INSERT:#SCP_INVENTORY_I, SELECT:#INVENTORY_ORG, REF:FN_GET_ITEM_OPERATION_GROUP, SELECT:SCM_DNM_INTRANSIT_C, UPDATE:#SCP_INVENTORY_I, SELECT:#SCP_INVENTORY_I, SELECT:#NET_DEMAND, SELECT:SCM_MST_LOCATION, SELECT:#INVENTORY_AGING_ORG, INSERT:#SCP_INTRANSIT_I, SELECT:SCM_DNM_INTRANSIT_V, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCM_MST_VMI_INT_SLOC, UPDATE:#SCP_INTRANSIT_I, SELECT:#SCP_INTRANSIT_I, INSERT:#CP_INFO, SELECT:SCP_MST_CELL_PROD_ASSY_MAP, SELECT:#CP_INFO, SELECT:SCP_OPMZ_INV_ADJ, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |  |
| SCP.SCP0125_GET_STOCK_ELEC_PLNT | MATCH | 1 | SP SCP0125_GET_STOCK_ELEC_PLNT | EXEC:SCP0125_GET_STOCK_ELEC_PLNT, SELECT:SCM_SYS_CALENDAR_M, SELECT:SCM_MST_MODELING, SELECT:DM_PLN_NET_DEMAND, SELECT:SCP_OPMZ_LOOKUP_MASTER_DETAIL, INSERT:#DIVISION, SELECT:SCM_MST_DIVISION, INSERT:#INVENTORY_ORG, SELECT:SCM_DNM_STOCK, SELECT:SCM_ITEM_M_SN, INSERT:#SCP_INVENTORY_I, SELECT:#INVENTORY_ORG, SELECT:SCM_MST_SITE, SELECT:#DIVISION, SELECT:SCP_OPT_ENG_DEMAND_SN, UPDATE:#SCP_INVENTORY_I, SELECT:#SCP_INVENTORY_I, SELECT:SCP_OPT_ENG_BOM_ELEC_SN, SELECT:SCP_OPMZ_INV_ADJ, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |  |
| SCP.SCP0125_GET_STOCK_ELEC_PLNT_UC | MATCH | 1 | SP SCP0125_GET_STOCK_ELEC_PLNT_UC | EXEC:SCP0125_GET_STOCK_ELEC_PLNT_UC, SELECT:SCM_SYS_CALENDAR_M, SELECT:SCM_MST_MODELING, SELECT:DM_PLN_NET_DEMAND, SELECT:SCP_OPMZ_LOOKUP_MASTER_DETAIL, INSERT:#DIVISION, SELECT:SCM_MST_DIVISION, INSERT:#INVENTORY_ORG, SELECT:SCM_DNM_STOCK, SELECT:SCM_ITEM_M_SN, INSERT:#SCP_INVENTORY_I, SELECT:#INVENTORY_ORG, SELECT:SCM_MST_SITE, SELECT:#DIVISION, SELECT:SCP_OPT_ENG_DEMAND_SN, UPDATE:#SCP_INVENTORY_I, SELECT:#SCP_INVENTORY_I, SELECT:SCP_OPMZ_INV_ADJ, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |  |
| SCP.SCP0125_GET_STOCK_SECOND_OCV | MATCH | 1 | SP SCP0125_GET_STOCK_SECOND_OCV | EXEC:SCP0125_GET_STOCK_SECOND_OCV, INSERT:#NICK_NAME_LIST, SELECT:SCM_MST_ITEM_SN, INSERT:#OCV_EXCEPT_LIST, SELECT:SCM_MST_BOM_SN_V, SELECT:SCM_MST_SITE, SELECT:SCP_OPMZ_LOOKUP_MASTER_DETAIL, SELECT:SCM_DNM_STOCK_SN, SELECT:#OCV_EXCEPT_LIST, SELECT:SCM_MST_MMD_OPERATION_SN, SELECT:#NICK_NAME_LIST, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCP_OPMZ_INV_SECOND_OCV |  |
| SCP.SCP0125_SAVE_MKT_FCST_ADJ | MATCH | 1 | SP SCP0125_SAVE_MKT_FCST_ADJ | EXEC:SCP0125_SAVE_MKT_FCST_ADJ, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:DM_PLN_NET_DEMAND, INSERT:SCP_OPMZ_DMD_ADJ, UPDATE:SCP_OPMZ_DMD_ADJ, DELETE:SCP_OPMZ_DMD_ADJ, INSERT:SCM_SYS_LOG_BATCH |  |
| SCP.SCP0125_SAVE_MKT_FCST_ELEC_DEMAND | MATCH | 1 | SP SCP0125_SAVE_MKT_FCST_ELEC_DEMAND | EXEC:SCP0125_SAVE_MKT_FCST_ELEC_DEMAND, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_ANL_PRODUCTION_PLAN, SELECT:SCP_OPMZ_DMD_ELEC, INSERT:SCP_OPMZ_DMD_ELEC, UPDATE:SCP_OPMZ_DMD_ELEC, DELETE:SCP_OPMZ_DMD_ELEC, INSERT:SCM_SYS_LOG_BATCH |  |
| SCP.SCP0125_SAVE_STOCK_ADJ | MATCH | 1 | SP SCP0125_SAVE_STOCK_ADJ | EXEC:SCP0125_SAVE_STOCK_ADJ, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, INSERT:SCP_OPMZ_INV_ADJ, UPDATE:SCP_OPMZ_INV_ADJ, DELETE:SCP_OPMZ_INV_ADJ, INSERT:SCM_SYS_LOG_BATCH |  |
| SCP.SCP0125_SAVE_STOCK_SECOND_OCV | MATCH | 1 | SP SCP0125_SAVE_STOCK_SECOND_OCV | EXEC:SCP0125_SAVE_STOCK_SECOND_OCV, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, INSERT:SCP_OPMZ_INV_SECOND_OCV, UPDATE:SCP_OPMZ_INV_SECOND_OCV, DELETE:SCP_OPMZ_INV_SECOND_OCV, INSERT:SCM_SYS_LOG_BATCH |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| GetOperationByLine | dtPlant.Rows[0] | PLANT_ID |
| GetOperationByLine | dtTemp.Rows[0] | OPERATION_ID |
| InitControls | dr | CODE, NAME, DIVISION_ID |
| InitControls | dtPlantSiteAll.Rows[i] | PLANT_ID, DIVISION_ID |
| InitSpread | drLine | CODE, NAME |
| Insert_Row | DBUtils.Filter(dtVersionNo, "DIVISION_ID = '" + division_id + "' AND CODE = '" + versionNo + "'").Rows[0] | YYYYMMDD |
| SpdMain_ClipboardPasted | dtFcstType.Select().Where(c => c["NAME"].ToString() == siMain.ActiveSheet.Cells[iRow, iCol].Text).FirstOrDefault() | CODE |
| SpdMain_ClipboardPasted | c | NAME |
| SpdMain_ClipboardPasted | dtStockType.Select().Where(c => c["NAME"].ToString() == siMain.ActiveSheet.Cells[iRow, iCol].Text).FirstOrDefault() | CODE |
| SpdMain_ComboSelChange | dtFcstType.Select().Where(c => c["NAME"].ToString() == siMain.ActiveSheet.Cells[e.Row, e.Column].Text).FirstOrDefault() | CODE |
| SpdMain_ComboSelChange | c | NAME |
| SpdMain_ComboSelChange | dtStockType.Select().Where(c => c["NAME"].ToString() == siMain.ActiveSheet.Cells[e.Row, e.Column].Text).FirstOrDefault() | CODE |
| SpdMain_ComboSelChange | dtPlant.Rows[0] | PLANT_ID |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| GetCheckedListValue | RefreshPlanDate:256, RefreshVersionNo:283, RefreshVersionNo:284, RefreshSiteByDivision:294, SetVisibleSheetColumns:440, FindData_Main:564, FindData_Main:577, FindData_Main:593 | CString.GetCheckedListValue | CODE |
| SetSheetHeaderColumn | InitSpread:355, InitSpread:375, InitSpread:383, InitSpread:390, InitSpread:399 | SpreadInfo.SetSheetHeaderColumn | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |
| SetSheetHeaderColumnSCP | SetSpreadInit:422 | SpreadInfo.SetSheetHeaderColumnSCP | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this | Load | Form_Load | .ctor:164 |
| cboDivision | SelectedIndexChanged | ClbDivision_SelectedIndexChanged | InitEvent:427 |
| cboPlanDate | SelectedIndexChanged | CboPlanDate_SelectedIndexChanged | InitEvent:428 |
| this.spdMain | CellClick | spdMain_CellClick | InitEvent:430 |
| this.spdMain | CellDoubleClick | SpdMain_CellDoubleClick | InitEvent:431 |
| this.spdMain | ActiveSheetChanged | SpdMain_ActiveSheetChanged | InitEvent:432 |
| this.spdMain | ActiveSheetChanging | spdSub_ActiveSheetChanging | InitEvent:433 |
| this.spdMain | ClipboardPasted | SpdMain_ClipboardPasted | InitEvent:434 |
| this.spdMain | ComboSelChange | SpdMain_ComboSelChange | InitEvent:435 |

## 6. 컨트롤 (22개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 6 | lciVersion, lciPlanDate, Division, layoutControlItem1, layoutControlItem3, lciPlanDate_Days |
| UsrLayoutControl | 2 | usrLayoutControl1, usrLayoutControl2 |
| LayoutControlGroup | 2 | layoutControlGroup1, layoutControlGroup2 |
| UsrTextBox | 2 | txtItem, txtNickName |
| UsrComboBox | 2 | cboPlanDate, cboVersion |
| EmptySpaceItem | 2 | emptySpaceItem1, emptySpaceItem2 |
| UsrConditionPanel | 1 | usrConditionPanel1 |
| UsrDatePicker | 1 | dpPlanDate_Days |
| UsrCombo | 1 | cboDivision |
| FpSpread | 1 | spdMain |
| SheetView | 1 | spdMain_Sheet1 |
| ImageList | 1 | imageList1 |

## 7. 확인 필요 (0건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 318 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 102 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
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
| SCM_MST_SHEET_COLUMNS | SCP0125 | Elec. Demand | 18/0 | 18/0 | 18/0 | 18/0 | 18/0 | 18/0 | 18/0 | 18/0 | 18/0 | 18/0 | 18/0 | 18/0 | 18/0 | 18/0 |
| SCM_MST_SHEET_COLUMNS | SCP0125 | MKT FCST | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 |
| SCM_MST_SHEET_COLUMNS | SCP0125 | STOCK | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 |
| SCM_MST_SHEET_COLUMNS | SCP0125 | Stock(2nd OCV) | 19/0 | 19/0 | 19/0 | 19/0 | 19/0 | 19/0 | 19/0 | 19/0 | 19/0 | 19/0 | 19/0 | 19/0 | 19/0 | 19/0 |
| SCM_MST_SHEET_COLUMNS | SCP0125 | Stock(Elec. Plant) | 21/0 | 21/0 | 21/0 | 21/0 | 21/0 | 21/0 | 21/0 | 21/0 | 21/0 | 21/0 | 21/0 | 21/0 | 21/0 | 21/0 |

실제 SP 실행 결과와 매칭되는 시트가 없습니다 (grid 단계 미실행 또는 시트명 불일치).

## 11. 코드로 정의된 Grid — 구성 방식: **META(프레임워크) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: MKT FCST, Stock, Stock(Elec. Plant), Elec. Demand, Stock(2nd OCV)
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumn@InitSpread:355, SetSheetHeaderColumn@InitSpread:375, SetSheetHeaderColumn@InitSpread:383, SetSheetHeaderColumn@InitSpread:390, SetSheetHeaderColumn@InitSpread:399, SetSheetHeaderColumnSCP@SetSpreadInit:422

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| SetVisibleSheetColumns |  | 447 | 표시/라벨 변경 | SetVisibleSheetColumn | {?GetSheetInfo(spdMain.Name, SpdSheet.shtMktFcst)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtStock)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockElec)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtElecDemand)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockSecondOcv)} \|\| {?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} |  | if(_sActiveSheetName == "MKT FCST") ⟫ if(division == "40") |
| SetVisibleSheetColumns |  | 448 | 표시/라벨 변경 | SetVisibleSheetColumn | {?GetSheetInfo(spdMain.Name, SpdSheet.shtMktFcst)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtStock)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockElec)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtElecDemand)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockSecondOcv)} \|\| {?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} |  | if(_sActiveSheetName == "MKT FCST") ⟫ if(division == "40") |
| SetVisibleSheetColumns |  | 452 | 표시/라벨 변경 | SetVisibleSheetColumn | {?GetSheetInfo(spdMain.Name, SpdSheet.shtMktFcst)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtStock)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockElec)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtElecDemand)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockSecondOcv)} \|\| {?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} |  | if(_sActiveSheetName == "MKT FCST") ⟫ else!(division == "40") |
| SetVisibleSheetColumns |  | 453 | 표시/라벨 변경 | SetVisibleSheetColumn | {?GetSheetInfo(spdMain.Name, SpdSheet.shtMktFcst)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtStock)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockElec)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtElecDemand)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockSecondOcv)} \|\| {?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} |  | if(_sActiveSheetName == "MKT FCST") ⟫ else!(division == "40") |
| SetVisibleSheetColumns |  | 461 | 표시/라벨 변경 | SetVisibleSheetColumn | {?GetSheetInfo(spdMain.Name, SpdSheet.shtMktFcst)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtStock)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockElec)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtElecDemand)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockSecondOcv)} \|\| {?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} |  | if(_sActiveSheetName == "Stock"\|\| _sActiveSheetName == "Stock(Elec. Plant)") ⟫ if(_sActiveSheetName == "Stock"&& division == "81_UC") |
| SetVisibleSheetColumns |  | 462 | 표시/라벨 변경 | SetVisibleSheetColumn | {?GetSheetInfo(spdMain.Name, SpdSheet.shtMktFcst)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtStock)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockElec)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtElecDemand)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockSecondOcv)} \|\| {?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} |  | if(_sActiveSheetName == "Stock"\|\| _sActiveSheetName == "Stock(Elec. Plant)") ⟫ if(_sActiveSheetName == "Stock"&& division == "81_UC") |
| SetVisibleSheetColumns |  | 467 | 표시/라벨 변경 | SetVisibleSheetColumn | {?GetSheetInfo(spdMain.Name, SpdSheet.shtMktFcst)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtStock)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockElec)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtElecDemand)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockSecondOcv)} \|\| {?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} |  | if(_sActiveSheetName == "Stock"\|\| _sActiveSheetName == "Stock(Elec. Plant)") ⟫ else!(_sActiveSheetName == "Stock"&& division == "81_UC") |
| SetVisibleSheetColumns |  | 468 | 표시/라벨 변경 | SetVisibleSheetColumn | {?GetSheetInfo(spdMain.Name, SpdSheet.shtMktFcst)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtStock)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockElec)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtElecDemand)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockSecondOcv)} \|\| {?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} |  | if(_sActiveSheetName == "Stock"\|\| _sActiveSheetName == "Stock(Elec. Plant)") ⟫ else!(_sActiveSheetName == "Stock"&& division == "81_UC") |
| SetVisibleSheetColumns |  | 473 | 표시/라벨 변경 | SetVisibleSheetColumn | {?GetSheetInfo(spdMain.Name, SpdSheet.shtMktFcst)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtStock)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockElec)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtElecDemand)} \|\| {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockSecondOcv)} \|\| {?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} |  | else!(_sActiveSheetName == "Stock"\|\| _sActiveSheetName == "Stock(Elec. Plant)") ⟫ if(_sActiveSheetName == "Elec. Demand") |
| InitializeComponent |  | 428 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 429 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 430 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 431 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Elec. Demand | META+코드연결 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 |
| MKT FCST | META+코드연결 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 |
| STOCK | META+코드연결 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 |
| Stock(2nd OCV) | META+코드연결 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 |
| Stock(Elec. Plant) | META+코드연결 | 21 | 21 | 21 | 21 | 21 | 21 | 21 | 21 | 21 | 21 | 21 | 21 | 21 | 21 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (17 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","<field:dtFcstType>","61","derived","biz","CommonData.CommonDataList [code=LookupCommon]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.LookupCommon:Type.LookupCommon] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","<field:dtIncoterms>","62","derived","biz","CommonData.CommonDataList [code=LookupCommon]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.LookupCommon:Type.LookupCommon] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","<field:dtStockType>","63","derived","biz","CommonData.CommonDataList [code=LookupCommon]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.LookupCommon:Type.LookupCommon] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","<field:dtDivision_GM>","64","derived","biz","CommonData.CommonDataList [code=LookupCommon]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.LookupCommon:Type.LookupCommon] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","<field:dtBefore_YN>","68","derived","biz","CommonData.CommonDataList [code=LookupCommon]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.LookupCommon:Type.LookupCommon] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","GetSearchInfo","241","ctor","fox","SCP.SCP0125_GET_SEARCH_INFO","SCP.SCP0125_GET_SEARCH_INFO","MATCH","SP SCP0125_GET_SEARCH_INFO","EXEC:SCP0125_GET_SEARCH_INFO, SELECT:DM_MST_VERSION, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_PROJECT, SELECT:SCM_MST_SSO_USER_INFO, SELECT:SCM_MST_SSO_DEPT_INFO, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, REF:STRING_SPLIT, SELECT:SCM_MST_LINE_SN, SELECT:SCM_MST_FACTORY_SN","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","FindData_Main","659","ctor","fox","SCP.SCP0125_GET_MKT_FCST_ADJ","SCP.SCP0125_GET_MKT_FCST_ADJ","MATCH","SP SCP0125_GET_MKT_FCST_ADJ","EXEC:SCP0125_GET_MKT_FCST_ADJ, SELECT:DM_PLN_NET_DEMAND, SELECT:SCM_MST_ITEM_SN, SELECT:SCP_OPMZ_DMD_ADJ, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","FindData_Main","659","ctor","fox","SCP.SCP0125_GET_STOCK_ADJ","SCP.SCP0125_GET_STOCK_ADJ","MATCH","SP SCP0125_GET_STOCK_ADJ","EXEC:SCP0125_GET_STOCK_ADJ, SELECT:SCM_SYS_CALENDAR_M, SELECT:SCM_MST_MODELING, SELECT:DM_PLN_NET_DEMAND, SELECT:SCP_OPMZ_LOOKUP_MASTER_DETAIL, SELECT:SCM_MST_BOM_SN_V, SELECT:SCM_MST_SITE, SELECT:SCP_MST_FINAL_ITEM, INSERT:#NET_DEMAND, SELECT:DM_MST_VERSION, INSERT:#INVENTORY_ORG, SELECT:SCM_DNM_STOCK, SELECT:SCM_ITEM_M_SN, INSERT:#INVENTORY_AGING_ORG, SELECT:SCM_DNM_STOCK_AGING_V, INSERT:#SCP_INVENTORY_I, SELECT:#INVENTORY_ORG, REF:FN_GET_ITEM_OPERATION_GROUP, SELECT:SCM_DNM_INTRANSIT_C, UPDATE:#SCP_INVENTORY_I, SELECT:#SCP_INVENTORY_I, SELECT:#NET_DEMAND, SELECT:SCM_MST_LOCATION, SELECT:#INVENTORY_AGING_ORG, INSERT:#SCP_INTRANSIT_I, SELECT:SCM_DNM_INTRANSIT_V, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCM_MST_VMI_INT_SLOC, UPDATE:#SCP_INTRANSIT_I, SELECT:#SCP_INTRANSIT_I, INSERT:#CP_INFO, SELECT:SCP_MST_CELL_PROD_ASSY_MAP, SELECT:#CP_INFO, SELECT:SCP_OPMZ_INV_ADJ, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","FindData_Main","659","ctor","fox","SCP.SCP0125_GET_STOCK_ADJ_UC","SCP.SCP0125_GET_STOCK_ADJ_UC","MATCH","SP SCP0125_GET_STOCK_ADJ_UC","EXEC:SCP0125_GET_STOCK_ADJ_UC, SELECT:SCM_SYS_CALENDAR_M, SELECT:SCM_MST_MODELING, SELECT:DM_PLN_NET_DEMAND, SELECT:SCP_OPMZ_LOOKUP_MASTER_DETAIL, SELECT:SCM_MST_BOM_SN_V, SELECT:SCM_MST_SITE, SELECT:SCP_MST_FINAL_ITEM, INSERT:#NET_DEMAND, SELECT:DM_MST_VERSION, INSERT:#INVENTORY_ORG, SELECT:SCM_DNM_STOCK, SELECT:SCM_ITEM_M_SN, INSERT:#INVENTORY_AGING_ORG, SELECT:SCM_DNM_STOCK_AGING_V, INSERT:#SCP_INVENTORY_I, SELECT:#INVENTORY_ORG, REF:FN_GET_ITEM_OPERATION_GROUP, SELECT:SCM_DNM_INTRANSIT_C, UPDATE:#SCP_INVENTORY_I, SELECT:#SCP_INVENTORY_I, SELECT:#NET_DEMAND, SELECT:SCM_MST_LOCATION, SELECT:#INVENTORY_AGING_ORG, INSERT:#SCP_INTRANSIT_I, SELECT:SCM_DNM_INTRANSIT_V, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCM_MST_VMI_INT_SLOC, UPDATE:#SCP_INTRANSIT_I, SELECT:#SCP_INTRANSIT_I, INSERT:#CP_INFO, SELECT:SCP_MST_CELL_PROD_ASSY_MAP, SELECT:#CP_INFO, SELECT:SCP_OPMZ_INV_ADJ, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","FindData_Main","659","ctor","fox","SCP.SCP0125_GET_STOCK_ELEC_PLNT","SCP.SCP0125_GET_STOCK_ELEC_PLNT","MATCH","SP SCP0125_GET_STOCK_ELEC_PLNT","EXEC:SCP0125_GET_STOCK_ELEC_PLNT, SELECT:SCM_SYS_CALENDAR_M, SELECT:SCM_MST_MODELING, SELECT:DM_PLN_NET_DEMAND, SELECT:SCP_OPMZ_LOOKUP_MASTER_DETAIL, INSERT:#DIVISION, SELECT:SCM_MST_DIVISION, INSERT:#INVENTORY_ORG, SELECT:SCM_DNM_STOCK, SELECT:SCM_ITEM_M_SN, INSERT:#SCP_INVENTORY_I, SELECT:#INVENTORY_ORG, SELECT:SCM_MST_SITE, SELECT:#DIVISION, SELECT:SCP_OPT_ENG_DEMAND_SN, UPDATE:#SCP_INVENTORY_I, SELECT:#SCP_INVENTORY_I, SELECT:SCP_OPT_ENG_BOM_ELEC_SN, SELECT:SCP_OPMZ_INV_ADJ, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","FindData_Main","659","ctor","fox","SCP.SCP0125_GET_STOCK_ELEC_PLNT_UC","SCP.SCP0125_GET_STOCK_ELEC_PLNT_UC","MATCH","SP SCP0125_GET_STOCK_ELEC_PLNT_UC","EXEC:SCP0125_GET_STOCK_ELEC_PLNT_UC, SELECT:SCM_SYS_CALENDAR_M, SELECT:SCM_MST_MODELING, SELECT:DM_PLN_NET_DEMAND, SELECT:SCP_OPMZ_LOOKUP_MASTER_DETAIL, INSERT:#DIVISION, SELECT:SCM_MST_DIVISION, INSERT:#INVENTORY_ORG, SELECT:SCM_DNM_STOCK, SELECT:SCM_ITEM_M_SN, INSERT:#SCP_INVENTORY_I, SELECT:#INVENTORY_ORG, SELECT:SCM_MST_SITE, SELECT:#DIVISION, SELECT:SCP_OPT_ENG_DEMAND_SN, UPDATE:#SCP_INVENTORY_I, SELECT:#SCP_INVENTORY_I, SELECT:SCP_OPMZ_INV_ADJ, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","FindData_Main","659","ctor","fox","SCP.SCP0125_GET_MKT_FCST_ELEC_DEMAND","SCP.SCP0125_GET_MKT_FCST_ELEC_DEMAND","MATCH","SP SCP0125_GET_MKT_FCST_ELEC_DEMAND","EXEC:SCP0125_GET_MKT_FCST_ELEC_DEMAND, SELECT:SCP_ANL_PRODUCTION_PLAN, SELECT:SCM_MST_ITEM_SN, SELECT:SCP_OPMZ_DMD_ELEC","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","FindData_Main","659","ctor","fox","SCP.SCP0125_GET_STOCK_SECOND_OCV","SCP.SCP0125_GET_STOCK_SECOND_OCV","MATCH","SP SCP0125_GET_STOCK_SECOND_OCV","EXEC:SCP0125_GET_STOCK_SECOND_OCV, INSERT:#NICK_NAME_LIST, SELECT:SCM_MST_ITEM_SN, INSERT:#OCV_EXCEPT_LIST, SELECT:SCM_MST_BOM_SN_V, SELECT:SCM_MST_SITE, SELECT:SCP_OPMZ_LOOKUP_MASTER_DETAIL, SELECT:SCM_DNM_STOCK_SN, SELECT:#OCV_EXCEPT_LIST, SELECT:SCM_MST_MMD_OPERATION_SN, SELECT:#NICK_NAME_LIST, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCP_OPMZ_INV_SECOND_OCV","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","Save_Data","1100","ctor","fox","SCP.SCP0125_SAVE_MKT_FCST_ADJ","SCP.SCP0125_SAVE_MKT_FCST_ADJ","MATCH","SP SCP0125_SAVE_MKT_FCST_ADJ","EXEC:SCP0125_SAVE_MKT_FCST_ADJ, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:DM_PLN_NET_DEMAND, INSERT:SCP_OPMZ_DMD_ADJ, UPDATE:SCP_OPMZ_DMD_ADJ, DELETE:SCP_OPMZ_DMD_ADJ, INSERT:SCM_SYS_LOG_BATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","Save_Data","1400","ctor","fox","SCP.SCP0125_SAVE_STOCK_ADJ","SCP.SCP0125_SAVE_STOCK_ADJ","MATCH","SP SCP0125_SAVE_STOCK_ADJ","EXEC:SCP0125_SAVE_STOCK_ADJ, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, INSERT:SCP_OPMZ_INV_ADJ, UPDATE:SCP_OPMZ_INV_ADJ, DELETE:SCP_OPMZ_INV_ADJ, INSERT:SCM_SYS_LOG_BATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","Save_Data","1661","ctor","fox","SCP.SCP0125_SAVE_MKT_FCST_ELEC_DEMAND","SCP.SCP0125_SAVE_MKT_FCST_ELEC_DEMAND","MATCH","SP SCP0125_SAVE_MKT_FCST_ELEC_DEMAND","EXEC:SCP0125_SAVE_MKT_FCST_ELEC_DEMAND, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_ANL_PRODUCTION_PLAN, SELECT:SCP_OPMZ_DMD_ELEC, INSERT:SCP_OPMZ_DMD_ELEC, UPDATE:SCP_OPMZ_DMD_ELEC, DELETE:SCP_OPMZ_DMD_ELEC, INSERT:SCM_SYS_LOG_BATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","Save_SecondOcv","1923","ctor","fox","SCP.SCP0125_SAVE_STOCK_SECOND_OCV","SCP.SCP0125_SAVE_STOCK_SECOND_OCV","MATCH","SP SCP0125_SAVE_STOCK_SECOND_OCV","EXEC:SCP0125_SAVE_STOCK_SECOND_OCV, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, INSERT:SCP_OPMZ_INV_SECOND_OCV, UPDATE:SCP_OPMZ_INV_SECOND_OCV, DELETE:SCP_OPMZ_INV_SECOND_OCV, INSERT:SCM_SYS_LOG_BATCH","",""
```

### FILE flow.csv (24 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","button","FindButton","FindButton > FindData_Main","FindData_Main","659","SCP.SCP0125_GET_MKT_FCST_ADJ","MATCH","SP SCP0125_GET_MKT_FCST_ADJ","EXEC:SCP0125_GET_MKT_FCST_ADJ, SELECT:DM_PLN_NET_DEMAND, SELECT:SCM_MST_ITEM_SN, SELECT:SCP_OPMZ_DMD_ADJ, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","button","FindButton","FindButton > FindData_Main","FindData_Main","659","SCP.SCP0125_GET_STOCK_ADJ","MATCH","SP SCP0125_GET_STOCK_ADJ","EXEC:SCP0125_GET_STOCK_ADJ, SELECT:SCM_SYS_CALENDAR_M, SELECT:SCM_MST_MODELING, SELECT:DM_PLN_NET_DEMAND, SELECT:SCP_OPMZ_LOOKUP_MASTER_DETAIL, SELECT:SCM_MST_BOM_SN_V, SELECT:SCM_MST_SITE, SELECT:SCP_MST_FINAL_ITEM, INSERT:#NET_DEMAND, SELECT:DM_MST_VERSION, INSERT:#INVENTORY_ORG, SELECT:SCM_DNM_STOCK, SELECT:SCM_ITEM_M_SN, INSERT:#INVENTORY_AGING_ORG, SELECT:SCM_DNM_STOCK_AGING_V, INSERT:#SCP_INVENTORY_I, SELECT:#INVENTORY_ORG, REF:FN_GET_ITEM_OPERATION_GROUP, SELECT:SCM_DNM_INTRANSIT_C, UPDATE:#SCP_INVENTORY_I, SELECT:#SCP_INVENTORY_I, SELECT:#NET_DEMAND, SELECT:SCM_MST_LOCATION, SELECT:#INVENTORY_AGING_ORG, INSERT:#SCP_INTRANSIT_I, SELECT:SCM_DNM_INTRANSIT_V, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCM_MST_VMI_INT_SLOC, UPDATE:#SCP_INTRANSIT_I, SELECT:#SCP_INTRANSIT_I, INSERT:#CP_INFO, SELECT:SCP_MST_CELL_PROD_ASSY_MAP, SELECT:#CP_INFO, SELECT:SCP_OPMZ_INV_ADJ, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","button","FindButton","FindButton > FindData_Main","FindData_Main","659","SCP.SCP0125_GET_STOCK_ADJ_UC","MATCH","SP SCP0125_GET_STOCK_ADJ_UC","EXEC:SCP0125_GET_STOCK_ADJ_UC, SELECT:SCM_SYS_CALENDAR_M, SELECT:SCM_MST_MODELING, SELECT:DM_PLN_NET_DEMAND, SELECT:SCP_OPMZ_LOOKUP_MASTER_DETAIL, SELECT:SCM_MST_BOM_SN_V, SELECT:SCM_MST_SITE, SELECT:SCP_MST_FINAL_ITEM, INSERT:#NET_DEMAND, SELECT:DM_MST_VERSION, INSERT:#INVENTORY_ORG, SELECT:SCM_DNM_STOCK, SELECT:SCM_ITEM_M_SN, INSERT:#INVENTORY_AGING_ORG, SELECT:SCM_DNM_STOCK_AGING_V, INSERT:#SCP_INVENTORY_I, SELECT:#INVENTORY_ORG, REF:FN_GET_ITEM_OPERATION_GROUP, SELECT:SCM_DNM_INTRANSIT_C, UPDATE:#SCP_INVENTORY_I, SELECT:#SCP_INVENTORY_I, SELECT:#NET_DEMAND, SELECT:SCM_MST_LOCATION, SELECT:#INVENTORY_AGING_ORG, INSERT:#SCP_INTRANSIT_I, SELECT:SCM_DNM_INTRANSIT_V, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCM_MST_VMI_INT_SLOC, UPDATE:#SCP_INTRANSIT_I, SELECT:#SCP_INTRANSIT_I, INSERT:#CP_INFO, SELECT:SCP_MST_CELL_PROD_ASSY_MAP, SELECT:#CP_INFO, SELECT:SCP_OPMZ_INV_ADJ, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","button","FindButton","FindButton > FindData_Main","FindData_Main","659","SCP.SCP0125_GET_STOCK_ELEC_PLNT","MATCH","SP SCP0125_GET_STOCK_ELEC_PLNT","EXEC:SCP0125_GET_STOCK_ELEC_PLNT, SELECT:SCM_SYS_CALENDAR_M, SELECT:SCM_MST_MODELING, SELECT:DM_PLN_NET_DEMAND, SELECT:SCP_OPMZ_LOOKUP_MASTER_DETAIL, INSERT:#DIVISION, SELECT:SCM_MST_DIVISION, INSERT:#INVENTORY_ORG, SELECT:SCM_DNM_STOCK, SELECT:SCM_ITEM_M_SN, INSERT:#SCP_INVENTORY_I, SELECT:#INVENTORY_ORG, SELECT:SCM_MST_SITE, SELECT:#DIVISION, SELECT:SCP_OPT_ENG_DEMAND_SN, UPDATE:#SCP_INVENTORY_I, SELECT:#SCP_INVENTORY_I, SELECT:SCP_OPT_ENG_BOM_ELEC_SN, SELECT:SCP_OPMZ_INV_ADJ, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","button","FindButton","FindButton > FindData_Main","FindData_Main","659","SCP.SCP0125_GET_STOCK_ELEC_PLNT_UC","MATCH","SP SCP0125_GET_STOCK_ELEC_PLNT_UC","EXEC:SCP0125_GET_STOCK_ELEC_PLNT_UC, SELECT:SCM_SYS_CALENDAR_M, SELECT:SCM_MST_MODELING, SELECT:DM_PLN_NET_DEMAND, SELECT:SCP_OPMZ_LOOKUP_MASTER_DETAIL, INSERT:#DIVISION, SELECT:SCM_MST_DIVISION, INSERT:#INVENTORY_ORG, SELECT:SCM_DNM_STOCK, SELECT:SCM_ITEM_M_SN, INSERT:#SCP_INVENTORY_I, SELECT:#INVENTORY_ORG, SELECT:SCM_MST_SITE, SELECT:#DIVISION, SELECT:SCP_OPT_ENG_DEMAND_SN, UPDATE:#SCP_INVENTORY_I, SELECT:#SCP_INVENTORY_I, SELECT:SCP_OPMZ_INV_ADJ, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","button","FindButton","FindButton > FindData_Main","FindData_Main","659","SCP.SCP0125_GET_MKT_FCST_ELEC_DEMAND","MATCH","SP SCP0125_GET_MKT_FCST_ELEC_DEMAND","EXEC:SCP0125_GET_MKT_FCST_ELEC_DEMAND, SELECT:SCP_ANL_PRODUCTION_PLAN, SELECT:SCM_MST_ITEM_SN, SELECT:SCP_OPMZ_DMD_ELEC"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","button","FindButton","FindButton > FindData_Main","FindData_Main","659","SCP.SCP0125_GET_STOCK_SECOND_OCV","MATCH","SP SCP0125_GET_STOCK_SECOND_OCV","EXEC:SCP0125_GET_STOCK_SECOND_OCV, INSERT:#NICK_NAME_LIST, SELECT:SCM_MST_ITEM_SN, INSERT:#OCV_EXCEPT_LIST, SELECT:SCM_MST_BOM_SN_V, SELECT:SCM_MST_SITE, SELECT:SCP_OPMZ_LOOKUP_MASTER_DETAIL, SELECT:SCM_DNM_STOCK_SN, SELECT:#OCV_EXCEPT_LIST, SELECT:SCM_MST_MMD_OPERATION_SN, SELECT:#NICK_NAME_LIST, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCP_OPMZ_INV_SECOND_OCV"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","button","SaveButton","SaveButton > Save_Data","Save_Data","1100","SCP.SCP0125_SAVE_MKT_FCST_ADJ","MATCH","SP SCP0125_SAVE_MKT_FCST_ADJ","EXEC:SCP0125_SAVE_MKT_FCST_ADJ, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:DM_PLN_NET_DEMAND, INSERT:SCP_OPMZ_DMD_ADJ, UPDATE:SCP_OPMZ_DMD_ADJ, DELETE:SCP_OPMZ_DMD_ADJ, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","button","SaveButton","SaveButton > Save_Data","Save_Data","1400","SCP.SCP0125_SAVE_STOCK_ADJ","MATCH","SP SCP0125_SAVE_STOCK_ADJ","EXEC:SCP0125_SAVE_STOCK_ADJ, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, INSERT:SCP_OPMZ_INV_ADJ, UPDATE:SCP_OPMZ_INV_ADJ, DELETE:SCP_OPMZ_INV_ADJ, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","button","SaveButton","SaveButton > Save_Data","Save_Data","1661","SCP.SCP0125_SAVE_MKT_FCST_ELEC_DEMAND","MATCH","SP SCP0125_SAVE_MKT_FCST_ELEC_DEMAND","EXEC:SCP0125_SAVE_MKT_FCST_ELEC_DEMAND, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_ANL_PRODUCTION_PLAN, SELECT:SCP_OPMZ_DMD_ELEC, INSERT:SCP_OPMZ_DMD_ELEC, UPDATE:SCP_OPMZ_DMD_ELEC, DELETE:SCP_OPMZ_DMD_ELEC, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","button","SaveButton","SaveButton > Save_Data > Save_SecondOcv","Save_SecondOcv","1923","SCP.SCP0125_SAVE_STOCK_SECOND_OCV","MATCH","SP SCP0125_SAVE_STOCK_SECOND_OCV","EXEC:SCP0125_SAVE_STOCK_SECOND_OCV, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, INSERT:SCP_OPMZ_INV_SECOND_OCV, UPDATE:SCP_OPMZ_INV_SECOND_OCV, DELETE:SCP_OPMZ_INV_SECOND_OCV, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","button","SaveButton","SaveButton > Save_Data > Save_SecondOcv > FindData_Main","FindData_Main","659","SCP.SCP0125_GET_MKT_FCST_ADJ","MATCH","SP SCP0125_GET_MKT_FCST_ADJ","EXEC:SCP0125_GET_MKT_FCST_ADJ, SELECT:DM_PLN_NET_DEMAND, SELECT:SCM_MST_ITEM_SN, SELECT:SCP_OPMZ_DMD_ADJ, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","button","SaveButton","SaveButton > Save_Data > Save_SecondOcv > FindData_Main","FindData_Main","659","SCP.SCP0125_GET_STOCK_ADJ","MATCH","SP SCP0125_GET_STOCK_ADJ","EXEC:SCP0125_GET_STOCK_ADJ, SELECT:SCM_SYS_CALENDAR_M, SELECT:SCM_MST_MODELING, SELECT:DM_PLN_NET_DEMAND, SELECT:SCP_OPMZ_LOOKUP_MASTER_DETAIL, SELECT:SCM_MST_BOM_SN_V, SELECT:SCM_MST_SITE, SELECT:SCP_MST_FINAL_ITEM, INSERT:#NET_DEMAND, SELECT:DM_MST_VERSION, INSERT:#INVENTORY_ORG, SELECT:SCM_DNM_STOCK, SELECT:SCM_ITEM_M_SN, INSERT:#INVENTORY_AGING_ORG, SELECT:SCM_DNM_STOCK_AGING_V, INSERT:#SCP_INVENTORY_I, SELECT:#INVENTORY_ORG, REF:FN_GET_ITEM_OPERATION_GROUP, SELECT:SCM_DNM_INTRANSIT_C, UPDATE:#SCP_INVENTORY_I, SELECT:#SCP_INVENTORY_I, SELECT:#NET_DEMAND, SELECT:SCM_MST_LOCATION, SELECT:#INVENTORY_AGING_ORG, INSERT:#SCP_INTRANSIT_I, SELECT:SCM_DNM_INTRANSIT_V, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCM_MST_VMI_INT_SLOC, UPDATE:#SCP_INTRANSIT_I, SELECT:#SCP_INTRANSIT_I, INSERT:#CP_INFO, SELECT:SCP_MST_CELL_PROD_ASSY_MAP, SELECT:#CP_INFO, SELECT:SCP_OPMZ_INV_ADJ, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","button","SaveButton","SaveButton > Save_Data > Save_SecondOcv > FindData_Main","FindData_Main","659","SCP.SCP0125_GET_STOCK_ADJ_UC","MATCH","SP SCP0125_GET_STOCK_ADJ_UC","EXEC:SCP0125_GET_STOCK_ADJ_UC, SELECT:SCM_SYS_CALENDAR_M, SELECT:SCM_MST_MODELING, SELECT:DM_PLN_NET_DEMAND, SELECT:SCP_OPMZ_LOOKUP_MASTER_DETAIL, SELECT:SCM_MST_BOM_SN_V, SELECT:SCM_MST_SITE, SELECT:SCP_MST_FINAL_ITEM, INSERT:#NET_DEMAND, SELECT:DM_MST_VERSION, INSERT:#INVENTORY_ORG, SELECT:SCM_DNM_STOCK, SELECT:SCM_ITEM_M_SN, INSERT:#INVENTORY_AGING_ORG, SELECT:SCM_DNM_STOCK_AGING_V, INSERT:#SCP_INVENTORY_I, SELECT:#INVENTORY_ORG, REF:FN_GET_ITEM_OPERATION_GROUP, SELECT:SCM_DNM_INTRANSIT_C, UPDATE:#SCP_INVENTORY_I, SELECT:#SCP_INVENTORY_I, SELECT:#NET_DEMAND, SELECT:SCM_MST_LOCATION, SELECT:#INVENTORY_AGING_ORG, INSERT:#SCP_INTRANSIT_I, SELECT:SCM_DNM_INTRANSIT_V, SELECT:SCM_MST_FINAL_ITEM_V, SELECT:SCM_MST_VMI_INT_SLOC, UPDATE:#SCP_INTRANSIT_I, SELECT:#SCP_INTRANSIT_I, INSERT:#CP_INFO, SELECT:SCP_MST_CELL_PROD_ASSY_MAP, SELECT:#CP_INFO, SELECT:SCP_OPMZ_INV_ADJ, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","button","SaveButton","SaveButton > Save_Data > Save_SecondOcv > FindData_Main","FindData_Main","659","SCP.SCP0125_GET_STOCK_ELEC_PLNT","MATCH","SP SCP0125_GET_STOCK_ELEC_PLNT","EXEC:SCP0125_GET_STOCK_ELEC_PLNT, SELECT:SCM_SYS_CALENDAR_M, SELECT:SCM_MST_MODELING, SELECT:DM_PLN_NET_DEMAND, SELECT:SCP_OPMZ_LOOKUP_MASTER_DETAIL, INSERT:#DIVISION, SELECT:SCM_MST_DIVISION, INSERT:#INVENTORY_ORG, SELECT:SCM_DNM_STOCK, SELECT:SCM_ITEM_M_SN, INSERT:#SCP_INVENTORY_I, SELECT:#INVENTORY_ORG, SELECT:SCM_MST_SITE, SELECT:#DIVISION, SELECT:SCP_OPT_ENG_DEMAND_SN, UPDATE:#SCP_INVENTORY_I, SELECT:#SCP_INVENTORY_I, SELECT:SCP_OPT_ENG_BOM_ELEC_SN, SELECT:SCP_OPMZ_INV_ADJ, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","button","SaveButton","SaveButton > Save_Data > Save_SecondOcv > FindData_Main","FindData_Main","659","SCP.SCP0125_GET_STOCK_ELEC_PLNT_UC","MATCH","SP SCP0125_GET_STOCK_ELEC_PLNT_UC","EXEC:SCP0125_GET_STOCK_ELEC_PLNT_UC, SELECT:SCM_SYS_CALENDAR_M, SELECT:SCM_MST_MODELING, SELECT:DM_PLN_NET_DEMAND, SELECT:SCP_OPMZ_LOOKUP_MASTER_DETAIL, INSERT:#DIVISION, SELECT:SCM_MST_DIVISION, INSERT:#INVENTORY_ORG, SELECT:SCM_DNM_STOCK, SELECT:SCM_ITEM_M_SN, INSERT:#SCP_INVENTORY_I, SELECT:#INVENTORY_ORG, SELECT:SCM_MST_SITE, SELECT:#DIVISION, SELECT:SCP_OPT_ENG_DEMAND_SN, UPDATE:#SCP_INVENTORY_I, SELECT:#SCP_INVENTORY_I, SELECT:SCP_OPMZ_INV_ADJ, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","button","SaveButton","SaveButton > Save_Data > Save_SecondOcv > FindData_Main","FindData_Main","659","SCP.SCP0125_GET_MKT_FCST_ELEC_DEMAND","MATCH","SP SCP0125_GET_MKT_FCST_ELEC_DEMAND","EXEC:SCP0125_GET_MKT_FCST_ELEC_DEMAND, SELECT:SCP_ANL_PRODUCTION_PLAN, SELECT:SCM_MST_ITEM_SN, SELECT:SCP_OPMZ_DMD_ELEC"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","button","SaveButton","SaveButton > Save_Data > Save_SecondOcv > FindData_Main","FindData_Main","659","SCP.SCP0125_GET_STOCK_SECOND_OCV","MATCH","SP SCP0125_GET_STOCK_SECOND_OCV","EXEC:SCP0125_GET_STOCK_SECOND_OCV, INSERT:#NICK_NAME_LIST, SELECT:SCM_MST_ITEM_SN, INSERT:#OCV_EXCEPT_LIST, SELECT:SCM_MST_BOM_SN_V, SELECT:SCM_MST_SITE, SELECT:SCP_OPMZ_LOOKUP_MASTER_DETAIL, SELECT:SCM_DNM_STOCK_SN, SELECT:#OCV_EXCEPT_LIST, SELECT:SCM_MST_MMD_OPERATION_SN, SELECT:#NICK_NAME_LIST, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCP_OPMZ_INV_SECOND_OCV"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","unreached","(진입점 미연결)","GetSearchInfo","GetSearchInfo","241","SCP.SCP0125_GET_SEARCH_INFO","MATCH","SP SCP0125_GET_SEARCH_INFO","EXEC:SCP0125_GET_SEARCH_INFO, SELECT:DM_MST_VERSION, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_PROJECT, SELECT:SCM_MST_SSO_USER_INFO, SELECT:SCM_MST_SSO_DEPT_INFO, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, REF:STRING_SPLIT, SELECT:SCM_MST_LINE_SN, SELECT:SCM_MST_FACTORY_SN"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","unreached","(진입점 미연결)","<field:dtFcstType>","<field:dtFcstType>","61","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","unreached","(진입점 미연결)","<field:dtIncoterms>","<field:dtIncoterms>","62","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","unreached","(진입점 미연결)","<field:dtStockType>","<field:dtStockType>","63","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","unreached","(진입점 미연결)","<field:dtDivision_GM>","<field:dtDivision_GM>","64","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","unreached","(진입점 미연결)","<field:dtBefore_YN>","<field:dtBefore_YN>","68","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
```

### FILE events.csv (9 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench",".ctor","164","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","InitEvent","427","cboDivision","SelectedIndexChanged","ClbDivision_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","InitEvent","428","cboPlanDate","SelectedIndexChanged","CboPlanDate_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","InitEvent","430","this.spdMain","CellClick","spdMain_CellClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","InitEvent","431","this.spdMain","CellDoubleClick","SpdMain_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","InitEvent","432","this.spdMain","ActiveSheetChanged","SpdMain_ActiveSheetChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","InitEvent","433","this.spdMain","ActiveSheetChanging","spdSub_ActiveSheetChanging","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","InitEvent","434","this.spdMain","ClipboardPasted","SpdMain_ClipboardPasted","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","InitEvent","435","this.spdMain","ComboSelChange","SpdMain_ComboSelChange","+="
```

### FILE controls.csv (22 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","usrLayoutControl1","GSCM.Windows.Forms.Controls.UsrLayoutControl","","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","layoutControlGroup1","DevExpress.XtraLayout.LayoutControlGroup","","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","dpPlanDate_Days","GSCM.Windows.Forms.Controls.UsrDatePicker","usrLayoutControl2","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","txtItem","GSCM.Windows.Forms.Controls.UsrTextBox","usrLayoutControl2","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","txtNickName","GSCM.Windows.Forms.Controls.UsrTextBox","usrLayoutControl2","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","cboPlanDate","GSCM.Windows.Forms.Controls.UsrComboBox","usrLayoutControl2","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","cboVersion","GSCM.Windows.Forms.Controls.UsrComboBox","usrLayoutControl2","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","cboDivision","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","lciVersion","DevExpress.XtraLayout.LayoutControlItem","","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","lciPlanDate","DevExpress.XtraLayout.LayoutControlItem","","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","Division","DevExpress.XtraLayout.LayoutControlItem","","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","emptySpaceItem2","DevExpress.XtraLayout.EmptySpaceItem","","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","layoutControlItem1","DevExpress.XtraLayout.LayoutControlItem","","49"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","layoutControlItem3","DevExpress.XtraLayout.LayoutControlItem","","50"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","lciPlanDate_Days","DevExpress.XtraLayout.LayoutControlItem","","51"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","spdMain","FarPoint.Win.Spread.FpSpread","this","52"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","53"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","imageList1","System.Windows.Forms.ImageList","","54"
```

### FILE props.csv (40 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","80","usrLayoutControl1","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","84","usrLayoutControl1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","93","layoutControlGroup1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","98","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","101","usrConditionPanel1","Size","new System.Drawing.Size(1093, 45)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","103","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","114","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","118","usrLayoutControl2","Size","new System.Drawing.Size(1093, 45)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","120","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","152","dpPlanDate_Days","Size","new System.Drawing.Size(89, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","187","txtItem","Size","new System.Drawing.Size(186, 22)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","221","txtNickName","Size","new System.Drawing.Size(186, 22)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","232","cboPlanDate","Size","new System.Drawing.Size(139, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","242","cboVersion","Size","new System.Drawing.Size(158, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","277","cboDivision","Size","new System.Drawing.Size(152, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","296","layoutControlGroup2","Size","new System.Drawing.Size(1330, 68)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","304","emptySpaceItem1","Size","new System.Drawing.Size(10, 38)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","311","lciVersion","Control","this.cboVersion"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","316","lciVersion","Size","new System.Drawing.Size(250, 38)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","318","lciVersion","Text","""MKT FCST Ver."""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","327","lciPlanDate","Control","this.cboPlanDate"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","332","lciPlanDate","Size","new System.Drawing.Size(200, 38)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","334","lciPlanDate","Text","""Plan Date"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","343","Division","Control","this.cboDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","349","Division","Size","new System.Drawing.Size(200, 38)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","360","emptySpaceItem2","Size","new System.Drawing.Size(1310, 10)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","365","layoutControlItem1","Control","this.txtNickName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","370","layoutControlItem1","Size","new System.Drawing.Size(250, 38)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","372","layoutControlItem1","Text","""Nick Name"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","377","layoutControlItem3","Control","this.txtItem"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","382","layoutControlItem3","Size","new System.Drawing.Size(250, 38)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","384","layoutControlItem3","Text","""Model"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","391","lciPlanDate_Days","Control","this.dpPlanDate_Days"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","396","lciPlanDate_Days","Size","new System.Drawing.Size(150, 38)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","398","lciPlanDate_Days","Text","""Plan Date"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","406","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","411","spdMain","Size","new System.Drawing.Size(1093, 529)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","469","this","Text","""SCP0125_Workbench"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","RefreshPlanDate","268","dpPlanDate_Days","Text","DateTime.Now.ToShortDateString()"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","SpdMain_ActiveSheetChanged","2039","dpPlanDate_Days","Text","DateTime.Now.ToShortDateString()"
```

### FILE grid_effective.csv (102 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"Elec. Demand","META+코드연결","CHG_QTY","Changed Qty*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Elec. Demand","META+코드연결","CHG_RSN","Reason*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Elec. Demand","META+코드연결","CHG_TYPE","Change Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Elec. Demand","META+코드연결","DIVISION_ID","Division*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Elec. Demand","META+코드연결","ITEM_ID","Item*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Elec. Demand","META+코드연결","LAST_UPDATE_DATE","Last Update Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Elec. Demand","META+코드연결","LAST_UPDATED_BY","Last Updated By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Elec. Demand","META+코드연결","LINE_ID","Line*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Elec. Demand","META+코드연결","NICK_NAME","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Elec. Demand","META+코드연결","OPERATION_ID","Operation ID*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Elec. Demand","META+코드연결","PLAN_START_YYYYMMDD","PLAN_START_YYYYMMDD","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Elec. Demand","META+코드연결","PLAN_TYPE","Plan Type*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Elec. Demand","META+코드연결","PLANT_SITE_ID","Plant Site*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Elec. Demand","META+코드연결","PRE_CHG_QTY","PRE_CHG_QTY","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Elec. Demand","META+코드연결","PRE_CHG_RSN","PRE_CHG_RSN","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Elec. Demand","META+코드연결","QTY","Origin Qty","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Elec. Demand","META+코드연결","SEQ","SEQ*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Elec. Demand","META+코드연결","YYYYMMDD","Date*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MKT FCST","META+코드연결","CELL_PROD_SITE_ID","Cell Prod site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MKT FCST","META+코드연결","CHG_QTY","Changed Qty*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MKT FCST","META+코드연결","CHG_RSN","Reason*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MKT FCST","META+코드연결","CHG_TYPE","Change Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MKT FCST","META+코드연결","CUTOFF_YYYYMMDD","CUTOFF_YYYYMMDD","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MKT FCST","META+코드연결","DIVISION_ID","Division*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MKT FCST","META+코드연결","DUE_DATE","Due Date*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MKT FCST","META+코드연결","FCST_TYPE","FCST Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MKT FCST","META+코드연결","FCST_TYPE_NAME","FCST Type*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MKT FCST","META+코드연결","INCOTERMS","Incoterms*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MKT FCST","META+코드연결","ITEM_ID","Item*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MKT FCST","META+코드연결","LAST_UPDATE_DATE","Last Update Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MKT FCST","META+코드연결","LAST_UPDATED_BY","Last Updated By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MKT FCST","META+코드연결","NICK_NAME","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MKT FCST","META+코드연결","PLANT_SITE_ID","Plant site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MKT FCST","META+코드연결","PRE_CHG_QTY","PRE_CHG_QTY","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MKT FCST","META+코드연결","PRE_CHG_RSN","PRE_CHG_RSN","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MKT FCST","META+코드연결","PROJECT_CODE","Project Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MKT FCST","META+코드연결","PROJECT_CODE_40","Project Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MKT FCST","META+코드연결","QTY","Origin Qty","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MKT FCST","META+코드연결","SCM_SITE_ID","Sales site*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MKT FCST","META+코드연결","VERSION_NO","Version*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"STOCK","META+코드연결","BEFORE_DEGAS","Before Degas*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"STOCK","META+코드연결","CHG_QTY","Changed Qty*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"STOCK","META+코드연결","CHG_RSN","Reason*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"STOCK","META+코드연결","CHG_TYPE","Change Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"STOCK","META+코드연결","CUTOFF_YYYYMMDD","CUTOFF_YYYYMMDD","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"STOCK","META+코드연결","DIVISION_ID","Division*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"STOCK","META+코드연결","FROM_SITE_ID","From site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"STOCK","META+코드연결","INCOTERMS","Incoterms","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"STOCK","META+코드연결","INV_DATE","Date*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"STOCK","META+코드연결","ITEM_ID","Item*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"STOCK","META+코드연결","LAST_UPDATE_DATE","Last Update Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"STOCK","META+코드연결","LAST_UPDATED_BY","Last Updated By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"STOCK","META+코드연결","LINE_ID","Line*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"STOCK","META+코드연결","NICK_NAME","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"STOCK","META+코드연결","PRE_CHG_QTY","PRE_CHG_QTY","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"STOCK","META+코드연결","PRE_CHG_RSN","PRE_CHG_RSN","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"STOCK","META+코드연결","PROJECT_CODE","Project Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"STOCK","META+코드연결","QTY","Origin Qty","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"STOCK","META+코드연결","SCM_SITE_ID","SCM site*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"STOCK","META+코드연결","SRCE_DIVS_CD","SRCE_DIVS_CD","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"STOCK","META+코드연결","STOCK_TYPE","Stock Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"STOCK","META+코드연결","STOCK_TYPE_NAME","Stock Type*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(2nd OCV)","META+코드연결","CHG_QTY","Changed Qty*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(2nd OCV)","META+코드연결","CHG_RSN","Reason*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(2nd OCV)","META+코드연결","CHG_TYPE","Change Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(2nd OCV)","META+코드연결","CUTOFF_YYYYMMDD","CUTOFF_YYYYMMDD","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(2nd OCV)","META+코드연결","DIVISION_ID","Division*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(2nd OCV)","META+코드연결","ITEM_ID","Item*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(2nd OCV)","META+코드연결","LAST_UPDATE_DATE","Last Update Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(2nd OCV)","META+코드연결","LAST_UPDATED_BY","Last Updated By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(2nd OCV)","META+코드연결","NICK_NAME","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(2nd OCV)","META+코드연결","OPERATION_ID","Operation ID*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(2nd OCV)","META+코드연결","OPERATION_NAME","Operation","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(2nd OCV)","META+코드연결","PLANT_ID","Plant*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(2nd OCV)","META+코드연결","PRE_CHG_QTY","PRE_CHG_QTY","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(2nd OCV)","META+코드연결","PRE_CHG_RSN","PRE_CHG_RSN","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(2nd OCV)","META+코드연결","QTY","Origin Qty","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(2nd OCV)","META+코드연결","SECOND_OCV_DATE","2nd OCV Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(2nd OCV)","META+코드연결","SECOND_OCV_TIME","2nd OCV Time","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(2nd OCV)","META+코드연결","STOCK_TYPE","Stock Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(2nd OCV)","META+코드연결","STOCK_TYPE_NAME","Stock Type*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(Elec. Plant)","META+코드연결","CHG_QTY","Changed Qty*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(Elec. Plant)","META+코드연결","CHG_RSN","Reason*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(Elec. Plant)","META+코드연결","CHG_TYPE","Change Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(Elec. Plant)","META+코드연결","CUTOFF_YYYYMMDD","CUTOFF_YYYYMMDD","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(Elec. Plant)","META+코드연결","DIVISION_ID","Division*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(Elec. Plant)","META+코드연결","FROM_SITE_ID","From site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(Elec. Plant)","META+코드연결","INCOTERMS","Incoterms","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(Elec. Plant)","META+코드연결","INV_DATE","Date*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(Elec. Plant)","META+코드연결","ITEM_ID","Item*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(Elec. Plant)","META+코드연결","LAST_UPDATE_DATE","Last Update Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(Elec. Plant)","META+코드연결","LAST_UPDATED_BY","Last Updated By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(Elec. Plant)","META+코드연결","LOCATION_CODE","Location*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(Elec. Plant)","META+코드연결","NICK_NAME","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(Elec. Plant)","META+코드연결","PRE_CHG_QTY","PRE_CHG_QTY","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(Elec. Plant)","META+코드연결","PRE_CHG_RSN","PRE_CHG_RSN","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(Elec. Plant)","META+코드연결","PROJECT_CODE","Project Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(Elec. Plant)","META+코드연결","QTY","Origin Qty","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(Elec. Plant)","META+코드연결","SCM_SITE_ID","SCM site*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(Elec. Plant)","META+코드연결","SRCE_DIVS_CD","SRCE_DIVS_CD","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(Elec. Plant)","META+코드연결","STOCK_TYPE","Stock Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock(Elec. Plant)","META+코드연결","STOCK_TYPE_NAME","Stock Type*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
```

### FILE grid_code.csv (45 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","CreateSpread","312","MKT FCST","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ MKT FCST ¦ MKT FCST ¦ 1 ¦ 1 ¦ 30","","","spdMain ¦ SpdSheet.shtMktFcst ¦ SpdSheet.shtMktFcst ¦ 1 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","CreateSpread","313","Stock","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Stock ¦ Stock ¦ 1 ¦ 1 ¦ 30","","","spdMain ¦ SpdSheet.shtStock ¦ SpdSheet.shtStock ¦ 1 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","CreateSpread","314","Stock(Elec. Plant)","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Stock(Elec. Plant) ¦ Stock(Elec. Plant) ¦ 1 ¦ 1 ¦ 30","","","spdMain ¦ SpdSheet.shtStockElec ¦ SpdSheet.shtStockElec ¦ 1 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","CreateSpread","315","Elec. Demand","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Elec. Demand ¦ Elec. Demand ¦ 1 ¦ 1 ¦ 30","","","spdMain ¦ SpdSheet.shtElecDemand ¦ SpdSheet.shtElecDemand ¦ 1 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","CreateSpread","316","Stock(2nd OCV)","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Stock(2nd OCV) ¦ Stock(2nd OCV) ¦ 1 ¦ 1 ¦ 30","","","spdMain ¦ SpdSheet.shtStockSecondOcv ¦ SpdSheet.shtStockSecondOcv ¦ 1 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","CreateSpread","318","MKT FCST","SHEET","GetSheetInfo","HARDCODED","","","","{?spdMain.Name} ¦ MKT FCST","","","spdMain.Name ¦ SpdSheet.shtMktFcst"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","CreateSpread","321","Stock","SHEET","GetSheetInfo","HARDCODED","","","","{?spdMain.Name} ¦ Stock","","","spdMain.Name ¦ SpdSheet.shtStock"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","CreateSpread","325","Stock(Elec. Plant)","SHEET","GetSheetInfo","HARDCODED","","","","{?spdMain.Name} ¦ Stock(Elec. Plant)","","","spdMain.Name ¦ SpdSheet.shtStockElec"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","CreateSpread","328","Elec. Demand","SHEET","GetSheetInfo","HARDCODED","","","","{?spdMain.Name} ¦ Elec. Demand","","","spdMain.Name ¦ SpdSheet.shtElecDemand"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","CreateSpread","333","Stock(2nd OCV)","SHEET","GetSheetInfo","HARDCODED","","","","{?spdMain.Name} ¦ Stock(2nd OCV)","","","spdMain.Name ¦ SpdSheet.shtStockSecondOcv"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","CreateSpread","336","Stock(2nd OCV)","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","InitSpread","345","","SHEET","InitSheet","EXPR","","","","{?spreadInfo.SheetName}","","if(spreadInfo.SheetName == ""MKT FCST"")","spreadInfo.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","InitSpread","355","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:spreadInfo} ¦ 1","siObj,iColumnHeaderRowCount","if(spreadInfo.SheetName == ""MKT FCST"")","spreadInfo ¦ 1"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","InitSpread","360","","SHEET","InitSheet","EXPR","","","","{?spreadInfo.SheetName}","","else!(spreadInfo.SheetName == ""MKT FCST"") ⟫ if(spreadInfo.SheetName == ""Stock"")","spreadInfo.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","InitSpread","375","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:spreadInfo} ¦ 1","siObj,iColumnHeaderRowCount","else!(spreadInfo.SheetName == ""MKT FCST"") ⟫ if(spreadInfo.SheetName == ""Stock"")","spreadInfo ¦ 1"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","InitSpread","381","","SHEET","InitSheet","EXPR","","","","{?spreadInfo.SheetName}","","else!(spreadInfo.SheetName == ""MKT FCST"") ⟫ else!(spreadInfo.SheetName == ""Stock"") ⟫ if(spreadInfo.SheetName == ""Stock(Elec. Plant)"")","spreadInfo.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","InitSpread","383","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:spreadInfo} ¦ 1","siObj,iColumnHeaderRowCount","else!(spreadInfo.SheetName == ""MKT FCST"") ⟫ else!(spreadInfo.SheetName == ""Stock"") ⟫ if(spreadInfo.SheetName == ""Stock(Elec. Plant)"")","spreadInfo ¦ 1"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","InitSpread","388","","SHEET","InitSheet","EXPR","","","","{?spreadInfo.SheetName}","","else!(spreadInfo.SheetName == ""MKT FCST"") ⟫ else!(spreadInfo.SheetName == ""Stock"") ⟫ else!(spreadInfo.SheetName == ""Stock(Elec. Plant)"") ⟫ if(spreadInfo.SheetName == ""Elec. Demand"")","spreadInfo.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","InitSpread","390","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:spreadInfo} ¦ 1","siObj,iColumnHeaderRowCount","else!(spreadInfo.SheetName == ""MKT FCST"") ⟫ else!(spreadInfo.SheetName == ""Stock"") ⟫ else!(spreadInfo.SheetName == ""Stock(Elec. Plant)"") ⟫ if(spreadInfo.SheetName == ""Elec. Demand"")","spreadInfo ¦ 1"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","InitSpread","397","","SHEET","InitSheet","EXPR","","","","{?spreadInfo.SheetName}","","else!(spreadInfo.SheetName == ""MKT FCST"") ⟫ else!(spreadInfo.SheetName == ""Stock"") ⟫ else!(spreadInfo.SheetName == ""Stock(Elec. Plant)"") ⟫ else!(spreadInfo.SheetName == ""Elec. Demand"") ⟫ if(spreadInfo.SheetName == ""Stock(2nd OCV)"")","spreadInfo.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","InitSpread","399","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:spreadInfo} ¦ 1","siObj,iColumnHeaderRowCount","else!(spreadInfo.SheetName == ""MKT FCST"") ⟫ else!(spreadInfo.SheetName == ""Stock"") ⟫ else!(spreadInfo.SheetName == ""Stock(Elec. Plant)"") ⟫ else!(spreadInfo.SheetName == ""Elec. Demand"") ⟫ if(spreadInfo.SheetName == ""Stock(2nd OCV)"")","spreadInfo ¦ 1"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","InitSpread","409","0","SHEET","ChangeSheet","EXPR","","","","0","","","0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","InitSpread","410","MKT FCST","SHEET","ChangeActiveSheet","HARDCODED","","","","MKT FCST","sSheetName","","SpdSheet.shtMktFcst"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","SetSpreadInit","418","0","SHEET","ChangeSheet","EXPR","","","","0","","if(sheetName.Equals(""MKT FCST""))","0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","SetSpreadInit","419","0","SHEET","InitSheet","EXPR","","","","0","","if(sheetName.Equals(""MKT FCST""))","0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","SetSpreadInit","422","0","META_BUILD","SetSheetHeaderColumnSCP","EXPR","","","","{p:siObj} ¦ 1 ¦ {?false} ¦ ","siObj,iColumnHeaderRowCount,chkAll,datePreColumnName","","siObj ¦ 1 ¦ false ¦ """""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","SetVisibleSheetColumns","447","","OVERRIDE","SetVisibleSheetColumn","HARDCODED","","","","{?GetSheetInfo(spdMain.Name, SpdSheet.shtMktFcst)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtStock)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockElec)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtElecDemand)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockSecondOcv)} || {?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} ¦ PROJECT_CODE ¦ 0 ¦ {?false}","si,columnName,columnWidth,visible","if(_sActiveSheetName == ""MKT FCST"") ⟫ if(division == ""40"")","siMain ¦ DefColumns.PROJECT_CODE ¦ 0 ¦ false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","SetVisibleSheetColumns","448","","OVERRIDE","SetVisibleSheetColumn","HARDCODED","","","","{?GetSheetInfo(spdMain.Name, SpdSheet.shtMktFcst)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtStock)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockElec)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtElecDemand)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockSecondOcv)} || {?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} ¦ PROJECT_CODE_40 ¦ 100 ¦ {?true}","si,columnName,columnWidth,visible","if(_sActiveSheetName == ""MKT FCST"") ⟫ if(division == ""40"")","siMain ¦ DefColumns.PROJECT_CODE_40 ¦ 100 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","SetVisibleSheetColumns","452","","OVERRIDE","SetVisibleSheetColumn","HARDCODED","","","","{?GetSheetInfo(spdMain.Name, SpdSheet.shtMktFcst)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtStock)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockElec)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtElecDemand)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockSecondOcv)} || {?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} ¦ PROJECT_CODE ¦ 100 ¦ {?true}","si,columnName,columnWidth,visible","if(_sActiveSheetName == ""MKT FCST"") ⟫ else!(division == ""40"")","siMain ¦ DefColumns.PROJECT_CODE ¦ 100 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","SetVisibleSheetColumns","453","","OVERRIDE","SetVisibleSheetColumn","HARDCODED","","","","{?GetSheetInfo(spdMain.Name, SpdSheet.shtMktFcst)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtStock)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockElec)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtElecDemand)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockSecondOcv)} || {?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} ¦ PROJECT_CODE_40 ¦ 0 ¦ {?false}","si,columnName,columnWidth,visible","if(_sActiveSheetName == ""MKT FCST"") ⟫ else!(division == ""40"")","siMain ¦ DefColumns.PROJECT_CODE_40 ¦ 0 ¦ false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","SetVisibleSheetColumns","461","","OVERRIDE","SetVisibleSheetColumn","HARDCODED","","","","{?GetSheetInfo(spdMain.Name, SpdSheet.shtMktFcst)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtStock)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockElec)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtElecDemand)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockSecondOcv)} || {?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} ¦ LINE_ID ¦ 100 ¦ {?true}","si,columnName,columnWidth,visible","if(_sActiveSheetName == ""Stock""|| _sActiveSheetName == ""Stock(Elec. Plant)"") ⟫ if(_sActiveSheetName == ""Stock""&& division == ""81_UC"")","siMain ¦ DefColumns.LINE_ID ¦ 100 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","SetVisibleSheetColumns","462","","OVERRIDE","SetVisibleSheetColumn","HARDCODED","","","","{?GetSheetInfo(spdMain.Name, SpdSheet.shtMktFcst)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtStock)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockElec)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtElecDemand)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockSecondOcv)} || {?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} ¦ BEFORE_DEGAS ¦ 80 ¦ {?true}","si,columnName,columnWidth,visible","if(_sActiveSheetName == ""Stock""|| _sActiveSheetName == ""Stock(Elec. Plant)"") ⟫ if(_sActiveSheetName == ""Stock""&& division == ""81_UC"")","siMain ¦ DefColumns.BEFORE_DEGAS ¦ 80 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","SetVisibleSheetColumns","467","","OVERRIDE","SetVisibleSheetColumn","HARDCODED","","","","{?GetSheetInfo(spdMain.Name, SpdSheet.shtMktFcst)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtStock)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockElec)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtElecDemand)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockSecondOcv)} || {?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} ¦ LINE_ID ¦ 0 ¦ {?false}","si,columnName,columnWidth,visible","if(_sActiveSheetName == ""Stock""|| _sActiveSheetName == ""Stock(Elec. Plant)"") ⟫ else!(_sActiveSheetName == ""Stock""&& division == ""81_UC"")","siMain ¦ DefColumns.LINE_ID ¦ 0 ¦ false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","SetVisibleSheetColumns","468","","OVERRIDE","SetVisibleSheetColumn","HARDCODED","","","","{?GetSheetInfo(spdMain.Name, SpdSheet.shtMktFcst)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtStock)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockElec)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtElecDemand)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockSecondOcv)} || {?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} ¦ BEFORE_DEGAS ¦ 0 ¦ {?false}","si,columnName,columnWidth,visible","if(_sActiveSheetName == ""Stock""|| _sActiveSheetName == ""Stock(Elec. Plant)"") ⟫ else!(_sActiveSheetName == ""Stock""&& division == ""81_UC"")","siMain ¦ DefColumns.BEFORE_DEGAS ¦ 0 ¦ false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","SetVisibleSheetColumns","473","","OVERRIDE","SetVisibleSheetColumn","HARDCODED","","","","{?GetSheetInfo(spdMain.Name, SpdSheet.shtMktFcst)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtStock)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockElec)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtElecDemand)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtStockSecondOcv)} || {?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} ¦ LINE_ID ¦ 100 ¦ {?true}","si,columnName,columnWidth,visible","else!(_sActiveSheetName == ""Stock""|| _sActiveSheetName == ""Stock(Elec. Plant)"") ⟫ if(_sActiveSheetName == ""Elec. Demand"")","siMain ¦ DefColumns.LINE_ID ¦ 100 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","EditButton","516","","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?spdMain.ActiveSheetIndex}","","if(spdMain != null)","spdMain.Name ¦ spdMain.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","FindData_Main","561","MKT FCST","SHEET","ChangeSheet","HARDCODED","","","","MKT FCST","","if(_sActiveSheetName == ""MKT FCST"")","SpdSheet.shtMktFcst"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","FindData_Main","572","Stock","SHEET","ChangeSheet","HARDCODED","","","","Stock","","else!(_sActiveSheetName == ""MKT FCST"") ⟫ if(_sActiveSheetName == ""Stock"")","SpdSheet.shtStock"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","FindData_Main","588","Stock(Elec. Plant)","SHEET","ChangeSheet","HARDCODED","","","","Stock(Elec. Plant)","","else!(_sActiveSheetName == ""MKT FCST"") ⟫ else!(_sActiveSheetName == ""Stock"") ⟫ if(_sActiveSheetName == ""Stock(Elec. Plant)"")","SpdSheet.shtStockElec"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","FindData_Main","603","Elec. Demand","SHEET","ChangeSheet","HARDCODED","","","","Elec. Demand","","else!(_sActiveSheetName == ""MKT FCST"") ⟫ else!(_sActiveSheetName == ""Stock"") ⟫ else!(_sActiveSheetName == ""Stock(Elec. Plant)"") ⟫ if(_sActiveSheetName == ""Elec. Demand"")","SpdSheet.shtElecDemand"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","FindData_Main","612","Stock(2nd OCV)","SHEET","ChangeSheet","HARDCODED","","","","Stock(2nd OCV)","","else!(_sActiveSheetName == ""MKT FCST"") ⟫ else!(_sActiveSheetName == ""Stock"") ⟫ else!(_sActiveSheetName == ""Stock(Elec. Plant)"") ⟫ else!(_sActiveSheetName == ""Elec. Demand"") ⟫ if(_sActiveSheetName == ""Stock(2nd OCV)"")","SpdSheet.shtStockSecondOcv"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","428","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","429","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","430","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs","SCP0125_Workbench","InitializeComponent","431","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (23 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","InitControls","214","dr","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","InitControls","214","dtPlantSiteAll.Rows[i]","PLANT_ID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","InitControls","215","dr","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","InitControls","215","dtPlantSiteAll.Rows[i]","PLANT_ID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","InitControls","216","dr","DIVISION_ID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","InitControls","216","dtPlantSiteAll.Rows[i]","DIVISION_ID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","InitSpread","363","drLine","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","InitSpread","364","drLine","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","Insert_Row","732","DBUtils.Filter(dtVersionNo, ""DIVISION_ID = '"" + division_id + ""' AND CODE = '"" + versionNo + ""'"").Rows[0]","YYYYMMDD","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","SpdMain_ClipboardPasted","2247","dtFcstType.Select().Where(c => c[""NAME""].ToString() == siMain.ActiveSheet.Cells[iRow, iCol].Text).FirstOrDefault()","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","SpdMain_ClipboardPasted","2247","c","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","SpdMain_ClipboardPasted","2264","dtStockType.Select().Where(c => c[""NAME""].ToString() == siMain.ActiveSheet.Cells[iRow, iCol].Text).FirstOrDefault()","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","SpdMain_ClipboardPasted","2264","c","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","SpdMain_ComboSelChange","2306","dtFcstType.Select().Where(c => c[""NAME""].ToString() == siMain.ActiveSheet.Cells[e.Row, e.Column].Text).FirstOrDefault()","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","SpdMain_ComboSelChange","2306","c","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","SpdMain_ComboSelChange","2315","dtStockType.Select().Where(c => c[""NAME""].ToString() == siMain.ActiveSheet.Cells[e.Row, e.Column].Text).FirstOrDefault()","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","SpdMain_ComboSelChange","2315","c","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","SpdMain_ComboSelChange","2328","dtPlant.Rows[0]","PLANT_ID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","SpdMain_ComboSelChange","2347","dtPlant.Rows[0]","PLANT_ID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","SpdMain_ComboSelChange","2369","dtStockType.Select().Where(c => c[""NAME""].ToString() == siMain.ActiveSheet.Cells[e.Row, e.Column].Text).FirstOrDefault()","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","SpdMain_ComboSelChange","2369","c","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","GetOperationByLine","2386","dtPlant.Rows[0]","PLANT_ID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs","SCP0125_Workbench","GetOperationByLine","2393","dtTemp.Rows[0]","OPERATION_ID","[]"
```

### FILE commented_calls.csv (0 rows)
```csv
"variant","file","line","kind","candidate","key","status"
```

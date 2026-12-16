# SCP0085 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.csproj | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.csproj | 1148 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.csproj | 886 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| event:datePicker.ValueChanged | DatePicker_ValueChanged > GetSearchInfo | 238 | SCP.SCP0085_GET_SEARCH_INFO | NOT_IN_FOXQUERY |  |
| button:FindButton | FindButton > Find_Data | 441 | SCP.SCP0085_GET_ENDING_INVENTORY | MATCH | SP SCP0085_GET_ENDING_INVENTORY |
| button:FindButton | FindButton > Find_Data | 441 | SCP.SCP0085_GET_ENDING_INVENTORY_DAILY | MATCH | SP SCP0085_GET_ENDING_INVENTORY_DAILY |
| event:monthPicker.ValueChanged | MonthPicker_ValueChanged > GetSearchInfo | 238 | SCP.SCP0085_GET_SEARCH_INFO | NOT_IN_FOXQUERY |  |
| event:RdoDate.CheckedChanged | rdButton_Changed > SetRadioControl > GetSearchInfo | 238 | SCP.SCP0085_GET_SEARCH_INFO | NOT_IN_FOXQUERY |  |
| event:RdoMonth.CheckedChanged | rdButton_Changed > SetRadioControl > GetSearchInfo | 238 | SCP.SCP0085_GET_SEARCH_INFO | NOT_IN_FOXQUERY |  |
| event:this.Load | Form_Load > SetRadioControl > GetSearchInfo | 238 | SCP.SCP0085_GET_SEARCH_INFO | NOT_IN_FOXQUERY |  |
| event:this.Load | Form_Load > InitControls > GetMonthRange | 498 | SCP.SCP0084_GET_MONTH_RANGE | MATCH | SP SCP0084_GET_MONTH_RANGE |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| SCP.SCP0084_GET_MONTH_RANGE | MATCH | 1 | SP SCP0084_GET_MONTH_RANGE | EXEC:SCP0084_GET_MONTH_RANGE, SELECT:SCP_ANL_LONG_TERM_STOCK |  |
| SCP.SCP0085_GET_ENDING_INVENTORY | MATCH | 1 | SP SCP0085_GET_ENDING_INVENTORY | EXEC:SCP0085_GET_ENDING_INVENTORY, INSERT:#W_CELL_CF, SELECT:SCP_MST_ITEM_CELL_CF, INSERT:#W_CELL_CF_BOM, SELECT:SCM_MODEL_COMP_TEMP_SN, SELECT:SCM_ITEM_M_SN, SELECT:SCM_MST_ITEM_CLASS_SN, INSERT:#W_SI, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_ITEM_CLASS_M, INSERT:#TMP_LAST, SELECT:#W_CELL_CF, SELECT:SCP_MST_FINAL_ITEM, SELECT:#W_CELL_CF_BOM, SELECT:W_SITE_LIST, SELECT:SCP_ANL_MONTH_END_STOCK_R, SELECT:#W_SI, REF:STRING_SPLIT, SELECT:W_ITEM_EE, SELECT:W_CELL_ASSY_SI, SELECT:SCM_PLANT_M_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCP_MST_CELL_PROD_ASSY_MAP, SELECT:W_SCP_MST_CELL_PROD_ASSY_MAP, SELECT:#TMP_LAST |  |
| SCP.SCP0085_GET_ENDING_INVENTORY_DAILY | MATCH | 1 | SP SCP0085_GET_ENDING_INVENTORY_DAILY | EXEC:SCP0085_GET_ENDING_INVENTORY_DAILY, INSERT:#TMP_SCP_MST_CELL_PROD_ASSY_MAP, SELECT:SCP_MST_CELL_PROD_ASSY_MAP, INSERT:#W_CELL_CF, SELECT:SCP_MST_ITEM_CELL_CF, INSERT:#W_CELL_CF_BOM, SELECT:SCM_MODEL_COMP_TEMP_SN, SELECT:SCM_ITEM_M_SN, SELECT:SCM_MST_ITEM_CLASS_SN, INSERT:#W_SI, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_ITEM_CLASS_M, SELECT:#TMP_SCP_MST_CELL_PROD_ASSY_MAP, SELECT:W_SITE_LIST, SELECT:#W_CELL_CF_BOM, SELECT:SCP_ANL_MONTH_END_STOCK_R_D, SELECT:#W_SI, SELECT:SCP_MST_FINAL_ITEM, SELECT:#W_CELL_CF, REF:STRING_SPLIT, SELECT:W_ITEM_EE, SELECT:W_CELL_ASSY_SI, SELECT:SCM_PLANT_M_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |  |
| SCP.SCP0085_GET_SEARCH_INFO | NOT_IN_FOXQUERY | 1 |  |  | DB 객체 존재(P) → FoxQuery 없이 직접 호출: SELECT:SCP_ANL_MONTH_END_STOCK_R, SELECT:SCP_ANL_MONTH_END_STOCK_R_D |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| SetMonthRange | dtMonthRange.Rows[0] | MAX_YYYYMM |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| GetCheckedListValue | SetChangedControl:252, RefreshProfitByDivisionPlant:269, RefreshProfitByDivisionPlant:273, Find_Data:413, Find_Data:414, Find_Data:415, Find_Data:417 | CString.GetCheckedListValue | CODE |
| SetSheetHeaderColumn | SetSpreadInit:330 | SpreadInfo.SetSheetHeaderColumn | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this | Load | Form_Load | .ctor:175 |
| cboDivision | SelectedIndexChanged | CboDivision_SelectedIndexChanged | InitEvent:365 |
| clbPlant | SelectedIndexChanged | clbPlant_SelectedIndexChanged | InitEvent:366 |
| this.btnItem_Id | Click | BtnItem_Id_Click | InitEvent:368 |
| spdMain | CellDoubleClick | SpdMain_CellDoubleClick | InitEvent:369 |
| RdoMonth | CheckedChanged | rdButton_Changed | InitEvent:371 |
| RdoDate | CheckedChanged | rdButton_Changed | InitEvent:372 |
| datePicker | ValueChanged | DatePicker_ValueChanged | InitEvent:373 |
| monthPicker | ValueChanged | MonthPicker_ValueChanged | InitEvent:374 |
| chkDetail | CheckedChanged | ChkDetail_CheckedChanged | InitEvent:375 |

## 6. 컨트롤 (31개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 11 | layoutDivision1, layMonth, layoutPlant1, lblItemId, layoutControlItem4, layoutRdoMonth, layoutRdoDate, layDate, layoutControlItem1, layoutProfit, layItemType |
| UsrCheckedList2 | 4 | cboDivision, clbPlant, clbItemType, cboProfit |
| EmptySpaceItem | 4 | emptySpaceItem2, emptySpaceItem1, emptySpaceItem3, emptySpaceItem6 |
| UsrRadio | 2 | RdoMonth, RdoDate |
| UsrConditionPanel | 1 | usrConditionPanel1 |
| UsrLayoutControl | 1 | usrLayoutControl2 |
| UsrCheckBox | 1 | chkDetail |
| UsrMonthPicker | 1 | monthPicker |
| UsrMultiLineEditor | 1 | txtItem_Id |
| UsrButton | 1 | btnItem_Id |
| UsrDatePicker | 1 | datePicker |
| LayoutControlGroup | 1 | layoutControlGroup2 |
| FpSpread | 1 | spdMain |
| SheetView | 1 | spdMain_Sheet |

## 7. 확인 필요 (1건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|
| 238 | GetSearchInfo | SCP.SCP0085_GET_SEARCH_INFO | NOT_IN_FOXQUERY | DB 객체 존재(P) → FoxQuery 없이 직접 호출: SELECT:SCP_ANL_MONTH_END_STOCK_R, SELECT:SCP_ANL_MONTH_END_STOCK_R_D · SP 직접호출 또는 미등록 — DB 단계에서 확인 |

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 133 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 99 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.TB_FX_Favorite | 37 | dbmeta_dbo_TB_FX_Favorite.csv |
| dbo.TB_FX_GroupMenuAuth | 10 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| dbo.TB_FX_MenuItemInfo | 1 | dbmeta_dbo_TB_FX_MenuItemInfo.csv |
| dbo.TB_FX_ProgramInfo | 1 | dbmeta_dbo_TB_FX_ProgramInfo.csv |
| dbo.TB_FX_SearchCondition | 64 | dbmeta_dbo_TB_FX_SearchCondition.csv |

## 9. 주석/비활성 처리된 호출 (0건, 활성 집계 제외)
| 줄 | 값 | 상태 |
|---:|---|---|

## 10. Division별 Grid 정의 (메타 규칙 전개, 상세 grid_rule.csv)
규칙: DIVISION_ID 빈값=전체 / VISIBLE_FLAG·VALID_YN='Y' / USER_SELECTABLE_FLAG='N'=필수 / DEFAULT_FLAG='Y'=기본 / 그 외=선택. 셀 값은 `필수+기본/선택` 컬럼 수.

| 테이블 | 프로그램 | 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCM_MST_SHEET_COLUMNS | SCP0085 | Ending Inventory Main | 56/0 | 56/0 | 56/0 | 56/0 | 56/0 | 56/0 | 56/0 | 56/0 | 56/0 | 56/0 | 56/0 | 56/0 | 56/0 | 56/0 |

실제 SP 실행 결과와 매칭되는 시트가 없습니다 (grid 단계 미실행 또는 시트명 불일치).

## 11. 코드로 정의된 Grid — 구성 방식: **META(프레임워크) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: Ending Inventory Main
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumn@SetSpreadInit:330
- 화면이 직접 정의한 Grid 메서드(프레임워크와 이름만 같음, 내부 코드가 위 표에 전개됨): SetSpreadColumn

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| SetHeaderViewDetail |  | 591 | 표시/라벨 변경 | set:Visible | Visible = {?true} | UNRESTRICTED_QTY | if(isHeaderViewDetail) |
| SetHeaderViewDetail |  | 592 | 표시/라벨 변경 | set:Visible | Visible = {?true} | BLOCKED_STOCK | if(isHeaderViewDetail) |
| SetHeaderViewDetail |  | 593 | 표시/라벨 변경 | set:Visible | Visible = {?true} | IN_TRANSIT | if(isHeaderViewDetail) |
| SetHeaderViewDetail |  | 597 | 표시/라벨 변경 | set:Visible | Visible = {?false} | UNRESTRICTED_QTY | else!(isHeaderViewDetail) |
| SetHeaderViewDetail |  | 598 | 표시/라벨 변경 | set:Visible | Visible = {?false} | BLOCKED_STOCK | else!(isHeaderViewDetail) |
| SetHeaderViewDetail |  | 599 | 표시/라벨 변경 | set:Visible | Visible = {?false} | IN_TRANSIT | else!(isHeaderViewDetail) |
| SetHeaderDaily |  | 704 | 표시/라벨 변경 | set:Visible | Visible = {?false} | YYYYMMDD | if(siMain != null) ⟫ if(RdoMonth.Checked) |
| SetHeaderDaily |  | 705 | 표시/라벨 변경 | set:Visible | Visible = {?true} | VALUATION_TYPE | if(siMain != null) ⟫ if(RdoMonth.Checked) |
| SetHeaderDaily |  | 709 | 표시/라벨 변경 | set:Visible | Visible = {?true} | YYYYMMDD | if(siMain != null) ⟫ else!(RdoMonth.Checked) |
| SetHeaderDaily |  | 710 | 표시/라벨 변경 | set:Visible | Visible = {?false} | VALUATION_TYPE | if(siMain != null) ⟫ else!(RdoMonth.Checked) |
| SetHeaderDivision |  | 724 | 표시/라벨 변경 | set:Visible | Visible = {?true} | CELL_TYPE_GR | if(div.Contains("40")) |
| SetHeaderDivision |  | 728 | 표시/라벨 변경 | set:Visible | Visible = {?false} | CELL_TYPE_GR | else!(div.Contains("40")) |
| SetLayout |  | 746 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M1_QUANTITY)} | M1_QUANTITY | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 747 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M2_QUANTITY)} | M2_QUANTITY | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 748 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M3_QUANTITY)} | M3_QUANTITY | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 749 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M4_QUANTITY)} | M4_QUANTITY | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 750 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M5_QUANTITY)} | M5_QUANTITY | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 751 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M6_QUANTITY)} | M6_QUANTITY | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 752 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M7_QUANTITY)} | M7_QUANTITY | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 753 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M8_QUANTITY)} | M8_QUANTITY | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 754 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M9_QUANTITY)} | M9_QUANTITY | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 755 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M10_QUANTITY)} | M10_QUANTITY | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 756 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M11_QUANTITY)} | M11_QUANTITY | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 757 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M12_QUANTITY)} | M12_QUANTITY | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 758 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M13_QUANTITY)} | M13_QUANTITY | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 759 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M1_AMOUNT)} | M1_AMOUNT | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 760 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M2_AMOUNT)} | M2_AMOUNT | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 761 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M3_AMOUNT)} | M3_AMOUNT | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 762 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M4_AMOUNT)} | M4_AMOUNT | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 763 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M5_AMOUNT)} | M5_AMOUNT | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 764 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M6_AMOUNT)} | M6_AMOUNT | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 765 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M7_AMOUNT)} | M7_AMOUNT | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 766 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M8_AMOUNT)} | M8_AMOUNT | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 767 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M9_AMOUNT)} | M9_AMOUNT | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 768 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M10_AMOUNT)} | M10_AMOUNT | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 769 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M11_AMOUNT)} | M11_AMOUNT | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 770 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M12_AMOUNT)} | M12_AMOUNT | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 771 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M13_AMOUNT)} | M13_AMOUNT | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 772 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M1_AMOUNT_KRW)} | M1_AMOUNT_KRW | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 773 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M2_AMOUNT_KRW)} | M2_AMOUNT_KRW | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 774 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M3_AMOUNT_KRW)} | M3_AMOUNT_KRW | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 775 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M4_AMOUNT_KRW)} | M4_AMOUNT_KRW | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 776 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M5_AMOUNT_KRW)} | M5_AMOUNT_KRW | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 777 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M6_AMOUNT_KRW)} | M6_AMOUNT_KRW | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 778 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M7_AMOUNT_KRW)} | M7_AMOUNT_KRW | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 779 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M8_AMOUNT_KRW)} | M8_AMOUNT_KRW | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 780 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M9_AMOUNT_KRW)} | M9_AMOUNT_KRW | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 781 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M10_AMOUNT_KRW)} | M10_AMOUNT_KRW | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 782 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M11_AMOUNT_KRW)} | M11_AMOUNT_KRW | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 783 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M12_AMOUNT_KRW)} | M12_AMOUNT_KRW | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetLayout |  | 784 | 표시/라벨 변경 | VisibleColumns | {?siMain.GetColumnIndex(DefColumns.M13_AMOUNT_KRW)} | M13_AMOUNT_KRW | if(siMain.ActiveSheet.SheetName.Equals("Ending Inventory Main")) |
| SetSheetVisible |  | 843 | 표시/라벨 변경 | set:Visible | Visible = {?isVisible_Sheet} |  | for(i >= 0) ⟫ switch(columnName)case "CELL_CONVER_FACTOR"/"CELL_CONVER_QUANTITY" |
| SetSheetVisible |  | 847 | 표시/라벨 변경 | set:Visible | Visible = {?isVisible_Excel} |  | for(i >= 0) ⟫ switch(columnName)case "CELL_CONVER_FACTOR_XLS"/"CELL_CONVER_QUANTITY_XLS" |
| ExportExcelData |  | 938 | 표시/라벨 변경 | set:Visible | Visible = {?false} |  | for(iSheetIndex < spSpread.Sheets.Count) ⟫ for(i >= 0) ⟫ switch(columnName)case "CELL_CONVER_FACTOR"/"CELL_CONVER_QUANTITY"/"QUANTITY"/"AMOUNT"/"AMOUNT_KRW"/"UNIT_PRICE"/"UNIT_PRICE_KRW" |
| ExportExcelData |  | 950 | 표시/라벨 변경 | set:Visible | Visible = {?true} |  | for(iSheetIndex < spSpread.Sheets.Count) ⟫ for(i >= 0) ⟫ switch(columnName)case "CELL_CONVER_FACTOR_XLS"/"CELL_CONVER_QUANTITY_XLS"/"CELL_CF"/"CELL_CF_BOM"/"USE_CELL_CF_BOM"/"QUANTITY_XLS"/"AMOUNT_XLS"/"AMOUNT_KRW_XLS"/"UNIT_PRICE_XLS"/"UNIT_PRICE_KRW_XLS" |
| ExportExcelData |  | 1013 | 표시/라벨 변경 | set:Formula | Formula =  |  | for(iSheetIndex < spSpread.Sheets.Count) ⟫ for(i >= 0) ⟫ else!(newSheet.Columns[i].Visible == false) ⟫ if(newSheet.Columns[i].CellType != null) ⟫ else!(newSheet.Columns[i].CellType.GetType().FullName == "FarPoint.Win.Spread.CellType.ComboBoxCellType") ⟫ else!(newSheet.Columns[i].CellType.GetType().FullName == "FarPoint.Win.Spread.CellType.MultiColumnComboBoxCellType") ⟫ if(newSheet.Columns[i].Formula != string.Empty) |
| ExportExcelData |  | 1054 | 표시/라벨 변경 | set:DefaultStyle | DefaultStyle = {?siNewColHeader} |  |  |
| InitializeComponent |  | 773 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 774 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 775 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 776 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Ending Inventory Main | META+코드연결 | 78 (?44) | 77 (?44) | 77 (?44) | 77 (?44) | 77 (?44) | 77 (?44) | 77 (?44) | 77 (?44) | 77 (?44) | 77 (?44) | 77 (?44) | 77 (?44) | 77 (?44) | 77 (?44) |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
판단불가(?) 분류: 정적평가 미지원식 84, 런타임:화면컨트롤값 56 — 런타임 분류는 실행 시점에만 결정되는 정상 동적 분기, '미지원식'만 파서 보완 대상.
분기 조건 판단불가 적용 140건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (4 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","GetSearchInfo","238","ctor","fox","SCP.SCP0085_GET_SEARCH_INFO","SCP.SCP0085_GET_SEARCH_INFO","NOT_IN_FOXQUERY","","","","SP 직접호출 또는 미등록 — DB 단계에서 확인"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","Find_Data","441","ctor","fox","SCP.SCP0085_GET_ENDING_INVENTORY","SCP.SCP0085_GET_ENDING_INVENTORY","MATCH","SP SCP0085_GET_ENDING_INVENTORY","EXEC:SCP0085_GET_ENDING_INVENTORY, INSERT:#W_CELL_CF, SELECT:SCP_MST_ITEM_CELL_CF, INSERT:#W_CELL_CF_BOM, SELECT:SCM_MODEL_COMP_TEMP_SN, SELECT:SCM_ITEM_M_SN, SELECT:SCM_MST_ITEM_CLASS_SN, INSERT:#W_SI, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_ITEM_CLASS_M, INSERT:#TMP_LAST, SELECT:#W_CELL_CF, SELECT:SCP_MST_FINAL_ITEM, SELECT:#W_CELL_CF_BOM, SELECT:W_SITE_LIST, SELECT:SCP_ANL_MONTH_END_STOCK_R, SELECT:#W_SI, REF:STRING_SPLIT, SELECT:W_ITEM_EE, SELECT:W_CELL_ASSY_SI, SELECT:SCM_PLANT_M_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCP_MST_CELL_PROD_ASSY_MAP, SELECT:W_SCP_MST_CELL_PROD_ASSY_MAP, SELECT:#TMP_LAST","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","Find_Data","441","ctor","fox","SCP.SCP0085_GET_ENDING_INVENTORY_DAILY","SCP.SCP0085_GET_ENDING_INVENTORY_DAILY","MATCH","SP SCP0085_GET_ENDING_INVENTORY_DAILY","EXEC:SCP0085_GET_ENDING_INVENTORY_DAILY, INSERT:#TMP_SCP_MST_CELL_PROD_ASSY_MAP, SELECT:SCP_MST_CELL_PROD_ASSY_MAP, INSERT:#W_CELL_CF, SELECT:SCP_MST_ITEM_CELL_CF, INSERT:#W_CELL_CF_BOM, SELECT:SCM_MODEL_COMP_TEMP_SN, SELECT:SCM_ITEM_M_SN, SELECT:SCM_MST_ITEM_CLASS_SN, INSERT:#W_SI, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_ITEM_CLASS_M, SELECT:#TMP_SCP_MST_CELL_PROD_ASSY_MAP, SELECT:W_SITE_LIST, SELECT:#W_CELL_CF_BOM, SELECT:SCP_ANL_MONTH_END_STOCK_R_D, SELECT:#W_SI, SELECT:SCP_MST_FINAL_ITEM, SELECT:#W_CELL_CF, REF:STRING_SPLIT, SELECT:W_ITEM_EE, SELECT:W_CELL_ASSY_SI, SELECT:SCM_PLANT_M_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","GetMonthRange","498","ctor","fox","SCP.SCP0084_GET_MONTH_RANGE","SCP.SCP0084_GET_MONTH_RANGE","MATCH","SP SCP0084_GET_MONTH_RANGE","EXEC:SCP0084_GET_MONTH_RANGE, SELECT:SCP_ANL_LONG_TERM_STOCK","",""
```

### FILE flow.csv (8 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","event","this.Load","Form_Load > SetRadioControl > GetSearchInfo","GetSearchInfo","238","SCP.SCP0085_GET_SEARCH_INFO","NOT_IN_FOXQUERY","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","event","this.Load","Form_Load > InitControls > GetMonthRange","GetMonthRange","498","SCP.SCP0084_GET_MONTH_RANGE","MATCH","SP SCP0084_GET_MONTH_RANGE","EXEC:SCP0084_GET_MONTH_RANGE, SELECT:SCP_ANL_LONG_TERM_STOCK"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","event","RdoMonth.CheckedChanged","rdButton_Changed > SetRadioControl > GetSearchInfo","GetSearchInfo","238","SCP.SCP0085_GET_SEARCH_INFO","NOT_IN_FOXQUERY","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","event","RdoDate.CheckedChanged","rdButton_Changed > SetRadioControl > GetSearchInfo","GetSearchInfo","238","SCP.SCP0085_GET_SEARCH_INFO","NOT_IN_FOXQUERY","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","event","datePicker.ValueChanged","DatePicker_ValueChanged > GetSearchInfo","GetSearchInfo","238","SCP.SCP0085_GET_SEARCH_INFO","NOT_IN_FOXQUERY","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","event","monthPicker.ValueChanged","MonthPicker_ValueChanged > GetSearchInfo","GetSearchInfo","238","SCP.SCP0085_GET_SEARCH_INFO","NOT_IN_FOXQUERY","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","button","FindButton","FindButton > Find_Data","Find_Data","441","SCP.SCP0085_GET_ENDING_INVENTORY","MATCH","SP SCP0085_GET_ENDING_INVENTORY","EXEC:SCP0085_GET_ENDING_INVENTORY, INSERT:#W_CELL_CF, SELECT:SCP_MST_ITEM_CELL_CF, INSERT:#W_CELL_CF_BOM, SELECT:SCM_MODEL_COMP_TEMP_SN, SELECT:SCM_ITEM_M_SN, SELECT:SCM_MST_ITEM_CLASS_SN, INSERT:#W_SI, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_ITEM_CLASS_M, INSERT:#TMP_LAST, SELECT:#W_CELL_CF, SELECT:SCP_MST_FINAL_ITEM, SELECT:#W_CELL_CF_BOM, SELECT:W_SITE_LIST, SELECT:SCP_ANL_MONTH_END_STOCK_R, SELECT:#W_SI, REF:STRING_SPLIT, SELECT:W_ITEM_EE, SELECT:W_CELL_ASSY_SI, SELECT:SCM_PLANT_M_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCP_MST_CELL_PROD_ASSY_MAP, SELECT:W_SCP_MST_CELL_PROD_ASSY_MAP, SELECT:#TMP_LAST"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","button","FindButton","FindButton > Find_Data","Find_Data","441","SCP.SCP0085_GET_ENDING_INVENTORY_DAILY","MATCH","SP SCP0085_GET_ENDING_INVENTORY_DAILY","EXEC:SCP0085_GET_ENDING_INVENTORY_DAILY, INSERT:#TMP_SCP_MST_CELL_PROD_ASSY_MAP, SELECT:SCP_MST_CELL_PROD_ASSY_MAP, INSERT:#W_CELL_CF, SELECT:SCP_MST_ITEM_CELL_CF, INSERT:#W_CELL_CF_BOM, SELECT:SCM_MODEL_COMP_TEMP_SN, SELECT:SCM_ITEM_M_SN, SELECT:SCM_MST_ITEM_CLASS_SN, INSERT:#W_SI, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_ITEM_CLASS_M, SELECT:#TMP_SCP_MST_CELL_PROD_ASSY_MAP, SELECT:W_SITE_LIST, SELECT:#W_CELL_CF_BOM, SELECT:SCP_ANL_MONTH_END_STOCK_R_D, SELECT:#W_SI, SELECT:SCP_MST_FINAL_ITEM, SELECT:#W_CELL_CF, REF:STRING_SPLIT, SELECT:W_ITEM_EE, SELECT:W_CELL_ASSY_SI, SELECT:SCM_PLANT_M_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL"
```

### FILE events.csv (10 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory",".ctor","175","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","InitEvent","365","cboDivision","SelectedIndexChanged","CboDivision_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","InitEvent","366","clbPlant","SelectedIndexChanged","clbPlant_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","InitEvent","368","this.btnItem_Id","Click","BtnItem_Id_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","InitEvent","369","spdMain","CellDoubleClick","SpdMain_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","InitEvent","371","RdoMonth","CheckedChanged","rdButton_Changed","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","InitEvent","372","RdoDate","CheckedChanged","rdButton_Changed","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","InitEvent","373","datePicker","ValueChanged","DatePicker_ValueChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","InitEvent","374","monthPicker","ValueChanged","MonthPicker_ValueChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","InitEvent","375","chkDetail","CheckedChanged","ChkDetail_CheckedChanged","+="
```

### FILE controls.csv (31 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","chkDetail","GSCM.Windows.Forms.Controls.UsrCheckBox","usrLayoutControl2","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","monthPicker","GSCM.Windows.Forms.Controls.UsrMonthPicker","usrLayoutControl2","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","cboDivision","GSCM.Windows.Forms.Controls.UsrCheckedList2","usrLayoutControl2","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","clbPlant","GSCM.Windows.Forms.Controls.UsrCheckedList2","usrLayoutControl2","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","txtItem_Id","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","btnItem_Id","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","datePicker","GSCM.Windows.Forms.Controls.UsrDatePicker","usrLayoutControl2","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","RdoMonth","GSCM.Windows.Forms.Controls.UsrRadio","usrLayoutControl2","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","RdoDate","GSCM.Windows.Forms.Controls.UsrRadio","usrLayoutControl2","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","clbItemType","GSCM.Windows.Forms.Controls.UsrCheckedList2","usrLayoutControl2","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","cboProfit","GSCM.Windows.Forms.Controls.UsrCheckedList2","usrLayoutControl2","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","layoutDivision1","DevExpress.XtraLayout.LayoutControlItem","","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","layMonth","DevExpress.XtraLayout.LayoutControlItem","","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","layoutPlant1","DevExpress.XtraLayout.LayoutControlItem","","49"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","emptySpaceItem2","DevExpress.XtraLayout.EmptySpaceItem","","50"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","lblItemId","DevExpress.XtraLayout.LayoutControlItem","","51"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","layoutControlItem4","DevExpress.XtraLayout.LayoutControlItem","","52"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","layoutRdoMonth","DevExpress.XtraLayout.LayoutControlItem","","53"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","layoutRdoDate","DevExpress.XtraLayout.LayoutControlItem","","54"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","layDate","DevExpress.XtraLayout.LayoutControlItem","","55"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","layoutControlItem1","DevExpress.XtraLayout.LayoutControlItem","","56"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","layoutProfit","DevExpress.XtraLayout.LayoutControlItem","","57"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","layItemType","DevExpress.XtraLayout.LayoutControlItem","","58"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","59"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","emptySpaceItem3","DevExpress.XtraLayout.EmptySpaceItem","","60"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","spdMain","FarPoint.Win.Spread.FpSpread","this","61"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","spdMain_Sheet","FarPoint.Win.Spread.SheetView","","62"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","emptySpaceItem6","DevExpress.XtraLayout.EmptySpaceItem","","63"
```

### FILE props.csv (92 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","InitControls","221","chkDetail","Checked","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","BtnItem_Id_Click","555","txtItem_Id","Text","itemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetHeaderViewDetail","591","siMain.ActiveSheet.Columns[siMain.GetColumnIndex(DefColumns.UNRESTRICTED_QTY)]","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetHeaderViewDetail","592","siMain.ActiveSheet.Columns[siMain.GetColumnIndex(DefColumns.BLOCKED_STOCK)]","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetHeaderViewDetail","593","siMain.ActiveSheet.Columns[siMain.GetColumnIndex(DefColumns.IN_TRANSIT)]","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetHeaderViewDetail","597","siMain.ActiveSheet.Columns[siMain.GetColumnIndex(DefColumns.UNRESTRICTED_QTY)]","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetHeaderViewDetail","598","siMain.ActiveSheet.Columns[siMain.GetColumnIndex(DefColumns.BLOCKED_STOCK)]","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetHeaderViewDetail","599","siMain.ActiveSheet.Columns[siMain.GetColumnIndex(DefColumns.IN_TRANSIT)]","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","MonthPicker_ValueChanged","612","datePicker","Text","date"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","DatePicker_ValueChanged","628","monthPicker","Text","month"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetRadioControl","651","RdoMonth","Checked","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetRadioControl","653","monthPicker","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetRadioControl","654","datePicker","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetRadioControl","662","emptySpaceItem3","Text","MessageHelper.GetMessageInfo(""MSG00378"", UserInfoContext.Current[UserInfoProperites.Language])"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetRadioControl","672","RdoDate","Checked","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetRadioControl","678","emptySpaceItem3","Text","MessageHelper.GetMessageInfo(""MSG00379"", UserInfoContext.Current[UserInfoProperites.Language])"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetRadioControl","681","monthPicker","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetRadioControl","682","datePicker","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetHeaderDaily","704","siMain.ActiveSheet.Columns[siMain.GetColumnIndex(DefColumns.YYYYMMDD)]","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetHeaderDaily","705","siMain.ActiveSheet.Columns[siMain.GetColumnIndex(DefColumns.VALUATION_TYPE)]","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetHeaderDaily","709","siMain.ActiveSheet.Columns[siMain.GetColumnIndex(DefColumns.YYYYMMDD)]","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetHeaderDaily","710","siMain.ActiveSheet.Columns[siMain.GetColumnIndex(DefColumns.VALUATION_TYPE)]","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetHeaderDivision","724","siMain.ActiveSheet.Columns[siMain.GetColumnIndex(DefColumns.CELL_TYPE_GR)]","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetHeaderDivision","728","siMain.ActiveSheet.Columns[siMain.GetColumnIndex(DefColumns.CELL_TYPE_GR)]","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetSheetVisible","843","siMain.ActiveSheet.Columns[i]","Visible","isVisible_Sheet"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetSheetVisible","847","siMain.ActiveSheet.Columns[i]","Visible","isVisible_Excel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","ExportExcelData","938","newSheet.Columns[i]","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","ExportExcelData","950","newSheet.Columns[i]","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","ExportExcelData","997","newSheet.Cells[idx.Index, i]","Text","sText"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","ExportExcelData","1007","newSheet.Cells[idx.Index, i]","Text","sText"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetColumnFooterData","1142","sv.Cells[newIdx, col]","Text","sv.ColumnFooter.Cells[0, col].Text"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","94","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","97","usrConditionPanel1","Size","new System.Drawing.Size(1525, 74)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","99","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","115","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","120","usrLayoutControl2","Size","new System.Drawing.Size(1525, 74)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","122","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","153","chkDetail","Size","new System.Drawing.Size(128, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","156","chkDetail","Text","""Devaluation Age"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","158","chkDetail","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","191","monthPicker","Size","new System.Drawing.Size(130, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","231","cboDivision","Size","new System.Drawing.Size(102, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","273","clbPlant","Size","new System.Drawing.Size(214, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","311","txtItem_Id","Size","new System.Drawing.Size(100, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","344","btnItem_Id","Size","new System.Drawing.Size(39, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","381","datePicker","Size","new System.Drawing.Size(130, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","389","RdoMonth","Checked","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","416","RdoMonth","Size","new System.Drawing.Size(112, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","420","RdoMonth","Text","""월마감 기준"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","452","RdoDate","Size","new System.Drawing.Size(112, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","456","RdoDate","Text","""일별 기준"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","493","clbItemType","Size","new System.Drawing.Size(183, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","535","cboProfit","Size","new System.Drawing.Size(111, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","564","layoutControlGroup2","Size","new System.Drawing.Size(1525, 88)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","569","layoutDivision1","Control","this.cboDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","575","layoutDivision1","Size","new System.Drawing.Size(150, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","577","layoutDivision1","Text","""Division"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","584","layMonth","Control","this.monthPicker"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","590","layMonth","Size","new System.Drawing.Size(172, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","592","layMonth","Text","""Month"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","597","layoutPlant1","Control","this.clbPlant"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","603","layoutPlant1","Size","new System.Drawing.Size(250, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","605","layoutPlant1","Text","""Plant"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","617","emptySpaceItem2","Size","new System.Drawing.Size(242, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","623","lblItemId","Control","this.txtItem_Id"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","627","lblItemId","Size","new System.Drawing.Size(150, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","628","lblItemId","Text","""Material"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","635","layoutControlItem4","Control","this.btnItem_Id"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","641","layoutControlItem4","Size","new System.Drawing.Size(43, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","648","layoutRdoMonth","Control","this.RdoMonth"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","654","layoutRdoMonth","Size","new System.Drawing.Size(116, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","661","layoutRdoDate","Control","this.RdoDate"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","667","layoutRdoDate","Size","new System.Drawing.Size(116, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","669","layoutRdoDate","Text","""layoutControlItem1"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","675","layDate","Control","this.datePicker"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","681","layDate","Size","new System.Drawing.Size(172, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","683","layDate","Text","""Date"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","688","layoutControlItem1","Control","this.chkDetail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","692","layoutControlItem1","Size","new System.Drawing.Size(132, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","699","layoutProfit","Control","this.cboProfit"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","705","layoutProfit","Size","new System.Drawing.Size(190, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","707","layoutProfit","Text","""Profit Center"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","714","layItemType","Control","this.clbItemType"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","720","layItemType","Size","new System.Drawing.Size(250, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","722","layItemType","Text","""Item Type"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","733","emptySpaceItem1","Size","new System.Drawing.Size(1505, 10)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","734","emptySpaceItem1","Text","""emptySpaceItem2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","745","emptySpaceItem3","Size","new System.Drawing.Size(1027, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","751","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","756","spdMain","Size","new System.Drawing.Size(1525, 517)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","804","emptySpaceItem6","Size","new System.Drawing.Size(90, 10)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","816","this","Text","""SCP0085_EndingInventory"""
```

### FILE grid_effective.csv (99 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"Ending Inventory Main","META+코드연결","AMOUNT","Amount","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","AMOUNT_KRW","Amount(KRW)","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","AMOUNT_KRW_XLS","Amount(KRW)","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Ending Inventory Main","META+코드연결","AMOUNT_XLS","Amount","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Ending Inventory Main","META+코드연결","BLOCKED_STOCK","Blocked Stock","META","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?"
"Ending Inventory Main","META+코드연결","CELL_CF","CELL CF","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Ending Inventory Main","META+코드연결","CELL_CF_BOM","CELL CF BOM","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Ending Inventory Main","META+코드연결","CELL_CONVER_FACTOR","GPLM Cell Conversion factor","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","CELL_CONVER_FACTOR_XLS","GPLM Cell Conversion factor","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Ending Inventory Main","META+코드연결","CELL_CONVER_QUANTITY","Cell Conversion Quantity","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","CELL_CONVER_QUANTITY_XLS","Cell Conversion Quantity","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Ending Inventory Main","META+코드연결","CELL_GROUP","CELL GROUP","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","CELL_TYPE","Cell Type","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Ending Inventory Main","META+코드연결","CELL_TYPE_GR","Cell Type Gr","META","기본 →표시","기본 →숨김","기본 →숨김","기본 →숨김","기본 →숨김","기본 →숨김","기본 →숨김","기본 →숨김","기본 →숨김","기본 →숨김","기본 →숨김","기본 →숨김","기본 →숨김","기본 →숨김"
"Ending Inventory Main","META+코드연결","CP_MATERIAL_GROUP","CP Material Group","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Ending Inventory Main","META+코드연결","CP_MODEL","CP Material","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Ending Inventory Main","META+코드연결","CP_PROCESS_GROUP","CP Process Group","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Ending Inventory Main","META+코드연결","CURRENCY","Currency","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","DIVISION_ID","Div","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","ERP_DIV","ERP Div","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","EX_TO_BAMT","Exchange Rate","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","EXTRA_SPEC","Extra Spec","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","FLOW_ID","전극 MES Route","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Ending Inventory Main","META+코드연결","GPLM_CELL_MODEL","GPLM Cell Model","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","IN_TRANSIT","In-transit","META","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?"
"Ending Inventory Main","META+코드연결","ITEM_DESCRIPTION","Description","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","ITEM_ID","Material","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","ITEM_TYPE","Item Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","ITEM_TYPE_DETAIL","ITEM Type Detail","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Ending Inventory Main","META+코드연결","ITEM_UOM","Unit","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","LEVEL_1_NAME","MDM class_Lv1","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","LEVEL_2_NAME","MDM class_Lv2","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","LEVEL_3_NAME","MDM class_Lv3","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","LEVEL_4_NAME","MDM class_Lv4","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","M1_AMOUNT","Amount 1M","META","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김"
"Ending Inventory Main","META+코드연결","M1_AMOUNT_KRW","Amount(KRW) 1M","META","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김"
"Ending Inventory Main","META+코드연결","M1_QUANTITY","Quantity 1M","META","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김"
"Ending Inventory Main","META+코드연결","M10_AMOUNT","Amount 10M","META","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김"
"Ending Inventory Main","META+코드연결","M10_AMOUNT_KRW","Amount(KRW) 10M","META","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김"
"Ending Inventory Main","META+코드연결","M10_QUANTITY","Quantity 10M","META","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김"
"Ending Inventory Main","META+코드연결","M11_AMOUNT","Amount 11M","META","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김"
"Ending Inventory Main","META+코드연결","M11_AMOUNT_KRW","Amount(KRW) 11M","META","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김"
"Ending Inventory Main","META+코드연결","M11_QUANTITY","Quantity 11M","META","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김"
"Ending Inventory Main","META+코드연결","M12_AMOUNT","Amount 12M","META","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김"
"Ending Inventory Main","META+코드연결","M12_AMOUNT_KRW","Amount(KRW) 12M","META","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김"
"Ending Inventory Main","META+코드연결","M12_QUANTITY","Quantity 12M","META","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김"
"Ending Inventory Main","META+코드연결","M13_AMOUNT","Amount 13M ~","META","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김"
"Ending Inventory Main","META+코드연결","M13_AMOUNT_KRW","Amount(KRW) 13M ~","META","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김"
"Ending Inventory Main","META+코드연결","M13_QUANTITY","Quantity 13M ~","META","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김"
"Ending Inventory Main","META+코드연결","M2_AMOUNT","Amount 2M","META","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김"
"Ending Inventory Main","META+코드연결","M2_AMOUNT_KRW","Amount(KRW) 2M","META","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김"
"Ending Inventory Main","META+코드연결","M2_QUANTITY","Quantity 2M","META","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김"
"Ending Inventory Main","META+코드연결","M3_AMOUNT","Amount 3M","META","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김"
"Ending Inventory Main","META+코드연결","M3_AMOUNT_KRW","Amount(KRW) 3M","META","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김"
"Ending Inventory Main","META+코드연결","M3_QUANTITY","Quantity 3M","META","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김"
"Ending Inventory Main","META+코드연결","M4_AMOUNT","Amount 4M","META","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김"
"Ending Inventory Main","META+코드연결","M4_AMOUNT_KRW","Amount(KRW) 4M","META","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김"
"Ending Inventory Main","META+코드연결","M4_QUANTITY","Quantity 4M","META","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김"
"Ending Inventory Main","META+코드연결","M5_AMOUNT","Amount 5M","META","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김"
"Ending Inventory Main","META+코드연결","M5_AMOUNT_KRW","Amount(KRW) 5M","META","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김"
"Ending Inventory Main","META+코드연결","M5_QUANTITY","Quantity 5M","META","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김"
"Ending Inventory Main","META+코드연결","M6_AMOUNT","Amount 6M","META","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김"
"Ending Inventory Main","META+코드연결","M6_AMOUNT_KRW","Amount(KRW) 6M","META","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김"
"Ending Inventory Main","META+코드연결","M6_QUANTITY","Quantity 6M","META","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김"
"Ending Inventory Main","META+코드연결","M7_AMOUNT","Amount 7M","META","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김"
"Ending Inventory Main","META+코드연결","M7_AMOUNT_KRW","Amount(KRW) 7M","META","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김"
"Ending Inventory Main","META+코드연결","M7_QUANTITY","Quantity 7M","META","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김"
"Ending Inventory Main","META+코드연결","M8_AMOUNT","Amount 8M","META","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김"
"Ending Inventory Main","META+코드연결","M8_AMOUNT_KRW","Amount(KRW) 8M","META","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김"
"Ending Inventory Main","META+코드연결","M8_QUANTITY","Quantity 8M","META","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김"
"Ending Inventory Main","META+코드연결","M9_AMOUNT","Amount 9M","META","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김"
"Ending Inventory Main","META+코드연결","M9_AMOUNT_KRW","Amount(KRW) 9M","META","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김","숨김 →표시?숨김"
"Ending Inventory Main","META+코드연결","M9_QUANTITY","Quantity 9M","META","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김","기본 →표시?숨김"
"Ending Inventory Main","META+코드연결","MATERIAL_GROUP","Material Group","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","MDM_PROJECT_NICK_NAME","MDM Project Nick name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","PACK_GROUP","PACK GROUP","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","PLANT_ID","Plant","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","PLANT_NAME","Plant Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","PROCESS_GROUP","Process Group","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","PROFIT_CENTER","Profit Center","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","PROFIT_CENTER_CODE","Profit Center Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","PURCHASE_PO","Purchase Order Number","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","QUANTITY","Quantity","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","QUANTITY_XLS","Quantity","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Ending Inventory Main","META+코드연결","STORAGE_DESC","S.Loc Description","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","STORAGE_LOCATION","Storage Location","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","SUPPLIER_CODE","Supplier Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","SUPPLIER_NAME","Supplier Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","TARGET_CELL","Target Cell","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Ending Inventory Main","META+코드연결","UNIT_PRICE","Unit Price","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","UNIT_PRICE_KRW","Unit Price(KRW)","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","UNIT_PRICE_KRW_XLS","Unit Price(KRW)","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Ending Inventory Main","META+코드연결","UNIT_PRICE_XLS","Unit Price","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Ending Inventory Main","META+코드연결","UNRESTRICTED_QTY","Unrestricted Qty","META","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?"
"Ending Inventory Main","META+코드연결","USE_CELL_CF_BOM","Use CELL CF BOM","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Ending Inventory Main","META+코드연결","VALUATION_CLASS","Valuation class","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","VALUATION_TYPE","Valuation Type","META","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?","기본 →표시? →숨김?"
"Ending Inventory Main","META+코드연결","YYYYMM","YY.MM","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Ending Inventory Main","META+코드연결","YYYYMMDD","YY.MM.DD","META","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?","기본 →숨김? →표시?"
```

### FILE grid_code.csv (69 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","CreateSpread","312","Ending Inventory Main","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Ending Inventory Main ¦ Ending Inventory Main ¦ 1 ¦ 1 ¦ 30","","","spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 1 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","CreateSpread","313","Ending Inventory Main","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?spdMain.ActiveSheetIndex}","","","spdMain.Name ¦ spdMain.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","CreateSpread","314","Ending Inventory Main","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","InitSpread","322","0","SHEET","ChangeSheet","EXPR","","","","0","","","0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","InitSpread","323","Ending Inventory Main","SHEET","ChangeActiveSheet","HARDCODED","","","","Ending Inventory Main","sSheetName","","SpdSheet.shtMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","InitSpread","324","Ending Inventory Main","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)}","","","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetSpreadInit","330","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:spdInfo} ¦ 1","siObj,iColumnHeaderRowCount","","spdInfo ¦ 1"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","Find_Data","489","","LOCAL_METHOD","local:SetSpreadColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)}","","if(dsRowCount > 0)","siMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetHeaderViewDetail","591","","OVERRIDE","set:Visible","EXPR","","","UNRESTRICTED_QTY","{?true}","Visible","if(isHeaderViewDetail)","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetHeaderViewDetail","592","","OVERRIDE","set:Visible","EXPR","","","BLOCKED_STOCK","{?true}","Visible","if(isHeaderViewDetail)","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetHeaderViewDetail","593","","OVERRIDE","set:Visible","EXPR","","","IN_TRANSIT","{?true}","Visible","if(isHeaderViewDetail)","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetHeaderViewDetail","597","","OVERRIDE","set:Visible","EXPR","","","UNRESTRICTED_QTY","{?false}","Visible","else!(isHeaderViewDetail)","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetHeaderViewDetail","598","","OVERRIDE","set:Visible","EXPR","","","BLOCKED_STOCK","{?false}","Visible","else!(isHeaderViewDetail)","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetHeaderViewDetail","599","","OVERRIDE","set:Visible","EXPR","","","IN_TRANSIT","{?false}","Visible","else!(isHeaderViewDetail)","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetHeaderDaily","704","","OVERRIDE","set:Visible","EXPR","","","YYYYMMDD","{?false}","Visible","if(siMain != null) ⟫ if(RdoMonth.Checked)","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetHeaderDaily","705","","OVERRIDE","set:Visible","EXPR","","","VALUATION_TYPE","{?true}","Visible","if(siMain != null) ⟫ if(RdoMonth.Checked)","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetHeaderDaily","709","","OVERRIDE","set:Visible","EXPR","","","YYYYMMDD","{?true}","Visible","if(siMain != null) ⟫ else!(RdoMonth.Checked)","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetHeaderDaily","710","","OVERRIDE","set:Visible","EXPR","","","VALUATION_TYPE","{?false}","Visible","if(siMain != null) ⟫ else!(RdoMonth.Checked)","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetHeaderDivision","724","","OVERRIDE","set:Visible","EXPR","","","CELL_TYPE_GR","{?true}","Visible","if(div.Contains(""40""))","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetHeaderDivision","728","","OVERRIDE","set:Visible","EXPR","","","CELL_TYPE_GR","{?false}","Visible","else!(div.Contains(""40""))","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","746","","OVERRIDE","VisibleColumns","EXPR","","","M1_QUANTITY","{?siMain.GetColumnIndex(DefColumns.M1_QUANTITY)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M1_QUANTITY) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","747","","OVERRIDE","VisibleColumns","EXPR","","","M2_QUANTITY","{?siMain.GetColumnIndex(DefColumns.M2_QUANTITY)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M2_QUANTITY) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","748","","OVERRIDE","VisibleColumns","EXPR","","","M3_QUANTITY","{?siMain.GetColumnIndex(DefColumns.M3_QUANTITY)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M3_QUANTITY) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","749","","OVERRIDE","VisibleColumns","EXPR","","","M4_QUANTITY","{?siMain.GetColumnIndex(DefColumns.M4_QUANTITY)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M4_QUANTITY) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","750","","OVERRIDE","VisibleColumns","EXPR","","","M5_QUANTITY","{?siMain.GetColumnIndex(DefColumns.M5_QUANTITY)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M5_QUANTITY) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","751","","OVERRIDE","VisibleColumns","EXPR","","","M6_QUANTITY","{?siMain.GetColumnIndex(DefColumns.M6_QUANTITY)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M6_QUANTITY) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","752","","OVERRIDE","VisibleColumns","EXPR","","","M7_QUANTITY","{?siMain.GetColumnIndex(DefColumns.M7_QUANTITY)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M7_QUANTITY) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","753","","OVERRIDE","VisibleColumns","EXPR","","","M8_QUANTITY","{?siMain.GetColumnIndex(DefColumns.M8_QUANTITY)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M8_QUANTITY) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","754","","OVERRIDE","VisibleColumns","EXPR","","","M9_QUANTITY","{?siMain.GetColumnIndex(DefColumns.M9_QUANTITY)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M9_QUANTITY) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","755","","OVERRIDE","VisibleColumns","EXPR","","","M10_QUANTITY","{?siMain.GetColumnIndex(DefColumns.M10_QUANTITY)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M10_QUANTITY) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","756","","OVERRIDE","VisibleColumns","EXPR","","","M11_QUANTITY","{?siMain.GetColumnIndex(DefColumns.M11_QUANTITY)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M11_QUANTITY) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","757","","OVERRIDE","VisibleColumns","EXPR","","","M12_QUANTITY","{?siMain.GetColumnIndex(DefColumns.M12_QUANTITY)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M12_QUANTITY) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","758","","OVERRIDE","VisibleColumns","EXPR","","","M13_QUANTITY","{?siMain.GetColumnIndex(DefColumns.M13_QUANTITY)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M13_QUANTITY) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","759","","OVERRIDE","VisibleColumns","EXPR","","","M1_AMOUNT","{?siMain.GetColumnIndex(DefColumns.M1_AMOUNT)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M1_AMOUNT) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","760","","OVERRIDE","VisibleColumns","EXPR","","","M2_AMOUNT","{?siMain.GetColumnIndex(DefColumns.M2_AMOUNT)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M2_AMOUNT) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","761","","OVERRIDE","VisibleColumns","EXPR","","","M3_AMOUNT","{?siMain.GetColumnIndex(DefColumns.M3_AMOUNT)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M3_AMOUNT) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","762","","OVERRIDE","VisibleColumns","EXPR","","","M4_AMOUNT","{?siMain.GetColumnIndex(DefColumns.M4_AMOUNT)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M4_AMOUNT) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","763","","OVERRIDE","VisibleColumns","EXPR","","","M5_AMOUNT","{?siMain.GetColumnIndex(DefColumns.M5_AMOUNT)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M5_AMOUNT) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","764","","OVERRIDE","VisibleColumns","EXPR","","","M6_AMOUNT","{?siMain.GetColumnIndex(DefColumns.M6_AMOUNT)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M6_AMOUNT) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","765","","OVERRIDE","VisibleColumns","EXPR","","","M7_AMOUNT","{?siMain.GetColumnIndex(DefColumns.M7_AMOUNT)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M7_AMOUNT) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","766","","OVERRIDE","VisibleColumns","EXPR","","","M8_AMOUNT","{?siMain.GetColumnIndex(DefColumns.M8_AMOUNT)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M8_AMOUNT) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","767","","OVERRIDE","VisibleColumns","EXPR","","","M9_AMOUNT","{?siMain.GetColumnIndex(DefColumns.M9_AMOUNT)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M9_AMOUNT) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","768","","OVERRIDE","VisibleColumns","EXPR","","","M10_AMOUNT","{?siMain.GetColumnIndex(DefColumns.M10_AMOUNT)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M10_AMOUNT) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","769","","OVERRIDE","VisibleColumns","EXPR","","","M11_AMOUNT","{?siMain.GetColumnIndex(DefColumns.M11_AMOUNT)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M11_AMOUNT) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","770","","OVERRIDE","VisibleColumns","EXPR","","","M12_AMOUNT","{?siMain.GetColumnIndex(DefColumns.M12_AMOUNT)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M12_AMOUNT) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","771","","OVERRIDE","VisibleColumns","EXPR","","","M13_AMOUNT","{?siMain.GetColumnIndex(DefColumns.M13_AMOUNT)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M13_AMOUNT) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","772","","OVERRIDE","VisibleColumns","EXPR","","","M1_AMOUNT_KRW","{?siMain.GetColumnIndex(DefColumns.M1_AMOUNT_KRW)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M1_AMOUNT_KRW) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","773","","OVERRIDE","VisibleColumns","EXPR","","","M2_AMOUNT_KRW","{?siMain.GetColumnIndex(DefColumns.M2_AMOUNT_KRW)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M2_AMOUNT_KRW) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","774","","OVERRIDE","VisibleColumns","EXPR","","","M3_AMOUNT_KRW","{?siMain.GetColumnIndex(DefColumns.M3_AMOUNT_KRW)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M3_AMOUNT_KRW) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","775","","OVERRIDE","VisibleColumns","EXPR","","","M4_AMOUNT_KRW","{?siMain.GetColumnIndex(DefColumns.M4_AMOUNT_KRW)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M4_AMOUNT_KRW) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","776","","OVERRIDE","VisibleColumns","EXPR","","","M5_AMOUNT_KRW","{?siMain.GetColumnIndex(DefColumns.M5_AMOUNT_KRW)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M5_AMOUNT_KRW) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","777","","OVERRIDE","VisibleColumns","EXPR","","","M6_AMOUNT_KRW","{?siMain.GetColumnIndex(DefColumns.M6_AMOUNT_KRW)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M6_AMOUNT_KRW) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","778","","OVERRIDE","VisibleColumns","EXPR","","","M7_AMOUNT_KRW","{?siMain.GetColumnIndex(DefColumns.M7_AMOUNT_KRW)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M7_AMOUNT_KRW) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","779","","OVERRIDE","VisibleColumns","EXPR","","","M8_AMOUNT_KRW","{?siMain.GetColumnIndex(DefColumns.M8_AMOUNT_KRW)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M8_AMOUNT_KRW) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","780","","OVERRIDE","VisibleColumns","EXPR","","","M9_AMOUNT_KRW","{?siMain.GetColumnIndex(DefColumns.M9_AMOUNT_KRW)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M9_AMOUNT_KRW) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","781","","OVERRIDE","VisibleColumns","EXPR","","","M10_AMOUNT_KRW","{?siMain.GetColumnIndex(DefColumns.M10_AMOUNT_KRW)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M10_AMOUNT_KRW) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","782","","OVERRIDE","VisibleColumns","EXPR","","","M11_AMOUNT_KRW","{?siMain.GetColumnIndex(DefColumns.M11_AMOUNT_KRW)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M11_AMOUNT_KRW) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","783","","OVERRIDE","VisibleColumns","EXPR","","","M12_AMOUNT_KRW","{?siMain.GetColumnIndex(DefColumns.M12_AMOUNT_KRW)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M12_AMOUNT_KRW) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetLayout","784","","OVERRIDE","VisibleColumns","EXPR","","","M13_AMOUNT_KRW","{?siMain.GetColumnIndex(DefColumns.M13_AMOUNT_KRW)} ¦ {?chkDetail.Checked}","iIndex,bVisible","if(siMain.ActiveSheet.SheetName.Equals(""Ending Inventory Main""))","siMain.GetColumnIndex(DefColumns.M13_AMOUNT_KRW) ¦ isDetailShow"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetSheetVisible","843","","OVERRIDE","set:Visible","EXPR","","","","{?isVisible_Sheet}","Visible","for(i >= 0) ⟫ switch(columnName)case ""CELL_CONVER_FACTOR""/""CELL_CONVER_QUANTITY""","isVisible_Sheet"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetSheetVisible","847","","OVERRIDE","set:Visible","EXPR","","","","{?isVisible_Excel}","Visible","for(i >= 0) ⟫ switch(columnName)case ""CELL_CONVER_FACTOR_XLS""/""CELL_CONVER_QUANTITY_XLS""","isVisible_Excel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","ExportExcelData","938","","OVERRIDE","set:Visible","EXPR","","","","{?false}","Visible","for(iSheetIndex < spSpread.Sheets.Count) ⟫ for(i >= 0) ⟫ switch(columnName)case ""CELL_CONVER_FACTOR""/""CELL_CONVER_QUANTITY""/""QUANTITY""/""AMOUNT""/""AMOUNT_KRW""/""UNIT_PRICE""/""UNIT_PRICE_KRW""","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","ExportExcelData","950","","OVERRIDE","set:Visible","EXPR","","","","{?true}","Visible","for(iSheetIndex < spSpread.Sheets.Count) ⟫ for(i >= 0) ⟫ switch(columnName)case ""CELL_CONVER_FACTOR_XLS""/""CELL_CONVER_QUANTITY_XLS""/""CELL_CF""/""CELL_CF_BOM""/""USE_CELL_CF_BOM""/""QUANTITY_XLS""/""AMOUNT_XLS""/""AMOUNT_KRW_XLS""/""UNIT_PRICE_XLS""/""UNIT_PRICE_KRW_XLS""","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","ExportExcelData","1013","","OVERRIDE","set:Formula","EXPR","","","","","Formula","for(iSheetIndex < spSpread.Sheets.Count) ⟫ for(i >= 0) ⟫ else!(newSheet.Columns[i].Visible == false) ⟫ if(newSheet.Columns[i].CellType != null) ⟫ else!(newSheet.Columns[i].CellType.GetType().FullName == ""FarPoint.Win.Spread.CellType.ComboBoxCellType"") ⟫ else!(newSheet.Columns[i].CellType.GetType().FullName == ""FarPoint.Win.Spread.CellType.MultiColumnComboBoxCellType"") ⟫ if(newSheet.Columns[i].Formula != string.Empty)",""""""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","ExportExcelData","1054","","OVERRIDE","set:DefaultStyle","EXPR","","","","{?siNewColHeader}","DefaultStyle","","siNewColHeader"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","773","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","774","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","775","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.designer.cs","SCP0085_EndingInventory","InitializeComponent","776","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (2 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetMonthRange","509","dtMonthRange.Rows[0]","MAX_YYYYMM","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.cs","SCP0085_EndingInventory","SetMonthRange","511","dtMonthRange.Rows[0]","MAX_YYYYMM","[]"
```

### FILE commented_calls.csv (0 rows)
```csv
"variant","file","line","kind","candidate","key","status"
```

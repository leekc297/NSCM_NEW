=== FILE: analysis.md ===
# SCP0085 Ending Inventory AS-IS 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0085 |
| 도메인 | SCP |
| 폼 클래스 | SCP0085_EndingInventory |
| 폼 Text | "SCP0085_EndingInventory" (designer.cs:816) |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.csproj |
| 시트 | Ending Inventory Main 1개 |
| 엔드포인트 | 4건. MATCH 3건, NOT_IN_FOXQUERY 1건 |
| 주석 처리 호출 | 0건 |
| 컨트롤 | 31개 |
| 이벤트 배선 | 10건 |

### 1-1. 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | Properties\AssemblyInfo.cs | 37 |
| current | SCP0085_EndingInventory.cs | 1148 |
| current | SCP0085_EndingInventory.designer.cs | 886 |
| shared | 해당 행 없음 | - |
| legacy | 해당 행 없음 | - |

경로 기준 폴더: `06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\`

## 2. 기능 흐름

| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP |
|---|---|---:|---|---|---|
| this.Load | Form_Load > InitControls > GetMonthRange | 498 | SCP.SCP0084_GET_MONTH_RANGE | MATCH | SCP0084_GET_MONTH_RANGE |
| this.Load | Form_Load > SetRadioControl > GetSearchInfo | 238 | SCP.SCP0085_GET_SEARCH_INFO | NOT_IN_FOXQUERY | 미등록 |
| RdoMonth.CheckedChanged | rdButton_Changed > SetRadioControl > GetSearchInfo | 238 | SCP.SCP0085_GET_SEARCH_INFO | NOT_IN_FOXQUERY | 미등록 |
| RdoDate.CheckedChanged | rdButton_Changed > SetRadioControl > GetSearchInfo | 238 | SCP.SCP0085_GET_SEARCH_INFO | NOT_IN_FOXQUERY | 미등록 |
| datePicker.ValueChanged | DatePicker_ValueChanged > GetSearchInfo | 238 | SCP.SCP0085_GET_SEARCH_INFO | NOT_IN_FOXQUERY | 미등록 |
| monthPicker.ValueChanged | MonthPicker_ValueChanged > GetSearchInfo | 238 | SCP.SCP0085_GET_SEARCH_INFO | NOT_IN_FOXQUERY | 미등록 |
| FindButton | FindButton > Find_Data | 441 | SCP.SCP0085_GET_ENDING_INVENTORY | MATCH | SCP0085_GET_ENDING_INVENTORY |
| FindButton | FindButton > Find_Data | 441 | SCP.SCP0085_GET_ENDING_INVENTORY_DAILY | MATCH | SCP0085_GET_ENDING_INVENTORY_DAILY |

- Find_Data:441 한 줄에서 월별 SP와 일별 SP 2건이 추출됨. 두 SP 중 하나를 고르는 조건은 Fact Pack에 없음. 확인 필요
- Find_Data:413, 414, 415, 417 에서 GetCheckedListValue 4회 호출함. 각 줄이 어느 체크리스트 값인지 확인 필요
- Find_Data:489 는 dsRowCount > 0 일 때 SetSpreadColumn 을 다시 호출함
- GetMonthRange 결과는 SetMonthRange:509, 511 에서 dtMonthRange.Rows[0]["MAX_YYYYMM"] 로 읽음

## 3. 엔드포인트 전체 표

| 엔드포인트 | 상태 | 호출 수 | 호출 위치 | SP | 참조 테이블 | 임시 테이블, 함수 |
|---|---|---:|---|---|---|---|
| SCP.SCP0084_GET_MONTH_RANGE | MATCH | 1 | GetMonthRange:498 | SCP0084_GET_MONTH_RANGE | SCP_ANL_LONG_TERM_STOCK | 없음 |
| SCP.SCP0085_GET_SEARCH_INFO | NOT_IN_FOXQUERY | 1 | GetSearchInfo:238 | FoxQuery 미등록. DB 객체(P) 존재 | SCP_ANL_MONTH_END_STOCK_R, SCP_ANL_MONTH_END_STOCK_R_D | 없음 |
| SCP.SCP0085_GET_ENDING_INVENTORY | MATCH | 1 | Find_Data:441 | SCP0085_GET_ENDING_INVENTORY | SCP_MST_ITEM_CELL_CF, SCM_MODEL_COMP_TEMP_SN, SCM_ITEM_M_SN, SCM_MST_ITEM_CLASS_SN, SCM_MST_ITEM_SN, SCM_MST_ITEM_CLASS_M, SCP_MST_FINAL_ITEM, W_SITE_LIST, SCP_ANL_MONTH_END_STOCK_R, W_ITEM_EE, W_CELL_ASSY_SI, SCM_PLANT_M_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_MST_CELL_PROD_ASSY_MAP, W_SCP_MST_CELL_PROD_ASSY_MAP (15개) | #W_CELL_CF, #W_CELL_CF_BOM, #W_SI, #TMP_LAST, STRING_SPLIT |
| SCP.SCP0085_GET_ENDING_INVENTORY_DAILY | MATCH | 1 | Find_Data:441 | SCP0085_GET_ENDING_INVENTORY_DAILY | SCP_MST_CELL_PROD_ASSY_MAP, SCP_MST_ITEM_CELL_CF, SCM_MODEL_COMP_TEMP_SN, SCM_ITEM_M_SN, SCM_MST_ITEM_CLASS_SN, SCM_MST_ITEM_SN, SCM_MST_ITEM_CLASS_M, W_SITE_LIST, SCP_ANL_MONTH_END_STOCK_R_D, SCP_MST_FINAL_ITEM, W_ITEM_EE, W_CELL_ASSY_SI, SCM_PLANT_M_SN, SCM_ADM_LOOKUP_MASTER_DETAIL (14개) | #TMP_SCP_MST_CELL_PROD_ASSY_MAP, #W_CELL_CF, #W_CELL_CF_BOM, #W_SI, STRING_SPLIT |

월별 SP와 일별 SP 참조 차이:

| 구분 | SCP0085_GET_ENDING_INVENTORY | SCP0085_GET_ENDING_INVENTORY_DAILY |
|---|---|---|
| 재고 원천 | SCP_ANL_MONTH_END_STOCK_R | SCP_ANL_MONTH_END_STOCK_R_D |
| 조립 매핑 | SCP_MST_CELL_PROD_ASSY_MAP, W_SCP_MST_CELL_PROD_ASSY_MAP | SCP_MST_CELL_PROD_ASSY_MAP 를 #TMP_SCP_MST_CELL_PROD_ASSY_MAP 에 적재 |
| 결과 임시 테이블 | #TMP_LAST | 없음 |

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 배선 위치 | 핸들러 안 동작 (추출된 사실) |
|---|---|---|---|---|
| this | Load | Form_Load | .ctor:175 | InitControls > GetMonthRange, SetRadioControl > GetSearchInfo 호출. InitControls:221 에서 chkDetail.Checked = false |
| cboDivision | SelectedIndexChanged | CboDivision_SelectedIndexChanged | InitEvent:365 | 호출 메서드 확인 필요 |
| clbPlant | SelectedIndexChanged | clbPlant_SelectedIndexChanged | InitEvent:366 | 호출 메서드 확인 필요 |
| this.btnItem_Id | Click | BtnItem_Id_Click | InitEvent:368 | :555 txtItem_Id.Text = itemId. itemId 출처(팝업 여부) 확인 필요 |
| spdMain | CellDoubleClick | SpdMain_CellDoubleClick | InitEvent:369 | 동작 확인 필요 |
| RdoMonth | CheckedChanged | rdButton_Changed | InitEvent:371 | SetRadioControl > GetSearchInfo |
| RdoDate | CheckedChanged | rdButton_Changed | InitEvent:372 | SetRadioControl > GetSearchInfo |
| datePicker | ValueChanged | DatePicker_ValueChanged | InitEvent:373 | :628 monthPicker.Text = month, GetSearchInfo 호출 |
| monthPicker | ValueChanged | MonthPicker_ValueChanged | InitEvent:374 | :612 datePicker.Text = date, GetSearchInfo 호출 |
| chkDetail | CheckedChanged | ChkDetail_CheckedChanged | InitEvent:375 | 동작 확인 필요. SetLayout:746~784 이 chkDetail.Checked 로 M1~M13 컬럼 표시를 바꿈 |

SetRadioControl 동작:

| 줄 | 대상 | 값 |
|---:|---|---|
| 651 | RdoMonth.Checked | false |
| 653 | monthPicker.Visible | false |
| 654 | datePicker.Visible | true |
| 662 | emptySpaceItem3.Text | MessageHelper.GetMessageInfo("MSG00378", ...) |
| 672 | RdoDate.Checked | false |
| 678 | emptySpaceItem3.Text | MessageHelper.GetMessageInfo("MSG00379", ...) |
| 681 | monthPicker.Visible | true |
| 682 | datePicker.Visible | false |

- 651~662 블록과 672~682 블록의 진입 조건은 Fact Pack에 없음. 확인 필요
- 초기값은 designer.cs:389 RdoMonth.Checked = true 임

## 5. Grid 구성 방식

구성 방식: `META(프레임워크) (+코드 표시/라벨 변경)`

| 단계 | 메서드:줄 | 내용 |
|---|---|---|
| 시트 생성 | CreateSpread:312 | AddSheet(spdMain, SpdSheet.shtMain, ..., 1, 1, 30). 시트명 Ending Inventory Main |
| 시트 전환 | CreateSpread:313~314, InitSpread:322~323 | GetSheetInfo, ChangeSheet(0), ChangeActiveSheet(SpdSheet.shtMain) |
| 메타 컬럼 생성 | SetSpreadInit:330 | SpreadInfo.SetSheetHeaderColumn(spdInfo, 1). SCM_MST_SHEET_COLUMNS 99행 사용 |
| 화면 정의 컬럼 설정 | InitSpread:324, Find_Data:489 | 화면 자체 SetSpreadColumn 호출. 프레임워크 메서드와 이름만 같음 |
| 상세 재고 컬럼 표시 | SetHeaderViewDetail:591~599 | isHeaderViewDetail 이 true 면 UNRESTRICTED_QTY, BLOCKED_STOCK, IN_TRANSIT 표시. false 면 숨김 |
| 월별, 일별 컬럼 | SetHeaderDaily:704~710 | RdoMonth.Checked 이면 YYYYMMDD 숨김, VALUATION_TYPE 표시. 아니면 반대 |
| Division 컬럼 | SetHeaderDivision:724, 728 | div.Contains("40") 이면 CELL_TYPE_GR 표시, 아니면 숨김 |
| 월령 컬럼 | SetLayout:746~784 | 시트명이 "Ending Inventory Main" 이면 M1~M13 QUANTITY, AMOUNT, AMOUNT_KRW 39개 컬럼을 chkDetail.Checked 값으로 표시 |
| 화면, 엑셀 컬럼 전환 | SetSheetVisible:843, 847 | CELL_CONVER_FACTOR, CELL_CONVER_QUANTITY 는 isVisible_Sheet. _XLS 2개는 isVisible_Excel |
| 엑셀 내보내기 | ExportExcelData:938, 950, 997, 1007, 1013, 1054 | 화면 컬럼 7개 숨기고 _XLS 등 10개 표시, 셀 Text 복사, Formula 비움, 헤더 스타일 지정 |
| Footer 복사 | SetColumnFooterData:1142 | ColumnFooter 행 Text 를 일반 셀로 복사 |

## 6. Division별 차이

메타(SCM_MST_SHEET_COLUMNS) 기준 Division 14개(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 전부 필수+기본 56 / 선택 0 임. 메타에는 Division 차이 없음.

| 시트 | 40 | 그 외 13개 Division |
|---|---|---|
| Ending Inventory Main 최종 표시 | 78 (판단불가 44) | 77 (판단불가 44) |

- 차이 1건: CELL_TYPE_GR. 40 표시, 그 외 숨김 (SetHeaderDivision:724, 728)
- 판단 조건이 div.Contains("40") 이라 Division 을 여러 개 고르고 그중 40 이 있으면 표시함. 다중 선택 시 div 값 형식 확인 필요
- 판단불가 140건: 정적평가 미지원식 84건, 화면 컨트롤 값 56건

## 7. 확인 필요

| 번호 | 대상 | 내용 |
|---:|---|---|
| 1 | GetSearchInfo:238 | SCP.SCP0085_GET_SEARCH_INFO FoxQuery 미등록. DB 객체(P) 존재하고 SCP_ANL_MONTH_END_STOCK_R, SCP_ANL_MONTH_END_STOCK_R_D 를 읽음. 호출 방식과 반환 컬럼 확인 필요 |
| 2 | Find_Data:441 | 월별, 일별 SP 선택 조건 확인 필요 |
| 3 | Find_Data:413~417 | GetCheckedListValue 4회가 받는 컨트롤과 SP 파라미터 순서 확인 필요 |
| 4 | SetHeaderViewDetail | isHeaderViewDetail 값 출처 확인 필요 |
| 5 | chkDetail | designer.cs:158 Visible = false, InitControls:221 Checked = false. 런타임에 보이는 조건 확인 필요 |
| 6 | CboDivision_SelectedIndexChanged, clbPlant_SelectedIndexChanged | SetChangedControl:252, RefreshProfitByDivisionPlant:269, 273 호출 여부 확인 필요 |
| 7 | SpdMain_CellDoubleClick, ChkDetail_CheckedChanged | 핸들러 동작 확인 필요 |
| 8 | ExportExcelData | 호출 버튼 확인 필요 |
| 9 | FindButton | 프레임워크 버튼임. controls.csv 에 없음 |

=== FILE: source_links.md ===
# SCP0085 소스 링크

기준 폴더: `06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/`
- cs = SCP0085_EndingInventory.cs
- designer = SCP0085_EndingInventory.designer.cs

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L238) | GetSearchInfo | 238 | SCP.SCP0085_GET_SEARCH_INFO (NOT_IN_FOXQUERY) |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L441) | Find_Data | 441 | SCP.SCP0085_GET_ENDING_INVENTORY (MATCH) |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L441) | Find_Data | 441 | SCP.SCP0085_GET_ENDING_INVENTORY_DAILY (MATCH) |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L498) | GetMonthRange | 498 | SCP.SCP0084_GET_MONTH_RANGE (MATCH) |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L175) | .ctor | 175 | this.Load += Form_Load |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L365) | InitEvent | 365 | cboDivision.SelectedIndexChanged += CboDivision_SelectedIndexChanged |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L366) | InitEvent | 366 | clbPlant.SelectedIndexChanged += clbPlant_SelectedIndexChanged |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L368) | InitEvent | 368 | this.btnItem_Id.Click += BtnItem_Id_Click |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L369) | InitEvent | 369 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L371) | InitEvent | 371 | RdoMonth.CheckedChanged += rdButton_Changed |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L372) | InitEvent | 372 | RdoDate.CheckedChanged += rdButton_Changed |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L373) | InitEvent | 373 | datePicker.ValueChanged += DatePicker_ValueChanged |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L374) | InitEvent | 374 | monthPicker.ValueChanged += MonthPicker_ValueChanged |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L375) | InitEvent | 375 | chkDetail.CheckedChanged += ChkDetail_CheckedChanged |

## 3. 조회 조건, 컨트롤 값 처리

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L221) | InitControls | 221 | chkDetail.Checked = false |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L252) | SetChangedControl | 252 | GetCheckedListValue |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L269) | RefreshProfitByDivisionPlant | 269 | GetCheckedListValue |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L273) | RefreshProfitByDivisionPlant | 273 | GetCheckedListValue |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L413) | Find_Data | 413 | GetCheckedListValue |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L414) | Find_Data | 414 | GetCheckedListValue |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L415) | Find_Data | 415 | GetCheckedListValue |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L417) | Find_Data | 417 | GetCheckedListValue |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L509) | SetMonthRange | 509 | dtMonthRange.Rows[0]["MAX_YYYYMM"] |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L511) | SetMonthRange | 511 | dtMonthRange.Rows[0]["MAX_YYYYMM"] |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L555) | BtnItem_Id_Click | 555 | txtItem_Id.Text = itemId |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L612) | MonthPicker_ValueChanged | 612 | datePicker.Text = date |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L628) | DatePicker_ValueChanged | 628 | monthPicker.Text = month |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L651) | SetRadioControl | 651~654 | RdoMonth.Checked = false, monthPicker 숨김, datePicker 표시 |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L662) | SetRadioControl | 662 | emptySpaceItem3.Text = MSG00378 |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L672) | SetRadioControl | 672 | RdoDate.Checked = false |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L678) | SetRadioControl | 678~682 | emptySpaceItem3.Text = MSG00379, monthPicker 표시, datePicker 숨김 |

## 4. Grid 정의

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L312) | CreateSpread | 312~314 | AddSheet, GetSheetInfo, ChangeSheet |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L322) | InitSpread | 322~324 | ChangeSheet(0), ChangeActiveSheet, SetSpreadColumn |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L330) | SetSpreadInit | 330 | SetSheetHeaderColumn(spdInfo, 1) |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L489) | Find_Data | 489 | dsRowCount > 0 이면 SetSpreadColumn |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L591) | SetHeaderViewDetail | 591~599 | UNRESTRICTED_QTY, BLOCKED_STOCK, IN_TRANSIT 표시 전환 |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L704) | SetHeaderDaily | 704~710 | YYYYMMDD, VALUATION_TYPE 표시 전환 |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L724) | SetHeaderDivision | 724, 728 | CELL_TYPE_GR 표시 전환 |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L746) | SetLayout | 746~784 | M1~M13 QUANTITY, AMOUNT, AMOUNT_KRW 39개 VisibleColumns |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L843) | SetSheetVisible | 843, 847 | isVisible_Sheet, isVisible_Excel |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L938) | ExportExcelData | 938, 950 | 엑셀용 컬럼 숨김, 표시 전환 |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L997) | ExportExcelData | 997, 1007 | newSheet 셀 Text = sText |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L1013) | ExportExcelData | 1013 | Formula 비움 |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L1054) | ExportExcelData | 1054 | DefaultStyle = siNewColHeader |
| [cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.cs#L1142) | SetColumnFooterData | 1142 | ColumnFooter Text 를 셀로 복사 |

## 5. Designer

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [designer](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.designer.cs#L94) | InitializeComponent | 94~99 | usrConditionPanel1 Dock Top, Size 1525x74, HidePanel |
| [designer](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.designer.cs#L156) | InitializeComponent | 156~158 | chkDetail Text "Devaluation Age", Visible false |
| [designer](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.designer.cs#L389) | InitializeComponent | 389 | RdoMonth.Checked = true |
| [designer](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.designer.cs#L420) | InitializeComponent | 420 | RdoMonth Text "월마감 기준" |
| [designer](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.designer.cs#L456) | InitializeComponent | 456 | RdoDate Text "일별 기준" |
| [designer](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.designer.cs#L577) | InitializeComponent | 577~722 | LayoutControlItem 라벨 (Division, Month, Plant, Material, Date, Profit Center, Item Type) |
| [designer](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.designer.cs#L751) | InitializeComponent | 751~756 | spdMain Dock Fill, Size 1525x517 |
| [designer](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.designer.cs#L773) | InitializeComponent | 773~776 | 컬럼 헤더 정렬 General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced |
| [designer](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0085_EndingInventory/SCP0085_EndingInventory.designer.cs#L816) | InitializeComponent | 816 | this.Text "SCP0085_EndingInventory" |

=== FILE: web_components.md ===
# SCP0085 Web 컴포넌트 매핑

## 1. 컨트롤 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | React/Wijmo 후보 | 비고 |
|---|---|---|---|---|---|
| cboDivision | UsrCheckedList2 | Division | 102x21 | 다중 선택 콤보 (Wijmo MultiSelect) | SelectedIndexChanged 있음 |
| monthPicker | UsrMonthPicker | Month | 130x21 | 월 선택 (Wijmo InputDate, selectionMode Month) | RdoMonth 선택 시 표시 |
| datePicker | UsrDatePicker | Date | 130x20 | 일자 선택 (Wijmo InputDate) | RdoDate 선택 시 표시 |
| RdoMonth | UsrRadio | 월마감 기준 | 112x25 | 라디오 그룹 항목 1 | 초기 Checked true |
| RdoDate | UsrRadio | 일별 기준 | 112x25 | 라디오 그룹 항목 2 | LayoutControlItem Text "layoutControlItem1" |
| clbPlant | UsrCheckedList2 | Plant | 214x21 | 다중 선택 콤보 (Wijmo MultiSelect) | SelectedIndexChanged 있음 |
| txtItem_Id | UsrMultiLineEditor | Material | 100x21 | 여러 줄 입력 | |
| btnItem_Id | UsrButton | 라벨 없음 | 39x25 | 입력 보조 버튼 | 결과를 txtItem_Id 에 넣음 |
| clbItemType | UsrCheckedList2 | Item Type | 183x21 | 다중 선택 콤보 (Wijmo MultiSelect) | |
| cboProfit | UsrCheckedList2 | Profit Center | 111x21 | 다중 선택 콤보 (Wijmo MultiSelect) | |
| chkDetail | UsrCheckBox | Devaluation Age | 128x25 | 체크박스 | designer Visible false |
| emptySpaceItem3 | EmptySpaceItem | MSG00378 또는 MSG00379 | 1027x29 | 안내 문구 영역 | 라디오 선택에 따라 문구 바뀜 |
| spdMain | FpSpread | 시트 Ending Inventory Main | 1525x517 | Wijmo FlexGrid | Dock Fill |
| usrConditionPanel1 | UsrConditionPanel | 없음 | 1525x74 | 조회 조건 패널 | Dock Top, HidePanel |

## 2. 화면 배치

- SplitContainer 없음. props.csv 에 Orientation, SplitterDistance 행 없음
- usrConditionPanel1 Dock Top, 높이 74. spdMain Dock Fill, 높이 517
- 상/하 분할. 조회 조건 74 : Grid 517, 약 12.5% : 87.5%
- 조회 조건 패널은 2줄임. layoutControlGroup2 높이 88

조회 조건 줄 구성 (LayoutControlItem 폭 기준):

| 항목 | 폭 |
|---|---:|
| Division | 150 |
| Month 또는 Date | 172 |
| Plant | 250 |
| Material + 버튼 | 150 + 43 |
| 월마감 기준 | 116 |
| 일별 기준 | 116 |
| Devaluation Age | 132 |
| Profit Center | 190 |
| Item Type | 250 |

행 배치 좌표는 props.csv 에 없음. 확인 필요.

## 3. 시트별 Grid 컬럼

### 3-1. Ending Inventory Main

- 연결 규칙 META+코드연결
- 메타 99행. 메타 기본 56, 메타 숨김 43
- 최종 표시 컬럼: Division 40 은 78 (판단불가 44), 그 외 13개 Division 은 77 (판단불가 44)

고정 표시 컬럼 37개 (메타 기본, 코드 변경 없음):

| 컬럼 | 라벨 |
|---|---|
| DIVISION_ID | Div |
| ERP_DIV | ERP Div |
| YYYYMM | YY.MM |
| PLANT_ID | Plant |
| PLANT_NAME | Plant Site |
| STORAGE_LOCATION | Storage Location |
| STORAGE_DESC | S.Loc Description |
| ITEM_ID | Material |
| ITEM_DESCRIPTION | Description |
| ITEM_TYPE | Item Type |
| ITEM_UOM | Unit |
| MATERIAL_GROUP | Material Group |
| PROCESS_GROUP | Process Group |
| CELL_GROUP | CELL GROUP |
| PACK_GROUP | PACK GROUP |
| GPLM_CELL_MODEL | GPLM Cell Model |
| MDM_PROJECT_NICK_NAME | MDM Project Nick name |
| LEVEL_1_NAME | MDM class_Lv1 |
| LEVEL_2_NAME | MDM class_Lv2 |
| LEVEL_3_NAME | MDM class_Lv3 |
| LEVEL_4_NAME | MDM class_Lv4 |
| EXTRA_SPEC | Extra Spec |
| VALUATION_CLASS | Valuation class |
| PROFIT_CENTER | Profit Center |
| PROFIT_CENTER_CODE | Profit Center Code |
| PURCHASE_PO | Purchase Order Number |
| SUPPLIER_CODE | Supplier Code |
| SUPPLIER_NAME | Supplier Name |
| CURRENCY | Currency |
| EX_TO_BAMT | Exchange Rate |
| QUANTITY | Quantity |
| UNIT_PRICE | Unit Price |
| UNIT_PRICE_KRW | Unit Price(KRW) |
| AMOUNT | Amount |
| AMOUNT_KRW | Amount(KRW) |
| CELL_CONVER_FACTOR | GPLM Cell Conversion factor |
| CELL_CONVER_QUANTITY | Cell Conversion Quantity |

- QUANTITY, UNIT_PRICE, UNIT_PRICE_KRW, AMOUNT, AMOUNT_KRW, CELL_CONVER_FACTOR, CELL_CONVER_QUANTITY 7개는 ExportExcelData:938 에서 엑셀 내보낼 때 숨김
- CELL_CONVER_FACTOR, CELL_CONVER_QUANTITY 는 SetSheetVisible:843 isVisible_Sheet 값을 따름

조건 표시 컬럼:

| 컬럼 | 라벨 | 메타 | 코드 조건 | 위치 |
|---|---|---|---|---|
| UNRESTRICTED_QTY | Unrestricted Qty | 기본 | isHeaderViewDetail true 표시, false 숨김 | SetHeaderViewDetail:591, 597 |
| BLOCKED_STOCK | Blocked Stock | 기본 | 위와 같음 | :592, 598 |
| IN_TRANSIT | In-transit | 기본 | 위와 같음 | :593, 599 |
| YYYYMMDD | YY.MM.DD | 기본 | RdoMonth 선택 시 숨김, 아니면 표시 | SetHeaderDaily:704, 709 |
| VALUATION_TYPE | Valuation Type | 기본 | RdoMonth 선택 시 표시, 아니면 숨김 | SetHeaderDaily:705, 710 |
| CELL_TYPE_GR | Cell Type Gr | 기본 | div 에 "40" 포함 시 표시, 아니면 숨김 | SetHeaderDivision:724, 728 |
| M1_QUANTITY ~ M13_QUANTITY | Quantity 1M ~ Quantity 13M ~ | 기본 13개 | chkDetail.Checked | SetLayout:746~758 |
| M1_AMOUNT ~ M13_AMOUNT | Amount 1M ~ Amount 13M ~ | 숨김 13개 | chkDetail.Checked | SetLayout:759~771 |
| M1_AMOUNT_KRW ~ M13_AMOUNT_KRW | Amount(KRW) 1M ~ Amount(KRW) 13M ~ | 숨김 13개 | chkDetail.Checked | SetLayout:772~784 |

엑셀 전용 컬럼 (메타 숨김, ExportExcelData:950 에서 표시):

| 컬럼 | 라벨 |
|---|---|
| QUANTITY_XLS | Quantity |
| AMOUNT_XLS | Amount |
| AMOUNT_KRW_XLS | Amount(KRW) |
| UNIT_PRICE_XLS | Unit Price |
| UNIT_PRICE_KRW_XLS | Unit Price(KRW) |
| CELL_CONVER_FACTOR_XLS | GPLM Cell Conversion factor |
| CELL_CONVER_QUANTITY_XLS | Cell Conversion Quantity |
| CELL_CF | CELL CF |
| CELL_CF_BOM | CELL CF BOM |
| USE_CELL_CF_BOM | Use CELL CF BOM |

숨김 컬럼 7개 (메타 숨김, 코드 변경 없음): CELL_TYPE (Cell Type), CP_MATERIAL_GROUP (CP Material Group), CP_MODEL (CP Material), CP_PROCESS_GROUP (CP Process Group), FLOW_ID (전극 MES Route), ITEM_TYPE_DETAIL (ITEM Type Detail), TARGET_CELL (Target Cell)

### 3-2. Division별 표시 차이

| 컬럼 | 40 | 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC |
|---|---|---|
| CELL_TYPE_GR | 표시 | 숨김 |

그 외 98개 컬럼은 14개 Division 같음.

## 4. 시트 연결 규칙

| 시트 | 규칙 | 근거 |
|---|---|---|
| Ending Inventory Main | META+코드연결 | CreateSpread:312 AddSheet(SpdSheet.shtMain), SetSpreadInit:330 SetSheetHeaderColumn, SetLayout:746 시트명 비교 |

- 시트 1개, 마스터/디테일 연결 없음
- 컬럼 Footer 있음. SetColumnFooterData:1142 가 Footer Text 를 엑셀 시트 셀로 복사함. Footer 집계 컬럼 목록 확인 필요

=== FILE: oracle_migration.md ===
# SCP0085 Oracle 전환 정리

## 1. 호출 SP 인벤토리

| SP | FoxQuery 키 | 호출 위치 | 참조 테이블 | 임시 테이블 | EXEC 체인 |
|---|---|---|---|---|---|
| SCP0084_GET_MONTH_RANGE | SCP.SCP0084_GET_MONTH_RANGE | GetMonthRange:498 | SCP_ANL_LONG_TERM_STOCK | 없음 | 자기 SP 1단계 |
| SCP0085_GET_ENDING_INVENTORY | SCP.SCP0085_GET_ENDING_INVENTORY | Find_Data:441 | SCP_MST_ITEM_CELL_CF, SCM_MODEL_COMP_TEMP_SN, SCM_ITEM_M_SN, SCM_MST_ITEM_CLASS_SN, SCM_MST_ITEM_SN, SCM_MST_ITEM_CLASS_M, SCP_MST_FINAL_ITEM, W_SITE_LIST, SCP_ANL_MONTH_END_STOCK_R, W_ITEM_EE, W_CELL_ASSY_SI, SCM_PLANT_M_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_MST_CELL_PROD_ASSY_MAP, W_SCP_MST_CELL_PROD_ASSY_MAP | #W_CELL_CF, #W_CELL_CF_BOM, #W_SI, #TMP_LAST | 자기 SP 1단계 |
| SCP0085_GET_ENDING_INVENTORY_DAILY | SCP.SCP0085_GET_ENDING_INVENTORY_DAILY | Find_Data:441 | SCP_MST_CELL_PROD_ASSY_MAP, SCP_MST_ITEM_CELL_CF, SCM_MODEL_COMP_TEMP_SN, SCM_ITEM_M_SN, SCM_MST_ITEM_CLASS_SN, SCM_MST_ITEM_SN, SCM_MST_ITEM_CLASS_M, W_SITE_LIST, SCP_ANL_MONTH_END_STOCK_R_D, SCP_MST_FINAL_ITEM, W_ITEM_EE, W_CELL_ASSY_SI, SCM_PLANT_M_SN, SCM_ADM_LOOKUP_MASTER_DETAIL | #TMP_SCP_MST_CELL_PROD_ASSY_MAP, #W_CELL_CF, #W_CELL_CF_BOM, #W_SI | 자기 SP 1단계 |

- 다른 SP 를 EXEC 하는 체인은 추출되지 않음
- SCP0085_GET_ENDING_INVENTORY 와 SCP0085_GET_ENDING_INVENTORY_DAILY 는 참조 테이블 12개가 같음. 다른 점은 재고 원천(SCP_ANL_MONTH_END_STOCK_R, SCP_ANL_MONTH_END_STOCK_R_D)과 조립 매핑 처리(W_SCP_MST_CELL_PROD_ASSY_MAP, #TMP_SCP_MST_CELL_PROD_ASSY_MAP), 결과 임시 테이블 #TMP_LAST 유무임

## 2. 공통코드 분기

| 참조 | 사용 SP | code 값 |
|---|---|---|
| SCM_ADM_LOOKUP_MASTER_DETAIL | SCP0085_GET_ENDING_INVENTORY, SCP0085_GET_ENDING_INVENTORY_DAILY | Fact Pack에 code 값 없음. SP 원문 확인 필요 |

- 화면 코드에서 code=X 로 테이블을 고르는 분기는 추출되지 않음

## 3. FoxQuery 미등록, 직접 호출 SP

| 키 | 호출 위치 | 상태 | DB 확인 결과 |
|---|---|---|---|
| SCP.SCP0085_GET_SEARCH_INFO | GetSearchInfo:238 | NOT_IN_FOXQUERY | DB 객체(P) 존재. SCP_ANL_MONTH_END_STOCK_R, SCP_ANL_MONTH_END_STOCK_R_D 를 SELECT 함 |

- 호출 진입점 5곳: Form_Load, rdButton_Changed(RdoMonth, RdoDate), DatePicker_ValueChanged, MonthPicker_ValueChanged
- FoxQuery 를 거치지 않는 호출 방식과 파라미터, 반환 컬럼 확인 필요
- Oracle 전환 대상 SP 명은 SCP0085_GET_SEARCH_INFO 로 두고 확인 필요

## 4. Oracle 전환 확인 포인트

| 번호 | 대상 | 사실 | 확인할 것 |
|---:|---|---|---|
| 1 | #W_CELL_CF, #W_CELL_CF_BOM, #W_SI | 월별, 일별 SP 양쪽에서 INSERT 후 SELECT | GTT 또는 WITH 절 전환 방식 결정 필요 |
| 2 | #TMP_LAST | 월별 SP 에서 INSERT 후 SELECT | 결과 조립 단계. 전환 방식 결정 필요 |
| 3 | #TMP_SCP_MST_CELL_PROD_ASSY_MAP | 일별 SP 에서 SCP_MST_CELL_PROD_ASSY_MAP 적재 | 전환 방식 결정 필요 |
| 4 | STRING_SPLIT | 월별, 일별 SP 양쪽 참조 | MSSQL 전용 함수. Oracle 분리 함수로 바꿈. 다중 선택 값 4개(GetCheckedListValue) 연결 여부 확인 필요 |
| 5 | W_SITE_LIST, W_ITEM_EE, W_CELL_ASSY_SI, W_SCP_MST_CELL_PROD_ASSY_MAP | SELECT 대상 | 객체 유형(테이블, 뷰, 함수) 미확인 |
| 6 | _SN 접미 테이블 5개 | SCM_MODEL_COMP_TEMP_SN, SCM_ITEM_M_SN, SCM_MST_ITEM_CLASS_SN, SCM_MST_ITEM_SN, SCM_PLANT_M_SN | Oracle 쪽 대응 객체명 확인 필요 |
| 7 | SCP0084_GET_MONTH_RANGE | 다른 화면 SCP0084 SP 를 공유 | MAX_YYYYMM 컬럼 반환. 공용 SP 로 둘지 확인 필요 |
| 8 | SCP0085_GET_SEARCH_INFO | FoxQuery 미등록 | 원문 확보 후 전환 필요 |

난이도 근거:
- 월별 SP: 참조 테이블 15개, 임시 테이블 4개, STRING_SPLIT 1건
- 일별 SP: 참조 테이블 14개, 임시 테이블 4개, STRING_SPLIT 1건
- SCP0084_GET_MONTH_RANGE: 참조 테이블 1개, 임시 테이블 없음
- SCP0085_GET_SEARCH_INFO: 원문 미확보라 난이도 미판단

## 5. 메타 데이터

| 메타 테이블 | 행 수 |
|---|---:|
| dbo.SCM_MST_SHEET_COLUMNS | 99 |
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 133 |
| dbo.TB_FX_SearchCondition | 64 |
| dbo.TB_FX_Favorite | 37 |
| dbo.TB_FX_GroupMenuAuth | 10 |
| dbo.TB_FX_MenuItemInfo | 1 |
| dbo.TB_FX_ProgramInfo | 1 |

- SCM_MST_SHEET_COLUMNS 99행은 Ending Inventory Main 시트 1개 정의임
- SCM_ADM_DB_SCRIPT_BACKUP 133행 내용 확인 필요

=== FILE: tobe_design.md ===
# SCP0085 TO-BE 설계 기초

## 1. 조회조건

| 순서 | 라벨 원문 | AS-IS 컨트롤 | 입력 형태 | 초기값, 동작 |
|---:|---|---|---|---|
| 1 | Division | cboDivision | 다중 선택 | 변경 시 CboDivision_SelectedIndexChanged |
| 2 | 월마감 기준 / 일별 기준 | RdoMonth, RdoDate | 라디오 | 초기값 월마감 기준. 변경 시 SCP.SCP0085_GET_SEARCH_INFO 호출 |
| 3 | Month | monthPicker | 월 선택 | 월마감 기준일 때 표시. 변경 시 datePicker 값 맞춤, SCP.SCP0085_GET_SEARCH_INFO 호출 |
| 4 | Date | datePicker | 일자 선택 | 일별 기준일 때 표시. 변경 시 monthPicker 값 맞춤, SCP.SCP0085_GET_SEARCH_INFO 호출 |
| 5 | Plant | clbPlant | 다중 선택 | 변경 시 clbPlant_SelectedIndexChanged |
| 6 | Material | txtItem_Id, btnItem_Id | 여러 줄 입력 + 버튼 | 버튼 결과를 txtItem_Id 에 넣음 |
| 7 | Profit Center | cboProfit | 다중 선택 | RefreshProfitByDivisionPlant 재조회 대상 여부 확인 필요 |
| 8 | Item Type | clbItemType | 다중 선택 | |
| 9 | Devaluation Age | chkDetail | 체크박스 | 초기 false, designer Visible false. M1~M13 컬럼 39개 표시 전환 |
| - | 안내 문구 | emptySpaceItem3 | 텍스트 | 월, 일 기준에 따라 MSG00378 또는 MSG00379 |

- 월 선택 최대값은 SCP0084_GET_MONTH_RANGE 결과 MAX_YYYYMM 으로 정함 (SetMonthRange:509, 511). 최소값 사용 여부 확인 필요

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 핸들러 | 호출 SP | TO-BE API 후보 |
|---|---|---|---|
| 화면 진입 | Form_Load | SCP0084_GET_MONTH_RANGE, SCP0085_GET_SEARCH_INFO | 월 범위 조회, 조회 정보 조회 2건 |
| 월, 일 기준 전환 | rdButton_Changed | SCP0085_GET_SEARCH_INFO | 조회 정보 조회 |
| 월 변경 | MonthPicker_ValueChanged | SCP0085_GET_SEARCH_INFO | 조회 정보 조회 |
| 일자 변경 | DatePicker_ValueChanged | SCP0085_GET_SEARCH_INFO | 조회 정보 조회 |
| 조회 | FindButton > Find_Data | SCP0085_GET_ENDING_INVENTORY 또는 SCP0085_GET_ENDING_INVENTORY_DAILY | 메인 조회 1건. 월, 일 기준 값으로 SP 분기. 분기 조건 확인 필요 |
| Division 변경 | CboDivision_SelectedIndexChanged | 추출 없음 | Plant, Profit Center 재조회 여부 확인 필요 |
| Plant 변경 | clbPlant_SelectedIndexChanged | 추출 없음 | Profit Center 재조회 여부 확인 필요 |
| Material 버튼 | BtnItem_Id_Click | 추출 없음 | 품목 팝업 여부 확인 필요 |
| Grid 더블클릭 | SpdMain_CellDoubleClick | 추출 없음 | 동작 확인 필요 |
| Devaluation Age 체크 | ChkDetail_CheckedChanged | 추출 없음 | 화면 안 컬럼 표시 전환. API 호출 여부 확인 필요 |
| 엑셀 내보내기 | ExportExcelData | 없음 | 화면 컬럼 7개 숨기고 _XLS 컬럼 10개 표시해서 내보냄 |

## 3. Division별 Grid 변형

| Division | 최종 표시 컬럼 | 차이 |
|---|---:|---|
| 40 | 78 (판단불가 44) | CELL_TYPE_GR 표시 |
| 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 77 (판단불가 44) | CELL_TYPE_GR 숨김 |

Division 외 표시 전환:

| 조건 | 컬럼 |
|---|---|
| 월마감 기준 | VALUATION_TYPE 표시, YYYYMMDD 숨김 |
| 일별 기준 | YYYYMMDD 표시, VALUATION_TYPE 숨김 |
| Devaluation Age 체크 | M1~M13 QUANTITY, AMOUNT, AMOUNT_KRW 39개 |
| isHeaderViewDetail | UNRESTRICTED_QTY, BLOCKED_STOCK, IN_TRANSIT |

- TO-BE 는 메타 기본 컬럼 56개를 그대로 두고 위 조건을 화면 상태 값으로 처리함

## 4. 권한(C/R/U/D)

| 항목 | 사실 |
|---|---|
| 저장, 삭제 엔드포인트 | 없음. 엔드포인트 4건 전부 조회 |
| TB_FX_GroupMenuAuth | 10행. 그룹별 C/R/U/D 값 미확인 |
| TB_FX_MenuItemInfo | 1행 |
| TB_FX_ProgramInfo | 1행 |
| 버튼 | FindButton 사용 확인. 그 외 프레임워크 버튼(엑셀 등) 사용 여부 확인 필요 |

## 5. 미확정 사항

| 번호 | 항목 | 내용 |
|---:|---|---|
| 1 | SCP0085_GET_SEARCH_INFO | FoxQuery 미등록. 파라미터, 반환값, 화면 반영 위치 확인 필요 |
| 2 | 메인 조회 SP 분기 | Find_Data:441 의 월별, 일별 선택 조건 확인 필요 |
| 3 | 조회 파라미터 | GetCheckedListValue 4회(Find_Data:413~417)와 SP 파라미터 순서 확인 필요 |
| 4 | isHeaderViewDetail | 값 출처 확인 필요 |
| 5 | chkDetail 노출 | designer Visible false 에서 표시되는 조건 확인 필요 |
| 6 | 핸들러 5건 | CboDivision_SelectedIndexChanged, clbPlant_SelectedIndexChanged, BtnItem_Id_Click, SpdMain_CellDoubleClick, ChkDetail_CheckedChanged 동작 확인 필요 |
| 7 | Footer 합계 | 집계 컬럼 목록 확인 필요 |
| 8 | 조회 조건 배치 | 2줄 배치 좌표 확인 필요 |
| 9 | MSG00378, MSG00379 | 문구 원문 확인 필요 |

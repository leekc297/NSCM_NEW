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

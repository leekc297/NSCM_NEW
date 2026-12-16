# SCP0085 Ending Inventory 업무분석서

## 1. 업무 목적과 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0085 |
| 폼 클래스 | SCP0085_EndingInventory (폼 Text "SCP0085_EndingInventory", designer.cs:816) |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0085_EndingInventory\SCP0085_EndingInventory.csproj |
| 업무 목적 | 기말 재고를 월마감 기준 또는 일별 기준으로 조회함. 업무 정의 원문은 Fact Pack 에 없음 |
| 조회 범위 | Division, Month 또는 Date, Plant, Material, Profit Center, Item Type 조건으로 조회함 |
| 저장 기능 | 없음. 엔드포인트 4건 전부 조회 |
| 재고 원천 | 월마감 기준 SCP_ANL_MONTH_END_STOCK_R, 일별 기준 SCP_ANL_MONTH_END_STOCK_R_D |
| 시트 | Ending Inventory Main 1개 |
| 소스 줄수 | SCP0085_EndingInventory.cs 1148줄, SCP0085_EndingInventory.designer.cs 886줄, Properties\AssemblyInfo.cs 37줄 |

## 2. 사용자 시나리오

| 번호 | 행위 | 처리 | 결과 |
|---:|---|---|---|
| S1 | 메뉴에서 SCP0085 를 엶 | Form_Load 에서 InitControls 가 GetMonthRange 를 호출함. SCP.SCP0084_GET_MONTH_RANGE 실행. SetRadioControl 이 GetSearchInfo 를 호출함. SCP.SCP0085_GET_SEARCH_INFO 실행 | 월마감 기준 선택 상태(RdoMonth.Checked = true). MAX_YYYYMM 값 반영. chkDetail.Checked = false |
| S2 | 월마감 기준, 일별 기준 라디오를 바꿈 | rdButton_Changed, SetRadioControl, GetSearchInfo 순서로 실행. SCP.SCP0085_GET_SEARCH_INFO 재호출 | monthPicker, datePicker 중 하나만 표시. 안내 문구 MSG00378 또는 MSG00379 표시 |
| S3 | Month 값을 바꿈 | MonthPicker_ValueChanged 가 datePicker.Text 를 맞춤(:612). GetSearchInfo 호출 | Date 값 동기화. SCP.SCP0085_GET_SEARCH_INFO 재호출 |
| S4 | Date 값을 바꿈 | DatePicker_ValueChanged 가 monthPicker.Text 를 맞춤(:628). GetSearchInfo 호출 | Month 값 동기화. SCP.SCP0085_GET_SEARCH_INFO 재호출 |
| S5 | Division, Plant 를 고름 | CboDivision_SelectedIndexChanged, clbPlant_SelectedIndexChanged 실행 | 처리 내용 확인 필요 |
| S6 | Material 버튼을 누름 | BtnItem_Id_Click 실행. txtItem_Id.Text = itemId (:555) | Material 입력란에 품목 반영. itemId 출처 확인 필요 |
| S7 | 조회 버튼(FindButton)을 누름 | Find_Data 실행. SCP.SCP0085_GET_ENDING_INVENTORY 또는 SCP.SCP0085_GET_ENDING_INVENTORY_DAILY 호출(Find_Data:441) | Ending Inventory Main 시트에 결과 표시. 결과 1건 이상이면 SetSpreadColumn 재호출(Find_Data:489) |
| S8 | Devaluation Age 체크박스를 바꿈 | ChkDetail_CheckedChanged 실행. SetLayout:746~784 가 chkDetail.Checked 값으로 M1~M13 컬럼 39개 표시를 바꿈 | 월령 컬럼 표시 전환. 핸들러가 SetLayout 을 부르는지 확인 필요 |
| S9 | 그리드 셀을 더블클릭함 | SpdMain_CellDoubleClick 실행 | 처리 내용 확인 필요 |
| S10 | 엑셀로 내보냄 | ExportExcelData 실행. 화면 컬럼 7개 숨기고 엑셀 컬럼 10개 표시, Footer 값 복사(SetColumnFooterData:1142) | 엑셀 파일 생성. 호출 버튼 확인 필요 |

## 3. 업무 흐름

1. 화면 진입: Form_Load
2. 월 범위 조회: InitControls > GetMonthRange > SCP.SCP0084_GET_MONTH_RANGE (SetMonthRange:509, 511 에서 MAX_YYYYMM 읽음)
3. 조회 정보 조회: SetRadioControl > GetSearchInfo > SCP.SCP0085_GET_SEARCH_INFO
4. 조회 조건 입력: cboDivision, monthPicker 또는 datePicker, clbPlant, txtItem_Id, cboProfit, clbItemType
5. 기준 전환 또는 일자 변경 발생 시 3단계 재실행
6. 조회: FindButton > Find_Data > GetCheckedListValue 4회(Find_Data:413, 414, 415, 417)
7. SP 실행: SCP0085_GET_ENDING_INVENTORY 또는 SCP0085_GET_ENDING_INVENTORY_DAILY
8. 그리드 표시: Ending Inventory Main. 결과 1건 이상이면 SetSpreadColumn 재호출
9. 컬럼 표시 전환: SetHeaderDaily, SetHeaderDivision, SetHeaderViewDetail, SetLayout
10. 엑셀 내보내기: ExportExcelData, SetColumnFooterData

## 4. 업무 규칙

| 번호 | 규칙 | 근거 |
|---|---|---|
| BR-01 | 화면 진입 때 SCP0084_GET_MONTH_RANGE 를 1회 호출하고 결과 첫 행 MAX_YYYYMM 을 읽음. 반영 대상 속성 확인 필요 | GetMonthRange:498, SetMonthRange:509, 511 |
| BR-02 | 조회 기준 초기값은 월마감 기준임 | designer.cs:389 RdoMonth.Checked = true |
| BR-03 | 기준 전환, Month 변경, Date 변경, 화면 진입 때 SCP.SCP0085_GET_SEARCH_INFO 를 호출함. 파라미터와 반환 컬럼 확인 필요 | GetSearchInfo:238 |
| BR-04 | Month 변경 시 datePicker.Text 를 맞추고, Date 변경 시 monthPicker.Text 를 맞춤. 변환 형식 확인 필요 | MonthPicker_ValueChanged:612, DatePicker_ValueChanged:628 |
| BR-05 | SetRadioControl 651~662 블록은 RdoMonth.Checked = false, monthPicker 숨김, datePicker 표시, MSG00378 표시임. 672~682 블록은 RdoDate.Checked = false, MSG00379 표시, monthPicker 표시, datePicker 숨김임. 각 블록 진입 조건 확인 필요 | SetRadioControl:651~682 |
| BR-06 | 조회 SP 는 SCP0085_GET_ENDING_INVENTORY 와 SCP0085_GET_ENDING_INVENTORY_DAILY 2개임. 고르는 조건 확인 필요 | Find_Data:441 |
| BR-07 | 조회 파라미터는 GetCheckedListValue 4회로 CODE 값을 받음. UsrCheckedList2 컨트롤 4개(cboDivision, clbPlant, clbItemType, cboProfit)와 건수는 같고 줄별 대응 확인 필요 | Find_Data:413, 414, 415, 417 |
| BR-08 | 결과 건수가 0보다 클 때만 SetSpreadColumn 을 다시 호출함 | Find_Data:489 if(dsRowCount > 0) |
| BR-09 | 월마감 기준이면 YYYYMMDD 숨김, VALUATION_TYPE 표시. 일별 기준이면 반대임 | SetHeaderDaily:704, 705, 709, 710 |
| BR-10 | Division 값에 "40" 이 들어 있으면 CELL_TYPE_GR 표시, 아니면 숨김 | SetHeaderDivision:724, 728 |
| BR-11 | isHeaderViewDetail 이 true 면 UNRESTRICTED_QTY, BLOCKED_STOCK, IN_TRANSIT 표시. false 면 숨김. 값 출처 확인 필요 | SetHeaderViewDetail:591~599 |
| BR-12 | 월령 버킷 컬럼 M1~M13 의 QUANTITY, AMOUNT, AMOUNT_KRW 39개는 시트명이 "Ending Inventory Main" 일 때 chkDetail.Checked 값으로 표시함. M13 라벨은 "Quantity 13M ~" 처럼 13개월 이상 묶음임. 버킷 계산식은 SP 본문 확인 필요 | SetLayout:746~784 |
| BR-13 | CELL_CONVER_FACTOR, CELL_CONVER_QUANTITY 는 isVisible_Sheet, CELL_CONVER_FACTOR_XLS, CELL_CONVER_QUANTITY_XLS 는 isVisible_Excel 값을 따름 | SetSheetVisible:843, 847 |
| BR-14 | 엑셀 내보낼 때 QUANTITY, AMOUNT, AMOUNT_KRW, UNIT_PRICE, UNIT_PRICE_KRW, CELL_CONVER_FACTOR, CELL_CONVER_QUANTITY 7개 숨김. QUANTITY_XLS, AMOUNT_XLS, AMOUNT_KRW_XLS, UNIT_PRICE_XLS, UNIT_PRICE_KRW_XLS, CELL_CONVER_FACTOR_XLS, CELL_CONVER_QUANTITY_XLS, CELL_CF, CELL_CF_BOM, USE_CELL_CF_BOM 10개 표시. 셀 Text 복사, Formula 비움 | ExportExcelData:938, 950, 997, 1007, 1013 |
| BR-15 | 엑셀 내보낼 때 ColumnFooter 행 Text 를 일반 셀로 복사함. 집계 컬럼 목록 확인 필요 | SetColumnFooterData:1142 |
| BR-16 | Profit Center 재조회 로직은 SetChangedControl:252, RefreshProfitByDivisionPlant:269, 273 에 GetCheckedListValue 호출이 있음. 호출 핸들러 확인 필요 | meta 소비 메서드 표 |
| BR-17 | 필수값 검증, 입력 검증 코드는 Fact Pack 에서 추출 안 됨 | 확인 필요 |

## 5. 데이터 흐름

| 엔드포인트 | SP | 호출 위치 | 읽기 테이블 | 쓰기 | 함수 |
|---|---|---|---|---|---|
| SCP.SCP0084_GET_MONTH_RANGE | SCP0084_GET_MONTH_RANGE | GetMonthRange:498 | SCP_ANL_LONG_TERM_STOCK | 없음 | 없음 |
| SCP.SCP0085_GET_SEARCH_INFO | FoxQuery 미등록. DB 객체(P) 존재, 직접 호출 | GetSearchInfo:238 | SCP_ANL_MONTH_END_STOCK_R, SCP_ANL_MONTH_END_STOCK_R_D | 없음 | 확인 필요 |
| SCP.SCP0085_GET_ENDING_INVENTORY | SCP0085_GET_ENDING_INVENTORY | Find_Data:441 | SCP_MST_ITEM_CELL_CF, SCM_MODEL_COMP_TEMP_SN, SCM_ITEM_M_SN, SCM_MST_ITEM_CLASS_SN, SCM_MST_ITEM_SN, SCM_MST_ITEM_CLASS_M, SCP_MST_FINAL_ITEM, W_SITE_LIST, SCP_ANL_MONTH_END_STOCK_R, W_ITEM_EE, W_CELL_ASSY_SI, SCM_PLANT_M_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_MST_CELL_PROD_ASSY_MAP, W_SCP_MST_CELL_PROD_ASSY_MAP (15개) | 임시 테이블 #W_CELL_CF, #W_CELL_CF_BOM, #W_SI, #TMP_LAST. 영구 테이블 쓰기 없음 | STRING_SPLIT |
| SCP.SCP0085_GET_ENDING_INVENTORY_DAILY | SCP0085_GET_ENDING_INVENTORY_DAILY | Find_Data:441 | SCP_MST_CELL_PROD_ASSY_MAP, SCP_MST_ITEM_CELL_CF, SCM_MODEL_COMP_TEMP_SN, SCM_ITEM_M_SN, SCM_MST_ITEM_CLASS_SN, SCM_MST_ITEM_SN, SCM_MST_ITEM_CLASS_M, W_SITE_LIST, SCP_ANL_MONTH_END_STOCK_R_D, SCP_MST_FINAL_ITEM, W_ITEM_EE, W_CELL_ASSY_SI, SCM_PLANT_M_SN, SCM_ADM_LOOKUP_MASTER_DETAIL (14개) | 임시 테이블 #TMP_SCP_MST_CELL_PROD_ASSY_MAP, #W_CELL_CF, #W_CELL_CF_BOM, #W_SI. 영구 테이블 쓰기 없음 | STRING_SPLIT |

월별 SP 와 일별 SP 차이

| 구분 | SCP0085_GET_ENDING_INVENTORY | SCP0085_GET_ENDING_INVENTORY_DAILY |
|---|---|---|
| 재고 원천 | SCP_ANL_MONTH_END_STOCK_R | SCP_ANL_MONTH_END_STOCK_R_D |
| 조립 매핑 | SCP_MST_CELL_PROD_ASSY_MAP, W_SCP_MST_CELL_PROD_ASSY_MAP 읽음 | SCP_MST_CELL_PROD_ASSY_MAP 을 #TMP_SCP_MST_CELL_PROD_ASSY_MAP 에 적재 |
| 결과 임시 테이블 | #TMP_LAST | 없음 |

## 6. Division, 권한별 변형

| 구분 | 내용 |
|---|---|
| 메타 기준 | SCM_MST_SHEET_COLUMNS 99행. Division 14개(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 전부 필수+기본 56, 선택 0. 메타 차이 없음 |
| 코드 기준 | CELL_TYPE_GR 1건. Division 40 표시, 나머지 13개 숨김 |
| 최종 표시 컬럼 | 40 은 78 (판단불가 44), 나머지 13개는 77 (판단불가 44) |
| 다중 선택 | 판단식이 div.Contains("40") 임. 여러 Division 중 40 이 있으면 표시함. div 값 형식 확인 필요 |
| SP 내부 Division 분기 | Fact Pack 에 없음. 확인 필요 |
| 권한 | TB_FX_GroupMenuAuth 10행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행. 그룹별 C/R/U/D 값 미확인 |

## 7. 외부 인터페이스

Fact Pack 에 외부 인터페이스 호출 없음.

## 8. 미확정, 확인 필요

| 번호 | 대상 | 내용 |
|---:|---|---|
| 1 | SCP.SCP0085_GET_SEARCH_INFO | FoxQuery 미등록. 파라미터, 반환 컬럼, 화면 반영 위치 확인 필요 |
| 2 | Find_Data:441 | SCP0085_GET_ENDING_INVENTORY, SCP0085_GET_ENDING_INVENTORY_DAILY 선택 조건 확인 필요 |
| 3 | Find_Data:413~417 | GetCheckedListValue 4회와 SP 파라미터 순서 확인 필요 |
| 4 | SetMonthRange:509, 511 | MAX_YYYYMM 반영 대상 속성 확인 필요. 최소값 사용 여부 미확인 |
| 5 | SetRadioControl:651~682 | 두 블록 진입 조건 확인 필요 |
| 6 | isHeaderViewDetail | 값 출처 확인 필요 |
| 7 | chkDetail | designer.cs:158 Visible = false. 런타임 표시 조건 확인 필요 |
| 8 | CboDivision_SelectedIndexChanged, clbPlant_SelectedIndexChanged, BtnItem_Id_Click, SpdMain_CellDoubleClick, ChkDetail_CheckedChanged | 핸들러 본문 처리 확인 필요 |
| 9 | ExportExcelData | 호출 버튼 확인 필요 |
| 10 | Footer | 집계 컬럼 목록 확인 필요 |
| 11 | MSG00378, MSG00379 | 문구 원문 확인 필요 |
| 12 | M1~M13 버킷 | SP 계산식 확인 필요 |

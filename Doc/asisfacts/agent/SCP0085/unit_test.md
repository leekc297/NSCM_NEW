# SCP0085 Ending Inventory 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0085-001 | 초기화 | 로그인, SCP0085 권한 있음 | 화면을 엶 | 없음 | SCP.SCP0084_GET_MONTH_RANGE 1회 호출. 결과 MAX_YYYYMM 값 반영. RdoMonth 선택, chkDetail 체크 해제 | Form_Load, SCP.SCP0084_GET_MONTH_RANGE, SCP0084_GET_MONTH_RANGE |
| TC-SCP0085-002 | 초기화 | 로그인 | 화면을 엶 | 없음 | SCP.SCP0085_GET_SEARCH_INFO 1회 호출. emptySpaceItem3 에 MSG00378 또는 MSG00379 표시 | Form_Load, SCP.SCP0085_GET_SEARCH_INFO |
| TC-SCP0085-003 | 초기화 | SCP_ANL_LONG_TERM_STOCK 조회 결과 0건 | 화면을 엶 | 없음 | 화면 오류 없이 열림. AS-IS 는 Rows[0] 직접 참조라 동작 확인 필요 | Form_Load, SCP.SCP0084_GET_MONTH_RANGE |
| TC-SCP0085-004 | 이벤트 | 화면 열림, RdoMonth 선택 | RdoDate 를 선택함 | 일별 기준 | SCP.SCP0085_GET_SEARCH_INFO 재호출. datePicker, monthPicker 중 1개만 표시. YYYYMMDD 표시, VALUATION_TYPE 숨김 | rdButton_Changed, SCP.SCP0085_GET_SEARCH_INFO |
| TC-SCP0085-005 | 이벤트 | RdoDate 선택 상태 | RdoMonth 를 선택함 | 월마감 기준 | SCP.SCP0085_GET_SEARCH_INFO 재호출. 표시 피커 전환, 안내 문구 변경. VALUATION_TYPE 표시, YYYYMMDD 숨김 | rdButton_Changed, SCP.SCP0085_GET_SEARCH_INFO |
| TC-SCP0085-006 | 이벤트 | RdoMonth 선택 | monthPicker 값을 바꿈 | 다른 월 1개 | datePicker.Text 가 같은 월 기준 값으로 바뀜. SCP.SCP0085_GET_SEARCH_INFO 재호출 | MonthPicker_ValueChanged, SCP.SCP0085_GET_SEARCH_INFO |
| TC-SCP0085-007 | 이벤트 | RdoDate 선택 | datePicker 값을 바꿈 | 다른 일자 1개 | monthPicker.Text 가 해당 월로 바뀜. SCP.SCP0085_GET_SEARCH_INFO 재호출 | DatePicker_ValueChanged, SCP.SCP0085_GET_SEARCH_INFO |
| TC-SCP0085-008 | 이벤트 | 화면 열림 | cboDivision 선택을 바꿈 | Division 1개 추가 | AS-IS 동작과 같음. clbPlant, cboProfit 재조회 여부 확인 필요 | CboDivision_SelectedIndexChanged |
| TC-SCP0085-009 | 이벤트 | Division 선택됨 | clbPlant 선택을 바꿈 | Plant 1개 추가 | AS-IS 동작과 같음. cboProfit 재조회 여부 확인 필요 | clbPlant_SelectedIndexChanged |
| TC-SCP0085-010 | 이벤트 | 화면 열림 | btnItem_Id 를 누르고 품목을 고름 | 품목 1개 | txtItem_Id 에 고른 품목 값이 들어감 | BtnItem_Id_Click |
| TC-SCP0085-011 | 이벤트 | 조회 결과 1건 이상 | spdMain 셀을 더블클릭함 | 1행 | AS-IS 동작과 같음. 처리 내용 확인 필요 | SpdMain_CellDoubleClick, Ending Inventory Main |
| TC-SCP0085-012 | 이벤트 | 조회 결과 1건 이상, chkDetail 표시 상태 | chkDetail 을 체크함 | 체크 | M1~M13 QUANTITY, AMOUNT, AMOUNT_KRW 39개 표시. 체크 해제 시 39개 숨김 | ChkDetail_CheckedChanged, Ending Inventory Main |
| TC-SCP0085-013 | 조회 | RdoMonth 선택 | 조회조건 입력 뒤 FindButton 누름 | cboDivision 81, monthPicker 최근 월, clbPlant 1개 | SCP.SCP0085_GET_ENDING_INVENTORY 호출. SCP_ANL_MONTH_END_STOCK_R 기준 결과 표시 | Find_Data, SCP.SCP0085_GET_ENDING_INVENTORY, SCP0085_GET_ENDING_INVENTORY |
| TC-SCP0085-014 | 조회 | RdoDate 선택 | 조회조건 입력 뒤 FindButton 누름 | cboDivision 81, datePicker 최근 일자, clbPlant 1개 | SCP.SCP0085_GET_ENDING_INVENTORY_DAILY 호출. SCP_ANL_MONTH_END_STOCK_R_D 기준 결과 표시 | Find_Data, SCP.SCP0085_GET_ENDING_INVENTORY_DAILY, SCP0085_GET_ENDING_INVENTORY_DAILY |
| TC-SCP0085-015 | 조회 | 화면 열림 | txtItem_Id, clbItemType, cboProfit 값을 넣고 FindButton 누름 | Material 1개, Item Type 1개, Profit Center 1개 | GetCheckedListValue 4회 값이 SP 파라미터로 넘어감. 파라미터 순서 확인 필요 | Find_Data, SCP.SCP0085_GET_ENDING_INVENTORY |
| TC-SCP0085-016 | 조회 | 데이터 없는 조건 | FindButton 누름 | txtItem_Id 에 없는 품목 | 그리드 0행. SetSpreadColumn 재호출 안 함 | Find_Data, SCP.SCP0085_GET_ENDING_INVENTORY, Ending Inventory Main |
| TC-SCP0085-017 | 조회 | 일별 기준, 데이터 없는 일자 | FindButton 누름 | datePicker 데이터 없는 일자 | 그리드 0행, 오류 없음 | Find_Data, SCP.SCP0085_GET_ENDING_INVENTORY_DAILY |
| TC-SCP0085-018 | 조회 | SP 오류 상태(DB 연결 끊김) | FindButton 누름 | 정상 조건 | 오류 메시지 표시, 그리드 기존 값 처리 확인 필요. 화면 멈춤 없음 | Find_Data, SCP.SCP0085_GET_ENDING_INVENTORY |
| TC-SCP0085-019 | 조회 | SP 오류 상태 | 기준 라디오를 바꿈 | RdoDate | 오류 메시지 표시. 화면 멈춤 없음 | rdButton_Changed, SCP.SCP0085_GET_SEARCH_INFO |
| TC-SCP0085-020 | 그리드 | 월마감 기준 조회 결과 1건 이상 | 그리드 컬럼 헤더를 확인함 | 없음 | Div ~ Cell Conversion Quantity 고정 37개 표시. CELL_TYPE, CP_MATERIAL_GROUP, CP_MODEL, CP_PROCESS_GROUP, FLOW_ID, ITEM_TYPE_DETAIL, TARGET_CELL 숨김. _XLS 컬럼 숨김 | Ending Inventory Main, SetSpreadColumn |
| TC-SCP0085-021 | 그리드 | 월마감 기준 조회 | 컬럼을 확인함 | RdoMonth | VALUATION_TYPE 표시, YYYYMMDD 숨김 | Ending Inventory Main, rdButton_Changed |
| TC-SCP0085-022 | 그리드 | 일별 기준 조회 | 컬럼을 확인함 | RdoDate | YYYYMMDD 표시, VALUATION_TYPE 숨김 | Ending Inventory Main, rdButton_Changed |
| TC-SCP0085-023 | 그리드 | isHeaderViewDetail 값 확인됨 | 조회 뒤 컬럼을 확인함 | isHeaderViewDetail true, false | true 면 UNRESTRICTED_QTY, BLOCKED_STOCK, IN_TRANSIT 표시. false 면 숨김 | Ending Inventory Main |
| TC-SCP0085-024 | 그리드 | 조회 결과 1건 이상 | 엑셀 내보내기를 실행함 | 없음 | QUANTITY, AMOUNT, AMOUNT_KRW, UNIT_PRICE, UNIT_PRICE_KRW, CELL_CONVER_FACTOR, CELL_CONVER_QUANTITY 제외. _XLS 7개와 CELL_CF, CELL_CF_BOM, USE_CELL_CF_BOM 포함. Footer 값 포함 | Ending Inventory Main, SCP.SCP0085_GET_ENDING_INVENTORY |
| TC-SCP0085-025 | division | 화면 열림 | cboDivision 40 선택 뒤 FindButton 누름 | 40 | CELL_TYPE_GR 표시 | Ending Inventory Main, CboDivision_SelectedIndexChanged |
| TC-SCP0085-026 | division | 화면 열림 | cboDivision 81 선택 뒤 조회 | 81 | CELL_TYPE_GR 숨김 | Ending Inventory Main |
| TC-SCP0085-027 | division | 화면 열림 | cboDivision 81_HD 선택 뒤 조회 | 81_HD | CELL_TYPE_GR 숨김 | Ending Inventory Main |
| TC-SCP0085-028 | division | 화면 열림 | cboDivision 81_HG 선택 뒤 조회 | 81_HG | CELL_TYPE_GR 숨김 | Ending Inventory Main |
| TC-SCP0085-029 | division | 화면 열림 | cboDivision 81_HM 선택 뒤 조회 | 81_HM | CELL_TYPE_GR 숨김 | Ending Inventory Main |
| TC-SCP0085-030 | division | 화면 열림 | cboDivision 81_ST 선택 뒤 조회 | 81_ST | CELL_TYPE_GR 숨김 | Ending Inventory Main |
| TC-SCP0085-031 | division | 화면 열림 | cboDivision 81_UC 선택 뒤 조회 | 81_UC | CELL_TYPE_GR 숨김 | Ending Inventory Main |
| TC-SCP0085-032 | division | 화면 열림 | cboDivision 82 선택 뒤 조회 | 82 | CELL_TYPE_GR 숨김 | Ending Inventory Main |
| TC-SCP0085-033 | division | 화면 열림 | cboDivision EE 선택 뒤 조회 | EE | CELL_TYPE_GR 숨김 | Ending Inventory Main |
| TC-SCP0085-034 | division | 화면 열림 | cboDivision EE_HD 선택 뒤 조회 | EE_HD | CELL_TYPE_GR 숨김 | Ending Inventory Main |
| TC-SCP0085-035 | division | 화면 열림 | cboDivision EE_HG 선택 뒤 조회 | EE_HG | CELL_TYPE_GR 숨김 | Ending Inventory Main |
| TC-SCP0085-036 | division | 화면 열림 | cboDivision EE_HM 선택 뒤 조회 | EE_HM | CELL_TYPE_GR 숨김 | Ending Inventory Main |
| TC-SCP0085-037 | division | 화면 열림 | cboDivision EE_ST 선택 뒤 조회 | EE_ST | CELL_TYPE_GR 숨김 | Ending Inventory Main |
| TC-SCP0085-038 | division | 화면 열림 | cboDivision EE_UC 선택 뒤 조회 | EE_UC | CELL_TYPE_GR 숨김 | Ending Inventory Main |
| TC-SCP0085-039 | division | 화면 열림 | cboDivision 40, 81 을 같이 선택 뒤 조회 | 40, 81 | CELL_TYPE_GR 표시(div.Contains("40")). div 값 형식 확인 필요 | Ending Inventory Main, CboDivision_SelectedIndexChanged |
| TC-SCP0085-040 | 권한 | TB_FX_GroupMenuAuth 조회 권한 그룹 사용자 | 화면을 열고 FindButton 누름 | 정상 조건 | 조회 성공. 저장, 삭제 버튼 없음 | Form_Load, SCP.SCP0085_GET_ENDING_INVENTORY |
| TC-SCP0085-041 | 권한 | SCP0085 권한 없는 사용자 | 메뉴에서 화면을 열려고 함 | 없음 | 메뉴 미표시 또는 접근 차단. 그룹별 권한 값 확인 필요 | Form_Load |

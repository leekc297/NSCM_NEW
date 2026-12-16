# SCP0101 Inventory Trend 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0101-001 | 초기화 | SCP_ANL_LONG_TERM_STOCK 데이터 있음 | 메뉴에서 SCP0101 을 엶 | 없음 | `SCP.SCP0084_GET_MONTH_RANGE` 1회 호출. monthPicker 범위가 MIN_YYYYMM ~ MAX_YYYYMM 임. 기본값은 MAX_YYYYMM 기준 여부 확인 필요 | Form_Load, `SCP.SCP0084_GET_MONTH_RANGE`, SCP0084_GET_MONTH_RANGE |
| TC-SCP0101-002 | 초기화 | SCP0084_GET_MONTH_RANGE 결과 0행 | 메뉴에서 SCP0101 을 엶 | 없음 | 화면 오류 없이 열림. monthPicker 범위 미지정. AS-IS SetMonthRange Rows[0] 처리 확인 필요 | Form_Load, `SCP.SCP0084_GET_MONTH_RANGE` |
| TC-SCP0101-003 | 초기화 | 화면 열림 | usrConditionPanel1, usrLayoutControl2 안 컨트롤 라벨 확인 | 없음 | monthPicker "Month", cboDivision "Division", clbPlant "Plant", txtItem_Id "Material" 표시. chkDetail 미표시 (Visible false) | Form_Load |
| TC-SCP0101-004 | 조회 | 화면 열림 | monthPicker, cboDivision, clbPlant 값 지정 후 조회 클릭 | Month = MAX_YYYYMM, Division 81, Plant 1건 | `SCP.SCP0101_GET_INVENTORY_TREND` 1회 호출. spdMain 시트 Inventory Trend 에 결과 행 표시 | `SCP.SCP0101_GET_INVENTORY_TREND`, SCP0101_GET_INVENTORY_TREND, Inventory Trend |
| TC-SCP0101-005 | 조회 | 화면 열림 | cboDivision 2건, clbPlant 2건 선택 후 조회 클릭 | Division 81, 82 / Plant 2건 | 선택한 CODE 값이 SP 파라미터로 넘어감. 결과 DIVISION_ID 가 81, 82 안에 있음 | Find_Data:287, 288, `SCP.SCP0101_GET_INVENTORY_TREND` |
| TC-SCP0101-006 | 조회 | 화면 열림 | txtItem_Id 에 Material 입력 후 조회 클릭 | Material 1건 | 결과 ITEM_ID 가 입력값과 같음. txtItem_Id 파라미터 연결 확인 필요 | `SCP.SCP0101_GET_INVENTORY_TREND`, SCP0101_GET_INVENTORY_TREND |
| TC-SCP0101-007 | 조회 | 결과 없는 조건 준비 | 데이터 없는 Plant 선택 후 조회 클릭 | Plant 데이터 0건 | spdMain 0행. 컬럼 헤더 2행 유지. 메시지 문구 확인 필요 | `SCP.SCP0101_GET_INVENTORY_TREND`, Inventory Trend |
| TC-SCP0101-008 | 조회 | SP 오류 응답 상태 (테스트 DB 에서 SP 실패 유도) | 조회 클릭 | 정상 조건 | 오류 메시지 표시. spdMain 이전 데이터 처리 방식 확인 필요 | `SCP.SCP0101_GET_INVENTORY_TREND`, SCP0101_GET_INVENTORY_TREND |
| TC-SCP0101-009 | 조회 | 조회 1회 실행 | SCM_SYS_LOG_BATCH 최신 행 조회 | 없음 | 조회 SP 내부 PR_SCM_SYS_LOG_BATCH 호출로 1행 추가됨 | SCP0101_GET_INVENTORY_TREND, PR_SCM_SYS_LOG_BATCH |
| TC-SCP0101-010 | 그리드 | TC-SCP0101-004 완료 | spdMain 헤더 1행 확인 | Month = MAX_YYYYMM | QTY_MONTH1~5 헤더가 month1~month5, QTY_MONTH_FOCUS 헤더가 monthFocus 값. QTY_MONTH_FOCUS 글자색, 글꼴 강조 | SetSpreadHeader:365~382, Inventory Trend |
| TC-SCP0101-011 | 그리드 | TC-SCP0101-004 완료 | spdMain 헤더 0행 확인 | 없음 | LONG_TERM_STOCK_AMOUNT 0행 "Amount KRW". INV_STATUS_AVAILABLE, INV_STATUS_HOLDING, INV_STATUS_QT, INV_STATUS_BLOCKED 0행 "{monthFocus} Inventory Status" | SetSpreadHeader:385, 394, Inventory Trend |
| TC-SCP0101-012 | 그리드 | TC-SCP0101-004 완료, chkDetail 미체크 | spdMain 표시 컬럼 확인 | 없음 | 필수 20개(YYYYMM ~ INV_STATUS_HOLDING) 표시. 메타 숨김 6개(AMOUNT_KRW, AMOUNT_XLS, CHK_QTY, LONG_TERM_STOCK_AMOUNT_XLS, UNIT_PRICE_KRW_XLS, UNIT_PRICE_XLS) 미표시 | Inventory Trend, SCM_MST_SHEET_COLUMNS |
| TC-SCP0101-013 | 이벤트 | TC-SCP0101-004 완료 | chkDetail 을 체크로 바꿈 (To-Be 노출 시) | Checked = true | 상세 22개(ITEM_NAME ~ PACK_GROUP) 표시. INV_STATUS_HOLD 대상 확인 필요 | ChkDetail_CheckedChanged, SetLayout:425~448, Inventory Trend |
| TC-SCP0101-014 | 이벤트 | TC-SCP0101-013 완료 | chkDetail 체크 해제 | Checked = false | 상세 22개 미표시 | ChkDetail_CheckedChanged, SetLayout:425~448 |
| TC-SCP0101-015 | 이벤트 | 화면 열림 | cboDivision 선택 변경 | Division 81 → EE | CboDivision_SelectedIndexChanged 실행. clbPlant 목록 변경 여부 확인 필요 | CboDivision_SelectedIndexChanged |
| TC-SCP0101-016 | 이벤트 | 화면 열림 | btnColumn 클릭 | 없음 | BtnColumn_Click 실행. 처리 결과 확인 필요 | BtnColumn_Click |
| TC-SCP0101-017 | 이벤트 | 화면 열림 | btnItem_Id 클릭 후 Material 값 선택 | Material 1건 | txtItem_Id 에 선택값 반영 | BtnItem_Id_Click:987 |
| TC-SCP0101-018 | 이벤트 | 화면 열림 | monthPicker 값 변경 | MAX_YYYYMM → MIN_YYYYMM | MonthPicker_ValueChanged 실행. 범위 밖 월 선택 불가. 처리 결과 확인 필요 | MonthPicker_ValueChanged |
| TC-SCP0101-019 | 이벤트 | TC-SCP0101-004 완료 | 엑셀 버튼 클릭 | 없음 | 엑셀 파일 생성. 숨김 컬럼 제외, 수식 없이 값만 기록, Footer 행 포함. `SCP.PR_SCM_SYS_LOG_BATCH` 1회 호출, SCM_SYS_LOG_BATCH 1행 추가 | ExportExcelData, `SCP.PR_SCM_SYS_LOG_BATCH`, PR_SCM_SYS_LOG_BATCH, Inventory Trend |
| TC-SCP0101-020 | 이벤트 | TC-SCP0101-004 완료, 로그 SP 오류 응답 상태 | 엑셀 버튼 클릭 | 없음 | 오류 메시지 표시. 엑셀 파일 생성 여부 확인 필요 | `SCP.PR_SCM_SYS_LOG_BATCH`, PR_SCM_SYS_LOG_BATCH |
| TC-SCP0101-021 | division | 화면 열림 | Division 40, 81, EE 로 각각 조회 | Division 40 / 81 / EE | 3회 표시 컬럼 구성 같음 (표시 42개 중 chkDetail 전환 22개) | `SCP.SCP0101_GET_INVENTORY_TREND`, Inventory Trend |
| TC-SCP0101-022 | 권한 | TB_FX_GroupMenuAuth 4행 중 조회 권한 그룹 사용자 | 로그인 후 SCP0101 열고 조회 | 정상 조건 | 조회 성공. 권한 없는 그룹 동작은 권한 값 확인 후 확정 | `SCP.SCP0101_GET_INVENTORY_TREND`, TB_FX_GroupMenuAuth |

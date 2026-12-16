# SCP0130 단위테스트

- 기대결과에 "AS-IS 대조"로 적은 행은 AS-IS 본문이 미추출된 항목임. AS-IS 화면 실행 결과와 비교해 판정함.
- 시험 데이터 값(ITEM_ID, Plan Group 코드)은 확인 필요.

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0130-001 | 초기화 | 로그인 완료 | SCP0130 화면 열기 | 없음 | cboValid 목록에 YesOrNo 공통코드 표시됨 | Form_Load, biz:CommonData.YesOrNo |
| TC-SCP0130-002 | 초기화 | 로그인 완료 | 화면 열기 뒤 spdMain 활성 탭 확인 | 없음 | Virtual BOM 탭 활성, 헤더 14개 표시됨 | Form_Load, Virtual Bom |
| TC-SCP0130-003 | 이벤트 | 화면 열림 | spdMain 탭을 Scheduled Reciept Information 으로 전환 | 없음 | SCP.SCP0130_GET_SEARCH_INFO 1회 호출됨. 조회조건 목록 갱신됨 | SpdMain_ActiveSheetChanged, SCP.SCP0130_GET_SEARCH_INFO, SCP0130_GET_SEARCH_INFO, Scheduled Reciept Information |
| TC-SCP0130-004 | 이벤트 | Scheduled Reciept Information 탭 활성 | spdMain 탭을 Virtual BOM 으로 전환 | 없음 | btnItemId 표시값, clbChildMaterial 라벨("Child Material" 또는 "Material")이 AS-IS 와 같음 | SpdMain_ActiveSheetChanged, Virtual Bom |
| TC-SCP0130-005 | 이벤트 | 화면 열림 | spdMain 탭 전환 직전 동작 확인 | 없음 | 전환 전 처리 결과 AS-IS 대조 | spdSub_ActiveSheetChanging |
| TC-SCP0130-006 | 이벤트 | 화면 열림 | cboDivision 값 변경 | cboDivision = 81 | clbPlanGroup, clbSite 목록 변화 AS-IS 대조 | ClbDivision_SelectedIndexChanged |
| TC-SCP0130-007 | 이벤트 | cboDivision 선택됨 | clbPlanGroup 항목 체크 변경 | Plan Group 1건 | clbSite 목록 변화 AS-IS 대조 | CboPlanGroup_SelectedIndexChanged |
| TC-SCP0130-008 | 이벤트 | Virtual BOM 탭 활성, btnItemId 표시 | btnItemId 클릭 | 없음 | txtItemId 에 itemId 값 입력됨 | btnItemId_Click |
| TC-SCP0130-009 | 이벤트 | 화면 열림 | datePicker 날짜 변경 | From Date = 2026-12-01 | 변경 뒤 처리 AS-IS 대조 | DatePicker_ValueChanged |
| TC-SCP0130-010 | 조회 | Virtual BOM 탭 활성 | cboDivision, clbPlanGroup, clbSite 선택 뒤 조회 버튼 클릭 | cboDivision = 81, 시험 Plan Group 1건 | SCP.SCP0130_GET_VIRTUAL_BOM 호출됨. 결과 행 수 SP 직접 실행 결과와 같음 | FindButton, SCP.SCP0130_GET_VIRTUAL_BOM, SCP0130_GET_VIRTUAL_BOM, Virtual Bom |
| TC-SCP0130-011 | 조회 | Scheduled Reciept Information 탭 활성 | 조회조건 입력 뒤 조회 버튼 클릭 | cboDivision = 81 | SCP.SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION 호출됨. 결과 행 수 SP 직접 실행 결과와 같음 | FindButton, SCP.SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION, SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION, Scheduled Reciept Information |
| TC-SCP0130-012 | 조회 | Virtual BOM 탭 활성 | txtItemId 에 없는 품목 입력 뒤 조회 | txtItemId = ZZZZ_NOT_EXIST | grid 0행, 오류 없음 | SCP.SCP0130_GET_VIRTUAL_BOM |
| TC-SCP0130-013 | 조회 | Scheduled Reciept Information 탭 활성 | 결과 없는 조건으로 조회 | clbChildMaterial 에서 SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION 에 없는 품목 1건 | grid 0행, 오류 없음 | SCP.SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION |
| TC-SCP0130-014 | 조회 | 조회 API 오류 응답 설정 | 조회 버튼 클릭 | 없음 | 오류 메시지 표시, grid 기존 행 처리 AS-IS 대조 | SCP.SCP0130_GET_VIRTUAL_BOM |
| TC-SCP0130-015 | 조회 | 화면 열림 | cboDivision 미선택 뒤 조회 버튼 클릭 | cboDivision = 빈값 | 필수 검증 결과 AS-IS 대조 (메시지 원문 확인 필요) | FindButton, SCP.SCP0130_GET_VIRTUAL_BOM |
| TC-SCP0130-016 | 저장 | Virtual BOM 탭 조회 완료 | 행 추가, 필수 컬럼 7개 입력 뒤 저장 | DIVISION_ID 81, TO_EXPC_QTY 1, TO_YYYYMMDD 20261231 | SCP_OPMZ_VIRTUAL_BOM 1행 추가됨. SCM_SYS_LOG_BATCH 기록됨. 재조회 결과에 행 표시됨 | SaveButton, SCP.SCP0130_SVAE_VIRTUAL_BOM, SCP0130_SVAE_VIRTUAL_BOM, Virtual Bom |
| TC-SCP0130-017 | 저장 | Virtual BOM 탭 조회 완료 | 기존 행 TO_EXPC_QTY 수정 뒤 저장 | TO_EXPC_QTY 2 | SCP_OPMZ_VIRTUAL_BOM 해당 행 값 2로 바뀜 | SCP.SCP0130_SVAE_VIRTUAL_BOM |
| TC-SCP0130-018 | 저장 | Virtual BOM 탭 조회 완료 | 기존 행 삭제 표시 뒤 저장 | 삭제 1행 | SCP_OPMZ_VIRTUAL_BOM 해당 행 삭제됨 (삭제 표시 방식 확인 필요) | SCP.SCP0130_SVAE_VIRTUAL_BOM |
| TC-SCP0130-019 | 저장 | Scheduled Reciept Information 탭 조회 완료 | 행 추가, 필수 컬럼 6개 입력 뒤 저장 | DIVISION_ID 81, TO_EXPC_QTY 10, TO_YYYYMMDD 20261231 | SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION 1행 추가됨. 재조회 결과에 행 표시됨 | SaveButton, SCP.SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION, SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION, Scheduled Reciept Information |
| TC-SCP0130-020 | 저장 | Scheduled Reciept Information 탭 조회 완료 | 기존 행 수정, 1행 삭제 뒤 저장 | TO_EXPC_QTY 20, 삭제 1행 | 수정 행 UPDATE, 삭제 행 DELETE 반영됨 | SCP.SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION |
| TC-SCP0130-021 | 저장 | Virtual BOM 탭 행 추가 | TO_EXPC_QTY 빈값으로 저장 | TO_EXPC_QTY = 빈값 | 필수 검증 결과 AS-IS 대조 | SCP.SCP0130_SVAE_VIRTUAL_BOM, Virtual Bom |
| TC-SCP0130-022 | 저장 | 저장 API 오류 응답 설정 | Scheduled Reciept Information 탭에서 저장 | 수정 1행 | 오류 메시지 표시, SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION 변경 여부 AS-IS 대조 | SCP.SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION |
| TC-SCP0130-023 | 저장 | Virtual BOM 탭 수정 1행 | 저장 뒤 호출 순서 확인 | 수정 1행 | 저장 SP 호출 뒤 조회 SP 재호출됨. 호출 SP 개수 AS-IS 대조 | SaveButton, SCP.SCP0130_SVAE_VIRTUAL_BOM, SCP.SCP0130_GET_VIRTUAL_BOM |
| TC-SCP0130-024 | 그리드 | Virtual BOM 탭 활성 | spdMain 헤더 확인 | 없음 | 헤더 14개: Division*, Plan Group*, Plant Site*, Parent Item*, Child Item*, Consume Qty*, Valid To*, Valid, Description, PRE_KEY_VALUES, Create By, Creation Date, Last Update By, Last Update Date | Virtual Bom |
| TC-SCP0130-025 | 그리드 | Scheduled Reciept Information 탭 활성 | spdMain 헤더 확인 | 없음 | 헤더 13개: Division*, Plan Group*, Plant Site*, Item*, Qty*, Arrival Date*, Valid, Description, PRE_KEY_VALUES, Create By, Creation Date, Last Update By, Last Update Date | Scheduled Reciept Information |
| TC-SCP0130-026 | 이벤트 | Virtual BOM 탭 조회 완료 | Plan Group 셀에 Plan Group 이름 붙여넣기 | dtPlanGroup NAME 1건 | 셀 값이 같은 행 CODE 로 바뀜 | SpdMain_ClipboardPasted |
| TC-SCP0130-027 | 이벤트 | Virtual BOM 탭 조회 완료 | Plan Group 셀에 없는 이름 붙여넣기 | NAME = NOT_EXIST | 처리 결과 AS-IS 대조 | SpdMain_ClipboardPasted |
| TC-SCP0130-028 | 이벤트 | 조회 결과 30행 이상 | spdMain 세로 스크롤 | 없음 | 스크롤 뒤 처리 AS-IS 대조 | SpdMain_TopChange |
| TC-SCP0130-029 | 이벤트 | 조회 결과 1행 이상 | spdMain 셀 클릭 | 1행 DIVISION_ID 셀 | 클릭 뒤 처리 AS-IS 대조 | spdMain_CellClick |
| TC-SCP0130-030 | 이벤트 | 조회 결과 1행 이상 | spdMain 셀 더블클릭 | 1행 ITEM_ID_CHILD 셀 | 더블클릭 뒤 처리 AS-IS 대조 | SpdMain_CellDoubleClick |
| TC-SCP0130-031 | division | division 14개 계정 준비 | division 별로 화면 열고 탭 2개 헤더 수 확인 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 14개 division 에서 Virtual Bom 14컬럼, Scheduled Reciept Information 13컬럼 | Virtual Bom, Scheduled Reciept Information |
| TC-SCP0130-032 | 권한 | TB_FX_GroupMenuAuth 3행 권한 값 확인 | 그룹별 로그인 뒤 조회, 저장 버튼 활성 확인 | 권한 그룹 3개 | 버튼 활성 상태가 TB_FX_GroupMenuAuth C/R/U/D 값과 같음 | SCP.SCP0130_SVAE_VIRTUAL_BOM, SCP.SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION |

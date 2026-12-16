# SCP0132 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0132-001 | 초기화 | 메뉴 권한 있음 | 화면을 엶 | 없음 | cboValid 에 YesOrNo 목록(CODE, NAME) 표시됨 | Form_Load, biz:CommonData.YesOrNo |
| TC-SCP0132-002 | 초기화 | 화면 열림 | pnlCondition, usrLayoutControl2 영역 확인 | 없음 | 조회조건 라벨 Division*, Model, Period*, Model Group, Valid, Stage, Plan Group, From Site, To Site 표시됨 | Form_Load |
| TC-SCP0132-003 | 초기화 | 화면 열림 | 조회조건 목록 컨트롤 cboDivision, clbModelGroup, clbStage, clbPlanGroup, clbFromSite, clbToSite 펼침 | 없음 | 목록 값 AS-IS 와 일치함. 호출 시점은 AS-IS 실측으로 확정 | SCP.SCP0132_GET_SEARCH_INFO, SCP0132_GET_SEARCH_INFO |
| TC-SCP0132-004 | division | 화면 열림 | cboDivision 값 변경 | Division 81 → 82 | 목록 컨트롤 갱신 범위 AS-IS 와 일치함. 처리 내용 확인 필요 | ClbDivision_SelectedIndexChanged |
| TC-SCP0132-005 | 이벤트 | 화면 열림 | btnItemId 클릭 후 값 선택 | Item 1건 | txtItemId 에 선택 값 들어감 | btnItemId_Click |
| TC-SCP0132-006 | 조회 | 저장 데이터 있음 | cboDivision, dCalendar 입력 후 FindButton 클릭 | Division 81, Period 당월 1일~말일 | spdMain 에 결과 행 표시됨. 행 수 AS-IS 와 일치함 | FindData_Main, SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY, SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY |
| TC-SCP0132-007 | 조회 | 저장 데이터 있음 | clbPlanGroup, clbFromSite, clbToSite, clbModelGroup, clbStage 다중 선택 후 FindButton 클릭 | 목록별 2건 선택 | 선택 CODE 조건 결과만 표시됨. 행 수 AS-IS 와 일치함 | SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY |
| TC-SCP0132-008 | 조회 | 저장 데이터 있음 | cboValid, txtItemId 입력 후 FindButton 클릭 | Valid Y, Model 1건 | 조건 일치 행만 표시됨 | SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY |
| TC-SCP0132-009 | 조회 | 조건 일치 데이터 0건 | FindButton 클릭 | 존재하지 않는 Model 값 | spdMain 0행 표시됨. 메시지 원문 AS-IS 와 일치함 | SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY |
| TC-SCP0132-010 | 조회 | 화면 열림 | cboDivision 미선택 상태로 FindButton 클릭 | Division 빈 값 | AS-IS 실측 동작과 일치함. 기대결과 확인 필요 | FindData_Main, SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY |
| TC-SCP0132-011 | 그리드 | 조회 완료 | spdMain_Sheet1 헤더 확인 | Division 81 | 시트 CONSTRAINT OF SHIPMENT QTY 에 23컬럼(CREATED_BY ~ VALUE_DESCRIPTION) 헤더 원문대로 표시됨 | CONSTRAINT OF SHIPMENT QTY |
| TC-SCP0132-012 | division | 조회 완료 | Division 바꿔가며 조회 후 컬럼 수 확인 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 14개 Division 각각 23컬럼 표시됨 | CONSTRAINT OF SHIPMENT QTY |
| TC-SCP0132-013 | 저장 | 조회 완료 | spdMain 신규 행 추가 후 필수 컬럼 입력, SaveButton 클릭 | DIVISION_ID, FROM_STE_ID, TO_STE_ID, ITEM_ID, MDL_GR_NM, OPMZ_PLAN_GR_ID, STAGE, FROM_YYYYMMDD, TO_YYYYMMDD, SIPM_MIN_QYT, SIPM_MAX_QTY, VALID_YN 값 | SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY 1건 INSERT, SCM_SYS_LOG_BATCH 기록, 재조회 뒤 행 표시됨 | SaveData, SCP.SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY, SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY |
| TC-SCP0132-014 | 저장 | 조회 완료 | 기존 행 SIPM_MAX_QTY 수정 후 SaveButton 클릭 | SIPM_MAX_QTY 값 변경 | 해당 행 UPDATE, 재조회 뒤 변경 값 표시됨 | SCP.SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY, SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY |
| TC-SCP0132-015 | 저장 | 조회 완료 | 기존 행 삭제 후 SaveButton 클릭 | 1행 | 해당 행 DELETE, 재조회 뒤 행 없음 | SCP.SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY |
| TC-SCP0132-016 | 저장 | 조회 완료 | 필수 컬럼 빈 값으로 SaveButton 클릭 | FROM_STE_ID 빈 값 | 저장 오류 응답, 메시지 원문 AS-IS 와 일치함. 데이터 변경 없음 | SCP.SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY |
| TC-SCP0132-017 | 이벤트 | 조회 완료 | spdMain Plan Group 셀에 이름 붙여넣기 | dtPlanGroup NAME 1건 | 셀 값이 해당 CODE 로 바뀜 | SpdMain_ClipboardPasted |
| TC-SCP0132-018 | 이벤트 | 조회 완료 | spdMain 에 dtPlanGroup 에 없는 이름 붙여넣기 | 없는 NAME | AS-IS 실측 동작과 일치함. 기대결과 확인 필요 | SpdMain_ClipboardPasted |
| TC-SCP0132-019 | 이벤트 | 조회 결과 50행 이상 | spdMain 세로 스크롤 | 스크롤 이동 | AS-IS 실측 동작과 일치함. 처리 내용 확인 필요 | SpdMain_TopChange |
| TC-SCP0132-020 | 이벤트 | 조회 완료 | spdMain 셀 1회 클릭 | 1행 셀 | AS-IS 실측 동작과 일치함. 처리 내용 확인 필요 | spdMain_CellClick |
| TC-SCP0132-021 | 이벤트 | 조회 완료 | spdMain 셀 더블클릭 | 1행 셀 | AS-IS 실측 동작과 일치함. 처리 내용 확인 필요 | SpdMain_CellDoubleClick |
| TC-SCP0132-022 | 이벤트 | 조회 완료 | spdMain 셀 값 입력 | SIPM_MIN_QYT 값 입력 | AS-IS 실측 동작과 일치함. 처리 내용 확인 필요 | SpdMain_EditChange |
| TC-SCP0132-023 | 이벤트 | 조회 완료 | spdMain 셀 선택 후 키 입력 | Delete, Ctrl+C, Ctrl+V | AS-IS 실측 동작과 일치함. 처리 키 확인 필요 | SpdMain_KeyDown |
| TC-SCP0132-024 | 권한 | TB_FX_GroupMenuAuth 3행 그룹 계정 | 그룹별 로그인 후 FindButton, SaveButton 사용 | 그룹 3개 | 그룹별 C/R/U/D 값대로 버튼 사용 가능 여부 일치함. 권한 값 확인 필요 | SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY, SCP.SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY |

- 미확인 기대결과 8건(TC-004, 010, 018, 019, 020, 021, 022, 023)은 AS-IS 실측 뒤 확정함.
- 주석 처리 호출 0건. 해당 TC 없음.

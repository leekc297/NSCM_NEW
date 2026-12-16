# SCP0097 SCP BOM(Elec) 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0097-001 | 초기화 | SCP0097 메뉴 권한 있음 | 화면 열기 | 없음 | Form_Load 실행됨. spdMain 에 시트 SCP BOM Elec 1개 생성됨. 처리 내용은 AS-IS 확인 필요 | Form_Load, CreateSpread:176 |
| TC-SCP0097-002 | 초기화 | 화면 열림 | OnShown 뒤 사용자 정보 확인 | 로그인 사용자 | NowGroupID, USER_ID 값을 읽음 | OnShown:585 |
| TC-SCP0097-003 | 그리드 | 화면 열림 | spdMain_Sheet1 헤더 확인 | 없음 | 시트 SCP BOM Elec 헤더 1행, 13컬럼 (CHILD_ITEM_ID, CHILD_ITEM_NAME, CREATED_BY, CREATION_DATE, DIVISION_ID, ELECTRODE_TYPE, LAST_UPDATE_DATE, LAST_UPDATED_BY, PARENT_ITEM_ID, PARENT_ITEM_NAME, SCP_YN, STOCK_SUM, USAGE) 표시함 | SCP BOM Elec, SetSpreadInit:197 SetSheetHeaderColumn |
| TC-SCP0097-004 | 그리드 | 화면 열림 | spdMain 헤더 스타일 확인 | 없음 | 헤더 HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red 적용됨 | SCP BOM Elec, Designer.cs:325~328 |
| TC-SCP0097-005 | division | division 40 사용자 | cboDivision 에서 40 선택 후 조회 | Division 40 | 시트 SCP BOM Elec 13컬럼 표시함 | SCP BOM Elec, SCM_MST_SHEET_COLUMNS |
| TC-SCP0097-006 | division | division 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 사용자 | cboDivision 에서 division 별로 선택 후 조회 | 7개 division | division 7개 모두 13컬럼 표시, 컬럼 구성 TC-SCP0097-005 와 같음 | SCP BOM Elec, SCM_MST_SHEET_COLUMNS |
| TC-SCP0097-007 | division | EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 사용자 | cboDivision 에서 division 별로 선택 후 조회 | 6개 division | division 6개 13컬럼 표시, 컬럼 구성 TC-SCP0097-005 와 같음 | SCP BOM Elec, SCM_MST_SHEET_COLUMNS |
| TC-SCP0097-008 | 조회 | SCP_MST_BOM_ELEC 에 대상 행 있음 | cboDivision 선택, txtParentID 입력, 조회 버튼 | Division, Parent Item 1건 | spdMain 에 조회 결과 표시함. 건수 AS-IS 와 같음 | SCP.SCP0097_GET_SCP_BOM_ELEC, SCP0097_GET_SCP_BOM_ELEC, FindData_Main:307 |
| TC-SCP0097-009 | 조회 | 대상 행 있음 | txtParentID, txtChildID 에 여러 줄 입력 후 조회 버튼 | Parent Item 2건, Child Item 2건 | 입력 품목 건수만큼 나눠 조회함. 구분자 확인 필요 | SCP.SCP0097_GET_SCP_BOM_ELEC, SCP0097_GET_SCP_BOM_ELEC (STRING_SPLIT) |
| TC-SCP0097-010 | 조회 | 대상 행 없음 | 없는 품목으로 조회 버튼 | Parent Item 미존재 코드 | spdMain 0행 표시. 메시지 확인 필요 | SCP.SCP0097_GET_SCP_BOM_ELEC, SCP0097_GET_SCP_BOM_ELEC |
| TC-SCP0097-011 | 조회 | 화면 열림 | cboDivision 비우고 조회 버튼 | Division 없음 | 필수 검증 동작 AS-IS 확인 필요 | SCP.SCP0097_GET_SCP_BOM_ELEC, FindData_Main |
| TC-SCP0097-012 | 조회 | SP 오류 상황 준비 | 조회 버튼 | 오류 발생 조건 | 오류 메시지 표시, Grid 기존 값 처리 확인 필요 | SCP.SCP0097_GET_SCP_BOM_ELEC, SCP0097_GET_SCP_BOM_ELEC |
| TC-SCP0097-013 | 조회 | 화면 열림 | 조회 버튼 후 활성 시트 확인 | 없음 | 조회 전 ChangeSheet(SpdSheet.shtMain) 실행, 활성 시트 SCP BOM Elec | SCP BOM Elec, FindData_Main:292 |
| TC-SCP0097-014 | 저장 | 조회 결과 있음 | spdMain 셀 값 수정, 저장 버튼 | USAGE 값 변경 1행 | SCP_MST_BOM_ELEC 에 MERGE 반영. ERR_MESSAGE 오류 없음 | SCP.SCP0097_SAVE_SCP_BOM_ELEC, SCP0097_SAVE_SCP_BOM_ELEC, SaveData_Main:401 |
| TC-SCP0097-015 | 저장 | 조회 결과 있음 | spdMain 신규 행 입력, 저장 버튼 | PARENT_ITEM_ID, CHILD_ITEM_ID 신규 조합 1행 | SCP_MST_BOM_ELEC 에 행 추가됨. 행 추가 방식 확인 필요 | SCP.SCP0097_SAVE_SCP_BOM_ELEC, SCP0097_SAVE_SCP_BOM_ELEC (MERGE) |
| TC-SCP0097-016 | 저장 | 저장 SP 가 ERR_MESSAGE 를 돌려주는 데이터 준비 | 저장 버튼 | 오류 발생 행 | dtErr.Rows[0]["ERR_MESSAGE"] 값 표시. 재조회 실행 여부 확인 필요 | SCP.SCP0097_SAVE_SCP_BOM_ELEC, SaveData_Main:427 |
| TC-SCP0097-017 | 저장 | TC-SCP0097-014 저장 성공 | 저장 뒤 Grid 확인 | 없음 | FindData_Main 재조회, 수정 값 표시함 | SCP.SCP0097_GET_SCP_BOM_ELEC, SCP0097_GET_SCP_BOM_ELEC, SaveButton > SaveData_Main > FindData_Main |
| TC-SCP0097-018 | 저장 | TC-SCP0097-014 저장 성공 | SCM_SYS_LOG_BATCH 조회 | 없음 | 저장 실행 로그 1건 이상 기록됨 | SCP0097_SAVE_SCP_BOM_ELEC, PR_SCM_SYS_LOG_BATCH |
| TC-SCP0097-019 | 저장 | 변경 행 없음 | 조회 뒤 수정 없이 저장 버튼 | 없음 | 동작, 메시지 AS-IS 확인 필요 | SCP.SCP0097_SAVE_SCP_BOM_ELEC, SaveData_Main |
| TC-SCP0097-020 | 이벤트 | 화면 열림 | cboDivision 값 변경 | Division 40 → EE | ClbDivision_SelectedIndexChanged 실행. 처리 결과 AS-IS 확인 필요 | ClbDivision_SelectedIndexChanged |
| TC-SCP0097-021 | 이벤트 | 조회 결과 있음 | spdMain 셀 편집 시작 후 값 입력 | ELECTRODE_TYPE 값 | SpdMain_EditChange 실행. 처리 결과 AS-IS 확인 필요 | SpdMain_EditChange |
| TC-SCP0097-022 | 이벤트 | 조회 결과 있음 | spdMain 셀 값 수정 뒤 셀 이동 | SCP_YN 값 | dsdmMain Changed 로 SpdMain_Changed 실행. 변경 행 표시 AS-IS 확인 필요 | SpdMain_Changed |
| TC-SCP0097-023 | 이벤트 | 조회 결과 있음 | spdMain 셀 클릭 | 1행 PARENT_ITEM_ID | SpdMain_CellClick 실행. 처리 결과 AS-IS 확인 필요 | SpdMain_CellClick |
| TC-SCP0097-024 | 이벤트 | 조회 결과 있음 | spdMain 셀 더블클릭 | 1행 CHILD_ITEM_ID | SpdMain_CellDoubleClick 실행. 처리 결과 AS-IS 확인 필요 | SpdMain_CellDoubleClick |
| TC-SCP0097-025 | 이벤트 | 조회 결과가 화면 행 수보다 많음 | spdMain 세로 스크롤 | 없음 | SpdMain_TopChange 실행. 처리 결과 AS-IS 확인 필요 | SpdMain_TopChange |
| TC-SCP0097-026 | 이벤트 | 조회 결과 있음 | 엑셀 2행 복사 후 spdMain 에 붙여넣기 | 2행 x USAGE | SpdMain_ClipboardPasted 실행. 붙여넣은 행 처리 AS-IS 확인 필요 | SpdMain_ClipboardPasted |
| TC-SCP0097-027 | 이벤트 | 화면 열림 | spdMain 활성 시트 전환 발생 | 시트명 "SCP BOM Elec" | SpdMain_ActiveSheetChanged 실행, ChangeSheet, ChangeActiveSheet(SpdSheet.shtMain) 호출함 | SpdMain_ActiveSheetChanged, SCP BOM Elec |
| TC-SCP0097-028 | 이벤트 | spdMain 활성 시트 인덱스 0 | 편집 버튼 | 없음 | GetSheetInfo, GetCheckedListValue 호출. 이후 동작 AS-IS 확인 필요 | EditButton:250~253, SCP BOM Elec |
| TC-SCP0097-029 | 권한 | TB_FX_GroupMenuAuth 그룹 4행 준비 | 그룹별 사용자로 화면 열기, 조회 버튼, 저장 버튼 | 그룹 4개 | 그룹별 조회, 저장 가능 여부가 TB_FX_GroupMenuAuth 값과 같음. 값 확인 필요 | SCP.SCP0097_GET_SCP_BOM_ELEC, SCP.SCP0097_SAVE_SCP_BOM_ELEC, OnShown:585 |

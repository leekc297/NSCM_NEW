# SCP0027 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0027-001 | 초기화 | 메뉴 권한 있는 사용자 로그인 | SCP0027 화면 열기 | 없음 | Form_Load 실행, cboValid 에 YesOrNo 목록 표시 | Form_Load, `biz:CommonData.YesOrNo` |
| TC-SCP0027-002 | 초기화 | TC-001 상태 | 화면 열기 뒤 공통코드 호출 로그 확인 | code=LookupCommon | LookupCommon 결과 수신, 오류 없음 | Form_Load, `biz:CommonData.CommonDataList` [code=LookupCommon], UP_FX_GetCommonDataList |
| TC-SCP0027-003 | 초기화 | TC-001 상태 | 화면 열기 뒤 PERIOD_ 공통코드 호출 확인 | code=PERIOD_{p:value}, 값 없으면 PERIOD_DEFAULT | PERIOD_ 또는 PERIOD_DEFAULT 결과 수신. 반영 대상 확인 필요 | Form_Load, SetChangedPeriod:528, `biz:CommonData.CommonDataList` [code=PERIOD_ \|\| PERIOD_DEFAULT] |
| TC-SCP0027-004 | 초기화 | TC-001 상태 | usrConditionPanel1, usrLayoutControl2, spdMain 배치 확인 | 없음 | usrConditionPanel1 상단 48, spdMain 하단 526 표시. usrLayoutControl1 표시 여부 기록 | Form_Load, Designer.cs Dock |
| TC-SCP0027-005 | 조회 | 조회 대상 데이터 있음 | clbDivision, clbPlantSite, cboOperationGroup 선택, txtItemId 입력, cboValid 선택 뒤 FindButton 클릭 | Division 81, Valid Y, 나머지 데이터 기준 | spdMain 시트 Main 에 결과 표시 | FindDataMain:500, `SCP.SCP0027_GET_ProjectRoute_Electrode`, SCP0027_GET_PROJECTROUTE_ELECTRODE, Main |
| TC-SCP0027-006 | 조회 | 조회 조건에 맞는 데이터 없음 | 없는 Model 을 txtItemId 에 입력하고 FindButton 클릭 | txtItemId 존재하지 않는 값 | spdMain 0행, 오류 없음 | `SCP.SCP0027_GET_ProjectRoute_Electrode`, SCP0027_GET_PROJECTROUTE_ELECTRODE, Main |
| TC-SCP0027-007 | 조회 | DB 연결 끊김 또는 SP 오류 상태 | FindButton 클릭 | 정상 조건 | 오류 응답 표시, spdMain 이전 상태 유지. 메시지 원문 확인 필요 | `SCP.SCP0027_GET_ProjectRoute_Electrode` |
| TC-SCP0027-008 | 조회 | 조회 결과 있음 | FindButton 클릭 중 셀 변경 처리 실행 여부 확인 | 없음 | 조회 중 spdMain_Change 미실행, 조회 뒤 재연결 | spdMain_Change, BeforeFindData:349, AfterFindData:379 |
| TC-SCP0027-009 | 그리드 | TC-005 상태 | spdMain 헤더 확인 | 없음 | 표시 14개: Division*, Plant Site*, Model*, Nick Name, Operation Group, Priority*, FROM*, TO*, Valid*, Tact Time Flag, Created By, Creation Date, Last Updated By, Last Update Date | Main, SCM_MST_SHEET_COLUMNS |
| TC-SCP0027-010 | 그리드 | TC-005 상태 | spdMain 숨김 컬럼 확인 | 없음 | 숨김 16개: ACTION_FLAG_DIV, IS_PASS_N1~IS_PASS_N7, OPERATION_GROUP, ORG_FROM_YYYYMMDD, ORG_TO_YYYYMMDD, ORG_VALID_YN, PLANT_SITE_ID_B, PRIORITY_SEQ, PROJECT_CODE, ROW_COLOR_INDEX, SCM_SITE_ID | Main, grid_effective.csv |
| TC-SCP0027-011 | division | 81 division 사용자 | FindButton 클릭 뒤 spdMain 컬럼 수 확인 | Division 81 | 표시 14개, 숨김 16개 | Main, grid_effective.csv 81 |
| TC-SCP0027-012 | division | EE division 사용자 | FindButton 클릭 뒤 spdMain 컬럼 수 확인 | Division EE | 표시 14개, 숨김 16개. 81 과 같음 | Main, grid_effective.csv EE |
| TC-SCP0027-013 | 이벤트 | TC-001 상태 | clbDivision 선택 변경 | Division 81 → 82 | ClbDivision_SelectedIndexChanged 실행. clbPlantSite 목록 변경 여부 기록 | ClbDivision_SelectedIndexChanged |
| TC-SCP0027-014 | 이벤트 | TC-001 상태 | cboOperationGroup 선택 변경 | 목록 첫 값 → 둘째 값 | cboOperationGroup_SelectedIndexChanged 실행, 오류 없음. 처리 결과 기록 | cboOperationGroup_SelectedIndexChanged |
| TC-SCP0027-015 | 이벤트 | TC-001 상태 | btnItemId 클릭, 검색 결과 선택 | Model 1건 선택 | txtItemId 에 선택 Model 표시 | btnItemId_Click:481 |
| TC-SCP0027-016 | 이벤트 | TC-001 상태 | btnItemId 클릭 뒤 선택 없이 닫기 | 없음 | txtItemId 값 변경 여부 기록 | btnItemId_Click:481 |
| TC-SCP0027-017 | 그리드 | TC-005 상태, DIVISION_ID 값 있는 행 | spdMain 의 PLANT_SITE_ID 셀 클릭 | DIVISION_ID 81 | PLANT_SITE_ID 콤보에 81 기준 Plant Site 만 표시 | SpdMain_CellClick:1026, Main |
| TC-SCP0027-018 | 그리드 | 행 추가 뒤 DIVISION_ID 빈값 | spdMain 의 PLANT_SITE_ID 셀 클릭 | DIVISION_ID 빈값 | PLANT_SITE_ID 콤보 빈 목록 | SpdMain_CellClick:1026, Main |
| TC-SCP0027-019 | 이벤트 | TC-005 상태 | spdMain 셀 클릭 중 셀 변경 처리 실행 여부 확인 | 없음 | 클릭 처리 중 spdMain_Change 미실행, 처리 뒤 재연결 | SpdMain_CellClick:1017, SpdMain_CellClick:1039 |
| TC-SCP0027-020 | 이벤트 | TC-005 상태 | spdMain 셀 더블클릭 | 데이터 행 아무 셀 | spdMain_CellDoubleClick 실행, 오류 없음. 처리 결과 기록 | spdMain_CellDoubleClick |
| TC-SCP0027-021 | 이벤트 | TC-005 상태 | spdMain 의 ITEM_ID 셀 값 변경 | 존재하는 Model | spdMain_Change 실행, nick_name 값 반영 확인 | spdMain_Change:938 |
| TC-SCP0027-022 | 그리드 | TC-005 상태 | 엑셀 2행을 spdMain 에 붙여넣기 | 2행 값 | 붙여넣기 중 spdMain_Change 미실행, 붙여넣기 뒤 재연결 | SpdMain_ClipboardPasted:816, SpdMain_ClipboardPasted:821, spdMain_Change |
| TC-SCP0027-023 | 그리드 | Main 시트 잠금 아님 | 행 추가 실행 뒤 DIVISION_ID 셀 콤보 확인 | 없음 | DIVISION_ID 목록 = GetDivisionWithoutEE(false, "") 결과 | InsertRow:554, Main |
| TC-SCP0027-024 | 저장 | TC-023 상태 | 새 행에 DIVISION_ID, PLANT_SITE_ID, ITEM_ID, PRIORITY, FROM_YYYYMMDD, TO_YYYYMMDD, VALID_YN 입력 뒤 SaveButton 클릭 | 81, Plant Site 1건, Model 1건, 1, 20261201, 20261231, Y | 저장 성공, 재조회 결과에 새 행 표시 | SaveData:698, `SCP.SCP0027_SAVE_PROJECTROUTE_ELECTRODE`, SCP0027_SAVE_PROJECTROUTE_ELECTRODE |
| TC-SCP0027-025 | 저장 | TC-005 상태 | 기존 행 PRIORITY 수정 뒤 SaveButton 클릭 | PRIORITY 1 → 2 | SCM_MST_SITE_ITEM_PRIORITY 변경, SCM_MST_SITE_ITEM_PRIORITY_H 이력 1건 이상 생성 | `SCP.SCP0027_SAVE_PROJECTROUTE_ELECTRODE`, SCP0027_SAVE_PROJECTROUTE_ELECTRODE |
| TC-SCP0027-026 | 저장 | TC-024 상태 | 저장 뒤 SCM_SYS_LOG_BATCH, SCM_MST_SITE_ITEM_H 조회 | 저장 시각 | 저장 시각 로그, 이력 행 생성 | SCP0027_SAVE_PROJECTROUTE_ELECTRODE |
| TC-SCP0027-027 | 저장 | TC-024 상태 | 저장 성공 뒤 spdMain 갱신 확인 | 없음 | FindDataMain 재호출, spdMain 시트 Main 갱신 | `SCP.SCP0027_GET_ProjectRoute_Electrode`, SaveData > FindData, Main |
| TC-SCP0027-028 | 저장 | TC-005 상태 | VALID_YN, ORG_TO_YYYYMMDD 조건을 바꾼 행으로 SaveButton 클릭 | VALID_YN Y → N | checkValidN6 판정 결과 기록. 메시지 원문 확인 필요 | checkValidN6:1486~1509, Main |
| TC-SCP0027-029 | 저장 | SP 오류 상태 | SaveButton 클릭 | TC-024 입력값 | 오류 응답 표시, SCM_MST_SITE_ITEM, SCM_MST_SITE_ITEM_PRIORITY 변경 없음 | `SCP.SCP0027_SAVE_PROJECTROUTE_ELECTRODE`, SCP0027_SAVE_PROJECTROUTE_ELECTRODE |
| TC-SCP0027-030 | 권한 | 조회 권한만 있는 그룹 사용자 | 화면 열기 뒤 SaveButton 상태 확인 | 없음 | TB_FX_GroupMenuAuth 값 기준 SaveButton 표시 여부 기록. 그룹 값 확인 필요 | TB_FX_GroupMenuAuth, `SCP.SCP0027_SAVE_PROJECTROUTE_ELECTRODE` |

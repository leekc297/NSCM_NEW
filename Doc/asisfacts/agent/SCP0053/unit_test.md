# SCP0053 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0053-001 | 초기화 | 로그인 완료, SCP0053 권한 있음 | 화면 열기 | 없음 | spdMain 에 시트 SCP BOM 생성됨. 조회조건 usrConditionPanel1 표시됨 | Form_Load, SCP BOM |
| TC-SCP0053-002 | 초기화 | TC-001 완료 | spdMain 헤더 확인 | 없음 | 헤더 행 1개, 표시 컬럼 18개, 숨김 컬럼 9개임 | SCP BOM, SetSpreadInit:216 |
| TC-SCP0053-003 | 그리드 | TC-001 완료 | spdMain 표시 컬럼 헤더 대조 | 없음 | Div, Plant Code, Model, Model Name, BOM Level, Parent Item, Parent Item Name, Child Item, Child Item Name, Alt ID, Alt Priority, Simulator Alt Priority, SCP YN, Simulator SCP YN, Common Cell, Eco Code, Effective Start Date, Effective End Date 18개 표시됨. 순서는 메타 정렬 컬럼 기준 확인 필요 | SCP BOM |
| TC-SCP0053-004 | 그리드 | TC-001 완료 | spdMain 숨김 컬럼 확인 | 없음 | BOM_LEVEL, CHILD_ITEM, CHILD_MATERIAL, CHILD_MATERIAL_NAME, DIVSION_ID, PARENT_MATERIAL, PARENT_MATERIAL_NAME, PLANT_CD, SCP_YN 9개 화면에 없음 | SCP BOM |
| TC-SCP0053-005 | 조회 | 조회 대상 BOM 데이터 있음 | cboDivision 선택, clbPlantSite 체크, 조회 클릭 | Division 81, Plant Site 1개 이상 | spdMain 시트 SCP BOM 에 결과 표시됨. 행 수 SP 결과와 같음 | SCP.SCP0053_GET_SCP_BOM, SCP0053_GET_SCP_BOM |
| TC-SCP0053-006 | 조회 | TC-005 조건 | txtModelID, txtParentID, txtChildID 입력 뒤 조회 | 각 입력란 여러 줄 값 2건 | 입력 값에 해당하는 행만 표시됨. 분리 규칙은 SP STRING_SPLIT 확인 필요 | SCP.SCP0053_GET_SCP_BOM, SCP0053_GET_SCP_BOM |
| TC-SCP0053-007 | 조회 | TC-005 조건 | ucbAltBOM 체크, 해제 각각 조회 | Alter BOM Y, N | 결과 차이 AS-IS 와 같음. 파라미터 매핑 확인 필요 | SCP.SCP0053_GET_SCP_BOM, SCP0053_GET_SCP_BOM |
| TC-SCP0053-008 | 조회 | 해당 조건 데이터 없음 | 없는 Model 값으로 조회 | txtModelID 존재하지 않는 값 | spdMain 0행 표시됨. 메시지 원문 확인 필요 | SCP.SCP0053_GET_SCP_BOM |
| TC-SCP0053-009 | 조회 | 없음 | cboDivision 비운 채 조회 | Division 미선택 | 조회 안 됨. 필수 메시지 원문 확인 필요 | SCP.SCP0053_GET_SCP_BOM, ClbDivision_SelectedIndexChanged |
| TC-SCP0053-010 | 조회 | SP 오류 상황 준비 | 조회 클릭 | SP 예외 발생 값 | 오류 메시지 표시, spdMain 기존 데이터 처리 AS-IS 와 같음. 처리 방식 확인 필요 | SCP.SCP0053_GET_SCP_BOM, SCP0053_GET_SCP_BOM |
| TC-SCP0053-011 | 저장 | TC-005 결과 있음, 편집 컬럼 확인 완료 | spdMain 셀 수정 뒤 저장 클릭 | 수정 행 1건 | SCM_MST_ALTER_BOM 1건 UPDATE, SCM_MST_ALTER_BOM_H 1건 INSERT, SCM_SYS_LOG_BATCH 기록됨 | SCP.SCP0053_SAVE_SCP_BOM, SCP0053_SAVE_SCP_BOM |
| TC-SCP0053-012 | 저장 | TC-011 완료 | 저장 뒤 spdMain 확인 | 없음 | 재조회 실행, 수정 값 표시됨 | SCP.SCP0053_SAVE_SCP_BOM, SCP.SCP0053_GET_SCP_BOM |
| TC-SCP0053-013 | 저장 | 저장 SP 가 ERR_MESSAGE 반환하는 데이터 준비 | spdMain 셀 수정 뒤 저장 클릭 | 오류 유발 값 | dtErr.Rows[0]["ERR_MESSAGE"] 원문 표시됨. 테이블 변경 0건 | SCP.SCP0053_SAVE_SCP_BOM, SCP0053_SAVE_SCP_BOM |
| TC-SCP0053-014 | 저장 | TC-005 결과 있음 | 수정 없이 저장 클릭 | 변경 행 0건 | AS-IS 와 같은 메시지, SP 호출 여부 확인 필요 | SCP.SCP0053_SAVE_SCP_BOM |
| TC-SCP0053-015 | 저장 | TC-005 결과 있음 | spdMain 2행 수정 뒤 저장 | 수정 행 2건 | 2건 UPDATE, 이력 2건 INSERT | SCP.SCP0053_SAVE_SCP_BOM, SCP0053_SAVE_SCP_BOM |
| TC-SCP0053-016 | 이벤트 | TC-001 완료 | btnItemId 클릭, 팝업에서 Model 선택 | Model 1건 | txtModelID 에 선택 값 sItemId 입력됨. 팝업 화면ID 확인 필요 | btnItemId_Click |
| TC-SCP0053-017 | 이벤트 | TC-001 완료 | btnItemId 클릭 뒤 팝업 취소 | 선택 없음 | txtModelID 기존 값 유지 여부 AS-IS 와 같음 | btnItemId_Click |
| TC-SCP0053-018 | 이벤트 | TC-001 완료 | cboDivision 값 변경 | 81 → EE | AS-IS 와 같은 처리 결과임. 본문 확인 필요 | ClbDivision_SelectedIndexChanged |
| TC-SCP0053-019 | 이벤트 | TC-001 완료 | clbPlantSite 체크 2건 변경 | Plant Site 2건 | 체크 값 CODE 로 저장됨. GetCheckedListValue 2회 호출 결과 AS-IS 와 같음 | ClbPlantSite_SelectedIndexChanged |
| TC-SCP0053-020 | 이벤트 | TC-005 결과 있음 | spdMain 셀 편집 뒤 다른 셀로 이동 | 셀 값 변경 | 편집 종료 처리 AS-IS 와 같음. 본문 확인 필요 | SpdMain_EditModeOff |
| TC-SCP0053-021 | 이벤트 | TC-005 결과 있음 | spdMain 셀 편집 중 값 입력 | 문자 1자 | 편집 중 처리 AS-IS 와 같음. 본문 확인 필요 | SpdMain_EditChange |
| TC-SCP0053-022 | 이벤트 | TC-005 결과 있음 | spdMain Text 변경 발생 | 셀 값 변경 | 처리 결과 AS-IS 와 같음. 본문 확인 필요 | spdMain_TextChanged |
| TC-SCP0053-023 | 이벤트 | TC-005 결과 있음 | spdMain 셀 더블클릭 | 1행 MODEL_ID 셀 | 처리 결과 AS-IS 와 같음. 본문 확인 필요 | SpdMain_CellDoubleClick |
| TC-SCP0053-024 | 이벤트 | 결과 100행 이상 | spdMain 세로 스크롤 | 상단 행 변경 | 처리 결과 AS-IS 와 같음. 본문 확인 필요 | SpdMain_TopChange |
| TC-SCP0053-025 | 이벤트 | TC-005 결과 있음 | spdMain 셀 클릭 | 1행 ALT_PRIORITY 셀 | 처리 결과 AS-IS 와 같음. 본문 확인 필요 | SpdMain_CellClick |
| TC-SCP0053-026 | 이벤트 | TC-005 결과 있음 | spdMain 셀 값 수정 | 1행 값 변경 | dsdmMain Changed 발생, 변경 행 표시 AS-IS 와 같음. 본문 확인 필요 | SpdMain_Changed |
| TC-SCP0053-027 | 이벤트 | TC-005 결과 있음 | spdMain 에 여러 셀 붙여넣기 | 2행 x 2열 | 붙여넣은 행 변경 처리 AS-IS 와 같음. 본문 확인 필요 | SpdMain_ClipboardPasted |
| TC-SCP0053-028 | 이벤트 | TC-001 완료 | spdMain 활성 시트 SCP BOM 선택 | 시트명 SCP BOM | ChangeSheet, ChangeActiveSheet 실행, 활성 시트 SCP BOM 유지 | SpdMain_ActiveSheetChanged, SCP BOM |
| TC-SCP0053-029 | 초기화 | 저장 조회조건 있음 | 화면 열기 | TB_FX_SearchCondition 값 | 조회조건 초기값 AS-IS 와 같음. 값 확인 필요 | Form_Load |
| TC-SCP0053-030 | 이벤트 | TC-005 결과 있음 | EditButton 클릭 | spdMain 시트 SCP BOM 활성 | 편집 상태 전환됨. 엔드포인트 호출 0건 | SCP BOM |
| TC-SCP0053-031 | division | division 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 사용자 준비 | division 별 화면 열기 뒤 spdMain 컬럼 확인 | 14개 division | 14개 division 표시 컬럼 18개 같음 | SCP BOM |
| TC-SCP0053-032 | division | Division 81, EE 데이터 있음 | cboDivision 81, EE 각각 조회 | Division 81, EE | 각 결과 DIVISION_ID 가 선택 값과 같음 | SCP.SCP0053_GET_SCP_BOM, ClbDivision_SelectedIndexChanged |
| TC-SCP0053-033 | 권한 | 조회 권한만 있는 그룹 사용자 | 화면 열기, 저장 클릭 | TB_FX_GroupMenuAuth 그룹 1건 | 저장 불가 처리 AS-IS 와 같음. C/R/U/D 값 확인 필요 | SCP.SCP0053_SAVE_SCP_BOM |
| TC-SCP0053-034 | 권한 | 저장 권한 있는 그룹 사용자 | TC-011 절차 | TB_FX_GroupMenuAuth 그룹 1건 | 저장 정상 처리됨 | SCP.SCP0053_SAVE_SCP_BOM, SCP0053_SAVE_SCP_BOM |

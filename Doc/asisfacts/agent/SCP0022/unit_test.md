# SCP0022 Formation 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0022-001 | 초기화 | 메뉴 권한 R 이상 | SCP0022 화면 열기 | 없음 | spdMain 에 Formation 시트, spdExcept 에 Formation Except, Formation Except LT 탭 생성됨. 헤더는 SCM_MST_SHEET_COLUMNS 메타 라벨로 표시됨 | Form_Load, CreateSpread:272, 276, 277, InitSpread:304, 320, 335 |
| TC-SCP0022-002 | 그리드 | TC-001 완료 | spdMain 헤더 확인 | 없음 | 표시 컬럼 15개. plant_site_id 숨김. LT_FORMATION 헤더 "Foramtion L/T (Days)" 원문 표시 | Formation, SCM_MST_SHEET_COLUMNS |
| TC-SCP0022-003 | 그리드 | TC-001 완료 | spdExcept 의 Formation Except 탭 헤더 확인 | 없음 | 표시 컬럼 14개. plant_site_id, ORG_DIVISION_ID, ORG_PLANT_SITE_ID, ORG_ITEM_ID, ORG_FORMATION_START_DATE, ORG_FORMATION_END_DATE 숨김. "Start Date*", "End Date*", "Formation Yield(%)*", "Characteristic Yield(%)*" 표시 | Formation Except, SCM_MST_SHEET_COLUMNS |
| TC-SCP0022-004 | 그리드 | TC-001 완료 | spdExcept 의 Formation Except LT 탭 헤더 확인 | 없음 | 표시 컬럼 19개. "Start Date*", "End Date*", "Foramtion L/T (Days)*" 표시. ORG_* 5컬럼, plant_site_id 표시 여부는 AS-IS 화면과 대조 | Formation Except LT, SCM_MST_SHEET_COLUMNS |
| TC-SCP0022-005 | division | TC-001 완료 | cboDivision 을 14종으로 바꿔 가며 조회 후 시트별 표시 컬럼 수 확인 | Division 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 14종 모두에서 Formation 15, Formation Except 14, Formation Except LT 19 | Formation, Formation Except, Formation Except LT, grid_effective.csv |
| TC-SCP0022-006 | 조회 | Division 40 데이터 있음 | cboDivision 선택, clbPlantSite 1건 체크, FindButton 클릭 | Division 40, Plant Site 1건 | spdMain 에 SP 결과 행 수만큼 표시. NICK_NAME, plant_site_name 값 채워짐 | `SCP.SCP0022_GET_FORMATION`, SCP0022_GET_FORMATION, FindData_Main:1690 |
| TC-SCP0022-007 | 조회 | SCP_MST_FORMATION_EXCEPT 에 Division 40 데이터 있음 | TC-006 조건으로 FindButton 클릭 후 Formation Except 탭 확인 | Division 40, Plant Site 1건 | Formation Except 탭에 SP 결과 행 수만큼 표시 | `SCP.SCP0022_GET_FORMATION_EXCEPT`, SCP0022_GET_FORMATION_EXCEPT, FindData_Except:1767, Formation Except |
| TC-SCP0022-008 | 조회 | SCP_OPMZ_MST_FORMATION_EXCEPT_LT 에 Division 40 데이터 있음 | TC-006 조건으로 FindButton 클릭 후 Formation Except LT 탭 확인 | Division 40, Plant Site 1건 | Formation Except LT 탭에 SP 결과 행 수만큼 표시 | `SCP.SCP0022_GET_FORMATION_EXCEPT_LT`, SCP0022_GET_FORMATION_EXCEPT_LT, FindData_ExceptLT:1817, Formation Except LT |
| TC-SCP0022-009 | 조회 | TC-001 완료 | FindButton 클릭 후 spdExcept 활성 탭 확인 | Division 40 | 651~666줄 ChangeSheet, ChangeActiveSheet 결과대로 활성 탭 표시. 분기 조건은 AS-IS 실행 결과로 확정 | FindButton, Formation Except, Formation Except LT |
| TC-SCP0022-010 | 조회 | TC-001 완료 | clbPlantSite 2건 체크 후 FindButton 클릭 | Plant Site 2건 | 체크한 CODE 2건 행만 표시 | `SCP.SCP0022_GET_FORMATION`, GetCheckedListValue FindData_Main:1672, 1673 |
| TC-SCP0022-011 | 조회 | TC-001 완료 | txtItemId 에 품목 2줄 입력 후 FindButton 클릭 | Material 2건 | 입력한 ITEM_ID 2건 행만 표시. txtItemId 파라미터 전달 방식 확인 필요 | `SCP.SCP0022_GET_FORMATION`, SCP0022_GET_FORMATION (STRING_SPLIT) |
| TC-SCP0022-012 | 조회 | 없는 품목 코드 준비 | txtItemId 에 없는 품목 입력 후 FindButton 클릭 | Material 없는 코드 1건 | spdMain, Formation Except, Formation Except LT 0행. 오류 없음 | `SCP.SCP0022_GET_FORMATION`, `SCP.SCP0022_GET_FORMATION_EXCEPT`, `SCP.SCP0022_GET_FORMATION_EXCEPT_LT` |
| TC-SCP0022-013 | 조회 | TC-001 완료 | cboDivision 비운 채 FindButton 클릭 | Division 없음 | 조회 미실행. 메시지 원문 확인 필요 | FindButton, cboDivision 라벨 "Division*" |
| TC-SCP0022-014 | 저장 | TC-006 조회 결과 1행 이상 | spdMain 1행 FORMATION_YIELD 수정 후 SaveButton 클릭 | FORMATION_YIELD 기존값 + 1 | SCP_MST_FORMATION 값 변경, SCP_MST_FORMATION_H 1건 추가, SCM_SYS_LOG_BATCH 기록. 저장 뒤 spdMain 재조회 | `SCP.SCP0022_SAVE_Formation`, SCP0022_SAVE_FORMATION, SaveData_Main:845, `SCP.SCP0022_GET_FORMATION` |
| TC-SCP0022-015 | 저장 | TC-014 사전조건 | spdMain 1행 FORMATION_YIELD 에 SP 오류를 내는 값 입력 후 SaveButton 클릭 | 오류 값은 SP 원문 확인 뒤 정함 | 오류 표시 방식 확인 필요. SaveData_Main 에 ERR_MESSAGE 읽기 없음 | `SCP.SCP0022_SAVE_Formation`, SCP0022_SAVE_FORMATION |
| TC-SCP0022-016 | 저장 | TC-007 조회 완료 | Formation Except 탭에 1행 입력 후 SaveButton 클릭 | Start Date, End Date, Formation Yield(%), Characteristic Yield(%) 입력 | SCP_MST_FORMATION_EXCEPT 1건 추가, SCP_MST_FORMATION_EXCEPT_H 기록. 저장 뒤 Formation Except 재조회 | `SCP.SCP0022_SAVE_FORMATION_EXCEPT`, SCP0022_SAVE_FORMATION_EXCEPT, SaveExcept:955, `SCP.SCP0022_GET_FORMATION_EXCEPT` |
| TC-SCP0022-017 | 저장 | TC-007 조회 결과 1행 이상 | Formation Except 1행 삭제 후 SaveButton 클릭 | 삭제 대상 1행 | SCP_MST_FORMATION_EXCEPT 1건 삭제. 화면 삭제 방법 확인 필요 | `SCP.SCP0022_SAVE_FORMATION_EXCEPT`, SCP0022_SAVE_FORMATION_EXCEPT (DELETE) |
| TC-SCP0022-018 | 저장 | TC-007 조회 완료 | Formation Except 에 SP 오류를 내는 행 입력 후 SaveButton 클릭 | 오류 값은 SP 원문 확인 뒤 정함 | dtErr ERR_MESSAGE 값 표시. 저장 안 됨 | `SCP.SCP0022_SAVE_FORMATION_EXCEPT`, SaveExcept:1020 ERR_MESSAGE |
| TC-SCP0022-019 | 저장 | TC-008 조회 완료 | Formation Except LT 탭에 1행 입력 후 SaveButton 클릭 | Start Date, End Date, Foramtion L/T (Days) 입력 | SCP_OPMZ_MST_FORMATION_EXCEPT_LT 1건 추가, SCP_OPMZ_MST_FORMATION_EXCEPT_LT_H 기록. 저장 뒤 Formation Except LT 재조회 | `SCP.SCP0022_SAVE_FORMATION_EXCEPT_LT`, SCP0022_SAVE_FORMATION_EXCEPT_LT, SaveExceptLT:1097, `SCP.SCP0022_GET_FORMATION_EXCEPT_LT` |
| TC-SCP0022-020 | 저장 | TC-008 조회 결과 1행 이상 | Formation Except LT 1행 삭제 후 SaveButton 클릭 | 삭제 대상 1행 | SCP_OPMZ_MST_FORMATION_EXCEPT_LT 1건 삭제. 화면 삭제 방법 확인 필요 | `SCP.SCP0022_SAVE_FORMATION_EXCEPT_LT`, SCP0022_SAVE_FORMATION_EXCEPT_LT (DELETE) |
| TC-SCP0022-021 | 저장 | TC-008 조회 완료 | Formation Except LT 에 SP 오류를 내는 행 입력 후 SaveButton 클릭 | 오류 값은 SP 원문 확인 뒤 정함 | dtErr ERR_MESSAGE 값 표시. 저장 안 됨 | `SCP.SCP0022_SAVE_FORMATION_EXCEPT_LT`, SaveExceptLT:1161 ERR_MESSAGE |
| TC-SCP0022-022 | 저장 | TC-007 조회 완료 | Formation Except 행의 Start Date 비우고 SaveButton 클릭 | Start Date 빈 값 | 저장 막힘 여부, 메시지 원문 확인 필요 | Formation Except, 메타 라벨 "Start Date*" |
| TC-SCP0022-023 | 이벤트 | TC-001 완료 | btnItemId 클릭, 팝업에서 품목 1건 선택 | 품목 1건 | txtItemId 에 선택 품목 ID 입력됨 | btnItemId_Click, 1892줄 |
| TC-SCP0022-024 | 이벤트 | TC-001 완료 | cboDivision 값 변경 | Division 40 → 81 | clbPlantSite 목록 변경 여부 확인 필요 | CboDivision_SelectedIndexChanged |
| TC-SCP0022-025 | 이벤트 | TC-006 조회 결과 1행 이상 | spdMain 셀 1개 클릭 | 1행 ITEM_ID 셀 | 처리 결과 AS-IS 실행으로 확정. 하단 탭 연동 여부 확인 필요 | SpdMain_CellClick, Formation |
| TC-SCP0022-026 | 이벤트 | TC-006 조회 결과 1행 이상 | spdMain 셀 입력 중 값 변경 | FORMATION_YIELD 셀 | 처리 결과 AS-IS 실행으로 확정 | SpdMain_EditChange |
| TC-SCP0022-027 | 이벤트 | TC-006 조회 결과 1행 이상 | spdMain 셀 입력 후 다른 셀로 이동 | LT_FORMATION 셀 | 처리 결과 AS-IS 실행으로 확정 | SpdMain_EditModeOff |
| TC-SCP0022-028 | 이벤트 | TC-006 조회 결과 1행 이상 | spdMain 값 변경 후 행 상태 확인 | ADD_LT_FORMATION 셀 | 변경 행 표시 방식 AS-IS 실행으로 확정 | SpdMain_Changed (dsdmMain) |
| TC-SCP0022-029 | 이벤트 | TC-007 조회 결과 1행 이상 | spdExcept 셀 입력 중 값 변경 | formation_yield 셀 | 처리 결과 AS-IS 실행으로 확정 | SpdExcept_EditChange, Formation Except |
| TC-SCP0022-030 | 이벤트 | TC-008 조회 결과 1행 이상 | spdExcept 셀 입력 후 다른 셀로 이동 | LT_FORMATION 셀 | 처리 결과 AS-IS 실행으로 확정 | SpdExcept_EditModeOff, Formation Except LT |
| TC-SCP0022-031 | 이벤트 | TC-007 조회 결과 1행 이상 | spdExcept 값 변경 후 행 상태 확인 | except_comment 셀 | 변경 행 표시 방식 AS-IS 실행으로 확정 | SpdExcept_Changed (dsdmExcept) |
| TC-SCP0022-032 | 이벤트 | Formation Except 탭에 변경 행 있음 | spdExcept 탭을 Formation Except LT 로 전환 | 없음 | 전환 전 확인 처리 여부 AS-IS 실행으로 확정 | SpdExcept_ActiveSheetChanging, Formation Except |
| TC-SCP0022-033 | 이벤트 | TC-001 완료 | spdExcept 탭 전환 후 EditButton 클릭 | 없음 | 전환한 탭(Formation Except LT) 기준으로 편집 대상 결정됨 | SpdExcept_ActiveSheetChanged, EditButton:745, Formation Except LT |
| TC-SCP0022-034 | 이벤트 | TC-001 완료 | spdMain 선택 후 EditButton 클릭 | 없음 | spdMain 활성 시트 기준으로 편집 대상 결정됨 | EditButton:722, Formation |
| TC-SCP0022-035 | 권한 | TB_FX_GroupMenuAuth 13행 원문 조회 | 그룹별 계정으로 화면 열고 FindButton, SaveButton 상태 확인 | 그룹 13건 | 그룹별 C/R/U/D 값대로 버튼 사용 가능. 값 확인 필요 | TB_FX_GroupMenuAuth, FindButton, SaveButton |

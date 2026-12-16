# SCP0037 Operation LT 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0037-001 | 초기화 | 로그인 | SCP0037 화면 열기 후 cboValid 목록 확인 | 없음 | cboValid 에 YesOrNo 목록 표시됨 | Form_Load, InitControls:178, `biz:CommonData.YesOrNo` |
| TC-SCP0037-002 | 초기화 | 로그인 | 화면 열기 후 spdMain 헤더 확인 | 없음 | 시트 Operation LT 생성됨. INV_FLAG 숨김, 컬럼 12개 표시됨 | Operation LT, CreateSpread:230, InitSpread:241, 246 |
| TC-SCP0037-003 | 초기화 | 로그인 | 화면 열기 후 cboLTOperation 값 조회 결과 확인 | 없음 | LookupCommon 값으로 cboLTOperation 값 해석됨. 호출 시점 확인 필요 | `biz:CommonData.CommonDataList` [code=LookupCommon], 필드 dtOperationLT 55줄 |
| TC-SCP0037-004 | 초기화 | 로그인 | 화면 열기 후 Plant Site 데이터 적재 확인 | 없음 | SCM_MST_SITE 기준 Plant Site 데이터 적재됨. 사용처 확인 필요 | `biz:CommonData.CommonDataList` [code=PlantSiteByDivision], UP_FX_GetCommonDataList_SCP |
| TC-SCP0037-005 | 조회 | 시험 데이터 SCP_MST_OPERATION_LT 1건 이상(확인 필요) | clbPlantSite, cboDivision, cboValid, txtItemId, cboLTOperation 입력 후 FindButton 클릭 | LT Operation "OSP_LT", Division "40" | spdMain 에 결과 행 표시됨. INV_FLAG 숨김 유지 | FindData:338, `SCP.SCP0037_GET_OPERATION_LT`, SCP0037_GET_OPERATION_LT |
| TC-SCP0037-006 | 조회 | TC-005 와 같음 | cboLTOperation "PRE_INSP" 선택 후 FindButton 클릭 | LT Operation "PRE_INSP" | INV_FLAG 컬럼 표시됨 | FindData:357, `SCP.SCP0037_GET_OPERATION_LT` |
| TC-SCP0037-007 | 조회 | 없는 Material 값 준비 | txtItemId 에 없는 값 입력 후 FindButton 클릭 | Material "ZZZ_NOT_EXIST" | spdMain 0행. 메시지 원문 확인 필요 | `SCP.SCP0037_GET_OPERATION_LT`, SCP0037_GET_OPERATION_LT |
| TC-SCP0037-008 | 조회 | DB 연결 끊김 또는 SP 오류 상태 | FindButton 클릭 | 임의 조건 | 오류 메시지 표시, spdMain 기존 데이터 유지 여부 확인 필요 | `SCP.SCP0037_GET_OPERATION_LT` |
| TC-SCP0037-009 | 그리드 | 조회 완료 | spdMain 헤더 원문 확인 | 없음 | Created By, Creation Date, Division*, Material*, Last Update Date, Last Updated By, LT(Day)*, LT Operation, Nick Name, Plant Site Code, Plant Site*, Site Item Valid 12개 표시됨 | Operation LT, SCM_MST_SHEET_COLUMNS 13행 |
| TC-SCP0037-010 | division | Division 40, EE 권한 사용자 | cboDivision 40, EE 로 각각 조회 후 헤더 비교 | Division "40", "EE" | 두 division 컬럼 구성 같음(12개 + INV_FLAG 조건부) | Operation LT, grid_effective.csv |
| TC-SCP0037-011 | 이벤트 | 조회 완료 | cboLTOperation 을 "PRE_INSP" 로 변경 | LT Operation "PRE_INSP" | INV_FLAG 표시됨 | ClbDivision_SelectedIndexChanged:856 |
| TC-SCP0037-012 | 이벤트 | TC-011 완료, LT Operation "OSP_LT" | cboDivision 값 변경 | Division "81" | INV_FLAG 숨김 | ClbDivision_SelectedIndexChanged:860 |
| TC-SCP0037-013 | 이벤트 | InsertRow 로 신규 행 추가, DIVISION_ID 입력 | 신규 행 SCM_SITE_ID 셀 클릭 | LT Operation "SLITTING" | SCM_SITE_ID 셀 콤보 설정됨(dtPlantSiteByDivisionForIns 기준) | SpdMain_CellClick:586 |
| TC-SCP0037-014 | 이벤트 | TC-013 과 같음 | 신규 행 SCM_SITE_ID 셀 클릭 | LT Operation "OSP_LT" | SCM_SITE_ID 셀 콤보 설정됨. 필터 조건 확인 필요 | SpdMain_CellClick:605 |
| TC-SCP0037-015 | 이벤트 | TC-013 과 같음 | 신규 행 SCM_SITE_ID 셀 클릭 | LT Operation "CTP_LT" | SCM_SITE_ID 셀 콤보 설정됨. 필터 조건 확인 필요 | SpdMain_CellClick:623 |
| TC-SCP0037-016 | 이벤트 | TC-013 과 같음 | 신규 행 SCM_SITE_ID 셀 클릭 | LT Operation 4개 분기 외 값(LookupCommon 값 중 확인 필요) | SCM_SITE_ID 셀 콤보 설정됨 | SpdMain_CellClick:644 |
| TC-SCP0037-017 | 이벤트 | InsertRow 로 신규 행 추가 | 신규 행 DIVISION_ID 셀 클릭 | 없음 | DIVISION_ID 셀 콤보가 dtMyDivisionIns 로 설정됨 | SpdMain_CellClick:653 |
| TC-SCP0037-018 | 이벤트 | 조회 완료, 기존 행(Action "I" 아님) | 기존 행 SCM_SITE_ID 셀 클릭 | 없음 | 셀 콤보 설정 없음 | SpdMain_CellClick 조건 Action == "I" |
| TC-SCP0037-019 | 이벤트 | 시트 잠금 상태, 신규 행 | 신규 행 SCM_SITE_ID 셀 클릭 | 없음 | 셀 콤보 설정 없음 | SpdMain_CellClick 조건 siMain.IsLock == false |
| TC-SCP0037-020 | 이벤트 | 신규 행 2개 추가 | DIVISION_ID 빈값을 포함한 범위를 spdMain 에 붙여넣기 | DIVISION_ID "" | 해당 행 SCM_SITE_ID 콤보가 dtEmpty 로 설정됨 | SpdMain_ClipboardPasted:785 |
| TC-SCP0037-021 | 이벤트 | 신규 행 추가 | spdMain 셀 콤보 값 변경 | Division "40" 선택 | 처리 결과 확인 필요(본문 미추출) | SpdMain_ComboSelChange |
| TC-SCP0037-022 | 이벤트 | 조회 완료 | spdMain 셀에서 키 입력 | 영문 소문자 "a" | 처리 결과 확인 필요(본문 미추출) | SpdMain_KeyPress |
| TC-SCP0037-023 | 이벤트 | 화면 열기 | btnItemId 클릭 후 값 선택 | 확인 필요 | txtItemId.Text 에 itemId 입력됨. 팝업 여부 확인 필요 | btnItemId_Click:843 |
| TC-SCP0037-024 | 저장 | InsertRow 로 신규 행 추가 | DIVISION_ID, SCM_SITE_ID, ITEM_ID, LT_DAY 입력 후 SaveButton 클릭 | LT_DAY 5 | SCP_MST_OPERATION_LT 에 1건 반영, SCP_MST_OPERATION_LT_H 이력 1건 INSERT, 재조회 결과에 신규 행 표시됨 | SaveData:476, `SCP.SCP0037_SAVE_OPERATION_LT`, SCP0037_SAVE_OPERATION_LT, `SCP.SCP0037_GET_OPERATION_LT` |
| TC-SCP0037-025 | 저장 | 조회 완료, EditButton 클릭 | 기존 행 LT_DAY 수정 후 SaveButton 클릭 | LT_DAY 3 → 7 | SCP_MST_OPERATION_LT LT_DAY 7 반영, 재조회 값 7 | `SCP.SCP0037_SAVE_OPERATION_LT`, SCP0037_SAVE_OPERATION_LT |
| TC-SCP0037-026 | 저장 | TC-024 완료 | SCM_SYS_LOG_BATCH 에서 저장 시각 로그 조회 | 없음 | 로그 행 INSERT 됨 | SCP0037_SAVE_OPERATION_LT, PR_SCM_SYS_LOG_BATCH |
| TC-SCP0037-027 | 저장 | 신규 행 LT_DAY 빈값 | SaveButton 클릭 | LT_DAY "" | 저장 거부 여부, 메시지 원문 확인 필요 | `SCP.SCP0037_SAVE_OPERATION_LT`, Operation LT 헤더 LT(Day)* |
| TC-SCP0037-028 | 저장 | SP 오류 상태 | SaveButton 클릭 | 임의 변경 1행 | 오류 메시지 표시, SCP_MST_OPERATION_LT 변경 없음 확인 필요 | `SCP.SCP0037_SAVE_OPERATION_LT` |
| TC-SCP0037-029 | 그리드 | 조회조건 입력 | InsertRow 클릭 | Plant Site 1건, LT Operation "OSP_LT" | 신규 행 Action "I" 추가됨. 조건 값 기본 입력 여부 확인 필요 | InsertRow:394, 395, Operation LT |
| TC-SCP0037-030 | 권한 | TB_FX_GroupMenuAuth SCP0037 그룹 권한 사용자 | 화면 열기 후 FindButton, SaveButton, EditButton, InsertRow 활성 상태 확인 | 그룹 확인 필요 | 그룹 C/R/U/D 값과 버튼 활성 상태 일치. 값 미추출 | TB_FX_GroupMenuAuth 13행, `SCP.SCP0037_SAVE_OPERATION_LT` |

- 주석 처리된 호출 0건. 테스트 대상에서 뺀 항목 없음.
- 시험 데이터 Material, Plant Site 값은 사내 DB 조회 뒤 확정해야 함. 미확인.

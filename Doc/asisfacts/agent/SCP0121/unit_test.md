# SCP0121 Plan Group Master 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0121-001 | 초기화 | 메뉴 권한 있는 계정 로그인 | SCP0121 메인 열기 | 없음 | cboDivision, clbPlant, clbBuilding, clbOperation, clbLine, clbPlanGroup, btnPlanGroupReg, spdMain 표시함. 조회조건 목록 적재 원천 확인 필요 | Form_Load(SCP0121_PlanGroupMaster .ctor:104) |
| TC-SCP0121-002 | 초기화 | 메인 열림 | btnPlanGroupReg 클릭해 Plan Group Info 열기(열림 경로 확인 필요) | cboDivision 값 1개 | lblDivision 에 pDiVTxt 표시, spdMain 에 SCP_OPMZ_PLAN_GR_M 조회 결과 표시함 | Form_Load(SCP0121_PlanGroupInfoPopup .ctor:90), SCP.SCP0121_GET_PLAN_GROUP_POPUP, SP SCP0121_GET_PLAN_GROUP_POPUP |
| TC-SCP0121-003 | 초기화 | Plan Group Info 열림 | Multi Owner Set 열기(호출 위치 확인 필요) | 없음 | 폼 850x400, spdBase, spdUser 에 Owner Base, Owner User 시트 생성, 컬럼은 DMF0000 결과로 만듦. 사용자 목록 표시함 | Form_Load(SCP0121_OwnerPopup), DM.DMF0000_GET_COMMON_SPREAD_TITLE, SP DMF0000_GET_COMMON_SPREAD_TITLE, SCP.SCP0121_GET_OWNER_DATA_POPUP |
| TC-SCP0121-004 | 초기화 | Multi Owner Set 열림 | 폼 크기 변경 | 폭 850 → 1000 | spdBase, spdUser 영역 폭 재계산 여부 확인함. ResetWidth:256 식 this.Width / 2 - iWidth2 와 비교함 | TitleSetForm_SizeChanged |
| TC-SCP0121-005 | 조회 | 메인 열림 | cboDivision, clbPlant, clbBuilding, clbOperation, clbLine, clbPlanGroup 선택 후 FindButton | Division 81, 나머지 목록 1개 이상 선택 | Plan Group Master 시트에 SCP_OPMZ_PLAN_GR_LINE_M 결과 표시함 | SCP.SCP0121_GET_PLAN_GROUP_LINE, SP SCP0121_GET_PLAN_GROUP_LINE, FindData_PlanGroup:421 |
| TC-SCP0121-006 | 조회 | 메인 열림 | 결과 없는 조건으로 FindButton | 데이터 없는 clbPlanGroup 값 | spdMain 0행 표시함. 메시지 원문 확인 필요 | SCP.SCP0121_GET_PLAN_GROUP_LINE |
| TC-SCP0121-007 | 조회 | SP 오류 유발 환경 | FindButton | SP 오류 응답 | 오류 메시지 표시, spdMain 기존 값 처리 확인 필요 | SCP.SCP0121_GET_PLAN_GROUP_LINE |
| TC-SCP0121-008 | 조회 | Multi Owner Set 열림 | txtSearch 입력 후 FindButton | 사용자 ID 일부 문자열 | spdBase 에 조건 맞는 사용자 표시함 | SCP.SCP0121_GET_OWNER_DATA_POPUP, SP SCP0121_GET_OWNER_DATA_POPUP, GetOwnerData:283 |
| TC-SCP0121-009 | 조회 | Multi Owner Set 열림 | txtSearch 입력 후 btnButtonList 클릭 | 사용자 이름 문자열 | spdBase 목록 재표시함 | btnButtonList_UsrButtonList_Click_Detected(SCP0121_OwnerPopup), SCP.SCP0121_GET_OWNER_DATA_POPUP |
| TC-SCP0121-010 | 조회 | Multi Owner Set 열림 | 없는 사용자로 btnButtonList 클릭 | 존재하지 않는 ID | spdBase 0행 표시함. 메시지 원문 확인 필요 | SCP.SCP0121_GET_OWNER_DATA_POPUP |
| TC-SCP0121-011 | 조회 | 메인 열림, cboDivision 선택 | btnPlanGroupReg 클릭 | Division 81 | SCP0121_GET_SEARCH_INFO 호출함. Plan Group Info 열림 여부 확인 필요 | BtnPlanGroupReg_Click, SCP.SCP0121_GET_SEARCH_INFO, SP SCP0121_GET_SEARCH_INFO |
| TC-SCP0121-012 | 저장 | TC-005 조회 완료 | spdMain 행 추가, Plan Group 지정 후 SaveButton | OPMZ_PLAN_GR_ID 1건 | SCP_OPMZ_PLAN_GR_LINE_M INSERT, SCM_SYS_LOG_BATCH 로그 기록, Plan Group Master 재조회함 | SCP.SCP0121_SAVE_PLAN_GROUP_LINE, SP SCP0121_SAVE_PLAN_GROUP_LINE, Save_Data:791 |
| TC-SCP0121-013 | 저장 | TC-005 조회 완료 | 기존 행 OPMZ_PLAN_GR_ID 변경 후 SaveButton | 다른 Plan Group 값 | SCP_OPMZ_PLAN_GR_LINE_M UPDATE 후 재조회함 | SCP.SCP0121_SAVE_PLAN_GROUP_LINE |
| TC-SCP0121-014 | 저장 | TC-005 조회 완료 | spdMain 행 삭제 후 SaveButton(삭제 조작 방식 확인 필요) | 1행 | SCP_OPMZ_PLAN_GR_LINE_M DELETE 후 재조회함 | SCP.SCP0121_SAVE_PLAN_GROUP_LINE |
| TC-SCP0121-015 | 저장 | SP 오류 유발 환경 | SaveButton | SP 오류 응답 | 오류 메시지 표시, 재조회 여부 확인 필요 | SCP.SCP0121_SAVE_PLAN_GROUP_LINE |
| TC-SCP0121-016 | 저장 | Plan Group Info 열림 | spdMain 신규 행 입력 후 btnButtonList 저장 | Plan Group Name*, Type*, Owner*, Valid* 값 입력 | SCP_OPMZ_PLAN_GR_M INSERT, SCP_OPMZ_PLAN_GR_H 이력, SCM_SYS_LOG_BATCH 로그 기록 후 재조회함 | btnButtonList_UsrButtonList_Click_Detected(SCP0121_PlanGroupInfoPopup), SCP.SCP0121_SAVE_PLAN_GROUP_POPUP, SP SCP0121_SAVE_PLAN_GROUP_POPUP |
| TC-SCP0121-017 | 저장 | Plan Group Info 조회 완료 | 기존 행 OPMZ_PLAN_GR_DESC 변경 후 btnButtonList 저장 | Desc. 변경 | SCP_OPMZ_PLAN_GR_M UPDATE, SCP_OPMZ_PLAN_GR_H 이력 후 SCP.SCP0121_GET_PLAN_GROUP_POPUP 재조회함 | SCP.SCP0121_SAVE_PLAN_GROUP_POPUP, SCP.SCP0121_GET_PLAN_GROUP_POPUP |
| TC-SCP0121-018 | 저장 | Plan Group Info 열림 | Plan Group Name* 비우고 btnButtonList 저장 | OPMZ_PLAN_GR_NAME 빈 값 | 저장 차단 여부와 메시지 원문 확인 필요 | SCP.SCP0121_SAVE_PLAN_GROUP_POPUP, PlanGroupInfoPopup |
| TC-SCP0121-019 | 저장 | SP 오류 유발 환경 | btnButtonList 저장 | SP 오류 응답 | 오류 메시지 표시함. 메시지 원문 확인 필요 | SCP.SCP0121_SAVE_PLAN_GROUP_POPUP |
| TC-SCP0121-020 | 이벤트 | 메인 열림 | cboDivision 값 변경 | 81 → EE | clbOperation, clbPlant, clbPlanGroup 목록 갱신 여부 확인함 | ClbDivision_SelectedIndexChanged |
| TC-SCP0121-021 | 이벤트 | 메인 열림 | clbOperation 선택 변경 | Operation 1개 | clbLine 목록 갱신 여부 확인함 | ClbOperation_SelectedIndexChanged |
| TC-SCP0121-022 | 이벤트 | 메인 열림 | clbPlant 선택 변경 | Plant 1개 | clbBuilding 목록 갱신 여부 확인함 | ClbPlantSite_SelectedIndexChanged |
| TC-SCP0121-023 | 이벤트 | 메인 열림 | clbBuilding 선택 변경 | Building 1개 | clbLine 목록 갱신 여부 확인함 | ClbBuilding_SelectedIndexChanged |
| TC-SCP0121-024 | 이벤트 | 메인 열림 | clbPlanGroup 선택 변경 | Plan Group 1개 | 연동 동작 확인 필요 | ClbPlanGroup_SelectedIndexChanged |
| TC-SCP0121-025 | 이벤트 | TC-005 조회 완료 | spdMain 셀 클릭 | Plan Group 셀 | 동작 확인 필요 | spdMain_CellClick |
| TC-SCP0121-026 | 이벤트 | TC-005 조회 완료 | 메인 spdMain 셀 더블클릭 | Plan Group 셀 | 동작 확인 필요 | SpdMain_CellDoubleClick(SCP0121_PlanGroupMaster InitEvent:321) |
| TC-SCP0121-027 | 이벤트 | TC-005 조회 완료, dtPlanGroup 적재 | Plan Group 이름 복사 후 spdMain Plan Group 셀에 붙여넣기 | dtPlanGroup NAME 과 같은 문자열 | 셀 값이 dtPlanGroup CODE 로 바뀜 | SpdMain_ClipboardPasted:958 |
| TC-SCP0121-028 | 이벤트 | TC-005 조회 완료 | dtPlanGroup 에 없는 이름 붙여넣기 | 없는 문자열 | 처리 결과 확인 필요(FirstOrDefault 결과 없음) | SpdMain_ClipboardPasted |
| TC-SCP0121-029 | 이벤트 | Plan Group Info 조회 완료 | spdMain Owner* 셀 더블클릭 | OWNER 셀 | Multi Owner Set 열림 여부 확인함 | SpdMain_CellDoubleClick(SCP0121_PlanGroupInfoPopup InitEvent:164) |
| TC-SCP0121-030 | 이벤트 | Plan Group Info 열림 | 팝업 닫기 | 없음 | 메인 Plan Group Master 재조회 여부 확인함 | SCP0121_PlanGroupInfoPopup_FormClosing |
| TC-SCP0121-031 | 이벤트 | TC-008 조회 완료 | spdBase 행 더블클릭 | 사용자 1행 | spdUser 로 행 이동 여부 확인함 | spdBase_CellDoubleClick |
| TC-SCP0121-032 | 이벤트 | spdUser 1행 이상 | spdUser 행 더블클릭 | 사용자 1행 | spdBase 로 행 이동 여부 확인함 | spdUser_CellDoubleClick |
| TC-SCP0121-033 | 이벤트 | spdBase 행 선택 | btnRight 클릭 | 사용자 1행 | 이동 방향 확인, spdUser 에 UserID, UserName, DEPT_NAME_KO, SORT_ORDER_NO, USER_SELECTABLE_FLAG, USER_NAME_EN 값 대입 여부 확인함 | btnRight_Click, SetTitleSet 420~425 |
| TC-SCP0121-034 | 이벤트 | spdUser 행 선택 | btnLeft 클릭 | 사용자 1행 | 이동 방향 확인함 | btnLeft_Click |
| TC-SCP0121-035 | 이벤트 | spdUser 2행 이상 | spdUser 행 끌어 순서 변경 | USER_SELECTABLE_FLAG 값 다른 2행 | USER_SELECTABLE_FLAG 값에 따른 이동 허용 조건 확인함 | spdUser_RowDragMove:542 |
| TC-SCP0121-036 | 이벤트 | spdUser 1행 이상 | spdUser 버튼 셀 클릭 | SUB_TOTAL_FLAG 컬럼 | Owner User 시트에 SUB_TOTAL_FLAG 컬럼 존재 여부, 동작 확인함 | spdUser_ButtonClicked:521 |
| TC-SCP0121-037 | 이벤트 | spdUser 1행 이상 | usrButtonList1 버튼 클릭 | 선택 사용자 2명 | Plan Group Info OWNER, OWNER_NAME 반환 여부와 다건 연결 형식 확인함 | usrButtonList1_UsrButtonList_Click_Detected |
| TC-SCP0121-038 | 그리드 | division 81 계정 | 메인 열기 | 없음 | spdMain 컬럼 11개 표시: DIVISION_ID(Div.), FACTORY_ID(BLD ID), FACTORY_NAME(BLD Name), LINE_ID(Line ID), LINE_NAME(Line Name), OPERATION_ID(Operation ID), OPMZ_PLAN_GR_ID(Plan Group), OPMZ_PLAN_GR_ITEM_ID(Model), PLANT_ID(Plant), PRE_PLAN_GR_ID(Pre_Plan Group), PRE_PLAN_GR_ITEM_ID(Pre_Model). 헤더 NoteIndicatorColor Red | Plan Group Master, SetSheetHeaderColumnSCP@SetSpreadInit:306 |
| TC-SCP0121-039 | 그리드 | division 81 계정 | Plan Group Info 열기 | 없음 | spdMain 컬럼 8개 표시: CREATED_BY(Create User), OPMZ_PLAN_GR_DESC(Desc.), OPMZ_PLAN_GR_ID(Plan Group ID), OPMZ_PLAN_GR_NAME(Plan Group Name*), OPMZ_TGT_DIVS_CD(Type*), OWNER(Owner*), OWNER_NAME(Owner Name), VALID_YN(Valid*) | PlanGroupInfoPopup, SetSheetHeaderColumn@InitSpread:155 |
| TC-SCP0121-040 | 그리드 | Multi Owner Set 열림 | spdBase, spdUser 헤더 확인 | 없음 | 컬럼 목록을 DMF0000 결과와 대조함. SCP0121 메타 행 없음, PROGRAM_ID 확인 필요 | Owner Base, Owner User, DM.DMF0000_GET_COMMON_SPREAD_TITLE |
| TC-SCP0121-041 | division | division 14개 계정 준비 | division 별로 메인 열기 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 14개 division 에서 spdMain 컬럼 11개 같음 | Plan Group Master, grid_effective.csv |
| TC-SCP0121-042 | division | division 14개 계정 준비 | division 별로 Plan Group Info 열기 | division 14개 | 14개 division 에서 spdMain 컬럼 8개 같음 | PlanGroupInfoPopup, grid_effective.csv |
| TC-SCP0121-043 | 권한 | TB_FX_GroupMenuAuth 3행 그룹별 계정 | 그룹별로 메인 열어 FindButton, SaveButton 사용 | 그룹 3개 | 그룹별 버튼 활성 상태를 메타 값과 대조함. 메타 값 확인 필요 | TB_FX_GroupMenuAuth, SCP.SCP0121_SAVE_PLAN_GROUP_LINE |
| TC-SCP0121-044 | 권한 | 그룹 다른 계정 2개 | 메인 열기 | NowGroupID 값 2개 | NowGroupID 값에 따른 화면 차이 확인함 | Form_Load(SCP0121_PlanGroupMaster), InitControls:146 |
| TC-SCP0121-045 | 권한 | TB_FX_USERGROUPAUTHEXTENTION 데이터 있는 계정 | Multi Owner Set 에서 btnButtonList 조회 | 빈 txtSearch | spdBase 후보 사용자 범위를 TB_FX_USERGROUPAUTHEXTENTION 와 대조함 | SCP.SCP0121_GET_OWNER_DATA_POPUP, SP SCP0121_GET_OWNER_DATA_POPUP |

# SCP0048 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0048-001 | 초기화 | 로그인 완료 | 메뉴에서 SCP0048 열기 | 없음 | cboValid에 YesOrNo CODE, NAME 목록 표시됨 | Form_Load, InitControls:162, `biz:CommonData.YesOrNo` |
| TC-SCP0048-002 | 초기화 | 로그인 완료 | SCP0048 열기 | 없음 | LookupCommon 공통코드 응답 수신함. 바인딩 컨트롤 확인 필요 | Form_Load, InitControls:164, `biz:CommonData.CommonDataList` code=LookupCommon, UP_FX_GetCommonDataList |
| TC-SCP0048-003 | 초기화 | 로그인 완료 | SCP0048 열기 | 없음 | PERIOD_ 또는 PERIOD_DEFAULT 코드 응답 수신함. 사용처 확인 필요 | Form_Load, InitControls:169, SetChangedPeriod:427, `biz:CommonData.CommonDataList` |
| TC-SCP0048-004 | 초기화 | 로그인 완료 | SCP0048 열기 | 없음 | clbPlantSite에 PlantSiteByDivision 목록 표시됨 | Form_Load, SetChangedControl:195, `biz:CommonData.CommonDataList` code=PlantSiteByDivision |
| TC-SCP0048-005 | 그리드 | 화면 열림 | spdMain 헤더 확인 | 없음 | 표시 컬럼 14개: Division*, Sales Site Code, Project, Model*, Nick Name, Plant Site*, Priority*, FROM*, TO*, Valid*, Created By, Creation Date, Last Updated By, Last Update Date | 시트 Main, InitSpread:217 SetSheetHeaderColumn, SCM_MST_SHEET_COLUMNS |
| TC-SCP0048-006 | 그리드 | 화면 열림 | spdMain 숨김 컬럼 확인 | 없음 | 숨김 17개: ACTION_FLAG_DIV, IS_PASS_N1~N7, OPERATION_GROUP, OPERATION_GROUP_NAME, ORG_FROM_YYYYMMDD, ORG_TO_YYYYMMDD, ORG_VALID_YN, PLANT_SITE_ID_B, PRIORITY_SEQ, ROW_COLOR_INDEX, TACT_TIME_FLAG | 시트 Main, grid_effective.csv |
| TC-SCP0048-007 | division | 화면 열림 | clbDivision에서 Division 선택 변경 | Division 81 | clbPlantSite 목록 다시 조회됨 | ClbDivision_SelectedIndexChanged, SetChangedControl:195, `biz:CommonData.CommonDataList` code=PlantSiteByDivision |
| TC-SCP0048-008 | division | division 14종 사용자 준비 | division마다 로그인 후 SCP0048 열고 spdMain 헤더 확인 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 14종 표시 컬럼 14개로 같음 | 시트 Main, SCM_MST_SHEET_COLUMNS, grid_effective.csv |
| TC-SCP0048-009 | 조회 | 조회 대상 데이터 있음 | clbDivision, clbPlantSite, cboValid, cboOperationGroup, txtItemId 입력 후 조회 버튼 클릭 | Division 81, Valid Y | spdMain에 결과 행 표시됨 | FindButton, FindData:371, `SCP.SCP0048_GET_ProjectRoute_Warranty`, SCP0048_GET_PROJECTROUTE_WARRANTY, 시트 Main |
| TC-SCP0048-010 | 조회 | 없는 Model 값 준비 | txtItemId에 없는 값 입력 후 조회 | Model ZZZZ | spdMain 0행 표시됨. 오류 없음 | FindData:371, `SCP.SCP0048_GET_ProjectRoute_Warranty`, SCP0048_GET_PROJECTROUTE_WARRANTY |
| TC-SCP0048-011 | 조회 | SP 오류 상황 준비 | 조회 실행 | DB 연결 끊김 상태 | 오류 메시지 표시되고 spdMain 기존 값 유지됨. 문구 확인 필요 | `SCP.SCP0048_GET_ProjectRoute_Warranty`, SCP0048_GET_PROJECTROUTE_WARRANTY |
| TC-SCP0048-012 | 저장 | 조회 결과 있음 | spdMain에서 PRIORITY 수정 후 저장 버튼 클릭 | PRIORITY 2 | SCM_MST_SITE_ITEM_PRIORITY 갱신되고 FindData 재조회로 수정값 표시됨 | SaveButton, SaveData:598, `SCP.SCP0048_SAVE_PROJECTROUTE_Warranty`, SCP0048_SAVE_PROJECTROUTE_WARRANTY, `SCP.SCP0048_GET_ProjectRoute_Warranty` |
| TC-SCP0048-013 | 저장 | 신규 행 입력 완료 | InsertRow로 행 추가, 필수 7개 입력 후 저장 | Division, Model, Plant Site, Priority, FROM, TO, Valid | SCM_MST_SITE_ITEM MERGE, SCM_MST_SITE_ITEM_PRIORITY INSERT, SCM_MST_SITE_ITEM_H, SCM_MST_SITE_ITEM_PRIORITY_H, SCM_SYS_LOG_BATCH 행 생김 | `SCP.SCP0048_SAVE_PROJECTROUTE_Warranty`, SCP0048_SAVE_PROJECTROUTE_WARRANTY, PR_SCM_MST_SITE_ITEM_HIST, PR_SCM_MST_SITE_ITEM_PRIORITY_HIST |
| TC-SCP0048-014 | 저장 | SP 오류 상황 준비 | 필수 컬럼 비운 행 저장 | PRIORITY 빈값 | 오류 메시지 표시되고 재조회하지 않음. 문구와 검사 위치 확인 필요 | `SCP.SCP0048_SAVE_PROJECTROUTE_Warranty`, SCP0048_SAVE_PROJECTROUTE_WARRANTY |
| TC-SCP0048-015 | 그리드 | 시트 Main 잠금 아님 | 행 추가 후 DIVISION_ID 셀 클릭 | 없음 | DIVISION_ID 콤보에 GetDivisionWithoutEE 목록 표시됨. EE 포함 여부 확인 필요 | InsertRow:453, 시트 Main |
| TC-SCP0048-016 | 이벤트 | Division 값 있는 행 | spdMain ITEM_ID 셀에 Model 입력 | 존재하는 Model | nick_name 조회되고 PLANT_SITE_ID 콤보 다시 설정됨 | spdMain_Change:863, 872, 시트 Main |
| TC-SCP0048-017 | 이벤트 | Division, Model 값 있는 행 | spdMain PLANT_SITE_ID 셀 값 변경 | Plant Site 값 | PLANT_SITE_ID 콤보 다시 설정됨 | spdMain_Change:926 |
| TC-SCP0048-018 | 이벤트 | Division 빈 행, 셀 잠금 아님 | spdMain PLANT_SITE_ID 셀 클릭 | 없음 | 빈 콤보 표시됨 | SpdMain_CellClick:976 |
| TC-SCP0048-019 | 이벤트 | Division 있는 행, 셀 잠금 아님 | spdMain PLANT_SITE_ID 셀 클릭 | 없음 | ElecRoutePlantByOperation 목록 콤보 표시됨. 클릭 중 spdMain_Change 미실행 | SpdMain_CellClick:995, 967, 1008 |
| TC-SCP0048-020 | 그리드 | Division, Model 값 있는 행 | PLANT_SITE_ID 셀에 값 붙여넣기 | Plant Site 값 | 콤보 다시 설정되고 붙여넣기 중 spdMain_Change 미실행 | SpdMain_ClipboardPasted:703, 712, 714, spdMain_Change |
| TC-SCP0048-021 | 이벤트 | 화면 열림 | cboOperationGroup 값 변경 | Operation Group 값 | 동작 확인 필요 | cboOperationGroup_SelectedIndexChanged |
| TC-SCP0048-022 | 이벤트 | 조회 결과 있음 | 메인 spdMain 셀 더블클릭 | 없음 | 동작 확인 필요 | spdMain_CellDoubleClick, InitControls:176 |
| TC-SCP0048-023 | 이벤트 | 화면 열림 | btnItemId 클릭, 팝업에서 Model 선택 | Model 값 | txtItemId에 sItemId 표시됨. 팝업 연결 확인 필요 | btnItemId_Click:327 |
| TC-SCP0048-024 | 초기화 | btnItemId 클릭 | 팝업 열림 확인 | sItemId | ItemPopup 헤더 생성, txtItemID에 sItemId, clbDivision, clbScmSite, clbTeam, clbEndCustomer 비활성, txtProject 활성 | Form_Load, GetSpdTitle:422, `DM_H.DM0000_GET_COMMON_SPREAD_TITLE`, DM0000_GET_COMMON_SPREAD_TITLE |
| TC-SCP0048-025 | 조회 | 팝업 열림 | txtProject 입력 후 btnButtonList 조회 클릭 | Project 값 | 팝업 spdMain에 Model 목록 표시됨 | btnButtonList_UsrButtonList_Click_Detected, FindData:339, `DM_H.SCM0002_GET_ITEM_BY_DIVISION_POPUPEx`, SCM0002_GET_ITEM_BY_DIVISION_POPUPEx |
| TC-SCP0048-026 | 조회 | 팝업 열림 | txtItemID에 Model 입력 후 키 입력 | Model 값 | 조회 실행되어 목록 표시됨. 키 조건 확인 필요 | txtItemID_KeyDown, FindData:339, `DM_H.SCM0002_GET_ITEM_BY_DIVISION_POPUPEx` |
| TC-SCP0048-027 | 조회 | 팝업 열림 | txtItemID에 없는 값 입력 후 조회 | Model ZZZZ | 팝업 spdMain 0행 표시됨. 오류 없음 | `DM_H.SCM0002_GET_ITEM_BY_DIVISION_POPUPEx`, SCM0002_GET_ITEM_BY_DIVISION_POPUPEx |
| TC-SCP0048-028 | division | 팝업 열림 | clbDivision 값 변경 | Division 81 | clbScmSite 목록 다시 조회됨 | clbDivision_SelectedIndexChanged, GetDivisionbyScmSite:515, `SCM.SCM0001_GET_SITE_BY_DIVISION`, SCM0001_GET_SITE_BY_DIVISION |
| TC-SCP0048-029 | 이벤트 | 팝업 조회 결과 있음 | 팝업 spdMain 행 더블클릭 | 없음 | 선택 Model 반환 후 팝업 닫힘. 동작 확인 필요 | spdMain_CellDoubleClick, InitializeComponent:504 |
| TC-SCP0048-030 | 초기화 | 팝업 열림 | clbDivision 목록 출처 확인 | 없음 | 목록 출처 확인 필요. GetDivision 호출 경로 없음 | GetDivision:501, `SCM.SCM0001_GET_DIVISION`, SCM0001_GET_DIVISION |
| TC-SCP0048-031 | 초기화 | 팝업 열림 | clbTeam 목록 확인 | 없음 | clbTeam 비활성. 목록 출처 확인 필요 | GetTeambyDivision:532, `SCM.SCM0001_GET_TEAM_BY_DIVISION`, SCM0001_GET_TEAM_BY_DIVISION |
| TC-SCP0048-032 | 초기화 | 팝업 열림 | clbEndCustomer 목록 확인 | 없음 | clbEndCustomer 비활성. 목록 출처 확인 필요 | GetEndCustomerbyDivision:546, `SCM.SCM0001_GET_CUSTOMER_BY_DIVISION`, SCM0001_GET_CUSTOMER_BY_DIVISION |
| TC-SCP0048-033 | 권한 | 그룹별 사용자 4종 준비 | 그룹마다 SCP0048 열고 조회, 행 추가, 저장 버튼 확인 | TB_FX_GroupMenuAuth 4행 그룹 | 그룹별 버튼 노출이 TB_FX_GroupMenuAuth 값과 같음. 값 확인 필요 | FindButton, SaveButton, InsertRow, 시트 Main |
| TC-SCP0048-034 | 권한 | 그룹이 다른 사용자 2명 | 각 사용자로 팝업 열고 조건 확인 | NowGroupID 2종 | 조건 기본값 차이 확인 필요 | 팝업 InitControls:217, 223, 230, Form_Load |

# SCP0123 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0123-001 | 초기화 | SCP0123 메뉴 권한 있는 사용자 로그인 | SCP0123 화면 열기 | 없음 | cboDivision, cboPlanGroup, cboPlanDate, dpPlanDate_Days 표시됨. dpPlanDate_Days = 오늘 날짜. spdMain, spdSub 빈 시트 표시됨 | Form_Load (.ctor:134), RefreshPlanDate:230 |
| TC-SCP0123-002 | 초기화 | 필드 초기화 dtDivision_GM 실행 시점 확인 뒤 수행 | SCP0123 화면 열기 → cboDivision 목록 펼침 | 없음 | cboDivision 에 LookupCommon 목록 표시됨. 마스터 코드 값 확인 필요 | biz:CommonData.CommonDataList (dtDivision_GM:59), UP_FX_GetCommonDataList |
| TC-SCP0123-003 | 조회 | Plan Group 에 Activity 데이터 있음 | cboDivision, cboPlanGroup, cboPlanDate 선택 → 조회 | Division, Plan Group, Plan Date 값 (시험 데이터 확인 필요) | spdMain 에 Plan Control 시트 행 표시됨. 행 수 = SP 결과 행 수 | FindButton → FindData_Main → GetDataSet_Main, SCP.SCP0123_GET_PLAN_CONTROL, SCP0123_GET_PLAN_CONTROL, Plan Control |
| TC-SCP0123-004 | 조회 | 선택 조건에 SCP_OPMZ_PLAN_CTRL_ACTV_M 행 없음 | cboPlanGroup 에 데이터 없는 그룹 선택 → 조회 | 데이터 없는 Plan Group | spdMain 0행. 메시지 문구 확인 필요 | SCP.SCP0123_GET_PLAN_CONTROL, SCP0123_GET_PLAN_CONTROL, Plan Control |
| TC-SCP0123-005 | 조회 | SP 오류 상태 재현 (권한 회수 등, 방법 확인 필요) | 조회 | 정상 조건 | 오류 메시지 표시, spdMain 기존 값 유지 여부 AS-IS 동작 확인 필요 | SCP.SCP0123_GET_PLAN_CONTROL, SCP0123_GET_PLAN_CONTROL |
| TC-SCP0123-006 | 그리드 | TC-003 조회 완료 | spdMain 헤더 확인 | 없음 | 헤더 22개 표시됨: ACTION_NAME, Action, CONFIRM_YN, Detail, Div., Update Time, Update User, Link, LINK_ADDRESS, Activity Code, Activity Name, OPMZ_ACTV_RUN_STAT_CD, OPMZ_ACTV_RUN_STAT_NAME, Seq., Plan Group ID, Plan Gr., Plan ID, OPMZ_PLAN_ID_INDP_YN, Process CD, Type, OPTION_YN, Plan Date. 헤더 1행, 전체 체크 없음 | Plan Control, SetSheetHeaderColumnSCP@InitSpread:305, SCM_MST_SHEET_COLUMNS |
| TC-SCP0123-007 | 그리드 | TC-003 조회 완료 | spdMain 에서 헤더=컬럼명 7건 표시 여부 확인 | 없음 | ACTION_NAME, CONFIRM_YN, LINK_ADDRESS, OPMZ_ACTV_RUN_STAT_CD, OPMZ_ACTV_RUN_STAT_NAME, OPMZ_PLAN_ID_INDP_YN, OPTION_YN 숨김 여부를 AS-IS 화면과 대조함 | Plan Control, grid_effective.csv |
| TC-SCP0123-008 | 그리드 | TC-009 수행 완료 | spdSub 헤더 확인 | 없음 | 헤더 7개 표시됨: Details, End Date, Plan ID, Step, Progress, Start Date, Status. 헤더 1행 | Status, SetSheetHeaderColumn@InitSpread:313, SCM_MST_SHEET_COLUMNS |
| TC-SCP0123-009 | 이벤트 | TC-003 조회 완료 | spdMain 행의 상태 조회 대상 셀 클릭 (분기 컬럼 확인 필요) | 클릭 행 OPMZ_PLAN_ID | spdSub 에 해당 Plan 엔진 진행 행 표시됨. spdMain 재조회됨 | SpdMain_CellClick → FindData_Sub, SCP.SCP0123_GET_PLAN_ENGINE_RUN, SCP0123_GET_PLAN_ENGINE_RUN, Status |
| TC-SCP0123-010 | 조회 | 엔진 실행 이력 없는 Plan 행 | spdMain 해당 행 셀 클릭 | 실행 이력 없는 OPMZ_PLAN_ID | spdSub 0행 | SCP.SCP0123_GET_PLAN_ENGINE_RUN, SCP0123_GET_PLAN_ENGINE_RUN, Status |
| TC-SCP0123-011 | 저장 | 실행 가능한 Activity 행 있음 | spdMain 실행 대상 셀 클릭 (CONFIRM 후보, 확인 필요) | 클릭 행 OPMZ_PLAN_GR_ID, OPMZ_ACTV_CD | SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M 행 INSERT 또는 UPDATE, SCP_OPMZ_PLAN_CTRL_ACTV_M UPDATE, SCM_SYS_LOG_BATCH 로그 INSERT 확인. spdMain 재조회 후 OPMZ_ACTV_RUN_STAT_CD 값 변경됨 | SpdMain_CellClick → SaveData:733, SCP.SCP0123_SAVE_PLAN_CTRL_ACTV_RUN, SCP0123_SAVE_PLAN_CTRL_ACTV_RUN, Plan Control |
| TC-SCP0123-012 | 저장 | 하위 SP 오류 재현 조건 확인 필요 | spdMain 실행 대상 셀 클릭 | 오류 유발 Activity | 오류 메시지 표시, 쓰기 21개 테이블 롤백 여부 AS-IS 동작 확인 필요 | SCP.SCP0123_SAVE_PLAN_CTRL_ACTV_RUN, SCP0123_SAVE_PLAN_CTRL_ACTV_RUN |
| TC-SCP0123-013 | division | 하위 EXEC PR_SCP_OPT_ENG_OUTPUT_TRANS_ANL, _SMALL, _EE, _ESS, _GM_A, _GM_EE 선택 조건 확인 뒤 수행 | 조건별 Activity 행에서 실행 셀 클릭 | 분기 조건별 Plan Group 1건씩 | 조건에 맞는 하위 SP 1개 실행 로그가 SCM_SYS_LOG_BATCH 에 남음 | SCP.SCP0123_SAVE_PLAN_CTRL_ACTV_RUN, SCP0123_SAVE_PLAN_CTRL_ACTV_RUN |
| TC-SCP0123-014 | 권한 | 이동 대상 화면 메뉴 권한 있는 사용자 | spdMain 이동 대상 셀 클릭 (LINK 후보, 확인 필요) | 클릭 행 LINK_ADDRESS | 대상 화면 열림 | SpdMain_CellClick → GoPage:816, MenuContainer.UP_FX_GetGSCMAuthenticationMenuList, UP_FX_GetGSCMAuthenticationMenuList |
| TC-SCP0123-015 | 권한 | 이동 대상 화면 메뉴 권한 없는 사용자 | spdMain 이동 대상 셀 클릭 | 클릭 행 LINK_ADDRESS | 화면 안 열림. 메시지 문구 확인 필요 | MenuContainer.UP_FX_GetGSCMAuthenticationMenuList, UP_FX_GetGSCMAuthenticationMenuList, TB_FX_GROUPMENUAUTH |
| TC-SCP0123-016 | 이벤트 | TC-003 조회 완료 | spdMain 행 더블클릭 | 더블클릭 행 | spdSub 재조회, 이어서 spdMain 재조회됨. SP 호출 2회 | SpdMain_CellDoubleClick → FindData_Sub → GetDataSet_Main, SCP.SCP0123_GET_PLAN_ENGINE_RUN, SCP.SCP0123_GET_PLAN_CONTROL, Status, Plan Control |
| TC-SCP0123-017 | 이벤트 | TC-003 조회 완료, 콤보 셀 컬럼 확인 필요 | spdMain 콤보 셀 값 변경 | 변경 값 | spdMain 재조회됨 | SpdMain_ComboSelChange → GetDataSet_Main, SCP.SCP0123_GET_PLAN_CONTROL, SCP0123_GET_PLAN_CONTROL |
| TC-SCP0123-018 | 이벤트 | TC-003 조회 완료 | spdMain 셀 선택 뒤 키 입력 | 키 값 확인 필요 | 엔드포인트 호출 없음. 처리 내용 AS-IS 대조 확인 필요 | SpdMain_KeyPress (InitEvent:154) |
| TC-SCP0123-019 | 이벤트 | 엔진 실행 중 Plan 있음, timerStatus 시작 조건 확인 필요 | 화면 띄운 채 Interval 이상 대기 | 없음 | spdSub, spdMain 주기 재조회됨. 엔진 상태 변경이 화면에 반영됨 | CheckEngineStatus (timerStatus.Tick, InitEvent:157), SCP.SCP0123_GET_PLAN_ENGINE_RUN, SCP.SCP0123_GET_PLAN_CONTROL |
| TC-SCP0123-020 | 이벤트 | 화면 열림 | cboDivision 값 변경 | Division 코드 2개 | cboPlanGroup 목록이 선택 Division 기준으로 바뀜. RefreshPlanGroupByDivision:211 연결 확인 필요 | cboDivision_SelectedIndexChanged (InitControls:203) |
| TC-SCP0123-021 | 이벤트 | cboDivision 선택됨 | cboPlanGroup 값 변경 | Plan Group 2개 | cboPlanDate 목록 재구성됨. RefreshPlanDate:220 연결 확인 필요 | CboPlanGroup_SelectedIndexChanged (InitControls:204) |
| TC-SCP0123-022 | 이벤트 | cboPlanGroup 선택됨 | cboPlanDate 값 변경 | Plan Date 2개 | RefreshPlanID:245, 246, 259 실행 여부와 결과 확인 필요 | CboPlanDate_SelectedIndexChanged (InitControls:205) |
| TC-SCP0123-023 | 이벤트 | dpPlanDate_Days 표시 조건 확인 필요 | dpPlanDate_Days 날짜 변경 | 오늘 -1일 | 처리 결과 AS-IS 대조 확인 필요 | DpPlanDate_Days_ValueChanged (InitControls:206) |
| TC-SCP0123-024 | 권한 | GetPlanGroupByUserID 호출 진입점 확인 뒤 수행 | 사용자 그룹 2개로 각각 로그인 → cboPlanGroup 목록 확인 | NowGroupID 2개 | 그룹별 Plan Group 목록이 SP 결과와 같음 | GetPlanGroupByUserID:338, SCP.SCP0121_GET_SEARCH_INFO, SCP0121_GET_SEARCH_INFO |
| TC-SCP0123-025 | 권한 | TB_FX_GroupMenuAuth SCP0123 3건 값 확인 뒤 수행 | 그룹별 사용자로 화면 열기, 조회, 실행 셀 클릭, Create Plan | 그룹 3개 | 그룹별 C/R/U/D 값대로 조회, 저장 허용 여부 일치. 값 확인 필요 | TB_FX_GroupMenuAuth, SCP.SCP0123_SAVE_PLAN_CTRL_ACTV_RUN, SCP.SCP0123_SAVE_PLAN_ID_CREATE |
| TC-SCP0123-026 | division | 14개 division 사용자 준비 | division별로 조회 → spdMain, spdSub 헤더 수 확인 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 14개 division 전부 Plan Control 22컬럼, Status 7컬럼 같음 | Plan Control, Status, SCM_MST_SHEET_COLUMNS (division 분기 코드 0건) |
| TC-SCP0123-027 | 초기화 | 팝업 여는 지점 확인 필요 | Plan ID 생성 팝업 열기 → cboProdCd, cboShipCd, cboParameter 목록 펼침 | 없음 | LookupCommon CODE, NAME 목록 표시됨. 콤보별 마스터 코드 확인 필요 | 팝업 Form_Load → InitControls:116, biz:CommonData.CommonDataList (dtSysProdCd:44, dtSysShipCd:45), UP_FX_GetCommonDataList |
| TC-SCP0123-028 | 초기화 | Plan Group 에 기준 계획 정보 있음 | Plan ID 생성 팝업 열기 | 메인 선택 Plan Group | txtFcstVersion, txtPlanGroup, txtHorizonStart, dpHorizonEnd, cboProdCd, cboProdPlanID, dpProdEnd, dpCellEnd, chkProdNoFrozen, chkCellNoFrozen, cboShipCd, cboShipPlanID, dpShipEnd, chkShipNoFrozen, cboParameter, txtDesc 값이 SP 결과 13컬럼과 일치. 컬럼 대응 확인 필요 | 팝업 Form_Load → GetInitInfo:276 → Set_PlanID_Info:206~233, SCP.SCP0123_GET_PLAN_ID_CREATE_INFO, SCP0123_GET_PLAN_ID_CREATE_INFO |
| TC-SCP0123-029 | 조회 | SCP0123_GET_PLAN_ID_CREATE_INFO 결과 0행 조건 | Plan ID 생성 팝업 열기 | 기준 정보 없는 Plan Group | Rows[0] 접근 처리 AS-IS 동작 확인 필요 | SCP.SCP0123_GET_PLAN_ID_CREATE_INFO, SCP0123_GET_PLAN_ID_CREATE_INFO, Set_PlanID_Info:206 |
| TC-SCP0123-030 | 초기화 | 팝업 생성자 2개 (.ctor:70, .ctor:86) 확인 | 각 생성 경로로 팝업 열기 | 없음 | 경로별 GetInitInfo 호출 1회. Form_Load 중복 실행 없음 | Form_Load (.ctor:70, .ctor:86), SCP.SCP0123_GET_PLAN_ID_CREATE_INFO |
| TC-SCP0123-031 | 저장 | TC-028 완료 | 입력값 확인 → btnCreatePlan 클릭 | cboProdCd, cboProdPlanID, dpProdEnd, dpCellEnd, cboShipCd, cboShipPlanID, dpShipEnd, cboParameter, txtDesc | SCP_OPMZ_PLAN_M 행 1건 INSERT, 새 Plan ID 번호 FN_ZERO_LPAD 형식. SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M 기록 확인 | BtnCreatePlan_Click → SaveData:533, SCP.SCP0123_SAVE_PLAN_ID_CREATE, SCP0123_SAVE_PLAN_ID_CREATE |
| TC-SCP0123-032 | 저장 | SP 오류 재현 조건 확인 필요 | btnCreatePlan 클릭 | 오류 유발 입력 | 오류 메시지 표시, SCP_OPMZ_PLAN_M INSERT 없음 확인. 문구 확인 필요 | SCP.SCP0123_SAVE_PLAN_ID_CREATE, SCP0123_SAVE_PLAN_ID_CREATE |
| TC-SCP0123-033 | 이벤트 | 팝업 열림 | btnClose 클릭 | 없음 | 엔드포인트 호출 없음. 팝업 종료 여부 확인 (본문 미추출) | BtnClose_Click (InitEvent:293) |
| TC-SCP0123-034 | 이벤트 | 팝업 열림 | cboProdCd 값 변경 | 기준 코드 2개 | 엔드포인트 호출 없음. cboProdPlanID 등 연동 결과 AS-IS 대조 확인 필요 | CboProdCd_SelectedIndexChanged (InitEvent:296) |
| TC-SCP0123-035 | 이벤트 | 팝업 열림 | cboShipCd 값 변경 | 기준 코드 2개 | 엔드포인트 호출 없음. cboShipPlanID 등 연동 결과 AS-IS 대조 확인 필요 | CboShipCd_SelectedIndexChanged (InitEvent:297) |
| TC-SCP0123-036 | 이벤트 | 팝업 열림 | chkProdNoFrozen 체크, 해제 | 체크 Y, N | dpProdEnd, txtProdStart 활성 상태 변경 여부 AS-IS 대조 확인 필요 | ChkProdNoFrozen_CheckedChanged (InitEvent:299) |
| TC-SCP0123-037 | 이벤트 | 팝업 열림 | chkCellNoFrozen 체크, 해제 | 체크 Y, N | dpCellEnd, txtCellStart 활성 상태 변경 여부 AS-IS 대조 확인 필요 | ChkCellNoFrozen_CheckedChanged (InitEvent:300) |
| TC-SCP0123-038 | 이벤트 | 팝업 열림 | chkShipNoFrozen 체크, 해제 | 체크 Y, N | dpShipEnd, txtShipStart 활성 상태 변경 여부 AS-IS 대조 확인 필요 | ChkShipNoFrozen_CheckedChanged (InitEvent:301) |

- 이벤트 핸들러 17개, 엔드포인트 8개, 시트 2개(Plan Control, Status)가 근거 열에 1건 이상 있음
- 주석 처리된 호출 0건이라 제외 대상 없음
- 분기 컬럼, Interval, 메시지 문구가 미추출인 TC는 사전조건이나 기대결과에 '확인 필요'를 적었음. AS-IS 원문 확인 뒤 입력값을 정함

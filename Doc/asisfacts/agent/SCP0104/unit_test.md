# SCP0104 단위테스트

## 엔드포인트 ID

- E01 `SCP.SCP0104_CHECK_NAME_ON_DUMMY_CODE`
- E02 `SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR`
- E03 `biz:CommonData.YesOrNo`
- E04 `SCP.SCP0104_GET_SPREAD_TITLE`
- E05 `SCP.SCP0104_ADD_CAPA_NEW_VERSION`
- E06 `SCP.SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_ELTR|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR`
- E07 `SCP.SCP0104_GET_CAPA_LINE_SOP_ASSEMBLY|SCP.SCP0104_GET_CAPA_LINE_SOP_ELTR`
- E08 `SCP.SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY`
- E09 `SCP.SCP0104_SAVE_CAPA_LINE_ASSIGN_ELTR`
- E10 `SCP.SCP0104_SAVE_CAPA_LINE_SOP_ASSEMBLY|SCP.SCP0104_SAVE_CAPA_LINE_SOP_ELTR`
- E11 `XIF_DW.DW0105_GET_RESULT`
- E12 `SCP.SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_ELTR|SCP.SCP0104_GET_CAPA_LINE_SOP_ASSEMBLY|SCP.SCP0104_GET_CAPA_LINE_SOP_ELTR|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR|SCP.SCP0104_GET_CAPA_LINE_ASSEMBLY|SCP.SCP0104_GET_CAPA_LINE_ELTR`

주석 처리 호출 3건(4713, 4830, 6050)은 테스트 대상에서 제외함.

## 테스트 케이스

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0104-001 | 초기화 | SCP0104 메뉴 권한 있음 | SCP0104_CAPA_Line_Assign 화면을 엶. cboValid 목록 확인 | 없음 | cboValid 에 YesOrNo 목록(CODE, NAME) 바인딩됨 | `Form_Load`, RefreshValid:1737, E03 `biz:CommonData.YesOrNo` |
| TC-SCP0104-002 | 초기화 | TC-001 과 같음 | 화면을 열고 tabAssign 의 spdAssign 헤더 확인 | 없음 | ASSEMBLY, ELTR 시트 헤더 3행 생성. 메타 컬럼 뒤에 날짜 컬럼 붙음. 날짜 컬럼 수는 SP 결과 행 수와 같음 | `Form_Load`, GetSpdTitleAssign:2094, E04 `SCP.SCP0104_GET_SPREAD_TITLE`, SP SCP0104_GET_SPREAD_TITLE, 시트 ASSEMBLY, ELTR |
| TC-SCP0104-003 | 초기화 | TC-001 과 같음 | tabSOP 를 누르고 spdSOP 헤더 확인 | 없음 | SOP_ASSEMBLY, SOP_ELTR 시트 헤더 1행. 표시 컬럼 20개 | AddSheet 2067, 2068, 시트 SOP_ASSEMBLY, SOP_ELTR |
| TC-SCP0104-004 | 초기화 | SCP0104_CAPA_Line 여는 경로 확인됨 | SCP0104_CAPA_Line 을 엶 | 없음 | spdAssign 에 LINE 시트만 Visible. 조회 결과 표시됨. rgrpDivisionType Enabled false | `Form_Load`, SetQueryInfoGet:826, InitSpread:566, E12 `SCP.SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_ELTR\|SCP.SCP0104_GET_CAPA_LINE_SOP_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_SOP_ELTR\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR\|SCP.SCP0104_GET_CAPA_LINE_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_ELTR`, 시트 LINE |
| TC-SCP0104-005 | 초기화 | SCP0104_CAPA_Line_Assign_Model 여는 경로 확인됨 | SCP0104_CAPA_Line_Assign_Model 을 엶 | 없음 | spdAssign 에 조회 결과 표시됨 | `Form_Load`, SetQueryInfoGet:1084, E02 `SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR` |
| TC-SCP0104-006 | 이벤트 | 화면 열림 | cboDivision 값을 바꿈 | division 81 → 82 | E04 호출, spdAssign 헤더와 날짜 컬럼 다시 만듦 | `cboDivision_SelectedIndexChanged`, BeforeFindDataAssign, E04 `SCP.SCP0104_GET_SPREAD_TITLE` |
| TC-SCP0104-007 | 이벤트 | 화면 열림, cboVersion 목록 2건 이상 | cboVersion 값을 바꿈 | 버전 값 확인 필요 | E04 호출, 헤더 다시 만듦 | `cboVersion_SelectedIndexChanged`, E04 `SCP.SCP0104_GET_SPREAD_TITLE` |
| TC-SCP0104-008 | 이벤트 | 화면 열림, cboVersionSeq 목록 2건 이상 | cboVersionSeq 값을 바꿈 | 순번 값 확인 필요 | E04 호출, 헤더 다시 만듦 | `cboVersionSeq_SelectedIndexChanged`, E04 `SCP.SCP0104_GET_SPREAD_TITLE` |
| TC-SCP0104-009 | division | 화면 열림 | rgrpDivisionType 을 바꾼 뒤 조회 | ASSEMBLY → ELTR | E04 호출. 조회 때 spdAssign 이 ELTR 시트로 바뀌고 LANE_QTY 표시됨. 항목 값과 시트 연결 확인 필요 | `rgrpDivisionType_SelectedIndexChanged`, E04 `SCP.SCP0104_GET_SPREAD_TITLE`, 시트 ASSEMBLY, ELTR |
| TC-SCP0104-010 | 이벤트 | 화면 열림 | btnColumn 클릭 | 없음 | E04 호출, 헤더 다시 만듦 | `btnColumn_Click`, E04 `SCP.SCP0104_GET_SPREAD_TITLE` |
| TC-SCP0104-011 | 이벤트 | 화면 열림 | clbSite 항목 선택을 바꿈 | Site 1건 선택 | 오류 없이 처리됨. clbPlant 목록 갱신 여부 확인 필요 | `clbSite_SelectedIndexChanged` |
| TC-SCP0104-012 | 이벤트 | clbSite 선택됨 | clbPlant 항목 선택을 바꿈 | Plant 1건 선택 | 오류 없이 처리됨. clbFactory 목록 갱신 여부 확인 필요 | `clbPlant_SelectedIndexChanged` |
| TC-SCP0104-013 | 이벤트 | clbPlant 선택됨 | clbFactory 항목 선택을 바꿈 | Building 1건 선택 | 오류 없이 처리됨. clbLine 목록 갱신 여부 확인 필요 | `clbFactory_SelectedIndexChanged` |
| TC-SCP0104-014 | 이벤트 | clbFactory 선택됨 | clbLine 항목 선택을 바꿈 | Line 1건 선택 | 오류 없이 처리됨. 후속 처리 확인 필요 | `clbLine_SelectedIndexChanged` |
| TC-SCP0104-015 | 이벤트 | 화면 열림 | clbOperation 항목 선택을 바꿈 | Operation 1건 선택 | 오류 없이 처리됨. 후속 처리 확인 필요 | `clbOperation_SelectedIndexChanged` |
| TC-SCP0104-016 | 조회 | tabAssign, rgrpDivisionType ASSEMBLY | 조회조건 입력 후 조회 | cboDivision, cboVersion, cboVersionSeq, clbSite 값 확인 필요 | SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY 호출. ASSEMBLY 시트 메타 컬럼 20개와 날짜 컬럼에 값 표시됨 | FindButton, SetQueryInfoGetAssign:4633, E06 `SCP.SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_ELTR\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR`, 시트 ASSEMBLY |
| TC-SCP0104-017 | 조회 | tabAssign, rgrpDivisionType ELTR | 조회 | TC-016 과 같음 | SCP0104_GET_CAPA_LINE_ASSIGN_ELTR 호출. ELTR 시트 메타 컬럼 21개 표시, EQUIPMENT_ID, EQUIPMENT_NAME 숨김 | E06, SP SCP0104_GET_CAPA_LINE_ASSIGN_ELTR, 시트 ELTR |
| TC-SCP0104-018 | 조회 | tabSOP, ASSEMBLY | 조회 | TC-016 과 같음 | SCP0104_GET_CAPA_LINE_SOP_ASSEMBLY 호출. SOP_ASSEMBLY 시트에 SOP_DT 표시, SOP_DDN, SOP_YM 숨김 | FindButton, SetQueryInfoGetSOP:4666, E07 `SCP.SCP0104_GET_CAPA_LINE_SOP_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_SOP_ELTR`, 시트 SOP_ASSEMBLY |
| TC-SCP0104-019 | 조회 | tabSOP, ELTR | 조회 | TC-016 과 같음 | SCP0104_GET_CAPA_LINE_SOP_ELTR 호출. SOP_ELTR 시트 컬럼 20개 표시 | E07, SP SCP0104_GET_CAPA_LINE_SOP_ELTR, 시트 SOP_ELTR |
| TC-SCP0104-020 | 조회 | tabAssign | 결과가 없는 조건으로 조회 | 데이터 없는 Line 지정 | 결과 0행. 헤더 유지됨. 안내 메시지 문구 확인 필요 | E06, 시트 ASSEMBLY |
| TC-SCP0104-021 | 조회 | DB 오류 상황 준비(SP 권한 회수 등) | 조회 | TC-016 과 같음 | 오류 메시지 표시. 문구와 그리드 처리 확인 필요 | E06, SP SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY |
| TC-SCP0104-022 | 조회 | SCP0104_CAPA_Line 열림 | btnButtonList 조회 버튼 클릭 | cboDivision, clbSite, clbPlant, clbFactory, clbLine 선택 | LINE 시트에 14개 컬럼 표시. CHK 헤더 "V" | `btnButtonList_UsrButtonList_Click_Detected`, SetQueryInfoGet:826, E12 `SCP.SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_ELTR\|SCP.SCP0104_GET_CAPA_LINE_SOP_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_SOP_ELTR\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR\|SCP.SCP0104_GET_CAPA_LINE_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_ELTR`, 시트 LINE |
| TC-SCP0104-023 | 조회 | SCP0104_CAPA_Line_Assign_Model 열림, ASSEMBLY | btnButtonList 조회 버튼 클릭 | cboDivision, clbSite, clbOperation 선택 | SOP_MODEL_ASSEMBLY 시트 17개 컬럼 표시. ITEM_ID, NICK_NAME 숨김 | `btnButtonList_UsrButtonList_Click_Detected`, SetQueryInfoGet:1084, E02 `SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY\|SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR`, 시트 SOP_MODEL_ASSEMBLY |
| TC-SCP0104-024 | 조회 | SCP0104_CAPA_Line_Assign_Model 열림, ELTR | btnButtonList 조회 버튼 클릭 | TC-023 과 같음 | SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR 호출. SOP_MODEL_ELTR 시트 17개 컬럼 표시 | E02, SP SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR, 시트 SOP_MODEL_ELTR |
| TC-SCP0104-025 | 저장 | TC-016 조회 완료 | spdAssign ASSEMBLY 시트 날짜 컬럼 값 1건 수정 후 저장 | 날짜 컬럼 값 확인 필요 | SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY 호출. AfterSaveData 가 result_code, result_cnt 읽음. 재조회 값에 수정값 반영됨 | SaveButton, SetQueryInfoSaveAssignASSEMBLY:4952, E08 `SCP.SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY`, E06, 시트 ASSEMBLY |
| TC-SCP0104-026 | 저장 | TC-017 조회 완료 | spdAssign ELTR 시트 값 1건 수정 후 저장 | 값 확인 필요 | SCP0104_SAVE_CAPA_LINE_ASSIGN_ELTR 호출. result_code, result_cnt 확인. SCP_MST_CAPA_ELTR_LINE_ASSIGN 반영 여부 확인 필요 | SaveButton, SetQueryInfoSaveAssignELTR:5051, E09 `SCP.SCP0104_SAVE_CAPA_LINE_ASSIGN_ELTR`, 시트 ELTR |
| TC-SCP0104-027 | 저장 | TC-018 조회 완료 | spdSOP SOP_DT 1건 수정 후 저장 | SOP 일자 확인 필요 | SCP0104_SAVE_CAPA_LINE_SOP_ASSEMBLY 호출. SCP_MST_CAPA_LINE_SOP, SCP_MST_CAPA_LOSS_PLAN_MDL MERGE. 재조회 값 반영됨 | SaveButton, SetQueryInfoSaveSOP:5157, E10 `SCP.SCP0104_SAVE_CAPA_LINE_SOP_ASSEMBLY\|SCP.SCP0104_SAVE_CAPA_LINE_SOP_ELTR`, E07, 시트 SOP_ASSEMBLY |
| TC-SCP0104-028 | 저장 | TC-019 조회 완료 | spdSOP SOP_DT 1건 수정 후 저장 | SOP 일자 확인 필요 | SCP0104_SAVE_CAPA_LINE_SOP_ELTR 호출. SCP_MST_CAPA_ELTR_LINE_SOP, SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL MERGE | E10, SP SCP0104_SAVE_CAPA_LINE_SOP_ELTR, 시트 SOP_ELTR |
| TC-SCP0104-029 | 저장 | 저장 SP 가 실패 result_code 반환하도록 준비 | 저장 | 실패 데이터 확인 필요 | 실패 메시지 표시, 재조회 여부 확인 필요 | AfterSaveData result_code, E08 `SCP.SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY` |
| TC-SCP0104-030 | 그리드 | TC-016 조회 완료 | spdAssign NICK_NAME 셀 값 변경 | Dummy 이름 값 확인 필요 | SCP0104_CHECK_NAME_ON_DUMMY_CODE 호출, 결과 첫 행 CODE 읽음. SCP_MST_CAPA_DUMMY_CODE MERGE 여부 확인 필요 | `spdAssign_Change`, CheckNameOnDummyCodeDB:2970, E01 `SCP.SCP0104_CHECK_NAME_ON_DUMMY_CODE`, 시트 ASSEMBLY |
| TC-SCP0104-031 | 그리드 | TC-016 조회 완료 | 데이터 모델 값 변경 발생시킴 | 셀 값 1건 | 처리 중 `_defaultDataModel_Changed`, `spdAssign_Change` 해제(2566, 2567), 끝에 재등록(2660, 2661). 중복 호출 0건 | `_defaultDataModel_Changed`, E01 `SCP.SCP0104_CHECK_NAME_ON_DUMMY_CODE` |
| TC-SCP0104-032 | 그리드 | TC-016 조회 완료 | spdAssign 셀 더블클릭 | 셀 1개 | 처리 전 핸들러 해제(5737, 5738), 처리 뒤 재등록(5746, 5747). 처리 내용 확인 필요 | `spdAssign_CellDoubleClick` |
| TC-SCP0104-033 | 그리드 | 콤보 셀 있는 시트 조회 완료 | spdAssign 콤보 셀에서 항목 선택 | 콤보 셀 컬럼 확인 필요 | 오류 없이 처리됨. 처리 내용 확인 필요 | `spdAssign_ComboSelChange` |
| TC-SCP0104-034 | 그리드 | TC-022 조회 완료 | spdAssign LINE 시트 CHK 셀 클릭 | 행 1개 | CHK 체크 상태 바뀜(초기 false) | `spdAssign_CellClick`, AddSelectCheckColumn Line:548, 시트 LINE |
| TC-SCP0104-035 | 그리드 | TC-016 조회 완료 | spdAssign 세로 스크롤 | 결과 행 수 > 화면 행 수 | 오류 없이 처리됨. 처리 내용 확인 필요 | `spdAssign_TopChange` |
| TC-SCP0104-036 | 이벤트 | tabSOP 선택 | panel1 의 btnSopNew 클릭 | 없음 | 오류 없이 처리됨. spdSOP 행 추가 여부 확인 필요 | `btnSopNew_Click`, 시트 SOP_ASSEMBLY |
| TC-SCP0104-037 | 이벤트 | 화면 열림 | btnItemId 클릭 | txtItem 값 확인 필요 | ShowItem:5860 팝업 열림. 선택값 txtItem 반영 여부 확인 필요 | `btnItem_Click` |
| TC-SCP0104-038 | 그리드 | tabAssign, 편집 모드 아님 | 조회 후 컬럼 폭 확인 | IsEditModes["DIC_GET_CAPA_LINE_ASSIGN"] false | DIVISION_ID, LINE_NAME, PLANT_NAME, FACTORY_NAME, OPERATION_NAME 폭 0 | SetVisibleSheetColumns:4424~4443, 시트 ASSEMBLY, ELTR |
| TC-SCP0104-039 | 그리드 | tabAssign, 편집 모드 | 조회 후 컬럼 폭 확인 | IsEditModes["DIC_GET_CAPA_LINE_ASSIGN"] true | 같은 5개 컬럼 폭 40, 120, 140, 120, 120 | SetVisibleSheetColumns:4468~4487, 시트 ASSEMBLY, ELTR |
| TC-SCP0104-040 | 그리드 | 7개 시트 조회 완료 | 시트별 라벨 확인 | 없음 | ELTR_LN_TP_CD 라벨 ASSEMBLY 계열 "Line Type*", ELTR 계열 "Equipment Type". NICK_NAME 라벨 ASSEMBLY "Basic Nickname*", SOP_MODEL_ELTR "Nickname*" | 시트 ASSEMBLY, ELTR, SOP_ASSEMBLY, SOP_ELTR, SOP_MODEL_ASSEMBLY, SOP_MODEL_ELTR |
| TC-SCP0104-041 | division | 7개 시트 | division 14개 각각 선택 후 조회 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 표시 컬럼 수 ASSEMBLY 20, ELTR 21, LINE 14, SOP_ASSEMBLY 20, SOP_ELTR 20, SOP_MODEL_ASSEMBLY 17, SOP_MODEL_ELTR 17. division 간 차이 0건 | grid_effective, `cboDivision_SelectedIndexChanged` |
| TC-SCP0104-042 | 권한 | TB_FX_GroupMenuAuth 5행 값 확인됨 | 조회만 허용된 그룹 계정으로 화면 열고 저장 시도 | 그룹 계정 확인 필요 | 기대 동작 확인 필요 | TB_FX_GroupMenuAuth, SaveButton |
| TC-SCP0104-043 | 초기화 | 화면 열림 | btnAddVersion 클릭 경로 확인 | 없음 | 이벤트 등록 0건이라 E05 호출 없음. 구현 여부 결정 대상 | SetQueryInfoAddNewVersion:4608, E05 `SCP.SCP0104_ADD_CAPA_NEW_VERSION` |
| TC-SCP0104-044 | 초기화 | 없음 | DB 에서 DW0105_GET_RESULT 객체 존재 확인 | 없음 | 객체 없음. 화면 진입점 0건 | SetQueryInfoTestIF:6085, E11 `XIF_DW.DW0105_GET_RESULT` |

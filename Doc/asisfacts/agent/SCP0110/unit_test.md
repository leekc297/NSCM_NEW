# SCP0110 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0110-001 | 초기화 | 메뉴 권한 있는 계정 로그인 | SCP0110 화면 열기 | 없음 | 호출 순서 CommonDataList[LineByOperation] → CommonDataList[LookupCommon] → GET_MODEL_LIST 임. 오류 없이 열림 | Form_Load, `biz:CommonData.CommonDataList` [code=LineByOperation], `SCP.SCP0110_GET_MODEL_LIST` |
| TC-SCP0110-002 | 초기화 | TC-001 | cboDivision, cboOperationGroup 목록 펼치기 | 없음 | LookupCommon 결과의 CODE, NAME 으로 콤보 항목 구성됨. 대상 콤보 확인 필요 | Form_Load, `biz:CommonData.CommonDataList` [code=LookupCommon], InitControls:174~178 |
| TC-SCP0110-003 | 초기화 | TC-001 | 화면 열기 직후 spdSub 확인 | 없음 | RefreshModelList 결과가 spdSub 에 표시됨 | Form_Load, `SCP.SCP0110_GET_MODEL_LIST`, SP SCP0110_GET_MODEL_LIST, Model List |
| TC-SCP0110-004 | 그리드 | TC-001 | spdMain 헤더 확인 | 없음 | 헤더 Div, Group ID, Group Name*, Only Stock, Operation Group* 5개 표시. PRE_KEY_VALUES 숨김 | Group Name, SCM_MST_SHEET_COLUMNS, SetSheetHeaderColumn InitSpread:274 |
| TC-SCP0110-005 | 그리드 | TC-001 | spdSub 헤더 확인 | 없음 | 헤더 Div, Group, Model, Project Code, Project Name 5개 표시 | Model List, SCM_MST_SHEET_COLUMNS, SetSheetHeaderColumnSCP InitSpread:290 |
| TC-SCP0110-006 | 조회 | TC-001 | cboDivision 선택, FindButton 클릭 | cboDivision 값 1건 | GET_GROUP_MASTER 결과 spdMain, GET_MODEL_LIST 결과 spdSub 표시. 호출 순서 397 → 434 | FindButton, `SCP.SCP0110_GET_GROUP_MASTER`, `SCP.SCP0110_GET_MODEL_LIST`, SP SCP0110_GET_GROUP_MASTER, Group Name, Model List |
| TC-SCP0110-007 | 조회 | TC-001 | txtGroupName, cboOperationGroup 입력 후 FindButton 클릭 | 그룹명 1건, Operation Group 1건 | 조건에 맞는 그룹만 spdMain 에 표시. 파라미터 전달 방식 확인 필요 | `SCP.SCP0110_GET_GROUP_MASTER`, SP SCP0110_GET_GROUP_MASTER |
| TC-SCP0110-008 | 조회 | TC-001 | txtProject, txtItemId 에 줄바꿈으로 2건씩 입력 후 FindButton 클릭 | Project 2건, Model 2건 | 입력한 Project, Model 행만 spdSub 에 표시. 분리 규칙 확인 필요 | `SCP.SCP0110_GET_MODEL_LIST`, SP SCP0110_GET_MODEL_LIST (STRING_SPLIT 참조) |
| TC-SCP0110-009 | 조회 | TC-001 | 없는 그룹명으로 FindButton 클릭 | txtGroupName 에 미등록 값 | spdMain 0행, spdSub 0행. 오류 없음 | `SCP.SCP0110_GET_GROUP_MASTER`, `SCP.SCP0110_GET_MODEL_LIST`, Group Name, Model List |
| TC-SCP0110-010 | 조회 | GET_GROUP_MASTER 오류 응답 상태 | FindButton 클릭 | 없음 | 오류 메시지 표시, spdMain 이전 값 유지 여부 확인. 메시지 원문 확인 필요 | `SCP.SCP0110_GET_GROUP_MASTER` |
| TC-SCP0110-011 | 조회 | GET_MODEL_LIST 오류 응답 상태 | FindButton 클릭 | 없음 | 오류 메시지 표시. spdSub 처리 확인 필요 | `SCP.SCP0110_GET_MODEL_LIST` |
| TC-SCP0110-012 | 이벤트 | TC-006 결과 spdMain 1행 이상 | spdMain 행 더블클릭 | 그룹 행 1건 | FindData_Sub 가 GET_MODEL_LIST 호출, 선택 그룹의 모델이 spdSub 에 표시 | SpdMain_CellDoubleClick, `SCP.SCP0110_GET_MODEL_LIST`, Model List |
| TC-SCP0110-013 | 이벤트 | 모델 연결 없는 그룹 행 있음 | spdMain 해당 행 더블클릭 | 모델 0건 그룹 | spdSub 0행. 오류 없음 | SpdMain_CellDoubleClick, `SCP.SCP0110_GET_MODEL_LIST` |
| TC-SCP0110-014 | 저장 | TC-006 결과 spdMain 1행 이상 | EditButton 클릭, spdMain GROUP_NAME 수정, SaveButton 클릭 | GROUP_NAME 변경값 | SAVE_GROUP_MASTER → SAVE_MODEL_LIST 호출 뒤 재조회. SCP_MST_ITEM_GROUP 값 바뀜, SCM_SYS_LOG_BATCH 1행 이상 추가 | SaveButton, `SCP.SCP0110_SAVE_GROUP_MASTER`, SP SCP0110_SAVE_GROUP_MASTER, Group Name |
| TC-SCP0110-015 | 저장 | TC-006 결과 spdSub 1행 이상 | EditButton 클릭, spdSub GROUP_ID 변경, SaveButton 클릭 | GROUP_ID 다른 그룹값 | SCP_MST_ITEM_GROUP_DETAIL 의 해당 모델 GROUP_ID 바뀜. 재조회 결과 반영 | SaveButton, `SCP.SCP0110_SAVE_MODEL_LIST`, SP SCP0110_SAVE_MODEL_LIST, Model List |
| TC-SCP0110-016 | 저장 | TC-014 | spdMain GROUP_NAME 을 비우고 SaveButton 클릭 | GROUP_NAME 빈값 | 저장 차단 여부, 메시지 원문 확인 필요 | SaveButton, `SCP.SCP0110_SAVE_GROUP_MASTER`, Group Name (헤더 Group Name*) |
| TC-SCP0110-017 | 저장 | SAVE_GROUP_MASTER 오류 응답 상태 | 수정 후 SaveButton 클릭 | GROUP_NAME 변경값 | 오류 메시지 표시. SAVE_MODEL_LIST 호출 여부 확인 필요 | `SCP.SCP0110_SAVE_GROUP_MASTER`, `SCP.SCP0110_SAVE_MODEL_LIST` |
| TC-SCP0110-018 | 저장 | 변경 행 없음 | SaveButton 클릭 | 없음 | 저장 SP 호출 여부, 안내 메시지 확인 필요 | SaveButton, `SCP.SCP0110_SAVE_GROUP_MASTER`, `SCP.SCP0110_SAVE_MODEL_LIST` |
| TC-SCP0110-019 | 이벤트 | TC-001 | btnProject 클릭, 팝업에서 Project 선택 | Project 1건 | 선택값이 txtProject 에 들어감 | btnProject_Click (988) |
| TC-SCP0110-020 | 이벤트 | TC-001 | btnItemId 클릭, 팝업에서 Model 선택 | Model 1건 | 선택값이 txtItemId 에 들어감 | btnItemId_Click (1010) |
| TC-SCP0110-021 | 이벤트 | TC-006 | spdMain 셀 선택 후 키 입력 | 영문자 1자 | AS-IS 결과와 같음. 처리 내용 확인 필요 | SpdMain_KeyPress (spdMain .ctor:110), Group Name |
| TC-SCP0110-022 | 이벤트 | TC-006 | spdSub 셀 선택 후 키 입력 | 영문자 1자 | AS-IS 결과와 같음. 처리 내용 확인 필요 | SpdMain_KeyPress (spdSub .ctor:114), Model List |
| TC-SCP0110-023 | 이벤트 | TC-006, EditButton 클릭 | spdSub 에 Excel 2행 붙여넣기 | ITEM_ID, GROUP_ID 2행 | AS-IS 결과와 같음. 처리 내용 확인 필요 | SpdSub_ClipboardPasted, Model List |
| TC-SCP0110-024 | 이벤트 | TC-006, EditButton 클릭 | spdSub 콤보 셀 값 변경 | 콤보 값 1건 | AS-IS 결과와 같음. 콤보 컬럼, 처리 내용 확인 필요 | SpdSub_ComboSelChange, Model List |
| TC-SCP0110-025 | 이벤트 | TC-006, EditButton 클릭 | spdSub 셀 값 입력 | 문자 1건 | AS-IS 결과와 같음. 처리 내용 확인 필요 | spdSub_EditChange, Model List |
| TC-SCP0110-026 | 이벤트 | spdSub 화면 높이보다 많은 행 | spdSub 세로 스크롤 | 없음 | AS-IS 결과와 같음. 처리 내용 확인 필요 | spdSub_TopChange |
| TC-SCP0110-027 | 이벤트 | TC-001 | spdSub 시트 전환 | 없음 | 전환 전 처리 실행. 처리 내용 확인 필요 | spdSub_ActiveSheetChanging |
| TC-SCP0110-028 | 이벤트 | TC-001 | spdSub 시트 전환 | 없음 | 전환 뒤 처리 실행. 처리 내용 확인 필요 | SpdSub_ActiveSheetChanged (InitEvent:146) |
| TC-SCP0110-029 | 이벤트 | TC-006, 시트 잠금 해제 상태 | spdSub 셀 더블클릭 | 없음 | `if(!siSub.IsLock(siSub.SheetName))` 조건 참이면 ChangeSheet 실행 | spdSub_CellDoubleClick (1070), Model List |
| TC-SCP0110-030 | 이벤트 | TC-006, 시트 잠금 상태 | spdSub 셀 더블클릭 | 없음 | ChangeSheet 실행 안 함 | spdSub_CellDoubleClick (1070) |
| TC-SCP0110-031 | 이벤트 | TC-006, EditButton 클릭 | spdSub 값 변경 | 문자 1건 | dsdm 변경 처리 실행. 처리 내용 확인 필요 | Dsdm_Changed (CreateSpread:261) |
| TC-SCP0110-032 | 이벤트 | TC-006, EditButton 클릭 | spdMain 값 변경 | 문자 1건 | dsdmMain 변경 처리 실행. 처리 내용 확인 필요 | spdMainDsdm_Changed (CreateSpread:264) |
| TC-SCP0110-033 | 이벤트 | TC-006 | spdMain 포커스 후 EditButton 클릭, spdSub 포커스 후 EditButton 클릭 | 없음 | 포커스 Spread 의 시트 정보 사용(333, 349). 이후 처리 확인 필요 | EditButton, Group Name, Model List |
| TC-SCP0110-034 | division | division 40 계정, division EE 계정 | 각 계정으로 FindButton 클릭 | 없음 | 두 division 모두 Group Name 5컬럼, Model List 5컬럼 표시. 컬럼 차이 없음 | Group Name, Model List, SCM_MST_SHEET_COLUMNS |
| TC-SCP0110-035 | division | division 82 계정 | 화면 열기 | 없음 | LineByOperation 콤보 목록이 division 82 기준으로 구성됨. 필터 조건 확인 필요 | `biz:CommonData.CommonDataList` [code=LineByOperation], DefineProperty:152 |
| TC-SCP0110-036 | 권한 | 조회 권한만 있는 그룹 계정 | 화면 열기, SaveButton 확인 | 없음 | SaveButton 비활성 여부 확인. TB_FX_GroupMenuAuth 4행 값 확인 필요 | TB_FX_GroupMenuAuth, SaveButton, `SCP.SCP0110_SAVE_GROUP_MASTER` |

- 근거 열 확인: 핸들러 14종(Form_Load, SpdMain_CellDoubleClick, SpdMain_KeyPress, btnProject_Click, btnItemId_Click, spdSub_ActiveSheetChanging, spdSub_CellDoubleClick, SpdSub_ComboSelChange, spdSub_EditChange, spdSub_TopChange, SpdSub_ClipboardPasted, SpdSub_ActiveSheetChanged, Dsdm_Changed, spdMainDsdm_Changed), 엔드포인트 5개, 시트 2개(Group Name, Model List)
- FindData_Main(498)은 진입점 미연결이라 케이스 없음. 주석 처리 호출 0건

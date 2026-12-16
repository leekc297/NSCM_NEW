# SCP0128 Safety Stock 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0128-001 | 초기화 | 로그인, SCP0128 메뉴 권한 있음 | 화면을 연다. cboValid, cboStage, cboType 목록을 펼친다 | 없음 | YesOrNo CODE, NAME 목록이 콤보 1개에 바인딩됨. 대상 콤보 확인 필요 | Form_Load, InitControls:176, `biz:CommonData.YesOrNo` |
| TC-SCP0128-002 | 초기화 | YesOrNo 공통코드 응답 오류 상태 | 화면을 연다 | 없음 | 화면 오류 없이 열림. 오류 메시지 문구 확인 필요 | Form_Load, `biz:CommonData.YesOrNo` |
| TC-SCP0128-003 | 그리드 | 화면 열림 | spdMain 헤더를 확인한다 | 없음 | Safety Stock 시트에 컬럼 16개 표시: Division*, Plan Group*, SCM site*, Stage*, Model*, Type*, Qty*, Valid From*, Valid To*, Valid, Description, Create By, Creation Date, Last Update By, Last Update Date, PRE_KEY_VALUES | Safety Stock, InitSpread:311 SetSheetHeaderColumnSCP |
| TC-SCP0128-004 | 그리드 | 화면 열림 | spdMain 헤더 스타일을 확인한다 | 없음 | 헤더 정렬 General, 메모 표시 색 Red 적용됨 | Safety Stock, InitializeComponent:102~105 |
| TC-SCP0128-005 | division | 14개 division 계정 준비 | division 별로 로그인 후 화면을 연다 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 14개 division 표시 컬럼 16개 같음 | Safety Stock, grid_effective.csv |
| TC-SCP0128-006 | 조회 | 대상 데이터 있음 | cboDivision, dCalendar 입력 후 FindButton 클릭 | Division 81, Period 확인 필요 | spdMain Safety Stock 시트에 SCP_OPMZ_SAFETY_STOCK 조회 결과 표시 | FindData_Main:432, `SCP.SCP0128_GET_SAFETY_STOCK`, SCP0128_GET_SAFETY_STOCK |
| TC-SCP0128-007 | 조회 | 화면 열림 | clbPlanGroup, clbSite 다중 선택 후 FindButton 클릭 | Plan Group 2건, SCM Site 2건 | 선택 CODE 기준 결과만 표시 | FindData_Main:404/405/411 GetCheckedListValue, `SCP.SCP0128_GET_SAFETY_STOCK` |
| TC-SCP0128-008 | 조회 | 조건에 맞는 데이터 없음 | FindButton 클릭 | 없는 Model 값을 txtItemId 에 입력 | spdMain 0행 표시. 메시지 문구 확인 필요 | `SCP.SCP0128_GET_SAFETY_STOCK`, SCP0128_GET_SAFETY_STOCK |
| TC-SCP0128-009 | 조회 | SP 오류 응답 상태 | FindButton 클릭 | 정상 조건 | 오류 메시지 표시, 기존 Grid 유지 여부 확인 필요 | `SCP.SCP0128_GET_SAFETY_STOCK` |
| TC-SCP0128-010 | 조회 | 화면 열림 | cboDivision 비운 채 FindButton 클릭 | Division 없음 | 라벨 "Division*" 필수 검증. 메시지 원문 확인 필요 | FindData_Main, `SCP.SCP0128_GET_SAFETY_STOCK` |
| TC-SCP0128-011 | 조회 | 화면 열림 | dCalendar 비운 채 FindButton 클릭 | Period 없음 | 라벨 "Period*" 필수 검증. 메시지 원문 확인 필요 | FindData_Main, `SCP.SCP0128_GET_SAFETY_STOCK` |
| TC-SCP0128-012 | 저장 | 조회 완료 | 행 추가 후 9개 * 컬럼 입력, SaveButton 클릭 | Division*, Plan Group*, SCM site*, Stage*, Model*, Type*, Qty*, Valid From*, Valid To* 값 | SCP_OPMZ_SAFETY_STOCK INSERT 후 재조회 결과에 신규 행 표시 | SaveData:800, `SCP.SCP0128_SAVE_SAFETY_STOCK`, SCP0128_SAVE_SAFETY_STOCK, Insert_Row:511 |
| TC-SCP0128-013 | 저장 | 조회 결과 1행 이상 | APL_QTY 값 변경 후 SaveButton 클릭 | Qty 변경값 | SCP_OPMZ_SAFETY_STOCK UPDATE, LAST_UPDATED_BY, LAST_UPDATE_DATE 갱신 여부 확인 필요 | `SCP.SCP0128_SAVE_SAFETY_STOCK`, SCP0128_SAVE_SAFETY_STOCK |
| TC-SCP0128-014 | 저장 | 조회 결과 1행 이상 | 행 삭제 후 SaveButton 클릭 | 삭제 대상 1행 | SCP_OPMZ_SAFETY_STOCK DELETE. 삭제 표시 방법 확인 필요 | `SCP.SCP0128_SAVE_SAFETY_STOCK`, SCP0128_SAVE_SAFETY_STOCK |
| TC-SCP0128-015 | 저장 | 변경 행 있음 | SaveButton 클릭 후 호출 로그를 확인한다 | 변경 1행 | SCP0128_GET_SEARCH_INFO 호출됨. 호출 순서, 결과 용도 확인 필요 | GetSearchInfo:205, `SCP.SCP0128_GET_SEARCH_INFO`, SCP0128_GET_SEARCH_INFO |
| TC-SCP0128-016 | 저장 | SCP0128_GET_SEARCH_INFO 결과 0건 조건 | SaveButton 클릭 | 기준 정보 없는 Model | 처리 결과 확인 필요 | `SCP.SCP0128_GET_SEARCH_INFO` |
| TC-SCP0128-017 | 저장 | 저장 성공 | 저장 뒤 spdMain 을 확인한다 | 변경 1행 | 재조회 결과로 Grid 갱신됨 | SaveData → FindData_Main:432, `SCP.SCP0128_GET_SAFETY_STOCK` |
| TC-SCP0128-018 | 저장 | 저장 성공 | SCM_SYS_LOG_BATCH 를 조회한다 | 저장 1회 | 로그 행 INSERT 됨 | `SCP.SCP0128_SAVE_SAFETY_STOCK`, PR_SCM_SYS_LOG_BATCH |
| TC-SCP0128-019 | 저장 | SP 오류 응답 상태 | SaveButton 클릭 | 변경 1행 | 오류 메시지 표시, SCP_OPMZ_SAFETY_STOCK 변경 없음. 롤백 방식 확인 필요 | `SCP.SCP0128_SAVE_SAFETY_STOCK` |
| TC-SCP0128-020 | 저장 | 조회 완료 | * 컬럼 Qty 비운 채 SaveButton 클릭 | Qty 없음 | 필수 검증 여부, 메시지 확인 필요 | `SCP.SCP0128_SAVE_SAFETY_STOCK`, Safety Stock |
| TC-SCP0128-021 | 이벤트 | 조회 결과 50행 이상 | spdMain 을 세로 스크롤한다 | 없음 | 처리 내용 확인 필요 | SpdMain_TopChange, InitEvent:317 |
| TC-SCP0128-022 | 이벤트 | 조회 결과 1행 이상 | spdMain 셀 1개를 클릭한다 | 없음 | 처리 내용 확인 필요 | spdMain_CellClick, InitEvent:318 |
| TC-SCP0128-023 | 이벤트 | 조회 결과 1행 이상 | spdMain 셀 1개를 더블클릭한다 | 없음 | 처리 내용 확인 필요 | SpdMain_CellDoubleClick, InitEvent:319 |
| TC-SCP0128-024 | 이벤트 | 행 추가 상태 | Plan Group* 셀에 Plan Group NAME 을 붙여넣는다 | dtPlanGroup 에 있는 NAME 1건 | 셀 값이 같은 행 CODE 로 바뀜 | SpdMain_ClipboardPasted:1123, Safety Stock |
| TC-SCP0128-025 | 이벤트 | 행 추가 상태 | Plan Group* 셀에 없는 NAME 을 붙여넣는다 | 없는 NAME 1건 | 처리 결과 확인 필요 | SpdMain_ClipboardPasted:1123 |
| TC-SCP0128-026 | 이벤트 | 화면 열림 | btnItemId 클릭 후 Model 값 입력, 확인 | Model 2건 | txtItemId 에 입력값 반영됨 | btnItemId_Click:1107 |
| TC-SCP0128-027 | 이벤트 | 화면 열림 | cboDivision 값을 바꾼다 | 81 → EE | clbPlanGroup, clbSite, cboStage 목록 갱신 여부 확인 필요 | ClbDivision_SelectedIndexChanged, InitEvent:324 |
| TC-SCP0128-028 | 권한 | 조회 권한만 있는 그룹 계정 | 화면을 열고 FindButton, SaveButton 상태를 확인한다 | TB_FX_GroupMenuAuth 그룹 1건 | 권한 값 미추출. 기대결과 확인 필요 | TB_FX_GroupMenuAuth 3행, `SCP.SCP0128_GET_SAFETY_STOCK`, `SCP.SCP0128_SAVE_SAFETY_STOCK` |

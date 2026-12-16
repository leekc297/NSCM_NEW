# SCP0105 CAPA Speed Plan 단위테스트

근거 엔드포인트 원문:

```
biz:CommonData.YesOrNo
SCP.SCP0104_GET_SPREAD_TITLE
SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY|SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR
SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY|SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR
```

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0105-001 | 초기화 | 메뉴 권한 있는 계정 로그인 | 화면 SCP0105 열기 | 없음 | 시트 ASSEMBLY, ELTR 생성됨. _sheet_idx 시트 1개만 표시됨. 헤더 3행 표시됨 | Form_Load, SCP.SCP0104_GET_SPREAD_TITLE, SCP0104_GET_SPREAD_TITLE, ASSEMBLY, ELTR |
| TC-SCP0105-002 | 초기화 | TC-SCP0105-001 완료 | txtPlanType 상태 확인 | 없음 | txtPlanType 입력 불가. _plan_type 값 표시됨 | Form_Load, RefreshPlanType:1046 |
| TC-SCP0105-003 | 초기화 | SCP0104_GET_SPREAD_TITLE 오류 응답 상태 | 화면 SCP0105 열기 | 없음 | 오류 처리 동작 미추출. AS-IS 실측으로 확인 필요 | Form_Load, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0105-004 | 이벤트 | 화면 열림 | cboDivision 값 변경 | Division 다른 값 1건 | 헤더 다시 받음. 데이터 조회 SP 호출 없음 | cboDivision_SelectedIndexChanged, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0105-005 | 이벤트 | 화면 열림 | cboVersion 값 변경 | Plan Month 다른 값 1건 | 헤더 다시 받음. 날짜 헤더가 바뀐 월 기준으로 표시됨 | cboVersion_SelectedIndexChanged, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0105-006 | 이벤트 | 화면 열림 | cboVersionSeq 값 변경 | Version 다른 값 1건 | 헤더 다시 받음 | cboVersionSeq_SelectedIndexChanged, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0105-007 | 이벤트 | 화면 열림 | cboProgressStatus 값 변경 | Status 다른 값 1건 | 헤더 다시 받음 | cboProgressStatus_SelectedIndexChanged, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0105-008 | 이벤트 | 화면 열림 | rgrpDivisionType 선택 변경 | 다른 라디오 항목 1건 | 헤더 다시 받음. 표시 시트 ASSEMBLY, ELTR 전환 여부 기록 | rgrpDivisionType_SelectedIndexChanged, SCP.SCP0104_GET_SPREAD_TITLE, ASSEMBLY, ELTR |
| TC-SCP0105-009 | 이벤트 | 화면 열림 | btnColumn 클릭 | 없음 | 헤더 다시 받음 | btnColumn_Click, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0105-010 | 이벤트 | 화면 열림 | clbSite 항목 체크 변경 | Site 1건 | 정적 추출 엔드포인트 없음. 하위 목록 clbPlant 변화 여부 AS-IS 실측 확인 필요 | clbSite_SelectedIndexChanged |
| TC-SCP0105-011 | 이벤트 | 화면 열림 | clbPlant 항목 체크 변경 | Plant 1건 | 정적 추출 엔드포인트 없음. 동작 AS-IS 실측 확인 필요 | clbPlant_SelectedIndexChanged |
| TC-SCP0105-012 | 이벤트 | 화면 열림 | clbFactory 항목 체크 변경 | Building 1건 | 정적 추출 엔드포인트 없음. 동작 AS-IS 실측 확인 필요 | clbFactory_SelectedIndexChanged |
| TC-SCP0105-013 | 이벤트 | 화면 열림 | clbLine 항목 체크 변경 | Line 1건 | 정적 추출 엔드포인트 없음. 동작 AS-IS 실측 확인 필요 | clbLine_SelectedIndexChanged |
| TC-SCP0105-014 | 이벤트 | 화면 열림 | clbOperation 항목 체크 변경 | Operation 1건 | 정적 추출 엔드포인트 없음. 동작 AS-IS 실측 확인 필요 | clbOperation_SelectedIndexChanged |
| TC-SCP0105-015 | 이벤트 | 조회 결과 1행 이상 | spdMain 셀 클릭 | 데이터 셀 1개 | 동작 미추출. AS-IS 실측 확인 필요 | SpdMain_CellClick |
| TC-SCP0105-016 | 이벤트 | 화면 열림 | btnItemId 클릭 후 팝업에서 항목 선택 | Nickname 1건 | 선택 값이 txtItem 에 들어감 | btnItem_Click, ShowItem:3130, btnItem_Click:3162 |
| TC-SCP0105-017 | 이벤트 | 조회 2회 실행 | 셀 값 1개 수정 | 수치 1건 | _defaultDataModel_Changed 가 수정 1건당 1회 발생함 | _defaultDataModel_Changed, AfterFindData:2068, AfterFindData:2071 |
| TC-SCP0105-018 | 조회 | _sheet_name 이 CURRENT_ASSEMBLY 가 되는 조건. 결정 로직 확인 필요 | 조회조건 입력 후 FindButton | Plan Month, Version, Site 1건 | ASSEMBLY 시트에 결과 표시. 날짜 컬럼 표시됨 | FindButton, SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR, SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY, ASSEMBLY |
| TC-SCP0105-019 | 조회 | _sheet_name 이 CURRENT_ELTR 가 되는 조건 | 조회조건 입력 후 FindButton | Plan Month, Version, Line Type 1건 | ELTR 시트에 결과 표시 | FindButton, SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR, SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR, ELTR |
| TC-SCP0105-020 | 조회 | _sheet_name 이 1ST_CUTOFF_ASSEMBLY 가 되는 조건 | 조회조건 입력 후 FindButton | Status 1ST CUTOFF 해당 값 | ASSEMBLY 시트에 결과 표시 | FindButton, SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR, SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY, ASSEMBLY |
| TC-SCP0105-021 | 조회 | _sheet_name 이 1ST_CUTOFF_ELTR 가 되는 조건 | 조회조건 입력 후 FindButton | Status 1ST CUTOFF 해당 값 | SP 매칭 결과 없음. SP 존재 여부와 오류 응답 표시 확인 필요 | FindButton, SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR, ELTR |
| TC-SCP0105-022 | 조회 | 데이터 0건 조건 | FindButton | 데이터 없는 Plan Month | 그리드 0행. 헤더 3행 유지. 오류 없음 | FindButton, SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR, ASSEMBLY |
| TC-SCP0105-023 | 조회 | 조회 SP 오류 응답 상태 | FindButton | 정상 조회조건 | 오류 표시 방식 미추출. AS-IS 실측 확인 필요 | FindButton, SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR |
| TC-SCP0105-024 | 저장 | ASSEMBLY 조회 결과 있음, IsEditMode 편집 가능 | 날짜 셀 1개 수정 후 SaveButton | 수치 1건 | SCP_MST_CAPA_SPEED_PLAN 에 MERGE 됨. SCM_SYS_LOG_BATCH 에 1행 INSERT 됨. result_code, result_cnt 반환됨 | SaveButton, SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY\|SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR, SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY, ASSEMBLY |
| TC-SCP0105-025 | 저장 | ELTR 조회 결과 있음 | 날짜 셀 1개 수정 후 SaveButton | 수치 1건 | SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR 실행됨. 반영 테이블은 참조 객체 미추출로 확인 필요 | SaveButton, SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY\|SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR, SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR, ELTR |
| TC-SCP0105-026 | 저장 | ASSEMBLY 저장 SP 가 오류 result_code 반환하는 데이터 | SaveButton | 오류 유발 값 1건 | AfterSaveData 가 result_code 로 실패 판정함. 메시지 문구 확인 필요 | SaveButton, SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY\|SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR, AfterSaveData:2162 |
| TC-SCP0105-027 | 저장 | 수정 행 없음 | SaveButton | 없음 | 동작 미추출. AS-IS 실측 확인 필요 | SaveButton, SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY\|SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR |
| TC-SCP0105-028 | 저장 | TC-SCP0105-024 실행 | 저장 직후 그리드 확인 | 없음 | 재조회 실행 여부와 순서 기록. 저장 값이 그리드에 남음 | SaveButton, SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR, SetQueryInfoGet:2238 |
| TC-SCP0105-029 | 그리드 | ASSEMBLY 시트 표시 | 컬럼 목록 확인 | 없음 | 표시 컬럼 31개. 필수 ELTR_LN_TP_CD, MEASURE_NAME, NICK_NAME, OPERATION_NAME 표시. MEASURE_COLOR 숨김 | ASSEMBLY, SCP.SCP0104_GET_SPREAD_TITLE, RefreshSheetHeader:1359 |
| TC-SCP0105-030 | 그리드 | ELTR 시트 표시 | 컬럼 목록 확인 | 없음 | 표시 컬럼 29개. 필수 ITEM_ID, NICK_NAME 표시. ELTR_TP_NM_EN, MEASURE_COLOR 숨김 | ELTR, SCP.SCP0104_GET_SPREAD_TITLE, RefreshSheetHeader:1359 |
| TC-SCP0105-031 | 그리드 | 조회 결과에 _ASSIGN_PRIORITY 포함 컬럼 있음 | 해당 컬럼 폭 조절 시도 | 마우스 드래그 | 폭 변경 안 됨 | ASSEMBLY, RefreshColumnsVisible:1392 |
| TC-SCP0105-032 | 그리드 | 화면 열림 | 시트 표시 상태 확인 | 없음 | ASSEMBLY, ELTR 중 _sheet_idx 시트 1개만 보임 | ASSEMBLY, ELTR, InitSpread:1343 |
| TC-SCP0105-033 | division | division 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 계정 또는 cboDivision 값 | division 14종 각각 화면 열고 컬럼 수 확인 | cboDivision 14종 | 14종 ASSEMBLY 31개, ELTR 29개로 같음 | cboDivision_SelectedIndexChanged, ASSEMBLY, ELTR, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0105-034 | 권한 | 조회 권한만 있는 계정. TB_FX_GroupMenuAuth 값 확인 필요 | 화면 열고 셀 편집, SaveButton 시도 | 없음 | IsEditMode 값에 맞춰 SetVisibleSheetColumn 적용됨. 저장 차단 여부 기록 | SaveButton, RefreshColumnsVisible:1396, SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY\|SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR |
| TC-SCP0105-035 | 권한 | 화면 열림 | 툴바 버튼 확인 | 없음 | FindButton, SaveButton 만 동작. 신규, 삭제 진입점 없음 | FindButton, SaveButton |
| TC-SCP0105-036 | 초기화 | 화면 열림 | dtYesOrNo 사용 위치 확인 | 없음 | 이벤트 경로에서 호출 없음. 사용처 확인 필요 | biz:CommonData.YesOrNo, field dtYesOrNo:74 |

# SCP0108 단위테스트

공통 사전조건: 조회 권한 사용자 로그인, SCP0108 메뉴 접근 가능. 주석 처리된 호출 0건이라 해당 케이스 없음.

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0108-001 | 초기화 | 화면 닫힘 | SCP0108 화면 열기 → cboBottleneck 목록 펼침 | 없음 | Y/N 공통 데이터 목록 표시됨. 값 CODE, 표시 NAME | Form_Load, RefreshBottleneck:882, biz:CommonData.YesOrNo |
| TC-SCP0108-002 | 초기화 | 화면 닫힘 | SCP0108 화면 열기 → spdMain 시트 탭 확인 | 없음 | 시트 CURRENT, CUTOFF 생성됨. 메타 헤더 표시됨 | Form_Load, CreateSpread:1167, CreateSpread:1168, SCP.SCP0104_GET_SPREAD_TITLE, SCP0104_GET_SPREAD_TITLE, CURRENT, CUTOFF |
| TC-SCP0108-003 | 초기화 | 화면 열림 | txtPlanType, cboProgressStatus 입력 시도 | 임의 값 | 입력 안 됨(Enabled false) | Designer:619, Designer:642 |
| TC-SCP0108-004 | 그리드 | 화면 열림 | spdMain 시트 목록 확인 | 없음 | MAIN 시트 없음. MAIN 메타 15행 화면 표시 0건 | MAIN, SCM_MST_SHEET_COLUMNS |
| TC-SCP0108-005 | 이벤트 | 화면 열림 | cboDivision 값 변경 | Division 81 → EE | 헤더 다시 조회됨. 현재 시트 헤더 갱신됨 | cboDivision_SelectedIndexChanged, BeforeFindData, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0108-006 | 이벤트 | 화면 열림 | cboVersion 값 변경 | Plan Month 다른 월 | 헤더 다시 조회됨. 날짜 헤더가 선택 월 기준으로 바뀜 | cboVersion_SelectedIndexChanged, SCP.SCP0104_GET_SPREAD_TITLE, SCM_SYS_CALENDAR_M |
| TC-SCP0108-007 | 이벤트 | cboVersion 선택됨 | cboVersionSeq 값 변경 | Version 다른 차수 | 헤더 다시 조회됨 | cboVersionSeq_SelectedIndexChanged, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0108-008 | 이벤트 | 화면 열림 | rgrpDivisionType 선택 변경 | 다른 항목(항목 값 확인 필요) | 헤더 다시 조회됨. 시트 전환 여부 AS-IS 실행 결과와 대조함 | rgrpDivisionType_SelectedIndexChanged, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0108-009 | 이벤트 | 화면 열림 | btnColumn 클릭 | 없음 | 헤더 다시 조회됨 | btnColumn_Click, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0108-010 | 이벤트 | 화면 열림 | clbSite 항목 체크 변경 | Site 1건 체크 | 오류 없음. 하위 clbPlant 목록 변화 AS-IS 와 대조함 | clbSite_SelectedIndexChanged |
| TC-SCP0108-011 | 이벤트 | clbSite 선택됨 | clbPlant 항목 체크 변경 | Plant 1건 체크 | 오류 없음. 하위 clbFactory 목록 변화 AS-IS 와 대조함 | clbPlant_SelectedIndexChanged |
| TC-SCP0108-012 | 이벤트 | clbPlant 선택됨 | clbFactory 항목 체크 변경 | Building 1건 체크 | 오류 없음. 하위 clbLine 목록 변화 AS-IS 와 대조함 | clbFactory_SelectedIndexChanged |
| TC-SCP0108-013 | 이벤트 | clbFactory 선택됨 | clbLine 항목 체크 변경 | Line 1건 체크 | 오류 없음. 하위 clbOperation 목록 변화 AS-IS 와 대조함 | clbLine_SelectedIndexChanged |
| TC-SCP0108-014 | 이벤트 | clbLine 선택됨 | clbOperation 항목 체크 변경 | Operation 1건 체크 | 오류 없음. 처리 내용 AS-IS 와 대조함 | clbOperation_SelectedIndexChanged |
| TC-SCP0108-015 | 이벤트 | 화면 열림 | btnItemId 클릭 → 팝업에서 Nickname 선택 → 확인 | Nickname 2건 선택 | txtItem 에 선택 nicknames 표시됨 | btnItem_Click, ShowItem:1588, btnItem_Click:1610 |
| TC-SCP0108-016 | 이벤트 | 조회 결과 100행 이상 | spdMain 세로 스크롤 | 마지막 행까지 이동 | 오류 없음. 처리 내용 AS-IS 와 대조함 | spdMain_TopChange |
| TC-SCP0108-017 | 조회 | 조건 입력됨 | cboDivision, cboVersion, cboVersionSeq 선택 → 조회 버튼 클릭 | Division 81, 최신 Plan Month, Version | SP 호출 후 spdMain 에 결과 표시됨. 대상 시트 기록 | FindButton, SetQueryInfoGet:1448, SCP.SCP0108_GET_CAPA_LOB_CURRENT, SCP0108_GET_CAPA_LOB_CURRENT |
| TC-SCP0108-018 | 조회 | 조건 입력됨 | TC-SCP0108-017 과 다른 rgrpDivisionType 선택 → 조회 버튼 클릭 | Division 81, 같은 Plan Month | SP 호출 후 spdMain 에 결과 표시됨. 대상 시트 기록 | FindButton, SetQueryInfoGet:1452, SCP.SCP0108_GET_CAPA_LOB, SCP0108_GET_CAPA_LOB |
| TC-SCP0108-019 | 조회 | 조건 입력됨 | clbSite, clbPlant, clbFactory, clbLine, clbOperation, clbElectrodeType 다중 체크 → 조회 | 각 2건 체크 | 체크한 CODE 값만 결과에 나옴 | getSite:410, getPlant:448, getFactory:472, getLine:496, getOperation:520, getElectrodeType:568, SCP.SCP0108_GET_CAPA_LOB_CURRENT |
| TC-SCP0108-020 | 조회 | 조건 입력됨 | cboBottleneck 선택 → 조회 | Bottleneck Y, N 각 1회 | 결과 행 차이 AS-IS 와 대조함(파라미터 전달 확인 필요) | biz:CommonData.YesOrNo, SCP.SCP0108_GET_CAPA_LOB |
| TC-SCP0108-021 | 조회 | 데이터 없는 조건 | 조회 버튼 클릭 | 데이터 없는 Line 1건 | 0행 표시됨. 헤더 유지됨. 오류 없음 | SCP.SCP0108_GET_CAPA_LOB_CURRENT, SCP.SCP0108_GET_CAPA_LOB |
| TC-SCP0108-022 | 조회 | SP 오류 상태 | 조회 버튼 클릭 | SP 실행 오류 유도 | 오류 메시지 표시됨. 화면 멈춤 없음. 메시지 원문 확인 필요 | SCP.SCP0108_GET_CAPA_LOB_CURRENT, SCP.SCP0108_GET_CAPA_LOB |
| TC-SCP0108-023 | 조회 | 헤더 SP 결과 0행 | cboVersion 변경 | 달력 데이터 없는 월 | 오류 없음. 날짜 헤더 0개 처리 AS-IS 와 대조함 | SCP.SCP0104_GET_SPREAD_TITLE, GetSpdTitle:1179 |
| TC-SCP0108-024 | 초기화 | 공통 데이터 오류 상태 | SCP0108 화면 열기 | YesOrNo 조회 실패 유도 | 화면 열림. cboBottleneck 빈 목록 처리 AS-IS 와 대조함 | biz:CommonData.YesOrNo, Form_Load |
| TC-SCP0108-025 | 그리드 | CURRENT 조회됨 | CURRENT 시트 헤더 확인 | 없음 | 메타 14컬럼 표시됨: COMPANY_ID, DIVISION_ID, ELTR_LN_TP_CD, LINE_ID, LINE_NAME, NICK_NAME, OPERATION_ID, OPERATION_NAME, PLANT_ID, PLANT_NAME, SITE_ID, SITE_NAME, VER_ID, VER_SEQ + 날짜 컬럼 | CURRENT, SCM_MST_SHEET_COLUMNS |
| TC-SCP0108-026 | 그리드 | CUTOFF 조회됨 | CUTOFF 시트 헤더 확인 | 없음 | 메타 15컬럼 표시됨. CURRENT 14컬럼 + DV | CUTOFF, SCM_MST_SHEET_COLUMNS |
| TC-SCP0108-027 | 그리드 | CURRENT 조회됨 | btnColumn 클릭 → ELTR_LN_TP_CD, NICK_NAME, OPERATION_NAME 숨김 시도 | 3컬럼 해제 | 3컬럼 숨김 안 됨 | btnColumn_Click, CURRENT, USER_SELECTABLE_FLAG |
| TC-SCP0108-028 | 그리드 | 조회 결과 있음 | 헤더 행 수, 날짜 컬럼 순서 확인 | 없음 | 헤더 3행. 날짜 컬럼이 _fixed_column_name 뒤에 붙음 | SetSheetHeaderColumnSCP:1213, CURRENT, CUTOFF |
| TC-SCP0108-029 | division | division 14개 데이터 준비 | cboDivision 을 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 로 바꾸며 CURRENT 헤더 확인 | division 14개 | 14개 division 메타 컬럼 14개 동일함 | cboDivision_SelectedIndexChanged, CURRENT |
| TC-SCP0108-030 | division | division 14개 데이터 준비 | TC-SCP0108-029 와 같은 순서로 CUTOFF 헤더 확인 | division 14개 | 14개 division 메타 컬럼 15개 동일함 | cboDivision_SelectedIndexChanged, CUTOFF |
| TC-SCP0108-031 | 권한 | TB_FX_GroupMenuAuth 그룹별 사용자 | 그룹별 사용자로 화면 열기 → 조회 | 5개 그룹 | 조회 가능 여부 TB_FX_GroupMenuAuth 값과 일치함. 저장 기능 없음 | TB_FX_GroupMenuAuth, SCP.SCP0108_GET_CAPA_LOB_CURRENT |

# SCP0080 Group Code Management 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0080-001 | 초기화 | 메뉴 권한 있는 사용자 로그인 | 화면 열기 | 없음 | chkFCST, chkProduction, chkActive Checked false. chkActive, chkBOM 미표시 | Form_Load, InitControls .cs:490~492, designer:415, 454 |
| TC-SCP0080-002 | 초기화 | 없음 | 화면 열기 뒤 usrConditionPanel1, usrLayoutControl2 표시 확인 | 없음 | usrConditionPanel1 Dock Top, 높이 41. 라벨 "Division*", "Operation", "NickName", "Model", "FCST", "Production" 표시 | Form_Load, designer.cs:126~563 |
| TC-SCP0080-003 | 초기화 | 없음 | 화면 열기 뒤 Spread 생성 확인 | 없음 | spd81, spd81_UC, spd81_HM, spd81_ST, spd40, spd82, spdEtc 에 시트 7개 생성. 1개만 표시 | Form_Load, CreateSpread 507~529, SetVisibleSheet 1521~1583 |
| TC-SCP0080-004 | 이벤트 | 화면 열림 | cboDivision 값 변경 | Division 값 1개(값 확인 필요) | AS-IS 와 같은 Spread 가 표시됨. 본문 동작 확인 필요 | cboDivision_SelectedIndexChanged InitEvent:779 |
| TC-SCP0080-005 | 조회 | Division 선택 | FindButton 클릭 | cboDivision, clbOperation, txtNickname, txtModel, chkFCST, chkProduction 값 | SP 1회 실행. 표시 Spread 에 결과 행 표시. 행 수 AS-IS 와 같음 | `SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT`, SCP0080_GET_GROUP_CODE_MANAGEMENT, SetQueryInfoGet:988 |
| TC-SCP0080-006 | 조회 | Division 선택 | FindButton 클릭 | 결과 0건이 되는 txtModel 값 | Grid 0행. 메시지 원문 확인 필요 | `SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT`, SCP0080_GET_GROUP_CODE_MANAGEMENT |
| TC-SCP0080-007 | 조회 | cboDivision 빈값 | FindButton 클릭 | cboDivision 빈값 | 조회 차단. 검증 메시지 원문 확인 필요 | lblCombo1 "Division*", `SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT` |
| TC-SCP0080-008 | 조회 | Division 선택 | chkFCST, chkProduction 체크 후 FindButton 클릭 | chkFCST true, chkProduction true | 결과 행 수 AS-IS 와 같음. SP 파라미터 매핑 확인 필요 | `SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT`, SCP0080_GET_GROUP_CODE_MANAGEMENT |
| TC-SCP0080-009 | 저장 | 조회 완료, 셀 1건 수정 | SaveButton 클릭 | GROUP_CODE2 값 변경 1건 | result_code 성공 값, result_cnt 1. SCP_MST_FINAL_ITEM 반영, SCP_MST_FINAL_ITEM_H 1건 이상 INSERT, SCM_SYS_LOG_BATCH INSERT | `SCP.SCP0080_SAVE_GROUP_CODE_MANAGEMENT`, SCP0080_SAVE_GROUP_CODE_MANAGEMENT, AfterSaveData:955, 957 |
| TC-SCP0080-010 | 저장 | 조회 완료 | SaveButton 클릭 | SP 가 오류 result_code 를 돌려주는 값(값 확인 필요) | 저장 실패 메시지 표시, SCP_MST_FINAL_ITEM 변경 없음. 메시지 원문 확인 필요 | `SCP.SCP0080_SAVE_GROUP_CODE_MANAGEMENT`, SCP0080_SAVE_GROUP_CODE_MANAGEMENT, AfterSaveData:955 |
| TC-SCP0080-011 | 저장 | 조회 완료, 변경 0건 | SaveButton 클릭 | 없음 | AS-IS 와 같은 동작. 메시지 원문 확인 필요 | `SCP.SCP0080_SAVE_GROUP_CODE_MANAGEMENT`, SaveData_Main:1489 |
| TC-SCP0080-012 | 저장 | 저장 성공 | 저장 직후 Grid 확인 | TC-SCP0080-009 결과 | 저장 경로 조회 실행 여부와 Grid 값 AS-IS 와 같음 | `SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT`, SetQueryInfoGet:988 |
| TC-SCP0080-013 | 이벤트 | spd81 표시, 조회 완료 | spd81 셀 값 수정 | 존재하는 사용자 ID | SP 1회 실행, USER_ID 읽음. 후속 표시 확인 필요 | SpdMain_Change InitEvent:783, CheckUser:1754, `SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP`, SCP0050_GET_CAPA_PIC_USERINFO_POPUP |
| TC-SCP0080-014 | 이벤트 | spd40 표시, 조회 완료 | spd40 셀 값 수정 | 존재하는 사용자 ID | SP 1회 실행, USER_ID 읽음 | SpdMain_Change InitEvent:791, `SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP` |
| TC-SCP0080-015 | 이벤트 | spd82 표시, 조회 완료 | spd82 셀 값 수정 | 존재하는 사용자 ID | SP 1회 실행, USER_ID 읽음 | SpdMain_Change InitEvent:787, `SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP` |
| TC-SCP0080-016 | 이벤트 | spdEtc 표시, 조회 완료 | spdEtc 셀 값 수정 | 존재하는 사용자 ID | SP 1회 실행, USER_ID 읽음 | SpdMain_Change InitEvent:795, `SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP` |
| TC-SCP0080-017 | 이벤트 | spd81 표시, 조회 완료 | spd81 셀 값 수정 | 없는 사용자 ID | SP 결과 0행. 메시지, 셀 값 처리 확인 필요 | SpdMain_Change, CheckUser:1768, `SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP` |
| TC-SCP0080-018 | 이벤트 | spd81_HM, spd81_UC, spd81_ST 중 1개 표시 | 셀 값 수정 | 사용자 ID | SP 호출 0건(AS-IS 배선 0건) | InitEvent:779~795, SpdMain_Change |
| TC-SCP0080-019 | 이벤트 | spd81 표시, 조회 완료 | spd81 셀 더블클릭 | 행 1건 | AS-IS 와 같은 동작. 본문 확인 필요 | spdMain_CellDoubleClick InitEvent:781 |
| TC-SCP0080-020 | 이벤트 | spd40 표시, 조회 완료 | spd40 셀에서 키 입력 | 영문 소문자 1자 | AS-IS 와 같은 동작. 본문 확인 필요 | spdMain_KeyPress InitEvent:790 |
| TC-SCP0080-021 | 그리드 | spdEtc 표시 | 조회 뒤 헤더 확인 | 없음 | 표시 컬럼 19개, 헤더 2행. SALES_FROM_YYYYMMDD, SALES_MODEL, SALES_PRIORITY, SALES_TO_YYYYMMDD, SALES_VALID_YN 숨김 | Group Code Management, InitSpreadEtc:549 |
| TC-SCP0080-022 | 그리드 | spd40 표시 | 조회 뒤 헤더 확인 | 없음 | 표시 컬럼 34개. BASIC_CELL_CAPACITY, SALES_MODEL 숨김. BASIC_TOTAL_CAPACITY 헤더 "Total Capacity(Wh)" | Group Code Management - 40, InitSpread40:555 |
| TC-SCP0080-023 | 그리드 | spd81 표시 | 조회 뒤 헤더 확인 | 없음 | 표시 컬럼 35개, 숨김 9개. GROUP_CODE1 헤더 "Cell Nickname" | Group Code Management - 81, InitSpread81:605 |
| TC-SCP0080-024 | 그리드 | spd81_HM 표시 | 조회 뒤 헤더 확인 | 없음 | 표시 컬럼 35개. 컬럼, 헤더가 Group Code Management - 81 과 같음 | Group Code Management - 81_HM |
| TC-SCP0080-025 | 그리드 | spd81_ST 표시 | 조회 뒤 헤더 확인 | 없음 | 표시 컬럼 35개. GROUP_CODE7 이후 컬럼은 grid_effective.csv 원본과 대조 | Group Code Management - 81_ST |
| TC-SCP0080-026 | 그리드 | spd81_UC 표시 | 조회 뒤 헤더 확인 | 없음 | 표시 컬럼 35개. 컬럼 목록은 grid_effective.csv 원본과 대조 | Group Code Management - 81_UC |
| TC-SCP0080-027 | 그리드 | spd82 표시 | 조회 뒤 헤더 확인 | 없음 | 표시 컬럼 34개. 컬럼 목록은 grid_effective.csv 원본과 대조 | Group Code Management - 82, InitSpread82:614 |
| TC-SCP0080-028 | 그리드 | 없음 | SCM_MST_SHEET_COLUMNS 메타와 화면 시트 대조 | SHEET_NAME 'Group Code Management - 81_HD' | 화면 Spread 7개 중 이 시트를 쓰는 Spread 0개. 이관 여부 결정 필요 | Group Code Management - 81_HD |
| TC-SCP0080-029 | 그리드 | 없음 | SCM_MST_SHEET_COLUMNS 메타와 화면 시트 대조 | SHEET_NAME 'Group Code Management - 81_HG' | 화면 Spread 7개 중 이 시트를 쓰는 Spread 0개. 이관 여부 결정 필요 | Group Code Management - 81_HG |
| TC-SCP0080-030 | division | 화면 열림 | cboDivision 선택 뒤 FindButton 클릭 | Division 40 | Spread 7개 중 1개만 Visible true. 표시 Spread 와 컬럼 수 AS-IS 와 같음(대응 미확인) | SetVisibleSheet 1521~1583, Group Code Management - 40 |
| TC-SCP0080-031 | division | 화면 열림 | cboDivision 선택 뒤 FindButton 클릭 | Division 81 | Spread 1개만 Visible true. 표시 Spread AS-IS 와 같음(대응 미확인) | SetVisibleSheet, Group Code Management - 81 |
| TC-SCP0080-032 | division | 화면 열림 | cboDivision 선택 뒤 FindButton 클릭 | Division 81_HM | Spread 1개만 Visible true. 표시 Spread AS-IS 와 같음(대응 미확인) | SetVisibleSheet, Group Code Management - 81_HM |
| TC-SCP0080-033 | division | 화면 열림 | cboDivision 선택 뒤 FindButton 클릭 | Division 81_ST | Spread 1개만 Visible true. 표시 Spread AS-IS 와 같음(대응 미확인) | SetVisibleSheet, Group Code Management - 81_ST |
| TC-SCP0080-034 | division | 화면 열림 | cboDivision 선택 뒤 FindButton 클릭 | Division 81_UC | Spread 1개만 Visible true. 표시 Spread AS-IS 와 같음(대응 미확인) | SetVisibleSheet, Group Code Management - 81_UC |
| TC-SCP0080-035 | division | 화면 열림 | cboDivision 선택 뒤 FindButton 클릭 | Division 82 | Spread 1개만 Visible true. 표시 Spread AS-IS 와 같음(대응 미확인) | SetVisibleSheet, Group Code Management - 82 |
| TC-SCP0080-036 | division | 화면 열림 | cboDivision 선택 뒤 FindButton 클릭 | Division 81_HD, 81_HG 각각 | 표시 Spread AS-IS 와 같음. 전용 Spread 없음 | SetVisibleSheet, Group Code Management - 81_HD, Group Code Management - 81_HG |
| TC-SCP0080-037 | division | 화면 열림 | cboDivision 선택 뒤 FindButton 클릭 | Division EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 각각 | 표시 Spread AS-IS 와 같음. spdEtc 표시 여부 확인 필요 | SetVisibleSheet, Group Code Management |
| TC-SCP0080-038 | 권한 | 조회 권한만 있는 그룹 사용자 | FindButton, SaveButton 사용 가능 여부 확인 | TB_FX_GroupMenuAuth 그룹 1개 | 권한 값대로 버튼 활성. 그룹별 값 확인 필요 | dbo.TB_FX_GroupMenuAuth 6건, `SCP.SCP0080_SAVE_GROUP_CODE_MANAGEMENT` |
| TC-SCP0080-039 | 조회 | 서버 응답 오류 상태 | FindButton 클릭 | 정상 조건 | 오류 메시지 표시, Grid 이전 값 유지 여부 AS-IS 와 같음 | `SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT` |

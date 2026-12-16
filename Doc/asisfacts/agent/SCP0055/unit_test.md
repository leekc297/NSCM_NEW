# SCP0055 Shipment(Allo) Report 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0055-001 | 초기화 | 로그인 완료 | 메뉴에서 SCP0055 열기 | 없음 | cboOperationGroup, cboDivision, cboPlanDate, cboGapDate, cboCellTypeGr, clbFromSite, clbTeam 목록 채움. LookupCommon 호출 1회 | Form_Load, biz:CommonData.CommonDataList, UP_FX_GetCommonDataList |
| TC-SCP0055-002 | 초기화 | TC-001 완료 | cboBucketType 목록 펼침 | 없음 | 목록 값이 SCM_ADM_LOOKUP_MASTER_DETAIL Bucket 코드와 같음 | Form_Load, DM.DM0003_GET_BUCKET_TYPE_CODE, DM0003_GET_BUCKET_TYPE_CODE |
| TC-SCP0055-003 | 초기화 | 그룹 다른 사용자 2명 | 각 사용자로 화면 열고 clbTeam 목록 비교 | NowGroupID 2종 | 목록이 NowGroupID 별 AS-IS 결과와 같음 | RefreshTeam 328, 330줄 |
| TC-SCP0055-004 | 초기화 | TC-001 완료 | usrLayoutControl2 라벨 확인 | 없음 | 'Operation Group*', 'Division*', 'Plan Date*', 'Gap Date*', 'Period*', '~', 'Bucket', 'From Site', 'Team ', 'Cell Type GR', 'Model', 'Nick Name' 표시 | props.csv Text |
| TC-SCP0055-005 | 조회 | 데이터 있는 Plan Date | 조회조건 입력 후 조회 | cboOperationGroup, cboDivision, cboPlanDate, cboGapDate, umpMonthFrom~umpMonthTo 3개월 | spdMain 행 수, 수량이 AS-IS 와 같음 | FindButton, SCP.SCP0055_GET_SHIPMENT_ALLO_PLAN, SCP0055_GET_SHIPMENT_ALLO_PLAN |
| TC-SCP0055-006 | 조회 | 비고 저장 이력 있는 조건 | 조회 | TC-005 와 같음 | spdMain 비고 값이 SCM_SHIP_ALLO_REPORT 와 같음 | RefreshNote, SCP.SCP0055_GET_SHIPMENT_ALLO_NOTE, SCP0055_GET_SHIPMENT_ALLO_NOTE |
| TC-SCP0055-007 | 조회 | 데이터 없는 조건 | 조회 | 데이터 없는 clbFromSite 선택 | spdMain 0행. 오류 없음. 월 컬럼은 Period 기준으로 생성 | SCP.SCP0055_GET_SHIPMENT_ALLO_PLAN, SCP.SCP0055_GET_SHIPMENT_ALLO_NOTE |
| TC-SCP0055-008 | 조회 | PLAN SP 오류 발생 상태 | 조회 | TC-005 와 같음 | 오류 메시지 표시. 메시지 원문 AS-IS 와 같음(원문 확인 필요) | SCP.SCP0055_GET_SHIPMENT_ALLO_PLAN |
| TC-SCP0055-009 | 조회 | TC-001 완료 | '*' 조건 1개씩 비우고 조회 | cboPlanDate 빈값 | AS-IS 실측 동작과 같음. 검증 메시지 원문 확인 필요 | FindButton, props.csv 870줄 |
| TC-SCP0055-010 | 그리드 | TC-005 완료 | spdMain 헤더 확인 | 없음 | 시트 Shipment(Allo) Report. FROM_SITE, SITE_ID, EXTRA_SPEC, NICK_NAME, DEPT_ID, TEAM_NAME, 월 컬럼, SUBTOTAL(소계), GAP, 비고 표시 | Shipment(Allo) Report, SCM_MST_SHEET_COLUMNS, InitSpreadDateColumn 247~263줄 |
| TC-SCP0055-011 | 그리드 | 기준월 이전 월 포함 Period | 조회 | umpMonthFrom 기준월 2개월 전 | 이전 월 컬럼 1개씩, 헤더 1행 yy/MM, 2행 Result | Shipment(Allo) Report, InitSpreadDateColumn 200~204줄 |
| TC-SCP0055-012 | 그리드 | 기준월 이후 월 포함 Period | 조회 | umpMonthTo 기준월 2개월 뒤 | 이후 월 컬럼 1개씩, 헤더 2행 Plan | Shipment(Allo) Report, InitSpreadDateColumn 209~213줄 |
| TC-SCP0055-013 | 그리드 | 기준월 포함 Period | 조회 | 기준월 포함 3개월 | 기준월 컬럼 3개, 헤더 1행 3칸 병합, 2행 Result, Plan, Total | Shipment(Allo) Report, InitSpreadDateColumn 218~239줄 |
| TC-SCP0055-014 | 그리드 | cboPlanDate, cboGapDate 다른 값 | 조회 후 tabPage2 열기 | cboGapDate 다른 버전 | spdGap 월 컬럼이 cboGapDate 기준. spdMain 은 cboPlanDate 기준 | spdGap_Sheet1, FindData_Main 579, 582줄 |
| TC-SCP0055-015 | 그리드 | TC-005 완료 | SUBTOTAL, GAP, 0번~DEPT_NAME 컬럼 폭 확인 | 없음 | 내용 폭 + 10 으로 맞춤. SUBTOTAL 은 결과 테이블 4개 이상일 때 | RefreshGrid 983줄, RefreshGridGAP 1136줄, MergeGrid 726, 727줄 |
| TC-SCP0055-016 | 그리드 | TC-005 완료 | spdMain 비고 셀에 501자 입력 | 501자 문자열 | 500자까지 입력됨 | Shipment(Allo) Report, InitSpreadDateColumn 261줄 |
| TC-SCP0055-017 | 저장 | 비고 저장 이력 있는 행 | 비고 수정 후 저장 | 비고 'TEST_UPD' | SCM_SHIP_ALLO_REPORT 해당 행 UPDATE. 재조회 후 'TEST_UPD' 표시 | SaveButton, SCP.SCP0055_SAVE_SHIPMENT_ALLO_PLAN, SCP0055_SAVE_SHIPMENT_ALLO_PLAN |
| TC-SCP0055-018 | 저장 | 비고 이력 없는 행 | 비고 입력 후 저장 | 비고 'TEST_INS' | SCM_SHIP_ALLO_REPORT 1행 INSERT. UPDATE/INSERT 분기 조건 확인 필요 | SCP.SCP0055_SAVE_SHIPMENT_ALLO_PLAN, SCP0055_SAVE_SHIPMENT_ALLO_PLAN |
| TC-SCP0055-019 | 저장 | TC-017 완료 | 저장 뒤 호출 순서 확인 | 없음 | SAVE 1회 뒤 PLAN 1회, NOTE 1회 호출 | SaveData_Main, SCP.SCP0055_GET_SHIPMENT_ALLO_PLAN, SCP.SCP0055_GET_SHIPMENT_ALLO_NOTE |
| TC-SCP0055-020 | 저장 | SAVE SP 오류 발생 상태 | 비고 수정 후 저장 | 비고 'TEST_ERR' | 오류 메시지 표시. SCM_SHIP_ALLO_REPORT 변경 0건 | SCP.SCP0055_SAVE_SHIPMENT_ALLO_PLAN |
| TC-SCP0055-021 | 저장 | SCM_SYS_LOG_BATCH 행 수 기록 | 조회, 저장 각 1회 실행 | TC-017 과 같음 | SCM_SYS_LOG_BATCH 증가 건수가 AS-IS 실측과 같음. 진입점 확인 필요 | SCP.PR_SCM_SYS_LOG_BATCH, PR_SCM_SYS_LOG_BATCH, SCM_SYS_LOG_BATCH 1431줄 |
| TC-SCP0055-022 | 이벤트 | TC-001 완료 | clbTeam 항목 선택 변경 | Team 1개 체크 | AS-IS 실측 동작과 같음 | clbTeam_SelectedIndexChanged |
| TC-SCP0055-023 | 이벤트 | TC-001 완료 | btnModel_ID 클릭 | txtModel_ID 빈값 | AS-IS 실측 동작과 같음. 팝업 여부 확인 필요 | btnModel_ID_Click |
| TC-SCP0055-024 | 이벤트 | TC-001 완료 | btnNickName 클릭 | txtNickName 빈값 | AS-IS 실측 동작과 같음. 팝업 여부 확인 필요 | btnNickName_Click |
| TC-SCP0055-025 | 이벤트 | TC-005 완료 | spdMain 데이터 셀 더블클릭 | 첫 행 월 컬럼 | AS-IS 실측 동작과 같음 | SpdMain_CellDoubleClick |
| TC-SCP0055-026 | 이벤트 | TC-005 완료 | cboBucketType 값 변경 | 다른 Bucket 코드 | spdMain 컬럼 재구성(SetSpreadColumn) | cboBucketType_SelectedIndexChanged 1355줄 |
| TC-SCP0055-027 | 이벤트 | 조회 전 | cboBucketType 값 변경 | 다른 Bucket 코드 | siMain 없음. 컬럼 재구성 없음, 오류 없음 | cboBucketType_SelectedIndexChanged 1355줄 |
| TC-SCP0055-028 | 이벤트 | TC-001 완료 | cboPlanDate 값 변경 | 다른 Plan Date | 핸들러 412 → 416줄 순서 실행. ulPlanType_Seq1 등 결과가 AS-IS 와 같음 | cboPlanDate_SelectedIndexChanged, CboPlanDate_SelectedIndexChanged 470줄 |
| TC-SCP0055-029 | 이벤트 | TC-001 완료 | cboDivision 값 변경 | 81 → EE | AS-IS 실측 동작과 같음 | CboDivision_SelectedIndexChanged |
| TC-SCP0055-030 | 이벤트 | TC-001 완료 | cboOperationGroup 값 변경 | 다른 Operation Group | AS-IS 실측 동작과 같음 | CboBizType_SelectedIndexChanged |
| TC-SCP0055-031 | division | cboDivision 81 | 조회 | division 81 | 고정 컬럼 9개 표시 | Shipment(Allo) Report, grid_effective.csv |
| TC-SCP0055-032 | division | cboDivision EE | 조회 | division EE | 고정 컬럼 9개 표시. TC-031 과 같은 컬럼 | Shipment(Allo) Report, grid_effective.csv |
| TC-SCP0055-033 | 권한 | TB_FX_GroupMenuAuth 조회 권한만 있는 그룹 | 화면 열기, 조회, 저장 시도 | 그룹 1개 | 조회 가능. 저장 가능 여부가 TB_FX_GroupMenuAuth 값과 같음 | TB_FX_GroupMenuAuth, FindButton, SaveButton |

# SCP0024 Production Plan Fix 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0024-001 | 초기화 | 로그인, SCP0024 메뉴 권한 있음 | 화면 열기. cboBucketType 항목 확인 | 없음 | cboBucketType 항목이 DM0003_GET_BUCKET_TYPE_CODE 결과와 같음 | Form_Load, `DM.DM0003_GET_BUCKET_TYPE_CODE`, DM0003_GET_BUCKET_TYPE_CODE |
| TC-SCP0024-002 | 초기화 | 기본 division 값 있음 | 화면 열기. btnWLast 라벨 확인 | 없음 | btnWLast 라벨이 "W" + dailyPlanPeriod 임 (444) | Form_Load, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`, SCM0001_GET_SCP_DAILY_PLAN_PERIOD |
| TC-SCP0024-003 | 초기화 | 없음 | 화면 열기. dCalendar 시작일, 종료일 확인 | 없음 | dCalendar 값이 SCM0001_GET_SCP_DAY_PERIOD 결과와 같음 | Form_Load, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, SCM0001_GET_SCP_DAY_PERIOD |
| TC-SCP0024-004 | 초기화 | 없음 | 화면 열기. spdMain 헤더 확인 | 없음 | Model 시트 헤더 3행, 날짜 컬럼 수가 SCP0009_GET_SHEET_CALENDAR_3SPAN 결과 행 수와 같음 | Form_Load, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, SCP0009_GET_SHEET_CALENDAR_3SPAN, Model |
| TC-SCP0024-005 | 초기화 | 없음 | 화면 열기. chkSum 상태 확인 | 없음 | chkSum 체크 해제 (DefineProperty:409). AS-IS 실행값과 비교함 | Form_Load, chkSum_CheckedChanged |
| TC-SCP0024-006 | 조회 | 고정 데이터 1행 이상 있는 조건 | cboDivision, cboOperationGroup, dCalendar 입력 후 조회 | cboDivision=81, cboOperationGroup, dCalendar 기간 (테스트 데이터 확인 필요) | spdMain 행이 SCP0024_GET_PRODUCTION_PLAN_FIX 결과와 같음. Grid 재생성됨 | FindData_Main, `SCP.SCP0024_GET_PRODUCTION_PLAN_FIX`, SCP0024_GET_PRODUCTION_PLAN_FIX, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, Model |
| TC-SCP0024-007 | 조회 | 결과 0행 조건 | 데이터 없는 dCalendar 기간으로 조회 | 데이터 없는 기간 | spdMain 0행. SetSpreadColumn (919) 미호출. 안내 메시지는 AS-IS 와 비교함 | FindData_Main, `SCP.SCP0024_GET_PRODUCTION_PLAN_FIX`, SCP0024_GET_PRODUCTION_PLAN_FIX |
| TC-SCP0024-008 | 조회 | 결과 1행 조건 | 1행만 나오는 조건으로 조회 | 결과 1행 조건 | GetMaxRowIndex() = 0 이라 SetSpreadColumn (919) 미호출. 컬럼 표시 상태를 AS-IS 와 비교함 | FindData_Main, `SCP.SCP0024_GET_PRODUCTION_PLAN_FIX`, Model |
| TC-SCP0024-009 | 조회 | 없음 | cboDivision 비우고 조회 | cboDivision 빈 값 | AS-IS 메시지 원문과 같은 메시지 표시함. 원문 확인 필요 | FindData_Main, `SCP.SCP0024_GET_PRODUCTION_PLAN_FIX` |
| TC-SCP0024-010 | 이벤트 | 화면 열림 | cboDivision 값 변경 | cboDivision 81 → EE | btnWLast 라벨이 "W" + dailyPlanPeriod 로 바뀜 (1116) | CboDivision_SelectedIndexChanged, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`, SCM0001_GET_SCP_DAILY_PLAN_PERIOD |
| TC-SCP0024-011 | 이벤트 | 화면 열림 | btnW26 클릭 | 없음 | dCalendar 기간이 SCM0001_GET_SCP_DAY_PERIOD 결과로 바뀜 | BtnW26_Click, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, SCM0001_GET_SCP_DAY_PERIOD |
| TC-SCP0024-012 | 이벤트 | 화면 열림 | btnW52 클릭 | 없음 | dCalendar 기간이 SCM0001_GET_SCP_DAY_PERIOD 결과로 바뀜 | BtnW52_Click, `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| TC-SCP0024-013 | 이벤트 | 화면 열림 | btnWLast 클릭 | 없음 | dCalendar 기간이 SCM0001_GET_SCP_DAY_PERIOD 결과로 바뀜 | BtnWLast_Click, `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| TC-SCP0024-014 | 그리드 | TC-006 조회 완료, chkSum 해제 | cboBucketType 을 DAILY 로 변경 | DAILY, chkSum 해제 | D_ 표시, M_ 숨김. W_ 최종값을 AS-IS 와 비교함 (719, 724) | cboBucketType_SelectedIndexChanged, Model |
| TC-SCP0024-015 | 그리드 | TC-006 조회 완료, chkSum 체크 | cboBucketType 을 DAILY 로 변경 | DAILY, chkSum 체크 | D_, W_, M_ 표시 | cboBucketType_SelectedIndexChanged, Model |
| TC-SCP0024-016 | 그리드 | TC-006 조회 완료 | cboBucketType 을 WEEKLY 로 변경. chkSum 해제, 체크 각 1회 | WEEKLY | D_ 숨김, W_ 표시. M_ 는 chkSum 해제 시 숨김, 체크 시 표시 (731, 735, 740) | cboBucketType_SelectedIndexChanged, Model |
| TC-SCP0024-017 | 그리드 | TC-006 조회 완료 | cboBucketType 을 MONTHLY 로 변경 | MONTHLY | D_, W_ 숨김, M_ 표시 (747, 751). 재조회 호출 없음 | cboBucketType_SelectedIndexChanged, Model |
| TC-SCP0024-018 | 이벤트 | TC-006 조회 완료, cboBucketType=WEEKLY | chkSum 체크 변경 | chkSum 해제 → 체크 | M_ 컬럼 숨김 → 표시. 재조회 호출 없음 | chkSum_CheckedChanged, Model |
| TC-SCP0024-019 | 이벤트 | 화면 열림 | btnItemId 클릭 | 확인 필요 | txtItemId 에 itemId 값 들어감 (660). 팝업 여부 확인 필요 | btnItemId_Click |
| TC-SCP0024-020 | 이벤트 | 화면 열림 | cboOperationGroup 값 변경 | 다른 Operation Group 값 | 엔드포인트 호출 없음. 화면 변화를 AS-IS 와 비교함 | CboOperationGroup_SelectedIndexChanged |
| TC-SCP0024-021 | 이벤트 | 화면 열림 | clbPlantSite 항목 선택 변경 | Plant Site 1건 선택 | 엔드포인트 호출 없음. 화면 변화를 AS-IS 와 비교함 | ClbPlantSite_SelectedIndexChanged |
| TC-SCP0024-022 | 이벤트 | TC-006 조회 완료 | spdMain 데이터 셀 더블클릭 | 1행 날짜 셀 | 엔드포인트 호출 없음. 동작을 AS-IS 와 비교함 | SpdMain_CellDoubleClick, Model |
| TC-SCP0024-023 | 이벤트 | TC-006 조회 완료, 행 수가 화면보다 많음 | spdMain 세로 스크롤 | 스크롤 1페이지 | 엔드포인트 호출 없음. 동작을 AS-IS 와 비교함 | SpdMain_TopChange, Model |
| TC-SCP0024-024 | 저장 | TC-006 조회 완료, 고정 행 있음 | spdMain 행 선택 후 btnUnfix 클릭 | 선택 행 1건 | 13컬럼(p_active_flag ~ p_user_id) 전달. SCP_ANL_PRODUCTION_PLAN_FIX 반영, result_code 성공. 재조회로 spdMain 갱신됨 | BtnUnfix_Click, `biz:AppService.GeneralRunProcedureCustomTable`, `SCP\Analysis\SCP0024_ProductionPlanFix#SaveProductionPlanFix`, SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET, `SCP.SCP0024_GET_PRODUCTION_PLAN_FIX` |
| TC-SCP0024-025 | 저장 | TC-024 실행 | SCP_ANL_PRODUCTION_PLAN_FIX_H 조회 | TC-024 행 키 | 이력 1행 이상 INSERT 됨 | BtnUnfix_Click, SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET |
| TC-SCP0024-026 | 저장 | TC-024 실행 | SCM_SYS_LOG_BATCH 조회 | 실행 시각 | 화면 로그 행 INSERT 됨 | BtnUnfix_Click, `SCP.PR_SCM_SYS_LOG_BATCH`, PR_SCM_SYS_LOG_BATCH |
| TC-SCP0024-027 | 저장 | SP 가 실패 result_code 를 돌려주는 데이터 | btnUnfix 클릭 | 실패 데이터 (조건 확인 필요) | err_message (1509) 표시. 표시 문구를 AS-IS 와 비교함 | BtnUnfix_Click, `SCP\Analysis\SCP0024_ProductionPlanFix#SaveProductionPlanFix`, SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET |
| TC-SCP0024-028 | 저장 | TC-006 조회 완료 | 행 선택 없이 btnUnfix 클릭 | 선택 0건 | AS-IS 동작과 같음. 처리 코드 확인 필요 | BtnUnfix_Click, `biz:AppService.GeneralRunProcedureCustomTable` |
| TC-SCP0024-029 | 그리드 | TC-006 조회 완료 | spdMain 고정 컬럼 확인 | cboDivision=81 | Model 시트 메타 12컬럼 중 OPERATION_GROUP, SCM_SITE_ID 숨김. 헤더 라벨이 4-1 표와 같음 | Model, InitSpread |
| TC-SCP0024-030 | 그리드 | TC-006 조회 완료 | 날짜 컬럼 폭, 표시 확인 | 없음 | "B_" 포함 컬럼 폭 0 숨김 (520). 그 외 폭 70 (524) | Model, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0024-031 | 그리드 | 기간에 토, 일 포함 | 날짜 헤더 색 확인 | 토, 일 포함 기간 | SAT 파란색, SUN 빨간색 (528) | Model, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0024-032 | 그리드 | TC-006 조회 완료 | 헤더 병합 확인 | 없음 | 0행 LARGE_CLASS_LABEL_NAME, 1행 SMALL_CLASS_LABEL_NAME 병합. 그룹 시작 컬럼 "SUM" 헤더 (535~564) | Model, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0024-033 | division | 계정에 해당 division 권한 있음 | division 마다 cboDivision 선택 후 조회 반복 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | 고정 컬럼 표시 8개. ORIGIN_DIVISION_ID, ELECTRODE_TYPE 숨김 (475, 476) | Model, InitSpread, `SCP.SCP0024_GET_PRODUCTION_PLAN_FIX` |
| TC-SCP0024-034 | division | 계정에 해당 division 권한 있음 | division 마다 cboDivision 선택 후 조회 반복 | EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 고정 컬럼 표시 10개. ORIGIN_DIVISION_ID, ELECTRODE_TYPE 표시 (480, 481) | Model, InitSpread, `SCP.SCP0024_GET_PRODUCTION_PLAN_FIX` |
| TC-SCP0024-035 | 초기화 | 화면 열림 | cboElectrode 항목, Enabled 상태 확인 | cboDivision 81, EE 각 1회 | 항목이 LookupCommon 결과와 같음. Enabled 전환 (836, 840) 조건 확인 필요 | `biz:CommonData.CommonDataList`, SetChangedControl |
| TC-SCP0024-036 | 저장 | AS-IS 실행 환경 | 프레임워크 저장 버튼 클릭 후 SP 호출 로그 확인 | 없음 | SCP0024_SAVE_PRODUCTION_PLAN_FIX 호출 여부 기록. 호출되면 TO-BE 범위에 넣음 | `SCP.SCP0024_SAVE_PRODUCTION_PLAN_FIX`, SCP0024_SAVE_PRODUCTION_PLAN_FIX, SaveData, SaveData_FixInfo |
| TC-SCP0024-037 | 권한 | TB_FX_GroupMenuAuth 그룹 13건 중 조회 권한만 있는 그룹 계정 | 화면 열기, 조회, btnUnfix 클릭 | 그룹 값 확인 필요 | 조회 가능. btnUnfix 동작을 AS-IS 와 비교함 | FindData_Main, BtnUnfix_Click, `SCP.SCP0024_GET_PRODUCTION_PLAN_FIX` |

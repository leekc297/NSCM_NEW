# SCP0095 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0095-001 | 초기화 | 로그인 완료 | SCP0095 메뉴 열기. cboBucketType 목록 확인 | 없음 | cboBucketType 항목이 SCM_ADM_LOOKUP_MASTER_DETAIL 기준으로 채워짐. DAILY, WEEKLY, MONTHLY 포함됨 | Form_Load, DM.DM0003_GET_BUCKET_TYPE_CODE, DM0003_GET_BUCKET_TYPE_CODE |
| TC-SCP0095-002 | 초기화 | 로그인 완료 | SCP0095 메뉴 열기. dCalendar 시작, 종료일 확인 | 없음 | dCalendar 에 SP 결과 기간이 들어감 | Form_Load, SCP.SCM0001_GET_SCP_DAY_PERIOD, SCM0001_GET_SCP_DAY_PERIOD |
| TC-SCP0095-003 | 초기화 | 로그인 완료 | SCP0095 메뉴 열기. spdMain 헤더 확인 | 없음 | 시트 Global PSI Elec 생성됨. 헤더 3행, 날짜 컬럼이 SP 결과 행 수만큼 추가됨 | Form_Load, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN, SCP0009_GET_SHEET_CALENDAR_3SPAN, Global PSI Elec |
| TC-SCP0095-004 | 초기화 | 로그인 완료 | SCP0095 메뉴 열기. cboCompany 목록 펼치기 | 없음 | SCM_MST_COMPANY_SN 기준 Company 목록 표시됨. 실행 시점 확인 필요 | biz:CommonData.CommonDataList [code=COMPANY_EE] |
| TC-SCP0095-005 | 초기화 | 로그인 완료 | SCP0095 메뉴 열기. cboPlanType 목록, esiPlanType 문구 확인 | 없음 | cboPlanType 항목이 r1, r2 의 CODE, NAME 으로 표시됨. esiPlanType 에 MSG00411 문구 표시됨. 문구 내용 확인 필요 | InitPlanType:338~354 |
| TC-SCP0095-006 | 초기화 | 로그인 완료 | SCP0095 메뉴 열기. chkSum, usrCheckBox1, usrButton1 노출 확인 | 없음 | chkSum, usrCheckBox1 화면에 안 보임. usrButton1 배치 없음 | Designer.cs:181, 503 |
| TC-SCP0095-007 | 초기화 | Form_Load 중 cboBucketType 값 설정 | SCP0095 메뉴 열기 | 없음 | siMain null 상태에서 SetSpreadColumn 미호출. 오류 없이 화면 열림 | CboBucketType_SelectedIndexChanged:967 |
| TC-SCP0095-008 | 조회 | 화면 진입 완료 | cboDivision, cboPlanDate, cboPlanType 선택 후 조회 버튼 클릭 | Division 81, Plan-date 최신, Report Type 첫 항목 | spdMain 에 조회 결과 바인딩됨. Measure 행, 날짜 컬럼 값 표시됨 | FindDataMain:763, SCP.SCP0095_GET_GLOBAL_PSI_ELEC, SCP0095_GET_GLOBAL_PSI_ELEC |
| TC-SCP0095-009 | 조회 | 화면 진입 완료 | cboCompany 2개 체크 후 조회 | Company 2건 | 선택 Company CODE 만 결과에 나옴. COMPANY_ID 컬럼 값 일치 | getCompany:168, SCP.SCP0095_GET_GLOBAL_PSI_ELEC |
| TC-SCP0095-010 | 조회 | 화면 진입 완료 | txtItem_Id 에 자재 ID 2줄 입력 후 조회 | 자재 ID 2건 | 입력 자재만 ELEC_MODEL 컬럼에 나옴. 줄 구분 처리 방식 확인 필요 | SCP.SCP0095_GET_GLOBAL_PSI_ELEC, SCP0095_GET_GLOBAL_PSI_ELEC |
| TC-SCP0095-011 | 조회 | 화면 진입 완료 | 데이터 없는 조건으로 조회 | txtItem_Id 존재하지 않는 자재 ID | spdMain 0행. 오류 없음. 안내 메시지 여부 확인 필요 | SCP.SCP0095_GET_GLOBAL_PSI_ELEC |
| TC-SCP0095-012 | 조회 | SP 오류 유도 환경 | 조회 버튼 클릭 | 없음 | 오류 메시지 표시, 그리드 기존 데이터 처리 방식 확인 필요 | SCP.SCP0095_GET_GLOBAL_PSI_ELEC, SCP0095_GET_GLOBAL_PSI_ELEC |
| TC-SCP0095-013 | 조회 | 화면 진입 완료 | cboDivision 비운 채 조회 | Division 빈값 | 검증 코드 추출 없음. 기대 결과 확인 필요 | FindDataMain:763 |
| TC-SCP0095-014 | 조회 | 화면 진입 완료 | cboPlanType 비운 채 조회 | Report Type 빈값 | 검증 코드 추출 없음. 기대 결과 확인 필요 | FindDataMain:763 |
| TC-SCP0095-015 | 이벤트 | 화면 진입 완료 | cboDivision 값 변경 | 81 → EE | 처리 내용 확인 필요 | CboDivision_SelectedIndexChanged |
| TC-SCP0095-016 | 이벤트 | 화면 진입 완료 | cboPlanDate 값 변경 | 다른 Plan-date | dCalendar 기간이 새 SP 결과로 바뀜 | CboPlanDate_SelectedIndexChanged, SCP.SCM0001_GET_SCP_DAY_PERIOD |
| TC-SCP0095-017 | 이벤트 | SP 결과 0행인 Plan-date 존재 | cboPlanDate 값 변경 | 기간 없는 Plan-date | dCalendar 처리 결과 확인 필요. 화면 오류 없음 | CboPlanDate_SelectedIndexChanged, SCM0001_GET_SCP_DAY_PERIOD |
| TC-SCP0095-018 | 이벤트 | 조회 완료, chkSum 미체크 | cboBucketType 을 DAILY 로 변경 | DAILY | D_ 컬럼 표시. M_ 컬럼 숨김. W_ 컬럼 표시 결과 확인 필요(986, 991) | CboBucketType_SelectedIndexChanged, SetSpreadColumn:986, 991 |
| TC-SCP0095-019 | 이벤트 | 조회 완료, chkSum 미체크 | cboBucketType 을 WEEKLY 로 변경 | WEEKLY | D_ 숨김, W_ 표시, M_ 숨김 | CboBucketType_SelectedIndexChanged, SetSpreadColumn:998, 1002, 1007 |
| TC-SCP0095-020 | 이벤트 | 조회 완료 | cboBucketType 을 MONTHLY 로 변경 | MONTHLY | D_, W_ 숨김. 그 외 컬럼 표시. ORG_DIVISION_ID, PLANT_ID, UNIT 표시 여부 확인 필요 | CboBucketType_SelectedIndexChanged, SetSpreadColumn:1014, 1018 |
| TC-SCP0095-021 | 이벤트 | 조회 완료, cboBucketType WEEKLY | chkSum 체크 | Checked true | M_ 컬럼 표시됨 | chkSum_CheckedChanged, SetSpreadColumn:1007 |
| TC-SCP0095-022 | 이벤트 | 조회 완료, cboBucketType WEEKLY, chkSum 체크 | chkSum 체크 해제 | Checked false | M_ 컬럼 숨김 | chkSum_CheckedChanged, SetSpreadColumn:1007 |
| TC-SCP0095-023 | 이벤트 | 화면 진입 완료 | btnItem_Id 클릭 후 팝업에서 자재 선택 | 자재 1건 | txtItem_Id 에 pop.ItemId 값 들어감. 팝업 클래스 확인 필요 | btnItem_Id_Click:1032 |
| TC-SCP0095-024 | 이벤트 | 조회 완료, 행 100건 이상 | spdMain 세로 스크롤 | 없음 | 처리 내용 확인 필요. 오류 없음 | SpdMain_TopChange |
| TC-SCP0095-025 | 이벤트 | 조회 완료 | spdMain 데이터 셀 더블클릭 | 1행 날짜 셀 | 다른 화면 열림. 조건 5개 전달됨. 대상 화면, 조건값 확인 필요 | spdMain_CellDoubleClick:1100~1104 |
| TC-SCP0095-026 | 이벤트 | 화면 진입 완료 | btnMeasure 클릭 | 없음 | 그리드 헤더, 날짜 컬럼 재구성됨. 기존 조회 데이터 처리 확인 필요 | btnMeasure_Click, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN, SCP0009_GET_SHEET_CALENDAR_3SPAN |
| TC-SCP0095-027 | 이벤트 | SCP0009 결과 0행 환경 | btnMeasure 클릭 | 없음 | 날짜 컬럼 0개. 메타 컬럼만 표시. 오류 여부 확인 필요 | btnMeasure_Click, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| TC-SCP0095-028 | 그리드 | 화면 진입 완료 | spdMain 고정 컬럼 헤더 확인 | Division 81 | Global PSI Elec 표시 11개(CELL_MODEL, COMPANY_ID, ELEC_MODEL, ELECTRODE_TYPE, FROM_SITE, MEASURE_NAME, NICK_NAME, PSI, TO_SITE, VALUE1, VALUE2). 숨김 3개(ORG_DIVISION_ID, PLANT_ID, UNIT) | Global PSI Elec, SCM_MST_SHEET_COLUMNS |
| TC-SCP0095-029 | 그리드 | 화면 진입 완료 | VALUE1, VALUE2 헤더 확인 | 없음 | "Elec Stock<br>(Pancake)", "Elec Stock<br>(Assy)" 줄바꿈 표시됨 | Global PSI Elec, SCM_MST_SHEET_COLUMNS |
| TC-SCP0095-030 | 그리드 | 화면 진입 완료 | 날짜 컬럼 폭, 숨김 확인 | 없음 | COLUMN_NAME IndexOf("B_") > 0 컬럼 폭 0 숨김. 그 외 숫자 컬럼 폭 70 | Global PSI Elec, InitSpreadDateColumn:462, 467, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| TC-SCP0095-031 | 그리드 | Period 안에 토요일, 일요일 포함 | 날짜 헤더 글자색 확인 | 없음 | SAT 헤더 Blue, SUN 헤더 Red | Global PSI Elec, InitSpreadDateColumn:472 |
| TC-SCP0095-032 | 그리드 | 화면 진입 완료 | 헤더 병합 확인 | 없음 | 0행 LARGE_CLASS_LABEL_NAME 병합, 1행 SMALL_CLASS_LABEL_NAME 병합, "SUM" 헤더 병합됨 | Global PSI Elec, InitSpreadDateColumn:479~508 |
| TC-SCP0095-033 | 그리드 | 조회 완료 | Measure 행 확인 | Division 81 | 필수+기본 Measure 8행 표시. 선택 1행은 SCM_MST_TITLESET_USER 설정 따름 | Global PSI Elec, SCM_MST_SHEET_MEASURE, SCP0095_GET_GLOBAL_PSI_ELEC |
| TC-SCP0095-034 | division | 화면 진입 완료 | cboDivision 40 선택 후 조회 | 40 | 고정 컬럼 표시 11개, Measure 필수+기본 8, 선택 1 | Global PSI Elec, SCP.SCP0095_GET_GLOBAL_PSI_ELEC |
| TC-SCP0095-035 | division | 화면 진입 완료 | cboDivision 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC 차례로 선택 후 조회 | 81 계열 6개 | 6개 Division 고정 컬럼 표시 11개, Measure 8/1 같음 | Global PSI Elec, SCP.SCP0095_GET_GLOBAL_PSI_ELEC |
| TC-SCP0095-036 | division | 화면 진입 완료 | cboDivision 82 선택 후 조회 | 82 | 고정 컬럼 표시 11개, Measure 8/1 | Global PSI Elec, SCP.SCP0095_GET_GLOBAL_PSI_ELEC |
| TC-SCP0095-037 | division | 화면 진입 완료 | cboDivision EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 차례로 선택 후 조회 | EE 계열 6개 | 6개 Division 고정 컬럼 표시 11개, Measure 8/1 같음 | Global PSI Elec, SCP.SCP0095_GET_GLOBAL_PSI_ELEC |
| TC-SCP0095-038 | 권한 | TB_FX_GroupMenuAuth 5개 그룹 계정 | 그룹별 계정으로 SCP0095 열기 | 그룹 5개 | 조회 가능. 저장, 삭제 버튼 없음. 그룹별 플래그 결과 확인 필요 | TB_FX_GroupMenuAuth, SCP.SCP0095_GET_GLOBAL_PSI_ELEC |

- 이벤트 핸들러 9개(Form_Load, CboDivision_SelectedIndexChanged, CboBucketType_SelectedIndexChanged, CboPlanDate_SelectedIndexChanged, btnItem_Id_Click, chkSum_CheckedChanged, SpdMain_TopChange, spdMain_CellDoubleClick, btnMeasure_Click) 각 1건 이상 포함함
- 진입점 미연결 FindDataMainParallel 은 테스트 대상에서 뺌
- 주석 처리된 호출 0건

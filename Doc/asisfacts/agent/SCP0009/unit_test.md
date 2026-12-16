# SCP0009 Shipment Plan FG 단위테스트

사전 공통: 사내 DB(ZIOUI1)에 SCP0009 메타(SCM_MST_SHEET_COLUMNS, SCM_MST_SHEET_MEASURE 10행) 적재됨. 주석 처리 호출 9건은 대상 아님.

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0009-001 | 초기화 | 로그인 완료 | 화면 열기 | 없음 | cboDivision, cboBizType 등 공통 콤보 값 채움 | Form_Load, `biz:CommonData.CommonDataList` [code=LookupCommon] 2회 |
| TC-SCP0009-002 | 초기화 | 001 과 같음 | 화면 열기 뒤 cboBucketType 목록 확인 | 없음 | DAILY, WEEKLY, MONTHLY 항목 표시 | Form_Load, `DM.DM0003_GET_BUCKET_TYPE_CODE`, DM0003_GET_BUCKET_TYPE_CODE |
| TC-SCP0009-003 | 초기화 | 001 과 같음 | 화면 열기 뒤 dCalendar 기간 확인 | 없음 | SCM0001 2종 결과 기간 표시 | Form_Load, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, SCM0001_GET_SCP_DAILY_PLAN_PERIOD, SCM0001_GET_SCP_DAY_PERIOD |
| TC-SCP0009-004 | 초기화 | 001 과 같음 | 화면 열기 뒤 시트 영역 확인 | 없음 | spdMain(Shipment Request, 헤더 3행), spdPeggingInfo(Pegging Info, 헤더 1행), spdPlanProblem(Plan Problem, 헤더 1행) 생성 | Form_Load, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, SCP0009_GET_SHEET_CALENDAR_3SPAN, Shipment Request, Pegging Info, Plan Problem |
| TC-SCP0009-005 | 조회 | 필수 조건 5개 선택 | 조회 버튼 클릭 | cboDivision=81, cboBucketType=DAILY | spdMain 에 Measure 행별 날짜 수량 표시 | FindButton, `SCP.SCP0009_GET_SHIPMENT_PLAN_FG`, SCP0009_GET_SHIPMENT_PLAN_FG |
| TC-SCP0009-006 | 조회 | FindData_Main 1486 분기 조건 확정 | 분기 조건을 만족하는 값으로 조회 버튼 클릭 | 분기 조건 확인 필요 | TITLE_PARAL 결과로 spdMain 표시 | FindButton, `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL`, SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL |
| TC-SCP0009-007 | 조회 | 데이터 없는 조건 준비 | 조회 버튼 클릭 | txtItem_Id=존재하지 않는 모델 | spdMain 0행. 오류 없음. 안내 메시지 원문 확인 필요 | FindButton, `SCP.SCP0009_GET_SHIPMENT_PLAN_FG` |
| TC-SCP0009-008 | 조회 | cboPlanSeq 미선택 | 조회 버튼 클릭 | cboPlanSeq 빈 값 | 조회 SP 미호출, 필수 메시지 표시. 메시지 원문 확인 필요 | FindButton |
| TC-SCP0009-009 | 조회 | 조회 SP 오류 상황 준비 | 조회 버튼 클릭 | 잘못된 cboPlanDate 값 | 오류 메시지 표시, spdMain 이전 상태 유지 여부 확인 | FindButton, `SCP.SCP0009_GET_SHIPMENT_PLAN_FG` |
| TC-SCP0009-010 | 저장 | 005 조회 완료, 편집 가능 셀 존재 | spdMain 날짜 수량 셀 수정 뒤 저장 버튼 클릭 | 수량 1건 변경 | SCP_ANL_SHIPMENT_PLAN_FG 반영, SCM_SYS_LOG_BATCH 1행 이상 추가, spdMain 재조회 | SaveButton, `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFGWeekly], `SCP\Analysis\SCP0009_Shipment_Plan_FG#SaveShipmentPlanFGWeekly`, SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_WEEKLY, SCP0013_GET_PLAN_TYPE_SAVE_YN |
| TC-SCP0009-011 | 저장 | 010 과 같음 | 저장 뒤 로그 테이블 조회 | 없음 | SCM_SYS_LOG_BATCH 에 저장 시각 행 존재 | SaveButton, `SCP.PR_SCM_SYS_LOG_BATCH`, PR_SCM_SYS_LOG_BATCH |
| TC-SCP0009-012 | 저장 | SCP0013 저장 불가 판정 Plan 준비 | 저장 버튼 클릭 | 저장 불가 cboPlanType | 저장 SP 미호출. 메시지 원문 확인 필요 | SaveButton, `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` |
| TC-SCP0009-013 | 저장 | 저장 SP 오류 응답 준비 | 저장 버튼 클릭 | result_code 오류 값 | err_message 표시, 재조회 여부 확인 | SaveButton, `SCP\Analysis\SCP0009_Shipment_Plan_FG#SaveShipmentPlanFGWeekly` |
| TC-SCP0009-014 | 저장 | 변경 셀 없음 | 저장 버튼 클릭 | 없음 | 저장 SP 미호출 여부 확인. 메시지 원문 확인 필요 | SaveButton |
| TC-SCP0009-015 | 저장 | 005 조회 완료, btnFix 활성 | spdMain 날짜 셀 선택 뒤 btnFix 클릭 | 셀 1건 | SCP_ANL_SHIPMENT_PLAN_FIX, SCP_ANL_SHIPMENT_PLAN_FIX_H 반영, Fix 셀 색 표시 | BtnFix_Click, `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFGFix], `SCP\Analysis\SCP0009_Shipment_Plan_FG#SaveShipmentPlanFGFix`, `SCP.PR_SCM_SYS_LOG_BATCH`, SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX_DATASET |
| TC-SCP0009-016 | 저장 | 015 Fix 셀 존재 | Fix 셀 선택 뒤 btnUnfix 클릭 | 셀 1건 | Fix 해제 반영, spdMain 재조회, 셀 색 해제 | BtnUnfix_Click, `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFGFix], `SCP\Analysis\SCP0009_Shipment_Plan_FG#SaveShipmentPlanFGFix` |
| TC-SCP0009-017 | 저장 | Fix SP 오류 응답 준비 | btnFix 클릭 | result_code 오류 값 | err_message 표시 | BtnFix_Click, `SCP\Analysis\SCP0009_Shipment_Plan_FG#SaveShipmentPlanFGFix` |
| TC-SCP0009-018 | 이벤트 | 필수 조건 5개 선택 | btnNew 클릭 | 없음 | SCP0013 호출 뒤 spdMain 재조회 | BtnNew_Click, `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, `SCP.SCP0009_GET_SHIPMENT_PLAN_FG` |
| TC-SCP0009-019 | 이벤트 | 005 조회 완료 | spdMain 계획 행 더블클릭 | 행 1건 | spdPeggingInfo(Pegging Info), spdPlanProblem(Plan Problem) 채움 | SpdMain_CellDoubleClick, `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING`, `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM`, SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING, SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM, Pegging Info, Plan Problem |
| TC-SCP0009-020 | 이벤트 | Problem 데이터 없는 행 준비 | spdMain 행 더블클릭 | 행 1건 | spdPeggingInfo, spdPlanProblem 0행. 오류 없음 | SpdMain_CellDoubleClick, `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM` |
| TC-SCP0009-021 | 이벤트 | 005 조회 완료 | spdMain 셀 클릭 | 셀 1건 | 동작 확인 필요 | SpdMain_CellClick |
| TC-SCP0009-022 | 이벤트 | 005 조회 완료, 행 100건 이상 | spdMain 세로 스크롤 | 없음 | 동작 확인 필요 | SpdMain_TopChange |
| TC-SCP0009-023 | 이벤트 | 005 조회 완료 | spdMain 셀 선택 뒤 키 입력 | 숫자 키 | 동작 확인 필요 | SpdMain_KeyUp |
| TC-SCP0009-024 | 그리드 | 005 조회 완료 | cboBucketType 을 DAILY 로 변경 | chkSum 해제 | D_ 컬럼 표시, M_ 컬럼 숨김. W_ 최종 표시 확인 필요 | cboBucketType_SelectedIndexChanged, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0009-025 | 그리드 | 005 조회 완료 | cboBucketType 을 WEEKLY 로 변경 | chkSum 체크 | D_ 숨김, W_ 표시, M_ 표시 | cboBucketType_SelectedIndexChanged |
| TC-SCP0009-026 | 그리드 | 005 조회 완료 | cboBucketType 을 MONTHLY 로 변경 | 없음 | D_, W_ 숨김, 그 외 표시 | cboBucketType_SelectedIndexChanged |
| TC-SCP0009-027 | 그리드 | cboBucketType=WEEKLY | chkSum 체크 해제 | chkSum 해제 | M_ 컬럼 숨김. 서버 호출 없음 | chkSum_CheckedChanged |
| TC-SCP0009-028 | 이벤트 | 화면 열기 완료 | btnMeasure 클릭 | 없음 | 3SPAN 호출, 시트 재구성 | btnMeasure_Click, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0009-029 | 이벤트 | 화면 열기 완료 | btnColumn 클릭 | 없음 | 3SPAN 호출, 시트 재구성 | BtnColumn_Click, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0009-030 | 이벤트 | 화면 열기 완료 | btnW26 클릭 | 없음 | dCalendar 기간 변경. 기간 값 확인 필요 | BtnW26_Click, `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| TC-SCP0009-031 | 이벤트 | 화면 열기 완료 | btnW52 클릭 | 없음 | dCalendar 기간 변경. 기간 값 확인 필요 | BtnW52_Click, `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| TC-SCP0009-032 | 이벤트 | 화면 열기 완료 | btnWLast 클릭 | 없음 | dCalendar 기간 변경. 기간 값 확인 필요 | BtnWLast_Click, `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| TC-SCP0009-033 | 이벤트 | 화면 열기 완료 | cboDivision 변경 | 81 → EE | 기간 재설정 | CboDivision_SelectedIndexChanged, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` |
| TC-SCP0009-034 | 이벤트 | 화면 열기 완료 | cboPlanDate 변경 | 다른 Plan-date | dCalendar 재설정 | CboPlanDate_SelectedIndexChanged, `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| TC-SCP0009-035 | 이벤트 | 화면 열기 완료 | cboBizType 변경 | 다른 Operation Group | 동작 확인 필요 | CboBizType_SelectedIndexChanged |
| TC-SCP0009-036 | 이벤트 | 화면 열기 완료 | cboPlanType 변경 | 다른 Plan-type | 동작 확인 필요 | CboPlanType_SelectedIndexChanged |
| TC-SCP0009-037 | 이벤트 | 화면 열기 완료 | cboPlanSeq 변경 | 다른 Seq | 동작 확인 필요 | CboPlanSeq_SelectedIndexChanged |
| TC-SCP0009-038 | 이벤트 | cboDivision=40 | clbTeam 항목 체크 | Team 1건 | clbCustomer, clbFromSite, clbToSite 목록 재구성. 대상 확인 필요 | clbTeam_SelectedIndexChanged, `biz:CommonData.CommonDataList` [code=EndCustomerByDivision40], [code=SiteByEndCustomer40] |
| TC-SCP0009-039 | 이벤트 | 화면 열기 완료 | btnProject 클릭 | 없음 | 동작 확인 필요 | BtnProject_Click |
| TC-SCP0009-040 | 이벤트 | 화면 열기 완료 | btnItem_Id 클릭 | 없음 | 동작 확인 필요 | BtnItem_Id_Click |
| TC-SCP0009-041 | division | 필수 조건 선택 | 조회 버튼 클릭 | cboDivision=40 | Shipment Request 표시 컬럼 27개. EXTRA_SPEC, product_group 외 8개 표시, ELECTRODE_TYPE, ORIGIN_TO_DIVISION_ID, ORIGIN_FROM_DIVISION_ID 숨김 | FindButton, InitSpread_2, Shipment Request |
| TC-SCP0009-042 | division | 필수 조건 선택 | 조회 버튼 클릭 | cboDivision=81 | Shipment Request 표시 컬럼 17개 | FindButton, Shipment Request |
| TC-SCP0009-043 | division | 필수 조건 선택 | 조회 버튼 클릭 | cboDivision=82 | Shipment Request 표시 컬럼 17개 | FindButton, Shipment Request |
| TC-SCP0009-044 | division | 필수 조건 선택 | 조회 버튼 클릭 | cboDivision=EE | Shipment Request 표시 컬럼 20개. ELECTRODE_TYPE, ORIGIN_TO_DIVISION_ID, ORIGIN_FROM_DIVISION_ID 표시, EXTRA_SPEC 숨김 | FindButton, Shipment Request |
| TC-SCP0009-045 | division | cboDivision=81_HD, 조회 완료 | spdMain 행 더블클릭 | 행 1건 | Pegging Info 표시 컬럼 19개 | SpdMain_CellDoubleClick, Pegging Info |
| TC-SCP0009-046 | division | cboDivision=EE_HD, 조회 완료 | spdMain 행 더블클릭 | 행 1건 | Pegging Info 표시 컬럼 22개 | SpdMain_CellDoubleClick, Pegging Info |
| TC-SCP0009-047 | 그리드 | cboDivision=40 과 EE 각각 조회 | spdMain 행 더블클릭 | 행 1건 | Plan Problem 12개 컬럼, 두 division 같음 | SpdMain_CellDoubleClick, Plan Problem |
| TC-SCP0009-048 | 그리드 | 005 조회 완료 | spdMain 날짜 헤더 확인 | 없음 | 0행 LARGE_CLASS_LABEL_NAME, 1행 SMALL_CLASS_LABEL_NAME, 2행 COLUMN_LABEL_NAME. "B_" 컬럼 숨김, SAT 파랑, SUN 빨강, from_site_name, transport_mode 굵은 글꼴 | InitSpreadDateColumn, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, Shipment Request |
| TC-SCP0009-049 | 권한 | TB_FX_GroupMenuAuth 13행 중 조회 전용 그룹 계정 | 화면 열기 뒤 저장 버튼, btnFix 확인 | 조회 전용 계정 | 저장, Fix 불가. 그룹별 값 확인 필요 | SaveButton, BtnFix_Click |
| TC-SCP0009-050 | 권한 | 조회 완료, PLAN_STATUS 확정 상태 Plan | spdMain 날짜 셀 수정 시도 | 확정 Plan | 편집 불가. GetIsEditable 기준 값 확인 필요 | SaveButton, GetIsEditable |

담당별 커버리지: 이벤트 핸들러 23개, 엔드포인트 14개, 시트 3개 각 1건 이상. division 40, 81, 82, EE, 81_HD, EE_HD 포함.

# SCP0025 Shipment Plan Fix 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0025-001 | 초기화 | 메뉴 권한 있음 | 화면 SCP0025 열기 | 없음 | cboBizType, cboDivision 목록 채워짐. 대상 콤보 매핑 확인 필요 | Form_Load, `biz:CommonData.CommonDataList` [code=LookupCommon], UP_FX_GetCommonDataList, InitControls:192, 195 |
| TC-SCP0025-002 | 초기화 | 화면 열림 | cboBucketType 목록 펼치기 | 없음 | DAILY, WEEKLY, MONTHLY 코드 항목 표시. 기본 선택값 확인 필요 | `DM.DM0003_GET_BUCKET_TYPE_CODE`, DM0003_GET_BUCKET_TYPE_CODE, GetBucketType:227 |
| TC-SCP0025-003 | 초기화 | 화면 열림 | btnWLast 텍스트 확인 | 없음 | btnWLast 텍스트 "W" + dailyPlanPeriod 표시 | `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`, SCM0001_GET_SCP_DAILY_PLAN_PERIOD, InitControls:221 |
| TC-SCP0025-004 | 초기화 | 화면 열림 | dCalendar 기간 확인 | 없음 | SP 결과 기간이 dCalendar 에 설정됨 | Form_Load > CreateSpread > GetDayRange, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, SCM0001_GET_SCP_DAY_PERIOD |
| TC-SCP0025-005 | 초기화 | 화면 열림 | spdMain 헤더 확인 | 없음 | 시트 Shipment Plan Fix 생성, 헤더 3행. 날짜 헤더 0행 LARGE_CLASS_LABEL_NAME, 1행 SMALL_CLASS_LABEL_NAME, 2행 COLUMN_LABEL_NAME | Shipment Plan Fix, `biz:CommonData.CommonDataList` [code=SpreadTitle], `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, SCP0009_GET_SHEET_CALENDAR_3SPAN, InitSpreadDateColumn 388~416 |
| TC-SCP0025-006 | 초기화 | 화면 열림 | clbElecType 활성 상태 확인 | 없음 | Enabled false(205) 또는 true(209). 판정 조건 확인 필요 | Form_Load, InitControls 205, 209 |
| TC-SCP0025-007 | 조회 | 조회 대상 데이터 있음 | cboBizType, cboDivision, cboBucketType, dCalendar 선택 후 조회 버튼 클릭 | Division 81, Bucket DAILY, Period 기본값 | spdMain 에 SCP_ANL_SHIPMENT_PLAN_FIX 결과 표시. SetSpreadColumn(568) 실행 | FindData_Main, `SCP.SCP0025_GET_SHIPMENT_PLAN_FIX`, SCP0025_GET_SHIPMENT_PLAN_FIX |
| TC-SCP0025-008 | 조회 | 화면 열림 | txtItem_Id 에 Model 여러 줄 입력 후 조회 | Model 2건 줄바꿈 입력 | 입력 Model 조건으로 조회됨. 구분자 처리 확인 필요 | `SCP.SCP0025_GET_SHIPMENT_PLAN_FIX`, SCP0025_GET_SHIPMENT_PLAN_FIX (STRING_SPLIT 참조) |
| TC-SCP0025-009 | 조회 | 조건에 맞는 데이터 없음 | 조회 버튼 클릭 | 데이터 없는 Period | 그리드 0행. SetSpreadColumn(568) 미실행. 안내 메시지 확인 필요 | FindData_Main 568, `SCP.SCP0025_GET_SHIPMENT_PLAN_FIX` |
| TC-SCP0025-010 | 조회 | SP 오류 발생 상태 | 조회 버튼 클릭 | SP 오류 유발 조건 | 오류 메시지 표시, 그리드 미갱신. 메시지 원문 확인 필요 | `SCP.SCP0025_GET_SHIPMENT_PLAN_FIX`, SCP0025_GET_SHIPMENT_PLAN_FIX |
| TC-SCP0025-011 | 조회 | 화면 열림 | cboDivision 비운 뒤 조회 버튼 클릭 | Division 없음 | 필수값 차단 여부 확인 필요 (라벨 "Division*") | FindData_Main, `SCP.SCP0025_GET_SHIPMENT_PLAN_FIX` |
| TC-SCP0025-012 | 조회 | 조회 1회 완료 | Period 바꾼 뒤 다시 조회 | 기간 변경 | 날짜 헤더가 새 기간으로 다시 생성됨 | FindData_Main > InitSpread_2 > GetSpdTitle, `biz:CommonData.CommonDataList` [code=SpreadTitle], `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0025-013 | division | 조회 데이터 있음 | cboDivision 에서 비EE division 선택 후 조회 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 각각 | ELECTRODE_TYPE, ORIGIN_TO_DIVISION_ID, ORIGIN_FROM_DIVISION_ID 숨김. 표시 고정 컬럼 11개 | Shipment Plan Fix, InitSpread_2 264~266 |
| TC-SCP0025-014 | division | 조회 데이터 있음 | cboDivision 에서 EE division 선택 후 조회 | EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 각각 | 위 3개 컬럼 표시. 표시 고정 컬럼 14개 | Shipment Plan Fix, InitSpread_2 270~272 |
| TC-SCP0025-015 | division | 조회 데이터 있음 | cboDivision 에서 EE 와 81 함께 선택 후 조회 | EE, 81 | 판정 기준 확인 필요 | InitSpread_2 261, 264~272 |
| TC-SCP0025-016 | 그리드 | TC-SCP0025-007 완료 | spdMain 고정 컬럼 헤더, 폭, 정렬 확인 | 없음 | division_id 40 Center, biz_type_name 80 Left, item_id 95 Left, nick_name 65, to_site_description 65, from_site_description 70, incoterms 45, project_code 85, transport_mode 40, lt_total 45 Right, measure 80. 고정 컬럼 헤더 3행 병합 | Shipment Plan Fix, InitSpread 292~331 (호출자 확인 필요) |
| TC-SCP0025-017 | 그리드 | TC-SCP0025-007 완료 | 숨김 컬럼 확인 | 없음 | division_name, biz_type, to_site, from_site, to_yyyymmdd, BOD_ID 숨김 | Shipment Plan Fix, grid_effective |
| TC-SCP0025-018 | 그리드 | TC-SCP0025-007 완료 | 날짜 컬럼 확인 | 없음 | "B_" 포함 컬럼 폭 0 숨김, 그 외 숫자 컬럼 폭 70 표시 | Shipment Plan Fix, InitSpreadDateColumn 374, 378 |
| TC-SCP0025-019 | 그리드 | 조회 기간에 토, 일 포함 | 날짜 컬럼 글자색 확인 | 없음 | DAY_CODE SAT 파랑, SUN 빨강 | Shipment Plan Fix, InitSpreadDateColumn 382 |
| TC-SCP0025-020 | 이벤트 | 조회 완료, chkSum 해제 | cboBucketType DAILY 선택 | DAILY | D_ 표시, W_ 숨김, M_ 숨김 | cboBucketType_SelectedIndexChanged, SetSpreadColumn 1206, 1210 |
| TC-SCP0025-021 | 이벤트 | 조회 완료, chkSum 해제 | cboBucketType WEEKLY 선택 | WEEKLY | D_ 숨김, W_ 표시, M_ 숨김 | cboBucketType_SelectedIndexChanged, SetSpreadColumn 1215, 1218, 1222 |
| TC-SCP0025-022 | 이벤트 | 조회 완료 | cboBucketType MONTHLY 선택 | MONTHLY | D_, W_ 숨김, M_ 표시. 숨김 고정 컬럼 표시 전환 여부 확인 필요 | cboBucketType_SelectedIndexChanged, SetSpreadColumn 1227, 1230 |
| TC-SCP0025-023 | 이벤트 | 조회 완료, cboBucketType DAILY | chkSum 체크 → 해제 | 체크, 해제 | 체크 시 W_, M_ 표시, 해제 시 숨김. D_ 표시 유지 | chkSum_CheckedChanged, SetSpreadColumn 1197, 1210 |
| TC-SCP0025-024 | 이벤트 | 조회 완료, cboBucketType WEEKLY | chkSum 체크 | 체크 | M_ 표시, W_ 표시 유지 | chkSum_CheckedChanged, SetSpreadColumn 1222 |
| TC-SCP0025-025 | 이벤트 | 화면 열림 | cboDivision 값 변경 | 81 → EE | btnWLast 텍스트 "W" + dailyPlanPeriod 로 갱신 | CboDivision_SelectedIndexChanged, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`, SCM0001_GET_SCP_DAILY_PLAN_PERIOD, 443 |
| TC-SCP0025-026 | 이벤트 | 화면 열림 | btnItem_Id 클릭, 팝업에서 Model 선택 | Model 1건 | txtItem_Id 에 선택 값 입력됨 | BtnItem_Id_Click 1263 |
| TC-SCP0025-027 | 이벤트 | 화면 열림 | btnW26 클릭 | 없음 | dCalendar 기간 변경. 기간 값 확인 필요 | BtnW26_Click, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, SCM0001_GET_SCP_DAY_PERIOD |
| TC-SCP0025-028 | 이벤트 | 화면 열림 | btnW52 클릭 | 없음 | dCalendar 기간 변경. 기간 값 확인 필요 | BtnW52_Click, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, SCM0001_GET_SCP_DAY_PERIOD |
| TC-SCP0025-029 | 이벤트 | 화면 열림 | btnWLast 클릭 | 없음 | dCalendar 기간 변경. 기간 값 확인 필요 | BtnWLast_Click, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, SCM0001_GET_SCP_DAY_PERIOD |
| TC-SCP0025-030 | 이벤트 | 조회 결과 화면 높이 초과 | spdMain 세로 스크롤 | 없음 | 동작 확인 필요. 서버 호출 없음 | SpdMain_TopChange |
| TC-SCP0025-031 | 이벤트 | 조회 완료 | spdMain 셀 더블클릭 | 데이터 셀 1개 | 동작 확인 필요. 서버 호출 없음 | SpdMain_CellDoubleClick |
| TC-SCP0025-032 | 저장 | 조회 완료, Unfix 대상 행 있음, PLAN_STATUS 통과 상태 | spdMain 에서 대상 선택 후 btnUnfix 클릭 | p_* 15개 파라미터 | SCP0025_SAVE_SHIPMENT_PLAN_FIX_DATASET 실행, result_code 정상, result_cnt 건수 반환. SCP_ANL_SHIPMENT_PLAN_FIX_H INSERT 확인 | BtnUnfix_Click, `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFix], `SCP\Analysis\SCP0025_ShipmentPlanFix#SaveShipmentPlanFix`, SCP0025_SAVE_SHIPMENT_PLAN_FIX_DATASET |
| TC-SCP0025-033 | 저장 | TC-SCP0025-032 완료 | SCM_SYS_LOG_BATCH 행 조회 | 저장 시각 | 로그 행 INSERT 확인. 1회, 2회 기록 여부 기록 | `SCP.PR_SCM_SYS_LOG_BATCH`, PR_SCM_SYS_LOG_BATCH, SCM_SYS_LOG_BATCH:1156 |
| TC-SCP0025-034 | 저장 | TC-SCP0025-032 완료 | spdMain 재조회 결과 확인 | 없음 | FindData_Main 재실행, 저장 결과 반영된 행 표시 | BtnUnfix_Click > SaveData_FixInfo_U > FindData_Main, `SCP.SCP0025_GET_SHIPMENT_PLAN_FIX` |
| TC-SCP0025-035 | 저장 | PLAN_STATUS 차단 상태 | btnUnfix 클릭 | PLAN_STATUS 차단 값 (확인 필요) | 저장 미실행. 메시지 원문 확인 필요 | BtnUnfix_Click 766 |
| TC-SCP0025-036 | 저장 | SP 오류 결과 반환 상태 | btnUnfix 클릭 | 오류 유발 데이터 | result_code 오류, err_message 표시. 재조회 여부 확인 필요 | SaveData_FixInfo_U 1110, 1112, `SCP\Analysis\SCP0025_ShipmentPlanFix#SaveShipmentPlanFix` |
| TC-SCP0025-037 | 권한 | TB_FX_GroupMenuAuth 13행 중 조회만 가진 그룹 계정 | 화면 SCP0025 열고 btnUnfix 상태 확인 | 그룹 계정 | btnUnfix 사용 가능 여부 확인 필요. C/R/U/D 값 미확인 | BtnUnfix_Click, TB_FX_GroupMenuAuth |

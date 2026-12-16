# SCP0018 단위테스트 (Waterfall Shipment Plan SEMI)

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0018-001 | 초기화 | 메뉴 권한 있는 사용자 로그인 | SCP0018 화면 열기 | 없음 | cboDivision 등 콤보 값 채움. 공통코드 호출 3건 | Form_Load, `biz:CommonData.CommonDataList` |
| TC-SCP0018-002 | 초기화 | TC-001 후 | spdMain 헤더 확인 | 없음 | 시트 Waterfall Shipment Plan 생성, 헤더 3행, 높이 20 | Form_Load, Waterfall Shipment Plan |
| TC-SCP0018-003 | 초기화 | TC-001 후 | 화면 열기 직후 날짜 헤더 호출 확인 | cboBucketType 초기값 | 날짜 헤더 SP 1건 호출, 날짜 컬럼 생성 | Form_Load, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0018-004 | 조회 | 조회조건 값이 있는 데이터 존재 | cboDivision, cboOperGroup, clbVersion, dCalendar 입력 후 조회 버튼 | Division 81, Operation Group 1건, Version 1건, Period 1개월 | spdMain 행 표시, 고정 컬럼 11개 표시 | FindData_Main, `SCP.SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL`, SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL |
| TC-SCP0018-005 | 조회 | 조건에 맞는 데이터 0건 | TC-004 절차, 데이터 없는 기간 지정 | Period 데이터 없는 기간 | spdMain 0행. 안내 메시지 원문 확인 필요 | `SCP.SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL` |
| TC-SCP0018-006 | 조회 | SP 오류 상황(DB 연결 끊김 등) | 조회 버튼 | TC-004 값 | 오류 메시지 표시, 화면 멈춤 없음. 메시지 원문 확인 필요 | `SCP.SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL` |
| TC-SCP0018-007 | 조회 | 화면 열림 | clbVersion 선택 해제 후 조회 버튼 | Version 빈값 | AS-IS 동작 확인 필요. 라벨 "Version*" 필수 표시 | FindData_Main, `SCP.SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL` |
| TC-SCP0018-008 | 이벤트 | 화면 열림 | cboBucketType 에서 WEEKLY_ISO 선택 | WEEKLY_ISO | InitSpreadDateColumnISO 경로. 날짜 컬럼 폭 100, 헤더 MMDD_LABEL_NAME, COLUMN_LABEL_NAME, "SUM" | CboBucketType_SelectedIndexChanged, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO`, SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO |
| TC-SCP0018-009 | 이벤트 | 화면 열림 | cboBucketType 에서 DAILY 선택 | DAILY, chkSum 미체크 | NotISO 경로. 일 컬럼 표시, 월 컬럼 숨김 | CboBucketType_SelectedIndexChanged, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, SCP0009_GET_SHEET_CALENDAR_3SPAN |
| TC-SCP0018-010 | 이벤트 | 화면 열림 | cboBucketType 에서 WEEKLY 선택 | WEEKLY, chkSum 미체크 | 일 컬럼 숨김, 주 컬럼 표시, 월 컬럼 숨김 | CboBucketType_SelectedIndexChanged, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0018-011 | 이벤트 | 화면 열림 | cboBucketType 에서 MONTHLY 선택 | MONTHLY | 일, 주 컬럼 숨김, 월 컬럼 표시 | CboBucketType_SelectedIndexChanged, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0018-012 | 이벤트 | 화면 열림 | btnMeasure 클릭 | 없음 | 날짜 컬럼 다시 만듦. Measure 선택 동작 확인 필요 | btnMeasure_Click, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0018-013 | 이벤트 | cboBucketType WEEKLY, 조회 완료 | chkSum 체크 | chkSum 체크 | 월 컬럼 표시 (547). Designer.cs:272 핸들러 실행 | chkSum_CheckedChanged |
| TC-SCP0018-014 | 이벤트 | TC-013 후 | chkSum 체크 해제 | chkSum 미체크 | 월 컬럼 숨김. InitEvent:494 핸들러 실행, 2개 핸들러 중복 실행 결과 확인 필요 | ChkSum_CheckedChanged |
| TC-SCP0018-015 | 이벤트 | 화면 열림 | cboDivision 값 변경 | 81 → EE | 핸들러 실행. cboOperGroup 목록 변경 여부 확인 필요 | CboDivision_SelectedIndexChanged1 |
| TC-SCP0018-016 | 이벤트 | 화면 열림 | clbVersion 항목 선택 변경 | Version 2건 선택 | 핸들러 실행. 결과 확인 필요 | ClbVersion_SelectedIndexChanged |
| TC-SCP0018-017 | 이벤트 | 화면 열림 | btnItem_Id 클릭, 팝업에서 Model 선택 | Model 1건 | txtItemId 에 선택 값 입력 (1150) | BtnItem_Id_Click |
| TC-SCP0018-018 | 이벤트 | 조회 완료 | spdMain 셀 더블클릭 | 데이터 행 1건 | 핸들러 실행. 동작 확인 필요 | SpdMain_CellDoubleClick |
| TC-SCP0018-019 | 이벤트 | 조회 결과 화면 높이 초과 | spdMain 세로 스크롤 | 없음 | 핸들러 실행. 동작 확인 필요 | SpdMain_TopChange |
| TC-SCP0018-020 | 그리드 | division 81 조회 완료 | spdMain 고정 컬럼 확인 | 없음 | 표시 11개: Division, Operation Group, Model, Nick Name, From Site, BOH (From Site), To Site, Trans Mode, L/T(Day), Version, Measure. 숨김 10개 | Waterfall Shipment Plan |
| TC-SCP0018-021 | 그리드 | cboBucketType DAILY 조회 완료 | 날짜 컬럼 글자색 확인 | 없음 | DAY_CODE SAT 파랑, SUN 빨강 | Waterfall Shipment Plan, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0018-022 | 그리드 | cboBucketType DAILY 조회 완료 | COLUMN_NAME 에 "B_" 들어간 컬럼 확인 | 없음 | 해당 컬럼 폭 0 숨김 | Waterfall Shipment Plan, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0018-023 | 그리드 | cboBucketType DAILY 조회 완료 | chkSum 체크 후 월 컬럼 확인 | chkSum 체크 | 월 컬럼 표시 (529). 주 컬럼 최종 값 확인 필요 | Waterfall Shipment Plan, chkSum_CheckedChanged |
| TC-SCP0018-024 | division | 화면 열림 | cboDivision 40 선택 후 조회 | 40 | ELECTRODE_TYPE, ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID 숨김. 컬럼 21개 | Waterfall Shipment Plan, `SCP.SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL` |
| TC-SCP0018-025 | division | 화면 열림 | cboDivision 81 선택 후 조회 | 81 | 3개 컬럼 숨김. 컬럼 21개 | Waterfall Shipment Plan |
| TC-SCP0018-026 | division | 화면 열림 | cboDivision 81_HD 선택 후 조회 | 81_HD | 3개 컬럼 숨김. 컬럼 21개 | Waterfall Shipment Plan |
| TC-SCP0018-027 | division | 화면 열림 | cboDivision 81_HG 선택 후 조회 | 81_HG | 3개 컬럼 숨김. 컬럼 21개 | Waterfall Shipment Plan |
| TC-SCP0018-028 | division | 화면 열림 | cboDivision 81_HM 선택 후 조회 | 81_HM | 3개 컬럼 숨김. 컬럼 21개 | Waterfall Shipment Plan |
| TC-SCP0018-029 | division | 화면 열림 | cboDivision 81_ST 선택 후 조회 | 81_ST | 3개 컬럼 숨김. 컬럼 21개 | Waterfall Shipment Plan |
| TC-SCP0018-030 | division | 화면 열림 | cboDivision 81_UC 선택 후 조회 | 81_UC | 3개 컬럼 숨김. 컬럼 21개 | Waterfall Shipment Plan |
| TC-SCP0018-031 | division | 화면 열림 | cboDivision 82 선택 후 조회 | 82 | 3개 컬럼 숨김. 컬럼 21개 | Waterfall Shipment Plan |
| TC-SCP0018-032 | division | 화면 열림 | cboDivision EE 선택 후 조회 | EE | ELECTRODE_TYPE, ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID 표시. 컬럼 24개, 표시 고정 컬럼 14개 | Waterfall Shipment Plan, `SCP.SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL` |
| TC-SCP0018-033 | division | 화면 열림 | cboDivision EE_HD 선택 후 조회 | EE_HD | 3개 컬럼 표시. 컬럼 24개 | Waterfall Shipment Plan |
| TC-SCP0018-034 | division | 화면 열림 | cboDivision EE_HG 선택 후 조회 | EE_HG | 3개 컬럼 표시. 컬럼 24개 | Waterfall Shipment Plan |
| TC-SCP0018-035 | division | 화면 열림 | cboDivision EE_HM 선택 후 조회 | EE_HM | 3개 컬럼 표시. 컬럼 24개 | Waterfall Shipment Plan |
| TC-SCP0018-036 | division | 화면 열림 | cboDivision EE_ST 선택 후 조회 | EE_ST | 3개 컬럼 표시. 컬럼 24개 | Waterfall Shipment Plan |
| TC-SCP0018-037 | division | 화면 열림 | cboDivision EE_UC 선택 후 조회 | EE_UC | 3개 컬럼 표시. 컬럼 24개 | Waterfall Shipment Plan |
| TC-SCP0018-038 | 권한 | 메뉴 R 권한 사용자 | 화면 열기, 버튼 영역 확인 | 없음 | 조회만 가능. 저장, 삭제 버튼 없음. 그룹별 권한 값 확인 필요 | Form_Load, `SCP.SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL` |
| TC-SCP0018-039 | 초기화 | 공통코드 조회 오류 상황 | 화면 열기 | 없음 | 오류 메시지 표시, 콤보 빈값. 메시지 원문 확인 필요 | Form_Load, `biz:CommonData.CommonDataList` |
| TC-SCP0018-040 | 이벤트 | 날짜 헤더 SP 결과 0건 기간 | cboBucketType 변경 | DAILY | 날짜 컬럼 0개, 고정 컬럼만 표시. AS-IS 동작 확인 필요 | CboBucketType_SelectedIndexChanged, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |

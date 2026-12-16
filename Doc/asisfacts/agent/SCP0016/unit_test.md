# SCP0016 Waterfall Shipment Plan FG 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0016-001 | 초기화 | 메뉴 권한 있음 | 화면 열기 | 없음 | LookupCommon 2회 호출, 대상 콤보 2개 값 채움 | Form_Load, InitControls 207/210, `biz:CommonData.CommonDataList` |
| TC-SCP0016-002 | 초기화 | 메뉴 권한 있음 | 화면 열기, spdMain 시트명과 헤더 확인 | 없음 | 시트 Waterfall Shipment Plan 1개 생성, 헤더 3줄, 고정 표시 컬럼 20개 | Form_Load, CreateSpread 294, SetSheetHeaderColumn 308, Waterfall Shipment Plan |
| TC-SCP0016-003 | 초기화 | cboBucketType 초기값 WEEKLY_ISO 아님 | 화면 열기, spdMain 날짜 컬럼 확인 | 없음 | 날짜 헤더 SP 결과 행 수만큼 날짜 컬럼 생성함. 호출 SP 확인 필요 | Form_Load, GetSpdTitle 1123, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, `SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0016-004 | 초기화 | 공통코드 결과 0건 | 화면 열기 | LookupCommon 결과 0건 | 대상 콤보 빈 목록, 화면 오류 없음 | Form_Load, `biz:CommonData.CommonDataList` |
| TC-SCP0016-005 | 조회 | 화면 열림 | cboDivision 비움, 조회 실행 | cboDivision 빈값 | 조회 차단 여부, 메시지 원문 AS-IS 대조 확인 필요 | FindButton, FindData_Main, 라벨 "Division*" |
| TC-SCP0016-006 | 조회 | 화면 열림 | cboBizType, cboDivision, clbVersion, dCalendar 입력, 조회 실행 | Division 81, Version 1건, Period 1개월 | 메인 조회 SP 호출, spdMain 데이터 표시 | FindButton, FindData_Main 739, `SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL`, `SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL` |
| TC-SCP0016-007 | 조회 | TC-006 조건 | 조회 실행, 피벗 헤더 호출 확인 | TC-006 과 같음 | 피벗 헤더 SP 호출, 날짜 컬럼 헤더 표시 | FindData_Main 782, `SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL`, `SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL` |
| TC-SCP0016-008 | 조회 | 데이터 없는 조건 | 조회 실행 | 데이터 없는 Version | spdMain 0행, SetSpreadColumn 호출 안 함 | FindData_Main 901, `SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL` |
| TC-SCP0016-009 | 조회 | 메인 조회 SP 오류 발생 환경 | 조회 실행 | SP 오류 응답 | 오류 메시지 표시, spdMain 이전 데이터 처리 방식 AS-IS 대조 확인 필요 | FindData_Main, `SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL` |
| TC-SCP0016-010 | 조회 | 조회 1건 이상 | 조회 실행, 날짜 헤더 재생성 확인 | TC-006 과 같음 | InitSpread_2 재실행, 날짜 컬럼 재생성 | FindData_Main > InitSpread_2 > GetSpdTitle, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0016-011 | 이벤트 | 화면 열림 | cboDivision 값 변경 | 81 → EE | 엔드포인트 호출 없음. 화면 처리 내용 AS-IS 대조 확인 필요 | CboDivision_SelectedIndexChanged |
| TC-SCP0016-012 | 이벤트 | 화면 열림 | clbVersion 체크 변경 | Version 1건 → 2건 | 엔드포인트 호출 없음. 화면 처리 내용 AS-IS 대조 확인 필요 | ClbVersion_SelectedIndexChanged |
| TC-SCP0016-013 | 이벤트 | 화면 열림 | cboBucketType 에서 WEEKLY_ISO 선택 | WEEKLY_ISO | ISO 날짜 컬럼 생성, 너비 100, 헤더 0줄 MMDD_LABEL_NAME, 1줄 COLUMN_LABEL_NAME, 2줄 "SUM" | cboBucketType_SelectedIndexChanged, InitSpreadDateColumn 554, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO`, `SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO` |
| TC-SCP0016-014 | 이벤트 | 조회 1건 이상 | cboBucketType 에서 DAILY 선택 | DAILY, chkSum 해제 | Daily 컬럼 표시, Monthly 컬럼 숨김. Weekly 컬럼 표시값 확인 필요 | cboBucketType_SelectedIndexChanged 1202, SetSpreadColumn 1235/1240, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0016-015 | 이벤트 | 조회 1건 이상 | cboBucketType 에서 WEEKLY 선택 | WEEKLY, chkSum 해제 | Daily 컬럼 숨김, Weekly 컬럼 표시, Monthly 컬럼 숨김 | cboBucketType_SelectedIndexChanged, SetSpreadColumn 1249/1253/1258 |
| TC-SCP0016-016 | 이벤트 | 조회 1건 이상 | cboBucketType 에서 MONTHLY 선택 | MONTHLY | Daily, Weekly 컬럼 숨김, Monthly 컬럼 표시 | cboBucketType_SelectedIndexChanged, SetSpreadColumn 1273/1277 |
| TC-SCP0016-017 | 이벤트 | 화면 열림 | dCalendar 기간 변경 | 1개월 → 2개월 | 날짜 컬럼 재생성, 컬럼 수 기간에 맞게 바뀜 | dCalendar_ValueChanged, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0016-018 | 이벤트 | 조회 1건 이상, Bucket WEEKLY | chkSum 체크 후 해제 | chkSum 체크 → 해제 | 체크 때 Monthly 컬럼 표시, 해제 때 숨김 | chkSum_CheckedChanged 1213, SetSpreadColumn 1258 |
| TC-SCP0016-019 | 이벤트 | 화면 열림 | btnProject 클릭, 팝업에서 Project 선택 | Project 1건 | txtProject 에 선택 코드 입력됨 | BtnProject_Click 1323 |
| TC-SCP0016-020 | 이벤트 | 화면 열림 | btnItem_Id 클릭, 팝업에서 Model 선택 | Model 1건 | txtItem_Id 에 선택 값 입력됨 | BtnItem_Id_Click 1303 |
| TC-SCP0016-021 | 이벤트 | 화면 열림 | btnMeasure 클릭 | 없음 | 시트 재생성, 날짜 헤더 SP 호출. 팝업 여부 확인 필요 | btnMeasure_Click, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO` |
| TC-SCP0016-022 | 이벤트 | 화면 열림 | btnColumn 클릭 | 없음 | 시트 재생성, 날짜 헤더 SP 호출. 팝업 여부 확인 필요 | BtnColumn_Click, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0016-023 | 이벤트 | 조회 1건 이상 | spdMain 데이터 셀 더블클릭 | 1행 셀 | 엔드포인트 호출 없음. 화면 처리 내용 AS-IS 대조 확인 필요 | SpdMain_CellDoubleClick |
| TC-SCP0016-024 | 이벤트 | 조회 결과 화면 높이 초과 | spdMain 세로 스크롤 | 아래로 1페이지 | 엔드포인트 호출 없음. 화면 처리 내용 AS-IS 대조 확인 필요 | SpdMain_TopChange |
| TC-SCP0016-025 | 그리드 | 화면 열림 | spdMain 고정 컬럼 헤더 확인 | Division 81 | 표시 20개 헤더가 화면설계서 §4-1 과 일치, 숨김 8개 비표시 | Waterfall Shipment Plan, SetSheetHeaderColumn 308 |
| TC-SCP0016-026 | 그리드 | Bucket DAILY | 날짜 헤더 SP 결과에 "B_" 가 1번 이후 위치에 있는 COLUMN_NAME 포함 | 해당 컬럼 1건 | 해당 컬럼 AddTextColumn, 너비 0, 숨김 | Waterfall Shipment Plan, InitSpreadDateColumnNotISO 493, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0016-027 | 그리드 | Bucket DAILY, 기간에 토, 일 포함 | 날짜 컬럼 글자색 확인 | DAY_CODE SAT, SUN | SAT 파랑, SUN 빨강 | Waterfall Shipment Plan, InitSpreadDateColumnNotISO 507 |
| TC-SCP0016-028 | 그리드 | 날짜 헤더 SP 결과 0행 | Bucket 변경 | 기간 범위 밖 | 날짜 컬럼 0개, 고정 컬럼만 표시 | cboBucketType_SelectedIndexChanged, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, Waterfall Shipment Plan |
| TC-SCP0016-029 | division | 14개 division 권한 계정 | cboDivision 을 division별로 바꿔 화면 열기 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 14개 division 표시 컬럼 20개로 같음 | Waterfall Shipment Plan, grid_effective.csv |
| TC-SCP0016-030 | 이벤트 | 화면 열림 | clbElecType 활성 상태 확인 | 전환 조건 값 | Enabled false, true 전환 조건 AS-IS 대조 확인 필요 | SetChangedControl 245/249 |
| TC-SCP0016-031 | 권한 | 조회 권한만 있는 그룹 | 화면 열기, 조회 실행 | TC-006 과 같음 | 조회 가능함. 저장, 삭제 버튼 사용처 없음 | TB_FX_GroupMenuAuth 13행, FindButton, `SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL` |

- 주석 처리 호출 4건(267, 825, 1156, 1157줄)은 테스트 대상에서 제외함

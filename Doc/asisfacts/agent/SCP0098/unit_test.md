# SCP0098 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0098-001 | 초기화 | 로그인 완료 | 화면 SCP0098 연다 | 없음 | 공통코드 3종 조회 호출됨. clbPlantSite, cboDayWeek, clbLine 후보 채워짐(대상 연결 확인 필요) | Form_Load, `biz:CommonData.CommonDataList` (PlantByDivisionOperation, DATE_WEEKLY, LineByOperation) |
| TC-SCP0098-002 | 초기화 | 로그인 완료 | 화면 연 뒤 dCalendar 값 확인 | 없음 | 기간 기본값이 SP 결과로 채워짐 | Form_Load, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, SCM0001_GET_SCP_DAILY_PLAN_PERIOD, SCM0001_GET_SCP_DAY_PERIOD |
| TC-SCP0098-003 | 초기화 | 로그인 완료 | 화면 연 뒤 spdMain 헤더 확인 | 없음 | 시트 CAPA_SMALL 생성, 헤더 3단, 날짜 컬럼 생성됨 | Form_Load, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, SCP0009_GET_SHEET_CALENDAR_3SPAN, CAPA_SMALL |
| TC-SCP0098-004 | 초기화 | 로그인 완료 | 화면 연 뒤 타이틀 SP 호출 로그 확인 | 없음 | SP 1회 호출됨. 결과 사용처 확인 필요 | Form_Load, `SCM.SCM_SYS_GET_SPREAD_TITLE`, SCM_SYS_GET_SPREAD_TITLE |
| TC-SCP0098-005 | 초기화 | 로그인 완료 | 화면 연 뒤 cboDivision, chkDetail 상태 확인 | 없음 | cboDivision 비활성, chkDetail Checked=true, 화면 숨김 | Form_Load(183), Designer.cs:255, 288 |
| TC-SCP0098-006 | 이벤트 | cboDivision 활성 상태(테스트 조건) | cboDivision 값 변경 | Div 81 | 공통코드 3종, 기간 기본값 다시 조회됨 | CboDivision_SelectedIndexChanged, `biz:CommonData.CommonDataList`, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` |
| TC-SCP0098-007 | 이벤트 | 화면 진입 완료 | clbPlantSite 항목 체크 변경 | Plant Site 1건 | 처리 결과 AS-IS 실행과 대조함. 처리 내용 확인 필요 | ClbPlantSite_SelectedIndexChanged |
| TC-SCP0098-008 | 이벤트 | 화면 진입 완료 | cboBucketType 값 변경 | Bucket DAILY | 날짜 컬럼 재생성됨 | cboBucketType_SelectedIndexChanged, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, CAPA_SMALL |
| TC-SCP0098-009 | 이벤트 | 화면 진입 완료 | btnMeasure 클릭 | 없음 | CAPA_SMALL 재초기화됨. Measure 선택 화면 여부 확인 필요 | BtnMeasure_Click, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0098-010 | 이벤트 | 화면 진입 완료 | btnItemId 클릭 후 품목 선택 | 품목 1건 | txtItemId 에 선택 품목 ID 입력됨 | btnItemId_Click(3411) |
| TC-SCP0098-011 | 조회 | 필수 조건 입력 | FindButton 클릭 | Div 기본값, Period 기본값, Bucket DAILY | 조회 SP 호출, CAPA_SMALL 에 결과 표시됨 | FindData_Main, `SCP.SCP0098_GET_CAPA_MobilityIT`, SCP0098_GET_CAPA_MobilityIT, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0098-012 | 조회 | 데이터 없는 조건 | FindButton 클릭 | txtItemId 에 없는 품목 ID | 0행 표시, SetSpreadColumn 미실행. 메시지 확인 필요 | FindData_Main(753), `SCP.SCP0098_GET_CAPA_MobilityIT` |
| TC-SCP0098-013 | 조회 | SP 오류 유도 환경 | FindButton 클릭 | SP 오류 반환 | 오류 메시지 표시, Grid 상태 확인 필요 | `SCP.SCP0098_GET_CAPA_MobilityIT` |
| TC-SCP0098-014 | 조회 | 조회 결과 있음 | FindButton 클릭 중 SpdMain_Changed 호출 여부 기록 | 없음 | 조회 중 SpdMain_Changed 미호출, 조회 후 다시 연결됨 | SpdMain_Changed, FindData_Main(644, 780) |
| TC-SCP0098-015 | 이벤트 | 조회 결과 있음 | spdMain 셀 값 수정 | 날짜 컬럼 1칸 숫자 | SpdMain_Changed 처리 결과 AS-IS 와 대조함. 처리 내용 확인 필요 | SpdMain_Changed |
| TC-SCP0098-016 | 그리드 | 조회 결과 있음 | spdMain 메타 컬럼 표시 확인 | 없음 | 표시 10개(FACTORY_ID, FACTORY_NAME, ITEM_ID, ITEM_NAME, LINE_ID, LINE_NAME, MEASURE_NAME, OPERATION_ID, PLANT_ID, PRODUCT_READY), 숨김 9개 | CAPA_SMALL, SCM_MST_SHEET_COLUMNS 19행 |
| TC-SCP0098-017 | 그리드 | 조회 결과 있음 | 날짜 컬럼 목록과 SP 결과 대조 | 없음 | 결과 행마다 숫자 컬럼(폭 75) 생성, COLUMN_NAME 1번째 이후 위치에 "B_" 있는 행 제외됨 | CAPA_SMALL, InitSpreadDateColumn:336, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0098-018 | 그리드 | 기간에 토요일, 일요일 포함 | 날짜 컬럼 글자색 확인 | 없음 | SAT Blue, SUN Red | CAPA_SMALL, InitSpreadDateColumn:340 |
| TC-SCP0098-019 | 그리드 | 조회 결과 있음 | 헤더 3단 확인 | 없음 | 0행 대분류, 1행 소분류, 2행 "Capa/일" 또는 "SUM" 병합 표시 | CAPA_SMALL, InitSpreadDateColumn:348~383 |
| TC-SCP0098-020 | 그리드 | Bucket DAILY 조회 | D_, M_, W_, PR_M_ 컬럼 표시 확인 | Bucket DAILY | D_ 표시(텍스트, 오른쪽 정렬), M_ 표시, W_ 숨김, PR_M_ 숨김 | CAPA_SMALL, SetSpreadColumn:3234~3249 |
| TC-SCP0098-021 | 이벤트 | Bucket DAILY 조회 | chkDetail 값 변경(숨김 컨트롤, 테스트 환경에서 변경) | Checked false | D_ 숨김, M_ 표시. 핸들러 처리 확인 필요 | ChkDetail_CheckedChanged, SetLayout:3202, 3204 |
| TC-SCP0098-022 | 이벤트 | 조회 결과 있음 | spdMain 셀 클릭 | 셀 1개 | 처리 결과 AS-IS 와 대조함. 확인 필요 | SpdMain_CellClick |
| TC-SCP0098-023 | 이벤트 | 조회 결과 있음 | spdMain 셀 더블클릭 | 셀 1개 | 처리 결과 AS-IS 와 대조함. 확인 필요 | SpdMain_CellDoubleClick |
| TC-SCP0098-024 | 이벤트 | 조회 결과가 화면 높이 초과 | spdMain 세로 스크롤 | 없음 | 처리 결과 AS-IS 와 대조함. 확인 필요 | SpdMain_TopChange |
| TC-SCP0098-025 | 그리드 | 조회 결과 있음 | spdMain 날짜 셀 범위에 붙여넣기 | 엑셀 숫자 2x3 | 붙여넣기 전 검사 결과 AS-IS 와 대조함. 확인 필요 | SpdMain_ClipboardPasting |
| TC-SCP0098-026 | 그리드 | TC-025 붙여넣기 완료 | 붙여넣은 셀 값, 변경 표시 확인 | 엑셀 숫자 2x3 | 붙여넣은 값 반영. 후처리 확인 필요 | SpdMain_ClipboardPasted |
| TC-SCP0098-027 | 이벤트 | 조회 결과 있음 | txtInpuValue 입력 후 btnInput 클릭 | Input Value 100 | 처리 결과 AS-IS 와 대조함. 대상 셀 범위 확인 필요 | btnInput_Click |
| TC-SCP0098-028 | 저장 | 조회 후 셀 수정 | SaveButton 클릭 | 날짜 셀 1칸 수정 | SP 3개가 2219 → 2275 → 2332 순으로 호출됨. 이후 재조회됨 | SaveDataFull, `SCP.SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE`, `SCP.SCP0098_SAVE_SCP_CAPA`, `SCP.SCP0098_SAVE_SCP_CAPA_WORK`, SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE, SCP0098_SAVE_SCP_CAPA, SCP0098_SAVE_SCP_CAPA_WORK |
| TC-SCP0098-029 | 저장 | TC-028 완료 | SCP_MST_CAPA, SCP_MST_CAPA_WORK, SCM_SYS_LOG_BATCH 조회 | 수정 행 키 | 수정값 MERGE 반영, 로그 행 추가됨 | `SCP.SCP0098_SAVE_SCP_CAPA`, `SCP.SCP0098_SAVE_SCP_CAPA_WORK`, PR_SCM_SYS_LOG_BATCH |
| TC-SCP0098-030 | 저장 | SP 오류 유도 환경 | SaveButton 클릭 | SP 오류 반환 | 오류 메시지 표시, 다음 SP 호출 여부와 롤백 범위 확인 필요 | SaveDataFull, `SCP.SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE` |
| TC-SCP0098-031 | 저장 | 조회 후 수정 없음 | SaveButton 클릭 | 없음 | 처리 결과 AS-IS 와 대조함. 메시지 확인 필요 | SaveDataFull |
| TC-SCP0098-032 | 이벤트 | 화면 진입 완료 | btnCopyData 클릭 | 없음 | 팝업 제목 "Copy Type", label_msg 원문 표시됨 | btnCopyData_Click(3733), MeasureSetForm_Load |
| TC-SCP0098-033 | 이벤트 | 팝업 표시 | rbOpt1 선택 | rbOpt1 | 선택 상태 반영. 표시값(option_name) 확인 필요 | rbOpt1_Click, SetOption:100 |
| TC-SCP0098-034 | 이벤트 | 팝업 표시 | rbOpt2 선택 | rbOpt2 | 선택 상태 반영. 표시값(option_name) 확인 필요 | rbOpt2_Click, SetOption:102 |
| TC-SCP0098-035 | 이벤트 | 팝업 표시 | 팝업 크기 변경 | 폭 +100 | 처리 결과 AS-IS 와 대조함. 확인 필요 | MeasureSetForm_SizeChanged |
| TC-SCP0098-036 | 저장 | 전 주 데이터 있음 | btnCopyData 클릭 → Week 선택 → 확인 | Week | 복사 SP 실행, result_code 성공, SCP_MST_CAPA, SCP_MST_CAPA_WORK MERGE, 재조회됨 | btnCopyData_Click, `biz:AppService.GeneralRunProcedureCustomTable`, `SCP\Master\SCP0098_CAPAReprotSmall#SCP0098_COPY_MONTH_WEEK`, SCP0098_COPY_MONTH_WEEK, `SCP.SCP0098_GET_CAPA_MobilityIT` |
| TC-SCP0098-037 | 저장 | 전 월 데이터 있음 | btnCopyData 클릭 → Month 선택 → 확인 | Month | 전 월 데이터가 금 월로 복사됨 | btnCopyData_Click, `SCP\Master\SCP0098_CAPAReprotSmall#SCP0098_COPY_MONTH_WEEK` |
| TC-SCP0098-038 | 저장 | 복사 SP 오류 유도 | btnCopyData 실행 | 실패 result_code | err_code, err_message 표시. 표시 방식 확인 필요 | btnCopyData_Click(3766, 3773, 3775), `biz:AppService.GeneralRunProcedureCustomTable` |
| TC-SCP0098-039 | 저장 | TC-036 완료 | SCM_SYS_LOG_BATCH 조회 | 실행 시각 | 화면 로그 행 추가됨 | SCM_SYS_LOG_BATCH(3336), `SCP.PR_SCM_SYS_LOG_BATCH`, PR_SCM_SYS_LOG_BATCH |
| TC-SCP0098-040 | division | division 14개 계정 준비 | division 별 조회 후 CAPA_SMALL 표시 컬럼 수 비교 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 14개 division 메타 표시 컬럼 10개, Measure 4행 동일 | CAPA_SMALL, SCM_MST_SHEET_COLUMNS, SCM_MST_SHEET_MEASURE |
| TC-SCP0098-041 | 권한 | 조회 권한만 있는 그룹 | FindButton, SaveButton, btnCopyData 사용 | 그룹 1개 | TB_FX_GroupMenuAuth 값대로 버튼 활성. 값 확인 필요 | TB_FX_GroupMenuAuth 3행, FindButton, SaveButton |
| TC-SCP0098-042 | 권한 | 저장 권한 있는 그룹 | ExcelButton 클릭 | 없음 | "SELECT Excel Export Option" 팝업 표시. 선택지 확인 필요 | ExcelButton(547) |

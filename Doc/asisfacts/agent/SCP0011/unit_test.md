# SCP0011 Production Plan 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0011-001 | 초기화 | SCP0011 권한 계정 로그인 | 메뉴에서 화면 열기. cboBucketType 목록 확인 | 없음 | cboBucketType 항목 = SCM_ADM_LOOKUP_MASTER_DETAIL 조회 결과 | Form_Load, GetBucketType:979, DM.DM0003_GET_BUCKET_TYPE_CODE, DM0003_GET_BUCKET_TYPE_CODE |
| TC-SCP0011-002 | 초기화 | 화면 열림 | spdMain, spdLine 헤더 확인 | 없음 | 시트 Model, Line 생성. 헤더 3행. 날짜 컬럼이 SP 결과 COLUMN_LABEL_NAME 으로 생성됨 | Form_Load, CreateSpread:259, 262, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN, SCP0009_GET_SHEET_CALENDAR_3SPAN, Model, Line |
| TC-SCP0011-003 | 초기화 | 화면 열림 | Load 핸들러 2개 실행 순서 기록 | 없음 | 실행 순서 기록함. 본문 동작 확인 필요 | SCP0011_ProductionPlan_Load (Designer:1174), Form_Load (.ctor:175) |
| TC-SCP0011-004 | 초기화 | 화면 열림 | chkSum 체크 상태 확인 | 없음 | 표시값 기록. Designer:502 true, DefineProperty:198 false 중 최종값 확인 필요 | chkSum, chkSum_CheckedChanged |
| TC-SCP0011-005 | 조회 | 필수 6항목 입력 | cboDivision, cboOperationGroup, cboPlanDate, cboPlanType, cboPlanSeq, dCalendar 입력 후 조회 | Division 81, Bucket WEEKLY | Model 시트 표시. MODEL 2회(1378, 1494), TITLE_PARAL 1회 호출 | FindButton, FindData_Model_Parallel, SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL, SCP0011_GET_PRODUCTION_PLAN_MODEL, SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL, SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL, Model |
| TC-SCP0011-006 | 조회 | TC-005 조회 완료 | spdLine 확인 | TC-005 값 | Line 시트 표시. SetSpreadColumn(1676) 적용 | FindData_Line:1639, SCP.SCP0011_GET_PRODUCTION_PLAN_LINE, SCP0011_GET_PRODUCTION_PLAN_LINE, Line |
| TC-SCP0011-007 | 조회 | 화면 열림 | cboDivision 비운 채 조회 | Division 빈값 | 조회 차단 여부와 메시지 기록. 메시지 원문 확인 필요 | FindButton, cboDivision, SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL |
| TC-SCP0011-008 | 조회 | 데이터 없는 조건 준비 | txtModelId 에 없는 모델 입력 후 조회 | Model ZZZ_NONE | spdMain 0행. SetSpreadColumn(1538) 호출 없음. 오류 메시지 없음 | FindData_Model_Parallel:1538, SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL, Model |
| TC-SCP0011-009 | 조회 | SP 오류 유발 조건 준비(DB 연결 끊김) | 조회 | TC-005 값 | 오류 메시지 표시, 화면 유지. 처리 코드 확인 필요 | FindButton, SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL, SCP.SCP0011_GET_PRODUCTION_PLAN_LINE |
| TC-SCP0011-010 | 그리드 | TC-005 조회 완료, `_isEE` true 조건 | spdMain 표시 컬럼 확인 | Division EE | 표시 9컬럼: DIVISION_ID, ORIGIN_DIVISION_ID, ELECTRODE_TYPE, OPERATION_GROUP_NAME, SCM_SITE_DESCRIPTION, MODEL_ID, NICK_NAME, ITEM_ID, MEASURE_NAME. 숨김 10컬럼 | Model, SetSheetHeaderColumn InitSpread:323, SCM_MST_SHEET_COLUMNS |
| TC-SCP0011-011 | 그리드 | TC-006 조회 완료, `_isEE` true 조건 | spdLine 표시 컬럼 확인 | Division EE | 표시 11컬럼: DIVISION_ID, ORIGIN_DIVISION_ID, ELECTRODE_TYPE, OPERATION_GROUP_NAME, OPERATION_ID, SCM_SITE_DESCRIPTION, LINE_ID, MODEL_ID, NICK_NAME, ITEM_ID, MEASURE_NAME. 숨김 8컬럼 | Line, SetSheetHeaderColumn InitSpread:399, SCM_MST_SHEET_COLUMNS |
| TC-SCP0011-012 | 그리드 | TC-005 조회 완료 | 날짜 컬럼 헤더와 글자색 확인 | 토, 일 포함 기간 | B_ 컬럼 숨김. SAT 파랑, SUN 빨강. 1행 LARGE_CLASS_LABEL_NAME, 2행 SMALL_CLASS_LABEL_NAME 병합, 묶음 "SUM" 헤더 | InitSpreadDateColumn 462, 466, 470, 477~506, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN, Model, Line |
| TC-SCP0011-013 | division | `_isEE` true 조건 확인 필요 | 조회 후 spdMain, spdLine 컬럼 수 확인 | Division EE | ORIGIN_DIVISION_ID, ELECTRODE_TYPE 표시. Model 9, Line 11 | InitSpread 354, 355, 419, 420, Model, Line |
| TC-SCP0011-014 | division | `_isEE` false 조건 확인 필요 | 조회 후 spdMain, spdLine 컬럼 수 확인 | Division 81 | ORIGIN_DIVISION_ID, ELECTRODE_TYPE 숨김. Model 7, Line 9 | InitSpread 349, 350, 414, 415, Model, Line |
| TC-SCP0011-015 | division | 메타 비교 | Division 40, 82, EE_UC 로 각각 조회 | Division 40, 82, EE_UC | 메타 기본 표시 Model 9, Line 11 같음. Measure 행 MODEL 6, LINE 3 같음 | SCM_MST_SHEET_COLUMNS, SCM_MST_SHEET_MEASURE, Model, Line |
| TC-SCP0011-016 | 이벤트 | TC-005 조회 완료 | cboBucketType 을 DAILY 로 변경 | Bucket DAILY, Sum 체크 | D_ 표시. M_ 는 chkSum 값. W_ 최종 표시 기록(확인 필요) | cboBucketType_SelectedIndexChanged, SetSpreadColumn 933, 938 |
| TC-SCP0011-017 | 이벤트 | TC-005 조회 완료 | cboBucketType 을 WEEKLY 로 변경 | Bucket WEEKLY, Sum 체크 | D_ 숨김, W_ 표시, M_ 표시 | cboBucketType_SelectedIndexChanged, SetSpreadColumn 945, 949, 954 |
| TC-SCP0011-018 | 이벤트 | TC-005 조회 완료 | cboBucketType 을 MONTHLY 로 변경 | Bucket MONTHLY | D_, W_ 숨김, M_ 표시 | cboBucketType_SelectedIndexChanged, SetSpreadColumn 961, 965 |
| TC-SCP0011-019 | 이벤트 | spdMain 활성, chkAll 체크 | cboBucketType 변경 | Bucket WEEKLY, All 체크 | Model 시트에 표시 전환 적용. chkAll 해제 시 spdMain 적용 여부 기록 | cboBucketType_SelectedIndexChanged:838, chkAll, Model |
| TC-SCP0011-020 | 이벤트 | Bucket WEEKLY 조회 완료 | chkSum 해제 | Sum 해제 | M_ 컬럼 숨김. 활성 Grid 없으면 Model, Line 두 시트 적용 | chkSum_CheckedChanged 907, 911, 917, 918, SetSpreadColumn:954 |
| TC-SCP0011-021 | 이벤트 | TC-005 조회 완료 | spdMain 1행 더블클릭 | 1행 | spdLine 이 선택 행 기준으로 재조회됨. 편집 정보 1행 수신 | SpdMain_CellDoubleClick, FindData_Line, Get_IsEditInfo:1771, SCP.SCP0011_GET_PLAN_EDIT_INFO, SCP0011_GET_PLAN_EDIT_INFO, SCP.SCP0011_GET_PRODUCTION_PLAN_LINE |
| TC-SCP0011-022 | 그리드 | TC-021 완료 | is_editable, confirm_yn 값에 따라 spdLine 날짜 셀 편집 시도 | is_editable Y/N 계획 각 1건 | 편집 가능, 불가 결과 기록. 셀 색상 규칙 확인 필요 | EditButton 676~696, Set_FPOperationColor 2912~2932, SCP.SCP0011_GET_PLAN_EDIT_INFO, Line |
| TC-SCP0011-023 | 이벤트 | TC-006 조회 완료 | spdLine 셀 더블클릭 | 1행 | 동작 기록. 본문 확인 필요 | spdLine_CellDoubleClick (InitEvent:572) |
| TC-SCP0011-024 | 이벤트 | 행 30건 이상 조회 | spdMain 세로 스크롤 | 스크롤 10행 | spdLine 스크롤 동기화 여부 기록 | SpdMain_TopChange (InitEvent:574) |
| TC-SCP0011-025 | 이벤트 | 행 30건 이상 조회 | spdLine 세로 스크롤 | 스크롤 10행 | spdMain 스크롤 동기화 여부 기록 | SpdLine_TopChange (InitEvent:575) |
| TC-SCP0011-026 | 이벤트 | TC-006 조회 완료 | spdLine 다른 행 선택 | 2행 | 동작 기록. 본문 확인 필요 | SpdLine_SelectionChanged (InitEvent:587) |
| TC-SCP0011-027 | 이벤트 | 편집 가능 계획 조회 | spdLine 날짜 셀 수량 수정 | 100 → 120 | SpdLine_Changed 1회 실행. SetFormationYield, SetFormationYield1, CalculateSum 실행 중 재진입 없음. 합계 반영값 확인 필요 | SpdLine_Changed (InitEvent:590), CalculateSum 2456 → 2568, Line |
| TC-SCP0011-028 | 이벤트 | TC-005 조회 완료 | btnMeasure 클릭, Measure 선택 | Measure 1건 해제 | 시트 재구성, 날짜 헤더 재조회 | btnMeasure_Click, InitSpread, GetSpdTitle:3311, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN, SCM_MST_SHEET_MEASURE |
| TC-SCP0011-029 | 이벤트 | 화면 열림 | btnItemId 클릭 | Material 2건 | txtItemId 반영 여부 기록. 본문 확인 필요 | btnItemId_Click (InitEvent:580) |
| TC-SCP0011-030 | 이벤트 | 화면 열림 | cboDivision 변경 | 81 → EE | 연쇄 갱신 대상 기록. 본문 확인 필요 | CboDivision_SelectedIndexChanged (InitEvent:582) |
| TC-SCP0011-031 | 이벤트 | 화면 열림 | cboOperationGroup 변경 | A → P | 연쇄 갱신, 컬럼 표시 변화 기록. SetColumnModelVisible 연결 확인 필요 | CboOperationGroup_SelectedIndexChanged (InitEvent:583), SetColumnModelVisible 3053, 3056 |
| TC-SCP0011-032 | 이벤트 | 화면 열림 | cboPlanDate 변경 | 다른 Plan-date | 연쇄 갱신 대상 기록 | CboPlanDate_SelectedIndexChanged (InitEvent:584) |
| TC-SCP0011-033 | 이벤트 | 화면 열림 | cboPlanType 변경 | 다른 Plan-type | 연쇄 갱신 대상 기록 | CboPlanType_SelectedIndexChanged (InitEvent:585) |
| TC-SCP0011-034 | 이벤트 | 화면 열림 | cboPlanSeq 변경 | 다른 Seq | 연쇄 갱신 대상 기록 | CboPlanSeq_SelectedIndexChanged (InitEvent:586) |
| TC-SCP0011-035 | 초기화 | GetLastPlanVersion 호출자 확인 필요 | 최종 버전 세팅 실행 | 없음 | cboPlanDate, cboPlanType, cboPlanSeq 에 PLAN_START_YYYYMMDD, PLAN_TYPE, PLAN_SEQ 세팅. 세팅 중 콤보 3종 핸들러 미실행 | GetLastPlanVersion:1134, 1124~1167, SCP.SCP0011_GET_LAST_PLAN_VERSION, SCP0011_GET_LAST_PLAN_VERSION |
| TC-SCP0011-036 | 저장 | TC-027 수정 완료 | 저장 버튼 클릭 | 수정 1셀 | 저장 성공. SCP_ANL_PRODUCTION_PLAN 반영, SCP_ANL_PRODUCTION_PLAN_H, SCM_SYS_LOG_BATCH 1건 이상 추가. 조회 재실행 | SaveButton, SaveData_Line:2806, SCP.SCP0011_SAVE_PRODUCTION_PLAN_LINE, SCP0011_SAVE_PRODUCTION_PLAN_LINE, Line |
| TC-SCP0011-037 | 저장 | 저장 오류 조건 준비 | 저장 버튼 클릭 | 편집 불가 기간 셀 수정 | dtErr.Rows[0] ERR_MESSAGE 표시. 재조회 여부 기록 | SaveData_Line:2857, SCP.SCP0011_SAVE_PRODUCTION_PLAN_LINE |
| TC-SCP0011-038 | 저장 | 수정 없음 | 저장 버튼 클릭 | 없음 | 처리 결과 기록. 확인 필요 | SaveButton, SCP.SCP0011_SAVE_PRODUCTION_PLAN_LINE |
| TC-SCP0011-039 | 저장 | TC-005 조회 완료 | btnCal 클릭 | 조회 조건 그대로 | 재계산 실행, SCM_SYS_LOG_BATCH 기록, 조회 재실행 | btnCal_Click, SaveChage_CalData:3372, SCP.PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND, PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND |
| TC-SCP0011-040 | 저장 | SP 오류 조건 준비 | btnCal 클릭 | 조회 조건 그대로 | 오류 메시지 표시 여부 기록. 처리 코드 확인 필요 | btnCal_Click, SCP.PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND |
| TC-SCP0011-041 | 조회 | FindData_Model 호출자 확인 필요 | 단건 Model 조회 실행 | TC-005 값 | Model 시트 표시. 행 1건 이상이면 SetSpreadColumn(1250) | FindData_Model:1217, SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL, Model |
| TC-SCP0011-042 | 초기화 | GetDivision 호출자 확인 필요 | Division 목록 조회 실행 | 없음 | SCM_MST_DIVISION 행 반환. 반영 컨트롤 기록 | GetDivision:3256, SCM.SCM0001_GET_DIVISION, SCM0001_GET_DIVISION |
| TC-SCP0011-043 | 초기화 | SetChangedPeriod 호출자 확인 필요 | 기간 기본값 조회 실행 | code PERIOD_, PERIOD2_ 값 확인 필요 | Rows[0] FROM_VALUE, TO_VALUE 반환. dCalendar 반영 여부 기록 | SetChangedPeriod:3271, 3275, biz:CommonData.CommonDataList |
| TC-SCP0011-044 | 권한 | TB_FX_GroupMenuAuth 13행 중 저장 권한 없는 그룹 계정 | 화면 열고 저장 버튼, btnCal 상태 확인 | 없음 | 버튼 활성 상태 기록. C/R/U/D 값 확인 필요 | TB_FX_GroupMenuAuth, SaveButton, btnCal_Click |

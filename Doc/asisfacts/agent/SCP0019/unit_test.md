# SCP0019 Working Time 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0019-001 | 초기화 | 메뉴 권한 있음 | 화면 열기 | 없음 | cboBucketType 목록에 DM0003_GET_BUCKET_TYPE_CODE 결과 표시함 | Form_Load, `DM.DM0003_GET_BUCKET_TYPE_CODE`, DM0003_GET_BUCKET_TYPE_CODE |
| TC-SCP0019-002 | 초기화 | 메뉴 권한 있음 | 화면 열기 후 spdMain 헤더 확인 | 없음 | 시트 Working Time 생성, 헤더 3행. OSP_YN 다음 위치부터 날짜 컬럼 생성함 | Form_Load, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, SCP0009_GET_SHEET_CALENDAR_3SPAN, Working Time |
| TC-SCP0019-003 | 초기화 | SCM_ADM_LOOKUP_MASTER_DETAIL 에 Bucket 코드 0건 | 화면 열기 | 없음 | cboBucketType 목록 0건. 메시지 문구 확인 필요 | Form_Load, `DM.DM0003_GET_BUCKET_TYPE_CODE` |
| TC-SCP0019-004 | 초기화 | 화면 열림 | chkSum, clbBuilding 표시 상태 확인 | 없음 | chkSum Visible false, Checked false. clbBuilding Visible false | chkSum_CheckedChanged, ClbBuilding_SelectedIndexChanged |
| TC-SCP0019-005 | 조회 | 해당 기간 SCP_MST_WORKING_TIME 데이터 있음 | cboDivision 선택, dCalendar 기간 입력, clbPlantSite, clbOperation, clbLine 선택 후 조회 | Division 1건, 기간 1개월 | spdMain 행 표시함. 행이 있어 SetSpreadColumn(754) 실행함 | `SCP.SCP0019_GET_WORKING_TIME`, SCP0019_GET_WORKING_TIME, Working Time |
| TC-SCP0019-006 | 조회 | TC-SCP0019-005 조건 | 조회 후 날짜 컬럼 확인 | 기간 1개월 | 날짜 컬럼 다시 만듦. 헤더 COLUMN_LABEL_NAME, 폭 70, SAT 글자 파랑, SUN 글자 빨강 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, SCP0009_GET_SHEET_CALENDAR_3SPAN, Working Time |
| TC-SCP0019-007 | 조회 | 조건에 맞는 데이터 0건 | 조회 | 데이터 없는 Line | spdMain 행 0건. siMain.GetMaxRowIndex() > 0 불충족이라 SetSpreadColumn(754) 실행 안 함 | `SCP.SCP0019_GET_WORKING_TIME` |
| TC-SCP0019-008 | 조회 | SP 오류 발생 조건 | 조회 | 확인 필요 | 오류 메시지 표시. 문구 확인 필요 | `SCP.SCP0019_GET_WORKING_TIME`, SCP0019_GET_WORKING_TIME |
| TC-SCP0019-009 | 조회 | 화면 열림 | cboDivision, dCalendar 비우고 조회 | 빈 값 | 필수값 검증 메시지 표시. 검증 코드, 문구 확인 필요 | `SCP.SCP0019_GET_WORKING_TIME` |
| TC-SCP0019-010 | 그리드 | 조회 완료 | spdMain 고정 컬럼 표시 확인 | 없음 | 표시 10열: DIVISION_ID, FACTORY_NAME, LAST_INPUT_DATE, LINE_ID, LINE_NAME, MEASURE, OPERATION_NAME, OSP_YN, PLANT_SITE_NAME, WORKING_TIME_DEFAULT. 숨김 4열: DIVISION_NAME, FACTORY_ID, OPERATION_ID, PLANT_SITE_ID | Working Time, SCM_MST_SHEET_COLUMNS |
| TC-SCP0019-011 | 그리드 | 조회 완료 | 날짜 헤더 병합 확인 | 없음 | 0행 LARGE_CLASS_LABEL_NAME, 1행 SMALL_CLASS_LABEL_NAME 병합, 높이 20, 가운데 정렬 | Working Time, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0019-012 | division | division 14개 메타 있음 | cboDivision 을 division 별로 바꾸며 조회 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | division 14개 고정 컬럼 표시 10열, 숨김 4열 동일 | Working Time, `SCP.SCP0019_GET_WORKING_TIME` |
| TC-SCP0019-013 | 저장 | 조회 완료 | spdMain 날짜 셀 값 수정 후 저장 | 1개 셀 8 | 저장 후 재조회 결과에 수정값 표시함. SCP_MST_WORKING_TIME 반영 | `SCP.SCP0019_SAVE_WORKING_TIME_ROW`, SCP0019_SAVE_WORKING_TIME_ROW, `SCP.SCP0019_GET_WORKING_TIME` |
| TC-SCP0019-014 | 저장 | TC-SCP0019-013 저장 완료 | 이력, 로그 테이블 조회 | 없음 | SCP_MST_WORKING_TIME_H, SCM_SYS_LOG_BATCH 행 추가됨 | `SCP.SCP0019_SAVE_WORKING_TIME_ROW`, SCP0019_SAVE_WORKING_TIME_ROW |
| TC-SCP0019-015 | 저장 | 조회 완료 | 여러 행 수정 후 저장, 전달 파라미터 확인 | 3행 수정 | p_loc_flag 첫 행(906), 마지막 행(907)에 설정됨. 값 확인 필요 | `SCP.SCP0019_SAVE_WORKING_TIME_ROW` |
| TC-SCP0019-016 | 저장 | 조회 완료 | WORKING_TIME_DEFAULT 값 수정 후 저장 | 기본값 8 | SCP_MST_WORKING_TIME_DEFAULT 반영. p_is_save_defalut 전달값 확인 필요 | `SCP.SCP0019_SAVE_WORKING_TIME_ROW`, SCP0019_SAVE_WORKING_TIME_ROW |
| TC-SCP0019-017 | 저장 | 조회 완료, 수정 없음 | 저장 | 없음 | GetChanges 결과 0건. 동작, 메시지 확인 필요 | `SCP.SCP0019_SAVE_WORKING_TIME_ROW` |
| TC-SCP0019-018 | 저장 | SP 오류 발생 조건 | 저장 | 확인 필요 | 오류 메시지 표시, 재조회 여부 확인 필요 | `SCP.SCP0019_SAVE_WORKING_TIME_ROW` |
| TC-SCP0019-019 | 이벤트 | 조회 완료 | cboBucketType 선택 | DAILY | D_ 표시. M_ chkSum.Checked. W_ 최종값 확인 필요(530, 535) | cboBucketType_SelectedIndexChanged, Working Time |
| TC-SCP0019-020 | 이벤트 | 조회 완료 | cboBucketType 선택 | WEEKLY | D_ 숨김, W_ 표시, M_ chkSum.Checked | cboBucketType_SelectedIndexChanged, Working Time |
| TC-SCP0019-021 | 이벤트 | 조회 완료 | cboBucketType 선택 | MONTHLY | D_, W_ 숨김, M_ 표시 | cboBucketType_SelectedIndexChanged, Working Time |
| TC-SCP0019-022 | 이벤트 | 조회 완료, cboBucketType WEEKLY | chkSum 체크 변경 | Checked true | M_ 컬럼 표시. false 면 숨김 | chkSum_CheckedChanged, Working Time |
| TC-SCP0019-023 | 이벤트 | 화면 열림 | cboDivision 값 변경 | Division 1건 | clbPlantSite 목록 갱신 여부 확인 필요 | CboDivision_SelectedIndexChanged |
| TC-SCP0019-024 | 이벤트 | cboDivision 선택됨 | clbPlantSite 항목 선택 변경 | Plant Site 1건 | clbBuilding 목록 갱신 여부 확인 필요 | ClbPlantSite_SelectedIndexChanged |
| TC-SCP0019-025 | 이벤트 | clbPlantSite 선택됨 | clbBuilding 항목 선택 변경 (Visible false 라 코드로 변경) | Building 1건 | clbLine 목록 갱신 여부 확인 필요 | ClbBuilding_SelectedIndexChanged |
| TC-SCP0019-026 | 이벤트 | clbPlantSite 선택됨 | clbOperation 항목 선택 변경 | Operation 1건 | clbLine 목록 갱신 여부 확인 필요 | ClbOperation_SelectedIndexChanged |
| TC-SCP0019-027 | 이벤트 | 화면 열림 | cboDayWeek 값 변경 | 요일 1건 | txtInpuValue.Enabled false 또는 true 전환, txtInpuValue.Text 빈 값. 분기 조건 확인 필요 | CboDayWeek_SelectedIndexChanged |
| TC-SCP0019-028 | 이벤트 | 조회 완료, cboDayWeek 선택, txtInpuValue 입력 가능 | txtInpuValue 입력 후 btnInput 클릭 | 8 | 처리 결과 확인 필요 | BtnInput_Click |
| TC-SCP0019-029 | 그리드 | 조회 완료 | spdMain 셀 더블클릭 | 날짜 셀 1개 | 처리 결과 확인 필요 | SpdMain_CellDoubleClick, Working Time |
| TC-SCP0019-030 | 그리드 | 조회 결과 화면 높이 초과 | spdMain 세로 스크롤 | 없음 | 처리 결과 확인 필요 | SpdMain_TopChange, Working Time |
| TC-SCP0019-031 | 초기화 | GetDivision 호출 시점 확인 필요 | cboDivision 목록 확인 | 없음 | SCM_MST_DIVISION 값 표시. 연결 여부 확인 필요 | `SCM.SCM0001_GET_DIVISION`, SCM0001_GET_DIVISION |
| TC-SCP0019-032 | 초기화 | SetChangedPeriod 호출 시점 확인 필요 | dCalendar 기본 기간 확인 | 없음 | FROM_VALUE, TO_VALUE 로 기간 설정. 연결 여부 확인 필요 | `biz:CommonData.CommonDataList` [code=PERIOD_{p:value}] |
| TC-SCP0019-033 | 초기화 | dtDayWeek 호출 시점 확인 필요 | cboDayWeek 목록 확인 | 없음 | SCM_ADM_LOOKUP_MASTER_DETAIL 공통 코드 표시. 연결 여부 확인 필요 | `biz:CommonData.CommonDataList` [code=LookupCommon] |
| TC-SCP0019-034 | 권한 | 조회 권한만 있는 그룹 계정 | 화면 열고 저장 시도 | 없음 | 저장 버튼 상태 확인 필요. TB_FX_GroupMenuAuth 13행 값 확인 필요 | `SCP.SCP0019_SAVE_WORKING_TIME_ROW`, TB_FX_GroupMenuAuth |

- 주석 처리된 호출 2건(1509, 1510 줄)은 테스트 대상에서 제외함

---

[LITE] 질의 응답으로 문서 3개만 출력했습니다. 파일을 만들지 않았고 문장 검사기 `tools/Docs/doc_style.py`도 돌리지 않았습니다. 필수 문자열 포함 여부는 출력본을 눈으로 대조했고, 기계 검사는 미실행입니다.

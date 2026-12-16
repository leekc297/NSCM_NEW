# SCP0126 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0126-001 | 초기화 | 로그인, SCP0126 권한 있음 | 메뉴에서 화면 열기 | 없음 | spdMain 에 시트 생성. cboDivision, clbPlant, clbLine 목록 표시 | Form_Load, `SCP.SCP0126_GET_CAPA_SEARCH_INFO`, SCP0126_GET_CAPA_SEARCH_INFO |
| TC-SCP0126-002 | 초기화 | 로그인 사용자 NowGroupID 있음 | 화면 열고 cboPlanGroup 값 확인 | 없음 | cboPlanGroup 값 = NowGroupID | GetPlanGroupByUserID, `SCP.SCP0121_GET_SEARCH_INFO`, SCP0121_GET_SEARCH_INFO |
| TC-SCP0126-003 | 초기화 | 메인 화면 열림 | BatchPopup 열기 | 없음 | clbDivision 목록 표시, 비활성. txtWeek = 1 | Form_Load(BatchPopup), `SCM.SCM0001_GET_DIVISION`, SCM0001_GET_DIVISION |
| TC-SCP0126-004 | 초기화 | BatchPopup 열림 | clbScmSite, clbLine 목록 확인 | 없음 | Plant, Line 목록 표시. GetSearchInfo:152 호출 경로 확인 필요 | GetSearchInfo, `SCP.SCP0126_GET_CAPA_SEARCH_INFO` |
| TC-SCP0126-005 | 조회 | cboBucketType Day, 시트 No Work 선택 | 조회 클릭 | cboDivision 81, mrpPeriod 1개월 | No Work 결과 표시. 엔드포인트 짝 확인 필요 | No Work, FindData_Main, `SCP.SCP0126_GET_NO_WORK`, SCP0126_GET_NO_WORK |
| TC-SCP0126-006 | 조회 | cboBucketType `W`, 시트 No Work | 조회 클릭 | cboDivision 81 | No Work 주 단위 결과 표시 | No Work, `SCP.SCP0126_GET_NO_WORK_WEEK`, SCP0126_GET_NO_WORK_WEEK |
| TC-SCP0126-007 | 조회 | 시트 Daily Capa | 조회 클릭 | cboDivision 81, mrpPeriod 1개월 | Daily Capa 결과 표시 | Daily Capa, `SCP.SCP0126_GET_DAILY_CAPA`, SCP0126_GET_DAILY_CAPA |
| TC-SCP0126-008 | 조회 | 시트 SOP/EOP | 조회 클릭 | cboDivision 81 | SOP/EOP 결과 표시, 컬럼 16개 | SOP/EOP, `SCP.SCP0126_GET_SOP_EOP`, SCP0126_GET_SOP_EOP |
| TC-SCP0126-009 | 조회 | 시트 Ramp-up(From/To) | 조회 클릭 | cboDivision 81 | 결과 표시, 컬럼 17개 | Ramp-up(From/To), `SCP.SCP0126_GET_RAMP_UP`, SCP0126_GET_RAMP_UP |
| TC-SCP0126-010 | 조회 | 시트 Ramp-up(Interval) | 조회 클릭 | cboDivision 81 | 결과 표시, 컬럼 23개 | Ramp-up(Interval), `SCP.SCP0126_GET_RAMP_UP_ITVL`, SCP0126_GET_RAMP_UP_ITVL |
| TC-SCP0126-011 | 조회 | cboDivision 40, 시트 Preparation Rate | 조회 클릭 | mrpPeriod 1개월 | 결과 표시, 컬럼 13개 | Preparation Rate, `SCP.SCP0126_GET_PREP_RT`, SCP0126_GET_PREP_RT |
| TC-SCP0126-012 | 조회 | 시트 Utilization Rate | 조회 클릭 | cboDivision 81 | 결과 표시, 컬럼 13개 | Utilization Rate, `SCP.SCP0126_GET_UTIL_RT`, SCP0126_GET_UTIL_RT |
| TC-SCP0126-013 | 조회 | 시트 Yield(Elec.) | 조회 클릭 | cboDivision 81 | 결과 표시, 컬럼 12개, 헤더 2행 | Yield(Elec.), `SCP.SCP0126_GET_YLD_ELEC`, SCP0126_GET_YLD_ELEC |
| TC-SCP0126-014 | 조회 | 시트 Daily Capa | 데이터 없는 조건으로 조회 | txtModel 에 없는 모델값 | 0행 표시. 안내 메시지 확인 필요 | Daily Capa, `SCP.SCP0126_GET_DAILY_CAPA` |
| TC-SCP0126-015 | 조회 | 시트 SOP/EOP, SP 오류 발생 환경 | 조회 클릭 | cboDivision 81 | 오류 메시지 표시, 화면 종료 없음. 메시지 문구 확인 필요 | SOP/EOP, `SCP.SCP0126_GET_SOP_EOP` |
| TC-SCP0126-016 | 조회 | 시트 No Work 조회 결과 있음 | txtNickName 입력 후 조회 | txtNickName 1건 값 | NICK_NAME 조건 반영 결과. 조건 적용 SP 확인 필요 | No Work, `SCP.SCP0126_GET_NO_WORK` |
| TC-SCP0126-017 | 저장 | No Work 조회됨, cboBucketType Day | 행 추가, 수정, 삭제 후 저장 | OFF_TIME, NO_WORK_TYPE | SCP_OPMZ_NO_WORK 반영, SCM_SYS_LOG_BATCH INSERT | No Work, Save_NoWork, `SCP.SCP0126_SAVE_NO_WORK`, SCP0126_SAVE_NO_WORK |
| TC-SCP0126-018 | 저장 | No Work 조회됨, cboBucketType `W` | 행 수정 후 저장 | WEEK_NAME, OFF_TIME | SCP_OPMZ_NO_WORK DELETE, INSERT. 로그 INSERT | No Work, Save_NoWork_Week, `SCP.SCP0126_SAVE_NO_WORK_WEEK`, SCP0126_SAVE_NO_WORK_WEEK |
| TC-SCP0126-019 | 저장 | Daily Capa 조회됨 | 행 추가, 수정, 삭제 후 저장 | CAPA, PRDN_OPER_RT | SCP_OPMZ_DDLY_CAPA 반영, 로그 INSERT | Daily Capa, Save_DailyCapa, `SCP.SCP0126_SAVE_DAILY_CAPA`, SCP0126_SAVE_DAILY_CAPA |
| TC-SCP0126-020 | 저장 | SOP/EOP 조회됨 | 행 추가 후 저장 | TYPE, DATE | SCP_OPMZ_SOP_EOP 반영, 로그 INSERT | SOP/EOP, Save_SopEop, `SCP.SCP0126_SAVE_SOP_EOP`, SCP0126_SAVE_SOP_EOP |
| TC-SCP0126-021 | 저장 | Ramp-up(From/To) 조회됨 | 행 수정 후 저장 | START_DATE, END_DATE, EFCY | SCP_OPMZ_RAMP_UP 반영, 로그 INSERT | Ramp-up(From/To), Save_Rampup, `SCP.SCP0126_SAVE_RAMP_UP`, SCP0126_SAVE_RAMP_UP |
| TC-SCP0126-022 | 저장 | Ramp-up(Interval) 조회됨 | 행 수정 후 저장 | ITVL1, EFCY1 | SCP_OPMZ_RAMP_UP_ITVL 반영, 로그 INSERT | Ramp-up(Interval), Save_Rampup_Itvl, `SCP.SCP0126_SAVE_RAMP_UP_ITVL`, SCP0126_SAVE_RAMP_UP_ITVL |
| TC-SCP0126-023 | 저장 | cboDivision 40, Preparation Rate 조회됨 | 행 수정 후 저장 | FROM_DATE, TO_DATE, PREP_RT | SCP_OPMZ_PREP_RT 반영, 로그 INSERT | Preparation Rate, Save_PrepRt, `SCP.SCP0126_SAVE_PREP_RT`, SCP0126_SAVE_PREP_RT |
| TC-SCP0126-024 | 저장 | Utilization Rate 조회됨 | 행 수정 후 저장 | UTIL_RT | SCP_OPMZ_UTIL_RT 반영, 로그 INSERT | Utilization Rate, Save_UtilRt, `SCP.SCP0126_SAVE_UTIL_RT`, SCP0126_SAVE_UTIL_RT |
| TC-SCP0126-025 | 저장 | Yield(Elec.) 조회됨 | 행 수정 후 저장 | ELEC_POST, ASSY | SCP_OPMZ_YLD_ELEC 반영, 로그 INSERT, 자동 재조회 | Yield(Elec.), Save_YieldElec, `SCP.SCP0126_SAVE_YLD_ELEC`, SCP0126_SAVE_YLD_ELEC, FindData_Main |
| TC-SCP0126-026 | 저장 | Daily Capa 조회됨, SP 오류 발생 환경 | 행 수정 후 저장 | CAPA | 오류 메시지 표시, 변경 행 유지. 문구 확인 필요 | Daily Capa, `SCP.SCP0126_SAVE_DAILY_CAPA` |
| TC-SCP0126-027 | 저장 | Ramp-up(From/To) 조회됨 | 변경 없이 저장 | 없음 | SP 호출 여부, 메시지 확인 필요 | Ramp-up(From/To), `SCP.SCP0126_SAVE_RAMP_UP` |
| TC-SCP0126-028 | 저장 | BatchPopup 열림 | drpPeriod, clbScmSite, clbLine, txtWeek 입력, spdMain 행 입력 후 btnButtonList 저장 클릭 | drpPeriod 1개월, txtWeek 1 | SCP_OPMZ_NO_WORK DELETE, INSERT. 로그 INSERT | No Work Popup, btnButtonList_UsrButtonList_Click_Detected, SaveData, `SCP.SCP0126_SAVE_NO_WORK_BATCH`, SCP0126_SAVE_NO_WORK_BATCH |
| TC-SCP0126-029 | 저장 | BatchPopup 열림, SP 오류 발생 환경 | btnButtonList 저장 클릭 | drpPeriod 1개월 | 오류 메시지 표시. 문구 확인 필요 | `SCP.SCP0126_SAVE_NO_WORK_BATCH` |
| TC-SCP0126-030 | 이벤트 | 화면 열림 | cboDivision 값 변경 | 81 → 40 | 시트 재구성, Preparation Rate 시트 생성 | ClbDivision_SelectedIndexChanged, Preparation Rate |
| TC-SCP0126-031 | 이벤트 | 화면 열림 | cboPlanGroup 값 변경 | 다른 Plan Group 1건 | 처리 결과 확인 필요 | CboPlanGroup_SelectedIndexChanged |
| TC-SCP0126-032 | 이벤트 | 화면 열림 | clbPlant 체크 변경 | Plant 1건 | 처리 결과 확인 필요 | ClbPlant_SelectedIndexChanged |
| TC-SCP0126-033 | 이벤트 | 시트 No Work 활성 | cboBucketType 변경 | Day → `W` | NO_WORK_DATE, DAY_OF_WEEK, VALID_YN, FIX 숨김 | cboBucketType_SelectedIndexChanged, No Work |
| TC-SCP0126-034 | 이벤트 | 시트 No Work 활성 | cboBucketType 변경 | `W` → Day | 위 4개 컬럼 표시 (80, 80, 60, 60) | cboBucketType_SelectedIndexChanged, No Work |
| TC-SCP0126-035 | 이벤트 | 화면 열림 | btnExcelUpload 클릭 후 파일 선택 | 엑셀 1개 | 그리드 반영 범위 확인 필요 | BtnExcelUpload_Click |
| TC-SCP0126-036 | 이벤트 | 화면 열림 | btnExcelForm 클릭 | 없음 | 양식 파일 내려받기. 컬럼 구성 확인 필요 | BtnExcelForm_Click |
| TC-SCP0126-037 | 이벤트 | 화면 열림 | btnBatchSave 클릭 | 없음 | FindData_Main 호출. BatchPopup 열림 여부 확인 필요 | BtnBatchSave_Click, FindData_Main |
| TC-SCP0126-038 | 이벤트 | 시트 조회됨 | spdMain 셀 클릭 | 1행 | 처리 결과 확인 필요 | SpdMain_CellClick |
| TC-SCP0126-039 | 이벤트 | SOP/EOP 조회됨 | spdMain DATE 셀 더블클릭 | 1행 | SingleDatePopup 열림 여부 확인 필요 | SpdMain_CellDoubleClick |
| TC-SCP0126-040 | 이벤트 | 시트 No Work 활성 | Daily Capa 탭 클릭 | 없음 | 전환 전 처리 확인 필요 | SpdMain_ActiveSheetChanging |
| TC-SCP0126-041 | 이벤트 | 시트 No Work 활성 | Daily Capa 탭 클릭 후 조회 | 없음 | 조회 대상 = Daily Capa | SpdMain_ActiveSheetChanged, Daily Capa |
| TC-SCP0126-042 | 이벤트 | Daily Capa 조회됨 | spdMain LINE_ID 칸에 Line ID 붙여넣기 | Line ID 1건 | LINE_NAME 자동 채움 | SpdMain_ClipboardPasted |
| TC-SCP0126-043 | 이벤트 | Daily Capa 행 추가 | spdMain Line 콤보 선택 | Line 1건 | LINE_NAME, OPERATION_ID 채움 | SpdMain_ComboSelChange |
| TC-SCP0126-044 | 이벤트 | 시트 조회됨 | 셀 값 변경 | 1셀 | 처리 결과 확인 필요 | _defaultDataModel_Changed |
| TC-SCP0126-045 | 이벤트 | BatchPopup 열림 | clbDivision 변경 시도 | 없음 | 비활성으로 변경 안 됨. 핸들러 처리 확인 필요 | clbDivision_SelectedIndexChanged |
| TC-SCP0126-046 | 이벤트 | BatchPopup 열림 | clbScmSite 체크 변경 | Plant 1건 | clbLine 목록 갱신 여부 확인 필요 | ClbScmSite_SelectedIndexChanged |
| TC-SCP0126-047 | 이벤트 | BatchPopup 행 있음 | spdMain 셀 클릭 | 1행 | 처리 결과 확인 필요 | SpdMain_CellClick(BatchPopup), No Work Popup |
| TC-SCP0126-048 | 이벤트 | BatchPopup 열림 | 창 닫기 | 없음 | 팝업 종료. 처리 확인 필요 | SCP0126_NoWork_BatchPopup_FormClosing |
| TC-SCP0126-049 | 이벤트 | SingleDatePopup 열림 | 팝업 표시 확인 | 없음 | 현재 월 달력 표시 | frmDatePicker_Load |
| TC-SCP0126-050 | 이벤트 | SingleDatePopup 열림 | 창 다시 그리기 | 없음 | 오류 없이 표시 | frmDatePicker_Paint, splitContainer1_Panel2_Paint |
| TC-SCP0126-051 | 이벤트 | SingleDatePopup 열림 | dgv_Dates 셀 이동 | 날짜 1개 | 처리 결과 확인 필요 | dgvDates_CellEnter |
| TC-SCP0126-052 | 이벤트 | SingleDatePopup 열림 | dgv_Dates 날짜 선택 | 날짜 1개 | 선택 일자 바뀜, 이벤트 중복 실행 없음 | dgv_Dates_SelectionChanged |
| TC-SCP0126-053 | 이벤트 | SingleDatePopup 열림 | dgv_Dates 더블클릭 | 날짜 1개 | 처리 결과 확인 필요 | dgv_Dates_MouseDoubleClick |
| TC-SCP0126-054 | 이벤트 | SingleDatePopup 열림 | btn_NextMonth 클릭 | 없음 | 다음 월 달력 표시 | btn_NextMonth_Click |
| TC-SCP0126-055 | 이벤트 | SingleDatePopup 열림 | btn_PrevMonth 클릭 | 없음 | 이전 월 달력 표시 | btn_PrevMonth_Click |
| TC-SCP0126-056 | 이벤트 | SingleDatePopup 열림 | cmb_Months 변경 | 월 1개 | 선택 월 달력 표시 | cmb_Months_SelectedIndexChanged |
| TC-SCP0126-057 | 이벤트 | SingleDatePopup 열림 | cmb_Years 변경 | 연도 1개 | 선택 연도 달력 표시 | cmb_Years_SelectedIndexChanged |
| TC-SCP0126-058 | 이벤트 | SingleDatePopup 날짜 선택됨 | btnOK 클릭 | 2026-12-15 | `20261215` 반환, 팝업 닫힘 | btnOK_Click |
| TC-SCP0126-059 | 이벤트 | SingleDatePopup 열림 | btnCancel 클릭 | 없음 | 값 변경 없이 닫힘 | btnCancel_Click |
| TC-SCP0126-060 | 이벤트 | SingleDatePopup 열림 | btnExit 클릭 | 없음 | 값 변경 없이 닫힘 | exitButton_Click |
| TC-SCP0126-061 | division | cboDivision EE_UC, Daily Capa 조회 | 컬럼 확인 | 없음 | CAPA, M_MIN, LANE, WIDE_YN 표시. 18개 | Daily Capa, SetVisibleSheetColumns, `SCP.SCP0126_GET_DAILY_CAPA` |
| TC-SCP0126-062 | division | cboDivision EE, Daily Capa 조회 | 컬럼 확인 | 없음 | CAPA 숨김. 17개 | Daily Capa, `SCP.SCP0126_GET_DAILY_CAPA` |
| TC-SCP0126-063 | division | cboDivision 81, Daily Capa 조회 | 컬럼 확인 | 없음 | M_MIN, LANE, WIDE_YN 숨김. 15개 | Daily Capa, `SCP.SCP0126_GET_DAILY_CAPA` |
| TC-SCP0126-064 | division | cboDivision 82 | 시트 탭 확인 | 없음 | Preparation Rate 시트 없음 | Preparation Rate, ClbDivision_SelectedIndexChanged |
| TC-SCP0126-065 | division | cboDivision 40 | 시트 탭 확인 | 없음 | Preparation Rate 시트 있음 | Preparation Rate, CreateSpread |
| TC-SCP0126-066 | 그리드 | No Work 조회됨, Bucket Day | 컬럼 헤더 확인 | 없음 | 헤더 18개 메타 라벨 원문과 일치 | No Work |
| TC-SCP0126-067 | 그리드 | Yield(Elec.) 조회됨 | 헤더 확인 | 없음 | 헤더 2행. 묶음 구성 메타 ATTRIBUTE 확인 필요 | Yield(Elec.) |
| TC-SCP0126-068 | 그리드 | BatchPopup 열림 | spdMain 헤더 확인 | 없음 | Seq, Day Of Week, Off Time(Day), Type, Desc 5개. 폭 60, 100, 100, 200, 200 | No Work Popup |
| TC-SCP0126-069 | 그리드 | Utilization Rate, Ramp-up(Interval) 조회됨 | 컬럼 헤더 확인 | 없음 | 각 13개, 23개 메타 라벨 원문과 일치 | Utilization Rate, Ramp-up(Interval) |
| TC-SCP0126-070 | 권한 | 조회 권한만 있는 그룹 사용자 | 화면 열고 저장 시도 | 없음 | 저장 버튼 상태 확인 필요 (TB_FX_GroupMenuAuth 3행 값 확인 필요) | SaveButton, `SCP.SCP0126_SAVE_NO_WORK` |

- 주석 처리 호출(SCP0126_NoWork_BatchPopup.cs 527줄)은 테스트 대상에서 제외함
- 핸들러 32개, 엔드포인트 22개, 시트 9개가 근거 열에 1건 이상 있음

# SCP0010 Shipment Plan SEMI 단위테스트

| 항목 | 값 |
|---|---|
| 화면ID | SCP0010 |
| 대상 시트 | Shipment Plan SEMI |
| 케이스 수 | 68건 |
| 공통 사전조건 | SCP0010 메뉴 권한 있는 사용자로 로그인함 |

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0010-001 | 초기화 | 화면 닫힘 | 메뉴에서 SCP0010 열기 | 없음 | cboOperGroup 목록이 LookupCommon 공통코드로 채워짐 | Form_Load, `biz:CommonData.CommonDataList`, UP_FX_GetCommonDataList |
| TC-SCP0010-002 | 초기화 | 화면 닫힘 | 메뉴에서 SCP0010 열기 | 없음 | cboBucketType 목록이 SCM_ADM_LOOKUP_MASTER_DETAIL 값으로 채워짐. DAILY, WEEKLY, MONTHLY 포함 확인함 | Form_Load, `DM.DM0003_GET_BUCKET_TYPE_CODE`, DM0003_GET_BUCKET_TYPE_CODE |
| TC-SCP0010-003 | 초기화 | 화면 닫힘 | 메뉴에서 SCP0010 열기 | 없음 | cboDivision 기준 일일 계획 기간이 설정됨 | Form_Load, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`, SCM0001_GET_SCP_DAILY_PLAN_PERIOD |
| TC-SCP0010-004 | 초기화 | 화면 닫힘 | 메뉴에서 SCP0010 열기 | 없음 | dCalendar 시작일, 종료일이 SP 결과로 설정됨 | Form_Load, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, SCM0001_GET_SCP_DAY_PERIOD |
| TC-SCP0010-005 | 초기화 | 화면 닫힘 | 메뉴에서 SCP0010 열기 | 없음 | spdMain 에 시트 Shipment Plan SEMI 생성, 헤더 3행. 날짜 컬럼이 SP 결과 행 수만큼 생김 | Form_Load, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, Shipment Plan SEMI |
| TC-SCP0010-006 | 초기화 | 화면 열림 | 조회조건 영역 확인 | 없음 | chkAll 미표시(Visible=false). pnlCondition 높이 101 | Form_Load, Shipment Plan SEMI |
| TC-SCP0010-007 | 조회 | 화면 열림 | cboDivision, cboOperGroup, cboPlanDate, cboPlanType, cboPlanSeq 선택함. FindButton 클릭함 | Division 81, 데이터 있는 Plan-date | spdMain 에 계획 행 표시. plan_start_date 를 dsBinding.Tables[1] 에서 읽음 | FindButton, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, SCP0010_GET_SHIPMENT_PLAN_SEMI, Shipment Plan SEMI |
| TC-SCP0010-008 | 조회 | 화면 열림 | 데이터 없는 조건 선택 후 FindButton 클릭함 | txtItemId 에 없는 Model 입력 | spdMain 0행. 안내 메시지 원문 확인 필요 | FindButton, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI` |
| TC-SCP0010-009 | 조회 | 화면 열림 | cboPlanSeq 비움. FindButton 클릭함 | Seq 빈 값 | 조회 중단 여부, 메시지 원문 확인 필요 | FindButton, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI` |
| TC-SCP0010-010 | 조회 | DB 오류 유발 환경 | FindButton 클릭함 | SP 오류 | 오류 메시지 표시, spdMain 기존 값 유지 여부 확인 필요 | FindButton, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI` |
| TC-SCP0010-011 | 조회 | 화면 열림 | txtItemId 에 Model 2줄 입력 후 FindButton 클릭함 | Model 2건 | 2개 Model 행만 표시 | FindButton, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI` |
| TC-SCP0010-012 | 그리드 | 비EE Division 조회 완료 | spdMain 고정 컬럼 확인 | Division 40 | 표시 10개: Division, Operation Group, Model, Nick Name, From Site, BOH (From Site), To Site, Trans Mode, L/T(Day), Measure | Shipment Plan SEMI, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI` |
| TC-SCP0010-013 | 그리드 | 조회 완료 | 날짜 컬럼 확인 | 없음 | `B_` 포함 컬럼 숨김. 나머지 Num 폭 70 표시 | Shipment Plan SEMI, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0010-014 | 그리드 | 조회 완료, 기간에 토, 일 포함 | 날짜 헤더 색 확인 | 없음 | SAT 컬럼 Blue, SUN 컬럼 Red | Shipment Plan SEMI, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0010-015 | 그리드 | 조회 완료 | 헤더 3행 확인 | 없음 | 0행 LARGE_CLASS_LABEL_NAME 병합, 1행 SMALL_CLASS_LABEL_NAME 병합, 2행 COLUMN_LABEL_NAME. 분류 시작 컬럼 SUM 헤더 | Shipment Plan SEMI |
| TC-SCP0010-016 | 그리드 | 조회 완료 | To Site, Trans Mode 글꼴 확인 | 없음 | T0_SITE_DESCRIPTION, transport_mode 굵게 표시 | Shipment Plan SEMI |
| TC-SCP0010-017 | 그리드 | 조회 완료 | cboBucketType DAILY 선택함. chkSum 해제함 | DAILY, Sum 해제 | D_ 컬럼 표시. W_, M_ 컬럼 숨김 | CboBucketType_SelectedIndexChanged, ChkSum_CheckedChanged, Shipment Plan SEMI |
| TC-SCP0010-018 | 그리드 | 조회 완료 | cboBucketType WEEKLY 선택함. chkSum 해제함 | WEEKLY, Sum 해제 | D_ 숨김, W_ 표시, M_ 숨김 | CboBucketType_SelectedIndexChanged, Shipment Plan SEMI |
| TC-SCP0010-019 | 그리드 | 조회 완료 | cboBucketType MONTHLY 선택함 | MONTHLY | D_, W_ 숨김, M_ 표시 | CboBucketType_SelectedIndexChanged, Shipment Plan SEMI |
| TC-SCP0010-020 | 이벤트 | 화면 열림 | cboBucketType 값 변경 | DAILY → WEEKLY | 날짜 헤더 재조회 후 컬럼 재생성. chkAll 미체크라 SetSpreadColumn 미실행 확인함 | CboBucketType_SelectedIndexChanged, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0010-021 | 이벤트 | WEEKLY 조회 완료 | chkSum 체크함 | Sum 체크 | M_ 컬럼 표시. 서버 호출 없음 | ChkSum_CheckedChanged, Shipment Plan SEMI |
| TC-SCP0010-022 | 이벤트 | 화면 열림 | btnMeasure 클릭함 | 없음 | 시트 헤더 재조회, 재구성 | btnMeasure_Click, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0010-023 | 이벤트 | 화면 열림 | cboDivision 변경 | 81 → EE | cboOperGroup 목록 재조회(2회 호출), 일일 계획 기간 재설정 | CboDivision_SelectedIndexChanged, `biz:CommonData.CommonDataList`, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` |
| TC-SCP0010-024 | 이벤트 | 화면 열림 | cboOperGroup 변경 | 목록 두 번째 값 | 서버 호출 없음. 처리 결과 확인 필요 | cboOperGrp_SelectedIndexChanged |
| TC-SCP0010-025 | 이벤트 | 화면 열림 | cboOperGroup 변경 | 목록 두 번째 값 | 서버 호출 없음. cboOperGrp_SelectedIndexChanged 다음 실행 여부 확인함 | CboOperGroup_SelectedIndexChanged |
| TC-SCP0010-026 | 이벤트 | 화면 열림 | cboPlanDate 변경 | 다른 Plan-date | dCalendar 기간 재설정 | CboPlanDate_SelectedIndexChanged, `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| TC-SCP0010-027 | 이벤트 | 화면 열림 | cboPlanType 변경 | 다른 Plan-type | 서버 호출 없음. 처리 결과 확인 필요 | CboPlanType_SelectedIndexChanged |
| TC-SCP0010-028 | 이벤트 | 화면 열림 | cboPlanSeq 변경 | 다른 Seq | 서버 호출 없음. 처리 결과 확인 필요 | CboPlanSeq_SelectedIndexChanged |
| TC-SCP0010-029 | 이벤트 | 화면 열림 | btnW26 클릭함 | 없음 | dCalendar 기간 재설정. 기간 길이 확인 필요 | BtnW26_Click, `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| TC-SCP0010-030 | 이벤트 | 화면 열림 | btnW52 클릭함 | 없음 | dCalendar 기간 재설정. 기간 길이 확인 필요 | BtnW52_Click, `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| TC-SCP0010-031 | 이벤트 | 화면 열림 | btnWLast 클릭함 | 없음 | dCalendar 기간 재설정. 기간 길이 확인 필요 | BtnWLast_Click, `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| TC-SCP0010-032 | 이벤트 | 화면 열림 | btnItem_Id 클릭함 | 없음 | 서버 호출 없음. 팝업 여부 확인 필요 | BtnItem_Id_Click |
| TC-SCP0010-033 | 이벤트 | 조회 완료 | spdMain 날짜 셀 더블클릭 | 1행 첫 날짜 셀 | 서버 호출 없음. 처리 결과 확인 필요 | SpdMain_CellDoubleClick, Shipment Plan SEMI |
| TC-SCP0010-034 | 이벤트 | 조회 완료 | spdMain 셀 클릭 | 1행 첫 날짜 셀 | 서버 호출 없음. btnFix 활성 변경 여부 확인 필요 | spdMain_CellClick, Shipment Plan SEMI |
| TC-SCP0010-035 | 이벤트 | 조회 완료 | spdMain 셀 선택 후 키 입력 | Delete 키 | 서버 호출 없음. 처리 결과 확인 필요 | SpdMain_KeyUp, Shipment Plan SEMI |
| TC-SCP0010-036 | 이벤트 | 행 100건 이상 조회 완료 | spdMain 세로 스크롤 | 아래로 스크롤 | 서버 호출 없음. 처리 결과 확인 필요 | SpdMain_TopChange, Shipment Plan SEMI |
| TC-SCP0010-037 | 이벤트 | 조회 완료 | spdMain 날짜 셀 값 수정 | 수량 100 | dsdm Changed 발생. 합계 재계산 여부 확인 필요 | spdMain_Changed, Shipment Plan SEMI |
| TC-SCP0010-038 | 저장 | 날짜 셀 수정 완료 | SaveButton 클릭함 | 저장 가능 Plan-type | 저장 가능 판정 통과 후 저장 진행 | SaveButton, `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, SCP0013_GET_PLAN_TYPE_SAVE_YN |
| TC-SCP0010-039 | 저장 | 날짜 셀 수정 완료 | SaveButton 클릭함 | 저장 불가 Plan-type | 저장 중단, 메시지 원문 확인 필요 | SaveButton, `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` |
| TC-SCP0010-040 | 저장 | WEEKLY 분기 조건 충족(조건 확인 필요) | SaveButton 클릭함 | 수량 100 | p_bucket_type, p_trans_mode 포함 전달. SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_ANL_SHIPMENT_PLAN_SEMI_H 기록 | SaveButton, `biz:AppService.GeneralRunProcedureCustomTable`, `SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiWeekly`, SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_WEEKLY |
| TC-SCP0010-041 | 저장 | DATASET 분기 조건 충족(조건 확인 필요) | SaveButton 클릭함 | 수량 100 | SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_ANL_SHIPMENT_PLAN_SEMI_H 기록 | SaveButton, `biz:AppService.GeneralRunProcedureCustomTable`, `SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiDataset`, SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_DATASET |
| TC-SCP0010-042 | 저장 | 저장 성공 | 저장 뒤 로그, 재조회 확인 | 없음 | SCM_SYS_LOG_BATCH 1건 이상 INSERT. spdMain 재조회 | SaveButton, `SCP.PR_SCM_SYS_LOG_BATCH`, PR_SCM_SYS_LOG_BATCH, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI` |
| TC-SCP0010-043 | 저장 | 날짜 셀 수정 완료 | SaveButton 클릭함 | SP 오류 유발 값 | result_code 실패, err_message 표시. 재조회 여부 확인 필요 | SaveButton, `SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiDataset` |
| TC-SCP0010-044 | 저장 | 조회 완료, 날짜 셀 선택 | btnFix 클릭함 | Fix 사유 입력 방식 확인 필요 | SCP_ANL_SHIPMENT_PLAN_FIX, SCP_ANL_SHIPMENT_PLAN_FIX_H 기록. 로그 기록 후 재조회 | BtnFix_Click, `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, `biz:AppService.GeneralRunProcedureCustomTable`, `SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiFix`, SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_FIX_DATASET, `SCP.PR_SCM_SYS_LOG_BATCH` |
| TC-SCP0010-045 | 저장 | Fix 된 셀 선택 | btnUnfix 클릭함 | 없음 | Fix 해제 반영 후 재조회. 구분 값 p_active_flag 확인 필요 | BtnUnfix_Click, `SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiFix`, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0010-046 | 저장 | 날짜 셀 선택 | btnFix 클릭함 | SP 오류 유발 값 | result_code 실패, err_message 표시 | BtnFix_Click, `SCP\Analysis\SCP0010_Shipment_Plan_SEMI#SaveShipmentPlanSemiFix` |
| TC-SCP0010-047 | 저장 | 저장 불가 Plan-type 조회 | btnFix 클릭함 | 저장 불가 Plan-type | Fix 중단, 메시지 원문 확인 필요 | BtnFix_Click, `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` |
| TC-SCP0010-048 | 이벤트 | 화면 열림 | btnNew 클릭함 | 저장 가능 Plan-type | 저장 가능 판정 후 재조회. 행 추가 여부 확인 필요 | BtnNew_Click, `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI` |
| TC-SCP0010-049 | 조회 | GetLastPlanVersion 호출 지점 확인 필요 | GetLastPlanVersion 실행 | Division 81 | PLAN_START_YYYYMMDD, PLAN_TYPE, PLAN_SEQ 로 cboPlanDate, cboPlanType, cboPlanSeq 설정. 설정 중 CboPlanDate_SelectedIndexChanged 미실행 | `SCP.SCP0011_GET_LAST_PLAN_VERSION`, SCP0011_GET_LAST_PLAN_VERSION |
| TC-SCP0010-050 | 조회 | GetDivision 호출 지점 확인 필요 | GetDivision 실행 | 없음 | cboDivision 목록이 SCM_MST_DIVISION 값으로 채워짐 | `SCM.SCM0001_GET_DIVISION`, SCM0001_GET_DIVISION |
| TC-SCP0010-051 | 조회 | SetChangedPeriod 호출 지점 확인 필요 | SetChangedPeriod 실행 | PERIOD_ 코드 값 확인 필요 | FROM_VALUE, TO_VALUE 로 기간 설정 | `biz:CommonData.CommonDataList` (code=PERIOD_{p:value}, PERIOD2_{p:value}) |
| TC-SCP0010-052 | 권한 | 조회 권한만 있는 그룹 사용자 | 화면 열고 SaveButton 상태 확인 | 없음 | TB_FX_GroupMenuAuth 값대로 저장 버튼 제어. C/R/U/D 값 확인 필요 | SaveButton, `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` |
| TC-SCP0010-053 | 권한 | 확정 상태 계획 조회 | 날짜 셀 수정 시도 | PLAN_STATUS 확정 값 확인 필요 | GetIsEditable 판정대로 편집 차단 | spdMain_Changed, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, Shipment Plan SEMI |
| TC-SCP0010-054 | 권한 | 조회 완료 | btnFix 활성 확인 | CODE 값 확인 필요 | Set_FixButtonEnabled 판정대로 활성, 비활성 | BtnFix_Click, Shipment Plan SEMI |
| TC-SCP0010-055 | division | 화면 열림 | cboDivision 선택 후 FindButton 클릭함 | 40 | ELECTRODE_TYPE, ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID 숨김. 보이는 고정 컬럼 10개 | CboDivision_SelectedIndexChanged, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, Shipment Plan SEMI |
| TC-SCP0010-056 | division | 화면 열림 | cboDivision 선택 후 FindButton 클릭함 | 81 | 3개 컬럼 숨김. 보이는 고정 컬럼 10개 | CboDivision_SelectedIndexChanged, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, Shipment Plan SEMI |
| TC-SCP0010-057 | division | 화면 열림 | cboDivision 선택 후 FindButton 클릭함 | 81_HD | 3개 컬럼 숨김. 보이는 고정 컬럼 10개 | CboDivision_SelectedIndexChanged, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, Shipment Plan SEMI |
| TC-SCP0010-058 | division | 화면 열림 | cboDivision 선택 후 FindButton 클릭함 | 81_HG | 3개 컬럼 숨김. 보이는 고정 컬럼 10개 | CboDivision_SelectedIndexChanged, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, Shipment Plan SEMI |
| TC-SCP0010-059 | division | 화면 열림 | cboDivision 선택 후 FindButton 클릭함 | 81_HM | 3개 컬럼 숨김. 보이는 고정 컬럼 10개 | CboDivision_SelectedIndexChanged, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, Shipment Plan SEMI |
| TC-SCP0010-060 | division | 화면 열림 | cboDivision 선택 후 FindButton 클릭함 | 81_ST | 3개 컬럼 숨김. 보이는 고정 컬럼 10개 | CboDivision_SelectedIndexChanged, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, Shipment Plan SEMI |
| TC-SCP0010-061 | division | 화면 열림 | cboDivision 선택 후 FindButton 클릭함 | 81_UC | 3개 컬럼 숨김. 보이는 고정 컬럼 10개 | CboDivision_SelectedIndexChanged, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, Shipment Plan SEMI |
| TC-SCP0010-062 | division | 화면 열림 | cboDivision 선택 후 FindButton 클릭함 | 82 | 3개 컬럼 숨김. 보이는 고정 컬럼 10개 | CboDivision_SelectedIndexChanged, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, Shipment Plan SEMI |
| TC-SCP0010-063 | division | 화면 열림 | cboDivision 선택 후 FindButton 클릭함 | EE | Electrode Type, Origin From Div, Origin To Div 표시. 보이는 고정 컬럼 13개 | CboDivision_SelectedIndexChanged, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, Shipment Plan SEMI |
| TC-SCP0010-064 | division | 화면 열림 | cboDivision 선택 후 FindButton 클릭함 | EE_HD | 3개 컬럼 표시. 보이는 고정 컬럼 13개 | CboDivision_SelectedIndexChanged, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, Shipment Plan SEMI |
| TC-SCP0010-065 | division | 화면 열림 | cboDivision 선택 후 FindButton 클릭함 | EE_HG | 3개 컬럼 표시. 보이는 고정 컬럼 13개 | CboDivision_SelectedIndexChanged, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, Shipment Plan SEMI |
| TC-SCP0010-066 | division | 화면 열림 | cboDivision 선택 후 FindButton 클릭함 | EE_HM | 3개 컬럼 표시. 보이는 고정 컬럼 13개 | CboDivision_SelectedIndexChanged, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, Shipment Plan SEMI |
| TC-SCP0010-067 | division | 화면 열림 | cboDivision 선택 후 FindButton 클릭함 | EE_ST | 3개 컬럼 표시. 보이는 고정 컬럼 13개 | CboDivision_SelectedIndexChanged, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, Shipment Plan SEMI |
| TC-SCP0010-068 | division | 화면 열림 | cboDivision 선택 후 FindButton 클릭함 | EE_UC | 3개 컬럼 표시. 보이는 고정 컬럼 13개 | CboDivision_SelectedIndexChanged, `SCP.SCP0010_GET_SHIPMENT_PLAN_SEMI`, Shipment Plan SEMI |

- 주석 처리 호출 9건은 케이스 대상에서 제외함
- 기대결과에 '확인 필요'가 있는 케이스 33건은 AS-IS 실측 또는 메서드 본문 확인 뒤 기대값을 확정함

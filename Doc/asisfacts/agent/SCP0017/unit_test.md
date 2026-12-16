# SCP0017 Waterfall Production Plan 단위테스트

작성일 2026-12-15. 컨트롤명은 화면설계서 §3, 엔드포인트는 업무분석서 §5, 화면설계서 §5 와 같은 이름을 씀. 기대결과 중 Fact Pack 에 없는 값은 '확인 필요'로 적음.

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0017-001 | 초기화 | 화면 권한 있는 사용자 로그인 | 메뉴에서 SCP0017 열기 | 없음 | spdMain 에 MODEL 시트 1개 생성됨. 헤더 3행, 고정 컬럼 뒤 날짜 컬럼 붙음 | Form_Load, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN, SCP0009_GET_SHEET_CALENDAR_3SPAN, MODEL |
| TC-SCP0017-002 | 초기화 | TC-001 상태 | 화면 열기 직후 chkGap, chkALL, chkSum 상태 확인 | 없음 | chkGap Checked true, chkSum Checked true, 세 체크박스 Visible false | Form_Load |
| TC-SCP0017-003 | 조회 | cboDivision 81, cboOperationGroup 1건, clbVersion 1건, dCalendar 기간 입력 | 조회 버튼 클릭 | 기간 값 확인 필요 | MODEL 시트에 결과 행 표시됨. 행 1건 이상이면 SetSpreadColumn 호출됨 | FindButton, SCP.SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL, SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL, MODEL |
| TC-SCP0017-004 | 조회 | TC-003 조건에서 데이터 없는 기간 선택 | 조회 버튼 클릭 | 결과 0건 기간 | MODEL 시트 0행. AfterFindDataModel SetSpreadColumn 호출 안 함. 안내 메시지 확인 필요 | SCP.SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL, MODEL |
| TC-SCP0017-005 | 조회 | SP 오류 유발 조건(DB 연결 끊김 등) | 조회 버튼 클릭 | 오류 응답 | 오류 메시지 표시, 화면 유지. 메시지 문구 확인 필요 | SCP.SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL |
| TC-SCP0017-006 | 조회 | cboDivision 미선택 | 조회 버튼 클릭 | Division* 빈값 | 조회 중단, 필수값 메시지 표시. 문구 확인 필요 | SCP.SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL |
| TC-SCP0017-007 | 조회 | clbVersion 미선택, dCalendar 빈값 각각 | 조회 버튼 클릭 | Version*, Period* 빈값 | 조회 중단, 필수값 메시지 표시. 문구 확인 필요 | SCP.SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL |
| TC-SCP0017-008 | 조회 | TC-003 조건 | clbPlantSite, cboElectrode, clbLine 선택, txtModelId, txtItemId, txtNickName 입력 뒤 조회 | 값 확인 필요 | 입력 조건에 맞는 행만 표시됨 | SCP.SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL, MODEL |
| TC-SCP0017-009 | 이벤트 | TC-001 상태 | btnMeasure 클릭 | 없음 | InitSpread 실행, MODEL 헤더 재구성됨. 버튼 목적 확인 필요 | btnMeasure_Click, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| TC-SCP0017-010 | 이벤트 | TC-001 상태 | btnColumn 클릭 | 없음 | InitSpread 실행, MODEL 헤더 재구성됨. 버튼 목적 확인 필요 | btnColumn_Click, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| TC-SCP0017-011 | 이벤트 | TC-001 상태 | btnItemId 클릭 | 없음 | 동작 확인 필요(엔드포인트 추출 0건) | btnItemId_Click |
| TC-SCP0017-012 | 이벤트 | cboDivision 81 | cboDivision 을 EE 로 변경 | EE | MODEL 재구성됨. ORIGIN_DIVISION_ID, ELECTRODE_TYPE 표시됨 | cboDivision_SelectedIndexChanged, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN, MODEL |
| TC-SCP0017-013 | 이벤트 | TC-001 상태 | cboOperationGroup 값 변경 | 값 확인 필요 | InitSpread 실행, MODEL 헤더 재구성됨 | cboOperationGroup_SelectedIndexChanged, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| TC-SCP0017-014 | 이벤트 | TC-001 상태 | clbPlantSite 선택 변경 | 값 확인 필요 | 동작 확인 필요(엔드포인트 추출 0건) | clbPlantSite_SelectedIndexChanged |
| TC-SCP0017-015 | 이벤트 | TC-001 상태 | clbVersion 선택 변경 | 값 확인 필요 | 동작 확인 필요(엔드포인트 추출 0건) | cboVersion_SelectedIndexChanged |
| TC-SCP0017-016 | 이벤트 | chkSum 체크 | cboBucketType 을 DAILY 로 변경 | DAILY | 일 컬럼 표시, 주, 월 합계 컬럼 chkSum 값(true)으로 표시됨. NotISO 헤더 적용 | cboBucketType_SelectedIndexChanged, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| TC-SCP0017-017 | 이벤트 | chkSum 체크 | cboBucketType 을 WEEKLY 로 변경 | WEEKLY | 일 컬럼 숨김, 주 컬럼 표시, 월 합계 컬럼 chkSum 값으로 표시됨 | cboBucketType_SelectedIndexChanged, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| TC-SCP0017-018 | 이벤트 | TC-001 상태 | cboBucketType 을 WEEKLY_ISO 로 변경 | WEEKLY_ISO | ISO 날짜 컬럼 생성됨. 폭 100, 헤더 0행 MMDD_LABEL_NAME, 2행 "SUM". isWeeklyISO 컬럼만 표시 | cboBucketType_SelectedIndexChanged, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, MODEL |
| TC-SCP0017-019 | 이벤트 | TC-001 상태 | cboBucketType 을 MONTHLY 로 변경 | MONTHLY | isMonthly 컬럼만 표시됨 | cboBucketType_SelectedIndexChanged, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| TC-SCP0017-020 | 이벤트 | chkALL 체크, cboBucketType WEEKLY_ISO | cboBucketType 을 DAILY 로 변경 | WEEKLY_ISO → DAILY | SetSheetHeaderColumn2, InitSpreadDateColumn 재호출, NotISO 헤더로 바뀜 | cboBucketType_SelectedIndexChanged, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| TC-SCP0017-021 | 이벤트 | cboBucketType DAILY, 조회 완료 | chkSum 체크 해제 | false | 주, 월 합계 컬럼 숨김 | chkSum_CheckedChanged, MODEL |
| TC-SCP0017-022 | 이벤트 | TC-021 상태 | chkSum 다시 체크 | true | 주, 월 합계 컬럼 표시 | chkSum_CheckedChanged, MODEL |
| TC-SCP0017-023 | 이벤트 | TC-001 상태 | clbUOM 선택 변경 | 값 확인 필요 | 동작 확인 필요(엔드포인트 추출 0건) | clbUOM_SelectedIndexChanged |
| TC-SCP0017-024 | 이벤트 | TC-001 상태 | chkALL 체크 변경 | true | InitSpread_2 실행, SetSheetHeaderColumn2 에 chkAll 값 전달, MODEL 헤더 재구성 | chkAll_CheckedChanged, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO |
| TC-SCP0017-025 | 이벤트 | TC-003 조회 완료 | spdMain 데이터 셀 더블클릭 | 1행 | 동작 확인 필요(엔드포인트 추출 0건) | SpdMain_CellDoubleClick |
| TC-SCP0017-026 | 이벤트 | TC-003 조회 완료 | spdMain 세로 스크롤 | 없음 | 동작 확인 필요(엔드포인트 추출 0건) | SpdMain_TopChange |
| TC-SCP0017-027 | 그리드 | cboDivision 81, 조회 완료 | MODEL 표시 컬럼 확인 | 없음 | 10컬럼 표시: DIVISION_ID, VERSION_NO, OPERATION_GROUP_NAME, SCM_SITE_DESCRIPTION, LINE_ID, MODEL_ID, ITEM_ID, NICK_NAME, UOM, MEASURE_NAME | MODEL, SCP.SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL |
| TC-SCP0017-028 | 그리드 | TC-027 상태 | 숨김, 선택 컬럼 확인 | 없음 | 숨김 9건(BOH, DIVISION_NAME, FROM_YYYYMMDD, KEY_IDX, MEASURE, OPERATION_GROUP, OPERATION_ID, SCM_SITE_ID, TO_YYYYMMDD) 미표시. 선택 4건(CELL_NICKNAME, PRODUCT_LEVEL1~3) 기본 미표시 | MODEL |
| TC-SCP0017-029 | 그리드 | cboBucketType DAILY, 토, 일 포함 기간 | 날짜 컬럼 글자색 확인 | 없음 | SAT 컬럼 파랑, SUN 컬럼 빨강 | MODEL, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| TC-SCP0017-030 | 그리드 | TC-001 상태 | spdMain 시트 목록 확인 | 없음 | LINE 시트 없음. SCM_MST_SHEET_COLUMNS LINE 12컬럼은 화면 미사용 | LINE, MODEL |
| TC-SCP0017-031 | 조회 | DB 접속 도구 | SP 단독 실행 | 파라미터 확인 필요 | 결과셋 반환. 화면 진입점 미연결, TO-BE 전환 여부 확인 필요 | FindData_Line, SCP.SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL, SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL, LINE |
| TC-SCP0017-032 | 조회 | DB 접속 도구 | SP 단독 실행 | 파라미터 확인 필요 | SCM_MST_DIVISION 기준 division 목록 반환. 화면 진입점 미연결 | GetDivision, SCM.SCM0001_GET_DIVISION, SCM0001_GET_DIVISION |
| TC-SCP0017-033 | 조회 | 공통코드 PERIOD_ 값 확인 필요 | 공통코드 조회 실행 | code=PERIOD_{p:value}, PERIOD2_{p:value} | 첫 행 FROM_VALUE, TO_VALUE 반환. 화면 진입점 미연결 | SetChangedPeriod, biz:CommonData.CommonDataList |
| TC-SCP0017-034 | 조회 | LookupCommon 코드값 확인 필요 | 공통코드 조회 실행 | code=LookupCommon | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL 기준 목록 반환 | dtElectrodeType, biz:CommonData.CommonDataList |
| TC-SCP0017-035 | 권한 | TB_FX_GroupMenuAuth 13행 중 R 권한 그룹 사용자 | 화면 열기, 조회 | TC-003 입력값 | 화면 열림, 조회 가능. 그룹별 C/R/U/D 값 확인 필요 | Form_Load, SCP.SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL |
| TC-SCP0017-036 | 권한 | 권한 없는 그룹 사용자 | 메뉴 확인 | 없음 | 메뉴 미노출 또는 열기 차단. 프레임워크 동작 확인 필요 | Form_Load |
| TC-SCP0017-037 | division | 조회조건 TC-003 | cboDivision 선택 뒤 조회 | 40 | MODEL 표시 10컬럼, ORIGIN_DIVISION_ID, ELECTRODE_TYPE 숨김 | cboDivision_SelectedIndexChanged, MODEL |
| TC-SCP0017-038 | division | 조회조건 TC-003 | cboDivision 선택 뒤 조회 | 81 | MODEL 표시 10컬럼 | cboDivision_SelectedIndexChanged, MODEL |
| TC-SCP0017-039 | division | 조회조건 TC-003 | cboDivision 선택 뒤 조회 | 81_HD | MODEL 표시 10컬럼 | cboDivision_SelectedIndexChanged, MODEL |
| TC-SCP0017-040 | division | 조회조건 TC-003 | cboDivision 선택 뒤 조회 | 81_HG | MODEL 표시 10컬럼 | cboDivision_SelectedIndexChanged, MODEL |
| TC-SCP0017-041 | division | 조회조건 TC-003 | cboDivision 선택 뒤 조회 | 81_HM | MODEL 표시 10컬럼 | cboDivision_SelectedIndexChanged, MODEL |
| TC-SCP0017-042 | division | 조회조건 TC-003 | cboDivision 선택 뒤 조회 | 81_ST | MODEL 표시 10컬럼 | cboDivision_SelectedIndexChanged, MODEL |
| TC-SCP0017-043 | division | 조회조건 TC-003 | cboDivision 선택 뒤 조회 | 81_UC | MODEL 표시 10컬럼 | cboDivision_SelectedIndexChanged, MODEL |
| TC-SCP0017-044 | division | 조회조건 TC-003 | cboDivision 선택 뒤 조회 | 82 | MODEL 표시 10컬럼 | cboDivision_SelectedIndexChanged, MODEL |
| TC-SCP0017-045 | division | 조회조건 TC-003 | cboDivision 선택 뒤 조회 | EE | MODEL 표시 12컬럼, ORIGIN_DIVISION_ID, ELECTRODE_TYPE 표시 | cboDivision_SelectedIndexChanged, MODEL |
| TC-SCP0017-046 | division | 조회조건 TC-003 | cboDivision 선택 뒤 조회 | EE_HD | MODEL 표시 12컬럼 | cboDivision_SelectedIndexChanged, MODEL |
| TC-SCP0017-047 | division | 조회조건 TC-003 | cboDivision 선택 뒤 조회 | EE_HG | MODEL 표시 12컬럼 | cboDivision_SelectedIndexChanged, MODEL |
| TC-SCP0017-048 | division | 조회조건 TC-003 | cboDivision 선택 뒤 조회 | EE_HM | MODEL 표시 12컬럼 | cboDivision_SelectedIndexChanged, MODEL |
| TC-SCP0017-049 | division | 조회조건 TC-003 | cboDivision 선택 뒤 조회 | EE_ST | MODEL 표시 12컬럼 | cboDivision_SelectedIndexChanged, MODEL |
| TC-SCP0017-050 | division | 조회조건 TC-003 | cboDivision 선택 뒤 조회 | EE_UC | MODEL 표시 12컬럼 | cboDivision_SelectedIndexChanged, MODEL |
| TC-SCP0017-051 | 그리드 | cboOperationGroup A, P 각각 | 조회 뒤 컬럼 표시 비교 | A, P | A 표시, P 숨김. 대상 컬럼, 호출 시점 확인 필요 | cboOperationGroup_SelectedIndexChanged, MODEL |

---

Fact Pack 범위 안에서 문서 3개를 작성했습니다. `props.csv` 원본은 `tools/AsisFacts` 아래에서 찾지 못했습니다. 그래서 잘린 구간에 있는 btnColumn, btnItemId, clbUOM 라벨과 조회조건 행 배치는 '확인 필요'로 적었습니다. 기계 검사 7개 조건은 작성하면서 맞췄습니다. 검사기 실행 결과는 미확인입니다.

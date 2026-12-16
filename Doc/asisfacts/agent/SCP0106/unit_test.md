# SCP0106 CAPA Loss Plan 단위테스트

```
biz:CommonData.YesOrNo
biz:CommonData.CommonDataList
SCP.SCP0104_GET_SPREAD_TITLE
SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ELTR|SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ELTR|SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ELTR
SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY|SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ELTR
SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY|SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ELTR
```

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0106-001 | 초기화 | 메뉴 권한 있는 사용자 로그인 | SCP0106 화면 열기 | 없음 | clbOperation 목록 채움. spdMain 선택 시트 헤더 3행 생성됨 | Form_Load, biz:CommonData.CommonDataList, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0106-002 | 초기화 | 화면 열림 | chkShowRate, txtPlanType 상태 확인 | 없음 | chkShowRate 체크됨. txtPlanType 입력 불가, _plan_type 값 표시함 | Form_Load, RefreshPlanType:1237 |
| TC-SCP0106-003 | 초기화 | 화면 열림 | dtYesOrNo 초기화 호출 확인 | 없음 | Data.CallBizData 1회 호출함. 결과 사용처 확인 필요 | biz:CommonData.YesOrNo |
| TC-SCP0106-004 | 초기화 | 화면 열림 | spdMain 시트 수, Visible 시트 수 확인 | 없음 | 시트 8종 생성, Visible 시트 1개 | Form_Load, CreateSpread:1587, CURRENT_ASSEMBLY, CURRENT_ELTR, CUTOFF_MODEL_ASSEMBLY, CUTOFF_MODEL_ELTR, 1ST_CUTOFF_LINE_ASSEMBLY, 1ST_CUTOFF_LINE_ELTR, 2ND_CUTOFF_LINE_ASSEMBLY, 2ND_CUTOFF_LINE_ELTR |
| TC-SCP0106-005 | 이벤트 | 화면 열림 | cboDivision 값 변경 | division 40 → 81 | Operation 목록 다시 읽음. 시트 헤더 다시 그림 | cboDivision_SelectedIndexChanged, biz:CommonData.CommonDataList, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0106-006 | 이벤트 | 화면 열림 | cboVersion 값 변경 | Plan Month 다른 월 | Operation 목록 다시 읽음. 시트 헤더 날짜 컬럼 다시 그림 | cboVersion_SelectedIndexChanged, biz:CommonData.CommonDataList, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0106-007 | 이벤트 | 화면 열림 | cboVersionSeq 값 변경 | Version 다른 차수 | Operation 목록 다시 읽음. 시트 헤더 다시 그림 | cboVersionSeq_SelectedIndexChanged, biz:CommonData.CommonDataList, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0106-008 | 이벤트 | 화면 열림 | cboProgressStatus 값 변경 | Status 다른 값 | cboSheetType_SelectedIndexChanged 처리와 같은 결과 나옴 | cboProgressStatus_SelectedIndexChanged, biz:CommonData.CommonDataList, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0106-009 | 이벤트 | 화면 열림 | cboSheetType 값 변경 | Status 다른 값 | Operation 목록 다시 읽음. 표시 시트 바뀜, 헤더 다시 그림 | cboSheetType_SelectedIndexChanged, biz:CommonData.CommonDataList, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0106-010 | 이벤트 | 화면 열림 | rgrpDivisionType 선택 변경 | ASSEMBLY → ELTR 항목 (항목 값 확인 필요) | Operation 목록 다시 읽음. ELTR 시트 헤더 표시함 | rgrpDivisionType_SelectedIndexChanged, biz:CommonData.CommonDataList, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0106-011 | 이벤트 | 화면 열림 | clbSite 체크 변경 | Site 1건 체크 | Operation 목록 다시 읽음. 시트 헤더 호출 없음 | clbSite_SelectedIndexChanged, biz:CommonData.CommonDataList |
| TC-SCP0106-012 | 이벤트 | clbSite 선택됨 | clbPlant 체크 변경 | Plant 1건 체크 | Operation 목록 다시 읽음 | clbPlant_SelectedIndexChanged, biz:CommonData.CommonDataList |
| TC-SCP0106-013 | 이벤트 | clbPlant 선택됨 | clbFactory 체크 변경 | Building 1건 체크 | Operation 목록 다시 읽음 | clbFactory_SelectedIndexChanged, biz:CommonData.CommonDataList |
| TC-SCP0106-014 | 이벤트 | clbFactory 선택됨 | clbLine 체크 변경 | Line 1건 체크 | Operation 목록 다시 읽음 | clbLine_SelectedIndexChanged, biz:CommonData.CommonDataList |
| TC-SCP0106-015 | 이벤트 | Operation 목록 채워짐 | clbOperation 체크 변경 | Operation 1건 체크 | 엔드포인트 호출 없음. 화면 변화는 AS-IS 실측 결과와 같음 | clbOperation_SelectedIndexChanged |
| TC-SCP0106-016 | 이벤트 | 화면 열림 | btnColumn 클릭 | 없음 | 시트 헤더 다시 그림 | btnColumn_Click, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0106-017 | 이벤트 | 화면 열림 | btnItemId 클릭 → 팝업에서 품목 2건 선택 → 확인 | Nickname 2건 | txtItem 에 선택한 nicknames 표시함 | btnItem_Click, ShowItem:4312 |
| TC-SCP0106-018 | 이벤트 | CURRENT_ASSEMBLY 조회 완료 | chkShowRate 체크 해제 후 다시 체크 | false → true | 엔드포인트 호출 없음. 비율 컬럼 표시 전환 결과가 AS-IS 실측과 같음 | chkShowRate_CheckedChanged, RefreshColumnsVisible:1909 |
| TC-SCP0106-019 | 이벤트 | 편집 모드 | spdMain 셀 선택 후 키 입력 | Delete, Ctrl+V (키 목록 확인 필요) | 키 동작이 AS-IS 실측과 같음 | spdMain_KeyDown |
| TC-SCP0106-020 | 이벤트 | 조회 완료 | 조회 바인딩 중 변경 이벤트 확인 → 편집 모드에서 셀 값 수정 | 측정값 1셀 | 바인딩 중 이벤트 발생 없음. 수정 뒤 이벤트 1회 발생 | _defaultDataModel_Changed, AfterFindData:2758, 2761 |
| TC-SCP0106-021 | 조회 | 조회조건 입력됨 | 조회 버튼 클릭 | 시트별 조건 | _sheet_name 에 맞는 SP 1개 호출, 선택 시트에 결과 표시 | FindButton, SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ELTR\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ASSEMBLY\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ELTR\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ASSEMBLY\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ELTR |
| TC-SCP0106-022 | 그리드 | CURRENT_ASSEMBLY 시트 선택 | 조회 버튼 클릭 | division 81 | 표시 컬럼 26개, NICK_NAME 헤더 "Basic Nickname", DAY_CNT_BASE 표시, 측정 메타 20행 기준 MEASURE 표시, 날짜 컬럼 SP 생성 | CURRENT_ASSEMBLY, SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY, SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY |
| TC-SCP0106-023 | 그리드 | CURRENT_ELTR 시트 선택 | 조회 버튼 클릭 | division 81 | 표시 컬럼 30개, NICK_NAME 헤더 "Model", BASIC_NICK_NAME, EQUIPMENT_NAME, ITEM_CNT, LINE_IDX 표시, 측정 메타 20행 | CURRENT_ELTR, SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR |
| TC-SCP0106-024 | 그리드 | CUTOFF_MODEL_ASSEMBLY 시트 선택 | 조회 버튼 클릭 | division 81 | 표시 컬럼 25개, MEASURE_NAME 기본, 측정 메타 25행 | CUTOFF_MODEL_ASSEMBLY, SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY |
| TC-SCP0106-025 | 그리드 | CUTOFF_MODEL_ELTR 시트 선택 | 조회 버튼 클릭 | division 81 | 표시 컬럼 27개, ELTR_TP_NM_EN 헤더 "LineType", 측정 메타 20행 | CUTOFF_MODEL_ELTR, SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ELTR |
| TC-SCP0106-026 | 그리드 | 1ST_CUTOFF_LINE_ASSEMBLY 시트 선택 | 조회 버튼 클릭 | division 81 | 표시 컬럼 21개, IDX, LINE_IDX 표시, SORT_ORDER_NO, SPEED_PPM 숨김, 측정 메타 6행 | 1ST_CUTOFF_LINE_ASSEMBLY, SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ASSEMBLY |
| TC-SCP0106-027 | 그리드 | 1ST_CUTOFF_LINE_ELTR 시트 선택 | 조회 버튼 클릭 | division 81 | 표시 컬럼 22개, BASIC_NICK_NAME 표시, 측정 메타 6행 | 1ST_CUTOFF_LINE_ELTR, SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ELTR |
| TC-SCP0106-028 | 그리드 | 2ND_CUTOFF_LINE_ASSEMBLY 시트 선택 | 조회 버튼 클릭 | division 81 | 표시 컬럼 21개, SCP_PRDN_PLAN_REF_ST_YM, SCP_PRDN_PLAN_REF_END_YM 숨김, 측정 메타 6행 | 2ND_CUTOFF_LINE_ASSEMBLY, SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ASSEMBLY |
| TC-SCP0106-029 | 그리드 | 2ND_CUTOFF_LINE_ELTR 시트 선택 | 조회 버튼 클릭 | division 81 | 표시 컬럼 22개, NICK_NAME 헤더 "Model", 측정 메타 6행 | 2ND_CUTOFF_LINE_ELTR, SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ELTR |
| TC-SCP0106-030 | 그리드 | CURRENT_ASSEMBLY 조회 완료 | 헤더 병합 확인 | 없음 | 헤더 3행, MEASURE_GROUP, MEASURE_GROUP_NAME 이 "Level 1" 로 병합, MEASURE, MEASURE_NAME 이 "Level 2" 로 병합 | MergeKeyColumns:1820, CURRENT_ASSEMBLY |
| TC-SCP0106-031 | 그리드 | CURRENT_ELTR 조회 완료 | EditButton 클릭 → 다시 클릭 | 편집 → 조회 모드 | 날짜 컬럼, PFRSLT_QTY, BASE_QTY 폭 140 → 80 | EditButton:2555, CURRENT_ELTR |
| TC-SCP0106-032 | 그리드 | 1ST_CUTOFF_LINE_ASSEMBLY 조회 완료 | 편집 모드에서 잠금 셀 입력 시도 | 기준월 밖 날짜 셀 | 잠금 셀 입력 불가. 잠금 범위는 AS-IS 실측과 같음 | SetLockColumnsAll, 1ST_CUTOFF_LINE_ASSEMBLY |
| TC-SCP0106-033 | 그리드 | CURRENT_ASSEMBLY 조회 완료 | 컬럼 Resizable 확인 | 없음 | _ASSIGN_PRIORITY 포함 컬럼 false, M_01, Y_ 시작 컬럼 true | RefreshColumnsVisible:1899, 1922, CURRENT_ASSEMBLY |
| TC-SCP0106-034 | 조회 | 데이터 없는 조건 | 조회 버튼 클릭 | 데이터 없는 Plan Month | 그리드 0행. 오류 없음. 안내 메시지 원문 확인 필요 | FindButton, SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY |
| TC-SCP0106-035 | 조회 | SP 오류 유발 조건 | 조회 버튼 클릭 | DB 연결 끊김 | 오류 메시지 표시, 그리드 이전 값 유지 여부 AS-IS 실측과 같음 | FindButton, SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ELTR |
| TC-SCP0106-036 | 저장 | ASSEMBLY 모델 저장 대상 시트 조회 (시트 확인 필요) | 편집 모드 → 측정값 수정 → 저장 버튼 | 날짜 셀 1개 값 변경 | SCP_MST_CAPA_LOSS_PLAN_MDL 에 MERGE, SCM_SYS_LOG_BATCH 1행 추가, result_code, result_cnt 반환 | SaveButton, SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY\|SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ELTR, SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY |
| TC-SCP0106-037 | 저장 | ELTR 모델 저장 대상 시트 조회 | 편집 모드 → 측정값 수정 → 저장 버튼 | 날짜 셀 1개 값 변경 | SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL 에 MERGE, result_code, result_cnt 반환 | SaveButton, SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ELTR |
| TC-SCP0106-038 | 저장 | ASSEMBLY 라인 시트 조회 (1ST_CUTOFF_LINE_ASSEMBLY 또는 2ND_CUTOFF_LINE_ASSEMBLY, 확인 필요) | 편집 모드 → 측정값 수정 → 저장 버튼 | 날짜 셀 1개 값 변경 | SCP_MST_CAPA_LOSS_PLAN_LN, SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF 에 MERGE, SCM_SYS_LOG_BATCH 1행 추가 | SaveButton, SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY\|SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ELTR, SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY |
| TC-SCP0106-039 | 저장 | ELTR 라인 시트 조회 | 편집 모드 → 측정값 수정 → 저장 버튼 | 날짜 셀 1개 값 변경 | SCP_MST_CAPA_ELTR_LOSS_PLAN_LN, SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_CUTF 에 MERGE | SaveButton, SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ELTR |
| TC-SCP0106-040 | 저장 | TC-SCP0106-036 저장 완료 | 저장 뒤 그리드 값 확인 | 없음 | 조회 SP 호출 뒤 수정값 표시함. 호출 순서 확인 필요 | SaveButton, SetQueryInfoGet:3037, SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY |
| TC-SCP0106-041 | 저장 | 편집 모드, 값 수정됨 | 저장 중 SP 오류 유발 | 잘못된 날짜 컬럼 문자열 | result_code 오류값 반환, 오류 메시지 표시. 메시지 원문 확인 필요 | SaveButton, AfterSaveData, SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY |
| TC-SCP0106-042 | 저장 | 조회 완료, 수정 없음 | 저장 버튼 클릭 | 없음 | AS-IS 실측과 같은 동작. SP 호출 여부 확인 필요 | SaveButton, SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY |
| TC-SCP0106-043 | 권한 | 조회 권한만 있는 그룹 사용자 (TB_FX_GroupMenuAuth 5행 중) | 화면 열기 → 저장 버튼 상태 확인 | 없음 | 저장 버튼 비활성. 그룹별 값 확인 필요 | SaveButton, FindButton, SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY |
| TC-SCP0106-044 | division | 화면 열림 | cboDivision 을 14종으로 바꿔 가며 CURRENT_ASSEMBLY 조회 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | division 14종 표시 컬럼 26개로 같음 | cboDivision_SelectedIndexChanged, CURRENT_ASSEMBLY, SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY |
| TC-SCP0106-045 | division | 화면 열림 | cboDivision 을 14종으로 바꿔 가며 2ND_CUTOFF_LINE_ELTR 조회 | division 14종 | division 14종 표시 컬럼 22개로 같음 | cboDivision_SelectedIndexChanged, 2ND_CUTOFF_LINE_ELTR, SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ELTR |
| TC-SCP0106-046 | division | 화면 열림 | rgrpDivisionType ASSEMBLY → ELTR 변경 후 txtItem 라벨 확인 | ASSEMBLY, ELTR | txtItem 라벨 ScpCapa.ItemNames.NICK_NAME ↔ ItemNames.MODEL 전환 | rgrpDivisionType_SelectedIndexChanged, SetVisibleElectrodeType:3460, 3464 |

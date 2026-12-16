# SCP0107 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0107-001 | 초기화 | 메뉴 권한 있음 | SCP0107 화면 연다 | 없음 | Form_Load 실행, SCP0104_GET_SPREAD_TITLE 1회 호출, spdMain 머리글 3행 생성함 | Form_Load, SCP.SCP0104_GET_SPREAD_TITLE, SCP0104_GET_SPREAD_TITLE |
| TC-SCP0107-002 | 초기화 | TC-001 완료 | spdMain 시트 탭 확인 | 없음 | ASSEMBLY, ELTR 시트 탭 생성됨. 탭 순서 확인 필요 | CreateSpread:1190, ASSEMBLY, ELTR |
| TC-SCP0107-003 | 초기화 | TC-001 완료 | txtPlanType 입력 시도 | 임의 문자 | 입력 안 됨(Enabled false) | txtPlanType, props.csv 473 |
| TC-SCP0107-004 | 이벤트 | TC-001 완료 | clbDivision 선택 변경 | Division 81 체크 | clbDivision_SelectedIndexChanged 실행, SCP0104_GET_SPREAD_TITLE 재호출, spdMain 머리글 갱신함 | clbDivision_SelectedIndexChanged, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0107-005 | 이벤트 | TC-001 완료 | cboVersion 값 변경 | Plan Month 목록 2번째 값 | cboVersion_SelectedIndexChanged 실행, 머리글 날짜 컬럼이 바뀐 Plan Month 기준으로 갱신됨 | cboVersion_SelectedIndexChanged, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0107-006 | 이벤트 | TC-001 완료 | cboVersionSeq 값 변경 | Version 목록 2번째 값 | cboVersionSeq_SelectedIndexChanged 실행, spdMain 머리글 갱신함 | cboVersionSeq_SelectedIndexChanged, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0107-007 | 이벤트 | TC-001 완료 | rgrpDivisionType 항목 변경 | 항목 값 확인 필요 | rgrpDivisionType_SelectedIndexChanged 실행, spdMain 머리글 갱신함 | rgrpDivisionType_SelectedIndexChanged, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0107-008 | 이벤트 | TC-001 완료 | btnColumn 클릭 | 없음 | btnColumn_Click 실행, SCP0104_GET_SPREAD_TITLE 재호출함. 팝업 열림 여부 AS-IS 실측 대조 필요 | btnColumn_Click, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0107-009 | 이벤트 | TC-001 완료 | clbSite 선택 변경 | Site 목록 1건 체크 | clbSite_SelectedIndexChanged 실행, 예외 없음. 하위 목록(clbPlant) 갱신 여부 AS-IS 실측 대조 필요 | clbSite_SelectedIndexChanged |
| TC-SCP0107-010 | 이벤트 | TC-009 완료 | clbPlant 선택 변경 | Plant 목록 1건 체크 | clbPlant_SelectedIndexChanged 실행, 예외 없음. 하위 목록(clbFactory) 갱신 여부 AS-IS 실측 대조 필요 | clbPlant_SelectedIndexChanged |
| TC-SCP0107-011 | 이벤트 | TC-010 완료 | clbFactory 선택 변경 | Building 목록 1건 체크 | clbFactory_SelectedIndexChanged 실행, 예외 없음. 하위 목록(clbLine) 갱신 여부 AS-IS 실측 대조 필요 | clbFactory_SelectedIndexChanged |
| TC-SCP0107-012 | 이벤트 | TC-011 완료 | clbLine 선택 변경 | Line 목록 1건 체크 | clbLine_SelectedIndexChanged 실행, 예외 없음. RefreshLine 호출 여부 확인 필요 | clbLine_SelectedIndexChanged, RefreshLine:1041 |
| TC-SCP0107-013 | 이벤트 | TC-001 완료 | clbOperation 선택 변경 | Operation 목록 1건 체크 | clbOperation_SelectedIndexChanged 실행, 예외 없음. 처리 내용 AS-IS 실측 대조 필요 | clbOperation_SelectedIndexChanged |
| TC-SCP0107-014 | 이벤트 | TC-001 완료 | clbElectrodeType 선택 변경 | Line Type 목록 1건 체크 | 머리글 재조회 없음(이벤트 배선 없음). 조회 때 값 전달됨 | clbElectrodeType, getElectrodeType:497 |
| TC-SCP0107-015 | 조회 | ASSEMBLY 시트 선택 | 조회조건 입력 뒤 조회 버튼 클릭 | Division 81, Plan Month, Version 목록 첫 값 | SetQueryInfoGet 이 SCP0107_GET_CAPA_TEEP_ASSEMBLY 호출, ASSEMBLY 시트에 결과 표시함 | FindData, SetQueryInfoGet:1598, SCP.SCP0107_GET_CAPA_TEEP_ASSEMBLY, SCP0107_GET_CAPA_TEEP_ASSEMBLY, ASSEMBLY |
| TC-SCP0107-016 | 조회 | ELTR 시트 선택 | 조회조건 입력 뒤 조회 버튼 클릭 | Division 81, Plan Month, Version 목록 첫 값 | SetQueryInfoGet 이 SCP0107_GET_CAPA_TEEP_ELTR 호출, ELTR 시트에 결과 표시함 | FindData, SetQueryInfoGet:1598, SCP.SCP0107_GET_CAPA_TEEP_ELTR, SCP0107_GET_CAPA_TEEP_ELTR, ELTR |
| TC-SCP0107-017 | 조회 | ASSEMBLY 시트 선택 | 데이터 없는 조건으로 조회 버튼 클릭 | clbLine 에서 CAPA 데이터 없는 Line 1건 | spdMain 데이터 0행, 머리글 유지함. 안내 메시지 원문 확인 필요 | SCP.SCP0107_GET_CAPA_TEEP_ASSEMBLY|SCP.SCP0107_GET_CAPA_TEEP_ELTR |
| TC-SCP0107-018 | 조회 | DB 의 SCP0107_GET_CAPA_TEEP_ELTR 실행 권한 회수 또는 BE 오류 응답 모의 | ELTR 시트에서 조회 버튼 클릭 | Division 81 | 오류 응답 받음, 이전 그리드 데이터 처리와 메시지 원문 확인 필요 | SCP.SCP0107_GET_CAPA_TEEP_ASSEMBLY|SCP.SCP0107_GET_CAPA_TEEP_ELTR |
| TC-SCP0107-019 | 조회 | 머리글 SP 오류 응답 모의 | 화면 연다 | 없음 | SCP0104_GET_SPREAD_TITLE 오류 응답 받음. 날짜 머리글 미생성, 메시지 원문 확인 필요 | Form_Load, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0107-020 | 그리드 | TC-015 완료 | spdMain ASSEMBLY 시트 컬럼 확인 | 없음 | 표시 17(필수 ELTR_LN_TP_CD "Line Type", MEASURE_NAME, OPERATION_NAME 포함), 숨김 8(FACTORY_ID, LINE_ID, PLANT_ID, SITE_ID, SORT_ORDER_NO, SORT_ORDER_NO_GR, VER_ID, VER_SEQ) | ASSEMBLY, SCM_MST_SHEET_COLUMNS |
| TC-SCP0107-021 | 그리드 | TC-016 완료 | spdMain ELTR 시트 컬럼 확인 | 없음 | 표시 16, 숨김 9. ELTR_LN_TP_CD "LineType" 숨김, OPERATION_NAME 표시 | ELTR, SCM_MST_SHEET_COLUMNS |
| TC-SCP0107-022 | 그리드 | TC-015 완료 | 머리글 0~2행 병합 확인 | 없음 | 이웃 컬럼 Label 같으면 가운데 정렬, 높이 20 으로 병합됨 | MergeKeyColumns:1265~1267, ASSEMBLY |
| TC-SCP0107-023 | 그리드 | TC-015 완료 | 날짜 컬럼 위치, 개수 확인 | 없음 | _fixed_column_name 뒤에 날짜 컬럼 붙음. 개수는 SCP0104_GET_SPREAD_TITLE 결과 행 수와 같음 | RefreshSheetHeader:1279, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0107-024 | 그리드 | TC-015 완료 | MEASURE 행 확인 | 없음 | MEASURE 표시 행이 SCM_MST_SHEET_MEASURE ASSEMBLY 28행 기준으로 구성됨 | SCM_MST_SHEET_MEASURE, ASSEMBLY |
| TC-SCP0107-025 | division | ASSEMBLY 시트 선택 | clbDivision 값을 바꿔 가며 조회 14회 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 14회 표시 컬럼 17 같음 | clbDivision_SelectedIndexChanged, ASSEMBLY, grid_rule.csv |
| TC-SCP0107-026 | division | ELTR 시트 선택 | clbDivision 값을 바꿔 가며 조회 14회 | TC-025 와 같은 14종 | 14회 표시 컬럼 16 같음 | clbDivision_SelectedIndexChanged, ELTR, grid_rule.csv |
| TC-SCP0107-027 | 초기화 | 팝업 여는 위치 확인 완료 | SCP0107_CAPAReportPopup 연다 | 없음 | 폼 Text "CAPA Column Setting", 600×400. Form_Load 실행, GetTitleSet 이 SCM0002_GET_TITLESET_POPUP 호출함 | Form_Load, SCM.SCM0002_GET_TITLESET_POPUP, SCM0002_GET_TITLESET_POPUP |
| TC-SCP0107-028 | 저장 | 사용자 SCM_MST_TITLESET_USER 행 없음 | 팝업 연다 | 없음 | SCM_MST_TITLESET_USER 에 기본 타이틀셋 행 INSERT 됨. 행 수 사전 0건, 사후 건수 확인 | SCM.SCM0002_GET_TITLESET_POPUP, SCM0002_SET_DEFAULT_TITLESET_POPUP |
| TC-SCP0107-029 | 그리드 | TC-027 완료 | spdBase 컬럼 확인 | 없음 | COLUMN_LABEL_NAME 폭 200 표시, COLUMN_NAME(헤더 ColumnName) 숨김 | SpdBase, InitSpread:151, 152 |
| TC-SCP0107-030 | 그리드 | TC-027 완료 | spdUser 컬럼 확인 | 없음 | COLUMN_LABEL_NAME 폭 200 표시, COLUMN_NAME(헤더 COLUMN_NAME) 숨김 | SpdUser, InitSpread:158, 159 |
| TC-SCP0107-031 | 그리드 | TC-027 완료 | spdBase 에서 행 선택 뒤 btnRight 클릭 | COLUMN_LABEL_NAME 1행 | spdUser 에 8컬럼 값 기록됨. btnRight 배선 확인 필요 | SetTitleSet:304~311, SpdUser |
| TC-SCP0107-032 | 조회 | TC-027 완료 | 팝업 조회 버튼(usrButtonList1) 클릭 | 없음 | SCP0083_GET_DIO_REPORT_H 호출, SEL_COLUMN 머리글 변경됨. 결과 반영 시트 확인 필요 | FindData:445, SCP.SCP0083_GET_DIO_REPORT_H, SCP0083_GET_DIO_REPORT_H |
| TC-SCP0107-033 | 조회 | SCP0083_GET_DIO_REPORT_H 오류 응답 모의 | 팝업 조회 버튼(usrButtonList1) 클릭 | 없음 | 오류 응답 받음. 메시지 원문 확인 필요 | SCP.SCP0083_GET_DIO_REPORT_H |
| TC-SCP0107-034 | 초기화 | SCM0002_GET_TITLESET_POPUP 빈 결과 모의 | 팝업 연다 | 없음 | spdBase, spdUser 데이터 0행. 메시지 원문 확인 필요 | SCM.SCM0002_GET_TITLESET_POPUP, SpdBase, SpdUser |
| TC-SCP0107-035 | 초기화 | TC-001 완료 | dtYesOrNo 값 로드 여부 확인 | 없음 | 화면 진입점에서 호출 경로 없음. 사용처 확인 필요 | biz:CommonData.YesOrNo, <field:dtYesOrNo>:70 |
| TC-SCP0107-036 | 권한 | 권한 그룹 2종 계정 준비 | 각 계정으로 SCP0107 연다 | TB_FX_GroupMenuAuth 5행 그룹 | 그룹별 화면 열림, 버튼 표시가 TB_FX_GroupMenuAuth 값과 같음. 행 값 확인 필요 | TB_FX_GroupMenuAuth, SetVisibleSheetColumns:1459 |

- 메인 조회 엔드포인트 원문: SCP.SCP0107_GET_CAPA_TEEP_ASSEMBLY|SCP.SCP0107_GET_CAPA_TEEP_ELTR (TC-015, 016, 017, 018)
- 주석 처리 호출 0건, 테스트 케이스 없음

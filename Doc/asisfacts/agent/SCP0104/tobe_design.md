# SCP0104 TO-BE 설계 입력

## 1. 조회조건 (SCP0104_CAPA_Line_Assign 기준)

| 컨트롤 | 라벨 원문 | 유형 | 변경 이벤트 | 비고 |
|---|---|---|---|---|
| cboDivision | 확인 필요 | 단일 선택 | cboDivision_SelectedIndexChanged → SCP.SCP0104_GET_SPREAD_TITLE | Grid 헤더 다시 만듦 |
| cboVersion | 확인 필요 | 단일 선택 | cboVersion_SelectedIndexChanged → SCP.SCP0104_GET_SPREAD_TITLE | 콤보 데이터 출처 확인 필요 |
| cboVersionSeq | 확인 필요 | 단일 선택 | cboVersionSeq_SelectedIndexChanged → SCP.SCP0104_GET_SPREAD_TITLE | 콤보 데이터 출처 확인 필요 |
| txtPlanType | 확인 필요 | 표시 전용 | 없음 | Enabled false |
| clbSite | 확인 필요 | 다중 선택 | clbSite_SelectedIndexChanged | 하위 목록 갱신 여부 확인 필요 |
| clbPlant | 확인 필요 | 다중 선택 | clbPlant_SelectedIndexChanged | |
| clbFactory | 확인 필요 | 다중 선택 | clbFactory_SelectedIndexChanged | Grid 라벨은 Building |
| clbLine | 확인 필요 | 다중 선택 | clbLine_SelectedIndexChanged | RefreshLine 이 CODE, SEQ1, SEQ2 사용 |
| clbOperation | 확인 필요 | 다중 선택 | clbOperation_SelectedIndexChanged | |
| clbElectrodeType | 확인 필요 | 다중 선택 | 등록 행 없음 | |
| txtItem, btnItemId | Basic Nickname | 입력 + 팝업 | btnItem_Click | ShowItem:5860 |
| cboValid | Valid | 단일 선택 | 없음 | biz:CommonData.YesOrNo |
| rgrpDivisionType | 확인 필요 | 라디오 | rgrpDivisionType_SelectedIndexChanged → SCP.SCP0104_GET_SPREAD_TITLE | ASSEMBLY, ELTR 시트 전환 연결 확인 필요 |

SCP0104_CAPA_Line 조회조건은 Division, Site, Plant, Building, Line, rgrpDivisionType(Enabled false) 임.

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | API 후보 (SP) | 구분 |
|---|---|---|---|
| 화면 열기 | Form_Load → InitControls → RefreshValid | 공통코드 YesOrNo | 조회 |
| 화면 열기, 조회조건 변경, btnColumn 클릭 | RefreshSheetHeaderAssign → GetSpdTitleAssign | SCP0104_GET_SPREAD_TITLE | 조회 (헤더) |
| 조회, tabAssign | FindButton → _FindDataAssign | SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY 또는 SCP0104_GET_CAPA_LINE_ASSIGN_ELTR | 조회 |
| 조회, tabSOP | FindButton → _FindDataSOP | SCP0104_GET_CAPA_LINE_SOP_ASSEMBLY 또는 SCP0104_GET_CAPA_LINE_SOP_ELTR | 조회 |
| 저장, tabAssign | SaveButton → SaveDataAssign | SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY 또는 SCP0104_SAVE_CAPA_LINE_ASSIGN_ELTR, 저장 뒤 ASSIGN 재조회 | 저장 |
| 저장, tabSOP | SaveButton → SaveDataSOP | SCP0104_SAVE_CAPA_LINE_SOP_ASSEMBLY 또는 SCP0104_SAVE_CAPA_LINE_SOP_ELTR, 저장 뒤 SOP 재조회 | 저장 |
| Grid 셀 변경 | spdAssign_Change, _defaultDataModel_Changed → CheckDummyName | SCP0104_CHECK_NAME_ON_DUMMY_CODE | 검증 + MERGE |
| Grid 더블클릭 | spdAssign_CellDoubleClick | 호출 SP 추출 0건 | 확인 필요 |
| Grid 콤보 선택 | spdAssign_ComboSelChange | 호출 SP 추출 0건 | 확인 필요 |
| btnSopNew 클릭 | btnSopNew_Click | 호출 SP 추출 0건 | 확인 필요 |
| 버전 추가 | SetQueryInfoAddNewVersion (진입점 미연결) | SCP0104_ADD_CAPA_NEW_VERSION | 구현 여부 결정 필요 |
| CAPA Line Search 조회 | SCP0104_CAPA_Line FindButton, btnButtonList | SCP.SCP0104_GET_CAPA_LINE_{?_division_type_name} | 조회 |
| Model 조회 | SCP0104_CAPA_Line_Assign_Model FindButton, btnButtonList | SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY 또는 SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR | 조회 |

- 주석 처리됨 저장 호출 2건(4713, 4830)은 현행 기능에서 제외함.
- SetQueryInfoTestIF(XIF_DW.DW0105_GET_RESULT)는 진입점 미연결, DB에 SP 없음으로 제외 후보임.

## 3. division별 Grid 변형

- division 14개에서 7개 시트 표시 컬럼 수 같음. ASSEMBLY 20, ELTR 21, LINE 14, SOP_ASSEMBLY 20, SOP_ELTR 20, SOP_MODEL_ASSEMBLY 17, SOP_MODEL_ELTR 17.
- 변형 기준은 division 값이 아닌 ASSEMBLY, ELTR 구분임. ELTR 쪽에만 LANE_QTY 필수, EQUIPMENT_ID, EQUIPMENT_NAME 숨김이 있음. ASSEMBLY 쪽에만 OPERATION_NAME, ELTR_LN_TP_CD 가 필수임.
- 편집 모드(IsEditModes[DIC_GET_CAPA_LINE_ASSIGN]) 여부로 DIVISION_ID, LINE_NAME, PLANT_NAME, FACTORY_NAME, OPERATION_NAME 폭이 0 ↔ 40~140 으로 바뀜.
- ASSEMBLY, ELTR 는 헤더 3행에 SP 생성 날짜 컬럼이 붙음. 날짜 컬럼 수는 SCP0104_GET_SPREAD_TITLE 결과로 정해짐.

## 4. 권한 관련 사실

| 항목 | 사실 |
|---|---|
| TB_FX_GroupMenuAuth | SCP0104 행 5건. C/R/U/D 컬럼 값 미포함, 확인 필요 |
| 조회(R) 진입점 | FindButton, btnButtonList_UsrButtonList_Click_Detected |
| 저장(C/U) 진입점 | SaveButton |
| 삭제(D) 진입점 | 추출 0건 |
| 기타 버튼 | btnSopNew, btnItemId, btnColumn, btnAddVersion. 버튼 권한 연결 확인 필요 |
| 저장 전 상태 확인 | GetCurrVersionProgessStatus 가 PROG_STAT 를 읽음. 저장 차단 조건 여부 확인 필요 |

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | 라벨 원문 미수록 컨트롤 17건 (props.csv 잘림) |
| 2 | _sheet_name, _division_type_name 값 결정 위치와 rgrpDivisionType 항목 값 |
| 3 | SCP0104_CAPA_Line, SCP0104_CAPA_Line_Assign_Model 을 여는 위치. 팝업인지 별도 메뉴인지 |
| 4 | btnAddVersion, SCP0104_ADD_CAPA_NEW_VERSION 구현 여부 |
| 5 | SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY, SCP0104_SAVE_CAPA_LINE_ASSIGN_ELTR 최종 쓰기 테이블 |
| 6 | SCP0104_CHECK_NAME_ON_DUMMY_CODE 셀 변경 시 MERGE 동작을 TO-BE 에서 유지할지 |
| 7 | cboVersion, cboVersionSeq, txtPlanType, PROG_STAT 데이터 출처 SP |
| 8 | SetVisibleSheetColumn 컬럼 목록 원문 (Assign:4378, 4404, 4450) |
| 9 | SCM_MST_SHEET_COLUMNS_SCP0104_valid_N 4행, TB_FX_SearchCondition 10행 내용 |

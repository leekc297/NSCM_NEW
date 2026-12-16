# SCP0002 Line Master 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0002-001 | 초기화 | 로그인, SCP0002 메뉴 권한 있음 | SCP0002 화면 열기 | 없음 | cboValid 에 YesOrNo 목록 표시함. spdMain 활성 탭 Plant 임 | Form_Load, InitControls:146, `biz:CommonData.YesOrNo`, Plant |
| TC-SCP0002-002 | 초기화 | TC-001 상태 | 화면 열기 뒤 clbOperation 목록 확인 | 없음 | LocationGroupByCapa 공통코드 호출 1회 발생함. 반영 컨트롤은 AS-IS 실측값과 같음 | Form_Load, `biz:CommonData.CommonDataList`, UP_FX_GetCommonDataList |
| TC-SCP0002-003 | 그리드 | TC-001 상태 | spdMain 탭 목록 확인 | 없음 | 탭 2개 Plant, Packer 표시함. Line Master 탭 없음 | Line Master, Plant, Packer, CreateSpread:255, 258 |
| TC-SCP0002-004 | 이벤트 | TC-001 상태 | cboDivision 값 변경 | Division 81 → 82 | CommonDataList 재호출함. clbPlantSite, clbBuilding, clbOperation 목록 변경 결과가 AS-IS 실측값과 같음 | ClbDivision_SelectedIndexChanged, `biz:CommonData.CommonDataList` |
| TC-SCP0002-005 | 이벤트 | cboDivision 선택됨 | clbPlantSite 항목 체크 변경 | Plant Site 1건 체크 | CommonDataList 재호출함. 목록 변경 결과가 AS-IS 실측값과 같음 | ClbPlantSite_SelectedIndexChanged, `biz:CommonData.CommonDataList` |
| TC-SCP0002-006 | 이벤트 | clbPlantSite 체크됨 | clbBuilding 항목 체크 변경 | Building 1건 체크 | CommonDataList 재호출함. clbOperation 목록이 AS-IS 실측값과 같음 | ClbBuilding_SelectedIndexChanged, `biz:CommonData.CommonDataList` |
| TC-SCP0002-007 | 이벤트 | clbBuilding 체크됨 | clbOperation 항목 체크 변경 | Operation 1건 체크 | 엔드포인트 호출 0건. clbLine 목록 변화가 AS-IS 실측값과 같음 (처리 내용 확인 필요) | ClbOperation_SelectedIndexChanged |
| TC-SCP0002-008 | 이벤트 | Plant 탭 활성 | spdMain 에서 Packer 탭 선택 | 없음 | Packer 시트 활성. CommonDataList 재호출함. 조회 조건 목록이 CODE, NAME 기준으로 바뀜 | SpdMain_ActiveSheetChanged:322~323, SetChangedControl_Osp:245~246, `biz:CommonData.CommonDataList`, Packer |
| TC-SCP0002-009 | 이벤트 | Packer 탭 활성 | spdMain 에서 Plant 탭 선택 | 없음 | Plant 시트 활성. CommonDataList 재호출함 | SpdMain_ActiveSheetChanged:312~313, `biz:CommonData.CommonDataList`, Plant |
| TC-SCP0002-010 | 이벤트 | Packer 탭 행 추가됨 | 새 행 SCM_SITE_ID 콤보에서 값 선택 | Plant Site Code 1건 | 선택 뒤 셀 값 변화가 AS-IS 실측값과 같음 (처리 내용 확인 필요) | SpdMain_ComboSelChange, Packer |
| TC-SCP0002-011 | 이벤트 | Packer 탭 조회됨 | 엑셀 2행 복사 뒤 spdMain 에 붙여넣기 | 2행 8컬럼 | 붙여넣기 뒤 행 상태, 셀 값이 AS-IS 실측값과 같음 (처리 내용 확인 필요) | SpdMain_ClipboardPasted, Packer |
| TC-SCP0002-012 | 조회 | Plant 탭 활성, 조회 조건 선택됨 | FindButton 클릭 | Division 81, Valid Y | Plant 시트에 결과 표시함. 행 수가 SP 실행 결과와 같음 | FindButton, FindData_Plant:468, `SCP.SCP0002_GET_LINE_MASTER`, SCP0002_GET_LINE_MASTER, Plant |
| TC-SCP0002-013 | 조회 | Packer 탭 활성, 조회 조건 선택됨 | FindButton 클릭 | Division 81, Valid Y | Packer 시트에 결과 표시함. 행 수가 SP 실행 결과와 같음 | FindButton, Find_Packer:544, `SCP.SCP0002_GET_LINE_MASTER_OSP`, SCP0002_GET_LINE_MASTER_OSP, Packer |
| TC-SCP0002-014 | 조회 | Plant 탭 활성 | 데이터 없는 조건으로 FindButton 클릭 | clbLine 에 없는 Line 조합 | Plant 시트 0행 표시함. 오류 없음. 안내 메시지 원문 확인 필요 | `SCP.SCP0002_GET_LINE_MASTER`, Plant |
| TC-SCP0002-015 | 조회 | Packer 탭 활성, SP 오류 유발 환경 | FindButton 클릭 | SP 권한 제거 또는 SP 오류 응답 | 오류 메시지 표시함. 기존 그리드 상태 유지 여부가 AS-IS 실측값과 같음 | `SCP.SCP0002_GET_LINE_MASTER_OSP`, Packer |
| TC-SCP0002-016 | 그리드 | TC-012 조회됨 | Plant 시트 컬럼 표시 확인 | 없음 | 표시 12개 DIVISION_ID, SCM_SITE_ID, SITE_DESCRIPTION, FACTORY_ID, FACTORY_NAME, OPERATION_ID, OPERATION_NAME, LINE_ID, LINE_NAME, LINE_SETUP_GROUP_ID, ELECTRODE_TYPE, ACTIVE_FLAG. 숨김 5개 COMPANY_ID, PLANT_ID, SITE_ID, LOCATION_CODE, LOCATION_DESCRIPTION | Plant, SetSheetHeaderColumn:287, SCM_MST_SHEET_COLUMNS |
| TC-SCP0002-017 | 그리드 | TC-013 조회됨 | Packer 시트 컬럼 표시 확인 | 없음 | 표시 8개 DIVISION_ID, SCM_SITE_ID, SITE_DESCRIPTION, LINE_ID, LINE_NAME, RACK_YN, SCS_PROD_AMEND, VALID_YN. 숨김 OPERATION_ID 1개 | Packer, SetSheetHeaderColumn:287, SCM_MST_SHEET_COLUMNS |
| TC-SCP0002-018 | 그리드 | Packer 탭 활성, 시트 잠금 아님 | 행 추가 실행 | 없음 | 새 행 추가함. SCM_SITE_ID 셀이 콤보이고 목록은 CODE, NAME 임 | Insert_Row:598~607, Packer |
| TC-SCP0002-019 | 그리드 | Packer 탭 활성, 시트 잠금 상태 | 행 추가 실행 | 없음 | 행 추가 안 함 | Insert_Row:607, Packer |
| TC-SCP0002-020 | 저장 | TC-013 조회됨 | Packer 기존 행 RACK_YN 수정 뒤 SaveButton 클릭 | RACK_YN Y → N | SCM_MST_LINE_OSP UPDATE, SCM_MST_LINE_OSP_H INSERT, SCM_SYS_LOG_BATCH INSERT 발생함. 저장 뒤 재조회 결과에 N 표시함 | SaveButton, Save_Data:674, `SCP.SCP0002_SAVE_LINE_MASTER_OSP`, SCP0002_SAVE_LINE_MASTER_OSP, `SCP.SCP0002_GET_LINE_MASTER_OSP`, Packer |
| TC-SCP0002-021 | 저장 | TC-018 새 행 있음 | 새 행 필수 컬럼 입력 뒤 SaveButton 클릭 | SCM_SITE_ID 콤보 선택, LINE_ID, LINE_NAME, RACK_YN, VALID_YN 입력 | SCM_MST_LINE_OSP INSERT 1건 발생함. 재조회 결과에 새 행 표시함 | `SCP.SCP0002_SAVE_LINE_MASTER_OSP`, SCP0002_SAVE_LINE_MASTER_OSP, Packer |
| TC-SCP0002-022 | 저장 | Packer 탭 수정 행 있음, SP 오류 유발 환경 | SaveButton 클릭 | 중복 키 또는 SP 오류 응답 | 오류 메시지 표시함. SCM_MST_LINE_OSP 변경 0건. 메시지 원문 확인 필요 | `SCP.SCP0002_SAVE_LINE_MASTER_OSP`, SCP0002_SAVE_LINE_MASTER_OSP |
| TC-SCP0002-023 | 저장 | Plant 탭 조회됨 | Plant 셀 수정 시도 뒤 SaveButton 클릭 | ELECTRODE_TYPE 값 변경 | SCM_MST_LINE_SN 변경 0건. 저장 뒤 Find_Data 재조회 결과가 AS-IS 실측값과 같음 (Plant 저장 경로 확인 필요) | SaveButton, `SCP.SCP0002_SAVE_LINE_MASTER_OSP`, `SCP.SCP0002_GET_LINE_MASTER`, SCP0002_GET_LINE_MASTER, Plant |
| TC-SCP0002-024 | 이벤트 | Packer 탭 활성 (ActiveSheetIndex 1) | EditButton 클릭 | 없음 | GetSheetInfo 호출함. 이후 화면 변화가 AS-IS 실측값과 같음 (처리 내용 확인 필요) | EditButton:376, Packer |
| TC-SCP0002-025 | 권한 | 권한 그룹별 시험 계정 준비 | 그룹별 계정으로 화면 열고 FindButton, SaveButton 상태 확인 | TB_FX_GroupMenuAuth 13행 그룹 | 버튼 활성 상태가 그룹 권한값과 같음 (C/R/U/D 값 확인 필요) | TB_FX_GroupMenuAuth, FindButton, SaveButton |
| TC-SCP0002-026 | division | division 14개 시험 계정 준비 | division 별로 Plant, Packer 탭 조회 뒤 표시 컬럼 수 확인 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 14개 division 표시 컬럼 Plant 12, Packer 8 동일함 | Plant, Packer, grid_effective.csv |

<br>

| 근거 항목 | TC-ID |
|---|---|
| Form_Load | 001, 002 |
| ClbDivision_SelectedIndexChanged | 004 |
| ClbPlantSite_SelectedIndexChanged | 005 |
| ClbBuilding_SelectedIndexChanged | 006 |
| ClbOperation_SelectedIndexChanged | 007 |
| SpdMain_ActiveSheetChanged | 008, 009 |
| SpdMain_ComboSelChange | 010 |
| SpdMain_ClipboardPasted | 011 |
| `biz:CommonData.YesOrNo` | 001 |
| `biz:CommonData.CommonDataList` | 002, 004, 005, 006, 008, 009 |
| `SCP.SCP0002_GET_LINE_MASTER` | 012, 014, 023 |
| `SCP.SCP0002_GET_LINE_MASTER_OSP` | 013, 015, 020 |
| `SCP.SCP0002_SAVE_LINE_MASTER_OSP` | 020, 021, 022, 023 |
| Line Master | 003 |
| Plant | 001, 003, 009, 012, 014, 016, 023, 026 |
| Packer | 003, 008, 010, 011, 013, 015, 017~022, 024, 026 |

주석 처리 호출 0건이라 해당 테스트 케이스 없음.

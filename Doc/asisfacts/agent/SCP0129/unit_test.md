# SCP0129 Demand Exception 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0129-001 | 초기화 | 메뉴 권한 있음 | SCP0129 화면 열기 | 없음 | cboValid 에 YesOrNo 코드 목록 표시함 | Form_Load, InitControls:174, `biz:CommonData.YesOrNo` |
| TC-SCP0129-002 | 초기화 | 화면 열림 | pnlCondition, spdMain 높이 확인 | 없음 | pnlCondition 75 (11.6%), spdMain 574 (88.4%) 배치됨. usrLayoutControl2 에 조회조건 8개 표시함 | Form_Load, props.csv:512, :515, :135 |
| TC-SCP0129-003 | 그리드 | 화면 열림 | spdMain 시트 이름, 컬럼 헤더 확인 | 없음 | 시트 Demand Exception 1개. 표시 컬럼 15개, MODEL_TYPE_CD (Type) 숨김. 헤더 원문은 화면설계서 §4-2 와 같음 | Demand Exception, InitSpread:321 SetSheetHeaderColumnSCP |
| TC-SCP0129-004 | division | 사용자 division 바꿔 접속 가능 | division 14개 각각 화면 열기 → spdMain 컬럼 수 확인 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 14개 division 표시 컬럼 15개로 같음 | Demand Exception, grid_effective.csv |
| TC-SCP0129-005 | 조회 | SCP_OPMZ_DEMAND_EXCEPTION 에 대상 행 있음 | cboDivision 선택, dCalendar 기간 입력 → 조회 | Division 1건, Period From~To | Demand Exception 시트에 결과 행 표시함 | FindData_Main:440, `SCP.SCP0129_GET_DEMAND_EXCEPTION`, SCP0129_GET_DEMAND_EXCEPTION |
| TC-SCP0129-006 | 조회 | 조건에 맞는 행 0건 | cboDivision, dCalendar 입력 → 조회 | 행 없는 기간 | 그리드 0행 표시함. 안내 메시지 원문 확인 필요 | `SCP.SCP0129_GET_DEMAND_EXCEPTION`, SCP0129_GET_DEMAND_EXCEPTION |
| TC-SCP0129-007 | 조회 | SP 오류 상황 준비 | 조회 | 오류 유발 조건 | 오류 메시지 표시함. 메시지 원문, 그리드 유지 여부 확인 필요 | `SCP.SCP0129_GET_DEMAND_EXCEPTION`, SCP0129_GET_DEMAND_EXCEPTION |
| TC-SCP0129-008 | 조회 | 화면 열림 | cboDivision 빈값 → 조회 | Division 없음 | 필수 검증 동작 확인 필요 (라벨 "Division*") | FindData_Main, `SCP.SCP0129_GET_DEMAND_EXCEPTION` |
| TC-SCP0129-009 | 조회 | 화면 열림 | clbPlanGroup, clbSite 2건씩 체크 → 조회 | Plan Group 2건, SCM Site 2건 | 체크한 CODE 로 조회함. 결과 OPMZ_PLAN_GR_ID, SCM_SITE_ID 가 체크 값 안에 있음 | FindData_Main:415, :417, :424, `SCP.SCP0129_GET_DEMAND_EXCEPTION` |
| TC-SCP0129-010 | 조회 | 화면 열림 | cboValid 값 선택 → 조회 | Valid 1건 | VALID_YN 조건 반영 여부 확인 필요 | `biz:CommonData.YesOrNo`, `SCP.SCP0129_GET_DEMAND_EXCEPTION` |
| TC-SCP0129-011 | 저장 | 조회 완료 | 새 행 추가 → '*' 컬럼 7개 입력 → 저장 | 새 행 1건 | SCP_OPMZ_DEMAND_EXCEPTION INSERT 1건, SCM_SYS_LOG_BATCH INSERT, 그리드 재조회함 | SaveData:759, `SCP.SCP0129_SAVE_DEMAND_EXCEPTION`, SCP0129_SAVE_DEMAND_EXCEPTION, Insert_Row:518 |
| TC-SCP0129-012 | 저장 | 조회 행 있음 | 행 1건 STOCK_EXCEPTION, VALUE_DESCRIPTION 수정 → 저장 | 수정 1건 | SCP_OPMZ_DEMAND_EXCEPTION UPDATE 1건, LAST_UPDATED_BY, LAST_UPDATE_DATE 갱신 여부 확인 필요 | `SCP.SCP0129_SAVE_DEMAND_EXCEPTION`, SCP0129_SAVE_DEMAND_EXCEPTION |
| TC-SCP0129-013 | 저장 | 조회 행 있음 | 행 1건 삭제 표시 → 저장 | 삭제 1건 | SCP_OPMZ_DEMAND_EXCEPTION DELETE 1건. 삭제 진입 방법 확인 필요 | `SCP.SCP0129_SAVE_DEMAND_EXCEPTION`, SCP0129_SAVE_DEMAND_EXCEPTION |
| TC-SCP0129-014 | 저장 | 저장할 행 있음 | 저장 | 변경 1건 | GetSearchInfo 가 검색 정보 조회함. FindData_Main 이 재조회함. 호출 순서 확인 필요 | GetSearchInfo:206, `SCP.SCP0128_GET_SEARCH_INFO`, SCP0128_GET_SEARCH_INFO, `SCP.SCP0129_GET_DEMAND_EXCEPTION` |
| TC-SCP0129-015 | 저장 | 그리드 변경 0건 | 저장 | 없음 | SP 호출 여부, 안내 메시지 확인 필요 | SaveData, `SCP.SCP0129_SAVE_DEMAND_EXCEPTION` |
| TC-SCP0129-016 | 저장 | '*' 컬럼 1개 빈 새 행 | 저장 | ITEM_ID 빈값 | 필수 검증 동작, 메시지 원문 확인 필요 | `SCP.SCP0129_SAVE_DEMAND_EXCEPTION`, Demand Exception |
| TC-SCP0129-017 | 저장 | SP 오류 상황 준비 | 저장 | 오류 유발 행 | 오류 메시지 표시함. 반영 0건. 메시지 원문 확인 필요 | `SCP.SCP0129_SAVE_DEMAND_EXCEPTION`, SCP0129_SAVE_DEMAND_EXCEPTION |
| TC-SCP0129-018 | 이벤트 | 화면 열림 | cboDivision 값 바꿈 | Division 1건 → 다른 1건 | clbPlanGroup, clbSite, cboStage 목록 갱신 여부 확인 필요 | ClbDivision_SelectedIndexChanged, RefreshPlanGroupByDivision:256 |
| TC-SCP0129-019 | 이벤트 | 화면 열림 | btnItemId 클릭 → 팝업에서 Model 선택 | Model 1건 | txtItemId 에 선택 itemId 표시함. 팝업 화면ID 확인 필요 | btnItemId_Click:1061 |
| TC-SCP0129-020 | 그리드 | 조회 완료, dtPlanGroup 로드됨 | spdMain OPMZ_PLAN_GR_ID 셀에 Plan Group 이름 붙여넣기 | dtPlanGroup.NAME 일치 값 | 셀 값이 해당 CODE 로 바뀜 | SpdMain_ClipboardPasted:1077, Demand Exception |
| TC-SCP0129-021 | 그리드 | 조회 완료 | spdMain OPMZ_PLAN_GR_ID 셀에 없는 이름 붙여넣기 | dtPlanGroup 에 없는 문자열 | 처리 결과 확인 필요 | SpdMain_ClipboardPasted:1077 |
| TC-SCP0129-022 | 그리드 | 조회 결과 화면 높이 초과 | spdMain 세로 스크롤 | 없음 | 처리 내용 확인 필요 | SpdMain_TopChange |
| TC-SCP0129-023 | 그리드 | 조회 완료 | spdMain 셀 1개 클릭 | 없음 | 처리 내용 확인 필요 | spdMain_CellClick |
| TC-SCP0129-024 | 그리드 | 조회 완료 | spdMain 셀 1개 더블클릭 | 없음 | 처리 내용 확인 필요 | SpdMain_CellDoubleClick |
| TC-SCP0129-025 | 이벤트 | 조회 완료 | EditButton 클릭 | 없음 | spdMain 시트 정보 다시 읽음 (GetSheetInfo). API 호출 없음 | EditButton:379, Demand Exception |
| TC-SCP0129-026 | 권한 | TB_FX_GroupMenuAuth 3행 그룹별 계정 | 그룹별 계정으로 조회, 저장 | 그룹 3개 | 그룹 권한 값대로 조회, 저장 가능 여부 갈림. 권한 값 확인 필요 | TB_FX_GroupMenuAuth, `SCP.SCP0129_GET_DEMAND_EXCEPTION`, `SCP.SCP0129_SAVE_DEMAND_EXCEPTION` |

주석 처리 호출 0건이라 해당 테스트 케이스 없음.

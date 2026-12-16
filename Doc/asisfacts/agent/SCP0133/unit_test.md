# SCP0133 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0133-001 | 초기화 | 로그인, SCP0133 메뉴 권한 있음 | 화면 열기 | 없음 | YesOrNo 공통코드 조회 1회 실행됨. btnItemId 숨김 상태임 | Form_Load, biz:CommonData.YesOrNo, InitControls:184, 228 |
| TC-SCP0133-002 | 초기화 | TC-001 완료 | spdMain 시트 탭 확인 | 없음 | 탭 2개(Warehouse Capacity, Warehouse Item Mapping) 표시. Warehouse Capacity 활성 상태임 | Warehouse Capacity, Warehouse Item Mapping, InitSpread:462 |
| TC-SCP0133-003 | 이벤트 | 화면 열림 | cboDivision 값 변경 | Division 81 | ClbDivision_SelectedIndexChanged 호출됨. clbPlanGroup, clbSite, cboStage, clbWarehouse 갱신 결과 AS-IS 실행값과 대조함 | ClbDivision_SelectedIndexChanged |
| TC-SCP0133-004 | 이벤트 | cboDivision 선택됨 | clbPlanGroup 체크 변경 | Plan Group 1건 | CboPlanGroup_SelectedIndexChanged 호출됨. clbSite 갱신 결과 AS-IS 실행값과 대조함 | CboPlanGroup_SelectedIndexChanged |
| TC-SCP0133-005 | 조회 | Warehouse Capacity 시트 활성 | cboDivision, dCalendar 입력 → FindButton | Division 81, Period 확인 필요 | 저장 데이터가 시트에 표시됨. 행 수가 SP 직접 실행 결과와 같음 | FindButton, FindData_Main:603, SCP.SCP0133_GET_WAREHOUSE_CAPACITY, SCP0133_GET_WAREHOUSE_CAPACITY, Warehouse Capacity |
| TC-SCP0133-006 | 조회 | Warehouse Item Mapping 시트 활성 | cboDivision, dCalendar, txtItemId 입력 → FindButton | Division 81_UC, Model 1건 | 시트에 결과 표시됨. 행 수가 SP 직접 실행 결과와 같음 | FindButton, FindData_Main:610, SCP.SCP0133_GET_WAREHOUSE_ITEM_MAPPING, SCP0133_GET_WAREHOUSE_ITEM_MAPPING, Warehouse Item Mapping |
| TC-SCP0133-007 | 조회 | Warehouse Capacity 시트 활성 | 데이터 없는 조건 입력 → FindButton | clbWarehouse 에 없는 창고명 조합 | 0행 표시. 오류 없음. 안내 메시지 원문 확인 필요 | SCP.SCP0133_GET_WAREHOUSE_CAPACITY, Warehouse Capacity |
| TC-SCP0133-008 | 조회 | Warehouse Item Mapping 시트 활성 | 데이터 없는 조건 입력 → FindButton | 등록 없는 Model 값 | 0행 표시. 오류 없음 | SCP.SCP0133_GET_WAREHOUSE_ITEM_MAPPING, Warehouse Item Mapping |
| TC-SCP0133-009 | 조회 | 화면 열림 | cboDivision 비우고 FindButton | Division 빈 값 | 조회 실행 안 됨. 필수 입력 메시지 원문 확인 필요 | FindButton, cboDivision 라벨 "Division*" |
| TC-SCP0133-010 | 조회 | 화면 열림 | dCalendar 비우고 FindButton | Period 빈 값 | 조회 실행 안 됨. 필수 입력 메시지 원문 확인 필요 | FindButton, dCalendar 라벨 "Period*" |
| TC-SCP0133-011 | 이벤트 | Warehouse Capacity 시트 활성 | spdMain 에서 Warehouse Item Mapping 탭 클릭 | 없음 | 조회조건 목록 조회 1회 실행됨. btnItemId.Visible 값 기록(1421 false, 1437 true 조건 대조) | SpdMain_ActiveSheetChanged, GetSearchInfo:250, SCP.SCP0133_GET_SEARCH_INFO, SCP0133_GET_SEARCH_INFO |
| TC-SCP0133-012 | 이벤트 | Warehouse Item Mapping 시트 활성 | spdMain 에서 Warehouse Capacity 탭 클릭 | 없음 | spdSub_ActiveSheetChanging 호출 후 SpdMain_ActiveSheetChanged 호출됨. 전환 차단 조건 AS-IS 실행값과 대조함 | spdSub_ActiveSheetChanging, SpdMain_ActiveSheetChanged |
| TC-SCP0133-013 | 이벤트 | btnItemId 표시 상태 | btnItemId 클릭 → 팝업에서 모델 선택 | Model 1건 | txtItemId 에 선택 모델 입력됨 | btnItemId_Click, 1361줄 |
| TC-SCP0133-014 | 저장 | Warehouse Capacity 시트 조회 완료 | 행 1건 추가 → 필수 컬럼 입력 → SaveButton | DIVISION_ID 81, MAX_CAPA 100, FROM_YYYYMMDD, TO_YYYYMMDD 확인 필요 | SCP_OPMZ_WAREHOUSE_CAPACITY 1건 INSERT. SCM_SYS_LOG_BATCH 1건 INSERT. 저장 후 조회조건 목록 재조회됨 | SaveButton, SaveData_WhCapa:878, SCP.SCP0133_SAVE_WAREHOUSE_CAPACITY, SCP0133_SAVE_WAREHOUSE_CAPACITY, SCP.SCP0133_GET_SEARCH_INFO, Warehouse Capacity |
| TC-SCP0133-015 | 저장 | Warehouse Capacity 시트에 기존 행 있음 | MAX_CAPA 수정 → SaveButton, 이어서 행 삭제 → SaveButton | MAX_CAPA 200 | 1차 UPDATE 1건, 2차 DELETE 1건 반영됨. 행 상태 구분 방식 확인 필요 | SCP.SCP0133_SAVE_WAREHOUSE_CAPACITY, Warehouse Capacity |
| TC-SCP0133-016 | 저장 | Warehouse Item Mapping 시트 조회 완료 | 행 1건 추가 → 필수 컬럼 입력 → SaveButton | ITEM_ID 1건, STOR_PER 값 확인 필요 | SCP_OPMZ_WAREHOUSE_ITEM_MAPPING 1건 INSERT. SCM_SYS_LOG_BATCH 1건 INSERT. 저장 후 시트 재조회됨 | SaveButton, SaveData_ItemMapping:1071, SCP.SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING, SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING, SCP.SCP0133_GET_WAREHOUSE_ITEM_MAPPING, Warehouse Item Mapping |
| TC-SCP0133-017 | 저장 | Warehouse Capacity 시트 조회 완료 | MAX_CAPA 빈 값 행 추가 → SaveButton | MAX_CAPA 빈 값 | 저장 실패. SCP_OPMZ_WAREHOUSE_CAPACITY 변경 0건. 오류 메시지 원문 확인 필요 | SCP.SCP0133_SAVE_WAREHOUSE_CAPACITY, Warehouse Capacity 헤더 "Max Capa*" |
| TC-SCP0133-018 | 저장 | Warehouse Item Mapping 시트 조회 완료 | ITEM_ID 빈 값 행 추가 → SaveButton | ITEM_ID 빈 값 | 저장 실패. SCP_OPMZ_WAREHOUSE_ITEM_MAPPING 변경 0건. 오류 메시지 원문 확인 필요 | SCP.SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING, Warehouse Item Mapping 헤더 "Model*" |
| TC-SCP0133-019 | 그리드 | Warehouse Capacity 시트 조회 완료 | 헤더 확인 | Division 40 | 15컬럼 표시. 헤더 원문 Division*, Plan Group*, Site*, Stage*, Warehouse Name*, Max Capa*, Valid From*, Valid To*, Valid, Description, PRE_KEY_VALUES, Create By, Creation Date, Last Update By, Last Update Date 와 같음 | Warehouse Capacity, SCM_MST_SHEET_COLUMNS 15행 |
| TC-SCP0133-020 | division | Warehouse Item Mapping 시트 활성 | cboDivision 81_UC → FindButton → 헤더 확인 | Division 81_UC | 16컬럼 표시. STOR_LOC_NAME 폭 80 표시됨 | Warehouse Item Mapping, SetVisibleSheetColumns:522, SCP.SCP0133_GET_WAREHOUSE_ITEM_MAPPING |
| TC-SCP0133-021 | division | Warehouse Item Mapping 시트 활성 | cboDivision 40 → FindButton → 헤더 확인 | Division 40 | 15컬럼 표시. STOR_LOC_NAME 숨김(폭 0) | Warehouse Item Mapping, SetVisibleSheetColumns:526 |
| TC-SCP0133-022 | division | Warehouse Item Mapping 시트 활성 | cboDivision EE_UC → FindButton → 헤더 확인 | Division EE_UC | 15컬럼 표시. STOR_LOC_NAME 숨김(폭 0) | Warehouse Item Mapping, SetVisibleSheetColumns:526 |
| TC-SCP0133-023 | 그리드 | Warehouse Capacity 시트 활성, 행 1건 추가 | Plan Group 셀에 Plan Group 이름 붙여넣기 | Plan Group NAME 1건 | 셀 값이 dtPlanGroup 의 CODE 로 바뀜. SCM_SITE_ID, STAGE 반영 결과 AS-IS 실행값과 대조함 | SpdMain_ClipboardPasted, 1294, 1309, 1310줄 |
| TC-SCP0133-024 | 그리드 | Warehouse Capacity 시트 활성, 행 1건 추가 | 콤보 셀 값 선택 | WH_NM 콤보 값 1건 확인 필요 | SpdMain_ComboSelChange 호출됨. dtWarehouseTemp 첫 행 SCM_SITE_ID, STAGE 반영 결과 AS-IS 실행값과 대조함 | SpdMain_ComboSelChange, 1381, 1382줄 |
| TC-SCP0133-025 | 이벤트 | 조회 결과 50행 이상 | spdMain 세로 스크롤 이동 | 없음 | SpdMain_TopChange 호출됨. 처리 결과 AS-IS 실행값과 대조함 | SpdMain_TopChange |
| TC-SCP0133-026 | 이벤트 | 조회 결과 1행 이상 | spdMain 셀 클릭 | 없음 | spdMain_CellClick 호출됨. 처리 결과 AS-IS 실행값과 대조함 | spdMain_CellClick |
| TC-SCP0133-027 | 이벤트 | 조회 결과 1행 이상 | spdMain 셀 더블클릭 | 없음 | SpdMain_CellDoubleClick 호출됨. 팝업 여부 AS-IS 실행값과 대조함 | SpdMain_CellDoubleClick |
| TC-SCP0133-028 | 이벤트 | 조회 결과 1행 이상 | spdMain 셀 편집 중 값 입력 | VALUE_DESCRIPTION 텍스트 | SpdMain_EditChange 호출됨. 처리 결과 AS-IS 실행값과 대조함 | SpdMain_EditChange |
| TC-SCP0133-029 | 이벤트 | TC-028 편집 중 | 다른 셀로 이동해 편집 종료 | 없음 | SpdMain_EditModeOff 호출됨. 행 상태 표시 AS-IS 실행값과 대조함 | SpdMain_EditModeOff |
| TC-SCP0133-030 | 이벤트 | 조회 결과 1행 이상 | dsdmMain 데이터 변경 발생 | 셀 값 1건 수정 | SpdMain_Changed 호출됨. 처리 결과 AS-IS 실행값과 대조함 | SpdMain_Changed, dsdmMain |
| TC-SCP0133-031 | 이벤트 | dsdmExcept 생성 위치 확인 후 | dsdmExcept 데이터 변경 발생 | 확인 필요 | SpdMain_Changed 호출됨. 처리 결과 AS-IS 실행값과 대조함 | SpdMain_Changed, dsdmExcept |
| TC-SCP0133-032 | 권한 | TB_FX_GroupMenuAuth 3행 그룹 계정 준비 | 그룹별 계정으로 화면 열기 → FindButton, SaveButton | 그룹 3개 | 그룹별 조회, 저장 가능 여부가 TB_FX_GroupMenuAuth 값과 같음. 권한 값 확인 필요 | SCP.SCP0133_GET_WAREHOUSE_CAPACITY, SCP.SCP0133_SAVE_WAREHOUSE_CAPACITY, TB_FX_GroupMenuAuth |

- 절차 열 컨트롤명은 화면설계서 §3 컨트롤명과 같음
- 근거 열 엔드포인트 이름은 업무분석서 §5, 화면설계서 §5 와 같음
- 주석 처리 호출 0건이어서 제외 대상 없음

---

[LITE] SCP0133 문서 3개(business_analysis.md, screen_design.md, unit_test.md)를 위에 작성했습니다. 파일로 저장하지 않았습니다.

- 필수 조건 1~7번은 사람 눈으로 대조했습니다. 기계 검사 프로그램은 실행하지 않았고, doc_style.py 문장 규칙 검사도 돌리지 않았습니다.
- Fact Pack에 근거가 없는 항목은 '확인 필요'로 두었습니다. 대상은 핸들러 9종 본문, SP 선택 조건, SaveButton 분기, 검증 메시지 원문, 그리드 컬럼 타입과 편집 가능 여부입니다.
- 184줄 DataBind 대상은 cboValid로 단정하지 않았습니다. UsrComboBox가 cboValid, cboStage 2개라서 미확인으로 적었습니다.
- Warehouse Item Mapping의 division별 컬럼 수는 526줄 숨김 처리를 반영했습니다. 81_UC는 16컬럼, 나머지 13개 division은 15컬럼입니다. grid_effective.csv 집계(전부 16)와 다른 점은 문서에 적었습니다.

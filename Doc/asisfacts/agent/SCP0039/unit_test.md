# SCP0039 Validation Master 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0039-001 | 초기화 | SCP0039 메뉴 권한 있는 계정 로그인 | SCP0039 화면 열기 | 없음 | spdMain 에 Validation Info 시트 생성됨. 헤더는 SCM_MST_SHEET_COLUMNS 메타 기준임 | Form_Load, CreateSpread:269, InitSpread:383, Validation Info |
| TC-SCP0039-002 | 초기화 | TC-001 과 같음 | 화면 열기 후 Validation Info 행 수 확인 | 없음 | Validation Info 행 중복 없음. 행 수가 AS-IS 실행 결과와 같음 | Form_Load (.ctor:146, .ctor:161 2회 등록) |
| TC-SCP0039-003 | 초기화 | TC-001 과 같음 | 화면 열기 후 cboDivision, clbPlanGroup 목록 확인 | 없음 | 목록 값이 SCP0121_GET_SEARCH_INFO 결과와 같음. 반영 컨트롤 확인 필요 | `SCP.SCP0121_GET_SEARCH_INFO`, SCP0121_GET_SEARCH_INFO, GetSearchInfo:248 |
| TC-SCP0039-004 | 초기화 | SCM_ADM_LOOKUP_MASTER_DETAIL 에 SCP0039 검증 항목 1건 이상 | 화면 열기 후 spdMain Validation Info 행 확인 | 없음 | 행마다 VALIDATION_TYPE, SHEET_NAME = SEGMENT2, IMPACT = ATTRIBUTE3, PROGRAM_ID = SEGMENT4, PROCEDURE_NAME = SEGMENT5, CONSTRAINTS01 = ATTRIBUTE1 | `SCM.SCM0003_GET_LOOKUP_MASTER_DETAIL`, SCM0003_GET_LOOKUP_MASTER_DETAIL, InsertBaseRow:827~833, 845~851 |
| TC-SCP0039-005 | 초기화 | 검증 항목 중 VALID_YN 값이 다른 행 2건 | 화면 열기 후 Validation Info 행 확인 | VALID_YN 'Y' 1건, 'N' 1건 | 표시 행이 AS-IS 와 같음. 판정 값 확인 필요 | InsertBaseRow:820, Validation Info |
| TC-SCP0039-006 | 초기화 | 검증 항목 중 ATTRIBUTE2 값이 다른 행 2건 | 화면 열기 후 두 행 COUNT, IMPACT 값 확인 | ATTRIBUTE2 값 2종 | 두 행 값이 AS-IS 와 같음. 분기 조건 확인 필요 | InsertBaseRow:839 |
| TC-SCP0039-007 | 초기화 | Validation Info 행 1건 이상 | 화면 열기 후 spdProjectRouteInfo 시트 탭 확인 | 없음 | Validation Info 행마다 VALIDATION_TYPE 값 이름의 시트 1개 | InsertBaseRow:876, 879, InitSpread:427 |
| TC-SCP0039-008 | 초기화 | PERIOD_DEFAULT 공통 코드 등록 | 화면 열기 후 기간 값 확인 | 없음 | 기간이 PERIOD_DEFAULT 결과 FROM_VALUE ~ TO_VALUE 와 같음 | `biz:CommonData.CommonDataList` [code=PERIOD_DEFAULT], UP_FX_GetCommonDataList, SetCalendar:1238, 1247, 1248 |
| TC-SCP0039-009 | 그리드 | TC-008 과 같음 | 월 컬럼 붙는 시트에서 컬럼 확인 | 없음 | CalendarMonth 결과 행마다 숫자 컬럼 1개(헤더 YYYYMM_NAME, 필드 YYYYMM, 너비 75). 대상 시트 확인 필요 | `biz:CommonData.CommonDataList` [code=CalendarMonth], SetCalendar:1255, 1264 |
| TC-SCP0039-010 | 초기화 | TC-001 과 같음 | 화면 열기 후 cboDivision, clbPlanGroup 활성 상태 확인 | 없음 | 활성 상태가 AS-IS 와 같음. InitControls 분기 조건 확인 필요 | InitControls:214, 215, 223, 224 |
| TC-SCP0039-011 | 이벤트 | 화면 열림 | cboDivision 값 변경 | Division 40 → 82 | clbPlanGroup 목록이 AS-IS 와 같게 바뀜. 처리 본문 확인 필요 | ClbDivision_SelectedIndexChanged, RefreshPlanGroupByDivision:452 |
| TC-SCP0039-012 | 이벤트 | 화면 열림, clbPlanGroup 목록 2건 이상 | clbPlanGroup 체크 변경 | Plan Group 1건 체크 | 화면 상태가 AS-IS 와 같음. 처리 본문 확인 필요 | ClbPlanGroup_SelectedIndexChanged |
| TC-SCP0039-013 | 이벤트 | 화면 열림 | btnItemId 클릭 후 값 선택 | Model 1건 | txtItemId 에 선택 값이 들어감 | btnItemId_Click_1:1333 |
| TC-SCP0039-014 | 조회 | Validation Info 행 1건 이상 | 조회조건 입력 후 btnSearch 클릭 | Division 81, Plan Group 1건 | Validation Info 행마다 PROCEDURE_NAME 프로시저 조회. 결과 테이블 1개 이상인 시트로 전환 | BtnSearch_Click, `{?arg:pProcedureNm}`, `{p:pProcedureNm}`, FindDataAll:556, FindData:623, 648, 649 |
| TC-SCP0039-015 | 조회 | TC-014 과 같음 | 프레임워크 조회 버튼 클릭 | TC-014 과 같음 | 결과가 TC-014 과 같음 | FindButton, FindDataAll:556, `{p:pProcedureNm}` |
| TC-SCP0039-016 | 조회 | 결과 0건이 되는 조회조건 | btnSearch 클릭 | 데이터 없는 Model 값 | 결과 테이블 0개면 시트 전환 안 함. 메시지 여부 AS-IS 와 같음 | BtnSearch_Click, FindData:648 조건 ds.Tables.Count > 0 |
| TC-SCP0039-017 | 조회 | PROCEDURE_NAME 이 DB 에 없는 프로시저인 검증 항목 1건 | btnSearch 클릭 | 없음 | 오류 메시지, 그리드 상태가 AS-IS 와 같음. 오류 처리 코드 확인 필요 | `{?arg:pProcedureNm}`, `{p:pProcedureNm}`, FindData:623 |
| TC-SCP0039-018 | 이벤트 | 조회 완료, Validation Info 행 1건 이상 | spdMain QUERY 컬럼 셀 클릭 | Validation Info 1행 | 해당 행 프로시저 조회 결과가 VALIDATION_TYPE 시트에 표시됨. 분기 대응 확인 필요 | SpdMain_CellClick:990, `{?arg:pProcedureNm}`, `{p:pProcedureNm}` |
| TC-SCP0039-019 | 이벤트 | PROGRAM_ID 값 있는 Validation Info 행, 해당 화면 권한 있음 | spdMain OPEN 컬럼 셀 클릭 | Validation Info 1행 | PROGRAM_ID 화면이 열림. 분기 대응 확인 필요 | SpdMain_CellClick, GoPage:1144, `MenuContainer.UP_FX_GetGSCMAuthenticationMenuList`, UP_FX_GetGSCMAuthenticationMenuList |
| TC-SCP0039-020 | 권한 | PROGRAM_ID 화면 권한 없는 그룹 계정 | spdMain OPEN 컬럼 셀 클릭 | Validation Info 1행 | 화면 이동 결과, 메시지가 AS-IS 와 같음 | GoPage:1144, `MenuContainer.UP_FX_GetGSCMAuthenticationMenuList`, TB_FX_GROUPMENUAUTH, TB_FX_USERGROUPAUTHEXTENTION |
| TC-SCP0039-021 | 이벤트 | 조회 완료 | spdMain VALIDATION_TYPE 컬럼 셀 클릭 | Validation Info 1행 | spdProjectRouteInfo 활성 시트가 해당 행 VALIDATION_TYPE 시트로 바뀜 | SpdMain_CellClick:1000, 1001 |
| TC-SCP0039-022 | 이벤트 | 조회 완료 | spdMain QUERY, OPEN 컬럼 헤더 클릭 | 헤더 2곳 | 프로시저 조회, 화면 이동 없음 | SpdMain_CellClick 조건 !e.ColumnHeader |
| TC-SCP0039-023 | 이벤트 | 조회 완료 | spdMain 셀 클릭 후 cboDivision, clbPlanGroup, txtItemId, btnItemId 활성 확인 | QUERY 셀, OPEN 셀, 그 외 셀 | 활성 상태가 AS-IS 와 같음. 분기 조건 확인 필요 | SpdMain_CellClick:1011~1014, 1027, 1032, 1036, 1037 |
| TC-SCP0039-024 | 이벤트 | 화면 열림 | 화면 닫기 | 없음 | 화면이 닫힘. 닫기 처리가 AS-IS 와 같음. 본문 확인 필요 | SCP0039_ValidationMaster_FormClosing |
| TC-SCP0039-025 | 그리드 | 일반 메뉴로 화면 열림 | spdMain 컬럼 확인 | 없음 | 표시 8개. IMPACT 숨김, QUERY 너비 70, OPEN 너비 70, ACTION 숨김. QUERY, OPEN 헤더 "Action" | Validation Info, SetVisibleSheetColumns:463~465 |
| TC-SCP0039-026 | 그리드 | 팝업으로 화면 열림(IsPopup) | spdMain 컬럼 확인 | 없음 | 표시 7개. IMPACT 너비 70, QUERY 숨김, OPEN 숨김 | Validation Info, SetVisibleSheetColumns:469~471 |
| TC-SCP0039-027 | 그리드 | VALIDATION_TYPE 값 BOD 행 있음(확인 필요) | BOD 시트 컬럼 확인 | 없음 | 표시 컬럼 0개, 숨김 12개 | BOD |
| TC-SCP0039-028 | 그리드 | VALIDATION_TYPE 값 BOD / BOD Item 행 있음(확인 필요) | 시트 컬럼 확인 | 없음 | 표시 10개. INCOTERMS_LINE 헤더 "INCOTERMS", SALES_PLANT_SITE 헤더 "SALES SITE" | BOD / BOD Item |
| TC-SCP0039-029 | 그리드 | VALIDATION_TYPE 값 BOM 행 있음(확인 필요) | 시트 컬럼 확인 | 없음 | 표시 10개. PLANT_PER_ITEM, PROJECT_CODE, SCM_SITE_NAME 숨김. PROJECT_OPERATION 헤더 "PROJECT" | BOM |
| TC-SCP0039-030 | 그리드 | VALIDATION_TYPE 값 Capa : Line Assign 행 있음(확인 필요) | 시트 컬럼 확인 | 없음 | 표시 10개. INCOTERMS_LINE 헤더 "INCOTERMS/LINE" | Capa : Line Assign |
| TC-SCP0039-031 | 그리드 | VALIDATION_TYPE 값 Capa : Tact Time 행 있음(확인 필요) | 시트 컬럼 확인 | 없음 | 표시 10개. 컬럼, 헤더가 Capa : Line Assign 과 같음 | Capa : Tact Time |
| TC-SCP0039-032 | 그리드 | VALIDATION_TYPE 값 CAPA : Yield (Formation) 행 있음(확인 필요) | 시트 컬럼 확인 | 없음 | 표시 11개. FROM_UI "FROM UI", YIELD "YIELD (INPUT DATA)" 포함 | CAPA : Yield (Formation) |
| TC-SCP0039-033 | 그리드 | VALIDATION_TYPE 값 INTRANSIT INVENTORY 행 있음(확인 필요) | 시트 컬럼 확인 | 없음 | 표시 15개. F_DEST_ETA_DATE 헤더 "Incoterms    F.Dest Date(ETA)" | INTRANSIT INVENTORY |
| TC-SCP0039-034 | 그리드 | VALIDATION_TYPE 값 Line Assign 행 있음(확인 필요) | 시트 컬럼 확인 | 없음 | 표시 12개. ITEM_ID 헤더 "Material" | Line Assign |
| TC-SCP0039-035 | 그리드 | VALIDATION_TYPE 값 Outsourcing Capacity [40] 행 있음(확인 필요) | 시트 컬럼 확인 | 없음 | 표시 10개. 컬럼, 헤더가 Capa : Line Assign 과 같음 | Outsourcing Capacity [40] |
| TC-SCP0039-036 | 그리드 | VALIDATION_TYPE 값 PJT ROUTE (ELEC) 행 있음(확인 필요) | 시트 컬럼 확인 | 없음 | 표시 컬럼 0개, 숨김 10개 | PJT ROUTE (ELEC) |
| TC-SCP0039-037 | 그리드 | VALIDATION_TYPE 값 Plan Group 행 있음(확인 필요) | 시트 컬럼 확인 | 없음 | 표시 9개. PLAN_GROUP 헤더 "PLAN_GROUP", MASTER_INVLD_CTN 없음 | Plan Group |
| TC-SCP0039-038 | 그리드 | VALIDATION_TYPE 값 Project Route 행 있음(확인 필요) | 시트 컬럼 확인 | 없음 | 표시 10개. MODEL_ID 표시, ITEM_ID, PLANT_PER_ITEM, PROJECT_CODE, SCM_SITE_NAME 숨김 | Project Route |
| TC-SCP0039-039 | 그리드 | VALIDATION_TYPE 값 Project Route (Elec) 행 있음(확인 필요) | 시트 컬럼 확인 | 없음 | 표시 10개. 컬럼, 헤더가 Capa : Line Assign 과 같음 | Project Route (Elec) |
| TC-SCP0039-040 | 그리드 | VALIDATION_TYPE 값 Stock OSP 행 있음(확인 필요) | 시트 컬럼 확인 | 없음 | 표시 10개. W0, W0_ITEM_COUNT, W-1~W-4_ITEM_COUNT, W0_LAST_UPDATE_DATE 헤더가 컬럼명과 같음 | Stock OSP |
| TC-SCP0039-041 | 그리드 | VALIDATION_TYPE 값 Tact Time 행 있음(확인 필요) | 시트 컬럼 확인 | 없음 | 표시 7개. BOM_MIN_DUE_DATE 헤더 "Due Date" | Tact Time |
| TC-SCP0039-042 | 그리드 | VALIDATION_TYPE 값 Tact Time(OSP) [82] 행 있음(확인 필요) | 시트 컬럼 확인 | 없음 | 표시 10개. 컬럼, 헤더가 Capa : Line Assign 과 같음 | Tact Time(OSP) [82] |
| TC-SCP0039-043 | division | 14개 division 계정 또는 cboDivision 값 14개 | division 마다 화면 열기, 조회, 시트별 표시 컬럼 수 확인 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 14개 division 시트별 표시 컬럼 수 같음. division 코드 분기 0건 | SCM_MST_SHEET_COLUMNS, Validation Info, BtnSearch_Click |
| TC-SCP0039-044 | division | cboDivision 40, 82 | division 40, 82 로 각각 조회 후 spdProjectRouteInfo 시트 탭 확인 | Division 40, Division 82 | Outsourcing Capacity [40], Tact Time(OSP) [82] 시트 생성 여부가 AS-IS 와 같음 | Outsourcing Capacity [40], Tact Time(OSP) [82], InsertBaseRow:876 |
| TC-SCP0039-045 | 권한 | TB_FX_GroupMenuAuth SCP0039 9행 중 1개 그룹 계정 | 화면 열기 후 저장, 삭제 버튼과 호출 확인 | 없음 | 저장, 삭제 호출 0건. 조회만 됨 | TB_FX_GroupMenuAuth, BtnSearch_Click |

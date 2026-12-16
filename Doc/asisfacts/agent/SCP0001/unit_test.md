# SCP0001 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0001-001 | 초기화 | 로그인 완료 | SCP0001 화면 열기. cboOutsourcing, cboValid 목록 확인 | 없음 | YesOrNo 호출 2건. cboOutsourcing, cboValid 에 Y/N 목록 표시됨 | Form_Load, InitControls:266, 267, `biz:CommonData.YesOrNo` |
| TC-SCP0001-002 | 초기화 | 로그인 완료 | 화면 열기 후 spdMain, spdSub 시트 확인 | 없음 | spdMain 에 Plant Site 시트, spdSub 에 Location, Customer, Location(OSP) 시트 생성. Location 시트 활성 | CreateSpread:322~343, Plant Site, Location, Customer, Location(OSP) |
| TC-SCP0001-003 | 초기화 | 로그인 완료 | 화면 열기 때 필드 초기화 공통코드 호출 여부를 AS-IS 로그와 비교 | 없음 | 호출 9건(YesOrNo 1, LookupCommon 5, BuildingByPlant 1, StorageID 1, Location 1) 실행 시점 기록. 확인 필요 | 필드 52~62줄, `biz:CommonData.YesOrNo`, `biz:CommonData.CommonDataList` |
| TC-SCP0001-004 | 이벤트 | 화면 열림 | clbDivision 항목 체크 변경 | Division 81 체크 | ClbDivision_SelectedIndexChanged 1회 실행. 처리 결과 AS-IS 와 같음 (처리 내용 확인 필요) | ClbDivision_SelectedIndexChanged, InitControls:275 |
| TC-SCP0001-005 | 조회 | 화면 열림 | clbDivision 체크, txtPlantSite, txtPlantVendor 입력, cboOutsourcing, cboValid 선택 후 조회 | Division 81, Outsourcing Y, Valid Y | SCP0001_GET_PLANT_SITE 호출. Plant Site 시트에 결과 행 표시 | FindButton, FindData_Main:652, `SCP.SCP0001_GET_PLANT_SITE`, SCP0001_GET_PLANT_SITE, Plant Site |
| TC-SCP0001-006 | 조회 | 화면 열림 | clbDivision 2개 이상 체크 후 조회 | Division 81, 82 | CODE 묶음 1개 파라미터로 전달. 두 division 행 조회됨 | GetCheckedListValue FindData_Main:636, `SCP.SCP0001_GET_PLANT_SITE`, STRING_SPLIT |
| TC-SCP0001-007 | 조회 | 화면 열림 | 결과 없는 조건으로 조회 | txtPlantSite 'ZZZZ' | Plant Site 시트 0행. 오류 없음. 메시지 여부 확인 필요 | `SCP.SCP0001_GET_PLANT_SITE`, Plant Site |
| TC-SCP0001-008 | 조회 | DB 오류 유도 환경 | 조회 실행 | SP 오류 응답 | 오류 메시지 표시, 그리드 기존 값 유지 여부 확인. 메시지 원문 확인 필요 | `SCP.SCP0001_GET_PLANT_SITE` |
| TC-SCP0001-009 | 그리드 | 조회 완료 | spdMain 컬럼 확인 | 없음 | Plant Site 표시 27개. DIVISION_NAME, NEW_YN, SEARCH, SHIP_FROZEN 숨김 | Plant Site, SetSheetHeaderColumn InitSpread:392, SCM_MST_SHEET_COLUMNS |
| TC-SCP0001-010 | 그리드 | 하위 조회 완료 | spdSub Location 탭 컬럼 확인 | 없음 | Location 표시 14개. FACTORY_NAME, LOCATION_DESCRIPTION, LOCATION_SEQ, OPERATION_NAME 숨김 | Location, InitSpread:425 |
| TC-SCP0001-011 | 그리드 | 하위 조회 완료 | spdSub Customer 탭 컬럼 확인 | 없음 | Customer 표시 12개, 숨김 0개 | Customer, InitSpread:447 |
| TC-SCP0001-012 | 그리드 | 하위 조회 완료 | spdSub Location(OSP) 탭 컬럼 확인 | 없음 | Location(OSP) 표시 11개. LOGISTIC_PLANT_ID 숨김 | Location(OSP), InitSpread:456 |
| TC-SCP0001-013 | 이벤트 | 조회 완료, 잠금 상태 | spdMain Plant Site 행 더블클릭 | Plant Site 1행 | Location, Customer, Location(OSP) 시트 조회. 공통코드 4종 조회. 더블클릭 전 활성 시트 복원 | SpdMain_CellDoubleClick, `SCP.SCP0001_GET_LOCATION`, `DM.DM0004_GET_SALES_SITE_CUSTOMER_DATA`, `SCP.SCP0001_GET_LOCATION_OSP`, `biz:CommonData.CommonDataList`, SCP0001_GET_LOCATION, DM0004_GET_SALES_SITE_CUSTOMER_DATA, SCP0001_GET_LOCATION_OSP |
| TC-SCP0001-014 | 이벤트 | 편집 상태 | spdMain 행 더블클릭 | Plant Site 1행 | 하위 조회 실행 안 됨 | SpdMain_CellDoubleClick 1705 조건 IsLock=true |
| TC-SCP0001-015 | 조회 | 조회 완료, 잠금 상태 | 하위 데이터 없는 Plant Site 행 더블클릭 | 하위 행 없는 Plant Site | Location, Customer, Location(OSP) 시트 0행. 오류 없음 | SpdMain_CellDoubleClick, `SCP.SCP0001_GET_LOCATION`, `DM.DM0004_GET_SALES_SITE_CUSTOMER_DATA`, `SCP.SCP0001_GET_LOCATION_OSP` |
| TC-SCP0001-016 | 조회 | 로그인 그룹 2개 사용자 | 그룹 바꿔 같은 행 더블클릭 | NowGroupID A, B | Customer 결과가 NowGroupID 기준으로 조회됨. 그룹별 차이 AS-IS 와 같음 | FindData_SubCustomer:808, `DM.DM0004_GET_SALES_SITE_CUSTOMER_DATA`, Customer |
| TC-SCP0001-017 | 이벤트 | 편집 상태 | Plant Site LINK_PLANT_SITE_CODE 셀 클릭 | SCM_SITE_ID, DIVISION_ID 있는 행 | 셀이 콤보로 바뀌고 목록 표시 | SpdMain_CellClick, `biz:CommonData.CommonDataList_SCP_ALL`, Plant Site |
| TC-SCP0001-018 | 이벤트 | 잠금 상태 | LINK_PLANT_SITE_CODE 셀 클릭 | 없음 | 콤보 교체 안 됨 | SpdMain_CellClick:1660 조건 IsLock=false |
| TC-SCP0001-019 | 이벤트 | 편집 상태 | spdMain 콤보 셀 값 선택 | DIVISION_ID 값 변경 | SpdMain_ComboSelChange 1회 실행. 결과 AS-IS 와 같음 (처리 내용 확인 필요) | SpdMain_ComboSelChange |
| TC-SCP0001-020 | 이벤트 | 조회 완료 | spdMain, spdSub 셀에서 키 입력 | Enter, 영문자 | 두 그리드에서 같은 처리 결과. 처리 내용 확인 필요 | SpdMain_KeyPress (.ctor:191, 195) |
| TC-SCP0001-021 | 이벤트 | 편집 상태 | Plant Site 셀 값 변경 | PLANT_NAME 변경 | spdMainDsdm_Changed 1회 실행. 재귀 실행 없음 | spdMainDsdm_Changed (2248, 2264), Plant Site |
| TC-SCP0001-022 | 이벤트 | 하위 조회 완료 | spdSub 셀 클릭 | Location 1행 | spdSub_CellClick 1회 실행. 처리 내용 확인 필요 | spdSub_CellClick |
| TC-SCP0001-023 | 이벤트 | 편집 상태 | spdSub 셀 더블클릭 | Location 1행 | ChangeSheet 실행. 대상 시트 확인 필요 | spdSub_CellDoubleClick:2116 |
| TC-SCP0001-024 | 이벤트 | 하위 조회 완료 | spdSub 탭 Location → Customer 전환 | 없음 | spdSub_ActiveSheetChanging 실행 후 SpdSub_ActiveSheetChanged 실행. 처리 내용 확인 필요 | spdSub_ActiveSheetChanging, SpdSub_ActiveSheetChanged, Location, Customer |
| TC-SCP0001-025 | 이벤트 | 편집 상태 | spdSub 셀 입력 | Location LOCATION_CODE2 입력 | spdSub_EditChange 실행. 처리 내용 확인 필요 | spdSub_EditChange |
| TC-SCP0001-026 | 이벤트 | 하위 조회 행 30행 이상 | spdSub 세로 스크롤 | 없음 | spdSub_TopChange 실행. 처리 내용 확인 필요 | spdSub_TopChange |
| TC-SCP0001-027 | 이벤트 | 편집 상태, Customer 탭 | DIVISION_ID 콤보 선택 | 81 → 82 | SCM_SITE_ID 콤보가 82 목록으로 바뀜. TO-BE 는 1회 호출 | SpdSub_ComboSelChange:1923, 1926, `biz:CommonData.CommonDataList` (SaleSiteByDivision), Customer |
| TC-SCP0001-028 | 이벤트 | 편집 상태, Location(OSP) 탭 | PLANT_ID 변경 | PLANT_ID 변경, DIVISION_ID 81 | STORAGE_ID 콤보가 DIVISION_ID 81, 선택 Plant 목록으로 바뀜 | SpdSub_ComboSelChange:1938, Location(OSP) |
| TC-SCP0001-029 | 이벤트 | 편집 상태, Customer 탭 | DIVISION_ID 값 직접 변경 | 81 → 82 | Dsdm_Changed 가 SCM_SITE_ID 콤보 갱신. SpdSub_ComboSelChange 처리 중에는 Dsdm_Changed 미실행 | Dsdm_Changed:1596, 1599, `biz:CommonData.CommonDataList`, Customer |
| TC-SCP0001-030 | 이벤트 | 편집 상태, Customer 탭 | Customer 셀 값 변경 | SOLDTO_CODE 변경 | shtCustomerDataModel_Changed 실행. 처리 내용 확인 필요 | shtCustomerDataModel_Changed (InitEvent:227), Customer |
| TC-SCP0001-031 | 이벤트 | 편집 상태, Location 탭 | Building, Operation, Location, Storage 이름 붙여넣기 | 목록에 있는 이름 4개 | 붙여넣은 셀 값이 CODE 로 바뀜 | SpdSub_ClipboardPasted:2211~2230, Location |
| TC-SCP0001-032 | 이벤트 | 편집 상태, Location 탭 | 목록에 없는 이름 붙여넣기 | 'NOT_EXIST' | 처리 결과 AS-IS 와 같음. 확인 필요 | SpdSub_ClipboardPasted |
| TC-SCP0001-033 | 그리드 | 편집 상태, Plant Site | 행 추가 | 없음 | DIVISION_ID 콤보 생성. SHIP_FROZEN, PROD_FROZEN, FP_PLAN_PERIOD 에 dtPlanPeriod NAME 값 입력 | InsertRow:1437~1441, Plant Site |
| TC-SCP0001-034 | 그리드 | 편집 상태, Customer 탭 | 행 추가 | 없음 | DIVISION_ID 콤보 생성 | InsertRow:1493, Customer |
| TC-SCP0001-035 | 그리드 | 조회 결과에 OPERATION_GROUP='W' 행 있음 | 편집 상태에서 W 행 확인 | OPERATION_GROUP 'W' | OPERATION_GROUP, LOGISTIC_PLANT_ID 콤보가 W 전용 목록 | SetWarranty:716, 717, Plant Site |
| TC-SCP0001-036 | 저장 | 편집 상태, Plant Site 1행 수정 | 저장 | PLANT_NAME 변경 | SCM_MST_SITE 반영, SCM_MST_SITE_H, SCM_SYS_LOG_BATCH 기록 | SaveButton, SaveData:1001, `SCP.SCP0001_SAVE_PLANT_SITE`, SCP0001_SAVE_PLANT_SITE, Plant Site |
| TC-SCP0001-037 | 저장 | 편집 상태, Location 1행 추가 | 저장 | LOCATION_CODE2, FACTORY_ID 입력 | SCM_MST_LOCATION 반영, SCM_MST_LOCATION_H 기록 | SaveData:1167, `SCP.SCP0001_SAVE_LOCATION`, SCP0001_SAVE_LOCATION, Location |
| TC-SCP0001-038 | 저장 | 편집 상태, Customer 1행 추가 | 저장 | DIVISION_ID, SCM_SITE_ID, SOLDTO_CODE, SHIPTO_CODE, REP_YN | SCM_MST_SITE_CUSTOMER 반영, SCM_MST_SITE_CUSTOMER_H 기록 | SaveData:1294, `SCP.SCP0001_SAVE_PLANT_SITE_CUSTOMER_DATA`, SCP0001_SAVE_PLANT_SITE_CUSTOMER_DATA, Customer |
| TC-SCP0001-039 | 저장 | 편집 상태, Location(OSP) 1행 추가 | 저장 | PLANT_ID, STORAGE_ID | SCM_MST_OSP_SLOC 반영, SCM_MST_OSP_SLOC_H 기록 | SaveData:1383, `SCP.SCP0001_SAVE_LOCATION_OSP`, SCP0001_SAVE_LOCATION_OSP, Location(OSP) |
| TC-SCP0001-040 | 저장 | 저장 성공 | 저장 후 그리드 확인 | 없음 | 4개 시트 재조회됨 | SaveData > FindData_Main, FindData_Sub, FindData_SubCustomer, FindData_LocationOSP |
| TC-SCP0001-041 | 저장 | 편집 상태, 변경 행 0건 | 저장 | 없음 | 저장 SP 호출 여부와 메시지 AS-IS 와 같음. 확인 필요 | SaveData |
| TC-SCP0001-042 | 저장 | DB 오류 유도 환경 | 저장 | SP 오류 응답 | 오류 메시지 표시, 데이터 미반영. 메시지 원문 확인 필요 | `SCP.SCP0001_SAVE_PLANT_SITE` |
| TC-SCP0001-043 | 권한 | 조회만 허용 그룹 | 화면 열기 | TB_FX_GroupMenuAuth 그룹 | 허용 버튼만 표시. 그룹별 C/R/U/D 값 확인 필요 | TB_FX_GroupMenuAuth 13행, FindButton, EditButton, SaveButton |
| TC-SCP0001-044 | 권한 | 편집 버튼 허용 그룹 | spdMain 선택 후 편집 버튼 | 없음 | Plant Site 시트 잠금 해제 | EditButton:516, Plant Site |
| TC-SCP0001-045 | 권한 | 조회 완료 | 행 삭제 시도 | 없음 | 삭제 진입점 0건. AS-IS 삭제 가능 여부 확인 필요 | 삭제 진입점 추출 0건 |
| TC-SCP0001-046 | division | 14개 division 사용자 계정 | division 마다 조회, 하위 조회 후 컬럼 수 확인 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 14개 division 각각 Plant Site 27, Location 14, Customer 12, Location(OSP) 11 | grid_effective.csv, Plant Site, Location, Customer, Location(OSP) |
| TC-SCP0001-047 | division | 편집 상태, Customer 탭 | DIVISION_ID 81, EE 각각 선택 | 81, EE | SCM_SITE_ID 목록이 선택 division 기준으로 바뀜 | Dsdm_Changed, SpdSub_ComboSelChange, `biz:CommonData.CommonDataList` (SaleSiteByDivision), Customer |
| TC-SCP0001-048 | division | 편집 상태, Plant Site | 행 추가 후 DIVISION_ID 목록 확인 | 없음 | 목록이 GetDivisionWithoutEE 결과와 같음. EE 포함 여부 확인 필요 | InsertRow:1437, Plant Site |

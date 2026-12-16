# SCP0133 As-is 분석

## 1. 화면 개요
| 항목 | 값 |
|---|---|
| 화면ID | SCP0133 |
| 도메인 | SCP |
| 클래스 | SCP0133_WarehouseCapacity |
| 폼 Text 원문 | "Integration PSI" (Designer.cs:720) |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.csproj |
| .sln 등록 | 미등록(files.csv sln_registered=N), current 로 취급함 |
| 시트 | Warehouse Capacity, Warehouse Item Mapping (spdMain 1개에 시트 2개) |

### 1-1. 파일 구성
| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | Properties\AssemblyInfo.cs | 37 |
| current | SCP0133_WarehouseCapacity.cs | 1559 |
| current | SCP0133_WarehouseCapacity.Designer.cs | 783 |
| shared | 없음 | 0 |
| legacy | 없음 | 0 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 |
|---|---|---:|---|---|
| this.Load | Form_Load > InitControls | 184 | biz:CommonData.YesOrNo | BIZ_MATCH |
| spdMain.ActiveSheetChanged | SpdMain_ActiveSheetChanged > GetSearchInfo | 250 | SCP.SCP0133_GET_SEARCH_INFO | MATCH |
| FindButton | FindButton > FindData_Main | 644 | SCP.SCP0133_GET_WAREHOUSE_CAPACITY | MATCH |
| FindButton | FindButton > FindData_Main | 644 | SCP.SCP0133_GET_WAREHOUSE_ITEM_MAPPING | MATCH |
| SaveButton | SaveButton > SaveData_WhCapa | 878 | SCP.SCP0133_SAVE_WAREHOUSE_CAPACITY | MATCH |
| SaveButton | SaveButton > SaveData_WhCapa > GetSearchInfo | 250 | SCP.SCP0133_GET_SEARCH_INFO | MATCH |
| SaveButton | SaveButton > SaveData_ItemMapping | 1071 | SCP.SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING | MATCH |
| SaveButton | SaveButton > SaveData_ItemMapping > FindData_Main | 644 | SCP.SCP0133_GET_WAREHOUSE_CAPACITY | MATCH |
| SaveButton | SaveButton > SaveData_ItemMapping > FindData_Main | 644 | SCP.SCP0133_GET_WAREHOUSE_ITEM_MAPPING | MATCH |
| 진입점 미연결 | 필드 초기화 dtValidYn | 52 | biz:CommonData.YesOrNo | BIZ_MATCH |

- FindData_Main:644 호출 1곳에 엔드포인트 2개가 매칭됨. 603줄(활성 시트 = Warehouse Capacity), 610줄(그 외 → Warehouse Item Mapping) ChangeSheet 분기와 SP 선택의 연결은 확인 필요
- SaveData_WhCapa 뒤에는 GetSearchInfo 가, SaveData_ItemMapping 뒤에는 FindData_Main 이 이어짐. SaveData_WhCapa 뒤 FindData_Main 호출 여부는 Fact Pack 에 없음

## 3. 엔드포인트 전체 표
| 엔드포인트 | 상태 | 호출 수 | SP | 참조 객체 |
|---|---|---:|---|---|
| biz:CommonData.YesOrNo | BIZ_MATCH | 2 | 없음(Data.Common → Data.CallBizData) | 확인 필요 |
| SCP.SCP0133_GET_SEARCH_INFO | MATCH | 1 | SCP0133_GET_SEARCH_INFO | SCP_OPMZ_PLAN_GR_M, #SCM_SITE(INSERT/SELECT), SCM_MST_SITE, SCM_MST_SITE_ITEM, SCP_OPMZ_WAREHOUSE_CAPACITY, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_MST_FINAL_ITEM |
| SCP.SCP0133_GET_WAREHOUSE_CAPACITY | MATCH | 1 | SCP0133_GET_WAREHOUSE_CAPACITY | SCP_OPMZ_WAREHOUSE_CAPACITY, STRING_SPLIT |
| SCP.SCP0133_GET_WAREHOUSE_ITEM_MAPPING | MATCH | 1 | SCP0133_GET_WAREHOUSE_ITEM_MAPPING | SCP_OPMZ_WAREHOUSE_ITEM_MAPPING, STRING_SPLIT |
| SCP.SCP0133_SAVE_WAREHOUSE_CAPACITY | MATCH | 1 | SCP0133_SAVE_WAREHOUSE_CAPACITY | SCP_OPMZ_WAREHOUSE_CAPACITY(SELECT/INSERT/UPDATE/DELETE), PR_SCM_SYS_LOG_BATCH(EXEC), SCM_SYS_LOG_BATCH(INSERT), SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| SCP.SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING | MATCH | 1 | SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING | SCP_OPMZ_WAREHOUSE_ITEM_MAPPING(SELECT/INSERT/UPDATE/DELETE), PR_SCM_SYS_LOG_BATCH(EXEC), SCM_SYS_LOG_BATCH(INSERT), SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

- 주석 처리됨 호출 0건

## 4. 이벤트 배선 표
| 대상 | 이벤트 | 핸들러 | 배선 위치 | Fact Pack 에 있는 동작 |
|---|---|---|---|---|
| this | Load | Form_Load | .ctor:153 | InitControls 호출. 184줄 DataBind(YesOrNo), 208~214줄 row CODE/NAME 읽음, 228줄 btnItemId.Visible = false |
| cboDivision | SelectedIndexChanged | ClbDivision_SelectedIndexChanged | InitEvent:480 | 호출 메서드 확인 필요 |
| clbPlanGroup | SelectedIndexChanged | CboPlanGroup_SelectedIndexChanged | InitEvent:481 | 호출 메서드 확인 필요 |
| spdMain | TopChange | SpdMain_TopChange | InitEvent:483 | 확인 필요 |
| spdMain | CellClick | spdMain_CellClick | InitEvent:484 | 확인 필요 |
| spdMain | CellDoubleClick | SpdMain_CellDoubleClick | InitEvent:485 | 확인 필요 |
| spdMain | ClipboardPasted | SpdMain_ClipboardPasted | InitEvent:486 | 1294줄 dtPlanGroup 에서 NAME = 셀 Text 인 행의 CODE 읽음. 1309~1310줄 dtWarehouseTemp.Rows[0] 의 SCM_SITE_ID, STAGE 읽음 |
| spdMain | ActiveSheetChanged | SpdMain_ActiveSheetChanged | InitEvent:487 | GetSearchInfo:250 호출. 1421줄 btnItemId.Visible = false, 1437줄 = true |
| spdMain | ActiveSheetChanging | spdSub_ActiveSheetChanging | InitEvent:488 | 확인 필요 |
| spdMain | ComboSelChange | SpdMain_ComboSelChange | InitEvent:489 | 1381~1382줄 dtWarehouseTemp.Rows[0] 의 SCM_SITE_ID, STAGE 읽음 |
| btnItemId | Click | btnItemId_Click | InitEvent:490 | 1361줄 txtItemId.Text = itemId |
| spdMain | EditChange | SpdMain_EditChange | InitEvent:493 | 확인 필요 |
| spdMain | EditModeOff | SpdMain_EditModeOff | InitEvent:494 | 확인 필요 |
| dsdmMain | Changed | SpdMain_Changed | InitEvent:497 | 확인 필요 |
| dsdmExcept | Changed | SpdMain_Changed | InitEvent:500 | 확인 필요 |

- 배선 15건, 핸들러 14종. SpdMain_Changed 가 dsdmMain, dsdmExcept 2곳에 연결됨
- 핸들러 이름과 컨트롤 유형 접두어가 맞지 않음. cboDivision(UsrCombo) → ClbDivision_*, clbPlanGroup(UsrCheckedList) → CboPlanGroup_*, spdMain → spdSub_ActiveSheetChanging

## 5. Grid 구성 방식
구성 방식: `META(프레임워크) (+코드 표시/라벨 변경)`

| 단계 | 메서드:줄 | 내용 |
|---|---|---|
| 시트 생성 | CreateSpread:412, 413 | AddSheet(spdMain, "Warehouse Capacity"), AddSheet(spdMain, "Warehouse Item Mapping"), 인자 1, 1, 30 |
| 시트 정보 | CreateSpread:415, 418 | GetSheetInfo(spdMain.Name, 시트명) |
| 시트 초기화 | InitSpread:432, 441 | SheetName 분기별 InitSheet |
| 메타 컬럼 생성 | InitSpread:451, SetSpreadInit:475 | SetSheetHeaderColumnSCP(spreadInfo, 1, false, "") |
| 첫 활성 시트 | InitSpread:461, 462 | ChangeSheet(0), ChangeActiveSheet("Warehouse Capacity") |
| 코드 표시 변경 | SetVisibleSheetColumns:522, 526 | Warehouse Item Mapping 시트의 STOR_LOC_NAME 표시 여부를 division 값으로 바꿈 |
| 헤더 스타일 | Designer InitializeComponent:102~105 | HorizontalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced", VerticalAlignment General |

메타 원장: SCM_MST_SHEET_COLUMNS 31행(Warehouse Capacity 15, Warehouse Item Mapping 16). SetSheetHeaderColumnSCP 가 읽는 컬럼은 COLUMN_NAME, COLUMN_LABEL_NAME, COLUMN_WIDTH, VISIBLE_FLAG, VALID_YN, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, CELL_CONTROL_OBJECT_TYPE_CODE, CELL_COMBO_DATA_TYPE, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, UPPERCASE_APPLY_FLAG, ATTRIBUTE1~5, PROGRAM_ID, SHEET_NAME 임.

### 5-1. division별 차이
| 시트 | 메타 기준 컬럼 수 | 코드 분기 | 코드 반영 컬럼 수 |
|---|---:|---|---|
| Warehouse Capacity | 14개 division 15 | 없음 | 14개 division 15 |
| Warehouse Item Mapping | 14개 division 16 | 522줄 division 에 "81_UC" 포함 → STOR_LOC_NAME 폭 80 표시, 526줄 그 외 → 폭 0 숨김 | 81_UC 16, 나머지 13개 division 15 |

- grid_effective.csv 는 Item Mapping 을 14개 division 16 으로 집계함. IndexOf 비교는 파서 평가 대상이 아니어서 526줄 숨김이 집계에 빠짐
- EE_UC 는 문자열 "81_UC" 를 포함하지 않아 526줄 분기로 숨김 처리됨
- 522/526줄의 division 값은 SetVisibleSheetColumns:515 GetCheckedListValue 결과임. 여러 division 선택 시 문자열 형태는 확인 필요

## 6. 확인 필요 항목
| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | 폼 Text "Integration PSI" 와 화면명 Warehouse Capacity 불일치. 메뉴명(TB_FX_MenuItemInfo 1행) 대조 필요 | Designer.cs:720 |
| 2 | FindData_Main:644 1곳에서 SP 2개를 고르는 조건 | endpoints.csv 644줄 2행 |
| 3 | 조건 연쇄 메서드 RefreshPlanGroupByDivision:325, RefreshSiteByPlanGroup:338, RefreshSiteByDivision:355, RefreshStageByDivision:378, RefreshWarehouse:387/393 의 데이터 출처. 엔드포인트 매칭 없음 | 4-2 표 |
| 4 | dtPlanGroup, dtWarehouseTemp 를 채우는 위치. GetSearchInfo:250 결과와의 연결 | meta_reads.csv 1294, 1309, 1381 |
| 5 | btnItemId 를 true 로 바꾸는 1437줄의 조건(시트명 분기 여부) | props.csv 1421, 1437 |
| 6 | 필드 dtValidYn:52 YesOrNo 의 사용처. 진입점 미연결 | flow.csv unreached |
| 7 | dsdmMain, dsdmExcept 의 유형과 생성 위치. controls.csv 에 없음 | InitEvent:497, 500 |
| 8 | usrButton1 의 부모 컨트롤 없음, 화면 표시 여부 | controls.csv 57 |
| 9 | 핸들러 9종(TopChange, CellClick, CellDoubleClick, ActiveSheetChanging, EditChange, EditModeOff, Changed, 조건 SelectedIndexChanged 2종) 본문 동작 | events.csv |
| 10 | EditButton:560 의 동작과 권한 연결 | grid_code.csv 560 |

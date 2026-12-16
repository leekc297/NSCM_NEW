=== FILE: analysis.md ===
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

=== FILE: source_links.md ===
# SCP0133 소스 링크

경로 기준: AS-IS 소스 루트 아래 06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/

## 1. 엔드포인트 호출 지점
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0133_WarehouseCapacity.cs:52](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L52) | 필드 dtValidYn | 52 | biz:CommonData.YesOrNo, 진입점 미연결 |
| [SCP0133_WarehouseCapacity.cs:184](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L184) | InitControls | 184 | UsrComboBox.DataBind → biz:CommonData.YesOrNo |
| [SCP0133_WarehouseCapacity.cs:250](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L250) | GetSearchInfo | 250 | SCP.SCP0133_GET_SEARCH_INFO |
| [SCP0133_WarehouseCapacity.cs:644](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L644) | FindData_Main | 644 | SCP.SCP0133_GET_WAREHOUSE_CAPACITY, SCP.SCP0133_GET_WAREHOUSE_ITEM_MAPPING |
| [SCP0133_WarehouseCapacity.cs:878](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L878) | SaveData_WhCapa | 878 | SCP.SCP0133_SAVE_WAREHOUSE_CAPACITY |
| [SCP0133_WarehouseCapacity.cs:1071](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L1071) | SaveData_ItemMapping | 1071 | SCP.SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING |

## 2. 이벤트 배선
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0133_WarehouseCapacity.cs:153](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L153) | .ctor | 153 | this.Load += Form_Load |
| [SCP0133_WarehouseCapacity.cs:480](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L480) | InitEvent | 480 | cboDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |
| [SCP0133_WarehouseCapacity.cs:481](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L481) | InitEvent | 481 | clbPlanGroup.SelectedIndexChanged += CboPlanGroup_SelectedIndexChanged |
| [SCP0133_WarehouseCapacity.cs:483](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L483) | InitEvent | 483 | spdMain.TopChange += SpdMain_TopChange |
| [SCP0133_WarehouseCapacity.cs:484](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L484) | InitEvent | 484 | spdMain.CellClick += spdMain_CellClick |
| [SCP0133_WarehouseCapacity.cs:485](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L485) | InitEvent | 485 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [SCP0133_WarehouseCapacity.cs:486](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L486) | InitEvent | 486 | spdMain.ClipboardPasted += SpdMain_ClipboardPasted |
| [SCP0133_WarehouseCapacity.cs:487](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L487) | InitEvent | 487 | spdMain.ActiveSheetChanged += SpdMain_ActiveSheetChanged |
| [SCP0133_WarehouseCapacity.cs:488](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L488) | InitEvent | 488 | spdMain.ActiveSheetChanging += spdSub_ActiveSheetChanging |
| [SCP0133_WarehouseCapacity.cs:489](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L489) | InitEvent | 489 | spdMain.ComboSelChange += SpdMain_ComboSelChange |
| [SCP0133_WarehouseCapacity.cs:490](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L490) | InitEvent | 490 | btnItemId.Click += btnItemId_Click |
| [SCP0133_WarehouseCapacity.cs:493](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L493) | InitEvent | 493 | spdMain.EditChange += SpdMain_EditChange |
| [SCP0133_WarehouseCapacity.cs:494](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L494) | InitEvent | 494 | spdMain.EditModeOff += SpdMain_EditModeOff |
| [SCP0133_WarehouseCapacity.cs:497](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L497) | InitEvent | 497 | dsdmMain.Changed += SpdMain_Changed |
| [SCP0133_WarehouseCapacity.cs:500](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L500) | InitEvent | 500 | dsdmExcept.Changed += SpdMain_Changed |

## 3. 컨트롤 초기화, 데이터 읽기
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0133_WarehouseCapacity.cs:208](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L208) | InitControls | 208, 209, 213, 214 | row["CODE"], row["NAME"] 읽음 |
| [SCP0133_WarehouseCapacity.cs:228](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L228) | InitControls | 228 | btnItemId.Visible = false |
| [SCP0133_WarehouseCapacity.cs:309](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L309) | CopyPlantSite | 309, 310 | row.Field("CODE"), row.Field("NAME") |
| [SCP0133_WarehouseCapacity.cs:325](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L325) | RefreshPlanGroupByDivision | 325 | GetCheckedListValue(CODE) |
| [SCP0133_WarehouseCapacity.cs:338](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L338) | RefreshSiteByPlanGroup | 338 | GetCheckedListValue(CODE) |
| [SCP0133_WarehouseCapacity.cs:355](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L355) | RefreshSiteByDivision | 355 | GetCheckedListValue(CODE) |
| [SCP0133_WarehouseCapacity.cs:378](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L378) | RefreshStageByDivision | 378 | GetCheckedListValue(CODE) |
| [SCP0133_WarehouseCapacity.cs:387](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L387) | RefreshWarehouse | 387, 393 | GetCheckedListValue(CODE) |
| [SCP0133_WarehouseCapacity.cs:1294](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L1294) | SpdMain_ClipboardPasted | 1294 | dtPlanGroup NAME → CODE 읽음 |
| [SCP0133_WarehouseCapacity.cs:1309](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L1309) | SpdMain_ClipboardPasted | 1309, 1310 | dtWarehouseTemp.Rows[0] SCM_SITE_ID, STAGE |
| [SCP0133_WarehouseCapacity.cs:1361](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L1361) | btnItemId_Click | 1361 | txtItemId.Text = itemId |
| [SCP0133_WarehouseCapacity.cs:1381](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L1381) | SpdMain_ComboSelChange | 1381, 1382 | dtWarehouseTemp.Rows[0] SCM_SITE_ID, STAGE |
| [SCP0133_WarehouseCapacity.cs:1421](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L1421) | SpdMain_ActiveSheetChanged | 1421 | btnItemId.Visible = false |
| [SCP0133_WarehouseCapacity.cs:1437](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L1437) | SpdMain_ActiveSheetChanged | 1437 | btnItemId.Visible = true |

## 4. Grid 구성
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0133_WarehouseCapacity.cs:412](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L412) | CreateSpread | 412, 413 | AddSheet Warehouse Capacity, Warehouse Item Mapping |
| [SCP0133_WarehouseCapacity.cs:415](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L415) | CreateSpread | 415, 418, 421 | GetSheetInfo 2회, ChangeSheet |
| [SCP0133_WarehouseCapacity.cs:432](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L432) | InitSpread | 432, 441 | 시트명 분기 InitSheet |
| [SCP0133_WarehouseCapacity.cs:451](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L451) | InitSpread | 451 | SetSheetHeaderColumnSCP(spreadInfo, 1, false, "") |
| [SCP0133_WarehouseCapacity.cs:461](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L461) | InitSpread | 461, 462 | ChangeSheet(0), ChangeActiveSheet(Warehouse Capacity) |
| [SCP0133_WarehouseCapacity.cs:471](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L471) | SetSpreadInit | 471, 472, 475 | ChangeSheet(0), InitSheet(0), SetSheetHeaderColumnSCP(siObj, 1, false, "") |
| [SCP0133_WarehouseCapacity.cs:515](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L515) | SetVisibleSheetColumns | 515 | GetCheckedListValue(CODE) → division |
| [SCP0133_WarehouseCapacity.cs:522](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L522) | SetVisibleSheetColumns | 522 | STOR_LOC_NAME 폭 80 표시(81_UC 포함) |
| [SCP0133_WarehouseCapacity.cs:526](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L526) | SetVisibleSheetColumns | 526 | STOR_LOC_NAME 폭 0 숨김(그 외) |
| [SCP0133_WarehouseCapacity.cs:560](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L560) | EditButton | 560 | GetSheetInfo(spdMain.Name, ActiveSheetIndex) |
| [SCP0133_WarehouseCapacity.cs:603](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L603) | FindData_Main | 603, 610 | 활성 시트별 ChangeSheet |
| [SCP0133_WarehouseCapacity.cs:619](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.cs#L619) | FindData_Main | 619 | GetCheckedListValue(CODE) |

## 5. Designer
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0133_WarehouseCapacity.Designer.cs:33](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.Designer.cs#L33) | 필드 선언 | 33~61 | 컨트롤 29개 |
| [SCP0133_WarehouseCapacity.Designer.cs:102](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.Designer.cs#L102) | InitializeComponent | 102~105 | 컬럼 헤더 스타일 |
| [SCP0133_WarehouseCapacity.Designer.cs:131](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.Designer.cs#L131) | InitializeComponent | 131, 136 | spdMain Dock Fill, 1415x574 |
| [SCP0133_WarehouseCapacity.Designer.cs:410](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.Designer.cs#L410) | InitializeComponent | 410 | lblCombo1 "Division*" |
| [SCP0133_WarehouseCapacity.Designer.cs:561](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.Designer.cs#L561) | InitializeComponent | 561~566 | pnlCondition Dock Top, 1415x75, HidePanel |
| [SCP0133_WarehouseCapacity.Designer.cs:720](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0133_WarehouseCapacity/SCP0133_WarehouseCapacity.Designer.cs#L720) | InitializeComponent | 720 | this.Text "Integration PSI" |

=== FILE: web_components.md ===
# SCP0133 웹 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑
| AS-IS 컨트롤 | 유형 | 라벨 원문 | 라벨 줄 | 크기 | TO-BE 후보 |
|---|---|---|---:|---|---|
| cboDivision | UsrCombo | "Division*" | 410 | 181x20 | Wijmo ComboBox, 필수 |
| clbPlanGroup | UsrCheckedList | "Plan Group" | 652 | 181x21 | Wijmo MultiSelect |
| clbSite | UsrCheckedList | "SCM Site" | 706 | 194x21 | Wijmo MultiSelect |
| cboStage | UsrComboBox | "Stage" | 467 | 79x20 | Wijmo ComboBox |
| clbWarehouse | UsrCheckedList2 | "Name" | 524 | 191x21 | Wijmo MultiSelect |
| cboValid | UsrComboBox | "Valid" | 483 | 63x20 | Wijmo ComboBox, YesOrNo |
| dCalendar | UsrDateRangePicker3 | "Period*" | 499 | 210x22 | 기간 입력(시작, 끝), 필수 |
| txtItemId | UsrMultiLineEditor | "Model" | 539 | 154x21 | 여러 줄 입력 |
| btnItemId | UsrButton | "layoutControlItem1" | 554 | 33x25 | 모델 선택 팝업 버튼, 초기 숨김 |
| usrButton1 | UsrButton | 없음 | 없음 | 75x23 | 부모 없음, 표시 여부 확인 필요 |
| spdMain | FpSpread | 없음 | 없음 | 1415x574 | Wijmo FlexGrid + 시트 탭 2개 |
| pnlCondition | UsrConditionPanel | 없음 | 없음 | 1415x75 | 조회조건 영역, 접기 가능(HidePanel) |

- lblItemIdButton 라벨 원문 "layoutControlItem1" 은 기본 이름이 남은 값이며 화면 표시 여부 확인 필요
- 라벨 칸 폭: lblCombo1 250, lblPlanGroup 250, lblSite 500, lblWarehouse 250, lblStage 130, lblValid 110, lblPeriod 260, lblItemId 213, lblItemIdButton 37. 행, 열 위치는 Fact Pack 에 없음

## 2. 화면 배치
| 영역 | 컨트롤 | Dock | 크기 | 비율 |
|---|---|---|---|---:|
| 상 | pnlCondition > usrLayoutControl2 | Top > Fill | 1415x75 | 11.6% |
| 하 | spdMain | Fill | 1415x574 | 88.4% |

- props.csv 에 SplitContainer 없음. 상하 2단, 좌우 분할 없음
- 비율 = 75 : 574 (합 649)

## 3. 시트별 Grid 컬럼 (grid_effective 기준)
### 3-1. Warehouse Capacity (META+코드연결, 15컬럼)
| 컬럼 | 라벨 원문 | 필수 표시(*) | 표시 division |
|---|---|---|---|
| DIVISION_ID | Division* | Y | 14개 |
| OPMZ_PLAN_GR_ID | Plan Group* | Y | 14개 |
| SCM_SITE_ID | Site* | Y | 14개 |
| STAGE | Stage* | Y | 14개 |
| WH_NM | Warehouse Name* | Y | 14개 |
| MAX_CAPA | Max Capa* | Y | 14개 |
| FROM_YYYYMMDD | Valid From* | Y | 14개 |
| TO_YYYYMMDD | Valid To* | Y | 14개 |
| VALID_YN | Valid | N | 14개 |
| VALUE_DESCRIPTION | Description | N | 14개 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | N | 14개 |
| CREATED_BY | Create By | N | 14개 |
| CREATION_DATE | Creation Date | N | 14개 |
| LAST_UPDATED_BY | Last Update By | N | 14개 |
| LAST_UPDATE_DATE | Last Update Date | N | 14개 |

### 3-2. Warehouse Item Mapping (META+코드연결, 16컬럼)
| 컬럼 | 라벨 원문 | 필수 표시(*) | 표시 division |
|---|---|---|---|
| DIVISION_ID | Division* | Y | 14개 |
| OPMZ_PLAN_GR_ID | Plan Group* | Y | 14개 |
| SCM_SITE_ID | Site | N | 14개 |
| STAGE | Stage* | Y | 14개 |
| WH_NM | Warehouse Name* | Y | 14개 |
| ITEM_ID | Model* | Y | 14개 |
| STOR_PER | Storage Per* | Y | 14개 |
| STOR_LOC | Storage Loc | N | 14개 |
| STOR_LOC_NAME | Storage Loc | N | 81_UC 만 표시(코드 522/526줄) |
| VALID_YN | Valid | N | 14개 |
| VALUE_DESCRIPTION | Description | N | 14개 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | N | 14개 |
| CREATED_BY | Create By | N | 14개 |
| CREATION_DATE | Creation Date | N | 14개 |
| LAST_UPDATED_BY | Last Update By | N | 14개 |
| LAST_UPDATE_DATE | Last Update Date | N | 14개 |

- 컬럼 순서는 SCM_MST_SHEET_COLUMNS 정렬 값이 Fact Pack 에 없어 확인 필요
- 메타 규칙: 2개 시트 31행 전부 필수+기본, 선택 0
- STOR_LOC, STOR_LOC_NAME 라벨이 "Storage Loc" 으로 같음
- PRE_KEY_VALUES 는 메타상 표시 컬럼임. 실화면 표시 여부 확인 필요
- Warehouse Item Mapping 의 Site 만 * 없음, Warehouse Capacity 의 Site* 와 다름

### 3-3. division별 표시 컬럼 수
| 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Warehouse Capacity | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 |
| Warehouse Item Mapping (grid_effective) | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 |
| Warehouse Item Mapping (코드 526줄 반영) | 15 | 15 | 15 | 15 | 15 | 15 | 16 | 15 | 15 | 15 | 15 | 15 | 15 | 15 |

- grid_effective 는 IndexOf 분기를 평가하지 않아 16 으로 집계함. 실행 확인 필요

## 4. 시트 연결 규칙
| 항목 | 내용 |
|---|---|
| 시트 관계 | spdMain 1개에 탭 2개. 마스터-디테일 연결 없음 |
| 첫 활성 시트 | Warehouse Capacity (InitSpread:462) |
| 조회 | FindData_Main 이 활성 시트만 조회함(603, 610줄 분기) |
| 시트 전환 | ActiveSheetChanged 에서 GetSearchInfo 재호출, btnItemId 표시 전환(1421, 1437) |
| 붙여넣기 | Plan Group 이름 → CODE 변환(1294), dtWarehouseTemp 의 SCM_SITE_ID, STAGE 읽음(1309, 1310) |
| 콤보 선택 | dtWarehouseTemp 의 SCM_SITE_ID, STAGE 읽음(1381, 1382) |

=== FILE: oracle_migration.md ===
# SCP0133 Oracle 전환

## 1. 호출 SP 인벤토리
| SP | 호출 위치 | 구분 | 참조 테이블 | EXEC 체인 |
|---|---|---|---|---|
| SCP0133_GET_SEARCH_INFO | GetSearchInfo:250 | 조회 | SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCP_OPMZ_WAREHOUSE_CAPACITY, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_MST_FINAL_ITEM, 임시 테이블 #SCM_SITE(INSERT/SELECT) | 없음 |
| SCP0133_GET_WAREHOUSE_CAPACITY | FindData_Main:644 | 조회 | SCP_OPMZ_WAREHOUSE_CAPACITY | 없음, STRING_SPLIT 참조 |
| SCP0133_GET_WAREHOUSE_ITEM_MAPPING | FindData_Main:644 | 조회 | SCP_OPMZ_WAREHOUSE_ITEM_MAPPING | 없음, STRING_SPLIT 참조 |
| SCP0133_SAVE_WAREHOUSE_CAPACITY | SaveData_WhCapa:878 | 저장 | SCP_OPMZ_WAREHOUSE_CAPACITY(SELECT/INSERT/UPDATE/DELETE), SCM_SYS_LOG_BATCH(INSERT) | PR_SCM_SYS_LOG_BATCH, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조 |
| SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING | SaveData_ItemMapping:1071 | 저장 | SCP_OPMZ_WAREHOUSE_ITEM_MAPPING(SELECT/INSERT/UPDATE/DELETE), SCM_SYS_LOG_BATCH(INSERT) | PR_SCM_SYS_LOG_BATCH, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조 |

- FoxQuery 키 접두어 SCP, SP 5개 MATCH
- DB 보강 정보 없음

## 2. 공통코드 분기
| 호출 | 경로 | code | 테이블 |
|---|---|---|---|
| biz:CommonData.YesOrNo | InitControls:184 UsrComboBox.DataBind → Data.Common → Data.CallBizData | Type.YesOrNo | 확인 필요 |
| biz:CommonData.YesOrNo | 필드 dtValidYn:52 Data.Common → Data.CallBizData | Type.YesOrNo | 확인 필요 |

- CallBizData 가 읽는 테이블은 Fact Pack 에 없음
- SCM_ADM_LOOKUP_MASTER_DETAIL 은 SCP0133_GET_SEARCH_INFO 안에서만 참조함

## 3. FoxQuery 미등록, 직접 호출 SP
| 구분 | 건수 |
|---|---:|
| FoxQuery 미등록 | 0 |
| 코드 직접 SQL | 0 |
| 주석 처리됨 | 0 |

## 4. Oracle 전환 확인 포인트
| 번호 | 대상 SP | 항목 | 내용 |
|---:|---|---|---|
| 1 | SCP0133_GET_WAREHOUSE_CAPACITY, SCP0133_GET_WAREHOUSE_ITEM_MAPPING | STRING_SPLIT | MSSQL 함수. 절대 금지 ⑩ 대상, Oracle 분할 방식으로 교체함 |
| 2 | SCP0133_GET_SEARCH_INFO | #SCM_SITE | 임시 테이블 INSERT 후 SELECT. GTT 또는 WITH 절로 교체함 |
| 3 | SCP0133_SAVE_WAREHOUSE_CAPACITY, SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | 배열 분할 참조. Oracle 쪽 대응 객체 존재 여부 확인 필요 |
| 4 | SAVE 2종 | PR_SCM_SYS_LOG_BATCH | 로그 SP EXEC. Oracle 이관 여부 확인 필요 |
| 5 | SAVE 2종 | SELECT/INSERT/UPDATE/DELETE 1개 SP 안에 묶음 | 행 상태 구분 값과 PRE_KEY_VALUES 컬럼의 키 변경 처리 방식 확인 필요 |
| 6 | 5종 | SP 본문 | Fact Pack 에 본문 없음. DATEADD, ISNULL, GETDATE 등 잔존 여부는 원문 확인 필요 |

## 5. 난이도 근거
| 항목 | 값 |
|---|---:|
| SP 수 | 5 |
| STRING_SPLIT 참조 SP | 2 |
| 임시 테이블 사용 SP | 1 |
| 배열 분할 참조 SP | 2 |
| 하위 EXEC SP | 1 (PR_SCM_SYS_LOG_BATCH) |
| 쓰기 대상 테이블 | 3 (SCP_OPMZ_WAREHOUSE_CAPACITY, SCP_OPMZ_WAREHOUSE_ITEM_MAPPING, SCM_SYS_LOG_BATCH) |

- SP 본문 줄 수가 Fact Pack 에 없어 등급 판정은 확인 필요

=== FILE: tobe_design.md ===
# SCP0133 TO-BE 설계 입력

## 1. 조회조건
| 순번 | 라벨 원문 | AS-IS 컨트롤 | 입력 형태 | 필수 | 연쇄 |
|---:|---|---|---|---|---|
| 1 | Division* | cboDivision | 단일 선택 | Y | 변경 시 ClbDivision_SelectedIndexChanged |
| 2 | Plan Group | clbPlanGroup | 다중 선택 | N | 변경 시 CboPlanGroup_SelectedIndexChanged |
| 3 | SCM Site | clbSite | 다중 선택 | N | RefreshSiteByDivision:355, RefreshSiteByPlanGroup:338 |
| 4 | Stage | cboStage | 단일 선택 | N | RefreshStageByDivision:378 |
| 5 | Name | clbWarehouse | 다중 선택 | N | RefreshWarehouse:387, 393 |
| 6 | Valid | cboValid | 단일 선택, YesOrNo | N | 없음 |
| 7 | Period* | dCalendar | 기간 | Y | 없음 |
| 8 | Model | txtItemId + btnItemId | 여러 줄 입력 + 팝업 | N | btnItemId 초기 숨김, 시트 전환 시 표시 전환 |

- Refresh 메서드 5종과 핸들러 2종의 호출 관계, 데이터 출처는 확인 필요
- 조회조건별 SP 파라미터 매핑은 Fact Pack 에 없음

## 2. 액션별 호출 API 후보
| 액션 | AS-IS 경로 | SP | TO-BE API 후보 |
|---|---|---|---|
| 화면 진입 | Form_Load > InitControls | biz:CommonData.YesOrNo | 공통코드 조회 API |
| 시트 전환 | SpdMain_ActiveSheetChanged > GetSearchInfo | SCP0133_GET_SEARCH_INFO | 조회조건 목록 조회 1건 |
| 조회(Warehouse Capacity) | FindButton > FindData_Main | SCP0133_GET_WAREHOUSE_CAPACITY | 시트 1 조회 1건 |
| 조회(Warehouse Item Mapping) | FindButton > FindData_Main | SCP0133_GET_WAREHOUSE_ITEM_MAPPING | 시트 2 조회 1건 |
| 저장(Warehouse Capacity) | SaveButton > SaveData_WhCapa | SCP0133_SAVE_WAREHOUSE_CAPACITY | 시트 1 저장 1건, 저장 후 GetSearchInfo 재호출 |
| 저장(Warehouse Item Mapping) | SaveButton > SaveData_ItemMapping | SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING | 시트 2 저장 1건, 저장 후 FindData_Main 재조회 |
| 모델 선택 | btnItemId_Click | 없음 | 모델 팝업, 결과를 txtItemId 에 넣음(1361) |
| 붙여넣기 | SpdMain_ClipboardPasted | 없음 | FE 처리. Plan Group 이름 → CODE 변환, Site, Stage 값 읽기 |
| Grid 콤보 선택 | SpdMain_ComboSelChange | 없음 | FE 처리. Site, Stage 값 읽기 |

- API 경로, 메서드명은 미확정. SP 1개당 API 1개 기준 후보임

## 3. division별 Grid 변형 요약
| 시트 | 변형 | 대상 division |
|---|---|---|
| Warehouse Capacity | 없음, 15컬럼 | 14개 |
| Warehouse Item Mapping | STOR_LOC_NAME 표시(폭 80), 16컬럼 | 81_UC |
| Warehouse Item Mapping | STOR_LOC_NAME 숨김(폭 0), 15컬럼 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC |

- 판정식 원문: division.IndexOf("81_UC") >= 0 (SetVisibleSheetColumns:522)
- 컬럼 정의는 SCM_MST_SHEET_COLUMNS 31행을 메타로 이관함

## 4. 권한(C/R/U/D) 관련 사실
| 항목 | 값 |
|---|---|
| TB_FX_ProgramInfo | 1행 |
| TB_FX_MenuItemInfo | 1행 |
| TB_FX_GroupMenuAuth | 3행, 권한 값 확인 필요 |
| TB_FX_Favorite | 1행 |
| R | FindButton → GET SP 2종 |
| C/U/D | SaveButton → SAVE SP 2종, 각 SP 안에 INSERT, UPDATE, DELETE 있음 |
| 편집 | EditButton:560 존재, 동작 확인 필요 |

- 행 추가, 삭제 버튼과 행 상태 구분 방식은 Fact Pack 에 없음

## 5. 미확정 사항
| 번호 | 항목 |
|---:|---|
| 1 | 화면명. 폼 Text "Integration PSI" 와 Warehouse Capacity 중 메뉴 기준 이름 확인 필요 |
| 2 | FindData_Main:644 에서 SP 2개를 고르는 조건 |
| 3 | GetSearchInfo 결과(dtPlanGroup, dtWarehouseTemp 연결 여부)와 조회조건 연쇄 데이터 출처 |
| 4 | btnItemId 표시 조건(1437줄) |
| 5 | Grid 컬럼 순서, 편집 가능 여부, 콤보 데이터(CELL_COMBO_DATA_TYPE) 값 |
| 6 | PRE_KEY_VALUES 컬럼 표시 여부와 키 변경 저장 방식 |
| 7 | dsdmMain, dsdmExcept 정체와 SpdMain_Changed 동작 |
| 8 | usrButton1 사용 여부 |
| 9 | YesOrNo 공통코드 원천 테이블 |
| 10 | TB_FX_GroupMenuAuth 3행 권한 값 |

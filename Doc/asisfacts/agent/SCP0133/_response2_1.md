=== FILE: business_analysis.md ===
# SCP0133 업무분석서

## 1. 업무 목적, 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0133 |
| 클래스 | SCP0133_WarehouseCapacity |
| 폼 Text 원문 | "Integration PSI" (Designer.cs:720) |
| 메뉴명 | 확인 필요. TB_FX_MenuItemInfo 1행 대조 필요 |
| 업무 대상 | 창고 Capacity 마스터(SCP_OPMZ_WAREHOUSE_CAPACITY), 창고 모델 매핑 마스터(SCP_OPMZ_WAREHOUSE_ITEM_MAPPING) 조회, 저장 |
| 시트 | Warehouse Capacity, Warehouse Item Mapping. spdMain 1개에 시트 2개 |
| 범위 | 조회 2종, 저장 2종, 조회조건 목록 조회 1종, YesOrNo 공통코드 1종 |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.csproj, .sln 미등록, current 로 취급함 |
| 주석 처리 호출 | 0건 |

## 2. 사용자 시나리오

| 순번 | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 열기 | Form_Load > InitControls. 184줄 DataBind 로 biz:CommonData.YesOrNo 조회. 228줄 btnItemId.Visible = false | 조회조건 표시, btnItemId 숨김. InitSpread:462 에서 Warehouse Capacity 시트 활성. InitSpread 호출 위치 확인 필요 |
| 2 | Division 변경 | cboDivision SelectedIndexChanged → ClbDivision_SelectedIndexChanged | 하위 조건 갱신 여부 확인 필요 |
| 3 | Plan Group 변경 | clbPlanGroup SelectedIndexChanged → CboPlanGroup_SelectedIndexChanged | 하위 조건 갱신 여부 확인 필요 |
| 4 | Warehouse Capacity 시트에서 조회 | FindButton > FindData_Main. 603줄 ChangeSheet(Warehouse Capacity). 644줄 SCP.SCP0133_GET_WAREHOUSE_CAPACITY 호출 | 시트에 SCP_OPMZ_WAREHOUSE_CAPACITY 조회 결과 표시 |
| 5 | Warehouse Item Mapping 시트 탭 선택 | SpdMain_ActiveSheetChanged > GetSearchInfo:250, SCP.SCP0133_GET_SEARCH_INFO 호출. btnItemId.Visible 1421줄 false, 1437줄 true | 조회조건 목록 갱신, btnItemId 표시 전환. 1437줄 조건 확인 필요 |
| 6 | Warehouse Item Mapping 시트에서 조회 | FindButton > FindData_Main. 610줄 ChangeSheet(Warehouse Item Mapping). 644줄 SCP.SCP0133_GET_WAREHOUSE_ITEM_MAPPING 호출 | 시트에 SCP_OPMZ_WAREHOUSE_ITEM_MAPPING 조회 결과 표시 |
| 7 | btnItemId 클릭 | btnItemId_Click. 1361줄 txtItemId.Text = itemId | 선택한 모델이 txtItemId 에 입력됨. 팝업 화면명 확인 필요 |
| 8 | 그리드에 붙여넣기 | SpdMain_ClipboardPasted. 1294줄 dtPlanGroup 에서 NAME 이 셀 Text 와 같은 행의 CODE 읽음. 1309, 1310줄 dtWarehouseTemp.Rows[0] 의 SCM_SITE_ID, STAGE 읽음 | Plan Group 이름이 CODE 로 바뀜. 값을 쓰는 셀 위치 확인 필요 |
| 9 | 그리드 콤보 선택 | SpdMain_ComboSelChange. 1381, 1382줄 dtWarehouseTemp.Rows[0] 의 SCM_SITE_ID, STAGE 읽음 | Site, Stage 값 반영 위치 확인 필요 |
| 10 | Warehouse Capacity 저장 | SaveButton > SaveData_WhCapa:878, SCP.SCP0133_SAVE_WAREHOUSE_CAPACITY 호출 → GetSearchInfo:250, SCP.SCP0133_GET_SEARCH_INFO 호출 | SCP_OPMZ_WAREHOUSE_CAPACITY 반영, 조회조건 목록 갱신 |
| 11 | Warehouse Item Mapping 저장 | SaveButton > SaveData_ItemMapping:1071, SCP.SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING 호출 → FindData_Main:644 재조회 | SCP_OPMZ_WAREHOUSE_ITEM_MAPPING 반영, 시트 재조회 |

- SaveButton 이 SaveData_WhCapa, SaveData_ItemMapping 중 하나를 고르는 조건은 확인 필요
- SaveData_WhCapa 뒤 FindData_Main 호출은 Fact Pack 에 없음

## 3. 업무 흐름도

```
[화면 열기]
  Form_Load → InitControls → biz:CommonData.YesOrNo (184줄)
  → btnItemId 숨김 (228줄)
  → 첫 활성 시트 Warehouse Capacity (InitSpread:461, 462)

[조회조건 입력]
  cboDivision 변경 → ClbDivision_SelectedIndexChanged
  clbPlanGroup 변경 → CboPlanGroup_SelectedIndexChanged
  Refresh 메서드 5종(RefreshPlanGroupByDivision:325, RefreshSiteByPlanGroup:338,
  RefreshSiteByDivision:355, RefreshStageByDivision:378, RefreshWarehouse:387/393) 호출 관계 확인 필요

[시트 전환]
  spdMain ActiveSheetChanged → SpdMain_ActiveSheetChanged
  → GetSearchInfo:250 → SCP.SCP0133_GET_SEARCH_INFO
  → btnItemId.Visible false(1421) 또는 true(1437)

[조회]
  FindButton → FindData_Main
  → 활성 시트 = "Warehouse Capacity" : ChangeSheet 603줄 → SCP.SCP0133_GET_WAREHOUSE_CAPACITY (644줄)
  → 그 외 : ChangeSheet 610줄 → SCP.SCP0133_GET_WAREHOUSE_ITEM_MAPPING (644줄)

[저장]
  SaveButton → SaveData_WhCapa:878 → SCP.SCP0133_SAVE_WAREHOUSE_CAPACITY → GetSearchInfo:250 → SCP.SCP0133_GET_SEARCH_INFO
  SaveButton → SaveData_ItemMapping:1071 → SCP.SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING → FindData_Main:644 → GET SP 2종 중 1종
```

## 4. 업무 규칙

| 번호 | 구분 | 규칙 | 근거 |
|---:|---|---|---|
| 1 | 조회 분기 | 활성 시트명이 "Warehouse Capacity" 이면 Warehouse Capacity 시트로 ChangeSheet 함. 그 외는 Warehouse Item Mapping 시트로 ChangeSheet 함 | grid_code FindData_Main:603, 610 |
| 2 | 조회 분기 | 644줄 1곳에 SCP0133_GET_WAREHOUSE_CAPACITY, SCP0133_GET_WAREHOUSE_ITEM_MAPPING 2개가 매칭됨. 분기와 SP 선택 연결은 확인 필요 | endpoints.csv 644 |
| 3 | 조회 파라미터 | FindData_Main:619 에서 GetCheckedListValue 로 체크 목록 CODE 를 읽음. 대상 컨트롤, SP 파라미터 매핑 확인 필요 | 4-2 표 |
| 4 | 조회 파라미터 | SCP0133_GET_WAREHOUSE_CAPACITY, SCP0133_GET_WAREHOUSE_ITEM_MAPPING 이 STRING_SPLIT 를 참조함. 분할 대상 파라미터, 구분 문자 확인 필요 | endpoints.csv |
| 5 | 필수값(조회) | 라벨 원문에 * 표시가 있는 조건은 "Division*"(cboDivision), "Period*"(dCalendar) 2개임. 검증 코드, 메시지 확인 필요 | props.csv 410, 499 |
| 6 | 필수값(그리드) | Warehouse Capacity 라벨 * 컬럼 8개: DIVISION_ID, OPMZ_PLAN_GR_ID, SCM_SITE_ID, STAGE, WH_NM, MAX_CAPA, FROM_YYYYMMDD, TO_YYYYMMDD | grid_effective.csv |
| 7 | 필수값(그리드) | Warehouse Item Mapping 라벨 * 컬럼 7개: DIVISION_ID, OPMZ_PLAN_GR_ID, STAGE, WH_NM, ITEM_ID, STOR_PER. SCM_SITE_ID 는 라벨 "Site" 로 * 없음 | grid_effective.csv |
| 8 | 날짜 | Warehouse Capacity 유효기간 컬럼은 FROM_YYYYMMDD("Valid From*"), TO_YYYYMMDD("Valid To*") 임. 저장 형식, 기간 겹침 검증은 SP 본문 확인 필요 | grid_effective.csv |
| 9 | 날짜 | 조회 기간은 dCalendar(UsrDateRangePicker3) 시작, 끝 2값임. SP 파라미터 이름 확인 필요 | controls.csv 40 |
| 10 | division 표시 | Warehouse Item Mapping 시트에서 division 문자열에 "81_UC" 가 들어 있으면 STOR_LOC_NAME 을 폭 80 으로 표시함. 그 외는 폭 0 으로 숨김 | SetVisibleSheetColumns:522, 526 |
| 11 | division 표시 | 522줄 판정식 원문 `division.IndexOf("81_UC") >= 0`. EE_UC 는 "81_UC" 를 포함하지 않아 숨김 처리됨 | grid_code.csv 522 |
| 12 | 붙여넣기 변환 | Plan Group 셀에 붙여넣은 값은 dtPlanGroup 의 NAME 과 비교해 같은 행의 CODE 로 바뀜 | meta_reads.csv 1294 |
| 13 | 붙여넣기, 콤보 | dtWarehouseTemp 첫 행의 SCM_SITE_ID, STAGE 를 읽음. dtWarehouseTemp 를 채우는 위치 확인 필요 | meta_reads.csv 1309, 1310, 1381, 1382 |
| 14 | 저장 | SCP0133_SAVE_WAREHOUSE_CAPACITY 가 SCP_OPMZ_WAREHOUSE_CAPACITY 에 SELECT, INSERT, UPDATE, DELETE 를 실행함. 행 상태별 분기 조건 확인 필요 | endpoints.csv 878 |
| 15 | 저장 | SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING 이 SCP_OPMZ_WAREHOUSE_ITEM_MAPPING 에 SELECT, INSERT, UPDATE, DELETE 를 실행함. 행 상태별 분기 조건 확인 필요 | endpoints.csv 1071 |
| 16 | 저장 | 저장 SP 2종이 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 을 참조함. 다건 값 분할 방식 확인 필요 | endpoints.csv |
| 17 | 저장 로그 | 저장 SP 2종이 PR_SCM_SYS_LOG_BATCH 를 EXEC 하고 SCM_SYS_LOG_BATCH 에 INSERT 함 | endpoints.csv |
| 18 | 키 변경 | 시트 2개에 PRE_KEY_VALUES 컬럼이 있음. 키 변경 저장에 쓰는지 SP 본문 확인 필요 | grid_effective.csv |

## 5. 데이터 흐름

| 엔드포인트 | SP | 호출 위치 | 읽기 | 쓰기 |
|---|---|---|---|---|
| biz:CommonData.YesOrNo | 없음. Data.Common → Data.CallBizData | InitControls:184, 필드 dtValidYn:52 | 확인 필요 | 없음 |
| SCP.SCP0133_GET_SEARCH_INFO | SCP0133_GET_SEARCH_INFO | GetSearchInfo:250 | SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCP_OPMZ_WAREHOUSE_CAPACITY, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_MST_FINAL_ITEM, #SCM_SITE | #SCM_SITE 임시 테이블 INSERT |
| SCP.SCP0133_GET_WAREHOUSE_CAPACITY | SCP0133_GET_WAREHOUSE_CAPACITY | FindData_Main:644 | SCP_OPMZ_WAREHOUSE_CAPACITY, STRING_SPLIT 참조 | 없음 |
| SCP.SCP0133_GET_WAREHOUSE_ITEM_MAPPING | SCP0133_GET_WAREHOUSE_ITEM_MAPPING | FindData_Main:644 | SCP_OPMZ_WAREHOUSE_ITEM_MAPPING, STRING_SPLIT 참조 | 없음 |
| SCP.SCP0133_SAVE_WAREHOUSE_CAPACITY | SCP0133_SAVE_WAREHOUSE_CAPACITY | SaveData_WhCapa:878 | SCP_OPMZ_WAREHOUSE_CAPACITY, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조 | SCP_OPMZ_WAREHOUSE_CAPACITY INSERT, UPDATE, DELETE. PR_SCM_SYS_LOG_BATCH EXEC, SCM_SYS_LOG_BATCH INSERT |
| SCP.SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING | SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING | SaveData_ItemMapping:1071 | SCP_OPMZ_WAREHOUSE_ITEM_MAPPING, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조 | SCP_OPMZ_WAREHOUSE_ITEM_MAPPING INSERT, UPDATE, DELETE. PR_SCM_SYS_LOG_BATCH EXEC, SCM_SYS_LOG_BATCH INSERT |

- 엔드포인트 이름은 화면설계서 §5, 단위테스트 근거 열과 같음
- 호출 경로별 진입점: SCP.SCP0133_GET_SEARCH_INFO 는 SpdMain_ActiveSheetChanged, SaveData_WhCapa 2곳. GET SP 2종은 FindButton, SaveData_ItemMapping 2곳

## 6. division, 권한별 변형

| 구분 | 대상 | 내용 | 근거 |
|---|---|---|---|
| division | Warehouse Capacity | 14개 division 15컬럼, 변형 없음 | grid_effective.csv |
| division | Warehouse Item Mapping | 81_UC 16컬럼. STOR_LOC_NAME 폭 80 표시 | SetVisibleSheetColumns:522 |
| division | Warehouse Item Mapping | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 15컬럼. STOR_LOC_NAME 폭 0 숨김 | SetVisibleSheetColumns:526 |
| division | 판정 값 | SetVisibleSheetColumns:515 GetCheckedListValue 결과를 씀. 여러 division 선택 때 문자열 형태 확인 필요 | 4-2 표 |
| division | 집계 차이 | grid_effective.csv 는 IndexOf 분기를 평가하지 않아 Warehouse Item Mapping 을 14개 division 16 으로 집계함. 실행 확인 필요 | grid_effective.csv |
| 권한 | TB_FX_ProgramInfo | 1행 | DB 메타 |
| 권한 | TB_FX_MenuItemInfo | 1행 | DB 메타 |
| 권한 | TB_FX_GroupMenuAuth | 3행. 그룹별 권한 값 확인 필요 | DB 메타 |
| 권한 | TB_FX_Favorite | 1행 | DB 메타 |
| 권한 | R | FindButton → GET SP 2종 | flow.csv |
| 권한 | C, U, D | SaveButton → SAVE SP 2종. SP 안에 INSERT, UPDATE, DELETE 있음 | flow.csv |
| 권한 | 편집 | EditButton:560 에서 GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) 호출. 동작 확인 필요 | grid_code.csv 560 |

## 7. 외부 인터페이스

- Fact Pack 에 외부 시스템 인터페이스 없음
- PR_SCM_SYS_LOG_BATCH, SCM_SYS_LOG_BATCH 는 내부 실행 로그임

## 8. 미확정, 확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | 화면명. 폼 Text "Integration PSI" 와 클래스명 WarehouseCapacity 불일치. 메뉴명 대조 필요 | Designer.cs:720 |
| 2 | FindData_Main:644 1곳에서 SP 2개를 고르는 조건 | endpoints.csv 644 |
| 3 | SaveButton 이 SaveData_WhCapa, SaveData_ItemMapping 을 고르는 조건 | flow.csv |
| 4 | Refresh 메서드 5종 데이터 출처. 엔드포인트 매칭 없음 | 4-2 표 |
| 5 | ClbDivision_SelectedIndexChanged, CboPlanGroup_SelectedIndexChanged 본문 호출 메서드 | events.csv 480, 481 |
| 6 | dtPlanGroup, dtWarehouseTemp 를 채우는 위치와 GetSearchInfo:250 결과 연결 | meta_reads.csv |
| 7 | btnItemId.Visible = true(1437줄) 조건 | props.csv 1437 |
| 8 | 필드 dtValidYn:52 YesOrNo 사용처. 진입점 미연결 | flow.csv unreached |
| 9 | 184줄 DataBind 대상 UsrComboBox. cboValid, cboStage 2개 중 미확인 | 4-2 표 |
| 10 | YesOrNo 공통코드 원천 테이블 | endpoints.csv 184 |
| 11 | 조회조건별 SP 파라미터 매핑 | Fact Pack 에 없음 |
| 12 | 저장 SP 2종 행 상태 분기, 검증 조건, 오류 메시지 | SP 본문 미수집 |
| 13 | PRE_KEY_VALUES 용도 | grid_effective.csv |
| 14 | TB_FX_GroupMenuAuth 3행 권한 값 | DB 메타 |
| 15 | dsdmMain, dsdmExcept 유형, 생성 위치 | InitEvent:497, 500 |

=== FILE: screen_design.md ===
# SCP0133 화면설계서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0133 |
| 화면명 | 확인 필요. 폼 Text 원문 "Integration PSI", 클래스 SCP0133_WarehouseCapacity |
| 메뉴 위치 | 확인 필요. TB_FX_MenuItemInfo 1행 |
| 도메인 | SCP |
| 시트 | Warehouse Capacity, Warehouse Item Mapping |
| 그리드 구성 | META(SCM_MST_SHEET_COLUMNS 31행) + 코드 표시 변경 2곳(SetVisibleSheetColumns:522, 526) |

## 2. 화면 레이아웃

### 2-1. 분할 트리

- props.csv 에 SplitContainer 없음. 좌우 분할 없음
- Dock 구성: pnlCondition Top, spdMain Fill. 상하 2단
- 비율: 상 75, 하 574, 합 649 기준 상 11.6%, 하 88.4%

```
this  SCP0133_WarehouseCapacity, Text "Integration PSI"
├─ pnlCondition        UsrConditionPanel, Dock Top, 1415x75, UsrPanelType HidePanel   [상 11.6%]
│   └─ usrLayoutControl2   UsrLayoutControl, Dock Fill, 1415x75, Text "usrLayoutControl2"
│       ├─ cboDivision     UsrCombo            181x20   ← lblCombo1 "Division*"        250x29
│       ├─ clbPlanGroup    UsrCheckedList      181x21   ← lblPlanGroup "Plan Group"    250x29
│       ├─ clbSite         UsrCheckedList      194x21   ← lblSite "SCM Site"           500x29
│       ├─ cboStage        UsrComboBox          79x20   ← lblStage "Stage"             130x28
│       ├─ clbWarehouse    UsrCheckedList2     191x21   ← lblWarehouse "Name"          250x29
│       ├─ cboValid        UsrComboBox          63x20   ← lblValid "Valid"             110x28
│       ├─ dCalendar       UsrDateRangePicker3 210x22   ← lblPeriod "Period*"          260x30
│       ├─ txtItemId       UsrMultiLineEditor  154x21   ← lblItemId "Model"            213x29
│       └─ btnItemId       UsrButton            33x25   ← lblItemIdButton "layoutControlItem1" 37x29
├─ spdMain             FpSpread, Dock Fill, 1415x574                                   [하 88.4%]
│   ├─ spdMain_Sheet1  SheetView (Designer)
│   ├─ 시트 탭 "Warehouse Capacity"      AddSheet CreateSpread:412
│   └─ 시트 탭 "Warehouse Item Mapping"  AddSheet CreateSpread:413
└─ (부모 없음) usrButton1  UsrButton 75x23
```

- LayoutControlItem 9개, EmptySpaceItem 5개(emptySpaceItem5 85x58, emptySpaceItem6 10x58, emptySpaceItem4 280x58, emptySpaceItem1 10x58, emptySpaceItem8 20x28), layoutControlGroup2(1415x78) 는 controls.csv parent 가 비어 있음
- 라벨 항목의 행, 열 위치는 Fact Pack 에 없음. 위 트리 순서는 표시 순서와 무관함
- layoutControlGroup2 높이 78 이 pnlCondition 높이 75 보다 3 큼

### 2-2. 와이어프레임

```
+--------------------------------------------------------------------------------+
| pnlCondition (HidePanel)  1415 x 75                                    11.6%    |
|  Division* [cboDivision]   Plan Group [clbPlanGroup]   SCM Site [clbSite]       |
|  Stage [cboStage]   Name [clbWarehouse]   Valid [cboValid]                      |
|  Period* [dCalendar 시작 ~ 끝]   Model [txtItemId] [btnItemId]                  |
|  (항목 행, 열 배치 확인 필요)                                                    |
+--------------------------------------------------------------------------------+
| spdMain  1415 x 574                                                    88.4%    |
|  [Warehouse Capacity] [Warehouse Item Mapping]                                  |
|  +---------------------------------------------------------------------------+  |
|  | 활성 시트 그리드                                                            |  |
|  +---------------------------------------------------------------------------+  |
+--------------------------------------------------------------------------------+
  버튼 영역: FindButton, SaveButton, EditButton 은 프레임워크 버튼. controls.csv 에 없음
  팝업: btnItemId_Click 이 띄우는 모델 선택 팝업. 팝업 화면명 확인 필요
```

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(props.csv Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| pnlCondition | UsrConditionPanel | 없음 | Dock Top, HidePanel | 해당 없음 | 없음 | 접기 가능 조회조건 패널 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" (158줄) | Dock Fill | 해당 없음 | 없음 | 조회조건 레이아웃 |
| cboDivision | UsrCombo | "Division*" (410줄) | 확인 필요 | 필수(라벨 *) | SelectedIndexChanged → ClbDivision_SelectedIndexChanged | Wijmo ComboBox |
| clbPlanGroup | UsrCheckedList | "Plan Group" (652줄) | 확인 필요 | 아님 | SelectedIndexChanged → CboPlanGroup_SelectedIndexChanged | Wijmo MultiSelect |
| clbSite | UsrCheckedList | "SCM Site" (706줄) | 확인 필요 | 아님 | 없음 | Wijmo MultiSelect |
| cboStage | UsrComboBox | "Stage" (467줄) | 확인 필요 | 아님 | 없음 | Wijmo ComboBox |
| clbWarehouse | UsrCheckedList2 | "Name" (524줄) | 확인 필요 | 아님 | 없음 | Wijmo MultiSelect |
| cboValid | UsrComboBox | "Valid" (483줄) | 확인 필요. 184줄 YesOrNo DataBind 대상 여부 미확인 | 아님 | 없음 | Wijmo ComboBox |
| dCalendar | UsrDateRangePicker3 | "Period*" (499줄) | 확인 필요 | 필수(라벨 *) | 없음 | 기간 입력 시작, 끝 |
| txtItemId | UsrMultiLineEditor | "Model" (539줄) | 빈 값 확인 필요 | 아님 | btnItemId_Click 결과 입력(1361줄) | 여러 줄 입력 |
| btnItemId | UsrButton | "layoutControlItem1" (554줄) | Visible false(228줄) | 해당 없음 | Click → btnItemId_Click | 모델 선택 팝업 버튼 |
| usrButton1 | UsrButton | 없음 | 부모 없음 | 해당 없음 | 없음 | 사용 여부 확인 필요 |
| spdMain | FpSpread | 없음 | 첫 활성 시트 Warehouse Capacity(InitSpread:462) | 해당 없음 | 13건(§5) | Wijmo FlexGrid + 시트 탭 2개 |
| spdMain_Sheet1 | SheetView | 없음 | Designer 기본 시트 | 해당 없음 | 없음 | 해당 없음. 시트는 AddSheet 2개로 대체 여부 확인 필요 |

- 라벨 원문 "layoutControlItem1" 은 기본 이름이 남은 값. 화면 표시 여부 확인 필요
- 필수 표시는 라벨 * 기준임. 입력 검증 코드 미확인

## 4. 그리드 명세

- 출처는 SCM_MST_SHEET_COLUMNS 메타. 2개 시트 31행 필수+기본, 선택 0
- 타입(CELL_CONTROL_OBJECT_TYPE_CODE), 편집 가능 여부, 컬럼 순서는 메타 값이 Fact Pack 에 없어 확인 필요
- 헤더 스타일: InitializeComponent 102~105줄 HorizontalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced", VerticalAlignment General

### 4-1. Warehouse Capacity (15컬럼)

| 컬럼 | 헤더 원문 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| DIVISION_ID | Division* | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| OPMZ_PLAN_GR_ID | Plan Group* | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| SCM_SITE_ID | Site* | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| STAGE | Stage* | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| WH_NM | Warehouse Name* | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| MAX_CAPA | Max Capa* | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| FROM_YYYYMMDD | Valid From* | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| TO_YYYYMMDD | Valid To* | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| VALID_YN | Valid | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| VALUE_DESCRIPTION | Description | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | 확인 필요 | META | 14개 division 표시. 실화면 표시 확인 필요 | 확인 필요 |
| CREATED_BY | Create By | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| CREATION_DATE | Creation Date | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| LAST_UPDATED_BY | Last Update By | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 14개 division 표시 | 확인 필요 |

### 4-2. Warehouse Item Mapping (메타 16컬럼)

| 컬럼 | 헤더 원문 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| DIVISION_ID | Division* | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| OPMZ_PLAN_GR_ID | Plan Group* | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| SCM_SITE_ID | Site | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| STAGE | Stage* | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| WH_NM | Warehouse Name* | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| ITEM_ID | Model* | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| STOR_PER | Storage Per* | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| STOR_LOC | Storage Loc | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| STOR_LOC_NAME | Storage Loc | 확인 필요 | META + HARDCODED 표시 변경 | 81_UC 폭 80 표시(522줄), 나머지 13개 폭 0 숨김(526줄) | 확인 필요 |
| VALID_YN | Valid | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| VALUE_DESCRIPTION | Description | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | 확인 필요 | META | 14개 division 표시. 실화면 표시 확인 필요 | 확인 필요 |
| CREATED_BY | Create By | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| CREATION_DATE | Creation Date | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| LAST_UPDATED_BY | Last Update By | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 14개 division 표시 | 확인 필요 |

- STOR_LOC, STOR_LOC_NAME 헤더가 "Storage Loc" 으로 같음
- SCM_SITE_ID 헤더가 Warehouse Capacity "Site*", Warehouse Item Mapping "Site" 로 다름

### 4-3. division별 표시 컬럼 수

| 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Warehouse Capacity | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 |
| Warehouse Item Mapping (526줄 반영) | 15 | 15 | 15 | 15 | 15 | 15 | 16 | 15 | 15 | 15 | 15 | 15 | 15 | 15 |

- grid_effective.csv 는 IndexOf 분기를 평가하지 않아 Warehouse Item Mapping 을 14개 division 16 으로 집계함. 실행 확인 필요

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| this.Load | Form_Load | InitControls 호출. 184줄 DataBind, 208~214줄 row CODE, NAME 읽음, 228줄 btnItemId.Visible = false | biz:CommonData.YesOrNo | 콤보 바인딩, btnItemId 숨김 |
| cboDivision SelectedIndexChanged | ClbDivision_SelectedIndexChanged | 본문 확인 필요 | 없음 | 확인 필요 |
| clbPlanGroup SelectedIndexChanged | CboPlanGroup_SelectedIndexChanged | 본문 확인 필요 | 없음 | 확인 필요 |
| FindButton | FindData_Main | 활성 시트 = "Warehouse Capacity" 면 603줄 ChangeSheet | SCP.SCP0133_GET_WAREHOUSE_CAPACITY | Warehouse Capacity 시트 표시 |
| FindButton | FindData_Main | 그 외 610줄 ChangeSheet | SCP.SCP0133_GET_WAREHOUSE_ITEM_MAPPING | Warehouse Item Mapping 시트 표시 |
| SaveButton | SaveData_WhCapa | 878줄 저장 SP 호출 → GetSearchInfo:250 | SCP.SCP0133_SAVE_WAREHOUSE_CAPACITY, SCP.SCP0133_GET_SEARCH_INFO | SCP_OPMZ_WAREHOUSE_CAPACITY 반영, 조회조건 목록 갱신 |
| SaveButton | SaveData_ItemMapping | 1071줄 저장 SP 호출 → FindData_Main:644 | SCP.SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING, SCP.SCP0133_GET_WAREHOUSE_CAPACITY 또는 SCP.SCP0133_GET_WAREHOUSE_ITEM_MAPPING | SCP_OPMZ_WAREHOUSE_ITEM_MAPPING 반영, 재조회 |
| spdMain ActiveSheetChanged | SpdMain_ActiveSheetChanged | GetSearchInfo:250 호출. 1421줄 btnItemId.Visible = false, 1437줄 true | SCP.SCP0133_GET_SEARCH_INFO | 조회조건 목록 갱신, btnItemId 표시 전환 |
| spdMain ActiveSheetChanging | spdSub_ActiveSheetChanging | 본문 확인 필요 | 없음 | 확인 필요 |
| btnItemId Click | btnItemId_Click | 모델 선택 후 1361줄 txtItemId.Text = itemId | 없음 | txtItemId 입력 |
| spdMain ClipboardPasted | SpdMain_ClipboardPasted | 1294줄 dtPlanGroup NAME → CODE. 1309, 1310줄 dtWarehouseTemp.Rows[0] SCM_SITE_ID, STAGE 읽음 | 없음 | 셀 값 반영 위치 확인 필요 |
| spdMain ComboSelChange | SpdMain_ComboSelChange | 1381, 1382줄 dtWarehouseTemp.Rows[0] SCM_SITE_ID, STAGE 읽음 | 없음 | 셀 값 반영 위치 확인 필요 |
| spdMain TopChange | SpdMain_TopChange | 본문 확인 필요 | 없음 | 확인 필요 |
| spdMain CellClick | spdMain_CellClick | 본문 확인 필요 | 없음 | 확인 필요 |
| spdMain CellDoubleClick | SpdMain_CellDoubleClick | 본문 확인 필요 | 없음 | 확인 필요 |
| spdMain EditChange | SpdMain_EditChange | 본문 확인 필요 | 없음 | 확인 필요 |
| spdMain EditModeOff | SpdMain_EditModeOff | 본문 확인 필요 | 없음 | 확인 필요 |
| dsdmMain Changed | SpdMain_Changed | 본문 확인 필요 | 없음 | 확인 필요 |
| dsdmExcept Changed | SpdMain_Changed | 본문 확인 필요 | 없음 | 확인 필요 |
| EditButton | EditButton | 560줄 GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) | 없음 | 확인 필요 |

- 배선 15건, 핸들러 14종. SpdMain_Changed 가 dsdmMain, dsdmExcept 2곳에 연결됨
- 핸들러 이름 접두어가 컨트롤과 다름: cboDivision → ClbDivision_*, clbPlanGroup → CboPlanGroup_*, spdMain → spdSub_ActiveSheetChanging
- SetVisibleSheetColumns 호출 위치 확인 필요
- FindData_Main:644 분기와 SP 선택 연결, SaveButton 의 저장 메서드 선택 조건 확인 필요

## 6. 검증, 메시지

| 대상 | 내용 |
|---|---|
| cboDivision | 라벨 "Division*". 미입력 검증 코드, 메시지 원문 확인 필요 |
| dCalendar | 라벨 "Period*". 시작 > 끝 검증, 메시지 원문 확인 필요 |
| Warehouse Capacity 필수 컬럼 | 헤더 * 8개. 저장 전 검증 위치(FE 또는 SP) 확인 필요 |
| Warehouse Item Mapping 필수 컬럼 | 헤더 * 6개(Division*, Plan Group*, Stage*, Warehouse Name*, Model*, Storage Per*). 검증 위치 확인 필요 |
| 저장 SP 오류 | SCP0133_SAVE_WAREHOUSE_CAPACITY, SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING 오류 반환 형식 확인 필요 |
| 메시지 코드 | Fact Pack 에 메시지 원문 없음 |

## 7. 권한

| 구분 | 사실 |
|---|---|
| C, U, D | SaveButton → SCP.SCP0133_SAVE_WAREHOUSE_CAPACITY, SCP.SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING. SP 안에 INSERT, UPDATE, DELETE 있음 |
| R | FindButton → SCP.SCP0133_GET_WAREHOUSE_CAPACITY, SCP.SCP0133_GET_WAREHOUSE_ITEM_MAPPING |
| 메뉴 권한 | TB_FX_GroupMenuAuth 3행. 권한 값 확인 필요 |
| 프로그램 등록 | TB_FX_ProgramInfo 1행, TB_FX_MenuItemInfo 1행, TB_FX_Favorite 1행 |
| 행 추가, 삭제 | 버튼과 행 상태 구분 방식 Fact Pack 에 없음 |

## 8. To-Be 전환 메모

| 항목 | AS-IS | To-Be |
|---|---|---|
| 그리드 | spdMain FpSpread 1개 + 시트 2개 | Wijmo FlexGrid + 탭 2개. 탭 전환 때 조회조건 목록 조회 1건 |
| 컬럼 정의 | SCM_MST_SHEET_COLUMNS 31행, SetSheetHeaderColumnSCP | 컬럼 메타 31행 이관, 메타 기반 컬럼 생성 |
| division 컬럼 | `division.IndexOf("81_UC") >= 0` | STOR_LOC_NAME 표시 조건을 81_UC 포함 판정으로 옮김. EE_UC 숨김 유지 |
| 다중 선택 | UsrCheckedList, UsrCheckedList2 | Wijmo MultiSelect |
| 조건 패널 | UsrConditionPanel HidePanel | 접기 가능 조회조건 패널 |
| btnItemId | Visible 전환 228, 1421, 1437줄 | 시트 상태에 연결한 표시 여부. 조건 확인 후 확정 |
| STRING_SPLIT | GET SP 2종 참조 | Oracle 19c 에 없음. 분할 함수 또는 컬렉션으로 변환 |
| #SCM_SITE | SCP0133_GET_SEARCH_INFO 임시 테이블 | GTT 또는 WITH 절로 변환 |
| SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | 저장 SP 2종 참조 | Oracle 대응 함수 존재 여부 확인 필요 |
| 저장 로그 | PR_SCM_SYS_LOG_BATCH, SCM_SYS_LOG_BATCH | Oracle 로그 SP 대응 유지 |
| 붙여넣기 | dtPlanGroup NAME → CODE 변환 | FlexGrid pasted 이벤트에서 같은 변환 |
| YesOrNo | biz:CommonData.YesOrNo | 공통코드 조회 API |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | 화면명, 메뉴 위치 |
| 2 | 조회조건 항목 행, 열 배치 |
| 3 | 그리드 컬럼 순서, 타입, 편집 가능 여부, CELL_COMBO_DATA_TYPE 값 |
| 4 | 핸들러 9종 본문 동작(ClbDivision_SelectedIndexChanged, CboPlanGroup_SelectedIndexChanged, SpdMain_TopChange, spdMain_CellClick, SpdMain_CellDoubleClick, spdSub_ActiveSheetChanging, SpdMain_EditChange, SpdMain_EditModeOff, SpdMain_Changed) |
| 5 | FindData_Main:644 SP 선택 조건, SaveButton 저장 메서드 선택 조건 |
| 6 | btnItemId 표시 조건(1437줄) |
| 7 | usrButton1 사용 여부 |
| 8 | dsdmMain, dsdmExcept 유형 |
| 9 | 184줄 DataBind 대상 컨트롤 |
| 10 | 검증 메시지 원문 |

=== FILE: unit_test.md ===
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

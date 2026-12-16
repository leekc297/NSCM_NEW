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

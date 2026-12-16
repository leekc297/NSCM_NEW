# SCP0001 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0001 |
| 명칭 | SCP0001_PlantSite (폼 Text 원문) |
| 메뉴 위치 | 확인 필요 |
| 화면 구성 | 상단 조회조건과 Plant Site 그리드, 하단 3개 시트 탭 그리드 |
| 그리드 | spdMain 1시트(Plant Site), spdSub 3시트(Location, Customer, Location(OSP)) |
| 그리드 구성 방식 | META(SCM_MST_SHEET_COLUMNS, PROGRAM_ID=SCP0001, 73행) + 코드 표시 변경 8건 |
| 팝업 | 추출 0건 |

## 2. 화면 레이아웃

```
this (SCP0001_PlantSite)
└─ splitContainer1  Dock=Fill  1192×649  Orientation=Horizontal  SplitterDistance=380
   ├─ Panel1 (상단)  높이 380 / 649 = 58.6%
   │  ├─ usrConditionPanel1  Dock=Top  1192×39  UsrPanelType=HidePanel   (Panel1 의 10.3%, 전체 6.0%)
   │  │  └─ usrLayoutControl1  Dock=Fill  1192×39  (layoutControlGroup1 1192×45)
   │  │     ├─ layoutControlItem1  223×25  "Division"      → clbDivision     175×21
   │  │     ├─ layoutControlItem2  236×25  "Plant Site"    → txtPlantSite    175×21
   │  │     ├─ layoutControlItem5  231×25  "Plant/Vendor"  → txtPlantVendor  150×21
   │  │     ├─ layoutControlItem3  274×25  "Outsourcing"   → cboOutsourcing  199×20
   │  │     ├─ layoutControlItem6   96×25  "Valid"         → cboValid         62×20
   │  │     ├─ emptySpaceItem1      91×25
   │  │     └─ emptySpaceItem3      21×25
   │  └─ spdMain  Dock=Fill  1192×341   (Panel1 의 89.7%, 전체 52.5%)
   │     └─ 시트: Plant Site  (spdMain_Sheet1)
   ├─ Splitter  649 - 380 - 265 = 4px (0.6%)
   └─ Panel2 (하단)  높이 265 / 649 = 40.8%
      └─ spdSub  Dock=Fill  1192×265
         └─ 시트 탭: Location | Customer | Location(OSP)  (spdSub_Sheet1)
```

```
+--------------------------------------------------------------------------------+
| [버튼 영역: 조회 / 편집 / 행추가 / 저장]  위치, 표시 버튼 확인 필요                    |
+--------------------------------------------------------------------------------+
| Division[clbDivision v] Plant Site[txtPlantSite] Plant/Vendor[txtPlantVendor]    |
| Outsourcing[cboOutsourcing v] Valid[cboValid v]          (좌우 순서 확인 필요)     |
+--------------------------------------------------------------------------------+
| spdMain  : Plant Site                                              58.6% 영역  |
|                                                                                |
+================================ splitter =======================================+
| [Location] [Customer] [Location(OSP)]                                          |
| spdSub                                                             40.8% 영역  |
+--------------------------------------------------------------------------------+
```

- 조회조건 항목 좌우 순서는 props.csv 에 Location 값이 없어 미확인임. 위 순서는 layoutControlItem 번호순임.
- 조회조건 항목 폭 합계 1172px (전체 1192px 의 98.3%). Division 18.7%, Plant Site 19.8%, Plant/Vendor 19.4%, Outsourcing 23.0%, Valid 8.1%, 빈칸 9.4%임.
- 버튼은 Designer 컨트롤에 없음. FindButton, SaveButton, EditButton, InsertRow 는 프레임워크 공통 툴바 메서드 재정의로 보고 표시 위치 확인 필요.

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(props.csv Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | UsrPanelType=HidePanel | 해당없음 | 없음 | 조회조건 영역 (접기 가능 여부 확인 필요) |
| usrLayoutControl1 | UsrLayoutControl | "usrLayoutControl1" | 해당없음 | 해당없음 | 없음 | 조회조건 레이아웃 |
| clbDivision | UsrCheckedList | "Division" | 목록 원천 미추출 | 확인 필요 | ClbDivision_SelectedIndexChanged (InitControls:275) | Wijmo MultiSelect |
| txtPlantSite | TextBox | "Plant Site" | 빈 값 | 확인 필요 | 없음 | Input |
| txtPlantVendor | TextBox | "Plant/Vendor" | 빈 값 | 확인 필요 | 없음 | Input |
| cboOutsourcing | UsrComboBox | "Outsourcing" | `biz:CommonData.YesOrNo` 목록, 선택값 미확인 | 확인 필요 | 없음 | Wijmo ComboBox |
| cboValid | UsrComboBox | "Valid" | `biz:CommonData.YesOrNo` 목록, 선택값 미확인 | 확인 필요 | 없음 | Wijmo ComboBox |
| spdMain | FpSpread | 없음 | Plant Site 시트 | 해당없음 | SpdMain_CellClick, SpdMain_CellDoubleClick, SpdMain_ComboSelChange, SpdMain_KeyPress, spdMainDsdm_Changed(dsdmMain) | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | Designer 기본 시트. Plant Site 시트와 관계 확인 필요 | 해당없음 | 없음 | 해당없음 |
| spdSub | FpSpread | 없음 | Location 시트 활성 (CreateSpread:343) | 해당없음 | spdSub_ActiveSheetChanging, spdSub_CellDoubleClick, SpdSub_ComboSelChange(2회 등록), spdSub_EditChange, spdSub_TopChange, spdSub_CellClick, SpdMain_KeyPress, SpdSub_ClipboardPasted, SpdSub_ActiveSheetChanged, shtCustomerDataModel_Changed(dsdm), Dsdm_Changed(dsdm) | 탭 + Wijmo FlexGrid 3개 |
| spdSub_Sheet1 | SheetView | 없음 | Designer 기본 시트. 하위 3개 시트와 관계 확인 필요 | 해당없음 | 없음 | 해당없음 |

- cboOutsourcing, cboValid 와 InitControls 266, 267줄 짝은 미확인임.
- Designer 120~123줄, 369~372줄은 열 머리글 스타일(HorizontalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced, VerticalAlignment General)임.

## 4. 그리드 명세

공통 사항
- 출처: 73개 컬럼 META. HARDCODED 컬럼 0건.
- division별 표시: 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 값 같음. 아래 '표시' 열은 14개 공통값임.
- 컬럼 순서: grid_effective.csv 알파벳순. 표시 순서 미확인.
- 편집: 시트 잠금 해제(IsLock=false) 때 편집함. 컬럼별 잠금은 메타 ATTRIBUTE1~5, CELL_CONTROL_OBJECT_TYPE_CODE 값 미추출로 확인 필요.
- 타입: 코드에서 SetCellTypeCombo 로 바꾸는 컬럼만 '콤보'로 적음. 나머지는 메타 값 미추출.

### 4-1. Plant Site (spdMain, 메타 31 / 표시 27)

| 컬럼 | 헤더 | 타입 | 출처 | 표시 | 편집 |
|---|---|---|---|---|---|
| BUILD_AHEAD | Build Ahead(day)* | 미추출 | META | 기본 | 확인 필요 |
| CITY | City* | 미추출 | META | 기본 | 확인 필요 |
| COMPANY_ID | Company | 미추출 | META | 기본 | 확인 필요 |
| COUNTRY | Country* | 미추출 | META | 기본 | 확인 필요 |
| CREATED_BY | Created By | 미추출 | META | 기본 | 확인 필요 |
| CREATION_DATE | Creation Date | 미추출 | META | 기본 | 확인 필요 |
| DIVISION_ID | Division | 콤보 (새 행, InsertRow:1437) | META | 기본 | 새 행 콤보 선택 |
| DIVISION_NAME | Division | 미추출 | META | 숨김 | 해당없음 |
| FP_PLAN_PERIOD | FP Plan Period(day)* | 미추출 | META | 기본 | 새 행 기본값 InsertRow:1441 |
| FROZEN_TYPE | Ship Frozen(day/week)* | 미추출 | META | 기본 | 확인 필요 |
| HQ_VENDOR_CODE | HQ Vendor Code | 미추출 | META | 기본 | 확인 필요 |
| HQ_VENDOR_CODE_NAME | HQ Vendor | 미추출 | META | 기본 | 확인 필요 |
| LAST_UPDATE_DATE | Last Update Date | 미추출 | META | 기본 | 확인 필요 |
| LAST_UPDATED_BY | Last Updated By | 미추출 | META | 기본 | 확인 필요 |
| LINK_PLANT_SITE | Link Plant Site | 미추출 | META | 기본 | 확인 필요 |
| LINK_PLANT_SITE_CODE | Link Plant Site Code | 콤보 (셀 클릭, SpdMain_CellClick:1660) | META | 기본 | 편집 상태 콤보 선택 |
| LOGISTIC_PLANT_ID | Logistic Plant* | 콤보 (OPERATION_GROUP="W" 행, SetWarranty:717) | META | 기본 | W 행 콤보 선택 |
| NEW_YN | New | 미추출 | META | 숨김 | 해당없음 |
| OPERATION_GROUP | Operation Group | 콤보 (OPERATION_GROUP="W" 행, SetWarranty:716) | META | 기본 | W 행 콤보 선택 |
| OSP_YN | Outsourcing | 미추출 | META | 기본 | 확인 필요 |
| PACKER_ITEM_ID_SUFFIX | Packer Item Suffix | 미추출 | META | 기본 | 확인 필요 |
| PACKER_LINE_ACTIVE_YN | Packer Line Active | 미추출 | META | 기본 | 확인 필요 |
| PLANT_ID | Plant Code / Vendor Code | 미추출 | META | 기본 | 확인 필요 |
| PLANT_NAME | Plant/Vendor* | 미추출 | META | 기본 | 확인 필요 |
| PROD_FROZEN | Prod Frozen(day)* | 미추출 | META | 기본 | 새 행 기본값 InsertRow:1440 |
| SCM_SITE_ID | Plant Site Code | 미추출 | META | 기본 | 확인 필요 |
| SCM_VENDOR_NAME | SCM Plant Name | 미추출 | META | 기본 | 확인 필요 |
| SEARCH | Search | 미추출 | META | 숨김 | 해당없음 |
| SHIP_FROZEN | Ship Frozen(day)* | 미추출 | META | 숨김 | 새 행 기본값 InsertRow:1439 |
| SITE_DESCRIPTION | Plant Site* | 미추출 | META | 기본 | 확인 필요 |
| VALID_YN | Valid | 미추출 | META | 기본 | 확인 필요 |

### 4-2. Location (spdSub, 메타 18 / 표시 14)

| 컬럼 | 헤더 | 타입 | 출처 | 표시 | 편집 |
|---|---|---|---|---|---|
| CREATED_BY | Created By | 미추출 | META | 기본 | 확인 필요 |
| CREATION_DATE | Creation Date | 미추출 | META | 기본 | 확인 필요 |
| ELECTRODE_TYPE | Electrode Type | 미추출 | META | 기본 | 확인 필요 |
| FACTORY_ID | Building Code | 미추출 | META | 기본 | 확인 필요 |
| FACTORY_ID2 | Building | 미추출 | META | 기본 | 확인 필요 |
| FACTORY_NAME | Building | 미추출 | META | 숨김 | 해당없음 |
| LAST_UPDATE_DATE | Last Update Date | 미추출 | META | 기본 | 확인 필요 |
| LAST_UPDATED_BY | Last Updated By | 미추출 | META | 기본 | 확인 필요 |
| LOCATION_CODE | Location Code | 미추출 | META | 기본 | 확인 필요 |
| LOCATION_CODE2 | Location* | 미추출 | META | 기본 | 확인 필요 |
| LOCATION_DESCRIPTION | Location | 미추출 | META | 숨김 | 해당없음 |
| LOCATION_SEQ | Location Seq | 미추출 | META | 숨김 | 해당없음 |
| OPERATION_ID | Operation Code | 미추출 | META | 기본 | 확인 필요 |
| OPERATION_ID2 | Operation | 미추출 | META | 기본 | 확인 필요 |
| OPERATION_NAME | Operation | 미추출 | META | 숨김 | 해당없음 |
| SSP_STORAGE_ID | SSP Storage | 미추출 | META | 기본 | 확인 필요 |
| STORAGE_ID | Storage | 미추출 | META | 기본 | 확인 필요 |
| VALID_YN | Valid | 미추출 | META | 기본 | 확인 필요 |

- SpdMain_CellDoubleClick 이 BuildingByPlant(1680), StorageID(1691), Location(1693), OperationByBuilding(1695) 목록을 조회함. 컬럼 연결 확인 필요.
- SpdSub_ClipboardPasted 이름 → CODE 변환 원천: dtLocation 2211, dtBuildingByPlant 2218, dtOperation 2224, dtStorage 2230.

### 4-3. Customer (spdSub, 메타 12 / 표시 12)

| 컬럼 | 헤더 | 타입 | 출처 | 표시 | 편집 |
|---|---|---|---|---|---|
| DIVISION_ID | Division | 콤보 (새 행, InsertRow:1493) | META | 기본 | 새 행 콤보 선택 |
| LAST_UPDATE_DATE | Last Update Date | 미추출 | META | 기본 | 확인 필요 |
| LAST_UPDATED_BY | Last Updated By | 미추출 | META | 기본 | 확인 필요 |
| REP_YN | Rep* | 미추출 | META | 기본 | 확인 필요 |
| SCM_SITE_ID | Plant Site Code | 콤보 (DIVISION_ID 변경, Dsdm_Changed:1599, SpdSub_ComboSelChange:1926) | META | 기본 | 편집 상태 콤보 선택 |
| SHIPTO_CITY_NAME | Ship-To City | 미추출 | META | 기본 | 확인 필요 |
| SHIPTO_CODE | Ship-To* | 미추출 | META | 기본 | 확인 필요 |
| SHIPTO_DESCRIPTION | Ship-To Name | 미추출 | META | 기본 | 확인 필요 |
| SHIPTO_REGION_NAME | Ship-To Region | 미추출 | META | 기본 | 확인 필요 |
| SOLDTO_CODE | Sold-To* | 미추출 | META | 기본 | 확인 필요 |
| SOLDTO_DESCRIPTION | Sold-To Name | 미추출 | META | 기본 | 확인 필요 |
| VALID_YN | Valid | 미추출 | META | 기본 | 확인 필요 |

### 4-4. Location(OSP) (spdSub, 메타 12 / 표시 11)

| 컬럼 | 헤더 | 타입 | 출처 | 표시 | 편집 |
|---|---|---|---|---|---|
| CREATED_BY | Created By | 미추출 | META | 기본 | 확인 필요 |
| CREATION_DATE | Creation Date | 미추출 | META | 기본 | 확인 필요 |
| DESCRIPTION | Description | 미추출 | META | 기본 | 확인 필요 |
| DIVISION_ID | Division | 미추출 | META | 기본 | 확인 필요 |
| LAST_UPDATE_DATE | Last Update Date | 미추출 | META | 기본 | 확인 필요 |
| LAST_UPDATED_BY | Last Updated By | 미추출 | META | 기본 | 확인 필요 |
| LOGISTIC_PLANT_ID | Logistic Plant | 미추출 | META | 숨김 | 해당없음 |
| PLANT_ID | Plant* | 미추출 | META | 기본 | 변경 때 STORAGE_ID 콤보 갱신 |
| SCM_SITE_ID | Plant Site Code | 미추출 | META | 기본 | 확인 필요 |
| SITE_DESCRIPTION | Plant Site | 미추출 | META | 기본 | 확인 필요 |
| STORAGE_ID | Storage* | 콤보 (PLANT_ID 변경, SpdSub_ComboSelChange:1938) | META | 기본 | 편집 상태 콤보 선택 |
| VALID_YN | Valid | 미추출 | META | 기본 | 확인 필요 |

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 로드 | Form_Load | InitControls 실행, 콤보 바인딩 | `biz:CommonData.YesOrNo` ×2 | cboOutsourcing, cboValid 목록 |
| 조회 버튼 | FindButton > FindData_Main | clbDivision CODE 묶음과 조회조건 전달 | `SCP.SCP0001_GET_PLANT_SITE` | spdMain Plant Site 시트 |
| spdMain 셀 더블클릭 | SpdMain_CellDoubleClick | 잠금 상태일 때 하위 시트 3개 차례로 바꿔 조회, 공통코드 4종 조회, 이전 활성 시트 복원 | `SCP.SCP0001_GET_LOCATION`, `DM.DM0004_GET_SALES_SITE_CUSTOMER_DATA`, `SCP.SCP0001_GET_LOCATION_OSP`, `biz:CommonData.CommonDataList` (BuildingByPlant, StorageID, Location, OperationByBuilding) | spdSub Location, Customer, Location(OSP) 시트 |
| spdMain 셀 클릭 | SpdMain_CellClick | 편집 상태에서 LINK_PLANT_SITE_CODE 컬럼일 때 셀 콤보 생성 | `biz:CommonData.CommonDataList_SCP_ALL` (LINK_PLANT_SITE_CODE) | Plant Site LINK_PLANT_SITE_CODE 셀 |
| spdMain 콤보 선택 | SpdMain_ComboSelChange | 확인 필요 | 추출 0건 | 확인 필요 |
| spdMain, spdSub 키 입력 | SpdMain_KeyPress | 두 그리드 공용 핸들러. 처리 확인 필요 | 추출 0건 | 확인 필요 |
| spdMain 데이터 변경 | spdMainDsdm_Changed | 자기 해제(2248) 후 처리, 재등록(2264). 처리 내용 확인 필요 | 추출 0건 | 확인 필요 |
| spdSub 셀 클릭 | spdSub_CellClick | 확인 필요 | 추출 0건 | 확인 필요 |
| spdSub 셀 더블클릭 | spdSub_CellDoubleClick | 편집 상태일 때 ChangeSheet (2116) | 추출 0건 | 확인 필요 |
| spdSub 시트 바뀌기 전 | spdSub_ActiveSheetChanging | 확인 필요 | 추출 0건 | 확인 필요 |
| spdSub 시트 바뀐 뒤 | SpdSub_ActiveSheetChanged | 확인 필요 | 추출 0건 | 확인 필요 |
| spdSub 편집 | spdSub_EditChange | 확인 필요 | 추출 0건 | 확인 필요 |
| spdSub 스크롤 | spdSub_TopChange | 확인 필요 | 추출 0건 | 확인 필요 |
| spdSub 콤보 선택 | SpdSub_ComboSelChange | Dsdm_Changed 해제(1862). Customer DIVISION_ID 변경이면 SCM_SITE_ID 콤보 갱신. Location(OSP) PLANT_ID 변경이면 STORAGE_ID 콤보 갱신. Dsdm_Changed 재등록(1942) | `biz:CommonData.CommonDataList` (SaleSiteByDivision) | Customer SCM_SITE_ID, Location(OSP) STORAGE_ID 셀 |
| spdSub 데이터 변경 | Dsdm_Changed | Customer DIVISION_ID 변경이면 SCM_SITE_ID 콤보 갱신 | `biz:CommonData.CommonDataList` (SaleSiteByDivision) | Customer SCM_SITE_ID 셀 |
| spdSub 데이터 변경 | shtCustomerDataModel_Changed | 확인 필요 | 추출 0건 | 확인 필요 |
| spdSub 붙여넣기 | SpdSub_ClipboardPasted | 이름 → CODE 변환 | 없음 (화면 내 목록 사용) | 붙여넣은 셀 |
| Division 선택 변경 | ClbDivision_SelectedIndexChanged | 확인 필요 | 추출 0건 | 확인 필요 |
| 편집 버튼 | EditButton | spdMain(516) 또는 spdSub(562) 활성 시트 잠금 해제 | 없음 | 편집 상태 |
| 행 추가 | InsertRow | Plant Site: DIVISION_ID 콤보, Frozen 기본값 3개. Customer: DIVISION_ID 콤보 | 없음 (BLUtils.GetDivisionWithoutEE 엔드포인트 미추출) | 새 행 |
| 저장 버튼 | SaveButton > SaveData | 저장 SP 4건 → 조회 4건 | `SCP.SCP0001_SAVE_PLANT_SITE`, `SCP.SCP0001_SAVE_LOCATION`, `SCP.SCP0001_SAVE_PLANT_SITE_CUSTOMER_DATA`, `SCP.SCP0001_SAVE_LOCATION_OSP`, 이어서 `SCP.SCP0001_GET_PLANT_SITE`, `SCP.SCP0001_GET_LOCATION`, `DM.DM0004_GET_SALES_SITE_CUSTOMER_DATA`, `SCP.SCP0001_GET_LOCATION_OSP` | 4개 시트 재조회 |

- SpdSub_ComboSelChange 는 Designer:351 과 .ctor:194 에 2번 등록됨. AS-IS 는 콤보 선택 1번에 2번 실행됨.
- dsdm.Changed 에 shtCustomerDataModel_Changed(InitEvent:227)와 Dsdm_Changed(CreateSpread:350) 2개가 등록됨.

## 6. 검증·메시지

| 구분 | 내용 |
|---|---|
| 잠금 상태 검사 | 하위 조회는 IsLock=true, 셀 콤보 교체는 IsLock=false 일 때만 실행함 |
| 필수 표시 | 라벨 끝 '*' 컬럼 17개 (Plant Site 11, Location 1, Customer 3, Location(OSP) 2). 저장 전 필수 검증 코드 미추출 |
| 메시지 | 메시지 원문 추출 0건. 확인 필요 |
| 빈 결과 | 처리 코드 미추출. 확인 필요 |

## 7. 권한

| 구분 | 사실 |
|---|---|
| 메뉴 권한 | TB_FX_GroupMenuAuth SCP0001 13행. C/R/U/D 값 미확인 |
| R | FindButton 있음 |
| C | InsertRow 있음. Plant Site, Customer 분기 확인됨. Location, Location(OSP) 분기 확인 필요 |
| U | EditButton, SaveButton 있음 |
| D | 삭제 진입점 0건 |

## 8. To-Be 전환 메모

| 번호 | AS-IS | To-Be |
|---:|---|---|
| 1 | FpSpread spdMain 1시트 | Wijmo FlexGrid 1개 (Plant Site) |
| 2 | FpSpread spdSub 3시트 | 탭 3개 + Wijmo FlexGrid 3개 (Location, Customer, Location(OSP)) |
| 3 | SplitContainer 380 / 265 | 상하 분할 58.6% / 40.8% |
| 4 | SetCellTypeCombo 8건 (행별 셀 콤보) | FlexGrid 셀 편집 시작 때 행 값으로 DataMap 바꿈 |
| 5 | IsLock 잠금 상태 | 그리드 isReadOnly 상태 |
| 6 | SpdSub_ComboSelChange 2번 등록 | 1번 실행으로 구현. 결과 차이 확인 필요 |
| 7 | Dsdm_Changed, spdMainDsdm_Changed 해제·재등록 | 재진입 방지 플래그로 구현 |
| 8 | SCP0001_GET_PLANT_SITE, UP_FX_GetCommonDataList 의 STRING_SPLIT | Oracle 19c 대체 구문으로 변환 (MSSQL 키워드 잔존 금지) |
| 9 | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 구분자 배열 | Oracle 저장 SP 파라미터 방식 결정 필요 |
| 10 | SCM_MST_SHEET_COLUMNS 73행 | TO-BE 컬럼 메타로 이관. 표시 순서 컬럼 확인 필요 |
| 11 | 저장 SP 4건 연속 호출 | 시트별 저장 API 4건 또는 일괄 저장 1건 결정 필요 |
| 12 | ClipboardPasted 이름 → CODE | FlexGrid pasted 이벤트에서 FE 처리 |

## 9. 미확정

| 번호 | 내용 |
|---:|---|
| 1 | 조회조건 좌우 순서와 버튼 표시 위치 |
| 2 | cboOutsourcing, cboValid 초기 선택값 |
| 3 | spdMain_Sheet1, spdSub_Sheet1 과 AddSheet 시트 관계 |
| 4 | 컬럼 표시 순서, 셀 타입, 컬럼별 편집 가능 여부 |
| 5 | 엔드포인트 추출 0건 핸들러 10종 처리 내용 |
| 6 | 저장 SP 4건 호출 조건 |
| 7 | 메시지 원문 |
| 8 | SetWarranty 호출 위치 |

=== FILE: business_analysis.md ===
# SCP0001 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0001 |
| 클래스 | SCP0001_PlantSite |
| 폼 Text | "SCP0001_PlantSite" (Designer.cs:408) |
| 도메인 | SCP Master |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1행, 값 미확인) |
| 관리 대상 | Plant Site(SCM_MST_SITE), Location(SCM_MST_LOCATION), Plant Site Customer(SCM_MST_SITE_CUSTOMER), Location(OSP)(SCM_MST_OSP_SLOC) 4개 마스터 |
| 처리 범위 | 조회 4건, 저장 4건, 공통코드 조회 3종 엔드포인트 |
| 삭제 | 삭제 진입점 추출 0건. 저장 SP 안 삭제 처리 여부 확인 필요 |
| 주석 처리 호출 | 0건 (commented_calls.csv 0행) |

- 위 4개 마스터는 저장 SP 가 MERGE, INSERT, UPDATE 하는 테이블을 기준으로 적음.
- 소스 파일은 SCP0001_PlantSite.cs 2274줄, SCP0001_PlantSite.Designer.cs 458줄, AssemblyInfo.cs 37줄임. 공용·구버전 파일 없음.

## 2. 사용자 시나리오

| 번호 | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| S1 | 화면 열기 | Form_Load > InitControls 가 `biz:CommonData.YesOrNo` 2건 호출함 (266, 267줄) | Outsourcing, Valid 콤보 목록 채움. 줄별 대상 콤보 확인 필요 |
| S2 | Division 체크, Plant Site, Plant/Vendor, Outsourcing, Valid 입력 후 조회 | FindButton > FindData_Main 이 `SCP.SCP0001_GET_PLANT_SITE` 호출함 (652줄). Division 은 GetCheckedListValue(CODE) 로 넘김 (636줄) | 상단 Plant Site 시트에 결과 표시함. Division 외 4개 조건의 파라미터 전달 여부 확인 필요 |
| S3 | 조회 상태(IsLock=true)에서 Plant Site 행 더블클릭 | SpdMain_CellDoubleClick 이 하위 시트를 Location, Customer, Location(OSP) 순으로 바꾸며 조회함. 공통코드 4종(BuildingByPlant, StorageID, Location, OperationByBuilding) 조회함 | 하단 3개 시트 채움. 더블클릭 전 활성 시트로 되돌림 (1753, 1754줄) |
| S4 | 편집 버튼 | EditButton 이 spdMain(516줄) 또는 spdSub(562줄) 활성 시트 정보를 가져와 잠금 해제함 | 편집 상태(IsLock=false) 전환. 잠금 해제 세부 처리 확인 필요 |
| S5 | 행 추가 | InsertRow 가 Plant Site 시트에 DIVISION_ID 콤보(1437줄)와 SHIP_FROZEN, PROD_FROZEN, FP_PLAN_PERIOD 기본값(1439~1441줄)을 넣음. Customer 시트는 DIVISION_ID 콤보만 넣음 (1493줄) | 새 행 추가. Location, Location(OSP) 시트 행 추가 처리 확인 필요 |
| S6 | 편집 상태에서 Plant Site 의 Link Plant Site Code 셀 클릭 | SpdMain_CellClick 이 `biz:CommonData.CommonDataList_SCP_ALL` 호출함 (code=LINK_PLANT_SITE_CODE, scmSiteId, divisionId 전달) | 해당 셀을 콤보로 바꿈 (1660줄) |
| S7 | 편집 상태에서 Customer 시트 Division 변경 | Dsdm_Changed(1596줄), SpdSub_ComboSelChange(1923줄)가 `biz:CommonData.CommonDataList` 호출함 (code=SaleSiteByDivision) | SCM_SITE_ID 셀 콤보를 해당 division 목록으로 바꿈 |
| S8 | 편집 상태에서 Location(OSP) 시트 Plant 변경 | SpdSub_ComboSelChange 가 STORAGE_ID 콤보를 바꿈 (1938줄) | STORAGE_ID 목록을 DIVISION_ID 와 Plant 로 거름 |
| S9 | 하단 시트에 붙여넣기 | SpdSub_ClipboardPasted 가 붙여넣은 이름을 CODE 로 바꿈 (2211, 2218, 2224, 2230줄) | Location, Building, Operation, Storage 이름이 코드로 바뀜. 대상 컬럼 확인 필요 |
| S10 | 저장 | SaveButton > SaveData 가 저장 SP 4건을 호출한 뒤 조회 4건을 다시 호출함 | 4개 시트 재조회. 시트별 저장 호출 조건 확인 필요 |

## 3. 업무 흐름도

```
[화면 열기]
  Form_Load → InitControls → biz:CommonData.YesOrNo ×2 → cboOutsourcing, cboValid 목록
  InitControls:275 → clbDivision.SelectedIndexChanged 등록
  CreateSpread → AddSheet(Plant Site / Location / Customer / Location(OSP))
  InitSpread → SetSheetHeaderColumn ×4 (SCM_MST_SHEET_COLUMNS, PROGRAM_ID=SCP0001)

[조회]
  조회조건 입력 → FindButton → FindData_Main → SCP.SCP0001_GET_PLANT_SITE → Plant Site 시트

[하위 조회] (조회 상태일 때)
  Plant Site 행 더블클릭 → SpdMain_CellDoubleClick
    → ChangeSheet(Location)       → FindData_Sub         → SCP.SCP0001_GET_LOCATION
    → ChangeSheet(Customer)       → FindData_SubCustomer → DM.DM0004_GET_SALES_SITE_CUSTOMER_DATA
    → ChangeSheet(Location(OSP))  → FindData_LocationOSP → SCP.SCP0001_GET_LOCATION_OSP
    → biz:CommonData.CommonDataList (BuildingByPlant, StorageID, Location, OperationByBuilding)
    → ChangeSheet(이전 활성 시트)

[편집]
  EditButton → 잠금 해제 → InsertRow / 셀 편집 / 붙여넣기
    → 셀 콤보 교체 (CellClick, ComboSelChange, Dsdm_Changed)

[저장]
  SaveButton → SaveData
    → SCP.SCP0001_SAVE_PLANT_SITE
    → SCP.SCP0001_SAVE_LOCATION
    → SCP.SCP0001_SAVE_PLANT_SITE_CUSTOMER_DATA
    → SCP.SCP0001_SAVE_LOCATION_OSP
    → FindData_Main → FindData_Sub → FindData_SubCustomer → FindData_LocationOSP
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 |
|---:|---|---|
| R1 | Division 조회조건은 체크된 항목의 CODE 를 묶어 넘김 | GetCheckedListValue FindData_Main:636 |
| R2 | SCP0001_GET_PLANT_SITE 가 STRING_SPLIT 으로 다중 값을 나눔 | endpoints.csv REF:STRING_SPLIT |
| R3 | 하위 3개 시트 조회는 Plant Site 시트가 잠금 상태(IsLock=true)일 때만 실행함 | grid_code.csv 1705~1754줄 조건 `siMain.IsLock(siMain.SheetName) == true` |
| R4 | 하위 조회 키로 쓰는 Plant Site 컬럼 | 미추출, 확인 필요 |
| R5 | 셀 콤보 교체 8건은 편집 상태(IsLock=false)일 때만 실행함 | grid_code.csv SetCellTypeCombo 조건 |
| R6 | Link Plant Site Code 콤보는 LINK_PLANT_SITE_CODE 컬럼 클릭 때만 만들며 SCM_SITE_ID, DIVISION_ID 값을 넘김 | SpdMain_CellClick:1658, 1660 |
| R7 | OPERATION_GROUP="W" 행은 OPERATION_GROUP 콤보를 dtProdTypeW, LOGISTIC_PLANT_ID 콤보를 dtLogisticW 로 바꿈 | SetWarranty:716, 717. SetWarranty 호출 위치 확인 필요 |
| R8 | Plant Site 새 행 Division 목록은 BLUtils.GetDivisionWithoutEE(false, "") 결과를 씀 | InsertRow:1437 |
| R9 | Plant Site 새 행 SHIP_FROZEN, PROD_FROZEN, FP_PLAN_PERIOD 기본값은 dtPlanPeriod 에서 code 가 컬럼명과 같은 행의 NAME 값임 | InsertRow:1439~1441 |
| R10 | Customer 새 행 Division 목록은 BLUtils.GetDivisionWithoutEE(false, "") 결과를 씀 | InsertRow:1493 |
| R11 | Customer 시트 DIVISION_ID 변경 때 SCM_SITE_ID 콤보를 Data.UserSiteByEndCustomer(NowGroupID, UserId, division, "ALL") 또는 Data.Common(SaleSiteByDivision, false, division) 결과로 바꿈. 두 식의 선택 조건 확인 필요 | Dsdm_Changed:1599, SpdSub_ComboSelChange:1926 |
| R12 | Location(OSP) 시트 PLANT_ID 변경 때 STORAGE_ID 콤보를 dtStorageByDivPlantAll 의 DIVISION_ID 필터 또는 Data_SCP.Common(StorageByDivPlant, false, division, sPlant) 결과로 바꿈. 두 식의 선택 조건 확인 필요 | SpdSub_ComboSelChange:1938 |
| R13 | SpdSub_ComboSelChange 는 처리 중 Dsdm_Changed 를 해제(1862줄)했다가 다시 등록(1942줄)함 | events.csv |
| R14 | spdMainDsdm_Changed 는 처리 중 자기 자신을 해제(2248줄)했다가 다시 등록(2264줄)함 | events.csv |
| R15 | 붙여넣은 이름은 dtLocation, dtBuildingByPlant, dtOperation, dtStorage 의 name 과 비교해 CODE 로 바꿈 | SpdSub_ClipboardPasted:2211~2230 |
| R16 | Customer 조회는 로그인 사용자의 NowGroupID 를 씀 | FindData_SubCustomer:808 |
| R17 | 저장 SP 4건은 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 로 구분자 문자열 배열을 나눠 처리함 | endpoints.csv REF |
| R18 | 저장 SP 4건은 이력 테이블(_H)과 SCM_SYS_LOG_BATCH 에 기록함 | endpoints.csv INSERT, EXEC PR_SCM_SYS_LOG_BATCH |
| R19 | SCP0001_SAVE_PLANT_SITE 는 SCP0001_SAVE_SCM_MST_VENDOR 를 호출하고 FN_GET_CALC_SHIP_FROZEN_DAY_CNT 로 Ship Frozen 일수를 계산함 | endpoints.csv |
| R20 | 그리드 라벨 끝 '*' 컬럼은 Plant Site 11개, Location 1개, Customer 3개, Location(OSP) 2개임. 필수 검증 코드 미추출 | grid_effective.csv label |
| R21 | 날짜, 버킷 규칙 | 추출 0건 |

## 5. 데이터 흐름

| 엔드포인트 | SP | 읽기 | 쓰기 | 호출 위치 |
|---|---|---|---|---|
| `biz:CommonData.YesOrNo` | 미추출 | 미추출 | 없음 | InitControls:266, 267 |
| `biz:CommonData.CommonDataList` | UP_FX_GetCommonDataList | BuildingByPlant: SCM_MST_FACTORY_SN / StorageID: SCM_MST_SLOC, SCM_ADM_LOOKUP_MASTER_DETAIL / Location: SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL / OperationByBuilding: SCM_MST_LINE_SN, SCM_MST_OPERATION_SN / SaleSiteByDivision: SCM_MST_SITE / LookupCommon: SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | SpdMain_CellDoubleClick:1680~1695, SpdSub_ComboSelChange:1923, Dsdm_Changed:1596 |
| `biz:CommonData.CommonDataList_SCP_ALL` | UP_FX_GetCommonDataList_SCP_ALL | SCM_MST_SITE, SCM_MST_PLANT_SN | 없음 | SpdMain_CellClick:1658 |
| `SCP.SCP0001_GET_PLANT_SITE` | SCP0001_GET_PLANT_SITE | SCM_MST_SITE, SCM_MST_DIVISION, SCM_MST_PLANT_SN, SCM_MST_VENDOR, SCM_PLANT_M_SN | 없음 | FindData_Main:652 |
| `SCP.SCP0001_GET_LOCATION` | SCP0001_GET_LOCATION | SCM_MST_LOCATION, SCM_MST_FACTORY_SN, SCM_MST_OPERATION_SN, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | FindData_Sub:747 |
| `DM.DM0004_GET_SALES_SITE_CUSTOMER_DATA` | DM0004_GET_SALES_SITE_CUSTOMER_DATA | SCM_MST_SITE_CUSTOMER, SCM_MST_CUSTOMER, SCM_MST_SITE, TB_FX_USER, SCM_ADM_LOOKUP_MASTER_DETAIL, FN_GET_DEPT_LIST | 없음 | FindData_SubCustomer:803 |
| `SCP.SCP0001_GET_LOCATION_OSP` | SCP0001_GET_LOCATION_OSP | SCM_MST_OSP_SLOC, SCM_MST_SITE | 없음 | FindData_LocationOSP:864 |
| `SCP.SCP0001_SAVE_PLANT_SITE` | SCP0001_SAVE_PLANT_SITE | SCM_MST_SITE_SN, SCM_MST_VENDOR, SCM_PLANT_M_SN | MERGE SCM_MST_SITE, INSERT SCM_MST_SITE_H, INSERT SCM_SYS_LOG_BATCH, UPDATE A(대상 확인 필요), EXEC PR_SCM_MST_SITE_HIST, SCP0001_SAVE_SCM_MST_VENDOR | SaveData:1001 |
| `SCP.SCP0001_SAVE_LOCATION` | SCP0001_SAVE_LOCATION | 없음 | MERGE SCM_MST_LOCATION, INSERT SCM_MST_LOCATION_H, INSERT SCM_SYS_LOG_BATCH, EXEC PR_SCM_MST_LOCATION_HIST | SaveData:1167 |
| `SCP.SCP0001_SAVE_PLANT_SITE_CUSTOMER_DATA` | SCP0001_SAVE_PLANT_SITE_CUSTOMER_DATA | SCM_MST_SITE_CUSTOMER | UPDATE, INSERT SCM_MST_SITE_CUSTOMER, INSERT SCM_MST_SITE_CUSTOMER_H, INSERT SCM_SYS_LOG_BATCH, EXEC PR_DM_MST_SITE_CUSTOMER_HIST | SaveData:1294 |
| `SCP.SCP0001_SAVE_LOCATION_OSP` | SCP0001_SAVE_LOCATION_OSP | 없음 | MERGE SCM_MST_OSP_SLOC, INSERT SCM_MST_OSP_SLOC_H, INSERT SCM_SYS_LOG_BATCH, EXEC PR_SCM_MST_LOCATION_OSP_HIST | SaveData:1383 |

- 엔드포인트 키 11종, 호출 지점 26건임 (CommonDataList 14, YesOrNo 3, CommonDataList_SCP_ALL 1, FoxQuery 8).
- 필드 선언 52~62줄의 공통코드 9건(YesOrNo 1, LookupCommon 5, BuildingByPlant 1, StorageID 1, Location 1)은 진입점 미연결로 분류됨. 필드 초기화 식이면 폼 생성 때 실행됨. 원문 확인 필요.
- 엔드포인트 미추출 호출 7종: Data.UserSiteByEndCustomer, Data_SCP.Common(StorageByDivPlant), BLUtils.GetDivisionWithoutEE, RefreshPlantSite:280, RefreshPlant:286, RefreshOperation:292, RefreshDetailSalesSite:299, RefreshStorageByDivPlant:304.

## 6. division·권한별 변형

| 구분 | 내용 |
|---|---|
| division 종류 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC (14종) |
| 그리드 메타 | 14종 표시 컬럼 수 같음. Plant Site 27, Location 14, Customer 12, Location(OSP) 11 |
| 코드 분기 | 콤보 데이터 필터 2건만 있음. Customer SCM_SITE_ID(행 DIVISION_ID 기준), Location(OSP) STORAGE_ID(DIVISION_ID 필터) |
| EE 제외 | 새 행 Division 목록은 GetDivisionWithoutEE 결과임. EE 계열 제외 여부는 함수 원문 확인 필요 |
| 메뉴 권한 | TB_FX_GroupMenuAuth SCP0001 13행. C/R/U/D 값 미확인 |
| 사용자 기준 데이터 | Customer 조회와 SCM_SITE_ID 콤보가 NowGroupID, UserId 를 씀. DM0004_GET_SALES_SITE_CUSTOMER_DATA 가 TB_FX_USER, FN_GET_DEPT_LIST 를 참조함 |
| 즐겨찾기, 조회조건 저장 | TB_FX_Favorite 13행, TB_FX_SearchCondition 30행. 화면 처리 연결 확인 필요 |

## 7. 외부 인터페이스

- 사실 묶음에 외부 시스템 호출 추출 0건임.

## 8. 미확정·확인 필요

| 번호 | 대상 | 내용 |
|---:|---|---|
| 1 | SaveData | 저장 SP 4건 호출 조건(활성 시트, 변경 행 유무) 미추출 |
| 2 | 하위 조회 키 | FindData_Sub, FindData_SubCustomer, FindData_LocationOSP 에 넘기는 Plant Site 컬럼 미추출 |
| 3 | 조회조건 파라미터 | txtPlantSite, txtPlantVendor, cboOutsourcing, cboValid 값 전달 여부 미추출 |
| 4 | InitControls:266, 267 | YesOrNo 2건과 cboOutsourcing, cboValid 연결 줄 미확인 |
| 5 | 필드 52~62줄 | 공통코드 9건 실행 시점 확인 필요. 58, 61줄 필드와 dtOperation(ClipboardPasted:2224) 출처 미추출 |
| 6 | SaveButton:616 | 메타 소비 표가 SaveData 를 PersonalSettingPopup.SaveData 로 연결함. 파서 이름 충돌 확인 필요 |
| 7 | SCP0001_SAVE_PLANT_SITE | UPDATE A 대상 테이블 확인 필요 |
| 8 | 삭제 | 삭제 진입점 0건. 저장 SP 안 삭제 처리 확인 필요 |
| 9 | 핸들러 10종 | 엔드포인트 추출 0건 핸들러 동작 확인 필요 (spdSub_ActiveSheetChanging, spdSub_EditChange, spdSub_TopChange, SpdMain_ComboSelChange, SpdMain_KeyPress, spdSub_CellClick, shtCustomerDataModel_Changed, SpdSub_ActiveSheetChanged, ClbDivision_SelectedIndexChanged, spdMainDsdm_Changed) |
| 10 | dsdm | InitEvent:227 과 CreateSpread:350 의 dsdm 이 같은 객체인지 확인 필요 |
| 11 | SetWarranty | 호출 위치 미추출 |
| 12 | R11, R12 | 콤보 데이터 두 식의 선택 조건 미추출 |

=== FILE: screen_design.md ===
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

=== FILE: unit_test.md ===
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

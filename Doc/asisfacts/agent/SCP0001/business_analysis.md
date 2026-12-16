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

# SCP0001 As-is 분석

## 1. 화면 개요
| 항목 | 값 |
|---|---|
| 화면ID | SCP0001 |
| 클래스 | SCP0001_PlantSite |
| 도메인 | SCP (Master) |
| 폼 Text | "SCP0001_PlantSite" (SCP0001_PlantSite.Designer.cs:408) |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.csproj |
| Grid | spdMain 1시트(Plant Site), spdSub 3시트(Location, Customer, Location(OSP)) |
| 조회 SP | 4건 |
| 저장 SP | 4건 |
| 주석 처리된 호출 | 0건 |

### 1-1. 파일 구성
| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.cs | 2274 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\SCP0001_PlantSite.Designer.cs | 458 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0001_PlantSite\Properties\AssemblyInfo.cs | 37 |
| shared | 없음 | |
| legacy | 없음 (CSV 전 행 variant=current) | |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP |
|---|---|---:|---|---|---|
| event:this.Load | Form_Load > InitControls | 266 | biz:CommonData.YesOrNo | BIZ_MATCH | |
| event:this.Load | Form_Load > InitControls | 267 | biz:CommonData.YesOrNo | BIZ_MATCH | |
| button:FindButton | FindButton > FindData_Main | 652 | SCP.SCP0001_GET_PLANT_SITE | MATCH | SCP0001_GET_PLANT_SITE |
| button:SaveButton | SaveButton > SaveData | 1001 | SCP.SCP0001_SAVE_PLANT_SITE | MATCH | SCP0001_SAVE_PLANT_SITE |
| button:SaveButton | SaveButton > SaveData | 1167 | SCP.SCP0001_SAVE_LOCATION | MATCH | SCP0001_SAVE_LOCATION |
| button:SaveButton | SaveButton > SaveData | 1294 | SCP.SCP0001_SAVE_PLANT_SITE_CUSTOMER_DATA | MATCH | SCP0001_SAVE_PLANT_SITE_CUSTOMER_DATA |
| button:SaveButton | SaveButton > SaveData | 1383 | SCP.SCP0001_SAVE_LOCATION_OSP | MATCH | SCP0001_SAVE_LOCATION_OSP |
| button:SaveButton | SaveButton > SaveData > FindData_Main | 652 | SCP.SCP0001_GET_PLANT_SITE | MATCH | SCP0001_GET_PLANT_SITE |
| button:SaveButton | SaveButton > SaveData > FindData_Sub | 747 | SCP.SCP0001_GET_LOCATION | MATCH | SCP0001_GET_LOCATION |
| button:SaveButton | SaveButton > SaveData > FindData_SubCustomer | 803 | DM.DM0004_GET_SALES_SITE_CUSTOMER_DATA | MATCH | DM0004_GET_SALES_SITE_CUSTOMER_DATA |
| button:SaveButton | SaveButton > SaveData > FindData_LocationOSP | 864 | SCP.SCP0001_GET_LOCATION_OSP | MATCH | SCP0001_GET_LOCATION_OSP |
| event:this.spdMain.CellClick | SpdMain_CellClick | 1658 | biz:CommonData.CommonDataList_SCP_ALL [code=LINK_PLANT_SITE_CODE] | BIZ_MATCH | |
| event:this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick | 1680 | biz:CommonData.CommonDataList [code=BuildingByPlant] | BIZ_MATCH | |
| event:this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick | 1691 | biz:CommonData.CommonDataList [code=StorageID] | BIZ_MATCH | |
| event:this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick | 1693 | biz:CommonData.CommonDataList [code=Location] | BIZ_MATCH | |
| event:this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick | 1695 | biz:CommonData.CommonDataList [code=OperationByBuilding] | BIZ_MATCH | |
| event:this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_Sub | 747 | SCP.SCP0001_GET_LOCATION | MATCH | SCP0001_GET_LOCATION |
| event:this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_SubCustomer | 803 | DM.DM0004_GET_SALES_SITE_CUSTOMER_DATA | MATCH | DM0004_GET_SALES_SITE_CUSTOMER_DATA |
| event:this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_LocationOSP | 864 | SCP.SCP0001_GET_LOCATION_OSP | MATCH | SCP0001_GET_LOCATION_OSP |
| event:this.spdSub.ComboSelChange | SpdSub_ComboSelChange | 1923 | biz:CommonData.CommonDataList [code=SaleSiteByDivision] | BIZ_MATCH | |
| event:dsdm.Changed | Dsdm_Changed | 1596 | biz:CommonData.CommonDataList [code=SaleSiteByDivision] | BIZ_MATCH | |
| unreached | <field:dtYesOrNo> | 52 | biz:CommonData.YesOrNo | BIZ_MATCH | |
| unreached | <field:dtCountryTypeCode> | 53 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH | |
| unreached | <field:dtProdType> | 54 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH | |
| unreached | <field:dtFPPlanPeriod> | 55 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH | |
| unreached | <field:dtPlanPeriod> | 56 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH | |
| unreached | <field:dtBuildingByPlant> | 57 | biz:CommonData.CommonDataList [code=BuildingByPlant] | BIZ_MATCH | |
| unreached | <field:dtElectrodeType> | 59 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH | |
| unreached | <field:dtStorage> | 60 | biz:CommonData.CommonDataList [code=StorageID] | BIZ_MATCH | |
| unreached | <field:dtLocation> | 62 | biz:CommonData.CommonDataList [code=Location] | BIZ_MATCH | |

- unreached 9건은 필드 선언 줄(52~62)임. 파서가 진입점 미연결로 분류함. 화면 생성 시점 실행 여부 확인 필요.
- SaveData 안에서 저장 SP 4건 호출 뒤 조회 4건(FindData_Main, FindData_Sub, FindData_SubCustomer, FindData_LocationOSP)으로 이어짐. 활성 시트별 분기 조건 미추출, 확인 필요.

## 3. 엔드포인트 전체 표
| 엔드포인트 | code | 상태 | 호출 수 | SP | 참조 객체 |
|---|---|---|---:|---|---|
| `biz:CommonData.YesOrNo` | | BIZ_MATCH | 3 | | 미추출 |
| `biz:CommonData.CommonDataList` | BuildingByPlant | BIZ_MATCH | 2 | UP_FX_GetCommonDataList | SCM_MST_FACTORY_SN, STRING_SPLIT |
| `biz:CommonData.CommonDataList` | Location | BIZ_MATCH | 2 | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| `biz:CommonData.CommonDataList` | LookupCommon | BIZ_MATCH | 5 | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| `biz:CommonData.CommonDataList` | OperationByBuilding | BIZ_MATCH | 1 | UP_FX_GetCommonDataList | SCM_MST_LINE_SN, SCM_MST_OPERATION_SN, STRING_SPLIT |
| `biz:CommonData.CommonDataList` | SaleSiteByDivision | BIZ_MATCH | 2 | UP_FX_GetCommonDataList | SCM_MST_SITE, STRING_SPLIT |
| `biz:CommonData.CommonDataList` | StorageID | BIZ_MATCH | 2 | UP_FX_GetCommonDataList | SCM_MST_SLOC, SCM_ADM_LOOKUP_MASTER_DETAIL |
| `biz:CommonData.CommonDataList_SCP_ALL` | LINK_PLANT_SITE_CODE | BIZ_MATCH | 1 | UP_FX_GetCommonDataList_SCP_ALL | SCM_MST_SITE, SCM_MST_PLANT_SN |
| `SCP.SCP0001_GET_PLANT_SITE` | | MATCH | 1 | SCP0001_GET_PLANT_SITE | SCM_MST_SITE, SCM_MST_DIVISION, SCM_MST_PLANT_SN, SCM_MST_VENDOR, SCM_PLANT_M_SN, STRING_SPLIT |
| `SCP.SCP0001_GET_LOCATION` | | MATCH | 1 | SCP0001_GET_LOCATION | SCM_MST_LOCATION, SCM_MST_FACTORY_SN, SCM_MST_OPERATION_SN, SCM_ADM_LOOKUP_MASTER_DETAIL |
| `DM.DM0004_GET_SALES_SITE_CUSTOMER_DATA` | | MATCH | 1 | DM0004_GET_SALES_SITE_CUSTOMER_DATA | FN_GET_DEPT_LIST, SCM_MST_SITE_CUSTOMER, SCM_MST_CUSTOMER, SCM_MST_SITE, TB_FX_USER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| `SCP.SCP0001_GET_LOCATION_OSP` | | MATCH | 1 | SCP0001_GET_LOCATION_OSP | SCM_MST_OSP_SLOC, SCM_MST_SITE |
| `SCP.SCP0001_SAVE_PLANT_SITE` | | MATCH | 1 | SCP0001_SAVE_PLANT_SITE | MERGE SCM_MST_SITE, INSERT SCM_MST_SITE_H, INSERT SCM_SYS_LOG_BATCH, UPDATE A, SELECT SCM_MST_SITE_SN, SCM_MST_VENDOR, SCM_PLANT_M_SN, EXEC PR_SCM_SYS_LOG_BATCH, PR_SCM_MST_SITE_HIST, SCP0001_SAVE_SCM_MST_VENDOR, FN_GET_CALC_SHIP_FROZEN_DAY_CNT |
| `SCP.SCP0001_SAVE_LOCATION` | | MATCH | 1 | SCP0001_SAVE_LOCATION | MERGE SCM_MST_LOCATION, INSERT SCM_MST_LOCATION_H, INSERT SCM_SYS_LOG_BATCH, EXEC PR_SCM_SYS_LOG_BATCH, PR_SCM_MST_LOCATION_HIST |
| `SCP.SCP0001_SAVE_PLANT_SITE_CUSTOMER_DATA` | | MATCH | 1 | SCP0001_SAVE_PLANT_SITE_CUSTOMER_DATA | SELECT/UPDATE/INSERT SCM_MST_SITE_CUSTOMER, INSERT SCM_MST_SITE_CUSTOMER_H, INSERT SCM_SYS_LOG_BATCH, EXEC PR_SCM_SYS_LOG_BATCH, PR_DM_MST_SITE_CUSTOMER_HIST |
| `SCP.SCP0001_SAVE_LOCATION_OSP` | | MATCH | 1 | SCP0001_SAVE_LOCATION_OSP | MERGE SCM_MST_OSP_SLOC, INSERT SCM_MST_OSP_SLOC_H, INSERT SCM_SYS_LOG_BATCH, EXEC PR_SCM_SYS_LOG_BATCH, PR_SCM_MST_LOCATION_OSP_HIST |

- 엔드포인트 키 11종, 호출 지점 26건(CommonDataList 14, YesOrNo 3, CommonDataList_SCP_ALL 1, FoxQuery 8)임.
- 저장 SP 4건 공통으로 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조함.

## 4. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 등록 위치 | 엔드포인트 추출 |
|---|---|---|---|---|
| this.spdSub | ActiveSheetChanging | spdSub_ActiveSheetChanging | Designer InitializeComponent:349 | 0건 |
| this.spdSub | CellDoubleClick | spdSub_CellDoubleClick | Designer InitializeComponent:350 | 0건 (ChangeSheet:2116 있음) |
| this.spdSub | ComboSelChange | SpdSub_ComboSelChange | Designer InitializeComponent:351, .ctor:194 | SaleSiteByDivision 1923 |
| this.spdSub | EditChange | spdSub_EditChange | Designer InitializeComponent:352 | 0건 |
| this.spdSub | TopChange | spdSub_TopChange | Designer InitializeComponent:353 | 0건 |
| this | Load | Form_Load | .ctor:187 | YesOrNo 266, 267 |
| this.spdMain | CellClick | SpdMain_CellClick | .ctor:188 | CommonDataList_SCP_ALL 1658 |
| this.spdMain | CellDoubleClick | SpdMain_CellDoubleClick | .ctor:189 | GET 3건 + CommonDataList 4건 |
| this.spdMain | ComboSelChange | SpdMain_ComboSelChange | .ctor:190 | 0건 |
| this.spdMain | KeyPress | SpdMain_KeyPress | .ctor:191 | 0건 |
| this.spdSub | CellClick | spdSub_CellClick | .ctor:193 | 0건 |
| this.spdSub | KeyPress | SpdMain_KeyPress | .ctor:195 | 0건 (spdMain 핸들러 공용) |
| this.spdSub | ClipboardPasted | SpdSub_ClipboardPasted | .ctor:196 | 0건 (이름 → CODE 변환 2211~2230) |
| dsdm | Changed | shtCustomerDataModel_Changed | InitEvent:227 | 0건 |
| spdSub | ActiveSheetChanged | SpdSub_ActiveSheetChanged | InitEvent:229 | 0건 |
| clbDivision | SelectedIndexChanged | ClbDivision_SelectedIndexChanged | InitControls:275 | 0건 |
| dsdm | Changed | Dsdm_Changed | CreateSpread:350 | SaleSiteByDivision 1596 |
| dsdmMain | Changed | spdMainDsdm_Changed | CreateSpread:353 | 0건 |

- SpdSub_ComboSelChange 는 Designer:351 과 .ctor:194 에 2번 등록됨.
- SpdSub_ComboSelChange 안에서 Dsdm_Changed 를 1862줄에서 해제(-=), 1942줄에서 재등록(+=)함.
- spdMainDsdm_Changed 안에서 자기 자신을 2248줄 해제, 2264줄 재등록함.
- dsdm.Changed 핸들러가 InitEvent:227(shtCustomerDataModel_Changed)과 CreateSpread:350(Dsdm_Changed) 2곳에서 등록됨. 두 시점의 dsdm 이 같은 객체인지 확인 필요.

## 5. Grid 구성 방식
구성 방식: `META(프레임워크) (+코드 표시/라벨 변경)`

| 시트 | Spread | 생성 | 메타 컬럼 생성 | 메타 행 | 표시 컬럼 |
|---|---|---|---|---:|---:|
| Plant Site | spdMain | AddSheet CreateSpread:322 | SetSheetHeaderColumn InitSpread:392 | 31 | 27 |
| Location | spdSub | AddSheet CreateSpread:326 | SetSheetHeaderColumn InitSpread:425 | 18 | 14 |
| Customer | spdSub | AddSheet CreateSpread:327 | SetSheetHeaderColumn InitSpread:447 | 12 | 12 |
| Location(OSP) | spdSub | AddSheet CreateSpread:328 | SetSheetHeaderColumn InitSpread:456 | 12 | 11 |

- 메타 원천: SCM_MST_SHEET_COLUMNS, PROGRAM_ID=SCP0001, 73행.
- 코드 변경은 Designer 120~123, 369~372 줄 헤더 정렬, NoteIndicatorColor, Parent 설정 8건임. 컬럼 추가, 숨김 코드 0건.
- 셀 콤보 교체(SetCellTypeCombo) 8건 있음. 상세 web_components.md 4장.

### 5-1. division별 차이
- division 14종(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 컬럼 수 동일함. 메타 기준 차이 없음.
- 코드 division 분기는 콤보 데이터 필터만 있음: Customer 시트 SCM_SITE_ID(행의 DIVISION_ID 기준), Location(OSP) 시트 STORAGE_ID(DIVISION_ID 필터).

## 6. 확인 필요 항목
| 번호 | 대상 | 내용 |
|---:|---|---|
| 1 | 필드 52~62줄 | 공통코드 9건 진입점 미연결 분류. 실행 시점 확인 필요 |
| 2 | 필드 58, 61줄 | 추출 목록에 없음. ClipboardPasted:2224 가 쓰는 dtOperation 출처 확인 필요 |
| 3 | SaveButton:616 | 메타 소비 표가 SaveData 를 PersonalSettingPopup.SaveData 로 연결함. 기능 흐름은 SCP0001_PlantSite.SaveData 기준임. 파서 이름 충돌 확인 필요 |
| 4 | SaveData | 저장 SP 4건 호출 조건(활성 시트, 변경 행 유무) 미추출 |
| 5 | Data.UserSiteByEndCustomer | Dsdm_Changed:1599, SpdSub_ComboSelChange:1926 호출. 엔드포인트 미추출 |
| 6 | Data_SCP.Common(StorageByDivPlant) | SpdSub_ComboSelChange:1938 호출. 엔드포인트 미추출 |
| 7 | BLUtils.GetDivisionWithoutEE | InsertRow:1437, 1493 호출. 엔드포인트 미추출 |
| 8 | Refresh* 메서드 | RefreshPlantSite:280, RefreshPlant:286, RefreshOperation:292, RefreshDetailSalesSite:299, RefreshStorageByDivPlant:304 호출 엔드포인트 미추출 |
| 9 | 핸들러 10종 | 엔드포인트 추출 0건 핸들러의 동작 확인 필요 |
| 10 | SpdSub_ComboSelChange | 2번 등록. TO-BE 1회 실행 기준 확인 필요 |
| 11 | SCP0001_SAVE_PLANT_SITE | UPDATE:A 대상 테이블 확인 필요 |
| 12 | grid_effective | 컬럼 순서가 컬럼명 알파벳순임. 표시 순서 미확인 |

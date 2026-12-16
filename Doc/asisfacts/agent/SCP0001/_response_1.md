=== FILE: analysis.md ===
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

=== FILE: source_links.md ===
# SCP0001 소스 링크

경로 기준: AS-IS 소스 루트 아래 `06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/`.

## 1. 엔드포인트 호출 지점 (26건)
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L52) | <field:dtYesOrNo> | 52 | biz:CommonData.YesOrNo |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L53) | <field:dtCountryTypeCode> | 53 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L54) | <field:dtProdType> | 54 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L55) | <field:dtFPPlanPeriod> | 55 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L56) | <field:dtPlanPeriod> | 56 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L57) | <field:dtBuildingByPlant> | 57 | biz:CommonData.CommonDataList [code=BuildingByPlant] |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L59) | <field:dtElectrodeType> | 59 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L60) | <field:dtStorage> | 60 | biz:CommonData.CommonDataList [code=StorageID] |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L62) | <field:dtLocation> | 62 | biz:CommonData.CommonDataList [code=Location] |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L266) | InitControls | 266 | biz:CommonData.YesOrNo (UsrComboBox.DataBind) |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L267) | InitControls | 267 | biz:CommonData.YesOrNo (UsrComboBox.DataBind) |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L652) | FindData_Main | 652 | SCP.SCP0001_GET_PLANT_SITE |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L747) | FindData_Sub | 747 | SCP.SCP0001_GET_LOCATION |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L803) | FindData_SubCustomer | 803 | DM.DM0004_GET_SALES_SITE_CUSTOMER_DATA |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L864) | FindData_LocationOSP | 864 | SCP.SCP0001_GET_LOCATION_OSP |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L1001) | SaveData | 1001 | SCP.SCP0001_SAVE_PLANT_SITE |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L1167) | SaveData | 1167 | SCP.SCP0001_SAVE_LOCATION |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L1294) | SaveData | 1294 | SCP.SCP0001_SAVE_PLANT_SITE_CUSTOMER_DATA |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L1383) | SaveData | 1383 | SCP.SCP0001_SAVE_LOCATION_OSP |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L1596) | Dsdm_Changed | 1596 | biz:CommonData.CommonDataList [code=SaleSiteByDivision] |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L1658) | SpdMain_CellClick | 1658 | biz:CommonData.CommonDataList_SCP_ALL [code=LINK_PLANT_SITE_CODE] |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L1680) | SpdMain_CellDoubleClick | 1680 | biz:CommonData.CommonDataList [code=BuildingByPlant] |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L1691) | SpdMain_CellDoubleClick | 1691 | biz:CommonData.CommonDataList [code=StorageID] |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L1693) | SpdMain_CellDoubleClick | 1693 | biz:CommonData.CommonDataList [code=Location] |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L1695) | SpdMain_CellDoubleClick | 1695 | biz:CommonData.CommonDataList [code=OperationByBuilding] |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L1923) | SpdSub_ComboSelChange | 1923 | biz:CommonData.CommonDataList [code=SaleSiteByDivision] |

## 2. 이벤트 등록 지점
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0001_PlantSite.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.Designer.cs#L349) | InitializeComponent | 349~353 | spdSub ActiveSheetChanging, CellDoubleClick, ComboSelChange, EditChange, TopChange |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L187) | .ctor | 187~196 | Load, spdMain 4건, spdSub 4건 |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L227) | InitEvent | 227, 229 | dsdm.Changed → shtCustomerDataModel_Changed, spdSub.ActiveSheetChanged |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L275) | InitControls | 275 | clbDivision.SelectedIndexChanged |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L350) | CreateSpread | 350, 353 | dsdm.Changed → Dsdm_Changed, dsdmMain.Changed → spdMainDsdm_Changed |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L1862) | SpdSub_ComboSelChange | 1862, 1942 | Dsdm_Changed 해제, 재등록 |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L2248) | spdMainDsdm_Changed | 2248, 2264 | spdMainDsdm_Changed 해제, 재등록 |

## 3. Grid 정의 지점
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L322) | CreateSpread | 322~347 | AddSheet 4건, GetSheetInfo, ChangeSheet |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L360) | InitSpread | 360~456 | 시트별 InitSheet, SetSheetHeaderColumn 4건(392, 425, 447, 456) |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L516) | EditButton | 516, 562 | spdMain, spdSub GetSheetInfo |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L716) | SetWarranty | 716, 717 | OPERATION_GROUP, LOGISTIC_PLANT_ID 콤보 |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L1437) | InsertRow | 1437~1441, 1493 | DIVISION_ID 콤보, Frozen 기본값 |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L1599) | Dsdm_Changed | 1599 | Customer SCM_SITE_ID 콤보 |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L1660) | SpdMain_CellClick | 1660 | LINK_PLANT_SITE_CODE 콤보 |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L1705) | SpdMain_CellDoubleClick | 1705~1754 | 하위 시트 ChangeSheet, ChangeActiveSheet |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L1926) | SpdSub_ComboSelChange | 1926, 1938 | SCM_SITE_ID, STORAGE_ID 콤보 |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L2116) | spdSub_CellDoubleClick | 2116 | ChangeSheet |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L2211) | SpdSub_ClipboardPasted | 2211~2230 | 붙여넣기 이름 → CODE 변환 4건 |
| [SCP0001_PlantSite.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.Designer.cs#L120) | InitializeComponent | 120~123, 369~372 | 헤더 정렬, NoteIndicatorColor, Parent |

## 4. 조회조건 정의 지점
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0001_PlantSite.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.Designer.cs#L272) | InitializeComponent | 272~334 | layoutControlItem 5건 Control, Text |
| [SCP0001_PlantSite.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0001_PlantSite/SCP0001_PlantSite.cs#L636) | FindData_Main | 636 | GetCheckedListValue (clbDivision) |

=== FILE: web_components.md ===
# SCP0001 Web 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑
| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 (W×H) | TO-BE 컴포넌트 |
|---|---|---|---|---|
| clbDivision | UsrCheckedList | "Division" | 175×21 (항목 223×25) | Wijmo MultiSelect |
| txtPlantSite | TextBox | "Plant Site" | 175×21 (항목 236×25) | Input |
| txtPlantVendor | TextBox | "Plant/Vendor" | 150×21 (항목 231×25) | Input |
| cboOutsourcing | UsrComboBox | "Outsourcing" | 199×20 (항목 274×25) | Wijmo ComboBox |
| cboValid | UsrComboBox | "Valid" | 62×20 (항목 96×25) | Wijmo ComboBox |
| usrConditionPanel1 | UsrConditionPanel | | 1192×39, UsrPanelType=HidePanel | 조회조건 영역 |
| spdMain | FpSpread | | 1192×341 | Wijmo FlexGrid (Plant Site) |
| spdSub | FpSpread | | 1192×265 | Wijmo FlexGrid 3개 + 탭 (Location, Customer, Location(OSP)) |
| splitContainer1 | SplitContainer | | 1192×649 | 상/하 분할 영역 |

- cboOutsourcing, cboValid 콤보 데이터는 InitControls:266, 267 의 biz:CommonData.YesOrNo 2건임. 줄별 대상 컨트롤 확인 필요.
- 조회조건 5항목 좌우 배치 순서는 props.csv 에 위치 값 없음. 확인 필요.

## 2. 화면 배치
| 영역 | 근거 | 높이 | 비율 |
|---|---|---:|---:|
| 상단 (Panel1) | Orientation=Horizontal, SplitterDistance=380 | 380 | 58.6% |
| 상단 안 조회조건 | usrConditionPanel1 Dock=Top | 39 | |
| 상단 안 spdMain | Dock=Fill | 341 | |
| 하단 (Panel2) spdSub | Dock=Fill | 265 | 40.8% |

- 전체 높이 649 중 380 + 265 = 645, 나머지 4px 임.

## 3. 시트별 Grid 컬럼
기준: grid_effective.csv. 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 값 동일함. 컬럼 순서는 CSV 알파벳순이고 표시 순서 미확인.

### 3-1. Plant Site (spdMain, 표시 27 / 메타 31)
| 컬럼 | 라벨 | 표시 | 코드 처리 |
|---|---|---|---|
| BUILD_AHEAD | Build Ahead(day)* | 기본 | |
| CITY | City* | 기본 | |
| COMPANY_ID | Company | 기본 | |
| COUNTRY | Country* | 기본 | |
| CREATED_BY | Created By | 기본 | |
| CREATION_DATE | Creation Date | 기본 | |
| DIVISION_ID | Division | 기본 | 신규 행 콤보 InsertRow:1437 |
| DIVISION_NAME | Division | 숨김 | |
| FP_PLAN_PERIOD | FP Plan Period(day)* | 기본 | 신규 행 기본값 InsertRow:1441 |
| FROZEN_TYPE | Ship Frozen(day/week)* | 기본 | |
| HQ_VENDOR_CODE | HQ Vendor Code | 기본 | |
| HQ_VENDOR_CODE_NAME | HQ Vendor | 기본 | |
| LAST_UPDATE_DATE | Last Update Date | 기본 | |
| LAST_UPDATED_BY | Last Updated By | 기본 | |
| LINK_PLANT_SITE | Link Plant Site | 기본 | |
| LINK_PLANT_SITE_CODE | Link Plant Site Code | 기본 | 셀 클릭 콤보 SpdMain_CellClick:1660 |
| LOGISTIC_PLANT_ID | Logistic Plant* | 기본 | OPERATION_GROUP="W" 행 콤보 SetWarranty:717 |
| NEW_YN | New | 숨김 | |
| OPERATION_GROUP | Operation Group | 기본 | OPERATION_GROUP="W" 행 콤보 SetWarranty:716 |
| OSP_YN | Outsourcing | 기본 | |
| PACKER_ITEM_ID_SUFFIX | Packer Item Suffix | 기본 | |
| PACKER_LINE_ACTIVE_YN | Packer Line Active | 기본 | |
| PLANT_ID | Plant Code / Vendor Code | 기본 | |
| PLANT_NAME | Plant/Vendor* | 기본 | |
| PROD_FROZEN | Prod Frozen(day)* | 기본 | 신규 행 기본값 InsertRow:1440 |
| SCM_SITE_ID | Plant Site Code | 기본 | |
| SCM_VENDOR_NAME | SCM Plant Name | 기본 | |
| SEARCH | Search | 숨김 | |
| SHIP_FROZEN | Ship Frozen(day)* | 숨김 | 신규 행 기본값 InsertRow:1439 |
| SITE_DESCRIPTION | Plant Site* | 기본 | |
| VALID_YN | Valid | 기본 | |

### 3-2. Location (spdSub, 표시 14 / 메타 18)
| 컬럼 | 라벨 | 표시 | 코드 처리 |
|---|---|---|---|
| CREATED_BY | Created By | 기본 | |
| CREATION_DATE | Creation Date | 기본 | |
| ELECTRODE_TYPE | Electrode Type | 기본 | |
| FACTORY_ID | Building Code | 기본 | |
| FACTORY_ID2 | Building | 기본 | |
| FACTORY_NAME | Building | 숨김 | |
| LAST_UPDATE_DATE | Last Update Date | 기본 | |
| LAST_UPDATED_BY | Last Updated By | 기본 | |
| LOCATION_CODE | Location Code | 기본 | |
| LOCATION_CODE2 | Location* | 기본 | |
| LOCATION_DESCRIPTION | Location | 숨김 | |
| LOCATION_SEQ | Location Seq | 숨김 | |
| OPERATION_ID | Operation Code | 기본 | |
| OPERATION_ID2 | Operation | 기본 | |
| OPERATION_NAME | Operation | 숨김 | |
| SSP_STORAGE_ID | SSP Storage | 기본 | |
| STORAGE_ID | Storage | 기본 | |
| VALID_YN | Valid | 기본 | |

- 붙여넣기 이름 → CODE 변환(SpdSub_ClipboardPasted): dtLocation 2211, dtBuildingByPlant 2218, dtOperation 2224, dtStorage 2230. 변환 대상 컬럼 줄별 확인 필요.
- 콤보 데이터: SpdMain_CellDoubleClick 에서 BuildingByPlant(1680), StorageID(1691), Location(1693), OperationByBuilding(1695) 조회함.

### 3-3. Customer (spdSub, 표시 12 / 메타 12)
| 컬럼 | 라벨 | 표시 | 코드 처리 |
|---|---|---|---|
| DIVISION_ID | Division | 기본 | 신규 행 콤보 InsertRow:1493 |
| LAST_UPDATE_DATE | Last Update Date | 기본 | |
| LAST_UPDATED_BY | Last Updated By | 기본 | |
| REP_YN | Rep* | 기본 | |
| SCM_SITE_ID | Plant Site Code | 기본 | DIVISION_ID 변경 시 콤보 Dsdm_Changed:1599, SpdSub_ComboSelChange:1926 |
| SHIPTO_CITY_NAME | Ship-To City | 기본 | |
| SHIPTO_CODE | Ship-To* | 기본 | |
| SHIPTO_DESCRIPTION | Ship-To Name | 기본 | |
| SHIPTO_REGION_NAME | Ship-To Region | 기본 | |
| SOLDTO_CODE | Sold-To* | 기본 | |
| SOLDTO_DESCRIPTION | Sold-To Name | 기본 | |
| VALID_YN | Valid | 기본 | |

### 3-4. Location(OSP) (spdSub, 표시 11 / 메타 12)
| 컬럼 | 라벨 | 표시 | 코드 처리 |
|---|---|---|---|
| CREATED_BY | Created By | 기본 | |
| CREATION_DATE | Creation Date | 기본 | |
| DESCRIPTION | Description | 기본 | |
| DIVISION_ID | Division | 기본 | |
| LAST_UPDATE_DATE | Last Update Date | 기본 | |
| LAST_UPDATED_BY | Last Updated By | 기본 | |
| LOGISTIC_PLANT_ID | Logistic Plant | 숨김 | |
| PLANT_ID | Plant* | 기본 | 변경 시 STORAGE_ID 콤보 갱신 |
| SCM_SITE_ID | Plant Site Code | 기본 | |
| SITE_DESCRIPTION | Plant Site | 기본 | |
| STORAGE_ID | Storage* | 기본 | PLANT_ID 변경 시 콤보 SpdSub_ComboSelChange:1938 (DIVISION_ID 필터) |
| VALID_YN | Valid | 기본 | |

## 4. 시트 연결 규칙
| 순서 | 동작 | 근거 |
|---:|---|---|
| 1 | Plant Site 시트 조회 | FindButton > FindData_Main:652 |
| 2 | Plant Site 행 더블클릭, 잠금 상태(IsLock=true)일 때 하위 시트 전환 | SpdMain_CellDoubleClick 1705~1754 |
| 3 | Location 조회 | FindData_Sub:747 |
| 4 | Customer 조회 | FindData_SubCustomer:803 |
| 5 | Location(OSP) 조회 | FindData_LocationOSP:864 |

- 4개 시트 연결 규칙은 모두 META+코드연결임. 메타 시트명과 AddSheet 시트명이 같음.
- 하위 조회 키로 쓰는 Plant Site 컬럼은 미추출. 확인 필요.

=== FILE: oracle_migration.md ===
# SCP0001 Oracle 전환 분석

## 1. 호출 SP 인벤토리
| SP | 구분 | 참조 테이블 | EXEC 체인 | 함수, 기타 참조 |
|---|---|---|---|---|
| SCP0001_GET_PLANT_SITE | 조회 | SCM_MST_SITE, SCM_MST_DIVISION, SCM_MST_PLANT_SN, SCM_MST_VENDOR, SCM_PLANT_M_SN | 없음 | STRING_SPLIT |
| SCP0001_GET_LOCATION | 조회 | SCM_MST_LOCATION, SCM_MST_FACTORY_SN, SCM_MST_OPERATION_SN, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | |
| DM0004_GET_SALES_SITE_CUSTOMER_DATA | 조회 (DM 도메인) | SCM_MST_SITE_CUSTOMER, SCM_MST_CUSTOMER, SCM_MST_SITE, TB_FX_USER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | FN_GET_DEPT_LIST |
| SCP0001_GET_LOCATION_OSP | 조회 | SCM_MST_OSP_SLOC, SCM_MST_SITE | 없음 | |
| SCP0001_SAVE_PLANT_SITE | 저장 | MERGE SCM_MST_SITE, INSERT SCM_MST_SITE_H, INSERT SCM_SYS_LOG_BATCH, UPDATE A, SELECT SCM_MST_SITE_SN, SCM_MST_VENDOR, SCM_PLANT_M_SN | PR_SCM_SYS_LOG_BATCH, PR_SCM_MST_SITE_HIST, SCP0001_SAVE_SCM_MST_VENDOR | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL, FN_GET_CALC_SHIP_FROZEN_DAY_CNT |
| SCP0001_SAVE_LOCATION | 저장 | MERGE SCM_MST_LOCATION, INSERT SCM_MST_LOCATION_H, INSERT SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH, PR_SCM_MST_LOCATION_HIST | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| SCP0001_SAVE_PLANT_SITE_CUSTOMER_DATA | 저장 | SELECT/UPDATE/INSERT SCM_MST_SITE_CUSTOMER, INSERT SCM_MST_SITE_CUSTOMER_H, INSERT SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH, PR_DM_MST_SITE_CUSTOMER_HIST | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| SCP0001_SAVE_LOCATION_OSP | 저장 | MERGE SCM_MST_OSP_SLOC, INSERT SCM_MST_OSP_SLOC_H, INSERT SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH, PR_SCM_MST_LOCATION_OSP_HIST | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

- FoxQuery 엔드포인트 8건 모두 MATCH 임.
- 하위 EXEC SP 6종: PR_SCM_SYS_LOG_BATCH(4건 공통), PR_SCM_MST_SITE_HIST, SCP0001_SAVE_SCM_MST_VENDOR, PR_SCM_MST_LOCATION_HIST, PR_DM_MST_SITE_CUSTOMER_HIST, PR_SCM_MST_LOCATION_OSP_HIST.

## 2. 공통코드 분기
| 엔드포인트 | code | 처리 SP | 테이블 | MSSQL 함수 |
|---|---|---|---|---|
| biz:CommonData.CommonDataList | BuildingByPlant | UP_FX_GetCommonDataList | SCM_MST_FACTORY_SN | STRING_SPLIT |
| biz:CommonData.CommonDataList | Location | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | |
| biz:CommonData.CommonDataList | LookupCommon | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | |
| biz:CommonData.CommonDataList | OperationByBuilding | UP_FX_GetCommonDataList | SCM_MST_LINE_SN, SCM_MST_OPERATION_SN | STRING_SPLIT |
| biz:CommonData.CommonDataList | SaleSiteByDivision | UP_FX_GetCommonDataList | SCM_MST_SITE | STRING_SPLIT |
| biz:CommonData.CommonDataList | StorageID | UP_FX_GetCommonDataList | SCM_MST_SLOC, SCM_ADM_LOOKUP_MASTER_DETAIL | |
| biz:CommonData.CommonDataList_SCP_ALL | LINK_PLANT_SITE_CODE | UP_FX_GetCommonDataList_SCP_ALL | SCM_MST_SITE, SCM_MST_PLANT_SN | |
| biz:CommonData.YesOrNo | | 미추출 | 미추출 | |

## 3. FoxQuery 미등록, 직접 호출
- FoxQuery 미등록 SP 0건.
- 엔드포인트가 추출되지 않은 데이터 호출 3건. 처리 SP 확인 필요.

| 호출 | 위치 | 용도 |
|---|---|---|
| Data.UserSiteByEndCustomer(NowGroupID, UserId, division, "ALL") | Dsdm_Changed:1599, SpdSub_ComboSelChange:1926 | Customer SCM_SITE_ID 콤보 |
| Data_SCP.Common(Data_SCP.Type.StorageByDivPlant, false, division, sPlant) | SpdSub_ComboSelChange:1938 | Location(OSP) STORAGE_ID 콤보 |
| BLUtils.GetDivisionWithoutEE(false, "") | InsertRow:1437, 1493 | DIVISION_ID 콤보 |

## 4. 전환 확인 포인트
| 번호 | 대상 | 내용 |
|---:|---|---|
| 1 | SCP0001_GET_PLANT_SITE | STRING_SPLIT 참조. Oracle 분리 방식(예: 공용 분리 함수)으로 바꿈 |
| 2 | UP_FX_GetCommonDataList | code BuildingByPlant, OperationByBuilding, SaleSiteByDivision 분기에 STRING_SPLIT 참조함 |
| 3 | 저장 SP 4건 | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 로 배열 문자열 분리함. Oracle 측 동일 객체 존재 여부 확인 필요 |
| 4 | SCP0001_SAVE_PLANT_SITE, SAVE_LOCATION, SAVE_LOCATION_OSP | MERGE 문 3건. Oracle MERGE 문법 전환 대상임 |
| 5 | SCP0001_SAVE_PLANT_SITE | UPDATE:A 는 별칭 UPDATE 임. MSSQL UPDATE ... FROM 형태 여부와 대상 테이블 확인 필요 |
| 6 | SCP0001_SAVE_PLANT_SITE_CUSTOMER_DATA | SELECT 뒤 UPDATE/INSERT 분기 구조임. MERGE 전환 여부 판단 필요 |
| 7 | 이력 SP 4종 | PR_SCM_MST_SITE_HIST, PR_SCM_MST_LOCATION_HIST, PR_DM_MST_SITE_CUSTOMER_HIST, PR_SCM_MST_LOCATION_OSP_HIST 도 전환 범위에 넣음 |
| 8 | DM0004_GET_SALES_SITE_CUSTOMER_DATA | DM0004 화면과 공용 SP 임. 한쪽 변경 시 두 화면 영향 확인 필요 |
| 9 | FN_GET_DEPT_LIST, FN_GET_CALC_SHIP_FROZEN_DAY_CNT | 함수 2종 Oracle 존재 여부 확인 필요 |
| 10 | 메타 | SCM_MST_SHEET_COLUMNS 73행, TB_FX_SearchCondition 30행, TB_FX_GroupMenuAuth 13행, TB_FX_Favorite 13행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 이관 대상임 |

## 5. 난이도
판정 기준: 하위 EXEC 2건 이상 또는 MSSQL 함수 참조 = 상, MERGE 또는 UPDATE/INSERT 분기 = 중, 단순 SELECT = 하.

| SP | 난이도 | 근거 |
|---|---|---|
| SCP0001_SAVE_PLANT_SITE | 상 | EXEC 3건, MERGE, UPDATE A, 함수 1건 |
| SCP0001_SAVE_LOCATION | 상 | EXEC 2건, MERGE |
| SCP0001_SAVE_PLANT_SITE_CUSTOMER_DATA | 상 | EXEC 2건, UPDATE/INSERT 분기 |
| SCP0001_SAVE_LOCATION_OSP | 상 | EXEC 2건, MERGE |
| SCP0001_GET_PLANT_SITE | 상 | STRING_SPLIT |
| DM0004_GET_SALES_SITE_CUSTOMER_DATA | 하 | SELECT 5테이블, 함수 1건 |
| SCP0001_GET_LOCATION | 하 | SELECT 4테이블 |
| SCP0001_GET_LOCATION_OSP | 하 | SELECT 2테이블 |

=== FILE: tobe_design.md ===
# SCP0001 TO-BE 설계 근거

## 1. 조회조건
| 라벨 | AS-IS 컨트롤 | TO-BE 컴포넌트 | 데이터 |
|---|---|---|---|
| Division | clbDivision (UsrCheckedList) | MultiSelect | 원천 미추출. FindData_Main:636 에서 GetCheckedListValue(CODE) 로 값 전달 |
| Plant Site | txtPlantSite (TextBox) | Input | |
| Plant/Vendor | txtPlantVendor (TextBox) | Input | |
| Outsourcing | cboOutsourcing (UsrComboBox) | ComboBox | biz:CommonData.YesOrNo |
| Valid | cboValid (UsrComboBox) | ComboBox | biz:CommonData.YesOrNo |

- Division 변경 시 ClbDivision_SelectedIndexChanged 실행됨. 내부 동작 확인 필요.
- TB_FX_SearchCondition 에 SCP0001 30행 있음. 조회조건 저장값 구성 확인 필요.

## 2. 액션별 호출 API 후보
| 액션 | AS-IS 진입점 | 호출 | API 후보 |
|---|---|---|---|
| 화면 열기 | Form_Load > InitControls | YesOrNo 2건 | 공통 콤보 API |
| 조회 | FindButton > FindData_Main | SCP0001_GET_PLANT_SITE | Plant Site 조회 |
| 상위 행 더블클릭 | SpdMain_CellDoubleClick | SCP0001_GET_LOCATION, DM0004_GET_SALES_SITE_CUSTOMER_DATA, SCP0001_GET_LOCATION_OSP, 공통코드 4건 | 하위 3시트 조회, 콤보 조회 |
| Link Plant Site Code 셀 클릭 | SpdMain_CellClick | CommonDataList_SCP_ALL LINK_PLANT_SITE_CODE | 콤보 조회 (SCM_SITE_ID, DIVISION_ID 전달) |
| Customer Division 변경 | Dsdm_Changed, SpdSub_ComboSelChange | SaleSiteByDivision, Data.UserSiteByEndCustomer | Site 콤보 조회 |
| Location(OSP) Plant 변경 | SpdSub_ComboSelChange:1938 | Data_SCP.Common StorageByDivPlant | Storage 콤보 조회 |
| 행 추가 | InsertRow | BLUtils.GetDivisionWithoutEE | Division 콤보, Frozen 기본값(dtPlanPeriod) |
| 편집 | EditButton | 시트 잠금 해제 | API 없음 |
| 저장 | SaveButton > SaveData | 저장 SP 4건 뒤 조회 4건 | 시트별 저장 API 4건 또는 일괄 저장 1건, 확인 필요 |
| 붙여넣기 | SpdSub_ClipboardPasted | 이름 → CODE 변환 | FE 처리 |

## 3. division별 Grid 변형
- 14개 division 표시 컬럼 수 동일함: Plant Site 27, Location 14, Customer 12, Location(OSP) 11.
- division 별 메타 분기 없음. division 은 콤보 데이터 필터(Customer SCM_SITE_ID, Location(OSP) STORAGE_ID)에만 쓰임.
- Plant Site 의 OPERATION_GROUP="W" 행은 OPERATION_GROUP, LOGISTIC_PLANT_ID 콤보를 별도 목록(dtProdTypeW, dtLogisticW)으로 바꿈(SetWarranty:716, 717).

## 4. 권한(C/R/U/D) 관련 사실
| 구분 | 사실 |
|---|---|
| 메뉴 권한 | TB_FX_GroupMenuAuth SCP0001 13행. C/R/U/D 값 미확인 |
| R | FindButton 있음 |
| C | InsertRow 있음 (Plant Site, Customer 분기 확인됨, Location 분기 확인 필요) |
| U | EditButton, SaveButton 있음. 편집 가능 여부를 IsLock 으로 판정함 |
| D | 삭제 진입점 추출 0건. 저장 SP 의 삭제 처리 여부 확인 필요 |

- 상위 행 더블클릭 하위 조회는 IsLock=true(조회 상태)일 때만 실행됨.
- 셀 콤보 교체 8건은 IsLock=false(편집 상태)일 때만 실행됨.

## 5. 미확정 사항
| 번호 | 내용 |
|---:|---|
| 1 | 저장 SP 4건 호출 조건과 저장 API 분리 단위 |
| 2 | 하위 시트 조회 키 컬럼 |
| 3 | Data.UserSiteByEndCustomer, Data_SCP.Common(StorageByDivPlant), BLUtils.GetDivisionWithoutEE 처리 SP |
| 4 | Refresh* 메서드 5종 호출 데이터 |
| 5 | 엔드포인트 추출 0건 핸들러 10종(spdSub_ActiveSheetChanging, spdSub_EditChange, spdSub_TopChange, SpdMain_ComboSelChange, SpdMain_KeyPress, spdSub_CellClick, shtCustomerDataModel_Changed, SpdSub_ActiveSheetChanged, ClbDivision_SelectedIndexChanged, spdMainDsdm_Changed) 동작 |
| 6 | SpdSub_ComboSelChange 2번 등록, TO-BE 1회 실행 기준 |
| 7 | 컬럼 표시 순서 (SCM_MST_SHEET_COLUMNS 순서 컬럼 미추출) |
| 8 | 조회조건 5항목 배치 순서 |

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

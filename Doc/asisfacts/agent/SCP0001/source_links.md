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

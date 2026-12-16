# SCP0006 소스 링크

기준 폴더: `06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L54) | <field:dtYesOrNo> | 54 | biz:CommonData.YesOrNo (진입점 미연결) |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L257) | InitControls | 257 | biz:CommonData.CommonDataList [code=PERIOD_ \|\| PERIOD_DEFAULT] |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L266) | InitControls | 266 | biz:CommonData.YesOrNo, UsrComboBox.DataBind |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L419) | SetCalendar | 419 | biz:CommonData.CommonDataList [code=CalendarMonth] |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L726) | FindDataSite | 726 | SCP.SCP0006_GET_PROJECT_ROUTE_SITE_82 |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L730) | FindDataSite | 730 | SCP.SCP0006_GET_PROJECT_ROUTE_SITE |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L757) | GetQueryInfoGetBOM | 757 | SCP.SCP0006_GET_PROJECT_ROUTE_BOM_82 |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L761) | GetQueryInfoGetBOM | 761 | SCP.SCP0006_GET_PROJECT_ROUTE_BOM |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L792) | GetQueryInfoGetPlant | 792 | SCP.SCP0006_GET_PROJECT_ROUTE_PLANT |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L823) | GetQueryInfoSavePlant | 823 | SCP.SCP0006_SAVE_PROJECT_ROUTE_PLANT |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L1112) | SetChangedPeriod | 1112 | biz:CommonData.CommonDataList [code=PERIOD_{p:value} \|\| PERIOD_DEFAULT] |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L1134) | GetDayRange | 1134 | SCP.GET_DATE_RANGE_1MONTH (진입점 미연결) |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L193) | .ctor | 193 | this.Load += Form_Load |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L221) | InitEvent | 221 | dsdm.Changed += spdPlant_Change |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L225) | InitEvent | 225 | cboDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L227) | InitEvent | 227 | spdMain.CellDoubleClick += spdSite_CellDoubleClick |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L228) | InitEvent | 228 | spdBOM.CellDoubleClick += spdBOM_CellDoubleClick |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L229) | InitEvent | 229 | this.btnAllFind.Click += btnAllFind_Click |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L231) | InitEvent | 231 | spdPlant.CellDoubleClick += spdPlant_CellDoubleClick |
| [SCP0006_ProjectRoute.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.Designer.cs#L346) | InitializeComponent | 346 | this.btnItemId.Click += btnItemId_Click |
| [SCP0006_ProjectRoute.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.Designer.cs#L382) | InitializeComponent | 382 | this.btnProject.Click += btnProject_Click |
| [SCP0006_ProjectRoute.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.Designer.cs#L802) | InitializeComponent | 802 | this.Load += SCP0006_ProjectRoute_Load |

## 3. Grid 정의

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L272) | CreateSpread | 272 | AddSheet spdMain, SpdSheet.shtSite (Main) |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L275) | CreateSpread | 275 | AddSheet spdBOM, SpdSheet.shtBOM (BOM Explosion) |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L278) | CreateSpread | 278 | AddSheet spdPlant, SpdSheet.shtPlant (Plant Assign) |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L317) | InitSpread | 317 | SetSheetHeaderColumn, if(spreadInfo.SheetName == "Main") |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L320) | InitSpread | 320 | col.Visible = !isDivision82 |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L323) | InitSpread | 323 | col.Visible = !isDivision82 |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L331) | InitSpread | 331 | col.Visible = !isDivision82 |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L362) | InitSpread | 362 | SetSheetHeaderColumn, if(spreadInfo.SheetName == "BOM Explosion") |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L411) | InitSpread | 411 | SetSheetHeaderColumn, if(spreadInfo.SheetName == "Plant Assign") |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L429) | SetCalendar | 429 | AddNumColumn 월 컬럼 DB 루프, 폭 75 |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L515) | EditButton | 515 | GetSheetInfo spdPlant, if(fps.Name == "spdPlant") |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L586) | AfterFindDataSite | 586 | GetSheetInfo spdBOM |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L587) | AfterFindDataSite | 587 | GetSheetInfo spdPlant |

## 4. 화면 제어, 검증

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L539) | btnAllFind_Click | 539 | GetCheckedListValue |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L650) | AfterSaveDataPlant | 650 | result_code 읽음 |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L652) | AfterSaveDataPlant | 652 | result_cnt 읽음 |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L688) | FindDataSite | 688 | GetCheckedListValue |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L689) | FindDataSite | 689 | GetCheckedListValue |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L1017) | SaveDataPlant | 1017 | SaveData 호출 |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L1076) | SetChangedControl | 1076 | GetCheckedListValue |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L1090) | SetChangedControl | 1090~1093 | clbSalesSite 비활성, txtProject 비움·비활성, btnProject 비활성 |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L1098) | SetChangedControl | 1098~1100 | clbSalesSite 비활성, txtProject 활성, btnProject 활성 |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L1119) | SetChangedPeriod | 1119~1120 | FROM_VALUE, TO_VALUE 읽음 |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L1287) | btnProject_Click | 1287 | txtProject.Text = sProjectCode |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L1310) | btnItemId_Click | 1310 | txtItemId.Text = sItemId |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L1339) | ChkPlantOs | 1339~1341 | packer_item_id_suffix, company_id, division_id 읽음 |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L1439) | spdPlant_CellDoubleClick | 1439 | UsrCheckedListBox.LoadData |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L1492) | checkValidN0 | 1492~1501 | packer_item_id_suffix, company_id, division_id, site_id 읽음 |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L1872) | checkValidN6 | 1872 | VALID_YN, ORG_TO_YYYYMMDD 읽음 |

# SCP0130 소스 링크

기준 폴더: `06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/`
- CS = SCP0130_ScheduledRecieptInformation.cs
- DS = SCP0130_ScheduledRecieptInformation.Designer.cs

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:193](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L193) | InitControls | 193 | biz:CommonData.YesOrNo, UsrComboBox.DataBind |
| [CS:245](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L245) | GetSearchInfo | 245 | SCP.SCP0130_GET_SEARCH_INFO |
| [CS:619](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L619) | FindData_Main | 619 | SCP.SCP0130_GET_VIRTUAL_BOM |
| [CS:619](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L619) | FindData_Main | 619 | SCP.SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION |
| [CS:952](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L952) | SaveData | 952 | SCP.SCP0130_SVAE_VIRTUAL_BOM |
| [CS:1223](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L1223) | SaveData | 1223 | SCP.SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:149](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L149) | .ctor | 149 | this.Load += Form_Load |
| [CS:468](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L468) | InitEvent | 468 | cboDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |
| [CS:469](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L469) | InitEvent | 469 | clbPlanGroup.SelectedIndexChanged += CboPlanGroup_SelectedIndexChanged |
| [CS:471](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L471) | InitEvent | 471 | spdMain.TopChange += SpdMain_TopChange |
| [CS:472](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L472) | InitEvent | 472 | spdMain.CellClick += spdMain_CellClick |
| [CS:473](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L473) | InitEvent | 473 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [CS:474](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L474) | InitEvent | 474 | spdMain.ClipboardPasted += SpdMain_ClipboardPasted |
| [CS:476](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L476) | InitEvent | 476 | btnItemId.Click += btnItemId_Click |
| [CS:478](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L478) | InitEvent | 478 | spdMain.ActiveSheetChanged += SpdMain_ActiveSheetChanged |
| [CS:479](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L479) | InitEvent | 479 | spdMain.ActiveSheetChanging += spdSub_ActiveSheetChanging |
| [CS:481](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L481) | InitEvent | 481 | datePicker.ValueChanged += DatePicker_ValueChanged |

## 3. 조회조건, 메타 소비

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:306](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L306) | CopyPlantSite | 306 | row.Field CODE |
| [CS:307](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L307) | CopyPlantSite | 307 | row.Field NAME |
| [CS:322](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L322) | RefreshPlanGroupByDivision | 322 | GetCheckedListValue |
| [CS:335](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L335) | RefreshSiteByPlanGroup | 335 | GetCheckedListValue |
| [CS:352](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L352) | RefreshSiteByDivision | 352 | GetCheckedListValue |
| [CS:384](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L384) | RefreshDivisionByItem | 384 | GetCheckedListValue |
| [CS:596](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L596) | FindData_Main | 596 | GetCheckedListValue |
| [CS:597](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L597) | FindData_Main | 597 | GetCheckedListValue |
| [CS:599](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L599) | FindData_Main | 599 | GetCheckedListValue |
| [CS:602](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L602) | FindData_Main | 602 | GetCheckedListValue |
| [CS:548](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L548) | SaveButton | 548 | SaveData 호출. 파서 매칭 PersonalSettingPopup.SaveData, 확인 필요 |
| [CS:1435](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L1435) | SpdMain_ClipboardPasted | 1435 | dtPlanGroup NAME 비교 후 CODE 읽음 |

## 4. Grid 코드

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:393](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L393) | CreateSpread | 393 | AddSheet SpdSheet.sht01VirtualBom |
| [CS:394](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L394) | CreateSpread | 394 | AddSheet SpdSheet.sht02Sir |
| [CS:396](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L396) | CreateSpread | 396 | GetSheetInfo Virtual BOM |
| [CS:399](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L399) | CreateSpread | 399 | GetSheetInfo Scheduled Reciept Information |
| [CS:402](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L402) | CreateSpread | 402 | ChangeSheet |
| [CS:413](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L413) | InitSpread | 413 | if(spreadInfo.SheetName == "Virtual BOM") InitSheet |
| [CS:424](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L424) | InitSpread | 424 | if(spreadInfo.SheetName == "Scheduled Reciept Information") InitSheet |
| [CS:433](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L433) | InitSpread | 433 | SetSheetHeaderColumnSCP(spreadInfo, 1, false, "") |
| [CS:443](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L443) | InitSpread | 443 | ChangeSheet(0) |
| [CS:444](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L444) | InitSpread | 444 | ChangeActiveSheet SpdSheet.sht01VirtualBom |
| [CS:453](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L453) | SetSpreadInit | 453 | if(sheetName.Equals("Virtual BOM")) ChangeSheet(0) |
| [CS:454](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L454) | SetSpreadInit | 454 | InitSheet(0) |
| [CS:462](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L462) | SetSpreadInit | 462 | SetSheetHeaderColumnSCP(siObj, 1, false, "") |
| [CS:537](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L537) | EditButton | 537 | GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) |
| [CS:578](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L578) | FindData_Main | 578 | if(_sActiveSheetName == "Virtual BOM") ChangeSheet |
| [CS:586](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L586) | FindData_Main | 586 | else ChangeSheet SpdSheet.sht02Sir |
| [DS:103](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.Designer.cs#L103) | InitializeComponent | 103 | HorizontalAlignment = General |
| [DS:104](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.Designer.cs#L104) | InitializeComponent | 104 | NoteIndicatorColor = Red |
| [DS:105](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.Designer.cs#L105) | InitializeComponent | 105 | Parent = "ColumnHeaderDefaultEnhanced" |
| [DS:106](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.Designer.cs#L106) | InitializeComponent | 106 | VerticalAlignment = General |

## 5. 실행 중 컨트롤 속성 변경

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:1462](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L1462) | btnItemId_Click | 1462 | txtItemId.Text = itemId |
| [CS:1473](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L1473) | SpdMain_ActiveSheetChanged | 1473 | btnItemId.Visible = true |
| [CS:1477](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L1477) | SpdMain_ActiveSheetChanged | 1477 | lblChildMaterial.Text = "Child Material" |
| [CS:1488](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L1488) | SpdMain_ActiveSheetChanged | 1488 | btnItemId.Visible = false |
| [CS:1493](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L1493) | SpdMain_ActiveSheetChanged | 1493 | lblChildMaterial.Text = "Material" |
| [DS:698](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.Designer.cs#L698) | InitializeComponent | 698 | this.Text = "Integration PSI" |

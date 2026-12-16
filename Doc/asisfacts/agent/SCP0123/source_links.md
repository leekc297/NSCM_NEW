# SCP0123 소스 링크

기준 경로: `06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L59) | 필드 dtDivision_GM | 59 | biz:CommonData.CommonDataList (code=LookupCommon) |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L338) | GetPlanGroupByUserID | 338 | SCP.SCP0121_GET_SEARCH_INFO |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L488) | GetDataSet_Main | 488 | SCP.SCP0123_GET_PLAN_CONTROL |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L557) | FindData_Sub | 557 | SCP.SCP0123_GET_PLAN_ENGINE_RUN |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L733) | SaveData | 733 | SCP.SCP0123_SAVE_PLAN_CTRL_ACTV_RUN |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L816) | GoPage | 816 | MenuContainer.UP_FX_GetGSCMAuthenticationMenuList |
| [SCP0123_PlanIDCreatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.cs#L44) | 필드 dtSysProdCd | 44 | biz:CommonData.CommonDataList (code=LookupCommon) |
| [SCP0123_PlanIDCreatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.cs#L45) | 필드 dtSysShipCd | 45 | biz:CommonData.CommonDataList (code=LookupCommon) |
| [SCP0123_PlanIDCreatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.cs#L116) | InitControls | 116 | biz:CommonData.CommonDataList (code=LookupCommon) |
| [SCP0123_PlanIDCreatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.cs#L276) | GetInitInfo | 276 | SCP.SCP0123_GET_PLAN_ID_CREATE_INFO |
| [SCP0123_PlanIDCreatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.cs#L533) | SaveData | 533 | SCP.SCP0123_SAVE_PLAN_ID_CREATE |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L134) | .ctor | 134 | this.Load += Form_Load |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L151) | InitEvent | 151 | spdMain.CellClick += SpdMain_CellClick |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L152) | InitEvent | 152 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L153) | InitEvent | 153 | spdMain.ComboSelChange += SpdMain_ComboSelChange |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L154) | InitEvent | 154 | spdMain.KeyPress += SpdMain_KeyPress |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L157) | InitEvent | 157 | timerStatus.Tick += CheckEngineStatus |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L203) | InitControls | 203 | cboDivision.SelectedIndexChanged += cboDivision_SelectedIndexChanged |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L204) | InitControls | 204 | cboPlanGroup.SelectedIndexChanged += CboPlanGroup_SelectedIndexChanged |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L205) | InitControls | 205 | cboPlanDate.SelectedIndexChanged += CboPlanDate_SelectedIndexChanged |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L206) | InitControls | 206 | dpPlanDate_Days.ValueChanged += DpPlanDate_Days_ValueChanged |
| [SCP0123_PlanIDCreatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.cs#L70) | .ctor | 70 | this.Load += Form_Load |
| [SCP0123_PlanIDCreatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.cs#L86) | .ctor | 86 | this.Load += Form_Load |
| [SCP0123_PlanIDCreatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.cs#L293) | InitEvent | 293 | btnClose.Click += BtnClose_Click |
| [SCP0123_PlanIDCreatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.cs#L294) | InitEvent | 294 | btnCreatePlan.Click += BtnCreatePlan_Click |
| [SCP0123_PlanIDCreatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.cs#L296) | InitEvent | 296 | cboProdCd.SelectedIndexChanged += CboProdCd_SelectedIndexChanged |
| [SCP0123_PlanIDCreatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.cs#L297) | InitEvent | 297 | cboShipCd.SelectedIndexChanged += CboShipCd_SelectedIndexChanged |
| [SCP0123_PlanIDCreatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.cs#L299) | InitEvent | 299 | chkProdNoFrozen.CheckedChanged += ChkProdNoFrozen_CheckedChanged |
| [SCP0123_PlanIDCreatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.cs#L300) | InitEvent | 300 | chkCellNoFrozen.CheckedChanged += ChkCellNoFrozen_CheckedChanged |
| [SCP0123_PlanIDCreatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.cs#L301) | InitEvent | 301 | chkShipNoFrozen.CheckedChanged += ChkShipNoFrozen_CheckedChanged |

## 3. Grid 생성, 메타 소비

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L282) | CreateSpread | 282 | AddSheet spdMain, SpdSheet.shtMain ("Plan Control"), 1, 1, 30 |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L283) | CreateSpread | 283 | GetSheetInfo spdMain.Name, spdMain.ActiveSheetIndex |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L286) | CreateSpread | 286 | AddSheet spdSub, SpdSheet.shtSub ("Status"), 1, 1, 30 |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L287) | CreateSpread | 287 | GetSheetInfo spdSub.Name, SpdSheet.shtSub |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L288) | CreateSpread | 288, 291 | ChangeSheet SpdSheet.shtSub |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L295) | CreateSpread | 295 | ChangeSheet (인자 미추출) |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L302) | InitSpread | 302, 305 | if(spreadInfo.SheetName == "Plan Control") InitSheet, SetSheetHeaderColumnSCP(spreadInfo, 1, false, "") |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L311) | InitSpread | 311, 313 | if(spreadInfo.SheetName == "Status") InitSheet, SetSheetHeaderColumn(spreadInfo, 1) |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L211) | RefreshPlanGroupByDivision | 211 | GetCheckedListValue (CODE) |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L220) | RefreshPlanDate | 220 | GetCheckedListValue (CODE) |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L230) | RefreshPlanDate | 230 | dpPlanDate_Days.Text = DateTime.Now.ToShortDateString() |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L245) | RefreshPlanID | 245, 246, 259 | GetCheckedListValue (CODE) |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L327) | GetPlanGroupByUserID | 327 | FoxUserInfoContext.Current.NowGroupID 읽음 |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L379) | FindData_Main | 379, 380, 393 | GetCheckedListValue (CODE) |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L1054) | SpdMain_CellClick | 1054, 1095, 1143, 1180 | SaveData 호출 |
| [SCP0123_PlanIDCreatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.cs#L144) | InitControls | 144, 145 | drRow1["CODE"], drRow1["NAME"] |
| [SCP0123_PlanIDCreatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.cs#L206) | Set_PlanID_Info | 206~233 | dtPlanIDInfo.Rows[0] 컬럼 13개 읽음 |
| [SCP0123_PlanIDCreatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.cs#L430) | BtnCreatePlan_Click | 430 | SaveData 호출 |

## 4. Designer 배치

| 파일 | 대상 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0123_PlanControl.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.Designer.cs#L81) | splitContainer1 | 81, 91, 92 | Orientation Horizontal, Size 1192x649, SplitterDistance 380 |
| [SCP0123_PlanControl.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.Designer.cs#L103) | spdMain | 103 | Size 1192x341 |
| [SCP0123_PlanControl.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.Designer.cs#L120) | 헤더 스타일 | 120~123 | HorizontalAlignment, NoteIndicatorColor, Parent, VerticalAlignment |
| [SCP0123_PlanControl.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.Designer.cs#L152) | usrConditionPanel1 | 152 | Size 1192x39, HidePanel |
| [SCP0123_PlanControl.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.Designer.cs#L317) | lciPlanDate | 317 | Text "Plan Date" |
| [SCP0123_PlanControl.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.Designer.cs#L328) | layoutControlItem1 | 328 | Text "Division" |
| [SCP0123_PlanControl.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.Designer.cs#L342) | layoutControlItem5 | 342 | Text "Plan Group" |
| [SCP0123_PlanControl.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.Designer.cs#L356) | lciPlanDate_Days | 356 | Text "Plan Date" |
| [SCP0123_PlanControl.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.Designer.cs#L367) | spdSub | 367 | Size 1192x265 |
| [SCP0123_PlanControl.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.Designer.cs#L384) | 헤더 스타일 | 384~387 | HorizontalAlignment, NoteIndicatorColor, Parent, VerticalAlignment |
| [SCP0123_PlanIDCreatePopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.Designer.cs#L237) | btnClose | 237 | Text "Close" |
| [SCP0123_PlanIDCreatePopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.Designer.cs#L274) | btnCreatePlan | 274 | Text "Create Plan" |
| [SCP0123_PlanIDCreatePopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.Designer.cs#L304) | simpleLabelItem1 | 304 | Text "Plan Info." |
| [SCP0123_PlanIDCreatePopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.Designer.cs#L489) | layoutControlItem3 | 489 | Text "Plan Horizon" |
| [SCP0123_PlanIDCreatePopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.Designer.cs#L498) | layoutControlItem4 | 498 | Text "Plan Group" |
| [SCP0123_PlanIDCreatePopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.Designer.cs#L507) | layoutControlItem5 | 507 | Text "FCST Version" |
| [SCP0123_PlanIDCreatePopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.Designer.cs#L570) | simpleLabelItem2 | 570 | Text "Prod. Frozen" |
| [SCP0123_PlanIDCreatePopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.Designer.cs#L638) | chkCellNoFrozen | 638 | Text "No Frozen" |
| [SCP0123_PlanIDCreatePopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.Designer.cs#L674) | chkProdNoFrozen | 674 | Text "No Frozen" |

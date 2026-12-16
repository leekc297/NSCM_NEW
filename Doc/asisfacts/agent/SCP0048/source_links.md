# SCP0048 소스 링크

기준 폴더: `06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0048_ProjectRoute_Warranty.cs:47](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L47) | <field:dtYesOrNo> | 47 | biz:CommonData.YesOrNo (진입점 미연결) |
| [SCP0048_ProjectRoute_Warranty.cs:162](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L162) | InitControls | 162 | biz:CommonData.YesOrNo, UsrComboBox.DataBind |
| [SCP0048_ProjectRoute_Warranty.cs:164](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L164) | InitControls | 164 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0048_ProjectRoute_Warranty.cs:169](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L169) | InitControls | 169 | biz:CommonData.CommonDataList [code=PERIOD_ \|\| PERIOD_DEFAULT] |
| [SCP0048_ProjectRoute_Warranty.cs:195](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L195) | SetChangedControl | 195 | biz:CommonData.CommonDataList [code=PlantSiteByDivision] |
| [SCP0048_ProjectRoute_Warranty.cs:371](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L371) | FindData | 371 | SCP.SCP0048_GET_ProjectRoute_Warranty |
| [SCP0048_ProjectRoute_Warranty.cs:427](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L427) | SetChangedPeriod | 427 | biz:CommonData.CommonDataList [code=PERIOD_{p:value} \|\| PERIOD_DEFAULT] |
| [SCP0048_ProjectRoute_Warranty.cs:598](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L598) | SaveData | 598 | SCP.SCP0048_SAVE_PROJECTROUTE_Warranty |
| [SCP0048_ItembyDivisionPopupEx.cs:339](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/POPUP/SCP0048_ItembyDivisionPopupEx.cs#L339) | FindData | 339 | DM_H.SCM0002_GET_ITEM_BY_DIVISION_POPUPEx |
| [SCP0048_ItembyDivisionPopupEx.cs:422](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/POPUP/SCP0048_ItembyDivisionPopupEx.cs#L422) | GetSpdTitle | 422 | DM_H.DM0000_GET_COMMON_SPREAD_TITLE |
| [SCP0048_ItembyDivisionPopupEx.cs:501](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/POPUP/SCP0048_ItembyDivisionPopupEx.cs#L501) | GetDivision | 501 | SCM.SCM0001_GET_DIVISION (진입점 미연결) |
| [SCP0048_ItembyDivisionPopupEx.cs:502](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/POPUP/SCP0048_ItembyDivisionPopupEx.cs#L502) | GetDivision | 502 | DM.Get_Division 주석 처리됨 |
| [SCP0048_ItembyDivisionPopupEx.cs:515](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/POPUP/SCP0048_ItembyDivisionPopupEx.cs#L515) | GetDivisionbyScmSite | 515 | SCM.SCM0001_GET_SITE_BY_DIVISION |
| [SCP0048_ItembyDivisionPopupEx.cs:532](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/POPUP/SCP0048_ItembyDivisionPopupEx.cs#L532) | GetTeambyDivision | 532 | SCM.SCM0001_GET_TEAM_BY_DIVISION (진입점 미연결) |
| [SCP0048_ItembyDivisionPopupEx.cs:546](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/POPUP/SCP0048_ItembyDivisionPopupEx.cs#L546) | GetEndCustomerbyDivision | 546 | SCM.SCM0001_GET_CUSTOMER_BY_DIVISION (진입점 미연결) |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0048_ProjectRoute_Warranty.cs:118](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L118) | .ctor | 118 | this.Load += Form_Load |
| [SCP0048_ProjectRoute_Warranty.cs:146](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L146) | InitEvent | 146 | cboOperationGroup.SelectedIndexChanged += cboOperationGroup_SelectedIndexChanged |
| [SCP0048_ProjectRoute_Warranty.cs:150](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L150) | InitEvent | 150 | dsdm.Changed += spdMain_Change |
| [SCP0048_ProjectRoute_Warranty.cs:171](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L171) | InitControls | 171 | clbDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |
| [SCP0048_ProjectRoute_Warranty.cs:173](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L173) | InitControls | 173 | btnItemId.Click += btnItemId_Click |
| [SCP0048_ProjectRoute_Warranty.cs:175](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L175) | InitControls | 175 | spdMain.CellClick += SpdMain_CellClick |
| [SCP0048_ProjectRoute_Warranty.cs:176](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L176) | InitControls | 176 | spdMain.CellDoubleClick += spdMain_CellDoubleClick |
| [SCP0048_ProjectRoute_Warranty.cs:703](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L703) | SpdMain_ClipboardPasted | 703 | dsdm.Changed -= spdMain_Change |
| [SCP0048_ProjectRoute_Warranty.cs:714](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L714) | SpdMain_ClipboardPasted | 714 | dsdm.Changed += spdMain_Change |
| [SCP0048_ProjectRoute_Warranty.cs:967](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L967) | SpdMain_CellClick | 967 | dsdm.Changed -= spdMain_Change |
| [SCP0048_ProjectRoute_Warranty.cs:1008](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L1008) | SpdMain_CellClick | 1008 | dsdm.Changed += spdMain_Change |
| [SCP0048_ItembyDivisionPopupEx.cs:156](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/POPUP/SCP0048_ItembyDivisionPopupEx.cs#L156) | .ctor | 156 | this.Load += Form_Load |
| [SCP0048_ItembyDivisionPopupEx.Designer.cs:130](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/POPUP/SCP0048_ItembyDivisionPopupEx.Designer.cs#L130) | InitializeComponent | 130 | txtItemID.KeyDown += txtItemID_KeyDown |
| [SCP0048_ItembyDivisionPopupEx.Designer.cs:170](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/POPUP/SCP0048_ItembyDivisionPopupEx.Designer.cs#L170) | InitializeComponent | 170 | clbDivision.SelectedIndexChanged += clbDivision_SelectedIndexChanged |
| [SCP0048_ItembyDivisionPopupEx.Designer.cs:264](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/POPUP/SCP0048_ItembyDivisionPopupEx.Designer.cs#L264) | InitializeComponent | 264 | btnButtonList.UsrButtonList_Click_Detected += btnButtonList_UsrButtonList_Click_Detected |
| [SCP0048_ItembyDivisionPopupEx.Designer.cs:504](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/POPUP/SCP0048_ItembyDivisionPopupEx.Designer.cs#L504) | InitializeComponent | 504 | spdMain.CellDoubleClick += spdMain_CellDoubleClick |

## 3. Grid 코드, 메타 읽기

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0048_ProjectRoute_Warranty.cs:206](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L206) | CreateSpread | 206 | AddSheet Main |
| [SCP0048_ProjectRoute_Warranty.cs:217](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L217) | InitSpread | 217 | SetSheetHeaderColumn(siMain, 1) |
| [SCP0048_ProjectRoute_Warranty.cs:270](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L270) | EditButton | 270 | GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex) |
| [SCP0048_ProjectRoute_Warranty.cs:327](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L327) | btnItemId_Click | 327 | txtItemId.Text = sItemId |
| [SCP0048_ProjectRoute_Warranty.cs:453](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L453) | InsertRow | 453 | DIVISION_ID SetCellTypeCombo |
| [SCP0048_ProjectRoute_Warranty.cs:712](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L712) | SpdMain_ClipboardPasted | 712 | PLANT_SITE_ID SetCellTypeCombo |
| [SCP0048_ProjectRoute_Warranty.cs:863](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L863) | spdMain_Change | 863 | drs[0]["nick_name"] 읽기 |
| [SCP0048_ProjectRoute_Warranty.cs:872](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L872) | spdMain_Change | 872 | ITEM_ID 변경 시 PLANT_SITE_ID 콤보 |
| [SCP0048_ProjectRoute_Warranty.cs:926](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L926) | spdMain_Change | 926 | PLANT_SITE_ID 변경 시 콤보 |
| [SCP0048_ProjectRoute_Warranty.cs:976](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L976) | SpdMain_CellClick | 976 | division 빈값이면 빈 콤보 |
| [SCP0048_ProjectRoute_Warranty.cs:995](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.cs#L995) | SpdMain_CellClick | 995 | ElecRoutePlantByOperation 콤보 |
| [SCP0048_ProjectRoute_Warranty.Designer.cs:406](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/SCP0048_ProjectRoute_Warranty.Designer.cs#L406) | InitializeComponent | 406~409 | 헤더 스타일 4건 |
| [SCP0048_ItembyDivisionPopupEx.cs:217](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/POPUP/SCP0048_ItembyDivisionPopupEx.cs#L217) | InitControls | 217, 223, 230 | UserInfoContext.Current.NowGroupID 읽기 |
| [SCP0048_ItembyDivisionPopupEx.cs:237](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/POPUP/SCP0048_ItembyDivisionPopupEx.cs#L237) | InitControls | 237~246 | txtItemID.Text = sItemId, 조건 컨트롤 Enabled 설정 |
| [SCP0048_ItembyDivisionPopupEx.cs:258](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/POPUP/SCP0048_ItembyDivisionPopupEx.cs#L258) | CreateSpread | 258 | AddSheet ItemPopup |
| [SCP0048_ItembyDivisionPopupEx.cs:269](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/POPUP/SCP0048_ItembyDivisionPopupEx.cs#L269) | InitSpread | 269 | CreateSheetHeaderColumn(siMain, 1, dtTitle) |
| [SCP0048_ItembyDivisionPopupEx.Designer.cs:520](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0048_ProjectRoute_Warranty/POPUP/SCP0048_ItembyDivisionPopupEx.Designer.cs#L520) | InitializeComponent | 520~523 | 헤더 스타일 4건 |

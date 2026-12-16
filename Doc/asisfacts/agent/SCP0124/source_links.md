# SCP0124 소스 링크

기준 경로: `06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0124_PlanGroupDashboard.cs:46](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L46) | 필드 dtProcessCdAll | 46 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0124_PlanGroupDashboard.cs:135](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L135) | InitControls | 135 | biz:CommonData.YesOrNo (UsrComboBox.DataBind) |
| [SCP0124_PlanGroupDashboard.cs:187](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L187) | GetSearchInfo | 187 | SCP.SCP0121_GET_SEARCH_INFO |
| [SCP0124_PlanGroupDashboard.cs:321](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L321) | FindData_Main | 321 | SCP.SCP0124_GET_PLAN_GROUP_DASHBOARD |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0124_PlanGroupDashboard.cs:106](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L106) | .ctor | 106 | this.Load += Form_Load |
| [SCP0124_PlanGroupDashboard.cs:269](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L269) | InitEvent | 269 | cboDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |
| [SCP0124_PlanGroupDashboard.cs:270](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L270) | InitEvent | 270 | cboPlanGroup.SelectedIndexChanged += CboPlanGroup_SelectedIndexChanged |

## 3. 프레임워크 메타 소비 호출

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0124_PlanGroupDashboard.cs:216](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L216) | RefreshPlantIdByDivision | 216 | GetCheckedListValue (CODE) |
| [SCP0124_PlanGroupDashboard.cs:225](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L225) | RefreshPlanGroupByDivision | 225 | GetCheckedListValue (CODE) |
| [SCP0124_PlanGroupDashboard.cs:301](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L301) | FindData_Main | 301 | GetCheckedListValue (CODE) |
| [SCP0124_PlanGroupDashboard.cs:304](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L304) | FindData_Main | 304 | GetCheckedListValue (CODE) |
| [SCP0124_PlanGroupDashboard.cs:264](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L264) | SetSpreadInit | 264 | SetSheetHeaderColumnSCP(siObj, 1, false, "") |

## 4. Grid 코드

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0124_PlanGroupDashboard.cs:240](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L240) | CreateSpread | 240 | AddSheet(spdMain, SpdSheet.shtMain, SpdSheet.shtMain, 1, 1, 30) |
| [SCP0124_PlanGroupDashboard.cs:241](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L241) | CreateSpread | 241 | GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) |
| [SCP0124_PlanGroupDashboard.cs:243](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L243) | CreateSpread | 243 | ChangeSheet |
| [SCP0124_PlanGroupDashboard.cs:252](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L252) | InitSpread | 252 | ChangeSheet(0) |
| [SCP0124_PlanGroupDashboard.cs:253](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L253) | InitSpread | 253 | ChangeActiveSheet(SpdSheet.shtMain) |
| [SCP0124_PlanGroupDashboard.cs:260](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L260) | SetSpreadInit | 260 | ChangeSheet(0), 조건 sheetName.Equals("Plan Group Dashboard") |
| [SCP0124_PlanGroupDashboard.cs:261](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L261) | SetSpreadInit | 261 | InitSheet(0), 조건 동일 |
| [SCP0124_PlanGroupDashboard.cs:299](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L299) | FindData_Main | 299 | ChangeSheet(SpdSheet.shtMain) |
| [SCP0124_PlanGroupDashboard.Designer.cs:376](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.Designer.cs#L376) | InitializeComponent | 376 | HorizontalAlignment = General |
| [SCP0124_PlanGroupDashboard.Designer.cs:377](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.Designer.cs#L377) | InitializeComponent | 377 | NoteIndicatorColor = Red |
| [SCP0124_PlanGroupDashboard.Designer.cs:378](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.Designer.cs#L378) | InitializeComponent | 378 | Parent = "ColumnHeaderDefaultEnhanced" |
| [SCP0124_PlanGroupDashboard.Designer.cs:379](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.Designer.cs#L379) | InitializeComponent | 379 | VerticalAlignment = General |

## 5. 컨트롤 선언, 라벨

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0124_PlanGroupDashboard.Designer.cs:34](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.Designer.cs#L34) | 필드 선언 | 34 | usrConditionPanel1 (UsrConditionPanel) |
| [SCP0124_PlanGroupDashboard.Designer.cs:36](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.Designer.cs#L36) | 필드 선언 | 36 | dCalendar (UsrDateRangePicker3) |
| [SCP0124_PlanGroupDashboard.Designer.cs:37](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.Designer.cs#L37) | 필드 선언 | 37 | clbPlant (UsrCheckedList2) |
| [SCP0124_PlanGroupDashboard.Designer.cs:38](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.Designer.cs#L38) | 필드 선언 | 38 | cboPlanGroup (UsrComboBox) |
| [SCP0124_PlanGroupDashboard.Designer.cs:39](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.Designer.cs#L39) | 필드 선언 | 39 | cboCompleted (UsrComboBox) |
| [SCP0124_PlanGroupDashboard.Designer.cs:40](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.Designer.cs#L40) | 필드 선언 | 40 | cboDivision (UsrCombo) |
| [SCP0124_PlanGroupDashboard.Designer.cs:48](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.Designer.cs#L48) | 필드 선언 | 48 | spdMain (FpSpread) |
| [SCP0124_PlanGroupDashboard.Designer.cs:291](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.Designer.cs#L291) | InitializeComponent | 291 | layoutControlItem2.Text = "Completed" |
| [SCP0124_PlanGroupDashboard.Designer.cs:307](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.Designer.cs#L307) | InitializeComponent | 307 | layoutControlItem3.Text = "Plant" |
| [SCP0124_PlanGroupDashboard.Designer.cs:321](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.Designer.cs#L321) | InitializeComponent | 321 | layoutControlItem9.Text = "Plan Group" |
| [SCP0124_PlanGroupDashboard.Designer.cs:335](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.Designer.cs#L335) | InitializeComponent | 335 | layoutControlItem6.Text = "Period*" |
| [SCP0124_PlanGroupDashboard.Designer.cs:342](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.Designer.cs#L342) | InitializeComponent | 342 | Division.Control = cboDivision |
| [SCP0124_PlanGroupDashboard.Designer.cs:411](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.Designer.cs#L411) | InitializeComponent | 411 | this.Text = "SCP0124_PlanGroupDashboard" |

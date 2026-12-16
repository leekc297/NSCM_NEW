# SCM0014 소스 위치

기준 폴더: AS-IS GSCM `06.UIL\GSCM.SCM.Validation.UIL\`

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCM0014_ValidationShipmentResult.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.cs#L38) | <field:dtDivision> | 38 | biz:CommonData.CommonDataList [code=MyDivision], NowGroupID 읽음 |
| [SCM0014_ValidationShipmentResult.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.cs#L123) | .ctor | 123 | this.Load += Form_Load |
| [SCM0014_ValidationShipmentResult.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.cs#L137) | InitEvent | 137 | btnProjectID.Click += BtnProject_Click |
| [SCM0014_ValidationShipmentResult.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.cs#L138) | InitEvent | 138 | btnItemId.Click += BtnItemId_Click |
| [SCM0014_ValidationShipmentResult.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.cs#L139) | InitEvent | 139 | cboDivision.SelectedIndexChanged += CboDivision_SelectedIndexChanged |
| [SCM0014_ValidationShipmentResult.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.cs#L155) | InitControls | 155 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCM0014_ValidationShipmentResult.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.cs#L165) | GetDayRange | 165 | SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH |
| [SCM0014_ValidationShipmentResult.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.cs#L174) | SetChangedControl | 174 | CString.GetCheckedListValue (CODE) |
| [SCM0014_ValidationShipmentResult.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.cs#L183) | CreateSpread | 183~185 | AddSheet "Validation Shipment Rsult", GetSheetInfo, ChangeSheet |
| [SCM0014_ValidationShipmentResult.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.cs#L202) | InitSpread_2 | 202~203 | InitSheet, SetSheetHeaderColumn(siMain, 2) |
| [SCM0014_ValidationShipmentResult.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.cs#L216) | InitSpread | 216 | InitSheet(SpdSheet.shtMain) |
| [SCM0014_ValidationShipmentResult.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.cs#L220) | InitSpread | 220~241 | Add*Column 22건 |
| [SCM0014_ValidationShipmentResult.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.cs#L244) | InitSpread | 244~271 | ColumnHeaderSpan 23건 |
| [SCM0014_ValidationShipmentResult.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.cs#L301) | Find_Data | 301 | CString.GetCheckedListValue (CODE) |
| [SCM0014_ValidationShipmentResult.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.cs#L322) | Find_Data | 322 | SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT |
| [SCM0014_ValidationShipmentResult.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.cs#L393) | BtnItemId_Click | 393 | txtItemId.Text = sItemId |
| [SCM0014_ValidationShipmentResult.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.cs#L410) | BtnProject_Click | 410 | txtProject.Text = sProjectCode |
| [SCM0014_ValidationShipmentResult.Designer.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.Designer.cs#L33) | 필드 선언 | 33~60 | 컨트롤 28개 |
| [SCM0014_ValidationShipmentResult.Designer.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.Designer.cs#L106) | InitializeComponent | 106~111 | usrConditionPanel1 Dock Top, 976x70, HidePanel |
| [SCM0014_ValidationShipmentResult.Designer.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.Designer.cs#L429) | InitializeComponent | 429~559 | 조회조건 라벨 Text 7건 |
| [SCM0014_ValidationShipmentResult.Designer.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.Designer.cs#L568) | InitializeComponent | 568~573 | spdMain Dock Fill, 976x613 |
| [SCM0014_ValidationShipmentResult.Designer.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.Designer.cs#L590) | InitializeComponent | 590~593 | 헤더 스타일 ColumnHeaderDefaultEnhanced |
| [SCM0014_ValidationShipmentResult.Designer.cs](06.UIL/GSCM.SCM.Validation.UIL/SCM0014_ValidationShipmentResult.Designer.cs#L624) | InitializeComponent | 624 | this.Text "Validation Shipment Result" |

엔드포인트 호출 지점 4건: 38, 155, 165, 322줄.

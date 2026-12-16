# SCP0120 소스 링크

기준 경로: 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\

## 1. 엔드포인트 호출 지점 (12건)

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0120_ConstraintMgmt.cs:35](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L35) | `<field:dtSystem>` | 35 | `biz:CommonData.CommonDataList` [code=LookupCommon] |
| [SCP0120_ConstraintMgmt.cs:36](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L36) | `<field:dtYesOrNo>` | 36 | `biz:CommonData.YesOrNo` |
| [SCP0120_ConstraintMgmt.cs:152](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L152) | InitControls | 152 | `biz:CommonData.YesOrNo` (UsrComboBox.DataBind) |
| [SCP0120_ConstraintMgmt.cs:306](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L306) | GetPlanGroupByUserID | 306 | `SCP.SCP0121_GET_SEARCH_INFO` |
| [SCP0120_ConstraintMgmt.cs:399](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L399) | FindData_Main | 399 | `SCP.SCP0120_GET_LOOKUP_MASTER` |
| [SCP0120_ConstraintMgmt.cs:438](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L438) | FindData_Sub | 438 | `SCP.SCP0120_GET_LOOKUP_MASTER_DETAIL` |
| [SCP0120_ConstraintMgmt.cs:630](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L630) | SaveData | 630 | `SCP.SCP0120_SAVE_LOOKUP_MASTER` |
| [SCP0120_ConstraintMgmt.cs:631](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L631) | SaveData | 631 | `SCP.SCP0120_DELETE_LOOKUP_MASTER` |
| [SCP0120_ConstraintMgmt.cs:632](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L632) | SaveData | 632 | `SCP.SCP0120_SAVE_LOOKUP_MASTER` |
| [SCP0120_ConstraintMgmt.cs:747](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L747) | SaveData | 747 | `SCP.SCP0120_SAVE_LOOKUP_MASTER_DETAIL` |
| [SCP0120_ConstraintMgmt.cs:748](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L748) | SaveData | 748 | `SCP.SCP0120_DELETE_LOOKUP_MASTER_DETAIL` |
| [SCP0120_ConstraintMgmt.cs:749](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L749) | SaveData | 749 | `SCP.SCP0120_SAVE_LOOKUP_MASTER_DETAIL` |

주석 처리됨: [SCP0120_ConstraintMgmt.cs:783](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L783) `SCM.SCM0003_AFTER_LOOKUP_MASTER_DETAIL`

## 2. 이벤트 배선, 메서드

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0120_ConstraintMgmt.cs:128](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L128) | .ctor | 128 | this.Load += Form_Load |
| [SCP0120_ConstraintMgmt.cs:129](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L129) | .ctor | 129 | this.spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [SCP0120_ConstraintMgmt.cs:169](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L169) | CreateSpread | 169 | spdMain AddSheet "Lookup Type" |
| [SCP0120_ConstraintMgmt.cs:172](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L172) | CreateSpread | 172 | spdSub AddSheet "Lookup Values" |
| [SCP0120_ConstraintMgmt.cs:175](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L175) | CreateSpread | 175 | ChangeSheet |
| [SCP0120_ConstraintMgmt.cs:185](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L185) | InitSpread | 185~222 | Lookup Type 컬럼 34개 |
| [SCP0120_ConstraintMgmt.cs:231](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L231) | InitSpread | 231~279 | Lookup Values 컬럼 43개 |
| [SCP0120_ConstraintMgmt.cs:295](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L295) | GetPlanGroupByUserID | 295 | FoxUserInfoContext.Current.NowGroupID |
| [SCP0120_ConstraintMgmt.cs:349](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L349) | EditButton | 349 | fps.Name == "spdMain" 일 때 GetSheetInfo |
| [SCP0120_ConstraintMgmt.cs:357](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L357) | EditButton | 357 | fps.Name == "spdSub" 일 때 GetSheetInfo |
| [SCP0120_ConstraintMgmt.cs:369](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L369) | SaveButton | 369 | SaveData 호출 |
| [SCP0120_ConstraintMgmt.cs:382](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L382) | FindData_Main | 382 | CString.GetCheckedListValue (CODE) |
| [SCP0120_ConstraintMgmt.cs:384](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L384) | FindData_Main | 384 | FoxUserInfoContext.Current.NowGroupID |
| [SCP0120_ConstraintMgmt.cs:446](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L446) | FindData_Sub | 446 | spdSub GetSheetInfo |
| [SCP0120_ConstraintMgmt.cs:467](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L467) | FindData_Sub | 467 | col.Visible = false |
| [SCP0120_ConstraintMgmt.cs:483](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L483) | FindData_Sub | 483 | FoxUserInfoContext.Current.NowGroupID |
| [SCP0120_ConstraintMgmt.cs:512](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L512) | FindData_Sub | 512 | dtPlanGroupAll.Rows[i]["NAME"] |
| [SCP0120_ConstraintMgmt.cs:516](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L516) | FindData_Sub | 516 | dtPlanGroupAll.Rows[i]["NAME"] |
| [SCP0120_ConstraintMgmt.cs:634](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L634) | SaveData | 634 | FPExtensions.GetChanges (ROW_ID), 마스터 |
| [SCP0120_ConstraintMgmt.cs:751](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L751) | SaveData | 751 | FPExtensions.GetChanges (ROW_ID), 상세 |

## 3. Designer 컨트롤, 속성

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0120_ConstraintMgmt.Designer.cs:33](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.Designer.cs#L33) | 필드 선언 | 33~48 | 컨트롤 16개 선언 |
| [SCP0120_ConstraintMgmt.Designer.cs:77](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.Designer.cs#L77) | InitializeComponent | 77 | splitContainer1 Orientation Horizontal |
| [SCP0120_ConstraintMgmt.Designer.cs:87](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.Designer.cs#L87) | InitializeComponent | 87~88 | splitContainer1 Size 1162x658, SplitterDistance 406 |
| [SCP0120_ConstraintMgmt.Designer.cs:116](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.Designer.cs#L116) | InitializeComponent | 116~119 | spdMain 헤더 스타일 |
| [SCP0120_ConstraintMgmt.Designer.cs:150](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.Designer.cs#L150) | InitializeComponent | 150 | usrConditionPanel1 PanelType.HidePanel |
| [SCP0120_ConstraintMgmt.Designer.cs:283](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.Designer.cs#L283) | InitializeComponent | 283 | layoutControlItem1 Text "Lookup Type" |
| [SCP0120_ConstraintMgmt.Designer.cs:297](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.Designer.cs#L297) | InitializeComponent | 297 | layoutControlItem5 Text "Valid" |
| [SCP0120_ConstraintMgmt.Designer.cs:313](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.Designer.cs#L313) | InitializeComponent | 313 | layoutControlItem2 Text "Plan Group" |
| [SCP0120_ConstraintMgmt.Designer.cs:344](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.Designer.cs#L344) | InitializeComponent | 344~347 | spdSub 헤더 스타일 |
| [SCP0120_ConstraintMgmt.Designer.cs:378](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.Designer.cs#L378) | InitializeComponent | 378 | cboLookupGroup Size 182x20 |
| [SCP0120_ConstraintMgmt.Designer.cs:389](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.Designer.cs#L389) | InitializeComponent | 389 | this.Text "SCP0120_ConstraintMgmt" |

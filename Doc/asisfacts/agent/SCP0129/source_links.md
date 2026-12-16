# SCP0129 소스 링크

기준 폴더: AS-IS GSCM 소스 루트. 경로는 06.UIL 부터 적음.

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0129_DemandException.cs:174](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L174) | InitControls | 174 | UsrComboBox.DataBind(Type.YesOrNo) → biz:CommonData.YesOrNo |
| [SCP0129_DemandException.cs:206](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L206) | GetSearchInfo | 206 | SCP.SCP0128_GET_SEARCH_INFO |
| [SCP0129_DemandException.cs:440](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L440) | FindData_Main | 440 | SCP.SCP0129_GET_DEMAND_EXCEPTION |
| [SCP0129_DemandException.cs:759](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L759) | SaveData | 759 | SCP.SCP0129_SAVE_DEMAND_EXCEPTION |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0129_DemandException.cs:134](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L134) | .ctor | 134 | this.Load += Form_Load |
| [SCP0129_DemandException.cs:327](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L327) | InitEvent | 327 | spdMain.TopChange += SpdMain_TopChange |
| [SCP0129_DemandException.cs:328](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L328) | InitEvent | 328 | spdMain.CellClick += spdMain_CellClick |
| [SCP0129_DemandException.cs:329](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L329) | InitEvent | 329 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [SCP0129_DemandException.cs:330](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L330) | InitEvent | 330 | spdMain.ClipboardPasted += SpdMain_ClipboardPasted |
| [SCP0129_DemandException.cs:331](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L331) | InitEvent | 331 | btnItemId.Click += btnItemId_Click |
| [SCP0129_DemandException.cs:334](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L334) | InitEvent | 334 | cboDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |

## 3. Grid 구성, 메타 소비

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0129_DemandException.cs:296](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L296) | CreateSpread | 296 | AddSheet(spdMain, SpdSheet.shtMain, SpdSheet.shtMain, 1, 1, 35) |
| [SCP0129_DemandException.cs:297](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L297) | CreateSpread | 297 | GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) |
| [SCP0129_DemandException.cs:298](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L298) | CreateSpread | 298 | ChangeSheet |
| [SCP0129_DemandException.cs:309](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L309) | InitSpread | 309 | InitSheet(SpdSheet.shtMain) |
| [SCP0129_DemandException.cs:321](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L321) | InitSpread | 321 | SetSheetHeaderColumnSCP(siMain, 1, false, "") |
| [SCP0129_DemandException.cs:379](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L379) | EditButton | 379 | if(spdMain != null) GetSheetInfo |
| [SCP0129_DemandException.cs:413](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L413) | FindData_Main | 413 | ChangeSheet(SpdSheet.shtMain) |
| [SCP0129_DemandException.Designer.cs:101](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.Designer.cs#L101) | InitializeComponent | 101~104 | ColumnHeader HorizontalAlignment, NoteIndicatorColor, Parent, VerticalAlignment |

## 4. 체크 목록 값 읽기 (GetCheckedListValue, CODE)

| 파일 | 메서드 | 줄 |
|---|---|---:|
| [SCP0129_DemandException.cs:256](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L256) | RefreshPlanGroupByDivision | 256 |
| [SCP0129_DemandException.cs:263](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L263) | RefreshSiteByDivision | 263 |
| [SCP0129_DemandException.cs:279](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L279) | RefreshStageByDivision | 279 |
| [SCP0129_DemandException.cs:415](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L415) | FindData_Main | 415, 417, 424 |
| [SCP0129_DemandException.cs:518](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L518) | Insert_Row | 518 |
| [SCP0129_DemandException.cs:702](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L702) | SaveData | 702 |

## 5. 기타 처리

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0129_DemandException.cs:390](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L390) | SaveButton | 390 | SaveData 호출 |
| [SCP0129_DemandException.cs:1061](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L1061) | btnItemId_Click | 1061 | txtItemId.Text = itemId |
| [SCP0129_DemandException.cs:1077](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L1077) | SpdMain_ClipboardPasted | 1077 | dtPlanGroup NAME 일치 행의 CODE 로 셀 값 변환 |
| [SCP0129_DemandException.Designer.cs:671](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.Designer.cs#L671) | InitializeComponent | 671 | this.Text = "Integration PSI" |

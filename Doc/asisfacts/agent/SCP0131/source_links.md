# SCP0131 소스 링크

기준 폴더: `06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\`

## 1. 엔드포인트 호출 지점
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L170) | InitControls | 170 | biz:CommonData.YesOrNo (UsrComboBox.DataBind) |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L199) | GetSearchInfo | 199 | SCP.SCP0128_GET_SEARCH_INFO |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L434) | FindData_Main | 434 | SCP.SCP0131_GET_SALES_SITE_PRIORITY |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L743) | SaveData | 743 | SCP.SCP0131_SAVE_SALES_SITE_PRIORITY |

## 2. 이벤트 등록
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L126) | .ctor | 126 | this.Load += Form_Load |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L321) | InitEvent | 321 | spdMain.TopChange += SpdMain_TopChange |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L322) | InitEvent | 322 | spdMain.CellClick += spdMain_CellClick |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L323) | InitEvent | 323 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L324) | InitEvent | 324 | spdMain.ClipboardPasted += SpdMain_ClipboardPasted |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L326) | InitEvent | 326 | btnItemId.Click += btnItemId_Click |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L328) | InitEvent | 328 | cboDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |

## 3. Grid 생성
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L290) | CreateSpread | 290 | AddSheet "Sales Site Priority" |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L291) | CreateSpread | 291 | GetSheetInfo |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L292) | CreateSpread | 292 | ChangeSheet |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L303) | InitSpread | 303 | InitSheet "Sales Site Priority" |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L315) | InitSpread | 315 | SetSheetHeaderColumnSCP(siMain, 1, false, "") |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L373) | EditButton | 373 | if(spdMain != null) GetSheetInfo |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L407) | FindData_Main | 407 | ChangeSheet "Sales Site Priority" |
| [SCP0131_SalesSitePriority.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.Designer.cs#L492) | InitializeComponent | 492~495 | 컬럼 헤더 스타일 4건 |

## 4. 메타 소비, 기타 호출
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L249) | RefreshPlanGroupByDivision | 249 | GetCheckedListValue |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L256) | RefreshSiteByDivision | 256 | GetCheckedListValue |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L384) | SaveButton | 384 | SaveData 호출 |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L409) | FindData_Main | 409, 410, 417 | GetCheckedListValue 3회 |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L512) | Insert_Row | 512 | GetCheckedListValue |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L687) | SaveData | 687 | GetCheckedListValue |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L872) | spdMain_CellClick | 872 | GetCheckedListValue |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L969) | btnItemId_Click | 969 | txtItemId.Text = itemId |
| [SCP0131_SalesSitePriority.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0131_SalesSitePriority/SCP0131_SalesSitePriority.cs#L1062) | SpdMain_ClipboardPasted | 1062 | dtPlanGroup NAME → CODE 변환 |

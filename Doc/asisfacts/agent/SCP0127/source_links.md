# SCP0127 소스 링크

경로 기준: `06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0127_PrecedeSafetyStockDay.cs | InitControls | 178 | UsrComboBox.DataBind(Type.YesOrNo) → biz:CommonData.YesOrNo |
| SCP0127_PrecedeSafetyStockDay.cs | GetSearchInfo | 207 | SCP.SCP0127_GET_SEARCH_INFO 호출 |
| SCP0127_PrecedeSafetyStockDay.cs | FindData_Main | 434 | SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY 호출 |
| SCP0127_PrecedeSafetyStockDay.cs | SaveData | 786 | SCP.SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY 호출 |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0127_PrecedeSafetyStockDay.cs | .ctor | 135 | this.Load += Form_Load |
| SCP0127_PrecedeSafetyStockDay.cs | InitEvent | 319 | spdMain.TopChange += SpdMain_TopChange |
| SCP0127_PrecedeSafetyStockDay.cs | InitEvent | 320 | spdMain.CellClick += spdMain_CellClick |
| SCP0127_PrecedeSafetyStockDay.cs | InitEvent | 321 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| SCP0127_PrecedeSafetyStockDay.cs | InitEvent | 322 | spdMain.ClipboardPasted += SpdMain_ClipboardPasted |
| SCP0127_PrecedeSafetyStockDay.cs | InitEvent | 323 | btnItemId.Click += btnItemId_Click |
| SCP0127_PrecedeSafetyStockDay.cs | InitEvent | 326 | cboDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |

## 3. 조회 조건, 저장 파라미터

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0127_PrecedeSafetyStockDay.cs | RefreshPlanGroupByDivision | 257 | GetCheckedListValue 호출 |
| SCP0127_PrecedeSafetyStockDay.cs | RefreshSiteByDivision | 264 | GetCheckedListValue 호출 |
| SCP0127_PrecedeSafetyStockDay.cs | RefreshStageByDivision | 280 | GetCheckedListValue 호출 |
| SCP0127_PrecedeSafetyStockDay.cs | FindData_Main | 406 | GetCheckedListValue 호출 |
| SCP0127_PrecedeSafetyStockDay.cs | FindData_Main | 407 | GetCheckedListValue 호출 |
| SCP0127_PrecedeSafetyStockDay.cs | FindData_Main | 413 | GetCheckedListValue 호출 |
| SCP0127_PrecedeSafetyStockDay.cs | Insert_Row | 513 | GetCheckedListValue 호출 |
| SCP0127_PrecedeSafetyStockDay.cs | SaveData | 725 | GetCheckedListValue 호출 |
| SCP0127_PrecedeSafetyStockDay.cs | SaveButton | 381 | SaveData 호출 |

## 4. Grid 구성

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0127_PrecedeSafetyStockDay.cs | CreateSpread | 288 | AddSheet(spdMain, "PRECEDE / SAFETY STOCK DAY", 1, 1, 35) |
| SCP0127_PrecedeSafetyStockDay.cs | CreateSpread | 289 | GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) |
| SCP0127_PrecedeSafetyStockDay.cs | CreateSpread | 290 | ChangeSheet |
| SCP0127_PrecedeSafetyStockDay.cs | InitSpread | 301 | InitSheet(SpdSheet.shtMain) |
| SCP0127_PrecedeSafetyStockDay.cs | InitSpread | 313 | SetSheetHeaderColumnSCP(siMain, 1, false, "") |
| SCP0127_PrecedeSafetyStockDay.cs | EditButton | 370 | if(spdMain != null) GetSheetInfo |
| SCP0127_PrecedeSafetyStockDay.cs | FindData_Main | 404 | ChangeSheet(SpdSheet.shtMain) |
| SCP0127_PrecedeSafetyStockDay.Designer.cs | InitializeComponent | 102~105 | ColumnHeader 기본 스타일 4건 |

## 5. 핸들러 본문

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0127_PrecedeSafetyStockDay.cs | btnItemId_Click | 1092 | txtItemId.Text = itemId |
| SCP0127_PrecedeSafetyStockDay.cs | SpdMain_ClipboardPasted | 1110 | dtPlanGroup NAME 일치 행의 CODE 조회 |

## 6. Designer 컨트롤 선언

| 파일 | 줄 | 내용 |
|---|---:|---|
| SCP0127_PrecedeSafetyStockDay.Designer.cs | 33~61 | 컨트롤 29개 선언 |
| SCP0127_PrecedeSafetyStockDay.Designer.cs | 131, 136 | spdMain Dock Fill, Size 1415x574 |
| SCP0127_PrecedeSafetyStockDay.Designer.cs | 524, 527, 529 | pnlCondition Dock Top, Size 1415x75, HidePanel |
| SCP0127_PrecedeSafetyStockDay.Designer.cs | 683 | this.Text "Integration PSI" |

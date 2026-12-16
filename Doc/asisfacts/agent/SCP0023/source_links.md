# SCP0023 소스 링크

링크 기준 경로 AS-IS 소스 루트 `06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0023_OutsourcingCapacity/` 임.

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0023_OutsourcingCapacity.cs:107](SCP0023_OutsourcingCapacity.cs#L107) | .ctor | 107 | this.Load += Form_Load |
| [SCP0023_OutsourcingCapacity.cs:142](SCP0023_OutsourcingCapacity.cs#L142) | CreateSpread | 142 | AddSheet Outsourcing Capacity |
| [SCP0023_OutsourcingCapacity.cs:143](SCP0023_OutsourcingCapacity.cs#L143) | CreateSpread | 143 | GetSheetInfo |
| [SCP0023_OutsourcingCapacity.cs:145](SCP0023_OutsourcingCapacity.cs#L145) | CreateSpread | 145 | ChangeSheet |
| [SCP0023_OutsourcingCapacity.cs:152](SCP0023_OutsourcingCapacity.cs#L152) | InitSpread_2 | 152 | SetSheetHeaderColumn(siMain, 1) |
| [SCP0023_OutsourcingCapacity.cs:158](SCP0023_OutsourcingCapacity.cs#L158) | GetSpdTitle | 158 | biz:CommonData.CommonDataList [code=SpreadTitle], 진입점 미연결 |
| [SCP0023_OutsourcingCapacity.cs:165](SCP0023_OutsourcingCapacity.cs#L165) | InitSpread | 165 | InitSheet SpdSheet.shtMain |
| [SCP0023_OutsourcingCapacity.cs:167](SCP0023_OutsourcingCapacity.cs#L167) | InitSpread | 167 | SetSheetHeaderColumn(spdInfo, 1) |
| [SCP0023_OutsourcingCapacity.cs:191](SCP0023_OutsourcingCapacity.cs#L191) | InitEvent | 191 | btnItemId.Click += BtnItemId_Click |
| [SCP0023_OutsourcingCapacity.cs:192](SCP0023_OutsourcingCapacity.cs#L192) | InitEvent | 192 | cboDivision.SelectedIndexChanged += CboDivision_SelectedIndexChanged |
| [SCP0023_OutsourcingCapacity.cs:196](SCP0023_OutsourcingCapacity.cs#L196) | InitEvent | 196 | dsdmMain.Changed += SpdMain_Changed |
| [SCP0023_OutsourcingCapacity.cs:215](SCP0023_OutsourcingCapacity.cs#L215) | BtnItemId_Click | 215 | txtItemId.Text = sItemId |
| [SCP0023_OutsourcingCapacity.cs:245](SCP0023_OutsourcingCapacity.cs#L245) | EditButton | 245 | GetSheetInfo, 조건 fps.Name.Equals(spdMain.Name) |
| [SCP0023_OutsourcingCapacity.cs:256](SCP0023_OutsourcingCapacity.cs#L256) | SaveButton | 256 | SaveData 호출 |
| [SCP0023_OutsourcingCapacity.cs:296](SCP0023_OutsourcingCapacity.cs#L296) | SaveData | 296 | SCP.SCP0023_SAVE_OUTSOURCING_CAPA 호출 |
| [SCP0023_OutsourcingCapacity.cs:326](SCP0023_OutsourcingCapacity.cs#L326) | SetChangedControl | 326 | GetCheckedListValue |
| [SCP0023_OutsourcingCapacity.cs:328](SCP0023_OutsourcingCapacity.cs#L328) | SetChangedControl | 328 | biz:CommonData.CommonDataList [code=PlantSiteByDivisionOSP] 호출 |
| [SCP0023_OutsourcingCapacity.cs:343](SCP0023_OutsourcingCapacity.cs#L343) | FindData_Main | 343 | GetCheckedListValue |
| [SCP0023_OutsourcingCapacity.cs:344](SCP0023_OutsourcingCapacity.cs#L344) | FindData_Main | 344 | GetCheckedListValue |
| [SCP0023_OutsourcingCapacity.cs:365](SCP0023_OutsourcingCapacity.cs#L365) | FindData_Main | 365 | SCP.SCP0023_GET_OUTSOURCING_CAPA 호출 |
| [SCP0023_OutsourcingCapacity.Designer.cs:302](SCP0023_OutsourcingCapacity.Designer.cs#L302) | InitializeComponent | 302 | Division Text "Division*" |
| [SCP0023_OutsourcingCapacity.Designer.cs:316](SCP0023_OutsourcingCapacity.Designer.cs#L316) | InitializeComponent | 316 | layoutControlItem7 Text "Plant Site" |
| [SCP0023_OutsourcingCapacity.Designer.cs:334](SCP0023_OutsourcingCapacity.Designer.cs#L334) | InitializeComponent | 334 | lblItemId Text "Model" |
| [SCP0023_OutsourcingCapacity.Designer.cs:361](SCP0023_OutsourcingCapacity.Designer.cs#L361) | InitializeComponent | 361 | layoutControlItem13 Text "Nick Name" |
| [SCP0023_OutsourcingCapacity.Designer.cs:376](SCP0023_OutsourcingCapacity.Designer.cs#L376) | InitializeComponent | 376 | spdMain.EditModeOff += SpdMain_EditModeOff |
| [SCP0023_OutsourcingCapacity.Designer.cs:377](SCP0023_OutsourcingCapacity.Designer.cs#L377) | InitializeComponent | 377 | spdMain.EditChange += SpdMain_EditChange |
| [SCP0023_OutsourcingCapacity.Designer.cs:393](SCP0023_OutsourcingCapacity.Designer.cs#L393) | InitializeComponent | 393~396 | 컬럼 헤더 스타일 지정 |
| [SCP0023_OutsourcingCapacity.Designer.cs:427](SCP0023_OutsourcingCapacity.Designer.cs#L427) | InitializeComponent | 427 | this.Text "Outsourcing Capacity" |

엔드포인트 호출 지점 4곳: .cs:158, .cs:296, .cs:328, .cs:365

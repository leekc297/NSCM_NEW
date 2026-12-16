# SCP0110 소스 링크

기준 폴더: `06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\`

## 1. 엔드포인트 호출 지점
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0110_GroupModelMapping.cs:152](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L152) | DefineProperty | 152 | biz:CommonData.CommonDataList [code=LineByOperation] |
| [SCP0110_GroupModelMapping.cs:201](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L201) | InitControls | 201 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0110_GroupModelMapping.cs:219](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L219) | RefreshModelList | 219 | SCP.SCP0110_GET_MODEL_LIST |
| [SCP0110_GroupModelMapping.cs:397](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L397) | FindData_Main_Sub | 397 | SCP.SCP0110_GET_GROUP_MASTER |
| [SCP0110_GroupModelMapping.cs:434](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L434) | FindData_Main_Sub | 434 | SCP.SCP0110_GET_MODEL_LIST |
| [SCP0110_GroupModelMapping.cs:498](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L498) | FindData_Main | 498 | SCP.SCP0110_GET_GROUP_MASTER (진입점 미연결) |
| [SCP0110_GroupModelMapping.cs:573](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L573) | FindData_Sub | 573 | SCP.SCP0110_GET_MODEL_LIST |
| [SCP0110_GroupModelMapping.cs:733](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L733) | SaveData | 733 | SCP.SCP0110_SAVE_GROUP_MASTER |
| [SCP0110_GroupModelMapping.cs:884](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L884) | SaveData | 884 | SCP.SCP0110_SAVE_MODEL_LIST |

## 2. 이벤트 배선
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0110_GroupModelMapping.Designer.cs:164](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.Designer.cs#L164) | InitializeComponent | 164 | spdSub.ActiveSheetChanging += spdSub_ActiveSheetChanging |
| [SCP0110_GroupModelMapping.Designer.cs:165](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.Designer.cs#L165) | InitializeComponent | 165 | spdSub.CellDoubleClick += spdSub_CellDoubleClick |
| [SCP0110_GroupModelMapping.Designer.cs:166](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.Designer.cs#L166) | InitializeComponent | 166 | spdSub.ComboSelChange += SpdSub_ComboSelChange |
| [SCP0110_GroupModelMapping.Designer.cs:167](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.Designer.cs#L167) | InitializeComponent | 167 | spdSub.EditChange += spdSub_EditChange |
| [SCP0110_GroupModelMapping.Designer.cs:168](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.Designer.cs#L168) | InitializeComponent | 168 | spdSub.TopChange += spdSub_TopChange |
| [SCP0110_GroupModelMapping.Designer.cs:395](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.Designer.cs#L395) | InitializeComponent | 395 | btnProject.Click += btnProject_Click |
| [SCP0110_GroupModelMapping.Designer.cs:432](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.Designer.cs#L432) | InitializeComponent | 432 | btnItemId.Click += btnItemId_Click |
| [SCP0110_GroupModelMapping.cs:106](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L106) | .ctor | 106 | this.Load += Form_Load |
| [SCP0110_GroupModelMapping.cs:108](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L108) | .ctor | 108 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [SCP0110_GroupModelMapping.cs:110](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L110) | .ctor | 110 | spdMain.KeyPress += SpdMain_KeyPress |
| [SCP0110_GroupModelMapping.cs:114](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L114) | .ctor | 114 | spdSub.KeyPress += SpdMain_KeyPress |
| [SCP0110_GroupModelMapping.cs:115](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L115) | .ctor | 115 | spdSub.ClipboardPasted += SpdSub_ClipboardPasted |
| [SCP0110_GroupModelMapping.cs:146](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L146) | InitEvent | 146 | spdSub.ActiveSheetChanged += SpdSub_ActiveSheetChanged |
| [SCP0110_GroupModelMapping.cs:261](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L261) | CreateSpread | 261 | dsdm.Changed += Dsdm_Changed |
| [SCP0110_GroupModelMapping.cs:264](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L264) | CreateSpread | 264 | dsdmMain.Changed += spdMainDsdm_Changed |

## 3. Grid 정의, 메타 소비
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0110_GroupModelMapping.cs:243](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L243) | CreateSpread | 243 | AddSheet spdMain, SpdSheet.shtMain (Group Name) |
| [SCP0110_GroupModelMapping.cs:247](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L247) | CreateSpread | 247 | AddSheet spdSub, SpdSheet.shtSub (Model List) |
| [SCP0110_GroupModelMapping.cs:251](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L251) | CreateSpread | 251, 254, 258 | ChangeSheet Model List |
| [SCP0110_GroupModelMapping.cs:274](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L274) | InitSpread | 274 | SetSheetHeaderColumn(spreadInfo, 1), 조건 SheetName == "Group Name" |
| [SCP0110_GroupModelMapping.cs:290](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L290) | InitSpread | 290 | SetSheetHeaderColumnSCP(spreadInfo, 1, false, ""), 조건 SheetName == "Model List" |
| [SCP0110_GroupModelMapping.cs:333](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L333) | EditButton | 333 | GetSheetInfo spdMain, 조건 fps.Name == "spdMain" |
| [SCP0110_GroupModelMapping.cs:349](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L349) | EditButton | 349 | GetSheetInfo spdSub, 조건 fps.Name == "spdSub" |
| [SCP0110_GroupModelMapping.cs:1070](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L1070) | spdSub_CellDoubleClick | 1070 | ChangeSheet, 조건 !siSub.IsLock(siSub.SheetName) |
| [SCP0110_GroupModelMapping.Designer.cs:128](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.Designer.cs#L128) | InitializeComponent | 128~131 | 헤더 스타일 HorizontalAlignment, NoteIndicatorColor, Parent, VerticalAlignment |
| [SCP0110_GroupModelMapping.Designer.cs:184](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.Designer.cs#L184) | InitializeComponent | 184~187 | 헤더 스타일 HorizontalAlignment, NoteIndicatorColor, Parent, VerticalAlignment |

## 4. 컨트롤 값, 데이터 컬럼 사용
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0110_GroupModelMapping.cs:151](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L151) | DefineProperty | 151 | GetCheckedListValue |
| [SCP0110_GroupModelMapping.cs:174](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L174) | InitControls | 174, 177, 178 | dr, dataRow 의 CODE, NAME 읽음 |
| [SCP0110_GroupModelMapping.cs:212](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L212) | RefreshModelList | 212 | GetCheckedListValue |
| [SCP0110_GroupModelMapping.cs:283](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L283) | InitSpread | 283, 284 | GetCheckedListValue |
| [SCP0110_GroupModelMapping.cs:362](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L362) | SaveButton | 362 | SaveData 호출 |
| [SCP0110_GroupModelMapping.cs:382](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L382) | FindData_Main_Sub | 382, 383 | GetCheckedListValue |
| [SCP0110_GroupModelMapping.cs:486](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L486) | FindData_Main | 486 | GetCheckedListValue |
| [SCP0110_GroupModelMapping.cs:558](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L558) | FindData_Sub | 558 | GetCheckedListValue |
| [SCP0110_GroupModelMapping.cs:674](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L674) | SaveData | 674, 675 | dtGroupMaster.Rows[k] 의 CODE, NAME 읽음 |
| [SCP0110_GroupModelMapping.cs:849](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L849) | SaveData | 849, 850 | dtModelListAll.Rows[k] 의 PROJECT_CODE, GROUP_ID 읽음 |
| [SCP0110_GroupModelMapping.cs:988](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L988) | btnProject_Click | 988 | txtProject.Text = sProject |
| [SCP0110_GroupModelMapping.cs:1010](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L1010) | btnItemId_Click | 1010 | txtItemId.Text = sItemId |

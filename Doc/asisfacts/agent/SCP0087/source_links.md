# SCP0087 소스 링크

경로 기준은 AS-IS 소스 루트임.

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0087_MDMClassMaster.cs:89](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.cs#L89) | .ctor | 89 | this.Load += Form_Load |
| [SCP0087_MDMClassMaster.cs:113](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.cs#L113) | InitControls | 113 | cboUseFlag.DataBind, `biz:CommonData.YesOrNo` 호출 |
| [SCP0087_MDMClassMaster.cs:118](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.cs#L118) | CreateSpread | 118 | AddSheet(spdMain, SpdSheet.shtMain, SpdSheet.shtMain, 2, 1, 30) |
| [SCP0087_MDMClassMaster.cs:119](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.cs#L119) | CreateSpread | 119 | GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) |
| [SCP0087_MDMClassMaster.cs:121](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.cs#L121) | CreateSpread | 121 | ChangeSheet |
| [SCP0087_MDMClassMaster.cs:128](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.cs#L128) | InitSpread | 128 | InitSheet(siMain.SheetName) |
| [SCP0087_MDMClassMaster.cs:129](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.cs#L129) | InitSpread | 129 | SetSheetHeaderColumn(siMain, 2), 메타 컬럼 생성 |
| [SCP0087_MDMClassMaster.cs:159](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.cs#L159) | EditButton | 159 | GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex) |
| [SCP0087_MDMClassMaster.cs:201](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.cs#L201) | FindData_Main | 201 | ChangeSheet(SpdSheet.shtMain) |
| [SCP0087_MDMClassMaster.cs:216](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.cs#L216) | FindData_Main | 216 | `SCP.SCP0087_GET_MDM_CLASS_MASTER` 호출 |
| [SCP0087_MDMClassMaster.cs:298](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.cs#L298) | SaveData_Main | 298~305 | dr 컬럼 CLASS_ID, ITEM_TYPE, PROCESS_GROUP, PROCESS_DETAIL, USE_FLAG, USER_ID, PROGRAM_ID, DEBUG_MODE 설정 |
| [SCP0087_MDMClassMaster.cs:330](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.cs#L330) | SaveData_Main | 330 | `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveMDMClassMaster] 호출 |
| [SCP0087_MDMClassMaster.cs:330](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.cs#L330) | SaveData_Main | 330 | `SCP\Master\SCP0087_MDMClassMaster#SaveMDMClassMaster` → SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET |
| [SCP0087_MDMClassMaster.cs:335](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.cs#L335) | SaveData_Main | 335 | result.Rows[0]["result_code"] 읽음 |
| [SCP0087_MDMClassMaster.cs:343](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.cs#L343) | SaveData_Main | 343 | result.Rows[0]["err_code"] 읽음 |
| [SCP0087_MDMClassMaster.cs:345](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.cs#L345) | SaveData_Main | 345 | result.Rows[0]["err_message"] 읽음 |
| [SCP0087_MDMClassMaster.cs:395](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.cs#L395) | SCM_SYS_LOG_BATCH | 395 | `SCP.PR_SCM_SYS_LOG_BATCH` 호출 |
| [SCP0087_MDMClassMaster.designer.cs:87](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.designer.cs#L87) | InitializeComponent | 87~93 | usrConditionPanel1 Dock Top, Size 2055x50, HidePanel |
| [SCP0087_MDMClassMaster.designer.cs:168](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.designer.cs#L168) | InitializeComponent | 168~177 | layoutClassId, txtClassId, "Class ID" |
| [SCP0087_MDMClassMaster.designer.cs:184](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.designer.cs#L184) | InitializeComponent | 184~194 | layoutClassName, txtClassName, "Class Name" |
| [SCP0087_MDMClassMaster.designer.cs:209](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.designer.cs#L209) | InitializeComponent | 209~214 | layoutControlItem6, cboUseFlag, "Use Flag" |
| [SCP0087_MDMClassMaster.designer.cs:222](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.designer.cs#L222) | InitializeComponent | 222~228 | spdMain Dock Fill, Size 2055x691 |
| [SCP0087_MDMClassMaster.designer.cs:245](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.designer.cs#L245) | InitializeComponent | 245~248 | ColumnHeader 스타일 4건 |
| [SCP0087_MDMClassMaster.designer.cs:294](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.designer.cs#L294) | InitializeComponent | 294 | this.Text = "MDM Class Master" |

엔드포인트 호출 지점 4곳(113, 216, 330, 395)이 표에 있음. 330 은 엔드포인트 2건을 가리킴.

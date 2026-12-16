# SCP0080 소스 위치

기준 폴더: AS-IS GSCM 소스 루트. 경로 약칭

- CS = `06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs`
- DS = `06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.designer.cs`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:988](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L988) | SetQueryInfoGet | 988 | `SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT` 지정 |
| [CS:1063](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L1063) | SetQueryInfoSave | 1063 | `SCP.SCP0080_SAVE_GROUP_CODE_MANAGEMENT` 지정 |
| [CS:1754](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L1754) | CheckUser | 1754 | `SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP` 호출 |

## 2. 결과 컬럼 읽기

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:955](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L955) | AfterSaveData | 955 | `result.Tables[0].Rows[0]["result_code"]` |
| [CS:957](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L957) | AfterSaveData | 957 | `result.Tables[0].Rows[0]["result_cnt"]` |
| [CS:1768](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L1768) | CheckUser | 1768 | `x.Field<T>("USER_ID")` |

## 3. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:449](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L449) | .ctor | 449 | this.Load += Form_Load |
| [CS:779](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L779) | InitEvent | 779 | cboDivision.SelectedIndexChanged += cboDivision_SelectedIndexChanged |
| [CS:781](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L781) | InitEvent | 781~783 | spd81 CellDoubleClick, KeyPress, Change |
| [CS:785](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L785) | InitEvent | 785~787 | spd82 CellDoubleClick, KeyPress, Change |
| [CS:789](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L789) | InitEvent | 789~791 | spd40 CellDoubleClick, KeyPress, Change |
| [CS:793](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L793) | InitEvent | 793~795 | spdEtc CellDoubleClick, KeyPress, Change |

## 4. Grid 구성

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:61](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L61) | getDivision | 61 | CString.GetCheckedListValue (CODE) |
| [CS:75](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L75) | getOperation | 75 | CString.GetCheckedListValue (CODE) |
| [CS:490](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L490) | InitControls | 490~492 | chkFCST, chkProduction, chkActive Checked = false |
| [CS:507](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L507) | CreateSpread | 507~513 | AddSheet 7회 (81, 81_UC, 81_HM, 81_ST, 40, 82, Etc) |
| [CS:515](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L515) | CreateSpread | 515~521 | GetSheetInfo 7회 |
| [CS:523](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L523) | CreateSpread | 523~529 | ChangeSheet 7회 |
| [CS:542](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L542) | InitSpread | 542~543 | InitSheet, SetSheetHeaderColumn(_si, 2) |
| [CS:548](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L548) | InitSpreadEtc | 548~549 | InitSheet, SetSheetHeaderColumn(siEtc, 2) |
| [CS:554](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L554) | InitSpread40 | 554~555 | InitSheet, SetSheetHeaderColumn(si40, 2) |
| [CS:604](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L604) | InitSpread81 | 604~605 | InitSheet, SetSheetHeaderColumn(si, 2), si 는 매개변수 |
| [CS:613](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L613) | InitSpread82 | 613~614 | InitSheet, SetSheetHeaderColumn(si82, 2) |
| [CS:925](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L925) | InitSpreadMain | 925 | ChangeSheet(this._sheetName) |
| [CS:1489](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L1489) | SaveData_Main | 1489 | SaveData 호출 |
| [CS:1521](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L1521) | SetVisibleSheet | 1521~1540 | Spread 7개 Visible false, DockStyle.None |
| [CS:1546](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L1546) | SetVisibleSheet | 1546~1583 | 선택 Spread 1개 DockStyle.Fill, Visible true |
| [CS:1786](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.cs#L1786) | ChangeColumnTitle | 1786 | 컬럼 Label = title |

## 5. designer.cs 속성

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [DS:126](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.designer.cs#L126) | InitializeComponent | 126~132 | usrConditionPanel1 Dock Top, Size 1798x41, HidePanel |
| [DS:415](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.designer.cs#L415) | InitializeComponent | 415 | chkActive Visible = false |
| [DS:454](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.designer.cs#L454) | InitializeComponent | 454 | chkBOM Visible = false |
| [DS:563](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.designer.cs#L563) | InitializeComponent | 563 | lblCombo1 Text = "Division*" |
| [DS:632](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.designer.cs#L632) | InitializeComponent | 632~935 | Spread 7개 헤더 스타일 (블록 시작 632, 682, 732, 782, 832, 882, 932) |
| [DS:973](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0080_GroupCodeManagement/SCP0080_GroupCodeManagement.designer.cs#L973) | InitializeComponent | 973 | 폼 Text = "SCP0080_GroupCodeManagement" |

# SCP0104 소스 링크

경로 앞부분 `06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0104_CAPA_Line_Assign\` 은 생략함.

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0104_CAPA_Line_Assign.cs | field dtYesOrNo | 67 | biz:CommonData.YesOrNo |
| SCP0104_CAPA_Line_Assign.cs | RefreshValid | 1737 | biz:CommonData.YesOrNo, UsrComboBox.DataBind |
| SCP0104_CAPA_Line_Assign.cs | GetSpdTitleAssign | 2094 | SCP.SCP0104_GET_SPREAD_TITLE |
| SCP0104_CAPA_Line_Assign.cs | CheckNameOnDummyCodeDB | 2970 | SCP.SCP0104_CHECK_NAME_ON_DUMMY_CODE |
| SCP0104_CAPA_Line_Assign.cs | SetQueryInfoAddNewVersion | 4608 | SCP.SCP0104_ADD_CAPA_NEW_VERSION |
| SCP0104_CAPA_Line_Assign.cs | SetQueryInfoGetAssign | 4633 | SCP.SCP0104_GET_CAPA_LINE_ASSIGN_{?_sheet_name} |
| SCP0104_CAPA_Line_Assign.cs | SetQueryInfoGetSOP | 4666 | SCP.SCP0104_GET_CAPA_LINE_SOP_{?_sheet_name} |
| SCP0104_CAPA_Line_Assign.cs | SetQueryInfoSaveAssignASSEMBLY | 4952 | SCP.SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY |
| SCP0104_CAPA_Line_Assign.cs | SetQueryInfoSaveAssignELTR | 5051 | SCP.SCP0104_SAVE_CAPA_LINE_ASSIGN_ELTR |
| SCP0104_CAPA_Line_Assign.cs | SetQueryInfoSaveSOP | 5157 | SCP.SCP0104_SAVE_CAPA_LINE_SOP_{?this._sheet_name} |
| SCP0104_CAPA_Line_Assign.cs | SetQueryInfoTestIF | 6085 | XIF_DW.DW0105_GET_RESULT |
| SCP0104_CAPA_Line.cs | SetQueryInfoGet | 826 | SCP.SCP0104_GET_CAPA_LINE_{?_division_type_name} |
| SCP0104_CAPA_Line_Assign_Model.cs | CheckNameOnDummyCodeDB | 843 | SCP.SCP0104_CHECK_NAME_ON_DUMMY_CODE |
| SCP0104_CAPA_Line_Assign_Model.cs | SetQueryInfoGet | 1084 | SCP.SCP0104_GET_CAPA_LINE_ASSIGN_MDL_{?_sheet_name} |

## 2. 주석 처리됨

| 파일 | 줄 | 내용 |
|---|---:|---|
| SCP0104_CAPA_Line_Assign.cs | 4713 | SCP.SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY |
| SCP0104_CAPA_Line_Assign.cs | 4830 | SCP.SCP0104_SAVE_CAPA_LINE_ASSIGN_ELTR |
| SCP0104_CAPA_Line_Assign.cs | 6050 | SELECT * FROM  TBL_TEST1 |

## 3. 결과 컬럼 읽기

| 파일 | 메서드 | 줄 | 컬럼 |
|---|---|---:|---|
| SCP0104_CAPA_Line_Assign.cs | GetCurrVersionProgessStatus | 1580 | PROG_STAT |
| SCP0104_CAPA_Line_Assign.cs | RefreshProgressStatus | 1602, 1604, 1605 | PROG_STAT, PROG_STAT_NAME |
| SCP0104_CAPA_Line_Assign.cs | RefreshLine | 1664~1693 | CODE, SEQ1, SEQ2 |
| SCP0104_CAPA_Line_Assign.cs | SetSpreadNameToCode | 1762~1801 | CODE, NAME |
| SCP0104_CAPA_Line_Assign.cs | SetCodeName | 2695, 2721, 2743, 2768, 2792, 2816 | NAME |
| SCP0104_CAPA_Line_Assign.cs | GetNameById | 2927 | NAME |
| SCP0104_CAPA_Line_Assign.cs | GetIdByName | 2949 | CODE |
| SCP0104_CAPA_Line_Assign.cs | CheckNameOnDummyCodeDB | 2990 | CODE |
| SCP0104_CAPA_Line_Assign.cs | AppendNewDummyCode | 3054~3056 | CODE_TP, CODE, NAME |
| SCP0104_CAPA_Line_Assign.cs | AfterAddNewVersion | 4342 | result_code |
| SCP0104_CAPA_Line_Assign.cs | SetVisibleSheetColumns | 4422~4485 | COLUMN_NAME |
| SCP0104_CAPA_Line_Assign.cs | AfterSaveData | 4569, 4572 | result_code, result_cnt |
| SCP0104_CAPA_Line_Assign_Model.cs | CheckNameOnDummyCodeDB | 863 | CODE |

## 4. Grid 정의

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0104_CAPA_Line_Assign.cs | CreateSpread | 2064, 2065 | AddSheet ASSEMBLY, ELTR (spdAssign) |
| SCP0104_CAPA_Line_Assign.cs | CreateSpread | 2067, 2068 | AddSheet SOP_ASSEMBLY, SOP_ELTR (spdSOP) |
| SCP0104_CAPA_Line_Assign.cs | InitSpreadAssign | 2127, 2131, 2133 | GetSheetInfo, InitSheet, ChangeSheet |
| SCP0104_CAPA_Line_Assign.cs | InitSpreadSOP | 2147, 2151, 2153 | GetSheetInfo, InitSheet, ChangeSheet |
| SCP0104_CAPA_Line_Assign.cs | RefreshSheetHeaderAssign | 2161, 2163 | SetSheetHeaderColumnSetInfo, SetSheetHeaderColumnSCP |
| SCP0104_CAPA_Line_Assign.cs | RefreshSheetHeaderSOP | 2187 | SetSheetHeaderColumnSCP |
| SCP0104_CAPA_Line_Assign.cs | SetVisibleSheetColumns | 4378, 4404, 4424~4443, 4450, 4468~4487 | SetVisibleSheetColumn |
| SCP0104_CAPA_Line_Assign.cs | ChangeColumnNameToCodeName | 1380, 1385 | ColumnName = CODE, NAME |
| SCP0104_CAPA_Line.cs | CreateSpread | 538 | AddSheet LINE |
| SCP0104_CAPA_Line.cs | AddSelectCheckColumn | 548~557 | CHK 컬럼 |
| SCP0104_CAPA_Line.cs | InitSpread | 566~577 | Sheets[i].Visible, GetSheetInfo, InitSheet, AddSelectCheckColumn, ChangeSheet |
| SCP0104_CAPA_Line.cs | RefreshSheetHeader | 586 | SetSheetHeaderColumnSCP |
| SCP0104_CAPA_Line.cs | ChangeColumnNameToCodeName | 390, 395 | ColumnName = CODE, NAME |
| SCP0104_CAPA_Line_Assign_Model.cs | CreateSpread | 667, 668 | AddSheet SOP_MODEL_ASSEMBLY, SOP_MODEL_ELTR |
| SCP0104_CAPA_Line_Assign_Model.cs | AddSelectCheckColumn | 678~688 | CHK 컬럼 |
| SCP0104_CAPA_Line_Assign_Model.cs | InitSpread | 701~709 | GetSheetInfo, InitSheet, AddSelectCheckColumn, ChangeSheet |
| SCP0104_CAPA_Line_Assign_Model.cs | RefreshSheetHeader | 718 | SetSheetHeaderColumnSCP |
| SCP0104_CAPA_Line_Assign_Model.cs | ChangeColumnNameToCodeName | 490, 495 | ColumnName = CODE, NAME |
| SCP0104_CAPA_Line_Assign.Designer.cs | InitializeComponent | 984~987, 1047~1050 | 헤더 스타일 ColumnHeaderDefaultEnhanced |
| SCP0104_CAPA_Linen.Designer.cs | InitializeComponent | 1050~1053, 1113~1116 | 헤더 스타일 ColumnHeaderDefaultEnhanced |
| SCP0104_CAPA_Line.Designer.cs | InitializeComponent | 627~630 | 헤더 스타일 ColumnHeaderDefaultEnhanced |
| SCP0104_CAPA_Line_Assign_Model.Designer.cs | InitializeComponent | 759~762 | 헤더 스타일 ColumnHeaderDefaultEnhanced |

## 5. 이벤트 등록 위치

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0104_CAPA_Line_Assign.cs | .ctor | 1339 | this.Load += Form_Load |
| SCP0104_CAPA_Line_Assign.cs | InitEvent | 2194~2220 | cboDivision, cboVersion, cboVersionSeq, clbSite, clbPlant, clbFactory, clbLine, clbOperation, spdAssign 5종, btnSopNew, btnItemId, rgrpDivisionType |
| SCP0104_CAPA_Line_Assign.cs | _defaultDataModel_Changed | 2566, 2567, 2660, 2661 | 해제 → 재등록 |
| SCP0104_CAPA_Line_Assign.cs | AfterFindDataAssign | 4507, 4510 | _defaultDataModel.Changed 해제 → 재등록 |
| SCP0104_CAPA_Line_Assign.cs | spdAssign_CellDoubleClick | 5737, 5738, 5746, 5747 | 해제 → 재등록 |
| SCP0104_CAPA_Line_Assign.Designer.cs | InitializeComponent | 213 | btnColumn.Click += btnColumn_Click |
| SCP0104_CAPA_Line.cs | .ctor | 360 | this.Load += Form_Load |
| SCP0104_CAPA_Line.cs | InitEvent | 593~607 | 등록 8줄 |
| SCP0104_CAPA_Line.cs | ClearEvent | 649~664 | 해제 9줄 |
| SCP0104_CAPA_Line_Assign_Model.cs | .ctor | 451 | this.Load += Form_Load |
| SCP0104_CAPA_Line_Assign_Model.cs | InitEvent | 725~741 | 등록 10줄 |
| SCP0104_CAPA_Line_Assign_Model.cs | ClearEvent | 783~799 | 해제 11줄 |

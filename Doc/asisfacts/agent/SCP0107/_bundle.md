# SCP0107 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.
> ⚠ .sln 미등록 전용 프로젝트(current 로 취급 · files.csv sln_registered=N): 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.csproj

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.csproj | 480 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.csproj | 317 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.csproj | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.csproj | 1781 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.csproj | 950 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| ctor:.ctor | .ctor > GetTitleSet | 410 | SCM.SCM0002_GET_TITLESET_POPUP | MATCH | SP SCM0002_GET_TITLESET_POPUP |
| button:FindButton | FindButton > FindData | 445 | SCP.SCP0083_GET_DIO_REPORT_H | MATCH | SP SCP0083_GET_DIO_REPORT_H |
| button:FindButton | FindButton > FindData > FindDataMain > SetQueryInfoGet | 1598 | SCP.SCP0107_GET_CAPA_TEEP_ASSEMBLY\|SCP.SCP0107_GET_CAPA_TEEP_ELTR | MATCH_PATTERN | SP SCP0107_GET_CAPA_TEEP_ASSEMBLY \| SP SCP0107_GET_CAPA_TEEP_ELTR |
| event:this.btnColumn.Click | btnColumn_Click > BeforeFindData > RefreshSheetHeader > GetSpdTitle | 1204 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH | SP SCP0104_GET_SPREAD_TITLE |
| event:this.cboVersion.SelectedIndexChanged | cboVersion_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | 1204 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH | SP SCP0104_GET_SPREAD_TITLE |
| event:this.cboVersionSeq.SelectedIndexChanged | cboVersionSeq_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | 1204 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH | SP SCP0104_GET_SPREAD_TITLE |
| event:this.clbDivision.SelectedIndexChanged | clbDivision_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | 1204 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH | SP SCP0104_GET_SPREAD_TITLE |
| event:this.Load | Form_Load > CreateSpread > RefreshSheetHeader > GetSpdTitle | 1204 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH | SP SCP0104_GET_SPREAD_TITLE |
| event:this.rgrpDivisionType.SelectedIndexChanged | rgrpDivisionType_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | 1204 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH | SP SCP0104_GET_SPREAD_TITLE |
| unreached:(진입점 미연결) | <field:dtYesOrNo> | 70 | biz:CommonData.YesOrNo | BIZ_MATCH |  |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| biz:CommonData.YesOrNo | BIZ_MATCH | 1 |  |  |  |
| SCM.SCM0002_GET_TITLESET_POPUP | MATCH | 1 | SP SCM0002_GET_TITLESET_POPUP | EXEC:SCM0002_GET_TITLESET_POPUP, EXEC:SCM0002_SET_DEFAULT_TITLESET_POPUP, REF:FN_SCM_SYS_NVL, SELECT:SCM_MST_SHEET_COLUMNS, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_MST_SHEET_MEASURE, INSERT:SCM_MST_TITLESET_USER |  |
| SCP.SCP0083_GET_DIO_REPORT_H | MATCH | 1 | SP SCP0083_GET_DIO_REPORT_H | EXEC:SCP0083_GET_DIO_REPORT_H, DYNAMIC@SCP0083_GET_DIO_REPORT_H |  |
| SCP.SCP0104_GET_SPREAD_TITLE | MATCH | 1 | SP SCP0104_GET_SPREAD_TITLE | EXEC:SCP0104_GET_SPREAD_TITLE, REF:FN_SCP0104_GET_SPREAD_TITLE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_SYS_CALENDAR_M |  |
| SCP.SCP0107_GET_CAPA_TEEP_ASSEMBLY\|SCP.SCP0107_GET_CAPA_TEEP_ELTR | MATCH_PATTERN | 1 | SP SCP0107_GET_CAPA_TEEP_ASSEMBLY \| SP SCP0107_GET_CAPA_TEEP_ELTR | EXEC:SCP0107_GET_CAPA_TEEP_ASSEMBLY, INSERT:#TBLSCP0107_DATE_COLS, REF:FN_SCP0104_GET_SPREAD_TITLE, INSERT:#TBLSCP0107_PLAN_TP, SELECT:#TBLSCP0107_DATE_COLS, INSERT:#TBLSCP0107_MEASURE_ALL, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#TBLSCP0107_MEASURE_VISIBLE, SELECT:SCM_MST_SHEET_MEASURE, INSERT:#TBLSCP0107_MEASURE, SELECT:#TBLSCP0107_MEASURE_ALL, SELECT:#TBLSCP0107_MEASURE_VISIBLE, INSERT:#TBLSCP0104_CODE_ALL, SELECT:SCP_MST_CAPA_LINE, INSERT:#TBLSCP0104_SITE, SELECT:#TBLSCP0104_CODE_ALL, INSERT:#TBLSCP0104_COMPANY, INSERT:#TBLSCP0104_PLANT, INSERT:#TBLSCP0104_FACTORY, INSERT:#TBLSCP0104_LINE, INSERT:#TBLSCP0104_OPERATION, SELECT:SCM_MST_OPERATION_SN, SELECT:SCM_ADM_LOOKUP_MASTER, SELECT:SCP_MST_CAPA_VERSION, REF:STRING_SPLIT, INSERT:#TBLSCP0107_DAY_CNT, INSERT:#TBLSCP0107_RAW_TEMP_ALL, SELECT:SCP_MST_CAPA_LOSS_PLAN_LN_CUTF, INSERT:#TBLSCP0107_YYYYMM_DDN, SELECT:#TBLSCP0107_RAW_TEMP_ALL, INSERT:#TBLSCP0107_OPERATION_KEY, INSERT:#TBLSCP0107_OPERATION_TOTAL, SELECT:#TBLSCP0107_OPERATION_TOTAL, SELECT:#TBLSCP0107_YYYYMM_DDN, SELECT:#TBLSCP0107_OPERATION_KEY, REF:SCM_ARR_SPL_CNT, INSERT:#TBLSCP0107_YYYYMM_DDN_DV, INSERT:#TBLSCP0107_OPERATION_KEY_DV, INSERT:#TBLSCP0107_OPERATION_TOTAL_DV, SELECT:#TBLSCP0107_OPERATION_TOTAL_DV, SELECT:#TBLSCP0107_YYYYMM_DDN_DV, SELECT:#TBLSCP0107_OPERATION_KEY_DV, INSERT:#TBLSCP0107_RAW_ALL, SELECT:#TBLSCP0107_MEASURE, INSERT:#TBLSCP0107_RAW, SELECT:#TBLSCP0107_RAW_ALL, DYNAMIC@SCP0107_GET_CAPA_TEEP_ASSEMBLY, SELECT:SCM_SYS_CALENDAR_M, EXEC:SCP0107_GET_CAPA_TEEP_ELTR, INSERT:#TBLSCP0107_EQP, SELECT:SCP_MST_CAPA_ELTR_LINE, SELECT:SCP_MST_CAPA_ELTR_LOSS_PLAN_LN_CUTF, INSERT:#TBLSCP0107_TOTAL_KEY, SELECT:#TBLSCP0107_TOTAL_KEY, INSERT:#TBLSCP0107_TOTAL_KEY_DV, SELECT:#TBLSCP0107_TOTAL_KEY_DV, DYNAMIC@SCP0107_GET_CAPA_TEEP_ELTR |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| GetCurrVersionProgessStatus | dtProgressStatusCurr.Rows[0] | PROG_STAT |
| RefreshLine | _dt.Rows[i] | CODE, SEQ1, SEQ2 |
| ResetWidth | spdUser.ActiveSheet.Columns | COLUMN_LABEL_NAME |
| SetFixColumnStatus | svSource.Columns | COLUMN_NAME |
| SetTitleSet | svSource.Columns | COLUMN_NAME, USER_SELECTABLE_FLAG, SORT_ORDER_NO, LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME, COLUMN_LABEL_NAME, SORT_METHOD_CODE, USER_SORT_METHOD_CODE |
| SetTitleSet | svTarget.Columns | COLUMN_NAME, COLUMN_LABEL_NAME, SMALL_CLASS_LABEL_NAME, LARGE_CLASS_LABEL_NAME, SORT_METHOD_CODE, SORT_ORDER_NO, USER_SORT_METHOD_CODE, USER_SELECTABLE_FLAG |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| SetSheetHeaderColumn | InitSpread:150, InitSpread:157 | SpreadInfo.SetSheetHeaderColumn | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |
| GetCheckedListValue | getDivision:203 | CString.GetCheckedListValue | CODE |
| GetCheckedListValueNone | getSite:363, getPlant:401, getFactory:425, getLine:449, getOperation:473, getElectrodeType:497 | CString.GetCheckedListValueNone | CODE |
| GetSpdTitle | RefreshSheetHeader:1277 | SpreadInfo.GetSpdTitle | COLUMN_NAME, SORT_ORDER_NO |
| SetSheetHeaderColumnSCP | RefreshSheetHeader:1279 | SpreadInfo.SetSheetHeaderColumnSCP | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this | Load | Form_Load | .ctor:82 |
| this | Load | Form_Load | .ctor:787 |
| this.clbDivision | SelectedIndexChanged | clbDivision_SelectedIndexChanged | InitEvent:1321 |
| this.cboVersion | SelectedIndexChanged | cboVersion_SelectedIndexChanged | InitEvent:1322 |
| this.cboVersionSeq | SelectedIndexChanged | cboVersionSeq_SelectedIndexChanged | InitEvent:1323 |
| this.clbSite | SelectedIndexChanged | clbSite_SelectedIndexChanged | InitEvent:1324 |
| this.clbPlant | SelectedIndexChanged | clbPlant_SelectedIndexChanged | InitEvent:1325 |
| this.clbFactory | SelectedIndexChanged | clbFactory_SelectedIndexChanged | InitEvent:1326 |
| this.clbLine | SelectedIndexChanged | clbLine_SelectedIndexChanged | InitEvent:1327 |
| this.clbOperation | SelectedIndexChanged | clbOperation_SelectedIndexChanged | InitEvent:1328 |
| this.rgrpDivisionType | SelectedIndexChanged | rgrpDivisionType_SelectedIndexChanged | InitEvent:1330 |
| this.btnColumn | Click | btnColumn_Click | InitEvent:1331 |

## 6. 컨트롤 (48개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 12 | Division1, layoutControlItem8, lciOperation, layoutControlItem2, lciElectrodeType, Division, VersionSeq, PlanType, layoutControlItem6, layoutControlItem4, lciDivisionType, layoutControlItem1 |
| UsrCheckedList | 7 | clbLine, clbOperation, clbFactory, clbPlant, clbSite, clbElectrodeType, clbDivision |
| EmptySpaceItem | 4 | emptySpaceItem12, emptySpaceItem1, emptySpaceItem5, emptySpaceItem2 |
| FpSpread | 3 | spdBase, spdUser, spdMain |
| SheetView | 3 | spdBase_Sheet1, spdUser_Sheet1, spdMain_Sheet1 |
| Panel | 3 | pnlCenter, pnlCenterButton, pnlBottom |
| Button | 2 | btnRight, btnLeft |
| UsrButtonList | 2 | usrButtonList2, usrButtonList1 |
| UsrLayoutControl | 2 | usrLayoutControl1, usrLayoutControl2 |
| LayoutControlGroup | 2 | layoutControlGroup1, layoutControlGroup2 |
| UsrCombo | 2 | cboVersion, cboVersionSeq |
| SplitContainer | 1 | splMain |
| ImageList | 1 | imageList1 |
| UsrConditionPanel | 1 | usrConditionPanel1 |
| TextBox | 1 | txtPlanType |
| RadioGroup | 1 | rgrpDivisionType |
| UsrButton | 1 | btnColumn |

## 7. 확인 필요 (1건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|
| 1598 | SetQueryInfoGet | SCP.SCP0107_GET_CAPA_TEEP_{?_sheet_name} | MATCH_PATTERN | 후보 복수 — 패턴 매칭, 실행 시 결정 · matches=2 |

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 49 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_ADM_LOOKUP_MASTER_DETAIL | 2 | dbmeta_dbo_SCM_ADM_LOOKUP_MASTER_DETAIL.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 50 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.SCM_MST_SHEET_MEASURE | 56 | dbmeta_dbo_SCM_MST_SHEET_MEASURE.csv |
| dbo.SCM_MST_TITLESET_USER | 137 | dbmeta_dbo_SCM_MST_TITLESET_USER.csv |
| dbo.TB_FX_Favorite | 3 | dbmeta_dbo_TB_FX_Favorite.csv |
| dbo.TB_FX_GroupMenuAuth | 5 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| dbo.TB_FX_MenuItemInfo | 1 | dbmeta_dbo_TB_FX_MenuItemInfo.csv |
| dbo.TB_FX_ProgramInfo | 1 | dbmeta_dbo_TB_FX_ProgramInfo.csv |

## 9. 주석/비활성 처리된 호출 (0건, 활성 집계 제외)
| 줄 | 값 | 상태 |
|---:|---|---|

## 10. Division별 Grid 정의 (메타 규칙 전개, 상세 grid_rule.csv)
규칙: DIVISION_ID 빈값=전체 / VISIBLE_FLAG·VALID_YN='Y' / USER_SELECTABLE_FLAG='N'=필수 / DEFAULT_FLAG='Y'=기본 / 그 외=선택. 셀 값은 `필수+기본/선택` 컬럼 수.

| 테이블 | 프로그램 | 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCM_MST_SHEET_COLUMNS | SCP0107 | ASSEMBLY | 17/0 | 17/0 | 17/0 | 17/0 | 17/0 | 17/0 | 17/0 | 17/0 | 17/0 | 17/0 | 17/0 | 17/0 | 17/0 | 17/0 |
| SCM_MST_SHEET_COLUMNS | SCP0107 | ELTR | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 | 16/0 |
| SCM_MST_SHEET_MEASURE | SCP0107 | ASSEMBLY | 28/0 | 28/0 | 28/0 | 28/0 | 28/0 | 28/0 | 28/0 | 28/0 | 28/0 | 28/0 | 28/0 | 28/0 | 28/0 | 28/0 |
| SCM_MST_SHEET_MEASURE | SCP0107 | ELTR | 28/0 | 28/0 | 28/0 | 28/0 | 28/0 | 28/0 | 28/0 | 28/0 | 28/0 | 28/0 | 28/0 | 28/0 | 28/0 | 28/0 |

실제 SP 실행 결과 대조: 28개 시트×division 비교, 차이 840건 (grid_diff.csv). 날짜 컬럼 등 SP가 생성하는 컬럼은 '메타에 없음'으로 표시됩니다.

## 11. 코드로 정의된 Grid — 구성 방식: **HYBRID: META(프레임워크) + HARDCODED (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: SpdBase, SpdUser, {?kvp.Key}
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumn@InitSpread:150, SetSheetHeaderColumn@InitSpread:157, SetSheetHeaderColumnSCP@RefreshSheetHeader:1279

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| InitSpread |  | 151 | 하드코딩 | AddTextColumn | ColumnName | COLUMN_NAME |  |
| InitSpread |  | 152 | 하드코딩 | AddTextColumn | COLUMN_LABEL_NAME | COLUMN_LABEL_NAME |  |
| InitSpread |  | 158 | 하드코딩 | AddTextColumn | COLUMN_NAME | COLUMN_NAME |  |
| InitSpread |  | 159 | 하드코딩 | AddTextColumn | COLUMN_LABEL_NAME | COLUMN_LABEL_NAME |  |
| SetTitleSet | 0 | 304 | 표시/라벨 변경 | set:Text | Text = {?sColumnName} | COLUMN_NAME | foreach(i in selectIndex.Keys) |
| SetTitleSet | 0 | 305 | 표시/라벨 변경 | set:Text | Text = {?sLabelName} | COLUMN_LABEL_NAME | foreach(i in selectIndex.Keys) |
| SetTitleSet | 0 | 306 | 표시/라벨 변경 | set:Text | Text = {?sSLabelName} | SMALL_CLASS_LABEL_NAME | foreach(i in selectIndex.Keys) |
| SetTitleSet | 0 | 307 | 표시/라벨 변경 | set:Text | Text = {?sLLabelName} | LARGE_CLASS_LABEL_NAME | foreach(i in selectIndex.Keys) |
| SetTitleSet | 0 | 308 | 표시/라벨 변경 | set:Text | Text = {?sSortMethod} | SORT_METHOD_CODE | foreach(i in selectIndex.Keys) |
| SetTitleSet | 0 | 309 | 표시/라벨 변경 | set:Text | Text = {?sSortOrderNo} | SORT_ORDER_NO | foreach(i in selectIndex.Keys) |
| SetTitleSet | 0 | 310 | 표시/라벨 변경 | set:Text | Text = {?sUSortMethod} | USER_SORT_METHOD_CODE | foreach(i in selectIndex.Keys) |
| SetTitleSet | 0 | 311 | 표시/라벨 변경 | set:Text | Text = {?sUserSelectedFlag} | USER_SELECTABLE_FLAG | foreach(i in selectIndex.Keys) |
| FindData |  | 437 | 표시/라벨 변경 | SetColumnHeader | 0 | SEL_COLUMN |  |
| ChangeColumnNameToCodeName |  | 814 | 표시/라벨 변경 | set:ColumnName | ColumnName = CODE |  | if(tbl.Columns.Contains(codeColumnName)) |
| ChangeColumnNameToCodeName |  | 819 | 표시/라벨 변경 | set:ColumnName | ColumnName = NAME |  | if(tbl.Columns.Contains(nameColumnName)) |
| SetVisibleSheetColumns |  | 1459 | 표시/라벨 변경 | SetVisibleSheetColumn | {?GetSheetInfo(spdMain.Name, _sheet_idx)} |  |  |
| InitializeComponent |  | 800 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 801 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 802 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 803 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| ASSEMBLY | 메타 정의만, 코드 미참조(미사용 가능) | 17 | 17 | 17 | 17 | 17 | 17 | 17 | 17 | 17 | 17 | 17 | 17 | 17 | 17 |
| ELTR | 메타 정의만, 코드 미참조(미사용 가능) | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 |
| SpdBase | 코드 하드코딩 전용(메타 없음) | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| SpdUser | 코드 하드코딩 전용(메타 없음) | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (5 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","GetTitleSet","410","ctor","fox","SCM.SCM0002_GET_TITLESET_POPUP","SCM.SCM0002_GET_TITLESET_POPUP","MATCH","SP SCM0002_GET_TITLESET_POPUP","EXEC:SCM0002_GET_TITLESET_POPUP, EXEC:SCM0002_SET_DEFAULT_TITLESET_POPUP, REF:FN_SCM_SYS_NVL, SELECT:SCM_MST_SHEET_COLUMNS, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_MST_SHEET_MEASURE, INSERT:SCM_MST_TITLESET_USER","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","FindData","445","ctor","fox","SCP.SCP0083_GET_DIO_REPORT_H","SCP.SCP0083_GET_DIO_REPORT_H","MATCH","SP SCP0083_GET_DIO_REPORT_H","EXEC:SCP0083_GET_DIO_REPORT_H, DYNAMIC@SCP0083_GET_DIO_REPORT_H","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","<field:dtYesOrNo>","70","derived","biz","CommonData.YesOrNo","biz:CommonData.YesOrNo","BIZ_MATCH","","","Data.Common[case Type.YesOrNo:Type.YesOrNo] > Data.CallBizData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","GetSpdTitle","1204","ctor","fox","SCP.SCP0104_GET_SPREAD_TITLE","SCP.SCP0104_GET_SPREAD_TITLE","MATCH","SP SCP0104_GET_SPREAD_TITLE","EXEC:SCP0104_GET_SPREAD_TITLE, REF:FN_SCP0104_GET_SPREAD_TITLE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_SYS_CALENDAR_M","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","SetQueryInfoGet","1598","prop","fox","SCP.SCP0107_GET_CAPA_TEEP_{?_sheet_name}","SCP.SCP0107_GET_CAPA_TEEP_ASSEMBLY|SCP.SCP0107_GET_CAPA_TEEP_ELTR","MATCH_PATTERN","SP SCP0107_GET_CAPA_TEEP_ASSEMBLY | SP SCP0107_GET_CAPA_TEEP_ELTR","EXEC:SCP0107_GET_CAPA_TEEP_ASSEMBLY, INSERT:#TBLSCP0107_DATE_COLS, REF:FN_SCP0104_GET_SPREAD_TITLE, INSERT:#TBLSCP0107_PLAN_TP, SELECT:#TBLSCP0107_DATE_COLS, INSERT:#TBLSCP0107_MEASURE_ALL, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#TBLSCP0107_MEASURE_VISIBLE, SELECT:SCM_MST_SHEET_MEASURE, INSERT:#TBLSCP0107_MEASURE, SELECT:#TBLSCP0107_MEASURE_ALL, SELECT:#TBLSCP0107_MEASURE_VISIBLE, INSERT:#TBLSCP0104_CODE_ALL, SELECT:SCP_MST_CAPA_LINE, INSERT:#TBLSCP0104_SITE, SELECT:#TBLSCP0104_CODE_ALL, INSERT:#TBLSCP0104_COMPANY, INSERT:#TBLSCP0104_PLANT, INSERT:#TBLSCP0104_FACTORY, INSERT:#TBLSCP0104_LINE, INSERT:#TBLSCP0104_OPERATION, SELECT:SCM_MST_OPERATION_SN, SELECT:SCM_ADM_LOOKUP_MASTER, SELECT:SCP_MST_CAPA_VERSION, REF:STRING_SPLIT, INSERT:#TBLSCP0107_DAY_CNT, INSERT:#TBLSCP0107_RAW_TEMP_ALL, SELECT:SCP_MST_CAPA_LOSS_PLAN_LN_CUTF, INSERT:#TBLSCP0107_YYYYMM_DDN, SELECT:#TBLSCP0107_RAW_TEMP_ALL, INSERT:#TBLSCP0107_OPERATION_KEY, INSERT:#TBLSCP0107_OPERATION_TOTAL, SELECT:#TBLSCP0107_OPERATION_TOTAL, SELECT:#TBLSCP0107_YYYYMM_DDN, SELECT:#TBLSCP0107_OPERATION_KEY, REF:SCM_ARR_SPL_CNT, INSERT:#TBLSCP0107_YYYYMM_DDN_DV, INSERT:#TBLSCP0107_OPERATION_KEY_DV, INSERT:#TBLSCP0107_OPERATION_TOTAL_DV, SELECT:#TBLSCP0107_OPERATION_TOTAL_DV, SELECT:#TBLSCP0107_YYYYMM_DDN_DV, SELECT:#TBLSCP0107_OPERATION_KEY_DV, INSERT:#TBLSCP0107_RAW_ALL, SELECT:#TBLSCP0107_MEASURE, INSERT:#TBLSCP0107_RAW, SELECT:#TBLSCP0107_RAW_ALL, DYNAMIC@SCP0107_GET_CAPA_TEEP_ASSEMBLY, SELECT:SCM_SYS_CALENDAR_M, EXEC:SCP0107_GET_CAPA_TEEP_ELTR, INSERT:#TBLSCP0107_EQP, SELECT:SCP_MST_CAPA_ELTR_LINE, SELECT:SCP_MST_CAPA_ELTR_LOSS_PLAN_LN_CUTF, INSERT:#TBLSCP0107_TOTAL_KEY, SELECT:#TBLSCP0107_TOTAL_KEY, INSERT:#TBLSCP0107_TOTAL_KEY_DV, SELECT:#TBLSCP0107_TOTAL_KEY_DV, DYNAMIC@SCP0107_GET_CAPA_TEEP_ELTR","","matches=2"
```

### FILE flow.csv (10 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","button","FindButton","FindButton > FindData","FindData","445","SCP.SCP0083_GET_DIO_REPORT_H","MATCH","SP SCP0083_GET_DIO_REPORT_H","EXEC:SCP0083_GET_DIO_REPORT_H, DYNAMIC@SCP0083_GET_DIO_REPORT_H"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","ctor",".ctor",".ctor > GetTitleSet","GetTitleSet","410","SCM.SCM0002_GET_TITLESET_POPUP","MATCH","SP SCM0002_GET_TITLESET_POPUP","EXEC:SCM0002_GET_TITLESET_POPUP, EXEC:SCM0002_SET_DEFAULT_TITLESET_POPUP, REF:FN_SCM_SYS_NVL, SELECT:SCM_MST_SHEET_COLUMNS, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_MST_SHEET_MEASURE, INSERT:SCM_MST_TITLESET_USER"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","event","this.Load","Form_Load > CreateSpread > RefreshSheetHeader > GetSpdTitle","GetSpdTitle","1204","SCP.SCP0104_GET_SPREAD_TITLE","MATCH","SP SCP0104_GET_SPREAD_TITLE","EXEC:SCP0104_GET_SPREAD_TITLE, REF:FN_SCP0104_GET_SPREAD_TITLE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","event","this.clbDivision.SelectedIndexChanged","clbDivision_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle","GetSpdTitle","1204","SCP.SCP0104_GET_SPREAD_TITLE","MATCH","SP SCP0104_GET_SPREAD_TITLE","EXEC:SCP0104_GET_SPREAD_TITLE, REF:FN_SCP0104_GET_SPREAD_TITLE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","event","this.cboVersion.SelectedIndexChanged","cboVersion_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle","GetSpdTitle","1204","SCP.SCP0104_GET_SPREAD_TITLE","MATCH","SP SCP0104_GET_SPREAD_TITLE","EXEC:SCP0104_GET_SPREAD_TITLE, REF:FN_SCP0104_GET_SPREAD_TITLE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","event","this.cboVersionSeq.SelectedIndexChanged","cboVersionSeq_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle","GetSpdTitle","1204","SCP.SCP0104_GET_SPREAD_TITLE","MATCH","SP SCP0104_GET_SPREAD_TITLE","EXEC:SCP0104_GET_SPREAD_TITLE, REF:FN_SCP0104_GET_SPREAD_TITLE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","event","this.rgrpDivisionType.SelectedIndexChanged","rgrpDivisionType_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle","GetSpdTitle","1204","SCP.SCP0104_GET_SPREAD_TITLE","MATCH","SP SCP0104_GET_SPREAD_TITLE","EXEC:SCP0104_GET_SPREAD_TITLE, REF:FN_SCP0104_GET_SPREAD_TITLE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","event","this.btnColumn.Click","btnColumn_Click > BeforeFindData > RefreshSheetHeader > GetSpdTitle","GetSpdTitle","1204","SCP.SCP0104_GET_SPREAD_TITLE","MATCH","SP SCP0104_GET_SPREAD_TITLE","EXEC:SCP0104_GET_SPREAD_TITLE, REF:FN_SCP0104_GET_SPREAD_TITLE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","button","FindButton","FindButton > FindData > FindDataMain > SetQueryInfoGet","SetQueryInfoGet","1598","SCP.SCP0107_GET_CAPA_TEEP_ASSEMBLY|SCP.SCP0107_GET_CAPA_TEEP_ELTR","MATCH_PATTERN","SP SCP0107_GET_CAPA_TEEP_ASSEMBLY | SP SCP0107_GET_CAPA_TEEP_ELTR","EXEC:SCP0107_GET_CAPA_TEEP_ASSEMBLY, INSERT:#TBLSCP0107_DATE_COLS, REF:FN_SCP0104_GET_SPREAD_TITLE, INSERT:#TBLSCP0107_PLAN_TP, SELECT:#TBLSCP0107_DATE_COLS, INSERT:#TBLSCP0107_MEASURE_ALL, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#TBLSCP0107_MEASURE_VISIBLE, SELECT:SCM_MST_SHEET_MEASURE, INSERT:#TBLSCP0107_MEASURE, SELECT:#TBLSCP0107_MEASURE_ALL, SELECT:#TBLSCP0107_MEASURE_VISIBLE, INSERT:#TBLSCP0104_CODE_ALL, SELECT:SCP_MST_CAPA_LINE, INSERT:#TBLSCP0104_SITE, SELECT:#TBLSCP0104_CODE_ALL, INSERT:#TBLSCP0104_COMPANY, INSERT:#TBLSCP0104_PLANT, INSERT:#TBLSCP0104_FACTORY, INSERT:#TBLSCP0104_LINE, INSERT:#TBLSCP0104_OPERATION, SELECT:SCM_MST_OPERATION_SN, SELECT:SCM_ADM_LOOKUP_MASTER, SELECT:SCP_MST_CAPA_VERSION, REF:STRING_SPLIT, INSERT:#TBLSCP0107_DAY_CNT, INSERT:#TBLSCP0107_RAW_TEMP_ALL, SELECT:SCP_MST_CAPA_LOSS_PLAN_LN_CUTF, INSERT:#TBLSCP0107_YYYYMM_DDN, SELECT:#TBLSCP0107_RAW_TEMP_ALL, INSERT:#TBLSCP0107_OPERATION_KEY, INSERT:#TBLSCP0107_OPERATION_TOTAL, SELECT:#TBLSCP0107_OPERATION_TOTAL, SELECT:#TBLSCP0107_YYYYMM_DDN, SELECT:#TBLSCP0107_OPERATION_KEY, REF:SCM_ARR_SPL_CNT, INSERT:#TBLSCP0107_YYYYMM_DDN_DV, INSERT:#TBLSCP0107_OPERATION_KEY_DV, INSERT:#TBLSCP0107_OPERATION_TOTAL_DV, SELECT:#TBLSCP0107_OPERATION_TOTAL_DV, SELECT:#TBLSCP0107_YYYYMM_DDN_DV, SELECT:#TBLSCP0107_OPERATION_KEY_DV, INSERT:#TBLSCP0107_RAW_ALL, SELECT:#TBLSCP0107_MEASURE, INSERT:#TBLSCP0107_RAW, SELECT:#TBLSCP0107_RAW_ALL, DYNAMIC@SCP0107_GET_CAPA_TEEP_ASSEMBLY, SELECT:SCM_SYS_CALENDAR_M, EXEC:SCP0107_GET_CAPA_TEEP_ELTR, INSERT:#TBLSCP0107_EQP, SELECT:SCP_MST_CAPA_ELTR_LINE, SELECT:SCP_MST_CAPA_ELTR_LOSS_PLAN_LN_CUTF, INSERT:#TBLSCP0107_TOTAL_KEY, SELECT:#TBLSCP0107_TOTAL_KEY, INSERT:#TBLSCP0107_TOTAL_KEY_DV, SELECT:#TBLSCP0107_TOTAL_KEY_DV, DYNAMIC@SCP0107_GET_CAPA_TEEP_ELTR"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","unreached","(진입점 미연결)","<field:dtYesOrNo>","<field:dtYesOrNo>","70","biz:CommonData.YesOrNo","BIZ_MATCH","",""
```

### FILE events.csv (12 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup",".ctor","82","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report",".ctor","787","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","InitEvent","1321","this.clbDivision","SelectedIndexChanged","clbDivision_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","InitEvent","1322","this.cboVersion","SelectedIndexChanged","cboVersion_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","InitEvent","1323","this.cboVersionSeq","SelectedIndexChanged","cboVersionSeq_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","InitEvent","1324","this.clbSite","SelectedIndexChanged","clbSite_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","InitEvent","1325","this.clbPlant","SelectedIndexChanged","clbPlant_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","InitEvent","1326","this.clbFactory","SelectedIndexChanged","clbFactory_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","InitEvent","1327","this.clbLine","SelectedIndexChanged","clbLine_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","InitEvent","1328","this.clbOperation","SelectedIndexChanged","clbOperation_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","InitEvent","1330","this.rgrpDivisionType","SelectedIndexChanged","rgrpDivisionType_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","InitEvent","1331","this.btnColumn","Click","btnColumn_Click","+="
```

### FILE controls.csv (48 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.designer.cs","SCP0107_CAPAReportPopup","splMain","System.Windows.Forms.SplitContainer","this","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.designer.cs","SCP0107_CAPAReportPopup","spdBase","FarPoint.Win.Spread.FpSpread","splMain.Panel1","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.designer.cs","SCP0107_CAPAReportPopup","spdBase_Sheet1","FarPoint.Win.Spread.SheetView","","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.designer.cs","SCP0107_CAPAReportPopup","spdUser","FarPoint.Win.Spread.FpSpread","splMain.Panel2","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.designer.cs","SCP0107_CAPAReportPopup","spdUser_Sheet1","FarPoint.Win.Spread.SheetView","","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.designer.cs","SCP0107_CAPAReportPopup","pnlCenter","System.Windows.Forms.Panel","splMain.Panel2","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.designer.cs","SCP0107_CAPAReportPopup","pnlCenterButton","System.Windows.Forms.Panel","pnlCenter","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.designer.cs","SCP0107_CAPAReportPopup","btnRight","System.Windows.Forms.Button","pnlCenterButton","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.designer.cs","SCP0107_CAPAReportPopup","btnLeft","System.Windows.Forms.Button","pnlCenterButton","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.designer.cs","SCP0107_CAPAReportPopup","pnlBottom","System.Windows.Forms.Panel","this","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.designer.cs","SCP0107_CAPAReportPopup","usrButtonList2","GSCM.Windows.Forms.Controls.UsrButtonList","pnlBottom","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.designer.cs","SCP0107_CAPAReportPopup","usrButtonList1","GSCM.Windows.Forms.Controls.UsrButtonList","pnlBottom","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","usrLayoutControl1","GSCM.Windows.Forms.Controls.UsrLayoutControl","","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","layoutControlGroup1","DevExpress.XtraLayout.LayoutControlGroup","","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","imageList1","System.Windows.Forms.ImageList","","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","clbLine","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","clbOperation","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","clbFactory","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","clbPlant","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","clbSite","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","cboVersion","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","clbElectrodeType","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","cboVersionSeq","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","txtPlanType","System.Windows.Forms.TextBox","usrLayoutControl2","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","clbDivision","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","rgrpDivisionType","DevExpress.XtraEditors.RadioGroup","usrLayoutControl2","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","49"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","Division1","DevExpress.XtraLayout.LayoutControlItem","","50"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","layoutControlItem8","DevExpress.XtraLayout.LayoutControlItem","","51"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","lciOperation","DevExpress.XtraLayout.LayoutControlItem","","52"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","layoutControlItem2","DevExpress.XtraLayout.LayoutControlItem","","53"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","emptySpaceItem12","DevExpress.XtraLayout.EmptySpaceItem","","54"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","lciElectrodeType","DevExpress.XtraLayout.LayoutControlItem","","55"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","56"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","Division","DevExpress.XtraLayout.LayoutControlItem","","57"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","VersionSeq","DevExpress.XtraLayout.LayoutControlItem","","58"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","PlanType","DevExpress.XtraLayout.LayoutControlItem","","59"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","layoutControlItem6","DevExpress.XtraLayout.LayoutControlItem","","60"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","layoutControlItem4","DevExpress.XtraLayout.LayoutControlItem","","61"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","emptySpaceItem5","DevExpress.XtraLayout.EmptySpaceItem","","62"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","lciDivisionType","DevExpress.XtraLayout.LayoutControlItem","","63"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","spdMain","FarPoint.Win.Spread.FpSpread","this","64"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","65"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","emptySpaceItem2","DevExpress.XtraLayout.EmptySpaceItem","","66"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","btnColumn","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","67"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","layoutControlItem1","DevExpress.XtraLayout.LayoutControlItem","","68"
```

### FILE props.csv (97 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","InitControl","116","pnlBottom","Dock","DockStyle.Bottom"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","InitControl","118","pnlCenter","Dock","DockStyle.Left"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","InitControl","120","spdBase","Dock","DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","InitControl","121","spdUser","Dock","DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","InitControl","122","splMain","Dock","DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","InitControl","124","this","Size","new Size(600, 400)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","InitControl","127","splMain","SplitterDistance","this.Width / iSplitter - ((pnlCenter.Width + splMain.SplitterWidth))"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","InitControl","128","splMain","SplitterDistance","this.Width / iSplitter - ((pnlCenter.Width + splMain.SplitterWidth) / 2)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","304","svTarget.Cells[iRow, svTarget.Columns[""COLUMN_NAME""].Index]","Text","sColumnName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","305","svTarget.Cells[iRow, svTarget.Columns[""COLUMN_LABEL_NAME""].Index]","Text","sLabelName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","306","svTarget.Cells[iRow, svTarget.Columns[""SMALL_CLASS_LABEL_NAME""].Index]","Text","sSLabelName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","307","svTarget.Cells[iRow, svTarget.Columns[""LARGE_CLASS_LABEL_NAME""].Index]","Text","sLLabelName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","308","svTarget.Cells[iRow, svTarget.Columns[""SORT_METHOD_CODE""].Index]","Text","sSortMethod"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","309","svTarget.Cells[iRow, svTarget.Columns[""SORT_ORDER_NO""].Index]","Text","sSortOrderNo"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","310","svTarget.Cells[iRow, svTarget.Columns[""USER_SORT_METHOD_CODE""].Index]","Text","sUSortMethod"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","311","svTarget.Cells[iRow, svTarget.Columns[""USER_SELECTABLE_FLAG""].Index]","Text","sUserSelectedFlag"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","ResetWidth","377","splMain","SplitterDistance","this.Width / 2 - iWidth2"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.designer.cs","SCP0107_CAPAReportPopup","InitializeComponent","77","splMain","Size","new System.Drawing.Size(509, 158)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.designer.cs","SCP0107_CAPAReportPopup","InitializeComponent","78","splMain","SplitterDistance","217"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.designer.cs","SCP0107_CAPAReportPopup","InitializeComponent","91","spdBase","Size","new System.Drawing.Size(187, 94)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.designer.cs","SCP0107_CAPAReportPopup","InitializeComponent","117","spdUser","Size","new System.Drawing.Size(181, 94)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.designer.cs","SCP0107_CAPAReportPopup","InitializeComponent","139","pnlCenter","Size","new System.Drawing.Size(42, 101)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.designer.cs","SCP0107_CAPAReportPopup","InitializeComponent","148","pnlCenterButton","Size","new System.Drawing.Size(42, 65)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.designer.cs","SCP0107_CAPAReportPopup","InitializeComponent","157","btnRight","Size","new System.Drawing.Size(40, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.designer.cs","SCP0107_CAPAReportPopup","InitializeComponent","166","btnLeft","Size","new System.Drawing.Size(40, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.designer.cs","SCP0107_CAPAReportPopup","InitializeComponent","176","pnlBottom","Size","new System.Drawing.Size(509, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.designer.cs","SCP0107_CAPAReportPopup","InitializeComponent","192","usrButtonList2","Dock","System.Windows.Forms.DockStyle.Left"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.designer.cs","SCP0107_CAPAReportPopup","InitializeComponent","207","usrButtonList2","Size","new System.Drawing.Size(188, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.designer.cs","SCP0107_CAPAReportPopup","InitializeComponent","214","usrButtonList2","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.designer.cs","SCP0107_CAPAReportPopup","InitializeComponent","229","usrButtonList1","Dock","System.Windows.Forms.DockStyle.Right"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.designer.cs","SCP0107_CAPAReportPopup","InitializeComponent","244","usrButtonList1","Size","new System.Drawing.Size(195, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.designer.cs","SCP0107_CAPAReportPopup","InitializeComponent","279","this","Text","""CAPA Column Setting"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","103","usrLayoutControl1","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","107","usrLayoutControl1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","116","layoutControlGroup1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","127","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","130","usrConditionPanel1","Size","new System.Drawing.Size(1346, 110)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","132","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","149","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","153","usrLayoutControl2","Size","new System.Drawing.Size(1346, 110)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","155","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","190","clbLine","Size","new System.Drawing.Size(265, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","230","clbOperation","Size","new System.Drawing.Size(133, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","270","clbFactory","Size","new System.Drawing.Size(246, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","310","clbPlant","Size","new System.Drawing.Size(160, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","350","clbSite","Size","new System.Drawing.Size(166, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","390","cboVersion","Size","new System.Drawing.Size(126, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","427","clbElectrodeType","Size","new System.Drawing.Size(133, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","467","cboVersionSeq","Size","new System.Drawing.Size(87, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","473","txtPlanType","Enabled","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","476","txtPlanType","Size","new System.Drawing.Size(37, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","513","clbDivision","Size","new System.Drawing.Size(148, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","530","rgrpDivisionType","Size","new System.Drawing.Size(292, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","557","layoutControlGroup2","Size","new System.Drawing.Size(1346, 116)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","562","lciDivisionType","Control","this.rgrpDivisionType"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","566","lciDivisionType","Size","new System.Drawing.Size(300, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","573","layoutControlItem1","Control","this.btnColumn"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","577","layoutControlItem1","Size","new System.Drawing.Size(300, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","579","layoutControlItem1","Text","""layoutControlItem1"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","588","emptySpaceItem5","Size","new System.Drawing.Size(200, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","597","emptySpaceItem12","Size","new System.Drawing.Size(641, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","603","Division","Control","this.clbDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","609","Division","Size","new System.Drawing.Size(300, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","618","Division1","Control","this.cboVersion"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","624","Division1","Size","new System.Drawing.Size(300, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","627","Division1","Text","""Plan Month"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","634","VersionSeq","Control","this.cboVersionSeq"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","640","VersionSeq","Size","new System.Drawing.Size(155, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","643","VersionSeq","Text","""Version"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","650","PlanType","Control","this.txtPlanType"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","656","PlanType","Size","new System.Drawing.Size(45, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","669","emptySpaceItem2","Size","new System.Drawing.Size(741, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","674","layoutControlItem8","Control","this.clbSite"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","680","layoutControlItem8","Size","new System.Drawing.Size(300, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","683","layoutControlItem8","Text","""Site"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","690","layoutControlItem2","Control","this.clbPlant"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","695","layoutControlItem2","Size","new System.Drawing.Size(300, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","698","layoutControlItem2","Text","""Plant"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","705","layoutControlItem4","Control","this.clbFactory"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","710","layoutControlItem4","Size","new System.Drawing.Size(200, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","713","layoutControlItem4","Text","""Building"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","720","layoutControlItem6","Control","this.clbLine"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","725","layoutControlItem6","Size","new System.Drawing.Size(250, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","728","layoutControlItem6","Text","""Line"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","735","lciOperation","Control","this.clbOperation"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","740","lciOperation","Size","new System.Drawing.Size(200, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","743","lciOperation","Text","""Operation"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","750","lciElectrodeType","Control","this.clbElectrodeType"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","756","lciElectrodeType","Size","new System.Drawing.Size(200, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","759","lciElectrodeType","Text","""Line Type"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","770","emptySpaceItem1","Size","new System.Drawing.Size(141, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","778","spdMain","Dock","Syste
… (truncated, 1052 chars more — 전체는 Fact Pack CSV 참조)
```

### FILE grid_effective.csv (54 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","BASE_QTY","Base","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","BIZ_QTY","BP","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","COMPANY_ID","Company","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","DIVISION_ID","Div","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","ELTR_LN_TP_CD","Line Type","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","FACTORY_ID","Building","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","FACTORY_NAME","Building Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","LINE_ID","Line","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","LINE_NAME","Line Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","MEASURE","Level 2","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","MEASURE_GROUP","Level 1","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","MEASURE_GROUP_NAME","Level 1","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","MEASURE_NAME","Level 2","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","OPERATION_ID","Operation","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","OPERATION_NAME","Operation Name","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","PFRSLT_QTY","Result","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","PLANT_ID","Plant","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","PLANT_NAME","Plant Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","PRE_QTY","RP","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","SITE_ID","Site","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","SITE_NAME","Site Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","SORT_ORDER_NO","SORT_ORDER_NO","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","SORT_ORDER_NO_GR","SORT_ORDER_NO_GR","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","VER_ID","Ver","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","VER_SEQ","Seq","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"ELTR","메타 정의만, 코드 미참조(미사용 가능)","BASE_QTY","Base","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"ELTR","메타 정의만, 코드 미참조(미사용 가능)","BIZ_QTY","BP","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"ELTR","메타 정의만, 코드 미참조(미사용 가능)","COMPANY_ID","Company","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"ELTR","메타 정의만, 코드 미참조(미사용 가능)","DIVISION_ID","Div","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"ELTR","메타 정의만, 코드 미참조(미사용 가능)","ELTR_LN_TP_CD","LineType","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"ELTR","메타 정의만, 코드 미참조(미사용 가능)","FACTORY_ID","Building","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"ELTR","메타 정의만, 코드 미참조(미사용 가능)","FACTORY_NAME","Building Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"ELTR","메타 정의만, 코드 미참조(미사용 가능)","LINE_ID","Line","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"ELTR","메타 정의만, 코드 미참조(미사용 가능)","LINE_NAME","Line Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"ELTR","메타 정의만, 코드 미참조(미사용 가능)","MEASURE","Level 2","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"ELTR","메타 정의만, 코드 미참조(미사용 가능)","MEASURE_GROUP","Level 1","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"ELTR","메타 정의만, 코드 미참조(미사용 가능)","MEASURE_GROUP_NAME","Level 1","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"ELTR","메타 정의만, 코드 미참조(미사용 가능)","MEASURE_NAME","Level 2","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"ELTR","메타 정의만, 코드 미참조(미사용 가능)","OPERATION_ID","Operation","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"ELTR","메타 정의만, 코드 미참조(미사용 가능)","OPERATION_NAME","Operation Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"ELTR","메타 정의만, 코드 미참조(미사용 가능)","PFRSLT_QTY","Result","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"ELTR","메타 정의만, 코드 미참조(미사용 가능)","PLANT_ID","Plant","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"ELTR","메타 정의만, 코드 미참조(미사용 가능)","PLANT_NAME","Plant Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"ELTR","메타 정의만, 코드 미참조(미사용 가능)","PRE_QTY","RP","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"ELTR","메타 정의만, 코드 미참조(미사용 가능)","SITE_ID","Site","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"ELTR","메타 정의만, 코드 미참조(미사용 가능)","SITE_NAME","Site Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"ELTR","메타 정의만, 코드 미참조(미사용 가능)","SORT_ORDER_NO","SORT_ORDER_NO","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"ELTR","메타 정의만, 코드 미참조(미사용 가능)","SORT_ORDER_NO_GR","SORT_ORDER_NO_GR","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"ELTR","메타 정의만, 코드 미참조(미사용 가능)","VER_ID","Ver","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"ELTR","메타 정의만, 코드 미참조(미사용 가능)","VER_SEQ","Seq","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"SpdBase","코드 하드코딩 전용(메타 없음)","COLUMN_LABEL_NAME","COLUMN_LABEL_NAME","CODE","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가"
"SpdBase","코드 하드코딩 전용(메타 없음)","COLUMN_NAME","ColumnName","CODE","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가"
"SpdUser","코드 하드코딩 전용(메타 없음)","COLUMN_LABEL_NAME","COLUMN_LABEL_NAME","CODE","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가"
"SpdUser","코드 하드코딩 전용(메타 없음)","COLUMN_NAME","ColumnName","CODE","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가","코드추가 코드추가"
```

### FILE grid_code.csv (42 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","CreateSpread","133","SpdBase","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ SpdBase ¦ SpdBase ¦ 1 ¦ 1 ¦ 30","","","spdBase ¦ SpdSheet.shtSpdBase ¦ SpdSheet.shtSpdBase ¦ 1 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","CreateSpread","134","0","SHEET","GetSheetInfo","EXPR","","","","{?spdBase.Name} ¦ 0","","","spdBase.Name ¦ 0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","CreateSpread","135","0","SHEET","InitSheet","EXPR","","","","{?GetSheetInfo(spdBase.Name, 0)} ¦ 0","","","siSpdBase ¦ 0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","CreateSpread","137","SpdUser","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ SpdUser ¦ SpdUser ¦ 1 ¦ 1 ¦ 30","","","spdUser ¦ SpdSheet.shtSpdUser ¦ SpdSheet.shtSpdUser ¦ 1 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","CreateSpread","138","0","SHEET","GetSheetInfo","EXPR","","","","{?spdUser.Name} ¦ 0","","","spdUser.Name ¦ 0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","CreateSpread","139","0","SHEET","InitSheet","EXPR","","","","{?GetSheetInfo(spdUser.Name, 0)} ¦ 0","","","siSpdUser ¦ 0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","CreateSpread","141","0","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","CreateSpread","142","0","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","InitSpread","149","","SHEET","InitSheet","EXPR","","","","{?siSpdBase.SheetName}","","","siSpdBase.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","InitSpread","150","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{?GetSheetInfo(spdBase.Name, 0)} ¦ 1","siObj,iColumnHeaderRowCount","","siSpdBase ¦ 1"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","InitSpread","151","","COLUMN","AddTextColumn","HARDCODED","ColumnName","COLUMN_NAME","","ColumnName ¦ COLUMN_NAME ¦ {?FPMerge.None} ¦ 80 ¦ {?false}","sHeaderText,sFieldName,merge,fWidth,bVisible","","""ColumnName"" ¦ ""COLUMN_NAME"" ¦ FPMerge.None ¦ 80 ¦ false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","InitSpread","152","","COLUMN","AddTextColumn","HARDCODED","COLUMN_LABEL_NAME","COLUMN_LABEL_NAME","","COLUMN_LABEL_NAME ¦ COLUMN_LABEL_NAME ¦ {?FPMerge.None} ¦ 200 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","","""COLUMN_LABEL_NAME"" ¦ ""COLUMN_LABEL_NAME"" ¦ FPMerge.None ¦ 200 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","InitSpread","156","","SHEET","InitSheet","EXPR","","","","{?siSpdUser.SheetName}","","","siSpdUser.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","InitSpread","157","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{?GetSheetInfo(spdUser.Name, 0)} ¦ 1","siObj,iColumnHeaderRowCount","","siSpdUser ¦ 1"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","InitSpread","158","","COLUMN","AddTextColumn","HARDCODED","COLUMN_NAME","COLUMN_NAME","","COLUMN_NAME ¦ COLUMN_NAME ¦ {?FPMerge.None} ¦ 80 ¦ {?false}","sHeaderText,sFieldName,merge,fWidth,bVisible","","""COLUMN_NAME"" ¦ ""COLUMN_NAME"" ¦ FPMerge.None ¦ 80 ¦ false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","InitSpread","159","","COLUMN","AddTextColumn","HARDCODED","COLUMN_LABEL_NAME","COLUMN_LABEL_NAME","","COLUMN_LABEL_NAME ¦ COLUMN_LABEL_NAME ¦ {?FPMerge.None} ¦ 200 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","","""COLUMN_LABEL_NAME"" ¦ ""COLUMN_LABEL_NAME"" ¦ FPMerge.None ¦ 200 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","175","0","SHEET","GetSheetInfo","EXPR","","","","{?spdBase.Name} ¦ 0","","","spdBase.Name ¦ 0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","181","0","SHEET","GetSheetInfo","EXPR","","","","{?spdUser.Name} ¦ 0","","","spdUser.Name ¦ 0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","304","0","OVERRIDE","set:Text","EXPR","","","COLUMN_NAME","{?sColumnName}","Text","foreach(i in selectIndex.Keys)","sColumnName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","305","0","OVERRIDE","set:Text","EXPR","","","COLUMN_LABEL_NAME","{?sLabelName}","Text","foreach(i in selectIndex.Keys)","sLabelName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","306","0","OVERRIDE","set:Text","EXPR","","","SMALL_CLASS_LABEL_NAME","{?sSLabelName}","Text","foreach(i in selectIndex.Keys)","sSLabelName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","307","0","OVERRIDE","set:Text","EXPR","","","LARGE_CLASS_LABEL_NAME","{?sLLabelName}","Text","foreach(i in selectIndex.Keys)","sLLabelName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","308","0","OVERRIDE","set:Text","EXPR","","","SORT_METHOD_CODE","{?sSortMethod}","Text","foreach(i in selectIndex.Keys)","sSortMethod"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","309","0","OVERRIDE","set:Text","EXPR","","","SORT_ORDER_NO","{?sSortOrderNo}","Text","foreach(i in selectIndex.Keys)","sSortOrderNo"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","310","0","OVERRIDE","set:Text","EXPR","","","USER_SORT_METHOD_CODE","{?sUSortMethod}","Text","foreach(i in selectIndex.Keys)","sUSortMethod"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","311","0","OVERRIDE","set:Text","EXPR","","","USER_SELECTABLE_FLAG","{?sUserSelectedFlag}","Text","foreach(i in selectIndex.Keys)","sUserSelectedFlag"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","FindData","437","","OVERRIDE","SetColumnHeader","EXPR","","","SEL_COLUMN","0 ¦ {?siMain.GetColumnIndex(DefColumns.SEL_COLUMN)} ¦ {?SEL_COLUMN_TEXT}","RowIndex,ColumnIndex,sHeaderText","","0 ¦ siMain.GetColumnIndex(DefColumns.SEL_COLUMN) ¦ SEL_COLUMN_TEXT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","ChangeColumnNameToCodeName","814","","OVERRIDE","set:ColumnName","HARDCODED","","","","CODE","ColumnName","if(tbl.Columns.Contains(codeColumnName))","""CODE"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","ChangeColumnNameToCodeName","819","","OVERRIDE","set:ColumnName","HARDCODED","","","","NAME","ColumnName","if(tbl.Columns.Contains(nameColumnName))","""NAME"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","CreateSpread","1190","","SHEET","AddSheet","EXPR","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ {?kvp.Key} ¦ {?kvp.Key} ¦ 3 ¦ 1 ¦ 35","","foreach(kvp in this._SHEETS)","spdMain ¦ kvp.Key ¦ kvp.Key ¦ 3 ¦ 1 ¦ 35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","InitSpread","1234","","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?_sheet_idx}","","","spdMain.Name ¦ _sheet_idx"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","InitSpread","1238","","SHEET","InitSheet","EXPR","","","","{?this._sheet_idx}","","","this._sheet_idx"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","InitSpread","1240","","SHEET","ChangeSheet","EXPR","","","","{?this._sheet_idx}","","","this._sheet_idx"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","MergeKeyColumns","1265","","OTHER","ColumnHeaderSpan","EXPR","","","","0 ¦ {?headers.First().Key} ¦ 1 ¦ {?headers.Count} ¦ 20 ¦ {?headers.First().Value} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","for(c <= toIdx) ⟫ else!(_si.ActiveSheet.ColumnHeader.Columns[""1""].Label == _si.ActiveSheet.ColumnHeader.Columns[""1""- 1].Label) ⟫ if(headers.Count > 1)","0 ¦ headers.First().Key ¦ 1 ¦ headers.Count ¦ 20 ¦ headers.First().Value ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","MergeKeyColumns","1266","","OTHER","ColumnHeaderSpan","EXPR","","","","1 ¦ {?headers.First().Key} ¦ 1 ¦ {?headers.Count} ¦ 20 ¦ {?headers.First().Value} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","for(c <= toIdx) ⟫ else!(_si.ActiveSheet.ColumnHeader.Columns[""1""].Label == _si.ActiveSheet.ColumnHeader.Columns[""1""- 1].Label) ⟫ if(headers.Count > 1)","1 ¦ headers.First().Key ¦ 1 ¦ headers.Count ¦ 20 ¦ headers.First().Value ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","MergeKeyColumns","1267","","OTHER","ColumnHeaderSpan","EXPR","","","","2 ¦ {?headers.First().Key} ¦ 1 ¦ {?headers.Count} ¦ 20 ¦ {?headers.First().Value} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","for(c <= toIdx) ⟫ else!(_si.ActiveSheet.ColumnHeader.Columns[""1""].Label == _si.ActiveSheet.ColumnHeader.Columns[""1""- 1].Label) ⟫ if(headers.Count > 1)","2 ¦ headers.First().Key ¦ 1 ¦ headers.Count ¦ 20 ¦ headers.First().Value ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","RefreshSheetHeader","1279","","META_BUILD","SetSheetHeaderColumnSCP","EXPR","","","","{?GetSheetInfo(spdMain.Name, _sheet_idx)} ¦ 3 ¦ {p:refreshAllColumn} ¦ {?_fixed_column_name}","siObj,iColumnHeaderRowCount,chkAll,datePreColumnName","","_si ¦ 3 ¦ refreshAllColumn ¦ _fixed_column_name"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","SetVisibleSheetColumns","1459","","OVERRIDE","SetVisibleSheetColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, _sheet_idx)} ¦ {?false} ¦ ?new List<string>() { DefColumns.VER_ID , DefColumns.VER_SEQ …","si,isEditMode,columnNames","","_si ¦ this.IsEditMode ¦ new List<string>() { DefColumns.VER_ID , DefColumns.VER_SEQ …"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","800","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","801","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","802","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs","SCP0107_CAPA_TEEP_Report","InitializeComponent","803","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (37 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","231","svSource.Columns","COLUMN_NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","236","svSource.Columns","USER_SELECTABLE_FLAG","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","240","svSource.Columns","SORT_ORDER_NO","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","244","svSource.Columns","SORT_ORDER_NO","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","246","svSource.Columns","SORT_ORDER_NO","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","262","svSource.Columns","SORT_ORDER_NO","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","266","svSource.Columns","SORT_ORDER_NO","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","268","svSource.Columns","SORT_ORDER_NO","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","279","svSource.Columns","COLUMN_NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","280","svSource.Columns","LARGE_CLASS_LABEL_NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","281","svSource.Columns","SMALL_CLASS_LABEL_NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","282","svSource.Columns","COLUMN_LABEL_NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","283","svSource.Columns","SORT_METHOD_CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","284","svSource.Columns","SORT_ORDER_NO","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","285","svSource.Columns","USER_SORT_METHOD_CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","287","svSource.Columns","USER_SELECTABLE_FLAG","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","304","svTarget.Columns","COLUMN_NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","305","svTarget.Columns","COLUMN_LABEL_NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","306","svTarget.Columns","SMALL_CLASS_LABEL_NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","307","svTarget.Columns","LARGE_CLASS_LABEL_NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","308","svTarget.Columns","SORT_METHOD_CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","309","svTarget.Columns","SORT_ORDER_NO","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","310","svTarget.Columns","USER_SORT_METHOD_CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetTitleSet","311","svTarget.Columns","USER_SELECTABLE_FLAG","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","SetFixColumnStatus","352","svSource.Columns","COLUMN_NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","ResetWidth","370","spdUser.ActiveSheet.Columns","COLUMN_LABEL_NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs","SCP0107_CAPAReportPopup","ResetWidth","371","spdUser.ActiveSheet.Columns","COLUMN_LABEL_NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","GetCurrVersionProgessStatus","979","dtProgressStatusCurr.Rows[0]","PROG_STAT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","RefreshLine","1041","_dt.Rows[i]","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","RefreshLine","1042","_dt.Rows[i]","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","RefreshLine","1048","_dt.Rows[i]","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","RefreshLine","1057","_dt.Rows[i]","SEQ1","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","RefreshLine","1058","_dt.Rows[i]","SEQ2","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","RefreshLine","1062","_dt.Rows[i]","SEQ1","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","RefreshLine","1063","_dt.Rows[i]","SEQ2","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","RefreshLine","1069","_dt.Rows[i]","SEQ1","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs","SCP0107_CAPA_TEEP_Report","RefreshLine","1070","_dt.Rows[i]","SEQ2","[]"
```

### FILE commented_calls.csv (0 rows)
```csv
"variant","file","line","kind","candidate","key","status"
```

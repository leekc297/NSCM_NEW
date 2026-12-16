# SCP0108 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.
> ⚠ .sln 미등록 전용 프로젝트(current 로 취급 · files.csv sln_registered=N): 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.csproj

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.csproj | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.csproj | 1626 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.csproj | 1119 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| button:FindButton | FindButton > FindData > FindDataMain > SetQueryInfoGet | 1448 | SCP.SCP0108_GET_CAPA_LOB_CURRENT | MATCH | SP SCP0108_GET_CAPA_LOB_CURRENT |
| button:FindButton | FindButton > FindData > FindDataMain > SetQueryInfoGet | 1452 | SCP.SCP0108_GET_CAPA_LOB | MATCH | SP SCP0108_GET_CAPA_LOB |
| event:this.btnColumn.Click | btnColumn_Click > BeforeFindData > RefreshSheetHeader > GetSpdTitle | 1179 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH | SP SCP0104_GET_SPREAD_TITLE |
| event:this.cboDivision.SelectedIndexChanged | cboDivision_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | 1179 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH | SP SCP0104_GET_SPREAD_TITLE |
| event:this.cboVersion.SelectedIndexChanged | cboVersion_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | 1179 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH | SP SCP0104_GET_SPREAD_TITLE |
| event:this.cboVersionSeq.SelectedIndexChanged | cboVersionSeq_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | 1179 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH | SP SCP0104_GET_SPREAD_TITLE |
| event:this.Load | Form_Load > InitDatasAll > RefreshBottleneck | 882 | biz:CommonData.YesOrNo | BIZ_MATCH |  |
| event:this.Load | Form_Load > CreateSpread > RefreshSheetHeader > GetSpdTitle | 1179 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH | SP SCP0104_GET_SPREAD_TITLE |
| event:this.rgrpDivisionType.SelectedIndexChanged | rgrpDivisionType_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | 1179 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH | SP SCP0104_GET_SPREAD_TITLE |
| unreached:(진입점 미연결) | <field:dtYesOrNo> | 69 | biz:CommonData.YesOrNo | BIZ_MATCH |  |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| biz:CommonData.YesOrNo | BIZ_MATCH | 2 |  |  |  |
| SCP.SCP0104_GET_SPREAD_TITLE | MATCH | 1 | SP SCP0104_GET_SPREAD_TITLE | EXEC:SCP0104_GET_SPREAD_TITLE, REF:FN_SCP0104_GET_SPREAD_TITLE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_SYS_CALENDAR_M |  |
| SCP.SCP0108_GET_CAPA_LOB | MATCH | 1 | SP SCP0108_GET_CAPA_LOB | EXEC:SCP0108_GET_CAPA_LOB, INSERT:#TBLSCP0108_DATE_COLS, REF:FN_SCP0104_GET_SPREAD_TITLE, INSERT:#TBLSCP0108_PLAN_TP, SELECT:#TBLSCP0108_DATE_COLS, INSERT:#TBLSCP0104_CODE_ALL, SELECT:SCP_MST_CAPA_LINE, INSERT:#TBLSCP0104_SITE, SELECT:#TBLSCP0104_CODE_ALL, INSERT:#TBLSCP0104_COMPANY, INSERT:#TBLSCP0104_PLANT, INSERT:#TBLSCP0104_FACTORY, INSERT:#TBLSCP0104_LINE, INSERT:#TBLSCP0104_OPERATION, SELECT:SCM_MST_OPERATION_SN, SELECT:SCM_ADM_LOOKUP_MASTER, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#TBLSCP0108_RAW_TEMP, SELECT:SCP_RPT_CAPA_LOB, REF:STRING_SPLIT, INSERT:#TBLSCP0105_SCP_MST_CAPA_LINE_ASSIGN, SELECT:SCP_MST_CAPA_LINE_ASSIGN, SELECT:SCP_MST_CAPA_LINE_ASSIGN_CUTF, INSERT:#TBLSCP0108_RAW1, SELECT:#TBLSCP0108_RAW_TEMP, SELECT:#TBLSCP0105_SCP_MST_CAPA_LINE_ASSIGN, INSERT:#TBLSCP0108_RAW, SELECT:#TBLSCP0108_RAW1, SELECT:#TBLSCP0108_RAW, DYNAMIC@SCP0108_GET_CAPA_LOB, SELECT:SCM_SYS_CALENDAR_M |  |
| SCP.SCP0108_GET_CAPA_LOB_CURRENT | MATCH | 1 | SP SCP0108_GET_CAPA_LOB_CURRENT | EXEC:SCP0108_GET_CAPA_LOB_CURRENT, INSERT:#TBLSCP0108_DATE_COLS, SELECT:SCM_MST_BUCKET, INSERT:#SCP_MST_CAPA_LINE_ASSIGN, SELECT:SCP_MST_CAPA_LINE_ASSIGN, REF:STRING_SPLIT, INSERT:#SCP_MST_CAPA_LOSS_PLAN_MDL_RAW, SELECT:SCP_MST_CAPA_LOSS_PLAN_MDL, INSERT:#SCP_MST_CAPA_LOSS_PLAN_MDL, SELECT:#SCP_MST_CAPA_LOSS_PLAN_MDL_RAW, SELECT:#SCP_MST_CAPA_LINE_ASSIGN, INSERT:#ADJ_PRDN_CAPA, SELECT:#SCP_MST_CAPA_LOSS_PLAN_MDL, SELECT:#TBLSCP0108_DATE_COLS, INSERT:#SCM_MST_DIVISION, SELECT:SCM_MST_DIVISION, INSERT:#TBLSCP0104_CODE_ALL, SELECT:SCP_MST_CAPA_LINE, INSERT:#TBLSCP0104_SITE, SELECT:#TBLSCP0104_CODE_ALL, INSERT:#TBLSCP0104_COMPANY, INSERT:#TBLSCP0104_PLANT, INSERT:#TBLSCP0104_FACTORY, INSERT:#TBLSCP0104_LINE, INSERT:#TBLSCP0104_OPERATION, SELECT:SCM_MST_OPERATION_SN, SELECT:SCM_ADM_LOOKUP_MASTER, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, DYNAMIC@SCP0108_GET_CAPA_LOB_CURRENT |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| GetCurrVersionProgessStatus | dtProgressStatusCurr.Rows[0] | PROG_STAT |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| GetCheckedListValueNone | getDivision:198, getSite:410, getPlant:448, getFactory:472, getLine:496, getOperation:520, getElectrodeType:568 | CString.GetCheckedListValueNone | CODE |
| DataBind | RefreshBottleneck:882 | UsrComboBox.DataBind | CODE, NAME |
| GetSpdTitle | RefreshSheetHeader:1211 | SpreadInfo.GetSpdTitle | COLUMN_NAME, SORT_ORDER_NO |
| SetSheetHeaderColumnSCP | RefreshSheetHeader:1213 | SpreadInfo.SetSheetHeaderColumnSCP | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |
| Init | ShowItem:1588 | LookupService.Init | USER_ID |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this.btnColumn | Click | btnColumn_Click | InitializeComponent:208 |
| this | Load | Form_Load | .ctor:860 |
| this.cboDivision | SelectedIndexChanged | cboDivision_SelectedIndexChanged | InitEvent:1236 |
| this.cboVersion | SelectedIndexChanged | cboVersion_SelectedIndexChanged | InitEvent:1237 |
| this.cboVersionSeq | SelectedIndexChanged | cboVersionSeq_SelectedIndexChanged | InitEvent:1238 |
| this.clbSite | SelectedIndexChanged | clbSite_SelectedIndexChanged | InitEvent:1239 |
| this.clbPlant | SelectedIndexChanged | clbPlant_SelectedIndexChanged | InitEvent:1240 |
| this.clbFactory | SelectedIndexChanged | clbFactory_SelectedIndexChanged | InitEvent:1241 |
| this.clbLine | SelectedIndexChanged | clbLine_SelectedIndexChanged | InitEvent:1242 |
| this.clbOperation | SelectedIndexChanged | clbOperation_SelectedIndexChanged | InitEvent:1243 |
| this.rgrpDivisionType | SelectedIndexChanged | rgrpDivisionType_SelectedIndexChanged | InitEvent:1245 |
| this.spdMain | TopChange | spdMain_TopChange | InitEvent:1247 |
| this.btnItemId | Click | btnItem_Click | InitEvent:1249 |

## 6. 컨트롤 (43개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 16 | Division, Division1, lciOperation, layoutControlItem8, lciElectrodeType, layoutControlItem4, layoutControlItem11, layoutControlItem10, Division3, VersionSeq, layoutControlItem2, PlanType, lciDivisionType, layoutControlItem6, layoutControlItem9 … |
| UsrCheckedList | 6 | clbLine, clbOperation, clbFactory, clbPlant, clbElectrodeType, clbSite |
| UsrCombo | 4 | cboDivision, cboVersion, cboVersionSeq, cboProgressStatus |
| EmptySpaceItem | 3 | emptySpaceItem4, emptySpaceItem1, emptySpaceItem2 |
| UsrLayoutControl | 2 | usrLayoutControl1, usrLayoutControl2 |
| LayoutControlGroup | 2 | layoutControlGroup1, layoutControlGroup2 |
| UsrButton | 2 | btnColumn, btnItemId |
| TextBox | 2 | txtItem, txtPlanType |
| ImageList | 1 | imageList1 |
| UsrConditionPanel | 1 | usrConditionPanel1 |
| UsrComboBox | 1 | cboBottleneck |
| RadioGroup | 1 | rgrpDivisionType |
| FpSpread | 1 | spdMain |
| SheetView | 1 | spdMain_Sheet1 |

## 7. 확인 필요 (0건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 12 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_ADM_LOOKUP_MASTER_DETAIL | 1 | dbmeta_dbo_SCM_ADM_LOOKUP_MASTER_DETAIL.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 44 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.SCM_MST_TITLESET_USER | 62 | dbmeta_dbo_SCM_MST_TITLESET_USER.csv |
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
| SCM_MST_SHEET_COLUMNS | SCP0108 | CURRENT | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 |
| SCM_MST_SHEET_COLUMNS | SCP0108 | CUTOFF | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 |
| SCM_MST_SHEET_COLUMNS | SCP0108 | MAIN | · | · | · | · | · | · | · | · | · | · | · | · | · | · |

실제 SP 실행 결과 대조: 42개 시트×division 비교, 차이 1260건 (grid_diff.csv). 날짜 컬럼 등 SP가 생성하는 컬럼은 '메타에 없음'으로 표시됩니다.

## 11. 코드로 정의된 Grid — 구성 방식: **META(프레임워크) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: CURRENT, CUTOFF
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumnSCP@RefreshSheetHeader:1213

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| ChangeColumnNameToCodeName |  | 890 | 표시/라벨 변경 | set:ColumnName | ColumnName = CODE |  | if(tbl.Columns.Contains(codeColumnName)) |
| ChangeColumnNameToCodeName |  | 895 | 표시/라벨 변경 | set:ColumnName | ColumnName = NAME |  | if(tbl.Columns.Contains(nameColumnName)) |
| SetVisibleSheetColumns |  | 1347 | 표시/라벨 변경 | SetVisibleSheetColumn | {?GetSheetInfo(spdMain.Name, 0)} |  |  |
| InitializeComponent |  | 998 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 999 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 1000 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 1001 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| CURRENT | META+코드연결 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 |
| CUTOFF | META+코드연결 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 |
| MAIN | 메타 정의만, 코드 미참조(미사용 가능) | · | · | · | · | · | · | · | · | · | · | · | · | · | · |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (5 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","<field:dtYesOrNo>","69","derived","biz","CommonData.YesOrNo","biz:CommonData.YesOrNo","BIZ_MATCH","","","Data.Common[case Type.YesOrNo:Type.YesOrNo] > Data.CallBizData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","RefreshBottleneck","882","derived","biz","CommonData.YesOrNo","biz:CommonData.YesOrNo","BIZ_MATCH","","","UsrComboBox.DataBind[case Type.YesOrNo:Type.YesOrNo] > Data.Common[case param:Type.YesOrNo] > Data.CallBizData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","GetSpdTitle","1179","ctor","fox","SCP.SCP0104_GET_SPREAD_TITLE","SCP.SCP0104_GET_SPREAD_TITLE","MATCH","SP SCP0104_GET_SPREAD_TITLE","EXEC:SCP0104_GET_SPREAD_TITLE, REF:FN_SCP0104_GET_SPREAD_TITLE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_SYS_CALENDAR_M","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","SetQueryInfoGet","1448","prop","fox","SCP.SCP0108_GET_CAPA_LOB_CURRENT","SCP.SCP0108_GET_CAPA_LOB_CURRENT","MATCH","SP SCP0108_GET_CAPA_LOB_CURRENT","EXEC:SCP0108_GET_CAPA_LOB_CURRENT, INSERT:#TBLSCP0108_DATE_COLS, SELECT:SCM_MST_BUCKET, INSERT:#SCP_MST_CAPA_LINE_ASSIGN, SELECT:SCP_MST_CAPA_LINE_ASSIGN, REF:STRING_SPLIT, INSERT:#SCP_MST_CAPA_LOSS_PLAN_MDL_RAW, SELECT:SCP_MST_CAPA_LOSS_PLAN_MDL, INSERT:#SCP_MST_CAPA_LOSS_PLAN_MDL, SELECT:#SCP_MST_CAPA_LOSS_PLAN_MDL_RAW, SELECT:#SCP_MST_CAPA_LINE_ASSIGN, INSERT:#ADJ_PRDN_CAPA, SELECT:#SCP_MST_CAPA_LOSS_PLAN_MDL, SELECT:#TBLSCP0108_DATE_COLS, INSERT:#SCM_MST_DIVISION, SELECT:SCM_MST_DIVISION, INSERT:#TBLSCP0104_CODE_ALL, SELECT:SCP_MST_CAPA_LINE, INSERT:#TBLSCP0104_SITE, SELECT:#TBLSCP0104_CODE_ALL, INSERT:#TBLSCP0104_COMPANY, INSERT:#TBLSCP0104_PLANT, INSERT:#TBLSCP0104_FACTORY, INSERT:#TBLSCP0104_LINE, INSERT:#TBLSCP0104_OPERATION, SELECT:SCM_MST_OPERATION_SN, SELECT:SCM_ADM_LOOKUP_MASTER, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, DYNAMIC@SCP0108_GET_CAPA_LOB_CURRENT","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","SetQueryInfoGet","1452","prop","fox","SCP.SCP0108_GET_CAPA_LOB","SCP.SCP0108_GET_CAPA_LOB","MATCH","SP SCP0108_GET_CAPA_LOB","EXEC:SCP0108_GET_CAPA_LOB, INSERT:#TBLSCP0108_DATE_COLS, REF:FN_SCP0104_GET_SPREAD_TITLE, INSERT:#TBLSCP0108_PLAN_TP, SELECT:#TBLSCP0108_DATE_COLS, INSERT:#TBLSCP0104_CODE_ALL, SELECT:SCP_MST_CAPA_LINE, INSERT:#TBLSCP0104_SITE, SELECT:#TBLSCP0104_CODE_ALL, INSERT:#TBLSCP0104_COMPANY, INSERT:#TBLSCP0104_PLANT, INSERT:#TBLSCP0104_FACTORY, INSERT:#TBLSCP0104_LINE, INSERT:#TBLSCP0104_OPERATION, SELECT:SCM_MST_OPERATION_SN, SELECT:SCM_ADM_LOOKUP_MASTER, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#TBLSCP0108_RAW_TEMP, SELECT:SCP_RPT_CAPA_LOB, REF:STRING_SPLIT, INSERT:#TBLSCP0105_SCP_MST_CAPA_LINE_ASSIGN, SELECT:SCP_MST_CAPA_LINE_ASSIGN, SELECT:SCP_MST_CAPA_LINE_ASSIGN_CUTF, INSERT:#TBLSCP0108_RAW1, SELECT:#TBLSCP0108_RAW_TEMP, SELECT:#TBLSCP0105_SCP_MST_CAPA_LINE_ASSIGN, INSERT:#TBLSCP0108_RAW, SELECT:#TBLSCP0108_RAW1, SELECT:#TBLSCP0108_RAW, DYNAMIC@SCP0108_GET_CAPA_LOB, SELECT:SCM_SYS_CALENDAR_M","",""
```

### FILE flow.csv (10 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","event","this.btnColumn.Click","btnColumn_Click > BeforeFindData > RefreshSheetHeader > GetSpdTitle","GetSpdTitle","1179","SCP.SCP0104_GET_SPREAD_TITLE","MATCH","SP SCP0104_GET_SPREAD_TITLE","EXEC:SCP0104_GET_SPREAD_TITLE, REF:FN_SCP0104_GET_SPREAD_TITLE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","event","this.Load","Form_Load > CreateSpread > RefreshSheetHeader > GetSpdTitle","GetSpdTitle","1179","SCP.SCP0104_GET_SPREAD_TITLE","MATCH","SP SCP0104_GET_SPREAD_TITLE","EXEC:SCP0104_GET_SPREAD_TITLE, REF:FN_SCP0104_GET_SPREAD_TITLE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","event","this.Load","Form_Load > InitDatasAll > RefreshBottleneck","RefreshBottleneck","882","biz:CommonData.YesOrNo","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","event","this.cboDivision.SelectedIndexChanged","cboDivision_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle","GetSpdTitle","1179","SCP.SCP0104_GET_SPREAD_TITLE","MATCH","SP SCP0104_GET_SPREAD_TITLE","EXEC:SCP0104_GET_SPREAD_TITLE, REF:FN_SCP0104_GET_SPREAD_TITLE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","event","this.cboVersion.SelectedIndexChanged","cboVersion_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle","GetSpdTitle","1179","SCP.SCP0104_GET_SPREAD_TITLE","MATCH","SP SCP0104_GET_SPREAD_TITLE","EXEC:SCP0104_GET_SPREAD_TITLE, REF:FN_SCP0104_GET_SPREAD_TITLE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","event","this.cboVersionSeq.SelectedIndexChanged","cboVersionSeq_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle","GetSpdTitle","1179","SCP.SCP0104_GET_SPREAD_TITLE","MATCH","SP SCP0104_GET_SPREAD_TITLE","EXEC:SCP0104_GET_SPREAD_TITLE, REF:FN_SCP0104_GET_SPREAD_TITLE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","event","this.rgrpDivisionType.SelectedIndexChanged","rgrpDivisionType_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle","GetSpdTitle","1179","SCP.SCP0104_GET_SPREAD_TITLE","MATCH","SP SCP0104_GET_SPREAD_TITLE","EXEC:SCP0104_GET_SPREAD_TITLE, REF:FN_SCP0104_GET_SPREAD_TITLE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","button","FindButton","FindButton > FindData > FindDataMain > SetQueryInfoGet","SetQueryInfoGet","1448","SCP.SCP0108_GET_CAPA_LOB_CURRENT","MATCH","SP SCP0108_GET_CAPA_LOB_CURRENT","EXEC:SCP0108_GET_CAPA_LOB_CURRENT, INSERT:#TBLSCP0108_DATE_COLS, SELECT:SCM_MST_BUCKET, INSERT:#SCP_MST_CAPA_LINE_ASSIGN, SELECT:SCP_MST_CAPA_LINE_ASSIGN, REF:STRING_SPLIT, INSERT:#SCP_MST_CAPA_LOSS_PLAN_MDL_RAW, SELECT:SCP_MST_CAPA_LOSS_PLAN_MDL, INSERT:#SCP_MST_CAPA_LOSS_PLAN_MDL, SELECT:#SCP_MST_CAPA_LOSS_PLAN_MDL_RAW, SELECT:#SCP_MST_CAPA_LINE_ASSIGN, INSERT:#ADJ_PRDN_CAPA, SELECT:#SCP_MST_CAPA_LOSS_PLAN_MDL, SELECT:#TBLSCP0108_DATE_COLS, INSERT:#SCM_MST_DIVISION, SELECT:SCM_MST_DIVISION, INSERT:#TBLSCP0104_CODE_ALL, SELECT:SCP_MST_CAPA_LINE, INSERT:#TBLSCP0104_SITE, SELECT:#TBLSCP0104_CODE_ALL, INSERT:#TBLSCP0104_COMPANY, INSERT:#TBLSCP0104_PLANT, INSERT:#TBLSCP0104_FACTORY, INSERT:#TBLSCP0104_LINE, INSERT:#TBLSCP0104_OPERATION, SELECT:SCM_MST_OPERATION_SN, SELECT:SCM_ADM_LOOKUP_MASTER, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, DYNAMIC@SCP0108_GET_CAPA_LOB_CURRENT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","button","FindButton","FindButton > FindData > FindDataMain > SetQueryInfoGet","SetQueryInfoGet","1452","SCP.SCP0108_GET_CAPA_LOB","MATCH","SP SCP0108_GET_CAPA_LOB","EXEC:SCP0108_GET_CAPA_LOB, INSERT:#TBLSCP0108_DATE_COLS, REF:FN_SCP0104_GET_SPREAD_TITLE, INSERT:#TBLSCP0108_PLAN_TP, SELECT:#TBLSCP0108_DATE_COLS, INSERT:#TBLSCP0104_CODE_ALL, SELECT:SCP_MST_CAPA_LINE, INSERT:#TBLSCP0104_SITE, SELECT:#TBLSCP0104_CODE_ALL, INSERT:#TBLSCP0104_COMPANY, INSERT:#TBLSCP0104_PLANT, INSERT:#TBLSCP0104_FACTORY, INSERT:#TBLSCP0104_LINE, INSERT:#TBLSCP0104_OPERATION, SELECT:SCM_MST_OPERATION_SN, SELECT:SCM_ADM_LOOKUP_MASTER, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#TBLSCP0108_RAW_TEMP, SELECT:SCP_RPT_CAPA_LOB, REF:STRING_SPLIT, INSERT:#TBLSCP0105_SCP_MST_CAPA_LINE_ASSIGN, SELECT:SCP_MST_CAPA_LINE_ASSIGN, SELECT:SCP_MST_CAPA_LINE_ASSIGN_CUTF, INSERT:#TBLSCP0108_RAW1, SELECT:#TBLSCP0108_RAW_TEMP, SELECT:#TBLSCP0105_SCP_MST_CAPA_LINE_ASSIGN, INSERT:#TBLSCP0108_RAW, SELECT:#TBLSCP0108_RAW1, SELECT:#TBLSCP0108_RAW, DYNAMIC@SCP0108_GET_CAPA_LOB, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","unreached","(진입점 미연결)","<field:dtYesOrNo>","<field:dtYesOrNo>","69","biz:CommonData.YesOrNo","BIZ_MATCH","",""
```

### FILE events.csv (13 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","208","this.btnColumn","Click","btnColumn_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report",".ctor","860","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","InitEvent","1236","this.cboDivision","SelectedIndexChanged","cboDivision_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","InitEvent","1237","this.cboVersion","SelectedIndexChanged","cboVersion_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","InitEvent","1238","this.cboVersionSeq","SelectedIndexChanged","cboVersionSeq_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","InitEvent","1239","this.clbSite","SelectedIndexChanged","clbSite_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","InitEvent","1240","this.clbPlant","SelectedIndexChanged","clbPlant_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","InitEvent","1241","this.clbFactory","SelectedIndexChanged","clbFactory_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","InitEvent","1242","this.clbLine","SelectedIndexChanged","clbLine_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","InitEvent","1243","this.clbOperation","SelectedIndexChanged","clbOperation_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","InitEvent","1245","this.rgrpDivisionType","SelectedIndexChanged","rgrpDivisionType_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","InitEvent","1247","this.spdMain","TopChange","spdMain_TopChange","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","InitEvent","1249","this.btnItemId","Click","btnItem_Click","+="
```

### FILE controls.csv (43 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","usrLayoutControl1","GSCM.Windows.Forms.Controls.UsrLayoutControl","","32"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","layoutControlGroup1","DevExpress.XtraLayout.LayoutControlGroup","","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","imageList1","System.Windows.Forms.ImageList","","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","btnColumn","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","clbLine","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","clbOperation","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","clbFactory","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","clbPlant","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","cboDivision","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","clbElectrodeType","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","clbSite","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","cboVersion","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","txtItem","System.Windows.Forms.TextBox","usrLayoutControl2","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","btnItemId","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","cboBottleneck","GSCM.Windows.Forms.Controls.UsrComboBox","usrLayoutControl2","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","cboVersionSeq","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","49"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","txtPlanType","System.Windows.Forms.TextBox","usrLayoutControl2","50"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","cboProgressStatus","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","51"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","rgrpDivisionType","DevExpress.XtraEditors.RadioGroup","usrLayoutControl2","52"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","53"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","Division","DevExpress.XtraLayout.LayoutControlItem","","54"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","Division1","DevExpress.XtraLayout.LayoutControlItem","","55"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","lciOperation","DevExpress.XtraLayout.LayoutControlItem","","56"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","layoutControlItem8","DevExpress.XtraLayout.LayoutControlItem","","57"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","lciElectrodeType","DevExpress.XtraLayout.LayoutControlItem","","58"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","layoutControlItem4","DevExpress.XtraLayout.LayoutControlItem","","59"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","layoutControlItem11","DevExpress.XtraLayout.LayoutControlItem","","60"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","layoutControlItem10","DevExpress.XtraLayout.LayoutControlItem","","61"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","emptySpaceItem4","DevExpress.XtraLayout.EmptySpaceItem","","62"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","Division3","DevExpress.XtraLayout.LayoutControlItem","","63"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","VersionSeq","DevExpress.XtraLayout.LayoutControlItem","","64"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","layoutControlItem2","DevExpress.XtraLayout.LayoutControlItem","","65"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","PlanType","DevExpress.XtraLayout.LayoutControlItem","","66"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","lciDivisionType","DevExpress.XtraLayout.LayoutControlItem","","67"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","layoutControlItem6","DevExpress.XtraLayout.LayoutControlItem","","68"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","layoutControlItem9","DevExpress.XtraLayout.LayoutControlItem","","69"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","layoutControlItem1","DevExpress.XtraLayout.LayoutControlItem","","70"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","spdMain","FarPoint.Win.Spread.FpSpread","this","71"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","72"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","73"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","emptySpaceItem2","DevExpress.XtraLayout.EmptySpaceItem","","74"
```

### FILE props.csv (81 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","112","usrLayoutControl1","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","116","usrLayoutControl1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","125","layoutControlGroup1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","136","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","139","usrConditionPanel1","Size","new System.Drawing.Size(1346, 110)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","141","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","162","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","166","usrLayoutControl2","Size","new System.Drawing.Size(1346, 110)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","168","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","202","btnColumn","Size","new System.Drawing.Size(24, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","243","clbLine","Size","new System.Drawing.Size(265, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","283","clbOperation","Size","new System.Drawing.Size(133, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","323","clbFactory","Size","new System.Drawing.Size(246, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","363","clbPlant","Size","new System.Drawing.Size(160, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","403","cboDivision","Size","new System.Drawing.Size(148, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","440","clbElectrodeType","Size","new System.Drawing.Size(133, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","480","clbSite","Size","new System.Drawing.Size(166, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","520","cboVersion","Size","new System.Drawing.Size(126, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","528","txtItem","Size","new System.Drawing.Size(175, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","562","btnItemId","Size","new System.Drawing.Size(24, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","577","cboBottleneck","Size","new System.Drawing.Size(60, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","613","cboVersionSeq","Size","new System.Drawing.Size(87, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","619","txtPlanType","Enabled","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","622","txtPlanType","Size","new System.Drawing.Size(37, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","642","cboProgressStatus","Enabled","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","660","cboProgressStatus","Size","new System.Drawing.Size(100, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","674","rgrpDivisionType","Size","new System.Drawing.Size(292, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","704","layoutControlGroup2","Size","new System.Drawing.Size(1346, 116)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","709","lciDivisionType","Control","this.rgrpDivisionType"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","713","lciDivisionType","Size","new System.Drawing.Size(300, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","720","layoutControlItem11","Control","this.txtItem"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","726","layoutControlItem11","Size","new System.Drawing.Size(270, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","729","layoutControlItem11","Text","""Basic Nickname"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","736","layoutControlItem10","Control","this.btnItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","743","layoutControlItem10","Size","new System.Drawing.Size(30, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","746","layoutControlItem10","Text","""layoutControlItem2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","752","layoutControlItem9","Control","this.cboBottleneck"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","758","layoutControlItem9","Size","new System.Drawing.Size(200, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","761","layoutControlItem9","Text","""Bottleneck"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","768","layoutControlItem1","Control","this.btnColumn"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","771","layoutControlItem1","Size","new System.Drawing.Size(141, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","781","emptySpaceItem4","Size","new System.Drawing.Size(641, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","787","Division","Control","this.cboDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","793","Division","Size","new System.Drawing.Size(300, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","802","Division1","Control","this.cboVersion"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","808","Division1","Size","new System.Drawing.Size(300, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","811","Division1","Text","""Plan Month"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","818","VersionSeq","Control","this.cboVersionSeq"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","824","VersionSeq","Size","new System.Drawing.Size(155, 96)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","827","VersionSeq","Text","""Version"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","834","PlanType","Control","this.txtPlanType"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","840","PlanType","Size","new System.Drawing.Size(45, 96)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","850","Division3","Control","this.cboProgressStatus"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","852","Division3","Enabled","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","857","Division3","Size","new System.Drawing.Size(250, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","860","Division3","Text","""Status"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","870","emptySpaceItem1","Size","new System.Drawing.Size(491, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","875","layoutControlItem8","Control","this.clbSite"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","881","layoutControlItem8","Size","new System.Drawing.Size(300, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","884","layoutControlItem8","Text","""Site"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","891","layoutControlItem2","Control","this.clbPlant"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","896","layoutControlItem2","Size","new System.Drawing.Size(300, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","899","layoutControlItem2","Text","""Plant"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","906","layoutControlItem4","Control","this.clbFactory"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","911","layoutControlItem4","Size","new System.Drawing.Size(200, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","914","layoutControlItem4","Text","""Building"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","921","layoutControlItem6","Control","this.clbLine"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","926","layoutControlItem6","Size","new System.Drawing.Size(250, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","929","layoutControlItem6","Text","""Line"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","936","lciOperation","Control","this.clbOperation"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","941","lciOperation","Size","new System.Drawing.Size(200, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","944","lciOperation","Text","""Operation"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","951","lciElectrodeType","Control","this.clbElectrodeType"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","957","lciElectrodeType","Size","new System.Drawing.Size(200, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","960","lciElectrodeType","Text","""Line Type"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","970","emptySpaceItem2","Size","new System.Drawing.Size(141, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","976","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","981","spdMain","Size","new System.Drawing.Size(1346, 464)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","1032","this","Text","""SCP0108_CAPA_LOB_Report"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","RefreshPlanType","1015","txtPlanType","Text","_plan_type"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","btnItem_Click","1610","txtItem","Text","nicknames"
```

### FILE grid_effective.csv (44 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"CURRENT","META+코드연결","COMPANY_ID","Company","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT","META+코드연결","DIVISION_ID","Div","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT","META+코드연결","ELTR_LN_TP_CD","Line Type","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"CURRENT","META+코드연결","LINE_ID","Line","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT","META+코드연결","LINE_NAME","Line Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT","META+코드연결","NICK_NAME","Basic Nickname","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"CURRENT","META+코드연결","OPERATION_ID","Operation","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT","META+코드연결","OPERATION_NAME","Operation Name","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"CURRENT","META+코드연결","PLANT_ID","Plant","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT","META+코드연결","PLANT_NAME","Plant Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT","META+코드연결","SITE_ID","Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT","META+코드연결","SITE_NAME","Site Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT","META+코드연결","VER_ID","Ver","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT","META+코드연결","VER_SEQ","Seq","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF","META+코드연결","COMPANY_ID","Company","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF","META+코드연결","DIVISION_ID","Div","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF","META+코드연결","DV","DV","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF","META+코드연결","ELTR_LN_TP_CD","Line Type","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"CUTOFF","META+코드연결","LINE_ID","Line","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF","META+코드연결","LINE_NAME","Line Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF","META+코드연결","NICK_NAME","Basic Nickname","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"CUTOFF","META+코드연결","OPERATION_ID","Operation","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF","META+코드연결","OPERATION_NAME","Operation Name","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"CUTOFF","META+코드연결","PLANT_ID","Plant","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF","META+코드연결","PLANT_NAME","Plant Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF","META+코드연결","SITE_ID","Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF","META+코드연결","SITE_NAME","Site Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF","META+코드연결","VER_ID","Ver","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF","META+코드연결","VER_SEQ","Seq","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"MAIN","메타 정의만, 코드 미참조(미사용 가능)","COMPANY_ID","Company","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"MAIN","메타 정의만, 코드 미참조(미사용 가능)","DIVISION_ID","Div","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"MAIN","메타 정의만, 코드 미참조(미사용 가능)","ELTR_LN_TP_CD","Line Type","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"MAIN","메타 정의만, 코드 미참조(미사용 가능)","FACTORY_ID","Building","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"MAIN","메타 정의만, 코드 미참조(미사용 가능)","FACTORY_NAME","Building","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"MAIN","메타 정의만, 코드 미참조(미사용 가능)","LINE_ID","Line","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"MAIN","메타 정의만, 코드 미참조(미사용 가능)","LINE_NAME","Line","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"MAIN","메타 정의만, 코드 미참조(미사용 가능)","NICK_NAME","Basic Nickname","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"MAIN","메타 정의만, 코드 미참조(미사용 가능)","OPERATION_ID","Operation","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"MAIN","메타 정의만, 코드 미참조(미사용 가능)","PLANT_ID","Plant","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"MAIN","메타 정의만, 코드 미참조(미사용 가능)","PLANT_NAME","Plant","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"MAIN","메타 정의만, 코드 미참조(미사용 가능)","SITE_ID","Site","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"MAIN","메타 정의만, 코드 미참조(미사용 가능)","SITE_NAME","Site","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"MAIN","메타 정의만, 코드 미참조(미사용 가능)","VER_ID","Ver","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"MAIN","메타 정의만, 코드 미참조(미사용 가능)","VER_SEQ","Seq","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
```

### FILE grid_code.csv (13 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","ChangeColumnNameToCodeName","890","","OVERRIDE","set:ColumnName","HARDCODED","","","","CODE","ColumnName","if(tbl.Columns.Contains(codeColumnName))","""CODE"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","ChangeColumnNameToCodeName","895","","OVERRIDE","set:ColumnName","HARDCODED","","","","NAME","ColumnName","if(tbl.Columns.Contains(nameColumnName))","""NAME"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","CreateSpread","1167","CURRENT","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ CURRENT ¦ CURRENT ¦ 3 ¦ 1 ¦ 35","","","spdMain ¦ SpdSheet.CURRENT ¦ SpdSheet.CURRENT ¦ 3 ¦ 1 ¦ 35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","CreateSpread","1168","CUTOFF","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ CUTOFF ¦ CUTOFF ¦ 3 ¦ 1 ¦ 35","","","spdMain ¦ SpdSheet.CUTOFF ¦ SpdSheet.CUTOFF ¦ 3 ¦ 1 ¦ 35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","InitSpread","1199","0","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ 0","","","spdMain.Name ¦ 0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","InitSpread","1203","0","SHEET","InitSheet","EXPR","","","","{?_sheet_idx}","","","_sheet_idx"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","InitSpread","1205","0","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","RefreshSheetHeader","1213","","META_BUILD","SetSheetHeaderColumnSCP","EXPR","","","","{?GetSheetInfo(spdMain.Name, 0)} ¦ 3 ¦ {p:refreshAllColumn} ¦ {?_fixed_column_name}","siObj,iColumnHeaderRowCount,chkAll,datePreColumnName","","_si ¦ 3 ¦ refreshAllColumn ¦ _fixed_column_name"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","SetVisibleSheetColumns","1347","","OVERRIDE","SetVisibleSheetColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, 0)} ¦ {?false} ¦ ","si,isEditMode,columnNames","","_si ¦ this.IsEditMode ¦ null"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","998","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","999","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","1000","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.Designer.cs","SCP0108_CAPA_LOB_Report","InitializeComponent","1001","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (1 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.cs","SCP0108_CAPA_LOB_Report","GetCurrVersionProgessStatus","148","dtProgressStatusCurr.Rows[0]","PROG_STAT","[]"
```

### FILE commented_calls.csv (0 rows)
```csv
"variant","file","line","kind","candidate","key","status"
```

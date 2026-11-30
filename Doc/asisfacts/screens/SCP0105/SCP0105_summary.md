# SCP0105 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.
> ⚠ .sln 미등록 전용 프로젝트(current 로 취급 · files.csv sln_registered=N): 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0105_CAPA_Speed_Plan\SCP0105_CAPA_Speed_Plan.csproj

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0105_CAPA_Speed_Plan\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0105_CAPA_Speed_Plan\SCP0105_CAPA_Speed_Plan.csproj | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0105_CAPA_Speed_Plan\SCP0105_CAPA_Speed_Plan.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0105_CAPA_Speed_Plan\SCP0105_CAPA_Speed_Plan.csproj | 3178 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0105_CAPA_Speed_Plan\SCP0105_CAPA_Speed_Plan.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0105_CAPA_Speed_Plan\SCP0105_CAPA_Speed_Plan.csproj | 1096 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| button:FindButton | FindButton > FindData > FindDataMain > SetQueryInfoGet | 2238 | SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR | MATCH_PATTERN | SP SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY \| SP SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR \| SP SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY |
| button:SaveButton | SaveButton > SaveData > SaveDataMain > SetQueryInfoGet | 2238 | SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR | MATCH_PATTERN | SP SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY \| SP SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR \| SP SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY |
| button:SaveButton | SaveButton > SaveData > SaveDataMain > SetQueryInfoSave | 2273 | SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY\|SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR | MATCH_PATTERN | SP SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY \| SP SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR |
| event:this.btnColumn.Click | btnColumn_Click > BeforeFindData > RefreshSheetHeader > GetSpdTitle | 1316 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH | SP SCP0104_GET_SPREAD_TITLE |
| event:this.cboDivision.SelectedIndexChanged | cboDivision_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | 1316 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH | SP SCP0104_GET_SPREAD_TITLE |
| event:this.cboProgressStatus.SelectedIndexChanged | cboProgressStatus_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | 1316 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH | SP SCP0104_GET_SPREAD_TITLE |
| event:this.cboVersion.SelectedIndexChanged | cboVersion_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | 1316 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH | SP SCP0104_GET_SPREAD_TITLE |
| event:this.cboVersionSeq.SelectedIndexChanged | cboVersionSeq_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | 1316 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH | SP SCP0104_GET_SPREAD_TITLE |
| event:this.Load | Form_Load > CreateSpread > RefreshSheetHeader > GetSpdTitle | 1316 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH | SP SCP0104_GET_SPREAD_TITLE |
| event:this.rgrpDivisionType.SelectedIndexChanged | rgrpDivisionType_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | 1316 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH | SP SCP0104_GET_SPREAD_TITLE |
| unreached:(진입점 미연결) | <field:dtYesOrNo> | 74 | biz:CommonData.YesOrNo | BIZ_MATCH |  |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| biz:CommonData.YesOrNo | BIZ_MATCH | 1 |  |  |  |
| SCP.SCP0104_GET_SPREAD_TITLE | MATCH | 1 | SP SCP0104_GET_SPREAD_TITLE | EXEC:SCP0104_GET_SPREAD_TITLE, REF:FN_SCP0104_GET_SPREAD_TITLE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_SYS_CALENDAR_M |  |
| SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR | MATCH_PATTERN | 1 | SP SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY \| SP SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR \| SP SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY | EXEC:SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY, INSERT:#TBLSCP0105_DATE_COLS, REF:FN_SCP0104_GET_SPREAD_TITLE, SELECT:#TBLSCP0105_DATE_COLS, INSERT:#TBLSCP0105_MEASURE, SELECT:SCM_MST_SHEET_MEASURE, INSERT:#TBLSCP0105_OPERATION_ELECTRODE_TYPE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#TBLSCP0105_SPEED_UNIT_ALL, INSERT:#TBLSCP0105_SPEED_UNIT_GROUP_MSR, SELECT:#TBLSCP0105_SPEED_UNIT_ALL, INSERT:#TBLSCP0105_SPEED_UNIT_GROUP, INSERT:#TBLSCP0104_CODE_ALL, SELECT:SCP_MST_CAPA_LINE, INSERT:#TBLSCP0104_SITE, SELECT:#TBLSCP0104_CODE_ALL, INSERT:#TBLSCP0104_COMPANY, INSERT:#TBLSCP0104_PLANT, INSERT:#TBLSCP0104_FACTORY, INSERT:#TBLSCP0104_LINE, INSERT:#TBLSCP0104_OPERATION, SELECT:SCM_MST_OPERATION_SN, SELECT:SCM_ADM_LOOKUP_MASTER, INSERT:#TBLSCP0105_OERATION_LN_TP, SELECT:SCP_MST_CAPA_LINE_MDL, SELECT:SCM_SITE_HIERARCHY_CPS_V_SN, INSERT:#TBLSCP0105_OERATION, SELECT:#TBLSCP0105_OERATION_LN_TP, INSERT:#TBLSCP0105_LN_TP, INSERT:#TBLSCP0105_DUMMY_CODE_NICK_NAME, REF:FN_SCM0002_GET_CAPA_ITEM_POPUP, INSERT:#TBLSCP0105_RAW, SELECT:SCP_MST_CAPA_SPEED_PLAN_V, REF:STRING_SPLIT, DYNAMIC@SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY, SELECT:SCP_MST_CAPA_SPEED_PLAN_CUTF, SELECT:SCM_SYS_CALENDAR_M, SELECT:SCP_MST_FINAL_ITEM, SELECT:SCM_MST_ITEM_SN, EXEC:SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR, INSERT:#TBLSCP0105_EQP, REF:FN_SCP0105_GET_CAPA_MEASURE, SELECT:SCP_MST_CAPA_ELTR_LINE, SELECT:SCP_MST_CAPA_ELTR_LINE_MDL, SELECT:SCM_SITE_HIERARCHY_V_SN, INSERT:#TBLSCP_NICKNAME_ELTR, INSERT:#TBLSCP0105_DUMMY_CODE_ITEM_ID, SELECT:SCP_MST_CAPA_DUMMY_CODE, SELECT:SCP_MST_CAPA_ELTR_SPEED_PLAN_V, DYNAMIC@SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR, SELECT:SCP_MST_CAPA_ELTR_SPEED_PLAN_CUTF, EXEC:SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY, INSERT:#TBLSCP0105_CHECK_CAPA_SPEED_PLAN_BY_ASSIGN_RESULT, SELECT:SCM_DNM_EQP_SPED_MMLY, INSERT:#TBLSCP0105_CHECK_CAPA_SPEED_PLAN_BY_ASSIGN_BASE, SELECT:SCP_MST_MDL_EQP_SPED, INSERT:#TBLSCP0105_CHECK_CAPA_SPEED_PLAN_BY_ASSIGN_BASE_UI_UPD_YN, SELECT:#TBLSCP0105_CHECK_CAPA_SPEED_PLAN_BY_ASSIGN_BASE, INSERT:#TBLSCP0105_SCP_MST_CAPA_LINE_ASSIGN, SELECT:SCP_MST_CAPA_LINE_ASSIGN_CUTF |  |
| SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY\|SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR | MATCH_PATTERN | 1 | SP SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY \| SP SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR | EXEC:SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, INSERT:#T_SCP0105_DATE_COLUMNS, REF:STRING_SPLIT, INSERT:#T_SCP0105_DATE_VALUES_TEMP, SELECT:#T_SCP0105_DATE_COLUMNS, INSERT:#T_SCP0105_DATE_VALUES, SELECT:#T_SCP0105_DATE_VALUES_TEMP, INSERT:#T_SCP0105_SCP_MST_CAPA_SPEED_PLAN_TEMP, SELECT:#T_SCP0105_DATE_VALUES, INSERT:#T_SCP0105_SCP_MST_CAPA_SPEED_PLAN_ALL, SELECT:#T_SCP0105_SCP_MST_CAPA_SPEED_PLAN_TEMP, DELETE:#T_SCP0105_SCP_MST_CAPA_SPEED_PLAN_ALL, INSERT:#T_SCP0105_SCP_MST_CAPA_SPEED_PLAN, SELECT:TBLCHANGED, SELECT:#T_SCP0105_SCP_MST_CAPA_SPEED_PLAN_ALL, SELECT:SCP_MST_CAPA_SPEED_PLAN, MERGE:SCP_MST_CAPA_SPEED_PLAN, SELECT:#T_SCP0105_SCP_MST_CAPA_SPEED_PLAN, EXEC:SCP0106_CHECK_CAPA_LOSS_PLAN_BY_SPEED_ASSEMBLY, INSERT:SCM_SYS_LOG_BATCH, INSERT:#TBL_DAY_CNT_BASE, SELECT:SCP_MST_CAPA_LINE_SOP, INSERT:#TBLSCP0105_SPEED_PLAN_KEYS, INSERT:#TBLSCP0106_SPEED_PLAN_RAW, SELECT:SCP_MST_CAPA_SPEED_PLAN_V, SELECT:#TBLSCP0105_SPEED_PLAN_KEYS, SELECT:#TBL_DAY_CNT_BASE, INSERT:#TBLSCP0106_SPEED_PLAN_KEYS, SELECT:#TBLSCP0106_SPEED_PLAN_RAW, INSERT:#TBLSCP0106_RAW_BASE, SELECT:SCP_MST_CAPA_LOSS_PLAN_MDL, SELECT:#TBLSCP0106_SPEED_PLAN_KEYS, INSERT:#TBLSCP0106_RAW_OPPLAN, SELECT:#TBLSCP0106_RAW_BASE, INSERT:#TBLSCP0106_LOSS_PLAN_KEYS, INSERT:#TBLSCP0106_RAW_KEYS, SELECT:#TBLSCP0106_LOSS_PLAN_KEYS, INSERT:#TBLSCP0106_RAW_BASE_MDL_QL_RT, INSERT:#TBLSCP0106_RAW_BASE_LN_BM_RT, INSERT:#TBLSCP0106_RAW_BASE_LN_CM_RT, INSERT:#TBLSCP0106_RAW_BASE_LN_ID_RT, INSERT:#TBLSCP0106_RAW_BASE_LN_MR_RT, INSERT:#TBLSCP0106_RAW_BASE_LN_NM_RT, INSERT:#TBLSCP0106_RAW_BASE_LN_PD_RT, INSERT:#TBLSCP0106_RAW_BASE_LN_OP_RT, INSERT:#TBLSCP0106_RAW_BASE_LN_LD_RT, INSERT:#TBLSCP0106_RAW_BASE_LN_TEEP, INSERT:#TBLSCP0106_RAW_BASE_LN_PROD_OP_RT, INSERT:#TBLSCP0106_RAW_BASE_LN_AV_RT, INSERT:#TBLSCP0106_RAW_BASE_LN_PF_RT, INSERT:#TBLSCP0106_RAW_BASE_LN_PM_RT, INSERT:#TBLSCP0106_RAW_BASE_LN_PP_RT, INSERT:#TBLSCP0106_RAW_BASE_LN_UD_RT, INSERT:#TBLSCP0106_RAW_BASE_ALL, SELECT:#TBLSCP0106_RAW_KEYS, SELECT:#TBLSCP0106_RAW_BASE_LN_BM_RT, SELECT:#TBLSCP0106_RAW_BASE_LN_CM_RT, SELECT:#TBLSCP0106_RAW_BASE_LN_ID_RT |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| AfterSaveData | result.Tables[0].Rows[0] | result_code, result_cnt |
| GetCurrVersionProgessStatus | dtProgressStatusCurr.Rows[0] | PROG_STAT |
| RefreshLine | _dt.Rows[i] | CODE, SEQ1, SEQ2 |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| GetCheckedListValueNone | getDivision:225, getSite:361, getPlant:399, getFactory:423, getLine:447, getOperation:471, getElectrodeType:519 | CString.GetCheckedListValueNone | CODE |
| GetSpdTitle | RefreshSheetHeader:1357 | SpreadInfo.GetSpdTitle | COLUMN_NAME, SORT_ORDER_NO |
| SetSheetHeaderColumnSCP | RefreshSheetHeader:1359 | SpreadInfo.SetSheetHeaderColumnSCP | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |
| SaveData | SaveButton:2034 | PersonalSettingPopup.SaveData | DefaultGroupID, Default_GroupID, Language, TimeZone, USER_ID |
| Init | ShowItem:3130 | LookupService.Init | USER_ID |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this.btnColumn | Click | btnColumn_Click | InitializeComponent:661 |
| this | Load | Form_Load | .ctor:870 |
| this.cboDivision | SelectedIndexChanged | cboDivision_SelectedIndexChanged | InitEvent:1403 |
| this.cboVersion | SelectedIndexChanged | cboVersion_SelectedIndexChanged | InitEvent:1404 |
| this.cboVersionSeq | SelectedIndexChanged | cboVersionSeq_SelectedIndexChanged | InitEvent:1405 |
| this.cboProgressStatus | SelectedIndexChanged | cboProgressStatus_SelectedIndexChanged | InitEvent:1406 |
| this.clbSite | SelectedIndexChanged | clbSite_SelectedIndexChanged | InitEvent:1407 |
| this.clbPlant | SelectedIndexChanged | clbPlant_SelectedIndexChanged | InitEvent:1408 |
| this.clbFactory | SelectedIndexChanged | clbFactory_SelectedIndexChanged | InitEvent:1409 |
| this.clbLine | SelectedIndexChanged | clbLine_SelectedIndexChanged | InitEvent:1410 |
| this.clbOperation | SelectedIndexChanged | clbOperation_SelectedIndexChanged | InitEvent:1411 |
| this.spdMain | CellClick | SpdMain_CellClick | InitEvent:1413 |
| this.btnItemId | Click | btnItem_Click | InitEvent:1415 |
| this.rgrpDivisionType | SelectedIndexChanged | rgrpDivisionType_SelectedIndexChanged | InitEvent:1417 |
| _defaultDataModel | Changed | _defaultDataModel_Changed | AfterFindData:2068 |
| _defaultDataModel | Changed | _defaultDataModel_Changed | AfterFindData:2071 |

## 6. 컨트롤 (42개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 15 | Division, Division3, Division1, layoutControlItem8, lciOperation, layoutControlItem2, layoutControlItem4, layoutControlItem6, lciElectrodeType, lciItem, layoutControlItem10, lciDivisionType, VersionSeq, PlanType, layoutControlItem1 |
| UsrCheckedList | 6 | clbLine, clbOperation, clbFactory, clbPlant, clbSite, clbElectrodeType |
| UsrCombo | 4 | cboDivision, cboVersion, cboProgressStatus, cboVersionSeq |
| EmptySpaceItem | 3 | emptySpaceItem6, emptySpaceItem11, emptySpaceItem1 |
| UsrLayoutControl | 2 | usrLayoutControl1, usrLayoutControl2 |
| LayoutControlGroup | 2 | layoutControlGroup1, layoutControlGroup2 |
| TextBox | 2 | txtItem, txtPlanType |
| UsrButton | 2 | btnItemId, btnColumn |
| FpSpread | 2 | spdMain, fpSpread1 |
| ImageList | 1 | imageList1 |
| UsrConditionPanel | 1 | usrConditionPanel1 |
| RadioGroup | 1 | rgrpDivisionType |
| SheetView | 1 | spdMain_Sheet1 |

## 7. 확인 필요 (2건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|
| 2238 | SetQueryInfoGet | SCP.SCP0105_GET_CAPA_SPEED_PLAN_{?_sheet_name} | MATCH_PATTERN | 후보 복수 — 패턴 매칭, 실행 시 결정 · matches=4 |
| 2273 | SetQueryInfoSave | SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_{?_division_type_name} | MATCH_PATTERN | 후보 복수 — 패턴 매칭, 실행 시 결정 · matches=2 |

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 117 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 63 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.SCM_MST_SHEET_MEASURE | 7 | dbmeta_dbo_SCM_MST_SHEET_MEASURE.csv |
| dbo.SCM_MST_TITLESET_USER | 146 | dbmeta_dbo_SCM_MST_TITLESET_USER.csv |
| dbo.TB_FX_Favorite | 3 | dbmeta_dbo_TB_FX_Favorite.csv |
| dbo.TB_FX_GroupMenuAuth | 5 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| dbo.TB_FX_MenuItemInfo | 1 | dbmeta_dbo_TB_FX_MenuItemInfo.csv |
| dbo.TB_FX_ProgramInfo | 1 | dbmeta_dbo_TB_FX_ProgramInfo.csv |
| dbo.TB_FX_SearchCondition | 10 | dbmeta_dbo_TB_FX_SearchCondition.csv |

## 9. 주석/비활성 처리된 호출 (0건, 활성 집계 제외)
| 줄 | 값 | 상태 |
|---:|---|---|

## 10. Division별 Grid 정의 (메타 규칙 전개, 상세 grid_rule.csv)
규칙: DIVISION_ID 빈값=전체 / VISIBLE_FLAG·VALID_YN='Y' / USER_SELECTABLE_FLAG='N'=필수 / DEFAULT_FLAG='Y'=기본 / 그 외=선택. 셀 값은 `필수+기본/선택` 컬럼 수.

| 테이블 | 프로그램 | 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCM_MST_SHEET_COLUMNS | SCP0105 | ASSEMBLY | 31/0 | 31/0 | 31/0 | 31/0 | 31/0 | 31/0 | 31/0 | 31/0 | 31/0 | 31/0 | 31/0 | 31/0 | 31/0 | 31/0 |
| SCM_MST_SHEET_COLUMNS | SCP0105 | ELTR | 29/0 | 29/0 | 29/0 | 29/0 | 29/0 | 29/0 | 29/0 | 29/0 | 29/0 | 29/0 | 29/0 | 29/0 | 29/0 | 29/0 |
| SCM_MST_SHEET_MEASURE | SCP0105 | ASSEMBLY | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 |
| SCM_MST_SHEET_MEASURE | SCP0105 | ELTR | 1/0 | 1/0 | 1/0 | 1/0 | 1/0 | 1/0 | 1/0 | 1/0 | 1/0 | 1/0 | 1/0 | 1/0 | 1/0 | 1/0 |

실제 SP 실행 결과 대조: 28개 시트×division 비교, 차이 1680건 (grid_diff.csv). 날짜 컬럼 등 SP가 생성하는 컬럼은 '메타에 없음'으로 표시됩니다.

## 11. 코드로 정의된 Grid — 구성 방식: **META(프레임워크) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: ASSEMBLY, ELTR
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumnSCP@RefreshSheetHeader:1359

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| ChangeColumnNameToCodeName |  | 896 | 표시/라벨 변경 | set:ColumnName | ColumnName = CODE |  | if(tbl.Columns.Contains(codeColumnName)) |
| ChangeColumnNameToCodeName |  | 901 | 표시/라벨 변경 | set:ColumnName | ColumnName = NAME |  | if(tbl.Columns.Contains(nameColumnName)) |
| RefreshColumnsVisible |  | 1392 | 표시/라벨 변경 | set:Resizable | Resizable = {?false} |  | for(c <= _si.GetMaxColumnIndex()) ⟫ if(colName.Contains("_ASSIGN_PRIORITY")) |
| RefreshColumnsVisible |  | 1396 | 표시/라벨 변경 | SetVisibleSheetColumn | {?GetSheetInfo(spdMain.Name, _sheet_idx)} |  |  |
| InitializeComponent |  | 967 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 968 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 969 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 970 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| ASSEMBLY | META+코드연결 | 31 | 31 | 31 | 31 | 31 | 31 | 31 | 31 | 31 | 31 | 31 | 31 | 31 | 31 |
| ELTR | META+코드연결 | 29 | 29 | 29 | 29 | 29 | 29 | 29 | 29 | 29 | 29 | 29 | 29 | 29 | 29 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.

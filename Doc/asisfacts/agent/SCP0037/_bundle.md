# SCP0037 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.csproj | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.csproj | 981 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.csproj | 510 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| button:FindButton | FindButton > FindData | 338 | SCP.SCP0037_GET_OPERATION_LT | MATCH | SP SCP0037_GET_OPERATION_LT |
| button:SaveButton | SaveButton > SaveData > FindData | 338 | SCP.SCP0037_GET_OPERATION_LT | MATCH | SP SCP0037_GET_OPERATION_LT |
| button:SaveButton | SaveButton > SaveData | 476 | SCP.SCP0037_SAVE_OPERATION_LT | MATCH | SP SCP0037_SAVE_OPERATION_LT |
| event:this.Load | Form_Load > InitControls | 178 | biz:CommonData.YesOrNo | BIZ_MATCH |  |
| unreached:(진입점 미연결) | <field:dtPlantSiteByDivisionForSpread> | 50 | biz:CommonData.CommonDataList [code=PlantSiteByDivision] | BIZ_MATCH |  |
| unreached:(진입점 미연결) | <field:dtOperationLT> | 55 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| unreached:(진입점 미연결) | <field:dtYesOrNo> | 56 | biz:CommonData.YesOrNo | BIZ_MATCH |  |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH | 1 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER, UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |
| biz:CommonData.CommonDataList [code=PlantSiteByDivision] | BIZ_MATCH | 1 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_MST_SITE, UP_FX_GetCommonDataList:REF:STRING_SPLIT, UP_FX_GetCommonDataList_SCP:SELECT:SCM_MST_SITE, UP_FX_GetCommonDataList_SCP:REF:STRING_SPLIT |
| biz:CommonData.YesOrNo | BIZ_MATCH | 2 |  |  |  |
| SCP.SCP0037_GET_OPERATION_LT | MATCH | 1 | SP SCP0037_GET_OPERATION_LT | EXEC:SCP0037_GET_OPERATION_LT, SELECT:SCM_MST_SITE_ITEM, SELECT:SCP_MST_OPERATION_LT, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_MST_ITEM_SN, REF:STRING_SPLIT, REF:UF_FX_STRING_SPLIT |  |
| SCP.SCP0037_SAVE_OPERATION_LT | MATCH | 1 | SP SCP0037_SAVE_OPERATION_LT | EXEC:SCP0037_SAVE_OPERATION_LT, CREATE:#TBLDYNAMIC_SCP0037, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, INSERT:#TBLDYNAMIC_SCP0037, SELECT:#TBLDYNAMIC_SCP0037, SELECT:SCM_MST_SITE_ITEM_PRIORITY, EXEC:PR_SCP_MST_OPERATION_LT_HIST, INSERT:SCP_MST_OPERATION_LT_H, MERGE:SCP_MST_OPERATION_LT, INSERT:SCM_SYS_LOG_BATCH, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| DefineProperty | dr | CODE, NAME, OSP_YN, OPERATION_GROUP, DIVISION_ID |
| DefineProperty | dataRow | CODE, NAME, OSP_YN, OPERATION_GROUP, DIVISION_ID |
| DefineProperty | drRow | CODE, NAME |
| setScmSiteId | drRow | CODE, NAME |
| setScmSiteId | dr | CODE, NAME |
| SpdMain_CellClick | drRow | CODE, NAME |
| SpdMain_CellClick | dr | CODE, NAME |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| DataBind | InitControls:178 | UsrComboBox.DataBind | CODE, NAME |
| GetCheckedListValue | SetChangedControl:186, SetChangedControl:187, FindData:323, FindData:324, FindData:327, FindData:355, InsertRow:394, InsertRow:395 | CString.GetCheckedListValue | CODE |
| SetSheetHeaderColumn | InitSpread:241 | SpreadInfo.SetSheetHeaderColumn | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |
| SaveData | SaveButton:304 | PersonalSettingPopup.SaveData | DefaultGroupID, Default_GroupID, Language, TimeZone, USER_ID |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this | Load | Form_Load | .ctor:103 |
| cboDivision | SelectedIndexChanged | ClbDivision_SelectedIndexChanged | InitEvent:252 |
| cboLTOperation | SelectedIndexChanged | ClbDivision_SelectedIndexChanged | InitEvent:253 |
| spdMain | CellClick | SpdMain_CellClick | InitEvent:254 |
| spdMain | ComboSelChange | SpdMain_ComboSelChange | InitEvent:255 |
| spdMain | ClipboardPasted | SpdMain_ClipboardPasted | InitEvent:256 |
| spdMain | KeyPress | SpdMain_KeyPress | InitEvent:257 |
| this.btnItemId | Click | btnItemId_Click | InitEvent:259 |

## 6. 컨트롤 (20개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 6 | layoutControlItem2, Division, layoutControlItem9, layoutControlItem1, layoutControlItem5, LTOperation |
| UsrLayoutControl | 2 | usrLayoutControl1, usrLayoutControl2 |
| LayoutControlGroup | 2 | layoutControlGroup1, layoutControlGroup2 |
| UsrCombo | 2 | cboDivision, cboLTOperation |
| UsrConditionPanel | 1 | usrConditionPanel1 |
| UsrComboBox | 1 | cboValid |
| UsrCheckedList | 1 | clbPlantSite |
| UsrMultiLineEditor | 1 | txtItemId |
| UsrButton | 1 | btnItemId |
| EmptySpaceItem | 1 | emptySpaceItem1 |
| FpSpread | 1 | spdMain |
| SheetView | 1 | spdMain_Sheet1 |

## 7. 확인 필요 (0건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 4 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 13 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.TB_FX_Favorite | 13 | dbmeta_dbo_TB_FX_Favorite.csv |
| dbo.TB_FX_GroupMenuAuth | 13 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| dbo.TB_FX_MenuItemInfo | 1 | dbmeta_dbo_TB_FX_MenuItemInfo.csv |
| dbo.TB_FX_ProgramInfo | 1 | dbmeta_dbo_TB_FX_ProgramInfo.csv |
| dbo.TB_FX_SearchCondition | 50 | dbmeta_dbo_TB_FX_SearchCondition.csv |

## 9. 주석/비활성 처리된 호출 (0건, 활성 집계 제외)
| 줄 | 값 | 상태 |
|---:|---|---|

## 10. Division별 Grid 정의 (메타 규칙 전개, 상세 grid_rule.csv)
규칙: DIVISION_ID 빈값=전체 / VISIBLE_FLAG·VALID_YN='Y' / USER_SELECTABLE_FLAG='N'=필수 / DEFAULT_FLAG='Y'=기본 / 그 외=선택. 셀 값은 `필수+기본/선택` 컬럼 수.

| 테이블 | 프로그램 | 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCM_MST_SHEET_COLUMNS | SCP0037 | Operation LT | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 |

실제 SP 실행 결과와 매칭되는 시트가 없습니다 (grid 단계 미실행 또는 시트명 불일치).

## 11. 코드로 정의된 Grid — 구성 방식: **META(프레임워크) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: Operation LT
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumn@InitSpread:241

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| InitSpread |  | 246 | 표시/라벨 변경 | set:Visible | Visible = {?false} | INV_FLAG |  |
| FindData |  | 357 | 표시/라벨 변경 | set:Visible | Visible = {?true} | INV_FLAG | if(CString.GetCheckedListValue(dtOperationLT, cboLTOperation.ControlValues) == "PRE_INSP") |
| ClbDivision_SelectedIndexChanged |  | 856 | 표시/라벨 변경 | set:Visible | Visible = {?true} | INV_FLAG | if(siMain.ActiveSheet != null) ⟫ if(CString.GetCheckedListValue(dtOperationLT, cboLTOperation.ControlValues) == "PRE_INSP") |
| ClbDivision_SelectedIndexChanged |  | 860 | 표시/라벨 변경 | set:Visible | Visible = {?false} | INV_FLAG | if(siMain.ActiveSheet != null) ⟫ else!(CString.GetCheckedListValue(dtOperationLT, cboLTOperation.ControlValues) == "PRE_INSP") |
| InitializeComponent |  | 426 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 427 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 428 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 429 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Operation LT | META+코드연결 | 12 (?1) | 12 (?1) | 12 (?1) | 12 (?1) | 12 (?1) | 12 (?1) | 12 (?1) | 12 (?1) | 12 (?1) | 12 (?1) | 12 (?1) | 12 (?1) | 12 (?1) | 12 (?1) |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
판단불가(?) 분류: 런타임:화면컨트롤값 42 — 런타임 분류는 실행 시점에만 결정되는 정상 동적 분기, '미지원식'만 파서 보완 대상.
분기 조건 판단불가 적용 42건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (6 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","<field:dtPlantSiteByDivisionForSpread>","50","derived","biz","CommonData.CommonDataList [code=PlantSiteByDivision]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.PlantSiteByDivision:Type.PlantSiteByDivision] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","<field:dtOperationLT>","55","derived","biz","CommonData.CommonDataList [code=LookupCommon]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.LookupCommon:Type.LookupCommon] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","<field:dtYesOrNo>","56","derived","biz","CommonData.YesOrNo","biz:CommonData.YesOrNo","BIZ_MATCH","","","Data.Common[case Type.YesOrNo:Type.YesOrNo] > Data.CallBizData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","InitControls","178","derived","biz","CommonData.YesOrNo","biz:CommonData.YesOrNo","BIZ_MATCH","","","UsrComboBox.DataBind[case Type.YesOrNo:Type.YesOrNo] > Data.Common[case param:Type.YesOrNo] > Data.CallBizData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","FindData","338","ctor","fox","SCP.SCP0037_GET_OPERATION_LT","SCP.SCP0037_GET_OPERATION_LT","MATCH","SP SCP0037_GET_OPERATION_LT","EXEC:SCP0037_GET_OPERATION_LT, SELECT:SCM_MST_SITE_ITEM, SELECT:SCP_MST_OPERATION_LT, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_MST_ITEM_SN, REF:STRING_SPLIT, REF:UF_FX_STRING_SPLIT","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","SaveData","476","ctor","fox","SCP.SCP0037_SAVE_OPERATION_LT","SCP.SCP0037_SAVE_OPERATION_LT","MATCH","SP SCP0037_SAVE_OPERATION_LT","EXEC:SCP0037_SAVE_OPERATION_LT, CREATE:#TBLDYNAMIC_SCP0037, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, INSERT:#TBLDYNAMIC_SCP0037, SELECT:#TBLDYNAMIC_SCP0037, SELECT:SCM_MST_SITE_ITEM_PRIORITY, EXEC:PR_SCP_MST_OPERATION_LT_HIST, INSERT:SCP_MST_OPERATION_LT_H, MERGE:SCP_MST_OPERATION_LT, INSERT:SCM_SYS_LOG_BATCH, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN","",""
```

### FILE flow.csv (7 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","event","this.Load","Form_Load > InitControls","InitControls","178","biz:CommonData.YesOrNo","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","button","FindButton","FindButton > FindData","FindData","338","SCP.SCP0037_GET_OPERATION_LT","MATCH","SP SCP0037_GET_OPERATION_LT","EXEC:SCP0037_GET_OPERATION_LT, SELECT:SCM_MST_SITE_ITEM, SELECT:SCP_MST_OPERATION_LT, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_MST_ITEM_SN, REF:STRING_SPLIT, REF:UF_FX_STRING_SPLIT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","button","SaveButton","SaveButton > SaveData","SaveData","476","SCP.SCP0037_SAVE_OPERATION_LT","MATCH","SP SCP0037_SAVE_OPERATION_LT","EXEC:SCP0037_SAVE_OPERATION_LT, CREATE:#TBLDYNAMIC_SCP0037, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, INSERT:#TBLDYNAMIC_SCP0037, SELECT:#TBLDYNAMIC_SCP0037, SELECT:SCM_MST_SITE_ITEM_PRIORITY, EXEC:PR_SCP_MST_OPERATION_LT_HIST, INSERT:SCP_MST_OPERATION_LT_H, MERGE:SCP_MST_OPERATION_LT, INSERT:SCM_SYS_LOG_BATCH, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","button","SaveButton","SaveButton > SaveData > FindData","FindData","338","SCP.SCP0037_GET_OPERATION_LT","MATCH","SP SCP0037_GET_OPERATION_LT","EXEC:SCP0037_GET_OPERATION_LT, SELECT:SCM_MST_SITE_ITEM, SELECT:SCP_MST_OPERATION_LT, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_MST_ITEM_SN, REF:STRING_SPLIT, REF:UF_FX_STRING_SPLIT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","unreached","(진입점 미연결)","<field:dtYesOrNo>","<field:dtYesOrNo>","56","biz:CommonData.YesOrNo","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","unreached","(진입점 미연결)","<field:dtPlantSiteByDivisionForSpread>","<field:dtPlantSiteByDivisionForSpread>","50","biz:CommonData.CommonDataList [code=PlantSiteByDivision]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","unreached","(진입점 미연결)","<field:dtOperationLT>","<field:dtOperationLT>","55","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
```

### FILE events.csv (8 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT",".ctor","103","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","InitEvent","252","cboDivision","SelectedIndexChanged","ClbDivision_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","InitEvent","253","cboLTOperation","SelectedIndexChanged","ClbDivision_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","InitEvent","254","spdMain","CellClick","SpdMain_CellClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","InitEvent","255","spdMain","ComboSelChange","SpdMain_ComboSelChange","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","InitEvent","256","spdMain","ClipboardPasted","SpdMain_ClipboardPasted","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","InitEvent","257","spdMain","KeyPress","SpdMain_KeyPress","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","InitEvent","259","this.btnItemId","Click","btnItemId_Click","+="
```

### FILE controls.csv (20 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","usrLayoutControl1","GSCM.Windows.Forms.Controls.UsrLayoutControl","","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","layoutControlGroup1","DevExpress.XtraLayout.LayoutControlGroup","","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","cboValid","GSCM.Windows.Forms.Controls.UsrComboBox","usrLayoutControl2","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","clbPlantSite","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","cboDivision","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","txtItemId","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","btnItemId","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","cboLTOperation","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","layoutControlItem2","DevExpress.XtraLayout.LayoutControlItem","","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","Division","DevExpress.XtraLayout.LayoutControlItem","","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","layoutControlItem9","DevExpress.XtraLayout.LayoutControlItem","","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","layoutControlItem1","DevExpress.XtraLayout.LayoutControlItem","","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","layoutControlItem5","DevExpress.XtraLayout.LayoutControlItem","","49"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","LTOperation","DevExpress.XtraLayout.LayoutControlItem","","50"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","spdMain","FarPoint.Win.Spread.FpSpread","this","51"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","52"
```

### FILE props.csv (42 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","75","usrLayoutControl1","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","79","usrLayoutControl1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","88","layoutControlGroup1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","93","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","96","usrConditionPanel1","Size","new System.Drawing.Size(1093, 41)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","98","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","109","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","113","usrLayoutControl2","Size","new System.Drawing.Size(1093, 41)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","115","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","124","cboValid","Size","new System.Drawing.Size(87, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","159","clbPlantSite","Size","new System.Drawing.Size(100, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","198","cboDivision","Size","new System.Drawing.Size(113, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","232","txtItemId","Size","new System.Drawing.Size(118, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","265","btnItemId","Size","new System.Drawing.Size(39, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","303","cboLTOperation","Size","new System.Drawing.Size(101, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","321","layoutControlGroup2","Size","new System.Drawing.Size(1093, 49)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","329","emptySpaceItem1","Size","new System.Drawing.Size(184, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","334","layoutControlItem2","Control","this.clbPlantSite"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","337","layoutControlItem2","Size","new System.Drawing.Size(161, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","338","layoutControlItem2","Text","""Plant Site"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","345","Division","Control","this.cboDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","349","Division","Size","new System.Drawing.Size(161, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","356","layoutControlItem9","Control","this.cboValid"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","359","layoutControlItem9","Size","new System.Drawing.Size(176, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","360","layoutControlItem9","Text","""Site Item Valid"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","367","layoutControlItem1","Control","this.txtItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","371","layoutControlItem1","Size","new System.Drawing.Size(166, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","372","layoutControlItem1","Text","""Material"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","377","layoutControlItem5","Control","this.btnItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","383","layoutControlItem5","Size","new System.Drawing.Size(43, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","385","layoutControlItem5","Text","""layoutControlItem4"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","391","LTOperation","Control","this.cboLTOperation"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","395","LTOperation","Size","new System.Drawing.Size(182, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","396","LTOperation","Text","""LT Operation"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","404","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","409","spdMain","Size","new System.Drawing.Size(1093, 533)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","461","this","Text","""SCP0037_OperationLT"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","InitSpread","246","siMain.ActiveSheet.Columns[siMain.GetColumnIndex(DefColumns.INV_FLAG)]","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","FindData","357","siMain.ActiveSheet.Columns[siMain.GetColumnIndex(DefColumns.INV_FLAG)]","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","btnItemId_Click","843","txtItemId","Text","itemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","ClbDivision_SelectedIndexChanged","856","siMain.ActiveSheet.Columns[siMain.GetColumnIndex(DefColumns.INV_FLAG)]","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","ClbDivision_SelectedIndexChanged","860","siMain.ActiveSheet.Columns[siMain.GetColumnIndex(DefColumns.INV_FLAG)]","Visible","false"
```

### FILE grid_effective.csv (13 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"Operation LT","META+코드연결","CREATED_BY","Created By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Operation LT","META+코드연결","CREATION_DATE","Creation Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Operation LT","META+코드연결","DIVISION_ID","Division*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Operation LT","META+코드연결","INV_FLAG","Inv Flag","META","기본 →숨김 →표시? →표시? →숨김?","기본 →숨김 →표시? →표시? →숨김?","기본 →숨김 →표시? →표시? →숨김?","기본 →숨김 →표시? →표시? →숨김?","기본 →숨김 →표시? →표시? →숨김?","기본 →숨김 →표시? →표시? →숨김?","기본 →숨김 →표시? →표시? →숨김?","기본 →숨김 →표시? →표시? →숨김?","기본 →숨김 →표시? →표시? →숨김?","기본 →숨김 →표시? →표시? →숨김?","기본 →숨김 →표시? →표시? →숨김?","기본 →숨김 →표시? →표시? →숨김?","기본 →숨김 →표시? →표시? →숨김?","기본 →숨김 →표시? →표시? →숨김?"
"Operation LT","META+코드연결","ITEM_ID","Material*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Operation LT","META+코드연결","LAST_UPDATE_DATE","Last Update Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Operation LT","META+코드연결","LAST_UPDATED_BY","Last Updated By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Operation LT","META+코드연결","LT_DAY","LT(Day)*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Operation LT","META+코드연결","LT_OPERATION","LT Operation","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Operation LT","META+코드연결","NICK_NAME","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Operation LT","META+코드연결","PLANT_SITE_ID","Plant Site Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Operation LT","META+코드연결","SCM_SITE_ID","Plant Site*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Operation LT","META+코드연결","SITE_ITEM_VALID_YN","Site Item Valid","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
```

### FILE grid_code.csv (23 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","CreateSpread","230","Operation LT","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Operation LT ¦ Operation LT ¦ 1 ¦ 1 ¦ 30","","","spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 1 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","CreateSpread","231","Operation LT","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?spdMain.ActiveSheetIndex}","","","spdMain.Name ¦ spdMain.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","CreateSpread","232","Operation LT","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","InitSpread","239","","SHEET","InitSheet","EXPR","","","","{?siMain.SheetName}","","","siMain.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","InitSpread","241","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} || {?GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex)} ¦ 1","siObj,iColumnHeaderRowCount","","siMain ¦ 1"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","InitSpread","246","","OVERRIDE","set:Visible","EXPR","","","INV_FLAG","{?false}","Visible","","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","EditButton","277","","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?fps.ActiveSheetIndex}","","","spdMain.Name ¦ fps.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","FindData","357","","OVERRIDE","set:Visible","EXPR","","","INV_FLAG","{?true}","Visible","if(CString.GetCheckedListValue(dtOperationLT, cboLTOperation.ControlValues) == ""PRE_INSP"")","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","SpdMain_CellClick","586","","OTHER","SetCellTypeCombo","EXPR","","","","{?e.Row} ¦ {?e.Column} ¦ {?new DataTable()}","iRow,iCol,dt","if(siMain.IsLock(siMain.SheetName) == false && siMain.GetText(e.Row, siMain.GetColumnIndex(CAppSetting.StringAction)) == ""I"") ⟫ if(e.Column == siMain.GetColumnIndex(""SCM_SITE_ID"")) ⟫ else!(string.IsNullOrEmpty(divisionId)) ⟫ if(pLTOperation == ""SLITTING"" || pLTOperation == ""PRE_INSP"")","e.Row ¦ e.Column ¦ dtPlantSiteByDivisionForIns"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","SpdMain_CellClick","605","","OTHER","SetCellTypeCombo","EXPR","","","","{?e.Row} ¦ {?e.Column} ¦ {?new DataTable()}","iRow,iCol,dt","if(siMain.IsLock(siMain.SheetName) == false && siMain.GetText(e.Row, siMain.GetColumnIndex(CAppSetting.StringAction)) == ""I"") ⟫ if(e.Column == siMain.GetColumnIndex(""SCM_SITE_ID"")) ⟫ else!(string.IsNullOrEmpty(divisionId)) ⟫ else!(pLTOperation == ""SLITTING"" || pLTOperation == ""PRE_INSP"") ⟫ if(pLTOperation == ""OSP_LT"")","e.Row ¦ e.Column ¦ dtPlantSiteByDivisionForIns"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","SpdMain_CellClick","623","","OTHER","SetCellTypeCombo","EXPR","","","","{?e.Row} ¦ {?e.Column} ¦ {?new DataTable()}","iRow,iCol,dt","if(siMain.IsLock(siMain.SheetName) == false && siMain.GetText(e.Row, siMain.GetColumnIndex(CAppSetting.StringAction)) == ""I"") ⟫ if(e.Column == siMain.GetColumnIndex(""SCM_SITE_ID"")) ⟫ else!(string.IsNullOrEmpty(divisionId)) ⟫ else!(pLTOperation == ""SLITTING"" || pLTOperation == ""PRE_INSP"") ⟫ else!(pLTOperation == ""OSP_LT"") ⟫ if(pLTOperation == ""CTP_LT"")","e.Row ¦ e.Column ¦ dtPlantSiteByDivisionForIns"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","SpdMain_CellClick","644","","OTHER","SetCellTypeCombo","EXPR","","","","{?e.Row} ¦ {?e.Column} ¦ {?new DataTable()}","iRow,iCol,dt","if(siMain.IsLock(siMain.SheetName) == false && siMain.GetText(e.Row, siMain.GetColumnIndex(CAppSetting.StringAction)) == ""I"") ⟫ if(e.Column == siMain.GetColumnIndex(""SCM_SITE_ID"")) ⟫ else!(string.IsNullOrEmpty(divisionId)) ⟫ else!(pLTOperation == ""SLITTING"" || pLTOperation == ""PRE_INSP"") ⟫ else!(pLTOperation == ""OSP_LT"") ⟫ else!(pLTOperation == ""CTP_LT"")","e.Row ¦ e.Column ¦ dtPlantSiteByDivisionForIns"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","SpdMain_CellClick","653","","OTHER","SetCellTypeCombo","EXPR","","","DIVISION_ID","{?e.Row} ¦ {?siMain.GetColumnIndex(DefColumns.DIVISION_ID)} ¦ {?new DataTable()}","iRow,iCol,dt","if(siMain.IsLock(siMain.SheetName) == false && siMain.GetText(e.Row, siMain.GetColumnIndex(CAppSetting.StringAction)) == ""I"") ⟫ else!(e.Column == siMain.GetColumnIndex(""SCM_SITE_ID"")) ⟫ if(e.Column == siMain.GetColumnIndex(DefColumns.DIVISION_ID))","e.Row ¦ siMain.GetColumnIndex(DefColumns.DIVISION_ID) ¦ dtMyDivisionIns"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","SpdMain_ClipboardPasted","785","","OTHER","SetCellTypeCombo","EXPR","","","SCM_SITE_ID","{?e.CellRange.Row} ¦ {?siMain.GetColumnIndex(DefColumns.SCM_SITE_ID)} ¦ {?new DataTable()}","iRow,iCol,dt","for(iRow < e.CellRange.Row + e.CellRange.RowCount) ⟫ for(iCol < e.CellRange.Column + e.CellRange.ColumnCount) ⟫ if(iCol == siMain.GetColumnIndex(DefColumns.DIVISION_ID)) ⟫ else!(rDivisionID != """")","iRow ¦ siMain.GetColumnIndex(DefColumns.SCM_SITE_ID) ¦ dtEmpty"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","ClbDivision_SelectedIndexChanged","856","","OVERRIDE","set:Visible","EXPR","","","INV_FLAG","{?true}","Visible","if(siMain.ActiveSheet != null) ⟫ if(CString.GetCheckedListValue(dtOperationLT, cboLTOperation.ControlValues) == ""PRE_INSP"")","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","ClbDivision_SelectedIndexChanged","860","","OVERRIDE","set:Visible","EXPR","","","INV_FLAG","{?false}","Visible","if(siMain.ActiveSheet != null) ⟫ else!(CString.GetCheckedListValue(dtOperationLT, cboLTOperation.ControlValues) == ""PRE_INSP"")","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","setScmSiteId","893","","OTHER","SetCellTypeCombo","EXPR","","","","{p:nRow} ¦ {p:nCol} ¦ {?new DataTable()}","iRow,iCol,dt","if(null != pdivision && """" != pdivision) ⟫ if(pltopration == ""SLITTING"" || pltopration == ""PRE_INSP"")","nRow ¦ nCol ¦ dtPlantSiteByDivisionForIns"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","setScmSiteId","913","","OTHER","SetCellTypeCombo","EXPR","","","","{p:nRow} ¦ {p:nCol} ¦ {?new DataTable()}","iRow,iCol,dt","if(null != pdivision && """" != pdivision) ⟫ else!(pltopration == ""SLITTING"" || pltopration == ""PRE_INSP"") ⟫ if(pltopration == ""OSP_LT"")","nRow ¦ nCol ¦ dtPlantSiteByDivisionForIns"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","setScmSiteId","931","","OTHER","SetCellTypeCombo","EXPR","","","","{p:nRow} ¦ {p:nCol} ¦ {?new DataTable()}","iRow,iCol,dt","if(null != pdivision && """" != pdivision) ⟫ else!(pltopration == ""SLITTING"" || pltopration == ""PRE_INSP"") ⟫ else!(pltopration == ""OSP_LT"")","nRow ¦ nCol ¦ dtPlantSiteByDivisionForIns"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","426","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","427","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","428","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs","SCP0037_OperationLT","InitializeComponent","429","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (43 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","DefineProperty","130","dr","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","DefineProperty","141","dataRow","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","DefineProperty","141","dr","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","DefineProperty","142","dataRow","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","DefineProperty","142","dr","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","DefineProperty","143","dataRow","OSP_YN","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","DefineProperty","143","dr","OSP_YN","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","DefineProperty","144","dataRow","OPERATION_GROUP","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","DefineProperty","144","dr","OPERATION_GROUP","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","DefineProperty","145","dataRow","DIVISION_ID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","DefineProperty","145","dr","DIVISION_ID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","DefineProperty","158","drRow","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","DefineProperty","158","dr","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","DefineProperty","159","drRow","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","DefineProperty","159","dr","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","SpdMain_CellClick","582","drRow","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","SpdMain_CellClick","582","dr","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","SpdMain_CellClick","583","drRow","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","SpdMain_CellClick","583","dr","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","SpdMain_CellClick","601","drRow","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","SpdMain_CellClick","601","dr","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","SpdMain_CellClick","602","drRow","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","SpdMain_CellClick","602","dr","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","SpdMain_CellClick","619","drRow","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","SpdMain_CellClick","619","dr","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","SpdMain_CellClick","620","drRow","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","SpdMain_CellClick","620","dr","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","SpdMain_CellClick","640","drRow","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","SpdMain_CellClick","640","dr","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","SpdMain_CellClick","641","drRow","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","SpdMain_CellClick","641","dr","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","setScmSiteId","889","drRow","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","setScmSiteId","889","dr","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","setScmSiteId","890","drRow","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","setScmSiteId","890","dr","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","setScmSiteId","909","drRow","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","setScmSiteId","909","dr","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","setScmSiteId","910","drRow","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","setScmSiteId","910","dr","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","setScmSiteId","927","drRow","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","setScmSiteId","927","dr","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","setScmSiteId","928","drRow","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs","SCP0037_OperationLT","setScmSiteId","928","dr","NAME","[]"
```

### FILE commented_calls.csv (0 rows)
```csv
"variant","file","line","kind","candidate","key","status"
```

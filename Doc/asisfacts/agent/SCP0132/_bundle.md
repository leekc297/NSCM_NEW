# SCP0132 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.
> ⚠ .sln 미등록 전용 프로젝트(current 로 취급 · files.csv sln_registered=N): 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.csproj

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.csproj | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\Properties\Resources.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.csproj | 64 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\Properties\Settings.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.csproj | 27 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.csproj | 1125 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.csproj | 872 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| button:FindButton | FindButton > FindData_Main | 464 | SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY | MATCH | SP SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY |
| button:SaveButton | SaveButton > SaveData > FindData_Main | 464 | SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY | MATCH | SP SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY |
| button:SaveButton | SaveButton > SaveData | 814 | SCP.SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY | MATCH | SP SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY |
| event:this.Load | Form_Load > InitControls | 171 | biz:CommonData.YesOrNo | BIZ_MATCH |  |
| unreached:(진입점 미연결) | <field:dtValidYn> | 50 | biz:CommonData.YesOrNo | BIZ_MATCH |  |
| unreached:(진입점 미연결) | GetSearchInfo | 217 | SCP.SCP0132_GET_SEARCH_INFO | MATCH | SP SCP0132_GET_SEARCH_INFO |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| biz:CommonData.YesOrNo | BIZ_MATCH | 2 |  |  |  |
| SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY | MATCH | 1 | SP SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY | EXEC:SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY, SELECT:SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY, REF:STRING_SPLIT |  |
| SCP.SCP0132_GET_SEARCH_INFO | MATCH | 1 | SP SCP0132_GET_SEARCH_INFO | EXEC:SCP0132_GET_SEARCH_INFO, SELECT:SCP_OPMZ_PLAN_GR_M, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY, SELECT:SCP_MST_FINAL_ITEM |  |
| SCP.SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY | MATCH | 1 | SP SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY | EXEC:SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY, INSERT:SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY, UPDATE:SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY, DELETE:SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY, INSERT:SCM_SYS_LOG_BATCH |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| SpdMain_ClipboardPasted | dtPlanGroup.Select().Where(c => c["NAME"].ToString() == siMain.ActiveSheet.Cells[iRow, iCol].Text).FirstOrDefault() | CODE |
| SpdMain_ClipboardPasted | c | NAME |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| DataBind | InitControls:171 | UsrComboBox.DataBind | CODE, NAME |
| GetCheckedListValue | RefreshPlanGroupByDivision:267, RefreshSiteByDivision:274, RefreshStageByDivision:294, RefreshStageByModelGroup:302, RefreshItemByDivision:310, FindData_Main:440, FindData_Main:441, FindData_Main:442 | CString.GetCheckedListValue | CODE |
| SetSheetHeaderColumnSCP | InitSpread:344 | SpreadInfo.SetSheetHeaderColumnSCP | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |
| SaveData | SaveButton:415 | PersonalSettingPopup.SaveData | DefaultGroupID, Default_GroupID, Language, TimeZone, USER_ID |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this | Load | Form_Load | .ctor:141 |
| this.spdMain | TopChange | SpdMain_TopChange | InitEvent:350 |
| this.spdMain | CellClick | spdMain_CellClick | InitEvent:351 |
| this.spdMain | CellDoubleClick | SpdMain_CellDoubleClick | InitEvent:352 |
| this.spdMain | ClipboardPasted | SpdMain_ClipboardPasted | InitEvent:353 |
| this.spdMain | EditChange | SpdMain_EditChange | InitEvent:354 |
| this.spdMain | KeyDown | SpdMain_KeyDown | InitEvent:355 |
| this.btnItemId | Click | btnItemId_Click | InitEvent:356 |
| cboDivision | SelectedIndexChanged | ClbDivision_SelectedIndexChanged | InitEvent:358 |

## 6. 컨트롤 (32개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 10 | lblCombo1, lblItemId, lblItemIdButton, lblPeriod, lblModelGroup, lblValid, lblStage, lblPlanGroup, lblFromSite, lblToSite |
| EmptySpaceItem | 5 | emptySpaceItem1, emptySpaceItem6, emptySpaceItem2, emptySpaceItem3, emptySpaceItem4 |
| UsrCheckedList | 3 | clbPlanGroup, clbFromSite, clbToSite |
| UsrLayoutControl | 2 | usrLayoutControl1, usrLayoutControl2 |
| LayoutControlGroup | 2 | layoutControlGroup1, layoutControlGroup2 |
| UsrCheckedList2 | 2 | clbModelGroup, clbStage |
| UsrConditionPanel | 1 | pnlCondition |
| UsrCombo | 1 | cboDivision |
| UsrMultiLineEditor | 1 | txtItemId |
| UsrButton | 1 | btnItemId |
| UsrComboBox | 1 | cboValid |
| UsrDateRangePicker3 | 1 | dCalendar |
| FpSpread | 1 | spdMain |
| SheetView | 1 | spdMain_Sheet1 |

## 7. 확인 필요 (0건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 27 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 23 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.TB_FX_Favorite | 1 | dbmeta_dbo_TB_FX_Favorite.csv |
| dbo.TB_FX_GroupMenuAuth | 3 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| dbo.TB_FX_MenuItemInfo | 1 | dbmeta_dbo_TB_FX_MenuItemInfo.csv |
| dbo.TB_FX_ProgramInfo | 1 | dbmeta_dbo_TB_FX_ProgramInfo.csv |

## 9. 주석/비활성 처리된 호출 (0건, 활성 집계 제외)
| 줄 | 값 | 상태 |
|---:|---|---|

## 10. Division별 Grid 정의 (메타 규칙 전개, 상세 grid_rule.csv)
규칙: DIVISION_ID 빈값=전체 / VISIBLE_FLAG·VALID_YN='Y' / USER_SELECTABLE_FLAG='N'=필수 / DEFAULT_FLAG='Y'=기본 / 그 외=선택. 셀 값은 `필수+기본/선택` 컬럼 수.

| 테이블 | 프로그램 | 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCM_MST_SHEET_COLUMNS | SCP0132 | CONSTRAINT OF SHIPMENT QTY | 23/0 | 23/0 | 23/0 | 23/0 | 23/0 | 23/0 | 23/0 | 23/0 | 23/0 | 23/0 | 23/0 | 23/0 | 23/0 | 23/0 |

실제 SP 실행 결과와 매칭되는 시트가 없습니다 (grid 단계 미실행 또는 시트명 불일치).

## 11. 코드로 정의된 Grid — 구성 방식: **META(프레임워크) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: Constraint Of Shipment Qty
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumnSCP@InitSpread:344

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| InitializeComponent |  | 604 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 605 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 606 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 607 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| CONSTRAINT OF SHIPMENT QTY | META+코드연결 | 23 | 23 | 23 | 23 | 23 | 23 | 23 | 23 | 23 | 23 | 23 | 23 | 23 | 23 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (5 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.cs","SCP0132_ConstraintOfShipmentQty","<field:dtValidYn>","50","derived","biz","CommonData.YesOrNo","biz:CommonData.YesOrNo","BIZ_MATCH","","","Data.Common[case Type.YesOrNo:Type.YesOrNo] > Data.CallBizData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.cs","SCP0132_ConstraintOfShipmentQty","InitControls","171","derived","biz","CommonData.YesOrNo","biz:CommonData.YesOrNo","BIZ_MATCH","","","UsrComboBox.DataBind[case Type.YesOrNo:Type.YesOrNo] > Data.Common[case param:Type.YesOrNo] > Data.CallBizData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.cs","SCP0132_ConstraintOfShipmentQty","GetSearchInfo","217","ctor","fox","SCP.SCP0132_GET_SEARCH_INFO","SCP.SCP0132_GET_SEARCH_INFO","MATCH","SP SCP0132_GET_SEARCH_INFO","EXEC:SCP0132_GET_SEARCH_INFO, SELECT:SCP_OPMZ_PLAN_GR_M, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY, SELECT:SCP_MST_FINAL_ITEM","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.cs","SCP0132_ConstraintOfShipmentQty","FindData_Main","464","ctor","fox","SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY","SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY","MATCH","SP SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY","EXEC:SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY, SELECT:SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY, REF:STRING_SPLIT","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.cs","SCP0132_ConstraintOfShipmentQty","SaveData","814","ctor","fox","SCP.SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY","SCP.SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY","MATCH","SP SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY","EXEC:SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY, INSERT:SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY, UPDATE:SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY, DELETE:SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY, INSERT:SCM_SYS_LOG_BATCH","",""
```

### FILE flow.csv (6 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.cs","SCP0132_ConstraintOfShipmentQty","event","this.Load","Form_Load > InitControls","InitControls","171","biz:CommonData.YesOrNo","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.cs","SCP0132_ConstraintOfShipmentQty","button","FindButton","FindButton > FindData_Main","FindData_Main","464","SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY","MATCH","SP SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY","EXEC:SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY, SELECT:SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY, REF:STRING_SPLIT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.cs","SCP0132_ConstraintOfShipmentQty","button","SaveButton","SaveButton > SaveData","SaveData","814","SCP.SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY","MATCH","SP SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY","EXEC:SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY, INSERT:SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY, UPDATE:SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY, DELETE:SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.cs","SCP0132_ConstraintOfShipmentQty","button","SaveButton","SaveButton > SaveData > FindData_Main","FindData_Main","464","SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY","MATCH","SP SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY","EXEC:SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY, SELECT:SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY, REF:STRING_SPLIT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.cs","SCP0132_ConstraintOfShipmentQty","unreached","(진입점 미연결)","GetSearchInfo","GetSearchInfo","217","SCP.SCP0132_GET_SEARCH_INFO","MATCH","SP SCP0132_GET_SEARCH_INFO","EXEC:SCP0132_GET_SEARCH_INFO, SELECT:SCP_OPMZ_PLAN_GR_M, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY, SELECT:SCP_MST_FINAL_ITEM"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.cs","SCP0132_ConstraintOfShipmentQty","unreached","(진입점 미연결)","<field:dtValidYn>","<field:dtValidYn>","50","biz:CommonData.YesOrNo","BIZ_MATCH","",""
```

### FILE events.csv (9 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.cs","SCP0132_ConstraintOfShipmentQty",".ctor","141","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.cs","SCP0132_ConstraintOfShipmentQty","InitEvent","350","this.spdMain","TopChange","SpdMain_TopChange","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.cs","SCP0132_ConstraintOfShipmentQty","InitEvent","351","this.spdMain","CellClick","spdMain_CellClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.cs","SCP0132_ConstraintOfShipmentQty","InitEvent","352","this.spdMain","CellDoubleClick","SpdMain_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.cs","SCP0132_ConstraintOfShipmentQty","InitEvent","353","this.spdMain","ClipboardPasted","SpdMain_ClipboardPasted","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.cs","SCP0132_ConstraintOfShipmentQty","InitEvent","354","this.spdMain","EditChange","SpdMain_EditChange","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.cs","SCP0132_ConstraintOfShipmentQty","InitEvent","355","this.spdMain","KeyDown","SpdMain_KeyDown","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.cs","SCP0132_ConstraintOfShipmentQty","InitEvent","356","this.btnItemId","Click","btnItemId_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.cs","SCP0132_ConstraintOfShipmentQty","InitEvent","358","cboDivision","SelectedIndexChanged","ClbDivision_SelectedIndexChanged","+="
```

### FILE controls.csv (32 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","usrLayoutControl1","GSCM.Windows.Forms.Controls.UsrLayoutControl","","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","layoutControlGroup1","DevExpress.XtraLayout.LayoutControlGroup","","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","pnlCondition","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","pnlCondition","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","cboDivision","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","txtItemId","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","btnItemId","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","cboValid","GSCM.Windows.Forms.Controls.UsrComboBox","usrLayoutControl2","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","dCalendar","GSCM.Windows.Forms.Controls.UsrDateRangePicker3","usrLayoutControl2","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","clbModelGroup","GSCM.Windows.Forms.Controls.UsrCheckedList2","usrLayoutControl2","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","clbStage","GSCM.Windows.Forms.Controls.UsrCheckedList2","usrLayoutControl2","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","lblCombo1","DevExpress.XtraLayout.LayoutControlItem","","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","emptySpaceItem6","DevExpress.XtraLayout.EmptySpaceItem","","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","lblItemId","DevExpress.XtraLayout.LayoutControlItem","","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","lblItemIdButton","DevExpress.XtraLayout.LayoutControlItem","","49"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","emptySpaceItem2","DevExpress.XtraLayout.EmptySpaceItem","","50"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","emptySpaceItem3","DevExpress.XtraLayout.EmptySpaceItem","","51"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","emptySpaceItem4","DevExpress.XtraLayout.EmptySpaceItem","","52"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","lblPeriod","DevExpress.XtraLayout.LayoutControlItem","","53"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","lblModelGroup","DevExpress.XtraLayout.LayoutControlItem","","54"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","lblValid","DevExpress.XtraLayout.LayoutControlItem","","55"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","lblStage","DevExpress.XtraLayout.LayoutControlItem","","56"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","spdMain","FarPoint.Win.Spread.FpSpread","this","57"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","58"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","clbPlanGroup","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","59"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","lblPlanGroup","DevExpress.XtraLayout.LayoutControlItem","","60"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","clbFromSite","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","61"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","lblFromSite","DevExpress.XtraLayout.LayoutControlItem","","62"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","clbToSite","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","63"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","lblToSite","DevExpress.XtraLayout.LayoutControlItem","","64"
```

### FILE props.csv (62 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","97","usrLayoutControl1","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","101","usrLayoutControl1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","110","layoutControlGroup1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","115","pnlCondition","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","118","pnlCondition","Size","new System.Drawing.Size(1377, 75)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","120","pnlCondition","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","135","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","139","usrLayoutControl2","Size","new System.Drawing.Size(1377, 75)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","141","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","173","cboDivision","Size","new System.Drawing.Size(189, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","207","txtItemId","Size","new System.Drawing.Size(210, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","240","btnItemId","Size","new System.Drawing.Size(35, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","254","cboValid","Size","new System.Drawing.Size(167, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","296","dCalendar","Size","new System.Drawing.Size(210, 22)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","341","clbModelGroup","Size","new System.Drawing.Size(174, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","383","clbStage","Size","new System.Drawing.Size(168, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","413","layoutControlGroup2","Size","new System.Drawing.Size(1377, 78)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","421","emptySpaceItem1","Size","new System.Drawing.Size(58, 58)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","426","lblCombo1","Control","this.cboDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","432","lblCombo1","Size","new System.Drawing.Size(250, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","434","lblCombo1","Text","""Division*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","448","emptySpaceItem6","Size","new System.Drawing.Size(10, 58)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","454","lblItemId","Control","this.txtItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","460","lblItemId","Size","new System.Drawing.Size(260, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","462","lblItemId","Text","""Model"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","469","lblItemIdButton","Control","this.btnItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","475","lblItemIdButton","Size","new System.Drawing.Size(39, 58)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","477","lblItemIdButton","Text","""layoutControlItem1"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","489","emptySpaceItem2","Size","new System.Drawing.Size(10, 58)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","491","emptySpaceItem2","Text","""emptySpaceItem6"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","502","emptySpaceItem3","Size","new System.Drawing.Size(10, 58)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","504","emptySpaceItem3","Text","""emptySpaceItem2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","515","emptySpaceItem4","Size","new System.Drawing.Size(10, 58)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","517","emptySpaceItem4","Text","""emptySpaceItem2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","522","lblPeriod","Control","this.dCalendar"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","528","lblPeriod","Size","new System.Drawing.Size(260, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","530","lblPeriod","Text","""Period*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","537","lblModelGroup","Control","this.clbModelGroup"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","543","lblModelGroup","Size","new System.Drawing.Size(250, 58)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","545","lblModelGroup","Text","""Model Group"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","550","lblValid","Control","this.cboValid"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","557","lblValid","Size","new System.Drawing.Size(210, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","559","lblValid","Text","""Valid"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","566","lblStage","Control","this.clbStage"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","572","lblStage","Size","new System.Drawing.Size(210, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","574","lblStage","Text","""Stage"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","582","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","587","spdMain","Size","new System.Drawing.Size(1377, 499)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","662","clbPlanGroup","Size","new System.Drawing.Size(181, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","671","lblPlanGroup","Control","this.clbPlanGroup"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","677","lblPlanGroup","Size","new System.Drawing.Size(250, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","679","lblPlanGroup","Text","""Plan Group"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","716","clbFromSite","Size","new System.Drawing.Size(187, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","725","lblFromSite","Control","this.clbFromSite"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","731","lblFromSite","Size","new System.Drawing.Size(250, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","733","lblFromSite","Text","""From Site"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","770","clbToSite","Size","new System.Drawing.Size(187, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","779","lblToSite","Control","this.clbToSite"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","785","lblToSite","Size","new System.Drawing.Size(250, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","787","lblToSite","Text","""To Site"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","801","this","Text","""SCP0132_ConstraintOfShipmentQty"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.cs","SCP0132_ConstraintOfShipmentQty","btnItemId_Click","1048","txtItemId","Text","itemId"
```

### FILE grid_effective.csv (23 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"CONSTRAINT OF SHIPMENT QTY","META+코드연결","CREATED_BY","Created By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CONSTRAINT OF SHIPMENT QTY","META+코드연결","CREATION_DATE","Creation Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CONSTRAINT OF SHIPMENT QTY","META+코드연결","DIVISION_ID","Division*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CONSTRAINT OF SHIPMENT QTY","META+코드연결","FROM_STE_ID","From Site*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CONSTRAINT OF SHIPMENT QTY","META+코드연결","FROM_YYYYMMDD","Valid From*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CONSTRAINT OF SHIPMENT QTY","META+코드연결","ITEM_ID","Item*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CONSTRAINT OF SHIPMENT QTY","META+코드연결","LAST_UPDATE_DATE","Last Update Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CONSTRAINT OF SHIPMENT QTY","META+코드연결","LAST_UPDATED_BY","Last Updated By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CONSTRAINT OF SHIPMENT QTY","META+코드연결","MDL_GR_NM","Item Group*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CONSTRAINT OF SHIPMENT QTY","META+코드연결","OPMZ_PLAN_GR_ID","Plan Group*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CONSTRAINT OF SHIPMENT QTY","META+코드연결","PRE_KEY_VALUES","PRE_KEY_VALUES","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CONSTRAINT OF SHIPMENT QTY","META+코드연결","SAT_SIPM_MAX_QTY","Max Qty(SAT)","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CONSTRAINT OF SHIPMENT QTY","META+코드연결","SAT_SIPM_MIN_QTY","Min Qty(SAT)","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CONSTRAINT OF SHIPMENT QTY","META+코드연결","SIPM_MAX_QTY","Max Qty*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CONSTRAINT OF SHIPMENT QTY","META+코드연결","SIPM_MIN_QYT","Min Qty*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CONSTRAINT OF SHIPMENT QTY","META+코드연결","STAGE","Stage*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CONSTRAINT OF SHIPMENT QTY","META+코드연결","SUN_SIPM_MAX_QTY","Max Qty(SUN)","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CONSTRAINT OF SHIPMENT QTY","META+코드연결","SUN_SIPM_MIN_QTY","Min Qty(SUN)","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CONSTRAINT OF SHIPMENT QTY","META+코드연결","TO_STE_ID","To Site*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CONSTRAINT OF SHIPMENT QTY","META+코드연결","TO_YYYYMMDD","Valid To*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CONSTRAINT OF SHIPMENT QTY","META+코드연결","VAL_TP_CD","Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CONSTRAINT OF SHIPMENT QTY","META+코드연결","VALID_YN","Valid*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CONSTRAINT OF SHIPMENT QTY","META+코드연결","VALUE_DESCRIPTION","Description","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
```

### FILE grid_code.csv (11 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.cs","SCP0132_ConstraintOfShipmentQty","CreateSpread","317","Constraint Of Shipment Qty","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Constraint Of Shipment Qty ¦ Constraint Of Shipment Qty ¦ 1 ¦ 1 ¦ 35","","","spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 1 ¦ 1 ¦ 35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.cs","SCP0132_ConstraintOfShipmentQty","CreateSpread","318","Constraint Of Shipment Qty","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?spdMain.ActiveSheetIndex}","","","spdMain.Name ¦ spdMain.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.cs","SCP0132_ConstraintOfShipmentQty","CreateSpread","319","Constraint Of Shipment Qty","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.cs","SCP0132_ConstraintOfShipmentQty","InitSpread","330","Constraint Of Shipment Qty","SHEET","InitSheet","HARDCODED","","","","Constraint Of Shipment Qty","","","SpdSheet.shtMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.cs","SCP0132_ConstraintOfShipmentQty","InitSpread","344","Constraint Of Shipment Qty","META_BUILD","SetSheetHeaderColumnSCP","EXPR","","","","{?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} ¦ 1 ¦ {?false} ¦ ","siObj,iColumnHeaderRowCount,chkAll,datePreColumnName","","siMain ¦ 1 ¦ false ¦ """""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.cs","SCP0132_ConstraintOfShipmentQty","EditButton","404","","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?spdMain.ActiveSheetIndex}","","if(spdMain != null)","spdMain.Name ¦ spdMain.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.cs","SCP0132_ConstraintOfShipmentQty","FindData_Main","438","Constraint Of Shipment Qty","SHEET","ChangeSheet","HARDCODED","","","","Constraint Of Shipment Qty","","","SpdSheet.shtMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","604","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","605","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","606","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.Designer.cs","SCP0132_ConstraintOfShipmentQty","InitializeComponent","607","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (2 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.cs","SCP0132_ConstraintOfShipmentQty","SpdMain_ClipboardPasted","1112","dtPlanGroup.Select().Where(c => c[""NAME""].ToString() == siMain.ActiveSheet.Cells[iRow, iCol].Text).FirstOrDefault()","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0132_ConstraintOfShipmentQty\SCP0132_ConstraintOfShipmentQty.cs","SCP0132_ConstraintOfShipmentQty","SpdMain_ClipboardPasted","1112","c","NAME","[]"
```

### FILE commented_calls.csv (0 rows)
```csv
"variant","file","line","kind","candidate","key","status"
```

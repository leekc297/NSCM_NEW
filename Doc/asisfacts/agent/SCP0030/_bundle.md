# SCP0030 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.csproj | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.csproj | 1931 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.csproj | 793 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| button:FindButton | FindButton > FindData_Main | 674 | SCP.SCP0030_GET_BOD_ITEM | MATCH | SP SCP0030_GET_BOD_ITEM |
| button:FindButton | FindButton > FindData_Sub | 771 | SCP.SCP0030_GET_BOD_EXCLUDED_ITEM | MATCH | SP SCP0030_GET_BOD_EXCLUDED_ITEM |
| button:SaveButton | SaveButton > SaveData_Main > FindData_Main | 674 | SCP.SCP0030_GET_BOD_ITEM | MATCH | SP SCP0030_GET_BOD_ITEM |
| button:SaveButton | SaveButton > SaveData_Sub > FindData_Sub | 771 | SCP.SCP0030_GET_BOD_EXCLUDED_ITEM | MATCH | SP SCP0030_GET_BOD_EXCLUDED_ITEM |
| button:SaveButton | SaveButton > SaveData_Main | 987 | SCP.SCP0030_SAVE_BOD_ITEM | MATCH | SP SCP0030_SAVE_BOD_ITEM |
| button:SaveButton | SaveButton > SaveData_Sub | 1168 | SCP.SCP0030_SAVE_BOD_EXCLUDED_ITEM | MATCH | SP SCP0030_SAVE_BOD_EXCLUDED_ITEM |
| unreached:(진입점 미연결) | <field:dtIncoterms> | 55 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| unreached:(진입점 미연결) | <field:dtTransMode> | 56 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| unreached:(진입점 미연결) | <field:dtValidYN> | 57 | biz:CommonData.YesOrNo | BIZ_MATCH |  |
| unreached:(진입점 미연결) | GetSearchInfo | 836 | SCP.SCP0130_GET_SEARCH_INFO | MATCH | SP SCP0130_GET_SEARCH_INFO |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH | 2 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER, UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |
| biz:CommonData.YesOrNo | BIZ_MATCH | 1 |  |  |  |
| SCP.SCP0030_GET_BOD_EXCLUDED_ITEM | MATCH | 1 | SP SCP0030_GET_BOD_EXCLUDED_ITEM | EXEC:SCP0030_GET_BOD_EXCLUDED_ITEM, SELECT:SCP_MST_BOD_ITEM, SELECT:SCP_MST_BOD, SELECT:SCM_MST_SITE, SELECT:SCP_MST_DISTRIBUTION_ROUTE, SELECT:SCP_OPMZ_BOD_EXCLUDED_ITEM, SELECT:SCP_MST_FINAL_ITEM, REF:STRING_SPLIT |  |
| SCP.SCP0030_GET_BOD_ITEM | MATCH | 1 | SP SCP0030_GET_BOD_ITEM | EXEC:SCP0030_GET_BOD_ITEM, REF:STRING_SPLIT, DYNAMIC@SCP0030_GET_BOD_ITEM |  |
| SCP.SCP0030_SAVE_BOD_EXCLUDED_ITEM | MATCH | 1 | SP SCP0030_SAVE_BOD_EXCLUDED_ITEM | EXEC:SCP0030_SAVE_BOD_EXCLUDED_ITEM, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_OPMZ_BOD_EXCLUDED_ITEM, INSERT:SCP_OPMZ_BOD_EXCLUDED_ITEM, UPDATE:SCP_OPMZ_BOD_EXCLUDED_ITEM, DELETE:SCP_OPMZ_BOD_EXCLUDED_ITEM, INSERT:SCM_SYS_LOG_BATCH |  |
| SCP.SCP0030_SAVE_BOD_ITEM | MATCH | 1 | SP SCP0030_SAVE_BOD_ITEM | EXEC:SCP0030_SAVE_BOD_ITEM, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, EXEC:PR_SCP_MST_BOD_ITEM_HIST, MERGE:SCP_MST_BOD_ITEM, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCP_MST_BOD_ITEM_H |  |
| SCP.SCP0130_GET_SEARCH_INFO | MATCH | 1 | SP SCP0130_GET_SEARCH_INFO | EXEC:SCP0130_GET_SEARCH_INFO, SELECT:SCP_OPMZ_PLAN_GR_M, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCP_OPMZ_VIRTUAL_BOM, SELECT:SCP_MST_FINAL_ITEM |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| SpdMain_CellDoubleClick | dtItem.Rows[0] | OPERATION_GROUP |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| GetCheckedListValue | getDivision:246, Insert_Row:582, FindData_Main:645, FindData_Main:646, FindData_Main:647, FindData_Main:648, FindData_Main:649, FindData_Main:652 | CString.GetCheckedListValue | CODE |
| SetSheetHeaderColumn | InitSpread:384, InitSpread:399 | SpreadInfo.SetSheetHeaderColumn | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this | Load | Form_Load | .ctor:159 |
| clbDivision | SelectedIndexChanged | cboDivision_SelectedIndexChanged | InitEvent:178 |
| spdMain | TopChange | SpdMain_TopChange | InitEvent:180 |
| spdMain | CellClick | SpdMain_CellClick | InitEvent:181 |
| btnItemId | Click | btnItemId_Click | InitEvent:182 |
| dsdm | Changed | spdMain_Change | InitEvent:185 |
| this.spdMain | ActiveSheetChanged | SpdMain_ActiveSheetChanged | InitEvent:188 |
| this.spdMain | ActiveSheetChanging | spdSub_ActiveSheetChanging | InitEvent:189 |
| dsdmExcept | Changed | spdMain_Change | InitEvent:192 |
| this.spdMain | SheetTabClick | spdMain_SheetTabClick | InitEvent:193 |
| this.spdMain | CellDoubleClick | SpdMain_CellDoubleClick | InitEvent:195 |

## 6. 컨트롤 (30개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 10 | layoutControlItem7, layoutControlItem2, layoutControlItem6, layoutControlItem8, layoutControlItem1, layoutControlItem5, layoutControlItem13, layoutControlItem3, layoutControlItem4, lCI_Plan_group |
| UsrCheckedList | 6 | clbIncoterms, clbToSite, clbFromSite, clbTransMode, clbDivision, clbPlanGroup |
| UsrLayoutControl | 2 | usrLayoutControl1, usrLayoutControl2 |
| LayoutControlGroup | 2 | layoutControlGroup1, layoutControlGroup2 |
| EmptySpaceItem | 2 | emptySpaceItem1, emptySpaceItem3 |
| UsrConditionPanel | 1 | usrConditionPanel1 |
| UsrCombo | 1 | cboValidYN |
| UsrMultiLineEditor | 1 | txtItemId |
| UsrButton | 1 | btnItemId |
| TextBox | 1 | txtNickName |
| FpSpread | 1 | spdMain |
| SheetView | 1 | spdMain_Sheet1 |
| ImageList | 1 | imageList1 |

## 7. 확인 필요 (0건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 129 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 51 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.TB_FX_Favorite | 15 | dbmeta_dbo_TB_FX_Favorite.csv |
| dbo.TB_FX_GroupMenuAuth | 12 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| dbo.TB_FX_MenuItemInfo | 1 | dbmeta_dbo_TB_FX_MenuItemInfo.csv |
| dbo.TB_FX_ProgramInfo | 1 | dbmeta_dbo_TB_FX_ProgramInfo.csv |
| dbo.TB_FX_SearchCondition | 72 | dbmeta_dbo_TB_FX_SearchCondition.csv |

## 9. 주석/비활성 처리된 호출 (0건, 활성 집계 제외)
| 줄 | 값 | 상태 |
|---:|---|---|

## 10. Division별 Grid 정의 (메타 규칙 전개, 상세 grid_rule.csv)
규칙: DIVISION_ID 빈값=전체 / VISIBLE_FLAG·VALID_YN='Y' / USER_SELECTABLE_FLAG='N'=필수 / DEFAULT_FLAG='Y'=기본 / 그 외=선택. 셀 값은 `필수+기본/선택` 컬럼 수.

| 테이블 | 프로그램 | 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCM_MST_SHEET_COLUMNS | SCP0030 | BOD ITEM | 32/0 | 32/0 | 32/0 | 32/0 | 32/0 | 32/0 | 32/0 | 32/0 | 32/0 | 32/0 | 32/0 | 32/0 | 32/0 | 32/0 |
| SCM_MST_SHEET_COLUMNS | SCP0030 | Excluded Item | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 |

실제 SP 실행 결과와 매칭되는 시트가 없습니다 (grid 단계 미실행 또는 시트명 불일치).

## 11. 코드로 정의된 Grid — 구성 방식: **META(프레임워크) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: BOD ITEM, Excluded Item
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumn@InitSpread:384, SetSheetHeaderColumn@InitSpread:399

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| InitializeComponent |  | 633 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 634 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 635 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 636 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| BOD ITEM | META+코드연결 | 32 | 32 | 32 | 32 | 32 | 32 | 32 | 32 | 32 | 32 | 32 | 32 | 32 | 32 |
| Excluded Item | META+코드연결 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (8 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","<field:dtIncoterms>","55","derived","biz","CommonData.CommonDataList [code=LookupCommon]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.LookupCommon:Type.LookupCommon] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","<field:dtTransMode>","56","derived","biz","CommonData.CommonDataList [code=LookupCommon]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.LookupCommon:Type.LookupCommon] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","<field:dtValidYN>","57","derived","biz","CommonData.YesOrNo","biz:CommonData.YesOrNo","BIZ_MATCH","","","Data.Common[case Type.YesOrNo:Type.YesOrNo] > Data.CallBizData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","FindData_Main","674","ctor","fox","SCP.SCP0030_GET_BOD_ITEM","SCP.SCP0030_GET_BOD_ITEM","MATCH","SP SCP0030_GET_BOD_ITEM","EXEC:SCP0030_GET_BOD_ITEM, REF:STRING_SPLIT, DYNAMIC@SCP0030_GET_BOD_ITEM","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","FindData_Sub","771","ctor","fox","SCP.SCP0030_GET_BOD_EXCLUDED_ITEM","SCP.SCP0030_GET_BOD_EXCLUDED_ITEM","MATCH","SP SCP0030_GET_BOD_EXCLUDED_ITEM","EXEC:SCP0030_GET_BOD_EXCLUDED_ITEM, SELECT:SCP_MST_BOD_ITEM, SELECT:SCP_MST_BOD, SELECT:SCM_MST_SITE, SELECT:SCP_MST_DISTRIBUTION_ROUTE, SELECT:SCP_OPMZ_BOD_EXCLUDED_ITEM, SELECT:SCP_MST_FINAL_ITEM, REF:STRING_SPLIT","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","GetSearchInfo","836","ctor","fox","SCP.SCP0130_GET_SEARCH_INFO","SCP.SCP0130_GET_SEARCH_INFO","MATCH","SP SCP0130_GET_SEARCH_INFO","EXEC:SCP0130_GET_SEARCH_INFO, SELECT:SCP_OPMZ_PLAN_GR_M, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCP_OPMZ_VIRTUAL_BOM, SELECT:SCP_MST_FINAL_ITEM","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","SaveData_Main","987","ctor","fox","SCP.SCP0030_SAVE_BOD_ITEM","SCP.SCP0030_SAVE_BOD_ITEM","MATCH","SP SCP0030_SAVE_BOD_ITEM","EXEC:SCP0030_SAVE_BOD_ITEM, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, EXEC:PR_SCP_MST_BOD_ITEM_HIST, MERGE:SCP_MST_BOD_ITEM, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCP_MST_BOD_ITEM_H","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","SaveData_Sub","1168","ctor","fox","SCP.SCP0030_SAVE_BOD_EXCLUDED_ITEM","SCP.SCP0030_SAVE_BOD_EXCLUDED_ITEM","MATCH","SP SCP0030_SAVE_BOD_EXCLUDED_ITEM","EXEC:SCP0030_SAVE_BOD_EXCLUDED_ITEM, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_OPMZ_BOD_EXCLUDED_ITEM, INSERT:SCP_OPMZ_BOD_EXCLUDED_ITEM, UPDATE:SCP_OPMZ_BOD_EXCLUDED_ITEM, DELETE:SCP_OPMZ_BOD_EXCLUDED_ITEM, INSERT:SCM_SYS_LOG_BATCH","",""
```

### FILE flow.csv (10 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","button","FindButton","FindButton > FindData_Sub","FindData_Sub","771","SCP.SCP0030_GET_BOD_EXCLUDED_ITEM","MATCH","SP SCP0030_GET_BOD_EXCLUDED_ITEM","EXEC:SCP0030_GET_BOD_EXCLUDED_ITEM, SELECT:SCP_MST_BOD_ITEM, SELECT:SCP_MST_BOD, SELECT:SCM_MST_SITE, SELECT:SCP_MST_DISTRIBUTION_ROUTE, SELECT:SCP_OPMZ_BOD_EXCLUDED_ITEM, SELECT:SCP_MST_FINAL_ITEM, REF:STRING_SPLIT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","button","FindButton","FindButton > FindData_Main","FindData_Main","674","SCP.SCP0030_GET_BOD_ITEM","MATCH","SP SCP0030_GET_BOD_ITEM","EXEC:SCP0030_GET_BOD_ITEM, REF:STRING_SPLIT, DYNAMIC@SCP0030_GET_BOD_ITEM"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","button","SaveButton","SaveButton > SaveData_Sub","SaveData_Sub","1168","SCP.SCP0030_SAVE_BOD_EXCLUDED_ITEM","MATCH","SP SCP0030_SAVE_BOD_EXCLUDED_ITEM","EXEC:SCP0030_SAVE_BOD_EXCLUDED_ITEM, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_OPMZ_BOD_EXCLUDED_ITEM, INSERT:SCP_OPMZ_BOD_EXCLUDED_ITEM, UPDATE:SCP_OPMZ_BOD_EXCLUDED_ITEM, DELETE:SCP_OPMZ_BOD_EXCLUDED_ITEM, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","button","SaveButton","SaveButton > SaveData_Sub > FindData_Sub","FindData_Sub","771","SCP.SCP0030_GET_BOD_EXCLUDED_ITEM","MATCH","SP SCP0030_GET_BOD_EXCLUDED_ITEM","EXEC:SCP0030_GET_BOD_EXCLUDED_ITEM, SELECT:SCP_MST_BOD_ITEM, SELECT:SCP_MST_BOD, SELECT:SCM_MST_SITE, SELECT:SCP_MST_DISTRIBUTION_ROUTE, SELECT:SCP_OPMZ_BOD_EXCLUDED_ITEM, SELECT:SCP_MST_FINAL_ITEM, REF:STRING_SPLIT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","button","SaveButton","SaveButton > SaveData_Main","SaveData_Main","987","SCP.SCP0030_SAVE_BOD_ITEM","MATCH","SP SCP0030_SAVE_BOD_ITEM","EXEC:SCP0030_SAVE_BOD_ITEM, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, EXEC:PR_SCP_MST_BOD_ITEM_HIST, MERGE:SCP_MST_BOD_ITEM, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCP_MST_BOD_ITEM_H"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","button","SaveButton","SaveButton > SaveData_Main > FindData_Main","FindData_Main","674","SCP.SCP0030_GET_BOD_ITEM","MATCH","SP SCP0030_GET_BOD_ITEM","EXEC:SCP0030_GET_BOD_ITEM, REF:STRING_SPLIT, DYNAMIC@SCP0030_GET_BOD_ITEM"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","unreached","(진입점 미연결)","GetSearchInfo","GetSearchInfo","836","SCP.SCP0130_GET_SEARCH_INFO","MATCH","SP SCP0130_GET_SEARCH_INFO","EXEC:SCP0130_GET_SEARCH_INFO, SELECT:SCP_OPMZ_PLAN_GR_M, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCP_OPMZ_VIRTUAL_BOM, SELECT:SCP_MST_FINAL_ITEM"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","unreached","(진입점 미연결)","<field:dtValidYN>","<field:dtValidYN>","57","biz:CommonData.YesOrNo","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","unreached","(진입점 미연결)","<field:dtIncoterms>","<field:dtIncoterms>","55","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","unreached","(진입점 미연결)","<field:dtTransMode>","<field:dtTransMode>","56","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
```

### FILE events.csv (11 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM",".ctor","159","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","InitEvent","178","clbDivision","SelectedIndexChanged","cboDivision_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","InitEvent","180","spdMain","TopChange","SpdMain_TopChange","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","InitEvent","181","spdMain","CellClick","SpdMain_CellClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","InitEvent","182","btnItemId","Click","btnItemId_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","InitEvent","185","dsdm","Changed","spdMain_Change","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","InitEvent","188","this.spdMain","ActiveSheetChanged","SpdMain_ActiveSheetChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","InitEvent","189","this.spdMain","ActiveSheetChanging","spdSub_ActiveSheetChanging","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","InitEvent","192","dsdmExcept","Changed","spdMain_Change","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","InitEvent","193","this.spdMain","SheetTabClick","spdMain_SheetTabClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","InitEvent","195","this.spdMain","CellDoubleClick","SpdMain_CellDoubleClick","+="
```

### FILE controls.csv (30 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","usrLayoutControl1","GSCM.Windows.Forms.Controls.UsrLayoutControl","","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","layoutControlGroup1","DevExpress.XtraLayout.LayoutControlGroup","","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","clbIncoterms","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","cboValidYN","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","clbToSite","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","clbFromSite","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","clbTransMode","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","txtItemId","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","btnItemId","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","txtNickName","System.Windows.Forms.TextBox","usrLayoutControl2","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","clbDivision","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","layoutControlItem7","DevExpress.XtraLayout.LayoutControlItem","","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","layoutControlItem2","DevExpress.XtraLayout.LayoutControlItem","","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","layoutControlItem6","DevExpress.XtraLayout.LayoutControlItem","","49"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","layoutControlItem8","DevExpress.XtraLayout.LayoutControlItem","","50"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","51"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","layoutControlItem1","DevExpress.XtraLayout.LayoutControlItem","","52"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","layoutControlItem5","DevExpress.XtraLayout.LayoutControlItem","","53"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","layoutControlItem13","DevExpress.XtraLayout.LayoutControlItem","","54"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","emptySpaceItem3","DevExpress.XtraLayout.EmptySpaceItem","","55"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","layoutControlItem3","DevExpress.XtraLayout.LayoutControlItem","","56"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","layoutControlItem4","DevExpress.XtraLayout.LayoutControlItem","","57"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","spdMain","FarPoint.Win.Spread.FpSpread","this","58"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","59"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","imageList1","System.Windows.Forms.ImageList","","60"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","clbPlanGroup","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","61"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","lCI_Plan_group","DevExpress.XtraLayout.LayoutControlItem","","62"
```

### FILE props.csv (56 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","92","usrLayoutControl1","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","96","usrLayoutControl1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","105","layoutControlGroup1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","110","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","113","usrConditionPanel1","Size","new System.Drawing.Size(1168, 69)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","115","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","130","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","134","usrLayoutControl2","Size","new System.Drawing.Size(1168, 69)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","136","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","170","clbIncoterms","Size","new System.Drawing.Size(100, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","207","cboValidYN","Size","new System.Drawing.Size(72, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","243","clbToSite","Size","new System.Drawing.Size(100, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","282","clbFromSite","Size","new System.Drawing.Size(121, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","321","clbTransMode","Size","new System.Drawing.Size(100, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","358","txtItemId","Size","new System.Drawing.Size(100, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","391","btnItemId","Size","new System.Drawing.Size(39, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","401","txtNickName","Size","new System.Drawing.Size(83, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","436","clbDivision","Size","new System.Drawing.Size(125, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","462","layoutControlGroup2","Size","new System.Drawing.Size(1168, 73)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","467","layoutControlItem7","Control","this.clbFromSite"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","472","layoutControlItem7","Size","new System.Drawing.Size(182, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","474","layoutControlItem7","Text","""From Site"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","481","layoutControlItem2","Control","this.clbToSite"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","486","layoutControlItem2","Size","new System.Drawing.Size(149, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","488","layoutControlItem2","Text","""To Site"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","495","layoutControlItem6","Control","this.clbTransMode"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","500","layoutControlItem6","Size","new System.Drawing.Size(173, 27)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","502","layoutControlItem6","Text","""Trans Mode"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","509","layoutControlItem8","Control","this.clbIncoterms"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","514","layoutControlItem8","Size","new System.Drawing.Size(164, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","516","layoutControlItem8","Text","""Incoterms"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","526","emptySpaceItem1","Size","new System.Drawing.Size(480, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","531","layoutControlItem1","Control","this.txtItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","537","layoutControlItem1","Size","new System.Drawing.Size(139, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","539","layoutControlItem1","Text","""Model"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","544","layoutControlItem5","Control","this.btnItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","550","layoutControlItem5","Size","new System.Drawing.Size(43, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","552","layoutControlItem5","Text","""layoutControlItem4"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","558","layoutControlItem13","Control","this.txtNickName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","564","layoutControlItem13","Size","new System.Drawing.Size(149, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","566","layoutControlItem13","Text","""Nick Name"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","576","emptySpaceItem3","Size","new System.Drawing.Size(273, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","581","layoutControlItem3","Control","this.cboValidYN"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","586","layoutControlItem3","Size","new System.Drawing.Size(164, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","588","layoutControlItem3","Text","""BOD Item Valid"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","595","layoutControlItem4","Control","this.clbDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","601","layoutControlItem4","Size","new System.Drawing.Size(173, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","603","layoutControlItem4","Text","""Division"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","611","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","616","spdMain","Size","new System.Drawing.Size(1168, 523)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","697","clbPlanGroup","Size","new System.Drawing.Size(139, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","706","lCI_Plan_group","Control","this.clbPlanGroup"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","712","lCI_Plan_group","Size","new System.Drawing.Size(207, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","714","lCI_Plan_group","Text","""Plan Group"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","727","this","Text","""SCP0030_BOD_ITEM"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","btnItemId_Click","1656","txtItemId","Text","sItemId"
```

### FILE grid_effective.csv (51 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"BOD ITEM","META+코드연결","BOD_ID","BOD_ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD ITEM","META+코드연결","BOD_ITEM_VALID","BOD Item Valid","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD ITEM","META+코드연결","BOD_VALID","BOD Valid","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD ITEM","META+코드연결","CREATED_BY","Created By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD ITEM","META+코드연결","CREATION_DATE","Creation Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD ITEM","META+코드연결","CUSTOMER","Customer","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD ITEM","META+코드연결","DAYS_FRI","Fri","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD ITEM","META+코드연결","DAYS_MON","Mon","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD ITEM","META+코드연결","DAYS_SAT","Sat","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD ITEM","META+코드연결","DAYS_SUN","Sun","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD ITEM","META+코드연결","DAYS_THU","Thu","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD ITEM","META+코드연결","DAYS_TUE","Tue","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD ITEM","META+코드연결","DAYS_WED","Wed","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD ITEM","META+코드연결","DIVISION_ID","Division","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD ITEM","META+코드연결","FROM_CITY","From City","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD ITEM","META+코드연결","FROM_SITE_CODE","From Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD ITEM","META+코드연결","FROM_YYYYMMDD","FROM*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD ITEM","META+코드연결","INCOTERMS","Incoterms","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD ITEM","META+코드연결","ITEM_ID","Model","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD ITEM","META+코드연결","LAST_UPDATE_DATE","Last Update Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD ITEM","META+코드연결","LAST_UPDATED_BY","Last Updated By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD ITEM","META+코드연결","LEAD_TIME","Lead Time","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD ITEM","META+코드연결","MERGE_DATE","MERGE_DATE","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"BOD ITEM","META+코드연결","NICK_NAME","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD ITEM","META+코드연결","OPMZ_PLAN_GR_NAME","Plan Group","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD ITEM","META+코드연결","ORG_FROM_YYYYMMDD","ORG_FROM_YYYYMMDD","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"BOD ITEM","META+코드연결","ORG_TO_YYYYMMDD","ORG_TO_YYYYMMDD","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"BOD ITEM","META+코드연결","PRIORITY","Priority","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD ITEM","META+코드연결","RANK","RANK","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"BOD ITEM","META+코드연결","ROUTE_ID","Route Id","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD ITEM","META+코드연결","ROUTE_VALID","Route Valid","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD ITEM","META+코드연결","SAFETY_STOCK","Safety Stock","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD ITEM","META+코드연결","SEQ","SEQ","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"BOD ITEM","META+코드연결","TO_CITY","To City","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD ITEM","META+코드연결","TO_SITE_CODE","To Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD ITEM","META+코드연결","TO_YYYYMMDD","TO*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD ITEM","META+코드연결","TRANSPORT_MODE","Trans Mode","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Excluded Item","META+코드연결","BOD_EX_FROM_YYYYMMDD","From*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Excluded Item","META+코드연결","BOD_EX_TO_YYYYMMDD","To*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Excluded Item","META+코드연결","BOD_ID","BOD ID*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Excluded Item","META+코드연결","DIVISION_ID","Division*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Excluded Item","META+코드연결","FROM_SITE_NAME","From Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Excluded Item","META+코드연결","INCOTERMS","Incoterms","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Excluded Item","META+코드연결","ITEM_ID","Model*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Excluded Item","META+코드연결","LAST_UPDATE_DATE","Last Update Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Excluded Item","META+코드연결","LAST_UPDATED_BY","Last Updated By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Excluded Item","META+코드연결","OPMZ_PLAN_GR_NAME","Plan Group","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Excluded Item","META+코드연결","PRE_KEY_VALUES","PRE_KEY_VALUES","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Excluded Item","META+코드연결","TO_SITE_NAME","To Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Excluded Item","META+코드연결","TRANSPORT_MODE","Trans Mode","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Excluded Item","META+코드연결","VALID_YN","Valid","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
```

### FILE grid_code.csv (16 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","CreateSpread","340","BOD ITEM","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ BOD ITEM ¦ BOD ITEM ¦ 1 ¦ 1 ¦ 35","","","spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 1 ¦ 1 ¦ 35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","CreateSpread","341","Excluded Item","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Excluded Item ¦ Excluded Item ¦ 2 ¦ 1 ¦ 60","","","spdMain ¦ SpdSheet.shtExcluded ¦ SpdSheet.shtExcluded ¦ 2 ¦ 1 ¦ 60"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","CreateSpread","343","BOD ITEM","SHEET","GetSheetInfo","HARDCODED","","","","{?spdMain.Name} ¦ BOD ITEM","","","spdMain.Name ¦ SpdSheet.shtMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","CreateSpread","344","BOD ITEM","SHEET","ChangeSheet","HARDCODED","","","","BOD ITEM","","","SpdSheet.shtMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","CreateSpread","347","Excluded Item","SHEET","GetSheetInfo","HARDCODED","","","","{?spdMain.Name} ¦ Excluded Item","","","spdMain.Name ¦ SpdSheet.shtExcluded"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","CreateSpread","348","Excluded Item","SHEET","ChangeSheet","HARDCODED","","","","Excluded Item","","","SpdSheet.shtExcluded"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","CreateSpread","352","Excluded Item","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","InitSpread","379","","SHEET","InitSheet","EXPR","","","","{?siMain.SheetName}","","if(spreadInfo.SheetName == ""BOD ITEM"")","siMain.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","InitSpread","384","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, SpdSheet.shtMain)} || {?GetSheetInfo(spdMain.Name, SpdSheet.shtExcluded)} || {?GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex)} ¦ 1","siObj,iColumnHeaderRowCount","if(spreadInfo.SheetName == ""BOD ITEM"")","siMain ¦ 1"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","InitSpread","398","","SHEET","InitSheet","EXPR","","","","{?spreadInfo.SheetName}","","if(spreadInfo.SheetName == ""Excluded Item"")","spreadInfo.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","InitSpread","399","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:spreadInfo} ¦ 2","siObj,iColumnHeaderRowCount","if(spreadInfo.SheetName == ""Excluded Item"")","spreadInfo ¦ 2"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","EditButton","606","","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?fps.ActiveSheetIndex}","","","spdMain.Name ¦ fps.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","633","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","634","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","635","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs","SCP0030_BOD_ITEM","InitializeComponent","636","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (1 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs","SCP0030_BOD_ITEM","SpdMain_CellDoubleClick","1820","dtItem.Rows[0]","OPERATION_GROUP","[]"
```

### FILE commented_calls.csv (0 rows)
```csv
"variant","file","line","kind","candidate","key","status"
```

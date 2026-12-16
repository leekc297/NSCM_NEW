# SCP0080 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.csproj | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.csproj | 1792 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.csproj | 1059 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| button:FindButton | FindButton > FindData > FindDataMain > SetQueryInfoGet | 988 | SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT | MATCH | SP SCP0080_GET_GROUP_CODE_MANAGEMENT |
| button:SaveButton | SaveButton > SaveData_Main > SaveData > SetQueryInfoGet | 988 | SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT | MATCH | SP SCP0080_GET_GROUP_CODE_MANAGEMENT |
| button:SaveButton | SaveButton > SaveData_Main > SaveData > SetQueryInfoSave | 1063 | SCP.SCP0080_SAVE_GROUP_CODE_MANAGEMENT | MATCH | SP SCP0080_SAVE_GROUP_CODE_MANAGEMENT |
| event:spd40.Change | SpdMain_Change > CheckUser | 1754 | SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP | MATCH | SP SCP0050_GET_CAPA_PIC_USERINFO_POPUP |
| event:spd81.Change | SpdMain_Change > CheckUser | 1754 | SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP | MATCH | SP SCP0050_GET_CAPA_PIC_USERINFO_POPUP |
| event:spd82.Change | SpdMain_Change > CheckUser | 1754 | SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP | MATCH | SP SCP0050_GET_CAPA_PIC_USERINFO_POPUP |
| event:spdEtc.Change | SpdMain_Change > CheckUser | 1754 | SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP | MATCH | SP SCP0050_GET_CAPA_PIC_USERINFO_POPUP |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP | MATCH | 1 | SP SCP0050_GET_CAPA_PIC_USERINFO_POPUP | EXEC:SCP0050_GET_CAPA_PIC_USERINFO_POPUP, SELECT:SCM_MST_SSO_USER_INFO, SELECT:SCM_MST_SSO_DEPT_INFO |  |
| SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT | MATCH | 1 | SP SCP0080_GET_GROUP_CODE_MANAGEMENT | EXEC:SCP0080_GET_GROUP_CODE_MANAGEMENT, INSERT:#TBLGROUPCODE_SP0080, REF:FN_SCP0080_GET_GROUP_CODE_MANAGEMENT_TABLE, SELECT:SCM_MST_SHEET_COLUMNS, DYNAMIC@SCP0080_GET_GROUP_CODE_MANAGEMENT, REF:FN_GET_LOOKUP_VALUE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:DM_PLN_MKT_FCST_RESULT, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_SITE_ITEM_PRIORITY, SELECT:SCM_MST_SITE, SELECT:SCM_MST_PLANT_SN, SELECT:SCM_MST_VENDOR, SELECT:SCM_PLANT_M_SN, SELECT:SCM_ADM_LOOKUP_MASTER, SELECT:SCP_MST_FINAL_ITEM, SELECT:SCP_MST_ITEM_CELL_CF, SELECT:SCM_MST_SSO_USER_INFO, SELECT:SCP_MST_CELL_PROD_ASSY_MAP, REF:STRING_SPLIT, SELECT:SCM_MST_MODEL_FINAL_ITEM_BOM_V, SELECT:SCM_SYS_CALENDAR_M, SELECT:SCP_ANL_PRODUCTION_PLAN_N, SELECT:SCM_CODE_LOOKUP_VALUE |  |
| SCP.SCP0080_SAVE_GROUP_CODE_MANAGEMENT | MATCH | 1 | SP SCP0080_SAVE_GROUP_CODE_MANAGEMENT | EXEC:SCP0080_SAVE_GROUP_CODE_MANAGEMENT, EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:#T_SCP0080_SAVE_SPLIT_DATA_A, REF:UF_FX_STRING_SPLIT, INSERT:#T_SCP0080_SAVE_SPLIT_DATA_B, INSERT:#T_SCP0080_SAVE_SPLIT_DATA_G, INSERT:#T_SCP0080_SAVE_SPLIT_DATA_T, CREATE:#T_SCP0080_SAVE_GROUP_CODE_MANAGEMENT, INSERT:#T_SCP0080_SAVE_GROUP_CODE_MANAGEMENT_CA, SELECT:#T_SCP0080_SAVE_GROUP_CODE_MANAGEMENT, INSERT:#T_SCP0080_SAVE_GROUP_CODE_MANAGEMENT, SELECT:#T_SCP0080_SAVE_SPLIT_DATA_A, SELECT:#T_SCP0080_SAVE_SPLIT_DATA_B, SELECT:#T_SCP0080_SAVE_SPLIT_DATA_G, SELECT:#T_SCP0080_SAVE_SPLIT_DATA_T, SELECT:SCP_MST_CELL_PROD_ASSY_MAP, SELECT:SCP_MST_FINAL_ITEM, MERGE:SCP_MST_FINAL_ITEM, SELECT:#T_SCP0080_SAVE_GROUP_CODE_MANAGEMENT_CA, INSERT:SCP_MST_FINAL_ITEM_H, INSERT:SCM_SYS_LOG_BATCH |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| AfterSaveData | result.Tables[0].Rows[0] | result_code, result_cnt |
| CheckUser | x | USER_ID |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| GetCheckedListValue | getDivision:61, getOperation:75 | CString.GetCheckedListValue | CODE |
| SetSheetHeaderColumn | InitSpread:543, InitSpreadEtc:549, InitSpread40:555, InitSpread81:605, InitSpread82:614 | SpreadInfo.SetSheetHeaderColumn | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |
| SaveData | SaveData_Main:1489 | PersonalSettingPopup.SaveData | DefaultGroupID, Default_GroupID, Language, TimeZone, USER_ID |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this | Load | Form_Load | .ctor:449 |
| cboDivision | SelectedIndexChanged | cboDivision_SelectedIndexChanged | InitEvent:779 |
| spd81 | CellDoubleClick | spdMain_CellDoubleClick | InitEvent:781 |
| spd81 | KeyPress | spdMain_KeyPress | InitEvent:782 |
| spd81 | Change | SpdMain_Change | InitEvent:783 |
| spd82 | CellDoubleClick | spdMain_CellDoubleClick | InitEvent:785 |
| spd82 | KeyPress | spdMain_KeyPress | InitEvent:786 |
| spd82 | Change | SpdMain_Change | InitEvent:787 |
| spd40 | CellDoubleClick | spdMain_CellDoubleClick | InitEvent:789 |
| spd40 | KeyPress | spdMain_KeyPress | InitEvent:790 |
| spd40 | Change | SpdMain_Change | InitEvent:791 |
| spdEtc | CellDoubleClick | spdMain_CellDoubleClick | InitEvent:793 |
| spdEtc | KeyPress | spdMain_KeyPress | InitEvent:794 |
| spdEtc | Change | SpdMain_Change | InitEvent:795 |

## 6. 컨트롤 (38개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 8 | layoutModel, layoutNickName, layoutOperation, layoutControlItem1, layoutControlItem2, lblCombo1, layoutControlItem3, layoutControlItem4 |
| FpSpread | 7 | spd40, spdEtc, spd81, spd82, spd81_HM, spd81_UC, spd81_ST |
| SheetView | 7 | spd40_Sheet1, spdEtc_Sheet1, spd81_Sheet1, spd82_Sheet1, spd81_HM_Sheet1, spd81_UC_Sheet1, spd81_ST_Sheet1 |
| UsrCheckBox | 4 | chkProduction, chkFCST, chkActive, chkBOM |
| UsrLayoutControl | 2 | usrLayoutControl1, usrLayoutControl2 |
| LayoutControlGroup | 2 | layoutControlGroup1, layoutControlGroup2 |
| UsrMultiLineEditor | 2 | txtNickname, txtModel |
| EmptySpaceItem | 2 | emptySpaceItem1, emptySpaceItem6 |
| UsrConditionPanel | 1 | usrConditionPanel1 |
| UsrCheckedList2 | 1 | clbOperation |
| UsrCombo | 1 | cboDivision |
| ImageList | 1 | imageList1 |

## 7. 확인 필요 (0건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 21 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 359 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.TB_FX_Favorite | 16 | dbmeta_dbo_TB_FX_Favorite.csv |
| dbo.TB_FX_GroupMenuAuth | 6 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| dbo.TB_FX_MenuItemInfo | 1 | dbmeta_dbo_TB_FX_MenuItemInfo.csv |
| dbo.TB_FX_ProgramInfo | 1 | dbmeta_dbo_TB_FX_ProgramInfo.csv |
| dbo.TB_FX_SearchCondition | 62 | dbmeta_dbo_TB_FX_SearchCondition.csv |

## 9. 주석/비활성 처리된 호출 (0건, 활성 집계 제외)
| 줄 | 값 | 상태 |
|---:|---|---|

## 10. Division별 Grid 정의 (메타 규칙 전개, 상세 grid_rule.csv)
규칙: DIVISION_ID 빈값=전체 / VISIBLE_FLAG·VALID_YN='Y' / USER_SELECTABLE_FLAG='N'=필수 / DEFAULT_FLAG='Y'=기본 / 그 외=선택. 셀 값은 `필수+기본/선택` 컬럼 수.

| 테이블 | 프로그램 | 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCM_MST_SHEET_COLUMNS | SCP0080 | Group Code Management | 19/0 | 19/0 | 19/0 | 19/0 | 19/0 | 19/0 | 19/0 | 19/0 | 19/0 | 19/0 | 19/0 | 19/0 | 19/0 | 19/0 |
| SCM_MST_SHEET_COLUMNS | SCP0080 | Group Code Management - 40 | 34/0 | 34/0 | 34/0 | 34/0 | 34/0 | 34/0 | 34/0 | 34/0 | 34/0 | 34/0 | 34/0 | 34/0 | 34/0 | 34/0 |
| SCM_MST_SHEET_COLUMNS | SCP0080 | Group Code Management - 81 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 |
| SCM_MST_SHEET_COLUMNS | SCP0080 | Group Code Management - 81_HD | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 |
| SCM_MST_SHEET_COLUMNS | SCP0080 | Group Code Management - 81_HG | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 |
| SCM_MST_SHEET_COLUMNS | SCP0080 | Group Code Management - 81_HM | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 |
| SCM_MST_SHEET_COLUMNS | SCP0080 | Group Code Management - 81_ST | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 |
| SCM_MST_SHEET_COLUMNS | SCP0080 | Group Code Management - 81_UC | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 | 35/0 |
| SCM_MST_SHEET_COLUMNS | SCP0080 | Group Code Management - 82 | 34/0 | 34/0 | 34/0 | 34/0 | 34/0 | 34/0 | 34/0 | 34/0 | 34/0 | 34/0 | 34/0 | 34/0 | 34/0 | 34/0 |

실제 SP 실행 결과와 매칭되는 시트가 없습니다 (grid 단계 미실행 또는 시트명 불일치).

## 11. 코드로 정의된 Grid — 구성 방식: **META(프레임워크) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: Group Code Management - 81, Group Code Management - 81_UC, Group Code Management - 81_HM, Group Code Management - 81_ST, Group Code Management - 40, Group Code Management - 82, Group Code Management
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumn@InitSpread:543, SetSheetHeaderColumn@InitSpreadEtc:549, SetSheetHeaderColumn@InitSpread40:555, SetSheetHeaderColumn@InitSpread81:605, SetSheetHeaderColumn@InitSpread82:614

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| ChangeColumnTitle |  | 1786 | 표시/라벨 변경 | set:Label | Label = {?title} |  |  |
| InitializeComponent |  | 632 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 633 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 634 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 635 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |
| InitializeComponent |  | 682 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 683 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 684 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 685 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |
| InitializeComponent |  | 732 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 733 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 734 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 735 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |
| InitializeComponent |  | 782 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 783 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 784 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 785 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |
| InitializeComponent |  | 832 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 833 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 834 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 835 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |
| InitializeComponent |  | 882 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 883 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 884 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 885 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |
| InitializeComponent |  | 932 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 933 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 934 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 935 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Group Code Management | META+코드연결 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 |
| Group Code Management - 40 | META+코드연결 | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 |
| Group Code Management - 81 | META+코드연결 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 |
| Group Code Management - 81_HD | 메타 정의만, 코드 미참조(미사용 가능) | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 |
| Group Code Management - 81_HG | 메타 정의만, 코드 미참조(미사용 가능) | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 |
| Group Code Management - 81_HM | META+코드연결 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 |
| Group Code Management - 81_ST | META+코드연결 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 |
| Group Code Management - 81_UC | META+코드연결 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 | 35 |
| Group Code Management - 82 | META+코드연결 | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (3 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","SetQueryInfoGet","988","prop","fox","SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT","SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT","MATCH","SP SCP0080_GET_GROUP_CODE_MANAGEMENT","EXEC:SCP0080_GET_GROUP_CODE_MANAGEMENT, INSERT:#TBLGROUPCODE_SP0080, REF:FN_SCP0080_GET_GROUP_CODE_MANAGEMENT_TABLE, SELECT:SCM_MST_SHEET_COLUMNS, DYNAMIC@SCP0080_GET_GROUP_CODE_MANAGEMENT, REF:FN_GET_LOOKUP_VALUE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:DM_PLN_MKT_FCST_RESULT, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_SITE_ITEM_PRIORITY, SELECT:SCM_MST_SITE, SELECT:SCM_MST_PLANT_SN, SELECT:SCM_MST_VENDOR, SELECT:SCM_PLANT_M_SN, SELECT:SCM_ADM_LOOKUP_MASTER, SELECT:SCP_MST_FINAL_ITEM, SELECT:SCP_MST_ITEM_CELL_CF, SELECT:SCM_MST_SSO_USER_INFO, SELECT:SCP_MST_CELL_PROD_ASSY_MAP, REF:STRING_SPLIT, SELECT:SCM_MST_MODEL_FINAL_ITEM_BOM_V, SELECT:SCM_SYS_CALENDAR_M, SELECT:SCP_ANL_PRODUCTION_PLAN_N, SELECT:SCM_CODE_LOOKUP_VALUE","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","SetQueryInfoSave","1063","prop","fox","SCP.SCP0080_SAVE_GROUP_CODE_MANAGEMENT","SCP.SCP0080_SAVE_GROUP_CODE_MANAGEMENT","MATCH","SP SCP0080_SAVE_GROUP_CODE_MANAGEMENT","EXEC:SCP0080_SAVE_GROUP_CODE_MANAGEMENT, EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:#T_SCP0080_SAVE_SPLIT_DATA_A, REF:UF_FX_STRING_SPLIT, INSERT:#T_SCP0080_SAVE_SPLIT_DATA_B, INSERT:#T_SCP0080_SAVE_SPLIT_DATA_G, INSERT:#T_SCP0080_SAVE_SPLIT_DATA_T, CREATE:#T_SCP0080_SAVE_GROUP_CODE_MANAGEMENT, INSERT:#T_SCP0080_SAVE_GROUP_CODE_MANAGEMENT_CA, SELECT:#T_SCP0080_SAVE_GROUP_CODE_MANAGEMENT, INSERT:#T_SCP0080_SAVE_GROUP_CODE_MANAGEMENT, SELECT:#T_SCP0080_SAVE_SPLIT_DATA_A, SELECT:#T_SCP0080_SAVE_SPLIT_DATA_B, SELECT:#T_SCP0080_SAVE_SPLIT_DATA_G, SELECT:#T_SCP0080_SAVE_SPLIT_DATA_T, SELECT:SCP_MST_CELL_PROD_ASSY_MAP, SELECT:SCP_MST_FINAL_ITEM, MERGE:SCP_MST_FINAL_ITEM, SELECT:#T_SCP0080_SAVE_GROUP_CODE_MANAGEMENT_CA, INSERT:SCP_MST_FINAL_ITEM_H, INSERT:SCM_SYS_LOG_BATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","CheckUser","1754","ctor","fox","SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP","SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP","MATCH","SP SCP0050_GET_CAPA_PIC_USERINFO_POPUP","EXEC:SCP0050_GET_CAPA_PIC_USERINFO_POPUP, SELECT:SCM_MST_SSO_USER_INFO, SELECT:SCM_MST_SSO_DEPT_INFO","",""
```

### FILE flow.csv (7 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","event","spd81.Change","SpdMain_Change > CheckUser","CheckUser","1754","SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP","MATCH","SP SCP0050_GET_CAPA_PIC_USERINFO_POPUP","EXEC:SCP0050_GET_CAPA_PIC_USERINFO_POPUP, SELECT:SCM_MST_SSO_USER_INFO, SELECT:SCM_MST_SSO_DEPT_INFO"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","event","spd82.Change","SpdMain_Change > CheckUser","CheckUser","1754","SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP","MATCH","SP SCP0050_GET_CAPA_PIC_USERINFO_POPUP","EXEC:SCP0050_GET_CAPA_PIC_USERINFO_POPUP, SELECT:SCM_MST_SSO_USER_INFO, SELECT:SCM_MST_SSO_DEPT_INFO"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","event","spd40.Change","SpdMain_Change > CheckUser","CheckUser","1754","SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP","MATCH","SP SCP0050_GET_CAPA_PIC_USERINFO_POPUP","EXEC:SCP0050_GET_CAPA_PIC_USERINFO_POPUP, SELECT:SCM_MST_SSO_USER_INFO, SELECT:SCM_MST_SSO_DEPT_INFO"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","event","spdEtc.Change","SpdMain_Change > CheckUser","CheckUser","1754","SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP","MATCH","SP SCP0050_GET_CAPA_PIC_USERINFO_POPUP","EXEC:SCP0050_GET_CAPA_PIC_USERINFO_POPUP, SELECT:SCM_MST_SSO_USER_INFO, SELECT:SCM_MST_SSO_DEPT_INFO"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","button","FindButton","FindButton > FindData > FindDataMain > SetQueryInfoGet","SetQueryInfoGet","988","SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT","MATCH","SP SCP0080_GET_GROUP_CODE_MANAGEMENT","EXEC:SCP0080_GET_GROUP_CODE_MANAGEMENT, INSERT:#TBLGROUPCODE_SP0080, REF:FN_SCP0080_GET_GROUP_CODE_MANAGEMENT_TABLE, SELECT:SCM_MST_SHEET_COLUMNS, DYNAMIC@SCP0080_GET_GROUP_CODE_MANAGEMENT, REF:FN_GET_LOOKUP_VALUE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:DM_PLN_MKT_FCST_RESULT, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_SITE_ITEM_PRIORITY, SELECT:SCM_MST_SITE, SELECT:SCM_MST_PLANT_SN, SELECT:SCM_MST_VENDOR, SELECT:SCM_PLANT_M_SN, SELECT:SCM_ADM_LOOKUP_MASTER, SELECT:SCP_MST_FINAL_ITEM, SELECT:SCP_MST_ITEM_CELL_CF, SELECT:SCM_MST_SSO_USER_INFO, SELECT:SCP_MST_CELL_PROD_ASSY_MAP, REF:STRING_SPLIT, SELECT:SCM_MST_MODEL_FINAL_ITEM_BOM_V, SELECT:SCM_SYS_CALENDAR_M, SELECT:SCP_ANL_PRODUCTION_PLAN_N, SELECT:SCM_CODE_LOOKUP_VALUE"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","button","SaveButton","SaveButton > SaveData_Main > SaveData > SetQueryInfoGet","SetQueryInfoGet","988","SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT","MATCH","SP SCP0080_GET_GROUP_CODE_MANAGEMENT","EXEC:SCP0080_GET_GROUP_CODE_MANAGEMENT, INSERT:#TBLGROUPCODE_SP0080, REF:FN_SCP0080_GET_GROUP_CODE_MANAGEMENT_TABLE, SELECT:SCM_MST_SHEET_COLUMNS, DYNAMIC@SCP0080_GET_GROUP_CODE_MANAGEMENT, REF:FN_GET_LOOKUP_VALUE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:DM_PLN_MKT_FCST_RESULT, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_SITE_ITEM_PRIORITY, SELECT:SCM_MST_SITE, SELECT:SCM_MST_PLANT_SN, SELECT:SCM_MST_VENDOR, SELECT:SCM_PLANT_M_SN, SELECT:SCM_ADM_LOOKUP_MASTER, SELECT:SCP_MST_FINAL_ITEM, SELECT:SCP_MST_ITEM_CELL_CF, SELECT:SCM_MST_SSO_USER_INFO, SELECT:SCP_MST_CELL_PROD_ASSY_MAP, REF:STRING_SPLIT, SELECT:SCM_MST_MODEL_FINAL_ITEM_BOM_V, SELECT:SCM_SYS_CALENDAR_M, SELECT:SCP_ANL_PRODUCTION_PLAN_N, SELECT:SCM_CODE_LOOKUP_VALUE"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","button","SaveButton","SaveButton > SaveData_Main > SaveData > SetQueryInfoSave","SetQueryInfoSave","1063","SCP.SCP0080_SAVE_GROUP_CODE_MANAGEMENT","MATCH","SP SCP0080_SAVE_GROUP_CODE_MANAGEMENT","EXEC:SCP0080_SAVE_GROUP_CODE_MANAGEMENT, EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:#T_SCP0080_SAVE_SPLIT_DATA_A, REF:UF_FX_STRING_SPLIT, INSERT:#T_SCP0080_SAVE_SPLIT_DATA_B, INSERT:#T_SCP0080_SAVE_SPLIT_DATA_G, INSERT:#T_SCP0080_SAVE_SPLIT_DATA_T, CREATE:#T_SCP0080_SAVE_GROUP_CODE_MANAGEMENT, INSERT:#T_SCP0080_SAVE_GROUP_CODE_MANAGEMENT_CA, SELECT:#T_SCP0080_SAVE_GROUP_CODE_MANAGEMENT, INSERT:#T_SCP0080_SAVE_GROUP_CODE_MANAGEMENT, SELECT:#T_SCP0080_SAVE_SPLIT_DATA_A, SELECT:#T_SCP0080_SAVE_SPLIT_DATA_B, SELECT:#T_SCP0080_SAVE_SPLIT_DATA_G, SELECT:#T_SCP0080_SAVE_SPLIT_DATA_T, SELECT:SCP_MST_CELL_PROD_ASSY_MAP, SELECT:SCP_MST_FINAL_ITEM, MERGE:SCP_MST_FINAL_ITEM, SELECT:#T_SCP0080_SAVE_GROUP_CODE_MANAGEMENT_CA, INSERT:SCP_MST_FINAL_ITEM_H, INSERT:SCM_SYS_LOG_BATCH"
```

### FILE events.csv (14 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement",".ctor","449","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","InitEvent","779","cboDivision","SelectedIndexChanged","cboDivision_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","InitEvent","781","spd81","CellDoubleClick","spdMain_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","InitEvent","782","spd81","KeyPress","spdMain_KeyPress","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","InitEvent","783","spd81","Change","SpdMain_Change","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","InitEvent","785","spd82","CellDoubleClick","spdMain_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","InitEvent","786","spd82","KeyPress","spdMain_KeyPress","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","InitEvent","787","spd82","Change","SpdMain_Change","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","InitEvent","789","spd40","CellDoubleClick","spdMain_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","InitEvent","790","spd40","KeyPress","spdMain_KeyPress","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","InitEvent","791","spd40","Change","SpdMain_Change","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","InitEvent","793","spdEtc","CellDoubleClick","spdMain_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","InitEvent","794","spdEtc","KeyPress","spdMain_KeyPress","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","InitEvent","795","spdEtc","Change","SpdMain_Change","+="
```

### FILE controls.csv (38 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","usrLayoutControl1","GSCM.Windows.Forms.Controls.UsrLayoutControl","","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","layoutControlGroup1","DevExpress.XtraLayout.LayoutControlGroup","","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","chkProduction","GSCM.Windows.Forms.Controls.UsrCheckBox","usrLayoutControl2","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","clbOperation","GSCM.Windows.Forms.Controls.UsrCheckedList2","usrLayoutControl2","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","chkFCST","GSCM.Windows.Forms.Controls.UsrCheckBox","usrLayoutControl2","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","txtNickname","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","txtModel","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","cboDivision","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","chkActive","GSCM.Windows.Forms.Controls.UsrCheckBox","usrLayoutControl2","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","chkBOM","GSCM.Windows.Forms.Controls.UsrCheckBox","usrLayoutControl2","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","layoutModel","DevExpress.XtraLayout.LayoutControlItem","","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","layoutNickName","DevExpress.XtraLayout.LayoutControlItem","","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","layoutOperation","DevExpress.XtraLayout.LayoutControlItem","","49"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","layoutControlItem1","DevExpress.XtraLayout.LayoutControlItem","","50"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","layoutControlItem2","DevExpress.XtraLayout.LayoutControlItem","","51"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","lblCombo1","DevExpress.XtraLayout.LayoutControlItem","","52"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","layoutControlItem3","DevExpress.XtraLayout.LayoutControlItem","","53"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","layoutControlItem4","DevExpress.XtraLayout.LayoutControlItem","","54"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","imageList1","System.Windows.Forms.ImageList","","55"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","emptySpaceItem6","DevExpress.XtraLayout.EmptySpaceItem","","56"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","spd40","FarPoint.Win.Spread.FpSpread","this","57"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","spd40_Sheet1","FarPoint.Win.Spread.SheetView","","58"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","spdEtc","FarPoint.Win.Spread.FpSpread","this","59"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","spdEtc_Sheet1","FarPoint.Win.Spread.SheetView","","60"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","spd81","FarPoint.Win.Spread.FpSpread","this","61"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","spd81_Sheet1","FarPoint.Win.Spread.SheetView","","62"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","spd82","FarPoint.Win.Spread.FpSpread","this","63"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","spd82_Sheet1","FarPoint.Win.Spread.SheetView","","64"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","spd81_HM","FarPoint.Win.Spread.FpSpread","this","65"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","spd81_HM_Sheet1","FarPoint.Win.Spread.SheetView","","66"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","spd81_UC","FarPoint.Win.Spread.FpSpread","this","67"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","spd81_UC_Sheet1","FarPoint.Win.Spread.SheetView","","68"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","spd81_ST","FarPoint.Win.Spread.FpSpread","this","69"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","spd81_ST_Sheet1","FarPoint.Win.Spread.SheetView","","70"
```

### FILE props.csv (87 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","InitControls","490","chkFCST","Checked","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","InitControls","491","chkProduction","Checked","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","InitControls","492","chkActive","Checked","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","SetVisibleSheet","1521","spd81","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","SetVisibleSheet","1522","spd81","Dock","DockStyle.None"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","SetVisibleSheet","1524","spd81_UC","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","SetVisibleSheet","1525","spd81_UC","Dock","DockStyle.None"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","SetVisibleSheet","1527","spd81_HM","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","SetVisibleSheet","1528","spd81_HM","Dock","DockStyle.None"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","SetVisibleSheet","1530","spd81_ST","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","SetVisibleSheet","1531","spd81_ST","Dock","DockStyle.None"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","SetVisibleSheet","1533","spd82","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","SetVisibleSheet","1534","spd82","Dock","DockStyle.None"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","SetVisibleSheet","1536","spd40","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","SetVisibleSheet","1537","spd40","Dock","DockStyle.None"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","SetVisibleSheet","1539","spdEtc","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","SetVisibleSheet","1540","spdEtc","Dock","DockStyle.None"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","SetVisibleSheet","1546","spd81","Dock","DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","SetVisibleSheet","1547","spd81","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","SetVisibleSheet","1552","spd81_UC","Dock","DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","SetVisibleSheet","1553","spd81_UC","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","SetVisibleSheet","1558","spd81_HM","Dock","DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","SetVisibleSheet","1559","spd81_HM","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","SetVisibleSheet","1564","spd81_ST","Dock","DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","SetVisibleSheet","1565","spd81_ST","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","SetVisibleSheet","1570","spd82","Dock","DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","SetVisibleSheet","1571","spd82","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","SetVisibleSheet","1576","spd40","Dock","DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","SetVisibleSheet","1577","spd40","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","SetVisibleSheet","1582","spdEtc","Dock","DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","SetVisibleSheet","1583","spdEtc","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","108","usrLayoutControl1","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","112","usrLayoutControl1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","121","layoutControlGroup1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","126","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","130","usrConditionPanel1","Size","new System.Drawing.Size(1798, 41)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","132","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","145","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","151","usrLayoutControl2","Size","new System.Drawing.Size(1798, 41)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","153","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","187","chkProduction","Size","new System.Drawing.Size(80, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","190","chkProduction","Text","""Production"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","228","clbOperation","Size","new System.Drawing.Size(147, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","268","chkFCST","Size","new System.Drawing.Size(57, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","271","chkFCST","Text","""FCST"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","305","txtNickname","Size","new System.Drawing.Size(150, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","340","txtModel","Size","new System.Drawing.Size(169, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","374","cboDivision","Size","new System.Drawing.Size(146, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","410","chkActive","Size","new System.Drawing.Size(57, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","413","chkActive","Text","""Active"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","415","chkActive","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","449","chkBOM","Size","new System.Drawing.Size(57, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","452","chkBOM","Text","""BOM"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","454","chkBOM","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","473","layoutControlGroup2","Size","new System.Drawing.Size(1798, 45)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","478","layoutModel","Control","this.txtModel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","484","layoutModel","Size","new System.Drawing.Size(210, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","487","layoutModel","Text","""Model"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","494","layoutNickName","Control","this.txtNickname"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","501","layoutNickName","Size","new System.Drawing.Size(210, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","504","layoutNickName","Text","""NickName"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","514","emptySpaceItem1","Size","new System.Drawing.Size(688, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","519","layoutOperation","Control","this.clbOperation"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","525","layoutOperation","Size","new System.Drawing.Size(210, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","528","layoutOperation","Text","""Operation"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","535","layoutControlItem1","Control","this.chkFCST"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","540","layoutControlItem1","Size","new System.Drawing.Size(59, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","546","layoutControlItem2","Control","this.chkProduction"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","552","layoutControlItem2","Size","new System.Drawing.Size(82, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","558","lblCombo1","Control","this.cboDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","562","lblCombo1","Size","new System.Drawing.Size(201, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","563","lblCombo1","Text","""Division*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","570","layoutControlItem3","Control","this.chkActive"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","576","layoutControlItem3","Size","new System.Drawing.Size(59, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","577","layoutControlItem3","Text","""layoutControlItem1"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","583","layoutControlItem4","Control","this.chkBOM"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","589","layoutControlItem4","Size","new System.Drawing.Size(59, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","590","layoutControlItem4","Text","""layoutControlItem1"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","605","emptySpaceItem6","Size","new System.Drawing.Size(90, 10)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","615","spd40","Size","new System.Drawing.Size(179, 72)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","665","spdEtc","Size","new System.Drawing.Size(179, 72)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","715","spd81","Size","new System.Drawing.Size(179, 72)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","765","spd82","Size","new System.Drawing.Size(179, 72)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","815","spd81_HM","Size","new System.Drawing.Size(179, 72)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","865","spd81_UC","Size","new System.Drawing.Size(179, 72)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","915","spd81_ST","Size","new System.Drawing.Size(179, 72)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","973","this","Text","""SCP0080_GroupCodeManagement"""
```

### FILE grid_effective.csv (359 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"Group Code Management","META+코드연결","BASIC_MODEL_CELL","Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management","META+코드연결","BASIC_MODEL_PACK","Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management","META+코드연결","BASIC_NICKNAME_CELL","NickName","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management","META+코드연결","BASIC_NICKNAME_PACK","NickName","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management","META+코드연결","CELL_MODEL","Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management","META+코드연결","CELL_MODEL_NICKNAME","NickName","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management","META+코드연결","DIVISION_ID","Division","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management","META+코드연결","GROUP_CODE1","Cell Group","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management","META+코드연결","GROUP_CODE2","Pack Group","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management","META+코드연결","GROUP_CODE3","Level2","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management","META+코드연결","GROUP_CODE4","Level3","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management","META+코드연결","GROUP_CODE5","Level4","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management","META+코드연결","ITEM_ID","Production Model","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management","META+코드연결","ITEM_ID_ASSY","Assy Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management","META+코드연결","NICK_NAME","NickName","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management","META+코드연결","OPERATION_ID","Operation","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management","META+코드연결","PIC_ID","ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management","META+코드연결","PIC_NAME","Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management","META+코드연결","REMARK","Remark","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management","META+코드연결","SALES_FROM_YYYYMMDD","Effective Start","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management","META+코드연결","SALES_MODEL","Sales Model","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management","META+코드연결","SALES_PRIORITY","Priority","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management","META+코드연결","SALES_TO_YYYYMMDD","Effective End","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management","META+코드연결","SALES_VALID_YN","Valid","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 40","META+코드연결","ATTRIBUTE7","Discontinuation of SCP","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 40","META+코드연결","BASIC_CELL_CAPACITY","Cell Capacity","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 40","META+코드연결","BASIC_END_CUSTOMER","End Customer","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 40","META+코드연결","BASIC_FINISHED_PRODUCT","Biz Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 40","META+코드연결","BASIC_MODEL_CELL","Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 40","META+코드연결","BASIC_MODEL_PACK","Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 40","META+코드연결","BASIC_NICKNAME_CELL","NickName","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 40","META+코드연결","BASIC_NICKNAME_CELL40","Product level2","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 40","META+코드연결","BASIC_NICKNAME_PACK","NickName","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 40","META+코드연결","BASIC_TOTAL_CAPACITY","Total Capacity(Wh)","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 40","META+코드연결","CELL_CF","GPLM Cell Conversion factor","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 40","META+코드연결","CELL_MODEL","Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 40","META+코드연결","CELL_MODEL_NICKNAME","NickName","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 40","META+코드연결","CELL_TYPE_GROUP_NAME","Product level1","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 40","META+코드연결","DIVISION_ID","Division","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 40","META+코드연결","GROUP_CODE1","Cell Group","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 40","META+코드연결","GROUP_CODE2","Pack Group","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 40","META+코드연결","GROUP_CODE3","Process (S&OP Report)","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 40","META+코드연결","GROUP_CODE9","Product level4","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 40","META+코드연결","ITEM_ID","Production Model","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 40","META+코드연결","ITEM_ID_ASSY","Assy Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 40","META+코드연결","MODEL_TYPE_NAME_40","Model Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 40","META+코드연결","NICK_NAME","NickName","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 40","META+코드연결","NICKNAME_40","Product level3","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 40","META+코드연결","OPERATION_ID","Operation","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 40","META+코드연결","PIC_ID","ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 40","META+코드연결","PIC_NAME","Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 40","META+코드연결","PLANT_ID","Plant code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 40","META+코드연결","PLANT_NAME","Plant","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 40","META+코드연결","REMARK","Remark","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 40","META+코드연결","SALES_MODEL","Sales Model","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 40","META+코드연결","SCP_EXTRA_SPEC","Extra spec","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 40","META+코드연결","STATUS_ACTIVE","Active","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 40","META+코드연결","STATUS_MASS","Plan","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 40","META+코드연결","STATUS_NEW","New","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 40","META+코드연결","STATUS_PROTOTYPE","Prototype","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","APPLICATION_NAME","Application","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","ATTRIBUTE7","Discontinuation of SCP","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","BASIC_APPLICATION","Application","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81","META+코드연결","BASIC_CELL_CAPACITY","Cell Capacity","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81","META+코드연결","BASIC_CELL_TYPE","Cell Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","BASIC_END_CUSTOMER","End Customer","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","BASIC_FINISHED_PRODUCT","Biz Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","BASIC_MODEL_CELL","Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","BASIC_MODEL_PACK","Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","BASIC_NICKNAME_CELL","NickName","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","BASIC_NICKNAME_PACK","NickName","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","BASIC_TOTAL_CAPACITY","Total Capacity","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81","META+코드연결","BIZ_TYPE","Model Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","CELL_CF","GPLM Cell Conversion factor","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","CELL_MODEL","Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","CELL_MODEL_NICKNAME","NickName","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","DIVISION_ID","Division","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","GROUP_CODE1","Cell Nickname","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","GROUP_CODE2","Pack Group","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","GROUP_CODE3","Demand management","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","GROUP_CODE4","Supply management","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","GROUP_CODE5","Product level3","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","GROUP_CODE6","Product level1","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","GROUP_CODE7","Product level2","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","ITEM_ID","Production Model","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","ITEM_ID_ASSY","Assy Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","LEVEL1_GROUP","Level1 Group","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81","META+코드연결","LEVEL2_CODE","Replacement  code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","MKT_DEPT","Marketing department","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","NICK_NAME","NickName","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","OPERATION_ID","Operation","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","PIC_ID","ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","PIC_NAME","Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","REMARK","Remark","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","REPLACEMENT","Replacement Y/N","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","SALES_FROM_YYYYMMDD","Effective Start","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81","META+코드연결","SALES_MODEL","Sales Model","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81","META+코드연결","SALES_PRIORITY","Priority","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81","META+코드연결","SALES_TO_YYYYMMDD","Effective End","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81","META+코드연결","SALES_VALID_YN","Use","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81","META+코드연결","STATUS_ACTIVE","Active","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","STATUS_MASS","Plan","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","STATUS_NEW","New","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81","META+코드연결","STATUS_PROTOTYPE","Prototype","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","APPLICATION_NAME","Application","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","ATTRIBUTE7","Discontinuation of SCP","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","BASIC_APPLICATION","Application","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","BASIC_CELL_CAPACITY","Cell Capacity","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","BASIC_CELL_TYPE","Cell Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","BASIC_END_CUSTOMER","End Customer","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","BASIC_FINISHED_PRODUCT","Biz Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","BASIC_MODEL_CELL","Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","BASIC_MODEL_PACK","Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","BASIC_NICKNAME_CELL","NickName","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","BASIC_NICKNAME_PACK","NickName","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","BASIC_TOTAL_CAPACITY","Total Capacity","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","BIZ_TYPE","Model Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","CELL_CF","GPLM Cell Conversion factor","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","CELL_MODEL","Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","CELL_MODEL_NICKNAME","NickName","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","DIVISION_ID","Division","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","GROUP_CODE1","Cell Nickname","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","GROUP_CODE2","Pack Group","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","GROUP_CODE3","Demand management","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","GROUP_CODE4","Supply management","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","GROUP_CODE5","Product level3","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","GROUP_CODE6","Product level1","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","GROUP_CODE7","Product level2","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","ITEM_ID","Production Model","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","ITEM_ID_ASSY","Assy Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","LEVEL1_GROUP","Level1 Group","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","LEVEL2_CODE","Replacement  code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","MKT_DEPT","Marketing department","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","NICK_NAME","NickName","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","OPERATION_ID","Operation","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","PIC_ID","ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","PIC_NAME","Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","REMARK","Remark","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","REPLACEMENT","Replacement Y/N","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","SALES_FROM_YYYYMMDD","Effective Start","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","SALES_MODEL","Sales Model","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","SALES_PRIORITY","Priority","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","SALES_TO_YYYYMMDD","Effective End","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","SALES_VALID_YN","Use","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","STATUS_ACTIVE","Active","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","STATUS_MASS","Plan","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","STATUS_NEW","New","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HD","메타 정의만, 코드 미참조(미사용 가능)","STATUS_PROTOTYPE","Prototype","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","APPLICATION_NAME","Application","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","ATTRIBUTE7","Discontinuation of SCP","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","BASIC_APPLICATION","Application","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","BASIC_CELL_CAPACITY","Cell Capacity","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","BASIC_CELL_TYPE","Cell Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","BASIC_END_CUSTOMER","End Customer","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","BASIC_FINISHED_PRODUCT","Biz Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","BASIC_MODEL_CELL","Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","BASIC_MODEL_PACK","Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","BASIC_NICKNAME_CELL","NickName","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","BASIC_NICKNAME_PACK","NickName","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","BASIC_TOTAL_CAPACITY","Total Capacity","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","BIZ_TYPE","Model Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","CELL_CF","GPLM Cell Conversion factor","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","CELL_MODEL","Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","CELL_MODEL_NICKNAME","NickName","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","DIVISION_ID","Division","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","GROUP_CODE1","Cell Nickname","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","GROUP_CODE2","Pack Group","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","GROUP_CODE3","Demand management","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","GROUP_CODE4","Supply management","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","GROUP_CODE5","Product level3","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","GROUP_CODE6","Product level1","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","GROUP_CODE7","Product level2","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","ITEM_ID","Production Model","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","ITEM_ID_ASSY","Assy Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","LEVEL1_GROUP","Level1 Group","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","LEVEL2_CODE","Replacement  code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","MKT_DEPT","Marketing department","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","NICK_NAME","NickName","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","OPERATION_ID","Operation","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","PIC_ID","ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","PIC_NAME","Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","REMARK","Remark","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","REPLACEMENT","Replacement Y/N","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","SALES_FROM_YYYYMMDD","Effective Start","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","SALES_MODEL","Sales Model","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","SALES_PRIORITY","Priority","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","SALES_TO_YYYYMMDD","Effective End","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","SALES_VALID_YN","Use","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","STATUS_ACTIVE","Active","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","STATUS_MASS","Plan","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","STATUS_NEW","New","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HG","메타 정의만, 코드 미참조(미사용 가능)","STATUS_PROTOTYPE","Prototype","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","APPLICATION_NAME","Application","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","ATTRIBUTE7","Discontinuation of SCP","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","BASIC_APPLICATION","Application","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81_HM","META+코드연결","BASIC_CELL_CAPACITY","Cell Capacity","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81_HM","META+코드연결","BASIC_CELL_TYPE","Cell Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","BASIC_END_CUSTOMER","End Customer","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","BASIC_FINISHED_PRODUCT","Biz Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","BASIC_MODEL_CELL","Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","BASIC_MODEL_PACK","Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","BASIC_NICKNAME_CELL","NickName","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","BASIC_NICKNAME_PACK","NickName","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","BASIC_TOTAL_CAPACITY","Total Capacity","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81_HM","META+코드연결","BIZ_TYPE","Model Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","CELL_CF","GPLM Cell Conversion factor","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","CELL_MODEL","Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","CELL_MODEL_NICKNAME","NickName","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","DIVISION_ID","Division","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","GROUP_CODE1","Cell Nickname","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","GROUP_CODE2","Pack Group","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","GROUP_CODE3","Demand management","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","GROUP_CODE4","Supply management","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","GROUP_CODE5","Product level3","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","GROUP_CODE6","Product level1","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","GROUP_CODE7","Product level2","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","ITEM_ID","Production Model","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","ITEM_ID_ASSY","Assy Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","LEVEL1_GROUP","Level1 Group","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81_HM","META+코드연결","LEVEL2_CODE","Replacement  code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","MKT_DEPT","Marketing department","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","NICK_NAME","NickName","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","OPERATION_ID","Operation","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","PIC_ID","ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","PIC_NAME","Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","REMARK","Remark","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","REPLACEMENT","Replacement Y/N","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","SALES_FROM_YYYYMMDD","Effective Start","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81_HM","META+코드연결","SALES_MODEL","Sales Model","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81_HM","META+코드연결","SALES_PRIORITY","Priority","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81_HM","META+코드연결","SALES_TO_YYYYMMDD","Effective End","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81_HM","META+코드연결","SALES_VALID_YN","Use","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81_HM","META+코드연결","STATUS_ACTIVE","Active","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","STATUS_MASS","Plan","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","STATUS_NEW","New","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_HM","META+코드연결","STATUS_PROTOTYPE","Prototype","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_ST","META+코드연결","APPLICATION_NAME","Application","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_ST","META+코드연결","ATTRIBUTE7","Discontinuation of SCP","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_ST","META+코드연결","BASIC_APPLICATION","Application","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81_ST","META+코드연결","BASIC_CELL_CAPACITY","Cell Capacity","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81_ST","META+코드연결","BASIC_CELL_TYPE","Cell Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_ST","META+코드연결","BASIC_END_CUSTOMER","End Customer","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_ST","META+코드연결","BASIC_FINISHED_PRODUCT","Biz Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_ST","META+코드연결","BASIC_MODEL_CELL","Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_ST","META+코드연결","BASIC_MODEL_PACK","Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_ST","META+코드연결","BASIC_NICKNAME_CELL","NickName","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_ST","META+코드연결","BASIC_NICKNAME_PACK","NickName","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_ST","META+코드연결","BASIC_TOTAL_CAPACITY","Total Capacity","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Group Code Management - 81_ST","META+코드연결","BIZ_TYPE","Model Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_ST","META+코드연결","CELL_CF","GPLM Cell Conversion factor","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_ST","META+코드연결","CELL_MODEL","Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_ST","META+코드연결","CELL_MODEL_NICKNAME","NickName","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_ST","META+코드연결","DIVISION_ID","Division","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_ST","META+코드연결","GROUP_CODE1","Cell Nickname","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_ST","META+코드연결","GROUP_CODE2","Pack Group","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_ST","META+코드연결","GROUP_CODE3","Demand management","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_ST","META+코드연결","GROUP_CODE4","Supply management","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_ST","META+코드연결","GROUP_CODE5","Product level3","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_ST","META+코드연결","GROUP_CODE6","Product level1","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_ST","META+코드연결","GROUP_CODE7","Product level2","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Group Code Management - 81_ST","M
… (truncated, 14646 chars more — 전체는 Fact Pack CSV 참조)
```

### FILE grid_code.csv (61 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","CreateSpread","507","Group Code Management - 81","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Group Code Management - 81 ¦ Group Code Management - 81 ¦ 2 ¦ 1 ¦ 30","","","spd81 ¦ this.SHEET_NAME_81 ¦ this.SHEET_NAME_81 ¦ 2 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","CreateSpread","508","Group Code Management - 81_UC","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Group Code Management - 81_UC ¦ Group Code Management - 81_UC ¦ 2 ¦ 1 ¦ 30","","","spd81_UC ¦ this.SHEET_NAME_81_UC ¦ this.SHEET_NAME_81_UC ¦ 2 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","CreateSpread","509","Group Code Management - 81_HM","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Group Code Management - 81_HM ¦ Group Code Management - 81_HM ¦ 2 ¦ 1 ¦ 30","","","spd81_HM ¦ this.SHEET_NAME_81_HM ¦ this.SHEET_NAME_81_HM ¦ 2 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","CreateSpread","510","Group Code Management - 81_ST","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Group Code Management - 81_ST ¦ Group Code Management - 81_ST ¦ 2 ¦ 1 ¦ 30","","","spd81_ST ¦ this.SHEET_NAME_81_ST ¦ this.SHEET_NAME_81_ST ¦ 2 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","CreateSpread","511","Group Code Management - 40","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Group Code Management - 40 ¦ Group Code Management - 40 ¦ 2 ¦ 1 ¦ 30","","","spd40 ¦ this.SHEET_NAME_40 ¦ this.SHEET_NAME_40 ¦ 2 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","CreateSpread","512","Group Code Management - 82","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Group Code Management - 82 ¦ Group Code Management - 82 ¦ 2 ¦ 1 ¦ 30","","","spd82 ¦ this.SHEET_NAME_82 ¦ this.SHEET_NAME_82 ¦ 2 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","CreateSpread","513","Group Code Management","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Group Code Management ¦ Group Code Management ¦ 2 ¦ 1 ¦ 30","","","spdEtc ¦ this.SHEET_NAME_ETC ¦ this.SHEET_NAME_ETC ¦ 2 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","CreateSpread","515","Group Code Management","SHEET","GetSheetInfo","EXPR","","","","{?spd81.Name} ¦ {?spd81.ActiveSheetIndex}","","","spd81.Name ¦ spd81.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","CreateSpread","516","Group Code Management","SHEET","GetSheetInfo","EXPR","","","","{?spd81_UC.Name} ¦ {?spd81_UC.ActiveSheetIndex}","","","spd81_UC.Name ¦ spd81_UC.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","CreateSpread","517","Group Code Management","SHEET","GetSheetInfo","EXPR","","","","{?spd81_HM.Name} ¦ {?spd81_HM.ActiveSheetIndex}","","","spd81_HM.Name ¦ spd81_HM.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","CreateSpread","518","Group Code Management","SHEET","GetSheetInfo","EXPR","","","","{?spd81_ST.Name} ¦ {?spd81_ST.ActiveSheetIndex}","","","spd81_ST.Name ¦ spd81_ST.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","CreateSpread","519","Group Code Management","SHEET","GetSheetInfo","EXPR","","","","{?spd40.Name} ¦ {?spd40.ActiveSheetIndex}","","","spd40.Name ¦ spd40.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","CreateSpread","520","Group Code Management","SHEET","GetSheetInfo","EXPR","","","","{?spd82.Name} ¦ {?spd82.ActiveSheetIndex}","","","spd82.Name ¦ spd82.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","CreateSpread","521","Group Code Management","SHEET","GetSheetInfo","EXPR","","","","{?spdEtc.Name} ¦ {?spdEtc.ActiveSheetIndex}","","","spdEtc.Name ¦ spdEtc.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","CreateSpread","523","Group Code Management","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","CreateSpread","524","Group Code Management","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","CreateSpread","525","Group Code Management","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","CreateSpread","526","Group Code Management","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","CreateSpread","527","Group Code Management","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","CreateSpread","528","Group Code Management","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","CreateSpread","529","Group Code Management","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","InitSpread","542","","SHEET","InitSheet","EXPR","","","","{?_si.SheetName}","","","_si.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","InitSpread","543","","META_BUILD","SetSheetHeaderColumn","EXPR","","",""," ¦ 2","siObj,iColumnHeaderRowCount","","_si ¦ 2"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","InitSpreadEtc","548","","SHEET","InitSheet","EXPR","","","","{?siEtc.SheetName}","","","siEtc.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","InitSpreadEtc","549","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{?GetSheetInfo(spdEtc.Name, spdEtc.ActiveSheetIndex)} ¦ 2","siObj,iColumnHeaderRowCount","","siEtc ¦ 2"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","InitSpread40","554","","SHEET","InitSheet","EXPR","","","","{?si40.SheetName}","","","si40.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","InitSpread40","555","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{?GetSheetInfo(spd40.Name, spd40.ActiveSheetIndex)} ¦ 2","siObj,iColumnHeaderRowCount","","si40 ¦ 2"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","InitSpread81","604","","SHEET","InitSheet","EXPR","","","","{?si.SheetName}","","","si.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","InitSpread81","605","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:si} ¦ 2","siObj,iColumnHeaderRowCount","","si ¦ 2"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","InitSpread82","613","","SHEET","InitSheet","EXPR","","","","{?si82.SheetName}","","","si82.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","InitSpread82","614","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{?GetSheetInfo(spd82.Name, spd82.ActiveSheetIndex)} ¦ 2","siObj,iColumnHeaderRowCount","","si82 ¦ 2"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","InitSpreadMain","925","","SHEET","ChangeSheet","EXPR","","","","{?this._sheetName}","","","this._sheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","ChangeColumnTitle","1786","","OVERRIDE","set:Label","EXPR","","","","{?title}","Label","","title"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","632","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","633","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","634","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","635","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","682","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","683","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","684","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","685","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","732","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","733","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","734","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","735","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","782","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","783","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","784","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","785","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","832","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","833","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","834","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","835","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","882","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","883","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","884","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","885","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","932","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","933","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","934","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.designer.cs","SCP0080_GroupCodeManagement","InitializeComponent","935","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (3 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","AfterSaveData","955","result.Tables[0].Rows[0]","result_code","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","AfterSaveData","957","result.Tables[0].Rows[0]","result_cnt","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0080_GroupCodeManagement\SCP0080_GroupCodeManagement.cs","SCP0080_GroupCodeManagement","CheckUser","1768","x","USER_ID","Field"
```

### FILE commented_calls.csv (0 rows)
```csv
"variant","file","line","kind","candidate","key","status"
```

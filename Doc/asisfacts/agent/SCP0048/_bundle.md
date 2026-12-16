# SCP0048 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.csproj | 564 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.csproj | 606 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.csproj | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.csproj | 1775 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.csproj | 496 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| event:clbDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | 195 | biz:CommonData.CommonDataList [code=PlantSiteByDivision] | BIZ_MATCH |  |
| button:FindButton | FindButton > FindData | 339 | DM_H.SCM0002_GET_ITEM_BY_DIVISION_POPUPEx | MATCH | SP SCM0002_GET_ITEM_BY_DIVISION_POPUPEx |
| button:FindButton | FindButton > FindData | 371 | SCP.SCP0048_GET_ProjectRoute_Warranty | MATCH | SP SCP0048_GET_PROJECTROUTE_WARRANTY |
| button:FindButton | FindButton > FindData > InitSpread > GetSpdTitle | 422 | DM_H.DM0000_GET_COMMON_SPREAD_TITLE | MATCH | SP DM0000_GET_COMMON_SPREAD_TITLE |
| button:SaveButton | SaveButton > SaveData > FindData | 371 | SCP.SCP0048_GET_ProjectRoute_Warranty | MATCH | SP SCP0048_GET_PROJECTROUTE_WARRANTY |
| button:SaveButton | SaveButton > SaveData | 598 | SCP.SCP0048_SAVE_PROJECTROUTE_Warranty | MATCH | SP SCP0048_SAVE_PROJECTROUTE_WARRANTY |
| event:this.btnButtonList.UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected > FindData | 339 | DM_H.SCM0002_GET_ITEM_BY_DIVISION_POPUPEx | MATCH | SP SCM0002_GET_ITEM_BY_DIVISION_POPUPEx |
| event:this.btnButtonList.UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected > FindData > InitSpread > GetSpdTitle | 422 | DM_H.DM0000_GET_COMMON_SPREAD_TITLE | MATCH | SP DM0000_GET_COMMON_SPREAD_TITLE |
| event:this.clbDivision.SelectedIndexChanged | clbDivision_SelectedIndexChanged > GetDivisionbyScmSite | 515 | SCM.SCM0001_GET_SITE_BY_DIVISION | MATCH | SP SCM0001_GET_SITE_BY_DIVISION |
| event:this.Load | Form_Load > InitControls | 162 | biz:CommonData.YesOrNo | BIZ_MATCH |  |
| event:this.Load | Form_Load > InitControls | 164 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| event:this.Load | Form_Load > InitControls | 169 | biz:CommonData.CommonDataList [code=PERIOD_ \|\| PERIOD_DEFAULT] | BIZ_MATCH |  |
| event:this.Load | Form_Load > InitControls > SetChangedControl | 195 | biz:CommonData.CommonDataList [code=PlantSiteByDivision] | BIZ_MATCH |  |
| event:this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | 422 | DM_H.DM0000_GET_COMMON_SPREAD_TITLE | MATCH | SP DM0000_GET_COMMON_SPREAD_TITLE |
| event:this.Load | Form_Load > InitControls > SetChangedPeriod | 427 | biz:CommonData.CommonDataList [code=PERIOD_{p:value} \|\| PERIOD_DEFAULT] | BIZ_MATCH |  |
| event:this.txtItemID.KeyDown | txtItemID_KeyDown > FindButton > FindData | 339 | DM_H.SCM0002_GET_ITEM_BY_DIVISION_POPUPEx | MATCH | SP SCM0002_GET_ITEM_BY_DIVISION_POPUPEx |
| event:this.txtItemID.KeyDown | txtItemID_KeyDown > FindButton > FindData > InitSpread > GetSpdTitle | 422 | DM_H.DM0000_GET_COMMON_SPREAD_TITLE | MATCH | SP DM0000_GET_COMMON_SPREAD_TITLE |
| unreached:(진입점 미연결) | <field:dtYesOrNo> | 47 | biz:CommonData.YesOrNo | BIZ_MATCH |  |
| unreached:(진입점 미연결) | GetDivision | 501 | SCM.SCM0001_GET_DIVISION | MATCH | SP SCM0001_GET_DIVISION |
| unreached:(진입점 미연결) | GetTeambyDivision | 532 | SCM.SCM0001_GET_TEAM_BY_DIVISION | MATCH | SP SCM0001_GET_TEAM_BY_DIVISION |
| unreached:(진입점 미연결) | GetEndCustomerbyDivision | 546 | SCM.SCM0001_GET_CUSTOMER_BY_DIVISION | MATCH | SP SCM0001_GET_CUSTOMER_BY_DIVISION |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH | 1 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER, UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |
| biz:CommonData.CommonDataList [code=PERIOD_ \|\| PERIOD_DEFAULT] | BIZ_MATCH | 1 |  |  |  |
| biz:CommonData.CommonDataList [code=PERIOD_{p:value} \|\| PERIOD_DEFAULT] | BIZ_MATCH | 1 |  |  |  |
| biz:CommonData.CommonDataList [code=PlantSiteByDivision] | BIZ_MATCH | 1 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_MST_SITE, UP_FX_GetCommonDataList:REF:STRING_SPLIT, UP_FX_GetCommonDataList_SCP:SELECT:SCM_MST_SITE, UP_FX_GetCommonDataList_SCP:REF:STRING_SPLIT |
| biz:CommonData.YesOrNo | BIZ_MATCH | 2 |  |  |  |
| DM_H.DM0000_GET_COMMON_SPREAD_TITLE | MATCH | 1 | SP DM0000_GET_COMMON_SPREAD_TITLE | EXEC:DM0000_GET_COMMON_SPREAD_TITLE, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_MST_SHEET_COLUMNS |  |
| DM_H.SCM0002_GET_ITEM_BY_DIVISION_POPUPEx | MATCH | 1 | SP SCM0002_GET_ITEM_BY_DIVISION_POPUPEx | EXEC:SCM0002_GET_ITEM_BY_DIVISION_POPUPEX, SELECT:SCM_MST_DIVISION, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_PROJECT, SELECT:SCM_MST_SITE, SELECT:DM_MST_ITEM_SINGLE_V, SELECT:SCM_MST_SSO_USER_INFO, SELECT:SCM_MST_SSO_DEPT_INFO, REF:STRING_SPLIT, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, REF:UF_FX_STRING_SPLITFORIN, REF:UF_FX_STRING_SPLIT, SELECT:SPLIT |  |
| SCM.SCM0001_GET_CUSTOMER_BY_DIVISION | MATCH | 1 | SP SCM0001_GET_CUSTOMER_BY_DIVISION | EXEC:SCM0001_GET_CUSTOMER_BY_DIVISION, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SSO_DEPT_INFO, REF:VALUE, REF:NODES |  |
| SCM.SCM0001_GET_DIVISION | MATCH | 1 | SP SCM0001_GET_DIVISION | EXEC:SCM0001_GET_DIVISION, SELECT:SCM_MST_DIVISION |  |
| SCM.SCM0001_GET_SITE_BY_DIVISION | MATCH | 1 | SP SCM0001_GET_SITE_BY_DIVISION | EXEC:SCM0001_GET_SITE_BY_DIVISION, SELECT:SCM_MST_SITE, REF:VALUE, REF:NODES |  |
| SCM.SCM0001_GET_TEAM_BY_DIVISION | MATCH | 1 | SP SCM0001_GET_TEAM_BY_DIVISION | EXEC:SCM0001_GET_TEAM_BY_DIVISION, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SSO_DEPT_INFO, REF:VALUE, REF:NODES |  |
| SCP.SCP0048_GET_ProjectRoute_Warranty | MATCH | 1 | SP SCP0048_GET_PROJECTROUTE_WARRANTY | EXEC:SCP0048_GET_PROJECTROUTE_WARRANTY, REF:FN_CHAR_TO_DATE, REF:FN_GET_ITEM_NICKNAME, SELECT:SCP_MST_TACT_TIME, SELECT:SCM_MST_LINE_SN, REF:STRING_SPLIT, SELECT:SCP_MST_OUTSOURCING_CAPA, SELECT:SCP_MST_TACT_TIME_OSP, SELECT:SCM_MST_LINE_OSP, SELECT:SCM_MST_SITE_ITEM_PRIORITY, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_DIVISION, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_PROJECT |  |
| SCP.SCP0048_SAVE_PROJECTROUTE_Warranty | MATCH | 1 | SP SCP0048_SAVE_PROJECTROUTE_WARRANTY | EXEC:SCP0048_SAVE_PROJECTROUTE_WARRANTY, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCM_MST_SITE_ITEM, EXEC:PR_SCM_MST_SITE_ITEM_HIST, EXEC:PR_SCM_MST_SITE_ITEM_PRIORITY_HIST, MERGE:SCM_MST_SITE_ITEM, UPDATE:SCM_MST_SITE_ITEM_PRIORITY, INSERT:SCM_MST_SITE_ITEM_PRIORITY, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCM_MST_SITE_ITEM_H, INSERT:SCM_MST_SITE_ITEM_PRIORITY_H |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| InitControls | UserInfoContext.Current | NowGroupID |
| spdMain_Change | drs[0] | nick_name |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| GetCheckedListValue | InitControls:222, InitControls:227, FindData:341, SetChangedControl:193, FindData:352, FindData:353, FindData:354, InsertRow:457 | CString.GetCheckedListValue | CODE |
| GetSpdTitle | InitSpread:268 | SpreadInfo.GetSpdTitle | COLUMN_NAME, SORT_ORDER_NO |
| CreateSheetHeaderColumn | InitSpread:269 | SpreadInfo.CreateSheetHeaderColumn | CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, LARGE_CLASS_LABEL_NAME, PROGRAM_ID, SHEET_NAME, SMALL_CLASS_LABEL_NAME, UPPERCASE_APPLY_FLAG, VALID_YN |
| DataBind | InitControls:162 | UsrComboBox.DataBind | CODE, NAME |
| SetSheetHeaderColumn | InitSpread:217 | SpreadInfo.SetSheetHeaderColumn | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |
| SaveData | SaveButton:240 | PersonalSettingPopup.SaveData | DefaultGroupID, Default_GroupID, Language, TimeZone, USER_ID |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this.txtItemID | KeyDown | txtItemID_KeyDown | InitializeComponent:130 |
| this.clbDivision | SelectedIndexChanged | clbDivision_SelectedIndexChanged | InitializeComponent:170 |
| this.btnButtonList | UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected | InitializeComponent:264 |
| this.spdMain | CellDoubleClick | spdMain_CellDoubleClick | InitializeComponent:504 |
| this | Load | Form_Load | .ctor:156 |
| this | Load | Form_Load | .ctor:118 |
| cboOperationGroup | SelectedIndexChanged | cboOperationGroup_SelectedIndexChanged | InitEvent:146 |
| dsdm | Changed | spdMain_Change | InitEvent:150 |
| clbDivision | SelectedIndexChanged | ClbDivision_SelectedIndexChanged | InitControls:171 |
| this.btnItemId | Click | btnItemId_Click | InitControls:173 |
| spdMain | CellClick | SpdMain_CellClick | InitControls:175 |
| spdMain | CellDoubleClick | spdMain_CellDoubleClick | InitControls:176 |
| dsdm | Changed | spdMain_Change | SpdMain_ClipboardPasted:703 |
| dsdm | Changed | spdMain_Change | SpdMain_ClipboardPasted:714 |
| dsdm | Changed | spdMain_Change | SpdMain_CellClick:967 |
| dsdm | Changed | spdMain_Change | SpdMain_CellClick:1008 |

## 6. 컨트롤 (44개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 13 | layoutControlItem1, lblDivision, Team, lblDivision2, lblScmSite, lblProject, layoutControlItem2, layoutControlItem2, layoutControlItem11, layoutControlItem9, layoutControlItem1, layoutControlItem3, layoutControlItem4 |
| UsrCheckedList | 6 | clbDivision, clbScmSite, clbTeam, clbEndCustomer, clbPlantSite, clbDivision |
| UsrLayoutControl | 4 | usrLayoutControl1, usrLayoutControl2, usrLayoutControl1, usrLayoutControl2 |
| LayoutControlGroup | 4 | layoutControlGroup1, layoutControlGroup2, layoutControlGroup1, layoutControlGroup2 |
| EmptySpaceItem | 3 | emptySpaceItem2, emptySpaceItem1, emptySpaceItem1 |
| UsrConditionPanel | 2 | usrConditionPanel1, usrConditionPanel1 |
| TextBox | 2 | txtItemID, txtItemId |
| FpSpread | 2 | spdMain, spdMain |
| SheetView | 2 | spdMain_Sheet1, spdMain_Sheet1 |
| UsrButtonList | 1 | btnButtonList |
| UsrMultiLineEditor | 1 | txtProject |
| UsrComboBox | 1 | cboValid |
| UsrButton | 1 | btnItemId |
| UsrCombo | 1 | cboOperationGroup |
| ImageList | 1 | imageList1 |

## 7. 확인 필요 (0건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 6 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 31 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.TB_FX_Favorite | 2 | dbmeta_dbo_TB_FX_Favorite.csv |
| dbo.TB_FX_GroupMenuAuth | 4 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| dbo.TB_FX_MenuItemInfo | 1 | dbmeta_dbo_TB_FX_MenuItemInfo.csv |
| dbo.TB_FX_ProgramInfo | 1 | dbmeta_dbo_TB_FX_ProgramInfo.csv |
| dbo.TB_FX_SearchCondition | 8 | dbmeta_dbo_TB_FX_SearchCondition.csv |

## 9. 주석/비활성 처리된 호출 (1건, 활성 집계 제외)
| 줄 | 값 | 상태 |
|---:|---|---|
| 502 | DM.Get_Division | commented:NOT_IN_FOXQUERY |

## 10. Division별 Grid 정의 (메타 규칙 전개, 상세 grid_rule.csv)
규칙: DIVISION_ID 빈값=전체 / VISIBLE_FLAG·VALID_YN='Y' / USER_SELECTABLE_FLAG='N'=필수 / DEFAULT_FLAG='Y'=기본 / 그 외=선택. 셀 값은 `필수+기본/선택` 컬럼 수.

| 테이블 | 프로그램 | 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCM_MST_SHEET_COLUMNS | SCP0048 | Main | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 |

실제 SP 실행 결과와 매칭되는 시트가 없습니다 (grid 단계 미실행 또는 시트명 불일치).

## 11. 코드로 정의된 Grid — 구성 방식: **META(프레임워크) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: ItemPopup, Main
- 메타 컬럼 생성 호출(프레임워크): CreateSheetHeaderColumn@InitSpread:269, SetSheetHeaderColumn@InitSpread:217

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| InitializeComponent |  | 520 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 521 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 522 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 523 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |
| InitializeComponent |  | 406 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 407 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 408 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 409 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Main | META+코드연결 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (14 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.cs","SCP0048_ItembyDivisionPopupEx","FindData","339","ctor","fox","DM_H.SCM0002_GET_ITEM_BY_DIVISION_POPUPEx","DM_H.SCM0002_GET_ITEM_BY_DIVISION_POPUPEx","MATCH","SP SCM0002_GET_ITEM_BY_DIVISION_POPUPEx","EXEC:SCM0002_GET_ITEM_BY_DIVISION_POPUPEX, SELECT:SCM_MST_DIVISION, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_PROJECT, SELECT:SCM_MST_SITE, SELECT:DM_MST_ITEM_SINGLE_V, SELECT:SCM_MST_SSO_USER_INFO, SELECT:SCM_MST_SSO_DEPT_INFO, REF:STRING_SPLIT, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, REF:UF_FX_STRING_SPLITFORIN, REF:UF_FX_STRING_SPLIT, SELECT:SPLIT","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.cs","SCP0048_ItembyDivisionPopupEx","GetSpdTitle","422","ctor","fox","DM_H.DM0000_GET_COMMON_SPREAD_TITLE","DM_H.DM0000_GET_COMMON_SPREAD_TITLE","MATCH","SP DM0000_GET_COMMON_SPREAD_TITLE","EXEC:DM0000_GET_COMMON_SPREAD_TITLE, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_MST_SHEET_COLUMNS","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.cs","SCP0048_ItembyDivisionPopupEx","GetDivision","501","ctor","fox","SCM.SCM0001_GET_DIVISION","SCM.SCM0001_GET_DIVISION","MATCH","SP SCM0001_GET_DIVISION","EXEC:SCM0001_GET_DIVISION, SELECT:SCM_MST_DIVISION","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.cs","SCP0048_ItembyDivisionPopupEx","GetDivisionbyScmSite","515","ctor","fox","SCM.SCM0001_GET_SITE_BY_DIVISION","SCM.SCM0001_GET_SITE_BY_DIVISION","MATCH","SP SCM0001_GET_SITE_BY_DIVISION","EXEC:SCM0001_GET_SITE_BY_DIVISION, SELECT:SCM_MST_SITE, REF:VALUE, REF:NODES","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.cs","SCP0048_ItembyDivisionPopupEx","GetTeambyDivision","532","ctor","fox","SCM.SCM0001_GET_TEAM_BY_DIVISION","SCM.SCM0001_GET_TEAM_BY_DIVISION","MATCH","SP SCM0001_GET_TEAM_BY_DIVISION","EXEC:SCM0001_GET_TEAM_BY_DIVISION, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SSO_DEPT_INFO, REF:VALUE, REF:NODES","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.cs","SCP0048_ItembyDivisionPopupEx","GetEndCustomerbyDivision","546","ctor","fox","SCM.SCM0001_GET_CUSTOMER_BY_DIVISION","SCM.SCM0001_GET_CUSTOMER_BY_DIVISION","MATCH","SP SCM0001_GET_CUSTOMER_BY_DIVISION","EXEC:SCM0001_GET_CUSTOMER_BY_DIVISION, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SSO_DEPT_INFO, REF:VALUE, REF:NODES","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","<field:dtYesOrNo>","47","derived","biz","CommonData.YesOrNo","biz:CommonData.YesOrNo","BIZ_MATCH","","","Data.Common[case Type.YesOrNo:Type.YesOrNo] > Data.CallBizData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","InitControls","162","derived","biz","CommonData.YesOrNo","biz:CommonData.YesOrNo","BIZ_MATCH","","","UsrComboBox.DataBind[case Type.YesOrNo:Type.YesOrNo] > Data.Common[case param:Type.YesOrNo] > Data.CallBizData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","InitControls","164","derived","biz","CommonData.CommonDataList [code=LookupCommon]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.LookupCommon:Type.LookupCommon] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","InitControls","169","derived","biz","CommonData.CommonDataList [code=PERIOD_ || PERIOD_DEFAULT]","biz:CommonData.CommonDataList","BIZ_MATCH","","","SCP0048_ProjectRoute_Warranty.SetChangedPeriod > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","SetChangedControl","195","derived","biz","CommonData.CommonDataList [code=PlantSiteByDivision]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.PlantSiteByDivision:Type.PlantSiteByDivision] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","FindData","371","ctor","fox","SCP.SCP0048_GET_ProjectRoute_Warranty","SCP.SCP0048_GET_ProjectRoute_Warranty","MATCH","SP SCP0048_GET_PROJECTROUTE_WARRANTY","EXEC:SCP0048_GET_PROJECTROUTE_WARRANTY, REF:FN_CHAR_TO_DATE, REF:FN_GET_ITEM_NICKNAME, SELECT:SCP_MST_TACT_TIME, SELECT:SCM_MST_LINE_SN, REF:STRING_SPLIT, SELECT:SCP_MST_OUTSOURCING_CAPA, SELECT:SCP_MST_TACT_TIME_OSP, SELECT:SCM_MST_LINE_OSP, SELECT:SCM_MST_SITE_ITEM_PRIORITY, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_DIVISION, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_PROJECT","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","SetChangedPeriod","427","derived","biz","CommonData.CommonDataList [code=PERIOD_{p:value} || PERIOD_DEFAULT]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","SaveData","598","ctor","fox","SCP.SCP0048_SAVE_PROJECTROUTE_Warranty","SCP.SCP0048_SAVE_PROJECTROUTE_Warranty","MATCH","SP SCP0048_SAVE_PROJECTROUTE_WARRANTY","EXEC:SCP0048_SAVE_PROJECTROUTE_WARRANTY, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCM_MST_SITE_ITEM, EXEC:PR_SCM_MST_SITE_ITEM_HIST, EXEC:PR_SCM_MST_SITE_ITEM_PRIORITY_HIST, MERGE:SCM_MST_SITE_ITEM, UPDATE:SCM_MST_SITE_ITEM_PRIORITY, INSERT:SCM_MST_SITE_ITEM_PRIORITY, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCM_MST_SITE_ITEM_H, INSERT:SCM_MST_SITE_ITEM_PRIORITY_H","",""
```

### FILE flow.csv (21 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.cs","SCP0048_ItembyDivisionPopupEx","event","this.txtItemID.KeyDown","txtItemID_KeyDown > FindButton > FindData","FindData","339","DM_H.SCM0002_GET_ITEM_BY_DIVISION_POPUPEx","MATCH","SP SCM0002_GET_ITEM_BY_DIVISION_POPUPEx","EXEC:SCM0002_GET_ITEM_BY_DIVISION_POPUPEX, SELECT:SCM_MST_DIVISION, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_PROJECT, SELECT:SCM_MST_SITE, SELECT:DM_MST_ITEM_SINGLE_V, SELECT:SCM_MST_SSO_USER_INFO, SELECT:SCM_MST_SSO_DEPT_INFO, REF:STRING_SPLIT, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, REF:UF_FX_STRING_SPLITFORIN, REF:UF_FX_STRING_SPLIT, SELECT:SPLIT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.cs","SCP0048_ItembyDivisionPopupEx","event","this.txtItemID.KeyDown","txtItemID_KeyDown > FindButton > FindData > InitSpread > GetSpdTitle","GetSpdTitle","422","DM_H.DM0000_GET_COMMON_SPREAD_TITLE","MATCH","SP DM0000_GET_COMMON_SPREAD_TITLE","EXEC:DM0000_GET_COMMON_SPREAD_TITLE, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_MST_SHEET_COLUMNS"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.cs","SCP0048_ItembyDivisionPopupEx","event","this.clbDivision.SelectedIndexChanged","clbDivision_SelectedIndexChanged > GetDivisionbyScmSite","GetDivisionbyScmSite","515","SCM.SCM0001_GET_SITE_BY_DIVISION","MATCH","SP SCM0001_GET_SITE_BY_DIVISION","EXEC:SCM0001_GET_SITE_BY_DIVISION, SELECT:SCM_MST_SITE, REF:VALUE, REF:NODES"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.cs","SCP0048_ItembyDivisionPopupEx","event","this.btnButtonList.UsrButtonList_Click_Detected","btnButtonList_UsrButtonList_Click_Detected > FindData","FindData","339","DM_H.SCM0002_GET_ITEM_BY_DIVISION_POPUPEx","MATCH","SP SCM0002_GET_ITEM_BY_DIVISION_POPUPEx","EXEC:SCM0002_GET_ITEM_BY_DIVISION_POPUPEX, SELECT:SCM_MST_DIVISION, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_PROJECT, SELECT:SCM_MST_SITE, SELECT:DM_MST_ITEM_SINGLE_V, SELECT:SCM_MST_SSO_USER_INFO, SELECT:SCM_MST_SSO_DEPT_INFO, REF:STRING_SPLIT, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, REF:UF_FX_STRING_SPLITFORIN, REF:UF_FX_STRING_SPLIT, SELECT:SPLIT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.cs","SCP0048_ItembyDivisionPopupEx","event","this.btnButtonList.UsrButtonList_Click_Detected","btnButtonList_UsrButtonList_Click_Detected > FindData > InitSpread > GetSpdTitle","GetSpdTitle","422","DM_H.DM0000_GET_COMMON_SPREAD_TITLE","MATCH","SP DM0000_GET_COMMON_SPREAD_TITLE","EXEC:DM0000_GET_COMMON_SPREAD_TITLE, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_MST_SHEET_COLUMNS"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.cs","SCP0048_ItembyDivisionPopupEx","event","this.Load","Form_Load > CreateSpread > InitSpread > GetSpdTitle","GetSpdTitle","422","DM_H.DM0000_GET_COMMON_SPREAD_TITLE","MATCH","SP DM0000_GET_COMMON_SPREAD_TITLE","EXEC:DM0000_GET_COMMON_SPREAD_TITLE, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_MST_SHEET_COLUMNS"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.cs","SCP0048_ItembyDivisionPopupEx","button","FindButton","FindButton > FindData","FindData","339","DM_H.SCM0002_GET_ITEM_BY_DIVISION_POPUPEx","MATCH","SP SCM0002_GET_ITEM_BY_DIVISION_POPUPEx","EXEC:SCM0002_GET_ITEM_BY_DIVISION_POPUPEX, SELECT:SCM_MST_DIVISION, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_PROJECT, SELECT:SCM_MST_SITE, SELECT:DM_MST_ITEM_SINGLE_V, SELECT:SCM_MST_SSO_USER_INFO, SELECT:SCM_MST_SSO_DEPT_INFO, REF:STRING_SPLIT, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, REF:UF_FX_STRING_SPLITFORIN, REF:UF_FX_STRING_SPLIT, SELECT:SPLIT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.cs","SCP0048_ItembyDivisionPopupEx","button","FindButton","FindButton > FindData > InitSpread > GetSpdTitle","GetSpdTitle","422","DM_H.DM0000_GET_COMMON_SPREAD_TITLE","MATCH","SP DM0000_GET_COMMON_SPREAD_TITLE","EXEC:DM0000_GET_COMMON_SPREAD_TITLE, SELECT:SCM_MST_TITLESET_USER, SELECT:SCM_MST_SHEET_COLUMNS"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.cs","SCP0048_ItembyDivisionPopupEx","unreached","(진입점 미연결)","GetDivision","GetDivision","501","SCM.SCM0001_GET_DIVISION","MATCH","SP SCM0001_GET_DIVISION","EXEC:SCM0001_GET_DIVISION, SELECT:SCM_MST_DIVISION"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.cs","SCP0048_ItembyDivisionPopupEx","unreached","(진입점 미연결)","GetTeambyDivision","GetTeambyDivision","532","SCM.SCM0001_GET_TEAM_BY_DIVISION","MATCH","SP SCM0001_GET_TEAM_BY_DIVISION","EXEC:SCM0001_GET_TEAM_BY_DIVISION, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SSO_DEPT_INFO, REF:VALUE, REF:NODES"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.cs","SCP0048_ItembyDivisionPopupEx","unreached","(진입점 미연결)","GetEndCustomerbyDivision","GetEndCustomerbyDivision","546","SCM.SCM0001_GET_CUSTOMER_BY_DIVISION","MATCH","SP SCM0001_GET_CUSTOMER_BY_DIVISION","EXEC:SCM0001_GET_CUSTOMER_BY_DIVISION, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SSO_DEPT_INFO, REF:VALUE, REF:NODES"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","event","this.Load","Form_Load > InitControls","InitControls","164","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","event","this.Load","Form_Load > InitControls","InitControls","169","biz:CommonData.CommonDataList [code=PERIOD_ || PERIOD_DEFAULT]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","event","this.Load","Form_Load > InitControls","InitControls","162","biz:CommonData.YesOrNo","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","event","this.Load","Form_Load > InitControls > SetChangedPeriod","SetChangedPeriod","427","biz:CommonData.CommonDataList [code=PERIOD_{p:value} || PERIOD_DEFAULT]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","event","this.Load","Form_Load > InitControls > SetChangedControl","SetChangedControl","195","biz:CommonData.CommonDataList [code=PlantSiteByDivision]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","event","clbDivision.SelectedIndexChanged","ClbDivision_SelectedIndexChanged > SetChangedControl","SetChangedControl","195","biz:CommonData.CommonDataList [code=PlantSiteByDivision]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","button","FindButton","FindButton > FindData","FindData","371","SCP.SCP0048_GET_ProjectRoute_Warranty","MATCH","SP SCP0048_GET_PROJECTROUTE_WARRANTY","EXEC:SCP0048_GET_PROJECTROUTE_WARRANTY, REF:FN_CHAR_TO_DATE, REF:FN_GET_ITEM_NICKNAME, SELECT:SCP_MST_TACT_TIME, SELECT:SCM_MST_LINE_SN, REF:STRING_SPLIT, SELECT:SCP_MST_OUTSOURCING_CAPA, SELECT:SCP_MST_TACT_TIME_OSP, SELECT:SCM_MST_LINE_OSP, SELECT:SCM_MST_SITE_ITEM_PRIORITY, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_DIVISION, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_PROJECT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","button","SaveButton","SaveButton > SaveData","SaveData","598","SCP.SCP0048_SAVE_PROJECTROUTE_Warranty","MATCH","SP SCP0048_SAVE_PROJECTROUTE_WARRANTY","EXEC:SCP0048_SAVE_PROJECTROUTE_WARRANTY, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCM_MST_SITE_ITEM, EXEC:PR_SCM_MST_SITE_ITEM_HIST, EXEC:PR_SCM_MST_SITE_ITEM_PRIORITY_HIST, MERGE:SCM_MST_SITE_ITEM, UPDATE:SCM_MST_SITE_ITEM_PRIORITY, INSERT:SCM_MST_SITE_ITEM_PRIORITY, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCM_MST_SITE_ITEM_H, INSERT:SCM_MST_SITE_ITEM_PRIORITY_H"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","button","SaveButton","SaveButton > SaveData > FindData","FindData","371","SCP.SCP0048_GET_ProjectRoute_Warranty","MATCH","SP SCP0048_GET_PROJECTROUTE_WARRANTY","EXEC:SCP0048_GET_PROJECTROUTE_WARRANTY, REF:FN_CHAR_TO_DATE, REF:FN_GET_ITEM_NICKNAME, SELECT:SCP_MST_TACT_TIME, SELECT:SCM_MST_LINE_SN, REF:STRING_SPLIT, SELECT:SCP_MST_OUTSOURCING_CAPA, SELECT:SCP_MST_TACT_TIME_OSP, SELECT:SCM_MST_LINE_OSP, SELECT:SCM_MST_SITE_ITEM_PRIORITY, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_MST_DIVISION, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_PROJECT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","unreached","(진입점 미연결)","<field:dtYesOrNo>","<field:dtYesOrNo>","47","biz:CommonData.YesOrNo","BIZ_MATCH","",""
```

### FILE events.csv (16 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","130","this.txtItemID","KeyDown","txtItemID_KeyDown","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","170","this.clbDivision","SelectedIndexChanged","clbDivision_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","264","this.btnButtonList","UsrButtonList_Click_Detected","btnButtonList_UsrButtonList_Click_Detected","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","504","this.spdMain","CellDoubleClick","spdMain_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.cs","SCP0048_ItembyDivisionPopupEx",".ctor","156","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty",".ctor","118","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","InitEvent","146","cboOperationGroup","SelectedIndexChanged","cboOperationGroup_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","InitEvent","150","dsdm","Changed","spdMain_Change","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","InitControls","171","clbDivision","SelectedIndexChanged","ClbDivision_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","InitControls","173","this.btnItemId","Click","btnItemId_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","InitControls","175","spdMain","CellClick","SpdMain_CellClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","InitControls","176","spdMain","CellDoubleClick","spdMain_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","SpdMain_ClipboardPasted","703","dsdm","Changed","spdMain_Change","-="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","SpdMain_ClipboardPasted","714","dsdm","Changed","spdMain_Change","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","SpdMain_CellClick","967","dsdm","Changed","spdMain_Change","-="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","SpdMain_CellClick","1008","dsdm","Changed","spdMain_Change","+="
```

### FILE controls.csv (44 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","usrLayoutControl1","GSCM.Windows.Forms.Controls.UsrLayoutControl","","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","layoutControlGroup1","DevExpress.XtraLayout.LayoutControlGroup","","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","txtItemID","System.Windows.Forms.TextBox","usrLayoutControl2","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","clbDivision","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","clbScmSite","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","btnButtonList","GSCM.Windows.Forms.Controls.UsrButtonList","usrLayoutControl2","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","txtProject","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","clbTeam","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","clbEndCustomer","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","layoutControlItem1","DevExpress.XtraLayout.LayoutControlItem","","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","lblDivision","DevExpress.XtraLayout.LayoutControlItem","","49"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","emptySpaceItem2","DevExpress.XtraLayout.EmptySpaceItem","","50"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","51"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","Team","DevExpress.XtraLayout.LayoutControlItem","","52"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","lblDivision2","DevExpress.XtraLayout.LayoutControlItem","","53"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","lblScmSite","DevExpress.XtraLayout.LayoutControlItem","","54"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","lblProject","DevExpress.XtraLayout.LayoutControlItem","","55"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","layoutControlItem2","DevExpress.XtraLayout.LayoutControlItem","","56"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","spdMain","FarPoint.Win.Spread.FpSpread","this","57"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","58"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","usrLayoutControl1","GSCM.Windows.Forms.Controls.UsrLayoutControl","","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","layoutControlGroup1","DevExpress.XtraLayout.LayoutControlGroup","","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","cboValid","GSCM.Windows.Forms.Controls.UsrComboBox","usrLayoutControl2","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","clbPlantSite","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","btnItemId","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","cboOperationGroup","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","txtItemId","System.Windows.Forms.TextBox","usrLayoutControl2","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","clbDivision","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","layoutControlItem2","DevExpress.XtraLayout.LayoutControlItem","","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","layoutControlItem11","DevExpress.XtraLayout.LayoutControlItem","","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","layoutControlItem9","DevExpress.XtraLayout.LayoutControlItem","","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","layoutControlItem1","DevExpress.XtraLayout.LayoutControlItem","","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","layoutControlItem3","DevExpress.XtraLayout.LayoutControlItem","","49"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","layoutControlItem4","DevExpress.XtraLayout.LayoutControlItem","","50"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","spdMain","FarPoint.Win.Spread.FpSpread","this","51"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","52"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","imageList1","System.Windows.Forms.ImageList","","53"
```

### FILE props.csv (85 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","81","usrLayoutControl1","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","85","usrLayoutControl1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","94","layoutControlGroup1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","99","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","102","usrConditionPanel1","Size","new System.Drawing.Size(1384, 65)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","104","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","116","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","120","usrLayoutControl2","Size","new System.Drawing.Size(1384, 65)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","122","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","128","txtItemID","Size","new System.Drawing.Size(331, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","164","clbDivision","Size","new System.Drawing.Size(263, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","204","clbScmSite","Size","new System.Drawing.Size(250, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","239","btnButtonList","Size","new System.Drawing.Size(239, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","296","txtProject","Size","new System.Drawing.Size(368, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","332","clbTeam","Size","new System.Drawing.Size(376, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","371","clbEndCustomer","Size","new System.Drawing.Size(284, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","394","layoutControlGroup2","Size","new System.Drawing.Size(1384, 78)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","399","layoutControlItem1","Control","this.btnButtonList"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","402","layoutControlItem1","Size","new System.Drawing.Size(243, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","408","lblDivision","Control","this.clbDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","412","lblDivision","Size","new System.Drawing.Size(319, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","413","lblDivision","Text","""Division"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","423","emptySpaceItem2","Size","new System.Drawing.Size(243, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","431","emptySpaceItem1","Size","new System.Drawing.Size(1364, 10)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","436","Team","Control","this.clbTeam"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","441","Team","Size","new System.Drawing.Size(424, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","448","lblDivision2","Control","this.clbEndCustomer"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","453","lblDivision2","Size","new System.Drawing.Size(378, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","454","lblDivision2","Text","""End Customer"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","461","lblScmSite","Control","this.clbScmSite"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","465","lblScmSite","Size","new System.Drawing.Size(319, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","466","lblScmSite","Text","""Sales Site"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","473","lblProject","Control","this.txtProject"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","478","lblProject","Size","new System.Drawing.Size(424, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","479","lblProject","Text","""Project"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","486","layoutControlItem2","Control","this.txtItemID"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","490","layoutControlItem2","Size","new System.Drawing.Size(378, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","491","layoutControlItem2","Text","""Model"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","497","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","502","spdMain","Size","new System.Drawing.Size(1384, 405)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","554","this","Text","""Model by DivisionPopup"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.cs","SCP0048_ItembyDivisionPopupEx","InitControls","237","txtItemID","Text","sItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.cs","SCP0048_ItembyDivisionPopupEx","InitControls","242","clbDivision","Enabled","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.cs","SCP0048_ItembyDivisionPopupEx","InitControls","243","txtProject","Enabled","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.cs","SCP0048_ItembyDivisionPopupEx","InitControls","244","clbScmSite","Enabled","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.cs","SCP0048_ItembyDivisionPopupEx","InitControls","245","clbTeam","Enabled","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.cs","SCP0048_ItembyDivisionPopupEx","InitControls","246","clbEndCustomer","Enabled","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","76","usrLayoutControl1","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","80","usrLayoutControl1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","89","layoutControlGroup1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","94","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","97","usrConditionPanel1","Size","new System.Drawing.Size(1093, 48)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","99","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","110","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","114","usrLayoutControl2","Size","new System.Drawing.Size(1093, 48)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","116","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","125","cboValid","Size","new System.Drawing.Size(67, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","160","clbPlantSite","Size","new System.Drawing.Size(161, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","196","btnItemId","Size","new System.Drawing.Size(39, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","234","cboOperationGroup","Size","new System.Drawing.Size(84, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","242","txtItemId","Size","new System.Drawing.Size(189, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","277","clbDivision","Size","new System.Drawing.Size(140, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","298","layoutControlGroup2","Size","new System.Drawing.Size(1093, 49)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","303","layoutControlItem2","Control","this.clbPlantSite"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","306","layoutControlItem2","Size","new System.Drawing.Size(222, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","307","layoutControlItem2","Text","""Plant Site"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","314","layoutControlItem11","Control","this.btnItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","320","layoutControlItem11","Size","new System.Drawing.Size(43, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","329","layoutControlItem9","Control","this.cboValid"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","332","layoutControlItem9","Size","new System.Drawing.Size(101, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","333","layoutControlItem9","Text","""Valid"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","343","emptySpaceItem1","Size","new System.Drawing.Size(107, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","348","layoutControlItem1","Control","this.cboOperationGroup"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","352","layoutControlItem1","Size","new System.Drawing.Size(184, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","353","layoutControlItem1","Text","""Operation Group"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","361","layoutControlItem3","Control","this.txtItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","365","layoutControlItem3","Size","new System.Drawing.Size(228, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","366","layoutControlItem3","Text","""Model"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","371","layoutControlItem4","Control","this.clbDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","375","layoutControlItem4","Size","new System.Drawing.Size(188, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","376","layoutControlItem4","Text","""Division"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","384","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","389","spdMain","Size","new System.Drawing.Size(1093, 526)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","446","this","Text","""SCP0048_ProjectRoute_Warranty"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","btnItemId_Click","327","txtItemId","Text","sItemId"
```

### FILE grid_effective.csv (31 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"Main","META+코드연결","ACTION_FLAG_DIV","ACTION_FLAG_DIV","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Main","META+코드연결","CREATED_BY","Created By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Main","META+코드연결","CREATION_DATE","Creation Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Main","META+코드연결","DIVISION_ID","Division*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Main","META+코드연결","FROM_YYYYMMDD","FROM*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Main","META+코드연결","IS_PASS_N1","N1","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Main","META+코드연결","IS_PASS_N2","N2","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Main","META+코드연결","IS_PASS_N3","N3","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Main","META+코드연결","IS_PASS_N4","N4","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Main","META+코드연결","IS_PASS_N5","N5","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Main","META+코드연결","IS_PASS_N6","N6","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Main","META+코드연결","IS_PASS_N7","N7","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Main","META+코드연결","ITEM_ID","Model*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Main","META+코드연결","LAST_UPDATE_DATE","Last Update Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Main","META+코드연결","LAST_UPDATED_BY","Last Updated By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Main","META+코드연결","NICK_NAME","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Main","META+코드연결","OPERATION_GROUP","OPERATION_GROUP","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Main","META+코드연결","OPERATION_GROUP_NAME","Operation Group","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Main","META+코드연결","ORG_FROM_YYYYMMDD","ORG_FROM_YYYYMMDD","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Main","META+코드연결","ORG_TO_YYYYMMDD","ORG_TO_YYYYMMDD","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Main","META+코드연결","ORG_VALID_YN","ORG_VALID_YN","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Main","META+코드연결","PLANT_SITE_ID","Plant Site*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Main","META+코드연결","PLANT_SITE_ID_B","PLANT_SITE_ID_B","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Main","META+코드연결","PRIORITY","Priority*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Main","META+코드연결","PRIORITY_SEQ","priority seq","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Main","META+코드연결","PROJECT_CODE","Project","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Main","META+코드연결","ROW_COLOR_INDEX","ROW_COLOR_INDEX","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Main","META+코드연결","SCM_SITE_ID","Sales Site Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Main","META+코드연결","TACT_TIME_FLAG","Tact Time Flag","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Main","META+코드연결","TO_YYYYMMDD","TO*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Main","META+코드연결","VALID_YN","Valid*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
```

### FILE grid_code.csv (24 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.cs","SCP0048_ItembyDivisionPopupEx","CreateSpread","258","ItemPopup","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ ItemPopup ¦ ItemPopup ¦ 1 ¦ 1 ¦ 30","","","spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 1 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.cs","SCP0048_ItembyDivisionPopupEx","CreateSpread","259","ItemPopup","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?spdMain.ActiveSheetIndex}","","","spdMain.Name ¦ spdMain.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.cs","SCP0048_ItembyDivisionPopupEx","CreateSpread","260","ItemPopup","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.cs","SCP0048_ItembyDivisionPopupEx","InitSpread","269","","META_BUILD","CreateSheetHeaderColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} ¦ 1 ¦ {?GetSpdTitle()}","siObj,iColumnHeaderRowCount,dtSheetColumnConfig","","siMain ¦ 1 ¦ dtTitle"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","520","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","521","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","522","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.Designer.cs","SCP0048_ItembyDivisionPopupEx","InitializeComponent","523","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","CreateSpread","206","Main","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Main ¦ Main ¦ 1 ¦ 1 ¦ 30","","","spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 1 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","CreateSpread","207","Main","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?spdMain.ActiveSheetIndex}","","","spdMain.Name ¦ spdMain.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","CreateSpread","208","Main","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","InitSpread","215","","SHEET","InitSheet","EXPR","","","","{?siMain.SheetName}","","","siMain.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","InitSpread","217","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} || {?GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex)} ¦ 1","siObj,iColumnHeaderRowCount","","siMain ¦ 1"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","EditButton","270","","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?fps.ActiveSheetIndex}","","","spdMain.Name ¦ fps.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","InsertRow","453","","OTHER","SetCellTypeCombo","EXPR","","","DIVISION_ID","{?siMain.ActiveRowIndex} ¦ {?siMain.GetColumnIndex(DefColumns.DIVISION_ID)} ¦ {?BLUtils.GetDivisionWithoutEE(false, """")}","iRow,iCol,dt","if(siMain != null && siMain.IsLock(siMain.SheetName) == false) ⟫ if(siMain.SheetName == ""Main"")","siMain.ActiveRowIndex ¦ siMain.GetColumnIndex(DefColumns.DIVISION_ID) ¦ dtMyDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","SpdMain_ClipboardPasted","712","","OTHER","SetCellTypeCombo","EXPR","","","","{?e.CellRange.Row} ¦ {?e.CellRange.Column} ¦ {?Data_SCP.Common(Data_SCP.Type.ElecRoutePlantByOperation, false, division, pOperationGroup, pItemId)}","iRow,iCol,dt","for(iRow < e.CellRange.Row + e.CellRange.RowCount) ⟫ for(iCol < e.CellRange.Column + e.CellRange.ColumnCount) ⟫ if(siMain.ActiveSheet.Cells[iRow, iCol].Text != """" && iCol == siMain.GetColumnIndex(DefColumns.PLANT_SITE_ID)) ⟫ if(division != """" && pItemId != """")","iRow ¦ iCol ¦ dtElectPlantSiteByDivisionTMP"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","spdMain_Change","872","","OTHER","SetCellTypeCombo","EXPR","","","PLANT_SITE_ID","{?e.Row} ¦ {?siMain.GetColumnIndex(DefColumns.PLANT_SITE_ID)} ¦ {?Data_SCP.Common(Data_SCP.Type.ElecRoutePlantByOperation, false, division, ""W"", pItemId)} || {?Data_SCP.Common(Data_SCP.Type.ElecRoutePlantByOperation, false, division, pOperationGroup, pItemId)}","iRow,iCol,dt","if(e.Column == siMain.GetColumnIndex(""ITEM_ID"")) ⟫ else!(null== pItemId || """"== pItemId) ⟫ if(drs.Length != 0) ⟫ if(division != """")","e.Row ¦ siMain.GetColumnIndex(DefColumns.PLANT_SITE_ID) ¦ dtElectPlantSiteByDivisionTMP"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","spdMain_Change","926","","OTHER","SetCellTypeCombo","EXPR","","","","{?e.Row} ¦ {?e.Column} ¦ {?Data_SCP.Common(Data_SCP.Type.ElecRoutePlantByOperation, false, division, ""W"", pItemId)} || {?Data_SCP.Common(Data_SCP.Type.ElecRoutePlantByOperation, false, division, pOperationGroup, pItemId)}","iRow,iCol,dt","if(e.Column == siMain.GetColumnIndex(""PLANT_SITE_ID"")) ⟫ if(division != """" && pItemId != """")","e.Row ¦ e.Column ¦ dtElectPlantSiteByDivisionTMP"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","SpdMain_CellClick","976","","OTHER","SetCellTypeCombo","HARDCODED","","","","{?e.Row} ¦ {?e.Column} ¦ ?new DataTable()","iRow,iCol,dt","if(fps != null && siMain.IsLock(""Main"") == false && siMain.IsLockCell(e.Row, e.Column) == false) ⟫ if(e.Column == siMain.GetColumnIndex(""PLANT_SITE_ID"")) ⟫ if(division.Equals("""") || division.Length==0)","e.Row ¦ e.Column ¦ new DataTable()"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","SpdMain_CellClick","995","","OTHER","SetCellTypeCombo","EXPR","","","","{?e.Row} ¦ {?e.Column} ¦ {?new DataTable()} || {?Data_SCP.Common(Data_SCP.Type.ElecRoutePlantByOperation, false, division, pOperationGroup, pItemId)}","iRow,iCol,dt","if(fps != null && siMain.IsLock(""Main"") == false && siMain.IsLockCell(e.Row, e.Column) == false) ⟫ if(e.Column == siMain.GetColumnIndex(""PLANT_SITE_ID"")) ⟫ else!(division.Equals("""") || division.Length==0)","e.Row ¦ e.Column ¦ dtElectPlantSiteByDivisionForSpread"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","406","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","407","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","408","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.Designer.cs","SCP0048_ProjectRoute_Warranty","InitializeComponent","409","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (4 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.cs","SCP0048_ItembyDivisionPopupEx","InitControls","217","UserInfoContext.Current","NowGroupID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.cs","SCP0048_ItembyDivisionPopupEx","InitControls","223","UserInfoContext.Current","NowGroupID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.cs","SCP0048_ItembyDivisionPopupEx","InitControls","230","UserInfoContext.Current","NowGroupID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\SCP0048_ProjectRoute_Warranty.cs","SCP0048_ProjectRoute_Warranty","spdMain_Change","863","drs[0]","nick_name","[]"
```

### FILE commented_calls.csv (1 rows)
```csv
"variant","file","line","kind","candidate","key","status"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0048_ProjectRoute_Warranty\POPUP\SCP0048_ItembyDivisionPopupEx.cs","502","fox","DM.Get_Division","DM.Get_Division","commented:NOT_IN_FOXQUERY"
```

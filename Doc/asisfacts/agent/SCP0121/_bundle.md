# SCP0121 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.
> ⚠ .sln 미등록 전용 프로젝트(current 로 취급 · files.csv sln_registered=N): 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.csproj

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.csproj | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\Properties\Resources.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.csproj | 72 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\Properties\Settings.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.csproj | 31 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.csproj | 552 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.csproj | 431 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.csproj | 436 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.csproj | 342 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.csproj | 971 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.csproj | 665 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| button:FindButton | FindButton > GetOwnerData | 283 | SCP.SCP0121_GET_OWNER_DATA_POPUP | MATCH | SP SCP0121_GET_OWNER_DATA_POPUP |
| button:FindButton | FindButton > FindData_PlanGroup | 421 | SCP.SCP0121_GET_PLAN_GROUP_LINE | MATCH | SP SCP0121_GET_PLAN_GROUP_LINE |
| button:SaveButton | SaveButton > SaveData > FindData | 225 | SCP.SCP0121_GET_PLAN_GROUP_POPUP | MATCH | SP SCP0121_GET_PLAN_GROUP_POPUP |
| button:SaveButton | SaveButton > SaveData | 314 | SCP.SCP0121_SAVE_PLAN_GROUP_POPUP | MATCH | SP SCP0121_SAVE_PLAN_GROUP_POPUP |
| button:SaveButton | SaveButton > Save_Data > FindData_PlanGroup | 421 | SCP.SCP0121_GET_PLAN_GROUP_LINE | MATCH | SP SCP0121_GET_PLAN_GROUP_LINE |
| button:SaveButton | SaveButton > Save_Data | 791 | SCP.SCP0121_SAVE_PLAN_GROUP_LINE | MATCH | SP SCP0121_SAVE_PLAN_GROUP_LINE |
| event:this.btnButtonList.UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected > SaveButton > SaveData > FindData | 225 | SCP.SCP0121_GET_PLAN_GROUP_POPUP | MATCH | SP SCP0121_GET_PLAN_GROUP_POPUP |
| event:this.btnButtonList.UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected > GetOwnerData | 283 | SCP.SCP0121_GET_OWNER_DATA_POPUP | MATCH | SP SCP0121_GET_OWNER_DATA_POPUP |
| event:this.btnButtonList.UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected > SaveButton > SaveData | 314 | SCP.SCP0121_SAVE_PLAN_GROUP_POPUP | MATCH | SP SCP0121_SAVE_PLAN_GROUP_POPUP |
| event:this.btnPlanGroupReg.Click | BtnPlanGroupReg_Click > GetSearchInfo | 169 | SCP.SCP0121_GET_SEARCH_INFO | MATCH | SP SCP0121_GET_SEARCH_INFO |
| event:this.Load | Form_Load > FindData | 225 | SCP.SCP0121_GET_PLAN_GROUP_POPUP | MATCH | SP SCP0121_GET_PLAN_GROUP_POPUP |
| event:this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | 226 | DM.DMF0000_GET_COMMON_SPREAD_TITLE | MATCH | SP DMF0000_GET_COMMON_SPREAD_TITLE |
| event:this.Load | Form_Load > GetOwnerData | 283 | SCP.SCP0121_GET_OWNER_DATA_POPUP | MATCH | SP SCP0121_GET_OWNER_DATA_POPUP |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| DM.DMF0000_GET_COMMON_SPREAD_TITLE | MATCH | 1 | SP DMF0000_GET_COMMON_SPREAD_TITLE | EXEC:DMF0000_GET_COMMON_SPREAD_TITLE, SELECT:SCM_MST_TITLESET_USER, REF:FN_GET_DIVISION_YN, SELECT:SCM_MST_SHEET_COLUMNS, REF:STRING_SPLIT |  |
| SCP.SCP0121_GET_OWNER_DATA_POPUP | MATCH | 1 | SP SCP0121_GET_OWNER_DATA_POPUP | EXEC:SCP0121_GET_OWNER_DATA_POPUP, SELECT:TB_FX_USER, SELECT:SCM_MST_SSO_DEPT_INFO, SELECT:SCM_MST_SSO_USER_INFO, SELECT:TB_FX_USERGROUPAUTHEXTENTION, REF:STRING_SPLIT, REF:UF_FX_STRING_SPLITFORIN, SELECT:SPLIT |  |
| SCP.SCP0121_GET_PLAN_GROUP_LINE | MATCH | 1 | SP SCP0121_GET_PLAN_GROUP_LINE | EXEC:SCP0121_GET_PLAN_GROUP_LINE, INSERT:#TEMP_PLAN_GROUP_LINE, SELECT:LINE_MASTER, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:DIVISION_INFO, SELECT:SCP_OPMZ_PLAN_GR_LINE_M, REF:STRING_SPLIT, SELECT:SCM_MST_DIVISION, SELECT:SCM_MST_LINE_SN, SELECT:SCM_MST_FACTORY_SN, SELECT:#TEMP_PLAN_GROUP_LINE, SELECT:SCM_MST_LINE_OSP, SELECT:SCM_MST_SITE |  |
| SCP.SCP0121_GET_PLAN_GROUP_POPUP | MATCH | 1 | SP SCP0121_GET_PLAN_GROUP_POPUP | EXEC:SCP0121_GET_PLAN_GROUP_POPUP, SELECT:SCP_OPMZ_PLAN_GR_M |  |
| SCP.SCP0121_GET_SEARCH_INFO | MATCH | 1 | SP SCP0121_GET_SEARCH_INFO | EXEC:SCP0121_GET_SEARCH_INFO, INSERT:#DIVISION_INFO, SELECT:SCM_MST_DIVISION, INSERT:#LINE_MASTER, SELECT:SCM_MST_LINE_SN, SELECT:SCM_MST_FACTORY_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#OSP_PLANT_INFO, SELECT:SCM_MST_LINE_OSP, SELECT:SCM_MST_SITE, SELECT:SCM_MST_VENDOR, SELECT:#LINE_MASTER, SELECT:#DIVISION_INFO, SELECT:SCP_MST_CAPA_LINE, SELECT:#OSP_PLANT_INFO, SELECT:SCP_OPMZ_PLAN_GR_M, SELECT:SCM_ADM_LOOKUP_MASTER, SELECT:SCM_OPERATION_M_SN |  |
| SCP.SCP0121_SAVE_PLAN_GROUP_LINE | MATCH | 1 | SP SCP0121_SAVE_PLAN_GROUP_LINE | EXEC:SCP0121_SAVE_PLAN_GROUP_LINE, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, INSERT:SCP_OPMZ_PLAN_GR_LINE_M, UPDATE:SCP_OPMZ_PLAN_GR_LINE_M, DELETE:SCP_OPMZ_PLAN_GR_LINE_M, INSERT:SCM_SYS_LOG_BATCH |  |
| SCP.SCP0121_SAVE_PLAN_GROUP_POPUP | MATCH | 1 | SP SCP0121_SAVE_PLAN_GROUP_POPUP | EXEC:SCP0121_SAVE_PLAN_GROUP_POPUP, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_OPMZ_PLAN_GR_M, EXEC:SCP0121_SCP_OPMZ_PLAN_GR_M_HIST, INSERT:SCP_OPMZ_PLAN_GR_M, UPDATE:SCP_OPMZ_PLAN_GR_M, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCP_OPMZ_PLAN_GR_H |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| InitControls | TheOne.Security.FoxUserInfoContext.Current | NowGroupID |
| SpdMain_ClipboardPasted | dtPlanGroup.Select().Where(c => c["NAME"].ToString() == siMain.ActiveSheet.Cells[iRow, iCol].Text).FirstOrDefault() | CODE |
| SpdMain_ClipboardPasted | c | NAME |
| spdUser_ButtonClicked | sv.Columns | SUB_TOTAL_FLAG |
| spdUser_RowDragMove | sv.Columns | USER_SELECTABLE_FLAG |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| GetSpdTitle | InitSpread:168 | SpreadInfo.GetSpdTitle | COLUMN_NAME, SORT_ORDER_NO |
| CreateSheetHeaderColumn | InitSpread:169 | SpreadInfo.CreateSheetHeaderColumn | CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, LARGE_CLASS_LABEL_NAME, PROGRAM_ID, SHEET_NAME, SMALL_CLASS_LABEL_NAME, UPPERCASE_APPLY_FLAG, VALID_YN |
| SetSheetHeaderColumn | InitSpread:155 | SpreadInfo.SetSheetHeaderColumn | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |
| SaveData | SaveButton:195 | PersonalSettingPopup.SaveData | DefaultGroupID, Default_GroupID, Language, TimeZone, USER_ID |
| GetCheckedListValue | RefreshOperationByDivision:184, RefreshPlantIdByDivision:208, RefreshBuildingByPlantId:217, RefreshLine:225, RefreshLine:226, RefreshLine:227, RefreshLine:228, RefreshPlanGroupByDivision:247 | CString.GetCheckedListValue | CODE |
| SetSheetHeaderColumnSCP | SetSpreadInit:306 | SpreadInfo.SetSheetHeaderColumnSCP | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this.usrButtonList1 | UsrButtonList_Click_Detected | usrButtonList1_UsrButtonList_Click_Detected | InitializeComponent:158 |
| this.btnButtonList | UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected | InitializeComponent:210 |
| this.spdBase | CellDoubleClick | spdBase_CellDoubleClick | InitializeComponent:310 |
| this.spdUser | RowDragMove | spdUser_RowDragMove | InitializeComponent:329 |
| this.spdUser | CellDoubleClick | spdUser_CellDoubleClick | InitializeComponent:331 |
| this.spdUser | ButtonClicked | spdUser_ButtonClicked | InitializeComponent:332 |
| this.btnRight | Click | btnRight_Click | InitializeComponent:365 |
| this.btnLeft | Click | btnLeft_Click | InitializeComponent:375 |
| this | Load | Form_Load | InitializeComponent:389 |
| this | SizeChanged | TitleSetForm_SizeChanged | InitializeComponent:390 |
| this.btnButtonList | UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected | InitializeComponent:179 |
| this | FormClosing | SCP0121_PlanGroupInfoPopup_FormClosing | InitializeComponent:301 |
| this | Load | Form_Load | .ctor:90 |
| this.spdMain | CellDoubleClick | SpdMain_CellDoubleClick | InitEvent:164 |
| this | Load | Form_Load | .ctor:104 |
| cboDivision | SelectedIndexChanged | ClbDivision_SelectedIndexChanged | InitEvent:313 |
| clbOperation | SelectedIndexChanged | ClbOperation_SelectedIndexChanged | InitEvent:314 |
| clbPlant | SelectedIndexChanged | ClbPlantSite_SelectedIndexChanged | InitEvent:315 |
| clbBuilding | SelectedIndexChanged | ClbBuilding_SelectedIndexChanged | InitEvent:316 |
| clbPlanGroup | SelectedIndexChanged | ClbPlanGroup_SelectedIndexChanged | InitEvent:317 |
| this.btnPlanGroupReg | Click | BtnPlanGroupReg_Click | InitEvent:318 |
| this.spdMain | CellClick | spdMain_CellClick | InitEvent:320 |
| this.spdMain | CellDoubleClick | SpdMain_CellDoubleClick | InitEvent:321 |
| this.spdMain | ClipboardPasted | SpdMain_ClipboardPasted | InitEvent:324 |

## 6. 컨트롤 (53개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 9 | layoutControlItem3, layoutControlItem2, layoutControlItem2, layoutControlItem6, layoutControlItem9, layoutControlItem4, Division, lciBtnPlanGroupReg, layoutControlItem5 |
| LayoutControlGroup | 5 | layoutControlGroup1, layoutControlGroup2, Root, layoutControlGroup1, layoutControlGroup2 |
| UsrCheckedList2 | 5 | clbPlanGroup, clbLine, clbOperation, clbBuilding, clbPlant |
| Panel | 4 | pnlBottom, pnlSearch, pnlCenter, pnlCenterButton |
| UsrButtonList | 4 | usrButtonList2, usrButtonList1, btnButtonList, btnButtonList |
| FpSpread | 4 | spdBase, spdUser, spdMain, spdMain |
| SheetView | 4 | spdBase_Sheet1, spdUser_Sheet1, spdMain_Sheet1, spdMain_Sheet1 |
| UsrLayoutControl | 4 | usrLayoutControl1, usrLayoutControl2, usrLayoutControl1, usrLayoutControl2 |
| EmptySpaceItem | 3 | emptySpaceItem1, emptySpaceItem1, emptySpaceItem5 |
| Button | 2 | btnRight, btnLeft |
| UsrConditionPanel | 2 | usrConditionPanel1, usrConditionPanel1 |
| UsrTextBox | 1 | txtSearch |
| UsrLabel | 1 | usrLabel1 |
| SplitContainer | 1 | splMain |
| Label | 1 | lblDivision |
| UsrButton | 1 | btnPlanGroupReg |
| UsrCombo | 1 | cboDivision |
| ImageList | 1 | imageList1 |

## 7. 확인 필요 (0건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 62 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_ADM_LOOKUP_MASTER_DETAIL | 1 | dbmeta_dbo_SCM_ADM_LOOKUP_MASTER_DETAIL.csv |
| dbo.SCM_ADM_LOOKUP_MASTER_DETAIL_H | 10 | dbmeta_dbo_SCM_ADM_LOOKUP_MASTER_DETAIL_H.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 19 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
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
| SCM_MST_SHEET_COLUMNS | SCP0121 | Plan Group Master | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 |
| SCM_MST_SHEET_COLUMNS | SCP0121 | PlanGroupInfoPopup | 8/0 | 8/0 | 8/0 | 8/0 | 8/0 | 8/0 | 8/0 | 8/0 | 8/0 | 8/0 | 8/0 | 8/0 | 8/0 | 8/0 |

실제 SP 실행 결과와 매칭되는 시트가 없습니다 (grid 단계 미실행 또는 시트명 불일치).

## 11. 코드로 정의된 Grid — 구성 방식: **META(프레임워크) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: Owner Base, Owner User, PlanGroupInfoPopup, Plan Group Master
- 메타 컬럼 생성 호출(프레임워크): CreateSheetHeaderColumn@InitSpread:169, SetSheetHeaderColumn@InitSpread:155, SetSheetHeaderColumnSCP@SetSpreadInit:306

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| SetTitleSet |  | 420 | 표시/라벨 변경 | set:Text | Text = {?sUserID} |  | foreach(i in selectIndex.Keys) |
| SetTitleSet |  | 421 | 표시/라벨 변경 | set:Text | Text = {?sUserName} |  | foreach(i in selectIndex.Keys) |
| SetTitleSet |  | 422 | 표시/라벨 변경 | set:Text | Text = {?sDEPT_NAME_KO} |  | foreach(i in selectIndex.Keys) |
| SetTitleSet |  | 423 | 표시/라벨 변경 | set:Text | Text = {?sSortOrderNo} |  | foreach(i in selectIndex.Keys) |
| SetTitleSet |  | 424 | 표시/라벨 변경 | set:Text | Text = {?sUserSelectedFlag} |  | foreach(i in selectIndex.Keys) |
| SetTitleSet |  | 425 | 표시/라벨 변경 | set:Text | Text = {?sUSER_NAME_EN} |  | foreach(i in selectIndex.Keys) |
| InitializeComponent |  | 269 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 270 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 271 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 272 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |
| InitializeComponent |  | 566 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 567 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 568 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 569 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Plan Group Master | META+코드연결 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 |
| PlanGroupInfoPopup | META+코드연결 | 8 | 8 | 8 | 8 | 8 | 8 | 8 | 8 | 8 | 8 | 8 | 8 | 8 | 8 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (7 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","GetSpdTitle","226","ctor","fox","DM.DMF0000_GET_COMMON_SPREAD_TITLE","DM.DMF0000_GET_COMMON_SPREAD_TITLE","MATCH","SP DMF0000_GET_COMMON_SPREAD_TITLE","EXEC:DMF0000_GET_COMMON_SPREAD_TITLE, SELECT:SCM_MST_TITLESET_USER, REF:FN_GET_DIVISION_YN, SELECT:SCM_MST_SHEET_COLUMNS, REF:STRING_SPLIT","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","GetOwnerData","283","ctor","fox","SCP.SCP0121_GET_OWNER_DATA_POPUP","SCP.SCP0121_GET_OWNER_DATA_POPUP","MATCH","SP SCP0121_GET_OWNER_DATA_POPUP","EXEC:SCP0121_GET_OWNER_DATA_POPUP, SELECT:TB_FX_USER, SELECT:SCM_MST_SSO_DEPT_INFO, SELECT:SCM_MST_SSO_USER_INFO, SELECT:TB_FX_USERGROUPAUTHEXTENTION, REF:STRING_SPLIT, REF:UF_FX_STRING_SPLITFORIN, SELECT:SPLIT","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.cs","SCP0121_PlanGroupInfoPopup","FindData","225","ctor","fox","SCP.SCP0121_GET_PLAN_GROUP_POPUP","SCP.SCP0121_GET_PLAN_GROUP_POPUP","MATCH","SP SCP0121_GET_PLAN_GROUP_POPUP","EXEC:SCP0121_GET_PLAN_GROUP_POPUP, SELECT:SCP_OPMZ_PLAN_GR_M","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.cs","SCP0121_PlanGroupInfoPopup","SaveData","314","ctor","fox","SCP.SCP0121_SAVE_PLAN_GROUP_POPUP","SCP.SCP0121_SAVE_PLAN_GROUP_POPUP","MATCH","SP SCP0121_SAVE_PLAN_GROUP_POPUP","EXEC:SCP0121_SAVE_PLAN_GROUP_POPUP, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_OPMZ_PLAN_GR_M, EXEC:SCP0121_SCP_OPMZ_PLAN_GR_M_HIST, INSERT:SCP_OPMZ_PLAN_GR_M, UPDATE:SCP_OPMZ_PLAN_GR_M, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCP_OPMZ_PLAN_GR_H","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.cs","SCP0121_PlanGroupMaster","GetSearchInfo","169","ctor","fox","SCP.SCP0121_GET_SEARCH_INFO","SCP.SCP0121_GET_SEARCH_INFO","MATCH","SP SCP0121_GET_SEARCH_INFO","EXEC:SCP0121_GET_SEARCH_INFO, INSERT:#DIVISION_INFO, SELECT:SCM_MST_DIVISION, INSERT:#LINE_MASTER, SELECT:SCM_MST_LINE_SN, SELECT:SCM_MST_FACTORY_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#OSP_PLANT_INFO, SELECT:SCM_MST_LINE_OSP, SELECT:SCM_MST_SITE, SELECT:SCM_MST_VENDOR, SELECT:#LINE_MASTER, SELECT:#DIVISION_INFO, SELECT:SCP_MST_CAPA_LINE, SELECT:#OSP_PLANT_INFO, SELECT:SCP_OPMZ_PLAN_GR_M, SELECT:SCM_ADM_LOOKUP_MASTER, SELECT:SCM_OPERATION_M_SN","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.cs","SCP0121_PlanGroupMaster","FindData_PlanGroup","421","ctor","fox","SCP.SCP0121_GET_PLAN_GROUP_LINE","SCP.SCP0121_GET_PLAN_GROUP_LINE","MATCH","SP SCP0121_GET_PLAN_GROUP_LINE","EXEC:SCP0121_GET_PLAN_GROUP_LINE, INSERT:#TEMP_PLAN_GROUP_LINE, SELECT:LINE_MASTER, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:DIVISION_INFO, SELECT:SCP_OPMZ_PLAN_GR_LINE_M, REF:STRING_SPLIT, SELECT:SCM_MST_DIVISION, SELECT:SCM_MST_LINE_SN, SELECT:SCM_MST_FACTORY_SN, SELECT:#TEMP_PLAN_GROUP_LINE, SELECT:SCM_MST_LINE_OSP, SELECT:SCM_MST_SITE","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.cs","SCP0121_PlanGroupMaster","Save_Data","791","ctor","fox","SCP.SCP0121_SAVE_PLAN_GROUP_LINE","SCP.SCP0121_SAVE_PLAN_GROUP_LINE","MATCH","SP SCP0121_SAVE_PLAN_GROUP_LINE","EXEC:SCP0121_SAVE_PLAN_GROUP_LINE, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, INSERT:SCP_OPMZ_PLAN_GR_LINE_M, UPDATE:SCP_OPMZ_PLAN_GR_LINE_M, DELETE:SCP_OPMZ_PLAN_GR_LINE_M, INSERT:SCM_SYS_LOG_BATCH","",""
```

### FILE flow.csv (13 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","event","this.btnButtonList.UsrButtonList_Click_Detected","btnButtonList_UsrButtonList_Click_Detected > GetOwnerData","GetOwnerData","283","SCP.SCP0121_GET_OWNER_DATA_POPUP","MATCH","SP SCP0121_GET_OWNER_DATA_POPUP","EXEC:SCP0121_GET_OWNER_DATA_POPUP, SELECT:TB_FX_USER, SELECT:SCM_MST_SSO_DEPT_INFO, SELECT:SCM_MST_SSO_USER_INFO, SELECT:TB_FX_USERGROUPAUTHEXTENTION, REF:STRING_SPLIT, REF:UF_FX_STRING_SPLITFORIN, SELECT:SPLIT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","event","this.Load","Form_Load > GetOwnerData","GetOwnerData","283","SCP.SCP0121_GET_OWNER_DATA_POPUP","MATCH","SP SCP0121_GET_OWNER_DATA_POPUP","EXEC:SCP0121_GET_OWNER_DATA_POPUP, SELECT:TB_FX_USER, SELECT:SCM_MST_SSO_DEPT_INFO, SELECT:SCM_MST_SSO_USER_INFO, SELECT:TB_FX_USERGROUPAUTHEXTENTION, REF:STRING_SPLIT, REF:UF_FX_STRING_SPLITFORIN, SELECT:SPLIT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","event","this.Load","Form_Load > CreateSpread > InitSpread > GetSpdTitle","GetSpdTitle","226","DM.DMF0000_GET_COMMON_SPREAD_TITLE","MATCH","SP DMF0000_GET_COMMON_SPREAD_TITLE","EXEC:DMF0000_GET_COMMON_SPREAD_TITLE, SELECT:SCM_MST_TITLESET_USER, REF:FN_GET_DIVISION_YN, SELECT:SCM_MST_SHEET_COLUMNS, REF:STRING_SPLIT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","button","FindButton","FindButton > GetOwnerData","GetOwnerData","283","SCP.SCP0121_GET_OWNER_DATA_POPUP","MATCH","SP SCP0121_GET_OWNER_DATA_POPUP","EXEC:SCP0121_GET_OWNER_DATA_POPUP, SELECT:TB_FX_USER, SELECT:SCM_MST_SSO_DEPT_INFO, SELECT:SCM_MST_SSO_USER_INFO, SELECT:TB_FX_USERGROUPAUTHEXTENTION, REF:STRING_SPLIT, REF:UF_FX_STRING_SPLITFORIN, SELECT:SPLIT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.cs","SCP0121_PlanGroupInfoPopup","event","this.btnButtonList.UsrButtonList_Click_Detected","btnButtonList_UsrButtonList_Click_Detected > SaveButton > SaveData","SaveData","314","SCP.SCP0121_SAVE_PLAN_GROUP_POPUP","MATCH","SP SCP0121_SAVE_PLAN_GROUP_POPUP","EXEC:SCP0121_SAVE_PLAN_GROUP_POPUP, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_OPMZ_PLAN_GR_M, EXEC:SCP0121_SCP_OPMZ_PLAN_GR_M_HIST, INSERT:SCP_OPMZ_PLAN_GR_M, UPDATE:SCP_OPMZ_PLAN_GR_M, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCP_OPMZ_PLAN_GR_H"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.cs","SCP0121_PlanGroupInfoPopup","event","this.btnButtonList.UsrButtonList_Click_Detected","btnButtonList_UsrButtonList_Click_Detected > SaveButton > SaveData > FindData","FindData","225","SCP.SCP0121_GET_PLAN_GROUP_POPUP","MATCH","SP SCP0121_GET_PLAN_GROUP_POPUP","EXEC:SCP0121_GET_PLAN_GROUP_POPUP, SELECT:SCP_OPMZ_PLAN_GR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.cs","SCP0121_PlanGroupInfoPopup","event","this.Load","Form_Load > FindData","FindData","225","SCP.SCP0121_GET_PLAN_GROUP_POPUP","MATCH","SP SCP0121_GET_PLAN_GROUP_POPUP","EXEC:SCP0121_GET_PLAN_GROUP_POPUP, SELECT:SCP_OPMZ_PLAN_GR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.cs","SCP0121_PlanGroupInfoPopup","button","SaveButton","SaveButton > SaveData","SaveData","314","SCP.SCP0121_SAVE_PLAN_GROUP_POPUP","MATCH","SP SCP0121_SAVE_PLAN_GROUP_POPUP","EXEC:SCP0121_SAVE_PLAN_GROUP_POPUP, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_OPMZ_PLAN_GR_M, EXEC:SCP0121_SCP_OPMZ_PLAN_GR_M_HIST, INSERT:SCP_OPMZ_PLAN_GR_M, UPDATE:SCP_OPMZ_PLAN_GR_M, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCP_OPMZ_PLAN_GR_H"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.cs","SCP0121_PlanGroupInfoPopup","button","SaveButton","SaveButton > SaveData > FindData","FindData","225","SCP.SCP0121_GET_PLAN_GROUP_POPUP","MATCH","SP SCP0121_GET_PLAN_GROUP_POPUP","EXEC:SCP0121_GET_PLAN_GROUP_POPUP, SELECT:SCP_OPMZ_PLAN_GR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.cs","SCP0121_PlanGroupMaster","event","this.btnPlanGroupReg.Click","BtnPlanGroupReg_Click > GetSearchInfo","GetSearchInfo","169","SCP.SCP0121_GET_SEARCH_INFO","MATCH","SP SCP0121_GET_SEARCH_INFO","EXEC:SCP0121_GET_SEARCH_INFO, INSERT:#DIVISION_INFO, SELECT:SCM_MST_DIVISION, INSERT:#LINE_MASTER, SELECT:SCM_MST_LINE_SN, SELECT:SCM_MST_FACTORY_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#OSP_PLANT_INFO, SELECT:SCM_MST_LINE_OSP, SELECT:SCM_MST_SITE, SELECT:SCM_MST_VENDOR, SELECT:#LINE_MASTER, SELECT:#DIVISION_INFO, SELECT:SCP_MST_CAPA_LINE, SELECT:#OSP_PLANT_INFO, SELECT:SCP_OPMZ_PLAN_GR_M, SELECT:SCM_ADM_LOOKUP_MASTER, SELECT:SCM_OPERATION_M_SN"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.cs","SCP0121_PlanGroupMaster","button","FindButton","FindButton > FindData_PlanGroup","FindData_PlanGroup","421","SCP.SCP0121_GET_PLAN_GROUP_LINE","MATCH","SP SCP0121_GET_PLAN_GROUP_LINE","EXEC:SCP0121_GET_PLAN_GROUP_LINE, INSERT:#TEMP_PLAN_GROUP_LINE, SELECT:LINE_MASTER, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:DIVISION_INFO, SELECT:SCP_OPMZ_PLAN_GR_LINE_M, REF:STRING_SPLIT, SELECT:SCM_MST_DIVISION, SELECT:SCM_MST_LINE_SN, SELECT:SCM_MST_FACTORY_SN, SELECT:#TEMP_PLAN_GROUP_LINE, SELECT:SCM_MST_LINE_OSP, SELECT:SCM_MST_SITE"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.cs","SCP0121_PlanGroupMaster","button","SaveButton","SaveButton > Save_Data","Save_Data","791","SCP.SCP0121_SAVE_PLAN_GROUP_LINE","MATCH","SP SCP0121_SAVE_PLAN_GROUP_LINE","EXEC:SCP0121_SAVE_PLAN_GROUP_LINE, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, INSERT:SCP_OPMZ_PLAN_GR_LINE_M, UPDATE:SCP_OPMZ_PLAN_GR_LINE_M, DELETE:SCP_OPMZ_PLAN_GR_LINE_M, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.cs","SCP0121_PlanGroupMaster","button","SaveButton","SaveButton > Save_Data > FindData_PlanGroup","FindData_PlanGroup","421","SCP.SCP0121_GET_PLAN_GROUP_LINE","MATCH","SP SCP0121_GET_PLAN_GROUP_LINE","EXEC:SCP0121_GET_PLAN_GROUP_LINE, INSERT:#TEMP_PLAN_GROUP_LINE, SELECT:LINE_MASTER, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:DIVISION_INFO, SELECT:SCP_OPMZ_PLAN_GR_LINE_M, REF:STRING_SPLIT, SELECT:SCM_MST_DIVISION, SELECT:SCM_MST_LINE_SN, SELECT:SCM_MST_FACTORY_SN, SELECT:#TEMP_PLAN_GROUP_LINE, SELECT:SCM_MST_LINE_OSP, SELECT:SCM_MST_SITE"
```

### FILE events.csv (24 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","InitializeComponent","158","this.usrButtonList1","UsrButtonList_Click_Detected","usrButtonList1_UsrButtonList_Click_Detected","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","InitializeComponent","210","this.btnButtonList","UsrButtonList_Click_Detected","btnButtonList_UsrButtonList_Click_Detected","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","InitializeComponent","310","this.spdBase","CellDoubleClick","spdBase_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","InitializeComponent","329","this.spdUser","RowDragMove","spdUser_RowDragMove","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","InitializeComponent","331","this.spdUser","CellDoubleClick","spdUser_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","InitializeComponent","332","this.spdUser","ButtonClicked","spdUser_ButtonClicked","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","InitializeComponent","365","this.btnRight","Click","btnRight_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","InitializeComponent","375","this.btnLeft","Click","btnLeft_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","InitializeComponent","389","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","InitializeComponent","390","this","SizeChanged","TitleSetForm_SizeChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","InitializeComponent","179","this.btnButtonList","UsrButtonList_Click_Detected","btnButtonList_UsrButtonList_Click_Detected","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","InitializeComponent","301","this","FormClosing","SCP0121_PlanGroupInfoPopup_FormClosing","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.cs","SCP0121_PlanGroupInfoPopup",".ctor","90","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.cs","SCP0121_PlanGroupInfoPopup","InitEvent","164","this.spdMain","CellDoubleClick","SpdMain_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.cs","SCP0121_PlanGroupMaster",".ctor","104","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.cs","SCP0121_PlanGroupMaster","InitEvent","313","cboDivision","SelectedIndexChanged","ClbDivision_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.cs","SCP0121_PlanGroupMaster","InitEvent","314","clbOperation","SelectedIndexChanged","ClbOperation_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.cs","SCP0121_PlanGroupMaster","InitEvent","315","clbPlant","SelectedIndexChanged","ClbPlantSite_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.cs","SCP0121_PlanGroupMaster","InitEvent","316","clbBuilding","SelectedIndexChanged","ClbBuilding_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.cs","SCP0121_PlanGroupMaster","InitEvent","317","clbPlanGroup","SelectedIndexChanged","ClbPlanGroup_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.cs","SCP0121_PlanGroupMaster","InitEvent","318","this.btnPlanGroupReg","Click","BtnPlanGroupReg_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.cs","SCP0121_PlanGroupMaster","InitEvent","320","this.spdMain","CellClick","spdMain_CellClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.cs","SCP0121_PlanGroupMaster","InitEvent","321","this.spdMain","CellDoubleClick","SpdMain_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.cs","SCP0121_PlanGroupMaster","InitEvent","324","this.spdMain","ClipboardPasted","SpdMain_ClipboardPasted","+="
```

### FILE controls.csv (53 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","pnlBottom","System.Windows.Forms.Panel","this","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","usrButtonList2","GSCM.Windows.Forms.Controls.UsrButtonList","pnlBottom","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","usrButtonList1","GSCM.Windows.Forms.Controls.UsrButtonList","pnlBottom","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","pnlSearch","System.Windows.Forms.Panel","this","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","btnButtonList","GSCM.Windows.Forms.Controls.UsrButtonList","pnlSearch","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","txtSearch","GSCM.Windows.Forms.Controls.UsrTextBox","pnlSearch","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","usrLabel1","GSCM.Windows.Forms.Controls.UsrLabel","pnlSearch","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","splMain","System.Windows.Forms.SplitContainer","this","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","spdBase","FarPoint.Win.Spread.FpSpread","splMain.Panel1","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","spdBase_Sheet1","FarPoint.Win.Spread.SheetView","","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","spdUser","FarPoint.Win.Spread.FpSpread","splMain.Panel2","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","spdUser_Sheet1","FarPoint.Win.Spread.SheetView","","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","pnlCenter","System.Windows.Forms.Panel","splMain.Panel2","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","pnlCenterButton","System.Windows.Forms.Panel","pnlCenter","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","btnRight","System.Windows.Forms.Button","pnlCenterButton","49"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","btnLeft","System.Windows.Forms.Button","pnlCenterButton","50"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","usrLayoutControl1","GSCM.Windows.Forms.Controls.UsrLayoutControl","","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","layoutControlGroup1","DevExpress.XtraLayout.LayoutControlGroup","","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","lblDivision","System.Windows.Forms.Label","usrLayoutControl2","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","btnButtonList","GSCM.Windows.Forms.Controls.UsrButtonList","usrLayoutControl2","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","Root","DevExpress.XtraLayout.LayoutControlGroup","","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","layoutControlItem3","DevExpress.XtraLayout.LayoutControlItem","","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","layoutControlItem2","DevExpress.XtraLayout.LayoutControlItem","","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","spdMain","FarPoint.Win.Spread.FpSpread","this","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","49"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","usrLayoutControl1","GSCM.Windows.Forms.Controls.UsrLayoutControl","","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","layoutControlGroup1","DevExpress.XtraLayout.LayoutControlGroup","","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","btnPlanGroupReg","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","clbPlanGroup","GSCM.Windows.Forms.Controls.UsrCheckedList2","usrLayoutControl2","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","clbLine","GSCM.Windows.Forms.Controls.UsrCheckedList2","usrLayoutControl2","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","clbOperation","GSCM.Windows.Forms.Controls.UsrCheckedList2","usrLayoutControl2","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","clbBuilding","GSCM.Windows.Forms.Controls.UsrCheckedList2","usrLayoutControl2","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","clbPlant","GSCM.Windows.Forms.Controls.UsrCheckedList2","usrLayoutControl2","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","cboDivision","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","layoutControlItem2","DevExpress.XtraLayout.LayoutControlItem","","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","layoutControlItem6","DevExpress.XtraLayout.LayoutControlItem","","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","emptySpaceItem5","DevExpress.XtraLayout.EmptySpaceItem","","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","layoutControlItem9","DevExpress.XtraLayout.LayoutControlItem","","49"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","layoutControlItem4","DevExpress.XtraLayout.LayoutControlItem","","50"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","Division","DevExpress.XtraLayout.LayoutControlItem","","51"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","lciBtnPlanGroupReg","DevExpress.XtraLayout.LayoutControlItem","","52"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","layoutControlItem5","DevExpress.XtraLayout.LayoutControlItem","","53"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","spdMain","FarPoint.Win.Spread.FpSpread","this","54"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","55"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","imageList1","System.Windows.Forms.ImageList","","56"
```

### FILE props.csv (101 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","InitializeComponent","71","pnlBottom","Size","new System.Drawing.Size(509, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","InitializeComponent","87","usrButtonList2","Dock","System.Windows.Forms.DockStyle.Left"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","InitializeComponent","102","usrButtonList2","Size","new System.Drawing.Size(188, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","InitializeComponent","109","usrButtonList2","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","InitializeComponent","124","usrButtonList1","Dock","System.Windows.Forms.DockStyle.Right"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","InitializeComponent","139","usrButtonList1","Size","new System.Drawing.Size(118, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","InitializeComponent","167","pnlSearch","Size","new System.Drawing.Size(687, 35)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","InitializeComponent","197","btnButtonList","Size","new System.Drawing.Size(59, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","InitializeComponent","241","txtSearch","Size","new System.Drawing.Size(194, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","InitializeComponent","275","usrLabel1","Size","new System.Drawing.Size(98, 12)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","InitializeComponent","278","usrLabel1","Text","""User ID(Name) :"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","InitializeComponent","294","splMain","Size","new System.Drawing.Size(509, 158)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","InitializeComponent","295","splMain","SplitterDistance","217"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","InitializeComponent","308","spdBase","Size","new System.Drawing.Size(214, 122)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","InitializeComponent","327","spdUser","Size","new System.Drawing.Size(224, 122)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","InitializeComponent","344","pnlCenter","Size","new System.Drawing.Size(42, 101)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","InitializeComponent","353","pnlCenterButton","Size","new System.Drawing.Size(42, 65)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","InitializeComponent","362","btnRight","Size","new System.Drawing.Size(40, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","InitializeComponent","372","btnLeft","Size","new System.Drawing.Size(40, 26)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.Designer.cs","SCP0121_OwnerPopup","InitializeComponent","388","this","Text","""Multi Owner Set"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","InitControl","174","pnlBottom","Dock","DockStyle.Bottom"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","InitControl","176","pnlCenter","Dock","DockStyle.Left"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","InitControl","178","pnlSearch","Dock","DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","InitControl","180","spdBase","Dock","DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","InitControl","181","spdUser","Dock","DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","InitControl","182","splMain","Dock","DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","InitControl","184","this","Size","new Size(850, 400)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","InitControl","188","splMain","SplitterDistance","this.Width / iSplitter - ((pnlCenter.Width + splMain.SplitterWidth))"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","InitControl","189","splMain","SplitterDistance","this.Width / iSplitter - ((pnlCenter.Width + splMain.SplitterWidth) / 2)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","ResetWidth","256","splMain","SplitterDistance","this.Width / 2 - iWidth2"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","SetTitleSet","420","svTarget.Cells[iRow, svTarget.Columns[DefColumns.UserID].Index]","Text","sUserID"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","SetTitleSet","421","svTarget.Cells[iRow, svTarget.Columns[DefColumns.UserName].Index]","Text","sUserName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","SetTitleSet","422","svTarget.Cells[iRow, svTarget.Columns[DefColumns.DEPT_NAME_KO].Index]","Text","sDEPT_NAME_KO"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","SetTitleSet","423","svTarget.Cells[iRow, svTarget.Columns[DefColumns.SORT_ORDER_NO].Index]","Text","sSortOrderNo"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","SetTitleSet","424","svTarget.Cells[iRow, svTarget.Columns[DefColumns.USER_SELECTABLE_FLAG].Index]","Text","sUserSelectedFlag"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","SetTitleSet","425","svTarget.Cells[iRow, svTarget.Columns[DefColumns.USER_NAME_EN].Index]","Text","sUSER_NAME_EN"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","InitializeComponent","71","usrLayoutControl1","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","InitializeComponent","75","usrLayoutControl1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","InitializeComponent","84","layoutControlGroup1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","InitializeComponent","89","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","InitializeComponent","93","usrConditionPanel1","Size","new System.Drawing.Size(1350, 102)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","InitializeComponent","95","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","InitializeComponent","102","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","InitializeComponent","107","usrLayoutControl2","Size","new System.Drawing.Size(1350, 102)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","InitializeComponent","109","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","InitializeComponent","116","lblDivision","Size","new System.Drawing.Size(311, 22)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","InitializeComponent","148","btnButtonList","Size","new System.Drawing.Size(951, 36)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","InitializeComponent","189","layoutControlGroup2","Size","new System.Drawing.Size(1350, 102)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","InitializeComponent","203","Root","Size","new System.Drawing.Size(1320, 72)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","InitializeComponent","209","layoutControlItem3","Control","this.btnButtonList"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","InitializeComponent","214","layoutControlItem3","Size","new System.Drawing.Size(957, 42)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","InitializeComponent","227","emptySpaceItem1","Size","new System.Drawing.Size(16, 42)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","InitializeComponent","233","layoutControlItem2","Control","this.lblDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","InitializeComponent","238","layoutControlItem2","Size","new System.Drawing.Size(317, 42)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","InitializeComponent","246","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","InitializeComponent","252","spdMain","Size","new System.Drawing.Size(1350, 509)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","InitializeComponent","300","this","Text","""Plan Group Info"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.cs","SCP0121_PlanGroupInfoPopup",".ctor","86","lblDivision","Text","pDiVTxt"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","83","usrLayoutControl1","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","87","usrLayoutControl1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","96","layoutControlGroup1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","101","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","104","usrConditionPanel1","Size","new System.Drawing.Size(1093, 65)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","106","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","118","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","122","usrLayoutControl2","Size","new System.Drawing.Size(1093, 65)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","124","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","155","btnPlanGroupReg","Size","new System.Drawing.Size(120, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","158","btnPlanGroupReg","Text",""" Plan Group Reg."""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","196","clbPlanGroup","Size","new System.Drawing.Size(132, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","238","clbLine","Size","new System.Drawing.Size(136, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","280","clbOperation","Size","new System.Drawing.Size(100, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","322","clbBuilding","Size","new System.Drawing.Size(116, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","365","clbPlant","Size","new System.Drawing.Size(130, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","405","cboDivision","Size","new System.Drawing.Size(152, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","425","layoutControlGroup2","Size","new System.Drawing.Size(1093, 73)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","433","emptySpaceItem1","Size","new System.Drawing.Size(174, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","438","layoutControlItem2","Control","this.clbPlant"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","443","layoutControlItem2","Size","new System.Drawing.Size(166, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","445","layoutControlItem2","Text","""Plant"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","452","layoutControlItem6","Control","this.clbLine"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","457","layoutControlItem6","Size","new System.Drawing.Size(167, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","459","layoutControlItem6","Text","""Line"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","469","emptySpaceItem5","Size","new System.Drawing.Size(699, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","474","layoutControlItem9","Control","this.clbPlanGroup"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","479","layoutControlItem9","Size","new System.Drawing.Size(200, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","481","layoutControlItem9","Text","""Plan Group"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","488","layoutControlItem4","Control","this.clbBuilding"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","493","layoutControlItem4","Size","new System.Drawing.Size(166, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","495","layoutControlItem4","Text","""Building"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","502","Division","Control","this.cboDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","508","Division","Size","new System.Drawing.Size(200, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","516","lciBtnPlanGroupReg","Control","this.btnPlanGroupReg"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","521","lciBtnPlanGroupReg","Size","new System.Drawing.Size(174, 28)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\
… (truncated, 1397 chars more — 전체는 Fact Pack CSV 참조)
```

### FILE grid_effective.csv (19 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"Plan Group Master","META+코드연결","DIVISION_ID","Div.","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plan Group Master","META+코드연결","FACTORY_ID","BLD ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plan Group Master","META+코드연결","FACTORY_NAME","BLD Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plan Group Master","META+코드연결","LINE_ID","Line ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plan Group Master","META+코드연결","LINE_NAME","Line Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plan Group Master","META+코드연결","OPERATION_ID","Operation ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plan Group Master","META+코드연결","OPMZ_PLAN_GR_ID","Plan Group","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plan Group Master","META+코드연결","OPMZ_PLAN_GR_ITEM_ID","Model","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plan Group Master","META+코드연결","PLANT_ID","Plant","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plan Group Master","META+코드연결","PRE_PLAN_GR_ID","Pre_Plan Group","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plan Group Master","META+코드연결","PRE_PLAN_GR_ITEM_ID","Pre_Model","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"PlanGroupInfoPopup","META+코드연결","CREATED_BY","Create User","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"PlanGroupInfoPopup","META+코드연결","OPMZ_PLAN_GR_DESC","Desc.","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"PlanGroupInfoPopup","META+코드연결","OPMZ_PLAN_GR_ID","Plan Group ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"PlanGroupInfoPopup","META+코드연결","OPMZ_PLAN_GR_NAME","Plan Group Name*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"PlanGroupInfoPopup","META+코드연결","OPMZ_TGT_DIVS_CD","Type*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"PlanGroupInfoPopup","META+코드연결","OWNER","Owner*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"PlanGroupInfoPopup","META+코드연결","OWNER_NAME","Owner Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"PlanGroupInfoPopup","META+코드연결","VALID_YN","Valid*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
```

### FILE grid_code.csv (38 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","CreateSpread","152","Owner Base","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Owner Base ¦ Owner Base ¦ 1 ¦ 1 ¦ 30","","","spdBase ¦ SpdSheet.shtBase ¦ SpdSheet.shtBase ¦ 1 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","CreateSpread","153","Owner Base","SHEET","GetSheetInfo","EXPR","","","","{?spdBase.Name} ¦ {?spdBase.ActiveSheetIndex}","","","spdBase.Name ¦ spdBase.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","CreateSpread","155","Owner User","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Owner User ¦ Owner User ¦ 1 ¦ 1 ¦ 30","","","spdUser ¦ SpdSheet.shtUser ¦ SpdSheet.shtUser ¦ 1 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","CreateSpread","156","Owner User","SHEET","GetSheetInfo","EXPR","","","","{?spdUser.Name} ¦ {?spdUser.ActiveSheetIndex}","","","spdUser.Name ¦ spdUser.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","CreateSpread","158","Owner User","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","InitSpread","169","","META_BUILD","CreateSheetHeaderColumn","EXPR","","","","{p:spreadInfo} ¦ 1 ¦ {?GetSpdTitle(spreadInfo.ActiveSheet.SheetName)}","siObj,iColumnHeaderRowCount,dtSheetColumnConfig","","spreadInfo ¦ 1 ¦ dtTitle"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","SetTitleSet","420","","OVERRIDE","set:Text","EXPR","","","","{?sUserID}","Text","foreach(i in selectIndex.Keys)","sUserID"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","SetTitleSet","421","","OVERRIDE","set:Text","EXPR","","","","{?sUserName}","Text","foreach(i in selectIndex.Keys)","sUserName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","SetTitleSet","422","","OVERRIDE","set:Text","EXPR","","","","{?sDEPT_NAME_KO}","Text","foreach(i in selectIndex.Keys)","sDEPT_NAME_KO"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","SetTitleSet","423","","OVERRIDE","set:Text","EXPR","","","","{?sSortOrderNo}","Text","foreach(i in selectIndex.Keys)","sSortOrderNo"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","SetTitleSet","424","","OVERRIDE","set:Text","EXPR","","","","{?sUserSelectedFlag}","Text","foreach(i in selectIndex.Keys)","sUserSelectedFlag"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","SetTitleSet","425","","OVERRIDE","set:Text","EXPR","","","","{?sUSER_NAME_EN}","Text","foreach(i in selectIndex.Keys)","sUSER_NAME_EN"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.cs","SCP0121_PlanGroupInfoPopup","CreateSpread","141","PlanGroupInfoPopup","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ PlanGroupInfoPopup ¦ PlanGroupInfoPopup ¦ 1 ¦ 1 ¦ 30","","","spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 1 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.cs","SCP0121_PlanGroupInfoPopup","CreateSpread","142","PlanGroupInfoPopup","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?spdMain.ActiveSheetIndex}","","","spdMain.Name ¦ spdMain.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.cs","SCP0121_PlanGroupInfoPopup","CreateSpread","143","PlanGroupInfoPopup","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.cs","SCP0121_PlanGroupInfoPopup","InitSpread","150","PlanGroupInfoPopup","SHEET","InitSheet","HARDCODED","","","","PlanGroupInfoPopup","","","SpdSheet.shtMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.cs","SCP0121_PlanGroupInfoPopup","InitSpread","155","PlanGroupInfoPopup","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:spdInfo} ¦ 1","siObj,iColumnHeaderRowCount","","spdInfo ¦ 1"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.cs","SCP0121_PlanGroupInfoPopup","EditButton","178","","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?fps.ActiveSheetIndex}","","","spdMain.Name ¦ fps.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","InitializeComponent","269","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","InitializeComponent","270","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","InitializeComponent","271","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupInfoPopup.Designer.cs","SCP0121_PlanGroupInfoPopup","InitializeComponent","272","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.cs","SCP0121_PlanGroupMaster","CreateSpread","279","Plan Group Master","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Plan Group Master ¦ Plan Group Master ¦ 1 ¦ 1 ¦ 30","","","spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 1 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.cs","SCP0121_PlanGroupMaster","CreateSpread","280","Plan Group Master","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?spdMain.ActiveSheetIndex}","","","spdMain.Name ¦ spdMain.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.cs","SCP0121_PlanGroupMaster","CreateSpread","282","Plan Group Master","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.cs","SCP0121_PlanGroupMaster","InitSpread","291","0","SHEET","ChangeSheet","EXPR","","","","0","","","0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.cs","SCP0121_PlanGroupMaster","InitSpread","292","Plan Group Master","SHEET","ChangeActiveSheet","HARDCODED","","","","Plan Group Master","sSheetName","","SpdSheet.shtMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.cs","SCP0121_PlanGroupMaster","SetSpreadInit","299","0","SHEET","ChangeSheet","EXPR","","","","0","","if(sheetName.Equals(""Plan Group Master""))","0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.cs","SCP0121_PlanGroupMaster","SetSpreadInit","300","0","SHEET","InitSheet","EXPR","","","","0","","if(sheetName.Equals(""Plan Group Master""))","0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.cs","SCP0121_PlanGroupMaster","SetSpreadInit","306","0","META_BUILD","SetSheetHeaderColumnSCP","EXPR","","","","{p:siObj} ¦ 1 ¦ {?false} ¦ ","siObj,iColumnHeaderRowCount,chkAll,datePreColumnName","","siObj ¦ 1 ¦ false ¦ """""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.cs","SCP0121_PlanGroupMaster","SpdMain_ActiveSheetChanged","334","Plan Group Master","SHEET","ChangeSheet","HARDCODED","","","","Plan Group Master","","if(((FarPoint.Win.Spread.FpSpread)sender).ActiveSheet.SheetName == ""Plan Group Master"")","SpdSheet.shtMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.cs","SCP0121_PlanGroupMaster","SpdMain_ActiveSheetChanged","335","Plan Group Master","SHEET","ChangeActiveSheet","HARDCODED","","","","Plan Group Master","sSheetName","if(((FarPoint.Win.Spread.FpSpread)sender).ActiveSheet.SheetName == ""Plan Group Master"")","SpdSheet.shtMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.cs","SCP0121_PlanGroupMaster","EditButton","373","","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?spdMain.ActiveSheetIndex}","","if(spdMain != null)","spdMain.Name ¦ spdMain.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.cs","SCP0121_PlanGroupMaster","FindData_PlanGroup","403","Plan Group Master","SHEET","ChangeSheet","HARDCODED","","","","Plan Group Master","","","SpdSheet.shtMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","566","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","567","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","568","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.Designer.cs","SCP0121_PlanGroupMaster","InitializeComponent","569","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (5 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","spdUser_ButtonClicked","521","sv.Columns","SUB_TOTAL_FLAG","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_OwnerPopup.cs","SCP0121_OwnerPopup","spdUser_RowDragMove","542","sv.Columns","USER_SELECTABLE_FLAG","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.cs","SCP0121_PlanGroupMaster","InitControls","146","TheOne.Security.FoxUserInfoContext.Current","NowGroupID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.cs","SCP0121_PlanGroupMaster","SpdMain_ClipboardPasted","958","dtPlanGroup.Select().Where(c => c[""NAME""].ToString() == siMain.ActiveSheet.Cells[iRow, iCol].Text).FirstOrDefault()","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.cs","SCP0121_PlanGroupMaster","SpdMain_ClipboardPasted","958","c","NAME","[]"
```

### FILE commented_calls.csv (0 rows)
```csv
"variant","file","line","kind","candidate","key","status"
```

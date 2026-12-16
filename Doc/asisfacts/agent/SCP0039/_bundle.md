# SCP0039 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.csproj | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.csproj | 1376 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.csproj | 616 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| event:btnSearch.Click | BtnSearch_Click > FindDataAll | 556 | {?arg:pProcedureNm} | UNRESOLVED |  |
| event:btnSearch.Click | BtnSearch_Click > FindDataAll > FindData | 623 | {p:pProcedureNm} | TEMPLATE |  |
| button:FindButton | FindButton > FindDataAll | 556 | {?arg:pProcedureNm} | UNRESOLVED |  |
| button:FindButton | FindButton > FindDataAll > FindData | 623 | {p:pProcedureNm} | TEMPLATE |  |
| event:spdMain.CellClick | SpdMain_CellClick > FindData | 623 | {p:pProcedureNm} | TEMPLATE |  |
| event:spdMain.CellClick | SpdMain_CellClick | 990 | {?arg:pProcedureNm} | UNRESOLVED |  |
| event:spdMain.CellClick | SpdMain_CellClick > GoPage | 1144 | MenuContainer.UP_FX_GetGSCMAuthenticationMenuList | MATCH | SP UP_FX_GetGSCMAuthenticationMenuList |
| unreached:(진입점 미연결) | GetSearchInfo | 248 | SCP.SCP0121_GET_SEARCH_INFO | MATCH | SP SCP0121_GET_SEARCH_INFO |
| unreached:(진입점 미연결) | getLookupMasterValidation | 520 | SCM.SCM0003_GET_LOOKUP_MASTER_DETAIL | MATCH | SP SCM0003_GET_LOOKUP_MASTER_DETAIL |
| unreached:(진입점 미연결) | SetCalendar | 1238 | biz:CommonData.CommonDataList [code=PERIOD_DEFAULT] | BIZ_MATCH |  |
| unreached:(진입점 미연결) | SetCalendar | 1255 | biz:CommonData.CommonDataList [code=CalendarMonth] | BIZ_MATCH |  |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| {?arg:pProcedureNm} | UNRESOLVED | 2 |  |  |  |
| {p:pProcedureNm} | TEMPLATE | 1 |  |  |  |
| biz:CommonData.CommonDataList [code=CalendarMonth] | BIZ_MATCH | 1 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_SYS_CALENDAR_M |
| biz:CommonData.CommonDataList [code=PERIOD_DEFAULT] | BIZ_MATCH | 1 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_SYS_CALENDAR_M, UP_FX_GetCommonDataList:REF:FN_MULTY_TIME |
| MenuContainer.UP_FX_GetGSCMAuthenticationMenuList | MATCH | 1 | SP UP_FX_GetGSCMAuthenticationMenuList | EXEC:UP_FX_GETGSCMAUTHENTICATIONMENULIST, SELECT:TB_FX_MENUITEMINFO, SELECT:TB_FX_USER, SELECT:TB_FX_USERGROUPINFO, SELECT:TB_FX_GROUPMENUAUTH, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:TB_FX_USERGROUPAUTHEXTENTION, SELECT:MENUCTE1, SELECT:TB_FX_PROGRAMINFO |  |
| SCM.SCM0003_GET_LOOKUP_MASTER_DETAIL | MATCH | 1 | SP SCM0003_GET_LOOKUP_MASTER_DETAIL | EXEC:SCM0003_GET_LOOKUP_MASTER_DETAIL, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |  |
| SCP.SCP0121_GET_SEARCH_INFO | MATCH | 1 | SP SCP0121_GET_SEARCH_INFO | EXEC:SCP0121_GET_SEARCH_INFO, INSERT:#DIVISION_INFO, SELECT:SCM_MST_DIVISION, INSERT:#LINE_MASTER, SELECT:SCM_MST_LINE_SN, SELECT:SCM_MST_FACTORY_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#OSP_PLANT_INFO, SELECT:SCM_MST_LINE_OSP, SELECT:SCM_MST_SITE, SELECT:SCM_MST_VENDOR, SELECT:#LINE_MASTER, SELECT:#DIVISION_INFO, SELECT:SCP_MST_CAPA_LINE, SELECT:#OSP_PLANT_INFO, SELECT:SCP_OPMZ_PLAN_GR_M, SELECT:SCM_ADM_LOOKUP_MASTER, SELECT:SCM_OPERATION_M_SN |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| InsertBaseRow | dtMasterValidation.Rows[i] | VALID_YN, SEGMENT2, ATTRIBUTE3, SEGMENT4, SEGMENT5, ATTRIBUTE1, ATTRIBUTE2 |
| InsertBaseRow | dr | VALIDATION_TYPE, COUNT, IMPACT, SHEET_NAME, PROGRAM_ID, PROCEDURE_NAME, CONSTRAINTS01 |
| SetCalendar | dt.Rows[0] | FROM_VALUE, TO_VALUE |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| SetSheetHeaderColumn | InitSpread:383, InitSpread:427 | SpreadInfo.SetSheetHeaderColumn | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |
| GetCheckedListValue | RefreshPlanGroupByDivision:452, FindDataAll:544, FindData:609, FindData:629 | CString.GetCheckedListValue | CODE |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this.btnItemId | Click | btnItemId_Click_1 | InitializeComponent:274 |
| this | Load | Form_Load | .ctor:146 |
| this | Load | Form_Load | .ctor:161 |
| spdMain | CellClick | SpdMain_CellClick | InitEvent:437 |
| cboDivision | SelectedIndexChanged | ClbDivision_SelectedIndexChanged | InitEvent:444 |
| clbPlanGroup | SelectedIndexChanged | ClbPlanGroup_SelectedIndexChanged | InitEvent:445 |
| btnSearch | Click | BtnSearch_Click | InitEvent:446 |
| this | FormClosing | SCP0039_ValidationMaster_FormClosing | InitEvent:447 |

## 6. 컨트롤 (23개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 5 | Division, lciPlanGroup, lblModel, lciBtnItem, lciBtnSearch |
| EmptySpaceItem | 3 | emptySpaceItem2, emptySpaceItem3, emptySpaceItem1 |
| UsrLayoutControl | 2 | usrLayoutControl1, usrLayoutControl2 |
| LayoutControlGroup | 2 | layoutControlGroup1, layoutControlGroup2 |
| UsrButton | 2 | btnItemId, btnSearch |
| FpSpread | 2 | spdMain, spdProjectRouteInfo |
| SheetView | 2 | spdMain_Sheet1, spdUserInfo_Sheet1 |
| UsrConditionPanel | 1 | usrConditionPanel1 |
| UsrCombo | 1 | cboDivision |
| UsrCheckedList2 | 1 | clbPlanGroup |
| UsrMultiLineEditor | 1 | txtItemId |
| SplitContainer | 1 | splitContainer1 |

## 7. 확인 필요 (2건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|
| 556 | FindDataAll | {?arg:pProcedureNm} | UNRESOLVED | 정적 결정 불가 — 식 확인 필요 |
| 990 | SpdMain_CellClick | {?arg:pProcedureNm} | UNRESOLVED | 정적 결정 불가 — 식 확인 필요 |

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 1270 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_ADM_LOOKUP_MASTER_DETAIL | 1 | dbmeta_dbo_SCM_ADM_LOOKUP_MASTER_DETAIL.csv |
| dbo.SCM_ADM_LOOKUP_MASTER_DETAIL_H | 1 | dbmeta_dbo_SCM_ADM_LOOKUP_MASTER_DETAIL_H.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 183 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.TB_FX_Favorite | 13 | dbmeta_dbo_TB_FX_Favorite.csv |
| dbo.TB_FX_GroupMenuAuth | 9 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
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
| SCM_MST_SHEET_COLUMNS | SCP0039 | BOD | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| SCM_MST_SHEET_COLUMNS | SCP0039 | BOD / BOD Item | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 |
| SCM_MST_SHEET_COLUMNS | SCP0039 | BOM | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 |
| SCM_MST_SHEET_COLUMNS | SCP0039 | Capa : Line Assign | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 |
| SCM_MST_SHEET_COLUMNS | SCP0039 | Capa : Tact Time | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 |
| SCM_MST_SHEET_COLUMNS | SCP0039 | CAPA : Yield (Formation) | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 |
| SCM_MST_SHEET_COLUMNS | SCP0039 | INTRANSIT INVENTORY | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 | 15/0 |
| SCM_MST_SHEET_COLUMNS | SCP0039 | Line Assign | 12/0 | 12/0 | 12/0 | 12/0 | 12/0 | 12/0 | 12/0 | 12/0 | 12/0 | 12/0 | 12/0 | 12/0 | 12/0 | 12/0 |
| SCM_MST_SHEET_COLUMNS | SCP0039 | Outsourcing Capacity [40] | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 |
| SCM_MST_SHEET_COLUMNS | SCP0039 | PJT ROUTE (ELEC) | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| SCM_MST_SHEET_COLUMNS | SCP0039 | Plan Group | 9/0 | 9/0 | 9/0 | 9/0 | 9/0 | 9/0 | 9/0 | 9/0 | 9/0 | 9/0 | 9/0 | 9/0 | 9/0 | 9/0 |
| SCM_MST_SHEET_COLUMNS | SCP0039 | Project Route | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 |
| SCM_MST_SHEET_COLUMNS | SCP0039 | Project Route (Elec) | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 |
| SCM_MST_SHEET_COLUMNS | SCP0039 | Stock OSP | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 |
| SCM_MST_SHEET_COLUMNS | SCP0039 | Tact Time | 7/0 | 7/0 | 7/0 | 7/0 | 7/0 | 7/0 | 7/0 | 7/0 | 7/0 | 7/0 | 7/0 | 7/0 | 7/0 | 7/0 |
| SCM_MST_SHEET_COLUMNS | SCP0039 | Tact Time(OSP) [82] | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 | 10/0 |
| SCM_MST_SHEET_COLUMNS | SCP0039 | Validation Info | 9/0 | 9/0 | 9/0 | 9/0 | 9/0 | 9/0 | 9/0 | 9/0 | 9/0 | 9/0 | 9/0 | 9/0 | 9/0 | 9/0 |

실제 SP 실행 결과와 매칭되는 시트가 없습니다 (grid 단계 미실행 또는 시트명 불일치).

## 11. 코드로 정의된 Grid — 구성 방식: **HYBRID: META(프레임워크) + DB루프(코드) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: Validation Info, {?siMain.GetValue(nRow, siMain.GetColumnIndex(DefColumns.VALIDATION_TYPE))}
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumn@InitSpread:383, SetSheetHeaderColumn@InitSpread:427

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| SetVisibleSheetColumns |  | 463 | 표시/라벨 변경 | SetVisibleSheetColumn | {?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} |  | if(!this.IsPopup) |
| SetVisibleSheetColumns |  | 464 | 표시/라벨 변경 | SetVisibleSheetColumn | {?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} |  | if(!this.IsPopup) |
| SetVisibleSheetColumns |  | 465 | 표시/라벨 변경 | SetVisibleSheetColumn | {?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} |  | if(!this.IsPopup) |
| SetVisibleSheetColumns |  | 469 | 표시/라벨 변경 | SetVisibleSheetColumn | {?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} |  | else!(!this.IsPopup) |
| SetVisibleSheetColumns |  | 470 | 표시/라벨 변경 | SetVisibleSheetColumn | {?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} |  | else!(!this.IsPopup) |
| SetVisibleSheetColumns |  | 471 | 표시/라벨 변경 | SetVisibleSheetColumn | {?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} |  | else!(!this.IsPopup) |
| SetCalendar |  | 1264 | DB루프 | AddNumColumn | {?a.Field<string>(DefColumns.YYYYMM_NAME)} | {?a.Field<string>(DefColumns.YYYYMM)} | foreach(a in dtCalendar.AsEnumerable()) |
| InitializeComponent |  | 424 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 425 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 426 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 427 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |
| InitializeComponent |  | 475 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 476 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 477 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 478 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| BOD | 메타 정의만, 코드 미참조(미사용 가능) | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| BOD / BOD Item | 메타 정의만, 코드 미참조(미사용 가능) | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 |
| BOM | 메타 정의만, 코드 미참조(미사용 가능) | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 |
| Capa : Line Assign | 메타 정의만, 코드 미참조(미사용 가능) | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 |
| Capa : Tact Time | 메타 정의만, 코드 미참조(미사용 가능) | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 |
| CAPA : Yield (Formation) | 메타 정의만, 코드 미참조(미사용 가능) | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 |
| INTRANSIT INVENTORY | 메타 정의만, 코드 미참조(미사용 가능) | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 |
| Line Assign | 메타 정의만, 코드 미참조(미사용 가능) | 12 | 12 | 12 | 12 | 12 | 12 | 12 | 12 | 12 | 12 | 12 | 12 | 12 | 12 |
| Outsourcing Capacity [40] | 메타 정의만, 코드 미참조(미사용 가능) | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 |
| PJT ROUTE (ELEC) | 메타 정의만, 코드 미참조(미사용 가능) | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| Plan Group | 메타 정의만, 코드 미참조(미사용 가능) | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 |
| Project Route | 메타 정의만, 코드 미참조(미사용 가능) | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 |
| Project Route (Elec) | 메타 정의만, 코드 미참조(미사용 가능) | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 |
| Stock OSP | 메타 정의만, 코드 미참조(미사용 가능) | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 |
| Tact Time | 메타 정의만, 코드 미참조(미사용 가능) | 7 | 7 | 7 | 7 | 7 | 7 | 7 | 7 | 7 | 7 | 7 | 7 | 7 | 7 |
| Tact Time(OSP) [82] | 메타 정의만, 코드 미참조(미사용 가능) | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 |
| Validation Info | META+코드연결 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (8 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","GetSearchInfo","248","ctor","fox","SCP.SCP0121_GET_SEARCH_INFO","SCP.SCP0121_GET_SEARCH_INFO","MATCH","SP SCP0121_GET_SEARCH_INFO","EXEC:SCP0121_GET_SEARCH_INFO, INSERT:#DIVISION_INFO, SELECT:SCM_MST_DIVISION, INSERT:#LINE_MASTER, SELECT:SCM_MST_LINE_SN, SELECT:SCM_MST_FACTORY_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#OSP_PLANT_INFO, SELECT:SCM_MST_LINE_OSP, SELECT:SCM_MST_SITE, SELECT:SCM_MST_VENDOR, SELECT:#LINE_MASTER, SELECT:#DIVISION_INFO, SELECT:SCP_MST_CAPA_LINE, SELECT:#OSP_PLANT_INFO, SELECT:SCP_OPMZ_PLAN_GR_M, SELECT:SCM_ADM_LOOKUP_MASTER, SELECT:SCM_OPERATION_M_SN","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","getLookupMasterValidation","520","ctor","fox","SCM.SCM0003_GET_LOOKUP_MASTER_DETAIL","SCM.SCM0003_GET_LOOKUP_MASTER_DETAIL","MATCH","SP SCM0003_GET_LOOKUP_MASTER_DETAIL","EXEC:SCM0003_GET_LOOKUP_MASTER_DETAIL, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","FindDataAll","556","derived","fox","{?arg:pProcedureNm}","","UNRESOLVED","","","SCP0039_ValidationMaster.FindData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","FindData","623","ctor","fox","{p:pProcedureNm}","","TEMPLATE","","","","파라미터 의존 — 호출 지점(derived)에서 해석됨"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","SpdMain_CellClick","990","derived","fox","{?arg:pProcedureNm}","","UNRESOLVED","","","SCP0039_ValidationMaster.FindData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","GoPage","1144","ctor","fox","MenuContainer.UP_FX_GetGSCMAuthenticationMenuList","MenuContainer.UP_FX_GetGSCMAuthenticationMenuList","MATCH","SP UP_FX_GetGSCMAuthenticationMenuList","EXEC:UP_FX_GETGSCMAUTHENTICATIONMENULIST, SELECT:TB_FX_MENUITEMINFO, SELECT:TB_FX_USER, SELECT:TB_FX_USERGROUPINFO, SELECT:TB_FX_GROUPMENUAUTH, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:TB_FX_USERGROUPAUTHEXTENTION, SELECT:MENUCTE1, SELECT:TB_FX_PROGRAMINFO","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","SetCalendar","1238","derived","biz","CommonData.CommonDataList [code=PERIOD_DEFAULT]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","SetCalendar","1255","derived","biz","CommonData.CommonDataList [code=CalendarMonth]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.CalendarMonth:Type.CalendarMonth] > Data.CallBizCommonData",""
```

### FILE flow.csv (11 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","event","spdMain.CellClick","SpdMain_CellClick","SpdMain_CellClick","990","{?arg:pProcedureNm}","UNRESOLVED","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","event","spdMain.CellClick","SpdMain_CellClick > GoPage","GoPage","1144","MenuContainer.UP_FX_GetGSCMAuthenticationMenuList","MATCH","SP UP_FX_GetGSCMAuthenticationMenuList","EXEC:UP_FX_GETGSCMAUTHENTICATIONMENULIST, SELECT:TB_FX_MENUITEMINFO, SELECT:TB_FX_USER, SELECT:TB_FX_USERGROUPINFO, SELECT:TB_FX_GROUPMENUAUTH, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:TB_FX_USERGROUPAUTHEXTENTION, SELECT:MENUCTE1, SELECT:TB_FX_PROGRAMINFO"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","event","spdMain.CellClick","SpdMain_CellClick > FindData","FindData","623","{p:pProcedureNm}","TEMPLATE","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","event","btnSearch.Click","BtnSearch_Click > FindDataAll","FindDataAll","556","{?arg:pProcedureNm}","UNRESOLVED","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","event","btnSearch.Click","BtnSearch_Click > FindDataAll > FindData","FindData","623","{p:pProcedureNm}","TEMPLATE","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","button","FindButton","FindButton > FindDataAll","FindDataAll","556","{?arg:pProcedureNm}","UNRESOLVED","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","button","FindButton","FindButton > FindDataAll > FindData","FindData","623","{p:pProcedureNm}","TEMPLATE","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","unreached","(진입점 미연결)","GetSearchInfo","GetSearchInfo","248","SCP.SCP0121_GET_SEARCH_INFO","MATCH","SP SCP0121_GET_SEARCH_INFO","EXEC:SCP0121_GET_SEARCH_INFO, INSERT:#DIVISION_INFO, SELECT:SCM_MST_DIVISION, INSERT:#LINE_MASTER, SELECT:SCM_MST_LINE_SN, SELECT:SCM_MST_FACTORY_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#OSP_PLANT_INFO, SELECT:SCM_MST_LINE_OSP, SELECT:SCM_MST_SITE, SELECT:SCM_MST_VENDOR, SELECT:#LINE_MASTER, SELECT:#DIVISION_INFO, SELECT:SCP_MST_CAPA_LINE, SELECT:#OSP_PLANT_INFO, SELECT:SCP_OPMZ_PLAN_GR_M, SELECT:SCM_ADM_LOOKUP_MASTER, SELECT:SCM_OPERATION_M_SN"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","unreached","(진입점 미연결)","getLookupMasterValidation","getLookupMasterValidation","520","SCM.SCM0003_GET_LOOKUP_MASTER_DETAIL","MATCH","SP SCM0003_GET_LOOKUP_MASTER_DETAIL","EXEC:SCM0003_GET_LOOKUP_MASTER_DETAIL, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","unreached","(진입점 미연결)","SetCalendar","SetCalendar","1238","biz:CommonData.CommonDataList [code=PERIOD_DEFAULT]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","unreached","(진입점 미연결)","SetCalendar","SetCalendar","1255","biz:CommonData.CommonDataList [code=CalendarMonth]","BIZ_MATCH","",""
```

### FILE events.csv (8 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","274","this.btnItemId","Click","btnItemId_Click_1","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster",".ctor","146","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster",".ctor","161","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InitEvent","437","spdMain","CellClick","SpdMain_CellClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InitEvent","444","cboDivision","SelectedIndexChanged","ClbDivision_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InitEvent","445","clbPlanGroup","SelectedIndexChanged","ClbPlanGroup_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InitEvent","446","btnSearch","Click","BtnSearch_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InitEvent","447","this","FormClosing","SCP0039_ValidationMaster_FormClosing","+="
```

### FILE controls.csv (23 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","usrLayoutControl1","GSCM.Windows.Forms.Controls.UsrLayoutControl","","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","layoutControlGroup1","DevExpress.XtraLayout.LayoutControlGroup","","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","cboDivision","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","clbPlanGroup","GSCM.Windows.Forms.Controls.UsrCheckedList2","usrLayoutControl2","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","txtItemId","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","btnItemId","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","Division","DevExpress.XtraLayout.LayoutControlItem","","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","lciPlanGroup","DevExpress.XtraLayout.LayoutControlItem","","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","lblModel","DevExpress.XtraLayout.LayoutControlItem","","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","emptySpaceItem2","DevExpress.XtraLayout.EmptySpaceItem","","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","emptySpaceItem3","DevExpress.XtraLayout.EmptySpaceItem","","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","lciBtnItem","DevExpress.XtraLayout.LayoutControlItem","","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","splitContainer1","System.Windows.Forms.SplitContainer","this","49"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","spdMain","FarPoint.Win.Spread.FpSpread","splitContainer1.Panel1","50"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","51"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","spdProjectRouteInfo","FarPoint.Win.Spread.FpSpread","splitContainer1.Panel2","52"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","spdUserInfo_Sheet1","FarPoint.Win.Spread.SheetView","","53"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","btnSearch","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","54"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","lciBtnSearch","DevExpress.XtraLayout.LayoutControlItem","","55"
```

### FILE props.csv (55 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","87","usrLayoutControl1","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","91","usrLayoutControl1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","100","layoutControlGroup1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","105","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","108","usrConditionPanel1","Size","new System.Drawing.Size(1093, 41)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","110","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","120","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","124","usrLayoutControl2","Size","new System.Drawing.Size(1093, 41)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","126","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","160","cboDivision","Size","new System.Drawing.Size(160, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","198","clbPlanGroup","Size","new System.Drawing.Size(154, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","236","txtItemId","Size","new System.Drawing.Size(170, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","269","btnItemId","Size","new System.Drawing.Size(30, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","291","layoutControlGroup2","Size","new System.Drawing.Size(1093, 49)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","296","Division","Control","this.cboDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","302","Division","Size","new System.Drawing.Size(208, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","310","lciPlanGroup","Control","this.clbPlanGroup"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","316","lciPlanGroup","Size","new System.Drawing.Size(222, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","318","lciPlanGroup","Text","""Plan Group"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","325","lblModel","Control","this.txtItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","332","lblModel","Size","new System.Drawing.Size(289, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","334","lblModel","Text","""Model / Nickname"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","345","emptySpaceItem2","Size","new System.Drawing.Size(10, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","346","emptySpaceItem2","Text","""emptySpaceItem1"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","355","emptySpaceItem3","Size","new System.Drawing.Size(10, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","356","emptySpaceItem3","Text","""emptySpaceItem1"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","361","lciBtnItem","Control","this.btnItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","367","lciBtnItem","Size","new System.Drawing.Size(34, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","378","emptySpaceItem1","Size","new System.Drawing.Size(196, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","383","splitContainer1","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","395","splitContainer1","Size","new System.Drawing.Size(1093, 533)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","396","splitContainer1","SplitterDistance","400"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","402","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","407","spdMain","Size","new System.Drawing.Size(400, 533)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","453","spdProjectRouteInfo","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","458","spdProjectRouteInfo","Size","new System.Drawing.Size(689, 533)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","528","btnSearch","Size","new System.Drawing.Size(100, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","531","btnSearch","Text","""Search"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","537","lciBtnSearch","Control","this.btnSearch"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","542","lciBtnSearch","Size","new System.Drawing.Size(100, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","555","this","Text","""SCP0039_ValidationMaster"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InitControls","214","Division","Enabled","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InitControls","215","lciPlanGroup","Enabled","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InitControls","223","Division","Enabled","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InitControls","224","lciPlanGroup","Enabled","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","SpdMain_CellClick","1011","cboDivision","Enabled","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","SpdMain_CellClick","1012","clbPlanGroup","Enabled","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","SpdMain_CellClick","1013","txtItemId","Enabled","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","SpdMain_CellClick","1014","btnItemId","Enabled","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","SpdMain_CellClick","1027","cboDivision","Enabled","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","SpdMain_CellClick","1032","clbPlanGroup","Enabled","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","SpdMain_CellClick","1036","txtItemId","Enabled","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","SpdMain_CellClick","1037","btnItemId","Enabled","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","btnItemId_Click","1307","txtItemId","Text","sItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","btnItemId_Click_1","1333","txtItemId","Text","sItemId"
```

### FILE grid_effective.csv (183 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"BOD","메타 정의만, 코드 미참조(미사용 가능)","CUSTOMER","Customer","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"BOD","메타 정의만, 코드 미참조(미사용 가능)","DIVISION_ID","Division","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"BOD","메타 정의만, 코드 미참조(미사용 가능)","FROM_CITY","From City","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"BOD","메타 정의만, 코드 미참조(미사용 가능)","FROM_SITE_CODE","From Site","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"BOD","메타 정의만, 코드 미참조(미사용 가능)","INCOTERMS","Incoterms","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"BOD","메타 정의만, 코드 미참조(미사용 가능)","PRIORITY","Priority","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"BOD","메타 정의만, 코드 미참조(미사용 가능)","ROUTE_CNT","Route Count","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"BOD","메타 정의만, 코드 미참조(미사용 가능)","SAFETY_STOCK","Safety Stock","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"BOD","메타 정의만, 코드 미참조(미사용 가능)","TO_CITY","To City","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"BOD","메타 정의만, 코드 미참조(미사용 가능)","TO_SITE_CODE","To Site","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"BOD","메타 정의만, 코드 미참조(미사용 가능)","TRANSPORT_MODE","Trans Mode","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"BOD","메타 정의만, 코드 미참조(미사용 가능)","VMI_YN","To Site VMI","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"BOD / BOD Item","메타 정의만, 코드 미참조(미사용 가능)","DIVISION_ID","Division","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD / BOD Item","메타 정의만, 코드 미참조(미사용 가능)","INCOTERMS_LINE","INCOTERMS","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD / BOD Item","메타 정의만, 코드 미참조(미사용 가능)","ITEM_ID","Model","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD / BOD Item","메타 정의만, 코드 미참조(미사용 가능)","MASTER_INVLD_CTN","VALID INFO","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD / BOD Item","메타 정의만, 코드 미참조(미사용 가능)","MASTER_INVLD_MSG","ERROR MESSAGE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD / BOD Item","메타 정의만, 코드 미참조(미사용 가능)","NICK_NAME","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD / BOD Item","메타 정의만, 코드 미참조(미사용 가능)","PLAN_GROUP","Basic Nick/PLAN GROUP","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD / BOD Item","메타 정의만, 코드 미참조(미사용 가능)","PROJECT_OPERATION","PROJECT/OPERATION ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD / BOD Item","메타 정의만, 코드 미참조(미사용 가능)","QTY","QTY","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOD / BOD Item","메타 정의만, 코드 미참조(미사용 가능)","SALES_PLANT_SITE","SALES SITE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOM","메타 정의만, 코드 미참조(미사용 가능)","DIVISION_ID","Division","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOM","메타 정의만, 코드 미참조(미사용 가능)","INCOTERMS_LINE","INCOTERMS","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOM","메타 정의만, 코드 미참조(미사용 가능)","ITEM_ID","Model","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOM","메타 정의만, 코드 미참조(미사용 가능)","MASTER_INVLD_CTN","VALID INFO","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOM","메타 정의만, 코드 미참조(미사용 가능)","MASTER_INVLD_MSG","ERROR MESSAGE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOM","메타 정의만, 코드 미참조(미사용 가능)","NICK_NAME","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOM","메타 정의만, 코드 미참조(미사용 가능)","PLAN_GROUP","Basic Nick/PLAN GROUP","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOM","메타 정의만, 코드 미참조(미사용 가능)","PLANT_PER_ITEM","Plant/Item","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"BOM","메타 정의만, 코드 미참조(미사용 가능)","PROJECT_CODE","Project","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"BOM","메타 정의만, 코드 미참조(미사용 가능)","PROJECT_OPERATION","PROJECT","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOM","메타 정의만, 코드 미참조(미사용 가능)","QTY","QTY","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOM","메타 정의만, 코드 미참조(미사용 가능)","SALES_PLANT_SITE","SALES SITE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"BOM","메타 정의만, 코드 미참조(미사용 가능)","SCM_SITE_NAME","Sales Site","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Capa : Line Assign","메타 정의만, 코드 미참조(미사용 가능)","DIVISION_ID","Division","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Capa : Line Assign","메타 정의만, 코드 미참조(미사용 가능)","INCOTERMS_LINE","INCOTERMS/LINE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Capa : Line Assign","메타 정의만, 코드 미참조(미사용 가능)","ITEM_ID","Model","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Capa : Line Assign","메타 정의만, 코드 미참조(미사용 가능)","MASTER_INVLD_CTN","VALID INFO","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Capa : Line Assign","메타 정의만, 코드 미참조(미사용 가능)","MASTER_INVLD_MSG","ERROR MESSAGE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Capa : Line Assign","메타 정의만, 코드 미참조(미사용 가능)","NICK_NAME","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Capa : Line Assign","메타 정의만, 코드 미참조(미사용 가능)","PLAN_GROUP","Basic Nick/PLAN GROUP","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Capa : Line Assign","메타 정의만, 코드 미참조(미사용 가능)","PROJECT_OPERATION","PROJECT/OPERATION ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Capa : Line Assign","메타 정의만, 코드 미참조(미사용 가능)","QTY","QTY","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Capa : Line Assign","메타 정의만, 코드 미참조(미사용 가능)","SALES_PLANT_SITE","SALES/PLANT SITE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Capa : Tact Time","메타 정의만, 코드 미참조(미사용 가능)","DIVISION_ID","Division","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Capa : Tact Time","메타 정의만, 코드 미참조(미사용 가능)","INCOTERMS_LINE","INCOTERMS/LINE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Capa : Tact Time","메타 정의만, 코드 미참조(미사용 가능)","ITEM_ID","Model","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Capa : Tact Time","메타 정의만, 코드 미참조(미사용 가능)","MASTER_INVLD_CTN","VALID INFO","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Capa : Tact Time","메타 정의만, 코드 미참조(미사용 가능)","MASTER_INVLD_MSG","ERROR MESSAGE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Capa : Tact Time","메타 정의만, 코드 미참조(미사용 가능)","NICK_NAME","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Capa : Tact Time","메타 정의만, 코드 미참조(미사용 가능)","PLAN_GROUP","Basic Nick/PLAN GROUP","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Capa : Tact Time","메타 정의만, 코드 미참조(미사용 가능)","PROJECT_OPERATION","PROJECT/OPERATION ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Capa : Tact Time","메타 정의만, 코드 미참조(미사용 가능)","QTY","QTY","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Capa : Tact Time","메타 정의만, 코드 미참조(미사용 가능)","SALES_PLANT_SITE","SALES/PLANT SITE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CAPA : Yield (Formation)","메타 정의만, 코드 미참조(미사용 가능)","DIVISION_ID","Division","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CAPA : Yield (Formation)","메타 정의만, 코드 미참조(미사용 가능)","FROM_UI","FROM UI","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CAPA : Yield (Formation)","메타 정의만, 코드 미참조(미사용 가능)","INCOTERMS_LINE","INCOTERMS","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CAPA : Yield (Formation)","메타 정의만, 코드 미참조(미사용 가능)","ITEM_ID","Model","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CAPA : Yield (Formation)","메타 정의만, 코드 미참조(미사용 가능)","MASTER_INVLD_CTN","VALID INFO","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CAPA : Yield (Formation)","메타 정의만, 코드 미참조(미사용 가능)","MASTER_INVLD_MSG","ERROR MESSAGE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CAPA : Yield (Formation)","메타 정의만, 코드 미참조(미사용 가능)","NICK_NAME","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CAPA : Yield (Formation)","메타 정의만, 코드 미참조(미사용 가능)","PLAN_GROUP","Basic Nick/PLAN GROUP","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CAPA : Yield (Formation)","메타 정의만, 코드 미참조(미사용 가능)","PROJECT_OPERATION","PROJECT/OPERATION ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CAPA : Yield (Formation)","메타 정의만, 코드 미참조(미사용 가능)","SALES_PLANT_SITE","SALES SITE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CAPA : Yield (Formation)","메타 정의만, 코드 미참조(미사용 가능)","YIELD","YIELD (INPUT DATA)","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"INTRANSIT INVENTORY","메타 정의만, 코드 미참조(미사용 가능)","BOD_ID","BOD","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"INTRANSIT INVENTORY","메타 정의만, 코드 미참조(미사용 가능)","DELIVERY_QTY","QTY","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"INTRANSIT INVENTORY","메타 정의만, 코드 미참조(미사용 가능)","DIVISION_ID","Division","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"INTRANSIT INVENTORY","메타 정의만, 코드 미참조(미사용 가능)","EXFACTORY_DATE","Ex-Factory Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"INTRANSIT INVENTORY","메타 정의만, 코드 미참조(미사용 가능)","F_DEST_ETA_DATE","Incoterms    F.Dest Date(ETA)","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"INTRANSIT INVENTORY","메타 정의만, 코드 미참조(미사용 가능)","INCOTERMS","INCOTERMS","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"INTRANSIT INVENTORY","메타 정의만, 코드 미참조(미사용 가능)","ITEM_ID","Model","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"INTRANSIT INVENTORY","메타 정의만, 코드 미참조(미사용 가능)","MASTER_INVLD_CD","VALID INFO","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"INTRANSIT INVENTORY","메타 정의만, 코드 미참조(미사용 가능)","MASTER_INVLD_MSG","ERROR MESSAGE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"INTRANSIT INVENTORY","메타 정의만, 코드 미참조(미사용 가능)","NICK_NAME","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"INTRANSIT INVENTORY","메타 정의만, 코드 미참조(미사용 가능)","PLAN_GROUP","Basic Nick/PLAN GROUP","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"INTRANSIT INVENTORY","메타 정의만, 코드 미참조(미사용 가능)","PLANT_SITE","PLANT SITE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"INTRANSIT INVENTORY","메타 정의만, 코드 미참조(미사용 가능)","RESULT_TYPE","RESULT TYPE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"INTRANSIT INVENTORY","메타 정의만, 코드 미참조(미사용 가능)","SALES_SITE","SALES SITE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"INTRANSIT INVENTORY","메타 정의만, 코드 미참조(미사용 가능)","SHIPMENT_NO","Shipment No","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Line Assign","메타 정의만, 코드 미참조(미사용 가능)","CATEGORY","Category","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Line Assign","메타 정의만, 코드 미참조(미사용 가능)","CHILD_ITEM_ID","Child Item","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Line Assign","메타 정의만, 코드 미참조(미사용 가능)","COMPANY_ID","Company","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Line Assign","메타 정의만, 코드 미참조(미사용 가능)","DESCRIPTION","Description","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Line Assign","메타 정의만, 코드 미참조(미사용 가능)","DIVISION_ID","Division","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Line Assign","메타 정의만, 코드 미참조(미사용 가능)","ITEM_ID","Material","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Line Assign","메타 정의만, 코드 미참조(미사용 가능)","NICK_NAME","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Line Assign","메타 정의만, 코드 미참조(미사용 가능)","OPERATION_ID","Operation ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Line Assign","메타 정의만, 코드 미참조(미사용 가능)","PLANT_ID","Plant","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Line Assign","메타 정의만, 코드 미참조(미사용 가능)","PROJECT_CODE","Project Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Line Assign","메타 정의만, 코드 미참조(미사용 가능)","SHOP_GROUP_ID","Group","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Line Assign","메타 정의만, 코드 미참조(미사용 가능)","SITE_ID","Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Outsourcing Capacity [40]","메타 정의만, 코드 미참조(미사용 가능)","DIVISION_ID","Division","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Outsourcing Capacity [40]","메타 정의만, 코드 미참조(미사용 가능)","INCOTERMS_LINE","INCOTERMS/LINE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Outsourcing Capacity [40]","메타 정의만, 코드 미참조(미사용 가능)","ITEM_ID","Model","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Outsourcing Capacity [40]","메타 정의만, 코드 미참조(미사용 가능)","MASTER_INVLD_CTN","VALID INFO","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Outsourcing Capacity [40]","메타 정의만, 코드 미참조(미사용 가능)","MASTER_INVLD_MSG","ERROR MESSAGE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Outsourcing Capacity [40]","메타 정의만, 코드 미참조(미사용 가능)","NICK_NAME","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Outsourcing Capacity [40]","메타 정의만, 코드 미참조(미사용 가능)","PLAN_GROUP","Basic Nick/PLAN GROUP","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Outsourcing Capacity [40]","메타 정의만, 코드 미참조(미사용 가능)","PROJECT_OPERATION","PROJECT/OPERATION ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Outsourcing Capacity [40]","메타 정의만, 코드 미참조(미사용 가능)","QTY","QTY","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Outsourcing Capacity [40]","메타 정의만, 코드 미참조(미사용 가능)","SALES_PLANT_SITE","SALES/PLANT SITE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"PJT ROUTE (ELEC)","메타 정의만, 코드 미참조(미사용 가능)","DIVISION_ID","Division","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"PJT ROUTE (ELEC)","메타 정의만, 코드 미참조(미사용 가능)","INCOTERMS_LINE","INCOTERMS/LINE","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"PJT ROUTE (ELEC)","메타 정의만, 코드 미참조(미사용 가능)","ITEM_ID","Model","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"PJT ROUTE (ELEC)","메타 정의만, 코드 미참조(미사용 가능)","MASTER_INVLD_CTN","VALID INFO","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"PJT ROUTE (ELEC)","메타 정의만, 코드 미참조(미사용 가능)","MASTER_INVLD_MSG","ERROR MESSAGE","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"PJT ROUTE (ELEC)","메타 정의만, 코드 미참조(미사용 가능)","NICK_NAME","Nick Name","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"PJT ROUTE (ELEC)","메타 정의만, 코드 미참조(미사용 가능)","PLAN_GROUP","Basic Nick/PLAN GROUP","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"PJT ROUTE (ELEC)","메타 정의만, 코드 미참조(미사용 가능)","PROJECT_OPERATION","PROJECT/OPERATION ID","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"PJT ROUTE (ELEC)","메타 정의만, 코드 미참조(미사용 가능)","QTY","QTY","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"PJT ROUTE (ELEC)","메타 정의만, 코드 미참조(미사용 가능)","SALES_PLANT_SITE","SALES/PLANT SITE","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Plan Group","메타 정의만, 코드 미참조(미사용 가능)","DIVISION_ID","Division","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plan Group","메타 정의만, 코드 미참조(미사용 가능)","INCOTERMS_LINE","INCOTERMS/LINE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plan Group","메타 정의만, 코드 미참조(미사용 가능)","ITEM_ID","Model","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plan Group","메타 정의만, 코드 미참조(미사용 가능)","MASTER_INVLD_MSG","ERROR MESSAGE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plan Group","메타 정의만, 코드 미참조(미사용 가능)","NICK_NAME","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plan Group","메타 정의만, 코드 미참조(미사용 가능)","PLAN_GROUP","PLAN_GROUP","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plan Group","메타 정의만, 코드 미참조(미사용 가능)","PROJECT_OPERATION","PROJECT/OPERATION ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plan Group","메타 정의만, 코드 미참조(미사용 가능)","QTY","QTY","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Plan Group","메타 정의만, 코드 미참조(미사용 가능)","SALES_PLANT_SITE","SALES/PLANT SITE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Project Route","메타 정의만, 코드 미참조(미사용 가능)","DIVISION_ID","Division","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Project Route","메타 정의만, 코드 미참조(미사용 가능)","INCOTERMS_LINE","INCOTERMS/LINE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Project Route","메타 정의만, 코드 미참조(미사용 가능)","ITEM_ID","Model","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Project Route","메타 정의만, 코드 미참조(미사용 가능)","MASTER_INVLD_CTN","VALID INFO","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Project Route","메타 정의만, 코드 미참조(미사용 가능)","MASTER_INVLD_MSG","ERROR MESSAGE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Project Route","메타 정의만, 코드 미참조(미사용 가능)","MODEL_ID","Model","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Project Route","메타 정의만, 코드 미참조(미사용 가능)","NICK_NAME","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Project Route","메타 정의만, 코드 미참조(미사용 가능)","PLAN_GROUP","Basic Nick/PLAN GROUP","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Project Route","메타 정의만, 코드 미참조(미사용 가능)","PLANT_PER_ITEM","Plant/Item","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Project Route","메타 정의만, 코드 미참조(미사용 가능)","PROJECT_CODE","Project","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Project Route","메타 정의만, 코드 미참조(미사용 가능)","PROJECT_OPERATION","PROJECT/OPERATION ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Project Route","메타 정의만, 코드 미참조(미사용 가능)","QTY","QTY","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Project Route","메타 정의만, 코드 미참조(미사용 가능)","SALES_PLANT_SITE","SALES/PLANT SITE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Project Route","메타 정의만, 코드 미참조(미사용 가능)","SCM_SITE_NAME","Sales Site","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Project Route (Elec)","메타 정의만, 코드 미참조(미사용 가능)","DIVISION_ID","Division","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Project Route (Elec)","메타 정의만, 코드 미참조(미사용 가능)","INCOTERMS_LINE","INCOTERMS/LINE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Project Route (Elec)","메타 정의만, 코드 미참조(미사용 가능)","ITEM_ID","Model","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Project Route (Elec)","메타 정의만, 코드 미참조(미사용 가능)","MASTER_INVLD_CTN","VALID INFO","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Project Route (Elec)","메타 정의만, 코드 미참조(미사용 가능)","MASTER_INVLD_MSG","ERROR MESSAGE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Project Route (Elec)","메타 정의만, 코드 미참조(미사용 가능)","NICK_NAME","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Project Route (Elec)","메타 정의만, 코드 미참조(미사용 가능)","PLAN_GROUP","Basic Nick/PLAN GROUP","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Project Route (Elec)","메타 정의만, 코드 미참조(미사용 가능)","PROJECT_OPERATION","PROJECT/OPERATION ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Project Route (Elec)","메타 정의만, 코드 미참조(미사용 가능)","QTY","QTY","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Project Route (Elec)","메타 정의만, 코드 미참조(미사용 가능)","SALES_PLANT_SITE","SALES/PLANT SITE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock OSP","메타 정의만, 코드 미참조(미사용 가능)","DIVISION_ID","Division","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock OSP","메타 정의만, 코드 미참조(미사용 가능)","SCM_SITE_ID","SCM_SITE_ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock OSP","메타 정의만, 코드 미참조(미사용 가능)","SITE_DESCRIPTION","SITE_DESCRIPTION","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock OSP","메타 정의만, 코드 미참조(미사용 가능)","W-1_ITEM_COUNT","W-1_ITEM_COUNT","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock OSP","메타 정의만, 코드 미참조(미사용 가능)","W-2_ITEM_COUNT","W-2_ITEM_COUNT","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock OSP","메타 정의만, 코드 미참조(미사용 가능)","W-3_ITEM_COUNT","W-3_ITEM_COUNT","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock OSP","메타 정의만, 코드 미참조(미사용 가능)","W-4_ITEM_COUNT","W-4_ITEM_COUNT","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock OSP","메타 정의만, 코드 미참조(미사용 가능)","W0","W0","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock OSP","메타 정의만, 코드 미참조(미사용 가능)","W0_ITEM_COUNT","W0_ITEM_COUNT","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Stock OSP","메타 정의만, 코드 미참조(미사용 가능)","W0_LAST_UPDATE_DATE","W0_LAST_UPDATE_DATE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Tact Time","메타 정의만, 코드 미참조(미사용 가능)","BOM_MIN_DUE_DATE","Due Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Tact Time","메타 정의만, 코드 미참조(미사용 가능)","DIVISION_ID","Division","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Tact Time","메타 정의만, 코드 미참조(미사용 가능)","ITEM_ID","Model","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Tact Time","메타 정의만, 코드 미참조(미사용 가능)","MODEL_SITE","Model Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Tact Time","메타 정의만, 코드 미참조(미사용 가능)","NICK_NAME","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Tact Time","메타 정의만, 코드 미참조(미사용 가능)","OPERATION_NAME","Operation","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Tact Time","메타 정의만, 코드 미참조(미사용 가능)","PLANT_SITE_NAME","Plant Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Tact Time(OSP) [82]","메타 정의만, 코드 미참조(미사용 가능)","DIVISION_ID","Division","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Tact Time(OSP) [82]","메타 정의만, 코드 미참조(미사용 가능)","INCOTERMS_LINE","INCOTERMS/LINE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Tact Time(OSP) [82]","메타 정의만, 코드 미참조(미사용 가능)","ITEM_ID","Model","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Tact Time(OSP) [82]","메타 정의만, 코드 미참조(미사용 가능)","MASTER_INVLD_CTN","VALID INFO","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Tact Time(OSP) [82]","메타 정의만, 코드 미참조(미사용 가능)","MASTER_INVLD_MSG","ERROR MESSAGE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Tact Time(OSP) [82]","메타 정의만, 코드 미참조(미사용 가능)","NICK_NAME","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Tact Time(OSP) [82]","메타 정의만, 코드 미참조(미사용 가능)","PLAN_GROUP","Basic Nick/PLAN GROUP","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Tact Time(OSP) [82]","메타 정의만, 코드 미참조(미사용 가능)","PROJECT_OPERATION","PROJECT/OPERATION ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Tact Time(OSP) [82]","메타 정의만, 코드 미참조(미사용 가능)","QTY","QTY","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Tact Time(OSP) [82]","메타 정의만, 코드 미참조(미사용 가능)","SALES_PLANT_SITE","SALES/PLANT SITE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Validation Info","META+코드연결","ACTION","Action","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"Validation Info","META+코드연결","CONSTRAINTS01","CONSTRAINTS01","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Validation Info","META+코드연결","COUNT","Count","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Validation Info","META+코드연결","IMPACT","Impact","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Validation Info","META+코드연결","OPEN","Action","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Validation Info","META+코드연결","PROCEDURE_NAME","PROCEDURE_NAME","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Validation Info","META+코드연결","PROGRAM_ID","PROGRAM_ID","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Validation Info","META+코드연결","QUERY","Action","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Validation Info","META+코드연결","SHEET_NAME","SHEET_NAME","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Validation Info","META+코드연결","VALIDATION_TYPE","Validation Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
```

### FILE grid_code.csv (28 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","CreateSpread","269","Validation Info","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Validation Info ¦ Validation Info ¦ 1 ¦ 1 ¦ 30","","","spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 1 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","CreateSpread","270","Validation Info","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?spdMain.ActiveSheetIndex}","","","spdMain.Name ¦ spdMain.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InitSpread","382","","SHEET","InitSheet","EXPR","","","","{?spreadInfo.SheetName}","","if(spreadInfo.SheetName == ""Validation Info"")","spreadInfo.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InitSpread","383","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:spreadInfo} ¦ 1","siObj,iColumnHeaderRowCount","if(spreadInfo.SheetName == ""Validation Info"")","spreadInfo ¦ 1"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InitSpread","426","","SHEET","InitSheet","EXPR","","","","{?spreadInfo.SheetName}","","else!(spreadInfo.SheetName == ""Validation Info"")","spreadInfo.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InitSpread","427","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:spreadInfo} ¦ 1","siObj,iColumnHeaderRowCount","else!(spreadInfo.SheetName == ""Validation Info"")","spreadInfo ¦ 1"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","SetVisibleSheetColumns","463","","OVERRIDE","SetVisibleSheetColumn","HARDCODED","","","","{?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} ¦ IMPACT ¦ 0 ¦ {?false}","si,columnName,columnWidth,visible","if(!this.IsPopup)","siMain ¦ DefColumns.IMPACT ¦ 0 ¦ false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","SetVisibleSheetColumns","464","","OVERRIDE","SetVisibleSheetColumn","HARDCODED","","","","{?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} ¦ QUERY ¦ 70 ¦ {?true}","si,columnName,columnWidth,visible","if(!this.IsPopup)","siMain ¦ DefColumns.QUERY ¦ 70 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","SetVisibleSheetColumns","465","","OVERRIDE","SetVisibleSheetColumn","HARDCODED","","","","{?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} ¦ OPEN ¦ 70 ¦ {?true}","si,columnName,columnWidth,visible","if(!this.IsPopup)","siMain ¦ DefColumns.OPEN ¦ 70 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","SetVisibleSheetColumns","469","","OVERRIDE","SetVisibleSheetColumn","HARDCODED","","","","{?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} ¦ IMPACT ¦ 70 ¦ {?true}","si,columnName,columnWidth,visible","else!(!this.IsPopup)","siMain ¦ DefColumns.IMPACT ¦ 70 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","SetVisibleSheetColumns","470","","OVERRIDE","SetVisibleSheetColumn","HARDCODED","","","","{?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} ¦ QUERY ¦ 0 ¦ {?false}","si,columnName,columnWidth,visible","else!(!this.IsPopup)","siMain ¦ DefColumns.QUERY ¦ 0 ¦ false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","SetVisibleSheetColumns","471","","OVERRIDE","SetVisibleSheetColumn","HARDCODED","","","","{?GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex)} ¦ OPEN ¦ 0 ¦ {?false}","si,columnName,columnWidth,visible","else!(!this.IsPopup)","siMain ¦ DefColumns.OPEN ¦ 0 ¦ false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","FindData","648","","SHEET","ChangeSheet","EXPR","","","","{p:sheetName}","","if(ds.Tables.Count > 0)","sheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","FindData","649","","SHEET","ChangeActiveSheet","EXPR","","","","{p:sheetName}","sSheetName","if(ds.Tables.Count > 0)","sheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InsertBaseRow","876","","SHEET","AddSheet","EXPR","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ {?siMain.GetValue(nRow, siMain.GetColumnIndex(DefColumns.VALIDATION_TYPE))} ¦ {?siMain.GetValue(nRow, siMain.GetColumnIndex(DefColumns.VALIDATION_TYPE))} ¦ 1 ¦ 1 ¦ 30","","for(nRow < siMain.ActiveSheet.Rows.Count)","spdProjectRouteInfo ¦ sSheetName ¦ sSheetName ¦ 1 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InsertBaseRow","878","","SHEET","GetSheetInfo","EXPR","","","","{?spdProjectRouteInfo.Name} ¦ {?siMain.GetValue(nRow, siMain.GetColumnIndex(DefColumns.VALIDATION_TYPE))}","","for(nRow < siMain.ActiveSheet.Rows.Count)","spdProjectRouteInfo.Name ¦ sSheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InsertBaseRow","879","","SHEET","ChangeSheet","EXPR","","","","{?siMain.GetValue(nRow, siMain.GetColumnIndex(DefColumns.VALIDATION_TYPE))}","","for(nRow < siMain.ActiveSheet.Rows.Count)","sSheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","SpdMain_CellClick","1000","","SHEET","ChangeSheet","EXPR","","","","{?siMain.GetValue(nRow, siMain.GetColumnIndex(DefColumns.VALIDATION_TYPE))}","","else!(nCol == siMain.GetColumnIndex(""QUERY"") && !e.ColumnHeader) ⟫ else!(nCol == siMain.GetColumnIndex(""OPEN"") && !e.ColumnHeader)","sSheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","SpdMain_CellClick","1001","","SHEET","ChangeActiveSheet","EXPR","","","","{?siMain.GetValue(nRow, siMain.GetColumnIndex(DefColumns.VALIDATION_TYPE))}","sSheetName","else!(nCol == siMain.GetColumnIndex(""QUERY"") && !e.ColumnHeader) ⟫ else!(nCol == siMain.GetColumnIndex(""OPEN"") && !e.ColumnHeader)","sSheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","SetCalendar","1264","","COLUMN","AddNumColumn","DB_DRIVEN","{?a.Field<string>(DefColumns.YYYYMM_NAME)}","{?a.Field<string>(DefColumns.YYYYMM)}","","{?a.Field<string>(DefColumns.YYYYMM_NAME)} ¦ {?a.Field<string>(DefColumns.YYYYMM)} ¦ {?FPMerge.None} ¦ 75 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","foreach(a in dtCalendar.AsEnumerable())","sYYYYMM_NAME ¦ sYYYYMM ¦ FPMerge.None ¦ 75 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","424","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","425","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","426","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","427","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","475","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","476","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","477","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.Designer.cs","SCP0039_ValidationMaster","InitializeComponent","478","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (30 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InsertBaseRow","820","dtMasterValidation.Rows[i]","VALID_YN","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InsertBaseRow","827","dr","VALIDATION_TYPE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InsertBaseRow","827","dtMasterValidation.Rows[i]","SEGMENT2","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InsertBaseRow","828","dr","COUNT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InsertBaseRow","829","dr","IMPACT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InsertBaseRow","829","dtMasterValidation.Rows[i]","ATTRIBUTE3","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InsertBaseRow","830","dr","SHEET_NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InsertBaseRow","830","dtMasterValidation.Rows[i]","SEGMENT2","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InsertBaseRow","831","dr","PROGRAM_ID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InsertBaseRow","831","dtMasterValidation.Rows[i]","SEGMENT4","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InsertBaseRow","832","dr","PROCEDURE_NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InsertBaseRow","832","dtMasterValidation.Rows[i]","SEGMENT5","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InsertBaseRow","833","dr","CONSTRAINTS01","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InsertBaseRow","833","dtMasterValidation.Rows[i]","ATTRIBUTE1","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InsertBaseRow","839","dtMasterValidation.Rows[i]","ATTRIBUTE2","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InsertBaseRow","845","dr","VALIDATION_TYPE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InsertBaseRow","845","dtMasterValidation.Rows[i]","SEGMENT2","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InsertBaseRow","846","dr","COUNT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InsertBaseRow","847","dr","IMPACT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InsertBaseRow","847","dtMasterValidation.Rows[i]","ATTRIBUTE3","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InsertBaseRow","848","dr","SHEET_NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InsertBaseRow","848","dtMasterValidation.Rows[i]","SEGMENT2","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InsertBaseRow","849","dr","PROGRAM_ID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InsertBaseRow","849","dtMasterValidation.Rows[i]","SEGMENT4","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InsertBaseRow","850","dr","PROCEDURE_NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InsertBaseRow","850","dtMasterValidation.Rows[i]","SEGMENT5","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InsertBaseRow","851","dr","CONSTRAINTS01","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","InsertBaseRow","851","dtMasterValidation.Rows[i]","ATTRIBUTE1","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","SetCalendar","1247","dt.Rows[0]","FROM_VALUE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster\SCP0039_ValidationMaster.cs","SCP0039_ValidationMaster","SetCalendar","1248","dt.Rows[0]","TO_VALUE","[]"
```

### FILE commented_calls.csv (0 rows)
```csv
"variant","file","line","kind","candidate","key","status"
```

# SCP0130 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.
> ⚠ .sln 미등록 전용 프로젝트(current 로 취급 · files.csv sln_registered=N): 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.csproj

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.csproj | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.csproj | 1625 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.csproj | 762 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| button:FindButton | FindButton > FindData_Main | 619 | SCP.SCP0130_GET_VIRTUAL_BOM | MATCH | SP SCP0130_GET_VIRTUAL_BOM |
| button:FindButton | FindButton > FindData_Main | 619 | SCP.SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION | MATCH | SP SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION |
| button:SaveButton | SaveButton > SaveData > FindData_Main | 619 | SCP.SCP0130_GET_VIRTUAL_BOM | MATCH | SP SCP0130_GET_VIRTUAL_BOM |
| button:SaveButton | SaveButton > SaveData > FindData_Main | 619 | SCP.SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION | MATCH | SP SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION |
| button:SaveButton | SaveButton > SaveData | 952 | SCP.SCP0130_SVAE_VIRTUAL_BOM | MATCH | SP SCP0130_SVAE_VIRTUAL_BOM |
| button:SaveButton | SaveButton > SaveData | 1223 | SCP.SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION | MATCH | SP SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION |
| event:this.Load | Form_Load > InitControls | 193 | biz:CommonData.YesOrNo | BIZ_MATCH |  |
| event:this.spdMain.ActiveSheetChanged | SpdMain_ActiveSheetChanged > GetSearchInfo | 245 | SCP.SCP0130_GET_SEARCH_INFO | MATCH | SP SCP0130_GET_SEARCH_INFO |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| biz:CommonData.YesOrNo | BIZ_MATCH | 1 |  |  |  |
| SCP.SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION | MATCH | 1 | SP SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION | EXEC:SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION, SELECT:SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION, SELECT:SCP_OPMZ_VIRTUAL_BOM, REF:STRING_SPLIT |  |
| SCP.SCP0130_GET_SEARCH_INFO | MATCH | 1 | SP SCP0130_GET_SEARCH_INFO | EXEC:SCP0130_GET_SEARCH_INFO, SELECT:SCP_OPMZ_PLAN_GR_M, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCP_OPMZ_VIRTUAL_BOM, SELECT:SCP_MST_FINAL_ITEM |  |
| SCP.SCP0130_GET_VIRTUAL_BOM | MATCH | 1 | SP SCP0130_GET_VIRTUAL_BOM | EXEC:SCP0130_GET_VIRTUAL_BOM, SELECT:SCP_OPMZ_VIRTUAL_BOM, REF:STRING_SPLIT |  |
| SCP.SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION | MATCH | 1 | SP SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION | EXEC:SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION, INSERT:SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION, UPDATE:SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION, DELETE:SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION, INSERT:SCM_SYS_LOG_BATCH |  |
| SCP.SCP0130_SVAE_VIRTUAL_BOM | MATCH | 1 | SP SCP0130_SVAE_VIRTUAL_BOM | EXEC:SCP0130_SVAE_VIRTUAL_BOM, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCM_MST_ITEM_SN, SELECT:C1, MERGE:SCP_OPMZ_VIRTUAL_BOM, SELECT:SCP_OPMZ_VIRTUAL_BOM, UPDATE:SCP_OPMZ_VIRTUAL_BOM, DELETE:SCP_OPMZ_VIRTUAL_BOM, INSERT:SCM_SYS_LOG_BATCH |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| CopyPlantSite | row | CODE, NAME |
| SpdMain_ClipboardPasted | dtPlanGroup.Select().Where(c => c["NAME"].ToString() == siMain.ActiveSheet.Cells[iRow, iCol].Text).FirstOrDefault() | CODE |
| SpdMain_ClipboardPasted | c | NAME |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| DataBind | InitControls:193 | UsrComboBox.DataBind | CODE, NAME |
| GetCheckedListValue | RefreshPlanGroupByDivision:322, RefreshSiteByPlanGroup:335, RefreshSiteByDivision:352, RefreshDivisionByItem:384, FindData_Main:596, FindData_Main:597, FindData_Main:599, FindData_Main:602 | CString.GetCheckedListValue | CODE |
| SetSheetHeaderColumnSCP | InitSpread:433, SetSpreadInit:462 | SpreadInfo.SetSheetHeaderColumnSCP | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |
| SaveData | SaveButton:548 | PersonalSettingPopup.SaveData | DefaultGroupID, Default_GroupID, Language, TimeZone, USER_ID |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this | Load | Form_Load | .ctor:149 |
| cboDivision | SelectedIndexChanged | ClbDivision_SelectedIndexChanged | InitEvent:468 |
| clbPlanGroup | SelectedIndexChanged | CboPlanGroup_SelectedIndexChanged | InitEvent:469 |
| this.spdMain | TopChange | SpdMain_TopChange | InitEvent:471 |
| this.spdMain | CellClick | spdMain_CellClick | InitEvent:472 |
| this.spdMain | CellDoubleClick | SpdMain_CellDoubleClick | InitEvent:473 |
| this.spdMain | ClipboardPasted | SpdMain_ClipboardPasted | InitEvent:474 |
| this.btnItemId | Click | btnItemId_Click | InitEvent:476 |
| this.spdMain | ActiveSheetChanged | SpdMain_ActiveSheetChanged | InitEvent:478 |
| this.spdMain | ActiveSheetChanging | spdSub_ActiveSheetChanging | InitEvent:479 |
| datePicker | ValueChanged | DatePicker_ValueChanged | InitEvent:481 |

## 6. 컨트롤 (29개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 8 | lblCombo1, lblValid, lblChildMaterial, layDate, lblItemId, lblItemIdButton, lblPlanGroup, lblSite |
| EmptySpaceItem | 7 | emptySpaceItem5, emptySpaceItem6, emptySpaceItem3, emptySpaceItem4, emptySpaceItem1, emptySpaceItem7, emptySpaceItem8 |
| UsrButton | 2 | btnItemId, usrButton1 |
| UsrCheckedList | 2 | clbPlanGroup, clbSite |
| SheetView | 1 | spdMain_Sheet1 |
| FpSpread | 1 | spdMain |
| UsrLayoutControl | 1 | usrLayoutControl2 |
| UsrCheckedList2 | 1 | clbChildMaterial |
| UsrComboBox | 1 | cboValid |
| UsrCombo | 1 | cboDivision |
| UsrMultiLineEditor | 1 | txtItemId |
| UsrDatePicker | 1 | datePicker |
| LayoutControlGroup | 1 | layoutControlGroup2 |
| UsrConditionPanel | 1 | pnlCondition |

## 7. 확인 필요 (0건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 78 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_ADM_LOOKUP_MASTER_DETAIL_H | 2 | dbmeta_dbo_SCM_ADM_LOOKUP_MASTER_DETAIL_H.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 27 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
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
| SCM_MST_SHEET_COLUMNS | SCP0130 | Scheduled Reciept Information | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 |
| SCM_MST_SHEET_COLUMNS | SCP0130 | Virtual Bom | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 | 14/0 |

실제 SP 실행 결과와 매칭되는 시트가 없습니다 (grid 단계 미실행 또는 시트명 불일치).

## 11. 코드로 정의된 Grid — 구성 방식: **META(프레임워크) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: Virtual BOM, Scheduled Reciept Information
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumnSCP@InitSpread:433, SetSheetHeaderColumnSCP@SetSpreadInit:462

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| InitializeComponent |  | 103 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 104 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 105 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 106 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Scheduled Reciept Information | META+코드연결 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 |
| Virtual Bom | META+코드연결 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (6 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","InitControls","193","derived","biz","CommonData.YesOrNo","biz:CommonData.YesOrNo","BIZ_MATCH","","","UsrComboBox.DataBind[case Type.YesOrNo:Type.YesOrNo] > Data.Common[case param:Type.YesOrNo] > Data.CallBizData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","GetSearchInfo","245","ctor","fox","SCP.SCP0130_GET_SEARCH_INFO","SCP.SCP0130_GET_SEARCH_INFO","MATCH","SP SCP0130_GET_SEARCH_INFO","EXEC:SCP0130_GET_SEARCH_INFO, SELECT:SCP_OPMZ_PLAN_GR_M, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCP_OPMZ_VIRTUAL_BOM, SELECT:SCP_MST_FINAL_ITEM","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","FindData_Main","619","ctor","fox","SCP.SCP0130_GET_VIRTUAL_BOM","SCP.SCP0130_GET_VIRTUAL_BOM","MATCH","SP SCP0130_GET_VIRTUAL_BOM","EXEC:SCP0130_GET_VIRTUAL_BOM, SELECT:SCP_OPMZ_VIRTUAL_BOM, REF:STRING_SPLIT","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","FindData_Main","619","ctor","fox","SCP.SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION","SCP.SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION","MATCH","SP SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION","EXEC:SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION, SELECT:SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION, SELECT:SCP_OPMZ_VIRTUAL_BOM, REF:STRING_SPLIT","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","SaveData","952","ctor","fox","SCP.SCP0130_SVAE_VIRTUAL_BOM","SCP.SCP0130_SVAE_VIRTUAL_BOM","MATCH","SP SCP0130_SVAE_VIRTUAL_BOM","EXEC:SCP0130_SVAE_VIRTUAL_BOM, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCM_MST_ITEM_SN, SELECT:C1, MERGE:SCP_OPMZ_VIRTUAL_BOM, SELECT:SCP_OPMZ_VIRTUAL_BOM, UPDATE:SCP_OPMZ_VIRTUAL_BOM, DELETE:SCP_OPMZ_VIRTUAL_BOM, INSERT:SCM_SYS_LOG_BATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","SaveData","1223","ctor","fox","SCP.SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION","SCP.SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION","MATCH","SP SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION","EXEC:SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION, INSERT:SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION, UPDATE:SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION, DELETE:SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION, INSERT:SCM_SYS_LOG_BATCH","",""
```

### FILE flow.csv (8 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","event","this.Load","Form_Load > InitControls","InitControls","193","biz:CommonData.YesOrNo","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","event","this.spdMain.ActiveSheetChanged","SpdMain_ActiveSheetChanged > GetSearchInfo","GetSearchInfo","245","SCP.SCP0130_GET_SEARCH_INFO","MATCH","SP SCP0130_GET_SEARCH_INFO","EXEC:SCP0130_GET_SEARCH_INFO, SELECT:SCP_OPMZ_PLAN_GR_M, SELECT:SCM_MST_SITE, SELECT:SCM_MST_SITE_ITEM, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCP_OPMZ_VIRTUAL_BOM, SELECT:SCP_MST_FINAL_ITEM"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","button","FindButton","FindButton > FindData_Main","FindData_Main","619","SCP.SCP0130_GET_VIRTUAL_BOM","MATCH","SP SCP0130_GET_VIRTUAL_BOM","EXEC:SCP0130_GET_VIRTUAL_BOM, SELECT:SCP_OPMZ_VIRTUAL_BOM, REF:STRING_SPLIT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","button","FindButton","FindButton > FindData_Main","FindData_Main","619","SCP.SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION","MATCH","SP SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION","EXEC:SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION, SELECT:SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION, SELECT:SCP_OPMZ_VIRTUAL_BOM, REF:STRING_SPLIT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","button","SaveButton","SaveButton > SaveData","SaveData","952","SCP.SCP0130_SVAE_VIRTUAL_BOM","MATCH","SP SCP0130_SVAE_VIRTUAL_BOM","EXEC:SCP0130_SVAE_VIRTUAL_BOM, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCM_MST_ITEM_SN, SELECT:C1, MERGE:SCP_OPMZ_VIRTUAL_BOM, SELECT:SCP_OPMZ_VIRTUAL_BOM, UPDATE:SCP_OPMZ_VIRTUAL_BOM, DELETE:SCP_OPMZ_VIRTUAL_BOM, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","button","SaveButton","SaveButton > SaveData","SaveData","1223","SCP.SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION","MATCH","SP SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION","EXEC:SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, SELECT:SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION, INSERT:SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION, UPDATE:SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION, DELETE:SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","button","SaveButton","SaveButton > SaveData > FindData_Main","FindData_Main","619","SCP.SCP0130_GET_VIRTUAL_BOM","MATCH","SP SCP0130_GET_VIRTUAL_BOM","EXEC:SCP0130_GET_VIRTUAL_BOM, SELECT:SCP_OPMZ_VIRTUAL_BOM, REF:STRING_SPLIT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","button","SaveButton","SaveButton > SaveData > FindData_Main","FindData_Main","619","SCP.SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION","MATCH","SP SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION","EXEC:SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION, SELECT:SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION, SELECT:SCP_OPMZ_VIRTUAL_BOM, REF:STRING_SPLIT"
```

### FILE events.csv (11 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation",".ctor","149","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","InitEvent","468","cboDivision","SelectedIndexChanged","ClbDivision_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","InitEvent","469","clbPlanGroup","SelectedIndexChanged","CboPlanGroup_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","InitEvent","471","this.spdMain","TopChange","SpdMain_TopChange","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","InitEvent","472","this.spdMain","CellClick","spdMain_CellClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","InitEvent","473","this.spdMain","CellDoubleClick","SpdMain_CellDoubleClick","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","InitEvent","474","this.spdMain","ClipboardPasted","SpdMain_ClipboardPasted","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","InitEvent","476","this.btnItemId","Click","btnItemId_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","InitEvent","478","this.spdMain","ActiveSheetChanged","SpdMain_ActiveSheetChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","InitEvent","479","this.spdMain","ActiveSheetChanging","spdSub_ActiveSheetChanging","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","InitEvent","481","datePicker","ValueChanged","DatePicker_ValueChanged","+="
```

### FILE controls.csv (29 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","spdMain","FarPoint.Win.Spread.FpSpread","this","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","pnlCondition","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","clbChildMaterial","GSCM.Windows.Forms.Controls.UsrCheckedList2","usrLayoutControl2","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","cboValid","GSCM.Windows.Forms.Controls.UsrComboBox","usrLayoutControl2","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","cboDivision","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","txtItemId","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","btnItemId","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","datePicker","GSCM.Windows.Forms.Controls.UsrDatePicker","usrLayoutControl2","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","lblCombo1","DevExpress.XtraLayout.LayoutControlItem","","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","emptySpaceItem5","DevExpress.XtraLayout.EmptySpaceItem","","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","emptySpaceItem6","DevExpress.XtraLayout.EmptySpaceItem","","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","lblValid","DevExpress.XtraLayout.LayoutControlItem","","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","emptySpaceItem3","DevExpress.XtraLayout.EmptySpaceItem","","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","emptySpaceItem4","DevExpress.XtraLayout.EmptySpaceItem","","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","49"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","lblChildMaterial","DevExpress.XtraLayout.LayoutControlItem","","50"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","layDate","DevExpress.XtraLayout.LayoutControlItem","","51"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","lblItemId","DevExpress.XtraLayout.LayoutControlItem","","52"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","lblItemIdButton","DevExpress.XtraLayout.LayoutControlItem","","53"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","emptySpaceItem7","DevExpress.XtraLayout.EmptySpaceItem","","54"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","emptySpaceItem8","DevExpress.XtraLayout.EmptySpaceItem","","55"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","pnlCondition","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","56"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","usrButton1","GSCM.Windows.Forms.Controls.UsrButton","","57"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","clbPlanGroup","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","58"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","lblPlanGroup","DevExpress.XtraLayout.LayoutControlItem","","59"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","clbSite","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","60"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","lblSite","DevExpress.XtraLayout.LayoutControlItem","","61"
```

### FILE props.csv (55 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","132","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","137","spdMain","Size","new System.Drawing.Size(1415, 574)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","151","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","156","usrLayoutControl2","Size","new System.Drawing.Size(1415, 75)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","158","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","194","clbChildMaterial","Size","new System.Drawing.Size(191, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","210","cboValid","Size","new System.Drawing.Size(107, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","243","cboDivision","Size","new System.Drawing.Size(181, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","277","txtItemId","Size","new System.Drawing.Size(189, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","310","btnItemId","Size","new System.Drawing.Size(35, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","347","datePicker","Size","new System.Drawing.Size(108, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","374","layoutControlGroup2","Size","new System.Drawing.Size(1415, 78)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","379","lblCombo1","Control","this.cboDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","385","lblCombo1","Size","new System.Drawing.Size(250, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","387","lblCombo1","Text","""Division*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","398","emptySpaceItem5","Size","new System.Drawing.Size(76, 58)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","408","emptySpaceItem6","Size","new System.Drawing.Size(10, 58)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","414","lblValid","Control","this.cboValid"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","421","lblValid","Size","new System.Drawing.Size(180, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","423","lblValid","Text","""Valid"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","436","emptySpaceItem3","Size","new System.Drawing.Size(10, 58)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","447","emptySpaceItem4","Size","new System.Drawing.Size(280, 58)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","458","emptySpaceItem1","Size","new System.Drawing.Size(10, 58)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","464","lblChildMaterial","Control","this.clbChildMaterial"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","469","lblChildMaterial","Size","new System.Drawing.Size(270, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","471","lblChildMaterial","Text","""Child Material"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","478","layDate","Control","this.datePicker"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","484","layDate","Size","new System.Drawing.Size(180, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","486","layDate","Text","""From Date"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","493","lblItemId","Control","this.txtItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","499","lblItemId","Size","new System.Drawing.Size(270, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","501","lblItemId","Text","""Parent Model"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","508","lblItemIdButton","Control","this.btnItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","514","lblItemIdButton","Size","new System.Drawing.Size(39, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","516","lblItemIdButton","Text","""layoutControlItem1"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","525","emptySpaceItem7","Size","new System.Drawing.Size(270, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","533","emptySpaceItem8","Size","new System.Drawing.Size(39, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","539","pnlCondition","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","542","pnlCondition","Size","new System.Drawing.Size(1415, 75)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","544","pnlCondition","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","575","usrButton1","Size","new System.Drawing.Size(75, 23)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","613","clbPlanGroup","Size","new System.Drawing.Size(181, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","622","lblPlanGroup","Control","this.clbPlanGroup"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","628","lblPlanGroup","Size","new System.Drawing.Size(250, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","630","lblPlanGroup","Text","""Plan Group"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","667","clbSite","Size","new System.Drawing.Size(191, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","676","lblSite","Control","this.clbSite"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","682","lblSite","Size","new System.Drawing.Size(270, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","684","lblSite","Text","""Plant Site"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","698","this","Text","""Integration PSI"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","btnItemId_Click","1462","txtItemId","Text","itemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","SpdMain_ActiveSheetChanged","1473","btnItemId","Visible","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","SpdMain_ActiveSheetChanged","1477","lblChildMaterial","Text","""Child Material"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","SpdMain_ActiveSheetChanged","1488","btnItemId","Visible","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","SpdMain_ActiveSheetChanged","1493","lblChildMaterial","Text","""Material"""
```

### FILE grid_effective.csv (27 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"Scheduled Reciept Information","META+코드연결","CREATED_BY","Create By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Scheduled Reciept Information","META+코드연결","CREATION_DATE","Creation Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Scheduled Reciept Information","META+코드연결","DIVISION_ID","Division*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Scheduled Reciept Information","META+코드연결","ITEM_ID_CHILD","Item*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Scheduled Reciept Information","META+코드연결","LAST_UPDATE_DATE","Last Update Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Scheduled Reciept Information","META+코드연결","LAST_UPDATED_BY","Last Update By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Scheduled Reciept Information","META+코드연결","OPMZ_PLAN_GR_ID","Plan Group*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Scheduled Reciept Information","META+코드연결","PLANT_SITE_ID","Plant Site*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Scheduled Reciept Information","META+코드연결","PRE_KEY_VALUES","PRE_KEY_VALUES","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Scheduled Reciept Information","META+코드연결","TO_EXPC_QTY","Qty*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Scheduled Reciept Information","META+코드연결","TO_YYYYMMDD","Arrival Date*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Scheduled Reciept Information","META+코드연결","VALID_YN","Valid","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Scheduled Reciept Information","META+코드연결","VALUE_DESCRIPTION","Description","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Virtual Bom","META+코드연결","CREATED_BY","Create By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Virtual Bom","META+코드연결","CREATION_DATE","Creation Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Virtual Bom","META+코드연결","DIVISION_ID","Division*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Virtual Bom","META+코드연결","ITEM_ID","Parent Item*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Virtual Bom","META+코드연결","ITEM_ID_CHILD","Child Item*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Virtual Bom","META+코드연결","LAST_UPDATE_DATE","Last Update Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Virtual Bom","META+코드연결","LAST_UPDATED_BY","Last Update By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Virtual Bom","META+코드연결","OPMZ_PLAN_GR_ID","Plan Group*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Virtual Bom","META+코드연결","PLANT_SITE_ID","Plant Site*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Virtual Bom","META+코드연결","PRE_KEY_VALUES","PRE_KEY_VALUES","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Virtual Bom","META+코드연결","TO_EXPC_QTY","Consume Qty*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Virtual Bom","META+코드연결","TO_YYYYMMDD","Valid To*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Virtual Bom","META+코드연결","VALID_YN","Valid","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Virtual Bom","META+코드연결","VALUE_DESCRIPTION","Description","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
```

### FILE grid_code.csv (20 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","CreateSpread","393","Virtual BOM","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Virtual BOM ¦ Virtual BOM ¦ 1 ¦ 1 ¦ 30","","","spdMain ¦ SpdSheet.sht01VirtualBom ¦ SpdSheet.sht01VirtualBom ¦ 1 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","CreateSpread","394","Scheduled Reciept Information","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Scheduled Reciept Information ¦ Scheduled Reciept Information ¦ 1 ¦ 1 ¦ 30","","","spdMain ¦ SpdSheet.sht02Sir ¦ SpdSheet.sht02Sir ¦ 1 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","CreateSpread","396","Virtual BOM","SHEET","GetSheetInfo","HARDCODED","","","","{?spdMain.Name} ¦ Virtual BOM","","","spdMain.Name ¦ SpdSheet.sht01VirtualBom"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","CreateSpread","399","Scheduled Reciept Information","SHEET","GetSheetInfo","HARDCODED","","","","{?spdMain.Name} ¦ Scheduled Reciept Information","","","spdMain.Name ¦ SpdSheet.sht02Sir"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","CreateSpread","402","Scheduled Reciept Information","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","InitSpread","413","","SHEET","InitSheet","EXPR","","","","{?spreadInfo.SheetName}","","if(spreadInfo.SheetName == ""Virtual BOM"")","spreadInfo.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","InitSpread","424","","SHEET","InitSheet","EXPR","","","","{?spreadInfo.SheetName}","","else!(spreadInfo.SheetName == ""Virtual BOM"") ⟫ if(spreadInfo.SheetName == ""Scheduled Reciept Information"")","spreadInfo.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","InitSpread","433","","META_BUILD","SetSheetHeaderColumnSCP","EXPR","","","","{p:spreadInfo} ¦ 1 ¦ {?false} ¦ ","siObj,iColumnHeaderRowCount,chkAll,datePreColumnName","","spreadInfo ¦ 1 ¦ false ¦ """""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","InitSpread","443","0","SHEET","ChangeSheet","EXPR","","","","0","","","0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","InitSpread","444","Virtual BOM","SHEET","ChangeActiveSheet","HARDCODED","","","","Virtual BOM","sSheetName","","SpdSheet.sht01VirtualBom"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","SetSpreadInit","453","0","SHEET","ChangeSheet","EXPR","","","","0","","if(sheetName.Equals(""Virtual BOM""))","0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","SetSpreadInit","454","0","SHEET","InitSheet","EXPR","","","","0","","if(sheetName.Equals(""Virtual BOM""))","0"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","SetSpreadInit","462","0","META_BUILD","SetSheetHeaderColumnSCP","EXPR","","","","{p:siObj} ¦ 1 ¦ {?false} ¦ ","siObj,iColumnHeaderRowCount,chkAll,datePreColumnName","","siObj ¦ 1 ¦ false ¦ """""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","EditButton","537","","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?spdMain.ActiveSheetIndex}","","if(spdMain != null)","spdMain.Name ¦ spdMain.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","FindData_Main","578","Virtual BOM","SHEET","ChangeSheet","HARDCODED","","","","Virtual BOM","","if(_sActiveSheetName == ""Virtual BOM"")","SpdSheet.sht01VirtualBom"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","FindData_Main","586","Scheduled Reciept Information","SHEET","ChangeSheet","HARDCODED","","","","Scheduled Reciept Information","","else!(_sActiveSheetName == ""Virtual BOM"")","SpdSheet.sht02Sir"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","103","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","104","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","105","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.Designer.cs","SCP0130_ScheduledRecieptInformation","InitializeComponent","106","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (4 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","CopyPlantSite","306","row","CODE","Field"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","CopyPlantSite","307","row","NAME","Field"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","SpdMain_ClipboardPasted","1435","dtPlanGroup.Select().Where(c => c[""NAME""].ToString() == siMain.ActiveSheet.Cells[iRow, iCol].Text).FirstOrDefault()","CODE","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.cs","SCP0130_ScheduledRecieptInformation","SpdMain_ClipboardPasted","1435","c","NAME","[]"
```

### FILE commented_calls.csv (0 rows)
```csv
"variant","file","line","kind","candidate","key","status"
```

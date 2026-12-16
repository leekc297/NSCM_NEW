# SCP0023 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.csproj | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.csproj | 534 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.csproj | 468 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| event:cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | 328 | biz:CommonData.CommonDataList [code=PlantSiteByDivisionOSP] | BIZ_MATCH |  |
| button:FindButton | FindButton > FindData_Main | 365 | SCP.SCP0023_GET_OUTSOURCING_CAPA | MATCH | SP SCP0023_GET_OUTSOURCING_CAPA |
| button:SaveButton | SaveButton > SaveData | 296 | SCP.SCP0023_SAVE_OUTSOURCING_CAPA | MATCH | SP SCP0023_SAVE_OUTSOURCING_CAPA |
| button:SaveButton | SaveButton > SaveData > FindData_Main | 365 | SCP.SCP0023_GET_OUTSOURCING_CAPA | MATCH | SP SCP0023_GET_OUTSOURCING_CAPA |
| event:this.Load | Form_Load > InitControls > SetChangedControl | 328 | biz:CommonData.CommonDataList [code=PlantSiteByDivisionOSP] | BIZ_MATCH |  |
| unreached:(진입점 미연결) | GetSpdTitle | 158 | biz:CommonData.CommonDataList [code=SpreadTitle] | BIZ_MATCH |  |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| biz:CommonData.CommonDataList [code=PlantSiteByDivisionOSP] | BIZ_MATCH | 1 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_MST_SITE, UP_FX_GetCommonDataList:REF:STRING_SPLIT |
| biz:CommonData.CommonDataList [code=SpreadTitle] | BIZ_MATCH | 1 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_MST_SHEET_COLUMNS |
| SCP.SCP0023_GET_OUTSOURCING_CAPA | MATCH | 1 | SP SCP0023_GET_OUTSOURCING_CAPA | EXEC:SCP0023_GET_OUTSOURCING_CAPA, INSERT:#TBLDYNAMICPIVOT_SCP0023_NICKITEM, SELECT:SCM_MST_ITEM_SN, INSERT:#TBLDYNAMICPIVOT_SCP0023_PLANT, SELECT:SCM_MST_SITE, SELECT:SCM_MST_VENDOR, SELECT:SCM_MST_SITE_ITEM_PRIORITY, REF:STRING_SPLIT, SELECT:#TBLDYNAMICPIVOT_SCP0023_NICKITEM, SELECT:SCP_MST_OUTSOURCING_CAPA, SELECT:#TBLDYNAMICPIVOT_SCP0023_PLANT |  |
| SCP.SCP0023_SAVE_OUTSOURCING_CAPA | MATCH | 1 | SP SCP0023_SAVE_OUTSOURCING_CAPA | EXEC:SCP0023_SAVE_OUTSOURCING_CAPA, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, EXEC:PR_SCP_MST_OUTSOURCING_CAPA_HIST, MERGE:SCP_MST_OUTSOURCING_CAPA, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCP_MST_OUTSOURCING_CAPA_H |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| SetSheetHeaderColumn | InitSpread_2:152, InitSpread:167 | SpreadInfo.SetSheetHeaderColumn | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |
| SaveData | SaveButton:256 | PersonalSettingPopup.SaveData | DefaultGroupID, Default_GroupID, Language, TimeZone, USER_ID |
| GetCheckedListValue | SetChangedControl:326, FindData_Main:343, FindData_Main:344 | CString.GetCheckedListValue | CODE |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this.spdMain | EditModeOff | SpdMain_EditModeOff | InitializeComponent:376 |
| this.spdMain | EditChange | SpdMain_EditChange | InitializeComponent:377 |
| this | Load | Form_Load | .ctor:107 |
| btnItemId | Click | BtnItemId_Click | InitEvent:191 |
| cboDivision | SelectedIndexChanged | CboDivision_SelectedIndexChanged | InitEvent:192 |
| dsdmMain | Changed | SpdMain_Changed | InitEvent:196 |

## 6. 컨트롤 (17개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 5 | Division, layoutControlItem7, lblItemId, layoutControlItem4, layoutControlItem13 |
| UsrButton | 2 | usrButton1, btnItemId |
| UsrConditionPanel | 1 | usrConditionPanel1 |
| UsrLayoutControl | 1 | usrLayoutControl2 |
| UsrCombo | 1 | cboDivision |
| UsrCheckedList | 1 | clbPlantSite |
| UsrMultiLineEditor | 1 | txtItemId |
| TextBox | 1 | txtNickName |
| LayoutControlGroup | 1 | layoutControlGroup2 |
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
| dbo.SCM_ADM_LOOKUP_MASTER_DETAIL | 1 | dbmeta_dbo_SCM_ADM_LOOKUP_MASTER_DETAIL.csv |
| dbo.SCM_ADM_LOOKUP_MASTER_DETAIL_H | 15 | dbmeta_dbo_SCM_ADM_LOOKUP_MASTER_DETAIL_H.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 13 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.TB_FX_Favorite | 14 | dbmeta_dbo_TB_FX_Favorite.csv |
| dbo.TB_FX_GroupMenuAuth | 13 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| dbo.TB_FX_MenuItemInfo | 1 | dbmeta_dbo_TB_FX_MenuItemInfo.csv |
| dbo.TB_FX_ProgramInfo | 1 | dbmeta_dbo_TB_FX_ProgramInfo.csv |
| dbo.TB_FX_SearchCondition | 26 | dbmeta_dbo_TB_FX_SearchCondition.csv |

## 9. 주석/비활성 처리된 호출 (0건, 활성 집계 제외)
| 줄 | 값 | 상태 |
|---:|---|---|

## 10. Division별 Grid 정의 (메타 규칙 전개, 상세 grid_rule.csv)
규칙: DIVISION_ID 빈값=전체 / VISIBLE_FLAG·VALID_YN='Y' / USER_SELECTABLE_FLAG='N'=필수 / DEFAULT_FLAG='Y'=기본 / 그 외=선택. 셀 값은 `필수+기본/선택` 컬럼 수.

| 테이블 | 프로그램 | 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCM_MST_SHEET_COLUMNS | SCP0023 | Outsourcing Capacity | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 | 13/0 |

실제 SP 실행 결과와 매칭되는 시트가 없습니다 (grid 단계 미실행 또는 시트명 불일치).

## 11. 코드로 정의된 Grid — 구성 방식: **META(프레임워크) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: Outsourcing Capacity
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumn@InitSpread_2:152, SetSheetHeaderColumn@InitSpread:167

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| InitializeComponent |  | 393 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 394 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 395 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 396 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Outsourcing Capacity | META+코드연결 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (4 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.cs","SCP0023_OutsourcingCapacity","GetSpdTitle","158","derived","biz","CommonData.CommonDataList [code=SpreadTitle]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.SpreadTitle:Type.SpreadTitle] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.cs","SCP0023_OutsourcingCapacity","SaveData","296","ctor","fox","SCP.SCP0023_SAVE_OUTSOURCING_CAPA","SCP.SCP0023_SAVE_OUTSOURCING_CAPA","MATCH","SP SCP0023_SAVE_OUTSOURCING_CAPA","EXEC:SCP0023_SAVE_OUTSOURCING_CAPA, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, EXEC:PR_SCP_MST_OUTSOURCING_CAPA_HIST, MERGE:SCP_MST_OUTSOURCING_CAPA, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCP_MST_OUTSOURCING_CAPA_H","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.cs","SCP0023_OutsourcingCapacity","SetChangedControl","328","derived","biz","CommonData.CommonDataList [code=PlantSiteByDivisionOSP]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.PlantSiteByDivisionOSP:Type.PlantSiteByDivisionOSP] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.cs","SCP0023_OutsourcingCapacity","FindData_Main","365","ctor","fox","SCP.SCP0023_GET_OUTSOURCING_CAPA","SCP.SCP0023_GET_OUTSOURCING_CAPA","MATCH","SP SCP0023_GET_OUTSOURCING_CAPA","EXEC:SCP0023_GET_OUTSOURCING_CAPA, INSERT:#TBLDYNAMICPIVOT_SCP0023_NICKITEM, SELECT:SCM_MST_ITEM_SN, INSERT:#TBLDYNAMICPIVOT_SCP0023_PLANT, SELECT:SCM_MST_SITE, SELECT:SCM_MST_VENDOR, SELECT:SCM_MST_SITE_ITEM_PRIORITY, REF:STRING_SPLIT, SELECT:#TBLDYNAMICPIVOT_SCP0023_NICKITEM, SELECT:SCP_MST_OUTSOURCING_CAPA, SELECT:#TBLDYNAMICPIVOT_SCP0023_PLANT","",""
```

### FILE flow.csv (6 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.cs","SCP0023_OutsourcingCapacity","event","this.Load","Form_Load > InitControls > SetChangedControl","SetChangedControl","328","biz:CommonData.CommonDataList [code=PlantSiteByDivisionOSP]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.cs","SCP0023_OutsourcingCapacity","event","cboDivision.SelectedIndexChanged","CboDivision_SelectedIndexChanged > SetChangedControl","SetChangedControl","328","biz:CommonData.CommonDataList [code=PlantSiteByDivisionOSP]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.cs","SCP0023_OutsourcingCapacity","button","FindButton","FindButton > FindData_Main","FindData_Main","365","SCP.SCP0023_GET_OUTSOURCING_CAPA","MATCH","SP SCP0023_GET_OUTSOURCING_CAPA","EXEC:SCP0023_GET_OUTSOURCING_CAPA, INSERT:#TBLDYNAMICPIVOT_SCP0023_NICKITEM, SELECT:SCM_MST_ITEM_SN, INSERT:#TBLDYNAMICPIVOT_SCP0023_PLANT, SELECT:SCM_MST_SITE, SELECT:SCM_MST_VENDOR, SELECT:SCM_MST_SITE_ITEM_PRIORITY, REF:STRING_SPLIT, SELECT:#TBLDYNAMICPIVOT_SCP0023_NICKITEM, SELECT:SCP_MST_OUTSOURCING_CAPA, SELECT:#TBLDYNAMICPIVOT_SCP0023_PLANT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.cs","SCP0023_OutsourcingCapacity","button","SaveButton","SaveButton > SaveData","SaveData","296","SCP.SCP0023_SAVE_OUTSOURCING_CAPA","MATCH","SP SCP0023_SAVE_OUTSOURCING_CAPA","EXEC:SCP0023_SAVE_OUTSOURCING_CAPA, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, EXEC:PR_SCP_MST_OUTSOURCING_CAPA_HIST, MERGE:SCP_MST_OUTSOURCING_CAPA, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCP_MST_OUTSOURCING_CAPA_H"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.cs","SCP0023_OutsourcingCapacity","button","SaveButton","SaveButton > SaveData > FindData_Main","FindData_Main","365","SCP.SCP0023_GET_OUTSOURCING_CAPA","MATCH","SP SCP0023_GET_OUTSOURCING_CAPA","EXEC:SCP0023_GET_OUTSOURCING_CAPA, INSERT:#TBLDYNAMICPIVOT_SCP0023_NICKITEM, SELECT:SCM_MST_ITEM_SN, INSERT:#TBLDYNAMICPIVOT_SCP0023_PLANT, SELECT:SCM_MST_SITE, SELECT:SCM_MST_VENDOR, SELECT:SCM_MST_SITE_ITEM_PRIORITY, REF:STRING_SPLIT, SELECT:#TBLDYNAMICPIVOT_SCP0023_NICKITEM, SELECT:SCP_MST_OUTSOURCING_CAPA, SELECT:#TBLDYNAMICPIVOT_SCP0023_PLANT"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.cs","SCP0023_OutsourcingCapacity","unreached","(진입점 미연결)","GetSpdTitle","GetSpdTitle","158","biz:CommonData.CommonDataList [code=SpreadTitle]","BIZ_MATCH","",""
```

### FILE events.csv (6 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","376","this.spdMain","EditModeOff","SpdMain_EditModeOff","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","377","this.spdMain","EditChange","SpdMain_EditChange","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.cs","SCP0023_OutsourcingCapacity",".ctor","107","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.cs","SCP0023_OutsourcingCapacity","InitEvent","191","btnItemId","Click","BtnItemId_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.cs","SCP0023_OutsourcingCapacity","InitEvent","192","cboDivision","SelectedIndexChanged","CboDivision_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.cs","SCP0023_OutsourcingCapacity","InitEvent","196","dsdmMain","Changed","SpdMain_Changed","+="
```

### FILE controls.csv (17 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","usrButton1","GSCM.Windows.Forms.Controls.UsrButton","","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","cboDivision","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","clbPlantSite","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","txtItemId","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","btnItemId","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","txtNickName","System.Windows.Forms.TextBox","usrLayoutControl2","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","Division","DevExpress.XtraLayout.LayoutControlItem","","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","layoutControlItem7","DevExpress.XtraLayout.LayoutControlItem","","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","lblItemId","DevExpress.XtraLayout.LayoutControlItem","","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","layoutControlItem4","DevExpress.XtraLayout.LayoutControlItem","","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","layoutControlItem13","DevExpress.XtraLayout.LayoutControlItem","","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","spdMain","FarPoint.Win.Spread.FpSpread","this","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","49"
```

### FILE props.csv (32 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","95","usrButton1","Size","new System.Drawing.Size(75, 23)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","104","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","107","usrConditionPanel1","Size","new System.Drawing.Size(1084, 48)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","109","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","119","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","124","usrLayoutControl2","Size","new System.Drawing.Size(1084, 48)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","126","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","160","cboDivision","Size","new System.Drawing.Size(144, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","196","clbPlantSite","Size","new System.Drawing.Size(163, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","233","txtItemId","Size","new System.Drawing.Size(136, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","266","btnItemId","Size","new System.Drawing.Size(39, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","276","txtNickName","Size","new System.Drawing.Size(131, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","292","layoutControlGroup2","Size","new System.Drawing.Size(1084, 49)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","297","Division","Control","this.cboDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","301","Division","Size","new System.Drawing.Size(199, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","302","Division","Text","""Division*"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","309","layoutControlItem7","Control","this.clbPlantSite"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","314","layoutControlItem7","Size","new System.Drawing.Size(222, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","316","layoutControlItem7","Text","""Plant Site"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","324","emptySpaceItem1","Size","new System.Drawing.Size(226, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","329","lblItemId","Control","this.txtItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","333","lblItemId","Size","new System.Drawing.Size(177, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","334","lblItemId","Text","""Model"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","341","layoutControlItem4","Control","this.btnItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","347","layoutControlItem4","Size","new System.Drawing.Size(43, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","354","layoutControlItem13","Control","this.txtNickName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","359","layoutControlItem13","Size","new System.Drawing.Size(197, 29)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","361","layoutControlItem13","Text","""Nick Name"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","369","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","374","spdMain","Size","new System.Drawing.Size(1084, 554)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","427","this","Text","""Outsourcing Capacity"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.cs","SCP0023_OutsourcingCapacity","BtnItemId_Click","215","txtItemId","Text","sItemId"
```

### FILE grid_effective.csv (13 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"Outsourcing Capacity","META+코드연결","capa_order","Daily Capacity Order","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Outsourcing Capacity","META+코드연결","created_by","Created By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Outsourcing Capacity","META+코드연결","creation_date","Creation Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Outsourcing Capacity","META+코드연결","daily_capa_qty","Daily Capacity*","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Outsourcing Capacity","META+코드연결","division_id","Division","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Outsourcing Capacity","META+코드연결","item_id","Model","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Outsourcing Capacity","META+코드연결","last_update_date","Last Update Date","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Outsourcing Capacity","META+코드연결","last_updated_by","Last Updated By","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Outsourcing Capacity","META+코드연결","nick_name","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Outsourcing Capacity","META+코드연결","scm_site_id","Plant Site Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Outsourcing Capacity","META+코드연결","valid_yn","valid_yn","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Outsourcing Capacity","META+코드연결","vendor_code","Vendor Code","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Outsourcing Capacity","META+코드연결","vendor_name","Vendor Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
```

### FILE grid_code.csv (11 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.cs","SCP0023_OutsourcingCapacity","CreateSpread","142","Outsourcing Capacity","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Outsourcing Capacity ¦ Outsourcing Capacity ¦ 1 ¦ 1 ¦ 35","","","spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 1 ¦ 1 ¦ 35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.cs","SCP0023_OutsourcingCapacity","CreateSpread","143","Outsourcing Capacity","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?spdMain.ActiveSheetIndex}","","","spdMain.Name ¦ spdMain.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.cs","SCP0023_OutsourcingCapacity","CreateSpread","145","Outsourcing Capacity","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.cs","SCP0023_OutsourcingCapacity","InitSpread_2","152","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:siMain} ¦ 1","siObj,iColumnHeaderRowCount","","siMain ¦ 1"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.cs","SCP0023_OutsourcingCapacity","InitSpread","165","Outsourcing Capacity","SHEET","InitSheet","HARDCODED","","","","Outsourcing Capacity","","","SpdSheet.shtMain"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.cs","SCP0023_OutsourcingCapacity","InitSpread","167","Outsourcing Capacity","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:spdInfo} ¦ 1","siObj,iColumnHeaderRowCount","","spdInfo ¦ 1"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.cs","SCP0023_OutsourcingCapacity","EditButton","245","","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?spdMain.ActiveSheetIndex}","","if(spdMain != null) ⟫ if(this.fps != null) ⟫ if(fps.Name.Equals(spdMain.Name))","spdMain.Name ¦ spdMain.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","393","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","394","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","395","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.Designer.cs","SCP0023_OutsourcingCapacity","InitializeComponent","396","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (0 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
```

### FILE commented_calls.csv (0 rows)
```csv
"variant","file","line","kind","candidate","key","status"
```

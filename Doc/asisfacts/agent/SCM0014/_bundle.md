# SCM0014 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| only | 06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs | 06.UIL\GSCM.SCM.Validation.UIL\GSCM.SCM.Validation.UIL.csproj | 420 |
| only | 06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs | 06.UIL\GSCM.SCM.Validation.UIL\GSCM.SCM.Validation.UIL.csproj | 687 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| button:FindButton | FindButton > Find_Data | 322 | SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT | MATCH | SP SCM0014_GET_VALIDATION_SHIPMENT_RESULT |
| event:this.Load | Form_Load > InitControls | 155 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| event:this.Load | Form_Load > InitControls > GetDayRange | 165 | SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH | MATCH | [statement] foxquery_sql\SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH.sql |
| unreached:(진입점 미연결) | <field:dtDivision> | 38 | biz:CommonData.CommonDataList [code=MyDivision] | BIZ_MATCH |  |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH | 1 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER, UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |
| biz:CommonData.CommonDataList [code=MyDivision] | BIZ_MATCH | 1 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_MST_DIVISION, UP_FX_GetCommonDataList:SELECT:TB_FX_USERGROUPAUTHEXTENTION |
| SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH | MATCH | 1 | [statement] foxquery_sql\SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH.sql | REF:FN_MULTY_TIME |  |
| SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT | MATCH | 1 | SP SCM0014_GET_VALIDATION_SHIPMENT_RESULT | EXEC:SCM0014_GET_VALIDATION_SHIPMENT_RESULT, REF:FN_GET_SHIPMENT_NO_DISPLAY, SELECT:SCM_MST_ITEM_SN, REF:FN_GET_ITEM_OPERATION_GROUP, SELECT:SCM_DNM_INTRANSIT_C, SELECT:SCP_MST_BOD_N_V, REF:STRING_SPLIT |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| <field:dtDivision> | UserInfoContext.Current | NowGroupID |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| GetCheckedListValue | SetChangedControl:174, Find_Data:301 | CString.GetCheckedListValue | CODE |
| SetSheetHeaderColumn | InitSpread_2:203 | SpreadInfo.SetSheetHeaderColumn | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this | Load | Form_Load | .ctor:123 |
| this.btnProjectID | Click | BtnProject_Click | InitEvent:137 |
| this.btnItemId | Click | BtnItemId_Click | InitEvent:138 |
| this.cboDivision | SelectedIndexChanged | CboDivision_SelectedIndexChanged | InitEvent:139 |

## 6. 컨트롤 (28개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 9 | lblProject, lblModel, layoutControlItem3, lblCombo, layoutControlItem2, layoutControlItem1, layoutControlItem5, layoutControlItem6, layoutControlItem4 |
| EmptySpaceItem | 3 | emptySpaceItem2, emptySpaceItem3, emptySpaceItem1 |
| UsrLayoutControl | 2 | usrLayoutControl1, usrLayoutControl2 |
| LayoutControlGroup | 2 | layoutControlGroup1, layoutControlGroup2 |
| UsrCombo | 2 | cboDivision, cboResultType |
| UsrButton | 2 | btnItemId, btnProjectID |
| UsrMultiLineEditor | 2 | txtProject, txtItemId |
| TextBox | 2 | txtPlantSite, txtSaleSite |
| UsrConditionPanel | 1 | usrConditionPanel1 |
| UsrDateRangePicker3 | 1 | dCalendar |
| FpSpread | 1 | spdMain |
| SheetView | 1 | spdMain_Sheet1 |

## 7. 확인 필요 (0건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 2 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_ADM_LOOKUP_MASTER_DETAIL | 1 | dbmeta_dbo_SCM_ADM_LOOKUP_MASTER_DETAIL.csv |
| dbo.SCM_ADM_LOOKUP_MASTER_DETAIL_H | 7 | dbmeta_dbo_SCM_ADM_LOOKUP_MASTER_DETAIL_H.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 25 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.TB_FX_Favorite | 45 | dbmeta_dbo_TB_FX_Favorite.csv |
| dbo.TB_FX_GroupMenuAuth | 11 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| dbo.TB_FX_MenuItemInfo | 1 | dbmeta_dbo_TB_FX_MenuItemInfo.csv |
| dbo.TB_FX_ProgramInfo | 1 | dbmeta_dbo_TB_FX_ProgramInfo.csv |
| dbo.TB_FX_SearchCondition | 34 | dbmeta_dbo_TB_FX_SearchCondition.csv |

## 9. 주석/비활성 처리된 호출 (0건, 활성 집계 제외)
| 줄 | 값 | 상태 |
|---:|---|---|

## 10. Division별 Grid 정의 (메타 규칙 전개, 상세 grid_rule.csv)
규칙: DIVISION_ID 빈값=전체 / VISIBLE_FLAG·VALID_YN='Y' / USER_SELECTABLE_FLAG='N'=필수 / DEFAULT_FLAG='Y'=기본 / 그 외=선택. 셀 값은 `필수+기본/선택` 컬럼 수.

| 테이블 | 프로그램 | 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCM_MST_SHEET_COLUMNS | SCM0014 | Validation Shipment Rsult | 23/0 | 23/0 | 23/0 | 23/0 | 23/0 | 23/0 | 23/0 | 23/0 | 23/0 | 23/0 | 23/0 | 23/0 | 23/0 | 23/0 |

실제 SP 실행 결과와 매칭되는 시트가 없습니다 (grid 단계 미실행 또는 시트명 불일치).

## 11. 코드로 정의된 Grid — 구성 방식: **HYBRID: META(프레임워크) + HARDCODED (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: Validation Shipment Rsult
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumn@InitSpread_2:203

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| InitSpread | Validation Shipment Rsult | 220 | 하드코딩 | AddDateColumn | Result Date | result_date |  |
| InitSpread | Validation Shipment Rsult | 221 | 하드코딩 | AddTextColumn | Result Type | result_type |  |
| InitSpread | Validation Shipment Rsult | 222 | 하드코딩 | AddTextColumn | Division | division_id |  |
| InitSpread | Validation Shipment Rsult | 223 | 하드코딩 | AddTextColumn | Shipment No | shipment_no |  |
| InitSpread | Validation Shipment Rsult | 224 | 하드코딩 | AddTextColumn | Project Code | project_code |  |
| InitSpread | Validation Shipment Rsult | 225 | 하드코딩 | AddTextColumn | Model | item_id |  |
| InitSpread | Validation Shipment Rsult | 226 | 하드코딩 | AddTextColumn | Plant | plant |  |
| InitSpread | Validation Shipment Rsult | 227 | 하드코딩 | AddTextColumn | Trans Mode | Trans_Mode |  |
| InitSpread | Validation Shipment Rsult | 228 | 하드코딩 | AddTextColumn | Operation Group | operation_group |  |
| InitSpread | Validation Shipment Rsult | 229 | 하드코딩 | AddNumColumn | Delivery_Qty | delivery_qty |  |
| InitSpread | Validation Shipment Rsult | 230 | 하드코딩 | AddTextColumn | Sold-To | customer_code |  |
| InitSpread | Validation Shipment Rsult | 231 | 하드코딩 | AddTextColumn | Ship-To | shipto_code |  |
| InitSpread | Validation Shipment Rsult | 232 | 하드코딩 | AddTextColumn | Incoterms | incoterms |  |
| InitSpread | Validation Shipment Rsult | 233 | 하드코딩 | AddTextColumn | Plant Site | from_scm_site_id |  |
| InitSpread | Validation Shipment Rsult | 234 | 하드코딩 | AddTextColumn | Sales Site | to_scm_site_id |  |
| InitSpread | Validation Shipment Rsult | 235 | 하드코딩 | AddTextColumn | BOD | bod_lead_time |  |
| InitSpread | Validation Shipment Rsult | 236 | 하드코딩 | AddDateColumn | Plant Isuue Date | plant_issue_date |  |
| InitSpread | Validation Shipment Rsult | 237 | 하드코딩 | AddDateColumn | POL Date | pol_atd_date |  |
| InitSpread | Validation Shipment Rsult | 238 | 하드코딩 | AddDateColumn | POD Date | pod_ata_date |  |
| InitSpread | Validation Shipment Rsult | 239 | 하드코딩 | AddDateColumn | F.Dest Date | f_dest_ata_date |  |
| InitSpread | Validation Shipment Rsult | 240 | 하드코딩 | AddDateColumn | POD Date (ETA) | pod_eta_date |  |
| InitSpread | Validation Shipment Rsult | 241 | 하드코딩 | AddDateColumn | F.Dest Date (ETA) | f_dest_eta_date |  |
| InitializeComponent |  | 590 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 591 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 592 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 593 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Validation Shipment Rsult | META+코드연결 | 25 | 25 | 25 | 25 | 25 | 25 | 25 | 25 | 25 | 25 | 25 | 25 | 25 | 25 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (4 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","<field:dtDivision>","38","derived","biz","CommonData.CommonDataList [code=MyDivision]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.MyDivision:Type.MyDivision] > Data.CallBizCommonData",""
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitControls","155","derived","biz","CommonData.CommonDataList [code=LookupCommon]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.LookupCommon:Type.LookupCommon] > Data.CallBizCommonData",""
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","GetDayRange","165","ctor","fox","SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH","SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH","MATCH","[statement] foxquery_sql\SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH.sql","REF:FN_MULTY_TIME","",""
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","Find_Data","322","ctor","fox","SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT","SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT","MATCH","SP SCM0014_GET_VALIDATION_SHIPMENT_RESULT","EXEC:SCM0014_GET_VALIDATION_SHIPMENT_RESULT, REF:FN_GET_SHIPMENT_NO_DISPLAY, SELECT:SCM_MST_ITEM_SN, REF:FN_GET_ITEM_OPERATION_GROUP, SELECT:SCM_DNM_INTRANSIT_C, SELECT:SCP_MST_BOD_N_V, REF:STRING_SPLIT","",""
```

### FILE flow.csv (4 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","event","this.Load","Form_Load > InitControls","InitControls","155","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","event","this.Load","Form_Load > InitControls > GetDayRange","GetDayRange","165","SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH","MATCH","[statement] foxquery_sql\SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH.sql","REF:FN_MULTY_TIME"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","button","FindButton","FindButton > Find_Data","Find_Data","322","SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT","MATCH","SP SCM0014_GET_VALIDATION_SHIPMENT_RESULT","EXEC:SCM0014_GET_VALIDATION_SHIPMENT_RESULT, REF:FN_GET_SHIPMENT_NO_DISPLAY, SELECT:SCM_MST_ITEM_SN, REF:FN_GET_ITEM_OPERATION_GROUP, SELECT:SCM_DNM_INTRANSIT_C, SELECT:SCP_MST_BOD_N_V, REF:STRING_SPLIT"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","unreached","(진입점 미연결)","<field:dtDivision>","<field:dtDivision>","38","biz:CommonData.CommonDataList [code=MyDivision]","BIZ_MATCH","",""
```

### FILE events.csv (4 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult",".ctor","123","this","Load","Form_Load","+="
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitEvent","137","this.btnProjectID","Click","BtnProject_Click","+="
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitEvent","138","this.btnItemId","Click","BtnItemId_Click","+="
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitEvent","139","this.cboDivision","SelectedIndexChanged","CboDivision_SelectedIndexChanged","+="
```

### FILE controls.csv (28 rows)
```csv
"variant","file","class","name","type","parent","line"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","usrLayoutControl1","GSCM.Windows.Forms.Controls.UsrLayoutControl","","33"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","layoutControlGroup1","DevExpress.XtraLayout.LayoutControlGroup","","34"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","35"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","36"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","dCalendar","GSCM.Windows.Forms.Controls.UsrDateRangePicker3","usrLayoutControl2","37"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","cboDivision","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","38"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","btnItemId","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","39"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","btnProjectID","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","40"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","txtProject","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","41"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","txtItemId","GSCM.Windows.Forms.Controls.UsrMultiLineEditor","usrLayoutControl2","42"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","cboResultType","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","43"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","txtPlantSite","System.Windows.Forms.TextBox","usrLayoutControl2","44"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","txtSaleSite","System.Windows.Forms.TextBox","usrLayoutControl2","45"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","46"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","lblProject","DevExpress.XtraLayout.LayoutControlItem","","47"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","lblModel","DevExpress.XtraLayout.LayoutControlItem","","48"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","layoutControlItem3","DevExpress.XtraLayout.LayoutControlItem","","49"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","lblCombo","DevExpress.XtraLayout.LayoutControlItem","","50"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","layoutControlItem2","DevExpress.XtraLayout.LayoutControlItem","","51"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","emptySpaceItem2","DevExpress.XtraLayout.EmptySpaceItem","","52"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","layoutControlItem1","DevExpress.XtraLayout.LayoutControlItem","","53"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","emptySpaceItem3","DevExpress.XtraLayout.EmptySpaceItem","","54"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","layoutControlItem5","DevExpress.XtraLayout.LayoutControlItem","","55"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","layoutControlItem6","DevExpress.XtraLayout.LayoutControlItem","","56"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","57"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","layoutControlItem4","DevExpress.XtraLayout.LayoutControlItem","","58"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","spdMain","FarPoint.Win.Spread.FpSpread","this","59"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","60"
```

### FILE props.csv (52 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","88","usrLayoutControl1","Dock","System.Windows.Forms.DockStyle.Fill"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","92","usrLayoutControl1","Size","new System.Drawing.Size(657, 184)"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","101","layoutControlGroup1","Size","new System.Drawing.Size(657, 184)"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","106","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","109","usrConditionPanel1","Size","new System.Drawing.Size(976, 70)"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","111","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","126","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Top"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","131","usrLayoutControl2","Size","new System.Drawing.Size(976, 74)"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","133","usrLayoutControl2","Text","""usrLayoutControl2"""
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","174","dCalendar","Size","new System.Drawing.Size(210, 22)"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","215","cboDivision","Size","new System.Drawing.Size(167, 20)"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","248","btnItemId","Size","new System.Drawing.Size(39, 25)"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","283","btnProjectID","Size","new System.Drawing.Size(39, 25)"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","319","txtProject","Size","new System.Drawing.Size(100, 21)"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","353","txtItemId","Size","new System.Drawing.Size(100, 21)"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","387","cboResultType","Size","new System.Drawing.Size(109, 20)"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","395","txtPlantSite","Size","new System.Drawing.Size(112, 25)"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","402","txtSaleSite","Size","new System.Drawing.Size(122, 25)"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","424","layoutControlGroup2","Size","new System.Drawing.Size(976, 74)"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","429","lblProject","Control","this.txtProject"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","433","lblProject","Size","new System.Drawing.Size(148, 29)"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","434","lblProject","Text","""Project"""
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","441","lblModel","Control","this.txtItemId"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","445","lblModel","Size","new System.Drawing.Size(141, 29)"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","446","lblModel","Text","""Model"""
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","453","layoutControlItem3","Control","this.btnItemId"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","458","layoutControlItem3","Size","new System.Drawing.Size(43, 29)"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","465","lblCombo","Control","this.cboResultType"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","469","lblCombo","Size","new System.Drawing.Size(183, 25)"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","470","lblCombo","Text","""Result Type"""
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","477","layoutControlItem2","Control","this.btnProjectID"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","482","layoutControlItem2","Size","new System.Drawing.Size(43, 29)"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","492","emptySpaceItem2","Size","new System.Drawing.Size(385, 25)"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","497","layoutControlItem1","Control","this.cboDivision"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","500","layoutControlItem1","Size","new System.Drawing.Size(215, 29)"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","501","layoutControlItem1","Text","""Division"""
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","511","emptySpaceItem3","Size","new System.Drawing.Size(10, 29)"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","516","layoutControlItem5","Control","this.txtPlantSite"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","521","layoutControlItem5","Size","new System.Drawing.Size(173, 29)"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","523","layoutControlItem5","Text","""Plant Site"""
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","530","layoutControlItem6","Control","this.txtSaleSite"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","535","layoutControlItem6","Size","new System.Drawing.Size(183, 29)"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","537","layoutControlItem6","Text","""Sales Site"""
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","547","emptySpaceItem1","Size","new System.Drawing.Size(128, 25)"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","552","layoutControlItem4","Control","this.dCalendar"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","557","layoutControlItem4","Size","new System.Drawing.Size(260, 25)"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","559","layoutControlItem4","Text","""Period*"""
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","568","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","573","spdMain","Size","new System.Drawing.Size(976, 613)"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","624","this","Text","""Validation Shipment Result"""
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","BtnItemId_Click","393","txtItemId","Text","sItemId"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","BtnProject_Click","410","txtProject","Text","sProjectCode"
```

### FILE grid_effective.csv (25 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"Validation Shipment Rsult","META+코드연결","bod_lead_time","BOD","META","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가"
"Validation Shipment Rsult","META+코드연결","customer_code","Sold-To","META","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가"
"Validation Shipment Rsult","META+코드연결","delivery_qty","Delivery Qty","META","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가"
"Validation Shipment Rsult","META+코드연결","division_id","Division","META","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가"
"Validation Shipment Rsult","META+코드연결","f_dest_ata_date","F.Dest Date","META","숨김 코드추가","숨김 코드추가","숨김 코드추가","숨김 코드추가","숨김 코드추가","숨김 코드추가","숨김 코드추가","숨김 코드추가","숨김 코드추가","숨김 코드추가","숨김 코드추가","숨김 코드추가","숨김 코드추가","숨김 코드추가"
"Validation Shipment Rsult","META+코드연결","f_dest_eta_date","F.Dest Date (ETA)","META","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가"
"Validation Shipment Rsult","META+코드연결","f_dest_eta_date2","Incoterms       F.Dest Date(ETA)","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Validation Shipment Rsult","META+코드연결","from_scm_site_id","Plant Site","META","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가"
"Validation Shipment Rsult","META+코드연결","incoterms","Incoterms","META","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가"
"Validation Shipment Rsult","META+코드연결","item_id","Model","META","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가"
"Validation Shipment Rsult","META+코드연결","NICK_NAME","Nick Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Validation Shipment Rsult","META+코드연결","operation_group","Operation Group","META","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가"
"Validation Shipment Rsult","META+코드연결","plant","Plant","META","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가"
"Validation Shipment Rsult","META+코드연결","plant_issue_date","Ex-Factory Date","META","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가"
"Validation Shipment Rsult","META+코드연결","pod_ata_date","POD Date(Arrive)","META","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가"
"Validation Shipment Rsult","META+코드연결","pod_atd_date","POD Date (Departure)","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"Validation Shipment Rsult","META+코드연결","pod_eta_date","POD Date (ETA)","META","숨김 코드추가","숨김 코드추가","숨김 코드추가","숨김 코드추가","숨김 코드추가","숨김 코드추가","숨김 코드추가","숨김 코드추가","숨김 코드추가","숨김 코드추가","숨김 코드추가","숨김 코드추가","숨김 코드추가","숨김 코드추가"
"Validation Shipment Rsult","META+코드연결","pol_atd_date","POL Date(Departure)","META","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가"
"Validation Shipment Rsult","META+코드연결","project_code","Project Code","META","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가"
"Validation Shipment Rsult","META+코드연결","result_date","Result Date","META","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가"
"Validation Shipment Rsult","META+코드연결","result_type","Result Type","META","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가"
"Validation Shipment Rsult","META+코드연결","shipment_no","Shipment No","META","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가"
"Validation Shipment Rsult","META+코드연결","shipto_code","Ship-To","META","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가"
"Validation Shipment Rsult","META+코드연결","to_scm_site_id","Sales Site","META","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가"
"Validation Shipment Rsult","META+코드연결","Trans_Mode","Trans Mode","META","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가","기본 코드추가"
```

### FILE grid_code.csv (57 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","CreateSpread","183","Validation Shipment Rsult","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Validation Shipment Rsult ¦ Validation Shipment Rsult ¦ 2 ¦ 1 ¦ 45","","","spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 2 ¦ 1 ¦ 45"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","CreateSpread","184","0","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ 0","","","spdMain.Name ¦ 0"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","CreateSpread","185","0","SHEET","ChangeSheet","EXPR","","","","","","",""
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread_2","202","","SHEET","InitSheet","EXPR","","","","{?siMain.SheetName}","","","siMain.SheetName"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread_2","203","","META_BUILD","SetSheetHeaderColumn","EXPR","","","","{p:siMain} ¦ 2","siObj,iColumnHeaderRowCount","","siMain ¦ 2"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","216","Validation Shipment Rsult","SHEET","InitSheet","HARDCODED","","","","Validation Shipment Rsult","","","SpdSheet.shtMain"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","220","Validation Shipment Rsult","COLUMN","AddDateColumn","HARDCODED","Result Date","result_date","","Result Date ¦ result_date ¦ {?FPMerge.Restricted} ¦ 80 ¦ {?true} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefLabels.RESULT_DATE ¦ DefCols.RESULT_DATE ¦ FPMerge.Restricted ¦ 80 ¦ true ¦ FPHAlign.Center ¦ FPVAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","221","Validation Shipment Rsult","COLUMN","AddTextColumn","HARDCODED","Result Type","result_type","","Result Type ¦ result_type ¦ {?FPMerge.Restricted} ¦ 90 ¦ {?true} ¦ {?FPHAlign.Left} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefLabels.RESULT_TYPE ¦ DefCols.RESULT_TYPE ¦ FPMerge.Restricted ¦ 90 ¦ true ¦ FPHAlign.Left ¦ FPVAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","222","Validation Shipment Rsult","COLUMN","AddTextColumn","HARDCODED","Division","division_id","","Division ¦ division_id ¦ {?FPMerge.Restricted} ¦ 60 ¦ {?true} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefLabels.DIVISION_ID ¦ DefCols.DIVISION_ID ¦ FPMerge.Restricted ¦ 60 ¦ true ¦ FPHAlign.Center ¦ FPVAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","223","Validation Shipment Rsult","COLUMN","AddTextColumn","HARDCODED","Shipment No","shipment_no","","Shipment No ¦ shipment_no ¦ {?FPMerge.Restricted} ¦ 100 ¦ {?true} ¦ {?FPHAlign.Left} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefLabels.SHIPMENT_NO ¦ DefCols.SHIPMENT_NO ¦ FPMerge.Restricted ¦ 100 ¦ true ¦ FPHAlign.Left ¦ FPVAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","224","Validation Shipment Rsult","COLUMN","AddTextColumn","HARDCODED","Project Code","project_code","","Project Code ¦ project_code ¦ {?FPMerge.Restricted} ¦ 100 ¦ {?true} ¦ {?FPHAlign.Left} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefLabels.PROJECT_CODE ¦ DefCols.PROJECT_CODE ¦ FPMerge.Restricted ¦ 100 ¦ true ¦ FPHAlign.Left ¦ FPVAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","225","Validation Shipment Rsult","COLUMN","AddTextColumn","HARDCODED","Model","item_id","","Model ¦ item_id ¦ {?FPMerge.Restricted} ¦ 100 ¦ {?true} ¦ {?FPHAlign.Left} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefLabels.ITEM_ID ¦ DefCols.ITEM_ID ¦ FPMerge.Restricted ¦ 100 ¦ true ¦ FPHAlign.Left ¦ FPVAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","226","Validation Shipment Rsult","COLUMN","AddTextColumn","HARDCODED","Plant","plant","","Plant ¦ plant ¦ {?FPMerge.Restricted} ¦ 80 ¦ {?true} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefLabels.PLANT ¦ DefCols.PLANT ¦ FPMerge.Restricted ¦ 80 ¦ true ¦ FPHAlign.Center ¦ FPVAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","227","Validation Shipment Rsult","COLUMN","AddTextColumn","HARDCODED","Trans Mode","Trans_Mode","","Trans Mode ¦ Trans_Mode ¦ {?FPMerge.Restricted} ¦ 100 ¦ {?true} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefLabels.TRANS_MODE ¦ DefCols.TRANS_MODE ¦ FPMerge.Restricted ¦ 100 ¦ true ¦ FPHAlign.Center ¦ FPVAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","228","Validation Shipment Rsult","COLUMN","AddTextColumn","HARDCODED","Operation Group","operation_group","","Operation Group ¦ operation_group ¦ {?FPMerge.Restricted} ¦ 100 ¦ {?true} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefLabels.OPERATION_GROUP ¦ DefCols.OPERATION_GROUP ¦ FPMerge.Restricted ¦ 100 ¦ true ¦ FPHAlign.Center ¦ FPVAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","229","Validation Shipment Rsult","COLUMN","AddNumColumn","HARDCODED","Delivery_Qty","delivery_qty","","Delivery_Qty ¦ delivery_qty ¦ {?FPMerge.Restricted} ¦ 100 ¦ {?true} ¦ {?FPHAlign.Right} ¦ {?FPVAlign.Center}","","","DefLabels.DELIVERY_QTY ¦ DefCols.DELIVERY_QTY ¦ FPMerge.Restricted ¦ 100 ¦ true ¦ FPHAlign.Right ¦ FPVAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","230","Validation Shipment Rsult","COLUMN","AddTextColumn","HARDCODED","Sold-To","customer_code","","Sold-To ¦ customer_code ¦ {?FPMerge.Restricted} ¦ 100 ¦ {?true} ¦ {?FPHAlign.Left} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefLabels.SOLD_TO ¦ DefCols.SOLD_TO ¦ FPMerge.Restricted ¦ 100 ¦ true ¦ FPHAlign.Left ¦ FPVAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","231","Validation Shipment Rsult","COLUMN","AddTextColumn","HARDCODED","Ship-To","shipto_code","","Ship-To ¦ shipto_code ¦ {?FPMerge.Restricted} ¦ 100 ¦ {?true} ¦ {?FPHAlign.Left} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefLabels.SHIP_TO ¦ DefCols.SHIP_TO ¦ FPMerge.Restricted ¦ 100 ¦ true ¦ FPHAlign.Left ¦ FPVAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","232","Validation Shipment Rsult","COLUMN","AddTextColumn","HARDCODED","Incoterms","incoterms","","Incoterms ¦ incoterms ¦ {?FPMerge.Restricted} ¦ 80 ¦ {?true} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefLabels.INCOTERMS ¦ DefCols.INCOTERMS ¦ FPMerge.Restricted ¦ 80 ¦ true ¦ FPHAlign.Center ¦ FPVAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","233","Validation Shipment Rsult","COLUMN","AddTextColumn","HARDCODED","Plant Site","from_scm_site_id","","Plant Site ¦ from_scm_site_id ¦ {?FPMerge.Restricted} ¦ 80 ¦ {?true} ¦ {?FPHAlign.Left} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefLabels.PLANT_SITE ¦ DefCols.PLANT_SITE ¦ FPMerge.Restricted ¦ 80 ¦ true ¦ FPHAlign.Left ¦ FPVAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","234","Validation Shipment Rsult","COLUMN","AddTextColumn","HARDCODED","Sales Site","to_scm_site_id","","Sales Site ¦ to_scm_site_id ¦ {?FPMerge.Restricted} ¦ 140 ¦ {?true} ¦ {?FPHAlign.Left} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefLabels.SALES_SITE ¦ DefCols.SALES_SITE ¦ FPMerge.Restricted ¦ 140 ¦ true ¦ FPHAlign.Left ¦ FPVAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","235","Validation Shipment Rsult","COLUMN","AddTextColumn","HARDCODED","BOD","bod_lead_time","","BOD ¦ bod_lead_time ¦ {?FPMerge.Restricted} ¦ 80 ¦ {?true} ¦ {?FPHAlign.Right} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefLabels.BOD ¦ DefCols.BOD ¦ FPMerge.Restricted ¦ 80 ¦ true ¦ FPHAlign.Right ¦ FPVAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","236","Validation Shipment Rsult","COLUMN","AddDateColumn","HARDCODED","Plant Isuue Date","plant_issue_date","","Plant Isuue Date ¦ plant_issue_date ¦ {?FPMerge.Restricted} ¦ 80 ¦ {?true} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefLabels.PLANT_ISSUE_DATE ¦ DefCols.PLANT_ISSUE_DATE ¦ FPMerge.Restricted ¦ 80 ¦ true ¦ FPHAlign.Center ¦ FPVAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","237","Validation Shipment Rsult","COLUMN","AddDateColumn","HARDCODED","POL Date","pol_atd_date","","POL Date ¦ pol_atd_date ¦ {?FPMerge.Restricted} ¦ 80 ¦ {?true} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefLabels.POL_DATE ¦ DefCols.POL_DATE ¦ FPMerge.Restricted ¦ 80 ¦ true ¦ FPHAlign.Center ¦ FPVAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","238","Validation Shipment Rsult","COLUMN","AddDateColumn","HARDCODED","POD Date","pod_ata_date","","POD Date ¦ pod_ata_date ¦ {?FPMerge.Restricted} ¦ 80 ¦ {?true} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefLabels.POD_DATE ¦ DefCols.POD_DATE ¦ FPMerge.Restricted ¦ 80 ¦ true ¦ FPHAlign.Center ¦ FPVAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","239","Validation Shipment Rsult","COLUMN","AddDateColumn","HARDCODED","F.Dest Date","f_dest_ata_date","","F.Dest Date ¦ f_dest_ata_date ¦ {?FPMerge.Restricted} ¦ 80 ¦ {?true} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefLabels.FDEST_DATE ¦ DefCols.FDEST_DATE ¦ FPMerge.Restricted ¦ 80 ¦ true ¦ FPHAlign.Center ¦ FPVAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","240","Validation Shipment Rsult","COLUMN","AddDateColumn","HARDCODED","POD Date (ETA)","pod_eta_date","","POD Date (ETA) ¦ pod_eta_date ¦ {?FPMerge.Restricted} ¦ 80 ¦ {?true} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefLabels.ETA_POD_DATE ¦ DefCols.ETA_POD_DATE ¦ FPMerge.Restricted ¦ 80 ¦ true ¦ FPHAlign.Center ¦ FPVAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","241","Validation Shipment Rsult","COLUMN","AddDateColumn","HARDCODED","F.Dest Date (ETA)","f_dest_eta_date","","F.Dest Date (ETA) ¦ f_dest_eta_date ¦ {?FPMerge.Restricted} ¦ 80 ¦ {?true} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","","DefLabels.ETA_FDEST_DATE ¦ DefCols.ETA_FDEST_DATE ¦ FPMerge.Restricted ¦ 80 ¦ true ¦ FPHAlign.Center ¦ FPVAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","244","Validation Shipment Rsult","OTHER","ColumnHeaderSpan","EXPR","","","result_date","0 ¦ {?siMain.GetColumnIndex(DefCols.RESULT_DATE)} ¦ 2 ¦ 1 ¦ 20 ¦ Result Date ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","0 ¦ siMain.GetColumnIndex(DefCols.RESULT_DATE) ¦ 2 ¦ 1 ¦ 20 ¦ DefLabels.RESULT_DATE ¦ FPHAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","245","Validation Shipment Rsult","OTHER","ColumnHeaderSpan","EXPR","","","result_type","0 ¦ {?siMain.GetColumnIndex(DefCols.RESULT_TYPE)} ¦ 2 ¦ 1 ¦ 20 ¦ Result Type ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","0 ¦ siMain.GetColumnIndex(DefCols.RESULT_TYPE) ¦ 2 ¦ 1 ¦ 20 ¦ DefLabels.RESULT_TYPE ¦ FPHAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","247","Validation Shipment Rsult","OTHER","ColumnHeaderSpan","EXPR","","","division_id","0 ¦ {?siMain.GetColumnIndex(DefCols.DIVISION_ID)} ¦ 1 ¦ 11 ¦ 30 ¦ ERP_Shipment_Performance_Info ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","0 ¦ siMain.GetColumnIndex(DefCols.DIVISION_ID) ¦ 1 ¦ 11 ¦ 30 ¦ ""ERP_Shipment_Performance_Info"" ¦ FPHAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","248","Validation Shipment Rsult","OTHER","ColumnHeaderSpan","EXPR","","","division_id","1 ¦ {?siMain.GetColumnIndex(DefCols.DIVISION_ID)} ¦ 1 ¦ 1 ¦ 30 ¦ Division ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ siMain.GetColumnIndex(DefCols.DIVISION_ID) ¦ 1 ¦ 1 ¦ 30 ¦ DefLabels.DIVISION_ID ¦ FPHAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","249","Validation Shipment Rsult","OTHER","ColumnHeaderSpan","EXPR","","","shipment_no","1 ¦ {?siMain.GetColumnIndex(DefCols.SHIPMENT_NO)} ¦ 1 ¦ 1 ¦ 30 ¦ Shipment No ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ siMain.GetColumnIndex(DefCols.SHIPMENT_NO) ¦ 1 ¦ 1 ¦ 30 ¦ DefLabels.SHIPMENT_NO ¦ FPHAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","250","Validation Shipment Rsult","OTHER","ColumnHeaderSpan","EXPR","","","project_code","1 ¦ {?siMain.GetColumnIndex(DefCols.PROJECT_CODE)} ¦ 1 ¦ 1 ¦ 30 ¦ Project Code ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ siMain.GetColumnIndex(DefCols.PROJECT_CODE) ¦ 1 ¦ 1 ¦ 30 ¦ DefLabels.PROJECT_CODE ¦ FPHAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","251","Validation Shipment Rsult","OTHER","ColumnHeaderSpan","EXPR","","","item_id","1 ¦ {?siMain.GetColumnIndex(DefCols.ITEM_ID)} ¦ 1 ¦ 1 ¦ 30 ¦ Model ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ siMain.GetColumnIndex(DefCols.ITEM_ID) ¦ 1 ¦ 1 ¦ 30 ¦ DefLabels.ITEM_ID ¦ FPHAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","252","Validation Shipment Rsult","OTHER","ColumnHeaderSpan","EXPR","","","plant","1 ¦ {?siMain.GetColumnIndex(DefCols.PLANT)} ¦ 1 ¦ 1 ¦ 30 ¦ Plant ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ siMain.GetColumnIndex(DefCols.PLANT) ¦ 1 ¦ 1 ¦ 30 ¦ DefLabels.PLANT ¦ FPHAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","253","Validation Shipment Rsult","OTHER","ColumnHeaderSpan","EXPR","","","Trans_Mode","1 ¦ {?siMain.GetColumnIndex(DefCols.TRANS_MODE)} ¦ 1 ¦ 1 ¦ 30 ¦ Trans Mode ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ siMain.GetColumnIndex(DefCols.TRANS_MODE) ¦ 1 ¦ 1 ¦ 30 ¦ DefLabels.TRANS_MODE ¦ FPHAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","254","Validation Shipment Rsult","OTHER","ColumnHeaderSpan","EXPR","","","operation_group","1 ¦ {?siMain.GetColumnIndex(DefCols.OPERATION_GROUP)} ¦ 1 ¦ 1 ¦ 30 ¦ Operation Group ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ siMain.GetColumnIndex(DefCols.OPERATION_GROUP) ¦ 1 ¦ 1 ¦ 30 ¦ DefLabels.OPERATION_GROUP ¦ FPHAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","255","Validation Shipment Rsult","OTHER","ColumnHeaderSpan","EXPR","","","delivery_qty","1 ¦ {?siMain.GetColumnIndex(DefCols.DELIVERY_QTY)} ¦ 1 ¦ 1 ¦ 30 ¦ Delivery_Qty ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ siMain.GetColumnIndex(DefCols.DELIVERY_QTY) ¦ 1 ¦ 1 ¦ 30 ¦ DefLabels.DELIVERY_QTY ¦ FPHAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","256","Validation Shipment Rsult","OTHER","ColumnHeaderSpan","EXPR","","","customer_code","1 ¦ {?siMain.GetColumnIndex(DefCols.SOLD_TO)} ¦ 1 ¦ 1 ¦ 30 ¦ Sold-To ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ siMain.GetColumnIndex(DefCols.SOLD_TO) ¦ 1 ¦ 1 ¦ 30 ¦ DefLabels.SOLD_TO ¦ FPHAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","257","Validation Shipment Rsult","OTHER","ColumnHeaderSpan","EXPR","","","shipto_code","1 ¦ {?siMain.GetColumnIndex(DefCols.SHIP_TO)} ¦ 1 ¦ 1 ¦ 30 ¦ Ship-To ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ siMain.GetColumnIndex(DefCols.SHIP_TO) ¦ 1 ¦ 1 ¦ 30 ¦ DefLabels.SHIP_TO ¦ FPHAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","258","Validation Shipment Rsult","OTHER","ColumnHeaderSpan","EXPR","","","incoterms","1 ¦ {?siMain.GetColumnIndex(DefCols.INCOTERMS)} ¦ 1 ¦ 1 ¦ 30 ¦ Incoterms ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ siMain.GetColumnIndex(DefCols.INCOTERMS) ¦ 1 ¦ 1 ¦ 30 ¦ DefLabels.INCOTERMS ¦ FPHAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","260","Validation Shipment Rsult","OTHER","ColumnHeaderSpan","EXPR","","","from_scm_site_id","0 ¦ {?siMain.GetColumnIndex(DefCols.PLANT_SITE)} ¦ 1 ¦ 3 ¦ 30 ¦ SCM Info ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","0 ¦ siMain.GetColumnIndex(DefCols.PLANT_SITE) ¦ 1 ¦ 3 ¦ 30 ¦ ""SCM Info"" ¦ FPHAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","261","Validation Shipment Rsult","OTHER","ColumnHeaderSpan","EXPR","","","from_scm_site_id","1 ¦ {?siMain.GetColumnIndex(DefCols.PLANT_SITE)} ¦ 1 ¦ 1 ¦ 30 ¦ Plant Site ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ siMain.GetColumnIndex(DefCols.PLANT_SITE) ¦ 1 ¦ 1 ¦ 30 ¦ DefLabels.PLANT_SITE ¦ FPHAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","262","Validation Shipment Rsult","OTHER","ColumnHeaderSpan","EXPR","","","to_scm_site_id","1 ¦ {?siMain.GetColumnIndex(DefCols.SALES_SITE)} ¦ 1 ¦ 1 ¦ 30 ¦ Sales Site ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ siMain.GetColumnIndex(DefCols.SALES_SITE) ¦ 1 ¦ 1 ¦ 30 ¦ DefLabels.SALES_SITE ¦ FPHAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","263","Validation Shipment Rsult","OTHER","ColumnHeaderSpan","EXPR","","","bod_lead_time","1 ¦ {?siMain.GetColumnIndex(DefCols.BOD)} ¦ 1 ¦ 1 ¦ 30 ¦ BOD ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ siMain.GetColumnIndex(DefCols.BOD) ¦ 1 ¦ 1 ¦ 30 ¦ DefLabels.BOD ¦ FPHAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","265","Validation Shipment Rsult","OTHER","ColumnHeaderSpan","EXPR","","","plant_issue_date","0 ¦ {?siMain.GetColumnIndex(DefCols.PLANT_ISSUE_DATE)} ¦ 1 ¦ 6 ¦ 30 ¦ GTS Info ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","0 ¦ siMain.GetColumnIndex(DefCols.PLANT_ISSUE_DATE) ¦ 1 ¦ 6 ¦ 30 ¦ ""GTS Info"" ¦ FPHAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","266","Validation Shipment Rsult","OTHER","ColumnHeaderSpan","EXPR","","","plant_issue_date","1 ¦ {?siMain.GetColumnIndex(DefCols.PLANT_ISSUE_DATE)} ¦ 1 ¦ 1 ¦ 30 ¦ Plant Isuue Date ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ siMain.GetColumnIndex(DefCols.PLANT_ISSUE_DATE) ¦ 1 ¦ 1 ¦ 30 ¦ DefLabels.PLANT_ISSUE_DATE ¦ FPHAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","267","Validation Shipment Rsult","OTHER","ColumnHeaderSpan","EXPR","","","pol_atd_date","1 ¦ {?siMain.GetColumnIndex(DefCols.POL_DATE)} ¦ 1 ¦ 1 ¦ 30 ¦ POL Date ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ siMain.GetColumnIndex(DefCols.POL_DATE) ¦ 1 ¦ 1 ¦ 30 ¦ DefLabels.POL_DATE ¦ FPHAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","268","Validation Shipment Rsult","OTHER","ColumnHeaderSpan","EXPR","","","pod_ata_date","1 ¦ {?siMain.GetColumnIndex(DefCols.POD_DATE)} ¦ 1 ¦ 1 ¦ 30 ¦ POD Date ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ siMain.GetColumnIndex(DefCols.POD_DATE) ¦ 1 ¦ 1 ¦ 30 ¦ DefLabels.POD_DATE ¦ FPHAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","269","Validation Shipment Rsult","OTHER","ColumnHeaderSpan","EXPR","","","f_dest_ata_date","1 ¦ {?siMain.GetColumnIndex(DefCols.FDEST_DATE)} ¦ 1 ¦ 1 ¦ 30 ¦ F.Dest Date ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ siMain.GetColumnIndex(DefCols.FDEST_DATE) ¦ 1 ¦ 1 ¦ 30 ¦ DefLabels.FDEST_DATE ¦ FPHAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","270","Validation Shipment Rsult","OTHER","ColumnHeaderSpan","EXPR","","","pod_eta_date","1 ¦ {?siMain.GetColumnIndex(DefCols.ETA_POD_DATE)} ¦ 1 ¦ 1 ¦ 30 ¦ POD Date (ETA) ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ siMain.GetColumnIndex(DefCols.ETA_POD_DATE) ¦ 1 ¦ 1 ¦ 30 ¦ DefLabels.ETA_POD_DATE ¦ FPHAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","InitSpread","271","Validation Shipment Rsult","OTHER","ColumnHeaderSpan","EXPR","","","f_dest_eta_date","1 ¦ {?siMain.GetColumnIndex(DefCols.ETA_FDEST_DATE)} ¦ 1 ¦ 1 ¦ 30 ¦ F.Dest Date (ETA) ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","","1 ¦ siMain.GetColumnIndex(DefCols.ETA_FDEST_DATE) ¦ 1 ¦ 1 ¦ 30 ¦ DefLabels.ETA_FDEST_DATE ¦ FPHAlign.Center"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","590","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","591","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","592","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs","SCM0014_ValidationShipmentResult","InitializeComponent","593","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (1 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"only","06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs","SCM0014_ValidationShipmentResult","<field:dtDivision>","38","UserInfoContext.Current","NowGroupID","[]"
```

### FILE commented_calls.csv (0 rows)
```csv
"variant","file","line","kind","candidate","key","status"
```

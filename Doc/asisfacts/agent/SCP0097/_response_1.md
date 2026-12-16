=== FILE: analysis.md ===
# SCP0097 SCP BOM(Elec) AS-IS 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0097 |
| 도메인 | SCP (Master) |
| 화면 제목 | "SCP BOM(Elec)" (Designer.cs:375 Form Text) |
| 클래스 | SCP0097_SCP_BOM_Elec |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.csproj |
| 엔드포인트 | 2건 (조회 1, 저장 1), 상태 MATCH 2건 |
| 이벤트 배선 | 9건 |
| 컨트롤 | 17개 |
| Grid 시트 | 1개 (SCP BOM Elec) |
| Grid 구성 방식 | META(프레임워크) (+코드 표시/라벨 변경) |
| 주석 처리된 호출 | 0건 |

### 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.cs | 594 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs | 421 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\Properties\AssemblyInfo.cs | 37 |
| shared | 없음 | |
| legacy | Fact Pack 에 없음 | |

## 2. 기능 흐름

| 진입점 | 경로 | 호출 줄 | 엔드포인트 | 상태 | SP |
|---|---|---:|---|---|---|
| FindButton | FindButton > Find_Data > FindData_Main | 307 | SCP.SCP0097_GET_SCP_BOM_ELEC | MATCH | SCP0097_GET_SCP_BOM_ELEC |
| SaveButton | SaveButton > SaveData_Main | 401 | SCP.SCP0097_SAVE_SCP_BOM_ELEC | MATCH | SCP0097_SAVE_SCP_BOM_ELEC |
| SaveButton | SaveButton > SaveData_Main > FindData_Main | 307 | SCP.SCP0097_GET_SCP_BOM_ELEC | MATCH | SCP0097_GET_SCP_BOM_ELEC |

- 저장 뒤 FindData_Main 을 다시 호출해 재조회함. 재조회 실행 조건(저장 성공 시에만인지)은 확인 필요.
- SaveData_Main:427 에서 dtErr.Rows[0]["ERR_MESSAGE"] 를 읽음. 저장 SP 가 오류 메시지 결과셋을 돌려주는 구조임.
- FindData_Main:289 에서 GetCheckedListValue 를 호출하고, FindData_Main:292 에서 ChangeSheet(SpdSheet.shtMain) 를 호출함.

## 3. 엔드포인트 전체

| 엔드포인트 | 상태 | 호출 수 | 호출 위치 | SP | 참조 객체 |
|---|---|---:|---|---|---|
| SCP.SCP0097_GET_SCP_BOM_ELEC | MATCH | 1 | FindData_Main:307 | SCP0097_GET_SCP_BOM_ELEC | SELECT SCM_MST_ITEM_SN, SELECT SCP_MST_BOM_ELEC, REF STRING_SPLIT |
| SCP.SCP0097_SAVE_SCP_BOM_ELEC | MATCH | 1 | SaveData_Main:401 | SCP0097_SAVE_SCP_BOM_ELEC | EXEC PR_SCM_SYS_LOG_BATCH, CREATE #SCP0097_SAVE_SCP_BOM_ELEC, INSERT #SPLIT_DATA, REF UF_FX_STRING_SPLIT, INSERT #SCP0097_SAVE_SCP_BOM_ELEC, SELECT #SPLIT_DATA, MERGE SCP_MST_BOM_ELEC, SELECT #SCP0097_SAVE_SCP_BOM_ELEC, INSERT SCM_SYS_LOG_BATCH |

- 저장 대상 실테이블은 SCP_MST_BOM_ELEC 1개이고 MERGE 로 반영함.
- DB 보강 정보 없음.

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 배선 위치 | 처리 내용 |
|---|---|---|---|---|
| this.spdMain | EditChange | SpdMain_EditChange | Designer.cs InitializeComponent:309 | 핸들러 본문 Fact Pack 에 없음, 확인 필요 |
| this | Load | Form_Load | .cs .ctor:87 | 확인 필요 |
| cboDivision | SelectedIndexChanged | ClbDivision_SelectedIndexChanged | .cs InitEvent:205 | 확인 필요 |
| spdMain | CellDoubleClick | SpdMain_CellDoubleClick | .cs InitEvent:207 | 확인 필요 |
| spdMain | TopChange | SpdMain_TopChange | .cs InitEvent:208 | 확인 필요 |
| spdMain | CellClick | SpdMain_CellClick | .cs InitEvent:209 | 확인 필요 |
| dsdmMain | Changed | SpdMain_Changed | .cs InitEvent:212 | 대상이 spdMain 이 아닌 dsdmMain 임. dsdmMain 정체 확인 필요 |
| spdMain | ClipboardPasted | SpdMain_ClipboardPasted | .cs InitEvent:214 | 확인 필요 |
| this.spdMain | ActiveSheetChanged | SpdMain_ActiveSheetChanged | .cs InitEvent:216 | ActiveSheet.SheetName == "SCP BOM Elec" 이면 ChangeSheet, ChangeActiveSheet(SpdSheet.shtMain) 호출함 (499~500줄) |

## 5. 프레임워크 메타 소비

| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| GetCheckedListValue | DefineProperty:106, EditButton:253, FindData_Main:289 | CString.GetCheckedListValue | CODE |
| SetSheetHeaderColumn | SetSpreadInit:197 | SpreadInfo.SetSheetHeaderColumn | ATTRIBUTE1~ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |
| OnShown | OnShown:585 | BaseForm.OnShown | NowGroupID, USER_ID |

## 6. Grid 구성

- 구성 방식: META(프레임워크) (+코드 표시/라벨 변경)
- 시트: SCP BOM Elec 1개. 연결 규칙 META+코드연결임.
- 메타: SCM_MST_SHEET_COLUMNS 13행, PROGRAM_ID SCP0097.
- 시트 생성: CreateSpread:176 AddSheet(spdMain, SpdSheet.shtMain, SpdSheet.shtMain, 1, 1, 30). 인자 1, 1, 30 의 뜻은 확인 필요.
- 헤더 생성: SetSpreadInit:195~197. sheetName.Equals("SCP BOM Elec") 조건에서 ChangeSheet(0), InitSheet(0), SetSheetHeaderColumn(siMain, 1) 호출함. 헤더 행 수 1.
- 코드 표시 변경: Designer.cs:325~328 에서 ColumnHeaderDefaultEnhanced 스타일 속성 4건 지정함(HorizontalAlignment General, NoteIndicatorColor Red, VerticalAlignment General).
- 하드코딩 컬럼 추가(Add*Column) 없음.
- spdExcept_Sheet1 SheetView 가 Designer.cs:49 에 선언됨. 코드 사용처 Fact Pack 에 없음, 확인 필요.

### division별 차이

| 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCP BOM Elec | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 |

- 14개 division 에서 13개 컬럼 표시 동일함. 필수 0개, 기본 13개, 선택 0개.
- 코드 분기의 division 비교 0건. 판단불가 분기 0건.

## 7. 확인 필요 항목

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | 이벤트 핸들러 8개 처리 내용 (SpdMain_ActiveSheetChanged 제외) | 핸들러 본문 Fact Pack 에 없음 |
| 2 | 저장 후 재조회 실행 조건 | SaveButton > SaveData_Main > FindData_Main 경로만 있음 |
| 3 | EditButton 동작 | EditButton:250 GetSheetInfo, :253 GetCheckedListValue 만 있고 엔드포인트 없음 |
| 4 | GetCheckedListValue 대상 컨트롤 | DefineProperty:106, EditButton:253, FindData_Main:289 호출, 대상 미확인 |
| 5 | GET SP 결과 컬럼과 메타 13컬럼 일치 여부 | SP 실행 결과와 매칭되는 시트 없음 (grid 단계 미실행) |
| 6 | spdExcept_Sheet1 사용처 | Designer.cs:49 선언만 확인 |
| 7 | usrLayoutControl1 (657x184) 배치 위치 | parent 값 없음 |
| 8 | dsdmMain 객체 | Changed 이벤트 대상, 선언 위치 Fact Pack 에 없음 |
| 9 | 컬럼별 편집 가능 여부, 폭, 정렬 | SCM_MST_SHEET_COLUMNS 행 값 Fact Pack 에 없음 |

=== FILE: source_links.md ===
# SCP0097 소스 링크

기준 폴더: AS-IS GSCM 소스 루트. 경로는 06.UIL 부터 적음.

## 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0097_SCP_BOM_Elec.cs:307](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L307) | FindData_Main | 307 | SCP.SCP0097_GET_SCP_BOM_ELEC 호출 |
| [SCP0097_SCP_BOM_Elec.cs:401](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L401) | SaveData_Main | 401 | SCP.SCP0097_SAVE_SCP_BOM_ELEC 호출 |
| [SCP0097_SCP_BOM_Elec.cs:427](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L427) | SaveData_Main | 427 | dtErr.Rows[0]["ERR_MESSAGE"] 읽음 |

## 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0097_SCP_BOM_Elec.Designer.cs:309](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.Designer.cs#L309) | InitializeComponent | 309 | this.spdMain.EditChange += SpdMain_EditChange |
| [SCP0097_SCP_BOM_Elec.cs:87](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L87) | .ctor | 87 | this.Load += Form_Load |
| [SCP0097_SCP_BOM_Elec.cs:205](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L205) | InitEvent | 205 | cboDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |
| [SCP0097_SCP_BOM_Elec.cs:207](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L207) | InitEvent | 207 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [SCP0097_SCP_BOM_Elec.cs:208](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L208) | InitEvent | 208 | spdMain.TopChange += SpdMain_TopChange |
| [SCP0097_SCP_BOM_Elec.cs:209](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L209) | InitEvent | 209 | spdMain.CellClick += SpdMain_CellClick |
| [SCP0097_SCP_BOM_Elec.cs:212](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L212) | InitEvent | 212 | dsdmMain.Changed += SpdMain_Changed |
| [SCP0097_SCP_BOM_Elec.cs:214](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L214) | InitEvent | 214 | spdMain.ClipboardPasted += SpdMain_ClipboardPasted |
| [SCP0097_SCP_BOM_Elec.cs:216](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L216) | InitEvent | 216 | this.spdMain.ActiveSheetChanged += SpdMain_ActiveSheetChanged |

## 프레임워크 메타 소비

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0097_SCP_BOM_Elec.cs:106](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L106) | DefineProperty | 106 | GetCheckedListValue (CODE) |
| [SCP0097_SCP_BOM_Elec.cs:197](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L197) | SetSpreadInit | 197 | SetSheetHeaderColumn(siMain, 1) |
| [SCP0097_SCP_BOM_Elec.cs:253](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L253) | EditButton | 253 | GetCheckedListValue (CODE) |
| [SCP0097_SCP_BOM_Elec.cs:289](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L289) | FindData_Main | 289 | GetCheckedListValue (CODE) |
| [SCP0097_SCP_BOM_Elec.cs:585](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L585) | OnShown | 585 | BaseForm.OnShown (NowGroupID, USER_ID) |

## Grid 시트 처리

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0097_SCP_BOM_Elec.cs:176](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L176) | CreateSpread | 176 | AddSheet(spdMain, SpdSheet.shtMain, SpdSheet.shtMain, 1, 1, 30) |
| [SCP0097_SCP_BOM_Elec.cs:177](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L177) | CreateSpread | 177 | GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) |
| [SCP0097_SCP_BOM_Elec.cs:179](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L179) | CreateSpread | 179 | ChangeSheet |
| [SCP0097_SCP_BOM_Elec.cs:187](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L187) | InitSpread | 187 | ChangeSheet(0) |
| [SCP0097_SCP_BOM_Elec.cs:188](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L188) | InitSpread | 188 | ChangeActiveSheet(SpdSheet.shtMain) |
| [SCP0097_SCP_BOM_Elec.cs:195](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L195) | SetSpreadInit | 195 | if(sheetName.Equals("SCP BOM Elec")) ChangeSheet(0) |
| [SCP0097_SCP_BOM_Elec.cs:196](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L196) | SetSpreadInit | 196 | InitSheet(0) |
| [SCP0097_SCP_BOM_Elec.cs:250](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L250) | EditButton | 250 | if(fps.Name == "spdMain" && spdMain.ActiveSheetIndex == 0) GetSheetInfo |
| [SCP0097_SCP_BOM_Elec.cs:292](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L292) | FindData_Main | 292 | ChangeSheet(SpdSheet.shtMain) |
| [SCP0097_SCP_BOM_Elec.cs:499](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L499) | SpdMain_ActiveSheetChanged | 499 | ChangeSheet(SpdSheet.shtMain) |
| [SCP0097_SCP_BOM_Elec.cs:500](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.cs#L500) | SpdMain_ActiveSheetChanged | 500 | ChangeActiveSheet(SpdSheet.shtMain) |
| [SCP0097_SCP_BOM_Elec.Designer.cs:325](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.Designer.cs#L325) | InitializeComponent | 325~328 | ColumnHeaderDefaultEnhanced 스타일 속성 4건 |

## 컨트롤 선언과 라벨

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0097_SCP_BOM_Elec.Designer.cs:37](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.Designer.cs#L37) | 선언부 | 37 | cboDivision (UsrCombo) |
| [SCP0097_SCP_BOM_Elec.Designer.cs:38](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.Designer.cs#L38) | 선언부 | 38 | txtParentID (UsrMultiLineEditor) |
| [SCP0097_SCP_BOM_Elec.Designer.cs:39](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.Designer.cs#L39) | 선언부 | 39 | txtChildID (UsrMultiLineEditor) |
| [SCP0097_SCP_BOM_Elec.Designer.cs:47](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.Designer.cs#L47) | 선언부 | 47 | spdMain (FpSpread) |
| [SCP0097_SCP_BOM_Elec.Designer.cs:49](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.Designer.cs#L49) | 선언부 | 49 | spdExcept_Sheet1 (SheetView) |
| [SCP0097_SCP_BOM_Elec.Designer.cs:240](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.Designer.cs#L240) | InitializeComponent | 240 | layoutControlItem1.Text = "Division*" |
| [SCP0097_SCP_BOM_Elec.Designer.cs:255](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.Designer.cs#L255) | InitializeComponent | 255 | layoutControlItem5.Text = "Parent Item" |
| [SCP0097_SCP_BOM_Elec.Designer.cs:270](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.Designer.cs#L270) | InitializeComponent | 270 | layoutControlItem6.Text = "Child Item" |
| [SCP0097_SCP_BOM_Elec.Designer.cs:375](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0097_SCP_BOM_Elec/SCP0097_SCP_BOM_Elec.Designer.cs#L375) | InitializeComponent | 375 | this.Text = "SCP BOM(Elec)" |

=== FILE: web_components.md ===
# SCP0097 웹 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 (Designer) | TO-BE 컴포넌트 후보 | 비고 |
|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | 1267x38, Dock Top | 조회조건 영역 | UsrPanelType HidePanel |
| cboDivision | UsrCombo | "Division*" | 163x20 (항목 218x25) | Wijmo ComboBox | 라벨에 * 표시 있음. 목록 원천 확인 필요 |
| txtParentID | UsrMultiLineEditor | "Parent Item" | 175x21 (항목 250x25) | 여러 줄 입력 컴포넌트 | 다건 입력 처리 방식 확인 필요 |
| txtChildID | UsrMultiLineEditor | "Child Item" | 186x21 (항목 250x25) | 여러 줄 입력 컴포넌트 | 다건 입력 처리 방식 확인 필요 |
| emptySpaceItem2, 6, 7 | EmptySpaceItem | 없음 | 10x25, 11x25, 508x25 | 여백 | |
| spdMain | FpSpread | 없음 | 1267x536, Dock Fill | Wijmo FlexGrid | 시트 SCP BOM Elec |
| spdMain_Sheet1 | SheetView | 없음 | | FlexGrid 1개 | |
| spdExcept_Sheet1 | SheetView | 없음 | | 확인 필요 | 코드 사용처 미확인 |
| usrLayoutControl1 | UsrLayoutControl | 없음 | 657x184, Dock Fill | 확인 필요 | parent 값 없음 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 1267x38, Dock Fill | 조회조건 행 레이아웃 | 부모 usrConditionPanel1 |
| layoutControlGroup2 | LayoutControlGroup | 없음 | 1267x45 | 조회조건 행 그룹 | |

## 2. 화면 배치

- props.csv 에 SplitContainer 없음. 분할 비율 지정 없음.
- 상단: usrConditionPanel1 Dock Top, 높이 38.
- 하단: spdMain Dock Fill, 높이 536.
- Designer 크기 기준 상하 높이 비율 38 : 536 (약 6.6% : 93.4%) 임. Grid 영역이 남은 높이를 채움.
- 조회조건 행 가로 순서: Division*(218) → Parent Item(250) → Child Item(250) → 여백. 여백 3개(10, 11, 508)의 배치 순서는 확인 필요.

## 3. 시트별 Grid 컬럼

시트: SCP BOM Elec (grid_effective 기준 13컬럼, 출처 META 13건, 코드 추가 0건)

| 컬럼 | 라벨 | 출처 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| DIVISION_ID | Division | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| PARENT_ITEM_ID | Parent Item | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| PARENT_ITEM_NAME | Parent Item Name | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| CHILD_ITEM_ID | Child Item | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| CHILD_ITEM_NAME | Child Item Name | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| ELECTRODE_TYPE | Electrode Type | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| USAGE | Usage | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| SCP_YN | SCP YN | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| STOCK_SUM | STOCK SUM | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| CREATED_BY | Created By | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| CREATION_DATE | Creation Date | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| LAST_UPDATED_BY | Last Updated By | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| LAST_UPDATE_DATE | Last Update Date | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |

- 표 행 순서는 Fact Pack 정렬과 무관하게 업무 묶음으로 나열함. 메타 표시 순서는 확인 필요.
- 컬럼별 폭(COLUMN_WIDTH), 정렬(HORIZONTAL_ALIGN_CODE), 셀 유형(CELL_CONTROL_OBJECT_TYPE_CODE), 고정(FIXED_FLAG), 대문자(UPPERCASE_APPLY_FLAG) 값은 Fact Pack 에 없음, 확인 필요.
- 메타 규칙: DIVISION_ID 빈값 = 전체 division, VISIBLE_FLAG, VALID_YN = 'Y' 행만 표시, USER_SELECTABLE_FLAG 'N' = 필수, DEFAULT_FLAG 'Y' = 기본.
- 코드 하드코딩 컬럼 0건. 코드 변경은 Designer.cs:325~328 헤더 스타일 4건(HorizontalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced, VerticalAlignment General)만 있음.
- division별 표시 차이 없음. 14개 division 13컬럼 동일함.

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 근거 |
|---|---|---|
| SCP BOM Elec | META+코드연결 | CreateSpread:176 AddSheet, SetSpreadInit:195~197 SetSheetHeaderColumn, FindData_Main:292 ChangeSheet, SpdMain_ActiveSheetChanged:499~500 ChangeSheet, ChangeActiveSheet |

- 시트 1개라 시트 간 연결(마스터, 디테일) 없음.
- 헤더 행 수 1 (SetSheetHeaderColumn 두 번째 인자).

=== FILE: oracle_migration.md ===
# SCP0097 Oracle 전환 분석

## 1. 호출 SP 인벤토리

| SP | 엔드포인트 | 호출 위치 | 참조 테이블 | EXEC 체인 | 함수, 임시 객체 |
|---|---|---|---|---|---|
| SCP0097_GET_SCP_BOM_ELEC | SCP.SCP0097_GET_SCP_BOM_ELEC | FindData_Main:307 | SCM_MST_ITEM_SN (SELECT), SCP_MST_BOM_ELEC (SELECT) | 없음 | STRING_SPLIT |
| SCP0097_SAVE_SCP_BOM_ELEC | SCP.SCP0097_SAVE_SCP_BOM_ELEC | SaveData_Main:401 | SCP_MST_BOM_ELEC (MERGE), SCM_SYS_LOG_BATCH (INSERT) | PR_SCM_SYS_LOG_BATCH | UF_FX_STRING_SPLIT, #SCP0097_SAVE_SCP_BOM_ELEC, #SPLIT_DATA |

### SCP0097_SAVE_SCP_BOM_ELEC 처리 순서 (추출 객체 순서 기준)

1. CREATE #SCP0097_SAVE_SCP_BOM_ELEC
2. INSERT #SPLIT_DATA (UF_FX_STRING_SPLIT 사용)
3. INSERT #SCP0097_SAVE_SCP_BOM_ELEC (SELECT #SPLIT_DATA)
4. MERGE SCP_MST_BOM_ELEC (SELECT #SCP0097_SAVE_SCP_BOM_ELEC)
5. EXEC PR_SCM_SYS_LOG_BATCH → INSERT SCM_SYS_LOG_BATCH

- 순서는 objects 열 나열 순서로 정리함. SP 본문 줄 순서 대조는 확인 필요.
- 화면이 결과셋 dtErr 에서 ERR_MESSAGE 를 읽음 (SaveData_Main:427).

## 2. 공통코드 분기

- code=X 형태 공통코드 분기 0건.
- GetCheckedListValue 가 CODE 컬럼을 읽음 (DefineProperty:106, EditButton:253, FindData_Main:289). 코드 원천 테이블은 확인 필요.

## 3. FoxQuery 미등록, 직접호출 SP

| 구분 | 건수 | 비고 |
|---|---:|---|
| FoxQuery 미등록 | 0 | 엔드포인트 2건 MATCH |
| 직접호출 SP | 0 | |
| 주석 처리됨 | 0 | |

## 4. Oracle 전환 확인 포인트

| 번호 | 대상 | 내용 | 근거 |
|---:|---|---|---|
| 1 | SCP0097_GET_SCP_BOM_ELEC | STRING_SPLIT 사용. MSSQL 전용 함수라 Oracle 에서 다른 방식으로 바꿔야 함. 분리 대상 파라미터 확인 필요 | REF:STRING_SPLIT |
| 2 | SCP0097_SAVE_SCP_BOM_ELEC | 사용자 함수 UF_FX_STRING_SPLIT 의 Oracle 대응 객체 존재 여부 확인 필요 | REF:UF_FX_STRING_SPLIT |
| 3 | SCP0097_SAVE_SCP_BOM_ELEC | 로컬 임시 테이블 2개(#SCP0097_SAVE_SCP_BOM_ELEC, #SPLIT_DATA). GTT 또는 컬렉션으로 바꿔야 함 | CREATE, INSERT, SELECT # 객체 |
| 4 | SCP0097_SAVE_SCP_BOM_ELEC | MERGE SCP_MST_BOM_ELEC. MSSQL MERGE 의 WHEN NOT MATCHED BY SOURCE, OUTPUT 절 사용 여부 미확인 | MERGE:SCP_MST_BOM_ELEC |
| 5 | SCP0097_SAVE_SCP_BOM_ELEC | 오류 메시지 결과셋(ERR_MESSAGE)을 Oracle 에서 OUT 커서 또는 OUT 변수로 돌려줘야 함 | SaveData_Main:427 |
| 6 | PR_SCM_SYS_LOG_BATCH | 로그 SP 의 Oracle 전환 여부 확인 필요 | EXEC:PR_SCM_SYS_LOG_BATCH |
| 7 | 테이블 | SCM_MST_ITEM_SN, SCP_MST_BOM_ELEC, SCM_SYS_LOG_BATCH 의 Oracle 존재, 컬럼 일치 여부 확인 필요 | 참조 객체 |
| 8 | GET 결과 컬럼 | 메타 13컬럼(SCM_MST_SHEET_COLUMNS)과 GET SP 결과 컬럼 대조 미실행 | grid 단계 미실행 |

## 5. 난이도 근거

| SP | 전환 항목 수 | 항목 |
|---|---:|---|
| SCP0097_GET_SCP_BOM_ELEC | 1 | STRING_SPLIT 1건 |
| SCP0097_SAVE_SCP_BOM_ELEC | 5 | 임시 테이블 2개, UF_FX_STRING_SPLIT 1건, MERGE 1건, 결과셋 반환 1건 |

- 난이도 등급은 SP 본문 미확인이라 정하지 않음. 위 항목 수만 근거로 둠.

## 6. DB 메타 행

| 메타 테이블 | 행 수 |
|---|---:|
| dbo.SCM_MST_SHEET_COLUMNS | 13 |
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 4 |
| dbo.TB_FX_GroupMenuAuth | 4 |
| dbo.TB_FX_Favorite | 2 |
| dbo.TB_FX_MenuItemInfo | 1 |
| dbo.TB_FX_ProgramInfo | 1 |

- SCM_ADM_DB_SCRIPT_BACKUP 4행의 대상 객체는 확인 필요.

=== FILE: tobe_design.md ===
# SCP0097 TO-BE 설계 입력

## 1. 조회조건

| 순서 | 라벨 원문 | AS-IS 컨트롤 | 유형 | 필수 | 비고 |
|---:|---|---|---|---|---|
| 1 | Division* | cboDivision | UsrCombo | 라벨 * 표시 있음. 코드 검증 로직 확인 필요 | SelectedIndexChanged → ClbDivision_SelectedIndexChanged |
| 2 | Parent Item | txtParentID | UsrMultiLineEditor | 확인 필요 | 여러 줄 입력 |
| 3 | Child Item | txtChildID | UsrMultiLineEditor | 확인 필요 | 여러 줄 입력 |

- GET SP 가 STRING_SPLIT 을 사용함. Parent Item, Child Item 다건 입력과의 연결은 확인 필요.
- 조회조건 패널 유형 HidePanel 임.

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | 호출 API 후보 | 후속 처리 |
|---|---|---|---|
| 조회 | FindButton > Find_Data > FindData_Main | SCP.SCP0097_GET_SCP_BOM_ELEC | ChangeSheet(SpdSheet.shtMain) |
| 저장 | SaveButton > SaveData_Main | SCP.SCP0097_SAVE_SCP_BOM_ELEC | ERR_MESSAGE 확인 → FindData_Main 재조회 |
| 편집 | EditButton | 없음 | GetSheetInfo(:250), GetCheckedListValue(:253). 동작 확인 필요 |
| Division 변경 | ClbDivision_SelectedIndexChanged | 없음 | 처리 내용 확인 필요 |
| Grid 편집 | SpdMain_EditChange, SpdMain_Changed (dsdmMain) | 없음 | 변경 행 표시 방식 확인 필요 |
| Grid 붙여넣기 | SpdMain_ClipboardPasted | 없음 | 처리 내용 확인 필요 |
| Grid 클릭 | SpdMain_CellClick, SpdMain_CellDoubleClick | 없음 | 처리 내용 확인 필요 |
| Grid 스크롤 | SpdMain_TopChange | 없음 | 처리 내용 확인 필요 |
| 시트 전환 | SpdMain_ActiveSheetChanged | 없음 | 시트명 "SCP BOM Elec" 이면 ChangeSheet, ChangeActiveSheet |
| 화면 진입 | Form_Load, OnShown | 없음 | OnShown 이 NowGroupID, USER_ID 읽음 |

## 3. division별 Grid 변형

- 시트 SCP BOM Elec 1개, 13컬럼.
- 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 컬럼 동일함.
- division 분기 코드 0건. 메타 1벌로 구성할 수 있음.

## 4. 권한(C/R/U/D)

| 항목 | 사실 |
|---|---|
| TB_FX_GroupMenuAuth | SCP0097 행 4건. 그룹별 권한 값 Fact Pack 에 없음, 확인 필요 |
| TB_FX_MenuItemInfo | 1건 |
| TB_FX_ProgramInfo | 1건 |
| 화면 버튼 | FindButton(R), SaveButton(C/U), EditButton 확인 |
| 삭제(D) | 삭제 전용 엔드포인트 없음. SAVE SP 의 MERGE 안 삭제 처리 여부 확인 필요 |
| 사용자 정보 | OnShown:585 에서 NowGroupID, USER_ID 사용 |

## 5. 미확정 사항

| 번호 | 항목 | 확인 대상 |
|---:|---|---|
| 1 | Division 필수 검증 위치 | 화면 코드 또는 GET SP |
| 2 | Parent Item, Child Item 다건 입력 구분자 | 화면 코드, GET SP STRING_SPLIT 인자 |
| 3 | 저장 대상 행 선정 기준 | SaveData_Main 본문 |
| 4 | 저장 SP 파라미터 구성 (다건 문자열 여부) | SAVE SP 의 UF_FX_STRING_SPLIT, #SPLIT_DATA |
| 5 | 저장 후 재조회 조건 | SaveData_Main 본문 |
| 6 | 편집 가능 컬럼 | SCM_MST_SHEET_COLUMNS CELL_CONTROL_OBJECT_TYPE_CODE 값 |
| 7 | EditButton 동작 | EditButton:250~253 본문 |
| 8 | Grid 이벤트 7개 처리 내용 | 각 핸들러 본문 |
| 9 | spdExcept_Sheet1 용도 | Designer.cs:49 이후 사용처 |
| 10 | 메타 컬럼 표시 순서와 폭 | SCM_MST_SHEET_COLUMNS 13행 |
| 11 | GET 결과 컬럼과 메타 13컬럼 일치 | GET SP 실행 결과 |
| 12 | 그룹별 C/R/U/D 값 | TB_FX_GroupMenuAuth 4행 |

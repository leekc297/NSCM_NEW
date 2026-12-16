=== FILE: analysis.md ===
# SCP0127 AS-IS 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0127 |
| 도메인 | SCP |
| 클래스 | SCP0127_PrecedeSafetyStockDay |
| 폼 Text 원문 | "Integration PSI" (Designer.cs:683) |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.csproj |
| .sln 등록 | 미등록(files.csv sln_registered=N). current로 취급함 |
| 주 시트 | PRECEDE / SAFETY STOCK DAY |

### 1-1. 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | Properties\AssemblyInfo.cs | 37 |
| current | SCP0127_PrecedeSafetyStockDay.cs | 1138 |
| current | SCP0127_PrecedeSafetyStockDay.Designer.cs | 746 |
| shared | 없음 | - |
| legacy | 없음 | - |

경로 기준: `06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\`

## 2. 기능 흐름

| 진입점 | 경로 | 호출 줄 | 엔드포인트 | 상태 | SP |
|---|---|---:|---|---|---|
| event:this.Load | Form_Load > InitControls | 178 | `biz:CommonData.YesOrNo` | BIZ_MATCH | 없음 |
| button:FindButton | FindButton > FindData_Main | 434 | `SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY` | MATCH | SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY |
| button:SaveButton | SaveButton > SaveData > GetSearchInfo | 207 | `SCP.SCP0127_GET_SEARCH_INFO` | MATCH | SCP0127_GET_SEARCH_INFO |
| button:SaveButton | SaveButton > SaveData | 786 | `SCP.SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY` | MATCH | SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY |
| button:SaveButton | SaveButton > SaveData > FindData_Main | 434 | `SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY` | MATCH | SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY |

- `biz:CommonData.YesOrNo` 경로: UsrComboBox.DataBind[Type.YesOrNo] > Data.Common > Data.CallBizData
- SaveData 안에서 GetSearchInfo, 저장 SP, FindData_Main 의 호출 순서는 호출 지점 줄 번호가 추출되지 않음. 확인 필요
- FindData_Main:404 에서 ChangeSheet("PRECEDE / SAFETY STOCK DAY") 호출 뒤 조회함
- FindData_Main:406, 407, 413 에서 GetCheckedListValue 로 체크 목록 값(CODE)을 조회 파라미터로 만듦
- SaveData:725 에서 GetCheckedListValue 호출함
- Insert_Row:513 에서 GetCheckedListValue 호출함. 행 추가 기능 진입 버튼은 확인 필요

## 3. 엔드포인트 전체

| 엔드포인트 | 상태 | 호출 수 | SP | 참조 테이블, 객체 |
|---|---|---:|---|---|
| `biz:CommonData.YesOrNo` | BIZ_MATCH | 1 | 없음 | 없음 |
| `SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY` | MATCH | 1 | SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY | SELECT SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY, SELECT SCP_OPMZ_PLAN_GR_M, REF STRING_SPLIT |
| `SCP.SCP0127_GET_SEARCH_INFO` | MATCH | 1 | SCP0127_GET_SEARCH_INFO | SELECT SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCP_OPMZ_VIRTUAL_BOM, REF STRING_SPLIT |
| `SCP.SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY` | MATCH | 1 | SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY | SELECT, INSERT, UPDATE, DELETE SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY, INSERT SCM_SYS_LOG_BATCH, EXEC PR_SCM_SYS_LOG_BATCH, REF SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

- 주석 처리된 호출 0건
- 확인 필요 상태 엔드포인트 0건

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 배선 위치 |
|---|---|---|---|
| this | Load | `Form_Load` | .ctor:135 |
| this.spdMain | TopChange | `SpdMain_TopChange` | InitEvent:319 |
| this.spdMain | CellClick | `spdMain_CellClick` | InitEvent:320 |
| this.spdMain | CellDoubleClick | `SpdMain_CellDoubleClick` | InitEvent:321 |
| this.spdMain | ClipboardPasted | `SpdMain_ClipboardPasted` | InitEvent:322 |
| this.btnItemId | Click | `btnItemId_Click` | InitEvent:323 |
| cboDivision | SelectedIndexChanged | `ClbDivision_SelectedIndexChanged` | InitEvent:326 |

- `btnItemId_Click`:1092 에서 txtItemId.Text 에 itemId 를 넣음
- `SpdMain_ClipboardPasted`:1110 에서 붙여넣은 셀 Text 를 dtPlanGroup 의 NAME 과 비교해 CODE 로 바꿈
- `ClbDivision_SelectedIndexChanged` 본문 호출 대상은 추출되지 않음. RefreshPlanGroupByDivision:257, RefreshSiteByDivision:264, RefreshStageByDivision:280 메서드가 있고 핸들러에서 호출하는지 확인 필요
- `SpdMain_TopChange`, `spdMain_CellClick`, `SpdMain_CellDoubleClick` 본문 동작은 Fact Pack 에 없음. 확인 필요

## 5. Grid 구성 방식

구성 방식: `META(프레임워크) (+코드 표시/라벨 변경)`

- CreateSpread:288 AddSheet 로 "PRECEDE / SAFETY STOCK DAY" 시트 생성함(헤더 1행, 35 인자)
- InitSpread:301 InitSheet, InitSpread:313 SetSheetHeaderColumnSCP 로 SCM_MST_SHEET_COLUMNS 메타 컬럼 생성함
- SetSheetHeaderColumnSCP 가 읽는 메타 컬럼: COLUMN_NAME, COLUMN_LABEL_NAME, COLUMN_WIDTH, VISIBLE_FLAG, VALID_YN, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, CELL_CONTROL_OBJECT_TYPE_CODE, CELL_COMBO_DATA_TYPE, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, UPPERCASE_APPLY_FLAG, ATTRIBUTE1~5, PROGRAM_ID, SHEET_NAME
- 코드 하드코딩 컬럼 없음
- 코드 표시 변경 4건은 Designer.cs:102~105 ColumnHeader 기본 스타일 설정임(HorizontalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced, VerticalAlignment General)
- 메타 행 17건 중 표시 16건, 숨김 1건(OPMZ_PLAN_GR_NAME)

### 5-1. division별 차이

| division | 표시 컬럼 수 |
|---|---:|
| 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 16 |

- 14개 division 표시 컬럼 16개로 같음. division 분기 코드 0건

## 6. 확인 필요 항목

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | 폼 Text 가 "Integration PSI" 로 화면명(PrecedeSafetyStockDay)과 다름. 메뉴 표시명은 TB_FX_MenuItemInfo 확인 필요 | Designer.cs:683 |
| 2 | 4-2 표에서 SaveButton:381 의 SaveData 가 PersonalSettingPopup.SaveData 로 해석됨. 흐름 표는 같은 클래스 SaveData:786 으로 잡음. 파서 해석 차이 확인 필요 | Fact Pack 4-2 |
| 3 | InitControls:178 DataBind(YesOrNo) 대상 콤보가 cboValid 인지 확인 필요 | endpoints.csv |
| 4 | cboStage, cboType, clbSite, clbPlanGroup 데이터 출처 엔드포인트 미추출 | endpoints.csv |
| 5 | SaveData 안 GetSearchInfo 호출 목적과 호출 순서 | flow.csv |
| 6 | usrButton1(75x23) parent 없음, 용도 미확인 | controls.csv:57 |
| 7 | SP 실행 결과 컬럼과 시트 컬럼 대조 미실행 | Fact Pack 10 |
| 8 | Grid 컬럼 표시 순서(정렬 기준 컬럼) 미추출 | grid_effective.csv |
| 9 | EditButton:370, Insert_Row:513 진입 버튼과 동작 | grid_code.csv, Fact Pack 4-2 |

=== FILE: source_links.md ===
# SCP0127 소스 링크

경로 기준: `06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0127_PrecedeSafetyStockDay.cs | InitControls | 178 | UsrComboBox.DataBind(Type.YesOrNo) → biz:CommonData.YesOrNo |
| SCP0127_PrecedeSafetyStockDay.cs | GetSearchInfo | 207 | SCP.SCP0127_GET_SEARCH_INFO 호출 |
| SCP0127_PrecedeSafetyStockDay.cs | FindData_Main | 434 | SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY 호출 |
| SCP0127_PrecedeSafetyStockDay.cs | SaveData | 786 | SCP.SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY 호출 |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0127_PrecedeSafetyStockDay.cs | .ctor | 135 | this.Load += Form_Load |
| SCP0127_PrecedeSafetyStockDay.cs | InitEvent | 319 | spdMain.TopChange += SpdMain_TopChange |
| SCP0127_PrecedeSafetyStockDay.cs | InitEvent | 320 | spdMain.CellClick += spdMain_CellClick |
| SCP0127_PrecedeSafetyStockDay.cs | InitEvent | 321 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| SCP0127_PrecedeSafetyStockDay.cs | InitEvent | 322 | spdMain.ClipboardPasted += SpdMain_ClipboardPasted |
| SCP0127_PrecedeSafetyStockDay.cs | InitEvent | 323 | btnItemId.Click += btnItemId_Click |
| SCP0127_PrecedeSafetyStockDay.cs | InitEvent | 326 | cboDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |

## 3. 조회 조건, 저장 파라미터

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0127_PrecedeSafetyStockDay.cs | RefreshPlanGroupByDivision | 257 | GetCheckedListValue 호출 |
| SCP0127_PrecedeSafetyStockDay.cs | RefreshSiteByDivision | 264 | GetCheckedListValue 호출 |
| SCP0127_PrecedeSafetyStockDay.cs | RefreshStageByDivision | 280 | GetCheckedListValue 호출 |
| SCP0127_PrecedeSafetyStockDay.cs | FindData_Main | 406 | GetCheckedListValue 호출 |
| SCP0127_PrecedeSafetyStockDay.cs | FindData_Main | 407 | GetCheckedListValue 호출 |
| SCP0127_PrecedeSafetyStockDay.cs | FindData_Main | 413 | GetCheckedListValue 호출 |
| SCP0127_PrecedeSafetyStockDay.cs | Insert_Row | 513 | GetCheckedListValue 호출 |
| SCP0127_PrecedeSafetyStockDay.cs | SaveData | 725 | GetCheckedListValue 호출 |
| SCP0127_PrecedeSafetyStockDay.cs | SaveButton | 381 | SaveData 호출 |

## 4. Grid 구성

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0127_PrecedeSafetyStockDay.cs | CreateSpread | 288 | AddSheet(spdMain, "PRECEDE / SAFETY STOCK DAY", 1, 1, 35) |
| SCP0127_PrecedeSafetyStockDay.cs | CreateSpread | 289 | GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) |
| SCP0127_PrecedeSafetyStockDay.cs | CreateSpread | 290 | ChangeSheet |
| SCP0127_PrecedeSafetyStockDay.cs | InitSpread | 301 | InitSheet(SpdSheet.shtMain) |
| SCP0127_PrecedeSafetyStockDay.cs | InitSpread | 313 | SetSheetHeaderColumnSCP(siMain, 1, false, "") |
| SCP0127_PrecedeSafetyStockDay.cs | EditButton | 370 | if(spdMain != null) GetSheetInfo |
| SCP0127_PrecedeSafetyStockDay.cs | FindData_Main | 404 | ChangeSheet(SpdSheet.shtMain) |
| SCP0127_PrecedeSafetyStockDay.Designer.cs | InitializeComponent | 102~105 | ColumnHeader 기본 스타일 4건 |

## 5. 핸들러 본문

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0127_PrecedeSafetyStockDay.cs | btnItemId_Click | 1092 | txtItemId.Text = itemId |
| SCP0127_PrecedeSafetyStockDay.cs | SpdMain_ClipboardPasted | 1110 | dtPlanGroup NAME 일치 행의 CODE 조회 |

## 6. Designer 컨트롤 선언

| 파일 | 줄 | 내용 |
|---|---:|---|
| SCP0127_PrecedeSafetyStockDay.Designer.cs | 33~61 | 컨트롤 29개 선언 |
| SCP0127_PrecedeSafetyStockDay.Designer.cs | 131, 136 | spdMain Dock Fill, Size 1415x574 |
| SCP0127_PrecedeSafetyStockDay.Designer.cs | 524, 527, 529 | pnlCondition Dock Top, Size 1415x75, HidePanel |
| SCP0127_PrecedeSafetyStockDay.Designer.cs | 683 | this.Text "Integration PSI" |

=== FILE: web_components.md ===
# SCP0127 웹 컴포넌트 매핑

## 1. 컨트롤 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 라벨 컨트롤 | React/Wijmo 후보 |
|---|---|---|---|---|
| cboDivision | UsrCombo | Division* | lblCombo1 | 단일 선택 콤보(필수) |
| clbSite | UsrCheckedList | SCM Site | lblSite | 다중 선택 콤보 |
| clbPlanGroup | UsrCheckedList | Plan Group | lblPlanGroup | 다중 선택 콤보 |
| cboStage | UsrComboBox | Stage | lblStage | 단일 선택 콤보 |
| txtItemId | UsrMultiLineEditor | Model | lblItemId | 다중 행 입력 |
| btnItemId | UsrButton | layoutControlItem1 | lblItemIdButton | Model 선택 팝업 버튼 |
| cboType | UsrComboBox | Type | lblType | 단일 선택 콤보 |
| cboValid | UsrComboBox | Valid | lblValid | 단일 선택 콤보(YesOrNo 바인딩 대상 확인 필요) |
| dCalendar | UsrDateRangePicker3 | Period* | lblPeriod | 기간 선택(필수) |
| usrButton1 | UsrButton | 없음 | 없음 | 용도 확인 필요 |
| spdMain | FpSpread | 없음 | 없음 | Wijmo FlexGrid |
| pnlCondition | UsrConditionPanel | 없음 | 없음 | 조회조건 영역(접기 가능, HidePanel) |

- lblItemIdButton Text 원문 "layoutControlItem1" 은 Designer 기본값임. 화면 표시 여부 확인 필요
- 라벨 끝 `*` 표시 컨트롤: cboDivision, dCalendar

## 2. 화면 배치

| 영역 | 컨트롤 | Dock | Size | 높이 비율 |
|---|---|---|---|---:|
| 상단 | pnlCondition | Top | 1415x75 | 11.6% |
| 하단 | spdMain | Fill | 1415x574 | 88.4% |

- SplitContainer 없음. 상하 2단 고정 배치임
- 비율은 75 : 574(합계 649) 기준임
- 조회조건 layoutControlGroup2 Size 1415x78
- 조회조건 항목 폭: lblType 260, lblPeriod 260, lblCombo1 250, lblItemId 250, lblSite 250, lblPlanGroup 250, lblValid 190, lblStage 190, lblItemIdButton 39
- 항목 행, 열 위치(Location) 미추출. 확인 필요

## 3. 시트별 Grid 컬럼

### PRECEDE / SAFETY STOCK DAY

연결 규칙: META+코드연결. 메타 17행, 코드 하드코딩 컬럼 0건.

| 컬럼 | 라벨 원문 | 출처 | 14개 division 표시 |
|---|---|---|---|
| DIVISION_ID | Division* | META | 기본 |
| OPMZ_PLAN_GR_ID | Plan Group* | META | 기본 |
| OPMZ_PLAN_GR_NAME | PLAN_GROUP_NAME | META | 숨김 |
| SCM_SITE_ID | SCM site* | META | 기본 |
| STAGE | Stage* | META | 기본 |
| ITEM_ID | Model* | META | 기본 |
| VALUE_TYPE | Type* | META | 기본 |
| TYPE_APPLY_DAY | Day* | META | 기본 |
| FROM_YYYYMMDD | Valid From* | META | 기본 |
| TO_YYYYMMDD | Valid To* | META | 기본 |
| VALID_YN | Valid | META | 기본 |
| VALUE_DESCRIPTION | Description | META | 기본 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | META | 기본 |
| CREATED_BY | Create By | META | 기본 |
| CREATION_DATE | Creation Date | META | 기본 |
| LAST_UPDATED_BY | Last Update By | META | 기본 |
| LAST_UPDATE_DATE | Last Update Date | META | 기본 |

- 행 순서는 grid_effective.csv 컬럼명을 업무 순서로 다시 놓은 것임. 실제 표시 순서는 메타 정렬 컬럼 확인 필요
- division별 표시 차이 없음(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 모두 16개)
- PRE_KEY_VALUES 는 메타상 표시 컬럼임. 저장 키 보관용 여부는 SP 원문 확인 필요
- 헤더 1행, ColumnHeader 정렬 General, Note 표시 색 Red(Designer.cs:102~105)
- 셀 편집 유형(CELL_CONTROL_OBJECT_TYPE_CODE), 콤보 데이터(CELL_COMBO_DATA_TYPE) 값은 Fact Pack 에 없음. dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv 확인 필요

## 4. 시트 연결 규칙

| 시트 | 생성 | 메타 연결 | 조회 바인딩 |
|---|---|---|---|
| PRECEDE / SAFETY STOCK DAY | CreateSpread:288 AddSheet | InitSpread:313 SetSheetHeaderColumnSCP | FindData_Main:404 ChangeSheet 뒤 SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY 결과 |

- 시트 1개, 다른 시트 연결 없음
- 붙여넣기 시 Plan Group 이름을 코드로 바꿈(SpdMain_ClipboardPasted:1110)

=== FILE: oracle_migration.md ===
# SCP0127 Oracle 전환

## 1. 호출 SP 인벤토리

| SP | 호출 메서드:줄 | 구분 | 참조 테이블 | EXEC 체인 | 함수, 기타 참조 |
|---|---|---|---|---|---|
| SCP0127_GET_SEARCH_INFO | GetSearchInfo:207 | 조회 | SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCP_OPMZ_VIRTUAL_BOM | 없음 | STRING_SPLIT |
| SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY | FindData_Main:434 | 조회 | SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY, SCP_OPMZ_PLAN_GR_M | 없음 | STRING_SPLIT |
| SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY | SaveData:786 | 저장 | SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY(SELECT, INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH(INSERT) | PR_SCM_SYS_LOG_BATCH | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

- FoxQuery 키 3건 모두 MATCH(SCP.SCP0127_GET_SEARCH_INFO, SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY, SCP.SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY)
- DB 보강 컬럼 값 없음

## 2. 공통코드 분기

| 호출 | 분기 | 대상 |
|---|---|---|
| UsrComboBox.DataBind (InitControls:178) | case Type.YesOrNo | biz:CommonData.YesOrNo, Data.CallBizData. 조회 테이블 미추출, 확인 필요 |

- SCP0127_GET_SEARCH_INFO 가 SCM_ADM_LOOKUP_MASTER_DETAIL 을 읽음. 조회하는 LOOKUP 코드 값은 SP 원문 확인 필요

## 3. FoxQuery 미등록, 직접 호출 SP

- FoxQuery 미등록 SP 0건
- 화면 코드의 SQL 직접 작성 0건
- 주석 처리된 호출 0건

## 4. Oracle 전환 확인 포인트

| 번호 | 대상 | 내용 |
|---:|---|---|
| 1 | SCP0127_GET_SEARCH_INFO, SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY | STRING_SPLIT 사용함. MSSQL 전용 함수라 Oracle 분리 함수 또는 표준 패키지로 바꿔야 함 |
| 2 | SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조함. Oracle 쪽 동일 함수 존재 여부 확인 필요 |
| 3 | SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY | PR_SCM_SYS_LOG_BATCH EXEC 체인 있음. Oracle 전환본 존재 여부 확인 필요 |
| 4 | SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY | 한 SP 안에서 SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY INSERT, UPDATE, DELETE 처리함. 행 상태 구분 파라미터 형식 SP 원문 확인 필요 |
| 5 | 저장 키 | Grid PRE_KEY_VALUES 컬럼이 기존 키 전달에 쓰이는지 SP 원문 확인 필요 |
| 6 | 원문 이력 | dbo.SCM_ADM_DB_SCRIPT_BACKUP 에 SCP0127 값 행 56건 있음. 최신 원문 선택 기준 확인 필요 |
| 7 | 메타 | SCM_MST_SHEET_COLUMNS 17행, TB_FX_SearchCondition 6행, TB_FX_GroupMenuAuth 3행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 이관 대상임 |

- 난이도 근거: 호출 SP 3개, 참조 테이블 8개, MSSQL 전용 함수 STRING_SPLIT 2개 SP, 외부 함수 2개, EXEC 체인 1개
- SP 본문 줄수, 동적 SQL, 임시 테이블 사용 여부 미추출. 확인 필요

=== FILE: tobe_design.md ===
# SCP0127 TO-BE 설계 기초

## 1. 조회조건

| 순번 | 라벨 원문 | AS-IS 컨트롤 | 입력 형태 | 필수 | 비고 |
|---:|---|---|---|---|---|
| 1 | Division* | cboDivision | 단일 선택 | Y | 변경 시 ClbDivision_SelectedIndexChanged |
| 2 | SCM Site | clbSite | 다중 선택 | 확인 필요 | RefreshSiteByDivision:264 |
| 3 | Plan Group | clbPlanGroup | 다중 선택 | 확인 필요 | RefreshPlanGroupByDivision:257 |
| 4 | Stage | cboStage | 단일 선택 | 확인 필요 | RefreshStageByDivision:280 |
| 5 | Model | txtItemId, btnItemId | 다중 행 입력, 팝업 | 확인 필요 | btnItemId_Click:1092 결과를 txtItemId 에 넣음 |
| 6 | Type | cboType | 단일 선택 | 확인 필요 | 데이터 출처 확인 필요 |
| 7 | Valid | cboValid | 단일 선택 | 확인 필요 | YesOrNo 바인딩 대상 확인 필요 |
| 8 | Period* | dCalendar | 기간 | Y | 시작, 종료 파라미터명 확인 필요 |

- 순번은 컨트롤 목록 순서임. 화면 배치 순서는 TB_FX_SearchCondition 6행과 Designer Location 확인 필요
- TB_FX_SearchCondition 6행과 조회조건 컨트롤 8개 차이 확인 필요

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 진입 | 호출 SP | TO-BE API 후보 |
|---|---|---|---|
| 화면 열기 | Form_Load > InitControls | biz:CommonData.YesOrNo | 공통코드 YesOrNo 조회 |
| 조회 | FindButton > FindData_Main | SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY | 메인 조회 API |
| 저장 | SaveButton > SaveData | SCP0127_GET_SEARCH_INFO, SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY | 저장 전 검증 조회 API, 저장 API |
| 저장 후 | SaveData > FindData_Main | SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY | 메인 조회 API 재호출 |
| Division 변경 | ClbDivision_SelectedIndexChanged | 미추출 | SCM Site, Plan Group, Stage 목록 갱신 API 확인 필요 |
| Model 팝업 | btnItemId_Click | 미추출 | Model 선택 팝업 API 확인 필요 |
| 붙여넣기 | SpdMain_ClipboardPasted | 없음 | FE 에서 Plan Group NAME → CODE 변환 |
| 행 추가 | Insert_Row | 없음 | FE 행 추가. 진입 버튼 확인 필요 |
| 수정 | EditButton | 없음 | 동작 확인 필요 |
| 셀 클릭, 더블클릭, 스크롤 | spdMain_CellClick, SpdMain_CellDoubleClick, SpdMain_TopChange | 미추출 | 본문 확인 필요 |

- API URL, BE 메서드명은 NSCM 명명 규약 적용 시 확정함

## 3. division별 Grid 변형

- 시트 PRECEDE / SAFETY STOCK DAY 1개
- 14개 division 표시 컬럼 16개 동일, 숨김 1개(OPMZ_PLAN_GR_NAME)
- division 분기 코드 0건. TO-BE 에서 division별 컬럼 분기 불필요함

## 4. 권한 관련 사실

| 메타 테이블 | 행 수 |
|---|---:|
| TB_FX_GroupMenuAuth | 3 |
| TB_FX_MenuItemInfo | 1 |
| TB_FX_ProgramInfo | 1 |

- 그룹별 C/R/U/D 값은 Fact Pack 에 없음. dbmeta_dbo_TB_FX_GroupMenuAuth.csv 확인 필요
- 화면 코드 버튼: FindButton, SaveButton, EditButton. 신규, 삭제 버튼 존재 여부 확인 필요
- 저장 SP 가 DELETE 를 처리함. 삭제 권한과 행 삭제 진입점 연결 확인 필요

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | 메뉴명. 폼 Text "Integration PSI" 와 화면명 PrecedeSafetyStockDay 불일치 |
| 2 | SaveData 안 SCP0127_GET_SEARCH_INFO 호출 목적과 순서 |
| 3 | SCM Site, Plan Group, Stage, Type 콤보 데이터 출처 |
| 4 | Model 팝업 화면ID와 반환값 |
| 5 | usrButton1 용도 |
| 6 | Grid 컬럼 표시 순서, 셀 편집 유형, 필수 입력 검증 위치 |
| 7 | PRE_KEY_VALUES 컬럼 표시 유지 여부 |
| 8 | SP 실행 결과 컬럼과 시트 컬럼 대조 미실행 |
| 9 | .sln 미등록 프로젝트의 운영 배포 여부 |

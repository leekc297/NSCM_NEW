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

=== FILE: analysis.md ===
# SCP0128 Safety Stock AS-IS 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0128 |
| 도메인 | SCP |
| 클래스 | SCP0128_SafetyStock |
| 폼 Text | "Integration PSI" (SCP0128_SafetyStock.Designer.cs:683) |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0128_SafetyStock\SCP0128_SafetyStock.csproj |
| 솔루션 등록 | .sln 미등록 전용 프로젝트임. current 로 취급함 |
| 메뉴, 프로그램 메타 | TB_FX_ProgramInfo 1행, TB_FX_MenuItemInfo 1행, TB_FX_GroupMenuAuth 3행 |
| Grid 메타 | SCM_MST_SHEET_COLUMNS 16행 |
| 스크립트 백업 메타 | SCM_ADM_DB_SCRIPT_BACKUP 40행 |

### 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0128_SafetyStock\SCP0128_SafetyStock.cs | 1136 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0128_SafetyStock\SCP0128_SafetyStock.Designer.cs | 746 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0128_SafetyStock\Properties\AssemblyInfo.cs | 37 |
| shared | 해당 파일 없음 | |
| legacy | 해당 파일 없음 | |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)

| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP |
|---|---|---:|---|---|---|
| event:this.Load | Form_Load → InitControls | 176 | `biz:CommonData.YesOrNo` | BIZ_MATCH | 없음 |
| button:FindButton | FindButton → FindData_Main | 432 | `SCP.SCP0128_GET_SAFETY_STOCK` | MATCH | SCP0128_GET_SAFETY_STOCK |
| button:SaveButton | SaveButton → SaveData → GetSearchInfo | 205 | `SCP.SCP0128_GET_SEARCH_INFO` | MATCH | SCP0128_GET_SEARCH_INFO |
| button:SaveButton | SaveButton → SaveData | 800 | `SCP.SCP0128_SAVE_SAFETY_STOCK` | MATCH | SCP0128_SAVE_SAFETY_STOCK |
| button:SaveButton | SaveButton → SaveData → FindData_Main | 432 | `SCP.SCP0128_GET_SAFETY_STOCK` | MATCH | SCP0128_GET_SAFETY_STOCK |

- SaveData 안의 3개 호출(GetSearchInfo, SCP0128_SAVE_SAFETY_STOCK, FindData_Main) 실행 순서는 Fact Pack 에 없음. 확인 필요
- `biz:CommonData.YesOrNo` 배선: UsrComboBox.DataBind[case Type.YesOrNo] → Data.Common → Data.CallBizData

## 3. 엔드포인트 전체 표

| 엔드포인트 | 상태 | 호출 수 | 호출 위치 | SP | 참조 객체 (EXEC 전이 포함) |
|---|---|---:|---|---|---|
| `biz:CommonData.YesOrNo` | BIZ_MATCH | 1 | InitControls:176 | 없음 | 미추출 |
| `SCP.SCP0128_GET_SEARCH_INFO` | MATCH | 1 | GetSearchInfo:205 | SCP0128_GET_SEARCH_INFO | SELECT SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCP_OPMZ_VIRTUAL_BOM, REF STRING_SPLIT |
| `SCP.SCP0128_GET_SAFETY_STOCK` | MATCH | 1 | FindData_Main:432 | SCP0128_GET_SAFETY_STOCK | SELECT SCP_OPMZ_SAFETY_STOCK, SCP_OPMZ_PLAN_GR_M, REF STRING_SPLIT |
| `SCP.SCP0128_SAVE_SAFETY_STOCK` | MATCH | 1 | SaveData:800 | SCP0128_SAVE_SAFETY_STOCK | SELECT, INSERT, UPDATE, DELETE SCP_OPMZ_SAFETY_STOCK, INSERT SCM_SYS_LOG_BATCH, EXEC PR_SCM_SYS_LOG_BATCH, REF SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

- 주석 처리된 호출 0건
- FoxQuery 미등록(MISSING) 호출 0건

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 등록 위치 | 추출된 동작 |
|---|---|---|---|---|
| this | Load | `Form_Load` | .ctor:133 | InitControls 호출, InitControls:176 에서 YesOrNo 콤보 바인딩함 |
| this.spdMain | TopChange | `SpdMain_TopChange` | InitEvent:317 | 확인 필요 |
| this.spdMain | CellClick | `spdMain_CellClick` | InitEvent:318 | 확인 필요 |
| this.spdMain | CellDoubleClick | `SpdMain_CellDoubleClick` | InitEvent:319 | 확인 필요 |
| this.spdMain | ClipboardPasted | `SpdMain_ClipboardPasted` | InitEvent:320 | 붙여넣은 셀 Text 를 dtPlanGroup NAME 과 비교해 CODE 로 바꿈 (줄 1123) |
| this.btnItemId | Click | `btnItemId_Click` | InitEvent:321 | txtItemId.Text = itemId 설정함 (줄 1107). itemId 원천 확인 필요 |
| cboDivision | SelectedIndexChanged | `ClbDivision_SelectedIndexChanged` | InitEvent:324 | 확인 필요 |

Division 관련 메서드 3개가 있음. 이벤트 핸들러와 연결 여부는 Fact Pack 에 없음.

| 메서드 | 줄 | 사실 |
|---|---:|---|
| RefreshPlanGroupByDivision | 255 | CString.GetCheckedListValue 호출 (CODE) |
| RefreshSiteByDivision | 262 | CString.GetCheckedListValue 호출 (CODE) |
| RefreshStageByDivision | 278 | CString.GetCheckedListValue 호출 (CODE) |

## 5. Grid 구성 방식

구성 방식: `META(프레임워크) (+코드 표시/라벨 변경)`

| 단계 | 메서드:줄 | 내용 |
|---|---|---|
| 시트 생성 | CreateSpread:286 | AddSheet(spdMain, SpdSheet.shtMain = "SAFETY STOCK", 1, 1, 35) |
| 시트 정보 | CreateSpread:287 | GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) |
| 시트 전환 | CreateSpread:288 | ChangeSheet |
| 시트 초기화 | InitSpread:299 | InitSheet("SAFETY STOCK") |
| 메타 컬럼 생성 | InitSpread:311 | SetSheetHeaderColumnSCP(siMain, 1, false, "") |
| 조회 전 시트 전환 | FindData_Main:402 | ChangeSheet("SAFETY STOCK") |
| 편집 | EditButton:368 | if(spdMain != null) 조건에서 GetSheetInfo 호출 |
| 헤더 스타일 | Designer InitializeComponent:102~105 | HorizontalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced", VerticalAlignment General |

- SetSheetHeaderColumnSCP 가 읽는 메타 컬럼: ATTRIBUTE1~5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG
- 메타 시트명 "Safety Stock", 코드 시트명 "SAFETY STOCK". 연결 규칙은 META+코드연결로 판정됨
- 코드에서 컬럼 추가, 숨김, 라벨 변경 0건. Designer 헤더 스타일 4건만 있음
- AddSheet 인자 1, 1, 35 의 의미 확인 필요

### Division별 차이

| 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Safety Stock | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 |

- 14개 division 표시 컬럼 16개로 같음. 필수 0, 기본 16, 선택 0
- 분기 조건 판단불가 0건

## 6. 확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | 폼 Text "Integration PSI" 와 화면명 Safety Stock 불일치. 메뉴명은 TB_FX_MenuItemInfo 1행 원문 확인 필요 | Designer.cs:683 |
| 2 | SaveButton:379 의 SaveData 가 PersonalSettingPopup.SaveData 로 매칭됨. 화면 SaveData(줄 738, 800)와 같은 메서드인지 확인 필요 | 4-2 메타 소비 메서드 |
| 3 | SaveData 안에서 GetSearchInfo(SCP0128_GET_SEARCH_INFO) 호출 목적, 호출 순서 | flow.csv |
| 4 | YesOrNo 바인딩 대상 콤보(cboValid, cboStage, cboType 중) | InitControls:176 |
| 5 | clbSite, clbPlanGroup, cboStage, cboType 데이터 원천 SP | endpoints.csv 에 없음 |
| 6 | ClbDivision_SelectedIndexChanged 와 RefreshPlanGroupByDivision, RefreshSiteByDivision, RefreshStageByDivision 연결 | 줄 255, 262, 278 |
| 7 | Insert_Row(줄 511) 진입 버튼 | meta 4-2 |
| 8 | SpdMain_TopChange, spdMain_CellClick, SpdMain_CellDoubleClick 동작 | events.csv |
| 9 | usrButton1 parent 없음. 화면 배치 여부 | controls.csv:57 |
| 10 | Grid 컬럼 표시 순서, PRE_KEY_VALUES 컬럼 실제 표시 여부 | grid_effective.csv |
| 11 | TB_FX_GroupMenuAuth 3행 권한 값 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |

=== FILE: source_links.md ===
# SCP0128 소스 링크

경로 기준: AS-IS 소스 루트. 파일 약어 `CS` = 06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs, `DS` = 같은 폴더 SCP0128_SafetyStock.Designer.cs

## 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:176](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L176) | InitControls | 176 | UsrComboBox.DataBind(Type.YesOrNo) → `biz:CommonData.YesOrNo` |
| [CS:205](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L205) | GetSearchInfo | 205 | `SCP.SCP0128_GET_SEARCH_INFO` |
| [CS:432](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L432) | FindData_Main | 432 | `SCP.SCP0128_GET_SAFETY_STOCK` |
| [CS:800](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L800) | SaveData | 800 | `SCP.SCP0128_SAVE_SAFETY_STOCK` |

## 이벤트 등록

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:133](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L133) | .ctor | 133 | this.Load += Form_Load |
| [CS:317](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L317) | InitEvent | 317 | spdMain.TopChange += SpdMain_TopChange |
| [CS:318](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L318) | InitEvent | 318 | spdMain.CellClick += spdMain_CellClick |
| [CS:319](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L319) | InitEvent | 319 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [CS:320](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L320) | InitEvent | 320 | spdMain.ClipboardPasted += SpdMain_ClipboardPasted |
| [CS:321](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L321) | InitEvent | 321 | btnItemId.Click += btnItemId_Click |
| [CS:324](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L324) | InitEvent | 324 | cboDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |

## Grid 구성

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:286](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L286) | CreateSpread | 286 | AddSheet(spdMain, SpdSheet.shtMain, SpdSheet.shtMain, 1, 1, 35) |
| [CS:287](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L287) | CreateSpread | 287 | GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) |
| [CS:288](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L288) | CreateSpread | 288 | ChangeSheet |
| [CS:299](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L299) | InitSpread | 299 | InitSheet(SpdSheet.shtMain) |
| [CS:311](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L311) | InitSpread | 311 | SetSheetHeaderColumnSCP(siMain, 1, false, "") |
| [CS:368](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L368) | EditButton | 368 | if(spdMain != null) GetSheetInfo |
| [CS:402](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L402) | FindData_Main | 402 | ChangeSheet(SpdSheet.shtMain) |
| [DS:102](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.Designer.cs#L102) | InitializeComponent | 102 | HorizontalAlignment = General |
| [DS:103](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.Designer.cs#L103) | InitializeComponent | 103 | NoteIndicatorColor = Red |
| [DS:104](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.Designer.cs#L104) | InitializeComponent | 104 | Parent = "ColumnHeaderDefaultEnhanced" |
| [DS:105](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.Designer.cs#L105) | InitializeComponent | 105 | VerticalAlignment = General |

## 조회조건 값, 메타 사용

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:255](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L255) | RefreshPlanGroupByDivision | 255 | GetCheckedListValue (CODE) |
| [CS:262](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L262) | RefreshSiteByDivision | 262 | GetCheckedListValue (CODE) |
| [CS:278](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L278) | RefreshStageByDivision | 278 | GetCheckedListValue (CODE) |
| [CS:379](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L379) | SaveButton | 379 | SaveData 호출. PersonalSettingPopup.SaveData 로 매칭됨, 확인 필요 |
| [CS:404](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L404) | FindData_Main | 404 | GetCheckedListValue (CODE) |
| [CS:405](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L405) | FindData_Main | 405 | GetCheckedListValue (CODE) |
| [CS:411](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L411) | FindData_Main | 411 | GetCheckedListValue (CODE) |
| [CS:511](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L511) | Insert_Row | 511 | GetCheckedListValue (CODE) |
| [CS:738](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L738) | SaveData | 738 | GetCheckedListValue (CODE) |
| [CS:1107](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L1107) | btnItemId_Click | 1107 | txtItemId.Text = itemId |
| [CS:1123](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.cs#L1123) | SpdMain_ClipboardPasted | 1123 | dtPlanGroup NAME 일치 행의 CODE 조회 |

## 화면 배치 (Designer)

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [DS:131](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.Designer.cs#L131) | InitializeComponent | 131 | spdMain Dock Fill |
| [DS:136](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.Designer.cs#L136) | InitializeComponent | 136 | spdMain Size 1415, 574 |
| [DS:524](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.Designer.cs#L524) | InitializeComponent | 524 | pnlCondition Dock Top |
| [DS:527](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.Designer.cs#L527) | InitializeComponent | 527 | pnlCondition Size 1415, 75 |
| [DS:529](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.Designer.cs#L529) | InitializeComponent | 529 | pnlCondition UsrPanelType HidePanel |
| [DS:683](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0128_SafetyStock/SCP0128_SafetyStock.Designer.cs#L683) | InitializeComponent | 683 | this.Text "Integration PSI" |

=== FILE: web_components.md ===
# SCP0128 화면 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 (LayoutControlItem.Text) | 라벨 항목 | 크기 | TO-BE 후보 |
|---|---|---|---|---|---|
| cboDivision | UsrCombo | "Division*" | lblCombo1 | 182x20 | Wijmo ComboBox |
| clbPlanGroup | UsrCheckedList | "Plan Group" | lblPlanGroup | 181x21 | Wijmo MultiSelect |
| clbSite | UsrCheckedList | "SCM Site" | lblSite | 184x21 | Wijmo MultiSelect |
| txtItemId | UsrMultiLineEditor | "Model" | lblItemId | 184x21 | 여러 줄 입력 텍스트 박스 |
| btnItemId | UsrButton | "layoutControlItem1" | lblItemIdButton | 35x24 | 버튼, Model 입력 팝업 |
| cboStage | UsrComboBox | "Stage" | lblStage | 146x20 | Wijmo ComboBox |
| cboType | UsrComboBox | "Type" | lblType | 208x20 | Wijmo ComboBox |
| cboValid | UsrComboBox | "Valid" | lblValid | 86x20 | Wijmo ComboBox |
| dCalendar | UsrDateRangePicker3 | "Period*" | lblPeriod | 210x22 | Wijmo InputDate 2개(From, To) 또는 InputDateRange |
| usrButton1 | UsrButton | 없음 | 없음 | 75x23 | parent 없음. 배치 여부 확인 필요 |
| spdMain | FpSpread | 없음 | 없음 | 1415x574 | Wijmo FlexGrid |
| pnlCondition | UsrConditionPanel | 없음 | 없음 | 1415x75 | 조회조건 패널, HidePanel 타입 |

- lblItemIdButton Text "layoutControlItem1" 은 화면 표시 여부 확인 필요
- 프로젝트 공용 컴포넌트 이름(조회조건 패널, 멀티 콤보)은 reference 화면 DMF0004~0006 기준으로 확인 필요

## 2. 화면 배치

| 영역 | 컨트롤 | Dock | 크기 | 비율 |
|---|---|---|---|---:|
| 상 | pnlCondition → usrLayoutControl2 | Top | 1415x75 | 11.6% |
| 하 | spdMain | Fill | 1415x574 | 88.4% |

- SplitContainer 없음. 비율은 높이 75 + 574 = 649 기준임
- layoutControlGroup2 1415x78. LayoutControlItem 높이 27~31, emptySpaceItem 높이 58 이라 조회조건 2줄 배치임
- 항목별 줄, 열 위치(Location) 미추출. 배치 순서 확인 필요

## 3. 시트별 Grid 컬럼

### Safety Stock

- 연결 규칙: META+코드연결 (메타 시트명 "Safety Stock", 코드 시트명 "SAFETY STOCK")
- 구성: SCM_MST_SHEET_COLUMNS 16행 + Designer 헤더 스타일 4건
- 코드 하드코딩 컬럼 0건, 코드 숨김 0건, 코드 라벨 변경 0건

| 번호 | COLUMN_NAME | 라벨 원문 | 출처 | 표시 |
|---:|---|---|---|---|
| 1 | DIVISION_ID | Division* | META | 기본 |
| 2 | OPMZ_PLAN_GR_ID | Plan Group* | META | 기본 |
| 3 | SCM_SITE_ID | SCM site* | META | 기본 |
| 4 | STAGE | Stage* | META | 기본 |
| 5 | ITEM_ID | Model* | META | 기본 |
| 6 | VALUE_TYPE | Type* | META | 기본 |
| 7 | APL_QTY | Qty* | META | 기본 |
| 8 | FROM_YYYYMMDD | Valid From* | META | 기본 |
| 9 | TO_YYYYMMDD | Valid To* | META | 기본 |
| 10 | VALID_YN | Valid | META | 기본 |
| 11 | VALUE_DESCRIPTION | Description | META | 기본 |
| 12 | CREATED_BY | Create By | META | 기본 |
| 13 | CREATION_DATE | Creation Date | META | 기본 |
| 14 | LAST_UPDATED_BY | Last Update By | META | 기본 |
| 15 | LAST_UPDATE_DATE | Last Update Date | META | 기본 |
| 16 | PRE_KEY_VALUES | PRE_KEY_VALUES | META | 기본 |

- 번호는 grid_effective.csv 행 순서와 다름. 표시 순서, 폭, 정렬, 콤보 유형은 SCM_MST_SHEET_COLUMNS 원문 확인 필요
- OPMZ_PLAN_GR_ID 셀 붙여넣기 때 Plan Group NAME → CODE 변환함 (SpdMain_ClipboardPasted:1123)
- Designer 헤더 스타일: HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced"

### Division별 표시 차이

| 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Safety Stock | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 |

14개 division 16컬럼으로 차이 없음.

## 4. 시트 연결 규칙

| 시트 | 생성 | 메타 컬럼 생성 | 조회 시 전환 |
|---|---|---|---|
| Safety Stock | CreateSpread:286 AddSheet | InitSpread:311 SetSheetHeaderColumnSCP | FindData_Main:402 ChangeSheet |

시트 1개. 마스터, 디테일 연결 없음.

=== FILE: oracle_migration.md ===
# SCP0128 Oracle 전환 분석

## 1. 호출 SP 인벤토리

| SP | 호출 엔드포인트 | 호출 위치 | 참조 테이블 | EXEC 체인 | 외부 함수, 키워드 |
|---|---|---|---|---|---|
| SCP0128_GET_SEARCH_INFO | SCP.SCP0128_GET_SEARCH_INFO | GetSearchInfo:205 | SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCP_OPMZ_VIRTUAL_BOM (SELECT) | 없음 | STRING_SPLIT |
| SCP0128_GET_SAFETY_STOCK | SCP.SCP0128_GET_SAFETY_STOCK | FindData_Main:432 | SCP_OPMZ_SAFETY_STOCK, SCP_OPMZ_PLAN_GR_M (SELECT) | 없음 | STRING_SPLIT |
| SCP0128_SAVE_SAFETY_STOCK | SCP.SCP0128_SAVE_SAFETY_STOCK | SaveData:800 | SCP_OPMZ_SAFETY_STOCK (SELECT, INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH (INSERT) | PR_SCM_SYS_LOG_BATCH | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

## 2. 공통코드 분기

| 호출 | 경로 | code | 테이블 |
|---|---|---|---|
| biz:CommonData.YesOrNo | UsrComboBox.DataBind → Data.Common → Data.CallBizData | Type.YesOrNo | 미추출. 확인 필요 |

## 3. FoxQuery 미등록, 직접호출 SP

- FoxQuery 미등록 0건. SP 3개 MATCH
- 화면 코드 안 직접 SQL 0건
- 주석 처리된 호출 0건

## 4. Oracle 전환 확인 포인트

| 번호 | SP / 대상 | 사실 | 확인 포인트 |
|---:|---|---|---|
| 1 | SCP0128_GET_SEARCH_INFO, SCP0128_GET_SAFETY_STOCK | STRING_SPLIT 참조 | MSSQL 금지 키워드임. Oracle 분할 함수 또는 컬렉션으로 바꿔야 함. 분할 대상 파라미터는 SP 원문 확인 필요 |
| 2 | SCP0128_SAVE_SAFETY_STOCK | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조 | Oracle 쪽 같은 이름 함수 존재 여부 확인 필요 |
| 3 | SCP0128_SAVE_SAFETY_STOCK | 한 SP 안에서 SCP_OPMZ_SAFETY_STOCK INSERT, UPDATE, DELETE | 행 상태(I/U/D) 전달 방식, 키 변경 처리 확인 필요. Grid 에 PRE_KEY_VALUES 컬럼 있음 |
| 4 | SCP0128_SAVE_SAFETY_STOCK | EXEC PR_SCM_SYS_LOG_BATCH, INSERT SCM_SYS_LOG_BATCH | Oracle PR_SCM_SYS_LOG_BATCH 파라미터 순서 대조 필요 |
| 5 | SCP0128_GET_SEARCH_INFO | 저장 경로(SaveData)에서 호출. SCM_MST_SITE_ITEM, SCM_MST_ITEM_SN, SCP_OPMZ_VIRTUAL_BOM 참조 | 저장 전 검증용인지 SP 원문 확인 필요 |
| 6 | SCP0128_GET_SEARCH_INFO | SCM_ADM_LOOKUP_MASTER_DETAIL 참조 | LOOKUP 코드 값은 SP 원문 확인 필요 |
| 7 | 3개 SP 공통 | Fact Pack 에 SP 본문, 파라미터 목록 없음 | MSSQL 키워드(DATEADD, CHARINDEX, GETDATE, ISNULL, IIF, N', NOLOCK) 잔존 여부는 원문 확인 필요 |

## 5. 난이도 근거

| SP | 근거 |
|---|---|
| SCP0128_GET_SEARCH_INFO | SELECT 6개 테이블, STRING_SPLIT 1종 |
| SCP0128_GET_SAFETY_STOCK | SELECT 2개 테이블, STRING_SPLIT 1종 |
| SCP0128_SAVE_SAFETY_STOCK | 1개 테이블 I/U/D, 로그 SP EXEC 1건, 배열 분할 함수 2종 |

SP 본문 줄수, 동적 SQL 여부 미추출. 등급은 원문 확인 뒤 정함.

=== FILE: tobe_design.md ===
# SCP0128 TO-BE 설계 입력

## 1. 조회조건

| 순번 | 라벨 원문 | AS-IS 컨트롤 | 유형 | 필수 표시 | 값 전달 |
|---:|---|---|---|---|---|
| 1 | Division* | cboDivision | 단일 콤보 | 라벨에 * 있음 | 확인 필요 |
| 2 | Plan Group | clbPlanGroup | 다중 선택 | 없음 | GetCheckedListValue CODE |
| 3 | SCM Site | clbSite | 다중 선택 | 없음 | GetCheckedListValue CODE |
| 4 | Stage | cboStage | 단일 콤보 | 없음 | 확인 필요 |
| 5 | Model | txtItemId + btnItemId | 여러 줄 입력 + 버튼 | 없음 | txtItemId.Text |
| 6 | Type | cboType | 단일 콤보 | 없음 | 확인 필요 |
| 7 | Valid | cboValid | 단일 콤보 | 없음 | 확인 필요 |
| 8 | Period* | dCalendar | 기간 | 라벨에 * 있음 | 확인 필요 |

- 순번은 controls.csv 기준이 아님. 화면 배치 순서 확인 필요
- FindData_Main:404, 405, 411 에서 GetCheckedListValue 3회 호출함. 대상 컨트롤 확인 필요
- 콤보 데이터 원천: YesOrNo 1건만 추출됨(InitControls:176). 나머지 확인 필요

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | 엔드포인트 | TO-BE API 후보 |
|---|---|---|---|
| 화면 로드 | Form_Load → InitControls:176 | biz:CommonData.YesOrNo | 공통코드 조회 API |
| 조회 | FindButton → FindData_Main:432 | SCP.SCP0128_GET_SAFETY_STOCK | 조회 API 1개, SP SCP0128_GET_SAFETY_STOCK |
| 저장 | SaveButton → SaveData | SCP.SCP0128_GET_SEARCH_INFO (205), SCP.SCP0128_SAVE_SAFETY_STOCK (800), SCP.SCP0128_GET_SAFETY_STOCK (432) | 저장 API 1개, SP SCP0128_SAVE_SAFETY_STOCK. GET_SEARCH_INFO 위치는 확인 필요 |
| 행 추가 | Insert_Row:511 | 없음 | 클라이언트 행 추가. 진입 버튼 확인 필요 |
| 편집 | EditButton:368 | 없음 | 확인 필요 |
| Division 변경 | ClbDivision_SelectedIndexChanged | 없음 | 연쇄 조건 갱신. RefreshPlanGroupByDivision:255, RefreshSiteByDivision:262, RefreshStageByDivision:278 연결 확인 필요 |
| Model 버튼 | btnItemId_Click:1107 | 없음 | 입력 팝업 → txtItemId 반영 |
| Grid 붙여넣기 | SpdMain_ClipboardPasted:1123 | 없음 | Plan Group NAME → CODE 변환 |
| Grid 셀 클릭, 더블클릭, 스크롤 | spdMain_CellClick, SpdMain_CellDoubleClick, SpdMain_TopChange | 없음 | 동작 확인 필요 |

## 3. Division별 Grid 변형 요약

| 시트 | 변형 |
|---|---|
| Safety Stock | 14개 division 16컬럼 같음. 코드 분기 0건 |

## 4. 권한(C/R/U/D)

| 항목 | 사실 |
|---|---|
| TB_FX_GroupMenuAuth | 3행. 그룹, 권한 값 미추출 |
| TB_FX_MenuItemInfo | 1행 |
| TB_FX_ProgramInfo | 1행 |
| 화면 버튼 | FindButton(R), SaveButton(C/U/D, SP 한 개에서 I/U/D 처리), EditButton, Insert_Row |
| 화면 코드 권한 분기 | 미추출 |

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | 폼 Text "Integration PSI" 와 메뉴명 대조 |
| 2 | SaveButton:379 SaveData 매칭(PersonalSettingPopup.SaveData) 재확인 |
| 3 | 저장 흐름 안 GET_SEARCH_INFO, SAVE, 재조회 순서 |
| 4 | Plan Group, SCM Site, Stage, Type 데이터 원천 |
| 5 | Division 변경 연쇄 갱신 범위 |
| 6 | Period, Valid, Type, Stage 의 SP 파라미터 매핑 |
| 7 | usrButton1 사용 여부 |
| 8 | Grid 컬럼 순서, PRE_KEY_VALUES 표시 여부 |
| 9 | TB_FX_GroupMenuAuth 3행 권한 값 |
| 10 | 3개 SP 본문의 STRING_SPLIT 외 MSSQL 키워드 잔존 여부 |

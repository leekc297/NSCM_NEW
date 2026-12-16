=== FILE: analysis.md ===
# SCP0129 Demand Exception AS-IS 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0129 |
| 도메인 | SCP |
| 클래스 | SCP0129_DemandException |
| 폼 Text | "Integration PSI" (Designer.cs:671) |
| 시트 | Demand Exception (메타 SHEET_NAME), 코드상 이름 DEMAND EXCEPTION (SpdSheet.shtMain) |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0129_DemandException\SCP0129_DemandException.csproj |
| .sln 등록 | 미등록 (sln_registered=N), current 로 취급함 |
| 메뉴 메타 | TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행, TB_FX_GroupMenuAuth 3행, TB_FX_SearchCondition 5행 |
| 주석 처리된 호출 | 0건 |

### 1-1. 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0129_DemandException\SCP0129_DemandException.cs | 1090 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0129_DemandException\SCP0129_DemandException.Designer.cs | 733 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0129_DemandException\Properties\AssemblyInfo.cs | 37 |
| shared | Fact Pack 표에 없음 | |
| legacy | Fact Pack 표에 없음 (files.csv 미첨부, 확인 필요) | |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)

| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP |
|---|---|---:|---|---|---|
| event:this.Load | Form_Load > InitControls | 174 | `biz:CommonData.YesOrNo` | BIZ_MATCH | 없음 (UsrComboBox.DataBind > Data.Common > Data.CallBizData) |
| button:FindButton | FindButton > FindData_Main | 440 | `SCP.SCP0129_GET_DEMAND_EXCEPTION` | MATCH | SCP0129_GET_DEMAND_EXCEPTION |
| button:SaveButton | SaveButton > SaveData | 759 | `SCP.SCP0129_SAVE_DEMAND_EXCEPTION` | MATCH | SCP0129_SAVE_DEMAND_EXCEPTION |
| button:SaveButton | SaveButton > SaveData > GetSearchInfo | 206 | `SCP.SCP0128_GET_SEARCH_INFO` | MATCH | SCP0128_GET_SEARCH_INFO |
| button:SaveButton | SaveButton > SaveData > FindData_Main | 440 | `SCP.SCP0129_GET_DEMAND_EXCEPTION` | MATCH | SCP0129_GET_DEMAND_EXCEPTION |

- 저장 경로에서 SaveData 가 GetSearchInfo 와 FindData_Main 을 호출함. 저장 뒤 재조회 경로임.
- GetSearchInfo 는 화면ID SCP0128 의 SP SCP0128_GET_SEARCH_INFO 를 호출함.
- Form_Load, Division 변경 경로에서 GetSearchInfo 를 부르는지는 flow.csv 에 없음. 확인 필요.

## 3. 엔드포인트 전체

| 엔드포인트 | 상태 | 호출 수 | 호출 위치 | SP | 참조 테이블, 객체 |
|---|---|---:|---|---|---|
| `biz:CommonData.YesOrNo` | BIZ_MATCH | 1 | InitControls:174 | 없음 | 없음 |
| `SCP.SCP0128_GET_SEARCH_INFO` | MATCH | 1 | GetSearchInfo:206 | SCP0128_GET_SEARCH_INFO | SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCP_OPMZ_VIRTUAL_BOM (SELECT), STRING_SPLIT (REF) |
| `SCP.SCP0129_GET_DEMAND_EXCEPTION` | MATCH | 1 | FindData_Main:440 | SCP0129_GET_DEMAND_EXCEPTION | SCP_OPMZ_DEMAND_EXCEPTION (SELECT), STRING_SPLIT (REF) |
| `SCP.SCP0129_SAVE_DEMAND_EXCEPTION` | MATCH | 1 | SaveData:759 | SCP0129_SAVE_DEMAND_EXCEPTION | SCP_OPMZ_DEMAND_EXCEPTION (SELECT, INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH (INSERT), EXEC PR_SCM_SYS_LOG_BATCH, REF SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 배선 위치 | 확인된 처리 |
|---|---|---|---|---|
| this | Load | `Form_Load` | .ctor:134 | InitControls 호출, cboValid YesOrNo 바인딩 (InitControls:174) |
| this.spdMain | TopChange | `SpdMain_TopChange` | InitEvent:327 | 처리 내용 확인 필요 |
| this.spdMain | CellClick | `spdMain_CellClick` | InitEvent:328 | 처리 내용 확인 필요 |
| this.spdMain | CellDoubleClick | `SpdMain_CellDoubleClick` | InitEvent:329 | 처리 내용 확인 필요 |
| this.spdMain | ClipboardPasted | `SpdMain_ClipboardPasted` | InitEvent:330 | 붙여넣은 셀 Text 를 dtPlanGroup 의 NAME 과 비교해 CODE 로 바꿈 (:1077) |
| this.btnItemId | Click | `btnItemId_Click` | InitEvent:331 | txtItemId.Text = itemId (:1061). 호출 팝업 확인 필요 |
| cboDivision | SelectedIndexChanged | `ClbDivision_SelectedIndexChanged` | InitEvent:334 | 처리 내용 확인 필요 |

- cboDivision 컨트롤 유형은 UsrCombo 이고 핸들러 이름 접두어는 Clb 임.
- Division 별 갱신 메서드 RefreshPlanGroupByDivision:256, RefreshSiteByDivision:263, RefreshStageByDivision:279 가 있음. ClbDivision_SelectedIndexChanged 에서 호출하는지 확인 필요.

## 5. Grid 구성 방식

구성 방식: `META(프레임워크) (+코드 표시/라벨 변경)`

| 순서 | 메서드:줄 | 처리 |
|---|---|---|
| 1 | CreateSpread:296 | AddSheet(spdMain, SpdSheet.shtMain, SpdSheet.shtMain, 1, 1, 35). 시트 이름 DEMAND EXCEPTION |
| 2 | CreateSpread:297 | GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) |
| 3 | CreateSpread:298 | ChangeSheet |
| 4 | InitSpread:309 | InitSheet(SpdSheet.shtMain) |
| 5 | InitSpread:321 | SpreadInfo.SetSheetHeaderColumnSCP(siMain, 1, false, "") 로 SCM_MST_SHEET_COLUMNS 메타 컬럼 생성 |
| 6 | FindData_Main:413 | ChangeSheet(SpdSheet.shtMain) 뒤 조회 |
| 7 | EditButton:379 | if(spdMain != null) 조건에서 GetSheetInfo 호출 |

- 코드 표시 변경은 Designer.cs:101~104 ColumnHeader 스타일 4건뿐임 (HorizontalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced, VerticalAlignment General). 컬럼 추가, 숨김 코드 없음.
- 메타 행 16건 중 표시 15건, 숨김 1건 (MODEL_TYPE_CD).

### 5-1. division별 차이

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Demand Exception | META+코드연결 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 |

- 14개 division 표시 컬럼 15개로 같음. division 분기 코드 없음 (판단불가 0건).

## 6. 확인 필요

| No | 항목 | 근거 |
|---:|---|---|
| 1 | 폼 Text "Integration PSI" 와 화면명 Demand Exception 불일치. TO-BE 화면 제목 기준 | Designer.cs:671 |
| 2 | SaveButton:390 의 SaveData 를 파서가 PersonalSettingPopup.SaveData 로 해석함. flow.csv 는 화면 자체 SaveData:759 로 연결함. 실제 호출 대상 확인 필요 | 4-2 표 |
| 3 | GetSearchInfo (SCP0128_GET_SEARCH_INFO) 가 Form_Load, Division 변경 때 호출되는지 | flow.csv 에 SaveData 경로만 있음 |
| 4 | dtPlanGroup, Site, Stage 목록 데이터 출처 | RefreshPlanGroupByDivision:256, RefreshSiteByDivision:263, RefreshStageByDivision:279 |
| 5 | btnItemId_Click 이 띄우는 Model 선택 팝업 이름 | :1061 |
| 6 | Insert_Row:518 을 부르는 버튼 | 진입점 미추출 |
| 7 | usrButton1 (75x23) 부모 없음. 화면 표시 여부 | controls.csv:56 |
| 8 | PRE_KEY_VALUES 컬럼이 메타상 표시(기본)임. 실제 화면 표시 여부 | grid_effective.csv |
| 9 | SpdMain_TopChange, spdMain_CellClick, SpdMain_CellDoubleClick, ClbDivision_SelectedIndexChanged 처리 내용 | Fact Pack 에 본문 없음 |
| 10 | SP 파라미터 목록 3건 | Fact Pack 에 없음 |

=== FILE: source_links.md ===
# SCP0129 소스 링크

기준 폴더: AS-IS GSCM 소스 루트. 경로는 06.UIL 부터 적음.

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0129_DemandException.cs:174](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L174) | InitControls | 174 | UsrComboBox.DataBind(Type.YesOrNo) → biz:CommonData.YesOrNo |
| [SCP0129_DemandException.cs:206](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L206) | GetSearchInfo | 206 | SCP.SCP0128_GET_SEARCH_INFO |
| [SCP0129_DemandException.cs:440](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L440) | FindData_Main | 440 | SCP.SCP0129_GET_DEMAND_EXCEPTION |
| [SCP0129_DemandException.cs:759](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L759) | SaveData | 759 | SCP.SCP0129_SAVE_DEMAND_EXCEPTION |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0129_DemandException.cs:134](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L134) | .ctor | 134 | this.Load += Form_Load |
| [SCP0129_DemandException.cs:327](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L327) | InitEvent | 327 | spdMain.TopChange += SpdMain_TopChange |
| [SCP0129_DemandException.cs:328](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L328) | InitEvent | 328 | spdMain.CellClick += spdMain_CellClick |
| [SCP0129_DemandException.cs:329](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L329) | InitEvent | 329 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [SCP0129_DemandException.cs:330](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L330) | InitEvent | 330 | spdMain.ClipboardPasted += SpdMain_ClipboardPasted |
| [SCP0129_DemandException.cs:331](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L331) | InitEvent | 331 | btnItemId.Click += btnItemId_Click |
| [SCP0129_DemandException.cs:334](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L334) | InitEvent | 334 | cboDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |

## 3. Grid 구성, 메타 소비

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0129_DemandException.cs:296](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L296) | CreateSpread | 296 | AddSheet(spdMain, SpdSheet.shtMain, SpdSheet.shtMain, 1, 1, 35) |
| [SCP0129_DemandException.cs:297](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L297) | CreateSpread | 297 | GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) |
| [SCP0129_DemandException.cs:298](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L298) | CreateSpread | 298 | ChangeSheet |
| [SCP0129_DemandException.cs:309](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L309) | InitSpread | 309 | InitSheet(SpdSheet.shtMain) |
| [SCP0129_DemandException.cs:321](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L321) | InitSpread | 321 | SetSheetHeaderColumnSCP(siMain, 1, false, "") |
| [SCP0129_DemandException.cs:379](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L379) | EditButton | 379 | if(spdMain != null) GetSheetInfo |
| [SCP0129_DemandException.cs:413](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L413) | FindData_Main | 413 | ChangeSheet(SpdSheet.shtMain) |
| [SCP0129_DemandException.Designer.cs:101](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.Designer.cs#L101) | InitializeComponent | 101~104 | ColumnHeader HorizontalAlignment, NoteIndicatorColor, Parent, VerticalAlignment |

## 4. 체크 목록 값 읽기 (GetCheckedListValue, CODE)

| 파일 | 메서드 | 줄 |
|---|---|---:|
| [SCP0129_DemandException.cs:256](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L256) | RefreshPlanGroupByDivision | 256 |
| [SCP0129_DemandException.cs:263](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L263) | RefreshSiteByDivision | 263 |
| [SCP0129_DemandException.cs:279](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L279) | RefreshStageByDivision | 279 |
| [SCP0129_DemandException.cs:415](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L415) | FindData_Main | 415, 417, 424 |
| [SCP0129_DemandException.cs:518](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L518) | Insert_Row | 518 |
| [SCP0129_DemandException.cs:702](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L702) | SaveData | 702 |

## 5. 기타 처리

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0129_DemandException.cs:390](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L390) | SaveButton | 390 | SaveData 호출 |
| [SCP0129_DemandException.cs:1061](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L1061) | btnItemId_Click | 1061 | txtItemId.Text = itemId |
| [SCP0129_DemandException.cs:1077](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.cs#L1077) | SpdMain_ClipboardPasted | 1077 | dtPlanGroup NAME 일치 행의 CODE 로 셀 값 변환 |
| [SCP0129_DemandException.Designer.cs:671](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0129_DemandException/SCP0129_DemandException.Designer.cs#L671) | InitializeComponent | 671 | this.Text = "Integration PSI" |

=== FILE: web_components.md ===
# SCP0129 화면 구성 매핑

## 1. 컨트롤 → React/Wijmo 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | Designer 줄 | 크기 | TO-BE 후보 |
|---|---|---|---:|---|---|
| cboDivision | UsrCombo | "Division*" (lblCombo1) | 38 | 182x20 | 단일 선택 콤보, 필수 |
| clbPlanGroup | UsrCheckedList | "Plan Group" (lblPlanGroup) | 59 | 181x21 | 다중 선택 콤보 |
| clbSite | UsrCheckedList | "SCM Site" (lblSite) | 57 | 184x21 | 다중 선택 콤보 |
| cboStage | UsrComboBox | "Stage" (lblStage) | 37 | 211x20 | 단일 선택 콤보 |
| txtItemId | UsrMultiLineEditor | "Model" (lblItemId) | 39 | 184x21 | 여러 줄 입력 |
| btnItemId | UsrButton | "layoutControlItem1" (lblItemIdButton) | 40 | 35x24 | Model 선택 팝업 버튼. 라벨 표시 여부 확인 필요 |
| cboValid | UsrComboBox | "Valid" (lblValid) | 36 | 101x20 | Y/N 콤보 (biz:CommonData.YesOrNo) |
| dCalendar | UsrDateRangePicker3 | "Period*" (lblPeriod) | 41 | 210x22 | 기간 선택, 필수 |
| usrButton1 | UsrButton | 없음 | 56 | 75x23 | 부모 없음. 사용 여부 확인 필요 |
| pnlCondition | UsrConditionPanel | 없음 | 55 | 1415x75 | 조회조건 영역, UsrPanelType HidePanel |
| usrLayoutControl2 | UsrLayoutControl | 없음 | 35 | 1415x75 | 조회조건 레이아웃 |
| spdMain / spdMain_Sheet1 | FpSpread / SheetView | 없음 | 34 / 33 | 1415x574 | Wijmo FlexGrid 1개 |

빈 칸 EmptySpaceItem 6개 (emptySpaceItem2~7) 는 배치용임.

## 2. 화면 배치

- SplitContainer 없음.
- pnlCondition Dock Top (높이 75), spdMain Dock Fill (높이 574).
- 상하 배치: 조회조건 75 / Grid 574. 비율 11.6% / 88.4%.
- 좌우 분할 없음.

## 3. 시트별 Grid 컬럼: Demand Exception

연결 규칙: META+코드연결. 메타 SCM_MST_SHEET_COLUMNS 16행, 코드 시트 이름 DEMAND EXCEPTION.

| No | 컬럼 | 라벨 | 출처 | 40~EE_UC 14개 division |
|---:|---|---|---|---|
| 1 | DIVISION_ID | Division* | META | 기본 |
| 2 | OPMZ_PLAN_GR_ID | Plan Group* | META | 기본 |
| 3 | SCM_SITE_ID | SCM site* | META | 기본 |
| 4 | STAGE | Stage* | META | 기본 |
| 5 | ITEM_ID | Model* | META | 기본 |
| 6 | MODEL_TYPE_CD | Type | META | 숨김 |
| 7 | FROM_YYYYMMDD | Valid From* | META | 기본 |
| 8 | TO_YYYYMMDD | Valid To* | META | 기본 |
| 9 | STOCK_EXCEPTION | Stock Exception | META | 기본 |
| 10 | VALID_YN | Valid | META | 기본 |
| 11 | VALUE_DESCRIPTION | Description | META | 기본 |
| 12 | PRE_KEY_VALUES | PRE_KEY_VALUES | META | 기본 |
| 13 | CREATED_BY | Create By | META | 기본 |
| 14 | CREATION_DATE | Creation Date | META | 기본 |
| 15 | LAST_UPDATED_BY | Last Update By | META | 기본 |
| 16 | LAST_UPDATE_DATE | Last Update Date | META | 기본 |

- 컬럼 순서는 grid_effective.csv 행 순서와 다름. 표 순서는 업무 키 기준으로 놓았고 메타 COLUMN_SEQ 값은 Fact Pack 에 없어 확인 필요.
- 표시 컬럼 15개, 14개 division 같음.
- 코드 하드코딩 컬럼 없음. 코드 변경은 ColumnHeader 스타일 4건 (Designer.cs:101~104).
- 셀 유형 (CELL_CONTROL_OBJECT_TYPE_CODE), 콤보 데이터 (CELL_COMBO_DATA_TYPE), 폭, 정렬 값은 Fact Pack 에 없음. 확인 필요.
- Plan Group 셀은 붙여넣기 때 이름을 CODE 로 바꿈 (SpdMain_ClipboardPasted:1077). 셀 표시값 NAME, 저장값 CODE 임.
- PRE_KEY_VALUES 는 수정 전 키 보관용 이름임. 메타상 표시라 실제 화면 표시 여부 확인 필요.

## 4. 시트 연결 규칙

| 시트 | 메타 SHEET_NAME | 코드 시트 이름 | 생성 | 메타 적용 |
|---|---|---|---|---|
| Demand Exception | Demand Exception | DEMAND EXCEPTION (SpdSheet.shtMain) | AddSheet CreateSpread:296 | SetSheetHeaderColumnSCP InitSpread:321 |

시트 1개, 하위 시트, 시트 간 연결 없음.

=== FILE: oracle_migration.md ===
# SCP0129 Oracle 전환 대상

## 1. 호출 SP 인벤토리

| SP | FoxQuery 키 | 호출 위치 | EXEC 체인 | 참조 테이블 | 참조 함수 |
|---|---|---|---|---|---|
| SCP0128_GET_SEARCH_INFO | SCP.SCP0128_GET_SEARCH_INFO | GetSearchInfo:206 | 없음 | SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCP_OPMZ_VIRTUAL_BOM (SELECT 6개) | STRING_SPLIT |
| SCP0129_GET_DEMAND_EXCEPTION | SCP.SCP0129_GET_DEMAND_EXCEPTION | FindData_Main:440 | 없음 | SCP_OPMZ_DEMAND_EXCEPTION (SELECT) | STRING_SPLIT |
| SCP0129_SAVE_DEMAND_EXCEPTION | SCP.SCP0129_SAVE_DEMAND_EXCEPTION | SaveData:759 | PR_SCM_SYS_LOG_BATCH | SCP_OPMZ_DEMAND_EXCEPTION (SELECT, INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH (INSERT) | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

- SCP0128_GET_SEARCH_INFO 는 화면 SCP0128 과 같이 쓰는 SP 임. 전환은 SCP0128 과 한 번에 진행해야 함.
- 3건 FoxQuery 상태 MATCH.

## 2. 공통코드 분기

| 호출 | 경로 | 대상 |
|---|---|---|
| biz:CommonData.YesOrNo | UsrComboBox.DataBind[Type.YesOrNo] > Data.Common > Data.CallBizData | biz 계층 고정 Y/N. 조회 테이블 확인 필요 |

code=X 형태 공통코드 조회 없음.

## 3. FoxQuery 미등록, 직접 호출 SP

- 미등록 0건, 직접 호출 0건, 주석 처리된 호출 0건.

## 4. Oracle 전환 확인 포인트

| No | 대상 | 확인 내용 |
|---:|---|---|
| 1 | SCP0128_GET_SEARCH_INFO, SCP0129_GET_DEMAND_EXCEPTION | MSSQL 함수 STRING_SPLIT 사용. Oracle 분할 방식으로 바꿔야 함 (절대 금지 ⑩) |
| 2 | SCP0129_SAVE_DEMAND_EXCEPTION | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 함수의 Oracle 존재 여부 확인 필요 |
| 3 | SCP0129_SAVE_DEMAND_EXCEPTION | 한 SP 에서 SCP_OPMZ_DEMAND_EXCEPTION 에 INSERT, UPDATE, DELETE 처리. 행 상태 구분 파라미터 확인 필요 |
| 4 | SCP0129_SAVE_DEMAND_EXCEPTION | Grid 컬럼 PRE_KEY_VALUES 가 키 변경 UPDATE 조건으로 쓰이는지 SP 본문 확인 필요 |
| 5 | PR_SCM_SYS_LOG_BATCH | 저장 SP 안에서 SCM_SYS_LOG_BATCH 로그 INSERT. Oracle 공통 로그 SP 유무 확인 필요 |
| 6 | SCP0128_GET_SEARCH_INFO | 6개 테이블 참조. 반환 결과셋 개수와 화면 사용 결과셋 확인 필요 |
| 7 | 3개 SP | 파라미터 목록, 결과셋 컬럼 Fact Pack 에 없음. 확인 필요 |
| 8 | SCM_ADM_DB_SCRIPT_BACKUP | 화면ID 포함 28행. 내용 확인 필요 |

## 5. 난이도 근거

| SP | 참조 테이블 수 | DML | MSSQL 함수 | 하위 EXEC |
|---|---:|---|---|---:|
| SCP0128_GET_SEARCH_INFO | 6 | SELECT | STRING_SPLIT | 0 |
| SCP0129_GET_DEMAND_EXCEPTION | 1 | SELECT | STRING_SPLIT | 0 |
| SCP0129_SAVE_DEMAND_EXCEPTION | 2 | SELECT, INSERT, UPDATE, DELETE | 없음 (배열 함수 2개 별도) | 1 |

난이도 등급은 SP 본문 줄수, 동적 SQL 여부가 Fact Pack 에 없어 매기지 않음.

=== FILE: tobe_design.md ===
# SCP0129 TO-BE 설계 기초

## 1. 조회조건

| 순서 | 라벨 원문 | AS-IS 컨트롤 | 필수 | 데이터 | 비고 |
|---:|---|---|---|---|---|
| 1 | Division* | cboDivision (UsrCombo) | Y | 확인 필요 | 변경 시 ClbDivision_SelectedIndexChanged |
| 2 | Plan Group | clbPlanGroup (UsrCheckedList) | N | 후보 SCP0128_GET_SEARCH_INFO (SCP_OPMZ_PLAN_GR_M) | 다중 선택, Division 종속 (RefreshPlanGroupByDivision:256) |
| 3 | SCM Site | clbSite (UsrCheckedList) | N | 후보 SCP0128_GET_SEARCH_INFO (SCM_MST_SITE) | 다중 선택, Division 종속 (RefreshSiteByDivision:263) |
| 4 | Stage | cboStage (UsrComboBox) | N | 확인 필요 | Division 종속 (RefreshStageByDivision:279) |
| 5 | Model | txtItemId (UsrMultiLineEditor) + btnItemId | N | 팝업 반환값 itemId | btnItemId_Click:1061 |
| 6 | Valid | cboValid (UsrComboBox) | N | biz:CommonData.YesOrNo | Y/N |
| 7 | Period* | dCalendar (UsrDateRangePicker3) | Y | 기간 From~To | 기본값 확인 필요 |

- 필수 표시는 라벨 끝 '*' 기준임. 필수 검증 코드 위치는 확인 필요.
- TB_FX_SearchCondition 5행 내용 확인 필요.

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 진입점 | 호출 순서 | API 후보 (SP) |
|---|---|---|---|
| 화면 열기 | Form_Load > InitControls | Valid 콤보 바인딩 | biz:CommonData.YesOrNo |
| 조회 | FindButton > FindData_Main | ChangeSheet → 조회 | SCP0129_GET_DEMAND_EXCEPTION |
| 저장 | SaveButton > SaveData | 저장 → GetSearchInfo → FindData_Main | SCP0129_SAVE_DEMAND_EXCEPTION → SCP0128_GET_SEARCH_INFO → SCP0129_GET_DEMAND_EXCEPTION |
| 행 추가 | Insert_Row:518 | 체크 목록 값 읽기 | API 없음. 진입 버튼 확인 필요 |
| 수정 | EditButton:379 | GetSheetInfo | API 없음 |
| Division 변경 | ClbDivision_SelectedIndexChanged | Plan Group, Site, Stage 갱신 | 확인 필요 |
| Model 팝업 | btnItemId_Click | 팝업 → txtItemId 입력 | 팝업 화면ID 확인 필요 |
| 붙여넣기 | SpdMain_ClipboardPasted | Plan Group 이름 → CODE | API 없음, 화면 보관 dtPlanGroup 사용 |
| Grid 셀 이벤트 | SpdMain_TopChange, spdMain_CellClick, SpdMain_CellDoubleClick | 확인 필요 | 확인 필요 |

## 3. division별 Grid 변형

- 시트 1개 Demand Exception. 14개 division (40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 컬럼 15개로 같음.
- MODEL_TYPE_CD 숨김. division 분기 코드 없음.
- 메타 SCM_MST_SHEET_COLUMNS 16행을 TO-BE 컬럼 메타로 옮기면 됨.

## 4. 권한 (C/R/U/D)

| 메타 | 행 수 | 내용 |
|---|---:|---|
| TB_FX_GroupMenuAuth | 3 | 그룹별 권한 값 확인 필요 |
| TB_FX_MenuItemInfo | 1 | 메뉴 위치 확인 필요 |
| TB_FX_ProgramInfo | 1 | 프로그램 등록 정보 확인 필요 |

- 코드에서 쓰는 버튼: FindButton (R), SaveButton (C, U, D 저장 SP 1개로 처리), EditButton, Insert_Row (C).
- 삭제 전용 버튼 진입점은 추출되지 않음. 저장 SP 의 DELETE 가 어떤 행 상태에서 실행되는지 확인 필요.

## 5. 미확정 사항

| No | 항목 |
|---:|---|
| 1 | 화면 제목. 폼 Text "Integration PSI", 시트 이름 Demand Exception |
| 2 | Division, Stage 콤보 데이터 출처 |
| 3 | 화면 열기, Division 변경 때 SCP0128_GET_SEARCH_INFO 호출 여부 |
| 4 | SaveButton:390 SaveData 호출 대상 (화면 SaveData 와 PersonalSettingPopup.SaveData 해석 차이) |
| 5 | Model 팝업 화면ID |
| 6 | Grid 셀 유형, 콤보 데이터, 편집 가능 컬럼 |
| 7 | PRE_KEY_VALUES 표시 여부, 저장 SP 사용 방식 |
| 8 | usrButton1 사용 여부 |
| 9 | 3개 SP 파라미터, 결과셋 |
| 10 | Period 기본값, 필수 검증 메시지 원문 |

=== FILE: analysis.md ===
# SCP0106 CAPA Loss Plan AS-IS 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0106 |
| 클래스 | `SCP0106_CAPA_Loss_Plan` |
| 도메인 | SCP |
| 폼 Text 원문 | "SCP0106_CAPA_Loss_Plan" (Designer.cs:1113) |
| 프로젝트 | `06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.csproj` |
| .sln 등록 | 미등록. files.csv sln_registered=N, current 로 취급함 |
| Grid 구성 방식 | `META(프레임워크) (+코드 표시/라벨 변경)` |
| 대상 division | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 14개 |

### 1-1. 파일 구성

| 구분 | 파일 | 줄수 | 역할 |
|---|---|---:|---|
| current | `SCP0106_CAPA_Loss_Plan.cs` | 4373 | 화면 본체. 조회, 저장, 이벤트, 시트 처리 |
| current | `SCP0106_CAPA_Loss_Plan.Designer.cs` | 1203 | 컨트롤 45개 선언, btnColumn Click 배선 |
| current | `AssemblyUtils.cs` | 1733 | `AssemblyCurrentCapaMeasureSet`, `AssemblyCapaMeasureSet`, `AssemblyCapaMeasureSetLine` 클래스. ASSEMBLY 측정값 계산 |
| current | `EltrUtils.cs` | 2490 | `EltrCurrentCapaMeasureSet` 등. ELTR 측정값 계산 |
| current | `Properties\AssemblyInfo.cs` | 37 | 어셈블리 정보 |
| shared | 없음 | | Fact Pack 에 shared 파일 행 없음 |
| legacy | 없음 | | Fact Pack 에 legacy 파일 행 없음 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)

| 진입점 | 호출 경로 | 호출 줄 | 엔드포인트 | 상태 |
|---|---|---:|---|---|
| 조회 버튼 FindButton | FindButton → FindData → FindDataMain → SetQueryInfoGet | 3037 | 조회 SP 8종 패턴 (3-1 키 G) | MATCH_PATTERN |
| 저장 버튼 SaveButton | SaveButton → SaveData → SaveDataMain → SetQueryInfoSaveModel | 3078 | 모델 저장 SP 2종 패턴 (3-1 키 SM) | MATCH_PATTERN |
| 저장 버튼 SaveButton | SaveButton → SaveData → SaveDataMain → SetQueryInfoSaveLine | 3277 | 라인 저장 SP 2종 패턴 (3-1 키 SL) | MATCH_PATTERN |
| 저장 버튼 SaveButton | SaveButton → SaveData → SaveDataMain → SetQueryInfoGet | 3037 | 조회 SP 8종 패턴 (3-1 키 G) | MATCH_PATTERN |
| `Form_Load` | Form_Load → InitControls → RefreshAll → RefreshOperation | 1420 | `biz:CommonData.CommonDataList` [code=LookupCommon] | BIZ_MATCH |
| `Form_Load` | Form_Load → CreateSpread → RefreshSheetHeader → GetSpdTitle | 1601 | `SCP.SCP0104_GET_SPREAD_TITLE` | MATCH |
| `btnColumn_Click` | btnColumn_Click → BeforeFindData → RefreshSheetHeader → GetSpdTitle | 1601 | `SCP.SCP0104_GET_SPREAD_TITLE` | MATCH |
| `cboDivision_SelectedIndexChanged` | → RefreshAll → RefreshOperation | 1420 | `biz:CommonData.CommonDataList` | BIZ_MATCH |
| `cboDivision_SelectedIndexChanged` | → BeforeFindData → RefreshSheetHeader → GetSpdTitle | 1601 | `SCP.SCP0104_GET_SPREAD_TITLE` | MATCH |
| `cboVersion_SelectedIndexChanged` | → RefreshAll → RefreshOperation | 1420 | `biz:CommonData.CommonDataList` | BIZ_MATCH |
| `cboVersion_SelectedIndexChanged` | → BeforeFindData → RefreshSheetHeader → GetSpdTitle | 1601 | `SCP.SCP0104_GET_SPREAD_TITLE` | MATCH |
| `cboVersionSeq_SelectedIndexChanged` | → RefreshAll → RefreshOperation | 1420 | `biz:CommonData.CommonDataList` | BIZ_MATCH |
| `cboVersionSeq_SelectedIndexChanged` | → BeforeFindData → RefreshSheetHeader → GetSpdTitle | 1601 | `SCP.SCP0104_GET_SPREAD_TITLE` | MATCH |
| `cboProgressStatus_SelectedIndexChanged` | → cboSheetType_SelectedIndexChanged → RefreshOperation | 1420 | `biz:CommonData.CommonDataList` | BIZ_MATCH |
| `cboProgressStatus_SelectedIndexChanged` | → cboSheetType_SelectedIndexChanged → BeforeFindData → RefreshSheetHeader → GetSpdTitle | 1601 | `SCP.SCP0104_GET_SPREAD_TITLE` | MATCH |
| `cboSheetType_SelectedIndexChanged` | → RefreshOperation | 1420 | `biz:CommonData.CommonDataList` | BIZ_MATCH |
| `cboSheetType_SelectedIndexChanged` | → BeforeFindData → RefreshSheetHeader → GetSpdTitle | 1601 | `SCP.SCP0104_GET_SPREAD_TITLE` | MATCH |
| `rgrpDivisionType_SelectedIndexChanged` | → RefreshAll → RefreshOperation | 1420 | `biz:CommonData.CommonDataList` | BIZ_MATCH |
| `rgrpDivisionType_SelectedIndexChanged` | → BeforeFindData → RefreshSheetHeader → GetSpdTitle | 1601 | `SCP.SCP0104_GET_SPREAD_TITLE` | MATCH |
| `clbSite_SelectedIndexChanged` | → RefreshOperation | 1420 | `biz:CommonData.CommonDataList` | BIZ_MATCH |
| `clbPlant_SelectedIndexChanged` | → RefreshOperation | 1420 | `biz:CommonData.CommonDataList` | BIZ_MATCH |
| `clbFactory_SelectedIndexChanged` | → RefreshOperation | 1420 | `biz:CommonData.CommonDataList` | BIZ_MATCH |
| `clbLine_SelectedIndexChanged` | → RefreshOperation | 1420 | `biz:CommonData.CommonDataList` | BIZ_MATCH |
| 진입점 미연결 | 필드 `dtYesOrNo` 초기화 | 75 | `biz:CommonData.YesOrNo` | BIZ_MATCH |

- 조건 변경 이벤트 7종이 RefreshOperation 으로 Operation 목록을 다시 읽음. 그중 5종은 BeforeFindData 로 시트 헤더도 다시 그림.
- `clbOperation_SelectedIndexChanged`, `spdMain_KeyDown`, `btnItem_Click`, `chkShowRate_CheckedChanged`, `_defaultDataModel_Changed` 는 정적 추출 기준 엔드포인트 호출 없음.
- 저장 경로에서 SetQueryInfoGet 이 같이 잡힘. 저장 뒤 재조회인지, 저장 전 원본 조회인지 미확인.

## 3. 엔드포인트 전체

### 3-1. 엔드포인트 키 원문

- G: `SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ELTR|SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ELTR|SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ELTR`
- SM: `SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY|SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ELTR`
- SL: `SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY|SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ELTR`
- T: `SCP.SCP0104_GET_SPREAD_TITLE`
- C: `biz:CommonData.CommonDataList`
- Y: `biz:CommonData.YesOrNo`

### 3-2. 엔드포인트 표

| 키 | 호출 메서드:줄 | 코드 원문 | 상태 | SP | 참조 테이블 (임시 테이블 제외) |
|---|---|---|---|---|---|
| G | SetQueryInfoGet:3037 | `SCP.SCP0106_GET_CAPA_LOSS_PLAN_{?this._sheet_name}` | MATCH_PATTERN, 후보 8 | SCP0106_GET_CAPA_LOSS_PLAN_ 뒤 시트명 8종 | SELECT: SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_SHEET_MEASURE, SCP_MST_CAPA_LINE, SCM_MST_OPERATION_SN, SCP_MST_CAPA_LOSS_PLAN_MDL_V, SCM_SYS_CALENDAR_M, SCP_MST_CAPA_ELTR_LINE, SCM_MST_EQUIPMENT_SN, SCM_MMD_EQPT_PRDT_SPEED_SN, SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_V, SCP_MST_FINAL_ITEM, SCM_MST_ITEM_SN, SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF. 함수 FN_SCP0104_GET_SPREAD_TITLE, FN_SCM0002_GET_CAPA_ITEM_POPUP |
| SM | SetQueryInfoSaveModel:3078 | `SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_{?this._division_type_name}` | MATCH_PATTERN, 후보 2 | SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY, _ELTR | MERGE: SCP_MST_CAPA_LOSS_PLAN_MDL, SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL. INSERT: SCM_SYS_LOG_BATCH. EXEC: PR_SCM_SYS_LOG_BATCH |
| SL | SetQueryInfoSaveLine:3277 | `SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_{?this._division_type_name}` | MATCH_PATTERN, 후보 2 | SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY, _ELTR | SELECT+MERGE: SCP_MST_CAPA_LOSS_PLAN_LN, SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF, SCP_MST_CAPA_ELTR_LOSS_PLAN_LN, SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_CUTF. INSERT: SCM_SYS_LOG_BATCH. EXEC: PR_SCM_SYS_LOG_BATCH |
| T | GetSpdTitle:1601 | `SCP.SCP0104_GET_SPREAD_TITLE` | MATCH | SCP0104_GET_SPREAD_TITLE | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_SYS_CALENDAR_M. 함수 FN_SCP0104_GET_SPREAD_TITLE |
| C | RefreshOperation:1420 | `Data.Common[case Type.LookupCommon]` → `Data.CallBizCommonData` | BIZ_MATCH | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| Y | 필드 `dtYesOrNo`:75 | `Data.Common[case Type.YesOrNo]` → `Data.CallBizData` | BIZ_MATCH, 진입점 미연결 | 확인 필요 | 확인 필요 |

- G 의 참조 객체는 CURRENT_ASSEMBLY, CURRENT_ELTR, CUTOFF_MODEL_ASSEMBLY 3개 SP 에서만 추출됨. 나머지 5개 SP 참조 객체 미추출, 확인 필요.
- SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF 는 SL 이 MERGE 하고 G 의 CUTOFF_MODEL_ASSEMBLY 가 SELECT 함.

### 3-3. 주석 처리됨

| 줄 | 값 | 상태 |
|---:|---|---|
| 3172 | `SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE` | 주석 처리됨. FoxQuery 미등록 |

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 배선 위치 | 연산 |
|---|---|---|---|---|
| this.btnColumn | Click | `btnColumn_Click` | Designer InitializeComponent:212 | += |
| this | Load | `Form_Load` | .ctor:1078 | += |
| this.cboDivision | SelectedIndexChanged | `cboDivision_SelectedIndexChanged` | InitEvent:1859 | += |
| this.cboVersion | SelectedIndexChanged | `cboVersion_SelectedIndexChanged` | InitEvent:1860 | += |
| this.cboVersionSeq | SelectedIndexChanged | `cboVersionSeq_SelectedIndexChanged` | InitEvent:1861 | += |
| this.cboProgressStatus | SelectedIndexChanged | `cboProgressStatus_SelectedIndexChanged` | InitEvent:1862 | += |
| this.cboSheetType | SelectedIndexChanged | `cboSheetType_SelectedIndexChanged` | InitEvent:1863 | += |
| this.clbSite | SelectedIndexChanged | `clbSite_SelectedIndexChanged` | InitEvent:1864 | += |
| this.clbPlant | SelectedIndexChanged | `clbPlant_SelectedIndexChanged` | InitEvent:1865 | += |
| this.clbFactory | SelectedIndexChanged | `clbFactory_SelectedIndexChanged` | InitEvent:1866 | += |
| this.clbLine | SelectedIndexChanged | `clbLine_SelectedIndexChanged` | InitEvent:1867 | += |
| this.clbOperation | SelectedIndexChanged | `clbOperation_SelectedIndexChanged` | InitEvent:1868 | += |
| this.spdMain | KeyDown | `spdMain_KeyDown` | InitEvent:1873 | += |
| this.btnItemId | Click | `btnItem_Click` | InitEvent:1880 | += |
| this.chkShowRate | CheckedChanged | `chkShowRate_CheckedChanged` | InitEvent:1882 | += |
| this.rgrpDivisionType | SelectedIndexChanged | `rgrpDivisionType_SelectedIndexChanged` | InitEvent:1884 | += |
| _defaultDataModel | Changed | `_defaultDataModel_Changed` | AfterFindData:2758 | -= |
| _defaultDataModel | Changed | `_defaultDataModel_Changed` | AfterFindData:2761 | += |

- `_defaultDataModel_Changed` 는 AfterFindData 안에서 해제 뒤 다시 연결함. 조회 결과 바인딩 중 변경 이벤트를 막는 순서임.
- `btnItem_Click` 은 ShowItem:4312 에서 LookupService.Init 을 부르고, 4343 에서 txtItem.Text 에 nicknames 를 넣음.

## 5. Grid 구성 방식

구성 방식: `META(프레임워크) (+코드 표시/라벨 변경)`

| 단계 | 메서드:줄 | 내용 |
|---|---|---|
| 시트 생성 | CreateSpread:1587 | `foreach(kvp in this._SHEETS)` 로 AddSheet. 인자 `spdMain, kvp.Key, kvp.Key, 3, 1, 35` |
| 시트 선택 | InitSpread:1629~1638 | `spdMain.Sheets[i].Visible = (i == this._sheet_idx)`, InitSheet, ChangeSheet |
| 헤더 타이틀 | GetSpdTitle:1601 | `SCP.SCP0104_GET_SPREAD_TITLE`. COLUMN_NAME, SORT_ORDER_NO 읽음 |
| 메타 컬럼 | RefreshSheetHeader:1834 | SetSheetHeaderColumnSCP. 헤더 행 3, `_fixed_column_name` 기준 |
| 헤더 병합 | MergeKeyColumns:1820~1822 | 헤더 0~2행 ColumnHeaderSpan, 높이 20, Center |
| 컬럼 표시 | RefreshColumnsVisible:1899~1929 | `_ASSIGN_PRIORITY` 포함 컬럼 Resizable false, `M_00` 은 show 값에 따라 true/false, `M_01` 또는 `Y_` 시작 컬럼 Resizable true, VER_ID, VER_SEQ 등 SetVisibleSheetColumn |
| 편집 모드 | EditButton:2555~2574 | PFRSLT_QTY, BASE_QTY, 날짜 컬럼 폭 편집 140 / 조회 80 |
| 코드/이름 변환 | ChangeColumnNameToCodeName:1105, 1110 | 결과 테이블 컬럼명을 CODE, NAME 으로 바꿈 |

### 5-1. 시트 8종

| 시트 | 메타 표시 컬럼 수 | 측정 행 수 (SCM_MST_SHEET_MEASURE) | 조회 SP |
|---|---:|---:|---|
| CURRENT_ASSEMBLY | 26 | 20 | SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY |
| CURRENT_ELTR | 30 | 20 | SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR |
| CUTOFF_MODEL_ASSEMBLY | 25 | 25 | SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY |
| CUTOFF_MODEL_ELTR | 27 | 20 | SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ELTR |
| 1ST_CUTOFF_LINE_ASSEMBLY | 21 | 6 | SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ASSEMBLY |
| 1ST_CUTOFF_LINE_ELTR | 22 | 6 | SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ELTR |
| 2ND_CUTOFF_LINE_ASSEMBLY | 21 | 6 | SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ASSEMBLY |
| 2ND_CUTOFF_LINE_ELTR | 22 | 6 | SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ELTR |

- 측정 행 합계 109건. SCM_MST_SHEET_MEASURE 메타 행 수 109와 일치함.
- 시트 이름 8개와 조회 SP 접미사 8개가 일치함. 조회 SP 는 `_sheet_name` 으로 정해짐.

### 5-2. division별 차이

- 14개 division 에서 시트별 표시 컬럼 수 같음. DIVISION_ID 가 빈 메타 행만 있음.
- 코드 분기 중 division 비교 분기 0건.
- 화면 변형 축은 division 이 아니라 ASSEMBLY/ELTR 구분과 시트 종류임. 저장 SP 접미사는 `_division_type_name` 으로 정해짐.
- SP 실행 결과 대조: 시트×division 112건 비교, 차이 6720건 (grid_diff.csv). SP 가 만드는 날짜 컬럼은 메타에 없어 차이로 잡힘.

## 6. 확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | `_sheet_name` 결정 규칙. cboSheetType, cboProgressStatus, rgrpDivisionType 중 어떤 값 조합으로 8개 시트가 정해지는지 확인 필요 | SetQueryInfoGet:3037 패턴 후보 8 |
| 2 | `_division_type_name` 이 ASSEMBLY/ELTR 로 정해지는 위치 확인 필요 | SetQueryInfoSaveModel:3078, SetQueryInfoSaveLine:3277 |
| 3 | 저장 시 모델 SP 와 라인 SP 호출 조건. 시트별로 하나만 부르는지 둘 다 부르는지 확인 필요 | SaveDataMain 경로 2개 |
| 4 | grid_effective 의 시트 연결 규칙이 8개 시트 '메타 정의만, 코드 미참조'로 나옴. 시트는 `this._SHEETS` 키로 런타임 생성되어 정적 연결 실패함. `_SHEETS` 키 목록 확인 필요 | CreateSpread:1587 |
| 5 | `biz:CommonData.YesOrNo` 는 필드 초기화만 있고 진입점 미연결. 사용처 확인 필요 | :75 |
| 6 | 4-2 표에서 SaveButton:2661 의 SaveData 가 PersonalSettingPopup.SaveData 로 해석됨. 화면 자체 SaveData 와 혼동 여부 확인 필요 | Fact Pack 4-2 |
| 7 | G 엔드포인트 참조 객체는 SP 3개분만 추출. CUTOFF_MODEL_ELTR, 1ST/2ND_CUTOFF_LINE 4개 SP 원문 확인 필요 | endpoints.csv sp_or_sql |
| 8 | AssemblyUtils.cs, EltrUtils.cs 측정값 계산식(PROD_CAPA_M, TEEP, *_RT 등) 원문 확인 필요. meta_reads.csv 148행 중 일부 잘림 | meta_reads.csv |
| 9 | `chkShowRate_CheckedChanged` 와 RefreshColumnsVisible 의 show 값 연결 확인 필요 | RefreshColumnsVisible:1909 |
| 10 | SetLockColumnsAll, SetLockColumnsOneRow 가 SCP_PRDN_PLAN_REF_ST_YM, SCP_PRDN_PLAN_REF_END_YM 으로 잠그는 범위 확인 필요 | 4장 컬럼 사용 |
| 11 | GetCurrVersionProgessStatus 의 PROG_STAT 값별 편집 가능 여부 확인 필요 | 4장 컬럼 사용 |
| 12 | usrLayoutControl1, layoutControlGroup1 (657×184) 부모 없음. 사용 여부 확인 필요 | controls.csv |

=== FILE: source_links.md ===
# SCP0106 소스 링크

링크 기준 = AS-IS 소스 루트. 폴더 `06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/`.

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L75) | 필드 `dtYesOrNo` | 75 | `biz:CommonData.YesOrNo`. 진입점 미연결 |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L1420) | RefreshOperation | 1420 | `biz:CommonData.CommonDataList` [code=LookupCommon] |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L1601) | GetSpdTitle | 1601 | `SCP.SCP0104_GET_SPREAD_TITLE` |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L3037) | SetQueryInfoGet | 3037 | `SCP.SCP0106_GET_CAPA_LOSS_PLAN_{?this._sheet_name}`. 후보 8 |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L3078) | SetQueryInfoSaveModel | 3078 | `SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_{?this._division_type_name}`. 후보 2 |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L3172) | SaveDataMain 부근 | 3172 | `SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE`. 주석 처리됨 |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L3277) | SetQueryInfoSaveLine | 3277 | `SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_{?this._division_type_name}`. 후보 2 |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.Designer.cs#L212) | InitializeComponent | 212 | btnColumn.Click += btnColumn_Click |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L1078) | .ctor | 1078 | Load += Form_Load |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L1859) | InitEvent | 1859~1868 | cboDivision, cboVersion, cboVersionSeq, cboProgressStatus, cboSheetType, clbSite, clbPlant, clbFactory, clbLine, clbOperation SelectedIndexChanged |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L1873) | InitEvent | 1873 | spdMain.KeyDown += spdMain_KeyDown |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L1880) | InitEvent | 1880 | btnItemId.Click += btnItem_Click |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L1882) | InitEvent | 1882 | chkShowRate.CheckedChanged += chkShowRate_CheckedChanged |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L1884) | InitEvent | 1884 | rgrpDivisionType.SelectedIndexChanged += rgrpDivisionType_SelectedIndexChanged |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L2758) | AfterFindData | 2758, 2761 | _defaultDataModel.Changed 해제 뒤 재연결 |

## 3. Grid 처리

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L1105) | ChangeColumnNameToCodeName | 1105, 1110 | ColumnName = CODE, NAME |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L1587) | CreateSpread | 1587 | `_SHEETS` 키마다 AddSheet |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L1629) | InitSpread | 1629~1638 | 시트 Visible, GetSheetInfo, InitSheet, ChangeSheet |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L1820) | MergeKeyColumns | 1820~1822 | 헤더 0~2행 병합 |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L1832) | RefreshSheetHeader | 1832, 1834 | GetSpdTitle, SetSheetHeaderColumnSCP |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L1899) | RefreshColumnsVisible | 1899~1929 | Resizable, SetVisibleSheetColumn |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L2555) | EditButton | 2555~2574 | PFRSLT_QTY, BASE_QTY, 날짜 컬럼 폭 140/80 |
| [Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.Designer.cs#L1079) | InitializeComponent | 1079~1082 | 헤더 정렬 General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced |

## 4. 조회 조건 값 읽기

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L229) | getDivision | 229 | GetCheckedListValueNone |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L623) | getSite | 623 | GetCheckedListValueNone |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L661) | getPlant | 661 | GetCheckedListValueNone |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L685) | getFactory | 685 | GetCheckedListValueNone |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L709) | getLine | 709 | GetCheckedListValueNone |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L733) | getOperation | 733 | GetCheckedListValueNone |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L781) | getElectrodeType | 781 | GetCheckedListValueNone |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L1237) | RefreshPlanType | 1237 | txtPlanType.Text = _plan_type |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L3460) | SetVisibleElectrodeType | 3460, 3464 | lciItem.Text = ScpCapa.ItemNames.NICK_NAME 또는 ItemNames.MODEL |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L4312) | ShowItem | 4312 | LookupService.Init |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L4343) | btnItem_Click | 4343 | txtItem.Text = nicknames |

## 5. 측정값 계산 클래스

| 파일 | 클래스 | 줄 | 내용 |
|---|---|---:|---|
| [AssemblyUtils.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/AssemblyUtils.cs#L247) | AssemblyCurrentCapaMeasureSet | 247~658 | SCP_PROD_PLAN_DDN, SCP_PROD_PLAN, PROD_CAPA_M, PROD_CAPA_D, THRY_CAPA_D, TEEP, PROD_OP_RT, *_RT 19종 속성 |
| [AssemblyUtils.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/AssemblyUtils.cs#L869) | AssemblyCurrentCapaMeasureSet | 869, 942 | LOSS_CD 로 측정 테이블 조회 |
| [AssemblyUtils.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/AssemblyUtils.cs#L1442) | AssemblyCapaMeasureSet | 1442 | DAY_CNT |
| [AssemblyUtils.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/AssemblyUtils.cs#L1656) | AssemblyCapaMeasureSetLine | 1656 | PROD_CAPA_D |
| [EltrUtils.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/EltrUtils.cs#L284) | EltrCurrentCapaMeasureSet | 284~709 이후 | DAY_CNT, LINE_IDX, ITEM_CNT, SPEED_PPM, SPEED_BASE_PPM 외 ASSEMBLY 와 같은 측정값. 709 이후 행은 Fact Pack 에서 잘림 |

=== FILE: web_components.md ===
# SCP0106 화면 구성 → React/Wijmo 매핑

## 1. 컨트롤 매핑

라벨은 props.csv 원문. 라벨 행이 없으면 '확인 필요'로 적음.

| AS-IS 컨트롤 | 유형 | 라벨 원문 (LayoutControlItem) | 크기 | TO-BE 컴포넌트 후보 |
|---|---|---|---|---|
| cboDivision | UsrCombo | 확인 필요 (Division 항목 Text 없음) | 148×20 | Wijmo ComboBox |
| cboVersion | UsrCombo | "Plan Month" (Division1) | 126×20 | Wijmo ComboBox |
| cboVersionSeq | UsrCombo | "Version" (VersionSeq) | 87×20 | Wijmo ComboBox |
| txtPlanType | TextBox | 확인 필요 (PlanType 항목 Text 없음) | 37×21, Enabled false | 읽기 전용 Input |
| cboProgressStatus | UsrCombo | "Status" (Division3) | 100×20 | Wijmo ComboBox |
| cboSheetType | UsrCombo | "Status" (ucpSheetType) | 80×20 | Wijmo ComboBox. 라벨이 cboProgressStatus 와 같음, 확인 필요 |
| rgrpDivisionType | RadioGroup | 확인 필요 (lciDivisionType 항목 Text 없음) | 292×24 | Radio 그룹 |
| clbSite | UsrCheckedList | "Site" (layoutControlItem8) | 166×21 | Wijmo MultiSelect |
| clbPlant | UsrCheckedList | "Plant" (layoutControlItem2) | 160×21 | Wijmo MultiSelect |
| clbFactory | UsrCheckedList | "Building" (layoutControlItem4) | 246×21 | Wijmo MultiSelect |
| clbLine | UsrCheckedList | "Line" (layoutControlItem6) | 265×21 | Wijmo MultiSelect |
| clbOperation | UsrCheckedList | "Operation" (lciOperation) | 133×21 | Wijmo MultiSelect |
| clbElectrodeType | UsrCheckedList | "Line Type" (lciElectrodeType) | 133×21 | Wijmo MultiSelect |
| txtItem | TextBox | "Basic Nickname" (lciItem). 런타임에 ScpCapa.ItemNames.NICK_NAME 또는 ItemNames.MODEL 로 바뀜 | 175×24 | Input + 팝업 버튼 |
| btnItemId | UsrButton | "layoutControlItem2" (layoutControlItem10, 디자이너 기본값) | 24×24 | 아이콘 버튼. 품목 팝업 |
| chkShowRate | UsrCheckBox | "Show Rate Columns" (컨트롤 Text), Checked true | 296×20 | CheckBox, 기본 체크 |
| btnColumn | UsrButton | 확인 필요 (layoutControlItem1 항목 Text 없음) | 24×24 | 아이콘 버튼. 헤더 다시 그림 |
| spdMain | FpSpread | 해당 없음 | 1346×464, Dock Fill | Wijmo FlexGrid, 시트 8종 전환 |
| usrConditionPanel1 | UsrConditionPanel | 해당 없음 | 1346×110, Dock Top, HidePanel | 접기 가능한 조회 패널 |

- 조회 툴바 버튼은 프레임워크 FindButton, SaveButton, EditButton 오버라이드임.
- emptySpaceItem1 641×32, emptySpaceItem2 491×32, emptySpaceItem4 141×32 는 빈 칸.

## 2. 화면 배치

- SplitContainer 없음. Orientation, SplitterDistance 값 없음.
- 상단 usrConditionPanel1 Dock Top 높이 110, 하단 spdMain Dock Fill 높이 464.
- 상/하 비율 110 : 464 = 19.2% : 80.8% (디자이너 크기 기준).
- 조회 패널 안 layoutControlGroup2 는 1346×116. 항목 높이 32 기준 행 배치 순서는 Designer.cs Location 값 확인 필요.

## 3. 시트별 Grid 컬럼

### 3-1. 공통 규칙

- 메타 SCM_MST_SHEET_COLUMNS 226행, PROGRAM_ID SCP0106.
- 헤더 3행. SetSheetHeaderColumnSCP 가 메타 컬럼을 만들고, MergeKeyColumns 가 같은 라벨 키 컬럼을 0~2행 병합함.
- 날짜 컬럼은 메타에 없음. 조회 SP 가 #TBLSCP0106_DATE_COLS 로 만듦. 폭 편집 모드 140, 조회 모드 80.
- PFRSLT_QTY, BASE_QTY 폭 편집 모드 140, 조회 모드 80 (EditButton:2555~2561).
- `_ASSIGN_PRIORITY` 포함 컬럼 Resizable false. `M_00` 시작 컬럼은 show 값으로 Resizable 결정. `M_01` 또는 `Y_` 시작 컬럼 Resizable true.
- 14개 division 에서 표시 컬럼 수 같음. division별 표시 차이 없음.

### 3-2. 컬럼 × 시트 (grid_effective 기준)

약어: CA = CURRENT_ASSEMBLY, CE = CURRENT_ELTR, MA = CUTOFF_MODEL_ASSEMBLY, ME = CUTOFF_MODEL_ELTR, 1A = 1ST_CUTOFF_LINE_ASSEMBLY, 1E = 1ST_CUTOFF_LINE_ELTR, 2A = 2ND_CUTOFF_LINE_ASSEMBLY, 2E = 2ND_CUTOFF_LINE_ELTR. '-' 는 메타 행 없음.

| 컬럼 | 라벨 원문 | CA | CE | MA | ME | 1A | 1E | 2A | 2E |
|---|---|---|---|---|---|---|---|---|---|
| VER_ID | Ver | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| VER_SEQ | Seq | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| DIVISION_ID | Div | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| COMPANY_ID | Company | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| SITE_ID | Site | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| SITE_NAME | Site Name | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| PLANT_ID | Plant | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| PLANT_NAME | Plant Name | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| FACTORY_ID | Building | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| FACTORY_NAME | Building Name | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| LINE_ID | Line | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| LINE_NAME | Line Name | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| LINE_IDX | LINE_IDX | - | 기본 | - | - | 기본 | 기본 | 기본 | 기본 |
| IDX | IDX | - | - | - | - | 기본 | 기본 | 기본 | 기본 |
| OPERATION_ID | Operation | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| OPERATION_NAME | Operation Name | 필수 | 기본 | 필수 | 기본 | 필수 | 기본 | 필수 | 기본 |
| ELTR_LN_TP_CD | A: Line Type / E: Equipment Type | 필수 | 기본 | 필수 | 기본 | - | - | - | - |
| ELTR_TP_NM_EN | CE: Equipment Type / ME: LineType | - | 기본 | - | 기본 | - | - | - | - |
| EQUIPMENT_NAME | Equipment Name | - | 기본 | - | - | - | - | - | - |
| NICK_NAME | A: Basic Nickname / E: Model | 필수 | 필수 | 필수 | 필수 | 필수 | 필수 | 필수 | 필수 |
| BASIC_NICK_NAME | Nickname | - | 필수 | - | 필수 | - | 필수 | - | 필수 |
| ITEM_CNT | ITEM_CNT | - | 기본 | - | - | - | - | - | - |
| MEASURE_GROUP | Level 1 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| MEASURE_GROUP_NAME | Level 1 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| MEASURE | Level 2 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| MEASURE_NAME | Level 2 | 필수 | 필수 | 기본 | 필수 | 필수 | 필수 | 필수 | 필수 |
| PFRSLT_QTY | Result | 기본 | 기본 | 기본 | 기본 | - | - | - | - |
| BASE_QTY | Base | 기본 | 기본 | 기본 | 기본 | - | - | - | - |
| DAY_CNT_BASE | DAY_CNT_BASE | 기본 | - | - | - | - | - | - | - |
| SORT_ORDER_NO | SORT_ORDER_NO | 기본 | 기본 | 기본 | 기본 | 숨김 | 숨김 | 숨김 | 숨김 |
| SORT_ORDER_NO_GR | SORT_ORDER_NO_GR | - | - | - | - | 숨김 | 숨김 | 숨김 | 숨김 |
| SPEED_PPM | SPEED_PPM | 기본 | 기본 | 기본 | 기본 | 숨김 | 숨김 | 숨김 | 숨김 |
| SPEED_BASE_PPM | SPEED_BASE_PPM | 기본 | 기본 | 기본 | 기본 | 숨김 | 숨김 | 숨김 | 숨김 |
| IPRV_GOL_DIVS_CD | Improvement/Goal | 숨김 | 숨김 | 숨김 | 숨김 | - | - | - | - |
| IPRV_GOL_DIVS_NM | Improvement/Goal | 숨김 | 숨김 | 숨김 | 숨김 | - | - | - | - |
| SCP_PRDN_PLAN_REF_ST_YM | SCP_PRDN_PLAN_REF_ST_YM | - | - | - | - | 숨김 | 숨김 | 숨김 | 숨김 |
| SCP_PRDN_PLAN_REF_END_YM | SCP_PRDN_PLAN_REF_END_YM | - | - | - | - | 숨김 | 숨김 | 숨김 | 숨김 |
| 표시 합계 | | 26 | 30 | 25 | 27 | 21 | 22 | 21 | 22 |

- MEASURE 와 MEASURE_NAME 라벨이 "Level 2" 로 같고, MEASURE_GROUP 과 MEASURE_GROUP_NAME 라벨이 "Level 1" 로 같음. MergeKeyColumns 병합 대상임.
- SCP_PRDN_PLAN_REF_ST_YM, SCP_PRDN_PLAN_REF_END_YM 은 숨김이지만 SetLockColumnsAll, SetLockColumnsOneRow 가 잠금 기준으로 읽음.

### 3-3. 측정 행 (SCM_MST_SHEET_MEASURE)

| 시트 | 측정 행 수 |
|---|---:|
| CURRENT_ASSEMBLY | 20 |
| CURRENT_ELTR | 20 |
| CUTOFF_MODEL_ASSEMBLY | 25 |
| CUTOFF_MODEL_ELTR | 20 |
| 1ST_CUTOFF_LINE_ASSEMBLY | 6 |
| 1ST_CUTOFF_LINE_ELTR | 6 |
| 2ND_CUTOFF_LINE_ASSEMBLY | 6 |
| 2ND_CUTOFF_LINE_ELTR | 6 |

측정 코드 목록과 편집 가능 여부는 dbmeta_dbo_SCM_MST_SHEET_MEASURE.csv 확인 필요.

## 4. 시트 연결 규칙

- grid_effective 연결 규칙 값은 8개 시트 '메타 정의만, 코드 미참조(미사용 가능)'.
- 코드는 CreateSpread:1587 에서 `this._SHEETS` 키로 AddSheet 하고, SetQueryInfoGet:3037 에서 `_sheet_name` 으로 SP 를 고름. 시트 이름 8개와 SP 접미사 8개가 일치하므로 폐기 후보로 보지 않음. `_SHEETS` 키 원문 확인 필요.
- 한 번에 1개 시트만 Visible (InitSpread:1629).
- ASSEMBLY 4시트와 ELTR 4시트로 나뉨. ELTR 시트는 BASIC_NICK_NAME 추가, NICK_NAME 라벨 "Model".

=== FILE: oracle_migration.md ===
# SCP0106 Oracle 전환 분석

## 1. 호출 SP 인벤토리

| SP | 호출 위치 | 구분 | 쓰기 대상 | 읽기 대상 (임시 테이블 제외) |
|---|---|---|---|---|
| SCP0104_GET_SPREAD_TITLE | GetSpdTitle:1601 | 헤더 타이틀 조회 | 없음 | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_SYS_CALENDAR_M, FN_SCP0104_GET_SPREAD_TITLE |
| SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY | SetQueryInfoGet:3037 | 조회 | 없음 | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_SHEET_MEASURE, SCP_MST_CAPA_LINE, SCM_MST_OPERATION_SN, SCM_ADM_LOOKUP_MASTER, SCP_MST_CAPA_LOSS_PLAN_MDL_V, SCM_SYS_CALENDAR_M, FN_SCP0104_GET_SPREAD_TITLE |
| SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR | SetQueryInfoGet:3037 | 조회 | 없음 | SCP_MST_CAPA_ELTR_LINE, SCM_MST_EQUIPMENT_SN, SCM_MMD_EQPT_PRDT_SPEED_SN, SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_V, SCP_MST_FINAL_ITEM, SCM_MST_ITEM_SN, FN_SCM0002_GET_CAPA_ITEM_POPUP |
| SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY | SetQueryInfoGet:3037 | 조회 | 없음 | SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF |
| SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ELTR | SetQueryInfoGet:3037 | 조회 | 미추출 | 미추출, 확인 필요 |
| SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ASSEMBLY | SetQueryInfoGet:3037 | 조회 | 미추출 | 미추출, 확인 필요 |
| SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ELTR | SetQueryInfoGet:3037 | 조회 | 미추출 | 미추출, 확인 필요 |
| SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ASSEMBLY | SetQueryInfoGet:3037 | 조회 | 미추출 | 미추출, 확인 필요 |
| SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ELTR | SetQueryInfoGet:3037 | 조회 | 미추출 | 미추출, 확인 필요 |
| SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY | SetQueryInfoSaveModel:3078 | 저장 | MERGE SCP_MST_CAPA_LOSS_PLAN_MDL, INSERT SCM_SYS_LOG_BATCH | SCM_ARR_SPL_CNT |
| SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ELTR | SetQueryInfoSaveModel:3078 | 저장 | MERGE SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL | 확인 필요 |
| SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY | SetQueryInfoSaveLine:3277 | 저장 | MERGE SCP_MST_CAPA_LOSS_PLAN_LN, MERGE SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF, INSERT SCM_SYS_LOG_BATCH | SCP_MST_CAPA_LOSS_PLAN_LN, SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF, SCM_ARR_SPL_CNT |
| SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ELTR | SetQueryInfoSaveLine:3277 | 저장 | MERGE SCP_MST_CAPA_ELTR_LOSS_PLAN_LN, MERGE SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_CUTF | SCP_MST_CAPA_ELTR_LOSS_PLAN_LN, SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_CUTF |

- 객체 귀속은 추출 목록의 EXEC 다음 첫 등장 기준임. 두 SP 가 같은 객체를 쓰면 앞 SP 에만 적혀 있음. SP별 원문 대조 필요.

## 2. EXEC 체인

| 시작 SP | 내부 EXEC |
|---|---|
| SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY, _ELTR | PR_SCM_SYS_LOG_BATCH → SCM_SYS_LOG_BATCH INSERT |
| SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY, _ELTR | PR_SCM_SYS_LOG_BATCH → SCM_SYS_LOG_BATCH INSERT |
| SCP0104_GET_SPREAD_TITLE | FN_SCP0104_GET_SPREAD_TITLE 참조 |
| 조회 SP 3종 (추출분) | FN_SCP0104_GET_SPREAD_TITLE, FN_SCM0002_GET_CAPA_ITEM_POPUP 참조 |

## 3. 저장 SP 처리 순서 (임시 테이블 기준)

모델 저장 (ASSEMBLY 기준, ELTR 은 테이블명에 ELTR 추가):

1. #T_SCP0106_DATE_COLUMNS, #T_SCP0106_DATE_VALUES_TEMP, #T_SCP0106_DATE_VALUES 에 날짜 컬럼과 값 분해 (STRING_SPLIT, SCM_ARR_SPL_CNT)
2. #T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_TEMP → _RAW → _MDL 적재, DELETE 정리
3. _MDL_BASE 적재 뒤 SCP_MST_CAPA_LOSS_PLAN_MDL MERGE
4. PR_SCM_SYS_LOG_BATCH 로그

라인 저장:

1. 1~2 단계 같음
2. #T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_LN 에 SCP_MST_CAPA_LOSS_PLAN_LN 현재 값 결합
3. _MDL_RAW_1, _SCP_PROD_PLAN, _SCP_PROD_PLAN_DDN 적재. SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF 읽음
4. SCP_MST_CAPA_LOSS_PLAN_LN MERGE, SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF MERGE
5. PR_SCM_SYS_LOG_BATCH 로그

## 4. 공통코드 분기

| 엔드포인트 | code | 프로시저 | 테이블 |
|---|---|---|---|
| biz:CommonData.CommonDataList | LookupCommon | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| biz:CommonData.YesOrNo | YesOrNo | 확인 필요 | 확인 필요 |

- RefreshOperation:1420 이 LookupCommon 으로 Operation 목록을 읽음. LOOKUP_TYPE 값 확인 필요.
- SCM_ADM_LOOKUP_MASTER_DETAIL 에 SCP0106 값 행 8건 있음 (dbmeta_dbo_SCM_ADM_LOOKUP_MASTER_DETAIL.csv).

## 5. FoxQuery 미등록, 직접 호출

| 줄 | 값 | 상태 |
|---:|---|---|
| 3172 | `SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE` | 주석 처리됨. FoxQuery 미등록. 전환 대상 아님 |

- 화면 코드의 SQL 직접 호출 0건.
- SP 내부 직접 호출은 PR_SCM_SYS_LOG_BATCH 1종.

## 6. Oracle 전환 확인 포인트

| 번호 | 항목 | 대상 SP | 근거 |
|---:|---|---|---|
| 1 | STRING_SPLIT 제거. 금지 키워드 ⑩ 해당 | GET 추출분, SAVE 4종 | REF:STRING_SPLIT |
| 2 | 동적 SQL 피벗. 날짜 컬럼 수만큼 칸이 늘어남. Oracle 칸 1000 한도 점검 필요 | GET CURRENT_ASSEMBLY, CURRENT_ELTR, CUTOFF_MODEL_ASSEMBLY | DYNAMIC@ 3건 |
| 3 | 임시 테이블 → GTT 또는 WITH 절. 조회 3종 추출분 #TBL 24종, 저장 4종 #T_ 22종 | GET, SAVE | INSERT:# 목록 |
| 4 | MERGE 문 Oracle 문법 변환. 대상 테이블 6개 | SAVE 4종 | MERGE: 목록 |
| 5 | 배열 문자열 분해 SCM_ARR_SPL_CNT 의 Oracle 대응 함수 확인 필요 | SAVE 4종 | REF:SCM_ARR_SPL_CNT |
| 6 | FN_SCP0104_GET_SPREAD_TITLE, FN_SCM0002_GET_CAPA_ITEM_POPUP 이관 여부 확인 필요 | GET, SCP0104_GET_SPREAD_TITLE | REF: 목록 |
| 7 | 뷰 SCP_MST_CAPA_LOSS_PLAN_MDL_V, SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_V 이관 여부 확인 필요 | GET | SELECT: 목록 |
| 8 | 미추출 조회 SP 5종 원문 확보 필요 | CUTOFF_MODEL_ELTR, 1ST/2ND_CUTOFF_LINE 4종 | endpoints.csv |
| 9 | 저장 결과 result_code, result_cnt 반환 형식 유지 | SAVE 4종 | AfterSaveData |
| 10 | SCP0104_GET_SPREAD_TITLE 은 SCP0104 화면과 공용. 이미 전환된 PKG 재사용 여부 확인 필요 | SCP0104_GET_SPREAD_TITLE | SP 이름 |

## 7. 난이도 근거

| 대상 | 사실 | 판정 |
|---|---|---|
| 조회 SP 8종 | 동적 SQL 3건 확인, 임시 테이블 24종, 뷰 2종, 함수 2종 | 상 |
| 저장 SP 4종 | STRING_SPLIT, 임시 테이블 22종, MERGE 6건, 로그 SP 호출 | 상 |
| SCP0104_GET_SPREAD_TITLE | 테이블 2개, 함수 1개 | 하 |
| 공통코드 | UP_FX_GetCommonDataList 공용 | 하 |

=== FILE: tobe_design.md ===
# SCP0106 TO-BE 설계 입력

## 1. 조회조건

| 순서 | 컨트롤 | 라벨 원문 | 형태 | 값 읽는 메서드:줄 | 변경 시 동작 (AS-IS) |
|---:|---|---|---|---|---|
| 1 | cboDivision | 확인 필요 | 단일 선택 | getDivision:229 | Operation 목록, 시트 헤더 다시 읽음 |
| 2 | cboVersion | Plan Month | 단일 선택 | 확인 필요 | Operation 목록, 시트 헤더 다시 읽음 |
| 3 | cboVersionSeq | Version | 단일 선택 | 확인 필요 | Operation 목록, 시트 헤더 다시 읽음 |
| 4 | txtPlanType | 확인 필요 | 읽기 전용 | RefreshPlanType:1237 | `_plan_type` 표시 |
| 5 | cboProgressStatus | Status | 단일 선택 | GetCurrVersionProgessStatus (PROG_STAT) | cboSheetType 변경 처리 호출 |
| 6 | cboSheetType | Status | 단일 선택 | 확인 필요 | Operation 목록, 시트 헤더 다시 읽음 |
| 7 | rgrpDivisionType | 확인 필요 | 라디오 | 확인 필요 | Operation 목록, 시트 헤더 다시 읽음 |
| 8 | clbSite | Site | 다중 선택 | getSite:623 | Operation 목록 다시 읽음 |
| 9 | clbPlant | Plant | 다중 선택 | getPlant:661 | Operation 목록 다시 읽음 |
| 10 | clbFactory | Building | 다중 선택 | getFactory:685 | Operation 목록 다시 읽음 |
| 11 | clbLine | Line | 다중 선택 | getLine:709 | Operation 목록 다시 읽음 |
| 12 | clbOperation | Operation | 다중 선택 | getOperation:733 | 엔드포인트 호출 없음 |
| 13 | clbElectrodeType | Line Type | 다중 선택 | getElectrodeType:781 | 확인 필요 |
| 14 | txtItem + btnItemId | Basic Nickname (ELTR 기준 라벨 변경) | 텍스트 + 팝업 | btnItem_Click:4343 | 팝업 선택값을 txtItem 에 넣음 |
| 15 | chkShowRate | Show Rate Columns | 체크, 기본 true | 확인 필요 | 비율 컬럼 표시 전환. 연결 메서드 확인 필요 |

- 컨트롤 순서는 controls.csv 선언 순서가 아님. 화면 배치 순서는 Designer.cs Location 확인 필요.
- 다중 선택 7종은 GetCheckedListValueNone 으로 CODE 값을 문자열로 만듦.

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 호출 | TO-BE API 후보 |
|---|---|---|
| 화면 열기 | Operation 목록 (CommonDataList LookupCommon), 시트 헤더 (SCP0104_GET_SPREAD_TITLE) | 공통코드 API, 헤더 타이틀 API |
| 조회 조건 변경 7종 | RefreshOperation, BeforeFindData | 공통코드 API 재호출, 헤더 타이틀 API 재호출 |
| btnColumn 클릭 | BeforeFindData → RefreshSheetHeader | 헤더 타이틀 API |
| 조회 | 시트별 GET SP 8종 중 1개 | 조회 API 1개 + 시트 구분 파라미터, PKG 안에서 8종 분기 |
| 저장 | 모델 저장 SP 또는 라인 저장 SP, ASSEMBLY/ELTR 구분 | 저장 API 1개 + 시트 구분, 구분값으로 PKG 분기. 모델/라인 호출 조건 확인 필요 |
| 편집 모드 전환 | EditButton. 날짜, PFRSLT_QTY, BASE_QTY 폭 140/80 | FE 처리. API 없음 |
| 품목 팝업 | btnItem_Click → ShowItem:4312 LookupService | 품목 팝업 공용 컴포넌트. 대상 API 확인 필요 |
| 셀 키 입력 | spdMain_KeyDown | FE 처리. 키 동작 확인 필요 |

- 측정값 계산 (PROD_CAPA_M, PROD_CAPA_D, THRY_CAPA_D, TEEP, PROD_OP_RT, *_RT 19종, SCP_PROD_PLAN, SCP_PROD_PLAN_DDN) 은 AssemblyUtils.cs, EltrUtils.cs 클라이언트 클래스에 있음. FE 이관과 DB 이관 중 위치 결정 필요.

## 3. 시트 변형 요약

| 축 | 값 | 화면 차이 |
|---|---|---|
| ASSEMBLY / ELTR | 4시트씩 | ELTR 에 BASIC_NICK_NAME 추가, NICK_NAME 라벨 "Model", OPERATION_NAME 필수 → 기본 |
| CURRENT | CA 26, CE 30 컬럼 | PFRSLT_QTY, BASE_QTY 표시. CA 만 DAY_CNT_BASE, CE 만 EQUIPMENT_NAME, ITEM_CNT, LINE_IDX |
| CUTOFF_MODEL | MA 25, ME 27 컬럼 | MA 의 MEASURE_NAME 기본. 측정 행 MA 25, ME 20 |
| 1ST / 2ND_CUTOFF_LINE | 21, 22 컬럼 | IDX, LINE_IDX 표시. SCP_PRDN_PLAN_REF_ST_YM, END_YM 숨김. 측정 행 6 |
| division 14종 | 40 ~ EE_UC | 컬럼 수 차이 없음 |

## 4. 권한 (C/R/U/D) 사실

| 구분 | 사실 |
|---|---|
| R | FindButton → 조회 SP 8종 |
| C/U | SaveButton → 저장 SP 4종. 4종 모두 MERGE 라 등록과 수정이 같은 호출임 |
| D | 삭제 SP 없음. 저장 SP 안 DELETE 는 임시 테이블 대상임 |
| 편집 | EditButton 으로 편집 모드 전환. 잠금 기준 SCP_PRDN_PLAN_REF_ST_YM, SCP_PRDN_PLAN_REF_END_YM, PROG_STAT |
| 메뉴 권한 메타 | TB_FX_GroupMenuAuth 5행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행. 그룹별 C/R/U/D 값 미확인 |
| 조회 조건 저장 | TB_FX_SearchCondition 12행, TB_FX_Favorite 4행, SCM_MST_TITLESET_USER 244행 |

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | `_SHEETS` 키 목록, `_sheet_name` 결정 조건 |
| 2 | `_division_type_name` 결정 조건. rgrpDivisionType 항목 값 |
| 3 | 저장 시 모델 SP, 라인 SP 호출 조건 |
| 4 | cboDivision, txtPlanType, rgrpDivisionType, btnColumn 라벨 원문 |
| 5 | cboProgressStatus 와 cboSheetType 라벨이 "Status" 로 같음. TO-BE 라벨 결정 필요 |
| 6 | 측정값 계산식 원문과 이관 위치 |
| 7 | 조회 SP 5종 원문 (CUTOFF_MODEL_ELTR, 1ST_CUTOFF_LINE_ASSEMBLY, 1ST_CUTOFF_LINE_ELTR, 2ND_CUTOFF_LINE_ASSEMBLY, 2ND_CUTOFF_LINE_ELTR) |
| 8 | `biz:CommonData.YesOrNo` 사용처 |
| 9 | TB_FX_GroupMenuAuth 5행 권한 값 |
| 10 | spdMain_KeyDown, chkShowRate_CheckedChanged, clbOperation_SelectedIndexChanged 처리 내용 |

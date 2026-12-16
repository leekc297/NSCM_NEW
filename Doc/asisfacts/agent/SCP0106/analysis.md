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

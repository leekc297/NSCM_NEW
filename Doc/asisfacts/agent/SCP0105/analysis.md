# SCP0105 CAPA Speed Plan AS-IS 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0105 |
| 도메인 | SCP |
| 클래스 | SCP0105_CAPA_Speed_Plan |
| Form Text | "SCP0105_CAPA_Speed_Plan" (Designer.cs:1010) |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0105_CAPA_Speed_Plan\SCP0105_CAPA_Speed_Plan.csproj |
| .sln 등록 | 미등록 (files.csv sln_registered=N), current 로 취급함 |

### 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | Properties\AssemblyInfo.cs | 37 |
| current | SCP0105_CAPA_Speed_Plan.cs | 3178 |
| current | SCP0105_CAPA_Speed_Plan.Designer.cs | 1096 |
| shared | 없음 | |
| legacy | 없음 | |

## 2. 엔드포인트 원문 (4건)

```
biz:CommonData.YesOrNo
SCP.SCP0104_GET_SPREAD_TITLE
SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY|SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR
SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY|SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR
```

## 3. 기능 흐름 (진입점 → 메서드 → 엔드포인트)

| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 |
|---|---|---:|---|---|
| FindButton | FindButton > FindData > FindDataMain > SetQueryInfoGet | 2238 | SCP.SCP0105_GET_CAPA_SPEED_PLAN_{_sheet_name} (후보 4건) | MATCH_PATTERN |
| SaveButton | SaveButton > SaveData > SaveDataMain > SetQueryInfoSave | 2273 | SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_{_division_type_name} (후보 2건) | MATCH_PATTERN |
| SaveButton | SaveButton > SaveData > SaveDataMain > SetQueryInfoGet | 2238 | SCP.SCP0105_GET_CAPA_SPEED_PLAN_{_sheet_name} (후보 4건) | MATCH_PATTERN |
| `Form_Load` (this.Load) | Form_Load > CreateSpread > RefreshSheetHeader > GetSpdTitle | 1316 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH |
| `btnColumn_Click` | btnColumn_Click > BeforeFindData > RefreshSheetHeader > GetSpdTitle | 1316 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH |
| `cboDivision_SelectedIndexChanged` | cboDivision_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | 1316 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH |
| `cboVersion_SelectedIndexChanged` | cboVersion_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | 1316 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH |
| `cboVersionSeq_SelectedIndexChanged` | cboVersionSeq_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | 1316 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH |
| `cboProgressStatus_SelectedIndexChanged` | cboProgressStatus_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | 1316 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH |
| `rgrpDivisionType_SelectedIndexChanged` | rgrpDivisionType_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | 1316 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH |
| 진입점 미연결 | <field:dtYesOrNo> | 74 | biz:CommonData.YesOrNo | BIZ_MATCH |

- 저장 경로에서 SetQueryInfoSave(2273)와 SetQueryInfoGet(2238)이 함께 잡힘. 저장 뒤 재조회 여부, 호출 순서는 확인 필요
- 조회 조건 변경 이벤트 6건과 btnColumn_Click 은 BeforeFindData 를 거쳐 헤더를 다시 그림(RefreshSheetHeader). 데이터 조회 SP 는 이 경로에서 호출되지 않음
- clbSite, clbPlant, clbFactory, clbLine, clbOperation 변경 이벤트와 SpdMain_CellClick, btnItem_Click, _defaultDataModel_Changed 는 엔드포인트 경로가 추출되지 않음

## 4. 엔드포인트 표

| 엔드포인트 | 상태 | 호출 수 | SP | 참조 테이블 (영구 객체만) |
|---|---|---:|---|---|
| biz:CommonData.YesOrNo | BIZ_MATCH | 1 | 없음 (Data.Common[case Type.YesOrNo] > Data.CallBizData) | 확인 필요 |
| SCP.SCP0104_GET_SPREAD_TITLE | MATCH | 1 | SCP0104_GET_SPREAD_TITLE | FN_SCP0104_GET_SPREAD_TITLE, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_SYS_CALENDAR_M |
| SCP.SCP0105_GET_CAPA_SPEED_PLAN_* (4건) | MATCH_PATTERN | 1 | SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY, SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR, SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY | SCM_MST_SHEET_MEASURE, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_ADM_LOOKUP_MASTER, SCP_MST_CAPA_LINE, SCP_MST_CAPA_LINE_MDL, SCM_MST_OPERATION_SN, SCM_SITE_HIERARCHY_CPS_V_SN, SCM_SITE_HIERARCHY_V_SN, SCP_MST_CAPA_SPEED_PLAN_V, SCP_MST_CAPA_SPEED_PLAN_CUTF, SCM_SYS_CALENDAR_M, SCP_MST_FINAL_ITEM, SCM_MST_ITEM_SN, SCP_MST_CAPA_ELTR_LINE, SCP_MST_CAPA_ELTR_LINE_MDL, SCP_MST_CAPA_DUMMY_CODE, SCP_MST_CAPA_ELTR_SPEED_PLAN_V, SCP_MST_CAPA_ELTR_SPEED_PLAN_CUTF, SCM_DNM_EQP_SPED_MMLY, SCP_MST_MDL_EQP_SPED, SCP_MST_CAPA_LINE_ASSIGN_CUTF |
| SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_* (2건) | MATCH_PATTERN | 1 | SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY, SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR | SCP_MST_CAPA_SPEED_PLAN (SELECT, MERGE), SCM_SYS_LOG_BATCH (INSERT), SCP_MST_CAPA_LINE_SOP, SCP_MST_CAPA_SPEED_PLAN_V, SCP_MST_CAPA_LOSS_PLAN_MDL |

- 조회 키 후보 4건 중 SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR 는 SP 매칭 결과에 없음. 확인 필요
- 저장 키 참조 객체 목록에 EXEC:SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR 표지가 없음. ELTR 저장 SP 참조 객체 미추출
- 주석 처리된 호출 0건

## 5. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 위치 | 연산 |
|---|---|---|---|---|
| this.btnColumn | Click | `btnColumn_Click` | Designer InitializeComponent:661 | += |
| this | Load | `Form_Load` | .ctor:870 | += |
| this.cboDivision | SelectedIndexChanged | `cboDivision_SelectedIndexChanged` | InitEvent:1403 | += |
| this.cboVersion | SelectedIndexChanged | `cboVersion_SelectedIndexChanged` | InitEvent:1404 | += |
| this.cboVersionSeq | SelectedIndexChanged | `cboVersionSeq_SelectedIndexChanged` | InitEvent:1405 | += |
| this.cboProgressStatus | SelectedIndexChanged | `cboProgressStatus_SelectedIndexChanged` | InitEvent:1406 | += |
| this.clbSite | SelectedIndexChanged | `clbSite_SelectedIndexChanged` | InitEvent:1407 | += |
| this.clbPlant | SelectedIndexChanged | `clbPlant_SelectedIndexChanged` | InitEvent:1408 | += |
| this.clbFactory | SelectedIndexChanged | `clbFactory_SelectedIndexChanged` | InitEvent:1409 | += |
| this.clbLine | SelectedIndexChanged | `clbLine_SelectedIndexChanged` | InitEvent:1410 | += |
| this.clbOperation | SelectedIndexChanged | `clbOperation_SelectedIndexChanged` | InitEvent:1411 | += |
| this.spdMain | CellClick | `SpdMain_CellClick` | InitEvent:1413 | += |
| this.btnItemId | Click | `btnItem_Click` | InitEvent:1415 | += |
| this.rgrpDivisionType | SelectedIndexChanged | `rgrpDivisionType_SelectedIndexChanged` | InitEvent:1417 | += |
| _defaultDataModel | Changed | `_defaultDataModel_Changed` | AfterFindData:2068 | -= |
| _defaultDataModel | Changed | `_defaultDataModel_Changed` | AfterFindData:2071 | += |

- clbElectrodeType 에 연결된 이벤트 없음
- AfterFindData 에서 _defaultDataModel_Changed 를 해제(2068) 후 다시 연결(2071)함

## 6. Grid 구성 방식

구성 방식: `META(프레임워크) (+코드 표시/라벨 변경)`

- 시트 2개(ASSEMBLY, ELTR)를 CreateSpread 에서 AddSheet 로 생성함(1302, 1303)
- 컬럼은 RefreshSheetHeader:1359 SetSheetHeaderColumnSCP 가 SCM_MST_SHEET_COLUMNS 메타로 생성함. 컬럼 헤더 행 수 3
- 헤더 제목은 RefreshSheetHeader:1357 GetSpdTitle 이 SCP.SCP0104_GET_SPREAD_TITLE 로 받음(COLUMN_NAME, SORT_ORDER_NO)
- InitSpread:1343 에서 _sheet_idx 와 같은 시트만 Visible 처리함
- RefreshColumnsVisible:1392 에서 이름에 "_ASSIGN_PRIORITY" 가 들어간 컬럼은 Resizable = false 처리함
- RefreshColumnsVisible:1396 SetVisibleSheetColumn(_si, this.IsEditMode, null) 호출함
- ChangeColumnNameToCodeName:896, 901 은 DataTable 컬럼명을 CODE, NAME 으로 바꿈

### division별 차이

| 시트 | 메타 표시 컬럼 | 필수 | 기본 | 숨김 | division 14종 차이 |
|---|---:|---:|---:|---:|---|
| ASSEMBLY | 31 | 4 | 27 | 1 (MEASURE_COLOR) | 없음 |
| ELTR | 29 | 2 | 27 | 2 (ELTR_TP_NM_EN, MEASURE_COLOR) | 없음 |

- division 14종: 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC
- SCM_MST_SHEET_MEASURE: ASSEMBLY 6행, ELTR 1행. division 차이 없음
- SP 실행 결과 대조 28건(시트 2 × division 14)에서 차이 1680건(grid_diff.csv). SP가 만드는 날짜 컬럼이 메타에 없어 생긴 차이 포함함
- 분기 조건 판단불가 0건

## 7. 확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | _sheet_name 값(CURRENT_/1ST_CUTOFF_ 와 ASSEMBLY/ELTR 조합) 결정 로직 | SetQueryInfoGet:2238, matches=4 |
| 2 | _division_type_name 값 결정 로직, rgrpDivisionType 과 관계 | SetQueryInfoSave:2273, matches=2 |
| 3 | SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR SP 존재 여부 | sp_or_sql 에 3건만 있음 |
| 4 | SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR 참조 객체 | objects 에 EXEC 표지 없음 |
| 5 | 저장 후 SetQueryInfoGet 호출 순서 | flow.csv SaveButton 경로 2건 |
| 6 | cboDivision, cboVersion, cboVersionSeq, cboProgressStatus 콤보 데이터 출처 | 엔드포인트 미추출 |
| 7 | clbSite~clbOperation, clbElectrodeType 목록 데이터 출처 | 엔드포인트 미추출, GetCheckedListValueNone 7곳만 확인함 |
| 8 | SpdMain_CellClick, btnItem_Click 동작 | btnItem_Click:3162 txtItem.Text = nicknames, ShowItem:3130 LookupService.Init 확인함. 팝업 데이터 출처 미추출 |
| 9 | SaveButton:2034 SaveData 가 PersonalSettingPopup.SaveData 로 해석된 것 | 이름 충돌로 잘못 해석된 건인지 확인 필요 |
| 10 | dtYesOrNo(74) 사용처 | 진입점 미연결 |
| 11 | GetCurrVersionProgessStatus:1061 PROG_STAT 조회 출처 | 엔드포인트 미추출 |
| 12 | fpSpread1, usrLayoutControl1 배치 위치 | parent 값 없음 |

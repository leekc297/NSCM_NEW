=== FILE: analysis.md ===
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

=== FILE: source_links.md ===
# SCP0105 소스 링크

기준 경로: AS-IS 소스 루트 상대 경로 `06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L74) | <field:dtYesOrNo> | 74 | biz:CommonData.YesOrNo (진입점 미연결) |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1316) | GetSpdTitle | 1316 | SCP.SCP0104_GET_SPREAD_TITLE |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L2238) | SetQueryInfoGet | 2238 | SCP.SCP0105_GET_CAPA_SPEED_PLAN_{_sheet_name} (후보 4건) |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L2273) | SetQueryInfoSave | 2273 | SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_{_division_type_name} (후보 2건) |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.Designer.cs#L661) | InitializeComponent | 661 | btnColumn.Click += btnColumn_Click |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L870) | .ctor | 870 | this.Load += Form_Load |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1403) | InitEvent | 1403 | cboDivision.SelectedIndexChanged |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1404) | InitEvent | 1404 | cboVersion.SelectedIndexChanged |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1405) | InitEvent | 1405 | cboVersionSeq.SelectedIndexChanged |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1406) | InitEvent | 1406 | cboProgressStatus.SelectedIndexChanged |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1407) | InitEvent | 1407 | clbSite.SelectedIndexChanged |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1408) | InitEvent | 1408 | clbPlant.SelectedIndexChanged |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1409) | InitEvent | 1409 | clbFactory.SelectedIndexChanged |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1410) | InitEvent | 1410 | clbLine.SelectedIndexChanged |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1411) | InitEvent | 1411 | clbOperation.SelectedIndexChanged |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1413) | InitEvent | 1413 | spdMain.CellClick += SpdMain_CellClick |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1415) | InitEvent | 1415 | btnItemId.Click += btnItem_Click |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1417) | InitEvent | 1417 | rgrpDivisionType.SelectedIndexChanged |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L2068) | AfterFindData | 2068 | _defaultDataModel.Changed -= _defaultDataModel_Changed |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L2071) | AfterFindData | 2071 | _defaultDataModel.Changed += _defaultDataModel_Changed |

## 3. Grid 정의 코드

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L896) | ChangeColumnNameToCodeName | 896 | ColumnName = "CODE" |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L901) | ChangeColumnNameToCodeName | 901 | ColumnName = "NAME" |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1302) | CreateSpread | 1302 | AddSheet(spdMain, SHEETS.ASSEMBLY, SHEETS.ASSEMBLY, 3, 1, 35) |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1303) | CreateSpread | 1303 | AddSheet(spdMain, SHEETS.ELTR, SHEETS.ELTR, 3, 1, 35) |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1343) | InitSpread | 1343 | spdMain.Sheets[i].Visible = (i == this._sheet_idx) |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1346) | InitSpread | 1346 | GetSheetInfo(spdMain.Name, _sheet_idx) |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1350) | InitSpread | 1350 | InitSheet(this._sheet_idx) |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1352) | InitSpread | 1352 | ChangeSheet(this._sheet_idx) |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1357) | RefreshSheetHeader | 1357 | GetSpdTitle |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1359) | RefreshSheetHeader | 1359 | SetSheetHeaderColumnSCP(_si, 3, refreshAllColumn, _fixed_column_name) |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1392) | RefreshColumnsVisible | 1392 | "_ASSIGN_PRIORITY" 컬럼 Resizable = false |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1396) | RefreshColumnsVisible | 1396 | SetVisibleSheetColumn(_si, this.IsEditMode, null) |
| [Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.Designer.cs#L967) | InitializeComponent | 967~970 | 헤더 스타일 ColumnHeaderDefaultEnhanced, NoteIndicatorColor Red |

## 4. 메타·데이터 컬럼 읽기

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L225) | getDivision | 225 | GetCheckedListValueNone (CODE) |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L361) | getSite | 361 | GetCheckedListValueNone (CODE) |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L399) | getPlant | 399 | GetCheckedListValueNone (CODE) |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L423) | getFactory | 423 | GetCheckedListValueNone (CODE) |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L447) | getLine | 447 | GetCheckedListValueNone (CODE) |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L471) | getOperation | 471 | GetCheckedListValueNone (CODE) |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L519) | getElectrodeType | 519 | GetCheckedListValueNone (CODE) |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1061) | GetCurrVersionProgessStatus | 1061 | dtProgressStatusCurr.Rows[0]["PROG_STAT"] |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1161) | RefreshLine | 1161~1190 | _dt.Rows[i] CODE, SEQ1, SEQ2 |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L2034) | SaveButton | 2034 | SaveData 호출 |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L2162) | AfterSaveData | 2162 | result.Tables[0].Rows[0]["result_code"] |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L2165) | AfterSaveData | 2165 | result.Tables[0].Rows[0]["result_cnt"] |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L3130) | ShowItem | 3130 | LookupService.Init (USER_ID) |

## 5. 런타임 속성 변경

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L1046) | RefreshPlanType | 1046 | txtPlanType.Text = _plan_type |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L2478) | SetVisibleElectrodeType | 2478 | lciItem.Text = ItemNames.NICK_NAME |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L2485) | SetVisibleElectrodeType | 2485 | lciItem.Text = ItemNames.MODEL |
| [SCP0105_CAPA_Speed_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0105_CAPA_Speed_Plan/SCP0105_CAPA_Speed_Plan.cs#L3162) | btnItem_Click | 3162 | txtItem.Text = nicknames |

=== FILE: web_components.md ===
# SCP0105 웹 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑

| AS-IS 컨트롤 | 유형 | 라벨 (LayoutControlItem.Text 원문) | 크기 | TO-BE 컴포넌트 | 비고 |
|---|---|---|---|---|---|
| cboDivision | UsrCombo | 확인 필요 (Division) | 148×20 | Wijmo ComboBox | 변경 시 헤더 재생성 |
| cboVersion | UsrCombo | "Plan Month" | 126×20 | Wijmo ComboBox | 변경 시 헤더 재생성 |
| cboVersionSeq | UsrCombo | "Version" | 87×20 | Wijmo ComboBox | 변경 시 헤더 재생성 |
| txtPlanType | TextBox | 확인 필요 (PlanType) | 37×21 | 읽기 전용 Input | Enabled=false, RefreshPlanType:1046 에서 _plan_type 표시 |
| cboProgressStatus | UsrCombo | "Status" | 100×20 | Wijmo ComboBox | 변경 시 헤더 재생성 |
| rgrpDivisionType | RadioGroup | 확인 필요 (lciDivisionType) | 292×24 | Radio 그룹 | 변경 시 헤더 재생성 |
| clbSite | UsrCheckedList | "Site" | 166×21 | Wijmo MultiSelect | |
| clbPlant | UsrCheckedList | "Plant" | 160×21 | Wijmo MultiSelect | |
| clbFactory | UsrCheckedList | "Building" | 246×21 | Wijmo MultiSelect | |
| clbLine | UsrCheckedList | "Line" | 265×21 | Wijmo MultiSelect | |
| clbOperation | UsrCheckedList | "Operation" | 133×21 | Wijmo MultiSelect | |
| clbElectrodeType | UsrCheckedList | "Line Type" | 133×21 | Wijmo MultiSelect | 이벤트 연결 없음 |
| txtItem | TextBox | "Basic Nickname" | 175×24 | Input + 팝업 버튼 | SetVisibleElectrodeType 에서 라벨을 ItemNames.NICK_NAME(2478), ItemNames.MODEL(2485)로 바꿈 |
| btnItemId | UsrButton | "layoutControlItem2" | 24×24 | 아이콘 버튼 | btnItem_Click, 결과를 txtItem 에 넣음(3162) |
| btnColumn | UsrButton | 확인 필요 (layoutControlItem1) | 24×24 | 아이콘 버튼 | btnColumn_Click, 헤더 재생성 |
| spdMain | FpSpread | | 1346×464 | Wijmo FlexGrid | 시트 2개(ASSEMBLY, ELTR) |
| fpSpread1 | FpSpread | | 1346×481 | 확인 필요 | parent 없음 |
| usrLayoutControl1 | UsrLayoutControl | | 657×184 | 확인 필요 | parent 없음 |
| usrConditionPanel1 | UsrConditionPanel | | 1346×110 | 조회조건 영역 | UsrPanelType = HidePanel |

## 2. 화면 배치

- SplitContainer 없음
- usrConditionPanel1 Dock=Top, 높이 110
- spdMain Dock=Fill, 높이 464
- 상(조회조건) : 하(Grid) = 110 : 464, 비율 19 : 81
- 조회조건 내부 layoutControlGroup2 크기 1346×116. 행 높이 32, 항목 폭 200~300
- VersionSeq 항목 크기 155×96. 세로 3행 차지 여부 확인 필요

## 3. 시트별 Grid 컬럼

division 14종(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 결과 같음. 코드 하드코딩 컬럼 없음. 날짜 컬럼은 SP가 생성하며 메타에 없음.

### ASSEMBLY (메타 32행, 표시 31)

| 컬럼 | 라벨 | 판정 |
|---|---|---|
| ELTR_LN_TP_CD | Line Type | 필수 |
| MEASURE_NAME | Measure | 필수 |
| NICK_NAME | Basic Nickname | 필수 |
| OPERATION_NAME | Operation Name | 필수 |
| BASE_EDITABLE_YN | BASE_EDITABLE_YN | 기본 |
| BASE_QTY | Base | 기본 |
| COMPANY_ID | Company | 기본 |
| DIVISION_ID | Div | 기본 |
| DUMMY_YN | Assign Dummy | 기본 |
| EDITABLE_YN | EDITABLE_YN | 기본 |
| ELTR_QTY | Base | 기본 |
| FACTORY_ID | Building | 기본 |
| FACTORY_NAME | Building Name | 기본 |
| IDX | IDX | 기본 |
| ITEM_ID | Model | 기본 |
| LINE_ID | Line | 기본 |
| LINE_NAME | Line Name | 기본 |
| MMS_CF | MMS_CF | 기본 |
| MSR_TP_CD | Measure | 기본 |
| NICK_NAME_DUMMY_YN | Dummy | 기본 |
| OPERATION_ID | Operation | 기본 |
| PFRSLT_QTY | Result | 기본 |
| PLANT_ID | Plant | 기본 |
| PLANT_NAME | Plant Name | 기본 |
| SITE_ID | Site | 기본 |
| SITE_NAME | Site Name | 기본 |
| SORT_ORDER_NO | SORT_ORDER_NO | 기본 |
| SPEED_UNIT_GROUP_SEQ | SPEED_UNIT_GROUP_SEQ | 기본 |
| UI_UPD_YN | Dummy | 기본 |
| VER_ID | Ver | 기본 |
| VER_SEQ | Seq | 기본 |
| MEASURE_COLOR | MEASURE_COLOR | 숨김 |

- 같은 라벨 3쌍: BASE_QTY, ELTR_QTY "Base" / MEASURE_NAME, MSR_TP_CD "Measure" / NICK_NAME_DUMMY_YN, UI_UPD_YN "Dummy"
- SCM_MST_SHEET_MEASURE 6행. Measure 값 목록 확인 필요

### ELTR (메타 31행, 표시 29)

| 컬럼 | 라벨 | 판정 |
|---|---|---|
| ITEM_ID | Model | 필수 |
| NICK_NAME | Nickname | 필수 |
| BASE_QTY | Base | 기본 |
| COMPANY_ID | Company | 기본 |
| DIVISION_ID | Div | 기본 |
| ELTR_LN_TP_CD | Equipment Type* | 기본 |
| EQUIPMENT_ID | Equipment | 기본 |
| EQUIPMENT_NAME | Equipment Name | 기본 |
| FACTORY_ID | Building | 기본 |
| FACTORY_NAME | Building Name | 기본 |
| IDX | IDX | 기본 |
| LINE_ID | Line | 기본 |
| LINE_NAME | Line Name | 기본 |
| MEASURE_NAME | Measure | 기본 |
| MMS_CF | MMS_CF | 기본 |
| MSR_TP_CD | Measure | 기본 |
| NICK_NAME_DUMMY_YN | Dummy | 기본 |
| OPERATION_ID | Operation | 기본 |
| OPERATION_NAME | Operation Name | 기본 |
| PFRSLT_QTY | Result | 기본 |
| PLANT_ID | Plant | 기본 |
| PLANT_NAME | Plant Name | 기본 |
| SITE_ID | Site | 기본 |
| SITE_NAME | Site Name | 기본 |
| SORT_ORDER_NO | SORT_ORDER_NO | 기본 |
| SPEED_UNIT_GROUP_SEQ | SPEED_UNIT_GROUP_SEQ | 기본 |
| UI_UPD_YN | Dummy | 기본 |
| VER_ID | Ver | 기본 |
| VER_SEQ | Seq | 기본 |
| ELTR_TP_NM_EN | Equipment Type* | 숨김 |
| MEASURE_COLOR | MEASURE_COLOR | 숨김 |

- SCM_MST_SHEET_MEASURE 1행
- ASSEMBLY 에 없고 ELTR 에만 있는 컬럼: EQUIPMENT_ID, EQUIPMENT_NAME, ELTR_TP_NM_EN
- ELTR 에 없고 ASSEMBLY 에만 있는 컬럼: BASE_EDITABLE_YN, DUMMY_YN, EDITABLE_YN, ELTR_QTY

### 코드 적용 규칙

- SetSheetHeaderColumnSCP 컬럼 헤더 3행, 고정 컬럼 기준 _fixed_column_name (값 확인 필요)
- 이름에 "_ASSIGN_PRIORITY" 가 들어간 컬럼 Resizable = false. 이 컬럼은 메타에 없어 SP 결과 컬럼으로 판단 필요
- SetVisibleSheetColumn 에 IsEditMode 전달함

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 생성 | 조회 키 후보 | 저장 키 후보 |
|---|---|---|---|---|
| ASSEMBLY | META+코드연결 | AddSheet 1302 | SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY, SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY | SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY |
| ELTR | META+코드연결 | AddSheet 1303 | SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR, SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR | SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR |

- 한 번에 1개 시트만 보임(InitSpread:1343, i == _sheet_idx)
- _sheet_idx 를 바꾸는 컨트롤은 확인 필요. rgrpDivisionType 변경이 RefreshSheetHeader 로 이어지는 것만 확인함
- 시트와 키 후보 대응은 키 이름 끝(ASSEMBLY, ELTR) 기준임. _sheet_name, _division_type_name 값 생성 로직 확인 필요

=== FILE: oracle_migration.md ===
# SCP0105 Oracle 전환 분석

## 1. 호출 SP 인벤토리

| SP | 호출 키 | 호출 지점 | 구분 |
|---|---|---|---|
| SCP0104_GET_SPREAD_TITLE | SCP.SCP0104_GET_SPREAD_TITLE | GetSpdTitle:1316 | 헤더 제목 조회 |
| SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY | SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY | SetQueryInfoGet:2238 | 조회 |
| SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR | SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR | SetQueryInfoGet:2238 | 조회 |
| SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY | SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY | SetQueryInfoGet:2238 | 조회 |
| SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR | SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR | SetQueryInfoGet:2238 | SP 매칭 없음, 확인 필요 |
| SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY | SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY | SetQueryInfoSave:2273 | 저장 |
| SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR | SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR | SetQueryInfoSave:2273 | 저장, 참조 객체 미추출 |

## 2. SP별 참조 객체

objects 목록은 중복을 뺀 순서 목록임. 두 SP가 함께 쓰는 객체는 먼저 나온 SP 아래에만 적음.

### SCP0104_GET_SPREAD_TITLE
- 함수: FN_SCP0104_GET_SPREAD_TITLE
- 테이블: SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_SYS_CALENDAR_M

### SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY
- 테이블·뷰 12개: SCM_MST_SHEET_MEASURE, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_MST_CAPA_LINE, SCM_MST_OPERATION_SN, SCM_ADM_LOOKUP_MASTER, SCP_MST_CAPA_LINE_MDL, SCM_SITE_HIERARCHY_CPS_V_SN, SCP_MST_CAPA_SPEED_PLAN_V, SCP_MST_CAPA_SPEED_PLAN_CUTF, SCM_SYS_CALENDAR_M, SCP_MST_FINAL_ITEM, SCM_MST_ITEM_SN
- 함수: FN_SCP0104_GET_SPREAD_TITLE, FN_SCM0002_GET_CAPA_ITEM_POPUP, STRING_SPLIT
- 임시 테이블 18개: #TBLSCP0105_DATE_COLS, #TBLSCP0105_MEASURE, #TBLSCP0105_OPERATION_ELECTRODE_TYPE, #TBLSCP0105_SPEED_UNIT_ALL, #TBLSCP0105_SPEED_UNIT_GROUP_MSR, #TBLSCP0105_SPEED_UNIT_GROUP, #TBLSCP0104_CODE_ALL, #TBLSCP0104_SITE, #TBLSCP0104_COMPANY, #TBLSCP0104_PLANT, #TBLSCP0104_FACTORY, #TBLSCP0104_LINE, #TBLSCP0104_OPERATION, #TBLSCP0105_OERATION_LN_TP, #TBLSCP0105_OERATION, #TBLSCP0105_LN_TP, #TBLSCP0105_DUMMY_CODE_NICK_NAME, #TBLSCP0105_RAW
- 동적 SQL 있음 (DYNAMIC@SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY)

### SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR (추가로 나온 객체)
- 테이블·뷰: SCP_MST_CAPA_ELTR_LINE, SCP_MST_CAPA_ELTR_LINE_MDL, SCM_SITE_HIERARCHY_V_SN, SCP_MST_CAPA_DUMMY_CODE, SCP_MST_CAPA_ELTR_SPEED_PLAN_V, SCP_MST_CAPA_ELTR_SPEED_PLAN_CUTF
- 함수: FN_SCP0105_GET_CAPA_MEASURE
- 임시 테이블: #TBLSCP0105_EQP, #TBLSCP_NICKNAME_ELTR, #TBLSCP0105_DUMMY_CODE_ITEM_ID
- 동적 SQL 있음 (DYNAMIC@SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR)

### SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY (추가로 나온 객체)
- 테이블: SCM_DNM_EQP_SPED_MMLY, SCP_MST_MDL_EQP_SPED, SCP_MST_CAPA_LINE_ASSIGN_CUTF
- 임시 테이블: #TBLSCP0105_CHECK_CAPA_SPEED_PLAN_BY_ASSIGN_RESULT, #TBLSCP0105_CHECK_CAPA_SPEED_PLAN_BY_ASSIGN_BASE, #TBLSCP0105_CHECK_CAPA_SPEED_PLAN_BY_ASSIGN_BASE_UI_UPD_YN, #TBLSCP0105_SCP_MST_CAPA_LINE_ASSIGN
- 동적 SQL 표지 없음. 중복 제거 때문에 빠졌는지 확인 필요

### SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY
- EXEC 체인: SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY → PR_SCM_SYS_LOG_BATCH, SCP0106_CHECK_CAPA_LOSS_PLAN_BY_SPEED_ASSEMBLY
- 쓰기 대상: MERGE SCP_MST_CAPA_SPEED_PLAN, INSERT SCM_SYS_LOG_BATCH
- 읽기 대상: SCP_MST_CAPA_SPEED_PLAN, TBLCHANGED
- 참조: SCM_ARR_SPL_CNT, STRING_SPLIT
- 임시 테이블 6개: #T_SCP0105_DATE_COLUMNS, #T_SCP0105_DATE_VALUES_TEMP, #T_SCP0105_DATE_VALUES, #T_SCP0105_SCP_MST_CAPA_SPEED_PLAN_TEMP, #T_SCP0105_SCP_MST_CAPA_SPEED_PLAN_ALL (DELETE 포함), #T_SCP0105_SCP_MST_CAPA_SPEED_PLAN

### SCP0106_CHECK_CAPA_LOSS_PLAN_BY_SPEED_ASSEMBLY (저장 SP 안에서 EXEC)
- 테이블·뷰: SCP_MST_CAPA_LINE_SOP, SCP_MST_CAPA_SPEED_PLAN_V, SCP_MST_CAPA_LOSS_PLAN_MDL
- 임시 테이블: #TBL_DAY_CNT_BASE, #TBLSCP0105_SPEED_PLAN_KEYS, #TBLSCP0106_SPEED_PLAN_RAW, #TBLSCP0106_SPEED_PLAN_KEYS, #TBLSCP0106_RAW_BASE, #TBLSCP0106_RAW_OPPLAN, #TBLSCP0106_LOSS_PLAN_KEYS, #TBLSCP0106_RAW_KEYS, #TBLSCP0106_RAW_BASE_MDL_QL_RT, #TBLSCP0106_RAW_BASE_LN_BM_RT, #TBLSCP0106_RAW_BASE_LN_CM_RT, #TBLSCP0106_RAW_BASE_LN_ID_RT, #TBLSCP0106_RAW_BASE_LN_MR_RT, #TBLSCP0106_RAW_BASE_LN_NM_RT, #TBLSCP0106_RAW_BASE_LN_PD_RT, #TBLSCP0106_RAW_BASE_LN_OP_RT, #TBLSCP0106_RAW_BASE_LN_LD_RT, #TBLSCP0106_RAW_BASE_LN_TEEP, #TBLSCP0106_RAW_BASE_LN_PROD_OP_RT, #TBLSCP0106_RAW_BASE_LN_AV_RT, #TBLSCP0106_RAW_BASE_LN_PF_RT, #TBLSCP0106_RAW_BASE_LN_PM_RT, #TBLSCP0106_RAW_BASE_LN_PP_RT, #TBLSCP0106_RAW_BASE_LN_UD_RT, #TBLSCP0106_RAW_BASE_ALL
- 목록이 SELECT:#TBLSCP0106_RAW_BASE_LN_ID_RT 에서 끝남. 추출 상한에 걸렸는지 미확인
- SCM_SYS_LOG_BATCH INSERT 가 PR_SCM_SYS_LOG_BATCH 와 SCP0106 중 어느 쪽 문장인지 미확인

### SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR
- 참조 객체 미추출. SP 원문 확인 필요

## 3. 공통코드 분기

| 호출 | 분기 | 대상 테이블 |
|---|---|---|
| biz:CommonData.YesOrNo | Data.Common[case Type.YesOrNo] > Data.CallBizData | 확인 필요 |

- 진입점 연결 없음(dtYesOrNo, 74줄)

## 4. FoxQuery 미등록, 직접 호출 SP

- FoxQuery 미등록 키 없음. 키 6건(패턴 전개 기준)은 MATCH 또는 MATCH_PATTERN 임
- 직접 호출 SP 없음
- SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR 는 키 후보로 나오나 SP 매칭 결과 없음

## 5. Oracle 전환 확인 포인트

| 번호 | 대상 SP | 사실 | 확인 포인트 |
|---:|---|---|---|
| 1 | 조회 SP 3건, SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY | REF:STRING_SPLIT | MSSQL 금지 키워드. Oracle 분할 함수로 바꿈 |
| 2 | 조회 SP 3건, 저장 SP, SCP0106 | # 임시 테이블 조회 22개, 저장 6개, SCP0106 25개 | GTT 또는 WITH 절 전환 기준 확인 필요 |
| 3 | SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY, SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR | DYNAMIC SQL, #TBLSCP0105_DATE_COLS | 날짜 컬럼 펼치기. 조회 기간별 컬럼 수가 Oracle 1000 한도 안인지 확인 필요 |
| 4 | SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY | MERGE:SCP_MST_CAPA_SPEED_PLAN | MSSQL MERGE 의 WHEN NOT MATCHED BY SOURCE 사용 여부 확인 필요 |
| 5 | SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY | SELECT:TBLCHANGED | 화면 변경 행 전달 방식(테이블 반환 파라미터 여부) 확인 필요 |
| 6 | SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY | REF:SCM_ARR_SPL_CNT, #T_SCP0105_DATE_COLUMNS, #T_SCP0105_DATE_VALUES | 날짜 컬럼 문자열 분할 후 행 전환. Oracle 함수 존재 여부 확인 필요 |
| 7 | SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY | EXEC:SCP0106_CHECK_CAPA_LOSS_PLAN_BY_SPEED_ASSEMBLY | 저장 뒤 Loss Plan 점검 SP 연쇄 호출. Oracle 쪽 SCP0106 전환 여부 확인 필요 |
| 8 | 결과 반환 | AfterSaveData 가 result_code, result_cnt 를 읽음 | Oracle SP 결과 커서 컬럼명 유지 |
| 9 | SCP0104_GET_SPREAD_TITLE | SCP0104 화면 SP 공유 | SCP0104 전환본 재사용 여부 확인 필요 |
| 10 | SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR, SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR | SP 매칭 또는 참조 객체 미추출 | DB 원문 확인 필요 |

## 6. 난이도

| SP | 난이도 | 근거 |
|---|---|---|
| SCP0104_GET_SPREAD_TITLE | 하 | 테이블 2개, 함수 1개 |
| SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY | 상 | 임시 테이블 18개, 동적 SQL, STRING_SPLIT, 함수 2개 |
| SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR | 상 | 동적 SQL, 추가 임시 테이블 3개, 함수 1개 |
| SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY | 중 | 추가 임시 테이블 4개, 동적 SQL 표지 없음 |
| SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY | 상 | MERGE, TBLCHANGED, STRING_SPLIT, 임시 테이블 6개, SP 2개 연쇄 호출 |
| SCP0106_CHECK_CAPA_LOSS_PLAN_BY_SPEED_ASSEMBLY | 상 | 임시 테이블 25개 |
| SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR | 확인 필요 | SP 매칭 없음 |
| SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR | 확인 필요 | 참조 객체 미추출 |

=== FILE: tobe_design.md ===
# SCP0105 TO-BE 설계 입력

## 1. 조회조건

| 순서 | AS-IS 컨트롤 | 라벨 | 입력 형식 | 변경 시 동작 |
|---:|---|---|---|---|
| 1 | cboDivision | 확인 필요 | 단일 선택 | 헤더 재생성 (cboDivision_SelectedIndexChanged) |
| 2 | cboVersion | Plan Month | 단일 선택 | 헤더 재생성 (cboVersion_SelectedIndexChanged) |
| 3 | cboVersionSeq | Version | 단일 선택 | 헤더 재생성 (cboVersionSeq_SelectedIndexChanged) |
| 4 | txtPlanType | 확인 필요 | 읽기 전용 | 없음 |
| 5 | cboProgressStatus | Status | 단일 선택 | 헤더 재생성 (cboProgressStatus_SelectedIndexChanged) |
| 6 | rgrpDivisionType | 확인 필요 | 라디오 | 헤더 재생성 (rgrpDivisionType_SelectedIndexChanged) |
| 7 | clbSite | Site | 다중 선택 | clbSite_SelectedIndexChanged, 동작 확인 필요 |
| 8 | clbPlant | Plant | 다중 선택 | clbPlant_SelectedIndexChanged, 동작 확인 필요 |
| 9 | clbFactory | Building | 다중 선택 | clbFactory_SelectedIndexChanged, 동작 확인 필요 |
| 10 | clbLine | Line | 다중 선택 | clbLine_SelectedIndexChanged, 동작 확인 필요 |
| 11 | clbOperation | Operation | 다중 선택 | clbOperation_SelectedIndexChanged, 동작 확인 필요 |
| 12 | clbElectrodeType | Line Type | 다중 선택 | 이벤트 없음 |
| 13 | txtItem + btnItemId | Basic Nickname (런타임 NICK_NAME 또는 MODEL) | 팝업 선택 | btnItem_Click |

- 순서는 controls.csv 선언 순서가 아닌 Designer 배치 기준으로 다시 확인 필요
- 다중 선택 값은 GetCheckedListValueNone(CODE)로 넘김 (getDivision, getSite, getPlant, getFactory, getLine, getOperation, getElectrodeType)
- TB_FX_SearchCondition 10행. 저장 조회조건 항목 확인 필요

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 진입점 | 호출 SP | API 후보 |
|---|---|---|---|
| 화면 진입 | Form_Load > CreateSpread > RefreshSheetHeader | SCP0104_GET_SPREAD_TITLE | 헤더 제목 조회 API |
| 조회조건 변경 | 콤보 4개, rgrpDivisionType 변경 > BeforeFindData > RefreshSheetHeader | SCP0104_GET_SPREAD_TITLE | 헤더 제목 조회 API 재호출 |
| 컬럼 버튼 | btnColumn_Click > BeforeFindData > RefreshSheetHeader | SCP0104_GET_SPREAD_TITLE | 헤더 제목 조회 API 재호출 |
| 조회 | FindButton > FindData > FindDataMain > SetQueryInfoGet | SCP0105_GET_CAPA_SPEED_PLAN_{CURRENT 또는 1ST_CUTOFF}_{ASSEMBLY 또는 ELTR} | 조회 API 1개, 내부에서 SP 4종 중 1건 선택 |
| 저장 | SaveButton > SaveData > SaveDataMain > SetQueryInfoSave | SCP0105_SAVE_CAPA_SPEED_PLAN_{ASSEMBLY 또는 ELTR} | 저장 API 1개, 내부에서 SP 2종 중 1건 선택 |
| 저장 결과 | AfterSaveData | 결과 result_code, result_cnt | 저장 응답에 두 값 포함 |
| 모델·닉네임 선택 | btnItem_Click, ShowItem:3130 LookupService.Init | 미추출 | 확인 필요 |
| 셀 클릭 | SpdMain_CellClick | 미추출 | 확인 필요 |
| 데이터 변경 감지 | _defaultDataModel_Changed (AfterFindData 에서 재연결) | 없음 | FE 변경 행 추적 |

## 3. division별 Grid 변형

- division 14종에서 ASSEMBLY 31컬럼, ELTR 29컬럼으로 같음. division 분기 없음
- 시트 변형은 ASSEMBLY, ELTR 2종. _sheet_idx 기준 1개 시트만 표시함
- 조회 SP 는 진행 단계 CURRENT, 1ST_CUTOFF 2종으로 나뉨. 단계 결정 조건(cboProgressStatus 또는 GetCurrVersionProgessStatus PROG_STAT 여부) 확인 필요
- 날짜 컬럼은 SP 결과로 생성함. 메타 정의 없음
- "_ASSIGN_PRIORITY" 컬럼 크기 조절 금지
- 헤더 3행 구조 (SetSheetHeaderColumnSCP iColumnHeaderRowCount=3)

## 4. 권한(C/R/U/D) 관련 사실

| 항목 | 사실 |
|---|---|
| 버튼 | FindButton(R), SaveButton(U) 진입점 확인함. 신규·삭제 진입점 없음 |
| 편집 모드 | SetVisibleSheetColumn 에 this.IsEditMode 전달함(1396). IsEditMode 결정 기준 확인 필요 |
| 편집 가능 컬럼 | ASSEMBLY 메타에 BASE_EDITABLE_YN, EDITABLE_YN 있음. 셀 잠금 사용 여부 확인 필요 |
| 메뉴 권한 | TB_FX_GroupMenuAuth 5행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행. 행 내용 확인 필요 |
| 즐겨찾기 | TB_FX_Favorite 3행 |
| 사용자 헤더 설정 | SCM_MST_TITLESET_USER 146행 |

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | _sheet_name, _division_type_name 값 생성 로직 |
| 2 | SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR SP 존재 여부 |
| 3 | SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR 참조 객체 |
| 4 | 저장 경로 SetQueryInfoGet 호출 순서 |
| 5 | 콤보 4개, 다중 선택 6개 데이터 출처 |
| 6 | Division, PlanType, lciDivisionType, layoutControlItem1 라벨 원문 |
| 7 | fpSpread1, usrLayoutControl1 사용 여부 |
| 8 | SpdMain_CellClick, btnItem_Click 팝업 데이터 출처 |
| 9 | SCM_MST_SHEET_MEASURE ASSEMBLY 6행, ELTR 1행 값 |
| 10 | dtYesOrNo(biz:CommonData.YesOrNo) 사용처 |

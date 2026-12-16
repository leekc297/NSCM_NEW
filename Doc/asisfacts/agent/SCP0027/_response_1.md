=== FILE: analysis.md ===
# SCP0027 AS-IS 분석서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0027 |
| 클래스 | SCP0027_ProjectRoute_Electrode |
| 도메인 | SCP (Master) |
| 폼 Text | "SCP0027_ProjectRoute_Electrode" (Designer.cs:445) |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0027_ProjectRoute_Electrode\SCP0027_ProjectRoute_Electrode.csproj |

### 1-1. 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | SCP0027_ProjectRoute_Electrode\SCP0027_ProjectRoute_Electrode.cs | 1760 |
| current | SCP0027_ProjectRoute_Electrode\SCP0027_ProjectRoute_Electrode.Designer.cs | 495 |
| current | SCP0027_ProjectRoute_Electrode\Properties\AssemblyInfo.cs | 37 |
| shared | 해당 없음 (Fact Pack 미등재) | |
| legacy | 해당 없음 (Fact Pack 미등재) | |

## 2. 기능 흐름

| 진입점 | 경로 | 줄 | 엔드포인트 | SP |
|---|---|---:|---|---|
| FindButton | FindButton > FindData > FindDataMain | 500 | `SCP.SCP0027_GET_ProjectRoute_Electrode` | SCP0027_GET_PROJECTROUTE_ELECTRODE |
| SaveButton | SaveButton > SaveData | 698 | `SCP.SCP0027_SAVE_PROJECTROUTE_ELECTRODE` | SCP0027_SAVE_PROJECTROUTE_ELECTRODE |
| SaveButton | SaveButton > SaveData > FindData > FindDataMain | 500 | `SCP.SCP0027_GET_ProjectRoute_Electrode` | SCP0027_GET_PROJECTROUTE_ELECTRODE |
| this.Load | `Form_Load` > InitControls | 287 | `biz:CommonData.YesOrNo` | 없음 |
| this.Load | `Form_Load` > InitControls | 289 | `biz:CommonData.CommonDataList` [code=LookupCommon] | UP_FX_GetCommonDataList |
| this.Load | `Form_Load` > InitControls | 294 | `biz:CommonData.CommonDataList` [code=PERIOD_ \|\| PERIOD_DEFAULT] | 확인 필요 |
| this.Load | `Form_Load` > InitControls > SetChangedPeriod | 528 | `biz:CommonData.CommonDataList` [code=PERIOD_{p:value} \|\| PERIOD_DEFAULT] | 확인 필요 |
| 진입점 미연결 | 필드 dtYesOrNo 초기화 | 163 | `biz:CommonData.YesOrNo` | 없음 |

- 저장 뒤 FindData 재호출로 재조회함.
- 필드 dtYesOrNo(163줄)는 진입점에 연결되지 않음. 필드 초기화 시점 호출인지 확인 필요.

## 3. 엔드포인트 전체

| 엔드포인트 | 상태 | 호출 수 | SP | 참조 테이블 |
|---|---|---:|---|---|
| `biz:CommonData.YesOrNo` | BIZ_MATCH | 2 | 없음 | 없음 |
| `biz:CommonData.CommonDataList` [code=LookupCommon] | BIZ_MATCH | 1 | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| `biz:CommonData.CommonDataList` [code=PERIOD_ \|\| PERIOD_DEFAULT] | BIZ_MATCH | 1 | 확인 필요 | 확인 필요 |
| `biz:CommonData.CommonDataList` [code=PERIOD_{p:value} \|\| PERIOD_DEFAULT] | BIZ_MATCH | 1 | 확인 필요 | 확인 필요 |
| `SCP.SCP0027_GET_ProjectRoute_Electrode` | MATCH | 1 | SCP0027_GET_PROJECTROUTE_ELECTRODE | SCP_ANL_PRODUCTION_PLAN, SCM_MST_DIVISION, SCM_MST_MODEL_FINAL_ITEM_BOM_V, SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_SITE_ITEM_PRIORITY, SCP_MST_TACT_TIME, SCM_MST_LINE_SN, SCP_MST_OUTSOURCING_CAPA, SCP_MST_TACT_TIME_OSP, SCM_MST_LINE_OSP, SCM_MST_SITE, SCP_MST_FINAL_ITEM, SCM_MST_ITEM_SN, SCM_SYS_CALENDAR_M (SELECT 15개) |
| `SCP.SCP0027_SAVE_PROJECTROUTE_ELECTRODE` | MATCH | 1 | SCP0027_SAVE_PROJECTROUTE_ELECTRODE | MERGE SCM_MST_SITE_ITEM, UPDATE/INSERT SCM_MST_SITE_ITEM_PRIORITY, INSERT SCM_SYS_LOG_BATCH, SCM_MST_SITE_ITEM_H, SCM_MST_SITE_ITEM_PRIORITY_H, SELECT SCM_MST_SITE |

주석 처리된 호출은 0건임.

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 위치 | 연산 |
|---|---|---|---|---|
| this | Load | `Form_Load` | .ctor:238 | += |
| cboOperationGroup | SelectedIndexChanged | `cboOperationGroup_SelectedIndexChanged` | InitEvent:271 | += |
| dsdm | Changed | `spdMain_Change` | InitEvent:275 | += |
| clbDivision | SelectedIndexChanged | `ClbDivision_SelectedIndexChanged` | InitControls:296 | += |
| this.btnItemId | Click | `btnItemId_Click` | InitControls:298 | += |
| spdMain | CellClick | `SpdMain_CellClick` | InitControls:300 | += |
| spdMain | CellDoubleClick | `spdMain_CellDoubleClick` | InitControls:301 | += |
| dsdm | Changed | `spdMain_Change` | BeforeFindData:349 | -= |
| dsdm | Changed | `spdMain_Change` | AfterFindData:379 | += |
| dsdm | Changed | `spdMain_Change` | SpdMain_ClipboardPasted:816 | -= |
| dsdm | Changed | `spdMain_Change` | SpdMain_ClipboardPasted:821 | += |
| dsdm | Changed | `spdMain_Change` | SpdMain_CellClick:1017 | -= |
| dsdm | Changed | `spdMain_Change` | SpdMain_CellClick:1039 | += |

- 조회, 붙여넣기, 셀 클릭 처리 중에는 `spdMain_Change` 를 떼었다가 다시 붙임.
- `spdMain_Change` 938줄에서 drs[0]["nick_name"] 을 읽음.
- `btnItemId_Click` 481줄에서 txtItemId.Text 에 sItemId 를 넣음. 팝업 호출 여부는 확인 필요.
- SpdMain_ClipboardPasted 의 이벤트 연결 위치는 events.csv 에 없음. 확인 필요.

## 5. Grid 구성

- 구성 방식: META(프레임워크) (+코드 표시/라벨 변경)
- 시트: Main 1개. CreateSpread:330 AddSheet, InitSpread:340 SetSheetHeaderColumn 으로 SCM_MST_SHEET_COLUMNS 메타를 읽음.
- 표시 컬럼 14개, 숨김 컬럼 16개 (grid_effective 30개 기준).
- 코드 변경은 Designer.cs 354~357줄 헤더 정렬, NoteIndicatorColor, Parent 설정 4건이며 컬럼 추가는 없음.
- 셀 콤보 설정 3곳

| 메서드 | 줄 | 대상 컬럼 | 값 |
|---|---:|---|---|
| InsertRow | 554 | DIVISION_ID | BLUtils.GetDivisionWithoutEE(false, "") |
| RefreshPlantSiteForSpread | 792 | 확인 필요 (row, col 인자) | DBUtils.Filter(dtPlantSiteForSpreadAll, filter, true) 또는 빈 DataTable |
| SpdMain_CellClick | 1026 | PLANT_SITE_ID | division 이 빈값이면 빈 DataTable |

### 5-1. division별 차이

40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 14개 division 표시 컬럼 수 14개로 같음. division 분기 코드 0건임.

## 6. 데이터 검증

checkValidN6 (1486~1509줄)이 VALID_YN, ORG_TO_YYYYMMDD, DIVISION_ID, SCM_SITE_ID, PROJECT_CODE, ITEM_ID 를 읽음. 숨김 컬럼 IS_PASS_N1~IS_PASS_N7 과 N1~N7 검증 단계의 관계는 확인 필요.

## 7. 확인 필요

| 번호 | 항목 |
|---:|---|
| 1 | PERIOD_ 계열 공통코드(294줄, 528줄)의 SP, 테이블 |
| 2 | 필드 dtYesOrNo(163줄) 호출 시점 |
| 3 | 4-2장 SaveData 가 PersonalSettingPopup.SaveData 로 해석됨. 화면 SaveData(698줄)와 다른 해석으로 파서 오인 여부 확인 필요 |
| 4 | SCM_MST_SHEET_COLUMNS 행 31건, grid_effective 컬럼 30개. 1건 차이 |
| 5 | SpdMain_ClipboardPasted 이벤트 연결 위치 |
| 6 | InsertRow(554줄) 호출 진입점. flow.csv 에 행추가 버튼 경로 없음 |
| 7 | usrLayoutControl1(657x184) 부모 미기재. 화면 표시 여부 |
| 8 | 삭제 기능 유무. 삭제 엔드포인트 0건 |

=== FILE: source_links.md ===
# SCP0027 소스 링크

기준 폴더: `06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0027_ProjectRoute_Electrode\`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0027_ProjectRoute_Electrode.cs | 필드 dtYesOrNo | 163 | biz:CommonData.YesOrNo (진입점 미연결) |
| SCP0027_ProjectRoute_Electrode.cs | InitControls | 287 | cboValid DataBind, biz:CommonData.YesOrNo |
| SCP0027_ProjectRoute_Electrode.cs | InitControls | 289 | biz:CommonData.CommonDataList [code=LookupCommon] |
| SCP0027_ProjectRoute_Electrode.cs | InitControls | 294 | biz:CommonData.CommonDataList [code=PERIOD_ \|\| PERIOD_DEFAULT] |
| SCP0027_ProjectRoute_Electrode.cs | FindDataMain | 500 | SCP.SCP0027_GET_ProjectRoute_Electrode |
| SCP0027_ProjectRoute_Electrode.cs | SetChangedPeriod | 528 | biz:CommonData.CommonDataList [code=PERIOD_{p:value} \|\| PERIOD_DEFAULT] |
| SCP0027_ProjectRoute_Electrode.cs | SaveData | 698 | SCP.SCP0027_SAVE_PROJECTROUTE_ELECTRODE |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0027_ProjectRoute_Electrode.cs | .ctor | 238 | this.Load += Form_Load |
| SCP0027_ProjectRoute_Electrode.cs | InitEvent | 271 | cboOperationGroup.SelectedIndexChanged += cboOperationGroup_SelectedIndexChanged |
| SCP0027_ProjectRoute_Electrode.cs | InitEvent | 275 | dsdm.Changed += spdMain_Change |
| SCP0027_ProjectRoute_Electrode.cs | InitControls | 296 | clbDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |
| SCP0027_ProjectRoute_Electrode.cs | InitControls | 298 | btnItemId.Click += btnItemId_Click |
| SCP0027_ProjectRoute_Electrode.cs | InitControls | 300 | spdMain.CellClick += SpdMain_CellClick |
| SCP0027_ProjectRoute_Electrode.cs | InitControls | 301 | spdMain.CellDoubleClick += spdMain_CellDoubleClick |
| SCP0027_ProjectRoute_Electrode.cs | BeforeFindData | 349 | dsdm.Changed -= spdMain_Change |
| SCP0027_ProjectRoute_Electrode.cs | AfterFindData | 379 | dsdm.Changed += spdMain_Change |
| SCP0027_ProjectRoute_Electrode.cs | SpdMain_ClipboardPasted | 816 | dsdm.Changed -= spdMain_Change |
| SCP0027_ProjectRoute_Electrode.cs | SpdMain_ClipboardPasted | 821 | dsdm.Changed += spdMain_Change |
| SCP0027_ProjectRoute_Electrode.cs | SpdMain_CellClick | 1017 | dsdm.Changed -= spdMain_Change |
| SCP0027_ProjectRoute_Electrode.cs | SpdMain_CellClick | 1039 | dsdm.Changed += spdMain_Change |

## 3. 조회 조건, Grid, 검증

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0027_ProjectRoute_Electrode.cs | getDivision | 46 | clbDivision GetCheckedListValue (CODE) |
| SCP0027_ProjectRoute_Electrode.cs | getPlantSite | 60 | clbPlantSite GetCheckedListValue (CODE) |
| SCP0027_ProjectRoute_Electrode.cs | getOperationGroup | 74 | GetCheckedListValue (CODE) |
| SCP0027_ProjectRoute_Electrode.cs | CreateSpread | 330 | AddSheet spdMain, SpdSheet.shtMain |
| SCP0027_ProjectRoute_Electrode.cs | CreateSpread | 331 | GetSheetInfo |
| SCP0027_ProjectRoute_Electrode.cs | CreateSpread | 332 | ChangeSheet |
| SCP0027_ProjectRoute_Electrode.cs | InitSpread | 339 | InitSheet siMain.SheetName |
| SCP0027_ProjectRoute_Electrode.cs | InitSpread | 340 | SetSheetHeaderColumn(siMain, 1) |
| SCP0027_ProjectRoute_Electrode.cs | SaveButton | 404 | SaveData 호출 |
| SCP0027_ProjectRoute_Electrode.cs | btnItemId_Click | 481 | txtItemId.Text = sItemId |
| SCP0027_ProjectRoute_Electrode.cs | InsertRow | 554 | DIVISION_ID 셀 콤보 설정 |
| SCP0027_ProjectRoute_Electrode.cs | InsertRow | 558 | GetCheckedListValue (CODE) |
| SCP0027_ProjectRoute_Electrode.cs | RefreshPlantSiteForSpread | 792 | Plant Site 셀 콤보 필터 |
| SCP0027_ProjectRoute_Electrode.cs | spdMain_Change | 938 | drs[0]["nick_name"] |
| SCP0027_ProjectRoute_Electrode.cs | SpdMain_CellClick | 1026 | PLANT_SITE_ID 셀 콤보, division 빈값이면 빈 목록 |
| SCP0027_ProjectRoute_Electrode.cs | checkValidN6 | 1486 | VALID_YN, ORG_TO_YYYYMMDD |
| SCP0027_ProjectRoute_Electrode.cs | checkValidN6 | 1505~1509 | VALID_YN, DIVISION_ID, SCM_SITE_ID, PROJECT_CODE, ITEM_ID, ORG_TO_YYYYMMDD |
| SCP0027_ProjectRoute_Electrode.Designer.cs | InitializeComponent | 354~357 | 컬럼 헤더 정렬, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced |
| SCP0027_ProjectRoute_Electrode.Designer.cs | InitializeComponent | 445 | 폼 Text |

=== FILE: web_components.md ===
# SCP0027 화면 구성 매핑

## 1. 컨트롤 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 후보 |
|---|---|---|---|---|
| clbDivision | UsrCheckedList | "Division" | 140x21 | 다중 선택 콤보 (Wijmo MultiSelect) |
| clbPlantSite | UsrCheckedList | "Plant Site" | 161x21 | 다중 선택 콤보 (Wijmo MultiSelect) |
| cboOperationGroup | UsrCombo | "Operation Group" | 84x20 | 콤보 (Wijmo ComboBox) |
| txtItemId | TextBox | "Model" | 189x20 | 텍스트 입력 |
| btnItemId | UsrButton | 라벨 없음 | 39x25 | 검색 팝업 버튼 |
| cboValid | UsrComboBox | "Valid" | 67x20 | 콤보 (YesOrNo) |
| spdMain | FpSpread | 해당 없음 | 1093x526 | Wijmo FlexGrid |
| usrConditionPanel1 | UsrConditionPanel (HidePanel) | 해당 없음 | 1093x48 | 조회조건 영역 |
| imageList1 | ImageList | 해당 없음 | 해당 없음 | 대상 아님 |

- 조회조건 순서는 LayoutControlItem 좌표가 Fact Pack 에 없어 확인 필요.
- emptySpaceItem1 (107x29)은 빈 칸임.

## 2. 화면 배치

- SplitContainer 0개. Dock 으로 배치함.
- usrConditionPanel1 Dock Top 높이 48, spdMain Dock Fill 높이 526. 상/하 비율 48:526 (약 8:92).
- 좌/우 분할 없음.
- usrLayoutControl1 (Dock Fill, 657x184) 부모 미기재. 화면 표시 여부 확인 필요.

## 3. 시트별 Grid 컬럼

시트 `Main`. 메타 SCM_MST_SHEET_COLUMNS 기준, 코드 추가 컬럼 0개. 14개 division 표시가 같음.

| 컬럼 | 라벨 | 표시 |
|---|---|---|
| DIVISION_ID | Division* | 기본 |
| PLANT_SITE_ID | Plant Site* | 기본 |
| ITEM_ID | Model* | 기본 |
| NICK_NAME | Nick Name | 기본 |
| OPERATION_GROUP_NAME | Operation Group | 기본 |
| PRIORITY | Priority* | 기본 |
| FROM_YYYYMMDD | FROM* | 기본 |
| TO_YYYYMMDD | TO* | 기본 |
| VALID_YN | Valid* | 기본 |
| TACT_TIME_FLAG | Tact Time Flag | 기본 |
| CREATED_BY | Created By | 기본 |
| CREATION_DATE | Creation Date | 기본 |
| LAST_UPDATED_BY | Last Updated By | 기본 |
| LAST_UPDATE_DATE | Last Update Date | 기본 |
| ACTION_FLAG_DIV | ACTION_FLAG_DIV | 숨김 |
| IS_PASS_N1 ~ IS_PASS_N7 | N1 ~ N7 | 숨김 (7개) |
| OPERATION_GROUP | OPERATION_GROUP | 숨김 |
| ORG_FROM_YYYYMMDD | ORG_FROM_YYYYMMDD | 숨김 |
| ORG_TO_YYYYMMDD | ORG_TO_YYYYMMDD | 숨김 |
| ORG_VALID_YN | ORG_VALID_YN | 숨김 |
| PLANT_SITE_ID_B | PLANT_SITE_ID_B | 숨김 |
| PRIORITY_SEQ | priority seq | 숨김 |
| PROJECT_CODE | Project | 숨김 |
| ROW_COLOR_INDEX | ROW_COLOR_INDEX | 숨김 |
| SCM_SITE_ID | Sales Site Code | 숨김 |

- 컬럼 표시 순서는 grid_effective 가 알파벳순이라 메타 순서 확인 필요.
- 셀 편집 유형은 CELL_CONTROL_OBJECT_TYPE_CODE 값이 Fact Pack 에 없어 확인 필요. 코드로 확인한 콤보 셀은 DIVISION_ID (InsertRow:554), PLANT_SITE_ID (SpdMain_CellClick:1026, RefreshPlantSiteForSpread:792)임.
- 컬럼 헤더 코드 설정: 정렬 General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced (Designer.cs 354~357줄).

## 4. 시트 연결 규칙

- `Main` 연결 규칙 META+코드연결. CreateSpread:330 AddSheet 인자 원문 `spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 1 ¦ 1 ¦ 30`.
- 시트 1개라 시트 사이 연결 없음.
- PLANT_SITE_ID 콤보 목록은 같은 행 DIVISION_ID 값으로 거름. division 빈값이면 빈 목록 (SpdMain_CellClick:1026).

=== FILE: oracle_migration.md ===
# SCP0027 Oracle 전환 점검

## 1. 호출 SP 인벤토리

| SP | 엔드포인트 | EXEC 체인 | 참조 객체 |
|---|---|---|---|
| SCP0027_GET_PROJECTROUTE_ELECTRODE | SCP.SCP0027_GET_ProjectRoute_Electrode | 없음 | SELECT 15개: SCP_ANL_PRODUCTION_PLAN, SCM_MST_DIVISION, SCM_MST_MODEL_FINAL_ITEM_BOM_V, SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_SITE_ITEM_PRIORITY, SCP_MST_TACT_TIME, SCM_MST_LINE_SN, SCP_MST_OUTSOURCING_CAPA, SCP_MST_TACT_TIME_OSP, SCM_MST_LINE_OSP, SCM_MST_SITE, SCP_MST_FINAL_ITEM, SCM_MST_ITEM_SN, SCM_SYS_CALENDAR_M. 함수 참조: FN_GET_ITEM_NICKNAME, FN_GET_BUCKET_YYYYMMDD, FN_DATE_TO_CHAR, FN_GET_START_YYYYMMDD, STRING_SPLIT |
| SCP0027_SAVE_PROJECTROUTE_ELECTRODE | SCP.SCP0027_SAVE_PROJECTROUTE_ELECTRODE | PR_SCM_SYS_LOG_BATCH, PR_SCM_MST_SITE_ITEM_HIST, PR_SCM_MST_SITE_ITEM_PRIORITY_HIST | MERGE SCM_MST_SITE_ITEM. UPDATE, INSERT SCM_MST_SITE_ITEM_PRIORITY. INSERT SCM_SYS_LOG_BATCH, SCM_MST_SITE_ITEM_H, SCM_MST_SITE_ITEM_PRIORITY_H. SELECT SCM_MST_SITE_ITEM, SCM_MST_SITE, SCM_MST_SITE_ITEM_PRIORITY. 참조 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

## 2. 공통코드 분기

| 호출 | code | SP | 테이블 |
|---|---|---|---|
| CommonData.CommonDataList (InitControls:289) | LookupCommon | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| CommonData.CommonDataList (InitControls:294) | PERIOD_ \|\| PERIOD_DEFAULT | 확인 필요 | 확인 필요 |
| CommonData.CommonDataList (SetChangedPeriod:528) | PERIOD_{p:value} \|\| PERIOD_DEFAULT | 확인 필요 | 확인 필요 |
| CommonData.YesOrNo (InitControls:287, 필드:163) | 없음 | 없음 | 없음 |

## 3. FoxQuery 미등록, 직접호출 SP

FoxQuery 키 2개 상태 MATCH. 미등록 0건, 직접호출 0건임.

## 4. 전환 확인 포인트

| 번호 | 대상 | 내용 |
|---:|---|---|
| 1 | SCP0027_GET_PROJECTROUTE_ELECTRODE | STRING_SPLIT 참조. MSSQL 함수라 Oracle 대체 구현 필요 (CLAUDE.md 금지 ⑩) |
| 2 | SCP0027_GET_PROJECTROUTE_ELECTRODE | FN_GET_ITEM_NICKNAME, FN_GET_BUCKET_YYYYMMDD, FN_DATE_TO_CHAR, FN_GET_START_YYYYMMDD 의 Oracle 객체 존재 미확인 |
| 3 | SCP0027_SAVE_PROJECTROUTE_ELECTRODE | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 문자열 분리 함수의 Oracle 객체 존재 미확인 |
| 4 | SCP0027_SAVE_PROJECTROUTE_ELECTRODE | MERGE SCM_MST_SITE_ITEM 문법을 Oracle MERGE 로 변환. 원문 미확인 |
| 5 | SCP0027_SAVE_PROJECTROUTE_ELECTRODE | 이력 SP 2개(PR_SCM_MST_SITE_ITEM_HIST, PR_SCM_MST_SITE_ITEM_PRIORITY_HIST)와 로그 SP PR_SCM_SYS_LOG_BATCH 를 같이 전환 |
| 6 | SCM_MST_SITE_ITEM_PRIORITY | 저장 SP 가 UPDATE, INSERT 를 같이 함. NOT NULL 컬럼 미확인 |
| 7 | SCM_MST_MODEL_FINAL_ITEM_BOM_V | 뷰. Oracle 뷰 존재 미확인 |

## 5. 난이도

- 조회 SP: 테이블 15개, 함수 5개 참조, MSSQL 함수 STRING_SPLIT 1건 포함.
- 저장 SP: 쓰기 테이블 5개, 하위 SP 3개 호출.
- SP 원문이 Fact Pack 에 없어 줄 수, 동적 SQL 여부는 미확인.

=== FILE: tobe_design.md ===
# SCP0027 TO-BE 설계 입력

## 1. 조회조건

| AS-IS 컨트롤 | 라벨 | 값 출처 | 비고 |
|---|---|---|---|
| clbDivision | Division | 확인 필요 | 다중 선택. getDivision:46. 변경 시 ClbDivision_SelectedIndexChanged |
| clbPlantSite | Plant Site | 확인 필요 | 다중 선택. getPlantSite:60 |
| cboOperationGroup | Operation Group | 확인 필요 | getOperationGroup:74. 변경 시 cboOperationGroup_SelectedIndexChanged |
| txtItemId + btnItemId | Model | btnItemId_Click 결과 sItemId | 텍스트 입력 + 검색 버튼 |
| cboValid | Valid | CommonData.YesOrNo | InitControls:287 |

- Division 변경 시 Plant Site 목록 변경 여부는 핸들러 본문이 없어 확인 필요.
- TB_FX_SearchCondition 72행의 조회조건 저장 항목은 확인 필요.

## 2. 액션별 호출 API 후보

| 액션 | AS-IS | TO-BE API 후보 |
|---|---|---|
| 화면 진입 | Form_Load > InitControls | 공통코드 YesOrNo, LookupCommon, PERIOD_ 조회 |
| 조회 | FindButton > FindDataMain:500 | SCP0027_GET_PROJECTROUTE_ELECTRODE 조회 API |
| 저장 | SaveButton > SaveData:698 | SCP0027_SAVE_PROJECTROUTE_ELECTRODE 저장 API, 저장 뒤 재조회 |
| 행 추가 | InsertRow:554 | API 없음. DIVISION_ID 콤보 = GetDivisionWithoutEE 목록 |
| Model 검색 | btnItemId_Click:481 | 팝업 API 확인 필요 |
| 셀 클릭 | SpdMain_CellClick:1026 | PLANT_SITE_ID 콤보를 DIVISION_ID 로 거름. API 없음 |
| 셀 더블클릭 | spdMain_CellDoubleClick | 동작 확인 필요 |
| 셀 변경 | spdMain_Change:938 | nick_name 채움. 출처 DataTable 확인 필요 |
| 붙여넣기 | SpdMain_ClipboardPasted:816~821 | 붙여넣기 중 변경 이벤트 해제 처리 |
| 저장 전 검증 | checkValidN6:1486~1509 | VALID_YN, ORG_TO_YYYYMMDD, DIVISION_ID, SCM_SITE_ID, PROJECT_CODE, ITEM_ID 기준 검증 |

## 3. division별 Grid 변형

14개 division 모두 표시 14개, 숨김 16개로 같음. division 분기 코드 0건. division별 변형 없음.

## 4. 권한

- 메타 행: TB_FX_GroupMenuAuth 12행, TB_FX_ProgramInfo 1행, TB_FX_MenuItemInfo 1행.
- 버튼: FindButton (R), SaveButton (C/U). 삭제 엔드포인트 0건.
- 그룹별 C/R/U/D 값은 Fact Pack 에 없어 확인 필요.

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | PERIOD_ 공통코드 SP, 테이블과 화면 사용처 |
| 2 | 조회조건 배치 순서와 기본값 |
| 3 | btnItemId 팝업 화면ID |
| 4 | spdMain_CellDoubleClick, ClbDivision_SelectedIndexChanged, cboOperationGroup_SelectedIndexChanged 본문 동작 |
| 5 | IS_PASS_N1~N7 숨김 컬럼 용도와 checkValidN6 외 N1~N5, N7 검증 존재 여부 |
| 6 | 행 삭제 기능 유무 |
| 7 | 메타 31행과 Grid 30컬럼 차이 1건 |
| 8 | 4-2장 SaveData 가 PersonalSettingPopup.SaveData 로 해석된 건 |

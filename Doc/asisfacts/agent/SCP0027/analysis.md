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

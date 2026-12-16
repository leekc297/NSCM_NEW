# SCP0006 Project Route AS-IS 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0006 |
| 클래스 | SCP0006_ProjectRoute |
| 도메인 | SCP (Master) |
| 폼 Text | "SCP0006_ProjectRoute" (Designer.cs:801) |
| csproj | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.csproj |
| 시트 | Main, BOM Explosion, Plant Assign |
| Grid 구성 방식 | `HYBRID: META(프레임워크) + DB루프(코드) (+코드 표시/라벨 변경)` |
| 엔드포인트 | 9종 (FoxQuery 7, Biz 2) |
| 주석 처리된 호출 | 0건 |

### 1-1. 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs | 2143 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.Designer.cs | 886 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\Properties\AssemblyInfo.cs | 37 |
| shared | 없음 (Fact Pack 미기재) | |
| legacy | 없음 (CSV 전 행 variant=current) | |

## 2. 기능 흐름

| 순서 | 진입점 | 경로 | 줄 | 엔드포인트 | SP / SQL |
|---:|---|---|---:|---|---|
| 1 | event:this.Load | Form_Load > InitControls | 257 | biz:CommonData.CommonDataList [code=PERIOD_ \|\| PERIOD_DEFAULT] | 없음 |
| 1 | event:this.Load | Form_Load > InitControls | 266 | biz:CommonData.YesOrNo | 없음 |
| 1 | event:this.Load | Form_Load > InitControls > SetChangedPeriod | 1112 | biz:CommonData.CommonDataList [code=PERIOD_{p:value} \|\| PERIOD_DEFAULT] | 없음 |
| 1 | event:this.Load | Form_Load > CreateSpread > InitSpread > SetCalendar | 419 | biz:CommonData.CommonDataList [code=CalendarMonth] | UP_FX_GetCommonDataList (SCM_SYS_CALENDAR_M) |
| 2 | button:FindButton | FindButton > FindDataSite | 726 | SCP.SCP0006_GET_PROJECT_ROUTE_SITE_82 | SP SCP0006_GET_PROJECT_ROUTE_SITE_82 |
| 2 | button:FindButton | FindButton > FindDataSite | 730 | SCP.SCP0006_GET_PROJECT_ROUTE_SITE | SP SCP0006_GET_PROJECT_ROUTE_SITE |
| 2 | event:this.btnAllFind.Click | btnAllFind_Click > FindButton > FindDataSite | 726 | SCP.SCP0006_GET_PROJECT_ROUTE_SITE_82 | SP SCP0006_GET_PROJECT_ROUTE_SITE_82 |
| 2 | event:this.btnAllFind.Click | btnAllFind_Click > FindButton > FindDataSite | 730 | SCP.SCP0006_GET_PROJECT_ROUTE_SITE | SP SCP0006_GET_PROJECT_ROUTE_SITE |
| 3 | event:spdMain.CellDoubleClick | spdSite_CellDoubleClick > InitSpread > SetCalendar | 419 | biz:CommonData.CommonDataList [code=CalendarMonth] | UP_FX_GetCommonDataList (SCM_SYS_CALENDAR_M) |
| 3 | event:spdMain.CellDoubleClick | spdSite_CellDoubleClick > FindDataBOM > SetQueryInfoGetBOM > GetQueryInfoGetBOM | 757 | SCP.SCP0006_GET_PROJECT_ROUTE_BOM_82 | SP SCP0006_GET_PROJECT_ROUTE_BOM_82 |
| 3 | event:spdMain.CellDoubleClick | spdSite_CellDoubleClick > FindDataBOM > SetQueryInfoGetBOM > GetQueryInfoGetBOM | 761 | SCP.SCP0006_GET_PROJECT_ROUTE_BOM | SP SCP0006_GET_PROJECT_ROUTE_BOM |
| 4 | event:spdBOM.CellDoubleClick | spdBOM_CellDoubleClick > FindDataPlant > SetQueryInfoGetPlant > GetQueryInfoGetPlant | 792 | SCP.SCP0006_GET_PROJECT_ROUTE_PLANT | SP SCP0006_GET_PROJECT_ROUTE_PLANT |
| 5 | button:SaveButton | SaveButton > SaveDataPlant > SaveData > SetQueryInfoSavePlant > GetQueryInfoSavePlant | 823 | SCP.SCP0006_SAVE_PROJECT_ROUTE_PLANT | SP SCP0006_SAVE_PROJECT_ROUTE_PLANT |
| 5 | button:SaveButton | SaveButton > SaveDataPlant > SaveData > SetQueryInfoGetBOM > GetQueryInfoGetBOM | 757 | SCP.SCP0006_GET_PROJECT_ROUTE_BOM_82 | SP SCP0006_GET_PROJECT_ROUTE_BOM_82 |
| 5 | button:SaveButton | SaveButton > SaveDataPlant > SaveData > SetQueryInfoGetBOM > GetQueryInfoGetBOM | 761 | SCP.SCP0006_GET_PROJECT_ROUTE_BOM | SP SCP0006_GET_PROJECT_ROUTE_BOM |
| 5 | button:SaveButton | SaveButton > SaveDataPlant > SaveData > SetQueryInfoGetPlant > GetQueryInfoGetPlant | 792 | SCP.SCP0006_GET_PROJECT_ROUTE_PLANT | SP SCP0006_GET_PROJECT_ROUTE_PLANT |
| 미연결 | 진입점 미연결 | GetDayRange | 1134 | SCP.GET_DATE_RANGE_1MONTH | foxquery_sql\SCP.GET_DATE_RANGE_1MONTH.sql |
| 미연결 | 진입점 미연결 | <field:dtYesOrNo> | 54 | biz:CommonData.YesOrNo | 없음 |

- 순서 번호는 화면 사용 순서임 (열기 1, 조회 2, Main 더블클릭 3, BOM Explosion 더블클릭 4, 저장 5).
- 저장 경로에서 SAVE 와 GET_BOM, GET_PLANT 의 호출 순서는 Fact Pack 에 없음. 확인 필요.
- 저장 결과는 AfterSaveDataPlant 가 result.Tables[0].Rows[0] 의 result_code(650행), result_cnt(652행)로 판정함.

## 3. 엔드포인트 전체 표

| 엔드포인트 | 상태 | 호출 수 | 호출 위치 | SP / SQL | 참조 테이블 (DML 기준) |
|---|---|---:|---|---|---|
| `biz:CommonData.YesOrNo` | BIZ_MATCH | 2 | InitControls:266, <field:dtYesOrNo>:54 | 없음 | 미추출 |
| `biz:CommonData.CommonDataList` [code=CalendarMonth] | BIZ_MATCH | 1 | SetCalendar:419 | UP_FX_GetCommonDataList | SELECT SCM_SYS_CALENDAR_M |
| `biz:CommonData.CommonDataList` [code=PERIOD_ \|\| PERIOD_DEFAULT] | BIZ_MATCH | 1 | InitControls:257 | 없음 | 미추출 |
| `biz:CommonData.CommonDataList` [code=PERIOD_{p:value} \|\| PERIOD_DEFAULT] | BIZ_MATCH | 1 | SetChangedPeriod:1112 | 없음 | 미추출 |
| `SCP.SCP0006_GET_PROJECT_ROUTE_SITE_82` | MATCH | 1 | FindDataSite:726 | SP SCP0006_GET_PROJECT_ROUTE_SITE_82 | SELECT SCM_SYS_CALENDAR_M, SCM_MST_SITE_ITEM_PRIORITY, DM_PLN_MKT_FCST, DM_PLN_MKT_FCST_RESULT, SCM_MST_BOM_SN_V, SCM_MST_ITEM_SN, SCM_MST_FINAL_ITEM_V, SCM_MST_SITE, SCM_MST_BOM_ENG_SN, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_CLASS_SN, SCM_MST_DIVISION / 동적 SQL |
| `SCP.SCP0006_GET_PROJECT_ROUTE_SITE` | MATCH | 1 | FindDataSite:730 | SP SCP0006_GET_PROJECT_ROUTE_SITE | SELECT SCM_SYS_CALENDAR_M, SCM_MST_SITE_ITEM_PRIORITY, DM_PLN_MKT_FCST, DM_PLN_MKT_FCST_RESULT, SCM_MST_BOM_SN_V, SCM_MST_ITEM_SN, SCM_MST_FINAL_ITEM_V, SCM_MST_SITE, SCM_MST_BOM_ENG_SN, SCM_MST_SITE_ITEM, SCM_MST_DIVISION / 동적 SQL |
| `SCP.SCP0006_GET_PROJECT_ROUTE_BOM_82` | MATCH | 1 | GetQueryInfoGetBOM:757 | SP SCP0006_GET_PROJECT_ROUTE_BOM_82 | SELECT SCP_MST_ITEM_GROUP_DETAIL, SCM_MST_SITE_ITEM_PRIORITY, SCM_MST_SITE, SCM_MST_BOM_SN_V, SCM_MST_ITEM_SN, SCM_MST_FINAL_ITEM_V, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_BOM_ENG_SN |
| `SCP.SCP0006_GET_PROJECT_ROUTE_BOM` | MATCH | 1 | GetQueryInfoGetBOM:761 | SP SCP0006_GET_PROJECT_ROUTE_BOM | SELECT SCP_MST_ITEM_GROUP_DETAIL, SCM_MST_SITE_ITEM_PRIORITY, SCM_MST_SITE, SCM_MST_BOM_SN_V, SCM_MST_ITEM_SN, SCM_MST_SITE_ITEM, SCM_MST_FINAL_ITEM_V, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_BOM_ENG_SN |
| `SCP.SCP0006_GET_PROJECT_ROUTE_PLANT` | MATCH | 1 | GetQueryInfoGetPlant:792 | SP SCP0006_GET_PROJECT_ROUTE_PLANT | SELECT SCM_MST_SITE_ITEM_PRIORITY, SCM_MST_SITE, SCM_MST_ITEM_SN, SCM_LINE_HIERARCHY_V_SN |
| `SCP.SCP0006_SAVE_PROJECT_ROUTE_PLANT` | MATCH | 1 | GetQueryInfoSavePlant:823 | SP SCP0006_SAVE_PROJECT_ROUTE_PLANT | MERGE SCM_MST_SITE_ITEM / INSERT·UPDATE·DELETE SCM_MST_SITE_ITEM_PRIORITY / INSERT SCM_MST_SITE_ITEM_H, SCM_MST_SITE_ITEM_PRIORITY_H, SCM_SYS_LOG_BATCH |
| `SCP.GET_DATE_RANGE_1MONTH` | MATCH | 1 | GetDayRange:1134 | foxquery_sql\SCP.GET_DATE_RANGE_1MONTH.sql | SELECT SCM_SYS_CALENDAR_M |

- 임시 테이블, 함수, EXEC 체인 전체 목록은 oracle_migration.md 2장에 둠.
- `SCP.GET_DATE_RANGE_1MONTH` 는 GetDayRange 를 부르는 진입점이 없음. 미사용 코드 여부 확인 필요.

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 위치 | 연결 엔드포인트 |
|---|---|---|---|---|
| this.btnItemId | Click | `btnItemId_Click` | Designer.cs InitializeComponent:346 | 없음. txtItemId.Text = sItemId (1310행) |
| this.btnProject | Click | `btnProject_Click` | Designer.cs InitializeComponent:382 | 없음. txtProject.Text = sProjectCode (1287행) |
| this | Load | `SCP0006_ProjectRoute_Load` | Designer.cs InitializeComponent:802 | 본문 미추출 |
| this | Load | `Form_Load` | .cs .ctor:193 | CommonDataList 3건, YesOrNo 1건 |
| dsdm | Changed | `spdPlant_Change` | .cs InitEvent:221 | 없음. dsdm 객체 정체 미확인 |
| cboDivision | SelectedIndexChanged | `ClbDivision_SelectedIndexChanged` | .cs InitEvent:225 | 본문 미추출 |
| spdMain | CellDoubleClick | `spdSite_CellDoubleClick` | .cs InitEvent:227 | GET_PROJECT_ROUTE_BOM(_82), CommonDataList [code=CalendarMonth] |
| spdBOM | CellDoubleClick | `spdBOM_CellDoubleClick` | .cs InitEvent:228 | GET_PROJECT_ROUTE_PLANT |
| this.btnAllFind | Click | `btnAllFind_Click` | .cs InitEvent:229 | GET_PROJECT_ROUTE_SITE(_82) |
| spdPlant | CellDoubleClick | `spdPlant_CellDoubleClick` | .cs InitEvent:231 | 엔드포인트 없음. UsrCheckedListBox.LoadData 호출 (1439행) |

- Load 핸들러가 2개 걸려 있음 (Form_Load, SCP0006_ProjectRoute_Load). 실행 순서와 SCP0006_ProjectRoute_Load 본문 확인 필요.
- 프레임워크 버튼 FindButton, SaveButton, EditButton(515행)은 이벤트 배선 없이 오버라이드로 연결됨.

## 5. Grid 구성 방식

구성 방식: `HYBRID: META(프레임워크) + DB루프(코드) (+코드 표시/라벨 변경)`

| 시트 | Spread | 생성 | 메타 컬럼 생성 | 메타 행 | 표시 컬럼 |
|---|---|---|---|---:|---:|
| Main | spdMain | CreateSpread:272 AddSheet | SetSheetHeaderColumn@InitSpread:317 | 10 | 8 |
| BOM Explosion | spdBOM | CreateSpread:275 AddSheet | SetSheetHeaderColumn@InitSpread:362 | 11 | 6 |
| Plant Assign | spdPlant | CreateSpread:278 AddSheet | SetSheetHeaderColumn@InitSpread:411 | 26 | 10 (선택 2 별도) |

- 메타 테이블 SCM_MST_SHEET_COLUMNS, PROGRAM_ID=SCP0006, 47행임.
- DB 루프: SetCalendar:429 가 CalendarMonth 결과(dtCalendar)를 돌며 AddNumColumn 으로 월 컬럼을 추가함. 헤더 YYYYMM_NAME, 필드 YYYYMM, 폭 75, Visible true. 대상 시트는 미확정 (SetCalendar 호출 419행이 Plant Assign 메타 생성 411행 뒤에 있음). 확인 필요.
- 코드 표시 변경: Designer.cs 628~631, 668~671, 750~753행에서 컬럼 헤더 정렬 General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced 를 지정함.

### 5-1. division별 차이

| 구분 | division 82 | 그 외 division |
|---|---|---|
| Main 조회 SP | SCP0006_GET_PROJECT_ROUTE_SITE_82 (726행) | SCP0006_GET_PROJECT_ROUTE_SITE (730행) |
| BOM Explosion 조회 SP | SCP0006_GET_PROJECT_ROUTE_BOM_82 (757행) | SCP0006_GET_PROJECT_ROUTE_BOM (761행) |
| Main 컬럼 표시 | InitSpread 320, 323, 331행 컬럼 3개를 `col.Visible = !isDivision82` 로 숨김 | 3개 표시 |
| 메타 표시 컬럼 수 | Main 8, BOM Explosion 6, Plant Assign 10 | 14개 division 동일 |

- grid_effective 는 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 모두 같은 컬럼 수를 냄. isDivision82 숨김 3건은 이 집계에 반영되지 않음.
- 320, 323, 331행이 숨기는 컬럼명은 미추출. 확인 필요.
- SP 를 _82 와 기본으로 나누는 분기 조건 원문은 미추출. 확인 필요.

## 6. 확인 필요 항목

| No | 항목 | 근거 |
|---:|---|---|
| 1 | Main 시트 isDivision82 숨김 컬럼 3개 이름 | InitSpread:320, 323, 331 |
| 2 | FindDataSite, GetQueryInfoGetBOM 의 _82 분기 조건 | 726/730, 757/761행 |
| 3 | SetCalendar 월 컬럼이 붙는 시트 | SetCalendar:419, 429 |
| 4 | SCP0006_ProjectRoute_Load 본문과 Form_Load 와의 실행 순서 | Designer.cs:802, .ctor:193 |
| 5 | dsdm 객체 정체와 spdPlant_Change 동작 | InitEvent:221 |
| 6 | spdPlant_CellDoubleClick 의 LoadData 대상 데이터 | spdPlant_CellDoubleClick:1439 |
| 7 | btnItemId_Click, btnProject_Click 이 여는 팝업과 데이터 출처 | 1287, 1310행 |
| 8 | ChkPlantOs, checkValidN0 의 dtChkSite 조회 출처 | 1339~1341, 1492~1501행. 엔드포인트 목록에 없음 |
| 9 | 저장 검증 N1~N7 규칙 본문 (Plant Assign IS_PASS_N1~N7 숨김 컬럼) | checkValidN0:1492, checkValidN6:1872 |
| 10 | SaveDataPlant:1017 의 SaveData 해석 | 파서가 PersonalSettingPopup.SaveData 로 연결함. 화면 SaveData 인지 확인 필요 |
| 11 | SetChangedControl 1090~1093행, 1098~1100행 두 분기 조건과 호출 지점 | SetChangedControl |
| 12 | cboDivision, clbSalesSite 데이터 출처 | 엔드포인트 목록에 없음 |
| 13 | GetDayRange 미사용 여부 | 1134행, 진입점 미연결 |
| 14 | PERIOD_, YesOrNo 공통코드가 읽는 테이블 | DB 보강 없음 |

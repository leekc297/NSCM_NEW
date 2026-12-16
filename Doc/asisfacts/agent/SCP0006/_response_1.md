=== FILE: analysis.md ===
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

=== FILE: source_links.md ===
# SCP0006 소스 링크

기준 폴더: `06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L54) | <field:dtYesOrNo> | 54 | biz:CommonData.YesOrNo (진입점 미연결) |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L257) | InitControls | 257 | biz:CommonData.CommonDataList [code=PERIOD_ \|\| PERIOD_DEFAULT] |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L266) | InitControls | 266 | biz:CommonData.YesOrNo, UsrComboBox.DataBind |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L419) | SetCalendar | 419 | biz:CommonData.CommonDataList [code=CalendarMonth] |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L726) | FindDataSite | 726 | SCP.SCP0006_GET_PROJECT_ROUTE_SITE_82 |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L730) | FindDataSite | 730 | SCP.SCP0006_GET_PROJECT_ROUTE_SITE |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L757) | GetQueryInfoGetBOM | 757 | SCP.SCP0006_GET_PROJECT_ROUTE_BOM_82 |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L761) | GetQueryInfoGetBOM | 761 | SCP.SCP0006_GET_PROJECT_ROUTE_BOM |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L792) | GetQueryInfoGetPlant | 792 | SCP.SCP0006_GET_PROJECT_ROUTE_PLANT |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L823) | GetQueryInfoSavePlant | 823 | SCP.SCP0006_SAVE_PROJECT_ROUTE_PLANT |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L1112) | SetChangedPeriod | 1112 | biz:CommonData.CommonDataList [code=PERIOD_{p:value} \|\| PERIOD_DEFAULT] |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L1134) | GetDayRange | 1134 | SCP.GET_DATE_RANGE_1MONTH (진입점 미연결) |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L193) | .ctor | 193 | this.Load += Form_Load |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L221) | InitEvent | 221 | dsdm.Changed += spdPlant_Change |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L225) | InitEvent | 225 | cboDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L227) | InitEvent | 227 | spdMain.CellDoubleClick += spdSite_CellDoubleClick |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L228) | InitEvent | 228 | spdBOM.CellDoubleClick += spdBOM_CellDoubleClick |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L229) | InitEvent | 229 | this.btnAllFind.Click += btnAllFind_Click |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L231) | InitEvent | 231 | spdPlant.CellDoubleClick += spdPlant_CellDoubleClick |
| [SCP0006_ProjectRoute.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.Designer.cs#L346) | InitializeComponent | 346 | this.btnItemId.Click += btnItemId_Click |
| [SCP0006_ProjectRoute.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.Designer.cs#L382) | InitializeComponent | 382 | this.btnProject.Click += btnProject_Click |
| [SCP0006_ProjectRoute.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.Designer.cs#L802) | InitializeComponent | 802 | this.Load += SCP0006_ProjectRoute_Load |

## 3. Grid 정의

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L272) | CreateSpread | 272 | AddSheet spdMain, SpdSheet.shtSite (Main) |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L275) | CreateSpread | 275 | AddSheet spdBOM, SpdSheet.shtBOM (BOM Explosion) |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L278) | CreateSpread | 278 | AddSheet spdPlant, SpdSheet.shtPlant (Plant Assign) |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L317) | InitSpread | 317 | SetSheetHeaderColumn, if(spreadInfo.SheetName == "Main") |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L320) | InitSpread | 320 | col.Visible = !isDivision82 |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L323) | InitSpread | 323 | col.Visible = !isDivision82 |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L331) | InitSpread | 331 | col.Visible = !isDivision82 |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L362) | InitSpread | 362 | SetSheetHeaderColumn, if(spreadInfo.SheetName == "BOM Explosion") |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L411) | InitSpread | 411 | SetSheetHeaderColumn, if(spreadInfo.SheetName == "Plant Assign") |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L429) | SetCalendar | 429 | AddNumColumn 월 컬럼 DB 루프, 폭 75 |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L515) | EditButton | 515 | GetSheetInfo spdPlant, if(fps.Name == "spdPlant") |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L586) | AfterFindDataSite | 586 | GetSheetInfo spdBOM |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L587) | AfterFindDataSite | 587 | GetSheetInfo spdPlant |

## 4. 화면 제어, 검증

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L539) | btnAllFind_Click | 539 | GetCheckedListValue |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L650) | AfterSaveDataPlant | 650 | result_code 읽음 |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L652) | AfterSaveDataPlant | 652 | result_cnt 읽음 |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L688) | FindDataSite | 688 | GetCheckedListValue |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L689) | FindDataSite | 689 | GetCheckedListValue |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L1017) | SaveDataPlant | 1017 | SaveData 호출 |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L1076) | SetChangedControl | 1076 | GetCheckedListValue |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L1090) | SetChangedControl | 1090~1093 | clbSalesSite 비활성, txtProject 비움·비활성, btnProject 비활성 |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L1098) | SetChangedControl | 1098~1100 | clbSalesSite 비활성, txtProject 활성, btnProject 활성 |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L1119) | SetChangedPeriod | 1119~1120 | FROM_VALUE, TO_VALUE 읽음 |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L1287) | btnProject_Click | 1287 | txtProject.Text = sProjectCode |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L1310) | btnItemId_Click | 1310 | txtItemId.Text = sItemId |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L1339) | ChkPlantOs | 1339~1341 | packer_item_id_suffix, company_id, division_id 읽음 |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L1439) | spdPlant_CellDoubleClick | 1439 | UsrCheckedListBox.LoadData |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L1492) | checkValidN0 | 1492~1501 | packer_item_id_suffix, company_id, division_id, site_id 읽음 |
| [SCP0006_ProjectRoute.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0006_ProjectRoute/SCP0006_ProjectRoute.cs#L1872) | checkValidN6 | 1872 | VALID_YN, ORG_TO_YYYYMMDD 읽음 |

=== FILE: web_components.md ===
# SCP0006 화면 구성 매핑

## 1. 컨트롤 → React/Wijmo 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 컴포넌트 후보 | 비고 |
|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | 1321×70, Dock Top | 조회 조건 패널 | UsrPanelType HidePanel |
| cboDivision | UsrCombo | "Division*" (layoutControlItem1) | 237×20 | Wijmo ComboBox | 라벨 * 표시, SelectedIndexChanged 이벤트 있음 |
| clbSalesSite | UsrCheckedList | "Sales Site" (layoutControlItem2) | 177×21 | Wijmo MultiSelect | SetChangedControl 에서 Enabled false |
| cboStatus | UsrComboBox | Text 미추출 (항목명 Status) | 185×20 | Wijmo ComboBox | InitControls:266 DataBind, YesOrNo |
| drpPeriod | UsrMonthRangePicker | Text 미추출 (항목명 Period) | 237×20 | 월 범위 선택 (InputDate 2개, selectionMode Month) | 기본값 PERIOD_ 공통코드 FROM_VALUE, TO_VALUE |
| txtItemId | UsrMultiLineEditor | Text 미추출 (항목명 Model) | 135×21 | 여러 줄 입력 + 팝업 버튼 | |
| btnItemId | UsrButton | Text 미추출 | 39×25 | 팝업 버튼 | 결과를 txtItemId 에 넣음 |
| txtProject | UsrMultiLineEditor | Text 미추출 (항목명 Project) | 143×21 | 여러 줄 입력 + 팝업 버튼 | SetChangedControl 에서 비움, 활성 전환 |
| btnProject | UsrButton | Text 미추출 | 39×25 | 팝업 버튼 | 결과를 txtProject 에 넣음 |
| btnAllFind | UsrButton | "Input All" | 98×25 | Button | FindButton 호출 |
| spdMain | FpSpread | 시트 Main | 1321×307 | Wijmo FlexGrid | 위쪽 |
| spdBOM | FpSpread | 시트 BOM Explosion | 556×311 | Wijmo FlexGrid | 아래 왼쪽 |
| spdPlant | FpSpread | 시트 Plant Assign | 761×311 | Wijmo FlexGrid (편집) | 아래 오른쪽 |

- Model, Project, Period, Status 의 LayoutControlItem.Text 는 props.csv 에 없음. 화면 표시 라벨 확인 필요.
- 빈 칸 항목 emptySpaceItem1~4 는 배치 여백임 (346×25, 427×25, 15×29, 186×29).

## 2. 화면 배치

| 영역 | 컨테이너 | 설정 | 크기 | 비율 |
|---|---|---|---|---|
| 조회 조건 | usrConditionPanel1 | Dock Top | 1321×70 | 높이 70 고정 |
| 본문 | splitContainer1 | Orientation Horizontal (상/하), SplitterDistance 307 | 1321×622 | 위 307 : 아래 311 (49.4% : 50.0%, 분할선 4) |
| 위 | splitContainer1.Panel1 | spdMain Dock Fill | 1321×307 | |
| 아래 | splitContainer1.Panel2 → splitContainer2 | Orientation 미지정 (WinForms 기본 Vertical, 좌/우), SplitterDistance 556 | 1321×311 | 왼쪽 556 : 오른쪽 761 (42.1% : 57.6%, 분할선 4) |
| 아래 왼쪽 | splitContainer2.Panel1 | spdBOM Dock Fill | 556×311 | |
| 아래 오른쪽 | splitContainer2.Panel2 | spdPlant Dock Fill | 761×311 | |

```
┌──────────────── 조회 조건 (70) ────────────────┐
├──────────────── Main (307) ───────────────────┤
├── BOM Explosion (556) ──┬── Plant Assign (761) ┤
└─────────────────────────┴──────────────────────┘
```

## 3. 시트별 Grid 컬럼 (grid_effective 기준)

메타 규칙: SCM_MST_SHEET_COLUMNS, PROGRAM_ID=SCP0006. VISIBLE_FLAG·VALID_YN='Y' 이면 표시, USER_SELECTABLE_FLAG='N' 이면 필수, DEFAULT_FLAG='Y' 이면 기본, 그 외 선택.

### 3-1. Main (spdMain)

| 컬럼 | 라벨 | 출처 | 표시 |
|---|---|---|---|
| DIVISION_ID | Division | META | 기본 |
| DIVISION_NAME | Division | META | 숨김 |
| ITEM_ID | Model | META | 기본 |
| NICK_NAME | Nick Name | META | 기본 |
| NO_DEMAND | NO_DEMAND | META | 기본 |
| PLANT_PER_ITEM | Plant/Item | META | 기본 |
| PROJECT_CODE | Project | META | 기본 |
| SALES_MODEL | Sales Model | META | 기본 |
| SCM_SITE_ID | Sales Site Code | META | 숨김 |
| SCM_SITE_NAME | Sales Site | META | 기본 |

- 메타 표시 8개, 14개 division 동일함.
- division 82: InitSpread 320, 323, 331행이 컬럼 3개를 숨김 (`col.Visible = !isDivision82`). 컬럼명 미추출.
- SetCalendar:429 월 컬럼(헤더 YYYYMM_NAME, 필드 YYYYMM, 숫자, 폭 75)이 붙는 시트 확인 필요.

### 3-2. BOM Explosion (spdBOM)

| 컬럼 | 라벨 | 출처 | 표시 |
|---|---|---|---|
| ALT_PRIORITY | SCP PLAN | META | 기본 |
| CELL_TYPE | Cell Type | META | 기본 |
| DIVISION_ID | Division ID | META | 숨김 |
| ELECTRODE_TYPE | Electrode Type | META | 숨김 |
| ITEM_ID | Item Code | META | 기본 |
| ITEM_NAME | Item | META | 기본 |
| OPERATION_GROUP | Operation Group | META | 기본 |
| OPERATION_GROUP_ID | OPERATION_GROUP_ID | META | 숨김 |
| PRIMARY_PLANT | Primary Plant | META | 기본 |
| PROJECT_CODE | Project | META | 숨김 |
| SCM_SITE_ID | Sales Site | META | 숨김 |

- 표시 6개, 14개 division 동일함.

### 3-3. Plant Assign (spdPlant)

| 컬럼 | 라벨 | 출처 | 표시 |
|---|---|---|---|
| ITEM_ID | Item Code | META | 기본 |
| PLANT_SITE_ID | Plant Site* | META | 기본 |
| PRIORITY | Priority* | META | 기본 |
| FROM_YYYYMMDD | FROM* | META | 기본 |
| TO_YYYYMMDD | TO* | META | 기본 |
| VALID_YN | Valid* | META | 기본 |
| CREATED_BY | Created By | META | 기본 |
| CREATION_DATE | Creation Date | META | 기본 |
| LAST_UPDATED_BY | Last Updated By | META | 기본 |
| LAST_UPDATE_DATE | Last Update Date | META | 기본 |
| ORG_FROM_YYYYMMDD | ORG_FROM_YYYYMMDD | META | 선택 |
| ORG_TO_YYYYMMDD | ORG_TO_YYYYMMDD | META | 선택 |
| DIVISION_ID | Division ID | META | 숨김 |
| IS_PASS_N1 ~ IS_PASS_N7 | N1 ~ N7 | META | 숨김 (7개) |
| OPERATION_GROUP_ID | OPERATION_GROUP_ID | META | 숨김 |
| OPERATION_ID | OPERATION_ID | META | 숨김 |
| PLANT_ID | PLANT_ID | META | 숨김 |
| PRIORITY_SEQ | PRIORITY_SEQ | META | 숨김 |
| PROJECT_CODE | Project | META | 숨김 |
| SCM_SITE_ID | SCM_SITE_ID | META | 숨김 |

- 메타 26행. 기본 10, 선택 2, 숨김 14. 14개 division 동일함.
- 컬럼 순서는 표시 구분별로 묶은 것임. 메타 SORT 순서는 Fact Pack 에 없음. 확인 필요.
- 컬럼별 셀 유형, 콤보, 편집 가능 여부는 메타 CELL_CONTROL_OBJECT_TYPE_CODE, CELL_COMBO_DATA_TYPE 값이 Fact Pack 에 없음. 확인 필요.

### 3-4. 공통 헤더 스타일 (Designer.cs)

| 줄 | 설정 |
|---|---|
| 628~631, 668~671, 750~753 | 헤더 HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced |

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 근거 |
|---|---|---|
| Main | META+코드연결 | CreateSpread:272 AddSheet, InitSpreadSite:562 ChangeSheet |
| BOM Explosion | META+코드연결 | CreateSpread:275 AddSheet, InitSpreadBOM:568 ChangeSheet |
| Plant Assign | META+코드연결 | CreateSpread:278 AddSheet, InitSpreadPlant:574 ChangeSheet |

| 동작 | 연결 |
|---|---|
| 조회 | Main 채움. AfterFindDataSite:586, 587 에서 BOM Explosion, Plant Assign 시트 정보를 가져옴 (초기화 동작 확인 필요) |
| Main 더블클릭 | 선택 행 기준 BOM Explosion 조회 (spdSite_CellDoubleClick > FindDataBOM) |
| BOM Explosion 더블클릭 | 선택 행 기준 Plant Assign 조회 (spdBOM_CellDoubleClick > FindDataPlant) |
| Plant Assign 더블클릭 | UsrCheckedListBox.LoadData (1439행). 대상 데이터 확인 필요 |
| Edit | EditButton:515, spdPlant 시트만 대상 |

- 더블클릭 시 넘기는 키 컬럼은 Fact Pack 에 없음. 확인 필요.

=== FILE: oracle_migration.md ===
# SCP0006 Oracle 전환 분석

## 1. 호출 SP 인벤토리

| SP | 호출 위치 | 구분 | 임시 테이블 수 | 동적 SQL |
|---|---|---|---:|---|
| `SCP0006_GET_PROJECT_ROUTE_SITE_82` | FindDataSite:726 | 조회 | 5 | 있음 |
| `SCP0006_GET_PROJECT_ROUTE_SITE` | FindDataSite:730 | 조회 | 2 | 있음 |
| `SCP0006_GET_PROJECT_ROUTE_BOM_82` | GetQueryInfoGetBOM:757 | 조회 | 1 | 없음 |
| `SCP0006_GET_PROJECT_ROUTE_BOM` | GetQueryInfoGetBOM:761 | 조회 | 1 | 없음 |
| `SCP0006_GET_PROJECT_ROUTE_PLANT` | GetQueryInfoGetPlant:792 | 조회 | 0 | 없음 |
| `SCP0006_SAVE_PROJECT_ROUTE_PLANT` | GetQueryInfoSavePlant:823 | 저장 | 7 | 없음 |
| SCP.GET_DATE_RANGE_1MONTH | GetDayRange:1134 | statement (foxquery_sql\SCP.GET_DATE_RANGE_1MONTH.sql) | 0 | 없음 |

## 2. SP별 참조 객체

### 2-1. SCP0006_GET_PROJECT_ROUTE_SITE_82

| 구분 | 객체 |
|---|---|
| SELECT | SCM_SYS_CALENDAR_M, SCM_MST_SITE_ITEM_PRIORITY, DM_PLN_MKT_FCST, DM_PLN_MKT_FCST_RESULT, SCM_MST_BOM_SN_V, SCM_MST_ITEM_SN, SCM_MST_FINAL_ITEM_V, SCM_MST_SITE, SCM_MST_BOM_ENG_SN, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_CLASS_SN, SCM_MST_DIVISION |
| 함수 | FN_GET_ITEM_OPERATION_GROUP, FN_GET_SCP_ITEM_INACTIVE, FN_GET_DIVISION_NAME, STRING_SPLIT |
| 임시 테이블 | #TBLDYNAMICPIVOT_SCP0006_03, #TBLDYNAMICPIVOT_SCP0006_INACTIVE, #TBLDYNAMICPIVOT_SCP0006_02, #TBLDYNAMICPIVOT_SCP0006_02_TEMP, #TBLDYNAMICPIVOT_SCP0006_04 |
| 임시 테이블 DML | INSERT 5건, DELETE #TBLDYNAMICPIVOT_SCP0006_02 |
| 동적 SQL | DYNAMIC@SCP0006_GET_PROJECT_ROUTE_SITE_82 |

### 2-2. SCP0006_GET_PROJECT_ROUTE_SITE

| 구분 | 객체 |
|---|---|
| SELECT | SCM_SYS_CALENDAR_M, SCM_MST_SITE_ITEM_PRIORITY, DM_PLN_MKT_FCST, DM_PLN_MKT_FCST_RESULT, SCM_MST_BOM_SN_V, SCM_MST_ITEM_SN, SCM_MST_FINAL_ITEM_V, SCM_MST_SITE, SCM_MST_BOM_ENG_SN, SCM_MST_SITE_ITEM, SCM_MST_DIVISION |
| 함수 | FN_GET_ITEM_OPERATION_GROUP, FN_GET_DIVISION_NAME, STRING_SPLIT |
| 임시 테이블 | #TBLDYNAMICPIVOT_SCP0006_01, #TBLDYNAMICPIVOT_SCP0006_02 |
| 동적 SQL | DYNAMIC@SCP0006_GET_PROJECT_ROUTE_SITE |

- _82 판과 비교해 SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_CLASS_SN, FN_GET_SCP_ITEM_INACTIVE 를 쓰지 않고 SCM_MST_SITE_ITEM 을 씀.

### 2-3. SCP0006_GET_PROJECT_ROUTE_BOM_82 / SCP0006_GET_PROJECT_ROUTE_BOM

| 구분 | _82 | 기본 |
|---|---|---|
| SELECT | SCP_MST_ITEM_GROUP_DETAIL, SCM_MST_SITE_ITEM_PRIORITY, SCM_MST_SITE, SCM_MST_BOM_SN_V, SCM_MST_ITEM_SN, SCM_MST_FINAL_ITEM_V, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_BOM_ENG_SN | 왼쪽 8개 + SCM_MST_SITE_ITEM |
| 함수 | FN_GET_ITEM_NICKNAME, STRING_SPLIT | 같음 |
| 임시 테이블 | #TBLDYNAMICPIVOT_SCP0006_BOM_82 | #TBLDYNAMICPIVOT_SCP0006_BOM |

### 2-4. SCP0006_GET_PROJECT_ROUTE_PLANT

| 구분 | 객체 |
|---|---|
| SELECT | SCM_MST_SITE_ITEM_PRIORITY, SCM_MST_SITE, SCM_MST_ITEM_SN, SCM_LINE_HIERARCHY_V_SN |
| 함수 | FN_CHAR_TO_DATE |

### 2-5. SCP0006_SAVE_PROJECT_ROUTE_PLANT

| 구분 | 객체 |
|---|---|
| EXEC 체인 | PR_SCM_SYS_LOG_BATCH, PR_SCM_MST_SITE_ITEM_HIST, PR_SCM_MST_SITE_ITEM_PRIORITY_HIST |
| MERGE | SCM_MST_SITE_ITEM |
| INSERT | SCM_MST_SITE_ITEM_PRIORITY, SCM_MST_SITE_ITEM_H, SCM_MST_SITE_ITEM_PRIORITY_H, SCM_SYS_LOG_BATCH |
| UPDATE | SCM_MST_SITE_ITEM_PRIORITY |
| DELETE | SCM_MST_SITE_ITEM_PRIORITY, 별칭 SMSIP |
| SELECT | SCM_MST_SITE_ITEM, SCM_MST_SITE, SCM_MST_SITE_ITEM_PRIORITY, SCP_MST_FINAL_ITEM, SCM_MST_BOM_SN_V, SCM_MST_FINAL_ITEM_V, SCM_MST_BOM_ENG_SN |
| 함수 | STRING_SPLIT, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| 임시 테이블 | #TBLSCP0006_SAVE_CP, #TBLSCP0006_SAVE_CA_BOM_ITEMS, #TBLSCP0006_SAVE_CA_BOM_ITEMS_FINAL, #TBLSCP0006_SAVE_CA_CURR, #TBLSCP0006_SAVE_CA_ALL, #TBLSCP0006_SAVE_CA_OLD_ITEM, #TBLSCP0006_SAVE_CA_OLD_SCM_MST_SITE_ITEM_PRIORITY |

- DELETE SMSIP 는 별칭 삭제 구문임. 원 테이블 SCM_MST_SITE_ITEM_PRIORITY 여부 원문 확인 필요.

## 3. 공통코드 분기

| 엔드포인트 | code | 처리 | 테이블 |
|---|---|---|---|
| biz:CommonData.CommonDataList | CalendarMonth | UP_FX_GetCommonDataList | SCM_SYS_CALENDAR_M |
| biz:CommonData.CommonDataList | PERIOD_ \|\| PERIOD_DEFAULT | 미추출 | 미추출. 결과 컬럼 FROM_VALUE, TO_VALUE |
| biz:CommonData.CommonDataList | PERIOD_{p:value} \|\| PERIOD_DEFAULT | 미추출 | 미추출 |
| biz:CommonData.YesOrNo | 없음 | Data.Common > Data.CallBizData | 미추출. 결과 컬럼 CODE, NAME |

## 4. FoxQuery 미등록, 직접 호출

- 엔드포인트 9종 상태: MATCH 7, BIZ_MATCH 2. FoxQuery 미등록 0건.
- SCP.GET_DATE_RANGE_1MONTH 는 SP 없이 statement 파일(foxquery_sql\SCP.GET_DATE_RANGE_1MONTH.sql)로 실행함. 진입점 미연결.
- ChkPlantOs, checkValidN0 이 읽는 dtChkSite 의 조회 SP 는 엔드포인트 목록에 없음. 직접 호출 여부 확인 필요.
- 주석 처리된 호출 0건.

## 5. Oracle 전환 확인 포인트

| No | 대상 SP | 항목 | 근거 |
|---:|---|---|---|
| 1 | SITE, SITE_82 | 동적 피벗 SQL을 Oracle 동적 SQL로 바꿈. 월 칸 수가 1000을 넘으면 ORA-01792 발생, 조회 기간 상한 확인 필요 | DYNAMIC@, #TBLDYNAMICPIVOT_* |
| 2 | 전체 6개 | STRING_SPLIT 를 Oracle 문자열 분리로 바꿈 | REF:STRING_SPLIT (SAVE 포함 6개) |
| 3 | SITE_82, SITE, BOM_82, BOM, SAVE | # 임시 테이블 16개를 GTT 또는 WITH 절로 바꿈 | 5 + 2 + 1 + 1 + 7 |
| 4 | SITE_82 | #TBLDYNAMICPIVOT_SCP0006_02 → _02_TEMP 복사 후 DELETE 하는 순서 유지 | INSERT _02_TEMP, DELETE _02 |
| 5 | SAVE | MERGE SCM_MST_SITE_ITEM 구문 Oracle MERGE 문법 확인 | MERGE:SCM_MST_SITE_ITEM |
| 6 | SAVE | 이력 SP PR_SCM_MST_SITE_ITEM_HIST, PR_SCM_MST_SITE_ITEM_PRIORITY_HIST, 로그 SP PR_SCM_SYS_LOG_BATCH 전환 여부 확인 | EXEC 체인 |
| 7 | SAVE | 결과 result_code, result_cnt 반환 형식 유지 | AfterSaveDataPlant:650, 652 |
| 8 | SAVE | 배열 함수 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 전환 여부 확인 | REF |
| 9 | 함수 | FN_GET_ITEM_OPERATION_GROUP, FN_GET_SCP_ITEM_INACTIVE, FN_GET_DIVISION_NAME, FN_GET_ITEM_NICKNAME, FN_CHAR_TO_DATE 전환 여부 확인 | REF |
| 10 | 뷰 | SCM_MST_BOM_SN_V, SCM_MST_FINAL_ITEM_V, SCM_LINE_HIERARCHY_V_SN 전환 여부 확인 | SELECT |

### 5-1. 난이도

| SP | 근거 | 난이도 |
|---|---|---|
| SCP0006_GET_PROJECT_ROUTE_SITE_82 | 동적 SQL, 임시 테이블 5개, 함수 4개, 참조 테이블 12개 | 상 |
| SCP0006_SAVE_PROJECT_ROUTE_PLANT | MERGE, 임시 테이블 7개, EXEC 체인 3개, DML 대상 5개 | 상 |
| SCP0006_GET_PROJECT_ROUTE_SITE | 동적 SQL, 임시 테이블 2개, 참조 테이블 11개 | 중 |
| SCP0006_GET_PROJECT_ROUTE_BOM_82 | 임시 테이블 1개, 참조 테이블 8개 | 중 |
| SCP0006_GET_PROJECT_ROUTE_BOM | 임시 테이블 1개, 참조 테이블 9개 | 중 |
| SCP0006_GET_PROJECT_ROUTE_PLANT | 임시 테이블 0개, 참조 테이블 4개 | 하 |

- 기준: 동적 SQL 또는 임시 테이블 5개 이상이면 상, 임시 테이블 1~4개이면 중, 임시 테이블 0개이면 하로 나눔. SP 줄수는 Fact Pack 에 없음.

=== FILE: tobe_design.md ===
# SCP0006 TO-BE 설계 기초

## 1. 조회 조건

| 순서 | AS-IS 컨트롤 | 라벨 원문 | TO-BE 컴포넌트 | 데이터 | 필수 | 비고 |
|---:|---|---|---|---|---|---|
| 1 | cboDivision | Division* | ComboBox | 미추출 | 필수 (라벨 *) | 값에 따라 _82 SP 분기, Main 컬럼 3개 숨김 |
| 2 | clbSalesSite | Sales Site | MultiSelect | 미추출 | 확인 필요 | 선택값 GetCheckedListValue (FindDataSite:688, 689) |
| 3 | cboStatus | 미추출 (항목명 Status) | ComboBox | biz:CommonData.YesOrNo | 확인 필요 | |
| 4 | drpPeriod | 미추출 (항목명 Period) | 월 범위 | CommonDataList PERIOD_ 코드 FROM_VALUE, TO_VALUE | 확인 필요 | 기본값 설정 SetChangedPeriod:1112 |
| 5 | txtItemId + btnItemId | 미추출 (항목명 Model) | 여러 줄 입력 + 팝업 | 팝업 미추출 | 확인 필요 | |
| 6 | txtProject + btnProject | 미추출 (항목명 Project) | 여러 줄 입력 + 팝업 | 팝업 미추출 | 확인 필요 | SetChangedControl 에서 비움, 활성 전환 |

- clbSalesSite 는 SetChangedControl 두 분기(1090, 1098행)에서 Enabled false 임. 활성화되는 조건 확인 필요.

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | 호출 API 후보 (SP) | 결과 시트 |
|---|---|---|---|
| 화면 열기 | Form_Load > InitControls, CreateSpread | 공통코드 YesOrNo, CommonDataList PERIOD_, CalendarMonth | 조건 초기화, Grid 생성 |
| 조회 | FindButton > FindDataSite | division 82: SCP0006_GET_PROJECT_ROUTE_SITE_82 / 그 외: SCP0006_GET_PROJECT_ROUTE_SITE | Main |
| Input All | btnAllFind_Click > FindButton | 조회와 같음 | Main |
| Main 더블클릭 | spdSite_CellDoubleClick > FindDataBOM | division 82: SCP0006_GET_PROJECT_ROUTE_BOM_82 / 그 외: SCP0006_GET_PROJECT_ROUTE_BOM, CommonDataList CalendarMonth | BOM Explosion |
| BOM Explosion 더블클릭 | spdBOM_CellDoubleClick > FindDataPlant | SCP0006_GET_PROJECT_ROUTE_PLANT | Plant Assign |
| Plant Assign 더블클릭 | spdPlant_CellDoubleClick | UsrCheckedListBox.LoadData 대상 미추출 | 선택 목록 |
| Edit | EditButton:515 | 없음 | Plant Assign |
| 저장 | SaveButton > SaveDataPlant | SCP0006_SAVE_PROJECT_ROUTE_PLANT, 저장 뒤 SCP0006_GET_PROJECT_ROUTE_BOM(_82), SCP0006_GET_PROJECT_ROUTE_PLANT | Plant Assign, BOM Explosion |
| Model 팝업 | btnItemId_Click | 미추출 | txtItemId |
| Project 팝업 | btnProject_Click | 미추출 | txtProject |
| Division 변경 | ClbDivision_SelectedIndexChanged | 미추출 | 조회 조건 |

- 저장 전 검증: ChkPlantOs, checkValidN0 ~ checkValidN6. Plant Assign 숨김 컬럼 IS_PASS_N1~N7 과 연결 여부 확인 필요.
- 저장 결과 판정: result_code, result_cnt.
- SCP.GET_DATE_RANGE_1MONTH 는 진입점 미연결이라 API 후보에서 뺌. 사용처 확인 뒤 결정함.

## 3. division별 Grid 변형

| 시트 | division 82 | 그 외 13개 division |
|---|---|---|
| Main | 메타 8개 중 3개 숨김 (InitSpread 320, 323, 331행, 컬럼명 미추출) | 메타 8개 표시 |
| BOM Explosion | 6개, 조회 SP _82 | 6개, 조회 SP 기본 |
| Plant Assign | 10개 + 선택 2개 | 같음 |

- 메타 SCM_MST_SHEET_COLUMNS 는 14개 division 에 같은 컬럼 수를 정의함. division 82 차이는 코드와 SP 로만 생김.

## 4. 권한(C/R/U/D) 관련 사실

| 항목 | 값 |
|---|---|
| TB_FX_ProgramInfo | 1행 |
| TB_FX_MenuItemInfo | 1행 |
| TB_FX_GroupMenuAuth | 13행 |
| TB_FX_Favorite | 44행 |
| TB_FX_SearchCondition | 165행 |
| 코드 버튼 | FindButton(R), SaveButton(U), EditButton(U) 오버라이드 있음 |
| 신규, 삭제 버튼 | 코드 오버라이드 미추출 |

- TB_FX_GroupMenuAuth 13행의 그룹별 C/R/U/D 값은 Fact Pack 에 없음. dbmeta_dbo_TB_FX_GroupMenuAuth.csv 확인 필요.
- 저장 SP 가 SCM_MST_SITE_ITEM_PRIORITY 를 INSERT, UPDATE, DELETE 함. 화면에 삭제 버튼이 없어도 저장 한 번에 행 삭제가 일어남.

## 5. 미확정 사항

| No | 항목 | 확인 대상 |
|---:|---|---|
| 1 | Main 숨김 컬럼 3개 이름 | SCP0006_ProjectRoute.cs:320, 323, 331 |
| 2 | _82 분기 조건 원문 | SCP0006_ProjectRoute.cs:726, 757 앞 조건문 |
| 3 | 월 컬럼(SetCalendar) 대상 시트 | SCP0006_ProjectRoute.cs:419, 429 |
| 4 | Model, Project, Period, Status 라벨 원문 | Designer.cs LayoutControlItem Text |
| 5 | Model, Project 팝업 화면과 데이터 | btnItemId_Click, btnProject_Click |
| 6 | cboDivision, clbSalesSite 데이터 출처 | InitControls |
| 7 | 저장 검증 N0~N7 규칙과 메시지 원문 | checkValidN0 ~ checkValidN6, ChkPlantOs |
| 8 | dtChkSite 조회 SP | ChkPlantOs:1339 |
| 9 | Plant Assign 더블클릭 선택 목록 | spdPlant_CellDoubleClick:1439 |
| 10 | dsdm.Changed 처리 내용 | spdPlant_Change |
| 11 | Load 핸들러 2개 실행 순서 | SCP0006_ProjectRoute_Load, Form_Load |
| 12 | 그룹별 메뉴 권한 값 | TB_FX_GroupMenuAuth 13행 |
| 13 | 메타 컬럼 순서, 셀 유형, 콤보 | SCM_MST_SHEET_COLUMNS 47행 |

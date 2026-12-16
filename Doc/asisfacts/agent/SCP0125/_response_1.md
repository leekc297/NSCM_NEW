=== FILE: analysis.md ===
# SCP0125 AS-IS 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0125 |
| 도메인 | SCP |
| 폼 클래스 | SCP0125_Workbench (폼 Text "SCP0125_Workbench", Designer.cs:469) |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.csproj |
| .sln 등록 | 미등록 (files.csv sln_registered=N), current 로 취급함 |
| 시트 | MKT FCST, Stock, Stock(Elec. Plant), Elec. Demand, Stock(2nd OCV) 5개 |
| 시작 시트 | MKT FCST (InitSpread:409 ChangeSheet(0), InitSpread:410 ChangeActiveSheet) |
| 엔드포인트 | 13개 (FoxQuery SP 12개, 공통 Biz 1개) |
| 주석 처리된 호출 | 0건 |

### 1-1. 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.cs | 2405 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.Designer.cs | 523 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\Properties\AssemblyInfo.cs | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\Properties\Resources.Designer.cs | 72 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\Properties\Settings.Designer.cs | 31 |
| shared | 없음 | |
| legacy | 없음 | |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)

| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 |
|---|---|---:|---|---|
| FindButton | FindButton > FindData_Main | 659 | `SCP.SCP0125_GET_MKT_FCST_ADJ` | MATCH |
| FindButton | FindButton > FindData_Main | 659 | `SCP.SCP0125_GET_STOCK_ADJ` | MATCH |
| FindButton | FindButton > FindData_Main | 659 | `SCP.SCP0125_GET_STOCK_ADJ_UC` | MATCH |
| FindButton | FindButton > FindData_Main | 659 | `SCP.SCP0125_GET_STOCK_ELEC_PLNT` | MATCH |
| FindButton | FindButton > FindData_Main | 659 | `SCP.SCP0125_GET_STOCK_ELEC_PLNT_UC` | MATCH |
| FindButton | FindButton > FindData_Main | 659 | `SCP.SCP0125_GET_MKT_FCST_ELEC_DEMAND` | MATCH |
| FindButton | FindButton > FindData_Main | 659 | `SCP.SCP0125_GET_STOCK_SECOND_OCV` | MATCH |
| SaveButton | SaveButton > Save_Data | 1100 | `SCP.SCP0125_SAVE_MKT_FCST_ADJ` | MATCH |
| SaveButton | SaveButton > Save_Data | 1400 | `SCP.SCP0125_SAVE_STOCK_ADJ` | MATCH |
| SaveButton | SaveButton > Save_Data | 1661 | `SCP.SCP0125_SAVE_MKT_FCST_ELEC_DEMAND` | MATCH |
| SaveButton | SaveButton > Save_Data > Save_SecondOcv | 1923 | `SCP.SCP0125_SAVE_STOCK_SECOND_OCV` | MATCH |
| SaveButton | SaveButton > Save_Data > Save_SecondOcv > FindData_Main | 659 | GET SP 7개 재조회 | MATCH |
| 진입점 미연결 | GetSearchInfo | 241 | `SCP.SCP0125_GET_SEARCH_INFO` | MATCH |
| 진입점 미연결 | 필드 초기화 dtFcstType, dtIncoterms, dtStockType, dtDivision_GM, dtBefore_YN | 61~68 | `biz:CommonData.CommonDataList` [code=LookupCommon] | BIZ_MATCH |

### 2-1. 조회 시트 분기 (FindData_Main)

GET SP 7개의 호출 지점은 FindData_Main:659 1곳임. 활성 시트명(_sActiveSheetName) 분기 줄과 SP명 대응은 아래와 같음. 대응은 SP명 기준이며 정적 추출로 연결 근거는 미확인임.

| 활성 시트 | 분기 줄 | GetCheckedListValue 호출 | SP명 대응 후보 |
|---|---:|---:|---|
| MKT FCST | 561 | 564 | SCP0125_GET_MKT_FCST_ADJ |
| Stock | 572 | 577 | SCP0125_GET_STOCK_ADJ, SCP0125_GET_STOCK_ADJ_UC |
| Stock(Elec. Plant) | 588 | 593 | SCP0125_GET_STOCK_ELEC_PLNT, SCP0125_GET_STOCK_ELEC_PLNT_UC |
| Elec. Demand | 603 | 없음 | SCP0125_GET_MKT_FCST_ELEC_DEMAND |
| Stock(2nd OCV) | 612 | 없음 | SCP0125_GET_STOCK_SECOND_OCV |

## 3. 엔드포인트 전체 표

| 엔드포인트 | 상태 | 호출 수 | SP | 참조 테이블, 뷰 (임시 테이블 제외) | 쓰기 대상 |
|---|---|---:|---|---|---|
| `biz:CommonData.CommonDataList` [code=LookupCommon] | BIZ_MATCH | 5 | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 |
| `SCP.SCP0125_GET_SEARCH_INFO` | MATCH | 1 | SCP0125_GET_SEARCH_INFO | DM_MST_VERSION, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SSO_USER_INFO, SCM_MST_SSO_DEPT_INFO, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN (STRING_SPLIT 참조) | 없음 |
| `SCP.SCP0125_GET_MKT_FCST_ADJ` | MATCH | 1 | SCP0125_GET_MKT_FCST_ADJ | DM_PLN_NET_DEMAND, SCM_MST_ITEM_SN, SCP_OPMZ_DMD_ADJ, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 |
| `SCP.SCP0125_GET_STOCK_ADJ` | MATCH | 1 | SCP0125_GET_STOCK_ADJ | SCM_SYS_CALENDAR_M, SCM_MST_MODELING, DM_PLN_NET_DEMAND, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCM_MST_BOM_SN_V, SCM_MST_SITE, SCP_MST_FINAL_ITEM, DM_MST_VERSION, SCM_DNM_STOCK, SCM_ITEM_M_SN, SCM_DNM_STOCK_AGING_V, SCM_DNM_INTRANSIT_C, SCM_MST_LOCATION, SCM_DNM_INTRANSIT_V, SCM_MST_FINAL_ITEM_V, SCM_MST_VMI_INT_SLOC, SCP_MST_CELL_PROD_ASSY_MAP, SCP_OPMZ_INV_ADJ, SCM_MST_ITEM_SN, SCM_ADM_LOOKUP_MASTER_DETAIL (FN_GET_ITEM_OPERATION_GROUP 참조) | 임시 테이블만 |
| `SCP.SCP0125_GET_STOCK_ADJ_UC` | MATCH | 1 | SCP0125_GET_STOCK_ADJ_UC | SCP0125_GET_STOCK_ADJ 와 참조 목록 같음 (20개) | 임시 테이블만 |
| `SCP.SCP0125_GET_STOCK_ELEC_PLNT` | MATCH | 1 | SCP0125_GET_STOCK_ELEC_PLNT | SCM_SYS_CALENDAR_M, SCM_MST_MODELING, DM_PLN_NET_DEMAND, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCM_MST_DIVISION, SCM_DNM_STOCK, SCM_ITEM_M_SN, SCM_MST_SITE, SCP_OPT_ENG_DEMAND_SN, SCP_OPT_ENG_BOM_ELEC_SN, SCP_OPMZ_INV_ADJ, SCM_MST_ITEM_SN, SCM_ADM_LOOKUP_MASTER_DETAIL | 임시 테이블만 |
| `SCP.SCP0125_GET_STOCK_ELEC_PLNT_UC` | MATCH | 1 | SCP0125_GET_STOCK_ELEC_PLNT_UC | SCP0125_GET_STOCK_ELEC_PLNT 목록에서 SCP_OPT_ENG_BOM_ELEC_SN 빠짐 (12개) | 임시 테이블만 |
| `SCP.SCP0125_GET_MKT_FCST_ELEC_DEMAND` | MATCH | 1 | SCP0125_GET_MKT_FCST_ELEC_DEMAND | SCP_ANL_PRODUCTION_PLAN, SCM_MST_ITEM_SN, SCP_OPMZ_DMD_ELEC | 없음 |
| `SCP.SCP0125_GET_STOCK_SECOND_OCV` | MATCH | 1 | SCP0125_GET_STOCK_SECOND_OCV | SCM_MST_ITEM_SN, SCM_MST_BOM_SN_V, SCM_MST_SITE, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCM_DNM_STOCK_SN, SCM_MST_MMD_OPERATION_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_OPMZ_INV_SECOND_OCV | 임시 테이블만 |
| `SCP.SCP0125_SAVE_MKT_FCST_ADJ` | MATCH | 1 | SCP0125_SAVE_MKT_FCST_ADJ | DM_PLN_NET_DEMAND | SCP_OPMZ_DMD_ADJ (INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH (INSERT) |
| `SCP.SCP0125_SAVE_STOCK_ADJ` | MATCH | 1 | SCP0125_SAVE_STOCK_ADJ | 없음 | SCP_OPMZ_INV_ADJ (INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH (INSERT) |
| `SCP.SCP0125_SAVE_MKT_FCST_ELEC_DEMAND` | MATCH | 1 | SCP0125_SAVE_MKT_FCST_ELEC_DEMAND | SCP_ANL_PRODUCTION_PLAN, SCP_OPMZ_DMD_ELEC | SCP_OPMZ_DMD_ELEC (INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH (INSERT) |
| `SCP.SCP0125_SAVE_STOCK_SECOND_OCV` | MATCH | 1 | SCP0125_SAVE_STOCK_SECOND_OCV | 없음 | SCP_OPMZ_INV_SECOND_OCV (INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH (INSERT) |

저장 SP 4개는 PR_SCM_SYS_LOG_BATCH 를 EXEC 하고 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 을 참조함.

## 4. 이벤트 배선 표

| 대상 | 이벤트 | 핸들러 | 연결 위치 | 추출된 처리 내용 |
|---|---|---|---|---|
| this | Load | `Form_Load` | .ctor:164 | 처리 내용 확인 필요 |
| cboDivision | SelectedIndexChanged | `ClbDivision_SelectedIndexChanged` | InitEvent:427 | 처리 내용 확인 필요. RefreshPlanDate, RefreshVersionNo, RefreshSiteByDivision 호출 여부 확인 필요 |
| cboPlanDate | SelectedIndexChanged | `CboPlanDate_SelectedIndexChanged` | InitEvent:428 | 처리 내용 확인 필요 |
| spdMain | CellClick | `spdMain_CellClick` | InitEvent:430 | 처리 내용 확인 필요 |
| spdMain | CellDoubleClick | `SpdMain_CellDoubleClick` | InitEvent:431 | 처리 내용 확인 필요 |
| spdMain | ActiveSheetChanged | `SpdMain_ActiveSheetChanged` | InitEvent:432 | dpPlanDate_Days.Text 를 DateTime.Now.ToShortDateString() 으로 설정함 (2039) |
| spdMain | ActiveSheetChanging | `spdSub_ActiveSheetChanging` | InitEvent:433 | 핸들러명 접두어 spdSub, 대상 spdMain 임. 처리 내용 확인 필요 |
| spdMain | ClipboardPasted | `SpdMain_ClipboardPasted` | InitEvent:434 | 붙여넣은 셀 Text 를 dtFcstType NAME 과 비교해 CODE 조회함 (2247). dtStockType 같은 방식 (2264) |
| spdMain | ComboSelChange | `SpdMain_ComboSelChange` | InitEvent:435 | dtFcstType NAME → CODE (2306), dtStockType NAME → CODE (2315, 2369), dtPlant.Rows[0] PLANT_ID (2328, 2347) |

## 5. Grid 구성 방식

구성 방식: `META(프레임워크) (+코드 표시/라벨 변경)`

- 메타 테이블 SCM_MST_SHEET_COLUMNS, PROGRAM_ID SCP0125 102행임. 시트별 18(Elec. Demand) + 22(MKT FCST) + 22(STOCK) + 19(Stock(2nd OCV)) + 21(Stock(Elec. Plant)) 합계와 일치함.
- 시트 생성은 CreateSpread:312~316 AddSheet 5회임.
- 컬럼 생성은 SpreadInfo.SetSheetHeaderColumn 호출 5곳임: InitSpread:355 MKT FCST, 375 Stock, 383 Stock(Elec. Plant), 390 Elec. Demand, 399 Stock(2nd OCV).
- SetSpreadInit:422 에서 SetSheetHeaderColumnSCP(siObj, 1, false, "") 호출함. SetSpreadInit:418~419 는 sheetName "MKT FCST" 조건 안에 있음.
- InitSpread:363~364 Stock 분기(360~375 줄) 안에서 drLine 의 CODE, NAME 을 읽음.
- 코드 표시 변경은 SetVisibleSheetColumns:447~473 SetVisibleSheetColumn 9회임. division 값은 SetVisibleSheetColumns:440 GetCheckedListValue 로 얻음.

### 5-1. division별 차이 (SetVisibleSheetColumns)

| 시트 조건 | division 조건 | 컬럼 | 폭 | 표시 | 줄 |
|---|---|---|---:|---|---:|
| MKT FCST | division == "40" | PROJECT_CODE | 0 | 숨김 | 447 |
| MKT FCST | division == "40" | PROJECT_CODE_40 | 100 | 표시 | 448 |
| MKT FCST | 40 외 | PROJECT_CODE | 100 | 표시 | 452 |
| MKT FCST | 40 외 | PROJECT_CODE_40 | 0 | 숨김 | 453 |
| Stock 또는 Stock(Elec. Plant) | 시트 Stock 이고 division == "81_UC" | LINE_ID | 100 | 표시 | 461 |
| Stock 또는 Stock(Elec. Plant) | 시트 Stock 이고 division == "81_UC" | BEFORE_DEGAS | 80 | 표시 | 462 |
| Stock 또는 Stock(Elec. Plant) | 그 외 | LINE_ID | 0 | 숨김 | 467 |
| Stock 또는 Stock(Elec. Plant) | 그 외 | BEFORE_DEGAS | 0 | 숨김 | 468 |
| Elec. Demand | 조건 없음 | LINE_ID | 100 | 표시 | 473 |

### 5-2. 표시 컬럼 수 (메타 + 코드 분기 반영)

grid_effective.csv 는 14개 division 전부 메타 기본 수(22, 22, 21, 18, 19)로 집계함. 위 코드 분기를 반영하면 아래 수가 나옴.

| 시트 | 메타 | 40 | 81_UC | 그 외 12개 division |
|---|---:|---:|---:|---:|
| MKT FCST | 22 | 21 (PROJECT_CODE 숨김) | 21 (PROJECT_CODE_40 숨김) | 21 (PROJECT_CODE_40 숨김) |
| STOCK | 22 | 20 | 22 | 20 (LINE_ID, BEFORE_DEGAS 숨김) |
| Stock(Elec. Plant) | 21 | 21 | 21 | 21 (메타에 LINE_ID, BEFORE_DEGAS 없음) |
| Elec. Demand | 18 | 18 | 18 | 18 |
| Stock(2nd OCV) | 19 | 19 | 19 | 19 |

## 6. 확인 필요 항목

1. GetSearchInfo:241 진입점 미연결로 추출됨. Form_Load, ClbDivision_SelectedIndexChanged, RefreshVersionNo 중 어디서 호출하는지 확인 필요.
2. `SCP.SCP0125_GET_STOCK_ADJ` 와 `SCP.SCP0125_GET_STOCK_ADJ_UC`, `SCP.SCP0125_GET_STOCK_ELEC_PLNT` 와 `SCP.SCP0125_GET_STOCK_ELEC_PLNT_UC` 를 고르는 조건 확인 필요. 호출 지점은 FindData_Main:659 1곳임.
3. Stock(Elec. Plant) 시트 저장 SP 미확인. SCP0125_GET_STOCK_ELEC_PLNT 가 SCP_OPMZ_INV_ADJ 를 읽고 SCP0125_SAVE_STOCK_ADJ 가 같은 테이블에 씀.
4. SaveButton 경로 중 Save_SecondOcv 뒤 FindData_Main 재호출만 추출됨. 다른 저장 SP 3개 뒤 재조회 여부 확인 필요.
5. `biz:CommonData.CommonDataList` 5건(dtFcstType, dtIncoterms, dtStockType, dtDivision_GM, dtBefore_YN)의 LOOKUP 그룹 코드 값 확인 필요.
6. 메타 시트명 STOCK, 코드 시트명 Stock 대소문자 다름. 프레임워크 시트명 비교 방식 확인 필요.
7. SetVisibleSheetColumns:440 GetCheckedListValue 결과가 division 2개 이상 선택일 때 "40", "81_UC" 비교 결과 확인 필요.
8. dtPlant, dtVersionNo, dtPlantSiteAll, drLine, dtTemp 데이터 출처 SP 확인 필요.
9. "Plan Date" 라벨 2개(lciPlanDate → cboPlanDate, lciPlanDate_Days → dpPlanDate_Days)의 시트별 표시 전환 확인 필요.
10. usrLayoutControl1 (657x184) parent 값 없음. 화면 사용 여부 확인 필요.
11. Form_Load, spdMain_CellClick, SpdMain_CellDoubleClick, CboPlanDate_SelectedIndexChanged, spdSub_ActiveSheetChanging 처리 내용 확인 필요.
12. EditButton:516, Insert_Row:732 의 버튼 연결 확인 필요.

=== FILE: source_links.md ===
# SCP0125 소스 링크

기준 경로: AS-IS 소스 루트 아래 `06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0125_Workbench.cs:61](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L61) | 필드 dtFcstType | 61 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0125_Workbench.cs:62](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L62) | 필드 dtIncoterms | 62 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0125_Workbench.cs:63](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L63) | 필드 dtStockType | 63 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0125_Workbench.cs:64](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L64) | 필드 dtDivision_GM | 64 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0125_Workbench.cs:68](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L68) | 필드 dtBefore_YN | 68 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0125_Workbench.cs:241](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L241) | GetSearchInfo | 241 | SCP.SCP0125_GET_SEARCH_INFO |
| [SCP0125_Workbench.cs:659](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L659) | FindData_Main | 659 | SCP.SCP0125_GET_MKT_FCST_ADJ |
| [SCP0125_Workbench.cs:659](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L659) | FindData_Main | 659 | SCP.SCP0125_GET_STOCK_ADJ |
| [SCP0125_Workbench.cs:659](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L659) | FindData_Main | 659 | SCP.SCP0125_GET_STOCK_ADJ_UC |
| [SCP0125_Workbench.cs:659](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L659) | FindData_Main | 659 | SCP.SCP0125_GET_STOCK_ELEC_PLNT |
| [SCP0125_Workbench.cs:659](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L659) | FindData_Main | 659 | SCP.SCP0125_GET_STOCK_ELEC_PLNT_UC |
| [SCP0125_Workbench.cs:659](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L659) | FindData_Main | 659 | SCP.SCP0125_GET_MKT_FCST_ELEC_DEMAND |
| [SCP0125_Workbench.cs:659](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L659) | FindData_Main | 659 | SCP.SCP0125_GET_STOCK_SECOND_OCV |
| [SCP0125_Workbench.cs:1100](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L1100) | Save_Data | 1100 | SCP.SCP0125_SAVE_MKT_FCST_ADJ |
| [SCP0125_Workbench.cs:1400](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L1400) | Save_Data | 1400 | SCP.SCP0125_SAVE_STOCK_ADJ |
| [SCP0125_Workbench.cs:1661](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L1661) | Save_Data | 1661 | SCP.SCP0125_SAVE_MKT_FCST_ELEC_DEMAND |
| [SCP0125_Workbench.cs:1923](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L1923) | Save_SecondOcv | 1923 | SCP.SCP0125_SAVE_STOCK_SECOND_OCV |

## 2. 이벤트 연결

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0125_Workbench.cs:164](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L164) | .ctor | 164 | this.Load += Form_Load |
| [SCP0125_Workbench.cs:427](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L427) | InitEvent | 427 | cboDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |
| [SCP0125_Workbench.cs:428](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L428) | InitEvent | 428 | cboPlanDate.SelectedIndexChanged += CboPlanDate_SelectedIndexChanged |
| [SCP0125_Workbench.cs:430](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L430) | InitEvent | 430 | spdMain.CellClick += spdMain_CellClick |
| [SCP0125_Workbench.cs:431](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L431) | InitEvent | 431 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [SCP0125_Workbench.cs:432](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L432) | InitEvent | 432 | spdMain.ActiveSheetChanged += SpdMain_ActiveSheetChanged |
| [SCP0125_Workbench.cs:433](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L433) | InitEvent | 433 | spdMain.ActiveSheetChanging += spdSub_ActiveSheetChanging |
| [SCP0125_Workbench.cs:434](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L434) | InitEvent | 434 | spdMain.ClipboardPasted += SpdMain_ClipboardPasted |
| [SCP0125_Workbench.cs:435](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L435) | InitEvent | 435 | spdMain.ComboSelChange += SpdMain_ComboSelChange |

## 3. Grid 시트, 컬럼 정의

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0125_Workbench.cs:312](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L312) | CreateSpread | 312~316 | AddSheet MKT FCST, Stock, Stock(Elec. Plant), Elec. Demand, Stock(2nd OCV) |
| [SCP0125_Workbench.cs:318](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L318) | CreateSpread | 318~333 | GetSheetInfo 시트 5개 |
| [SCP0125_Workbench.cs:336](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L336) | CreateSpread | 336 | ChangeSheet |
| [SCP0125_Workbench.cs:355](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L355) | InitSpread | 345, 355 | MKT FCST InitSheet, SetSheetHeaderColumn |
| [SCP0125_Workbench.cs:375](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L375) | InitSpread | 360, 363~364, 375 | Stock InitSheet, drLine CODE/NAME, SetSheetHeaderColumn |
| [SCP0125_Workbench.cs:383](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L383) | InitSpread | 381, 383 | Stock(Elec. Plant) InitSheet, SetSheetHeaderColumn |
| [SCP0125_Workbench.cs:390](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L390) | InitSpread | 388, 390 | Elec. Demand InitSheet, SetSheetHeaderColumn |
| [SCP0125_Workbench.cs:399](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L399) | InitSpread | 397, 399 | Stock(2nd OCV) InitSheet, SetSheetHeaderColumn |
| [SCP0125_Workbench.cs:409](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L409) | InitSpread | 409~410 | ChangeSheet(0), ChangeActiveSheet MKT FCST |
| [SCP0125_Workbench.cs:418](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L418) | SetSpreadInit | 418~422 | ChangeSheet(0), InitSheet(0), SetSheetHeaderColumnSCP |
| [SCP0125_Workbench.cs:440](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L440) | SetVisibleSheetColumns | 440 | GetCheckedListValue (division) |
| [SCP0125_Workbench.cs:447](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L447) | SetVisibleSheetColumns | 447~453 | MKT FCST PROJECT_CODE, PROJECT_CODE_40 표시 전환 |
| [SCP0125_Workbench.cs:461](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L461) | SetVisibleSheetColumns | 461~468 | Stock LINE_ID, BEFORE_DEGAS 표시 전환 (81_UC) |
| [SCP0125_Workbench.cs:473](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L473) | SetVisibleSheetColumns | 473 | Elec. Demand LINE_ID 표시 |
| [SCP0125_Workbench.cs:516](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L516) | EditButton | 516 | GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) |
| [SCP0125_Workbench.cs:561](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L561) | FindData_Main | 561, 564 | MKT FCST 분기, GetCheckedListValue |
| [SCP0125_Workbench.cs:572](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L572) | FindData_Main | 572, 577 | Stock 분기, GetCheckedListValue |
| [SCP0125_Workbench.cs:588](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L588) | FindData_Main | 588, 593 | Stock(Elec. Plant) 분기, GetCheckedListValue |
| [SCP0125_Workbench.cs:603](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L603) | FindData_Main | 603 | Elec. Demand 분기 |
| [SCP0125_Workbench.cs:612](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L612) | FindData_Main | 612 | Stock(2nd OCV) 분기 |
| [SCP0125_Workbench.Designer.cs:428](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.Designer.cs#L428) | InitializeComponent | 428~431 | 컬럼 헤더 스타일 HorizontalAlignment, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced, VerticalAlignment |

## 4. 데이터 컬럼 읽기, 조회조건 값

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0125_Workbench.cs:214](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L214) | InitControls | 214~216 | dr CODE, NAME, DIVISION_ID / dtPlantSiteAll PLANT_ID, DIVISION_ID |
| [SCP0125_Workbench.cs:256](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L256) | RefreshPlanDate | 256 | GetCheckedListValue |
| [SCP0125_Workbench.cs:268](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L268) | RefreshPlanDate | 268 | dpPlanDate_Days.Text = DateTime.Now.ToShortDateString() |
| [SCP0125_Workbench.cs:283](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L283) | RefreshVersionNo | 283~284 | GetCheckedListValue 2회 |
| [SCP0125_Workbench.cs:294](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L294) | RefreshSiteByDivision | 294 | GetCheckedListValue |
| [SCP0125_Workbench.cs:732](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L732) | Insert_Row | 732 | dtVersionNo 필터(DIVISION_ID, CODE) 결과 YYYYMMDD |
| [SCP0125_Workbench.cs:2039](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L2039) | SpdMain_ActiveSheetChanged | 2039 | dpPlanDate_Days.Text = DateTime.Now.ToShortDateString() |
| [SCP0125_Workbench.cs:2247](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L2247) | SpdMain_ClipboardPasted | 2247 | dtFcstType NAME → CODE |
| [SCP0125_Workbench.cs:2264](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L2264) | SpdMain_ClipboardPasted | 2264 | dtStockType NAME → CODE |
| [SCP0125_Workbench.cs:2306](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L2306) | SpdMain_ComboSelChange | 2306 | dtFcstType NAME → CODE |
| [SCP0125_Workbench.cs:2315](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L2315) | SpdMain_ComboSelChange | 2315 | dtStockType NAME → CODE |
| [SCP0125_Workbench.cs:2328](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L2328) | SpdMain_ComboSelChange | 2328 | dtPlant.Rows[0] PLANT_ID |
| [SCP0125_Workbench.cs:2347](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L2347) | SpdMain_ComboSelChange | 2347 | dtPlant.Rows[0] PLANT_ID |
| [SCP0125_Workbench.cs:2369](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L2369) | SpdMain_ComboSelChange | 2369 | dtStockType NAME → CODE |
| [SCP0125_Workbench.cs:2386](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L2386) | GetOperationByLine | 2386 | dtPlant.Rows[0] PLANT_ID |
| [SCP0125_Workbench.cs:2393](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.cs#L2393) | GetOperationByLine | 2393 | dtTemp.Rows[0] OPERATION_ID |

## 5. 컨트롤 선언, 속성 (Designer.cs)

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0125_Workbench.Designer.cs:33](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.Designer.cs#L33) | 필드 선언 | 33~54 | 컨트롤 22개 |
| [SCP0125_Workbench.Designer.cs:98](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.Designer.cs#L98) | InitializeComponent | 98~103 | usrConditionPanel1 Dock Top, 1093x45, HidePanel |
| [SCP0125_Workbench.Designer.cs:318](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.Designer.cs#L318) | InitializeComponent | 311~318 | lciVersion "MKT FCST Ver." → cboVersion |
| [SCP0125_Workbench.Designer.cs:334](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.Designer.cs#L334) | InitializeComponent | 327~334 | lciPlanDate "Plan Date" → cboPlanDate |
| [SCP0125_Workbench.Designer.cs:343](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.Designer.cs#L343) | InitializeComponent | 343~349 | Division → cboDivision |
| [SCP0125_Workbench.Designer.cs:372](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.Designer.cs#L372) | InitializeComponent | 365~372 | layoutControlItem1 "Nick Name" → txtNickName |
| [SCP0125_Workbench.Designer.cs:384](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.Designer.cs#L384) | InitializeComponent | 377~384 | layoutControlItem3 "Model" → txtItem |
| [SCP0125_Workbench.Designer.cs:398](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.Designer.cs#L398) | InitializeComponent | 391~398 | lciPlanDate_Days "Plan Date" → dpPlanDate_Days |
| [SCP0125_Workbench.Designer.cs:406](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.Designer.cs#L406) | InitializeComponent | 406~411 | spdMain Dock Fill, 1093x529 |
| [SCP0125_Workbench.Designer.cs:469](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0125_Workbench/SCP0125_Workbench.Designer.cs#L469) | InitializeComponent | 469 | 폼 Text "SCP0125_Workbench" |

=== FILE: web_components.md ===
# SCP0125 화면 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 (LayoutControlItem.Text) | 크기 | TO-BE 후보 | 비고 |
|---|---|---|---|---|---|
| cboVersion | UsrComboBox | MKT FCST Ver. | 158x20 (항목 250x38) | Wijmo ComboBox | 값 목록 출처 확인 필요 |
| cboPlanDate | UsrComboBox | Plan Date | 139x20 (항목 200x38) | Wijmo ComboBox | SelectedIndexChanged 핸들러 있음 |
| cboDivision | UsrCombo | 미기재 (항목 컨트롤명 Division) | 152x20 (항목 200x38) | Wijmo MultiSelect 후보 | GetCheckedListValue 로 CODE 읽음. 다중 선택 여부 확인 필요 |
| txtNickName | UsrTextBox | Nick Name | 186x22 (항목 250x38) | 텍스트 입력 | |
| txtItem | UsrTextBox | Model | 186x22 (항목 250x38) | 텍스트 입력 | |
| dpPlanDate_Days | UsrDatePicker | Plan Date | 89x20 (항목 150x38) | Wijmo InputDate | 기본값 오늘 (RefreshPlanDate:268, SpdMain_ActiveSheetChanged:2039) |
| spdMain | FpSpread | 없음 | 1093x529, Dock Fill | Wijmo FlexGrid + 시트 탭 5개 | 시트 5개를 탭으로 전환함 |
| spdMain_Sheet1 | SheetView | 없음 | | 없음 | Designer 기본 시트. 코드가 AddSheet 로 5개 생성함 |
| usrConditionPanel1 | UsrConditionPanel | 없음 | 1093x45, Dock Top | 조회조건 영역 | UsrPanelType HidePanel |
| usrLayoutControl2 | UsrLayoutControl | Text "usrLayoutControl2" | 1093x45, Dock Fill | 조회조건 레이아웃 | parent usrConditionPanel1 |
| usrLayoutControl1 | UsrLayoutControl | 없음 | 657x184, Dock Fill | 확인 필요 | parent 값 없음 |
| emptySpaceItem1, emptySpaceItem2 | EmptySpaceItem | 없음 | 10x38, 1310x10 | 여백 | |
| imageList1 | ImageList | 없음 | | 확인 필요 | 사용처 미추출 |

"Plan Date" 라벨은 cboPlanDate, dpPlanDate_Days 2개 컨트롤에 붙음. 시트별 표시 전환 여부 확인 필요.

## 2. 화면 배치

- props.csv 에 SplitContainer Orientation, SplitterDistance 행 0건. 분할 컨트롤 없음.
- 상단: usrConditionPanel1 Dock Top, 높이 45.
- 하단: spdMain Dock Fill, 높이 529.
- 상하 비율 45 : 529 (7.8% : 92.2%, Designer 크기 기준). 좌우 분할 없음.
- 조회조건 레이아웃 그룹 layoutControlGroup2 크기 1330x68, 패널 높이 45 와 다름. 컨트롤 배치 순서(Location)는 props.csv 에 없어 확인 필요.

## 3. 시트별 Grid 컬럼

규칙: 메타 SCM_MST_SHEET_COLUMNS 행은 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 전부 '기본' 표시임. 코드 분기는 SetVisibleSheetColumns:447~473 이 바꿈. 라벨의 * 는 메타 원문임.

### 3-1. `MKT FCST` (메타 22, 코드 반영 21)

| 컬럼 | 라벨 | 출처 | division별 표시 |
|---|---|---|---|
| CELL_PROD_SITE_ID | Cell Prod site | META | 전체 |
| CHG_QTY | Changed Qty* | META | 전체 |
| CHG_RSN | Reason* | META | 전체 |
| CHG_TYPE | Change Type | META | 전체 |
| CUTOFF_YYYYMMDD | CUTOFF_YYYYMMDD | META | 전체 |
| DIVISION_ID | Division* | META | 전체 |
| DUE_DATE | Due Date* | META | 전체 |
| FCST_TYPE | FCST Type | META | 전체 |
| FCST_TYPE_NAME | FCST Type* | META | 전체 |
| INCOTERMS | Incoterms* | META | 전체 |
| ITEM_ID | Item* | META | 전체 |
| LAST_UPDATE_DATE | Last Update Date | META | 전체 |
| LAST_UPDATED_BY | Last Updated By | META | 전체 |
| NICK_NAME | Nick Name | META | 전체 |
| PLANT_SITE_ID | Plant site | META | 전체 |
| PRE_CHG_QTY | PRE_CHG_QTY | META | 전체 |
| PRE_CHG_RSN | PRE_CHG_RSN | META | 전체 |
| PROJECT_CODE | Project Code | META + 코드 | 40 숨김 (447), 그 외 폭 100 표시 (452) |
| PROJECT_CODE_40 | Project Code | META + 코드 | 40 폭 100 표시 (448), 그 외 숨김 (453) |
| QTY | Origin Qty | META | 전체 |
| SCM_SITE_ID | Sales site* | META | 전체 |
| VERSION_NO | Version* | META | 전체 |

### 3-2. `STOCK` (메타 22, 코드 반영 81_UC 22, 그 외 20)

코드 시트명은 Stock, 메타 시트명은 STOCK 임.

| 컬럼 | 라벨 | 출처 | division별 표시 |
|---|---|---|---|
| BEFORE_DEGAS | Before Degas* | META + 코드 | 81_UC 폭 80 표시 (462), 그 외 숨김 (468) |
| CHG_QTY | Changed Qty* | META | 전체 |
| CHG_RSN | Reason* | META | 전체 |
| CHG_TYPE | Change Type | META | 전체 |
| CUTOFF_YYYYMMDD | CUTOFF_YYYYMMDD | META | 전체 |
| DIVISION_ID | Division* | META | 전체 |
| FROM_SITE_ID | From site | META | 전체 |
| INCOTERMS | Incoterms | META | 전체 |
| INV_DATE | Date* | META | 전체 |
| ITEM_ID | Item* | META | 전체 |
| LAST_UPDATE_DATE | Last Update Date | META | 전체 |
| LAST_UPDATED_BY | Last Updated By | META | 전체 |
| LINE_ID | Line* | META + 코드 | 81_UC 폭 100 표시 (461), 그 외 숨김 (467). 콤보 값 drLine CODE, NAME (InitSpread:363~364) |
| NICK_NAME | Nick Name | META | 전체 |
| PRE_CHG_QTY | PRE_CHG_QTY | META | 전체 |
| PRE_CHG_RSN | PRE_CHG_RSN | META | 전체 |
| PROJECT_CODE | Project Code | META | 전체 |
| QTY | Origin Qty | META | 전체 |
| SCM_SITE_ID | SCM site* | META | 전체 |
| SRCE_DIVS_CD | SRCE_DIVS_CD | META | 전체 |
| STOCK_TYPE | Stock Type | META | 전체 |
| STOCK_TYPE_NAME | Stock Type* | META | 전체 |

### 3-3. `Stock(Elec. Plant)` (메타 21, 코드 반영 21)

SetVisibleSheetColumns:467~468 이 LINE_ID, BEFORE_DEGAS 숨김을 호출하지만 이 시트 메타에 두 컬럼 없음.

| 컬럼 | 라벨 | 출처 |
|---|---|---|
| CHG_QTY | Changed Qty* | META |
| CHG_RSN | Reason* | META |
| CHG_TYPE | Change Type | META |
| CUTOFF_YYYYMMDD | CUTOFF_YYYYMMDD | META |
| DIVISION_ID | Division* | META |
| FROM_SITE_ID | From site | META |
| INCOTERMS | Incoterms | META |
| INV_DATE | Date* | META |
| ITEM_ID | Item* | META |
| LAST_UPDATE_DATE | Last Update Date | META |
| LAST_UPDATED_BY | Last Updated By | META |
| LOCATION_CODE | Location* | META |
| NICK_NAME | Nick Name | META |
| PRE_CHG_QTY | PRE_CHG_QTY | META |
| PRE_CHG_RSN | PRE_CHG_RSN | META |
| PROJECT_CODE | Project Code | META |
| QTY | Origin Qty | META |
| SCM_SITE_ID | SCM site* | META |
| SRCE_DIVS_CD | SRCE_DIVS_CD | META |
| STOCK_TYPE | Stock Type | META |
| STOCK_TYPE_NAME | Stock Type* | META |

### 3-4. `Elec. Demand` (메타 18, 코드 반영 18)

| 컬럼 | 라벨 | 출처 | 비고 |
|---|---|---|---|
| CHG_QTY | Changed Qty* | META | |
| CHG_RSN | Reason* | META | |
| CHG_TYPE | Change Type | META | |
| DIVISION_ID | Division* | META | |
| ITEM_ID | Item* | META | |
| LAST_UPDATE_DATE | Last Update Date | META | |
| LAST_UPDATED_BY | Last Updated By | META | |
| LINE_ID | Line* | META + 코드 | 폭 100 표시 (473) |
| NICK_NAME | Nick Name | META | |
| OPERATION_ID | Operation ID* | META | GetOperationByLine:2393 OPERATION_ID 읽음 (연결 시트 확인 필요) |
| PLAN_START_YYYYMMDD | PLAN_START_YYYYMMDD | META | |
| PLAN_TYPE | Plan Type* | META | |
| PLANT_SITE_ID | Plant Site* | META | |
| PRE_CHG_QTY | PRE_CHG_QTY | META | |
| PRE_CHG_RSN | PRE_CHG_RSN | META | |
| QTY | Origin Qty | META | |
| SEQ | SEQ* | META | |
| YYYYMMDD | Date* | META | |

### 3-5. `Stock(2nd OCV)` (메타 19, 코드 반영 19)

| 컬럼 | 라벨 | 출처 |
|---|---|---|
| CHG_QTY | Changed Qty* | META |
| CHG_RSN | Reason* | META |
| CHG_TYPE | Change Type | META |
| CUTOFF_YYYYMMDD | CUTOFF_YYYYMMDD | META |
| DIVISION_ID | Division* | META |
| ITEM_ID | Item* | META |
| LAST_UPDATE_DATE | Last Update Date | META |
| LAST_UPDATED_BY | Last Updated By | META |
| NICK_NAME | Nick Name | META |
| OPERATION_ID | Operation ID* | META |
| OPERATION_NAME | Operation | META |
| PLANT_ID | Plant* | META |
| PRE_CHG_QTY | PRE_CHG_QTY | META |
| PRE_CHG_RSN | PRE_CHG_RSN | META |
| QTY | Origin Qty | META |
| SECOND_OCV_DATE | 2nd OCV Date | META |
| SECOND_OCV_TIME | 2nd OCV Time | META |
| STOCK_TYPE | Stock Type | META |
| STOCK_TYPE_NAME | Stock Type* | META |

### 3-6. 공통 헤더 스타일 (Designer.cs:428~431)

HorizontalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced", VerticalAlignment General.

## 4. 시트 연결 규칙

| 코드 시트명 (AddSheet 줄) | 메타 시트명 | 연결 규칙 | 컬럼 생성 호출 | 조회 분기 줄 |
|---|---|---|---|---:|
| MKT FCST (312) | MKT FCST | META+코드연결 | SetSheetHeaderColumn InitSpread:355 | 561 |
| Stock (313) | STOCK | META+코드연결 | SetSheetHeaderColumn InitSpread:375 | 572 |
| Stock(Elec. Plant) (314) | Stock(Elec. Plant) | META+코드연결 | SetSheetHeaderColumn InitSpread:383 | 588 |
| Elec. Demand (315) | Elec. Demand | META+코드연결 | SetSheetHeaderColumn InitSpread:390 | 603 |
| Stock(2nd OCV) (316) | Stock(2nd OCV) | META+코드연결 | SetSheetHeaderColumn InitSpread:399 | 612 |

- 시트 간 마스터, 디테일 연결 없음. 시트마다 조회 SP, 저장 SP 가 따로 있음.
- 시작 시트 MKT FCST (InitSpread:410).
- 콤보 컬럼 이름 → 코드 변환: FCST_TYPE_NAME → dtFcstType CODE, STOCK_TYPE_NAME → dtStockType CODE (SpdMain_ComboSelChange, SpdMain_ClipboardPasted). FCST_TYPE, STOCK_TYPE 컬럼에 넣는 대상 확인 필요.

=== FILE: oracle_migration.md ===
# SCP0125 Oracle 전환 분석

## 1. 호출 SP 인벤토리

| SP | 구분 | 실테이블, 뷰 | 임시 테이블 | 함수, EXEC 체인 |
|---|---|---|---|---|
| SCP0125_GET_SEARCH_INFO | 조회 | DM_MST_VERSION, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SSO_USER_INFO, SCM_MST_SSO_DEPT_INFO, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN | 없음 | STRING_SPLIT |
| SCP0125_GET_MKT_FCST_ADJ | 조회 | DM_PLN_NET_DEMAND, SCM_MST_ITEM_SN, SCP_OPMZ_DMD_ADJ, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | 없음 |
| SCP0125_GET_STOCK_ADJ | 조회 | SCM_SYS_CALENDAR_M, SCM_MST_MODELING, DM_PLN_NET_DEMAND, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCM_MST_BOM_SN_V, SCM_MST_SITE, SCP_MST_FINAL_ITEM, DM_MST_VERSION, SCM_DNM_STOCK, SCM_ITEM_M_SN, SCM_DNM_STOCK_AGING_V, SCM_DNM_INTRANSIT_C, SCM_MST_LOCATION, SCM_DNM_INTRANSIT_V, SCM_MST_FINAL_ITEM_V, SCM_MST_VMI_INT_SLOC, SCP_MST_CELL_PROD_ASSY_MAP, SCP_OPMZ_INV_ADJ, SCM_MST_ITEM_SN, SCM_ADM_LOOKUP_MASTER_DETAIL (20개) | #NET_DEMAND, #INVENTORY_ORG, #INVENTORY_AGING_ORG, #SCP_INVENTORY_I, #SCP_INTRANSIT_I, #CP_INFO (6개, UPDATE 2개) | FN_GET_ITEM_OPERATION_GROUP |
| SCP0125_GET_STOCK_ADJ_UC | 조회 | SCP0125_GET_STOCK_ADJ 와 같음 (20개) | SCP0125_GET_STOCK_ADJ 와 같음 (6개) | FN_GET_ITEM_OPERATION_GROUP |
| SCP0125_GET_STOCK_ELEC_PLNT | 조회 | SCM_SYS_CALENDAR_M, SCM_MST_MODELING, DM_PLN_NET_DEMAND, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCM_MST_DIVISION, SCM_DNM_STOCK, SCM_ITEM_M_SN, SCM_MST_SITE, SCP_OPT_ENG_DEMAND_SN, SCP_OPT_ENG_BOM_ELEC_SN, SCP_OPMZ_INV_ADJ, SCM_MST_ITEM_SN, SCM_ADM_LOOKUP_MASTER_DETAIL (13개) | #DIVISION, #INVENTORY_ORG, #SCP_INVENTORY_I (3개, UPDATE 1개) | 없음 |
| SCP0125_GET_STOCK_ELEC_PLNT_UC | 조회 | SCP0125_GET_STOCK_ELEC_PLNT 목록에서 SCP_OPT_ENG_BOM_ELEC_SN 제외 (12개) | SCP0125_GET_STOCK_ELEC_PLNT 와 같음 (3개) | 없음 |
| SCP0125_GET_MKT_FCST_ELEC_DEMAND | 조회 | SCP_ANL_PRODUCTION_PLAN, SCM_MST_ITEM_SN, SCP_OPMZ_DMD_ELEC | 없음 | 없음 |
| SCP0125_GET_STOCK_SECOND_OCV | 조회 | SCM_MST_ITEM_SN, SCM_MST_BOM_SN_V, SCM_MST_SITE, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCM_DNM_STOCK_SN, SCM_MST_MMD_OPERATION_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_OPMZ_INV_SECOND_OCV (8개) | #NICK_NAME_LIST, #OCV_EXCEPT_LIST (2개) | 없음 |
| SCP0125_SAVE_MKT_FCST_ADJ | 저장 | DM_PLN_NET_DEMAND (SELECT), SCP_OPMZ_DMD_ADJ (INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH (INSERT) | 없음 | EXEC PR_SCM_SYS_LOG_BATCH, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| SCP0125_SAVE_STOCK_ADJ | 저장 | SCP_OPMZ_INV_ADJ (INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH (INSERT) | 없음 | EXEC PR_SCM_SYS_LOG_BATCH, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| SCP0125_SAVE_MKT_FCST_ELEC_DEMAND | 저장 | SCP_ANL_PRODUCTION_PLAN (SELECT), SCP_OPMZ_DMD_ELEC (SELECT, INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH (INSERT) | 없음 | EXEC PR_SCM_SYS_LOG_BATCH, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| SCP0125_SAVE_STOCK_SECOND_OCV | 저장 | SCP_OPMZ_INV_SECOND_OCV (INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH (INSERT) | 없음 | EXEC PR_SCM_SYS_LOG_BATCH, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

### 1-1. 조회, 저장 SP 테이블 대응

| 쓰기 테이블 | 저장 SP | 같은 테이블을 읽는 조회 SP |
|---|---|---|
| SCP_OPMZ_DMD_ADJ | SCP0125_SAVE_MKT_FCST_ADJ | SCP0125_GET_MKT_FCST_ADJ |
| SCP_OPMZ_INV_ADJ | SCP0125_SAVE_STOCK_ADJ | SCP0125_GET_STOCK_ADJ, SCP0125_GET_STOCK_ADJ_UC, SCP0125_GET_STOCK_ELEC_PLNT, SCP0125_GET_STOCK_ELEC_PLNT_UC |
| SCP_OPMZ_DMD_ELEC | SCP0125_SAVE_MKT_FCST_ELEC_DEMAND | SCP0125_GET_MKT_FCST_ELEC_DEMAND |
| SCP_OPMZ_INV_SECOND_OCV | SCP0125_SAVE_STOCK_SECOND_OCV | SCP0125_GET_STOCK_SECOND_OCV |

## 2. 공통코드 분기

| 호출 | code | 경로 | 테이블 | 화면 필드 (줄) |
|---|---|---|---|---|
| biz:CommonData.CommonDataList | LookupCommon | Data.Common → Data.CallBizCommonData → UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | dtFcstType (61), dtIncoterms (62), dtStockType (63), dtDivision_GM (64), dtBefore_YN (68) |

5개 필드의 LOOKUP 그룹 코드 값은 Fact Pack 에 없음. 확인 필요.

## 3. FoxQuery 미등록, 직접 호출 SP

- FoxQuery 미등록 SP 0건. SP 12개 상태 MATCH.
- 직접 SQL 호출 0건.
- 주석 처리된 호출 0건.

## 4. Oracle 전환 확인 포인트

| 항목 | 대상 SP | 사실 | 확인 포인트 |
|---|---|---|---|
| MSSQL 함수 | SCP0125_GET_SEARCH_INFO | STRING_SPLIT 참조 | 금지 키워드임. Oracle 문자열 분리 방식으로 바꿈 |
| 임시 테이블 | SCP0125_GET_STOCK_ADJ, SCP0125_GET_STOCK_ADJ_UC | # 테이블 6개, INSERT 6회, UPDATE 2회 | GTT 또는 WITH 절 전환 방식 결정 필요 |
| 임시 테이블 | SCP0125_GET_STOCK_ELEC_PLNT, SCP0125_GET_STOCK_ELEC_PLNT_UC | # 테이블 3개, UPDATE 1회 | 같음 |
| 임시 테이블 | SCP0125_GET_STOCK_SECOND_OCV | # 테이블 2개, UPDATE 없음 | 같음 |
| 사용자 함수 | SCP0125_GET_STOCK_ADJ, SCP0125_GET_STOCK_ADJ_UC | FN_GET_ITEM_OPERATION_GROUP 참조 | Oracle 함수 존재 여부 확인 필요 |
| 배열 분리 함수 | 저장 SP 4개 | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조 | Oracle 함수 존재 여부, 저장 파라미터 전달 형식 확인 필요 |
| 로그 SP | 저장 SP 4개 | EXEC PR_SCM_SYS_LOG_BATCH, INSERT SCM_SYS_LOG_BATCH | Oracle 로그 SP 시그니처 확인 필요 |
| 뷰 | SCP0125_GET_STOCK_ADJ, _UC, SCP0125_GET_STOCK_SECOND_OCV | SCM_MST_BOM_SN_V, SCM_DNM_STOCK_AGING_V, SCM_DNM_INTRANSIT_V, SCM_MST_FINAL_ITEM_V | Oracle 뷰 존재 여부 확인 필요 |
| SP 쌍 차이 | SCP0125_GET_STOCK_ADJ, _UC | 참조 목록 36항목 같음 | 본문 차이 확인 필요. _UC 선택 조건 화면 코드에서 미확인 |
| SP 쌍 차이 | SCP0125_GET_STOCK_ELEC_PLNT, _UC | _UC 에 SCP_OPT_ENG_BOM_ELEC_SN 없음 | 본문 차이 확인 필요 |
| 메타 행 | 메타 테이블 | SCM_MST_SHEET_COLUMNS 102행, SCM_ADM_DB_SCRIPT_BACKUP 318행, TB_FX_GroupMenuAuth 3행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 | 이관 대상 메타 행 수 대조 필요 |

## 5. 난이도 (사실 근거)

| SP | 난이도 | 근거 |
|---|---|---|
| SCP0125_GET_STOCK_ADJ | 상 | 실테이블, 뷰 20개, 임시 테이블 6개, 사용자 함수 1개 |
| SCP0125_GET_STOCK_ADJ_UC | 상 | SCP0125_GET_STOCK_ADJ 와 같은 구성 |
| SCP0125_GET_STOCK_ELEC_PLNT | 중 | 실테이블 13개, 임시 테이블 3개 |
| SCP0125_GET_STOCK_ELEC_PLNT_UC | 중 | 실테이블 12개, 임시 테이블 3개 |
| SCP0125_GET_STOCK_SECOND_OCV | 중 | 실테이블, 뷰 8개, 임시 테이블 2개 |
| SCP0125_GET_SEARCH_INFO | 중 | 실테이블 10개, STRING_SPLIT 1건 |
| SCP0125_SAVE_MKT_FCST_ADJ | 중 | INSERT, UPDATE, DELETE, 배열 분리 함수 2개, 로그 SP |
| SCP0125_SAVE_STOCK_ADJ | 중 | 같음 |
| SCP0125_SAVE_MKT_FCST_ELEC_DEMAND | 중 | 같음, SCP_ANL_PRODUCTION_PLAN 읽기 추가 |
| SCP0125_SAVE_STOCK_SECOND_OCV | 중 | 같음 |
| SCP0125_GET_MKT_FCST_ADJ | 하 | 실테이블 4개, 임시 테이블 없음 |
| SCP0125_GET_MKT_FCST_ELEC_DEMAND | 하 | 실테이블 3개, 임시 테이블 없음 |

=== FILE: tobe_design.md ===
# SCP0125 TO-BE 설계 입력

## 1. 조회조건

| 라벨 원문 | AS-IS 컨트롤 | TO-BE 후보 | 확인된 사실 | 미확인 |
|---|---|---|---|---|
| Division 항목 (Text 미기재) | cboDivision (UsrCombo) | MultiSelect 후보 | GetCheckedListValue 로 CODE 읽음 (RefreshPlanDate:256, RefreshVersionNo:283~284, RefreshSiteByDivision:294, SetVisibleSheetColumns:440, FindData_Main:564, 577, 593). SelectedIndexChanged 핸들러 있음 | 목록 출처, 다중 선택 여부, 라벨 원문 |
| MKT FCST Ver. | cboVersion (UsrComboBox) | ComboBox | Insert_Row:732 에서 dtVersionNo 를 DIVISION_ID, CODE 로 걸러 YYYYMMDD 읽음 | 목록 출처, dtVersionNo 와 관계 |
| Plan Date | cboPlanDate (UsrComboBox) | ComboBox | SelectedIndexChanged 핸들러 있음 | 목록 출처, 처리 내용 |
| Plan Date | dpPlanDate_Days (UsrDatePicker) | InputDate | 기본값 오늘 (268). 시트 변경 때 오늘로 다시 설정 (2039) | cboPlanDate 와 시트별 전환 여부 |
| Nick Name | txtNickName (UsrTextBox) | 텍스트 입력 | | SP 파라미터명 |
| Model | txtItem (UsrTextBox) | 텍스트 입력 | | SP 파라미터명 |

## 2. 액션별 호출 API 후보

API 후보는 SP 1:1 대응으로 적음. API 경로명은 미확정임.

| 액션 | AS-IS 진입 | 호출 SP | 비고 |
|---|---|---|---|
| 화면 진입 | Form_Load (.ctor:164) | CommonDataList LookupCommon 5건, SCP0125_GET_SEARCH_INFO 후보 | GetSearchInfo:241 진입점 미연결. 호출 시점 확인 필요 |
| Division 변경 | ClbDivision_SelectedIndexChanged | 확인 필요 | RefreshPlanDate, RefreshVersionNo, RefreshSiteByDivision 연결 확인 필요 |
| Plan Date 변경 | CboPlanDate_SelectedIndexChanged | 확인 필요 | |
| 조회 MKT FCST | FindButton > FindData_Main (561, 659) | SCP0125_GET_MKT_FCST_ADJ | |
| 조회 Stock | FindData_Main (572, 659) | SCP0125_GET_STOCK_ADJ, SCP0125_GET_STOCK_ADJ_UC | 선택 조건 확인 필요 |
| 조회 Stock(Elec. Plant) | FindData_Main (588, 659) | SCP0125_GET_STOCK_ELEC_PLNT, SCP0125_GET_STOCK_ELEC_PLNT_UC | 선택 조건 확인 필요 |
| 조회 Elec. Demand | FindData_Main (603, 659) | SCP0125_GET_MKT_FCST_ELEC_DEMAND | |
| 조회 Stock(2nd OCV) | FindData_Main (612, 659) | SCP0125_GET_STOCK_SECOND_OCV | |
| 저장 MKT FCST | SaveButton > Save_Data (1100) | SCP0125_SAVE_MKT_FCST_ADJ | |
| 저장 Stock | SaveButton > Save_Data (1400) | SCP0125_SAVE_STOCK_ADJ | Stock(Elec. Plant) 저장 SP 확인 필요 |
| 저장 Elec. Demand | SaveButton > Save_Data (1661) | SCP0125_SAVE_MKT_FCST_ELEC_DEMAND | |
| 저장 Stock(2nd OCV) | SaveButton > Save_Data > Save_SecondOcv (1923) | SCP0125_SAVE_STOCK_SECOND_OCV | 저장 뒤 FindData_Main 재조회 |
| 행 추가 | Insert_Row (732) | 없음 | 버튼 연결 확인 필요 |
| 편집 | EditButton (516) | 없음 | 활성 시트 GetSheetInfo |
| 시트 변경 | SpdMain_ActiveSheetChanged, spdSub_ActiveSheetChanging | 없음 | dpPlanDate_Days 오늘로 설정. SetVisibleSheetColumns 재호출 여부 확인 필요 |
| 셀 콤보 선택 | SpdMain_ComboSelChange | 없음 (화면 내 변환) | NAME → CODE (dtFcstType, dtStockType), dtPlant PLANT_ID |
| 붙여넣기 | SpdMain_ClipboardPasted | 없음 (화면 내 변환) | NAME → CODE (dtFcstType, dtStockType) |
| 셀 클릭, 더블클릭 | spdMain_CellClick, SpdMain_CellDoubleClick | 확인 필요 | |

## 3. division별 Grid 변형 요약

| 시트 | 메타 컬럼 | division 40 | division 81_UC | 그 외 12개 |
|---|---:|---|---|---|
| MKT FCST | 22 | PROJECT_CODE_40 표시, PROJECT_CODE 숨김 (21) | PROJECT_CODE 표시, PROJECT_CODE_40 숨김 (21) | 81_UC 와 같음 (21) |
| Stock | 22 | LINE_ID, BEFORE_DEGAS 숨김 (20) | LINE_ID 폭 100, BEFORE_DEGAS 폭 80 표시 (22) | 40 과 같음 (20) |
| Stock(Elec. Plant) | 21 | 변형 없음 (21) | 변형 없음 (21) | 변형 없음 (21) |
| Elec. Demand | 18 | LINE_ID 폭 100 표시 (18) | 같음 | 같음 |
| Stock(2nd OCV) | 19 | 변형 없음 (19) | 같음 | 같음 |

TO-BE 는 메타 SCM_MST_SHEET_COLUMNS 행 102개 그대로 쓰고 위 표시 전환을 화면 코드 또는 메타 division 행으로 옮겨야 함. 방식 결정 필요.

## 4. 권한 (C/R/U/D) 관련 사실

| 항목 | 사실 |
|---|---|
| 메뉴 권한 메타 | TB_FX_GroupMenuAuth 3행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행. 행 내용 미확인 |
| R | FindButton → GET SP 7개 |
| C, U, D | SaveButton → 저장 SP 4개. SP 마다 INSERT, UPDATE, DELETE 함 |
| 행 삭제 UI | 진입점 미추출. 저장 SP 안 DELETE 대상 행 표시 방식 확인 필요 |
| 저장 로그 | 저장 SP 4개가 SCM_SYS_LOG_BATCH 에 INSERT 함 |

## 5. 미확정 사항

1. GetSearchInfo (SCP0125_GET_SEARCH_INFO) 호출 시점, 결과 사용처.
2. _UC SP 2개 선택 조건.
3. Stock(Elec. Plant) 시트 저장 SP.
4. 저장 SP 3개(1100, 1400, 1661) 뒤 재조회 여부.
5. 공통코드 5건 LOOKUP 그룹 코드 값.
6. 조회조건 컨트롤 목록 출처 SP와 파라미터명 (cboDivision, cboVersion, cboPlanDate, txtNickName, txtItem, dpPlanDate_Days).
7. "Plan Date" 컨트롤 2개 시트별 표시 전환.
8. division 다중 선택 때 Grid 표시 전환 비교값.
9. 메타 시트명 STOCK, 코드 시트명 Stock 대소문자 차이 처리.
10. 권한 메타 5행 내용 (TB_FX_GroupMenuAuth 3, TB_FX_MenuItemInfo 1, TB_FX_ProgramInfo 1).
11. dtPlant, dtPlantSiteAll, dtVersionNo, drLine, dtTemp 데이터 출처.
12. Form_Load, spdMain_CellClick, SpdMain_CellDoubleClick, CboPlanDate_SelectedIndexChanged, spdSub_ActiveSheetChanging 처리 내용.

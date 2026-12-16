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

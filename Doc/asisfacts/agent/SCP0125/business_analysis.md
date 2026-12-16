# SCP0125 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0125 |
| 폼 | SCP0125_Workbench (Designer.cs:469 Text "SCP0125_Workbench") |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0125_Workbench\SCP0125_Workbench.csproj (.sln 미등록, current 로 취급함) |
| 업무 목적 | 시트 5개의 조정 수량을 조회하고 저장함. 업무 정의 문서 미확인 |
| 범위 | 시트 5개, 엔드포인트 13개, SP 12개, 공통코드 Biz 1개 |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1행 내용 미확인) |

| 시트 | 조회 SP | 저장 SP | 저장 테이블 |
|---|---|---|---|
| MKT FCST | SCP0125_GET_MKT_FCST_ADJ | SCP0125_SAVE_MKT_FCST_ADJ | SCP_OPMZ_DMD_ADJ |
| Stock | SCP0125_GET_STOCK_ADJ, SCP0125_GET_STOCK_ADJ_UC | SCP0125_SAVE_STOCK_ADJ | SCP_OPMZ_INV_ADJ |
| Stock(Elec. Plant) | SCP0125_GET_STOCK_ELEC_PLNT, SCP0125_GET_STOCK_ELEC_PLNT_UC | 확인 필요 | 확인 필요 |
| Elec. Demand | SCP0125_GET_MKT_FCST_ELEC_DEMAND | SCP0125_SAVE_MKT_FCST_ELEC_DEMAND | SCP_OPMZ_DMD_ELEC |
| Stock(2nd OCV) | SCP0125_GET_STOCK_SECOND_OCV | SCP0125_SAVE_STOCK_SECOND_OCV | SCP_OPMZ_INV_SECOND_OCV |

- 시트와 SP 대응은 FindData_Main 분기 줄(561, 572, 588, 603, 612)과 SP명 기준임. 분기 안에서 SP명을 넘기는 줄은 정적 추출로 미확인
- 주석 처리된 호출 0건

## 2. 사용자 시나리오

| No | 행위 | 시스템 처리 | 결과 |
|---|---|---|---|
| S1 | 화면 열기 | Form_Load 실행. CreateSpread:312~316 AddSheet 5회. InitSpread:409 ChangeSheet(0), InitSpread:410 ChangeActiveSheet | MKT FCST 시트 활성. 공통코드 5건 적재 시점 확인 필요 |
| S2 | cboDivision 선택 변경 | ClbDivision_SelectedIndexChanged 실행 | 처리 내용 확인 필요 |
| S3 | cboPlanDate 선택 변경 | CboPlanDate_SelectedIndexChanged 실행 | 처리 내용 확인 필요 |
| S4 | 시트 탭 이동 | spdSub_ActiveSheetChanging, SpdMain_ActiveSheetChanged 실행 | dpPlanDate_Days 를 오늘 날짜로 다시 설정함 (2039) |
| S5 | 조회 | FindButton > FindData_Main. 활성 시트명(_sActiveSheetName)으로 분기 후 FindData_Main:659 에서 GET SP 호출 | 활성 시트에 결과 표시 |
| S6 | 콤보 셀 선택 | SpdMain_ComboSelChange 실행 | dtFcstType, dtStockType 에서 NAME 으로 CODE 조회 (2306, 2315, 2369). dtPlant.Rows[0] PLANT_ID 읽음 (2328, 2347) |
| S7 | 셀 붙여넣기 | SpdMain_ClipboardPasted 실행 | 붙여넣은 Text 로 dtFcstType CODE (2247), dtStockType CODE (2264) 조회 |
| S8 | 행 추가 | Insert_Row:732 | dtVersionNo 를 DIVISION_ID, CODE 로 걸러 YYYYMMDD 읽음. 버튼 연결 확인 필요 |
| S9 | 저장 | SaveButton > Save_Data. 시트별 SAVE SP 호출 | 대상 테이블 INSERT, UPDATE, DELETE. SCM_SYS_LOG_BATCH INSERT |
| S10 | Stock(2nd OCV) 저장 뒤 | Save_SecondOcv > FindData_Main | GET SP 재조회. 다른 저장 SP 3개 뒤 재조회 여부 확인 필요 |
| S11 | 셀 클릭, 더블클릭 | spdMain_CellClick, SpdMain_CellDoubleClick 실행 | 처리 내용 확인 필요 |

## 3. 업무 흐름도

```
[화면 열기] Form_Load
  → CreateSpread: 시트 5개 생성 (MKT FCST, Stock, Stock(Elec. Plant), Elec. Demand, Stock(2nd OCV))
  → InitSpread: SetSheetHeaderColumn 5회 (메타 SCM_MST_SHEET_COLUMNS 102행)
  → 시작 시트 MKT FCST
  → 공통코드 biz:CommonData.CommonDataList 5건 (호출 시점 확인 필요)
  → SCP.SCP0125_GET_SEARCH_INFO (GetSearchInfo:241, 호출 시점 확인 필요)
[조회조건 입력] cboDivision → cboVersion, cboPlanDate 또는 dpPlanDate_Days → txtNickName, txtItem
[시트 선택] 탭 이동 → dpPlanDate_Days 오늘로 재설정
[조회] FindButton → FindData_Main → 활성 시트 분기 → GET SP 1개 → 그리드 표시
[편집] 행 추가(Insert_Row) → 셀 입력, 콤보 선택(NAME → CODE), 붙여넣기(NAME → CODE)
[저장] SaveButton → Save_Data → 활성 시트 SAVE SP → SCM_SYS_LOG_BATCH 기록
  → Stock(2nd OCV) 는 Save_SecondOcv → FindData_Main 재조회
```

## 4. 업무 규칙

| No | 규칙 | 근거 |
|---|---|---|
| R1 | 조회 SP 는 활성 시트명으로 고름. MKT FCST, Stock, Stock(Elec. Plant), Elec. Demand, Stock(2nd OCV) 순서 if/else 분기임 | FindData_Main:561, 572, 588, 603, 612 |
| R2 | MKT FCST, Stock, Stock(Elec. Plant) 분기는 cboDivision 선택값 CODE 를 GetCheckedListValue 로 읽음. Elec. Demand, Stock(2nd OCV) 분기에는 호출 없음 | FindData_Main:564, 577, 593 |
| R3 | Stock 시트 SP 2개(SCP0125_GET_STOCK_ADJ, SCP0125_GET_STOCK_ADJ_UC), Stock(Elec. Plant) 시트 SP 2개(SCP0125_GET_STOCK_ELEC_PLNT, SCP0125_GET_STOCK_ELEC_PLNT_UC) 선택 조건 확인 필요 | FindData_Main:659 호출 1곳 |
| R4 | dpPlanDate_Days 기본값은 DateTime.Now.ToShortDateString() 임. 시트 이동 때 같은 값으로 다시 설정함 | RefreshPlanDate:268, SpdMain_ActiveSheetChanged:2039 |
| R5 | FCST_TYPE_NAME 입력값은 dtFcstType NAME 과 같은 행 CODE 로 바꿈. 콤보 선택, 붙여넣기 둘 다 적용함 | SpdMain_ComboSelChange:2306, SpdMain_ClipboardPasted:2247 |
| R6 | STOCK_TYPE_NAME 입력값은 dtStockType NAME 과 같은 행 CODE 로 바꿈 | SpdMain_ComboSelChange:2315, 2369, SpdMain_ClipboardPasted:2264 |
| R7 | 콤보 선택 때 dtPlant.Rows[0] PLANT_ID 를 읽음. 넣는 컬럼 확인 필요 | SpdMain_ComboSelChange:2328, 2347 |
| R8 | 행 추가 때 dtVersionNo 에서 DIVISION_ID = division_id, CODE = versionNo 행의 YYYYMMDD 를 읽음 | Insert_Row:732 |
| R9 | Elec. Demand 연관 OPERATION_ID 는 dtPlant.Rows[0] PLANT_ID 로 찾은 dtTemp.Rows[0] OPERATION_ID 임. 호출 위치 확인 필요 | GetOperationByLine:2386, 2393 |
| R10 | 필수값: 메타 라벨 끝 * 표기 컬럼 있음(예 MKT FCST ITEM_ID "Item*"). 저장 전 검증 코드 미추출, 필수 검사 여부 확인 필요 | grid_effective.csv |
| R11 | 저장 SP 4개는 PR_SCM_SYS_LOG_BATCH 를 EXEC 하고 SCM_SYS_LOG_BATCH 에 INSERT 함. SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조함 | endpoints.csv |
| R12 | SCP0125_SAVE_MKT_FCST_ADJ 는 저장 중 DM_PLN_NET_DEMAND 를 읽음. SCP0125_SAVE_MKT_FCST_ELEC_DEMAND 는 SCP_ANL_PRODUCTION_PLAN, SCP_OPMZ_DMD_ELEC 를 읽음 | endpoints.csv |
| R13 | 날짜, 버킷 규칙(주차, 월 단위 구간)은 SP 본문 미추출로 확인 필요 | |

## 5. 데이터 흐름

| 엔드포인트 | SP | 호출 위치 | 읽기 테이블, 뷰 (임시 테이블 제외) | 쓰기 테이블 |
|---|---|---|---|---|
| `biz:CommonData.CommonDataList` | UP_FX_GetCommonDataList (code=LookupCommon) | 필드 dtFcstType:61, dtIncoterms:62, dtStockType:63, dtDivision_GM:64, dtBefore_YN:68 | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 |
| `SCP.SCP0125_GET_SEARCH_INFO` | SCP0125_GET_SEARCH_INFO | GetSearchInfo:241 | DM_MST_VERSION, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SSO_USER_INFO, SCM_MST_SSO_DEPT_INFO, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN (STRING_SPLIT 참조) | 없음 |
| `SCP.SCP0125_GET_MKT_FCST_ADJ` | SCP0125_GET_MKT_FCST_ADJ | FindData_Main:659 | DM_PLN_NET_DEMAND, SCM_MST_ITEM_SN, SCP_OPMZ_DMD_ADJ, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 |
| `SCP.SCP0125_GET_STOCK_ADJ` | SCP0125_GET_STOCK_ADJ | FindData_Main:659 | SCM_SYS_CALENDAR_M, SCM_MST_MODELING, DM_PLN_NET_DEMAND, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCM_MST_BOM_SN_V, SCM_MST_SITE, SCP_MST_FINAL_ITEM, DM_MST_VERSION, SCM_DNM_STOCK, SCM_ITEM_M_SN, SCM_DNM_STOCK_AGING_V, SCM_DNM_INTRANSIT_C, SCM_MST_LOCATION, SCM_DNM_INTRANSIT_V, SCM_MST_FINAL_ITEM_V, SCM_MST_VMI_INT_SLOC, SCP_MST_CELL_PROD_ASSY_MAP, SCP_OPMZ_INV_ADJ, SCM_MST_ITEM_SN, SCM_ADM_LOOKUP_MASTER_DETAIL (FN_GET_ITEM_OPERATION_GROUP 참조) | 임시 테이블만 |
| `SCP.SCP0125_GET_STOCK_ADJ_UC` | SCP0125_GET_STOCK_ADJ_UC | FindData_Main:659 | SCP0125_GET_STOCK_ADJ 와 같은 20개 | 임시 테이블만 |
| `SCP.SCP0125_GET_STOCK_ELEC_PLNT` | SCP0125_GET_STOCK_ELEC_PLNT | FindData_Main:659 | SCM_SYS_CALENDAR_M, SCM_MST_MODELING, DM_PLN_NET_DEMAND, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCM_MST_DIVISION, SCM_DNM_STOCK, SCM_ITEM_M_SN, SCM_MST_SITE, SCP_OPT_ENG_DEMAND_SN, SCP_OPT_ENG_BOM_ELEC_SN, SCP_OPMZ_INV_ADJ, SCM_MST_ITEM_SN, SCM_ADM_LOOKUP_MASTER_DETAIL | 임시 테이블만 |
| `SCP.SCP0125_GET_STOCK_ELEC_PLNT_UC` | SCP0125_GET_STOCK_ELEC_PLNT_UC | FindData_Main:659 | SCP0125_GET_STOCK_ELEC_PLNT 목록에서 SCP_OPT_ENG_BOM_ELEC_SN 뺀 12개 | 임시 테이블만 |
| `SCP.SCP0125_GET_MKT_FCST_ELEC_DEMAND` | SCP0125_GET_MKT_FCST_ELEC_DEMAND | FindData_Main:659 | SCP_ANL_PRODUCTION_PLAN, SCM_MST_ITEM_SN, SCP_OPMZ_DMD_ELEC | 없음 |
| `SCP.SCP0125_GET_STOCK_SECOND_OCV` | SCP0125_GET_STOCK_SECOND_OCV | FindData_Main:659 | SCM_MST_ITEM_SN, SCM_MST_BOM_SN_V, SCM_MST_SITE, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCM_DNM_STOCK_SN, SCM_MST_MMD_OPERATION_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_OPMZ_INV_SECOND_OCV | 임시 테이블만 |
| `SCP.SCP0125_SAVE_MKT_FCST_ADJ` | SCP0125_SAVE_MKT_FCST_ADJ | Save_Data:1100 | DM_PLN_NET_DEMAND | SCP_OPMZ_DMD_ADJ (INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH (INSERT) |
| `SCP.SCP0125_SAVE_STOCK_ADJ` | SCP0125_SAVE_STOCK_ADJ | Save_Data:1400 | 없음 | SCP_OPMZ_INV_ADJ (INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH (INSERT) |
| `SCP.SCP0125_SAVE_MKT_FCST_ELEC_DEMAND` | SCP0125_SAVE_MKT_FCST_ELEC_DEMAND | Save_Data:1661 | SCP_ANL_PRODUCTION_PLAN, SCP_OPMZ_DMD_ELEC | SCP_OPMZ_DMD_ELEC (INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH (INSERT) |
| `SCP.SCP0125_SAVE_STOCK_SECOND_OCV` | SCP0125_SAVE_STOCK_SECOND_OCV | Save_SecondOcv:1923 | 없음 | SCP_OPMZ_INV_SECOND_OCV (INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH (INSERT) |

- 같은 엔드포인트명을 화면설계서 §5 액션 명세, 단위테스트 근거 열에서 씀

## 6. division·권한별 변형

메타 SCM_MST_SHEET_COLUMNS 의 division 14개: 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC. 메타 행은 14개 division 에서 같은 수(필수+기본)이고 선택 컬럼 0개임. 표시 차이는 SetVisibleSheetColumns 코드 분기에서 생김.

| 시트 | division 40 | division 81_UC | 그 외 12개 | 근거 |
|---|---|---|---|---|
| MKT FCST | PROJECT_CODE 숨김, PROJECT_CODE_40 폭 100 표시 (21) | PROJECT_CODE 폭 100 표시, PROJECT_CODE_40 숨김 (21) | 81_UC 와 같음 (21) | SetVisibleSheetColumns:447, 448, 452, 453 |
| Stock | LINE_ID, BEFORE_DEGAS 숨김 (20) | LINE_ID 폭 100, BEFORE_DEGAS 폭 80 표시 (22) | 40 과 같음 (20) | 461, 462, 467, 468 |
| Stock(Elec. Plant) | 변형 없음 (21) | 변형 없음 (21) | 변형 없음 (21) | 467, 468 호출하나 메타에 두 컬럼 없음 |
| Elec. Demand | LINE_ID 폭 100 표시 (18) | 같음 | 같음 | 473 |
| Stock(2nd OCV) | 변형 없음 (19) | 같음 | 같음 | |

- division 값은 SetVisibleSheetColumns:440 GetCheckedListValue 결과임. 2개 이상 선택 때 "40", "81_UC" 비교 결과 확인 필요
- SetVisibleSheetColumns 호출 시점 확인 필요
- 권한: TB_FX_GroupMenuAuth 3행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 있음. 행 내용 미확인. 권한별 버튼 활성 분기 코드 미추출

## 7. 외부 인터페이스

- 외부 시스템 송수신 사실 없음
- 저장 SP 4개가 PR_SCM_SYS_LOG_BATCH 를 거쳐 SCM_SYS_LOG_BATCH 에 기록함

## 8. 미확정·확인 필요

1. GetSearchInfo:241 (`SCP.SCP0125_GET_SEARCH_INFO`) 호출 시점과 결과 사용 컨트롤
2. SCP0125_GET_STOCK_ADJ / SCP0125_GET_STOCK_ADJ_UC, SCP0125_GET_STOCK_ELEC_PLNT / SCP0125_GET_STOCK_ELEC_PLNT_UC 선택 조건
3. Stock(Elec. Plant) 시트 저장 SP
4. Save_Data:1100, 1400, 1661 저장 뒤 재조회 여부
5. 공통코드 5건(dtFcstType, dtIncoterms, dtStockType, dtDivision_GM, dtBefore_YN) LOOKUP 그룹 코드 값
6. dtPlant, dtVersionNo, dtPlantSiteAll, drLine, dtTemp 데이터 출처 SP
7. 조회조건 컨트롤과 SP 파라미터명 대응
8. 저장 전 필수값 검사, 메시지 문구
9. division 2개 이상 선택 때 그리드 표시
10. 메타 시트명 STOCK, 코드 시트명 Stock 대소문자 비교 방식
11. 권한 메타 5행 내용
12. 날짜, 버킷 규칙 (SP 본문 미추출)

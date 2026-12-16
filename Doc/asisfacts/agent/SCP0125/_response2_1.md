=== FILE: business_analysis.md ===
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

=== FILE: screen_design.md ===
# SCP0125 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0125 |
| 화면명 | SCP0125_Workbench (폼 Text 원문) |
| 메뉴 위치 | 확인 필요 |
| 시트 | MKT FCST, Stock, Stock(Elec. Plant), Elec. Demand, Stock(2nd OCV) (메타 시트명 STOCK) |
| 시작 시트 | MKT FCST (InitSpread:410) |
| 엔드포인트 | 13개 |

## 2. 화면 레이아웃

- props.csv 에 SplitContainer Orientation, SplitterDistance 행 0건. 분할 컨트롤 없음
- 분할은 Dock 으로 정함. 상단 usrConditionPanel1 Dock Top 높이 45, 하단 spdMain Dock Fill 높이 529
- 상하 비율 45 : 529 = 7.8% : 92.2% (Designer 크기 기준). 좌우 분할 없음

parent 체인 (controls.csv parent 열)

```
this (SCP0125_Workbench)
├─ usrConditionPanel1   UsrConditionPanel, Dock Top, 1093x45, UsrPanelType HidePanel   [상 7.8%]
│   └─ usrLayoutControl2   UsrLayoutControl, Dock Fill, 1093x45, Text "usrLayoutControl2"
│       ├─ cboVersion        (lciVersion 250x38, "MKT FCST Ver.")
│       ├─ cboPlanDate       (lciPlanDate 200x38, "Plan Date")
│       ├─ cboDivision       (Division 200x38, Text 미추출)
│       ├─ txtNickName       (layoutControlItem1 250x38, "Nick Name")
│       ├─ txtItem           (layoutControlItem3 250x38, "Model")
│       ├─ dpPlanDate_Days   (lciPlanDate_Days 150x38, "Plan Date")
│       └─ emptySpaceItem1 10x38, emptySpaceItem2 1310x10
└─ spdMain              FpSpread, Dock Fill, 1093x529   [하 92.2%]
    ├─ spdMain_Sheet1    Designer 기본 시트
    └─ 코드 AddSheet 5개: MKT FCST | Stock | Stock(Elec. Plant) | Elec. Demand | Stock(2nd OCV)

parent 없음: usrLayoutControl1 (Dock Fill, 657x184, layoutControlGroup1 657x184), imageList1
```

텍스트 와이어프레임

```
┌───────────────────────────────────────────────────────────────── 1093 ─┐
│ 조회조건 usrConditionPanel1 (45)                                          │
│ [MKT FCST Ver. cboVersion] [Plan Date cboPlanDate] [Division cboDivision] │
│ [Nick Name txtNickName] [Model txtItem] [Plan Date dpPlanDate_Days]       │
│ 버튼: 조회(FindButton), 저장(SaveButton) 프레임워크 버튼, 위치 확인 필요   │
├──────────────────────────────────────────────────────────────────────────┤
│ 그리드 spdMain (529)                                                      │
│  탭: MKT FCST | Stock | Stock(Elec. Plant) | Elec. Demand | Stock(2nd OCV)│
│                                                                          │
└──────────────────────────────────────────────────────────────────────────┘
```

- 조회조건 항목 너비 합 250+200+200+250+250+150+10 = 1310 이고 emptySpaceItem2 너비 1310 과 같음. 항목 순서와 줄 배치는 Location 미추출로 확인 필요
- layoutControlGroup2 크기 1330x68, 패널 높이 45 와 다름
- 팝업 호출 코드 미추출

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨 (props.csv Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | UsrPanelType HidePanel | 해당 없음 | 없음 | 조회조건 영역 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 없음 | 해당 없음 | 없음 | 조회조건 레이아웃 |
| usrLayoutControl1 | UsrLayoutControl | 없음 | 없음 | 해당 없음 | 없음 | 사용 여부 확인 필요 (parent 없음) |
| cboVersion | UsrComboBox | "MKT FCST Ver." | 확인 필요 | 확인 필요 | 없음 | Wijmo ComboBox |
| cboPlanDate | UsrComboBox | "Plan Date" | 확인 필요 | 확인 필요 | SelectedIndexChanged → CboPlanDate_SelectedIndexChanged (InitEvent:428) | Wijmo ComboBox |
| cboDivision | UsrCombo | Text 미추출 (항목명 Division) | 확인 필요 | 확인 필요 | SelectedIndexChanged → ClbDivision_SelectedIndexChanged (InitEvent:427) | Wijmo MultiSelect 후보 (GetCheckedListValue 사용, 다중 선택 여부 확인 필요) |
| txtNickName | UsrTextBox | "Nick Name" | 확인 필요 | 확인 필요 | 없음 | 텍스트 입력 |
| txtItem | UsrTextBox | "Model" | 확인 필요 | 확인 필요 | 없음 | 텍스트 입력 |
| dpPlanDate_Days | UsrDatePicker | "Plan Date" | DateTime.Now.ToShortDateString() (RefreshPlanDate:268) | 확인 필요 | 값 설정: SpdMain_ActiveSheetChanged:2039 | Wijmo InputDate |
| spdMain | FpSpread | 없음 | 시작 시트 MKT FCST | 해당 없음 | CellClick, CellDoubleClick, ActiveSheetChanged, ActiveSheetChanging, ClipboardPasted, ComboSelChange (InitEvent:430~435) | Wijmo FlexGrid + 시트 탭 5개 |
| spdMain_Sheet1 | SheetView | 없음 | Designer 기본 시트 | 해당 없음 | 없음 | 없음 (코드 AddSheet 5개로 대체) |
| imageList1 | ImageList | 없음 | 없음 | 해당 없음 | 없음 | 사용처 확인 필요 |

- "Plan Date" 라벨이 cboPlanDate, dpPlanDate_Days 2개에 붙음. 시트별 표시 전환 확인 필요

## 4. 그리드 명세

- 컬럼 생성: SpreadInfo.SetSheetHeaderColumn (InitSpread:355, 375, 383, 390, 399), SetSheetHeaderColumnSCP (SetSpreadInit:422)
- 메타 SCM_MST_SHEET_COLUMNS PROGRAM_ID SCP0125 102행. 14개 division 에서 기본 표시
- 셀 타입(CELL_CONTROL_OBJECT_TYPE_CODE), 편집 여부 메타 값 미추출. 아래 표 타입 열은 코드에서 확인한 콤보만 적고 나머지는 확인 필요임
- 헤더 공통 스타일: HorizontalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced", VerticalAlignment General (Designer.cs:428~431)
- 헤더 * 표기는 메타 원문임

### 4-1. MKT FCST (메타 22, 표시 21)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| CELL_PROD_SITE_ID | Cell Prod site | 확인 필요 | META | 전체 | 확인 필요 |
| CHG_QTY | Changed Qty* | 확인 필요 | META | 전체 | 확인 필요 |
| CHG_RSN | Reason* | 확인 필요 | META | 전체 | 확인 필요 |
| CHG_TYPE | Change Type | 확인 필요 | META | 전체 | 확인 필요 |
| CUTOFF_YYYYMMDD | CUTOFF_YYYYMMDD | 확인 필요 | META | 전체 | 확인 필요 |
| DIVISION_ID | Division* | 확인 필요 | META | 전체 | 확인 필요 |
| DUE_DATE | Due Date* | 확인 필요 | META | 전체 | 확인 필요 |
| FCST_TYPE | FCST Type | 확인 필요 | META | 전체 | 확인 필요 |
| FCST_TYPE_NAME | FCST Type* | 콤보 (dtFcstType, SpdMain_ComboSelChange:2306) | META | 전체 | 확인 필요 |
| INCOTERMS | Incoterms* | 확인 필요 | META | 전체 | 확인 필요 |
| ITEM_ID | Item* | 확인 필요 | META | 전체 | 확인 필요 |
| LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 전체 | 확인 필요 |
| LAST_UPDATED_BY | Last Updated By | 확인 필요 | META | 전체 | 확인 필요 |
| NICK_NAME | Nick Name | 확인 필요 | META | 전체 | 확인 필요 |
| PLANT_SITE_ID | Plant site | 확인 필요 | META | 전체 | 확인 필요 |
| PRE_CHG_QTY | PRE_CHG_QTY | 확인 필요 | META | 전체 | 확인 필요 |
| PRE_CHG_RSN | PRE_CHG_RSN | 확인 필요 | META | 전체 | 확인 필요 |
| PROJECT_CODE | Project Code | 확인 필요 | META + HARDCODED | 40 숨김 (447), 그 외 폭 100 표시 (452) | 확인 필요 |
| PROJECT_CODE_40 | Project Code | 확인 필요 | META + HARDCODED | 40 폭 100 표시 (448), 그 외 숨김 (453) | 확인 필요 |
| QTY | Origin Qty | 확인 필요 | META | 전체 | 확인 필요 |
| SCM_SITE_ID | Sales site* | 확인 필요 | META | 전체 | 확인 필요 |
| VERSION_NO | Version* | 확인 필요 | META | 전체 | 확인 필요 |

### 4-2. STOCK (코드 시트명 Stock, 메타 22, 표시 81_UC 22, 그 외 20)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| BEFORE_DEGAS | Before Degas* | 확인 필요 | META + HARDCODED | 81_UC 폭 80 표시 (462), 그 외 숨김 (468) | 확인 필요 |
| CHG_QTY | Changed Qty* | 확인 필요 | META | 전체 | 확인 필요 |
| CHG_RSN | Reason* | 확인 필요 | META | 전체 | 확인 필요 |
| CHG_TYPE | Change Type | 확인 필요 | META | 전체 | 확인 필요 |
| CUTOFF_YYYYMMDD | CUTOFF_YYYYMMDD | 확인 필요 | META | 전체 | 확인 필요 |
| DIVISION_ID | Division* | 확인 필요 | META | 전체 | 확인 필요 |
| FROM_SITE_ID | From site | 확인 필요 | META | 전체 | 확인 필요 |
| INCOTERMS | Incoterms | 확인 필요 | META | 전체 | 확인 필요 |
| INV_DATE | Date* | 확인 필요 | META | 전체 | 확인 필요 |
| ITEM_ID | Item* | 확인 필요 | META | 전체 | 확인 필요 |
| LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 전체 | 확인 필요 |
| LAST_UPDATED_BY | Last Updated By | 확인 필요 | META | 전체 | 확인 필요 |
| LINE_ID | Line* | drLine CODE, NAME 읽음 (InitSpread:363~364), 셀 타입 확인 필요 | META + HARDCODED | 81_UC 폭 100 표시 (461), 그 외 숨김 (467) | 확인 필요 |
| NICK_NAME | Nick Name | 확인 필요 | META | 전체 | 확인 필요 |
| PRE_CHG_QTY | PRE_CHG_QTY | 확인 필요 | META | 전체 | 확인 필요 |
| PRE_CHG_RSN | PRE_CHG_RSN | 확인 필요 | META | 전체 | 확인 필요 |
| PROJECT_CODE | Project Code | 확인 필요 | META | 전체 | 확인 필요 |
| QTY | Origin Qty | 확인 필요 | META | 전체 | 확인 필요 |
| SCM_SITE_ID | SCM site* | 확인 필요 | META | 전체 | 확인 필요 |
| SRCE_DIVS_CD | SRCE_DIVS_CD | 확인 필요 | META | 전체 | 확인 필요 |
| STOCK_TYPE | Stock Type | 확인 필요 | META | 전체 | 확인 필요 |
| STOCK_TYPE_NAME | Stock Type* | 콤보 (dtStockType, SpdMain_ComboSelChange:2315) | META | 전체 | 확인 필요 |

### 4-3. Stock(Elec. Plant) (메타 21, 표시 21)

SetVisibleSheetColumns:467~468 이 LINE_ID, BEFORE_DEGAS 숨김을 호출하나 메타에 두 컬럼 없음. division 변형 없음.

| 컬럼 | 헤더 | 타입 | 출처 | 편집 |
|---|---|---|---|---|
| CHG_QTY | Changed Qty* | 확인 필요 | META | 확인 필요 |
| CHG_RSN | Reason* | 확인 필요 | META | 확인 필요 |
| CHG_TYPE | Change Type | 확인 필요 | META | 확인 필요 |
| CUTOFF_YYYYMMDD | CUTOFF_YYYYMMDD | 확인 필요 | META | 확인 필요 |
| DIVISION_ID | Division* | 확인 필요 | META | 확인 필요 |
| FROM_SITE_ID | From site | 확인 필요 | META | 확인 필요 |
| INCOTERMS | Incoterms | 확인 필요 | META | 확인 필요 |
| INV_DATE | Date* | 확인 필요 | META | 확인 필요 |
| ITEM_ID | Item* | 확인 필요 | META | 확인 필요 |
| LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 확인 필요 |
| LAST_UPDATED_BY | Last Updated By | 확인 필요 | META | 확인 필요 |
| LOCATION_CODE | Location* | 확인 필요 | META | 확인 필요 |
| NICK_NAME | Nick Name | 확인 필요 | META | 확인 필요 |
| PRE_CHG_QTY | PRE_CHG_QTY | 확인 필요 | META | 확인 필요 |
| PRE_CHG_RSN | PRE_CHG_RSN | 확인 필요 | META | 확인 필요 |
| PROJECT_CODE | Project Code | 확인 필요 | META | 확인 필요 |
| QTY | Origin Qty | 확인 필요 | META | 확인 필요 |
| SCM_SITE_ID | SCM site* | 확인 필요 | META | 확인 필요 |
| SRCE_DIVS_CD | SRCE_DIVS_CD | 확인 필요 | META | 확인 필요 |
| STOCK_TYPE | Stock Type | 확인 필요 | META | 확인 필요 |
| STOCK_TYPE_NAME | Stock Type* | 콤보 여부 확인 필요 | META | 확인 필요 |

### 4-4. Elec. Demand (메타 18, 표시 18)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| CHG_QTY | Changed Qty* | 확인 필요 | META | 전체 | 확인 필요 |
| CHG_RSN | Reason* | 확인 필요 | META | 전체 | 확인 필요 |
| CHG_TYPE | Change Type | 확인 필요 | META | 전체 | 확인 필요 |
| DIVISION_ID | Division* | 확인 필요 | META | 전체 | 확인 필요 |
| ITEM_ID | Item* | 확인 필요 | META | 전체 | 확인 필요 |
| LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 전체 | 확인 필요 |
| LAST_UPDATED_BY | Last Updated By | 확인 필요 | META | 전체 | 확인 필요 |
| LINE_ID | Line* | 확인 필요 | META + HARDCODED | 전체 폭 100 표시 (473) | 확인 필요 |
| NICK_NAME | Nick Name | 확인 필요 | META | 전체 | 확인 필요 |
| OPERATION_ID | Operation ID* | 확인 필요 | META | 전체 | 확인 필요 (GetOperationByLine:2393 연결 확인 필요) |
| PLAN_START_YYYYMMDD | PLAN_START_YYYYMMDD | 확인 필요 | META | 전체 | 확인 필요 |
| PLAN_TYPE | Plan Type* | 확인 필요 | META | 전체 | 확인 필요 |
| PLANT_SITE_ID | Plant Site* | 확인 필요 | META | 전체 | 확인 필요 |
| PRE_CHG_QTY | PRE_CHG_QTY | 확인 필요 | META | 전체 | 확인 필요 |
| PRE_CHG_RSN | PRE_CHG_RSN | 확인 필요 | META | 전체 | 확인 필요 |
| QTY | Origin Qty | 확인 필요 | META | 전체 | 확인 필요 |
| SEQ | SEQ* | 확인 필요 | META | 전체 | 확인 필요 |
| YYYYMMDD | Date* | 확인 필요 | META | 전체 | 확인 필요 |

### 4-5. Stock(2nd OCV) (메타 19, 표시 19)

| 컬럼 | 헤더 | 타입 | 출처 | 편집 |
|---|---|---|---|---|
| CHG_QTY | Changed Qty* | 확인 필요 | META | 확인 필요 |
| CHG_RSN | Reason* | 확인 필요 | META | 확인 필요 |
| CHG_TYPE | Change Type | 확인 필요 | META | 확인 필요 |
| CUTOFF_YYYYMMDD | CUTOFF_YYYYMMDD | 확인 필요 | META | 확인 필요 |
| DIVISION_ID | Division* | 확인 필요 | META | 확인 필요 |
| ITEM_ID | Item* | 확인 필요 | META | 확인 필요 |
| LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 확인 필요 |
| LAST_UPDATED_BY | Last Updated By | 확인 필요 | META | 확인 필요 |
| NICK_NAME | Nick Name | 확인 필요 | META | 확인 필요 |
| OPERATION_ID | Operation ID* | 확인 필요 | META | 확인 필요 |
| OPERATION_NAME | Operation | 확인 필요 | META | 확인 필요 |
| PLANT_ID | Plant* | 확인 필요 | META | 확인 필요 |
| PRE_CHG_QTY | PRE_CHG_QTY | 확인 필요 | META | 확인 필요 |
| PRE_CHG_RSN | PRE_CHG_RSN | 확인 필요 | META | 확인 필요 |
| QTY | Origin Qty | 확인 필요 | META | 확인 필요 |
| SECOND_OCV_DATE | 2nd OCV Date | 확인 필요 | META | 확인 필요 |
| SECOND_OCV_TIME | 2nd OCV Time | 확인 필요 | META | 확인 필요 |
| STOCK_TYPE | Stock Type | 확인 필요 | META | 확인 필요 |
| STOCK_TYPE_NAME | Stock Type* | 콤보 여부 확인 필요 | META | 확인 필요 |

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 Load | Form_Load (.ctor:164) | 처리 내용 확인 필요. CreateSpread AddSheet 5회, InitSpread 시작 시트 MKT FCST | `biz:CommonData.CommonDataList` 5건 (dtFcstType, dtIncoterms, dtStockType, dtDivision_GM, dtBefore_YN, 호출 시점 확인 필요) | 공통코드 DataTable 적재 |
| 진입점 미연결 | GetSearchInfo:241 | 호출 위치 확인 필요 | `SCP.SCP0125_GET_SEARCH_INFO` | 결과 사용처 확인 필요 |
| cboDivision 변경 | ClbDivision_SelectedIndexChanged (InitEvent:427) | 처리 내용 확인 필요 | 확인 필요 | 확인 필요 |
| cboPlanDate 변경 | CboPlanDate_SelectedIndexChanged (InitEvent:428) | 처리 내용 확인 필요 | 확인 필요 | 확인 필요 |
| 시트 탭 이동 전 | spdSub_ActiveSheetChanging (InitEvent:433) | 처리 내용 확인 필요. 핸들러명 접두어 spdSub, 대상 spdMain | 없음 | 확인 필요 |
| 시트 탭 이동 후 | SpdMain_ActiveSheetChanged (InitEvent:432) | dpPlanDate_Days.Text = DateTime.Now.ToShortDateString() (2039) | 없음 | dpPlanDate_Days 오늘 날짜 |
| 셀 클릭 | spdMain_CellClick (InitEvent:430) | 처리 내용 확인 필요 | 확인 필요 | 확인 필요 |
| 셀 더블클릭 | SpdMain_CellDoubleClick (InitEvent:431) | 처리 내용 확인 필요 | 확인 필요 | 확인 필요 |
| 붙여넣기 | SpdMain_ClipboardPasted (InitEvent:434) | 셀 Text 로 dtFcstType CODE (2247), dtStockType CODE (2264) 조회 | 없음 | CODE 넣는 컬럼 확인 필요 |
| 콤보 선택 | SpdMain_ComboSelChange (InitEvent:435) | dtFcstType NAME → CODE (2306), dtStockType NAME → CODE (2315, 2369), dtPlant.Rows[0] PLANT_ID (2328, 2347) | 없음 | CODE, PLANT_ID 넣는 컬럼 확인 필요 |
| 조회 (MKT FCST) | FindButton > FindData_Main (561, 659) | GetCheckedListValue (564) | `SCP.SCP0125_GET_MKT_FCST_ADJ` | MKT FCST 시트 |
| 조회 (Stock) | FindButton > FindData_Main (572, 659) | GetCheckedListValue (577). SP 선택 조건 확인 필요 | `SCP.SCP0125_GET_STOCK_ADJ`, `SCP.SCP0125_GET_STOCK_ADJ_UC` | Stock 시트 |
| 조회 (Stock(Elec. Plant)) | FindButton > FindData_Main (588, 659) | GetCheckedListValue (593). SP 선택 조건 확인 필요 | `SCP.SCP0125_GET_STOCK_ELEC_PLNT`, `SCP.SCP0125_GET_STOCK_ELEC_PLNT_UC` | Stock(Elec. Plant) 시트 |
| 조회 (Elec. Demand) | FindButton > FindData_Main (603, 659) | division 읽기 없음 | `SCP.SCP0125_GET_MKT_FCST_ELEC_DEMAND` | Elec. Demand 시트 |
| 조회 (Stock(2nd OCV)) | FindButton > FindData_Main (612, 659) | division 읽기 없음 | `SCP.SCP0125_GET_STOCK_SECOND_OCV` | Stock(2nd OCV) 시트 |
| 저장 (MKT FCST) | SaveButton > Save_Data (1100) | INSERT, UPDATE, DELETE | `SCP.SCP0125_SAVE_MKT_FCST_ADJ` | 재조회 여부 확인 필요 |
| 저장 (Stock) | SaveButton > Save_Data (1400) | INSERT, UPDATE, DELETE | `SCP.SCP0125_SAVE_STOCK_ADJ` | 재조회 여부 확인 필요 |
| 저장 (Stock(Elec. Plant)) | SaveButton > Save_Data | 저장 SP 확인 필요 | 확인 필요 | 확인 필요 |
| 저장 (Elec. Demand) | SaveButton > Save_Data (1661) | INSERT, UPDATE, DELETE | `SCP.SCP0125_SAVE_MKT_FCST_ELEC_DEMAND` | 재조회 여부 확인 필요 |
| 저장 (Stock(2nd OCV)) | SaveButton > Save_Data > Save_SecondOcv (1923) | INSERT, UPDATE, DELETE | `SCP.SCP0125_SAVE_STOCK_SECOND_OCV` | FindData_Main 재조회 |
| 행 추가 | Insert_Row (732) | dtVersionNo DIVISION_ID, CODE 필터 후 YYYYMMDD 읽음 | 없음 | 버튼 연결 확인 필요 |
| 편집 | EditButton (516) | 활성 시트 GetSheetInfo | 없음 | 확인 필요 |

## 6. 검증·메시지

- 메시지 문구, 메시지 코드 추출 0건. 확인 필요
- 저장 전 필수값 검사 코드 미추출. 메타 헤더 * 표기 컬럼은 §4 표 헤더 원문으로 확인함
- 붙여넣기, 콤보 선택 때 NAME 이 공통코드에 없으면 FirstOrDefault 결과 null 임. 처리 분기 확인 필요

## 7. 권한 (C/R/U/D)

| 구분 | 사실 |
|---|---|
| R | FindButton → GET SP 7개 |
| C, U, D | SaveButton → 저장 SP 4개. SP 마다 INSERT, UPDATE, DELETE |
| 메뉴 권한 메타 | TB_FX_GroupMenuAuth 3행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행. 내용 미확인 |
| 권한별 버튼 활성 코드 | 미추출 |

## 8. To-Be 전환 메모

| 항목 | AS-IS | To-Be |
|---|---|---|
| 그리드 | FpSpread 1개에 AddSheet 5개 | Wijmo FlexGrid + 시트 탭 5개. 시작 탭 MKT FCST |
| 컬럼 정의 | SCM_MST_SHEET_COLUMNS 102행 | 같은 메타 사용. 시트명 STOCK, 코드 Stock 대소문자 맞춤 필요 |
| division 표시 전환 | SetVisibleSheetColumns 코드 분기 9곳 | 화면 코드 또는 메타 division 행으로 옮김. 방식 결정 필요 |
| Division 선택 | UsrCombo + GetCheckedListValue | Wijmo MultiSelect 후보 |
| Plan Date | UsrDatePicker 기본 오늘, 탭 이동 때 오늘로 재설정 | Wijmo InputDate, 탭 변경 때 같은 동작 |
| NAME → CODE | dtFcstType, dtStockType DataTable 조회 | 그리드 DataMap 또는 cellEditEnded 처리 |
| SP 임시 테이블 | #NET_DEMAND, #INVENTORY_ORG, #INVENTORY_AGING_ORG, #SCP_INVENTORY_I, #SCP_INTRANSIT_I, #CP_INFO, #DIVISION, #NICK_NAME_LIST, #OCV_EXCEPT_LIST | Oracle GTT 또는 WITH 절로 바꿈 |
| MSSQL 함수 | SCP0125_GET_SEARCH_INFO STRING_SPLIT | Oracle 문법으로 바꿈 (STRING_SPLIT 잔존 금지) |
| 배열 분할 | 저장 SP 4개 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | Oracle 대응 객체 확인 필요 |
| 저장 로그 | PR_SCM_SYS_LOG_BATCH | Oracle 변환본 사용 |

## 9. 미확정

1. 메뉴 위치
2. 조회조건 컨트롤 배치 순서, 목록 출처 SP, 필수 여부
3. cboPlanDate, dpPlanDate_Days 시트별 표시 전환
4. 셀 타입, 편집 가능 여부 (CELL_CONTROL_OBJECT_TYPE_CODE 값)
5. Form_Load, ClbDivision_SelectedIndexChanged, CboPlanDate_SelectedIndexChanged, spdMain_CellClick, SpdMain_CellDoubleClick, spdSub_ActiveSheetChanging 처리 내용
6. _UC SP 2개 선택 조건, Stock(Elec. Plant) 저장 SP
7. FindButton, SaveButton, Insert_Row, EditButton 버튼 위치와 라벨
8. usrLayoutControl1, imageList1 사용처
9. 메시지 문구

=== FILE: unit_test.md ===
# SCP0125 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0125-001 | 초기화 | SCP0125 메뉴 권한 있음 | 화면 열기 | 없음 | 시트 탭 5개 생성. MKT FCST 탭 활성. Form_Load 처리 내용은 확인 뒤 기대값 추가 | Form_Load, MKT FCST (InitSpread:410) |
| TC-SCP0125-002 | 초기화 | 화면 열림 | MKT FCST 탭 FCST_TYPE_NAME 콤보 목록, Stock 탭 STOCK_TYPE_NAME 콤보 목록 확인 | 없음 | LookupCommon 공통코드 NAME 표시. 그룹 코드 값 확인 필요 | biz:CommonData.CommonDataList, UP_FX_GetCommonDataList |
| TC-SCP0125-003 | 초기화 | GetSearchInfo 호출 시점 확인 완료 | 호출 시점 동작 실행 후 결과 확인 | 확인 필요 | SP 오류 없이 결과 반환. 채우는 컨트롤 확인 필요 | SCP.SCP0125_GET_SEARCH_INFO, SCP0125_GET_SEARCH_INFO |
| TC-SCP0125-004 | 초기화 | 화면 열림 | dpPlanDate_Days 값 확인 | 없음 | 오늘 날짜 | RefreshPlanDate:268 |
| TC-SCP0125-005 | 이벤트 | 화면 열림 | cboDivision 선택값 변경 | division 40 → 81 | 오류 없음. cboVersion, cboPlanDate 갱신 여부 확인 필요 | ClbDivision_SelectedIndexChanged |
| TC-SCP0125-006 | 이벤트 | cboPlanDate 목록 있음 | cboPlanDate 선택값 변경 | 목록 2번째 값 | 오류 없음. 처리 결과 확인 필요 | CboPlanDate_SelectedIndexChanged |
| TC-SCP0125-007 | 이벤트 | dpPlanDate_Days 를 오늘 아닌 날짜로 바꿈 | spdMain 탭 MKT FCST → Stock 이동 | 2026-12-01 | dpPlanDate_Days 오늘 날짜로 바뀜 | SpdMain_ActiveSheetChanged (2039), Stock |
| TC-SCP0125-008 | 이벤트 | 화면 열림 | spdMain 탭 Stock → Elec. Demand 이동 | 없음 | 이동 전 처리 오류 없음. 이동 차단 조건 확인 필요 | spdSub_ActiveSheetChanging, Elec. Demand |
| TC-SCP0125-009 | 이벤트 | MKT FCST 조회 결과 1건 이상 | spdMain 셀 1개 클릭 | 1행 ITEM_ID 셀 | 오류 없음. 처리 결과 확인 필요 | spdMain_CellClick |
| TC-SCP0125-010 | 이벤트 | MKT FCST 조회 결과 1건 이상 | spdMain 셀 1개 더블클릭 | 1행 ITEM_ID 셀 | 오류 없음. 팝업 여부 확인 필요 | SpdMain_CellDoubleClick |
| TC-SCP0125-011 | 그리드 | MKT FCST 탭, 행 1개 | FCST_TYPE_NAME 콤보에서 값 선택 | dtFcstType NAME 1개 | 같은 NAME 의 dtFcstType CODE 를 읽음. 저장 대상 컬럼 값 확인 | SpdMain_ComboSelChange (2306), MKT FCST |
| TC-SCP0125-012 | 그리드 | Stock 탭, 행 1개 | STOCK_TYPE_NAME 콤보에서 값 선택 | dtStockType NAME 1개 | 같은 NAME 의 dtStockType CODE 를 읽음. dtPlant.Rows[0] PLANT_ID 반영 컬럼 확인 | SpdMain_ComboSelChange (2315, 2328, 2347, 2369), STOCK |
| TC-SCP0125-013 | 그리드 | MKT FCST 탭, 행 1개 | FCST_TYPE_NAME 셀에 텍스트 붙여넣기 | dtFcstType NAME 1개 | 같은 NAME 의 CODE 를 읽음 | SpdMain_ClipboardPasted (2247), MKT FCST |
| TC-SCP0125-014 | 그리드 | Stock 탭, 행 1개 | STOCK_TYPE_NAME 셀에 공통코드에 없는 텍스트 붙여넣기 | "ZZZ" | 오류 처리 결과 확인 필요 (FirstOrDefault null) | SpdMain_ClipboardPasted (2264), STOCK |
| TC-SCP0125-015 | 조회 | MKT FCST 탭 활성 | cboDivision, cboVersion 선택 후 조회 | division 81, 버전 최신 | 결과 행 수가 SP 직접 실행 건수와 같음 | SCP.SCP0125_GET_MKT_FCST_ADJ, SCP0125_GET_MKT_FCST_ADJ, FindButton |
| TC-SCP0125-016 | 조회 | Stock 탭 활성 | cboDivision 선택 후 조회 | division 81 | 결과 행 수가 SP 직접 실행 건수와 같음 | SCP.SCP0125_GET_STOCK_ADJ, SCP0125_GET_STOCK_ADJ |
| TC-SCP0125-017 | 조회 | Stock 탭 활성, _UC SP 선택 조건 확인 완료 | 선택 조건 맞춘 뒤 조회 | 확인 필요 | SCP0125_GET_STOCK_ADJ_UC 호출, 결과 표시 | SCP.SCP0125_GET_STOCK_ADJ_UC, SCP0125_GET_STOCK_ADJ_UC |
| TC-SCP0125-018 | 조회 | Stock(Elec. Plant) 탭 활성 | cboDivision 선택 후 조회 | division 81 | 결과 행 수가 SP 직접 실행 건수와 같음 | SCP.SCP0125_GET_STOCK_ELEC_PLNT, SCP0125_GET_STOCK_ELEC_PLNT, Stock(Elec. Plant) |
| TC-SCP0125-019 | 조회 | Stock(Elec. Plant) 탭 활성, _UC SP 선택 조건 확인 완료 | 선택 조건 맞춘 뒤 조회 | 확인 필요 | SCP0125_GET_STOCK_ELEC_PLNT_UC 호출, 결과 표시 | SCP.SCP0125_GET_STOCK_ELEC_PLNT_UC, SCP0125_GET_STOCK_ELEC_PLNT_UC |
| TC-SCP0125-020 | 조회 | Elec. Demand 탭 활성 | 조회 | dpPlanDate_Days 오늘 | 결과 행 수가 SP 직접 실행 건수와 같음 | SCP.SCP0125_GET_MKT_FCST_ELEC_DEMAND, SCP0125_GET_MKT_FCST_ELEC_DEMAND, Elec. Demand |
| TC-SCP0125-021 | 조회 | Stock(2nd OCV) 탭 활성 | txtNickName 입력 후 조회 | Nick Name 1개 | 결과 행 수가 SP 직접 실행 건수와 같음 | SCP.SCP0125_GET_STOCK_SECOND_OCV, SCP0125_GET_STOCK_SECOND_OCV, Stock(2nd OCV) |
| TC-SCP0125-022 | 조회 | MKT FCST 탭 활성 | txtItem 에 없는 모델 입력 후 조회 | "NOITEM999" | 0건 표시. 안내 메시지 문구 확인 필요 | SCP.SCP0125_GET_MKT_FCST_ADJ, MKT FCST |
| TC-SCP0125-023 | 저장 | MKT FCST 조회 결과 있음 | 행 추가, 기존 행 CHG_QTY 수정, 행 1개 삭제 후 저장 | CHG_QTY 100, CHG_RSN "TEST" | SCP_OPMZ_DMD_ADJ INSERT 1, UPDATE 1, DELETE 1 반영. SCM_SYS_LOG_BATCH 1건 이상 추가 | SCP.SCP0125_SAVE_MKT_FCST_ADJ, SCP0125_SAVE_MKT_FCST_ADJ, SaveButton |
| TC-SCP0125-024 | 저장 | Stock 조회 결과 있음 | 기존 행 CHG_QTY 수정 후 저장 | CHG_QTY 50 | SCP_OPMZ_INV_ADJ UPDATE 반영. SCM_SYS_LOG_BATCH 추가 | SCP.SCP0125_SAVE_STOCK_ADJ, SCP0125_SAVE_STOCK_ADJ, STOCK |
| TC-SCP0125-025 | 저장 | Elec. Demand 조회 결과 있음 | 기존 행 CHG_QTY 수정 후 저장 | CHG_QTY 10 | SCP_OPMZ_DMD_ELEC UPDATE 반영. SCM_SYS_LOG_BATCH 추가 | SCP.SCP0125_SAVE_MKT_FCST_ELEC_DEMAND, SCP0125_SAVE_MKT_FCST_ELEC_DEMAND, Elec. Demand |
| TC-SCP0125-026 | 저장 | Stock(2nd OCV) 조회 결과 있음 | 기존 행 CHG_QTY 수정 후 저장 | CHG_QTY 20 | SCP_OPMZ_INV_SECOND_OCV UPDATE 반영. 저장 뒤 재조회 결과에 수정값 표시 | SCP.SCP0125_SAVE_STOCK_SECOND_OCV, SCP0125_SAVE_STOCK_SECOND_OCV, SCP.SCP0125_GET_STOCK_SECOND_OCV, Stock(2nd OCV) |
| TC-SCP0125-027 | 저장 | Stock(Elec. Plant) 저장 SP 확인 완료 | 기존 행 수정 후 저장 | CHG_QTY 5 | 확인된 SP 대상 테이블 반영 | Stock(Elec. Plant) |
| TC-SCP0125-028 | 저장 | MKT FCST 조회 결과 있음 | 필수 헤더(* 표기) ITEM_ID 비운 행 저장 | ITEM_ID 빈값 | 오류 응답 표시. SCP_OPMZ_DMD_ADJ 변경 0건 확인. 메시지 문구, 롤백 범위 확인 필요 | SCP.SCP0125_SAVE_MKT_FCST_ADJ, MKT FCST |
| TC-SCP0125-029 | 그리드 | 화면 열림, division 81 | MKT FCST 탭 컬럼 헤더 확인 | 없음 | 메타 22개 중 21개 표시. PROJECT_CODE_40 숨김 | MKT FCST, SetVisibleSheetColumns:452, 453 |
| TC-SCP0125-030 | 그리드 | 화면 열림, division 81 | Stock 탭 컬럼 헤더 확인 | 없음 | 메타 22개 중 20개 표시. LINE_ID, BEFORE_DEGAS 숨김 | STOCK, SetVisibleSheetColumns:467, 468 |
| TC-SCP0125-031 | 그리드 | 화면 열림 | Stock(Elec. Plant) 탭 컬럼 헤더 확인 | division 81 | 21개 표시. LOCATION_CODE "Location*" 있음 | Stock(Elec. Plant) |
| TC-SCP0125-032 | 그리드 | 화면 열림 | Elec. Demand 탭 컬럼 헤더 확인 | division 81 | 18개 표시. LINE_ID 폭 100 | Elec. Demand, SetVisibleSheetColumns:473 |
| TC-SCP0125-033 | 그리드 | 화면 열림 | Stock(2nd OCV) 탭 컬럼 헤더 확인 | division 81 | 19개 표시. SECOND_OCV_DATE "2nd OCV Date", SECOND_OCV_TIME "2nd OCV Time" 있음 | Stock(2nd OCV) |
| TC-SCP0125-034 | division | MKT FCST 탭 | cboDivision 40 선택 후 조회 | division 40 | PROJECT_CODE 숨김, PROJECT_CODE_40 폭 100 표시. 21개 | MKT FCST, SetVisibleSheetColumns:447, 448 |
| TC-SCP0125-035 | division | Stock 탭 | cboDivision 81_UC 선택 후 조회 | division 81_UC | LINE_ID 폭 100, BEFORE_DEGAS 폭 80 표시. 22개 | STOCK, SetVisibleSheetColumns:461, 462 |
| TC-SCP0125-036 | division | Stock 탭 | cboDivision 40 선택 후 조회 | division 40 | LINE_ID, BEFORE_DEGAS 숨김. 20개 | STOCK, SetVisibleSheetColumns:467, 468 |
| TC-SCP0125-037 | division | Stock(Elec. Plant) 탭 | cboDivision 81_UC 선택 후 조회 | division 81_UC | 21개 표시, 변형 없음 | Stock(Elec. Plant), SetVisibleSheetColumns:467, 468 |
| TC-SCP0125-038 | division | MKT FCST 탭, cboDivision 다중 선택 가능 확인 | division 2개 선택 후 조회 | 40, 81 | PROJECT_CODE, PROJECT_CODE_40 표시 결과 기록. 기대값 확인 필요 | MKT FCST, SetVisibleSheetColumns:440 |
| TC-SCP0125-039 | 그리드 | MKT FCST 탭, cboVersion 선택 | 행 추가 | division 81, 버전 1개 | dtVersionNo 의 같은 DIVISION_ID, CODE 행 YYYYMMDD 를 새 행에 반영. 반영 컬럼 확인 필요 | Insert_Row:732, MKT FCST |
| TC-SCP0125-040 | 권한 | 조회 권한만 있는 그룹 계정 (TB_FX_GroupMenuAuth 행 확인 후) | 화면 열고 조회, 저장 실행 | 없음 | 조회 가능. 저장 버튼 상태 확인 필요 | TB_FX_GroupMenuAuth, SCP.SCP0125_GET_MKT_FCST_ADJ |

| 점검 대상 | 건수 | TC |
|---|---:|---|
| 이벤트 핸들러 | 9 | 001, 005~014 |
| 엔드포인트 | 13 | 002, 003, 015~026 |
| 시트 | 5 | 029~033 |
| division 변형 | 40, 81_UC, 그 외, 다중 선택 | 029, 030, 034~038 |
| 빈 결과, 오류 응답 | 2 | 022, 028 |

---

출력한 문서 3개를 정리합니다.

- 파일 저장, 문장 규칙 검사기(`tools/Docs/doc_style.py`), 필수 조건 13·12·11·5·9 항목 검사기는 실행하지 않았습니다. 응답 본문으로만 출력했습니다.
- 사실 묶음에 없는 내용은 확인 필요로 적었습니다. 셀 타입, 편집 가능 여부, Form_Load 등 핸들러 6개의 처리 내용, _UC SP 선택 조건, Stock(Elec. Plant) 저장 SP, 메시지 문구가 이에 해당합니다.
- 메타 시트명 STOCK 과 코드 시트명 Stock 은 대소문자가 다릅니다. 필수 조건 4번과 6번이 STOCK 을 요구하므로 화면설계서 §4-2 와 단위테스트 근거 열에는 STOCK 을 썼습니다.
- 그리드 명세 표의 타입 열과 편집 열은 콤보로 확인된 3곳을 빼면 전부 확인 필요입니다. 102행 중 99행이 이에 해당합니다.

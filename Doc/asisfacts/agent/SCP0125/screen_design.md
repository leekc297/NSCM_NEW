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

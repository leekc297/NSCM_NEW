# SCP0101 Inventory Trend 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0101 |
| 화면명 | Inventory Trend |
| Form Text | "SCP0101_InventoryTrend" (designer.cs:568) |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1행) |
| 화면 유형 | 조회, 엑셀 출력 |
| 그리드 | spdMain 1개, 시트 Inventory Trend 1개 |

## 2. 화면 레이아웃

- props.csv 에 SplitContainer 없음. Dock 배치 2단임
- 높이 기준 비율: 조회조건 64, 그리드 527, 합계 591. 조회조건 10.8%, 그리드 89.2%

```
this (SCP0101_InventoryTrend, 너비 1525)
├─ usrConditionPanel1  Dock Top, 1525x64, HidePanel        [상 10.8%]
│   └─ usrLayoutControl2  Dock Fill, 1525x64
│       └─ layoutControlGroup2  1525x64
│           ├─ 행1 (높이 29, 너비 합 1505)
│           │   ├─ layoutControlItem1 "Month"     153  → monthPicker 111x21
│           │   ├─ layoutDivision1   "Division"   213  → cboDivision 165x21
│           │   ├─ layoutPlant1      "Plant"      203  → clbPlant 167x21
│           │   ├─ layoutBtnColumn               34   → btnColumn 30x25
│           │   ├─ lblItemId         "Material"   216  → txtItem_Id 166x21
│           │   ├─ layoutControlItem4            43   → btnItem_Id 39x25
│           │   ├─ layoutDetail                  89   → chkDetail 85x25 "Detail" (Visible false)
│           │   └─ emptySpaceItem2               554
│           ├─ emptySpaceItem1  1505x15
│           └─ emptySpaceItem6  90x10
└─ spdMain  Dock Fill, 1525x527                             [하 89.2%]
    └─ spdMain_Sheet → 시트 Inventory Trend (컬럼 헤더 2행)
```

- 행1 안 좌우 순서는 Location 값이 없어 controls.csv 선언 순서로 그림. 실제 순서 확인 필요
- emptySpaceItem1, emptySpaceItem6 위치 확인 필요
- 팝업: btnItem_Id 가 sItemId 값을 txtItem_Id 에 넣음(987줄). 팝업 화면 여부 확인 필요

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨 (props.csv Text) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | Dock Top, HidePanel | - | 없음 | 조회조건 패널 (접기) |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | Dock Fill | - | 없음 | 조회조건 레이아웃 |
| monthPicker | UsrMonthPicker | "Month" (layoutControlItem1) | SCP0084_GET_MONTH_RANGE 결과 MAX_YYYYMM, MIN_YYYYMM 로 지정. 배정 방식 확인 필요 | 확인 필요 | MonthPicker_ValueChanged | Wijmo InputDate (selectionMode Month) |
| cboDivision | UsrCheckedList2 | "Division" (layoutDivision1) | 확인 필요 | 확인 필요 | CboDivision_SelectedIndexChanged | Wijmo MultiSelect |
| clbPlant | UsrCheckedList2 | "Plant" (layoutPlant1) | 확인 필요 | 확인 필요 | 없음 | Wijmo MultiSelect |
| btnColumn | UsrButton | 확인 필요 (layoutBtnColumn Text 없음) | - | - | BtnColumn_Click | 아이콘 버튼. 동작 확인 필요 |
| txtItem_Id | UsrMultiLineEditor | "Material" (lblItemId) | 빈값 | 확인 필요 | 없음 | 여러 줄 입력 |
| btnItem_Id | UsrButton | 확인 필요 (layoutControlItem4 Text 없음) | - | - | BtnItem_Id_Click | 버튼. 팝업 여부 확인 필요 |
| chkDetail | UsrCheckBox | "Detail" | Visible false. Checked 초기값 확인 필요 | - | ChkDetail_CheckedChanged | Checkbox. 숨김 유지 여부 확인 필요 |
| spdMain | FpSpread | 없음 | Dock Fill | - | 없음 | Wijmo FlexGrid |
| spdMain_Sheet | SheetView | 시트 Inventory Trend | 컬럼 헤더 2행 | - | 없음 | FlexGrid columnHeaders 2행 |

## 4. 그리드 명세

### 4-1. 시트 Inventory Trend

| 항목 | 내용 |
|---|---|
| 시트 생성 | AddSheet(spdMain, Inventory Trend, Inventory Trend, 2, 1, 30) CreateSpread:170. 인자 2, 1, 30 의미 확인 필요 |
| 컬럼 생성 | SpreadInfo.SetSheetHeaderColumn(spdInfo, 2) SetSpreadInit:190 |
| 메타 | SCM_MST_SHEET_COLUMNS 47행 (표시 41, 숨김 6) + 코드 전용 1개 |
| 헤더 스타일 | HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced" (designer.cs:525~528) |
| Footer | ColumnFooter 사용 (SetColumnFooterData:946). 대상 컬럼 확인 필요 |
| 컬럼 타입 | Fact Pack 에 CELL_CONTROL_OBJECT_TYPE_CODE 값 없음. 확인 필요 |
| 편집 | 셀 편집 속성 미추출. 저장 엔드포인트 0건 |

- division 14개(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 결과 같음. 표의 division별 표시 열은 14개 공통 값임
- 컬럼 순번은 Fact Pack 에 없음. 표 순서는 표시 구분 기준임

| No | 컬럼 | 헤더 (메타 라벨) | 코드 헤더 변경 | 타입 | 출처 | division별 표시 | 편집 |
|---:|---|---|---|---|---|---|---|
| 1 | YYYYMM | CutOff YY.MM | 없음 | 확인 필요 | META | 필수 표시 | 확인 필요 |
| 2 | DIVISION_ID | DIV | 없음 | 확인 필요 | META | 필수 표시 | 확인 필요 |
| 3 | REPORT_TYPE | Report Type | 없음 | 확인 필요 | META | 필수 표시 | 확인 필요 |
| 4 | PLANT_ID | Plant | 없음 | 확인 필요 | META | 필수 표시 | 확인 필요 |
| 5 | PLANT_DESCRIPTION | Plant Site | 없음 | 확인 필요 | META | 필수 표시 | 확인 필요 |
| 6 | ITEM_ID | Material | 없음 | 확인 필요 | META | 필수 표시 | 확인 필요 |
| 7 | ITEM_TYPE | Item Type | 없음 | 확인 필요 | META | 필수 표시 | 확인 필요 |
| 8 | ITEM_UOM | Unit | 없음 | 확인 필요 | META | 필수 표시 | 확인 필요 |
| 9 | INVENTORY_TYPE | Inventory Type | 없음 | 확인 필요 | META | 필수 표시 | 확인 필요 |
| 10 | INVENTORY_TYPE_DESC | Inv.Type Description | 없음 | 확인 필요 | META | 필수 표시 | 확인 필요 |
| 11 | PROCESS_GROUP | Process Group | 없음 | 확인 필요 | META | 필수 표시 | 확인 필요 |
| 12 | QTY_MONTH1 | MONTH1 | 헤더 1행 month1 (365줄) | 확인 필요 | META | 필수 표시 | 확인 필요 |
| 13 | QTY_MONTH2 | MONTH2 | 헤더 1행 month2 (368줄) | 확인 필요 | META | 필수 표시 | 확인 필요 |
| 14 | QTY_MONTH3 | MONTH3 | 헤더 1행 month3 (371줄) | 확인 필요 | META | 필수 표시 | 확인 필요 |
| 15 | QTY_MONTH4 | MONTH4 | 헤더 1행 month4 (374줄) | 확인 필요 | META | 필수 표시 | 확인 필요 |
| 16 | QTY_MONTH5 | MONTH5 | 헤더 1행 month5 (377줄) | 확인 필요 | META | 필수 표시 | 확인 필요 |
| 17 | QTY_MONTH_FOCUS | MONTH FOCUS | 헤더 1행 monthFocus, ForeColor colorFocus, Font fontFocus (380~382줄) | 확인 필요 | META | 필수 표시 | 확인 필요 |
| 18 | LONG_TERM_STOCK_AMOUNT | Month Amount | 헤더 0행 "Amount KRW", 1행 monthFocus (385, 386줄) | 확인 필요 | META | 필수 표시 | 확인 필요 |
| 19 | INV_STATUS_AVAILABLE | Available | 헤더 0행 "{monthFocus} Inventory Status" (394줄) | 확인 필요 | META | 필수 표시 | 확인 필요 |
| 20 | INV_STATUS_HOLDING | Holding | 헤더 0행 "{monthFocus} Inventory Status" (394줄) | 확인 필요 | META | 필수 표시 | 확인 필요 |
| 21 | ITEM_NAME | Description | 없음 | 확인 필요 | META | chkDetail 값 (425줄) | 확인 필요 |
| 22 | PROCESS_DETAIL | Material Group | 없음 | 확인 필요 | META | chkDetail 값 (426줄) | 확인 필요 |
| 23 | GPLM_CELL_MODEL | GPLM Cell Model | 없음 | 확인 필요 | META | chkDetail 값 (427줄) | 확인 필요 |
| 24 | MDM_NICK_NAME | MDM Project Nick name | 없음 | 확인 필요 | META | chkDetail 값 (428줄) | 확인 필요 |
| 25 | SCP_EXTRA_SPEC | Extra Spec | 없음 | 확인 필요 | META | chkDetail 값 (429줄) | 확인 필요 |
| 26 | GPLM_CELL_CONVERSION_FACTOR | GPLM Cell Conversion factor | 없음 | 확인 필요 | META | chkDetail 값 (430줄) | 확인 필요 |
| 27 | LEVEL_1_NAME | MDM class_Lv1 | 없음 | 확인 필요 | META | chkDetail 값 (431줄) | 확인 필요 |
| 28 | LEVEL_2_NAME | MDM class_Lv2 | 없음 | 확인 필요 | META | chkDetail 값 (432줄) | 확인 필요 |
| 29 | LEVEL_3_NAME | MDM class_Lv3 | 없음 | 확인 필요 | META | chkDetail 값 (433줄) | 확인 필요 |
| 30 | LEVEL_4_NAME | MDM class_Lv4 | 없음 | 확인 필요 | META | chkDetail 값 (434줄) | 확인 필요 |
| 31 | VALUATION_CLASS | Valuation class | 없음 | 확인 필요 | META | chkDetail 값 (435줄) | 확인 필요 |
| 32 | UNIT_PRICE_KRW | Unit Price(KRW) | 없음 | 확인 필요 | META | chkDetail 값 (436줄) | 확인 필요 |
| 33 | INV_STATUS_QT | QT | 헤더 0행 "{monthFocus} Inventory Status" (394줄) | 확인 필요 | META | chkDetail 값 (438줄) | 확인 필요 |
| 34 | INV_STATUS_HOLD | 메타 없음 | 없음 | 확인 필요 | HARDCODED (SetLayout:439 전용) | chkDetail 값 (439줄) | 확인 필요 |
| 35 | INV_STATUS_BLOCKED | Blocked | 헤더 0행 "{monthFocus} Inventory Status" (394줄) | 확인 필요 | META | chkDetail 값 (440줄) | 확인 필요 |
| 36 | CURRENCY | Currency | 없음 | 확인 필요 | META | chkDetail 값 (442줄) | 확인 필요 |
| 37 | AMOUNT | Amount | 없음 | 확인 필요 | META | chkDetail 값 (443줄) | 확인 필요 |
| 38 | UNIT_PRICE | Unit Price | 없음 | 확인 필요 | META | chkDetail 값 (444줄) | 확인 필요 |
| 39 | EX_TO_BAMT | Exchange Rate | 없음 | 확인 필요 | META | chkDetail 값 (445줄) | 확인 필요 |
| 40 | CELL_TYPE_GR | Cell Type Gr | 없음 | 확인 필요 | META | chkDetail 값 (446줄) | 확인 필요 |
| 41 | CELL_GROUP | CELL GROUP | 없음 | 확인 필요 | META | chkDetail 값 (447줄) | 확인 필요 |
| 42 | PACK_GROUP | PACK GROUP | 없음 | 확인 필요 | META | chkDetail 값 (448줄) | 확인 필요 |
| 43 | AMOUNT_KRW | AMOUNT KRW | 없음 | 확인 필요 | META | 숨김 | 확인 필요 |
| 44 | AMOUNT_XLS | Amount | 없음 | 확인 필요 | META | 숨김 | 확인 필요 |
| 45 | CHK_QTY | CHK_QTY | 없음 | 확인 필요 | META | 숨김 | 확인 필요 |
| 46 | LONG_TERM_STOCK_AMOUNT_XLS | Amount(KRW) | 없음 | 확인 필요 | META | 숨김 | 확인 필요 |
| 47 | UNIT_PRICE_KRW_XLS | Unit Price(KRW) | 없음 | 확인 필요 | META | 숨김 | 확인 필요 |
| 48 | UNIT_PRICE_XLS | Unit Price | 없음 | 확인 필요 | META | 숨김 | 확인 필요 |

- 메타 표시 41개 중 필수 20개(No 1~20, 33, 35 포함 시 22개), 기본 21개. 필수 22개는 메타 USER_SELECTABLE_FLAG='N' 기준이며 No 33, 35 는 SetLayout 표시 전환도 받음
- INV_STATUS_HOLD 는 메타 INV_STATUS_HOLDING 과 이름이 다름. 대상 컬럼 확인 필요

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| this.Load | `Form_Load` | InitControls → GetMonthRange(634줄) → SetMonthRange(645~647줄) | `SCP.SCP0084_GET_MONTH_RANGE` | monthPicker 범위, 기본값 (MAX_YYYYMM, MIN_YYYYMM) |
| FindButton | Find_Data | GetCheckedListValue 2회(287, 288줄, CODE) → SP 호출(301줄) | `SCP.SCP0101_GET_INVENTORY_TREND` | spdMain 시트 Inventory Trend 데이터, 헤더 라벨 |
| ExcelButton | ExportExcelData | 새 시트에 셀 Text 복사(800, 810줄), Formula 비움(816줄), Footer 복사(946줄), 헤더 스타일(858줄) → SCM_SYS_LOG_BATCH(659줄) | `SCP.PR_SCM_SYS_LOG_BATCH` | 엑셀 파일, SCM_SYS_LOG_BATCH 1행 |
| cboDivision SelectedIndexChanged | `CboDivision_SelectedIndexChanged` | 본문 확인 필요 | 확인 필요 | 확인 필요 |
| btnColumn Click | `BtnColumn_Click` | 본문 확인 필요 | 확인 필요 | 확인 필요 |
| btnItem_Id Click | `BtnItem_Id_Click` | txtItem_Id.Text = sItemId (987줄) | 확인 필요 | txtItem_Id |
| monthPicker ValueChanged | `MonthPicker_ValueChanged` | 본문 확인 필요 | 확인 필요 | 확인 필요 |
| chkDetail CheckedChanged | `ChkDetail_CheckedChanged` | SetLayout 호출 여부 확인 필요 | 없음 | 상세 컬럼 22개 표시 전환 |

- 이벤트 등록 위치: Form_Load .ctor:125, 나머지 5개 InitEvent:204~208
- SetChangedControl:163 이 GetCheckedListValue 를 1회 호출함. 어느 핸들러가 부르는지 확인 필요
- EditButton:227 은 GetSheetInfo 호출만 추출됨. 버튼 노출 여부 확인 필요

## 6. 검증, 메시지

- 조회 조건 필수값 검증, 메시지 문구는 Fact Pack 에 없음. 확인 필요
- 조회 결과 0건, SP 오류 때 메시지 문구 확인 필요

## 7. 권한

| 항목 | 사실 |
|---|---|
| TB_FX_GroupMenuAuth | 4행. 값 확인 필요 |
| TB_FX_ProgramInfo | 1행 |
| SCM_MST_TITLESET_USER | 84행 |
| R | `SCP.SCP0084_GET_MONTH_RANGE`, `SCP.SCP0101_GET_INVENTORY_TREND` |
| C/U/D | 업무 저장 0건. 로그 INSERT `SCP.PR_SCM_SYS_LOG_BATCH` 1건 |

## 8. To-Be 전환 메모

| AS-IS | To-Be |
|---|---|
| FpSpread 컬럼 헤더 2행 | FlexGrid columnHeaders 2행. QTY_MONTH1~5, QTY_MONTH_FOCUS, LONG_TERM_STOCK_AMOUNT, INV_STATUS_* 헤더 텍스트를 조회 뒤 바꿈 |
| QTY_MONTH_FOCUS ForeColor, Font | 헤더 셀 CSS 클래스 (inline style 금지 규칙) |
| VisibleColumns(chkDetail.Checked) 22개 | 컬럼 visible 속성 전환 |
| ColumnFooter | FlexGrid columnFooters. 대상 컬럼 확인 후 지정 |
| ExportExcelData 새 시트 복사, Formula 비움 | FlexGrid xlsx 출력 + `SCP.PR_SCM_SYS_LOG_BATCH` 로그 호출 |
| UsrMonthPicker | InputDate selectionMode Month, min/max = MIN_YYYYMM, MAX_YYYYMM |
| UsrCheckedList2 | MultiSelect, 선택 CODE 를 SP 에 넘김 |
| SP 내부 STRING_SPLIT | Oracle 19c 대체 구문 필요. MSSQL 키워드 잔존 금지 |
| SP 내부 # 임시 테이블 14개 | Oracle GTT 또는 WITH 절로 바꿈 |
| W_PLANT, W_EXTRA_SPEC, W_SI | 객체 종류 확인 후 변환 방식 결정 |
| SetLayout:439 INV_STATUS_HOLD | 메타 INV_STATUS_HOLDING 과 대조 후 컬럼명 확정 |

## 9. 미확정

| No | 항목 |
|---:|---|
| 1 | CboDivision_SelectedIndexChanged, BtnColumn_Click, MonthPicker_ValueChanged, ChkDetail_CheckedChanged 본문 |
| 2 | btnColumn, btnItem_Id 버튼 Text |
| 3 | 조회조건 컨트롤 좌우 순서 |
| 4 | chkDetail 초기 Checked 값, To-Be 숨김 유지 여부 |
| 5 | 컬럼 타입, 순번, 편집 속성 |
| 6 | ColumnFooter 대상 컬럼 |
| 7 | 메타 숨김 6개의 엑셀 출력 사용 여부 |
| 8 | 메뉴 위치, TB_FX_GroupMenuAuth 권한 값 |
| 9 | AddSheet 인자 2, 1, 30 의미 |

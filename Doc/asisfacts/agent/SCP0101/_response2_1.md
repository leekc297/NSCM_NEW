=== FILE: business_analysis.md ===
# SCP0101 Inventory Trend 업무분석서

## 1. 업무 목적과 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0101 |
| 클래스 | SCP0101_InventoryTrend |
| 소스 | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0101_InventoryTrend\SCP0101_InventoryTrend.cs (1023줄), SCP0101_InventoryTrend.designer.cs (622줄) |
| 업무 목적 | 기준월과 앞 5개월의 재고 수량, 기준월 금액, 기준월 재고 상태(Available, Holding, QT, Blocked)를 Plant, Material 단위로 조회함 |
| 범위 | 조회, 엑셀 출력 |
| 저장 | 업무 데이터 저장 엔드포인트 0건 |
| 엔드포인트 | 3건, 3건 MATCH |
| 주석 처리된 호출 | 0건 |

- 업무 목적은 그리드 컬럼(QTY_MONTH1~5, QTY_MONTH_FOCUS, LONG_TERM_STOCK_AMOUNT, INV_STATUS_*)과 조회 SP 참조 테이블(SCP_ANL_LONG_TERM_STOCK, SCP_ANL_MONTH_END_STOCK_R) 기준으로 적음. 업무 담당 부서의 화면 용도 설명은 확인 필요

## 2. 사용자 시나리오

| No | 행위 | 처리 | 결과 |
|---:|---|---|---|
| 1 | 메뉴에서 화면을 엶 | Form_Load → InitControls → GetMonthRange 가 `SCP.SCP0084_GET_MONTH_RANGE` 를 호출함. SetMonthRange 가 MAX_YYYYMM, MIN_YYYYMM 을 읽음 | monthPicker 범위, 기본값 지정. 값 배정 방식 확인 필요 |
| 2 | Month, Division, Plant, Material 입력 | cboDivision, clbPlant 는 다중 선택임. 콤보 데이터 출처 확인 필요 | 조회 조건 준비 |
| 3 | btnItem_Id 클릭 | BtnItem_Id_Click 987줄에서 txtItem_Id.Text = sItemId | Material 입력란에 값 반영. sItemId 출처 확인 필요 |
| 4 | 조회 버튼 클릭 | FindButton → Find_Data 가 GetCheckedListValue 2회(287, 288줄)로 CODE 값을 읽고 301줄에서 `SCP.SCP0101_GET_INVENTORY_TREND` 를 호출함 | spdMain 시트 Inventory Trend 에 결과 표시. SetSpreadHeader 가 월 헤더 라벨을 바꿈 |
| 5 | Detail 체크 변경 | ChkDetail_CheckedChanged. SetLayout 이 chkDetail.Checked 값으로 컬럼 22개 표시를 바꿈 | 상세 컬럼 22개 표시 또는 숨김. 핸들러 안 SetLayout 호출 여부 확인 필요 |
| 6 | 엑셀 버튼 클릭 | ExcelButton → ExportExcelData 가 새 시트에 셀 Text 복사, Formula 비움, Footer 행 복사 후 SCM_SYS_LOG_BATCH 659줄에서 `SCP.PR_SCM_SYS_LOG_BATCH` 를 호출함 | 엑셀 파일 생성, SCM_SYS_LOG_BATCH 1행 기록 |

## 3. 업무 흐름

1. 화면 진입: Form_Load → InitControls → GetMonthRange(634줄) → SetMonthRange(645~647줄)
2. 조회 조건 입력: monthPicker, cboDivision, clbPlant, txtItem_Id
3. 조회: FindButton → Find_Data(287, 288줄 CODE 읽기) → `SCP.SCP0101_GET_INVENTORY_TREND`(301줄)
4. 결과 표시: spdMain 시트 Inventory Trend → SetSpreadHeader(365~394줄) → SetLayout(425~448줄)
5. 엑셀 출력: ExcelButton → ExportExcelData(800~858줄) → SetColumnFooterData(946줄) → `SCP.PR_SCM_SYS_LOG_BATCH`(659줄)

- SetSpreadHeader, SetLayout 을 부르는 위치는 Fact Pack 에 없음. 확인 필요

## 4. 업무 규칙

| No | 규칙 | 근거 |
|---:|---|---|
| R1 | 조회월 범위는 SCP_ANL_LONG_TERM_STOCK 기준 MIN_YYYYMM ~ MAX_YYYYMM 임 | SCP0084_GET_MONTH_RANGE SELECT 대상, SetMonthRange:645~647 |
| R2 | MAX_YYYYMM 을 2회(645, 647줄) 읽음. 기본값 지정에 쓰는지 확인 필요 | meta_reads.csv |
| R3 | Division, Plant 선택값은 CODE 값으로 SP 에 넘김 | Find_Data:287, 288 GetCheckedListValue (CODE) |
| R4 | SP 가 STRING_SPLIT 을 참조함. 분리 대상 파라미터 확인 필요 | SCP0101_GET_INVENTORY_TREND REF:STRING_SPLIT |
| R5 | 월 버킷은 QTY_MONTH1~5 와 QTY_MONTH_FOCUS 6개임. 헤더 1행 라벨은 month1~month5, monthFocus 값으로 바꿈 | SetSpreadHeader:365~380 |
| R6 | month1~5, monthFocus 계산식과 monthPicker 연관은 확인 필요 | SetSpreadHeader 변수만 추출됨 |
| R7 | 금액 컬럼 LONG_TERM_STOCK_AMOUNT 헤더 0행 "Amount KRW", 1행 monthFocus | SetSpreadHeader:385, 386 |
| R8 | 재고 상태 컬럼 4개 헤더 0행은 string.Format("{0} {1}", monthFocus, "Inventory Status") | SetSpreadHeader:394 |
| R9 | 상세 컬럼 22개는 chkDetail.Checked 값으로 표시함 | SetLayout:425~448 |
| R10 | chkDetail 은 Visible = false 임. 초기 Checked 값 확인 필요 | designer.cs:366 |
| R11 | SetLayout 439줄은 INV_STATUS_HOLD 를 찾음. 메타 컬럼명은 INV_STATUS_HOLDING 임. 반환값 확인 필요 | SetLayout:439, SCM_MST_SHEET_COLUMNS |
| R12 | 엑셀 출력은 Visible false 컬럼을 건너뛰고 Formula 를 비운 값만 남김 | ExportExcelData:816 분기 조건 |
| R13 | 엑셀 출력 때 ColumnFooter 0행 Text 를 셀 행으로 복사함 | SetColumnFooterData:946 |
| R14 | 조회 SP 가 내부에서 PR_SCM_SYS_LOG_BATCH 를 호출해 SCM_SYS_LOG_BATCH 에 기록함 | SCP0101_GET_INVENTORY_TREND EXEC:PR_SCM_SYS_LOG_BATCH |
| R15 | 필수 조회 조건과 입력 검증 메시지는 Fact Pack 에 없음 | 확인 필요 |

## 5. 데이터 흐름

| 엔드포인트 | SP | 읽기 테이블 | 쓰기 테이블 | 호출 위치 |
|---|---|---|---|---|
| `SCP.SCP0084_GET_MONTH_RANGE` | SCP0084_GET_MONTH_RANGE | SCP_ANL_LONG_TERM_STOCK | 없음 | GetMonthRange:634 |
| `SCP.SCP0101_GET_INVENTORY_TREND` | SCP0101_GET_INVENTORY_TREND | SCP_ANL_LONG_TERM_STOCK, SCP_MST_ITEM_CELL_CF, SCM_MODEL_COMP_TEMP_SN, SCM_ITEM_M_SN, SCM_MST_ITEM_CLASS_SN, SCP_MST_FINAL_ITEM, SCM_MST_ITEM_SN, SCM_MST_ITEM_CLASS_M, SCM_PLANT_M_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_ANL_MONTH_END_STOCK_R, W_PLANT, W_EXTRA_SPEC, W_SI | SCM_SYS_LOG_BATCH (PR_SCM_SYS_LOG_BATCH 경유), 임시 테이블 14개 | Find_Data:301 |
| `SCP.PR_SCM_SYS_LOG_BATCH` | PR_SCM_SYS_LOG_BATCH | 없음 | SCM_SYS_LOG_BATCH | SCM_SYS_LOG_BATCH:659 |

SCP0101_GET_INVENTORY_TREND 임시 테이블 14개: #TMP_SCP_ANL_LONG_TERM_STOCK_FOCUS, #TMP_SCP_ANL_LONG_TERM_STOCK_MONTH, #TMP_SCP_ANL_LONG_TERM_STOCK, #TMP_SCP_ANL_LONG_TERM_STOC_MONTH_SUM, #W_CELL_CF, #W_CELL_CF_BOM, #SCP_MST_FINAL_ITEM, #TMP_ITEM_CLASS, #TMP_LONG_TERM_STOCK_FINISH, #TMP_MONTH_END_STOCK, #TMP_MONTH_END_STOCK_MONTH, #TMP_SCP_ANL_LONG_TERM_STOCK_JOIN, #TMP_MONTH_END_STOCK_JOIN, #TMP_MONTH_END_STOCK_FINISH

- W_PLANT, W_EXTRA_SPEC, W_SI 는 # 접두어 없이 추출됨. 물리 테이블인지 WITH 절 이름인지 확인 필요
- SCP0101_GET_INVENTORY_TREND 입력 파라미터 목록은 Fact Pack 에 없음. 확인 필요

## 6. Division, 권한별 변형

| 항목 | 사실 |
|---|---|
| Division 대상 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC (14개) |
| 그리드 차이 | 14개 같음. 표시 42개, 그중 chkDetail 값으로 바뀌는 22개 |
| 메타 | SCM_MST_SHEET_COLUMNS 47행. DIVISION_ID 별 행 없음 |
| 코드 분기 | division 비교 0건 |
| 권한 | TB_FX_GroupMenuAuth 4행. 권한 값 확인 필요 |
| 호출 기준 C/R/U/D | R 2건 (SCP0084_GET_MONTH_RANGE, SCP0101_GET_INVENTORY_TREND), 로그 INSERT 1건 (PR_SCM_SYS_LOG_BATCH). 업무 C/U/D 0건 |

## 7. 외부 인터페이스

- Fact Pack 에 외부 시스템 연계 없음

## 8. 미확정 항목

| No | 항목 | 근거 |
|---:|---|---|
| 1 | CboDivision_SelectedIndexChanged, BtnColumn_Click, MonthPicker_ValueChanged, ChkDetail_CheckedChanged 본문 | Fact Pack 에 본문 없음 |
| 2 | Find_Data 287, 288줄 GetCheckedListValue 대상 컨트롤 | 호출 위치만 추출됨 |
| 3 | SetChangedControl:163 GetCheckedListValue 대상과 호출 시점 | 호출 위치만 추출됨 |
| 4 | SCP0101_GET_INVENTORY_TREND 입력 파라미터, STRING_SPLIT 대상 | Fact Pack 에 없음 |
| 5 | month1~5, monthFocus 계산식 | SetSpreadHeader 변수만 추출됨 |
| 6 | INV_STATUS_HOLD, INV_STATUS_HOLDING 이름 차이 | SetLayout:439 |
| 7 | chkDetail 초기 Checked 값, 숨김 유지 여부 | designer.cs:366 |
| 8 | 메타 숨김 6개(AMOUNT_KRW, AMOUNT_XLS, CHK_QTY, LONG_TERM_STOCK_AMOUNT_XLS, UNIT_PRICE_KRW_XLS, UNIT_PRICE_XLS)의 엑셀 출력 사용 여부 | ExportExcelData Visible 분기 |
| 9 | ColumnFooter 대상 컬럼, 계산 방식 | SetColumnFooterData:946 |
| 10 | W_PLANT, W_EXTRA_SPEC, W_SI 객체 종류 | SP 참조 추출 결과 |
| 11 | TB_FX_GroupMenuAuth 4행 권한 값 | 행 수만 있음 |
| 12 | 메뉴 위치 | TB_FX_MenuItemInfo 1행, 값 미추출 |

=== FILE: screen_design.md ===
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

=== FILE: unit_test.md ===
# SCP0101 Inventory Trend 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0101-001 | 초기화 | SCP_ANL_LONG_TERM_STOCK 데이터 있음 | 메뉴에서 SCP0101 을 엶 | 없음 | `SCP.SCP0084_GET_MONTH_RANGE` 1회 호출. monthPicker 범위가 MIN_YYYYMM ~ MAX_YYYYMM 임. 기본값은 MAX_YYYYMM 기준 여부 확인 필요 | Form_Load, `SCP.SCP0084_GET_MONTH_RANGE`, SCP0084_GET_MONTH_RANGE |
| TC-SCP0101-002 | 초기화 | SCP0084_GET_MONTH_RANGE 결과 0행 | 메뉴에서 SCP0101 을 엶 | 없음 | 화면 오류 없이 열림. monthPicker 범위 미지정. AS-IS SetMonthRange Rows[0] 처리 확인 필요 | Form_Load, `SCP.SCP0084_GET_MONTH_RANGE` |
| TC-SCP0101-003 | 초기화 | 화면 열림 | usrConditionPanel1, usrLayoutControl2 안 컨트롤 라벨 확인 | 없음 | monthPicker "Month", cboDivision "Division", clbPlant "Plant", txtItem_Id "Material" 표시. chkDetail 미표시 (Visible false) | Form_Load |
| TC-SCP0101-004 | 조회 | 화면 열림 | monthPicker, cboDivision, clbPlant 값 지정 후 조회 클릭 | Month = MAX_YYYYMM, Division 81, Plant 1건 | `SCP.SCP0101_GET_INVENTORY_TREND` 1회 호출. spdMain 시트 Inventory Trend 에 결과 행 표시 | `SCP.SCP0101_GET_INVENTORY_TREND`, SCP0101_GET_INVENTORY_TREND, Inventory Trend |
| TC-SCP0101-005 | 조회 | 화면 열림 | cboDivision 2건, clbPlant 2건 선택 후 조회 클릭 | Division 81, 82 / Plant 2건 | 선택한 CODE 값이 SP 파라미터로 넘어감. 결과 DIVISION_ID 가 81, 82 안에 있음 | Find_Data:287, 288, `SCP.SCP0101_GET_INVENTORY_TREND` |
| TC-SCP0101-006 | 조회 | 화면 열림 | txtItem_Id 에 Material 입력 후 조회 클릭 | Material 1건 | 결과 ITEM_ID 가 입력값과 같음. txtItem_Id 파라미터 연결 확인 필요 | `SCP.SCP0101_GET_INVENTORY_TREND`, SCP0101_GET_INVENTORY_TREND |
| TC-SCP0101-007 | 조회 | 결과 없는 조건 준비 | 데이터 없는 Plant 선택 후 조회 클릭 | Plant 데이터 0건 | spdMain 0행. 컬럼 헤더 2행 유지. 메시지 문구 확인 필요 | `SCP.SCP0101_GET_INVENTORY_TREND`, Inventory Trend |
| TC-SCP0101-008 | 조회 | SP 오류 응답 상태 (테스트 DB 에서 SP 실패 유도) | 조회 클릭 | 정상 조건 | 오류 메시지 표시. spdMain 이전 데이터 처리 방식 확인 필요 | `SCP.SCP0101_GET_INVENTORY_TREND`, SCP0101_GET_INVENTORY_TREND |
| TC-SCP0101-009 | 조회 | 조회 1회 실행 | SCM_SYS_LOG_BATCH 최신 행 조회 | 없음 | 조회 SP 내부 PR_SCM_SYS_LOG_BATCH 호출로 1행 추가됨 | SCP0101_GET_INVENTORY_TREND, PR_SCM_SYS_LOG_BATCH |
| TC-SCP0101-010 | 그리드 | TC-SCP0101-004 완료 | spdMain 헤더 1행 확인 | Month = MAX_YYYYMM | QTY_MONTH1~5 헤더가 month1~month5, QTY_MONTH_FOCUS 헤더가 monthFocus 값. QTY_MONTH_FOCUS 글자색, 글꼴 강조 | SetSpreadHeader:365~382, Inventory Trend |
| TC-SCP0101-011 | 그리드 | TC-SCP0101-004 완료 | spdMain 헤더 0행 확인 | 없음 | LONG_TERM_STOCK_AMOUNT 0행 "Amount KRW". INV_STATUS_AVAILABLE, INV_STATUS_HOLDING, INV_STATUS_QT, INV_STATUS_BLOCKED 0행 "{monthFocus} Inventory Status" | SetSpreadHeader:385, 394, Inventory Trend |
| TC-SCP0101-012 | 그리드 | TC-SCP0101-004 완료, chkDetail 미체크 | spdMain 표시 컬럼 확인 | 없음 | 필수 20개(YYYYMM ~ INV_STATUS_HOLDING) 표시. 메타 숨김 6개(AMOUNT_KRW, AMOUNT_XLS, CHK_QTY, LONG_TERM_STOCK_AMOUNT_XLS, UNIT_PRICE_KRW_XLS, UNIT_PRICE_XLS) 미표시 | Inventory Trend, SCM_MST_SHEET_COLUMNS |
| TC-SCP0101-013 | 이벤트 | TC-SCP0101-004 완료 | chkDetail 을 체크로 바꿈 (To-Be 노출 시) | Checked = true | 상세 22개(ITEM_NAME ~ PACK_GROUP) 표시. INV_STATUS_HOLD 대상 확인 필요 | ChkDetail_CheckedChanged, SetLayout:425~448, Inventory Trend |
| TC-SCP0101-014 | 이벤트 | TC-SCP0101-013 완료 | chkDetail 체크 해제 | Checked = false | 상세 22개 미표시 | ChkDetail_CheckedChanged, SetLayout:425~448 |
| TC-SCP0101-015 | 이벤트 | 화면 열림 | cboDivision 선택 변경 | Division 81 → EE | CboDivision_SelectedIndexChanged 실행. clbPlant 목록 변경 여부 확인 필요 | CboDivision_SelectedIndexChanged |
| TC-SCP0101-016 | 이벤트 | 화면 열림 | btnColumn 클릭 | 없음 | BtnColumn_Click 실행. 처리 결과 확인 필요 | BtnColumn_Click |
| TC-SCP0101-017 | 이벤트 | 화면 열림 | btnItem_Id 클릭 후 Material 값 선택 | Material 1건 | txtItem_Id 에 선택값 반영 | BtnItem_Id_Click:987 |
| TC-SCP0101-018 | 이벤트 | 화면 열림 | monthPicker 값 변경 | MAX_YYYYMM → MIN_YYYYMM | MonthPicker_ValueChanged 실행. 범위 밖 월 선택 불가. 처리 결과 확인 필요 | MonthPicker_ValueChanged |
| TC-SCP0101-019 | 이벤트 | TC-SCP0101-004 완료 | 엑셀 버튼 클릭 | 없음 | 엑셀 파일 생성. 숨김 컬럼 제외, 수식 없이 값만 기록, Footer 행 포함. `SCP.PR_SCM_SYS_LOG_BATCH` 1회 호출, SCM_SYS_LOG_BATCH 1행 추가 | ExportExcelData, `SCP.PR_SCM_SYS_LOG_BATCH`, PR_SCM_SYS_LOG_BATCH, Inventory Trend |
| TC-SCP0101-020 | 이벤트 | TC-SCP0101-004 완료, 로그 SP 오류 응답 상태 | 엑셀 버튼 클릭 | 없음 | 오류 메시지 표시. 엑셀 파일 생성 여부 확인 필요 | `SCP.PR_SCM_SYS_LOG_BATCH`, PR_SCM_SYS_LOG_BATCH |
| TC-SCP0101-021 | division | 화면 열림 | Division 40, 81, EE 로 각각 조회 | Division 40 / 81 / EE | 3회 표시 컬럼 구성 같음 (표시 42개 중 chkDetail 전환 22개) | `SCP.SCP0101_GET_INVENTORY_TREND`, Inventory Trend |
| TC-SCP0101-022 | 권한 | TB_FX_GroupMenuAuth 4행 중 조회 권한 그룹 사용자 | 로그인 후 SCP0101 열고 조회 | 정상 조건 | 조회 성공. 권한 없는 그룹 동작은 권한 값 확인 후 확정 | `SCP.SCP0101_GET_INVENTORY_TREND`, TB_FX_GroupMenuAuth |

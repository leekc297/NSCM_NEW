# SCP0101 Web 컴포넌트 매핑

## 1. 컨트롤 매핑
| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 컴포넌트 후보 |
|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | - | 1525x64, Dock Top, HidePanel | 조회조건 패널 (접기 가능) |
| monthPicker | UsrMonthPicker | "Month" (layoutControlItem1) | 111x21 | 월 선택 InputDate (selectionMode Month) |
| cboDivision | UsrCheckedList2 | "Division" (layoutDivision1) | 165x21 | 다중 선택 MultiSelect |
| clbPlant | UsrCheckedList2 | "Plant" (layoutPlant1) | 167x21 | 다중 선택 MultiSelect |
| btnColumn | UsrButton | Text 확인 필요 | 30x25 | 아이콘 버튼. 동작 확인 필요 |
| txtItem_Id | UsrMultiLineEditor | "Material" (lblItemId) | 166x21 | 여러 줄 입력 |
| btnItem_Id | UsrButton | Text 확인 필요 | 39x25 | txtItem_Id 값 입력 버튼 (987줄) |
| chkDetail | UsrCheckBox | "Detail" | 85x25, Visible false | Checkbox. 숨김 유지 여부 확인 필요 |
| spdMain / spdMain_Sheet | FpSpread / SheetView | - | 1525x527, Dock Fill | Wijmo FlexGrid 1개 |

- usrLayoutControl2, layoutControlGroup2, LayoutControlItem 7개, EmptySpaceItem 3개는 배치용임
- layoutBtnColumn, layoutControlItem4, layoutDetail 의 Text 는 props.csv 에 없음

## 2. 화면 배치
- SplitContainer 없음. 상하 배치임
- 조건 영역 높이 64, Grid 높이 527 (designer 기준). 비율 64:527, 약 11:89
- 조건 영역 LayoutControlItem 7개와 emptySpaceItem2 너비 합 1505. emptySpaceItem1 너비 1505와 같아서 높이 29 한 줄 배치임

| 항목 | 컨트롤 | 너비 |
|---|---|---:|
| layoutControlItem1 | monthPicker | 153 |
| layoutDivision1 | cboDivision | 213 |
| layoutPlant1 | clbPlant | 203 |
| layoutBtnColumn | btnColumn | 34 |
| lblItemId | txtItem_Id | 216 |
| layoutControlItem4 | btnItem_Id | 43 |
| layoutDetail | chkDetail | 89 |
| emptySpaceItem2 | - | 554 |

- 좌우 순서는 Fact Pack 에 Location 값이 없어서 확인 필요
- emptySpaceItem1 1505x15, emptySpaceItem6 90x10 위치 확인 필요

## 3. 시트별 Grid 컬럼: Inventory Trend
- 메타 SCM_MST_SHEET_COLUMNS 47행, 코드 전용 1개, 합계 48행
- 헤더 2행 (SetSheetHeaderColumn 인자 2)
- division 14개 (40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 결과 같음. 42 (?22)

### 3-1. 항상 표시 (메타 필수, 코드 변경 없음) 20개
| 컬럼 | 라벨 | 코드 헤더 변경 |
|---|---|---|
| YYYYMM | CutOff YY.MM | 없음 |
| DIVISION_ID | DIV | 없음 |
| REPORT_TYPE | Report Type | 없음 |
| PLANT_ID | Plant | 없음 |
| PLANT_DESCRIPTION | Plant Site | 없음 |
| ITEM_ID | Material | 없음 |
| ITEM_TYPE | Item Type | 없음 |
| ITEM_UOM | Unit | 없음 |
| INVENTORY_TYPE | Inventory Type | 없음 |
| INVENTORY_TYPE_DESC | Inv.Type Description | 없음 |
| PROCESS_GROUP | Process Group | 없음 |
| QTY_MONTH1 | MONTH1 | 헤더 1행 month1 |
| QTY_MONTH2 | MONTH2 | 헤더 1행 month2 |
| QTY_MONTH3 | MONTH3 | 헤더 1행 month3 |
| QTY_MONTH4 | MONTH4 | 헤더 1행 month4 |
| QTY_MONTH5 | MONTH5 | 헤더 1행 month5 |
| QTY_MONTH_FOCUS | MONTH FOCUS | 헤더 1행 monthFocus, ForeColor colorFocus, Font fontFocus |
| LONG_TERM_STOCK_AMOUNT | Month Amount | 헤더 0행 "Amount KRW", 1행 monthFocus |
| INV_STATUS_AVAILABLE | Available | 헤더 0행 "{monthFocus} Inventory Status" |
| INV_STATUS_HOLDING | Holding | 헤더 0행 "{monthFocus} Inventory Status" |

- 표 순서는 Fact Pack 정렬 기준임. 메타 컬럼 순번 확인 필요

### 3-2. chkDetail 값으로 표시 전환 22개
| 컬럼 | 라벨 | 메타 구분 | SetLayout 줄 |
|---|---|---|---:|
| ITEM_NAME | Description | 기본 | 425 |
| PROCESS_DETAIL | Material Group | 기본 | 426 |
| GPLM_CELL_MODEL | GPLM Cell Model | 기본 | 427 |
| MDM_NICK_NAME | MDM Project Nick name | 기본 | 428 |
| SCP_EXTRA_SPEC | Extra Spec | 기본 | 429 |
| GPLM_CELL_CONVERSION_FACTOR | GPLM Cell Conversion factor | 기본 | 430 |
| LEVEL_1_NAME | MDM class_Lv1 | 기본 | 431 |
| LEVEL_2_NAME | MDM class_Lv2 | 기본 | 432 |
| LEVEL_3_NAME | MDM class_Lv3 | 기본 | 433 |
| LEVEL_4_NAME | MDM class_Lv4 | 기본 | 434 |
| VALUATION_CLASS | Valuation class | 기본 | 435 |
| UNIT_PRICE_KRW | Unit Price(KRW) | 기본 | 436 |
| INV_STATUS_QT | QT | 필수 | 438 |
| INV_STATUS_HOLD | 메타 없음 | 코드 전용 | 439 |
| INV_STATUS_BLOCKED | Blocked | 필수 | 440 |
| CURRENCY | Currency | 기본 | 442 |
| AMOUNT | Amount | 기본 | 443 |
| UNIT_PRICE | Unit Price | 기본 | 444 |
| EX_TO_BAMT | Exchange Rate | 기본 | 445 |
| CELL_TYPE_GR | Cell Type Gr | 기본 | 446 |
| CELL_GROUP | CELL GROUP | 기본 | 447 |
| PACK_GROUP | PACK GROUP | 기본 | 448 |

- INV_STATUS_QT, INV_STATUS_BLOCKED 는 헤더 0행 "{monthFocus} Inventory Status" 변경도 받음
- INV_STATUS_HOLD 는 메타 INV_STATUS_HOLDING 과 이름이 다름. 실제 대상 컬럼 확인 필요
- chkDetail 이 Visible false 라서 초기 Checked 값이 그대로 적용됨. 초기값 확인 필요

### 3-3. 메타 숨김 6개
| 컬럼 | 라벨 |
|---|---|
| AMOUNT_KRW | AMOUNT KRW |
| AMOUNT_XLS | Amount |
| CHK_QTY | CHK_QTY |
| LONG_TERM_STOCK_AMOUNT_XLS | Amount(KRW) |
| UNIT_PRICE_KRW_XLS | Unit Price(KRW) |
| UNIT_PRICE_XLS | Unit Price |

### 3-4. 헤더 스타일
- HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced" (designer.cs:525~528)
- ColumnFooter 사용함 (SetColumnFooterData:946). Footer 대상 컬럼 확인 필요

## 4. 시트 연결 규칙
| 시트 | 연결 규칙 | 근거 |
|---|---|---|
| Inventory Trend | META+코드연결 | AddSheet(CreateSpread:170) → ChangeActiveSheet(InitSpread:183) → SetSheetHeaderColumn(SetSpreadInit:190) |

- 시트 1개. 시트 사이 연결 없음

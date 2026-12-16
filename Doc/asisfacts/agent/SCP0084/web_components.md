# SCP0084 컴포넌트 매핑

## 1. 컨트롤 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | TO-BE 후보 |
|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | 조회조건 패널 |
| monthPicker | UsrMonthPicker | "Month" | 월 선택 InputDate(selectionMode Month) |
| cboDivision | UsrCheckedList2 | "Division" | 다중 선택 MultiSelect |
| clbPlant | UsrCheckedList2 | "Plant" | 다중 선택 MultiSelect |
| cboLongTermType | UsrCheckedList2 | "Long Term Type" | 다중 선택 MultiSelect |
| spdMain / spdMain_Sheet | FpSpread / SheetView | 없음 | Wijmo FlexGrid |
| emptySpaceItem1, emptySpaceItem6 | EmptySpaceItem | 없음 | 배치용. 컴포넌트 없음 |

- 라벨 원천: LayoutControlItem.Text (layoutDivision1, layoutPlant1, layoutControlItem1, layoutLongTermType)

## 2. 화면 배치

- SplitContainer 없음
- 상단 usrConditionPanel1 Dock Top 높이 64, 하단 spdMain Dock Fill 높이 527
- 상/하 비율 64 : 527 (10.8% : 89.2%)
- 조건 행 폭: Division 250, Plant 250, Month 173, Long Term Type 832

## 3. 시트별 Grid 컬럼: Long Term Stock

- 연결 규칙: META+코드연결
- 메타 59행. 표시 46개, 숨김 13개
- 14개 division 표시 컬럼 46개로 같음. division별 차이 없음

### 표시 컬럼 (46개, 메타 기본)
| 컬럼 | 라벨 |
|---|---|
| YYYYMM | YY.MM |
| DIVISION_ID | DIV |
| PLANT_ID | Plant |
| PLANT_DESCRIPTION | Plant Site |
| ITEM_ID | Material |
| ITEM_NAME | Description |
| ITEM_TYPE | Item Type |
| ITEM_UOM | Unit |
| LEVEL_1_NAME | MDM class_Lv1 |
| LEVEL_2_NAME | MDM class_Lv2 |
| LEVEL_3_NAME | MDM class_Lv3 |
| LEVEL_4_NAME | MDM class_Lv4 |
| PROCESS_GROUP | Process Group |
| PROCESS_DETAIL | Material Group |
| VALUATION_CLASS | Valuation class |
| MDM_NICK_NAME | MDM Project Nick name |
| SCP_EXTRA_SPEC | Extra Spec |
| GPLM_CELL_MODEL | GPLM Cell Model |
| GPLM_CELL_CONVERSION_FACTOR | GPLM Cell Conversion factor |
| LONG_TERM_TYPE | Long term Type |
| DEVALUATION_AGE | Devaluation Age |
| LONG_TERM_STOCK_QTY | Quantity |
| LONG_TERM_STOCK_AMOUNT | Amount(KRW) |
| CURRENCY | Currency |
| UNIT_PRICE | Unit Price |
| AMOUNT | Amount |
| EX_TO_BAMT | Exchange Rate |
| UNIT_PRICE_KRW | Unit Price(KRW) |
| PIC | PIC |
| OCCR_RSN_CD | 발생사유 유형 |
| OCCR_RSN_CTN | 발생사유 상세 |
| EXHT_TP_CD | 소진방안 유형 |
| EXHT_TP_CTN | 소진방안 상 |
| MEMO | Memo |
| QTY_1 ~ QTY_12 | QTY_1 ~ QTY_12 (12개) |

- 컬럼 순서는 SCM_MST_SHEET_COLUMNS 정렬 기준 미확인. 위 표는 업무 묶음 순서임

### 숨김 컬럼 (13개)
AMOUNT_KRW, AMOUNT_XLS, CHARG, ENDING_STOCK_CONVERSION_QTY, ENDING_STOCK_QTY, EXTH_TP_CTN, LONG_TERM_STOCK_AMOUNT_XLS, LONG_TERM_STOCK_QTY_XLS, NO_USAGE_IN_3M, OCCR_RSN_CD_ATTRIBUTE1, UNIT_PRICE_KRW_XLS, UNIT_PRICE_XLS, YYYYMM_VAL

- CHARG 는 숨김이나 저장 파라미터로 씀(SaveData_Memo:415)

### 코드 하드코딩, 변경
| 위치 | 변경 |
|---|---|
| ExportExcelData:614 | CELL_CONVER_QUANTITY, LONG_TERM_STOCK_QTY, LONG_TERM_STOCK_AMOUNT, UNIT_PRICE, AMOUNT, UNIT_PRICE_KRW 숨김 |
| ExportExcelData:622 | 같은 이름 _XLS 6개 표시 |
| ExportExcelData:671 | Formula 비움 |
| ExportExcelData:713 | 헤더 DefaultStyle 교체 |
| SetColumnFooterData:801 | Footer 값을 내보내기 행으로 복사 |
| designer.cs:297~300 | 컬럼 헤더 정렬 General, 메모 표시 색 Red |

- 화면 표시에는 코드 변경 없음. Excel 파일에만 적용됨

## 4. 시트 연결 규칙

- 시트 1개. 시트 간 연결 없음
- CreateSpread:186 AddSheet → InitSpread:200 ChangeActiveSheet → SetSpreadInit:205 SetSheetHeaderColumn 순서로 구성함

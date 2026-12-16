# SCP0085 Web 컴포넌트 매핑

## 1. 컨트롤 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | React/Wijmo 후보 | 비고 |
|---|---|---|---|---|---|
| cboDivision | UsrCheckedList2 | Division | 102x21 | 다중 선택 콤보 (Wijmo MultiSelect) | SelectedIndexChanged 있음 |
| monthPicker | UsrMonthPicker | Month | 130x21 | 월 선택 (Wijmo InputDate, selectionMode Month) | RdoMonth 선택 시 표시 |
| datePicker | UsrDatePicker | Date | 130x20 | 일자 선택 (Wijmo InputDate) | RdoDate 선택 시 표시 |
| RdoMonth | UsrRadio | 월마감 기준 | 112x25 | 라디오 그룹 항목 1 | 초기 Checked true |
| RdoDate | UsrRadio | 일별 기준 | 112x25 | 라디오 그룹 항목 2 | LayoutControlItem Text "layoutControlItem1" |
| clbPlant | UsrCheckedList2 | Plant | 214x21 | 다중 선택 콤보 (Wijmo MultiSelect) | SelectedIndexChanged 있음 |
| txtItem_Id | UsrMultiLineEditor | Material | 100x21 | 여러 줄 입력 | |
| btnItem_Id | UsrButton | 라벨 없음 | 39x25 | 입력 보조 버튼 | 결과를 txtItem_Id 에 넣음 |
| clbItemType | UsrCheckedList2 | Item Type | 183x21 | 다중 선택 콤보 (Wijmo MultiSelect) | |
| cboProfit | UsrCheckedList2 | Profit Center | 111x21 | 다중 선택 콤보 (Wijmo MultiSelect) | |
| chkDetail | UsrCheckBox | Devaluation Age | 128x25 | 체크박스 | designer Visible false |
| emptySpaceItem3 | EmptySpaceItem | MSG00378 또는 MSG00379 | 1027x29 | 안내 문구 영역 | 라디오 선택에 따라 문구 바뀜 |
| spdMain | FpSpread | 시트 Ending Inventory Main | 1525x517 | Wijmo FlexGrid | Dock Fill |
| usrConditionPanel1 | UsrConditionPanel | 없음 | 1525x74 | 조회 조건 패널 | Dock Top, HidePanel |

## 2. 화면 배치

- SplitContainer 없음. props.csv 에 Orientation, SplitterDistance 행 없음
- usrConditionPanel1 Dock Top, 높이 74. spdMain Dock Fill, 높이 517
- 상/하 분할. 조회 조건 74 : Grid 517, 약 12.5% : 87.5%
- 조회 조건 패널은 2줄임. layoutControlGroup2 높이 88

조회 조건 줄 구성 (LayoutControlItem 폭 기준):

| 항목 | 폭 |
|---|---:|
| Division | 150 |
| Month 또는 Date | 172 |
| Plant | 250 |
| Material + 버튼 | 150 + 43 |
| 월마감 기준 | 116 |
| 일별 기준 | 116 |
| Devaluation Age | 132 |
| Profit Center | 190 |
| Item Type | 250 |

행 배치 좌표는 props.csv 에 없음. 확인 필요.

## 3. 시트별 Grid 컬럼

### 3-1. Ending Inventory Main

- 연결 규칙 META+코드연결
- 메타 99행. 메타 기본 56, 메타 숨김 43
- 최종 표시 컬럼: Division 40 은 78 (판단불가 44), 그 외 13개 Division 은 77 (판단불가 44)

고정 표시 컬럼 37개 (메타 기본, 코드 변경 없음):

| 컬럼 | 라벨 |
|---|---|
| DIVISION_ID | Div |
| ERP_DIV | ERP Div |
| YYYYMM | YY.MM |
| PLANT_ID | Plant |
| PLANT_NAME | Plant Site |
| STORAGE_LOCATION | Storage Location |
| STORAGE_DESC | S.Loc Description |
| ITEM_ID | Material |
| ITEM_DESCRIPTION | Description |
| ITEM_TYPE | Item Type |
| ITEM_UOM | Unit |
| MATERIAL_GROUP | Material Group |
| PROCESS_GROUP | Process Group |
| CELL_GROUP | CELL GROUP |
| PACK_GROUP | PACK GROUP |
| GPLM_CELL_MODEL | GPLM Cell Model |
| MDM_PROJECT_NICK_NAME | MDM Project Nick name |
| LEVEL_1_NAME | MDM class_Lv1 |
| LEVEL_2_NAME | MDM class_Lv2 |
| LEVEL_3_NAME | MDM class_Lv3 |
| LEVEL_4_NAME | MDM class_Lv4 |
| EXTRA_SPEC | Extra Spec |
| VALUATION_CLASS | Valuation class |
| PROFIT_CENTER | Profit Center |
| PROFIT_CENTER_CODE | Profit Center Code |
| PURCHASE_PO | Purchase Order Number |
| SUPPLIER_CODE | Supplier Code |
| SUPPLIER_NAME | Supplier Name |
| CURRENCY | Currency |
| EX_TO_BAMT | Exchange Rate |
| QUANTITY | Quantity |
| UNIT_PRICE | Unit Price |
| UNIT_PRICE_KRW | Unit Price(KRW) |
| AMOUNT | Amount |
| AMOUNT_KRW | Amount(KRW) |
| CELL_CONVER_FACTOR | GPLM Cell Conversion factor |
| CELL_CONVER_QUANTITY | Cell Conversion Quantity |

- QUANTITY, UNIT_PRICE, UNIT_PRICE_KRW, AMOUNT, AMOUNT_KRW, CELL_CONVER_FACTOR, CELL_CONVER_QUANTITY 7개는 ExportExcelData:938 에서 엑셀 내보낼 때 숨김
- CELL_CONVER_FACTOR, CELL_CONVER_QUANTITY 는 SetSheetVisible:843 isVisible_Sheet 값을 따름

조건 표시 컬럼:

| 컬럼 | 라벨 | 메타 | 코드 조건 | 위치 |
|---|---|---|---|---|
| UNRESTRICTED_QTY | Unrestricted Qty | 기본 | isHeaderViewDetail true 표시, false 숨김 | SetHeaderViewDetail:591, 597 |
| BLOCKED_STOCK | Blocked Stock | 기본 | 위와 같음 | :592, 598 |
| IN_TRANSIT | In-transit | 기본 | 위와 같음 | :593, 599 |
| YYYYMMDD | YY.MM.DD | 기본 | RdoMonth 선택 시 숨김, 아니면 표시 | SetHeaderDaily:704, 709 |
| VALUATION_TYPE | Valuation Type | 기본 | RdoMonth 선택 시 표시, 아니면 숨김 | SetHeaderDaily:705, 710 |
| CELL_TYPE_GR | Cell Type Gr | 기본 | div 에 "40" 포함 시 표시, 아니면 숨김 | SetHeaderDivision:724, 728 |
| M1_QUANTITY ~ M13_QUANTITY | Quantity 1M ~ Quantity 13M ~ | 기본 13개 | chkDetail.Checked | SetLayout:746~758 |
| M1_AMOUNT ~ M13_AMOUNT | Amount 1M ~ Amount 13M ~ | 숨김 13개 | chkDetail.Checked | SetLayout:759~771 |
| M1_AMOUNT_KRW ~ M13_AMOUNT_KRW | Amount(KRW) 1M ~ Amount(KRW) 13M ~ | 숨김 13개 | chkDetail.Checked | SetLayout:772~784 |

엑셀 전용 컬럼 (메타 숨김, ExportExcelData:950 에서 표시):

| 컬럼 | 라벨 |
|---|---|
| QUANTITY_XLS | Quantity |
| AMOUNT_XLS | Amount |
| AMOUNT_KRW_XLS | Amount(KRW) |
| UNIT_PRICE_XLS | Unit Price |
| UNIT_PRICE_KRW_XLS | Unit Price(KRW) |
| CELL_CONVER_FACTOR_XLS | GPLM Cell Conversion factor |
| CELL_CONVER_QUANTITY_XLS | Cell Conversion Quantity |
| CELL_CF | CELL CF |
| CELL_CF_BOM | CELL CF BOM |
| USE_CELL_CF_BOM | Use CELL CF BOM |

숨김 컬럼 7개 (메타 숨김, 코드 변경 없음): CELL_TYPE (Cell Type), CP_MATERIAL_GROUP (CP Material Group), CP_MODEL (CP Material), CP_PROCESS_GROUP (CP Process Group), FLOW_ID (전극 MES Route), ITEM_TYPE_DETAIL (ITEM Type Detail), TARGET_CELL (Target Cell)

### 3-2. Division별 표시 차이

| 컬럼 | 40 | 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC |
|---|---|---|
| CELL_TYPE_GR | 표시 | 숨김 |

그 외 98개 컬럼은 14개 Division 같음.

## 4. 시트 연결 규칙

| 시트 | 규칙 | 근거 |
|---|---|---|
| Ending Inventory Main | META+코드연결 | CreateSpread:312 AddSheet(SpdSheet.shtMain), SetSpreadInit:330 SetSheetHeaderColumn, SetLayout:746 시트명 비교 |

- 시트 1개, 마스터/디테일 연결 없음
- 컬럼 Footer 있음. SetColumnFooterData:1142 가 Footer Text 를 엑셀 시트 셀로 복사함. Footer 집계 컬럼 목록 확인 필요

# SCP0085 Ending Inventory 화면설계서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0085 |
| 화면명 | Ending Inventory (폼 Text "SCP0085_EndingInventory") |
| 도메인 | SCP |
| 메뉴 위치 | 확인 필요. TB_FX_MenuItemInfo 1행 존재 |
| 화면 유형 | 조회 전용. 저장 엔드포인트 없음 |
| 시트 | Ending Inventory Main |
| 엔드포인트 | SCP.SCP0084_GET_MONTH_RANGE, SCP.SCP0085_GET_SEARCH_INFO, SCP.SCP0085_GET_ENDING_INVENTORY, SCP.SCP0085_GET_ENDING_INVENTORY_DAILY |
| 컨트롤 | 31개 |
| 이벤트 배선 | 10건, 핸들러 9개 |

## 2. 화면 레이아웃

props.csv 에 SplitContainer 행(Orientation, SplitterDistance)이 없음. Dock 값으로 상하 2분할임.

| 영역 | 컨트롤 | Dock | 크기 | 비율 |
|---|---|---|---|---:|
| 상단 조회조건 | usrConditionPanel1 | Top | 1525x74 | 12.5% |
| 하단 그리드 | spdMain | Fill | 1525x517 | 87.5% |

```
SCP0085_EndingInventory (this)
├─ usrConditionPanel1  Dock Top  1525x74  12.5%  UsrPanelType HidePanel
│   └─ usrLayoutControl2  Dock Fill  1525x74
│       └─ layoutControlGroup2  1525x88
│           ├─ layoutDivision1     "Division"            150x29 ─ cboDivision    102x21
│           ├─ layMonth            "Month"               172x29 ─ monthPicker    130x21
│           ├─ layDate             "Date"                172x29 ─ datePicker     130x20
│           ├─ layoutPlant1        "Plant"               250x29 ─ clbPlant       214x21
│           ├─ lblItemId           "Material"            150x29 ─ txtItem_Id     100x21
│           ├─ layoutControlItem4  Text 없음              43x29 ─ btnItem_Id      39x25
│           ├─ layoutRdoMonth      Text 없음             116x29 ─ RdoMonth       112x25 "월마감 기준"
│           ├─ layoutRdoDate       "layoutControlItem1"  116x29 ─ RdoDate        112x25 "일별 기준"
│           ├─ layoutControlItem1  Text 없음             132x29 ─ chkDetail      128x25 "Devaluation Age"
│           ├─ layoutProfit        "Profit Center"       190x29 ─ cboProfit      111x21
│           ├─ layItemType         "Item Type"           250x29 ─ clbItemType    183x21
│           ├─ emptySpaceItem3     안내 문구 MSG00378/MSG00379  1027x29
│           ├─ emptySpaceItem2     242x29
│           ├─ emptySpaceItem1     1505x10 (Text "emptySpaceItem2")
│           └─ emptySpaceItem6     90x10
└─ spdMain  Dock Fill  1525x517  87.5%
    └─ spdMain_Sheet  시트 Ending Inventory Main
```

- 레이아웃 항목의 행, 열 좌표는 props.csv 에 없음. 줄 배치 확인 필요
- layoutControlGroup2 높이 88, usrConditionPanel1 높이 74. 14px 차이의 표시 방식 확인 필요
- layMonth, layDate 는 라디오 선택에 따라 하나만 표시함(SetRadioControl:653, 654, 681, 682). 같은 자리 사용 여부 확인 필요
- 버튼 영역: FindButton 은 프레임워크 버튼이고 controls.csv 에 없음. 엑셀 버튼 사용 여부 확인 필요
- 팝업: btnItem_Id 결과가 txtItem_Id 에 들어감. 팝업 화면ID 확인 필요

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | Dock Top, HidePanel | 해당없음 | 없음 | 조회조건 패널(공용 SearchPanel) |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | Dock Fill | 해당없음 | 없음 | 조회조건 레이아웃 |
| chkDetail | UsrCheckBox | "Devaluation Age" | Checked false (InitControls:221), Visible false (designer.cs:158) | 확인 필요 | CheckedChanged > ChkDetail_CheckedChanged | 체크박스 |
| monthPicker | UsrMonthPicker | layMonth "Month" | MAX_YYYYMM 반영 여부 확인 필요 | 확인 필요 | ValueChanged > MonthPicker_ValueChanged | Wijmo InputDate (selectionMode Month) |
| cboDivision | UsrCheckedList2 | layoutDivision1 "Division" | 확인 필요 | 확인 필요 | SelectedIndexChanged > CboDivision_SelectedIndexChanged | Wijmo MultiSelect |
| clbPlant | UsrCheckedList2 | layoutPlant1 "Plant" | 확인 필요 | 확인 필요 | SelectedIndexChanged > clbPlant_SelectedIndexChanged | Wijmo MultiSelect |
| txtItem_Id | UsrMultiLineEditor | lblItemId "Material" | 빈 값 | 확인 필요 | 없음 | 여러 줄 입력 |
| btnItem_Id | UsrButton | 없음 | 해당없음 | 해당없음 | Click > BtnItem_Id_Click | 입력 보조 버튼 |
| datePicker | UsrDatePicker | layDate "Date" | 확인 필요 | 확인 필요 | ValueChanged > DatePicker_ValueChanged | Wijmo InputDate |
| RdoMonth | UsrRadio | "월마감 기준" | Checked true (designer.cs:389) | 해당없음 | CheckedChanged > rdButton_Changed | 라디오 그룹 항목 1 |
| RdoDate | UsrRadio | "일별 기준" | Checked false | 해당없음 | CheckedChanged > rdButton_Changed | 라디오 그룹 항목 2 |
| clbItemType | UsrCheckedList2 | layItemType "Item Type" | 확인 필요 | 확인 필요 | 없음 | Wijmo MultiSelect |
| cboProfit | UsrCheckedList2 | layoutProfit "Profit Center" | 확인 필요 | 확인 필요 | 없음 | Wijmo MultiSelect |
| spdMain | FpSpread | 없음 | Dock Fill | 해당없음 | CellDoubleClick > SpdMain_CellDoubleClick | Wijmo FlexGrid |
| spdMain_Sheet | SheetView | 시트명 Ending Inventory Main | AddSheet(spdMain, SpdSheet.shtMain, ..., 1, 1, 30) (CreateSpread:312) | 해당없음 | 없음 | FlexGrid 컬럼 정의 |

- emptySpaceItem3 은 안내 문구 영역임. SetRadioControl:662 에서 MSG00378, :678 에서 MSG00379 를 넣음

## 4. 그리드 명세

### 4-1. Ending Inventory Main

| 항목 | 값 |
|---|---|
| 구성 방식 | META(프레임워크) + 코드 표시 변경 |
| 메타 | SCM_MST_SHEET_COLUMNS 99행. 기본 56, 숨김 43 |
| 메타 생성 | SetSpreadInit:330 SpreadInfo.SetSheetHeaderColumn(spdInfo, 1) |
| 화면 정의 컬럼 설정 | InitSpread:324, Find_Data:489 SetSpreadColumn |
| 최종 표시 | Division 40 은 78 (판단불가 44), 나머지 13개는 77 (판단불가 44) |
| 출처 | 99행 전부 META. HARDCODED 컬럼 없음 |
| 타입, 편집 가능 여부 | Fact Pack 에 없음. 메타 CELL_CONTROL_OBJECT_TYPE_CODE, 셀 Locked 값 확인 필요. 저장 엔드포인트 없음 |

| No | 컬럼 | 헤더 | 출처 | 메타 | 코드 표시 조건 | 40 | 그 외 13개 |
|---:|---|---|---|---|---|---|---|
| 1 | DIVISION_ID | Div | META | 기본 | 없음 | 표시 | 표시 |
| 2 | ERP_DIV | ERP Div | META | 기본 | 없음 | 표시 | 표시 |
| 3 | YYYYMM | YY.MM | META | 기본 | 없음 | 표시 | 표시 |
| 4 | PLANT_ID | Plant | META | 기본 | 없음 | 표시 | 표시 |
| 5 | PLANT_NAME | Plant Site | META | 기본 | 없음 | 표시 | 표시 |
| 6 | STORAGE_LOCATION | Storage Location | META | 기본 | 없음 | 표시 | 표시 |
| 7 | STORAGE_DESC | S.Loc Description | META | 기본 | 없음 | 표시 | 표시 |
| 8 | ITEM_ID | Material | META | 기본 | 없음 | 표시 | 표시 |
| 9 | ITEM_DESCRIPTION | Description | META | 기본 | 없음 | 표시 | 표시 |
| 10 | ITEM_TYPE | Item Type | META | 기본 | 없음 | 표시 | 표시 |
| 11 | ITEM_UOM | Unit | META | 기본 | 없음 | 표시 | 표시 |
| 12 | MATERIAL_GROUP | Material Group | META | 기본 | 없음 | 표시 | 표시 |
| 13 | PROCESS_GROUP | Process Group | META | 기본 | 없음 | 표시 | 표시 |
| 14 | CELL_GROUP | CELL GROUP | META | 기본 | 없음 | 표시 | 표시 |
| 15 | PACK_GROUP | PACK GROUP | META | 기본 | 없음 | 표시 | 표시 |
| 16 | GPLM_CELL_MODEL | GPLM Cell Model | META | 기본 | 없음 | 표시 | 표시 |
| 17 | MDM_PROJECT_NICK_NAME | MDM Project Nick name | META | 기본 | 없음 | 표시 | 표시 |
| 18 | LEVEL_1_NAME | MDM class_Lv1 | META | 기본 | 없음 | 표시 | 표시 |
| 19 | LEVEL_2_NAME | MDM class_Lv2 | META | 기본 | 없음 | 표시 | 표시 |
| 20 | LEVEL_3_NAME | MDM class_Lv3 | META | 기본 | 없음 | 표시 | 표시 |
| 21 | LEVEL_4_NAME | MDM class_Lv4 | META | 기본 | 없음 | 표시 | 표시 |
| 22 | EXTRA_SPEC | Extra Spec | META | 기본 | 없음 | 표시 | 표시 |
| 23 | VALUATION_CLASS | Valuation class | META | 기본 | 없음 | 표시 | 표시 |
| 24 | PROFIT_CENTER | Profit Center | META | 기본 | 없음 | 표시 | 표시 |
| 25 | PROFIT_CENTER_CODE | Profit Center Code | META | 기본 | 없음 | 표시 | 표시 |
| 26 | PURCHASE_PO | Purchase Order Number | META | 기본 | 없음 | 표시 | 표시 |
| 27 | SUPPLIER_CODE | Supplier Code | META | 기본 | 없음 | 표시 | 표시 |
| 28 | SUPPLIER_NAME | Supplier Name | META | 기본 | 없음 | 표시 | 표시 |
| 29 | CURRENCY | Currency | META | 기본 | 없음 | 표시 | 표시 |
| 30 | EX_TO_BAMT | Exchange Rate | META | 기본 | 없음 | 표시 | 표시 |
| 31 | QUANTITY | Quantity | META | 기본 | 엑셀 내보낼 때 숨김(ExportExcelData:938) | 표시 | 표시 |
| 32 | UNIT_PRICE | Unit Price | META | 기본 | 엑셀 내보낼 때 숨김 | 표시 | 표시 |
| 33 | UNIT_PRICE_KRW | Unit Price(KRW) | META | 기본 | 엑셀 내보낼 때 숨김 | 표시 | 표시 |
| 34 | AMOUNT | Amount | META | 기본 | 엑셀 내보낼 때 숨김 | 표시 | 표시 |
| 35 | AMOUNT_KRW | Amount(KRW) | META | 기본 | 엑셀 내보낼 때 숨김 | 표시 | 표시 |
| 36 | CELL_CONVER_FACTOR | GPLM Cell Conversion factor | META | 기본 | isVisible_Sheet(SetSheetVisible:843). 엑셀 내보낼 때 숨김 | 표시 | 표시 |
| 37 | CELL_CONVER_QUANTITY | Cell Conversion Quantity | META | 기본 | isVisible_Sheet(SetSheetVisible:843). 엑셀 내보낼 때 숨김 | 표시 | 표시 |
| 38 | UNRESTRICTED_QTY | Unrestricted Qty | META | 기본 | isHeaderViewDetail true 표시, false 숨김(SetHeaderViewDetail:591, 597) | 판단불가 | 판단불가 |
| 39 | BLOCKED_STOCK | Blocked Stock | META | 기본 | isHeaderViewDetail(:592, 598) | 판단불가 | 판단불가 |
| 40 | IN_TRANSIT | In-transit | META | 기본 | isHeaderViewDetail(:593, 599) | 판단불가 | 판단불가 |
| 41 | YYYYMMDD | YY.MM.DD | META | 기본 | RdoMonth.Checked 이면 숨김, 아니면 표시(SetHeaderDaily:704, 709) | 판단불가 | 판단불가 |
| 42 | VALUATION_TYPE | Valuation Type | META | 기본 | RdoMonth.Checked 이면 표시, 아니면 숨김(SetHeaderDaily:705, 710) | 판단불가 | 판단불가 |
| 43 | CELL_TYPE_GR | Cell Type Gr | META | 기본 | div.Contains("40") 이면 표시(SetHeaderDivision:724, 728) | 표시 | 숨김 |
| 44 | M1_QUANTITY | Quantity 1M | META | 기본 | chkDetail.Checked(SetLayout:746) | 판단불가 | 판단불가 |
| 45 | M2_QUANTITY | Quantity 2M | META | 기본 | chkDetail.Checked(SetLayout:747) | 판단불가 | 판단불가 |
| 46 | M3_QUANTITY | Quantity 3M | META | 기본 | chkDetail.Checked(SetLayout:748) | 판단불가 | 판단불가 |
| 47 | M4_QUANTITY | Quantity 4M | META | 기본 | chkDetail.Checked(SetLayout:749) | 판단불가 | 판단불가 |
| 48 | M5_QUANTITY | Quantity 5M | META | 기본 | chkDetail.Checked(SetLayout:750) | 판단불가 | 판단불가 |
| 49 | M6_QUANTITY | Quantity 6M | META | 기본 | chkDetail.Checked(SetLayout:751) | 판단불가 | 판단불가 |
| 50 | M7_QUANTITY | Quantity 7M | META | 기본 | chkDetail.Checked(SetLayout:752) | 판단불가 | 판단불가 |
| 51 | M8_QUANTITY | Quantity 8M | META | 기본 | chkDetail.Checked(SetLayout:753) | 판단불가 | 판단불가 |
| 52 | M9_QUANTITY | Quantity 9M | META | 기본 | chkDetail.Checked(SetLayout:754) | 판단불가 | 판단불가 |
| 53 | M10_QUANTITY | Quantity 10M | META | 기본 | chkDetail.Checked(SetLayout:755) | 판단불가 | 판단불가 |
| 54 | M11_QUANTITY | Quantity 11M | META | 기본 | chkDetail.Checked(SetLayout:756) | 판단불가 | 판단불가 |
| 55 | M12_QUANTITY | Quantity 12M | META | 기본 | chkDetail.Checked(SetLayout:757) | 판단불가 | 판단불가 |
| 56 | M13_QUANTITY | Quantity 13M ~ | META | 기본 | chkDetail.Checked(SetLayout:758) | 판단불가 | 판단불가 |
| 57 | M1_AMOUNT | Amount 1M | META | 숨김 | chkDetail.Checked(SetLayout:759) | 판단불가 | 판단불가 |
| 58 | M2_AMOUNT | Amount 2M | META | 숨김 | chkDetail.Checked(SetLayout:760) | 판단불가 | 판단불가 |
| 59 | M3_AMOUNT | Amount 3M | META | 숨김 | chkDetail.Checked(SetLayout:761) | 판단불가 | 판단불가 |
| 60 | M4_AMOUNT | Amount 4M | META | 숨김 | chkDetail.Checked(SetLayout:762) | 판단불가 | 판단불가 |
| 61 | M5_AMOUNT | Amount 5M | META | 숨김 | chkDetail.Checked(SetLayout:763) | 판단불가 | 판단불가 |
| 62 | M6_AMOUNT | Amount 6M | META | 숨김 | chkDetail.Checked(SetLayout:764) | 판단불가 | 판단불가 |
| 63 | M7_AMOUNT | Amount 7M | META | 숨김 | chkDetail.Checked(SetLayout:765) | 판단불가 | 판단불가 |
| 64 | M8_AMOUNT | Amount 8M | META | 숨김 | chkDetail.Checked(SetLayout:766) | 판단불가 | 판단불가 |
| 65 | M9_AMOUNT | Amount 9M | META | 숨김 | chkDetail.Checked(SetLayout:767) | 판단불가 | 판단불가 |
| 66 | M10_AMOUNT | Amount 10M | META | 숨김 | chkDetail.Checked(SetLayout:768) | 판단불가 | 판단불가 |
| 67 | M11_AMOUNT | Amount 11M | META | 숨김 | chkDetail.Checked(SetLayout:769) | 판단불가 | 판단불가 |
| 68 | M12_AMOUNT | Amount 12M | META | 숨김 | chkDetail.Checked(SetLayout:770) | 판단불가 | 판단불가 |
| 69 | M13_AMOUNT | Amount 13M ~ | META | 숨김 | chkDetail.Checked(SetLayout:771) | 판단불가 | 판단불가 |
| 70 | M1_AMOUNT_KRW | Amount(KRW) 1M | META | 숨김 | chkDetail.Checked(SetLayout:772) | 판단불가 | 판단불가 |
| 71 | M2_AMOUNT_KRW | Amount(KRW) 2M | META | 숨김 | chkDetail.Checked(SetLayout:773) | 판단불가 | 판단불가 |
| 72 | M3_AMOUNT_KRW | Amount(KRW) 3M | META | 숨김 | chkDetail.Checked(SetLayout:774) | 판단불가 | 판단불가 |
| 73 | M4_AMOUNT_KRW | Amount(KRW) 4M | META | 숨김 | chkDetail.Checked(SetLayout:775) | 판단불가 | 판단불가 |
| 74 | M5_AMOUNT_KRW | Amount(KRW) 5M | META | 숨김 | chkDetail.Checked(SetLayout:776) | 판단불가 | 판단불가 |
| 75 | M6_AMOUNT_KRW | Amount(KRW) 6M | META | 숨김 | chkDetail.Checked(SetLayout:777) | 판단불가 | 판단불가 |
| 76 | M7_AMOUNT_KRW | Amount(KRW) 7M | META | 숨김 | chkDetail.Checked(SetLayout:778) | 판단불가 | 판단불가 |
| 77 | M8_AMOUNT_KRW | Amount(KRW) 8M | META | 숨김 | chkDetail.Checked(SetLayout:779) | 판단불가 | 판단불가 |
| 78 | M9_AMOUNT_KRW | Amount(KRW) 9M | META | 숨김 | chkDetail.Checked(SetLayout:780) | 판단불가 | 판단불가 |
| 79 | M10_AMOUNT_KRW | Amount(KRW) 10M | META | 숨김 | chkDetail.Checked(SetLayout:781) | 판단불가 | 판단불가 |
| 80 | M11_AMOUNT_KRW | Amount(KRW) 11M | META | 숨김 | chkDetail.Checked(SetLayout:782) | 판단불가 | 판단불가 |
| 81 | M12_AMOUNT_KRW | Amount(KRW) 12M | META | 숨김 | chkDetail.Checked(SetLayout:783) | 판단불가 | 판단불가 |
| 82 | M13_AMOUNT_KRW | Amount(KRW) 13M ~ | META | 숨김 | chkDetail.Checked(SetLayout:784) | 판단불가 | 판단불가 |
| 83 | QUANTITY_XLS | Quantity | META | 숨김 | 엑셀 내보낼 때 표시(ExportExcelData:950) | 숨김 | 숨김 |
| 84 | AMOUNT_XLS | Amount | META | 숨김 | 엑셀 내보낼 때 표시 | 숨김 | 숨김 |
| 85 | AMOUNT_KRW_XLS | Amount(KRW) | META | 숨김 | 엑셀 내보낼 때 표시 | 숨김 | 숨김 |
| 86 | UNIT_PRICE_XLS | Unit Price | META | 숨김 | 엑셀 내보낼 때 표시 | 숨김 | 숨김 |
| 87 | UNIT_PRICE_KRW_XLS | Unit Price(KRW) | META | 숨김 | 엑셀 내보낼 때 표시 | 숨김 | 숨김 |
| 88 | CELL_CONVER_FACTOR_XLS | GPLM Cell Conversion factor | META | 숨김 | isVisible_Excel(SetSheetVisible:847). 엑셀 내보낼 때 표시 | 숨김 | 숨김 |
| 89 | CELL_CONVER_QUANTITY_XLS | Cell Conversion Quantity | META | 숨김 | isVisible_Excel(SetSheetVisible:847). 엑셀 내보낼 때 표시 | 숨김 | 숨김 |
| 90 | CELL_CF | CELL CF | META | 숨김 | 엑셀 내보낼 때 표시 | 숨김 | 숨김 |
| 91 | CELL_CF_BOM | CELL CF BOM | META | 숨김 | 엑셀 내보낼 때 표시 | 숨김 | 숨김 |
| 92 | USE_CELL_CF_BOM | Use CELL CF BOM | META | 숨김 | 엑셀 내보낼 때 표시 | 숨김 | 숨김 |
| 93 | CELL_TYPE | Cell Type | META | 숨김 | 없음 | 숨김 | 숨김 |
| 94 | CP_MATERIAL_GROUP | CP Material Group | META | 숨김 | 없음 | 숨김 | 숨김 |
| 95 | CP_MODEL | CP Material | META | 숨김 | 없음 | 숨김 | 숨김 |
| 96 | CP_PROCESS_GROUP | CP Process Group | META | 숨김 | 없음 | 숨김 | 숨김 |
| 97 | FLOW_ID | 전극 MES Route | META | 숨김 | 없음 | 숨김 | 숨김 |
| 98 | ITEM_TYPE_DETAIL | ITEM Type Detail | META | 숨김 | 없음 | 숨김 | 숨김 |
| 99 | TARGET_CELL | Target Cell | META | 숨김 | 없음 | 숨김 | 숨김 |

- 그 외 13개 Division: 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC
- 헤더 스타일: designer.cs:773~776 HorizontalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced, VerticalAlignment General
- ColumnFooter 있음. 집계 컬럼 목록 확인 필요

## 5. 액션 명세

| 이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| this.Load | Form_Load | InitControls > GetMonthRange. InitControls:221 chkDetail.Checked = false | SCP.SCP0084_GET_MONTH_RANGE | SetMonthRange:509, 511 MAX_YYYYMM 읽음 |
| this.Load | Form_Load | SetRadioControl > GetSearchInfo | SCP.SCP0085_GET_SEARCH_INFO | 반영 위치 확인 필요 |
| RdoMonth.CheckedChanged | rdButton_Changed | SetRadioControl > GetSearchInfo | SCP.SCP0085_GET_SEARCH_INFO | monthPicker, datePicker 표시 전환. emptySpaceItem3 문구 변경 |
| RdoDate.CheckedChanged | rdButton_Changed | SetRadioControl > GetSearchInfo | SCP.SCP0085_GET_SEARCH_INFO | 위와 같음 |
| monthPicker.ValueChanged | MonthPicker_ValueChanged | :612 datePicker.Text = date, GetSearchInfo | SCP.SCP0085_GET_SEARCH_INFO | Date 값 동기화 |
| datePicker.ValueChanged | DatePicker_ValueChanged | :628 monthPicker.Text = month, GetSearchInfo | SCP.SCP0085_GET_SEARCH_INFO | Month 값 동기화 |
| cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged | 확인 필요 | 추출 없음 | 확인 필요 |
| clbPlant.SelectedIndexChanged | clbPlant_SelectedIndexChanged | 확인 필요 | 추출 없음 | 확인 필요 |
| btnItem_Id.Click | BtnItem_Id_Click | :555 txtItem_Id.Text = itemId | 추출 없음 | txtItem_Id 값 변경 |
| spdMain.CellDoubleClick | SpdMain_CellDoubleClick | 확인 필요 | 추출 없음 | 확인 필요 |
| chkDetail.CheckedChanged | ChkDetail_CheckedChanged | 확인 필요. SetLayout:746~784 가 chkDetail.Checked 를 읽음 | 추출 없음 | M1~M13 컬럼 39개 표시 전환 |
| FindButton | Find_Data | GetCheckedListValue 4회(:413, 414, 415, 417), SP 호출(:441), 결과 1건 이상이면 SetSpreadColumn(:489) | SCP.SCP0085_GET_ENDING_INVENTORY | Ending Inventory Main 표시 |
| FindButton | Find_Data | 위와 같음. SP 선택 조건 확인 필요 | SCP.SCP0085_GET_ENDING_INVENTORY_DAILY | Ending Inventory Main 표시 |
| 엑셀 버튼(확인 필요) | ExportExcelData | 화면 컬럼 7개 숨김, 엑셀 컬럼 10개 표시, Text 복사, Formula 비움, SetColumnFooterData | 없음 | 엑셀 파일 |

## 6. 검증, 메시지

| 구분 | 내용 |
|---|---|
| 필수값 검증 | Fact Pack 에서 추출 안 됨. 확인 필요 |
| MSG00378 | SetRadioControl:662 emptySpaceItem3.Text. 문구 원문 확인 필요 |
| MSG00379 | SetRadioControl:678 emptySpaceItem3.Text. 문구 원문 확인 필요 |
| 조회 결과 0건 | SetSpreadColumn 재호출 안 함(Find_Data:489). 안내 메시지 확인 필요 |
| 오류 메시지 | Fact Pack 에 없음. 확인 필요 |

## 7. 권한

| 항목 | 사실 |
|---|---|
| C, U, D | 저장, 삭제 엔드포인트 없음 |
| R | 조회 엔드포인트 4건 |
| TB_FX_GroupMenuAuth | 10행. 그룹별 C/R/U/D 값 미확인 |
| TB_FX_ProgramInfo | 1행 |
| 버튼 | FindButton 사용. 엑셀 버튼 사용 여부 확인 필요 |

## 8. To-Be 전환 메모

| 항목 | AS-IS | To-Be |
|---|---|---|
| 그리드 | FpSpread spdMain, 시트 Ending Inventory Main | Wijmo FlexGrid 1개. 메타 SCM_MST_SHEET_COLUMNS 99행 기준 |
| 조건별 컬럼 표시 | SetHeaderDaily, SetHeaderDivision, SetHeaderViewDetail, SetLayout | 화면 상태 값(기준 라디오, Division, chkDetail, isHeaderViewDetail)으로 컬럼 visible 계산 |
| 다중 선택 | UsrCheckedList2 4개 | Wijmo MultiSelect 4개 |
| 월, 일 선택 | UsrMonthPicker, UsrDatePicker | Wijmo InputDate 2개. 라디오 값으로 1개 표시 |
| 조회 SP | SCP0085_GET_ENDING_INVENTORY, SCP0085_GET_ENDING_INVENTORY_DAILY | Oracle PKG 프로시저 2개. 선택 조건은 Find_Data:441 확인 뒤 BE 에서 분기 |
| 임시 테이블 | #W_CELL_CF, #W_CELL_CF_BOM, #W_SI, #TMP_LAST, #TMP_SCP_MST_CELL_PROD_ASSY_MAP | GTT 또는 WITH 절 |
| MSSQL 함수 | STRING_SPLIT | Oracle 대체 구현 필요(MSSQL 키워드 잔존 금지 대상) |
| FoxQuery 미등록 | SCP.SCP0085_GET_SEARCH_INFO | Mapper ID 신규 등록 필요 |
| 엑셀 | 화면 컬럼 숨김, _XLS 컬럼 표시 뒤 내보냄 | 엑셀 내보내기 때 컬럼 목록 교체. Footer 값 포함 |

## 9. 미확정

| 번호 | 항목 | 내용 |
|---:|---|---|
| 1 | 조회조건 배치 | 레이아웃 항목 행, 열 좌표 확인 필요 |
| 2 | 메뉴 위치 | 확인 필요 |
| 3 | 핸들러 5개 | CboDivision_SelectedIndexChanged, clbPlant_SelectedIndexChanged, BtnItem_Id_Click, SpdMain_CellDoubleClick, ChkDetail_CheckedChanged 처리 확인 필요 |
| 4 | chkDetail | Visible false 에서 표시되는 조건 확인 필요 |
| 5 | SP 분기 | Find_Data:441 선택 조건 확인 필요 |
| 6 | SCP.SCP0085_GET_SEARCH_INFO | 파라미터, 반환값 확인 필요 |
| 7 | 컬럼 타입, 편집 | 메타 값 확인 필요 |
| 8 | Footer | 집계 컬럼 확인 필요 |

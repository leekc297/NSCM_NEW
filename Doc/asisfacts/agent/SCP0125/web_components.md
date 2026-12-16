# SCP0125 화면 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 (LayoutControlItem.Text) | 크기 | TO-BE 후보 | 비고 |
|---|---|---|---|---|---|
| cboVersion | UsrComboBox | MKT FCST Ver. | 158x20 (항목 250x38) | Wijmo ComboBox | 값 목록 출처 확인 필요 |
| cboPlanDate | UsrComboBox | Plan Date | 139x20 (항목 200x38) | Wijmo ComboBox | SelectedIndexChanged 핸들러 있음 |
| cboDivision | UsrCombo | 미기재 (항목 컨트롤명 Division) | 152x20 (항목 200x38) | Wijmo MultiSelect 후보 | GetCheckedListValue 로 CODE 읽음. 다중 선택 여부 확인 필요 |
| txtNickName | UsrTextBox | Nick Name | 186x22 (항목 250x38) | 텍스트 입력 | |
| txtItem | UsrTextBox | Model | 186x22 (항목 250x38) | 텍스트 입력 | |
| dpPlanDate_Days | UsrDatePicker | Plan Date | 89x20 (항목 150x38) | Wijmo InputDate | 기본값 오늘 (RefreshPlanDate:268, SpdMain_ActiveSheetChanged:2039) |
| spdMain | FpSpread | 없음 | 1093x529, Dock Fill | Wijmo FlexGrid + 시트 탭 5개 | 시트 5개를 탭으로 전환함 |
| spdMain_Sheet1 | SheetView | 없음 | | 없음 | Designer 기본 시트. 코드가 AddSheet 로 5개 생성함 |
| usrConditionPanel1 | UsrConditionPanel | 없음 | 1093x45, Dock Top | 조회조건 영역 | UsrPanelType HidePanel |
| usrLayoutControl2 | UsrLayoutControl | Text "usrLayoutControl2" | 1093x45, Dock Fill | 조회조건 레이아웃 | parent usrConditionPanel1 |
| usrLayoutControl1 | UsrLayoutControl | 없음 | 657x184, Dock Fill | 확인 필요 | parent 값 없음 |
| emptySpaceItem1, emptySpaceItem2 | EmptySpaceItem | 없음 | 10x38, 1310x10 | 여백 | |
| imageList1 | ImageList | 없음 | | 확인 필요 | 사용처 미추출 |

"Plan Date" 라벨은 cboPlanDate, dpPlanDate_Days 2개 컨트롤에 붙음. 시트별 표시 전환 여부 확인 필요.

## 2. 화면 배치

- props.csv 에 SplitContainer Orientation, SplitterDistance 행 0건. 분할 컨트롤 없음.
- 상단: usrConditionPanel1 Dock Top, 높이 45.
- 하단: spdMain Dock Fill, 높이 529.
- 상하 비율 45 : 529 (7.8% : 92.2%, Designer 크기 기준). 좌우 분할 없음.
- 조회조건 레이아웃 그룹 layoutControlGroup2 크기 1330x68, 패널 높이 45 와 다름. 컨트롤 배치 순서(Location)는 props.csv 에 없어 확인 필요.

## 3. 시트별 Grid 컬럼

규칙: 메타 SCM_MST_SHEET_COLUMNS 행은 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 전부 '기본' 표시임. 코드 분기는 SetVisibleSheetColumns:447~473 이 바꿈. 라벨의 * 는 메타 원문임.

### 3-1. `MKT FCST` (메타 22, 코드 반영 21)

| 컬럼 | 라벨 | 출처 | division별 표시 |
|---|---|---|---|
| CELL_PROD_SITE_ID | Cell Prod site | META | 전체 |
| CHG_QTY | Changed Qty* | META | 전체 |
| CHG_RSN | Reason* | META | 전체 |
| CHG_TYPE | Change Type | META | 전체 |
| CUTOFF_YYYYMMDD | CUTOFF_YYYYMMDD | META | 전체 |
| DIVISION_ID | Division* | META | 전체 |
| DUE_DATE | Due Date* | META | 전체 |
| FCST_TYPE | FCST Type | META | 전체 |
| FCST_TYPE_NAME | FCST Type* | META | 전체 |
| INCOTERMS | Incoterms* | META | 전체 |
| ITEM_ID | Item* | META | 전체 |
| LAST_UPDATE_DATE | Last Update Date | META | 전체 |
| LAST_UPDATED_BY | Last Updated By | META | 전체 |
| NICK_NAME | Nick Name | META | 전체 |
| PLANT_SITE_ID | Plant site | META | 전체 |
| PRE_CHG_QTY | PRE_CHG_QTY | META | 전체 |
| PRE_CHG_RSN | PRE_CHG_RSN | META | 전체 |
| PROJECT_CODE | Project Code | META + 코드 | 40 숨김 (447), 그 외 폭 100 표시 (452) |
| PROJECT_CODE_40 | Project Code | META + 코드 | 40 폭 100 표시 (448), 그 외 숨김 (453) |
| QTY | Origin Qty | META | 전체 |
| SCM_SITE_ID | Sales site* | META | 전체 |
| VERSION_NO | Version* | META | 전체 |

### 3-2. `STOCK` (메타 22, 코드 반영 81_UC 22, 그 외 20)

코드 시트명은 Stock, 메타 시트명은 STOCK 임.

| 컬럼 | 라벨 | 출처 | division별 표시 |
|---|---|---|---|
| BEFORE_DEGAS | Before Degas* | META + 코드 | 81_UC 폭 80 표시 (462), 그 외 숨김 (468) |
| CHG_QTY | Changed Qty* | META | 전체 |
| CHG_RSN | Reason* | META | 전체 |
| CHG_TYPE | Change Type | META | 전체 |
| CUTOFF_YYYYMMDD | CUTOFF_YYYYMMDD | META | 전체 |
| DIVISION_ID | Division* | META | 전체 |
| FROM_SITE_ID | From site | META | 전체 |
| INCOTERMS | Incoterms | META | 전체 |
| INV_DATE | Date* | META | 전체 |
| ITEM_ID | Item* | META | 전체 |
| LAST_UPDATE_DATE | Last Update Date | META | 전체 |
| LAST_UPDATED_BY | Last Updated By | META | 전체 |
| LINE_ID | Line* | META + 코드 | 81_UC 폭 100 표시 (461), 그 외 숨김 (467). 콤보 값 drLine CODE, NAME (InitSpread:363~364) |
| NICK_NAME | Nick Name | META | 전체 |
| PRE_CHG_QTY | PRE_CHG_QTY | META | 전체 |
| PRE_CHG_RSN | PRE_CHG_RSN | META | 전체 |
| PROJECT_CODE | Project Code | META | 전체 |
| QTY | Origin Qty | META | 전체 |
| SCM_SITE_ID | SCM site* | META | 전체 |
| SRCE_DIVS_CD | SRCE_DIVS_CD | META | 전체 |
| STOCK_TYPE | Stock Type | META | 전체 |
| STOCK_TYPE_NAME | Stock Type* | META | 전체 |

### 3-3. `Stock(Elec. Plant)` (메타 21, 코드 반영 21)

SetVisibleSheetColumns:467~468 이 LINE_ID, BEFORE_DEGAS 숨김을 호출하지만 이 시트 메타에 두 컬럼 없음.

| 컬럼 | 라벨 | 출처 |
|---|---|---|
| CHG_QTY | Changed Qty* | META |
| CHG_RSN | Reason* | META |
| CHG_TYPE | Change Type | META |
| CUTOFF_YYYYMMDD | CUTOFF_YYYYMMDD | META |
| DIVISION_ID | Division* | META |
| FROM_SITE_ID | From site | META |
| INCOTERMS | Incoterms | META |
| INV_DATE | Date* | META |
| ITEM_ID | Item* | META |
| LAST_UPDATE_DATE | Last Update Date | META |
| LAST_UPDATED_BY | Last Updated By | META |
| LOCATION_CODE | Location* | META |
| NICK_NAME | Nick Name | META |
| PRE_CHG_QTY | PRE_CHG_QTY | META |
| PRE_CHG_RSN | PRE_CHG_RSN | META |
| PROJECT_CODE | Project Code | META |
| QTY | Origin Qty | META |
| SCM_SITE_ID | SCM site* | META |
| SRCE_DIVS_CD | SRCE_DIVS_CD | META |
| STOCK_TYPE | Stock Type | META |
| STOCK_TYPE_NAME | Stock Type* | META |

### 3-4. `Elec. Demand` (메타 18, 코드 반영 18)

| 컬럼 | 라벨 | 출처 | 비고 |
|---|---|---|---|
| CHG_QTY | Changed Qty* | META | |
| CHG_RSN | Reason* | META | |
| CHG_TYPE | Change Type | META | |
| DIVISION_ID | Division* | META | |
| ITEM_ID | Item* | META | |
| LAST_UPDATE_DATE | Last Update Date | META | |
| LAST_UPDATED_BY | Last Updated By | META | |
| LINE_ID | Line* | META + 코드 | 폭 100 표시 (473) |
| NICK_NAME | Nick Name | META | |
| OPERATION_ID | Operation ID* | META | GetOperationByLine:2393 OPERATION_ID 읽음 (연결 시트 확인 필요) |
| PLAN_START_YYYYMMDD | PLAN_START_YYYYMMDD | META | |
| PLAN_TYPE | Plan Type* | META | |
| PLANT_SITE_ID | Plant Site* | META | |
| PRE_CHG_QTY | PRE_CHG_QTY | META | |
| PRE_CHG_RSN | PRE_CHG_RSN | META | |
| QTY | Origin Qty | META | |
| SEQ | SEQ* | META | |
| YYYYMMDD | Date* | META | |

### 3-5. `Stock(2nd OCV)` (메타 19, 코드 반영 19)

| 컬럼 | 라벨 | 출처 |
|---|---|---|
| CHG_QTY | Changed Qty* | META |
| CHG_RSN | Reason* | META |
| CHG_TYPE | Change Type | META |
| CUTOFF_YYYYMMDD | CUTOFF_YYYYMMDD | META |
| DIVISION_ID | Division* | META |
| ITEM_ID | Item* | META |
| LAST_UPDATE_DATE | Last Update Date | META |
| LAST_UPDATED_BY | Last Updated By | META |
| NICK_NAME | Nick Name | META |
| OPERATION_ID | Operation ID* | META |
| OPERATION_NAME | Operation | META |
| PLANT_ID | Plant* | META |
| PRE_CHG_QTY | PRE_CHG_QTY | META |
| PRE_CHG_RSN | PRE_CHG_RSN | META |
| QTY | Origin Qty | META |
| SECOND_OCV_DATE | 2nd OCV Date | META |
| SECOND_OCV_TIME | 2nd OCV Time | META |
| STOCK_TYPE | Stock Type | META |
| STOCK_TYPE_NAME | Stock Type* | META |

### 3-6. 공통 헤더 스타일 (Designer.cs:428~431)

HorizontalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced", VerticalAlignment General.

## 4. 시트 연결 규칙

| 코드 시트명 (AddSheet 줄) | 메타 시트명 | 연결 규칙 | 컬럼 생성 호출 | 조회 분기 줄 |
|---|---|---|---|---:|
| MKT FCST (312) | MKT FCST | META+코드연결 | SetSheetHeaderColumn InitSpread:355 | 561 |
| Stock (313) | STOCK | META+코드연결 | SetSheetHeaderColumn InitSpread:375 | 572 |
| Stock(Elec. Plant) (314) | Stock(Elec. Plant) | META+코드연결 | SetSheetHeaderColumn InitSpread:383 | 588 |
| Elec. Demand (315) | Elec. Demand | META+코드연결 | SetSheetHeaderColumn InitSpread:390 | 603 |
| Stock(2nd OCV) (316) | Stock(2nd OCV) | META+코드연결 | SetSheetHeaderColumn InitSpread:399 | 612 |

- 시트 간 마스터, 디테일 연결 없음. 시트마다 조회 SP, 저장 SP 가 따로 있음.
- 시작 시트 MKT FCST (InitSpread:410).
- 콤보 컬럼 이름 → 코드 변환: FCST_TYPE_NAME → dtFcstType CODE, STOCK_TYPE_NAME → dtStockType CODE (SpdMain_ComboSelChange, SpdMain_ClipboardPasted). FCST_TYPE, STOCK_TYPE 컬럼에 넣는 대상 확인 필요.

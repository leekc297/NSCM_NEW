# SCP0084 Long Term Stock 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0084 |
| 화면명 | Long Term Stock |
| 폼 Text | "SCP0084_LongTermStock" (designer.cs:396) |
| 메뉴 위치 | 확인 필요. TB_FX_MenuItemInfo 1행 값 미확인 |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.csproj |
| 시트 | Long Term Stock 1개 |
| 그리드 구성 | META(프레임워크) + 코드 표시/라벨 변경. 코드 변경은 Excel 내보내기에만 적용됨 |

## 2. 화면 레이아웃

- props.csv 에 SplitContainer 없음. 분할은 Dock Top / Dock Fill 2단임
- 폼 전체 높이 591 은 usrConditionPanel1 64 + spdMain 527 합산값임. 폼 Size 속성은 미추출
- 조건 행 항목 좌우 순서는 designer.cs 선언 순서 기준임. Location 속성 미추출로 실제 배치 순서 확인 필요
- 버튼(FindButton, SaveButton, ExcelButton, EditButton)은 프레임워크 툴바 버튼임. 위치 확인 필요
- 팝업 없음

```
this (SCP0084_LongTermStock, 1525 x 591)
├─ [상 10.8%] usrConditionPanel1   Dock Top   1525 x 64   UsrPanelType HidePanel
│   └─ usrLayoutControl2           Dock Fill  1525 x 64   Text "usrLayoutControl2"
│       └─ layoutControlGroup2                1525 x 64
│           ├─ 조건 행 1505 x 25
│           │   ├─ layoutDivision1     250 (16.6%)  "Division"       → cboDivision      202 x 21
│           │   ├─ layoutPlant1        250 (16.6%)  "Plant"          → clbPlant         214 x 21
│           │   ├─ layoutControlItem1  173 (11.5%)  "Month"          → monthPicker      131 x 21
│           │   └─ layoutLongTermType  832 (55.3%)  "Long Term Type" → cboLongTermType  149 x 21
│           ├─ emptySpaceItem1    1505 x 19
│           └─ emptySpaceItem6      90 x 10  (위치 확인 필요)
└─ [하 89.2%] spdMain              Dock Fill  1525 x 527
    └─ spdMain_Sheet : Long Term Stock (헤더 1행, 고정 1, 30)
```

- 조건 행 폭 합계 250 + 250 + 173 + 832 = 1505 로 emptySpaceItem1 폭 1505 와 같음
- controls.csv 에서 layoutControlGroup2, layout 항목, emptySpaceItem 의 parent 는 빈값임. 위 트리는 props.csv Control 속성(234, 249, 264, 374)과 크기 일치 기준임

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | HidePanel | 해당없음 | 없음 | 조회조건 패널 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 없음 | 해당없음 | 없음 | 조회조건 배치 영역 |
| layoutControlGroup2 | LayoutControlGroup | 없음 | 없음 | 해당없음 | 없음 | 컴포넌트 없음 |
| cboDivision | UsrCheckedList2 | "Division" (layoutDivision1) | InitControls CODE, NAME 목록. 초기 선택 확인 필요 | 확인 필요 | SelectedIndexChanged → CboDivision_SelectedIndexChanged | MultiSelect |
| clbPlant | UsrCheckedList2 | "Plant" (layoutPlant1) | InitControls CODE, NAME 목록. 초기 선택 확인 필요 | 확인 필요 | 없음 | MultiSelect |
| monthPicker | UsrMonthPicker | "Month" (layoutControlItem1) | SCP0084_GET_MONTH_RANGE MAX_YYYYMM 읽음. 적용 확인 필요 | 확인 필요 | 없음 | InputDate(selectionMode Month) |
| cboLongTermType | UsrCheckedList2 | "Long Term Type" (layoutLongTermType) | InitControls CODE, NAME 목록. 초기 선택 확인 필요 | 확인 필요 | 없음 | MultiSelect |
| layoutDivision1 | LayoutControlItem | "Division" | 없음 | 해당없음 | 없음 | 라벨 |
| layoutPlant1 | LayoutControlItem | "Plant" | 없음 | 해당없음 | 없음 | 라벨 |
| layoutControlItem1 | LayoutControlItem | "Month" | 없음 | 해당없음 | 없음 | 라벨 |
| layoutLongTermType | LayoutControlItem | "Long Term Type" | 없음 | 해당없음 | 없음 | 라벨 |
| emptySpaceItem1 | EmptySpaceItem | 없음 | 없음 | 해당없음 | 없음 | 컴포넌트 없음 |
| emptySpaceItem6 | EmptySpaceItem | 없음 | 없음 | 해당없음 | 없음 | 컴포넌트 없음 |
| spdMain | FpSpread | 없음 | 없음 | 해당없음 | 없음 | Wijmo FlexGrid |
| spdMain_Sheet | SheetView | 시트명 Long Term Stock | 메타 컬럼 59행 | 해당없음 | 없음 | FlexGrid 컬럼 정의 |
| this | Form | "SCP0084_LongTermStock" | 없음 | 해당없음 | Load → Form_Load | 화면 컴포넌트 |

- 콤보 3개 목록 원천 SP 미추출. InitControls:155~164 가 CODE, NAME 3쌍을 읽음

## 4. 그리드 명세

### 시트: Long Term Stock

- 생성: CreateSpread:186 AddSheet(SpdSheet.shtMain, 헤더 1행, 고정 1, 30) → InitSpread:200 ChangeActiveSheet → SetSpreadInit:205 SetSheetHeaderColumn(spdInfo, 1)
- 메타 원천: SCM_MST_SHEET_COLUMNS 59행. 표시 46개, 숨김 13개
- 컬럼 순서: SCM_MST_SHEET_COLUMNS 정렬 기준 미추출. 아래 표는 컬럼명 알파벳 순서임
- 타입: CELL_CONTROL_OBJECT_TYPE_CODE 값 미추출. 타입 열 전부 확인 필요
- 편집: MEMO 는 저장 파라미터임. 셀 Locked 설정은 미추출로 확인 필요
- 컬럼 헤더 스타일: HorizontalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced", VerticalAlignment General (designer.cs:297~300)

| No | 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 | Excel 내보내기 |
|---:|---|---|---|---|---|---|---|
| 1 | AMOUNT | Amount | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 숨김(614) |
| 2 | CURRENCY | Currency | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 3 | DEVALUATION_AGE | Devaluation Age | 확인 필요 | META | 14개 division 기본 | 확인 필요. 저장 키 | 유지 |
| 4 | DIVISION_ID | DIV | 확인 필요 | META | 14개 division 기본 | 확인 필요. 저장 키 | 유지 |
| 5 | EX_TO_BAMT | Exchange Rate | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 6 | EXHT_TP_CD | 소진방안 유형 | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 7 | EXHT_TP_CTN | 소진방안 상 | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 8 | GPLM_CELL_CONVERSION_FACTOR | GPLM Cell Conversion factor | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 9 | GPLM_CELL_MODEL | GPLM Cell Model | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 10 | ITEM_ID | Material | 확인 필요 | META | 14개 division 기본 | 확인 필요. 저장 키 | 유지 |
| 11 | ITEM_NAME | Description | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 12 | ITEM_TYPE | Item Type | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 13 | ITEM_UOM | Unit | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 14 | LEVEL_1_NAME | MDM class_Lv1 | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 15 | LEVEL_2_NAME | MDM class_Lv2 | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 16 | LEVEL_3_NAME | MDM class_Lv3 | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 17 | LEVEL_4_NAME | MDM class_Lv4 | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 18 | LONG_TERM_STOCK_AMOUNT | Amount(KRW) | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 숨김(614) |
| 19 | LONG_TERM_STOCK_QTY | Quantity | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 숨김(614) |
| 20 | LONG_TERM_TYPE | Long term Type | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 21 | MDM_NICK_NAME | MDM Project Nick name | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 22 | MEMO | Memo | 확인 필요 | META | 14개 division 기본 | 저장 대상(SaveData_Memo:417) | 유지 |
| 23 | OCCR_RSN_CD | 발생사유 유형 | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 24 | OCCR_RSN_CTN | 발생사유 상세 | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 25 | PIC | PIC | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 26 | PLANT_DESCRIPTION | Plant Site | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 27 | PLANT_ID | Plant | 확인 필요 | META | 14개 division 기본 | 확인 필요. 저장 키 | 유지 |
| 28 | PROCESS_DETAIL | Material Group | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 29 | PROCESS_GROUP | Process Group | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 30 | QTY_1 | QTY_1 | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 31 | QTY_2 | QTY_2 | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 32 | QTY_3 | QTY_3 | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 33 | QTY_4 | QTY_4 | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 34 | QTY_5 | QTY_5 | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 35 | QTY_6 | QTY_6 | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 36 | QTY_7 | QTY_7 | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 37 | QTY_8 | QTY_8 | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 38 | QTY_9 | QTY_9 | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 39 | QTY_10 | QTY_10 | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 40 | QTY_11 | QTY_11 | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 41 | QTY_12 | QTY_12 | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 42 | SCP_EXTRA_SPEC | Extra Spec | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 43 | UNIT_PRICE | Unit Price | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 숨김(614) |
| 44 | UNIT_PRICE_KRW | Unit Price(KRW) | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 숨김(614) |
| 45 | VALUATION_CLASS | Valuation class | 확인 필요 | META | 14개 division 기본 | 확인 필요 | 유지 |
| 46 | YYYYMM | YY.MM | 확인 필요 | META | 14개 division 기본 | 확인 필요. 저장 키 | 유지 |
| 47 | AMOUNT_KRW | AMOUNT KRW | 확인 필요 | META | 14개 division 숨김 | 해당없음 | 숨김 |
| 48 | AMOUNT_XLS | Amount | 확인 필요 | META | 14개 division 숨김 | 해당없음 | 표시(622) |
| 49 | CHARG | CHARG | 확인 필요 | META | 14개 division 숨김 | 해당없음. 저장 키(SaveData_Memo:415) | 숨김 |
| 50 | ENDING_STOCK_CONVERSION_QTY | Q'ty(Cell) | 확인 필요 | META | 14개 division 숨김 | 해당없음 | 숨김 |
| 51 | ENDING_STOCK_QTY | Q'ty(All) | 확인 필요 | META | 14개 division 숨김 | 해당없음 | 숨김 |
| 52 | EXTH_TP_CTN | EXTH_TP_CTN | 확인 필요 | META | 14개 division 숨김 | 해당없음 | 숨김 |
| 53 | LONG_TERM_STOCK_AMOUNT_XLS | Amount(KRW) | 확인 필요 | META | 14개 division 숨김 | 해당없음 | 표시(622) |
| 54 | LONG_TERM_STOCK_QTY_XLS | Quantity | 확인 필요 | META | 14개 division 숨김 | 해당없음 | 표시(622) |
| 55 | NO_USAGE_IN_3M | No usage in 3M | 확인 필요 | META | 14개 division 숨김 | 해당없음 | 숨김 |
| 56 | OCCR_RSN_CD_ATTRIBUTE1 | Test OCC_RSN_CD | 확인 필요 | META | 14개 division 숨김 | 해당없음 | 숨김 |
| 57 | UNIT_PRICE_KRW_XLS | Unit Price(KRW) | 확인 필요 | META | 14개 division 숨김 | 해당없음 | 표시(622) |
| 58 | UNIT_PRICE_XLS | Unit Price | 확인 필요 | META | 14개 division 숨김 | 해당없음 | 표시(622) |
| 59 | YYYYMM_VAL | YYYYMM_VAL | 확인 필요 | META | 14개 division 숨김 | 해당없음 | 숨김 |

- CELL_CONVER_QUANTITY, CELL_CONVER_QUANTITY_XLS 는 ExportExcelData switch 에 있으나 메타 59행에 없음
- Footer 합계 행 있음(SetColumnFooterData:801). 합계 대상 컬럼 확인 필요

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| this.Load | Form_Load | InitControls 콤보 3개 구성, GetMonthRange 호출, 시트 생성 | `SCP.SCP0084_GET_MONTH_RANGE` | SetMonthRange 가 MIN_YYYYMM, MAX_YYYYMM 읽음 |
| cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged | 본문 확인 필요 | 확인 필요 | 확인 필요 |
| FindButton | Find_Data | GetCheckedListValue 3회로 조건 값 생성 | `SCP.SCP0084_GET_LONG_TERM_STOCK` | spdMain Long Term Stock 시트 표시 |
| SaveButton | SaveData_Memo | 행별 파라미터 10개 구성 | `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveLongTermStockMemo] | 아래 행 SP 실행 |
| SaveButton | SaveData_Memo | SCP0084_SAVE_LONG_TERM_STOCK_MEMO_ROW_DATASET 실행 | `SCP\Report\SCP0084_LongTermStock#SaveLongTermStockMemo` | result_code 판정. 실패 시 err_code, err_message 읽음 |
| SaveButton | SaveData_Memo > SCM_SYS_LOG_BATCH | 로그 기록 | `SCP.PR_SCM_SYS_LOG_BATCH` | SCM_SYS_LOG_BATCH 1건 INSERT |
| SaveButton | SaveData_Memo > Find_Data | 저장 뒤 재조회 | `SCP.SCP0084_GET_LONG_TERM_STOCK` | spdMain 재표시 |
| ExcelButton | ExportExcelData > SCM_SYS_LOG_BATCH | 컬럼 6개 숨김, _XLS 6개 표시, Formula 비움, 헤더 DefaultStyle 교체, Footer 값 복사 | `SCP.PR_SCM_SYS_LOG_BATCH` | Excel 파일 생성, 로그 기록 |
| EditButton | EditButton | GetSheetInfo 호출 | 없음 | 확인 필요 |

## 6. 검증·메시지

| 항목 | 내용 |
|---|---|
| 조회 조건 필수 검증 | 코드 미추출. 확인 필요 |
| 저장 결과 | result.Rows[0] result_code 판정(SaveData_Memo:455) |
| 저장 오류 | err_code(:463), err_message(:465) 읽음. 메시지 표시 방식, 메시지 원문 확인 필요 |
| 기준월 범위 | MIN_YYYYMM, MAX_YYYYMM 범위 밖 입력 차단 여부 확인 필요 |

## 7. 권한(C/R/U/D)

| 권한 | 사실 |
|---|---|
| C | 신규 행 추가 호출 없음 |
| R | FindButton, ExcelButton |
| U | SaveButton, MEMO 1개 컬럼 |
| D | 삭제 호출 없음 |
| 메타 | TB_FX_GroupMenuAuth 8행, TB_FX_ProgramInfo 1행. 그룹별 값 미확인 |

## 8. To-Be 전환 메모

| 항목 | AS-IS | To-Be |
|---|---|---|
| 그리드 | FpSpread spdMain, SheetView spdMain_Sheet | Wijmo FlexGrid. 컬럼은 SCM_MST_SHEET_COLUMNS 메타 59행 기준 |
| 조건 패널 | usrConditionPanel1 HidePanel | 접기 가능한 조회조건 패널 |
| 다중 선택 | UsrCheckedList2 3개, GetCheckedListValue(CODE) | MultiSelect 3개. 선택 CODE 를 조회 파라미터로 전달 |
| 기준월 | UsrMonthPicker | InputDate(selectionMode Month). 범위 API 결과로 최소, 최대 지정 여부 확인 필요 |
| 조회 SP | SCP0084_GET_LONG_TERM_STOCK 의 STRING_SPLIT | Oracle 19c 대체 필요. 방식 미확정 |
| 저장 | GeneralRunProcedureCustomTable 행 DataSet 방식 | BE 저장 API. 키 6개 + MEMO + USER_ID, PROGRAM_ID, DEBUG_MODE |
| Excel | 화면 컬럼 6개 → _XLS 컬럼 6개 교체, Formula 제거, Footer 복사 | FE 내보내기에서 같은 교체 적용. 로그 API 호출 유지 |
| Footer | ColumnFooter | FlexGrid columnFooters. 합계 컬럼 확인 필요 |
| 헤더 셀 메모 표시 | NoteIndicatorColor Red | 셀 메모 사용 여부 확인 필요 |

## 9. 미확정

| 항목 | 상태 |
|---|---|
| CboDivision_SelectedIndexChanged 처리 | 확인 필요 |
| 조건 행 좌우 배치 순서, emptySpaceItem6 위치 | 확인 필요 |
| 콤보 3개 데이터 원천 | 확인 필요 |
| 컬럼 순서, 타입, 편집 설정 | 확인 필요 |
| MEMO 외 편집 컬럼(OCCR_RSN_CD, EXHT_TP_CD) | 확인 필요. 저장 파라미터에는 MEMO 만 있음 |
| EditButton 처리 결과 | 확인 필요 |
| CELL_CONVER_QUANTITY 컬럼 | 메타 59행에 없음 |
| UPDATE A 실제 테이블 | 확인 필요 |
| 메뉴 위치, 권한 그룹 8행 | 미확인 |

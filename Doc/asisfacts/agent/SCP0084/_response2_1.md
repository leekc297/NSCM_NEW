=== FILE: business_analysis.md ===
# SCP0084 Long Term Stock 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0084 |
| 화면명 | Long Term Stock(장기재고) |
| 클래스 | SCP0084_LongTermStock |
| 도메인 | SCP Report |
| 목적 | SCP_ANL_LONG_TERM_STOCK 장기재고 데이터를 조회하고 행별 MEMO 를 저장함 |
| 조회 범위 | 기준월(monthPicker), Division, Plant, Long Term Type 조건으로 조회함. 조건별 SP 파라미터 매핑은 확인 필요 |
| 저장 범위 | MEMO 1개 컬럼만 저장함. 신규 행 추가, 삭제 호출 없음 |
| 부가 기능 | Excel 내보내기, 시스템 로그 기록(SCM_SYS_LOG_BATCH) |
| 제외 | 주석 처리된 호출 0건 |

## 2. 사용자 시나리오

| 순서 | 행위 | 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 진입 | Form_Load > InitControls 가 콤보 3개 CODE, NAME 을 읽음(InitControls:155~164). GetMonthRange 가 `SCP.SCP0084_GET_MONTH_RANGE` 호출함 | 기준월 범위 MIN_YYYYMM, MAX_YYYYMM 수신함. monthPicker 적용 방식은 확인 필요 |
| 2 | Division 선택 변경 | CboDivision_SelectedIndexChanged 실행함 | 처리 내용 확인 필요 |
| 3 | 조회 버튼 | Find_Data 가 GetCheckedListValue 3회로 조건 값 생성(Find_Data:294~296) 후 `SCP.SCP0084_GET_LONG_TERM_STOCK` 호출함 | Long Term Stock 시트에 결과 표시함 |
| 4 | MEMO 입력 후 저장 버튼 | SaveData_Memo 가 행별 파라미터 10개 구성(SaveData_Memo:411~420) 후 `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveLongTermStockMemo] 호출함. 실행 SP 는 `SCP\Report\SCP0084_LongTermStock#SaveLongTermStockMemo` 정의의 SCP0084_SAVE_LONG_TERM_STOCK_MEMO_ROW_DATASET 임 | result_code 판정함. 실패 시 err_code, err_message 읽음 |
| 5 | 저장 완료 | SCM_SYS_LOG_BATCH(:514) 가 `SCP.PR_SCM_SYS_LOG_BATCH` 호출함. Find_Data 가 `SCP.SCP0084_GET_LONG_TERM_STOCK` 재호출함 | 로그 1건 기록, 목록 재조회함 |
| 6 | Excel 버튼 | ExportExcelData 가 컬럼 6개 숨기고 _XLS 컬럼 6개 표시, Formula 비움, 헤더 스타일 교체, Footer 값 복사함. SCM_SYS_LOG_BATCH(:514) 가 `SCP.PR_SCM_SYS_LOG_BATCH` 호출함 | Excel 파일 생성, 로그 기록함 |
| 7 | Edit 버튼 | EditButton(:232) 이 GetSheetInfo 만 호출함 | 엔드포인트 호출 없음 |

## 3. 업무 흐름도

```
[화면 진입]
  Form_Load → InitControls → 콤보 3개 목록 구성 → GetMonthRange
  → SCP.SCP0084_GET_MONTH_RANGE → SetMonthRange(MIN_YYYYMM, MAX_YYYYMM)
  → CreateSpread(AddSheet Long Term Stock) → InitSpread → SetSpreadInit(SetSheetHeaderColumn)

[조건 변경]
  cboDivision 변경 → CboDivision_SelectedIndexChanged → 처리 확인 필요

[조회]
  FindButton → Find_Data → GetCheckedListValue 3회 → SCP.SCP0084_GET_LONG_TERM_STOCK → spdMain 표시

[저장]
  SaveButton → SaveData_Memo → 행별 파라미터 10개
  → biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveLongTermStockMemo]
  → SCP\Report\SCP0084_LongTermStock#SaveLongTermStockMemo (SCP0084_SAVE_LONG_TERM_STOCK_MEMO_ROW_DATASET)
  → result_code 판정 → 실패: err_code, err_message
  → SCM_SYS_LOG_BATCH → SCP.PR_SCM_SYS_LOG_BATCH
  → Find_Data → SCP.SCP0084_GET_LONG_TERM_STOCK

[Excel]
  ExcelButton → ExportExcelData → 컬럼 교체, Formula 제거, Footer 복사
  → SCM_SYS_LOG_BATCH → SCP.PR_SCM_SYS_LOG_BATCH
```

- 저장 호출 경로: DataNoSql.ExcuteProcedure > DataService.CommonRunProcedure > DataService.CommonRunProcedure2 > DataService._innerRunProcedureCustomTable
- 저장 성공 뒤 로그 호출과 재조회 순서는 flow.csv 경로 기준임. 실행 순서 실측은 확인 필요

## 4. 업무 규칙

| 번호 | 구분 | 규칙 | 근거 |
|---|---|---|---|
| R01 | 기준월 범위 | SCP0084_GET_MONTH_RANGE 가 SCP_ANL_LONG_TERM_STOCK 에서 MIN_YYYYMM, MAX_YYYYMM 반환함 | SetMonthRange:365~367 |
| R02 | 기준월 초기값 | MAX_YYYYMM 을 2회 읽음(365, 367). 초기값 지정 여부 확인 필요 | SetMonthRange:365, 367 |
| R03 | 조회 조건 값 | 다중 선택 값은 CString.GetCheckedListValue 가 CODE 로 만듦. 3회 호출함. 호출 대상 컨트롤 3개 매핑 확인 필요 | Find_Data:294~296 |
| R04 | 조건 변경 | SetChangedControl:175 가 GetCheckedListValue 호출함. CboDivision_SelectedIndexChanged 연결 여부 확인 필요 | SetChangedControl:175 |
| R05 | 조회 SP 분기 | SCP0084_GET_LONG_TERM_STOCK 내부 분기 조건 미추출. 확인 필요 | endpoints.csv |
| R06 | 다중 값 분리 | SCP0084_GET_LONG_TERM_STOCK 이 STRING_SPLIT 참조함 | endpoints.csv REF:STRING_SPLIT |
| R07 | 저장 키 | YYYYMM, PLANT_ID, DIVISION_ID, ITEM_ID, CHARG, DEVALUATION_AGE | SaveData_Memo:411~416 |
| R08 | 저장 값 | MEMO | SaveData_Memo:417 |
| R09 | 저장 공통 값 | USER_ID, PROGRAM_ID, DEBUG_MODE | SaveData_Memo:418~420 |
| R10 | 숨김 키 저장 | CHARG 는 그리드 숨김 컬럼이나 저장 파라미터로 보냄 | grid_effective.csv, SaveData_Memo:415 |
| R11 | 저장 결과 판정 | result.Rows[0] result_code 판정함. 실패 시 err_code, err_message 읽음. 성공 코드 값 확인 필요 | SaveData_Memo:455~465 |
| R12 | 저장 대상 행 | 변경 행만 보내는지 전체 행을 보내는지 확인 필요 | SaveData_Memo |
| R13 | 저장 뒤 처리 | `SCP.PR_SCM_SYS_LOG_BATCH` 로그 기록, `SCP.SCP0084_GET_LONG_TERM_STOCK` 재조회함 | flow.csv |
| R14 | 버킷 | QTY_1 ~ QTY_12 12개 컬럼 표시함. 버킷 단위와 기준일 확인 필요 | grid_effective.csv |
| R15 | Devaluation Age | DEVALUATION_AGE 를 표시하고 저장 키로 씀. 산출 규칙 확인 필요 | grid_effective.csv, SaveData_Memo:416 |
| R16 | Excel 컬럼 교체 | CELL_CONVER_QUANTITY, LONG_TERM_STOCK_QTY, LONG_TERM_STOCK_AMOUNT, UNIT_PRICE, AMOUNT, UNIT_PRICE_KRW 숨김. 같은 이름 _XLS 6개 표시 | ExportExcelData:614, 622 |
| R17 | Excel 수식 | 표시 컬럼 중 Formula 가 있는 컬럼은 Formula 비움 | ExportExcelData:671 |
| R18 | Excel Footer | ColumnFooter 값을 내보내기 행 셀로 복사함. 합계 대상 컬럼 확인 필요 | SetColumnFooterData:801 |
| R19 | 필수 조건 | 조회 조건 필수값 검증 코드 미추출. 확인 필요 | 없음 |

## 5. 데이터 흐름

| 엔드포인트 | SP | 읽기 | 쓰기 | 호출 위치 |
|---|---|---|---|---|
| `SCP.SCP0084_GET_MONTH_RANGE` | SCP0084_GET_MONTH_RANGE | SCP_ANL_LONG_TERM_STOCK | 없음 | GetMonthRange:354 |
| `SCP.SCP0084_GET_LONG_TERM_STOCK` | SCP0084_GET_LONG_TERM_STOCK | W_CELL_CF_BOM, SCP_ANL_LONG_TERM_STOCK, SCM_PLANT_M_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCM_MST_ITEM_CLASS_M, W_CELL_CF, SCP_MST_PIC_INFO, SCP_MST_NO_USE_3M, SCP_MST_ITEM_CELL_CF, SCM_MODEL_COMP_TEMP_SN, SCM_ITEM_M_SN, SCM_MST_ITEM_CLASS_SN (13개) | 없음 | Find_Data:308 |
| `biz:AppService.GeneralRunProcedureCustomTable` | procedure=SaveLongTermStockMemo. 아래 행 SP 로 해석됨 | 아래 행 | 아래 행 | SaveData_Memo:450 |
| `SCP\Report\SCP0084_LongTermStock#SaveLongTermStockMemo` | SCP0084_SAVE_LONG_TERM_STOCK_MEMO_ROW_DATASET | SCP_ANL_LONG_TERM_STOCK | UPDATE A(실제 테이블 확인 필요), INSERT SCM_SYS_LOG_BATCH. EXEC PR_SCM_SYS_LOG_BATCH_CALL_TRAN | SaveData_Memo:450 |
| `SCP.PR_SCM_SYS_LOG_BATCH` | PR_SCM_SYS_LOG_BATCH | 없음 | INSERT SCM_SYS_LOG_BATCH | SCM_SYS_LOG_BATCH:514 (저장, Excel) |

- 콤보 3개(cboDivision, clbPlant, cboLongTermType) 데이터 원천 SP 미추출. 확인 필요

## 6. division·권한별 변형

| 항목 | 내용 |
|---|---|
| division 그리드 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 14개 division 표시 46개, 숨김 13개로 같음 |
| 선택 컬럼 | 0개 |
| 코드 division 분기 | 0건 |
| SP division 분기 | 미추출. 확인 필요 |
| 권한 메타 | TB_FX_GroupMenuAuth 8행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 있음. 행 값 미확인 |
| 버튼 | FindButton, SaveButton, ExcelButton, EditButton |

## 7. 외부 인터페이스

- 사실 묶음에 외부 시스템 호출 없음

## 8. 미확정·확인 필요

| 번호 | 항목 | 상태 |
|---|---|---|
| Q01 | CboDivision_SelectedIndexChanged 본문 처리 | 확인 필요 |
| Q02 | 콤보 3개 데이터 원천 SP | 확인 필요 |
| Q03 | GetCheckedListValue 3회 호출 대상 컨트롤 | 확인 필요 |
| Q04 | SCP0084_GET_LONG_TERM_STOCK 파라미터, 분기 조건 | 확인 필요 |
| Q05 | SCP0084_SAVE_LONG_TERM_STOCK_MEMO_ROW_DATASET 의 UPDATE 별칭 A 실제 테이블 | 확인 필요 |
| Q06 | 저장 대상 행 범위(변경 행만 여부) | 확인 필요 |
| Q07 | result_code 성공 값, 오류 메시지 표시 방식 | 확인 필요 |
| Q08 | monthPicker 최소, 최대, 초기값 적용 | 확인 필요 |
| Q09 | QTY_1 ~ QTY_12 버킷 단위 | 확인 필요 |
| Q10 | CELL_CONVER_QUANTITY, CELL_CONVER_QUANTITY_XLS 가 SCM_MST_SHEET_COLUMNS 59행에 없음 | 확인 필요 |
| Q11 | Footer 합계 대상 컬럼, 계산식 | 확인 필요 |
| Q12 | STRING_SPLIT Oracle 대체 방식 | 미확정 |
| Q13 | TB_FX_GroupMenuAuth 8행 권한 값 | 미확인 |
| Q14 | TB_FX_SearchCondition 30행 저장 조건 사용 방식 | 미확인 |

=== FILE: screen_design.md ===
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

=== FILE: unit_test.md ===
# SCP0084 Long Term Stock 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0084-001 | 초기화 | SCP_ANL_LONG_TERM_STOCK 데이터 1건 이상 | 화면 SCP0084 오픈 | 없음 | `SCP.SCP0084_GET_MONTH_RANGE` 1회 호출됨. MIN_YYYYMM, MAX_YYYYMM 수신됨. monthPicker 값은 AS-IS 실측값과 같음 | Form_Load, `SCP.SCP0084_GET_MONTH_RANGE`, SCP0084_GET_MONTH_RANGE |
| TC-SCP0084-002 | 초기화 | SCP_ANL_LONG_TERM_STOCK 0건인 DB | 화면 SCP0084 오픈 | 없음 | 빈 결과 처리 확인. AS-IS 는 dtMonthRange.Rows[0] 을 읽음(SetMonthRange:365). AS-IS 동작 실측 후 기대값 확정 | Form_Load, `SCP.SCP0084_GET_MONTH_RANGE`, SCP0084_GET_MONTH_RANGE |
| TC-SCP0084-003 | 초기화 | 없음 | 화면 오픈 후 cboDivision, clbPlant, cboLongTermType 목록 펼침 | 없음 | 3개 목록에 CODE, NAME 항목 표시됨. 항목 수 AS-IS 와 같음. 원천 SP 확인 필요 | Form_Load, InitControls:155~164 |
| TC-SCP0084-004 | 초기화 | 없음 | 화면 오픈 후 usrConditionPanel1, usrLayoutControl2, spdMain 배치 확인 | 없음 | 조건 패널 상단, spdMain 하단 배치됨. 높이 비율 64 : 527. 라벨 "Division", "Plant", "Month", "Long Term Type" 표시됨 | Form_Load, Long Term Stock |
| TC-SCP0084-005 | 이벤트 | 화면 오픈 완료 | cboDivision 에서 선택 항목 변경 | Division 81 선택 → EE 추가 선택 | CboDivision_SelectedIndexChanged 실행됨. clbPlant 목록 변경 여부 등 처리 결과 확인 필요 | CboDivision_SelectedIndexChanged |
| TC-SCP0084-006 | 조회 | 조회 대상 데이터 있는 기준월 | cboDivision, clbPlant, monthPicker, cboLongTermType 지정 후 FindButton 클릭 | Division 1건, Plant 1건, Month = MAX_YYYYMM, Long Term Type 전체 | `SCP.SCP0084_GET_LONG_TERM_STOCK` 1회 호출됨. spdMain_Sheet 행 수가 AS-IS 조회 결과 행 수와 같음 | `SCP.SCP0084_GET_LONG_TERM_STOCK`, SCP0084_GET_LONG_TERM_STOCK, Long Term Stock |
| TC-SCP0084-007 | 조회 | 없음 | cboDivision, clbPlant, cboLongTermType 다중 선택 후 FindButton 클릭 | Plant 3건 선택 | 선택 CODE 3건이 조회 파라미터로 전달됨. 결과 행 수 AS-IS 와 같음. STRING_SPLIT 대체 SQL 결과 검증 | `SCP.SCP0084_GET_LONG_TERM_STOCK`, SCP0084_GET_LONG_TERM_STOCK, Find_Data:294~296 |
| TC-SCP0084-008 | 조회 | 데이터 없는 조건 조합 | 조건 지정 후 FindButton 클릭 | Month = MIN_YYYYMM, 데이터 없는 Plant | 조회 결과 0건. spdMain 행 0건, 헤더 46개 유지 | `SCP.SCP0084_GET_LONG_TERM_STOCK`, Long Term Stock |
| TC-SCP0084-009 | 조회 | SP 오류 유도 환경 | FindButton 클릭 | SCP0084_GET_LONG_TERM_STOCK 오류 응답 | 오류 메시지 표시 방식 AS-IS 실측 후 확정. 확인 필요 | `SCP.SCP0084_GET_LONG_TERM_STOCK`, SCP0084_GET_LONG_TERM_STOCK |
| TC-SCP0084-010 | 조회 | MIN_YYYYMM, MAX_YYYYMM 확인 | monthPicker 에 범위 밖 월 입력 후 FindButton 클릭 | MAX_YYYYMM + 1개월 | 입력 차단 또는 0건 조회 중 AS-IS 동작 확인 필요 | `SCP.SCP0084_GET_MONTH_RANGE`, `SCP.SCP0084_GET_LONG_TERM_STOCK` |
| TC-SCP0084-011 | 그리드 | TC-SCP0084-006 완료 | spdMain 컬럼 헤더 확인 | 없음 | 표시 컬럼 46개. YYYYMM "YY.MM", DIVISION_ID "DIV", ITEM_ID "Material", LONG_TERM_STOCK_AMOUNT "Amount(KRW)", MEMO "Memo", QTY_1 ~ QTY_12 표시됨 | Long Term Stock, SetSpreadInit:205 |
| TC-SCP0084-012 | 그리드 | TC-SCP0084-006 완료 | spdMain 숨김 컬럼 확인 | 없음 | 숨김 13개 표시 안 됨(CHARG, YYYYMM_VAL, AMOUNT_KRW, AMOUNT_XLS, ENDING_STOCK_CONVERSION_QTY, ENDING_STOCK_QTY, EXTH_TP_CTN, LONG_TERM_STOCK_AMOUNT_XLS, LONG_TERM_STOCK_QTY_XLS, NO_USAGE_IN_3M, OCCR_RSN_CD_ATTRIBUTE1, UNIT_PRICE_KRW_XLS, UNIT_PRICE_XLS) | Long Term Stock |
| TC-SCP0084-013 | division | 사용자 division 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 로 각각 로그인 | 화면 오픈 후 FindButton 클릭 | division 14개 | 14개 division 표시 컬럼 46개, 숨김 13개로 같음 | Long Term Stock, grid_effective.csv |
| TC-SCP0084-014 | 저장 | TC-SCP0084-006 완료 | spdMain MEMO 셀 1행 수정 후 SaveButton 클릭 | MEMO = "TEST_SCP0084" | `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveLongTermStockMemo] 호출됨. SCP0084_SAVE_LONG_TERM_STOCK_MEMO_ROW_DATASET 실행됨. result_code 성공 | `biz:AppService.GeneralRunProcedureCustomTable`, `SCP\Report\SCP0084_LongTermStock#SaveLongTermStockMemo`, SCP0084_SAVE_LONG_TERM_STOCK_MEMO_ROW_DATASET |
| TC-SCP0084-015 | 저장 | TC-SCP0084-014 와 같음 | 저장 요청 파라미터 확인 | MEMO 1행 수정 | YYYYMM, PLANT_ID, DIVISION_ID, ITEM_ID, CHARG, DEVALUATION_AGE, MEMO, USER_ID, PROGRAM_ID, DEBUG_MODE 10개 전달됨. 숨김 컬럼 CHARG 값 포함됨 | `SCP\Report\SCP0084_LongTermStock#SaveLongTermStockMemo`, SaveData_Memo:411~420 |
| TC-SCP0084-016 | 저장 | TC-SCP0084-014 완료 | SCP_ANL_LONG_TERM_STOCK 에서 저장 키 6개로 MEMO 조회 | 저장 키 6개 | MEMO = "TEST_SCP0084". UPDATE 대상 테이블 확인 필요 | SCP0084_SAVE_LONG_TERM_STOCK_MEMO_ROW_DATASET |
| TC-SCP0084-017 | 저장 | TC-SCP0084-014 완료 | 저장 뒤 화면 상태 확인 | 없음 | `SCP.SCP0084_GET_LONG_TERM_STOCK` 재호출됨. 수정 행 MEMO 값 유지 표시됨 | `SCP.SCP0084_GET_LONG_TERM_STOCK`, SaveData_Memo > Find_Data |
| TC-SCP0084-018 | 저장 | TC-SCP0084-014 완료 | SCM_SYS_LOG_BATCH 최근 행 조회 | PROGRAM_ID = SCP0084 | `SCP.PR_SCM_SYS_LOG_BATCH` 호출로 SCM_SYS_LOG_BATCH 1건 INSERT 됨 | `SCP.PR_SCM_SYS_LOG_BATCH`, PR_SCM_SYS_LOG_BATCH |
| TC-SCP0084-019 | 저장 | SP 오류 유도 데이터 | MEMO 수정 후 SaveButton 클릭 | 존재하지 않는 키 행 | result_code 실패. err_code, err_message 읽음. 표시 방식 확인 필요. 재조회 실행 여부 확인 필요 | `biz:AppService.GeneralRunProcedureCustomTable`, `SCP\Report\SCP0084_LongTermStock#SaveLongTermStockMemo`, SaveData_Memo:455~465 |
| TC-SCP0084-020 | 저장 | 조회 후 수정 행 0건 | SaveButton 클릭 | 없음 | 저장 대상 0건 처리 AS-IS 실측 후 확정. 확인 필요 | `SCP\Report\SCP0084_LongTermStock#SaveLongTermStockMemo` |
| TC-SCP0084-021 | 이벤트 | TC-SCP0084-006 완료 | ExcelButton 클릭 후 파일 열기 | 없음 | LONG_TERM_STOCK_QTY, LONG_TERM_STOCK_AMOUNT, UNIT_PRICE, AMOUNT, UNIT_PRICE_KRW 자리에 _XLS 컬럼 값 표시됨. Formula 없음. Footer 값 행 복사됨. `SCP.PR_SCM_SYS_LOG_BATCH` 1회 호출됨 | `SCP.PR_SCM_SYS_LOG_BATCH`, ExportExcelData:614, 622, 671, SetColumnFooterData:801, Long Term Stock |
| TC-SCP0084-022 | 이벤트 | TC-SCP0084-006 완료 | EditButton 클릭 | 없음 | GetSheetInfo 만 호출됨. 엔드포인트 호출 0건 | EditButton:232 |
| TC-SCP0084-023 | 권한 | TB_FX_GroupMenuAuth 8행 값 확인 | 권한 그룹별 계정으로 화면 오픈 | 그룹 8개 | FindButton, SaveButton, ExcelButton, EditButton 활성 상태가 TB_FX_GroupMenuAuth 값과 같음. 행 값 확인 필요 | TB_FX_GroupMenuAuth |

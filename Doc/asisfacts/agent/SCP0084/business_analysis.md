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

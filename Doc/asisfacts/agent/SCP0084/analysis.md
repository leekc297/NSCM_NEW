# SCP0084 Long Term Stock AS-IS 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0084 |
| 도메인 | SCP (Report) |
| 클래스 | SCP0084_LongTermStock |
| 폼 Text | "SCP0084_LongTermStock" (designer.cs:396) |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\SCP0084_LongTermStock.csproj |
| 시트 | Long Term Stock 1개 |
| Grid 구성 방식 | META(프레임워크) (+코드 표시/라벨 변경) |

### 파일 구성
| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | Properties\AssemblyInfo.cs | 37 |
| current | SCP0084_LongTermStock.cs | 816 |
| current | SCP0084_LongTermStock.designer.cs | 439 |
| shared | 없음 | |
| legacy | 없음 | |

## 2. 기능 흐름

| 진입점 | 경로 | 호출 줄 | 엔드포인트 | 상태 | SP |
|---|---|---:|---|---|---|
| this.Load | Form_Load > InitControls > GetMonthRange | 354 | `SCP.SCP0084_GET_MONTH_RANGE` | MATCH | SCP0084_GET_MONTH_RANGE |
| FindButton | FindButton > Find_Data | 308 | `SCP.SCP0084_GET_LONG_TERM_STOCK` | MATCH | SCP0084_GET_LONG_TERM_STOCK |
| SaveButton | SaveButton > SaveData_Memo | 450 | `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveLongTermStockMemo] | BIZ_MATCH | 아래 행으로 연결됨 |
| SaveButton | SaveButton > SaveData_Memo | 450 | `SCP\Report\SCP0084_LongTermStock#SaveLongTermStockMemo` | MATCH | SCP0084_SAVE_LONG_TERM_STOCK_MEMO_ROW_DATASET |
| SaveButton | SaveButton > SaveData_Memo > SCM_SYS_LOG_BATCH | 514 | `SCP.PR_SCM_SYS_LOG_BATCH` | MATCH | PR_SCM_SYS_LOG_BATCH |
| SaveButton | SaveButton > SaveData_Memo > Find_Data | 308 | `SCP.SCP0084_GET_LONG_TERM_STOCK` | MATCH | 저장 뒤 재조회함 |
| ExcelButton | ExcelButton > ExportExcelData > SCM_SYS_LOG_BATCH | 514 | `SCP.PR_SCM_SYS_LOG_BATCH` | MATCH | PR_SCM_SYS_LOG_BATCH |

- 저장 호출 경로: DataNoSql.ExcuteProcedure > DataService.CommonRunProcedure > DataService.CommonRunProcedure2 > DataService._innerRunProcedureCustomTable
- 저장 파라미터(SaveData_Memo:411~420): YYYYMM, PLANT_ID, DIVISION_ID, ITEM_ID, CHARG, DEVALUATION_AGE, MEMO, USER_ID, PROGRAM_ID, DEBUG_MODE
- 저장 결과 판정(SaveData_Memo:455~465): result_code, err_code, err_message 읽음
- 기준월 범위(SetMonthRange:365~367): MAX_YYYYMM, MIN_YYYYMM 읽음
- 조회 조건 값(Find_Data:294~296): GetCheckedListValue 3회 호출함
- EditButton(232)은 GetSheetInfo 만 호출함. 엔드포인트 없음

## 3. 엔드포인트 전체

| 엔드포인트 | 상태 | 호출 수 | SP | 참조 객체 |
|---|---|---:|---|---|
| `SCP.SCP0084_GET_LONG_TERM_STOCK` | MATCH | 1 | SCP0084_GET_LONG_TERM_STOCK | W_CELL_CF_BOM, SCP_ANL_LONG_TERM_STOCK, SCM_PLANT_M_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCM_MST_ITEM_CLASS_M, W_CELL_CF, SCP_MST_PIC_INFO, SCP_MST_NO_USE_3M, SCP_MST_ITEM_CELL_CF, SCM_MODEL_COMP_TEMP_SN, SCM_ITEM_M_SN, SCM_MST_ITEM_CLASS_SN (SELECT 13개), STRING_SPLIT 참조 |
| `SCP.SCP0084_GET_MONTH_RANGE` | MATCH | 1 | SCP0084_GET_MONTH_RANGE | SELECT SCP_ANL_LONG_TERM_STOCK |
| `biz:AppService.GeneralRunProcedureCustomTable` | BIZ_MATCH | 1 | procedure=SaveLongTermStockMemo | 아래 행 SP로 해석됨 |
| `SCP\Report\SCP0084_LongTermStock#SaveLongTermStockMemo` | MATCH | 1 | SCP0084_SAVE_LONG_TERM_STOCK_MEMO_ROW_DATASET | EXEC PR_SCM_SYS_LOG_BATCH_CALL_TRAN, UPDATE A, SELECT SCP_ANL_LONG_TERM_STOCK, INSERT SCM_SYS_LOG_BATCH |
| `SCP.PR_SCM_SYS_LOG_BATCH` | MATCH | 1 | PR_SCM_SYS_LOG_BATCH | INSERT SCM_SYS_LOG_BATCH |

- 주석 처리된 호출 0건

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 배선 위치 |
|---|---|---|---|
| this | Load | `Form_Load` | .ctor:117 |
| cboDivision | SelectedIndexChanged | `CboDivision_SelectedIndexChanged` | InitEvent:213 |

- CboDivision_SelectedIndexChanged 본문 동작: 확인 필요. SetChangedControl:175 의 GetCheckedListValue 호출과 연결 여부 미확인

## 5. Grid 구성 방식

- 구성 방식: META(프레임워크) (+코드 표시/라벨 변경)
- 시트 생성: CreateSpread:186 AddSheet(SpdSheet.shtMain, 헤더 1행, 고정 1, 30)
- 메타 컬럼 생성: SetSpreadInit:205 SetSheetHeaderColumn(spdInfo, 1)
- 메타 원천: SCM_MST_SHEET_COLUMNS 59행. 표시 46개, 숨김 13개
- 코드 변경은 Excel 내보내기(ExportExcelData)에만 있음. 화면 표시 컬럼은 메타만으로 결정됨
- Excel 내보내기 컬럼 교체(614, 622): 화면 컬럼 6개 숨기고 _XLS 컬럼 6개 표시함
- Excel 내보내기 Formula 제거(671), 헤더 스타일 교체(713)
- SetColumnFooterData:801 이 ColumnFooter 값을 셀로 복사함

### division별 차이
- 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 14개 division 표시 컬럼 46개로 같음
- 선택 컬럼 0개. 코드의 division 분기 0건

## 6. 확인 필요

| 항목 | 내용 |
|---|---|
| CboDivision_SelectedIndexChanged | 핸들러 본문 미확인 |
| InitControls:155~164 | CODE, NAME 3쌍을 읽음. 각 콤보(cboDivision, clbPlant, cboLongTermType) 데이터 원천 SP 미확인 |
| CELL_CONVER_QUANTITY, CELL_CONVER_QUANTITY_XLS | ExportExcelData switch 에 있으나 SCM_MST_SHEET_COLUMNS 59행에 없음 |
| ColumnFooter | 합계 대상 컬럼, 계산식 미확인 |
| 저장 대상 행 선택 조건 | SaveData_Memo 가 변경 행만 보내는지 미확인 |
| UPDATE A | 저장 SP 의 별칭 A 실제 테이블 미확인 |
| GetMonthRange 결과 적용 | monthPicker 최소·최대값 설정 여부 미확인 |

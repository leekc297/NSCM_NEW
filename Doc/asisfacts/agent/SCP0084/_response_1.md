=== FILE: analysis.md ===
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

=== FILE: source_links.md ===
# SCP0084 소스 위치

기준 폴더: `06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0084_LongTermStock\`

## 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0084_LongTermStock.cs | Find_Data | 308 | SCP.SCP0084_GET_LONG_TERM_STOCK 호출 |
| SCP0084_LongTermStock.cs | GetMonthRange | 354 | SCP.SCP0084_GET_MONTH_RANGE 호출 |
| SCP0084_LongTermStock.cs | SaveData_Memo | 450 | biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveLongTermStockMemo] 호출 |
| SCP0084_LongTermStock.cs | SaveData_Memo | 450 | SCP\Report\SCP0084_LongTermStock#SaveLongTermStockMemo 로 해석됨 |
| SCP0084_LongTermStock.cs | SCM_SYS_LOG_BATCH | 514 | SCP.PR_SCM_SYS_LOG_BATCH 호출 |

## 이벤트, 초기화

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0084_LongTermStock.cs | .ctor | 117 | this.Load += Form_Load |
| SCP0084_LongTermStock.cs | InitControls | 155~156 | dataRow CODE, NAME 읽음 |
| SCP0084_LongTermStock.cs | InitControls | 159~160 | dataRow CODE, NAME 읽음 |
| SCP0084_LongTermStock.cs | InitControls | 163~164 | dataRow CODE, NAME 읽음 |
| SCP0084_LongTermStock.cs | SetChangedControl | 175 | GetCheckedListValue 호출 |
| SCP0084_LongTermStock.cs | CreateSpread | 186 | AddSheet Long Term Stock |
| SCP0084_LongTermStock.cs | CreateSpread | 188 | GetSheetInfo(spdMain.Name, ActiveSheetIndex) |
| SCP0084_LongTermStock.cs | CreateSpread | 190 | ChangeSheet |
| SCP0084_LongTermStock.cs | InitSpread | 199 | ChangeSheet(0) |
| SCP0084_LongTermStock.cs | InitSpread | 200 | ChangeActiveSheet(SpdSheet.shtMain) |
| SCP0084_LongTermStock.cs | SetSpreadInit | 205 | SetSheetHeaderColumn(spdInfo, 1) |
| SCP0084_LongTermStock.cs | InitEvent | 213 | cboDivision.SelectedIndexChanged += CboDivision_SelectedIndexChanged |
| SCP0084_LongTermStock.cs | EditButton | 232 | GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex) |

## 조회, 저장

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0084_LongTermStock.cs | Find_Data | 294~296 | GetCheckedListValue 3회 |
| SCP0084_LongTermStock.cs | SetMonthRange | 365~367 | MAX_YYYYMM, MIN_YYYYMM 읽음 |
| SCP0084_LongTermStock.cs | SaveData_Memo | 411~420 | 저장 파라미터 10개 설정 |
| SCP0084_LongTermStock.cs | SaveData_Memo | 455 | result_code 판정 |
| SCP0084_LongTermStock.cs | SaveData_Memo | 463, 465 | err_code, err_message 읽음 |

## Excel 내보내기

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0084_LongTermStock.cs | ExportExcelData | 614 | 화면 컬럼 6개 Visible = false |
| SCP0084_LongTermStock.cs | ExportExcelData | 622 | _XLS 컬럼 6개 Visible = true |
| SCP0084_LongTermStock.cs | ExportExcelData | 655, 665 | 셀 Text = sText |
| SCP0084_LongTermStock.cs | ExportExcelData | 671 | Formula 제거 |
| SCP0084_LongTermStock.cs | ExportExcelData | 713 | DefaultStyle = siNewColHeader |
| SCP0084_LongTermStock.cs | SetColumnFooterData | 801 | ColumnFooter 값을 셀로 복사 |

## 디자이너

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0084_LongTermStock.designer.cs | InitializeComponent | 67~72 | usrConditionPanel1 Dock Top, 1525x64, HidePanel |
| SCP0084_LongTermStock.designer.cs | InitializeComponent | 121 | monthPicker 131x21 |
| SCP0084_LongTermStock.designer.cs | InitializeComponent | 160 | cboDivision 202x21 |
| SCP0084_LongTermStock.designer.cs | InitializeComponent | 201 | clbPlant 214x21 |
| SCP0084_LongTermStock.designer.cs | InitializeComponent | 242 | "Division" |
| SCP0084_LongTermStock.designer.cs | InitializeComponent | 257 | "Plant" |
| SCP0084_LongTermStock.designer.cs | InitializeComponent | 269 | "Month" |
| SCP0084_LongTermStock.designer.cs | InitializeComponent | 275~280 | spdMain Dock Fill, 1525x527 |
| SCP0084_LongTermStock.designer.cs | InitializeComponent | 297~300 | 헤더 정렬 General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced |
| SCP0084_LongTermStock.designer.cs | InitializeComponent | 364 | cboLongTermType 149x21 |
| SCP0084_LongTermStock.designer.cs | InitializeComponent | 382 | "Long Term Type" |
| SCP0084_LongTermStock.designer.cs | InitializeComponent | 396 | 폼 Text "SCP0084_LongTermStock" |

=== FILE: web_components.md ===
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

=== FILE: oracle_migration.md ===
# SCP0084 Oracle 전환

## 1. 호출 SP 인벤토리

| SP | 호출 엔드포인트 | 참조 테이블 | EXEC 체인 |
|---|---|---|---|
| SCP0084_GET_LONG_TERM_STOCK | SCP.SCP0084_GET_LONG_TERM_STOCK | SELECT 13개: W_CELL_CF_BOM, SCP_ANL_LONG_TERM_STOCK, SCM_PLANT_M_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCM_MST_ITEM_CLASS_M, W_CELL_CF, SCP_MST_PIC_INFO, SCP_MST_NO_USE_3M, SCP_MST_ITEM_CELL_CF, SCM_MODEL_COMP_TEMP_SN, SCM_ITEM_M_SN, SCM_MST_ITEM_CLASS_SN | 없음 |
| SCP0084_GET_MONTH_RANGE | SCP.SCP0084_GET_MONTH_RANGE | SELECT SCP_ANL_LONG_TERM_STOCK | 없음 |
| SCP0084_SAVE_LONG_TERM_STOCK_MEMO_ROW_DATASET | SCP\Report\SCP0084_LongTermStock#SaveLongTermStockMemo | UPDATE A, SELECT SCP_ANL_LONG_TERM_STOCK, INSERT SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH_CALL_TRAN |
| PR_SCM_SYS_LOG_BATCH | SCP.PR_SCM_SYS_LOG_BATCH | INSERT SCM_SYS_LOG_BATCH | 없음 |

## 2. 공통코드 분기

- 코드값 분기(code=X → 테이블) 사실 없음
- SCP0084_GET_LONG_TERM_STOCK 이 SCM_ADM_LOOKUP_MASTER_DETAIL 을 SELECT 함. 사용 LOOKUP 코드 미확인
- InitControls:155~164 콤보 3개 CODE, NAME 원천 미확인

## 3. FoxQuery 미등록, 직접호출 SP

- FoxQuery 미등록 0건. SCP. 엔드포인트 3개 MATCH
- 저장은 FoxQuery 대신 biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveLongTermStockMemo] 로 호출함
- 호출 경로: DataNoSql.ExcuteProcedure > DataService.CommonRunProcedure > DataService.CommonRunProcedure2 > DataService._innerRunProcedureCustomTable
- 해석 SP: SCP0084_SAVE_LONG_TERM_STOCK_MEMO_ROW_DATASET. 이름 접미사 ROW_DATASET 와 CustomTable 호출 방식으로 행 단위 테이블 파라미터 입력임. 파라미터 형식 확인 필요

## 4. Oracle 전환 확인 포인트

| 대상 | 내용 |
|---|---|
| SCP0084_GET_LONG_TERM_STOCK | STRING_SPLIT 참조 1건. 다중 선택 조건(Division, Plant, Long Term Type) 분리로 사용 여부 확인 필요. Oracle 대체 구문 필요 |
| SCP0084_GET_LONG_TERM_STOCK | SELECT 테이블 13개. _SN, W_CELL_CF, W_CELL_CF_BOM 객체가 테이블인지 뷰인지 미확인 |
| SCP0084_SAVE_LONG_TERM_STOCK_MEMO_ROW_DATASET | UPDATE A 별칭 사용. UPDATE ... FROM 조인 문법이면 MERGE 또는 상관 서브쿼리로 바꿈. 원문 확인 필요 |
| SCP0084_SAVE_LONG_TERM_STOCK_MEMO_ROW_DATASET | 입력 10개(YYYYMM, PLANT_ID, DIVISION_ID, ITEM_ID, CHARG, DEVALUATION_AGE, MEMO, USER_ID, PROGRAM_ID, DEBUG_MODE). 행 단위 호출 구조로 바꿀지 결정 필요 |
| SCP0084_SAVE_LONG_TERM_STOCK_MEMO_ROW_DATASET | 결과 컬럼 result_code, err_code, err_message 반환 형식 유지 필요 |
| PR_SCM_SYS_LOG_BATCH_CALL_TRAN | 저장 SP 안 로그 호출. 트랜잭션 분리 방식 Oracle 대응(자율 트랜잭션 여부) 확인 필요 |
| SCP0084_GET_MONTH_RANGE | 결과 MAX_YYYYMM, MIN_YYYYMM 2컬럼 |
| PR_SCM_SYS_LOG_BATCH | 공통 로그 SP. 화면 전용 변환 대상 아님 |

## 5. 난이도 근거

- 조회 SP 1개가 테이블 13개를 읽고 STRING_SPLIT 를 씀
- 저장 SP 1개가 UPDATE 별칭 문법과 로그 EXEC 체인 1단계를 가짐
- 나머지 SP 2개는 단일 테이블 SELECT, INSERT 임

=== FILE: tobe_design.md ===
# SCP0084 TO-BE 설계 입력

## 1. 조회조건

| 순서 | 라벨 | AS-IS 컨트롤 | 유형 | 비고 |
|---:|---|---|---|---|
| 1 | Division | cboDivision | 다중 선택 | 변경 시 CboDivision_SelectedIndexChanged 실행. 동작 미확인 |
| 2 | Plant | clbPlant | 다중 선택 | |
| 3 | Month | monthPicker | 월 선택 | 범위 원천 SCP0084_GET_MONTH_RANGE(MIN_YYYYMM, MAX_YYYYMM) |
| 4 | Long Term Type | cboLongTermType | 다중 선택 | |

- 표시 순서는 designer.cs 선언 순서 기준임. 화면 배치 순서 확인 필요
- 다중 선택 값은 GetCheckedListValue(CODE)로 만듦(Find_Data:294~296)
- TB_FX_SearchCondition 30행 있음. 저장 조건 사용 방식 미확인

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | 호출 SP | TO-BE API 후보 |
|---|---|---|---|
| 화면 진입 | Form_Load > InitControls > GetMonthRange | SCP0084_GET_MONTH_RANGE | 월 범위 조회 API |
| 화면 진입 | InitControls 콤보 3개 | 미확인 | 콤보 메타 조회 |
| Division 변경 | CboDivision_SelectedIndexChanged | 미확인 | 미확정 |
| 조회 | FindButton > Find_Data | SCP0084_GET_LONG_TERM_STOCK | 목록 조회 API |
| 저장 | SaveButton > SaveData_Memo | SCP0084_SAVE_LONG_TERM_STOCK_MEMO_ROW_DATASET, PR_SCM_SYS_LOG_BATCH | 메모 저장 API. 저장 뒤 목록 재조회 |
| Excel | ExcelButton > ExportExcelData | PR_SCM_SYS_LOG_BATCH | FE 내보내기 + 로그 API |
| 편집 | EditButton | 없음 | GetSheetInfo 만 호출. 편집 대상 컬럼 미확인 |

- 저장 키: YYYYMM, PLANT_ID, DIVISION_ID, ITEM_ID, CHARG, DEVALUATION_AGE
- 저장 값: MEMO
- 저장 결과: result_code 판정, 실패 시 err_code, err_message 표시함

## 3. division별 Grid 변형

- Long Term Stock 시트 1개
- 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 46개, 숨김 13개로 같음
- 코드 division 분기 0건
- Excel 내보내기만 컬럼 6개를 _XLS 컬럼으로 바꿈. 정렬 숫자 컬럼과 내보내기용 텍스트 컬럼 분리 목적 여부 확인 필요
- Footer 합계 행 있음(SetColumnFooterData:801). 합계 컬럼 미확인

## 4. 권한(C/R/U/D)

- TB_FX_GroupMenuAuth 8행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 있음. 행 값 미확인
- 진입 버튼: FindButton, SaveButton, ExcelButton, EditButton
- 저장 대상은 MEMO 1개 컬럼임. 삭제, 신규 행 추가 호출 없음

## 5. 미확정 사항

| 항목 | 상태 |
|---|---|
| CboDivision_SelectedIndexChanged 동작 | 미확인 |
| 콤보 3개 데이터 원천 | 미확인 |
| MEMO 외 편집 가능 컬럼(OCCR_RSN_CD, EXHT_TP_CD 등) | 미확인. 저장 파라미터에는 MEMO 만 있음 |
| 저장 대상 행 범위(변경 행만인지) | 미확인 |
| CELL_CONVER_QUANTITY 컬럼 | 메타 59행에 없음 |
| Footer 합계 컬럼 | 미확인 |
| STRING_SPLIT 대체 방식 | 미확정 |
| UPDATE A 실제 테이블 | 미확인 |
| 권한 그룹 8행 내용 | 미확인 |

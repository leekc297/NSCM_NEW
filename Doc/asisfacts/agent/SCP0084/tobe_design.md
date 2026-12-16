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

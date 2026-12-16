# SCP0132 화면 컴포넌트

## 1. 컨트롤 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | TO-BE 컴포넌트 후보 | 비고 |
|---|---|---|---|---|
| cboDivision | UsrCombo | Division* | 단일 선택 콤보 | 필수 표시 * 있음, 값 변경 시 ClbDivision_SelectedIndexChanged |
| txtItemId | UsrMultiLineEditor | Model | 여러 줄 입력 | |
| btnItemId | UsrButton | layoutControlItem1 | 아이콘 버튼 | 클릭 시 txtItemId 값 채움, 라벨은 기본 이름 그대로임 |
| dCalendar | UsrDateRangePicker3 | Period* | 기간 선택(From~To) | 필수 표시 * 있음 |
| clbModelGroup | UsrCheckedList2 | Model Group | 다중 선택 콤보 | 높이 58, 2행 차지 여부 확인 필요 |
| cboValid | UsrComboBox | Valid | 단일 선택 콤보 | YesOrNo 바인딩 |
| clbStage | UsrCheckedList2 | Stage | 다중 선택 콤보 | |
| clbPlanGroup | UsrCheckedList | Plan Group | 다중 선택 콤보 | |
| clbFromSite | UsrCheckedList | From Site | 다중 선택 콤보 | |
| clbToSite | UsrCheckedList | To Site | 다중 선택 콤보 | |
| spdMain | FpSpread | 없음 | Wijmo FlexGrid | 편집, 붙여넣기 이벤트 있음 |
| pnlCondition | UsrConditionPanel | 없음 | 조회조건 영역 | HidePanel 유형 |

## 2. 화면 배치

| 영역 | 컨트롤 | Dock | Size |
|---|---|---|---|
| 상단 | pnlCondition | Top | 1377x75 |
| 하단 | spdMain | Fill | 1377x499 |

- SplitContainer 없음. 상/하 2영역, 높이 비율 75 : 499 (상단 13%, 하단 87%).
- 조회조건 컨트롤 Location 미추출. 행 배치 순서 확인 필요.
- usrLayoutControl1(657x184) 위치 확인 필요.

## 3. 시트별 Grid 컬럼

시트: CONSTRAINT OF SHIPMENT QTY (코드 시트명 "Constraint Of Shipment Qty")

| 순번 | 컬럼 | 라벨 원문 | 출처 | 표시 |
|---:|---|---|---|---|
| 1 | CREATED_BY | Created By | META | 기본 |
| 2 | CREATION_DATE | Creation Date | META | 기본 |
| 3 | DIVISION_ID | Division* | META | 기본 |
| 4 | FROM_STE_ID | From Site* | META | 기본 |
| 5 | FROM_YYYYMMDD | Valid From* | META | 기본 |
| 6 | ITEM_ID | Item* | META | 기본 |
| 7 | LAST_UPDATE_DATE | Last Update Date | META | 기본 |
| 8 | LAST_UPDATED_BY | Last Updated By | META | 기본 |
| 9 | MDL_GR_NM | Item Group* | META | 기본 |
| 10 | OPMZ_PLAN_GR_ID | Plan Group* | META | 기본 |
| 11 | PRE_KEY_VALUES | PRE_KEY_VALUES | META | 기본 |
| 12 | SAT_SIPM_MAX_QTY | Max Qty(SAT) | META | 기본 |
| 13 | SAT_SIPM_MIN_QTY | Min Qty(SAT) | META | 기본 |
| 14 | SIPM_MAX_QTY | Max Qty* | META | 기본 |
| 15 | SIPM_MIN_QYT | Min Qty* | META | 기본 |
| 16 | STAGE | Stage* | META | 기본 |
| 17 | SUN_SIPM_MAX_QTY | Max Qty(SUN) | META | 기본 |
| 18 | SUN_SIPM_MIN_QTY | Min Qty(SUN) | META | 기본 |
| 19 | TO_STE_ID | To Site* | META | 기본 |
| 20 | TO_YYYYMMDD | Valid To* | META | 기본 |
| 21 | VAL_TP_CD | Type | META | 기본 |
| 22 | VALID_YN | Valid* | META | 기본 |
| 23 | VALUE_DESCRIPTION | Description | META | 기본 |

- 순번은 grid_effective.csv 행 순서임. 메타 DISPLAY 순서 미추출.
- 코드 하드코딩 컬럼 0개. 코드 변경은 헤더 스타일 4건(Designer.cs:604~607)만 있음.
- Division 14개(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 모두 23컬럼 표시, 차이 없음.
- 컬럼 속성(COLUMN_WIDTH, CELL_CONTROL_OBJECT_TYPE_CODE, CELL_COMBO_DATA_TYPE, HORIZONTAL_ALIGN_CODE 등) 값은 Fact Pack 에 없음. dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv 확인 필요.

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 근거 |
|---|---|---|
| CONSTRAINT OF SHIPMENT QTY | META+코드연결 | AddSheet(CreateSpread:317), ChangeSheet(CreateSpread:319, FindData_Main:438), SetSheetHeaderColumnSCP(InitSpread:344) |

- 시트 1개, 다른 시트와 연결 없음.

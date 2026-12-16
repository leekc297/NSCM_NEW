# SCP0127 웹 컴포넌트 매핑

## 1. 컨트롤 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 라벨 컨트롤 | React/Wijmo 후보 |
|---|---|---|---|---|
| cboDivision | UsrCombo | Division* | lblCombo1 | 단일 선택 콤보(필수) |
| clbSite | UsrCheckedList | SCM Site | lblSite | 다중 선택 콤보 |
| clbPlanGroup | UsrCheckedList | Plan Group | lblPlanGroup | 다중 선택 콤보 |
| cboStage | UsrComboBox | Stage | lblStage | 단일 선택 콤보 |
| txtItemId | UsrMultiLineEditor | Model | lblItemId | 다중 행 입력 |
| btnItemId | UsrButton | layoutControlItem1 | lblItemIdButton | Model 선택 팝업 버튼 |
| cboType | UsrComboBox | Type | lblType | 단일 선택 콤보 |
| cboValid | UsrComboBox | Valid | lblValid | 단일 선택 콤보(YesOrNo 바인딩 대상 확인 필요) |
| dCalendar | UsrDateRangePicker3 | Period* | lblPeriod | 기간 선택(필수) |
| usrButton1 | UsrButton | 없음 | 없음 | 용도 확인 필요 |
| spdMain | FpSpread | 없음 | 없음 | Wijmo FlexGrid |
| pnlCondition | UsrConditionPanel | 없음 | 없음 | 조회조건 영역(접기 가능, HidePanel) |

- lblItemIdButton Text 원문 "layoutControlItem1" 은 Designer 기본값임. 화면 표시 여부 확인 필요
- 라벨 끝 `*` 표시 컨트롤: cboDivision, dCalendar

## 2. 화면 배치

| 영역 | 컨트롤 | Dock | Size | 높이 비율 |
|---|---|---|---|---:|
| 상단 | pnlCondition | Top | 1415x75 | 11.6% |
| 하단 | spdMain | Fill | 1415x574 | 88.4% |

- SplitContainer 없음. 상하 2단 고정 배치임
- 비율은 75 : 574(합계 649) 기준임
- 조회조건 layoutControlGroup2 Size 1415x78
- 조회조건 항목 폭: lblType 260, lblPeriod 260, lblCombo1 250, lblItemId 250, lblSite 250, lblPlanGroup 250, lblValid 190, lblStage 190, lblItemIdButton 39
- 항목 행, 열 위치(Location) 미추출. 확인 필요

## 3. 시트별 Grid 컬럼

### PRECEDE / SAFETY STOCK DAY

연결 규칙: META+코드연결. 메타 17행, 코드 하드코딩 컬럼 0건.

| 컬럼 | 라벨 원문 | 출처 | 14개 division 표시 |
|---|---|---|---|
| DIVISION_ID | Division* | META | 기본 |
| OPMZ_PLAN_GR_ID | Plan Group* | META | 기본 |
| OPMZ_PLAN_GR_NAME | PLAN_GROUP_NAME | META | 숨김 |
| SCM_SITE_ID | SCM site* | META | 기본 |
| STAGE | Stage* | META | 기본 |
| ITEM_ID | Model* | META | 기본 |
| VALUE_TYPE | Type* | META | 기본 |
| TYPE_APPLY_DAY | Day* | META | 기본 |
| FROM_YYYYMMDD | Valid From* | META | 기본 |
| TO_YYYYMMDD | Valid To* | META | 기본 |
| VALID_YN | Valid | META | 기본 |
| VALUE_DESCRIPTION | Description | META | 기본 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | META | 기본 |
| CREATED_BY | Create By | META | 기본 |
| CREATION_DATE | Creation Date | META | 기본 |
| LAST_UPDATED_BY | Last Update By | META | 기본 |
| LAST_UPDATE_DATE | Last Update Date | META | 기본 |

- 행 순서는 grid_effective.csv 컬럼명을 업무 순서로 다시 놓은 것임. 실제 표시 순서는 메타 정렬 컬럼 확인 필요
- division별 표시 차이 없음(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 모두 16개)
- PRE_KEY_VALUES 는 메타상 표시 컬럼임. 저장 키 보관용 여부는 SP 원문 확인 필요
- 헤더 1행, ColumnHeader 정렬 General, Note 표시 색 Red(Designer.cs:102~105)
- 셀 편집 유형(CELL_CONTROL_OBJECT_TYPE_CODE), 콤보 데이터(CELL_COMBO_DATA_TYPE) 값은 Fact Pack 에 없음. dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv 확인 필요

## 4. 시트 연결 규칙

| 시트 | 생성 | 메타 연결 | 조회 바인딩 |
|---|---|---|---|
| PRECEDE / SAFETY STOCK DAY | CreateSpread:288 AddSheet | InitSpread:313 SetSheetHeaderColumnSCP | FindData_Main:404 ChangeSheet 뒤 SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY 결과 |

- 시트 1개, 다른 시트 연결 없음
- 붙여넣기 시 Plan Group 이름을 코드로 바꿈(SpdMain_ClipboardPasted:1110)

# SCP0128 화면 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 (LayoutControlItem.Text) | 라벨 항목 | 크기 | TO-BE 후보 |
|---|---|---|---|---|---|
| cboDivision | UsrCombo | "Division*" | lblCombo1 | 182x20 | Wijmo ComboBox |
| clbPlanGroup | UsrCheckedList | "Plan Group" | lblPlanGroup | 181x21 | Wijmo MultiSelect |
| clbSite | UsrCheckedList | "SCM Site" | lblSite | 184x21 | Wijmo MultiSelect |
| txtItemId | UsrMultiLineEditor | "Model" | lblItemId | 184x21 | 여러 줄 입력 텍스트 박스 |
| btnItemId | UsrButton | "layoutControlItem1" | lblItemIdButton | 35x24 | 버튼, Model 입력 팝업 |
| cboStage | UsrComboBox | "Stage" | lblStage | 146x20 | Wijmo ComboBox |
| cboType | UsrComboBox | "Type" | lblType | 208x20 | Wijmo ComboBox |
| cboValid | UsrComboBox | "Valid" | lblValid | 86x20 | Wijmo ComboBox |
| dCalendar | UsrDateRangePicker3 | "Period*" | lblPeriod | 210x22 | Wijmo InputDate 2개(From, To) 또는 InputDateRange |
| usrButton1 | UsrButton | 없음 | 없음 | 75x23 | parent 없음. 배치 여부 확인 필요 |
| spdMain | FpSpread | 없음 | 없음 | 1415x574 | Wijmo FlexGrid |
| pnlCondition | UsrConditionPanel | 없음 | 없음 | 1415x75 | 조회조건 패널, HidePanel 타입 |

- lblItemIdButton Text "layoutControlItem1" 은 화면 표시 여부 확인 필요
- 프로젝트 공용 컴포넌트 이름(조회조건 패널, 멀티 콤보)은 reference 화면 DMF0004~0006 기준으로 확인 필요

## 2. 화면 배치

| 영역 | 컨트롤 | Dock | 크기 | 비율 |
|---|---|---|---|---:|
| 상 | pnlCondition → usrLayoutControl2 | Top | 1415x75 | 11.6% |
| 하 | spdMain | Fill | 1415x574 | 88.4% |

- SplitContainer 없음. 비율은 높이 75 + 574 = 649 기준임
- layoutControlGroup2 1415x78. LayoutControlItem 높이 27~31, emptySpaceItem 높이 58 이라 조회조건 2줄 배치임
- 항목별 줄, 열 위치(Location) 미추출. 배치 순서 확인 필요

## 3. 시트별 Grid 컬럼

### Safety Stock

- 연결 규칙: META+코드연결 (메타 시트명 "Safety Stock", 코드 시트명 "SAFETY STOCK")
- 구성: SCM_MST_SHEET_COLUMNS 16행 + Designer 헤더 스타일 4건
- 코드 하드코딩 컬럼 0건, 코드 숨김 0건, 코드 라벨 변경 0건

| 번호 | COLUMN_NAME | 라벨 원문 | 출처 | 표시 |
|---:|---|---|---|---|
| 1 | DIVISION_ID | Division* | META | 기본 |
| 2 | OPMZ_PLAN_GR_ID | Plan Group* | META | 기본 |
| 3 | SCM_SITE_ID | SCM site* | META | 기본 |
| 4 | STAGE | Stage* | META | 기본 |
| 5 | ITEM_ID | Model* | META | 기본 |
| 6 | VALUE_TYPE | Type* | META | 기본 |
| 7 | APL_QTY | Qty* | META | 기본 |
| 8 | FROM_YYYYMMDD | Valid From* | META | 기본 |
| 9 | TO_YYYYMMDD | Valid To* | META | 기본 |
| 10 | VALID_YN | Valid | META | 기본 |
| 11 | VALUE_DESCRIPTION | Description | META | 기본 |
| 12 | CREATED_BY | Create By | META | 기본 |
| 13 | CREATION_DATE | Creation Date | META | 기본 |
| 14 | LAST_UPDATED_BY | Last Update By | META | 기본 |
| 15 | LAST_UPDATE_DATE | Last Update Date | META | 기본 |
| 16 | PRE_KEY_VALUES | PRE_KEY_VALUES | META | 기본 |

- 번호는 grid_effective.csv 행 순서와 다름. 표시 순서, 폭, 정렬, 콤보 유형은 SCM_MST_SHEET_COLUMNS 원문 확인 필요
- OPMZ_PLAN_GR_ID 셀 붙여넣기 때 Plan Group NAME → CODE 변환함 (SpdMain_ClipboardPasted:1123)
- Designer 헤더 스타일: HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced"

### Division별 표시 차이

| 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Safety Stock | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 |

14개 division 16컬럼으로 차이 없음.

## 4. 시트 연결 규칙

| 시트 | 생성 | 메타 컬럼 생성 | 조회 시 전환 |
|---|---|---|---|
| Safety Stock | CreateSpread:286 AddSheet | InitSpread:311 SetSheetHeaderColumnSCP | FindData_Main:402 ChangeSheet |

시트 1개. 마스터, 디테일 연결 없음.

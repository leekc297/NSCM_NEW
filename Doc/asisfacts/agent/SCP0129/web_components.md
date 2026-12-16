# SCP0129 화면 구성 매핑

## 1. 컨트롤 → React/Wijmo 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | Designer 줄 | 크기 | TO-BE 후보 |
|---|---|---|---:|---|---|
| cboDivision | UsrCombo | "Division*" (lblCombo1) | 38 | 182x20 | 단일 선택 콤보, 필수 |
| clbPlanGroup | UsrCheckedList | "Plan Group" (lblPlanGroup) | 59 | 181x21 | 다중 선택 콤보 |
| clbSite | UsrCheckedList | "SCM Site" (lblSite) | 57 | 184x21 | 다중 선택 콤보 |
| cboStage | UsrComboBox | "Stage" (lblStage) | 37 | 211x20 | 단일 선택 콤보 |
| txtItemId | UsrMultiLineEditor | "Model" (lblItemId) | 39 | 184x21 | 여러 줄 입력 |
| btnItemId | UsrButton | "layoutControlItem1" (lblItemIdButton) | 40 | 35x24 | Model 선택 팝업 버튼. 라벨 표시 여부 확인 필요 |
| cboValid | UsrComboBox | "Valid" (lblValid) | 36 | 101x20 | Y/N 콤보 (biz:CommonData.YesOrNo) |
| dCalendar | UsrDateRangePicker3 | "Period*" (lblPeriod) | 41 | 210x22 | 기간 선택, 필수 |
| usrButton1 | UsrButton | 없음 | 56 | 75x23 | 부모 없음. 사용 여부 확인 필요 |
| pnlCondition | UsrConditionPanel | 없음 | 55 | 1415x75 | 조회조건 영역, UsrPanelType HidePanel |
| usrLayoutControl2 | UsrLayoutControl | 없음 | 35 | 1415x75 | 조회조건 레이아웃 |
| spdMain / spdMain_Sheet1 | FpSpread / SheetView | 없음 | 34 / 33 | 1415x574 | Wijmo FlexGrid 1개 |

빈 칸 EmptySpaceItem 6개 (emptySpaceItem2~7) 는 배치용임.

## 2. 화면 배치

- SplitContainer 없음.
- pnlCondition Dock Top (높이 75), spdMain Dock Fill (높이 574).
- 상하 배치: 조회조건 75 / Grid 574. 비율 11.6% / 88.4%.
- 좌우 분할 없음.

## 3. 시트별 Grid 컬럼: Demand Exception

연결 규칙: META+코드연결. 메타 SCM_MST_SHEET_COLUMNS 16행, 코드 시트 이름 DEMAND EXCEPTION.

| No | 컬럼 | 라벨 | 출처 | 40~EE_UC 14개 division |
|---:|---|---|---|---|
| 1 | DIVISION_ID | Division* | META | 기본 |
| 2 | OPMZ_PLAN_GR_ID | Plan Group* | META | 기본 |
| 3 | SCM_SITE_ID | SCM site* | META | 기본 |
| 4 | STAGE | Stage* | META | 기본 |
| 5 | ITEM_ID | Model* | META | 기본 |
| 6 | MODEL_TYPE_CD | Type | META | 숨김 |
| 7 | FROM_YYYYMMDD | Valid From* | META | 기본 |
| 8 | TO_YYYYMMDD | Valid To* | META | 기본 |
| 9 | STOCK_EXCEPTION | Stock Exception | META | 기본 |
| 10 | VALID_YN | Valid | META | 기본 |
| 11 | VALUE_DESCRIPTION | Description | META | 기본 |
| 12 | PRE_KEY_VALUES | PRE_KEY_VALUES | META | 기본 |
| 13 | CREATED_BY | Create By | META | 기본 |
| 14 | CREATION_DATE | Creation Date | META | 기본 |
| 15 | LAST_UPDATED_BY | Last Update By | META | 기본 |
| 16 | LAST_UPDATE_DATE | Last Update Date | META | 기본 |

- 컬럼 순서는 grid_effective.csv 행 순서와 다름. 표 순서는 업무 키 기준으로 놓았고 메타 COLUMN_SEQ 값은 Fact Pack 에 없어 확인 필요.
- 표시 컬럼 15개, 14개 division 같음.
- 코드 하드코딩 컬럼 없음. 코드 변경은 ColumnHeader 스타일 4건 (Designer.cs:101~104).
- 셀 유형 (CELL_CONTROL_OBJECT_TYPE_CODE), 콤보 데이터 (CELL_COMBO_DATA_TYPE), 폭, 정렬 값은 Fact Pack 에 없음. 확인 필요.
- Plan Group 셀은 붙여넣기 때 이름을 CODE 로 바꿈 (SpdMain_ClipboardPasted:1077). 셀 표시값 NAME, 저장값 CODE 임.
- PRE_KEY_VALUES 는 수정 전 키 보관용 이름임. 메타상 표시라 실제 화면 표시 여부 확인 필요.

## 4. 시트 연결 규칙

| 시트 | 메타 SHEET_NAME | 코드 시트 이름 | 생성 | 메타 적용 |
|---|---|---|---|---|
| Demand Exception | Demand Exception | DEMAND EXCEPTION (SpdSheet.shtMain) | AddSheet CreateSpread:296 | SetSheetHeaderColumnSCP InitSpread:321 |

시트 1개, 하위 시트, 시트 간 연결 없음.

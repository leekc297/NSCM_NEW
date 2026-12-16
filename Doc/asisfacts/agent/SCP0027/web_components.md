# SCP0027 화면 구성 매핑

## 1. 컨트롤 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 후보 |
|---|---|---|---|---|
| clbDivision | UsrCheckedList | "Division" | 140x21 | 다중 선택 콤보 (Wijmo MultiSelect) |
| clbPlantSite | UsrCheckedList | "Plant Site" | 161x21 | 다중 선택 콤보 (Wijmo MultiSelect) |
| cboOperationGroup | UsrCombo | "Operation Group" | 84x20 | 콤보 (Wijmo ComboBox) |
| txtItemId | TextBox | "Model" | 189x20 | 텍스트 입력 |
| btnItemId | UsrButton | 라벨 없음 | 39x25 | 검색 팝업 버튼 |
| cboValid | UsrComboBox | "Valid" | 67x20 | 콤보 (YesOrNo) |
| spdMain | FpSpread | 해당 없음 | 1093x526 | Wijmo FlexGrid |
| usrConditionPanel1 | UsrConditionPanel (HidePanel) | 해당 없음 | 1093x48 | 조회조건 영역 |
| imageList1 | ImageList | 해당 없음 | 해당 없음 | 대상 아님 |

- 조회조건 순서는 LayoutControlItem 좌표가 Fact Pack 에 없어 확인 필요.
- emptySpaceItem1 (107x29)은 빈 칸임.

## 2. 화면 배치

- SplitContainer 0개. Dock 으로 배치함.
- usrConditionPanel1 Dock Top 높이 48, spdMain Dock Fill 높이 526. 상/하 비율 48:526 (약 8:92).
- 좌/우 분할 없음.
- usrLayoutControl1 (Dock Fill, 657x184) 부모 미기재. 화면 표시 여부 확인 필요.

## 3. 시트별 Grid 컬럼

시트 `Main`. 메타 SCM_MST_SHEET_COLUMNS 기준, 코드 추가 컬럼 0개. 14개 division 표시가 같음.

| 컬럼 | 라벨 | 표시 |
|---|---|---|
| DIVISION_ID | Division* | 기본 |
| PLANT_SITE_ID | Plant Site* | 기본 |
| ITEM_ID | Model* | 기본 |
| NICK_NAME | Nick Name | 기본 |
| OPERATION_GROUP_NAME | Operation Group | 기본 |
| PRIORITY | Priority* | 기본 |
| FROM_YYYYMMDD | FROM* | 기본 |
| TO_YYYYMMDD | TO* | 기본 |
| VALID_YN | Valid* | 기본 |
| TACT_TIME_FLAG | Tact Time Flag | 기본 |
| CREATED_BY | Created By | 기본 |
| CREATION_DATE | Creation Date | 기본 |
| LAST_UPDATED_BY | Last Updated By | 기본 |
| LAST_UPDATE_DATE | Last Update Date | 기본 |
| ACTION_FLAG_DIV | ACTION_FLAG_DIV | 숨김 |
| IS_PASS_N1 ~ IS_PASS_N7 | N1 ~ N7 | 숨김 (7개) |
| OPERATION_GROUP | OPERATION_GROUP | 숨김 |
| ORG_FROM_YYYYMMDD | ORG_FROM_YYYYMMDD | 숨김 |
| ORG_TO_YYYYMMDD | ORG_TO_YYYYMMDD | 숨김 |
| ORG_VALID_YN | ORG_VALID_YN | 숨김 |
| PLANT_SITE_ID_B | PLANT_SITE_ID_B | 숨김 |
| PRIORITY_SEQ | priority seq | 숨김 |
| PROJECT_CODE | Project | 숨김 |
| ROW_COLOR_INDEX | ROW_COLOR_INDEX | 숨김 |
| SCM_SITE_ID | Sales Site Code | 숨김 |

- 컬럼 표시 순서는 grid_effective 가 알파벳순이라 메타 순서 확인 필요.
- 셀 편집 유형은 CELL_CONTROL_OBJECT_TYPE_CODE 값이 Fact Pack 에 없어 확인 필요. 코드로 확인한 콤보 셀은 DIVISION_ID (InsertRow:554), PLANT_SITE_ID (SpdMain_CellClick:1026, RefreshPlantSiteForSpread:792)임.
- 컬럼 헤더 코드 설정: 정렬 General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced (Designer.cs 354~357줄).

## 4. 시트 연결 규칙

- `Main` 연결 규칙 META+코드연결. CreateSpread:330 AddSheet 인자 원문 `spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 1 ¦ 1 ¦ 30`.
- 시트 1개라 시트 사이 연결 없음.
- PLANT_SITE_ID 콤보 목록은 같은 행 DIVISION_ID 값으로 거름. division 빈값이면 빈 목록 (SpdMain_CellClick:1026).

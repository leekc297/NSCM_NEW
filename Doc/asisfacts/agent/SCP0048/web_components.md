# SCP0048 웹 컴포넌트 매핑

## 1. 메인 화면 조건 컨트롤

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 컴포넌트 |
|---|---|---|---|---|
| clbDivision | UsrCheckedList | "Division" | 140x21 | Wijmo MultiSelect |
| clbPlantSite | UsrCheckedList | "Plant Site" | 161x21 | Wijmo MultiSelect |
| cboOperationGroup | UsrCombo | "Operation Group" | 84x20 | Wijmo ComboBox |
| cboValid | UsrComboBox | "Valid" | 67x20 | Wijmo ComboBox (YesOrNo) |
| txtItemId | TextBox | "Model" | 189x20 | 텍스트 입력 |
| btnItemId | UsrButton | 라벨 없음 (layoutControlItem11) | 39x25 | 팝업 열기 버튼 |
| spdMain | FpSpread | 없음 | 1093x526 | Wijmo FlexGrid |

## 2. 팝업 (SCP0048_ItembyDivisionPopupEx) 컨트롤

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | 초기 Enabled | TO-BE 컴포넌트 |
|---|---|---|---|---|---|
| clbDivision | UsrCheckedList | "Division" | 263x21 | false | Wijmo MultiSelect |
| clbScmSite | UsrCheckedList | "Sales Site" | 250x21 | false | Wijmo MultiSelect |
| clbTeam | UsrCheckedList | 확인 필요 (LayoutControlItem 이름 Team, Text 미추출) | 376x21 | false | Wijmo MultiSelect |
| clbEndCustomer | UsrCheckedList | "End Customer" | 284x21 | false | Wijmo MultiSelect |
| txtProject | UsrMultiLineEditor | "Project" | 368x21 | true | 여러 줄 입력 |
| txtItemID | TextBox | "Model" | 331x20 | 확인 필요 | 텍스트 입력, Enter 조회 |
| btnButtonList | UsrButtonList | 라벨 없음 (layoutControlItem1) | 239x20 | 확인 필요 | 버튼 묶음 |
| spdMain | FpSpread | 없음 | 1384x405 | | Wijmo FlexGrid |

## 3. 화면 배치

SplitContainer 없음. 조건 패널 Dock Top, Grid Dock Fill 구조임.

| 폼 | 조건 패널 (usrConditionPanel1) | Grid (spdMain) | 상/하 비율 |
|---|---|---|---|
| 메인 | 1093x48, HidePanel | 1093x526 | 상 8.4%, 하 91.6% |
| 팝업 | 1384x65, HidePanel | 1384x405 | 상 13.8%, 하 86.2% |

- 메인 조건 줄 layoutControlGroup2 1093x49. 항목 폭: Plant Site 222, btnItemId 43, Valid 101, 빈 칸 107, Operation Group 184, Model 228, Division 188.
- 팝업 조건 영역 layoutControlGroup2 1384x78, 2줄. 1줄 Division 319, Sales Site 319, Team 424 순서와 2줄 배치는 Location 미추출이라 확인 필요.

## 4. Grid 컬럼 (Main 시트)

출처: grid_effective.csv. 14개 division 표시값 같음.

| 순번 | 컬럼 | 라벨 원문 | 표시 | 코드 처리 |
|---:|---|---|---|---|
| 1 | DIVISION_ID | Division* | 기본 | InsertRow:453 콤보 (BLUtils.GetDivisionWithoutEE) |
| 2 | SCM_SITE_ID | Sales Site Code | 기본 | |
| 3 | PROJECT_CODE | Project | 기본 | |
| 4 | ITEM_ID | Model* | 기본 | spdMain_Change:863 nick_name 조회, 872 PLANT_SITE_ID 콤보 재설정 |
| 5 | NICK_NAME | Nick Name | 기본 | 값 설정 위치 확인 필요 |
| 6 | PLANT_SITE_ID | Plant Site* | 기본 | 콤보 (712, 872, 926, 976, 995) |
| 7 | PRIORITY | Priority* | 기본 | |
| 8 | FROM_YYYYMMDD | FROM* | 기본 | |
| 9 | TO_YYYYMMDD | TO* | 기본 | |
| 10 | VALID_YN | Valid* | 기본 | |
| 11 | CREATED_BY | Created By | 기본 | |
| 12 | CREATION_DATE | Creation Date | 기본 | |
| 13 | LAST_UPDATED_BY | Last Updated By | 기본 | |
| 14 | LAST_UPDATE_DATE | Last Update Date | 기본 | |
| 15 | ACTION_FLAG_DIV | ACTION_FLAG_DIV | 숨김 | |
| 16~22 | IS_PASS_N1 ~ IS_PASS_N7 | N1 ~ N7 | 숨김 | |
| 23 | OPERATION_GROUP | OPERATION_GROUP | 숨김 | |
| 24 | OPERATION_GROUP_NAME | Operation Group | 숨김 | |
| 25 | ORG_FROM_YYYYMMDD | ORG_FROM_YYYYMMDD | 숨김 | |
| 26 | ORG_TO_YYYYMMDD | ORG_TO_YYYYMMDD | 숨김 | |
| 27 | ORG_VALID_YN | ORG_VALID_YN | 숨김 | |
| 28 | PLANT_SITE_ID_B | PLANT_SITE_ID_B | 숨김 | |
| 29 | PRIORITY_SEQ | priority seq | 숨김 | |
| 30 | ROW_COLOR_INDEX | ROW_COLOR_INDEX | 숨김 | |
| 31 | TACT_TIME_FLAG | Tact Time Flag | 숨김 | |

- 컬럼 순서는 SORT_ORDER_NO 미추출이라 위 순번은 확인 필요. 표시 14개, 숨김 17개, 합계 31개.
- 컬럼 폭, 정렬, 잠금, 셀 유형은 SCM_MST_SHEET_COLUMNS 의 COLUMN_WIDTH, HORIZONTAL_ALIGN_CODE, FIXED_FLAG, CELL_CONTROL_OBJECT_TYPE_CODE 를 따름. 값은 dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv 확인 필요.
- 헤더 스타일: HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red (Designer 406~409).

### 4-1. ItemPopup 시트 (팝업)

- DM0000_GET_COMMON_SPREAD_TITLE 결과로 CreateSheetHeaderColumn(269) 생성함. 컬럼 목록은 grid_effective 에 없음, 확인 필요.

## 5. 시트 연결 규칙

| 시트 | 연결 규칙 | 근거 |
|---|---|---|
| Main | META+코드연결 | CreateSpread:206 AddSheet "Main", InitSpread:217 SetSheetHeaderColumn |
| ItemPopup | 코드 생성, 메타 행 미확인 | CreateSpread:258 AddSheet "ItemPopup", InitSpread:269 CreateSheetHeaderColumn |

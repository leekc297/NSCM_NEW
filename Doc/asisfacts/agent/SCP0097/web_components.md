# SCP0097 웹 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 (Designer) | TO-BE 컴포넌트 후보 | 비고 |
|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | 1267x38, Dock Top | 조회조건 영역 | UsrPanelType HidePanel |
| cboDivision | UsrCombo | "Division*" | 163x20 (항목 218x25) | Wijmo ComboBox | 라벨에 * 표시 있음. 목록 원천 확인 필요 |
| txtParentID | UsrMultiLineEditor | "Parent Item" | 175x21 (항목 250x25) | 여러 줄 입력 컴포넌트 | 다건 입력 처리 방식 확인 필요 |
| txtChildID | UsrMultiLineEditor | "Child Item" | 186x21 (항목 250x25) | 여러 줄 입력 컴포넌트 | 다건 입력 처리 방식 확인 필요 |
| emptySpaceItem2, 6, 7 | EmptySpaceItem | 없음 | 10x25, 11x25, 508x25 | 여백 | |
| spdMain | FpSpread | 없음 | 1267x536, Dock Fill | Wijmo FlexGrid | 시트 SCP BOM Elec |
| spdMain_Sheet1 | SheetView | 없음 | | FlexGrid 1개 | |
| spdExcept_Sheet1 | SheetView | 없음 | | 확인 필요 | 코드 사용처 미확인 |
| usrLayoutControl1 | UsrLayoutControl | 없음 | 657x184, Dock Fill | 확인 필요 | parent 값 없음 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 1267x38, Dock Fill | 조회조건 행 레이아웃 | 부모 usrConditionPanel1 |
| layoutControlGroup2 | LayoutControlGroup | 없음 | 1267x45 | 조회조건 행 그룹 | |

## 2. 화면 배치

- props.csv 에 SplitContainer 없음. 분할 비율 지정 없음.
- 상단: usrConditionPanel1 Dock Top, 높이 38.
- 하단: spdMain Dock Fill, 높이 536.
- Designer 크기 기준 상하 높이 비율 38 : 536 (약 6.6% : 93.4%) 임. Grid 영역이 남은 높이를 채움.
- 조회조건 행 가로 순서: Division*(218) → Parent Item(250) → Child Item(250) → 여백. 여백 3개(10, 11, 508)의 배치 순서는 확인 필요.

## 3. 시트별 Grid 컬럼

시트: SCP BOM Elec (grid_effective 기준 13컬럼, 출처 META 13건, 코드 추가 0건)

| 컬럼 | 라벨 | 출처 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| DIVISION_ID | Division | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| PARENT_ITEM_ID | Parent Item | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| PARENT_ITEM_NAME | Parent Item Name | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| CHILD_ITEM_ID | Child Item | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| CHILD_ITEM_NAME | Child Item Name | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| ELECTRODE_TYPE | Electrode Type | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| USAGE | Usage | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| SCP_YN | SCP YN | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| STOCK_SUM | STOCK SUM | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| CREATED_BY | Created By | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| CREATION_DATE | Creation Date | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| LAST_UPDATED_BY | Last Updated By | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |
| LAST_UPDATE_DATE | Last Update Date | META | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 | 기본 |

- 표 행 순서는 Fact Pack 정렬과 무관하게 업무 묶음으로 나열함. 메타 표시 순서는 확인 필요.
- 컬럼별 폭(COLUMN_WIDTH), 정렬(HORIZONTAL_ALIGN_CODE), 셀 유형(CELL_CONTROL_OBJECT_TYPE_CODE), 고정(FIXED_FLAG), 대문자(UPPERCASE_APPLY_FLAG) 값은 Fact Pack 에 없음, 확인 필요.
- 메타 규칙: DIVISION_ID 빈값 = 전체 division, VISIBLE_FLAG, VALID_YN = 'Y' 행만 표시, USER_SELECTABLE_FLAG 'N' = 필수, DEFAULT_FLAG 'Y' = 기본.
- 코드 하드코딩 컬럼 0건. 코드 변경은 Designer.cs:325~328 헤더 스타일 4건(HorizontalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced, VerticalAlignment General)만 있음.
- division별 표시 차이 없음. 14개 division 13컬럼 동일함.

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 근거 |
|---|---|---|
| SCP BOM Elec | META+코드연결 | CreateSpread:176 AddSheet, SetSpreadInit:195~197 SetSheetHeaderColumn, FindData_Main:292 ChangeSheet, SpdMain_ActiveSheetChanged:499~500 ChangeSheet, ChangeActiveSheet |

- 시트 1개라 시트 간 연결(마스터, 디테일) 없음.
- 헤더 행 수 1 (SetSheetHeaderColumn 두 번째 인자).

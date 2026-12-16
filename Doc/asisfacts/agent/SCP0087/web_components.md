# SCP0087 웹 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 후보 |
|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | 2055x50, HidePanel | 조회조건 영역 (접기 지원) |
| txtClassId | TextBox | "Class ID" (layoutClassId) | 145x23, 항목 210x26 | 텍스트 입력 |
| txtClassName | TextBox | "Class Name" (layoutClassName) | 146x23, 항목 232x26 | 텍스트 입력 |
| cboUseFlag | UsrComboBox | "Use Flag" (layoutControlItem6) | 80x23, 항목 147x26 | Wijmo ComboBox, YesOrNo 코드 바인딩 |
| spdMain / spdMain_Sheet1 | FpSpread / SheetView | 시트 MDM Class Master | 2055x691 | Wijmo FlexGrid, 헤더 2행 |
| emptySpaceItem1 | EmptySpaceItem | 없음 | 1440x26 | 조회조건 줄 여백 |
| emptySpaceItem6 | EmptySpaceItem | 없음 | 90x10 | 여백 |
| usrLayoutControl1, layoutControlGroup1 | UsrLayoutControl, LayoutControlGroup | 없음 | 657x184 | 배치 위치 확인 필요 |
| usrLayoutControl2, layoutControlGroup2 | UsrLayoutControl, LayoutControlGroup | 없음 | 2055x50, 2055x52 | 조회조건 레이아웃 |
| imageList1 | ImageList | 없음 | 없음 | 대응 없음 |

조회조건 항목의 좌우 순서는 props.csv 에 Location 이 없어 확인 필요. designer.cs 정의 순서는 Class ID(168), Class Name(184), Use Flag(209)임.

## 2. 화면 배치

| 영역 | 컨트롤 | Dock | 높이 | 비율 |
|---|---|---|---:|---:|
| 상 | usrConditionPanel1 | Top | 50 | 6.7% |
| 하 | spdMain | Fill | 691 | 93.3% |

SplitContainer 없음. 좌우 분할 없음. 비율은 높이 50 : 691 기준 계산함.

## 3. 시트별 Grid 컬럼

### MDM Class Master

- 연결 규칙: META+코드연결
- 컬럼 출처: SCM_MST_SHEET_COLUMNS 23행, 코드 하드코딩 0건
- 헤더: SetSheetHeaderColumn 헤더 2행 (InitSpread:129)
- division 14개 (40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 23컬럼 같음

| 컬럼 | 라벨 원문 | 출처 | division 표시 |
|---|---|---|---|
| CLASS_ID | Class ID | META | 14개 기본 |
| CLASS_NAME | Class Name | META | 14개 기본 |
| ITEM_TYPE | Item Type | META | 14개 기본 |
| LEVEL | Level | META | 14개 기본 |
| LEVEL_1_ID | ID | META | 14개 기본 |
| LEVEL_1_CODE | Code | META | 14개 기본 |
| LEVEL_1_NAME | Name | META | 14개 기본 |
| LEVEL_2_ID | ID | META | 14개 기본 |
| LEVEL_2_CODE | Code | META | 14개 기본 |
| LEVEL_2_NAME | Name | META | 14개 기본 |
| LEVEL_3_ID | ID | META | 14개 기본 |
| LEVEL_3_CODE | Code | META | 14개 기본 |
| LEVEL_3_NAME | Name | META | 14개 기본 |
| LEVEL_4_ID | ID | META | 14개 기본 |
| LEVEL_4_CODE | Code | META | 14개 기본 |
| LEVEL_4_NAME | Name | META | 14개 기본 |
| PROCESS_GROUP | Process Group | META | 14개 기본 |
| PROCESS_DETAIL | Process Detail | META | 14개 기본 |
| USE_FLAG | Use Flag | META | 14개 기본 |
| INSERT_ID | Insert ID | META | 14개 기본 |
| INSERT_TIME | Insert Time | META | 14개 기본 |
| UPDATE_ID | Update ID | META | 14개 기본 |
| UPDATE_TIME | Update Time | META | 14개 기본 |

- 표 순서는 컬럼명 묶음 기준임. 실제 표시 순서는 SCM_MST_SHEET_COLUMNS 확인 필요
- LEVEL_n 컬럼 라벨이 ID, Code, Name 으로 같음. 2행 헤더 상단 그룹 라벨 확인 필요
- 컬럼 폭, 정렬, 편집 여부, 콤보 타입은 메타 컬럼 COLUMN_WIDTH, HORIZONTAL_ALIGN_CODE, CELL_CONTROL_OBJECT_TYPE_CODE, CELL_COMBO_DATA_TYPE 값 확인 필요
- 저장 시 읽는 컬럼은 CLASS_ID, ITEM_TYPE, PROCESS_GROUP, PROCESS_DETAIL, USE_FLAG 5개임 (SaveData_Main:298~302)
- 헤더 스타일: HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced (designer.cs:245~248)

## 4. 시트 연결 규칙

| 시트 | 생성 | 전환 | 메타 연결 |
|---|---|---|---|
| MDM Class Master | AddSheet CreateSpread:118 | ChangeSheet CreateSpread:121, FindData_Main:201 | SetSheetHeaderColumn InitSpread:129 |

시트 1개. 시트 간 마스터-상세 연결 없음.

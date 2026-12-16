# SCP0124 화면 구성 (React, Wijmo 매핑)

## 1. 컨트롤 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 (컨트롤 / 항목) | TO-BE 후보 | 비고 |
|---|---|---|---|---|---|
| cboDivision | UsrCombo | 미추출 (LayoutControlItem 이름 Division) | 141x20 / 189x28 | Wijmo ComboBox | 변경 시 `ClbDivision_SelectedIndexChanged` 실행함 |
| dCalendar | UsrDateRangePicker3 | "Period*" | 230x22 / 280x28 | 기간 범위 입력 (InputDate 2개) | 라벨 * 표시로 필수 조건임 |
| clbPlant | UsrCheckedList2 | "Plant" | 164x21 / 200x28 | Wijmo MultiSelect | 체크 목록 |
| cboPlanGroup | UsrComboBox | "Plan Group" | 132x20 / 200x28 | Wijmo ComboBox | 변경 시 `CboPlanGroup_SelectedIndexChanged` 실행함 |
| cboCompleted | UsrComboBox | "Completed" | 26x20 / 94x28 | Wijmo ComboBox | YesOrNo 바인딩 대상 후보. 확인 필요 |
| usrConditionPanel1 | UsrConditionPanel | 없음 | 1093x43 | 조회조건 영역 | Dock Top, PanelType HidePanel |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 1093x43 | 조회조건 배치 | Dock Fill, 부모 usrConditionPanel1 |
| emptySpaceItem1 | EmptySpaceItem | 없음 | 110x49 | 여백 | 없음 |
| spdMain | FpSpread | 없음 | 1093x531 | Wijmo FlexGrid | Dock Fill, 시트 1개 |
| spdMain_Sheet1 | SheetView | 없음 | 없음 | FlexGrid 데이터 영역 | 코드에서 "Plan Group Dashboard" 시트로 생성함 |
| usrLayoutControl1, layoutControlGroup1 | UsrLayoutControl, LayoutControlGroup | 없음 | 657x184 | 확인 필요 | 부모 컨트롤 미추출 |

## 2. 화면 배치

- SplitContainer 없음. Orientation, SplitterDistance 속성 0건
- 상단: usrConditionPanel1 (Dock Top, 높이 43)
- 하단: spdMain (Dock Fill, 높이 531)
- 상/하 높이 비율 43 : 531 (7.5% : 92.5%, Designer 기준 높이 합 574)
- 조회조건 항목 폭 합계: Period 280, Division 189, Plant 200, Plan Group 200, Completed 94
- 조회조건 항목 좌우 순서는 Fact Pack 에 Location 없음. 확인 필요

## 3. 시트별 Grid 컬럼

### Plan Group Dashboard

- 구성 방식: META(프레임워크) (+코드 표시/라벨 변경)
- 메타: SCM_MST_SHEET_COLUMNS, PROGRAM_ID SCP0124, 13행
- 헤더 행 수 1, 전체 체크 컬럼 없음 (SetSheetHeaderColumnSCP 인자 chkAll=false)
- 코드 하드코딩 컬럼 0건

| 컬럼 | 라벨 원문 | 출처 | 14개 division 표시 |
|---|---|---|---|
| COMPLETED_YN | Completed | META | 기본 |
| DIVISION_ID | Div. | META | 기본 |
| FP_TARGET_YN | FP Target Y/N | META | 기본 |
| LAST_UPDATE_DATE | Update time | META | 기본 |
| LAST_UPDATED_BY | Update User | META | 기본 |
| OPMZ_ACTV_CD | Actv CD | META | 기본 |
| OPMZ_ACTV_NAME | Progress Status | META | 기본 |
| OPMZ_PLAN_GR_ID | Plan Group ID | META | 기본 |
| OPMZ_PLAN_GR_NAME | Plan Group | META | 기본 |
| OPMZ_PLAN_ID | Plan ID | META | 기본 |
| OPMZ_PRS_CD | Process CD | META | 기본 |
| OWNER | Owner | META | 기본 |
| PLAN_START_YYYYMMDD | Plan Date | META | 기본 |

- 컬럼 순서는 grid_effective.csv 정렬 순서임. 메타 표시 순서 컬럼 값은 Fact Pack 에 없음. 확인 필요
- COLUMN_WIDTH, HORIZONTAL_ALIGN_CODE, FIXED_FLAG, CELL_CONTROL_OBJECT_TYPE_CODE 값은 dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv 에서 확인 필요

### Division별 표시 차이

| division | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 표시 컬럼 수 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 |

- division별 차이 없음

### 코드 표시 변경 (헤더 스타일)

| 줄 | 속성 | 값 |
|---:|---|---|
| 376 | HorizontalAlignment | CellHorizontalAlignment.General |
| 377 | NoteIndicatorColor | Color.Red |
| 378 | Parent | "ColumnHeaderDefaultEnhanced" |
| 379 | VerticalAlignment | CellVerticalAlignment.General |

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 코드 사용 지점 |
|---|---|---|
| Plan Group Dashboard | META+코드연결 | CreateSpread:240 AddSheet, InitSpread:253 ChangeActiveSheet, SetSpreadInit:260~264 sheetName.Equals("Plan Group Dashboard") 조건에서 헤더 생성, FindData_Main:299 ChangeSheet |

- 시트 1개, 시트 간 연동(마스터, 디테일) 없음

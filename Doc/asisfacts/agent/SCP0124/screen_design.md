# SCP0124 Plan Group Dashboard 화면설계서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0124 |
| 화면명 | Plan Group Dashboard |
| 폼 Text | "SCP0124_PlanGroupDashboard" (Designer.cs:411) |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1행) |
| 화면 유형 | 조회 전용 |

## 2. 화면 레이아웃

SplitContainer 없음. props.csv 에 Orientation, SplitterDistance 0건. Dock 속성과 controls.csv parent 체인으로 그림.

```
this (SCP0124_PlanGroupDashboard)
├─ usrConditionPanel1  [Dock Top, 1093x43, HidePanel]        상단 7.5% (43/574)
│   └─ usrLayoutControl2  [Dock Fill, 1093x43]
│       ├─ Division            189x28 → cboDivision   141x20
│       ├─ layoutControlItem6  280x28 → dCalendar     230x22  "Period*"
│       ├─ layoutControlItem3  200x28 → clbPlant      164x21  "Plant"
│       ├─ layoutControlItem9  200x28 → cboPlanGroup  132x20  "Plan Group"
│       ├─ layoutControlItem2   94x28 → cboCompleted   26x20  "Completed"
│       └─ emptySpaceItem1     110x49
└─ spdMain  [Dock Fill, 1093x531]                             하단 92.5% (531/574)
    └─ spdMain_Sheet1 → 시트 "Plan Group Dashboard"

parent 미추출: usrLayoutControl1 [Dock Fill, 657x184], layoutControlGroup1 657x184
```

| 영역 | 내용 |
|---|---|
| 조회조건 | usrConditionPanel1 안 5개 항목. 좌우 순서는 Location 미추출, 확인 필요 |
| 버튼 | 프레임워크 FindButton (조회) |
| 그리드 | spdMain, 시트 1개 |
| 팝업 | 없음 |

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨 | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrLayoutControl1 | UsrLayoutControl | 없음 | 없음 | 해당없음 | 없음 | 확인 필요 (parent 미추출) |
| usrConditionPanel1 | UsrConditionPanel | 없음 | 없음 | 해당없음 | 없음 | 조회조건 영역 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 없음 | 해당없음 | 없음 | 조회조건 배치 |
| cboDivision | UsrCombo | 미추출 (항목 이름 Division) | 확인 필요 | 확인 필요 | SelectedIndexChanged → ClbDivision_SelectedIndexChanged | Wijmo ComboBox |
| dCalendar | UsrDateRangePicker3 | "Period*" | 확인 필요 | 필수 (라벨 *) | 없음 | InputDate 2개 기간 입력 |
| clbPlant | UsrCheckedList2 | "Plant" | 확인 필요 | 확인 필요 | 없음 | Wijmo MultiSelect |
| cboPlanGroup | UsrComboBox | "Plan Group" | 확인 필요 | 확인 필요 | SelectedIndexChanged → CboPlanGroup_SelectedIndexChanged | Wijmo ComboBox |
| cboCompleted | UsrComboBox | "Completed" | 확인 필요 | 확인 필요 | 없음 | Wijmo ComboBox |
| spdMain | FpSpread | 없음 | 시트 1개 | 해당없음 | 없음 | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | 코드에서 "Plan Group Dashboard" 로 생성 | 해당없음 | 없음 | FlexGrid 데이터 영역 |

## 4. 그리드 명세

### Plan Group Dashboard

| 항목 | 값 |
|---|---|
| 구성 방식 | META(프레임워크) + 코드 표시 변경 |
| 메타 | SCM_MST_SHEET_COLUMNS, PROGRAM_ID SCP0124, 13행 |
| 헤더 생성 | SetSpreadInit:264 SetSheetHeaderColumnSCP(siObj, 1, false, "") |
| 헤더 행 수 | 1 |
| 전체 체크 | 없음 (chkAll=false) |
| 코드 하드코딩 컬럼 | 0건 |

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| COMPLETED_YN | Completed | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| DIVISION_ID | Div. | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| FP_TARGET_YN | FP Target Y/N | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| LAST_UPDATE_DATE | Update time | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| LAST_UPDATED_BY | Update User | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| OPMZ_ACTV_CD | Actv CD | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| OPMZ_ACTV_NAME | Progress Status | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| OPMZ_PLAN_GR_ID | Plan Group ID | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| OPMZ_PLAN_GR_NAME | Plan Group | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| OPMZ_PLAN_ID | Plan ID | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| OPMZ_PRS_CD | Process CD | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| OWNER | Owner | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| PLAN_START_YYYYMMDD | Plan Date | 확인 필요 | META | 14개 division 기본 | 확인 필요 |

- 컬럼 순서는 grid_effective.csv 정렬 순서임. 표시 순서, COLUMN_WIDTH, HORIZONTAL_ALIGN_CODE, FIXED_FLAG, CELL_CONTROL_OBJECT_TYPE_CODE 값은 dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv 확인 필요
- 저장 엔드포인트 0건. 편집 가능 여부는 메타 값 확인 필요

| 줄 | 헤더 스타일 속성 | 값 |
|---:|---|---|
| 376 | HorizontalAlignment | CellHorizontalAlignment.General |
| 377 | NoteIndicatorColor | Color.Red |
| 378 | Parent | "ColumnHeaderDefaultEnhanced" |
| 379 | VerticalAlignment | CellVerticalAlignment.General |

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 Load | Form_Load | InitControls:135 콤보 바인딩, CreateSpread:240 시트 생성, SetSpreadInit:264 헤더 생성 | `biz:CommonData.YesOrNo` | 콤보 CODE, NAME 채움. 대상 cboCompleted 후보, 확인 필요 |
| cboDivision SelectedIndexChanged | ClbDivision_SelectedIndexChanged | 본문 미확인 | `SCP.SCP0121_GET_SEARCH_INFO` 후보, 확인 필요 | 확인 필요 |
| cboPlanGroup SelectedIndexChanged | CboPlanGroup_SelectedIndexChanged | 본문 미확인 | 확인 필요 | 확인 필요 |
| 조회 (FindButton) | FindData_Main | GetCheckedListValue:301, 304 로 CODE 연결, ChangeSheet:299 | `SCP.SCP0124_GET_PLAN_GROUP_DASHBOARD` | spdMain 시트 Plan Group Dashboard 에 결과 표시 |
| 진입점 미연결 | GetSearchInfo:187 | 호출 경로 미확인 | `SCP.SCP0121_GET_SEARCH_INFO` | 확인 필요 |
| 진입점 미연결 | 필드 dtProcessCdAll:46 | 사용처 미확인 | `biz:CommonData.CommonDataList` [code=LookupCommon] | 확인 필요 |

## 6. 검증·메시지

| 대상 | 검증 | 메시지 |
|---|---|---|
| dCalendar | 라벨 "Period*" 로 필수 표시 | 원문 미추출, 확인 필요 |
| 기타 조회조건 | 미추출 | 확인 필요 |

## 7. 권한

| 항목 | 사실 |
|---|---|
| TB_FX_ProgramInfo | SCP0124 1행 |
| TB_FX_MenuItemInfo | SCP0124 1행 |
| TB_FX_GroupMenuAuth | SCP0124 3행. C/R/U/D 값 확인 필요 |
| 코드 기능 | R 1건 (FindData_Main). C, U, D 0건 |

## 8. To-Be 전환 메모

| 항목 | AS-IS | To-Be |
|---|---|---|
| 그리드 | FpSpread spdMain, SetSheetHeaderColumnSCP 메타 헤더 | Wijmo FlexGrid, SCM_MST_SHEET_COLUMNS 메타 컬럼 13행 |
| 헤더 스타일 | Designer.cs:376~379 4건 | FlexGrid 공용 헤더 스타일 |
| 기간 입력 | UsrDateRangePicker3 | InputDate 2개 |
| 체크 목록 | UsrCheckedList2, GetCheckedListValue CODE 연결 | Wijmo MultiSelect, 선택 CODE 목록 전달 |
| SP | MSSQL SP 2건 | Oracle PKG 프로시저 변환 |
| STRING_SPLIT | SCP0124_GET_PLAN_GROUP_DASHBOARD 참조 | MSSQL 키워드 금지 대상. Oracle 분리 구문으로 바꿈 |
| 임시 테이블 | #OPMZ_LAST_ACTV_CD, #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO | GTT 또는 WITH 절로 바꿈 |
| FN_CHAR_TO_DATE | MSSQL 함수 | Oracle 대응 함수 확인 필요 |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | 메뉴 위치 |
| 2 | 조회조건 좌우 순서, Division 라벨, 초기값 |
| 3 | ClbDivision_SelectedIndexChanged, CboPlanGroup_SelectedIndexChanged 처리 |
| 4 | GetSearchInfo:187, dtProcessCdAll:46 진입점 |
| 5 | 그리드 컬럼 타입, 폭, 정렬, 편집 여부 |
| 6 | usrLayoutControl1 parent, 사용 여부 |
| 7 | AddSheet 인자 1, 1, 30 의미 |

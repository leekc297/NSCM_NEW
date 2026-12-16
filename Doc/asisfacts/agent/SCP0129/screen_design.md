# SCP0129 Demand Exception 화면설계서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0129 |
| 화면명 | Demand Exception |
| 폼 Text | "Integration PSI" (Designer.cs:671). 제목 결정 확인 필요 |
| 도메인 | SCP |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1행, 값 미첨부) |
| AS-IS 파일 | SCP0129_DemandException.cs 1090줄, SCP0129_DemandException.Designer.cs 733줄 |
| 시트 | Demand Exception 1개 (코드 시트 이름 DEMAND EXCEPTION) |

## 2. 화면 레이아웃

SplitContainer 0건 (props.csv 에 Orientation, SplitterDistance 없음). Dock 2개로 상하 분할함. 분모는 pnlCondition 높이 75 + spdMain 높이 574 = 649 임. 폼 Size 는 props.csv 에 없음.

### 2-1. 분할 트리 (controls.csv parent 체인)

```
this (SCP0129_DemandException)
├─ pnlCondition      UsrConditionPanel  Dock Top   1415 x 75   11.6%  UsrPanelType HidePanel
│  └─ usrLayoutControl2  UsrLayoutControl  Dock Fill  1415 x 75  (layoutControlGroup2 1415 x 78)
│     ├─ cboDivision   UsrCombo             182 x 20   lblCombo1 "Division*"
│     ├─ clbPlanGroup  UsrCheckedList       181 x 21   lblPlanGroup "Plan Group"
│     ├─ clbSite       UsrCheckedList       184 x 21   lblSite "SCM Site"
│     ├─ cboStage      UsrComboBox          211 x 20   lblStage "Stage"
│     ├─ txtItemId     UsrMultiLineEditor   184 x 21   lblItemId "Model"
│     ├─ btnItemId     UsrButton             35 x 24   lblItemIdButton "layoutControlItem1"
│     ├─ cboValid      UsrComboBox          101 x 20   lblValid "Valid"
│     └─ dCalendar     UsrDateRangePicker3  210 x 22   lblPeriod "Period*"
└─ spdMain           FpSpread           Dock Fill  1415 x 574  88.4%
   └─ spdMain_Sheet1  SheetView  → 시트 Demand Exception
(부모 없음) usrButton1  UsrButton  75 x 23
```

### 2-2. 텍스트 와이어프레임

```
┌──────────────────────────────────────────────────────────────── 1415 ┐
│ pnlCondition / usrLayoutControl2                       높이 75 (11.6%) │
│  Division* [cboDivision ▼]   Plan Group [clbPlanGroup ▼]               │
│  SCM Site [clbSite ▼]        Stage [cboStage ▼]                        │
│  Model [txtItemId      ][btnItemId]   Valid [cboValid ▼]               │
│  Period* [dCalendar From ~ To]                                         │
├────────────────────────────────────────────────────────────────────────┤
│ spdMain / spdMain_Sheet1 : Demand Exception           높이 574 (88.4%) │
│  Division* | Plan Group* | SCM site* | Stage* | Model* | Valid From* … │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

조회조건 행, 열 배치는 LayoutControlItem 좌표가 props.csv 에 없어 미확인임. 와이어프레임의 조건 줄 배치는 확인 필요. LayoutControlItem 크기 원문은 2-3 표에 둠.

### 2-3. 조회조건 LayoutControlItem 크기

| 항목 | 연결 컨트롤 | Size | 근거 |
|---|---|---|---|
| lblCombo1 | cboDivision | 250 x 29 | props.csv:365 |
| lblPlanGroup | clbPlanGroup | 250 x 29 | props.csv:655 |
| lblSite | clbSite | 240 x 29 | props.csv:601 |
| lblStage | cboStage | 260 x 27 | props.csv:416 |
| lblItemId | txtItemId | 240 x 29 | props.csv:400 |
| lblItemIdButton | btnItemId | 39 x 28 | props.csv:473 |
| lblValid | cboValid | 150 x 58 | props.csv:487 |
| lblPeriod | dCalendar | 260 x 31 | props.csv:502 |
| emptySpaceItem2~7 | 없음 | 296x58, 10x58, 10x58, 10x58, 130x58, 39x30 | props.csv:378~462 |

### 2-4. 영역

| 영역 | 컨트롤 | 비고 |
|---|---|---|
| 조회조건 | pnlCondition, usrLayoutControl2 | HidePanel 유형 |
| 버튼 | 공통 툴바 FindButton, SaveButton, EditButton | 툴바 위치는 프레임워크 기준, Designer 에 없음 |
| 그리드 | spdMain, spdMain_Sheet1 | 시트 1개 |
| 팝업 | btnItemId_Click 이 띄우는 Model 선택 팝업 | 화면ID 확인 필요 |
| 미배치 | usrButton1 | 부모 없음, 표시 여부 확인 필요 |

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨 (Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| cboDivision | UsrCombo | "Division*" | 미확인 | Y (라벨 '*') | SelectedIndexChanged → ClbDivision_SelectedIndexChanged | Wijmo ComboBox |
| clbPlanGroup | UsrCheckedList | "Plan Group" | 미확인 | N | 없음 | Wijmo MultiSelect |
| clbSite | UsrCheckedList | "SCM Site" | 미확인 | N | 없음 | Wijmo MultiSelect |
| cboStage | UsrComboBox | "Stage" | 미확인 | N | 없음 | Wijmo ComboBox |
| txtItemId | UsrMultiLineEditor | "Model" | 미확인 | N | btnItemId_Click 이 값 넣음 | 여러 줄 입력 공용 컴포넌트 (이름 확인 필요) |
| btnItemId | UsrButton | "layoutControlItem1" | 없음 | 없음 | Click → btnItemId_Click | 팝업 호출 버튼. 라벨 표시 여부 확인 필요 |
| cboValid | UsrComboBox | "Valid" | `biz:CommonData.YesOrNo` 목록, 선택값 미확인 | N | Form_Load (InitControls:174) | Wijmo ComboBox |
| dCalendar | UsrDateRangePicker3 | "Period*" | 미확인 | Y (라벨 '*') | 없음 | 기간 선택 공용 컴포넌트 |
| pnlCondition | UsrConditionPanel | 없음 | HidePanel | 없음 | 없음 | 조회조건 접기 패널 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 없음 | 없음 | 없음 | 조회조건 레이아웃 |
| usrButton1 | UsrButton | 미추출 | 없음 | 없음 | 없음 | 미사용 후보. 확인 필요 |
| spdMain | FpSpread | 없음 | 없음 | 없음 | TopChange → SpdMain_TopChange, CellClick → spdMain_CellClick, CellDoubleClick → SpdMain_CellDoubleClick, ClipboardPasted → SpdMain_ClipboardPasted | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | 시트 Demand Exception | 없음 | 없음 | FlexGrid 1개로 통합 |

## 4. 그리드 명세

### 4-1. 시트 Demand Exception

| 항목 | 값 |
|---|---|
| 연결 규칙 | META+코드연결 |
| 생성 | AddSheet(spdMain, SpdSheet.shtMain, SpdSheet.shtMain, 1, 1, 35) CreateSpread:296. 인자 1, 1, 35 의미 미확인 |
| 메타 적용 | SetSheetHeaderColumnSCP(siMain, 1, false, "") InitSpread:321. 헤더 행 1, chkAll false, datePreColumnName 빈값 |
| 메타 테이블 | SCM_MST_SHEET_COLUMNS 16행 |
| 코드 변경 | Designer.cs:101~104 ColumnHeader 스타일 4건 (HorizontalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced, VerticalAlignment General) |
| 표시 컬럼 | 15개 (14개 division 같음) |

### 4-2. 컬럼

컬럼 순서는 grid_effective.csv 행 순서임. 화면 표시 순서 (COLUMN_SEQ) 는 Fact Pack 에 없어 확인 필요. 타입은 CELL_CONTROL_OBJECT_TYPE_CODE 값이 없어 미확인임.

| No | 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---:|---|---|---|---|---|---|
| 1 | CREATED_BY | Create By | 미확인 | META | 14개 기본 | 미확인 |
| 2 | CREATION_DATE | Creation Date | 미확인 | META | 14개 기본 | 미확인 |
| 3 | DIVISION_ID | Division* | 미확인 | META | 14개 기본 | 미확인 |
| 4 | FROM_YYYYMMDD | Valid From* | 미확인 | META | 14개 기본 | 미확인 |
| 5 | ITEM_ID | Model* | 미확인 | META | 14개 기본 | 미확인 |
| 6 | LAST_UPDATE_DATE | Last Update Date | 미확인 | META | 14개 기본 | 미확인 |
| 7 | LAST_UPDATED_BY | Last Update By | 미확인 | META | 14개 기본 | 미확인 |
| 8 | MODEL_TYPE_CD | Type | 미확인 | META | 14개 숨김 | 미확인 |
| 9 | OPMZ_PLAN_GR_ID | Plan Group* | 미확인 | META | 14개 기본 | 붙여넣기 때 NAME → CODE 변환 (SpdMain_ClipboardPasted:1077) |
| 10 | PRE_KEY_VALUES | PRE_KEY_VALUES | 미확인 | META | 14개 기본 | 미확인. 표시 여부 확인 필요 |
| 11 | SCM_SITE_ID | SCM site* | 미확인 | META | 14개 기본 | 미확인 |
| 12 | STAGE | Stage* | 미확인 | META | 14개 기본 | 미확인 |
| 13 | STOCK_EXCEPTION | Stock Exception | 미확인 | META | 14개 기본 | 미확인 |
| 14 | TO_YYYYMMDD | Valid To* | 미확인 | META | 14개 기본 | 미확인 |
| 15 | VALID_YN | Valid | 미확인 | META | 14개 기본 | 미확인 |
| 16 | VALUE_DESCRIPTION | Description | 미확인 | META | 14개 기본 | 미확인 |

14개 division: 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC. HARDCODED 컬럼 0건.

## 5. 액션 명세

| 액션 | 트리거 | 핸들러, 메서드 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|---|
| 화면 열기 | this.Load | Form_Load → InitControls:174 | cboValid DataBind | `biz:CommonData.YesOrNo` | cboValid 목록 |
| 조회 | FindButton | FindData_Main | ChangeSheet (:413), 체크 목록 CODE 읽기 (:415, :417, :424) | `SCP.SCP0129_GET_DEMAND_EXCEPTION` (SP SCP0129_GET_DEMAND_EXCEPTION) | Demand Exception 시트 |
| 저장 | SaveButton | SaveData | 체크 목록 CODE 읽기 (:702) | `SCP.SCP0129_SAVE_DEMAND_EXCEPTION` (SP SCP0129_SAVE_DEMAND_EXCEPTION) | SCP_OPMZ_DEMAND_EXCEPTION, SCM_SYS_LOG_BATCH |
| 저장 뒤 검색 정보 | SaveButton | SaveData → GetSearchInfo | 호출 순서 미확인 | `SCP.SCP0128_GET_SEARCH_INFO` (SP SCP0128_GET_SEARCH_INFO) | 반영 대상 미확인 |
| 저장 뒤 재조회 | SaveButton | SaveData → FindData_Main | 재조회 | `SCP.SCP0129_GET_DEMAND_EXCEPTION` | Demand Exception 시트 |
| 수정 | EditButton | EditButton:379 | spdMain 이 null 이 아니면 GetSheetInfo | 없음 | 시트 정보 갱신 |
| 행 추가 | 확인 필요 | Insert_Row:518 | 체크 목록 CODE 읽기 | 없음 | 새 행 |
| Division 변경 | cboDivision SelectedIndexChanged | ClbDivision_SelectedIndexChanged | 본문 미추출 | 확인 필요 | 확인 필요 |
| Model 선택 | btnItemId Click | btnItemId_Click | 팝업 반환 itemId 입력 (:1061) | 없음 | txtItemId |
| 붙여넣기 | spdMain ClipboardPasted | SpdMain_ClipboardPasted | dtPlanGroup NAME 일치 행 CODE 로 변환 (:1077) | 없음 | 붙여넣은 셀 |
| 스크롤 | spdMain TopChange | SpdMain_TopChange | 본문 미추출 | 확인 필요 | 확인 필요 |
| 셀 클릭 | spdMain CellClick | spdMain_CellClick | 본문 미추출 | 확인 필요 | 확인 필요 |
| 셀 더블클릭 | spdMain CellDoubleClick | SpdMain_CellDoubleClick | 본문 미추출 | 확인 필요 | 확인 필요 |

## 6. 검증, 메시지

| No | 검증 | 근거 | 메시지 원문 |
|---|---|---|---|
| V1 | cboDivision 필수 | 라벨 "Division*" | 미확인 |
| V2 | dCalendar 필수 | 라벨 "Period*" | 미확인 |
| V3 | 그리드 '*' 컬럼 7개 필수 | grid_effective.csv 라벨 | 미확인 |
| V4 | Plan Group 붙여넣기 이름 불일치 | SpdMain_ClipboardPasted:1077 | 미확인 |
| V5 | 저장 SP 오류 반환 | SCP0129_SAVE_DEMAND_EXCEPTION | 미확인 |

검증 코드 위치와 메시지 원문은 Fact Pack 에 없음.

## 7. 권한

| 구분 | 사실 |
|---|---|
| R | FindButton → `SCP.SCP0129_GET_DEMAND_EXCEPTION` |
| C, U, D | SaveButton → `SCP.SCP0129_SAVE_DEMAND_EXCEPTION`. SP 1개가 INSERT, UPDATE, DELETE 처리함 |
| 그룹 권한 | TB_FX_GroupMenuAuth 3행. 그룹 ID, 권한 값 미확인 |
| 삭제 버튼 | 진입점 미추출. 확인 필요 |

## 8. To-Be 전환 메모

| No | AS-IS | TO-BE |
|---:|---|---|
| 1 | FpSpread spdMain, SheetView spdMain_Sheet1 | Wijmo FlexGrid 1개 |
| 2 | SetSheetHeaderColumnSCP + SCM_MST_SHEET_COLUMNS 16행 | TO-BE 컬럼 메타로 이관. MODEL_TYPE_CD 숨김 유지 |
| 3 | SpdMain_ClipboardPasted NAME → CODE 변환 | FlexGrid 붙여넣기 이벤트에서 같은 변환. Plan Group 목록 출처 확인 필요 |
| 4 | UsrCheckedList clbPlanGroup, clbSite | Wijmo MultiSelect, 값은 CODE 로 전달 |
| 5 | UsrConditionPanel HidePanel | 조회조건 접기 패널 |
| 6 | STRING_SPLIT 참조 (SCP0128_GET_SEARCH_INFO, SCP0129_GET_DEMAND_EXCEPTION) | MSSQL 함수. Oracle 19c 분할 방식으로 바꿈 |
| 7 | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조 (SCP0129_SAVE_DEMAND_EXCEPTION) | Oracle 객체 존재 여부 확인 필요 |
| 8 | dbo 스키마 메타 테이블 | Oracle 스키마 이관 대상 확인 필요 |
| 9 | 폼 Text "Integration PSI" | 화면 제목 결정 필요 |
| 10 | usrButton1 부모 없음 | 이관 제외 후보. 확인 필요 |

## 9. 미확정

| No | 항목 |
|---:|---|
| 1 | 조회조건 컨트롤 좌표, 행 배치 |
| 2 | 컬럼 표시 순서, 셀 타입, 폭, 정렬, 편집 가능 여부 |
| 3 | PRE_KEY_VALUES 표시 여부, 저장 SP 사용 방식 |
| 4 | SpdMain_TopChange, spdMain_CellClick, SpdMain_CellDoubleClick, ClbDivision_SelectedIndexChanged 처리 |
| 5 | Model 팝업 화면ID |
| 6 | Insert_Row 진입 버튼, 삭제 진입 버튼 |
| 7 | SaveButton:390 SaveData 호출 대상 |
| 8 | 검증 메시지 원문 |
| 9 | 메뉴 위치, 그룹 권한 값 |

# SCP0131 Sales Site Priority 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0131 |
| 화면명 | Sales Site Priority |
| Form Text | "SCP0131_SalesSitePriority" |
| 메뉴 위치 | 확인 필요. TB_FX_MenuItemInfo 1행 있음 |
| 시트 수 | 1개, "Sales Site Priority" |
| 그리드 구성 방식 | META(SCM_MST_SHEET_COLUMNS) 14컬럼, 코드는 헤더 스타일 4건만 변경함 |

## 2. 화면 레이아웃

SplitContainer 없음. Dock 배치로 상하 2영역임.

```
SCP0131_SalesSitePriority (this)
├─ pnlCondition        Dock=Top   1377x43   7.5%   UsrPanelType=HidePanel
│   └─ usrLayoutControl2   Dock=Fill  1377x43   Text "usrLayoutControl2"
│       └─ layoutControlGroup2   1509x49
│           ├─ lblCombo1       250x29  "Division*"          → cboDivision   211x20
│           ├─ lblItemId       240x29  "Model"              → txtItemId     199x21
│           ├─ lblItemIdButton  39x29  "layoutControlItem1" → btnItemId      35x25
│           ├─ lblValid        150x29  "Valid"              → cboValid      113x20
│           ├─ lblPeriod       260x29  "Period*"            → dCalendar     210x22
│           ├─ lblPlanGroup    250x29  "Plan Group"         → clbPlanGroup  181x21
│           ├─ lblSite         240x29  "SCM Site"           → clbSite       184x21
│           └─ emptySpaceItem1~6  10x29 각 1개, 6개
└─ spdMain             Dock=Fill  1377x531  92.5%
    └─ spdMain_Sheet1  → 시트 "Sales Site Priority"

usrLayoutControl1      Dock=Fill  657x184  parent 미추출, layoutControlGroup1 657x184
```

```
+--------------------------------------------------------------------------------------------+
| [Division* ▼][Model ____][..][Valid ▼][Period* ____~____][Plan Group ☑▼][SCM Site ☑▼]      |  43px 7.5%
+--------------------------------------------------------------------------------------------+
| spdMain : Sales Site Priority                                                              |
| Division* | Plan Group* | Model* | SCM site* | Priority* | Valid From* | Valid To* | ...     |  531px 92.5%
|                                                                                            |
+--------------------------------------------------------------------------------------------+
```

| 영역 | 컨트롤 | 비고 |
|---|---|---|
| 조회조건 | pnlCondition, usrLayoutControl2 | 1줄 배치. 항목 너비 합 1,489, layoutControlGroup2 너비 1,509 |
| 버튼 | btnItemId | 조회, 저장, 수정 버튼은 공통 툴바(FindButton, SaveButton, EditButton)이며 Designer 에 없음 |
| 그리드 | spdMain, spdMain_Sheet1 | 시트 1개 |
| 팝업 | btnItemId_Click 이 여는 팝업 | 대상 화면 확인 필요 |

- 비율 계산: 43 / 574 = 7.5%, 531 / 574 = 92.5%
- 조회조건 좌우 순서는 Designer 선언 순서로 적음. 화면 배치 순서는 확인 필요
- usrLayoutControl1 화면 표시 여부 확인 필요

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(props Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrLayoutControl1 | UsrLayoutControl | 없음 | 해당없음 | 해당없음 | 없음 | 사용 여부 확인 뒤 결정함 |
| pnlCondition | UsrConditionPanel | 없음 | HidePanel | 해당없음 | 없음 | 조회조건 영역(공용 조회조건 패널) |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 해당없음 | 해당없음 | 없음 | 조회조건 레이아웃 |
| cboDivision | UsrCombo | "Division*" | 확인 필요 | 라벨 '*' 표기 있음, 검증 코드 미추출 | ClbDivision_SelectedIndexChanged | Wijmo ComboBox |
| txtItemId | UsrMultiLineEditor | "Model" | 확인 필요 | N | btnItemId_Click 결과가 Text 에 대입됨 | 여러 줄 입력 텍스트 |
| btnItemId | UsrButton | "layoutControlItem1" | 해당없음 | 해당없음 | btnItemId_Click | 아이콘 버튼 + 팝업 |
| cboValid | UsrComboBox | "Valid" | 확인 필요 | N | 없음. YesOrNo 바인딩 대상 여부 확인 필요 | Wijmo ComboBox |
| dCalendar | UsrDateRangePicker3 | "Period*" | 확인 필요 | 라벨 '*' 표기 있음, 검증 코드 미추출 | 없음 | 기간 From~To 입력 |
| spdMain | FpSpread | 없음 | 해당없음 | 해당없음 | SpdMain_TopChange, spdMain_CellClick, SpdMain_CellDoubleClick, SpdMain_ClipboardPasted | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 시트 "Sales Site Priority" | 해당없음 | 해당없음 | 없음 | FlexGrid 1개 |
| clbPlanGroup | UsrCheckedList | "Plan Group" | 확인 필요 | N | 없음. RefreshPlanGroupByDivision:249 | Wijmo MultiSelect |
| clbSite | UsrCheckedList | "SCM Site" | 확인 필요 | N | 없음. RefreshSiteByDivision:256 | Wijmo MultiSelect |

- lblItemIdButton 라벨 "layoutControlItem1" 은 Designer 기본값임. 화면 표시 여부 확인 필요

## 4. 그리드 명세

### 시트 Sales Site Priority

메타 SCM_MST_SHEET_COLUMNS, PROGRAM_ID SCP0131, 14행. 생성 CreateSpread:290 AddSheet, 메타 연결 InitSpread:315 SetSheetHeaderColumnSCP, 조회 때 FindData_Main:407 ChangeSheet.

| No | 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 가능 |
|---:|---|---|---|---|---|---|
| 1 | DIVISION_ID | Division* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 2 | OPMZ_PLAN_GR_ID | Plan Group* | 확인 필요 | META | 14개 division 기본 | 확인 필요. 붙여넣기 NAME → CODE 변환 |
| 3 | ITEM_ID | Model* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 4 | SCM_SITE_ID | SCM site* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 5 | PRIO_RANK | Priority* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 6 | FROM_YYYYMMDD | Valid From* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 7 | TO_YYYYMMDD | Valid To* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 8 | VALID_YN | Valid | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 9 | VALUE_DESCRIPTION | Description | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 10 | PRE_KEY_VALUES | PRE_KEY_VALUES | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 11 | CREATED_BY | Create By | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 12 | CREATION_DATE | Creation Date | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 13 | LAST_UPDATED_BY | Last Update By | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 14 | LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 14개 division 기본 | 확인 필요 |

- 컬럼 순서, COLUMN_WIDTH, CELL_CONTROL_OBJECT_TYPE_CODE, FIXED_FLAG, DATA_MAX_LENGTH 값은 Fact Pack 에 없음. dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv 확인 필요
- HARDCODED 컬럼 0건
- 코드 변경 4건(InitializeComponent:492~495): HorizontalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced", VerticalAlignment General
- AddSheet 인자 1, 1, 35 의미 미확인

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 로드 | Form_Load | InitControls:170 DataBind | `biz:CommonData.YesOrNo` | YesOrNo 콤보 바인딩. 대상 컨트롤 확인 필요 |
| 조회 | FindButton | FindData_Main. 409, 410, 417줄 체크 목록 CODE 읽음 | `SCP.SCP0131_GET_SALES_SITE_PRIORITY` | spdMain 시트 "Sales Site Priority" 에 표시 |
| 저장 | SaveButton | SaveData. GetSearchInfo:199, SaveData:743, FindData_Main:434. 순서 확인 필요 | `SCP.SCP0128_GET_SEARCH_INFO`, `SCP.SCP0131_SAVE_SALES_SITE_PRIORITY`, `SCP.SCP0131_GET_SALES_SITE_PRIORITY` | 저장 뒤 재조회 |
| 수정 | EditButton | 373줄 spdMain != null 이면 GetSheetInfo | 없음 | 확인 필요 |
| 행 추가 | Insert_Row | 512줄 체크 목록 CODE 읽음 | 없음 | 새 행 추가. 진입 버튼 확인 필요 |
| Division 변경 | ClbDivision_SelectedIndexChanged | 본문 미추출 | 없음 | clbPlanGroup, clbSite 갱신 여부 확인 필요 |
| Model 버튼 | btnItemId_Click | 969줄 txtItemId.Text = itemId | 확인 필요 | txtItemId 에 값 대입 |
| 셀 클릭 | spdMain_CellClick | 872줄 GetCheckedListValue | 없음 | 확인 필요 |
| 셀 더블클릭 | SpdMain_CellDoubleClick | 본문 미추출 | 확인 필요 | 확인 필요 |
| 스크롤 | SpdMain_TopChange | 본문 미추출 | 확인 필요 | 확인 필요 |
| 붙여넣기 | SpdMain_ClipboardPasted | 1062줄 dtPlanGroup NAME 일치 행의 CODE 읽음 | 없음 | Plan Group 셀 NAME → CODE |

## 6. 검증, 메시지

| 항목 | 내용 |
|---|---|
| 조회 필수값 | Division*, Period* 라벨 '*' 표기 있음. 검증 코드와 메시지 원문 미추출 |
| 저장 필수값 | 그리드 헤더 '*' 표기 7컬럼(DIVISION_ID, OPMZ_PLAN_GR_ID, ITEM_ID, SCM_SITE_ID, PRIO_RANK, FROM_YYYYMMDD, TO_YYYYMMDD). 검증 코드 미추출 |
| 저장 전 검증 | SCP0128_GET_SEARCH_INFO 결과 사용 여부 확인 필요 |
| 붙여넣기 | dtPlanGroup NAME 불일치 때 처리 미추출 |
| 메시지 | Fact Pack 에 메시지 원문 0건. 확인 필요 |

## 7. 권한

| 메타 테이블 | 행 수 | 내용 |
|---|---:|---|
| TB_FX_GroupMenuAuth | 3 | 그룹별 C/R/U/D 값 확인 필요 |
| TB_FX_ProgramInfo | 1 | 프로그램 등록 1건 |
| TB_FX_MenuItemInfo | 1 | 메뉴 등록 1건 |

- 화면 경로가 있는 버튼: FindButton, SaveButton, EditButton. 삭제 버튼 경로 없음

## 8. To-Be 전환 메모

| No | AS-IS | To-Be |
|---|---|---|
| 1 | FpSpread spdMain, SheetView spdMain_Sheet1 | Wijmo FlexGrid 1개. SCM_MST_SHEET_COLUMNS 메타로 컬럼 생성 |
| 2 | SpdMain_TopChange | FlexGrid scrollPositionChanged. 처리 본문 확인 뒤 구현 여부 결정함 |
| 3 | spdMain_CellClick, SpdMain_CellDoubleClick | FlexGrid hostElement click, dblclick 이벤트에서 hitTest 로 셀 판정함 |
| 4 | SpdMain_ClipboardPasted | FlexGrid pasted, pastedCell 이벤트에서 Plan Group NAME → CODE 변환함 |
| 5 | UsrCheckedList clbPlanGroup, clbSite | Wijmo MultiSelect. GetCheckedListValue 결과(CODE 목록) 전달 형식 확인 필요 |
| 6 | UsrDateRangePicker3 dCalendar | 기간 From~To 입력 컴포넌트 2값 |
| 7 | SP 의 STRING_SPLIT | MSSQL 함수라 Oracle 변환 대상임. CLAUDE.md 절대 금지 ⑩ 항목 |
| 8 | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | Oracle 대응 함수 존재 여부 미확인 |
| 9 | 메타 테이블 dbo.* | Oracle 스키마 매핑 확인 필요 |
| 10 | SaveButton 1회로 3개 엔드포인트 호출 | To-Be 저장 API 구성은 저장 순서 확인 뒤 결정함 |

## 9. 미확정

| No | 항목 | 내용 |
|---|---|---|
| D1 | 조회조건 순서 | 7개 항목 화면 배치 순서 |
| D2 | 컬럼 속성 | 순서, 너비, 셀 타입, 편집 여부, 고정 여부 |
| D3 | 저장 순서 | GetSearchInfo, SAVE, 재조회 |
| D4 | Model 팝업 | btnItemId_Click 팝업 대상과 itemId 출처 |
| D5 | 미추출 핸들러 | SpdMain_TopChange, SpdMain_CellDoubleClick, ClbDivision_SelectedIndexChanged |
| D6 | 초기값 | cboDivision, cboValid, dCalendar, clbPlanGroup, clbSite |
| D7 | usrLayoutControl1 | 화면 표시 여부 |
| D8 | 주석 처리된 호출 | 0건. 반영 대상 없음 |

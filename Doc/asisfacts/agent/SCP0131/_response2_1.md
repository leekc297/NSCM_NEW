=== FILE: business_analysis.md ===
# SCP0131 Sales Site Priority 업무분석서

## 1. 업무 목적과 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0131 |
| 클래스 | SCP0131_SalesSitePriority |
| 도메인 | SCP |
| 관리 대상 | SCP_OPMZ_SALES_SITE_PRIORITY 테이블 조회, 등록, 수정, 삭제 |
| 관리 키 컬럼 | DIVISION_ID, OPMZ_PLAN_GR_ID, ITEM_ID, SCM_SITE_ID, PRIO_RANK, FROM_YYYYMMDD, TO_YYYYMMDD. 그리드 라벨에 '*' 표기 있음. PK 구성은 확인 필요 |
| 업무 목적 | Division, Plan Group, Model, SCM Site 단위로 Priority와 유효기간을 관리함. 업무 정의 원문은 Fact Pack 에 없어 확인 필요 |
| 범위 | 조회 1건, 저장 1건, 공통코드 조회 1건, 저장 전 SCP0128 조회 1건. 엔드포인트 4개, SP 3개 |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.csproj. .sln 미등록이며 current 로 취급함 |
| 운영 배포 여부 | .sln 미등록 csproj 라서 확인 필요 |

## 2. 사용자 시나리오

| No | 행위 | 시스템 처리 | 결과 |
|---|---|---|---|
| S1 | 화면 열기 | Form_Load > InitControls:170 에서 `biz:CommonData.YesOrNo` 호출함 | YesOrNo 코드(CODE, NAME)가 콤보에 바인딩됨. 대상 컨트롤은 cboValid 로 추정되나 미확인 |
| S2 | Division 변경 | ClbDivision_SelectedIndexChanged 실행함 | Plan Group, SCM Site 목록 갱신 여부 확인 필요. RefreshPlanGroupByDivision:249, RefreshSiteByDivision:256 존재함 |
| S3 | Model 버튼 클릭 | btnItemId_Click 실행함 | 969줄에서 txtItemId.Text 에 itemId 대입함. 팝업 대상은 확인 필요 |
| S4 | 조회 | FindButton > FindData_Main:434 에서 `SCP.SCP0131_GET_SALES_SITE_PRIORITY` 호출함. 409, 410, 417줄에서 체크 목록 CODE 를 읽음 | SP SCP0131_GET_SALES_SITE_PRIORITY 결과가 시트 "Sales Site Priority" 에 표시됨 |
| S5 | 행 추가 | Insert_Row:512 에서 체크 목록 CODE 를 읽음 | 그리드에 새 행 추가됨. 진입 버튼과 기본값 확인 필요 |
| S6 | 셀 클릭 | spdMain_CellClick:872 에서 GetCheckedListValue 호출함 | 처리 내용 확인 필요 |
| S7 | Plan Group 붙여넣기 | SpdMain_ClipboardPasted:1062 에서 dtPlanGroup 의 NAME 이 셀 Text 와 같은 행의 CODE 를 읽음 | 붙여넣은 Plan Group 이름이 CODE 로 바뀜 |
| S8 | 저장 | SaveButton > SaveData 에서 GetSearchInfo:199 `SCP.SCP0128_GET_SEARCH_INFO`, SaveData:743 `SCP.SCP0131_SAVE_SALES_SITE_PRIORITY`, FindData_Main:434 `SCP.SCP0131_GET_SALES_SITE_PRIORITY` 호출함 | SCP_OPMZ_SALES_SITE_PRIORITY 에 INSERT, UPDATE, DELETE 반영됨. SCM_SYS_LOG_BATCH 에 로그 INSERT 됨. 저장 뒤 재조회됨 |
| S9 | 수정 버튼 | EditButton:373 에서 spdMain != null 조건으로 GetSheetInfo 호출함 | 편집 상태 전환 내용 확인 필요 |

## 3. 업무 흐름

1. 화면 열기 → Form_Load → InitControls → `biz:CommonData.YesOrNo`
2. 시트 생성 → CreateSpread:290 AddSheet("Sales Site Priority") → InitSpread:315 SetSheetHeaderColumnSCP 로 SCM_MST_SHEET_COLUMNS 메타 14컬럼 생성
3. 조회조건 입력 → cboDivision, txtItemId, cboValid, dCalendar, clbPlanGroup, clbSite
4. 조회 → FindData_Main → ChangeSheet("Sales Site Priority"):407 → `SCP.SCP0131_GET_SALES_SITE_PRIORITY`:434
5. 그리드 편집 → 행 추가(Insert_Row), 셀 입력, 붙여넣기(SpdMain_ClipboardPasted)
6. 저장 → SaveData → `SCP.SCP0128_GET_SEARCH_INFO`:199, `SCP.SCP0131_SAVE_SALES_SITE_PRIORITY`:743, `SCP.SCP0131_GET_SALES_SITE_PRIORITY`:434
7. 6단계 3개 호출의 실행 순서는 Fact Pack 에 없음. 확인 필요

## 4. 업무 규칙

| No | 규칙 | 근거 | 상태 |
|---|---|---|---|
| R1 | 조회조건 Division, Period 라벨에 '*' 표기 있음 | props.csv lblCombo1 "Division*", lblPeriod "Period*" | 필수 검증 코드 미추출. 확인 필요 |
| R2 | Plan Group, SCM Site 는 다중 선택이며 체크된 CODE 를 조회 파라미터로 사용함 | GetCheckedListValue FindData_Main:409, 410, 417 | 줄별 대상 컨트롤 확인 필요 |
| R3 | 저장 때 체크 목록 CODE 를 사용함 | GetCheckedListValue SaveData:687 | 용도 확인 필요 |
| R4 | 행 추가 때 체크 목록 CODE 를 사용함 | GetCheckedListValue Insert_Row:512 | 기본값 채움 여부 확인 필요 |
| R5 | 그리드 Plan Group 셀 붙여넣기 때 NAME → CODE 변환함 | SpdMain_ClipboardPasted:1062, dtPlanGroup CODE, NAME | NAME 불일치 때 처리 확인 필요 |
| R6 | 저장 SP 는 SCP_OPMZ_SALES_SITE_PRIORITY 에 INSERT, UPDATE, DELETE 를 하고 PR_SCM_SYS_LOG_BATCH 로 SCM_SYS_LOG_BATCH 에 로그를 남김 | endpoints.csv SAVE 행 | 행 상태별 분기 조건 확인 필요 |
| R7 | 저장 SP 는 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 을 참조함 | endpoints.csv SAVE 행 | 구분자 문자열로 여러 행을 넘기는지 확인 필요 |
| R8 | 조회 SP, SCP0128 SP 는 STRING_SPLIT 을 참조함 | endpoints.csv | 분할 대상 파라미터 확인 필요 |
| R9 | 저장 전 SCP0128_GET_SEARCH_INFO 를 호출함 | GetSearchInfo:199 | 결과 사용처, 검증 여부 확인 필요 |
| R10 | 유효기간 컬럼은 FROM_YYYYMMDD, TO_YYYYMMDD 2개임 | SCM_MST_SHEET_COLUMNS 메타 | From ≤ To 검증, 기간 중복 검증 여부 확인 필요 |
| R11 | 조회조건 Period 는 dCalendar(UsrDateRangePicker3) 1개 컨트롤로 From, To 를 받음 | controls.csv | SP 파라미터 형식(YYYYMMDD 여부) 확인 필요 |
| R12 | SP 내부 분기 조건(IF, CASE)은 Fact Pack 에 없음 | 없음 | 확인 필요 |

## 5. 데이터 흐름

| 액션 | 엔드포인트 | SP | 읽기 테이블 | 쓰기 테이블 | 호출 위치 |
|---|---|---|---|---|---|
| 화면 로드 | `biz:CommonData.YesOrNo` | 없음 | 확인 필요 | 없음 | InitControls:170 |
| 조회 | `SCP.SCP0131_GET_SALES_SITE_PRIORITY` | SCP0131_GET_SALES_SITE_PRIORITY | SCP_OPMZ_SALES_SITE_PRIORITY | 없음 | FindData_Main:434 |
| 저장 전 조회 | `SCP.SCP0128_GET_SEARCH_INFO` | SCP0128_GET_SEARCH_INFO | SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCP_OPMZ_VIRTUAL_BOM | 없음 | GetSearchInfo:199 |
| 저장 | `SCP.SCP0131_SAVE_SALES_SITE_PRIORITY` | SCP0131_SAVE_SALES_SITE_PRIORITY | SCP_OPMZ_SALES_SITE_PRIORITY | SCP_OPMZ_SALES_SITE_PRIORITY(INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH(INSERT) | SaveData:743 |
| 저장 뒤 재조회 | `SCP.SCP0131_GET_SALES_SITE_PRIORITY` | SCP0131_GET_SALES_SITE_PRIORITY | SCP_OPMZ_SALES_SITE_PRIORITY | 없음 | FindData_Main:434 |

| SP | 내부 EXEC | 참조 함수 |
|---|---|---|
| SCP0128_GET_SEARCH_INFO | 없음 | STRING_SPLIT |
| SCP0131_GET_SALES_SITE_PRIORITY | 없음 | STRING_SPLIT |
| SCP0131_SAVE_SALES_SITE_PRIORITY | PR_SCM_SYS_LOG_BATCH | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

## 6. Division, 권한별 변형

| 구분 | 내용 |
|---|---|
| 그리드 | 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 전부 메타 14컬럼 기본 표시, 선택 컬럼 0개 |
| 코드 분기 | division 비교로 컬럼을 숨기거나 더하는 코드 0건 |
| 조회조건 | cboDivision 변경 때 ClbDivision_SelectedIndexChanged 실행함. division별 Plan Group, SCM Site 목록 차이는 확인 필요 |
| 권한 | TB_FX_GroupMenuAuth 3행. 그룹별 C/R/U/D 값은 Fact Pack 에 없어 확인 필요 |
| 메뉴 | TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행. 메뉴 위치 확인 필요 |

## 7. 외부 인터페이스

Fact Pack 에 외부 시스템 연계 사실 없음.

## 8. 미확정, 확인 필요

| No | 항목 | 내용 |
|---|---|---|
| Q1 | 저장 호출 순서 | GetSearchInfo:199, SaveData:743, FindData_Main:434 실행 순서 미추출 |
| Q2 | GetSearchInfo 용도 | SCP0128_GET_SEARCH_INFO 결과로 저장 전 검증을 하는지 미확인 |
| Q3 | SaveData 매칭 | SaveButton:384 의 SaveData 가 PersonalSettingPopup.SaveData 로 매칭됨. 화면 클래스 SaveData(687, 743줄)와 이름이 같아 파서 오매칭 여부 확인 필요 |
| Q4 | YesOrNo 바인딩 대상 | InitControls:170 대상 컨트롤 미추출. UsrComboBox 타입은 cboValid 1개 |
| Q5 | SP 분기 조건 | SCP0131_SAVE_SALES_SITE_PRIORITY 의 INSERT, UPDATE, DELETE 판정 조건 미추출 |
| Q6 | 삭제 방식 | 삭제 버튼 경로 없음. 저장 SP DELETE 를 어떤 행 상태로 부르는지 확인 필요 |
| Q7 | PRE_KEY_VALUES | 그리드 메타 컬럼 PRE_KEY_VALUES 용도 확인 필요 |
| Q8 | 미추출 핸들러 본문 | SpdMain_TopChange, SpdMain_CellDoubleClick, ClbDivision_SelectedIndexChanged |
| Q9 | 메타 행 내용 | SCM_ADM_LOOKUP_MASTER_DETAIL_H 3행, SCM_ADM_DB_SCRIPT_BACKUP 12행, TB_FX_SearchCondition 4행 내용 미확인 |
| Q10 | SP 실행 결과 | grid 단계 미실행. 메타 14컬럼과 SP 결과 컬럼 대조 안 함 |

=== FILE: screen_design.md ===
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

=== FILE: unit_test.md ===
# SCP0131 Sales Site Priority 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0131-001 | 초기화 | 로그인, SCP0131 권한 있음 | 메뉴에서 화면 열기 | 없음 | `biz:CommonData.YesOrNo` 호출됨. cboValid 에 YesOrNo 항목(CODE, NAME) 표시됨. 대상 컨트롤 확인 필요 | Form_Load, `biz:CommonData.YesOrNo` |
| TC-SCP0131-002 | 그리드 | 화면 열림 | spdMain 헤더 확인 | 없음 | 시트 "Sales Site Priority" 1개, 메타 14컬럼 헤더(Division*, Plan Group*, Model*, SCM site*, Priority*, Valid From*, Valid To*, Valid, Description, PRE_KEY_VALUES, Create By, Creation Date, Last Update By, Last Update Date) 표시됨 | Sales Site Priority, SetSheetHeaderColumnSCP@InitSpread:315 |
| TC-SCP0131-003 | 조회 | 화면 열림, SCP_OPMZ_SALES_SITE_PRIORITY 에 대상 행 있음 | cboDivision 선택, dCalendar 기간 입력, 조회 | Division 81, 기간 확인 필요 | SP 결과 행이 spdMain 시트 "Sales Site Priority" 에 표시됨. 건수 SP 직접 실행 결과와 일치 | FindButton, `SCP.SCP0131_GET_SALES_SITE_PRIORITY`, SCP0131_GET_SALES_SITE_PRIORITY |
| TC-SCP0131-004 | 조회 | 화면 열림 | 결과 없는 조건으로 조회 | txtItemId 에 없는 Model 값 | spdMain 0행. 안내 메시지 원문 확인 필요 | `SCP.SCP0131_GET_SALES_SITE_PRIORITY`, SCP0131_GET_SALES_SITE_PRIORITY |
| TC-SCP0131-005 | 조회 | 화면 열림 | cboDivision 비우고 조회 | Division 빈값 | 조회 중단 여부와 메시지 원문 확인 필요 | FindButton, `SCP.SCP0131_GET_SALES_SITE_PRIORITY` |
| TC-SCP0131-006 | 조회 | Division 선택됨 | clbPlanGroup, clbSite 에서 2개씩 체크 뒤 조회 | Plan Group 2건, SCM Site 2건 | 체크한 CODE 조건으로 조회됨. SP 직접 실행 결과와 건수 일치 | FindData_Main:409/410/417, `SCP.SCP0131_GET_SALES_SITE_PRIORITY` |
| TC-SCP0131-007 | 조회 | Division 선택됨 | txtItemId 에 Model 여러 줄 입력 뒤 조회 | Model 2건 줄바꿈 입력 | 입력한 Model 행만 표시됨. 분할 처리는 SP STRING_SPLIT 확인 필요 | `SCP.SCP0131_GET_SALES_SITE_PRIORITY`, SCP0131_GET_SALES_SITE_PRIORITY |
| TC-SCP0131-008 | 저장 | 조회 완료 | 행 추가 뒤 필수 7컬럼 입력, 저장 | DIVISION_ID, OPMZ_PLAN_GR_ID, ITEM_ID, SCM_SITE_ID, PRIO_RANK, FROM_YYYYMMDD, TO_YYYYMMDD | SCP_OPMZ_SALES_SITE_PRIORITY 에 1행 INSERT, SCM_SYS_LOG_BATCH 에 로그 1행. 저장 뒤 재조회로 새 행 표시됨 | SaveButton, `SCP.SCP0131_SAVE_SALES_SITE_PRIORITY`, SCP0131_SAVE_SALES_SITE_PRIORITY |
| TC-SCP0131-009 | 저장 | 조회 결과 1행 이상 | PRIO_RANK 값 변경 뒤 저장 | Priority 1 → 2 | 해당 행 UPDATE, LAST_UPDATED_BY, LAST_UPDATE_DATE 갱신 여부 확인 | `SCP.SCP0131_SAVE_SALES_SITE_PRIORITY`, SCP0131_SAVE_SALES_SITE_PRIORITY |
| TC-SCP0131-010 | 저장 | 조회 결과 1행 이상 | 행 삭제 표시 뒤 저장 | 삭제 표시 방식 확인 필요 | 해당 행 DELETE | `SCP.SCP0131_SAVE_SALES_SITE_PRIORITY`, SCP0131_SAVE_SALES_SITE_PRIORITY |
| TC-SCP0131-011 | 저장 | 조회 완료 | 행 입력 뒤 저장 | 임의 신규 행 1건 | 저장 전 `SCP.SCP0128_GET_SEARCH_INFO` 호출됨. 결과 사용처와 호출 순서 확인 필요 | GetSearchInfo:199, `SCP.SCP0128_GET_SEARCH_INFO`, SCP0128_GET_SEARCH_INFO |
| TC-SCP0131-012 | 저장 | 조회 완료 | 저장 완료 뒤 그리드 확인 | TC-SCP0131-008 결과 | 재조회 호출되어 시트 "Sales Site Priority" 가 갱신됨 | SaveData > FindData_Main:434, `SCP.SCP0131_GET_SALES_SITE_PRIORITY`, Sales Site Priority |
| TC-SCP0131-013 | 저장 | 조회 완료 | 필수 컬럼 빈 행 저장 | PRIO_RANK 빈값 | SP 오류 또는 화면 검증 메시지. 원문 확인 필요. 테이블 변경 0행 | `SCP.SCP0131_SAVE_SALES_SITE_PRIORITY`, SCP0131_SAVE_SALES_SITE_PRIORITY |
| TC-SCP0131-014 | 저장 | 조회 완료 | 키가 같은 행 2건 입력 뒤 저장 | 7컬럼 값 같은 행 2건 | 오류 응답 처리, 메시지 원문 확인 필요. SCM_SYS_LOG_BATCH 기록 여부 확인 | `SCP.SCP0131_SAVE_SALES_SITE_PRIORITY`, PR_SCM_SYS_LOG_BATCH |
| TC-SCP0131-015 | 이벤트 | 화면 열림 | cboDivision 값 변경 | Division 81 → 82 | clbPlanGroup, clbSite 목록 갱신 여부 확인 | ClbDivision_SelectedIndexChanged, RefreshPlanGroupByDivision:249, RefreshSiteByDivision:256 |
| TC-SCP0131-016 | 이벤트 | 화면 열림 | btnItemId 클릭, 팝업에서 Model 선택 | Model 1건 | txtItemId 에 선택값 대입됨 | btnItemId_Click:969 |
| TC-SCP0131-017 | 이벤트 | 조회 결과 1행 이상 | spdMain 셀 클릭 | 1행 OPMZ_PLAN_GR_ID 셀 | 872줄 GetCheckedListValue 처리 결과 확인 필요 | spdMain_CellClick |
| TC-SCP0131-018 | 이벤트 | 조회 결과 1행 이상 | spdMain 셀 더블클릭 | 1행 임의 셀 | 처리 결과 확인 필요 | SpdMain_CellDoubleClick |
| TC-SCP0131-019 | 이벤트 | 조회 결과가 spdMain 높이 531px 보다 많음 | spdMain 세로 스크롤 | 스크롤 1페이지 | 처리 결과 확인 필요 | SpdMain_TopChange |
| TC-SCP0131-020 | 이벤트 | 행 추가 완료 | Plan Group 셀에 Plan Group 이름 붙여넣기 | dtPlanGroup NAME 1건 | 셀 값이 해당 CODE 로 바뀜 | SpdMain_ClipboardPasted:1062 |
| TC-SCP0131-021 | 이벤트 | 행 추가 완료 | Plan Group 셀에 없는 이름 붙여넣기 | dtPlanGroup 에 없는 문자열 | 처리 결과와 메시지 확인 필요 | SpdMain_ClipboardPasted:1062 |
| TC-SCP0131-022 | 그리드 | 조회조건 Plan Group 체크 1건 | 행 추가 | 없음 | 새 행 1건 생성. 512줄 체크 CODE 기본값 채움 여부 확인 | Insert_Row:512, Sales Site Priority |
| TC-SCP0131-023 | 그리드 | 조회 완료 | 수정 버튼 클릭 | 없음 | 편집 상태 전환 확인 필요 | EditButton:373, Sales Site Priority |
| TC-SCP0131-024 | division | division 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 사용자 준비 | division별로 화면 열고 헤더 확인 | 14개 division | 각 division 14컬럼 표시. 컬럼 차이 0건 | Sales Site Priority, grid_effective.csv |
| TC-SCP0131-025 | 권한 | TB_FX_GroupMenuAuth 3행 그룹 사용자 준비 | 그룹별로 조회, 저장 실행 | 그룹 3개 | 그룹별 C/R/U/D 값대로 버튼 사용 가능 여부 일치. 값 확인 필요 | FindButton, SaveButton, `SCP.SCP0131_SAVE_SALES_SITE_PRIORITY` |

- 주석 처리된 호출 0건. 해당 TC 없음
- 기대 메시지 원문, 저장 호출 순서는 AS-IS 실행으로 확정 필요

---

엔드포인트 4개, SP 3개, 컨트롤 12개, 시트 1개, 핸들러 7개를 필수 조건대로 세 문서에 넣었습니다. 단위테스트는 25건이고 근거 열에 위 이름을 원문대로 적었습니다. 주석 처리된 호출은 0건이라 따로 반영할 것이 없습니다.

Fact Pack에 없는 아래 항목은 지어내지 않고 '확인 필요'로 두었습니다.
- 저장 때 3개 호출의 실행 순서
- 미추출 핸들러 3개의 본문: SpdMain_TopChange, SpdMain_CellDoubleClick, ClbDivision_SelectedIndexChanged
- 컬럼 순서, 너비, 편집 여부
- 메시지 원문
- 권한 C/R/U/D 값

조회조건 배치 순서는 Designer 선언 순서로 적었고, 그리드 컬럼 순서는 1차 분석서 web_components.md의 순서를 따랐습니다. 두 순서 모두 실제 화면과 맞는지 확인 필요로 표시했습니다.

파일로 저장하지 않았고 문장 규칙 검사기 doc_style.py도 돌리지 않았습니다. 그래서 문장 규칙 통과 여부는 미확인입니다.

# SCP0107 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0107 |
| 화면명 | SCP0107_CAPA_TEEP_Report. 메뉴 표시명 확인 필요 |
| 팝업 | SCP0107_CAPAReportPopup, 폼 Text "CAPA Column Setting", 크기 600×400(InitControl:124) |
| 메뉴 위치 | 확인 필요. TB_FX_MenuItemInfo 1행 있음 |
| 화면 유형 | 조회 리포트임. 저장 SP 없음 |
| 메인 그리드 | spdMain, 시트 _SHEETS 키별. SP 패턴 후보 ASSEMBLY, ELTR |
| 팝업 그리드 | spdBase(시트 SpdBase), spdUser(시트 SpdUser) |

## 2. 화면 레이아웃

### 2-1. 메인 SCP0107_CAPA_TEEP_Report

SplitContainer 없음. Dock 기준 상/하 2영역임.

```
SCP0107_CAPA_TEEP_Report (this)
├─ usrConditionPanel1   Dock Top, 1346×110, UsrPanelType HidePanel   [조회조건 영역]
│   └─ usrLayoutControl2   Dock Fill, 1346×110, Text "usrLayoutControl2"
│       └─ layoutControlGroup2   1346×116
│           ├─ Division           300×32 → clbDivision        148×21
│           ├─ Division1          300×32 → cboVersion         126×20  "Plan Month"
│           ├─ VersionSeq         155×32 → cboVersionSeq      87×20   "Version"
│           ├─ PlanType            45×32 → txtPlanType        37×21   Enabled false
│           ├─ layoutControlItem8 300×32 → clbSite            166×21  "Site"
│           ├─ layoutControlItem2 300×32 → clbPlant           160×21  "Plant"
│           ├─ layoutControlItem4 200×32 → clbFactory         246×21  "Building"
│           ├─ layoutControlItem6 250×32 → clbLine            265×21  "Line"
│           ├─ lciOperation       200×32 → clbOperation       133×21  "Operation"
│           ├─ lciElectrodeType   200×32 → clbElectrodeType   133×21  "Line Type"
│           ├─ lciDivisionType    300×32 → rgrpDivisionType   292×24
│           ├─ layoutControlItem1 300×32 → btnColumn                  "layoutControlItem1"   [버튼 영역]
│           └─ emptySpaceItem1 141×32, emptySpaceItem2 741×32, emptySpaceItem5 200×32, emptySpaceItem12 641×32
├─ spdMain              parent this, Dock 값 props.csv 778줄에서 잘림   [그리드 영역]
│   └─ spdMain_Sheet1 (실행 때 _SHEETS 키별 시트 생성, 머리글 3행)
└─ usrLayoutControl1    parent 미기재, Dock Fill, 657×184 (layoutControlGroup1 657×184), 표시 여부 확인 필요
```

```
+--------------------------------------------------------------------------+
| usrConditionPanel1 (높이 110 고정)                                         |
|  Division[clbDivision] Plan Month[cboVersion] Version[cboVersionSeq]     |
|  PlanType[txtPlanType] Site[clbSite] Plant[clbPlant] Building[clbFactory]|
|  Line[clbLine] Operation[clbOperation] Line Type[clbElectrodeType]       |
|  (rgrpDivisionType) [btnColumn]                                          |
+--------------------------------------------------------------------------+
| spdMain  [ASSEMBLY] [ELTR] 시트 탭 (키 값 확인 필요)                         |
|  머리글 3행: 메타 컬럼 | _fixed_column_name 뒤 날짜 컬럼                       |
|                                                                          |
+--------------------------------------------------------------------------+
```

- 상/하 비율: 상단 110px 고정, 하단 나머지. 폼 높이 미기재로 % 확인 필요
- 조회조건 행 배치와 순서는 LayoutControl 좌표 미기재로 확인 필요. 위 트리는 controls.csv 선언 순서가 아닌 props.csv LayoutControlItem 연결 기준임

### 2-2. 팝업 SCP0107_CAPAReportPopup

```
SCP0107_CAPAReportPopup (this, 600×400, "CAPA Column Setting")
├─ splMain   Dock Fill, 디자이너 509×158, SplitterDistance 217, Orientation 미기재
│   ├─ Panel1 (좌, 217/509 = 42.6%)
│   │   └─ spdBase   Dock Fill, 187×94  → spdBase_Sheet1 (시트 SpdBase)
│   └─ Panel2 (우, 57.4%, 분할선 폭 포함)
│       ├─ pnlCenter   Dock Left, 42×101
│       │   └─ pnlCenterButton   42×65
│       │       ├─ btnRight   40×26
│       │       └─ btnLeft    40×26
│       └─ spdUser   Dock Fill, 181×94  → spdUser_Sheet1 (시트 SpdUser)
└─ pnlBottom   Dock Bottom, 509×28
    ├─ usrButtonList2   Dock Left, 188×28, Visible false
    └─ usrButtonList1   Dock Right, 195×28
```

```
+-----------------------------------------------------------+
| splMain (디자이너 높이 158, 84.9%)                            |
| +--------------------+---+------------------------------+ |
| | spdBase (42.6%)    |btn| spdUser                      | |
| | SpdBase            |R/L| SpdUser                      | |
| +--------------------+---+------------------------------+ |
+-----------------------------------------------------------+
| pnlBottom (높이 28, 15.1%)    [usrButtonList2 숨김] [usrButtonList1] |
+-----------------------------------------------------------+
```

- Orientation 은 props.csv 미기재. WinForms 기본값 Vertical 적용 시 좌/우 분할임
- 상/하 비율은 디자이너 값 splMain 158, pnlBottom 28 기준임
- 실행 때 SplitterDistance 를 InitControl:127, 128 식 2개(`this.Width / iSplitter - ((pnlCenter.Width + splMain.SplitterWidth))`, `this.Width / iSplitter - ((pnlCenter.Width + splMain.SplitterWidth) / 2)`)와 ResetWidth:377 식(`this.Width / 2 - iWidth2`)으로 다시 계산함. iSplitter, iWidth2 값 확인 필요

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(props.csv Text 원문) | 초기값 | 필수여부 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 미기재 | Dock Top, HidePanel | 해당없음 | 없음 | 조회조건 패널 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | Dock Fill | 해당없음 | 없음 | 조회조건 배치 영역 |
| usrLayoutControl1 | UsrLayoutControl | 미기재 | Dock Fill, parent 미기재 | 해당없음 | 없음 | 표시 여부 확인 필요 |
| clbDivision | UsrCheckedList | 미기재(LayoutControlItem Division) | 확인 필요 | 확인 필요 | clbDivision_SelectedIndexChanged | Wijmo MultiSelect |
| cboVersion | UsrCombo | "Plan Month" | 확인 필요 | 확인 필요 | cboVersion_SelectedIndexChanged | Wijmo ComboBox |
| cboVersionSeq | UsrCombo | "Version" | 확인 필요 | 확인 필요 | cboVersionSeq_SelectedIndexChanged | Wijmo ComboBox |
| txtPlanType | TextBox | 미기재(LayoutControlItem PlanType) | Enabled false | 해당없음 | 없음 | 읽기 전용 입력칸 |
| clbSite | UsrCheckedList | "Site" | 확인 필요 | 확인 필요 | clbSite_SelectedIndexChanged | Wijmo MultiSelect |
| clbPlant | UsrCheckedList | "Plant" | 확인 필요 | 확인 필요 | clbPlant_SelectedIndexChanged | Wijmo MultiSelect |
| clbFactory | UsrCheckedList | "Building" | 확인 필요 | 확인 필요 | clbFactory_SelectedIndexChanged | Wijmo MultiSelect |
| clbLine | UsrCheckedList | "Line" | 확인 필요 | 확인 필요 | clbLine_SelectedIndexChanged | Wijmo MultiSelect |
| clbOperation | UsrCheckedList | "Operation" | 확인 필요 | 확인 필요 | clbOperation_SelectedIndexChanged | Wijmo MultiSelect |
| clbElectrodeType | UsrCheckedList | "Line Type" | 확인 필요 | 확인 필요 | 없음 | Wijmo MultiSelect |
| rgrpDivisionType | RadioGroup | 미기재(LayoutControlItem lciDivisionType) | 항목 값 확인 필요 | 확인 필요 | rgrpDivisionType_SelectedIndexChanged | 라디오 그룹 |
| btnColumn | UsrButton | "layoutControlItem1"(LayoutControlItem Text), 버튼 Text 미기재 | 확인 필요 | 해당없음 | btnColumn_Click | 버튼 |
| spdMain | FpSpread | 미기재 | 시트 _SHEETS 키별, 머리글 3행 | 해당없음 | 조회 FindButton 결과 표시 | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 미기재 | 디자이너 기본 시트 | 해당없음 | 없음 | FlexGrid 시트 탭 |
| spdBase | FpSpread | 미기재 | Dock Fill, 시트 SpdBase | 해당없음 | 팝업 .ctor GetTitleSet | Wijmo FlexGrid(좌측 원본 목록) |
| spdBase_Sheet1 | SheetView | 미기재 | 디자이너 기본 시트 | 해당없음 | 없음 | 해당없음 |
| spdUser | FpSpread | 미기재 | Dock Fill, 시트 SpdUser | 해당없음 | 팝업 .ctor GetTitleSet | Wijmo FlexGrid(우측 선택 목록) |
| spdUser_Sheet1 | SheetView | 미기재 | 디자이너 기본 시트 | 해당없음 | 없음 | 해당없음 |
| btnRight | Button | 미기재 | 40×26 | 해당없음 | 배선 미추출 | 이동 버튼 |
| btnLeft | Button | 미기재 | 40×26 | 해당없음 | 배선 미추출 | 이동 버튼 |
| usrButtonList1 | UsrButtonList | 미기재 | Dock Right | 해당없음 | 팝업 FindButton(FindData:445) 소속 확인 필요 | 팝업 하단 버튼 영역 |
| usrButtonList2 | UsrButtonList | 미기재 | Visible false | 해당없음 | 없음 | 전환 제외 후보, 확인 필요 |

- props.csv 는 778줄 이후 1052자가 잘림. 잘린 구간 Text 값 확인 필요
- 메인 조회 버튼(FindButton)은 프레임워크 버튼임. 버튼 컨트롤명은 Fact Pack 미기재

## 4. 그리드 명세

### 4-1. spdMain 시트 ASSEMBLY, ELTR

| 컬럼 | 헤더 ASSEMBLY | 헤더 ELTR | 출처 | ASSEMBLY 구분 | ELTR 구분 |
|---|---|---|---|---|---|
| ELTR_LN_TP_CD | Line Type | LineType | META | 필수 | 숨김 |
| MEASURE_NAME | Level 2 | Level 2 | META | 필수 | 필수 |
| OPERATION_NAME | Operation Name | Operation Name | META | 필수 | 기본 |
| BASE_QTY | Base | Base | META | 기본 | 기본 |
| BIZ_QTY | BP | BP | META | 기본 | 기본 |
| COMPANY_ID | Company | Company | META | 기본 | 기본 |
| DIVISION_ID | Div | Div | META | 기본 | 기본 |
| FACTORY_NAME | Building Name | Building Name | META | 기본 | 기본 |
| LINE_NAME | Line Name | Line Name | META | 기본 | 기본 |
| MEASURE | Level 2 | Level 2 | META | 기본 | 기본 |
| MEASURE_GROUP | Level 1 | Level 1 | META | 기본 | 기본 |
| MEASURE_GROUP_NAME | Level 1 | Level 1 | META | 기본 | 기본 |
| OPERATION_ID | Operation | Operation | META | 기본 | 기본 |
| PFRSLT_QTY | Result | Result | META | 기본 | 기본 |
| PLANT_NAME | Plant Name | Plant Name | META | 기본 | 기본 |
| PRE_QTY | RP | RP | META | 기본 | 기본 |
| SITE_NAME | Site Name | Site Name | META | 기본 | 기본 |
| FACTORY_ID | Building | Building | META | 숨김 | 숨김 |
| LINE_ID | Line | Line | META | 숨김 | 숨김 |
| PLANT_ID | Plant | Plant | META | 숨김 | 숨김 |
| SITE_ID | Site | Site | META | 숨김 | 숨김 |
| SORT_ORDER_NO | SORT_ORDER_NO | SORT_ORDER_NO | META | 숨김 | 숨김 |
| SORT_ORDER_NO_GR | SORT_ORDER_NO_GR | SORT_ORDER_NO_GR | META | 숨김 | 숨김 |
| VER_ID | Ver | Ver | META | 숨김 | 숨김 |
| VER_SEQ | Seq | Seq | META | 숨김 | 숨김 |
| 날짜 컬럼 | SCP0104_GET_SPREAD_TITLE 결과 | 같음 | SP 생성 | 메타 없음 | 메타 없음 |

- 메타 컬럼 25개, 표시 ASSEMBLY 17, ELTR 16
- division별 표시: 14종(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 같은 컬럼 표시함
- 셀 타입: 메타 CELL_CONTROL_OBJECT_TYPE_CODE 값 Fact Pack 미기재, 확인 필요
- 편집 가능 여부: 저장 SP 없음. SetVisibleSheetColumns:1459 가 IsEditMode 를 넘김. 셀 잠금 값 확인 필요
- 시트 연결 판정: 파서 결과 '메타 정의만, 코드 미참조'. 코드가 시트 이름을 kvp.Key 변수로 씀. SP 패턴 후보와 일치하므로 사용 시트로 다룸. _SHEETS 값 확인 필요
- 머리글 3행. MergeKeyColumns:1265~1267 이 이웃 컬럼 Label 이 같으면 0~2행을 가운데 정렬, 높이 20 으로 병합함. "Level 1"(MEASURE_GROUP, MEASURE_GROUP_NAME), "Level 2"(MEASURE, MEASURE_NAME) 라벨 중복 있음. 이웃 여부는 컬럼 순서 확인 필요
- MEASURE 행 SCM_MST_SHEET_MEASURE ASSEMBLY 28, ELTR 28
- SP 실행 결과 대조 차이 840건(grid_diff.csv)

### 4-2. 팝업 시트 SpdBase, SpdUser

| 시트 | 컬럼 | 헤더(코드 원문) | 폭 | 출처 | 표시 | 편집 |
|---|---|---|---:|---|---|---|
| SpdBase | COLUMN_NAME | ColumnName | 80 | HARDCODED, InitSpread:151 | 숨김(bVisible false) | 확인 필요 |
| SpdBase | COLUMN_LABEL_NAME | COLUMN_LABEL_NAME | 200 | HARDCODED, InitSpread:152 | 표시 | 확인 필요 |
| SpdUser | COLUMN_NAME | COLUMN_NAME | 80 | HARDCODED, InitSpread:158 | 숨김(bVisible false) | 확인 필요 |
| SpdUser | COLUMN_LABEL_NAME | COLUMN_LABEL_NAME | 200 | HARDCODED, InitSpread:159 | 표시 | 확인 필요 |

- 시트 생성 CreateSpread:133(SpdBase), 137(SpdUser), 머리글 1행, 메타 행 없음
- SetSheetHeaderColumn(InitSpread:150, 157) 호출 뒤 AddTextColumn 2개 추가함
- SetTitleSet:304~311 이 svTarget 에 8컬럼 기록함. 하드코딩 컬럼은 2개라 나머지 6개(SMALL_CLASS_LABEL_NAME, LARGE_CLASS_LABEL_NAME, SORT_METHOD_CODE, SORT_ORDER_NO, USER_SORT_METHOD_CODE, USER_SELECTABLE_FLAG) 생성 위치 확인 필요
- grid_effective.csv 는 SpdUser COLUMN_NAME 헤더를 ColumnName 으로, 표시 컬럼을 2개로 기록함. 코드 원문은 헤더 COLUMN_NAME, 표시 1개임
- division 14종 차이 없음

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 메인 this.Load | Form_Load | CreateSpread > RefreshSheetHeader > GetSpdTitle | SCP.SCP0104_GET_SPREAD_TITLE | spdMain 시트 생성, 머리글 구성 |
| clbDivision.SelectedIndexChanged | clbDivision_SelectedIndexChanged | BeforeFindData > RefreshSheetHeader > GetSpdTitle | SCP.SCP0104_GET_SPREAD_TITLE | spdMain 머리글 갱신 |
| cboVersion.SelectedIndexChanged | cboVersion_SelectedIndexChanged | BeforeFindData > RefreshSheetHeader > GetSpdTitle | SCP.SCP0104_GET_SPREAD_TITLE | spdMain 머리글 갱신 |
| cboVersionSeq.SelectedIndexChanged | cboVersionSeq_SelectedIndexChanged | BeforeFindData > RefreshSheetHeader > GetSpdTitle | SCP.SCP0104_GET_SPREAD_TITLE | spdMain 머리글 갱신 |
| rgrpDivisionType.SelectedIndexChanged | rgrpDivisionType_SelectedIndexChanged | BeforeFindData > RefreshSheetHeader > GetSpdTitle | SCP.SCP0104_GET_SPREAD_TITLE | spdMain 머리글 갱신 |
| btnColumn.Click | btnColumn_Click | BeforeFindData > RefreshSheetHeader > GetSpdTitle | SCP.SCP0104_GET_SPREAD_TITLE | spdMain 머리글 갱신. 팝업 열기 미추출 |
| clbSite.SelectedIndexChanged | clbSite_SelectedIndexChanged | 경로 미추출 | 없음 | 확인 필요 |
| clbPlant.SelectedIndexChanged | clbPlant_SelectedIndexChanged | 경로 미추출 | 없음 | 확인 필요 |
| clbFactory.SelectedIndexChanged | clbFactory_SelectedIndexChanged | 경로 미추출 | 없음 | 확인 필요 |
| clbLine.SelectedIndexChanged | clbLine_SelectedIndexChanged | 경로 미추출 | 없음 | 확인 필요 |
| clbOperation.SelectedIndexChanged | clbOperation_SelectedIndexChanged | 경로 미추출 | 없음 | 확인 필요 |
| 메인 FindButton | FindData | FindDataMain > SetQueryInfoGet:1598 | SCP.SCP0107_GET_CAPA_TEEP_ASSEMBLY 또는 SCP.SCP0107_GET_CAPA_TEEP_ELTR | 현재 시트(ASSEMBLY, ELTR)에 결과 표시, SetVisibleSheetColumns, MergeKeyColumns |
| 팝업 생성 | .ctor | GetTitleSet:410 > SetTitleSet | SCM.SCM0002_GET_TITLESET_POPUP | spdBase, spdUser 목록 표시 |
| 팝업 this.Load | Form_Load | 경로 미추출 | 없음 | 확인 필요 |
| 팝업 FindButton | FindData | FindData:445, SEL_COLUMN 머리글 변경(437) | SCP.SCP0083_GET_DIO_REPORT_H | 반영 시트 확인 필요 |
| 진입점 없음 | 없음 | 필드 dtYesOrNo:70 | biz:CommonData.YesOrNo | 사용처 확인 필요 |

- 메인 조회 엔드포인트 원문: SCP.SCP0107_GET_CAPA_TEEP_ASSEMBLY|SCP.SCP0107_GET_CAPA_TEEP_ELTR
- 패턴 원문 `SCP.SCP0107_GET_CAPA_TEEP_{?_sheet_name}`. 시트 ASSEMBLY 는 SCP0107_GET_CAPA_TEEP_ASSEMBLY, 시트 ELTR 은 SCP0107_GET_CAPA_TEEP_ELTR 호출함

## 6. 검증, 메시지

- 조회조건 필수값 검증 코드 미추출, 확인 필요
- 메시지 원문 Fact Pack 미기재, 확인 필요
- 팝업 FindData:437 머리글 텍스트 상수 SEL_COLUMN_TEXT 값 확인 필요

## 7. 권한(C/R/U/D)

| 구분 | 사실 |
|---|---|
| C | 화면 저장 기능 없음. 팝업 진입 때 SCM0002_GET_TITLESET_POPUP 전이 객체가 SCM_MST_TITLESET_USER INSERT 함 |
| R | SCP0104_GET_SPREAD_TITLE, SCP0107_GET_CAPA_TEEP_ASSEMBLY, SCP0107_GET_CAPA_TEEP_ELTR, SCM0002_GET_TITLESET_POPUP, SCP0083_GET_DIO_REPORT_H |
| U | 없음 |
| D | 없음 |
| 권한 메타 | TB_FX_GroupMenuAuth 5행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행, TB_FX_Favorite 3행. 값 확인 필요 |
| 코드 분기 | SetVisibleSheetColumns:1459 IsEditMode 1곳 |

## 8. To-Be 전환 메모

| 번호 | AS-IS | To-Be 전환 내용 |
|---:|---|---|
| 1 | FpSpread 머리글 3행, ColumnHeaderSpan 병합 | Wijmo FlexGrid columnHeaders 3행, allowMerging ColumnHeaders 로 같은 라벨 병합 구현 |
| 2 | spdMain 시트 탭 _SHEETS 키별 | 시트 탭 ASSEMBLY, ELTR. 키 값 확정 뒤 탭 구성 |
| 3 | SP 이름 문자열 결합(SetQueryInfoGet:1598) | BE 가 시트 구분 파라미터로 SP 2개 중 1개를 고름. SQL ID 하드코딩 금지 규칙 적용 |
| 4 | UsrCheckedList 7개 | Wijmo MultiSelect. GetCheckedListValue, GetCheckedListValueNone 반환 형식 차이 확인 뒤 파라미터 형식 결정 |
| 5 | 메인 SP 임시 테이블 #TBLSCP0107_* 25개, #TBLSCP0104_* | Oracle GTT 또는 WITH 절로 변환 |
| 6 | STRING_SPLIT, SCM_ARR_SPL_CNT | MSSQL 함수임. Oracle 분할 함수로 바꿈 |
| 7 | 동적 SQL 2곳(ASSEMBLY, ELTR), SCP0083_GET_DIO_REPORT_H 동적 SQL | Oracle 동적 SQL, SYS_REFCURSOR 로 변환. 날짜 컬럼 펼치기는 Oracle 컬럼 1000개 한도 점검 대상 |
| 8 | 날짜 머리글 SCP0104_GET_SPREAD_TITLE 별도 호출 | 머리글 조회 API 와 데이터 조회 API 분리 유지. 조건 변경 때 머리글 재조회 시점 AS-IS 와 같게 둠 |
| 9 | SCM0002_GET_TITLESET_POPUP 안 INSERT | 조회 API 에서 쓰기 발생함. 트랜잭션 처리 대상 |
| 10 | 팝업 splMain 좌/우, 중앙 이동 버튼 | 모달 팝업 안 FlexGrid 2개와 이동 버튼 |
| 11 | usrButtonList2 Visible false | 전환 제외 후보, 확인 필요 |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | _SHEETS 키 값과 시트 탭 순서 |
| 2 | spdMain Dock 값, 폼 높이 |
| 3 | 조회조건 행 배치 좌표 |
| 4 | clbDivision, txtPlanType, rgrpDivisionType, btnColumn 라벨 원문 |
| 5 | 조회조건 목록 데이터 출처, 초기값, 필수여부 |
| 6 | 팝업 여는 위치, btnRight, btnLeft 배선 |
| 7 | 팝업 FindData SCP0083_GET_DIO_REPORT_H 결과 반영 시트 |
| 8 | 메인 그리드 셀 타입, 편집 가능 여부 |
| 9 | SetVisibleSheetColumns:1459 컬럼 목록 전체 |
| 10 | 팝업 iSplitter, iWidth2 값 |

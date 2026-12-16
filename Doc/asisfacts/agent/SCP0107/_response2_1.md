=== FILE: business_analysis.md ===
# SCP0107 업무분석서

## 1. 업무 목적, 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0107 |
| 메인 클래스 | SCP0107_CAPA_TEEP_Report |
| 팝업 클래스 | SCP0107_CAPAReportPopup, 폼 Text "CAPA Column Setting" |
| 업무 목적 | 클래스명 기준 CAPA TEEP 리포트 조회 화면임. 업무 정의서 미확인 |
| 처리 유형 | 조회 전용임. 호출 SP 5개 이름이 GET 으로 시작하고 저장 SP 호출 없음 |
| 쓰기 발생 | SCM0002_GET_TITLESET_POPUP 전이 객체에 INSERT SCM_MST_TITLESET_USER 있음 |
| 메인 시트 | ASSEMBLY, ELTR 2개가 SP 이름 패턴 후보와 일치함. _SHEETS 키 값 확인 필요 |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.csproj, .sln 미등록 |
| 주석 처리 호출 | 0건 |

대상 엔드포인트 5개
- SCP.SCP0104_GET_SPREAD_TITLE
- SCP.SCP0107_GET_CAPA_TEEP_ASSEMBLY|SCP.SCP0107_GET_CAPA_TEEP_ELTR
- SCM.SCM0002_GET_TITLESET_POPUP
- SCP.SCP0083_GET_DIO_REPORT_H
- biz:CommonData.YesOrNo

## 2. 사용자 시나리오

| 번호 | 행위 | 시스템 처리 | 결과 |
|---|---|---|---|
| S1 | 화면 진입 | Form_Load > CreateSpread > RefreshSheetHeader > GetSpdTitle:1204 가 SCP.SCP0104_GET_SPREAD_TITLE 호출함 | spdMain 에 _SHEETS 키별 시트 생성, 머리글 3행, 메타 컬럼과 날짜 머리글 구성함 |
| S2 | clbDivision, cboVersion, cboVersionSeq, rgrpDivisionType 값 변경 | 각 SelectedIndexChanged 핸들러 > BeforeFindData > RefreshSheetHeader > GetSpdTitle 이 SCP.SCP0104_GET_SPREAD_TITLE 호출함 | spdMain 머리글 다시 구성함 |
| S3 | btnColumn 클릭 | btnColumn_Click > BeforeFindData > RefreshSheetHeader > GetSpdTitle 이 SCP.SCP0104_GET_SPREAD_TITLE 호출함 | spdMain 머리글 다시 구성함. 팝업 열기 경로 미추출 |
| S4 | clbSite, clbPlant, clbFactory, clbLine, clbOperation 값 변경 | 각 SelectedIndexChanged 핸들러 실행함 | 엔드포인트 경로 미추출. 하위 목록 갱신 여부 확인 필요 |
| S5 | 조회 버튼(FindButton) 클릭 | FindData > FindDataMain > SetQueryInfoGet:1598 이 `SCP.SCP0107_GET_CAPA_TEEP_{?_sheet_name}` 으로 SP 이름 결정함 | ASSEMBLY 시트는 SCP0107_GET_CAPA_TEEP_ASSEMBLY, ELTR 시트는 SCP0107_GET_CAPA_TEEP_ELTR 결과 표시함 |
| S6 | 팝업 생성 | SCP0107_CAPAReportPopup .ctor > GetTitleSet:410 이 SCM.SCM0002_GET_TITLESET_POPUP 호출함 | spdBase, spdUser 에 컬럼 목록 표시함. SetTitleSet:304~311 이 svTarget 8컬럼 기록함 |
| S7 | 팝업 조회 버튼(FindButton) 클릭 | FindData:445 가 SCP.SCP0083_GET_DIO_REPORT_H 호출함. FindData:437 이 SEL_COLUMN 머리글을 SEL_COLUMN_TEXT 로 바꿈 | 결과 반영 대상 시트 확인 필요 |
| S8 | 팝업 btnRight, btnLeft 클릭 | 이벤트 배선 미추출 | 확인 필요 |

## 3. 업무 흐름도

```
[화면 진입]
  Form_Load
    → CreateSpread:1190 (foreach kvp in _SHEETS, AddSheet 머리글 3행)
    → RefreshSheetHeader
    → GetSpdTitle:1204 [SCP.SCP0104_GET_SPREAD_TITLE]
    → SetSheetHeaderColumnSCP:1279 (_si, 3, refreshAllColumn, _fixed_column_name)

[조회조건 변경: clbDivision, cboVersion, cboVersionSeq, rgrpDivisionType / btnColumn 클릭]
  해당 핸들러
    → BeforeFindData
    → RefreshSheetHeader
    → GetSpdTitle:1204 [SCP.SCP0104_GET_SPREAD_TITLE]

[조회]
  FindButton
    → FindData
    → FindDataMain
    → SetQueryInfoGet:1598 [SCP.SCP0107_GET_CAPA_TEEP_{_sheet_name}]
        _sheet_name = ASSEMBLY → SCP0107_GET_CAPA_TEEP_ASSEMBLY
        _sheet_name = ELTR     → SCP0107_GET_CAPA_TEEP_ELTR
    → SetVisibleSheetColumns:1459
    → MergeKeyColumns:1265~1267

[팝업 CAPA Column Setting]
  .ctor → GetTitleSet:410 [SCM.SCM0002_GET_TITLESET_POPUP] → SetTitleSet:304~311
  FindButton → FindData:445 [SCP.SCP0083_GET_DIO_REPORT_H]

[진입점 미연결]
  <field:dtYesOrNo>:70 [biz:CommonData.YesOrNo]
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 |
|---|---|---|
| R01 | 메인 조회 SP 이름은 시트 이름으로 정함. 원문 `SCP.SCP0107_GET_CAPA_TEEP_{?_sheet_name}`, 후보 2건 일치함. _sheet_name 대입 위치 확인 필요 | SetQueryInfoGet:1598 |
| R02 | 머리글 조회(SCP0104_GET_SPREAD_TITLE)는 Form_Load 1회, clbDivision, cboVersion, cboVersionSeq, rgrpDivisionType 변경 때, btnColumn 클릭 때 실행함 | flow.csv 6행 |
| R03 | clbElectrodeType 변경은 이벤트 배선 없음. 값은 조회 때 getElectrodeType:497 로만 읽음 | events.csv, 4-2 |
| R04 | Division 값은 GetCheckedListValue(getDivision:203)로 읽음. Site, Plant, Building, Line, Operation, Line Type 값은 GetCheckedListValueNone 으로 읽음. 두 함수 CODE 컬럼 읽음. 두 함수 반환값 차이 확인 필요 | getSite:363, getPlant:401, getFactory:425, getLine:449, getOperation:473, getElectrodeType:497 |
| R05 | 조회조건 필수값 검증 코드 미추출. 확인 필요 | Fact Pack 미기재 |
| R06 | 날짜 머리글은 SCP0104_GET_SPREAD_TITLE 이 SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL, FN_SCP0104_GET_SPREAD_TITLE 로 만듦. 날짜 컬럼은 메타에 없음 | endpoints.csv, grid_diff 840건 |
| R07 | 메인 SP 가 날짜 버킷 임시 테이블 #TBLSCP0107_DATE_COLS, #TBLSCP0107_DAY_CNT, #TBLSCP0107_YYYYMM_DDN, #TBLSCP0107_YYYYMM_DDN_DV 를 만듦. 버킷 단위와 기간 규칙 확인 필요 | endpoints.csv objects |
| R08 | 계획 유형 임시 테이블 #TBLSCP0107_PLAN_TP 를 만듦. txtPlanType 값과의 연결 확인 필요 | endpoints.csv objects |
| R09 | MEASURE 행은 SCM_MST_SHEET_MEASURE 기준 ASSEMBLY 28행, ELTR 28행임. SP 가 #TBLSCP0107_MEASURE_ALL, #TBLSCP0107_MEASURE_VISIBLE, #TBLSCP0107_MEASURE 로 표시 행 결정함 | Fact Pack 10장 |
| R10 | 메타 컬럼 위치 기준은 _fixed_column_name 임. 날짜 컬럼이 그 뒤에 붙음 | RefreshSheetHeader:1279 datePreColumnName |
| R11 | 조회 뒤 SetVisibleSheetColumn(_si, IsEditMode, VER_ID, VER_SEQ …)로 표시 컬럼 바꿈. 목록 뒷부분 잘림, 확인 필요 | SetVisibleSheetColumns:1459 |
| R12 | 머리글 0~2행에서 이웃 컬럼 Label 이 같고 headers.Count > 1 이면 가운데 정렬, 높이 20 으로 병합함 | MergeKeyColumns:1265~1267 |
| R13 | DataTable 에 codeColumnName 이 있으면 CODE, nameColumnName 이 있으면 NAME 으로 컬럼 이름 바꿈 | ChangeColumnNameToCodeName:814, 819 |
| R14 | RefreshLine 이 _dt 의 CODE, SEQ1, SEQ2 를 읽음. 호출 핸들러 확인 필요 | RefreshLine:1041~1070 |
| R15 | 현재 버전 진행 상태는 dtProgressStatusCurr.Rows[0] PROG_STAT 로 읽음. 조회 SP 미추출 | GetCurrVersionProgessStatus:979 |
| R16 | 팝업 SetTitleSet 이 selectIndex.Keys 반복으로 svTarget 에 COLUMN_NAME, COLUMN_LABEL_NAME, SMALL_CLASS_LABEL_NAME, LARGE_CLASS_LABEL_NAME, SORT_METHOD_CODE, SORT_ORDER_NO, USER_SORT_METHOD_CODE, USER_SELECTABLE_FLAG 기록함 | SetTitleSet:304~311 |
| R17 | 팝업 SetTitleSet 이 svSource USER_SELECTABLE_FLAG, SORT_ORDER_NO 를 읽음(231~287줄). 정렬, 선택 판정 조건 원문 확인 필요 | meta_reads.csv |
| R18 | 팝업 SetFixColumnStatus 가 svSource COLUMN_NAME 을 읽음. 고정 컬럼 처리 내용 확인 필요 | SetFixColumnStatus:352 |
| R19 | 팝업 진입 때 SCM0002_GET_TITLESET_POPUP 이 SCM0002_SET_DEFAULT_TITLESET_POPUP 을 실행함. 전이 객체에 INSERT SCM_MST_TITLESET_USER 있음 | endpoints.csv |

## 5. 데이터 흐름

메인 조회 엔드포인트 원문: SCP.SCP0107_GET_CAPA_TEEP_ASSEMBLY|SCP.SCP0107_GET_CAPA_TEEP_ELTR (시트별 1건씩 아래 표에 나눔)

| 엔드포인트 | SP | 읽기 테이블, 함수 | 쓰기 테이블 | 호출 위치 |
|---|---|---|---|---|
| SCP.SCP0104_GET_SPREAD_TITLE | SCP0104_GET_SPREAD_TITLE | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_SYS_CALENDAR_M, FN_SCP0104_GET_SPREAD_TITLE | 없음 | GetSpdTitle:1204 |
| SCP.SCP0107_GET_CAPA_TEEP_ASSEMBLY | SCP0107_GET_CAPA_TEEP_ASSEMBLY | SCP_MST_CAPA_LINE, SCP_MST_CAPA_VERSION, SCP_MST_CAPA_LOSS_PLAN_LN_CUTF, SCM_MST_OPERATION_SN, SCM_MST_SHEET_MEASURE, SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_SYS_CALENDAR_M, FN_SCP0104_GET_SPREAD_TITLE, STRING_SPLIT, SCM_ARR_SPL_CNT, 동적 SQL 1곳 | 임시 테이블만(#TBLSCP0107_*, #TBLSCP0104_*) | SetQueryInfoGet:1598 |
| SCP.SCP0107_GET_CAPA_TEEP_ELTR | SCP0107_GET_CAPA_TEEP_ELTR | SCP_MST_CAPA_ELTR_LINE, SCP_MST_CAPA_ELTR_LOSS_PLAN_LN_CUTF, 동적 SQL 1곳. ASSEMBLY 와 같이 쓰는 객체 구분 확인 필요 | 임시 테이블만(#TBLSCP0107_EQP, #TBLSCP0107_TOTAL_KEY, #TBLSCP0107_TOTAL_KEY_DV 등) | SetQueryInfoGet:1598 |
| SCM.SCM0002_GET_TITLESET_POPUP | SCM0002_GET_TITLESET_POPUP | SCM_MST_SHEET_COLUMNS, SCM_MST_TITLESET_USER, SCM_MST_SHEET_MEASURE, FN_SCM_SYS_NVL, EXEC SCM0002_SET_DEFAULT_TITLESET_POPUP | SCM_MST_TITLESET_USER(INSERT) | 팝업 GetTitleSet:410 |
| SCP.SCP0083_GET_DIO_REPORT_H | SCP0083_GET_DIO_REPORT_H | 동적 SQL(DYNAMIC@SCP0083_GET_DIO_REPORT_H)만 추출됨. 참조 테이블 확인 필요 | 확인 필요 | 팝업 FindData:445 |
| biz:CommonData.YesOrNo | 없음 | Data.Common[case Type.YesOrNo] > Data.CallBizData. 원본 테이블 확인 필요 | 없음 | 필드 dtYesOrNo:70, 진입점 미연결 |

- endpoints.csv objects 는 ASSEMBLY, ELTR 두 SP 객체를 한 목록으로 기록함. EXEC:SCP0107_GET_CAPA_TEEP_ELTR 뒤에 나온 객체만 ELTR 행에 적음
- 실테이블 쓰기는 SCM_MST_TITLESET_USER 1개임

## 6. division, 권한별 변형

| 시트 | division 14종 표시 컬럼 | 필수 | 기본 | 숨김 | MEASURE 행 |
|---|---:|---:|---:|---:|---:|
| ASSEMBLY | 17 | 3 | 14 | 8 | 28 |
| ELTR | 16 | 1 | 15 | 9 | 28 |

- division 14종(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 사이 표시 컬럼 차이 없음
- 시트 사이 차이 2건. ELTR_LN_TP_CD 는 ASSEMBLY 필수(라벨 "Line Type"), ELTR 숨김(라벨 "LineType")임. OPERATION_NAME 은 ASSEMBLY 필수, ELTR 기본임
- SP 실행 결과 대조 28건(시트 2 × division 14), 차이 840건(grid_diff.csv). 날짜 컬럼은 메타에 없음으로 집계됨
- rgrpDivisionType 항목 값과 시트 선택 연결 확인 필요
- 권한 메타 TB_FX_GroupMenuAuth 5행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 있음. 행 값 확인 필요
- 코드의 권한 분기는 SetVisibleSheetColumns:1459 IsEditMode 1곳임

## 7. 외부 인터페이스

- Fact Pack 에 외부 시스템 인터페이스 없음
- biz:CommonData.YesOrNo 는 프레임워크 공통 데이터 호출(Data.CallBizData)임. 화면 진입점에 연결되지 않음

## 8. 미확정, 확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | _SHEETS 키 값, 시트 탭 순서, ASSEMBLY, ELTR 외 시트 여부 | CreateSpread:1190 |
| 2 | _sheet_name 대입 위치 | SetQueryInfoGet:1598 |
| 3 | 팝업 여는 위치. btnColumn_Click 경로에 팝업 호출 미추출 | flow.csv |
| 4 | 팝업 FindData 가 SCP0083_GET_DIO_REPORT_H 를 부르는 이유, 참조 테이블 | 팝업 FindData:445 |
| 5 | 조회조건 UsrCheckedList 7개, UsrCombo 2개 목록 데이터 출처 | 엔드포인트 미추출 |
| 6 | clbSite, clbPlant, clbFactory, clbLine, clbOperation 핸들러 처리 내용 | events.csv, 경로 미추출 |
| 7 | rgrpDivisionType 항목 값, 기본값 | props.csv 미기재 |
| 8 | txtPlanType 값 출처 | props.csv 미기재 |
| 9 | PROG_STAT 조회 SP | GetCurrVersionProgessStatus:979 |
| 10 | dtYesOrNo 사용처 | 필드 선언:70 |
| 11 | 날짜 버킷 단위, 기간, 최대 컬럼 수 | SCP0104_GET_SPREAD_TITLE, #TBLSCP0107_DATE_COLS |
| 12 | 조회조건 필수값 검증, 메시지 원문 | Fact Pack 미기재 |
| 13 | ASSEMBLY, ELTR 두 SP 가 같이 쓰는 객체의 SP별 구분 | endpoints.csv objects |
| 14 | TB_FX_GroupMenuAuth 5행 권한 값 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |

=== FILE: screen_design.md ===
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

=== FILE: unit_test.md ===
# SCP0107 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0107-001 | 초기화 | 메뉴 권한 있음 | SCP0107 화면 연다 | 없음 | Form_Load 실행, SCP0104_GET_SPREAD_TITLE 1회 호출, spdMain 머리글 3행 생성함 | Form_Load, SCP.SCP0104_GET_SPREAD_TITLE, SCP0104_GET_SPREAD_TITLE |
| TC-SCP0107-002 | 초기화 | TC-001 완료 | spdMain 시트 탭 확인 | 없음 | ASSEMBLY, ELTR 시트 탭 생성됨. 탭 순서 확인 필요 | CreateSpread:1190, ASSEMBLY, ELTR |
| TC-SCP0107-003 | 초기화 | TC-001 완료 | txtPlanType 입력 시도 | 임의 문자 | 입력 안 됨(Enabled false) | txtPlanType, props.csv 473 |
| TC-SCP0107-004 | 이벤트 | TC-001 완료 | clbDivision 선택 변경 | Division 81 체크 | clbDivision_SelectedIndexChanged 실행, SCP0104_GET_SPREAD_TITLE 재호출, spdMain 머리글 갱신함 | clbDivision_SelectedIndexChanged, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0107-005 | 이벤트 | TC-001 완료 | cboVersion 값 변경 | Plan Month 목록 2번째 값 | cboVersion_SelectedIndexChanged 실행, 머리글 날짜 컬럼이 바뀐 Plan Month 기준으로 갱신됨 | cboVersion_SelectedIndexChanged, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0107-006 | 이벤트 | TC-001 완료 | cboVersionSeq 값 변경 | Version 목록 2번째 값 | cboVersionSeq_SelectedIndexChanged 실행, spdMain 머리글 갱신함 | cboVersionSeq_SelectedIndexChanged, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0107-007 | 이벤트 | TC-001 완료 | rgrpDivisionType 항목 변경 | 항목 값 확인 필요 | rgrpDivisionType_SelectedIndexChanged 실행, spdMain 머리글 갱신함 | rgrpDivisionType_SelectedIndexChanged, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0107-008 | 이벤트 | TC-001 완료 | btnColumn 클릭 | 없음 | btnColumn_Click 실행, SCP0104_GET_SPREAD_TITLE 재호출함. 팝업 열림 여부 AS-IS 실측 대조 필요 | btnColumn_Click, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0107-009 | 이벤트 | TC-001 완료 | clbSite 선택 변경 | Site 목록 1건 체크 | clbSite_SelectedIndexChanged 실행, 예외 없음. 하위 목록(clbPlant) 갱신 여부 AS-IS 실측 대조 필요 | clbSite_SelectedIndexChanged |
| TC-SCP0107-010 | 이벤트 | TC-009 완료 | clbPlant 선택 변경 | Plant 목록 1건 체크 | clbPlant_SelectedIndexChanged 실행, 예외 없음. 하위 목록(clbFactory) 갱신 여부 AS-IS 실측 대조 필요 | clbPlant_SelectedIndexChanged |
| TC-SCP0107-011 | 이벤트 | TC-010 완료 | clbFactory 선택 변경 | Building 목록 1건 체크 | clbFactory_SelectedIndexChanged 실행, 예외 없음. 하위 목록(clbLine) 갱신 여부 AS-IS 실측 대조 필요 | clbFactory_SelectedIndexChanged |
| TC-SCP0107-012 | 이벤트 | TC-011 완료 | clbLine 선택 변경 | Line 목록 1건 체크 | clbLine_SelectedIndexChanged 실행, 예외 없음. RefreshLine 호출 여부 확인 필요 | clbLine_SelectedIndexChanged, RefreshLine:1041 |
| TC-SCP0107-013 | 이벤트 | TC-001 완료 | clbOperation 선택 변경 | Operation 목록 1건 체크 | clbOperation_SelectedIndexChanged 실행, 예외 없음. 처리 내용 AS-IS 실측 대조 필요 | clbOperation_SelectedIndexChanged |
| TC-SCP0107-014 | 이벤트 | TC-001 완료 | clbElectrodeType 선택 변경 | Line Type 목록 1건 체크 | 머리글 재조회 없음(이벤트 배선 없음). 조회 때 값 전달됨 | clbElectrodeType, getElectrodeType:497 |
| TC-SCP0107-015 | 조회 | ASSEMBLY 시트 선택 | 조회조건 입력 뒤 조회 버튼 클릭 | Division 81, Plan Month, Version 목록 첫 값 | SetQueryInfoGet 이 SCP0107_GET_CAPA_TEEP_ASSEMBLY 호출, ASSEMBLY 시트에 결과 표시함 | FindData, SetQueryInfoGet:1598, SCP.SCP0107_GET_CAPA_TEEP_ASSEMBLY, SCP0107_GET_CAPA_TEEP_ASSEMBLY, ASSEMBLY |
| TC-SCP0107-016 | 조회 | ELTR 시트 선택 | 조회조건 입력 뒤 조회 버튼 클릭 | Division 81, Plan Month, Version 목록 첫 값 | SetQueryInfoGet 이 SCP0107_GET_CAPA_TEEP_ELTR 호출, ELTR 시트에 결과 표시함 | FindData, SetQueryInfoGet:1598, SCP.SCP0107_GET_CAPA_TEEP_ELTR, SCP0107_GET_CAPA_TEEP_ELTR, ELTR |
| TC-SCP0107-017 | 조회 | ASSEMBLY 시트 선택 | 데이터 없는 조건으로 조회 버튼 클릭 | clbLine 에서 CAPA 데이터 없는 Line 1건 | spdMain 데이터 0행, 머리글 유지함. 안내 메시지 원문 확인 필요 | SCP.SCP0107_GET_CAPA_TEEP_ASSEMBLY|SCP.SCP0107_GET_CAPA_TEEP_ELTR |
| TC-SCP0107-018 | 조회 | DB 의 SCP0107_GET_CAPA_TEEP_ELTR 실행 권한 회수 또는 BE 오류 응답 모의 | ELTR 시트에서 조회 버튼 클릭 | Division 81 | 오류 응답 받음, 이전 그리드 데이터 처리와 메시지 원문 확인 필요 | SCP.SCP0107_GET_CAPA_TEEP_ASSEMBLY|SCP.SCP0107_GET_CAPA_TEEP_ELTR |
| TC-SCP0107-019 | 조회 | 머리글 SP 오류 응답 모의 | 화면 연다 | 없음 | SCP0104_GET_SPREAD_TITLE 오류 응답 받음. 날짜 머리글 미생성, 메시지 원문 확인 필요 | Form_Load, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0107-020 | 그리드 | TC-015 완료 | spdMain ASSEMBLY 시트 컬럼 확인 | 없음 | 표시 17(필수 ELTR_LN_TP_CD "Line Type", MEASURE_NAME, OPERATION_NAME 포함), 숨김 8(FACTORY_ID, LINE_ID, PLANT_ID, SITE_ID, SORT_ORDER_NO, SORT_ORDER_NO_GR, VER_ID, VER_SEQ) | ASSEMBLY, SCM_MST_SHEET_COLUMNS |
| TC-SCP0107-021 | 그리드 | TC-016 완료 | spdMain ELTR 시트 컬럼 확인 | 없음 | 표시 16, 숨김 9. ELTR_LN_TP_CD "LineType" 숨김, OPERATION_NAME 표시 | ELTR, SCM_MST_SHEET_COLUMNS |
| TC-SCP0107-022 | 그리드 | TC-015 완료 | 머리글 0~2행 병합 확인 | 없음 | 이웃 컬럼 Label 같으면 가운데 정렬, 높이 20 으로 병합됨 | MergeKeyColumns:1265~1267, ASSEMBLY |
| TC-SCP0107-023 | 그리드 | TC-015 완료 | 날짜 컬럼 위치, 개수 확인 | 없음 | _fixed_column_name 뒤에 날짜 컬럼 붙음. 개수는 SCP0104_GET_SPREAD_TITLE 결과 행 수와 같음 | RefreshSheetHeader:1279, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0107-024 | 그리드 | TC-015 완료 | MEASURE 행 확인 | 없음 | MEASURE 표시 행이 SCM_MST_SHEET_MEASURE ASSEMBLY 28행 기준으로 구성됨 | SCM_MST_SHEET_MEASURE, ASSEMBLY |
| TC-SCP0107-025 | division | ASSEMBLY 시트 선택 | clbDivision 값을 바꿔 가며 조회 14회 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 14회 표시 컬럼 17 같음 | clbDivision_SelectedIndexChanged, ASSEMBLY, grid_rule.csv |
| TC-SCP0107-026 | division | ELTR 시트 선택 | clbDivision 값을 바꿔 가며 조회 14회 | TC-025 와 같은 14종 | 14회 표시 컬럼 16 같음 | clbDivision_SelectedIndexChanged, ELTR, grid_rule.csv |
| TC-SCP0107-027 | 초기화 | 팝업 여는 위치 확인 완료 | SCP0107_CAPAReportPopup 연다 | 없음 | 폼 Text "CAPA Column Setting", 600×400. Form_Load 실행, GetTitleSet 이 SCM0002_GET_TITLESET_POPUP 호출함 | Form_Load, SCM.SCM0002_GET_TITLESET_POPUP, SCM0002_GET_TITLESET_POPUP |
| TC-SCP0107-028 | 저장 | 사용자 SCM_MST_TITLESET_USER 행 없음 | 팝업 연다 | 없음 | SCM_MST_TITLESET_USER 에 기본 타이틀셋 행 INSERT 됨. 행 수 사전 0건, 사후 건수 확인 | SCM.SCM0002_GET_TITLESET_POPUP, SCM0002_SET_DEFAULT_TITLESET_POPUP |
| TC-SCP0107-029 | 그리드 | TC-027 완료 | spdBase 컬럼 확인 | 없음 | COLUMN_LABEL_NAME 폭 200 표시, COLUMN_NAME(헤더 ColumnName) 숨김 | SpdBase, InitSpread:151, 152 |
| TC-SCP0107-030 | 그리드 | TC-027 완료 | spdUser 컬럼 확인 | 없음 | COLUMN_LABEL_NAME 폭 200 표시, COLUMN_NAME(헤더 COLUMN_NAME) 숨김 | SpdUser, InitSpread:158, 159 |
| TC-SCP0107-031 | 그리드 | TC-027 완료 | spdBase 에서 행 선택 뒤 btnRight 클릭 | COLUMN_LABEL_NAME 1행 | spdUser 에 8컬럼 값 기록됨. btnRight 배선 확인 필요 | SetTitleSet:304~311, SpdUser |
| TC-SCP0107-032 | 조회 | TC-027 완료 | 팝업 조회 버튼(usrButtonList1) 클릭 | 없음 | SCP0083_GET_DIO_REPORT_H 호출, SEL_COLUMN 머리글 변경됨. 결과 반영 시트 확인 필요 | FindData:445, SCP.SCP0083_GET_DIO_REPORT_H, SCP0083_GET_DIO_REPORT_H |
| TC-SCP0107-033 | 조회 | SCP0083_GET_DIO_REPORT_H 오류 응답 모의 | 팝업 조회 버튼(usrButtonList1) 클릭 | 없음 | 오류 응답 받음. 메시지 원문 확인 필요 | SCP.SCP0083_GET_DIO_REPORT_H |
| TC-SCP0107-034 | 초기화 | SCM0002_GET_TITLESET_POPUP 빈 결과 모의 | 팝업 연다 | 없음 | spdBase, spdUser 데이터 0행. 메시지 원문 확인 필요 | SCM.SCM0002_GET_TITLESET_POPUP, SpdBase, SpdUser |
| TC-SCP0107-035 | 초기화 | TC-001 완료 | dtYesOrNo 값 로드 여부 확인 | 없음 | 화면 진입점에서 호출 경로 없음. 사용처 확인 필요 | biz:CommonData.YesOrNo, <field:dtYesOrNo>:70 |
| TC-SCP0107-036 | 권한 | 권한 그룹 2종 계정 준비 | 각 계정으로 SCP0107 연다 | TB_FX_GroupMenuAuth 5행 그룹 | 그룹별 화면 열림, 버튼 표시가 TB_FX_GroupMenuAuth 값과 같음. 행 값 확인 필요 | TB_FX_GroupMenuAuth, SetVisibleSheetColumns:1459 |

- 메인 조회 엔드포인트 원문: SCP.SCP0107_GET_CAPA_TEEP_ASSEMBLY|SCP.SCP0107_GET_CAPA_TEEP_ELTR (TC-015, 016, 017, 018)
- 주석 처리 호출 0건, 테스트 케이스 없음

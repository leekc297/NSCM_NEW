=== FILE: business_analysis.md ===
# SCP0098 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0098 |
| 화면명 원문 | "Production Plan Line" (SCP0098_CAPAReprotSmall.Designer.cs:1025) |
| 메인 클래스 | SCP0098_CAPAReprotSmall |
| 팝업 클래스 | SCP0098_CopySelect_Popup (Text 원문 "Select Copy Type", 호출부 3733줄에서 "Copy Type" 으로 바꿈) |
| 업무 목적 | 라인, 품목, Measure 단위 Capa 값을 기간별로 조회하고 SCP_MST_CAPA, SCP_MST_CAPA_WORK 에 저장함. 전 주 또는 전 월 Capa 데이터를 금 주 또는 금 월로 복사함 |
| 목적 근거 | 저장 SP 3개의 MERGE 대상 테이블, 팝업 label_msg 원문 "Week : 전 주 데이터를 금 주로 복사\r\nMonth : 전 월 데이터를 금 월로 복사". 업무 목적 문구 원문은 없음 |
| 현행 진입점 | Form_Load, CboDivision_SelectedIndexChanged, FindButton, SaveButton, btnCopyData_Click, BtnMeasure_Click, cboBucketType_SelectedIndexChanged 7개 (엔드포인트 호출 경로 있음) |
| 범위 제외 | 진입점 미연결 5건: 필드 dtElectrodeType(52줄, code=LookupCommon), SaveData_CAPA(2764), SaveData_CAPA_PRODUCT_RATE(2832), SaveData_CAPA_PRODUCT_RATE_OLD(2900), SaveData_CAPA_WORK(2969). 현행 호출 경로 없음 |
| 주석 처리된 호출 | 0건 |

## 2. 사용자 시나리오

| 순 | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 진입 | Form_Load > InitControls > SetChangedControl 이 `biz:CommonData.CommonDataList` 를 code PlantByDivisionOperation(1874), DATE_WEEKLY(1883), LineByOperation(1890)로 3회 호출함. GetLastRange 가 `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`(3075), GetDayRange 가 `SCP.SCM0001_GET_SCP_DAY_PERIOD`(3095)를 호출함. CreateSpread > InitSpread > SetSpreadInit > GetSpdTitle 이 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`(3040)을 호출함. GetSpdTitle2 가 `SCM.SCM_SYS_GET_SPREAD_TITLE`(3363)을 호출함 | 조회조건 후보값과 기간 기본값이 채워지고 시트 CAPA_SMALL 헤더가 만들어짐. cboDivision 은 Enabled=false(Form_Load:183) |
| 2 | Div 변경 | CboDivision_SelectedIndexChanged 가 SetChangedControl(공통코드 3종)과 GetLastRange(`SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`)를 호출함 | 공통코드 결과와 기간 기본값이 다시 채워짐. code 별 대상 컨트롤은 확인 필요 |
| 3 | Bucket 변경 | cboBucketType_SelectedIndexChanged > InitSpread > SetSpreadInit > GetSpdTitle 이 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 을 호출함 | Grid 날짜 컬럼이 다시 만들어짐 |
| 4 | Measure 버튼 클릭 | BtnMeasure_Click > InitSpread > SetSpreadInit > GetSpdTitle 이 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 을 호출함 | Grid 다시 초기화됨. Measure 선택 화면 여부는 확인 필요 |
| 5 | 조회 | FindButton > FindData_Main 이 SpdMain_Changed 연결을 떼고(644) `SCP.SCP0098_GET_CAPA_MobilityIT`(702)를 호출한 뒤 InitSpread 경로로 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 을 호출함. RowCount > 0 이면 SetSpreadColumn(753) 실행 후 SpdMain_Changed 를 다시 연결함(780) | 시트 CAPA_SMALL 에 조회 결과 표시 |
| 6 | 저장 | SaveButton > SaveDataFull 이 `SCP.SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE`(2219) → `SCP.SCP0098_SAVE_SCP_CAPA`(2275) → `SCP.SCP0098_SAVE_SCP_CAPA_WORK`(2332) 순으로 호출한 뒤 FindData_Main 으로 재조회함 | SCP_MST_CAPA_WORK, SCP_MST_CAPA MERGE, SCM_SYS_LOG_BATCH 기록, Grid 재조회 |
| 7 | Copy Data 클릭 | btnCopyData_Click 이 SCP0098_CopySelect_Popup 을 띄움. 선택 후 `biz:AppService.GeneralRunProcedureCustomTable`(procedure=SCP0098_COPY_MONTH_WEEK) 경로로 `SCP\Master\SCP0098_CAPAReprotSmall#SCP0098_COPY_MONTH_WEEK`(3762)를 실행함. result_code(3766), err_code(3773), err_message(3775)를 읽음. SCM_SYS_LOG_BATCH 메서드가 `SCP.PR_SCM_SYS_LOG_BATCH`(3336)를 호출한 뒤 FindData_Main 으로 재조회함 | SCP_MST_CAPA_WORK, SCP_MST_CAPA MERGE, 로그 기록, Grid 재조회 |
| 8 | 품목 버튼 클릭 | btnItemId_Click 이 txtItemId.Text 에 sItemId 를 넣음(3411) | Material 입력값 채워짐. 팝업 종류 확인 필요 |
| 9 | Input 클릭 | btnInput_Click | 엔드포인트 호출 없음. 처리 내용 확인 필요 |
| 10 | Excel 클릭 | ExcelButton 이 select_popup 을 띄움(Text "SELECT Excel Export Option", 547) | 선택지와 출력 방식 확인 필요 |

## 3. 업무 흐름도

```
[화면 진입] Form_Load
  1. 공통코드 3종 조회 (biz:CommonData.CommonDataList: PlantByDivisionOperation, DATE_WEEKLY, LineByOperation)
  2. 기간 기본값 조회 (SCM0001_GET_SCP_DAILY_PLAN_PERIOD → SCM0001_GET_SCP_DAY_PERIOD)
  3. 시트 CAPA_SMALL 생성 → 메타 헤더(SetSheetHeaderColumn) → 날짜 컬럼(SCP0009_GET_SHEET_CALENDAR_3SPAN)
  4. 컬럼 타이틀 조회 (SCM_SYS_GET_SPREAD_TITLE)
        │
[조건 변경] Div → 공통코드 3종 + SCM0001_GET_SCP_DAILY_PLAN_PERIOD
            Bucket, Measure → SCP0009_GET_SHEET_CALENDAR_3SPAN (Grid 재초기화)
        │
[조회] FindButton → SCP0098_GET_CAPA_MobilityIT → Grid 표시 (DAILY 표시 규칙 적용)
        │
[편집] Grid 셀 수정, 붙여넣기 (SpdMain_Changed, SpdMain_ClipboardPasting, SpdMain_ClipboardPasted)
        │
[저장] SaveButton → SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE → SCP0098_SAVE_SCP_CAPA → SCP0098_SAVE_SCP_CAPA_WORK → 재조회
        │
[복사] btnCopyData_Click → 팝업(Week/Month) → SCP0098_COPY_MONTH_WEEK → 결과 확인 → PR_SCM_SYS_LOG_BATCH → 재조회
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 |
|---:|---|---|
| R01 | Div, Period 는 필수임. 라벨 원문 "Div *", "Period*" | props.csv Designer.cs:728, 766 |
| R02 | 화면 진입 후 cboDivision 은 비활성임 | Form_Load:183 Enabled=false |
| R03 | Bucket 라벨 항목 lblBucket 은 Enabled=false 임 | Designer.cs:869 |
| R04 | 저장 SP 호출 순서는 SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE → SCP0098_SAVE_SCP_CAPA → SCP0098_SAVE_SCP_CAPA_WORK 임. 저장 후 재조회함 | SaveDataFull 2219, 2275, 2332, FindData_Main 702 |
| R05 | 저장 SP 3개는 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 을 참조함. 배열 파라미터 구분자 형식은 확인 필요 | endpoints.csv objects |
| R06 | 저장 SP 3개와 복사 SP 는 SCM_SYS_LOG_BATCH 에 로그를 남김. 저장 SP 는 PR_SCM_SYS_LOG_BATCH, 복사 SP 는 PR_SCM_SYS_LOG_BATCH_CALL_TRAN 을 EXEC 함 | endpoints.csv objects |
| R07 | 저장 SP 별 대상 행 구분 조건(변경 행, Measure 값)은 미추출. 확인 필요 | SaveDataFull |
| R08 | 복사 구분은 Week(전 주 → 금 주), Month(전 월 → 금 월) 2종임 | 팝업 label_msg 원문 |
| R09 | 복사 결과는 result.Rows[0] 의 result_code, err_code, err_message 로 판정함. 성공 코드 값은 확인 필요 | meta_reads.csv 3766, 3773, 3775 |
| R10 | 조회 중에는 SpdMain_Changed 를 뗌(644) 그리고 조회 후 다시 붙임(780) | events.csv |
| R11 | 조회 결과 RowCount > 0 일 때만 SetSpreadColumn 을 실행함 | grid_code.csv FindData_Main:753 |
| R12 | 날짜 컬럼은 SCP0009_GET_SHEET_CALENDAR_3SPAN 결과 행마다 숫자 컬럼(폭 75)으로 만듦. COLUMN_NAME 의 1번째 이후 위치에 "B_" 가 있으면 만들지 않음 | InitSpreadDateColumn:336 |
| R13 | DAY_CODE "SAT" 컬럼은 Blue, "SUN" 컬럼은 Red 글자색임 | InitSpreadDateColumn:340 |
| R14 | Bucket "DAILY" 일 때 D_ 컬럼 표시(텍스트 셀, 오른쪽 정렬), M_ 컬럼 표시, W_ 컬럼 숨김, PR_M_ 컬럼 숨김 | SetSpreadColumn:3234~3249 |
| R15 | Bucket "DAILY" 일 때 SetLayout 은 D_ 컬럼 표시 = chkDetail.Checked, M_ 컬럼 표시 = !isDetail 로 설정함 | SetLayout:3202, 3204 |
| R16 | DAILY 외 Bucket 값의 컬럼 규칙은 미추출. 확인 필요 | grid_code.csv |
| R17 | 날짜 헤더 3단: 0행 LARGE_CLASS_LABEL_NAME, 1행 SMALL_CLASS_LABEL_NAME, 2행 "Capa/일" 또는 "SUM" | InitSpreadDateColumn:348~383 |
| R18 | 시트 Tag = string.Format(GetNowMonth(), "월\r\nCapa/일(OEE 반영)") | SetSpreadInit:279 |
| R19 | 기간 기본값은 SCM0001_GET_SCP_DAILY_PLAN_PERIOD(SCM_MST_DIVISION 조회)와 SCM0001_GET_SCP_DAY_PERIOD(SCM_SYS_CALENDAR_M, FN_MULTY_TIME, FN_WEEKOFDAY_DATE)로 정함. 계산식은 확인 필요 | endpoints.csv |
| R20 | GetDayRange 는 GetCheckedListValue(3091)로 체크 목록 CODE 를 파라미터로 씀. 대상 컨트롤 확인 필요 | Fact Pack 4-2 |

## 5. 데이터 흐름

| 엔드포인트 | SP | 읽기 | 쓰기 | 호출 진입점 |
|---|---|---|---|---|
| `biz:CommonData.CommonDataList` | UP_FX_GetCommonDataList | PlantByDivisionOperation: SCM_MST_SITE. DATE_WEEKLY: SCP_PLAN_VERSION_V, SCM_SYS_CALENDAR_M, SCP_PLN_INTERFACE_YN. LineByOperation: SCM_MST_LINE_SN, SCM_MST_SITE, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | Form_Load, CboDivision_SelectedIndexChanged |
| `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | SCM_MST_DIVISION | 없음 | Form_Load, CboDivision_SelectedIndexChanged |
| `SCP.SCM0001_GET_SCP_DAY_PERIOD` | SCM0001_GET_SCP_DAY_PERIOD | SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | Form_Load |
| `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M | 없음 | Form_Load, FindButton, SaveButton, btnCopyData_Click, BtnMeasure_Click, cboBucketType_SelectedIndexChanged |
| `SCM.SCM_SYS_GET_SPREAD_TITLE` | SCM_SYS_GET_SPREAD_TITLE | SCM_MST_TITLESET_USER, SCM_MST_SHEET_COLUMNS | 없음 | Form_Load |
| `SCP.SCP0098_GET_CAPA_MobilityIT` | SCP0098_GET_CAPA_MobilityIT | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_ITEM_M_SN, SCM_LINE_HIERARCHY_V_SN, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_MST_TITLESET_USER, SCM_MST_SHEET_MEASURE, SCP_MST_CAPA_WORK, SCM_SYS_CALENDAR_M, SCP_MST_CAPA, SCM_MST_FACTORY_SN | 임시 테이블 23개(#TMP_*, #TARGET_MEASURES, #SCP_MST_CAPA_YYYYMMDD, #SCP_MST_CAPA_YYYYMMDD_CALC). 동적 SQL 있음 | FindButton, SaveButton, btnCopyData_Click |
| `SCP.SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE` | SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE | 없음 | MERGE SCP_MST_CAPA_WORK, INSERT SCM_SYS_LOG_BATCH | SaveButton |
| `SCP.SCP0098_SAVE_SCP_CAPA` | SCP0098_SAVE_SCP_CAPA | 없음 | MERGE SCP_MST_CAPA, INSERT SCM_SYS_LOG_BATCH | SaveButton |
| `SCP.SCP0098_SAVE_SCP_CAPA_WORK` | SCP0098_SAVE_SCP_CAPA_WORK | 없음 | MERGE SCP_MST_CAPA_WORK, INSERT SCM_SYS_LOG_BATCH | SaveButton |
| `biz:AppService.GeneralRunProcedureCustomTable` | procedure=SCP0098_COPY_MONTH_WEEK (DataNoSql.ExcuteProcedure 경유) | 아래 행과 같음 | 아래 행과 같음 | btnCopyData_Click |
| `SCP\Master\SCP0098_CAPAReprotSmall#SCP0098_COPY_MONTH_WEEK` | SCP0098_COPY_MONTH_WEEK | SCM_SYS_CALENDAR_M, SCP_MST_CAPA_WORK, SCP_MST_CAPA | MERGE SCP_MST_CAPA_WORK, MERGE SCP_MST_CAPA, INSERT SCM_SYS_LOG_BATCH(PR_SCM_SYS_LOG_BATCH_CALL_TRAN) | btnCopyData_Click |
| `SCP.PR_SCM_SYS_LOG_BATCH` | PR_SCM_SYS_LOG_BATCH | 없음 | INSERT SCM_SYS_LOG_BATCH | btnCopyData_Click |

엔드포인트 이름은 화면설계서 §5 액션 명세, 단위테스트 근거 열과 같은 이름을 씀.

## 6. division·권한별 변형

| 구분 | 내용 |
|---|---|
| 대상 division | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 14개 |
| SCM_MST_SHEET_COLUMNS | 14개 division 표시 10, 선택 0, 숨김 9. 차이 없음 |
| SCM_MST_SHEET_MEASURE | 14개 division 4행. 차이 없음 |
| 코드 분기 | division 비교 분기 없음. 표시 분기 조건은 cboBucketType 값, 컬럼명 접두어, chkDetail 값임 |
| SP 실행 결과 대조 | 차이 112건(grid_diff.csv). 날짜 컬럼처럼 SP 가 만드는 컬럼이 '메타에 없음'으로 잡힘. 행별 내역 미첨부, 확인 필요 |
| 권한 메타 | TB_FX_ProgramInfo 1행, TB_FX_MenuItemInfo 1행, TB_FX_GroupMenuAuth 3행. 그룹별 C/R/U/D 값 확인 필요 |
| 오버라이드 버튼 | FindButton, SaveButton, ExcelButton, EditButton |
| 화면 자체 버튼 | btnInput, btnCopyData. 권한 체크 코드 미추출, 확인 필요 |

## 7. 외부 인터페이스

Fact Pack 에 외부 시스템 호출 없음.

## 8. 미확정·확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | SetChangedControl 1874, 1883, 1890 의 code 별 대상 컨트롤(clbPlantSite, cboDayWeek, clbLine 후보) | 엔드포인트만 추출됨 |
| 2 | cboBucketType, cboCategory 데이터 출처와 값 목록 | 미추출 |
| 3 | DAILY 외 Bucket 값 컬럼 표시 규칙 | grid_code.csv DAILY case 만 있음 |
| 4 | 저장 SP 3개 호출 조건과 한 트랜잭션 여부 | SaveDataFull |
| 5 | SCP0098_COPY_MONTH_WEEK 성공 result_code 값, 실패 시 메시지 | 3766~3775 |
| 6 | btnInput_Click, ClbPlantSite_SelectedIndexChanged, ChkDetail_CheckedChanged, btnItemId_Click, SpdMain_CellDoubleClick, SpdMain_TopChange, SpdMain_CellClick, SpdMain_ClipboardPasting, SpdMain_ClipboardPasted, SpdMain_Changed, MeasureSetForm_SizeChanged 처리 내용 | 엔드포인트 호출 미추출 |
| 7 | GetSpdTitle2(SCM_SYS_GET_SPREAD_TITLE) 결과 사용처 | 3363 |
| 8 | SCM_MST_SHEET_MEASURE 4행 MEASURE 값 | dbmeta CSV 원문 미첨부 |
| 9 | 팝업 rbOpt1, rbOpt2 표시값(SetOption option_name) | Popup.cs:100, 102 |
| 10 | ExcelButton 팝업 "SELECT Excel Export Option" 선택지 | .cs:547 |
| 11 | 진입점 미연결 5건 폐기 여부 | §1 범위 제외 |
| 12 | grid_diff.csv 112건 내역 | 미첨부 |
| 13 | TB_FX_GroupMenuAuth 3행 C/R/U/D 값 | dbmeta CSV 원문 미첨부 |
| 14 | 메뉴 위치 | TB_FX_MenuItemInfo 원문 미첨부 |

=== FILE: screen_design.md ===
# SCP0098 화면설계서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0098 |
| 화면명 원문 | "Production Plan Line" |
| AS-IS 클래스 | SCP0098_CAPAReprotSmall, 팝업 SCP0098_CopySelect_Popup |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1행 원문 미첨부) |
| Grid | spdMain 1개, 시트 CAPA_SMALL |
| 폼 크기 기준 | 폭 1336, 높이 649 (usrConditionPanel1 96 + spdMain 553) |

## 2. 화면 레이아웃

SplitContainer 없음(props.csv Orientation, SplitterDistance 0건). Dock 기준 상/하 2단임.

분할 트리 (controls.csv parent 체인)

```
this (SCP0098_CAPAReprotSmall, 1336 x 649)
├─ usrConditionPanel1  Dock=Top  1336 x 96  (14.8%)  UsrPanelType=HidePanel
│   └─ usrLayoutControl2  Dock=Fill  1336 x 96
│       └─ layoutControlGroup2  1336 x 97
│           ├─ LayoutControlItem 15개, EmptySpaceItem 4개
├─ spdMain  Dock=Fill  1336 x 553  (85.2%)
│   └─ spdMain_Sheet1 (시트 CAPA_SMALL)
└─ usrButton1  parent 없음  75 x 23
```

조회조건 와이어프레임 (Size 기준. 항목 높이 25 인 6개 폭 합 1316, 높이 26 인 13개 폭 합 2632 = 1316 x 2. 3행 구성임. 행 안 순서와 2, 3행 배분은 Location 미추출로 확인 필요)

```
┌──────────────────────────────── usrConditionPanel1 (1336 x 96) ────────────────────────────────┐
│ 1행(높이 25): [Div * cboDivision 290] [empty1 158] [Plant Site clbPlantSite 277]                  │
│               [Material txtItemId 270][btnItemId 43] [Nick Name txtNickName 278]                  │
│ 2~3행(높이 26): [Period* dCalendar 290] [btnMeasure 43] [Line clbLine 277] [Bucket cboBucketType 205]│
│               [chkDetail 100] [Copy Data btnCopyData 109] [Category cboCategory 290]              │
│               [Day Type cboDayWeek 277] [Input btnInput 100] [Input Value txtInpuValue 269]       │
│               [empty2 380] [empty3 271] [empty4 21]                                              │
├──────────────────────────────────── spdMain (1336 x 553) ──────────────────────────────────────┤
│ 시트 CAPA_SMALL: 메타 컬럼 19개(표시 10) + 날짜 컬럼(D_, W_, M_, PR_M_) / 헤더 3단            │
└──────────────────────────────────────────────────────────────────────────────────────────────┘
```

팝업 SCP0098_CopySelect_Popup

```
┌── "Select Copy Type" (호출 시 "Copy Type") ──┐
│ label_msg 394 x 43                           │
│  Week : 전 주 데이터를 금 주로 복사          │
│  Month : 전 월 데이터를 금 월로 복사         │
│ panel1 403 x 52                              │
│  (o) rbOpt1 92 x 16   (o) rbOpt2 92 x 16     │
└──────────────────────────────────────────────┘
```

| 영역 | 컨트롤 |
|---|---|
| 조회조건 | cboDivision, clbPlantSite, dCalendar, clbLine, txtItemId, btnItemId, txtNickName, cboBucketType, btnMeasure, cboCategory, cboDayWeek, txtInpuValue, chkDetail |
| 버튼 | btnInput, btnCopyData, 공통 FindButton, SaveButton, ExcelButton, EditButton |
| 그리드 | spdMain, spdMain_Sheet1 |
| 팝업 | SCP0098_CopySelect_Popup(rbOpt1, rbOpt2), Excel 옵션 팝업, 품목 팝업(btnItemId, 종류 확인 필요) |

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(props.csv Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | Dock Top, HidePanel | 해당없음 | 없음 | 조회조건 접이식 패널 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | Dock Fill | 해당없음 | 없음 | 조회조건 그리드 레이아웃 |
| cboDivision | UsrCombo | "Div *" | Enabled=false(Form_Load:183) | Y | CboDivision_SelectedIndexChanged | Wijmo ComboBox |
| clbPlantSite | UsrCheckedList2 | "Plant Site" | 확인 필요 | 미표기 | ClbPlantSite_SelectedIndexChanged | Wijmo MultiSelect |
| dCalendar | UsrDateRangePicker3 | "Period*" | SCM0001_GET_SCP_DAILY_PLAN_PERIOD, SCM0001_GET_SCP_DAY_PERIOD 결과 | Y | 없음 | 기간 선택(from~to) |
| clbLine | UsrCheckedList2 | "Line" | 확인 필요 | 미표기 | 없음 | Wijmo MultiSelect |
| txtItemId | UsrTextBox | "Material" | 빈값 | 미표기 | 없음 | Input |
| btnItemId | UsrButton | 없음(layoutControlItem4 Text 미추출) | 해당없음 | 해당없음 | btnItemId_Click | 아이콘 버튼 + 품목 팝업 |
| txtNickName | TextBox | "Nick Name" | 빈값 | 미표기 | 없음 | Input |
| cboBucketType | UsrCombo | "Bucket" | 확인 필요. lblBucket Enabled=false | 미표기 | cboBucketType_SelectedIndexChanged | Wijmo ComboBox |
| btnMeasure | UsrButton | "layoutControlItem10" (layoutControlItem14 Text) | 해당없음 | 해당없음 | BtnMeasure_Click | 아이콘 버튼. 라벨 표시 여부 확인 필요 |
| cboCategory | UsrCombo | "Category" | 확인 필요 | 미표기 | 없음 | Wijmo ComboBox |
| cboDayWeek | UsrCombo | "Day Type" | 확인 필요 | 미표기 | 없음 | Wijmo ComboBox |
| txtInpuValue | TextBox | "Input Value" | 빈값 | 미표기 | 없음 | InputNumber |
| btnInput | UsrButton | "Input" | 해당없음 | 해당없음 | btnInput_Click | Button |
| btnCopyData | UsrButton | "Copy Data" | 해당없음 | 해당없음 | btnCopyData_Click | Button |
| chkDetail | UsrCheckBox | "Detail" | Checked=true, Visible=false | 해당없음 | ChkDetail_CheckedChanged | CheckBox(숨김) |
| usrButton1 | UsrButton | 없음 | 75 x 23, parent 없음 | 해당없음 | 없음 | 미매핑. 사용 여부 확인 필요 |
| spdMain | FpSpread | 없음 | Dock Fill | 해당없음 | SpdMain_CellDoubleClick, SpdMain_TopChange, SpdMain_CellClick, SpdMain_ClipboardPasting, SpdMain_ClipboardPasted | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | 시트 CAPA_SMALL | 해당없음 | SpdMain_Changed(dsdmLine.Changed) | FlexGrid 데이터 소스 |
| rbOpt1 | RadioButton | "radioButton1" → SetOption:100 option_name | 확인 필요 | 해당없음 | rbOpt1_Click(CheckedChanged) | Radio |
| rbOpt2 | RadioButton | "radioButton2" → SetOption:102 option_name | 확인 필요 | 해당없음 | rbOpt2_Click(CheckedChanged) | Radio |

팝업 폼 이벤트: MeasureSetForm_Load(this.Load), MeasureSetForm_SizeChanged(this.SizeChanged). 메인 폼 이벤트: Form_Load(this.Load).

## 4. 그리드 명세

### CAPA_SMALL

- 생성: AddSheet(spdMain, CAPA_SMALL, CAPA_SMALL, 3, 1, 35) CreateSpread:247. 인자 3, 1, 35 의미 확인 필요
- 메타 헤더: SetSheetHeaderColumn(spdInfo, 3) SetSpreadInit:267. 헤더 3단
- 구성 방식: HYBRID(META + DB 루프 코드)
- 편집 가능 여부: 메타 FIXED_FLAG 등 원문 미첨부로 확인 필요

#### 4-1. 메타 컬럼 (SCM_MST_SHEET_COLUMNS 19행)

| 순 | 컬럼 | 헤더 원문 | 타입 | 출처 | division별 표시(14개 동일) | 편집 |
|---:|---|---|---|---|---|---|
| 1 | COMPANY_ID | COMPANY_ID | 확인 필요 | META | 숨김 | 확인 필요 |
| 2 | DIVISION_ID | DIVISION_ID | 확인 필요 | META | 숨김 | 확인 필요 |
| 3 | FACTORY_ID | BLD ID | 확인 필요 | META | 기본 | 확인 필요 |
| 4 | FACTORY_NAME | BLD Name | 확인 필요 | META | 기본 | 확인 필요 |
| 5 | ITEM_ID | Material | 확인 필요 | META | 기본 | 확인 필요 |
| 6 | ITEM_NAME | Nick Name | 확인 필요 | META | 기본 | 확인 필요 |
| 7 | LINE_ID | Line | 확인 필요 | META | 기본 | 확인 필요 |
| 8 | LINE_NAME | Line Name | 확인 필요 | META | 기본 | 확인 필요 |
| 9 | LOAD_RATE | LOAD_RATE | 확인 필요 | META | 숨김 | 확인 필요 |
| 10 | MEASURE_NAME | Measure | 확인 필요 | META | 기본 | 확인 필요 |
| 11 | MEASURE_UI | Measure | 확인 필요 | META | 숨김 | 확인 필요 |
| 12 | NICK_NAME | Nick Name | 확인 필요 | META | 숨김 | 확인 필요 |
| 13 | NO_WORK | NO_WORK | 확인 필요 | META | 숨김 | 확인 필요 |
| 14 | NO_WORK_CALC | NO_WORK_CALC | 확인 필요 | META | 숨김 | 확인 필요 |
| 15 | OEE | Capa/일 (OEE 반영) | 확인 필요 | META | 숨김 | 확인 필요 |
| 16 | OPERATION_ID | Operation ID | 확인 필요 | META | 기본 | 확인 필요 |
| 17 | PLANT_ID | Plant | 확인 필요 | META | 기본 | 확인 필요 |
| 18 | PRODUCT_READY | 생산준비 (%) | 확인 필요 | META | 기본 | 확인 필요 |
| 19 | RAMP_UP | RAMP_UP | 확인 필요 | META | 숨김 | 확인 필요 |

순서는 grid_effective.csv 행 순서임. 화면 순서(SORT_ORDER_NO)는 확인 필요. Measure 행 4개(SCM_MST_SHEET_MEASURE) 값은 확인 필요.

#### 4-2. 코드 생성 컬럼

| 컬럼 | 헤더 | 타입 | 출처 | 표시 규칙 | 편집 |
|---|---|---|---|---|---|
| D_* | 0행 LARGE_CLASS_LABEL_NAME, 1행 SMALL_CLASS_LABEL_NAME, 2행 COLUMN_LABEL_NAME | AddNumColumn 폭 75. DAILY 에서 텍스트 셀, 오른쪽 정렬 | HARDCODED(DB 루프, SCP0009_GET_SHEET_CALENDAR_3SPAN) | DAILY: 표시, SetLayout 에서 chkDetail.Checked | 확인 필요 |
| M_* | 같음 | AddNumColumn 폭 75 | 같음 | DAILY: 표시, SetLayout 에서 !isDetail | 확인 필요 |
| W_* | 같음 | AddNumColumn 폭 75 | 같음 | DAILY: 숨김 | 확인 필요 |
| PR_M_* | 같음 | AddNumColumn 폭 75 | 같음 | DAILY: 숨김 | 확인 필요 |
| "Capa/일" 헤더 | 1~2행 세로 병합(349, 379), 2행 높이 30(356) | 헤더 | HARDCODED | 대분류 시작 컬럼 | 해당없음 |
| "SUM" 헤더 | 2행(365) | 헤더 | HARDCODED | 소분류 시작 컬럼 | 해당없음 |

- COLUMN_NAME 1번째 이후 위치에 "B_" 가 있으면 컬럼을 만들지 않음
- DAY_CODE SAT 글자색 Blue, SUN 글자색 Red
- 컬럼 헤더 기본 스타일: HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced" (Designer.cs:990~993)
- 시트 Tag: "{현재월}월\r\nCapa/일(OEE 반영)" (SetSpreadInit:279). 화면 표시 위치 확인 필요
- DAILY 외 Bucket 규칙 확인 필요

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 Load | Form_Load | InitControls > SetChangedControl, GetLastRange, GetDayRange. CreateSpread > InitSpread. GetSpdTitle2. dsdmLine.Changed += SpdMain_Changed(176) | `biz:CommonData.CommonDataList`(PlantByDivisionOperation, DATE_WEEKLY, LineByOperation), `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, `SCM.SCM_SYS_GET_SPREAD_TITLE` | 조회조건 후보, dCalendar 기본 기간, CAPA_SMALL 헤더 |
| cboDivision 변경 | CboDivision_SelectedIndexChanged | SetChangedControl, GetLastRange | `biz:CommonData.CommonDataList`, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | 후보 목록, 기간 재설정 |
| clbPlantSite 변경 | ClbPlantSite_SelectedIndexChanged | 미추출 | 없음 | 확인 필요 |
| cboBucketType 변경 | cboBucketType_SelectedIndexChanged | InitSpread > SetSpreadInit > GetSpdTitle | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | CAPA_SMALL 날짜 컬럼 재생성 |
| btnMeasure 클릭 | BtnMeasure_Click | InitSpread > SetSpreadInit > GetSpdTitle | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | CAPA_SMALL 재초기화 |
| chkDetail 변경 | ChkDetail_CheckedChanged | 미추출. SetLayout 이 chkDetail.Checked 를 읽음 | 없음 | D_, M_ 컬럼 표시 전환. 핸들러 연결 확인 필요 |
| btnItemId 클릭 | btnItemId_Click | txtItemId.Text = sItemId(3411) | 없음 | txtItemId 값 |
| btnInput 클릭 | btnInput_Click | 미추출 | 없음 | 확인 필요 |
| 조회(FindButton) | FindData_Main | 644 Changed 해제 → 조회 → InitSpread → RowCount > 0 이면 SetSpreadColumn → 780 Changed 재연결 | `SCP.SCP0098_GET_CAPA_MobilityIT`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | CAPA_SMALL 데이터 |
| 저장(SaveButton) | SaveDataFull | 2219 → 2275 → 2332 → FindData_Main | `SCP.SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE`, `SCP.SCP0098_SAVE_SCP_CAPA`, `SCP.SCP0098_SAVE_SCP_CAPA_WORK`, `SCP.SCP0098_GET_CAPA_MobilityIT`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 저장 후 재조회 |
| btnCopyData 클릭 | btnCopyData_Click | 팝업 → SCP0098_COPY_MONTH_WEEK 실행(3762) → result_code, err_code, err_message 확인 → SCM_SYS_LOG_BATCH(3336) → FindData_Main | `biz:AppService.GeneralRunProcedureCustomTable`, `SCP\Master\SCP0098_CAPAReprotSmall#SCP0098_COPY_MONTH_WEEK`, `SCP.PR_SCM_SYS_LOG_BATCH`, `SCP.SCP0098_GET_CAPA_MobilityIT`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 복사 후 재조회 |
| 팝업 Load | MeasureSetForm_Load | rbOpt1, rbOpt2 CheckedChanged 연결(86, 87). InitSheet 호출(80) | 없음 | 팝업 표시 |
| 팝업 크기 변경 | MeasureSetForm_SizeChanged | 미추출 | 없음 | 확인 필요 |
| rbOpt1 선택 | rbOpt1_Click | 미추출 | 없음 | 복사 구분 선택. 값 확인 필요 |
| rbOpt2 선택 | rbOpt2_Click | 미추출 | 없음 | 복사 구분 선택. 값 확인 필요 |
| Grid 셀 값 변경 | SpdMain_Changed | 미추출 | 없음 | 확인 필요 |
| Grid 셀 클릭 | SpdMain_CellClick | 미추출 | 없음 | 확인 필요 |
| Grid 더블클릭 | SpdMain_CellDoubleClick | 미추출 | 없음 | 확인 필요 |
| Grid 스크롤 | SpdMain_TopChange | 미추출 | 없음 | 확인 필요 |
| Grid 붙여넣기 전 | SpdMain_ClipboardPasting | 미추출 | 없음 | 확인 필요 |
| Grid 붙여넣기 후 | SpdMain_ClipboardPasted | 미추출 | 없음 | 확인 필요 |
| Excel(ExcelButton) | ExcelButton | select_popup "SELECT Excel Export Option"(547) | 없음 | 확인 필요 |

## 6. 검증·메시지

| 항목 | 내용 |
|---|---|
| 필수값 | cboDivision("Div *"), dCalendar("Period*"). 미입력 시 메시지 원문 미추출, 확인 필요 |
| 복사 결과 | result_code(3766) 판정, err_code(3773), err_message(3775) 사용. 메시지 표시 방식 확인 필요 |
| 팝업 안내 | "Week : 전 주 데이터를 금 주로 복사\r\nMonth : 전 월 데이터를 금 월로 복사" |
| 저장 확인, 저장 완료 메시지 | 미추출, 확인 필요 |
| 빈 조회 결과 | RowCount 0 이면 SetSpreadColumn 미실행(753). 메시지 확인 필요 |

## 7. 권한(C/R/U/D)

| 근거 | 내용 |
|---|---|
| TB_FX_ProgramInfo | 1행 |
| TB_FX_MenuItemInfo | 1행 |
| TB_FX_GroupMenuAuth | 3행. 그룹별 C/R/U/D 값 확인 필요 |
| 오버라이드 버튼 | FindButton(R), SaveButton(U), ExcelButton, EditButton. 권한 매핑 확인 필요 |
| 화면 자체 버튼 | btnInput, btnCopyData. 권한 체크 코드 미추출 |

## 8. To-Be 전환 메모

| 항목 | AS-IS | To-Be |
|---|---|---|
| Grid | FpSpread 헤더 3단, ColumnHeaderSpan 병합 | FlexGrid columnHeaders 행 3개 + allowMerging. 날짜 컬럼은 SCP0009_GET_SHEET_CALENDAR_3SPAN 결과로 동적 생성 |
| 주말 색 | ForeColor SAT Blue, SUN Red | formatItem 에서 DAY_CODE 기준 class 지정 (inline style 금지) |
| Bucket, Detail 표시 | SetSpreadColumn, SetLayout 컬럼 Visible | 컬럼 visible 바인딩. DAILY 외 규칙 확인 후 반영 |
| 이벤트 해제/재연결 | FindData_Main 644, 780 | 조회 중 변경 추적 끔(collectionView.trackChanges 처리 순서) |
| 붙여넣기 | ClipboardPasting, ClipboardPasted | FlexGrid pasting, pasted 이벤트 |
| 다중 선택 | UsrCheckedList2 | Wijmo MultiSelect, GetCheckedListValue 는 CODE 목록 파라미터 |
| 복사 실행 | GeneralRunProcedureCustomTable 경유 SP 실행 | BE 서비스 1건, result_code, err_code, err_message 반환 |
| 조회 SP | SCP0098_GET_CAPA_MobilityIT 임시 테이블 23개, STRING_SPLIT, 동적 SQL | Oracle 19c 에 #임시 테이블, STRING_SPLIT 없음. GTT 또는 WITH 절, 분할 함수 대체 필요 |
| 저장 SP | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 배열 파라미터, MERGE | Oracle MERGE 문법으로 변환. 배열 파라미터 형식 확인 필요 |
| 저장 트랜잭션 | SP 3개 순차 호출 | 한 트랜잭션 묶음 여부 확인 필요 |
| usrButton1 | parent 없음 | 구현 제외 후보, 확인 필요 |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | 조회조건 행 안 순서, 2~3행 배분 (Location 미추출) |
| 2 | 공통코드 3종 대상 컨트롤 연결 |
| 3 | cboBucketType, cboCategory 값 목록과 초기값 |
| 4 | 메타 컬럼 타입, 편집 가능 여부, SORT_ORDER_NO |
| 5 | SCM_MST_SHEET_MEASURE 4행 값 |
| 6 | 처리 미추출 핸들러 11개 (§5 '미추출' 행) |
| 7 | rbOpt1, rbOpt2 표시값 |
| 8 | 메뉴 위치, TB_FX_GroupMenuAuth 값 |
| 9 | btnMeasure 라벨 "layoutControlItem10" 표시 여부 |
| 10 | grid_diff.csv 112건 내역 |

=== FILE: unit_test.md ===
# SCP0098 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0098-001 | 초기화 | 로그인 완료 | 화면 SCP0098 연다 | 없음 | 공통코드 3종 조회 호출됨. clbPlantSite, cboDayWeek, clbLine 후보 채워짐(대상 연결 확인 필요) | Form_Load, `biz:CommonData.CommonDataList` (PlantByDivisionOperation, DATE_WEEKLY, LineByOperation) |
| TC-SCP0098-002 | 초기화 | 로그인 완료 | 화면 연 뒤 dCalendar 값 확인 | 없음 | 기간 기본값이 SP 결과로 채워짐 | Form_Load, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, SCM0001_GET_SCP_DAILY_PLAN_PERIOD, SCM0001_GET_SCP_DAY_PERIOD |
| TC-SCP0098-003 | 초기화 | 로그인 완료 | 화면 연 뒤 spdMain 헤더 확인 | 없음 | 시트 CAPA_SMALL 생성, 헤더 3단, 날짜 컬럼 생성됨 | Form_Load, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, SCP0009_GET_SHEET_CALENDAR_3SPAN, CAPA_SMALL |
| TC-SCP0098-004 | 초기화 | 로그인 완료 | 화면 연 뒤 타이틀 SP 호출 로그 확인 | 없음 | SP 1회 호출됨. 결과 사용처 확인 필요 | Form_Load, `SCM.SCM_SYS_GET_SPREAD_TITLE`, SCM_SYS_GET_SPREAD_TITLE |
| TC-SCP0098-005 | 초기화 | 로그인 완료 | 화면 연 뒤 cboDivision, chkDetail 상태 확인 | 없음 | cboDivision 비활성, chkDetail Checked=true, 화면 숨김 | Form_Load(183), Designer.cs:255, 288 |
| TC-SCP0098-006 | 이벤트 | cboDivision 활성 상태(테스트 조건) | cboDivision 값 변경 | Div 81 | 공통코드 3종, 기간 기본값 다시 조회됨 | CboDivision_SelectedIndexChanged, `biz:CommonData.CommonDataList`, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` |
| TC-SCP0098-007 | 이벤트 | 화면 진입 완료 | clbPlantSite 항목 체크 변경 | Plant Site 1건 | 처리 결과 AS-IS 실행과 대조함. 처리 내용 확인 필요 | ClbPlantSite_SelectedIndexChanged |
| TC-SCP0098-008 | 이벤트 | 화면 진입 완료 | cboBucketType 값 변경 | Bucket DAILY | 날짜 컬럼 재생성됨 | cboBucketType_SelectedIndexChanged, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, CAPA_SMALL |
| TC-SCP0098-009 | 이벤트 | 화면 진입 완료 | btnMeasure 클릭 | 없음 | CAPA_SMALL 재초기화됨. Measure 선택 화면 여부 확인 필요 | BtnMeasure_Click, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0098-010 | 이벤트 | 화면 진입 완료 | btnItemId 클릭 후 품목 선택 | 품목 1건 | txtItemId 에 선택 품목 ID 입력됨 | btnItemId_Click(3411) |
| TC-SCP0098-011 | 조회 | 필수 조건 입력 | FindButton 클릭 | Div 기본값, Period 기본값, Bucket DAILY | 조회 SP 호출, CAPA_SMALL 에 결과 표시됨 | FindData_Main, `SCP.SCP0098_GET_CAPA_MobilityIT`, SCP0098_GET_CAPA_MobilityIT, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0098-012 | 조회 | 데이터 없는 조건 | FindButton 클릭 | txtItemId 에 없는 품목 ID | 0행 표시, SetSpreadColumn 미실행. 메시지 확인 필요 | FindData_Main(753), `SCP.SCP0098_GET_CAPA_MobilityIT` |
| TC-SCP0098-013 | 조회 | SP 오류 유도 환경 | FindButton 클릭 | SP 오류 반환 | 오류 메시지 표시, Grid 상태 확인 필요 | `SCP.SCP0098_GET_CAPA_MobilityIT` |
| TC-SCP0098-014 | 조회 | 조회 결과 있음 | FindButton 클릭 중 SpdMain_Changed 호출 여부 기록 | 없음 | 조회 중 SpdMain_Changed 미호출, 조회 후 다시 연결됨 | SpdMain_Changed, FindData_Main(644, 780) |
| TC-SCP0098-015 | 이벤트 | 조회 결과 있음 | spdMain 셀 값 수정 | 날짜 컬럼 1칸 숫자 | SpdMain_Changed 처리 결과 AS-IS 와 대조함. 처리 내용 확인 필요 | SpdMain_Changed |
| TC-SCP0098-016 | 그리드 | 조회 결과 있음 | spdMain 메타 컬럼 표시 확인 | 없음 | 표시 10개(FACTORY_ID, FACTORY_NAME, ITEM_ID, ITEM_NAME, LINE_ID, LINE_NAME, MEASURE_NAME, OPERATION_ID, PLANT_ID, PRODUCT_READY), 숨김 9개 | CAPA_SMALL, SCM_MST_SHEET_COLUMNS 19행 |
| TC-SCP0098-017 | 그리드 | 조회 결과 있음 | 날짜 컬럼 목록과 SP 결과 대조 | 없음 | 결과 행마다 숫자 컬럼(폭 75) 생성, COLUMN_NAME 1번째 이후 위치에 "B_" 있는 행 제외됨 | CAPA_SMALL, InitSpreadDateColumn:336, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0098-018 | 그리드 | 기간에 토요일, 일요일 포함 | 날짜 컬럼 글자색 확인 | 없음 | SAT Blue, SUN Red | CAPA_SMALL, InitSpreadDateColumn:340 |
| TC-SCP0098-019 | 그리드 | 조회 결과 있음 | 헤더 3단 확인 | 없음 | 0행 대분류, 1행 소분류, 2행 "Capa/일" 또는 "SUM" 병합 표시 | CAPA_SMALL, InitSpreadDateColumn:348~383 |
| TC-SCP0098-020 | 그리드 | Bucket DAILY 조회 | D_, M_, W_, PR_M_ 컬럼 표시 확인 | Bucket DAILY | D_ 표시(텍스트, 오른쪽 정렬), M_ 표시, W_ 숨김, PR_M_ 숨김 | CAPA_SMALL, SetSpreadColumn:3234~3249 |
| TC-SCP0098-021 | 이벤트 | Bucket DAILY 조회 | chkDetail 값 변경(숨김 컨트롤, 테스트 환경에서 변경) | Checked false | D_ 숨김, M_ 표시. 핸들러 처리 확인 필요 | ChkDetail_CheckedChanged, SetLayout:3202, 3204 |
| TC-SCP0098-022 | 이벤트 | 조회 결과 있음 | spdMain 셀 클릭 | 셀 1개 | 처리 결과 AS-IS 와 대조함. 확인 필요 | SpdMain_CellClick |
| TC-SCP0098-023 | 이벤트 | 조회 결과 있음 | spdMain 셀 더블클릭 | 셀 1개 | 처리 결과 AS-IS 와 대조함. 확인 필요 | SpdMain_CellDoubleClick |
| TC-SCP0098-024 | 이벤트 | 조회 결과가 화면 높이 초과 | spdMain 세로 스크롤 | 없음 | 처리 결과 AS-IS 와 대조함. 확인 필요 | SpdMain_TopChange |
| TC-SCP0098-025 | 그리드 | 조회 결과 있음 | spdMain 날짜 셀 범위에 붙여넣기 | 엑셀 숫자 2x3 | 붙여넣기 전 검사 결과 AS-IS 와 대조함. 확인 필요 | SpdMain_ClipboardPasting |
| TC-SCP0098-026 | 그리드 | TC-025 붙여넣기 완료 | 붙여넣은 셀 값, 변경 표시 확인 | 엑셀 숫자 2x3 | 붙여넣은 값 반영. 후처리 확인 필요 | SpdMain_ClipboardPasted |
| TC-SCP0098-027 | 이벤트 | 조회 결과 있음 | txtInpuValue 입력 후 btnInput 클릭 | Input Value 100 | 처리 결과 AS-IS 와 대조함. 대상 셀 범위 확인 필요 | btnInput_Click |
| TC-SCP0098-028 | 저장 | 조회 후 셀 수정 | SaveButton 클릭 | 날짜 셀 1칸 수정 | SP 3개가 2219 → 2275 → 2332 순으로 호출됨. 이후 재조회됨 | SaveDataFull, `SCP.SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE`, `SCP.SCP0098_SAVE_SCP_CAPA`, `SCP.SCP0098_SAVE_SCP_CAPA_WORK`, SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE, SCP0098_SAVE_SCP_CAPA, SCP0098_SAVE_SCP_CAPA_WORK |
| TC-SCP0098-029 | 저장 | TC-028 완료 | SCP_MST_CAPA, SCP_MST_CAPA_WORK, SCM_SYS_LOG_BATCH 조회 | 수정 행 키 | 수정값 MERGE 반영, 로그 행 추가됨 | `SCP.SCP0098_SAVE_SCP_CAPA`, `SCP.SCP0098_SAVE_SCP_CAPA_WORK`, PR_SCM_SYS_LOG_BATCH |
| TC-SCP0098-030 | 저장 | SP 오류 유도 환경 | SaveButton 클릭 | SP 오류 반환 | 오류 메시지 표시, 다음 SP 호출 여부와 롤백 범위 확인 필요 | SaveDataFull, `SCP.SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE` |
| TC-SCP0098-031 | 저장 | 조회 후 수정 없음 | SaveButton 클릭 | 없음 | 처리 결과 AS-IS 와 대조함. 메시지 확인 필요 | SaveDataFull |
| TC-SCP0098-032 | 이벤트 | 화면 진입 완료 | btnCopyData 클릭 | 없음 | 팝업 제목 "Copy Type", label_msg 원문 표시됨 | btnCopyData_Click(3733), MeasureSetForm_Load |
| TC-SCP0098-033 | 이벤트 | 팝업 표시 | rbOpt1 선택 | rbOpt1 | 선택 상태 반영. 표시값(option_name) 확인 필요 | rbOpt1_Click, SetOption:100 |
| TC-SCP0098-034 | 이벤트 | 팝업 표시 | rbOpt2 선택 | rbOpt2 | 선택 상태 반영. 표시값(option_name) 확인 필요 | rbOpt2_Click, SetOption:102 |
| TC-SCP0098-035 | 이벤트 | 팝업 표시 | 팝업 크기 변경 | 폭 +100 | 처리 결과 AS-IS 와 대조함. 확인 필요 | MeasureSetForm_SizeChanged |
| TC-SCP0098-036 | 저장 | 전 주 데이터 있음 | btnCopyData 클릭 → Week 선택 → 확인 | Week | 복사 SP 실행, result_code 성공, SCP_MST_CAPA, SCP_MST_CAPA_WORK MERGE, 재조회됨 | btnCopyData_Click, `biz:AppService.GeneralRunProcedureCustomTable`, `SCP\Master\SCP0098_CAPAReprotSmall#SCP0098_COPY_MONTH_WEEK`, SCP0098_COPY_MONTH_WEEK, `SCP.SCP0098_GET_CAPA_MobilityIT` |
| TC-SCP0098-037 | 저장 | 전 월 데이터 있음 | btnCopyData 클릭 → Month 선택 → 확인 | Month | 전 월 데이터가 금 월로 복사됨 | btnCopyData_Click, `SCP\Master\SCP0098_CAPAReprotSmall#SCP0098_COPY_MONTH_WEEK` |
| TC-SCP0098-038 | 저장 | 복사 SP 오류 유도 | btnCopyData 실행 | 실패 result_code | err_code, err_message 표시. 표시 방식 확인 필요 | btnCopyData_Click(3766, 3773, 3775), `biz:AppService.GeneralRunProcedureCustomTable` |
| TC-SCP0098-039 | 저장 | TC-036 완료 | SCM_SYS_LOG_BATCH 조회 | 실행 시각 | 화면 로그 행 추가됨 | SCM_SYS_LOG_BATCH(3336), `SCP.PR_SCM_SYS_LOG_BATCH`, PR_SCM_SYS_LOG_BATCH |
| TC-SCP0098-040 | division | division 14개 계정 준비 | division 별 조회 후 CAPA_SMALL 표시 컬럼 수 비교 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 14개 division 메타 표시 컬럼 10개, Measure 4행 동일 | CAPA_SMALL, SCM_MST_SHEET_COLUMNS, SCM_MST_SHEET_MEASURE |
| TC-SCP0098-041 | 권한 | 조회 권한만 있는 그룹 | FindButton, SaveButton, btnCopyData 사용 | 그룹 1개 | TB_FX_GroupMenuAuth 값대로 버튼 활성. 값 확인 필요 | TB_FX_GroupMenuAuth 3행, FindButton, SaveButton |
| TC-SCP0098-042 | 권한 | 저장 권한 있는 그룹 | ExcelButton 클릭 | 없음 | "SELECT Excel Export Option" 팝업 표시. 선택지 확인 필요 | ExcelButton(547) |

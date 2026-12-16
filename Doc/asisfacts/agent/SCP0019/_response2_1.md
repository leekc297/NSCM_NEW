=== FILE: business_analysis.md ===
# SCP0019 Working Time 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0019 |
| 화면명 | Working Time (Designer.cs:854 `this.Text`) |
| 클래스 | SCP0019_WorkingTime |
| 업무 목적 | Division, Plant Site, Building, Operation, Line 단위 일자별 Working Time 조회, 저장 |
| 저장 대상 테이블 | SCP_MST_WORKING_TIME, SCP_MST_WORKING_TIME_DEFAULT, 이력 SCP_MST_WORKING_TIME_H |
| 조회 단위 | Bucket DAILY, WEEKLY, MONTHLY (SetSpreadColumn 코드 비교값) |
| 버튼 진입점 | FindButton, SaveButton |
| 메뉴 메타 | TB_FX_ProgramInfo 1행, TB_FX_MenuItemInfo 1행, TB_FX_GroupMenuAuth 13행, TB_FX_Favorite 13행, TB_FX_SearchCondition 152행 |
| 범위 제외 | 주석 처리된 호출 2건(1509, 1510 줄) |

## 2. 사용자 시나리오

| 번호 | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| S1 | 화면 열기 | Form_Load > InitControls > GetBucketType 이 `DM.DM0003_GET_BUCKET_TYPE_CODE` 호출함. Form_Load > CreateSpread > InitSpread > GetSpdTitle 이 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 호출함 | cboBucketType 목록 채움. Working Time 시트 생성, 고정 컬럼 14개와 날짜 컬럼 생성함 |
| S2 | 조회조건 입력 후 조회 | FindButton > FindData_Main 이 clbPlantSite 등 체크 목록 값을 GetCheckedListValue(685, 686)로 읽고 `SCP.SCP0019_GET_WORKING_TIME` 호출함. InitSpread > GetSpdTitle 이 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 다시 호출함 | 날짜 컬럼 다시 만들고 결과 행 표시함. 결과 행이 있으면(siMain.GetMaxRowIndex() > 0) SetSpreadColumn(754) 실행함 |
| S3 | Bucket 변경 | cboBucketType_SelectedIndexChanged 가 SetSpreadColumn 호출함(488, 493) | D_, W_, M_ 접두 컬럼 표시 전환함. 서버 호출 없음 |
| S4 | Sum 체크 변경 | chkSum_CheckedChanged 가 SetSpreadColumn 호출함(509, 514) | W_, M_ 컬럼 표시값 chkSum.Checked 로 바뀜. chkSum 은 Designer:434 Visible false |
| S5 | Day of the week 선택 | CboDayWeek_SelectedIndexChanged 가 txtInpuValue.Enabled false(1210) 또는 true(1213) 설정, Text "" 설정(1216) | txtInpuValue 입력 가능 여부 전환, 값 비움. 분기 조건 확인 필요 |
| S6 | Input Value 입력 후 Input 클릭 | BtnInput_Click 실행함 | 처리 내용 확인 필요 |
| S7 | 그리드 값 수정 후 저장 | SaveButton > SaveData_Main 이 FPExtensions.GetChanges(932)로 변경 행 추출 후 `SCP.SCP0019_SAVE_WORKING_TIME_ROW` 호출함(929, 930, 931) | SCP_MST_WORKING_TIME, SCP_MST_WORKING_TIME_DEFAULT 반영 후 FindData_Main 재조회함 |

## 3. 업무 흐름도

```
[화면 열기]
  Form_Load
   ├ InitControls > GetBucketType ............ DM.DM0003_GET_BUCKET_TYPE_CODE
   └ CreateSpread(AddSheet "Working Time", 헤더 3행)
       └ InitSpread
           ├ SetSheetHeaderColumn(siMain, 3) .. SCM_MST_SHEET_COLUMNS 14행
           ├ GetSpdTitle ...................... SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN
           ├ InitSpreadDateColumn(OSP_YN 다음 위치부터)
           └ SetSpreadColumn
[조회]
  FindButton > FindData_Main ................. SCP.SCP0019_GET_WORKING_TIME
   ├ InitSpread > GetSpdTitle ................ SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN
   └ siMain.GetMaxRowIndex() > 0 이면 SetSpreadColumn(754)
[저장]
  SaveButton > SaveData_Main
   ├ 파라미터 행 구성(843~874), p_loc_flag 첫 행(906), 마지막 행(907) 설정
   ├ GetChanges(932) 변경 행 추출, row["A"](921) 읽음
   ├ SCP.SCP0019_SAVE_WORKING_TIME_ROW (929, 930, 931)
   └ FindData_Main 재조회
[진입점 미연결, 호출 시점 확인 필요]
  GetDivision(1456) .......................... SCM.SCM0001_GET_DIVISION
  SetChangedPeriod(1464) ..................... biz:CommonData.CommonDataList [code=PERIOD_{p:value}]
  <field:dtDayWeek>(59) ...................... biz:CommonData.CommonDataList [code=LookupCommon]
```

## 4. 업무 규칙

| 번호 | 구분 | 규칙 | 근거 |
|---:|---|---|---|
| R1 | 필수값 | Division, Period 라벨에 `*` 표시 있음. 미입력 검증 코드는 Fact Pack 에 없음, 확인 필요 | props.csv 604 "Division*", 840 "Period*" |
| R2 | 버킷 | Bucket DAILY: 태그 D_ 또는 W_ 로 시작하는 컬럼 Visible true(530). 태그 M_ 또는 W_ 로 시작하는 컬럼 Visible chkSum.Checked(535) | grid_code.csv 530, 535 |
| R3 | 버킷 | DAILY 에서 W_ 컬럼은 530, 535 두 if 에 모두 걸림. 같은 반복 안에서 차례로 실행되면 최종값 chkSum.Checked 임. 실행 순서 원문 확인 필요 | grid_code.csv 530, 535 |
| R4 | 버킷 | Bucket WEEKLY: D_ 숨김(542), W_ 표시(546), M_ chkSum.Checked(551) | grid_code.csv 542, 546, 551 |
| R5 | 버킷 | Bucket MONTHLY: D_, W_ 숨김(558), M_ 표시(562) | grid_code.csv 558, 562 |
| R6 | Sum | chkSum 초기값 Checked false(DefineProperty:178). SetSpreadColumn:522 에서 Checked true 설정함. 522 실행 조건 확인 필요 | props.csv 178, 522 |
| R7 | 날짜 컬럼 | SCP0009_GET_SHEET_CALENDAR_3SPAN 결과 행마다 숫자 컬럼 1개 추가함. 헤더 COLUMN_LABEL_NAME, 필드 COLUMN_NAME, 폭 70. sColumnName.IndexOf("B_") > 0 인 행은 else 분기 밖이라 처리 내용 확인 필요 | grid_code.csv 336 |
| R8 | 날짜 컬럼 | DAY_CODE SAT 글자 파랑, SUN 글자 빨강 | grid_code.csv 340 |
| R9 | 날짜 헤더 | 0행 LARGE_CLASS_LABEL_NAME, 1행 SMALL_CLASS_LABEL_NAME 이 바뀌는 지점마다 ColumnHeaderSpan, 높이 20, 가운데 정렬 | grid_code.csv 347, 353, 363, 374, 376 |
| R10 | 조회 후 처리 | 결과 행이 있을 때(siMain.GetMaxRowIndex() > 0)만 SetSpreadColumn 실행함 | grid_code.csv 754 |
| R11 | 저장 대상 | FPExtensions.GetChanges 가 ROW_ID 로 변경 행 추출함 | Fact Pack 4-2, SaveData_Main:932 |
| R12 | 저장 파라미터 | 공통 A, p_active_flag, p_division_id, p_plant_site_id, p_factory_id, p_operation_id, p_line_id, p_created_by, p_last_updated_by, p_loc_flag(843~854). 일자 단위 p_yyyymmdd, p_working_time, p_is_save_defalut, p_working_time_default(861~864, 869~872). debug_mode(874) | meta_reads.csv |
| R13 | 저장 파라미터 | p_loc_flag 를 첫 행(906)과 마지막 행(907)에 따로 설정함. 설정값 확인 필요 | meta_reads.csv 906, 907 |
| R14 | 저장 분기 | 861~864 블록과 869~872 블록 분기 조건, 929·930·931 세 호출 분기 조건 Fact Pack 에 없음, 확인 필요 | endpoints.csv |
| R15 | 저장 후 | 저장 뒤 FindData_Main 재조회함 | flow.csv SaveButton > SaveData_Main > FindData_Main |
| R16 | 저장 SP | SCP0019_SAVE_WORKING_TIME_ROW 가 MERGE, DELETE 둘 다 수행함. DELETE 실행 조건 확인 필요 | endpoints.csv objects |
| R17 | 이력 | 저장 SP 가 PR_SCP_MST_WORKING_TIME_HIST 호출, SCP_MST_WORKING_TIME_H INSERT 함 | endpoints.csv objects |

- 파라미터명 `p_is_save_defalut` 는 원문 철자임

## 5. 데이터 흐름

| 엔드포인트 | SP | 읽기 | 쓰기 | 호출 위치 |
|---|---|---|---|---|
| `biz:CommonData.CommonDataList` [code=LookupCommon] | UP_FX_GetCommonDataList (코드분기, DB 보강) | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | <field:dtDayWeek>:59 |
| `biz:CommonData.CommonDataList` [code=PERIOD_{p:value}] | 확인 필요 | 확인 필요. 결과 FROM_VALUE, TO_VALUE 읽음(1470, 1471) | 없음 | SetChangedPeriod:1464 |
| `DM.DM0003_GET_BUCKET_TYPE_CODE` | DM0003_GET_BUCKET_TYPE_CODE | SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | GetBucketType:574 |
| `SCM.SCM0001_GET_DIVISION` | SCM0001_GET_DIVISION | SCM_MST_DIVISION | 없음 | GetDivision:1456 |
| `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M | 없음 | GetSpdTitle:1494 |
| `SCP.SCP0019_GET_WORKING_TIME` | SCP0019_GET_WORKING_TIME | SCP_MST_WORKING_TIME, SCM_MST_SITE, SCM_SYS_CALENDAR_M, SCM_MST_LINE_OSP, SCP_MST_WORKING_TIME_DEFAULT | #TBLDYNAMICPIVOT_SCP0019 (임시 테이블). STRING_SPLIT 사용, 동적 SQL 있음 | FindData_Main:713 |
| `SCP.SCP0019_SAVE_WORKING_TIME_ROW` | SCP0019_SAVE_WORKING_TIME_ROW (EXEC PR_SCM_SYS_LOG_BATCH_CALL_TRAN, PR_SCP_MST_WORKING_TIME_HIST) | 확인 필요 | MERGE/DELETE SCP_MST_WORKING_TIME, MERGE/DELETE SCP_MST_WORKING_TIME_DEFAULT, INSERT SCM_SYS_LOG_BATCH, INSERT SCP_MST_WORKING_TIME_H | SaveData_Main:929, 930, 931 |

- 참조 객체는 EXEC 전이 포함 목록임. 객체마다 어느 SP 가 쓰는지 구분 안 됨, 확인 필요
- 화면설계서 §5 액션 명세, 단위테스트 근거 열이 같은 엔드포인트 이름을 씀

## 6. Division·권한별 변형

| 구분 | 내용 |
|---|---|
| Grid 메타 | SCM_MST_SHEET_COLUMNS 14행. division 14개(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 10열, 숨김 4열 동일 |
| 숨김 컬럼 | DIVISION_NAME, FACTORY_ID, OPERATION_ID, PLANT_SITE_ID |
| 코드 분기 | division 값을 비교하는 분기 0건 |
| 권한 | TB_FX_GroupMenuAuth 13행 있음. 그룹별 C/R/U/D 값 Fact Pack 에 없음, 확인 필요 |
| 저장 조회조건 | TB_FX_SearchCondition 152행. TO-BE 반영 범위 확인 필요 |

## 7. 외부 인터페이스

- 저장 SP 가 PR_SCM_SYS_LOG_BATCH_CALL_TRAN 호출, SCM_SYS_LOG_BATCH INSERT 함. 배치 로그 기록임
- 화면 밖 시스템 연계는 Fact Pack 에 없음

## 8. 미확정·확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | GetDivision(1456) 호출 시점, cboDivision 목록 출처 | flow.csv 진입점 미연결 |
| 2 | SetChangedPeriod(1464) 호출 시점, PERIOD_{p:value} 코드값, FROM_VALUE·TO_VALUE 를 dCalendar 기본값으로 쓰는지 여부 | flow.csv, meta_reads.csv 1470, 1471 |
| 3 | dtDayWeek(59) LookupCommon 코드값, cboDayWeek 목록 연결 여부 | endpoints.csv 59 |
| 4 | clbPlantSite, clbBuilding, clbOperation, clbLine 목록 조회 엔드포인트. RefreshPlantSiteByDivision(594), RefreshBuilding(603), RefreshLine(617~624)과 이벤트 연결 | Fact Pack 4-2 |
| 5 | SpdMain_CellDoubleClick, SpdMain_TopChange, BtnInput_Click 처리 내용 | 핸들러 본문 사실 없음 |
| 6 | 저장 호출 929, 930, 931 분기 조건, p_loc_flag 값 | endpoints.csv, meta_reads.csv |
| 7 | 저장 SP DELETE 실행 조건 | endpoints.csv objects |
| 8 | DAILY Bucket W_ 컬럼 최종 표시값 | grid_code.csv 530, 535 |
| 9 | SetSpreadColumn:522 chkSum.Checked true 실행 조건 | props.csv 522 |
| 10 | EditButton(430) 활성 여부, 동작 | grid_code.csv 430 |
| 11 | 주석 처리된 호출 SCP.GET_DATE_RANGE_1MONTH(1509), SCP.SCM0001_GET_SCP_PERIOD(1510)는 현행 기능 아님. 분석 범위에서 제외함 | commented_calls.csv |

=== FILE: screen_design.md ===
# SCP0019 Working Time 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0019 |
| 화면명 | Working Time |
| 도메인 | SCP |
| AS-IS 파일 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0019_WorkingTime\SCP0019_WorkingTime.cs (1529줄), SCP0019_WorkingTime.Designer.cs (927줄) |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1행 있음, 경로 값 Fact Pack 에 없음) |
| 시트 | Working Time 1개 |

## 2. 화면 레이아웃

- SplitContainer 없음. 분할은 Dock 으로만 구성함
- 상/하 비율: usrConditionPanel1 높이 96, spdMain 높이 553. 96 : 553 = 14.8% : 85.2%

```
this (SCP0019_WorkingTime, Text "Working Time")
├─ usrConditionPanel1  Dock Top, 1192x96, HidePanel             [조회조건 영역 14.8%]
│   └─ usrLayoutControl2  Dock Fill, 1192x96
│       └─ layoutControlGroup2  1192x96
│           ├─ layoutControlItem4  "Division*"        251x25 ─ cboDivision    196x20
│           ├─ layoutControlItem2  "Period*"          260x26 ─ dCalendar      210x22
│           ├─ layoutControlItem7  "Plant Site"       220x26 ─ clbPlantSite   159x21
│           ├─ layoutControlItem3  "Building"         150x26 ─ clbBuilding    100x21 (Visible false)
│           ├─ layoutControlItem9  "Operation"        310x26 ─ clbOperation   247x21
│           ├─ layoutControlItem11 "Line"             251x25 ─ clbLine        220x21
│           ├─ lblBucket           "Bucket"           295x26 ─ cboBucketType  235x20
│           ├─ layoutControlItem8  (Text 없음)        196x24 ─ chkSum "Sum"   192x20 (Visible false)
│           ├─ layoutControlItem1  "Day of the week"  251x26 ─ cboDayWeek     149x20
│           ├─ layoutControlItem5  "Input Value"      251x24 ─ txtInpuValue   178x20
│           ├─ layoutControlItem10 (Text 없음)         81x24 ─ btnInput "Input" 77x20
│           └─ emptySpaceItem1~6, 9, 10 (빈 칸 8개)
├─ spdMain  Dock Fill, 1192x553                                 [그리드 영역 85.2%]
│   └─ spdMain_Sheet1 / 시트 "Working Time" (CreateSpread:229 AddSheet)
└─ usrButton1  75x23, 부모 없음, Text 없음                       [배치 확인 필요]
```

- 레이아웃 항목의 행·열 위치(Location) 값 Fact Pack 에 없음. 항목 높이 24~26, 그룹 높이 96 이라 3행 배치로 보이나 미확인
- 팝업 없음
- 버튼 영역: FindButton, SaveButton 은 프레임워크 공통 버튼임. 화면 안 버튼은 btnInput 1개

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | Dock Top, UsrPanelType HidePanel | 해당없음 | 없음 | 조회조건 영역 공용 컴포넌트 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | Dock Fill | 해당없음 | 없음 | 조회조건 배치 그리드 |
| cboDivision | UsrCombo | "Division*" | 확인 필요 | 필수(* 표시) | CboDivision_SelectedIndexChanged | Wijmo ComboBox |
| dCalendar | UsrDateRangePicker3 | "Period*" | 확인 필요 (SetChangedPeriod FROM_VALUE, TO_VALUE 후보) | 필수(* 표시) | 없음 | 기간 선택 공용 컴포넌트 |
| clbPlantSite | UsrCheckedList | "Plant Site" | 확인 필요 | 확인 필요 | ClbPlantSite_SelectedIndexChanged | Wijmo MultiSelect |
| clbBuilding | UsrCheckedList | "Building" | Visible false | 확인 필요 | ClbBuilding_SelectedIndexChanged | Wijmo MultiSelect, 숨김 |
| clbOperation | UsrCheckedList | "Operation" | 확인 필요 | 확인 필요 | ClbOperation_SelectedIndexChanged | Wijmo MultiSelect |
| clbLine | UsrCheckedList | "Line" | 확인 필요 | 확인 필요 | 없음 | Wijmo MultiSelect |
| cboBucketType | UsrCombo | "Bucket" | `DM.DM0003_GET_BUCKET_TYPE_CODE` 결과, 선택값 확인 필요 | 확인 필요 | cboBucketType_SelectedIndexChanged | Wijmo ComboBox |
| chkSum | UsrCheckBox | "Sum" | Visible false, Checked false | 해당없음 | chkSum_CheckedChanged | CheckBox, 숨김 |
| cboDayWeek | UsrCombo | "Day of the week" | 확인 필요 | 해당없음 | CboDayWeek_SelectedIndexChanged | Wijmo ComboBox |
| txtInpuValue | TextBox | "Input Value" | Enabled 초기값 확인 필요 | 해당없음 | 없음 | Wijmo InputNumber 후보, 입력 형식 확인 필요 |
| btnInput | UsrButton | "Input" | 확인 필요 | 해당없음 | BtnInput_Click | Button |
| usrButton1 | UsrButton | 없음 | 75x23, 부모 없음 | 해당없음 | 없음 | 확인 필요 |
| spdMain | FpSpread | 없음 | Dock Fill | 해당없음 | SpdMain_CellDoubleClick, SpdMain_TopChange | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | Designer 기본 시트. 시트 "Working Time" 과 관계 확인 필요 | 해당없음 | 없음 | FlexGrid 1개로 통합 |

- 라벨은 컨트롤을 담은 LayoutControlItem 의 Text 원문임. btnInput, chkSum 은 컨트롤 자체 Text 임

## 4. 그리드 명세

### 4-1. Working Time

- 생성: CreateSpread:229 AddSheet "Working Time", 헤더 3행, 인자 1, 35 (의미 확인 필요)
- 고정 컬럼: InitSpread:283 SetSheetHeaderColumn(siMain, 3), SCM_MST_SHEET_COLUMNS 14행
- 날짜 컬럼: InitSpread:286 InitSpreadDateColumn, OSP_YN 다음 위치부터 추가함
- 헤더 셀 NoteIndicatorColor Red, 가로·세로 정렬 General (Designer.cs:755~758)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| DIVISION_ID | Division | 메타 속성 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| DIVISION_NAME | Division | 메타 속성 확인 필요 | META | 14개 division 숨김 | 확인 필요 |
| FACTORY_ID | FACTORY_ID | 메타 속성 확인 필요 | META | 14개 division 숨김 | 확인 필요 |
| FACTORY_NAME | Building | 메타 속성 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| LAST_INPUT_DATE | Last Input Date | 메타 속성 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| LINE_ID | Line Code | 메타 속성 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| LINE_NAME | Line | 메타 속성 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| MEASURE | Measure | 메타 속성 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| OPERATION_ID | OPERATION_ID | 메타 속성 확인 필요 | META | 14개 division 숨김 | 확인 필요 |
| OPERATION_NAME | Operation | 메타 속성 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| OSP_YN | OSP_YN | 메타 속성 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| PLANT_SITE_ID | PLANT_SITE_ID | 메타 속성 확인 필요 | META | 14개 division 숨김 | 확인 필요 |
| PLANT_SITE_NAME | Plant Site | 메타 속성 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| WORKING_TIME_DEFAULT | Working Time Default | 메타 속성 확인 필요 | META | 14개 division 표시 | 확인 필요. 저장 파라미터 p_working_time_default 있음 |
| COLUMN_NAME 값 (D_, W_, M_ 접두) | COLUMN_LABEL_NAME 값 | 숫자(AddNumColumn), 폭 70 | DB루프 (`SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 결과) | division 차이 없음. Bucket, Sum 값으로 전환 | 확인 필요. 저장 파라미터 p_working_time 있음 |

- 컬럼 순서는 grid_effective.csv 순서임. 화면 표시 순서는 메타 SORT_ORDER_NO 값 확인 필요
- 날짜 컬럼 글자색: DAY_CODE SAT 파랑, SUN 빨강
- 날짜 헤더: 0행 LARGE_CLASS_LABEL_NAME, 1행 SMALL_CLASS_LABEL_NAME 병합, 높이 20, 가운데 정렬

### 4-2. 날짜 컬럼 표시 전환 (SetSpreadColumn)

| Bucket | D_ | W_ | M_ | 근거 줄 |
|---|---|---|---|---|
| DAILY | 표시 | 530 표시 후 535 chkSum.Checked. 최종값 확인 필요 | chkSum.Checked | 530, 535 |
| WEEKLY | 숨김 | 표시 | chkSum.Checked | 542, 546, 551 |
| MONTHLY | 숨김 | 숨김 | 표시 | 558, 562 |

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 열기 (this.Load) | Form_Load | InitControls > GetBucketType | `DM.DM0003_GET_BUCKET_TYPE_CODE` | cboBucketType 목록 |
| 화면 열기 (this.Load) | Form_Load | CreateSpread > InitSpread > GetSpdTitle | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | Working Time 시트 날짜 컬럼, 헤더 병합 |
| FindButton | FindData_Main | 체크 목록 값 읽기(685, 686), 조회 후 InitSpread | `SCP.SCP0019_GET_WORKING_TIME`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | spdMain 행 표시. 행 있으면 SetSpreadColumn(754) |
| SaveButton | SaveData_Main | GetChanges 변경 행 추출, 파라미터 구성, 저장 후 FindData_Main 재조회 | `SCP.SCP0019_SAVE_WORKING_TIME_ROW` (929, 930, 931), `SCP.SCP0019_GET_WORKING_TIME` | 재조회 결과 표시 |
| cboBucketType 변경 | cboBucketType_SelectedIndexChanged | SetSpreadColumn (fps 있고 이름 spdMain 이면 488, fps null 이면 493) | 없음 | D_, W_, M_ 컬럼 표시 전환 |
| chkSum 변경 | chkSum_CheckedChanged | SetSpreadColumn (509, 514) | 없음 | W_, M_ 컬럼 표시 전환 |
| cboDivision 변경 | CboDivision_SelectedIndexChanged | 확인 필요. RefreshPlantSiteByDivision(594) 연결 미확인 | 확인 필요 | 확인 필요 |
| clbPlantSite 변경 | ClbPlantSite_SelectedIndexChanged | 확인 필요. RefreshBuilding(603) 연결 미확인 | 확인 필요 | 확인 필요 |
| clbBuilding 변경 | ClbBuilding_SelectedIndexChanged | 확인 필요. RefreshLine(617~624) 연결 미확인 | 확인 필요 | 확인 필요 |
| clbOperation 변경 | ClbOperation_SelectedIndexChanged | 확인 필요. RefreshLine 연결 미확인 | 확인 필요 | 확인 필요 |
| cboDayWeek 변경 | CboDayWeek_SelectedIndexChanged | txtInpuValue.Enabled false(1210) 또는 true(1213), Text ""(1216) | 없음 | txtInpuValue 상태 전환 |
| btnInput 클릭 | BtnInput_Click | 확인 필요 | 확인 필요 | 확인 필요 |
| spdMain 더블클릭 | SpdMain_CellDoubleClick | 확인 필요 | 확인 필요 | 확인 필요 |
| spdMain 스크롤 | SpdMain_TopChange | 확인 필요 | 확인 필요 | 확인 필요 |
| 호출 시점 확인 필요 | GetDivision(1456) | Division 목록 조회 | `SCM.SCM0001_GET_DIVISION` | cboDivision 목록 후보 |
| 호출 시점 확인 필요 | SetChangedPeriod(1464) | 기간 코드 조회, FROM_VALUE·TO_VALUE 읽음 | `biz:CommonData.CommonDataList` [code=PERIOD_{p:value}] | dCalendar 후보 |
| 호출 시점 확인 필요 | <field:dtDayWeek>(59) | 공통 코드 조회 | `biz:CommonData.CommonDataList` [code=LookupCommon] | cboDayWeek 목록 후보 |

## 6. 검증·메시지

| 항목 | 내용 |
|---|---|
| 필수 표시 | cboDivision "Division*", dCalendar "Period*" |
| 필수 검증 코드 | Fact Pack 에 없음, 확인 필요 |
| 메시지 문구 | Fact Pack 에 없음, 확인 필요 |
| 저장 전 변경 확인 | GetChanges(932) 변경 행 추출. 변경 0건일 때 처리 확인 필요 |

## 7. 권한

| 항목 | 내용 |
|---|---|
| 메뉴 권한 | TB_FX_GroupMenuAuth 13행. C/R/U/D 값 확인 필요 |
| R | FindButton 진입점 있음 |
| C/U | SaveButton 진입점 있음. 저장 SP 가 MERGE 수행함 |
| D | 삭제 버튼 진입점 없음. 저장 SP 안 DELETE 실행 조건 확인 필요 |
| Edit | EditButton(430) 메서드 있음. 활성 조건 확인 필요 |

## 8. To-Be 전환 메모

| 항목 | AS-IS | To-Be |
|---|---|---|
| 그리드 | FpSpread, 헤더 3행, ColumnHeaderSpan 병합 | Wijmo FlexGrid columnHeaders 3행, 병합 |
| 날짜 컬럼 | 조회마다 InitSpread 가 GetSpdTitle 다시 호출해 컬럼 재생성 | 조회 응답마다 날짜 컬럼 정의 재구성 |
| 컬럼 표시 전환 | SetSpreadColumn 이 컬럼 태그 접두(D_, W_, M_)로 Visible 설정 | 클라이언트 컬럼 visible 전환, 서버 호출 없음 |
| 주말 색 | ForeColor SAT 파랑, SUN 빨강 | 셀 서식 클래스 |
| 조회 SP | STRING_SPLIT, #TBLDYNAMICPIVOT_SCP0019, 동적 SQL | Oracle 19c 에 STRING_SPLIT 없음. 문자열 분할, 임시 테이블, 동적 피벗 Oracle 문법으로 변환 |
| 저장 SP | MERGE, DELETE, 이력 SP, 배치 로그 SP | Oracle MERGE, 이력·로그 SP 변환 |
| 숨김 조회조건 | clbBuilding, chkSum Visible false | 숨김 유지 여부 확인 필요 |
| 저장 조회조건 | TB_FX_SearchCondition 152행 | 반영 범위 확인 필요 |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | 조회조건 영역 안 항목 위치(Location) |
| 2 | usrButton1 용도, 배치 |
| 3 | spdMain_Sheet1 과 시트 "Working Time" 관계 |
| 4 | cboDivision, clbPlantSite, clbBuilding, clbOperation, clbLine 목록 출처와 연쇄 조건 |
| 5 | dCalendar 기본 기간 출처 |
| 6 | BtnInput_Click, SpdMain_CellDoubleClick, SpdMain_TopChange 처리 |
| 7 | 메타 14컬럼 SORT_ORDER_NO, 편집 가능 여부 |
| 8 | DAILY Bucket W_ 컬럼 최종 표시값, SetSpreadColumn:522 실행 조건 |
| 9 | 주석 처리된 호출 2건(1509, 1510 줄)은 현행 기능에서 제외함 |

=== FILE: unit_test.md ===
# SCP0019 Working Time 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0019-001 | 초기화 | 메뉴 권한 있음 | 화면 열기 | 없음 | cboBucketType 목록에 DM0003_GET_BUCKET_TYPE_CODE 결과 표시함 | Form_Load, `DM.DM0003_GET_BUCKET_TYPE_CODE`, DM0003_GET_BUCKET_TYPE_CODE |
| TC-SCP0019-002 | 초기화 | 메뉴 권한 있음 | 화면 열기 후 spdMain 헤더 확인 | 없음 | 시트 Working Time 생성, 헤더 3행. OSP_YN 다음 위치부터 날짜 컬럼 생성함 | Form_Load, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, SCP0009_GET_SHEET_CALENDAR_3SPAN, Working Time |
| TC-SCP0019-003 | 초기화 | SCM_ADM_LOOKUP_MASTER_DETAIL 에 Bucket 코드 0건 | 화면 열기 | 없음 | cboBucketType 목록 0건. 메시지 문구 확인 필요 | Form_Load, `DM.DM0003_GET_BUCKET_TYPE_CODE` |
| TC-SCP0019-004 | 초기화 | 화면 열림 | chkSum, clbBuilding 표시 상태 확인 | 없음 | chkSum Visible false, Checked false. clbBuilding Visible false | chkSum_CheckedChanged, ClbBuilding_SelectedIndexChanged |
| TC-SCP0019-005 | 조회 | 해당 기간 SCP_MST_WORKING_TIME 데이터 있음 | cboDivision 선택, dCalendar 기간 입력, clbPlantSite, clbOperation, clbLine 선택 후 조회 | Division 1건, 기간 1개월 | spdMain 행 표시함. 행이 있어 SetSpreadColumn(754) 실행함 | `SCP.SCP0019_GET_WORKING_TIME`, SCP0019_GET_WORKING_TIME, Working Time |
| TC-SCP0019-006 | 조회 | TC-SCP0019-005 조건 | 조회 후 날짜 컬럼 확인 | 기간 1개월 | 날짜 컬럼 다시 만듦. 헤더 COLUMN_LABEL_NAME, 폭 70, SAT 글자 파랑, SUN 글자 빨강 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, SCP0009_GET_SHEET_CALENDAR_3SPAN, Working Time |
| TC-SCP0019-007 | 조회 | 조건에 맞는 데이터 0건 | 조회 | 데이터 없는 Line | spdMain 행 0건. siMain.GetMaxRowIndex() > 0 불충족이라 SetSpreadColumn(754) 실행 안 함 | `SCP.SCP0019_GET_WORKING_TIME` |
| TC-SCP0019-008 | 조회 | SP 오류 발생 조건 | 조회 | 확인 필요 | 오류 메시지 표시. 문구 확인 필요 | `SCP.SCP0019_GET_WORKING_TIME`, SCP0019_GET_WORKING_TIME |
| TC-SCP0019-009 | 조회 | 화면 열림 | cboDivision, dCalendar 비우고 조회 | 빈 값 | 필수값 검증 메시지 표시. 검증 코드, 문구 확인 필요 | `SCP.SCP0019_GET_WORKING_TIME` |
| TC-SCP0019-010 | 그리드 | 조회 완료 | spdMain 고정 컬럼 표시 확인 | 없음 | 표시 10열: DIVISION_ID, FACTORY_NAME, LAST_INPUT_DATE, LINE_ID, LINE_NAME, MEASURE, OPERATION_NAME, OSP_YN, PLANT_SITE_NAME, WORKING_TIME_DEFAULT. 숨김 4열: DIVISION_NAME, FACTORY_ID, OPERATION_ID, PLANT_SITE_ID | Working Time, SCM_MST_SHEET_COLUMNS |
| TC-SCP0019-011 | 그리드 | 조회 완료 | 날짜 헤더 병합 확인 | 없음 | 0행 LARGE_CLASS_LABEL_NAME, 1행 SMALL_CLASS_LABEL_NAME 병합, 높이 20, 가운데 정렬 | Working Time, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0019-012 | division | division 14개 메타 있음 | cboDivision 을 division 별로 바꾸며 조회 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | division 14개 고정 컬럼 표시 10열, 숨김 4열 동일 | Working Time, `SCP.SCP0019_GET_WORKING_TIME` |
| TC-SCP0019-013 | 저장 | 조회 완료 | spdMain 날짜 셀 값 수정 후 저장 | 1개 셀 8 | 저장 후 재조회 결과에 수정값 표시함. SCP_MST_WORKING_TIME 반영 | `SCP.SCP0019_SAVE_WORKING_TIME_ROW`, SCP0019_SAVE_WORKING_TIME_ROW, `SCP.SCP0019_GET_WORKING_TIME` |
| TC-SCP0019-014 | 저장 | TC-SCP0019-013 저장 완료 | 이력, 로그 테이블 조회 | 없음 | SCP_MST_WORKING_TIME_H, SCM_SYS_LOG_BATCH 행 추가됨 | `SCP.SCP0019_SAVE_WORKING_TIME_ROW`, SCP0019_SAVE_WORKING_TIME_ROW |
| TC-SCP0019-015 | 저장 | 조회 완료 | 여러 행 수정 후 저장, 전달 파라미터 확인 | 3행 수정 | p_loc_flag 첫 행(906), 마지막 행(907)에 설정됨. 값 확인 필요 | `SCP.SCP0019_SAVE_WORKING_TIME_ROW` |
| TC-SCP0019-016 | 저장 | 조회 완료 | WORKING_TIME_DEFAULT 값 수정 후 저장 | 기본값 8 | SCP_MST_WORKING_TIME_DEFAULT 반영. p_is_save_defalut 전달값 확인 필요 | `SCP.SCP0019_SAVE_WORKING_TIME_ROW`, SCP0019_SAVE_WORKING_TIME_ROW |
| TC-SCP0019-017 | 저장 | 조회 완료, 수정 없음 | 저장 | 없음 | GetChanges 결과 0건. 동작, 메시지 확인 필요 | `SCP.SCP0019_SAVE_WORKING_TIME_ROW` |
| TC-SCP0019-018 | 저장 | SP 오류 발생 조건 | 저장 | 확인 필요 | 오류 메시지 표시, 재조회 여부 확인 필요 | `SCP.SCP0019_SAVE_WORKING_TIME_ROW` |
| TC-SCP0019-019 | 이벤트 | 조회 완료 | cboBucketType 선택 | DAILY | D_ 표시. M_ chkSum.Checked. W_ 최종값 확인 필요(530, 535) | cboBucketType_SelectedIndexChanged, Working Time |
| TC-SCP0019-020 | 이벤트 | 조회 완료 | cboBucketType 선택 | WEEKLY | D_ 숨김, W_ 표시, M_ chkSum.Checked | cboBucketType_SelectedIndexChanged, Working Time |
| TC-SCP0019-021 | 이벤트 | 조회 완료 | cboBucketType 선택 | MONTHLY | D_, W_ 숨김, M_ 표시 | cboBucketType_SelectedIndexChanged, Working Time |
| TC-SCP0019-022 | 이벤트 | 조회 완료, cboBucketType WEEKLY | chkSum 체크 변경 | Checked true | M_ 컬럼 표시. false 면 숨김 | chkSum_CheckedChanged, Working Time |
| TC-SCP0019-023 | 이벤트 | 화면 열림 | cboDivision 값 변경 | Division 1건 | clbPlantSite 목록 갱신 여부 확인 필요 | CboDivision_SelectedIndexChanged |
| TC-SCP0019-024 | 이벤트 | cboDivision 선택됨 | clbPlantSite 항목 선택 변경 | Plant Site 1건 | clbBuilding 목록 갱신 여부 확인 필요 | ClbPlantSite_SelectedIndexChanged |
| TC-SCP0019-025 | 이벤트 | clbPlantSite 선택됨 | clbBuilding 항목 선택 변경 (Visible false 라 코드로 변경) | Building 1건 | clbLine 목록 갱신 여부 확인 필요 | ClbBuilding_SelectedIndexChanged |
| TC-SCP0019-026 | 이벤트 | clbPlantSite 선택됨 | clbOperation 항목 선택 변경 | Operation 1건 | clbLine 목록 갱신 여부 확인 필요 | ClbOperation_SelectedIndexChanged |
| TC-SCP0019-027 | 이벤트 | 화면 열림 | cboDayWeek 값 변경 | 요일 1건 | txtInpuValue.Enabled false 또는 true 전환, txtInpuValue.Text 빈 값. 분기 조건 확인 필요 | CboDayWeek_SelectedIndexChanged |
| TC-SCP0019-028 | 이벤트 | 조회 완료, cboDayWeek 선택, txtInpuValue 입력 가능 | txtInpuValue 입력 후 btnInput 클릭 | 8 | 처리 결과 확인 필요 | BtnInput_Click |
| TC-SCP0019-029 | 그리드 | 조회 완료 | spdMain 셀 더블클릭 | 날짜 셀 1개 | 처리 결과 확인 필요 | SpdMain_CellDoubleClick, Working Time |
| TC-SCP0019-030 | 그리드 | 조회 결과 화면 높이 초과 | spdMain 세로 스크롤 | 없음 | 처리 결과 확인 필요 | SpdMain_TopChange, Working Time |
| TC-SCP0019-031 | 초기화 | GetDivision 호출 시점 확인 필요 | cboDivision 목록 확인 | 없음 | SCM_MST_DIVISION 값 표시. 연결 여부 확인 필요 | `SCM.SCM0001_GET_DIVISION`, SCM0001_GET_DIVISION |
| TC-SCP0019-032 | 초기화 | SetChangedPeriod 호출 시점 확인 필요 | dCalendar 기본 기간 확인 | 없음 | FROM_VALUE, TO_VALUE 로 기간 설정. 연결 여부 확인 필요 | `biz:CommonData.CommonDataList` [code=PERIOD_{p:value}] |
| TC-SCP0019-033 | 초기화 | dtDayWeek 호출 시점 확인 필요 | cboDayWeek 목록 확인 | 없음 | SCM_ADM_LOOKUP_MASTER_DETAIL 공통 코드 표시. 연결 여부 확인 필요 | `biz:CommonData.CommonDataList` [code=LookupCommon] |
| TC-SCP0019-034 | 권한 | 조회 권한만 있는 그룹 계정 | 화면 열고 저장 시도 | 없음 | 저장 버튼 상태 확인 필요. TB_FX_GroupMenuAuth 13행 값 확인 필요 | `SCP.SCP0019_SAVE_WORKING_TIME_ROW`, TB_FX_GroupMenuAuth |

- 주석 처리된 호출 2건(1509, 1510 줄)은 테스트 대상에서 제외함

---

[LITE] 질의 응답으로 문서 3개만 출력했습니다. 파일을 만들지 않았고 문장 검사기 `tools/Docs/doc_style.py`도 돌리지 않았습니다. 필수 문자열 포함 여부는 출력본을 눈으로 대조했고, 기계 검사는 미실행입니다.

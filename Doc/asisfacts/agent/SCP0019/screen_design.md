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

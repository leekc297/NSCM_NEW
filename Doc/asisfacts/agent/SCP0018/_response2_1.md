=== FILE: business_analysis.md ===
# SCP0018 업무분석서 (Waterfall Shipment Plan SEMI)

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0018 |
| 폼 제목 | "Waterfall Shipment Plan SEMI" (Designer.cs:763) |
| 클래스 | SCP0018_WaterfallShipmentPlanSemi |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0018_WaterfallShipmentPlanSemi |
| 업무 목적 | SP SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL 결과를 Version, 날짜 Bucket 단위로 Grid 에 표시함. 현업 업무 정의 문서 미확인 |
| 범위 | 조회 엔드포인트 1개, 날짜 헤더 엔드포인트 2개, 공통코드 엔드포인트 1개(호출 3건) |
| 저장 기능 | 저장, 삭제, 엑셀 업로드 엔드포인트 0건 |
| 제외 | 주석 처리된 호출 2건(.cs 1024, 1025 줄). 현행 기능에서 뺌 |

## 2. 사용자 시나리오

| 번호 | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| S1 | 화면 열기 | Form_Load 실행. InitControls:199, SetChangedControl:585, 590 에서 `biz:CommonData.CommonDataList` 호출. CreateSpread → InitSpread_2 → GetSpdTitle:999 에서 날짜 헤더 SP 호출 | 조회조건 콤보 값 채움. 시트 "Waterfall Shipment Plan" 헤더 3행 생성 |
| S2 | Division 선택 | CboDivision_SelectedIndexChanged1 실행 | 핸들러 본문 미추출. SetOperationGroupByDivision:852 메서드 있음, 호출 관계 확인 필요 |
| S3 | Version 선택 | ClbVersion_SelectedIndexChanged 실행 | 핸들러 본문 미추출 |
| S4 | Bucket 변경 | CboBucketType_SelectedIndexChanged → InitSpread_2 → GetSpdTitle:999 | 날짜 컬럼 다시 만듦 |
| S5 | Model 버튼 클릭 | BtnItem_Id_Click 실행 | txtItemId.Text = sItemId (1150). 띄우는 팝업과 sItemId 출처 미추출 |
| S6 | Measure 버튼 클릭 | btnMeasure_Click → InitSpread_2 → GetSpdTitle:999 | 날짜 컬럼 다시 만듦. Measure 선택 동작 미추출 |
| S7 | Sum 체크 변경 | chkSum_CheckedChanged(Designer.cs:272), ChkSum_CheckedChanged(InitEvent:494) 2개 실행 | SetSpreadColumn 529, 547 줄이 chkSum.Checked 를 읽음. 두 핸들러 본문 미추출 |
| S8 | 조회 버튼 클릭 | FindButton → FindData_Main. GetCheckedListValue 4건(653, 654, 661, 662)으로 다중 선택값을 만들고 `SCP.SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL` 호출(680). InitSpread_2 → GetSpdTitle:999 날짜 헤더 호출 | Grid 에 조회 결과 표시. 680 줄 호출과 InitSpread_2 호출의 순서 미추출 |
| S9 | Grid 셀 더블클릭 | SpdMain_CellDoubleClick 실행 | 본문 미추출 |
| S10 | Grid 세로 스크롤 | SpdMain_TopChange 실행 | 본문 미추출 |

## 3. 업무 흐름도

```
[화면 열기] Form_Load
  1. InitControls                         biz:CommonData.CommonDataList (199)
  2. InitControls > SetChangedControl      biz:CommonData.CommonDataList (585, 590)
                                           clbElecType Enabled false(603) / true(607)
  3. CreateSpread                          AddSheet "Waterfall Shipment Plan" 헤더 3행, 높이 20 (212)
  4. CreateSpread > InitSpread_2           SetSheetHeaderColumn (226, SCM_MST_SHEET_COLUMNS 메타)
  5. InitSpread_2 > GetSpdTitle            SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO 또는
                                           SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN (999)
  6. InitSpread_2 > InitSpreadDateColumn   WEEKLY_ISO 이면 ISO, 그 외 NotISO (477, 481)
  7. InitSpread_2 > SetSpreadColumn        Bucket, chkSum 기준 날짜 컬럼 표시 (230)
  8. InitSpread_2                          division 앞 2자리 "EE" 판정, 3개 컬럼 표시 전환 (238~246)

[조건 변경]
  cboBucketType 변경 > CboBucketType_SelectedIndexChanged > 4~8 단계 반복
  btnMeasure 클릭     > btnMeasure_Click > 4~8 단계 반복

[조회] FindButton > FindData_Main
  1. GetCheckedListValue 4건 (653, 654, 661, 662)
  2. SCP.SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL (680)
  3. InitSpread_2 > GetSpdTitle (999) 날짜 헤더 다시 만듦
  4. Grid 바인딩 (바인딩 메서드 미추출)
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 |
|---|---|---|
| R01 | cboBucketType.ControlValues 가 "WEEKLY_ISO" 이면 InitSpreadDateColumnISO, 그 외 InitSpreadDateColumnNotISO 로 날짜 컬럼 생성함 | InitSpreadDateColumn:477, 481 |
| R02 | GetSpdTitle:999 에서 SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, SCP0009_GET_SHEET_CALENDAR_3SPAN 중 1개 호출함. 고르는 조건 미추출 | endpoints.csv 999 줄 2행 |
| R03 | ISO 날짜 컬럼은 GetSpdTitle 결과 행마다 숫자 컬럼 1개, 폭 100. 헤더 0행 MMDD_LABEL_NAME, 1행 COLUMN_LABEL_NAME, 2행 "SUM" | InitSpreadDateColumnISO:344, 350~352 |
| R04 | NotISO 날짜 컬럼은 COLUMN_NAME.IndexOf("B_") > 0 이면 텍스트 컬럼 폭 0 숨김, 그 외 숫자 컬럼 폭 70 표시함 | InitSpreadDateColumnNotISO:413, 421 |
| R05 | NotISO 헤더 0행은 LARGE_CLASS_LABEL_NAME, 1행은 SMALL_CLASS_LABEL_NAME 으로 병합함. 분류가 바뀌는 자리에 "SUM" 헤더 넣음 | 437~470 |
| R06 | NotISO 날짜 컬럼 DAY_CODE "SAT" 파랑, "SUN" 빨강 글자색 | 427 |
| R07 | Bucket 별 날짜 컬럼 표시는 4-1 표 기준 | SetSpreadColumn:524~566 |
| R08 | division 앞 2자리가 "EE" 가 아니면 ELECTRODE_TYPE, ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID 숨김. "EE" 이면 표시 | InitSpread_2:238~246 |
| R09 | 라벨에 * 표기 4건: "Division*", "Operation Group*", "Version*", "Period*". 조회 전 필수값 검증 코드 미추출 | props.csv 559, 580, 652, 699 |
| R10 | 다중 선택값은 CString.GetCheckedListValue 가 CODE 컬럼으로 만듦. FindData_Main 653, 654, 661, 662 줄별 대상 컨트롤 미추출 | Fact Pack 4-2 |
| R11 | clbElecType Enabled 를 false(603), true(607)로 전환함. 분기 조건 미추출 | SetChangedControl |
| R12 | 기간 기본값은 GetDayRange:1033 에서 정함. 산출식 미추출 | Fact Pack 4-2 |
| R13 | 고정 컬럼 헤더 3행 병합(ColumnHeaderSpan 21건), 높이 20 | InitSpread:278~298 |

### 4-1. Bucket 별 날짜 컬럼 표시 (SetSpreadColumn)

| Bucket | 조건 | Visible | 줄 |
|---|---|---|---:|
| DAILY | isDaily 또는 isWeekly | true | 524 |
| DAILY | isMonthly 또는 isWeekly | chkSum.Checked | 529 |
| WEEKLY | isDaily | false | 538 |
| WEEKLY | isWeekly | true | 542 |
| WEEKLY | isMonthly | chkSum.Checked | 547 |
| WEEKLY_ISO | 전체 컬럼 | isWeeklyISO | 554 |
| MONTHLY | isDaily 또는 isWeekly | false | 562 |
| MONTHLY | 그 외 | true | 566 |

isDaily, isWeekly, isMonthly, isWeeklyISO 판별식 미추출. DAILY 에서 isWeekly 가 524, 529 두 조건에 들어 있어 최종 값 확인 필요.

## 5. 데이터 흐름 표

| 엔드포인트 | 호출 위치 | SP | 읽기 | 쓰기 | 참조 함수 |
|---|---|---|---|---|---|
| `biz:CommonData.CommonDataList` [code=LookupCommon] | InitControls:199, SetChangedControl:585, 590 | UP_FX_GetCommonDataList (코드분기) | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | 없음 |
| `SCP.SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL` | FindData_Main:680 | SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL | SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, 동적 SQL | 임시 테이블 #TBLDYNAMICPIVOT_SCP0018 생성 | FN_GET_IN_STR, FN_SCM_SPLIT |
| `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO` | GetSpdTitle:999 | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | SCM_SYS_CALENDAR_M | 임시 테이블 #T_M, #T_W, #T_D, #T_WHOLE | 없음 |
| `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | GetSpdTitle:999 | SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M | 없음 | 없음 |

프레임워크 메타 읽기는 SetSheetHeaderColumn(InitSpread_2:226)이 SCM_MST_SHEET_COLUMNS 를 읽음. 영구 테이블 쓰기 0건.

## 6. division·권한별 변형

| division | Grid 컬럼 수 (grid_effective) | 차이 |
|---|---:|---|
| 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | 21 | ELECTRODE_TYPE, ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID 숨김 |
| EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 24 | 위 3개 표시 |

| 메타 테이블 | division 14개 값 | 차이 |
|---|---|---|
| SCM_MST_SHEET_COLUMNS 시트 Waterfall Shipment Plan | 14/0 | 없음 |
| SCM_MST_SHEET_MEASURE 시트 CELL | 5/0 | 없음 |
| SCM_MST_SHEET_MEASURE 시트 ELECTRODE | 8/0 | 없음 |

| 권한 항목 | 내용 |
|---|---|
| TB_FX_GroupMenuAuth | 13행. 그룹별 C/R/U/D 값 미추출 |
| 화면 기능 | R 만 있음. C, U, D 엔드포인트 0건 |
| TB_FX_SearchCondition | 27행. 컬럼 값 미추출 |
| TB_FX_Favorite | 3행 |

## 7. 외부 인터페이스

Fact Pack 에 외부 시스템 연계 기록 없음.

## 8. 미확정·확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | GetSpdTitle:999 에서 SCP0009 SP 2개 중 1개를 고르는 조건 | 같은 줄에 2개 기록 |
| 2 | InitSpread(하드코딩 21개)를 부르는 곳 | flow.csv 경로에는 InitSpread_2 만 있음 |
| 3 | 하드코딩 21개와 메타 24행 중 적용되는 경로 | InitSpread_2:226, InitSpread:255~275 |
| 4 | 메타 규칙 14개와 grid_effective 24행 차이 | SCM_MST_SHEET_COLUMNS 24행 |
| 5 | `biz:CommonData.CommonDataList` 3건이 채우는 컨트롤과 LOOKUP 코드값 | code=LookupCommon 만 추출 |
| 6 | InitSpread_2 의 division 변수 출처 | InitSpread_2:234 GetCheckedListValue |
| 7 | clbElecType Enabled 전환 조건 | SetChangedControl 603, 607 |
| 8 | chkSum_CheckedChanged, ChkSum_CheckedChanged 본문과 중복 실행 영향 | Designer.cs:272, InitEvent:494 |
| 9 | CboDivision_SelectedIndexChanged1, ClbVersion_SelectedIndexChanged, SpdMain_CellDoubleClick, SpdMain_TopChange 본문 | 엔드포인트 연결 0건 |
| 10 | BtnItem_Id_Click 팝업 종류, btnMeasure_Click 의 SCM_MST_SHEET_MEASURE(CELL 5행, ELECTRODE 8행) 사용 여부 | 코드 읽기 미추출 |
| 11 | 조회 전 필수값 검증 코드와 메시지 원문 | 미추출 |
| 12 | FN_GET_IN_STR, FN_SCM_SPLIT Oracle 대응 함수 유무 | SP 참조 |
| 13 | 동적 피벗 기간 컬럼 수와 Oracle 컬럼 1000개 한도 | #TBLDYNAMICPIVOT_SCP0018 |

=== FILE: screen_design.md ===
# SCP0018 화면설계서 (Waterfall Shipment Plan SEMI)

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0018 |
| 명칭 | Waterfall Shipment Plan SEMI (Designer.cs:763) |
| 메뉴 위치 | 확인 필요. TB_FX_MenuItemInfo 1행, 값 미추출 |
| 화면 유형 | 조회 전용. 조회조건 1단 + Grid 1개 |
| 시트 | Waterfall Shipment Plan (1개) |

## 2. 화면 레이아웃

props.csv 에 SplitContainer 0건. 분할은 Dock 으로만 구성됨. 높이 비율은 75 / 649, 574 / 649 로 계산함.

```
SCP0018  Form "Waterfall Shipment Plan SEMI"
├─ pnlCondition        UsrConditionPanel  Dock=Top   1113x75   11.6%   PanelType=HidePanel
│  └─ usrLayoutControl2  UsrLayoutControl   Dock=Fill  1113x75
│     └─ layoutControlGroup2  1113x75  (parent 빈값, 크기 일치로 루트 그룹 표기)
│        ├─ lblCombo1          168x25  "Division*"         cboDivision    113x20
│        ├─ layoutControlItem1 209x25  "Operation Group*"  cboOperGroup   102x20
│        ├─ layoutControlItem2 168x30  "Version*"          clbVersion     112x21
│        ├─ layoutControlItem6 260x26  "Period*"           dCalendar      210x22
│        ├─ lblBucket          209x30  "Bucket"            cboBucketType  164x20
│        ├─ lblItemId          217x29  "Model"             txtItemId      176x21
│        ├─ layoutControlItem4  43x29  (Text 없음)         btnItem_Id      37x23
│        ├─ layoutControlItem3  43x29  (Text 없음)         btnMeasure      39x25
│        ├─ layoutControlItem5 255x29  "Electrode"         clbElecType    194x21
│        ├─ lciSum             131x26  (Text 없음)         chkSum         127x20 "Sum"
│        └─ emptySpaceItem1 70x29, emptySpaceItem2 70x26, emptySpaceItem4 88x29, emptySpaceItem6 255x26
├─ spdMain             FpSpread           Dock=Fill  1113x574  88.4%
│  └─ spdMain_Sheet1   SheetView  시트 "Waterfall Shipment Plan", 헤더 3행
└─ usrButton1          UsrButton  75x23  parent 빈값, 위치 미추출
```

| 영역 | 컨트롤 | 비고 |
|---|---|---|
| 조회조건 | pnlCondition, usrLayoutControl2, cboDivision, cboOperGroup, clbVersion, dCalendar, cboBucketType, txtItemId, clbElecType, chkSum | 항목 좌표(Location) 미추출. 행, 열 배치 확인 필요 |
| 버튼 | btnItem_Id, btnMeasure, usrButton1, 프레임워크 FindButton | usrButton1 용도 미확인 |
| 그리드 | spdMain, spdMain_Sheet1 | 1개 |
| 팝업 | btnItem_Id 팝업 | 팝업 종류 미추출. btnMeasure 팝업 여부 미확인 |

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨 (props.csv Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| pnlCondition | UsrConditionPanel | 없음 | Dock=Top, HidePanel | 해당없음 | 없음 | 조회조건 패널(접기) |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | Dock=Fill | 해당없음 | 없음 | 조회조건 레이아웃 |
| cboDivision | UsrCombo | "Division*" (lblCombo1) | 미추출 | Y (라벨 *) | CboDivision_SelectedIndexChanged1 | Wijmo ComboBox |
| cboOperGroup | UsrCombo | "Operation Group*" (layoutControlItem1) | 미추출 | Y (라벨 *) | 없음 | Wijmo ComboBox |
| clbVersion | UsrCheckedList | "Version*" (layoutControlItem2) | 미추출 | Y (라벨 *) | ClbVersion_SelectedIndexChanged | Wijmo MultiSelect |
| dCalendar | UsrDateRangePicker3 | "Period*" (layoutControlItem6) | GetDayRange:1033 산출, 식 미추출 | Y (라벨 *) | 없음 | 기간 입력(InputDate 2개) |
| cboBucketType | UsrCombo | "Bucket" (lblBucket) | 미추출 | N | CboBucketType_SelectedIndexChanged | Wijmo ComboBox. 값 DAILY, WEEKLY, WEEKLY_ISO, MONTHLY |
| txtItemId | UsrMultiLineEditor | "Model" (lblItemId) | 빈값 미확인 | N | 없음 | 여러 줄 입력 |
| btnItem_Id | UsrButton | 없음 (layoutControlItem4) | 해당없음 | 해당없음 | BtnItem_Id_Click | 버튼 + 모델 선택 팝업 |
| clbElecType | UsrCheckedList | "Electrode" (layoutControlItem5) | Enabled 603 false, 607 true | N | 없음 | Wijmo MultiSelect |
| chkSum | UsrCheckBox | "Sum" | 미추출 | N | chkSum_CheckedChanged, ChkSum_CheckedChanged | 체크박스 |
| btnMeasure | UsrButton | 없음 (layoutControlItem3) | 해당없음 | 해당없음 | btnMeasure_Click | 버튼 |
| usrButton1 | UsrButton | 없음 | 해당없음 | 해당없음 | 없음 | 확인 필요 |
| spdMain | FpSpread | 없음 | Dock=Fill | 해당없음 | SpdMain_CellDoubleClick, SpdMain_TopChange | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 시트명 "Waterfall Shipment Plan" | 헤더 3행 | 해당없음 | 없음 | FlexGrid columnHeaders 3행 |

## 4. 그리드 명세

### 4-1. 시트 Waterfall Shipment Plan 고정 컬럼

81 계열 = 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82. EE 계열 = EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC. 저장 엔드포인트 0건이라 편집 컬럼 없음. Locked 속성 미추출.

| 순서 | 컬럼 | 헤더 | 타입 | 폭 | 정렬 | 출처 | 81 계열 | EE 계열 | 편집 | 근거 |
|---:|---|---|---|---:|---|---|---|---|---|---|
| 1 | key_idx | KEY_IDX | Text | 60 | Left | META+HARDCODED | 숨김 | 숨김 | N | InitSpread:255 |
| 2 | division_id | Division | Text | 40 | Center | META+HARDCODED | 표시 | 표시 | N | 256 |
| 3 | operation_group_name | Operation Group | Text | 65 | Left | META+HARDCODED | 표시 | 표시 | N | 257 |
| 4 | item_id | Model | Text | 103 | Left | META+HARDCODED | 표시 | 표시 | N | 258 |
| 5 | nick_name | Nick Name | Text | 65 | Left | META+HARDCODED | 표시 | 표시 | N | 259 |
| 6 | from_site_name | From Site | Text | 65 | Left | META+HARDCODED | 표시 | 표시 | N | 260 |
| 7 | boh | BOH (From Site) | Num | 75 | Right | META+HARDCODED | 표시 | 표시 | N | 261 |
| 8 | to_site_name | To Site | Text | 65 | Left | META+HARDCODED | 표시 | 표시 | N | 262 |
| 9 | transport_mode | Trans Mode | Text | 40 | Left | META+HARDCODED | 표시 | 표시 | N | 263 |
| 10 | lt_day | L/T(Day) | Text | 40 | Right | META+HARDCODED | 표시 | 표시 | N | 264 |
| 11 | version_no | Version | Text | 100 | Left | META+HARDCODED | 표시 | 표시 | N | 265 |
| 12 | measure_label | Measure | Text | 110 | Left | META+HARDCODED | 표시 | 표시 | N | 266 |
| 13 | measure | Measure | Text | 80 | Left | META+HARDCODED | 숨김 | 숨김 | N | 267 |
| 14 | DIVISION_NAME | Division Name | Text | 60 | Left | META+HARDCODED | 숨김 | 숨김 | N | 268 |
| 15 | operation_group | Operation Group | Text | 90 | Left | META+HARDCODED | 숨김 | 숨김 | N | 269 |
| 16 | from_site | from_site | Text | 110 | Left | META+HARDCODED | 숨김 | 숨김 | N | 270 |
| 17 | to_site | to_site | Text | 110 | Left | META+HARDCODED | 숨김 | 숨김 | N | 271 |
| 18 | bod_id | BOD ID | Text | 110 | Right | META+HARDCODED | 숨김 | 숨김 | N | 272 |
| 19 | measure_order_no | MEASURE_ORDER_NO | Text | 140 | Center | META+HARDCODED | 숨김 | 숨김 | N | 273 |
| 20 | from_yyyymmdd | from_yyyymmdd | Text | 140 | Center | META+HARDCODED | 숨김 | 숨김 | N | 274 |
| 21 | to_yyyymmdd | to_yyyymmdd | Text | 140 | Center | META+HARDCODED | 숨김 | 숨김 | N | 275 |
| 22 | ELECTRODE_TYPE | Electrode Type | 메타 값 | 미추출 | 미추출 | META | 숨김 | 표시 | N | InitSpread_2:238, 244 |
| 23 | ORIGIN_FROM_DIVISION_ID | Origin From Div | 메타 값 | 미추출 | 미추출 | META | 숨김 | 표시 | N | 239, 245 |
| 24 | ORIGIN_TO_DIVISION_ID | Origin To Div | 메타 값 | 미추출 | 미추출 | META | 숨김 | 표시 | N | 240, 246 |

| division 묶음 | grid_effective 컬럼 수 | 화면 표시 고정 컬럼 |
|---|---:|---:|
| 81 계열 8개 | 21 | 11 |
| EE 계열 6개 | 24 | 14 |

### 4-2. 날짜 컬럼 (DB 루프)

| Bucket | 메서드 | 컬럼 생성 | 헤더 0행 | 헤더 1행 | 헤더 2행 | 엔드포인트 |
|---|---|---|---|---|---|---|
| WEEKLY_ISO | InitSpreadDateColumnISO:344 | 결과 행마다 Num, 폭 100 | MMDD_LABEL_NAME | COLUMN_LABEL_NAME | "SUM" | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO` (선택 조건 확인 필요) |
| DAILY, WEEKLY, MONTHLY | InitSpreadDateColumnNotISO:413, 421 | COLUMN_NAME 에 "B_" 위치 > 0 이면 Text 폭 0 숨김, 그 외 Num 폭 70 | LARGE_CLASS_LABEL_NAME 병합 | SMALL_CLASS_LABEL_NAME 병합, "SUM" | "SUM" | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` (선택 조건 확인 필요) |

NotISO 날짜 컬럼 글자색은 DAY_CODE "SAT" 파랑, "SUN" 빨강 (427). 편집 없음.

### 4-3. Bucket, Sum 표시 (SetSpreadColumn)

| Bucket | 일 컬럼 | 주 컬럼 | 월 컬럼 | 줄 |
|---|---|---|---|---|
| DAILY | 표시 | 524 표시, 529 chkSum.Checked (최종 값 확인 필요) | chkSum.Checked | 524, 529 |
| WEEKLY | 숨김 | 표시 | chkSum.Checked | 538, 542, 547 |
| WEEKLY_ISO | isWeeklyISO | isWeeklyISO | isWeeklyISO | 554 |
| MONTHLY | 숨김 | 숨김 | 표시 | 562, 566 |

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 열기 (this.Load) | Form_Load | InitControls, SetChangedControl, CreateSpread, InitSpread_2 | `biz:CommonData.CommonDataList` 3건, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO` 또는 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 콤보 값 채움, 시트 Waterfall Shipment Plan 헤더 생성 |
| 조회 (FindButton) | FindData_Main | GetCheckedListValue 4건, SP 호출, InitSpread_2 | `SCP.SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO` 또는 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | spdMain 데이터 표시 |
| cboBucketType 변경 | CboBucketType_SelectedIndexChanged | InitSpread_2 → GetSpdTitle | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO` 또는 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 날짜 컬럼 다시 만듦 |
| btnMeasure 클릭 | btnMeasure_Click | InitSpread_2 → GetSpdTitle | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO` 또는 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 날짜 컬럼 다시 만듦 |
| btnItem_Id 클릭 | BtnItem_Id_Click | 팝업 결과 sItemId 대입 (1150) | 없음 | txtItemId.Text 갱신 |
| cboDivision 변경 | CboDivision_SelectedIndexChanged1 | 본문 미추출 | 없음 | 확인 필요 |
| clbVersion 변경 | ClbVersion_SelectedIndexChanged | 본문 미추출 | 없음 | 확인 필요 |
| chkSum 변경 (Designer.cs:272) | chkSum_CheckedChanged | 본문 미추출 | 없음 | 합계 컬럼 표시 전환 확인 필요 |
| chkSum 변경 (InitEvent:494) | ChkSum_CheckedChanged | 본문 미추출 | 없음 | 합계 컬럼 표시 전환 확인 필요 |
| spdMain 더블클릭 | SpdMain_CellDoubleClick | 본문 미추출 | 없음 | 확인 필요 |
| spdMain 스크롤 | SpdMain_TopChange | 본문 미추출 | 없음 | 확인 필요 |

## 6. 검증·메시지

| 항목 | 내용 |
|---|---|
| 필수 표시 | 라벨 "Division*", "Operation Group*", "Version*", "Period*" |
| 필수값 검증 코드 | 미추출 |
| 메시지 원문 | 미추출 |
| 기간 검증 | 미추출. GetDayRange:1033 기본 기간만 있음 |

## 7. 권한 (C/R/U/D)

| 구분 | 내용 |
|---|---|
| C | 엔드포인트 0건 |
| R | `SCP.SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL` 1건 |
| U | 엔드포인트 0건 |
| D | 엔드포인트 0건 |
| 메뉴 권한 | TB_FX_GroupMenuAuth 13행, 그룹별 값 미추출 |

## 8. To-Be 전환 메모

| 번호 | AS-IS | To-Be |
|---:|---|---|
| 1 | FpSpread 헤더 3행, ColumnHeaderSpan 병합 | Wijmo FlexGrid columnHeaders 3행, allowMerging ColumnHeaders |
| 2 | 하드코딩 21개 + SetSheetHeaderColumn 메타 | 메타 컬럼 정의로 통일. 적용 경로 확인 뒤 정함 |
| 3 | division 앞 2자리 "EE" 판정 코드 (238~246) | 메타 DIVISION_ID 행 또는 FE 판정 중 결정 필요 |
| 4 | "B_" 포함 날짜 컬럼 폭 0 숨김 | FlexGrid visible=false |
| 5 | SAT, SUN 글자색 | FlexGrid formatItem 에서 DAY_CODE 기준 class 지정 |
| 6 | SCP0009 SP 임시 테이블 #T_M, #T_W, #T_D, #T_WHOLE | Oracle GTT 또는 WITH 절 |
| 7 | #TBLDYNAMICPIVOT_SCP0018 동적 피벗 | Oracle 동적 SQL. 기간 컬럼 수 1000개 한도 점검 |
| 8 | FN_GET_IN_STR, FN_SCM_SPLIT | Oracle 대응 함수 유무 확인 필요 |
| 9 | chkSum 핸들러 2개 | 핸들러 1개로 합침. 두 본문 비교 뒤 정함 |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | 조회조건 항목 좌표와 행 배치 |
| 2 | usrButton1 위치, 용도 |
| 3 | GetSpdTitle:999 SP 선택 조건 |
| 4 | 메타 컬럼 22~24 폭, 정렬, 위치 |
| 5 | btnItem_Id 팝업 종류, btnMeasure 동작 |
| 6 | 핸들러 본문 6개: CboDivision_SelectedIndexChanged1, ClbVersion_SelectedIndexChanged, chkSum_CheckedChanged, ChkSum_CheckedChanged, SpdMain_CellDoubleClick, SpdMain_TopChange |
| 7 | 콤보 초기값과 `biz:CommonData.CommonDataList` 코드값 |
| 8 | 주석 처리된 호출 2건(1024, 1025 줄)은 현행 기능에서 제외함 |

=== FILE: unit_test.md ===
# SCP0018 단위테스트 (Waterfall Shipment Plan SEMI)

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0018-001 | 초기화 | 메뉴 권한 있는 사용자 로그인 | SCP0018 화면 열기 | 없음 | cboDivision 등 콤보 값 채움. 공통코드 호출 3건 | Form_Load, `biz:CommonData.CommonDataList` |
| TC-SCP0018-002 | 초기화 | TC-001 후 | spdMain 헤더 확인 | 없음 | 시트 Waterfall Shipment Plan 생성, 헤더 3행, 높이 20 | Form_Load, Waterfall Shipment Plan |
| TC-SCP0018-003 | 초기화 | TC-001 후 | 화면 열기 직후 날짜 헤더 호출 확인 | cboBucketType 초기값 | 날짜 헤더 SP 1건 호출, 날짜 컬럼 생성 | Form_Load, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0018-004 | 조회 | 조회조건 값이 있는 데이터 존재 | cboDivision, cboOperGroup, clbVersion, dCalendar 입력 후 조회 버튼 | Division 81, Operation Group 1건, Version 1건, Period 1개월 | spdMain 행 표시, 고정 컬럼 11개 표시 | FindData_Main, `SCP.SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL`, SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL |
| TC-SCP0018-005 | 조회 | 조건에 맞는 데이터 0건 | TC-004 절차, 데이터 없는 기간 지정 | Period 데이터 없는 기간 | spdMain 0행. 안내 메시지 원문 확인 필요 | `SCP.SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL` |
| TC-SCP0018-006 | 조회 | SP 오류 상황(DB 연결 끊김 등) | 조회 버튼 | TC-004 값 | 오류 메시지 표시, 화면 멈춤 없음. 메시지 원문 확인 필요 | `SCP.SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL` |
| TC-SCP0018-007 | 조회 | 화면 열림 | clbVersion 선택 해제 후 조회 버튼 | Version 빈값 | AS-IS 동작 확인 필요. 라벨 "Version*" 필수 표시 | FindData_Main, `SCP.SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL` |
| TC-SCP0018-008 | 이벤트 | 화면 열림 | cboBucketType 에서 WEEKLY_ISO 선택 | WEEKLY_ISO | InitSpreadDateColumnISO 경로. 날짜 컬럼 폭 100, 헤더 MMDD_LABEL_NAME, COLUMN_LABEL_NAME, "SUM" | CboBucketType_SelectedIndexChanged, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO`, SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO |
| TC-SCP0018-009 | 이벤트 | 화면 열림 | cboBucketType 에서 DAILY 선택 | DAILY, chkSum 미체크 | NotISO 경로. 일 컬럼 표시, 월 컬럼 숨김 | CboBucketType_SelectedIndexChanged, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, SCP0009_GET_SHEET_CALENDAR_3SPAN |
| TC-SCP0018-010 | 이벤트 | 화면 열림 | cboBucketType 에서 WEEKLY 선택 | WEEKLY, chkSum 미체크 | 일 컬럼 숨김, 주 컬럼 표시, 월 컬럼 숨김 | CboBucketType_SelectedIndexChanged, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0018-011 | 이벤트 | 화면 열림 | cboBucketType 에서 MONTHLY 선택 | MONTHLY | 일, 주 컬럼 숨김, 월 컬럼 표시 | CboBucketType_SelectedIndexChanged, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0018-012 | 이벤트 | 화면 열림 | btnMeasure 클릭 | 없음 | 날짜 컬럼 다시 만듦. Measure 선택 동작 확인 필요 | btnMeasure_Click, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0018-013 | 이벤트 | cboBucketType WEEKLY, 조회 완료 | chkSum 체크 | chkSum 체크 | 월 컬럼 표시 (547). Designer.cs:272 핸들러 실행 | chkSum_CheckedChanged |
| TC-SCP0018-014 | 이벤트 | TC-013 후 | chkSum 체크 해제 | chkSum 미체크 | 월 컬럼 숨김. InitEvent:494 핸들러 실행, 2개 핸들러 중복 실행 결과 확인 필요 | ChkSum_CheckedChanged |
| TC-SCP0018-015 | 이벤트 | 화면 열림 | cboDivision 값 변경 | 81 → EE | 핸들러 실행. cboOperGroup 목록 변경 여부 확인 필요 | CboDivision_SelectedIndexChanged1 |
| TC-SCP0018-016 | 이벤트 | 화면 열림 | clbVersion 항목 선택 변경 | Version 2건 선택 | 핸들러 실행. 결과 확인 필요 | ClbVersion_SelectedIndexChanged |
| TC-SCP0018-017 | 이벤트 | 화면 열림 | btnItem_Id 클릭, 팝업에서 Model 선택 | Model 1건 | txtItemId 에 선택 값 입력 (1150) | BtnItem_Id_Click |
| TC-SCP0018-018 | 이벤트 | 조회 완료 | spdMain 셀 더블클릭 | 데이터 행 1건 | 핸들러 실행. 동작 확인 필요 | SpdMain_CellDoubleClick |
| TC-SCP0018-019 | 이벤트 | 조회 결과 화면 높이 초과 | spdMain 세로 스크롤 | 없음 | 핸들러 실행. 동작 확인 필요 | SpdMain_TopChange |
| TC-SCP0018-020 | 그리드 | division 81 조회 완료 | spdMain 고정 컬럼 확인 | 없음 | 표시 11개: Division, Operation Group, Model, Nick Name, From Site, BOH (From Site), To Site, Trans Mode, L/T(Day), Version, Measure. 숨김 10개 | Waterfall Shipment Plan |
| TC-SCP0018-021 | 그리드 | cboBucketType DAILY 조회 완료 | 날짜 컬럼 글자색 확인 | 없음 | DAY_CODE SAT 파랑, SUN 빨강 | Waterfall Shipment Plan, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0018-022 | 그리드 | cboBucketType DAILY 조회 완료 | COLUMN_NAME 에 "B_" 들어간 컬럼 확인 | 없음 | 해당 컬럼 폭 0 숨김 | Waterfall Shipment Plan, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0018-023 | 그리드 | cboBucketType DAILY 조회 완료 | chkSum 체크 후 월 컬럼 확인 | chkSum 체크 | 월 컬럼 표시 (529). 주 컬럼 최종 값 확인 필요 | Waterfall Shipment Plan, chkSum_CheckedChanged |
| TC-SCP0018-024 | division | 화면 열림 | cboDivision 40 선택 후 조회 | 40 | ELECTRODE_TYPE, ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID 숨김. 컬럼 21개 | Waterfall Shipment Plan, `SCP.SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL` |
| TC-SCP0018-025 | division | 화면 열림 | cboDivision 81 선택 후 조회 | 81 | 3개 컬럼 숨김. 컬럼 21개 | Waterfall Shipment Plan |
| TC-SCP0018-026 | division | 화면 열림 | cboDivision 81_HD 선택 후 조회 | 81_HD | 3개 컬럼 숨김. 컬럼 21개 | Waterfall Shipment Plan |
| TC-SCP0018-027 | division | 화면 열림 | cboDivision 81_HG 선택 후 조회 | 81_HG | 3개 컬럼 숨김. 컬럼 21개 | Waterfall Shipment Plan |
| TC-SCP0018-028 | division | 화면 열림 | cboDivision 81_HM 선택 후 조회 | 81_HM | 3개 컬럼 숨김. 컬럼 21개 | Waterfall Shipment Plan |
| TC-SCP0018-029 | division | 화면 열림 | cboDivision 81_ST 선택 후 조회 | 81_ST | 3개 컬럼 숨김. 컬럼 21개 | Waterfall Shipment Plan |
| TC-SCP0018-030 | division | 화면 열림 | cboDivision 81_UC 선택 후 조회 | 81_UC | 3개 컬럼 숨김. 컬럼 21개 | Waterfall Shipment Plan |
| TC-SCP0018-031 | division | 화면 열림 | cboDivision 82 선택 후 조회 | 82 | 3개 컬럼 숨김. 컬럼 21개 | Waterfall Shipment Plan |
| TC-SCP0018-032 | division | 화면 열림 | cboDivision EE 선택 후 조회 | EE | ELECTRODE_TYPE, ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID 표시. 컬럼 24개, 표시 고정 컬럼 14개 | Waterfall Shipment Plan, `SCP.SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL` |
| TC-SCP0018-033 | division | 화면 열림 | cboDivision EE_HD 선택 후 조회 | EE_HD | 3개 컬럼 표시. 컬럼 24개 | Waterfall Shipment Plan |
| TC-SCP0018-034 | division | 화면 열림 | cboDivision EE_HG 선택 후 조회 | EE_HG | 3개 컬럼 표시. 컬럼 24개 | Waterfall Shipment Plan |
| TC-SCP0018-035 | division | 화면 열림 | cboDivision EE_HM 선택 후 조회 | EE_HM | 3개 컬럼 표시. 컬럼 24개 | Waterfall Shipment Plan |
| TC-SCP0018-036 | division | 화면 열림 | cboDivision EE_ST 선택 후 조회 | EE_ST | 3개 컬럼 표시. 컬럼 24개 | Waterfall Shipment Plan |
| TC-SCP0018-037 | division | 화면 열림 | cboDivision EE_UC 선택 후 조회 | EE_UC | 3개 컬럼 표시. 컬럼 24개 | Waterfall Shipment Plan |
| TC-SCP0018-038 | 권한 | 메뉴 R 권한 사용자 | 화면 열기, 버튼 영역 확인 | 없음 | 조회만 가능. 저장, 삭제 버튼 없음. 그룹별 권한 값 확인 필요 | Form_Load, `SCP.SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL` |
| TC-SCP0018-039 | 초기화 | 공통코드 조회 오류 상황 | 화면 열기 | 없음 | 오류 메시지 표시, 콤보 빈값. 메시지 원문 확인 필요 | Form_Load, `biz:CommonData.CommonDataList` |
| TC-SCP0018-040 | 이벤트 | 날짜 헤더 SP 결과 0건 기간 | cboBucketType 변경 | DAILY | 날짜 컬럼 0개, 고정 컬럼만 표시. AS-IS 동작 확인 필요 | CboBucketType_SelectedIndexChanged, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |

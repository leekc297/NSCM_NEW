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

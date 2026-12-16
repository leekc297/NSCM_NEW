# SCP0016 Waterfall Shipment Plan FG 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0016 |
| 화면명 | Waterfall Shipment Plan FG |
| 클래스 | SCP0016_WaterfallShipmentPlanFG |
| 폼 Text 원문 | `",."` |
| 메뉴 위치 | 확인 필요 |
| 화면 유형 | 조회 전용, 시트 1개, 탭 없음 |
| 시트 | Waterfall Shipment Plan |

## 2. 화면 레이아웃

- props.csv 에 SplitContainer(Orientation, SplitterDistance) 0건. 분할 없이 Dock Top, Dock Fill 상하 2단임
- 비율: 조회조건 95 / 그리드 554, 합계 649 기준

```
SCP0016 (Form, Text ",.")
├─ usrConditionPanel1   Dock=Top   1129x95   14.6%   UsrPanelType=HidePanel
│   └─ usrLayoutControl2   Dock=Fill   1129x95   Text "usrLayoutControl2"
│       └─ layoutControlGroup2   1129x100
│           행A 높이 25
│             lblCombo  206  "Operation Group*"  [cboBizType 99x20]
│             lblCombo1 191  "Division*"         [cboDivision 136x20]
│             emptySpaceItem1 712
│           행B 높이 26
│             lblBucket          206  "Bucket"     [cboBucketType 161x20]
│             layoutControlItem3 191  "Version*"   [clbVersion 135x21]
│             layoutControlItem6 260  "Period*"    [dCalendar 210x22]
│             lciSum             452               [chkSum "Sum" 448x20]
│           행C 높이 29
│             lblProject         148  "Project"    [txtProject 100x21]
│             layoutControlItem2  43               [btnProject 39x25]
│             lblItemId          163  "Model"      [txtItem_Id 122x21]
│             layoutControlItem4  43               [btnItem_Id 39x25]
│             layoutControlItem1  43               [btnMeasure 39x25]
│             layoutControlItem5  43               [btnColumn 39x25]
│             layoutControlItem7 250  "Electrode"  [clbElecType 189x21]
│             emptySpaceItem2     10
│             emptySpaceItem3    366
└─ spdMain   Dock=Fill   1129x554   85.4%
    └─ spdMain_Sheet1 (Designer) / 코드 AddSheet 시트 "Waterfall Shipment Plan"

parent 없음: usrButton1 75x23
```

- 행 묶음 근거: 같은 높이 LayoutControlItem 폭 합계 1109로 3행 일치함
- 행 순서, 행 안 좌우 순서는 Location 미추출. 화면 캡처 대조 확인 필요
- layoutControlGroup2 높이 100, usrConditionPanel1 높이 95. 차이 5 확인 필요
- 버튼 영역: 조회 버튼은 공통 툴바 FindButton 사용함. 화면 내 버튼은 btnProject, btnItem_Id, btnMeasure, btnColumn 4개
- 팝업 영역: btnProject, btnItem_Id 결과를 txtProject, txtItem_Id 에 넣음. 팝업 화면ID 확인 필요

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(Text 원문) | Size | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | 1129x95 | HidePanel | 해당없음 | 없음 | 조회조건 패널 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 1129x95 | 해당없음 | 해당없음 | 없음 | 조회조건 레이아웃 |
| cboBizType | UsrCombo | "Operation Group*" | 99x20 | 확인 필요 | Y | 없음 | 공용 콤보 |
| cboDivision | UsrCombo | "Division*" | 136x20 | 확인 필요 | Y | CboDivision_SelectedIndexChanged | 공용 콤보 |
| clbVersion | UsrCheckedList | "Version*" | 135x21 | 확인 필요 | Y | ClbVersion_SelectedIndexChanged | Wijmo MultiSelect |
| dCalendar | UsrDateRangePicker3 | "Period*" | 210x22 | 확인 필요 | Y | dCalendar_ValueChanged | 기간 From~To |
| cboBucketType | UsrCombo | "Bucket" | 161x20 | 확인 필요. 값 DAILY, WEEKLY, WEEKLY_ISO, MONTHLY | N | cboBucketType_SelectedIndexChanged | 공용 콤보 |
| clbElecType | UsrCheckedList | "Electrode" | 189x21 | Enabled 전환 있음 | N | 없음 | Wijmo MultiSelect |
| txtProject | UsrMultiLineEditor | "Project" | 100x21 | 확인 필요 | N | 없음 | 여러 줄 입력 |
| btnProject | UsrButton | 미추출 | 39x25 | 해당없음 | 해당없음 | BtnProject_Click | 팝업 버튼 |
| txtItem_Id | UsrMultiLineEditor | "Model" | 122x21 | 확인 필요 | N | 없음 | 여러 줄 입력 |
| btnItem_Id | UsrButton | 미추출 | 39x25 | 해당없음 | 해당없음 | BtnItem_Id_Click | 팝업 버튼 |
| chkSum | UsrCheckBox | "Sum" | 448x20 | 확인 필요 | N | chkSum_CheckedChanged | 체크박스 |
| btnMeasure | UsrButton | 미추출 | 39x25 | 해당없음 | 해당없음 | btnMeasure_Click | Measure 버튼 |
| btnColumn | UsrButton | 미추출 | 39x25 | 해당없음 | 해당없음 | BtnColumn_Click | 컬럼 설정 버튼 |
| usrButton1 | UsrButton | 미추출 | 75x23 | 해당없음 | 해당없음 | 없음 | parent 없음. 배치 확인 필요 |
| spdMain | FpSpread | 없음 | 1129x554 | 해당없음 | 해당없음 | SpdMain_CellDoubleClick, SpdMain_TopChange | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | 해당없음 | 해당없음 | 해당없음 | 없음 | FlexGrid 시트. 코드 시트명 Waterfall Shipment Plan |

- 필수 여부는 라벨 끝 `*` 기준임. 검증 코드 미추출

## 4. 그리드 명세

### 4-1. Waterfall Shipment Plan 고정 컬럼

- 출처 SCM_MST_SHEET_COLUMNS 28행, SetSheetHeaderColumn(spreadInfo, 3), 헤더 3줄
- 타입: CELL_CONTROL_OBJECT_TYPE_CODE 값 미추출
- 편집: 저장 엔드포인트 없음. 편집 속성 값 미추출
- division별 표시는 14개 division 같은 값임

| 순번 | 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---:|---|---|---|---|---|---|
| 1 | biz_type | biz_type | 미추출 | META | 숨김 | 미추출 |
| 2 | biz_type_name | Operation Group | 미추출 | META | 필수 | 미추출 |
| 3 | bod_id | bod_id | 미추출 | META | 숨김 | 미추출 |
| 4 | boh | BOH (To Site) | 미추출 | META | 필수 | 미추출 |
| 5 | DEPT_NAME_KO | Team | 미추출 | META | 기본 | 미추출 |
| 6 | DIVISION_ID | Division | 미추출 | META | 필수 | 미추출 |
| 7 | ELECTRODE_TYPE | Electrode Type | 미추출 | META | 기본 | 미추출 |
| 8 | from_site | from_site | 미추출 | META | 숨김 | 미추출 |
| 9 | from_site_name | From Site | 미추출 | META | 필수 | 미추출 |
| 10 | incoterms | Incoterms | 미추출 | META | 필수 | 미추출 |
| 11 | item_id | Model | 미추출 | META | 필수 | 미추출 |
| 12 | ITEM_TYPE | Item Type | 미추출 | META | 기본 | 미추출 |
| 13 | KEY_IDX | KEY_IDX | 미추출 | META | 숨김 | 미추출 |
| 14 | lt_day | L/T(Day) | 미추출 | META | 필수 | 미추출 |
| 15 | measure | measure | 미추출 | META | 숨김 | 미추출 |
| 16 | measure_label | Measure | 미추출 | META | 필수 | 미추출 |
| 17 | measure_order_no | MEASURE_ORDER_NO | 미추출 | META | 숨김 | 미추출 |
| 18 | nick_name | Nick Name | 미추출 | META | 필수 | 미추출 |
| 19 | ORIGIN_FROM_DIVISION_ID | Origin From Div | 미추출 | META | 기본 | 미추출 |
| 20 | ORIGIN_TO_DIVISION_ID | Origin To Div | 미추출 | META | 기본 | 미추출 |
| 21 | project_code | Project Code | 미추출 | META | 필수 | 미추출 |
| 22 | PROJECT_NAME | Project | 미추출 | META | 기본 | 미추출 |
| 23 | PROJECT_OWNER | Project Owner | 미추출 | META | 기본 | 미추출 |
| 24 | to_site | to_site | 미추출 | META | 숨김 | 미추출 |
| 25 | to_site_name | To Site | 미추출 | META | 필수 | 미추출 |
| 26 | to_yyyymmdd | to_yyyymmdd | 미추출 | META | 숨김 | 미추출 |
| 27 | transport_mode | Trans Mode | 미추출 | META | 필수 | 미추출 |
| 28 | version_no | Version | 미추출 | META | 필수 | 미추출 |

- 표시 20개(필수 13, 기본 7), 숨김 8개

### 4-2. Waterfall Shipment Plan 날짜 컬럼

| Bucket | 생성 메서드 | 컬럼 타입 | 너비 | 헤더 0줄 | 헤더 1줄 | 헤더 2줄 | 출처 | 편집 |
|---|---|---|---:|---|---|---|---|---|
| WEEKLY_ISO | InitSpreadDateColumnISO | AddNumColumn | 100 | MMDD_LABEL_NAME | COLUMN_LABEL_NAME | "SUM" | 코드 DB 루프 | 미추출 |
| DAILY, WEEKLY, MONTHLY | InitSpreadDateColumnNotISO | AddNumColumn | 70 | LARGE_CLASS_LABEL_NAME 병합 | SMALL_CLASS_LABEL_NAME 병합 | "SUM" | 코드 DB 루프 | 미추출 |
| DAILY, WEEKLY, MONTHLY 중 COLUMN_NAME 에 "B_" 있음 | InitSpreadDateColumnNotISO | AddTextColumn | 0, 숨김 | 위와 같음 | 위와 같음 | 위와 같음 | 코드 DB 루프 | 미추출 |

- 컬럼 목록 출처: `SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO`, `SCP0009_GET_SHEET_CALENDAR_3SPAN` 결과
- 비 ISO 날짜 컬럼 글자색: DAY_CODE SAT 파랑, SUN 빨강
- Bucket별 표시 전환: 업무분석서 §4 R09 표
- 컬럼 헤더 스타일: HorizontalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced, VerticalAlignment General (Designer.cs 861~864줄)

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 열기 | Form_Load | InitControls, CreateSpread > InitSpread_2 > GetSpdTitle | `biz:CommonData.CommonDataList` [code=LookupCommon] 2회, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO` 또는 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 콤보 2개 값, spdMain 시트 Waterfall Shipment Plan 생성 |
| 조회 버튼 | FindButton | FindData_Main | `SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL`, `SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL`, 날짜 헤더 SP | spdMain 데이터 바인딩. 1건 이상이면 SetSpreadColumn |
| cboDivision 변경 | CboDivision_SelectedIndexChanged | 확인 필요 | 없음 | 확인 필요 |
| clbVersion 변경 | ClbVersion_SelectedIndexChanged | 확인 필요 | 없음 | 확인 필요 |
| cboBucketType 변경 | cboBucketType_SelectedIndexChanged | InitSpread_2 > GetSpdTitle, siMain != null 이면 SetSpreadColumn | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 날짜 컬럼 재생성, 표시 전환 |
| dCalendar 변경 | dCalendar_ValueChanged | cboBucketType_SelectedIndexChanged 호출 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 날짜 컬럼 재생성 |
| chkSum 변경 | chkSum_CheckedChanged | siMain != null 이면 SetSpreadColumn | 없음 | Monthly 컬럼 표시 전환 |
| btnProject 클릭 | BtnProject_Click | 팝업 결과 받음 | 없음 | txtProject.Text = sProjectCode |
| btnItem_Id 클릭 | BtnItem_Id_Click | 팝업 결과 받음 | 없음 | txtItem_Id.Text = sItemId |
| btnMeasure 클릭 | btnMeasure_Click | InitSpread_2 > GetSpdTitle | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 시트 재생성 |
| btnColumn 클릭 | BtnColumn_Click | InitSpread_2 > GetSpdTitle | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 시트 재생성 |
| spdMain 더블클릭 | SpdMain_CellDoubleClick | 확인 필요 | 없음 | 확인 필요 |
| spdMain 스크롤 | SpdMain_TopChange | 확인 필요 | 없음 | 확인 필요 |

## 6. 검증·메시지

| 항목 | 내용 |
|---|---|
| 필수 조회조건 | cboBizType, cboDivision, clbVersion, dCalendar 라벨에 `*` 있음 |
| 필수 검증 코드 | 미추출. 확인 필요 |
| 메시지 원문 | 미추출. 확인 필요 |
| 결과 0건 | SetSpreadColumn 호출 안 함(901줄 조건) |

## 7. 권한

| 항목 | 사실 |
|---|---|
| TB_FX_GroupMenuAuth | 13행. C/R/U/D 값 미추출 |
| TB_FX_ProgramInfo | 1행 |
| 코드 사용 | R만 사용함. C, U, D 엔드포인트 없음 |

## 8. To-Be 전환 메모

| 번호 | AS-IS | To-Be |
|---:|---|---|
| 1 | FpSpread 헤더 3줄, ColumnHeaderSpan 병합 | FlexGrid columnHeaders 3행, allowMerging 으로 구현함 |
| 2 | SetSpreadColumn 컬럼 Visible 전환 | FE 컬럼 visible 상태 전환으로 구현함. 재조회 없음 |
| 3 | COLUMN_NAME.IndexOf("B_") > 0 | 0번 위치 "B_" 는 조건에 걸리지 않음. To-Be 에서 같은 판정 유지함 |
| 4 | DAY_CODE SAT 파랑, SUN 빨강 | FlexGrid formatItem 으로 글자색 지정함 |
| 5 | MSSQL 임시 테이블 #TMP_SCP0016_DATA1, #TMP_SCP0016_BOD_N_V, #TBLDYNAMICPIVOT_SCP0016, #T_M, #T_W, #T_D, #T_WHOLE | Oracle GTT 또는 WITH 절로 바꿈 |
| 6 | 동적 피벗 SQL 2개 SP | Oracle 동적 SQL로 바꿈. 일 단위 장기간 조회는 칸 수 1000 한도(ORA-01792) 점검 대상임 |
| 7 | FN_GET_IN_STR, FN_GET_DIVISION_DIV, FN_SCM_SPLIT | Oracle 대응 함수 존재 여부 확인 필요 |
| 8 | 날짜 헤더 SP 2개, 메인 조회 SP 2개 | 조회 API 묶음 여부 확인 필요 |
| 9 | UsrConditionPanel HidePanel | 접이식 조회조건 패널로 구현함 |
| 10 | TB_FX_SearchCondition 63행 | 저장 조회조건 복원 대상임 |

## 9. 미확정

| 번호 | 내용 |
|---:|---|
| 1 | 조회조건 행 순서와 좌우 순서 |
| 2 | usrButton1 배치 여부 |
| 3 | btnProject, btnItem_Id, btnMeasure, btnColumn 팝업 화면ID |
| 4 | CboDivision_SelectedIndexChanged, ClbVersion_SelectedIndexChanged, SpdMain_CellDoubleClick, SpdMain_TopChange 처리 내용 |
| 5 | GetSpdTitle 1123줄 ISO, 비 ISO SP 선택 조건 |
| 6 | 콤보 초기값, InitControls 207, 210줄 대상 콤보 |
| 7 | 고정 컬럼 셀 타입, 편집 속성 |
| 8 | DAILY Bucket isWeekly 컬럼 최종 Visible |
| 9 | 버튼 Text 원문 |

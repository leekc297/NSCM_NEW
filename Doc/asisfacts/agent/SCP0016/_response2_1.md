=== FILE: business_analysis.md ===
# SCP0016 Waterfall Shipment Plan FG 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0016 |
| 클래스 | SCP0016_WaterfallShipmentPlanFG |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.csproj |
| 폼 Text 원문 | `",."` (Designer.cs:906) |
| 업무 목적 | 원문 문구 없음. 확인 필요 |
| 메뉴 위치 | TB_FX_MenuItemInfo 1행 있음. 경로 확인 필요 |
| 범위 | 조회 전용임. 저장, 삭제, 엑셀 업로드 엔드포인트 없음 |
| 소스 | SCP0016_WaterfallShipmentPlanFG.cs 1359줄, Designer.cs 975줄, AssemblyInfo.cs 34줄 |
| 활성 엔드포인트 | 5개, 호출 지점 6곳 |
| 주석 처리 호출 | 4건(267, 825, 1156, 1157줄). 현행 기능에서 제외함 |

## 2. 사용자 시나리오

| 순번 | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 열기 | Form_Load > InitControls 가 `biz:CommonData.CommonDataList` [code=LookupCommon] 호출(207줄, 210줄). Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle 가 날짜 헤더 SP 호출(1123줄) | 콤보 2개 값 채움. 대상 컨트롤 확인 필요. Waterfall Shipment Plan 시트의 고정 컬럼, 날짜 컬럼 생성함 |
| 2 | Division 변경 | CboDivision_SelectedIndexChanged 실행. 엔드포인트 호출 없음 | 처리 내용 확인 필요 |
| 3 | Version 체크 변경 | ClbVersion_SelectedIndexChanged 실행. 엔드포인트 호출 없음 | 처리 내용 확인 필요 |
| 4 | Period 변경 | dCalendar_ValueChanged > cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle | 날짜 컬럼 다시 생성함 |
| 5 | Bucket 변경 | cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle. siMain 이 null 이 아니면 SetSpreadColumn(1202줄) | 날짜 컬럼 다시 생성, Bucket별 컬럼 표시 전환함 |
| 6 | Sum 체크 변경 | chkSum_CheckedChanged. siMain 이 null 이 아니면 SetSpreadColumn(1213줄) | Monthly 컬럼 표시 전환함 |
| 7 | Project 버튼 클릭 | BtnProject_Click | txtProject.Text = sProjectCode (1323줄). 팝업 화면ID 확인 필요 |
| 8 | Model 버튼 클릭 | BtnItem_Id_Click | txtItem_Id.Text = sItemId (1303줄). 팝업 화면ID 확인 필요 |
| 9 | Measure 버튼 클릭 | btnMeasure_Click > InitSpread_2 > GetSpdTitle | 시트 다시 생성함. 팝업 여부 확인 필요 |
| 10 | Column 버튼 클릭 | BtnColumn_Click > InitSpread_2 > GetSpdTitle | 시트 다시 생성함. 팝업 여부 확인 필요 |
| 11 | 조회 | FindButton > FindData_Main 이 739줄 `SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL`, 782줄 `SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL` 호출. FindData_Main > InitSpread_2 > GetSpdTitle 로 날짜 헤더 SP 호출 | 결과 행 1건 이상이면 SetSpreadColumn 호출(901줄) |
| 12 | 그리드 셀 더블클릭 | SpdMain_CellDoubleClick. 엔드포인트 호출 없음 | 처리 내용 확인 필요 |
| 13 | 그리드 스크롤 | SpdMain_TopChange. 엔드포인트 호출 없음 | 처리 내용 확인 필요 |

## 3. 업무 흐름도

```
[화면 열기] Form_Load
  1. InitControls
     - biz:CommonData.CommonDataList [code=LookupCommon] (207줄)
     - biz:CommonData.CommonDataList [code=LookupCommon] (210줄)
  2. CreateSpread
     - AddSheet: Waterfall Shipment Plan, 인자 3, 1, 35 (294줄)
     - InitSpread_2
         GetSpdTitle (1123줄)
           SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO 또는 SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN
           선택 조건 확인 필요
         SetSheetHeaderColumn (308줄, 헤더 3줄, 메타 28행)
         InitSpreadDateColumn (310줄)
           cboBucketType = "WEEKLY_ISO" : InitSpreadDateColumnISO (554줄)
           그 외                         : InitSpreadDateColumnNotISO (558줄)

[조건 변경]
  dCalendar 변경 → cboBucketType_SelectedIndexChanged → InitSpread_2 → SetSpreadColumn(siMain != null)
  cboBucketType 변경 → InitSpread_2 → SetSpreadColumn(siMain != null)
  chkSum 변경 → SetSpreadColumn(siMain != null)
  btnMeasure, btnColumn 클릭 → InitSpread_2

[조회] FindButton → FindData_Main
  1. GetCheckedListValue 로 CODE 값 읽음 (671, 674, 679, 680줄)
  2. SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL (739줄)
  3. SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL (782줄)
  4. InitSpread_2 → GetSpdTitle (1123줄). 호출 줄 확인 필요
  5. dsBinding.Tables[0].Rows.Count > 0 이면 SetSpreadColumn (901줄)
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 |
|---|---|---|
| R01 | 라벨 끝 `*` 4개: Operation Group*, Division*, Version*, Period*. 필수 검증 코드, 메시지 원문 미추출 | props.csv 711, 723, 804, 842줄 |
| R02 | 체크 리스트 값은 GetCheckedListValue 로 CODE 컬럼을 읽음. 대상 컨트롤과 SP 인자 연결 확인 필요 | FindData_Main 671, 674, 679, 680줄, SetChangedControl 232줄, SetOperationGroupByDivision 927줄, GetDayRange 1148줄 |
| R03 | 날짜 헤더 SP 2개가 GetSpdTitle 1123줄 한 곳에서 추출됨. ISO, 비 ISO 선택 조건 확인 필요 | endpoints.csv GetSpdTitle:1123 |
| R04 | 날짜 컬럼 생성 분기: cboBucketType 값 "WEEKLY_ISO" 이면 InitSpreadDateColumnISO, 그 외 InitSpreadDateColumnNotISO | InitSpreadDateColumn 554, 558줄 |
| R05 | ISO 날짜 컬럼: AddNumColumn, 너비 100. 헤더 0줄 MMDD_LABEL_NAME, 1줄 COLUMN_LABEL_NAME, 2줄 "SUM" | InitSpreadDateColumnISO 420, 426~428줄 |
| R06 | 비 ISO 날짜 컬럼: COLUMN_NAME.IndexOf("B_") > 0 이면 AddTextColumn 너비 0 숨김. 그 외 AddNumColumn 너비 70 | InitSpreadDateColumnNotISO 493, 501줄 |
| R07 | 비 ISO 헤더: 0줄 LARGE_CLASS_LABEL_NAME 병합, 1줄 SMALL_CLASS_LABEL_NAME 병합, 2줄 "SUM" | InitSpreadDateColumnNotISO 515~547줄 |
| R08 | 비 ISO 날짜 컬럼 글자색: DAY_CODE "SAT" 파랑, "SUN" 빨강 | InitSpreadDateColumnNotISO 507줄 |
| R09 | Bucket별 컬럼 표시 전환은 SetSpreadColumn 이 처리함. 아래 표 기준 | SetSpreadColumn 1235~1277줄 |
| R10 | SetSpreadColumn 호출 조건: 조회 결과 Rows.Count > 0, Bucket 변경과 Sum 변경 때 siMain != null | 901, 1202, 1213줄 |
| R11 | clbElecType Enabled 를 false(245줄), true(249줄)로 바꿈. 전환 조건 확인 필요 | SetChangedControl |
| R12 | 고정 컬럼은 SCM_MST_SHEET_COLUMNS 28행에서 만듦. 표시 20개, 숨김 8개 | InitSpread_2 308줄, grid_effective.csv |

Bucket별 표시 전환 (SetSpreadColumn)

| Bucket | 조건 | Visible 값 | 줄 |
|---|---|---|---:|
| DAILY | isDaily 또는 isWeekly | true | 1235 |
| DAILY | isMonthly 또는 isWeekly | chkSum.Checked | 1240 |
| WEEKLY | isDaily | false | 1249 |
| WEEKLY | isDaily 아니고 isWeekly | true | 1253 |
| WEEKLY | isMonthly | chkSum.Checked | 1258 |
| WEEKLY_ISO | 조건 없음 | isWeeklyISO | 1265 |
| MONTHLY | isDaily 또는 isWeekly | false | 1273 |
| MONTHLY | 그 외 | true | 1277 |

- DAILY 에서 isWeekly 컬럼이 1235줄, 1240줄 조건에 같이 걸림. 최종 Visible 값 확인 필요

## 5. 데이터 흐름 표

| 엔드포인트 | SP | 호출 위치 | 읽기 객체 | 쓰기 객체 |
|---|---|---|---|---|
| `biz:CommonData.CommonDataList` [code=LookupCommon] | UP_FX_GetCommonDataList | InitControls 207, 210줄 | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 |
| `SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL` | `SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL` | FindData_Main 739줄 | SCM_MST_TITLESET_USER, SCP_MST_BOD_N_V, SCM_SYS_CALENDAR_M, SCM_MST_DIVISION, 함수 FN_GET_IN_STR, FN_GET_DIVISION_DIV, FN_SCM_SPLIT | 임시 테이블 #TMP_SCP0016_DATA1, #TMP_SCP0016_BOD_N_V, #TBLDYNAMICPIVOT_SCP0016. 동적 SQL 있음 |
| `SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL` | `SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL` | FindData_Main 782줄 | SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCM_MST_DIVISION, 함수 FN_GET_IN_STR, FN_GET_DIVISION_DIV, FN_SCM_SPLIT | 임시 테이블 #TBLDYNAMICPIVOT_SCP0016. 동적 SQL 있음 |
| `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO` | `SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO` | GetSpdTitle 1123줄 | SCM_SYS_CALENDAR_M | 임시 테이블 #T_M, #T_W, #T_D, #T_WHOLE |
| `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | `SCP0009_GET_SHEET_CALENDAR_3SPAN` | GetSpdTitle 1123줄 | SCM_SYS_CALENDAR_M | 없음 |

- 영구 테이블 쓰기 없음
- GetSpdTitle 결과에서 COLUMN_NAME, SORT_ORDER_NO, COLUMN_LABEL_NAME, DAY_CODE, LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME, MMDD_LABEL_NAME 사용함
- 엔드포인트 이름은 화면설계서 §5, 단위테스트 근거 열과 같음

## 6. division·권한별 변형

| 항목 | 사실 |
|---|---|
| Grid 표시 컬럼 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 14개 division 20개로 같음 |
| SCM_MST_SHEET_MEASURE | 시트 Shipment Plan FG, 14개 division 8행으로 같음 |
| 코드 분기 | division 비교 분기 없음 |
| SP 내부 | FN_GET_DIVISION_DIV, SCM_MST_DIVISION 참조함. SP 안 division 분기 내용 확인 필요 |
| 그룹 권한 | TB_FX_GroupMenuAuth 13행. C/R/U/D 값 미추출 |
| 코드 사용 권한 | 조회만 사용함 |
| 저장 조회조건 | TB_FX_SearchCondition 13행 아닌 63행 있음 |
| 사용자 타이틀 | SCM_MST_TITLESET_USER 20행. 메인 조회 SP 2개가 읽음 |
| 즐겨찾기 | TB_FX_Favorite 6행 |

## 7. 외부 인터페이스

- Fact Pack 에 외부 인터페이스 사실 없음

## 8. 미확정·확인 필요

| 번호 | 대상 | 내용 |
|---:|---|---|
| 1 | GetSpdTitle 1123줄 | `SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO`, `SCP0009_GET_SHEET_CALENDAR_3SPAN` 선택 조건 |
| 2 | InitControls 207, 210줄 | LookupCommon 결과를 받는 콤보 2개 |
| 3 | CboDivision_SelectedIndexChanged, ClbVersion_SelectedIndexChanged | 처리 내용 |
| 4 | SpdMain_CellDoubleClick, SpdMain_TopChange | 처리 내용 |
| 5 | btnProject, btnItem_Id, btnMeasure, btnColumn | 여는 팝업 화면ID |
| 6 | SetChangedControl 245, 249줄 | clbElecType 활성 전환 조건 |
| 7 | SetSpreadColumn DAILY | isWeekly 컬럼 최종 Visible 값 |
| 8 | 필수 검증 | 조회 전 필수값 검증 코드, 메시지 원문 |
| 9 | SCM_MST_SHEET_MEASURE | 시트 Shipment Plan FG 8행과 btnMeasure 연결 여부 |
| 10 | AddSheet 인자 | 3, 1, 35 중 1, 35 의미 |
| 11 | SP 결과 컬럼 | SP 실행 결과와 메타 28행 대조. grid 단계 미실행 |
| 12 | 업무 목적 | 현업 정의 문구 |
| 13 | TB_FX_GroupMenuAuth | 13행 C/R/U/D 값 |

=== FILE: screen_design.md ===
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

=== FILE: unit_test.md ===
# SCP0016 Waterfall Shipment Plan FG 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0016-001 | 초기화 | 메뉴 권한 있음 | 화면 열기 | 없음 | LookupCommon 2회 호출, 대상 콤보 2개 값 채움 | Form_Load, InitControls 207/210, `biz:CommonData.CommonDataList` |
| TC-SCP0016-002 | 초기화 | 메뉴 권한 있음 | 화면 열기, spdMain 시트명과 헤더 확인 | 없음 | 시트 Waterfall Shipment Plan 1개 생성, 헤더 3줄, 고정 표시 컬럼 20개 | Form_Load, CreateSpread 294, SetSheetHeaderColumn 308, Waterfall Shipment Plan |
| TC-SCP0016-003 | 초기화 | cboBucketType 초기값 WEEKLY_ISO 아님 | 화면 열기, spdMain 날짜 컬럼 확인 | 없음 | 날짜 헤더 SP 결과 행 수만큼 날짜 컬럼 생성함. 호출 SP 확인 필요 | Form_Load, GetSpdTitle 1123, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, `SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0016-004 | 초기화 | 공통코드 결과 0건 | 화면 열기 | LookupCommon 결과 0건 | 대상 콤보 빈 목록, 화면 오류 없음 | Form_Load, `biz:CommonData.CommonDataList` |
| TC-SCP0016-005 | 조회 | 화면 열림 | cboDivision 비움, 조회 실행 | cboDivision 빈값 | 조회 차단 여부, 메시지 원문 AS-IS 대조 확인 필요 | FindButton, FindData_Main, 라벨 "Division*" |
| TC-SCP0016-006 | 조회 | 화면 열림 | cboBizType, cboDivision, clbVersion, dCalendar 입력, 조회 실행 | Division 81, Version 1건, Period 1개월 | 메인 조회 SP 호출, spdMain 데이터 표시 | FindButton, FindData_Main 739, `SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL`, `SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL` |
| TC-SCP0016-007 | 조회 | TC-006 조건 | 조회 실행, 피벗 헤더 호출 확인 | TC-006 과 같음 | 피벗 헤더 SP 호출, 날짜 컬럼 헤더 표시 | FindData_Main 782, `SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL`, `SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL` |
| TC-SCP0016-008 | 조회 | 데이터 없는 조건 | 조회 실행 | 데이터 없는 Version | spdMain 0행, SetSpreadColumn 호출 안 함 | FindData_Main 901, `SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL` |
| TC-SCP0016-009 | 조회 | 메인 조회 SP 오류 발생 환경 | 조회 실행 | SP 오류 응답 | 오류 메시지 표시, spdMain 이전 데이터 처리 방식 AS-IS 대조 확인 필요 | FindData_Main, `SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL` |
| TC-SCP0016-010 | 조회 | 조회 1건 이상 | 조회 실행, 날짜 헤더 재생성 확인 | TC-006 과 같음 | InitSpread_2 재실행, 날짜 컬럼 재생성 | FindData_Main > InitSpread_2 > GetSpdTitle, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0016-011 | 이벤트 | 화면 열림 | cboDivision 값 변경 | 81 → EE | 엔드포인트 호출 없음. 화면 처리 내용 AS-IS 대조 확인 필요 | CboDivision_SelectedIndexChanged |
| TC-SCP0016-012 | 이벤트 | 화면 열림 | clbVersion 체크 변경 | Version 1건 → 2건 | 엔드포인트 호출 없음. 화면 처리 내용 AS-IS 대조 확인 필요 | ClbVersion_SelectedIndexChanged |
| TC-SCP0016-013 | 이벤트 | 화면 열림 | cboBucketType 에서 WEEKLY_ISO 선택 | WEEKLY_ISO | ISO 날짜 컬럼 생성, 너비 100, 헤더 0줄 MMDD_LABEL_NAME, 1줄 COLUMN_LABEL_NAME, 2줄 "SUM" | cboBucketType_SelectedIndexChanged, InitSpreadDateColumn 554, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO`, `SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO` |
| TC-SCP0016-014 | 이벤트 | 조회 1건 이상 | cboBucketType 에서 DAILY 선택 | DAILY, chkSum 해제 | Daily 컬럼 표시, Monthly 컬럼 숨김. Weekly 컬럼 표시값 확인 필요 | cboBucketType_SelectedIndexChanged 1202, SetSpreadColumn 1235/1240, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0016-015 | 이벤트 | 조회 1건 이상 | cboBucketType 에서 WEEKLY 선택 | WEEKLY, chkSum 해제 | Daily 컬럼 숨김, Weekly 컬럼 표시, Monthly 컬럼 숨김 | cboBucketType_SelectedIndexChanged, SetSpreadColumn 1249/1253/1258 |
| TC-SCP0016-016 | 이벤트 | 조회 1건 이상 | cboBucketType 에서 MONTHLY 선택 | MONTHLY | Daily, Weekly 컬럼 숨김, Monthly 컬럼 표시 | cboBucketType_SelectedIndexChanged, SetSpreadColumn 1273/1277 |
| TC-SCP0016-017 | 이벤트 | 화면 열림 | dCalendar 기간 변경 | 1개월 → 2개월 | 날짜 컬럼 재생성, 컬럼 수 기간에 맞게 바뀜 | dCalendar_ValueChanged, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0016-018 | 이벤트 | 조회 1건 이상, Bucket WEEKLY | chkSum 체크 후 해제 | chkSum 체크 → 해제 | 체크 때 Monthly 컬럼 표시, 해제 때 숨김 | chkSum_CheckedChanged 1213, SetSpreadColumn 1258 |
| TC-SCP0016-019 | 이벤트 | 화면 열림 | btnProject 클릭, 팝업에서 Project 선택 | Project 1건 | txtProject 에 선택 코드 입력됨 | BtnProject_Click 1323 |
| TC-SCP0016-020 | 이벤트 | 화면 열림 | btnItem_Id 클릭, 팝업에서 Model 선택 | Model 1건 | txtItem_Id 에 선택 값 입력됨 | BtnItem_Id_Click 1303 |
| TC-SCP0016-021 | 이벤트 | 화면 열림 | btnMeasure 클릭 | 없음 | 시트 재생성, 날짜 헤더 SP 호출. 팝업 여부 확인 필요 | btnMeasure_Click, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO` |
| TC-SCP0016-022 | 이벤트 | 화면 열림 | btnColumn 클릭 | 없음 | 시트 재생성, 날짜 헤더 SP 호출. 팝업 여부 확인 필요 | BtnColumn_Click, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0016-023 | 이벤트 | 조회 1건 이상 | spdMain 데이터 셀 더블클릭 | 1행 셀 | 엔드포인트 호출 없음. 화면 처리 내용 AS-IS 대조 확인 필요 | SpdMain_CellDoubleClick |
| TC-SCP0016-024 | 이벤트 | 조회 결과 화면 높이 초과 | spdMain 세로 스크롤 | 아래로 1페이지 | 엔드포인트 호출 없음. 화면 처리 내용 AS-IS 대조 확인 필요 | SpdMain_TopChange |
| TC-SCP0016-025 | 그리드 | 화면 열림 | spdMain 고정 컬럼 헤더 확인 | Division 81 | 표시 20개 헤더가 화면설계서 §4-1 과 일치, 숨김 8개 비표시 | Waterfall Shipment Plan, SetSheetHeaderColumn 308 |
| TC-SCP0016-026 | 그리드 | Bucket DAILY | 날짜 헤더 SP 결과에 "B_" 가 1번 이후 위치에 있는 COLUMN_NAME 포함 | 해당 컬럼 1건 | 해당 컬럼 AddTextColumn, 너비 0, 숨김 | Waterfall Shipment Plan, InitSpreadDateColumnNotISO 493, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0016-027 | 그리드 | Bucket DAILY, 기간에 토, 일 포함 | 날짜 컬럼 글자색 확인 | DAY_CODE SAT, SUN | SAT 파랑, SUN 빨강 | Waterfall Shipment Plan, InitSpreadDateColumnNotISO 507 |
| TC-SCP0016-028 | 그리드 | 날짜 헤더 SP 결과 0행 | Bucket 변경 | 기간 범위 밖 | 날짜 컬럼 0개, 고정 컬럼만 표시 | cboBucketType_SelectedIndexChanged, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, Waterfall Shipment Plan |
| TC-SCP0016-029 | division | 14개 division 권한 계정 | cboDivision 을 division별로 바꿔 화면 열기 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 14개 division 표시 컬럼 20개로 같음 | Waterfall Shipment Plan, grid_effective.csv |
| TC-SCP0016-030 | 이벤트 | 화면 열림 | clbElecType 활성 상태 확인 | 전환 조건 값 | Enabled false, true 전환 조건 AS-IS 대조 확인 필요 | SetChangedControl 245/249 |
| TC-SCP0016-031 | 권한 | 조회 권한만 있는 그룹 | 화면 열기, 조회 실행 | TC-006 과 같음 | 조회 가능함. 저장, 삭제 버튼 사용처 없음 | TB_FX_GroupMenuAuth 13행, FindButton, `SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL` |

- 주석 처리 호출 4건(267, 825, 1156, 1157줄)은 테스트 대상에서 제외함

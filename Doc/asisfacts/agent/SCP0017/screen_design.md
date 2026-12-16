# SCP0017 Waterfall Production Plan 화면설계서

작성일 2026-12-15. 근거 Fact Pack controls.csv 50행, props.csv 123행(본문 잘린 구간 있음), events.csv 14행, grid_effective.csv 43행, grid_code.csv 56행.

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0017 |
| 화면명 | Waterfall Production Plan |
| AS-IS 클래스 | SCP0017_WaterfallProductionPlan |
| AS-IS 파일 | SCP0017_WaterfallProductionPlan.cs 2560줄, SCP0017_WaterfallProductionPlan.Designer.cs 1346줄 |
| 메뉴 위치 | 확인 필요(TB_FX_MenuItemInfo 1행) |
| 처리 유형 | 조회 전용 |
| Grid | spdMain(FpSpread) 1개, 코드 생성 시트 MODEL 1개 |

## 2. 화면 레이아웃

SplitContainer 는 controls.csv 50건 중 0건임. 상하, 좌우 분할 컨테이너 없음. Dock 배치로 상단 조회조건과 본문 Grid 를 나눔.

```
SCP0017 (Form, 폼 크기 확인 필요)
├─ usrConditionPanel1   UsrConditionPanel, Dock Top, 1584x81, HidePanel
│   └─ usrLayoutControl2   UsrLayoutControl, Dock Fill, 1584x81
│       └─ layoutControlGroup2   1584x88
│           ├─ 조회조건 항목 13개, 항목 높이 29, 2행(emptySpaceItem 높이 58)
│           └─ emptySpaceItem11   1548x10
├─ spdMain   FpSpread, 부모 this, Dock 확인 필요
│   └─ spdMain_Sheet1 (Designer 시트), 코드 AddSheet MODEL
└─ usrButton1   UsrButton, 부모 없음, 75x23, 사용처 확인 필요
```

| 영역 | 높이 | 비율 |
|---|---|---|
| 조회조건 usrConditionPanel1 | 81px 고정 | 폼 높이 미확인으로 % 확인 필요 |
| Grid spdMain | 나머지 | 폼 높이 미확인으로 % 확인 필요 |

조회조건 항목 너비(LayoutControlItem Size). 행 배치는 Location 값이 Fact Pack 에 없어 확인 필요.

```
+-------------------------------------------------------------------------------------------+
| [Division* 248] [Operation Group* 260] [Plant Site 245] [Version* 248] [Nick Name 182]     |
| [Period* 260] [Bucket 245] [Electrode 208] [Line  208] [Model 182] [Material 302]          |
| [btnItemId 43] [btnMeasure 43] [btnColumn ?] [clbUOM ?] [chkGap ?] [chkALL ?] [chkSum ?]   |
+-------------------------------------------------------------------------------------------+
| spdMain  MODEL 시트                                                                        |
| 헤더 3행 | 고정 컬럼(META) | 날짜 컬럼(GetSpdTitle 결과 행마다 AddNumColumn)               |
+-------------------------------------------------------------------------------------------+
```

팝업 영역: Fact Pack 에 팝업 폼 호출 없음. btnItemId, btnMeasure, btnColumn 의 팝업 여부 확인 필요.

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(props.csv Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | HidePanel | 해당없음 | 없음 | 조회조건 패널 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 없음 | 해당없음 | 없음 | 조회조건 레이아웃 |
| cboDivision | UsrCombo | "Division*" | 확인 필요 | Y | cboDivision_SelectedIndexChanged | Wijmo ComboBox |
| cboOperationGroup | UsrCombo | "Operation Group*" | 확인 필요 | Y | cboOperationGroup_SelectedIndexChanged | Wijmo ComboBox |
| clbPlantSite | UsrCheckedList | "Plant Site" | 확인 필요 | N | clbPlantSite_SelectedIndexChanged | Wijmo MultiSelect |
| clbVersion | UsrCheckedList | "Version*" | 확인 필요 | Y | cboVersion_SelectedIndexChanged | Wijmo MultiSelect |
| txtNickName | TextBox | "Nick Name" | 확인 필요 | N | 없음 | input text |
| dCalendar | UsrDateRangePicker3 | "Period*" | 확인 필요 | Y | 없음 | Wijmo InputDate 2개(From, To) |
| cboBucketType | UsrCombo | "Bucket" | 확인 필요 | N | cboBucketType_SelectedIndexChanged | Wijmo ComboBox(DAILY, WEEKLY, WEEKLY_ISO, MONTHLY) |
| cboElectrode | UsrCheckedList | "Electrode" | 확인 필요 | N | 없음 | Wijmo MultiSelect |
| clbLine | UsrCheckedList2 | "Line " | 확인 필요 | N | 없음 | Wijmo MultiSelect |
| txtModelId | UsrMultiLineEditor | "Model" | 확인 필요 | N | 없음 | 여러 줄 입력 |
| txtItemId | UsrMultiLineEditor | "Material" | 확인 필요 | N | 없음 | 여러 줄 입력 |
| btnItemId | UsrButton | 확인 필요(layoutControlItem2 Text 미추출) | 없음 | 해당없음 | btnItemId_Click | 버튼 |
| btnMeasure | UsrButton | "layoutControlItem10"(layoutControlItem14 Text) | 없음 | 해당없음 | btnMeasure_Click | 버튼 |
| btnColumn | UsrButton | 확인 필요 | 없음 | 해당없음 | btnColumn_Click | 버튼 |
| clbUOM | UsrCheckedList | 확인 필요(lciUOM) | 확인 필요 | 확인 필요 | clbUOM_SelectedIndexChanged | Wijmo MultiSelect |
| chkGap | UsrCheckBox | "Gap" | Checked true, Visible false | N | 없음 | 체크박스(노출 여부 확인 필요) |
| chkALL | UsrCheckBox | "ALL" | Visible false | N | chkAll_CheckedChanged | 체크박스(노출 여부 확인 필요) |
| chkSum | UsrCheckBox | "Sum" | Checked true, Visible false | N | chkSum_CheckedChanged | 체크박스(노출 여부 확인 필요) |
| usrButton1 | UsrButton | 없음 | 없음 | 해당없음 | 없음 | 사용처 확인 필요 |
| spdMain | FpSpread | 없음 | MODEL 시트 | 해당없음 | SpdMain_CellDoubleClick, SpdMain_TopChange | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | Designer 시트 | 해당없음 | 없음 | FlexGrid 1개로 통합 |

## 4. 그리드 명세

### 4-1. MODEL 시트

헤더 3행(SetSheetHeaderColumn 인자 3). 코드 시트 생성 CreateSpread:541. 컬럼 순서는 SCM_MST_SHEET_COLUMNS SORT_ORDER_NO 확인 필요. 셀 타입은 CELL_CONTROL_OBJECT_TYPE_CODE 값 확인 필요. 저장 호출 0건이고 편집 플래그는 미확인.

| 컬럼 | 헤더 | 타입 | 출처 | EE 외 8개 division | EE 계열 6개 division | 편집 |
|---|---|---|---|---|---|---|
| DIVISION_ID | Div | 확인 필요 | META | 표시 | 표시 | 확인 필요 |
| ORIGIN_DIVISION_ID | Origin Div | 확인 필요 | META, 코드 표시 변경 | 숨김(InitSpread:632) | 표시(InitSpread:637) | 확인 필요 |
| ELECTRODE_TYPE | Electrode Type | 확인 필요 | META, 코드 표시 변경 | 숨김(InitSpread:633) | 표시(InitSpread:638) | 확인 필요 |
| VERSION_NO | Version | 확인 필요 | META | 표시 | 표시 | 확인 필요 |
| OPERATION_GROUP_NAME | Operation Group | 확인 필요 | META | 표시 | 표시 | 확인 필요 |
| SCM_SITE_DESCRIPTION | Plant Site | 확인 필요 | META | 표시 | 표시 | 확인 필요 |
| LINE_ID | Line | 확인 필요 | META | 표시 | 표시 | 확인 필요 |
| MODEL_ID | Model | 확인 필요 | META | 표시 | 표시 | 확인 필요 |
| ITEM_ID | Material | 확인 필요 | META | 표시 | 표시 | 확인 필요 |
| NICK_NAME | Nick Name | 확인 필요 | META | 표시 | 표시 | 확인 필요 |
| UOM | Unit | 확인 필요 | META | 표시 | 표시 | 확인 필요 |
| MEASURE_NAME | Measure | 확인 필요 | META 필수 | 표시 | 표시 | 확인 필요 |
| CELL_NICKNAME | Cell Nickname | 확인 필요 | META 선택 | 선택 | 선택 | 확인 필요 |
| PRODUCT_LEVEL1 | Product Level1 | 확인 필요 | META 선택 | 선택 | 선택 | 확인 필요 |
| PRODUCT_LEVEL2 | Product Level2 | 확인 필요 | META 선택 | 선택 | 선택 | 확인 필요 |
| PRODUCT_LEVEL3 | Product Level3 | 확인 필요 | META 선택 | 선택 | 선택 | 확인 필요 |
| BOH | BOH | 확인 필요 | META | 숨김 | 숨김 | 확인 필요 |
| DIVISION_NAME | Div | 확인 필요 | META | 숨김 | 숨김 | 확인 필요 |
| FROM_YYYYMMDD | FROM_YYYYMMDD | 확인 필요 | META | 숨김 | 숨김 | 확인 필요 |
| KEY_IDX | KEY_IDX | 확인 필요 | META | 숨김 | 숨김 | 확인 필요 |
| MEASURE | Measure | 확인 필요 | META | 숨김 | 숨김 | 확인 필요 |
| OPERATION_GROUP | Operation Group | 확인 필요 | META | 숨김 | 숨김 | 확인 필요 |
| OPERATION_ID | OPERATION_ID | 확인 필요 | META | 숨김 | 숨김 | 확인 필요 |
| SCM_SITE_ID | Plant Site Id | 확인 필요 | META | 숨김 | 숨김 | 확인 필요 |
| TO_YYYYMMDD | TO_YYYYMMDD | 확인 필요 | META | 숨김 | 숨김 | 확인 필요 |

표시 컬럼 수 EE 외 10, EE 계열 12.

날짜 컬럼(DB 루프, 출처 GetSpdTitle 결과).

| Bucket | 메서드:줄 | 헤더 0행 | 헤더 1행 | 헤더 2행 | 타입 | 폭 | 편집 |
|---|---|---|---|---|---|---:|---|
| WEEKLY_ISO | InitSpreadDateColumnISO:747~755 | MMDD_LABEL_NAME | COLUMN_LABEL_NAME | "SUM" | 숫자(AddNumColumn) | 100 | 확인 필요 |
| DAILY, WEEKLY, MONTHLY | InitSpreadDateColumnNotISO:823~864 | LARGE_CLASS_LABEL_NAME 병합 | SMALL_CLASS_LABEL_NAME 병합 | "SUM" | 숫자(AddNumColumn) | 70 | 확인 필요 |

NotISO 날짜 컬럼 글자색 SAT 파랑, SUN 빨강.

### 4-2. LINE 시트

메타 SCM_MST_SHEET_COLUMNS 에만 정의됨. 코드 AddSheet 0건으로 화면에 시트 생성 안 됨. 14개 division 표시 12컬럼 같음.

| 컬럼 | 헤더 | 출처 | 전 division |
|---|---|---|---|
| DIVISION_ID | Div | META | 표시 |
| ORIGIN_DIVISION_ID | Origin Div | META | 표시 |
| ELECTRODE_TYPE | Electrode Type | META | 표시 |
| OPERATION_GROUP_NAME | Operation Group | META | 표시 |
| OPERATION_ID | Operation | META | 표시 |
| SCM_SITE_DESCRIPTION | Plant Site | META | 표시 |
| LINE_ID | Line | META | 표시 |
| MODEL_ID | Model | META | 표시 |
| ITEM_ID | Material | META | 표시 |
| NICK_NAME | Nick Name | META | 표시 |
| UOM | Unit | META | 표시 |
| MEASURE_NAME | Measure | META | 표시 |
| DIVISION_NAME, LINE_NAME, MEASURE, OPERATION_GROUP, SCM_SITE_ID, VERSION_NO | 원문 라벨 | META | 숨김 6건 |

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 열기 | Form_Load | CreateSpread > InitSpread_2 > GetSpdTitle | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MODEL 시트 헤더, 날짜 컬럼 생성 |
| 조회 버튼(FindButton) | FindData_Model | SetQueryInfoGetModel | SCP.SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL | MODEL 시트 바인딩. 행 > 0 이면 SetSpreadColumn |
| btnMeasure 클릭 | btnMeasure_Click | InitSpread > GetSpdTitle | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MODEL 헤더 재구성 |
| btnColumn 클릭 | btnColumn_Click | InitSpread > GetSpdTitle | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MODEL 헤더 재구성 |
| btnItemId 클릭 | btnItemId_Click | 확인 필요 | 추출 0건 | 확인 필요 |
| cboDivision 변경 | cboDivision_SelectedIndexChanged | InitSpread > GetSpdTitle | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MODEL 재구성, EE 여부로 2컬럼 표시 변경 |
| cboOperationGroup 변경 | cboOperationGroup_SelectedIndexChanged | InitSpread > GetSpdTitle | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MODEL 재구성 |
| clbPlantSite 변경 | clbPlantSite_SelectedIndexChanged | 확인 필요 | 추출 0건 | 확인 필요 |
| clbVersion 변경 | cboVersion_SelectedIndexChanged | 확인 필요 | 추출 0건 | 확인 필요 |
| cboBucketType 변경 | cboBucketType_SelectedIndexChanged | InitSpread_2 > GetSpdTitle, SetSheetHeaderColumn2(1036), SetSpreadColumn(1039, 1048) | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | 날짜, 합계 컬럼 표시 변경 |
| chkSum 변경 | chkSum_CheckedChanged | SetSpreadColumn(1091~1101) | 없음 | 합계 컬럼 표시 변경 |
| clbUOM 변경 | clbUOM_SelectedIndexChanged | 확인 필요 | 추출 0건 | 확인 필요 |
| chkALL 변경 | chkAll_CheckedChanged | InitSpread_2 > GetSpdTitle | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MODEL 헤더 재구성 |
| spdMain 더블클릭 | SpdMain_CellDoubleClick | 확인 필요 | 추출 0건 | 확인 필요 |
| spdMain 스크롤 | SpdMain_TopChange | 확인 필요 | 추출 0건 | 확인 필요 |
| 진입점 미연결 | FindData_Line | 1498줄 | SCP.SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL | siLine SetSpreadColumn(1535). spdLine 컨트롤 없음 |
| 진입점 미연결 | GetDivision | 2441줄 | SCM.SCM0001_GET_DIVISION | 확인 필요 |
| 진입점 미연결 | SetChangedPeriod | 2456, 2460줄 | biz:CommonData.CommonDataList [code=PERIOD_{p:value}], [code=PERIOD2_{p:value}] | FROM_VALUE, TO_VALUE 읽음 |
| 진입점 미연결 | 필드 dtElectrodeType | 301줄 | biz:CommonData.CommonDataList [code=LookupCommon] | 확인 필요 |

## 6. 검증·메시지

| 항목 | 내용 |
|---|---|
| 필수 조회조건 | cboDivision, cboOperationGroup, clbVersion, dCalendar(라벨 '*' 기준) |
| 검증 메시지 원문 | 추출 0건. 확인 필요 |
| 빈 결과 처리 | AfterFindDataModel:1349 행 > 0 조건. 0건 안내 메시지 확인 필요 |

## 7. 권한

| 메타 테이블 | 행 수 |
|---|---:|
| TB_FX_GroupMenuAuth | 13 |
| TB_FX_MenuItemInfo | 1 |
| TB_FX_ProgramInfo | 1 |
| TB_FX_Favorite | 12 |
| TB_FX_SearchCondition | 274 |

C/R/U/D 플래그 값 확인 필요. 화면 사용 권한은 R 만 확인됨(저장 호출 0건).

## 8. To-Be 전환 메모

| 번호 | AS-IS | To-Be |
|---:|---|---|
| 1 | FpSpread 헤더 3행, ColumnHeaderSpan 병합 | FlexGrid columnHeaders 3행, allowMerging ColumnHeaders |
| 2 | 날짜 컬럼 DB 루프(AddNumColumn) | GetSpdTitle 결과로 FE 동적 컬럼 생성 |
| 3 | 토요일 파랑, 일요일 빨강 ForeColor | FlexGrid formatItem 에서 DAY_CODE 기준 class 지정 |
| 4 | SetSpreadColumn Bucket, chkSum 기준 Visible | FE 컬럼 visible 처리. chkSum Visible false, Checked true 노출 여부 결정 필요 |
| 5 | SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL 임시표 #TBLDYNAMICPIVOT_SCP0017_* 18종 | Oracle GTT 또는 WITH 절 전환 |
| 6 | STRING_SPLIT 사용 | Oracle 변환 필요(MSSQL 키워드 잔존 금지) |
| 7 | 동적 SQL 피벗 날짜 컬럼 | Oracle SELECT 컬럼 1000개 한도 점검 필요. 기간, Bucket 조합 최대 컬럼 수 확인 필요 |
| 8 | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO 임시표 #T_M, #T_W, #T_D, #T_WHOLE | Oracle GTT 또는 WITH 절 전환 |
| 9 | division EE 판정 Substring(0, 2) | FE 또는 메타 DIVISION_ID 규칙으로 이관 |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | GetSpdTitle ISO, 비ISO SP 선택 조건 |
| 2 | btnItemId, btnMeasure, btnColumn 라벨과 업무 목적 |
| 3 | clbUOM 라벨(lciUOM Text)과 필수 여부 |
| 4 | 조회조건 행 배치(Location) |
| 5 | spdMain Dock 값, 폼 크기 |
| 6 | LINE 시트, FindData_Line 전환 여부 |
| 7 | SetColumnModelVisible(2314, 2317) 대상 컬럼 |
| 8 | 셀 타입, 편집 플래그(SCM_MST_SHEET_COLUMNS) |

=== FILE: business_analysis.md ===
# SCP0017 Waterfall Production Plan 업무분석서

작성일 2026-12-15. 근거는 AsisFacts 정적 추출 Fact Pack(endpoints.csv 8행, flow.csv 20행, events.csv 14행, controls.csv 50행, grid_effective.csv 43행, grid_code.csv 56행)임. Fact Pack 에 없는 내용은 '확인 필요'로 적음.

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0017 |
| 클래스 | SCP0017_WaterfallProductionPlan |
| 도메인 | SCP Analysis |
| 대상 데이터 | 생산계획 SCP_ANL_PRODUCTION_PLAN_C, 생산실적 뷰 SCM_DNM_PRODUCT_RESULT_V |
| 조회 단위 | Division, Operation Group, Plant Site, Version, Period, Bucket(DAILY, WEEKLY, WEEKLY_ISO, MONTHLY) |
| 처리 유형 | 조회 전용. 활성 엔드포인트 8건 중 저장 호출 0건 |
| Waterfall 업무 정의 원문 | 확인 필요 |

범위에 드는 활성 엔드포인트 6종.

| 엔드포인트 | 진입 상태 |
|---|---|
| SCP.SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL | FindButton 연결 |
| SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | Form_Load 외 이벤트 7건 연결 |
| SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | Form_Load 외 이벤트 7건 연결 |
| SCP.SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL | 진입점 미연결(FindData_Line:1498) |
| SCM.SCM0001_GET_DIVISION | 진입점 미연결(GetDivision:2441) |
| biz:CommonData.CommonDataList | 진입점 미연결 3건(LookupCommon:301, PERIOD_:2456, PERIOD2_:2460) |

## 2. 사용자 시나리오

| 번호 | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 열기 | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle. SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO 또는 SCP0009_GET_SHEET_CALENDAR_3SPAN 호출 | spdMain 에 MODEL 시트 생성. 헤더 3행, 고정 컬럼 뒤 날짜 컬럼 붙음 |
| 2 | Division 변경 | cboDivision_SelectedIndexChanged > InitSpread > GetSpdTitle | MODEL 컬럼 재구성. division 앞 2자리 EE 이면 ORIGIN_DIVISION_ID, ELECTRODE_TYPE 표시 |
| 3 | Operation Group 변경 | cboOperationGroup_SelectedIndexChanged > InitSpread > GetSpdTitle | MODEL 컬럼 재구성 |
| 4 | Bucket 변경 | cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle, SetSpreadColumn | 날짜 컬럼과 합계 컬럼 표시 변경 |
| 5 | 조회 | FindButton > FindData_Model > SetQueryInfoGetModel. SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL 호출 | MODEL 시트에 결과 표시. 행이 1건 이상이면 AfterFindDataModel:1349 가 SetSpreadColumn 호출 |
| 6 | Sum 체크 변경 | chkSum_CheckedChanged > SetSpreadColumn | 합계 컬럼 표시, 숨김 전환 |
| 7 | 버튼 btnMeasure, btnColumn 클릭 | InitSpread > GetSpdTitle | 날짜 헤더 재구성. 버튼 업무 목적 확인 필요 |
| 8 | 버튼 btnItemId 클릭, Plant Site, Version, UOM 변경, Grid 더블클릭, 스크롤 | 엔드포인트 호출 추출 0건 | 동작 확인 필요 |

## 3. 업무 흐름도

```
[화면 열기] Form_Load
  → CreateSpread (AddSheet MODEL, 헤더 3행)
  → InitSpread_2 → GetSpdTitle → SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | SCP0009_GET_SHEET_CALENDAR_3SPAN
  → SetSheetHeaderColumn2 (SCM_MST_SHEET_COLUMNS 메타)
  → InitSpreadDateColumn (Bucket = WEEKLY_ISO → ISO 분기 / 그 외 → NotISO 분기)
  → SetSpreadColumn (Bucket, chkSum 기준 표시)
[조회조건 입력] Division*, Operation Group*, Version*, Period* 외
[조회] FindButton → FindData_Model → SetQueryInfoGetModel
  → SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL
  → MODEL 시트 바인딩 → AfterFindDataModel (행 > 0 이면 SetSpreadColumn)
[표시 조정] chkSum, cboBucketType, chkALL 변경 → SetSpreadColumn 또는 헤더 재구성
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 |
|---:|---|---|
| R01 | 필수 조회조건은 라벨 끝 '*' 4건임. Division*, Operation Group*, Version*, Period* | props.csv 890, 904, 928, 956줄 |
| R02 | 필수값 누락 시 검증 메시지 문구, 검사 위치 | 확인 필요 |
| R03 | MODEL 시트에서 division 앞 2자리가 EE 가 아니면 ORIGIN_DIVISION_ID, ELECTRODE_TYPE 숨김. EE 이면 표시 | InitSpread:632, 633, 637, 638 |
| R04 | Bucket 이 WEEKLY_ISO 이면 InitSpreadDateColumnISO, 그 외는 InitSpreadDateColumnNotISO 로 날짜 컬럼 생성 | InitSpreadDateColumn:708, 712 |
| R05 | ISO 날짜 컬럼은 폭 100, 헤더 0행 MMDD_LABEL_NAME, 1행 COLUMN_LABEL_NAME, 2행 "SUM" | InitSpreadDateColumnISO:747~755 |
| R06 | NotISO 날짜 컬럼은 폭 70, 헤더 0행 LARGE_CLASS_LABEL_NAME 병합, 1행 SMALL_CLASS_LABEL_NAME 병합, 2행 "SUM" | InitSpreadDateColumnNotISO:823~864 |
| R07 | NotISO 날짜 컬럼 DAY_CODE SAT 글자색 파랑, SUN 빨강 | InitSpreadDateColumnNotISO:827 |
| R08 | COLUMN_NAME 안 "B_" 위치가 0보다 큰 행은 AddNumColumn 분기에서 빠짐. 그 행 처리 내용 확인 필요 | InitSpreadDateColumnNotISO:823 조건 |
| R09 | Bucket DAILY: isDaily 또는 isWeekly 컬럼 표시, isMonthly 또는 isWeekly 컬럼은 chkSum.Checked 값으로 표시. isWeekly 조건 겹침의 적용 순서 확인 필요 | SetSpreadColumn:1175, 1180 |
| R10 | Bucket WEEKLY: isDaily 숨김, isWeekly 표시, isMonthly 는 chkSum.Checked 값 | SetSpreadColumn:1189, 1193, 1198 |
| R11 | Bucket WEEKLY_ISO: isWeeklyISO 컬럼만 표시 | SetSpreadColumn:1205 |
| R12 | Bucket MONTHLY: isMonthly 컬럼만 표시 | SetSpreadColumn:1211 |
| R13 | Bucket 변경 시 chkALL 체크 상태이고 현재 또는 이전 Bucket 이 WEEKLY_ISO 이면 SetSheetHeaderColumn2, InitSpreadDateColumn 재호출. chkALL 미체크면 SetSpreadColumn 만 호출 | cboBucketType_SelectedIndexChanged:1036~1048 |
| R14 | _operation_group 값 A 이면 컬럼 표시, P 이면 숨김. 대상 컬럼, 호출 위치 확인 필요 | SetColumnModelVisible:2314, 2317 |
| R15 | 조회 결과 행이 1건 이상일 때만 AfterFindDataModel 이 SetSpreadColumn 호출 | AfterFindDataModel:1349 |
| R16 | GetSpdTitle(2518)이 ISO SP, 비ISO SP 중 어느 쪽을 부르는지 정하는 조건 | 확인 필요 |
| R17 | Designer 초기값 chkGap Checked true, chkSum Checked true. chkGap, chkALL, chkSum Visible false | props.csv 590, 623, 701, 706, 739줄 |
| R18 | SetChangedPeriod 가 공통코드 결과 첫 행 FROM_VALUE, TO_VALUE 를 기간값으로 읽음. 적용 대상 컨트롤 확인 필요 | meta_reads.csv 2467, 2468줄 |

## 5. 데이터 흐름

| 엔드포인트 | SP | 읽기 테이블 | 쓰기 대상 |
|---|---|---|---|
| SCP.SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL | SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_TITLESET_USER, SCM_MST_SHEET_COLUMNS, SCM_MST_SHEET_MEASURE, SCM_MST_ITEM_SN, SCP_MST_FINAL_ITEM, SCM_SYS_CALENDAR_M, SCP_ANL_PRODUCTION_PLAN_C, SCM_MST_DIVISION, SCM_DNM_PRODUCT_RESULT_V, SCM_MST_SITE, SCP_MST_ITEM_CELL_CF. 함수 FN_GET_DIVISION_DIV, FN_GET_DIVISION_NAME, FN_GET_ITEM_PROD_OP, FN_GET_ITEM_LIKE_CONDITION, STRING_SPLIT | 임시표 #TBLDYNAMICPIVOT_SCP0017_* 18종, UPDATE:A(별칭 대상 확인 필요), 동적 SQL |
| SCP.SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL | SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL | SCM_MST_TITLESET_USER, SCM_MST_SHEET_MEASURE, SCP_ANL_PRODUCTION_PLAN_C, SCM_SYS_CALENDAR_M | 임시표 #TBLDYNAMICPIVOT_SCP0017_02, 동적 SQL |
| SCM.SCM0001_GET_DIVISION | SCM0001_GET_DIVISION | SCM_MST_DIVISION | 없음 |
| SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | SCM_SYS_CALENDAR_M | 임시표 #T_M, #T_W, #T_D, #T_WHOLE |
| SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M | 없음 |
| biz:CommonData.CommonDataList [code=LookupCommon] | UP_FX_GetCommonDataList(코드분기) | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 |
| biz:CommonData.CommonDataList [code=PERIOD_{p:value}] | 확인 필요 | 확인 필요 | 없음 |
| biz:CommonData.CommonDataList [code=PERIOD2_{p:value}] | 확인 필요 | 확인 필요 | 없음 |

실 테이블 쓰기는 0건임. 화면설계서 §5 액션 명세, 단위테스트 근거 열이 같은 엔드포인트 이름을 씀.

## 6. division·권한별 변형

| 구분 | division | MODEL 표시 컬럼 수 | LINE 메타 표시 컬럼 수 |
|---|---|---:|---:|
| EE 외 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | 10 | 12 |
| EE 계열 | EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 12 | 12 |

MODEL 차이 2컬럼은 ORIGIN_DIVISION_ID, ELECTRODE_TYPE 임. MEASURE 행은 SCM_MST_SHEET_MEASURE 기준 MODEL 4건, LINE 3건이고 14개 division 같음. MEASURE 행 이름은 확인 필요.

권한 메타 행 수: TB_FX_GroupMenuAuth 13, TB_FX_MenuItemInfo 1, TB_FX_ProgramInfo 1, TB_FX_Favorite 12, TB_FX_SearchCondition 274. 그룹별 C/R/U/D 값은 확인 필요. 저장 호출이 없어 C, U, D 권한 사용처 추출 0건임.

## 7. 외부 인터페이스

Fact Pack 에 외부 시스템 연계 호출 없음.

## 8. 미확정·확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | GetSpdTitle(2518) ISO, 비ISO SP 선택 조건 | 같은 줄 2건 추출 |
| 2 | FindData_Line(1498), SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL 호출 경로와 TO-BE 전환 여부 | 진입점 미연결. spdLine 컨트롤 controls.csv 에 없음 |
| 3 | GetDivision(2441) 호출 경로. Division 콤보 목록 출처 | 진입점 미연결 |
| 4 | SetChangedPeriod(2456, 2460) 공통코드 PERIOD_, PERIOD2_ 값과 SP | DB 보강 없음 |
| 5 | dtElectrodeType(301) LookupCommon 코드값 | 진입점 미연결 |
| 6 | InitUOM(461~466) CODE, NAME 데이터 출처 | meta_reads.csv 에 receiver r1, r2 만 있음 |
| 7 | 필수값 검증 메시지 문구 | 추출 0건 |
| 8 | Waterfall 업무 정의, GAP 계산식(#TBLDYNAMICPIVOT_SCP0017_GAP) | SP 본문 미포함 |
| 9 | 주석 처리 호출 4건(1225, 2495, 2532, 2537줄) 현행 기능에서 제외함 | commented_calls.csv |

=== FILE: screen_design.md ===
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

=== FILE: unit_test.md ===
# SCP0017 Waterfall Production Plan 단위테스트

작성일 2026-12-15. 컨트롤명은 화면설계서 §3, 엔드포인트는 업무분석서 §5, 화면설계서 §5 와 같은 이름을 씀. 기대결과 중 Fact Pack 에 없는 값은 '확인 필요'로 적음.

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0017-001 | 초기화 | 화면 권한 있는 사용자 로그인 | 메뉴에서 SCP0017 열기 | 없음 | spdMain 에 MODEL 시트 1개 생성됨. 헤더 3행, 고정 컬럼 뒤 날짜 컬럼 붙음 | Form_Load, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN, SCP0009_GET_SHEET_CALENDAR_3SPAN, MODEL |
| TC-SCP0017-002 | 초기화 | TC-001 상태 | 화면 열기 직후 chkGap, chkALL, chkSum 상태 확인 | 없음 | chkGap Checked true, chkSum Checked true, 세 체크박스 Visible false | Form_Load |
| TC-SCP0017-003 | 조회 | cboDivision 81, cboOperationGroup 1건, clbVersion 1건, dCalendar 기간 입력 | 조회 버튼 클릭 | 기간 값 확인 필요 | MODEL 시트에 결과 행 표시됨. 행 1건 이상이면 SetSpreadColumn 호출됨 | FindButton, SCP.SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL, SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL, MODEL |
| TC-SCP0017-004 | 조회 | TC-003 조건에서 데이터 없는 기간 선택 | 조회 버튼 클릭 | 결과 0건 기간 | MODEL 시트 0행. AfterFindDataModel SetSpreadColumn 호출 안 함. 안내 메시지 확인 필요 | SCP.SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL, MODEL |
| TC-SCP0017-005 | 조회 | SP 오류 유발 조건(DB 연결 끊김 등) | 조회 버튼 클릭 | 오류 응답 | 오류 메시지 표시, 화면 유지. 메시지 문구 확인 필요 | SCP.SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL |
| TC-SCP0017-006 | 조회 | cboDivision 미선택 | 조회 버튼 클릭 | Division* 빈값 | 조회 중단, 필수값 메시지 표시. 문구 확인 필요 | SCP.SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL |
| TC-SCP0017-007 | 조회 | clbVersion 미선택, dCalendar 빈값 각각 | 조회 버튼 클릭 | Version*, Period* 빈값 | 조회 중단, 필수값 메시지 표시. 문구 확인 필요 | SCP.SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL |
| TC-SCP0017-008 | 조회 | TC-003 조건 | clbPlantSite, cboElectrode, clbLine 선택, txtModelId, txtItemId, txtNickName 입력 뒤 조회 | 값 확인 필요 | 입력 조건에 맞는 행만 표시됨 | SCP.SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL, MODEL |
| TC-SCP0017-009 | 이벤트 | TC-001 상태 | btnMeasure 클릭 | 없음 | InitSpread 실행, MODEL 헤더 재구성됨. 버튼 목적 확인 필요 | btnMeasure_Click, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| TC-SCP0017-010 | 이벤트 | TC-001 상태 | btnColumn 클릭 | 없음 | InitSpread 실행, MODEL 헤더 재구성됨. 버튼 목적 확인 필요 | btnColumn_Click, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| TC-SCP0017-011 | 이벤트 | TC-001 상태 | btnItemId 클릭 | 없음 | 동작 확인 필요(엔드포인트 추출 0건) | btnItemId_Click |
| TC-SCP0017-012 | 이벤트 | cboDivision 81 | cboDivision 을 EE 로 변경 | EE | MODEL 재구성됨. ORIGIN_DIVISION_ID, ELECTRODE_TYPE 표시됨 | cboDivision_SelectedIndexChanged, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN, MODEL |
| TC-SCP0017-013 | 이벤트 | TC-001 상태 | cboOperationGroup 값 변경 | 값 확인 필요 | InitSpread 실행, MODEL 헤더 재구성됨 | cboOperationGroup_SelectedIndexChanged, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| TC-SCP0017-014 | 이벤트 | TC-001 상태 | clbPlantSite 선택 변경 | 값 확인 필요 | 동작 확인 필요(엔드포인트 추출 0건) | clbPlantSite_SelectedIndexChanged |
| TC-SCP0017-015 | 이벤트 | TC-001 상태 | clbVersion 선택 변경 | 값 확인 필요 | 동작 확인 필요(엔드포인트 추출 0건) | cboVersion_SelectedIndexChanged |
| TC-SCP0017-016 | 이벤트 | chkSum 체크 | cboBucketType 을 DAILY 로 변경 | DAILY | 일 컬럼 표시, 주, 월 합계 컬럼 chkSum 값(true)으로 표시됨. NotISO 헤더 적용 | cboBucketType_SelectedIndexChanged, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| TC-SCP0017-017 | 이벤트 | chkSum 체크 | cboBucketType 을 WEEKLY 로 변경 | WEEKLY | 일 컬럼 숨김, 주 컬럼 표시, 월 합계 컬럼 chkSum 값으로 표시됨 | cboBucketType_SelectedIndexChanged, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| TC-SCP0017-018 | 이벤트 | TC-001 상태 | cboBucketType 을 WEEKLY_ISO 로 변경 | WEEKLY_ISO | ISO 날짜 컬럼 생성됨. 폭 100, 헤더 0행 MMDD_LABEL_NAME, 2행 "SUM". isWeeklyISO 컬럼만 표시 | cboBucketType_SelectedIndexChanged, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, MODEL |
| TC-SCP0017-019 | 이벤트 | TC-001 상태 | cboBucketType 을 MONTHLY 로 변경 | MONTHLY | isMonthly 컬럼만 표시됨 | cboBucketType_SelectedIndexChanged, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| TC-SCP0017-020 | 이벤트 | chkALL 체크, cboBucketType WEEKLY_ISO | cboBucketType 을 DAILY 로 변경 | WEEKLY_ISO → DAILY | SetSheetHeaderColumn2, InitSpreadDateColumn 재호출, NotISO 헤더로 바뀜 | cboBucketType_SelectedIndexChanged, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| TC-SCP0017-021 | 이벤트 | cboBucketType DAILY, 조회 완료 | chkSum 체크 해제 | false | 주, 월 합계 컬럼 숨김 | chkSum_CheckedChanged, MODEL |
| TC-SCP0017-022 | 이벤트 | TC-021 상태 | chkSum 다시 체크 | true | 주, 월 합계 컬럼 표시 | chkSum_CheckedChanged, MODEL |
| TC-SCP0017-023 | 이벤트 | TC-001 상태 | clbUOM 선택 변경 | 값 확인 필요 | 동작 확인 필요(엔드포인트 추출 0건) | clbUOM_SelectedIndexChanged |
| TC-SCP0017-024 | 이벤트 | TC-001 상태 | chkALL 체크 변경 | true | InitSpread_2 실행, SetSheetHeaderColumn2 에 chkAll 값 전달, MODEL 헤더 재구성 | chkAll_CheckedChanged, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO |
| TC-SCP0017-025 | 이벤트 | TC-003 조회 완료 | spdMain 데이터 셀 더블클릭 | 1행 | 동작 확인 필요(엔드포인트 추출 0건) | SpdMain_CellDoubleClick |
| TC-SCP0017-026 | 이벤트 | TC-003 조회 완료 | spdMain 세로 스크롤 | 없음 | 동작 확인 필요(엔드포인트 추출 0건) | SpdMain_TopChange |
| TC-SCP0017-027 | 그리드 | cboDivision 81, 조회 완료 | MODEL 표시 컬럼 확인 | 없음 | 10컬럼 표시: DIVISION_ID, VERSION_NO, OPERATION_GROUP_NAME, SCM_SITE_DESCRIPTION, LINE_ID, MODEL_ID, ITEM_ID, NICK_NAME, UOM, MEASURE_NAME | MODEL, SCP.SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL |
| TC-SCP0017-028 | 그리드 | TC-027 상태 | 숨김, 선택 컬럼 확인 | 없음 | 숨김 9건(BOH, DIVISION_NAME, FROM_YYYYMMDD, KEY_IDX, MEASURE, OPERATION_GROUP, OPERATION_ID, SCM_SITE_ID, TO_YYYYMMDD) 미표시. 선택 4건(CELL_NICKNAME, PRODUCT_LEVEL1~3) 기본 미표시 | MODEL |
| TC-SCP0017-029 | 그리드 | cboBucketType DAILY, 토, 일 포함 기간 | 날짜 컬럼 글자색 확인 | 없음 | SAT 컬럼 파랑, SUN 컬럼 빨강 | MODEL, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| TC-SCP0017-030 | 그리드 | TC-001 상태 | spdMain 시트 목록 확인 | 없음 | LINE 시트 없음. SCM_MST_SHEET_COLUMNS LINE 12컬럼은 화면 미사용 | LINE, MODEL |
| TC-SCP0017-031 | 조회 | DB 접속 도구 | SP 단독 실행 | 파라미터 확인 필요 | 결과셋 반환. 화면 진입점 미연결, TO-BE 전환 여부 확인 필요 | FindData_Line, SCP.SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL, SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL, LINE |
| TC-SCP0017-032 | 조회 | DB 접속 도구 | SP 단독 실행 | 파라미터 확인 필요 | SCM_MST_DIVISION 기준 division 목록 반환. 화면 진입점 미연결 | GetDivision, SCM.SCM0001_GET_DIVISION, SCM0001_GET_DIVISION |
| TC-SCP0017-033 | 조회 | 공통코드 PERIOD_ 값 확인 필요 | 공통코드 조회 실행 | code=PERIOD_{p:value}, PERIOD2_{p:value} | 첫 행 FROM_VALUE, TO_VALUE 반환. 화면 진입점 미연결 | SetChangedPeriod, biz:CommonData.CommonDataList |
| TC-SCP0017-034 | 조회 | LookupCommon 코드값 확인 필요 | 공통코드 조회 실행 | code=LookupCommon | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL 기준 목록 반환 | dtElectrodeType, biz:CommonData.CommonDataList |
| TC-SCP0017-035 | 권한 | TB_FX_GroupMenuAuth 13행 중 R 권한 그룹 사용자 | 화면 열기, 조회 | TC-003 입력값 | 화면 열림, 조회 가능. 그룹별 C/R/U/D 값 확인 필요 | Form_Load, SCP.SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL |
| TC-SCP0017-036 | 권한 | 권한 없는 그룹 사용자 | 메뉴 확인 | 없음 | 메뉴 미노출 또는 열기 차단. 프레임워크 동작 확인 필요 | Form_Load |
| TC-SCP0017-037 | division | 조회조건 TC-003 | cboDivision 선택 뒤 조회 | 40 | MODEL 표시 10컬럼, ORIGIN_DIVISION_ID, ELECTRODE_TYPE 숨김 | cboDivision_SelectedIndexChanged, MODEL |
| TC-SCP0017-038 | division | 조회조건 TC-003 | cboDivision 선택 뒤 조회 | 81 | MODEL 표시 10컬럼 | cboDivision_SelectedIndexChanged, MODEL |
| TC-SCP0017-039 | division | 조회조건 TC-003 | cboDivision 선택 뒤 조회 | 81_HD | MODEL 표시 10컬럼 | cboDivision_SelectedIndexChanged, MODEL |
| TC-SCP0017-040 | division | 조회조건 TC-003 | cboDivision 선택 뒤 조회 | 81_HG | MODEL 표시 10컬럼 | cboDivision_SelectedIndexChanged, MODEL |
| TC-SCP0017-041 | division | 조회조건 TC-003 | cboDivision 선택 뒤 조회 | 81_HM | MODEL 표시 10컬럼 | cboDivision_SelectedIndexChanged, MODEL |
| TC-SCP0017-042 | division | 조회조건 TC-003 | cboDivision 선택 뒤 조회 | 81_ST | MODEL 표시 10컬럼 | cboDivision_SelectedIndexChanged, MODEL |
| TC-SCP0017-043 | division | 조회조건 TC-003 | cboDivision 선택 뒤 조회 | 81_UC | MODEL 표시 10컬럼 | cboDivision_SelectedIndexChanged, MODEL |
| TC-SCP0017-044 | division | 조회조건 TC-003 | cboDivision 선택 뒤 조회 | 82 | MODEL 표시 10컬럼 | cboDivision_SelectedIndexChanged, MODEL |
| TC-SCP0017-045 | division | 조회조건 TC-003 | cboDivision 선택 뒤 조회 | EE | MODEL 표시 12컬럼, ORIGIN_DIVISION_ID, ELECTRODE_TYPE 표시 | cboDivision_SelectedIndexChanged, MODEL |
| TC-SCP0017-046 | division | 조회조건 TC-003 | cboDivision 선택 뒤 조회 | EE_HD | MODEL 표시 12컬럼 | cboDivision_SelectedIndexChanged, MODEL |
| TC-SCP0017-047 | division | 조회조건 TC-003 | cboDivision 선택 뒤 조회 | EE_HG | MODEL 표시 12컬럼 | cboDivision_SelectedIndexChanged, MODEL |
| TC-SCP0017-048 | division | 조회조건 TC-003 | cboDivision 선택 뒤 조회 | EE_HM | MODEL 표시 12컬럼 | cboDivision_SelectedIndexChanged, MODEL |
| TC-SCP0017-049 | division | 조회조건 TC-003 | cboDivision 선택 뒤 조회 | EE_ST | MODEL 표시 12컬럼 | cboDivision_SelectedIndexChanged, MODEL |
| TC-SCP0017-050 | division | 조회조건 TC-003 | cboDivision 선택 뒤 조회 | EE_UC | MODEL 표시 12컬럼 | cboDivision_SelectedIndexChanged, MODEL |
| TC-SCP0017-051 | 그리드 | cboOperationGroup A, P 각각 | 조회 뒤 컬럼 표시 비교 | A, P | A 표시, P 숨김. 대상 컬럼, 호출 시점 확인 필요 | cboOperationGroup_SelectedIndexChanged, MODEL |

---

Fact Pack 범위 안에서 문서 3개를 작성했습니다. `props.csv` 원본은 `tools/AsisFacts` 아래에서 찾지 못했습니다. 그래서 잘린 구간에 있는 btnColumn, btnItemId, clbUOM 라벨과 조회조건 행 배치는 '확인 필요'로 적었습니다. 기계 검사 7개 조건은 작성하면서 맞췄습니다. 검사기 실행 결과는 미확인입니다.

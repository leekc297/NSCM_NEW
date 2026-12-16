# SCP0018 Waterfall Shipment Plan SEMI AS-IS 분석

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0018 |
| 도메인 | SCP (Analysis 폴더) |
| 폼 제목 | "Waterfall Shipment Plan SEMI" (Designer.cs:763 `this.Text`) |
| 클래스 | SCP0018_WaterfallShipmentPlanSemi |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0018_WaterfallShipmentPlanSemi\SCP0018_WaterfallShipmentPlanSemi.csproj |
| 화면 성격 | 조회 전용임. 저장 계열 엔드포인트 없음 |

### 1-1. 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | Properties\AssemblyInfo.cs | 34 |
| current | SCP0018_WaterfallShipmentPlanSemi.cs | 1161 |
| current | SCP0018_WaterfallShipmentPlanSemi.Designer.cs | 825 |
| shared | 해당 행 없음 | - |
| legacy | Fact Pack 본문에 해당 행 없음 | - |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)

| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 |
|---|---|---:|---|---|
| button:FindButton | FindButton > FindData_Main | 680 | SCP.SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL | MATCH |
| button:FindButton | FindButton > FindData_Main > InitSpread_2 > GetSpdTitle | 999 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | MATCH |
| button:FindButton | FindButton > FindData_Main > InitSpread_2 > GetSpdTitle | 999 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH |
| event:this.btnMeasure.Click | btnMeasure_Click > InitSpread_2 > GetSpdTitle | 999 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | MATCH |
| event:this.btnMeasure.Click | btnMeasure_Click > InitSpread_2 > GetSpdTitle | 999 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH |
| event:this.cboBucketType.SelectedIndexChanged | CboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle | 999 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | MATCH |
| event:this.cboBucketType.SelectedIndexChanged | CboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle | 999 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH |
| event:this.Load | Form_Load > InitControls | 199 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |
| event:this.Load | Form_Load > InitControls > SetChangedControl | 585 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |
| event:this.Load | Form_Load > InitControls > SetChangedControl | 590 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |
| event:this.Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | 999 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | MATCH |
| event:this.Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | 999 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH |

GetSpdTitle:999 한 줄에서 SCP0009 SP 2개 중 1개를 고름. 고르는 조건은 Fact Pack에 없음. 날짜 컬럼 생성 메서드 InitSpreadDateColumn:477 은 `cboBucketType.ControlValues == "WEEKLY_ISO"` 로 ISO, NotISO 를 나눔. GetSpdTitle 도 같은 조건을 쓰는지 확인 필요.

## 3. 엔드포인트 전체 표

| 엔드포인트 | 상태 | 호출 수 | SP | 참조 객체 (EXEC 전이 포함) |
|---|---|---:|---|---|
| `biz:CommonData.CommonDataList` [code=LookupCommon] | BIZ_MATCH | 3 | UP_FX_GetCommonDataList (코드분기) | SELECT SCM_ADM_LOOKUP_MASTER, SELECT SCM_ADM_LOOKUP_MASTER_DETAIL |
| `SCP.SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL` | MATCH | 1 | SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL | SELECT SCM_MST_TITLESET_USER, REF FN_GET_IN_STR, CREATE #TBLDYNAMICPIVOT_SCP0018, 동적 SQL, SELECT SCM_SYS_CALENDAR_M, REF FN_SCM_SPLIT |
| `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO` | MATCH | 1 | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | SELECT SCM_SYS_CALENDAR_M, 임시 테이블 #T_M, #T_W, #T_D, #T_WHOLE (INSERT, SELECT, CREATE) |
| `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | MATCH | 1 | SCP0009_GET_SHEET_CALENDAR_3SPAN | SELECT SCM_SYS_CALENDAR_M |

### 3-1. 주석 처리된 호출 (활성 집계 제외)

| 줄 | 값 | 상태 |
|---:|---|---|
| 1024 | SCP.GET_DATE_RANGE_1MONTH | 주석 처리됨 |
| 1025 | SCP.SCM0001_GET_SCP_PERIOD | 주석 처리됨 |

두 줄은 GetDayRange(1033 부근) 앞에 있음. 현행 기능에 넣지 않음.

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 배선 위치 | 엔드포인트 연결 (flow.csv) |
|---|---|---|---|---|
| this.chkSum | CheckedChanged | `chkSum_CheckedChanged` | Designer.cs InitializeComponent:272 | 기록 없음 |
| this | Load | `Form_Load` | .cs .ctor:161 | CommonDataList 3건, SCP0009 SP 2개 |
| this.cboDivision | SelectedIndexChanged | `CboDivision_SelectedIndexChanged1` | InitEvent:487 | 기록 없음 |
| this.clbVersion | SelectedIndexChanged | `ClbVersion_SelectedIndexChanged` | InitEvent:488 | 기록 없음 |
| this.cboBucketType | SelectedIndexChanged | `CboBucketType_SelectedIndexChanged` | InitEvent:489 | SCP0009 SP 2개 |
| this.btnItem_Id | Click | `BtnItem_Id_Click` | InitEvent:492 | 기록 없음. 1150 줄에서 txtItemId.Text = sItemId |
| this.btnMeasure | Click | `btnMeasure_Click` | InitEvent:493 | SCP0009 SP 2개 |
| this.chkSum | CheckedChanged | `ChkSum_CheckedChanged` | InitEvent:494 | 기록 없음 |
| this.spdMain | CellDoubleClick | `SpdMain_CellDoubleClick` | InitEvent:496 | 기록 없음 |
| this.spdMain | TopChange | `SpdMain_TopChange` | InitEvent:497 | 기록 없음 |

chkSum.CheckedChanged 에 핸들러 2개가 걸림. Designer.cs:272 `chkSum_CheckedChanged` 와 InitEvent:494 `ChkSum_CheckedChanged` 로 이름의 대소문자가 다름. 체크 1번에 2개가 실행됨. 두 본문이 같은지 확인 필요.

## 5. Grid 구성 방식

구성 방식: `HYBRID: META(프레임워크) + DB루프(코드) + HARDCODED (+코드 표시/라벨 변경)`

| 구분 | 메서드:줄 | 내용 |
|---|---|---|
| 시트 생성 | CreateSpread:212 | AddSheet "Waterfall Shipment Plan", 헤더 3행, 높이 20 |
| META | InitSpread_2:226 | SetSheetHeaderColumn(spreadInfo, 3). SCM_MST_SHEET_COLUMNS 메타로 컬럼 생성 |
| HARDCODED | InitSpread:255~275 | AddTextColumn 20개, AddNumColumn 1개(boh) |
| 헤더 병합 | InitSpread:278~298 | ColumnHeaderSpan 3행 병합 21개 |
| DB루프 ISO | InitSpreadDateColumnISO:344 | GetSpdTitle 결과 행마다 AddNumColumn, 폭 100. 헤더 0행 MMDD_LABEL_NAME, 1행 COLUMN_LABEL_NAME, 2행 "SUM" |
| DB루프 NotISO | InitSpreadDateColumnNotISO:413, 421 | COLUMN_NAME 에 "B_" 가 0보다 큰 위치에 있으면 AddTextColumn 폭 0 숨김, 아니면 AddNumColumn 폭 70 표시 |
| 표시 변경 | InitSpreadDateColumnNotISO:427 | DAY_CODE "SAT" 파랑, "SUN" 빨강 |
| 표시 변경 | SetSpreadColumn:524~566 | Bucket(DAILY, WEEKLY, WEEKLY_ISO, MONTHLY)과 chkSum.Checked 로 날짜 컬럼 표시 여부 결정 |
| 표시 변경 | InitSpread_2:238~246 | division 앞 2자리가 "EE" 가 아니면 ELECTRODE_TYPE, ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID 숨김 |

### 5-1. SetSpreadColumn Bucket별 표시 규칙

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

DAILY 분기에서 isWeekly 가 524, 529 두 조건에 들어 있음. 마지막 값이 적용되는지 확인 필요. isDaily, isWeekly, isMonthly, isWeeklyISO 판별식은 Fact Pack에 없음.

## 6. division별 차이

grid_effective.csv 기준 최종 컬럼 수.

| division | 컬럼 수 | 차이 |
|---|---:|---|
| 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | 21 | ELECTRODE_TYPE, ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID 숨김 |
| EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 24 | 위 3개 표시 |

21개에는 하드코딩 bVisible=false 컬럼 10개(key_idx, measure, DIVISION_NAME, operation_group, from_site, to_site, bod_id, measure_order_no, from_yyyymmdd, to_yyyymmdd)가 들어 있음. 화면에 보이는 고정 컬럼은 81 계열 11개, EE 계열 14개임.

메타 규칙(grid_rule) 전개값은 division 14개 공통으로 SCM_MST_SHEET_COLUMNS 14/0, SCM_MST_SHEET_MEASURE CELL 5/0, ELECTRODE 8/0 임. division별 메타 차이 없음.

## 7. 확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | GetSpdTitle:999 에서 SCP0009 SP 2개 중 하나를 고르는 조건 | 두 SP 가 같은 줄에 기록됨 |
| 2 | InitSpread(하드코딩 21개)를 부르는 곳 | flow.csv 경로에는 InitSpread_2 만 있음. GetSpdTitle 호출 위치에 InitSpread:300 이 있음 |
| 3 | 하드코딩 21개와 SetSheetHeaderColumn 메타 24행이 함께 적용되는지, 하나만 적용되는지 | InitSpread_2:226, InitSpread:255~275 |
| 4 | 메타 규칙 14개와 grid_effective 24행 차이 | SCM_MST_SHEET_COLUMNS 24행 중 VISIBLE_FLAG, VALID_YN 조건 통과 14개 |
| 5 | InitSpread_2 의 division 변수 출처 | cboDivision 은 UsrCombo. InitSpread_2:234 에 GetCheckedListValue 호출 있음 |
| 6 | CommonDataList 3건(199, 585, 590)이 채우는 컨트롤과 LookupCommon 코드값 | code=LookupCommon 만 추출됨 |
| 7 | clbElecType Enabled false(603), true(607) 분기 조건 | SetChangedControl |
| 8 | chkSum.CheckedChanged 핸들러 2개 본문 | Designer.cs:272, InitEvent:494 |
| 9 | `CboDivision_SelectedIndexChanged1`, `ClbVersion_SelectedIndexChanged`, `SpdMain_CellDoubleClick`, `SpdMain_TopChange` 본문 | 엔드포인트 연결 기록 없음 |
| 10 | `BtnItem_Id_Click` 이 띄우는 팝업과 sItemId 출처 | 1150 줄 대입만 추출됨 |
| 11 | btnMeasure 가 SCM_MST_SHEET_MEASURE(CELL 5행, ELECTRODE 8행)를 쓰는 방식 | 메타 행은 있으나 화면 코드 읽기 미추출 |
| 12 | usrButton1(75x23) 위치와 용도 | parent 빈값, Text 없음 |
| 13 | SetSpreadColumn DAILY 분기 isWeekly 중복 조건 | 524, 529 |

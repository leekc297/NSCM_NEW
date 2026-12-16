=== FILE: analysis.md ===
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

=== FILE: source_links.md ===
# SCP0018 소스 링크

기준 폴더: `06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0018_WaterfallShipmentPlanSemi.cs:199](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L199) | InitControls | 199 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0018_WaterfallShipmentPlanSemi.cs:585](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L585) | SetChangedControl | 585 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0018_WaterfallShipmentPlanSemi.cs:590](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L590) | SetChangedControl | 590 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0018_WaterfallShipmentPlanSemi.cs:680](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L680) | FindData_Main | 680 | SCP.SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL |
| [SCP0018_WaterfallShipmentPlanSemi.cs:999](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L999) | GetSpdTitle | 999 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO |
| [SCP0018_WaterfallShipmentPlanSemi.cs:999](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L999) | GetSpdTitle | 999 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |

## 2. 주석 처리된 호출

| 파일 | 줄 | 내용 |
|---|---:|---|
| [SCP0018_WaterfallShipmentPlanSemi.cs:1024](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L1024) | 1024 | SCP.GET_DATE_RANGE_1MONTH 주석 처리됨 |
| [SCP0018_WaterfallShipmentPlanSemi.cs:1025](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L1025) | 1025 | SCP.SCM0001_GET_SCP_PERIOD 주석 처리됨 |

## 3. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0018_WaterfallShipmentPlanSemi.Designer.cs:272](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.Designer.cs#L272) | InitializeComponent | 272 | chkSum.CheckedChanged += chkSum_CheckedChanged |
| [SCP0018_WaterfallShipmentPlanSemi.cs:161](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L161) | .ctor | 161 | this.Load += Form_Load |
| [SCP0018_WaterfallShipmentPlanSemi.cs:487](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L487) | InitEvent | 487 | cboDivision.SelectedIndexChanged += CboDivision_SelectedIndexChanged1 |
| [SCP0018_WaterfallShipmentPlanSemi.cs:488](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L488) | InitEvent | 488 | clbVersion.SelectedIndexChanged += ClbVersion_SelectedIndexChanged |
| [SCP0018_WaterfallShipmentPlanSemi.cs:489](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L489) | InitEvent | 489 | cboBucketType.SelectedIndexChanged += CboBucketType_SelectedIndexChanged |
| [SCP0018_WaterfallShipmentPlanSemi.cs:492](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L492) | InitEvent | 492 | btnItem_Id.Click += BtnItem_Id_Click |
| [SCP0018_WaterfallShipmentPlanSemi.cs:493](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L493) | InitEvent | 493 | btnMeasure.Click += btnMeasure_Click |
| [SCP0018_WaterfallShipmentPlanSemi.cs:494](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L494) | InitEvent | 494 | chkSum.CheckedChanged += ChkSum_CheckedChanged |
| [SCP0018_WaterfallShipmentPlanSemi.cs:496](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L496) | InitEvent | 496 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [SCP0018_WaterfallShipmentPlanSemi.cs:497](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L497) | InitEvent | 497 | spdMain.TopChange += SpdMain_TopChange |

## 4. Grid 정의

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0018_WaterfallShipmentPlanSemi.cs:212](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L212) | CreateSpread | 212 | AddSheet "Waterfall Shipment Plan" 헤더 3행 |
| [SCP0018_WaterfallShipmentPlanSemi.cs:224](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L224) | InitSpread_2 | 224 | GetSpdTitle 호출 |
| [SCP0018_WaterfallShipmentPlanSemi.cs:226](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L226) | InitSpread_2 | 226 | SetSheetHeaderColumn(spreadInfo, 3) 메타 컬럼 생성 |
| [SCP0018_WaterfallShipmentPlanSemi.cs:228](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L228) | InitSpread_2 | 228 | InitSpreadDateColumn 호출 |
| [SCP0018_WaterfallShipmentPlanSemi.cs:230](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L230) | InitSpread_2 | 230 | SetSpreadColumn 호출 |
| [SCP0018_WaterfallShipmentPlanSemi.cs:234](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L234) | InitSpread_2 | 234 | GetCheckedListValue |
| [SCP0018_WaterfallShipmentPlanSemi.cs:238](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L238) | InitSpread_2 | 238~246 | EE 외 division 3개 컬럼 숨김, EE 표시 |
| [SCP0018_WaterfallShipmentPlanSemi.cs:252](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L252) | InitSpread | 252~275 | InitSheet, 하드코딩 컬럼 21개 |
| [SCP0018_WaterfallShipmentPlanSemi.cs:278](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L278) | InitSpread | 278~298 | ColumnHeaderSpan 3행 병합 |
| [SCP0018_WaterfallShipmentPlanSemi.cs:300](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L300) | InitSpread | 300~306 | GetSpdTitle, InitSpreadDateColumn, SetSpreadColumn |
| [SCP0018_WaterfallShipmentPlanSemi.cs:344](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L344) | InitSpreadDateColumnISO | 344~352 | ISO 주차 날짜 컬럼 DB루프 |
| [SCP0018_WaterfallShipmentPlanSemi.cs:413](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L413) | InitSpreadDateColumnNotISO | 413~470 | 일, 주, 월 날짜 컬럼 DB루프와 헤더 병합 |
| [SCP0018_WaterfallShipmentPlanSemi.cs:477](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L477) | InitSpreadDateColumn | 477, 481 | WEEKLY_ISO 분기 |
| [SCP0018_WaterfallShipmentPlanSemi.cs:524](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L524) | SetSpreadColumn | 524~566 | Bucket별 날짜 컬럼 Visible |

## 5. 컨트롤 상태 변경, 값 읽기

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0018_WaterfallShipmentPlanSemi.cs:577](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L577) | SetChangedControl | 577 | GetCheckedListValue |
| [SCP0018_WaterfallShipmentPlanSemi.cs:603](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L603) | SetChangedControl | 603, 607 | clbElecType.Enabled false, true |
| [SCP0018_WaterfallShipmentPlanSemi.cs:653](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L653) | FindData_Main | 653, 654, 661, 662 | GetCheckedListValue 조회 파라미터 |
| [SCP0018_WaterfallShipmentPlanSemi.cs:852](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L852) | SetOperationGroupByDivision | 852 | GetCheckedListValue |
| [SCP0018_WaterfallShipmentPlanSemi.cs:1033](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L1033) | GetDayRange | 1033 | GetCheckedListValue |
| [SCP0018_WaterfallShipmentPlanSemi.cs:1150](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0018_WaterfallShipmentPlanSemi/SCP0018_WaterfallShipmentPlanSemi.cs#L1150) | BtnItem_Id_Click | 1150 | txtItemId.Text = sItemId |

=== FILE: web_components.md ===
# SCP0018 Web 컴포넌트 매핑

## 1. 화면 배치

SplitContainer 없음. 2단 세로 배치임.

| 영역 | 컨트롤 | Dock | Size | 높이 비율 |
|---|---|---|---|---:|
| 상단 조회조건 | pnlCondition (UsrConditionPanel, HidePanel) > usrLayoutControl2 | Top / Fill | 1113 x 75 | 11.6% |
| 하단 Grid | spdMain (FpSpread) | Fill | 1113 x 574 | 88.4% |

비율은 75 / (75 + 574), 574 / (75 + 574) 로 계산함.

## 2. 컨트롤 → React/Wijmo 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 컴포넌트 후보 | 비고 |
|---|---|---|---|---|---|
| cboDivision | UsrCombo | "Division*" (lblCombo1) | 113 x 20 | 단일 선택 콤보 | 필수 표시 |
| cboOperGroup | UsrCombo | "Operation Group*" (layoutControlItem1) | 102 x 20 | 단일 선택 콤보 | 필수 표시 |
| clbVersion | UsrCheckedList | "Version*" (layoutControlItem2) | 112 x 21 | 다중 선택 콤보 | 필수 표시 |
| dCalendar | UsrDateRangePicker3 | "Period*" (layoutControlItem6) | 210 x 22 | 기간 선택 | 필수 표시 |
| cboBucketType | UsrCombo | "Bucket" (lblBucket) | 164 x 20 | 단일 선택 콤보 | 값 DAILY, WEEKLY, WEEKLY_ISO, MONTHLY (코드 switch 기준) |
| txtItemId | UsrMultiLineEditor | "Model" (lblItemId) | 176 x 21 | 여러 줄 입력 | |
| btnItem_Id | UsrButton | 라벨 없음 (layoutControlItem4) | 37 x 23 | 버튼 + 모델 선택 팝업 | 팝업 종류 확인 필요 |
| clbElecType | UsrCheckedList | "Electrode" (layoutControlItem5) | 194 x 21 | 다중 선택 콤보 | Enabled 전환 (SetChangedControl 603, 607) |
| chkSum | UsrCheckBox | "Sum" (lciSum) | 127 x 20 | 체크박스 | 합계 컬럼 표시 |
| btnMeasure | UsrButton | 라벨 없음 (layoutControlItem3) | 39 x 25 | 버튼 + Measure 선택 팝업 | 팝업 종류 확인 필요 |
| usrButton1 | UsrButton | Text 없음 | 75 x 23 | 확인 필요 | parent 빈값 |
| spdMain | FpSpread | 시트 "Waterfall Shipment Plan" | 1113 x 574 | Wijmo FlexGrid | 헤더 3행 |
| emptySpaceItem1, 2, 4, 6 | EmptySpaceItem | - | 70x29, 70x26, 88x29, 255x26 | 배치 여백 | |

## 3. 시트별 Grid 컬럼

### 3-1. Waterfall Shipment Plan 고정 컬럼

grid_effective.csv 와 InitSpread 하드코딩 기준. 표시 열의 81 은 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 를, EE 는 EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 를 가리킴.

| 순서 | 필드 | 헤더 원문 | 유형 | 폭 | 정렬 | 81 표시 | EE 표시 | 근거 |
|---:|---|---|---|---:|---|---|---|---|
| 1 | key_idx | KEY_IDX | Text | 60 | Left | 숨김 | 숨김 | InitSpread:255 |
| 2 | division_id | Division | Text | 40 | Center | 표시 | 표시 | 256 |
| 3 | operation_group_name | Operation Group | Text | 65 | Left | 표시 | 표시 | 257 |
| 4 | item_id | Model | Text | 103 | Left | 표시 | 표시 | 258 |
| 5 | nick_name | Nick Name | Text | 65 | Left | 표시 | 표시 | 259 |
| 6 | from_site_name | From Site | Text | 65 | Left | 표시 | 표시 | 260 |
| 7 | boh | BOH (From Site) | Num | 75 | Right | 표시 | 표시 | 261 |
| 8 | to_site_name | To Site | Text | 65 | Left | 표시 | 표시 | 262 |
| 9 | transport_mode | Trans Mode | Text | 40 | Left | 표시 | 표시 | 263 |
| 10 | lt_day | L/T(Day) | Text | 40 | Right | 표시 | 표시 | 264 |
| 11 | version_no | Version | Text | 100 | Left | 표시 | 표시 | 265 |
| 12 | measure_label | Measure | Text | 110 | Left | 표시 | 표시 | 266 |
| 13 | measure | Measure | Text | 80 | Left | 숨김 | 숨김 | 267 |
| 14 | DIVISION_NAME | Division Name | Text | 60 | Left | 숨김 | 숨김 | 268 |
| 15 | operation_group | Operation Group | Text | 90 | Left | 숨김 | 숨김 | 269 |
| 16 | from_site | from_site | Text | 110 | Left | 숨김 | 숨김 | 270 |
| 17 | to_site | to_site | Text | 110 | Left | 숨김 | 숨김 | 271 |
| 18 | bod_id | BOD ID | Text | 110 | Right | 숨김 | 숨김 | 272 |
| 19 | measure_order_no | MEASURE_ORDER_NO | Text | 140 | Center | 숨김 | 숨김 | 273 |
| 20 | from_yyyymmdd | from_yyyymmdd | Text | 140 | Center | 숨김 | 숨김 | 274 |
| 21 | to_yyyymmdd | to_yyyymmdd | Text | 140 | Center | 숨김 | 숨김 | 275 |
| 22 | ELECTRODE_TYPE | Electrode Type | 메타 | - | - | 숨김 | 표시 | META, InitSpread_2:238, 244 |
| 23 | ORIGIN_FROM_DIVISION_ID | Origin From Div | 메타 | - | - | 숨김 | 표시 | META, 239, 245 |
| 24 | ORIGIN_TO_DIVISION_ID | Origin To Div | 메타 | - | - | 숨김 | 표시 | META, 240, 246 |

순서 22~24 의 폭, 정렬, 위치는 SCM_MST_SHEET_COLUMNS 메타 값으로 정해짐. 값은 Fact Pack에 없어 확인 필요.

| division 묶음 | grid_effective 컬럼 수 | 화면 표시 고정 컬럼 |
|---|---:|---:|
| 81 계열 8개 | 21 | 11 |
| EE 계열 6개 | 24 | 14 |

### 3-2. 날짜 컬럼 (DB루프)

| Bucket | 메서드 | 컬럼 | 헤더 0행 | 헤더 1행 | 헤더 2행 | 표시 |
|---|---|---|---|---|---|---|
| WEEKLY_ISO | InitSpreadDateColumnISO:344 | GetSpdTitle 행마다 Num, 폭 100 | MMDD_LABEL_NAME | COLUMN_LABEL_NAME | "SUM" | SetSpreadColumn:554 isWeeklyISO |
| DAILY, WEEKLY, MONTHLY | InitSpreadDateColumnNotISO:413, 421 | COLUMN_NAME 에 "B_" 포함 시 Text 폭 0 숨김, 그 외 Num 폭 70 | LARGE_CLASS_LABEL_NAME 병합, "SUM" | SMALL_CLASS_LABEL_NAME 병합, "SUM" | "SUM" | SetSpreadColumn:524~566 |

NotISO 날짜 컬럼 글자색: DAY_CODE "SAT" 파랑, "SUN" 빨강 (427).

### 3-3. Bucket, Sum 표시 규칙

| Bucket | 일 컬럼 | 주 컬럼 | 월 컬럼 |
|---|---|---|---|
| DAILY | 표시 | 표시 또는 chkSum.Checked (524, 529 중복) | chkSum.Checked |
| WEEKLY | 숨김 | 표시 | chkSum.Checked |
| WEEKLY_ISO | isWeeklyISO 값 | isWeeklyISO 값 | isWeeklyISO 값 |
| MONTHLY | 숨김 | 숨김 | 표시 |

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 설명 |
|---|---|---|
| Waterfall Shipment Plan | META+코드연결 | CreateSpread:212 AddSheet 로 시트 생성, InitSpread_2:226 SetSheetHeaderColumn 으로 메타 컬럼 생성, InitSpread:255~275 하드코딩 컬럼 정의 |
| CELL (SCM_MST_SHEET_MEASURE) | 메타 5행 | 화면 코드 참조 미추출. btnMeasure 연결 확인 필요 |
| ELECTRODE (SCM_MST_SHEET_MEASURE) | 메타 8행 | 화면 코드 참조 미추출. btnMeasure 연결 확인 필요 |

시트는 1개이며 상세 Grid, 팝업 Grid 연결 없음. SpdMain_CellDoubleClick 동작은 확인 필요.

=== FILE: oracle_migration.md ===
# SCP0018 Oracle 전환 분석

## 1. 호출 SP 인벤토리

| SP | 호출 위치 | 참조 테이블 | 임시 객체 | 함수 | 동적 SQL |
|---|---|---|---|---|---|
| SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL | FindData_Main:680 | SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M | #TBLDYNAMICPIVOT_SCP0018 | FN_GET_IN_STR, FN_SCM_SPLIT | 있음 |
| SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | GetSpdTitle:999 | SCM_SYS_CALENDAR_M | #T_M, #T_W, #T_D, #T_WHOLE | 없음 | 없음 |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GetSpdTitle:999 | SCM_SYS_CALENDAR_M | 없음 | 없음 | 없음 |
| UP_FX_GetCommonDataList | CommonData.CommonDataList (InitControls:199, SetChangedControl:585, 590) | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 미추출 | 미추출 | 미추출 |

### 1-1. EXEC 체인

| 진입 SP | 체인 |
|---|---|
| SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL | EXEC SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL → SELECT SCM_MST_TITLESET_USER → CREATE #TBLDYNAMICPIVOT_SCP0018 → 동적 SQL → SELECT SCM_SYS_CALENDAR_M |
| SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | SELECT SCM_SYS_CALENDAR_M → INSERT #T_M → INSERT #T_W → INSERT #T_D → CREATE, INSERT #T_WHOLE → SELECT #T_WHOLE |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | SELECT SCM_SYS_CALENDAR_M |

다른 SP 를 EXEC 하는 하위 호출은 3개 SP 에 없음.

## 2. 공통코드 분기

| 엔드포인트 | code | 분기 SP | 테이블 | 채우는 컨트롤 |
|---|---|---|---|---|
| biz:CommonData.CommonDataList | LookupCommon | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 확인 필요 (호출 3건) |

LOOKUP 코드값(LOOKUP_TYPE 등)은 Fact Pack에 없음. 콤보별 코드값 확인 필요.

## 3. FoxQuery 미등록, 직접호출 SP

| 구분 | 건수 | 내용 |
|---|---:|---|
| FoxQuery 미등록 | 0 | 활성 엔드포인트 3개 상태 MATCH |
| 직접 호출 SQL | 0 | 없음 |
| 확인 필요 키 | 0 | Fact Pack 7장 0건 |
| 주석 처리됨 | 2 | SCP.GET_DATE_RANGE_1MONTH(1024), SCP.SCM0001_GET_SCP_PERIOD(1025). 전환 대상 아님 |

## 4. 메타 테이블 행

| 메타 테이블 | 행 수 | 전환 대상 |
|---|---:|---|
| SCM_MST_SHEET_COLUMNS | 24 | 시트 "Waterfall Shipment Plan" 컬럼 메타 |
| SCM_MST_SHEET_MEASURE | 13 | CELL 5행, ELECTRODE 8행 |
| TB_FX_SearchCondition | 27 | 조회조건 저장값 |
| TB_FX_GroupMenuAuth | 13 | 그룹별 메뉴 권한 |
| TB_FX_Favorite | 3 | 즐겨찾기 |
| TB_FX_MenuItemInfo | 1 | 메뉴 |
| TB_FX_ProgramInfo | 1 | 프로그램 |
| SCM_ADM_DB_SCRIPT_BACKUP | 4 | 스크립트 백업. 이관 대상 여부 확인 필요 |

## 5. Oracle 전환 시 확인 포인트

| 번호 | SP | 항목 | 근거 |
|---:|---|---|---|
| 1 | SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL | #TBLDYNAMICPIVOT_SCP0018 임시 테이블을 GTT 또는 WITH 절로 바꿈 | CREATE:#TBLDYNAMICPIVOT_SCP0018 |
| 2 | SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL | 동적 피벗 SQL 을 Oracle 동적 SQL(OPEN FOR, SYS_REFCURSOR)로 바꿈. 기간 컬럼 수가 Oracle SELECT 칸 한도 1000(ORA-01792)를 넘는 기간 확인 필요 | DYNAMIC@ |
| 3 | SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL | FN_GET_IN_STR, FN_SCM_SPLIT 의 Oracle 대응 함수 유무 | REF 2건. Oracle 존재 여부 미확인 |
| 4 | SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL | SCM_MST_TITLESET_USER 사용자별 타이틀 설정 읽기 유지 | SELECT:SCM_MST_TITLESET_USER |
| 5 | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | #T_M, #T_W, #T_D, #T_WHOLE 4개 임시 테이블 처리. ISO 주차 계산 함수 대응 확인 필요 | INSERT, SELECT 체인 |
| 6 | SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M 단일 SELECT | 체인 1단계 |
| 7 | SCP0009 SP 2개 | SCP0009 화면과 공용 SP 임. SCP0018 전용으로 바꾸지 않고 공용 PKG 로 둘지 확인 필요 | SP 이름 접두어 SCP0009 |
| 8 | 결과 컬럼 | 날짜 컬럼 COLUMN_NAME 에 "B_" 포함 여부, DAY_CODE(SAT, SUN), LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME, MMDD_LABEL_NAME 컬럼명을 그대로 반환해야 함 | InitSpreadDateColumnISO, InitSpreadDateColumnNotISO |
| 9 | 결과 컬럼 | 소문자 필드명(key_idx, division_id 등 21개)과 대문자 필드명(DIVISION_NAME, ELECTRODE_TYPE 등)이 섞여 있음. Oracle 반환 별칭 대소문자 처리 확인 필요 | InitSpread:255~275 |

## 6. 난이도

| SP | 난이도 | 근거 |
|---|---|---|
| SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL | 상 | 임시 테이블 1개, 동적 SQL, 함수 2개 |
| SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | 중 | 임시 테이블 4개, 참조 테이블 1개 |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | 하 | 참조 테이블 1개 SELECT |
| UP_FX_GetCommonDataList | 하 | 프레임워크 공통 조회. TO-BE 공통 콤보 사용 여부 확인 필요 |

=== FILE: tobe_design.md ===
# SCP0018 TO-BE 설계 입력

## 1. 조회조건

| 순서 | 컨트롤 | 라벨 원문 | 필수 | 형태 | 값 출처 | 연동 |
|---:|---|---|---|---|---|---|
| 1 | cboDivision | Division* | Y | 단일 콤보 | CommonDataList 추정 불가, 확인 필요 | 변경 시 CboDivision_SelectedIndexChanged1. SetOperationGroupByDivision:852 존재 |
| 2 | cboOperGroup | Operation Group* | Y | 단일 콤보 | 확인 필요 | Division 값에 따라 목록 변경 여부 확인 필요 |
| 3 | clbVersion | Version* | Y | 다중 콤보 | 확인 필요 | 변경 시 ClbVersion_SelectedIndexChanged |
| 4 | dCalendar | Period* | Y | 기간 | GetDayRange:1033 | 기본 기간 산출식 확인 필요 |
| 5 | cboBucketType | Bucket | N | 단일 콤보 | DAILY, WEEKLY, WEEKLY_ISO, MONTHLY | 변경 시 날짜 컬럼 다시 생성 |
| 6 | txtItemId | Model | N | 여러 줄 입력 | 직접 입력, btnItem_Id 팝업 | |
| 7 | clbElecType | Electrode | N | 다중 콤보 | 확인 필요 | Enabled 전환 조건 확인 필요 |
| 8 | chkSum | Sum | N | 체크박스 | - | 합계 컬럼 표시 |

FindData_Main 에서 GetCheckedListValue 4건(653, 654, 661, 662)으로 다중 선택값을 파라미터로 만듦. 각 줄이 읽는 컨트롤은 확인 필요.

## 2. 액션별 API 후보

| 액션 | AS-IS 핸들러 | AS-IS 엔드포인트 | TO-BE API 후보 |
|---|---|---|---|
| 화면 진입 | Form_Load | CommonDataList 3건, SCP0009 SP 1개 | 공통 콤보 API, 날짜 헤더 조회 API |
| 조회 | FindButton > FindData_Main | SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL, SCP0009 SP 1개 | 본 조회 API 1개, 날짜 헤더 조회 API 1개 |
| Bucket 변경 | CboBucketType_SelectedIndexChanged | SCP0009 SP 1개 | 날짜 헤더 조회 API |
| Measure 버튼 | btnMeasure_Click | SCP0009 SP 1개 | Measure 선택 팝업 + 날짜 헤더 조회 API. 팝업 데이터 출처 확인 필요 |
| Model 버튼 | BtnItem_Id_Click | 기록 없음 | 모델 선택 공통 팝업. 팝업 종류 확인 필요 |
| Division 변경 | CboDivision_SelectedIndexChanged1 | 기록 없음 | 확인 필요 |
| Version 변경 | ClbVersion_SelectedIndexChanged | 기록 없음 | 확인 필요 |
| Sum 체크 | chkSum_CheckedChanged, ChkSum_CheckedChanged | 기록 없음 | FE 컬럼 표시 전환. 서버 호출 없음 |
| Grid 더블클릭 | SpdMain_CellDoubleClick | 기록 없음 | 확인 필요 |
| Grid 스크롤 | SpdMain_TopChange | 기록 없음 | 확인 필요 |

저장, 삭제, 엑셀 업로드 엔드포인트 없음.

## 3. division별 Grid 변형

| division | 컬럼 수 (grid_effective) | 차이 |
|---|---:|---|
| 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | 21 | ELECTRODE_TYPE, ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID 숨김 |
| EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 24 | 위 3개 표시 |

판정식: division 앞 2자리 "EE" 여부 (InitSpread_2:238~246). TO-BE 에서 같은 판정을 메타 DIVISION_ID 로 옮길지, FE 코드로 둘지 결정 필요.

날짜 컬럼은 Bucket 4종과 chkSum 으로 표시가 바뀜. 헤더 3행(대분류, 소분류, SUM 또는 MMDD, 주차, SUM) 구성임.

## 4. 권한 (C/R/U/D)

| 항목 | 사실 |
|---|---|
| 메뉴 권한 행 | TB_FX_GroupMenuAuth 13행. 그룹별 C/R/U/D 값 미추출 |
| 화면 기능 | R(조회)만 있음. C, U, D 엔드포인트 0건 |
| 버튼 | FindButton 1개가 조회 진입점. 그 외 프레임워크 버튼 사용 여부 확인 필요 |

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | GetSpdTitle:999 에서 SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, SCP0009_GET_SHEET_CALENDAR_3SPAN 을 고르는 조건 |
| 2 | 하드코딩 InitSpread 21개와 메타 SetSheetHeaderColumn 24행 중 실제 적용 경로 |
| 3 | 메타 규칙 14개와 grid_effective 24행 차이 |
| 4 | CommonDataList 3건이 채우는 콤보와 LOOKUP 코드값 |
| 5 | clbElecType Enabled 전환 조건 |
| 6 | chkSum.CheckedChanged 핸들러 2개 본문 |
| 7 | btnMeasure, btnItem_Id 팝업 종류와 SCM_MST_SHEET_MEASURE(CELL 5행, ELECTRODE 8행) 사용 방식 |
| 8 | SpdMain_CellDoubleClick, SpdMain_TopChange 동작 |
| 9 | SetSpreadColumn DAILY 분기 isWeekly 중복 조건(524, 529)의 최종 적용값 |
| 10 | usrButton1 용도 |
| 11 | FN_GET_IN_STR, FN_SCM_SPLIT Oracle 대응 함수 유무 |
| 12 | 동적 피벗 기간 컬럼 수와 Oracle 1000칸 한도 |

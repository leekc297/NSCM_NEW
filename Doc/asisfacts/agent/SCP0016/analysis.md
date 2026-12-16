# SCP0016 Waterfall Shipment Plan FG AS-IS 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0016 |
| 클래스 | SCP0016_WaterfallShipmentPlanFG |
| 도메인 | SCP, Analysis 폴더 |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0016_WaterfallShipmentPlanFG\SCP0016_WaterfallShipmentPlanFG.csproj |
| 폼 Text 원문 | `",."` (Designer.cs:906) |
| 화면 성격 | 조회 전용. 저장, 삭제 엔드포인트 없음 |

### 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | SCP0016_WaterfallShipmentPlanFG.cs | 1359 |
| current | SCP0016_WaterfallShipmentPlanFG.Designer.cs | 975 |
| current | Properties\AssemblyInfo.cs | 34 |
| shared | 없음 | 0 |
| legacy | 없음 | 0 |

## 2. 기능 흐름

| 진입점 | 경로 | 줄 | 엔드포인트 | SP |
|---|---|---:|---|---|
| Form_Load | Form_Load > InitControls | 207 | biz:CommonData.CommonDataList [code=LookupCommon] | UP_FX_GetCommonDataList |
| Form_Load | Form_Load > InitControls | 210 | biz:CommonData.CommonDataList [code=LookupCommon] | UP_FX_GetCommonDataList |
| Form_Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | 1123 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO |
| Form_Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | 1123 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | SCP0009_GET_SHEET_CALENDAR_3SPAN |
| FindButton | FindButton > FindData_Main | 739 | SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL | SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL |
| FindButton | FindButton > FindData_Main | 782 | SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL | SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL |
| FindButton | FindButton > FindData_Main > InitSpread_2 > GetSpdTitle | 1123 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO |
| FindButton | FindButton > FindData_Main > InitSpread_2 > GetSpdTitle | 1123 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | SCP0009_GET_SHEET_CALENDAR_3SPAN |
| cboBucketType_SelectedIndexChanged | cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle | 1123 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | 위 2개 SP |
| dCalendar_ValueChanged | dCalendar_ValueChanged > cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle | 1123 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | 위 2개 SP |
| btnMeasure_Click | btnMeasure_Click > InitSpread_2 > GetSpdTitle | 1123 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | 위 2개 SP |
| BtnColumn_Click | BtnColumn_Click > InitSpread_2 > GetSpdTitle | 1123 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | 위 2개 SP |

- GetSpdTitle:1123 한 줄에서 ISO, 비 ISO SP 2개가 추출됨. 어느 SP 를 부르는지 정하는 분기 조건 확인 필요
- FindData_Main 이 SetSpreadColumn 을 부르는 조건은 `dsBinding.Tables[0].Rows.Count > 0` (901줄)
- FindData_Main 671, 674, 679, 680줄에서 GetCheckedListValue 로 체크 리스트 CODE 값을 읽음

## 3. 엔드포인트 전체

| 엔드포인트 | 상태 | 호출 수 | SP | 참조 객체 |
|---|---|---:|---|---|
| biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH | 2 | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL | MATCH | 1 | SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL | SCM_MST_TITLESET_USER, SCP_MST_BOD_N_V, SCM_SYS_CALENDAR_M, SCM_MST_DIVISION, FN_GET_IN_STR, FN_GET_DIVISION_DIV, FN_SCM_SPLIT, #TMP_SCP0016_DATA1, #TMP_SCP0016_BOD_N_V, #TBLDYNAMICPIVOT_SCP0016, 동적 SQL |
| SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL | MATCH | 1 | SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL | SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCM_MST_DIVISION, FN_GET_IN_STR, FN_GET_DIVISION_DIV, FN_SCM_SPLIT, #TBLDYNAMICPIVOT_SCP0016, 동적 SQL |
| SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | MATCH | 1 | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | SCM_SYS_CALENDAR_M, #T_M, #T_W, #T_D, #T_WHOLE |
| SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | 1 | SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M |

### 주석 처리됨

| 줄 | 값 |
|---:|---|
| 267 | SCP.SCP0011_GET_LAST_PLAN_VERSION |
| 825 | SCP.SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL |
| 1156 | SCP.GET_DATE_RANGE_1MONTH |
| 1157 | SCP.SCM0001_GET_SCP_PERIOD |

- 4건 주석 처리됨. 현행 기능에서 제외함

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 배선 위치 | 확인된 동작 |
|---|---|---|---|---|
| this | Load | Form_Load | .ctor:171 | InitControls, CreateSpread 호출 |
| cboDivision | SelectedIndexChanged | CboDivision_SelectedIndexChanged | InitEvent:564 | 확인 필요 |
| clbVersion | SelectedIndexChanged | ClbVersion_SelectedIndexChanged | InitEvent:565 | 확인 필요 |
| cboBucketType | SelectedIndexChanged | cboBucketType_SelectedIndexChanged | InitEvent:566 | InitSpread_2 재구성, siMain 있으면 SetSpreadColumn(1202줄) |
| dCalendar | ValueChanged | dCalendar_ValueChanged | InitEvent:567 | cboBucketType_SelectedIndexChanged 호출 |
| chkSum | CheckedChanged | chkSum_CheckedChanged | InitEvent:570 | siMain 있으면 SetSpreadColumn(1213줄) |
| btnProject | Click | BtnProject_Click | InitEvent:572 | txtProject.Text = sProjectCode (1323줄) |
| btnItem_Id | Click | BtnItem_Id_Click | InitEvent:573 | txtItem_Id.Text = sItemId (1303줄) |
| btnMeasure | Click | btnMeasure_Click | InitEvent:574 | InitSpread_2 재구성 |
| spdMain | CellDoubleClick | SpdMain_CellDoubleClick | InitEvent:576 | 확인 필요 |
| spdMain | TopChange | SpdMain_TopChange | InitEvent:577 | 확인 필요 |
| btnColumn | Click | BtnColumn_Click | InitEvent:580 | InitSpread_2 재구성 |

## 5. Grid 구성 방식

구성 방식: `HYBRID: META(프레임워크) + DB루프(코드) (+코드 표시/라벨 변경)`

| 구간 | 출처 | 위치 | 내용 |
|---|---|---|---|
| 시트 생성 | 코드 | CreateSpread:294 | AddSheet 시트명 Waterfall Shipment Plan, 인자 3, 1, 35 |
| 고정 컬럼 | 메타 | InitSpread_2:308 | SetSheetHeaderColumn(spreadInfo, 3). SCM_MST_SHEET_COLUMNS 28행, 헤더 3줄 |
| 날짜 컬럼 | DB 루프 | InitSpread_2:310 > InitSpreadDateColumn | GetSpdTitle 결과 행마다 컬럼 추가 |
| ISO 분기 | 코드 | InitSpreadDateColumn:554 | cboBucketType = "WEEKLY_ISO" 이면 InitSpreadDateColumnISO, 그 외 InitSpreadDateColumnNotISO |
| 표시 전환 | 코드 | SetSpreadColumn:1235~1277 | Bucket 값과 chkSum 값으로 일, 주, 월 컬럼 Visible 변경 |
| 주말 색 | 코드 | InitSpreadDateColumnNotISO:507 | DAY_CODE SAT 파랑, SUN 빨강 |

### division별 차이

- 메타 기준 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 14개 division 표시 컬럼 20개로 같음
- 코드 분기에 division 비교 없음. 분기 조건 판단불가 0건
- 날짜 컬럼 수는 Period, Bucket 값과 SP 결과로 정해지며 division 과 무관함

## 6. 확인 필요

| 번호 | 대상 | 내용 |
|---:|---|---|
| 1 | GetSpdTitle:1123 | ISO, 비 ISO SP 선택 조건 확인 필요 |
| 2 | InitControls:207, 210 | LookupCommon 결과를 받는 컨트롤 2개 확인 필요 |
| 3 | CboDivision_SelectedIndexChanged, ClbVersion_SelectedIndexChanged | 엔드포인트 호출 없음. 내부 동작 확인 필요 |
| 4 | SpdMain_CellDoubleClick, SpdMain_TopChange | 엔드포인트 호출 없음. 팝업 호출, 스크롤 동기화 여부 확인 필요 |
| 5 | SetChangedControl:245, 249 | clbElecType Enabled false/true 전환 조건 확인 필요 |
| 6 | SetSpreadColumn DAILY | 1235줄 isDaily\|\|isWeekly, 1240줄 isMonthly\|\|isWeekly 조건에 isWeekly 중복. Weekly 컬럼 최종 Visible 확인 필요 |
| 7 | SCM_MST_SHEET_MEASURE | 시트명 Shipment Plan FG 8행. 코드 시트명 Waterfall Shipment Plan 과 다름. btnMeasure 와 연결 여부 확인 필요 |
| 8 | AddSheet 인자 | 3, 1, 35 중 1, 35 의미 확인 필요 |
| 9 | usrButton1 | parent 없음, Size 75x23. 화면 배치 여부 확인 필요 |
| 10 | SP 실행 결과 | grid 단계 미실행. SP 결과 컬럼과 메타 28행 대조 확인 필요 |

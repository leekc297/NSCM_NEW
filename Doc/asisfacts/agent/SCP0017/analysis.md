# SCP0017 Waterfall Production Plan AS-IS 분석서

작성일 2026-12-15. 근거는 AsisFacts 정적 추출 Fact Pack임. Fact Pack에 없는 내용은 '확인 필요'로 적음.

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0017 |
| 클래스 | SCP0017_WaterfallProductionPlan |
| 도메인 | SCP (Analysis) |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.csproj |
| 성격 | 조회 전용. 활성 엔드포인트 8건 중 저장 호출 0건 |
| Grid | FpSpread 1개(spdMain). 코드가 생성하는 시트는 MODEL 1개 |

### 1-1. 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | ...\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.cs | 2560 |
| current | ...\SCP0017_WaterfallProductionPlan\SCP0017_WaterfallProductionPlan.Designer.cs | 1346 |
| current | ...\SCP0017_WaterfallProductionPlan\Properties\AssemblyInfo.cs | 34 |
| shared | 없음 |  |
| legacy | 없음(Fact Pack 본문 기준) |  |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)

| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 |
|---|---|---:|---|---|
| FindButton(조회) | FindButton > FindData_Model > SetQueryInfoGetModel | 1381 | SCP.SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL | MATCH |
| Form_Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | 2518 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH |
| btnMeasure_Click | btnMeasure_Click > InitSpread > GetSpdTitle | 2518 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH |
| btnColumn_Click | btnColumn_Click > InitSpread > GetSpdTitle | 2518 | 위와 같음 | MATCH |
| cboDivision_SelectedIndexChanged | cboDivision_SelectedIndexChanged > InitSpread > GetSpdTitle | 2518 | 위와 같음 | MATCH |
| cboOperationGroup_SelectedIndexChanged | cboOperationGroup_SelectedIndexChanged > InitSpread > GetSpdTitle | 2518 | 위와 같음 | MATCH |
| cboBucketType_SelectedIndexChanged | cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle | 2518 | 위와 같음 | MATCH |
| chkAll_CheckedChanged | chkAll_CheckedChanged > InitSpread_2 > GetSpdTitle | 2518 | 위와 같음 | MATCH |
| 진입점 미연결 | FindData_Line | 1498 | SCP.SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL | MATCH |
| 진입점 미연결 | GetDivision | 2441 | SCM.SCM0001_GET_DIVISION | MATCH |
| 진입점 미연결 | SetChangedPeriod | 2456 | biz:CommonData.CommonDataList [code=PERIOD_{p:value}] | BIZ_MATCH |
| 진입점 미연결 | SetChangedPeriod | 2460 | biz:CommonData.CommonDataList [code=PERIOD2_{p:value}] | BIZ_MATCH |
| 진입점 미연결 | 필드 dtElectrodeType | 301 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |

GetSpdTitle(2518줄)은 ISO SP와 비ISO SP를 한 메서드에서 호출함. 두 SP 중 어느 쪽을 부르는지 정하는 분기 조건은 Fact Pack에 없음. 확인 필요.

## 3. 엔드포인트 전체 표

| 엔드포인트 | 상태 | 호출 수 | SP | 참조 테이블 |
|---|---|---:|---|---|
| biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH | 1 | UP_FX_GetCommonDataList(코드분기) | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| biz:CommonData.CommonDataList [code=PERIOD_{p:value}] | BIZ_MATCH | 1 | 확인 필요 | 확인 필요 |
| biz:CommonData.CommonDataList [code=PERIOD2_{p:value}] | BIZ_MATCH | 1 | 확인 필요 | 확인 필요 |
| SCM.SCM0001_GET_DIVISION | MATCH | 1 | SCM0001_GET_DIVISION | SCM_MST_DIVISION |
| SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | 1 | SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M |
| SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | MATCH | 1 | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | SCM_SYS_CALENDAR_M, 임시표 #T_M, #T_W, #T_D, #T_WHOLE |
| SCP.SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL | MATCH | 1 | SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL | SCM_MST_TITLESET_USER, SCM_MST_SHEET_MEASURE, SCP_ANL_PRODUCTION_PLAN_C, SCM_SYS_CALENDAR_M, 임시표 1개, 동적 SQL |
| SCP.SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL | MATCH | 1 | SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL | 실 테이블·뷰 13개, 임시표 18개, 함수 4개, 동적 SQL(상세 oracle_migration.md) |

### 3-1. 주석 처리된 호출 (활성 집계 제외)

| 줄 | 값 |
|---:|---|
| 1225 | DM.DM0003_GET_BUCKET_TYPE_CODE 주석 처리됨 |
| 2495 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN 주석 처리됨 |
| 2532 | SCP.GET_DATE_RANGE_1MONTH 주석 처리됨 |
| 2537 | SCP.SCM0001_GET_SCP_PERIOD 주석 처리됨 |

## 4. 이벤트 배선 표

| 대상 | 이벤트 | 핸들러 | 배선 위치 | 정적 추출 결과 |
|---|---|---|---|---|
| this | Load | Form_Load | .ctor:411 | CreateSpread > InitSpread_2 > GetSpdTitle |
| btnMeasure | Click | btnMeasure_Click | InitEvent:870 | InitSpread > GetSpdTitle |
| btnItemId | Click | btnItemId_Click | InitEvent:871 | 엔드포인트 호출 없음. 동작 확인 필요 |
| btnColumn | Click | btnColumn_Click | InitEvent:872 | InitSpread > GetSpdTitle |
| cboDivision | SelectedIndexChanged | cboDivision_SelectedIndexChanged | InitEvent:874 | InitSpread > GetSpdTitle |
| cboOperationGroup | SelectedIndexChanged | cboOperationGroup_SelectedIndexChanged | InitEvent:875 | InitSpread > GetSpdTitle |
| clbPlantSite | SelectedIndexChanged | clbPlantSite_SelectedIndexChanged | InitEvent:876 | 엔드포인트 호출 없음. 동작 확인 필요 |
| clbVersion | SelectedIndexChanged | cboVersion_SelectedIndexChanged | InitEvent:877 | 엔드포인트 호출 없음. 핸들러 이름 접두어 cbo, 컨트롤 접두어 clb 불일치 |
| cboBucketType | SelectedIndexChanged | cboBucketType_SelectedIndexChanged | InitEvent:878 | InitSpread_2 > GetSpdTitle, SetSheetHeaderColumn2(1036), SetSpreadColumn(1039, 1048) |
| chkSum | CheckedChanged | chkSum_CheckedChanged | InitEvent:879 | SetSpreadColumn(1091~1101) |
| clbUOM | SelectedIndexChanged | clbUOM_SelectedIndexChanged | InitEvent:880 | 엔드포인트 호출 없음. 동작 확인 필요 |
| chkALL | CheckedChanged | chkAll_CheckedChanged | InitEvent:881 | InitSpread_2 > GetSpdTitle |
| spdMain | CellDoubleClick | SpdMain_CellDoubleClick | InitEvent:884 | 엔드포인트 호출 없음. 동작 확인 필요 |
| spdMain | TopChange | SpdMain_TopChange | InitEvent:886 | 엔드포인트 호출 없음. 동작 확인 필요 |

## 5. Grid 구성 방식

구성 방식: `HYBRID: META(프레임워크) + DB루프(코드) (+코드 표시/라벨 변경)`

| 단계 | 메서드:줄 | 내용 |
|---|---|---|
| 시트 생성 | CreateSpread:541 | AddSheet MODEL, 인자 3 ¦ 1 ¦ 35 |
| 고정 컬럼(메타) | InitSpread_2:563 SetSheetHeaderColumn2, InitSpread:620 SetSheetHeaderColumn, cboBucketType_SelectedIndexChanged:1036 SetSheetHeaderColumn2 | SCM_MST_SHEET_COLUMNS 기준, 헤더 3행 |
| 날짜 컬럼(DB 루프) | InitSpreadDateColumnISO:747, InitSpreadDateColumnNotISO:823 | GetSpdTitle 결과 행마다 AddNumColumn |
| 표시 변경 | InitSpread:632~638 | division 앞 2자리 EE 여부로 ORIGIN_DIVISION_ID, ELECTRODE_TYPE 표시 |
| 표시 변경 | SetSpreadColumn:1175~1211 | Bucket(DAILY, WEEKLY, WEEKLY_ISO, MONTHLY)과 chkSum으로 날짜, 합계 컬럼 표시 |
| 표시 변경 | SetColumnModelVisible:2314, 2317 | _operation_group A → 표시, P → 숨김. 대상 컬럼 확인 필요 |

### 5-1. division별 차이 (grid_effective 기준 표시 컬럼 수)

| 시트 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC |
|---|---:|---:|
| MODEL | 10 | 12 |
| LINE | 12 | 12 |

MODEL 차이 2컬럼은 ORIGIN_DIVISION_ID, ELECTRODE_TYPE임. EE 계열에서만 표시함. LINE 시트는 메타에만 정의되고 코드에서 참조하지 않음.

## 6. 확인 필요 항목

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | GetSpdTitle(2518)에서 ISO, 비ISO SP 선택 조건 | 같은 줄에 2건 추출됨 |
| 2 | FindData_Line(1498) 호출 경로 | 진입점 미연결. chkSum_CheckedChanged:1095에서 spdLine, siLine 이름을 쓰나 controls.csv 50건에 spdLine 없음 |
| 3 | GetDivision(2441), SetChangedPeriod(2456, 2460) 호출 경로 | 진입점 미연결 |
| 4 | dtElectrodeType 필드(301)의 LookupCommon 코드값과 호출 시점 | 진입점 미연결 |
| 5 | PERIOD_{p:value}, PERIOD2_{p:value} 코드값과 결과 컬럼 FROM_VALUE, TO_VALUE 출처 테이블 | DB 보강 없음 |
| 6 | InitUOM(461~466)이 읽는 CODE, NAME 데이터 출처 | meta_reads.csv에 receiver r1, r2만 있음 |
| 7 | btnItemId_Click, clbPlantSite_SelectedIndexChanged, cboVersion_SelectedIndexChanged, clbUOM_SelectedIndexChanged, SpdMain_CellDoubleClick, SpdMain_TopChange 동작 | 엔드포인트 호출 추출 0건 |
| 8 | SetColumnModelVisible 대상 컬럼 | grid_code.csv field 빈값 |
| 9 | SCM_MST_SHEET_MEASURE MEASURE 행 이름(LINE 3건, MODEL 4건) | dbmeta_dbo_SCM_MST_SHEET_MEASURE.csv 확인 필요 |
| 10 | chkGap, chkALL, chkSum이 Designer에서 Visible false인데 chkSum 값이 합계 컬럼 표시를 정함 | props.csv 623, 701, 739줄 |

=== FILE: analysis.md ===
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

=== FILE: source_links.md ===
# SCP0017 소스 링크

기준 폴더: `06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan\`
cs = SCP0017_WaterfallProductionPlan.cs, Designer = SCP0017_WaterfallProductionPlan.Designer.cs

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| cs | 필드 dtElectrodeType | 301 | biz:CommonData.CommonDataList [code=LookupCommon] |
| cs | SetQueryInfoGetModel | 1381 | SCP.SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL |
| cs | FindData_Line | 1498 | SCP.SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL |
| cs | GetDivision | 2441 | SCM.SCM0001_GET_DIVISION |
| cs | SetChangedPeriod | 2456 | biz:CommonData.CommonDataList [code=PERIOD_{p:value}] |
| cs | SetChangedPeriod | 2460 | biz:CommonData.CommonDataList [code=PERIOD2_{p:value}] |
| cs | GetSpdTitle | 2518 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO |
| cs | GetSpdTitle | 2518 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |

## 2. 주석 처리된 호출

| 파일 | 줄 | 내용 |
|---|---:|---|
| cs | 1225 | DM.DM0003_GET_BUCKET_TYPE_CODE 주석 처리됨 |
| cs | 2495 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN 주석 처리됨 |
| cs | 2532 | SCP.GET_DATE_RANGE_1MONTH 주석 처리됨 |
| cs | 2537 | SCP.SCM0001_GET_SCP_PERIOD 주석 처리됨 |

## 3. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| cs | .ctor | 411 | this.Load += Form_Load |
| cs | InitEvent | 870 | btnMeasure.Click += btnMeasure_Click |
| cs | InitEvent | 871 | btnItemId.Click += btnItemId_Click |
| cs | InitEvent | 872 | btnColumn.Click += btnColumn_Click |
| cs | InitEvent | 874 | cboDivision.SelectedIndexChanged += cboDivision_SelectedIndexChanged |
| cs | InitEvent | 875 | cboOperationGroup.SelectedIndexChanged += cboOperationGroup_SelectedIndexChanged |
| cs | InitEvent | 876 | clbPlantSite.SelectedIndexChanged += clbPlantSite_SelectedIndexChanged |
| cs | InitEvent | 877 | clbVersion.SelectedIndexChanged += cboVersion_SelectedIndexChanged |
| cs | InitEvent | 878 | cboBucketType.SelectedIndexChanged += cboBucketType_SelectedIndexChanged |
| cs | InitEvent | 879 | chkSum.CheckedChanged += chkSum_CheckedChanged |
| cs | InitEvent | 880 | clbUOM.SelectedIndexChanged += clbUOM_SelectedIndexChanged |
| cs | InitEvent | 881 | chkALL.CheckedChanged += chkAll_CheckedChanged |
| cs | InitEvent | 884 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| cs | InitEvent | 886 | spdMain.TopChange += SpdMain_TopChange |

## 4. Grid 구성 코드

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| cs | CreateSpread | 541 | AddSheet MODEL |
| cs | CreateSpread | 542, 548 | GetSheetInfo, ChangeSheet |
| cs | InitSpread_2 | 559 | InitSheet |
| cs | InitSpread_2 | 561 | GetSpdTitle 호출 |
| cs | InitSpread_2 | 563 | SetSheetHeaderColumn2(헤더 3행, chkAll, MEASURE_NAME) |
| cs | InitSpread_2 | 565, 567 | InitSpreadDateColumn, SetSpreadColumn |
| cs | InitSpread | 580 | GetSpdTitle 호출 |
| cs | InitSpread | 620 | SetSheetHeaderColumn(헤더 3행), 조건 SheetName == "MODEL" |
| cs | InitSpread | 622, 624 | InitSpreadDateColumn, SetSpreadColumn |
| cs | InitSpread | 632, 633 | EE 외 division: ORIGIN_DIVISION_ID, ELECTRODE_TYPE 숨김 |
| cs | InitSpread | 637, 638 | EE division: ORIGIN_DIVISION_ID, ELECTRODE_TYPE 표시 |
| cs | InitSpreadDateColumn | 708, 712 | WEEKLY_ISO면 ISO 메서드, 그 외 NotISO 메서드 |
| cs | InitSpreadDateColumnISO | 747 | AddNumColumn, 폭 100 |
| cs | InitSpreadDateColumnISO | 753~755 | 헤더 0행 MMDD_LABEL_NAME, 1행 COLUMN_LABEL_NAME, 2행 "SUM" |
| cs | InitSpreadDateColumnNotISO | 823 | AddNumColumn, 폭 70 |
| cs | InitSpreadDateColumnNotISO | 827 | SAT 파랑, SUN 빨강 ForeColor |
| cs | InitSpreadDateColumnNotISO | 834~864 | LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME 헤더 병합, "SUM" |
| cs | cboBucketType_SelectedIndexChanged | 1033~1048 | GetSpdTitle, SetSheetHeaderColumn2, InitSpreadDateColumn, SetSpreadColumn |
| cs | chkSum_CheckedChanged | 1091~1101 | SetSpreadColumn(siMain, siLine) |
| cs | SetSpreadColumn | 1175~1211 | Bucket별 컬럼 Visible |
| cs | InitSpreadMain | 1327 | ChangeSheet |
| cs | AfterFindDataModel | 1349 | 조회 행 0 초과 시 SetSpreadColumn |
| cs | FindData_Line | 1535 | SetSpreadColumn(siLine) |
| cs | SetColumnModelVisible | 2314, 2317 | _operation_group A 표시, P 숨김 |
| Designer | InitializeComponent | 1218~1221 | 헤더 정렬 General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced |

## 5. 데이터 컬럼 읽기

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| cs | InitUOM | 461, 462 | r1["CODE"], r1["NAME"] |
| cs | InitUOM | 465, 466 | r2["CODE"], r2["NAME"] |
| cs | CalculateSum | 1757, 2115 | dr["measure"] |
| cs | SetChangedPeriod | 2451 | GetCheckedListValue |
| cs | SetChangedPeriod | 2467, 2468 | dt.Rows[0]["FROM_VALUE"], ["TO_VALUE"] |
| cs | getDivision 외 | 68, 82, 96, 166, 180, 185, 260 | GetCheckedListValue(getDivision, getOperationGroup, getPlantSite, getVersion, getLine 2건, getUOM) |

=== FILE: web_components.md ===
# SCP0017 화면 컴포넌트 매핑

## 1. 조회조건 컨트롤 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 후보 |
|---|---|---|---|---|
| cboDivision | UsrCombo | Division* | 193x20 | Wijmo ComboBox, 필수 |
| cboOperationGroup | UsrCombo | Operation Group* | 155x20 | Wijmo ComboBox, 필수 |
| clbPlantSite | UsrCheckedList | Plant Site | 184x21 | Wijmo MultiSelect |
| clbVersion | UsrCheckedList | Version* | 192x21 | Wijmo MultiSelect, 필수 |
| txtNickName | TextBox | Nick Name | 116x25 | input text |
| dCalendar | UsrDateRangePicker3 | Period* | 210x22 | 기간 선택(From, To), 필수 |
| cboBucketType | UsrCombo | Bucket | 198x20 | Wijmo ComboBox. 값 DAILY, WEEKLY, WEEKLY_ISO, MONTHLY(코드 분기 기준) |
| cboElectrode | UsrCheckedList | Electrode | 147x21 | Wijmo MultiSelect |
| clbLine | UsrCheckedList2 | Line  | 157x21 | Wijmo MultiSelect |
| txtModelId | UsrMultiLineEditor | Model | 141x21 | 여러 줄 입력 |
| txtItemId | UsrMultiLineEditor | Material | 252x21 | 여러 줄 입력 |
| btnItemId | UsrButton | 라벨 없음(layoutControlItem2) | 39x25 | 버튼. 동작 확인 필요 |
| btnMeasure | UsrButton | layoutControlItem10(LayoutControlItem14 Text 원문) | 39x25 | 버튼 |
| btnColumn | UsrButton | 확인 필요 | 39x25 | 버튼 |
| clbUOM | UsrCheckedList | 확인 필요(lciUOM) | 60x21 | Wijmo MultiSelect |
| chkGap | UsrCheckBox | Gap | 47x20 | Designer Visible false, Checked true |
| chkALL | UsrCheckBox | ALL | 51x20 | Designer Visible false |
| chkSum | UsrCheckBox | Sum | 54x20 | Designer Visible false, Checked true |
| usrButton1 | UsrButton | 없음 | 75x23 | 부모 없음. 사용 확인 필요 |

btnColumn, clbUOM, chkGap, chkALL, chkSum과 layoutControlItem4, layoutControlItem10, layoutControlItem12, layoutControlItem6, lciUOM 연결은 props.csv 잘린 구간이라 확인 필요.

## 2. 화면 배치

| 영역 | 컨트롤 | 속성 |
|---|---|---|
| 상단 조회조건 | usrConditionPanel1 | Dock Top, 1584x81, HidePanel |
| 조회조건 내부 | usrLayoutControl2 | Dock Fill, 1584x81. layoutControlGroup2 1584x88 |
| 본문 | spdMain | 부모 this. Dock 값 확인 필요 |

SplitContainer는 controls.csv 50건 중 0건임. 상/하, 좌/우 분할 없음. 조회조건 영역은 항목 높이 29 기준 2줄(emptySpaceItem 높이 58)임.

## 3. 시트별 Grid 컬럼

### 3-1. MODEL (META+코드연결)

헤더 3행(SetSheetHeaderColumn 인자 3). 고정 컬럼 뒤에 날짜 컬럼을 붙임.

| 컬럼 | 라벨 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC |
|---|---|---|---|
| DIVISION_ID | Div | 기본 | 기본 |
| ORIGIN_DIVISION_ID | Origin Div | 기본 → 숨김(InitSpread:632) | 기본 → 표시(InitSpread:637) |
| ELECTRODE_TYPE | Electrode Type | 기본 → 숨김(InitSpread:633) | 기본 → 표시(InitSpread:638) |
| VERSION_NO | Version | 기본 | 기본 |
| OPERATION_GROUP_NAME | Operation Group | 기본 | 기본 |
| SCM_SITE_DESCRIPTION | Plant Site | 기본 | 기본 |
| LINE_ID | Line | 기본 | 기본 |
| MODEL_ID | Model | 기본 | 기본 |
| ITEM_ID | Material | 기본 | 기본 |
| NICK_NAME | Nick Name | 기본 | 기본 |
| UOM | Unit | 기본 | 기본 |
| MEASURE_NAME | Measure | 필수 | 필수 |
| CELL_NICKNAME | Cell Nickname | 선택 | 선택 |
| PRODUCT_LEVEL1 | Product Level1 | 선택 | 선택 |
| PRODUCT_LEVEL2 | Product Level2 | 선택 | 선택 |
| PRODUCT_LEVEL3 | Product Level3 | 선택 | 선택 |
| BOH, DIVISION_NAME, FROM_YYYYMMDD, KEY_IDX, MEASURE, OPERATION_GROUP, OPERATION_ID, SCM_SITE_ID, TO_YYYYMMDD | 원문 라벨 | 숨김 9건 | 숨김 9건 |

컬럼 순서는 grid_effective.csv 알파벳 순이라 실제 순서는 SCM_MST_SHEET_COLUMNS SORT_ORDER_NO 확인 필요. 표시 컬럼 수 EE 외 10, EE 12.

날짜 컬럼(DB 루프):

| 구분 | 메서드:줄 | 헤더 0행 | 헤더 1행 | 헤더 2행 | 폭 |
|---|---|---|---|---|---:|
| WEEKLY_ISO | InitSpreadDateColumnISO:747~755 | MMDD_LABEL_NAME | COLUMN_LABEL_NAME | "SUM" | 100 |
| 그 외 Bucket | InitSpreadDateColumnNotISO:823~864 | LARGE_CLASS_LABEL_NAME 병합 | SMALL_CLASS_LABEL_NAME 병합 | "SUM" | 70 |

NotISO 날짜 컬럼은 DAY_CODE SAT 파랑, SUN 빨강 글자색임. COLUMN_NAME에 "B_"가 1번째 자리 뒤에 있는 행은 AddNumColumn 분기에서 빠짐. 그 행 처리 확인 필요.

Bucket별 날짜, 합계 컬럼 표시(SetSpreadColumn):

| Bucket | 줄 | 조건 | Visible |
|---|---:|---|---|
| DAILY | 1175 | isDaily 또는 isWeekly | true |
| DAILY | 1180 | isMonthly 또는 isWeekly | chkSum.Checked |
| WEEKLY | 1189 | isDaily | false |
| WEEKLY | 1193 | isWeekly | true |
| WEEKLY | 1198 | isMonthly | chkSum.Checked |
| WEEKLY_ISO | 1205 | 전체 | isWeeklyISO |
| MONTHLY | 1211 | 전체 | isMonthly |

DAILY 1175, 1180줄 조건에 isWeekly가 겹침. 적용 순서 확인 필요.

### 3-2. LINE (메타 정의만, 코드 미참조)

| 컬럼 | 라벨 | 전 division |
|---|---|---|
| DIVISION_ID | Div | 기본 |
| ORIGIN_DIVISION_ID | Origin Div | 기본 |
| ELECTRODE_TYPE | Electrode Type | 기본 |
| OPERATION_GROUP_NAME | Operation Group | 기본 |
| OPERATION_ID | Operation | 기본 |
| SCM_SITE_DESCRIPTION | Plant Site | 기본 |
| LINE_ID | Line | 기본 |
| MODEL_ID | Model | 기본 |
| ITEM_ID | Material | 기본 |
| NICK_NAME | Nick Name | 기본 |
| UOM | Unit | 기본 |
| MEASURE_NAME | Measure | 기본 |
| DIVISION_NAME, LINE_NAME, MEASURE, OPERATION_GROUP, SCM_SITE_ID, VERSION_NO | 원문 라벨 | 숨김 6건 |

표시 컬럼 수 14개 division 12건 동일. 코드에서 LINE 시트를 AddSheet 하지 않음.

## 4. 시트 연결 규칙

| 시트 | 규칙 | 근거 |
|---|---|---|
| MODEL | META+코드연결 | CreateSpread:541 AddSheet MODEL, InitSpread:620 조건 SheetName == "MODEL" |
| LINE | 메타 정의만, 코드 미참조 | SCM_MST_SHEET_COLUMNS LINE 12/0, SCM_MST_SHEET_MEASURE LINE 3/0. 코드 시트 생성 0건 |

chkSum_CheckedChanged:1095, 1101과 FindData_Line:1535가 siLine을 쓰지만 spdLine 컨트롤은 controls.csv에 없음. LINE 시트 사용 여부 확인 필요.

=== FILE: oracle_migration.md ===
# SCP0017 Oracle 전환 분석

## 1. 호출 SP 인벤토리

| SP | 호출 위치 | 진입 | 참조 테이블·뷰 | 임시표 | 함수·기타 |
|---|---|---|---|---|---|
| SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL | SetQueryInfoGetModel:1381 | FindButton | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_TITLESET_USER, SCM_MST_SHEET_COLUMNS, SCM_MST_SHEET_MEASURE, SCM_MST_ITEM_SN, SCP_MST_FINAL_ITEM, SCM_SYS_CALENDAR_M, SCP_ANL_PRODUCTION_PLAN_C, SCM_MST_DIVISION, SCM_DNM_PRODUCT_RESULT_V, SCM_MST_SITE, SCP_MST_ITEM_CELL_CF (13개) | #TBLDYNAMICPIVOT_SCP0017_ 접두 18개 | FN_GET_DIVISION_DIV, FN_GET_DIVISION_NAME, FN_GET_ITEM_PROD_OP, FN_GET_ITEM_LIKE_CONDITION, STRING_SPLIT, 동적 SQL, UPDATE A |
| SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL | FindData_Line:1498 | 진입점 미연결 | SCM_MST_TITLESET_USER, SCM_MST_SHEET_MEASURE, SCP_ANL_PRODUCTION_PLAN_C, SCM_SYS_CALENDAR_M | #TBLDYNAMICPIVOT_SCP0017_02 | 동적 SQL |
| SCM0001_GET_DIVISION | GetDivision:2441 | 진입점 미연결 | SCM_MST_DIVISION | 없음 | 없음 |
| SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | GetSpdTitle:2518 | Form_Load 외 6개 이벤트 | SCM_SYS_CALENDAR_M | #T_M, #T_W, #T_D, #T_WHOLE | 없음 |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GetSpdTitle:2518 | Form_Load 외 6개 이벤트 | SCM_SYS_CALENDAR_M | 없음 | 없음 |

EXEC 체인: 5개 SP 각각 자기 자신 EXEC만 추출됨. 다른 SP 호출 0건.

MODEL SP 임시표 18개: COLUMN_ALL, COLUMN, UOM, CELL_TYPE_GROUP, NICKITEM, PRE, FINAL_ITEM, RAW, STD, STD_PLAN, STD_RESULT_TEMP, STD_RESULT, STD_TEMP, RAW_PLAN_1, RAW_PLAN_2, GAP, RAW_ALL, RAW_ALL_UOM.

## 2. 공통코드 분기

| 호출 | code | 처리 SP | 테이블 |
|---|---|---|---|
| biz:CommonData.CommonDataList | LookupCommon | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| biz:CommonData.CommonDataList | PERIOD_{p:value} | 확인 필요 | 확인 필요. 결과 컬럼 FROM_VALUE, TO_VALUE |
| biz:CommonData.CommonDataList | PERIOD2_{p:value} | 확인 필요 | 확인 필요. 결과 컬럼 FROM_VALUE, TO_VALUE |

LookupCommon의 LOOKUP 코드값(dtElectrodeType 용)은 Fact Pack에 없음. 확인 필요.

## 3. FoxQuery 미등록, 직접 호출 SP

FoxQuery 키 5건 상태 MATCH. 미등록 0건. 직접 SQL 호출 0건.
주석 처리됨 4건(DM.DM0003_GET_BUCKET_TYPE_CODE, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN 2495줄, SCP.GET_DATE_RANGE_1MONTH, SCP.SCM0001_GET_SCP_PERIOD)은 전환 대상에서 제외함.

## 4. Oracle 전환 확인 포인트

| 번호 | SP | 항목 | 내용 |
|---:|---|---|---|
| 1 | SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL | STRING_SPLIT | MSSQL 함수. CLAUDE.md 금지 ⑩ 대상. Oracle 분리 방식으로 바꿈 |
| 2 | SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL | 임시표 18개 | # 임시표 CREATE, INSERT, DELETE 사용. GTT 또는 WITH 절로 바꿈 |
| 3 | SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL | UPDATE A | 별칭 UPDATE 형태. 원문 FROM 조인 여부 확인 필요. Oracle은 UPDATE ... FROM 미지원 |
| 4 | SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL, SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL | 동적 SQL | 동적 피벗(TBLDYNAMICPIVOT). 날짜 컬럼 수가 기간과 Bucket으로 늘어남. Oracle 컬럼 1000개 한도(ORA-01792) 점검 대상 |
| 5 | SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL | 함수 4개 | FN_GET_DIVISION_DIV, FN_GET_DIVISION_NAME, FN_GET_ITEM_PROD_OP, FN_GET_ITEM_LIKE_CONDITION Oracle 존재 여부 확인 필요 |
| 6 | SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL | 뷰 | SCM_DNM_PRODUCT_RESULT_V Oracle 존재 여부 확인 필요 |
| 7 | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | 임시표 4개 | #T_M, #T_W, #T_D, #T_WHOLE. #T_WHOLE은 CREATE 후 INSERT |
| 8 | SCP0009_GET_SHEET_CALENDAR_3SPAN | 단일 SELECT | SCM_SYS_CALENDAR_M 1개 |
| 9 | SCM0001_GET_DIVISION | 단일 SELECT | SCM_MST_DIVISION 1개 |
| 10 | SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL | 사용 여부 | 화면 진입점 미연결. 전환 범위 결정 필요 |

## 5. 난이도 (추출 객체 수 기준)

| SP | 테이블·뷰 | 임시표 | 함수 | 동적 SQL | MSSQL 전용 키워드 | 난이도 |
|---|---:|---:|---:|---|---|---|
| SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL | 13 | 18 | 4 | 있음 | STRING_SPLIT | 상 |
| SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL | 4 | 1 | 0 | 있음 | 추출 0건 | 중 |
| SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | 1 | 4 | 0 | 없음 | 추출 0건 | 중 |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | 1 | 0 | 0 | 없음 | 추출 0건 | 하 |
| SCM0001_GET_DIVISION | 1 | 0 | 0 | 없음 | 추출 0건 | 하 |

SP 본문 키워드(DATEADD, ISNULL 등) 검사는 Fact Pack 범위 밖임. 본문 확인 필요.

=== FILE: tobe_design.md ===
# SCP0017 TO-BE 설계 기초

## 1. 조회조건

| 순서 | 라벨 | AS-IS 컨트롤 | 입력 형태 | 필수 | 연관 이벤트 |
|---:|---|---|---|---|---|
| 1 | Division* | cboDivision | 단일 선택 | Y | cboDivision_SelectedIndexChanged → Grid 재구성 |
| 2 | Operation Group* | cboOperationGroup | 단일 선택 | Y | cboOperationGroup_SelectedIndexChanged → Grid 재구성 |
| 3 | Plant Site | clbPlantSite | 다중 선택 | N | clbPlantSite_SelectedIndexChanged, 동작 확인 필요 |
| 4 | Version* | clbVersion | 다중 선택 | Y | cboVersion_SelectedIndexChanged, 동작 확인 필요 |
| 5 | Nick Name | txtNickName | 텍스트 | N | 없음 |
| 6 | Period* | dCalendar | 기간 | Y | 없음 |
| 7 | Bucket | cboBucketType | 단일 선택 | N | cboBucketType_SelectedIndexChanged → 날짜 컬럼 재구성 |
| 8 | Electrode | cboElectrode | 다중 선택 | N | 없음. 코드 출처 LookupCommon 확인 필요 |
| 9 | Line  | clbLine | 다중 선택 | N | 없음 |
| 10 | Model | txtModelId | 여러 줄 | N | 없음 |
| 11 | Material | txtItemId | 여러 줄 | N | btnItemId_Click, 동작 확인 필요 |
| 12 | UOM 라벨 확인 필요 | clbUOM | 다중 선택 | 확인 필요 | clbUOM_SelectedIndexChanged, 동작 확인 필요 |
| 숨김 | Gap, ALL, Sum | chkGap, chkALL, chkSum | 체크 | N | Designer Visible false. chkSum은 합계 컬럼 표시를 정함 |

표시 순서는 Designer 좌표가 Fact Pack에 없어 확인 필요. 필수 여부는 라벨 끝 '*' 기준임.

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | 호출 SP | TO-BE API 후보 |
|---|---|---|---|
| 화면 열기 | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO 또는 SCP0009_GET_SHEET_CALENDAR_3SPAN | 날짜 헤더 조회 API 1개 |
| 조회 | FindButton > FindData_Model > SetQueryInfoGetModel | SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL | MODEL 조회 API |
| Division, Operation Group 변경 | InitSpread > GetSpdTitle | SCP0009 계열 | 날짜 헤더 조회 API 재사용 |
| Bucket 변경, ALL 체크 | InitSpread_2 > GetSpdTitle | SCP0009 계열 | 날짜 헤더 조회 API 재사용 |
| btnMeasure, btnColumn 클릭 | InitSpread > GetSpdTitle | SCP0009 계열 | 날짜 헤더 조회 API 재사용. 버튼 목적 확인 필요 |
| Sum 체크 | chkSum_CheckedChanged > SetSpreadColumn | 없음 | FE 컬럼 표시 처리 |
| Division 목록 | GetDivision(진입점 미연결) | SCM0001_GET_DIVISION | 콤보 메타로 대체 여부 확인 필요 |
| 기간 기본값 | SetChangedPeriod(진입점 미연결) | CommonDataList PERIOD_, PERIOD2_ | 기간 기본값 API 또는 공통코드, 확인 필요 |
| LINE 조회 | FindData_Line(진입점 미연결) | SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL | 전환 범위 결정 필요 |
| Grid 더블클릭, 스크롤 | SpdMain_CellDoubleClick, SpdMain_TopChange | 추출 0건 | 동작 확인 필요 |

저장 액션은 없음.

## 3. division별 Grid 변형 요약

| 시트 | EE 외 8개 division | EE 계열 6개 division | 차이 |
|---|---:|---:|---|
| MODEL | 10 | 12 | ORIGIN_DIVISION_ID, ELECTRODE_TYPE 표시(InitSpread:632~638) |
| LINE | 12 | 12 | 없음. 코드 미참조 |

MODEL 선택 컬럼 4개(CELL_NICKNAME, PRODUCT_LEVEL1, PRODUCT_LEVEL2, PRODUCT_LEVEL3)는 전 division 공통임. Operation Group A, P 값으로 SetColumnModelVisible(2314, 2317)이 컬럼 표시를 바꿈. 대상 컬럼 확인 필요.

## 4. 권한(C/R/U/D) 관련 사실

| 메타 테이블 | 행 수 |
|---|---:|
| TB_FX_GroupMenuAuth | 13 |
| TB_FX_MenuItemInfo | 1 |
| TB_FX_ProgramInfo | 1 |
| TB_FX_Favorite | 12 |
| TB_FX_SearchCondition | 274 |

그룹별 C/R/U/D 플래그 값은 dbmeta_dbo_TB_FX_GroupMenuAuth.csv 확인 필요. 화면 코드에 저장 호출이 없어 R 권한 외 사용처 추출 0건임.

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | GetSpdTitle ISO, 비ISO SP 선택 조건 |
| 2 | LINE 시트와 SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL 전환 여부 |
| 3 | btnMeasure, btnColumn, btnItemId 버튼 목적과 팝업 여부 |
| 4 | 숨김 체크박스 chkGap, chkALL, chkSum의 TO-BE 노출 여부 |
| 5 | SCM_MST_SHEET_MEASURE MODEL 4건, LINE 3건 MEASURE 값 |
| 6 | PERIOD_, PERIOD2_ 공통코드 값과 기간 기본값 규칙 |
| 7 | 동적 피벗 날짜 컬럼 최대 건수(기간, Bucket 조합)와 Oracle 1000 컬럼 한도 |
| 8 | TB_FX_SearchCondition 274행의 조회조건 저장 항목 |

=== FILE: analysis.md ===
# SCP0098 AS-IS 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0098 |
| 도메인 | SCP |
| 메인 클래스 | SCP0098_CAPAReprotSmall |
| 폼 Text 원문 | "Production Plan Line" (Designer.cs:1025) |
| 팝업 클래스 | SCP0098_CopySelect_Popup (Designer Text "Select Copy Type") |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.csproj |
| Grid | spdMain 1개, 시트 CAPA_SMALL |

### 1-1. 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.cs | 4201 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\SCP0098_CAPAReprotSmall.Designer.cs | 1105 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\POPUP\SCP0098_CopySelect_Popup.cs | 146 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\POPUP\SCP0098_CopySelect_Popup.Designer.cs | 114 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\Properties\AssemblyInfo.cs | 34 |
| shared | 없음 | |
| legacy | 없음 (CSV 19행, 30행, 21행 전부 variant=current) | |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)

| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 |
|---|---|---:|---|---|
| Form_Load (this.Load) | Form_Load > InitControls > SetChangedControl | 1874 | `biz:CommonData.CommonDataList [code=PlantByDivisionOperation]` | BIZ_MATCH |
| Form_Load | Form_Load > InitControls > SetChangedControl | 1883 | `biz:CommonData.CommonDataList [code=DATE_WEEKLY]` | BIZ_MATCH |
| Form_Load | Form_Load > InitControls > SetChangedControl | 1890 | `biz:CommonData.CommonDataList [code=LineByOperation]` | BIZ_MATCH |
| Form_Load | Form_Load > InitControls > GetLastRange | 3075 | `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | MATCH |
| Form_Load | Form_Load > InitControls > GetDayRange | 3095 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | MATCH |
| Form_Load | Form_Load > CreateSpread > InitSpread > SetSpreadInit > GetSpdTitle | 3040 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | MATCH |
| Form_Load | Form_Load > GetSpdTitle2 | 3363 | `SCM.SCM_SYS_GET_SPREAD_TITLE` | MATCH |
| CboDivision_SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | 1874, 1883, 1890 | `biz:CommonData.CommonDataList` (PlantByDivisionOperation, DATE_WEEKLY, LineByOperation) | BIZ_MATCH |
| CboDivision_SelectedIndexChanged | CboDivision_SelectedIndexChanged > GetLastRange | 3075 | `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | MATCH |
| FindButton | FindButton > FindData_Main | 702 | `SCP.SCP0098_GET_CAPA_MobilityIT` | MATCH |
| FindButton | FindButton > FindData_Main > InitSpread > SetSpreadInit > GetSpdTitle | 3040 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | MATCH |
| SaveButton | SaveButton > SaveDataFull | 2219 | `SCP.SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE` | MATCH |
| SaveButton | SaveButton > SaveDataFull | 2275 | `SCP.SCP0098_SAVE_SCP_CAPA` | MATCH |
| SaveButton | SaveButton > SaveDataFull | 2332 | `SCP.SCP0098_SAVE_SCP_CAPA_WORK` | MATCH |
| SaveButton | SaveButton > SaveDataFull > FindData_Main | 702 | `SCP.SCP0098_GET_CAPA_MobilityIT` | MATCH |
| SaveButton | SaveButton > SaveDataFull > FindData_Main > InitSpread > SetSpreadInit > GetSpdTitle | 3040 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | MATCH |
| btnCopyData_Click | btnCopyData_Click | 3762 | `biz:AppService.GeneralRunProcedureCustomTable [procedure=SCP0098_COPY_MONTH_WEEK]` | BIZ_MATCH |
| btnCopyData_Click | btnCopyData_Click | 3762 | `SCP\Master\SCP0098_CAPAReprotSmall#SCP0098_COPY_MONTH_WEEK` | MATCH |
| btnCopyData_Click | btnCopyData_Click > SCM_SYS_LOG_BATCH | 3336 | `SCP.PR_SCM_SYS_LOG_BATCH` | MATCH |
| btnCopyData_Click | btnCopyData_Click > FindData_Main | 702 | `SCP.SCP0098_GET_CAPA_MobilityIT` | MATCH |
| btnCopyData_Click | btnCopyData_Click > FindData_Main > InitSpread > SetSpreadInit > GetSpdTitle | 3040 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | MATCH |
| BtnMeasure_Click | BtnMeasure_Click > InitSpread > SetSpreadInit > GetSpdTitle | 3040 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | MATCH |
| cboBucketType_SelectedIndexChanged | cboBucketType_SelectedIndexChanged > InitSpread > SetSpreadInit > GetSpdTitle | 3040 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | MATCH |

저장 흐름은 SaveDataFull 안에서 줄 순서 2219 → 2275 → 2332 로 SP 3개를 부른 뒤 FindData_Main 으로 재조회함.
Copy Data 흐름은 팝업(select_popup.Text "Copy Type", 3733줄) → SCP0098_COPY_MONTH_WEEK 실행(3762줄) → 결과 result_code(3766), err_code(3773), err_message(3775) 확인 → 로그 기록 → 재조회 순임.

### 2-1. 진입점 미연결 (현행 호출 경로 없음)

| 메서드 | 줄 | 엔드포인트 |
|---|---:|---|
| <field:dtElectrodeType> | 52 | `biz:CommonData.CommonDataList [code=LookupCommon]` |
| SaveData_CAPA | 2764 | `SCP.SCP0098_SAVE_SCP_CAPA` |
| SaveData_CAPA_PRODUCT_RATE | 2832 | `SCP.SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE` |
| SaveData_CAPA_PRODUCT_RATE_OLD | 2900 | `SCP.SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE` |
| SaveData_CAPA_WORK | 2969 | `SCP.SCP0098_SAVE_SCP_CAPA_WORK` |

## 3. 엔드포인트 전체 (12종)

| 엔드포인트 | 상태 | 호출 수 | SP | 참조 테이블 (SP 내부 EXEC 포함) |
|---|---|---:|---|---|
| `biz:CommonData.CommonDataList` | BIZ_MATCH | 4 (code 4종) | UP_FX_GetCommonDataList | code 분기별 테이블은 oracle_migration.md 2장 |
| `SCP.SCP0098_GET_CAPA_MobilityIT` | MATCH | 1 | SCP0098_GET_CAPA_MobilityIT | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_ITEM_M_SN, SCM_LINE_HIERARCHY_V_SN, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_MST_TITLESET_USER, SCM_MST_SHEET_MEASURE, SCP_MST_CAPA_WORK, SCM_SYS_CALENDAR_M, SCP_MST_CAPA, SCM_MST_FACTORY_SN, 임시 테이블 23개, 동적 SQL |
| `SCP.SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE` | MATCH | 3 | SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE | MERGE SCP_MST_CAPA_WORK, EXEC PR_SCM_SYS_LOG_BATCH |
| `SCP.SCP0098_SAVE_SCP_CAPA` | MATCH | 2 | SCP0098_SAVE_SCP_CAPA | MERGE SCP_MST_CAPA, EXEC PR_SCM_SYS_LOG_BATCH |
| `SCP.SCP0098_SAVE_SCP_CAPA_WORK` | MATCH | 2 | SCP0098_SAVE_SCP_CAPA_WORK | MERGE SCP_MST_CAPA_WORK, EXEC PR_SCM_SYS_LOG_BATCH |
| `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | MATCH | 1 | SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M |
| `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | MATCH | 1 | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | SCM_MST_DIVISION |
| `SCP.SCM0001_GET_SCP_DAY_PERIOD` | MATCH | 1 | SCM0001_GET_SCP_DAY_PERIOD | SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL, FN_MULTY_TIME, FN_WEEKOFDAY_DATE |
| `SCP.PR_SCM_SYS_LOG_BATCH` | MATCH | 1 | PR_SCM_SYS_LOG_BATCH | INSERT SCM_SYS_LOG_BATCH |
| `SCM.SCM_SYS_GET_SPREAD_TITLE` | MATCH | 1 | SCM_SYS_GET_SPREAD_TITLE | SCM_MST_TITLESET_USER, SCM_MST_SHEET_COLUMNS |
| `biz:AppService.GeneralRunProcedureCustomTable` | BIZ_MATCH | 1 | procedure=SCP0098_COPY_MONTH_WEEK | DataNoSql.ExcuteProcedure 경유 |
| `SCP\Master\SCP0098_CAPAReprotSmall#SCP0098_COPY_MONTH_WEEK` | MATCH | 1 | SCP0098_COPY_MONTH_WEEK | MERGE SCP_MST_CAPA_WORK, MERGE SCP_MST_CAPA, SCM_SYS_CALENDAR_M, EXEC PR_SCM_SYS_LOG_BATCH_CALL_TRAN |

주석 처리된 호출은 0건임.

## 4. 이벤트 배선

| 파일 | 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|---|
| Popup.Designer.cs | this | Load | MeasureSetForm_Load | InitializeComponent:93 |
| Popup.Designer.cs | this | SizeChanged | MeasureSetForm_SizeChanged | InitializeComponent:94 |
| Popup.cs | rbOpt1 | CheckedChanged | rbOpt1_Click | MeasureSetForm_Load:86 |
| Popup.cs | rbOpt2 | CheckedChanged | rbOpt2_Click | MeasureSetForm_Load:87 |
| Designer.cs | btnInput | Click | btnInput_Click | InitializeComponent:211 |
| Designer.cs | btnCopyData | Click | btnCopyData_Click | InitializeComponent:250 |
| .cs | this | Load | Form_Load | .ctor:162 |
| .cs | dsdmLine | Changed | SpdMain_Changed | Form_Load:176 (+=) |
| .cs | spdMain | CellDoubleClick | SpdMain_CellDoubleClick | InitEvent:390 |
| .cs | spdMain | TopChange | SpdMain_TopChange | InitEvent:392 |
| .cs | spdMain | CellClick | SpdMain_CellClick | InitEvent:393 |
| .cs | cboBucketType | SelectedIndexChanged | cboBucketType_SelectedIndexChanged | InitEvent:395 |
| .cs | btnItemId | Click | btnItemId_Click | InitEvent:396 |
| .cs | cboDivision | SelectedIndexChanged | CboDivision_SelectedIndexChanged | InitEvent:398 |
| .cs | clbPlantSite | SelectedIndexChanged | ClbPlantSite_SelectedIndexChanged | InitEvent:399 |
| .cs | btnMeasure | Click | BtnMeasure_Click | InitEvent:400 |
| .cs | spdMain | ClipboardPasting | SpdMain_ClipboardPasting | InitEvent:402 |
| .cs | spdMain | ClipboardPasted | SpdMain_ClipboardPasted | InitEvent:403 |
| .cs | chkDetail | CheckedChanged | ChkDetail_CheckedChanged | InitEvent:405 |
| .cs | dsdmLine | Changed | SpdMain_Changed | FindData_Main:644 (-=) |
| .cs | dsdmLine | Changed | SpdMain_Changed | FindData_Main:780 (+=) |

- 핸들러 19종, 배선 21건임.
- rbOpt1, rbOpt2 는 CheckedChanged 에 이름이 *_Click 인 핸들러를 연결함.
- FindData_Main 은 644줄에서 SpdMain_Changed 를 떼고 780줄에서 다시 붙임. 조회 중 Changed 이벤트 발생을 막음.
- 엔드포인트 호출이 추출되지 않은 핸들러: btnInput_Click, ClbPlantSite_SelectedIndexChanged, ChkDetail_CheckedChanged, btnItemId_Click, SpdMain_CellDoubleClick, SpdMain_TopChange, SpdMain_CellClick, SpdMain_ClipboardPasting, SpdMain_ClipboardPasted, SpdMain_Changed, MeasureSetForm_SizeChanged. 화면 안 처리 내용 확인 필요.

## 5. Grid 구성 방식

구성 방식: `HYBRID: META(프레임워크) + DB루프(코드) (+코드 표시/라벨 변경)`

| 단계 | 메서드:줄 | 내용 |
|---|---|---|
| 시트 생성 | CreateSpread:247 | AddSheet(spdMain, CAPA_SMALL, CAPA_SMALL, 3, 1, 35) |
| 메타 컬럼 | SetSpreadInit:267 | SetSheetHeaderColumn(spdInfo, 3). SCM_MST_SHEET_COLUMNS 19행, 헤더 3단 |
| 날짜 컬럼 | SetSpreadInit:271 > InitSpreadDateColumn:336 | SCP0009_GET_SHEET_CALENDAR_3SPAN 결과 행마다 AddNumColumn(폭 75). 컬럼명 1번째 이후 위치에 "B_" 가 있으면 추가하지 않음 |
| 주말 색 | InitSpreadDateColumn:340 | DAY_CODE SAT = Blue, SUN = Red |
| 헤더 병합 | InitSpreadDateColumn:348~383 | 0행 LARGE_CLASS_LABEL_NAME, 1행 SMALL_CLASS_LABEL_NAME, "Capa/일" 2행 병합, 2행 "SUM" |
| Tag | SetSpreadInit:279 | string.Format(GetNowMonth(), "월\r\nCapa/일(OEE 반영)"). 대상 객체 확인 필요 |
| Bucket 표시 | SetSpreadColumn:3234~3249 | DAILY: D_ 표시, 텍스트 셀, 오른쪽 정렬 / M_ 표시 / W_ 숨김 / PR_M_ 숨김 |
| Detail 표시 | SetLayout:3202, 3204 | DAILY: D_ 표시 = chkDetail.Checked, M_ 표시 = !isDetail |

### 5-1. division별 차이

- 대상 division 14개: 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC.
- SCM_MST_SHEET_COLUMNS 표시 10/숨김 9, SCM_MST_SHEET_MEASURE 4행. 14개 division 동일함.
- 코드 분기 조건은 cboBucketType 값과 컬럼명 접두어임. division 비교 분기 없음.
- SP 실행 결과 대조 차이 112건(grid_diff.csv). 날짜 컬럼처럼 SP가 만드는 컬럼이 '메타에 없음'으로 잡힘. 행별 내용은 grid_diff.csv 미제공으로 확인 필요.

## 6. 확인 필요 항목

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | SetChangedControl 1874, 1883, 1890 의 code 별 대상 컨트롤 | 엔드포인트만 추출됨 |
| 2 | cboBucketType 값 중 DAILY 외 분기(WEEKLY, MONTHLY 등) 컬럼 표시 규칙 | grid_code.csv 에 DAILY case 만 있음 |
| 3 | AddSheet 인자 3, 1, 35 의 의미 | CreateSpread:247 |
| 4 | SetSpreadInit:279 Tag 대상 | grid_code.csv 대상 미표기 |
| 5 | Form_Load > GetSpdTitle2(SCM_SYS_GET_SPREAD_TITLE) 결과 사용처 | 3363줄 |
| 6 | GetDayOfWeek(4134, 4135) 호출 경로 | meta_reads.csv 만 있음 |
| 7 | SCM_MST_SHEET_MEASURE 4행의 MEASURE 값 | dbmeta CSV 원문 미첨부 |
| 8 | 팝업 rbOpt1, rbOpt2 Text(SetOption option_name 값) | Popup.cs:100, 102 |
| 9 | ExcelButton 팝업 "SELECT Excel Export Option" 의 선택지와 출력 방식 | .cs:547 |
| 10 | 진입점 미연결 메서드 5건 폐기 여부 | 2-1 표 |
| 11 | usrButton1(부모 없음, Text 없음) 사용 여부 | Designer.cs:33, 133 |
| 12 | grid_diff.csv 112건 내역 | 미첨부 |

=== FILE: source_links.md ===
# SCP0098 소스 위치

기준 폴더: `06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0098_CAPAReprotSmall\`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L52) | <field:dtElectrodeType> | 52 | `biz:CommonData.CommonDataList [code=LookupCommon]`, 진입점 미연결 |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L702) | FindData_Main | 702 | `SCP.SCP0098_GET_CAPA_MobilityIT` |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L1874) | SetChangedControl | 1874 | `biz:CommonData.CommonDataList [code=PlantByDivisionOperation]` |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L1883) | SetChangedControl | 1883 | `biz:CommonData.CommonDataList [code=DATE_WEEKLY]` |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L1890) | SetChangedControl | 1890 | `biz:CommonData.CommonDataList [code=LineByOperation]` |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L2219) | SaveDataFull | 2219 | `SCP.SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE` |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L2275) | SaveDataFull | 2275 | `SCP.SCP0098_SAVE_SCP_CAPA` |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L2332) | SaveDataFull | 2332 | `SCP.SCP0098_SAVE_SCP_CAPA_WORK` |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L2764) | SaveData_CAPA | 2764 | `SCP.SCP0098_SAVE_SCP_CAPA`, 진입점 미연결 |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L2832) | SaveData_CAPA_PRODUCT_RATE | 2832 | `SCP.SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE`, 진입점 미연결 |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L2900) | SaveData_CAPA_PRODUCT_RATE_OLD | 2900 | `SCP.SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE`, 진입점 미연결 |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L2969) | SaveData_CAPA_WORK | 2969 | `SCP.SCP0098_SAVE_SCP_CAPA_WORK`, 진입점 미연결 |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L3040) | GetSpdTitle | 3040 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L3075) | GetLastRange | 3075 | `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L3095) | GetDayRange | 3095 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L3336) | SCM_SYS_LOG_BATCH | 3336 | `SCP.PR_SCM_SYS_LOG_BATCH` |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L3363) | GetSpdTitle2 | 3363 | `SCM.SCM_SYS_GET_SPREAD_TITLE` |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L3762) | btnCopyData_Click | 3762 | `biz:AppService.GeneralRunProcedureCustomTable [procedure=SCP0098_COPY_MONTH_WEEK]` |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L3762) | btnCopyData_Click | 3762 | `SCP\Master\SCP0098_CAPAReprotSmall#SCP0098_COPY_MONTH_WEEK` |

## 2. 이벤트 배선 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0098_CopySelect_Popup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/POPUP/SCP0098_CopySelect_Popup.Designer.cs#L93) | InitializeComponent | 93 | this.Load += MeasureSetForm_Load |
| [SCP0098_CopySelect_Popup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/POPUP/SCP0098_CopySelect_Popup.Designer.cs#L94) | InitializeComponent | 94 | this.SizeChanged += MeasureSetForm_SizeChanged |
| [SCP0098_CopySelect_Popup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/POPUP/SCP0098_CopySelect_Popup.cs#L86) | MeasureSetForm_Load | 86 | rbOpt1.CheckedChanged += rbOpt1_Click |
| [SCP0098_CopySelect_Popup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/POPUP/SCP0098_CopySelect_Popup.cs#L87) | MeasureSetForm_Load | 87 | rbOpt2.CheckedChanged += rbOpt2_Click |
| [SCP0098_CAPAReprotSmall.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.Designer.cs#L211) | InitializeComponent | 211 | btnInput.Click += btnInput_Click |
| [SCP0098_CAPAReprotSmall.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.Designer.cs#L250) | InitializeComponent | 250 | btnCopyData.Click += btnCopyData_Click |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L162) | .ctor | 162 | this.Load += Form_Load |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L176) | Form_Load | 176 | dsdmLine.Changed += SpdMain_Changed |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L390) | InitEvent | 390~405 | spdMain, cboBucketType, btnItemId, cboDivision, clbPlantSite, btnMeasure, chkDetail 이벤트 12건 |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L644) | FindData_Main | 644 | dsdmLine.Changed -= SpdMain_Changed |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L780) | FindData_Main | 780 | dsdmLine.Changed += SpdMain_Changed |

## 3. Grid, 컨트롤 처리 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L183) | Form_Load | 183 | cboDivision.Enabled = false |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L241) | InitControls | 241 | GetCheckedListValue |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L247) | CreateSpread | 247 | AddSheet CAPA_SMALL |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L260) | InitSpread | 260 | ChangeActiveSheet CAPA_SMALL |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L265) | SetSpreadInit | 265 | GetSpdTitle |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L267) | SetSpreadInit | 267 | SetSheetHeaderColumn(spdInfo, 3) |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L271) | SetSpreadInit | 271 | InitSpreadDateColumn 호출 |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L279) | SetSpreadInit | 279 | Tag = "월\r\nCapa/일(OEE 반영)" |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L336) | InitSpreadDateColumn | 336~383 | 날짜 컬럼 AddNumColumn, 주말 색, 헤더 병합 |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L429) | EditButton | 429 | GetSheetInfo(spdMain) |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L547) | ExcelButton | 547 | select_popup.Text = "SELECT Excel Export Option" |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L654) | FindData_Main | 654~660 | GetCheckedListValue 4건 |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L753) | FindData_Main | 753 | 행 수 0 초과일 때 SetSpreadColumn |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L3202) | SetLayout | 3202, 3204 | DAILY D_, M_ 컬럼 표시 전환 |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L3234) | SetSpreadColumn | 3234~3249 | DAILY 접두어별 Visible, CellType, 정렬 |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L3411) | btnItemId_Click | 3411 | txtItemId.Text = sItemId |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L3733) | btnCopyData_Click | 3733 | select_popup.Text = "Copy Type" |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L3766) | btnCopyData_Click | 3766~3775 | result_code, err_code, err_message 읽기 |
| [SCP0098_CAPAReprotSmall.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/SCP0098_CAPAReprotSmall.cs#L4134) | GetDayOfWeek | 4134, 4135 | COLUMN_NAME, DAY_CODE 읽기 |
| [SCP0098_CopySelect_Popup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/POPUP/SCP0098_CopySelect_Popup.cs#L80) | MeasureSetForm_Load | 80 | InitSheet 호출 |
| [SCP0098_CopySelect_Popup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0098_CAPAReprotSmall/POPUP/SCP0098_CopySelect_Popup.cs#L100) | SetOption | 100, 102 | rbOpt1, rbOpt2 Text = option_name |

=== FILE: web_components.md ===
# SCP0098 화면 컴포넌트 매핑

## 1. 화면 배치

| 영역 | 컨트롤 | Dock | Size | 비율 |
|---|---|---|---|---:|
| 상단 조회조건 | usrConditionPanel1 (UsrPanelType HidePanel) | Top | 1336 x 96 | 14.8% |
| 하단 Grid | spdMain | Fill | 1336 x 553 | 85.2% |

- SplitContainer 없음. 상/하 2단 구성임.
- 조회조건 영역은 usrLayoutControl2(1336 x 96) 안 LayoutControlItem 15개, EmptySpaceItem 4개임.

## 2. 컨트롤 → React/Wijmo 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | Size | TO-BE 컴포넌트 | 비고 |
|---|---|---|---|---|---|
| cboDivision | UsrCombo | "Div *" | 209 x 20 | Wijmo ComboBox | Form_Load:183 Enabled=false, 필수 |
| clbPlantSite | UsrCheckedList2 | "Plant Site" | 186 x 21 | Wijmo MultiSelect | code=PlantByDivisionOperation 후보, 확인 필요 |
| dCalendar | UsrDateRangePicker3 | "Period*" | 210 x 22 | 기간 선택 컴포넌트(from~to) | 필수 |
| clbLine | UsrCheckedList2 | "Line" | 186 x 21 | Wijmo MultiSelect | code=LineByOperation 후보, 확인 필요 |
| txtItemId | UsrTextBox | "Material" | 189 x 21 | Input | btnItemId_Click 결과 입력(3411) |
| btnItemId | UsrButton | 없음 | 39 x 21 | 아이콘 버튼 + 품목 팝업 | 팝업 종류 확인 필요 |
| txtNickName | TextBox | "Nick Name" | 177 x 21 | Input | |
| cboBucketType | UsrCombo | "Bucket" | 123 x 20 | Wijmo ComboBox | lblBucket Enabled=false |
| btnMeasure | UsrButton | "layoutControlItem10" (LayoutItem Text) | 39 x 25 | 아이콘 버튼 + Measure 선택 | 라벨 표시 여부 확인 필요 |
| cboCategory | UsrCombo | "Category" | 209 x 20 | Wijmo ComboBox | 데이터 출처 확인 필요 |
| cboDayWeek | UsrCombo | "Day Type" | 186 x 20 | Wijmo ComboBox | code=DATE_WEEKLY 후보, 확인 필요 |
| txtInpuValue | TextBox | "Input Value" | 188 x 21 | InputNumber | |
| btnInput | UsrButton | "Input" | 96 x 22 | Button | btnInput_Click |
| btnCopyData | UsrButton | "Copy Data" | 105 x 21 | Button | 팝업 후 SCP0098_COPY_MONTH_WEEK |
| chkDetail | UsrCheckBox | "Detail" | 96 x 22 | CheckBox | Visible=false, Checked=true |
| usrButton1 | UsrButton | 없음 | 75 x 23 | 미매핑 | 부모 없음, 사용 확인 필요 |
| spdMain | FpSpread | 없음 | 1336 x 553 | Wijmo FlexGrid | 시트 CAPA_SMALL |

### 2-1. Copy 팝업 (SCP0098_CopySelect_Popup)

| AS-IS 컨트롤 | 라벨 원문 | TO-BE 컴포넌트 |
|---|---|---|
| this | "Select Copy Type" (호출부 3733줄에서 "Copy Type" 으로 바꿈) | Modal |
| label_msg | "Week : 전 주 데이터를 금 주로 복사\r\nMonth : 전 월 데이터를 금 월로 복사" | 안내 문구 |
| rbOpt1 | Designer "radioButton1", SetOption:100 option_name 으로 바꿈 | Radio |
| rbOpt2 | Designer "radioButton2", SetOption:102 option_name 으로 바꿈 | Radio |
| panel1 | 403 x 52 | Radio 그룹 |

## 3. 시트별 Grid 컬럼

### CAPA_SMALL

- 연결 규칙: META+코드연결 (AddSheet CreateSpread:247, ChangeActiveSheet InitSpread:260).
- 헤더 3단 (SetSheetHeaderColumn 두 번째 인자 3).
- division 14개 표시 컬럼 수 10, 차이 없음.

#### 3-1. 메타 컬럼 (SCM_MST_SHEET_COLUMNS 19행, grid_effective 기준)

| 순 | COLUMN_NAME | 라벨 원문 | 14개 division 표시 |
|---:|---|---|---|
| 1 | COMPANY_ID | COMPANY_ID | 숨김 |
| 2 | DIVISION_ID | DIVISION_ID | 숨김 |
| 3 | FACTORY_ID | BLD ID | 기본 |
| 4 | FACTORY_NAME | BLD Name | 기본 |
| 5 | ITEM_ID | Material | 기본 |
| 6 | ITEM_NAME | Nick Name | 기본 |
| 7 | LINE_ID | Line | 기본 |
| 8 | LINE_NAME | Line Name | 기본 |
| 9 | LOAD_RATE | LOAD_RATE | 숨김 |
| 10 | MEASURE_NAME | Measure | 기본 |
| 11 | MEASURE_UI | Measure | 숨김 |
| 12 | NICK_NAME | Nick Name | 숨김 |
| 13 | NO_WORK | NO_WORK | 숨김 |
| 14 | NO_WORK_CALC | NO_WORK_CALC | 숨김 |
| 15 | OEE | Capa/일 (OEE 반영) | 숨김 |
| 16 | OPERATION_ID | Operation ID | 기본 |
| 17 | PLANT_ID | Plant | 기본 |
| 18 | PRODUCT_READY | 생산준비 (%) | 기본 |
| 19 | RAMP_UP | RAMP_UP | 숨김 |

순서는 grid_effective.csv 행 순서임. 화면 표시 순서(SORT_ORDER_NO)는 dbmeta CSV 미첨부로 확인 필요.

#### 3-2. Measure 행 (SCM_MST_SHEET_MEASURE 4행)

- 14개 division 4/0 (필수+기본 4, 선택 0).
- MEASURE 값 4개는 dbmeta_dbo_SCM_MST_SHEET_MEASURE.csv 원문 확인 필요.

#### 3-3. 코드 생성 컬럼

| 메서드:줄 | 컬럼 | 규칙 |
|---|---|---|
| InitSpreadDateColumn:336 | 날짜 컬럼(D_, W_, M_, PR_M_ 접두어) | SCP0009_GET_SHEET_CALENDAR_3SPAN 결과 행마다 숫자 컬럼, 폭 75. 1번째 이후 위치에 "B_" 포함 시 제외 |
| InitSpreadDateColumn:340 | 주말 컬럼 글자색 | SAT Blue, SUN Red |
| InitSpreadDateColumn:348, 378 | 헤더 0행 | LARGE_CLASS_LABEL_NAME 병합 |
| InitSpreadDateColumn:355, 364, 383 | 헤더 1행 | SMALL_CLASS_LABEL_NAME 병합 |
| InitSpreadDateColumn:349, 379 | 헤더 1~2행 | "Capa/일" 세로 2칸 병합 |
| InitSpreadDateColumn:356 | 헤더 2행 | "Capa/일" 높이 30 |
| InitSpreadDateColumn:365 | 헤더 2행 | "SUM" |
| SetSpreadInit:279 | Tag | "{현재월}월\r\nCapa/일(OEE 반영)" |
| Designer.cs:990~993 | 컬럼 헤더 기본 스타일 | HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced" |

#### 3-4. Bucket, Detail 표시 규칙 (cboBucketType = DAILY)

| 접두어 | SetSpreadColumn (3234~3249) | SetLayout (3202, 3204) |
|---|---|---|
| D_ | 표시, 텍스트 셀, 오른쪽 정렬 | 표시 = chkDetail.Checked |
| M_ | 표시 | 표시 = !isDetail |
| W_ | 숨김 | |
| PR_M_ | 숨김 | |

DAILY 외 Bucket 값의 규칙은 추출되지 않음. 확인 필요.

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 메타 행 | 코드 참조 |
|---|---|---:|---|
| CAPA_SMALL | META+코드연결 | SHEET_COLUMNS 19, SHEET_MEASURE 4, TITLESET_USER 28 | AddSheet:247, ChangeActiveSheet:260 |

- SCM_MST_TITLESET_USER 28행은 사용자별 컬럼 설정임. SCP0098_GET_CAPA_MobilityIT, SCM_SYS_GET_SPREAD_TITLE 가 읽음.

=== FILE: oracle_migration.md ===
# SCP0098 Oracle 전환 대상

## 1. 호출 SP 인벤토리

| SP | FoxQuery 키 | 호출 경로 | 참조 객체 | EXEC 체인 | 난이도 | 근거 |
|---|---|---|---|---|---|---|
| SCP0098_GET_CAPA_MobilityIT | SCP.SCP0098_GET_CAPA_MobilityIT | 조회, 저장 후, Copy 후 | 실 테이블 10개(SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_ITEM_M_SN, SCM_LINE_HIERARCHY_V_SN, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_MST_TITLESET_USER, SCM_MST_SHEET_MEASURE, SCP_MST_CAPA_WORK, SCM_SYS_CALENDAR_M, SCP_MST_CAPA, SCM_MST_FACTORY_SN), 함수 FN_GET_ITEM_NICKNAME, STRING_SPLIT | 없음 | 상 | 임시 테이블 23개, 동적 SQL(DYNAMIC@SCP0098_GET_CAPA_MOBILITYIT), 임시 테이블 UPDATE 2건 |
| SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE | SCP.SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE | 저장 | MERGE SCP_MST_CAPA_WORK, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | PR_SCM_SYS_LOG_BATCH → INSERT SCM_SYS_LOG_BATCH | 중 | MERGE 1건, 배열 분리 함수 2개 |
| SCP0098_SAVE_SCP_CAPA | SCP.SCP0098_SAVE_SCP_CAPA | 저장 | MERGE SCP_MST_CAPA, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | PR_SCM_SYS_LOG_BATCH → INSERT SCM_SYS_LOG_BATCH | 중 | 위와 같음 |
| SCP0098_SAVE_SCP_CAPA_WORK | SCP.SCP0098_SAVE_SCP_CAPA_WORK | 저장 | MERGE SCP_MST_CAPA_WORK, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | PR_SCM_SYS_LOG_BATCH → INSERT SCM_SYS_LOG_BATCH | 중 | 위와 같음 |
| SCP0098_COPY_MONTH_WEEK | 없음 (직접 호출) | Copy Data | SCM_SYS_CALENDAR_M, MERGE SCP_MST_CAPA_WORK, MERGE SCP_MST_CAPA | PR_SCM_SYS_LOG_BATCH_CALL_TRAN → INSERT SCM_SYS_LOG_BATCH | 중 | MERGE 2건, 결과 행 result_code, err_code, err_message 반환 |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | Grid 초기화 | SCM_SYS_CALENDAR_M | 없음 | 하 | 단일 테이블 SELECT. 다른 화면(SCP0009) SP 공유 |
| SCM0001_GET_SCP_DAILY_PLAN_PERIOD | SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD | Form_Load, Division 변경 | SCM_MST_DIVISION | 없음 | 하 | 단일 테이블 SELECT. SCM0001 SP 공유 |
| SCM0001_GET_SCP_DAY_PERIOD | SCP.SCM0001_GET_SCP_DAY_PERIOD | Form_Load | SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL, FN_MULTY_TIME, FN_WEEKOFDAY_DATE, CTE_DATE | 없음 | 하 | CTE 1개, 함수 2개 |
| PR_SCM_SYS_LOG_BATCH | SCP.PR_SCM_SYS_LOG_BATCH | Copy Data 후, 저장 SP 3개 내부 | INSERT SCM_SYS_LOG_BATCH | 없음 | 하 | 공통 로그 SP |
| SCM_SYS_GET_SPREAD_TITLE | SCM.SCM_SYS_GET_SPREAD_TITLE | Form_Load | SCM_MST_TITLESET_USER, SCM_MST_SHEET_COLUMNS | 없음 | 하 | 공통 SP |

### 1-1. SCP0098_GET_CAPA_MobilityIT 임시 테이블 23개

#TMP_SCM_ITEM_M_SN, #TMP_SCP0098_ITEM_LIST, #TMP_SCP0098_ITEM_LIST_YYYYMM, #TMP_SCP0098_STD_LINE_DATA, #TMP_SCP0098_STD_ITEM_DATA, #TARGET_MEASURES, #TMP_SCP0098_STD_LINE_MEASURE, #TMP_SCP0098_STD_LINE_MEASURE_DISTINCT, #TMP_SCP0098_STD_ITEM_MEASURE, #TMP_PROD_READY_RATE, #TMP_MEASURE_CAPA_WORK, #TMP_MEASURE_CAPA_WORK_DAILYCAPA, #TMP_DAILYCAPA_DAY, #TMP_SCP0098_ITEM_LIST_YYYYMM_TERM, #TMP_MEASURE_CAPA, #TMP_MEASURE_CAPA_NOWORK, #TMP_OEE_TERM, #SCP_MST_CAPA_YYYYMMDD, #TMP_MEASURE_CAPA_WORK_NOWORK, #TMP_MEASURE_CAPA_WORK_LOADRATE, #TMP_MEASURE_CAPA_WORK_RAMPUP, #SCP_MST_CAPA_YYYYMMDD_CALC, #TMP_FIELD

- 파서가 SELECT 대상으로 잡은 TARGET_MEASURES, W_ITEM_LIST, W_YYYYMMDD 는 CTE 또는 별칭 여부 확인 필요.
- UPDATE:A 는 별칭 A 대상 UPDATE 임. 실제 테이블 확인 필요.

## 2. 공통코드 분기 (UP_FX_GetCommonDataList)

| code | 호출 위치 | 참조 객체 | 현행 여부 |
|---|---|---|---|
| PlantByDivisionOperation | SetChangedControl:1874 | SCM_MST_SITE, STRING_SPLIT | 현행 |
| DATE_WEEKLY | SetChangedControl:1883 | SCP_PLAN_VERSION_V, SCM_SYS_CALENDAR_M, SCP_PLN_INTERFACE_YN, FN_CHAR_TO_DATE, FN_SPLITSTRING | 현행 |
| LineByOperation | SetChangedControl:1890 | SCM_MST_LINE_SN, SCM_MST_SITE, SCM_ADM_LOOKUP_MASTER_DETAIL, STRING_SPLIT | 현행 |
| LookupCommon | <field:dtElectrodeType>:52 | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 진입점 미연결 |

## 3. FoxQuery 미등록, 직접 호출 SP

| SP | 호출 방식 | 비고 |
|---|---|---|
| SCP0098_COPY_MONTH_WEEK | DataNoSql.ExcuteProcedure > DataService.CommonRunProcedure > CommonRunProcedure2 > _innerRunProcedureCustomTable (`biz:AppService.GeneralRunProcedureCustomTable`) | FoxQuery 키 없음. 키 `SCP\Master\SCP0098_CAPAReprotSmall#SCP0098_COPY_MONTH_WEEK` 로 SP 원문 매칭됨 |

FoxQuery 등록 SP 9개는 전부 MATCH 임. 미등록(UNMATCHED) 0건.

## 4. Oracle 전환 확인 포인트

| 번호 | 대상 SP | 확인 포인트 |
|---:|---|---|
| 1 | SCP0098_GET_CAPA_MobilityIT | # 임시 테이블 23개 → GTT 또는 WITH 절 전환 방식 결정 |
| 2 | SCP0098_GET_CAPA_MobilityIT | 동적 SQL 생성부(#TMP_FIELD 기반 컬럼 목록) → EXECUTE IMMEDIATE, OPEN cursor FOR 전환. 날짜 컬럼 수가 기간에 비례하므로 Oracle 컬럼 1000개 한도 확인 필요 |
| 3 | SCP0098_GET_CAPA_MobilityIT, 공통코드 PlantByDivisionOperation, LineByOperation | STRING_SPLIT(MSSQL 함수) → Oracle 분리 함수 대체 |
| 4 | SCP0098_GET_CAPA_MobilityIT | 임시 테이블 UPDATE 2건(#SCP_MST_CAPA_YYYYMMDD, 별칭 A) → Oracle UPDATE 또는 MERGE 문법 전환 |
| 5 | SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE, SCP0098_SAVE_SCP_CAPA, SCP0098_SAVE_SCP_CAPA_WORK | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 로 구분자 문자열 배열을 받음. Oracle 대응 함수 존재 여부 확인 필요 |
| 6 | SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE, SCP0098_SAVE_SCP_CAPA_WORK | 대상 테이블 SCP_MST_CAPA_WORK 동일. 호출 순서 2219 → 2332 사이에 SCP0098_SAVE_SCP_CAPA(2275)가 있음. 트랜잭션 묶음 여부 확인 필요 |
| 7 | SCP0098_COPY_MONTH_WEEK | PR_SCM_SYS_LOG_BATCH_CALL_TRAN(자율 트랜잭션 후보) 전환. 반환 컬럼 result_code, err_code, err_message 유지 |
| 8 | SCM0001_GET_SCP_DAY_PERIOD | CTE_DATE 재귀 CTE 여부 확인. 재귀면 Oracle 재귀 WITH 또는 CONNECT BY 전환 |
| 9 | 저장 SP 3개, SCP0098_COPY_MONTH_WEEK | MSSQL MERGE → Oracle MERGE 문법 전환(WHEN NOT MATCHED BY SOURCE 사용 여부 확인 필요) |
| 10 | 전체 | SP 원문 MSSQL 키워드(GETDATE, ISNULL, DATEADD 등) 잔존 건수 미측정. SP 원문 확인 필요 |

=== FILE: tobe_design.md ===
# SCP0098 TO-BE 설계 입력

## 1. 조회조건

| 순 | AS-IS 컨트롤 | 라벨 원문 | 필수 | 데이터 출처 | 연동 |
|---:|---|---|---|---|---|
| 1 | cboDivision | Div * | Y | 확인 필요 | 변경 시 Plant Site, Day Type 후보, Line 재조회(SetChangedControl) 및 SCM0001_GET_SCP_DAILY_PLAN_PERIOD 기간 재설정. Form_Load:183 비활성 |
| 2 | clbPlantSite | Plant Site | N | 공통코드 PlantByDivisionOperation 후보 | ClbPlantSite_SelectedIndexChanged, 처리 내용 확인 필요 |
| 3 | dCalendar | Period* | Y | Form_Load 기본값 SCM0001_GET_SCP_DAILY_PLAN_PERIOD, SCM0001_GET_SCP_DAY_PERIOD | |
| 4 | clbLine | Line | N | 공통코드 LineByOperation 후보 | |
| 5 | txtItemId, btnItemId | Material | N | 품목 팝업(btnItemId_Click) | |
| 6 | txtNickName | Nick Name | N | 직접 입력 | |
| 7 | cboBucketType | Bucket | 확인 필요 | 확인 필요 | 변경 시 Grid 재초기화(SCP0009_GET_SHEET_CALENDAR_3SPAN). 라벨 항목 Enabled=false |
| 8 | btnMeasure | 없음 | | Measure 선택 | 클릭 시 Grid 재초기화 |
| 9 | cboCategory | Category | 확인 필요 | 확인 필요 | |
| 10 | cboDayWeek | Day Type | 확인 필요 | 공통코드 DATE_WEEKLY 후보 | |
| 11 | txtInpuValue, btnInput | Input Value, Input | | 직접 입력 | Grid 값 일괄 입력 후보, 확인 필요 |
| 12 | chkDetail | Detail | | 기본 Checked, 화면 숨김 | DAILY 에서 D_, M_ 컬럼 전환 |

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 진입점 | 호출 SP 순서 | TO-BE API 후보 |
|---|---|---|---|
| 화면 진입 | Form_Load | UP_FX_GetCommonDataList(code 3종) → SCM0001_GET_SCP_DAILY_PLAN_PERIOD → SCM0001_GET_SCP_DAY_PERIOD → SCP0009_GET_SHEET_CALENDAR_3SPAN → SCM_SYS_GET_SPREAD_TITLE | 공통 콤보 API, 기간 기본값 API, Grid 헤더 캘린더 API, 컬럼 타이틀 API |
| Division 변경 | CboDivision_SelectedIndexChanged | UP_FX_GetCommonDataList(code 3종) → SCM0001_GET_SCP_DAILY_PLAN_PERIOD | 공통 콤보 API, 기간 기본값 API |
| Bucket 변경, Measure 선택 | cboBucketType_SelectedIndexChanged, BtnMeasure_Click | SCP0009_GET_SHEET_CALENDAR_3SPAN | Grid 헤더 캘린더 API |
| 조회 | FindButton | SCP0009_GET_SHEET_CALENDAR_3SPAN, SCP0098_GET_CAPA_MobilityIT | 조회 API 1건 |
| 저장 | SaveButton | SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE → SCP0098_SAVE_SCP_CAPA → SCP0098_SAVE_SCP_CAPA_WORK → 재조회 | 저장 API 1건(3개 SP 한 트랜잭션 여부 확인 필요) |
| Copy Data | btnCopyData_Click | 팝업 Week/Month 선택 → SCP0098_COPY_MONTH_WEEK → PR_SCM_SYS_LOG_BATCH → 재조회 | 복사 API 1건, result_code, err_code, err_message 반환 |
| Excel | ExcelButton | 없음 | 팝업 "SELECT Excel Export Option" 선택지 확인 필요 |
| Input | btnInput_Click | 없음 | 화면 내 처리, 확인 필요 |
| 붙여넣기 | SpdMain_ClipboardPasting, SpdMain_ClipboardPasted | 없음 | FlexGrid pasting, pasted 이벤트 |
| 셀 클릭, 더블클릭, 스크롤 | SpdMain_CellClick, SpdMain_CellDoubleClick, SpdMain_TopChange | 없음 | 처리 내용 확인 필요 |

진입점 미연결 메서드 SaveData_CAPA, SaveData_CAPA_PRODUCT_RATE, SaveData_CAPA_PRODUCT_RATE_OLD, SaveData_CAPA_WORK, 필드 dtElectrodeType(LookupCommon)은 현행 호출 경로 없음. TO-BE 구현 대상에서 제외 후보임.

## 3. division별 Grid 변형

| 시트 | division 14개 표시 컬럼 수 | Measure 행 수 | 변형 |
|---|---:|---:|---|
| CAPA_SMALL | 10 | 4 | 없음 |

- 화면 변형 조건은 division 이 아니고 cboBucketType 값, chkDetail 값임.
- DAILY: D_ 표시(텍스트, 오른쪽 정렬), M_ 표시, W_ 숨김, PR_M_ 숨김. Detail 체크 시 D_ 표시, 해제 시 M_ 표시.
- DAILY 외 Bucket 규칙 확인 필요.
- 날짜 헤더 3단: 대분류(LARGE_CLASS_LABEL_NAME), 소분류(SMALL_CLASS_LABEL_NAME), "Capa/일" 또는 "SUM". 토요일 파랑, 일요일 빨강.

## 4. 권한 (C/R/U/D)

| 근거 | 내용 |
|---|---|
| TB_FX_ProgramInfo | 1행 |
| TB_FX_MenuItemInfo | 1행 |
| TB_FX_GroupMenuAuth | 3행. 그룹별 C/R/U/D 값 원문 확인 필요 |
| 화면 오버라이드 버튼 | FindButton, SaveButton, ExcelButton, EditButton |
| 화면 자체 버튼 | btnInput, btnCopyData. 권한 체크 코드 추출 없음, 확인 필요 |

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | SetChangedControl 공통코드 3종과 대상 컨트롤 연결 |
| 2 | cboBucketType, cboCategory 데이터 출처와 값 목록 |
| 3 | btnInput_Click, ClbPlantSite_SelectedIndexChanged, SpdMain_Changed 처리 내용 |
| 4 | Copy 팝업 rbOpt1, rbOpt2 표시값(SetOption option_name) |
| 5 | 저장 SP 3개 호출 조건(변경 행 구분, Measure 별 분기) |
| 6 | SCM_MST_SHEET_MEASURE 4행 Measure 값 |
| 7 | grid_diff.csv 112건 내역 |
| 8 | TB_FX_GroupMenuAuth 3행 권한 값 |
| 9 | btnMeasure 라벨 "layoutControlItem10" 화면 표시 여부 |

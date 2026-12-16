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

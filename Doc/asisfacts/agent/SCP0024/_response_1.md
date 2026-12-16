=== FILE: analysis.md ===
# SCP0024 Production Plan Fix As-is 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0024 |
| 화면명 | Production Plan Fix (Designer.cs:963 `this.Text`) |
| 도메인 | SCP (GSCM.SCP.Forms.UIL\Analysis) |
| 클래스 | SCP0024_ProductionPlanFix |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.csproj |
| Grid 구성 방식 | `HYBRID: META(프레임워크) + DB루프(코드) (+코드 표시/라벨 변경)` |
| Grid 시트 | Model 1개 (spdMain) |
| 활성 엔드포인트 | 10개, 호출 지점 11곳 |
| 주석 처리된 호출 | 0건 |
| 정적 추출 확인 필요 | 0건 |

### 1-1. 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.cs | 1752 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\SCP0024_ProductionPlanFix.Designer.cs | 1033 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\Properties\AssemblyInfo.cs | 34 |
| shared | 없음 | |
| legacy | 없음 (CSV 전체 variant=current) | |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)

| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 |
|---|---|---:|---|---|
| event:this.Load | Form_Load > InitControls > RefreshBucketType > GetBucketType | 765 | `DM.DM0003_GET_BUCKET_TYPE_CODE` | MATCH |
| event:this.Load | Form_Load > InitControls > GetLastRange | 1177 | `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | MATCH |
| event:this.Load | Form_Load > InitControls > GetDayRange | 1190 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | MATCH |
| event:this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | 1151 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | MATCH |
| button:FindButton | FindButton > FindData_Main | 876 | `SCP.SCP0024_GET_PRODUCTION_PLAN_FIX` | MATCH |
| button:FindButton | FindButton > FindData_Main > InitSpread > GetSpdTitle | 1151 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | MATCH |
| event:cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > GetLastRange | 1177 | `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | MATCH |
| event:this.btnW26.Click | BtnW26_Click > GetDayRange | 1190 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | MATCH |
| event:this.btnW52.Click | BtnW52_Click > GetDayRange | 1190 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | MATCH |
| event:this.btnWLast.Click | BtnWLast_Click > GetDayRange | 1190 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | MATCH |
| event:btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U | 1494 | `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveProductionPlanFix] | BIZ_MATCH |
| event:btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U | 1494 | `SCP\Analysis\SCP0024_ProductionPlanFix#SaveProductionPlanFix` | MATCH |
| event:btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U > SCM_SYS_LOG_BATCH | 1553 | `SCP.PR_SCM_SYS_LOG_BATCH` | MATCH |
| event:btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U > FindData_Main | 876 | `SCP.SCP0024_GET_PRODUCTION_PLAN_FIX` | MATCH |
| event:btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U > FindData_Main > InitSpread > GetSpdTitle | 1151 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | MATCH |
| unreached:(진입점 미연결) | SaveData | 1012 | `SCP.SCP0024_SAVE_PRODUCTION_PLAN_FIX` | MATCH |
| unreached:(진입점 미연결) | SaveData_FixInfo | 1684 | `SCP.SCP0024_SAVE_PRODUCTION_PLAN_FIX` | MATCH |
| unreached:(진입점 미연결) | <field:dtElectrodeType> | 291 | `biz:CommonData.CommonDataList` [code=LookupCommon] | BIZ_MATCH |

- 조회 1회에 Grid 를 다시 만듦. FindData_Main 이 InitSpread 를 부르고 InitSpread 가 GetSpdTitle(SCP0009_GET_SHEET_CALENDAR_3SPAN)로 날짜 컬럼을 새로 받음.
- Unfix 는 저장 SP 실행 뒤 FindData_Main 으로 재조회함. 저장(1494)과 로그(1553)의 호출 순서는 미확인.
- SaveData(1012), SaveData_FixInfo(1684)는 진입점이 연결되지 않은 상태로 추출됨. 프레임워크 저장 버튼과 연결되는지 확인 필요.

## 3. 엔드포인트 전체 표

| 엔드포인트 | 상태 | 호출 수 | SP | 참조 테이블 (임시 테이블 제외) | 호출 메서드:줄 |
|---|---|---:|---|---|---|
| `biz:CommonData.CommonDataList` [code=LookupCommon] | BIZ_MATCH | 1 | UP_FX_GetCommonDataList (코드분기) | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | <field:dtElectrodeType>:291 |
| `DM.DM0003_GET_BUCKET_TYPE_CODE` | MATCH | 1 | DM0003_GET_BUCKET_TYPE_CODE | SCM_ADM_LOOKUP_MASTER_DETAIL | GetBucketType:765 |
| `SCP.SCP0024_GET_PRODUCTION_PLAN_FIX` | MATCH | 1 | SCP0024_GET_PRODUCTION_PLAN_FIX | SCP_ANL_PRODUCTION_PLAN_FIX, SCM_SYS_CALENDAR_M | FindData_Main:876 |
| `SCP.SCP0024_SAVE_PRODUCTION_PLAN_FIX` | MATCH | 2 | SCP0024_SAVE_PRODUCTION_PLAN_FIX | SCP_ANL_PRODUCTION_PLAN_FIX (S/I/U/D), SCM_SYS_LOG_BATCH (I), SCP_ANL_PRODUCTION_PLAN_FIX_H (I) | SaveData:1012, SaveData_FixInfo:1684 |
| `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | MATCH | 1 | SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M | GetSpdTitle:1151 |
| `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | MATCH | 1 | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | SCM_MST_DIVISION | GetLastRange:1177 |
| `SCP.SCM0001_GET_SCP_DAY_PERIOD` | MATCH | 1 | SCM0001_GET_SCP_DAY_PERIOD | SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL | GetDayRange:1190 |
| `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveProductionPlanFix] | BIZ_MATCH | 1 | 아래 행 SP 로 매칭 | | SaveData_FixInfo_U:1494 |
| `SCP\Analysis\SCP0024_ProductionPlanFix#SaveProductionPlanFix` | MATCH | 1 | SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET | SCP_PLAN_INFO, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_DIVISION, SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX (S/I), SCM_SYS_LOG_BATCH (I), SCM_MST_LINE_SN, SCM_MST_PLANT_SN, SCM_MST_SITE, SCP_ANL_PRODUCTION_PLAN_FIX_H (I) | SaveData_FixInfo_U:1494 |
| `SCP.PR_SCM_SYS_LOG_BATCH` | MATCH | 1 | PR_SCM_SYS_LOG_BATCH | SCM_SYS_LOG_BATCH (I) | SCM_SYS_LOG_BATCH:1553 |

- `biz:AppService.GeneralRunProcedureCustomTable` 경로: DataNoSql.ExcuteProcedure > DataService.CommonRunProcedure > DataService.CommonRunProcedure2 > DataService._innerRunProcedureCustomTable.
- `biz:CommonData.CommonDataList` 경로: Data.Common[case Type.LookupCommon] > Data.CallBizCommonData.

## 4. 이벤트 배선 표

| 대상 | 이벤트 | 핸들러 | 배선 위치 | 추출된 동작 |
|---|---|---|---|---|
| this | Load | `Form_Load` | .ctor:387 | InitControls, CreateSpread 실행. 엔드포인트 4개 호출함 |
| this.spdMain | CellDoubleClick | `SpdMain_CellDoubleClick` | InitEvent:570 | 엔드포인트 호출 없음. 동작 확인 필요 |
| this.spdMain | TopChange | `SpdMain_TopChange` | InitEvent:572 | 엔드포인트 호출 없음. 동작 확인 필요 |
| this.cboBucketType | SelectedIndexChanged | `cboBucketType_SelectedIndexChanged` | InitEvent:575 | SetSpreadColumn(siMain) 호출함 (644) |
| this.chkSum | CheckedChanged | `chkSum_CheckedChanged` | InitEvent:576 | SetSpreadColumn(siMain) 호출함 (706) |
| this.btnItemId | Click | `btnItemId_Click` | InitEvent:577 | txtItemId.Text = itemId 대입함 (660). itemId 출처 확인 필요 |
| cboOperationGroup | SelectedIndexChanged | `CboOperationGroup_SelectedIndexChanged` | InitEvent:579 | 엔드포인트 호출 없음. 동작 확인 필요 |
| cboDivision | SelectedIndexChanged | `CboDivision_SelectedIndexChanged` | InitEvent:581 | GetLastRange 호출, btnWLast.Text = "W" + dailyPlanPeriod (1116) |
| clbPlantSite | SelectedIndexChanged | `ClbPlantSite_SelectedIndexChanged` | InitEvent:582 | 엔드포인트 호출 없음. 동작 확인 필요 |
| btnUnfix | Click | `BtnUnfix_Click` | InitEvent:584 | SaveData_FixInfo_U 호출, 저장 후 재조회함 |
| this.btnW26 | Click | `BtnW26_Click` | InitEvent:586 | GetDayRange 호출함 |
| this.btnW52 | Click | `BtnW52_Click` | InitEvent:587 | GetDayRange 호출함 |
| this.btnWLast | Click | `BtnWLast_Click` | InitEvent:588 | GetDayRange 호출함 |

- 프레임워크 버튼 FindButton 이 FindData_Main 을 부름. 배선 위치는 프레임워크 쪽이라 이벤트 표에 없음.

## 5. Unfix 저장 데이터

SaveData_FixInfo_U 가 `dr[...]` 로 13개 컬럼을 채움. 같은 13개 컬럼 대입 블록이 1393~1405, 1445~1457 두 곳에 있음.

| 컬럼 | 줄 (1차 / 2차) |
|---|---|
| p_active_flag | 1393 / 1445 |
| p_division_id | 1394 / 1446 |
| p_operation_group | 1395 / 1447 |
| p_scm_site_id | 1396 / 1448 |
| p_line_id | 1397 / 1449 |
| p_item_id | 1398 / 1450 |
| p_operation_id | 1399 / 1451 |
| p_yyyymmdd | 1400 / 1452 |
| p_qty | 1401 / 1453 |
| p_fix_reason | 1402 / 1454 |
| p_origin_division_id | 1403 / 1455 |
| p_electrode_type | 1404 / 1456 |
| p_user_id | 1405 / 1457 |

- 결과 판정: result.Rows[0] 의 result_code (1499, 1507), result_cnt (1502), err_message (1509) 읽음.
- 두 블록의 분기 조건과 p_active_flag 값은 확인 필요.
- 미연결 메서드 SaveData_FixInfo 는 dtErr.Rows[0]["ERR_MESSAGE"] 를 읽음 (1719).

## 6. Grid 구성

### 6-1. 구성 방식
`HYBRID: META(프레임워크) + DB루프(코드) (+코드 표시/라벨 변경)`

| 단계 | 메서드:줄 | 내용 |
|---|---|---|
| 시트 생성 | CreateSpread:449 | AddSheet(spdMain, Model, Model, 3, 1, 35). 인자 1, 35 의미 확인 필요 |
| 고정 컬럼 | InitSpread:465 | SetSheetHeaderColumn(spdInfo, 3). SCM_MST_SHEET_COLUMNS 메타 12행, 헤더 3행 |
| 날짜 컬럼 | InitSpread:467 > InitSpreadDateColumn | GetSpdTitle 결과(SCP0009_GET_SHEET_CALENDAR_3SPAN)를 행 단위로 돌며 AddTextColumn 함 |
| 표시 전환 | InitSpread:469, FindData_Main:919, 644, 706 > SetSpreadColumn | Bucket 값과 Sum 체크로 컬럼 Visible 바꿈 |
| division 분기 | InitSpread:475~481 | `_division` 앞 2자리가 EE 인지로 2개 컬럼 표시 바꿈 |

### 6-2. 날짜 컬럼 (InitSpreadDateColumn)
- COLUMN_NAME 에 "B_" 가 1번째 자리 뒤에 있으면 폭 0, 숨김으로 추가함 (520).
- 그 외 컬럼은 폭 70, 표시로 추가함 (524).
- DAY_CODE 가 SAT 면 파란색, SUN 이면 빨간색 글자 (528).
- 헤더 0행은 LARGE_CLASS_LABEL_NAME, 1행은 SMALL_CLASS_LABEL_NAME 으로 병합하고 그룹마다 "SUM" 헤더를 넣음 (535~564).

### 6-3. Bucket 별 표시 (SetSpreadColumn)

| _bucket_type | D_ | W_ | M_ | 줄 |
|---|---|---|---|---|
| DAILY | 표시 | chkSum.Checked | chkSum.Checked | 719, 724 |
| WEEKLY | 숨김 | 표시 | chkSum.Checked | 731, 735, 740 |
| MONTHLY | 숨김 | 숨김 | 표시 | 747, 751 |

- DAILY 의 W_ 는 719(표시)와 724(chkSum.Checked) 두 if 에 걸림. 조건 체인상 724 가 나중에 적용됨. 실행 확인 필요.
- chkSum 기본값: Designer 에서 true (Designer.cs:507), DefineProperty 에서 false (409).

### 6-4. division 별 차이 (Model 시트, grid_effective 기준)

| 구분 | division | 표시 컬럼 수 | 차이 |
|---|---|---:|---|
| EE 외 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | 8 | ORIGIN_DIVISION_ID, ELECTRODE_TYPE 숨김 |
| EE 계열 | EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 10 | ORIGIN_DIVISION_ID, ELECTRODE_TYPE 표시 |

- 메타 상태로 숨김인 컬럼 2개: OPERATION_GROUP, SCM_SITE_ID. 14개 division 공통.
- 날짜 컬럼 수는 기간과 SCP0009_GET_SHEET_CALENDAR_3SPAN 결과로 정해짐. 위 컬럼 수에 포함 안 됨.

## 7. 확인 필요

| No | 대상 | 내용 |
|---:|---|---|
| 1 | SaveData:1012, SaveData_FixInfo:1684 | SCP0024_SAVE_PRODUCTION_PLAN_FIX 호출 메서드 2개가 진입점 미연결. 프레임워크 저장 버튼 연결 여부 확인 필요 |
| 2 | <field:dtElectrodeType>:291 | CommonDataList(LookupCommon) 필드 초기화가 진입점 미연결로 추출됨. cboElectrode 항목 출처 확인 필요 |
| 3 | SetChangedControl:836, 840 | cboElectrode Enabled false/true 전환 조건 확인 필요 |
| 4 | SpdMain_CellDoubleClick, SpdMain_TopChange, CboOperationGroup_SelectedIndexChanged, ClbPlantSite_SelectedIndexChanged | 엔드포인트 호출 없음. 핸들러 본문 동작 확인 필요 |
| 5 | SaveData_FixInfo_U:1393, 1445 | 저장 행 생성 블록 2곳의 분기 조건, p_active_flag 값 확인 필요 |
| 6 | SaveData_FixInfo_U:1494, SCM_SYS_LOG_BATCH:1553 | 저장과 화면 로그 호출 순서 확인 필요 |
| 7 | SCM_MST_SHEET_MEASURE | PRODUCTION_PLAN_FIX 시트 2행의 MEASURE 값 확인 필요 |
| 8 | usrButton1 | Designer 에 생성(75x23)했으나 부모 없음. 화면 표시 여부 확인 필요 |
| 9 | SetSpreadColumn:719, 724 | DAILY 에서 W_ 컬럼 최종 표시값 실행 확인 필요 |
| 10 | 주석 처리된 호출 | 0건 |

=== FILE: source_links.md ===
# SCP0024 소스 링크

기준 경로: `06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0024_ProductionPlanFix\`
- CS = `SCP0024_ProductionPlanFix.cs`
- DS = `SCP0024_ProductionPlanFix.Designer.cs`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| CS | <field:dtElectrodeType> | 291 | biz:CommonData.CommonDataList [code=LookupCommon], 진입점 미연결 |
| CS | GetBucketType | 765 | DM.DM0003_GET_BUCKET_TYPE_CODE |
| CS | FindData_Main | 876 | SCP.SCP0024_GET_PRODUCTION_PLAN_FIX |
| CS | SaveData | 1012 | SCP.SCP0024_SAVE_PRODUCTION_PLAN_FIX, 진입점 미연결 |
| CS | GetSpdTitle | 1151 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| CS | GetLastRange | 1177 | SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD |
| CS | GetDayRange | 1190 | SCP.SCM0001_GET_SCP_DAY_PERIOD |
| CS | SaveData_FixInfo_U | 1494 | biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveProductionPlanFix] |
| CS | SaveData_FixInfo_U | 1494 | SCP\Analysis\SCP0024_ProductionPlanFix#SaveProductionPlanFix → SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET |
| CS | SCM_SYS_LOG_BATCH | 1553 | SCP.PR_SCM_SYS_LOG_BATCH |
| CS | SaveData_FixInfo | 1684 | SCP.SCP0024_SAVE_PRODUCTION_PLAN_FIX, 진입점 미연결 |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| CS | .ctor | 387 | this.Load += Form_Load |
| CS | InitEvent | 570 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| CS | InitEvent | 572 | spdMain.TopChange += SpdMain_TopChange |
| CS | InitEvent | 575 | cboBucketType.SelectedIndexChanged += cboBucketType_SelectedIndexChanged |
| CS | InitEvent | 576 | chkSum.CheckedChanged += chkSum_CheckedChanged |
| CS | InitEvent | 577 | btnItemId.Click += btnItemId_Click |
| CS | InitEvent | 579 | cboOperationGroup.SelectedIndexChanged += CboOperationGroup_SelectedIndexChanged |
| CS | InitEvent | 581 | cboDivision.SelectedIndexChanged += CboDivision_SelectedIndexChanged |
| CS | InitEvent | 582 | clbPlantSite.SelectedIndexChanged += ClbPlantSite_SelectedIndexChanged |
| CS | InitEvent | 584 | btnUnfix.Click += BtnUnfix_Click |
| CS | InitEvent | 586 | btnW26.Click += BtnW26_Click |
| CS | InitEvent | 587 | btnW52.Click += BtnW52_Click |
| CS | InitEvent | 588 | btnWLast.Click += BtnWLast_Click |

## 3. 조회 조건 값 수집 (GetCheckedListValue, CODE 컬럼)

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| CS | getDivision | 58 | Division 값 |
| CS | getOperationGroup | 82 | Operation Group 값 |
| CS | getPlantSite | 106 | Plant Site 값 |
| CS | getLine | 131 | Line 값 |
| CS | getElectrodeType | 227 | Electrode 값 |

## 4. Grid 정의

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| CS | CreateSpread | 449 | AddSheet(spdMain, Model, Model, 3, 1, 35) |
| CS | CreateSpread | 450 | GetSheetInfo(spdMain.Name, 0) |
| CS | CreateSpread | 452 | ChangeSheet |
| CS | InitSpread | 459 | GetSpdTitle |
| CS | InitSpread | 463 | InitSheet(Model) |
| CS | InitSpread | 465 | SetSheetHeaderColumn(spdInfo, 3) |
| CS | InitSpread | 467 | InitSpreadDateColumn(spdInfo, spdInfo.nIdxData) |
| CS | InitSpread | 469 | SetSpreadColumn(siMain) |
| CS | InitSpread | 475 | ORIGIN_DIVISION_ID Visible=false (EE 외) |
| CS | InitSpread | 476 | ELECTRODE_TYPE Visible=false (EE 외) |
| CS | InitSpread | 480 | ORIGIN_DIVISION_ID Visible=true (EE) |
| CS | InitSpread | 481 | ELECTRODE_TYPE Visible=true (EE) |
| CS | InitSpreadDateColumn | 520 | "B_" 컬럼 AddTextColumn 폭 0, 숨김 |
| CS | InitSpreadDateColumn | 524 | 날짜 컬럼 AddTextColumn 폭 70 |
| CS | InitSpreadDateColumn | 528 | SAT 파란색, SUN 빨간색 |
| CS | InitSpreadDateColumn | 535, 536, 541, 542, 550, 551, 561~564 | ColumnHeaderSpan, "SUM" 헤더 |
| CS | cboBucketType_SelectedIndexChanged | 644 | SetSpreadColumn(siMain) |
| CS | chkSum_CheckedChanged | 706 | SetSpreadColumn(siMain) |
| CS | SetSpreadColumn | 719, 724 | DAILY 표시 전환 |
| CS | SetSpreadColumn | 731, 735, 740 | WEEKLY 표시 전환 |
| CS | SetSpreadColumn | 747, 751 | MONTHLY 표시 전환 |
| CS | FindData_Main | 919 | 행이 있으면 SetSpreadColumn(siMain) |
| DS | InitializeComponent | 928~931 | 헤더 스타일 ColumnHeaderDefaultEnhanced, 정렬 General, NoteIndicatorColor Red |

## 5. 컨트롤 속성 변경 (코드)

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| CS | DefineProperty | 409 | chkSum.Checked = false |
| CS | InitControls | 444 | btnWLast.Text = "W" + dailyPlanPeriod |
| CS | btnItemId_Click | 660 | txtItemId.Text = itemId |
| CS | SetChangedControl | 836 | cboElectrode.Enabled = false |
| CS | SetChangedControl | 840 | cboElectrode.Enabled = true |
| CS | CboDivision_SelectedIndexChanged | 1116 | btnWLast.Text = "W" + dailyPlanPeriod |

## 6. 저장 파라미터, 결과 읽기

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| CS | SaveData_FixInfo_U | 1393~1405 | dr["p_active_flag"] ~ dr["p_user_id"] 13개, 1차 블록 |
| CS | SaveData_FixInfo_U | 1445~1457 | 같은 13개, 2차 블록 |
| CS | SaveData_FixInfo_U | 1499, 1507 | result.Rows[0]["result_code"] |
| CS | SaveData_FixInfo_U | 1502 | result.Rows[0]["result_cnt"] |
| CS | SaveData_FixInfo_U | 1509 | result.Rows[0]["err_message"] |
| CS | SaveData_FixInfo | 1719 | dtErr.Rows[0]["ERR_MESSAGE"] |

## 7. Designer 배치

| 파일 | 대상 | 줄 | 내용 |
|---|---|---:|---|
| DS | usrConditionPanel1 | 133, 136, 138 | Dock Top, 1294x70, HidePanel |
| DS | usrLayoutControl2 | 157, 162 | Dock Fill, 1294x70 |
| DS | layoutControlGroup2 | 714 | 1294x74 |
| DS | spdMain | 906, 911 | Dock Fill, 1294x579 |
| DS | chkSum | 507, 538 | Checked true, Text "Sum" |
| DS | btnWLast, btnW52, btnW26 | 248, 284, 320 | Text "W", "W52", "W26" |
| DS | btnUnfix | 687 | Text "Unfix" |
| DS | LayoutControlItem Text | 723, 734, 747, 760, 771, 782, 813, 898 | Division*, Operation Group*, Plant Site, Bucket, Line, Material, Electrode, Period* |
| DS | this | 963 | Text "Production Plan Fix" |

=== FILE: web_components.md ===
# SCP0024 화면 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑

TO-BE 컴포넌트는 후보임. 공용 컴포넌트 이름은 reference 화면 DMF0004~0006 기준으로 확정 필요.

| AS-IS 컨트롤 | 유형 | 라벨 (원문) | 크기 | TO-BE 후보 | 비고 |
|---|---|---|---|---|---|
| cboDivision | UsrCombo | Division* | 216x20 | ComboBox | 필수. 변경 시 GetLastRange 호출 |
| cboOperationGroup | UsrCombo | Operation Group* | 148x20 | ComboBox | 필수 |
| clbPlantSite | UsrCheckedList | Plant Site | 210x21 | MultiSelect | |
| clbLine | UsrCheckedList | Line | 224x21 | MultiSelect | |
| cboBucketType | UsrCombo | Bucket | 202x20 | ComboBox | 항목 DM0003_GET_BUCKET_TYPE_CODE. 값 DAILY, WEEKLY, MONTHLY |
| txtItemId | UsrMultiLineEditor | Material | 171x21 | 여러 줄 입력 | |
| btnItemId | UsrButton | (Text 없음) | 39x25 | 버튼 | txtItemId 에 값 채움. 팝업 여부 확인 필요 |
| cboElectrode | UsrCheckedList | Electrode | 133x21 | MultiSelect | Enabled 전환 있음 (836, 840) |
| chkSum | UsrCheckBox | Sum | 109x20 | CheckBox | Designer true, DefineProperty false |
| dCalendar | UsrDateRangePicker3 | Period* | 210x22 | 시작일, 종료일 InputDate 2개 | 필수 |
| btnW26 | UsrButton | W26 | 56x25 | 버튼 | 기간 설정 |
| btnW52 | UsrButton | W52 | 56x25 | 버튼 | 기간 설정 |
| btnWLast | UsrButton | W (실행 시 "W" + dailyPlanPeriod) | 56x25 | 버튼 | 라벨이 division 에 따라 바뀜 |
| btnUnfix | UsrButton | Unfix | 98x25 | 버튼 | 저장 동작 |
| usrButton1 | UsrButton | (Text 없음) | 75x23 | 없음 | 부모 없음. 표시 여부 확인 필요 |
| spdMain / spdMain_Sheet1 | FpSpread / SheetView | | 1294x579 | FlexGrid | Model 시트 |
| usrConditionPanel1 | UsrConditionPanel | | 1294x70 | 조회 조건 영역 | HidePanel 유형 |

## 2. 화면 배치

| 영역 | 컨트롤 | Dock | 크기 | 높이 비율 |
|---|---|---|---|---:|
| 상단 조회 조건 | usrConditionPanel1 > usrLayoutControl2 | Top / Fill | 1294x70 | 10.8% |
| 하단 Grid | spdMain | Fill | 1294x579 | 89.2% |

- SplitContainer 없음. 상하 2단 고정 배치임.
- 조건 영역 LayoutControlItem 높이는 25, 29 두 종류로 2줄 배치임. 항목 좌우 순서는 Location 미추출로 확인 필요.

## 3. 시트별 Grid 컬럼

### 3-1. Model 시트 고정 컬럼 (SCM_MST_SHEET_COLUMNS 12행)

| 컬럼 | 라벨 | 출처 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC |
|---|---|---|---|---|
| DIVISION_ID | Division | META | 표시 | 표시 |
| OPERATION_GROUP | Operation Group | META | 숨김 | 숨김 |
| OPERATION_GROUP_NAME | Operation Group | META | 표시 | 표시 |
| SCM_SITE_ID | Plant Site | META | 숨김 | 숨김 |
| SCM_SITE_DESCRIPTION | Plant Site | META | 표시 | 표시 |
| LINE_ID | Line | META | 표시 | 표시 |
| ITEM_ID | Material | META | 표시 | 표시 |
| NICK_NAME | Nick Name | META | 표시 | 표시 |
| OPERATION_ID | Operation ID | META | 표시 | 표시 |
| ORIGIN_DIVISION_ID | Origin Div | META + 코드 | 숨김 (InitSpread:475) | 표시 (InitSpread:480) |
| ELECTRODE_TYPE | Electrode Type | META + 코드 | 숨김 (InitSpread:476) | 표시 (InitSpread:481) |
| MEASURE | Measure | META | 표시 | 표시 |
| 표시 컬럼 수 | | | 8 | 10 |

- 컬럼 순서는 SORT_ORDER_NO 기준이며 값은 확인 필요.
- 컬럼 폭, 정렬, 고정 여부는 메타 COLUMN_WIDTH, HORIZONTAL_ALIGN_CODE, FIXED_FLAG 값 확인 필요.
- MEASURE 값 목록은 SCM_MST_SHEET_MEASURE PRODUCTION_PLAN_FIX 시트 2행 확인 필요.

### 3-2. Model 시트 날짜 컬럼 (코드 DB 루프)

| 규칙 | 줄 | TO-BE 반영 |
|---|---:|---|
| SCP0009_GET_SHEET_CALENDAR_3SPAN 결과 행마다 컬럼 1개 추가 | 520, 524 | 조회 응답의 컬럼 목록으로 동적 생성 |
| COLUMN_NAME 에 "B_" 포함 (0번째 자리 제외) → 폭 0, 숨김 | 520 | 숨김 컬럼 |
| 그 외 폭 70 | 524 | 폭 70 |
| DAY_CODE SAT 파란색, SUN 빨간색 | 528 | 헤더 글자색 |
| 헤더 3행: LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME, COLUMN_LABEL_NAME 병합, 그룹별 "SUM" | 535~564 | columnHeaders 3행 병합 |
| Bucket, Sum 체크에 따른 D_, W_, M_ 표시 전환 | 719~751 | analysis.md 6-3 표 그대로 |

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 내용 |
|---|---|---|
| Model | META+코드연결 | AddSheet(CreateSpread:449)로 만든 시트에 SetSheetHeaderColumn(InitSpread:465)이 메타 컬럼을 넣고 InitSpreadDateColumn 이 날짜 컬럼을 덧붙임 |
| PRODUCTION_PLAN_FIX | SCM_MST_SHEET_MEASURE 2행 | Model 시트 MEASURE 값 정의로 추정되나 연결 코드 미추출. 확인 필요 |

- 시트 간 마스터-디테일 연결 없음 (시트 1개).

=== FILE: oracle_migration.md ===
# SCP0024 Oracle 전환 정리

## 1. 호출 SP 인벤토리

| SP | 호출 경로 | 현행 여부 | 참조 테이블 | EXEC 체인 | 난이도 |
|---|---|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | GetBucketType:765 | 현행 | SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | 하 |
| SCP0024_GET_PRODUCTION_PLAN_FIX | FindData_Main:876 | 현행 | SCP_ANL_PRODUCTION_PLAN_FIX, SCM_SYS_CALENDAR_M | 없음 | 상 |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GetSpdTitle:1151 | 현행 | SCM_SYS_CALENDAR_M | 없음 | 하 |
| SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GetLastRange:1177 | 현행 | SCM_MST_DIVISION | 없음 | 하 |
| SCM0001_GET_SCP_DAY_PERIOD | GetDayRange:1190 | 현행 | SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | 중 |
| SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET | SaveData_FixInfo_U:1494 (procedure=SaveProductionPlanFix) | 현행 | 아래 1-1 | PR_SCM_SYS_LOG_BATCH, PR_SCP_ANL_PRODUCTION_PLAN_FIX_HIST_DATASET | 상 |
| PR_SCM_SYS_LOG_BATCH | SCM_SYS_LOG_BATCH:1553 | 현행 | SCM_SYS_LOG_BATCH (I) | 없음 | 하 |
| SCP0024_SAVE_PRODUCTION_PLAN_FIX | SaveData:1012, SaveData_FixInfo:1684 | 진입점 미연결 | SCP_ANL_PRODUCTION_PLAN_FIX (S/I/U/D), SCM_SYS_LOG_BATCH (I), SCP_ANL_PRODUCTION_PLAN_FIX_H (I) | PR_SCM_SYS_LOG_BATCH, PR_SCP_ANL_PRODUCTION_PLAN_FIX_HIST | 중 |

난이도 근거
- 상: SCP0024_GET_PRODUCTION_PLAN_FIX 는 임시 테이블 #TBLDYNAMICPIVOT_SCP0024, STRING_SPLIT, 동적 SQL(DYNAMIC@) 사용함.
- 상: SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET 은 임시 테이블 4개, 함수 2개, 별칭 UPDATE 4건(X, B, A, #TBLDYNAMIC_SCP0013FIX), 별칭 DELETE 1건, 이력 SP 1개 사용함.
- 중: SCM0001_GET_SCP_DAY_PERIOD 는 함수 FN_MULTY_TIME, FN_WEEKOFDAY_DATE 와 CTE_DATE 사용함.
- 중: SCP0024_SAVE_PRODUCTION_PLAN_FIX 는 배열 분리 함수 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 과 이력 SP 사용함.

### 1-1. SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET 참조 객체

| 구분 | 객체 |
|---|---|
| 임시 테이블 | #TBLDYNAMIC_SCP0013FIX (CREATE, INSERT, SELECT, UPDATE), #JV_ESS_LINE_MAP, #JV_ESS_SCM_SITE_MAP, #DIVISION_LAST_PLAN_INFO |
| 함수 | FN_GET_JV_REAL_ESS_VIRTUAL_LINE_MAP, FN_GET_JV_REAL_ESS_VIRTUAL_SITE_MAP |
| SELECT | SCP_PLAN_INFO, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_DIVISION, SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX, SCM_MST_LINE_SN, SCM_MST_PLANT_SN, SCM_MST_SITE |
| INSERT | SCP_ANL_PRODUCTION_PLAN_FIX, SCM_SYS_LOG_BATCH, SCP_ANL_PRODUCTION_PLAN_FIX_H |
| UPDATE (별칭) | X, B, A |
| DELETE (별칭) | A |
| EXEC | PR_SCM_SYS_LOG_BATCH, PR_SCP_ANL_PRODUCTION_PLAN_FIX_HIST_DATASET |

- 임시 테이블 이름 #TBLDYNAMIC_SCP0013FIX 가 SCP0013 이름을 씀. SCP0013 저장 로직과 공유 여부 확인 필요.

## 2. 공통코드 분기

| 호출 | code | 처리 SP | 테이블 | 현행 여부 |
|---|---|---|---|---|
| biz:CommonData.CommonDataList (<field:dtElectrodeType>:291) | LookupCommon | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 진입점 미연결 |

- LOOKUP 마스터 코드값(전극 유형 그룹 코드)은 Fact Pack 에 없음. 확인 필요.

## 3. FoxQuery 미등록, 직접 호출 SP

| 대상 | 내용 |
|---|---|
| FoxQuery 미등록 SP | 0건. FoxQuery 호출 8개 엔드포인트 MATCH |
| 비즈 서비스 경유 | biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveProductionPlanFix]. 키 SCP\Analysis\SCP0024_ProductionPlanFix#SaveProductionPlanFix 가 SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET 에 매칭됨. 화면 DataTable 을 테이블 파라미터로 넘김 (_innerRunProcedureCustomTable) |
| SP 내부 EXEC 전용 | PR_SCP_ANL_PRODUCTION_PLAN_FIX_HIST, PR_SCP_ANL_PRODUCTION_PLAN_FIX_HIST_DATASET |

## 4. Oracle 전환 시 확인 포인트

| No | SP | 확인 포인트 |
|---:|---|---|
| 1 | SCP0024_GET_PRODUCTION_PLAN_FIX | STRING_SPLIT 사용. 프로젝트 금지 키워드임. Oracle 분리 방식으로 바꿔야 함 |
| 2 | SCP0024_GET_PRODUCTION_PLAN_FIX | 날짜 컬럼 동적 피벗. W52, 일별 기간에서 컬럼 수가 Oracle 1000 한도(ORA-01792)를 넘는지 미측정. pivot_col_limit.py 점검 대상 |
| 3 | SCP0024_GET_PRODUCTION_PLAN_FIX | 결과 컬럼 이름 접두어 D_, W_, M_, "B_" 포함 규칙을 화면 SetSpreadColumn, InitSpreadDateColumn 이 씀. 컬럼 이름 그대로 유지 필요 |
| 4 | SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET | 입력이 테이블 파라미터(DataTable 13컬럼). Oracle 은 GTT 적재 또는 배열 파라미터 방식 결정 필요 |
| 5 | SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET | UPDATE, DELETE 대상이 별칭으로 추출됨. UPDATE 별칭 FROM 조인 구문 여부 원문 확인 필요. 해당하면 MERGE 로 바꿈 |
| 6 | SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET | 결과 셋 컬럼 result_code, result_cnt, err_message 를 화면이 읽음. 반환 형식 유지 필요 |
| 7 | SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET, PR_SCM_SYS_LOG_BATCH | SP 내부와 화면(1553)이 각각 SCM_SYS_LOG_BATCH 에 INSERT 함. 로그 행 수 AS-IS 대조 필요 |
| 8 | SCM0001_GET_SCP_DAY_PERIOD | CTE_DATE 재귀 여부, FN_MULTY_TIME, FN_WEEKOFDAY_DATE Oracle 존재 여부 확인 필요 |
| 9 | SCP0024_SAVE_PRODUCTION_PLAN_FIX | 진입점 미연결. 전환 대상 포함 여부 확인 필요 |
| 10 | 전체 | 사내 ZIOUI1 Oracle 에 이미 전환된 객체 여부는 이번 Fact Pack 범위 밖. 미확인 |

=== FILE: tobe_design.md ===
# SCP0024 TO-BE 설계 기초

## 1. 조회 조건

| 라벨 (원문) | AS-IS 컨트롤 | 필수 | 값 수집 | 초기값, 연동 |
|---|---|---|---|---|
| Division* | cboDivision | Y | getDivision:58 | 변경 시 SCM0001_GET_SCP_DAILY_PLAN_PERIOD 호출, btnWLast 라벨 변경 |
| Operation Group* | cboOperationGroup | Y | getOperationGroup:82 | 변경 이벤트 동작 확인 필요 |
| Plant Site | clbPlantSite | N | getPlantSite:106 | 변경 이벤트 동작 확인 필요 |
| Line | clbLine | N | getLine:131 | 항목 출처 확인 필요 |
| Bucket | cboBucketType | 확인 필요 | 확인 필요 | DM0003_GET_BUCKET_TYPE_CODE. 변경 시 Grid 표시만 바꿈 (재조회 없음) |
| Material | txtItemId + btnItemId | N | 확인 필요 | btnItemId 가 txtItemId 채움 |
| Electrode | cboElectrode | N | getElectrodeType:227 | Enabled 전환 조건 확인 필요 |
| Sum | chkSum | N | | 변경 시 Grid 표시만 바꿈. 초기값 false (DefineProperty:409) |
| Period* | dCalendar | Y | 확인 필요 | 초기 기간 SCM0001_GET_SCP_DAY_PERIOD. W26, W52, W{dailyPlanPeriod} 버튼으로 바꿈 |

- 필수 표시(*)는 LayoutControlItem 라벨 기준임. 조회 전 검증 메시지 원문은 Fact Pack 에 없음. 확인 필요.
- TB_FX_SearchCondition 109행 있음. 저장 조회 조건 기능 유지 여부 확인 필요.

## 2. 액션별 API 후보

| 액션 | AS-IS 진입점 | 호출 SP | API 후보 |
|---|---|---|---|
| 화면 열기 | Form_Load | DM0003_GET_BUCKET_TYPE_CODE, SCM0001_GET_SCP_DAILY_PLAN_PERIOD, SCM0001_GET_SCP_DAY_PERIOD, SCP0009_GET_SHEET_CALENDAR_3SPAN | Bucket 콤보 조회, division 계획 기간 조회, 기간 범위 조회, Grid 헤더 달력 조회 |
| 조회 | FindButton > FindData_Main | SCP0024_GET_PRODUCTION_PLAN_FIX, SCP0009_GET_SHEET_CALENDAR_3SPAN | 메인 조회 1건 + 헤더 달력 조회 1건 |
| Division 변경 | CboDivision_SelectedIndexChanged | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | division 계획 기간 조회 |
| W26, W52, W{n} | BtnW26_Click, BtnW52_Click, BtnWLast_Click | SCM0001_GET_SCP_DAY_PERIOD | 기간 범위 조회 |
| Unfix | BtnUnfix_Click > SaveData_FixInfo_U | SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET, PR_SCM_SYS_LOG_BATCH, 이어서 조회 SP 2개 | 고정 해제 저장 (행 목록 13컬럼) → 재조회 |
| Bucket 변경, Sum 체크 | cboBucketType_SelectedIndexChanged, chkSum_CheckedChanged | 없음 | FE 에서 컬럼 표시만 바꿈 |
| Grid 더블클릭 | SpdMain_CellDoubleClick | 없음 | 동작 확인 필요 |
| 저장 (미연결) | SaveData, SaveData_FixInfo | SCP0024_SAVE_PRODUCTION_PLAN_FIX | 진입점 미연결. 포함 여부 확인 필요 |

- Unfix 저장 요청 컬럼: p_active_flag, p_division_id, p_operation_group, p_scm_site_id, p_line_id, p_item_id, p_operation_id, p_yyyymmdd, p_qty, p_fix_reason, p_origin_division_id, p_electrode_type, p_user_id.
- Unfix 응답 컬럼: result_code, result_cnt, err_message.

## 3. division 별 Grid 변형

| division | 고정 컬럼 표시 수 | 차이 |
|---|---:|---|
| 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | 8 | ORIGIN_DIVISION_ID, ELECTRODE_TYPE 숨김 |
| EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 10 | ORIGIN_DIVISION_ID, ELECTRODE_TYPE 표시 |

- 판정식: `_division.Substring(0, 2).Equals("EE")` (InitSpread:475~481).
- 날짜 컬럼은 division 차이 없음. Bucket 과 Sum 체크로 D_, W_, M_ 표시를 바꿈 (SetSpreadColumn:719~751).

## 4. 권한 (C/R/U/D)

| 항목 | 사실 |
|---|---|
| TB_FX_GroupMenuAuth | SCP0024 행 13건. 그룹별 권한 값은 Fact Pack 에 없음, 확인 필요 |
| TB_FX_MenuItemInfo | 1건 |
| TB_FX_ProgramInfo | 1건 |
| TB_FX_Favorite | 12건 |
| R | 프레임워크 FindButton 사용 |
| U | btnUnfix 가 SCP_ANL_PRODUCTION_PLAN_FIX 를 INSERT, UPDATE, DELETE 함. 버튼 권한 제어 코드는 미추출, 확인 필요 |
| C, D | 화면 전용 생성, 삭제 버튼 없음. 프레임워크 저장 버튼 연결 여부 확인 필요 |

## 5. 미확정 사항

| No | 항목 |
|---:|---|
| 1 | SaveData, SaveData_FixInfo 진입점과 SCP0024_SAVE_PRODUCTION_PLAN_FIX 전환 포함 여부 |
| 2 | Unfix 저장 행 생성 블록 2곳(1393, 1445) 분기 조건, p_active_flag 값 |
| 3 | SpdMain_CellDoubleClick, SpdMain_TopChange, CboOperationGroup_SelectedIndexChanged, ClbPlantSite_SelectedIndexChanged 동작 |
| 4 | cboElectrode 항목 출처(CommonDataList LookupCommon 미연결)와 Enabled 전환 조건 |
| 5 | btnItemId 동작 (팝업 여부), usrButton1 표시 여부 |
| 6 | SCM_MST_SHEET_MEASURE PRODUCTION_PLAN_FIX 2행 MEASURE 값 |
| 7 | 메인 조회 피벗 컬럼 수와 Oracle 1000 한도 (미측정) |
| 8 | DAILY 에서 W_ 컬럼 최종 표시값 (SetSpreadColumn:719, 724) |
| 9 | 주석 처리된 호출 0건 |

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

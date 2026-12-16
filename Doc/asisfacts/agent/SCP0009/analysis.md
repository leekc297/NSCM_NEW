# SCP0009 Shipment Plan FG AS-IS 분석

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0009 |
| 클래스 | SCP0009_Shipment_Plan_FG |
| 도메인 | SCP (Analysis) |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0009_Shipment_Plan_FG\SCP0009_Shipment_Plan_FG.csproj |
| 시트 | Shipment Request(spdMain), Pegging Info(spdPeggingInfo), Plan Problem(spdPlanProblem) |
| Grid 구성 방식 | `HYBRID: META(프레임워크) + DB루프(코드) (+코드 표시/라벨 변경)` |
| 활성 엔드포인트 | 14종, 호출 지점 19곳 (endpoints.csv) |
| 주석 처리된 호출 | 9건, 현행 기능 집계 제외 |
| 확인 필요(파서) | 0건 |

## 2. 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0009_Shipment_Plan_FG\Properties\AssemblyInfo.cs | 34 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0009_Shipment_Plan_FG\SCP0009_Shipment_Plan_FG.cs | 4749 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0009_Shipment_Plan_FG\SCP0009_Shipment_Plan_FG.Designer.cs | 2005 |
| shared | 없음 (Fact Pack 기준) | - |
| legacy | 없음 (Fact Pack 기준) | - |

## 3. 기능 흐름 (진입점 → 메서드 → 엔드포인트)

| 진입점 | 경로 | 줄 | 엔드포인트 |
|---|---|---:|---|
| this.Load | Form_Load > InitControls | 499 | `biz:CommonData.CommonDataList` [code=LookupCommon] |
| this.Load | Form_Load > InitControls | 502 | `biz:CommonData.CommonDataList` [code=LookupCommon] |
| this.Load | Form_Load > InitControls > GetBucketType | 537 | `DM.DM0003_GET_BUCKET_TYPE_CODE` |
| this.Load | Form_Load > InitControls > GetLastRange | 4043 | `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` |
| this.Load | Form_Load > InitControls > GetDayRange | 4057 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| this.Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | 4011 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| FindButton | FindButton > FindData_Main | 1438 | `SCP.SCP0009_GET_SHIPMENT_PLAN_FG` |
| FindButton | FindButton > FindData_Main | 1486 | `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL` |
| FindButton | FindButton > FindData_Main | 1529 | `SCP.SCP0009_GET_SHIPMENT_PLAN_FG` |
| FindButton | FindButton > FindData_Main > InitSpread_2 > GetSpdTitle | 4011 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| SaveButton | SaveButton > SaveData_Main > Get_IsSaveYn | 3682 | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` |
| SaveButton | SaveButton > SaveData_Main | 3364 | `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFGWeekly] |
| SaveButton | SaveButton > SaveData_Main | 3364 | `SCP\Analysis\SCP0009_Shipment_Plan_FG#SaveShipmentPlanFGWeekly` |
| SaveButton | SaveButton > SaveData_Main > SCM_SYS_LOG_BATCH | 4707 | `SCP.PR_SCM_SYS_LOG_BATCH` |
| SaveButton | SaveButton > SaveData_Main > FindData_Main | 1438, 1486, 1529 | `SCP.SCP0009_GET_SHIPMENT_PLAN_FG`, `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL` |
| SaveButton | SaveButton > SaveData_Main > FindData_Main > InitSpread_2 > GetSpdTitle | 4011 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| btnFix.Click | BtnFix_Click > Get_IsSaveYn | 3682 | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` |
| btnFix.Click | BtnFix_Click > SaveData_FixInfo | 4587 | `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFGFix] |
| btnFix.Click | BtnFix_Click > SaveData_FixInfo | 4587 | `SCP\Analysis\SCP0009_Shipment_Plan_FG#SaveShipmentPlanFGFix` |
| btnFix.Click | BtnFix_Click > SaveData_FixInfo > SCM_SYS_LOG_BATCH | 4707 | `SCP.PR_SCM_SYS_LOG_BATCH` |
| btnFix.Click | BtnFix_Click > SaveData_FixInfo > FindData_Main (> InitSpread_2 > GetSpdTitle) | 1438, 1486, 1529, 4011 | 조회 SP 3종 재호출 |
| btnUnfix.Click | BtnUnfix_Click > Get_IsSaveYn | 3682 | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` |
| btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo | 4587 | `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFGFix], `SCP\Analysis\SCP0009_Shipment_Plan_FG#SaveShipmentPlanFGFix` |
| btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo > SCM_SYS_LOG_BATCH | 4707 | `SCP.PR_SCM_SYS_LOG_BATCH` |
| btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo > FindData_Main (> InitSpread_2 > GetSpdTitle) | 1438, 1486, 1529, 4011 | 조회 SP 3종 재호출 |
| btnNew.Click | BtnNew_Click > Get_IsSaveYn | 3682 | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` |
| btnNew.Click | BtnNew_Click > FindData_Main (> InitSpread_2 > GetSpdTitle) | 1438, 1486, 1529, 4011 | 조회 SP 3종 호출 |
| spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_PeggingInfo | 3832 | `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING` |
| spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_PlanProblem | 3900 | `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM` |
| spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_PlanProblem > InitSpread_2 > GetSpdTitle | 4011 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| cboBucketType.SelectedIndexChanged | cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle | 4011 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| btnMeasure.Click | btnMeasure_Click > InitSpread_2 > GetSpdTitle | 4011 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| btnColumn.Click | BtnColumn_Click > InitSpread_2 > GetSpdTitle | 4011 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| btnW26.Click | BtnW26_Click > GetDayRange | 4057 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| btnW52.Click | BtnW52_Click > GetDayRange | 4057 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| btnWLast.Click | BtnWLast_Click > GetDayRange | 4057 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl > GetLastRange | 4043 | `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` |
| cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > GetDayRange | 4057 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| clbTeam.SelectedIndexChanged | clbTeam_SelectedIndexChanged | 4740 | `biz:CommonData.CommonDataList` [code=EndCustomerByDivision40] |
| clbTeam.SelectedIndexChanged | clbTeam_SelectedIndexChanged | 4743 | `biz:CommonData.CommonDataList` [code=SiteByEndCustomer40] |

FindData_Main 안에서 `SCP.SCP0009_GET_SHIPMENT_PLAN_FG` 를 1438, 1529 두 곳에서 호출하고 `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL` 을 1486 에서 호출함. 세 호출을 고르는 분기 조건은 Fact Pack 에 없어 확인 필요.

## 4. 엔드포인트 전체

| 엔드포인트 | 상태 | 호출 수 | SP | 주요 참조 객체 |
|---|---|---:|---|---|
| `biz:CommonData.CommonDataList` [code=LookupCommon] | BIZ_MATCH | 2 | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| `biz:CommonData.CommonDataList` [code=EndCustomerByDivision40] | BIZ_MATCH | 1 | UP_FX_GetCommonDataList | SCM_MST_SITE_ITEM, SCM_MST_SSO_USER_INFO, SCM_MST_SSO_DEPT_INFO, SCM_ADM_LOOKUP_MASTER_DETAIL, STRING_SPLIT |
| `biz:CommonData.CommonDataList` [code=SiteByEndCustomer40] | BIZ_MATCH | 1 | UP_FX_GetCommonDataList, UP_FX_GETCOMMONDATALIST_DM | SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_MST_SSO_USER_INFO, SCM_MST_SSO_DEPT_INFO, TB_FX_USERGROUPAUTHEXTENTION, SCM_ADM_LOOKUP_MASTER_DETAIL, STRING_SPLIT |
| `DM.DM0003_GET_BUCKET_TYPE_CODE` | MATCH | 1 | DM0003_GET_BUCKET_TYPE_CODE | SCM_ADM_LOOKUP_MASTER_DETAIL |
| `SCP.SCP0009_GET_SHIPMENT_PLAN_FG` | MATCH | 2 | SCP0009_GET_SHIPMENT_PLAN_FG | SCP_ANL_SHIPMENT_PLAN_FG, HIST_SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_BOD_N_V_PLAN_H, SCP_ANL_SHIPMENT_PLAN_FIX, SCM_MST_SHEET_MEASURE, SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M 외, 임시 테이블 9개, 동적 SQL |
| `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL` | MATCH | 1 | SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL | 위와 같은 원장 테이블, 임시 테이블 11개, 동적 SQL |
| `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFGWeekly] | BIZ_MATCH | 1 | 아래 키로 연결 | - |
| `SCP\Analysis\SCP0009_Shipment_Plan_FG#SaveShipmentPlanFGWeekly` | MATCH | 1 | SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_WEEKLY | INSERT SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_FG_H, SCP_ANL_SHIPMENT_PLAN_FIX_H, SCM_SYS_LOG_BATCH |
| `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` | MATCH | 1 | SCP0013_GET_PLAN_TYPE_SAVE_YN | SCM_MST_MODELING, SCM_MST_PLAN_DETAIL, SCM_MST_PLAN, SCM_ADM_LOOKUP_MASTER_DETAIL |
| `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING` | MATCH | 1 | SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING | SCP_ANL_PROBLEM_REPORT_PEGGING, SCM_ADM_LOOKUP_MASTER_DETAIL, FN_GET_LOOKUP_CODE_DESC |
| `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM` | MATCH | 1 | SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM | SCP_ANL_PROBLEM_REPORT_DESC |
| `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | MATCH | 1 | SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M |
| `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | MATCH | 1 | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | SCM_MST_DIVISION |
| `SCP.SCM0001_GET_SCP_DAY_PERIOD` | MATCH | 1 | SCM0001_GET_SCP_DAY_PERIOD | SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL, FN_MULTY_TIME, FN_WEEKOFDAY_DATE |
| `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFGFix] | BIZ_MATCH | 1 | 아래 키로 연결 | - |
| `SCP\Analysis\SCP0009_Shipment_Plan_FG#SaveShipmentPlanFGFix` | MATCH | 1 | SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX_DATASET | INSERT SCP_ANL_SHIPMENT_PLAN_FIX, SCP_ANL_SHIPMENT_PLAN_FIX_H, SCM_SYS_LOG_BATCH |
| `SCP.PR_SCM_SYS_LOG_BATCH` | MATCH | 1 | PR_SCM_SYS_LOG_BATCH | INSERT SCM_SYS_LOG_BATCH |

저장 2종은 `biz:AppService.GeneralRunProcedureCustomTable` 이 DataNoSql.ExcuteProcedure > DataService.CommonRunProcedure > DataService.CommonRunProcedure2 > DataService._innerRunProcedureCustomTable 순서로 procedure 키를 SP 에 연결함.

## 5. 주석 처리된 호출 (9건)

| 줄 | 값 | 비고 |
|---:|---|---|
| 595 | SCP.SCP0011_GET_LAST_PLAN_VERSION | 주석 처리됨 |
| 3409 | (빈 값) | 주석 처리됨 |
| 3421 | SCP.SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG | 주석 처리됨 |
| 3422 | SCP.SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG | 주석 처리됨 |
| 3423 | SCP.SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG | 주석 처리됨 |
| 3899 | SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING | 주석 처리됨 |
| 4024 | SCP.GET_DATE_RANGE_1MONTH | 주석 처리됨 |
| 4025 | SCP.SCM0001_GET_SCP_PERIOD | 주석 처리됨 |
| 4638 | SCP.SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX | 주석 처리됨 |

## 6. 이벤트 배선 (23건)

| 대상 | 이벤트 | 핸들러 | 배선 위치 | 호출 엔드포인트 |
|---|---|---|---|---|
| this.clbTeam | SelectedIndexChanged | `clbTeam_SelectedIndexChanged` | Designer InitializeComponent:524 | CommonDataList EndCustomerByDivision40, SiteByEndCustomer40 |
| this.chkSum | CheckedChanged | `chkSum_CheckedChanged` | Designer InitializeComponent:756 | 없음. SetSpreadColumn 호출(4082) |
| this | Load | `Form_Load` | .ctor:295 | LookupCommon 2회, DM0003, SCM0001 2종, 3SPAN |
| this.btnProject | Click | `BtnProject_Click` | InitEvent:950 | 정적 추출 기준 없음 |
| this.btnItem_Id | Click | `BtnItem_Id_Click` | InitEvent:951 | 정적 추출 기준 없음 |
| this.spdMain | CellDoubleClick | `SpdMain_CellDoubleClick` | InitEvent:952 | PEGGING, PROBLEM, 3SPAN |
| this.cboBucketType | SelectedIndexChanged | `cboBucketType_SelectedIndexChanged` | InitEvent:953 | 3SPAN. chkAll 체크 시 SetSpreadColumn(4071) |
| this.btnMeasure | Click | `btnMeasure_Click` | InitEvent:954 | 3SPAN |
| this.spdMain | CellClick | `SpdMain_CellClick` | InitEvent:957 | 정적 추출 기준 없음 |
| this.spdMain | TopChange | `SpdMain_TopChange` | InitEvent:958 | 정적 추출 기준 없음 |
| this.spdMain | KeyUp | `SpdMain_KeyUp` | InitEvent:959 | 정적 추출 기준 없음 |
| this.btnFix | Click | `BtnFix_Click` | InitEvent:962 | SCP0013, SaveShipmentPlanFGFix, PR_SCM_SYS_LOG_BATCH, 조회 재호출 |
| this.btnUnfix | Click | `BtnUnfix_Click` | InitEvent:963 | SCP0013, SaveShipmentPlanFGFix, PR_SCM_SYS_LOG_BATCH, 조회 재호출 |
| this.btnNew | Click | `BtnNew_Click` | InitEvent:965 | SCP0013, 조회 SP 3종 |
| this.btnColumn | Click | `BtnColumn_Click` | InitEvent:968 | 3SPAN |
| this.btnW26 | Click | `BtnW26_Click` | InitEvent:970 | SCM0001_GET_SCP_DAY_PERIOD |
| this.btnW52 | Click | `BtnW52_Click` | InitEvent:971 | SCM0001_GET_SCP_DAY_PERIOD |
| this.btnWLast | Click | `BtnWLast_Click` | InitEvent:972 | SCM0001_GET_SCP_DAY_PERIOD |
| cboDivision | SelectedIndexChanged | `CboDivision_SelectedIndexChanged` | InitEvent:974 | SCM0001_GET_SCP_DAILY_PLAN_PERIOD |
| cboBizType | SelectedIndexChanged | `CboBizType_SelectedIndexChanged` | InitEvent:975 | 정적 추출 기준 없음 |
| cboPlanDate | SelectedIndexChanged | `CboPlanDate_SelectedIndexChanged` | InitEvent:976 | SCM0001_GET_SCP_DAY_PERIOD |
| cboPlanType | SelectedIndexChanged | `CboPlanType_SelectedIndexChanged` | InitEvent:977 | 정적 추출 기준 없음 |
| cboPlanSeq | SelectedIndexChanged | `CboPlanSeq_SelectedIndexChanged` | InitEvent:978 | 정적 추출 기준 없음 |

## 7. Grid 구성 방식

구성 방식: `HYBRID: META(프레임워크) + DB루프(코드) (+코드 표시/라벨 변경)`

| 단계 | 위치 | 내용 |
|---|---|---|
| 시트 생성 | CreateSpread:634, 638, 641 | AddSheet 로 Shipment Request(인자 3, 1, 35), Pegging Info(1, 1, 50), Plan Problem(1, 1, 35) 생성. 인자 의미 확인 필요 |
| 메타 컬럼 | InitSpread_2:662, 726, 745 | SpreadInfo.SetSheetHeaderColumn 이 SCM_MST_SHEET_COLUMNS 를 읽음. 헤더 행 수 Shipment Request 3, Pegging Info 1, Plan Problem 1 |
| 날짜 컬럼 타이틀 | InitSpread_2:660 > GetSpdTitle:4011 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 결과로 날짜 컬럼 목록 생성 |
| DB 루프 컬럼 | InitSpreadDateColumn:901, 904 | 컬럼명에 "B_" 포함이면 AddTextColumn 폭 0 숨김, 그 외 AddNumColumn 폭 70 표시 |
| 주말 색 | InitSpreadDateColumn:908 | DAY_CODE SAT 파랑, SUN 빨강 |
| 헤더 병합 | InitSpreadDateColumn:914~942 | 0행 LARGE_CLASS_LABEL_NAME, 1행 SMALL_CLASS_LABEL_NAME, 2행 "SUM" 병합 |
| Bucket 표시 | SetSpreadColumn:4091~4115 | 컬럼 Tag 접두어 D_, W_, M_ 와 cboBucketType(DAILY, WEEKLY, MONTHLY), chkSum 으로 표시 전환 |
| 굵은 글꼴 | InitSpread_2:666, 667 | from_site_name, transport_mode Bold |

Measure 행 기준은 SCM_MST_SHEET_MEASURE 10행(시트 "Shipment Plan FG")임.

## 8. Division별 차이 (grid_effective 기준 표시 컬럼 수)

| 시트 | 40 | 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC |
|---|---:|---:|---:|
| Shipment Request | 27 | 17 | 20 |
| Pegging Info | 19 | 19 | 22 |
| Plan Problem | 12 | 12 | 12 |

| 조건 | 시트 | 컬럼 | 결과 |
|---|---|---|---|
| division 앞 2자리 EE 아님 | Shipment Request, Pegging Info | ORIGIN_TO_DIVISION_ID, ELECTRODE_TYPE, ORIGIN_FROM_DIVISION_ID | 숨김 |
| division 앞 2자리 EE | Shipment Request, Pegging Info | 위 3개 | 표시 |
| division == "40" | Shipment Request | EXTRA_SPEC | 40 만 표시 |
| division 40 아님 | Shipment Request | product_group, cell_model, cell_pack_count, application, min_capacity, soldto_customer, model_spec, model_version, spec_version | 숨김 |
| division 40 | Shipment Request | 위 9개 | 표시 |

메타에서 필수(USER_SELECTABLE_FLAG='N')인 ELECTRODE_TYPE, ORIGIN_TO_DIVISION_ID, EXTRA_SPEC 3개를 코드가 division 조건으로 숨김.

## 9. 확인 필요

| 번호 | 항목 | 내용 |
|---:|---|---|
| 1 | FindData_Main 분기 | 1438, 1486, 1529 세 호출 중 어느 조건에서 어느 SP 를 쓰는지 확인 필요 |
| 2 | 핸들러 내부 | BtnProject_Click, BtnItem_Id_Click, SpdMain_CellClick, SpdMain_TopChange, SpdMain_KeyUp, CboBizType_SelectedIndexChanged, CboPlanType_SelectedIndexChanged, CboPlanSeq_SelectedIndexChanged 의 동작은 엔드포인트가 없어 Fact Pack 에 없음. 확인 필요 |
| 3 | GetIsEditable | dtEditable 의 is_editable, PLAN_STATUS, confirm_yn 값 출처 SP 확인 필요 |
| 4 | SetSpreadColumn DAILY | 4091(D_, W_ 표시)과 4095(M_, W_ 를 chkSum 값으로)가 W_ 를 같이 다룸. 최종 W_ 표시 여부 확인 필요 |
| 5 | grid_effective CODE_ONLY_CHANGE | Pegging Info 10건, Plan Problem 10건이 메타 행 없이 코드 변경만 잡힘. 실제 대상 시트 확인 필요 |
| 6 | Measure 10행 | SCM_MST_SHEET_MEASURE 행 내용 확인 필요 |
| 7 | 실행 결과 매칭 | grid 단계 실행 결과와 매칭된 시트 없음. SP 실행 확인 필요 |
| 8 | SP 내부 별칭 | UPDATE:A, UPDATE:B, UPDATE:X, DELETE:A 대상 테이블 확인 필요 |

=== FILE: analysis.md ===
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

=== FILE: source_links.md ===
# SCP0009 소스 링크

기준 경로: `06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/`

## 1. 엔드포인트 호출 지점 (19곳)

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L499) | InitControls | 499 | `biz:CommonData.CommonDataList` [code=LookupCommon] |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L502) | InitControls | 502 | `biz:CommonData.CommonDataList` [code=LookupCommon] |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L537) | GetBucketType | 537 | `DM.DM0003_GET_BUCKET_TYPE_CODE` |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L1438) | FindData_Main | 1438 | `SCP.SCP0009_GET_SHIPMENT_PLAN_FG` |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L1486) | FindData_Main | 1486 | `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL` |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L1529) | FindData_Main | 1529 | `SCP.SCP0009_GET_SHIPMENT_PLAN_FG` |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L3364) | SaveData_Main | 3364 | `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFGWeekly] |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L3364) | SaveData_Main | 3364 | `SCP\Analysis\SCP0009_Shipment_Plan_FG#SaveShipmentPlanFGWeekly` → SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_WEEKLY |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L3682) | Get_IsSaveYn | 3682 | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L3832) | FindData_PeggingInfo | 3832 | `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING` |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L3900) | FindData_PlanProblem | 3900 | `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM` |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L4011) | GetSpdTitle | 4011 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L4043) | GetLastRange | 4043 | `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L4057) | GetDayRange | 4057 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L4587) | SaveData_FixInfo | 4587 | `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFGFix] |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L4587) | SaveData_FixInfo | 4587 | `SCP\Analysis\SCP0009_Shipment_Plan_FG#SaveShipmentPlanFGFix` → SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX_DATASET |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L4707) | SCM_SYS_LOG_BATCH | 4707 | `SCP.PR_SCM_SYS_LOG_BATCH` |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L4740) | clbTeam_SelectedIndexChanged | 4740 | `biz:CommonData.CommonDataList` [code=EndCustomerByDivision40] |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L4743) | clbTeam_SelectedIndexChanged | 4743 | `biz:CommonData.CommonDataList` [code=SiteByEndCustomer40] |

## 2. 이벤트 배선 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0009_Shipment_Plan_FG.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.Designer.cs#L524) | InitializeComponent | 524 | clbTeam.SelectedIndexChanged += clbTeam_SelectedIndexChanged |
| [SCP0009_Shipment_Plan_FG.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.Designer.cs#L756) | InitializeComponent | 756 | chkSum.CheckedChanged += chkSum_CheckedChanged |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L295) | .ctor | 295 | Load += Form_Load |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L950) | InitEvent | 950 | btnProject.Click += BtnProject_Click |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L951) | InitEvent | 951 | btnItem_Id.Click += BtnItem_Id_Click |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L952) | InitEvent | 952 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L953) | InitEvent | 953 | cboBucketType.SelectedIndexChanged += cboBucketType_SelectedIndexChanged |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L954) | InitEvent | 954 | btnMeasure.Click += btnMeasure_Click |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L957) | InitEvent | 957 | spdMain.CellClick += SpdMain_CellClick |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L958) | InitEvent | 958 | spdMain.TopChange += SpdMain_TopChange |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L959) | InitEvent | 959 | spdMain.KeyUp += SpdMain_KeyUp |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L962) | InitEvent | 962 | btnFix.Click += BtnFix_Click |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L963) | InitEvent | 963 | btnUnfix.Click += BtnUnfix_Click |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L965) | InitEvent | 965 | btnNew.Click += BtnNew_Click |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L968) | InitEvent | 968 | btnColumn.Click += BtnColumn_Click |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L970) | InitEvent | 970 | btnW26.Click += BtnW26_Click |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L971) | InitEvent | 971 | btnW52.Click += BtnW52_Click |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L972) | InitEvent | 972 | btnWLast.Click += BtnWLast_Click |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L974) | InitEvent | 974 | cboDivision.SelectedIndexChanged += CboDivision_SelectedIndexChanged |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L975) | InitEvent | 975 | cboBizType.SelectedIndexChanged += CboBizType_SelectedIndexChanged |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L976) | InitEvent | 976 | cboPlanDate.SelectedIndexChanged += CboPlanDate_SelectedIndexChanged |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L977) | InitEvent | 977 | cboPlanType.SelectedIndexChanged += CboPlanType_SelectedIndexChanged |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L978) | InitEvent | 978 | cboPlanSeq.SelectedIndexChanged += CboPlanSeq_SelectedIndexChanged |

## 3. Grid 구성 코드

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L634) | CreateSpread | 634 | AddSheet Shipment Request (3, 1, 35) |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L638) | CreateSpread | 638 | AddSheet Pegging Info (1, 1, 50) |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L641) | CreateSpread | 641 | AddSheet Plan Problem (1, 1, 35) |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L660) | InitSpread_2 | 660 | GetSpdTitle 호출 |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L662) | InitSpread_2 | 662 | SetSheetHeaderColumn(spdInfo, 3) Shipment Request |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L664) | InitSpread_2 | 664 | InitSpreadDateColumn(spdInfo, siMain.nIdxData) |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L666) | InitSpread_2 | 666~667 | from_site_name, transport_mode Bold |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L686) | InitSpread_2 | 686~694 | EE 여부로 ORIGIN_TO_DIVISION_ID, ELECTRODE_TYPE, ORIGIN_FROM_DIVISION_ID 표시 전환 |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L697) | InitSpread_2 | 697 | EXTRA_SPEC Visible = (division == "40") |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L701) | InitSpread_2 | 701~721 | division 40 여부로 9개 컬럼 표시 전환 |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L726) | InitSpread_2 | 726 | SetSheetHeaderColumn(spdInfo, 1) Pegging Info |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L731) | InitSpread_2 | 731~739 | Pegging Info EE 여부 3개 컬럼 표시 전환 |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L745) | InitSpread_2 | 745 | SetSheetHeaderColumn(spdInfo, 1) Plan Problem |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L901) | InitSpreadDateColumn | 901, 904 | "B_" 컬럼 AddTextColumn 폭 0, 그 외 AddNumColumn 폭 70 |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L908) | InitSpreadDateColumn | 908 | SAT 파랑, SUN 빨강 |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L914) | InitSpreadDateColumn | 914~942 | ColumnHeaderSpan 대분류, 소분류, "SUM" |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L1586) | FindData_Main | 1586 | 조회 결과 1행 이상이면 SetSpreadColumn |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L4071) | cboBucketType_SelectedIndexChanged | 4071 | chkAll 체크, siMain 있음 조건 SetSpreadColumn |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L4082) | chkSum_CheckedChanged | 4082 | siMain 있음 조건 SetSpreadColumn |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L4091) | SetSpreadColumn | 4091~4115 | Bucket 별 D_, W_, M_ 컬럼 표시 전환 |

## 4. 저장 파라미터 구성

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L2951) | SaveData_Main | 2951~2998 | dr 에 p_active_flag ~ p_time_zone 설정 |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L3006) | SaveData_Main | 3006~ | dRow 에 같은 파라미터 설정. 끝 줄은 meta_reads.csv 잘림으로 확인 필요 |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L1575) | FindData_Main | 1575 | dsBinding.Tables[1].Rows[0]["plan_start_date"] 읽음 |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L2103) | InsertRow | 2103~2277 | dr, row 에서 division_id, ITEM_ID, MEASURE_LABEL 등 복사 |

## 5. 주석 처리된 호출

| 파일 | 줄 | 내용 |
|---|---:|---|
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L595) | 595 | SCP.SCP0011_GET_LAST_PLAN_VERSION 주석 처리됨 |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L3409) | 3409 | 빈 값 주석 처리됨 |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L3421) | 3421~3423 | SCP.SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG 3줄 주석 처리됨 |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L3899) | 3899 | SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING 주석 처리됨 |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L4024) | 4024 | SCP.GET_DATE_RANGE_1MONTH 주석 처리됨 |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L4025) | 4025 | SCP.SCM0001_GET_SCP_PERIOD 주석 처리됨 |
| [SCP0009_Shipment_Plan_FG.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0009_Shipment_Plan_FG/SCP0009_Shipment_Plan_FG.cs#L4638) | 4638 | SCP.SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX 주석 처리됨 |

=== FILE: web_components.md ===
# SCP0009 Web 컴포넌트 매핑

## 1. 조회조건 컨트롤 매핑

라벨은 props.csv 의 LayoutControlItem.Text 또는 컨트롤 Text 원문임. props.csv 잘림으로 라벨 행을 못 본 컨트롤은 '확인 필요'로 적음.

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 컴포넌트 |
|---|---|---|---|---|
| cboDivision | UsrCombo | Division* | 136x20 | 단일 선택 콤보, 필수 |
| cboBizType | UsrCombo | Operation Group* | 77x20 | 단일 선택 콤보, 필수 |
| cboPlanDate | UsrCombo | Plan-date* | 126x20 | 단일 선택 콤보, 필수 |
| cboPlanType | UsrCombo | Plan-type* | 117x20 | 단일 선택 콤보, 필수 |
| cboPlanSeq | UsrCombo | Seq* | 138x20 | 단일 선택 콤보, 필수 |
| cboBucketType | UsrCombo | Bucket | 82x20 | 단일 선택 콤보 |
| txtProject | UsrMultiLineEditor | Project | 100x21 | 다건 입력 텍스트 |
| btnProject | UsrButton | 텍스트 없음 | 39x25 | 팝업 호출 버튼 |
| txtItem_Id | UsrMultiLineEditor | Model | 100x21 | 다건 입력 텍스트 |
| btnItem_Id | UsrButton | 텍스트 없음 | 39x25 | 팝업 호출 버튼 |
| clbElecType | UsrCheckedList | Electrode | 114x21 | 다중 선택 콤보 |
| clbTeam | UsrCheckedList2 | 확인 필요 | 100x21 | 다중 선택 콤보 |
| clbCustomer | UsrCheckedList2 | 확인 필요 | 311x21 | 다중 선택 콤보 |
| clbFromSite | UsrCheckedList2 | 확인 필요 | 221x21 | 다중 선택 콤보 |
| clbToSite | UsrCheckedList2 | 확인 필요 (lblToSite 항목 있음) | 101x21 | 다중 선택 콤보 |
| dCalendar | UsrDateRangePicker3 | 확인 필요 | 210x22 | 기간 선택 |
| btnWLast | UsrButton | W | 56x21 | 기간 단축 버튼 |
| btnW26 | UsrButton | W26 | 56x21 | 기간 단축 버튼 |
| btnW52 | UsrButton | W52 | 56x21 | 기간 단축 버튼 |
| chkAll | UsrCheckBox | ALL | 56x25 | 체크박스 |
| chkSum | UsrCheckBox | Sum | 42x20 | 체크박스 |
| btnMeasure | UsrButton | 텍스트 없음 | 39x25 | Measure 선택 버튼 |
| btnColumn | UsrButton | 항목 Text "layoutControlItem2" (표시 여부 확인 필요) | 40x25 | 컬럼 설정 버튼 |
| btnNew | UsrButton | New | 98x21 | 버튼 |
| btnFix | UsrButton | Fix | 98x21 | 버튼 |
| btnUnfix | UsrButton | Unfix | 98x21 | 버튼 |
| usrCheckBox1 | UsrCheckBox | 확인 필요 | 확인 필요 | splitContainer2.Panel2 체크박스 |
| usrButton1 | UsrButton | 확인 필요 | 75x23 | 부모 없음. 사용 여부 확인 필요 |

## 2. 화면 배치

| 영역 | AS-IS | 값 |
|---|---|---|
| 조회조건 | usrConditionPanel1 | Dock Top, 1453x97, UsrPanelType HidePanel |
| 조회조건 내부 | usrLayoutControl2 | Dock Fill, 1453x97. layoutControlGroup2 1453x99 |
| 본문 1차 분할 | splitContainer1 | Panel1 spdMain(Shipment Request), Panel2 splitContainer2 |
| 본문 2차 분할 | splitContainer2 | Panel1 spdPeggingInfo(Pegging Info), Panel2 usrCheckBox1 + spdPlanProblem(Plan Problem) |

splitContainer1, splitContainer2 의 Orientation, SplitterDistance, Size 는 props.csv 잘림 구간에 있어 분할 방향과 비율 확인 필요.

## 3. 시트별 Grid 컬럼 (grid_effective 기준)

### 3-1. Shipment Request (spdMain, 헤더 3행)

메타 44행(SCM_MST_SHEET_COLUMNS), 숨김 메타 14행, 표시 대상 30행. 날짜 컬럼은 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 결과로 코드가 추가함.

| 컬럼 | 라벨 | 메타 | 40 | 81 계열, 82 | EE 계열 |
|---|---|---|---|---|---|
| DIVISION_ID | Division | 필수 | 표시 | 표시 | 표시 |
| biz_type_name | Operation Group | 필수 | 표시 | 표시 | 표시 |
| item_id | Model | 필수 | 표시 | 표시 | 표시 |
| nick_name | Nick Name | 필수 | 표시 | 표시 | 표시 |
| to_site_name | To Site | 필수 | 표시 | 표시 | 표시 |
| boh | BOH (To Site) | 필수 | 표시 | 표시 | 표시 |
| ELECTRODE_TYPE | Electrode Type | 필수 | 숨김 | 숨김 | 표시 |
| ORIGIN_TO_DIVISION_ID | Origin To Div | 필수 | 숨김 | 숨김 | 표시 |
| EXTRA_SPEC | Extra Spec | 필수 | 표시 | 숨김 | 숨김 |
| ORIGIN_FROM_DIVISION_ID | Origin From Div | 기본 | 숨김 | 숨김 | 표시 |
| product_group | Product Group | 기본 | 표시 | 숨김 | 숨김 |
| cell_model | Cell Model | 기본 | 표시 | 숨김 | 숨김 |
| cell_pack_count | Cell Pack Count | 기본 | 표시 | 숨김 | 숨김 |
| application | Application | 기본 | 표시 | 숨김 | 숨김 |
| min_capacity | Min Capacity | 기본 | 표시 | 숨김 | 숨김 |
| soldto_customer | Sold Customer | 기본 | 표시 | 숨김 | 숨김 |
| model_spec | Model Spec | 기본 | 표시 | 숨김 | 숨김 |
| model_version | Model Version | 기본 | 표시 | 숨김 | 숨김 |
| spec_version | Spec && Version | 기본 | 표시 | 숨김 | 숨김 |
| DEPT_NAME_KO | Team | 기본 | 표시 | 표시 | 표시 |
| ENERGY | Energy kWh | 기본 | 표시 | 표시 | 표시 |
| from_site_name | From Site | 기본, Bold | 표시 | 표시 | 표시 |
| incoterms | Incoterms | 기본 | 표시 | 표시 | 표시 |
| ITEM_TYPE | Item Type | 기본 | 표시 | 표시 | 표시 |
| lt_day | L/T(Day) | 기본 | 표시 | 표시 | 표시 |
| measure_label | Measure | 기본 | 표시 | 표시 | 표시 |
| project_code | Project Code | 기본 | 표시 | 표시 | 표시 |
| PROJECT_NAME | Project | 기본 | 표시 | 표시 | 표시 |
| PROJECT_OWNER | Project Owner | 기본 | 표시 | 표시 | 표시 |
| transport_mode | Trans Mode | 기본, Bold | 표시 | 표시 | 표시 |
| 표시 합계 | | | 27 | 17 | 20 |

메타 숨김 14개: biz_type, BOD_FROM_YYYYMMDD, bod_id, BOD_TO_YYYYMMDD, from_site, KEY_IDX, measure, measure_order_no, plan_start_yyyymmdd, plan_type, seq, SHIP_FROZEN, to_site, to_yyyymmdd.

날짜 컬럼 규칙(InitSpreadDateColumn, SetSpreadColumn):

| 규칙 | 값 |
|---|---|
| 컬럼명에 "B_" 포함 | Text 컬럼, 폭 0, 숨김 |
| 그 외 | 숫자 컬럼, 폭 70 |
| 헤더 0행 | LARGE_CLASS_LABEL_NAME 병합, 시작 칸 "SUM" |
| 헤더 1행 | SMALL_CLASS_LABEL_NAME 병합, "SUM" |
| 헤더 2행 | COLUMN_LABEL_NAME |
| 주말 글자색 | SAT 파랑, SUN 빨강 |
| Bucket DAILY | D_, W_ 표시. M_, W_ 는 chkSum 값 |
| Bucket WEEKLY | D_ 숨김, W_ 표시, M_ 는 chkSum 값 |
| Bucket MONTHLY | D_, W_ 숨김, 그 외 표시 |

### 3-2. Pegging Info (spdPeggingInfo, 헤더 1행)

메타 24행, 숨김 2행(PROBLEM_TYPE, REQUIRED_QTY), 표시 대상 22행.

| 컬럼 | 라벨 | 40, 81 계열, 82 | EE 계열 |
|---|---|---|---|
| DIVISION_ID | Division | 표시 | 표시 |
| biz_type_name | Operation Group | 표시 | 표시 |
| OPERATION_GROUP | Operation Group | 표시 | 표시 |
| item_id | Model | 표시 | 표시 |
| FROM_SITE | From Site | 표시 | 표시 |
| to_site | To Site | 표시 | 표시 |
| ELECTRODE_TYPE | Electrode Type | 숨김 | 표시 |
| ORIGIN_FROM_DIVISION_ID | Origin From Div | 숨김 | 표시 |
| ORIGIN_TO_DIVISION_ID | Origin To Div | 숨김 | 표시 |
| problem_seq | Problem Seq | 표시 | 표시 |
| ENG_PROBLEM_TYPE | Problem Type | 표시 | 표시 |
| ENG_PROBLEM_DESC | Problem Desc | 표시 | 표시 |
| problem_qty | Problem Qty | 표시 | 표시 |
| PEGGING_OPERATION | Pegging Operation | 표시 | 표시 |
| STOCK_PLAN_LOT_ID | Stock Plan Lot Id | 표시 | 표시 |
| PLANNED_QTY | Planned Qty | 표시 | 표시 |
| PLAN_START_DATE | Start Date | 표시 | 표시 |
| PLAN_END_DATE | End Date | 표시 | 표시 |
| DUE_DATE | Due Date | 표시 | 표시 |
| LPST | LPST | 표시 | 표시 |
| REQUEST_TIME | Request Date | 표시 | 표시 |
| RESPONSE_TIME | Response Date | 표시 | 표시 |
| 표시 합계 | | 19 | 22 |

### 3-3. Plan Problem (spdPlanProblem, 헤더 1행)

메타 12행, division 차이 없음, 14개 division 12컬럼.

| 컬럼 | 라벨 |
|---|---|
| nick_name | Nick Name |
| to_site_name | To Site |
| boh | BOH (To Site) |
| ELECTRODE_TYPE | Electrode Type |
| ORIGIN_TO_DIVISION_ID | Origin To Div |
| EXTRA_SPEC | Extra Spec |
| problem_seq | Problem Seq |
| ENG_PROBLEM_TYPE | Problem Type |
| ENG_PROBLEM_DESC | Problem Desc |
| problem_qty | Problem Qty |
| REQUEST_TIME | Request Date |
| RESPONSE_TIME | Response Date |

grid_effective 에 Pegging Info 10건, Plan Problem 10건이 메타 없이 CODE_ONLY_CHANGE 로 잡힘. 코드 분기는 Shipment Request 조건 안에 있어 대상 시트 확인 필요.

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 데이터 출처 | 채우는 시점 |
|---|---|---|---|
| Shipment Request | META+코드연결 | `SCP.SCP0009_GET_SHIPMENT_PLAN_FG`, `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL` | 조회, 저장 후, Fix, Unfix 후, New |
| Pegging Info | META+코드연결 | `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING` | spdMain 셀 더블클릭 |
| Plan Problem | META+코드연결 | `SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM` | spdMain 셀 더블클릭 |

더블클릭 행에서 넘기는 키 컬럼은 Fact Pack 에 없어 확인 필요.

=== FILE: oracle_migration.md ===
# SCP0009 Oracle 전환 분석

## 1. 호출 SP 인벤토리 (12개)

| SP | 호출 엔드포인트 | 구분 | 쓰기 대상 | 하위 EXEC |
|---|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | DM.DM0003_GET_BUCKET_TYPE_CODE | 조회 | 없음 | 없음 |
| SCP0009_GET_SHIPMENT_PLAN_FG | SCP.SCP0009_GET_SHIPMENT_PLAN_FG | 조회 | 임시 테이블만 | 없음 |
| SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL | SCP.SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL | 조회 | 임시 테이블만 | 없음 |
| SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_WEEKLY | SCP\Analysis\SCP0009_Shipment_Plan_FG#SaveShipmentPlanFGWeekly | 저장 | SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_FG_H, SCP_ANL_SHIPMENT_PLAN_FIX_H, SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH_CALL_TRAN, PR_SCP_ANL_SHIPMENT_PLAN_FG_FIX_HIST_DATASET, PR_SCP_ANL_SHIPMENT_PLAN_FG_HIST_DATASET |
| SCP0013_GET_PLAN_TYPE_SAVE_YN | SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN | 조회 | 없음 | 없음 |
| SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING | SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING | 조회 | 없음 | 없음 |
| SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM | SCP.SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM | 조회 | 없음 | 없음 |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | 조회 | 없음 | 없음 |
| SCM0001_GET_SCP_DAILY_PLAN_PERIOD | SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD | 조회 | 없음 | 없음 |
| SCM0001_GET_SCP_DAY_PERIOD | SCP.SCM0001_GET_SCP_DAY_PERIOD | 조회 | 없음 | 없음 |
| SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX_DATASET | SCP\Analysis\SCP0009_Shipment_Plan_FG#SaveShipmentPlanFGFix | 저장 | SCP_ANL_SHIPMENT_PLAN_FIX, SCP_ANL_SHIPMENT_PLAN_FIX_H, SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH, PR_SCP_ANL_SHIPMENT_PLAN_FG_FIX_HIST_DATASET |
| PR_SCM_SYS_LOG_BATCH | SCP.PR_SCM_SYS_LOG_BATCH | 로그 | SCM_SYS_LOG_BATCH | 없음 |

## 2. SP별 참조 객체

| SP | 원장, 마스터 | 함수 | 임시 테이블 | 동적 SQL |
|---|---|---|---|---|
| SCP0009_GET_SHIPMENT_PLAN_FG | SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCM_MST_SHEET_MEASURE, SCP_ANL_BOD_N_V_PLAN_H, SCP_ANL_SHIPMENT_PLAN_FG, HIST_SCP_ANL_SHIPMENT_PLAN_FG, SCM_ITEM_M_SN, SCM_MST_SITE, SCM_ADM_LOOKUP_MASTER_DETAIL, SSP_MST_MODEL_USER, SCM_DNM_EXFACTORY_RESULT, SCM_DNM_SCS_SHIP_RESULT, SCP_MST_FINAL_ITEM, SSP_ANL_SHIP_CONFIRM, SCM_MST_SITE_ITEM, SCM_MST_PLAN_DETAIL, SCM_MST_MODELING, SCM_MST_PLAN, SCP_PLAN_VERSION_V, SCP_ANL_SHIPMENT_PLAN_FIX, SCM_MST_ITEM_SN, SCM_MST_DIVISION | STRING_SPLIT, FN_GET_ITEM_LIKE_CONDITION, FN_GET_ITEM_NICKNAME, FN_GET_DIVISION_DIV, FN_SCM_GET_WHERE_SQL, SCM_ARR_SPL_VAL, FN_SCM_SPLIT | 9개 (#TMP_SCP0009_MEASURE, #TMP_SCP0009_STD, #TMPSCP0009_RESULT_TEMP, #TMP_SCP0009_FG_VALUE, #TMP_SCP0009_ADD_MEASURE, #TMP_SCP0009_PLAN, #TMP_SCP0009_RSLT_TMP, #TMP_SCP0009_RSLT, #TMP_SCP0009_FNL_RSLT_PLAN) | 있음 |
| SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL | 위 목록에서 SCM_ITEM_M_SN 없음, 나머지 같음 | 위와 같음 | 11개 (위 목록에서 #TMP_SCP0009_FG_VALUE 없음, #TMP_SCP0009_ADD_CALENDAR, #TMP_SCP0009_RSLT_TMP2, #TMPSCP0009_RESULT_TEMP0 추가) | 있음 |
| SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_WEEKLY | SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_FIX, SCP_MST_BOD_N_V, SCM_SYS_CALENDAR_M, SCP_MST_SHIPMENT_LOT_SIZE, SCM_ADM_LOOKUP_MASTER_DETAIL | FN_MULTY_TIME, FN_WEEKOFDAY_DATE | 4개 (#TBLDYNAMIC_SCP0009, #LAST_INFO_TABLE, #SHIPMENT_EXIST_DATA, #SHIPMENT_EXIST_INFO) | 있음 |
| SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX_DATASET | SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_FIX | 없음 | 1개 (#TBLDYNAMIC_SCP0009FIX) | 없음 |
| SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING | SCP_ANL_PROBLEM_REPORT_PEGGING, SCM_ADM_LOOKUP_MASTER_DETAIL | FN_GET_LOOKUP_CODE_DESC, FN_SCM_SPLIT | 없음 | 없음 |
| SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM | SCP_ANL_PROBLEM_REPORT_DESC | FN_SCM_SPLIT | 없음 | 없음 |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M | 없음 | 없음 | 없음 |
| SCM0001_GET_SCP_DAILY_PLAN_PERIOD | SCM_MST_DIVISION | 없음 | 없음 | 없음 |
| SCM0001_GET_SCP_DAY_PERIOD | SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL, CTE_DATE | FN_MULTY_TIME, FN_WEEKOFDAY_DATE | 없음 | 없음 |
| SCP0013_GET_PLAN_TYPE_SAVE_YN | SCM_MST_MODELING, SCM_MST_PLAN_DETAIL, SCM_MST_PLAN, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | 없음 | 없음 |
| DM0003_GET_BUCKET_TYPE_CODE | SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | 없음 | 없음 |
| PR_SCM_SYS_LOG_BATCH | SCM_SYS_LOG_BATCH | 없음 | 없음 | 없음 |

GET 2종의 PLAN_SSP, RESULT_ERP_C_EXIST, RESULT_ERP_C_NON 은 SELECT 대상으로 잡혔음. 테이블과 CTE 구분 확인 필요.

## 3. 공통코드 분기 (CommonData.CommonDataList)

| code | 호출 위치 | 처리 SP | 참조 테이블 |
|---|---|---|---|
| LookupCommon | InitControls:499, 502 | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| EndCustomerByDivision40 | clbTeam_SelectedIndexChanged:4740 | UP_FX_GetCommonDataList | SCM_MST_SITE_ITEM, SCM_MST_SSO_USER_INFO, SCM_MST_SSO_DEPT_INFO, SCM_ADM_LOOKUP_MASTER_DETAIL, STRING_SPLIT |
| SiteByEndCustomer40 | clbTeam_SelectedIndexChanged:4743 | UP_FX_GetCommonDataList, UP_FX_GETCOMMONDATALIST_DM | SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_MST_SSO_USER_INFO, SCM_MST_SSO_DEPT_INFO, TB_FX_USERGROUPAUTHEXTENTION, SCM_ADM_LOOKUP_MASTER_DETAIL, STRING_SPLIT |

LookupCommon 2회 호출의 lookup 코드값은 Fact Pack 에 없어 확인 필요. clbTeam 분기는 UserInfoContext.Current NowGroupID 를 읽음.

## 4. FoxQuery 미등록, 직접 호출

| 엔드포인트 | 경로 | SP |
|---|---|---|
| `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFGWeekly] | DataNoSql.ExcuteProcedure > DataService.CommonRunProcedure > DataService.CommonRunProcedure2 > DataService._innerRunProcedureCustomTable | SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_WEEKLY |
| `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFGFix] | 위와 같음 | SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX_DATASET |

저장 2종은 FoxQuery 키(fox) 대신 procedure 키 `SCP\Analysis\SCP0009_Shipment_Plan_FG#...` 로 SP 를 찾고 DataTable 을 통째로 넘기는 CustomTable 방식임. 나머지 조회 SP 10개는 FoxQuery MATCH 임.

## 5. 저장 파라미터

| SP | 화면이 넘기는 컬럼 |
|---|---|
| SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_WEEKLY | A, p_active_flag, p_division_id, p_plan_start_yyyymmdd, p_plan_type, p_seq, p_biz_type, p_project_code, p_item_id, p_to_site, p_incoterms, p_from_site, p_bod_id, p_measure, p_yyyymmdd, p_qty, p_origin_from_division_id, p_origin_to_division_id, p_electrode_type, p_created_by, p_last_updated_by, p_time_zone, p_bucket_type, p_trans_mode, debug_mode, p_first_row, p_last_row |
| SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX_DATASET | p_active_flag, p_division_id, p_plan_start_yyyymmdd, p_plan_type, p_seq, p_biz_type, p_item_id, p_to_site, p_from_site, p_project_code, p_incoterms, p_bod_id, p_yyyymmdd, p_qty, p_origin_from_division_id, p_origin_to_division_id, p_electrode_type, p_fix_reason, p_bucket_type, p_created_by, p_last_updated_by, p_time_zone, debug_mode |

결과는 result.Rows[0] 의 result_code, result_cnt, err_message 를 읽음. dRow 쪽은 p_trans_mode 가 목록에 없음. 두 경로 차이 확인 필요.

## 6. Oracle 전환 확인 포인트

| 번호 | 대상 | 내용 |
|---:|---|---|
| 1 | STRING_SPLIT | SCP0009_GET_SHIPMENT_PLAN_FG, SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL, UP_FX_GetCommonDataList, UP_FX_GETCOMMONDATALIST_DM 에서 사용. MSSQL 전용 함수라 대체 필요 |
| 2 | 임시 테이블 | GET 2종 합계 20개, SAVE 2종 합계 5개. GTT 또는 WITH 절 전환 필요 |
| 3 | 동적 SQL | SCP0009_GET_SHIPMENT_PLAN_FG, SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL, SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_WEEKLY 3개. FN_SCM_GET_WHERE_SQL 이 만든 조건문 문법 변환 필요 |
| 4 | CustomTable 저장 | 저장 2종은 화면 DataTable 을 #TBLDYNAMIC_SCP0009, #TBLDYNAMIC_SCP0009FIX 로 받음. Oracle 에서 배열 파라미터 또는 GTT 적재 방식 결정 필요 |
| 5 | 트랜잭션 로그 | WEEKLY 는 PR_SCM_SYS_LOG_BATCH_CALL_TRAN, FIX_DATASET 은 PR_SCM_SYS_LOG_BATCH 를 내부 EXEC. 화면도 SCM_SYS_LOG_BATCH:4707 에서 PR_SCM_SYS_LOG_BATCH 를 별도 호출함. 자율 트랜잭션 여부 확인 필요 |
| 6 | 이력 SP | PR_SCP_ANL_SHIPMENT_PLAN_FG_FIX_HIST_DATASET, PR_SCP_ANL_SHIPMENT_PLAN_FG_HIST_DATASET 는 이번 Fact Pack 에 본문 없음. 별도 전환 대상 확인 필요 |
| 7 | 별칭 DML | UPDATE:A, UPDATE:B, UPDATE:X, DELETE:A 의 실제 테이블 확인 필요. Oracle UPDATE FROM 문법 없음 |
| 8 | 함수 | FN_MULTY_TIME, FN_WEEKOFDAY_DATE, FN_GET_ITEM_LIKE_CONDITION, FN_GET_ITEM_NICKNAME, FN_GET_DIVISION_DIV, FN_GET_LOOKUP_CODE_DESC, FN_SCM_SPLIT, SCM_ARR_SPL_VAL 전환 여부 확인 필요 |
| 9 | 주석 처리된 SP | SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG, SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX, SCP0011_GET_LAST_PLAN_VERSION, SCM0001_GET_SCP_PERIOD, GET_DATE_RANGE_1MONTH 는 주석 처리됨. 전환 대상 아님 |

## 7. 난이도 근거

| SP | 근거 |
|---|---|
| SCP0009_GET_SHIPMENT_PLAN_FG | 원장, 마스터 22개, 함수 7개, 임시 테이블 9개, 동적 SQL |
| SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL | 원장, 마스터 21개, 함수 7개, 임시 테이블 11개, 동적 SQL |
| SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_WEEKLY | 테이블 쓰기 4개, 하위 EXEC 3개, 임시 테이블 4개, 동적 SQL |
| SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX_DATASET | 테이블 쓰기 3개, 하위 EXEC 2개, 임시 테이블 1개 |
| 그 외 8개 | 참조 테이블 1~4개, 임시 테이블, 동적 SQL 없음 |

=== FILE: tobe_design.md ===
# SCP0009 TO-BE 설계 기초

## 1. 조회조건

| 순번 | 조건 | AS-IS 컨트롤 | 필수 | 값 출처 |
|---:|---|---|---|---|
| 1 | Division* | cboDivision | Y | 확인 필요. 변경 시 `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` 호출 |
| 2 | Operation Group* | cboBizType | Y | 확인 필요 |
| 3 | Plan-date* | cboPlanDate | Y | 확인 필요. 변경 시 `SCP.SCM0001_GET_SCP_DAY_PERIOD` 호출 |
| 4 | Plan-type* | cboPlanType | Y | 확인 필요 |
| 5 | Seq* | cboPlanSeq | Y | 확인 필요 |
| 6 | Bucket | cboBucketType | N | `DM.DM0003_GET_BUCKET_TYPE_CODE` (DAILY, WEEKLY, MONTHLY) |
| 7 | 기간 | dCalendar, btnWLast, btnW26, btnW52 | 확인 필요 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| 8 | Project | txtProject, btnProject | N | 팝업 동작 확인 필요 |
| 9 | Model | txtItem_Id, btnItem_Id | N | 팝업 동작 확인 필요 |
| 10 | Electrode | clbElecType | N | 확인 필요 |
| 11 | Team | clbTeam | 확인 필요 | 변경 시 CommonDataList EndCustomerByDivision40, SiteByEndCustomer40 호출 |
| 12 | Customer | clbCustomer | 확인 필요 | EndCustomerByDivision40 결과로 채움. 확인 필요 |
| 13 | From Site, To Site | clbFromSite, clbToSite | 확인 필요 | SiteByEndCustomer40 결과로 채움. 확인 필요 |
| 14 | ALL, Sum | chkAll, chkSum | N | 화면 표시 옵션 |

라벨 11~13 은 props.csv 잘림 구간이라 원문 확인 필요. 컨트롤명 기준으로 적음.

## 2. 액션별 호출 API 후보

API 경로는 명칭 후보이며 BE 규약 확정 뒤 정함.

| 액션 | AS-IS 핸들러 | 호출 순서 | API 후보 |
|---|---|---|---|
| 화면 열기 | Form_Load | LookupCommon 2회 → DM0003 → SCM0001_GET_SCP_DAILY_PLAN_PERIOD → SCM0001_GET_SCP_DAY_PERIOD → 3SPAN | 공통 콤보 API, 기간 조회 API, 캘린더 타이틀 API |
| 조회 | FindButton > FindData_Main | 3SPAN → GET_SHIPMENT_PLAN_FG 또는 TITLE_PARAL | 메인 조회 API 1개 (분기는 BE 처리) |
| 저장 | SaveButton > SaveData_Main | SCP0013_GET_PLAN_TYPE_SAVE_YN → SaveShipmentPlanFGWeekly → PR_SCM_SYS_LOG_BATCH → 재조회 | 저장 가능 확인 API, 주간 저장 API |
| Fix | BtnFix_Click | SCP0013_GET_PLAN_TYPE_SAVE_YN → SaveShipmentPlanFGFix → PR_SCM_SYS_LOG_BATCH → 재조회 | Fix 저장 API (p_active_flag 로 Fix, Unfix 구분 여부 확인 필요) |
| Unfix | BtnUnfix_Click | Fix 와 같은 순서 | Fix 저장 API 공용 후보 |
| New | BtnNew_Click | SCP0013_GET_PLAN_TYPE_SAVE_YN → FindData_Main | 저장 가능 확인 API, 메인 조회 API |
| 셀 더블클릭 | SpdMain_CellDoubleClick | GET_SHIPMENT_PLAN_FG_PEGGING, GET_SHIPMENT_PLAN_FG_PROBLEM | Pegging 조회 API, Problem 조회 API |
| Bucket 변경 | cboBucketType_SelectedIndexChanged | 3SPAN, SetSpreadColumn | 캘린더 타이틀 API, FE 컬럼 표시 전환 |
| Sum 체크 | chkSum_CheckedChanged | SetSpreadColumn | FE 처리, API 없음 |
| Measure, Column 버튼 | btnMeasure_Click, BtnColumn_Click | 3SPAN | 캘린더 타이틀 API. 팝업 내용 확인 필요 |
| W, W26, W52 | BtnWLast_Click, BtnW26_Click, BtnW52_Click | SCM0001_GET_SCP_DAY_PERIOD | 기간 조회 API |
| Division 변경 | CboDivision_SelectedIndexChanged | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | 기간 조회 API |
| Plan-date 변경 | CboPlanDate_SelectedIndexChanged | SCM0001_GET_SCP_DAY_PERIOD | 기간 조회 API |
| Team 변경 | clbTeam_SelectedIndexChanged | EndCustomerByDivision40, SiteByEndCustomer40 | 공통 콤보 API |
| Operation Group, Plan-type, Seq 변경 | CboBizType_SelectedIndexChanged, CboPlanType_SelectedIndexChanged, CboPlanSeq_SelectedIndexChanged | 엔드포인트 없음 | 내부 동작 확인 필요 |
| 셀 클릭, 스크롤, 키 입력 | SpdMain_CellClick, SpdMain_TopChange, SpdMain_KeyUp | 엔드포인트 없음 | 내부 동작 확인 필요 |

## 3. Division별 Grid 변형 요약

| 시트 | 40 | 81 계열, 82 | EE 계열 | 변형 컬럼 |
|---|---:|---:|---:|---|
| Shipment Request | 27 | 17 | 20 | EE 3개(ORIGIN_TO_DIVISION_ID, ELECTRODE_TYPE, ORIGIN_FROM_DIVISION_ID), 40 전용 10개(EXTRA_SPEC, product_group, cell_model, cell_pack_count, application, min_capacity, soldto_customer, model_spec, model_version, spec_version) |
| Pegging Info | 19 | 19 | 22 | EE 3개 |
| Plan Problem | 12 | 12 | 12 | 없음 |

메타(SCM_MST_SHEET_COLUMNS)는 14개 division 이 같은 값임. 차이는 코드 분기에서만 생김. TO-BE 에서 메타 DIVISION_ID 행으로 옮길지, FE 분기로 둘지 결정 필요.

## 4. 권한(C/R/U/D) 관련 사실

| 항목 | 사실 |
|---|---|
| 메뉴 권한 메타 | TB_FX_GroupMenuAuth 13행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행. 행 내용 확인 필요 |
| R | FindButton > FindData_Main |
| C, U | SaveButton > SaveData_Main, BtnFix_Click, BtnUnfix_Click, BtnNew_Click |
| D | 화면 삭제 버튼 없음. SP 내부 DELETE:A 는 WEEKLY, FIX_DATASET 에 있음 |
| 저장 가능 판정 | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` 을 저장, Fix, Unfix, New 전에 호출 |
| 편집 가능 판정 | GetIsEditable 이 is_editable, PLAN_STATUS, confirm_yn 을 읽음. 출처 확인 필요 |
| Fix 버튼 활성 | Set_FixButtonEnabled 가 CODE 값을 읽음. 기준 코드 확인 필요 |
| 사용자 그룹 | RefreshTeam, InitControls, clbTeam_SelectedIndexChanged 가 NowGroupID 를 읽음 |
| 기타 | EditButton:1278 에서 GetSheetInfo 호출. 편집 버튼 권한 연결 확인 필요 |

## 5. 미확정 사항

| 번호 | 항목 | 상태 |
|---:|---|---|
| 1 | FindData_Main 의 GET_SHIPMENT_PLAN_FG 2회, TITLE_PARAL 1회 분기 조건 | 확인 필요 |
| 2 | splitContainer1, splitContainer2 분할 방향과 비율 | 확인 필요 |
| 3 | clbTeam, clbCustomer, clbFromSite, clbToSite, dCalendar, usrCheckBox1 라벨 원문 | 확인 필요 |
| 4 | SCM_MST_SHEET_MEASURE 10행 Measure 목록 | 확인 필요 |
| 5 | 셀 더블클릭 시 Pegging, Problem 조회 키 | 확인 필요 |
| 6 | Fix, Unfix 구분 파라미터 | 확인 필요 |
| 7 | SaveData_Main 의 dr, dRow 두 경로 차이(p_trans_mode 유무) | 확인 필요 |
| 8 | 엔드포인트 없는 핸들러 8개 내부 동작 | 확인 필요 |
| 9 | SetSpreadColumn DAILY 에서 W_ 컬럼 최종 표시 | 확인 필요 |
| 10 | grid 단계 SP 실행 결과 매칭 | 미실행 |

# AS-IS 실측 요약 — SSP0005

- 실행: 2026-12-02 00:00:17.673 ~ 2026-12-02 00:01:27.720 · 계정 jaeuk.shin · 상태 OK
- 화면: Shipment Working Day (GSCM.SSP.Plan.UIL.SSP0005_ShipmentWorkingDay)
- 조회 결과: Total :  · DB : 0.683s, UI : 0.131s · 완료 판단 status
- 조건: AS-IS 화면 기본값

## 호출된 SP (화면 로드·조회)

| 시각 | 구간 | 서비스 | SP | 건수 | ms | 인자 |
|---|---|---|---|---|---|---|
| 00:00:37.192 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 8 | 47.84 | Code=MyDivision, Param1=SCM PI Admin, Param2=jaeuk.shin, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 00:00:37.240 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 17 | 44.6 | Code=Company, Param1=, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 00:00:37.319 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 9 | 72.82 | Code=LookupCommon, Param1=WEEK_WORK_TIME, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 00:00:37.961 | load | GSCM.BizService.WSL | UP_FX_GetGSCMSecurityACL | 1 | 18.31 | GroupID=SCM PI Admin, UserID=jaeuk.shin, MenuID=SSP0005 |
| 00:00:38.041 | load | GSCM.BizService.WSL | SELECT * | 874 | 70.19 | USER_ID= |
| 00:00:38.445 | load | GSCM.SCP.Master.WSL | SCM0001_GET_SCP_PERIOD | 1 | 123.79 | p_from_date=, p_offset_month=, p_timezone=AM073 |
| 00:00:39.848 | load | GSCM.SCP.Analysis.WSL | SCP0009_GET_SHEET_CALENDAR_3SPAN | 435 | 26.4 | p_start_yyyymmdd=20261201, p_end_yyyymmdd=20271128 |
| 00:00:39.945 | load | GSCM.SCM.Master.WSL | SCM_SYS_GET_SPREAD_TITLE | 2 | 45.26 | p_program_id=SSP0005, p_user_id=jaeuk.shin, p_sheet_name=Shipment Working Day |
| 00:00:39.960 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 17 | 4.43 | Code=Company, Param1=, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 00:00:40.401 | load | GSCM.BizService.WSL | UP_FX_SaveMenuConnect | -1 | 236.2 | MenuID=Shipment Working Day, CnntCode=0104001, UserID=jaeuk.shin |
| 00:00:40.560 | load | GSCM.BizService.WSL | UP_FX_GetSearchCondition | 0 | 67.39 | GroupID=SCM PI Admin, UserID=jaeuk.shin, MenuID=SSP0005 |
| 00:00:48.624 | find | GSCM.SCP.Analysis.WSL | SCP0009_GET_SHEET_CALENDAR_3SPAN | 435 | 35.2 | p_start_yyyymmdd=20261201, p_end_yyyymmdd=20271128 |
| 00:00:48.641 | find | GSCM.SCM.Master.WSL | SCM_SYS_GET_SPREAD_TITLE | 2 | 8.16 | p_program_id=SSP0005, p_user_id=jaeuk.shin, p_sheet_name=Shipment Working Day |
| 00:00:48.654 | find | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 17 | 6.28 | Code=Company, Param1=, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 00:00:49.385 | find | GSCM.SSP.Plan.WSL | SSP0005_GET_SHIPMENT_WORKING_DAY | 0 | 609.65 | p_from_yyyymmdd=20261201, p_to_yyyymmdd=20271128, p_division_id=81,40,82,81_UC,81_HM,81_ST,81_HD,81_HG, p_company_id=AE00, debug_mode=F |
| 00:00:49.916 | find | GSCM.BizService.WSL | UP_FX_SaveMenuExecutionLog | 0 | 384.49 | p_menu_id=SSP0005, p_log_type=FIND, p_log_cnt=, p_db_time=0.658, p_ui_time=0.13, p_user_id=jaeuk.shin |
| 00:00:59.846 | find | GSCM.SCP.Analysis.WSL | SCP0009_GET_SHEET_CALENDAR_3SPAN | 435 | 22.64 | p_start_yyyymmdd=20261020, p_end_yyyymmdd=20271014 |
| 00:00:59.864 | find | GSCM.SCM.Master.WSL | SCM_SYS_GET_SPREAD_TITLE | 2 | 6.22 | p_program_id=SSP0005, p_user_id=jaeuk.shin, p_sheet_name=Shipment Working Day |
| 00:00:59.896 | find | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 17 | 3.48 | Code=Company, Param1=, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 00:01:00.443 | find | GSCM.SSP.Plan.WSL | SSP0005_GET_SHIPMENT_WORKING_DAY | 0 | 446.58 | p_from_yyyymmdd=20261020, p_to_yyyymmdd=20271014, p_division_id=81,40,82,81_UC,81_HM,81_ST,81_HD,81_HG, p_company_id=AE00, debug_mode=F |
| 00:01:00.667 | find | GSCM.BizService.WSL | UP_FX_SaveMenuExecutionLog | 0 | 91.59 | p_menu_id=SSP0005, p_log_type=FIND, p_log_cnt=, p_db_time=0.452, p_ui_time=0.125, p_user_id=jaeuk.shin |
| 00:01:09.970 | find | GSCM.SCP.Analysis.WSL | SCP0009_GET_SHEET_CALENDAR_3SPAN | 435 | 18.13 | p_start_yyyymmdd=20260820, p_end_yyyymmdd=20270814 |
| 00:01:09.982 | find | GSCM.SCM.Master.WSL | SCM_SYS_GET_SPREAD_TITLE | 2 | 5.95 | p_program_id=SSP0005, p_user_id=jaeuk.shin, p_sheet_name=Shipment Working Day |
| 00:01:10.012 | find | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 17 | 3.65 | Code=Company, Param1=, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 00:01:10.604 | find | GSCM.SSP.Plan.WSL | SSP0005_GET_SHIPMENT_WORKING_DAY | 0 | 495.32 | p_from_yyyymmdd=20260820, p_to_yyyymmdd=20270814, p_division_id=81,40,82,81_UC,81_HM,81_ST,81_HD,81_HG, p_company_id=AE00, debug_mode=F |
| 00:01:10.823 | find | GSCM.BizService.WSL | UP_FX_SaveMenuExecutionLog | 0 | 71.02 | p_menu_id=SSP0005, p_log_type=FIND, p_log_cnt=, p_db_time=0.509, p_ui_time=0.133, p_user_id=jaeuk.shin |
| 00:01:20.140 | find | GSCM.SCP.Analysis.WSL | SCP0009_GET_SHEET_CALENDAR_3SPAN | 434 | 25.37 | p_start_yyyymmdd=20260520, p_end_yyyymmdd=20270514 |
| 00:01:20.155 | find | GSCM.SCM.Master.WSL | SCM_SYS_GET_SPREAD_TITLE | 2 | 6.2 | p_program_id=SSP0005, p_user_id=jaeuk.shin, p_sheet_name=Shipment Working Day |
| 00:01:20.184 | find | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 17 | 4.5 | Code=Company, Param1=, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 00:01:20.949 | find | GSCM.SSP.Plan.WSL | SSP0005_GET_SHIPMENT_WORKING_DAY | 0 | 667.83 | p_from_yyyymmdd=20260520, p_to_yyyymmdd=20270514, p_division_id=81,40,82,81_UC,81_HM,81_ST,81_HD,81_HG, p_company_id=AE00, debug_mode=F |
| 00:01:21.240 | find | GSCM.BizService.WSL | UP_FX_SaveMenuExecutionLog | 0 | 144.23 | p_menu_id=SSP0005, p_log_type=FIND, p_log_cnt=, p_db_time=0.683, p_ui_time=0.131, p_user_id=jaeuk.shin |

## 조회조건 (LayoutControl 라벨)

| 라벨 | 컨트롤 | 필수 |
|---|---|---|
| Day of the week | cboDayWeek |  |
| Input | btnInput |  |
| Period* | drpPeriod | Y |
| Div | clbDivision |  |
| Input Value | cboInputValue |  |
| Company | cboCompany |  |

## 그리드

- spdMain / Shipment Working Day: 행 0 · 컬럼 366(보임 365) · 헤더 3단 · 고정 컬럼 3

# AS-IS 실측 요약 — SSP0005

- 실행: 2026-12-02 00:01:44.603 ~ 2026-12-02 00:02:33.282 · 계정 jaeuk.shin · 상태 OK
- 화면: Shipment Working Day (GSCM.SSP.Plan.UIL.SSP0005_ShipmentWorkingDay)
- 조회 결과: Total :  · DB : 0.312s, UI : 0.126s · 완료 판단 status
- 조건: 시나리오 {"rule": "recent", "set": []}

## 호출된 SP (화면 로드·조회)

| 시각 | 구간 | 서비스 | SP | 건수 | ms | 인자 |
|---|---|---|---|---|---|---|
| 00:01:44.994 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 8 | 3.7 | Code=MyDivision, Param1=SCM PI Admin, Param2=jaeuk.shin, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 00:01:45.012 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 17 | 4.9 | Code=Company, Param1=, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 00:01:45.020 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 9 | 3.59 | Code=LookupCommon, Param1=WEEK_WORK_TIME, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 00:01:45.348 | load | GSCM.BizService.WSL | UP_FX_GetGSCMSecurityACL | 1 | 3.14 | GroupID=SCM PI Admin, UserID=jaeuk.shin, MenuID=SSP0005 |
| 00:01:45.376 | load | GSCM.BizService.WSL | SELECT * | 874 | 18.48 | USER_ID= |
| 00:01:45.589 | load | GSCM.SCP.Master.WSL | SCM0001_GET_SCP_PERIOD | 1 | 6.3 | p_from_date=, p_offset_month=, p_timezone=AM073 |
| 00:01:45.659 | load | GSCM.SCP.Analysis.WSL | SCP0009_GET_SHEET_CALENDAR_3SPAN | 435 | 20.67 | p_start_yyyymmdd=20261201, p_end_yyyymmdd=20271128 |
| 00:01:45.673 | load | GSCM.SCM.Master.WSL | SCM_SYS_GET_SPREAD_TITLE | 2 | 3.79 | p_program_id=SSP0005, p_user_id=jaeuk.shin, p_sheet_name=Shipment Working Day |
| 00:01:45.684 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 17 | 3.34 | Code=Company, Param1=, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 00:01:45.861 | load | GSCM.BizService.WSL | UP_FX_SaveMenuConnect | -1 | 5.06 | MenuID=Shipment Working Day, CnntCode=0104001, UserID=jaeuk.shin |
| 00:01:45.932 | load | GSCM.BizService.WSL | UP_FX_GetSearchCondition | 0 | 4.02 | GroupID=SCM PI Admin, UserID=jaeuk.shin, MenuID=SSP0005 |
| 00:01:54.256 | find | GSCM.SCP.Analysis.WSL | SCP0009_GET_SHEET_CALENDAR_3SPAN | 435 | 16.7 | p_start_yyyymmdd=20261201, p_end_yyyymmdd=20271128 |
| 00:01:54.269 | find | GSCM.SCM.Master.WSL | SCM_SYS_GET_SPREAD_TITLE | 2 | 3.88 | p_program_id=SSP0005, p_user_id=jaeuk.shin, p_sheet_name=Shipment Working Day |
| 00:01:54.278 | find | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 17 | 3.36 | Code=Company, Param1=, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 00:01:54.740 | find | GSCM.SSP.Plan.WSL | SSP0005_GET_SHIPMENT_WORKING_DAY | 0 | 374.08 | p_from_yyyymmdd=20261201, p_to_yyyymmdd=20271128, p_division_id=81,40,82,81_UC,81_HM,81_ST,81_HD,81_HG, p_company_id=AE00, debug_mode=F |
| 00:01:54.945 | find | GSCM.BizService.WSL | UP_FX_SaveMenuExecutionLog | 0 | 82.64 | p_menu_id=SSP0005, p_log_type=FIND, p_log_cnt=, p_db_time=0.4, p_ui_time=0.109, p_user_id=jaeuk.shin |
| 00:02:05.016 | find | GSCM.SCP.Analysis.WSL | SCP0009_GET_SHEET_CALENDAR_3SPAN | 435 | 14.96 | p_start_yyyymmdd=20261020, p_end_yyyymmdd=20271014 |
| 00:02:05.028 | find | GSCM.SCM.Master.WSL | SCM_SYS_GET_SPREAD_TITLE | 2 | 4.1 | p_program_id=SSP0005, p_user_id=jaeuk.shin, p_sheet_name=Shipment Working Day |
| 00:02:05.056 | find | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 17 | 4.36 | Code=Company, Param1=, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 00:02:05.389 | find | GSCM.SSP.Plan.WSL | SSP0005_GET_SHIPMENT_WORKING_DAY | 0 | 247.39 | p_from_yyyymmdd=20261020, p_to_yyyymmdd=20271014, p_division_id=81,40,82,81_UC,81_HM,81_ST,81_HD,81_HG, p_company_id=AE00, debug_mode=F |
| 00:02:05.602 | find | GSCM.BizService.WSL | UP_FX_SaveMenuExecutionLog | 0 | 86.89 | p_menu_id=SSP0005, p_log_type=FIND, p_log_cnt=, p_db_time=0.255, p_ui_time=0.117, p_user_id=jaeuk.shin |
| 00:02:14.937 | find | GSCM.SCP.Analysis.WSL | SCP0009_GET_SHEET_CALENDAR_3SPAN | 435 | 17.94 | p_start_yyyymmdd=20260820, p_end_yyyymmdd=20270814 |
| 00:02:14.950 | find | GSCM.SCM.Master.WSL | SCM_SYS_GET_SPREAD_TITLE | 2 | 4.35 | p_program_id=SSP0005, p_user_id=jaeuk.shin, p_sheet_name=Shipment Working Day |
| 00:02:14.987 | find | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 17 | 3.95 | Code=Company, Param1=, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 00:02:15.388 | find | GSCM.SSP.Plan.WSL | SSP0005_GET_SHIPMENT_WORKING_DAY | 0 | 321.19 | p_from_yyyymmdd=20260820, p_to_yyyymmdd=20270814, p_division_id=81,40,82,81_UC,81_HM,81_ST,81_HD,81_HG, p_company_id=AE00, debug_mode=F |
| 00:02:15.584 | find | GSCM.BizService.WSL | UP_FX_SaveMenuExecutionLog | 0 | 74.71 | p_menu_id=SSP0005, p_log_type=FIND, p_log_cnt=, p_db_time=0.33, p_ui_time=0.108, p_user_id=jaeuk.shin |
| 00:02:24.788 | find | GSCM.SCP.Analysis.WSL | SCP0009_GET_SHEET_CALENDAR_3SPAN | 434 | 18.81 | p_start_yyyymmdd=20260520, p_end_yyyymmdd=20270514 |
| 00:02:24.803 | find | GSCM.SCM.Master.WSL | SCM_SYS_GET_SPREAD_TITLE | 2 | 4.16 | p_program_id=SSP0005, p_user_id=jaeuk.shin, p_sheet_name=Shipment Working Day |
| 00:02:24.834 | find | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 17 | 3.94 | Code=Company, Param1=, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 00:02:25.222 | find | GSCM.SSP.Plan.WSL | SSP0005_GET_SHIPMENT_WORKING_DAY | 0 | 304.93 | p_from_yyyymmdd=20260520, p_to_yyyymmdd=20270514, p_division_id=81,40,82,81_UC,81_HM,81_ST,81_HD,81_HG, p_company_id=AE00, debug_mode=F |
| 00:02:25.437 | find | GSCM.BizService.WSL | UP_FX_SaveMenuExecutionLog | 0 | 79.29 | p_menu_id=SSP0005, p_log_type=FIND, p_log_cnt=, p_db_time=0.312, p_ui_time=0.126, p_user_id=jaeuk.shin |
| 00:02:31.320 | find | GSCM.BizService.WSL | UP_FX_SaveMenuConnect | -1 | 5.72 | MenuID=Shipment Working Day, CnntCode=0104002, UserID=jaeuk.shin |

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

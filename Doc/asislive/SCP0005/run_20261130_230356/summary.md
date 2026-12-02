# AS-IS 실측 요약 — SCP0005

- 실행: 2026-11-30 23:03:56.360 ~ 2026-11-30 23:04:47.690 · 계정 jaeuk.shin · 상태 OK
- 화면: Distribution Route (GSCM.SCP.Master.UIL.SCP0005_DistributionRoute)
- 조회 결과: Total : 8,076 · DB : 1.167s, UI : 14.29s · 완료 판단 status
- 조건: AS-IS 화면 기본값

## 호출된 SP (화면 로드·조회)

| 시각 | 구간 | 서비스 | SP | 건수 | ms | 인자 |
|---|---|---|---|---|---|---|
| 23:04:15.120 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 249 | 4.9 | Code=COUNTRY_MST, Param1=, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 23:04:15.136 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 249 | 4.97 | Code=COUNTRY_MST, Param1=, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 23:04:15.362 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 5 | 216.89 | Code=LookupCommon, Param1=TRANSPORT_MODE_CODE, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 23:04:15.955 | load | GSCM.BizService.WSL | UP_FX_GetGSCMSecurityACL | 1 | 35.31 | GroupID=SCM PI Admin, UserID=jaeuk.shin, MenuID=SCP0005 |
| 23:04:16.150 | load | GSCM.BizService.WSL | SELECT * | 874 | 178.5 | USER_ID= |
| 23:04:16.423 | load | GSCM.SCM.Master.WSL | SCM_SYS_GET_SPREAD_TITLE | 39 | 50.42 | p_program_id=SCP0005, p_user_id=jaeuk.shin, p_sheet_name=Distribution Route |
| 23:04:16.544 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 3 | 108.33 | Code=LookupCommon, Param1=LT_TYPE, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 23:04:16.557 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 5 | 2.97 | Code=LookupCommon, Param1=TRANSPORT_MODE_CODE, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 23:04:17.191 | load | GSCM.BizService.WSL | UP_FX_SaveMenuConnect | -1 | 471.46 | MenuID=Distribution Route, CnntCode=0104001, UserID=jaeuk.shin |
| 23:04:17.346 | load | GSCM.BizService.WSL | UP_FX_GetSearchCondition | 0 | 55.03 | GroupID=SCM PI Admin, UserID=jaeuk.shin, MenuID=SCP0005 |
| 23:04:24.974 | find | GSCM.SCM.Master.WSL | SCM_SYS_GET_SPREAD_TITLE | 39 | 7.24 | p_program_id=SCP0005, p_user_id=jaeuk.shin, p_sheet_name=Distribution Route |
| 23:04:24.983 | find | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 3 | 3.13 | Code=LookupCommon, Param1=LT_TYPE, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 23:04:24.991 | find | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 5 | 3.08 | Code=LookupCommon, Param1=TRANSPORT_MODE_CODE, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 23:04:25.682 | find | GSCM.SCP.Master.WSL | SCP0005_GET_DISTRIBUTION_ROUTE | 8076 | 528.04 | p_from_country=, p_from_city=, p_to_country=, p_to_city=, p_transport_mode=, p_valid_yn= |
| 23:04:25.798 | find | GSCM.SCP.Master.WSL | SCP0005_GET_COUNTRY_CITY | 89417 | 633.62 | p_country=, p_city=, p_city_name=, debug_mode=F |
| 23:04:40.677 | find | GSCM.BizService.WSL | UP_FX_SaveMenuExecutionLog | 0 | 179.58 | p_menu_id=SCP0005, p_log_type=FIND, p_log_cnt=8076, p_db_time=1.167, p_ui_time=14.29, p_user_id=jaeuk.shin |

## 조회조건 (LayoutControl 라벨)

| 라벨 | 컨트롤 | 필수 |
|---|---|---|
| layoutControlItem6 | btnToSrch |  |
| layoutControlItem7 | btnFromSrch |  |
| Valid | cboValidYN |  |
| Trans Mode | clbTransMode |  |
| From Country | txtFromCountry |  |
| From City | txtFromCity |  |
| To Country | txtToCountry |  |
| To City | txtToCity |  |
| layoutControlItem9 | btnEaxel_Upload |  |
| layoutControlItem10 | btnExcel_Form |  |

## 그리드

- spdMain / Distribution Route: 행 8076 · 컬럼 40(보임 39) · 헤더 2단 · 고정 컬럼 2

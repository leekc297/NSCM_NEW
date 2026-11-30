# AS-IS 실측 요약 — SCP0005

- 실행: 2026-11-27 12:24:06.979 ~ 2026-11-27 12:24:45.935 · 계정 jaeuk.shin · 상태 OK
- 화면: Distribution Route (GSCM.SCP.Master.UIL.SCP0005_DistributionRoute)
- 조회 결과: Total : 8,076 · DB : 1.419s, UI : 15.371s · 완료 판단 status
- 조건: 시나리오 {"rule": "recent", "set": []}

## 호출된 SP (화면 로드·조회)

| 시각 | 구간 | 서비스 | SP | 건수 | ms | 인자 |
|---|---|---|---|---|---|---|
| 12:24:08.407 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 249 | 841.23 | Code=COUNTRY_MST, Param1=, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 12:24:08.428 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 249 | 6.24 | Code=COUNTRY_MST, Param1=, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 12:24:08.689 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 5 | 245.3 | Code=LookupCommon, Param1=TRANSPORT_MODE_CODE, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 12:24:10.095 | load | GSCM.BizService.WSL | UP_FX_GetGSCMSecurityACL | 1 | 855.38 | GroupID=SCM PI Admin, UserID=jaeuk.shin, MenuID=SCP0005 |
| 12:24:10.278 | load | GSCM.BizService.WSL | SELECT * | 874 | 168.52 | USER_ID= |
| 12:24:10.781 | load | GSCM.SCM.Master.WSL | SCM_SYS_GET_SPREAD_TITLE | 39 | 246.99 | p_program_id=SCP0005, p_user_id=jaeuk.shin, p_sheet_name=Distribution Route |
| 12:24:10.918 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 3 | 120.98 | Code=LookupCommon, Param1=LT_TYPE, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 12:24:10.937 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 5 | 4.03 | Code=LookupCommon, Param1=TRANSPORT_MODE_CODE, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 12:24:12.538 | load | GSCM.BizService.WSL | UP_FX_SaveMenuConnect | -1 | 1434.82 | MenuID=Distribution Route, CnntCode=0104001, UserID=jaeuk.shin |
| 12:24:12.852 | load | GSCM.BizService.WSL | UP_FX_GetSearchCondition | 0 | 172.88 | GroupID=SCM PI Admin, UserID=jaeuk.shin, MenuID=SCP0005 |
| 12:24:20.663 | find | GSCM.SCM.Master.WSL | SCM_SYS_GET_SPREAD_TITLE | 39 | 7.99 | p_program_id=SCP0005, p_user_id=jaeuk.shin, p_sheet_name=Distribution Route |
| 12:24:20.680 | find | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 3 | 4.1 | Code=LookupCommon, Param1=LT_TYPE, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 12:24:20.691 | find | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 5 | 3.6 | Code=LookupCommon, Param1=TRANSPORT_MODE_CODE, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 12:24:21.531 | find | GSCM.SCP.Master.WSL | SCP0005_GET_COUNTRY_CITY | 89417 | 607.6 | p_country=, p_city=, p_city_name=, debug_mode=F |
| 12:24:21.569 | find | GSCM.SCP.Master.WSL | SCP0005_GET_DISTRIBUTION_ROUTE | 8076 | 699.6 | p_from_country=, p_from_city=, p_to_country=, p_to_city=, p_transport_mode=, p_valid_yn= |
| 12:24:37.586 | find | GSCM.BizService.WSL | UP_FX_SaveMenuExecutionLog | 0 | 37.98 | p_menu_id=SCP0005, p_log_type=FIND, p_log_cnt=8076, p_db_time=1.419, p_ui_time=15.371, p_user_id=jaeuk.shin |
| 12:24:43.792 | find | GSCM.BizService.WSL | UP_FX_SaveMenuConnect | -1 | 6.21 | MenuID=Distribution Route, CnntCode=0104002, UserID=jaeuk.shin |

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

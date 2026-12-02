# AS-IS 실측 요약 — SCP0028

- 실행: 2026-12-01 21:33:18.266 ~ 2026-12-01 21:34:05.301 · 계정 jaeuk.shin · 상태 OK
- 화면: Shipment Lot Size (GSCM.SCP.Master.UIL.SCP0028_Shipment_Lot_Size)
- 조회 결과: Total : 1,785 · DB : 9.372s, UI : 0.13s · 완료 판단 status
- 조건: AS-IS 화면 기본값

## 호출된 SP (화면 로드·조회)

| 시각 | 구간 | 서비스 | SP | 건수 | ms | 인자 |
|---|---|---|---|---|---|---|
| 21:33:38.442 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList_SCP | 14 | 492.07 | Code=Division, Param1=SCM PI Admin, Param2=jaeuk.shin, Param3=, Param4=, Param5=, Param6=, TimeZone=AM073 |
| 21:33:38.459 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 5 | 3.76 | Code=LookupCommon, Param1=TRANSPORT_MODE_CODE, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 21:33:39.010 | load | GSCM.BizService.WSL | UP_FX_GetGSCMSecurityACL | 1 | 3.26 | GroupID=SCM PI Admin, UserID=jaeuk.shin, MenuID=SCP0028 |
| 21:33:39.044 | load | GSCM.BizService.WSL | SELECT * | 874 | 20.03 | USER_ID= |
| 21:33:39.290 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 3 | 4.24 | Code=LookupCommon, Param1=OPERATION_GROUP, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 21:33:39.425 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 27 | 111.68 | Code=FromSiteByDivision, Param1=81, Param2=SCM PI Admin, Param3=jaeuk.shin, Param4=, Param5=, TimeZone=AM073 |
| 21:33:39.583 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 481 | 143.08 | Code=ToSiteByDivision, Param1=81, Param2=SCM PI Admin, Param3=jaeuk.shin, Param4=, Param5=, TimeZone=AM073 |
| 21:33:39.731 | load | GSCM.SCM.Master.WSL | SCM_SYS_GET_SPREAD_TITLE | 18 | 56.03 | p_program_id=SCP0028, p_user_id=jaeuk.shin, p_sheet_name=Shipment Lot Size |
| 21:33:39.746 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 3 | 3.74 | Code=LookupCommon, Param1=OPERATION_GROUP, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 21:33:40.343 | load | GSCM.BizService.WSL | UP_FX_SaveMenuConnect | -1 | 461.27 | MenuID=Shipment Lot Size, CnntCode=0104001, UserID=jaeuk.shin |
| 21:33:40.497 | load | GSCM.BizService.WSL | UP_FX_GetSearchCondition | 0 | 30.01 | GroupID=SCM PI Admin, UserID=jaeuk.shin, MenuID=SCP0028 |
| 21:33:48.610 | find | GSCM.SCM.Master.WSL | SCM_SYS_GET_SPREAD_TITLE | 18 | 7.32 | p_program_id=SCP0028, p_user_id=jaeuk.shin, p_sheet_name=Shipment Lot Size |
| 21:33:48.620 | find | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 3 | 4.47 | Code=LookupCommon, Param1=OPERATION_GROUP, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 21:33:57.970 | find | GSCM.SCP.Master.WSL | SCP0028_GET_SHIPMENT_LOT_SIZE | 1785 | 9287.98 | p_division_id=81, p_operation_group=P,A,E, p_from_site=EG01_81-W,HQ05-W,HQ07-A,HQ07-E,HQ07-P,HQ11-A,WA00-A,WA00-E,WA00-P,NA00-E,NA00-P,NB01-A,NB01-E,NB01-P,WA00_81-W,MI00-P,MI02-A,MI02-E,MI03_81-W,MI03-P,NA00-A,HQ11-E,HQ11-P,KR02239900_81-P,MI00_81-W,MI00-A,MI00-E, p_to_site=EG00,EG01_81-W,HQ05-W,HQ |
| 21:33:58.213 | find | GSCM.BizService.WSL | UP_FX_SaveMenuExecutionLog | 0 | 64.63 | p_menu_id=SCP0028, p_log_type=FIND, p_log_cnt=1785, p_db_time=9.372, p_ui_time=0.13, p_user_id=jaeuk.shin |

## 조회조건 (LayoutControl 라벨)

| 라벨 | 컨트롤 | 필수 |
|---|---|---|
| Div* | cboDivision | Y |
| Operation Group | cboOperationGroup |  |
| From Site | clbFromSite |  |
| Model | txtItemId |  |
| layoutControlItem11 | btnItemId |  |
| Valid | cboValid |  |
| Input | btnInput |  |
| Delete | btnDelete |  |
| To Site | clbToSite |  |
| Trans Mode | clbTransMode |  |

## 그리드

- spdMain / Shipment Lot Size: 행 1785 · 컬럼 20(보임 15) · 헤더 1단 · 고정 컬럼 1

# AS-IS 실측 요약 — SSP0014

- 실행: 2026-12-01 20:57:44.924 ~ 2026-12-01 20:58:50.394 · 계정 jaeuk.shin · 상태 OK
- 화면: Shipment Model PIC (GSCM.SSP.Plan.UIL.SSP0014_ShipmentModelPIC)
- 조회 결과: Total : 7,710 · DB : 0.762s, UI : 1.174s · 완료 판단 status
- 조건: AS-IS 화면 기본값

## 호출된 SP (화면 로드·조회)

| 시각 | 구간 | 서비스 | SP | 건수 | ms | 인자 |
|---|---|---|---|---|---|---|
| 20:58:06.701 | load | GSCM.BizService.WSL | UP_FX_GetGSCMSecurityACL | 1 | 605.33 | GroupID=SCM PI Admin, UserID=jaeuk.shin, MenuID=SSP0014 |
| 20:58:07.196 | load | GSCM.BizService.WSL | SELECT * | 874 | 481.29 | USER_ID= |
| 20:58:08.411 | load | GSCM.FP_Common | PR_UI_SQL_LOG | 0 | 1006.01 | LOGTYPE=SpeedUp, NOTE=SSP0014
division_id_changed
start
, USER_ID=jaeuk.shin |
| 20:58:09.298 | load | GSCM.FP_Common | INSERT INTO [dbo].[TH_UIS_SQL_LOG] | 1 | 883.93 | PROG_ID=note2, QUERY_ID=FP\Common\Utility, QUERY_SEQ=0, INST_SEQ=0, QUERY_VALUE=---Service Parameter : 0USER_ID
---Service Parameter : 1LOGTYPE
---Service Parameter : 2NOTE
---Check client parameter : LOGTYPE
---FOUND LOGTYPE
-- TYPE = nvarchar---Add string Service
---Check client parameter : NOTE
- |
| 20:58:26.145 | load | GSCM.BizService.WSL | DECLARE @TResult TABLE( | 14 | 16825.68 | GROUP_ID=SCM PI Admin, USER_ID=jaeuk.shin, LANGUAGE_CODE=KO |
| 20:58:26.961 | load | GSCM.FP_Common | PR_UI_SQL_LOG | 0 | 572.77 | LOGTYPE=SpeedUp, NOTE=SSP0014
division_id_changed
end
, USER_ID=jaeuk.shin |
| 20:58:27.629 | load | GSCM.FP_Common | INSERT INTO [dbo].[TH_UIS_SQL_LOG] | 1 | 667.13 | PROG_ID=note2, QUERY_ID=FP\Common\Utility, QUERY_SEQ=0, INST_SEQ=0, QUERY_VALUE=---Service Parameter : 0USER_ID
---Service Parameter : 1LOGTYPE
---Service Parameter : 2NOTE
---Check client parameter : LOGTYPE
---FOUND LOGTYPE
-- TYPE = nvarchar---Add string Service
---Check client parameter : NOTE
- |
| 20:58:28.107 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList_SCP | 31 | 373.85 | Code=PlantSiteByDivision, Param1=40, Param2=, Param3=, Param4=, Param5=, Param6=, TimeZone=AM073 |
| 20:58:28.875 | load | GSCM.SCM.Master.WSL | SCM_SYS_GET_SPREAD_TITLE | 21 | 695.59 | p_program_id=SSP0014, p_user_id=jaeuk.shin, p_sheet_name=Shipment Model PIC |
| 20:58:28.893 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 3 | 4.23 | Code=LookupCommon, Param1=OPERATION_GROUP, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 20:58:28.914 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 0 | 10.81 | Code=PlantSiteByDivision, Param1=, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 20:58:31.848 | load | GSCM.BizService.WSL | UP_FX_SaveMenuConnect | -1 | 2561.13 | MenuID=Shipment Model PIC, CnntCode=0104001, UserID=jaeuk.shin |
| 20:58:32.479 | load | GSCM.BizService.WSL | UP_FX_GetSearchCondition | 0 | 468.65 | GroupID=SCM PI Admin, UserID=jaeuk.shin, MenuID=SSP0014 |
| 20:58:40.318 | find | GSCM.SCM.Master.WSL | SCM_SYS_GET_SPREAD_TITLE | 21 | 6.54 | p_program_id=SSP0014, p_user_id=jaeuk.shin, p_sheet_name=Shipment Model PIC |
| 20:58:40.327 | find | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 3 | 3.58 | Code=LookupCommon, Param1=OPERATION_GROUP, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 20:58:40.338 | find | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 0 | 3.5 | Code=PlantSiteByDivision, Param1=, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 20:58:40.955 | find | GSCM.SSP.Plan.WSL | SSP0014_GET_SHIPMENT_MODEL_PIC | 7710 | 558.35 | p_division_id=40, p_operation_group=, p_from_site=, p_valid_yn=, p_item_id=, p_user_id=, p_language=KO |
| 20:58:43.470 | find | GSCM.BizService.WSL | UP_FX_SaveMenuExecutionLog | 0 | 1173.06 | p_menu_id=SSP0014, p_log_type=FIND, p_log_cnt=7710, p_db_time=0.762, p_ui_time=1.174, p_user_id=jaeuk.shin |

## 조회조건 (LayoutControl 라벨)

| 라벨 | 컨트롤 | 필수 |
|---|---|---|
| Div* | cboDivision | Y |
| Operation Group | cboOperationGroup |  |
| From Site | clbFromSite |  |
| Valid | cboValidYN |  |
| User ID(Name) | txtUser |  |
| layoutControlItem4 | btnItemId |  |
| Model | txtItemId |  |

## 그리드

- spdMain / Shipment Model PIC: 행 7710 · 컬럼 23(보임 21) · 헤더 1단 · 고정 컬럼 1

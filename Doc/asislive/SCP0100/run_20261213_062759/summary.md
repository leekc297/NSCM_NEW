# AS-IS 실측 요약 — SCP0100

- 실행: 2026-12-13 06:27:59.724 ~ 2026-12-13 06:34:21.490 · 계정 jaeuk.shin · 상태 OK
- 화면: Global PSI New (GSCM.SCP.Report.UIL.SCP0100_Global_PSI_Report)
- 조회 결과: Total : 2,191 · DB : 62.997s, UI : 0.612s · 완료 판단 status
- 조건: AS-IS 화면 기본값

## 호출된 SP (화면 로드·조회)

| 시각 | 구간 | 서비스 | SP | 건수 | ms | 인자 |
|---|---|---|---|---|---|---|
| 06:28:16.466 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList_SCP | 14 | 22.62 | Code=Division, Param1=SCM PI Admin, Param2=jaeuk.shin, Param3=, Param4=, Param5=, Param6=, TimeZone=AM073 |
| 06:28:16.498 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList_SCP | 14 | 24.05 | Code=Division, Param1=SCM PI Admin, Param2=jaeuk.shin, Param3=, Param4=, Param5=, Param6=, TimeZone=AM073 |
| 06:28:17.365 | load | GSCM.BizService.WSL | UP_FX_GetGSCMSecurityACL | 1 | 6.21 | GroupID=SCM PI Admin, UserID=jaeuk.shin, MenuID=SCP0100 |
| 06:28:17.399 | load | GSCM.BizService.WSL | SELECT * | 874 | 21.44 | USER_ID= |
| 06:28:17.759 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 4 | 3.28 | Code=TimeZone, Param1=, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 06:28:18.192 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList_SCP | 28 | 411.57 | Code=PlantByGroup, Param1=, Param2=, Param3=, Param4=, Param5=, Param6=, TimeZone=AM073 |
| 06:28:22.459 | load | GSCM.SCP.Master.WSL | SCP0100_GET_PLAN_DATE | 21 | 4255.09 | p_division_id=, p_bucket=, p_program_id=SCP0100 |
| 06:28:22.592 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList_REPORT | 1 | 5.99 | Code=PLAN_END_DATE, Param1=81, Param2=20261116, Param3=WEEKLY, Param4=, Param5=, Param6=, TimeZone=AM073 |
| 06:28:22.607 | load | GSCM.SCP.Master.WSL | DM0003_GET_BUCKET_TYPE_CODE | 3 | 4.08 |  |
| 06:28:22.638 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 4 | 3.92 | Code=LookupCommon, Param1=SCP_UNIT_QTY, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 06:28:22.707 | load | GSCM.SCP.Master.WSL | SCP0100_GET_SHEET_CALENDAR_3SPAN | 107 | 11.34 | p_start_yyyymmdd=20261101, p_end_yyyymmdd=20280402 |
| 06:28:22.750 | load | GSCM.SCM.Master.WSL | SCM_SYS_GET_SPREAD_TITLE | 9 | 8.19 | p_program_id=SCP0100, p_user_id=jaeuk.shin, p_sheet_name=SEARCH_LEVEL |
| 06:28:23.019 | load | GSCM.BizService.WSL | UP_FX_SaveMenuConnect | -1 | 5.76 | MenuID=Global PSI New, CnntCode=0104001, UserID=jaeuk.shin |
| 06:28:23.710 | load | GSCM.SCP.Master.WSL | SCM0001_GET_LOOKUP_VALUES | 5 | 3.41 | p_lookup_type=PRODUCT_LEVEL |
| 06:28:23.745 | load | GSCM.SCP.Master.WSL | SCM0001_GET_LOOKUP_VALUES | 5 | 3.23 | p_lookup_type=PLAN_TYPE |
| 06:30:38.617 | load | GSCM.SCP.Master.WSL | SCP0100_GET_SITE | 38 | 134845.6 | p_site_tpye=FROM_SITE, p_division_id=, p_bucket=MONTHLY |
| 06:32:59.975 | load | GSCM.SCP.Master.WSL | SCP0100_GET_SITE | 381 | 141326.71 | p_site_tpye=TO_SITE, p_division_id=, p_bucket=MONTHLY |
| 06:33:00.267 | load | GSCM.SCP.Master.WSL | SCM0001_GET_LOOKUP_VALUES | 3 | 149.82 | p_lookup_type=STOCK_TREND_DISPLAY |
| 06:33:01.053 | load | GSCM.BizService.WSL | UP_FX_GetSearchCondition | 0 | 659.19 | GroupID=SCM PI Admin, UserID=jaeuk.shin, MenuID=SCP0100 |
| 06:33:09.804 | find | GSCM.SCP.Master.WSL | SCP0100_GET_SHEET_CALENDAR_3SPAN | 107 | 10.05 | p_start_yyyymmdd=20261101, p_end_yyyymmdd=20280402 |
| 06:33:09.822 | find | GSCM.SCM.Master.WSL | SCM_SYS_GET_SPREAD_TITLE | 9 | 6.68 | p_program_id=SCP0100, p_user_id=jaeuk.shin, p_sheet_name=SEARCH_LEVEL |
| 06:34:12.537 | find | GSCM.SCP.Analysis.WSL | SCP0100_GET_GLOBAL_PSI_REPORT | 2191 | 62587.99 | p_from_yyyymmdd=20261101, p_to_yyyymmdd=20280402, p_division_id=, p_item_id=, p_nick_name=, p_from_site=, p_to_site=, p_plan_start_yyyymmdd=20261116, p_plan_type=FN, p_user_id=jaeuk.shin, p_bucket=MONTHLY, p_cell_group=, p_project=, p_search_level=CELL_GROUP, p_chk_cell_qty=Y, p_chk_as=N, debug_mode |
| 06:34:13.755 | find | GSCM.BizService.WSL | UP_FX_SaveMenuExecutionLog | 0 | 436.04 | p_menu_id=SCP0100, p_log_type=FIND, p_log_cnt=2191, p_db_time=62.997, p_ui_time=0.612, p_user_id=jaeuk.shin |

## 조회조건 (LayoutControl 라벨)

| 라벨 | 컨트롤 | 필수 |
|---|---|---|
| Model / Nick Name | txtItemId |  |
| layoutbtnitem | btnItemId |  |
| From Site | clbFromSite |  |
| To Site | clbToSite |  |
| Cell Group | txtCellGroup |  |
| Project | txtProject |  |
| layoutControlItem2 | btnProject |  |
| Bucket | cboBucketType |  |
| Plan type | cboPlanType |  |
| Display | cboDisplay |  |
| Graph | cboGraphType |  |
| Period* | dCalendar | Y |
| layMeasure | btnMeasure |  |
| layoutBtnColumn | btnColumn |  |
| Unit (Qty) | cboUnitQty |  |
| Search Level | cboSearchLevel |  |
| layoutControlItem3 | rgrpSearchLevel |  |
| layAS | chkAS |  |
| Cell Qty | chkCellQty |  |
| Div* | clbDivision | Y |
| Plan date* | cboPlanDate | Y |

## 그리드

- spdSearchLevelDetail / SEARCH_LEVEL_DETAIL: 행 0 · 컬럼 0(보임 0) · 헤더 3단 · 고정 컬럼 0
- spdSearchLevel / SEARCH_LEVEL: 행 2191 · 컬럼 118(보임 23) · 헤더 3단 · 고정 컬럼 10
- spdDetail / REPORT: 행 0 · 컬럼 0(보임 0) · 헤더 3단 · 고정 컬럼 0

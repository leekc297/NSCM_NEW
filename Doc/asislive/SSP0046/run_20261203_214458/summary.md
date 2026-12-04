# AS-IS 실측 요약 — SSP0046

- 실행: 2026-12-03 21:44:58.226 ~ 2026-12-03 21:47:19.638 · 계정 jaeuk.shin · 상태 OK
- 화면: Shipment Request (GSCM.SSP.Plan.UIL.SSP0046_ShipmentRequest)
- 조회 결과: None ·  · 완료 판단 no_signal
- 조건: AS-IS 화면 기본값

## 호출된 SP (화면 로드·조회)

| 시각 | 구간 | 서비스 | SP | 건수 | ms | 인자 |
|---|---|---|---|---|---|---|
| 21:45:21.446 | load | GSCM.BizService.WSL | UP_FX_GetGSCMSecurityACL | 1 | 292.87 | GroupID=SCM PI Admin, UserID=jaeuk.shin, MenuID=SSP0046 |
| 21:45:21.514 | load | GSCM.BizService.WSL | SELECT * | 874 | 47.88 | USER_ID= |
| 21:45:21.882 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 8 | 27.36 | Code=MyDivision, Param1=SCM PI Admin, Param2=jaeuk.shin, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 21:45:22.511 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 30 | 610.73 | Code=TeambyDivision, Param1=81, Param2=SCM PI Admin, Param3=jaeuk.shin, Param4=, Param5=, TimeZone=AM073 |
| 21:45:22.739 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 174 | 180.42 | Code=EndCustomerByDivisionDept, Param1=81, Param2=70021362,58570391,71059518,71059515,58684594,30277380,30303316,70000597,71060742,70000346,58558163,70055754,70055755,58127819,70021298,71060741,70000342,58183074,70618869,58124293,70000344,70000347,70000345,58665469,58611459,70094904,70618870,5852030 |
| 21:45:23.230 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 453 | 450.13 | Code=SiteByEndCustomer, Param1=81, Param2=,Aeonus,Alte,Ampere Electricity,Ampherr,ANDURIL,ANODE,Arpiem,AS,ATL,Audi,AW,BAE,Banglilai,BEDEO,BMW,Celltech,China Effort(A),Cling Systems,Club Car,CMC,COENSYS,Corvus Norway,CRR,CS Enertech,CS Enertech_KR_OSN,Cummins,Cummins EP,Cummins EP(OTS),Cummins(OTS),D |
| 21:45:23.313 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 27 | 21.24 | Code=FromSiteByDivision, Param1=81, Param2=SCM PI Admin, Param3=jaeuk.shin, Param4=, Param5=, TimeZone=AM073 |
| 21:45:23.371 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 30 | 28.07 | Code=TeambyDivision, Param1=81, Param2=SCM PI Admin, Param3=jaeuk.shin, Param4=, Param5=, TimeZone=AM073 |
| 21:45:23.506 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 174 | 115.92 | Code=EndCustomerByDivisionDept, Param1=81, Param2=70021362,58570391,71059518,71059515,58684594,30277380,30303316,70000597,71060742,70000346,58558163,70055754,70055755,58127819,70021298,71060741,70000342,58183074,70618869,58124293,70000344,70000347,70000345,58665469,58611459,70094904,70618870,5852030 |
| 21:45:23.888 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 453 | 350.46 | Code=SiteByEndCustomer, Param1=81, Param2=,Aeonus,Alte,Ampere Electricity,Ampherr,ANDURIL,ANODE,Arpiem,AS,ATL,Audi,AW,BAE,Banglilai,BEDEO,BMW,Celltech,China Effort(A),Cling Systems,Club Car,CMC,COENSYS,Corvus Norway,CRR,CS Enertech,CS Enertech_KR_OSN,Cummins,Cummins EP,Cummins EP(OTS),Cummins(OTS),D |
| 21:45:23.956 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 27 | 21.5 | Code=FromSiteByDivision, Param1=81, Param2=SCM PI Admin, Param3=jaeuk.shin, Param4=, Param5=, TimeZone=AM073 |
| 21:45:24.001 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 30 | 27.26 | Code=TeambyDivision, Param1=81, Param2=SCM PI Admin, Param3=jaeuk.shin, Param4=, Param5=, TimeZone=AM073 |
| 21:45:24.133 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 174 | 116.62 | Code=EndCustomerByDivisionDept, Param1=81, Param2=70021362,58570391,71059518,71059515,58684594,30277380,30303316,70000597,71060742,70000346,58558163,70055754,70055755,58127819,70021298,71060741,70000342,58183074,70618869,58124293,70000344,70000347,70000345,58665469,58611459,70094904,70618870,5852030 |
| 21:45:24.516 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 453 | 345.92 | Code=SiteByEndCustomer, Param1=81, Param2=,Aeonus,Alte,Ampere Electricity,Ampherr,ANDURIL,ANODE,Arpiem,AS,ATL,Audi,AW,BAE,Banglilai,BEDEO,BMW,Celltech,China Effort(A),Cling Systems,Club Car,CMC,COENSYS,Corvus Norway,CRR,CS Enertech,CS Enertech_KR_OSN,Cummins,Cummins EP,Cummins EP(OTS),Cummins(OTS),D |
| 21:45:24.601 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 27 | 22.44 | Code=FromSiteByDivision, Param1=81, Param2=SCM PI Admin, Param3=jaeuk.shin, Param4=, Param5=, TimeZone=AM073 |
| 21:45:24.645 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 30 | 27.33 | Code=TeambyDivision, Param1=81, Param2=SCM PI Admin, Param3=jaeuk.shin, Param4=, Param5=, TimeZone=AM073 |
| 21:45:24.682 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 30 | 31.72 | Code=TeambyDivision, Param1=81, Param2=SCM PI Admin, Param3=jaeuk.shin, Param4=, Param5=, TimeZone=AM073 |
| 21:45:24.817 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 174 | 115.48 | Code=EndCustomerByDivisionDept, Param1=81, Param2=70021362,58570391,71059518,71059515,58684594,30277380,30303316,70000597,71060742,70000346,58558163,70055754,70055755,58127819,70021298,71060741,70000342,58183074,70618869,58124293,70000344,70000347,70000345,58665469,58611459,70094904,70618870,5852030 |
| 21:45:25.198 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 453 | 358.07 | Code=SiteByEndCustomer, Param1=81, Param2=,Aeonus,Alte,Ampere Electricity,Ampherr,ANDURIL,ANODE,Arpiem,AS,ATL,Audi,AW,BAE,Banglilai,BEDEO,BMW,Celltech,China Effort(A),Cling Systems,Club Car,CMC,COENSYS,Corvus Norway,CRR,CS Enertech,CS Enertech_KR_OSN,Cummins,Cummins EP,Cummins EP(OTS),Cummins(OTS),D |
| 21:45:25.277 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 27 | 21.26 | Code=FromSiteByDivision, Param1=81, Param2=SCM PI Admin, Param3=jaeuk.shin, Param4=, Param5=, TimeZone=AM073 |
| 21:45:25.336 | load | GSCM.SSP.Plan.WSL | SSP0046_GET_BUCKET_TYPE_CODE | 3 | 25.15 |  |
| 21:45:25.368 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 22 | 4.25 | Code=Measure, Param1=, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 21:45:25.598 | load | GSCM.SSP.Plan.WSL | SSP0046_GET_SPREAD_TITLE | 84 | 179.02 | p_division_id=81, p_created_by=jaeuk.shin, p_start_dt=20261203, p_end_dt=20270127, p_sheet_name=Pack Biz |
| 21:45:25.616 | load | GSCM.SSP.Plan.WSL | SSP0046_GET_SPREAD_TITLE | 84 | 7.18 | p_division_id=81, p_created_by=jaeuk.shin, p_start_dt=20261203, p_end_dt=20270127, p_sheet_name=Pack Biz |
| 21:45:25.655 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 16 | 3.77 | Code=Incoterms, Param1=, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 21:45:25.668 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 14 | 4.44 | Code=FCST_TYPE, Param1=, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 21:45:25.696 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 32 | 20.2 | Code=Measure, Param1=SSP0046, Param2=Pack Biz, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 21:45:25.785 | load | GSCM.SSP.Plan.WSL | SSP0046_GET_SPREAD_TITLE | 84 | 31.42 | p_division_id=81, p_created_by=jaeuk.shin, p_start_dt=20261203, p_end_dt=20270127, p_sheet_name=Cell Biz |
| 21:45:25.798 | load | GSCM.SSP.Plan.WSL | SSP0046_GET_SPREAD_TITLE | 84 | 5.27 | p_division_id=81, p_created_by=jaeuk.shin, p_start_dt=20261203, p_end_dt=20270127, p_sheet_name=Cell Biz |
| 21:45:25.814 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 16 | 3.35 | Code=Incoterms, Param1=, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 21:45:25.829 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 14 | 4.64 | Code=FCST_TYPE, Param1=, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 21:45:25.841 | load | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 34 | 4.24 | Code=Measure, Param1=SSP0046, Param2=Cell Biz, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 21:45:43.209 | load | GSCM.BizService.WSL | UP_FX_SaveMenuConnect | -1 | 17136.56 | MenuID=Shipment Request, CnntCode=0104001, UserID=jaeuk.shin |
| 21:45:43.545 | load | GSCM.BizService.WSL | UP_FX_GetSearchCondition | 0 | 147.65 | GroupID=SCM PI Admin, UserID=jaeuk.shin, MenuID=SSP0046 |
| 21:45:53.933 | find | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 32 | 3.8 | Code=Measure, Param1=SSP0046, Param2=Pack Biz, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 21:45:54.076 | find | GSCM.SSP.Plan.WSL | SSP0046_GET_SPREAD_TITLE | 84 | 6.4 | p_division_id=81, p_created_by=jaeuk.shin, p_start_dt=20261203, p_end_dt=20270127, p_sheet_name=Pack Biz |
| 21:45:54.091 | find | GSCM.SSP.Plan.WSL | SSP0046_GET_SPREAD_TITLE | 84 | 5.14 | p_division_id=81, p_created_by=jaeuk.shin, p_start_dt=20261203, p_end_dt=20270127, p_sheet_name=Pack Biz |
| 21:45:54.126 | find | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 16 | 3.43 | Code=Incoterms, Param1=, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 21:45:54.137 | find | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 14 | 3.77 | Code=FCST_TYPE, Param1=, Param2=, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 21:45:54.151 | find | GSCM.BizService.WSL | UP_FX_GetCommonDataList | 32 | 3.96 | Code=Measure, Param1=SSP0046, Param2=Pack Biz, Param3=, Param4=, Param5=, TimeZone=AM073 |
| 21:47:11.414 | find | GSCM.SSP.Plan.WSL | SSP0046_GET_SHIPMENT_REQUEST | 580 | 77157.12 | p_sheet_name=Pack Biz, p_division_id=81, p_team_id=, p_customer=, p_scm_site_id=, p_plant_site_id=, p_project_code=, p_item_id=, p_from_yyyymmdd=20261203, p_to_yyyymmdd=20270127, p_created_by=jaeuk.shin, debug_mode=F |
| 21:47:12.530 | find | GSCM.BizService.WSL | UP_FX_SaveMenuExecutionLog | 0 | 69.83 | p_menu_id=SSP0046, p_log_type=FIND, p_log_cnt=, p_db_time=77.274, p_ui_time=0.966, p_user_id=jaeuk.shin |

## 조회조건 (LayoutControl 라벨)

| 라벨 | 컨트롤 | 필수 |
|---|---|---|
| Team | clbTeam |  |
| End Customer | clbCustomer |  |
| Period | drpPeriod |  |
| Sales Site | clbSalesSite |  |
| Model | txtItemId |  |
| Project | txtProject |  |
| layoutControlItem3 | btnProject |  |
| layoutControlItem1 | btnItemId |  |
| Plant Site | clbPlantSite |  |
| Div | cboDivision |  |
| Bucket | cboBucketType |  |
| layoutControlItem4 | btnMeasure |  |
| layoutControlItem5 | chkSum |  |
| layoutControlItem2 | btnColumn |  |

## 그리드

- spdMain / Pack Biz: 행 580 · 컬럼 86(보임 72) · 헤더 3단 · 고정 컬럼 18
- spdMain / Cell Biz: 행 0 · 컬럼 85(보임 72) · 헤더 3단 · 고정 컬럼 17

=== FILE: analysis.md ===
# SCP0123 As-is 분석

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0123 |
| 도메인 | SCP |
| 메인 폼 | SCP0123_PlanControl (폼 Text "SCP0123_PlanControl", Designer 423줄) |
| 팝업 폼 | SCP0123_PlanIDCreatePopup |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0123_PlanControl\SCP0123_PlanControl.csproj |
| .sln 등록 | 미등록 (files.csv sln_registered=N), current 로 취급함 |
| 파일 구성 | current 7건, shared 0건, legacy 0건 (Fact Pack 1장 기준) |
| 엔드포인트 | 8종 (FoxQuery 7종, biz 1종) |
| 이벤트 핸들러 | 17종 (Form_Load 는 메인 폼, 팝업 폼에 각각 있음) |
| Grid | 2개 시트 (spdMain "Plan Control", spdSub "Status") |
| 주석 처리된 호출 | 0건 |

### 1-1. 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | Properties\AssemblyInfo.cs | 37 |
| current | Properties\Resources.Designer.cs | 72 |
| current | Properties\Settings.Designer.cs | 31 |
| current | SCP0123_PlanControl.cs | 1328 |
| current | SCP0123_PlanControl.Designer.cs | 477 |
| current | SCP0123_PlanIDCreatePopup.cs | 608 |
| current | SCP0123_PlanIDCreatePopup.Designer.cs | 1732 |
| shared | 없음 | |
| legacy | 없음 | |

기준 경로: `06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0123_PlanControl\`

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)

| 진입점 | 경로 | 호출 줄 | 엔드포인트 | 상태 | SP |
|---|---|---:|---|---|---|
| FindButton (조회) | FindButton → FindData_Main → GetDataSet_Main | 488 | SCP.SCP0123_GET_PLAN_CONTROL | MATCH | SCP0123_GET_PLAN_CONTROL |
| spdMain.CellClick | SpdMain_CellClick → GetDataSet_Main | 488 | SCP.SCP0123_GET_PLAN_CONTROL | MATCH | SCP0123_GET_PLAN_CONTROL |
| spdMain.CellClick | SpdMain_CellClick → FindData_Sub | 557 | SCP.SCP0123_GET_PLAN_ENGINE_RUN | MATCH | SCP0123_GET_PLAN_ENGINE_RUN |
| spdMain.CellClick | SpdMain_CellClick → SaveData | 733 | SCP.SCP0123_SAVE_PLAN_CTRL_ACTV_RUN | MATCH | SCP0123_SAVE_PLAN_CTRL_ACTV_RUN |
| spdMain.CellClick | SpdMain_CellClick → GoPage | 816 | MenuContainer.UP_FX_GetGSCMAuthenticationMenuList | MATCH | UP_FX_GetGSCMAuthenticationMenuList |
| spdMain.CellDoubleClick | SpdMain_CellDoubleClick → FindData_Sub | 557 | SCP.SCP0123_GET_PLAN_ENGINE_RUN | MATCH | SCP0123_GET_PLAN_ENGINE_RUN |
| spdMain.CellDoubleClick | SpdMain_CellDoubleClick → FindData_Sub → GetDataSet_Main | 488 | SCP.SCP0123_GET_PLAN_CONTROL | MATCH | SCP0123_GET_PLAN_CONTROL |
| spdMain.ComboSelChange | SpdMain_ComboSelChange → GetDataSet_Main | 488 | SCP.SCP0123_GET_PLAN_CONTROL | MATCH | SCP0123_GET_PLAN_CONTROL |
| timerStatus.Tick | CheckEngineStatus → FindData_Sub | 557 | SCP.SCP0123_GET_PLAN_ENGINE_RUN | MATCH | SCP0123_GET_PLAN_ENGINE_RUN |
| timerStatus.Tick | CheckEngineStatus → FindData_Sub → GetDataSet_Main | 488 | SCP.SCP0123_GET_PLAN_CONTROL | MATCH | SCP0123_GET_PLAN_CONTROL |
| 팝업 Load | Form_Load → InitControls | 116 | biz:CommonData.CommonDataList (code=LookupCommon) | BIZ_MATCH | UP_FX_GetCommonDataList |
| 팝업 Load | Form_Load → InitControls → GetInitInfo | 276 | SCP.SCP0123_GET_PLAN_ID_CREATE_INFO | MATCH | SCP0123_GET_PLAN_ID_CREATE_INFO |
| 팝업 btnCreatePlan.Click | BtnCreatePlan_Click → SaveData | 533 | SCP.SCP0123_SAVE_PLAN_ID_CREATE | MATCH | SCP0123_SAVE_PLAN_ID_CREATE |
| 진입점 미연결 | 필드 초기화 dtDivision_GM (메인) | 59 | biz:CommonData.CommonDataList (code=LookupCommon) | BIZ_MATCH | UP_FX_GetCommonDataList |
| 진입점 미연결 | 필드 초기화 dtSysProdCd (팝업) | 44 | biz:CommonData.CommonDataList (code=LookupCommon) | BIZ_MATCH | UP_FX_GetCommonDataList |
| 진입점 미연결 | 필드 초기화 dtSysShipCd (팝업) | 45 | biz:CommonData.CommonDataList (code=LookupCommon) | BIZ_MATCH | UP_FX_GetCommonDataList |
| 진입점 미연결 | GetPlanGroupByUserID (메인) | 338 | SCP.SCP0121_GET_SEARCH_INFO | MATCH | SCP0121_GET_SEARCH_INFO |

- FindData_Sub 안에서 GetDataSet_Main 을 다시 부름. 엔진 상태 조회 1회에 SCP0123_GET_PLAN_CONTROL 도 같이 호출함
- 필드 초기화 3건은 정적 파서가 진입점을 잇지 못함. 폼 생성 시점 실행 여부 확인 필요

## 3. 엔드포인트 전체 표

| 엔드포인트 | 상태 | 호출 수 | 호출 위치 | SP | 참조 테이블 (SP 내부 EXEC 전이 포함) |
|---|---|---:|---|---|---|
| `biz:CommonData.CommonDataList` | BIZ_MATCH | 4 | PlanControl.cs:59, PlanIDCreatePopup.cs:44, 45, 116 | UP_FX_GetCommonDataList (code=LookupCommon 분기) | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| `SCP.SCP0121_GET_SEARCH_INFO` | MATCH | 1 | PlanControl.cs:338 | SCP0121_GET_SEARCH_INFO | SCM_MST_DIVISION, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_LINE_OSP, SCM_MST_SITE, SCM_MST_VENDOR, SCP_MST_CAPA_LINE, SCP_OPMZ_PLAN_GR_M, SCM_ADM_LOOKUP_MASTER, SCM_OPERATION_M_SN, 임시 #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO |
| `SCP.SCP0123_GET_PLAN_CONTROL` | MATCH | 1 | PlanControl.cs:488 | SCP0123_GET_PLAN_CONTROL | SCP_OPMZ_PLAN_CTRL_ACTV_M, SCP_OPMZ_PLAN_GR_M, OPMZ_PROCESS, OPMZ_ACTIVITY, SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M, OPMZ_ACTIVITY_RUN_STATUS, SCM_ADM_LOOKUP_MASTER_DETAIL, 임시 #TEMP_PLAN_CONTROL |
| `SCP.SCP0123_GET_PLAN_ENGINE_RUN` | MATCH | 1 | PlanControl.cs:557 | SCP0123_GET_PLAN_ENGINE_RUN | SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M, SCP_OPMZ_PLAN_GR_M, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCP_OPT_ENG_ENGINE_RUN_STATUS_DETAIL_SN |
| `SCP.SCP0123_SAVE_PLAN_CTRL_ACTV_RUN` | MATCH | 1 | PlanControl.cs:733 | SCP0123_SAVE_PLAN_CTRL_ACTV_RUN | 하위 EXEC 9개, 쓰기 대상 SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M, SCP_OPMZ_PLAN_CTRL_ACTV_M, SCP_ANL_PRODUCTION_PLAN, SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_FIX 외. 전체 목록 oracle_migration.md 1장 |
| `MenuContainer.UP_FX_GetGSCMAuthenticationMenuList` | MATCH | 1 | PlanControl.cs:816 | UP_FX_GetGSCMAuthenticationMenuList | TB_FX_MENUITEMINFO, TB_FX_USER, TB_FX_USERGROUPINFO, TB_FX_GROUPMENUAUTH, SCM_ADM_LOOKUP_MASTER_DETAIL, TB_FX_USERGROUPAUTHEXTENTION, TB_FX_PROGRAMINFO, CTE MENUCTE1 |
| `SCP.SCP0123_GET_PLAN_ID_CREATE_INFO` | MATCH | 1 | PlanIDCreatePopup.cs:276 | SCP0123_GET_PLAN_ID_CREATE_INFO | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_PLAN, DM_PLN_NET_DEMAND, SCM_MST_SITE, SCP_OPMZ_PLAN_GR_LINE_M, SCM_MST_DIVISION, SCM_DNM_FP_RELEASE_PROD_PLAN_C, SCP_PLAN_VERSION_V, SCP_OPMZ_PLAN_M, SCM_ADM_LOOKUP_MASTER, 임시 #DIVISION_INFO |
| `SCP.SCP0123_SAVE_PLAN_ID_CREATE` | MATCH | 1 | PlanIDCreatePopup.cs:533 | SCP0123_SAVE_PLAN_ID_CREATE | SCP_OPMZ_PLAN_M INSERT, FN_ZERO_LPAD 참조, SCP0123_SAVE_PLAN_CTRL_ACTV_RUN EXEC 이후 전이 목록. 전체 목록 oracle_migration.md 1장 |

## 4. 이벤트 배선

| 폼 | 대상 | 이벤트 | 핸들러 | 배선 위치 | 연결 엔드포인트 |
|---|---|---|---|---|---|
| 메인 | this | Load | Form_Load | .ctor:134 | 정적 추출 연결 없음 |
| 메인 | spdMain | CellClick | SpdMain_CellClick | InitEvent:151 | SCP0123_GET_PLAN_CONTROL, SCP0123_GET_PLAN_ENGINE_RUN, SCP0123_SAVE_PLAN_CTRL_ACTV_RUN, UP_FX_GetGSCMAuthenticationMenuList |
| 메인 | spdMain | CellDoubleClick | SpdMain_CellDoubleClick | InitEvent:152 | SCP0123_GET_PLAN_ENGINE_RUN, SCP0123_GET_PLAN_CONTROL |
| 메인 | spdMain | ComboSelChange | SpdMain_ComboSelChange | InitEvent:153 | SCP0123_GET_PLAN_CONTROL |
| 메인 | spdMain | KeyPress | SpdMain_KeyPress | InitEvent:154 | 없음 |
| 메인 | timerStatus | Tick | CheckEngineStatus | InitEvent:157 | SCP0123_GET_PLAN_ENGINE_RUN, SCP0123_GET_PLAN_CONTROL |
| 메인 | cboDivision | SelectedIndexChanged | cboDivision_SelectedIndexChanged | InitControls:203 | 없음 |
| 메인 | cboPlanGroup | SelectedIndexChanged | CboPlanGroup_SelectedIndexChanged | InitControls:204 | 없음 |
| 메인 | cboPlanDate | SelectedIndexChanged | CboPlanDate_SelectedIndexChanged | InitControls:205 | 없음 |
| 메인 | dpPlanDate_Days | ValueChanged | DpPlanDate_Days_ValueChanged | InitControls:206 | 없음 |
| 팝업 | this | Load | Form_Load | .ctor:70 | CommonDataList, SCP0123_GET_PLAN_ID_CREATE_INFO |
| 팝업 | this | Load | Form_Load | .ctor:86 | 같은 핸들러 |
| 팝업 | btnClose | Click | BtnClose_Click | InitEvent:293 | 없음 |
| 팝업 | btnCreatePlan | Click | BtnCreatePlan_Click | InitEvent:294 | SCP0123_SAVE_PLAN_ID_CREATE |
| 팝업 | cboProdCd | SelectedIndexChanged | CboProdCd_SelectedIndexChanged | InitEvent:296 | 없음 |
| 팝업 | cboShipCd | SelectedIndexChanged | CboShipCd_SelectedIndexChanged | InitEvent:297 | 없음 |
| 팝업 | chkProdNoFrozen | CheckedChanged | ChkProdNoFrozen_CheckedChanged | InitEvent:299 | 없음 |
| 팝업 | chkCellNoFrozen | CheckedChanged | ChkCellNoFrozen_CheckedChanged | InitEvent:300 | 없음 |
| 팝업 | chkShipNoFrozen | CheckedChanged | ChkShipNoFrozen_CheckedChanged | InitEvent:301 | 없음 |

- 메인 InitControls 의 RefreshPlanGroupByDivision:211, RefreshPlanDate:220, RefreshPlanID:245, 246, 259 가 CString.GetCheckedListValue(CODE) 를 부름. 콤보 변경 핸들러와 이 메서드의 연결은 확인 필요
- RefreshPlanDate:230 에서 dpPlanDate_Days.Text = DateTime.Now.ToShortDateString() 설정함

## 5. Grid 구성 방식

구성 방식: `META(프레임워크) (+코드 표시/라벨 변경)`

| 시트 | 컨트롤 | 생성 (CreateSpread) | 메타 컬럼 생성 | 메타 컬럼 수 | 연결 규칙 |
|---|---|---|---|---:|---|
| Plan Control | spdMain | AddSheet 282줄 (SpdSheet.shtMain, 1, 1, 30) | SetSheetHeaderColumnSCP@InitSpread:305 (헤더 1행, chkAll false) | 22 | META+코드연결 |
| Status | spdSub | AddSheet 286줄, ChangeSheet 288, 291줄 (SpdSheet.shtSub) | SetSheetHeaderColumn@InitSpread:313 (헤더 1행) | 7 | META+코드연결 |

- 메타 테이블 SCM_MST_SHEET_COLUMNS 29행 (22 + 7)
- 코드 하드코딩 컬럼 0건. 코드 변경은 Designer 120~123줄, 384~387줄 헤더 스타일 8건 (HorizontalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced, VerticalAlignment General)
- CreateSpread:295 ChangeSheet 인자 미추출 (EXPR)

### 5-1. Division 별 차이

| 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Plan Control | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 |
| Status | 7 | 7 | 7 | 7 | 7 | 7 | 7 | 7 | 7 | 7 | 7 | 7 | 7 | 7 |

- 14개 division 컬럼 수, 컬럼 구성 같음. division 분기 코드 0건
- 선택 컬럼 0건, 판단불가 분기 0건

## 6. 확인 필요 항목

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | GetPlanGroupByUserID(338, SCP0121_GET_SEARCH_INFO) 호출 진입점 미연결. 호출 여부 확인 필요 | flow.csv unreached |
| 2 | 필드 초기화 dtDivision_GM(59), dtSysProdCd(44), dtSysShipCd(45) 의 LookupCommon 마스터 코드 값 미추출 | endpoints.csv derived |
| 3 | SpdMain_CellClick 안에서 4개 엔드포인트를 가르는 분기 조건 (클릭 컬럼) 미추출 | flow.csv |
| 4 | 메타 소비 표에서 SaveData 호출 5곳 (SpdMain_CellClick:1054, 1095, 1143, 1180, BtnCreatePlan_Click:430) 이 PersonalSettingPopup.SaveData 로 해석됨. 엔드포인트 표는 폼 자체 SaveData(733, 533) 로 잡힘. 이름 충돌 여부 확인 필요 | Fact Pack 4-2 |
| 5 | 팝업 Form_Load 배선 2곳 (.ctor:70, .ctor:86). 생성자 2개 여부 확인 필요 | events.csv |
| 6 | 팝업 SCP0123_PlanIDCreatePopup 을 여는 메인 폼 지점 미추출 | flow.csv |
| 7 | timerStatus Interval, Start/Stop 시점 미추출 | props.csv |
| 8 | Plan Date 라벨 2개 (lciPlanDate cboPlanDate, lciPlanDate_Days dpPlanDate_Days). 표시 전환 조건 확인 필요 | props.csv 317, 356줄 |
| 9 | Plan Control 메타 컬럼 중 라벨이 컬럼명과 같은 7건 (ACTION_NAME, CONFIRM_YN, LINK_ADDRESS, OPMZ_ACTV_RUN_STAT_CD, OPMZ_ACTV_RUN_STAT_NAME, OPMZ_PLAN_ID_INDP_YN, OPTION_YN) 화면 숨김 여부 미확인 | grid_effective.csv |
| 10 | SP 실행 결과와 매칭된 시트 0건 (grid 단계 미실행) | Fact Pack 10장 |
| 11 | SCP0123_SAVE_PLAN_ID_CREATE 전이 목록에 SCP_OPT_ENG_OUT_ORDER_DEMAND_DELIVERY_SN, SCP_OPT_ENG_OUT_ORDER_DEMAND_DELIVERY_INT_SN 3건 없음. SCP0123_SAVE_PLAN_CTRL_ACTV_RUN 직접 목록에는 있음. 전이 깊이 차이 확인 필요 | endpoints.csv |

=== FILE: source_links.md ===
# SCP0123 소스 링크

기준 경로: `06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L59) | 필드 dtDivision_GM | 59 | biz:CommonData.CommonDataList (code=LookupCommon) |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L338) | GetPlanGroupByUserID | 338 | SCP.SCP0121_GET_SEARCH_INFO |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L488) | GetDataSet_Main | 488 | SCP.SCP0123_GET_PLAN_CONTROL |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L557) | FindData_Sub | 557 | SCP.SCP0123_GET_PLAN_ENGINE_RUN |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L733) | SaveData | 733 | SCP.SCP0123_SAVE_PLAN_CTRL_ACTV_RUN |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L816) | GoPage | 816 | MenuContainer.UP_FX_GetGSCMAuthenticationMenuList |
| [SCP0123_PlanIDCreatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.cs#L44) | 필드 dtSysProdCd | 44 | biz:CommonData.CommonDataList (code=LookupCommon) |
| [SCP0123_PlanIDCreatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.cs#L45) | 필드 dtSysShipCd | 45 | biz:CommonData.CommonDataList (code=LookupCommon) |
| [SCP0123_PlanIDCreatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.cs#L116) | InitControls | 116 | biz:CommonData.CommonDataList (code=LookupCommon) |
| [SCP0123_PlanIDCreatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.cs#L276) | GetInitInfo | 276 | SCP.SCP0123_GET_PLAN_ID_CREATE_INFO |
| [SCP0123_PlanIDCreatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.cs#L533) | SaveData | 533 | SCP.SCP0123_SAVE_PLAN_ID_CREATE |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L134) | .ctor | 134 | this.Load += Form_Load |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L151) | InitEvent | 151 | spdMain.CellClick += SpdMain_CellClick |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L152) | InitEvent | 152 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L153) | InitEvent | 153 | spdMain.ComboSelChange += SpdMain_ComboSelChange |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L154) | InitEvent | 154 | spdMain.KeyPress += SpdMain_KeyPress |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L157) | InitEvent | 157 | timerStatus.Tick += CheckEngineStatus |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L203) | InitControls | 203 | cboDivision.SelectedIndexChanged += cboDivision_SelectedIndexChanged |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L204) | InitControls | 204 | cboPlanGroup.SelectedIndexChanged += CboPlanGroup_SelectedIndexChanged |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L205) | InitControls | 205 | cboPlanDate.SelectedIndexChanged += CboPlanDate_SelectedIndexChanged |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L206) | InitControls | 206 | dpPlanDate_Days.ValueChanged += DpPlanDate_Days_ValueChanged |
| [SCP0123_PlanIDCreatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.cs#L70) | .ctor | 70 | this.Load += Form_Load |
| [SCP0123_PlanIDCreatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.cs#L86) | .ctor | 86 | this.Load += Form_Load |
| [SCP0123_PlanIDCreatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.cs#L293) | InitEvent | 293 | btnClose.Click += BtnClose_Click |
| [SCP0123_PlanIDCreatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.cs#L294) | InitEvent | 294 | btnCreatePlan.Click += BtnCreatePlan_Click |
| [SCP0123_PlanIDCreatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.cs#L296) | InitEvent | 296 | cboProdCd.SelectedIndexChanged += CboProdCd_SelectedIndexChanged |
| [SCP0123_PlanIDCreatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.cs#L297) | InitEvent | 297 | cboShipCd.SelectedIndexChanged += CboShipCd_SelectedIndexChanged |
| [SCP0123_PlanIDCreatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.cs#L299) | InitEvent | 299 | chkProdNoFrozen.CheckedChanged += ChkProdNoFrozen_CheckedChanged |
| [SCP0123_PlanIDCreatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.cs#L300) | InitEvent | 300 | chkCellNoFrozen.CheckedChanged += ChkCellNoFrozen_CheckedChanged |
| [SCP0123_PlanIDCreatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.cs#L301) | InitEvent | 301 | chkShipNoFrozen.CheckedChanged += ChkShipNoFrozen_CheckedChanged |

## 3. Grid 생성, 메타 소비

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L282) | CreateSpread | 282 | AddSheet spdMain, SpdSheet.shtMain ("Plan Control"), 1, 1, 30 |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L283) | CreateSpread | 283 | GetSheetInfo spdMain.Name, spdMain.ActiveSheetIndex |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L286) | CreateSpread | 286 | AddSheet spdSub, SpdSheet.shtSub ("Status"), 1, 1, 30 |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L287) | CreateSpread | 287 | GetSheetInfo spdSub.Name, SpdSheet.shtSub |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L288) | CreateSpread | 288, 291 | ChangeSheet SpdSheet.shtSub |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L295) | CreateSpread | 295 | ChangeSheet (인자 미추출) |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L302) | InitSpread | 302, 305 | if(spreadInfo.SheetName == "Plan Control") InitSheet, SetSheetHeaderColumnSCP(spreadInfo, 1, false, "") |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L311) | InitSpread | 311, 313 | if(spreadInfo.SheetName == "Status") InitSheet, SetSheetHeaderColumn(spreadInfo, 1) |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L211) | RefreshPlanGroupByDivision | 211 | GetCheckedListValue (CODE) |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L220) | RefreshPlanDate | 220 | GetCheckedListValue (CODE) |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L230) | RefreshPlanDate | 230 | dpPlanDate_Days.Text = DateTime.Now.ToShortDateString() |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L245) | RefreshPlanID | 245, 246, 259 | GetCheckedListValue (CODE) |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L327) | GetPlanGroupByUserID | 327 | FoxUserInfoContext.Current.NowGroupID 읽음 |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L379) | FindData_Main | 379, 380, 393 | GetCheckedListValue (CODE) |
| [SCP0123_PlanControl.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.cs#L1054) | SpdMain_CellClick | 1054, 1095, 1143, 1180 | SaveData 호출 |
| [SCP0123_PlanIDCreatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.cs#L144) | InitControls | 144, 145 | drRow1["CODE"], drRow1["NAME"] |
| [SCP0123_PlanIDCreatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.cs#L206) | Set_PlanID_Info | 206~233 | dtPlanIDInfo.Rows[0] 컬럼 13개 읽음 |
| [SCP0123_PlanIDCreatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.cs#L430) | BtnCreatePlan_Click | 430 | SaveData 호출 |

## 4. Designer 배치

| 파일 | 대상 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0123_PlanControl.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.Designer.cs#L81) | splitContainer1 | 81, 91, 92 | Orientation Horizontal, Size 1192x649, SplitterDistance 380 |
| [SCP0123_PlanControl.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.Designer.cs#L103) | spdMain | 103 | Size 1192x341 |
| [SCP0123_PlanControl.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.Designer.cs#L120) | 헤더 스타일 | 120~123 | HorizontalAlignment, NoteIndicatorColor, Parent, VerticalAlignment |
| [SCP0123_PlanControl.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.Designer.cs#L152) | usrConditionPanel1 | 152 | Size 1192x39, HidePanel |
| [SCP0123_PlanControl.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.Designer.cs#L317) | lciPlanDate | 317 | Text "Plan Date" |
| [SCP0123_PlanControl.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.Designer.cs#L328) | layoutControlItem1 | 328 | Text "Division" |
| [SCP0123_PlanControl.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.Designer.cs#L342) | layoutControlItem5 | 342 | Text "Plan Group" |
| [SCP0123_PlanControl.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.Designer.cs#L356) | lciPlanDate_Days | 356 | Text "Plan Date" |
| [SCP0123_PlanControl.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.Designer.cs#L367) | spdSub | 367 | Size 1192x265 |
| [SCP0123_PlanControl.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanControl.Designer.cs#L384) | 헤더 스타일 | 384~387 | HorizontalAlignment, NoteIndicatorColor, Parent, VerticalAlignment |
| [SCP0123_PlanIDCreatePopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.Designer.cs#L237) | btnClose | 237 | Text "Close" |
| [SCP0123_PlanIDCreatePopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.Designer.cs#L274) | btnCreatePlan | 274 | Text "Create Plan" |
| [SCP0123_PlanIDCreatePopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.Designer.cs#L304) | simpleLabelItem1 | 304 | Text "Plan Info." |
| [SCP0123_PlanIDCreatePopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.Designer.cs#L489) | layoutControlItem3 | 489 | Text "Plan Horizon" |
| [SCP0123_PlanIDCreatePopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.Designer.cs#L498) | layoutControlItem4 | 498 | Text "Plan Group" |
| [SCP0123_PlanIDCreatePopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.Designer.cs#L507) | layoutControlItem5 | 507 | Text "FCST Version" |
| [SCP0123_PlanIDCreatePopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.Designer.cs#L570) | simpleLabelItem2 | 570 | Text "Prod. Frozen" |
| [SCP0123_PlanIDCreatePopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.Designer.cs#L638) | chkCellNoFrozen | 638 | Text "No Frozen" |
| [SCP0123_PlanIDCreatePopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0123_PlanControl/SCP0123_PlanIDCreatePopup.Designer.cs#L674) | chkProdNoFrozen | 674 | Text "No Frozen" |

=== FILE: web_components.md ===
# SCP0123 화면 구성 (React, Wijmo 매핑)

## 1. 컨트롤 매핑

### 1-1. 메인 폼 SCP0123_PlanControl

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 컴포넌트 후보 | 비고 |
|---|---|---|---|---|---|
| cboDivision | UsrCombo | Division | 175x20 | Wijmo ComboBox | 변경 시 cboDivision_SelectedIndexChanged |
| cboPlanGroup | UsrComboBox | Plan Group | 163x20 | Wijmo ComboBox | 변경 시 CboPlanGroup_SelectedIndexChanged |
| cboPlanDate | UsrCombo | Plan Date | 163x20 | Wijmo ComboBox | 변경 시 CboPlanDate_SelectedIndexChanged |
| dpPlanDate_Days | UsrDatePicker | Plan Date | 91x20 | Wijmo InputDate | 기본값 오늘 날짜 (RefreshPlanDate:230) |
| spdMain | FpSpread | 시트 Plan Control | 1192x341 | Wijmo FlexGrid | CellClick, CellDoubleClick, ComboSelChange, KeyPress |
| spdSub | FpSpread | 시트 Status | 1192x265 | Wijmo FlexGrid | 이벤트 배선 없음 |
| timerStatus | Timer | 없음 | | 주기 조회 (setInterval) | Tick 시 CheckEngineStatus, Interval 확인 필요 |
| imageList1 | ImageList | 없음 | | 아이콘 자원 | 사용처 확인 필요 |
| usrConditionPanel1 | UsrConditionPanel | 없음 | 1192x39 | 조회조건 영역 | HidePanel |
| splitContainer1 | SplitContainer | 없음 | 1192x649 | 상하 분할 레이아웃 | 2장 참조 |

- GetCheckedListValue(CODE) 호출 8곳. 다중 선택 대상 컨트롤 미확인

### 1-2. 팝업 SCP0123_PlanIDCreatePopup

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | 패널 | TO-BE 컴포넌트 후보 |
|---|---|---|---|---|---|
| simpleLabelItem1 | SimpleLabelItem | Plan Info. | 199x38 | usrConditionPanel1 | 제목 라벨 |
| btnCreatePlan | UsrButton | Create Plan | 107x34 | usrConditionPanel1 | 버튼 |
| btnClose | UsrButton | Close | 107x34 | usrConditionPanel1 | 버튼 |
| txtFcstVersion | UsrTextBox | FCST Version | 275x20 | usrConditionPanel2 | 입력 상자 |
| txtPlanGroup | UsrTextBox | Plan Group | 275x20 | usrConditionPanel2 | 입력 상자 |
| txtHorizonStart | UsrTextBox | Plan Horizon | 108x20 | usrConditionPanel2 | 입력 상자 |
| dpHorizonEnd | UsrDatePicker | 확인 필요 | 확인 필요 | usrConditionPanel2 | Wijmo InputDate |
| simpleLabelItem2 | SimpleLabelItem | Prod. Frozen | 795x22 | usrConditionPanel3 | 구역 라벨 |
| cboProdCd | UsrCombo | 확인 필요 | 확인 필요 | usrConditionPanel4 | Wijmo ComboBox |
| cboProdPlanID | UsrCombo | 확인 필요 | 확인 필요 | usrConditionPanel4 | Wijmo ComboBox |
| txtProdStart | UsrTextBox | 확인 필요 (lciProdStart) | 확인 필요 | usrConditionPanel4 | 입력 상자 |
| dpProdEnd | UsrDatePicker | 확인 필요 (lciProdEnd) | 확인 필요 | usrConditionPanel4 | Wijmo InputDate |
| chkProdNoFrozen | UsrCheckBox | No Frozen | 144x20 | usrConditionPanel4 | 체크박스 |
| txtCellStart | UsrTextBox | 확인 필요 (lciCellStart) | 확인 필요 | usrConditionPanel4 | 입력 상자 |
| dpCellEnd | UsrDatePicker | 확인 필요 (lciCellEnd) | 146x20 | usrConditionPanel4 | Wijmo InputDate |
| chkCellNoFrozen | UsrCheckBox | No Frozen | 144x20 | usrConditionPanel4 | 체크박스 |
| simpleLabelItem3 | SimpleLabelItem | 확인 필요 | 확인 필요 | usrConditionPanel5 | 구역 라벨 |
| cboShipCd | UsrCombo | 확인 필요 | 확인 필요 | usrConditionPanel6 | Wijmo ComboBox |
| cboShipPlanID | UsrCombo | 확인 필요 | 확인 필요 | usrConditionPanel6 | Wijmo ComboBox |
| txtShipStart | UsrTextBox | 확인 필요 | 확인 필요 | usrConditionPanel6 | 입력 상자 |
| dpShipEnd | UsrDatePicker | 확인 필요 | 확인 필요 | usrConditionPanel6 | Wijmo InputDate |
| chkShipNoFrozen | UsrCheckBox | 확인 필요 | 확인 필요 | usrConditionPanel6 | 체크박스 |
| cboParameter | UsrCombo | 확인 필요 | 확인 필요 | usrConditionPanel7 | Wijmo ComboBox |
| txtDesc | UsrTextBox | 확인 필요 | 확인 필요 | usrConditionPanel7 | 입력 상자 |

- props.csv 707줄 이후 원문이 Fact Pack 에서 잘림. 라벨, 크기 '확인 필요' 항목은 props.csv 전체에서 다시 확인 필요

## 2. 화면 배치

### 2-1. 메인 폼

| 영역 | 컨트롤 | 크기 (px) | 비율 |
|---|---|---|---|
| 전체 | splitContainer1 (Dock Fill, Orientation Horizontal) | 1192x649 | 100% |
| 상단 Panel1 | usrConditionPanel1 (Dock Top) + spdMain (Dock Fill) | 높이 380 (SplitterDistance) | 58.6% |
| 상단 조회조건 | usrConditionPanel1 | 높이 39 | Panel1 의 10.3% |
| 상단 Grid | spdMain | 높이 341 | Panel1 의 89.7% |
| 분할선 | | 높이 4 (649 - 380 - 265) | 0.6% |
| 하단 Panel2 | spdSub (Dock Fill) | 높이 265 | 40.8% |

조회조건 한 줄 배치 (layoutControlGroup1 1192x45): Division 223, Plan Group 231, Plan Date 224 (cboPlanDate), Plan Date 150 (dpPlanDate_Days), 빈 칸 344. 순서는 Designer 위치값 미추출로 확인 필요.

### 2-2. 팝업

| 순서 | 패널 (Dock Top) | 크기 | 내용 |
|---:|---|---|---|
| 1 | usrConditionPanel1 | 825x40 | Plan Info., Create Plan, Close |
| 2 | usrConditionPanel2 | 825x70 | FCST Version, Plan Group, Plan Horizon, dpHorizonEnd |
| 3 | usrConditionPanel3 | 825x30 | Prod. Frozen 라벨 |
| 4 | usrConditionPanel4 | 825x109 | 생산 기준 계획, Frozen 구간 (Prod, Cell) |
| 5 | usrConditionPanel5 | 확인 필요 | simpleLabelItem3 |
| 6 | usrConditionPanel6 | 확인 필요 | 선적 기준 계획, Frozen 구간 |
| 7 | usrConditionPanel7 | 확인 필요 | cboParameter, txtDesc |

## 3. 시트별 Grid 컬럼

구성: 메타 SCM_MST_SHEET_COLUMNS (PROGRAM_ID SCP0123) + 코드 헤더 스타일 변경. 코드 하드코딩 컬럼 0건. 14개 division (40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 같음.

### 3-1. Plan Control (spdMain, 22컬럼)

| 번호 | 컬럼 | 라벨 원문 | 출처 | 표시 |
|---:|---|---|---|---|
| 1 | ACTION_NAME | ACTION_NAME | META | 기본 |
| 2 | CONFIRM | Action | META | 기본 |
| 3 | CONFIRM_YN | CONFIRM_YN | META | 기본 |
| 4 | DETAIL | Detail | META | 기본 |
| 5 | DIVISION_ID | Div. | META | 기본 |
| 6 | LAST_UPDATE_DATE | Update Time | META | 기본 |
| 7 | LAST_UPDATED_BY | Update User | META | 기본 |
| 8 | LINK | Link | META | 기본 |
| 9 | LINK_ADDRESS | LINK_ADDRESS | META | 기본 |
| 10 | OPMZ_ACTV_CD | Activity Code | META | 기본 |
| 11 | OPMZ_ACTV_NAME | Activity Name | META | 기본 |
| 12 | OPMZ_ACTV_RUN_STAT_CD | OPMZ_ACTV_RUN_STAT_CD | META | 기본 |
| 13 | OPMZ_ACTV_RUN_STAT_NAME | OPMZ_ACTV_RUN_STAT_NAME | META | 기본 |
| 14 | OPMZ_ACTV_SEQ | Seq. | META | 기본 |
| 15 | OPMZ_PLAN_GR_ID | Plan Group ID | META | 기본 |
| 16 | OPMZ_PLAN_GR_NAME | Plan Gr. | META | 기본 |
| 17 | OPMZ_PLAN_ID | Plan ID | META | 기본 |
| 18 | OPMZ_PLAN_ID_INDP_YN | OPMZ_PLAN_ID_INDP_YN | META | 기본 |
| 19 | OPMZ_PRS_CD | Process CD | META | 기본 |
| 20 | OPMZ_TGT_DIVS_CD | Type | META | 기본 |
| 21 | OPTION_YN | OPTION_YN | META | 기본 |
| 22 | PLAN_START_YYYYMMDD | Plan Date | META | 기본 |

- 컬럼 순서는 grid_effective.csv 컬럼명 정렬 기준임. 메타 표시 순서 확인 필요
- 라벨이 컬럼명과 같은 7건 숨김 여부 미확인
- SetSheetHeaderColumnSCP 사용 (헤더 1행, 전체 체크 false)

### 3-2. Status (spdSub, 7컬럼)

| 번호 | 컬럼 | 라벨 원문 | 출처 | 표시 |
|---:|---|---|---|---|
| 1 | DETAILS | Details | META | 기본 |
| 2 | END_DATE | End Date | META | 기본 |
| 3 | PLAN_ID | Plan ID | META | 기본 |
| 4 | PROGRESS_CODE | Step | META | 기본 |
| 5 | PROGRESS_TEXT | Progress | META | 기본 |
| 6 | START_DATE | Start Date | META | 기본 |
| 7 | STATUS | Status | META | 기본 |

- SetSheetHeaderColumn 사용 (헤더 1행)

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 데이터 SP | 갱신 시점 |
|---|---|---|---|
| Plan Control | META+코드연결 | SCP0123_GET_PLAN_CONTROL | 조회, spdMain CellClick, ComboSelChange, FindData_Sub 안 재조회 |
| Status | META+코드연결 | SCP0123_GET_PLAN_ENGINE_RUN | spdMain CellClick, CellDoubleClick, timerStatus Tick |

- Plan Control 행 선택값이 Status 조회 인자로 넘어가는지, 넘기는 컬럼 미추출. 확인 필요
- SP 결과 컬럼과 메타 시트 매칭 결과 없음 (grid 단계 미실행)

=== FILE: oracle_migration.md ===
# SCP0123 Oracle 전환 분석

## 1. 호출 SP 인벤토리

| SP | 호출 엔드포인트 | 호출 위치 | 참조 테이블 | EXEC 체인 |
|---|---|---|---|---|
| UP_FX_GetCommonDataList | biz:CommonData.CommonDataList (code=LookupCommon) | PlanControl.cs:59, PlanIDCreatePopup.cs:44, 45, 116 | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 |
| SCP0121_GET_SEARCH_INFO | SCP.SCP0121_GET_SEARCH_INFO | PlanControl.cs:338 | SELECT SCM_MST_DIVISION, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_LINE_OSP, SCM_MST_SITE, SCM_MST_VENDOR, SCP_MST_CAPA_LINE, SCP_OPMZ_PLAN_GR_M, SCM_ADM_LOOKUP_MASTER, SCM_OPERATION_M_SN. 임시 #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO (INSERT, SELECT) | 없음 |
| SCP0123_GET_PLAN_CONTROL | SCP.SCP0123_GET_PLAN_CONTROL | PlanControl.cs:488 | SELECT SCP_OPMZ_PLAN_CTRL_ACTV_M, SCP_OPMZ_PLAN_GR_M, OPMZ_PROCESS, OPMZ_ACTIVITY, SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M, OPMZ_ACTIVITY_RUN_STATUS, SCM_ADM_LOOKUP_MASTER_DETAIL. 임시 #TEMP_PLAN_CONTROL (INSERT, SELECT) | 없음 |
| SCP0123_GET_PLAN_ENGINE_RUN | SCP.SCP0123_GET_PLAN_ENGINE_RUN | PlanControl.cs:557 | SELECT SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M, SCP_OPMZ_PLAN_GR_M, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCP_OPT_ENG_ENGINE_RUN_STATUS_DETAIL_SN | 없음 |
| SCP0123_SAVE_PLAN_CTRL_ACTV_RUN | SCP.SCP0123_SAVE_PLAN_CTRL_ACTV_RUN | PlanControl.cs:733 | 1-1 참조 | PR_SCM_SYS_LOG_BATCH, PR_SCP_OPT_ENG_OUTPUT_TRANS_ANL, PR_SCP_OPT_ENG_OUTPUT_TRANS_ANL_SMALL, PR_SCP_OPT_ENG_OUTPUT_TRANS_ANL_EE, PR_SCP_OPT_ENG_OUTPUT_TRANS_ANL_ESS, PR_SCP_OPT_ENG_OUTPUT_TRANS_ANL_GM_A, PR_SCP_OPT_ENG_OUTPUT_TRANS_ANL_GM_EE, PR_SCP_OPT_ENG_OUTPUT_FP_PROD_TARGET, PR_SCP_OPT_ENG_INPUT_SHIPMENT_SNAPSHOT (9개) |
| UP_FX_GetGSCMAuthenticationMenuList | MenuContainer.UP_FX_GetGSCMAuthenticationMenuList | PlanControl.cs:816 | SELECT TB_FX_MENUITEMINFO, TB_FX_USER, TB_FX_USERGROUPINFO, TB_FX_GROUPMENUAUTH, SCM_ADM_LOOKUP_MASTER_DETAIL, TB_FX_USERGROUPAUTHEXTENTION, TB_FX_PROGRAMINFO, CTE MENUCTE1 | 없음 |
| SCP0123_GET_PLAN_ID_CREATE_INFO | SCP.SCP0123_GET_PLAN_ID_CREATE_INFO | PlanIDCreatePopup.cs:276 | SELECT SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_PLAN, DM_PLN_NET_DEMAND, SCM_MST_SITE, SCP_OPMZ_PLAN_GR_LINE_M, SCM_MST_DIVISION, SCM_DNM_FP_RELEASE_PROD_PLAN_C, SCP_PLAN_VERSION_V, SCP_OPMZ_PLAN_M, SCM_ADM_LOOKUP_MASTER. 임시 #DIVISION_INFO (INSERT, SELECT) | 없음 |
| SCP0123_SAVE_PLAN_ID_CREATE | SCP.SCP0123_SAVE_PLAN_ID_CREATE | PlanIDCreatePopup.cs:533 | SELECT, INSERT SCP_OPMZ_PLAN_M. 함수 FN_ZERO_LPAD. 이후 1-1 목록 전이 | PR_SCM_SYS_LOG_BATCH, SCP0123_SAVE_PLAN_CTRL_ACTV_RUN, 그 아래 PR_SCP_OPT_ENG_* 8개 |

### 1-1. SCP0123_SAVE_PLAN_CTRL_ACTV_RUN 쓰기, 읽기 대상

| 구분 | 대상 |
|---|---|
| INSERT | SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M, SCM_SYS_LOG_BATCH, SCP_ANL_PRODUCTION_PLAN_H, SCP_ANL_PRODUCTION_PLAN_FIX_H, SCP_ANL_SHIPMENT_PLAN_SEMI_H, SCP_ANL_SHIPMENT_PLAN_FG_H, SCP_ANL_SHIPMENT_PLAN_FIX_H |
| UPDATE | SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M, SCP_OPMZ_PLAN_CTRL_ACTV_M, SCP_OPT_ENG_OUT_ORDER_PRODUCTION_SN, SCP_OPT_ENG_OUT_ORDER_PRODUCTION_INT_SN, SCP_OPT_ENG_OUT_ORDER_SHIPPING_INT_SN, SCP_OPT_ENG_OUT_ORDER_SHIPPING_SN, SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX, SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_ANL_SHIPMENT_PLAN_FIX, SCP_ANL_SHIPMENT_PLAN_FG, SCP_XLS_PSI_GLOBAL, SCP_OPT_ENG_PLAN_MASTER_SN, SCP_OPT_ENG_OUT_ORDER_DEMAND_DELIVERY_SN, SCP_OPT_ENG_OUT_ORDER_DEMAND_DELIVERY_INT_SN |
| MERGE | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_ANL_SHIPMENT_PLAN_FG |
| SELECT | SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M, SCM_SYS_CALENDAR_M, SCP_OPMZ_PLAN_M, SCP_OPT_ENG_SCP_PLAN_ID_M_SN, SCP_PLAN_VERSION_V, SCP_OPT_ENG_PHASES_SN, SCP_OPT_ENG_OUT_ORDER_PRODUCTION_SN, SCP_OPT_ENG_OUT_DEMAND_ASSIGN_PEGGING_SN, SCP_OPT_ENG_RESOURCE_SN, SCP_MST_FINAL_ITEM, SCP_OPT_ENG_OUT_ORDER_PRODUCTION_INT_SN, SCP_OPT_ENG_OUT_DEMAND_ASSIGN_PEGGING_INT_SN, SCP_ANL_PRODUCTION_PLAN, SCP_OPT_ENG_MODEL_LIST_N_SN, SCP_ANL_PRODUCTION_PLAN_FIX, SCP_OPT_ENG_OUT_ORDER_SHIPPING_SN, SCP_OPT_ENG_BOD_SN, SCP_OPT_ENG_SCHEDULED_MOVE_SN, SCP_OPT_ENG_OUT_ORDER_SHIPPING_INT_SN, SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_ANL_SHIPMENT_PLAN_FIX, SCP_ANL_SHIPMENT_PLAN_FG, SCP_MST_CELL_PROD_ASSY_MAP, SCP_XLS_PSI_GLOBAL, SCP_OPT_ENG_OUT_ORDER_DEMAND_DELIVERY_SN |

- SCP0123_SAVE_PLAN_ID_CREATE 전이 목록에는 DEMAND_DELIVERY 관련 3건 (UPDATE 2, SELECT 1) 없음. 같은 하위 SP 를 부르므로 추출 깊이 차이 확인 필요

## 2. 공통코드 분기

| 호출 | code | 처리 SP | 참조 테이블 | 대상 필드 |
|---|---|---|---|---|
| biz:CommonData.CommonDataList | LookupCommon | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | dtDivision_GM (메인 59), dtSysProdCd (팝업 44), dtSysShipCd (팝업 45), InitControls (팝업 116) |

- 경로: Data.Common[case Type.LookupCommon] → Data.CallBizCommonData
- LOOKUP 마스터 코드 값 4건 미추출. 확인 필요
- 팝업 InitControls:144, 145 에서 drRow1["CODE"], drRow1["NAME"] 읽음

## 3. FoxQuery 미등록, 직접 호출 SP

| 구분 | 건수 | 내용 |
|---|---:|---|
| FoxQuery MATCH | 7 | SCP0121_GET_SEARCH_INFO, SCP0123_GET_PLAN_CONTROL, SCP0123_GET_PLAN_ENGINE_RUN, SCP0123_SAVE_PLAN_CTRL_ACTV_RUN, UP_FX_GetGSCMAuthenticationMenuList, SCP0123_GET_PLAN_ID_CREATE_INFO, SCP0123_SAVE_PLAN_ID_CREATE |
| biz 경유 | 1 | UP_FX_GetCommonDataList (BIZ_MATCH) |
| FoxQuery 미등록 | 0 | 없음 |
| 직접 SQL | 0 | 없음 |
| 주석 처리된 호출 | 0 | 없음 |

## 4. Oracle 전환 확인 포인트

| 번호 | 대상 SP | 확인 포인트 | 근거 |
|---:|---|---|---|
| 1 | SCP0121_GET_SEARCH_INFO, SCP0123_GET_PLAN_CONTROL, SCP0123_GET_PLAN_ID_CREATE_INFO | 임시 테이블 4종 (#DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO, #TEMP_PLAN_CONTROL) 전환 방식 결정 필요 (GTT 또는 WITH) | INSERT, SELECT 대상 |
| 2 | UP_FX_GetGSCMAuthenticationMenuList | CTE MENUCTE1 재귀 여부 확인 필요. 재귀면 Oracle 재귀 WITH 컬럼 목록 필요 | SELECT:MENUCTE1 |
| 3 | SCP0123_SAVE_PLAN_CTRL_ACTV_RUN | MERGE 3건 Oracle MERGE 문법 대조 필요 | MERGE 대상 3개 |
| 4 | SCP0123_SAVE_PLAN_CTRL_ACTV_RUN | 하위 PR_SCP_OPT_ENG_* 8개 전환 상태 확인 필요. 엔진 결과 이관 SP 로 쓰기 대상 테이블 20개 이상 | EXEC 체인 |
| 5 | SCP0123_SAVE_PLAN_ID_CREATE | SCP0123_SAVE_PLAN_CTRL_ACTV_RUN 을 내부 EXEC 함. 트랜잭션 경계, 오류 시 롤백 범위 확인 필요 | EXEC:SCP0123_SAVE_PLAN_CTRL_ACTV_RUN |
| 6 | SCP0123_SAVE_PLAN_ID_CREATE | FN_ZERO_LPAD Oracle 함수 존재 여부 확인 필요 (LPAD 대체 가능) | REF:FN_ZERO_LPAD |
| 7 | 저장 SP 2종 | PR_SCM_SYS_LOG_BATCH 로 SCM_SYS_LOG_BATCH INSERT 함. 로그 기록 방식 유지 필요 | EXEC:PR_SCM_SYS_LOG_BATCH |
| 8 | SCP0123_GET_PLAN_CONTROL | 접두어 없는 OPMZ_PROCESS, OPMZ_ACTIVITY, OPMZ_ACTIVITY_RUN_STATUS 소유 스키마 확인 필요 | SELECT 대상 |
| 9 | SCP0123_GET_PLAN_ENGINE_RUN | SCP_OPMZ_LOOKUP_MASTER_DETAIL 사용 (다른 SP 는 SCM_ADM_LOOKUP_MASTER_DETAIL). 테이블 존재 확인 필요 | SELECT 대상 |
| 10 | 다수 SP | _SN 접미 객체 (SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCM_OPERATION_M_SN, SCP_OPT_ENG_*_SN) 시노님, DB 링크 여부 확인 필요 | 객체명 |
| 11 | SCP0123_GET_PLAN_ID_CREATE_INFO, 저장 SP | 뷰 SCP_PLAN_VERSION_V 전환 상태 확인 필요 | SELECT 대상 |
| 12 | SCP0123_GET_PLAN_ENGINE_RUN, SCP0123_GET_PLAN_CONTROL | timerStatus Tick 마다 두 SP 를 연달아 호출함. Interval 확인 뒤 조회 부하 측정 필요 | flow.csv timerStatus.Tick |

### 4-1. 난이도 (Fact Pack 수치 기준)

| SP | 하위 EXEC | 쓰기 대상 | MERGE | 임시 테이블 | 구분 |
|---|---:|---:|---:|---:|---|
| SCP0123_SAVE_PLAN_CTRL_ACTV_RUN | 9 | 22 | 3 | 0 | 상 |
| SCP0123_SAVE_PLAN_ID_CREATE | 10 (하위 SAVE SP 포함) | 1 + 하위 전이 | 하위 3 | 0 | 상 |
| SCP0121_GET_SEARCH_INFO | 0 | 0 | 0 | 3 | 중 |
| SCP0123_GET_PLAN_ID_CREATE_INFO | 0 | 0 | 0 | 1 | 중 |
| SCP0123_GET_PLAN_CONTROL | 0 | 0 | 0 | 1 | 중 |
| UP_FX_GetGSCMAuthenticationMenuList | 0 | 0 | 0 | 0 (CTE 1) | 중 |
| SCP0123_GET_PLAN_ENGINE_RUN | 0 | 0 | 0 | 0 | 하 |
| UP_FX_GetCommonDataList | 0 | 0 | 0 | 0 | 하 |

- 쓰기 대상 수는 INSERT, UPDATE, MERGE 대상 테이블 중복 제거 건수임

=== FILE: tobe_design.md ===
# SCP0123 TO-BE 설계 입력

## 1. 조회조건

| 순서 | 라벨 원문 | AS-IS 컨트롤 | 유형 | 기본값 | 변경 이벤트 | 비고 |
|---:|---|---|---|---|---|---|
| 1 | Division | cboDivision | UsrCombo | 확인 필요 | cboDivision_SelectedIndexChanged | 목록 원천 dtDivision_GM (LookupCommon) 확인 필요 |
| 2 | Plan Group | cboPlanGroup | UsrComboBox | 확인 필요 | CboPlanGroup_SelectedIndexChanged | RefreshPlanGroupByDivision:211. 사용자 그룹 기준 목록 후보 GetPlanGroupByUserID (NowGroupID, SCP0121_GET_SEARCH_INFO) 호출 여부 확인 필요 |
| 3 | Plan Date | cboPlanDate | UsrCombo | 확인 필요 | CboPlanDate_SelectedIndexChanged | RefreshPlanDate:220 |
| 4 | Plan Date | dpPlanDate_Days | UsrDatePicker | 오늘 날짜 (RefreshPlanDate:230) | DpPlanDate_Days_ValueChanged | cboPlanDate 와 표시 전환 조건 확인 필요 |

- 조회 인자는 FindData_Main:379, 380, 393 의 GetCheckedListValue(CODE) 값임. 인자 이름, 순서 확인 필요
- 순서는 Designer 위치값 미추출로 확인 필요

## 2. 액션별 호출 API 후보

### 2-1. 메인 폼

| 액션 | AS-IS 경로 | API 후보 (SP) | 비고 |
|---|---|---|---|
| 조회 | FindButton → FindData_Main → GetDataSet_Main | SCP0123_GET_PLAN_CONTROL | Plan Control 시트 |
| Grid 셀 클릭 | SpdMain_CellClick → GetDataSet_Main | SCP0123_GET_PLAN_CONTROL | 분기 조건 확인 필요 |
| Grid 셀 클릭 | SpdMain_CellClick → FindData_Sub | SCP0123_GET_PLAN_ENGINE_RUN | Status 시트 |
| Grid 셀 클릭 | SpdMain_CellClick → SaveData | SCP0123_SAVE_PLAN_CTRL_ACTV_RUN | SaveData 호출 4곳 (1054, 1095, 1143, 1180줄) |
| Grid 셀 클릭 | SpdMain_CellClick → GoPage | UP_FX_GetGSCMAuthenticationMenuList | 메뉴 권한 확인 뒤 화면 이동. 대상 화면 값 원천 확인 필요 |
| Grid 더블클릭 | SpdMain_CellDoubleClick → FindData_Sub | SCP0123_GET_PLAN_ENGINE_RUN, SCP0123_GET_PLAN_CONTROL | |
| Grid 콤보 변경 | SpdMain_ComboSelChange → GetDataSet_Main | SCP0123_GET_PLAN_CONTROL | 콤보 컬럼 확인 필요 |
| Grid 키 입력 | SpdMain_KeyPress | 없음 | 처리 내용 확인 필요 |
| 상태 주기 조회 | timerStatus.Tick → CheckEngineStatus → FindData_Sub | SCP0123_GET_PLAN_ENGINE_RUN, SCP0123_GET_PLAN_CONTROL | Interval 확인 필요 |
| 조회조건 변경 | cboDivision, cboPlanGroup, cboPlanDate, dpPlanDate_Days 변경 | 없음 | 하위 콤보 재구성 (RefreshPlanGroupByDivision, RefreshPlanDate, RefreshPlanID) |

- CellClick 분기 컬럼 후보: CONFIRM (라벨 Action), DETAIL (라벨 Detail), LINK (라벨 Link), LINK_ADDRESS. 컬럼명 기준 후보이며 분기 원문 확인 필요

### 2-2. 팝업 SCP0123_PlanIDCreatePopup

| 액션 | AS-IS 경로 | API 후보 (SP) | 비고 |
|---|---|---|---|
| 팝업 열기 | Form_Load → InitControls | UP_FX_GetCommonDataList (LookupCommon) | 콤보 목록 |
| 팝업 열기 | Form_Load → InitControls → GetInitInfo | SCP0123_GET_PLAN_ID_CREATE_INFO | 결과 Set_PlanID_Info 로 화면 채움 |
| Create Plan | BtnCreatePlan_Click → SaveData | SCP0123_SAVE_PLAN_ID_CREATE | SCP_OPMZ_PLAN_M INSERT, 내부 SCP0123_SAVE_PLAN_CTRL_ACTV_RUN 실행 |
| Close | BtnClose_Click | 없음 | |
| 생산 기준 변경 | CboProdCd_SelectedIndexChanged | 없음 | 처리 내용 확인 필요 |
| 선적 기준 변경 | CboShipCd_SelectedIndexChanged | 없음 | 처리 내용 확인 필요 |
| No Frozen 체크 | ChkProdNoFrozen_CheckedChanged, ChkCellNoFrozen_CheckedChanged, ChkShipNoFrozen_CheckedChanged | 없음 | 종료일 입력 활성 변경 여부 확인 필요 |

SCP0123_GET_PLAN_ID_CREATE_INFO 결과 컬럼 (Set_PlanID_Info 206~233줄):

| 컬럼 | 줄 | 화면 대상 |
|---|---:|---|
| PROD_REF_SYS_DIVS_CD | 206 | 확인 필요 |
| PROD_REF_SYS_PLAN_ID | 207 | 확인 필요 |
| PMDU_PROD_FRZ_END_YYYYMMDD | 208 | 확인 필요 |
| CELL_PROD_FRZ_END_YYYYMMDD | 209 | 확인 필요 |
| SHIP_REF_SYS_DIVS_CD | 211 | 확인 필요 |
| SHIP_REF_SYS_PLAN_ID | 212 | 확인 필요 |
| SHIP_FRZ_END_YYYYMMDD | 213 | 확인 필요 |
| OPMZ_PRAM_TP_CD | 215 | 확인 필요 |
| OPMZ_PLAN_DESC | 216 | 확인 필요 |
| PLAN_END_YYYYMMDD | 219 | 확인 필요 |
| PROD_NO_FROZEN_YN | 223 | 확인 필요 |
| CELL_NO_FROZEN_YN | 228 | 확인 필요 |
| SHIP_NO_FROZEN_YN | 233 | 확인 필요 |

## 3. Division 별 Grid 변형

| 시트 | 컬럼 수 | division 차이 |
|---|---:|---|
| Plan Control | 22 | 14개 division 같음 |
| Status | 7 | 14개 division 같음 |

- 분기 코드 0건. 메타 1벌로 구성함

## 4. 권한 (C/R/U/D)

| 항목 | 사실 |
|---|---|
| TB_FX_GroupMenuAuth | SCP0123 행 3건. C/R/U/D 값 미추출, 확인 필요 |
| TB_FX_MenuItemInfo | 1건 |
| TB_FX_ProgramInfo | 1건 |
| TB_FX_SearchCondition | 6건. 조회조건 저장 항목 확인 필요 |
| 화면 이동 권한 | GoPage:816 이 UP_FX_GetGSCMAuthenticationMenuList 로 사용자 메뉴 권한 조회함 |
| 사용자 그룹 | GetPlanGroupByUserID:327 이 FoxUserInfoContext.Current.NowGroupID 읽음 |
| 저장 버튼 권한 | 저장 경로 2개 (Grid 셀 클릭 SaveData, 팝업 Create Plan). 버튼 권한 체크 코드 미추출, 확인 필요 |

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | SpdMain_CellClick 분기 조건과 4개 API 대응 |
| 2 | 팝업을 여는 메인 폼 지점 |
| 3 | timerStatus Interval, 시작, 중지 조건 |
| 4 | Plan Date 조건 2개 (cboPlanDate, dpPlanDate_Days) 표시 전환 조건 |
| 5 | GetPlanGroupByUserID (SCP0121_GET_SEARCH_INFO) 호출 여부 |
| 6 | LookupCommon 마스터 코드 4건 값 |
| 7 | SaveData 호출 5곳의 PersonalSettingPopup.SaveData 해석 여부 (이름 충돌) |
| 8 | 팝업 라벨 미추출 컨트롤 13개 (props.csv 707줄 이후) |
| 9 | Plan Control 라벨=컬럼명 7건 숨김 여부 |
| 10 | 팝업 Form_Load 배선 2곳 (.ctor:70, 86) 생성자 구분 |
| 11 | TB_FX_GroupMenuAuth 3건 권한 값 |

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

=== FILE: business_analysis.md ===
# SCP0123 업무분석서

## 1. 업무 목적, 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0123 |
| 메인 폼 | SCP0123_PlanControl (폼 Text "SCP0123_PlanControl") |
| 팝업 폼 | SCP0123_PlanIDCreatePopup |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0123_PlanControl\SCP0123_PlanControl.csproj (.sln 미등록, current 로 취급함) |
| 업무 목적 | Plan Group 별 Activity 진행 목록 조회, Activity 실행 저장, 엔진 실행 상태 조회, Plan ID 생성. SP 이름과 Grid 컬럼에서 읽은 내용임. 업무 정의 원문은 미확인 |
| 범위 | 엔드포인트 8종 (FoxQuery 7종, biz 1종), SP 7종, 이벤트 핸들러 17종, Grid 시트 2개 (Plan Control, Status) |
| 주석 처리된 호출 | 0건 |

## 2. 사용자 시나리오

| 번호 | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| S1 | Division, Plan Group, Plan Date 를 고르고 조회 버튼 클릭 | FindButton → FindData_Main → GetDataSet_Main(488줄) → `SCP.SCP0123_GET_PLAN_CONTROL` → SP SCP0123_GET_PLAN_CONTROL | Plan Control 시트(spdMain)에 Activity 목록 표시함 |
| S2 | Plan Control 행 셀 클릭 | SpdMain_CellClick → FindData_Sub(557줄) → `SCP.SCP0123_GET_PLAN_ENGINE_RUN` → SP SCP0123_GET_PLAN_ENGINE_RUN | Status 시트(spdSub)에 엔진 진행 상태 표시함. 분기 컬럼은 확인 필요 |
| S3 | Plan Control 행 셀 클릭 (실행 대상 컬럼, 확인 필요) | SpdMain_CellClick → SaveData(733줄) → `SCP.SCP0123_SAVE_PLAN_CTRL_ACTV_RUN` → SP SCP0123_SAVE_PLAN_CTRL_ACTV_RUN | SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M 행 INSERT 또는 UPDATE, 하위 SP 9개 실행함 |
| S4 | Plan Control 행 셀 클릭 (이동 대상 컬럼, 확인 필요) | SpdMain_CellClick → GoPage(816줄) → `MenuContainer.UP_FX_GetGSCMAuthenticationMenuList` → SP UP_FX_GetGSCMAuthenticationMenuList | 사용자 메뉴 권한 조회 뒤 화면 이동함. 이동 대상 값 원천 확인 필요 |
| S5 | Plan Control 행 더블클릭 | SpdMain_CellDoubleClick → FindData_Sub → `SCP.SCP0123_GET_PLAN_ENGINE_RUN`, 이어서 GetDataSet_Main → `SCP.SCP0123_GET_PLAN_CONTROL` | Status, Plan Control 시트 재조회함 |
| S6 | Plan Control Grid 콤보 값 변경 | SpdMain_ComboSelChange → GetDataSet_Main → `SCP.SCP0123_GET_PLAN_CONTROL` | Plan Control 시트 재조회함. 콤보 컬럼 확인 필요 |
| S7 | 화면을 띄워 둔 상태 | timerStatus.Tick → CheckEngineStatus → FindData_Sub → `SCP.SCP0123_GET_PLAN_ENGINE_RUN`, GetDataSet_Main → `SCP.SCP0123_GET_PLAN_CONTROL` | 주기 재조회함. Interval, Start/Stop 시점 확인 필요 |
| S8 | Plan ID 생성 팝업 열기 (여는 지점 확인 필요) | Form_Load → InitControls(116줄) → `biz:CommonData.CommonDataList` (LookupCommon), GetInitInfo(276줄) → `SCP.SCP0123_GET_PLAN_ID_CREATE_INFO` → SP SCP0123_GET_PLAN_ID_CREATE_INFO | 콤보 목록 채움, Set_PlanID_Info(206~233줄)로 기준 계획, Frozen 종료일, 파라미터, 설명 값 채움 |
| S9 | 팝업 Create Plan 클릭 | BtnCreatePlan_Click → SaveData(533줄) → `SCP.SCP0123_SAVE_PLAN_ID_CREATE` → SP SCP0123_SAVE_PLAN_ID_CREATE | SCP_OPMZ_PLAN_M INSERT, SP 안에서 SCP0123_SAVE_PLAN_CTRL_ACTV_RUN EXEC 함 |
| S10 | 팝업 Close 클릭 | BtnClose_Click | 엔드포인트 없음. 처리 본문 미추출 |

## 3. 업무 흐름도

```
[메인 SCP0123_PlanControl]
1. Form_Load (.ctor:134)
   → InitControls: 콤보 이벤트 배선(203~206줄), RefreshPlanDate 230줄 dpPlanDate_Days = 오늘 날짜
2. 조회조건 선택 (cboDivision → cboPlanGroup → cboPlanDate / dpPlanDate_Days)
   → RefreshPlanGroupByDivision:211, RefreshPlanDate:220, RefreshPlanID:245, 246, 259 (핸들러 연결 확인 필요)
3. 조회 (FindButton)
   → FindData_Main (379, 380, 393줄 GetCheckedListValue CODE) → GetDataSet_Main → SCP.SCP0123_GET_PLAN_CONTROL
   → spdMain (Plan Control) 표시
4. Plan Control 셀 클릭 / 더블클릭 / 콤보 변경
   → FindData_Sub → SCP.SCP0123_GET_PLAN_ENGINE_RUN → spdSub (Status) 표시
   → FindData_Sub 안 GetDataSet_Main → SCP.SCP0123_GET_PLAN_CONTROL 재조회
   → SaveData → SCP.SCP0123_SAVE_PLAN_CTRL_ACTV_RUN
   → GoPage → MenuContainer.UP_FX_GetGSCMAuthenticationMenuList → 화면 이동
5. timerStatus.Tick → CheckEngineStatus → 4번 FindData_Sub 경로 반복

[팝업 SCP0123_PlanIDCreatePopup]
1. Form_Load (.ctor:70, .ctor:86)
   → InitControls → biz:CommonData.CommonDataList (LookupCommon)
   → GetInitInfo → SCP.SCP0123_GET_PLAN_ID_CREATE_INFO → Set_PlanID_Info
2. 기준 코드, No Frozen 변경
   → CboProdCd_SelectedIndexChanged, CboShipCd_SelectedIndexChanged
   → ChkProdNoFrozen_CheckedChanged, ChkCellNoFrozen_CheckedChanged, ChkShipNoFrozen_CheckedChanged
3. Create Plan → BtnCreatePlan_Click → SaveData → SCP.SCP0123_SAVE_PLAN_ID_CREATE
4. Close → BtnClose_Click

[진입점 미연결]
- GetPlanGroupByUserID(338줄) → SCP.SCP0121_GET_SEARCH_INFO
- 필드 초기화 dtDivision_GM(메인 59줄), dtSysProdCd(팝업 44줄), dtSysShipCd(팝업 45줄) → biz:CommonData.CommonDataList
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 |
|---:|---|---|
| R1 | dpPlanDate_Days 초기값 = DateTime.Now.ToShortDateString() | RefreshPlanDate:230 |
| R2 | 조회 인자는 콤보 선택값의 CODE 값임 (CString.GetCheckedListValue). 인자 이름, 순서 확인 필요 | FindData_Main:379, 380, 393 |
| R3 | 하위 콤보 값도 CODE 기준으로 재구성함 | RefreshPlanGroupByDivision:211, RefreshPlanDate:220, RefreshPlanID:245, 246, 259 |
| R4 | 엔진 상태 조회 1회에 SCP0123_GET_PLAN_ENGINE_RUN 과 SCP0123_GET_PLAN_CONTROL 2개 SP 호출함 | flow.csv FindData_Sub > GetDataSet_Main |
| R5 | Plan Control 시트는 SetSheetHeaderColumnSCP(spreadInfo, 1, false, "") 로 헤더 1행, 전체 체크 없음 | InitSpread:302, 305 (SheetName == "Plan Control") |
| R6 | Status 시트는 SetSheetHeaderColumn(spreadInfo, 1) 로 헤더 1행 | InitSpread:311, 313 (SheetName == "Status") |
| R7 | 시트 생성 인자 AddSheet(…, 1, 1, 30) | CreateSpread:282, 286 |
| R8 | 팝업 초기값은 SCP0123_GET_PLAN_ID_CREATE_INFO 결과 첫 행(Rows[0])의 13개 컬럼으로 채움: PROD_REF_SYS_DIVS_CD, PROD_REF_SYS_PLAN_ID, PMDU_PROD_FRZ_END_YYYYMMDD, CELL_PROD_FRZ_END_YYYYMMDD, SHIP_REF_SYS_DIVS_CD, SHIP_REF_SYS_PLAN_ID, SHIP_FRZ_END_YYYYMMDD, OPMZ_PRAM_TP_CD, OPMZ_PLAN_DESC, PLAN_END_YYYYMMDD, PROD_NO_FROZEN_YN, CELL_NO_FROZEN_YN, SHIP_NO_FROZEN_YN | Set_PlanID_Info:206~233 |
| R9 | 팝업 LookupCommon 목록은 CODE, NAME 컬럼으로 콤보에 넣음 | InitControls:144, 145 |
| R10 | Plan ID 생성은 SCP_OPMZ_PLAN_M 조회 뒤 INSERT 함. 번호 생성에 FN_ZERO_LPAD 참조함. 채번 규칙 원문 확인 필요 | SCP0123_SAVE_PLAN_ID_CREATE 참조 객체 |
| R11 | Plan ID 생성 SP 가 SCP0123_SAVE_PLAN_CTRL_ACTV_RUN 을 EXEC 함 | SCP0123_SAVE_PLAN_ID_CREATE 참조 객체 |
| R12 | Activity 실행 저장 SP 가 PR_SCM_SYS_LOG_BATCH 로 SCM_SYS_LOG_BATCH 에 로그 INSERT 함 | SCP0123_SAVE_PLAN_CTRL_ACTV_RUN 참조 객체 |
| R13 | 날짜 컬럼 형식은 YYYYMMDD 문자열임 (PLAN_START_YYYYMMDD, PLAN_END_YYYYMMDD, *_FRZ_END_YYYYMMDD). 버킷 규칙은 SCM_SYS_CALENDAR_M 조회만 확인됨, 계산식 확인 필요 | grid_effective.csv, meta_reads.csv, 참조 객체 |
| R14 | 필수값 검증, SP 분기 조건, 메시지 문구는 Fact Pack 에 없음. 확인 필요 | Fact Pack 7장 0건 |

## 5. 데이터 흐름

| 엔드포인트 | SP | 읽기 | 쓰기 | 화면 액션 |
|---|---|---|---|---|
| `biz:CommonData.CommonDataList` | UP_FX_GetCommonDataList (code=LookupCommon) | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | 팝업 Form_Load → InitControls:116, 필드 초기화 dtDivision_GM:59, dtSysProdCd:44, dtSysShipCd:45 |
| `SCP.SCP0121_GET_SEARCH_INFO` | SCP0121_GET_SEARCH_INFO | SCM_MST_DIVISION, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_LINE_OSP, SCM_MST_SITE, SCM_MST_VENDOR, SCP_MST_CAPA_LINE, SCP_OPMZ_PLAN_GR_M, SCM_ADM_LOOKUP_MASTER, SCM_OPERATION_M_SN | 임시 #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO | GetPlanGroupByUserID:338 (진입점 미연결) |
| `SCP.SCP0123_GET_PLAN_CONTROL` | SCP0123_GET_PLAN_CONTROL | SCP_OPMZ_PLAN_CTRL_ACTV_M, SCP_OPMZ_PLAN_GR_M, OPMZ_PROCESS, OPMZ_ACTIVITY, SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M, OPMZ_ACTIVITY_RUN_STATUS, SCM_ADM_LOOKUP_MASTER_DETAIL | 임시 #TEMP_PLAN_CONTROL | 조회, SpdMain_CellClick, SpdMain_CellDoubleClick, SpdMain_ComboSelChange, CheckEngineStatus |
| `SCP.SCP0123_GET_PLAN_ENGINE_RUN` | SCP0123_GET_PLAN_ENGINE_RUN | SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M, SCP_OPMZ_PLAN_GR_M, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCP_OPT_ENG_ENGINE_RUN_STATUS_DETAIL_SN | 없음 | SpdMain_CellClick, SpdMain_CellDoubleClick, CheckEngineStatus |
| `SCP.SCP0123_SAVE_PLAN_CTRL_ACTV_RUN` | SCP0123_SAVE_PLAN_CTRL_ACTV_RUN (하위 EXEC PR_SCM_SYS_LOG_BATCH, PR_SCP_OPT_ENG_OUTPUT_TRANS_ANL, PR_SCP_OPT_ENG_OUTPUT_TRANS_ANL_SMALL, PR_SCP_OPT_ENG_OUTPUT_TRANS_ANL_EE, PR_SCP_OPT_ENG_OUTPUT_TRANS_ANL_ESS, PR_SCP_OPT_ENG_OUTPUT_TRANS_ANL_GM_A, PR_SCP_OPT_ENG_OUTPUT_TRANS_ANL_GM_EE, PR_SCP_OPT_ENG_OUTPUT_FP_PROD_TARGET, PR_SCP_OPT_ENG_INPUT_SHIPMENT_SNAPSHOT) | SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M, SCM_SYS_CALENDAR_M, SCP_OPMZ_PLAN_M, SCP_OPT_ENG_SCP_PLAN_ID_M_SN, SCP_PLAN_VERSION_V, SCP_OPT_ENG_PHASES_SN, SCP_OPT_ENG_OUT_ORDER_PRODUCTION_SN, SCP_OPT_ENG_OUT_ORDER_PRODUCTION_INT_SN, SCP_OPT_ENG_OUT_DEMAND_ASSIGN_PEGGING_SN, SCP_OPT_ENG_OUT_DEMAND_ASSIGN_PEGGING_INT_SN, SCP_OPT_ENG_RESOURCE_SN, SCP_MST_FINAL_ITEM, SCP_OPT_ENG_MODEL_LIST_N_SN, SCP_OPT_ENG_OUT_ORDER_SHIPPING_SN, SCP_OPT_ENG_OUT_ORDER_SHIPPING_INT_SN, SCP_OPT_ENG_BOD_SN, SCP_OPT_ENG_SCHEDULED_MOVE_SN, SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX, SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_ANL_SHIPMENT_PLAN_FIX, SCP_ANL_SHIPMENT_PLAN_FG, SCP_MST_CELL_PROD_ASSY_MAP, SCP_XLS_PSI_GLOBAL, SCP_OPT_ENG_OUT_ORDER_DEMAND_DELIVERY_SN | INSERT/UPDATE SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M, UPDATE SCP_OPMZ_PLAN_CTRL_ACTV_M, INSERT SCM_SYS_LOG_BATCH, UPDATE SCP_OPT_ENG_OUT_ORDER_PRODUCTION_SN, SCP_OPT_ENG_OUT_ORDER_PRODUCTION_INT_SN, SCP_OPT_ENG_OUT_ORDER_SHIPPING_SN, SCP_OPT_ENG_OUT_ORDER_SHIPPING_INT_SN, UPDATE/MERGE SCP_ANL_PRODUCTION_PLAN, INSERT SCP_ANL_PRODUCTION_PLAN_H, UPDATE SCP_ANL_PRODUCTION_PLAN_FIX, INSERT SCP_ANL_PRODUCTION_PLAN_FIX_H, UPDATE/MERGE SCP_ANL_SHIPMENT_PLAN_SEMI, INSERT SCP_ANL_SHIPMENT_PLAN_SEMI_H, UPDATE SCP_ANL_SHIPMENT_PLAN_FIX, INSERT SCP_ANL_SHIPMENT_PLAN_FIX_H, UPDATE/MERGE SCP_ANL_SHIPMENT_PLAN_FG, INSERT SCP_ANL_SHIPMENT_PLAN_FG_H, UPDATE SCP_XLS_PSI_GLOBAL, SCP_OPT_ENG_PLAN_MASTER_SN, SCP_OPT_ENG_OUT_ORDER_DEMAND_DELIVERY_SN, SCP_OPT_ENG_OUT_ORDER_DEMAND_DELIVERY_INT_SN (쓰기 테이블 21개) | SpdMain_CellClick → SaveData:733 |
| `MenuContainer.UP_FX_GetGSCMAuthenticationMenuList` | UP_FX_GetGSCMAuthenticationMenuList | TB_FX_MENUITEMINFO, TB_FX_USER, TB_FX_USERGROUPINFO, TB_FX_GROUPMENUAUTH, SCM_ADM_LOOKUP_MASTER_DETAIL, TB_FX_USERGROUPAUTHEXTENTION, TB_FX_PROGRAMINFO, CTE MENUCTE1 | 없음 | SpdMain_CellClick → GoPage:816 |
| `SCP.SCP0123_GET_PLAN_ID_CREATE_INFO` | SCP0123_GET_PLAN_ID_CREATE_INFO | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_PLAN, DM_PLN_NET_DEMAND, SCM_MST_SITE, SCP_OPMZ_PLAN_GR_LINE_M, SCM_MST_DIVISION, SCM_DNM_FP_RELEASE_PROD_PLAN_C, SCP_PLAN_VERSION_V, SCP_OPMZ_PLAN_M, SCM_ADM_LOOKUP_MASTER | 임시 #DIVISION_INFO | 팝업 Form_Load → InitControls → GetInitInfo:276 |
| `SCP.SCP0123_SAVE_PLAN_ID_CREATE` | SCP0123_SAVE_PLAN_ID_CREATE (FN_ZERO_LPAD 참조, SCP0123_SAVE_PLAN_CTRL_ACTV_RUN EXEC) | SCP_OPMZ_PLAN_M 와 SCP0123_SAVE_PLAN_CTRL_ACTV_RUN 읽기 목록. SCP_OPT_ENG_OUT_ORDER_DEMAND_DELIVERY_SN 읽기는 목록에 없음 | INSERT SCP_OPMZ_PLAN_M, 이하 SCP0123_SAVE_PLAN_CTRL_ACTV_RUN 쓰기 목록. SCP_OPT_ENG_OUT_ORDER_DEMAND_DELIVERY_SN, SCP_OPT_ENG_OUT_ORDER_DEMAND_DELIVERY_INT_SN UPDATE 는 목록에 없음 | 팝업 BtnCreatePlan_Click → SaveData:533 |

- 읽기, 쓰기 목록은 SP 내부 EXEC 전이를 포함함. 어느 하위 SP 가 어느 테이블을 쓰는지는 분리 안 됨
- SCP0123_SAVE_PLAN_ID_CREATE 전이 목록에 DEMAND_DELIVERY 3건(UPDATE 2건, SELECT 1건)이 빠진 원인은 전이 깊이 차이로 추정되나 미확인

## 6. division, 권한별 변형

| 항목 | 내용 |
|---|---|
| Grid 컬럼 | division 14개 (40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 에서 Plan Control 22컬럼, Status 7컬럼 같음 |
| 화면 코드 분기 | division 분기 코드 0건 |
| SP 내부 분기 | SCP0123_SAVE_PLAN_CTRL_ACTV_RUN 이 PR_SCP_OPT_ENG_OUTPUT_TRANS_ANL, _SMALL, _EE, _ESS, _GM_A, _GM_EE 6개 SP 를 EXEC 함. 어떤 조건으로 고르는지 확인 필요 |
| 사용자 그룹 | GetPlanGroupByUserID:327 이 FoxUserInfoContext.Current.NowGroupID 를 읽음. 호출 진입점 미연결 |
| 메뉴 권한 | TB_FX_GroupMenuAuth SCP0123 행 3건. C/R/U/D 값 미추출 |
| 화면 이동 권한 | GoPage:816 이 UP_FX_GetGSCMAuthenticationMenuList 로 사용자 메뉴 권한 조회함 |
| 저장 권한 | 저장 경로 2개 (SpdMain_CellClick SaveData, 팝업 BtnCreatePlan_Click). 권한 체크 코드 미추출 |

## 7. 외부 인터페이스

| 대상 | 내용 |
|---|---|
| 최적화 엔진 결과 테이블 | SCP_OPT_ENG_* 테이블 17개를 읽고 7개를 UPDATE 함 (SCP0123_SAVE_PLAN_CTRL_ACTV_RUN). 엔진 기동 방식은 미확인 |
| 엔진 상태 | SCP0123_GET_PLAN_ENGINE_RUN 이 SCP_OPT_ENG_ENGINE_RUN_STATUS_DETAIL_SN 을 읽음 |
| DM, FP 결과 | SCP0123_GET_PLAN_ID_CREATE_INFO 가 DM_PLN_NET_DEMAND, SCM_DNM_FP_RELEASE_PROD_PLAN_C 를 읽음 |
| 배치 로그 | PR_SCM_SYS_LOG_BATCH → SCM_SYS_LOG_BATCH |

## 8. 미확정, 확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | SpdMain_CellClick 안에서 GetDataSet_Main, FindData_Sub, SaveData, GoPage 를 가르는 클릭 컬럼. 후보 컬럼 CONFIRM(Action), DETAIL(Detail), LINK(Link), LINK_ADDRESS 는 컬럼명 기준 추정이며 미확인 | flow.csv |
| 2 | GetPlanGroupByUserID(338줄, SCP0121_GET_SEARCH_INFO) 호출 진입점 | flow.csv unreached |
| 3 | 필드 초기화 dtDivision_GM, dtSysProdCd, dtSysShipCd 의 실행 시점, LookupCommon 마스터 코드 값 | endpoints.csv derived |
| 4 | SaveData 호출 5곳 (SpdMain_CellClick:1054, 1095, 1143, 1180, BtnCreatePlan_Click:430) 이 PersonalSettingPopup.SaveData 로 해석된 건. 폼 자체 SaveData(733, 533) 와 이름 충돌 여부 | Fact Pack 4-2 |
| 5 | 팝업을 여는 메인 폼 지점 | flow.csv |
| 6 | 팝업 Form_Load 배선 2곳 (.ctor:70, .ctor:86) 생성자 구분 | events.csv |
| 7 | timerStatus Interval, Start/Stop 시점 | props.csv 미추출 |
| 8 | cboPlanDate, dpPlanDate_Days 둘 다 라벨 "Plan Date". 표시 전환 조건 | props.csv 317, 356줄 |
| 9 | 조회 SP 인자 이름, 순서 | FindData_Main:379, 380, 393 |
| 10 | SP 별 필수값 검증, 오류 메시지 문구 | Fact Pack 미추출 |
| 11 | SCP0123_SAVE_PLAN_ID_CREATE 전이 목록 DEMAND_DELIVERY 3건 차이 | endpoints.csv |

=== FILE: screen_design.md ===
# SCP0123 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0123 |
| 명칭 | SCP0123_PlanControl (폼 Text 원문) |
| 팝업 | SCP0123_PlanIDCreatePopup |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1건, 값 미추출) |
| 구성 | 메인 = 조회조건 + Grid 2개 상하 분할, 팝업 = 조건 패널 7개 세로 배치 |
| Grid 구성 방식 | META(프레임워크) + 코드 헤더 스타일 변경 8건 |

## 2. 화면 레이아웃

### 2-1. 메인 SCP0123_PlanControl

```
this (SCP0123_PlanControl)
└─ splitContainer1  Dock Fill, Size 1192x649, Orientation Horizontal (상/하 분할), SplitterDistance 380
   ├─ Panel1 (상) 높이 380 = 58.6%
   │  ├─ usrConditionPanel1  Dock Top, 1192x39 (Panel1 의 10.3%), UsrPanelType HidePanel   [조회조건]
   │  │  └─ usrLayoutControl1  Dock Fill, 1192x39
   │  │     └─ layoutControlGroup1 1192x45
   │  │        ┌──────────────────┬──────────────────────┬──────────────────────┬────────────────────────────┬────────────────┐
   │  │        │ Division         │ Plan Group           │ Plan Date            │ Plan Date                  │ emptySpaceItem1│
   │  │        │ cboDivision      │ cboPlanGroup         │ cboPlanDate          │ dpPlanDate_Days            │                │
   │  │        │ 223              │ 231                  │ 224                  │ 150                        │ 344            │
   │  │        └──────────────────┴──────────────────────┴──────────────────────┴────────────────────────────┴────────────────┘
   │  └─ spdMain  Dock Fill, 1192x341 (Panel1 의 89.7%)   [Grid 시트 Plan Control, spdMain_Sheet1]
   ├─ 분할선 높이 4 = 0.6% (649 - 380 - 265)
   └─ Panel2 (하) 높이 265 = 40.8%
      └─ spdSub  Dock Fill, 1192x265   [Grid 시트 Status, spdSub_Sheet1]

비 화면 컴포넌트: timerStatus (Timer), imageList1 (ImageList)
버튼 영역: 조회 = 프레임워크 FindButton. 화면 안 버튼 컨트롤 없음
```

- 조회조건 칸 순서는 Designer 위치값 미추출로 확인 필요. 위 순서는 controls.csv 와 props.csv 행 순서와 다름
- 팝업을 여는 버튼, 지점은 확인 필요

### 2-2. 팝업 SCP0123_PlanIDCreatePopup

```
this (SCP0123_PlanIDCreatePopup), 폭 825
├─ usrConditionPanel1  Dock Top, 825x40, HidePanel   [버튼]
│  └─ usrLayoutControl1  Dock Fill 825x40 → layoutControlGroup1 825x62
│     [Plan Info. simpleLabelItem1 199][emptySpaceItem1 374][btnCreatePlan 111][btnClose 111]
├─ usrConditionPanel2  Dock Top, 825x70, HidePanel   [계획 정보]
│  └─ usrLayoutControl2  Dock Fill 825x70 → layoutControlGroup2 825x70
│     1행 [FCST Version txtFcstVersion 356][emptySpaceItem3 449]
│     2행 [Plan Group txtPlanGroup 356][Plan Horizon txtHorizonStart 189][dpHorizonEnd 크기 확인 필요][emptySpaceItem4 79]
├─ usrConditionPanel3  Dock Top, 825x30, HidePanel
│  └─ usrLayoutControl3  Dock Fill 825x30 → layoutControlGroup3 825x30
│     [Prod. Frozen simpleLabelItem2 795]
├─ usrConditionPanel4  Dock Top, 825x109, HidePanel   [생산 Frozen]
│  └─ usrLayoutControl4  Dock Fill 825x109
│     cboProdCd, cboProdPlanID, txtProdStart, dpProdEnd, chkProdNoFrozen
│     txtCellStart, dpCellEnd(146x20), chkCellNoFrozen
├─ usrConditionPanel5  Dock Top, 크기 확인 필요
│  └─ usrLayoutControl5 → simpleLabelItem3 (라벨 확인 필요)
├─ usrConditionPanel6  Dock Top, 크기 확인 필요   [선적 Frozen]
│  └─ usrLayoutControl6
│     cboShipCd, cboShipPlanID, txtShipStart, dpShipEnd, chkShipNoFrozen
└─ usrConditionPanel7  Dock Top, 크기 확인 필요
   └─ usrLayoutControl7
      cboParameter, txtDesc
```

- 패널 순서는 Designer 선언 줄(33, 42, 53, 57, 81, 85, 101) 순서임. Controls.Add 순서 미추출이라 실제 위아래 순서 확인 필요
- props.csv 707줄 이후 원문이 잘려 usrConditionPanel5~7 크기, 패널 4~7 안 칸 배치 확인 필요

## 3. 컨트롤 명세

### 3-1. 메인

| 컨트롤명 | 타입 | 라벨 (props Text 원문) | 초기값 | 필수여부 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| spdMain | FpSpread 1192x341 | 시트 "Plan Control" | 없음 | 해당없음 | CellClick → SpdMain_CellClick, CellDoubleClick → SpdMain_CellDoubleClick, ComboSelChange → SpdMain_ComboSelChange, KeyPress → SpdMain_KeyPress | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | 없음 | 해당없음 | 없음 | FlexGrid 시트 (AddSheet 282줄 Plan Control 로 사용) |
| usrConditionPanel1 | UsrConditionPanel 1192x39 | 없음 | HidePanel | 해당없음 | 없음 | 조회조건 영역 |
| usrLayoutControl1 | UsrLayoutControl 1192x39 | "usrLayoutControl1" | 없음 | 해당없음 | 없음 | 조회조건 행 배치 |
| cboDivision | UsrCombo 175x20 | layoutControlItem1 "Division" | 확인 필요 | 확인 필요 | SelectedIndexChanged → cboDivision_SelectedIndexChanged | Wijmo ComboBox |
| cboPlanGroup | UsrComboBox 163x20 | layoutControlItem5 "Plan Group" | 확인 필요 | 확인 필요 | SelectedIndexChanged → CboPlanGroup_SelectedIndexChanged | Wijmo ComboBox |
| cboPlanDate | UsrCombo 163x20 | lciPlanDate "Plan Date" | 확인 필요 | 확인 필요 | SelectedIndexChanged → CboPlanDate_SelectedIndexChanged | Wijmo ComboBox |
| dpPlanDate_Days | UsrDatePicker 91x20 | lciPlanDate_Days "Plan Date" | DateTime.Now.ToShortDateString() (RefreshPlanDate:230) | 확인 필요 | ValueChanged → DpPlanDate_Days_ValueChanged | Wijmo InputDate |
| spdSub | FpSpread 1192x265 | 시트 "Status" | 없음 | 해당없음 | 배선 없음 | Wijmo FlexGrid (읽기 전용 여부 확인 필요) |
| spdSub_Sheet1 | SheetView | 없음 | 없음 | 해당없음 | 없음 | FlexGrid 시트 (AddSheet 286줄 Status 로 사용) |
| timerStatus | Timer | 없음 | Interval 확인 필요 | 해당없음 | Tick → CheckEngineStatus | 주기 조회 hook |
| imageList1 | ImageList | 없음 | 없음 | 해당없음 | 없음 | 사용처 확인 필요 |

### 3-2. 팝업

| 컨트롤명 | 타입 | 라벨 (props Text 원문) | 초기값 | 필수여부 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel 825x40 | 없음 | HidePanel | 해당없음 | 없음 | 팝업 상단 버튼 영역 |
| usrLayoutControl1 | UsrLayoutControl 825x40 | "usrLayoutControl1" | 없음 | 해당없음 | 없음 | 행 배치 |
| btnCreatePlan | UsrButton 107x34 | "Create Plan" | 없음 | 해당없음 | Click → BtnCreatePlan_Click | Button |
| btnClose | UsrButton 107x34 | "Close" | 없음 | 해당없음 | Click → BtnClose_Click | Button |
| usrConditionPanel2 | UsrConditionPanel 825x70 | 없음 | HidePanel | 해당없음 | 없음 | 계획 정보 영역 |
| usrLayoutControl2 | UsrLayoutControl 825x70 | "usrLayoutControl2" | 없음 | 해당없음 | 없음 | 행 배치 |
| txtFcstVersion | UsrTextBox 275x20 | layoutControlItem5 "FCST Version" | 확인 필요 | 확인 필요 | 없음 | Input (읽기 전용 여부 확인 필요) |
| txtPlanGroup | UsrTextBox 275x20 | layoutControlItem4 "Plan Group" | 확인 필요 | 확인 필요 | 없음 | Input |
| txtHorizonStart | UsrTextBox 108x20 | layoutControlItem3 "Plan Horizon" | 확인 필요 | 확인 필요 | 없음 | Input |
| dpHorizonEnd | UsrDatePicker | 확인 필요 (layoutControlItem18) | PLAN_END_YYYYMMDD 대응 여부 확인 필요 | 확인 필요 | 없음 | Wijmo InputDate |
| usrConditionPanel3 | UsrConditionPanel 825x30 | 없음 | HidePanel | 해당없음 | 없음 | 구역 제목 영역 |
| usrLayoutControl3 | UsrLayoutControl 825x30 | "usrLayoutControl3" | 없음 | 해당없음 | 없음 | 행 배치 |
| usrConditionPanel4 | UsrConditionPanel 825x109 | 없음 | HidePanel | 해당없음 | 없음 | 생산 Frozen 영역 |
| usrLayoutControl4 | UsrLayoutControl 825x109 | "usrLayoutControl4" | 없음 | 해당없음 | 없음 | 행 배치 |
| cboProdCd | UsrCombo | 확인 필요 | PROD_REF_SYS_DIVS_CD 대응 여부 확인 필요 | 확인 필요 | SelectedIndexChanged → CboProdCd_SelectedIndexChanged | Wijmo ComboBox |
| cboProdPlanID | UsrCombo | 확인 필요 | PROD_REF_SYS_PLAN_ID 대응 여부 확인 필요 | 확인 필요 | 없음 | Wijmo ComboBox |
| txtProdStart | UsrTextBox | 확인 필요 (lciProdStart) | 확인 필요 | 확인 필요 | 없음 | Input |
| dpProdEnd | UsrDatePicker | 확인 필요 (lciProdEnd) | PMDU_PROD_FRZ_END_YYYYMMDD 대응 여부 확인 필요 | 확인 필요 | 없음 | Wijmo InputDate |
| chkProdNoFrozen | UsrCheckBox 144x20 | "No Frozen" | PROD_NO_FROZEN_YN 대응 여부 확인 필요 | 해당없음 | CheckedChanged → ChkProdNoFrozen_CheckedChanged | CheckBox |
| txtCellStart | UsrTextBox | 확인 필요 (lciCellStart) | 확인 필요 | 확인 필요 | 없음 | Input |
| dpCellEnd | UsrDatePicker 146x20 | 확인 필요 (lciCellEnd) | CELL_PROD_FRZ_END_YYYYMMDD 대응 여부 확인 필요 | 확인 필요 | 없음 | Wijmo InputDate |
| chkCellNoFrozen | UsrCheckBox 144x20 | "No Frozen" | CELL_NO_FROZEN_YN 대응 여부 확인 필요 | 해당없음 | CheckedChanged → ChkCellNoFrozen_CheckedChanged | CheckBox |
| usrConditionPanel5 | UsrConditionPanel | 없음 | 확인 필요 | 해당없음 | 없음 | 구역 제목 영역 |
| usrLayoutControl5 | UsrLayoutControl | 확인 필요 | 없음 | 해당없음 | 없음 | 행 배치 |
| usrConditionPanel6 | UsrConditionPanel | 없음 | 확인 필요 | 해당없음 | 없음 | 선적 Frozen 영역 |
| usrLayoutControl6 | UsrLayoutControl | 확인 필요 | 없음 | 해당없음 | 없음 | 행 배치 |
| cboShipCd | UsrCombo | 확인 필요 | SHIP_REF_SYS_DIVS_CD 대응 여부 확인 필요 | 확인 필요 | SelectedIndexChanged → CboShipCd_SelectedIndexChanged | Wijmo ComboBox |
| cboShipPlanID | UsrCombo | 확인 필요 | SHIP_REF_SYS_PLAN_ID 대응 여부 확인 필요 | 확인 필요 | 없음 | Wijmo ComboBox |
| txtShipStart | UsrTextBox | 확인 필요 | 확인 필요 | 확인 필요 | 없음 | Input |
| dpShipEnd | UsrDatePicker | 확인 필요 | SHIP_FRZ_END_YYYYMMDD 대응 여부 확인 필요 | 확인 필요 | 없음 | Wijmo InputDate |
| chkShipNoFrozen | UsrCheckBox | 확인 필요 | SHIP_NO_FROZEN_YN 대응 여부 확인 필요 | 해당없음 | CheckedChanged → ChkShipNoFrozen_CheckedChanged | CheckBox |
| usrConditionPanel7 | UsrConditionPanel | 없음 | 확인 필요 | 해당없음 | 없음 | 파라미터, 설명 영역 |
| usrLayoutControl7 | UsrLayoutControl | 확인 필요 | 없음 | 해당없음 | 없음 | 행 배치 |
| cboParameter | UsrCombo | 확인 필요 | OPMZ_PRAM_TP_CD 대응 여부 확인 필요 | 확인 필요 | 없음 | Wijmo ComboBox |
| txtDesc | UsrTextBox | 확인 필요 | OPMZ_PLAN_DESC 대응 여부 확인 필요 | 확인 필요 | 없음 | Input |

- 초기값 열의 컬럼 대응은 Set_PlanID_Info 206~233줄이 읽는 컬럼명과 컨트롤명을 맞춘 후보임. 대입 대상 원문 미추출
- 팝업 콤보 목록은 InitControls:116 LookupCommon (CODE, NAME). 콤보별 마스터 코드 미추출

## 4. 그리드 명세

공통: 메타 SCM_MST_SHEET_COLUMNS (PROGRAM_ID SCP0123) 29행. 코드 하드코딩 컬럼 0건. 타입, 편집 가능 여부는 메타 CELL_CONTROL_OBJECT_TYPE_CODE, CELL_COMBO_DATA_TYPE 값 미추출로 확인 필요. 컬럼 순서는 컬럼명 정렬이며 메타 표시 순서 확인 필요.

### 4-1. Plan Control (spdMain, 22컬럼, SetSheetHeaderColumnSCP@InitSpread:305)

| 번호 | 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---:|---|---|---|---|---|---|
| 1 | ACTION_NAME | ACTION_NAME | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 2 | CONFIRM | Action | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 3 | CONFIRM_YN | CONFIRM_YN | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 4 | DETAIL | Detail | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 5 | DIVISION_ID | Div. | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 6 | LAST_UPDATE_DATE | Update Time | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 7 | LAST_UPDATED_BY | Update User | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 8 | LINK | Link | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 9 | LINK_ADDRESS | LINK_ADDRESS | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 10 | OPMZ_ACTV_CD | Activity Code | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 11 | OPMZ_ACTV_NAME | Activity Name | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 12 | OPMZ_ACTV_RUN_STAT_CD | OPMZ_ACTV_RUN_STAT_CD | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 13 | OPMZ_ACTV_RUN_STAT_NAME | OPMZ_ACTV_RUN_STAT_NAME | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 14 | OPMZ_ACTV_SEQ | Seq. | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 15 | OPMZ_PLAN_GR_ID | Plan Group ID | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 16 | OPMZ_PLAN_GR_NAME | Plan Gr. | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 17 | OPMZ_PLAN_ID | Plan ID | 확인 필요 | META | 14개 기본 | 확인 필요 (ComboSelChange 대상 후보) |
| 18 | OPMZ_PLAN_ID_INDP_YN | OPMZ_PLAN_ID_INDP_YN | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 19 | OPMZ_PRS_CD | Process CD | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 20 | OPMZ_TGT_DIVS_CD | Type | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 21 | OPTION_YN | OPTION_YN | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 22 | PLAN_START_YYYYMMDD | Plan Date | 확인 필요 | META | 14개 기본 | 확인 필요 |

- 헤더가 컬럼명과 같은 7건 (ACTION_NAME, CONFIRM_YN, LINK_ADDRESS, OPMZ_ACTV_RUN_STAT_CD, OPMZ_ACTV_RUN_STAT_NAME, OPMZ_PLAN_ID_INDP_YN, OPTION_YN) 화면 숨김 여부 확인 필요
- ComboSelChange 대상 컬럼은 미추출. 17번 표기는 후보임

### 4-2. Status (spdSub, 7컬럼, SetSheetHeaderColumn@InitSpread:313)

| 번호 | 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---:|---|---|---|---|---|---|
| 1 | DETAILS | Details | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 2 | END_DATE | End Date | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 3 | PLAN_ID | Plan ID | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 4 | PROGRESS_CODE | Step | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 5 | PROGRESS_TEXT | Progress | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 6 | START_DATE | Start Date | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 7 | STATUS | Status | 확인 필요 | META | 14개 기본 | 확인 필요 |

### 4-3. 코드 헤더 스타일 변경 (Designer)

| 줄 | 속성 | 값 |
|---|---|---|
| 120, 384 | HorizontalAlignment | FarPoint.Win.Spread.CellHorizontalAlignment.General |
| 121, 385 | NoteIndicatorColor | System.Drawing.Color.Red |
| 122, 386 | Parent | "ColumnHeaderDefaultEnhanced" |
| 123, 387 | VerticalAlignment | FarPoint.Win.Spread.CellVerticalAlignment.General |

## 5. 액션 명세

| 번호 | 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---:|---|---|---|---|---|
| A1 | 메인 Load (.ctor:134) | Form_Load | InitControls, InitEvent, CreateSpread, InitSpread. 정적 추출 엔드포인트 없음 | 없음 | 조회조건, 시트 2개 초기화. dpPlanDate_Days 오늘 날짜 |
| A2 | 조회 (FindButton) | FindData_Main | GetCheckedListValue(CODE) 379, 380, 393줄 → GetDataSet_Main | `SCP.SCP0123_GET_PLAN_CONTROL` | spdMain (Plan Control) |
| A3 | spdMain CellClick | SpdMain_CellClick | 클릭 컬럼별 분기 (조건 확인 필요) | `SCP.SCP0123_GET_PLAN_CONTROL`, `SCP.SCP0123_GET_PLAN_ENGINE_RUN`, `SCP.SCP0123_SAVE_PLAN_CTRL_ACTV_RUN`, `MenuContainer.UP_FX_GetGSCMAuthenticationMenuList` | spdMain, spdSub 재조회, 저장, 화면 이동 |
| A4 | spdMain CellDoubleClick | SpdMain_CellDoubleClick | FindData_Sub → GetDataSet_Main | `SCP.SCP0123_GET_PLAN_ENGINE_RUN`, `SCP.SCP0123_GET_PLAN_CONTROL` | spdSub, spdMain |
| A5 | spdMain ComboSelChange | SpdMain_ComboSelChange | GetDataSet_Main | `SCP.SCP0123_GET_PLAN_CONTROL` | spdMain |
| A6 | spdMain KeyPress | SpdMain_KeyPress | 처리 본문 미추출 | 없음 | 확인 필요 |
| A7 | timerStatus Tick | CheckEngineStatus | FindData_Sub → GetDataSet_Main | `SCP.SCP0123_GET_PLAN_ENGINE_RUN`, `SCP.SCP0123_GET_PLAN_CONTROL` | spdSub, spdMain |
| A8 | cboDivision 변경 | cboDivision_SelectedIndexChanged | 하위 콤보 재구성 후보 RefreshPlanGroupByDivision:211 (연결 확인 필요) | 없음 | cboPlanGroup |
| A9 | cboPlanGroup 변경 | CboPlanGroup_SelectedIndexChanged | 후보 RefreshPlanDate:220 (연결 확인 필요) | 없음 | cboPlanDate, dpPlanDate_Days |
| A10 | cboPlanDate 변경 | CboPlanDate_SelectedIndexChanged | 후보 RefreshPlanID:245, 246, 259 (연결 확인 필요) | 없음 | 확인 필요 |
| A11 | dpPlanDate_Days 변경 | DpPlanDate_Days_ValueChanged | 처리 본문 미추출 | 없음 | 확인 필요 |
| A12 | 진입점 미연결 | GetPlanGroupByUserID:338 | NowGroupID(327줄) 기준 Plan Group 조회 | `SCP.SCP0121_GET_SEARCH_INFO` | cboPlanGroup 후보. 호출 여부 확인 필요 |
| A13 | 팝업 Load (.ctor:70, .ctor:86) | Form_Load | InitControls → GetInitInfo → Set_PlanID_Info | `biz:CommonData.CommonDataList`, `SCP.SCP0123_GET_PLAN_ID_CREATE_INFO` | 팝업 콤보, 입력 칸 |
| A14 | btnCreatePlan 클릭 | BtnCreatePlan_Click | SaveData:533 | `SCP.SCP0123_SAVE_PLAN_ID_CREATE` | SCP_OPMZ_PLAN_M INSERT. 메인 재조회 여부 확인 필요 |
| A15 | btnClose 클릭 | BtnClose_Click | 처리 본문 미추출 | 없음 | 확인 필요 |
| A16 | cboProdCd 변경 | CboProdCd_SelectedIndexChanged | 처리 본문 미추출 | 없음 | 확인 필요 |
| A17 | cboShipCd 변경 | CboShipCd_SelectedIndexChanged | 처리 본문 미추출 | 없음 | 확인 필요 |
| A18 | chkProdNoFrozen 변경 | ChkProdNoFrozen_CheckedChanged | 처리 본문 미추출 | 없음 | 확인 필요 |
| A19 | chkCellNoFrozen 변경 | ChkCellNoFrozen_CheckedChanged | 처리 본문 미추출 | 없음 | 확인 필요 |
| A20 | chkShipNoFrozen 변경 | ChkShipNoFrozen_CheckedChanged | 처리 본문 미추출 | 없음 | 확인 필요 |

## 6. 검증, 메시지

| 항목 | 내용 |
|---|---|
| 입력 검증 | Fact Pack 미추출. 확인 필요 |
| 메시지 문구 | 원문 미추출. 확인 필요 |
| 저장 전 확인 | SpdMain_CellClick SaveData, BtnCreatePlan_Click SaveData 앞 확인 팝업 여부 확인 필요 |
| 팝업 초기 조회 0행 | Set_PlanID_Info 가 Rows[0] 을 읽음. 0행 처리 원문 확인 필요 |

## 7. 권한 (C/R/U/D)

| 항목 | 사실 |
|---|---|
| TB_FX_GroupMenuAuth | SCP0123 행 3건. C/R/U/D 값 미추출 |
| TB_FX_MenuItemInfo | 1건 |
| TB_FX_ProgramInfo | 1건 |
| TB_FX_SearchCondition | 6건. 저장 항목 확인 필요 |
| 화면 이동 | GoPage:816 → UP_FX_GetGSCMAuthenticationMenuList |
| 버튼 권한 체크 | 코드 미추출 |

## 8. To-Be 전환 메모

| 번호 | AS-IS | TO-BE |
|---:|---|---|
| 1 | splitContainer1 Horizontal 380/265 | 상하 분할 레이아웃, 상단 58.6%, 하단 40.8% |
| 2 | FpSpread spdMain, spdSub + SetSheetHeaderColumnSCP, SetSheetHeaderColumn | Wijmo FlexGrid 2개, 컬럼은 SCM_MST_SHEET_COLUMNS 메타 조회로 생성 |
| 3 | Designer 헤더 스타일 8건 | 공용 헤더 스타일 사용, 화면 개별 지정 없음 |
| 4 | timerStatus.Tick | 주기 조회 hook, 화면 이탈 시 정지 |
| 5 | DevExpress LayoutControl 조회조건 1행 | 조회조건 패널 컴포넌트 |
| 6 | 팝업 Form SCP0123_PlanIDCreatePopup | 모달 컴포넌트 |
| 7 | MSSQL SP 7종 | Oracle PKG 프로시저 전환 대상 |
| 8 | 임시 테이블 #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO, #TEMP_PLAN_CONTROL | Oracle GTT 또는 WITH 절로 전환 |
| 9 | CTE MENUCTE1 (재귀 여부 확인 필요) | Oracle WITH 절, 재귀면 CONNECT BY 또는 재귀 WITH |
| 10 | SpdMain_CellClick 1개 핸들러 4개 동작 | 컬럼별 셀 클릭 처리로 나눔. 분기 컬럼 확인 뒤 설계 |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | SpdMain_CellClick 분기 컬럼과 엔드포인트 4개 대응 |
| 2 | 팝업을 여는 메인 폼 지점 |
| 3 | timerStatus Interval, 시작, 중지 조건 |
| 4 | cboPlanDate, dpPlanDate_Days 표시 전환 조건 |
| 5 | 조회조건 칸 순서 |
| 6 | 팝업 패널 5~7 크기, 라벨 13건 (props.csv 707줄 이후) |
| 7 | 그리드 컬럼 타입, 편집 가능 여부, 표시 순서 |
| 8 | 헤더=컬럼명 7건 숨김 여부 |
| 9 | 팝업 Form_Load 배선 2곳 (.ctor:70, .ctor:86) |
| 10 | TB_FX_GroupMenuAuth 3건 권한 값 |

=== FILE: unit_test.md ===
# SCP0123 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0123-001 | 초기화 | SCP0123 메뉴 권한 있는 사용자 로그인 | SCP0123 화면 열기 | 없음 | cboDivision, cboPlanGroup, cboPlanDate, dpPlanDate_Days 표시됨. dpPlanDate_Days = 오늘 날짜. spdMain, spdSub 빈 시트 표시됨 | Form_Load (.ctor:134), RefreshPlanDate:230 |
| TC-SCP0123-002 | 초기화 | 필드 초기화 dtDivision_GM 실행 시점 확인 뒤 수행 | SCP0123 화면 열기 → cboDivision 목록 펼침 | 없음 | cboDivision 에 LookupCommon 목록 표시됨. 마스터 코드 값 확인 필요 | biz:CommonData.CommonDataList (dtDivision_GM:59), UP_FX_GetCommonDataList |
| TC-SCP0123-003 | 조회 | Plan Group 에 Activity 데이터 있음 | cboDivision, cboPlanGroup, cboPlanDate 선택 → 조회 | Division, Plan Group, Plan Date 값 (시험 데이터 확인 필요) | spdMain 에 Plan Control 시트 행 표시됨. 행 수 = SP 결과 행 수 | FindButton → FindData_Main → GetDataSet_Main, SCP.SCP0123_GET_PLAN_CONTROL, SCP0123_GET_PLAN_CONTROL, Plan Control |
| TC-SCP0123-004 | 조회 | 선택 조건에 SCP_OPMZ_PLAN_CTRL_ACTV_M 행 없음 | cboPlanGroup 에 데이터 없는 그룹 선택 → 조회 | 데이터 없는 Plan Group | spdMain 0행. 메시지 문구 확인 필요 | SCP.SCP0123_GET_PLAN_CONTROL, SCP0123_GET_PLAN_CONTROL, Plan Control |
| TC-SCP0123-005 | 조회 | SP 오류 상태 재현 (권한 회수 등, 방법 확인 필요) | 조회 | 정상 조건 | 오류 메시지 표시, spdMain 기존 값 유지 여부 AS-IS 동작 확인 필요 | SCP.SCP0123_GET_PLAN_CONTROL, SCP0123_GET_PLAN_CONTROL |
| TC-SCP0123-006 | 그리드 | TC-003 조회 완료 | spdMain 헤더 확인 | 없음 | 헤더 22개 표시됨: ACTION_NAME, Action, CONFIRM_YN, Detail, Div., Update Time, Update User, Link, LINK_ADDRESS, Activity Code, Activity Name, OPMZ_ACTV_RUN_STAT_CD, OPMZ_ACTV_RUN_STAT_NAME, Seq., Plan Group ID, Plan Gr., Plan ID, OPMZ_PLAN_ID_INDP_YN, Process CD, Type, OPTION_YN, Plan Date. 헤더 1행, 전체 체크 없음 | Plan Control, SetSheetHeaderColumnSCP@InitSpread:305, SCM_MST_SHEET_COLUMNS |
| TC-SCP0123-007 | 그리드 | TC-003 조회 완료 | spdMain 에서 헤더=컬럼명 7건 표시 여부 확인 | 없음 | ACTION_NAME, CONFIRM_YN, LINK_ADDRESS, OPMZ_ACTV_RUN_STAT_CD, OPMZ_ACTV_RUN_STAT_NAME, OPMZ_PLAN_ID_INDP_YN, OPTION_YN 숨김 여부를 AS-IS 화면과 대조함 | Plan Control, grid_effective.csv |
| TC-SCP0123-008 | 그리드 | TC-009 수행 완료 | spdSub 헤더 확인 | 없음 | 헤더 7개 표시됨: Details, End Date, Plan ID, Step, Progress, Start Date, Status. 헤더 1행 | Status, SetSheetHeaderColumn@InitSpread:313, SCM_MST_SHEET_COLUMNS |
| TC-SCP0123-009 | 이벤트 | TC-003 조회 완료 | spdMain 행의 상태 조회 대상 셀 클릭 (분기 컬럼 확인 필요) | 클릭 행 OPMZ_PLAN_ID | spdSub 에 해당 Plan 엔진 진행 행 표시됨. spdMain 재조회됨 | SpdMain_CellClick → FindData_Sub, SCP.SCP0123_GET_PLAN_ENGINE_RUN, SCP0123_GET_PLAN_ENGINE_RUN, Status |
| TC-SCP0123-010 | 조회 | 엔진 실행 이력 없는 Plan 행 | spdMain 해당 행 셀 클릭 | 실행 이력 없는 OPMZ_PLAN_ID | spdSub 0행 | SCP.SCP0123_GET_PLAN_ENGINE_RUN, SCP0123_GET_PLAN_ENGINE_RUN, Status |
| TC-SCP0123-011 | 저장 | 실행 가능한 Activity 행 있음 | spdMain 실행 대상 셀 클릭 (CONFIRM 후보, 확인 필요) | 클릭 행 OPMZ_PLAN_GR_ID, OPMZ_ACTV_CD | SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M 행 INSERT 또는 UPDATE, SCP_OPMZ_PLAN_CTRL_ACTV_M UPDATE, SCM_SYS_LOG_BATCH 로그 INSERT 확인. spdMain 재조회 후 OPMZ_ACTV_RUN_STAT_CD 값 변경됨 | SpdMain_CellClick → SaveData:733, SCP.SCP0123_SAVE_PLAN_CTRL_ACTV_RUN, SCP0123_SAVE_PLAN_CTRL_ACTV_RUN, Plan Control |
| TC-SCP0123-012 | 저장 | 하위 SP 오류 재현 조건 확인 필요 | spdMain 실행 대상 셀 클릭 | 오류 유발 Activity | 오류 메시지 표시, 쓰기 21개 테이블 롤백 여부 AS-IS 동작 확인 필요 | SCP.SCP0123_SAVE_PLAN_CTRL_ACTV_RUN, SCP0123_SAVE_PLAN_CTRL_ACTV_RUN |
| TC-SCP0123-013 | division | 하위 EXEC PR_SCP_OPT_ENG_OUTPUT_TRANS_ANL, _SMALL, _EE, _ESS, _GM_A, _GM_EE 선택 조건 확인 뒤 수행 | 조건별 Activity 행에서 실행 셀 클릭 | 분기 조건별 Plan Group 1건씩 | 조건에 맞는 하위 SP 1개 실행 로그가 SCM_SYS_LOG_BATCH 에 남음 | SCP.SCP0123_SAVE_PLAN_CTRL_ACTV_RUN, SCP0123_SAVE_PLAN_CTRL_ACTV_RUN |
| TC-SCP0123-014 | 권한 | 이동 대상 화면 메뉴 권한 있는 사용자 | spdMain 이동 대상 셀 클릭 (LINK 후보, 확인 필요) | 클릭 행 LINK_ADDRESS | 대상 화면 열림 | SpdMain_CellClick → GoPage:816, MenuContainer.UP_FX_GetGSCMAuthenticationMenuList, UP_FX_GetGSCMAuthenticationMenuList |
| TC-SCP0123-015 | 권한 | 이동 대상 화면 메뉴 권한 없는 사용자 | spdMain 이동 대상 셀 클릭 | 클릭 행 LINK_ADDRESS | 화면 안 열림. 메시지 문구 확인 필요 | MenuContainer.UP_FX_GetGSCMAuthenticationMenuList, UP_FX_GetGSCMAuthenticationMenuList, TB_FX_GROUPMENUAUTH |
| TC-SCP0123-016 | 이벤트 | TC-003 조회 완료 | spdMain 행 더블클릭 | 더블클릭 행 | spdSub 재조회, 이어서 spdMain 재조회됨. SP 호출 2회 | SpdMain_CellDoubleClick → FindData_Sub → GetDataSet_Main, SCP.SCP0123_GET_PLAN_ENGINE_RUN, SCP.SCP0123_GET_PLAN_CONTROL, Status, Plan Control |
| TC-SCP0123-017 | 이벤트 | TC-003 조회 완료, 콤보 셀 컬럼 확인 필요 | spdMain 콤보 셀 값 변경 | 변경 값 | spdMain 재조회됨 | SpdMain_ComboSelChange → GetDataSet_Main, SCP.SCP0123_GET_PLAN_CONTROL, SCP0123_GET_PLAN_CONTROL |
| TC-SCP0123-018 | 이벤트 | TC-003 조회 완료 | spdMain 셀 선택 뒤 키 입력 | 키 값 확인 필요 | 엔드포인트 호출 없음. 처리 내용 AS-IS 대조 확인 필요 | SpdMain_KeyPress (InitEvent:154) |
| TC-SCP0123-019 | 이벤트 | 엔진 실행 중 Plan 있음, timerStatus 시작 조건 확인 필요 | 화면 띄운 채 Interval 이상 대기 | 없음 | spdSub, spdMain 주기 재조회됨. 엔진 상태 변경이 화면에 반영됨 | CheckEngineStatus (timerStatus.Tick, InitEvent:157), SCP.SCP0123_GET_PLAN_ENGINE_RUN, SCP.SCP0123_GET_PLAN_CONTROL |
| TC-SCP0123-020 | 이벤트 | 화면 열림 | cboDivision 값 변경 | Division 코드 2개 | cboPlanGroup 목록이 선택 Division 기준으로 바뀜. RefreshPlanGroupByDivision:211 연결 확인 필요 | cboDivision_SelectedIndexChanged (InitControls:203) |
| TC-SCP0123-021 | 이벤트 | cboDivision 선택됨 | cboPlanGroup 값 변경 | Plan Group 2개 | cboPlanDate 목록 재구성됨. RefreshPlanDate:220 연결 확인 필요 | CboPlanGroup_SelectedIndexChanged (InitControls:204) |
| TC-SCP0123-022 | 이벤트 | cboPlanGroup 선택됨 | cboPlanDate 값 변경 | Plan Date 2개 | RefreshPlanID:245, 246, 259 실행 여부와 결과 확인 필요 | CboPlanDate_SelectedIndexChanged (InitControls:205) |
| TC-SCP0123-023 | 이벤트 | dpPlanDate_Days 표시 조건 확인 필요 | dpPlanDate_Days 날짜 변경 | 오늘 -1일 | 처리 결과 AS-IS 대조 확인 필요 | DpPlanDate_Days_ValueChanged (InitControls:206) |
| TC-SCP0123-024 | 권한 | GetPlanGroupByUserID 호출 진입점 확인 뒤 수행 | 사용자 그룹 2개로 각각 로그인 → cboPlanGroup 목록 확인 | NowGroupID 2개 | 그룹별 Plan Group 목록이 SP 결과와 같음 | GetPlanGroupByUserID:338, SCP.SCP0121_GET_SEARCH_INFO, SCP0121_GET_SEARCH_INFO |
| TC-SCP0123-025 | 권한 | TB_FX_GroupMenuAuth SCP0123 3건 값 확인 뒤 수행 | 그룹별 사용자로 화면 열기, 조회, 실행 셀 클릭, Create Plan | 그룹 3개 | 그룹별 C/R/U/D 값대로 조회, 저장 허용 여부 일치. 값 확인 필요 | TB_FX_GroupMenuAuth, SCP.SCP0123_SAVE_PLAN_CTRL_ACTV_RUN, SCP.SCP0123_SAVE_PLAN_ID_CREATE |
| TC-SCP0123-026 | division | 14개 division 사용자 준비 | division별로 조회 → spdMain, spdSub 헤더 수 확인 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 14개 division 전부 Plan Control 22컬럼, Status 7컬럼 같음 | Plan Control, Status, SCM_MST_SHEET_COLUMNS (division 분기 코드 0건) |
| TC-SCP0123-027 | 초기화 | 팝업 여는 지점 확인 필요 | Plan ID 생성 팝업 열기 → cboProdCd, cboShipCd, cboParameter 목록 펼침 | 없음 | LookupCommon CODE, NAME 목록 표시됨. 콤보별 마스터 코드 확인 필요 | 팝업 Form_Load → InitControls:116, biz:CommonData.CommonDataList (dtSysProdCd:44, dtSysShipCd:45), UP_FX_GetCommonDataList |
| TC-SCP0123-028 | 초기화 | Plan Group 에 기준 계획 정보 있음 | Plan ID 생성 팝업 열기 | 메인 선택 Plan Group | txtFcstVersion, txtPlanGroup, txtHorizonStart, dpHorizonEnd, cboProdCd, cboProdPlanID, dpProdEnd, dpCellEnd, chkProdNoFrozen, chkCellNoFrozen, cboShipCd, cboShipPlanID, dpShipEnd, chkShipNoFrozen, cboParameter, txtDesc 값이 SP 결과 13컬럼과 일치. 컬럼 대응 확인 필요 | 팝업 Form_Load → GetInitInfo:276 → Set_PlanID_Info:206~233, SCP.SCP0123_GET_PLAN_ID_CREATE_INFO, SCP0123_GET_PLAN_ID_CREATE_INFO |
| TC-SCP0123-029 | 조회 | SCP0123_GET_PLAN_ID_CREATE_INFO 결과 0행 조건 | Plan ID 생성 팝업 열기 | 기준 정보 없는 Plan Group | Rows[0] 접근 처리 AS-IS 동작 확인 필요 | SCP.SCP0123_GET_PLAN_ID_CREATE_INFO, SCP0123_GET_PLAN_ID_CREATE_INFO, Set_PlanID_Info:206 |
| TC-SCP0123-030 | 초기화 | 팝업 생성자 2개 (.ctor:70, .ctor:86) 확인 | 각 생성 경로로 팝업 열기 | 없음 | 경로별 GetInitInfo 호출 1회. Form_Load 중복 실행 없음 | Form_Load (.ctor:70, .ctor:86), SCP.SCP0123_GET_PLAN_ID_CREATE_INFO |
| TC-SCP0123-031 | 저장 | TC-028 완료 | 입력값 확인 → btnCreatePlan 클릭 | cboProdCd, cboProdPlanID, dpProdEnd, dpCellEnd, cboShipCd, cboShipPlanID, dpShipEnd, cboParameter, txtDesc | SCP_OPMZ_PLAN_M 행 1건 INSERT, 새 Plan ID 번호 FN_ZERO_LPAD 형식. SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M 기록 확인 | BtnCreatePlan_Click → SaveData:533, SCP.SCP0123_SAVE_PLAN_ID_CREATE, SCP0123_SAVE_PLAN_ID_CREATE |
| TC-SCP0123-032 | 저장 | SP 오류 재현 조건 확인 필요 | btnCreatePlan 클릭 | 오류 유발 입력 | 오류 메시지 표시, SCP_OPMZ_PLAN_M INSERT 없음 확인. 문구 확인 필요 | SCP.SCP0123_SAVE_PLAN_ID_CREATE, SCP0123_SAVE_PLAN_ID_CREATE |
| TC-SCP0123-033 | 이벤트 | 팝업 열림 | btnClose 클릭 | 없음 | 엔드포인트 호출 없음. 팝업 종료 여부 확인 (본문 미추출) | BtnClose_Click (InitEvent:293) |
| TC-SCP0123-034 | 이벤트 | 팝업 열림 | cboProdCd 값 변경 | 기준 코드 2개 | 엔드포인트 호출 없음. cboProdPlanID 등 연동 결과 AS-IS 대조 확인 필요 | CboProdCd_SelectedIndexChanged (InitEvent:296) |
| TC-SCP0123-035 | 이벤트 | 팝업 열림 | cboShipCd 값 변경 | 기준 코드 2개 | 엔드포인트 호출 없음. cboShipPlanID 등 연동 결과 AS-IS 대조 확인 필요 | CboShipCd_SelectedIndexChanged (InitEvent:297) |
| TC-SCP0123-036 | 이벤트 | 팝업 열림 | chkProdNoFrozen 체크, 해제 | 체크 Y, N | dpProdEnd, txtProdStart 활성 상태 변경 여부 AS-IS 대조 확인 필요 | ChkProdNoFrozen_CheckedChanged (InitEvent:299) |
| TC-SCP0123-037 | 이벤트 | 팝업 열림 | chkCellNoFrozen 체크, 해제 | 체크 Y, N | dpCellEnd, txtCellStart 활성 상태 변경 여부 AS-IS 대조 확인 필요 | ChkCellNoFrozen_CheckedChanged (InitEvent:300) |
| TC-SCP0123-038 | 이벤트 | 팝업 열림 | chkShipNoFrozen 체크, 해제 | 체크 Y, N | dpShipEnd, txtShipStart 활성 상태 변경 여부 AS-IS 대조 확인 필요 | ChkShipNoFrozen_CheckedChanged (InitEvent:301) |

- 이벤트 핸들러 17개, 엔드포인트 8개, 시트 2개(Plan Control, Status)가 근거 열에 1건 이상 있음
- 주석 처리된 호출 0건이라 제외 대상 없음
- 분기 컬럼, Interval, 메시지 문구가 미추출인 TC는 사전조건이나 기대결과에 '확인 필요'를 적었음. AS-IS 원문 확인 뒤 입력값을 정함

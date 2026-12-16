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

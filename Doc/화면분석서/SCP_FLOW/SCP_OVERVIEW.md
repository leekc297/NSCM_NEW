# SCP 전체 지도 (2026-12-15 21:39 생성, tools/Analysis/scp_flow.py)

- 화면 127(AS-IS 화면 소스 있음 125, TO-BE 메뉴 있음 64, 팝업 1)
- 운영 BATCH JOB 177(Daily/Weekly 145, RealTime 25, Monthly 7), TO-BE 스케줄러 잡과 이름 또는 프로시저로 맞은 잡 177
- 엔진 진입 프로시저 3종: PR_SCP_ENG_CONTROL 호출 행 1075, PR_SCP_ENG_CONTROL_OPTRUN 호출 행 1006, PR_SCP_ENG_CONTROL_N 호출 행 26
- 엔진을 부르는 운영 잡 44, 화면 SCP0134(Plan Management) 실행 버튼 A01, A02

## 1. 전체 흐름

```mermaid
flowchart LR
  EXT["외부 시스템<br/>DW, ERP, FP, MES, MRP, PLM, QMS"]
  A["A 외부 수신 잡 45<br/>SCM_DNM 적재"]
  B["B 기준정보 복사, 동기화 잡 15"]
  M["기준정보 화면 21<br/>(Supply Master)"]
  E["E 계획 버전, 엔진 실행 잡 49<br/>PR_SCP_ENG_CONTROL"]
  U134["SCP0134 Plan Management<br/>A01 엔진 재수립, A02 버전 생성"]
  D["D 분석, PSI, 리포트 잡 52"]
  P["계획 조회 화면<br/>Supply Plan 11, OPT Plan 13, Capa Plan 6"]
  V["검증, 비교 화면<br/>Validation 2, Waterfall 3"]
  F["F 송신 I/F 잡 5"]
  OUT["외부 시스템<br/>BPS, SCS"]
  SSP["SSP 화면 12"]
  EXT --> A --> M
  A --> B --> M
  M --> E
  U134 --> E
  E --> D --> P
  E --> P
  P --> V
  D --> F --> OUT
  E -->|표 8| SSP
```

- 외부 시스템(수신) = 수신 잡의 프로시저, I/F 표 이름 안 DNM_<시스템>_, XIF_<시스템>_ 중 시스템 이름 목록(SYS_NAMES)에 든 것과 RFC 잡(ERP)에서 뽑음
- 상자 숫자 = 이번 생성 실측 건수(운영 잡 그룹은 잡 이름과 호출 프로시저 이름 규칙으로 나눔, 규칙 = scp_flow.py JOB_GROUPS)
- 송신 외부 시스템 = 송신 잡 프로시저의 I/F 표(if_prc.csv 방향 S) 이름에서 뽑음: XIF_BPS_PROD_PSI_D_S, XIF_SCS_PACK_SHIP_PLAN_S, XIF_SCS_PROD_TARGET_S
- 엔진 → SSP = 엔진 SP 가 쓰는 SCP, DM 표를 SSP 화면이 읽는 연결(공통 마스터 제외) 8표: DM_PLN_MKT_FCST(DMF0045, SSP0027, SSP0046), DM_PLN_SHIPMENT_REQ(DMF0045, SSP0003, SSP0015, SSP0021, SSP0026, SSP0029, SSP0045, SSP0046, SSP0060), SCP_ANL_PRODUCTION_PLAN(DMF0045, SSP0021, SSP0046, SSP0060), SCP_ANL_SHIPMENT_PLAN_FG(SSP0030), SCP_ANL_SHIPMENT_PLAN_SEMI(SSP0030, SSP0045), SCP_ANL_TACT_TIME(SSP0008), SCP_ANL_WORKING_TIME(SSP0008), SSP_ANL_SHIP_REQ_P(SSP0015, SSP0026, SSP0029)

## 2. 업무 단계별 화면 수

| TO-BE 메뉴 그룹 | 업무 단계 | 화면 수 | 화면 |
|---|---|---|---|
| Supply Master | 1 기준정보 | 21 | SCP0006 Project Route, SCP0027 ProjectRoute(Electrode), SCP0048 ProjectRoute(Warranty), SCP0053 SCP BOM (Cell~Pack), SCP0097 SCP BOM(Elec), SCP0007 BOD, SCP0098 CAPA (Mobility IT), SCP0022 Formation, SCP0030 BOD ITEM, SCP0110 Demand Group Master, SCP0020 Tact Time(OSP), SCP0023 Outsourcing Capacity, SCP0019 Work Calendar(OSP), SCP0096 Shipment Working Day(OSP), SCP0001 Plant Site, SCP0041 Stock OSP, SCP0002 Line Master, SCP0080 Model Code Master, SCP0087 MDM Class Master, SCP0037 Operation LT, SCP0049 CAPA |
| Supply Plan | 3 계획 수립, 조회 | 11 | SCP0134 Plan Management, SCP0013 Production Plan Line, SCP0011 Production Plan, SCP0009 Shipment Plan FG, SCP0010 Shipment Plan SEMI, SCP0031 Global PSI, SCP0095 Global PSI Elec, SCP0100 Global PSI New, SCP0111 Integration PSI, SCP0024 Production Plan Fix, SCP0025 Shipment Plan Fix |
| OPT Plan | 3 계획 수립, 조회 | 13 | SCP0126 OPT CAPA, SCP0125 Workbench, SCP0120 Constraint Mgmt, SCP0124 Plan Group Dashboard, SCP0121 Plan Group Master, SCP0122 Plan Activity Mgmt, SCP0127 Precede/Safety Stock Day, SCP0128 Precede/Safety Stock Qty, SCP0129 Demand Exception, SCP0130 Scheduled Receipt Information, SCP0131 Sales Site Priority, SCP0132 Constraint Of Shipment Qty, SCP0133 Warehouse Capacity |
| Validation | 4 검증, 비교 | 2 | SCP0039 Master Validation, SCM0014 Intransit Inventory |
| Capa Plan | 3 계획 수립, 조회 | 6 | SCP0114 CAPA LineMaster, SCP0104 Line Assign, SCP0105 Speed Plan, SCP0106 Loss Plan, SCP0108 LOB Report, SCP0107 TEEP Report |
| Waterfall | 4 검증, 비교 | 3 | SCP0016 Shipment Plan FG Waterfall, SCP0017 Production Plan Waterfall, SCP0018 Shipment Plan Semi Waterfall |
| SCM Supply | 3 계획 수립, 조회 | 4 | SCP0055 Shipment(Allo) Report, SCP0084 Long-term stock, SCP0085 Ending Inventory, SCP0101 Inventory Trend |
| Shipping Master | 1 기준정보 | 3 | SCP0005 Distribution Route, SCP0028 Shipment Lot Size, SCP0033 Shipment Semi Dept Day |
| SupplyPopup | 팝업 | 1 | SCP0123 Plan ID Create Popup (SCP0123) |
| (TO-BE 메뉴 없음) | AS-IS 전용 | 63 | SCP0003 ProductionCapacity, SCP0004 SetupMatrix, SCP0008 ItemMaster, SCP0012 PSI, SCP0014 Problem_Report, SCP0015 PlanManagement, SCP0021 LossTime, SCP0026 DemandGrouping, SCP0029 ProductionPlanLine_SMALL, SCP0032 , SCP0034 PSI_Electrode, SCP0035 JigMaster, SCP0036 JigItem, SCP0038 GlobalPSI_small, SCP0040 CharacteristicCapacity, SCP0042 TactTime_Test, SCP0043 WOCreate, SCP0044 GlobalPSI_ESS, SCP0045 ShipmentRequest, SCP0046 ModelAllocation, SCP0047 KPI_Target, SCP0050 CAPA_PIC.UIL, SCP0051 ProductionPlanTarget, SCP0052 CAPA_Report.UIL, SCP0054 CAPA_Simulation.UIL, SCP0056 MPP_Result_Mgmt, SCP0057 ProductionPlanLine_JV, SCP0058 Shipment_Plan_FG_JV, SCP0059 Shipment_Plan_SEMI_JV, SCP0060 ProductionPlan_JV, SCP0061 ProductionPlanFix_JV, SCP0062 ShipmentPlanFix_JV, SCP0063 PSI_JV, SCP0064 GlobalPSI_JV, SCP0065 ProductionPlanTarget_JV, SCP0067 GlobalPSI, SCP0069 GlobalPSI_EE, SCP0070 DemandRTF_Balance, SCP0071 CAPA_Balance_Small, SCP0072 CAPA_Balance, SCP0073 CAPA_Balance_Electrode, SCP0074 PSI_RTF_Balance, SCP0075 Allo_Target, SCP0076 Production_Result_Check, SCP0077 Shipping_Result_Check, SCP0078 GSCM_VOC, SCP0079 RTF_Analysis_Report, SCP0081 ProductionPlanReport, SCP0083 DIOReport, SCP0090 Allo_Target_Request, SCP0091 INTRANSIT, SCP0092 RTF_ArcheivementRate, SCP0093 DIO_Trend_Report, SCP0094 GlobalPSI_Auto, SCP0099 Business_Plan_LongTerm, SCP0102 BOD_Validation_Report, SCP0103 MaterialVisibility, SCP0109 CAPA_Version, SCP0112 CellTraySimulation, SCP0113 LongTermStockMgmt, SCP0115 PolicyInvManagement, SCP0116 Global_PSI_Report_New_ESS, SCP0201 CAPA.UIL |

## 3. BATCH JOB 그룹별 건수

| 그룹 | Daily/Weekly | RealTime | Monthly | 합계 |
|---|---|---|---|---|
| A 외부 수신(RFC, I/F, DNM 적재) | 35 | 4 | 6 | 45 |
| B 기준정보 복사, 동기화 | 13 | 2 | 0 | 15 |
| C KPI, BI(유관부서 제공) | 8 | 0 | 0 | 8 |
| D 분석, PSI, 리포트 생성 | 35 | 16 | 1 | 52 |
| E 계획 버전, 엔진 실행 | 48 | 1 | 0 | 49 |
| F 송신 I/F(SCP → 외부) | 5 | 0 | 0 | 5 |
| G 알림, 감시(메일, SMS) | 1 | 2 | 0 | 3 |

## 4. 문서 목록

- [SCP_PROCESS_FLOW.md](SCP_PROCESS_FLOW.md) 업무 순서(주간 잡 시간표), 메뉴 구조, 화면 간 데이터 의존, 배치 → 화면 데이터 연결
- [SCP_ENGINE_FLOW.md](SCP_ENGINE_FLOW.md) 엔진 진입점(화면, 잡), 엔진 단계, 분기 조건, 엔진이 쓰는 표와 읽는 화면
- [SCP_BATCH_FLOW.md](SCP_BATCH_FLOW.md) 운영 잡 전체(주기, 시각, 호출 프로시저, TO-BE 스케줄러 상태, 클라우드 소요)
- [SCP_UI_FLOW.md](SCP_UI_FLOW.md) 화면별 버튼, 이벤트 → SP → 표, TO-BE 호출, 팝업, 배치 연결
- 근거 CSV: scp_screen_inventory.csv, scp_screen_sp_table.csv, scp_ui_actions.csv, scp_batch_inventory.csv, scp_batch_sp_table.csv, scp_engine_steps.csv, scp_screen_batch_links.csv, scp_crosscheck.csv

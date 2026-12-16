# SCP 화면 흐름 (2026-12-15 21:39 생성)

- AS-IS = 화면 소스(.cs)의 버튼, 이벤트에서 SP 까지 따라간 경로(Doc/asisfacts/screens/<ID>/flow.csv, 도달 못 한 코드 제외)
- TO-BE = 화면 코드 호출(Doc/tobefacts/screens/<ID>/endpoints.csv)과 시트별 프로시저(procedures_dts.csv, proc_meta.csv)
- 표 = SP 본문 쓰기(W), 읽기(R), 매트릭스 참조만(R?)

## 1. 화면 공통 동작(TO-BE)

```mermaid
sequenceDiagram
  participant U as 사용자
  participant UI as SCP 화면
  participant BE as BE call-proc
  participant DB as Oracle PKG_SCPxxxx
  U->>UI: 메뉴 열기
  UI->>BE: /admin/menu/<ID>/search-conditions, /column
  BE-->>UI: 조회조건, 컬럼 메타
  U->>UI: 조회조건 입력, Search
  UI->>BE: /<ID>/<sheet>/SEARCH/call-proc
  BE->>DB: P_<ID>_GET_*
  DB-->>UI: 결과 커서
  U->>UI: 편집, Save 또는 실행 버튼
  UI->>BE: /<ID>/<sheet>/SAVE 또는 EXECUTE/call-proc
  BE->>DB: P_<ID>_SAVE_* 또는 배치 프로시저
  DB-->>UI: RESULT_CODE, 메시지
```

## 2. 화면 목록

| 화면 | 이름 | TO-BE 메뉴 그룹 | 유형 | AS-IS 폴더 | AS-IS SP | AS-IS 동작 | TO-BE 호출 | TO-BE SP | 팝업 |
|---|---|---|---|---|---|---|---|---|---|
| [SCP0006](#scp0006) | Project Route | Supply Master | Main | Master | 14 | 6 | 11 | 4 | SCM0002, SCM0002, SCM0002, SCP0049 |
| [SCP0027](#scp0027) | ProjectRoute(Electrode) | Supply Master | Main | Master | 6 | 3 | 12 | 2 | SCM0002, SCM0002 |
| [SCP0048](#scp0048) | ProjectRoute(Warranty) | Supply Master | Main | Master | 10 | 7 | 10 | 2 | SCM0002, SCM0002 |
| [SCP0053](#scp0053) | SCP BOM (Cell~Pack) | Supply Master | Main | Master | 2 | 2 | 5 | 2 | - |
| [SCP0097](#scp0097) | SCP BOM(Elec) | Supply Master | Main | Master | 2 | 2 | 5 | 2 | - |
| [SCP0007](#scp0007) | BOD | Supply Master | Main | Master | 4 | 3 | 11 | 6 | SCP0007 |
| [SCP0098](#scp0098) | CAPA (Mobility IT) | Supply Master | Main | Master | 10 | 7 | 11 | 8 | - |
| [SCP0022](#scp0022) | Formation | Supply Master | Main | Master | 8 | 2 | 9 | 6 | SCM0002 |
| [SCP0030](#scp0030) | BOD ITEM | Supply Master | Main | Master | 8 | 2 | 8 | 6 | SCM0002, SCM0002, SCM0002 |
| [SCP0110](#scp0110) | Demand Group Master | Supply Master | Main | Master | 4 | 4 | 9 | 4 | - |
| [SCP0020](#scp0020) | Tact Time(OSP) | Supply Master | Main | Master | 11 | 4 | 10 | 7 | SCM0002 |
| [SCP0023](#scp0023) | Outsourcing Capacity | Supply Master | Main | Master | 5 | 4 | 5 | 3 | SCM0002 |
| [SCP0019](#scp0019) | Work Calendar(OSP) | Supply Master | Main | Master | 5 | 3 | 7 | 3 | - |
| [SCP0096](#scp0096) | Shipment Working Day(OSP) | Supply Master | Main | Master | 4 | 3 | 9 | 4 | - |
| [SCP0001](#scp0001) | Plant Site | Supply Master | Main | Master | 8 | 7 | 22 | 12 | SCM0002, SCM0002 |
| [SCP0041](#scp0041) | Stock OSP | Supply Master | Main | Master | 8 | 4 | 9 | 4 | SCM0002 |
| [SCP0002](#scp0002) | Line Master | Supply Master | Main | Master | 5 | 7 | 7 | 3 | SCM0002 |
| [SCP0080](#scp0080) | Model Code Master | Supply Master | Main | Master | 3 | 6 | 9 | 3 | - |
| [SCP0087](#scp0087) | MDM Class Master | Supply Master | Main | Master | 3 | 3 | 5 | 3 | - |
| [SCP0037](#scp0037) | Operation LT | Supply Master | Main | Master | 4 | 3 | 7 | 2 | SCM0002, SCM0002 |
| [SCP0049](#scp0049) | CAPA | Supply Master | Main | CAPA | 16 | 24 | 17 | 14 | FPC0095, SCM0002, SCP0049, SCP0049, SCP0049, SCP0049 |
| [SCP0134](#scp0134) | Plan Management | Supply Plan | Main | - | 0 | 0 | 6 | 3 | - |
| [SCP0013](#scp0013) | Production Plan Line | Supply Plan | Main | Analysis | 16 | 18 | 19 | 12 | SCM0002, SCM0002, SCM0002, SCM0002, SCP0013 |
| [SCP0011](#scp0011) | Production Plan | Supply Plan | Main | Analysis | 11 | 6 | 10 | 8 | SCM0002, SCM0002 |
| [SCP0009](#scp0009) | Shipment Plan FG | Supply Plan | Main | Analysis | 15 | 16 | 16 | 10 | SCM0002, SCM0002, SCM0002, SCM0002, SCM0002, SCM0002 |
| [SCP0010](#scp0010) | Shipment Plan SEMI | Supply Plan | Main | Analysis | 14 | 13 | 16 | 9 | SCM0002, SCM0002, SCM0002, SCM0002, SCM0002 |
| [SCP0031](#scp0031) | Global PSI | Supply Plan | Main | Analysis | 5 | 6 | 9 | 2 | SCM0002, SCM0002 |
| [SCP0095](#scp0095) | Global PSI Elec | Supply Plan | Main | Analysis | 4 | 4 | 8 | 2 | SCM0002 |
| [SCP0100](#scp0100) | Global PSI New | Supply Plan | Main | Report | 4 | 10 | 13 | 4 | - |
| [SCP0111](#scp0111) | Integration PSI | Supply Plan | Main | Analysis | 8 | 8 | 12 | 4 | SCM0002 |
| [SCP0024](#scp0024) | Production Plan Fix | Supply Plan | Main | Analysis | 10 | 7 | 8 | 2 | SCM0002 |
| [SCP0025](#scp0025) | Shipment Plan Fix | Supply Plan | Main | Analysis | 10 | 7 | 8 | 3 | SCM0002 |
| [SCP0126](#scp0126) | OPT CAPA | OPT Plan | Main | Master | 22 | 5 | 12 | 21 | - |
| [SCP0125](#scp0125) | Workbench | OPT Plan | Main | Master | 12 | 2 | 11 | 12 | - |
| [SCP0120](#scp0120) | Constraint Mgmt | OPT Plan | Main | Master | 7 | 4 | 9 | 4 | - |
| [SCP0124](#scp0124) | Plan Group Dashboard | OPT Plan | Main | Master | 2 | 2 | 5 | 3 | - |
| [SCP0121](#scp0121) | Plan Group Master | OPT Plan | Main | Master | 7 | 5 | 12 | 8 | - |
| [SCP0122](#scp0122) | Plan Activity Mgmt | OPT Plan | Main | Master | 3 | 2 | 6 | 3 | - |
| [SCP0127](#scp0127) | Precede/Safety Stock Day | OPT Plan | Main | Master | 3 | 3 | 9 | 5 | - |
| [SCP0128](#scp0128) | Precede/Safety Stock Qty | OPT Plan | Main | Master | 3 | 3 | 9 | 3 | - |
| [SCP0129](#scp0129) | Demand Exception | OPT Plan | Main | Master | 3 | 3 | 9 | 3 | - |
| [SCP0130](#scp0130) | Scheduled Receipt Information | OPT Plan | Main | Master | 5 | 4 | 12 | 7 | - |
| [SCP0131](#scp0131) | Sales Site Priority | OPT Plan | Main | Master | 3 | 3 | 7 | 2 | - |
| [SCP0132](#scp0132) | Constraint Of Shipment Qty | OPT Plan | Main | Master | 3 | 3 | 6 | 5 | - |
| [SCP0133](#scp0133) | Warehouse Capacity | OPT Plan | Main | Master | 5 | 4 | 12 | 9 | - |
| [SCP0039](#scp0039) | Master Validation | Validation | Main | Master | 3 | 3 | 6 | 16 | - |
| [SCM0014](#scm0014) | Intransit Inventory | Validation | Main | - | 5 | 0 | 8 | 2 | SCM0002, SCM0002 |
| [SCP0114](#scp0114) | CAPA LineMaster | Capa Plan | Main | Master | 4 | 8 | 9 | 2 | - |
| [SCP0104](#scp0104) | Line Assign | Capa Plan | Main | Master | 10 | 12 | 21 | 14 | - |
| [SCP0105](#scp0105) | Speed Plan | Capa Plan | Main | Master | 3 | 9 | 8 | 3 | - |
| [SCP0106](#scp0106) | Loss Plan | Capa Plan | Main | Master | 4 | 14 | 7 | 4 | - |
| [SCP0108](#scp0108) | LOB Report | Capa Plan | Main | Report | 3 | 7 | 6 | 7 | - |
| [SCP0107](#scp0107) | TEEP Report | Capa Plan | Main | Report | 4 | 8 | 7 | 4 | - |
| [SCP0016](#scp0016) | Shipment Plan FG Waterfall | Waterfall | Main | Analysis | 7 | 6 | 8 | 5 | SCM0002, SCM0002, SCM0002 |
| [SCP0017](#scp0017) | Production Plan Waterfall | Waterfall | Main | Analysis | 6 | 8 | 7 | 4 | SCM0002, SCM0002 |
| [SCP0018](#scp0018) | Shipment Plan Semi Waterfall | Waterfall | Main | Analysis | 6 | 4 | 8 | 3 | SCM0002, SCM0002 |
| [SCP0055](#scp0055) | Shipment(Allo) Report | SCM Supply | Main | Analysis | 8 | 3 | 7 | 3 | SCM0002 |
| [SCP0084](#scp0084) | Long-term stock | SCM Supply | Main | Report | 4 | 4 | 5 | 4 | - |
| [SCP0085](#scp0085) | Ending Inventory | SCM Supply | Main | Report | 3 | 6 | 7 | 4 | - |
| [SCP0101](#scp0101) | Inventory Trend | SCM Supply | Main | Report | 3 | 3 | 4 | 2 | - |
| [SCP0005](#scp0005) | Distribution Route | Shipping Master | Main | Master | 4 | 3 | 8 | 6 | - |
| [SCP0028](#scp0028) | Shipment Lot Size | Shipping Master | Main | Master | 6 | 6 | 8 | 4 | SCM0002, SCM0002 |
| [SCP0033](#scp0033) | Shipment Semi Dept Day | Shipping Master | Main | Master | 5 | 2 | 5 | 3 | SCM0002 |
| [SCP0123](#scp0123) | Plan ID Create Popup (SCP0123) | SupplyPopup | Popup | Master | 7 | 7 | 16 | 8 | - |
| [SCP0003](#scp0003) | ProductionCapacity | (TO-BE 메뉴 없음) | Main | Master | 4 | 10 | 0 | 0 | SCM0002, SCM0003 |
| [SCP0004](#scp0004) | SetupMatrix | (TO-BE 메뉴 없음) | Main | Master | 1 | 5 | 0 | 0 | - |
| [SCP0008](#scp0008) | ItemMaster | (TO-BE 메뉴 없음) | Main | Master | 1 | 1 | 0 | 0 | - |
| [SCP0012](#scp0012) | PSI | (TO-BE 메뉴 없음) | Main | Analysis | 9 | 2 | 0 | 0 | SCM0002 |
| [SCP0014](#scp0014) | Problem_Report | (TO-BE 메뉴 없음) | Main | Analysis | 9 | 3 | 0 | 0 | SCM0002, SCM0002, SCM0002 |
| [SCP0015](#scp0015) | PlanManagement | (TO-BE 메뉴 없음) | Main | Analysis | 7 | 5 | 0 | 0 | - |
| [SCP0021](#scp0021) | LossTime | (TO-BE 메뉴 없음) | Main | Master | 5 | 10 | 0 | 0 | - |
| [SCP0026](#scp0026) | DemandGrouping | (TO-BE 메뉴 없음) | Main | Master | 5 | 3 | 0 | 0 | SCM0002 |
| [SCP0029](#scp0029) | ProductionPlanLine_SMALL | (TO-BE 메뉴 없음) | Main | Analysis | 12 | 12 | 0 | 0 | SCM0002, SCM0002, SCM0002 |
| [SCP0032](#scp0032) |  | (TO-BE 메뉴 없음) | Main | - | 0 | 0 | 0 | 0 | - |
| [SCP0034](#scp0034) | PSI_Electrode | (TO-BE 메뉴 없음) | Main | Analysis | 5 | 2 | 0 | 0 | SCM0002 |
| [SCP0035](#scp0035) | JigMaster | (TO-BE 메뉴 없음) | Main | Master | 2 | 3 | 0 | 0 | - |
| [SCP0036](#scp0036) | JigItem | (TO-BE 메뉴 없음) | Main | Master | 5 | 3 | 0 | 0 | SCM0002, SCM0002, SCM0002 |
| [SCP0038](#scp0038) | GlobalPSI_small | (TO-BE 메뉴 없음) | Main | Analysis | 6 | 3 | 0 | 0 | SCM0002, SCM0002 |
| [SCP0040](#scp0040) | CharacteristicCapacity | (TO-BE 메뉴 없음) | Main | Master | 4 | 2 | 0 | 0 | SCM0002 |
| [SCP0042](#scp0042) | TactTime_Test | (TO-BE 메뉴 없음) | Main | Master | 7 | 7 | 0 | 0 | SCM0002 |
| [SCP0043](#scp0043) | WOCreate | (TO-BE 메뉴 없음) | Main | Master | 3 | 11 | 0 | 0 | - |
| [SCP0044](#scp0044) | GlobalPSI_ESS | (TO-BE 메뉴 없음) | Main | Analysis | 5 | 3 | 0 | 0 | SCM0002, SCM0002 |
| [SCP0045](#scp0045) | ShipmentRequest | (TO-BE 메뉴 없음) | Main | Analysis | 9 | 5 | 0 | 0 | SCM0002, SCM0002 |
| [SCP0046](#scp0046) | ModelAllocation | (TO-BE 메뉴 없음) | Main | Master | 9 | 5 | 0 | 0 | SCM0002 |
| [SCP0047](#scp0047) | KPI_Target | (TO-BE 메뉴 없음) | Main | Master | 3 | 3 | 0 | 0 | - |
| [SCP0050](#scp0050) | CAPA_PIC.UIL | (TO-BE 메뉴 없음) | Main | CAPA | 4 | 11 | 0 | 0 | - |
| [SCP0051](#scp0051) | ProductionPlanTarget | (TO-BE 메뉴 없음) | Main | Analysis | 7 | 5 | 0 | 0 | SCM0002 |
| [SCP0052](#scp0052) | CAPA_Report.UIL | (TO-BE 메뉴 없음) | Main | CAPA | 7 | 12 | 0 | 0 | - |
| [SCP0054](#scp0054) | CAPA_Simulation.UIL | (TO-BE 메뉴 없음) | Main | CAPA | 3 | 7 | 0 | 0 | - |
| [SCP0056](#scp0056) | MPP_Result_Mgmt | (TO-BE 메뉴 없음) | Main | Analysis | 3 | 8 | 0 | 0 | - |
| [SCP0057](#scp0057) | ProductionPlanLine_JV | (TO-BE 메뉴 없음) | Main | Analysis | 14 | 17 | 0 | 0 | SCM0002, SCM0002, SCM0002, SCM0002, SCP0013 |
| [SCP0058](#scp0058) | Shipment_Plan_FG_JV | (TO-BE 메뉴 없음) | Main | Analysis | 14 | 18 | 0 | 0 | SCM0002, SCM0002, SCM0002, SCM0002, SCM0002, SCM0002 |
| [SCP0059](#scp0059) | Shipment_Plan_SEMI_JV | (TO-BE 메뉴 없음) | Main | Analysis | 12 | 13 | 0 | 0 | SCM0002, SCM0002, SCM0002, SCM0002, SCM0002 |
| [SCP0060](#scp0060) | ProductionPlan_JV | (TO-BE 메뉴 없음) | Main | Analysis | 13 | 10 | 0 | 0 | SCM0002, SCM0002 |
| [SCP0061](#scp0061) | ProductionPlanFix_JV | (TO-BE 메뉴 없음) | Main | Analysis | 11 | 8 | 0 | 0 | SCM0002 |
| [SCP0062](#scp0062) | ShipmentPlanFix_JV | (TO-BE 메뉴 없음) | Main | Analysis | 10 | 7 | 0 | 0 | SCM0002 |
| [SCP0063](#scp0063) | PSI_JV | (TO-BE 메뉴 없음) | Main | Analysis | 11 | 6 | 0 | 0 | SCM0002 |
| [SCP0064](#scp0064) | GlobalPSI_JV | (TO-BE 메뉴 없음) | Main | Analysis | 7 | 8 | 0 | 0 | SCM0002, SCM0002 |
| [SCP0065](#scp0065) | ProductionPlanTarget_JV | (TO-BE 메뉴 없음) | Main | Analysis | 8 | 5 | 0 | 0 | SCM0002 |
| [SCP0067](#scp0067) | GlobalPSI | (TO-BE 메뉴 없음) | Main | Analysis | 7 | 4 | 0 | 0 | SCM0002, SCM0002 |
| [SCP0069](#scp0069) | GlobalPSI_EE | (TO-BE 메뉴 없음) | Main | Analysis | 7 | 5 | 0 | 0 | - |
| [SCP0070](#scp0070) | DemandRTF_Balance | (TO-BE 메뉴 없음) | Main | Report | 7 | 5 | 0 | 0 | - |
| [SCP0071](#scp0071) | CAPA_Balance_Small | (TO-BE 메뉴 없음) | Main | Report | 5 | 5 | 0 | 0 | - |
| [SCP0072](#scp0072) | CAPA_Balance | (TO-BE 메뉴 없음) | Main | Report | 5 | 5 | 0 | 0 | - |
| [SCP0073](#scp0073) | CAPA_Balance_Electrode | (TO-BE 메뉴 없음) | Main | Report | 5 | 6 | 0 | 0 | - |
| [SCP0074](#scp0074) | PSI_RTF_Balance | (TO-BE 메뉴 없음) | Main | Report | 7 | 5 | 0 | 0 | - |
| [SCP0075](#scp0075) | Allo_Target | (TO-BE 메뉴 없음) | Main | Analysis | 6 | 3 | 0 | 0 | SCM0002, SCM0002 |
| [SCP0076](#scp0076) | Production_Result_Check | (TO-BE 메뉴 없음) | Main | Report | 3 | 8 | 0 | 0 | - |
| [SCP0077](#scp0077) | Shipping_Result_Check | (TO-BE 메뉴 없음) | Main | Report | 5 | 6 | 0 | 0 | - |
| [SCP0078](#scp0078) | GSCM_VOC | (TO-BE 메뉴 없음) | Main | Report | 9 | 8 | 0 | 0 | - |
| [SCP0079](#scp0079) | RTF_Analysis_Report | (TO-BE 메뉴 없음) | Main | Report | 4 | 6 | 0 | 0 | - |
| [SCP0081](#scp0081) | ProductionPlanReport | (TO-BE 메뉴 없음) | Main | Report | 3 | 4 | 0 | 0 | - |
| [SCP0083](#scp0083) | DIOReport | (TO-BE 메뉴 없음) | Main | Report | 12 | 7 | 0 | 0 | - |
| [SCP0090](#scp0090) | Allo_Target_Request | (TO-BE 메뉴 없음) | Main | Analysis | 9 | 8 | 0 | 0 | SCM0002 |
| [SCP0091](#scp0091) | INTRANSIT | (TO-BE 메뉴 없음) | Main | Report | 4 | 4 | 0 | 0 | - |
| [SCP0092](#scp0092) | RTF_ArcheivementRate | (TO-BE 메뉴 없음) | Main | Report | 15 | 10 | 0 | 0 | - |
| [SCP0093](#scp0093) | DIO_Trend_Report | (TO-BE 메뉴 없음) | Main | Report | 9 | 10 | 0 | 0 | - |
| [SCP0094](#scp0094) | GlobalPSI_Auto | (TO-BE 메뉴 없음) | Main | Analysis | 6 | 8 | 0 | 0 | SCM0002, SCM0002 |
| [SCP0099](#scp0099) | Business_Plan_LongTerm | (TO-BE 메뉴 없음) | Main | Analysis | 14 | 12 | 0 | 0 | SCP0099, SCP0099, SCP0099, SCP0099 |
| [SCP0102](#scp0102) | BOD_Validation_Report | (TO-BE 메뉴 없음) | Main | Report | 4 | 7 | 0 | 0 | - |
| [SCP0103](#scp0103) | MaterialVisibility | (TO-BE 메뉴 없음) | Main | Analysis | 4 | 7 | 0 | 0 | SCM0002, SCP0103 |
| [SCP0109](#scp0109) | CAPA_Version | (TO-BE 메뉴 없음) | Main | Master | 1 | 2 | 0 | 0 | - |
| [SCP0112](#scp0112) | CellTraySimulation | (TO-BE 메뉴 없음) | Main | Report | 3 | 3 | 0 | 0 | - |
| [SCP0113](#scp0113) | LongTermStockMgmt | (TO-BE 메뉴 없음) | Main | Report | 19 | 14 | 0 | 0 | - |
| [SCP0115](#scp0115) | PolicyInvManagement | (TO-BE 메뉴 없음) | Main | Report | 4 | 4 | 0 | 0 | - |
| [SCP0116](#scp0116) | Global_PSI_Report_New_ESS | (TO-BE 메뉴 없음) | Main | Report | 4 | 10 | 0 | 0 | - |
| [SCP0201](#scp0201) | CAPA.UIL | (TO-BE 메뉴 없음) | Main | CAPA | 7 | 15 | 0 | 0 | - |

## 3. 화면별 흐름

### SCP0006

- 이름: AS-IS ProjectRoute, TO-BE Project Route(메뉴 SCP0006, 그룹 Supply Master, 경로 supply/supply-master/project-route, 사용 Y)
- 유형 Main, 팝업 SCM0002, SCM0002, SCM0002, SCP0049, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0005, SCP0011, SCP0022, SCP0028, SCP0039, SCP0048, SCP0084, SCP0101, SCP0106, SCP0107, SCP0111, SCP0122, SCP0126, SCP0127, SCP0128, SCP0132, SCP0133
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCM0002 3, COM0013 1, COM0005 1, SYS0004 1, SCP0049 1
- 쓰는 표 12, 읽는 표 29. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 3: DM_PLN_MKT_FCST, SCP_MST_FINAL_ITEM, SCP_MST_ITEM_GROUP_DETAIL. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0049

```mermaid
flowchart LR
  SCR["SCP0006"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("COMMONDATALIST [CODE=CALENDARMONTH]")]
  E0 --> P0
  P1[("COMMONDATALIST [CODE=PERIOD_ || PERIOD_DEFAULT]")]
  E0 --> P1
  P2[("YESORNO")]
  E0 --> P2
  P3[("COMMONDATALIST [CODE=PERIOD_{P:VALUE} || PERIOD_DEFAULT]")]
  E0 --> P3
  E1["event: spdMain.CellDoubleClick"]
  SCR --> E1
  P4[("SCP0006_GET_PROJECT_ROUTE_BOM_82<br/>W 0, R 8")]
  E1 --> P4
  P5[("SCP0006_GET_PROJECT_ROUTE_BOM<br/>W 0, R 9")]
  E1 --> P5
  E1 --> P0
  E2["event: spdBOM.CellDoubleClick"]
  SCR --> E2
  P6[("SCP0006_GET_PROJECT_ROUTE_PLANT<br/>W 0, R 3")]
  E2 --> P6
  E3["event: this.btnAllFind.Click"]
  SCR --> E3
  P7[("SCP0006_GET_PROJECT_ROUTE_SITE_82<br/>W 0, R 10")]
  E3 --> P7
  P8[("SCP0006_GET_PROJECT_ROUTE_SITE<br/>W 0, R 10")]
  E3 --> P8
  E4["button: FindButton"]
  SCR --> E4
  E4 --> P7
  E4 --> P8
  E5["button: SaveButton"]
  SCR --> E5
  E5 --> P6
  E5 --> P4
  E5 --> P5
  P9[("SCP0006_SAVE_PROJECT_ROUTE_PLANT<br/>W 4, R 5")]
  E5 --> P9
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > CreateSpread > InitSpread > SetCalendar | COMMONDATALIST [CODE=CALENDARMONTH] | 기타 | 419 |
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=PERIOD_ || PERIOD_DEFAULT] | 기타 | 257 |
| event | this.Load | Form_Load > InitControls | YESORNO | 기타 | 266 |
| event | this.Load | Form_Load > InitControls > SetChangedPeriod | COMMONDATALIST [CODE=PERIOD_{P:VALUE} || PERIOD_DEFAULT] | 기타 | 1112 |
| event | spdMain.CellDoubleClick | spdSite_CellDoubleClick > FindDataBOM > SetQueryInfoGetBOM > GetQueryInfoGetBOM | SCP0006_GET_PROJECT_ROUTE_BOM_82 | GET | 757 |
| event | spdMain.CellDoubleClick | spdSite_CellDoubleClick > FindDataBOM > SetQueryInfoGetBOM > GetQueryInfoGetBOM | SCP0006_GET_PROJECT_ROUTE_BOM | GET | 761 |
| event | spdMain.CellDoubleClick | spdSite_CellDoubleClick > InitSpread > SetCalendar | COMMONDATALIST [CODE=CALENDARMONTH] | 기타 | 419 |
| event | spdBOM.CellDoubleClick | spdBOM_CellDoubleClick > FindDataPlant > SetQueryInfoGetPlant > GetQueryInfoGetPlant | SCP0006_GET_PROJECT_ROUTE_PLANT | GET | 792 |
| event | this.btnAllFind.Click | btnAllFind_Click > FindButton > FindDataSite | SCP0006_GET_PROJECT_ROUTE_SITE_82 | GET | 726 |
| event | this.btnAllFind.Click | btnAllFind_Click > FindButton > FindDataSite | SCP0006_GET_PROJECT_ROUTE_SITE | GET | 730 |
| button | FindButton | FindButton > FindDataSite | SCP0006_GET_PROJECT_ROUTE_SITE_82 | GET | 726 |
| button | FindButton | FindButton > FindDataSite | SCP0006_GET_PROJECT_ROUTE_SITE | GET | 730 |
| button | SaveButton | SaveButton > SaveDataPlant > SaveData > SetQueryInfoGetPlant > GetQueryInfoGetPlant | SCP0006_GET_PROJECT_ROUTE_PLANT | GET | 792 |
| button | SaveButton | SaveButton > SaveDataPlant > SaveData > SetQueryInfoGetBOM > GetQueryInfoGetBOM | SCP0006_GET_PROJECT_ROUTE_BOM_82 | GET | 757 |
| button | SaveButton | SaveButton > SaveDataPlant > SaveData > SetQueryInfoGetBOM > GetQueryInfoGetBOM | SCP0006_GET_PROJECT_ROUTE_BOM | GET | 761 |
| button | SaveButton | SaveButton > SaveDataPlant > SaveData > SetQueryInfoSavePlant > GetQueryInfoSavePlant | SCP0006_SAVE_PROJECT_ROUTE_PLANT | SAVE | 823 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| http | mainList SEARCH | /SCM0002_PROJECT_ROUTE_LIST_SAVE/mainList/SEARCH/call-proc | ProjectRouteListSaveModal.tsx:124 |
| hook |   | (useTabComboQueries) | ProjectRouteForm.tsx:39 |
| hook |   | (useTabComboQueries) | ProjectRouteForm.tsx:46 |
| hook |   | (useTabComboQueries) | ProjectRouteForm.tsx:62 |
| hook |   | (useTabComboQueries) | ProjectRoute.tsx:101 |
| hook | site  | SCP0006/site//call-proc | ProjectRoute.tsx:106 |
| hook | bom  | SCP0006/bom//call-proc | ProjectRoute.tsx:113 |
| hook | plant  | SCP0006/plant//call-proc | ProjectRoute.tsx:120 |
| http |   | /admin/menu/SCP0006/column | useProjectRouteStore.ts:207 |
| http |   | /admin/menu/SCP0006/search-conditions | useProjectRouteStore.ts:225 |
| http | plant SAVE | /SCP0006/plant/SAVE/call-proc | projectRoute.plantSaveRequest.ts:70 |

- TO-BE SP: P_SCP0006_GET_PROJECT_ROUTE_BOM(bom:SEARCH), P_SCP0006_SAVE_PROJECT_ROUTE_PLANT(plant:SAVE), P_SCP0006_GET_PROJECT_ROUTE_PLANT(plant:SEARCH), P_SCP0006_GET_PROJECT_ROUTE_SITE(site:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| GET_DATE_RANGE_1MONTH | 기타 | - | - |
| SCP0049_GET_NEW_MODEL | GET | - | SCM_ITEM_LANE_M_SN, SCM_ITEM_M_SN, SCM_LINE_HIERARCHY_V_SN, SCM_MASTER_MANAGER_M_SN, SCM_MODEL_COMP_TEMP_SN, SCM_MST_BOM_ENG_SN, SCM_MST_ITEM_CLASS_M, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_SYS_CALENDAR_M, TH_UIS_CAL_SN |
| SCP0049_GET_SHEET_CALENDAR_POPUP | GET | - | SCM_SYS_CALENDAR_M |
| SCP0049_SAVE_MAIL_SEND_REQUEST | SAVE | SCM_CAPA_MAIL_SEND_H_SN | SCM_MASTER_MANAGER_M_SN, SCM_SYS_LOG_BATCH |
| SCP0049_SAVE_NEW_MODEL | SAVE | HIS_ITEM_LINE_ASSIGN_EXCEPT_M_SN, HIS_ITEM_LINE_ASSIGN_M_SN, HIS_TACT_TIME_EXCEPT_M_SN, HIS_TACT_TIME_M_SN, HIS_YIELD_EXCEPT_M_SN, HIS_YIELD_M_SN, SCM_ITEM_LANE_M_SN, SCM_MST_ITEM_LINE_ASSIGN_EXCEPT_SN, SCM_MST_ITEM_LINE_ASSIGN_SN | SCM_ITEM_M_SN, SCM_LINE_HIERARCHY_V_SN, SCM_MST_BOM_ENG_SN, SCM_MST_LINE_SN, SCM_MST_TACT_TIME_EXCEPT_SN, SCM_MST_TACT_TIME_SN, SCM_MST_YIELD_EXCEPT_SN, SCM_MST_YIELD_SN, SCM_SYS_CALENDAR_M, SCM_SYS_LOG_BATCH |
| SCP0006_GET_PROJECT_ROUTE_BOM_82 | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_BOM_ENG_SN, SCM_MST_BOM_SN_V, SCM_MST_FINAL_ITEM_V, SCM_MST_ITEM_SN, SCM_MST_SITE, SCM_MST_SITE_ITEM_PRIORITY, SCP_MST_ITEM_GROUP_DETAIL |
| SCP0006_GET_PROJECT_ROUTE_SITE_82 | GET | - | DM_PLN_MKT_FCST, DM_PLN_MKT_FCST_RESULT, SCM_MST_BOM_ENG_SN, SCM_MST_BOM_SN_V, SCM_MST_FINAL_ITEM_V, SCM_MST_ITEM_SN, SCM_MST_SITE, SCM_MST_SITE_ITEM_PRIORITY, SCM_SYS_CALENDAR_M, SCP_OPMZ_LOOKUP_MASTER_DETAIL |
| SCP0006_GET_PROJECT_ROUTE_BOM | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_BOM_ENG_SN, SCM_MST_BOM_SN_V, SCM_MST_FINAL_ITEM_V, SCM_MST_ITEM_SN, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_MST_SITE_ITEM_PRIORITY, SCP_MST_ITEM_GROUP_DETAIL |
| SCP0006_GET_PROJECT_ROUTE_PLANT | GET | - | SCM_LINE_HIERARCHY_V_SN, SCM_MST_ITEM_SN, SCM_MST_SITE_ITEM_PRIORITY |
| SCP0006_GET_PROJECT_ROUTE_SITE | GET | - | DM_PLN_MKT_FCST, DM_PLN_MKT_FCST_RESULT, SCM_MST_BOM_ENG_SN, SCM_MST_BOM_SN_V, SCM_MST_FINAL_ITEM_V, SCM_MST_ITEM_SN, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_MST_SITE_ITEM_PRIORITY, SCM_SYS_CALENDAR_M |
| SCP0006_SAVE_PROJECT_ROUTE_PLANT | SAVE | SCM_MST_SITE_ITEM, SCM_MST_SITE_ITEM_H, SCM_MST_SITE_ITEM_PRIORITY, SCM_MST_SITE_ITEM_PRIORITY_H | SCM_MST_BOM_ENG_SN, SCM_MST_BOM_SN_V, SCM_MST_FINAL_ITEM_V, SCM_MST_SITE, SCP_MST_FINAL_ITEM |

### SCP0027

- 이름: AS-IS ProjectRoute_Electrode, TO-BE ProjectRoute(Electrode)(메뉴 SCP0027, 그룹 Supply Master, 경로 supply/project-route-electrode, 사용 Y)
- 유형 Main, 팝업 SCM0002, SCM0002, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0048
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0048 20, SCM0002 1
- 쓰는 표 2, 읽는 표 15. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 3: SCP_ANL_PRODUCTION_PLAN, SCP_MST_FINAL_ITEM, SCP_MST_TACT_TIME

```mermaid
flowchart LR
  SCR["SCP0027"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("COMMONDATALIST [CODE=LOOKUPCOMMON]")]
  E0 --> P0
  P1[("COMMONDATALIST [CODE=PERIOD_ || PERIOD_DEFAULT]")]
  E0 --> P1
  P2[("YESORNO")]
  E0 --> P2
  P3[("COMMONDATALIST [CODE=PERIOD_{P:VALUE} || PERIOD_DEFAULT]")]
  E0 --> P3
  E1["button: FindButton"]
  SCR --> E1
  P4[("SCP0027_GET_PROJECTROUTE_ELECTRODE<br/>W 0, R 12")]
  E1 --> P4
  E2["button: SaveButton"]
  SCR --> E2
  P5[("SCP0027_SAVE_PROJECTROUTE_ELECTRODE<br/>W 4, R 1")]
  E2 --> P5
  E2 --> P4
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 289 |
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=PERIOD_ || PERIOD_DEFAULT] | 기타 | 294 |
| event | this.Load | Form_Load > InitControls | YESORNO | 기타 | 287 |
| event | this.Load | Form_Load > InitControls > SetChangedPeriod | COMMONDATALIST [CODE=PERIOD_{P:VALUE} || PERIOD_DEFAULT] | 기타 | 528 |
| button | FindButton | FindButton > FindData > FindDataMain | SCP0027_GET_PROJECTROUTE_ELECTRODE | GET | 500 |
| button | SaveButton | SaveButton > SaveData | SCP0027_SAVE_PROJECTROUTE_ELECTRODE | SAVE | 698 |
| button | SaveButton | SaveButton > SaveData > FindData > FindDataMain | SCP0027_GET_PROJECTROUTE_ELECTRODE | GET | 500 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | ProjectRouteElectrodeForm.tsx:43 |
| hook |   | (useTabComboQueries) | ProjectRouteElectrodeForm.tsx:60 |
| hook |   | (useTabLookupQueries) | ProjectRouteElectrodeForm.tsx:66 |
| hook |   | (useTabComboQueries) | ProjectRouteElectrodeForm.tsx:107 |
| hook |   | (useTabComboQueries) | ProjectRouteElectrodeGrid.tsx:119 |
| http |   | {?{comboId:COMBO.CELL_PLANT_SITE,mnuId:MENU_ID,sheetName:SHEETS.MAIN,divisionId:`'} | ProjectRouteElectrodeGrid.tsx:161 |
| hook |   | (useTabComboQueries) | ProjectRouteElectrode.tsx:66 |
| hook |   | (useTabLookupQueries) | ProjectRouteElectrode.tsx:81 |
| hook | Main  | SCP0027/Main//call-proc | ProjectRouteElectrode.tsx:104 |
| http |   | /admin/menu/SCP0027/column | useProjectRouteElectrodeStore.ts:104 |
| http |   | /admin/menu/SCP0027/search-conditions | useProjectRouteElectrodeStore.ts:115 |
| http | Main SAVE | /SCP0027/Main/SAVE/call-proc | projectRouteElectrode.saveRequest.ts:79 |

- TO-BE SP: P_SCP0027_SAVE_PROJECTROUTE_ELECTRODE(Main:SAVE), P_SCP0027_GET_PROJECTROUTE_ELECTRODE(Main:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ELECTRODE_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCP_MST_FINAL_ITEM |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| SCP0027_SAVE_PROJECTROUTE_ELECTRODE | SAVE | SCM_MST_SITE_ITEM, SCM_MST_SITE_ITEM_H, SCM_MST_SITE_ITEM_PRIORITY, SCM_MST_SITE_ITEM_PRIORITY_H | SCM_MST_SITE, SCM_SYS_LOG_BATCH |
| SCP0027_GET_PROJECTROUTE_ELECTRODE | GET | - | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_DIVISION, SCM_MST_LINE_OSP, SCM_MST_LINE_SN, SCM_MST_SITE, SCM_MST_SITE_ITEM_PRIORITY, SCP_ANL_PRODUCTION_PLAN, SCP_MST_FINAL_ITEM, SCP_MST_OUTSOURCING_CAPA, SCP_MST_TACT_TIME, SCP_MST_TACT_TIME_OSP |

### SCP0048

- 이름: AS-IS ProjectRoute_Warranty, TO-BE ProjectRoute(Warranty)(메뉴 SCP0048, 그룹 Supply Master, 경로 supply/project-route-warranty, 사용 Y)
- 유형 Main, 팝업 SCM0002, SCM0002, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0027
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0006 11, SCP0027 7, SCM0002 3, COM0008 3, COM0013 1, SCP0039 1, SCP0101 1, SCM0019 1
- 쓰는 표 2, 읽는 표 18. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 2: SCP_MST_FINAL_ITEM, SCP_MST_TACT_TIME

```mermaid
flowchart LR
  SCR["SCP0048"]
  E0["event: this.txtItemID.KeyDown"]
  SCR --> E0
  P0[("SCM0002_GET_ITEM_BY_DIVISION_POPUPEX<br/>W 0, R 8")]
  E0 --> P0
  P1[("DM0000_GET_COMMON_SPREAD_TITLE<br/>W 0, R 2")]
  E0 --> P1
  E1["event: this.clbDivision.SelectedIndexChanged"]
  SCR --> E1
  P2[("SCM0001_GET_SITE_BY_DIVISION<br/>W 0, R 1")]
  E1 --> P2
  E2["event: this.btnButtonList.UsrButtonList_Click_D"]
  SCR --> E2
  E2 --> P0
  E2 --> P1
  E3["event: this.Load"]
  SCR --> E3
  E3 --> P1
  P3[("COMMONDATALIST [CODE=LOOKUPCOMMON]")]
  E3 --> P3
  P4[("COMMONDATALIST [CODE=PERIOD_ || PERIOD_DEFAULT]")]
  E3 --> P4
  P5[("YESORNO")]
  E3 --> P5
  P6[("COMMONDATALIST [CODE=PERIOD_{P:VALUE} || PERIOD_DEFAULT]")]
  E3 --> P6
  P7[("COMMONDATALIST [CODE=PLANTSITEBYDIVISION]")]
  E3 --> P7
  E4["button: FindButton"]
  SCR --> E4
  E4 --> P0
  E4 --> P1
  P8[("SCP0048_GET_PROJECTROUTE_WARRANTY<br/>W 0, R 11")]
  E4 --> P8
  E5["event: clbDivision.SelectedIndexChanged"]
  SCR --> E5
  E5 --> P7
  E6["button: SaveButton"]
  SCR --> E6
  P9[("SCP0048_SAVE_PROJECTROUTE_WARRANTY<br/>W 4, R 0")]
  E6 --> P9
  E6 --> P8
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.txtItemID.KeyDown | txtItemID_KeyDown > FindButton > FindData | SCM0002_GET_ITEM_BY_DIVISION_POPUPEX | GET | 339 |
| event | this.txtItemID.KeyDown | txtItemID_KeyDown > FindButton > FindData > InitSpread > GetSpdTitle | DM0000_GET_COMMON_SPREAD_TITLE | GET | 422 |
| event | this.clbDivision.SelectedIndexChanged | clbDivision_SelectedIndexChanged > GetDivisionbyScmSite | SCM0001_GET_SITE_BY_DIVISION | GET | 515 |
| event | this.btnButtonList.UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected > FindData | SCM0002_GET_ITEM_BY_DIVISION_POPUPEX | GET | 339 |
| event | this.btnButtonList.UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected > FindData > InitSpread > GetSpdTitle | DM0000_GET_COMMON_SPREAD_TITLE | GET | 422 |
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | DM0000_GET_COMMON_SPREAD_TITLE | GET | 422 |
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 164 |
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=PERIOD_ || PERIOD_DEFAULT] | 기타 | 169 |
| event | this.Load | Form_Load > InitControls | YESORNO | 기타 | 162 |
| event | this.Load | Form_Load > InitControls > SetChangedPeriod | COMMONDATALIST [CODE=PERIOD_{P:VALUE} || PERIOD_DEFAULT] | 기타 | 427 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANTSITEBYDIVISION] | 기타 | 195 |
| button | FindButton | FindButton > FindData | SCM0002_GET_ITEM_BY_DIVISION_POPUPEX | GET | 339 |
| button | FindButton | FindButton > FindData > InitSpread > GetSpdTitle | DM0000_GET_COMMON_SPREAD_TITLE | GET | 422 |
| button | FindButton | FindButton > FindData | SCP0048_GET_PROJECTROUTE_WARRANTY | GET | 371 |
| event | clbDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANTSITEBYDIVISION] | 기타 | 195 |
| button | SaveButton | SaveButton > SaveData | SCP0048_SAVE_PROJECTROUTE_WARRANTY | SAVE | 598 |
| button | SaveButton | SaveButton > SaveData > FindData | SCP0048_GET_PROJECTROUTE_WARRANTY | GET | 371 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | ProjectRouteWarrantyForm.tsx:42 |
| hook |   | (useTabComboQueries) | ProjectRouteWarrantyForm.tsx:47 |
| hook |   | (useTabComboQueries) | ProjectRouteWarrantyForm.tsx:83 |
| hook |   | (useTabComboQueries) | ProjectRouteWarrantyForm.tsx:115 |
| hook |   | (useTabComboQueries) | ProjectRouteWarrantyGrid.tsx:119 |
| http |   | {?{comboId:COMBO.CELL_PLANT_SITE,mnuId:MENU_ID,sheetName:SHEETS.MAIN,divisionId:`'} | ProjectRouteWarrantyGrid.tsx:190 |
| hook | Main  | SCP0048/Main//call-proc | ProjectRouteWarranty.tsx:81 |
| http |   | /admin/menu/SCP0048/column | useProjectRouteWarrantyStore.ts:129 |
| http |   | /admin/menu/SCP0048/search-conditions | useProjectRouteWarrantyStore.ts:145 |
| http | Main SAVE | /SCP0048/Main/SAVE/call-proc | projectRouteWarranty.saveRequest.ts:80 |

- TO-BE SP: P_SCP0048_SAVE_PROJECTROUTE_WARRANTY(Main:SAVE), P_SCP0048_GET_PROJECTROUTE_WARRANTY(Main:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ELECTRODE_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCP_MST_FINAL_ITEM |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| SCP0048_GET_PROJECTROUTE_WARRANTY | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_LINE_OSP, SCM_MST_LINE_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_MST_SITE_ITEM_PRIORITY, SCP_MST_OUTSOURCING_CAPA, SCP_MST_TACT_TIME, SCP_MST_TACT_TIME_OSP |
| SCP0048_SAVE_PROJECTROUTE_WARRANTY | SAVE | SCM_MST_SITE_ITEM, SCM_MST_SITE_ITEM_H, SCM_MST_SITE_ITEM_PRIORITY, SCM_MST_SITE_ITEM_PRIORITY_H | - |
| DM0000_GET_COMMON_SPREAD_TITLE | GET | - | SCM_MST_SHEET_COLUMNS, SCM_MST_TITLESET_USER |
| SCM0002_GET_ITEM_BY_DIVISION_POPUPEX | GET | - | DM_MST_ITEM_SINGLE_V, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_DIVISION, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_MST_SSO_DEPT_INFO, SCM_MST_SSO_USER_INFO |
| SCM0001_GET_CUSTOMER_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0001_GET_TEAM_BY_DIVISION | GET | - | SCM_MST_SITE |

### SCP0053

- 이름: AS-IS SCPBOM, TO-BE SCP BOM (Cell~Pack)(메뉴 SCP0053, 그룹 Supply Master, 경로 supply/supply-master/scp-bom, 사용 Y)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0041, SCP0095, SCP0097, SCP0100, SCP0101, SCP0130, SCP0132
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): COM0013 2, SCP0037 1, SCP0025 1
- 쓰는 표 1, 읽는 표 6. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 0

```mermaid
flowchart LR
  SCR["SCP0053"]
  E0["button: FindButton"]
  SCR --> E0
  P0[("SCP0053_GET_SCP_BOM<br/>W 0, R 6")]
  E0 --> P0
  E1["button: SaveButton"]
  SCR --> E1
  P1[("SCP0053_SAVE_SCP_BOM<br/>W 2, R 0")]
  E1 --> P1
  E1 --> P0
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| button | FindButton | FindButton > Find_Data > FindData_Main | SCP0053_GET_SCP_BOM | GET | 387 |
| button | SaveButton | SaveButton > SaveData_Main | SCP0053_SAVE_SCP_BOM | SAVE | 496 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main | SCP0053_GET_SCP_BOM | GET | 387 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | ScpBomForm.tsx:53 |
| hook | SCP BOM  | SCP0053/SCP BOM//call-proc | ScpBom.tsx:63 |
| http |   | /admin/menu/SCP0053/column | useScpBomStore.ts:119 |
| http |   | /admin/menu/SCP0053/search-conditions | useScpBomStore.ts:153 |
| http | SCP BOM SAVE | /SCP0053/SCP BOM/SAVE/call-proc | scp-bom.save.ts:67 |

- TO-BE SP: P_SCP0053_SAVE_SCP_BOM(SCP BOM:SAVE), P_SCP0053_GET_SCP_BOM(SCP BOM:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0053_SAVE_SCP_BOM | SAVE | SCM_MST_ALTER_BOM, SCM_MST_ALTER_BOM_H | - |
| SCP0053_GET_SCP_BOM | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ALTER_BOM, SCM_MST_ALTER_BOM_MODEL, SCM_MST_BOM_ENG_SN, SCM_MST_BOM_SN, SCM_MST_ITEM_SN |

### SCP0097

- 이름: AS-IS SCP_BOM_Elec, TO-BE SCP BOM(Elec)(메뉴 SCP0097, 그룹 Supply Master, 경로 supply/scp-bom-elec, 사용 Y)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 Y
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0053 8, SCP0031 1
- 쓰는 표 1, 읽는 표 2. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCP_MST_BOM_ELEC. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0111, SCP0113, SCP0123

```mermaid
flowchart LR
  SCR["SCP0097"]
  E0["button: FindButton"]
  SCR --> E0
  P0[("SCP0097_GET_SCP_BOM_ELEC<br/>W 0, R 2")]
  E0 --> P0
  E1["button: SaveButton"]
  SCR --> E1
  P1[("SCP0097_SAVE_SCP_BOM_ELEC<br/>W 1, R 0")]
  E1 --> P1
  E1 --> P0
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| button | FindButton | FindButton > Find_Data > FindData_Main | SCP0097_GET_SCP_BOM_ELEC | GET | 307 |
| button | SaveButton | SaveButton > SaveData_Main | SCP0097_SAVE_SCP_BOM_ELEC | SAVE | 401 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main | SCP0097_GET_SCP_BOM_ELEC | GET | 307 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | ScpBomElecForm.tsx:44 |
| hook | SCP BOM Elec  | SCP0097/SCP BOM Elec//call-proc | ScpBomElec.tsx:53 |
| http |   | /admin/menu/SCP0097/column | useScpBomElecStore.ts:108 |
| http |   | /admin/menu/SCP0097/search-conditions | useScpBomElecStore.ts:139 |
| http | SCP BOM Elec SAVE | /SCP0097/SCP BOM Elec/SAVE/call-proc | scp-bom-elec.save.ts:58 |

- TO-BE SP: P_SCP0097_SAVE_SCP_BOM_ELEC(SCP BOM Elec:SAVE), P_SCP0097_GET_SCP_BOM_ELEC(SCP BOM Elec:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0097_GET_SCP_BOM_ELEC | GET | - | SCM_MST_ITEM_SN, SCP_MST_BOM_ELEC |
| SCP0097_SAVE_SCP_BOM_ELEC | SAVE | SCP_MST_BOM_ELEC | - |

### SCP0007

- 이름: AS-IS BOD, TO-BE BOD(메뉴 SCP0007, 그룹 Supply Master, 경로 supply/bod, 사용 Y)
- 유형 Main, 팝업 SCP0007, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCM0014, SCP0001, SCP0030
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0005 4, DMF0020 1, COM0001 1, SCP0001 1
- 쓰는 표 2, 읽는 표 8. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: DM_PLN_MKT_FCST. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0010, SCP0015, SCP0025, SCP0028, SCP0030, SCP0083, SCP0099, SCP0102, SCP0123

```mermaid
flowchart LR
  SCR["SCP0007"]
  E0["event: dsdm.Changed"]
  SCR --> E0
  P0[("SCP0007_GET_ROUTE_CNT<br/>W 0, R 1")]
  E0 --> P0
  E1["button: FindButton"]
  SCR --> E1
  P1[("SCP0007_GET_COUNTRY_CITY<br/>W 0, R 1")]
  E1 --> P1
  P2[("SCP0007_GET_BOD<br/>W 0, R 6")]
  E1 --> P2
  E2["button: SaveButton"]
  SCR --> E2
  P3[("SCP0007_SAVE_BOD<br/>W 3, R 4")]
  E2 --> P3
  E2 --> P2
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | dsdm.Changed | SpdMain_Changed > SetCityCode | SCP0007_GET_ROUTE_CNT | GET | 1448 |
| button | FindButton | FindButton > GetData_Country | SCP0007_GET_COUNTRY_CITY | GET | 626 |
| button | FindButton | FindButton > FindData_Main | SCP0007_GET_BOD | GET | 553 |
| button | SaveButton | SaveButton > SaveData_Main | SCP0007_SAVE_BOD | SAVE | 794 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main | SCP0007_GET_BOD | GET | 553 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook | bod  | SCP0007/bod//call-proc | Bod.tsx:56 |
| hook | countryCity  | SCP0007/countryCity//call-proc | Bod.tsx:88 |
| http | bod SAVE | /SCP0007/bod/SAVE/call-proc | Bod.tsx:119 |
| hook |   | (useTabComboQueries) | BodForm.tsx:37 |
| hook |   | (useTabComboQueries) | BodGrid.tsx:183 |
| callProc | routeCnt SEARCH | SCP0007/routeCnt/SEARCH/call-proc | BodGrid.tsx:393 |
| hook |   | (useTabComboQueries) | BodDistributionRoutePopup.tsx:62 |
| hook | route  | SCP0005/route//call-proc | BodDistributionRoutePopup.tsx:116 |
| http |   | /admin/menu/SCP0005/column | bodDistributionRoutePopupStore.ts:50 |
| http |   | /admin/menu/SCP0007/column | useBodStore.ts:99 |
| http |   | /admin/menu/SCP0007/search-conditions | useBodStore.ts:110 |

- TO-BE SP: SCP0007_GET_COUNTRY_CITY(countryCity), P_SCP0007_GET_COUNTRY_CITY(countryCity, countryCity:SEARCH), SCP0007_GET_ROUTE_CNT(routeCnt), P_SCP0007_GET_ROUTE_CNT(routeCnt, routeCnt:SEARCH), P_SCP0007_SAVE_BOD(bod:SAVE), P_SCP0007_GET_BOD(bod:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0007_GET_BOD | GET | - | DM_PLN_MKT_FCST, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_SITE, SCP_MST_BOD, SCP_MST_BOD_N_V, SCP_MST_DISTRIBUTION_ROUTE |
| SCP0007_GET_COUNTRY_CITY | GET | - | SCM_MST_SITE |
| SCP0007_GET_ROUTE_CNT | GET | - | SCP_MST_DISTRIBUTION_ROUTE |
| SCP0007_SAVE_BOD | SAVE | SCP_MST_BOD, SCP_MST_BOD_H, SCP_MST_BOD_ITEM | SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_SYS_LOG_BATCH, SCP_MST_DISTRIBUTION_ROUTE, SCP_MST_FINAL_ITEM_V |

### SCP0098

- 이름: AS-IS CAPAReprotSmall, TO-BE CAPA (Mobility IT)(메뉴 SCP0098, 그룹 Supply Master, 경로 supply/capa-mobility-it, 사용 Y)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0019, SCP0100, SCP0111
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): COM0008 2, COM0013 2, DMF0082 1, SSP0060 1, SCP0009 1
- 쓰는 표 2, 읽는 표 12. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 0. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0015

```mermaid
flowchart LR
  SCR["SCP0098"]
  E0["event: this.btnCopyData.Click"]
  SCR --> E0
  P0[("GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SCP0098_COPY_MONTH_WEEK]")]
  E0 --> P0
  P1[("SCP0098_COPY_MONTH_WEEK<br/>W 2, R 1")]
  E0 --> P1
  P2[("PR_SCM_SYS_LOG_BATCH<br/>W 0, R 0")]
  E0 --> P2
  P3[("SCP0098_GET_CAPA_MOBILITYIT<br/>W 0, R 10")]
  E0 --> P3
  P4[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P4
  E1["event: this.Load"]
  SCR --> E1
  P5[("SCM_SYS_GET_SPREAD_TITLE<br/>W 0, R 2")]
  E1 --> P5
  E1 --> P4
  P6[("SCM0001_GET_SCP_DAILY_PLAN_PERIOD<br/>W 0, R 1")]
  E1 --> P6
  P7[("SCM0001_GET_SCP_DAY_PERIOD<br/>W 0, R 1")]
  E1 --> P7
  P8[("COMMONDATALIST [CODE=LINEBYOPERATION]")]
  E1 --> P8
  P9[("COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION]")]
  E1 --> P9
  P10[("COMMONDATALIST [CODE=DATE_WEEKLY]")]
  E1 --> P10
  E2["event: this.cboBucketType.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P4
  E3["event: cboDivision.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P6
  E3 --> P8
  E3 --> P9
  E3 --> P10
  E4["event: this.btnMeasure.Click"]
  SCR --> E4
  E4 --> P4
  E5["button: FindButton"]
  SCR --> E5
  E5 --> P3
  E5 --> P4
  E6["button: SaveButton"]
  SCR --> E6
  P11[("SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE<br/>W 1, R 0")]
  E6 --> P11
  P12[("SCP0098_SAVE_SCP_CAPA<br/>W 1, R 0")]
  E6 --> P12
  P13[("SCP0098_SAVE_SCP_CAPA_WORK<br/>W 1, R 0")]
  E6 --> P13
  E6 --> P3
  E6 --> P4
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.btnCopyData.Click | btnCopyData_Click | GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SCP0098_COPY_MONTH_WEEK] | SAVE | 3762 |
| event | this.btnCopyData.Click | btnCopyData_Click | SCP0098_COPY_MONTH_WEEK | SAVE | 3762 |
| event | this.btnCopyData.Click | btnCopyData_Click > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 3336 |
| event | this.btnCopyData.Click | btnCopyData_Click > FindData_Main | SCP0098_GET_CAPA_MOBILITYIT | GET | 702 |
| event | this.btnCopyData.Click | btnCopyData_Click > FindData_Main > InitSpread > SetSpreadInit > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3040 |
| event | this.Load | Form_Load > GetSpdTitle2 | SCM_SYS_GET_SPREAD_TITLE | GET | 3363 |
| event | this.Load | Form_Load > CreateSpread > InitSpread > SetSpreadInit > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3040 |
| event | this.Load | Form_Load > InitControls > GetLastRange | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GET | 3075 |
| event | this.Load | Form_Load > InitControls > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 3095 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=LINEBYOPERATION] | 기타 | 1890 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 1874 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=DATE_WEEKLY] | 기타 | 1883 |
| event | this.cboBucketType.SelectedIndexChanged | cboBucketType_SelectedIndexChanged > InitSpread > SetSpreadInit > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3040 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > GetLastRange | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GET | 3075 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=LINEBYOPERATION] | 기타 | 1890 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 1874 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=DATE_WEEKLY] | 기타 | 1883 |
| event | this.btnMeasure.Click | BtnMeasure_Click > InitSpread > SetSpreadInit > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3040 |
| button | FindButton | FindButton > FindData_Main | SCP0098_GET_CAPA_MOBILITYIT | GET | 702 |
| button | FindButton | FindButton > FindData_Main > InitSpread > SetSpreadInit > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3040 |
| button | SaveButton | SaveButton > SaveDataFull | SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE | SAVE | 2219 |
| button | SaveButton | SaveButton > SaveDataFull | SCP0098_SAVE_SCP_CAPA | SAVE | 2275 |
| button | SaveButton | SaveButton > SaveDataFull | SCP0098_SAVE_SCP_CAPA_WORK | SAVE | 2332 |
| button | SaveButton | SaveButton > SaveDataFull > FindData_Main | SCP0098_GET_CAPA_MOBILITYIT | GET | 702 |
| button | SaveButton | SaveButton > SaveDataFull > FindData_Main > InitSpread > SetSpreadInit > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3040 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook | main  | SCP0098/main//call-proc | CapaMobilityIt.tsx:102 |
| hook | capaProductRate  | SCP0098/capaProductRate//call-proc | CapaMobilityIt.tsx:134 |
| hook | capaMonth  | SCP0098/capaMonth//call-proc | CapaMobilityIt.tsx:141 |
| hook | capaWork  | SCP0098/capaWork//call-proc | CapaMobilityIt.tsx:148 |
| http | copy SAVE | /SCP0098/copy/SAVE/call-proc | CapaMobilityIt.tsx:225 |
| hook |   | (useTabComboQueries) | CapaMobilityItForm.tsx:63 |
| hook |   | (useTabComboQueries) | CapaMobilityItForm.tsx:73 |
| http |   | /admin/menu/SCP0098/column | useCapaMobilityItStore.ts:135 |
| http |   | /admin/menu/SCP0098/measure | useCapaMobilityItStore.ts:153 |
| http |   | /admin/menu/SCP0098/search-conditions | useCapaMobilityItStore.ts:175 |
| http | titleSet SAVE | /SCP0098/titleSet/SAVE/call-proc | capa-mobility-it.api.ts:34 |

- TO-BE SP: P_SNAKE(capaMonth, capaProductRate, capaWork, copy, main, titleSet), P_GET_CAPA_MOBILITYIT(capaMonth, capaProductRate, capaWork, copy, main, main:SEARCH, titleSet), P_SAVE_SCP_CAPA_PRODUCT_RATE(capaMonth, capaProductRate, capaProductRate:SAVE, capaWork, copy, main, titleSet), P_SAVE_SCP_CAPA(capaMonth, capaMonth:SAVE, capaProductRate, capaWork, copy, main, titleSet), P_SAVE_SCP_CAPA_WORK(capaMonth, capaProductRate, capaWork, capaWork:SAVE, copy, main, titleSet), P_COPY_MONTH_WEEK(capaMonth, capaProductRate, capaWork, copy, copy:SAVE, main, titleSet), SCM0002_SET_TITLESET_POPUP(titleSet:SAVE), DMF0002_GET_TITLESET_POPUP(titleSet:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE | SAVE | SCP_MST_CAPA_WORK | - |
| SCP0098_COPY_MONTH_WEEK | SAVE | SCP_MST_CAPA, SCP_MST_CAPA_WORK | SCM_SYS_CALENDAR_M |
| SCP0098_SAVE_SCP_CAPA_WORK | SAVE | SCP_MST_CAPA_WORK | - |
| PR_SCM_SYS_LOG_BATCH | 기타 | - | - |
| SCP0098_SAVE_SCP_CAPA | SAVE | SCP_MST_CAPA | - |
| SCP0098_GET_CAPA_MOBILITYIT | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_ITEM_M_SN, SCM_LINE_HIERARCHY_V_SN, SCM_MST_FACTORY_SN, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_MST_SHEET_MEASURE, SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCP_MST_CAPA, SCP_MST_CAPA_WORK |
| SCM_SYS_GET_SPREAD_TITLE | GET | - | SCM_MST_SHEET_COLUMNS, SCM_MST_TITLESET_USER |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCM0001_GET_SCP_DAY_PERIOD | GET | - | SCM_SYS_CALENDAR_M |
| SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GET | - | SCM_MST_DIVISION |

### SCP0022

- 이름: AS-IS Formation, TO-BE Formation(메뉴 SCP0022, 그룹 Supply Master, 경로 supply/supply-master/formation, 사용 Y)
- 유형 Main, 팝업 SCM0002, AS-IS 소스 Y, TO-BE 소스 Y
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0006 3, DMF0004 1, SCP0125 1
- 쓰는 표 3, 읽는 표 13. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 2: SCP_MST_FINAL_ITEM, SCP_MST_FORMATION. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0015, SCP0111, SCP0113

```mermaid
flowchart LR
  SCR["SCP0022"]
  E0["button: FindButton"]
  SCR --> E0
  P0[("SCP0022_GET_FORMATION_EXCEPT_LT<br/>W 0, R 2")]
  E0 --> P0
  P1[("SCP0022_GET_FORMATION_EXCEPT<br/>W 0, R 2")]
  E0 --> P1
  P2[("SCP0022_GET_FORMATION<br/>W 0, R 8")]
  E0 --> P2
  E1["button: SaveButton"]
  SCR --> E1
  P3[("SCP0022_SAVE_FORMATION_EXCEPT_LT<br/>W 2, R 2")]
  E1 --> P3
  E1 --> P0
  P4[("SCP0022_SAVE_FORMATION_EXCEPT<br/>W 2, R 2")]
  E1 --> P4
  E1 --> P1
  P5[("SCP0022_SAVE_FORMATION<br/>W 2, R 2")]
  E1 --> P5
  E1 --> P2
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| button | FindButton | FindButton > FindData_ExceptLT | SCP0022_GET_FORMATION_EXCEPT_LT | GET | 1817 |
| button | FindButton | FindButton > FindData_Except | SCP0022_GET_FORMATION_EXCEPT | GET | 1767 |
| button | FindButton | FindButton > FindData_Main | SCP0022_GET_FORMATION | GET | 1690 |
| button | SaveButton | SaveButton > SaveExceptLT | SCP0022_SAVE_FORMATION_EXCEPT_LT | SAVE | 1097 |
| button | SaveButton | SaveButton > SaveExceptLT > FindData_ExceptLT | SCP0022_GET_FORMATION_EXCEPT_LT | GET | 1817 |
| button | SaveButton | SaveButton > SaveExcept | SCP0022_SAVE_FORMATION_EXCEPT | SAVE | 955 |
| button | SaveButton | SaveButton > SaveExcept > FindData_Except | SCP0022_GET_FORMATION_EXCEPT | GET | 1767 |
| button | SaveButton | SaveButton > SaveData_Main | SCP0022_SAVE_FORMATION | SAVE | 845 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main | SCP0022_GET_FORMATION | GET | 1690 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | FormationForm.tsx:29 |
| hook | formation  | SCP0022/formation//call-proc | Formation.tsx:148 |
| hook | except  | SCP0022/except//call-proc | Formation.tsx:155 |
| hook | exceptLt  | SCP0022/exceptLt//call-proc | Formation.tsx:162 |
| hook | formation  | SCP0022/formation//call-proc | Formation.tsx:170 |
| hook | except  | SCP0022/except//call-proc | Formation.tsx:175 |
| hook | exceptLt  | SCP0022/exceptLt//call-proc | Formation.tsx:181 |
| http |   | /admin/menu/SCP0022/column | useFormationStore.ts:91 |
| http |   | /admin/menu/SCP0022/search-conditions | useFormationStore.ts:109 |

- TO-BE SP: P_SCP0022_SAVE_FORMATION_EXCEPT(except:SAVE), P_SCP0022_GET_FORMATION_EXCEPT(except:SEARCH), P_SCP0022_SAVE_FORMATION_EXCEPT_LT(exceptLt:SAVE), P_SCP0022_GET_FORMATION_EXCEPT_LT(exceptLt:SEARCH), P_SCP0022_SAVE_FORMATION(formation:SAVE), P_SCP0022_GET_FORMATION(formation:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCP0022_GET_FORMATION | GET | - | SCM_MST_FINAL_ITEM_V, SCM_MST_ITEM_SN, SCM_MST_SITE_ITEM, SCM_MST_SITE_ITEM_PRIORITY, SCM_MST_SSO_USER_INFO, SCP_MST_FINAL_ITEM, SCP_MST_FORMATION, SSP_MST_MODEL_USER |
| SCP0022_GET_FORMATION_EXCEPT | GET | - | SCP_MST_FORMATION, SCP_MST_FORMATION_EXCEPT |
| SCP0022_GET_FORMATION_EXCEPT_LT | GET | - | SCP_MST_FORMATION, SCP_OPMZ_MST_FORMATION_EXCEPT_LT |
| SCP0022_SAVE_FORMATION_EXCEPT | SAVE | SCP_MST_FORMATION_EXCEPT, SCP_MST_FORMATION_EXCEPT_H | SCM_MST_PLANT_SN, SCM_MST_SITE, SCM_SYS_LOG_BATCH |
| SCP0022_SAVE_FORMATION_EXCEPT_LT | SAVE | SCP_OPMZ_MST_FORMATION_EXCEPT_LT, SCP_OPMZ_MST_FORMATION_EXCEPT_LT_H | SCM_MST_PLANT_SN, SCM_MST_SITE, SCM_SYS_LOG_BATCH |
| SCP0022_SAVE_FORMATION | SAVE | SCP_MST_FORMATION, SCP_MST_FORMATION_H | SCM_MST_PLANT_SN, SCM_MST_SITE |

### SCP0030

- 이름: AS-IS BOD_ITEM, TO-BE BOD ITEM(메뉴 SCP0030, 그룹 Supply Master, 경로 supply/supply-master/bod-item, 사용 Y)
- 유형 Main, 팝업 SCM0002, SCM0002, SCM0002, AS-IS 소스 Y, TO-BE 소스 Y
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0007 6, COM0013 3, SCP0130 1
- 쓰는 표 2, 읽는 표 14. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 2: SCP_MST_BOD_ITEM, SCP_MST_FINAL_ITEM. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0010, SCP0015, SCP0025, SCP0123

```mermaid
flowchart LR
  SCR["SCP0030"]
  E0["button: FindButton"]
  SCR --> E0
  P0[("SCP0030_GET_BOD_EXCLUDED_ITEM<br/>W 0, R 6")]
  E0 --> P0
  P1[("SCP0030_GET_BOD_ITEM<br/>W 0, R 6")]
  E0 --> P1
  E1["button: SaveButton"]
  SCR --> E1
  P2[("SCP0030_SAVE_BOD_EXCLUDED_ITEM<br/>W 1, R 0")]
  E1 --> P2
  E1 --> P0
  P3[("SCP0030_SAVE_BOD_ITEM<br/>W 2, R 0")]
  E1 --> P3
  E1 --> P1
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| button | FindButton | FindButton > FindData_Sub | SCP0030_GET_BOD_EXCLUDED_ITEM | GET | 771 |
| button | FindButton | FindButton > FindData_Main | SCP0030_GET_BOD_ITEM | GET | 674 |
| button | SaveButton | SaveButton > SaveData_Sub | SCP0030_SAVE_BOD_EXCLUDED_ITEM | SAVE | 1168 |
| button | SaveButton | SaveButton > SaveData_Sub > FindData_Sub | SCP0030_GET_BOD_EXCLUDED_ITEM | GET | 771 |
| button | SaveButton | SaveButton > SaveData_Main | SCP0030_SAVE_BOD_ITEM | SAVE | 987 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main | SCP0030_GET_BOD_ITEM | GET | 674 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook | bodItem  | SCP0030/bodItem//call-proc | BodItem.tsx:65 |
| hook | bodItemExcluded  | SCP0030/bodItemExcluded//call-proc | BodItem.tsx:72 |
| hook | bodItem  | SCP0030/bodItem//call-proc | BodItem.tsx:80 |
| hook | bodItemExcluded  | SCP0030/bodItemExcluded//call-proc | BodItem.tsx:85 |
| hook |   | (useTabComboQueries) | BodItemForm.tsx:44 |
| hook | bodPopup  | SCP0030/bodPopup//call-proc | GetBodItemModal.tsx:72 |
| http |   | /admin/menu/SCP0030/column | useBodItemStore.ts:133 |
| http |   | /admin/menu/SCP0030/search-conditions | useBodItemStore.ts:149 |

- TO-BE SP: P_SCP0030_(bodItem, bodItemExcluded, bodPopup, itemPopup), P_SCP0030_SAVE_BOD_ITEM(bodItem:SAVE), P_SCP0030_GET_BOD_ITEM(bodItem:SEARCH), P_SCP0030_SAVE_BOD_EXCLUDED_ITEM(bodItemExcluded:SAVE), P_SCP0030_GET_BOD_EXCLUDED_ITEM(bodItemExcluded:SEARCH), P_SCP0030_GET_BOD_POPUP(bodPopup:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| SCP0030_GET_BOD_EXCLUDED_ITEM | GET | - | SCM_MST_SITE, SCP_MST_BOD, SCP_MST_BOD_ITEM, SCP_MST_DISTRIBUTION_ROUTE, SCP_MST_FINAL_ITEM, SCP_OPMZ_BOD_EXCLUDED_ITEM |
| SCP0030_GET_BOD_ITEM | GET | - | SCM_MST_ITEM_SN, SCM_MST_SITE, SCP_MST_BOD, SCP_MST_BOD_ITEM, SCP_MST_BOD_N_V, SCP_MST_DISTRIBUTION_ROUTE |
| SCP0030_SAVE_BOD_EXCLUDED_ITEM | SAVE | SCP_OPMZ_BOD_EXCLUDED_ITEM | SCM_SYS_LOG_BATCH |
| SCP0030_SAVE_BOD_ITEM | SAVE | SCP_MST_BOD_ITEM, SCP_MST_BOD_ITEM_H | SCM_SYS_LOG_BATCH |
| SCP0130_GET_SEARCH_INFO | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCP_MST_FINAL_ITEM, SCP_OPMZ_PLAN_GR_M, SCP_OPMZ_VIRTUAL_BOM |

### SCP0110

- 이름: AS-IS GroupModelMapping, TO-BE Demand Group Master(메뉴 SCP0110, 그룹 Supply Master, 경로 supply/supply-master/demand-group-master, 사용 Y)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0111
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCM0002 2, COM0005 1, COM0008 1, COM0013 1, DMF0014 1
- 쓰는 표 2, 읽는 표 4. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 3: SCP_MST_FINAL_ITEM, SCP_MST_ITEM_GROUP, SCP_MST_ITEM_GROUP_DETAIL. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0006, SCP0015

```mermaid
flowchart LR
  SCR["SCP0110"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("COMMONDATALIST [CODE=LINEBYOPERATION]")]
  E0 --> P0
  P1[("COMMONDATALIST [CODE=LOOKUPCOMMON]")]
  E0 --> P1
  P2[("SCP0110_GET_MODEL_LIST<br/>W 0, R 4")]
  E0 --> P2
  E1["event: this.spdMain.CellDoubleClick"]
  SCR --> E1
  E1 --> P2
  E2["button: FindButton"]
  SCR --> E2
  P3[("SCP0110_GET_GROUP_MASTER<br/>W 0, R 1")]
  E2 --> P3
  E2 --> P2
  E3["button: SaveButton"]
  SCR --> E3
  P4[("SCP0110_SAVE_GROUP_MASTER<br/>W 2, R 0")]
  E3 --> P4
  P5[("SCP0110_SAVE_MODEL_LIST<br/>W 1, R 0")]
  E3 --> P5
  E3 --> P2
  E3 --> P3
  E3 --> P2
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > DefineProperty | COMMONDATALIST [CODE=LINEBYOPERATION] | 기타 | 152 |
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 201 |
| event | this.Load | Form_Load > InitControls > SetChangedControl > RefreshModelList | SCP0110_GET_MODEL_LIST | GET | 219 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_Sub | SCP0110_GET_MODEL_LIST | GET | 573 |
| button | FindButton | FindButton > FindData_Main_Sub | SCP0110_GET_GROUP_MASTER | GET | 397 |
| button | FindButton | FindButton > FindData_Main_Sub | SCP0110_GET_MODEL_LIST | GET | 434 |
| button | SaveButton | SaveButton > SaveData | SCP0110_SAVE_GROUP_MASTER | SAVE | 733 |
| button | SaveButton | SaveButton > SaveData | SCP0110_SAVE_MODEL_LIST | SAVE | 884 |
| button | SaveButton | SaveButton > SaveData > RefreshModelList | SCP0110_GET_MODEL_LIST | GET | 219 |
| button | SaveButton | SaveButton > SaveData > FindData_Main_Sub | SCP0110_GET_GROUP_MASTER | GET | 397 |
| button | SaveButton | SaveButton > SaveData > FindData_Main_Sub | SCP0110_GET_MODEL_LIST | GET | 434 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | DemandGroupMasterForm.tsx:44 |
| hook |   | (useTabComboQueries) | GroupMasterGrid.tsx:42 |
| hook |   | (useTabComboQueries) | ModelListGrid.tsx:49 |
| hook |   | (useTabComboQueries) | DemandGroupMaster.tsx:69 |
| hook | groupName  | SCP0110/groupName//call-proc | DemandGroupMaster.tsx:73 |
| hook | modelList  | SCP0110/modelList//call-proc | DemandGroupMaster.tsx:80 |
| http |   | /admin/menu/SCP0110/column | useDemandGroupMasterStore.ts:133 |
| http |   | /admin/menu/SCP0110/search-conditions | useDemandGroupMasterStore.ts:149 |
| http | groupName/modelList SAVE | /SCP0110/groupName/modelList/SAVE/call-proc | demand-group-master.save.ts:47 |

- TO-BE SP: P_SCP0110_SAVE_GROUP_MASTER(groupName:SAVE), P_SCP0110_GET_GROUP_MASTER(groupName:SEARCH), P_SCP0110_SAVE_MODEL_LIST(modelList:SAVE), P_SCP0110_GET_MODEL_LIST(modelList:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0110_SAVE_MODEL_LIST | SAVE | SCP_MST_ITEM_GROUP_DETAIL | - |
| SCP0110_GET_MODEL_LIST | GET | - | SCM_MST_PROJECT, SCP_MST_FINAL_ITEM, SCP_MST_ITEM_GROUP, SCP_MST_ITEM_GROUP_DETAIL |
| SCP0110_SAVE_GROUP_MASTER | SAVE | SCP_MST_ITEM_GROUP, SCP_MST_ITEM_GROUP_DETAIL | - |
| SCP0110_GET_GROUP_MASTER | GET | - | SCP_MST_ITEM_GROUP |

### SCP0020

- 이름: AS-IS TactTime, TO-BE Tact Time(OSP)(메뉴 SCP0020, 그룹 Supply Master, 경로 supply/supply-master/tact-time, 사용 Y)
- 유형 Main, 팝업 SCM0002, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0005, SCP0013, SCP0019, SCP0023, SCP0024, SCP0033, SCP0037, SCP0105, SCP0106, SCP0114, SCP0123, SCP0133
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): COM0013 2, SCM0002 1, COM0008 1
- 쓰는 표 4, 읽는 표 21. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 5: DM_PLN_MKT_FCST, SCP_MST_FINAL_ITEM, SCP_MST_TACT_TIME, SCP_MST_TACT_TIME_BIG, SCP_MST_TACT_TIME_EXCEPT. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0013, SCP0015, SCP0027, SCP0029, SCP0040, SCP0042, SCP0048, SCP0051, SCP0057, SCP0111, SCP0123

```mermaid
flowchart LR
  SCR["SCP0020"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("COMMONDATALIST [CODE=LOOKUPCOMMON]")]
  E0 --> P0
  P1[("YESORNO")]
  E0 --> P1
  P2[("COMMONDATALIST [CODE=LINEBYOPERATION]")]
  E0 --> P2
  E1["event: spdMain.CellDoubleClick"]
  SCR --> E1
  P3[("SCP0020_GET_TACT_TIME_EXCEPT_OSP<br/>W 0, R 3")]
  E1 --> P3
  P4[("SCP0020_GET_TACT_TIME_EXCEPT<br/>W 0, R 3")]
  E1 --> P4
  E2["button: FindButton"]
  SCR --> E2
  P5[("SCP0020_GET_TACT_TIME_OSP<br/>W 0, R 11")]
  E2 --> P5
  P6[("SCP0020_GET_TACT_TIME<br/>W 0, R 13")]
  E2 --> P6
  E2 --> P2
  E3["button: SaveButton"]
  SCR --> E3
  P7[("SCP0020_SAVE_TACT_TIME_EXCEPT_OSP<br/>W 2, R 0")]
  E3 --> P7
  E3 --> P3
  P8[("SCP0020_SAVE_TACT_TIME_EXCEPT<br/>W 2, R 0")]
  E3 --> P8
  E3 --> P4
  P9[("SCP0020_SAVE_TACT_TIME_OSP<br/>W 3, R 1")]
  E3 --> P9
  E3 --> P5
  P10[("SCP0020_SAVE_TACT_TIME<br/>W 4, R 0")]
  E3 --> P10
  E3 --> P6
  E3 --> P2
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 220 |
| event | this.Load | Form_Load > InitControls | YESORNO | 기타 | 218 |
| event | this.Load | Form_Load > DefineProperty | COMMONDATALIST [CODE=LINEBYOPERATION] | 기타 | 199 |
| event | spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_Except_Packer | SCP0020_GET_TACT_TIME_EXCEPT_OSP | GET | 1321 |
| event | spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_Except | SCP0020_GET_TACT_TIME_EXCEPT | GET | 1397 |
| button | FindButton | FindButton > Find_Data > Find_Packer | SCP0020_GET_TACT_TIME_OSP | GET | 980 |
| button | FindButton | FindButton > Find_Data > FindData_Main | SCP0020_GET_TACT_TIME | GET | 1067 |
| button | FindButton | FindButton > Find_Data > FindData_Main | COMMONDATALIST [CODE=LINEBYOPERATION] | 기타 | 1041 |
| button | SaveButton | SaveButton > SaveData_Except_Packer | SCP0020_SAVE_TACT_TIME_EXCEPT_OSP | SAVE | 2023 |
| button | SaveButton | SaveButton > SaveData_Except_Packer > FindData_Except_Packer | SCP0020_GET_TACT_TIME_EXCEPT_OSP | GET | 1321 |
| button | SaveButton | SaveButton > SaveData_Except | SCP0020_SAVE_TACT_TIME_EXCEPT | SAVE | 2227 |
| button | SaveButton | SaveButton > SaveData_Except > FindData_Except | SCP0020_GET_TACT_TIME_EXCEPT | GET | 1397 |
| button | SaveButton | SaveButton > SaveData_Packer | SCP0020_SAVE_TACT_TIME_OSP | SAVE | 1560 |
| button | SaveButton | SaveButton > SaveData_Packer > Find_Packer | SCP0020_GET_TACT_TIME_OSP | GET | 980 |
| button | SaveButton | SaveButton > SaveData_Main | SCP0020_SAVE_TACT_TIME | SAVE | 1797 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main | SCP0020_GET_TACT_TIME | GET | 1067 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main | COMMONDATALIST [CODE=LINEBYOPERATION] | 기타 | 1041 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | TactTimeForm.tsx:64 |
| hook |   | (useTabLookupQueries) | TactTimeForm.tsx:71 |
| hook | plant  | SCP0020/plant//call-proc | TactTime.tsx:69 |
| hook | packer  | SCP0020/packer//call-proc | TactTime.tsx:76 |
| hook | except  | SCP0020/except//call-proc | TactTime.tsx:83 |
| hook | plant  | SCP0020/plant//call-proc | TactTime.tsx:91 |
| hook | packer  | SCP0020/packer//call-proc | TactTime.tsx:96 |
| hook | except  | SCP0020/except//call-proc | TactTime.tsx:101 |
| http |   | /admin/menu/SCP0020/column | useTactTimeStore.ts:177 |
| http |   | /admin/menu/SCP0020/search-conditions | useTactTimeStore.ts:207 |

- TO-BE SP: P_SCP0020_SAVE_TACT_TIME_EXCEPT_OSP(except:SAVE), P_SCP0020_GET_TACT_TIME_EXCEPT_OSP(except:SEARCH), P_SCP0020_GET_ITEM_SEARCH(itemSearch:SEARCH), P_SCP0020_SAVE_TACT_TIME_OSP(packer:SAVE), P_SCP0020_GET_TACT_TIME_OSP(packer:SEARCH), P_SCP0020_SAVE_TACT_TIME(plant:SAVE), P_SCP0020_GET_TACT_TIME(plant:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| SCP0020_GET_TACT_TIME | GET | - | DM_PLN_MKT_FCST, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCM_MST_LINE_SN, SCM_MST_MODEL_FINAL_ITEM_BOM_V, SCM_MST_PLANT_SN, SCM_MST_SITE, SCM_MST_SITE_ITEM_PRIORITY, SCP_MST_FINAL_ITEM, SCP_MST_LOSS_TIME, SCP_MST_TACT_TIME, SCP_MST_TACT_TIME_BIG, SCP_MST_TACT_TIME_EXCEPT |
| SCP0020_GET_TACT_TIME_EXCEPT | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_MST_TACT_TIME, SCP_MST_TACT_TIME_EXCEPT |
| SCP0020_GET_TACT_TIME_EXCEPT_OSP | GET | - | SCM_MST_ITEM_SN, SCP_MST_TACT_TIME_EXCEPT_OSP, SCP_MST_TACT_TIME_OSP |
| SCP0020_GET_TACT_TIME_OSP | GET | - | DM_PLN_MKT_FCST, SCM_MST_BOM_SN_V, SCM_MST_ITEM_SN, SCM_MST_PLAN, SCM_MST_PLANT_SN, SCM_MST_SITE, SCM_MST_SITE_ITEM_PRIORITY, SCP_MST_FINAL_ITEM, SCP_MST_TACT_TIME_EXCEPT_OSP, SCP_MST_TACT_TIME_OSP, SCP_OPMZ_LOOKUP_MASTER_DETAIL |
| SCP0020_SAVE_TACT_TIME | SAVE | SCP_MST_TACT_TIME, SCP_MST_TACT_TIME_EXCEPT, SCP_MST_TACT_TIME_EXCEPT_H, SCP_MST_TACT_TIME_H | SCM_SYS_LOG_BATCH |
| SCP0020_SAVE_TACT_TIME_EXCEPT | SAVE | SCP_MST_TACT_TIME_EXCEPT, SCP_MST_TACT_TIME_EXCEPT_H | SCM_SYS_LOG_BATCH |
| SCP0020_SAVE_TACT_TIME_EXCEPT_OSP | SAVE | SCP_MST_TACT_TIME_EXCEPT_OSP, SCP_MST_TACT_TIME_EXCEPT_OSP_H | SCM_SYS_LOG_BATCH |
| SCP0020_SAVE_TACT_TIME_OSP | SAVE | SCP_MST_TACT_TIME_EXCEPT_OSP_H, SCP_MST_TACT_TIME_OSP, SCP_MST_TACT_TIME_OSP_H | SCM_SYS_LOG_BATCH, SCP_MST_TACT_TIME_EXCEPT_OSP |

### SCP0023

- 이름: AS-IS OutsourcingCapacity, TO-BE Outsourcing Capacity(메뉴 SCP0023, 그룹 Supply Master, 경로 supply/supply-master/outsourcing-capacity, 사용 Y)
- 유형 Main, 팝업 SCM0002, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0087
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0025 2, SCP0020 1, SCM0002 1
- 쓰는 표 1, 읽는 표 8. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 0. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0013, SCP0015, SCP0027, SCP0029, SCP0048, SCP0051, SCP0057

```mermaid
flowchart LR
  SCR["SCP0023"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("COMMONDATALIST [CODE=PLANTSITEBYDIVISIONOSP]")]
  E0 --> P0
  E1["event: cboDivision.SelectedIndexChanged"]
  SCR --> E1
  E1 --> P0
  E2["button: FindButton"]
  SCR --> E2
  P1[("SCP0023_GET_OUTSOURCING_CAPA<br/>W 0, R 5")]
  E2 --> P1
  E3["button: SaveButton"]
  SCR --> E3
  P2[("SCP0023_SAVE_OUTSOURCING_CAPA<br/>W 2, R 0")]
  E3 --> P2
  E3 --> P1
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANTSITEBYDIVISIONOSP] | 기타 | 328 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANTSITEBYDIVISIONOSP] | 기타 | 328 |
| button | FindButton | FindButton > FindData_Main | SCP0023_GET_OUTSOURCING_CAPA | GET | 365 |
| button | SaveButton | SaveButton > SaveData | SCP0023_SAVE_OUTSOURCING_CAPA | SAVE | 296 |
| button | SaveButton | SaveButton > SaveData > FindData_Main | SCP0023_GET_OUTSOURCING_CAPA | GET | 365 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | OutsourcingCapacityForm.tsx:50 |
| hook | main  | SCP0023/main//call-proc | OutsourcingCapacity.tsx:52 |
| hook | main  | SCP0023/main//call-proc | OutsourcingCapacity.tsx:59 |
| http |   | /admin/menu/SCP0023/column | useOutsourcingCapacityStore.ts:122 |
| http |   | /admin/menu/SCP0023/search-conditions | useOutsourcingCapacityStore.ts:151 |

- TO-BE SP: SCP0023_GET_OUTSOURCING_CAPA(main), P_SCP0023_SAVE_OUTSOURCING_CAPA(main:SAVE), P_SCP0023_GET_OUTSOURCING_CAPA(main:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| SCP0023_GET_OUTSOURCING_CAPA | GET | - | SCM_MST_ITEM_SN, SCM_MST_SITE, SCM_MST_SITE_ITEM_PRIORITY, SCM_MST_VENDOR, SCP_MST_OUTSOURCING_CAPA |
| SCP0023_SAVE_OUTSOURCING_CAPA | SAVE | SCP_MST_OUTSOURCING_CAPA, SCP_MST_OUTSOURCING_CAPA_H | SCM_SYS_LOG_BATCH |

### SCP0019

- 이름: AS-IS WorkingTime, TO-BE Work Calendar(OSP)(메뉴 SCP0019, 그룹 Supply Master, 경로 supply/supply-master/working-time, 사용 Y)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0096
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0096 7, DMF0014 7, DMF0021 2, DMF0044 1, SCM0008 1, SCP0020 1, SCP0025 1, DMF0048 1, SCP0098 1
- 쓰는 표 2, 읽는 표 7. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCP_MST_WORKING_TIME

```mermaid
flowchart LR
  SCR["SCP0019"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P0
  P1[("DM0003_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E0 --> P1
  E1["button: FindButton"]
  SCR --> E1
  P2[("SCP0019_GET_WORKING_TIME<br/>W 0, R 6")]
  E1 --> P2
  E1 --> P0
  E2["button: SaveButton"]
  SCR --> E2
  P3[("SCP0019_SAVE_WORKING_TIME_ROW<br/>W 3, R 0")]
  E2 --> P3
  E2 --> P3
  E2 --> P3
  E2 --> P2
  E2 --> P0
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1494 |
| event | this.Load | Form_Load > InitControls > GetBucketType | DM0003_GET_BUCKET_TYPE_CODE | GET | 574 |
| button | FindButton | FindButton > FindData_Main | SCP0019_GET_WORKING_TIME | GET | 713 |
| button | FindButton | FindButton > FindData_Main > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1494 |
| button | SaveButton | SaveButton > SaveData_Main | SCP0019_SAVE_WORKING_TIME_ROW | SAVE | 929 |
| button | SaveButton | SaveButton > SaveData_Main | SCP0019_SAVE_WORKING_TIME_ROW | SAVE | 930 |
| button | SaveButton | SaveButton > SaveData_Main | SCP0019_SAVE_WORKING_TIME_ROW | SAVE | 931 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main | SCP0019_GET_WORKING_TIME | GET | 713 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1494 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | WorkingTimeForm.tsx:48 |
| hook |   | (useTabLookupQueries) | WorkingTimeInputModal.tsx:41 |
| http |   | /admin/menu/SCP0019/column | useWorkingTimeStore.ts:150 |
| http |   | /admin/menu/SCP0019/search-conditions | useWorkingTimeStore.ts:175 |
| hook | Working Time  | SCP0019/Working Time//call-proc | WorkingTime.tsx:76 |
| hook | MonthPeriod  | SCP0019/MonthPeriod//call-proc | WorkingTime.tsx:94 |
| http | Working Time SAVE | /SCP0019/Working Time/SAVE/call-proc | WorkingTime.tsx:280 |

- TO-BE SP: P_SCM0001_GET_SCP_MONTH_PERIOD(MonthPeriod:SEARCH), P_SCP0019_SAVE_WORKING_TIME_ROW(Working Time:SAVE), P_SCP0019_GET_WORKING_TIME(Working Time:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0019_GET_WORKING_TIME | GET | - | SCM_MST_DIVISION, SCM_MST_LINE_OSP, SCM_MST_SITE, SCM_SYS_CALENDAR_M, SCP_MST_WORKING_TIME, SCP_MST_WORKING_TIME_DEFAULT |
| SCP0019_SAVE_WORKING_TIME_ROW | SAVE | SCP_MST_WORKING_TIME, SCP_MST_WORKING_TIME_DEFAULT, SCP_MST_WORKING_TIME_H | - |

### SCP0096

- 이름: AS-IS Shipment_Working_Day_OSP, TO-BE Shipment Working Day(OSP)(메뉴 SCP0096, 그룹 Supply Master, 경로 supply/supply-master/shipment-working-day-osp, 사용 Y)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0019
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0019 10, SCP0010 3, DMF0014 3, DMF0048 1, DMF0021 1, SCP0120 1, SSP0025 1, SCP0025 1
- 쓰는 표 2, 읽는 표 6. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCP_MST_SHIPMENT_WORKING_DAY_OSP. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0015

```mermaid
flowchart LR
  SCR["SCP0096"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P0
  P1[("DM0003_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E0 --> P1
  E1["button: FindButton"]
  SCR --> E1
  P2[("SCP0096_GET_SHIPMENT_WORKING_DAY_OSP<br/>W 0, R 5")]
  E1 --> P2
  E1 --> P0
  E2["button: SaveButton"]
  SCR --> E2
  P3[("SCP0096_SAVE_SHIPMENT_WORKING_DAY_OSP<br/>W 2, R 0")]
  E2 --> P3
  E2 --> P2
  E2 --> P0
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 831 |
| event | this.Load | Form_Load > InitControls > GetBucketType | DM0003_GET_BUCKET_TYPE_CODE | GET | 394 |
| button | FindButton | FindButton > FindData_Main | SCP0096_GET_SHIPMENT_WORKING_DAY_OSP | GET | 457 |
| button | FindButton | FindButton > FindData_Main > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 831 |
| button | SaveButton | SaveButton > SaveData_Main | SCP0096_SAVE_SHIPMENT_WORKING_DAY_OSP | SAVE | 608 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main | SCP0096_GET_SHIPMENT_WORKING_DAY_OSP | GET | 457 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 831 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | ShipmentWorkingDayOspForm.tsx:65 |
| hook | dayRange  | SCP0096/dayRange//call-proc | ShipmentWorkingDayOspForm.tsx:89 |
| hook |   | (useTabLookupQueries) | ShipmentWorkingDayOspInputModal.tsx:49 |
| hook |   | (useTabComboQueries) | ShipmentWorkingDayOspInputModal.tsx:50 |
| hook | Shipment Working Day OSP  | SCP0096/Shipment Working Day OSP//call-proc | ShipmentWorkingDayOsp.tsx:86 |
| hook | calendar  | SCP0096/calendar//call-proc | ShipmentWorkingDayOsp.tsx:96 |
| http | Shipment Working Day OSP SAVE | /SCP0096/Shipment Working Day OSP/SAVE/call-proc | ShipmentWorkingDayOsp.tsx:243 |
| http |   | /admin/menu/SCP0096/column | useShipmentWorkingDayOspStore.ts:140 |
| http |   | /admin/menu/SCP0096/search-conditions | useShipmentWorkingDayOspStore.ts:165 |

- TO-BE SP: P_SCP0096_SAVE_SHIPMENT_WORKING_DAY_OSP(Shipment Working Day OSP:SAVE), P_SCP0096_GET_SHIPMENT_WORKING_DAY_OSP(Shipment Working Day OSP:SEARCH), P_SCP0009_GET_SHEET_CALENDAR_3SPAN(calendar:SEARCH), P_SCM0001_GET_SCP_MONTH_PERIOD(dayRange:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0096_GET_SHIPMENT_WORKING_DAY_OSP | GET | - | SCM_MST_LINE_OSP, SCM_MST_SITE, SCM_SYS_CALENDAR_M, SCP_MST_SHIPMENT_WORKING_DAY_DEFAULT, SCP_MST_SHIPMENT_WORKING_DAY_OSP |
| SCP0096_SAVE_SHIPMENT_WORKING_DAY_OSP | SAVE | SCP_MST_SHIPMENT_WORKING_DAY_DEFAULT, SCP_MST_SHIPMENT_WORKING_DAY_OSP | - |
| DM0003_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |

### SCP0001

- 이름: AS-IS PlantSite, TO-BE Plant Site(메뉴 SCP0001, 그룹 Supply Master, 경로 supply/plant-site, 사용 Y)
- 유형 Main, 팝업 SCM0002, SCM0002, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0007, SCP0028, SCP0084, SCP0127, SCP0128, SCP0129
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0005 7, COM0001 3, COM0002 3, SCP0007 2, SCM0002 1
- 쓰는 표 5, 읽는 표 13. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 0. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0052, SCP0076, SCP0077, SCP0084, SCP0085, SCP0101, SCP0113

```mermaid
flowchart LR
  SCR["SCP0001"]
  E0["event: this.spdSub.ComboSelChange"]
  SCR --> E0
  P0[("COMMONDATALIST [CODE=SALESITEBYDIVISION]")]
  E0 --> P0
  E1["event: this.Load"]
  SCR --> E1
  P1[("YESORNO")]
  E1 --> P1
  E1 --> P1
  E2["event: this.spdMain.CellClick"]
  SCR --> E2
  P2[("COMMONDATALIST_SCP_ALL [CODE=LINK_PLANT_SITE_CODE]")]
  E2 --> P2
  E3["event: this.spdMain.CellDoubleClick"]
  SCR --> E3
  P3[("COMMONDATALIST [CODE=BUILDINGBYPLANT]")]
  E3 --> P3
  P4[("COMMONDATALIST [CODE=OPERATIONBYBUILDING]")]
  E3 --> P4
  P5[("COMMONDATALIST [CODE=STORAGEID]")]
  E3 --> P5
  P6[("COMMONDATALIST [CODE=LOCATION]")]
  E3 --> P6
  P7[("SCP0001_GET_LOCATION_OSP<br/>W 0, R 2")]
  E3 --> P7
  P8[("DM0004_GET_SALES_SITE_CUSTOMER_DATA<br/>W 0, R 3")]
  E3 --> P8
  P9[("SCP0001_GET_LOCATION<br/>W 0, R 4")]
  E3 --> P9
  E4["event: dsdm.Changed"]
  SCR --> E4
  E4 --> P0
  E5["button: FindButton"]
  SCR --> E5
  P10[("SCP0001_GET_PLANT_SITE<br/>W 0, R 5")]
  E5 --> P10
  E6["button: SaveButton"]
  SCR --> E6
  P11[("SCP0001_SAVE_PLANT_SITE<br/>W 3, R 2")]
  E6 --> P11
  P12[("SCP0001_SAVE_LOCATION<br/>W 2, R 0")]
  E6 --> P12
  P13[("SCP0001_SAVE_PLANT_SITE_CUSTOMER_DATA<br/>W 2, R 0")]
  E6 --> P13
  P14[("SCP0001_SAVE_LOCATION_OSP<br/>W 2, R 0")]
  E6 --> P14
  E6 --> P7
  E6 --> P8
  E6 --> P9
  E6 --> P10
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.spdSub.ComboSelChange | SpdSub_ComboSelChange | COMMONDATALIST [CODE=SALESITEBYDIVISION] | 기타 | 1923 |
| event | this.Load | Form_Load > InitControls | YESORNO | 기타 | 266 |
| event | this.Load | Form_Load > InitControls | YESORNO | 기타 | 267 |
| event | this.spdMain.CellClick | SpdMain_CellClick | COMMONDATALIST_SCP_ALL [CODE=LINK_PLANT_SITE_CODE] | 기타 | 1658 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick | COMMONDATALIST [CODE=BUILDINGBYPLANT] | 기타 | 1680 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick | COMMONDATALIST [CODE=OPERATIONBYBUILDING] | 기타 | 1695 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick | COMMONDATALIST [CODE=STORAGEID] | 기타 | 1691 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick | COMMONDATALIST [CODE=LOCATION] | 기타 | 1693 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_LocationOSP | SCP0001_GET_LOCATION_OSP | GET | 864 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_SubCustomer | DM0004_GET_SALES_SITE_CUSTOMER_DATA | GET | 803 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_Sub | SCP0001_GET_LOCATION | GET | 747 |
| event | dsdm.Changed | Dsdm_Changed | COMMONDATALIST [CODE=SALESITEBYDIVISION] | 기타 | 1596 |
| button | FindButton | FindButton > FindData_Main | SCP0001_GET_PLANT_SITE | GET | 652 |
| button | SaveButton | SaveButton > SaveData | SCP0001_SAVE_PLANT_SITE | SAVE | 1001 |
| button | SaveButton | SaveButton > SaveData | SCP0001_SAVE_LOCATION | SAVE | 1167 |
| button | SaveButton | SaveButton > SaveData | SCP0001_SAVE_PLANT_SITE_CUSTOMER_DATA | SAVE | 1294 |
| button | SaveButton | SaveButton > SaveData | SCP0001_SAVE_LOCATION_OSP | SAVE | 1383 |
| button | SaveButton | SaveButton > SaveData > FindData_LocationOSP | SCP0001_GET_LOCATION_OSP | GET | 864 |
| button | SaveButton | SaveButton > SaveData > FindData_SubCustomer | DM0004_GET_SALES_SITE_CUSTOMER_DATA | GET | 803 |
| button | SaveButton | SaveButton > SaveData > FindData_Sub | SCP0001_GET_LOCATION | GET | 747 |
| button | SaveButton | SaveButton > SaveData > FindData_Main | SCP0001_GET_PLANT_SITE | GET | 652 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook | customer  | COM0002/customer//call-proc | CityByCountryModal.tsx:56 |
| http |   | /admin/menu/COM0002/column | cityByCountryModalStore.ts:22 |
| hook | customer  | COM0002/customer//call-proc | CustomerModal.tsx:66 |
| http |   | /admin/menu/COM0002/column | customerModalStore.ts:24 |
| hook |   | (useTabComboQueries) | VendorModal.tsx:58 |
| hook | vendor  | SCP0001/vendor//call-proc | VendorModal.tsx:65 |
| http |   | /admin/menu/SCP0001/column | vendorModalStore.ts:23 |
| hook |   | (useTabComboQueries) | PlantSiteForm.tsx:35 |
| hook |   | (useTabComboQueries) | PlantSiteGrid.tsx:57 |
| hook |   | (useTabComboQueries) | PlantSiteLocationGrid.tsx:53 |
| hook |   | (useTabComboQueries) | PlantSite.tsx:74 |
| hook | site  | SCP0001/site//call-proc | PlantSite.tsx:80 |
| hook | location  | SCP0001/location//call-proc | PlantSite.tsx:87 |
| hook | customer  | SCP0001/customer//call-proc | PlantSite.tsx:94 |
| hook | locationOsp  | SCP0001/locationOsp//call-proc | PlantSite.tsx:101 |
| hook | site  | SCP0001/site//call-proc | PlantSite.tsx:109 |
| hook | location  | SCP0001/location//call-proc | PlantSite.tsx:114 |
| hook | customer  | SCP0001/customer//call-proc | PlantSite.tsx:119 |
| hook | locationOsp  | SCP0001/locationOsp//call-proc | PlantSite.tsx:124 |
| http |   | /admin/menu/SCP0001/column | usePlantSiteStore.ts:170 |
| http |   | /admin/menu/SCP0001/search-conditions | usePlantSiteStore.ts:188 |
| http | region SEARCH | COM0001/region/SEARCH/call-proc | plant-site.cityLookup.ts:33 |

- TO-BE SP: P_SCP0001_GET_(customer, location, locationOsp, site, vendor), P_SCP0001_SAVE_(customer, location, locationOsp, site, vendor), P_DATA(customer, location, locationOsp, site, vendor), P_SCM0002_GET_VENDOR_POPUP(vendor, vendor:SEARCH), P_SCP0001_SAVE_SITE_CUSTOMER(customer:SAVE), P_SCP0001_GET_SITE_CUSTOMER(customer:SEARCH), P_SCP0001_SAVE_LOCATION(location:SAVE), P_SCP0001_GET_LOCATION(location:SEARCH), P_SCP0001_SAVE_LOCATION_OSP(locationOsp:SAVE), P_SCP0001_GET_LOCATION_OSP(locationOsp:SEARCH), P_SCP0001_SAVE_PLANT_SITE(site:SAVE), P_SCP0001_GET_PLANT_SITE(site:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| DM0004_GET_SALES_SITE_CUSTOMER_DATA | GET | - | SCM_MST_CUSTOMER, SCM_MST_SITE, SCM_MST_SITE_CUSTOMER |
| SCP0001_GET_LOCATION | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_FACTORY_SN, SCM_MST_LOCATION, SCM_MST_OPERATION_SN |
| SCP0001_GET_LOCATION_OSP | GET | - | SCM_MST_OSP_SLOC, SCM_MST_SITE |
| SCP0001_GET_PLANT_SITE | GET | - | SCM_MST_DIVISION, SCM_MST_PLANT_SN, SCM_MST_SITE, SCM_MST_VENDOR, SCM_PLANT_M_SN |
| SCP0001_SAVE_LOCATION | SAVE | SCM_MST_LOCATION, SCM_MST_LOCATION_H | SCM_SYS_LOG_BATCH |
| SCP0001_SAVE_LOCATION_OSP | SAVE | SCM_MST_OSP_SLOC, SCM_MST_OSP_SLOC_H | SCM_SYS_LOG_BATCH |
| SCP0001_SAVE_PLANT_SITE | SAVE | SCM_MST_SITE, SCM_MST_SITE_H, SCM_PLANT_M_SN | SCM_MST_SITE_SN, SCM_MST_VENDOR, SCM_SYS_LOG_BATCH |
| SCP0001_SAVE_PLANT_SITE_CUSTOMER_DATA | SAVE | SCM_MST_SITE_CUSTOMER, SCM_MST_SITE_CUSTOMER_H | - |

### SCP0041

- 이름: AS-IS StockOSP, TO-BE Stock OSP(메뉴 SCP0041, 그룹 Supply Master, 경로 supply/supply-master/stock-osp, 사용 Y)
- 유형 Main, 팝업 SCM0002, AS-IS 소스 Y, TO-BE 소스 Y
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): DMF0074 2, SCP0005 2, SSP0023 1, SCP0053 1, DMF0082 1, COM0013 1, COM0008 1, SCP0025 1
- 쓰는 표 2, 읽는 표 8. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCM_DNM_STOCK_LOT_CONTROL. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0015, SCP0040

```mermaid
flowchart LR
  SCR["SCP0041"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("COMMONDATALIST [CODE=PERIOD_DEFAULT]")]
  E0 --> P0
  P1[("SCM0001_GET_LOOKUP_VALUES<br/>W 0, R 1")]
  E0 --> P1
  E1["event: spdMain.SheetTabClick"]
  SCR --> E1
  E1 --> P0
  E2["button: FindButton"]
  SCR --> E2
  P2[("SCP0041_GET_PACK_HOLD_STOCK<br/>W 0, R 2")]
  E2 --> P2
  P3[("SCP0041_GET_STOCK_OSP<br/>W 0, R 2")]
  E2 --> P3
  E3["button: SaveButton"]
  SCR --> E3
  P4[("SCP0041_SAVE_PACKER_HOLD_STOCK<br/>W 1, R 0")]
  E3 --> P4
  E3 --> P2
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > InitControls > setPeriod | COMMONDATALIST [CODE=PERIOD_DEFAULT] | 기타 | 549 |
| event | this.Load | Form_Load > InitControls > GetLookupData | SCM0001_GET_LOOKUP_VALUES | GET | 165 |
| event | spdMain.SheetTabClick | SpdMain_SheetTabClick > SetSelectMenu > setPeriod | COMMONDATALIST [CODE=PERIOD_DEFAULT] | 기타 | 549 |
| button | FindButton | FindButton > FindData_Pack | SCP0041_GET_PACK_HOLD_STOCK | GET | 740 |
| button | FindButton | FindButton > FindData_Main | SCP0041_GET_STOCK_OSP | GET | 662 |
| button | SaveButton | SaveButton > SaveDataPacker | SCP0041_SAVE_PACKER_HOLD_STOCK | SAVE | 469 |
| button | SaveButton | SaveButton > SaveDataPacker > FindData_Pack | SCP0041_GET_PACK_HOLD_STOCK | GET | 740 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| http |   | /SCP0041/{ADMIN_SHEET_NAME[SHEETS.OSP]}/UPLOAD/excel-upload | ExcelUploadModal.tsx:167 |
| hook |   | (useTabComboQueries) | StockOspForm.tsx:72 |
| hook |   | (useTabLookupQueries) | StockOspForm.tsx:81 |
| hook | Osp Stock  | SCP0041/Osp Stock//call-proc | StockOspPage.tsx:88 |
| hook | Pack Hold Stock  | SCP0041/Pack Hold Stock//call-proc | StockOspPage.tsx:95 |
| http | {ADMIN_SHEET_NAME[SHEETS.OSP]} UPLOAD_SAVE | /SCP0041/{ADMIN_SHEET_NAME[SHEETS.OSP]}/UPLOAD_SAVE/call-proc | StockOspPage.tsx:339 |
| http |   | /admin/menu/SCP0041/column | useStockOspStore.ts:151 |
| http |   | /admin/menu/SCP0041/search-conditions | useStockOspStore.ts:182 |
| http | Pack Hold Stock SAVE | /SCP0041/Pack Hold Stock/SAVE/call-proc | stock-osp.save.ts:66 |

- TO-BE SP: P_SCP0041_STOCK_OSP_EXCEL_UPLOAD(Osp Stock:FORM_DATA, Osp Stock:UPLOAD, Osp Stock:UPLOAD_SAVE), P_SCP0041_GET_STOCK_OSP(Osp Stock:SEARCH), P_SCP0041_SAVE_PACKER_HOLD_STOCK(Pack Hold Stock:SAVE), P_SCP0041_GET_PACK_HOLD_STOCK(Pack Hold Stock:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_LOOKUP_VALUES | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| SCP0040_SAVE_CHARACTERISTIC_CAPA | SAVE | SCP_MST_CHAR_CAPA, SCP_MST_CHAR_CAPA_H | SCM_SYS_LOG_BATCH |
| SCP0041_GET_PACK_HOLD_STOCK | GET | - | SCM_DNM_STOCK_LOT_CONTROL, SCM_MST_SITE |
| SCP0041_GET_STOCK_OSP | GET | - | SCM_DNM_STOCK_OSP, SCM_MST_SITE |
| SCP0041_SAVE_PACKER_HOLD_STOCK | SAVE | SCM_DNM_STOCK_LOT_CONTROL | - |

### SCP0002

- 이름: AS-IS LineMaster, TO-BE Line Master(메뉴 SCP0002, 그룹 Supply Master, 경로 supply/line-master, 사용 Y)
- 유형 Main, 팝업 SCM0002, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0121, SCP0128
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0114 1
- 쓰는 표 1, 읽는 표 6. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 0

```mermaid
flowchart LR
  SCR["SCP0002"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("YESORNO")]
  E0 --> P0
  P1[("COMMONDATALIST [CODE=LOCATIONGROUPBYCAPA]")]
  E0 --> P1
  E1["event: cboDivision.SelectedIndexChanged"]
  SCR --> E1
  E1 --> P1
  E2["event: clbPlantSite.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P1
  E3["event: clbBuilding.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P1
  E4["event: this.spdMain.ActiveSheetChanged"]
  SCR --> E4
  E4 --> P1
  E5["button: FindButton"]
  SCR --> E5
  P2[("SCP0002_GET_LINE_MASTER_OSP<br/>W 0, R 2")]
  E5 --> P2
  P3[("SCP0002_GET_LINE_MASTER<br/>W 0, R 4")]
  E5 --> P3
  E6["button: SaveButton"]
  SCR --> E6
  P4[("SCP0002_SAVE_LINE_MASTER_OSP<br/>W 2, R 0")]
  E6 --> P4
  E6 --> P2
  E6 --> P3
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > InitControls | YESORNO | 기타 | 146 |
| event | this.Load | Form_Load > InitControls > SetChangedControl > RefreshOperationByBuilding | COMMONDATALIST [CODE=LOCATIONGROUPBYCAPA] | 기타 | 166 |
| event | cboDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl > RefreshOperationByBuilding | COMMONDATALIST [CODE=LOCATIONGROUPBYCAPA] | 기타 | 166 |
| event | clbPlantSite.SelectedIndexChanged | ClbPlantSite_SelectedIndexChanged > RefreshOperationByBuilding | COMMONDATALIST [CODE=LOCATIONGROUPBYCAPA] | 기타 | 166 |
| event | clbBuilding.SelectedIndexChanged | ClbBuilding_SelectedIndexChanged > RefreshOperationByBuilding | COMMONDATALIST [CODE=LOCATIONGROUPBYCAPA] | 기타 | 166 |
| event | this.spdMain.ActiveSheetChanged | SpdMain_ActiveSheetChanged > SetChangedControl > RefreshOperationByBuilding | COMMONDATALIST [CODE=LOCATIONGROUPBYCAPA] | 기타 | 166 |
| button | FindButton | FindButton > Find_Data > Find_Packer | SCP0002_GET_LINE_MASTER_OSP | GET | 544 |
| button | FindButton | FindButton > Find_Data > FindData_Plant | SCP0002_GET_LINE_MASTER | GET | 468 |
| button | SaveButton | SaveButton > Save_Data | SCP0002_SAVE_LINE_MASTER_OSP | SAVE | 674 |
| button | SaveButton | SaveButton > Save_Data > Find_Data > Find_Packer | SCP0002_GET_LINE_MASTER_OSP | GET | 544 |
| button | SaveButton | SaveButton > Save_Data > Find_Data > FindData_Plant | SCP0002_GET_LINE_MASTER | GET | 468 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | LineMasterForm.tsx:55 |
| hook |   | (useTabComboQueries) | LineMasterMainGrid.tsx:66 |
| hook | Plant  | SCP0002/Plant//call-proc | LineMaster.tsx:53 |
| hook | Packer  | SCP0002/Packer//call-proc | LineMaster.tsx:60 |
| http |   | /admin/menu/SCP0002/column | useLineMasterStore.ts:183 |
| http |   | /admin/menu/SCP0002/search-conditions | useLineMasterStore.ts:213 |
| http | Packer SAVE | /SCP0002/Packer/SAVE/call-proc | line-master.api.ts:35 |

- TO-BE SP: P_SCP0002_SAVE_LINE_MASTER_OSP(Packer:SAVE), P_SCP0002_GET_LINE_MASTER_OSP(Packer:SEARCH), P_SCP0002_GET_LINE_MASTER(Plant:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0002_GET_FACTORY_BY_DIVISION_POPUP | GET | - | - |
| SCP0002_GET_LINE_MASTER | GET | - | SCM_MST_FACTORY_SN, SCM_MST_LINE_SN, SCM_MST_OPERATION_SN, SCM_MST_SITE |
| SCP0002_GET_LINE_MASTER_OSP | GET | - | SCM_MST_LINE_OSP, SCM_MST_SITE |
| SCP0002_SAVE_LINE_MASTER_OSP | SAVE | SCM_MST_LINE_OSP, SCM_MST_LINE_OSP_H | SCM_SYS_LOG_BATCH |

### SCP0080

- 이름: AS-IS GroupCodeManagement, TO-BE Model Code Master(메뉴 SCP0080, 그룹 Supply Master, 경로 supply/supply-master/group-code-management, 사용 Y)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 Y
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0050 8, COM0013 2, DMF0020 2, DMF0004 1, SCM0002 1
- 쓰는 표 1, 읽는 표 4. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCP_MST_CELL_PROD_ASSY_MAP. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0006, SCP0008, SCP0009, SCP0012, SCP0013, SCP0015, SCP0017, SCP0020, SCP0022, SCP0026, SCP0027, SCP0029, SCP0030, SCP0031, SCP0038, SCP0042, SCP0044, SCP0045, SCP0048, SCP0051, SCP0055, SCP0057, SCP0058, SCP0063, SCP0064, SCP0065, SCP0070, SCP0079, SCP0081, SCP0083, SCP0085, SCP0091, SCP0092, SCP0093, SCP0094, SCP0099, SCP0100, SCP0101, SCP0110, SCP0111, SCP0113, SCP0116, SCP0123, SCP0125, SCP0130, SCP0132, SCP0133

```mermaid
flowchart LR
  SCR["SCP0080"]
  E0["event: spd81.Change"]
  SCR --> E0
  P0[("SCP0050_GET_CAPA_PIC_USERINFO_POPUP<br/>W 0, R 2")]
  E0 --> P0
  E1["event: spd82.Change"]
  SCR --> E1
  E1 --> P0
  E2["event: spd40.Change"]
  SCR --> E2
  E2 --> P0
  E3["event: spdEtc.Change"]
  SCR --> E3
  E3 --> P0
  E4["button: FindButton"]
  SCR --> E4
  P1[("SCP0080_GET_GROUP_CODE_MANAGEMENT<br/>W 0, R 1")]
  E4 --> P1
  E5["button: SaveButton"]
  SCR --> E5
  E5 --> P1
  P2[("SCP0080_SAVE_GROUP_CODE_MANAGEMENT<br/>W 2, R 1")]
  E5 --> P2
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | spd81.Change | SpdMain_Change > CheckUser | SCP0050_GET_CAPA_PIC_USERINFO_POPUP | GET | 1754 |
| event | spd82.Change | SpdMain_Change > CheckUser | SCP0050_GET_CAPA_PIC_USERINFO_POPUP | GET | 1754 |
| event | spd40.Change | SpdMain_Change > CheckUser | SCP0050_GET_CAPA_PIC_USERINFO_POPUP | GET | 1754 |
| event | spdEtc.Change | SpdMain_Change > CheckUser | SCP0050_GET_CAPA_PIC_USERINFO_POPUP | GET | 1754 |
| button | FindButton | FindButton > FindData > FindDataMain > SetQueryInfoGet | SCP0080_GET_GROUP_CODE_MANAGEMENT | GET | 988 |
| button | SaveButton | SaveButton > SaveData_Main > SaveData > SetQueryInfoGet | SCP0080_GET_GROUP_CODE_MANAGEMENT | GET | 988 |
| button | SaveButton | SaveButton > SaveData_Main > SaveData > SetQueryInfoSave | SCP0080_SAVE_GROUP_CODE_MANAGEMENT | SAVE | 1063 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | GroupCodeManagementForm.tsx:61 |
| hook |   | (useTabComboQueries) | GroupCodeManagementForm.tsx:71 |
| hook |   | (useTabComboQueryResults) | GroupCodeRtfGubunModal.tsx:58 |
| hook | main  | SCP0080/main//call-proc | GroupCodeManagement.tsx:78 |
| http | main SAVE | /SCP0080/main/SAVE/call-proc | GroupCodeManagement.tsx:113 |
| http | main PIC_CHECK | /SCP0080/main/PIC_CHECK/call-proc | useGroupCodePicCheck.ts:26 |
| http |   | /admin/menu/SCP0080/column | useGroupCodeManagementStore.ts:66 |
| http |   | /admin/menu/SCP0080/column | useGroupCodeManagementStore.ts:133 |
| http |   | /admin/menu/SCP0080/search-conditions | useGroupCodeManagementStore.ts:152 |

- TO-BE SP: P_SCP0050_GET_CAPA_PIC_USERINFO_POPUP(main:PIC_CHECK), P_SCP0080_SAVE_GROUP_CODE_MANAGEMENT(main:SAVE), P_SCP0080_GET_GROUP_CODE_MANAGEMENT(main:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0050_GET_CAPA_PIC_USERINFO_POPUP | GET | - | SCM_MST_SSO_DEPT_INFO, SCM_MST_SSO_USER_INFO |
| SCP0080_SAVE_GROUP_CODE_MANAGEMENT | SAVE | SCP_MST_FINAL_ITEM, SCP_MST_FINAL_ITEM_H | SCP_MST_CELL_PROD_ASSY_MAP |
| SCP0080_GET_GROUP_CODE_MANAGEMENT | GET | - | SCM_MST_SHEET_COLUMNS |

### SCP0087

- 이름: AS-IS MDMClassMaster, TO-BE MDM Class Master(메뉴 SCP0087, 그룹 Supply Master, 경로 supply/supply-master/mdm-class-master, 사용 Y)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 Y
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0023 2
- 쓰는 표 1, 읽는 표 1. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 0

```mermaid
flowchart LR
  SCR["SCP0087"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("YESORNO")]
  E0 --> P0
  E1["button: FindButton"]
  SCR --> E1
  P1[("SCP0087_GET_MDM_CLASS_MASTER<br/>W 1, R 1")]
  E1 --> P1
  E2["button: SaveButton"]
  SCR --> E2
  P2[("GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEMDMCLASSMASTER]")]
  E2 --> P2
  P3[("SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET<br/>W 1, R 0")]
  E2 --> P3
  E2 --> P1
  P4[("PR_SCM_SYS_LOG_BATCH<br/>W 0, R 0")]
  E2 --> P4
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > InitControls | YESORNO | 기타 | 113 |
| button | FindButton | FindButton > FindData_Main | SCP0087_GET_MDM_CLASS_MASTER | GET | 216 |
| button | SaveButton | SaveButton > SaveData_Main | GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEMDMCLASSMASTER] | 기타 | 330 |
| button | SaveButton | SaveButton > SaveData_Main | SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET | SAVE | 330 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main | SCP0087_GET_MDM_CLASS_MASTER | GET | 216 |
| button | SaveButton | SaveButton > SaveData_Main > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 395 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | MdmClassMasterForm.tsx:33 |
| hook | main  | SCP0087/main//call-proc | MdmClassMaster.tsx:52 |
| hook | main  | SCP0087/main//call-proc | MdmClassMaster.tsx:59 |
| http |   | /admin/menu/SCP0087/column | useMdmClassMasterStore.ts:98 |
| http |   | /admin/menu/SCP0087/search-conditions | useMdmClassMasterStore.ts:129 |

- TO-BE SP: SCP0087_GET_MDM_CLASS_MASTER(main), P_SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET(main:SAVE), P_SCP0087_GET_MDM_CLASS_MASTER(main:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0087_GET_MDM_CLASS_MASTER | GET | SCM_MST_ITEM_CLASS_M | SCM_MST_ITEM_CLASS_SN |
| SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET | SAVE | SCM_MST_ITEM_CLASS_M | - |
| PR_SCM_SYS_LOG_BATCH | 기타 | - | - |

### SCP0037

- 이름: AS-IS OperationLT, TO-BE Operation LT(메뉴 SCP0037, 그룹 Supply Master, 경로 supply/operation-lt, 사용 Y)
- 유형 Main, 팝업 SCM0002, SCM0002, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0053, SCP0131
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): COM0013 3, COM0014 2, COM0008 2, SCP0020 2, SCP0042 2, SCP0031 1, SCP0100 1, SCP0025 1
- 쓰는 표 1, 읽는 표 7. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 0. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0015, SCP0083, SCP0095, SCP0123

```mermaid
flowchart LR
  SCR["SCP0037"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("YESORNO")]
  E0 --> P0
  E1["button: FindButton"]
  SCR --> E1
  P1[("SCP0037_GET_OPERATION_LT<br/>W 0, R 4")]
  E1 --> P1
  E2["button: SaveButton"]
  SCR --> E2
  P2[("SCP0037_SAVE_OPERATION_LT<br/>W 2, R 1")]
  E2 --> P2
  E2 --> P1
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > InitControls | YESORNO | 기타 | 178 |
| button | FindButton | FindButton > FindData | SCP0037_GET_OPERATION_LT | GET | 338 |
| button | SaveButton | SaveButton > SaveData | SCP0037_SAVE_OPERATION_LT | SAVE | 476 |
| button | SaveButton | SaveButton > SaveData > FindData | SCP0037_GET_OPERATION_LT | GET | 338 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | OperationLTForm.tsx:53 |
| hook |   | (useTabLookupQueries) | OperationLTForm.tsx:56 |
| hook |   | (useTabComboQueries) | OperationLTGrid.tsx:78 |
| hook | main  | SCP0037/main//call-proc | OperationLT.tsx:71 |
| hook | main  | SCP0037/main//call-proc | OperationLT.tsx:78 |
| http |   | /admin/menu/SCP0037/column | useOperationLTStore.ts:114 |
| http |   | /admin/menu/SCP0037/search-conditions | useOperationLTStore.ts:144 |

- TO-BE SP: P_SCP0037_SAVE_OPERATION_LT(main:SAVE), P_SCP0037_GET_OPERATION_LT(main:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCP0037_GET_OPERATION_LT | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCM_MST_SITE_ITEM, SCP_MST_OPERATION_LT |
| SCP0037_SAVE_OPERATION_LT | SAVE | SCP_MST_OPERATION_LT, SCP_MST_OPERATION_LT_H | SCM_MST_SITE_ITEM_PRIORITY, SCM_SYS_LOG_BATCH |

### SCP0049

- 이름: AS-IS CAPA.UIL, TO-BE CAPA(메뉴 SCP0049, 그룹 Supply Master, 경로 supply/supply-master/capa, 사용 Y)
- 유형 Main, 팝업 FPC0095, SCM0002, SCP0049, SCP0049, SCP0049, SCP0049, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0006, SCP0111
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SYS0011 1, SCM0002 1
- 쓰는 표 29, 읽는 표 48. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 10: SCM_ITEM_LINE_ASSIGN_VER_H_SN, SCM_LINE_ASSIGN_EXCT_VER_H_SN, SCM_LOSS_VER_H_SN, SCM_MASTER_MANAGER_VER_H_SN, SCM_MASTER_VERSION_INFO_H_SN, SCM_TACT_TIME_EXCT_VER_H_SN, SCM_TACT_TIME_VER_H_SN, SCM_WORK_CAL_VER_H_SN, SCM_YIELD_EXCT_VER_H_SN, SCM_YIELD_VER_H_SN. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0006, SCP0015, SCP0050, SCP0052, SCP0054, SCP0201

```mermaid
flowchart LR
  SCR["SCP0049"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0049_GET_SHEET_CALENDAR<br/>W 0, R 1")]
  E0 --> P0
  E0 --> P0
  P1[("SCP0049_GET_SHEET_USER_TITLE<br/>W 0, R 2")]
  E0 --> P1
  E0 --> P1
  P2[("COMMONDATALIST [CODE=OPERATIONBYLINE]")]
  E0 --> P2
  E0 --> P2
  P3[("PR_UI_FP01886_AUTHORITY_REQUEST<br/>W 0, R 0")]
  E0 --> P3
  P4[("COMMONDATALIST [CODE=LOCATIONGROUPBYCAPA]")]
  E0 --> P4
  P5[("UP_FX_GETREQAUTHMYLISTADDED<br/>W 0, R 4")]
  E0 --> P5
  P6[("SCP0049_GET_DAY_RANGE<br/>W 0, R 2")]
  E0 --> P6
  E0 --> P6
  P7[("GENERALEXECUTEQUERY [BATCHID=OPERATIONBYSHOP]")]
  E0 --> P7
  P8[("FP\COMMON\BIGFILTER_FP#OPERATIONBYSHOP")]
  E0 --> P8
  P9[("GENERALEXECUTEQUERY [BATCHID=LINEBYSHOP]")]
  E0 --> P9
  P10[("FP\COMMON\BIGFILTER#LINEBYSHOP")]
  E0 --> P10
  P11[("GENERALEXECUTEQUERY [BATCHID=LIST_RELEASE_BUILDING]")]
  E0 --> P11
  P12[("FP\COMMON\BIGFILTER_FP#LIST_RELEASE_BUILDING")]
  E0 --> P12
  E0 --> P7
  E0 --> P8
  E0 --> P9
  E0 --> P10
  E0 --> P11
  E0 --> P12
  E0 --> P2
  P13[("GENERALEXECUTEQUERY [BATCHID=MYDIVISION]")]
  E0 --> P13
  P14[("SCM\COMMON\BIGFILTER#MYDIVISION")]
  E0 --> P14
  P15[("SCP0049_GET_SHEET_CALENDAR_POPUP<br/>W 0, R 1")]
  E0 --> P15
  P16[("COMMONDATALIST [CODE=MYDIVISION]")]
  E0 --> P16
  E0 --> P2
  E0 --> P3
  E0 --> P4
  E0 --> P5
  P17[("COMMONDATALIST [CODE=SYSLOOKUP]")]
  E0 --> P17
  E1["event: clbDivision.SelectedIndexChanged"]
  SCR --> E1
  E1 --> P9
  E1 --> P10
  E1 --> P11
  E1 --> P12
  E1 --> P7
  E1 --> P8
  E2["event: cboGroup.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P2
  E2 --> P9
  E2 --> P10
  E2 --> P11
  E2 --> P12
  E2 --> P7
  E2 --> P8
  E3["event: clbPlant.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P11
  E3 --> P12
  E3 --> P9
  E3 --> P10
  E3 --> P11
  E3 --> P12
  E3 --> P7
  E3 --> P8
  E3 --> P2
  E3 --> P2
  E4["event: clbBuilding.SelectedIndexChanged"]
  SCR --> E4
  E4 --> P9
  E4 --> P10
  E4 --> P9
  E4 --> P10
  E4 --> P11
  E4 --> P12
  E4 --> P7
  E4 --> P8
  E4 --> P2
  E4 --> P2
  E5["event: clbLine.SelectedIndexChanged"]
  SCR --> E5
  E5 --> P7
  E5 --> P8
  E5 --> P9
  E5 --> P10
  E5 --> P11
  E5 --> P12
  E5 --> P7
  E5 --> P8
  E5 --> P2
  E5 --> P2
  E6["event: clbBucket.SelectedIndexChanged"]
  SCR --> E6
  E6 --> P6
  E6 --> P6
  E6 --> P6
  E7["event: this.buttonNewModel.Click"]
  SCR --> E7
  P18[("SCP0049_GET_CAPA<br/>W 0, R 33")]
  E7 --> P18
  E7 --> P18
  E7 --> P5
  P19[("PR_UI_SCP0049_FIND<br/>W 0, R 0")]
  E7 --> P19
  E7 --> P19
  E7 --> P0
  E7 --> P0
  E7 --> P1
  E7 --> P1
  P20[("PR_UI_FP03033_MODEL_MEASURECONVERSION<br/>W 0, R 0")]
  E7 --> P20
  E8["event: this.btnColumn.Click"]
  SCR --> E8
  E8 --> P0
  E8 --> P0
  E8 --> P1
  E8 --> P1
  E9["event: this.btnColumn2.Click"]
  SCR --> E9
  E9 --> P0
  E9 --> P0
  E9 --> P1
  E9 --> P1
  E10["event: this.btnRequest.Click"]
  SCR --> E10
  P21[("SCP0049_SAVE_MAIL_SEND_REQUEST<br/>W 1, R 1")]
  E10 --> P21
  E10 --> P21
  E11["event: txtModelId.KeyDown"]
  SCR --> E11
  E11 --> P18
  E11 --> P18
  E11 --> P5
  E11 --> P19
  E11 --> P19
  E11 --> P0
  E11 --> P0
  E11 --> P1
  E11 --> P1
  P22[("SCP0049_GET_NEW_MODEL<br/>W 0, R 10")]
  E11 --> P22
  E11 --> P5
  E11 --> P15
  E12["event: txtMaterialId.KeyDown"]
  SCR --> E12
  E12 --> P18
  E12 --> P18
  E12 --> P5
  E12 --> P19
  E12 --> P19
  E12 --> P0
  E12 --> P0
  E12 --> P1
  E12 --> P1
  E12 --> P22
  E12 --> P5
  E12 --> P15
  E13["event: txtNickName.KeyDown"]
  SCR --> E13
  E13 --> P18
  E13 --> P18
  E13 --> P5
  E13 --> P19
  E13 --> P19
  E13 --> P0
  E13 --> P0
  E13 --> P1
  E13 --> P1
  E13 --> P22
  E13 --> P5
  E13 --> P15
  E14["event: this.formDown.Click"]
  SCR --> E14
  E14 --> P18
  E14 --> P18
  E14 --> P18
  E14 --> P19
  E14 --> P0
  E14 --> P0
  E14 --> P1
  E14 --> P1
  E15["event: this.btnExcelUpload.Click"]
  SCR --> E15
  E15 --> P18
  E15 --> P18
  E15 --> P5
  E15 --> P19
  E15 --> P19
  E15 --> P0
  E15 --> P0
  E15 --> P1
  E15 --> P1
  E15 --> P20
  E16["event: cboDivision.SelectedIndexChanged"]
  SCR --> E16
  E16 --> P2
  E16 --> P2
  E16 --> P2
  E17["button: FindButton"]
  SCR --> E17
  E17 --> P18
  E17 --> P18
  E17 --> P5
  E17 --> P19
  E17 --> P19
  E17 --> P0
  E17 --> P0
  E17 --> P1
  E17 --> P1
  E17 --> P22
  E17 --> P5
  E17 --> P15
  P23[("SCP0049_GET_NEW_VERSION_INFO<br/>W 0, R 2")]
  E17 --> P23
  E18["button: SaveButton"]
  SCR --> E18
  P24[("SCP0049_SAVE_CAPA<br/>W 17, R 5")]
  E18 --> P24
  P25[("GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVECAPA]")]
  E18 --> P25
  E18 --> P24
  P26[("PR_SCM_SYS_LOG_BATCH<br/>W 0, R 0")]
  E18 --> P26
  E18 --> P26
  P27[("SCP0049_SAVE_NEW_MODEL<br/>W 9, R 9")]
  E18 --> P27
  E19["event: this.btnButtonList.UsrButtonList_Click_D"]
  SCR --> E19
  E19 --> P27
  E19 --> P22
  E19 --> P5
  E19 --> P15
  E19 --> P23
  E20["event: clbGroup.SelectedIndexChanged"]
  SCR --> E20
  E20 --> P2
  E21["event: btnRequest.Click"]
  SCR --> E21
  E21 --> P21
  E22["event: this.btnConfirm.Click"]
  SCR --> E22
  P28[("SCP0049_SAVE_NEW_VERSION<br/>W 11, R 14")]
  E22 --> P28
  E23["event: txtVersionName.KeyDown"]
  SCR --> E23
  E23 --> P23
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > CreateSpread > InitSpread > SetSpreadInit > GetSpdTitle | SCP0049_GET_SHEET_CALENDAR | GET | 2623 |
| event | this.Load | Form_Load > CreateSpread > InitSpread > SetSpreadInit > GetSpdTitle | SCP0049_GET_SHEET_CALENDAR | GET | 1388 |
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetUserTitle | SCP0049_GET_SHEET_USER_TITLE | GET | 2642 |
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetUserTitle | SCP0049_GET_SHEET_USER_TITLE | GET | 1407 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 691 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 390 |
| event | this.Load | Form_Load > InitControls > LoadAuthority | PR_UI_FP01886_AUTHORITY_REQUEST | 기타 | 621 |
| event | this.Load | Form_Load > InitControls > LoadAuthority | COMMONDATALIST [CODE=LOCATIONGROUPBYCAPA] | 기타 | 590 |
| event | this.Load | Form_Load > InitControls > LoadAuthority > FindData_MyAddedAuthList | UP_FX_GETREQAUTHMYLISTADDED | 기타 | 1701 |
| event | this.Load | Form_Load > InitControls > GetDayRange | SCP0049_GET_DAY_RANGE | GET | 2721 |
| event | this.Load | Form_Load > InitControls > GetDayRange | SCP0049_GET_DAY_RANGE | GET | 1485 |
| event | this.Load | Form_Load > InitControls > cboLine_changed | GENERALEXECUTEQUERY [BATCHID=OPERATIONBYSHOP] | 기타 | 4882 |
| event | this.Load | Form_Load > InitControls > cboLine_changed | FP\COMMON\BIGFILTER_FP#OPERATIONBYSHOP | 기타 | 4882 |
| event | this.Load | Form_Load > InitControls > cboLine_changed > SetChangeControl | GENERALEXECUTEQUERY [BATCHID=LINEBYSHOP] | 기타 | 5572 |
| event | this.Load | Form_Load > InitControls > cboLine_changed > SetChangeControl | FP\COMMON\BIGFILTER#LINEBYSHOP | 기타 | 5572 |
| event | this.Load | Form_Load > InitControls > cboLine_changed > SetChangeControl | GENERALEXECUTEQUERY [BATCHID=LIST_RELEASE_BUILDING] | 기타 | 5563 |
| event | this.Load | Form_Load > InitControls > cboLine_changed > SetChangeControl | FP\COMMON\BIGFILTER_FP#LIST_RELEASE_BUILDING | 기타 | 5563 |
| event | this.Load | Form_Load > InitControls > cboLine_changed > SetChangeControl | GENERALEXECUTEQUERY [BATCHID=OPERATIONBYSHOP] | 기타 | 5581 |
| event | this.Load | Form_Load > InitControls > cboLine_changed > SetChangeControl | FP\COMMON\BIGFILTER_FP#OPERATIONBYSHOP | 기타 | 5581 |
| event | this.Load | Form_Load > InitControls > clbBuilding_changed | GENERALEXECUTEQUERY [BATCHID=LINEBYSHOP] | 기타 | 4842 |
| event | this.Load | Form_Load > InitControls > clbBuilding_changed | FP\COMMON\BIGFILTER#LINEBYSHOP | 기타 | 4842 |
| event | this.Load | Form_Load > InitControls > cblPlant_changed | GENERALEXECUTEQUERY [BATCHID=LIST_RELEASE_BUILDING] | 기타 | 4835 |
| event | this.Load | Form_Load > InitControls > cblPlant_changed | FP\COMMON\BIGFILTER_FP#LIST_RELEASE_BUILDING | 기타 | 4835 |
| event | this.Load | Form_Load > InitControls > CboGroup_SelectedIndexChanged | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 2317 |
| event | this.Load | Form_Load > InitControls > GetDivision | GENERALEXECUTEQUERY [BATCHID=MYDIVISION] | 기타 | 467 |
| event | this.Load | Form_Load > InitControls > GetDivision | SCM\COMMON\BIGFILTER#MYDIVISION | 기타 | 467 |
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | SCP0049_GET_SHEET_CALENDAR_POPUP | GET | 1609 |
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=MYDIVISION] | 기타 | 261 |
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 282 |
| event | this.Load | Form_Load > InitControls > LoadAuthority | PR_UI_FP01886_AUTHORITY_REQUEST | 기타 | 364 |
| event | this.Load | Form_Load > InitControls > LoadAuthority | COMMONDATALIST [CODE=LOCATIONGROUPBYCAPA] | 기타 | 333 |
| event | this.Load | Form_Load > InitControls > LoadAuthority > FindData_MyAddedAuthList | UP_FX_GETREQAUTHMYLISTADDED | 기타 | 411 |
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=SYSLOOKUP] | 기타 | 76 |
| event | clbDivision.SelectedIndexChanged | clbDivision_changed > SetChangeControl | GENERALEXECUTEQUERY [BATCHID=LINEBYSHOP] | 기타 | 5572 |
| event | clbDivision.SelectedIndexChanged | clbDivision_changed > SetChangeControl | FP\COMMON\BIGFILTER#LINEBYSHOP | 기타 | 5572 |
| event | clbDivision.SelectedIndexChanged | clbDivision_changed > SetChangeControl | GENERALEXECUTEQUERY [BATCHID=LIST_RELEASE_BUILDING] | 기타 | 5563 |
| event | clbDivision.SelectedIndexChanged | clbDivision_changed > SetChangeControl | FP\COMMON\BIGFILTER_FP#LIST_RELEASE_BUILDING | 기타 | 5563 |
| event | clbDivision.SelectedIndexChanged | clbDivision_changed > SetChangeControl | GENERALEXECUTEQUERY [BATCHID=OPERATIONBYSHOP] | 기타 | 5581 |
| event | clbDivision.SelectedIndexChanged | clbDivision_changed > SetChangeControl | FP\COMMON\BIGFILTER_FP#OPERATIONBYSHOP | 기타 | 5581 |
| event | cboGroup.SelectedIndexChanged | CboGroup_SelectedIndexChanged | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 2317 |
| event | cboGroup.SelectedIndexChanged | CboGroup_SelectedIndexChanged > SetChangeControl | GENERALEXECUTEQUERY [BATCHID=LINEBYSHOP] | 기타 | 5572 |
| event | cboGroup.SelectedIndexChanged | CboGroup_SelectedIndexChanged > SetChangeControl | FP\COMMON\BIGFILTER#LINEBYSHOP | 기타 | 5572 |
| event | cboGroup.SelectedIndexChanged | CboGroup_SelectedIndexChanged > SetChangeControl | GENERALEXECUTEQUERY [BATCHID=LIST_RELEASE_BUILDING] | 기타 | 5563 |
| event | cboGroup.SelectedIndexChanged | CboGroup_SelectedIndexChanged > SetChangeControl | FP\COMMON\BIGFILTER_FP#LIST_RELEASE_BUILDING | 기타 | 5563 |
| event | cboGroup.SelectedIndexChanged | CboGroup_SelectedIndexChanged > SetChangeControl | GENERALEXECUTEQUERY [BATCHID=OPERATIONBYSHOP] | 기타 | 5581 |
| event | cboGroup.SelectedIndexChanged | CboGroup_SelectedIndexChanged > SetChangeControl | FP\COMMON\BIGFILTER_FP#OPERATIONBYSHOP | 기타 | 5581 |
| event | clbPlant.SelectedIndexChanged | cblPlant_changed | GENERALEXECUTEQUERY [BATCHID=LIST_RELEASE_BUILDING] | 기타 | 4835 |
| event | clbPlant.SelectedIndexChanged | cblPlant_changed | FP\COMMON\BIGFILTER_FP#LIST_RELEASE_BUILDING | 기타 | 4835 |
| event | clbPlant.SelectedIndexChanged | cblPlant_changed > SetChangeControl | GENERALEXECUTEQUERY [BATCHID=LINEBYSHOP] | 기타 | 5572 |
| event | clbPlant.SelectedIndexChanged | cblPlant_changed > SetChangeControl | FP\COMMON\BIGFILTER#LINEBYSHOP | 기타 | 5572 |
| event | clbPlant.SelectedIndexChanged | cblPlant_changed > SetChangeControl | GENERALEXECUTEQUERY [BATCHID=LIST_RELEASE_BUILDING] | 기타 | 5563 |
| event | clbPlant.SelectedIndexChanged | cblPlant_changed > SetChangeControl | FP\COMMON\BIGFILTER_FP#LIST_RELEASE_BUILDING | 기타 | 5563 |
| event | clbPlant.SelectedIndexChanged | cblPlant_changed > SetChangeControl | GENERALEXECUTEQUERY [BATCHID=OPERATIONBYSHOP] | 기타 | 5581 |
| event | clbPlant.SelectedIndexChanged | cblPlant_changed > SetChangeControl | FP\COMMON\BIGFILTER_FP#OPERATIONBYSHOP | 기타 | 5581 |
| event | clbPlant.SelectedIndexChanged | ClbPlant_SelectedIndexChanged | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 2336 |
| event | clbPlant.SelectedIndexChanged | ClbPlant_SelectedIndexChanged | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 1509 |
| event | clbBuilding.SelectedIndexChanged | clbBuilding_changed | GENERALEXECUTEQUERY [BATCHID=LINEBYSHOP] | 기타 | 4842 |
| event | clbBuilding.SelectedIndexChanged | clbBuilding_changed | FP\COMMON\BIGFILTER#LINEBYSHOP | 기타 | 4842 |
| event | clbBuilding.SelectedIndexChanged | clbBuilding_changed > SetChangeControl | GENERALEXECUTEQUERY [BATCHID=LINEBYSHOP] | 기타 | 5572 |
| event | clbBuilding.SelectedIndexChanged | clbBuilding_changed > SetChangeControl | FP\COMMON\BIGFILTER#LINEBYSHOP | 기타 | 5572 |
| event | clbBuilding.SelectedIndexChanged | clbBuilding_changed > SetChangeControl | GENERALEXECUTEQUERY [BATCHID=LIST_RELEASE_BUILDING] | 기타 | 5563 |
| event | clbBuilding.SelectedIndexChanged | clbBuilding_changed > SetChangeControl | FP\COMMON\BIGFILTER_FP#LIST_RELEASE_BUILDING | 기타 | 5563 |
| event | clbBuilding.SelectedIndexChanged | clbBuilding_changed > SetChangeControl | GENERALEXECUTEQUERY [BATCHID=OPERATIONBYSHOP] | 기타 | 5581 |
| event | clbBuilding.SelectedIndexChanged | clbBuilding_changed > SetChangeControl | FP\COMMON\BIGFILTER_FP#OPERATIONBYSHOP | 기타 | 5581 |
| event | clbBuilding.SelectedIndexChanged | ClbBuilding_SelectedIndexChanged | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 2352 |
| event | clbBuilding.SelectedIndexChanged | ClbBuilding_SelectedIndexChanged | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 1525 |
| event | clbLine.SelectedIndexChanged | cboLine_changed | GENERALEXECUTEQUERY [BATCHID=OPERATIONBYSHOP] | 기타 | 4882 |
| event | clbLine.SelectedIndexChanged | cboLine_changed | FP\COMMON\BIGFILTER_FP#OPERATIONBYSHOP | 기타 | 4882 |
| event | clbLine.SelectedIndexChanged | cboLine_changed > SetChangeControl | GENERALEXECUTEQUERY [BATCHID=LINEBYSHOP] | 기타 | 5572 |
| event | clbLine.SelectedIndexChanged | cboLine_changed > SetChangeControl | FP\COMMON\BIGFILTER#LINEBYSHOP | 기타 | 5572 |
| event | clbLine.SelectedIndexChanged | cboLine_changed > SetChangeControl | GENERALEXECUTEQUERY [BATCHID=LIST_RELEASE_BUILDING] | 기타 | 5563 |
| event | clbLine.SelectedIndexChanged | cboLine_changed > SetChangeControl | FP\COMMON\BIGFILTER_FP#LIST_RELEASE_BUILDING | 기타 | 5563 |
| event | clbLine.SelectedIndexChanged | cboLine_changed > SetChangeControl | GENERALEXECUTEQUERY [BATCHID=OPERATIONBYSHOP] | 기타 | 5581 |
| event | clbLine.SelectedIndexChanged | cboLine_changed > SetChangeControl | FP\COMMON\BIGFILTER_FP#OPERATIONBYSHOP | 기타 | 5581 |
| event | clbLine.SelectedIndexChanged | ClbLine_SelectedIndexChanged | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 2397 |
| event | clbLine.SelectedIndexChanged | ClbLine_SelectedIndexChanged | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 1537 |
| event | clbBucket.SelectedIndexChanged | ClbBucket_SelectedIndexChanged > GetDayRange | SCP0049_GET_DAY_RANGE | GET | 2721 |
| event | clbBucket.SelectedIndexChanged | ClbBucket_SelectedIndexChanged > GetDayRange | SCP0049_GET_DAY_RANGE | GET | 1485 |
| event | clbBucket.SelectedIndexChanged | ClbBucket_SelectedIndexChanged > GetDayRange_Day | SCP0049_GET_DAY_RANGE | GET | 2734 |
| event | this.buttonNewModel.Click | BtnNewModel_Click > FindData_Main | SCP0049_GET_CAPA | GET | 1911 |
| event | this.buttonNewModel.Click | BtnNewModel_Click > FindData_Main | SCP0049_GET_CAPA | GET | 844 |
| event | this.buttonNewModel.Click | BtnNewModel_Click > FindData_Main > PlannerTypeLogic > FindData_MyAddedAuthList | UP_FX_GETREQAUTHMYLISTADDED | 기타 | 1701 |
| event | this.buttonNewModel.Click | BtnNewModel_Click > FindData_Main > GetLossNoRun | PR_UI_SCP0049_FIND | GET | 2825 |
| event | this.buttonNewModel.Click | BtnNewModel_Click > FindData_Main > GetTactTime | PR_UI_SCP0049_FIND | GET | 2768 |
| event | this.buttonNewModel.Click | BtnNewModel_Click > FindData_Main > InitSpread > SetSpreadInit > GetSpdTitle | SCP0049_GET_SHEET_CALENDAR | GET | 2623 |
| event | this.buttonNewModel.Click | BtnNewModel_Click > FindData_Main > InitSpread > SetSpreadInit > GetSpdTitle | SCP0049_GET_SHEET_CALENDAR | GET | 1388 |
| event | this.buttonNewModel.Click | BtnNewModel_Click > FindData_Main > InitSpread > GetUserTitle | SCP0049_GET_SHEET_USER_TITLE | GET | 2642 |
| event | this.buttonNewModel.Click | BtnNewModel_Click > FindData_Main > InitSpread > GetUserTitle | SCP0049_GET_SHEET_USER_TITLE | GET | 1407 |
| event | this.buttonNewModel.Click | BtnNewModel_Click > EXECUTE_GENERATE | PR_UI_FP03033_MODEL_MEASURECONVERSION | 기타 | 5208 |
| event | this.btnColumn.Click | BtnColumn_Click > InitSpread > SetSpreadInit > GetSpdTitle | SCP0049_GET_SHEET_CALENDAR | GET | 2623 |
| event | this.btnColumn.Click | BtnColumn_Click > InitSpread > SetSpreadInit > GetSpdTitle | SCP0049_GET_SHEET_CALENDAR | GET | 1388 |
| event | this.btnColumn.Click | BtnColumn_Click > InitSpread > GetUserTitle | SCP0049_GET_SHEET_USER_TITLE | GET | 2642 |
| event | this.btnColumn.Click | BtnColumn_Click > InitSpread > GetUserTitle | SCP0049_GET_SHEET_USER_TITLE | GET | 1407 |
| event | this.btnColumn2.Click | BtnColumn_Click > InitSpread > SetSpreadInit > GetSpdTitle | SCP0049_GET_SHEET_CALENDAR | GET | 2623 |
| event | this.btnColumn2.Click | BtnColumn_Click > InitSpread > SetSpreadInit > GetSpdTitle | SCP0049_GET_SHEET_CALENDAR | GET | 1388 |
| event | this.btnColumn2.Click | BtnColumn_Click > InitSpread > GetUserTitle | SCP0049_GET_SHEET_USER_TITLE | GET | 2642 |
| event | this.btnColumn2.Click | BtnColumn_Click > InitSpread > GetUserTitle | SCP0049_GET_SHEET_USER_TITLE | GET | 1407 |
| event | this.btnRequest.Click | BtnRequest_Click > RequestData | SCP0049_SAVE_MAIL_SEND_REQUEST | SAVE | 2571 |
| event | this.btnRequest.Click | BtnRequest_Click > RequestData | SCP0049_SAVE_MAIL_SEND_REQUEST | SAVE | 1336 |
| event | txtModelId.KeyDown | TxtModelId_KeyDown > FindButton > FindData_Main | SCP0049_GET_CAPA | GET | 1911 |
| event | txtModelId.KeyDown | TxtModelId_KeyDown > FindButton > FindData_Main | SCP0049_GET_CAPA | GET | 844 |
| event | txtModelId.KeyDown | TxtModelId_KeyDown > FindButton > FindData_Main > PlannerTypeLogic > FindData_MyAddedAuthList | UP_FX_GETREQAUTHMYLISTADDED | 기타 | 1701 |
| event | txtModelId.KeyDown | TxtModelId_KeyDown > FindButton > FindData_Main > GetLossNoRun | PR_UI_SCP0049_FIND | GET | 2825 |
| event | txtModelId.KeyDown | TxtModelId_KeyDown > FindButton > FindData_Main > GetTactTime | PR_UI_SCP0049_FIND | GET | 2768 |
| event | txtModelId.KeyDown | TxtModelId_KeyDown > FindButton > FindData_Main > InitSpread > SetSpreadInit > GetSpdTitle | SCP0049_GET_SHEET_CALENDAR | GET | 2623 |
| event | txtModelId.KeyDown | TxtModelId_KeyDown > FindButton > FindData_Main > InitSpread > SetSpreadInit > GetSpdTitle | SCP0049_GET_SHEET_CALENDAR | GET | 1388 |
| event | txtModelId.KeyDown | TxtModelId_KeyDown > FindButton > FindData_Main > InitSpread > GetUserTitle | SCP0049_GET_SHEET_USER_TITLE | GET | 2642 |
| event | txtModelId.KeyDown | TxtModelId_KeyDown > FindButton > FindData_Main > InitSpread > GetUserTitle | SCP0049_GET_SHEET_USER_TITLE | GET | 1407 |
| event | txtModelId.KeyDown | TxtModelId_KeyDown > FindButton > FindData | SCP0049_GET_NEW_MODEL | GET | 945 |
| event | txtModelId.KeyDown | TxtModelId_KeyDown > FindButton > FindData > PlannerTypeLogic > FindData_MyAddedAuthList | UP_FX_GETREQAUTHMYLISTADDED | 기타 | 411 |
| event | txtModelId.KeyDown | TxtModelId_KeyDown > FindButton > FindData > InitSpread > GetSpdTitle | SCP0049_GET_SHEET_CALENDAR_POPUP | GET | 1609 |
| event | txtMaterialId.KeyDown | TxtMaterialId_KeyDown > FindButton > FindData_Main | SCP0049_GET_CAPA | GET | 1911 |
| event | txtMaterialId.KeyDown | TxtMaterialId_KeyDown > FindButton > FindData_Main | SCP0049_GET_CAPA | GET | 844 |
| event | txtMaterialId.KeyDown | TxtMaterialId_KeyDown > FindButton > FindData_Main > PlannerTypeLogic > FindData_MyAddedAuthList | UP_FX_GETREQAUTHMYLISTADDED | 기타 | 1701 |
| event | txtMaterialId.KeyDown | TxtMaterialId_KeyDown > FindButton > FindData_Main > GetLossNoRun | PR_UI_SCP0049_FIND | GET | 2825 |
| event | txtMaterialId.KeyDown | TxtMaterialId_KeyDown > FindButton > FindData_Main > GetTactTime | PR_UI_SCP0049_FIND | GET | 2768 |
| event | txtMaterialId.KeyDown | TxtMaterialId_KeyDown > FindButton > FindData_Main > InitSpread > SetSpreadInit > GetSpdTitle | SCP0049_GET_SHEET_CALENDAR | GET | 2623 |
| event | txtMaterialId.KeyDown | TxtMaterialId_KeyDown > FindButton > FindData_Main > InitSpread > SetSpreadInit > GetSpdTitle | SCP0049_GET_SHEET_CALENDAR | GET | 1388 |
| event | txtMaterialId.KeyDown | TxtMaterialId_KeyDown > FindButton > FindData_Main > InitSpread > GetUserTitle | SCP0049_GET_SHEET_USER_TITLE | GET | 2642 |
| event | txtMaterialId.KeyDown | TxtMaterialId_KeyDown > FindButton > FindData_Main > InitSpread > GetUserTitle | SCP0049_GET_SHEET_USER_TITLE | GET | 1407 |
| event | txtMaterialId.KeyDown | TxtMaterialId_KeyDown > FindButton > FindData | SCP0049_GET_NEW_MODEL | GET | 945 |
| event | txtMaterialId.KeyDown | TxtMaterialId_KeyDown > FindButton > FindData > PlannerTypeLogic > FindData_MyAddedAuthList | UP_FX_GETREQAUTHMYLISTADDED | 기타 | 411 |
| event | txtMaterialId.KeyDown | TxtMaterialId_KeyDown > FindButton > FindData > InitSpread > GetSpdTitle | SCP0049_GET_SHEET_CALENDAR_POPUP | GET | 1609 |
| event | txtNickName.KeyDown | TxtNickName_KeyDown > FindButton > FindData_Main | SCP0049_GET_CAPA | GET | 1911 |
| event | txtNickName.KeyDown | TxtNickName_KeyDown > FindButton > FindData_Main | SCP0049_GET_CAPA | GET | 844 |
| event | txtNickName.KeyDown | TxtNickName_KeyDown > FindButton > FindData_Main > PlannerTypeLogic > FindData_MyAddedAuthList | UP_FX_GETREQAUTHMYLISTADDED | 기타 | 1701 |
| event | txtNickName.KeyDown | TxtNickName_KeyDown > FindButton > FindData_Main > GetLossNoRun | PR_UI_SCP0049_FIND | GET | 2825 |
| event | txtNickName.KeyDown | TxtNickName_KeyDown > FindButton > FindData_Main > GetTactTime | PR_UI_SCP0049_FIND | GET | 2768 |
| event | txtNickName.KeyDown | TxtNickName_KeyDown > FindButton > FindData_Main > InitSpread > SetSpreadInit > GetSpdTitle | SCP0049_GET_SHEET_CALENDAR | GET | 2623 |
| event | txtNickName.KeyDown | TxtNickName_KeyDown > FindButton > FindData_Main > InitSpread > SetSpreadInit > GetSpdTitle | SCP0049_GET_SHEET_CALENDAR | GET | 1388 |
| event | txtNickName.KeyDown | TxtNickName_KeyDown > FindButton > FindData_Main > InitSpread > GetUserTitle | SCP0049_GET_SHEET_USER_TITLE | GET | 2642 |
| event | txtNickName.KeyDown | TxtNickName_KeyDown > FindButton > FindData_Main > InitSpread > GetUserTitle | SCP0049_GET_SHEET_USER_TITLE | GET | 1407 |
| event | txtNickName.KeyDown | TxtNickName_KeyDown > FindButton > FindData | SCP0049_GET_NEW_MODEL | GET | 945 |
| event | txtNickName.KeyDown | TxtNickName_KeyDown > FindButton > FindData > PlannerTypeLogic > FindData_MyAddedAuthList | UP_FX_GETREQAUTHMYLISTADDED | 기타 | 411 |
| event | txtNickName.KeyDown | TxtNickName_KeyDown > FindButton > FindData > InitSpread > GetSpdTitle | SCP0049_GET_SHEET_CALENDAR_POPUP | GET | 1609 |
| event | this.formDown.Click | btnExcelFormDownload_Click > FindData_Excel_DownLoad | SCP0049_GET_CAPA | GET | 5348 |
| event | this.formDown.Click | btnExcelFormDownload_Click > FindData_Excel_DownLoad | SCP0049_GET_CAPA | GET | 5435 |
| event | this.formDown.Click | btnExcelFormDownload_Click > FindData_Excel_DownLoad | SCP0049_GET_CAPA | GET | 2717 |
| event | this.formDown.Click | btnExcelFormDownload_Click > FindData_Excel_DownLoad > InitSpread_day > SetSpreadInit_day > GetExcelDown | PR_UI_SCP0049_FIND | GET | 2882 |
| event | this.formDown.Click | btnExcelFormDownload_Click > FindData_Excel_DownLoad > InitSpread > SetSpreadInit > GetSpdTitle | SCP0049_GET_SHEET_CALENDAR | GET | 2623 |
| event | this.formDown.Click | btnExcelFormDownload_Click > FindData_Excel_DownLoad > InitSpread > SetSpreadInit > GetSpdTitle | SCP0049_GET_SHEET_CALENDAR | GET | 1388 |
| event | this.formDown.Click | btnExcelFormDownload_Click > FindData_Excel_DownLoad > InitSpread > GetUserTitle | SCP0049_GET_SHEET_USER_TITLE | GET | 2642 |
| event | this.formDown.Click | btnExcelFormDownload_Click > FindData_Excel_DownLoad > InitSpread > GetUserTitle | SCP0049_GET_SHEET_USER_TITLE | GET | 1407 |
| event | this.btnExcelUpload.Click | btnExcelUpload_Click > FindData_Main | SCP0049_GET_CAPA | GET | 1911 |
| event | this.btnExcelUpload.Click | btnExcelUpload_Click > FindData_Main | SCP0049_GET_CAPA | GET | 844 |
| event | this.btnExcelUpload.Click | btnExcelUpload_Click > FindData_Main > PlannerTypeLogic > FindData_MyAddedAuthList | UP_FX_GETREQAUTHMYLISTADDED | 기타 | 1701 |
| event | this.btnExcelUpload.Click | btnExcelUpload_Click > FindData_Main > GetLossNoRun | PR_UI_SCP0049_FIND | GET | 2825 |
| event | this.btnExcelUpload.Click | btnExcelUpload_Click > FindData_Main > GetTactTime | PR_UI_SCP0049_FIND | GET | 2768 |
| event | this.btnExcelUpload.Click | btnExcelUpload_Click > FindData_Main > InitSpread > SetSpreadInit > GetSpdTitle | SCP0049_GET_SHEET_CALENDAR | GET | 2623 |
| event | this.btnExcelUpload.Click | btnExcelUpload_Click > FindData_Main > InitSpread > SetSpreadInit > GetSpdTitle | SCP0049_GET_SHEET_CALENDAR | GET | 1388 |
| event | this.btnExcelUpload.Click | btnExcelUpload_Click > FindData_Main > InitSpread > GetUserTitle | SCP0049_GET_SHEET_USER_TITLE | GET | 2642 |
| event | this.btnExcelUpload.Click | btnExcelUpload_Click > FindData_Main > InitSpread > GetUserTitle | SCP0049_GET_SHEET_USER_TITLE | GET | 1407 |
| event | this.btnExcelUpload.Click | btnExcelUpload_Click > EXECUTE_GENERATE | PR_UI_FP03033_MODEL_MEASURECONVERSION | 기타 | 5208 |
| event | cboDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 691 |
| event | cboDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 390 |
| event | cboDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 445 |
| button | FindButton | FindButton > FindData_Main | SCP0049_GET_CAPA | GET | 1911 |
| button | FindButton | FindButton > FindData_Main | SCP0049_GET_CAPA | GET | 844 |
| button | FindButton | FindButton > FindData_Main > PlannerTypeLogic > FindData_MyAddedAuthList | UP_FX_GETREQAUTHMYLISTADDED | 기타 | 1701 |
| button | FindButton | FindButton > FindData_Main > GetLossNoRun | PR_UI_SCP0049_FIND | GET | 2825 |
| button | FindButton | FindButton > FindData_Main > GetTactTime | PR_UI_SCP0049_FIND | GET | 2768 |
| button | FindButton | FindButton > FindData_Main > InitSpread > SetSpreadInit > GetSpdTitle | SCP0049_GET_SHEET_CALENDAR | GET | 2623 |
| button | FindButton | FindButton > FindData_Main > InitSpread > SetSpreadInit > GetSpdTitle | SCP0049_GET_SHEET_CALENDAR | GET | 1388 |
| button | FindButton | FindButton > FindData_Main > InitSpread > GetUserTitle | SCP0049_GET_SHEET_USER_TITLE | GET | 2642 |
| button | FindButton | FindButton > FindData_Main > InitSpread > GetUserTitle | SCP0049_GET_SHEET_USER_TITLE | GET | 1407 |
| button | FindButton | FindButton > FindData | SCP0049_GET_NEW_MODEL | GET | 945 |
| button | FindButton | FindButton > FindData > PlannerTypeLogic > FindData_MyAddedAuthList | UP_FX_GETREQAUTHMYLISTADDED | 기타 | 411 |
| button | FindButton | FindButton > FindData > InitSpread > GetSpdTitle | SCP0049_GET_SHEET_CALENDAR_POPUP | GET | 1609 |
| button | FindButton | FindButton > FindData | SCP0049_GET_NEW_VERSION_INFO | GET | 215 |
| button | SaveButton | SaveButton > SaveData_Main | SCP0049_SAVE_CAPA | SAVE | 1210 |
| button | SaveButton | SaveButton > SaveData_Main | GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVECAPA] | 기타 | 2445 |
| button | SaveButton | SaveButton > SaveData_Main | SCP0049_SAVE_CAPA | SAVE | 2445 |
| button | SaveButton | SaveButton > SaveData_Main > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 2507 |
| button | SaveButton | SaveButton > SaveData_Main > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 1272 |
| button | SaveButton | SaveButton > SaveData | SCP0049_SAVE_NEW_MODEL | SAVE | 1278 |
| event | this.btnButtonList.UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected > SaveData | SCP0049_SAVE_NEW_MODEL | SAVE | 1278 |
| event | this.btnButtonList.UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected > FindData | SCP0049_GET_NEW_MODEL | GET | 945 |
| event | this.btnButtonList.UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected > FindData > PlannerTypeLogic > FindData_MyAddedAuthList | UP_FX_GETREQAUTHMYLISTADDED | 기타 | 411 |
| event | this.btnButtonList.UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected > FindData > InitSpread > GetSpdTitle | SCP0049_GET_SHEET_CALENDAR_POPUP | GET | 1609 |
| event | this.btnButtonList.UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected > FindData | SCP0049_GET_NEW_VERSION_INFO | GET | 215 |
| event | clbGroup.SelectedIndexChanged | CboGroup_SelectedIndexChanged | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 1488 |
| event | btnRequest.Click | BtnRequest_Click > RequestData | SCP0049_SAVE_MAIL_SEND_REQUEST | SAVE | 1385 |
| event | this.btnConfirm.Click | BtnConfirm_Click > SaveData | SCP0049_SAVE_NEW_VERSION | SAVE | 145 |
| event | txtVersionName.KeyDown | TxtVersionName_KeyDown > FindButton > FindData | SCP0049_GET_NEW_VERSION_INFO | GET | 215 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| http |   | {?{comboId:COMBO.VERSION,divisionId:`'${divId}'`}} | Capa.tsx:102 |
| hook |   | (useTabComboQueries) | Capa.tsx:118 |
| http |   | {?url} | Capa.tsx:125 |
| http | fpInstance SEARCH | /SCP0049/fpInstance/SEARCH/call-proc | Capa.tsx:136 |
| hook |   | (useTabComboQueries) | Capa.tsx:150 |
| http | dayRange SEARCH | /SCP0049/dayRange/SEARCH/call-proc | Capa.tsx:172 |
| hook | capa  | SCP0049/capa//call-proc | Capa.tsx:203 |
| hook | calendar  | SCP0049/calendar//call-proc | Capa.tsx:210 |
| http | capa SAVE | /SCP0049/capa/SAVE/call-proc | Capa.tsx:316 |
| hook |   | (useTabComboQueries) | CapaForm.tsx:48 |
| hook |   | (useTabComboQueries) | CapaForm.tsx:85 |
| http |   | /SCP0049/CAPA/UPLOAD/excel-upload | CapaExcelUploadModal.tsx:68 |
| hook |   | (useTabComboQueries) | NewVersionConfirmModal.tsx:45 |
| http | newVersion SAVE | /SCP0049/newVersion/SAVE/call-proc | NewVersionConfirmModal.tsx:85 |
| hook | newVersion  | SCP0049/newVersion//call-proc | VersionInfoModal.tsx:98 |
| http |   | /admin/menu/SCP0049/search-conditions | useCapaStore.ts:115 |
| http |   | /admin/menu/SCP0049/column | useCapaStore.ts:228 |

- TO-BE SP: P_GET_CAPA(calendar, capa, capa:SEARCH, dayRange, newVersion, userTitle), P_SAVE_CAPA(calendar, capa, capa:SAVE, dayRange, newVersion, userTitle), P_GET_SHEET_USER_TITLE(calendar, capa, dayRange, newVersion, userTitle, userTitle:SEARCH), P_GET_SHEET_CALENDAR(calendar, calendar:SEARCH, capa, dayRange, newVersion, userTitle), P_GET_DAY_RANGE(calendar, capa, dayRange, dayRange:SEARCH, newVersion, userTitle), P_GET_NEW_VERSION_INFO(calendar, capa, dayRange, newVersion, newVersion:SEARCH, userTitle), P_SAVE_NEW_VERSION(calendar, capa, dayRange, newVersion, newVersion:SAVE, userTitle), P_CAPA_EXCEL_UPLOAD(CAPA:UPLOAD, CAPA:UPLOAD_SAVE), P_GET_SHEET_CALENDAR_POPUP(calendarPopup:SEARCH), P_FIND(find:SEARCH), PR_UI_FP01886_AUTHORITY_REQUEST(fpInstance:SEARCH), P_SAVE_MAIL_SEND_REQUEST(mailSend:SAVE), P_SAVE_NEW_MODEL(newModel:SAVE), P_GET_NEW_MODEL(newModel:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| PR_UI_FP01886_AUTHORITY_REQUEST | 기타 | - | - |
| PR_UI_FP03033_MODEL_MEASURECONVERSION | 기타 | - | - |
| PR_UI_SCP0049_FIND | GET | - | - |
| PR_SCM_SYS_LOG_BATCH | 기타 | - | SCM_SYS_LOG_BATCH |
| SCP0049_GET_CAPA | GET | - | HIST_SCM_ITEM_LINE_ASSIGN_M_SN, HIST_SCM_LOSS_M_SN, HIST_SCM_TACT_TIME_M_SN, HIST_SCM_WORK_CALENDAR_M_SN, HIST_SCM_YIELD_M_SN, SCM_ITEM_LINE_ASSIGN_VER_H_SN, SCM_ITEM_M_SN, SCM_LINE_ASSIGN_EXCT_VER_H_SN, SCM_LINE_HIERARCHY_V_SN, SCM_LINE_M_SN, SCM_LOSS_M_SN, SCM_LOSS_VER_H_SN, SCM_MASTER_MANAGER_M_SN, SCM_MASTER_MANAGER_VER_H_SN, SCM_MASTER_VERSION_INFO_H_SN, SCM_MST_ITEM_CLASS_M, SCM_MST_ITEM_LINE_ASSIGN_EXCEPT_SN, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_MST_SSO_DEPT_INFO, SCM_MST_SSO_USER_INFO, SCM_MST_TACT_TIME_EXCEPT_SN, SCM_MST_TACT_TIME_SN, SCM_MST_YIELD_EXCEPT_SN, SCM_MST_YIELD_SN, SCM_SYS_CALENDAR_M, SCM_SYS_LOOKUP_VALUE_SN, SCM_TACT_TIME_EXCT_VER_H_SN, SCM_TACT_TIME_VER_H_SN, SCM_WORK_CALENDAR_M_SN, SCM_WORK_CAL_VER_H_SN, SCM_YIELD_EXCT_VER_H_SN, SCM_YIELD_VER_H_SN, XIF_ERP_ITEM_LINE_ASSIGN_S_SN |
| SCP0049_GET_DAY_RANGE | GET | - | SCM_SYS_CALENDAR_M, TB_FX_USER |
| SCP0049_GET_NEW_MODEL | GET | - | SCM_ITEM_LANE_M_SN, SCM_ITEM_M_SN, SCM_LINE_HIERARCHY_V_SN, SCM_MASTER_MANAGER_M_SN, SCM_MODEL_COMP_TEMP_SN, SCM_MST_BOM_ENG_SN, SCM_MST_ITEM_CLASS_M, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_SYS_CALENDAR_M, TH_UIS_CAL_SN |
| SCP0049_GET_NEW_VERSION_INFO | GET | - | SCM_MASTER_VERSION_INFO_H_SN, SCM_MST_SSO_USER_INFO |
| SCP0049_GET_SHEET_CALENDAR | GET | - | SCM_SYS_CALENDAR_M |
| SCP0049_GET_SHEET_CALENDAR_POPUP | GET | - | SCM_SYS_CALENDAR_M |
| SCP0049_GET_SHEET_USER_TITLE | GET | - | SCM_MST_SHEET_COLUMNS, SCM_MST_TITLESET_USER |
| SCP0049_SAVE_MAIL_SEND_REQUEST | SAVE | SCM_CAPA_MAIL_SEND_H_SN | SCM_MASTER_MANAGER_M_SN, SCM_SYS_LOG_BATCH |
| SCP0049_SAVE_NEW_MODEL | SAVE | HIS_ITEM_LINE_ASSIGN_EXCEPT_M_SN, HIS_ITEM_LINE_ASSIGN_M_SN, HIS_TACT_TIME_EXCEPT_M_SN, HIS_TACT_TIME_M_SN, HIS_YIELD_EXCEPT_M_SN, HIS_YIELD_M_SN, SCM_ITEM_LANE_M_SN, SCM_MST_ITEM_LINE_ASSIGN_EXCEPT_SN, SCM_MST_ITEM_LINE_ASSIGN_SN | SCM_ITEM_M_SN, SCM_LINE_HIERARCHY_V_SN, SCM_MST_BOM_ENG_SN, SCM_MST_LINE_SN, SCM_MST_TACT_TIME_EXCEPT_SN, SCM_MST_TACT_TIME_SN, SCM_MST_YIELD_EXCEPT_SN, SCM_MST_YIELD_SN, SCM_SYS_CALENDAR_M, SCM_SYS_LOG_BATCH |
| SCP0049_SAVE_NEW_VERSION | SAVE | SCM_ITEM_LINE_ASSIGN_VER_H_SN, SCM_LINE_ASSIGN_EXCT_VER_H_SN, SCM_LOSS_REPORT_VER_H_SN, SCM_LOSS_VER_H_SN, SCM_MASTER_MANAGER_VER_H_SN, SCM_MASTER_VERSION_INFO_H_SN, SCM_TACT_TIME_EXCT_VER_H_SN, SCM_TACT_TIME_VER_H_SN, SCM_WORK_CAL_VER_H_SN, SCM_YIELD_EXCT_VER_H_SN, SCM_YIELD_VER_H_SN | SCM_ITEM_M_SN, SCM_LINE_HIERARCHY_V_SN, SCM_LINE_M_SN, SCM_LOSS_M_SN, SCM_MASTER_MANAGER_M_SN, SCM_MST_ITEM_LINE_ASSIGN_EXCEPT_SN, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_MST_TACT_TIME_EXCEPT_SN, SCM_MST_TACT_TIME_SN, SCM_MST_YIELD_EXCEPT_SN, SCM_MST_YIELD_SN, SCM_SYS_CALENDAR_M, SCM_SYS_LOG_BATCH, SCM_SYS_LOOKUP_VALUE_SN, SCM_WORK_CALENDAR_M_SN |
| UP_FX_GETREQAUTHMYLISTADDED | 기타 | - | SCM_MST_AUTH_REQUEST, SCM_MST_DIVISION, SCM_MST_PLANT_SN, SCM_MST_VENDOR, TB_FX_GROUPINFO, TB_FX_USER, TB_FX_USERGROUPAUTHEXTENTION |
| SCP0049_SAVE_CAPA | SAVE | HIS_ITEM_LINE_ASSIGN_EXCEPT_M_SN, HIS_ITEM_LINE_ASSIGN_M_SN, HIS_TACT_TIME_EXCEPT_M_SN, HIS_TACT_TIME_M_SN, HIS_YIELD_EXCEPT_M_SN, HIS_YIELD_M_SN, SCM_ITEM_LANE_M_SN, SCM_LOSS_M_SN, SCM_MASTER_MANAGER_M_SN, SCM_MST_ITEM_CONV_CALC_USE_SN, SCM_MST_ITEM_LINE_ASSIGN_EXCEPT_SN, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_MST_TACT_TIME_EXCEPT_SN, SCM_MST_TACT_TIME_SN, SCM_MST_YIELD_EXCEPT_SN, SCM_MST_YIELD_SN, SCM_WORK_CALENDAR_M_SN | SCM_LINE_M_SN, SCM_MST_ITEM_CONV_CALC_SN, SCM_MST_LINE_SN, SCM_SYS_CALENDAR_M, SCM_SYS_LOOKUP_VALUE_SN |

### SCP0134

- 이름: AS-IS -, TO-BE Plan Management(메뉴 SCP0134, 그룹 Supply Plan, 경로 supply/plan-management, 사용 Y)
- 유형 Main, 팝업 없음, AS-IS 소스 N, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0009, SCP0111
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0015 2
- 쓰는 표 0, 읽는 표 0. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 0

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | PlanManagementForm.tsx:49 |
| hook | mainGrid  | SCP0134/mainGrid//call-proc | PlanManagement.tsx:79 |
| hook | detailGrid  | SCP0134/detailGrid//call-proc | PlanManagement.tsx:87 |
| http | mainGrid EXECUTE | /SCP0134/mainGrid/EXECUTE/call-proc | PlanManagement.tsx:150 |
| http |   | /admin/menu/SCP0134/search-conditions | usePlanManagementStore.ts:134 |
| http |   | /admin/menu/SCP0134/column | usePlanManagementStore.ts:154 |

- TO-BE SP: P_SCP0134_GET_PLAN_MST(detailGrid, mainGrid, mainGrid:SEARCH), P_SCP0134_GET_PLAN_ENGINE_RUN(detailGrid, detailGrid:SEARCH, mainGrid), P_SCP0134_SAVE_PLAN_MANAGEMENT_ACTV_RUN(detailGrid, mainGrid, mainGrid:EXECUTE)

### SCP0013

- 이름: AS-IS ProductionPlanLine, TO-BE Production Plan Line(메뉴 SCP0013, 그룹 Supply Plan, 경로 supply/supply-master/production-plan-line, 사용 Y)
- 유형 Main, 팝업 SCM0002, SCM0002, SCM0002, SCM0002, SCP0013, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0009, SCP0010, SCP0011, SCP0016, SCP0017, SCP0018, SCP0024, SCP0025, SCP0031, SCP0033, SCP0085, SCP0095, SCP0105, SCP0111, SCP0131
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): DMF0082 8, SCP0025 3, SCP0024 2, COM0013 2, SCP0020 2, SCP0011 2, SCP0005 1, DMF0049 1, SSP0003 1, SCP0009 1, SCM0002 1
- 쓰는 표 1, 읽는 표 33. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 8: HIST_SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX, SCP_ANL_TACT_TIME, SCP_ANL_WORKING_TIME, SCP_MST_FINAL_ITEM, SCP_MST_ITEM_CELL_CF, SCP_MST_TACT_TIME. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0015, SCP0024, SCP0029, SCP0057, SCP0061

```mermaid
flowchart LR
  SCR["SCP0013"]
  E0["event: this.btnUnfix.Click"]
  SCR --> E0
  P0[("GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEPRODUCTIONPLANFIX]")]
  E0 --> P0
  P1[("SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET<br/>W 2, R 4")]
  E0 --> P1
  P2[("SCP0013_GET_PRODUCTION_PLAN_LINEBY<br/>W 0, R 29")]
  E0 --> P2
  P3[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P3
  P4[("PR_SCM_SYS_LOG_BATCH<br/>W 0, R 0")]
  E0 --> P4
  P5[("SCP0013_GET_PLAN_TYPE_SAVE_YN<br/>W 0, R 1")]
  E0 --> P5
  E1["event: this.btnFix.Click"]
  SCR --> E1
  E1 --> P0
  E1 --> P1
  E1 --> P2
  E1 --> P3
  E1 --> P4
  E1 --> P5
  E2["event: this.Load"]
  SCR --> E2
  P6[("SCM_SYS_GET_SPREAD_TITLE<br/>W 0, R 2")]
  E2 --> P6
  E2 --> P3
  P7[("SCM0001_GET_SCP_DAILY_PLAN_PERIOD<br/>W 0, R 1")]
  E2 --> P7
  P8[("SCM0001_GET_SCP_DAY_PERIOD<br/>W 0, R 1")]
  E2 --> P8
  P9[("DM0003_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E2 --> P9
  E3["event: this.cboBucketType.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P3
  E4["event: this.chkAll.CheckedChanged"]
  SCR --> E4
  E4 --> P3
  E5["event: cboOperationGroup.SelectedIndexChanged"]
  SCR --> E5
  E5 --> P3
  E6["event: cboDivision.SelectedIndexChanged"]
  SCR --> E6
  E6 --> P3
  E6 --> P7
  E7["event: cboPlanDate.SelectedIndexChanged"]
  SCR --> E7
  E7 --> P3
  E7 --> P8
  E8["event: cboPlanType.SelectedIndexChanged"]
  SCR --> E8
  E8 --> P3
  E9["event: cboPlanSeq.SelectedIndexChanged"]
  SCR --> E9
  E9 --> P3
  E10["event: cboCellTypeGr.SelectedIndexChanged"]
  SCR --> E10
  P10[("SCP0013_GET_LINE_LIST<br/>W 0, R 3")]
  E10 --> P10
  E11["event: btnNew.Click"]
  SCR --> E11
  E11 --> P2
  E11 --> P3
  P11[("SCP0013_GET_PLAN_EDIT_INFO<br/>W 0, R 3")]
  E11 --> P11
  E11 --> P5
  E12["event: this.btnMeasure.Click"]
  SCR --> E12
  E12 --> P3
  E13["event: btnW26.Click"]
  SCR --> E13
  E13 --> P8
  E14["event: btnW52.Click"]
  SCR --> E14
  E14 --> P8
  E15["event: btnWLast.Click"]
  SCR --> E15
  E15 --> P8
  E16["button: FindButton"]
  SCR --> E16
  E16 --> P2
  E16 --> P3
  E16 --> P11
  E17["button: SaveButton"]
  SCR --> E17
  P12[("GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEPRODUCTIONPLANLINE]")]
  E17 --> P12
  P13[("SCP0013_SAVE_PRODUCTION_PLAN_LINE_ROW_DATASET<br/>W 3, R 5")]
  E17 --> P13
  E17 --> P2
  E17 --> P3
  E17 --> P4
  E17 --> P5
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.btnUnfix.Click | btnUnfix_Click > SaveData_FixInfo | GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEPRODUCTIONPLANFIX] | 기타 | 3170 |
| event | this.btnUnfix.Click | btnUnfix_Click > SaveData_FixInfo | SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET | SAVE | 3170 |
| event | this.btnUnfix.Click | btnUnfix_Click > SaveData_FixInfo > FindData_Main | SCP0013_GET_PRODUCTION_PLAN_LINEBY | GET | 2051 |
| event | this.btnUnfix.Click | btnUnfix_Click > SaveData_FixInfo > FindData_Main > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 4061 |
| event | this.btnUnfix.Click | btnUnfix_Click > SaveData_FixInfo > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 3693 |
| event | this.btnUnfix.Click | btnUnfix_Click > Get_IsSaveYn | SCP0013_GET_PLAN_TYPE_SAVE_YN | GET | 3442 |
| event | this.btnFix.Click | btnFix_Click > SaveData_FixInfo | GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEPRODUCTIONPLANFIX] | 기타 | 3170 |
| event | this.btnFix.Click | btnFix_Click > SaveData_FixInfo | SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET | SAVE | 3170 |
| event | this.btnFix.Click | btnFix_Click > SaveData_FixInfo > FindData_Main | SCP0013_GET_PRODUCTION_PLAN_LINEBY | GET | 2051 |
| event | this.btnFix.Click | btnFix_Click > SaveData_FixInfo > FindData_Main > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 4061 |
| event | this.btnFix.Click | btnFix_Click > SaveData_FixInfo > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 3693 |
| event | this.btnFix.Click | btnFix_Click > Get_IsSaveYn | SCP0013_GET_PLAN_TYPE_SAVE_YN | GET | 3442 |
| event | this.Load | Form_Load > GetSpdTitle2 | SCM_SYS_GET_SPREAD_TITLE | GET | 3759 |
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 4061 |
| event | this.Load | Form_Load > InitControls > GetLastRange | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GET | 4101 |
| event | this.Load | Form_Load > InitControls > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 4116 |
| event | this.Load | Form_Load > InitControls > GetBucketType | DM0003_GET_BUCKET_TYPE_CODE | GET | 1760 |
| event | this.cboBucketType.SelectedIndexChanged | cboBucketType_SelectedIndexChanged > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 4061 |
| event | this.chkAll.CheckedChanged | ChkAll_CheckedChanged > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 4061 |
| event | cboOperationGroup.SelectedIndexChanged | CboOperationGroup_SelectedIndexChanged > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 4061 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 4061 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > GetLastRange | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GET | 4101 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > Set_FixButtonEnabled > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 4061 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 4116 |
| event | cboPlanType.SelectedIndexChanged | CboPlanType_SelectedIndexChanged > Set_FixButtonEnabled > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 4061 |
| event | cboPlanSeq.SelectedIndexChanged | CboPlanSeq_SelectedIndexChanged > Set_FixButtonEnabled > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 4061 |
| event | cboCellTypeGr.SelectedIndexChanged | CboCellTypeGr_SelectedIndexChanged > GetLineList | SCP0013_GET_LINE_LIST | GET | 4152 |
| event | btnNew.Click | BtnNew_Click > FindData_Main | SCP0013_GET_PRODUCTION_PLAN_LINEBY | GET | 2051 |
| event | btnNew.Click | BtnNew_Click > FindData_Main > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 4061 |
| event | btnNew.Click | BtnNew_Click > Get_IsEditInfo | SCP0013_GET_PLAN_EDIT_INFO | GET | 3360 |
| event | btnNew.Click | BtnNew_Click > Get_IsSaveYn | SCP0013_GET_PLAN_TYPE_SAVE_YN | GET | 3442 |
| event | this.btnMeasure.Click | BtnMeasure_Click > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 4061 |
| event | btnW26.Click | BtnW26_Click > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 4116 |
| event | btnW52.Click | BtnW52_Click > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 4116 |
| event | btnWLast.Click | BtnWLast_Click > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 4116 |
| button | FindButton | FindButton > FindData_Main | SCP0013_GET_PRODUCTION_PLAN_LINEBY | GET | 2051 |
| button | FindButton | FindButton > FindData_Main > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 4061 |
| button | FindButton | FindButton > Get_IsEditInfo | SCP0013_GET_PLAN_EDIT_INFO | GET | 3360 |
| button | SaveButton | SaveButton > SaveData_Line_DT | GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEPRODUCTIONPLANLINE] | 기타 | 2699 |
| button | SaveButton | SaveButton > SaveData_Line_DT | SCP0013_SAVE_PRODUCTION_PLAN_LINE_ROW_DATASET | SAVE | 2699 |
| button | SaveButton | SaveButton > SaveData_Line_DT > FindData_Main | SCP0013_GET_PRODUCTION_PLAN_LINEBY | GET | 2051 |
| button | SaveButton | SaveButton > SaveData_Line_DT > FindData_Main > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 4061 |
| button | SaveButton | SaveButton > SaveData_Line_DT > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 3693 |
| button | SaveButton | SaveButton > SaveData_Line_DT > Get_IsSaveYn | SCP0013_GET_PLAN_TYPE_SAVE_YN | GET | 3442 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabLookupQueries) | ProductionPlanInsertModal.tsx:115 |
| http |   | {?{comboId:'ItemProdPlanLinePopup_SCP',divisionId:params.divisionId,operationGroup} | ProductionPlanInsertModal.tsx:155 |
| http |   | {?{comboId:'LineProdPlanLinePopup_SCP',divisionId:params.divisionId,operationGroup} | ProductionPlanInsertModal.tsx:316 |
| http |   | {?{comboId:'OriginDivFromFinalItem_SCP',itemId}} | ProductionPlanInsertModal.tsx:340 |
| callProc | newCheck SEARCH | SCP0013/newCheck/SEARCH/call-proc | ProductionPlanInsertModal.tsx:485 |
| callProc | savePopup SAVE | SCP0013/savePopup/SAVE/call-proc | ProductionPlanInsertModal.tsx:513 |
| hook | load  | SCP0013/load//call-proc | ProductionPlanLineLoadModal.tsx:63 |
| hook |   | (useTabComboQueries) | ProductionPlanLineForm.tsx:86 |
| hook |   | (useTabLookupQueries) | ProductionPlanLineForm.tsx:99 |
| hook | lineList  | SCP0013/lineList//call-proc | ProductionPlanLineForm.tsx:149 |
| hook | extraSpec  | SCP0013/extraSpec//call-proc | ProductionPlanLineForm.tsx:167 |
| hook | main  | SCP0013/main//call-proc | ProductionPlanLine.tsx:113 |
| hook | main  | SCP0013/main//call-proc | ProductionPlanLine.tsx:121 |
| hook | fix  | SCP0013/fix//call-proc | ProductionPlanLine.tsx:129 |
| hook | editInfo  | SCP0013/editInfo//call-proc | ProductionPlanLine.tsx:194 |
| callProc | saveYn SEARCH | SCP0013/saveYn/SEARCH/call-proc | ProductionPlanLine.tsx:353 |
| http |   | /admin/menu/SCP0013/column | useProductionPlanLineStore.ts:275 |
| http |   | /admin/menu/SCP0013/measure | useProductionPlanLineStore.ts:301 |
| http |   | /admin/menu/SCP0013/search-conditions | useProductionPlanLineStore.ts:326 |

- TO-BE SP: SCP0013_GET_PRODUCTION_PLAN_LINEBY(Line), P_SCP0013_GET_PLAN_EDIT_INFO(editInfo:SEARCH), P_SCP0013_GET_EXTRA_SPEC(extraSpec:SEARCH), P_SCP0024_SAVE_PLAN_FIX_DS(fix:SAVE), P_SCP0013_GET_LINE_LIST(lineList:SEARCH), P_SCP0013_LINE_LOAD_POPUP(load:SEARCH), P_SCP0013_SAVE_LINE_ROW_JSON(main:SAVE), P_SCP0013_GET_PROD_PLAN_LINEBY(main:SEARCH), P_SCP0013_GET_LINE_NEW_CHECK(newCheck:SEARCH), P_SCP0013_GET_NEW_POPUP_INFO(newPopup:SEARCH), P_SCP0013_SAVE_LINE_POPUP(savePopup:SAVE), P_SCP0013_GET_PLAN_SAVE_YN(saveYn:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM_SYS_GET_SPREAD_TITLE | GET | - | SCM_MST_SHEET_COLUMNS, SCM_MST_TITLESET_USER |
| PR_SCM_SYS_LOG_BATCH | 기타 | - | SCM_SYS_LOG_BATCH |
| SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SCP_DAY_PERIOD | GET | - | SCM_SYS_CALENDAR_M |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0011_GET_LAST_PLAN_VERSION | GET | - | - |
| SCP0013_GET_EXTRA_SPEC | GET | - | SCM_MST_ITEM_SN |
| SCP0013_GET_LINE_LIST | GET | - | SCM_MST_LINE_SN, SCP_ANL_PRODUCTION_PLAN, SCP_MST_FINAL_ITEM |
| SCP0013_GET_PLAN_EDIT_INFO | GET | - | SCM_MST_PLAN_DETAIL, SCM_MST_SITE, SCM_SYS_CALENDAR_M |
| SCP0013_GET_PLAN_TYPE_SAVE_YN | GET | - | SCM_MST_MODELING |
| SCP0013_GET_PRODUCTION_PLAN_LINEBY | GET | - | HIST_SCP_ANL_PRODUCTION_PLAN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_PRODUCT_RESULT_V, SCM_MST_BOM_SN, SCM_MST_DIVISION, SCM_MST_FINAL_ITEM_V, SCM_MST_ITEM_CLASS_M, SCM_MST_ITEM_CONV_CALC_SN, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_MST_ITEM_SN, SCM_MST_LINE_OSP, SCM_MST_LINE_SN, SCM_MST_PLANT_SN, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCM_MST_SITE_ITEM_PRIORITY, SCM_MST_TITLESET_USER, SCM_MST_VENDOR, SCM_SYS_CALENDAR_M, SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX, SCP_ANL_TACT_TIME, SCP_ANL_WORKING_TIME, SCP_MST_FINAL_ITEM, SCP_MST_FINAL_ITEM_V, SCP_MST_ITEM_CELL_CF, SCP_MST_OUTSOURCING_CAPA, SCP_MST_TACT_TIME, SCP_MST_TACT_TIME_OSP |
| SCP0013_SAVE_PRODUCTION_PLAN_LINE_ROW_DATASET | SAVE | SCP_ANL_PRODUCTION_PLAN_FIX, SCP_ANL_PRODUCTION_PLAN_FIX_H, SCP_ANL_PRODUCTION_PLAN_H | SCM_MST_DIVISION, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_SYS_CALENDAR_M, SCP_ANL_PRODUCTION_PLAN |
| SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET | SAVE | SCP_ANL_PRODUCTION_PLAN_FIX, SCP_ANL_PRODUCTION_PLAN_FIX_H | SCM_MST_DIVISION, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCP_ANL_PRODUCTION_PLAN |

### SCP0011

- 이름: AS-IS ProductionPlan, TO-BE Production Plan(메뉴 SCP0011, 그룹 Supply Plan, 경로 supply/production-plan, 사용 Y)
- 유형 Main, 팝업 SCM0002, SCM0002, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0010, SCP0013, SCP0127, SCP0128, SCP0132
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0013 21, COM0013 2, SCP0009 1, SSP0015 1, COM0008 1, SCP0025 1, SCP0006 1
- 쓰는 표 2, 읽는 표 14. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 2: HIST_SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0013, SCP0015, SCP0024, SCP0027, SCP0029, SCP0054, SCP0057, SCP0060, SCP0061, SCP0079, SCP0099, SCP0125

```mermaid
flowchart LR
  SCR["SCP0011"]
  E0["event: this.btnCal.Click"]
  SCR --> E0
  P0[("PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND<br/>W 1, R 0")]
  E0 --> P0
  P1[("SCP0011_GET_PRODUCTION_PLAN_MODEL<br/>W 0, R 11")]
  E0 --> P1
  P2[("SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL<br/>W 0, R 11")]
  E0 --> P2
  E0 --> P1
  P3[("SCP0011_GET_PRODUCTION_PLAN_LINE<br/>W 0, R 7")]
  E0 --> P3
  P4[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P4
  E1["event: this.Load"]
  SCR --> E1
  E1 --> P4
  P5[("DM0003_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E1 --> P5
  E2["event: this.spdMain.CellDoubleClick"]
  SCR --> E2
  E2 --> P3
  E2 --> P4
  P6[("SCP0011_GET_PLAN_EDIT_INFO<br/>W 0, R 3")]
  E2 --> P6
  E3["event: this.btnMeasure.Click"]
  SCR --> E3
  E3 --> P4
  E4["button: FindButton"]
  SCR --> E4
  E4 --> P1
  E4 --> P2
  E4 --> P1
  E4 --> P3
  E4 --> P4
  E5["button: SaveButton"]
  SCR --> E5
  P7[("SCP0011_SAVE_PRODUCTION_PLAN_LINE<br/>W 4, R 3")]
  E5 --> P7
  E5 --> P1
  E5 --> P2
  E5 --> P1
  E5 --> P3
  E5 --> P4
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.btnCal.Click | btnCal_Click > SaveChage_CalData | PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND | 기타 | 3372 |
| event | this.btnCal.Click | btnCal_Click > SaveChage_CalData > FindData_Model_Parallel | SCP0011_GET_PRODUCTION_PLAN_MODEL | GET | 1378 |
| event | this.btnCal.Click | btnCal_Click > SaveChage_CalData > FindData_Model_Parallel | SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL | GET | 1425 |
| event | this.btnCal.Click | btnCal_Click > SaveChage_CalData > FindData_Model_Parallel | SCP0011_GET_PRODUCTION_PLAN_MODEL | GET | 1494 |
| event | this.btnCal.Click | btnCal_Click > SaveChage_CalData > FindData_Model_Parallel > FindData_Line | SCP0011_GET_PRODUCTION_PLAN_LINE | GET | 1639 |
| event | this.btnCal.Click | btnCal_Click > SaveChage_CalData > FindData_Model_Parallel > FindData_Line > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3311 |
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3311 |
| event | this.Load | Form_Load > InitControls > GetBucketType | DM0003_GET_BUCKET_TYPE_CODE | GET | 979 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_Line | SCP0011_GET_PRODUCTION_PLAN_LINE | GET | 1639 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_Line > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3311 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > Get_IsEditInfo | SCP0011_GET_PLAN_EDIT_INFO | GET | 1771 |
| event | this.btnMeasure.Click | btnMeasure_Click > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3311 |
| button | FindButton | FindButton > FindData_Model_Parallel | SCP0011_GET_PRODUCTION_PLAN_MODEL | GET | 1378 |
| button | FindButton | FindButton > FindData_Model_Parallel | SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL | GET | 1425 |
| button | FindButton | FindButton > FindData_Model_Parallel | SCP0011_GET_PRODUCTION_PLAN_MODEL | GET | 1494 |
| button | FindButton | FindButton > FindData_Model_Parallel > FindData_Line | SCP0011_GET_PRODUCTION_PLAN_LINE | GET | 1639 |
| button | FindButton | FindButton > FindData_Model_Parallel > FindData_Line > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3311 |
| button | SaveButton | SaveButton > SaveData_Line | SCP0011_SAVE_PRODUCTION_PLAN_LINE | SAVE | 2806 |
| button | SaveButton | SaveButton > SaveData_Line > FindData_Model_Parallel | SCP0011_GET_PRODUCTION_PLAN_MODEL | GET | 1378 |
| button | SaveButton | SaveButton > SaveData_Line > FindData_Model_Parallel | SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL | GET | 1425 |
| button | SaveButton | SaveButton > SaveData_Line > FindData_Model_Parallel | SCP0011_GET_PRODUCTION_PLAN_MODEL | GET | 1494 |
| button | SaveButton | SaveButton > SaveData_Line > FindData_Model_Parallel > FindData_Line | SCP0011_GET_PRODUCTION_PLAN_LINE | GET | 1639 |
| button | SaveButton | SaveButton > SaveData_Line > FindData_Model_Parallel > FindData_Line > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3311 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | ProductionPlanForm.tsx:66 |
| hook | main  | SCP0011/main//call-proc | ProductionPlan.tsx:101 |
| hook | line  | SCP0011/line//call-proc | ProductionPlan.tsx:109 |
| hook | editInfo  | SCP0011/editInfo//call-proc | ProductionPlan.tsx:117 |
| hook | amend  | SCP0011/amend//call-proc | ProductionPlan.tsx:125 |
| hook |   | (useTabComboQueries) | ProductionPlan.tsx:193 |
| http |   | /admin/menu/SCP0011/search-conditions | useProductionPlanStore.ts:135 |
| http |   | /admin/menu/SCP0011/column | useProductionPlanStore.ts:280 |
| http |   | /admin/menu/SCP0011/measure | useProductionPlanStore.ts:304 |
| http | line SAVE | /SCP0011/line/SAVE/call-proc | productionPlanLineSave.ts:124 |

- TO-BE SP: P_SCP_ANL_PROD_PLAN_I_AMEND(amend:SAVE), P_SCP0009_GET_SHEET_CALENDAR_3SPAN(calendar:SEARCH), P_SCP0011_GET_PLAN_EDIT_INFO(editInfo:SEARCH), P_SCP0011_GET_LAST_PLAN_VER(lastVer:SEARCH), P_SCP0011_SAVE_PROD_PLAN_LINE(line:SAVE), P_SCP0011_GET_PROD_PLAN_LINE(line:SEARCH), P_SCP0011_GET_PROD_PLAN_MODEL(main:SEARCH), P_SCP0011_GET_PROD_MODEL_TITLE(modelTitle:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND | 기타 | SCP_ANL_PRODUCTION_PLAN | - |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0011_GET_LAST_PLAN_VERSION | GET | - | - |
| SCP0011_GET_PLAN_EDIT_INFO | GET | - | SCM_MST_PLAN_DETAIL, SCM_MST_SITE, SCM_SYS_CALENDAR_M |
| SCP0011_GET_PRODUCTION_PLAN_LINE | GET | - | HIST_SCP_ANL_PRODUCTION_PLAN, SCM_DNM_PRODUCT_RESULT_V, SCM_MST_DIVISION, SCM_MST_SHEET_MEASURE, SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCP_ANL_PRODUCTION_PLAN |
| SCP0011_GET_PRODUCTION_PLAN_MODEL | GET | - | HIST_SCP_ANL_PRODUCTION_PLAN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_PRODUCT_RESULT_V, SCM_MST_FINAL_ITEM_V, SCM_MST_ITEM_SN, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCP_ANL_PRODUCTION_PLAN, SCP_MST_FINAL_ITEM_V |
| SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL | GET | - | HIST_SCP_ANL_PRODUCTION_PLAN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_PRODUCT_RESULT_V, SCM_MST_FINAL_ITEM_V, SCM_MST_ITEM_SN, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCP_ANL_PRODUCTION_PLAN, SCP_MST_FINAL_ITEM_V |
| SCP0011_SAVE_PRODUCTION_PLAN_LINE | SAVE | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX, SCP_ANL_PRODUCTION_PLAN_FIX_H, SCP_ANL_PRODUCTION_PLAN_H | SCM_MST_DIVISION, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_SYS_LOG_BATCH |

### SCP0009

- 이름: AS-IS Shipment_Plan_FG, TO-BE Shipment Plan FG(메뉴 SCP0009, 그룹 Supply Plan, 경로 supply/shipment-plan-fg, 사용 Y)
- 유형 Main, 팝업 SCM0002, SCM0002, SCM0002, SCM0002, SCM0002, SCM0002, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0010, SCP0011, SCP0013, SCP0031, SCP0055, SCP0098
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0013 3, SCP0031 1, SCP0010 1, SCP0025 1, SCM0002 1, SCP0134 1
- 쓰는 표 2, 읽는 표 29. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 7: HIST_SCP_ANL_SHIPMENT_PLAN_FG, SCM_DNM_EXFACTORY_RESULT, SCP_ANL_PROBLEM_REPORT_DESC, SCP_ANL_PROBLEM_REPORT_PEGGING, SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_FIX, SCP_MST_FINAL_ITEM. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0010, SCP0015, SCP0025, SCP0045, SCP0055, SCP0058, SCP0059, SCP0062, SCP0079

```mermaid
flowchart LR
  SCR["SCP0009"]
  E0["event: this.clbTeam.SelectedIndexChanged"]
  SCR --> E0
  P0[("COMMONDATALIST [CODE=ENDCUSTOMERBYDIVISION40]")]
  E0 --> P0
  P1[("COMMONDATALIST [CODE=SITEBYENDCUSTOMER40]")]
  E0 --> P1
  E1["event: this.Load"]
  SCR --> E1
  P2[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E1 --> P2
  P3[("COMMONDATALIST [CODE=LOOKUPCOMMON]")]
  E1 --> P3
  E1 --> P3
  P4[("SCM0001_GET_SCP_DAILY_PLAN_PERIOD<br/>W 0, R 1")]
  E1 --> P4
  P5[("DM0003_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E1 --> P5
  P6[("SCM0001_GET_SCP_DAY_PERIOD<br/>W 0, R 1")]
  E1 --> P6
  E2["event: this.spdMain.CellDoubleClick"]
  SCR --> E2
  P7[("SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM<br/>W 0, R 0")]
  E2 --> P7
  E2 --> P2
  P8[("SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING<br/>W 0, R 0")]
  E2 --> P8
  E3["event: this.cboBucketType.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P2
  E4["event: this.btnMeasure.Click"]
  SCR --> E4
  E4 --> P2
  E5["event: this.btnFix.Click"]
  SCR --> E5
  P9[("GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVESHIPMENTPLANFGFIX]")]
  E5 --> P9
  P10[("SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX_DATASET<br/>W 2, R 1")]
  E5 --> P10
  P11[("SCP0009_GET_SHIPMENT_PLAN_FG<br/>W 1, R 24")]
  E5 --> P11
  P12[("SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL<br/>W 0, R 25")]
  E5 --> P12
  E5 --> P11
  E5 --> P2
  P13[("PR_SCM_SYS_LOG_BATCH<br/>W 0, R 0")]
  E5 --> P13
  P14[("SCP0013_GET_PLAN_TYPE_SAVE_YN<br/>W 0, R 1")]
  E5 --> P14
  E6["event: this.btnUnfix.Click"]
  SCR --> E6
  E6 --> P9
  E6 --> P10
  E6 --> P11
  E6 --> P12
  E6 --> P11
  E6 --> P2
  E6 --> P13
  E6 --> P14
  E7["event: this.btnNew.Click"]
  SCR --> E7
  E7 --> P11
  E7 --> P12
  E7 --> P11
  E7 --> P2
  E7 --> P14
  E8["event: this.btnColumn.Click"]
  SCR --> E8
  E8 --> P2
  E9["event: this.btnW26.Click"]
  SCR --> E9
  E9 --> P6
  E10["event: this.btnW52.Click"]
  SCR --> E10
  E10 --> P6
  E11["event: this.btnWLast.Click"]
  SCR --> E11
  E11 --> P6
  E12["event: cboDivision.SelectedIndexChanged"]
  SCR --> E12
  E12 --> P4
  E13["event: cboPlanDate.SelectedIndexChanged"]
  SCR --> E13
  E13 --> P6
  E14["button: FindButton"]
  SCR --> E14
  E14 --> P11
  E14 --> P12
  E14 --> P11
  E14 --> P2
  E15["button: SaveButton"]
  SCR --> E15
  P15[("GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVESHIPMENTPLANFGWEEKLY]")]
  E15 --> P15
  P16[("SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_WEEKLY<br/>W 4, R 3")]
  E15 --> P16
  E15 --> P11
  E15 --> P12
  E15 --> P11
  E15 --> P2
  E15 --> P13
  E15 --> P14
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.clbTeam.SelectedIndexChanged | clbTeam_SelectedIndexChanged | COMMONDATALIST [CODE=ENDCUSTOMERBYDIVISION40] | 기타 | 4740 |
| event | this.clbTeam.SelectedIndexChanged | clbTeam_SelectedIndexChanged | COMMONDATALIST [CODE=SITEBYENDCUSTOMER40] | 기타 | 4743 |
| event | this.Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 4011 |
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 499 |
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 502 |
| event | this.Load | Form_Load > InitControls > GetLastRange | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GET | 4043 |
| event | this.Load | Form_Load > InitControls > GetBucketType | DM0003_GET_BUCKET_TYPE_CODE | GET | 537 |
| event | this.Load | Form_Load > InitControls > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 4057 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_PlanProblem | SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM | GET | 3900 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_PlanProblem > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 4011 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_PeggingInfo | SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING | GET | 3832 |
| event | this.cboBucketType.SelectedIndexChanged | cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 4011 |
| event | this.btnMeasure.Click | btnMeasure_Click > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 4011 |
| event | this.btnFix.Click | BtnFix_Click > SaveData_FixInfo | GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVESHIPMENTPLANFGFIX] | 기타 | 4587 |
| event | this.btnFix.Click | BtnFix_Click > SaveData_FixInfo | SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX_DATASET | SAVE | 4587 |
| event | this.btnFix.Click | BtnFix_Click > SaveData_FixInfo > FindData_Main | SCP0009_GET_SHIPMENT_PLAN_FG | GET | 1438 |
| event | this.btnFix.Click | BtnFix_Click > SaveData_FixInfo > FindData_Main | SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL | GET | 1486 |
| event | this.btnFix.Click | BtnFix_Click > SaveData_FixInfo > FindData_Main | SCP0009_GET_SHIPMENT_PLAN_FG | GET | 1529 |
| event | this.btnFix.Click | BtnFix_Click > SaveData_FixInfo > FindData_Main > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 4011 |
| event | this.btnFix.Click | BtnFix_Click > SaveData_FixInfo > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 4707 |
| event | this.btnFix.Click | BtnFix_Click > Get_IsSaveYn | SCP0013_GET_PLAN_TYPE_SAVE_YN | GET | 3682 |
| event | this.btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo | GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVESHIPMENTPLANFGFIX] | 기타 | 4587 |
| event | this.btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo | SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX_DATASET | SAVE | 4587 |
| event | this.btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo > FindData_Main | SCP0009_GET_SHIPMENT_PLAN_FG | GET | 1438 |
| event | this.btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo > FindData_Main | SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL | GET | 1486 |
| event | this.btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo > FindData_Main | SCP0009_GET_SHIPMENT_PLAN_FG | GET | 1529 |
| event | this.btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo > FindData_Main > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 4011 |
| event | this.btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 4707 |
| event | this.btnUnfix.Click | BtnUnfix_Click > Get_IsSaveYn | SCP0013_GET_PLAN_TYPE_SAVE_YN | GET | 3682 |
| event | this.btnNew.Click | BtnNew_Click > FindData_Main | SCP0009_GET_SHIPMENT_PLAN_FG | GET | 1438 |
| event | this.btnNew.Click | BtnNew_Click > FindData_Main | SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL | GET | 1486 |
| event | this.btnNew.Click | BtnNew_Click > FindData_Main | SCP0009_GET_SHIPMENT_PLAN_FG | GET | 1529 |
| event | this.btnNew.Click | BtnNew_Click > FindData_Main > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 4011 |
| event | this.btnNew.Click | BtnNew_Click > Get_IsSaveYn | SCP0013_GET_PLAN_TYPE_SAVE_YN | GET | 3682 |
| event | this.btnColumn.Click | BtnColumn_Click > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 4011 |
| event | this.btnW26.Click | BtnW26_Click > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 4057 |
| event | this.btnW52.Click | BtnW52_Click > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 4057 |
| event | this.btnWLast.Click | BtnWLast_Click > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 4057 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl > GetLastRange | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GET | 4043 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 4057 |
| button | FindButton | FindButton > FindData_Main | SCP0009_GET_SHIPMENT_PLAN_FG | GET | 1438 |
| button | FindButton | FindButton > FindData_Main | SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL | GET | 1486 |
| button | FindButton | FindButton > FindData_Main | SCP0009_GET_SHIPMENT_PLAN_FG | GET | 1529 |
| button | FindButton | FindButton > FindData_Main > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 4011 |
| button | SaveButton | SaveButton > SaveData_Main | GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVESHIPMENTPLANFGWEEKLY] | 기타 | 3364 |
| button | SaveButton | SaveButton > SaveData_Main | SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_WEEKLY | SAVE | 3364 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main | SCP0009_GET_SHIPMENT_PLAN_FG | GET | 1438 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main | SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL | GET | 1486 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main | SCP0009_GET_SHIPMENT_PLAN_FG | GET | 1529 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 4011 |
| button | SaveButton | SaveButton > SaveData_Main > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 4707 |
| button | SaveButton | SaveButton > SaveData_Main > Get_IsSaveYn | SCP0013_GET_PLAN_TYPE_SAVE_YN | GET | 3682 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | ShipmentPlanFgForm.tsx:61 |
| hook |   | (useTabComboQueries) | ShipmentPlanFgForm.tsx:71 |
| hook |   | (useTabComboQueries) | ShipmentPlanFgForm.tsx:80 |
| hook |   | (useTabComboQueries) | ShipmentPlanFgForm.tsx:88 |
| hook |   | (useTabComboQueries) | ShipmentPlanFgForm.tsx:102 |
| hook |   | (useTabComboQueries) | ShipmentPlanFgForm.tsx:106 |
| hook |   | (useTabComboQueries) | ShipmentPlanFgForm.tsx:107 |
| hook |   | (useTabComboQueries) | ShipmentPlanFgForm.tsx:108 |
| hook |   | (useTabComboQueries) | ShipmentPlanFgForm.tsx:109 |
| hook | main  | SCP0009/main//call-proc | ShipmentPlanFg.tsx:97 |
| hook | calendar  | SCP0009/calendar//call-proc | ShipmentPlanFg.tsx:104 |
| http |   | {?args.path} | ShipmentPlanFg.tsx:206 |
| http | saveYn SEARCH | /SCP0009/saveYn/SEARCH/call-proc | ShipmentPlanFg.tsx:216 |
| http |   | /admin/menu/SCP0009/column | useShipmentPlanFgStore.ts:186 |
| http |   | /admin/menu/SCP0009/measure | useShipmentPlanFgStore.ts:208 |
| http |   | /admin/menu/SCP0009/search-conditions | useShipmentPlanFgStore.ts:239 |

- TO-BE SP: P_SCM0002_GET_BOD_FG_POPUP(bodMaster:SEARCH), P_SCM0002_GET_BODITEM_FOR_SUPPLY_POPUP(bodPopup:SEARCH), P_SCP0009_GET_SHEET_CALENDAR_3SPAN(calendar:SEARCH), P_SCP0009_SAVE_ANL_SHIP_FG_FIX_DATASET_JSON(main:FIX, main:UNFIX), P_SCP0009_SAVE_ANL_SHIP_PLAN_FG_WEEKLY_JSON(main:SAVE), P_SCP0009_GET_SHIPMENT_PLAN_FG(main:SEARCH), P_SCM0001_GET_SCP_DAY_PERIOD(main:W26, main:W52), P_SCM0002_GET_SHIPMENT_PLAN_NEW_CHECK(newCheck:SEARCH), P_SCM0002_SAVE_SHIPMENT_PLAN_NEW(savePopup:SAVE), P_SCP0013_GET_PLAN_SAVE_YN(saveYn:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| PR_SCM_SYS_LOG_BATCH | 기타 | - | SCM_SYS_LOG_BATCH |
| SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SCP_DAY_PERIOD | GET | - | SCM_SYS_CALENDAR_M |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0009_GET_SHIPMENT_PLAN_FG | GET | SCP_ANL_SHIPMENT_PLAN_FIX | DM_MST_ITEM_SINGLE_V, HIST_SCP_ANL_SHIPMENT_PLAN_FG, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_EXFACTORY_RESULT, SCM_DNM_SCS_SHIP_RESULT, SCM_ITEM_M_SN, SCM_MST_ITEM_SN, SCM_MST_MODELING, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_PROJECT, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_MST_SSO_DEPT_INFO, SCM_MST_SSO_USER_INFO, SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCP_ANL_BOD_N_V_PLAN_H, SCP_ANL_SHIPMENT_PLAN_FG, SCP_MST_FINAL_ITEM, SCP_PLAN_VERSION_V, SSP_ANL_SHIP_CONFIRM, SSP_MST_MODEL_USER |
| SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_ANL_PROBLEM_REPORT_PEGGING |
| SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM | GET | - | SCP_ANL_PROBLEM_REPORT_DESC |
| SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL | GET | - | DM_MST_ITEM_SINGLE_V, HIST_SCP_ANL_SHIPMENT_PLAN_FG, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_EXFACTORY_RESULT, SCM_DNM_SCS_SHIP_RESULT, SCM_ITEM_M_SN, SCM_MST_ITEM_SN, SCM_MST_MODELING, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_PROJECT, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_MST_SSO_DEPT_INFO, SCM_MST_SSO_USER_INFO, SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCP_ANL_BOD_N_V_PLAN_H, SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_FIX, SCP_MST_FINAL_ITEM, SCP_PLAN_VERSION_V, SSP_ANL_SHIP_CONFIRM, SSP_MST_MODEL_USER |
| SCP0013_GET_PLAN_TYPE_SAVE_YN | GET | - | SCM_MST_MODELING |
| SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX_DATASET | SAVE | SCP_ANL_SHIPMENT_PLAN_FIX, SCP_ANL_SHIPMENT_PLAN_FIX_H | SCP_ANL_SHIPMENT_PLAN_FG |
| SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_WEEKLY | SAVE | SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_FG_H, SCP_ANL_SHIPMENT_PLAN_FIX, SCP_ANL_SHIPMENT_PLAN_FIX_H | SCM_SYS_CALENDAR_M, SCP_MST_BOD_N_V, SCP_MST_SHIPMENT_LOT_SIZE |

### SCP0010

- 이름: AS-IS Shipment_Plan_SEMI, TO-BE Shipment Plan SEMI(메뉴 SCP0010, 그룹 Supply Plan, 경로 supply/shipment-plan-semi, 사용 Y)
- 유형 Main, 팝업 SCM0002, SCM0002, SCM0002, SCM0002, SCM0002, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0009, SCP0031, SCP0096
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0013 17, SCP0009 16, SCP0011 3, COM0013 1, SCM0002 1
- 쓰는 표 2, 읽는 표 23. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 5: SCM_DNM_EXFACTORY_RESULT, SCP_ANL_SHIPMENT_PLAN_FIX, SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_MST_BOD_ITEM, SCP_PLN_PLANT_ONHAND. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0009, SCP0015, SCP0025, SCP0045, SCP0055, SCP0058, SCP0059, SCP0062

```mermaid
flowchart LR
  SCR["SCP0010"]
  E0["event: this.btnMeasure.Click"]
  SCR --> E0
  P0[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P0
  E1["event: this.Load"]
  SCR --> E1
  E1 --> P0
  P1[("COMMONDATALIST [CODE=LOOKUPCOMMON]")]
  E1 --> P1
  P2[("SCM0001_GET_SCP_DAILY_PLAN_PERIOD<br/>W 0, R 1")]
  E1 --> P2
  P3[("DM0003_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E1 --> P3
  P4[("SCM0001_GET_SCP_DAY_PERIOD<br/>W 0, R 1")]
  E1 --> P4
  E1 --> P1
  E1 --> P1
  E2["event: this.cboBucketType.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P0
  E3["event: this.btnFix.Click"]
  SCR --> E3
  P5[("GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVESHIPMENTPLANSEMIFIX]")]
  E3 --> P5
  P6[("SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_FIX_DATASET<br/>W 2, R 6")]
  E3 --> P6
  P7[("SCP0010_GET_SHIPMENT_PLAN_SEMI<br/>W 0, R 17")]
  E3 --> P7
  E3 --> P0
  P8[("PR_SCM_SYS_LOG_BATCH<br/>W 0, R 0")]
  E3 --> P8
  P9[("SCP0013_GET_PLAN_TYPE_SAVE_YN<br/>W 0, R 1")]
  E3 --> P9
  E4["event: this.btnUnfix.Click"]
  SCR --> E4
  E4 --> P5
  E4 --> P6
  E4 --> P7
  E4 --> P0
  E4 --> P8
  E4 --> P9
  E5["event: cboDivision.SelectedIndexChanged"]
  SCR --> E5
  E5 --> P2
  E5 --> P1
  E5 --> P1
  E6["event: cboPlanDate.SelectedIndexChanged"]
  SCR --> E6
  E6 --> P4
  E7["event: this.btnNew.Click"]
  SCR --> E7
  E7 --> P7
  E7 --> P0
  E7 --> P9
  E8["event: this.btnW26.Click"]
  SCR --> E8
  E8 --> P4
  E9["event: this.btnW52.Click"]
  SCR --> E9
  E9 --> P4
  E10["event: this.btnWLast.Click"]
  SCR --> E10
  E10 --> P4
  E11["button: FindButton"]
  SCR --> E11
  E11 --> P7
  E11 --> P0
  E12["button: SaveButton"]
  SCR --> E12
  P10[("GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVESHIPMENTPLANSEMIWEEKLY]")]
  E12 --> P10
  P11[("SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_WEEKLY<br/>W 4, R 8")]
  E12 --> P11
  P12[("GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVESHIPMENTPLANSEMIDATASET]")]
  E12 --> P12
  P13[("SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_DATASET<br/>W 4, R 5")]
  E12 --> P13
  E12 --> P7
  E12 --> P0
  E12 --> P8
  E12 --> P9
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.btnMeasure.Click | btnMeasure_Click > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 4619 |
| event | this.Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 4619 |
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 337 |
| event | this.Load | Form_Load > InitControls > GetLastRange | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GET | 4655 |
| event | this.Load | Form_Load > InitControls > GetBucketType | DM0003_GET_BUCKET_TYPE_CODE | GET | 1706 |
| event | this.Load | Form_Load > InitControls > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 4669 |
| event | this.Load | Form_Load > InitControls > SetChangedControl > RefreshOperationGroup | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 700 |
| event | this.Load | Form_Load > InitControls > SetChangedControl > RefreshOperationGroup | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 704 |
| event | this.cboBucketType.SelectedIndexChanged | CboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 4619 |
| event | this.btnFix.Click | BtnFix_Click > SaveData_FixInfo | GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVESHIPMENTPLANSEMIFIX] | 기타 | 4254 |
| event | this.btnFix.Click | BtnFix_Click > SaveData_FixInfo | SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_FIX_DATASET | SAVE | 4254 |
| event | this.btnFix.Click | BtnFix_Click > SaveData_FixInfo > FindData_Main | SCP0010_GET_SHIPMENT_PLAN_SEMI | GET | 1026 |
| event | this.btnFix.Click | BtnFix_Click > SaveData_FixInfo > FindData_Main > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 4619 |
| event | this.btnFix.Click | BtnFix_Click > SaveData_FixInfo > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 5002 |
| event | this.btnFix.Click | BtnFix_Click > Get_IsSaveYn | SCP0013_GET_PLAN_TYPE_SAVE_YN | GET | 1504 |
| event | this.btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo | GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVESHIPMENTPLANSEMIFIX] | 기타 | 4254 |
| event | this.btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo | SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_FIX_DATASET | SAVE | 4254 |
| event | this.btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo > FindData_Main | SCP0010_GET_SHIPMENT_PLAN_SEMI | GET | 1026 |
| event | this.btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo > FindData_Main > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 4619 |
| event | this.btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 5002 |
| event | this.btnUnfix.Click | BtnUnfix_Click > Get_IsSaveYn | SCP0013_GET_PLAN_TYPE_SAVE_YN | GET | 1504 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > GetLastRange | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GET | 4655 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl > RefreshOperationGroup | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 700 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl > RefreshOperationGroup | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 704 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 4669 |
| event | this.btnNew.Click | BtnNew_Click > FindData_Main | SCP0010_GET_SHIPMENT_PLAN_SEMI | GET | 1026 |
| event | this.btnNew.Click | BtnNew_Click > FindData_Main > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 4619 |
| event | this.btnNew.Click | BtnNew_Click > Get_IsSaveYn | SCP0013_GET_PLAN_TYPE_SAVE_YN | GET | 1504 |
| event | this.btnW26.Click | BtnW26_Click > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 4669 |
| event | this.btnW52.Click | BtnW52_Click > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 4669 |
| event | this.btnWLast.Click | BtnWLast_Click > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 4669 |
| button | FindButton | FindButton > FindData_Main | SCP0010_GET_SHIPMENT_PLAN_SEMI | GET | 1026 |
| button | FindButton | FindButton > FindData_Main > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 4619 |
| button | SaveButton | SaveButton > SaveData_Main | GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVESHIPMENTPLANSEMIWEEKLY] | 기타 | 2911 |
| button | SaveButton | SaveButton > SaveData_Main | SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_WEEKLY | SAVE | 2911 |
| button | SaveButton | SaveButton > SaveData_Main | GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVESHIPMENTPLANSEMIDATASET] | 기타 | 2915 |
| button | SaveButton | SaveButton > SaveData_Main | SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_DATASET | SAVE | 2915 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main | SCP0010_GET_SHIPMENT_PLAN_SEMI | GET | 1026 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 4619 |
| button | SaveButton | SaveButton > SaveData_Main > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 5002 |
| button | SaveButton | SaveButton > SaveData_Main > Get_IsSaveYn | SCP0013_GET_PLAN_TYPE_SAVE_YN | GET | 1504 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | ShipmentPlanSemiForm.tsx:56 |
| hook |   | (useTabComboQueries) | ShipmentPlanSemiForm.tsx:65 |
| hook |   | (useTabComboQueries) | ShipmentPlanSemiForm.tsx:69 |
| hook |   | (useTabComboQueries) | ShipmentPlanSemiForm.tsx:70 |
| hook |   | (useTabComboQueries) | ShipmentPlanSemiForm.tsx:71 |
| hook |   | (useTabComboQueries) | ShipmentPlanSemiForm.tsx:73 |
| hook | main  | SCP0010/main//call-proc | ShipmentPlanSemi.tsx:93 |
| hook | calendar  | SCP0010/calendar//call-proc | ShipmentPlanSemi.tsx:100 |
| hook |   | (useTabComboQueries) | ShipmentPlanSemi.tsx:185 |
| http | main {action} | /SCP0010/main/{action}/call-proc | ShipmentPlanSemi.tsx:243 |
| http | main SAVE_WEEKLY/SAVE | /SCP0010/main/SAVE_WEEKLY/SAVE/call-proc | ShipmentPlanSemi.tsx:463 |
| http |   | /admin/menu/SCP0010/column | useShipmentPlanSemiStore.ts:202 |
| http |   | /admin/menu/SCP0010/measure | useShipmentPlanSemiStore.ts:222 |
| http |   | /admin/menu/SCP0010/search-conditions | useShipmentPlanSemiStore.ts:242 |
| propagated | main FIX | /SCP0010/main/FIX/call-proc | ShipmentPlanSemi.tsx:297 |
| propagated | main UNFIX | /SCP0010/main/UNFIX/call-proc | ShipmentPlanSemi.tsx:323 |

- TO-BE SP: P_SCM0002_GET_BOD_SEMI_POPUP(bodMaster:SEARCH), P_SCM0002_GET_BODITEM_FOR_SUPPLY_POPUP(bodPopup:SEARCH), P_SCP0009_GET_SHEET_CALENDAR_3SPAN(calendar:SEARCH), P_SCP0010_SAVE_SEMI_FIX_DS(main:FIX, main:UNFIX), P_SCP0010_SAVE_SEMI_DATASET(main:SAVE), P_SCP0010_SAVE_SEMI_WEEKLY(main:SAVE_WEEKLY), P_SCP0010_GET_SHIP_PLAN_SEMI(main:SEARCH), P_SCM0002_GET_SHIPMENT_PLAN_NEW_CHECK(newCheck:SEARCH), P_SCM0002_SAVE_SHIPMENT_PLAN_NEW(savePopup:SAVE)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| PR_SCM_SYS_LOG_BATCH | 기타 | - | SCM_SYS_LOG_BATCH |
| SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SCP_DAY_PERIOD | GET | - | SCM_SYS_CALENDAR_M |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0010_GET_SHIPMENT_PLAN_SEMI | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_EXFACTORY_RESULT, SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_MODELING, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCP_ANL_BOD_N_V_PLAN_H, SCP_ANL_SHIPMENT_PLAN_FIX, SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_MST_SHIPMENT_SEMI_DEPT_DAY, SCP_PLAN_VERSION_V, SCP_PLN_PLANT_ONHAND |
| SCP0011_GET_LAST_PLAN_VERSION | GET | - | - |
| SCP0013_GET_PLAN_TYPE_SAVE_YN | GET | - | SCM_MST_MODELING |
| SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_FIX_DATASET | SAVE | SCP_ANL_SHIPMENT_PLAN_FIX, SCP_ANL_SHIPMENT_PLAN_FIX_H | SCM_MST_BUCKET, SCM_MST_DIVISION, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCP_MST_BOD, SCP_MST_BOD_ITEM |
| SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_DATASET | SAVE | SCP_ANL_SHIPMENT_PLAN_FIX, SCP_ANL_SHIPMENT_PLAN_FIX_H, SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_ANL_SHIPMENT_PLAN_SEMI_H | SCM_MST_DIVISION, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCP_MST_BOD, SCP_MST_BOD_ITEM |
| SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_WEEKLY | SAVE | SCP_ANL_SHIPMENT_PLAN_FIX, SCP_ANL_SHIPMENT_PLAN_FIX_H, SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_ANL_SHIPMENT_PLAN_SEMI_H | SCM_MST_DIVISION, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_SYS_CALENDAR_M, SCP_MST_BOD, SCP_MST_BOD_ITEM, SCP_MST_BOD_N_V, SCP_MST_SHIPMENT_LOT_SIZE |

### SCP0031

- 이름: AS-IS GlobalPSI, TO-BE Global PSI(메뉴 SCP0031, 그룹 Supply Plan, 경로 supply/global-psi, 사용 Y)
- 유형 Main, 팝업 SCM0002, SCM0002, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0009, SCP0037, SCP0095, SCP0097, SCP0100, SCP0126
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0025 14, SCP0013 7, SCP0100 7, SCP0095 2, SCM0002 2, SCP0010 1, SCP0009 1, DMF0003 1, DMF0021 1
- 쓰는 표 0, 읽는 표 19. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 6: DM_PLN_SALES_PLAN_RESULT, SCM_DNM_EXFACTORY_RESULT, SCP_ANL_PSI_GLOBAL, SCP_ANL_TACT_TIME, SCP_ANL_WORKING_TIME, SCP_MST_FINAL_ITEM

```mermaid
flowchart LR
  SCR["SCP0031"]
  E0["event: this.btnMeasure.Click"]
  SCR --> E0
  P0[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P0
  E1["event: this.Load"]
  SCR --> E1
  E1 --> P0
  P1[("DM0003_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E1 --> P1
  P2[("COMMONDATALIST [CODE=FROMSITEBYDIVISION]")]
  E1 --> P2
  P3[("COMMONDATALIST [CODE=TOSITEBYDIVISION]")]
  E1 --> P3
  E2["event: this.cboBucketType.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P0
  E3["event: this.chkAll.CheckedChanged"]
  SCR --> E3
  E3 --> P0
  E4["event: cboDivision.SelectedIndexChanged"]
  SCR --> E4
  E4 --> P2
  E4 --> P3
  E5["button: FindButton"]
  SCR --> E5
  P4[("SCP0031_GET_GLOBAL_PSI<br/>W 0, R 19")]
  E5 --> P4
  E5 --> P0
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.btnMeasure.Click | btnMeasure_Click > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 827 |
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 827 |
| event | this.Load | Form_Load > InitControls > GetBucketType | DM0003_GET_BUCKET_TYPE_CODE | GET | 805 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=FROMSITEBYDIVISION] | 기타 | 425 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=TOSITEBYDIVISION] | 기타 | 450 |
| event | this.cboBucketType.SelectedIndexChanged | CboBucketType_SelectedIndexChanged > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 827 |
| event | this.chkAll.CheckedChanged | ChkAll_CheckedChanged > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 827 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=FROMSITEBYDIVISION] | 기타 | 425 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=TOSITEBYDIVISION] | 기타 | 450 |
| button | FindButton | FindButton > FindData_Main | SCP0031_GET_GLOBAL_PSI | GET | 575 |
| button | FindButton | FindButton > FindData_Main > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 827 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | GlobalPsiForm.tsx:87 |
| hook |   | (useTabComboQueries) | GlobalPsiForm.tsx:91 |
| hook |   | (useTabComboQueries) | GlobalPsi.tsx:58 |
| hook | main  | SCP0031/main//call-proc | GlobalPsi.tsx:77 |
| hook | calendar  | SCP0031/calendar//call-proc | GlobalPsi.tsx:98 |
| http |   | {?{comboId:PLAN_PERIOD_COMBO_ID,planName:sc.planStartYyyymmdd,divisionId:sc.divisi} | GlobalPsi.tsx:162 |
| http |   | /admin/menu/SCP0031/column | useGlobalPsiStore.ts:171 |
| http |   | /admin/menu/SCP0031/measure | useGlobalPsiStore.ts:199 |
| http |   | /admin/menu/SCP0031/search-conditions | useGlobalPsiStore.ts:220 |

- TO-BE SP: P_SCP0009_GET_SHEET_CALENDAR_3SPAN(calendar:SEARCH), P_SCP0031_GET_GLOBAL_PSI(main:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0031_GET_GLOBAL_PSI | GET | - | DM_PLN_SALES_PLAN_RESULT, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_EXFACTORY_RESULT, SCM_DNM_PRODUCT_RESULT_V, SCM_MST_FINAL_ITEM_V, SCM_MST_ITEM_SN, SCM_MST_MODEL_FINAL_ITEM_BOM_V, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_MST_SSO_DEPT_INFO, SCM_MST_SSO_USER_INFO, SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCP_ANL_BOD_N_V_PLAN_H, SCP_ANL_PSI_GLOBAL, SCP_ANL_TACT_TIME, SCP_ANL_WORKING_TIME, SCP_MST_FINAL_ITEM |

### SCP0095

- 이름: AS-IS GlobalPSI_Elec, TO-BE Global PSI Elec(메뉴 SCP0095, 그룹 Supply Plan, 경로 supply/global-psi-elec, 사용 Y)
- 유형 Main, 팝업 SCM0002, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0031, SCP0100
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0013 16, SCP0100 15, COM0013 2, SCP0025 2, DMF0021 1, SCP0111 1, SCP0031 1, SCP0053 1
- 쓰는 표 1, 읽는 표 9. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCP_RPT_ELEC_PSI

```mermaid
flowchart LR
  SCR["SCP0095"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P0
  P1[("SCM0001_GET_SCP_DAY_PERIOD<br/>W 0, R 1")]
  E0 --> P1
  P2[("DM0003_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E0 --> P2
  E1["event: this.cboPlanDate.SelectedIndexChanged"]
  SCR --> E1
  E1 --> P1
  E2["event: this.btnMeasure.Click"]
  SCR --> E2
  E2 --> P0
  E3["button: FindButton"]
  SCR --> E3
  P3[("SCP0095_GET_GLOBAL_PSI_ELEC<br/>W 1, R 7")]
  E3 --> P3
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > CreateSpread > InitSpread > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 956 |
| event | this.Load | Form_Load > InitControls > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 830 |
| event | this.Load | Form_Load > InitControls > GetBucketType | DM0003_GET_BUCKET_TYPE_CODE | GET | 393 |
| event | this.cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 830 |
| event | this.btnMeasure.Click | btnMeasure_Click > InitSpread > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 956 |
| button | FindButton | FindButton > FindData > FindDataMain | SCP0095_GET_GLOBAL_PSI_ELEC | GET | 763 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | GlobalPsiElecForm.tsx:73 |
| hook |   | (useTabComboQueries) | GlobalPsiElecForm.tsx:75 |
| hook |   | (useTabComboQueries) | GlobalPsiElecForm.tsx:77 |
| hook | globalPsiElec  | SCP0095/globalPsiElec//call-proc | GlobalPsiElec.tsx:73 |
| hook | calendar  | SCP0095/calendar//call-proc | GlobalPsiElec.tsx:98 |
| http |   | /admin/menu/SCP0095/column | useGlobalPsiElecStore.ts:146 |
| http |   | /admin/menu/SCP0095/measure | useGlobalPsiElecStore.ts:169 |
| http |   | /admin/menu/SCP0095/search-conditions | useGlobalPsiElecStore.ts:192 |

- TO-BE SP: P_SCP0009_GET_SHEET_CALENDAR_3SPAN(calendar:SEARCH), P_SCP0095_GET_GLOBAL_PSI_ELEC(globalPsiElec:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCM0001_GET_SCP_DAY_PERIOD | GET | - | SCM_SYS_CALENDAR_M |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0095_GET_GLOBAL_PSI_ELEC | GET | SCM_SYS_CALENDAR_M | SCM_MST_ITEM_SN, SCM_MST_PLAN, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCM_MST_TITLESET_USER, SCP_MST_OPERATION_LT, SCP_RPT_ELEC_PSI |

### SCP0100

- 이름: AS-IS Global_PSI_Report, TO-BE Global PSI New(메뉴 SCP0100, 그룹 Supply Plan, 경로 supply/global-psi-report, 사용 Y)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0016, SCP0017, SCP0018, SCP0031, SCP0037, SCP0095, SCP0101, SCP0104, SCP0105, SCP0106, SCP0108, SCP0123
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0031 11, SCM0002 3, DMF0021 2, SCP0098 1, SCP0111 1, COM0013 1, COM0005 1, SCP0025 1, SCP0053 1, SCP0095 1
- 쓰는 표 0, 읽는 표 13. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 5: SCP_MST_FINAL_ITEM, SCP_RPT_GLOBAL_PSI_MD_DETAIL_MM, SCP_RPT_GLOBAL_PSI_MD_DETAIL_WW, SCP_RPT_GLOBAL_PSI_MD_MM, SCP_RPT_GLOBAL_PSI_MD_WW

```mermaid
flowchart LR
  SCR["SCP0100"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0100_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P0
  P1[("PLAN_END_DATE}]")]
  E0 --> P1
  P2[("SCP0100_GET_PLAN_DATE<br/>W 0, R 5")]
  E0 --> P2
  E1["event: this.Shown"]
  SCR --> E1
  P3[("SCP0100_GET_SITE<br/>W 0, R 2")]
  E1 --> P3
  E2["event: cboPlanDate.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P0
  E2 --> P1
  E3["event: cboBucketType.SelectedIndexChanged"]
  SCR --> E3
  P4[("SCP0100_GET_GLOBAL_PSI_REPORT<br/>W 0, R 11")]
  E3 --> P4
  E4["event: cboSearchLevel.SelectedIndexChanged"]
  SCR --> E4
  E4 --> P4
  E5["event: rgrpSearchLevel.SelectedIndexChanged"]
  SCR --> E5
  E5 --> P0
  E6["event: this.btnMeasure.Click"]
  SCR --> E6
  E6 --> P0
  E7["event: this.btnColumn.Click"]
  SCR --> E7
  E7 --> P0
  E8["event: dCalendar.ValueChanged"]
  SCR --> E8
  E8 --> P0
  E9["button: FindButton"]
  SCR --> E9
  E9 --> P4
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | SCP0100_GET_SHEET_CALENDAR_3SPAN | GET | 1326 |
| event | this.Load | Form_Load > InitControls > SetCalendar > GetDayRange > GetPlanEndDate | PLAN_END_DATE}] | 기타 | 2035 |
| event | this.Load | Form_Load > InitControls > GetPlanDate | SCP0100_GET_PLAN_DATE | GET | 1365 |
| event | this.Shown | SCP0100_Global_PSI_Report_Shown > InitControlsAfter > RefreshToSite > GetSiteList | SCP0100_GET_SITE | GET | 1342 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > InitSpread > GetSpdTitle | SCP0100_GET_SHEET_CALENDAR_3SPAN | GET | 1326 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > SetCalendar > GetDayRange > GetPlanEndDate | PLAN_END_DATE}] | 기타 | 2035 |
| event | cboBucketType.SelectedIndexChanged | CboBucketType_SelectedIndexChanged > FindData > FindDataMain | SCP0100_GET_GLOBAL_PSI_REPORT | GET | 1239 |
| event | cboSearchLevel.SelectedIndexChanged | CboSearchLevel_SelectedIndexChanged > FindData > FindDataMain | SCP0100_GET_GLOBAL_PSI_REPORT | GET | 1239 |
| event | rgrpSearchLevel.SelectedIndexChanged | rgrpSearchLevel_SelectedIndexChanged > InitSpread > GetSpdTitle | SCP0100_GET_SHEET_CALENDAR_3SPAN | GET | 1326 |
| event | this.btnMeasure.Click | btnMeasure_Click > InitSpread > GetSpdTitle | SCP0100_GET_SHEET_CALENDAR_3SPAN | GET | 1326 |
| event | this.btnColumn.Click | BtnColumn_Click > InitSpread > GetSpdTitle | SCP0100_GET_SHEET_CALENDAR_3SPAN | GET | 1326 |
| event | dCalendar.ValueChanged | DCalendar_ValueChanged > InitSpread > GetSpdTitle | SCP0100_GET_SHEET_CALENDAR_3SPAN | GET | 1326 |
| button | FindButton | FindButton > FindData > FindDataMain | SCP0100_GET_GLOBAL_PSI_REPORT | GET | 1239 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | GlobalPsiReportForm.tsx:118 |
| hook |   | (useTabLookupQueries) | GlobalPsiReportForm.tsx:125 |
| hook | site  | SCP0100/site//call-proc | GlobalPsiReportForm.tsx:137 |
| hook | site  | SCP0100/site//call-proc | GlobalPsiReportForm.tsx:148 |
| hook | planDate  | SCP0100/planDate//call-proc | GlobalPsiReportForm.tsx:165 |
| http |   | {?{comboId:PLAN_END_DATE_COMBO_ID,divisionId:PLAN_END_DATE_DIVISION,planName:planS} | GlobalPsiReportForm.tsx:273 |
| hook | report  | SCP0100/report//call-proc | GlobalPsiReport.tsx:73 |
| hook | searchLevel  | SCP0100/searchLevel//call-proc | GlobalPsiReport.tsx:80 |
| hook | searchLevelDetail  | SCP0100/searchLevelDetail//call-proc | GlobalPsiReport.tsx:87 |
| hook | calendar  | SCP0100/calendar//call-proc | GlobalPsiReport.tsx:140 |
| http |   | /admin/menu/SCP0100/column | useGlobalPsiReportStore.ts:150 |
| http |   | /admin/menu/SCP0100/measure | useGlobalPsiReportStore.ts:274 |
| http |   | /admin/menu/SCP0100/search-conditions | useGlobalPsiReportStore.ts:295 |

- TO-BE SP: P_SCP0100_GET_SHEET_CALENDAR_3SPAN(calendar:SEARCH), P_SCP0100_GET_PLAN_DATE(planDate:SEARCH), P_SCP0100_GET_GLOBAL_PSI_REPORT(report:SEARCH, searchLevel:SEARCH, searchLevelDetail:SEARCH), P_SCP0100_GET_SITE(site:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0100_GET_GLOBAL_PSI_REPORT | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCM_MST_SHEET_COLUMNS, SCM_MST_SHEET_MEASURE, SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCP_MST_FINAL_ITEM, SCP_RPT_GLOBAL_PSI_MD_DETAIL_MM, SCP_RPT_GLOBAL_PSI_MD_DETAIL_WW, SCP_RPT_GLOBAL_PSI_MD_MM, SCP_RPT_GLOBAL_PSI_MD_WW |
| SCP0100_GET_PLAN_DATE | GET | - | SCM_SYS_CALENDAR_M, SCP_PLAN_VERSION_V, SCP_PLN_INTERFACE_YN, SCP_RPT_GLOBAL_PSI_MD_MM, SCP_RPT_GLOBAL_PSI_MD_WW |
| SCP0100_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0100_GET_SITE | GET | - | SCP_RPT_GLOBAL_PSI_MD_MM, SCP_RPT_GLOBAL_PSI_MD_WW |

### SCP0111

- 이름: AS-IS IntegrationPSI, TO-BE Integration PSI(메뉴 SCP0111, 그룹 Supply Plan, 경로 supply/integration-psi, 사용 Y)
- 유형 Main, 팝업 SCM0002, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0055, SCP0095, SCP0100
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCM0002 4, SCP0049 2, SCP0047 2, SCP0006 2, COM0013 2, SSP0021 2, SCP0098 1, DMF0021 1, SSP0060 1, SCP0013 1, SCP0134 1, SCP0025 1, SCP0110 1
- 쓰는 표 1, 읽는 표 20. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 6: SCP_ANL_PSI_INTEGRATION, SCP_MST_BOM_ELEC, SCP_MST_CELL_PROD_ASSY_MAP, SCP_MST_FINAL_ITEM, SCP_MST_FORMATION, SCP_MST_ITEM_CELL_CF. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0113

```mermaid
flowchart LR
  SCR["SCP0111"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0111_GET_ESS_PACK_LINE<br/>W 0, R 2")]
  E0 --> P0
  P1[("COMMONDATALIST [CODE=CALENDARMONTH]")]
  E0 --> P1
  P2[("DM0003_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E0 --> P2
  E0 --> P1
  E0 --> P1
  E1["event: cboDivision.SelectedIndexChanged"]
  SCR --> E1
  E1 --> P1
  E1 --> P1
  E2["event: cboPlanDate.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P1
  E2 --> P1
  E2 --> P1
  E3["event: cboPlanType.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P1
  E3 --> P1
  E4["event: _defaultDataModel.Changed"]
  SCR --> E4
  E4 --> P1
  E5["button: FindButton"]
  SCR --> E5
  P3[("SCP0111_GET_INTEGRATION_PSI<br/>W 0, R 7")]
  E5 --> P3
  E5 --> P1
  E6["button: EditButton"]
  SCR --> E6
  E6 --> P1
  P4[("COMMONDATALIST [CODE=LOOKUPCOMMON]")]
  E6 --> P4
  E7["button: SaveButton"]
  SCR --> E7
  P5[("SCP0111_SAVE_INTEGRATION_PSI_ADMIN<br/>W 1, R 0")]
  E7 --> P5
  P6[("SCP0111_SAVE_INTEGRATION_PSI<br/>W 1, R 13")]
  E7 --> P6
  E7 --> P1
  E7 --> P1
  E7 --> P1
  E7 --> P4
  E7 --> P3
  E7 --> P1
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > GetEssPackLineAll | SCP0111_GET_ESS_PACK_LINE | GET | 490 |
| event | this.Load | Form_Load > CreateSpread > InitSpread > SetCalendar | COMMONDATALIST [CODE=CALENDARMONTH] | 기타 | 345 |
| event | this.Load | Form_Load > InitControls > GetBucketType | DM0003_GET_BUCKET_TYPE_CODE | GET | 1095 |
| event | this.Load | Form_Load > InitControls > SetChangedPeriod | COMMONDATALIST [CODE=CALENDARMONTH] | 기타 | 287 |
| event | this.Load | Form_Load > InitControls > SetChangedPeriod | COMMONDATALIST [CODE=CALENDARMONTH] | 기타 | 288 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedPeriod | COMMONDATALIST [CODE=CALENDARMONTH] | 기타 | 287 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedPeriod | COMMONDATALIST [CODE=CALENDARMONTH] | 기타 | 288 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > InitSpread > SetCalendar | COMMONDATALIST [CODE=CALENDARMONTH] | 기타 | 345 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > SetChangedPeriod | COMMONDATALIST [CODE=CALENDARMONTH] | 기타 | 287 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > SetChangedPeriod | COMMONDATALIST [CODE=CALENDARMONTH] | 기타 | 288 |
| event | cboPlanType.SelectedIndexChanged | CboPlanType_SelectedIndexChanged > SetChangedPeriod | COMMONDATALIST [CODE=CALENDARMONTH] | 기타 | 287 |
| event | cboPlanType.SelectedIndexChanged | CboPlanType_SelectedIndexChanged > SetChangedPeriod | COMMONDATALIST [CODE=CALENDARMONTH] | 기타 | 288 |
| event | _defaultDataModel.Changed | _defaultDataModel_Changed | COMMONDATALIST [CODE=CALENDARMONTH] | 기타 | 1980 |
| button | FindButton | FindButton > FindData_Main | SCP0111_GET_INTEGRATION_PSI | GET | 874 |
| button | FindButton | FindButton > FindData_Main > InitSpread > SetCalendar | COMMONDATALIST [CODE=CALENDARMONTH] | 기타 | 345 |
| button | EditButton | EditButton | COMMONDATALIST [CODE=CALENDARMONTH] | 기타 | 554 |
| button | EditButton | EditButton | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 622 |
| button | SaveButton | SaveButton > SaveData | SCP0111_SAVE_INTEGRATION_PSI_ADMIN | SAVE | 1379 |
| button | SaveButton | SaveButton > SaveData | SCP0111_SAVE_INTEGRATION_PSI | SAVE | 1637 |
| button | SaveButton | SaveButton > SaveData | COMMONDATALIST [CODE=CALENDARMONTH] | 기타 | 1154 |
| button | SaveButton | SaveButton > SaveData | COMMONDATALIST [CODE=CALENDARMONTH] | 기타 | 1242 |
| button | SaveButton | SaveButton > SaveData | COMMONDATALIST [CODE=CALENDARMONTH] | 기타 | 1511 |
| button | SaveButton | SaveButton > SaveData | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 1205 |
| button | SaveButton | SaveButton > SaveData > FindData_Main | SCP0111_GET_INTEGRATION_PSI | GET | 874 |
| button | SaveButton | SaveButton > SaveData > FindData_Main > InitSpread > SetCalendar | COMMONDATALIST [CODE=CALENDARMONTH] | 기타 | 345 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | IntegrationPsiForm.tsx:81 |
| hook |   | (useTabLookupQueries) | IntegrationPsiForm.tsx:91 |
| hook |   | (useTabComboQueries) | IntegrationPsiGrid.tsx:145 |
| hook |   | (useTabLookupQueries) | IntegrationPsiGrid.tsx:148 |
| hook | main  | SCP0111/main//call-proc | IntegrationPsi.tsx:173 |
| hook | essPackLine  | SCP0111/essPackLine//call-proc | IntegrationPsi.tsx:190 |
| hook |   | (useTabLookupQueries) | IntegrationPsi.tsx:239 |
| hook |   | (useTabComboQueries) | IntegrationPsi.tsx:293 |
| http |   | /admin/menu/SCP0111/column | useIntegrationPsiStore.ts:200 |
| http |   | /admin/menu/SCP0111/measure | useIntegrationPsiStore.ts:221 |
| http |   | /admin/menu/SCP0111/search-conditions | useIntegrationPsiStore.ts:243 |
| http | main {action} | /SCP0111/main/{action}/call-proc | integrationPsiApi.ts:46 |

- TO-BE SP: P_SCP0111_GET_ESS_PACK_LINE(essPackLine:SEARCH), P_SCP0111_SAVE_INTEGRATION_PSI(main:SAVE), P_SCP0111_SAVE_PSI_ADMIN(main:SAVEDETAIL), P_SCP0111_GET_INTEGRATION_PSI(main:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| SCP0111_GET_ESS_PACK_LINE | GET | - | SCM_MST_LINE_OSP, SCM_MST_SITE |
| SCP0111_GET_INTEGRATION_PSI | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCP_ANL_PSI_INTEGRATION, SCP_MST_FINAL_ITEM, SCP_MST_ITEM_CELL_CF |
| SCP0111_SAVE_INTEGRATION_PSI | SAVE | SCP_ANL_PSI_INTEGRATION | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_BOM_EFFECTIVE_SN_V, SCM_MST_ITEM_SN, SCM_MST_MODEL_FINAL_ITEM_BOM_V, SCM_MST_SITE, SCM_MST_YIELD_VER_H_V, SCM_SYS_LOG_BATCH, SCP_MST_BOM_ELEC, SCP_MST_CELL_PROD_ASSY_MAP, SCP_MST_FINAL_ITEM, SCP_MST_FORMATION, SCP_MST_FORMATION_V, SCP_MST_TACT_TIME_OSP |
| SCP0111_SAVE_INTEGRATION_PSI_ADMIN | SAVE | SCP_ANL_PSI_INTEGRATION | SCM_SYS_LOG_BATCH |

### SCP0024

- 이름: AS-IS ProductionPlanFix, TO-BE Production Plan Fix(메뉴 SCP0024, 그룹 Supply Plan, 경로 supply/production-plan-fix, 사용 Y)
- 유형 Main, 팝업 SCM0002, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0013, SCP0025
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0013 13, SCP0025 7, SCP0020 3, DMF0082 1
- 쓰는 표 1, 읽는 표 8. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 2: SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0013, SCP0015, SCP0029, SCP0057, SCP0061

```mermaid
flowchart LR
  SCR["SCP0024"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P0
  P1[("SCM0001_GET_SCP_DAILY_PLAN_PERIOD<br/>W 0, R 1")]
  E0 --> P1
  P2[("DM0003_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E0 --> P2
  P3[("SCM0001_GET_SCP_DAY_PERIOD<br/>W 0, R 1")]
  E0 --> P3
  E1["event: cboDivision.SelectedIndexChanged"]
  SCR --> E1
  E1 --> P1
  E2["event: btnUnfix.Click"]
  SCR --> E2
  P4[("GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEPRODUCTIONPLANFIX]")]
  E2 --> P4
  P5[("SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET<br/>W 2, R 4")]
  E2 --> P5
  P6[("SCP0024_GET_PRODUCTION_PLAN_FIX<br/>W 0, R 2")]
  E2 --> P6
  E2 --> P0
  P7[("PR_SCM_SYS_LOG_BATCH<br/>W 0, R 0")]
  E2 --> P7
  E3["event: this.btnW26.Click"]
  SCR --> E3
  E3 --> P3
  E4["event: this.btnW52.Click"]
  SCR --> E4
  E4 --> P3
  E5["event: this.btnWLast.Click"]
  SCR --> E5
  E5 --> P3
  E6["button: FindButton"]
  SCR --> E6
  E6 --> P6
  E6 --> P0
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1151 |
| event | this.Load | Form_Load > InitControls > GetLastRange | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GET | 1177 |
| event | this.Load | Form_Load > InitControls > RefreshBucketType > GetBucketType | DM0003_GET_BUCKET_TYPE_CODE | GET | 765 |
| event | this.Load | Form_Load > InitControls > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 1190 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > GetLastRange | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GET | 1177 |
| event | btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U | GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEPRODUCTIONPLANFIX] | 기타 | 1494 |
| event | btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U | SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET | SAVE | 1494 |
| event | btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U > FindData_Main | SCP0024_GET_PRODUCTION_PLAN_FIX | GET | 876 |
| event | btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U > FindData_Main > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1151 |
| event | btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 1553 |
| event | this.btnW26.Click | BtnW26_Click > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 1190 |
| event | this.btnW52.Click | BtnW52_Click > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 1190 |
| event | this.btnWLast.Click | BtnWLast_Click > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 1190 |
| button | FindButton | FindButton > FindData_Main | SCP0024_GET_PRODUCTION_PLAN_FIX | GET | 876 |
| button | FindButton | FindButton > FindData_Main > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1151 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | ProductionPlanFixForm.tsx:51 |
| hook |   | (useTabLookupQueries) | ProductionPlanFixForm.tsx:60 |
| hook | main  | SCP0024/main//call-proc | ProductionPlanFix.tsx:67 |
| hook | main  | SCP0024/main//call-proc | ProductionPlanFix.tsx:78 |
| http |   | {?{comboId:'SCM0001_GET_SCP_DAY_PERIOD',mnuId:MENU_ID,fromDate:'',offsetDay:String} | ProductionPlanFix.tsx:171 |
| http |   | /admin/menu/SCP0024/column | useProductionPlanFixStore.ts:142 |
| http |   | /admin/menu/SCP0024/measure | useProductionPlanFixStore.ts:163 |
| http |   | /admin/menu/SCP0024/search-conditions | useProductionPlanFixStore.ts:186 |

- TO-BE SP: P_SCP0024_GET_PROD_PLAN_FIX(main, main:SEARCH), P_SCP0024_SAVE_PLAN_FIX_DS(main:SAVE)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| PR_SCM_SYS_LOG_BATCH | 기타 | - | SCM_SYS_LOG_BATCH |
| SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SCP_DAY_PERIOD | GET | - | SCM_SYS_CALENDAR_M |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0024_GET_PRODUCTION_PLAN_FIX | GET | - | SCM_SYS_CALENDAR_M, SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0024_SAVE_PRODUCTION_PLAN_FIX | SAVE | SCP_ANL_PRODUCTION_PLAN_FIX, SCP_ANL_PRODUCTION_PLAN_FIX_H | SCM_SYS_LOG_BATCH |
| SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET | SAVE | SCP_ANL_PRODUCTION_PLAN_FIX, SCP_ANL_PRODUCTION_PLAN_FIX_H | SCM_MST_DIVISION, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCP_ANL_PRODUCTION_PLAN |

### SCP0025

- 이름: AS-IS ShipmentPlanFix, TO-BE Shipment Plan Fix(메뉴 SCP0025, 그룹 Supply Plan, 경로 supply/supply-plan/shipment-plan-fix, 사용 Y)
- 유형 Main, 팝업 SCM0002, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCM0014, SCP0009, SCP0011, SCP0013, SCP0016, SCP0017, SCP0018, SCP0019, SCP0023, SCP0024, SCP0028, SCP0031, SCP0037, SCP0039, SCP0041, SCP0053, SCP0095, SCP0096, SCP0100, SCP0108, SCP0111, SCP0114, SCP0122, SCP0123, SCP0124, SCP0126, SCP0127, SCP0129, SCP0130, SCP0133
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0024 13, SSP0015 8, SSP0200 3, SCP0013 2, COM0013 1
- 쓰는 표 0, 읽는 표 14. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 2: SCP_ANL_SHIPMENT_PLAN_FIX, SCP_MST_BOD_ITEM

```mermaid
flowchart LR
  SCR["SCP0025"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P0
  P1[("COMMONDATALIST [CODE=SPREADTITLE]")]
  E0 --> P1
  P2[("SCM0001_GET_SCP_DAY_PERIOD<br/>W 0, R 1")]
  E0 --> P2
  P3[("COMMONDATALIST [CODE=LOOKUPCOMMON]")]
  E0 --> P3
  E0 --> P3
  P4[("SCM0001_GET_SCP_DAILY_PLAN_PERIOD<br/>W 0, R 1")]
  E0 --> P4
  P5[("DM0003_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E0 --> P5
  E1["event: this.cboDivision.SelectedIndexChanged"]
  SCR --> E1
  E1 --> P4
  E2["event: btnUnfix.Click"]
  SCR --> E2
  P6[("GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVESHIPMENTPLANFIX]")]
  E2 --> P6
  P7[("SCP0025_SAVE_SHIPMENT_PLAN_FIX_DATASET<br/>W 1, R 7")]
  E2 --> P7
  P8[("SCP0025_GET_SHIPMENT_PLAN_FIX<br/>W 0, R 3")]
  E2 --> P8
  E2 --> P0
  E2 --> P1
  P9[("PR_SCM_SYS_LOG_BATCH<br/>W 0, R 0")]
  E2 --> P9
  E3["event: this.btnW26.Click"]
  SCR --> E3
  E3 --> P2
  E4["event: this.btnW52.Click"]
  SCR --> E4
  E4 --> P2
  E5["event: this.btnWLast.Click"]
  SCR --> E5
  E5 --> P2
  E6["button: FindButton"]
  SCR --> E6
  E6 --> P8
  E6 --> P0
  E6 --> P1
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1182 |
| event | this.Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | COMMONDATALIST [CODE=SPREADTITLE] | 기타 | 280 |
| event | this.Load | Form_Load > CreateSpread > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 743 |
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 192 |
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 195 |
| event | this.Load | Form_Load > InitControls > GetLastRange | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GET | 729 |
| event | this.Load | Form_Load > InitControls > GetBucketType | DM0003_GET_BUCKET_TYPE_CODE | GET | 227 |
| event | this.cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > GetLastRange | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GET | 729 |
| event | btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U | GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVESHIPMENTPLANFIX] | 기타 | 1097 |
| event | btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U | SCP0025_SAVE_SHIPMENT_PLAN_FIX_DATASET | SAVE | 1097 |
| event | btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U > FindData_Main | SCP0025_GET_SHIPMENT_PLAN_FIX | GET | 541 |
| event | btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U > FindData_Main > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1182 |
| event | btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U > FindData_Main > InitSpread_2 > GetSpdTitle | COMMONDATALIST [CODE=SPREADTITLE] | 기타 | 280 |
| event | btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 1156 |
| event | this.btnW26.Click | BtnW26_Click > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 743 |
| event | this.btnW52.Click | BtnW52_Click > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 743 |
| event | this.btnWLast.Click | BtnWLast_Click > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 743 |
| button | FindButton | FindButton > FindData_Main | SCP0025_GET_SHIPMENT_PLAN_FIX | GET | 541 |
| button | FindButton | FindButton > FindData_Main > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1182 |
| button | FindButton | FindButton > FindData_Main > InitSpread_2 > GetSpdTitle | COMMONDATALIST [CODE=SPREADTITLE] | 기타 | 280 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | ShipmentPlanFixForm.tsx:51 |
| hook |   | (useTabLookupQueries) | ShipmentPlanFixForm.tsx:55 |
| hook | main  | SCP0025/main//call-proc | ShipmentPlanFix.tsx:57 |
| hook | main  | SCP0025/main//call-proc | ShipmentPlanFix.tsx:67 |
| hook |   | (useTabComboQueries) | ShipmentPlanFix.tsx:84 |
| http |   | /admin/menu/SCP0025/column | useShipmentPlanFixStore.ts:137 |
| http | main GET_SCP_DAY_PERIOD | /SCP0025/main/GET_SCP_DAY_PERIOD/call-proc | useShipmentPlanFixStore.ts:161 |
| http |   | /admin/menu/SCP0025/search-conditions | useShipmentPlanFixStore.ts:187 |

- TO-BE SP: P_SCM0001_GET_SCP_DAY_PERIOD(main:GET_SCP_DAY_PERIOD), P_SCP0025_SAVE_FIX_DATASET(main:SAVE), P_SCP0025_GET_SHIP_PLAN_FIX(main:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| PR_SCM_SYS_LOG_BATCH | 기타 | - | SCM_SYS_LOG_BATCH |
| SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SCP_DAY_PERIOD | GET | - | SCM_SYS_CALENDAR_M |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0025_GET_SHIPMENT_PLAN_FIX | GET | - | SCM_SYS_CALENDAR_M, SCP_ANL_SHIPMENT_PLAN_FIX, SCP_MST_BOD_N_V |
| SCP0025_SAVE_SHIPMENT_PLAN_FIX_DATASET | SAVE | SCP_ANL_SHIPMENT_PLAN_FIX_H | SCM_MST_BUCKET, SCM_MST_DIVISION, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCP_ANL_SHIPMENT_PLAN_FIX, SCP_MST_BOD, SCP_MST_BOD_ITEM |

### SCP0126

- 이름: AS-IS CAPA, TO-BE OPT CAPA(메뉴 SCP0126, 그룹 OPT Plan, 경로 supply/opt-capa, 사용 Y)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0124, SCP0128, SCP0131, SCP0133
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0006 4, SCP0005 3, SCM0008 2, SCP0114 2, DMF0009 1, SCP0120 1, SSP0025 1, SCP0031 1, SCM0002 1, COM0008 1, SCP0025 1
- 쓰는 표 8, 읽는 표 24. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCP_MST_CAPA_LINE

```mermaid
flowchart LR
  SCR["SCP0126"]
  E0["event: btnBatchSave.Click"]
  SCR --> E0
  P0[("SCP0126_GET_DAILY_CAPA<br/>W 0, R 9")]
  E0 --> P0
  P1[("SCP0126_GET_NO_WORK_WEEK<br/>W 0, R 9")]
  E0 --> P1
  P2[("SCP0126_GET_NO_WORK<br/>W 0, R 9")]
  E0 --> P2
  P3[("SCP0126_GET_SOP_EOP<br/>W 0, R 9")]
  E0 --> P3
  P4[("SCP0126_GET_RAMP_UP<br/>W 0, R 9")]
  E0 --> P4
  P5[("SCP0126_GET_RAMP_UP_ITVL<br/>W 0, R 9")]
  E0 --> P5
  P6[("SCP0126_GET_PREP_RT<br/>W 0, R 9")]
  E0 --> P6
  P7[("SCP0126_GET_UTIL_RT<br/>W 0, R 12")]
  E0 --> P7
  P8[("SCP0126_GET_YLD_ELEC<br/>W 0, R 10")]
  E0 --> P8
  E1["button: FindButton"]
  SCR --> E1
  E1 --> P0
  E1 --> P1
  E1 --> P2
  E1 --> P3
  E1 --> P4
  E1 --> P5
  E1 --> P6
  E1 --> P7
  E1 --> P8
  E2["button: SaveButton"]
  SCR --> E2
  P9[("SCP0126_SAVE_YLD_ELEC<br/>W 1, R 0")]
  E2 --> P9
  E2 --> P0
  E2 --> P1
  E2 --> P2
  E2 --> P3
  E2 --> P4
  E2 --> P5
  E2 --> P6
  E2 --> P7
  E2 --> P8
  P10[("SCP0126_SAVE_UTIL_RT<br/>W 1, R 0")]
  E2 --> P10
  P11[("SCP0126_SAVE_PREP_RT<br/>W 1, R 0")]
  E2 --> P11
  P12[("SCP0126_SAVE_RAMP_UP_ITVL<br/>W 1, R 0")]
  E2 --> P12
  P13[("SCP0126_SAVE_RAMP_UP<br/>W 1, R 0")]
  E2 --> P13
  P14[("SCP0126_SAVE_SOP_EOP<br/>W 1, R 0")]
  E2 --> P14
  P15[("SCP0126_SAVE_NO_WORK<br/>W 1, R 0")]
  E2 --> P15
  P16[("SCP0126_SAVE_NO_WORK_WEEK<br/>W 1, R 1")]
  E2 --> P16
  P17[("SCP0126_SAVE_DAILY_CAPA<br/>W 1, R 0")]
  E2 --> P17
  P18[("SCP0126_SAVE_NO_WORK_BATCH<br/>W 1, R 4")]
  E2 --> P18
  E3["event: this.btnButtonList.UsrButtonList_Click_D"]
  SCR --> E3
  E3 --> P18
  E4["event: this.Load"]
  SCR --> E4
  P19[("SCM0001_GET_DIVISION<br/>W 0, R 1")]
  E4 --> P19
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | btnBatchSave.Click | BtnBatchSave_Click > FindData_Main | SCP0126_GET_DAILY_CAPA | GET | 1257 |
| event | btnBatchSave.Click | BtnBatchSave_Click > FindData_Main | SCP0126_GET_NO_WORK_WEEK | GET | 1257 |
| event | btnBatchSave.Click | BtnBatchSave_Click > FindData_Main | SCP0126_GET_NO_WORK | GET | 1257 |
| event | btnBatchSave.Click | BtnBatchSave_Click > FindData_Main | SCP0126_GET_SOP_EOP | GET | 1257 |
| event | btnBatchSave.Click | BtnBatchSave_Click > FindData_Main | SCP0126_GET_RAMP_UP | GET | 1257 |
| event | btnBatchSave.Click | BtnBatchSave_Click > FindData_Main | SCP0126_GET_RAMP_UP_ITVL | GET | 1257 |
| event | btnBatchSave.Click | BtnBatchSave_Click > FindData_Main | SCP0126_GET_PREP_RT | GET | 1257 |
| event | btnBatchSave.Click | BtnBatchSave_Click > FindData_Main | SCP0126_GET_UTIL_RT | GET | 1257 |
| event | btnBatchSave.Click | BtnBatchSave_Click > FindData_Main | SCP0126_GET_YLD_ELEC | GET | 1257 |
| button | FindButton | FindButton > FindData_Main | SCP0126_GET_DAILY_CAPA | GET | 1257 |
| button | FindButton | FindButton > FindData_Main | SCP0126_GET_NO_WORK_WEEK | GET | 1257 |
| button | FindButton | FindButton > FindData_Main | SCP0126_GET_NO_WORK | GET | 1257 |
| button | FindButton | FindButton > FindData_Main | SCP0126_GET_SOP_EOP | GET | 1257 |
| button | FindButton | FindButton > FindData_Main | SCP0126_GET_RAMP_UP | GET | 1257 |
| button | FindButton | FindButton > FindData_Main | SCP0126_GET_RAMP_UP_ITVL | GET | 1257 |
| button | FindButton | FindButton > FindData_Main | SCP0126_GET_PREP_RT | GET | 1257 |
| button | FindButton | FindButton > FindData_Main | SCP0126_GET_UTIL_RT | GET | 1257 |
| button | FindButton | FindButton > FindData_Main | SCP0126_GET_YLD_ELEC | GET | 1257 |
| button | SaveButton | SaveButton > Save_YieldElec | SCP0126_SAVE_YLD_ELEC | SAVE | 3559 |
| button | SaveButton | SaveButton > Save_YieldElec > FindData_Main | SCP0126_GET_DAILY_CAPA | GET | 1257 |
| button | SaveButton | SaveButton > Save_YieldElec > FindData_Main | SCP0126_GET_NO_WORK_WEEK | GET | 1257 |
| button | SaveButton | SaveButton > Save_YieldElec > FindData_Main | SCP0126_GET_NO_WORK | GET | 1257 |
| button | SaveButton | SaveButton > Save_YieldElec > FindData_Main | SCP0126_GET_SOP_EOP | GET | 1257 |
| button | SaveButton | SaveButton > Save_YieldElec > FindData_Main | SCP0126_GET_RAMP_UP | GET | 1257 |
| button | SaveButton | SaveButton > Save_YieldElec > FindData_Main | SCP0126_GET_RAMP_UP_ITVL | GET | 1257 |
| button | SaveButton | SaveButton > Save_YieldElec > FindData_Main | SCP0126_GET_PREP_RT | GET | 1257 |
| button | SaveButton | SaveButton > Save_YieldElec > FindData_Main | SCP0126_GET_UTIL_RT | GET | 1257 |
| button | SaveButton | SaveButton > Save_YieldElec > FindData_Main | SCP0126_GET_YLD_ELEC | GET | 1257 |
| button | SaveButton | SaveButton > Save_UtilRt | SCP0126_SAVE_UTIL_RT | SAVE | 3352 |
| button | SaveButton | SaveButton > Save_PrepRt | SCP0126_SAVE_PREP_RT | SAVE | 3096 |
| button | SaveButton | SaveButton > Save_Rampup_Itvl | SCP0126_SAVE_RAMP_UP_ITVL | SAVE | 2827 |
| button | SaveButton | SaveButton > Save_Rampup | SCP0126_SAVE_RAMP_UP | SAVE | 2546 |
| button | SaveButton | SaveButton > Save_SopEop | SCP0126_SAVE_SOP_EOP | SAVE | 2263 |
| button | SaveButton | SaveButton > Save_NoWork | SCP0126_SAVE_NO_WORK | SAVE | 1550 |
| button | SaveButton | SaveButton > Save_NoWork_Week | SCP0126_SAVE_NO_WORK_WEEK | SAVE | 1736 |
| button | SaveButton | SaveButton > Save_DailyCapa | SCP0126_SAVE_DAILY_CAPA | SAVE | 2041 |
| button | SaveButton | SaveButton > SaveData | SCP0126_SAVE_NO_WORK_BATCH | SAVE | 411 |
| event | this.btnButtonList.UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected > SaveButton > SaveData | SCP0126_SAVE_NO_WORK_BATCH | SAVE | 411 |
| event | this.Load | Form_Load > InitControls > GetDivision | SCM0001_GET_DIVISION | GET | 526 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| http |   | /admin/menu/SCP0126/column | NoWorkBatchModal.tsx:95 |
| http | noWorkBatch SAVE | /SCP0126/noWorkBatch/SAVE/call-proc | NoWorkBatchModal.tsx:305 |
| http |   | /SCP0126/{ADMIN_SHEET_NAME[SHEETS.NO_WORK]}/UPLOAD/excel-upload | NoWorkExcelUploadModal.tsx:159 |
| http | {sheet} SAVE | /SCP0126/{sheet}/SAVE/call-proc | useOptCapaSave.ts:54 |
| hook |   | (useTabComboQueries) | useOptCapaSheets.ts:57 |
| hook |   | (useTabComboQueries) | useOptCapaSheets.ts:61 |
| hook | init  | SCP0126/init//call-proc | useOptCapaSheets.ts:98 |
| hook | {?querySheet}  | SCP0126/{?querySheet}//call-proc | OptCapa.tsx:149 |
| http | {ADMIN_SHEET_NAME[SHEETS.NO_WORK]} UPLOAD_SAVE | /SCP0126/{ADMIN_SHEET_NAME[SHEETS.NO_WORK]}/UPLOAD_SAVE/call-proc | OptCapa.tsx:376 |
| http |   | /admin/menu/SCP0126/column | useOptCapaStore.ts:217 |
| http |   | /admin/menu/SCP0126/search-conditions | useOptCapaStore.ts:251 |
| propagated | noWorkWeek/noWork/dailyCapa/sopEop/rampUp/rampUpItvl/prepRt/utilRt/yldElec SAVE | /SCP0126/noWorkWeek/noWork/dailyCapa/sopEop/rampUp/rampUpItvl/prepRt/utilRt/yldElec/SAVE/call-proc | useOptCapaActions.tsx:398 |

- TO-BE SP: P_SCP0126_GET_CAPA_SEARCH_INFO(dailyCapa, init, init:SEARCH, noWork, noWorkBatch, noWorkWeek, prepRt, rampUp, rampUpItvl, sopEop, utilRt, yldElec), P_SCP0126_SAVE_NO_WORK_BATCH(dailyCapa, init, noWork, noWorkBatch, noWorkBatch:SAVE, noWorkWeek, prepRt, rampUp, rampUpItvl, sopEop, utilRt, yldElec), P_SCP0126_NO_WORK_EXCEL_UPLOAD(No Work:UPLOAD, No Work:UPLOAD_SAVE), P_SCP0126_SAVE_DAILY_CAPA(dailyCapa:SAVE), P_SCP0126_GET_DAILY_CAPA(dailyCapa:SEARCH), P_SCP0126_SAVE_NO_WORK(noWork:SAVE), P_SCP0126_GET_NO_WORK(noWork:SEARCH), P_SCP0126_SAVE_NO_WORK_WEEK(noWorkWeek:SAVE), P_SCP0126_GET_NO_WORK_WEEK(noWorkWeek:SEARCH), P_SCP0126_SAVE_PREP_RT(prepRt:SAVE), P_SCP0126_GET_PREP_RT(prepRt:SEARCH), P_SCP0126_SAVE_RAMP_UP(rampUp:SAVE), P_SCP0126_GET_RAMP_UP(rampUp:SEARCH), P_SCP0126_SAVE_RAMP_UP_ITVL(rampUpItvl:SAVE), P_SCP0126_GET_RAMP_UP_ITVL(rampUpItvl:SEARCH), P_SCP0126_SAVE_SOP_EOP(sopEop:SAVE), P_SCP0126_GET_SOP_EOP(sopEop:SEARCH), P_SCP0126_SAVE_UTIL_RT(utilRt:SAVE), P_SCP0126_GET_UTIL_RT(utilRt:SEARCH), P_SCP0126_SAVE_YLD_ELEC(yldElec:SAVE), P_SCP0126_GET_YLD_ELEC(yldElec:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0126_GET_NO_WORK_WEEK | GET | - | SCM_MST_FACTORY_SN, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_MST_LINE_SN, SCM_SYS_CALENDAR_M, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCP_OPMZ_NO_WORK, SCP_OPMZ_PLAN_GR_LINE_M, SCP_OPMZ_PLAN_GR_M, SCP_OPMZ_SOP_EOP |
| SCP0126_GET_UTIL_RT | GET | - | SCM_MST_FACTORY_SN, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_MST_LINE_OSP, SCM_MST_LINE_SN, SCM_MST_SITE, SCM_MST_VENDOR, SCM_SYS_CALENDAR_M, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCP_OPMZ_PLAN_GR_LINE_M, SCP_OPMZ_PLAN_GR_M, SCP_OPMZ_SOP_EOP, SCP_OPMZ_UTIL_RT |
| SCP0126_SAVE_RAMP_UP | SAVE | SCP_OPMZ_RAMP_UP | - |
| SCP0126_GET_NO_WORK | GET | - | SCM_MST_FACTORY_SN, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_MST_LINE_SN, SCM_SYS_CALENDAR_M, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCP_OPMZ_NO_WORK, SCP_OPMZ_PLAN_GR_LINE_M, SCP_OPMZ_PLAN_GR_M, SCP_OPMZ_SOP_EOP |
| SCP0126_GET_RAMP_UP | GET | - | SCM_MST_FACTORY_SN, SCM_MST_ITEM_SN, SCM_MST_LINE_OSP, SCM_MST_LINE_SN, SCM_MST_SITE, SCM_MST_VENDOR, SCP_OPMZ_PLAN_GR_LINE_M, SCP_OPMZ_PLAN_GR_M, SCP_OPMZ_RAMP_UP |
| SCP0126_GET_YLD_ELEC | GET | - | SCM_MST_FACTORY_SN, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_MST_ITEM_SN, SCM_MST_LINE_SN, SCM_SYS_CALENDAR_M, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCP_OPMZ_PLAN_GR_LINE_M, SCP_OPMZ_PLAN_GR_M, SCP_OPMZ_SOP_EOP, SCP_OPMZ_YLD_ELEC |
| SCP0126_GET_CAPA_SEARCH_INFO | GET | - | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_DIVISION, SCM_MST_FACTORY_SN, SCM_MST_LINE_OSP, SCM_MST_LINE_SN, SCM_MST_SITE, SCM_MST_VENDOR, SCM_OPERATION_M_SN, SCP_MST_CAPA_LINE |
| SCP0126_SAVE_DAILY_CAPA | SAVE | SCP_OPMZ_DDLY_CAPA | - |
| SCP0126_SAVE_NO_WORK | SAVE | SCP_OPMZ_NO_WORK | - |
| SCP0126_SAVE_NO_WORK_WEEK | SAVE | SCP_OPMZ_NO_WORK | SCM_SYS_CALENDAR_M |
| SCP0126_SAVE_YLD_ELEC | SAVE | SCP_OPMZ_YLD_ELEC | - |
| SCP0126_SAVE_SOP_EOP | SAVE | SCP_OPMZ_SOP_EOP | - |
| SCP0126_GET_DAILY_CAPA | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_DIVISION, SCM_MST_FACTORY_SN, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_MST_ITEM_SN, SCM_MST_LINE_SN, SCP_OPMZ_DDLY_CAPA, SCP_OPMZ_PLAN_GR_LINE_M, SCP_OPMZ_PLAN_GR_M |
| SCP0121_GET_SEARCH_INFO | GET | - | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_DIVISION, SCM_MST_FACTORY_SN, SCM_MST_LINE_OSP, SCM_MST_LINE_SN, SCM_MST_SITE, SCM_MST_VENDOR, SCM_OPERATION_M_SN, SCP_MST_CAPA_LINE, SCP_OPMZ_PLAN_GR_M |
| SCP0126_SAVE_RAMP_UP_ITVL | SAVE | SCP_OPMZ_RAMP_UP_ITVL | - |
| SCP0126_SAVE_NO_WORK_BATCH | SAVE | SCP_OPMZ_NO_WORK | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_DIVISION, SCM_MST_FACTORY_SN, SCM_MST_LINE_SN |
| SCP0126_GET_PREP_RT | GET | - | SCM_MST_FACTORY_SN, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_MST_LINE_SN, SCM_SYS_CALENDAR_M, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCP_OPMZ_PLAN_GR_LINE_M, SCP_OPMZ_PLAN_GR_M, SCP_OPMZ_PREP_RT, SCP_OPMZ_SOP_EOP |
| SCP0126_GET_SOP_EOP | GET | - | SCM_MST_FACTORY_SN, SCM_MST_ITEM_SN, SCM_MST_LINE_OSP, SCM_MST_LINE_SN, SCM_MST_SITE, SCM_MST_VENDOR, SCP_OPMZ_PLAN_GR_LINE_M, SCP_OPMZ_PLAN_GR_M, SCP_OPMZ_SOP_EOP |
| SCP0126_SAVE_PREP_RT | SAVE | SCP_OPMZ_PREP_RT | - |
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCP0126_GET_RAMP_UP_ITVL | GET | - | SCM_MST_FACTORY_SN, SCM_MST_ITEM_SN, SCM_MST_LINE_OSP, SCM_MST_LINE_SN, SCM_MST_SITE, SCM_MST_VENDOR, SCP_OPMZ_PLAN_GR_LINE_M, SCP_OPMZ_PLAN_GR_M, SCP_OPMZ_RAMP_UP_ITVL |
| SCP0126_SAVE_UTIL_RT | SAVE | SCP_OPMZ_UTIL_RT | - |

### SCP0125

- 이름: AS-IS Workbench, TO-BE Workbench(메뉴 SCP0125, 그룹 OPT Plan, 경로 supply/opt-plan/workbench, 사용 Y)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0022, SCP0128
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0123 2, COM0013 1, SCM0002 1, COM0008 1
- 쓰는 표 4, 읽는 표 35. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 9: DM_MST_VERSION, SCM_DNM_INTRANSIT_C, SCM_DNM_INTRANSIT_V, SCM_DNM_STOCK, SCP_ANL_PRODUCTION_PLAN, SCP_MST_CELL_PROD_ASSY_MAP, SCP_MST_FINAL_ITEM, SCP_OPT_ENG_BOM_ELEC_SN, SCP_OPT_ENG_DEMAND_SN

```mermaid
flowchart LR
  SCR["SCP0125"]
  E0["button: FindButton"]
  SCR --> E0
  P0[("SCP0125_GET_MKT_FCST_ADJ<br/>W 0, R 4")]
  E0 --> P0
  P1[("SCP0125_GET_STOCK_ADJ<br/>W 0, R 20")]
  E0 --> P1
  P2[("SCP0125_GET_STOCK_ADJ_UC<br/>W 0, R 20")]
  E0 --> P2
  P3[("SCP0125_GET_STOCK_ELEC_PLNT<br/>W 0, R 13")]
  E0 --> P3
  P4[("SCP0125_GET_STOCK_ELEC_PLNT_UC<br/>W 0, R 12")]
  E0 --> P4
  P5[("SCP0125_GET_MKT_FCST_ELEC_DEMAND<br/>W 0, R 3")]
  E0 --> P5
  P6[("SCP0125_GET_STOCK_SECOND_OCV<br/>W 0, R 8")]
  E0 --> P6
  E1["button: SaveButton"]
  SCR --> E1
  P7[("SCP0125_SAVE_MKT_FCST_ADJ<br/>W 1, R 1")]
  E1 --> P7
  P8[("SCP0125_SAVE_STOCK_ADJ<br/>W 1, R 0")]
  E1 --> P8
  P9[("SCP0125_SAVE_MKT_FCST_ELEC_DEMAND<br/>W 1, R 1")]
  E1 --> P9
  P10[("SCP0125_SAVE_STOCK_SECOND_OCV<br/>W 1, R 0")]
  E1 --> P10
  E1 --> P0
  E1 --> P1
  E1 --> P2
  E1 --> P3
  E1 --> P4
  E1 --> P5
  E1 --> P6
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| button | FindButton | FindButton > FindData_Main | SCP0125_GET_MKT_FCST_ADJ | GET | 659 |
| button | FindButton | FindButton > FindData_Main | SCP0125_GET_STOCK_ADJ | GET | 659 |
| button | FindButton | FindButton > FindData_Main | SCP0125_GET_STOCK_ADJ_UC | GET | 659 |
| button | FindButton | FindButton > FindData_Main | SCP0125_GET_STOCK_ELEC_PLNT | GET | 659 |
| button | FindButton | FindButton > FindData_Main | SCP0125_GET_STOCK_ELEC_PLNT_UC | GET | 659 |
| button | FindButton | FindButton > FindData_Main | SCP0125_GET_MKT_FCST_ELEC_DEMAND | GET | 659 |
| button | FindButton | FindButton > FindData_Main | SCP0125_GET_STOCK_SECOND_OCV | GET | 659 |
| button | SaveButton | SaveButton > Save_Data | SCP0125_SAVE_MKT_FCST_ADJ | SAVE | 1100 |
| button | SaveButton | SaveButton > Save_Data | SCP0125_SAVE_STOCK_ADJ | SAVE | 1400 |
| button | SaveButton | SaveButton > Save_Data | SCP0125_SAVE_MKT_FCST_ELEC_DEMAND | SAVE | 1661 |
| button | SaveButton | SaveButton > Save_Data > Save_SecondOcv | SCP0125_SAVE_STOCK_SECOND_OCV | SAVE | 1923 |
| button | SaveButton | SaveButton > Save_Data > Save_SecondOcv > FindData_Main | SCP0125_GET_MKT_FCST_ADJ | GET | 659 |
| button | SaveButton | SaveButton > Save_Data > Save_SecondOcv > FindData_Main | SCP0125_GET_STOCK_ADJ | GET | 659 |
| button | SaveButton | SaveButton > Save_Data > Save_SecondOcv > FindData_Main | SCP0125_GET_STOCK_ADJ_UC | GET | 659 |
| button | SaveButton | SaveButton > Save_Data > Save_SecondOcv > FindData_Main | SCP0125_GET_STOCK_ELEC_PLNT | GET | 659 |
| button | SaveButton | SaveButton > Save_Data > Save_SecondOcv > FindData_Main | SCP0125_GET_STOCK_ELEC_PLNT_UC | GET | 659 |
| button | SaveButton | SaveButton > Save_Data > Save_SecondOcv > FindData_Main | SCP0125_GET_MKT_FCST_ELEC_DEMAND | GET | 659 |
| button | SaveButton | SaveButton > Save_Data > Save_SecondOcv > FindData_Main | SCP0125_GET_STOCK_SECOND_OCV | GET | 659 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | WorkbenchForm.tsx:89 |
| hook |   | (useTabLookupQueries) | useWorkbenchData.ts:77 |
| hook | init  | SCP0125/init//call-proc | useWorkbenchData.ts:101 |
| hook | mktFcst  | SCP0125/mktFcst//call-proc | useWorkbenchData.ts:116 |
| hook | {?stockSheet}  | SCP0125/{?stockSheet}//call-proc | useWorkbenchData.ts:123 |
| hook | {?stockElecSheet}  | SCP0125/{?stockElecSheet}//call-proc | useWorkbenchData.ts:130 |
| hook | elecDemand  | SCP0125/elecDemand//call-proc | useWorkbenchData.ts:137 |
| hook | stock2ndOcv  | SCP0125/stock2ndOcv//call-proc | useWorkbenchData.ts:144 |
| http |   | /admin/menu/SCP0125/column | useWorkbenchStore.ts:135 |
| http |   | /admin/menu/SCP0125/search-conditions | useWorkbenchStore.ts:153 |
| http | {sheet} SAVE | /SCP0125/{sheet}/SAVE/call-proc | Workbench.tsx:271 |

- TO-BE SP: P_SCP0125_SAVE_ELEC_DEMAND(elecDemand:SAVE), P_SCP0125_GET_ELEC_DEMAND(elecDemand:SEARCH), P_SCP0125_GET_SEARCH_INFO(init:SEARCH), P_SCP0125_SAVE_MKT_FCST_ADJ(mktFcst:SAVE), P_SCP0125_GET_MKT_FCST_ADJ(mktFcst:SEARCH), P_SCP0125_SAVE_STOCK_ADJ(stock:SAVE, stockElec:SAVE, stockElecUc:SAVE, stockUc:SAVE), P_SCP0125_GET_STOCK_ADJ(stock:SEARCH), P_SCP0125_SAVE_STOCK_2ND_OCV(stock2ndOcv:SAVE), P_SCP0125_GET_STOCK_SECOND_OCV(stock2ndOcv:SEARCH), P_SCP0125_GET_STOCK_ELEC_PLNT(stockElec:SEARCH), P_SCP0125_GET_STOCK_ELEC_UC(stockElecUc:SEARCH), P_SCP0125_GET_STOCK_ADJ_UC(stockUc:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0125_GET_STOCK_SECOND_OCV | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_STOCK_SN, SCM_MST_BOM_SN_V, SCM_MST_ITEM_SN, SCM_MST_MMD_OPERATION_SN, SCM_MST_SITE, SCP_OPMZ_INV_SECOND_OCV, SCP_OPMZ_LOOKUP_MASTER_DETAIL |
| SCP0125_SAVE_MKT_FCST_ELEC_DEMAND | SAVE | SCP_OPMZ_DMD_ELEC | SCP_ANL_PRODUCTION_PLAN |
| SCP0125_GET_STOCK_ADJ_UC | GET | - | DM_MST_VERSION, DM_PLN_NET_DEMAND, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_INTRANSIT_C, SCM_DNM_INTRANSIT_V, SCM_DNM_STOCK, SCM_DNM_STOCK_AGING_V, SCM_ITEM_M_SN, SCM_MST_BOM_SN_V, SCM_MST_FINAL_ITEM_V, SCM_MST_ITEM_SN, SCM_MST_LOCATION, SCM_MST_MODELING, SCM_MST_SITE, SCM_MST_VMI_INT_SLOC, SCM_SYS_CALENDAR_M, SCP_MST_CELL_PROD_ASSY_MAP, SCP_MST_FINAL_ITEM, SCP_OPMZ_INV_ADJ, SCP_OPMZ_LOOKUP_MASTER_DETAIL |
| SCP0125_GET_STOCK_ADJ | GET | - | DM_MST_VERSION, DM_PLN_NET_DEMAND, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_INTRANSIT_C, SCM_DNM_INTRANSIT_V, SCM_DNM_STOCK, SCM_DNM_STOCK_AGING_V, SCM_ITEM_M_SN, SCM_MST_BOM_SN_V, SCM_MST_FINAL_ITEM_V, SCM_MST_ITEM_SN, SCM_MST_LOCATION, SCM_MST_MODELING, SCM_MST_SITE, SCM_MST_VMI_INT_SLOC, SCM_SYS_CALENDAR_M, SCP_MST_CELL_PROD_ASSY_MAP, SCP_MST_FINAL_ITEM, SCP_OPMZ_INV_ADJ, SCP_OPMZ_LOOKUP_MASTER_DETAIL |
| SCP0125_SAVE_STOCK_SECOND_OCV | SAVE | SCP_OPMZ_INV_SECOND_OCV | - |
| SCP0125_GET_MKT_FCST_ADJ | GET | - | DM_PLN_NET_DEMAND, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCP_OPMZ_DMD_ADJ |
| SCP0125_GET_MKT_FCST_ELEC_DEMAND | GET | - | SCM_MST_ITEM_SN, SCP_ANL_PRODUCTION_PLAN, SCP_OPMZ_DMD_ELEC |
| SCP0125_SAVE_STOCK_ADJ | SAVE | SCP_OPMZ_INV_ADJ | - |
| SCP0125_GET_STOCK_ELEC_PLNT | GET | - | DM_PLN_NET_DEMAND, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_STOCK, SCM_ITEM_M_SN, SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_MODELING, SCM_MST_SITE, SCM_SYS_CALENDAR_M, SCP_OPMZ_INV_ADJ, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCP_OPT_ENG_BOM_ELEC_SN, SCP_OPT_ENG_DEMAND_SN |
| SCP0125_SAVE_MKT_FCST_ADJ | SAVE | SCP_OPMZ_DMD_ADJ | DM_PLN_NET_DEMAND |
| SCP0125_GET_STOCK_ELEC_PLNT_UC | GET | - | DM_PLN_NET_DEMAND, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_STOCK, SCM_ITEM_M_SN, SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_MODELING, SCM_MST_SITE, SCM_SYS_CALENDAR_M, SCP_OPMZ_INV_ADJ, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCP_OPT_ENG_DEMAND_SN |
| SCP0125_GET_SEARCH_INFO | GET | - | DM_MST_VERSION, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_FACTORY_SN, SCM_MST_ITEM_SN, SCM_MST_LINE_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_MST_SSO_DEPT_INFO, SCM_MST_SSO_USER_INFO |

### SCP0120

- 이름: AS-IS ConstraintMgmt, TO-BE Constraint Mgmt(메뉴 SCP0120, 그룹 OPT Plan, 경로 supply/constraint-mgmt, 사용 Y)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0096, SCP0124, SCP0126
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SYS0010 4, SCP0122 1
- 쓰는 표 2, 읽는 표 13. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCP_MST_CAPA_LINE. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0006, SCP0020, SCP0123, SCP0125, SCP0126

```mermaid
flowchart LR
  SCR["SCP0120"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("YESORNO")]
  E0 --> P0
  E1["event: this.spdMain.CellDoubleClick"]
  SCR --> E1
  P1[("SCP0120_GET_LOOKUP_MASTER_DETAIL<br/>W 0, R 1")]
  E1 --> P1
  E2["button: FindButton"]
  SCR --> E2
  P2[("SCP0120_GET_LOOKUP_MASTER<br/>W 0, R 1")]
  E2 --> P2
  E3["button: SaveButton"]
  SCR --> E3
  P3[("SCP0120_SAVE_LOOKUP_MASTER<br/>W 3, R 0")]
  E3 --> P3
  P4[("SCP0120_DELETE_LOOKUP_MASTER<br/>W 2, R 0")]
  E3 --> P4
  E3 --> P3
  P5[("SCP0120_SAVE_LOOKUP_MASTER_DETAIL<br/>W 1, R 0")]
  E3 --> P5
  P6[("SCP0120_DELETE_LOOKUP_MASTER_DETAIL<br/>W 1, R 0")]
  E3 --> P6
  E3 --> P5
  E3 --> P1
  E3 --> P2
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > InitControls | YESORNO | 기타 | 152 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_Sub | SCP0120_GET_LOOKUP_MASTER_DETAIL | GET | 438 |
| button | FindButton | FindButton > FindData_Main | SCP0120_GET_LOOKUP_MASTER | GET | 399 |
| button | SaveButton | SaveButton > SaveData | SCP0120_SAVE_LOOKUP_MASTER | SAVE | 630 |
| button | SaveButton | SaveButton > SaveData | SCP0120_DELETE_LOOKUP_MASTER | SAVE | 631 |
| button | SaveButton | SaveButton > SaveData | SCP0120_SAVE_LOOKUP_MASTER | SAVE | 632 |
| button | SaveButton | SaveButton > SaveData | SCP0120_SAVE_LOOKUP_MASTER_DETAIL | SAVE | 747 |
| button | SaveButton | SaveButton > SaveData | SCP0120_DELETE_LOOKUP_MASTER_DETAIL | SAVE | 748 |
| button | SaveButton | SaveButton > SaveData | SCP0120_SAVE_LOOKUP_MASTER_DETAIL | SAVE | 749 |
| button | SaveButton | SaveButton > SaveData > FindData_Sub | SCP0120_GET_LOOKUP_MASTER_DETAIL | GET | 438 |
| button | SaveButton | SaveButton > SaveData > FindData_Main | SCP0120_GET_LOOKUP_MASTER | GET | 399 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | ConstraintMgmtForm.tsx:26 |
| hook |   | (useTabComboQueries) | ConstraintMgmt.tsx:101 |
| hook | lookupMaster  | SCP0120/lookupMaster//call-proc | ConstraintMgmt.tsx:110 |
| hook | lookupDetail  | SCP0120/lookupDetail//call-proc | ConstraintMgmt.tsx:122 |
| hook | lookupMaster  | SCP0120/lookupMaster//call-proc | ConstraintMgmt.tsx:188 |
| hook | lookupDetail  | SCP0120/lookupDetail//call-proc | ConstraintMgmt.tsx:200 |
| http |   | /admin/menu/SCP0120/search-conditions | useConstraintMgmtStore.ts:117 |
| http |   | /admin/menu/SCP0120/column | useConstraintMgmtStore.ts:198 |
| http |   | /admin/menu/SCP0120/column | useConstraintMgmtStore.ts:201 |

- TO-BE SP: P_SCP0120_GET_LOOKUP_MASTER(lookupDetail, lookupMaster, lookupMaster:SEARCH), P_SCP0120_GET_LOOKUP_DETAIL(lookupDetail, lookupDetail:SEARCH, lookupMaster), P_SCP0120_SAVE_LOOKUP_DETAIL(lookupDetail:SAVE), P_SCP0120_SAVE_LOOKUP_MASTER(lookupMaster:SAVE)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0120_GET_LOOKUP_MASTER | GET | - | SCP_OPMZ_LOOKUP_MASTER |
| SCP0121_GET_SEARCH_INFO | GET | - | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_DIVISION, SCM_MST_FACTORY_SN, SCM_MST_LINE_OSP, SCM_MST_LINE_SN, SCM_MST_SITE, SCM_MST_VENDOR, SCM_OPERATION_M_SN, SCP_MST_CAPA_LINE, SCP_OPMZ_PLAN_GR_M |
| SCP0120_DELETE_LOOKUP_MASTER_DETAIL | SAVE | SCP_OPMZ_LOOKUP_MASTER_DETAIL | - |
| SCP0120_SAVE_LOOKUP_MASTER_DETAIL | SAVE | SCP_OPMZ_LOOKUP_MASTER_DETAIL | - |
| SCP0120_DELETE_LOOKUP_MASTER | SAVE | SCP_OPMZ_LOOKUP_MASTER, SCP_OPMZ_LOOKUP_MASTER_DETAIL | - |
| SCP0120_GET_LOOKUP_MASTER_DETAIL | GET | - | SCP_OPMZ_LOOKUP_MASTER_DETAIL |
| SCP0120_SAVE_LOOKUP_MASTER | SAVE | SCP_OPMZ_LOOKUP_MASTER, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCP_OPMZ_LOOKUP_MASTER_H | - |

### SCP0124

- 이름: AS-IS PlanGroupDashboard, TO-BE Plan Group Dashboard(메뉴 SCP0124, 그룹 OPT Plan, 경로 supply/plan-group-dashboard, 사용 Y)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0105, SCP0127
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0123 4, SCP0025 3, DMF0045 1, SCP0039 1, SCP0120 1, SCP0126 1
- 쓰는 표 0, 읽는 표 16. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 3: SCP_MST_CAPA_LINE, SCP_OPMZ_PLAN_CTRL_ACTV_M, SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M

```mermaid
flowchart LR
  SCR["SCP0124"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("YESORNO")]
  E0 --> P0
  E1["button: FindButton"]
  SCR --> E1
  P1[("SCP0124_GET_PLAN_GROUP_DASHBOARD<br/>W 0, R 7")]
  E1 --> P1
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > InitControls | YESORNO | 기타 | 135 |
| button | FindButton | FindButton > FindData_Main | SCP0124_GET_PLAN_GROUP_DASHBOARD | GET | 321 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | PlanGroupDashboardForm.tsx:57 |
| hook | searchInfo  | SCP0124/searchInfo//call-proc | PlanGroupDashboardForm.tsx:63 |
| hook | main  | SCP0124/main//call-proc | PlanGroupDashboard.tsx:68 |
| http |   | /admin/menu/SCP0124/column | usePlanGroupDashboardStore.ts:126 |
| http |   | /admin/menu/SCP0124/search-conditions | usePlanGroupDashboardStore.ts:156 |

- TO-BE SP: SCP0124_GET_PLAN_GROUP_DASHBOARD(main, searchInfo), P_SCP0121_GET_SEARCH_INFO(main, searchInfo, searchInfo:SEARCH), P_SCP0124_GET_PLAN_GROUP_DASHBOARD(main:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0121_GET_SEARCH_INFO | GET | - | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_DIVISION, SCM_MST_FACTORY_SN, SCM_MST_LINE_OSP, SCM_MST_LINE_SN, SCM_MST_SITE, SCM_MST_VENDOR, SCM_OPERATION_M_SN, SCP_MST_CAPA_LINE, SCP_OPMZ_PLAN_GR_M |
| SCP0124_GET_PLAN_GROUP_DASHBOARD | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_SYS_CALENDAR_M, SCP_OPMZ_PLAN_CTRL_ACTV_M, SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M, SCP_OPMZ_PLAN_GR_ACTV_M, SCP_OPMZ_PLAN_GR_LINE_M, SCP_OPMZ_PLAN_GR_M |

### SCP0121

- 이름: AS-IS PlanGroupMaster, TO-BE Plan Group Master(메뉴 SCP0121, 그룹 OPT Plan, 경로 supply/plan-group-master, 사용 Y)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 Y
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): COM0004 2, SCM0002 2, SCP0002 1, DMF0020 1
- 쓰는 표 2, 읽는 표 18. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCP_MST_CAPA_LINE. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0030, SCP0039, SCP0120, SCP0122, SCP0123, SCP0124, SCP0126, SCP0127, SCP0128, SCP0129, SCP0130, SCP0131, SCP0132, SCP0133

```mermaid
flowchart LR
  SCR["SCP0121"]
  E0["event: this.btnButtonList.UsrButtonList_Click_D"]
  SCR --> E0
  P0[("SCP0121_GET_OWNER_DATA_POPUP<br/>W 0, R 4")]
  E0 --> P0
  P1[("SCP0121_SAVE_PLAN_GROUP_POPUP<br/>W 2, R 0")]
  E0 --> P1
  P2[("SCP0121_GET_PLAN_GROUP_POPUP<br/>W 0, R 1")]
  E0 --> P2
  E1["event: this.Load"]
  SCR --> E1
  E1 --> P0
  P3[("DMF0000_GET_COMMON_SPREAD_TITLE<br/>W 0, R 2")]
  E1 --> P3
  E1 --> P2
  E2["button: FindButton"]
  SCR --> E2
  E2 --> P0
  P4[("SCP0121_GET_PLAN_GROUP_LINE<br/>W 0, R 7")]
  E2 --> P4
  E3["button: SaveButton"]
  SCR --> E3
  E3 --> P1
  E3 --> P2
  P5[("SCP0121_SAVE_PLAN_GROUP_LINE<br/>W 1, R 0")]
  E3 --> P5
  E3 --> P4
  E4["event: this.btnPlanGroupReg.Click"]
  SCR --> E4
  P6[("SCP0121_GET_SEARCH_INFO<br/>W 0, R 11")]
  E4 --> P6
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.btnButtonList.UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected > GetOwnerData | SCP0121_GET_OWNER_DATA_POPUP | GET | 283 |
| event | this.btnButtonList.UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected > SaveButton > SaveData | SCP0121_SAVE_PLAN_GROUP_POPUP | SAVE | 314 |
| event | this.btnButtonList.UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected > SaveButton > SaveData > FindData | SCP0121_GET_PLAN_GROUP_POPUP | GET | 225 |
| event | this.Load | Form_Load > GetOwnerData | SCP0121_GET_OWNER_DATA_POPUP | GET | 283 |
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | DMF0000_GET_COMMON_SPREAD_TITLE | GET | 226 |
| event | this.Load | Form_Load > FindData | SCP0121_GET_PLAN_GROUP_POPUP | GET | 225 |
| button | FindButton | FindButton > GetOwnerData | SCP0121_GET_OWNER_DATA_POPUP | GET | 283 |
| button | FindButton | FindButton > FindData_PlanGroup | SCP0121_GET_PLAN_GROUP_LINE | GET | 421 |
| button | SaveButton | SaveButton > SaveData | SCP0121_SAVE_PLAN_GROUP_POPUP | SAVE | 314 |
| button | SaveButton | SaveButton > SaveData > FindData | SCP0121_GET_PLAN_GROUP_POPUP | GET | 225 |
| button | SaveButton | SaveButton > Save_Data | SCP0121_SAVE_PLAN_GROUP_LINE | SAVE | 791 |
| button | SaveButton | SaveButton > Save_Data > FindData_PlanGroup | SCP0121_GET_PLAN_GROUP_LINE | GET | 421 |
| event | this.btnPlanGroupReg.Click | BtnPlanGroupReg_Click > GetSearchInfo | SCP0121_GET_SEARCH_INFO | GET | 169 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook | ownerPopup  | SCP0121/ownerPopup//call-proc | OwnerSelectModal.tsx:83 |
| http |   | /admin/menu/DMF000/column | ownerSelectModalStore.ts:28 |
| hook |   | (useTabComboQueries) | PlanGroupInfoModal.tsx:84 |
| http |   | {?GET_URL} | PlanGroupInfoModal.tsx:96 |
| http |   | {?SAVE_URL} | PlanGroupInfoModal.tsx:135 |
| http |   | /admin/menu/SCP0121/column | planGroupInfoModalStore.ts:30 |
| hook |   | (useTabComboQueries) | PlanGroupMasterForm.tsx:63 |
| hook | searchInfo  | SCP0121/searchInfo//call-proc | PlanGroupMaster.tsx:72 |
| hook | main  | SCP0121/main//call-proc | PlanGroupMaster.tsx:84 |
| http | main SAVE | /SCP0121/main/SAVE/call-proc | PlanGroupMaster.tsx:167 |
| http |   | /admin/menu/SCP0121/search-conditions | usePlanGroupMasterStore.ts:85 |
| http |   | /admin/menu/SCP0121/column | usePlanGroupMasterStore.ts:151 |

- TO-BE SP: P_SCP0121_GET_OWNER_DATA_POPUP(main, ownerPopup, ownerPopup:SEARCH, searchInfo), SCP0121_GET_PLAN_GROUP_LINE(main), SCP0121_SAVE_PLAN_GROUP_LINE(main), P_SCP0121_GET_SEARCH_INFO(searchInfo, searchInfo:SEARCH), P_SCP0121_SAVE_PLAN_GROUP_LINE(main:SAVE), P_SCP0121_GET_PLAN_GROUP_LINE(main:SEARCH), P_SCP0121_SAVE_PLAN_GR_POPUP(planGroupPopup:SAVE), P_SCP0121_GET_PLAN_GROUP_POPUP(planGroupPopup:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0121_GET_PLAN_GROUP_LINE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_DIVISION, SCM_MST_FACTORY_SN, SCM_MST_LINE_OSP, SCM_MST_LINE_SN, SCM_MST_SITE, SCP_OPMZ_PLAN_GR_LINE_M |
| SCP0121_GET_PLAN_GROUP_POPUP | GET | - | SCP_OPMZ_PLAN_GR_M |
| SCP0121_GET_OWNER_DATA_POPUP | GET | - | SCM_MST_SSO_DEPT_INFO, SCM_MST_SSO_USER_INFO, TB_FX_USER, TB_FX_USERGROUPAUTHEXTENTION |
| DMF0000_GET_COMMON_SPREAD_TITLE | GET | - | SCM_MST_SHEET_COLUMNS, SCM_MST_TITLESET_USER |
| SCP0121_GET_SEARCH_INFO | GET | - | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_DIVISION, SCM_MST_FACTORY_SN, SCM_MST_LINE_OSP, SCM_MST_LINE_SN, SCM_MST_SITE, SCM_MST_VENDOR, SCM_OPERATION_M_SN, SCP_MST_CAPA_LINE, SCP_OPMZ_PLAN_GR_M |
| SCP0121_SAVE_PLAN_GROUP_LINE | SAVE | SCP_OPMZ_PLAN_GR_LINE_M | - |
| SCP0121_SAVE_PLAN_GROUP_POPUP | SAVE | SCP_OPMZ_PLAN_GR_H, SCP_OPMZ_PLAN_GR_M | - |

### SCP0122

- 이름: AS-IS PlanActivityMgmt, TO-BE Plan Activity Mgmt(메뉴 SCP0122, 그룹 OPT Plan, 경로 supply/plan-activity-mgmt, 사용 Y)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0120, SCP0123, SCP0127, SCP0128, SCP0129, SCP0130
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0006 3, SCP0129 1, SCP0025 1, SCP0123 1, SCP0005 1
- 쓰는 표 1, 읽는 표 12. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCP_MST_CAPA_LINE. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0124

```mermaid
flowchart LR
  SCR["SCP0122"]
  E0["button: FindButton"]
  SCR --> E0
  P0[("SCP0122_GET_PLAN_ACTIVITY_MGMT<br/>W 0, R 3")]
  E0 --> P0
  E1["button: SaveButton"]
  SCR --> E1
  P1[("SCP0122_SAVE_PLAN_ACTIVITY_MGMT<br/>W 2, R 0")]
  E1 --> P1
  E1 --> P0
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| button | FindButton | FindButton > FindData_Main | SCP0122_GET_PLAN_ACTIVITY_MGMT | GET | 321 |
| button | SaveButton | SaveButton > Save_Data | SCP0122_SAVE_PLAN_ACTIVITY_MGMT | SAVE | 480 |
| button | SaveButton | SaveButton > Save_Data > FindData_Main | SCP0122_GET_PLAN_ACTIVITY_MGMT | GET | 321 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | PlanActivityMgmtForm.tsx:39 |
| hook |   | (useTabComboQueries) | PlanActivityMgmtGrid.tsx:34 |
| hook | main  | SCP0122/main//call-proc | PlanActivityMgmt.tsx:48 |
| http | main SAVE | /SCP0122/main/SAVE/call-proc | PlanActivityMgmt.tsx:100 |
| http |   | /admin/menu/SCP0122/column | usePlanActivityMgmtStore.ts:102 |
| http |   | /admin/menu/SCP0122/search-conditions | usePlanActivityMgmtStore.ts:126 |

- TO-BE SP: SCP0122_GET_PLAN_ACTIVITY_MGMT(main), P_SCP0122_SAVE_PLAN_ACTIVITY_MGMT(main:SAVE), P_SCP0122_GET_PLAN_ACTIVITY_MGMT(main:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0121_GET_SEARCH_INFO | GET | - | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_DIVISION, SCM_MST_FACTORY_SN, SCM_MST_LINE_OSP, SCM_MST_LINE_SN, SCM_MST_SITE, SCM_MST_VENDOR, SCM_OPERATION_M_SN, SCP_MST_CAPA_LINE, SCP_OPMZ_PLAN_GR_M |
| SCP0122_SAVE_PLAN_ACTIVITY_MGMT | SAVE | SCP_OPMZ_PLAN_GR_ACTV_H, SCP_OPMZ_PLAN_GR_ACTV_M | - |
| SCP0122_GET_PLAN_ACTIVITY_MGMT | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_OPMZ_PLAN_GR_ACTV_M, SCP_OPMZ_PLAN_GR_M |

### SCP0127

- 이름: AS-IS PrecedeSafetyStockDay, TO-BE Precede/Safety Stock Day(메뉴 SCP0127, 그룹 OPT Plan, 경로 supply/precede-safety-stock-day, 사용 Y)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0128, SCP0129, SCP0130, SCP0131, SCP0132, SCP0133
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0128 9, SCP0025 3, SCP0001 2, SDM5010 2, SCP0124 2, SCP0006 2, SCP0011 2, COM0013 2, SCP0122 1, SCP0123 1, SCP0132 1
- 쓰는 표 1, 읽는 표 7. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 0

```mermaid
flowchart LR
  SCR["SCP0127"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("YESORNO")]
  E0 --> P0
  E1["button: FindButton"]
  SCR --> E1
  P1[("SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY<br/>W 0, R 2")]
  E1 --> P1
  E2["button: SaveButton"]
  SCR --> E2
  P2[("SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY<br/>W 1, R 0")]
  E2 --> P2
  E2 --> P1
  P3[("SCP0127_GET_SEARCH_INFO<br/>W 0, R 6")]
  E2 --> P3
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > InitControls | YESORNO | 기타 | 178 |
| button | FindButton | FindButton > FindData_Main | SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY | GET | 434 |
| button | SaveButton | SaveButton > SaveData | SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY | SAVE | 786 |
| button | SaveButton | SaveButton > SaveData > FindData_Main | SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY | GET | 434 |
| button | SaveButton | SaveButton > SaveData > GetSearchInfo | SCP0127_GET_SEARCH_INFO | GET | 207 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | PrecedeSafetyStockDayForm.tsx:58 |
| hook |   | (useTabComboQueries) | PrecedeSafetyStockDayForm.tsx:61 |
| hook | init  | SCP0127/init//call-proc | PrecedeSafetyStockDayForm.tsx:65 |
| hook |   | (useTabComboQueries) | PrecedeSafetyStockDayGrid.tsx:89 |
| hook | init  | SCP0127/init//call-proc | PrecedeSafetyStockDayGrid.tsx:101 |
| hook | main  | SCP0127/main//call-proc | PrecedeSafetyStockDay.tsx:74 |
| http |   | /admin/menu/SCP0127/column | usePrecedeSafetyStockDayStore.ts:137 |
| http |   | /admin/menu/SCP0127/search-conditions | usePrecedeSafetyStockDayStore.ts:163 |
| http | main SAVE | /SCP0127/main/SAVE/call-proc | precedeSafetyStockDaySaveRequest.ts:141 |

- TO-BE SP: SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY(init, main), SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY(init, main), P_SCP0127_GET_SEARCH_INFO(init, init:SEARCH), P_SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY(main:SAVE), P_SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY(main:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0127_GET_SEARCH_INFO | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCP_OPMZ_PLAN_GR_M, SCP_OPMZ_VIRTUAL_BOM |
| SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY | SAVE | SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY | - |
| SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY | GET | - | SCP_OPMZ_PLAN_GR_M, SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY |

### SCP0128

- 이름: AS-IS SafetyStock, TO-BE Precede/Safety Stock Qty(메뉴 SCP0128, 그룹 OPT Plan, 경로 supply/safety-stock, 사용 Y)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0127, SCP0129, SCP0130, SCP0131, SCP0132
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0127 13, SCP0001 2, SDM5010 2, SCP0131 2, SCP0122 2, SCP0006 2, SCP0011 2, SCP0132 2, SCP0125 1, SCP0126 1, SCP0002 1
- 쓰는 표 1, 읽는 표 7. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 0

```mermaid
flowchart LR
  SCR["SCP0128"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("YESORNO")]
  E0 --> P0
  E1["button: FindButton"]
  SCR --> E1
  P1[("SCP0128_GET_SAFETY_STOCK<br/>W 0, R 2")]
  E1 --> P1
  E2["button: SaveButton"]
  SCR --> E2
  P2[("SCP0128_SAVE_SAFETY_STOCK<br/>W 1, R 0")]
  E2 --> P2
  E2 --> P1
  P3[("SCP0128_GET_SEARCH_INFO<br/>W 0, R 6")]
  E2 --> P3
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > InitControls | YESORNO | 기타 | 176 |
| button | FindButton | FindButton > FindData_Main | SCP0128_GET_SAFETY_STOCK | GET | 432 |
| button | SaveButton | SaveButton > SaveData | SCP0128_SAVE_SAFETY_STOCK | SAVE | 800 |
| button | SaveButton | SaveButton > SaveData > FindData_Main | SCP0128_GET_SAFETY_STOCK | GET | 432 |
| button | SaveButton | SaveButton > SaveData > GetSearchInfo | SCP0128_GET_SEARCH_INFO | GET | 205 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | SafetyStockForm.tsx:43 |
| hook |   | (useTabComboQueries) | SafetyStockForm.tsx:46 |
| hook | init  | SCP0128/init//call-proc | SafetyStockForm.tsx:51 |
| hook |   | (useTabComboQueries) | SafetyStockGrid.tsx:83 |
| hook | init  | SCP0128/init//call-proc | SafetyStockGrid.tsx:95 |
| hook | main  | SCP0128/main//call-proc | SafetyStock.tsx:66 |
| http |   | /admin/menu/SCP0128/column | useSafetyStockStore.ts:132 |
| http |   | /admin/menu/SCP0128/search-conditions | useSafetyStockStore.ts:153 |
| http | main SAVE | /SCP0128/main/SAVE/call-proc | safetyStockSaveRequest.ts:138 |

- TO-BE SP: P_SCP0128_GET_SAFETY_STOCK(init, main, main:SEARCH), P_SCP0128_GET_SEARCH_INFO(init, init:SEARCH, main), P_SCP0128_SAVE_SAFETY_STOCK(main:SAVE)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0128_GET_SAFETY_STOCK | GET | - | SCP_OPMZ_PLAN_GR_M, SCP_OPMZ_SAFETY_STOCK |
| SCP0128_GET_SEARCH_INFO | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCP_OPMZ_PLAN_GR_M, SCP_OPMZ_VIRTUAL_BOM |
| SCP0128_SAVE_SAFETY_STOCK | SAVE | SCP_OPMZ_SAFETY_STOCK | - |

### SCP0129

- 이름: AS-IS DemandException, TO-BE Demand Exception(메뉴 SCP0129, 그룹 OPT Plan, 경로 supply/demand-exception, 사용 Y)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0122, SCP0130, SCP0133
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0128 26, SCP0127 5, SCP0122 3, SCP0001 1, SDM5010 1, SCP0025 1
- 쓰는 표 1, 읽는 표 7. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 0

```mermaid
flowchart LR
  SCR["SCP0129"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("YESORNO")]
  E0 --> P0
  E1["button: FindButton"]
  SCR --> E1
  P1[("SCP0129_GET_DEMAND_EXCEPTION<br/>W 0, R 1")]
  E1 --> P1
  E2["button: SaveButton"]
  SCR --> E2
  P2[("SCP0129_SAVE_DEMAND_EXCEPTION<br/>W 1, R 0")]
  E2 --> P2
  E2 --> P1
  P3[("SCP0128_GET_SEARCH_INFO<br/>W 0, R 6")]
  E2 --> P3
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > InitControls | YESORNO | 기타 | 174 |
| button | FindButton | FindButton > FindData_Main | SCP0129_GET_DEMAND_EXCEPTION | GET | 440 |
| button | SaveButton | SaveButton > SaveData | SCP0129_SAVE_DEMAND_EXCEPTION | SAVE | 759 |
| button | SaveButton | SaveButton > SaveData > FindData_Main | SCP0129_GET_DEMAND_EXCEPTION | GET | 440 |
| button | SaveButton | SaveButton > SaveData > GetSearchInfo | SCP0128_GET_SEARCH_INFO | GET | 206 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | DemandExceptionForm.tsx:45 |
| hook |   | (useTabComboQueries) | DemandExceptionForm.tsx:46 |
| hook | init  | SCP0129/init//call-proc | DemandExceptionForm.tsx:51 |
| hook |   | (useTabComboQueries) | DemandExceptionGrid.tsx:99 |
| hook | init  | SCP0129/init//call-proc | DemandExceptionGrid.tsx:112 |
| hook | main  | SCP0129/main//call-proc | DemandException.tsx:70 |
| http |   | /admin/menu/SCP0129/column | useDemandExceptionStore.ts:115 |
| http |   | /admin/menu/SCP0129/search-conditions | useDemandExceptionStore.ts:139 |
| http | main SAVE | /SCP0129/main/SAVE/call-proc | demandExceptionSaveRequest.ts:95 |

- TO-BE SP: P_SCP0129_GET_DEMAND_EXCEPTION(init, main, main:SEARCH), P_SCP0129_SAVE_DEMAND_EXCEPTION(init, main, main:SAVE), P_SCP0128_GET_SEARCH_INFO(init, init:SEARCH, main)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0129_GET_DEMAND_EXCEPTION | GET | - | SCP_OPMZ_DEMAND_EXCEPTION |
| SCP0128_GET_SEARCH_INFO | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCP_OPMZ_PLAN_GR_M, SCP_OPMZ_VIRTUAL_BOM |
| SCP0129_SAVE_DEMAND_EXCEPTION | SAVE | SCP_OPMZ_DEMAND_EXCEPTION | - |

### SCP0130

- 이름: AS-IS ScheduledRecieptInformation, TO-BE Scheduled Receipt Information(메뉴 SCP0130, 그룹 OPT Plan, 경로 supply/scheduled-receipt-information, 사용 Y)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0030, SCP0132
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0129 3, SCP0128 2, SCP0053 2, SCP0025 1, SCP0122 1, SCP0127 1
- 쓰는 표 2, 읽는 표 8. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCP_MST_FINAL_ITEM. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0030, SCP0127, SCP0128, SCP0129, SCP0131

```mermaid
flowchart LR
  SCR["SCP0130"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("YESORNO")]
  E0 --> P0
  E1["event: this.spdMain.ActiveSheetChanged"]
  SCR --> E1
  P1[("SCP0130_GET_SEARCH_INFO<br/>W 0, R 6")]
  E1 --> P1
  E2["button: FindButton"]
  SCR --> E2
  P2[("SCP0130_GET_VIRTUAL_BOM<br/>W 0, R 1")]
  E2 --> P2
  P3[("SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION<br/>W 0, R 2")]
  E2 --> P3
  E3["button: SaveButton"]
  SCR --> E3
  P4[("SCP0130_SVAE_VIRTUAL_BOM<br/>W 1, R 1")]
  E3 --> P4
  P5[("SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION<br/>W 1, R 0")]
  E3 --> P5
  E3 --> P2
  E3 --> P3
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > InitControls | YESORNO | 기타 | 193 |
| event | this.spdMain.ActiveSheetChanged | SpdMain_ActiveSheetChanged > GetSearchInfo | SCP0130_GET_SEARCH_INFO | GET | 245 |
| button | FindButton | FindButton > FindData_Main | SCP0130_GET_VIRTUAL_BOM | GET | 619 |
| button | FindButton | FindButton > FindData_Main | SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION | GET | 619 |
| button | SaveButton | SaveButton > SaveData | SCP0130_SVAE_VIRTUAL_BOM | 기타 | 952 |
| button | SaveButton | SaveButton > SaveData | SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION | SAVE | 1223 |
| button | SaveButton | SaveButton > SaveData > FindData_Main | SCP0130_GET_VIRTUAL_BOM | GET | 619 |
| button | SaveButton | SaveButton > SaveData > FindData_Main | SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION | GET | 619 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | ScheduledReceiptInformationForm.tsx:79 |
| hook |   | (useTabComboQueries) | ScheduledReceiptInformationForm.tsx:82 |
| hook |   | (useTabComboQueries) | ScheduledReceiptInformationForm.tsx:83 |
| hook |   | (useTabComboQueries) | ScheduledReceiptInformationForm.tsx:84 |
| hook |   | (useTabComboQueries) | ScheduledReceiptInformationForm.tsx:85 |
| hook |   | (useTabComboQueries) | ScheduledReceiptInformationVirtualBomGrid.tsx:69 |
| hook |   | (useTabComboQueries) | ScheduledReceiptInformation.tsx:113 |
| hook | virtualBom  | SCP0130/virtualBom//call-proc | ScheduledReceiptInformation.tsx:138 |
| hook | scheduledReceipt  | SCP0130/scheduledReceipt//call-proc | ScheduledReceiptInformation.tsx:145 |
| http | virtualBom/scheduledReceipt SAVE | /SCP0130/virtualBom/scheduledReceipt/SAVE/call-proc | ScheduledReceiptInformation.tsx:163 |
| http |   | /admin/menu/SCP0130/column | useScheduledReceiptInformationStore.ts:143 |
| http |   | /admin/menu/SCP0130/search-conditions | useScheduledReceiptInformationStore.ts:171 |

- TO-BE SP: SCP0130_GET_VIRTUAL_BOM(scheduledReceipt, virtualBom), SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION(scheduledReceipt, virtualBom), SCP0130_SAVE_SCHEDULED_RECIEPT_(scheduledReceipt, virtualBom), P_SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION(scheduledReceipt:SAVE), P_SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION(scheduledReceipt:SEARCH), P_SCP0130_SVAE_VIRTUAL_BOM(virtualBom:SAVE), P_SCP0130_GET_VIRTUAL_BOM(virtualBom:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0130_GET_SEARCH_INFO | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCP_MST_FINAL_ITEM, SCP_OPMZ_PLAN_GR_M, SCP_OPMZ_VIRTUAL_BOM |
| SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION | GET | - | SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION, SCP_OPMZ_VIRTUAL_BOM |
| SCP0130_GET_VIRTUAL_BOM | GET | - | SCP_OPMZ_VIRTUAL_BOM |
| SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION | SAVE | SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION | - |
| SCP0130_SVAE_VIRTUAL_BOM | 기타 | SCP_OPMZ_VIRTUAL_BOM | SCM_MST_ITEM_SN |

### SCP0131

- 이름: AS-IS SalesSitePriority, TO-BE Sales Site Priority(메뉴 SCP0131, 그룹 OPT Plan, 경로 supply/sales-site-priority, 사용 Y)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0055, SCP0128, SCP0132
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0037 5, SCP0128 3, COM0013 3, SCP0127 3, SCP0133 3, SCP0018 2, SCP0013 1, SCP0028 1, SCP0126 1
- 쓰는 표 1, 읽는 표 7. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 0

```mermaid
flowchart LR
  SCR["SCP0131"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("YESORNO")]
  E0 --> P0
  E1["button: FindButton"]
  SCR --> E1
  P1[("SCP0131_GET_SALES_SITE_PRIORITY<br/>W 0, R 1")]
  E1 --> P1
  E2["button: SaveButton"]
  SCR --> E2
  P2[("SCP0131_SAVE_SALES_SITE_PRIORITY<br/>W 1, R 0")]
  E2 --> P2
  E2 --> P1
  P3[("SCP0128_GET_SEARCH_INFO<br/>W 0, R 6")]
  E2 --> P3
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > InitControls | YESORNO | 기타 | 170 |
| button | FindButton | FindButton > FindData_Main | SCP0131_GET_SALES_SITE_PRIORITY | GET | 434 |
| button | SaveButton | SaveButton > SaveData | SCP0131_SAVE_SALES_SITE_PRIORITY | SAVE | 743 |
| button | SaveButton | SaveButton > SaveData > FindData_Main | SCP0131_GET_SALES_SITE_PRIORITY | GET | 434 |
| button | SaveButton | SaveButton > SaveData > GetSearchInfo | SCP0128_GET_SEARCH_INFO | GET | 199 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | SalesSitePriorityForm.tsx:67 |
| hook |   | (useTabComboQueries) | SalesSitePriorityGrid.tsx:49 |
| hook |   | (useTabComboQueries) | SalesSitePriorityGrid.tsx:67 |
| hook | main  | SCP0131/main//call-proc | SalesSitePriority.tsx:62 |
| http |   | /admin/menu/SCP0131/search-conditions | useSalesSitePriorityStore.ts:93 |
| http |   | /admin/menu/SCP0131/column | useSalesSitePriorityStore.ts:179 |
| http | main SAVE | /SCP0131/main/SAVE/call-proc | salesSitePriority.saveRequest.ts:124 |

- TO-BE SP: P_SCP0131_SAVE_SALES_SITE_PRIORITY(main:SAVE), P_SCP0131_GET_SALES_SITE_PRIORITY(main:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0131_SAVE_SALES_SITE_PRIORITY | SAVE | SCP_OPMZ_SALES_SITE_PRIORITY | - |
| SCP0128_GET_SEARCH_INFO | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCP_OPMZ_PLAN_GR_M, SCP_OPMZ_VIRTUAL_BOM |
| SCP0131_GET_SALES_SITE_PRIORITY | GET | - | SCP_OPMZ_SALES_SITE_PRIORITY |

### SCP0132

- 이름: AS-IS ConstraintOfShipmentQty, TO-BE Constraint Of Shipment Qty(메뉴 SCP0132, 그룹 OPT Plan, 경로 supply/constraint-of-shipment-qty, 사용 Y)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0127, SCP0128
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0128 4, SCP0127 4, SCP0131 2, SCP0006 2, SCP0011 2, SCP0130 1, SCP0053 1, DMF0020 1
- 쓰는 표 1, 읽는 표 6. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCP_MST_FINAL_ITEM

```mermaid
flowchart LR
  SCR["SCP0132"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("YESORNO")]
  E0 --> P0
  E1["button: FindButton"]
  SCR --> E1
  P1[("SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY<br/>W 0, R 1")]
  E1 --> P1
  E2["button: SaveButton"]
  SCR --> E2
  P2[("SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY<br/>W 1, R 0")]
  E2 --> P2
  E2 --> P1
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > InitControls | YESORNO | 기타 | 171 |
| button | FindButton | FindButton > FindData_Main | SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY | GET | 464 |
| button | SaveButton | SaveButton > SaveData | SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY | SAVE | 814 |
| button | SaveButton | SaveButton > SaveData > FindData_Main | SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY | GET | 464 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | ConstraintOfShipmentQtyForm.tsx:62 |
| hook | main  | SCP0132/main//call-proc | ConstraintOfShipmentQty.tsx:67 |
| hook | init  | SCP0132/init//call-proc | ConstraintOfShipmentQty.tsx:82 |
| http |   | /admin/menu/SCP0132/column | useConstraintOfShipmentQtyStore.ts:166 |
| http |   | /admin/menu/SCP0132/search-conditions | useConstraintOfShipmentQtyStore.ts:197 |
| http | main SAVE | /SCP0132/main/SAVE/call-proc | constraintOfShipmentQtySaveRequest.ts:145 |

- TO-BE SP: SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY(init, main), SCP0132_GET_SEARCH_INFO(init, main), P_SCP0132_GET_SEARCH_INFO(init:SEARCH), P_SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY(main:SAVE), P_SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY(main:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY | GET | - | SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY |
| SCP0132_GET_SEARCH_INFO | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCP_MST_FINAL_ITEM, SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY, SCP_OPMZ_PLAN_GR_M |
| SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY | SAVE | SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY | - |

### SCP0133

- 이름: AS-IS WarehouseCapacity, TO-BE Warehouse Capacity(메뉴 SCP0133, 그룹 OPT Plan, 경로 supply/warehouse-capacity, 사용 Y)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0131
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0127 2, SCP0129 1, SCP0025 1, SCP0006 1, SCP0126 1, SCP0020 1, COM0013 1
- 쓰는 표 2, 읽는 표 7. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCP_MST_FINAL_ITEM

```mermaid
flowchart LR
  SCR["SCP0133"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("YESORNO")]
  E0 --> P0
  E1["event: this.spdMain.ActiveSheetChanged"]
  SCR --> E1
  P1[("SCP0133_GET_SEARCH_INFO<br/>W 0, R 6")]
  E1 --> P1
  E2["button: FindButton"]
  SCR --> E2
  P2[("SCP0133_GET_WAREHOUSE_CAPACITY<br/>W 0, R 1")]
  E2 --> P2
  P3[("SCP0133_GET_WAREHOUSE_ITEM_MAPPING<br/>W 0, R 1")]
  E2 --> P3
  E3["button: SaveButton"]
  SCR --> E3
  P4[("SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING<br/>W 1, R 0")]
  E3 --> P4
  E3 --> P2
  E3 --> P3
  P5[("SCP0133_SAVE_WAREHOUSE_CAPACITY<br/>W 1, R 0")]
  E3 --> P5
  E3 --> P1
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > InitControls | YESORNO | 기타 | 184 |
| event | this.spdMain.ActiveSheetChanged | SpdMain_ActiveSheetChanged > GetSearchInfo | SCP0133_GET_SEARCH_INFO | GET | 250 |
| button | FindButton | FindButton > FindData_Main | SCP0133_GET_WAREHOUSE_CAPACITY | GET | 644 |
| button | FindButton | FindButton > FindData_Main | SCP0133_GET_WAREHOUSE_ITEM_MAPPING | GET | 644 |
| button | SaveButton | SaveButton > SaveData_ItemMapping | SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING | SAVE | 1071 |
| button | SaveButton | SaveButton > SaveData_ItemMapping > FindData_Main | SCP0133_GET_WAREHOUSE_CAPACITY | GET | 644 |
| button | SaveButton | SaveButton > SaveData_ItemMapping > FindData_Main | SCP0133_GET_WAREHOUSE_ITEM_MAPPING | GET | 644 |
| button | SaveButton | SaveButton > SaveData_WhCapa | SCP0133_SAVE_WAREHOUSE_CAPACITY | SAVE | 878 |
| button | SaveButton | SaveButton > SaveData_WhCapa > GetSearchInfo | SCP0133_GET_SEARCH_INFO | GET | 250 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | WarehouseCapacityForm.tsx:65 |
| hook |   | (useTabLookupQuery) | WarehouseCapacityForm.tsx:71 |
| hook |   | (useTabComboQueries) | WarehouseCapacityForm.tsx:73 |
| hook |   | (useTabComboQueries) | WarehouseCapacityGrid.tsx:70 |
| hook |   | (useTabComboQueries) | WarehouseItemMappingGrid.tsx:75 |
| http |   | /admin/menu/SCP0133/search-conditions | useWarehouseCapacityStore.ts:183 |
| http |   | /admin/menu/SCP0133/column | useWarehouseCapacityStore.ts:200 |
| http |   | /admin/menu/SCP0133/column | useWarehouseCapacityStore.ts:203 |
| http | main/itemMapping SAVE | /SCP0133/main/itemMapping/SAVE/call-proc | warehouseCapacity.saveRequest.ts:115 |
| hook | main  | SCP0133/main//call-proc | WarehouseCapacity.tsx:69 |
| hook | itemMapping  | SCP0133/itemMapping//call-proc | WarehouseCapacity.tsx:104 |
| hook |   | (useTabComboQueries) | WarehouseCapacity.tsx:118 |

- TO-BE SP: SCP0133_GET_WAREHOUSE_CAPACITY(itemMapping, main), SCP0133_GET_WAREHOUSE_ITEM_MAPPING(itemMapping, main), SCP0133_GET_SEARCH_INFO(itemMapping, main), SCP0133_SAVE_WAREHOUSE_CAPACITY(itemMapping, main), SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING(itemMapping, main), P_SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING(itemMapping:SAVE), P_SCP0133_GET_WAREHOUSE_ITEM_MAPPING(itemMapping:SEARCH), P_SCP0133_SAVE_WAREHOUSE_CAPACITY(main:SAVE), P_SCP0133_GET_WAREHOUSE_CAPACITY(main:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0133_GET_SEARCH_INFO | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCP_MST_FINAL_ITEM, SCP_OPMZ_PLAN_GR_M, SCP_OPMZ_WAREHOUSE_CAPACITY |
| SCP0133_SAVE_WAREHOUSE_CAPACITY | SAVE | SCP_OPMZ_WAREHOUSE_CAPACITY | - |
| SCP0133_GET_WAREHOUSE_CAPACITY | GET | - | SCP_OPMZ_WAREHOUSE_CAPACITY |
| SCP0133_GET_WAREHOUSE_ITEM_MAPPING | GET | - | SCP_OPMZ_WAREHOUSE_ITEM_MAPPING |
| SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING | SAVE | SCP_OPMZ_WAREHOUSE_ITEM_MAPPING | - |

### SCP0039

- 이름: AS-IS ValidationMaster, TO-BE Master Validation(메뉴 SCP0039, 그룹 Validation, 경로 supply/master-validation, 사용 Y)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCM0014, SCP0048, SCP0123, SCP0124
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): COM0013 4, COM0008 1, SCP0006 1, SCP0033 1, SCP0025 1
- 쓰는 표 0, 읽는 표 17. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCP_MST_CAPA_LINE

```mermaid
flowchart LR
  SCR["SCP0039"]
  E0["event: spdMain.CellClick"]
  SCR --> E0
  P0[("{?ARG:PPROCEDURENM}")]
  E0 --> P0
  P1[("UP_FX_GETGSCMAUTHENTICATIONMENULIST<br/>W 0, R 7")]
  E0 --> P1
  P2[("{P:PPROCEDURENM}")]
  E0 --> P2
  E1["event: btnSearch.Click"]
  SCR --> E1
  E1 --> P0
  E1 --> P2
  E2["button: FindButton"]
  SCR --> E2
  E2 --> P0
  E2 --> P2
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | spdMain.CellClick | SpdMain_CellClick | {?ARG:PPROCEDURENM} | 기타 | 990 |
| event | spdMain.CellClick | SpdMain_CellClick > GoPage | UP_FX_GETGSCMAUTHENTICATIONMENULIST | 기타 | 1144 |
| event | spdMain.CellClick | SpdMain_CellClick > FindData | {P:PPROCEDURENM} | 기타 | 623 |
| event | btnSearch.Click | BtnSearch_Click > FindDataAll | {?ARG:PPROCEDURENM} | 기타 | 556 |
| event | btnSearch.Click | BtnSearch_Click > FindDataAll > FindData | {P:PPROCEDURENM} | 기타 | 623 |
| button | FindButton | FindButton > FindDataAll | {?ARG:PPROCEDURENM} | 기타 | 556 |
| button | FindButton | FindButton > FindDataAll > FindData | {P:PPROCEDURENM} | 기타 | 623 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | MasterValidationForm.tsx:35 |
| hook |   | (useTabComboQueries) | MasterValidationForm.tsx:41 |
| callProc | main/bom/projectRoute/projectRouteElec/bod/lineAssign/tactTime/tactTimeOsp/outsourcingCapacity/stockOsp/planGroup/intransitInventory/yield/itemSearch SEARCH | SCP0039/main/bom/projectRoute/projectRouteElec/bod/lineAssign/tactTime/tactTimeOsp/outsourcingCapacity/stockOsp/planGroup/intransitInventory/yield/itemSearch/SEARCH/call-proc | MasterValidation.tsx:75 |
| hook |   | (useTabLookupQueries) | MasterValidation.tsx:86 |
| http |   | /admin/menu/SCP0039/column | useMasterValidationStore.ts:62 |
| http |   | /admin/menu/SCP0039/search-conditions | useMasterValidationStore.ts:119 |

- TO-BE SP: P_DIVISION_ID(bod, bom, intransitInventory, itemSearch, lineAssign, outsourcingCapacity, planGroup, projectRoute, projectRouteElec, stockOsp, tactTime, tactTimeOsp, yield), P_SEARCH_TYPE(bod, bom, intransitInventory, itemSearch, lineAssign, outsourcingCapacity, planGroup, projectRoute, projectRouteElec, stockOsp, tactTime, tactTimeOsp, yield), P_PLAN_GROUP_ID(bod, bom, intransitInventory, itemSearch, lineAssign, outsourcingCapacity, planGroup, projectRoute, projectRouteElec, stockOsp, tactTime, tactTimeOsp, yield), P_ITEM_ID(bod, bom, intransitInventory, itemSearch, lineAssign, outsourcingCapacity, planGroup, projectRoute, projectRouteElec, stockOsp, tactTime, tactTimeOsp, yield), P_SCP0039_GET_VALIDATION_BOD(bod:SEARCH), P_SCP0039_GET_VALIDATION_BOM(bom:SEARCH), P_SCP0039_GET_VALIDATION_INTRANSIT_INV(intransitInventory:SEARCH), P_SCP0039_GET_VALIDATION_LINE_ASSIGN(lineAssign:SEARCH), P_SCP0039_GET_VALIDATION_OS_CAPACITY(outsourcingCapacity:SEARCH), P_SCP0039_GET_VALIDATION_PLAN_GROUP(planGroup:SEARCH), P_SCP0039_GET_VALIDATION_PROJECT_ROUTE(projectRoute:SEARCH), P_SCP0039_GET_VALIDATION_PR_ELEC(projectRouteElec:SEARCH), P_SCP0039_GET_VALIDATION_STOCK_OSP(stockOsp:SEARCH), P_SCP0039_GET_VALIDATION_TACT_TIME(tactTime:SEARCH), P_SCP0039_GET_VALIDATION_TACT_TIME_OSP(tactTimeOsp:SEARCH), P_SCP0039_GET_VALIDATION_YIELD(yield:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| UP_FX_GETGSCMAUTHENTICATIONMENULIST | 기타 | - | SCM_ADM_LOOKUP_MASTER_DETAIL, TB_FX_GROUPMENUAUTH, TB_FX_MENUITEMINFO, TB_FX_PROGRAMINFO, TB_FX_USER, TB_FX_USERGROUPAUTHEXTENTION, TB_FX_USERGROUPINFO |
| SCM0003_GET_LOOKUP_MASTER_DETAIL | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCP0121_GET_SEARCH_INFO | GET | - | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_DIVISION, SCM_MST_FACTORY_SN, SCM_MST_LINE_OSP, SCM_MST_LINE_SN, SCM_MST_SITE, SCM_MST_VENDOR, SCM_OPERATION_M_SN, SCP_MST_CAPA_LINE, SCP_OPMZ_PLAN_GR_M |

### SCM0014

- 이름: AS-IS ValidationShipmentResult, TO-BE Intransit Inventory(메뉴 SCM0014, 그룹 Validation, 경로 supply/validation-shipment-result, 사용 Y)
- 유형 Main, 팝업 SCM0002, SCM0002, AS-IS 소스 N, TO-BE 소스 Y
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0007 5, SCP0085 3, COM0013 2, SCP0025 2, SCP0039 2, COM0008 1, SCM0002 1
- 쓰는 표 0, 읽는 표 7. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCM_DNM_INTRANSIT_C

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | ValidationShipmentResultForm.tsx:51 |
| hook |   | (useTabComboQueries) | ValidationShipmentResultForm.tsx:55 |
| hook |   | (useTabComboQueries) | ValidationShipmentResultForm.tsx:60 |
| hook |   | (useTabComboQueries) | ValidationShipmentResultForm.tsx:63 |
| hook |   | (useTabComboQueries) | ValidationShipmentResultForm.tsx:69 |
| http |   | /admin/menu/SCM0014/search-conditions | useValidationShipmentResultStore.ts:132 |
| http |   | /admin/menu/SCM0014/column | useValidationShipmentResultStore.ts:153 |
| hook | main  | SCM0014/main//call-proc | ValidationShipmentResult.tsx:46 |

- TO-BE SP: SCM0014_GET_VALIDATION_SHIPMENT_RESULT(main), P_SCM0014_GET_VALIDATION_SHIPMENT_RESULT(main:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH | 기타 | - | - |
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| SCM0014_GET_VALIDATION_SHIPMENT_RESULT | GET | - | SCM_DNM_INTRANSIT_C, SCM_MST_ITEM_SN, SCP_MST_BOD_N_V |

### SCP0114

- 이름: AS-IS CAPA_LineMaster, TO-BE CAPA LineMaster(메뉴 SCP0114, 그룹 Capa Plan, 경로 supply/capa-line-master, 사용 Y)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0002, SCP0104, SCP0105, SCP0126
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0033 3, SSP0024 2, SCP0020 2, SSP0023 2, SCP0104 2, SCP0005 2, SSP0014 2, SSP0025 1, SCP0025 1
- 쓰는 표 8, 읽는 표 2. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 2: SCP_MST_CAPA_ELTR_LINE, SCP_MST_CAPA_LINE. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0039, SCP0104, SCP0105, SCP0106, SCP0107, SCP0108, SCP0120, SCP0121, SCP0122, SCP0123, SCP0124, SCP0126

```mermaid
flowchart LR
  SCR["SCP0114"]
  E0["event: this.spdLevel1.CellDoubleClick"]
  SCR --> E0
  P0[("SCP0114_GET_CAPA_LINE_MASTER<br/>W 0, R 2")]
  E0 --> P0
  E0 --> P0
  E1["event: this.spdLevel2.CellDoubleClick"]
  SCR --> E1
  E1 --> P0
  E1 --> P0
  E2["event: this.spdLevel3.CellDoubleClick"]
  SCR --> E2
  E2 --> P0
  E2 --> P0
  E3["event: this.spdLevel4.CellDoubleClick"]
  SCR --> E3
  E3 --> P0
  E3 --> P0
  E4["event: this.cboDivision.SelectedIndexChanged"]
  SCR --> E4
  E4 --> P0
  E4 --> P0
  E5["event: this.rgrpSearchLevel.SelectedIndexChange"]
  SCR --> E5
  E5 --> P0
  E5 --> P0
  E6["button: FindButton"]
  SCR --> E6
  E6 --> P0
  E6 --> P0
  E7["button: SaveButton"]
  SCR --> E7
  P1[("SCP0114_SAVE_CAPA_LINE_MASTER<br/>W 2, R 0")]
  E7 --> P1
  P2[("UP_FX_SAVEMENUITEMINFO<br/>W 1, R 0")]
  E7 --> P2
  P3[("UP_FX_DELETEMENUITEMINFO<br/>W 6, R 0")]
  E7 --> P3
  E7 --> P2
  E7 --> P0
  E7 --> P0
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.spdLevel1.CellDoubleClick | SpdLevel1_CellDoubleClick > FindData | SCP0114_GET_CAPA_LINE_MASTER | GET | 729 |
| event | this.spdLevel1.CellDoubleClick | SpdLevel1_CellDoubleClick > FindData | SCP0114_GET_CAPA_LINE_MASTER | GET | 442 |
| event | this.spdLevel2.CellDoubleClick | SpdLevel2_CellDoubleClick > FindData | SCP0114_GET_CAPA_LINE_MASTER | GET | 729 |
| event | this.spdLevel2.CellDoubleClick | SpdLevel2_CellDoubleClick > FindData | SCP0114_GET_CAPA_LINE_MASTER | GET | 442 |
| event | this.spdLevel3.CellDoubleClick | SpdLevel3_CellDoubleClick > FindData | SCP0114_GET_CAPA_LINE_MASTER | GET | 729 |
| event | this.spdLevel3.CellDoubleClick | SpdLevel3_CellDoubleClick > FindData | SCP0114_GET_CAPA_LINE_MASTER | GET | 442 |
| event | this.spdLevel4.CellDoubleClick | SpdLevel4_CellDoubleClick > FindData | SCP0114_GET_CAPA_LINE_MASTER | GET | 729 |
| event | this.spdLevel4.CellDoubleClick | SpdLevel4_CellDoubleClick > FindData | SCP0114_GET_CAPA_LINE_MASTER | GET | 442 |
| event | this.cboDivision.SelectedIndexChanged | cboDivision_SelectedIndexChanged > FindData | SCP0114_GET_CAPA_LINE_MASTER | GET | 729 |
| event | this.cboDivision.SelectedIndexChanged | cboDivision_SelectedIndexChanged > FindData | SCP0114_GET_CAPA_LINE_MASTER | GET | 442 |
| event | this.rgrpSearchLevel.SelectedIndexChanged | rgrpSearchLevel_SelectedIndexChanged > FindData | SCP0114_GET_CAPA_LINE_MASTER | GET | 729 |
| event | this.rgrpSearchLevel.SelectedIndexChanged | rgrpSearchLevel_SelectedIndexChanged > FindData | SCP0114_GET_CAPA_LINE_MASTER | GET | 442 |
| button | FindButton | FindButton > FindData | SCP0114_GET_CAPA_LINE_MASTER | GET | 729 |
| button | FindButton | FindButton > FindData | SCP0114_GET_CAPA_LINE_MASTER | GET | 442 |
| button | SaveButton | SaveButton > SaveData | SCP0114_SAVE_CAPA_LINE_MASTER | SAVE | 908 |
| button | SaveButton | SaveButton > SaveData | UP_FX_SAVEMENUITEMINFO | 기타 | 578 |
| button | SaveButton | SaveButton > SaveData | UP_FX_DELETEMENUITEMINFO | SAVE | 579 |
| button | SaveButton | SaveButton > SaveData | UP_FX_SAVEMENUITEMINFO | 기타 | 580 |
| button | SaveButton | SaveButton > SaveData > FindData | SCP0114_GET_CAPA_LINE_MASTER | GET | 729 |
| button | SaveButton | SaveButton > SaveData > FindData | SCP0114_GET_CAPA_LINE_MASTER | GET | 442 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook | Level1  | SCP0114/Level1//call-proc | CapaLineMaster.tsx:109 |
| hook | Level2  | SCP0114/Level2//call-proc | CapaLineMaster.tsx:116 |
| hook | Level3  | SCP0114/Level3//call-proc | CapaLineMaster.tsx:123 |
| hook | Level4  | SCP0114/Level4//call-proc | CapaLineMaster.tsx:130 |
| hook | Level5  | SCP0114/Level5//call-proc | CapaLineMaster.tsx:137 |
| http | {SHEET_BY_LEVEL[level]} SAVE | /SCP0114/{SHEET_BY_LEVEL[level]}/SAVE/call-proc | CapaLineMaster.tsx:383 |
| hook |   | (useTabComboQueries) | CapaLineMasterForm.tsx:50 |
| http |   | /admin/menu/SCP0114/column | useCapaLineMasterStore.ts:280 |
| http |   | /admin/menu/SCP0114/search-conditions | useCapaLineMasterStore.ts:303 |

- TO-BE SP: P_SCP0114_SAVE_CAPA_LINE_MASTER(Level1:SAVE, Level2:SAVE, Level3:SAVE, Level4:SAVE, Level5:SAVE), P_SCP0114_GET_CAPA_LINE_MASTER(Level1:SEARCH, Level2:SEARCH, Level3:SEARCH, Level4:SEARCH, Level5:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| UP_FX_SAVEMENUITEMINFO | 기타 | TB_FX_MENUITEMINFO | - |
| SCP0114_SAVE_CAPA_LINE_MASTER | SAVE | SCP_MST_CAPA_ELTR_LINE, SCP_MST_CAPA_LINE | - |
| SCP0114_GET_CAPA_LINE_MASTER | GET | - | SCP_MST_CAPA_ELTR_LINE, SCP_MST_CAPA_LINE |
| UP_FX_DELETEMENUITEMINFO | SAVE | TB_FX_GROUPMENUAUTH, TB_FX_GROUPMENUAUTHEXTENSION, TB_FX_MENUITEMINFO, TB_FX_MENUTITLEINFO, TB_FX_USERMENUAUTH, TB_FX_USERMENUAUTHEXTENSION | - |

### SCP0104

- 이름: AS-IS CAPA_Line_Assign, TO-BE Line Assign(메뉴 SCP0104, 그룹 Capa Plan, 경로 supply/capa-line-assign, 사용 Y)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0105, SCP0106, SCP0107, SCP0108, SCP0114
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0105 3, SCP0114 2, SCP0055 2, DMF0044 1, SCP0108 1, SCP0100 1, SCP0106 1
- 쓰는 표 11, 읽는 표 32. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 18: SCM_DNM_ELTR_EQP_SPED_MMLY, SCM_DNM_ELTR_LOSS_LN_MMLY, SCM_DNM_EQP_SPED_MMLY, SCM_DNM_LOSS_LN_MMLY, SCM_DNM_LOSS_MDL_MMLY, SCP_MST_CAPA_ELTR_LINE, SCP_MST_CAPA_ELTR_LINE_ASSIGN_CUTF, SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_CUTF, SCP_MST_CAPA_ELTR_SPEED_PLAN_CUTF, SCP_MST_CAPA_LINE, SCP_MST_CAPA_LINE_ASSIGN, SCP_MST_CAPA_LINE_ASSIGN_CUTF, SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF, SCP_MST_CAPA_SPEED_PLAN, SCP_MST_CAPA_SPEED_PLAN_CUTF, SCP_MST_CAPA_VERSION, SCP_MST_MDL_ELTR_QTY, SCP_MST_MDL_EQP_SPED. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0015, SCP0105, SCP0107, SCP0108

```mermaid
flowchart LR
  SCR["SCP0104"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY<br/>W 0, R 7")]
  E0 --> P0
  P1[("SCP0104_GET_SPREAD_TITLE<br/>W 0, R 0")]
  E0 --> P1
  P2[("YESORNO")]
  E0 --> P2
  P3[("SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY<br/>W 0, R 6")]
  E0 --> P3
  E1["event: this.btnButtonList.UsrButtonList_Click_D"]
  SCR --> E1
  E1 --> P0
  E1 --> P3
  E2["button: FindButton"]
  SCR --> E2
  E2 --> P0
  E2 --> P0
  P4[("SCP0104_GET_CAPA_LINE_SOP_ASSEMBLY<br/>W 0, R 5")]
  E2 --> P4
  E2 --> P3
  E3["event: this.btnColumn.Click"]
  SCR --> E3
  E3 --> P1
  E4["event: this.cboDivision.SelectedIndexChanged"]
  SCR --> E4
  E4 --> P1
  E5["event: this.cboVersion.SelectedIndexChanged"]
  SCR --> E5
  E5 --> P1
  E6["event: this.cboVersionSeq.SelectedIndexChanged"]
  SCR --> E6
  E6 --> P1
  E7["event: this.spdAssign.Change"]
  SCR --> E7
  P5[("SCP0104_CHECK_NAME_ON_DUMMY_CODE<br/>W 1, R 0")]
  E7 --> P5
  E8["event: this.rgrpDivisionType.SelectedIndexChang"]
  SCR --> E8
  E8 --> P1
  E9["event: _defaultDataModel.Changed"]
  SCR --> E9
  E9 --> P5
  E10["event: spdAssign.Change"]
  SCR --> E10
  E10 --> P5
  E11["button: SaveButton"]
  SCR --> E11
  E11 --> P0
  P6[("SCP0104_SAVE_CAPA_LINE_ASSIGN_ELTR<br/>W 5, R 18")]
  E11 --> P6
  P7[("SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY<br/>W 4, R 16")]
  E11 --> P7
  E11 --> P4
  P8[("SCP0104_SAVE_CAPA_LINE_SOP_ASSEMBLY<br/>W 2, R 1")]
  E11 --> P8
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > _FindData > FindData > SetQueryInfoGet | SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY | GET | 826 |
| event | this.Load | Form_Load > CreateSpread > RefreshSheetHeaderAssign > GetSpdTitleAssign | SCP0104_GET_SPREAD_TITLE | GET | 2094 |
| event | this.Load | Form_Load > InitControls > RefreshValid | YESORNO | 기타 | 1737 |
| event | this.Load | Form_Load > _FindData > FindData > SetQueryInfoGet | SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY | GET | 1084 |
| event | this.btnButtonList.UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected > FindButton > _FindData > FindData > SetQueryInfoGet | SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY | GET | 826 |
| event | this.btnButtonList.UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected > FindButton > _FindData > FindData > SetQueryInfoGet | SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY | GET | 1084 |
| button | FindButton | FindButton > _FindData > FindData > SetQueryInfoGet | SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY | GET | 826 |
| button | FindButton | FindButton > _FindDataAssign > FindDataAssign > SetQueryInfoGetAssign | SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY | GET | 4633 |
| button | FindButton | FindButton > _FindDataSOP > FindDataSOP > SetQueryInfoGetSOP | SCP0104_GET_CAPA_LINE_SOP_ASSEMBLY | GET | 4666 |
| button | FindButton | FindButton > _FindData > FindData > SetQueryInfoGet | SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY | GET | 1084 |
| event | this.btnColumn.Click | btnColumn_Click > BeforeFindDataAssign > RefreshSheetHeaderAssign > GetSpdTitleAssign | SCP0104_GET_SPREAD_TITLE | GET | 2094 |
| event | this.cboDivision.SelectedIndexChanged | cboDivision_SelectedIndexChanged > BeforeFindDataAssign > RefreshSheetHeaderAssign > GetSpdTitleAssign | SCP0104_GET_SPREAD_TITLE | GET | 2094 |
| event | this.cboVersion.SelectedIndexChanged | cboVersion_SelectedIndexChanged > BeforeFindDataAssign > RefreshSheetHeaderAssign > GetSpdTitleAssign | SCP0104_GET_SPREAD_TITLE | GET | 2094 |
| event | this.cboVersionSeq.SelectedIndexChanged | cboVersionSeq_SelectedIndexChanged > BeforeFindDataAssign > RefreshSheetHeaderAssign > GetSpdTitleAssign | SCP0104_GET_SPREAD_TITLE | GET | 2094 |
| event | this.spdAssign.Change | spdAssign_Change > CheckDummyName > CheckValidName > CheckNameOnDummyCodeDB | SCP0104_CHECK_NAME_ON_DUMMY_CODE | 기타 | 2970 |
| event | this.rgrpDivisionType.SelectedIndexChanged | rgrpDivisionType_SelectedIndexChanged > BeforeFindDataAssign > RefreshSheetHeaderAssign > GetSpdTitleAssign | SCP0104_GET_SPREAD_TITLE | GET | 2094 |
| event | _defaultDataModel.Changed | _defaultDataModel_Changed > CheckDummyName > CheckValidName > CheckNameOnDummyCodeDB | SCP0104_CHECK_NAME_ON_DUMMY_CODE | 기타 | 2970 |
| event | spdAssign.Change | spdAssign_Change > CheckDummyName > CheckValidName > CheckNameOnDummyCodeDB | SCP0104_CHECK_NAME_ON_DUMMY_CODE | 기타 | 2970 |
| button | SaveButton | SaveButton > SaveData > SaveDataAssign > SetQueryInfoGetAssign | SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY | GET | 4633 |
| button | SaveButton | SaveButton > SaveData > SaveDataAssign > SetQueryInfoSaveAssign > SetQueryInfoSaveAssignELTR | SCP0104_SAVE_CAPA_LINE_ASSIGN_ELTR | SAVE | 5051 |
| button | SaveButton | SaveButton > SaveData > SaveDataAssign > SetQueryInfoSaveAssign > SetQueryInfoSaveAssignASSEMBLY | SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY | SAVE | 4952 |
| button | SaveButton | SaveButton > SaveData > SaveDataSOP > SetQueryInfoGetSOP | SCP0104_GET_CAPA_LINE_SOP_ASSEMBLY | GET | 4666 |
| button | SaveButton | SaveButton > SaveData > SaveDataSOP > SetQueryInfoSaveSOP | SCP0104_SAVE_CAPA_LINE_SOP_ASSEMBLY | SAVE | 5157 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook | spreadTitle  | SCP0104/spreadTitle//call-proc | CapaLineAssign.tsx:185 |
| hook | {?assignSheet}  | SCP0104/{?assignSheet}//call-proc | CapaLineAssign.tsx:208 |
| hook | {?sopSheet}  | SCP0104/{?sopSheet}//call-proc | CapaLineAssign.tsx:215 |
| hook |   | (useTabComboQueries) | CapaLineAssign.tsx:236 |
| hook |   | (useTabComboQueries) | CapaLineAssign.tsx:237 |
| http | {activeSheet} SAVE | /SCP0104/{activeSheet}/SAVE/call-proc | CapaLineAssign.tsx:461 |
| hook | {?effectiveSheet}  | SCP0104/{?effectiveSheet}//call-proc | CapaLineAssignModelModal.tsx:226 |
| hook | {?sheet}  | SCP0104/{?sheet}//call-proc | CapaLineModal.tsx:242 |
| hook |   | (useTabComboQueries) | useCapaLineCascade.ts:52 |
| hook |   | (useTabComboQueries) | useCapaLineCascade.ts:56 |
| hook |   | (useTabComboQueries) | useCapaLineCascade.ts:58 |
| hook |   | (useTabComboQueries) | useCapaLineCascade.ts:62 |
| hook |   | (useTabComboQueries) | useCapaLineCascade.ts:65 |
| hook |   | (useTabComboQueries) | useCapaLineCascade.ts:67 |
| hook |   | (useTabComboQueries) | useSopModelCascade.ts:64 |
| hook |   | (useTabComboQueries) | useSopModelCascade.ts:68 |
| hook |   | (useTabComboQueries) | useSopModelCascade.ts:71 |
| hook |   | (useTabComboQueries) | useSopModelCascade.ts:74 |
| http |   | /admin/menu/SCP0104/column | useCapaLineAssignStore.ts:335 |
| http |   | /admin/menu/SCP0104/search-conditions | useCapaLineAssignStore.ts:388 |
| http | {sheet} CHECK_NAME_ON_DUMMY_CODE | /SCP0104/{sheet}/CHECK_NAME_ON_DUMMY_CODE/call-proc | capaLineAssign.dummyCode.ts:41 |

- TO-BE SP: P_SCP0104_CHECK_NAME_ON_DUMMY_CODE(ASSEMBLY:CHECK_NAME_ON_DUMMY_CODE, ELTR:CHECK_NAME_ON_DUMMY_CODE), P_SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY(ASSEMBLY:SAVE), P_SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY(ASSEMBLY:SEARCH), P_SCP0104_SAVE_CAPA_LINE_ASSIGN_ELTR(ELTR:SAVE), P_SCP0104_GET_CAPA_LINE_ASSIGN_ELTR(ELTR:SEARCH), P_SCP0104_GET_CAPA_LINE_ASSEMBLY(LINE_ASSEMBLY:SEARCH), P_SCP0104_GET_CAPA_LINE_ELTR(LINE_ELTR:SEARCH), P_SCP0104_SAVE_CAPA_LINE_SOP_ASSEMBLY(SOP_ASSEMBLY:SAVE), P_SCP0104_GET_CAPA_LINE_SOP_ASSEMBLY(SOP_ASSEMBLY:SEARCH), P_SCP0104_SAVE_CAPA_LINE_SOP_ELTR(SOP_ELTR:SAVE), P_SCP0104_GET_CAPA_LINE_SOP_ELTR(SOP_ELTR:SEARCH), P_SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY(SOP_MODEL_ASSEMBLY:SEARCH), P_SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR(SOP_MODEL_ELTR:SEARCH), P_SCP0104_GET_SPREAD_TITLE(spreadTitle:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0104_SAVE_CAPA_LINE_ASSIGN_ASSEMBLY | SAVE | SCP_MST_CAPA_LINE_ASSIGN, SCP_MST_CAPA_LINE_MDL, SCP_MST_CAPA_LOSS_PLAN_MDL, SCP_MST_CAPA_SPEED_PLAN | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_EQP_SPED_MMLY, SCM_DNM_LOSS_LN_MMLY, SCM_DNM_LOSS_MDL_MMLY, SCM_LINE_HIERARCHY_CPS_V_SN, SCM_MST_FACTORY_SN, SCM_SITE_HIERARCHY_CPS_V_SN, SCM_SYS_CALENDAR_M, SCM_SYS_LOOKUP_VALUE_SN, SCP_MST_CAPA_LINE, SCP_MST_CAPA_LINE_SOP, SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF, SCP_MST_CAPA_SPEED_PLAN_CUTF, SCP_MST_CAPA_SPEED_PLAN_NEW_V, SCP_MST_MDL_ELTR_QTY, SCP_MST_MDL_EQP_SPED |
| DW0105_GET_RESULT | GET | - | - |
| SCP0104_SAVE_CAPA_LINE_ASSIGN_ELTR | SAVE | SCP_MST_CAPA_DUMMY_CODE, SCP_MST_CAPA_ELTR_LINE_ASSIGN, SCP_MST_CAPA_ELTR_LINE_MDL, SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL, SCP_MST_CAPA_ELTR_SPEED_PLAN | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_ELTR_EQP_SPED_MMLY, SCM_DNM_ELTR_LOSS_LN_MMLY, SCM_LINE_HIERARCHY_CPS_V_SN, SCM_MMD_EQPT_PRDT_SPEED_SN, SCM_MST_EQUIPMENT_SN, SCM_MST_FACTORY_SN, SCM_MST_SHEET_MEASURE, SCM_SITE_HIERARCHY_CPS_V_SN, SCM_SYS_CALENDAR_M, SCM_SYS_LOOKUP_VALUE_SN, SCP_MST_CAPA_ELTR_LINE, SCP_MST_CAPA_ELTR_LINE_ASSIGN_CUTF, SCP_MST_CAPA_ELTR_LINE_SOP, SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_CUTF, SCP_MST_CAPA_ELTR_SPEED_PLAN_CUTF, SCP_MST_CAPA_LINE_ASSIGN, SCP_MST_CAPA_LINE_ASSIGN_CUTF |
| SCP0104_GET_SPREAD_TITLE | GET | - | - |
| SCP0104_CHECK_NAME_ON_DUMMY_CODE | 기타 | SCP_MST_CAPA_DUMMY_CODE | - |
| SCP0104_SAVE_CAPA_LINE_SOP_ASSEMBLY | SAVE | SCP_MST_CAPA_LINE_SOP, SCP_MST_CAPA_LOSS_PLAN_MDL | SCP_MST_CAPA_SPEED_PLAN |
| SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY | GET | - | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_OPERATION_SN, SCP_MST_CAPA_LINE, SCP_MST_CAPA_LINE_ASSIGN, SCP_MST_CAPA_VERSION |
| SCP0104_GET_CAPA_LINE_SOP_ASSEMBLY | GET | - | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_OPERATION_SN, SCP_MST_CAPA_LINE, SCP_MST_CAPA_LINE_SOP |
| SCP0104_ADD_CAPA_NEW_VERSION | 기타 | SCP_MST_CAPA_VERSION | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_SYS_CALENDAR_M |
| SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY | GET | - | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_OPERATION_SN, SCP_MST_CAPA_LINE, SCP_MST_CAPA_LINE_ASSIGN, SCP_MST_CAPA_LINE_ASSIGN_CUTF, SCP_MST_CAPA_VERSION |

### SCP0105

- 이름: AS-IS CAPA_Speed_Plan, TO-BE Speed Plan(메뉴 SCP0105, 그룹 Capa Plan, 경로 supply/capa-speed-plan, 사용 Y)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0104, SCP0106, SCP0107, SCP0108
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0104 5, SCP0114 2, SSP0014 2, COM0013 2, SCP0013 2, SCP0124 1, SSP0024 1, SCP0100 1, SCM0002 1, SCP0020 1
- 쓰는 표 2, 읽는 표 11. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 3: SCP_MST_CAPA_LINE, SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF, SCP_MST_CAPA_SPEED_PLAN_CUTF. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0104, SCP0108

```mermaid
flowchart LR
  SCR["SCP0105"]
  E0["event: this.btnColumn.Click"]
  SCR --> E0
  P0[("SCP0104_GET_SPREAD_TITLE<br/>W 0, R 0")]
  E0 --> P0
  E1["event: this.Load"]
  SCR --> E1
  E1 --> P0
  E2["event: this.cboDivision.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P0
  E3["event: this.cboVersion.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P0
  E4["event: this.cboVersionSeq.SelectedIndexChanged"]
  SCR --> E4
  E4 --> P0
  E5["event: this.cboProgressStatus.SelectedIndexChan"]
  SCR --> E5
  E5 --> P0
  E6["event: this.rgrpDivisionType.SelectedIndexChang"]
  SCR --> E6
  E6 --> P0
  E7["button: FindButton"]
  SCR --> E7
  P1[("SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY<br/>W 0, R 9")]
  E7 --> P1
  E8["button: SaveButton"]
  SCR --> E8
  E8 --> P1
  P2[("SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY<br/>W 2, R 3")]
  E8 --> P2
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.btnColumn.Click | btnColumn_Click > BeforeFindData > RefreshSheetHeader > GetSpdTitle | SCP0104_GET_SPREAD_TITLE | GET | 1316 |
| event | this.Load | Form_Load > CreateSpread > RefreshSheetHeader > GetSpdTitle | SCP0104_GET_SPREAD_TITLE | GET | 1316 |
| event | this.cboDivision.SelectedIndexChanged | cboDivision_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | SCP0104_GET_SPREAD_TITLE | GET | 1316 |
| event | this.cboVersion.SelectedIndexChanged | cboVersion_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | SCP0104_GET_SPREAD_TITLE | GET | 1316 |
| event | this.cboVersionSeq.SelectedIndexChanged | cboVersionSeq_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | SCP0104_GET_SPREAD_TITLE | GET | 1316 |
| event | this.cboProgressStatus.SelectedIndexChanged | cboProgressStatus_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | SCP0104_GET_SPREAD_TITLE | GET | 1316 |
| event | this.rgrpDivisionType.SelectedIndexChanged | rgrpDivisionType_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | SCP0104_GET_SPREAD_TITLE | GET | 1316 |
| button | FindButton | FindButton > FindData > FindDataMain > SetQueryInfoGet | SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY | GET | 2238 |
| button | SaveButton | SaveButton > SaveData > SaveDataMain > SetQueryInfoGet | SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY | GET | 2238 |
| button | SaveButton | SaveButton > SaveData > SaveDataMain > SetQueryInfoSave | SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY | SAVE | 2273 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook | ASSEMBLY  | SCP0105/ASSEMBLY//call-proc | CapaSpeedPlan.tsx:111 |
| hook | ELTR  | SCP0105/ELTR//call-proc | CapaSpeedPlan.tsx:118 |
| hook | spreadTitle  | SCP0105/spreadTitle//call-proc | CapaSpeedPlan.tsx:126 |
| hook |   | (useTabComboQueryResults) | useCapaSpeedPlanCombos.ts:80 |
| http | ASSEMBLY/ELTR SAVE | /SCP0105/ASSEMBLY/ELTR/SAVE/call-proc | useCapaSpeedPlanSave.ts:74 |
| http |   | /admin/menu/SCP0105/search-conditions | useCapaSpeedPlanStore.ts:198 |
| http |   | /admin/menu/SCP0105/column | useCapaSpeedPlanStore.ts:386 |
| http |   | /admin/menu/SCP0105/measure | useCapaSpeedPlanStore.ts:417 |

- TO-BE SP: P_SCP0105_SAVE_CAPA_SPEED_PLAN(ASSEMBLY:SAVE, ELTR:SAVE), P_SCP0105_GET_CAPA_SPEED_PLAN(ASSEMBLY:SEARCH, ELTR:SEARCH), P_SCP0104_GET_SPREAD_TITLE(spreadTitle:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0104_GET_SPREAD_TITLE | GET | - | - |
| SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY | SAVE | SCP_MST_CAPA_LOSS_PLAN_MDL, SCP_MST_CAPA_SPEED_PLAN | SCP_MST_CAPA_LINE_SOP, SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF, SCP_MST_CAPA_SPEED_PLAN_V |
| SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY | GET | - | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_OPERATION_SN, SCM_MST_SHEET_MEASURE, SCM_SITE_HIERARCHY_CPS_V_SN, SCP_MST_CAPA_LINE, SCP_MST_CAPA_LINE_MDL, SCP_MST_CAPA_SPEED_PLAN_CUTF, SCP_MST_CAPA_SPEED_PLAN_V |

### SCP0106

- 이름: AS-IS CAPA_Loss_Plan, TO-BE Loss Plan(메뉴 SCP0106, 그룹 Capa Plan, 경로 supply/capa-loss-plan, 사용 Y)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0104, SCP0107, SCP0108
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0105 29, SCP0104 2, SCP0006 1, SCP0107 1, SCP0100 1, SCP0020 1
- 쓰는 표 3, 읽는 표 6. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCP_MST_CAPA_LINE. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0104, SCP0105, SCP0108

```mermaid
flowchart LR
  SCR["SCP0106"]
  E0["event: this.btnColumn.Click"]
  SCR --> E0
  P0[("SCP0104_GET_SPREAD_TITLE<br/>W 0, R 0")]
  E0 --> P0
  E1["event: this.Load"]
  SCR --> E1
  E1 --> P0
  P1[("COMMONDATALIST [CODE=LOOKUPCOMMON]")]
  E1 --> P1
  E2["event: this.cboDivision.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P0
  E2 --> P1
  E3["event: this.cboVersion.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P0
  E3 --> P1
  E4["event: this.cboVersionSeq.SelectedIndexChanged"]
  SCR --> E4
  E4 --> P1
  E4 --> P0
  E5["event: this.cboProgressStatus.SelectedIndexChan"]
  SCR --> E5
  E5 --> P0
  E5 --> P1
  E6["event: this.cboSheetType.SelectedIndexChanged"]
  SCR --> E6
  E6 --> P0
  E6 --> P1
  E7["event: this.clbSite.SelectedIndexChanged"]
  SCR --> E7
  E7 --> P1
  E8["event: this.clbPlant.SelectedIndexChanged"]
  SCR --> E8
  E8 --> P1
  E9["event: this.clbFactory.SelectedIndexChanged"]
  SCR --> E9
  E9 --> P1
  E10["event: this.clbLine.SelectedIndexChanged"]
  SCR --> E10
  E10 --> P1
  E11["event: this.rgrpDivisionType.SelectedIndexChang"]
  SCR --> E11
  E11 --> P0
  E11 --> P1
  E12["button: FindButton"]
  SCR --> E12
  P2[("SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY<br/>W 0, R 6")]
  E12 --> P2
  E13["button: SaveButton"]
  SCR --> E13
  P3[("SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY<br/>W 2, R 0")]
  E13 --> P3
  E13 --> P2
  P4[("SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY<br/>W 1, R 0")]
  E13 --> P4
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.btnColumn.Click | btnColumn_Click > BeforeFindData > RefreshSheetHeader > GetSpdTitle | SCP0104_GET_SPREAD_TITLE | GET | 1601 |
| event | this.Load | Form_Load > CreateSpread > RefreshSheetHeader > GetSpdTitle | SCP0104_GET_SPREAD_TITLE | GET | 1601 |
| event | this.Load | Form_Load > InitControls > RefreshAll > RefreshOperation | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 1420 |
| event | this.cboDivision.SelectedIndexChanged | cboDivision_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | SCP0104_GET_SPREAD_TITLE | GET | 1601 |
| event | this.cboDivision.SelectedIndexChanged | cboDivision_SelectedIndexChanged > RefreshAll > RefreshOperation | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 1420 |
| event | this.cboVersion.SelectedIndexChanged | cboVersion_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | SCP0104_GET_SPREAD_TITLE | GET | 1601 |
| event | this.cboVersion.SelectedIndexChanged | cboVersion_SelectedIndexChanged > RefreshAll > RefreshOperation | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 1420 |
| event | this.cboVersionSeq.SelectedIndexChanged | cboVersionSeq_SelectedIndexChanged > RefreshAll > RefreshOperation | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 1420 |
| event | this.cboVersionSeq.SelectedIndexChanged | cboVersionSeq_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | SCP0104_GET_SPREAD_TITLE | GET | 1601 |
| event | this.cboProgressStatus.SelectedIndexChanged | cboProgressStatus_SelectedIndexChanged > cboSheetType_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | SCP0104_GET_SPREAD_TITLE | GET | 1601 |
| event | this.cboProgressStatus.SelectedIndexChanged | cboProgressStatus_SelectedIndexChanged > cboSheetType_SelectedIndexChanged > RefreshOperation | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 1420 |
| event | this.cboSheetType.SelectedIndexChanged | cboSheetType_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | SCP0104_GET_SPREAD_TITLE | GET | 1601 |
| event | this.cboSheetType.SelectedIndexChanged | cboSheetType_SelectedIndexChanged > RefreshOperation | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 1420 |
| event | this.clbSite.SelectedIndexChanged | clbSite_SelectedIndexChanged > RefreshOperation | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 1420 |
| event | this.clbPlant.SelectedIndexChanged | clbPlant_SelectedIndexChanged > RefreshOperation | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 1420 |
| event | this.clbFactory.SelectedIndexChanged | clbFactory_SelectedIndexChanged > RefreshOperation | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 1420 |
| event | this.clbLine.SelectedIndexChanged | clbLine_SelectedIndexChanged > RefreshOperation | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 1420 |
| event | this.rgrpDivisionType.SelectedIndexChanged | rgrpDivisionType_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | SCP0104_GET_SPREAD_TITLE | GET | 1601 |
| event | this.rgrpDivisionType.SelectedIndexChanged | rgrpDivisionType_SelectedIndexChanged > RefreshAll > RefreshOperation | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 1420 |
| button | FindButton | FindButton > FindData > FindDataMain > SetQueryInfoGet | SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY | GET | 3037 |
| button | SaveButton | SaveButton > SaveData > SaveDataMain > SetQueryInfoSaveLine | SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY | SAVE | 3277 |
| button | SaveButton | SaveButton > SaveData > SaveDataMain > SetQueryInfoGet | SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY | GET | 3037 |
| button | SaveButton | SaveButton > SaveData > SaveDataMain > SetQueryInfoSaveModel | SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY | SAVE | 3078 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | useCapaLossPlanCombos.ts:81 |
| hook | {?Exclude<SHEETS, SHEETS.SPREAD_TITLE>}  | SCP0106/{?Exclude<SHEETS, SHEETS.SPREAD_TITLE>}//call-proc | useCapaLossPlanQuery.ts:82 |
| hook | spreadTitle  | SCP0106/spreadTitle//call-proc | useCapaLossPlanQuery.ts:90 |
| http | {?Exclude<SHEETS, SHEETS.SPREAD_TITLE>} SAVE | /SCP0106/{?Exclude<SHEETS, SHEETS.SPREAD_TITLE>}/SAVE/call-proc | useCapaLossPlanSave.ts:128 |
| http |   | /admin/menu/SCP0106/search-conditions | useCapaLossPlanStore.ts:204 |
| http |   | /admin/menu/SCP0106/column | useCapaLossPlanStore.ts:376 |
| http |   | /admin/menu/SCP0106/measure | useCapaLossPlanStore.ts:403 |

- TO-BE SP: P_SCP0106_SAVE_CAPA_LOSS_PLAN_LINE(1ST_CUTOFF_LINE_ASSEMBLY:SAVE, 1ST_CUTOFF_LINE_ELTR:SAVE, 2ND_CUTOFF_LINE_ASSEMBLY:SAVE, 2ND_CUTOFF_LINE_ELTR:SAVE), P_SCP0106_GET_CAPA_LOSS_PLAN(1ST_CUTOFF_LINE_ASSEMBLY:SEARCH, 1ST_CUTOFF_LINE_ELTR:SEARCH, 2ND_CUTOFF_LINE_ASSEMBLY:SEARCH, 2ND_CUTOFF_LINE_ELTR:SEARCH, CURRENT_ASSEMBLY:SEARCH, CURRENT_ELTR:SEARCH, CUTOFF_MODEL_ASSEMBLY:SEARCH, CUTOFF_MODEL_ELTR:SEARCH), P_SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL(CURRENT_ASSEMBLY:SAVE, CURRENT_ELTR:SAVE, CUTOFF_MODEL_ASSEMBLY:SAVE, CUTOFF_MODEL_ELTR:SAVE), P_SCP0104_GET_SPREAD_TITLE(spreadTitle:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0104_GET_SPREAD_TITLE | GET | - | - |
| SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY | GET | - | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_OPERATION_SN, SCM_MST_SHEET_MEASURE, SCP_MST_CAPA_LINE, SCP_MST_CAPA_LOSS_PLAN_MDL_V |
| SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY | SAVE | SCP_MST_CAPA_LOSS_PLAN_MDL | - |
| SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY | SAVE | SCP_MST_CAPA_LOSS_PLAN_LN, SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF | - |

### SCP0108

- 이름: AS-IS CAPA_LOB_Report, TO-BE LOB Report(메뉴 SCP0108, 그룹 Capa Plan, 경로 supply/capa-lob-report, 사용 Y)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0104, SCP0107, SCP0123
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0105 16, SCP0104 5, SCP0106 4, SCP0025 2, SCP0100 1
- 쓰는 표 0, 읽는 표 10. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 5: SCP_MST_CAPA_LINE, SCP_MST_CAPA_LINE_ASSIGN, SCP_MST_CAPA_LINE_ASSIGN_CUTF, SCP_MST_CAPA_LOSS_PLAN_MDL, SCP_RPT_CAPA_LOB

```mermaid
flowchart LR
  SCR["SCP0108"]
  E0["event: this.btnColumn.Click"]
  SCR --> E0
  P0[("SCP0104_GET_SPREAD_TITLE<br/>W 0, R 0")]
  E0 --> P0
  E1["event: this.Load"]
  SCR --> E1
  E1 --> P0
  P1[("YESORNO")]
  E1 --> P1
  E2["event: this.cboDivision.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P0
  E3["event: this.cboVersion.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P0
  E4["event: this.cboVersionSeq.SelectedIndexChanged"]
  SCR --> E4
  E4 --> P0
  E5["event: this.rgrpDivisionType.SelectedIndexChang"]
  SCR --> E5
  E5 --> P0
  E6["button: FindButton"]
  SCR --> E6
  P2[("SCP0108_GET_CAPA_LOB_CURRENT<br/>W 0, R 8")]
  E6 --> P2
  P3[("SCP0108_GET_CAPA_LOB<br/>W 0, R 7")]
  E6 --> P3
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.btnColumn.Click | btnColumn_Click > BeforeFindData > RefreshSheetHeader > GetSpdTitle | SCP0104_GET_SPREAD_TITLE | GET | 1179 |
| event | this.Load | Form_Load > CreateSpread > RefreshSheetHeader > GetSpdTitle | SCP0104_GET_SPREAD_TITLE | GET | 1179 |
| event | this.Load | Form_Load > InitDatasAll > RefreshBottleneck | YESORNO | 기타 | 882 |
| event | this.cboDivision.SelectedIndexChanged | cboDivision_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | SCP0104_GET_SPREAD_TITLE | GET | 1179 |
| event | this.cboVersion.SelectedIndexChanged | cboVersion_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | SCP0104_GET_SPREAD_TITLE | GET | 1179 |
| event | this.cboVersionSeq.SelectedIndexChanged | cboVersionSeq_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | SCP0104_GET_SPREAD_TITLE | GET | 1179 |
| event | this.rgrpDivisionType.SelectedIndexChanged | rgrpDivisionType_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | SCP0104_GET_SPREAD_TITLE | GET | 1179 |
| button | FindButton | FindButton > FindData > FindDataMain > SetQueryInfoGet | SCP0108_GET_CAPA_LOB_CURRENT | GET | 1448 |
| button | FindButton | FindButton > FindData > FindDataMain > SetQueryInfoGet | SCP0108_GET_CAPA_LOB | GET | 1452 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook | CURRENT  | SCP0108/CURRENT//call-proc | CapaLobReport.tsx:87 |
| hook | CUTOFF  | SCP0108/CUTOFF//call-proc | CapaLobReport.tsx:94 |
| hook | spreadTitle  | SCP0108/spreadTitle//call-proc | CapaLobReport.tsx:105 |
| hook |   | (useTabComboQueryResults) | useCapaLobReportCombos.ts:93 |
| http |   | /admin/menu/SCP0108/search-conditions | useCapaLobReportStore.ts:297 |
| http |   | /admin/menu/SCP0108/column | useCapaLobReportStore.ts:432 |

- TO-BE SP: SCP0108_GET_CAPA_LOB_CURRENT(CURRENT, CUTOFF, spreadTitle), SCP0108_GET_CAPA_LOB(CURRENT, CUTOFF, spreadTitle), SCP0104_GET_SPREAD_TITLE(CURRENT, CUTOFF, spreadTitle), P_SNAKE(CURRENT, CUTOFF, spreadTitle), P_SCP0108_GET_CAPA_LOB_CURRENT(CURRENT:SEARCH), P_SCP0108_GET_CAPA_LOB(CUTOFF:SEARCH), P_SCP0108_GET_SPREAD_TITLE(spreadTitle:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0104_GET_SPREAD_TITLE | GET | - | - |
| SCP0108_GET_CAPA_LOB_CURRENT | GET | - | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_BUCKET, SCM_MST_DIVISION, SCM_MST_OPERATION_SN, SCP_MST_CAPA_LINE, SCP_MST_CAPA_LINE_ASSIGN, SCP_MST_CAPA_LOSS_PLAN_MDL |
| SCP0108_GET_CAPA_LOB | GET | - | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_OPERATION_SN, SCP_MST_CAPA_LINE, SCP_MST_CAPA_LINE_ASSIGN, SCP_MST_CAPA_LINE_ASSIGN_CUTF, SCP_RPT_CAPA_LOB |

### SCP0107

- 이름: AS-IS CAPA_TEEP_Report, TO-BE TEEP Report(메뉴 SCP0107, 그룹 Capa Plan, 경로 supply/capa-teep-report, 사용 Y)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0106
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0106 17, SCP0105 11, SCP0108 11, SCP0104 3, SCP0006 1, SCM0008 1, SCP0018 1
- 쓰는 표 1, 읽는 표 8. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 3: SCP_MST_CAPA_LINE, SCP_MST_CAPA_LOSS_PLAN_LN_CUTF, SCP_MST_CAPA_VERSION

```mermaid
flowchart LR
  SCR["SCP0107"]
  E0["button: FindButton"]
  SCR --> E0
  P0[("SCP0083_GET_DIO_REPORT_H<br/>W 0, R 1")]
  E0 --> P0
  P1[("SCP0107_GET_CAPA_TEEP_ASSEMBLY<br/>W 0, R 7")]
  E0 --> P1
  E1["ctor: .ctor"]
  SCR --> E1
  P2[("SCM0002_GET_TITLESET_POPUP<br/>W 1, R 2")]
  E1 --> P2
  E2["event: this.Load"]
  SCR --> E2
  P3[("SCP0104_GET_SPREAD_TITLE<br/>W 0, R 0")]
  E2 --> P3
  E3["event: this.clbDivision.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P3
  E4["event: this.cboVersion.SelectedIndexChanged"]
  SCR --> E4
  E4 --> P3
  E5["event: this.cboVersionSeq.SelectedIndexChanged"]
  SCR --> E5
  E5 --> P3
  E6["event: this.rgrpDivisionType.SelectedIndexChang"]
  SCR --> E6
  E6 --> P3
  E7["event: this.btnColumn.Click"]
  SCR --> E7
  E7 --> P3
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| button | FindButton | FindButton > FindData | SCP0083_GET_DIO_REPORT_H | GET | 445 |
| button | FindButton | FindButton > FindData > FindDataMain > SetQueryInfoGet | SCP0107_GET_CAPA_TEEP_ASSEMBLY | GET | 1598 |
| ctor | .ctor | .ctor > GetTitleSet | SCM0002_GET_TITLESET_POPUP | GET | 410 |
| event | this.Load | Form_Load > CreateSpread > RefreshSheetHeader > GetSpdTitle | SCP0104_GET_SPREAD_TITLE | GET | 1204 |
| event | this.clbDivision.SelectedIndexChanged | clbDivision_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | SCP0104_GET_SPREAD_TITLE | GET | 1204 |
| event | this.cboVersion.SelectedIndexChanged | cboVersion_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | SCP0104_GET_SPREAD_TITLE | GET | 1204 |
| event | this.cboVersionSeq.SelectedIndexChanged | cboVersionSeq_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | SCP0104_GET_SPREAD_TITLE | GET | 1204 |
| event | this.rgrpDivisionType.SelectedIndexChanged | rgrpDivisionType_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | SCP0104_GET_SPREAD_TITLE | GET | 1204 |
| event | this.btnColumn.Click | btnColumn_Click > BeforeFindData > RefreshSheetHeader > GetSpdTitle | SCP0104_GET_SPREAD_TITLE | GET | 1204 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook | ASSEMBLY  | SCP0107/ASSEMBLY//call-proc | CapaTeepReport.tsx:86 |
| hook | ELTR  | SCP0107/ELTR//call-proc | CapaTeepReport.tsx:93 |
| hook | spreadTitle  | SCP0107/spreadTitle//call-proc | CapaTeepReport.tsx:105 |
| hook |   | (useTabComboQueryResults) | useCapaTeepReportCombos.ts:87 |
| http |   | /admin/menu/SCP0107/search-conditions | useCapaTeepReportStore.ts:256 |
| http |   | /admin/menu/SCP0107/column | useCapaTeepReportStore.ts:368 |
| http |   | /admin/menu/SCP0107/measure | useCapaTeepReportStore.ts:408 |

- TO-BE SP: P_SCP0107_GET_CAPA_TEEP_ASSEMBLY(ASSEMBLY, ASSEMBLY:SEARCH, ELTR, spreadTitle), P_SCP0107_GET_CAPA_TEEP_ELTR(ASSEMBLY, ELTR, ELTR:SEARCH, spreadTitle), P_SCP0107_GET_SPREAD_TITLE(ASSEMBLY, ELTR, spreadTitle, spreadTitle:SEARCH), P_SNAKE(ASSEMBLY, ELTR, spreadTitle)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0107_GET_CAPA_TEEP_ASSEMBLY | GET | - | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_OPERATION_SN, SCM_MST_SHEET_MEASURE, SCP_MST_CAPA_LINE, SCP_MST_CAPA_LOSS_PLAN_LN_CUTF, SCP_MST_CAPA_VERSION |
| SCP0104_GET_SPREAD_TITLE | GET | - | - |
| SCM0002_GET_TITLESET_POPUP | GET | SCM_MST_TITLESET_USER | SCM_MST_SHEET_COLUMNS, SCM_MST_SHEET_MEASURE |
| SCP0083_GET_DIO_REPORT_H | GET | - | SCP_ANL_DIO_REPORT_H |

### SCP0016

- 이름: AS-IS WaterfallShipmentPlanFG, TO-BE Shipment Plan FG Waterfall(메뉴 SCP0016, 그룹 Waterfall, 경로 supply/waterfall-shipment-plan-fg, 사용 Y)
- 유형 Main, 팝업 SCM0002, SCM0002, SCM0002, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0017, SCP0018
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0017 13, SCP0018 12, SCP0025 2, SCP0013 2, SCP0100 1, COM0013 1, COM0008 1
- 쓰는 표 0, 읽는 표 11. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCP_ANL_SHIPMENT_PLAN_FG_C

```mermaid
flowchart LR
  SCR["SCP0016"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO<br/>W 0, R 1")]
  E0 --> P0
  P1[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P1
  P2[("COMMONDATALIST [CODE=LOOKUPCOMMON]")]
  E0 --> P2
  E0 --> P2
  E1["event: this.cboBucketType.SelectedIndexChanged"]
  SCR --> E1
  E1 --> P0
  E1 --> P1
  E2["event: this.dCalendar.ValueChanged"]
  SCR --> E2
  E2 --> P0
  E2 --> P1
  E3["event: this.btnMeasure.Click"]
  SCR --> E3
  E3 --> P0
  E3 --> P1
  E4["event: this.btnColumn.Click"]
  SCR --> E4
  E4 --> P0
  E4 --> P1
  E5["button: FindButton"]
  SCR --> E5
  P3[("SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL<br/>W 0, R 9")]
  E5 --> P3
  P4[("SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL<br/>W 0, R 9")]
  E5 --> P4
  E5 --> P0
  E5 --> P1
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | GET | 1123 |
| event | this.Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1123 |
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 207 |
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 210 |
| event | this.cboBucketType.SelectedIndexChanged | cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | GET | 1123 |
| event | this.cboBucketType.SelectedIndexChanged | cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1123 |
| event | this.dCalendar.ValueChanged | dCalendar_ValueChanged > cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | GET | 1123 |
| event | this.dCalendar.ValueChanged | dCalendar_ValueChanged > cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1123 |
| event | this.btnMeasure.Click | btnMeasure_Click > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | GET | 1123 |
| event | this.btnMeasure.Click | btnMeasure_Click > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1123 |
| event | this.btnColumn.Click | BtnColumn_Click > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | GET | 1123 |
| event | this.btnColumn.Click | BtnColumn_Click > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1123 |
| button | FindButton | FindButton > FindData_Main | SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL | GET | 739 |
| button | FindButton | FindButton > FindData_Main | SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL | GET | 782 |
| button | FindButton | FindButton > FindData_Main > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | GET | 1123 |
| button | FindButton | FindButton > FindData_Main > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1123 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | WaterfallShipmentPlanFgForm.tsx:62 |
| hook |   | (useTabLookupQueries) | WaterfallShipmentPlanFgForm.tsx:70 |
| hook | spreadTitle  | SCP0016/spreadTitle//call-proc | WaterfallShipmentPlanFgGrid.tsx:70 |
| hook | spreadTitleIso  | SCP0016/spreadTitleIso//call-proc | WaterfallShipmentPlanFgGrid.tsx:78 |
| http |   | /admin/menu/SCP0016/column | useWaterfallShipmentPlanFgStore.ts:259 |
| http |   | /admin/menu/SCP0016/measure | useWaterfallShipmentPlanFgStore.ts:286 |
| http |   | /admin/menu/SCP0016/search-conditions | useWaterfallShipmentPlanFgStore.ts:324 |
| hook | main  | SCP0016/main//call-proc | WaterfallShipmentPlanFg.tsx:105 |

- TO-BE SP: SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL(main, spreadTitle, spreadTitleIso), P_SCP0009_GET_SHEET_CALENDAR_3SPAN(main, spreadTitle, spreadTitle:SEARCH, spreadTitleIso), P_SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO(spreadTitleIso, spreadTitleIso:SEARCH), P_USER_ID(spreadTitleIso), P_SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL(main:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL | GET | - | SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCM_MST_SSO_DEPT_INFO, SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCP_ANL_SHIPMENT_PLAN_FG_C, SCP_MST_BOD_N_V |
| SCP0016_GET_SHIPMENT_PLAN_FG_WATERFALL_TITLE_PARAL | GET | - | SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCM_MST_SSO_DEPT_INFO, SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCP_ANL_SHIPMENT_PLAN_FG_C, SCP_MST_BOD_N_V |
| SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | GET | - | SCM_SYS_CALENDAR_M |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |

### SCP0017

- 이름: AS-IS WaterfallProductionPlan, TO-BE Production Plan Waterfall(메뉴 SCP0017, 그룹 Waterfall, 경로 supply/production-plan-waterfall, 사용 Y)
- 유형 Main, 팝업 SCM0002, SCM0002, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0016, SCP0018
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0025 6, SCP0013 3, SCP0018 3, SCP0101 2, SCP0016 1, SCP0100 1, DMF0035 1, COM0013 1
- 쓰는 표 0, 읽는 표 14. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 3: SCP_ANL_PRODUCTION_PLAN_C, SCP_MST_FINAL_ITEM, SCP_MST_ITEM_CELL_CF

```mermaid
flowchart LR
  SCR["SCP0017"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO<br/>W 0, R 1")]
  E0 --> P0
  P1[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P1
  E1["event: this.btnMeasure.Click"]
  SCR --> E1
  E1 --> P0
  E1 --> P1
  E2["event: this.btnColumn.Click"]
  SCR --> E2
  E2 --> P0
  E2 --> P1
  E3["event: this.cboDivision.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P0
  E3 --> P1
  E4["event: this.cboOperationGroup.SelectedIndexChan"]
  SCR --> E4
  E4 --> P0
  E4 --> P1
  E5["event: this.cboBucketType.SelectedIndexChanged"]
  SCR --> E5
  E5 --> P0
  E5 --> P1
  E6["event: this.chkALL.CheckedChanged"]
  SCR --> E6
  E6 --> P0
  E6 --> P1
  E7["button: FindButton"]
  SCR --> E7
  P2[("SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL<br/>W 0, R 14")]
  E7 --> P2
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | GET | 2518 |
| event | this.Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 2518 |
| event | this.btnMeasure.Click | btnMeasure_Click > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | GET | 2518 |
| event | this.btnMeasure.Click | btnMeasure_Click > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 2518 |
| event | this.btnColumn.Click | btnColumn_Click > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | GET | 2518 |
| event | this.btnColumn.Click | btnColumn_Click > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 2518 |
| event | this.cboDivision.SelectedIndexChanged | cboDivision_SelectedIndexChanged > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | GET | 2518 |
| event | this.cboDivision.SelectedIndexChanged | cboDivision_SelectedIndexChanged > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 2518 |
| event | this.cboOperationGroup.SelectedIndexChanged | cboOperationGroup_SelectedIndexChanged > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | GET | 2518 |
| event | this.cboOperationGroup.SelectedIndexChanged | cboOperationGroup_SelectedIndexChanged > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 2518 |
| event | this.cboBucketType.SelectedIndexChanged | cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | GET | 2518 |
| event | this.cboBucketType.SelectedIndexChanged | cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 2518 |
| event | this.chkALL.CheckedChanged | chkAll_CheckedChanged > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | GET | 2518 |
| event | this.chkALL.CheckedChanged | chkAll_CheckedChanged > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 2518 |
| button | FindButton | FindButton > FindData_Model > SetQueryInfoGetModel | SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL | GET | 1381 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | ProductionPlanWaterfallForm.tsx:72 |
| hook |   | (useTabLookupQueries) | ProductionPlanWaterfallForm.tsx:91 |
| hook | title  | SCP0017/title//call-proc | ProductionPlanWaterfallGrid.tsx:75 |
| hook | main  | SCP0017/main//call-proc | ProductionPlanWaterfall.tsx:110 |
| http |   | /admin/menu/SCP0017/column | useProductionPlanWaterfallStore.ts:301 |
| http |   | /admin/menu/SCP0017/measure | useProductionPlanWaterfallStore.ts:327 |
| http |   | /admin/menu/SCP0017/search-conditions | useProductionPlanWaterfallStore.ts:364 |

- TO-BE SP: SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL(main, title), SCP0009_GET_SHEET_CALENDAR_3SPAN(main, title), P_SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL(main:SEARCH), P_SCP0017_GET_SHEET_CALENDAR_3SPAN(title:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL | GET | - | SCM_MST_SHEET_MEASURE, SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCP_ANL_PRODUCTION_PLAN_C |
| SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | GET | - | SCM_SYS_CALENDAR_M |
| SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL | GET | - | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_PRODUCT_RESULT_V, SCM_MST_DIVISION, SCM_MST_ITEM_CONV_CALC_SN, SCM_MST_ITEM_SN, SCM_MST_SHEET_COLUMNS, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCP_ANL_PRODUCTION_PLAN_C, SCP_MST_FINAL_ITEM, SCP_MST_ITEM_CELL_CF |

### SCP0018

- 이름: AS-IS WaterfallShipmentPlanSemi, TO-BE Shipment Plan Semi Waterfall(메뉴 SCP0018, 그룹 Waterfall, 경로 supply/waterfall-shipment-plan-semi, 사용 Y)
- 유형 Main, 팝업 SCM0002, SCM0002, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0016, SCP0017, SCP0055, SCP0107, SCP0131
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0016 8, COM0013 4, SCP0013 2, SCP0025 2, SCP0017 1, COM0008 1, DMF0053 1, SCP0100 1
- 쓰는 표 0, 읽는 표 10. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCP_ANL_SHIPMENT_PLAN_SEMI_C

```mermaid
flowchart LR
  SCR["SCP0018"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO<br/>W 0, R 1")]
  E0 --> P0
  P1[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P1
  P2[("COMMONDATALIST [CODE=LOOKUPCOMMON]")]
  E0 --> P2
  E0 --> P2
  E0 --> P2
  E1["event: this.cboBucketType.SelectedIndexChanged"]
  SCR --> E1
  E1 --> P0
  E1 --> P1
  E2["event: this.btnMeasure.Click"]
  SCR --> E2
  E2 --> P0
  E2 --> P1
  E3["button: FindButton"]
  SCR --> E3
  P3[("SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL<br/>W 0, R 5")]
  E3 --> P3
  E3 --> P0
  E3 --> P1
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | GET | 999 |
| event | this.Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 999 |
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 199 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 585 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 590 |
| event | this.cboBucketType.SelectedIndexChanged | CboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | GET | 999 |
| event | this.cboBucketType.SelectedIndexChanged | CboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 999 |
| event | this.btnMeasure.Click | btnMeasure_Click > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | GET | 999 |
| event | this.btnMeasure.Click | btnMeasure_Click > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 999 |
| button | FindButton | FindButton > FindData_Main | SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL | GET | 680 |
| button | FindButton | FindButton > FindData_Main > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | GET | 999 |
| button | FindButton | FindButton > FindData_Main > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 999 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | WaterfallShipmentPlanSemiForm.tsx:50 |
| hook |   | (useTabComboQueries) | WaterfallShipmentPlanSemiForm.tsx:62 |
| http |   | /admin/menu/SCP0018/column | useWaterfallShipmentPlanSemiStore.ts:180 |
| http |   | /admin/menu/SCP0018/measure | useWaterfallShipmentPlanSemiStore.ts:194 |
| http |   | /admin/menu/SCP0018/search-conditions | useWaterfallShipmentPlanSemiStore.ts:235 |
| hook | main  | SCP0018/main//call-proc | WaterfallShipmentPlanSemi.tsx:74 |
| hook | spreadTitle  | SCP0018/spreadTitle//call-proc | WaterfallShipmentPlanSemi.tsx:81 |
| hook | spreadTitleIso  | SCP0018/spreadTitleIso//call-proc | WaterfallShipmentPlanSemi.tsx:88 |

- TO-BE SP: P_SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL(main, main:SEARCH, spreadTitle, spreadTitleIso), P_SCP0009_GET_SHEET_CALENDAR_3SPAN(main, spreadTitle, spreadTitle:SEARCH, spreadTitleIso), P_SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO(spreadTitleIso, spreadTitleIso:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL | GET | - | SCM_MST_SHEET_MEASURE, SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCP_ANL_SHIPMENT_PLAN_SEMI_C, SCP_MST_BOD_N_V |
| SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | GET | - | SCM_SYS_CALENDAR_M |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |

### SCP0055

- 이름: AS-IS Shipment_Allo_Report, TO-BE Shipment(Allo) Report(메뉴 SCP0055, 그룹 SCM Supply, 경로 supply/shipment-allo-report, 사용 Y)
- 유형 Main, 팝업 SCM0002, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0104
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0111 2, SCP0009 1, COM0013 1, SCM0002 1, SCP0018 1, SCP0131 1
- 쓰는 표 1, 읽는 표 16. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 4: SCM_DNM_EXFACTORY_RESULT, SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_MST_FINAL_ITEM

```mermaid
flowchart LR
  SCR["SCP0055"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("COMMONDATALIST [CODE=LOOKUPCOMMON]")]
  E0 --> P0
  P1[("DM0003_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E0 --> P1
  E1["button: FindButton"]
  SCR --> E1
  P2[("SCP0055_GET_SHIPMENT_ALLO_NOTE<br/>W 0, R 1")]
  E1 --> P2
  P3[("SCP0055_GET_SHIPMENT_ALLO_PLAN<br/>W 0, R 13")]
  E1 --> P3
  E2["button: SaveButton"]
  SCR --> E2
  P4[("SCP0055_SAVE_SHIPMENT_ALLO_PLAN<br/>W 1, R 0")]
  E2 --> P4
  E2 --> P2
  E2 --> P3
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 154 |
| event | this.Load | Form_Load > InitControls > GetBucketType | DM0003_GET_BUCKET_TYPE_CODE | GET | 271 |
| button | FindButton | FindButton > FindData_Main > RefreshNote | SCP0055_GET_SHIPMENT_ALLO_NOTE | GET | 1049 |
| button | FindButton | FindButton > FindData_Main > RefreshGrid | SCP0055_GET_SHIPMENT_ALLO_PLAN | GET | 779 |
| button | SaveButton | SaveButton > SaveData_Main | SCP0055_SAVE_SHIPMENT_ALLO_PLAN | SAVE | 1274 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main > RefreshNote | SCP0055_GET_SHIPMENT_ALLO_NOTE | GET | 1049 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main > RefreshGrid | SCP0055_GET_SHIPMENT_ALLO_PLAN | GET | 779 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | ShipmentAlloReportForm.tsx:67 |
| hook | main  | SCP0055/main//call-proc | ShipmentAlloReport.tsx:107 |
| hook | main  | SCP0055/main//call-proc | ShipmentAlloReport.tsx:114 |
| hook | main  | SCP0055/main//call-proc | ShipmentAlloReport.tsx:122 |
| callProc | note SEARCH | SCP0055/note/SEARCH/call-proc | ShipmentAlloReport.tsx:198 |
| http |   | /admin/menu/SCP0055/search-conditions | useShipmentAlloReportStore.ts:148 |
| http |   | /admin/menu/SCP0055/column | useShipmentAlloReportStore.ts:164 |

- TO-BE SP: P_SCP0055_SAVE_SHIPMENT_ALLO_PLAN(main:SAVE), P_SCP0055_GET_SHIPMENT_ALLO_PLAN(main:SEARCH), P_SCP0055_GET_SHIPMENT_ALLO_NOTE(note:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| PR_SCM_SYS_LOG_BATCH | 기타 | - | SCM_SYS_LOG_BATCH |
| SCP0055_GET_SHIPMENT_ALLO_NOTE | GET | - | SCM_SHIP_ALLO_REPORT |
| SCP0055_GET_SHIPMENT_ALLO_PLAN | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_EXFACTORY_RESULT, SCM_MST_ITEM_SN, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_MST_SSO_DEPT_INFO, SCM_MST_SSO_USER_INFO, SCM_SYS_CALENDAR_M, SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_MST_FINAL_ITEM, SCP_PLAN_VERSION_V, SSP_ANL_SHIP_CONFIRM |
| SCP0055_SAVE_SHIPMENT_ALLO_PLAN | SAVE | SCM_SHIP_ALLO_REPORT | - |

### SCP0084

- 이름: AS-IS LongTermStock, TO-BE Long-term stock(메뉴 SCP0084, 그룹 SCM Supply, 경로 supply/long-term-stock, 사용 Y)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0085, SCP0101
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0006 1, SCP0001 1, SSP0005 1
- 쓰는 표 1, 읽는 표 11. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 4: SCP_ANL_LONG_TERM_STOCK, SCP_MST_ITEM_CELL_CF, SCP_MST_NO_USE_3M, SCP_MST_PIC_INFO. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0085, SCP0093, SCP0101, SCP0113

```mermaid
flowchart LR
  SCR["SCP0084"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0084_GET_MONTH_RANGE<br/>W 0, R 1")]
  E0 --> P0
  E1["button: FindButton"]
  SCR --> E1
  P1[("SCP0084_GET_LONG_TERM_STOCK<br/>W 0, R 11")]
  E1 --> P1
  E2["button: SaveButton"]
  SCR --> E2
  P2[("GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVELONGTERMSTOCKMEMO]")]
  E2 --> P2
  P3[("SCP0084_SAVE_LONG_TERM_STOCK_MEMO_ROW_DATASET<br/>W 1, R 0")]
  E2 --> P3
  E2 --> P1
  P4[("PR_SCM_SYS_LOG_BATCH<br/>W 0, R 0")]
  E2 --> P4
  E3["button: ExcelButton"]
  SCR --> E3
  E3 --> P4
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > InitControls > GetMonthRange | SCP0084_GET_MONTH_RANGE | GET | 354 |
| button | FindButton | FindButton > Find_Data | SCP0084_GET_LONG_TERM_STOCK | GET | 308 |
| button | SaveButton | SaveButton > SaveData_Memo | GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVELONGTERMSTOCKMEMO] | 기타 | 450 |
| button | SaveButton | SaveButton > SaveData_Memo | SCP0084_SAVE_LONG_TERM_STOCK_MEMO_ROW_DATASET | SAVE | 450 |
| button | SaveButton | SaveButton > SaveData_Memo > Find_Data | SCP0084_GET_LONG_TERM_STOCK | GET | 308 |
| button | SaveButton | SaveButton > SaveData_Memo > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 514 |
| button | ExcelButton | ExcelButton > ExportExcelData > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 514 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | LongTermStockForm.tsx:59 |
| hook | main  | SCP0084/main//call-proc | LongTermStock.tsx:46 |
| http | main SAVE | /SCP0084/main/SAVE/call-proc | LongTermStock.tsx:97 |
| http |   | /admin/menu/SCP0084/column | useLongTermStockStore.ts:118 |
| http |   | /admin/menu/SCP0084/search-conditions | useLongTermStockStore.ts:135 |

- TO-BE SP: SCP0084_GET_LONG_TERM_STOCK(main), SCP0084_SAVE_LONG_TERM_STOCK_MEMO_ROW_DATASET(main), P_SCP0084_SAVE_LONG_TERM_STOCK_MEMO_ROW_DATASET(main:SAVE), P_SCP0084_GET_LONG_TERM_STOCK(main:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0084_SAVE_LONG_TERM_STOCK_MEMO_ROW_DATASET | SAVE | SCP_ANL_LONG_TERM_STOCK | - |
| SCP0084_GET_MONTH_RANGE | GET | - | SCP_ANL_LONG_TERM_STOCK |
| SCP0084_GET_LONG_TERM_STOCK | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MODEL_COMP_TEMP_SN, SCM_MST_ITEM_CLASS_M, SCM_MST_ITEM_SN, SCM_PLANT_M_SN, SCP_ANL_LONG_TERM_STOCK, SCP_MST_ITEM_CELL_CF, SCP_MST_NO_USE_3M, SCP_MST_PIC_INFO, W_CELL_CF, W_CELL_CF_BOM |
| PR_SCM_SYS_LOG_BATCH | 기타 | - | - |

### SCP0085

- 이름: AS-IS EndingInventory, TO-BE Ending Inventory(메뉴 SCP0085, 그룹 SCM Supply, 경로 supply/ending-inventory, 사용 Y)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCM0014, SCP0101
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0084 2, SCP0013 1, SCM0002 1
- 쓰는 표 0, 읽는 표 13. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 4: SCP_ANL_LONG_TERM_STOCK, SCP_MST_CELL_PROD_ASSY_MAP, SCP_MST_FINAL_ITEM, SCP_MST_ITEM_CELL_CF

```mermaid
flowchart LR
  SCR["SCP0085"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0085_GET_SEARCH_INFO")]
  E0 --> P0
  P1[("SCP0084_GET_MONTH_RANGE<br/>W 0, R 1")]
  E0 --> P1
  E1["event: RdoMonth.CheckedChanged"]
  SCR --> E1
  E1 --> P0
  E2["event: RdoDate.CheckedChanged"]
  SCR --> E2
  E2 --> P0
  E3["event: datePicker.ValueChanged"]
  SCR --> E3
  E3 --> P0
  E4["event: monthPicker.ValueChanged"]
  SCR --> E4
  E4 --> P0
  E5["button: FindButton"]
  SCR --> E5
  P2[("SCP0085_GET_ENDING_INVENTORY<br/>W 0, R 11")]
  E5 --> P2
  P3[("SCP0085_GET_ENDING_INVENTORY_DAILY<br/>W 0, R 11")]
  E5 --> P3
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > SetRadioControl > GetSearchInfo | SCP0085_GET_SEARCH_INFO | GET | 238 |
| event | this.Load | Form_Load > InitControls > GetMonthRange | SCP0084_GET_MONTH_RANGE | GET | 498 |
| event | RdoMonth.CheckedChanged | rdButton_Changed > SetRadioControl > GetSearchInfo | SCP0085_GET_SEARCH_INFO | GET | 238 |
| event | RdoDate.CheckedChanged | rdButton_Changed > SetRadioControl > GetSearchInfo | SCP0085_GET_SEARCH_INFO | GET | 238 |
| event | datePicker.ValueChanged | DatePicker_ValueChanged > GetSearchInfo | SCP0085_GET_SEARCH_INFO | GET | 238 |
| event | monthPicker.ValueChanged | MonthPicker_ValueChanged > GetSearchInfo | SCP0085_GET_SEARCH_INFO | GET | 238 |
| button | FindButton | FindButton > Find_Data | SCP0085_GET_ENDING_INVENTORY | GET | 441 |
| button | FindButton | FindButton > Find_Data | SCP0085_GET_ENDING_INVENTORY_DAILY | GET | 441 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | EndingInventoryForm.tsx:67 |
| hook |   | (useTabComboQueries) | EndingInventoryForm.tsx:83 |
| hook |   | (useTabLookupQueries) | EndingInventoryForm.tsx:134 |
| hook | main  | SCP0085/main//call-proc | EndingInventory.tsx:60 |
| hook | daily  | SCP0085/daily//call-proc | EndingInventory.tsx:67 |
| http |   | /admin/menu/SCP0085/search-conditions | useEndingInventoryStore.ts:106 |
| http |   | /admin/menu/SCP0085/column | useEndingInventoryStore.ts:173 |

- TO-BE SP: SCP0085_GET_ENDING_INVENTORY(daily, main), SCP0085_GET_ENDING_INVENTORY_DAILY(daily, main), P_SCP0085_GET_ENDING_INVENTORY_DAILY(daily:SEARCH), P_SCP0085_GET_ENDING_INVENTORY(main:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0084_GET_MONTH_RANGE | GET | - | SCP_ANL_LONG_TERM_STOCK |
| SCP0085_GET_ENDING_INVENTORY_DAILY | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MODEL_COMP_TEMP_SN, SCM_MST_ITEM_SN, SCM_PLANT_M_SN, SCP_ANL_MONTH_END_STOCK_R_D, SCP_MST_CELL_PROD_ASSY_MAP, SCP_MST_FINAL_ITEM, SCP_MST_ITEM_CELL_CF, W_CELL_ASSY_SI, W_ITEM_EE, W_SITE_LIST |
| SCP0085_GET_ENDING_INVENTORY | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MODEL_COMP_TEMP_SN, SCM_MST_ITEM_SN, SCM_PLANT_M_SN, SCP_ANL_MONTH_END_STOCK_R, SCP_MST_CELL_PROD_ASSY_MAP, SCP_MST_FINAL_ITEM, SCP_MST_ITEM_CELL_CF, W_CELL_ASSY_SI, W_ITEM_EE, W_SITE_LIST |

### SCP0101

- 이름: AS-IS InventoryTrend, TO-BE Inventory Trend(메뉴 SCP0101, 그룹 SCM Supply, 경로 supply/inventory-trend, 사용 Y)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0017, SCP0048
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0100 5, COM0013 3, SCP0084 3, SCP0006 2, DMF0040 1, SCP0085 1, SCP0053 1
- 쓰는 표 0, 읽는 표 9. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 3: SCP_ANL_LONG_TERM_STOCK, SCP_MST_FINAL_ITEM, SCP_MST_ITEM_CELL_CF

```mermaid
flowchart LR
  SCR["SCP0101"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0084_GET_MONTH_RANGE<br/>W 0, R 1")]
  E0 --> P0
  E1["button: FindButton"]
  SCR --> E1
  P1[("SCP0101_GET_INVENTORY_TREND<br/>W 0, R 9")]
  E1 --> P1
  E2["button: ExcelButton"]
  SCR --> E2
  P2[("PR_SCM_SYS_LOG_BATCH<br/>W 0, R 0")]
  E2 --> P2
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > InitControls > GetMonthRange | SCP0084_GET_MONTH_RANGE | GET | 634 |
| button | FindButton | FindButton > Find_Data | SCP0101_GET_INVENTORY_TREND | GET | 301 |
| button | ExcelButton | ExcelButton > ExportExcelData > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 659 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | InventoryTrendForm.tsx:55 |
| hook | main  | SCP0101/main//call-proc | InventoryTrend.tsx:58 |
| http |   | /admin/menu/SCP0101/column | useInventoryTrendStore.ts:123 |
| http |   | /admin/menu/SCP0101/search-conditions | useInventoryTrendStore.ts:147 |

- TO-BE SP: SCP0101_GET_INVENTORY_TREND(main), P_SCP0101_GET_INVENTORY_TREND(main:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0084_GET_MONTH_RANGE | GET | - | SCP_ANL_LONG_TERM_STOCK |
| SCP0101_GET_INVENTORY_TREND | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MODEL_COMP_TEMP_SN, SCM_MST_ITEM_CLASS_M, SCM_MST_ITEM_SN, SCM_PLANT_M_SN, SCP_ANL_LONG_TERM_STOCK, SCP_ANL_MONTH_END_STOCK_R, SCP_MST_FINAL_ITEM, SCP_MST_ITEM_CELL_CF |
| PR_SCM_SYS_LOG_BATCH | 기타 | - | - |

### SCP0005

- 이름: AS-IS DistributionRoute, TO-BE Distribution Route(메뉴 SCP0005, 그룹 Shipping Master, 경로 shipping/shipping-master/distribution-route, 사용 Y)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0001, SCP0007, SCP0013, SCP0028, SCP0041, SCP0114, SCP0122, SCP0126
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): DMF0004 3, SCM0002 2, SCP0006 2, SCP0020 2, DMF0014 2, DMF0074 1, SCM0008 1, DMF0082 1, SSP0014 1
- 쓰는 표 1, 읽는 표 2. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 0. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0007, SCP0015, SCP0030, SCP0083, SCP0102, SCP0123

```mermaid
flowchart LR
  SCR["SCP0005"]
  E0["event: this.btnEaxel_Upload.Click"]
  SCR --> E0
  P0[("SCP0005_GET_DISTRIBUTION_ROUTE<br/>W 0, R 2")]
  E0 --> P0
  E1["button: FindButton"]
  SCR --> E1
  P1[("SCP0005_GET_COUNTRY_CITY<br/>W 0, R 1")]
  E1 --> P1
  E1 --> P0
  P2[("SCP0005_GET_DISTRIBUTION_ROUTEID<br/>W 0, R 2")]
  E1 --> P2
  E2["button: SaveButton"]
  SCR --> E2
  P3[("SCP0005_SAVE_DISTRIBUTION_ROUTE<br/>W 2, R 0")]
  E2 --> P3
  E2 --> P0
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.btnEaxel_Upload.Click | btnEaxel_Upload_Click > FindDataMain | SCP0005_GET_DISTRIBUTION_ROUTE | GET | 424 |
| button | FindButton | FindButton > GetData_Country | SCP0005_GET_COUNTRY_CITY | GET | 916 |
| button | FindButton | FindButton > FindDataMain | SCP0005_GET_DISTRIBUTION_ROUTE | GET | 424 |
| button | FindButton | FindButton > FindDataReceive | SCP0005_GET_DISTRIBUTION_ROUTEID | GET | 499 |
| button | SaveButton | SaveButton > SaveData | SCP0005_SAVE_DISTRIBUTION_ROUTE | SAVE | 752 |
| button | SaveButton | SaveButton > SaveData > FindDataMain | SCP0005_GET_DISTRIBUTION_ROUTE | GET | 424 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | DistributionRouteForm.tsx:44 |
| http |   | /SCP0005/{ADMIN_SHEET_NAME[SHEETS.ROUTE]}/UPLOAD/excel-upload | ExcelUploadModal.tsx:133 |
| hook | route  | SCP0005/route//call-proc | DistributionRoute.tsx:74 |
| http | {ADMIN_SHEET_NAME[SHEETS.ROUTE]} UPLOAD_SAVE | /SCP0005/{ADMIN_SHEET_NAME[SHEETS.ROUTE]}/UPLOAD_SAVE/call-proc | DistributionRoute.tsx:344 |
| http |   | /admin/menu/SCP0005/column | useDistributionRouteStore.ts:115 |
| http |   | /admin/menu/SCP0005/search-conditions | useDistributionRouteStore.ts:136 |
| http | route SEARCH_CITY | /SCP0005/route/SEARCH_CITY/call-proc | distributionRoute.cityLookup.ts:37 |
| http | route SAVE | /SCP0005/route/SAVE/call-proc | distributionRoute.saveRequest.ts:90 |

- TO-BE SP: P_SCP0005_GET_DISTRIBUTION_ROUTE(route, route:SEARCH), P_SCP0005_EXCEL_UPLOAD(Distribution Route:UPLOAD, Distribution Route:UPLOAD_SAVE), P_SCP0005_GET_ROUTE_HIST(history:SEARCH), P_SCP0005_SAVE_ROUTE(route:SAVE), P_SCP0005_GET_COUNTRY_CITY(route:SEARCH_CITY), P_SCP0005_GET_ROUTEID(route:SEARCH_ROUTEID)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0005_GET_COUNTRY_CITY | GET | - | SCM_MST_CITY |
| SCP0005_GET_DISTRIBUTION_ROUTE | GET | - | SCM_MST_CITY, SCP_MST_DISTRIBUTION_ROUTE |
| SCP0005_GET_DISTRIBUTION_ROUTEID | GET | - | SCM_MST_CITY, SCP_MST_DISTRIBUTION_ROUTE |
| SCP0005_SAVE_DISTRIBUTION_ROUTE | SAVE | SCP_MST_DISTRIBUTION_ROUTE, SCP_MST_DISTRIBUTION_ROUTE_H | SCM_SYS_LOG_BATCH |

### SCP0028

- 이름: AS-IS Shipment_Lot_Size, TO-BE Shipment Lot Size(메뉴 SCP0028, 그룹 Shipping Master, 경로 shipping/shipping-master/shipment-lot-size, 사용 Y)
- 유형 Main, 팝업 SCM0002, SCM0002, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0131
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0005 4, SCM0002 3, SCP0006 2, SCP0025 2, SSP0025 2, COM0013 2, SCM0008 1, SSP0003 1, COM0008 1, SCP0001 1
- 쓰는 표 1, 읽는 표 9. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 0. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0009, SCP0010, SCP0015

```mermaid
flowchart LR
  SCR["SCP0028"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("COMMONDATALIST [CODE=LOOKUPCOMMON]")]
  E0 --> P0
  P1[("YESORNO")]
  E0 --> P1
  P2[("COMMONDATALIST [CODE=FROMSITEBYDIVISION]")]
  E0 --> P2
  P3[("COMMONDATALIST [CODE=TOSITEBYDIVISION]")]
  E0 --> P3
  E1["event: this.btnInput.Click"]
  SCR --> E1
  P4[("SCP0028_GET_SHIPMENT_LOT_SIZE_INPUT<br/>W 0, R 3")]
  E1 --> P4
  E2["event: this.btnDelete.Click"]
  SCR --> E2
  P5[("SCP0028_SAVE_SHIPMENT_LOT_SIZE<br/>W 2, R 0")]
  E2 --> P5
  P6[("SCP0028_GET_SHIPMENT_LOT_SIZE<br/>W 0, R 3")]
  E2 --> P6
  E3["event: cboDivision.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P2
  E3 --> P3
  E4["button: FindButton"]
  SCR --> E4
  E4 --> P6
  E5["button: SaveButton"]
  SCR --> E5
  E5 --> P5
  E5 --> P6
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 137 |
| event | this.Load | Form_Load > InitControls | YESORNO | 기타 | 135 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=FROMSITEBYDIVISION] | 기타 | 166 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=TOSITEBYDIVISION] | 기타 | 169 |
| event | this.btnInput.Click | btnInput_Click > FindInput | SCP0028_GET_SHIPMENT_LOT_SIZE_INPUT | GET | 417 |
| event | this.btnDelete.Click | btnDelete_Click > FindDelete | SCP0028_SAVE_SHIPMENT_LOT_SIZE | SAVE | 511 |
| event | this.btnDelete.Click | btnDelete_Click > FindDelete > FindData | SCP0028_GET_SHIPMENT_LOT_SIZE | GET | 349 |
| event | cboDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=FROMSITEBYDIVISION] | 기타 | 166 |
| event | cboDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=TOSITEBYDIVISION] | 기타 | 169 |
| button | FindButton | FindButton > FindData | SCP0028_GET_SHIPMENT_LOT_SIZE | GET | 349 |
| button | SaveButton | SaveButton > SaveData | SCP0028_SAVE_SHIPMENT_LOT_SIZE | SAVE | 659 |
| button | SaveButton | SaveButton > SaveData > FindData | SCP0028_GET_SHIPMENT_LOT_SIZE | GET | 349 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | ShipmentLotSizeBatchModal.tsx:79 |
| hook | popup  | SCP0028/popup//call-proc | ShipmentLotSizeBatchModal.tsx:96 |
| hook |   | (useTabComboQueries) | ShipmentLotSizeForm.tsx:54 |
| hook | main  | SCP0028/main//call-proc | ShipmentLotSize.tsx:85 |
| http | main INSERT | /SCP0028/main/INSERT/call-proc | ShipmentLotSize.tsx:230 |
| http |   | /admin/menu/SCP0028/column | useShipmentLotSizeStore.ts:130 |
| http |   | /admin/menu/SCP0028/search-conditions | useShipmentLotSizeStore.ts:151 |
| http | main SAVE | /SCP0028/main/SAVE/call-proc | shipmentLotSize.saveRequest.ts:78 |

- TO-BE SP: P_SCP0028_GET_SHIPMENT_LOT_SIZE(input, main, main:SEARCH, popup), P_SCP0028_GET_SHIPMENT_LOT_SIZE_INPUT(input, main, main:INSERT, popup), P_SCM0002_GET_SHIPMENT_LOT_SIZE_POPUP(input, main, popup, popup:SEARCH), P_SCP0028_SAVE_SHIPMENT_LOT_SIZE(main:DELETE, main:SAVE)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| SCP0028_GET_SHIPMENT_LOT_SIZE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_FINAL_ITEM_V, SCP_MST_SHIPMENT_LOT_SIZE |
| SCP0028_GET_SHIPMENT_LOT_SIZE_INPUT | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_FINAL_ITEM_V, SCM_SYS_LOG_BATCH, SCP_MST_BOD |
| SCP0028_SAVE_SHIPMENT_LOT_SIZE | SAVE | SCP_MST_SHIPMENT_LOT_SIZE, SCP_MST_SHIPMENT_LOT_SIZE_H | SCM_SYS_LOG_BATCH |

### SCP0033

- 이름: AS-IS Shipment_semi_dept_day, TO-BE Shipment Semi Dept Day(메뉴 SCP0033, 그룹 Shipping Master, 경로 shipping/shipment-semi-dept-day, 사용 Y)
- 유형 Main, 팝업 SCM0002, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0039, SCP0114
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCM0002 10, SSP0025 5, SSP0024 4, COM0013 2, SCP0013 2, SCP0020 2, DMF0003 1, DMF0020 1, SSP0003 1
- 쓰는 표 1, 읽는 표 6. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 0. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0010, SCP0059

```mermaid
flowchart LR
  SCR["SCP0033"]
  E0["button: FindButton"]
  SCR --> E0
  P0[("SCP0033_GET_SHIPMENT_SEMI_DEPT_DAY<br/>W 0, R 2")]
  E0 --> P0
  E1["button: SaveButton"]
  SCR --> E1
  P1[("SCP0033_SAVE_SHIPMENT_SEMI_DEPT_DAY<br/>W 2, R 0")]
  E1 --> P1
  E1 --> P0
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| button | FindButton | FindButton > FindData_Main | SCP0033_GET_SHIPMENT_SEMI_DEPT_DAY | GET | 258 |
| button | SaveButton | SaveButton > SaveData_Main | SCP0033_SAVE_SHIPMENT_SEMI_DEPT_DAY | SAVE | 380 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main | SCP0033_GET_SHIPMENT_SEMI_DEPT_DAY | GET | 258 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| hook |   | (useTabComboQueries) | ShipmentSemiDeptDayForm.tsx:48 |
| hook | main  | SCP0033/main//call-proc | ShipmentSemiDeptDay.tsx:84 |
| http | main SAVE | /SCP0033/main/SAVE/call-proc | ShipmentSemiDeptDay.tsx:249 |
| http |   | /admin/menu/SCP0033/column | useShipmentSemiDeptDayStore.ts:125 |
| http |   | /admin/menu/SCP0033/search-conditions | useShipmentSemiDeptDayStore.ts:146 |

- TO-BE SP: P_SCP0033_SAVE_SHIPMENT_SEMI_DEPT_DAY(main:SAVE), P_SCP0033_GET_SHIPMENT_SEMI_DEPT_DAY(main:SEARCH), P_SCM0002_GET_ITEM_BY_DIVISION_POPUP(popup:SEARCH)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| SCP0033_GET_SHIPMENT_SEMI_DEPT_DAY | GET | - | SCM_MST_ITEM_SN, SCP_MST_SHIPMENT_SEMI_DEPT_DAY |
| SCP0033_SAVE_SHIPMENT_SEMI_DEPT_DAY | SAVE | SCP_MST_SHIPMENT_SEMI_DEPT_DAY, SCP_MST_SHIPMENT_SEMI_DEPT_DAY_H | SCM_SYS_LOG_BATCH |

### SCP0123

- 이름: AS-IS PlanControl, TO-BE Plan ID Create Popup (SCP0123)(메뉴 SCP0123_PLAN_ID, 그룹 SupplyPopup, 경로 -/-/-, 사용 Y)
- 유형 Popup, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 Y
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0122, SCP0124, SCP0125, SCP0127
- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): SCP0039 5, SCP0122 2, SCP0025 1, SCP0108 1, SCP0020 1, SCM0005 1, SYS0013 1, SCP0100 1
- 쓰는 표 24, 읽는 표 55. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 19: SCM_DNM_FP_RELEASE_PROD_PLAN_C, SCP_ANL_TACT_TIME, SCP_MST_BOD_ITEM, SCP_MST_BOM_ELEC, SCP_MST_CAPA_LINE, SCP_MST_CELL_PROD_ASSY_MAP, SCP_MST_FINAL_ITEM, SCP_MST_TACT_TIME, SCP_OPMZ_PLAN_CTRL_ACTV_M, SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M, SCP_OPMZ_PLAN_M, SCP_OPT_ENG_BOD_SN, SCP_OPT_ENG_DEMAND_SN, SCP_OPT_ENG_ENGINE_RUN_STATUS_DETAIL_SN, SCP_OPT_ENG_MODEL_LIST_N_SN, SCP_OPT_ENG_PHASES_SN, SCP_OPT_ENG_RESOURCE_SN, SCP_OPT_ENG_SCHEDULED_MOVE_SN, SCP_XLS_PSI_GLOBAL_ELECTRODE_BOM. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0009, SCP0010, SCP0011, SCP0013, SCP0015, SCP0020, SCP0024, SCP0025, SCP0027, SCP0029, SCP0042, SCP0045, SCP0054, SCP0055, SCP0057, SCP0058, SCP0059, SCP0060, SCP0061, SCP0062, SCP0067, SCP0069, SCP0079, SCP0099, SCP0124, SCP0125

```mermaid
flowchart LR
  SCR["SCP0123"]
  E0["event: this.spdMain.CellClick"]
  SCR --> E0
  P0[("SCP0123_GET_PLAN_CONTROL<br/>W 0, R 4")]
  E0 --> P0
  P1[("SCP0123_SAVE_PLAN_CTRL_ACTV_RUN<br/>W 29, R 38")]
  E0 --> P1
  P2[("UP_FX_GETGSCMAUTHENTICATIONMENULIST<br/>W 0, R 7")]
  E0 --> P2
  P3[("SCP0123_GET_PLAN_ENGINE_RUN<br/>W 0, R 4")]
  E0 --> P3
  E1["event: this.spdMain.CellDoubleClick"]
  SCR --> E1
  E1 --> P3
  E1 --> P0
  E2["event: this.spdMain.ComboSelChange"]
  SCR --> E2
  E2 --> P0
  E3["event: timerStatus.Tick"]
  SCR --> E3
  E3 --> P3
  E3 --> P0
  E4["button: FindButton"]
  SCR --> E4
  E4 --> P0
  E5["event: this.Load"]
  SCR --> E5
  P4[("COMMONDATALIST [CODE=LOOKUPCOMMON]")]
  E5 --> P4
  P5[("SCP0123_GET_PLAN_ID_CREATE_INFO<br/>W 0, R 10")]
  E5 --> P5
  E6["event: this.btnCreatePlan.Click"]
  SCR --> E6
  P6[("SCP0123_SAVE_PLAN_ID_CREATE<br/>W 29, R 34")]
  E6 --> P6
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.spdMain.CellClick | SpdMain_CellClick > GetDataSet_Main | SCP0123_GET_PLAN_CONTROL | GET | 488 |
| event | this.spdMain.CellClick | SpdMain_CellClick > SaveData | SCP0123_SAVE_PLAN_CTRL_ACTV_RUN | SAVE | 733 |
| event | this.spdMain.CellClick | SpdMain_CellClick > GoPage | UP_FX_GETGSCMAUTHENTICATIONMENULIST | 기타 | 816 |
| event | this.spdMain.CellClick | SpdMain_CellClick > FindData_Sub | SCP0123_GET_PLAN_ENGINE_RUN | GET | 557 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_Sub | SCP0123_GET_PLAN_ENGINE_RUN | GET | 557 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_Sub > GetDataSet_Main | SCP0123_GET_PLAN_CONTROL | GET | 488 |
| event | this.spdMain.ComboSelChange | SpdMain_ComboSelChange > GetDataSet_Main | SCP0123_GET_PLAN_CONTROL | GET | 488 |
| event | timerStatus.Tick | CheckEngineStatus > FindData_Sub | SCP0123_GET_PLAN_ENGINE_RUN | GET | 557 |
| event | timerStatus.Tick | CheckEngineStatus > FindData_Sub > GetDataSet_Main | SCP0123_GET_PLAN_CONTROL | GET | 488 |
| button | FindButton | FindButton > FindData_Main > GetDataSet_Main | SCP0123_GET_PLAN_CONTROL | GET | 488 |
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 116 |
| event | this.Load | Form_Load > InitControls > GetInitInfo | SCP0123_GET_PLAN_ID_CREATE_INFO | GET | 276 |
| event | this.btnCreatePlan.Click | BtnCreatePlan_Click > SaveData | SCP0123_SAVE_PLAN_ID_CREATE | SAVE | 533 |

| TO-BE 호출 | 시트, 동작 | URL | 위치 |
|---|---|---|---|
| http |   | {?{comboId:'LookupCommon',lookupType:SYS_PROD_LOOKUP_TYPE}} | PlanIdCreatePopup.tsx:145 |
| http |   | {?{comboId:'LookupCommon',lookupType:SYS_SHIP_LOOKUP_TYPE}} | PlanIdCreatePopup.tsx:146 |
| http |   | {?{comboId:'LookupCommon',lookupType:GM_DIVISION_LOOKUP_TYPE}} | PlanIdCreatePopup.tsx:147 |
| callProc | planIdInfo SEARCH | SCP0123/planIdInfo/SEARCH/call-proc | PlanIdCreatePopup.tsx:149 |
| http | planIdCreate82 SAVE | /SCP0123/planIdCreate82/SAVE/call-proc | PlanIdCreatePopup.tsx:408 |
| http | planIdCreate SAVE | /SCP0123/planIdCreate/SAVE/call-proc | PlanIdCreatePopup.tsx:501 |
| callProc | planControl SEARCH | SCP0123/planControl/SEARCH/call-proc | usePlanControlCellActions.ts:134 |
| http | planControl SAVE | /SCP0123/planControl/SAVE/call-proc | usePlanControlCellActions.ts:178 |
| callProc | planControl SEARCH | SCP0123/planControl/SEARCH/call-proc | usePlanControlCellActions.ts:478 |
| hook | planControl  | SCP0123/planControl//call-proc | usePlanControlPolling.ts:81 |
| hook | engineRun  | SCP0123/engineRun//call-proc | usePlanControlPolling.ts:90 |
| hook |   | (useTabComboQueries) | PlanControl.tsx:93 |
| hook | searchInfo  | SCP0123/searchInfo//call-proc | PlanControl.tsx:102 |
| hook | planControl  | SCP0123/planControl//call-proc | PlanControl.tsx:144 |
| http |   | /admin/menu/SCP0123/column | usePlanControlStore.ts:77 |
| http |   | /admin/menu/SCP0123/search-conditions | usePlanControlStore.ts:177 |

- TO-BE SP: P_SCP0123_GET_PLAN_CONTROL(engineRun, planControl, planControl:SEARCH, planIdCreate, planIdCreate82, planIdInfo, searchInfo), P_SCP0123_SAVE_PLAN_ACTV_RUN(engineRun, planControl, planControl:SAVE, planIdCreate, planIdCreate82, planIdInfo, searchInfo), P_SCP0123_GET_PLAN_ENGINE_RUN(engineRun, engineRun:SEARCH, planControl, planIdCreate, planIdCreate82, planIdInfo, searchInfo), P_SCP0121_GET_SEARCH_INFO(engineRun, planControl, planIdCreate, planIdCreate82, planIdInfo, searchInfo, searchInfo:SEARCH), P_SCP0123_GET_PLAN_ID_INFO(planIdInfo, planIdInfo:SEARCH), P_SCP0123_SAVE_PLAN_ID_CREATE(planIdCreate, planIdCreate:SAVE), P_SCP0123_SAVE_PLAN_ID_CREATE_82(planIdCreate82, planIdCreate82:SAVE), P_SCP0123_PLAN_ID_82_SAVE(planIdCreate82)

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0123_SAVE_PLAN_CTRL_ACTV_RUN | SAVE | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX, SCP_ANL_PRODUCTION_PLAN_FIX_H, SCP_ANL_PRODUCTION_PLAN_H, SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_FG_H, SCP_ANL_SHIPMENT_PLAN_FIX, SCP_ANL_SHIPMENT_PLAN_FIX_H, SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_ANL_SHIPMENT_PLAN_SEMI_H, SCP_MST_DIO, SCP_MST_TACT_TIME_EXCEPT, SCP_OPMZ_PLAN_CTRL_ACTV_M, SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M, SCP_OPT_ENG_OUT_ORDER_DEMAND_DELIVERY_INT_SN, SCP_OPT_ENG_OUT_ORDER_DEMAND_DELIVERY_SN, SCP_OPT_ENG_OUT_ORDER_PRODUCTION_INT_SN, SCP_OPT_ENG_OUT_ORDER_PRODUCTION_SN, SCP_OPT_ENG_OUT_ORDER_SHIPPING_INT_SN, SCP_OPT_ENG_OUT_ORDER_SHIPPING_SN, SCP_OPT_ENG_PLAN_MASTER_SN, SCP_OPT_ENG_SHIPMENT_PLAN_SEMI_SNAPSHOT_SN, SCP_PLN_INTERFACE_SEND_H, SCP_XLS_PSI_GLOBAL, SCP_XLS_PSI_GLOBAL_ELECTRODE, SCP_XLS_PSI_GLOBAL_ESS, SCP_XLS_PSI_GLOBAL_SMALL, SCP_XLS_PSI_GLOBAL_SMALL_PACK, XIF_SCP_PROD_TARGET_R_SN | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_ITEM_M_SN, SCM_MST_LINE_OSP, SCM_MST_LINE_SN, SCM_MST_LINE_V, SCM_MST_MODEL_FINAL_ITEM_BOM_V, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCM_MST_SITE_ITEM_PRIORITY, SCM_SYS_CALENDAR_M, SCM_SYS_LOOKUP_VALUE_SN, SCP_ANL_TACT_TIME, SCP_MST_BOD_ITEM, SCP_MST_BOD_N_V, SCP_MST_BOM_ELEC, SCP_MST_CELL_PROD_ASSY_MAP, SCP_MST_DISTRIBUTION_ROUTE, SCP_MST_FINAL_ITEM, SCP_MST_MODEL_ALLOCATION, SCP_MST_OPERATION_LT, SCP_MST_TACT_TIME, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCP_OPMZ_PLAN_GR_LINE_M, SCP_OPMZ_PLAN_GR_M, SCP_OPMZ_PLAN_M, SCP_OPT_ENG_BOD_SN, SCP_OPT_ENG_DEMAND_SN, SCP_OPT_ENG_MODEL_LIST_N_SN, SCP_OPT_ENG_OUT_DEMAND_ASSIGN_PEGGING_INT_SN, SCP_OPT_ENG_OUT_DEMAND_ASSIGN_PEGGING_SN, SCP_OPT_ENG_PHASES_SN, SCP_OPT_ENG_RESOURCE_SN, SCP_OPT_ENG_SCHEDULED_MOVE_SN, SCP_OPT_ENG_SCP_PLAN_ID_M_SN, SCP_PLAN_VERSION_V, SCP_XLS_PSI_GLOBAL_ELECTRODE_BOM |
| SCP0123_GET_PLAN_ID_CREATE_INFO | GET | - | DM_PLN_NET_DEMAND, SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_FP_RELEASE_PROD_PLAN_C, SCM_MST_DIVISION, SCM_MST_PLAN, SCM_MST_SITE, SCP_OPMZ_PLAN_GR_LINE_M, SCP_OPMZ_PLAN_M, SCP_PLAN_VERSION_V |
| SCP0123_GET_PLAN_CONTROL | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_OPMZ_PLAN_CTRL_ACTV_M, SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M, SCP_OPMZ_PLAN_GR_M |
| SCP0121_GET_SEARCH_INFO | GET | - | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_DIVISION, SCM_MST_FACTORY_SN, SCM_MST_LINE_OSP, SCM_MST_LINE_SN, SCM_MST_SITE, SCM_MST_VENDOR, SCM_OPERATION_M_SN, SCP_MST_CAPA_LINE, SCP_OPMZ_PLAN_GR_M |
| UP_FX_GETGSCMAUTHENTICATIONMENULIST | 기타 | - | SCM_ADM_LOOKUP_MASTER_DETAIL, TB_FX_GROUPMENUAUTH, TB_FX_MENUITEMINFO, TB_FX_PROGRAMINFO, TB_FX_USER, TB_FX_USERGROUPAUTHEXTENTION, TB_FX_USERGROUPINFO |
| SCP0123_GET_PLAN_ENGINE_RUN | GET | - | SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M, SCP_OPMZ_PLAN_GR_M, SCP_OPT_ENG_ENGINE_RUN_STATUS_DETAIL_SN |
| SCP0123_SAVE_PLAN_ID_CREATE | SAVE | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX, SCP_ANL_PRODUCTION_PLAN_FIX_H, SCP_ANL_PRODUCTION_PLAN_H, SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_FG_H, SCP_ANL_SHIPMENT_PLAN_FIX, SCP_ANL_SHIPMENT_PLAN_FIX_H, SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_ANL_SHIPMENT_PLAN_SEMI_H, SCP_MST_TACT_TIME_EXCEPT, SCP_OPMZ_PLAN_CTRL_ACTV_M, SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M, SCP_OPMZ_PLAN_M, SCP_OPT_ENG_OUT_ORDER_DEMAND_DELIVERY_INT_SN, SCP_OPT_ENG_OUT_ORDER_DEMAND_DELIVERY_SN, SCP_OPT_ENG_OUT_ORDER_PRODUCTION_INT_SN, SCP_OPT_ENG_OUT_ORDER_PRODUCTION_SN, SCP_OPT_ENG_OUT_ORDER_SHIPPING_INT_SN, SCP_OPT_ENG_OUT_ORDER_SHIPPING_SN, SCP_OPT_ENG_PLAN_MASTER_SN, SCP_OPT_ENG_SHIPMENT_PLAN_SEMI_SNAPSHOT_SN, SCP_PLN_INTERFACE_SEND_H, SCP_XLS_PSI_GLOBAL, SCP_XLS_PSI_GLOBAL_ELECTRODE, SCP_XLS_PSI_GLOBAL_ESS, SCP_XLS_PSI_GLOBAL_SMALL, SCP_XLS_PSI_GLOBAL_SMALL_PACK, XIF_SCP_PROD_TARGET_R_SN | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_ITEM_M_SN, SCM_MST_LINE_OSP, SCM_MST_LINE_SN, SCM_MST_LINE_V, SCM_MST_MODEL_FINAL_ITEM_BOM_V, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCM_MST_SITE_ITEM_PRIORITY, SCM_SYS_CALENDAR_M, SCM_SYS_LOOKUP_VALUE_SN, SCP_ANL_TACT_TIME, SCP_MST_BOD_N_V, SCP_MST_BOM_ELEC, SCP_MST_CELL_PROD_ASSY_MAP, SCP_MST_FINAL_ITEM, SCP_MST_MODEL_ALLOCATION, SCP_MST_TACT_TIME, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCP_OPMZ_PLAN_GR_LINE_M, SCP_OPMZ_PLAN_GR_M, SCP_OPT_ENG_BOD_SN, SCP_OPT_ENG_DEMAND_SN, SCP_OPT_ENG_MODEL_LIST_N_SN, SCP_OPT_ENG_OUT_DEMAND_ASSIGN_PEGGING_INT_SN, SCP_OPT_ENG_OUT_DEMAND_ASSIGN_PEGGING_SN, SCP_OPT_ENG_PHASES_SN, SCP_OPT_ENG_RESOURCE_SN, SCP_OPT_ENG_SCHEDULED_MOVE_SN, SCP_OPT_ENG_SCP_PLAN_ID_M_SN, SCP_PLAN_VERSION_V, SCP_XLS_PSI_GLOBAL_ELECTRODE_BOM |

### SCP0003

- 이름: AS-IS ProductionCapacity, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 SCM0002, SCM0003, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 0, 읽는 표 0. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 0

```mermaid
flowchart LR
  SCR["SCP0003"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0003_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 0")]
  E0 --> P0
  P1[("COMMONDATALIST [CODE=PERIOD_{?ARG:VALUE}]")]
  E0 --> P1
  P2[("COMMONDATALIST [CODE=PERIODTYPE]")]
  E0 --> P2
  P3[("COMMONDATALIST [CODE=PERIOD_{P:VALUE}]")]
  E0 --> P3
  P4[("COMMONDATALIST [CODE=PLANTSITEBYDIVISION]")]
  E0 --> P4
  P5[("COMMONDATALIST [CODE=BUILDINGBYDIVISION]")]
  E0 --> P5
  P6[("COMMONDATALIST [CODE=OPERATIONBYBUILDING]")]
  E0 --> P6
  P7[("COMMONDATALIST [CODE=LINEBYOPERATION]")]
  E0 --> P7
  E1["event: clbDivision.SelectedIndexChanged"]
  SCR --> E1
  E1 --> P4
  E1 --> P5
  E1 --> P6
  E1 --> P7
  E2["event: clbPlantSite.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P5
  E3["event: clbBuilding.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P6
  E4["event: clbOperation.SelectedIndexChanged"]
  SCR --> E4
  E4 --> P7
  E5["event: cboPeriod.SelectedIndexChanged"]
  SCR --> E5
  E5 --> P1
  E5 --> P3
  E6["event: btnMeasure.Click"]
  SCR --> E6
  E6 --> P0
  E7["button: FindButton"]
  SCR --> E7
  P8[("SCP0003_GET_PRODUCTION_CAPACITY_OSP<br/>W 0, R 0")]
  E7 --> P8
  E7 --> P0
  P9[("SCP0003_GET_PRODUCTION_CAPACITY<br/>W 0, R 0")]
  E7 --> P9
  E8["button: InsertButton"]
  SCR --> E8
  E8 --> P0
  E9["button: SaveButton"]
  SCR --> E9
  P10[("SCP0003_SAVE_PRODUCTION_CAPACITY_OSP<br/>W 0, R 0")]
  E9 --> P10
  E9 --> P8
  E9 --> P0
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > CreateSpread > SetSpreadInit > GetSpdTitle | SCP0003_GET_SHEET_CALENDAR_3SPAN | GET | 1055 |
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=PERIOD_{?ARG:VALUE}] | 기타 | 165 |
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=PERIODTYPE] | 기타 | 164 |
| event | this.Load | Form_Load > InitControls > SetChangedPeriod | COMMONDATALIST [CODE=PERIOD_{P:VALUE}] | 기타 | 841 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANTSITEBYDIVISION] | 기타 | 824 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=BUILDINGBYDIVISION] | 기타 | 827 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=OPERATIONBYBUILDING] | 기타 | 832 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=LINEBYOPERATION] | 기타 | 836 |
| event | clbDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANTSITEBYDIVISION] | 기타 | 824 |
| event | clbDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=BUILDINGBYDIVISION] | 기타 | 827 |
| event | clbDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=OPERATIONBYBUILDING] | 기타 | 832 |
| event | clbDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=LINEBYOPERATION] | 기타 | 836 |
| event | clbPlantSite.SelectedIndexChanged | ClbPlantSite_SelectedIndexChanged | COMMONDATALIST [CODE=BUILDINGBYDIVISION] | 기타 | 868 |
| event | clbBuilding.SelectedIndexChanged | ClbBuilding_SelectedIndexChanged | COMMONDATALIST [CODE=OPERATIONBYBUILDING] | 기타 | 881 |
| event | clbOperation.SelectedIndexChanged | ClbOperation_SelectedIndexChanged | COMMONDATALIST [CODE=LINEBYOPERATION] | 기타 | 894 |
| event | cboPeriod.SelectedIndexChanged | CboPeriod_SelectedIndexChanged | COMMONDATALIST [CODE=PERIOD_{?ARG:VALUE}] | 기타 | 900 |
| event | cboPeriod.SelectedIndexChanged | CboPeriod_SelectedIndexChanged > SetChangedPeriod | COMMONDATALIST [CODE=PERIOD_{P:VALUE}] | 기타 | 841 |
| event | btnMeasure.Click | BtnMeasure_Click > SetSpreadInit > GetSpdTitle | SCP0003_GET_SHEET_CALENDAR_3SPAN | GET | 1055 |
| button | FindButton | FindButton > FindData_OutsoucingCapacity | SCP0003_GET_PRODUCTION_CAPACITY_OSP | GET | 519 |
| button | FindButton | FindButton > FindData_OutsoucingCapacity > SetSpreadInit > GetSpdTitle | SCP0003_GET_SHEET_CALENDAR_3SPAN | GET | 1055 |
| button | FindButton | FindButton > FindData_ProductionCapacity | SCP0003_GET_PRODUCTION_CAPACITY | GET | 463 |
| button | InsertButton | InsertButton > InsertRow > SetSpreadInit > GetSpdTitle | SCP0003_GET_SHEET_CALENDAR_3SPAN | GET | 1055 |
| button | SaveButton | SaveButton > SaveData | SCP0003_SAVE_PRODUCTION_CAPACITY_OSP | SAVE | 659 |
| button | SaveButton | SaveButton > SaveData > FindData_OutsoucingCapacity | SCP0003_GET_PRODUCTION_CAPACITY_OSP | GET | 519 |
| button | SaveButton | SaveButton > SaveData > FindData_OutsoucingCapacity > SetSpreadInit > GetSpdTitle | SCP0003_GET_SHEET_CALENDAR_3SPAN | GET | 1055 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0003_GET_PRODUCTION_CAPACITY | GET | - | - |
| SCP0003_GET_PRODUCTION_CAPACITY_OSP | GET | - | - |
| SCP0003_GET_SHEET_CALENDAR_3SPAN | GET | - | - |
| SCP0003_SAVE_PRODUCTION_CAPACITY_OSP | SAVE | - | - |

### SCP0004

- 이름: AS-IS SetupMatrix, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 0, 읽는 표 0. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 0

```mermaid
flowchart LR
  SCR["SCP0004"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("COMMONDATALIST [CODE=SETUP_MATRIX_OPERATION]")]
  E0 --> P0
  P1[("COMMONDATALIST [CODE=SETUP_MATRIX_CATEGORY]")]
  E0 --> P1
  P2[("COMMONDATALIST [CODE=SETUP_MATRIX_FROM_ITEM_SETUP_GROUP_ID]")]
  E0 --> P2
  E0 --> P2
  P3[("COMMONDATALIST [CODE=SETUP_MATRIX_SETUP_CONDITION]")]
  E0 --> P3
  P4[("COMMONDATALIST [CODE=AUTH_PLANT]")]
  E0 --> P4
  E1["event: cboDivision.SelectedIndexChanged"]
  SCR --> E1
  E1 --> P0
  E1 --> P1
  E1 --> P2
  E1 --> P2
  E1 --> P3
  E1 --> P4
  E2["event: clbPlant.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P0
  E2 --> P1
  E2 --> P2
  E2 --> P2
  E2 --> P3
  E2 --> P4
  E3["event: clbOperation.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P0
  E3 --> P1
  E3 --> P2
  E3 --> P2
  E3 --> P3
  E3 --> P4
  E4["button: FindButton"]
  SCR --> E4
  P5[("SCP0004_GET_SETUP_MATRIX<br/>W 0, R 0")]
  E4 --> P5
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > InitControls > SetCheckedListControl | COMMONDATALIST [CODE=SETUP_MATRIX_OPERATION] | 기타 | 271 |
| event | this.Load | Form_Load > InitControls > SetCheckedListControl | COMMONDATALIST [CODE=SETUP_MATRIX_CATEGORY] | 기타 | 276 |
| event | this.Load | Form_Load > InitControls > SetCheckedListControl | COMMONDATALIST [CODE=SETUP_MATRIX_FROM_ITEM_SETUP_GROUP_ID] | 기타 | 281 |
| event | this.Load | Form_Load > InitControls > SetCheckedListControl | COMMONDATALIST [CODE=SETUP_MATRIX_FROM_ITEM_SETUP_GROUP_ID] | 기타 | 286 |
| event | this.Load | Form_Load > InitControls > SetCheckedListControl | COMMONDATALIST [CODE=SETUP_MATRIX_SETUP_CONDITION] | 기타 | 291 |
| event | this.Load | Form_Load > InitControls > SetCheckedListControl | COMMONDATALIST [CODE=AUTH_PLANT] | 기타 | 266 |
| event | cboDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetCheckedListControl | COMMONDATALIST [CODE=SETUP_MATRIX_OPERATION] | 기타 | 271 |
| event | cboDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetCheckedListControl | COMMONDATALIST [CODE=SETUP_MATRIX_CATEGORY] | 기타 | 276 |
| event | cboDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetCheckedListControl | COMMONDATALIST [CODE=SETUP_MATRIX_FROM_ITEM_SETUP_GROUP_ID] | 기타 | 281 |
| event | cboDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetCheckedListControl | COMMONDATALIST [CODE=SETUP_MATRIX_FROM_ITEM_SETUP_GROUP_ID] | 기타 | 286 |
| event | cboDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetCheckedListControl | COMMONDATALIST [CODE=SETUP_MATRIX_SETUP_CONDITION] | 기타 | 291 |
| event | cboDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetCheckedListControl | COMMONDATALIST [CODE=AUTH_PLANT] | 기타 | 266 |
| event | clbPlant.SelectedIndexChanged | ClbPlant_SelectedIndexChanged > SetCheckedListControl | COMMONDATALIST [CODE=SETUP_MATRIX_OPERATION] | 기타 | 271 |
| event | clbPlant.SelectedIndexChanged | ClbPlant_SelectedIndexChanged > SetCheckedListControl | COMMONDATALIST [CODE=SETUP_MATRIX_CATEGORY] | 기타 | 276 |
| event | clbPlant.SelectedIndexChanged | ClbPlant_SelectedIndexChanged > SetCheckedListControl | COMMONDATALIST [CODE=SETUP_MATRIX_FROM_ITEM_SETUP_GROUP_ID] | 기타 | 281 |
| event | clbPlant.SelectedIndexChanged | ClbPlant_SelectedIndexChanged > SetCheckedListControl | COMMONDATALIST [CODE=SETUP_MATRIX_FROM_ITEM_SETUP_GROUP_ID] | 기타 | 286 |
| event | clbPlant.SelectedIndexChanged | ClbPlant_SelectedIndexChanged > SetCheckedListControl | COMMONDATALIST [CODE=SETUP_MATRIX_SETUP_CONDITION] | 기타 | 291 |
| event | clbPlant.SelectedIndexChanged | ClbPlant_SelectedIndexChanged > SetCheckedListControl | COMMONDATALIST [CODE=AUTH_PLANT] | 기타 | 266 |
| event | clbOperation.SelectedIndexChanged | ClbOperation_SelectedIndexChanged > SetCheckedListControl | COMMONDATALIST [CODE=SETUP_MATRIX_OPERATION] | 기타 | 271 |
| event | clbOperation.SelectedIndexChanged | ClbOperation_SelectedIndexChanged > SetCheckedListControl | COMMONDATALIST [CODE=SETUP_MATRIX_CATEGORY] | 기타 | 276 |
| event | clbOperation.SelectedIndexChanged | ClbOperation_SelectedIndexChanged > SetCheckedListControl | COMMONDATALIST [CODE=SETUP_MATRIX_FROM_ITEM_SETUP_GROUP_ID] | 기타 | 281 |
| event | clbOperation.SelectedIndexChanged | ClbOperation_SelectedIndexChanged > SetCheckedListControl | COMMONDATALIST [CODE=SETUP_MATRIX_FROM_ITEM_SETUP_GROUP_ID] | 기타 | 286 |
| event | clbOperation.SelectedIndexChanged | ClbOperation_SelectedIndexChanged > SetCheckedListControl | COMMONDATALIST [CODE=SETUP_MATRIX_SETUP_CONDITION] | 기타 | 291 |
| event | clbOperation.SelectedIndexChanged | ClbOperation_SelectedIndexChanged > SetCheckedListControl | COMMONDATALIST [CODE=AUTH_PLANT] | 기타 | 266 |
| button | FindButton | FindButton > FindData | SCP0004_GET_SETUP_MATRIX | GET | 213 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0004_GET_SETUP_MATRIX | GET | - | - |

### SCP0008

- 이름: AS-IS ItemMaster, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 0, 읽는 표 6. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCP_MST_FINAL_ITEM

```mermaid
flowchart LR
  SCR["SCP0008"]
  E0["button: FindButton"]
  SCR --> E0
  P0[("SCP0008_GET_ITEM_MASTER<br/>W 0, R 6")]
  E0 --> P0
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| button | FindButton | FindButton > FindData | SCP0008_GET_ITEM_MASTER | GET | 292 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0008_GET_ITEM_MASTER | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_CLASS_SN, SCM_MST_ITEM_SN, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCP_MST_FINAL_ITEM |

### SCP0012

- 이름: AS-IS PSI, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 SCM0002, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 0, 읽는 표 12. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 5: SCM_DNM_EXFACTORY_RESULT, SCP_ANL_PSI_PRODUCTION, SCP_MST_CELL_PROD_ASSY_MAP, SCP_MST_FINAL_ITEM, SCP_PLN_PLANT_ONHAND

```mermaid
flowchart LR
  SCR["SCP0012"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P0
  P1[("COMMONDATALIST [CODE=SPREADTITLE]")]
  E0 --> P1
  P2[("COMMONDATALIST [CODE=LOOKUPCOMMON]")]
  E0 --> P2
  E0 --> P2
  P3[("DM0003_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E0 --> P3
  E1["button: FindButton"]
  SCR --> E1
  P4[("SCP0012_GET_PSI<br/>W 0, R 11")]
  E1 --> P4
  E1 --> P0
  E1 --> P1
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1743 |
| event | this.Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | COMMONDATALIST [CODE=SPREADTITLE] | 기타 | 300 |
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 200 |
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 203 |
| event | this.Load | Form_Load > InitControls > GetBucketType | DM0003_GET_BUCKET_TYPE_CODE | GET | 221 |
| button | FindButton | FindButton > FindData_Main | SCP0012_GET_PSI | GET | 1075 |
| button | FindButton | FindButton > FindData_Main > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1743 |
| button | FindButton | FindButton > FindData_Main > InitSpread_2 > GetSpdTitle | COMMONDATALIST [CODE=SPREADTITLE] | 기타 | 300 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_FROM_SITE | GET | - | SCM_MST_SITE |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0011_GET_LAST_PLAN_VERSION | GET | - | - |
| SCP0012_GET_PSI | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_EXFACTORY_RESULT, SCM_DNM_PRODUCT_RESULT_V, SCM_DNM_SCS_SHIP_RESULT, SCM_MST_ITEM_SN, SCM_MST_SITE, SCM_SYS_CALENDAR_M, SCP_ANL_PSI_PRODUCTION, SCP_MST_CELL_PROD_ASSY_MAP, SCP_MST_FINAL_ITEM, SCP_PLN_PLANT_ONHAND |
| SCP0012_GET_PSI_PARAL | GET | - | - |
| SCP0012_GET_PSI_QTY | GET | - | - |

### SCP0014

- 이름: AS-IS Problem_Report, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 SCM0002, SCM0002, SCM0002, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 0, 읽는 표 7. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 3: SCP_ANL_PROBLEM_REPORT_DEMAND, SCP_ANL_PROBLEM_REPORT_DESC, SCP_ANL_PROBLEM_REPORT_PEGGING

```mermaid
flowchart LR
  SCR["SCP0014"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P0
  P1[("COMMONDATALIST [CODE=LOOKUPCOMMON]")]
  E0 --> P1
  P2[("DM0003_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E0 --> P2
  E1["event: this.spdMain.CellDoubleClick"]
  SCR --> E1
  P3[("SCP0014_GET_PLAN_PROBLEM<br/>W 0, R 0")]
  E1 --> P3
  E1 --> P0
  P4[("SCP0014_GET_PEGGING_INFO<br/>W 0, R 0")]
  E1 --> P4
  E2["button: FindButton"]
  SCR --> E2
  P5[("SCP0014_GET_PROBLEM_REPORT<br/>W 0, R 2")]
  E2 --> P5
  E2 --> P0
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1410 |
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 366 |
| event | this.Load | Form_Load > InitControls > GetBucketType | DM0003_GET_BUCKET_TYPE_CODE | GET | 1211 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_PlanProblem | SCP0014_GET_PLAN_PROBLEM | GET | 1171 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_PlanProblem > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1410 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_PeggingInfo | SCP0014_GET_PEGGING_INFO | GET | 1113 |
| button | FindButton | FindButton > FindData_Main | SCP0014_GET_PROBLEM_REPORT | GET | 963 |
| button | FindButton | FindButton > FindData_Main > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1410 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM_SYS_GET_SITE_BY_DIVISION | GET | - | - |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0011_GET_LAST_PLAN_VERSION | GET | - | - |
| SCP0014_GET_PEGGING_INFO | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_ANL_PROBLEM_REPORT_PEGGING |
| SCP0014_GET_PLAN_PROBLEM | GET | - | SCP_ANL_PROBLEM_REPORT_DESC |
| SCP0014_GET_PROBLEM_REPORT | GET | - | SCM_SYS_CALENDAR_M, SCP_ANL_PROBLEM_REPORT_DEMAND |

### SCP0015

- 이름: AS-IS PlanManagement, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 N
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0134
- 쓰는 표 141, 읽는 표 178. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 34: DM_MST_VERSION, DM_PLN_CFM_MKT_DEMAND_PLAN_C, DM_PLN_CFM_SELLING_PRICE_C, DM_PLN_MKT_FCST_C, DM_PLN_SALES_ETC_PLAN, DM_PLN_SALES_PLAN, SCM_DNM_ELTR_LOSS_LN_MMLY, SCM_DNM_EXFACTORY_RESULT, SCM_DNM_FP_RELEASE_PROD_PLAN_C, SCM_DNM_INTRANSIT_C, SCM_DNM_INTRANSIT_CO_DETAIL, SCM_DNM_INTRANSIT_CO_SUMMARY, SCM_DNM_INTRANSIT_V, SCM_DNM_LOSS_LN_MMLY, SCM_DNM_STOCK, SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX, SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_FIX, SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_MST_BOD_ITEM, SCP_MST_CAPA_ELTR_LINE_ASSIGN_CUTF, SCP_MST_CAPA_LINE_ASSIGN_CUTF, SCP_MST_CELL_PROD_ASSY_MAP, SCP_MST_CHAR_CAPA, SCP_MST_FINAL_ITEM, SCP_MST_FORMATION, SCP_MST_ITEM_BSI_IFO, SCP_MST_ITEM_CELL_CF, SCP_MST_ITEM_GROUP, SCP_MST_ITEM_GROUP_DETAIL, SCP_MST_SHIPMENT_WORKING_DAY_OSP, SCP_PLN_SHIPMENT_PLAN, SCP_PLN_SHIPMENT_PLAN_PEGGING. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0006, SCP0007, SCP0009, SCP0010, SCP0011, SCP0012, SCP0013, SCP0014, SCP0016, SCP0017, SCP0018, SCP0019, SCP0020, SCP0021, SCP0024, SCP0027, SCP0029, SCP0031, SCP0034, SCP0038, SCP0040, SCP0042, SCP0044, SCP0045, SCP0048, SCP0049, SCP0052, SCP0054, SCP0055, SCP0057, SCP0058, SCP0059, SCP0060, SCP0063, SCP0064, SCP0070, SCP0071, SCP0072, SCP0073, SCP0074, SCP0079, SCP0081, SCP0083, SCP0092, SCP0093, SCP0094, SCP0099, SCP0100, SCP0104, SCP0105, SCP0107, SCP0112, SCP0113, SCP0123, SCP0125, SCP0201

```mermaid
flowchart LR
  SCR["SCP0015"]
  E0["event: spdPlan.CellDoubleClick"]
  SCR --> E0
  P0[("SCP0015_GET_PLAN_ENGINE_RUN<br/>W 0, R 3")]
  E0 --> P0
  E1["event: spdPlan.CellClick"]
  SCR --> E1
  P1[("SCP0015_SAVE_PLAN_MST_COMFIRM<br/>W 25, R 39")]
  E1 --> P1
  P2[("SCP0015_SAVE_PLAN_MST_CANCEL<br/>W 1, R 1")]
  E1 --> P2
  P3[("SCP0015_GET_PLAN_MST<br/>W 0, R 8")]
  E1 --> P3
  E1 --> P0
  P4[("SCP0015_SAVE_PLAN_MST_RUN<br/>W 141, R 162")]
  E1 --> P4
  E2["event: dsdm.Changed"]
  SCR --> E2
  E2 --> P0
  P5[("SCP0015_GET_PLAN_MST_COMFIRM<br/>W 0, R 2")]
  E2 --> P5
  E3["event: timerStatus.Tick"]
  SCR --> E3
  E3 --> P0
  E4["button: FindButton"]
  SCR --> E4
  E4 --> P0
  E4 --> P3
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | spdPlan.CellDoubleClick | SpdPlan_CellDoubleClick > FindData_Engin | SCP0015_GET_PLAN_ENGINE_RUN | GET | 1170 |
| event | spdPlan.CellClick | SpdPlan_CellClick > SaveData_PlanConfirm | SCP0015_SAVE_PLAN_MST_COMFIRM | SAVE | 1416 |
| event | spdPlan.CellClick | SpdPlan_CellClick > CallEnginCancel | SCP0015_SAVE_PLAN_MST_CANCEL | SAVE | 600 |
| event | spdPlan.CellClick | SpdPlan_CellClick > CallEnginCancel > FindData_Plan | SCP0015_GET_PLAN_MST | GET | 998 |
| event | spdPlan.CellClick | SpdPlan_CellClick > CallEnginRun > FindData_Engin | SCP0015_GET_PLAN_ENGINE_RUN | GET | 1170 |
| event | spdPlan.CellClick | SpdPlan_CellClick > CallEnginRun > SaveData_PlanRun | SCP0015_SAVE_PLAN_MST_RUN | SAVE | 1558 |
| event | dsdm.Changed | SpdPlan_Changed > FindData_Engin | SCP0015_GET_PLAN_ENGINE_RUN | GET | 1170 |
| event | dsdm.Changed | SpdPlan_Changed > FindData_Confirm | SCP0015_GET_PLAN_MST_COMFIRM | GET | 1339 |
| event | timerStatus.Tick | CheckEngineStatus > FindData_Engin | SCP0015_GET_PLAN_ENGINE_RUN | GET | 1170 |
| button | FindButton | FindButton > FindData_Engin | SCP0015_GET_PLAN_ENGINE_RUN | GET | 1170 |
| button | FindButton | FindButton > FindData_Plan | SCP0015_GET_PLAN_MST | GET | 998 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0015_GET_PLAN_ENGINE_RUN | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL |
| SCP0015_GET_PLAN_MST | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_DIVISION, SCM_MST_MODELING, SCM_MST_PLAN_DETAIL, SCM_SYS_CALENDAR_M, TB_FX_GROUPMENUAUTH, TB_FX_USERGROUPAUTHEXTENTION, TB_FX_USERGROUPINFO |
| SCP0015_GET_PLAN_MST_COMFIRM | GET | - | SCM_MST_PLAN, SCM_MST_PLAN_DETAIL |
| SCP0015_SAVE_PLAN_MST_CANCEL | SAVE | SCM_MST_PLAN_DETAIL | SCM_MST_PLAN, SCM_SYS_LOG_BATCH |
| SCP0015_SAVE_PLAN_MST_COMFIRM | SAVE | DM_PLN_CFM_MKT_DEMAND_PLAN, DM_PLN_CFM_MKT_DEMAND_PLAN_C, DM_PLN_MKT_FCST, DM_PLN_MKT_FCST_C, DM_PLN_SALES_ETC_PLAN, DM_PLN_SALES_ETC_PLAN_C, DM_PLN_SALES_PLAN, DM_PLN_SALES_PLAN_C, DM_PLN_SALES_PLAN_RESULT, DM_PLN_SALES_PLAN_RESULT_C, DM_PLN_SHIPMENT_REQ, DM_PLN_SHIPMENT_REQ_H, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_DIVISION, SCM_MST_PLAN_DETAIL, SCP_PLN_INTERFACE_SEND_H, SCP_PLN_INTERFACE_SEND_NPP_H, SCP_PLN_PEGGING_GCS, SSP_ANL_SHIP_REQ_P, XIF_FP_SCP_PROD_TARGET_S_SN, XIF_SCP_PROD_TARGET_NPP_S_SN, XIF_SCP_PROD_TARGET_R_SN, XIF_SCP_SALES_EXFACTORY_R_SN, XIF_SCS_PACK_SHIP_PLAN_S_SN, XIF_SCS_PROD_TARGET_S_SN | DM_MST_EXCHANGE_RATE, DM_MST_ITEM_SINGLE_V, DM_MST_VERSION, DM_PLN_CFM_SELLING_PRICE, DM_PLN_CFM_SELLING_PRICE_C, NERP_CONV_MASTER, SCM_DNM_INTRANSIT_C, SCM_DNM_STOCK_SALES, SCM_DNM_STOCK_SN, SCM_MST_FINAL_ITEM_V, SCM_MST_FUTURE_PRICE, SCM_MST_FUTURE_PRICE_C, SCM_MST_ITEM_SN, SCM_MST_LINE_SN, SCM_MST_OPERATION_SN, SCM_MST_PLAN, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_OPERATION_M_SN, SCM_SYS_CALENDAR_M, SCM_SYS_LOG_BATCH, SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PSI_GLOBAL_V, SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_MST_BOD_N_V, SCP_MST_BOD_V, SCP_MST_DISTRIBUTION_ROUTE, SCP_MST_FINAL_ITEM, SCP_PLAN_VERSION_V, SCP_PLN_INTERFACE_YN, SCP_PLN_PEGGING_INFO_V, SCP_PLN_PROD_PLAN_TARGET_V, SCP_PLN_RTF_ALLOCATION_V, SCP_PLN_SHIPMENT_PLAN, SCP_PLN_SHIPMENT_PLAN_PEGGING, SCP_PLN_SHIP_PLAN_TARGET_V, SSP_ANL_SHIP_CONFIRM, SSP_DNM_STOCK_C, XIF_SCP_PROD_TARGET_MRP_S_SN |
| SCP0015_SAVE_PLAN_MST_RUN | SAVE | DM_PLN_CFM_MKT_DEMAND_PLAN, DM_PLN_MKT_FCST, DM_PLN_SALES_ETC_PLAN_C, DM_PLN_SALES_PLAN_C, DM_PLN_SALES_PLAN_RESULT_C, DM_PLN_SHIPMENT_REQ, DM_PLN_SHIPMENT_REQ_H, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_ADM_LOOKUP_MASTER_DETAIL_H, SCM_ADM_SMS_MAIL_SEND_LOG, SCM_ITEM_LINE_ASSIGN_VER_H_SN, SCM_LINE_ASSIGN_EXCT_VER_H_SN, SCM_LOSS_REPORT_VER_H_SN, SCM_LOSS_VER_H_SN, SCM_MASTER_MANAGER_VER_H_SN, SCM_MASTER_VERSION_INFO_H_SN, SCM_MST_BOD_ENG, SCM_MST_BOD_ITEM_ENG, SCM_MST_DIVISION, SCM_MST_FINAL_ITEM_V, SCM_MST_PLAN_DETAIL, SCM_MST_PLAN_FP_RELEASE_ID, SCM_MST_SITE_ENG, SCM_MST_SITE_ITEM_ENG, SCM_TACT_TIME_EXCT_VER_H_SN, SCM_TACT_TIME_VER_H_SN, SCM_WORK_CAL_VER_H_SN, SCM_YIELD_EXCT_VER_H_SN, SCM_YIELD_VER_H_SN, SCP_ANL_CAPA_BALANCE_REPORT_EE, SCP_ANL_CAPA_BALANCE_REPORT_ESS, SCP_ANL_CAPA_BALANCE_REPORT_SMALL, SCP_ANL_CELL_TRAY_SIMULATION_WEEKLY, SCP_ANL_PROBLEM_REPORT_DEMAND, SCP_ANL_PROBLEM_REPORT_DESC, SCP_ANL_PROBLEM_REPORT_PEGGING, SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_C, SCP_ANL_PRODUCTION_PLAN_N, SCP_ANL_PSI_ELECTRODE, SCP_ANL_PSI_GLOBAL, SCP_ANL_PSI_GLOBAL_ESS, SCP_ANL_PSI_GLOBAL_SMALL, SCP_ANL_PSI_PRODUCTION, SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_FG_C, SCP_ANL_SHIPMENT_PLAN_FG_N, SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_ANL_SHIPMENT_PLAN_SEMI_C, SCP_ANL_SHIPMENT_PLAN_SEMI_N, SCP_ANL_SUPPLY_PSI_REPORT_ESS, SCP_ANL_TACT_TIME, SCP_ANL_WORKING_TIME, SCP_ENG_BOMCOMPONENTS_I_SN, SCP_ENG_DELIVERY_O_SN, SCP_ENG_DELIVERY_O_TEMP_SN, SCP_ENG_INTRANSITSHPMNT_I_SN, SCP_ENG_INVENTORY_I_SN, SCP_ENG_ITEMSITEMSTR_I_SN, SCP_ENG_ITEM_PLAN_O_SN, SCP_ENG_MATERIAL_PLAN_O_SN, SCP_ENG_PEGGING_INFO_O_SN, SCP_ENG_PEGGING_INFO_O_TEMP_SN, SCP_ENG_PROBLEM_DATA_O_SN, SCP_ENG_PROBLEM_REPORT_O_SN, SCP_ENG_PRODUCTION_PSI_O_SN, SCP_ENG_PRODUCTION_PSI_O_TEMP_SN, SCP_ENG_SALES_PSI_O_SN, SCP_ENG_UNPEGGING_INFO_O_SN, SCP_ENG_UNPEGGING_INFO_O_TEMP_SN, SCP_ENG_UTILIZATION_O_SN, SCP_ENG_WORK_ORDER_O_SN, SCP_ENG_WORK_ORDER_O_TEMP_SN, SCP_MST_CAPA_ELTR_LINE_SOP_B, SCP_MST_CAPA_ELTR_LOSS_PLAN_LN, SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_CUTF, SCP_MST_CAPA_LINE_SOP_B, SCP_MST_CAPA_LOSS_PLAN_LN, SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF, SCP_MST_CAPA_VERSION, SCP_MST_LOSS_TIME_EXCEPT, SCP_MST_TACT_TIME, SCP_MST_TACT_TIME_EXCEPT, SCP_MST_WORKING_TIME, SCP_PLN_ALLOCATION, SCP_PLN_BOH_ASSIGN, SCP_PLN_ELEC_DEMAND_CELL_PLAN, SCP_PLN_INTERFACE_SEND_H, SCP_PLN_INTERFACE_SEND_NPP_H, SCP_PLN_PEGGING_GCS, SCP_PLN_PLANT_ONHAND, SCP_PLN_PRODUCTION_PLAN, SCP_PLN_PRODUCTION_PLAN_PEGGING, SCP_PLN_SALES_ONHAND, SCP_PLN_SHIPMENT_PLAN, SCP_PLN_SHIPMENT_PLAN_PEGGING, SCP_PLN_TH_ENG_STOCK_PLAN, SCP_RPT_DIO_TREND_MM, SCP_RPT_GLOBAL_PSI_MD_DETAIL_MM, SCP_RPT_GLOBAL_PSI_MD_DETAIL_WW, SCP_RPT_GLOBAL_PSI_MD_MM, SCP_RPT_GLOBAL_PSI_MD_WW, SSP_ANL_SHIP_REQ_P, TH_BUF_NET_DEMAND_SN, TH_ENG_BOD_PATTERN_SN, TH_ENG_BOD_SN, TH_ENG_BUCKET_INFO_SN, TH_ENG_BUCKET_RES_CAPA_SN, TH_ENG_CUSTOM_DETAIL_SN, TH_ENG_CUSTOM_MASTER_SN, TH_ENG_DEMAND_ATTRIBUTE_SN, TH_ENG_DEMAND_SN, TH_ENG_FIXED_PLAN_SN, TH_ENG_ITEM_BOD_CAL_SN, TH_ENG_ITEM_BOD_SN, TH_ENG_ITEM_ROUTE_SITE_SN, TH_ENG_ITEM_SN, TH_ENG_NET_DEMAND_SN, TH_ENG_OFFTIME_SN, TH_ENG_OP_RES_GROUP_MAP_CAL_SN, TH_ENG_OP_RES_GROUP_MAP_SN, TH_ENG_OP_RES_GROUP_SN, TH_ENG_PLAN_BOM_SN, TH_ENG_PLAN_INFO_SN, TH_ENG_PRODUCT_MIX_MAP_SN, TH_ENG_PRODUCT_MIX_SN, TH_ENG_RESOURCE_SN, TH_ENG_ROUTE_SN, TH_ENG_SALES_MODEL_SN, TH_ENG_SALES_PRODUCT_MAP_SN, TH_ENG_SETUP_MATRIX_SN, TH_ENG_SITE_SN, TH_ENG_STOCK_PLAN_SN, TH_MST_ENG_PLAN_FLAG_SN, XIF_FP_SCP_PROD_TARGET_S_SN, XIF_IFS_SMS_DATA_SN, XIF_SCP_PROD_TARGET_NPP_S_SN, XIF_SCP_PROD_TARGET_R_SN, XIF_SCP_SALES_EXFACTORY_R_SN, XIF_SCS_PACK_SHIP_PLAN_S_SN, XIF_SCS_PROD_TARGET_S_SN | DM_MST_ITEM_SINGLE_V, DM_MST_VERSION, DM_PLN_CFM_MKT_DEMAND_PLAN_C, DM_PLN_CFM_SELLING_PRICE_C, DM_PLN_MKT_FCST_C, DM_PLN_MKT_FCST_RESULT_C, DM_PLN_NET_DEMAND, DM_PLN_SALES_ETC_PLAN, DM_PLN_SALES_PLAN, FP_INSTANCE_INFO_V_SN, FP_INSTANCE_ITEM_SETUP_ATTR_VALUE_M_SN, FP_ITEM_SETUP_GROUP_M_SN, FP_SETUP_MATRIX_M_SN, NERP_CONV_MASTER, SCM_ADM_LOOKUP_MASTER, SCM_ADM_RECIPIENT_LIST, SCM_ADM_RECIPIENT_MESSAGE, SCM_ADM_RECIPIENT_SMS_ASSIGN, SCM_AS_SHIP_V_SN, SCM_CODE_LOOKUP_VALUE, SCM_DNM_CELL_INHOUSE_PLAN_SN, SCM_DNM_DAILY_PRODUCT_RESULT_SN, SCM_DNM_ELTR_LOSS_LN_MMLY, SCM_DNM_EXFACTORY_RESULT, SCM_DNM_FP_LAST_RELEASE_PLAN_ID_V_SN, SCM_DNM_FP_RELEASE_PROD_PLAN_C, SCM_DNM_GTS_ETA_V, SCM_DNM_INTRANSIT_C, SCM_DNM_INTRANSIT_CO_DETAIL, SCM_DNM_INTRANSIT_CO_SUMMARY, SCM_DNM_INTRANSIT_V, SCM_DNM_LOSS_LN_MMLY, SCM_DNM_PLAN_FROZEN_V, SCM_DNM_PRODUCT_RESULT_V, SCM_DNM_SCS_PROD_PLAN, SCM_DNM_SSP_PLAN_V, SCM_DNM_STOCK, SCM_DNM_STOCK_AGING_SN, SCM_DNM_STOCK_AGING_SN_V, SCM_DNM_STOCK_AGING_V, SCM_DNM_STOCK_OSP, SCM_DNM_STOCK_SALES, SCM_DNM_STOCK_SN, SCM_DNM_WEEK_PLAN_FROZEN_V, SCM_ITEM_M_SN, SCM_LINE_HIERARCHY_V_SN, SCM_LINE_M_SN, SCM_LOSS_M_SN, SCM_MASTER_MANAGER_M_SN, SCM_MODEL_COMP_TEMP_SN, SCM_MST_ALTER_BOM_V, SCM_MST_BOM_EFFECTIVE_SN_V, SCM_MST_BOM_ENG_SN, SCM_MST_BOM_SN, SCM_MST_BOM_SN_V, SCM_MST_BUCKET, SCM_MST_EQUIPMENT_SN, SCM_MST_FACTORY_SN, SCM_MST_FUTURE_PRICE_C, SCM_MST_ITEM_CLASS_M, SCM_MST_ITEM_CLASS_SN, SCM_MST_ITEM_CONV_CALC_SN, SCM_MST_ITEM_LANE_M_SN, SCM_MST_ITEM_LINE_ASSIGN_EXCEPT_SN, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_MST_ITEM_SN, SCM_MST_LINE_OSP, SCM_MST_LINE_SN, SCM_MST_LINE_V, SCM_MST_LOCATION, SCM_MST_MODELING, SCM_MST_MODEL_FINAL_ITEM_BOM_V, SCM_MST_MODEL_ONE_LEVEL_BOM_V, SCM_MST_OPERATION_FLOW_V, SCM_MST_OPERATION_MOVE_M_SN, SCM_MST_OPERATION_SN, SCM_MST_PLAN, SCM_MST_SETUP_MATRIX_SN, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_MST_SITE_ITEM_PRIORITY, SCM_MST_SITE_ITEM_PRIORITY_V, SCM_MST_TACT_TIME_EXCEPT_SN, SCM_MST_TACT_TIME_EXCT_VER_V, SCM_MST_TACT_TIME_SN, SCM_MST_TACT_TIME_VER_H_V, SCM_MST_YIELD_EXCEPT_SN, SCM_MST_YIELD_EXCT_VER_H_V, SCM_MST_YIELD_SN, SCM_MST_YIELD_VER_H_V, SCM_OPERATION_M_SN, SCM_SYS_CALENDAR_M, SCM_SYS_LOG_BATCH, SCM_SYS_LOOKUP_VALUE_SN, SCM_WORK_CALENDAR_M_SN, SCP_ANL_BOD_N_V_PLAN_H, SCP_ANL_DIO_CYCLE_INVENTORY, SCP_ANL_DIO_GROUP_RESULT, SCP_ANL_DIO_REPORT, SCP_ANL_DIO_REPORT_VERSION, SCP_ANL_MONTH_END_STOCK_R, SCP_ANL_PRODUCTION_PLAN_FIX, SCP_ANL_PSI_GLOBAL_V, SCP_ANL_SHIPMENT_PLAN_FIX, SCP_ENG_PEGGING_INFO_WO_V, SCP_ENG_PLAN_SUMMARY_SN, SCP_MST_BOD_ITEM, SCP_MST_BOD_N_V, SCP_MST_BOD_V, SCP_MST_CAPA, SCP_MST_CAPA_ELTR_LINE_ASSIGN_CUTF, SCP_MST_CAPA_ELTR_LINE_SOP, SCP_MST_CAPA_LINE_ASSIGN_CUTF, SCP_MST_CAPA_LINE_SOP, SCP_MST_CAPA_WORK, SCP_MST_CELL_PROD_ASSY_MAP, SCP_MST_CHAR_CAPA, SCP_MST_FINAL_ITEM, SCP_MST_FINAL_ITEM_V, SCP_MST_FORMATION, SCP_MST_FORMATION_EXCEPT, SCP_MST_FORMATION_V, SCP_MST_ITEM_BSI_IFO, SCP_MST_ITEM_CELL_CF, SCP_MST_ITEM_GROUP, SCP_MST_ITEM_GROUP_DETAIL, SCP_MST_JIG, SCP_MST_JIG_ITEM, SCP_MST_LOSS_TIME, SCP_MST_MODEL_ALLOCATION, SCP_MST_OPERATION_LT, SCP_MST_OUTSOURCING_CAPA, SCP_MST_SHIPMENT_LOT_SIZE, SCP_MST_SHIPMENT_WORKING_DAY_OSP, SCP_MST_TACT_TIME_EXCEPT_OSP, SCP_MST_TACT_TIME_OSP, SCP_PLAN_VERSION_V, SCP_PLN_INTERFACE_YN, SCP_PLN_NET_DEMAND_V, SCP_PLN_PEGGING_INFO_V, SCP_PLN_PROBLEM_REPORT_V, SCP_PLN_PRODUCTION_PLAN_V, SCP_PLN_PROD_PLAN_TARGET_V, SCP_PLN_RTF_ALLOCATION_V, SCP_PLN_SHIP_PLAN_TARGET_V, SSP_ANL_SHIP_CONFIRM, SSP_ANL_SHIP_PLAN_ALL, SSP_MST_SHIP_CALENDAR, TH_ENG_PLAN_STATUS_SN, TH_EXP_DELIVERY_SN, TH_EXP_ITEM_PLAN_SN, TH_EXP_MATERIAL_PLAN_SN, TH_EXP_PEGGING_INFO_SN, TH_EXP_PROBLEM_DATA_SN, TH_EXP_PROBLEM_REPORT_SN, TH_EXP_PRODUCTION_PSI_SN, TH_EXP_SALES_PSI_SN, TH_EXP_UNPEGGING_INFO_SN, TH_EXP_UTILIZATION_SN, TH_EXP_WORK_ORDER_SN, XIF_ERP_SALES_RESULT_R_SN |
| SCP0015_SAVE_PLAN_MST_STOP | SAVE | SCM_MST_PLAN_DETAIL | SCM_MST_PLAN, SCM_SYS_LOG_BATCH |

### SCP0021

- 이름: AS-IS LossTime, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 2, 읽는 표 9. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 2: SCP_MST_LOSS_TIME_BIG, SCP_MST_LOSS_TIME_EXCEPT. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0015, SCP0020, SCP0042

```mermaid
flowchart LR
  SCR["SCP0021"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("COMMONDATALIST [CODE=BUILDINGBYDIVISION]")]
  E0 --> P0
  P1[("COMMONDATALIST [CODE=LINEBYOPERATION]")]
  E0 --> P1
  P2[("COMMONDATALIST [CODE=LOCATIONGROUPBYCAPA]")]
  E0 --> P2
  E1["event: this.btnLoosTimeApply.Click"]
  SCR --> E1
  P3[("SCP0021_SAVE_LOSS_TIME_EXCEPT<br/>W 2, R 0")]
  E1 --> P3
  P4[("SCP0021_GET_LOSS_TIME_EXCEPT<br/>W 0, R 5")]
  E1 --> P4
  P5[("SCP0021_SAVE_LOSS_TIME<br/>W 2, R 0")]
  E1 --> P5
  P6[("SCP0021_GET_LOSS_TIME<br/>W 0, R 7")]
  E1 --> P6
  E2["event: this.btnSetupLoosTime.Click"]
  SCR --> E2
  E2 --> P3
  E2 --> P4
  E2 --> P5
  E2 --> P6
  E3["event: this.spdMain.CellDoubleClick"]
  SCR --> E3
  E3 --> P4
  E4["event: cboDivision.SelectedIndexChanged"]
  SCR --> E4
  E4 --> P0
  E4 --> P1
  E4 --> P2
  E5["event: clbPlantSite.SelectedIndexChanged"]
  SCR --> E5
  E5 --> P0
  E5 --> P1
  E5 --> P2
  E6["event: clbBuilding.SelectedIndexChanged"]
  SCR --> E6
  E6 --> P1
  E6 --> P2
  E7["event: clbOperation.SelectedIndexChanged"]
  SCR --> E7
  E7 --> P1
  E8["button: FindButton"]
  SCR --> E8
  E8 --> P6
  E9["button: SaveButton"]
  SCR --> E9
  E9 --> P3
  E9 --> P4
  E9 --> P5
  E9 --> P6
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=BUILDINGBYDIVISION] | 기타 | 1257 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=LINEBYOPERATION] | 기타 | 1267 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=LOCATIONGROUPBYCAPA] | 기타 | 1263 |
| event | this.btnLoosTimeApply.Click | BtnLoosTimeApply_Click > SaveButton > SaveExcept | SCP0021_SAVE_LOSS_TIME_EXCEPT | SAVE | 982 |
| event | this.btnLoosTimeApply.Click | BtnLoosTimeApply_Click > SaveButton > SaveExcept > FindData_Except | SCP0021_GET_LOSS_TIME_EXCEPT | GET | 688 |
| event | this.btnLoosTimeApply.Click | BtnLoosTimeApply_Click > SaveButton > SaveLossTime | SCP0021_SAVE_LOSS_TIME | SAVE | 881 |
| event | this.btnLoosTimeApply.Click | BtnLoosTimeApply_Click > SaveButton > SaveLossTime > FindData_Main | SCP0021_GET_LOSS_TIME | GET | 635 |
| event | this.btnSetupLoosTime.Click | BtnSetupLoosTime_Click > SaveButton > SaveExcept | SCP0021_SAVE_LOSS_TIME_EXCEPT | SAVE | 982 |
| event | this.btnSetupLoosTime.Click | BtnSetupLoosTime_Click > SaveButton > SaveExcept > FindData_Except | SCP0021_GET_LOSS_TIME_EXCEPT | GET | 688 |
| event | this.btnSetupLoosTime.Click | BtnSetupLoosTime_Click > SaveButton > SaveLossTime | SCP0021_SAVE_LOSS_TIME | SAVE | 881 |
| event | this.btnSetupLoosTime.Click | BtnSetupLoosTime_Click > SaveButton > SaveLossTime > FindData_Main | SCP0021_GET_LOSS_TIME | GET | 635 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_Except | SCP0021_GET_LOSS_TIME_EXCEPT | GET | 688 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=BUILDINGBYDIVISION] | 기타 | 1257 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=LINEBYOPERATION] | 기타 | 1267 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=LOCATIONGROUPBYCAPA] | 기타 | 1263 |
| event | clbPlantSite.SelectedIndexChanged | ClbPlantSite_SelectedIndexChanged | COMMONDATALIST [CODE=BUILDINGBYDIVISION] | 기타 | 464 |
| event | clbPlantSite.SelectedIndexChanged | ClbPlantSite_SelectedIndexChanged | COMMONDATALIST [CODE=LINEBYOPERATION] | 기타 | 475 |
| event | clbPlantSite.SelectedIndexChanged | ClbPlantSite_SelectedIndexChanged | COMMONDATALIST [CODE=LOCATIONGROUPBYCAPA] | 기타 | 468 |
| event | clbBuilding.SelectedIndexChanged | ClbBuilding_SelectedIndexChanged | COMMONDATALIST [CODE=LINEBYOPERATION] | 기타 | 457 |
| event | clbBuilding.SelectedIndexChanged | ClbBuilding_SelectedIndexChanged | COMMONDATALIST [CODE=LOCATIONGROUPBYCAPA] | 기타 | 451 |
| event | clbOperation.SelectedIndexChanged | ClbOperation_SelectedIndexChanged | COMMONDATALIST [CODE=LINEBYOPERATION] | 기타 | 441 |
| button | FindButton | FindButton > FindData_Main | SCP0021_GET_LOSS_TIME | GET | 635 |
| button | SaveButton | SaveButton > SaveExcept | SCP0021_SAVE_LOSS_TIME_EXCEPT | SAVE | 982 |
| button | SaveButton | SaveButton > SaveExcept > FindData_Except | SCP0021_GET_LOSS_TIME_EXCEPT | GET | 688 |
| button | SaveButton | SaveButton > SaveLossTime | SCP0021_SAVE_LOSS_TIME | SAVE | 881 |
| button | SaveButton | SaveButton > SaveLossTime > FindData_Main | SCP0021_GET_LOSS_TIME | GET | 635 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCP0021_GET_LOSS_TIME | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_FACTORY_SN, SCM_MST_LINE_SN, SCM_MST_OPERATION_SN, SCM_MST_SITE, SCP_MST_LOSS_TIME, SCP_MST_LOSS_TIME_BIG |
| SCP0021_GET_LOSS_TIME_EXCEPT | GET | - | SCM_MST_FACTORY_SN, SCM_MST_LINE_SN, SCM_MST_OPERATION_SN, SCM_MST_SITE, SCP_MST_LOSS_TIME_EXCEPT |
| SCP0021_SAVE_LOSS_TIME | SAVE | SCP_MST_LOSS_TIME, SCP_MST_LOSS_TIME_H | SCM_SYS_LOG_BATCH |
| SCP0021_SAVE_LOSS_TIME_EXCEPT | SAVE | SCP_MST_LOSS_TIME_EXCEPT, SCP_MST_LOSS_TIME_EXCEPT_H | SCM_SYS_LOG_BATCH |

### SCP0026

- 이름: AS-IS DemandGrouping, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 SCM0002, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 1, 읽는 표 6. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCP_MST_FINAL_ITEM. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0006, SCP0008, SCP0009, SCP0012, SCP0013, SCP0015, SCP0017, SCP0020, SCP0022, SCP0027, SCP0029, SCP0030, SCP0031, SCP0038, SCP0042, SCP0044, SCP0045, SCP0048, SCP0051, SCP0055, SCP0057, SCP0058, SCP0063, SCP0064, SCP0065, SCP0070, SCP0079, SCP0081, SCP0083, SCP0085, SCP0091, SCP0092, SCP0093, SCP0094, SCP0099, SCP0100, SCP0101, SCP0110, SCP0111, SCP0113, SCP0116, SCP0123, SCP0125, SCP0130, SCP0132, SCP0133

```mermaid
flowchart LR
  SCR["SCP0026"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("COMMONDATALIST [CODE=LOOKUPCOMMON]")]
  E0 --> P0
  E1["button: FindButton"]
  SCR --> E1
  P1[("SCP0026_GET_DEMAND_GROUPING<br/>W 0, R 1")]
  E1 --> P1
  E2["button: SaveButton"]
  SCR --> E2
  P2[("SCP0026_SAVE_DEMAND_GROUPING<br/>W 2, R 0")]
  E2 --> P2
  E2 --> P1
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 149 |
| button | FindButton | FindButton > FindData_Main | SCP0026_GET_DEMAND_GROUPING | GET | 299 |
| button | SaveButton | SaveButton > SaveData | SCP0026_SAVE_DEMAND_GROUPING | SAVE | 386 |
| button | SaveButton | SaveButton > SaveData > FindData_Main | SCP0026_GET_DEMAND_GROUPING | GET | 299 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| SCP0026_GET_DEMAND_GROUPING | GET | - | SCP_MST_FINAL_ITEM |
| SCP0026_SAVE_DEMAND_GROUPING | SAVE | SCP_MST_FINAL_ITEM, SCP_MST_FINAL_ITEM_H | SCM_SYS_LOG_BATCH |

### SCP0029

- 이름: AS-IS ProductionPlanLine_SMALL, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 SCM0002, SCM0002, SCM0002, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 2, 읽는 표 33. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 8: HIST_SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX, SCP_ANL_TACT_TIME, SCP_ANL_WORKING_TIME, SCP_MST_FINAL_ITEM, SCP_MST_ITEM_CELL_CF, SCP_MST_TACT_TIME. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0011, SCP0013, SCP0015, SCP0024, SCP0027, SCP0054, SCP0057, SCP0060, SCP0061, SCP0079, SCP0099, SCP0125

```mermaid
flowchart LR
  SCR["SCP0029"]
  E0["event: this.btnUnfix.Click"]
  SCR --> E0
  P0[("SCP0024_SAVE_PRODUCTION_PLAN_FIX<br/>W 2, R 0")]
  E0 --> P0
  P1[("SCP0013_GET_PRODUCTION_PLAN_LINEBY<br/>W 0, R 29")]
  E0 --> P1
  P2[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P2
  P3[("SCP0009_GET_SHEET_BUCKET_FIX<br/>W 0, R 2")]
  E0 --> P3
  E1["event: this.btnFix.Click"]
  SCR --> E1
  E1 --> P0
  E1 --> P1
  E1 --> P2
  E1 --> P3
  E2["event: this.Load"]
  SCR --> E2
  E2 --> P2
  E2 --> P3
  P4[("DM0003_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E2 --> P4
  P5[("COMMONDATALIST [CODE=LINEBYOPERATION]")]
  E2 --> P5
  P6[("COMMONDATALIST [CODE=PLANDATE]")]
  E2 --> P6
  P7[("COMMONDATALIST [CODE=PLANTYPE]")]
  E2 --> P7
  P8[("COMMONDATALIST [CODE=PLANSEQ]")]
  E2 --> P8
  P9[("COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION]")]
  E2 --> P9
  E3["event: cboOperationGroup.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P5
  E3 --> P9
  E4["event: cboDivision.SelectedIndexChanged"]
  SCR --> E4
  E4 --> P5
  E4 --> P6
  E4 --> P7
  E4 --> P8
  E4 --> P9
  E5["event: clbPlantSite.SelectedIndexChanged"]
  SCR --> E5
  E5 --> P5
  E6["event: cboPlanDate.SelectedIndexChanged"]
  SCR --> E6
  E6 --> P7
  E6 --> P2
  E6 --> P3
  E7["event: cboPlanType.SelectedIndexChanged"]
  SCR --> E7
  E7 --> P8
  E7 --> P2
  E7 --> P3
  E8["event: cboPlanSeq.SelectedIndexChanged"]
  SCR --> E8
  E8 --> P2
  E8 --> P3
  E9["event: this.btnMeasure.Click"]
  SCR --> E9
  E9 --> P2
  E9 --> P3
  E10["button: FindButton"]
  SCR --> E10
  E10 --> P1
  E10 --> P2
  E10 --> P3
  P10[("SCP0013_GET_PLAN_EDIT_INFO<br/>W 0, R 3")]
  E10 --> P10
  E11["button: SaveButton"]
  SCR --> E11
  P11[("SCP0013_SAVE_PRODUCTION_PLAN_LINE_ROW<br/>W 4, R 0")]
  E11 --> P11
  E11 --> P11
  E11 --> P11
  E11 --> P1
  E11 --> P2
  E11 --> P3
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.btnUnfix.Click | btnUnfix_Click > SaveData_FixInfo | SCP0024_SAVE_PRODUCTION_PLAN_FIX | SAVE | 2117 |
| event | this.btnUnfix.Click | btnUnfix_Click > SaveData_FixInfo > FindData_Main | SCP0013_GET_PRODUCTION_PLAN_LINEBY | GET | 1431 |
| event | this.btnUnfix.Click | btnUnfix_Click > SaveData_FixInfo > FindData_Main > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 2623 |
| event | this.btnUnfix.Click | btnUnfix_Click > SaveData_FixInfo > FindData_Main > InitSpread > GetSpdTitle > GetBucketSet | SCP0009_GET_SHEET_BUCKET_FIX | GET | 2647 |
| event | this.btnFix.Click | btnFix_Click > SaveData_FixInfo | SCP0024_SAVE_PRODUCTION_PLAN_FIX | SAVE | 2117 |
| event | this.btnFix.Click | btnFix_Click > SaveData_FixInfo > FindData_Main | SCP0013_GET_PRODUCTION_PLAN_LINEBY | GET | 1431 |
| event | this.btnFix.Click | btnFix_Click > SaveData_FixInfo > FindData_Main > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 2623 |
| event | this.btnFix.Click | btnFix_Click > SaveData_FixInfo > FindData_Main > InitSpread > GetSpdTitle > GetBucketSet | SCP0009_GET_SHEET_BUCKET_FIX | GET | 2647 |
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 2623 |
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle > GetBucketSet | SCP0009_GET_SHEET_BUCKET_FIX | GET | 2647 |
| event | this.Load | Form_Load > InitControls > GetBucketType | DM0003_GET_BUCKET_TYPE_CODE | GET | 1245 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=LINEBYOPERATION] | 기타 | 1300 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANDATE] | 기타 | 1281 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 1286 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 1291 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 1271 |
| event | cboOperationGroup.SelectedIndexChanged | CboOperationGroup_SelectedIndexChanged | COMMONDATALIST [CODE=LINEBYOPERATION] | 기타 | 2528 |
| event | cboOperationGroup.SelectedIndexChanged | CboOperationGroup_SelectedIndexChanged | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 2516 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=LINEBYOPERATION] | 기타 | 1300 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANDATE] | 기타 | 1281 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 1286 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 1291 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 1271 |
| event | clbPlantSite.SelectedIndexChanged | ClbPlantSite_SelectedIndexChanged | COMMONDATALIST [CODE=LINEBYOPERATION] | 기타 | 2500 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 2540 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > Set_FixButtonEnabled > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 2623 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > Set_FixButtonEnabled > InitSpread > GetSpdTitle > GetBucketSet | SCP0009_GET_SHEET_BUCKET_FIX | GET | 2647 |
| event | cboPlanType.SelectedIndexChanged | CboPlanType_SelectedIndexChanged | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 2560 |
| event | cboPlanType.SelectedIndexChanged | CboPlanType_SelectedIndexChanged > Set_FixButtonEnabled > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 2623 |
| event | cboPlanType.SelectedIndexChanged | CboPlanType_SelectedIndexChanged > Set_FixButtonEnabled > InitSpread > GetSpdTitle > GetBucketSet | SCP0009_GET_SHEET_BUCKET_FIX | GET | 2647 |
| event | cboPlanSeq.SelectedIndexChanged | CboPlanSeq_SelectedIndexChanged > Set_FixButtonEnabled > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 2623 |
| event | cboPlanSeq.SelectedIndexChanged | CboPlanSeq_SelectedIndexChanged > Set_FixButtonEnabled > InitSpread > GetSpdTitle > GetBucketSet | SCP0009_GET_SHEET_BUCKET_FIX | GET | 2647 |
| event | this.btnMeasure.Click | BtnMeasure_Click > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 2623 |
| event | this.btnMeasure.Click | BtnMeasure_Click > InitSpread > GetSpdTitle > GetBucketSet | SCP0009_GET_SHEET_BUCKET_FIX | GET | 2647 |
| button | FindButton | FindButton > FindData_Main | SCP0013_GET_PRODUCTION_PLAN_LINEBY | GET | 1431 |
| button | FindButton | FindButton > FindData_Main > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 2623 |
| button | FindButton | FindButton > FindData_Main > InitSpread > GetSpdTitle > GetBucketSet | SCP0009_GET_SHEET_BUCKET_FIX | GET | 2647 |
| button | FindButton | FindButton > Get_IsEditInfo | SCP0013_GET_PLAN_EDIT_INFO | GET | 2229 |
| button | SaveButton | SaveButton > SaveData_Line_DT | SCP0013_SAVE_PRODUCTION_PLAN_LINE_ROW | SAVE | 1847 |
| button | SaveButton | SaveButton > SaveData_Line_DT | SCP0013_SAVE_PRODUCTION_PLAN_LINE_ROW | SAVE | 1848 |
| button | SaveButton | SaveButton > SaveData_Line_DT | SCP0013_SAVE_PRODUCTION_PLAN_LINE_ROW | SAVE | 1849 |
| button | SaveButton | SaveButton > SaveData_Line_DT > FindData_Main | SCP0013_GET_PRODUCTION_PLAN_LINEBY | GET | 1431 |
| button | SaveButton | SaveButton > SaveData_Line_DT > FindData_Main > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 2623 |
| button | SaveButton | SaveButton > SaveData_Line_DT > FindData_Main > InitSpread > GetSpdTitle > GetBucketSet | SCP0009_GET_SHEET_BUCKET_FIX | GET | 2647 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| SCP0009_GET_SHEET_BUCKET_FIX | GET | - | SCM_MST_DIVISION, SCM_SYS_CALENDAR_M |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0011_GET_LAST_PLAN_VERSION | GET | - | - |
| SCP0011_SAVE_PRODUCTION_PLAN_LINE | SAVE | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX, SCP_ANL_PRODUCTION_PLAN_FIX_H, SCP_ANL_PRODUCTION_PLAN_H | SCM_MST_DIVISION, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_SYS_LOG_BATCH |
| SCP0013_GET_PLAN_EDIT_INFO | GET | - | SCM_MST_PLAN_DETAIL, SCM_MST_SITE, SCM_SYS_CALENDAR_M |
| SCP0013_GET_PRODUCTION_PLAN_LINEBY | GET | - | HIST_SCP_ANL_PRODUCTION_PLAN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_PRODUCT_RESULT_V, SCM_MST_BOM_SN, SCM_MST_DIVISION, SCM_MST_FINAL_ITEM_V, SCM_MST_ITEM_CLASS_M, SCM_MST_ITEM_CONV_CALC_SN, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_MST_ITEM_SN, SCM_MST_LINE_OSP, SCM_MST_LINE_SN, SCM_MST_PLANT_SN, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCM_MST_SITE_ITEM_PRIORITY, SCM_MST_TITLESET_USER, SCM_MST_VENDOR, SCM_SYS_CALENDAR_M, SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX, SCP_ANL_TACT_TIME, SCP_ANL_WORKING_TIME, SCP_MST_FINAL_ITEM, SCP_MST_FINAL_ITEM_V, SCP_MST_ITEM_CELL_CF, SCP_MST_OUTSOURCING_CAPA, SCP_MST_TACT_TIME, SCP_MST_TACT_TIME_OSP |
| SCP0024_SAVE_PRODUCTION_PLAN_FIX | SAVE | SCP_ANL_PRODUCTION_PLAN_FIX, SCP_ANL_PRODUCTION_PLAN_FIX_H | SCM_SYS_LOG_BATCH |
| SCP0013_SAVE_PRODUCTION_PLAN_LINE_ROW | SAVE | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX, SCP_ANL_PRODUCTION_PLAN_FIX_H, SCP_ANL_PRODUCTION_PLAN_H | - |

### SCP0032

- 이름: AS-IS -, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 0, 읽는 표 0. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 0

### SCP0034

- 이름: AS-IS PSI_Electrode, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 SCM0002, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 0, 읽는 표 8. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 2: SCM_DNM_EXFACTORY_RESULT, SCP_PLN_PLANT_ONHAND

```mermaid
flowchart LR
  SCR["SCP0034"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P0
  P1[("DM0003_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E0 --> P1
  E1["button: FindButton"]
  SCR --> E1
  P2[("SCP0034_GET_ELECTRODE_PSI<br/>W 0, R 7")]
  E1 --> P2
  E1 --> P0
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 811 |
| event | this.Load | Form_Load > InitControls > GetBucketType | DM0003_GET_BUCKET_TYPE_CODE | GET | 225 |
| button | FindButton | FindButton > FindData_Main | SCP0034_GET_ELECTRODE_PSI | GET | 586 |
| button | FindButton | FindButton > FindData_Main > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 811 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0034_GET_ELECTRODE_PSI | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_EXFACTORY_RESULT, SCM_DNM_PRODUCT_RESULT_V, SCM_MST_ITEM_SN, SCM_MST_SITE, SCM_SYS_CALENDAR_M, SCP_PLN_PLANT_ONHAND |

### SCP0035

- 이름: AS-IS JigMaster, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 1, 읽는 표 2. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 0. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0015, SCP0036

```mermaid
flowchart LR
  SCR["SCP0035"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("YESORNO")]
  E0 --> P0
  E1["button: FindButton"]
  SCR --> E1
  P1[("SCP0035_GET_JIG_MASTER<br/>W 0, R 2")]
  E1 --> P1
  E2["button: SaveButton"]
  SCR --> E2
  P2[("SCP0035_SAVE_JIG_MASTER<br/>W 2, R 0")]
  E2 --> P2
  E2 --> P1
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > InitControls | YESORNO | 기타 | 114 |
| button | FindButton | FindButton > FindData | SCP0035_GET_JIG_MASTER | GET | 234 |
| button | SaveButton | SaveButton > SaveData | SCP0035_SAVE_JIG_MASTER | SAVE | 370 |
| button | SaveButton | SaveButton > SaveData > FindData | SCP0035_GET_JIG_MASTER | GET | 234 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0035_GET_JIG_MASTER | GET | - | SCM_MST_SITE, SCP_MST_JIG |
| SCP0035_SAVE_JIG_MASTER | SAVE | SCP_MST_JIG, SCP_MST_JIG_H | SCM_SYS_LOG_BATCH |

### SCP0036

- 이름: AS-IS JigItem, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 SCM0002, SCM0002, SCM0002, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 1, 읽는 표 7. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 0. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0015

```mermaid
flowchart LR
  SCR["SCP0036"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("YESORNO")]
  E0 --> P0
  E1["button: FindButton"]
  SCR --> E1
  P1[("SCP0036_GET_JIG_ITEM<br/>W 0, R 4")]
  E1 --> P1
  E2["button: SaveButton"]
  SCR --> E2
  P2[("SCP0036_SAVE_JIG_ITEM<br/>W 2, R 0")]
  E2 --> P2
  E2 --> P1
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > InitControls | YESORNO | 기타 | 119 |
| button | FindButton | FindButton > FindData | SCP0036_GET_JIG_ITEM | GET | 227 |
| button | SaveButton | SaveButton > SaveData | SCP0036_SAVE_JIG_ITEM | SAVE | 371 |
| button | SaveButton | SaveButton > SaveData > FindData | SCP0036_GET_JIG_ITEM | GET | 227 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| SCP0036_GET_JIG_ITEM | GET | - | SCM_MST_ITEM_SN, SCM_MST_SITE, SCP_MST_JIG, SCP_MST_JIG_ITEM |
| SCP0036_SAVE_JIG_ITEM | SAVE | SCP_MST_JIG_ITEM, SCP_MST_JIG_ITEM_H | SCM_SYS_LOG_BATCH |

### SCP0038

- 이름: AS-IS GlobalPSI_small, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 SCM0002, SCM0002, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 0, 읽는 표 19. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 6: DM_PLN_SALES_PLAN_RESULT, SCM_DNM_EXFACTORY_RESULT, SCP_ANL_PSI_GLOBAL_SMALL, SCP_ANL_TACT_TIME, SCP_ANL_WORKING_TIME, SCP_MST_FINAL_ITEM

```mermaid
flowchart LR
  SCR["SCP0038"]
  E0["event: this.btnMeasure.Click"]
  SCR --> E0
  P0[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P0
  E1["event: this.Load"]
  SCR --> E1
  E1 --> P0
  P1[("DM0003_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E1 --> P1
  P2[("SCP0038_GET_CELLTYPE_EM0101<br/>W 0, R 1")]
  E1 --> P2
  E2["button: FindButton"]
  SCR --> E2
  P3[("SCP0038_GET_GLOBAL_PSI_SMALL<br/>W 0, R 17")]
  E2 --> P3
  E2 --> P0
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.btnMeasure.Click | btnMeasure_Click > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 806 |
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 806 |
| event | this.Load | Form_Load > InitControls > GetBucketType | DM0003_GET_BUCKET_TYPE_CODE | GET | 764 |
| event | this.Load | Form_Load > InitControls > GetEm0101 | SCP0038_GET_CELLTYPE_EM0101 | GET | 789 |
| button | FindButton | FindButton > FindData_Main | SCP0038_GET_GLOBAL_PSI_SMALL | GET | 529 |
| button | FindButton | FindButton > FindData_Main > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 806 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0038_GET_CELLTYPE_EM0101 | GET | - | SCM_MST_ITEM_CLASS_SN |
| SCP0038_GET_GLOBAL_PSI_SMALL | GET | - | DM_PLN_SALES_PLAN_RESULT, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_EXFACTORY_RESULT, SCM_DNM_PRODUCT_RESULT_V, SCM_MST_FINAL_ITEM_V, SCM_MST_ITEM_SN, SCM_MST_MODEL_FINAL_ITEM_BOM_V, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCP_ANL_PSI_GLOBAL_SMALL, SCP_ANL_TACT_TIME, SCP_ANL_WORKING_TIME, SCP_MST_BOD_N_V, SCP_MST_FINAL_ITEM, SCP_MST_FINAL_ITEM_V |

### SCP0040

- 이름: AS-IS CharacteristicCapacity, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 SCM0002, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 1, 읽는 표 6. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 2: SCP_MST_CHAR_CAPA, SCP_MST_TACT_TIME. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0015

```mermaid
flowchart LR
  SCR["SCP0040"]
  E0["button: FindButton"]
  SCR --> E0
  P0[("SCP0040_GET_CHARACTERISTIC_CAPA<br/>W 0, R 5")]
  E0 --> P0
  E1["button: SaveButton"]
  SCR --> E1
  P1[("SCP0040_SAVE_CHARACTERISTIC_CAPA<br/>W 2, R 0")]
  E1 --> P1
  E1 --> P0
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| button | FindButton | FindButton > FindData_Main | SCP0040_GET_CHARACTERISTIC_CAPA | GET | 395 |
| button | SaveButton | SaveButton > SaveData | SCP0040_SAVE_CHARACTERISTIC_CAPA | SAVE | 329 |
| button | SaveButton | SaveButton > SaveData > FindData_Main | SCP0040_GET_CHARACTERISTIC_CAPA | GET | 395 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCP0040_GET_CHARACTERISTIC_CAPA | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_SITE, SCM_MST_SITE_ITEM_PRIORITY, SCP_MST_CHAR_CAPA, SCP_MST_TACT_TIME |
| SCP0040_SAVE_CHARACTERISTIC_CAPA | SAVE | SCP_MST_CHAR_CAPA, SCP_MST_CHAR_CAPA_H | SCM_SYS_LOG_BATCH |

### SCP0042

- 이름: AS-IS TactTime_Test, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 SCM0002, AS-IS 소스 Y, TO-BE 소스 N
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0037
- 쓰는 표 2, 읽는 표 16. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 5: DM_PLN_MKT_FCST, SCP_MST_FINAL_ITEM, SCP_MST_TACT_TIME, SCP_MST_TACT_TIME_BIG, SCP_MST_TACT_TIME_EXCEPT. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0013, SCP0020, SCP0027, SCP0029, SCP0040, SCP0048, SCP0057, SCP0123

```mermaid
flowchart LR
  SCR["SCP0042"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("COMMONDATALIST [CODE=LOOKUPCOMMON]")]
  E0 --> P0
  P1[("YESORNO")]
  E0 --> P1
  P2[("COMMONDATALIST [CODE=LINEBYOPERATION]")]
  E0 --> P2
  E0 --> P2
  E1["event: cboDivision.SelectedIndexChanged"]
  SCR --> E1
  E1 --> P2
  E1 --> P2
  E2["event: clbPlantSite.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P2
  E3["event: spdMain.CellDoubleClick"]
  SCR --> E3
  P3[("SCP0020_GET_TACT_TIME_EXCEPT<br/>W 0, R 3")]
  E3 --> P3
  E4["event: spdMain.CellClick"]
  SCR --> E4
  E4 --> P2
  E5["button: FindButton"]
  SCR --> E5
  P4[("SCP0020_GET_TACT_TIME<br/>W 0, R 13")]
  E5 --> P4
  E5 --> P2
  E6["button: SaveButton"]
  SCR --> E6
  P5[("SCP0020_SAVE_TACT_TIME_EXCEPT<br/>W 2, R 0")]
  E6 --> P5
  E6 --> P3
  P6[("SCP0020_SAVE_TACT_TIME<br/>W 4, R 0")]
  E6 --> P6
  E6 --> P4
  E6 --> P2
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 172 |
| event | this.Load | Form_Load > InitControls | YESORNO | 기타 | 170 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=LINEBYOPERATION] | 기타 | 247 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=LINEBYOPERATION] | 기타 | 250 |
| event | cboDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=LINEBYOPERATION] | 기타 | 247 |
| event | cboDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=LINEBYOPERATION] | 기타 | 250 |
| event | clbPlantSite.SelectedIndexChanged | ClbPlantSite_SelectedIndexChanged | COMMONDATALIST [CODE=LINEBYOPERATION] | 기타 | 1310 |
| event | spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_Except | SCP0020_GET_TACT_TIME_EXCEPT | GET | 678 |
| event | spdMain.CellClick | SpdMain_CellClick | COMMONDATALIST [CODE=LINEBYOPERATION] | 기타 | 1355 |
| button | FindButton | FindButton > FindData_Main | SCP0020_GET_TACT_TIME | GET | 596 |
| button | FindButton | FindButton > FindData_Main | COMMONDATALIST [CODE=LINEBYOPERATION] | 기타 | 584 |
| button | SaveButton | SaveButton > SaveData_Except | SCP0020_SAVE_TACT_TIME_EXCEPT | SAVE | 1076 |
| button | SaveButton | SaveButton > SaveData_Except > FindData_Except | SCP0020_GET_TACT_TIME_EXCEPT | GET | 678 |
| button | SaveButton | SaveButton > SaveData_Main | SCP0020_SAVE_TACT_TIME | SAVE | 853 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main | SCP0020_GET_TACT_TIME | GET | 596 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main | COMMONDATALIST [CODE=LINEBYOPERATION] | 기타 | 584 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| SCP0020_GET_TACT_TIME | GET | - | DM_PLN_MKT_FCST, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCM_MST_LINE_SN, SCM_MST_MODEL_FINAL_ITEM_BOM_V, SCM_MST_PLANT_SN, SCM_MST_SITE, SCM_MST_SITE_ITEM_PRIORITY, SCP_MST_FINAL_ITEM, SCP_MST_LOSS_TIME, SCP_MST_TACT_TIME, SCP_MST_TACT_TIME_BIG, SCP_MST_TACT_TIME_EXCEPT |
| SCP0020_GET_TACT_TIME_EXCEPT | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_MST_TACT_TIME, SCP_MST_TACT_TIME_EXCEPT |
| SCP0020_SAVE_TACT_TIME | SAVE | SCP_MST_TACT_TIME, SCP_MST_TACT_TIME_EXCEPT, SCP_MST_TACT_TIME_EXCEPT_H, SCP_MST_TACT_TIME_H | SCM_SYS_LOG_BATCH |
| SCP0020_SAVE_TACT_TIME_EXCEPT | SAVE | SCP_MST_TACT_TIME_EXCEPT, SCP_MST_TACT_TIME_EXCEPT_H | SCM_SYS_LOG_BATCH |

### SCP0043

- 이름: AS-IS WOCreate, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 0, 읽는 표 0. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 0

```mermaid
flowchart LR
  SCR["SCP0043"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("YESORNO")]
  E0 --> P0
  P1[("COMMONDATALIST_FP [CODE=PLAN_ID]")]
  E0 --> P1
  P2[("COMMONDATALIST_FP [CODE=DIVISION]")]
  E0 --> P2
  P3[("COMMONDATALIST_FP [CODE=SITE]")]
  E0 --> P3
  P4[("COMMONDATALIST_FP [CODE=PLANT]")]
  E0 --> P4
  P5[("COMMONDATALIST_FP [CODE=FACTORY]")]
  E0 --> P5
  P6[("COMMONDATALIST_FP [CODE=OPERATION]")]
  E0 --> P6
  P7[("COMMONDATALIST_FP [CODE=LINE]")]
  E0 --> P7
  E0 --> P1
  E0 --> P4
  E0 --> P5
  E0 --> P6
  E0 --> P7
  E0 --> P5
  E0 --> P6
  E0 --> P7
  E0 --> P6
  E0 --> P7
  E0 --> P7
  E1["event: cboInstance.SelectedIndexChanged"]
  SCR --> E1
  E1 --> P1
  E1 --> P2
  E1 --> P3
  E1 --> P4
  E1 --> P5
  E1 --> P6
  E1 --> P7
  E1 --> P1
  E1 --> P4
  E1 --> P5
  E1 --> P6
  E1 --> P7
  E1 --> P5
  E1 --> P6
  E1 --> P7
  E1 --> P6
  E1 --> P7
  E1 --> P7
  E2["event: drpPlanDate.ValueChanged"]
  SCR --> E2
  E2 --> P1
  E2 --> P2
  E2 --> P3
  E2 --> P4
  E2 --> P5
  E2 --> P6
  E2 --> P7
  E2 --> P1
  E2 --> P4
  E2 --> P5
  E2 --> P6
  E2 --> P7
  E2 --> P5
  E2 --> P6
  E2 --> P7
  E2 --> P6
  E2 --> P7
  E2 --> P7
  E3["event: cboPlanID.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P1
  E3 --> P2
  E3 --> P3
  E3 --> P4
  E3 --> P5
  E3 --> P6
  E3 --> P7
  E3 --> P1
  E3 --> P4
  E3 --> P5
  E3 --> P6
  E3 --> P7
  E3 --> P5
  E3 --> P6
  E3 --> P7
  E3 --> P6
  E3 --> P7
  E3 --> P7
  E4["event: clbDivision.SelectedIndexChanged"]
  SCR --> E4
  E4 --> P1
  E4 --> P2
  E4 --> P3
  E4 --> P4
  E4 --> P5
  E4 --> P6
  E4 --> P7
  E4 --> P1
  E4 --> P4
  E4 --> P5
  E4 --> P6
  E4 --> P7
  E4 --> P5
  E4 --> P6
  E4 --> P7
  E4 --> P6
  E4 --> P7
  E4 --> P7
  E5["event: cboSite.SelectedIndexChanged"]
  SCR --> E5
  E5 --> P1
  E5 --> P2
  E5 --> P3
  E5 --> P4
  E5 --> P5
  E5 --> P6
  E5 --> P7
  E5 --> P1
  E5 --> P4
  E5 --> P5
  E5 --> P6
  E5 --> P7
  E5 --> P5
  E5 --> P6
  E5 --> P7
  E5 --> P6
  E5 --> P7
  E5 --> P7
  E6["event: clbPlant.SelectedIndexChanged"]
  SCR --> E6
  E6 --> P1
  E6 --> P2
  E6 --> P3
  E6 --> P4
  E6 --> P5
  E6 --> P6
  E6 --> P7
  E6 --> P1
  E6 --> P4
  E6 --> P5
  E6 --> P6
  E6 --> P7
  E6 --> P5
  E6 --> P6
  E6 --> P7
  E6 --> P6
  E6 --> P7
  E6 --> P7
  E7["event: clbFactory.SelectedIndexChanged"]
  SCR --> E7
  E7 --> P1
  E7 --> P2
  E7 --> P3
  E7 --> P4
  E7 --> P5
  E7 --> P6
  E7 --> P7
  E7 --> P1
  E7 --> P4
  E7 --> P5
  E7 --> P6
  E7 --> P7
  E7 --> P5
  E7 --> P6
  E7 --> P7
  E7 --> P6
  E7 --> P7
  E7 --> P7
  E8["event: clbOperation.SelectedIndexChanged"]
  SCR --> E8
  E8 --> P1
  E8 --> P2
  E8 --> P3
  E8 --> P4
  E8 --> P5
  E8 --> P6
  E8 --> P7
  E8 --> P1
  E8 --> P4
  E8 --> P5
  E8 --> P6
  E8 --> P7
  E8 --> P5
  E8 --> P6
  E8 --> P7
  E8 --> P6
  E8 --> P7
  E8 --> P7
  E9["event: clbLine.SelectedIndexChanged"]
  SCR --> E9
  E9 --> P1
  E9 --> P2
  E9 --> P3
  E9 --> P4
  E9 --> P5
  E9 --> P6
  E9 --> P7
  E9 --> P1
  E9 --> P4
  E9 --> P5
  E9 --> P6
  E9 --> P7
  E9 --> P5
  E9 --> P6
  E9 --> P7
  E9 --> P6
  E9 --> P7
  E9 --> P7
  E10["button: FindButton"]
  SCR --> E10
  P8[("SCP0043_GET_WO_CREATE<br/>W 0, R 0")]
  E10 --> P8
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > InitControls | YESORNO | 기타 | 109 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST_FP [CODE=PLAN_ID] | 기타 | 199 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST_FP [CODE=DIVISION] | 기타 | 202 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST_FP [CODE=SITE] | 기타 | 203 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST_FP [CODE=PLANT] | 기타 | 211 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST_FP [CODE=FACTORY] | 기타 | 215 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 219 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 223 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST_FP [CODE=PLAN_ID] | 기타 | 233 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST_FP [CODE=PLANT] | 기타 | 247 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST_FP [CODE=FACTORY] | 기타 | 251 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 255 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 259 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST_FP [CODE=FACTORY] | 기타 | 268 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 272 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 276 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 286 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 290 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 301 |
| event | cboInstance.SelectedIndexChanged | CboInstance_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLAN_ID] | 기타 | 199 |
| event | cboInstance.SelectedIndexChanged | CboInstance_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=DIVISION] | 기타 | 202 |
| event | cboInstance.SelectedIndexChanged | CboInstance_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=SITE] | 기타 | 203 |
| event | cboInstance.SelectedIndexChanged | CboInstance_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLANT] | 기타 | 211 |
| event | cboInstance.SelectedIndexChanged | CboInstance_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=FACTORY] | 기타 | 215 |
| event | cboInstance.SelectedIndexChanged | CboInstance_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 219 |
| event | cboInstance.SelectedIndexChanged | CboInstance_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 223 |
| event | cboInstance.SelectedIndexChanged | CboInstance_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLAN_ID] | 기타 | 233 |
| event | cboInstance.SelectedIndexChanged | CboInstance_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLANT] | 기타 | 247 |
| event | cboInstance.SelectedIndexChanged | CboInstance_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=FACTORY] | 기타 | 251 |
| event | cboInstance.SelectedIndexChanged | CboInstance_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 255 |
| event | cboInstance.SelectedIndexChanged | CboInstance_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 259 |
| event | cboInstance.SelectedIndexChanged | CboInstance_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=FACTORY] | 기타 | 268 |
| event | cboInstance.SelectedIndexChanged | CboInstance_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 272 |
| event | cboInstance.SelectedIndexChanged | CboInstance_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 276 |
| event | cboInstance.SelectedIndexChanged | CboInstance_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 286 |
| event | cboInstance.SelectedIndexChanged | CboInstance_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 290 |
| event | cboInstance.SelectedIndexChanged | CboInstance_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 301 |
| event | drpPlanDate.ValueChanged | DrpPlanDate_ValueChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLAN_ID] | 기타 | 199 |
| event | drpPlanDate.ValueChanged | DrpPlanDate_ValueChanged > SetChangedControl | COMMONDATALIST_FP [CODE=DIVISION] | 기타 | 202 |
| event | drpPlanDate.ValueChanged | DrpPlanDate_ValueChanged > SetChangedControl | COMMONDATALIST_FP [CODE=SITE] | 기타 | 203 |
| event | drpPlanDate.ValueChanged | DrpPlanDate_ValueChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLANT] | 기타 | 211 |
| event | drpPlanDate.ValueChanged | DrpPlanDate_ValueChanged > SetChangedControl | COMMONDATALIST_FP [CODE=FACTORY] | 기타 | 215 |
| event | drpPlanDate.ValueChanged | DrpPlanDate_ValueChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 219 |
| event | drpPlanDate.ValueChanged | DrpPlanDate_ValueChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 223 |
| event | drpPlanDate.ValueChanged | DrpPlanDate_ValueChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLAN_ID] | 기타 | 233 |
| event | drpPlanDate.ValueChanged | DrpPlanDate_ValueChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLANT] | 기타 | 247 |
| event | drpPlanDate.ValueChanged | DrpPlanDate_ValueChanged > SetChangedControl | COMMONDATALIST_FP [CODE=FACTORY] | 기타 | 251 |
| event | drpPlanDate.ValueChanged | DrpPlanDate_ValueChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 255 |
| event | drpPlanDate.ValueChanged | DrpPlanDate_ValueChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 259 |
| event | drpPlanDate.ValueChanged | DrpPlanDate_ValueChanged > SetChangedControl | COMMONDATALIST_FP [CODE=FACTORY] | 기타 | 268 |
| event | drpPlanDate.ValueChanged | DrpPlanDate_ValueChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 272 |
| event | drpPlanDate.ValueChanged | DrpPlanDate_ValueChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 276 |
| event | drpPlanDate.ValueChanged | DrpPlanDate_ValueChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 286 |
| event | drpPlanDate.ValueChanged | DrpPlanDate_ValueChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 290 |
| event | drpPlanDate.ValueChanged | DrpPlanDate_ValueChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 301 |
| event | cboPlanID.SelectedIndexChanged | CboPlanID_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLAN_ID] | 기타 | 199 |
| event | cboPlanID.SelectedIndexChanged | CboPlanID_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=DIVISION] | 기타 | 202 |
| event | cboPlanID.SelectedIndexChanged | CboPlanID_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=SITE] | 기타 | 203 |
| event | cboPlanID.SelectedIndexChanged | CboPlanID_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLANT] | 기타 | 211 |
| event | cboPlanID.SelectedIndexChanged | CboPlanID_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=FACTORY] | 기타 | 215 |
| event | cboPlanID.SelectedIndexChanged | CboPlanID_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 219 |
| event | cboPlanID.SelectedIndexChanged | CboPlanID_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 223 |
| event | cboPlanID.SelectedIndexChanged | CboPlanID_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLAN_ID] | 기타 | 233 |
| event | cboPlanID.SelectedIndexChanged | CboPlanID_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLANT] | 기타 | 247 |
| event | cboPlanID.SelectedIndexChanged | CboPlanID_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=FACTORY] | 기타 | 251 |
| event | cboPlanID.SelectedIndexChanged | CboPlanID_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 255 |
| event | cboPlanID.SelectedIndexChanged | CboPlanID_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 259 |
| event | cboPlanID.SelectedIndexChanged | CboPlanID_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=FACTORY] | 기타 | 268 |
| event | cboPlanID.SelectedIndexChanged | CboPlanID_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 272 |
| event | cboPlanID.SelectedIndexChanged | CboPlanID_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 276 |
| event | cboPlanID.SelectedIndexChanged | CboPlanID_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 286 |
| event | cboPlanID.SelectedIndexChanged | CboPlanID_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 290 |
| event | cboPlanID.SelectedIndexChanged | CboPlanID_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 301 |
| event | clbDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLAN_ID] | 기타 | 199 |
| event | clbDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=DIVISION] | 기타 | 202 |
| event | clbDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=SITE] | 기타 | 203 |
| event | clbDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLANT] | 기타 | 211 |
| event | clbDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=FACTORY] | 기타 | 215 |
| event | clbDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 219 |
| event | clbDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 223 |
| event | clbDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLAN_ID] | 기타 | 233 |
| event | clbDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLANT] | 기타 | 247 |
| event | clbDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=FACTORY] | 기타 | 251 |
| event | clbDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 255 |
| event | clbDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 259 |
| event | clbDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=FACTORY] | 기타 | 268 |
| event | clbDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 272 |
| event | clbDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 276 |
| event | clbDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 286 |
| event | clbDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 290 |
| event | clbDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 301 |
| event | cboSite.SelectedIndexChanged | CboSite_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLAN_ID] | 기타 | 199 |
| event | cboSite.SelectedIndexChanged | CboSite_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=DIVISION] | 기타 | 202 |
| event | cboSite.SelectedIndexChanged | CboSite_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=SITE] | 기타 | 203 |
| event | cboSite.SelectedIndexChanged | CboSite_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLANT] | 기타 | 211 |
| event | cboSite.SelectedIndexChanged | CboSite_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=FACTORY] | 기타 | 215 |
| event | cboSite.SelectedIndexChanged | CboSite_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 219 |
| event | cboSite.SelectedIndexChanged | CboSite_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 223 |
| event | cboSite.SelectedIndexChanged | CboSite_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLAN_ID] | 기타 | 233 |
| event | cboSite.SelectedIndexChanged | CboSite_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLANT] | 기타 | 247 |
| event | cboSite.SelectedIndexChanged | CboSite_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=FACTORY] | 기타 | 251 |
| event | cboSite.SelectedIndexChanged | CboSite_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 255 |
| event | cboSite.SelectedIndexChanged | CboSite_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 259 |
| event | cboSite.SelectedIndexChanged | CboSite_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=FACTORY] | 기타 | 268 |
| event | cboSite.SelectedIndexChanged | CboSite_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 272 |
| event | cboSite.SelectedIndexChanged | CboSite_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 276 |
| event | cboSite.SelectedIndexChanged | CboSite_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 286 |
| event | cboSite.SelectedIndexChanged | CboSite_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 290 |
| event | cboSite.SelectedIndexChanged | CboSite_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 301 |
| event | clbPlant.SelectedIndexChanged | ClbPlant_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLAN_ID] | 기타 | 199 |
| event | clbPlant.SelectedIndexChanged | ClbPlant_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=DIVISION] | 기타 | 202 |
| event | clbPlant.SelectedIndexChanged | ClbPlant_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=SITE] | 기타 | 203 |
| event | clbPlant.SelectedIndexChanged | ClbPlant_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLANT] | 기타 | 211 |
| event | clbPlant.SelectedIndexChanged | ClbPlant_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=FACTORY] | 기타 | 215 |
| event | clbPlant.SelectedIndexChanged | ClbPlant_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 219 |
| event | clbPlant.SelectedIndexChanged | ClbPlant_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 223 |
| event | clbPlant.SelectedIndexChanged | ClbPlant_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLAN_ID] | 기타 | 233 |
| event | clbPlant.SelectedIndexChanged | ClbPlant_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLANT] | 기타 | 247 |
| event | clbPlant.SelectedIndexChanged | ClbPlant_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=FACTORY] | 기타 | 251 |
| event | clbPlant.SelectedIndexChanged | ClbPlant_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 255 |
| event | clbPlant.SelectedIndexChanged | ClbPlant_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 259 |
| event | clbPlant.SelectedIndexChanged | ClbPlant_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=FACTORY] | 기타 | 268 |
| event | clbPlant.SelectedIndexChanged | ClbPlant_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 272 |
| event | clbPlant.SelectedIndexChanged | ClbPlant_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 276 |
| event | clbPlant.SelectedIndexChanged | ClbPlant_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 286 |
| event | clbPlant.SelectedIndexChanged | ClbPlant_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 290 |
| event | clbPlant.SelectedIndexChanged | ClbPlant_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 301 |
| event | clbFactory.SelectedIndexChanged | ClbFactory_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLAN_ID] | 기타 | 199 |
| event | clbFactory.SelectedIndexChanged | ClbFactory_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=DIVISION] | 기타 | 202 |
| event | clbFactory.SelectedIndexChanged | ClbFactory_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=SITE] | 기타 | 203 |
| event | clbFactory.SelectedIndexChanged | ClbFactory_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLANT] | 기타 | 211 |
| event | clbFactory.SelectedIndexChanged | ClbFactory_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=FACTORY] | 기타 | 215 |
| event | clbFactory.SelectedIndexChanged | ClbFactory_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 219 |
| event | clbFactory.SelectedIndexChanged | ClbFactory_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 223 |
| event | clbFactory.SelectedIndexChanged | ClbFactory_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLAN_ID] | 기타 | 233 |
| event | clbFactory.SelectedIndexChanged | ClbFactory_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLANT] | 기타 | 247 |
| event | clbFactory.SelectedIndexChanged | ClbFactory_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=FACTORY] | 기타 | 251 |
| event | clbFactory.SelectedIndexChanged | ClbFactory_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 255 |
| event | clbFactory.SelectedIndexChanged | ClbFactory_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 259 |
| event | clbFactory.SelectedIndexChanged | ClbFactory_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=FACTORY] | 기타 | 268 |
| event | clbFactory.SelectedIndexChanged | ClbFactory_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 272 |
| event | clbFactory.SelectedIndexChanged | ClbFactory_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 276 |
| event | clbFactory.SelectedIndexChanged | ClbFactory_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 286 |
| event | clbFactory.SelectedIndexChanged | ClbFactory_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 290 |
| event | clbFactory.SelectedIndexChanged | ClbFactory_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 301 |
| event | clbOperation.SelectedIndexChanged | ClbOperation_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLAN_ID] | 기타 | 199 |
| event | clbOperation.SelectedIndexChanged | ClbOperation_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=DIVISION] | 기타 | 202 |
| event | clbOperation.SelectedIndexChanged | ClbOperation_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=SITE] | 기타 | 203 |
| event | clbOperation.SelectedIndexChanged | ClbOperation_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLANT] | 기타 | 211 |
| event | clbOperation.SelectedIndexChanged | ClbOperation_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=FACTORY] | 기타 | 215 |
| event | clbOperation.SelectedIndexChanged | ClbOperation_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 219 |
| event | clbOperation.SelectedIndexChanged | ClbOperation_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 223 |
| event | clbOperation.SelectedIndexChanged | ClbOperation_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLAN_ID] | 기타 | 233 |
| event | clbOperation.SelectedIndexChanged | ClbOperation_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLANT] | 기타 | 247 |
| event | clbOperation.SelectedIndexChanged | ClbOperation_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=FACTORY] | 기타 | 251 |
| event | clbOperation.SelectedIndexChanged | ClbOperation_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 255 |
| event | clbOperation.SelectedIndexChanged | ClbOperation_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 259 |
| event | clbOperation.SelectedIndexChanged | ClbOperation_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=FACTORY] | 기타 | 268 |
| event | clbOperation.SelectedIndexChanged | ClbOperation_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 272 |
| event | clbOperation.SelectedIndexChanged | ClbOperation_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 276 |
| event | clbOperation.SelectedIndexChanged | ClbOperation_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 286 |
| event | clbOperation.SelectedIndexChanged | ClbOperation_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 290 |
| event | clbOperation.SelectedIndexChanged | ClbOperation_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 301 |
| event | clbLine.SelectedIndexChanged | ClbLine_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLAN_ID] | 기타 | 199 |
| event | clbLine.SelectedIndexChanged | ClbLine_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=DIVISION] | 기타 | 202 |
| event | clbLine.SelectedIndexChanged | ClbLine_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=SITE] | 기타 | 203 |
| event | clbLine.SelectedIndexChanged | ClbLine_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLANT] | 기타 | 211 |
| event | clbLine.SelectedIndexChanged | ClbLine_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=FACTORY] | 기타 | 215 |
| event | clbLine.SelectedIndexChanged | ClbLine_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 219 |
| event | clbLine.SelectedIndexChanged | ClbLine_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 223 |
| event | clbLine.SelectedIndexChanged | ClbLine_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLAN_ID] | 기타 | 233 |
| event | clbLine.SelectedIndexChanged | ClbLine_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=PLANT] | 기타 | 247 |
| event | clbLine.SelectedIndexChanged | ClbLine_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=FACTORY] | 기타 | 251 |
| event | clbLine.SelectedIndexChanged | ClbLine_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 255 |
| event | clbLine.SelectedIndexChanged | ClbLine_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 259 |
| event | clbLine.SelectedIndexChanged | ClbLine_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=FACTORY] | 기타 | 268 |
| event | clbLine.SelectedIndexChanged | ClbLine_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 272 |
| event | clbLine.SelectedIndexChanged | ClbLine_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 276 |
| event | clbLine.SelectedIndexChanged | ClbLine_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=OPERATION] | 기타 | 286 |
| event | clbLine.SelectedIndexChanged | ClbLine_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 290 |
| event | clbLine.SelectedIndexChanged | ClbLine_SelectedIndexChanged > SetChangedControl | COMMONDATALIST_FP [CODE=LINE] | 기타 | 301 |
| button | FindButton | FindButton > FindData_Main | SCP0043_GET_WO_CREATE | GET | 351 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0043_GET_WO_CREATE | GET | - | - |
| PR_UI_GENERAL_COMMAND | 기타 | - | - |
| PR_UI_GENERAL_COMMAND2 | 기타 | - | - |

### SCP0044

- 이름: AS-IS GlobalPSI_ESS, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 SCM0002, SCM0002, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 0, 읽는 표 16. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 6: DM_PLN_SALES_PLAN_RESULT, SCM_DNM_EXFACTORY_RESULT, SCP_ANL_PSI_GLOBAL_ESS, SCP_ANL_TACT_TIME, SCP_ANL_WORKING_TIME, SCP_MST_FINAL_ITEM

```mermaid
flowchart LR
  SCR["SCP0044"]
  E0["event: this.btnMeasure.Click"]
  SCR --> E0
  P0[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P0
  E1["event: this.Load"]
  SCR --> E1
  E1 --> P0
  P1[("DM0003_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E1 --> P1
  E2["button: FindButton"]
  SCR --> E2
  P2[("SCP0044_GET_GLOBAL_PSI_ESS<br/>W 0, R 15")]
  E2 --> P2
  E2 --> P0
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.btnMeasure.Click | btnMeasure_Click > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 775 |
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 775 |
| event | this.Load | Form_Load > InitControls > GetBucketType | DM0003_GET_BUCKET_TYPE_CODE | GET | 753 |
| button | FindButton | FindButton > FindData_Main | SCP0044_GET_GLOBAL_PSI_ESS | GET | 519 |
| button | FindButton | FindButton > FindData_Main > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 775 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0044_GET_GLOBAL_PSI_ESS | GET | - | DM_PLN_SALES_PLAN_RESULT, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_EXFACTORY_RESULT, SCM_DNM_PRODUCT_RESULT_V, SCM_MST_FINAL_ITEM_V, SCM_MST_ITEM_SN, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCP_ANL_PSI_GLOBAL_ESS, SCP_ANL_TACT_TIME, SCP_ANL_WORKING_TIME, SCP_MST_BOD_N_V, SCP_MST_FINAL_ITEM |

### SCP0045

- 이름: AS-IS ShipmentRequest, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 SCM0002, SCM0002, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 1, 읽는 표 21. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 4: DM_PLN_SHIPMENT_REQ, SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_MST_FINAL_ITEM

```mermaid
flowchart LR
  SCR["SCP0045"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("COMMONDATALIST [CODE=PLANTSITEBYDIVISION]")]
  E0 --> P0
  P1[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P1
  P2[("SCM0001_GET_SCP_DAY_PERIOD<br/>W 0, R 1")]
  E0 --> P2
  P3[("DM0003_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E0 --> P3
  P4[("COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION]")]
  E0 --> P4
  E1["event: this.cboDivision.SelectedIndexChanged"]
  SCR --> E1
  E1 --> P4
  E2["event: this.cboBizType.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P4
  E3["button: FindButton"]
  SCR --> E3
  P5[("SCP0045_GET_SHIPMENT_REQUEST<br/>W 0, R 18")]
  E3 --> P5
  E3 --> P0
  E3 --> P1
  E4["button: SaveButton"]
  SCR --> E4
  P6[("SCP0045_SAVE_SHIPMENT_REQUEST<br/>W 2, R 0")]
  E4 --> P6
  E4 --> P5
  E4 --> P0
  E4 --> P1
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > CreateSpread > InitSpread_2 | COMMONDATALIST [CODE=PLANTSITEBYDIVISION] | 기타 | 260 |
| event | this.Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1070 |
| event | this.Load | Form_Load > CreateSpread > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 608 |
| event | this.Load | Form_Load > InitControls > GetBucketType | DM0003_GET_BUCKET_TYPE_CODE | GET | 240 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 229 |
| event | this.cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 229 |
| event | this.cboBizType.SelectedIndexChanged | CboBizType_SelectedIndexChanged | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 374 |
| button | FindButton | FindButton > FindData_Main | SCP0045_GET_SHIPMENT_REQUEST | GET | 548 |
| button | FindButton | FindButton > FindData_Main > InitSpread_2 | COMMONDATALIST [CODE=PLANTSITEBYDIVISION] | 기타 | 260 |
| button | FindButton | FindButton > FindData_Main > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1070 |
| button | SaveButton | SaveButton > SaveData | SCP0045_SAVE_SHIPMENT_REQUEST | SAVE | 901 |
| button | SaveButton | SaveButton > SaveData > FindData_Main | SCP0045_GET_SHIPMENT_REQUEST | GET | 548 |
| button | SaveButton | SaveButton > SaveData > FindData_Main > InitSpread_2 | COMMONDATALIST [CODE=PLANTSITEBYDIVISION] | 기타 | 260 |
| button | SaveButton | SaveButton > SaveData > FindData_Main > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1070 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| PR_SCM_SYS_LOG_BATCH | 기타 | - | SCM_SYS_LOG_BATCH |
| SCM0001_GET_SCP_DAY_PERIOD | GET | - | SCM_SYS_CALENDAR_M |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0045_GET_SHIPMENT_REQUEST | GET | - | DM_PLN_SHIPMENT_REQ, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_CELL_INHOUSE_PLAN_SN, SCM_DNM_PLAN_FROZEN_V, SCM_MST_ITEM_SN, SCM_MST_LOCATION, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCM_SYS_CALENDAR_M, SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_MST_BOD_N_V, SCP_MST_FINAL_ITEM, SCP_PLAN_VERSION_V, SSP_ANL_SHIP_CONFIRM, SSP_ANL_SHIP_PLAN_40, SSP_DNM_STOCK_C, TB_FX_USER |
| SCP0045_SAVE_SHIPMENT_REQUEST | SAVE | DM_PLN_SHIPMENT_REQ, DM_PLN_SHIPMENT_REQ_H | SCM_SYS_LOG_BATCH |

### SCP0046

- 이름: AS-IS ModelAllocation, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 SCM0002, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 1, 읽는 표 7. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 0. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0015, SCP0099, SCP0123

```mermaid
flowchart LR
  SCR["SCP0046"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P0
  P1[("SCM0001_GET_WEEK_MONDAY_PERIOD<br/>W 0, R 1")]
  E0 --> P1
  E1["event: clbDivision.SelectedIndexChanged"]
  SCR --> E1
  P2[("SCP0046_GET_ALLINPUTMODELALLOCATION_EX<br/>W 0, R 2")]
  E1 --> P2
  E2["button: FindButton"]
  SCR --> E2
  P3[("SCP0046_GET_MODEL_ALLOCATION<br/>W 0, R 3")]
  E2 --> P3
  E2 --> P0
  E3["button: SaveButton"]
  SCR --> E3
  P4[("GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEMODELALLOCATION]")]
  E3 --> P4
  P5[("SCP0046_SAVE_MODEL_ALLOCATION_DATASET<br/>W 2, R 0")]
  E3 --> P5
  E3 --> P3
  E3 --> P0
  P6[("PR_SCM_SYS_LOG_BATCH<br/>W 0, R 0")]
  E3 --> P6
  E4["button: InsertButton"]
  SCR --> E4
  E4 --> P2
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1005 |
| event | this.Load | Form_Load > CreateSpread > GetDayRange | SCM0001_GET_WEEK_MONDAY_PERIOD | GET | 988 |
| event | clbDivision.SelectedIndexChanged | cboDivision_SelectedIndexChanged > GetAllPrjRouteModelDivision | SCP0046_GET_ALLINPUTMODELALLOCATION_EX | GET | 381 |
| button | FindButton | FindButton > FindData_Main | SCP0046_GET_MODEL_ALLOCATION | GET | 729 |
| button | FindButton | FindButton > FindData_Main > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1005 |
| button | SaveButton | SaveButton > SaveData_Main | GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEMODELALLOCATION] | 기타 | 877 |
| button | SaveButton | SaveButton > SaveData_Main | SCP0046_SAVE_MODEL_ALLOCATION_DATASET | SAVE | 877 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main | SCP0046_GET_MODEL_ALLOCATION | GET | 729 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1005 |
| button | SaveButton | SaveButton > SaveData_Main > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 1022 |
| button | InsertButton | InsertButton > GetAllPrjRouteModelDivision | SCP0046_GET_ALLINPUTMODELALLOCATION_EX | GET | 381 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0001_GET_WEEK_MONDAY_PERIOD | GET | - | SCM_SYS_CALENDAR_M |
| PR_SCM_SYS_LOG_BATCH | 기타 | - | SCM_SYS_LOG_BATCH |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0046_GET_ALLINPUTMODELALLOCATION | GET | - | SCM_MST_LINE_SN, SCM_MST_SITE, SCM_MST_SITE_ITEM_PRIORITY |
| SCP0046_GET_ALLINPUTMODELALLOCATION_EX | GET | - | SCM_MST_LINE_SN, SCM_MST_SITE, SCM_MST_SITE_ITEM_PRIORITY |
| SCP0046_GET_MODEL_ALLOCATION | GET | - | SCM_MST_ITEM_SN, SCM_SYS_CALENDAR_M, SCP_MST_MODEL_ALLOCATION |
| SCP0046_SAVE_MODEL_ALLOCATION_DATASET | SAVE | SCP_MST_MODEL_ALLOCATION, SCP_MST_MODEL_ALLOCATION_H | - |

### SCP0047

- 이름: AS-IS KPI_Target, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 N
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0111
- 쓰는 표 1, 읽는 표 5. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 0

```mermaid
flowchart LR
  SCR["SCP0047"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("COMMONDATALIST [CODE=CALENDARMONTH]")]
  E0 --> P0
  P1[("COMMONDATALIST [CODE=PERIOD_ || PERIOD_DEFAULT]")]
  E0 --> P1
  P2[("COMMONDATALIST [CODE=PERIOD_{P:VALUE} || PERIOD_DEFAULT]")]
  E0 --> P2
  E1["button: FindButton"]
  SCR --> E1
  P3[("SCP0047_GET_KPI_TARGET<br/>W 0, R 5")]
  E1 --> P3
  E1 --> P0
  E2["button: SaveButton"]
  SCR --> E2
  P4[("GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEKPITARGET]")]
  E2 --> P4
  P5[("SCP0047_SAVE_KPI_TARGET_DATASET<br/>W 2, R 0")]
  E2 --> P5
  E2 --> P3
  E2 --> P0
  P6[("PR_SCM_SYS_LOG_BATCH<br/>W 0, R 0")]
  E2 --> P6
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > CreateSpread > InitSpread > SetCalendar | COMMONDATALIST [CODE=CALENDARMONTH] | 기타 | 186 |
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=PERIOD_ || PERIOD_DEFAULT] | 기타 | 151 |
| event | this.Load | Form_Load > InitControls > SetChangedPeriod | COMMONDATALIST [CODE=PERIOD_{P:VALUE} || PERIOD_DEFAULT] | 기타 | 675 |
| button | FindButton | FindButton > FindData | SCP0047_GET_KPI_TARGET | GET | 280 |
| button | FindButton | FindButton > FindData > InitSpread > SetCalendar | COMMONDATALIST [CODE=CALENDARMONTH] | 기타 | 186 |
| button | SaveButton | SaveButton > SaveData | GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEKPITARGET] | 기타 | 597 |
| button | SaveButton | SaveButton > SaveData | SCP0047_SAVE_KPI_TARGET_DATASET | SAVE | 597 |
| button | SaveButton | SaveButton > SaveData > FindData | SCP0047_GET_KPI_TARGET | GET | 280 |
| button | SaveButton | SaveButton > SaveData > FindData > InitSpread > SetCalendar | COMMONDATALIST [CODE=CALENDARMONTH] | 기타 | 186 |
| button | SaveButton | SaveButton > SaveData > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 738 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| PR_SCM_SYS_LOG_BATCH | 기타 | - | SCM_SYS_LOG_BATCH |
| SCP0047_GET_KPI_TARGET | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_KPI_TARGET, SCM_MST_DIVISION, SCM_MST_SSO_DEPT_INFO, SCM_SYS_CALENDAR_M |
| SCP0047_SAVE_KPI_TARGET_DATASET | SAVE | SCM_KPI_TARGET, SCM_KPI_TARGET_H | - |

### SCP0050

- 이름: AS-IS CAPA_PIC.UIL, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 N
- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): SCP0080
- 쓰는 표 1, 읽는 표 8. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 0. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0006, SCP0015, SCP0049, SCP0052, SCP0201

```mermaid
flowchart LR
  SCR["SCP0050"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0050_GET_CAPA_PIC_USERINFO_POPUP<br/>W 0, R 2")]
  E0 --> P0
  P1[("COMMONDATALIST [CODE=OPERATIONBYLINE]")]
  E0 --> P1
  E0 --> P1
  E1["event: this.btnButtonList.UsrButtonList_Click_D"]
  SCR --> E1
  E1 --> P0
  E2["button: FindButton"]
  SCR --> E2
  E2 --> P0
  P2[("SCP0050_GET_CAPA_PIC<br/>W 0, R 7")]
  E2 --> P2
  E2 --> P2
  E3["event: cboDivision.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P1
  E3 --> P1
  E4["event: clbGroup.SelectedIndexChanged"]
  SCR --> E4
  E4 --> P1
  E4 --> P1
  E5["event: clbPlant.SelectedIndexChanged"]
  SCR --> E5
  E5 --> P1
  E5 --> P1
  E6["event: clbBuilding.SelectedIndexChanged"]
  SCR --> E6
  E6 --> P1
  E6 --> P1
  E7["event: clbLine.SelectedIndexChanged"]
  SCR --> E7
  E7 --> P1
  E7 --> P1
  E8["event: txtManager.KeyDown"]
  SCR --> E8
  E8 --> P2
  E8 --> P2
  E9["button: SaveButton"]
  SCR --> E9
  P3[("SCP0050_SAVE_CAPA_PIC<br/>W 1, R 0")]
  E9 --> P3
  E9 --> P3
  P4[("SCP0050_GET_USER_ID_CHECK<br/>W 0, R 1")]
  E9 --> P4
  E9 --> P4
  E10["event: this.btnSave.Click"]
  SCR --> E10
  P5[("GENERALPSEUDOBATCH [BATCHID=UPLOAD_PIC]")]
  E10 --> P5
  P6[("FP\CAPA\CAPA_PIC#UPLOAD_PIC")]
  E10 --> P6
  P7[("GENERALEXECUTENONQUERY [BATCHID=DELETE_TMP_CAPA_PIC]")]
  E10 --> P7
  P8[("FP\CAPA\CAPA_PIC#DELETE_TMP_CAPA_PIC")]
  E10 --> P8
  P9[("GENERALEXECUTEQUERY [BATCHID=FILL_CAPA_PIC]")]
  E10 --> P9
  P10[("FP\CAPA\CAPA_PIC#FILL_CAPA_PIC")]
  E10 --> P10
  P11[("GENERALEXECUTEQUERY [BATCHID=MERGE_CAPA_PIC]")]
  E10 --> P11
  P12[("FP\CAPA\CAPA_PIC#MERGE_CAPA_PIC")]
  E10 --> P12
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > FindData | SCP0050_GET_CAPA_PIC_USERINFO_POPUP | GET | 157 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 224 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 214 |
| event | this.btnButtonList.UsrButtonList_Click_Detected | BtnButtonList_UsrButtonList_Click_Detected > FindButton > FindData | SCP0050_GET_CAPA_PIC_USERINFO_POPUP | GET | 157 |
| button | FindButton | FindButton > FindData | SCP0050_GET_CAPA_PIC_USERINFO_POPUP | GET | 157 |
| button | FindButton | FindButton > FindData_Main | SCP0050_GET_CAPA_PIC | GET | 407 |
| button | FindButton | FindButton > FindData_Main | SCP0050_GET_CAPA_PIC | GET | 397 |
| event | cboDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 224 |
| event | cboDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 214 |
| event | clbGroup.SelectedIndexChanged | ClbGroup_SelectedIndexChanged | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 792 |
| event | clbGroup.SelectedIndexChanged | ClbGroup_SelectedIndexChanged | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 782 |
| event | clbPlant.SelectedIndexChanged | ClbPlant_SelectedIndexChanged | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 811 |
| event | clbPlant.SelectedIndexChanged | ClbPlant_SelectedIndexChanged | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 801 |
| event | clbBuilding.SelectedIndexChanged | ClbBuilding_SelectedIndexChanged | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 827 |
| event | clbBuilding.SelectedIndexChanged | ClbBuilding_SelectedIndexChanged | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 817 |
| event | clbLine.SelectedIndexChanged | ClbLine_SelectedIndexChanged | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 839 |
| event | clbLine.SelectedIndexChanged | ClbLine_SelectedIndexChanged | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 829 |
| event | txtManager.KeyDown | TxtManager_KeyDown > FindButton > FindData_Main | SCP0050_GET_CAPA_PIC | GET | 407 |
| event | txtManager.KeyDown | TxtManager_KeyDown > FindButton > FindData_Main | SCP0050_GET_CAPA_PIC | GET | 397 |
| button | SaveButton | SaveButton > SaveData_Main | SCP0050_SAVE_CAPA_PIC | SAVE | 568 |
| button | SaveButton | SaveButton > SaveData_Main | SCP0050_SAVE_CAPA_PIC | SAVE | 558 |
| button | SaveButton | SaveButton > SaveData_Main > GetUserIDChk | SCP0050_GET_USER_ID_CHECK | GET | 657 |
| button | SaveButton | SaveButton > SaveData_Main > GetUserIDChk | SCP0050_GET_USER_ID_CHECK | GET | 647 |
| event | this.btnSave.Click | btnSave_Click > SaveToDB | GENERALPSEUDOBATCH [BATCHID=UPLOAD_PIC] | 기타 | 289 |
| event | this.btnSave.Click | btnSave_Click > SaveToDB | FP\CAPA\CAPA_PIC#UPLOAD_PIC | 기타 | 289 |
| event | this.btnSave.Click | btnSave_Click > SaveToDB | GENERALEXECUTENONQUERY [BATCHID=DELETE_TMP_CAPA_PIC] | 기타 | 288 |
| event | this.btnSave.Click | btnSave_Click > SaveToDB | FP\CAPA\CAPA_PIC#DELETE_TMP_CAPA_PIC | 기타 | 288 |
| event | this.btnSave.Click | btnSave_Click > SaveToDB | GENERALEXECUTEQUERY [BATCHID=FILL_CAPA_PIC] | 기타 | 290 |
| event | this.btnSave.Click | btnSave_Click > SaveToDB | FP\CAPA\CAPA_PIC#FILL_CAPA_PIC | 기타 | 290 |
| event | this.btnSave.Click | btnSave_Click > SaveToDB | GENERALEXECUTEQUERY [BATCHID=MERGE_CAPA_PIC] | 기타 | 291 |
| event | this.btnSave.Click | btnSave_Click > SaveToDB | FP\CAPA\CAPA_PIC#MERGE_CAPA_PIC | 기타 | 291 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0050_GET_USER_ID_CHECK | GET | - | SCM_MST_SSO_USER_INFO |
| SCP0050_GET_CAPA_PIC | GET | - | SCM_LINE_M_SN, SCM_MASTER_MANAGER_M_SN, SCM_MST_FACTORY_SN, SCM_MST_SSO_USER_INFO, SCM_OPERATION_M_SN, SCM_SITE_M_SN, SCM_SYS_LOOKUP_VALUE_SN |
| SCP0050_SAVE_CAPA_PIC | SAVE | SCM_MASTER_MANAGER_M_SN | - |
| SCP0050_GET_CAPA_PIC_USERINFO_POPUP | GET | - | SCM_MST_SSO_DEPT_INFO, SCM_MST_SSO_USER_INFO |

### SCP0051

- 이름: AS-IS ProductionPlanTarget, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 SCM0002, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 1, 읽는 표 17. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCP_MST_FINAL_ITEM. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0065

```mermaid
flowchart LR
  SCR["SCP0051"]
  E0["event: this.btnConfirm.Click"]
  SCR --> E0
  P0[("SCP0051_SAVE_PRODUCTION_PLAN_TARGET_CONFIRM<br/>W 1, R 0")]
  E0 --> P0
  P1[("SCP0051_GET_PRODUCTION_PLAN_TARGET<br/>W 0, R 3")]
  E0 --> P1
  E1["event: spdMain.ComboSelChange"]
  SCR --> E1
  P2[("SCP0051_GET_NEW_INFO<br/>W 0, R 12")]
  E1 --> P2
  E1 --> P2
  E1 --> P2
  E1 --> P2
  E2["button: FindButton"]
  SCR --> E2
  E2 --> P1
  E3["button: InsertButton"]
  SCR --> E3
  E3 --> P2
  E3 --> P2
  E3 --> P2
  E4["button: SaveButton"]
  SCR --> E4
  P3[("SCP0051_SAVE_PRODUCTION_PLAN_TARGET<br/>W 1, R 1")]
  E4 --> P3
  E4 --> P1
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.btnConfirm.Click | btnConfirm_Click | SCP0051_SAVE_PRODUCTION_PLAN_TARGET_CONFIRM | SAVE | 863 |
| event | this.btnConfirm.Click | btnConfirm_Click > FindData_Main | SCP0051_GET_PRODUCTION_PLAN_TARGET | GET | 475 |
| event | spdMain.ComboSelChange | SpdMain_ComboSelChange | SCP0051_GET_NEW_INFO | GET | 272 |
| event | spdMain.ComboSelChange | SpdMain_ComboSelChange | SCP0051_GET_NEW_INFO | GET | 287 |
| event | spdMain.ComboSelChange | SpdMain_ComboSelChange | SCP0051_GET_NEW_INFO | GET | 293 |
| event | spdMain.ComboSelChange | SpdMain_ComboSelChange > Get_DataTable_Info | SCP0051_GET_NEW_INFO | GET | 674 |
| button | FindButton | FindButton > FindData_Main | SCP0051_GET_PRODUCTION_PLAN_TARGET | GET | 475 |
| button | InsertButton | InsertButton > InsertRow | SCP0051_GET_NEW_INFO | GET | 716 |
| button | InsertButton | InsertButton > InsertRow | SCP0051_GET_NEW_INFO | GET | 743 |
| button | InsertButton | InsertButton > InsertRow > Get_DataTable_Info | SCP0051_GET_NEW_INFO | GET | 674 |
| button | SaveButton | SaveButton > SaveData_Main | SCP0051_SAVE_PRODUCTION_PLAN_TARGET | SAVE | 607 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main | SCP0051_GET_PRODUCTION_PLAN_TARGET | GET | 475 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCP0050_GET_CAPA_PIC_USERINFO_POPUP | GET | - | SCM_MST_SSO_DEPT_INFO, SCM_MST_SSO_USER_INFO |
| SCP0051_GET_NEW_INFO | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_FINAL_ITEM_V, SCM_MST_ITEM_SN, SCM_MST_LINE_OSP, SCM_MST_LINE_SN, SCM_MST_PLAN, SCM_MST_SITE, SCM_MST_SITE_ITEM_PRIORITY, SCM_MST_TACT_TIME_SN, SCP_MST_FINAL_ITEM, SCP_MST_OUTSOURCING_CAPA, SCP_MST_TACT_TIME_OSP |
| SCP0051_GET_PRODUCTION_PLAN_TARGET | GET | - | SCM_MST_SITE, SCP_ANL_PRODUCTION_PLAN_TARGET, SCP_MST_FINAL_ITEM |
| SCP0051_SAVE_PRODUCTION_PLAN_TARGET | SAVE | SCP_ANL_PRODUCTION_PLAN_TARGET | SCM_CODE_LOOKUP_VALUE, SCM_SYS_LOG_BATCH |
| SCP0051_SAVE_PRODUCTION_PLAN_TARGET_CONFIRM | SAVE | SCP_ANL_PRODUCTION_PLAN_TARGET | SCM_SYS_LOG_BATCH |

### SCP0052

- 이름: AS-IS CAPA_Report.UIL, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 0, 읽는 표 25. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 4: SCM_ITEM_LINE_ASSIGN_VER_H_SN, SCM_LOSS_REPORT_VER_H_SN, SCM_TACT_TIME_VER_H_SN, SCM_YIELD_VER_H_SN

```mermaid
flowchart LR
  SCR["SCP0052"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0052_GET_CAPA_REPORT_YIELD_MONITORING_DETAIL<br/>W 0, R 10")]
  E0 --> P0
  P1[("SCP0052_GET_SHEET_CALENDAR_YIELD_MONITORING<br/>W 0, R 2")]
  E0 --> P1
  P2[("SCP0052_GET_SHEET_CALENDAR<br/>W 0, R 1")]
  E0 --> P2
  P3[("COMMONDATALIST [CODE=OPERATIONBYLINE]")]
  E0 --> P3
  P4[("SCP0052_GET_DAY_RANGE<br/>W 0, R 2")]
  E0 --> P4
  E1["button: FindButton"]
  SCR --> E1
  E1 --> P0
  P5[("SCP0052_GET_CAPA_REPORT_YIELD_MONITORING<br/>W 0, R 9")]
  E1 --> P5
  E1 --> P1
  E1 --> P2
  P6[("SCP0052_GET_CAPA_REPORT_TOTAL_YIELD<br/>W 0, R 7")]
  E1 --> P6
  P7[("SCP0052_GET_CAPA_REPORT<br/>W 0, R 13")]
  E1 --> P7
  E2["event: cboDivision.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P3
  E3["event: cboGroup.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P3
  E4["event: clbPlant.SelectedIndexChanged"]
  SCR --> E4
  E4 --> P3
  E5["event: clbBuilding.SelectedIndexChanged"]
  SCR --> E5
  E5 --> P3
  E6["event: clbLine.SelectedIndexChanged"]
  SCR --> E6
  E6 --> P3
  E7["event: this.spdMain.ActiveSheetChanged"]
  SCR --> E7
  E7 --> P4
  E8["event: this.btnColumn.Click"]
  SCR --> E8
  E8 --> P1
  E8 --> P2
  E9["event: txtModelId.KeyDown"]
  SCR --> E9
  E9 --> P5
  E9 --> P1
  E9 --> P2
  E9 --> P6
  E9 --> P7
  E10["event: txtMaterialId.KeyDown"]
  SCR --> E10
  E10 --> P5
  E10 --> P1
  E10 --> P2
  E10 --> P6
  E10 --> P7
  E11["event: txtNickName.KeyDown"]
  SCR --> E11
  E11 --> P5
  E11 --> P1
  E11 --> P2
  E11 --> P6
  E11 --> P7
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > FindData | SCP0052_GET_CAPA_REPORT_YIELD_MONITORING_DETAIL | GET | 152 |
| event | this.Load | Form_Load > CreateSpread > InitSpread > SetSpreadInit > GetSpdTitle2 | SCP0052_GET_SHEET_CALENDAR_YIELD_MONITORING | GET | 799 |
| event | this.Load | Form_Load > CreateSpread > InitSpread > SetSpreadInit > GetSpdTitle | SCP0052_GET_SHEET_CALENDAR | GET | 765 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 275 |
| event | this.Load | Form_Load > InitControls > GetDayRange | SCP0052_GET_DAY_RANGE | GET | 887 |
| button | FindButton | FindButton > FindData | SCP0052_GET_CAPA_REPORT_YIELD_MONITORING_DETAIL | GET | 152 |
| button | FindButton | FindButton > Find_Data > FindData_YieldMonitoring | SCP0052_GET_CAPA_REPORT_YIELD_MONITORING | GET | 704 |
| button | FindButton | FindButton > Find_Data > FindData_YieldMonitoring > SetSpreadInit > GetSpdTitle2 | SCP0052_GET_SHEET_CALENDAR_YIELD_MONITORING | GET | 799 |
| button | FindButton | FindButton > Find_Data > FindData_YieldMonitoring > SetSpreadInit > GetSpdTitle | SCP0052_GET_SHEET_CALENDAR | GET | 765 |
| button | FindButton | FindButton > Find_Data > FindData_TotalYield | SCP0052_GET_CAPA_REPORT_TOTAL_YIELD | GET | 599 |
| button | FindButton | FindButton > Find_Data > FindData_History | SCP0052_GET_CAPA_REPORT | GET | 481 |
| event | cboDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 275 |
| event | cboGroup.SelectedIndexChanged | ClbGroup_SelectedIndexChanged | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 1119 |
| event | clbPlant.SelectedIndexChanged | ClbPlant_SelectedIndexChanged | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 1160 |
| event | clbBuilding.SelectedIndexChanged | ClbBuilding_SelectedIndexChanged | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 1176 |
| event | clbLine.SelectedIndexChanged | ClbLine_SelectedIndexChanged | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 1188 |
| event | this.spdMain.ActiveSheetChanged | SpdMain_ActiveSheetChanged > SetPeriod > GetDayRange | SCP0052_GET_DAY_RANGE | GET | 887 |
| event | this.btnColumn.Click | BtnColumn_Click > InitSpread > SetSpreadInit > GetSpdTitle2 | SCP0052_GET_SHEET_CALENDAR_YIELD_MONITORING | GET | 799 |
| event | this.btnColumn.Click | BtnColumn_Click > InitSpread > SetSpreadInit > GetSpdTitle | SCP0052_GET_SHEET_CALENDAR | GET | 765 |
| event | txtModelId.KeyDown | TxtModelId_KeyDown > FindButton > Find_Data > FindData_YieldMonitoring | SCP0052_GET_CAPA_REPORT_YIELD_MONITORING | GET | 704 |
| event | txtModelId.KeyDown | TxtModelId_KeyDown > FindButton > Find_Data > FindData_YieldMonitoring > SetSpreadInit > GetSpdTitle2 | SCP0052_GET_SHEET_CALENDAR_YIELD_MONITORING | GET | 799 |
| event | txtModelId.KeyDown | TxtModelId_KeyDown > FindButton > Find_Data > FindData_YieldMonitoring > SetSpreadInit > GetSpdTitle | SCP0052_GET_SHEET_CALENDAR | GET | 765 |
| event | txtModelId.KeyDown | TxtModelId_KeyDown > FindButton > Find_Data > FindData_TotalYield | SCP0052_GET_CAPA_REPORT_TOTAL_YIELD | GET | 599 |
| event | txtModelId.KeyDown | TxtModelId_KeyDown > FindButton > Find_Data > FindData_History | SCP0052_GET_CAPA_REPORT | GET | 481 |
| event | txtMaterialId.KeyDown | TxtMaterialId_KeyDown > FindButton > Find_Data > FindData_YieldMonitoring | SCP0052_GET_CAPA_REPORT_YIELD_MONITORING | GET | 704 |
| event | txtMaterialId.KeyDown | TxtMaterialId_KeyDown > FindButton > Find_Data > FindData_YieldMonitoring > SetSpreadInit > GetSpdTitle2 | SCP0052_GET_SHEET_CALENDAR_YIELD_MONITORING | GET | 799 |
| event | txtMaterialId.KeyDown | TxtMaterialId_KeyDown > FindButton > Find_Data > FindData_YieldMonitoring > SetSpreadInit > GetSpdTitle | SCP0052_GET_SHEET_CALENDAR | GET | 765 |
| event | txtMaterialId.KeyDown | TxtMaterialId_KeyDown > FindButton > Find_Data > FindData_TotalYield | SCP0052_GET_CAPA_REPORT_TOTAL_YIELD | GET | 599 |
| event | txtMaterialId.KeyDown | TxtMaterialId_KeyDown > FindButton > Find_Data > FindData_History | SCP0052_GET_CAPA_REPORT | GET | 481 |
| event | txtNickName.KeyDown | TxtNickName_KeyDown > FindButton > Find_Data > FindData_YieldMonitoring | SCP0052_GET_CAPA_REPORT_YIELD_MONITORING | GET | 704 |
| event | txtNickName.KeyDown | TxtNickName_KeyDown > FindButton > Find_Data > FindData_YieldMonitoring > SetSpreadInit > GetSpdTitle2 | SCP0052_GET_SHEET_CALENDAR_YIELD_MONITORING | GET | 799 |
| event | txtNickName.KeyDown | TxtNickName_KeyDown > FindButton > Find_Data > FindData_YieldMonitoring > SetSpreadInit > GetSpdTitle | SCP0052_GET_SHEET_CALENDAR | GET | 765 |
| event | txtNickName.KeyDown | TxtNickName_KeyDown > FindButton > Find_Data > FindData_TotalYield | SCP0052_GET_CAPA_REPORT_TOTAL_YIELD | GET | 599 |
| event | txtNickName.KeyDown | TxtNickName_KeyDown > FindButton > Find_Data > FindData_History | SCP0052_GET_CAPA_REPORT | GET | 481 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0052_GET_CAPA_REPORT_TOTAL_YIELD | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_FACTORY_M_SN, SCM_ITEM_M_SN, SCM_LINE_HIERARCHY_V_SN, SCM_MST_BOM_SN, SCM_MST_YIELD_SN, SCM_SYS_CALENDAR_M |
| SCP0052_GET_CAPA_REPORT_YIELD_MONITORING_DETAIL | GET | - | HIST_SCM_ITEM_LINE_ASSIGN_M_SN, HIST_SCM_YIELD_M_SN, SCM_DIVISION_M_SN, SCM_DNM_DAILY_PRODUCT_RESULT_SN, SCM_LINE_HIERARCHY_V_SN, SCM_MASTER_MANAGER_M_SN, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_MST_SSO_USER_INFO, SCM_MST_YIELD_SN, SCM_PLANT_M_SN |
| SCP0052_GET_CAPA_REPORT | GET | - | SCM_ITEM_LINE_ASSIGN_VER_H_SN, SCM_ITEM_M_SN, SCM_LINE_HIERARCHY_V_SN, SCM_LOSS_M_SN, SCM_LOSS_REPORT_VER_H_SN, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_MST_TACT_TIME_SN, SCM_MST_YIELD_SN, SCM_SYS_CALENDAR_M, SCM_SYS_LOOKUP_VALUE_SN, SCM_TACT_TIME_VER_H_SN, SCM_WORK_CALENDAR_M_SN, SCM_YIELD_VER_H_SN |
| SCP0052_GET_DAY_RANGE | GET | - | SCM_SYS_CALENDAR_M, TB_FX_USER |
| SCP0052_GET_SHEET_CALENDAR_YIELD_MONITORING | GET | - | SCM_MST_SHEET_COLUMNS, SCM_SYS_CALENDAR_M |
| SCP0052_GET_SHEET_CALENDAR | GET | - | SCM_SYS_CALENDAR_M |
| SCP0052_GET_CAPA_REPORT_YIELD_MONITORING | GET | - | HIST_SCM_ITEM_LINE_ASSIGN_M_SN, HIST_SCM_YIELD_M_SN, SCM_DIVISION_M_SN, SCM_DNM_DAILY_PRODUCT_RESULT_SN, SCM_LINE_HIERARCHY_V_SN, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_MST_YIELD_SN, SCM_PLANT_M_SN, SCM_SYS_CALENDAR_M |

### SCP0054

- 이름: AS-IS CAPA_Simulation.UIL, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 0, 읽는 표 22. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 7: SCM_LOSS_VER_H_SN, SCM_MASTER_MANAGER_VER_H_SN, SCM_MASTER_VERSION_INFO_H_SN, SCM_TACT_TIME_VER_H_SN, SCM_WORK_CAL_VER_H_SN, SCM_YIELD_VER_H_SN, SCP_ANL_PRODUCTION_PLAN

```mermaid
flowchart LR
  SCR["SCP0054"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0054_GET_SHEET_CALENDAR<br/>W 0, R 1")]
  E0 --> P0
  E0 --> P0
  P1[("COMMONDATALIST [CODE=PLANDATE]")]
  E0 --> P1
  E0 --> P1
  P2[("COMMONDATALIST [CODE=PLANTYPE]")]
  E0 --> P2
  E0 --> P2
  P3[("COMMONDATALIST [CODE=PLANSEQ]")]
  E0 --> P3
  E0 --> P3
  P4[("SCP0054_GET_DAY_RANGE<br/>W 0, R 2")]
  E0 --> P4
  E0 --> P4
  E1["event: cboDivision.SelectedIndexChanged"]
  SCR --> E1
  E1 --> P1
  E1 --> P1
  E1 --> P2
  E1 --> P2
  E1 --> P3
  E1 --> P3
  E2["event: cboVersionId.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P1
  E2 --> P1
  E2 --> P2
  E2 --> P2
  E2 --> P3
  E2 --> P3
  E3["event: this.btnColumn.Click"]
  SCR --> E3
  E3 --> P0
  E3 --> P0
  E4["event: cboPlanDate.SelectedIndexChanged"]
  SCR --> E4
  E4 --> P2
  E4 --> P2
  E5["event: cboPlanType.SelectedIndexChanged"]
  SCR --> E5
  E5 --> P3
  E5 --> P3
  E6["button: FindButton"]
  SCR --> E6
  P5[("SCP0054_GET_CAPA_SIMULATION<br/>W 0, R 21")]
  E6 --> P5
  E6 --> P5
  E6 --> P0
  E6 --> P0
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > CreateSpread > InitSpread > SetSpreadInit > GetSpdTitle | SCP0054_GET_SHEET_CALENDAR | GET | 681 |
| event | this.Load | Form_Load > CreateSpread > InitSpread > SetSpreadInit > GetSpdTitle | SCP0054_GET_SHEET_CALENDAR | GET | 682 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANDATE] | 기타 | 302 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANDATE] | 기타 | 303 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 306 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 307 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 313 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 314 |
| event | this.Load | Form_Load > InitControls > GetDayRange | SCP0054_GET_DAY_RANGE | GET | 715 |
| event | this.Load | Form_Load > InitControls > GetDayRange | SCP0054_GET_DAY_RANGE | GET | 716 |
| event | cboDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANDATE] | 기타 | 302 |
| event | cboDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANDATE] | 기타 | 303 |
| event | cboDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 306 |
| event | cboDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 307 |
| event | cboDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 313 |
| event | cboDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 314 |
| event | cboVersionId.SelectedIndexChanged | CboVersionId_SelectedIndexChanged | COMMONDATALIST [CODE=PLANDATE] | 기타 | 1221 |
| event | cboVersionId.SelectedIndexChanged | CboVersionId_SelectedIndexChanged | COMMONDATALIST [CODE=PLANDATE] | 기타 | 1222 |
| event | cboVersionId.SelectedIndexChanged | CboVersionId_SelectedIndexChanged | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 1225 |
| event | cboVersionId.SelectedIndexChanged | CboVersionId_SelectedIndexChanged | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 1226 |
| event | cboVersionId.SelectedIndexChanged | CboVersionId_SelectedIndexChanged | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 1232 |
| event | cboVersionId.SelectedIndexChanged | CboVersionId_SelectedIndexChanged | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 1233 |
| event | this.btnColumn.Click | BtnColumn_Click > InitSpread > SetSpreadInit > GetSpdTitle | SCP0054_GET_SHEET_CALENDAR | GET | 681 |
| event | this.btnColumn.Click | BtnColumn_Click > InitSpread > SetSpreadInit > GetSpdTitle | SCP0054_GET_SHEET_CALENDAR | GET | 682 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 1311 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 1312 |
| event | cboPlanType.SelectedIndexChanged | CboPlanType_SelectedIndexChanged | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 1324 |
| event | cboPlanType.SelectedIndexChanged | CboPlanType_SelectedIndexChanged | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 1325 |
| button | FindButton | FindButton > FindData_Main | SCP0054_GET_CAPA_SIMULATION | GET | 607 |
| button | FindButton | FindButton > FindData_Main | SCP0054_GET_CAPA_SIMULATION | GET | 608 |
| button | FindButton | FindButton > FindData_Main > InitSpread > SetSpreadInit > GetSpdTitle | SCP0054_GET_SHEET_CALENDAR | GET | 681 |
| button | FindButton | FindButton > FindData_Main > InitSpread > SetSpreadInit > GetSpdTitle | SCP0054_GET_SHEET_CALENDAR | GET | 682 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0054_GET_CAPA_SIMULATION | GET | - | HIST_SCM_LOSS_M_SN, HIST_SCM_TACT_TIME_M_SN, HIST_SCM_WORK_CALENDAR_M_SN, HIST_SCM_YIELD_M_SN, SCM_DNM_DAILY_PRODUCT_RESULT_SN, SCM_ITEM_M_SN, SCM_LINE_HIERARCHY_V_SN, SCM_LOSS_M_SN, SCM_LOSS_VER_H_SN, SCM_MASTER_MANAGER_VER_H_SN, SCM_MASTER_VERSION_INFO_H_SN, SCM_MST_SSO_USER_INFO, SCM_MST_TACT_TIME_SN, SCM_MST_YIELD_SN, SCM_SYS_CALENDAR_M, SCM_SYS_LOOKUP_VALUE_SN, SCM_TACT_TIME_VER_H_SN, SCM_WORK_CALENDAR_M_SN, SCM_WORK_CAL_VER_H_SN, SCM_YIELD_VER_H_SN, SCP_ANL_PRODUCTION_PLAN |
| SCP0054_GET_DAY_RANGE | GET | - | SCM_SYS_CALENDAR_M, TB_FX_USER |
| SCP0054_GET_SHEET_CALENDAR | GET | - | SCM_SYS_CALENDAR_M |

### SCP0056

- 이름: AS-IS MPP_Result_Mgmt, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 1, 읽는 표 5. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 3: SCM_DNM_MPP, SCM_DNM_MPP_REASON, SCM_DNM_MPP_SNAPSHOT

```mermaid
flowchart LR
  SCR["SCP0056"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("COMMONDATALIST [CODE=OPERATIONBYLINE]")]
  E0 --> P0
  E1["event: cboDivision.SelectedIndexChanged"]
  SCR --> E1
  E1 --> P0
  E2["event: clbGroup.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P0
  E3["event: clbPlant.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P0
  E4["event: clbLine.SelectedIndexChanged"]
  SCR --> E4
  E4 --> P0
  E5["event: this.spdMain.ActiveSheetChanged"]
  SCR --> E5
  E5 --> P0
  E6["button: FindButton"]
  SCR --> E6
  P1[("SCP0056_GET_MPP<br/>W 0, R 4")]
  E6 --> P1
  E7["button: SaveButton"]
  SCR --> E7
  P2[("SCP0056_SET_MPP_NOTE<br/>W 1, R 1")]
  E7 --> P2
  E7 --> P1
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 239 |
| event | cboDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 239 |
| event | clbGroup.SelectedIndexChanged | clbGroup_SelectedIndexChanged | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 1097 |
| event | clbPlant.SelectedIndexChanged | ClbPlantSite_SelectedIndexChanged | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 1117 |
| event | clbLine.SelectedIndexChanged | ClbLine_SelectedIndexChanged | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 358 |
| event | this.spdMain.ActiveSheetChanged | SpdMain_ActiveSheetChanged > SetChangedControl | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 239 |
| button | FindButton | FindButton > Find_Data > FindData_Main | SCP0056_GET_MPP | GET | 874 |
| button | SaveButton | SaveButton | SCP0056_SET_MPP_NOTE | 기타 | 638 |
| button | SaveButton | SaveButton > FindData_Main | SCP0056_GET_MPP | GET | 874 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCP0056_GET_MPP | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_MPP, SCM_DNM_MPP_REASON, SCM_SYS_CALENDAR_M |
| SCP0056_SET_MPP_NOTE | 기타 | SCM_DNM_MPP_REASON | SCM_DNM_MPP_SNAPSHOT, SCM_SYS_LOG_BATCH |

### SCP0057

- 이름: AS-IS ProductionPlanLine_JV, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 SCM0002, SCM0002, SCM0002, SCM0002, SCP0013, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 0, 읽는 표 35. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 8: HIST_SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX, SCP_ANL_TACT_TIME, SCP_ANL_WORKING_TIME, SCP_MST_FINAL_ITEM, SCP_MST_ITEM_CELL_CF, SCP_MST_TACT_TIME

```mermaid
flowchart LR
  SCR["SCP0057"]
  E0["event: this.btnUnfix.Click"]
  SCR --> E0
  P0[("SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET")]
  E0 --> P0
  P1[("SCP0013_GET_PRODUCTION_PLAN_LINEBY<br/>W 0, R 29")]
  E0 --> P1
  P2[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P2
  P3[("PR_SCM_SYS_LOG_BATCH<br/>W 0, R 0")]
  E0 --> P3
  P4[("SCP0013_GET_PLAN_TYPE_SAVE_YN<br/>W 0, R 1")]
  E0 --> P4
  E1["event: this.btnFix.Click"]
  SCR --> E1
  E1 --> P0
  E1 --> P1
  E1 --> P2
  E1 --> P3
  E1 --> P4
  E2["event: this.Load"]
  SCR --> E2
  P5[("UP_FX_GETUSERGROUPAUTHEXTENTIONLIST<br/>W 0, R 5")]
  E2 --> P5
  P6[("COMMONDATALIST [CODE=PLANDATE]")]
  E2 --> P6
  P7[("COMMONDATALIST [CODE=PLANTYPE]")]
  E2 --> P7
  P8[("COMMONDATALIST [CODE=PLANSEQ]")]
  E2 --> P8
  P9[("COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION]")]
  E2 --> P9
  E2 --> P9
  P10[("SCM_SYS_GET_SPREAD_TITLE<br/>W 0, R 2")]
  E2 --> P10
  E2 --> P2
  P11[("SCM0001_GET_SCP_DAILY_PLAN_PERIOD<br/>W 0, R 1")]
  E2 --> P11
  P12[("SCM0001_GET_SCP_DAY_PERIOD<br/>W 0, R 1")]
  E2 --> P12
  P13[("DM0003_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E2 --> P13
  E3["event: this.cboBucketType.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P2
  E4["event: this.chkAll.CheckedChanged"]
  SCR --> E4
  E4 --> P2
  E5["event: cboOperationGroup.SelectedIndexChanged"]
  SCR --> E5
  E5 --> P9
  E5 --> P9
  E6["event: cboDivision.SelectedIndexChanged"]
  SCR --> E6
  E6 --> P11
  E6 --> P6
  E6 --> P7
  E6 --> P8
  E6 --> P9
  E6 --> P9
  E7["event: cboPlanDate.SelectedIndexChanged"]
  SCR --> E7
  E7 --> P7
  E7 --> P2
  E7 --> P12
  E8["event: cboPlanType.SelectedIndexChanged"]
  SCR --> E8
  E8 --> P8
  E8 --> P2
  E9["event: cboPlanSeq.SelectedIndexChanged"]
  SCR --> E9
  E9 --> P2
  E10["event: btnNew.Click"]
  SCR --> E10
  E10 --> P1
  E10 --> P2
  P14[("SCP0013_GET_PLAN_EDIT_INFO<br/>W 0, R 3")]
  E10 --> P14
  E10 --> P4
  E11["event: this.btnMeasure.Click"]
  SCR --> E11
  E11 --> P2
  E12["event: btnW26.Click"]
  SCR --> E12
  E12 --> P12
  E13["event: btnW52.Click"]
  SCR --> E13
  E13 --> P12
  E14["event: btnWLast.Click"]
  SCR --> E14
  E14 --> P12
  E15["button: FindButton"]
  SCR --> E15
  E15 --> P1
  E15 --> P2
  E15 --> P14
  E16["button: SaveButton"]
  SCR --> E16
  P15[("SCP0013_SAVE_PRODUCTION_PLAN_LINE_ROW_DATASET")]
  E16 --> P15
  E16 --> P1
  E16 --> P2
  E16 --> P3
  E16 --> P4
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.btnUnfix.Click | btnUnfix_Click > SaveData_FixInfo | SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET | SAVE | 2604 |
| event | this.btnUnfix.Click | btnUnfix_Click > SaveData_FixInfo > FindData_Main | SCP0013_GET_PRODUCTION_PLAN_LINEBY | GET | 1799 |
| event | this.btnUnfix.Click | btnUnfix_Click > SaveData_FixInfo > FindData_Main > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3404 |
| event | this.btnUnfix.Click | btnUnfix_Click > SaveData_FixInfo > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 3074 |
| event | this.btnUnfix.Click | btnUnfix_Click > Get_IsSaveYn | SCP0013_GET_PLAN_TYPE_SAVE_YN | GET | 2839 |
| event | this.btnFix.Click | btnFix_Click > SaveData_FixInfo | SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET | SAVE | 2604 |
| event | this.btnFix.Click | btnFix_Click > SaveData_FixInfo > FindData_Main | SCP0013_GET_PRODUCTION_PLAN_LINEBY | GET | 1799 |
| event | this.btnFix.Click | btnFix_Click > SaveData_FixInfo > FindData_Main > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3404 |
| event | this.btnFix.Click | btnFix_Click > SaveData_FixInfo > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 3074 |
| event | this.btnFix.Click | btnFix_Click > Get_IsSaveYn | SCP0013_GET_PLAN_TYPE_SAVE_YN | GET | 2839 |
| event | this.Load | Form_Load > FindData_Division | UP_FX_GETUSERGROUPAUTHEXTENTIONLIST | 기타 | 3465 |
| event | this.Load | Form_Load > FindData_Division > SetChangedControl | COMMONDATALIST [CODE=PLANDATE] | 기타 | 1610 |
| event | this.Load | Form_Load > FindData_Division > SetChangedControl | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 1615 |
| event | this.Load | Form_Load > FindData_Division > SetChangedControl | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 1620 |
| event | this.Load | Form_Load > FindData_Division > SetChangedControl | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 1589 |
| event | this.Load | Form_Load > FindData_Division > SetChangedControl | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 1593 |
| event | this.Load | Form_Load > GetSpdTitle2 | SCM_SYS_GET_SPREAD_TITLE | GET | 3124 |
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3404 |
| event | this.Load | Form_Load > InitControls > GetLastRange | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GET | 3419 |
| event | this.Load | Form_Load > InitControls > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 3434 |
| event | this.Load | Form_Load > InitControls > GetBucketType | DM0003_GET_BUCKET_TYPE_CODE | GET | 1522 |
| event | this.cboBucketType.SelectedIndexChanged | cboBucketType_SelectedIndexChanged > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3404 |
| event | this.chkAll.CheckedChanged | ChkAll_CheckedChanged > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3404 |
| event | cboOperationGroup.SelectedIndexChanged | CboOperationGroup_SelectedIndexChanged | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 3274 |
| event | cboOperationGroup.SelectedIndexChanged | CboOperationGroup_SelectedIndexChanged | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 3275 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > GetLastRange | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GET | 3419 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANDATE] | 기타 | 1610 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 1615 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 1620 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 1589 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 1593 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 3304 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > Set_FixButtonEnabled > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3404 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 3434 |
| event | cboPlanType.SelectedIndexChanged | CboPlanType_SelectedIndexChanged | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 3325 |
| event | cboPlanType.SelectedIndexChanged | CboPlanType_SelectedIndexChanged > Set_FixButtonEnabled > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3404 |
| event | cboPlanSeq.SelectedIndexChanged | CboPlanSeq_SelectedIndexChanged > Set_FixButtonEnabled > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3404 |
| event | btnNew.Click | BtnNew_Click > FindData_Main | SCP0013_GET_PRODUCTION_PLAN_LINEBY | GET | 1799 |
| event | btnNew.Click | BtnNew_Click > FindData_Main > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3404 |
| event | btnNew.Click | BtnNew_Click > Get_IsEditInfo | SCP0013_GET_PLAN_EDIT_INFO | GET | 2791 |
| event | btnNew.Click | BtnNew_Click > Get_IsSaveYn | SCP0013_GET_PLAN_TYPE_SAVE_YN | GET | 2839 |
| event | this.btnMeasure.Click | BtnMeasure_Click > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3404 |
| event | btnW26.Click | BtnW26_Click > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 3434 |
| event | btnW52.Click | BtnW52_Click > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 3434 |
| event | btnWLast.Click | BtnWLast_Click > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 3434 |
| button | FindButton | FindButton > FindData_Main | SCP0013_GET_PRODUCTION_PLAN_LINEBY | GET | 1799 |
| button | FindButton | FindButton > FindData_Main > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3404 |
| button | FindButton | FindButton > Get_IsEditInfo | SCP0013_GET_PLAN_EDIT_INFO | GET | 2791 |
| button | SaveButton | SaveButton > SaveData_Line_DT | SCP0013_SAVE_PRODUCTION_PLAN_LINE_ROW_DATASET | SAVE | 2133 |
| button | SaveButton | SaveButton > SaveData_Line_DT > FindData_Main | SCP0013_GET_PRODUCTION_PLAN_LINEBY | GET | 1799 |
| button | SaveButton | SaveButton > SaveData_Line_DT > FindData_Main > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3404 |
| button | SaveButton | SaveButton > SaveData_Line_DT > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 3074 |
| button | SaveButton | SaveButton > SaveData_Line_DT > Get_IsSaveYn | SCP0013_GET_PLAN_TYPE_SAVE_YN | GET | 2839 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| SCM_SYS_GET_SPREAD_TITLE | GET | - | SCM_MST_SHEET_COLUMNS, SCM_MST_TITLESET_USER |
| PR_SCM_SYS_LOG_BATCH | 기타 | - | SCM_SYS_LOG_BATCH |
| SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SCP_DAY_PERIOD | GET | - | SCM_SYS_CALENDAR_M |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0011_GET_LAST_PLAN_VERSION | GET | - | - |
| SCP0013_GET_PLAN_EDIT_INFO | GET | - | SCM_MST_PLAN_DETAIL, SCM_MST_SITE, SCM_SYS_CALENDAR_M |
| SCP0013_GET_PLAN_TYPE_SAVE_YN | GET | - | SCM_MST_MODELING |
| SCP0013_GET_PRODUCTION_PLAN_LINEBY | GET | - | HIST_SCP_ANL_PRODUCTION_PLAN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_PRODUCT_RESULT_V, SCM_MST_BOM_SN, SCM_MST_DIVISION, SCM_MST_FINAL_ITEM_V, SCM_MST_ITEM_CLASS_M, SCM_MST_ITEM_CONV_CALC_SN, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_MST_ITEM_SN, SCM_MST_LINE_OSP, SCM_MST_LINE_SN, SCM_MST_PLANT_SN, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCM_MST_SITE_ITEM_PRIORITY, SCM_MST_TITLESET_USER, SCM_MST_VENDOR, SCM_SYS_CALENDAR_M, SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX, SCP_ANL_TACT_TIME, SCP_ANL_WORKING_TIME, SCP_MST_FINAL_ITEM, SCP_MST_FINAL_ITEM_V, SCP_MST_ITEM_CELL_CF, SCP_MST_OUTSOURCING_CAPA, SCP_MST_TACT_TIME, SCP_MST_TACT_TIME_OSP |
| UP_FX_GETUSERGROUPAUTHEXTENTIONLIST | 기타 | - | SCM_MST_DIVISION, SCM_MST_PLANT_SN, SCM_MST_SITE, SCM_MST_VENDOR, TB_FX_USERGROUPAUTHEXTENTION |

### SCP0058

- 이름: AS-IS Shipment_Plan_FG_JV, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 SCM0002, SCM0002, SCM0002, SCM0002, SCM0002, SCM0002, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 1, 읽는 표 30. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 7: HIST_SCP_ANL_SHIPMENT_PLAN_FG, SCM_DNM_EXFACTORY_RESULT, SCP_ANL_PROBLEM_REPORT_DESC, SCP_ANL_PROBLEM_REPORT_PEGGING, SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_FIX, SCP_MST_FINAL_ITEM. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0009, SCP0010, SCP0015, SCP0025, SCP0059, SCP0062

```mermaid
flowchart LR
  SCR["SCP0058"]
  E0["event: this.clbTeam.SelectedIndexChanged"]
  SCR --> E0
  P0[("COMMONDATALIST [CODE=ENDCUSTOMERBYDIVISION40]")]
  E0 --> P0
  P1[("COMMONDATALIST [CODE=SITEBYENDCUSTOMER40]")]
  E0 --> P1
  E1["event: this.Load"]
  SCR --> E1
  P2[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E1 --> P2
  P3[("COMMONDATALIST [CODE=LOOKUPCOMMON]")]
  E1 --> P3
  E1 --> P3
  P4[("SCM0001_GET_SCP_DAILY_PLAN_PERIOD<br/>W 0, R 1")]
  E1 --> P4
  P5[("DM0003_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E1 --> P5
  P6[("SCM0001_GET_SCP_DAY_PERIOD<br/>W 0, R 1")]
  E1 --> P6
  P7[("COMMONDATALIST [CODE=PLANSEQ]")]
  E1 --> P7
  P8[("COMMONDATALIST [CODE=PLANTYPE]")]
  E1 --> P8
  P9[("COMMONDATALIST [CODE=PLANDATE]")]
  E1 --> P9
  P10[("COMMONDATALIST [CODE=SALESITEBYDIVISION]")]
  E1 --> P10
  P11[("UP_FX_GETUSERGROUPAUTHEXTENTIONLIST<br/>W 0, R 5")]
  E1 --> P11
  E2["event: this.spdMain.CellDoubleClick"]
  SCR --> E2
  P12[("SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM<br/>W 0, R 0")]
  E2 --> P12
  E2 --> P2
  P13[("SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING<br/>W 0, R 0")]
  E2 --> P13
  E3["event: this.cboBucketType.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P2
  E4["event: this.btnMeasure.Click"]
  SCR --> E4
  E4 --> P2
  E5["event: this.btnFix.Click"]
  SCR --> E5
  P14[("SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX_DATASET")]
  E5 --> P14
  P15[("SCP0009_GET_SHIPMENT_PLAN_FG<br/>W 1, R 24")]
  E5 --> P15
  P16[("SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL<br/>W 0, R 25")]
  E5 --> P16
  E5 --> P15
  E5 --> P2
  P17[("PR_SCM_SYS_LOG_BATCH<br/>W 0, R 0")]
  E5 --> P17
  P18[("SCP0013_GET_PLAN_TYPE_SAVE_YN<br/>W 0, R 1")]
  E5 --> P18
  E6["event: this.btnUnfix.Click"]
  SCR --> E6
  E6 --> P14
  E6 --> P15
  E6 --> P16
  E6 --> P15
  E6 --> P2
  E6 --> P17
  E6 --> P18
  E7["event: this.btnNew.Click"]
  SCR --> E7
  E7 --> P15
  E7 --> P16
  E7 --> P15
  E7 --> P2
  E7 --> P18
  E8["event: this.btnColumn.Click"]
  SCR --> E8
  E8 --> P2
  E9["event: this.btnW26.Click"]
  SCR --> E9
  E9 --> P6
  E10["event: this.btnW52.Click"]
  SCR --> E10
  E10 --> P6
  E11["event: this.btnWLast.Click"]
  SCR --> E11
  E11 --> P6
  E12["event: cboDivision.SelectedIndexChanged"]
  SCR --> E12
  E12 --> P4
  E12 --> P7
  E12 --> P8
  E12 --> P9
  E12 --> P10
  E13["event: cboBizType.SelectedIndexChanged"]
  SCR --> E13
  E13 --> P10
  E14["event: cboPlanDate.SelectedIndexChanged"]
  SCR --> E14
  E14 --> P6
  E14 --> P8
  E15["event: cboPlanType.SelectedIndexChanged"]
  SCR --> E15
  E15 --> P7
  E16["button: FindButton"]
  SCR --> E16
  E16 --> P15
  E16 --> P16
  E16 --> P15
  E16 --> P2
  E17["button: SaveButton"]
  SCR --> E17
  P19[("SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_DATASET")]
  E17 --> P19
  E17 --> P15
  E17 --> P16
  E17 --> P15
  E17 --> P2
  E17 --> P17
  E17 --> P18
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.clbTeam.SelectedIndexChanged | clbTeam_SelectedIndexChanged | COMMONDATALIST [CODE=ENDCUSTOMERBYDIVISION40] | 기타 | 4530 |
| event | this.clbTeam.SelectedIndexChanged | clbTeam_SelectedIndexChanged | COMMONDATALIST [CODE=SITEBYENDCUSTOMER40] | 기타 | 4533 |
| event | this.Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3804 |
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 322 |
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 325 |
| event | this.Load | Form_Load > InitControls > GetLastRange | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GET | 3836 |
| event | this.Load | Form_Load > InitControls > GetBucketType | DM0003_GET_BUCKET_TYPE_CODE | GET | 361 |
| event | this.Load | Form_Load > InitControls > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 3850 |
| event | this.Load | Form_Load > InitControls > SetChangedControl > RefreshPlanSeq | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 568 |
| event | this.Load | Form_Load > InitControls > SetChangedControl > RefreshPlanType | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 560 |
| event | this.Load | Form_Load > InitControls > SetChangedControl > RefreshPlanDate | COMMONDATALIST [CODE=PLANDATE] | 기타 | 555 |
| event | this.Load | Form_Load > InitControls > SetChangedControl > RefreshToSite | COMMONDATALIST [CODE=SALESITEBYDIVISION] | 기타 | 543 |
| event | this.Load | Form_Load > FindData_Division | UP_FX_GETUSERGROUPAUTHEXTENTIONLIST | 기타 | 4548 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_PlanProblem | SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM | GET | 3682 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_PlanProblem > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3804 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_PeggingInfo | SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING | GET | 3611 |
| event | this.cboBucketType.SelectedIndexChanged | cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3804 |
| event | this.btnMeasure.Click | btnMeasure_Click > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3804 |
| event | this.btnFix.Click | BtnFix_Click > SaveData_FixInfo | SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX_DATASET | SAVE | 4376 |
| event | this.btnFix.Click | BtnFix_Click > SaveData_FixInfo > FindData_Main | SCP0009_GET_SHIPMENT_PLAN_FG | GET | 1438 |
| event | this.btnFix.Click | BtnFix_Click > SaveData_FixInfo > FindData_Main | SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL | GET | 1486 |
| event | this.btnFix.Click | BtnFix_Click > SaveData_FixInfo > FindData_Main | SCP0009_GET_SHIPMENT_PLAN_FG | GET | 1529 |
| event | this.btnFix.Click | BtnFix_Click > SaveData_FixInfo > FindData_Main > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3804 |
| event | this.btnFix.Click | BtnFix_Click > SaveData_FixInfo > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 4498 |
| event | this.btnFix.Click | BtnFix_Click > Get_IsSaveYn | SCP0013_GET_PLAN_TYPE_SAVE_YN | GET | 3452 |
| event | this.btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo | SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_FIX_DATASET | SAVE | 4376 |
| event | this.btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo > FindData_Main | SCP0009_GET_SHIPMENT_PLAN_FG | GET | 1438 |
| event | this.btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo > FindData_Main | SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL | GET | 1486 |
| event | this.btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo > FindData_Main | SCP0009_GET_SHIPMENT_PLAN_FG | GET | 1529 |
| event | this.btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo > FindData_Main > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3804 |
| event | this.btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 4498 |
| event | this.btnUnfix.Click | BtnUnfix_Click > Get_IsSaveYn | SCP0013_GET_PLAN_TYPE_SAVE_YN | GET | 3452 |
| event | this.btnNew.Click | BtnNew_Click > FindData_Main | SCP0009_GET_SHIPMENT_PLAN_FG | GET | 1438 |
| event | this.btnNew.Click | BtnNew_Click > FindData_Main | SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL | GET | 1486 |
| event | this.btnNew.Click | BtnNew_Click > FindData_Main | SCP0009_GET_SHIPMENT_PLAN_FG | GET | 1529 |
| event | this.btnNew.Click | BtnNew_Click > FindData_Main > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3804 |
| event | this.btnNew.Click | BtnNew_Click > Get_IsSaveYn | SCP0013_GET_PLAN_TYPE_SAVE_YN | GET | 3452 |
| event | this.btnColumn.Click | BtnColumn_Click > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3804 |
| event | this.btnW26.Click | BtnW26_Click > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 3850 |
| event | this.btnW52.Click | BtnW52_Click > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 3850 |
| event | this.btnWLast.Click | BtnWLast_Click > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 3850 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl > GetLastRange | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GET | 3836 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl > RefreshPlanSeq | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 568 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl > RefreshPlanType | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 560 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl > RefreshPlanDate | COMMONDATALIST [CODE=PLANDATE] | 기타 | 555 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl > RefreshToSite | COMMONDATALIST [CODE=SALESITEBYDIVISION] | 기타 | 543 |
| event | cboBizType.SelectedIndexChanged | CboBizType_SelectedIndexChanged > SetToSite > RefreshToSite | COMMONDATALIST [CODE=SALESITEBYDIVISION] | 기타 | 543 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 3850 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > RefreshPlanType | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 560 |
| event | cboPlanType.SelectedIndexChanged | CboPlanType_SelectedIndexChanged > RefreshPlanSeq | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 568 |
| button | FindButton | FindButton > FindData_Main | SCP0009_GET_SHIPMENT_PLAN_FG | GET | 1438 |
| button | FindButton | FindButton > FindData_Main | SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL | GET | 1486 |
| button | FindButton | FindButton > FindData_Main | SCP0009_GET_SHIPMENT_PLAN_FG | GET | 1529 |
| button | FindButton | FindButton > FindData_Main > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3804 |
| button | SaveButton | SaveButton > SaveData_Main | SCP0009_SAVE_ANL_SHIPMENT_PLAN_FG_DATASET | SAVE | 3123 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main | SCP0009_GET_SHIPMENT_PLAN_FG | GET | 1438 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main | SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL | GET | 1486 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main | SCP0009_GET_SHIPMENT_PLAN_FG | GET | 1529 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3804 |
| button | SaveButton | SaveButton > SaveData_Main > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 4498 |
| button | SaveButton | SaveButton > SaveData_Main > Get_IsSaveYn | SCP0013_GET_PLAN_TYPE_SAVE_YN | GET | 3452 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| PR_SCM_SYS_LOG_BATCH | 기타 | - | SCM_SYS_LOG_BATCH |
| SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SCP_DAY_PERIOD | GET | - | SCM_SYS_CALENDAR_M |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0009_GET_SHIPMENT_PLAN_FG | GET | SCP_ANL_SHIPMENT_PLAN_FIX | DM_MST_ITEM_SINGLE_V, HIST_SCP_ANL_SHIPMENT_PLAN_FG, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_EXFACTORY_RESULT, SCM_DNM_SCS_SHIP_RESULT, SCM_ITEM_M_SN, SCM_MST_ITEM_SN, SCM_MST_MODELING, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_PROJECT, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_MST_SSO_DEPT_INFO, SCM_MST_SSO_USER_INFO, SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCP_ANL_BOD_N_V_PLAN_H, SCP_ANL_SHIPMENT_PLAN_FG, SCP_MST_FINAL_ITEM, SCP_PLAN_VERSION_V, SSP_ANL_SHIP_CONFIRM, SSP_MST_MODEL_USER |
| SCP0009_GET_SHIPMENT_PLAN_FG_PEGGING | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_ANL_PROBLEM_REPORT_PEGGING |
| SCP0009_GET_SHIPMENT_PLAN_FG_PROBLEM | GET | - | SCP_ANL_PROBLEM_REPORT_DESC |
| SCP0009_GET_SHIPMENT_PLAN_FG_TITLE_PARAL | GET | - | DM_MST_ITEM_SINGLE_V, HIST_SCP_ANL_SHIPMENT_PLAN_FG, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_EXFACTORY_RESULT, SCM_DNM_SCS_SHIP_RESULT, SCM_ITEM_M_SN, SCM_MST_ITEM_SN, SCM_MST_MODELING, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_PROJECT, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_MST_SSO_DEPT_INFO, SCM_MST_SSO_USER_INFO, SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCP_ANL_BOD_N_V_PLAN_H, SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_FIX, SCP_MST_FINAL_ITEM, SCP_PLAN_VERSION_V, SSP_ANL_SHIP_CONFIRM, SSP_MST_MODEL_USER |
| SCP0013_GET_PLAN_TYPE_SAVE_YN | GET | - | SCM_MST_MODELING |
| UP_FX_GETUSERGROUPAUTHEXTENTIONLIST | 기타 | - | SCM_MST_DIVISION, SCM_MST_PLANT_SN, SCM_MST_SITE, SCM_MST_VENDOR, TB_FX_USERGROUPAUTHEXTENTION |

### SCP0059

- 이름: AS-IS Shipment_Plan_SEMI_JV, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 SCM0002, SCM0002, SCM0002, SCM0002, SCM0002, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 0, 읽는 표 21. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 4: SCM_DNM_EXFACTORY_RESULT, SCP_ANL_SHIPMENT_PLAN_FIX, SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_PLN_PLANT_ONHAND

```mermaid
flowchart LR
  SCR["SCP0059"]
  E0["event: this.btnMeasure.Click"]
  SCR --> E0
  P0[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P0
  E1["event: this.Load"]
  SCR --> E1
  E1 --> P0
  P1[("COMMONDATALIST [CODE=LOOKUPCOMMON]")]
  E1 --> P1
  P2[("SCM0001_GET_SCP_DAILY_PLAN_PERIOD<br/>W 0, R 1")]
  E1 --> P2
  P3[("DM0003_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E1 --> P3
  P4[("SCM0001_GET_SCP_DAY_PERIOD<br/>W 0, R 1")]
  E1 --> P4
  E1 --> P1
  P5[("COMMONDATALIST [CODE=PLANDATE]")]
  E1 --> P5
  P6[("COMMONDATALIST [CODE=PLANTYPE]")]
  E1 --> P6
  P7[("COMMONDATALIST [CODE=PLANSEQ]")]
  E1 --> P7
  P8[("UP_FX_GETUSERGROUPAUTHEXTENTIONLIST<br/>W 0, R 5")]
  E1 --> P8
  E2["event: this.btnFix.Click"]
  SCR --> E2
  P9[("SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_FIX_DATASET")]
  E2 --> P9
  P10[("SCP0010_GET_SHIPMENT_PLAN_SEMI<br/>W 0, R 17")]
  E2 --> P10
  E2 --> P0
  P11[("PR_SCM_SYS_LOG_BATCH<br/>W 0, R 0")]
  E2 --> P11
  P12[("SCP0013_GET_PLAN_TYPE_SAVE_YN<br/>W 0, R 1")]
  E2 --> P12
  E3["event: this.btnUnfix.Click"]
  SCR --> E3
  E3 --> P9
  E3 --> P10
  E3 --> P0
  E3 --> P11
  E3 --> P12
  E4["event: cboDivision.SelectedIndexChanged"]
  SCR --> E4
  E4 --> P2
  E4 --> P1
  E4 --> P5
  E4 --> P6
  E4 --> P7
  E5["event: cboPlanDate.SelectedIndexChanged"]
  SCR --> E5
  E5 --> P6
  E5 --> P4
  E6["event: cboPlanType.SelectedIndexChanged"]
  SCR --> E6
  E6 --> P7
  E7["event: this.btnNew.Click"]
  SCR --> E7
  E7 --> P10
  E7 --> P0
  E7 --> P12
  E8["event: this.btnW26.Click"]
  SCR --> E8
  E8 --> P4
  E9["event: this.btnW52.Click"]
  SCR --> E9
  E9 --> P4
  E10["event: this.btnWLast.Click"]
  SCR --> E10
  E10 --> P4
  E11["button: FindButton"]
  SCR --> E11
  E11 --> P10
  E11 --> P0
  E12["button: SaveButton"]
  SCR --> E12
  P13[("SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_DATASET")]
  E12 --> P13
  E12 --> P10
  E12 --> P0
  E12 --> P11
  E12 --> P12
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.btnMeasure.Click | btnMeasure_Click > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3853 |
| event | this.Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3853 |
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 284 |
| event | this.Load | Form_Load > InitControls > GetLastRange | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GET | 3889 |
| event | this.Load | Form_Load > InitControls > GetBucketType | DM0003_GET_BUCKET_TYPE_CODE | GET | 1633 |
| event | this.Load | Form_Load > InitControls > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 3903 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 660 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANDATE] | 기타 | 703 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 707 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 714 |
| event | this.Load | Form_Load > FindData_Division | UP_FX_GETUSERGROUPAUTHEXTENTIONLIST | 기타 | 4504 |
| event | this.btnFix.Click | BtnFix_Click > SaveData_FixInfo | SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_FIX_DATASET | SAVE | 3488 |
| event | this.btnFix.Click | BtnFix_Click > SaveData_FixInfo > FindData_Main | SCP0010_GET_SHIPMENT_PLAN_SEMI | GET | 913 |
| event | this.btnFix.Click | BtnFix_Click > SaveData_FixInfo > FindData_Main > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3853 |
| event | this.btnFix.Click | BtnFix_Click > SaveData_FixInfo > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 4241 |
| event | this.btnFix.Click | BtnFix_Click > Get_IsSaveYn | SCP0013_GET_PLAN_TYPE_SAVE_YN | GET | 1431 |
| event | this.btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo | SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_FIX_DATASET | SAVE | 3488 |
| event | this.btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo > FindData_Main | SCP0010_GET_SHIPMENT_PLAN_SEMI | GET | 913 |
| event | this.btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo > FindData_Main > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3853 |
| event | this.btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 4241 |
| event | this.btnUnfix.Click | BtnUnfix_Click > Get_IsSaveYn | SCP0013_GET_PLAN_TYPE_SAVE_YN | GET | 1431 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > GetLastRange | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GET | 3889 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 660 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANDATE] | 기타 | 703 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 707 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 714 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 4021 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 3903 |
| event | cboPlanType.SelectedIndexChanged | CboPlanType_SelectedIndexChanged | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 4005 |
| event | this.btnNew.Click | BtnNew_Click > FindData_Main | SCP0010_GET_SHIPMENT_PLAN_SEMI | GET | 913 |
| event | this.btnNew.Click | BtnNew_Click > FindData_Main > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3853 |
| event | this.btnNew.Click | BtnNew_Click > Get_IsSaveYn | SCP0013_GET_PLAN_TYPE_SAVE_YN | GET | 1431 |
| event | this.btnW26.Click | BtnW26_Click > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 3903 |
| event | this.btnW52.Click | BtnW52_Click > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 3903 |
| event | this.btnWLast.Click | BtnWLast_Click > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 3903 |
| button | FindButton | FindButton > FindData_Main | SCP0010_GET_SHIPMENT_PLAN_SEMI | GET | 913 |
| button | FindButton | FindButton > FindData_Main > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3853 |
| button | SaveButton | SaveButton > SaveData_Main | SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_DATASET | SAVE | 2461 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main | SCP0010_GET_SHIPMENT_PLAN_SEMI | GET | 913 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3853 |
| button | SaveButton | SaveButton > SaveData_Main > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 4241 |
| button | SaveButton | SaveButton > SaveData_Main > Get_IsSaveYn | SCP0013_GET_PLAN_TYPE_SAVE_YN | GET | 1431 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| PR_SCM_SYS_LOG_BATCH | 기타 | - | SCM_SYS_LOG_BATCH |
| SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SCP_DAY_PERIOD | GET | - | SCM_SYS_CALENDAR_M |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0010_GET_SHIPMENT_PLAN_SEMI | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_EXFACTORY_RESULT, SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_MODELING, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCP_ANL_BOD_N_V_PLAN_H, SCP_ANL_SHIPMENT_PLAN_FIX, SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_MST_SHIPMENT_SEMI_DEPT_DAY, SCP_PLAN_VERSION_V, SCP_PLN_PLANT_ONHAND |
| SCP0011_GET_LAST_PLAN_VERSION | GET | - | - |
| SCP0013_GET_PLAN_TYPE_SAVE_YN | GET | - | SCM_MST_MODELING |
| UP_FX_GETUSERGROUPAUTHEXTENTIONLIST | 기타 | - | SCM_MST_DIVISION, SCM_MST_PLANT_SN, SCM_MST_SITE, SCM_MST_VENDOR, TB_FX_USERGROUPAUTHEXTENTION |

### SCP0060

- 이름: AS-IS ProductionPlan_JV, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 SCM0002, SCM0002, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 2, 읽는 표 19. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 2: HIST_SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0011, SCP0013, SCP0015, SCP0024, SCP0027, SCP0029, SCP0054, SCP0057, SCP0061, SCP0079, SCP0099, SCP0125

```mermaid
flowchart LR
  SCR["SCP0060"]
  E0["event: this.btnCal.Click"]
  SCR --> E0
  P0[("PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND<br/>W 1, R 0")]
  E0 --> P0
  P1[("SCP0011_GET_PRODUCTION_PLAN_MODEL<br/>W 0, R 11")]
  E0 --> P1
  P2[("SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL<br/>W 0, R 11")]
  E0 --> P2
  E0 --> P1
  P3[("SCP0011_GET_PRODUCTION_PLAN_LINE<br/>W 0, R 7")]
  E0 --> P3
  P4[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P4
  E1["event: this.Load"]
  SCR --> E1
  E1 --> P4
  P5[("DM0003_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E1 --> P5
  P6[("COMMONDATALIST [CODE=PLANDATE]")]
  E1 --> P6
  P7[("COMMONDATALIST [CODE=PLANTYPE]")]
  E1 --> P7
  P8[("COMMONDATALIST [CODE=PLANSEQ]")]
  E1 --> P8
  P9[("COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION]")]
  E1 --> P9
  E1 --> P9
  P10[("UP_FX_GETUSERGROUPAUTHEXTENTIONLIST<br/>W 0, R 5")]
  E1 --> P10
  E2["event: this.spdMain.CellDoubleClick"]
  SCR --> E2
  E2 --> P3
  E2 --> P4
  P11[("SCP0011_GET_PLAN_EDIT_INFO<br/>W 0, R 3")]
  E2 --> P11
  E3["event: this.btnMeasure.Click"]
  SCR --> E3
  E3 --> P4
  E4["event: cboOperationGroup.SelectedIndexChanged"]
  SCR --> E4
  E4 --> P9
  E4 --> P9
  E5["event: cboDivision.SelectedIndexChanged"]
  SCR --> E5
  E5 --> P6
  E5 --> P7
  E5 --> P8
  E5 --> P9
  E5 --> P9
  E6["event: cboPlanDate.SelectedIndexChanged"]
  SCR --> E6
  E6 --> P7
  E7["event: cboPlanType.SelectedIndexChanged"]
  SCR --> E7
  E7 --> P8
  E8["button: FindButton"]
  SCR --> E8
  E8 --> P1
  E8 --> P2
  E8 --> P1
  E8 --> P3
  E8 --> P4
  E9["button: SaveButton"]
  SCR --> E9
  P12[("SCP0011_SAVE_PRODUCTION_PLAN_LINE<br/>W 4, R 3")]
  E9 --> P12
  E9 --> P0
  E9 --> P1
  E9 --> P2
  E9 --> P1
  E9 --> P3
  E9 --> P4
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.btnCal.Click | btnCal_Click > SaveChage_CalData | PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND | 기타 | 3348 |
| event | this.btnCal.Click | btnCal_Click > SaveChage_CalData > FindData_Model_Parallel | SCP0011_GET_PRODUCTION_PLAN_MODEL | GET | 1356 |
| event | this.btnCal.Click | btnCal_Click > SaveChage_CalData > FindData_Model_Parallel | SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL | GET | 1402 |
| event | this.btnCal.Click | btnCal_Click > SaveChage_CalData > FindData_Model_Parallel | SCP0011_GET_PRODUCTION_PLAN_MODEL | GET | 1470 |
| event | this.btnCal.Click | btnCal_Click > SaveChage_CalData > FindData_Model_Parallel > FindData_Line | SCP0011_GET_PRODUCTION_PLAN_LINE | GET | 1614 |
| event | this.btnCal.Click | btnCal_Click > SaveChage_CalData > FindData_Model_Parallel > FindData_Line > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3287 |
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3287 |
| event | this.Load | Form_Load > InitControls > GetBucketType | DM0003_GET_BUCKET_TYPE_CODE | GET | 973 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANDATE] | 기타 | 1061 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 1066 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 1071 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 1017 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 1021 |
| event | this.Load | Form_Load > FindData_Division | UP_FX_GETUSERGROUPAUTHEXTENTIONLIST | 기타 | 3494 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_Line | SCP0011_GET_PRODUCTION_PLAN_LINE | GET | 1614 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_Line > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3287 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > Get_IsEditInfo | SCP0011_GET_PLAN_EDIT_INFO | GET | 1746 |
| event | this.btnMeasure.Click | btnMeasure_Click > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3287 |
| event | cboOperationGroup.SelectedIndexChanged | CboOperationGroup_SelectedIndexChanged | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 3020 |
| event | cboOperationGroup.SelectedIndexChanged | CboOperationGroup_SelectedIndexChanged | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 3024 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANDATE] | 기타 | 1061 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 1066 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 1071 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 1017 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 1021 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 3065 |
| event | cboPlanType.SelectedIndexChanged | CboPlanType_SelectedIndexChanged | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 3091 |
| button | FindButton | FindButton > FindData_Model_Parallel | SCP0011_GET_PRODUCTION_PLAN_MODEL | GET | 1356 |
| button | FindButton | FindButton > FindData_Model_Parallel | SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL | GET | 1402 |
| button | FindButton | FindButton > FindData_Model_Parallel | SCP0011_GET_PRODUCTION_PLAN_MODEL | GET | 1470 |
| button | FindButton | FindButton > FindData_Model_Parallel > FindData_Line | SCP0011_GET_PRODUCTION_PLAN_LINE | GET | 1614 |
| button | FindButton | FindButton > FindData_Model_Parallel > FindData_Line > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3287 |
| button | SaveButton | SaveButton > SaveData_Line | SCP0011_SAVE_PRODUCTION_PLAN_LINE | SAVE | 2790 |
| button | SaveButton | SaveButton > SaveData_Line > SaveChage_CalData | PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND | 기타 | 3348 |
| button | SaveButton | SaveButton > SaveData_Line > SaveChage_CalData > FindData_Model_Parallel | SCP0011_GET_PRODUCTION_PLAN_MODEL | GET | 1356 |
| button | SaveButton | SaveButton > SaveData_Line > SaveChage_CalData > FindData_Model_Parallel | SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL | GET | 1402 |
| button | SaveButton | SaveButton > SaveData_Line > SaveChage_CalData > FindData_Model_Parallel | SCP0011_GET_PRODUCTION_PLAN_MODEL | GET | 1470 |
| button | SaveButton | SaveButton > SaveData_Line > SaveChage_CalData > FindData_Model_Parallel > FindData_Line | SCP0011_GET_PRODUCTION_PLAN_LINE | GET | 1614 |
| button | SaveButton | SaveButton > SaveData_Line > SaveChage_CalData > FindData_Model_Parallel > FindData_Line > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3287 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND | 기타 | SCP_ANL_PRODUCTION_PLAN | - |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0011_GET_LAST_PLAN_VERSION | GET | - | - |
| SCP0011_GET_PLAN_EDIT_INFO | GET | - | SCM_MST_PLAN_DETAIL, SCM_MST_SITE, SCM_SYS_CALENDAR_M |
| SCP0011_GET_PRODUCTION_PLAN_LINE | GET | - | HIST_SCP_ANL_PRODUCTION_PLAN, SCM_DNM_PRODUCT_RESULT_V, SCM_MST_DIVISION, SCM_MST_SHEET_MEASURE, SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCP_ANL_PRODUCTION_PLAN |
| SCP0011_GET_PRODUCTION_PLAN_MODEL | GET | - | HIST_SCP_ANL_PRODUCTION_PLAN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_PRODUCT_RESULT_V, SCM_MST_FINAL_ITEM_V, SCM_MST_ITEM_SN, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCP_ANL_PRODUCTION_PLAN, SCP_MST_FINAL_ITEM_V |
| SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL | GET | - | HIST_SCP_ANL_PRODUCTION_PLAN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_PRODUCT_RESULT_V, SCM_MST_FINAL_ITEM_V, SCM_MST_ITEM_SN, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCP_ANL_PRODUCTION_PLAN, SCP_MST_FINAL_ITEM_V |
| SCP0011_SAVE_PRODUCTION_PLAN_LINE | SAVE | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX, SCP_ANL_PRODUCTION_PLAN_FIX_H, SCP_ANL_PRODUCTION_PLAN_H | SCM_MST_DIVISION, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_SYS_LOG_BATCH |
| UP_FX_GETUSERGROUPAUTHEXTENTIONLIST | 기타 | - | SCM_MST_DIVISION, SCM_MST_PLANT_SN, SCM_MST_SITE, SCM_MST_VENDOR, TB_FX_USERGROUPAUTHEXTENTION |

### SCP0061

- 이름: AS-IS ProductionPlanFix_JV, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 SCM0002, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 1, 읽는 표 11. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCP_ANL_PRODUCTION_PLAN_FIX. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0013, SCP0015, SCP0024, SCP0029, SCP0057

```mermaid
flowchart LR
  SCR["SCP0061"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("UP_FX_GETUSERGROUPAUTHEXTENTIONLIST<br/>W 0, R 5")]
  E0 --> P0
  P1[("COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION]")]
  E0 --> P1
  E0 --> P1
  P2[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P2
  P3[("SCM0001_GET_SCP_DAILY_PLAN_PERIOD<br/>W 0, R 1")]
  E0 --> P3
  P4[("DM0003_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E0 --> P4
  P5[("SCM0001_GET_SCP_DAY_PERIOD<br/>W 0, R 1")]
  E0 --> P5
  E1["event: cboOperationGroup.SelectedIndexChanged"]
  SCR --> E1
  E1 --> P1
  E1 --> P1
  E2["event: cboDivision.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P3
  E2 --> P1
  E2 --> P1
  E3["event: btnUnfix.Click"]
  SCR --> E3
  P6[("SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET")]
  E3 --> P6
  P7[("SCP0024_GET_PRODUCTION_PLAN_FIX<br/>W 0, R 2")]
  E3 --> P7
  E3 --> P2
  P8[("PR_SCM_SYS_LOG_BATCH<br/>W 0, R 0")]
  E3 --> P8
  E4["event: this.btnW26.Click"]
  SCR --> E4
  E4 --> P5
  E5["event: this.btnW52.Click"]
  SCR --> E5
  E5 --> P5
  E6["event: this.btnWLast.Click"]
  SCR --> E6
  E6 --> P5
  E7["button: FindButton"]
  SCR --> E7
  E7 --> P7
  E7 --> P2
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > FindData_Division | UP_FX_GETUSERGROUPAUTHEXTENTIONLIST | 기타 | 1778 |
| event | this.Load | Form_Load > FindData_Division > SetChangedControl | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 630 |
| event | this.Load | Form_Load > FindData_Division > SetChangedControl | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 634 |
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1062 |
| event | this.Load | Form_Load > InitControls > GetLastRange | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GET | 1098 |
| event | this.Load | Form_Load > InitControls > GetBucketType | DM0003_GET_BUCKET_TYPE_CODE | GET | 572 |
| event | this.Load | Form_Load > InitControls > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 1111 |
| event | cboOperationGroup.SelectedIndexChanged | CboOperationGroup_SelectedIndexChanged | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 1012 |
| event | cboOperationGroup.SelectedIndexChanged | CboOperationGroup_SelectedIndexChanged | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 1016 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > GetLastRange | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GET | 1098 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 630 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 634 |
| event | btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U | SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET | SAVE | 1399 |
| event | btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U > FindData_Main | SCP0024_GET_PRODUCTION_PLAN_FIX | GET | 711 |
| event | btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U > FindData_Main > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1062 |
| event | btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 1458 |
| event | this.btnW26.Click | BtnW26_Click > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 1111 |
| event | this.btnW52.Click | BtnW52_Click > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 1111 |
| event | this.btnWLast.Click | BtnWLast_Click > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 1111 |
| button | FindButton | FindButton > FindData_Main | SCP0024_GET_PRODUCTION_PLAN_FIX | GET | 711 |
| button | FindButton | FindButton > FindData_Main > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1062 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| PR_SCM_SYS_LOG_BATCH | 기타 | - | SCM_SYS_LOG_BATCH |
| SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SCP_DAY_PERIOD | GET | - | SCM_SYS_CALENDAR_M |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0024_GET_PRODUCTION_PLAN_FIX | GET | - | SCM_SYS_CALENDAR_M, SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0024_SAVE_PRODUCTION_PLAN_FIX | SAVE | SCP_ANL_PRODUCTION_PLAN_FIX, SCP_ANL_PRODUCTION_PLAN_FIX_H | SCM_SYS_LOG_BATCH |
| UP_FX_GETUSERGROUPAUTHEXTENTIONLIST | 기타 | - | SCM_MST_DIVISION, SCM_MST_PLANT_SN, SCM_MST_SITE, SCM_MST_VENDOR, TB_FX_USERGROUPAUTHEXTENTION |

### SCP0062

- 이름: AS-IS ShipmentPlanFix_JV, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 SCM0002, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 0, 읽는 표 12. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCP_ANL_SHIPMENT_PLAN_FIX

```mermaid
flowchart LR
  SCR["SCP0062"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("UP_FX_GETUSERGROUPAUTHEXTENTIONLIST<br/>W 0, R 5")]
  E0 --> P0
  P1[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P1
  P2[("COMMONDATALIST [CODE=SPREADTITLE]")]
  E0 --> P2
  P3[("SCM0001_GET_SCP_DAY_PERIOD<br/>W 0, R 1")]
  E0 --> P3
  P4[("COMMONDATALIST [CODE=LOOKUPCOMMON]")]
  E0 --> P4
  E0 --> P4
  P5[("SCM0001_GET_SCP_DAILY_PLAN_PERIOD<br/>W 0, R 1")]
  E0 --> P5
  P6[("DM0003_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E0 --> P6
  E1["event: this.cboDivision.SelectedIndexChanged"]
  SCR --> E1
  E1 --> P5
  E2["event: btnUnfix.Click"]
  SCR --> E2
  P7[("SCP0025_SAVE_SHIPMENT_PLAN_FIX_DATASET")]
  E2 --> P7
  P8[("SCP0025_GET_SHIPMENT_PLAN_FIX<br/>W 0, R 3")]
  E2 --> P8
  E2 --> P1
  E2 --> P2
  P9[("PR_SCM_SYS_LOG_BATCH<br/>W 0, R 0")]
  E2 --> P9
  E3["event: this.btnW26.Click"]
  SCR --> E3
  E3 --> P3
  E4["event: this.btnW52.Click"]
  SCR --> E4
  E4 --> P3
  E5["event: this.btnWLast.Click"]
  SCR --> E5
  E5 --> P3
  E6["button: FindButton"]
  SCR --> E6
  E6 --> P8
  E6 --> P1
  E6 --> P2
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > FindData_Division | UP_FX_GETUSERGROUPAUTHEXTENTIONLIST | 기타 | 1284 |
| event | this.Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1169 |
| event | this.Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | COMMONDATALIST [CODE=SPREADTITLE] | 기타 | 288 |
| event | this.Load | Form_Load > CreateSpread > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 729 |
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 194 |
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 197 |
| event | this.Load | Form_Load > InitControls > GetLastRange | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GET | 715 |
| event | this.Load | Form_Load > InitControls > GetBucketType | DM0003_GET_BUCKET_TYPE_CODE | GET | 231 |
| event | this.cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > GetLastRange | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GET | 715 |
| event | btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U | SCP0025_SAVE_SHIPMENT_PLAN_FIX_DATASET | SAVE | 1082 |
| event | btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U > FindData_Main | SCP0025_GET_SHIPMENT_PLAN_FIX | GET | 534 |
| event | btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U > FindData_Main > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1169 |
| event | btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U > FindData_Main > InitSpread_2 > GetSpdTitle | COMMONDATALIST [CODE=SPREADTITLE] | 기타 | 288 |
| event | btnUnfix.Click | BtnUnfix_Click > SaveData_FixInfo_U > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 1141 |
| event | this.btnW26.Click | BtnW26_Click > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 729 |
| event | this.btnW52.Click | BtnW52_Click > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 729 |
| event | this.btnWLast.Click | BtnWLast_Click > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 729 |
| button | FindButton | FindButton > FindData_Main | SCP0025_GET_SHIPMENT_PLAN_FIX | GET | 534 |
| button | FindButton | FindButton > FindData_Main > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1169 |
| button | FindButton | FindButton > FindData_Main > InitSpread_2 > GetSpdTitle | COMMONDATALIST [CODE=SPREADTITLE] | 기타 | 288 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| PR_SCM_SYS_LOG_BATCH | 기타 | - | SCM_SYS_LOG_BATCH |
| SCM0001_GET_SCP_DAILY_PLAN_PERIOD | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SCP_DAY_PERIOD | GET | - | SCM_SYS_CALENDAR_M |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0025_GET_SHIPMENT_PLAN_FIX | GET | - | SCM_SYS_CALENDAR_M, SCP_ANL_SHIPMENT_PLAN_FIX, SCP_MST_BOD_N_V |
| UP_FX_GETUSERGROUPAUTHEXTENTIONLIST | 기타 | - | SCM_MST_DIVISION, SCM_MST_PLANT_SN, SCM_MST_SITE, SCM_MST_VENDOR, TB_FX_USERGROUPAUTHEXTENTION |

### SCP0063

- 이름: AS-IS PSI_JV, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 SCM0002, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 0, 읽는 표 17. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 5: SCM_DNM_EXFACTORY_RESULT, SCP_ANL_PSI_PRODUCTION, SCP_MST_CELL_PROD_ASSY_MAP, SCP_MST_FINAL_ITEM, SCP_PLN_PLANT_ONHAND

```mermaid
flowchart LR
  SCR["SCP0063"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("UP_FX_GETUSERGROUPAUTHEXTENTIONLIST<br/>W 0, R 5")]
  E0 --> P0
  P1[("COMMONDATALIST [CODE=PLANDATE]")]
  E0 --> P1
  P2[("COMMONDATALIST [CODE=PLANTYPE]")]
  E0 --> P2
  P3[("COMMONDATALIST [CODE=PLANSEQ]")]
  E0 --> P3
  P4[("COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION]")]
  E0 --> P4
  E0 --> P4
  P5[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P5
  P6[("COMMONDATALIST [CODE=SPREADTITLE]")]
  E0 --> P6
  P7[("COMMONDATALIST [CODE=LOOKUPCOMMON]")]
  E0 --> P7
  E0 --> P7
  P8[("DM0003_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E0 --> P8
  E1["event: cboDivision.SelectedIndexChanged"]
  SCR --> E1
  E1 --> P1
  E1 --> P2
  E1 --> P3
  E1 --> P4
  E1 --> P4
  E2["event: cboOperGroup.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P4
  E2 --> P4
  E3["event: cboPlanDate.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P2
  E4["event: cboPlanType.SelectedIndexChanged"]
  SCR --> E4
  E4 --> P3
  E5["button: FindButton"]
  SCR --> E5
  P9[("SCP0012_GET_PSI<br/>W 0, R 11")]
  E5 --> P9
  E5 --> P5
  E5 --> P6
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > FindData_Division | UP_FX_GETUSERGROUPAUTHEXTENTIONLIST | 기타 | 1789 |
| event | this.Load | Form_Load > FindData_Division > SetChangedControl | COMMONDATALIST [CODE=PLANDATE] | 기타 | 722 |
| event | this.Load | Form_Load > FindData_Division > SetChangedControl | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 726 |
| event | this.Load | Form_Load > FindData_Division > SetChangedControl | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 733 |
| event | this.Load | Form_Load > FindData_Division > SetChangedControl | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 696 |
| event | this.Load | Form_Load > FindData_Division > SetChangedControl | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 700 |
| event | this.Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1763 |
| event | this.Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | COMMONDATALIST [CODE=SPREADTITLE] | 기타 | 292 |
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 193 |
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 196 |
| event | this.Load | Form_Load > InitControls > GetBucketType | DM0003_GET_BUCKET_TYPE_CODE | GET | 214 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANDATE] | 기타 | 722 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 726 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 733 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 696 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 700 |
| event | cboOperGroup.SelectedIndexChanged | CboOperGroup_SelectedIndexChanged | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 502 |
| event | cboOperGroup.SelectedIndexChanged | CboOperGroup_SelectedIndexChanged | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 506 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 1705 |
| event | cboPlanType.SelectedIndexChanged | CboPlanType_SelectedIndexChanged | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 1719 |
| button | FindButton | FindButton > FindData_Main | SCP0012_GET_PSI | GET | 1088 |
| button | FindButton | FindButton > FindData_Main > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1763 |
| button | FindButton | FindButton > FindData_Main > InitSpread_2 > GetSpdTitle | COMMONDATALIST [CODE=SPREADTITLE] | 기타 | 292 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_FROM_SITE | GET | - | SCM_MST_SITE |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0011_GET_LAST_PLAN_VERSION | GET | - | - |
| SCP0012_GET_PSI | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_EXFACTORY_RESULT, SCM_DNM_PRODUCT_RESULT_V, SCM_DNM_SCS_SHIP_RESULT, SCM_MST_ITEM_SN, SCM_MST_SITE, SCM_SYS_CALENDAR_M, SCP_ANL_PSI_PRODUCTION, SCP_MST_CELL_PROD_ASSY_MAP, SCP_MST_FINAL_ITEM, SCP_PLN_PLANT_ONHAND |
| SCP0012_GET_PSI_PARAL | GET | - | - |
| SCP0012_GET_PSI_QTY | GET | - | - |
| UP_FX_GETUSERGROUPAUTHEXTENTIONLIST | 기타 | - | SCM_MST_DIVISION, SCM_MST_PLANT_SN, SCM_MST_SITE, SCM_MST_VENDOR, TB_FX_USERGROUPAUTHEXTENTION |

### SCP0064

- 이름: AS-IS GlobalPSI_JV, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 SCM0002, SCM0002, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 0, 읽는 표 23. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 6: DM_PLN_SALES_PLAN_RESULT, SCM_DNM_EXFACTORY_RESULT, SCP_ANL_PSI_GLOBAL, SCP_ANL_TACT_TIME, SCP_ANL_WORKING_TIME, SCP_MST_FINAL_ITEM

```mermaid
flowchart LR
  SCR["SCP0064"]
  E0["event: this.btnMeasure.Click"]
  SCR --> E0
  P0[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P0
  E1["event: this.Load"]
  SCR --> E1
  P1[("UP_FX_GETUSERGROUPAUTHEXTENTIONLIST<br/>W 0, R 5")]
  E1 --> P1
  P2[("COMMONDATALIST [CODE=FROMSITEBYDIVISION]")]
  E1 --> P2
  P3[("COMMONDATALIST [CODE=TOSITEBYDIVISION]")]
  E1 --> P3
  P4[("COMMONDATALIST [CODE=PLANDATE]")]
  E1 --> P4
  P5[("COMMONDATALIST [CODE=PLANTYPE]")]
  E1 --> P5
  P6[("COMMONDATALIST [CODE=PLANSEQ]")]
  E1 --> P6
  E1 --> P0
  P7[("DM0003_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E1 --> P7
  E2["event: this.cboBucketType.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P0
  E3["event: this.chkAll.CheckedChanged"]
  SCR --> E3
  E3 --> P0
  E4["event: cboDivision.SelectedIndexChanged"]
  SCR --> E4
  E4 --> P2
  E4 --> P3
  E4 --> P4
  E4 --> P5
  E4 --> P6
  E5["event: cboPlanDate.SelectedIndexChanged"]
  SCR --> E5
  E5 --> P5
  E6["event: cboPlanType.SelectedIndexChanged"]
  SCR --> E6
  E6 --> P6
  E7["button: FindButton"]
  SCR --> E7
  P8[("SCP0031_GET_GLOBAL_PSI<br/>W 0, R 19")]
  E7 --> P8
  E7 --> P0
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.btnMeasure.Click | btnMeasure_Click > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 868 |
| event | this.Load | Form_Load > FindData_Division | UP_FX_GETUSERGROUPAUTHEXTENTIONLIST | 기타 | 1000 |
| event | this.Load | Form_Load > FindData_Division > SetChangedControl | COMMONDATALIST [CODE=FROMSITEBYDIVISION] | 기타 | 412 |
| event | this.Load | Form_Load > FindData_Division > SetChangedControl | COMMONDATALIST [CODE=TOSITEBYDIVISION] | 기타 | 471 |
| event | this.Load | Form_Load > FindData_Division > SetChangedControl | COMMONDATALIST [CODE=PLANDATE] | 기타 | 495 |
| event | this.Load | Form_Load > FindData_Division > SetChangedControl | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 499 |
| event | this.Load | Form_Load > FindData_Division > SetChangedControl | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 506 |
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 868 |
| event | this.Load | Form_Load > InitControls > GetBucketType | DM0003_GET_BUCKET_TYPE_CODE | GET | 844 |
| event | this.cboBucketType.SelectedIndexChanged | CboBucketType_SelectedIndexChanged > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 868 |
| event | this.chkAll.CheckedChanged | ChkAll_CheckedChanged > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 868 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=FROMSITEBYDIVISION] | 기타 | 412 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=TOSITEBYDIVISION] | 기타 | 471 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANDATE] | 기타 | 495 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 499 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 506 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 955 |
| event | cboPlanType.SelectedIndexChanged | CboPlanType_SelectedIndexChanged | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 941 |
| button | FindButton | FindButton > FindData_Main | SCP0031_GET_GLOBAL_PSI | GET | 606 |
| button | FindButton | FindButton > FindData_Main > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 868 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0031_GET_GLOBAL_PSI | GET | - | DM_PLN_SALES_PLAN_RESULT, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_EXFACTORY_RESULT, SCM_DNM_PRODUCT_RESULT_V, SCM_MST_FINAL_ITEM_V, SCM_MST_ITEM_SN, SCM_MST_MODEL_FINAL_ITEM_BOM_V, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_MST_SSO_DEPT_INFO, SCM_MST_SSO_USER_INFO, SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCP_ANL_BOD_N_V_PLAN_H, SCP_ANL_PSI_GLOBAL, SCP_ANL_TACT_TIME, SCP_ANL_WORKING_TIME, SCP_MST_FINAL_ITEM |
| UP_FX_GETUSERGROUPAUTHEXTENTIONLIST | 기타 | - | SCM_MST_DIVISION, SCM_MST_PLANT_SN, SCM_MST_SITE, SCM_MST_VENDOR, TB_FX_USERGROUPAUTHEXTENTION |

### SCP0065

- 이름: AS-IS ProductionPlanTarget_JV, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 SCM0002, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 1, 읽는 표 13. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCP_MST_FINAL_ITEM. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0051

```mermaid
flowchart LR
  SCR["SCP0065"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION]")]
  E0 --> P0
  E0 --> P0
  P1[("UP_FX_GETUSERGROUPAUTHEXTENTIONLIST<br/>W 0, R 5")]
  E0 --> P1
  E1["event: this.btnConfirm.Click"]
  SCR --> E1
  P2[("SCP0051_SAVE_PRODUCTION_PLAN_TARGET_CONFIRM<br/>W 1, R 0")]
  E1 --> P2
  P3[("SCP0051_GET_PRODUCTION_PLAN_TARGET<br/>W 0, R 3")]
  E1 --> P3
  E2["event: cboDivision.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P0
  E2 --> P0
  E3["button: FindButton"]
  SCR --> E3
  E3 --> P3
  E4["button: SaveButton"]
  SCR --> E4
  P4[("SCP0051_SAVE_PRODUCTION_PLAN_TARGET<br/>W 1, R 1")]
  E4 --> P4
  E4 --> P3
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 478 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 482 |
| event | this.Load | Form_Load > FindData_Division | UP_FX_GETUSERGROUPAUTHEXTENTIONLIST | 기타 | 133 |
| event | this.btnConfirm.Click | btnConfirm_Click | SCP0051_SAVE_PRODUCTION_PLAN_TARGET_CONFIRM | SAVE | 889 |
| event | this.btnConfirm.Click | btnConfirm_Click > FindData_Main | SCP0051_GET_PRODUCTION_PLAN_TARGET | GET | 547 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 478 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 482 |
| button | FindButton | FindButton > FindData_Main | SCP0051_GET_PRODUCTION_PLAN_TARGET | GET | 547 |
| button | SaveButton | SaveButton > SaveData_Main | SCP0051_SAVE_PRODUCTION_PLAN_TARGET | SAVE | 673 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main | SCP0051_GET_PRODUCTION_PLAN_TARGET | GET | 547 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| SCP0050_GET_CAPA_PIC_USERINFO_POPUP | GET | - | SCM_MST_SSO_DEPT_INFO, SCM_MST_SSO_USER_INFO |
| SCP0051_GET_PRODUCTION_PLAN_TARGET | GET | - | SCM_MST_SITE, SCP_ANL_PRODUCTION_PLAN_TARGET, SCP_MST_FINAL_ITEM |
| SCP0051_SAVE_PRODUCTION_PLAN_TARGET | SAVE | SCP_ANL_PRODUCTION_PLAN_TARGET | SCM_CODE_LOOKUP_VALUE, SCM_SYS_LOG_BATCH |
| SCP0051_SAVE_PRODUCTION_PLAN_TARGET_CONFIRM | SAVE | SCP_ANL_PRODUCTION_PLAN_TARGET | SCM_SYS_LOG_BATCH |
| UP_FX_GETUSERGROUPAUTHEXTENTIONLIST | 기타 | - | SCM_MST_DIVISION, SCM_MST_PLANT_SN, SCM_MST_SITE, SCM_MST_VENDOR, TB_FX_USERGROUPAUTHEXTENTION |

### SCP0067

- 이름: AS-IS GlobalPSI, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 SCM0002, SCM0002, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 0, 읽는 표 8. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCP_XLS_PSI_GLOBAL

```mermaid
flowchart LR
  SCR["SCP0067"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0067_GET_SPREAD_TITLE<br/>W 0, R 2")]
  E0 --> P0
  P1[("COMMONDATALIST [CODE=FROMSITEBYDIVISION]")]
  E0 --> P1
  P2[("COMMONDATALIST [CODE=TOSITEBYDIVISION]")]
  E0 --> P2
  P3[("COMMONDATALIST [CODE=PLANTYPE]")]
  E0 --> P3
  P4[("COMMONDATALIST [CODE=PLANSEQ]")]
  E0 --> P4
  P5[("COMMONDATALIST [CODE=DATE_WEEKLY]")]
  E0 --> P5
  E1["event: cboDivision.SelectedIndexChanged"]
  SCR --> E1
  E1 --> P1
  E1 --> P2
  E1 --> P3
  E1 --> P4
  E1 --> P5
  E2["button: FindButton"]
  SCR --> E2
  P6[("SCP0067_GET_GLOBAL_PSI<br/>W 0, R 3")]
  E2 --> P6
  E2 --> P0
  E3["button: SaveButton"]
  SCR --> E3
  P7[("GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEGLOBALPSIROW]")]
  E3 --> P7
  P8[("SCP0067_SAVE_GLOBAL_PSI_ROW_DATASET<br/>W 0, R 0")]
  E3 --> P8
  E3 --> P6
  E3 --> P0
  P9[("PR_SCM_SYS_LOG_BATCH<br/>W 0, R 0")]
  E3 --> P9
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | SCP0067_GET_SPREAD_TITLE | GET | 1493 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=FROMSITEBYDIVISION] | 기타 | 280 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=TOSITEBYDIVISION] | 기타 | 305 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 334 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 341 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=DATE_WEEKLY] | 기타 | 330 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=FROMSITEBYDIVISION] | 기타 | 280 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=TOSITEBYDIVISION] | 기타 | 305 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 334 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 341 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=DATE_WEEKLY] | 기타 | 330 |
| button | FindButton | FindButton > FindData_Main | SCP0067_GET_GLOBAL_PSI | GET | 436 |
| button | FindButton | FindButton > FindData_Main > InitSpread > GetSpdTitle | SCP0067_GET_SPREAD_TITLE | GET | 1493 |
| button | SaveButton | SaveButton > SaveData_Main | GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEGLOBALPSIROW] | 기타 | 597 |
| button | SaveButton | SaveButton > SaveData_Main | SCP0067_SAVE_GLOBAL_PSI_ROW_DATASET | SAVE | 597 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main | SCP0067_GET_GLOBAL_PSI | GET | 436 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main > InitSpread > GetSpdTitle | SCP0067_GET_SPREAD_TITLE | GET | 1493 |
| button | SaveButton | SaveButton > SaveData_Main > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 1461 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| PR_SCM_SYS_LOG_BATCH | 기타 | - | SCM_SYS_LOG_BATCH |
| SCP0067_GET_GLOBAL_PSI | GET | - | SCM_MST_SHEET_MEASURE, SCM_SYS_CALENDAR_M, SCP_XLS_PSI_GLOBAL |
| SCP0067_GET_SPREAD_TITLE | GET | - | SCM_SYS_CALENDAR_M, SCP_XLS_PSI_GLOBAL |
| SCP0067_SAVE_GLOBAL_PSI_ROW_DATASET | SAVE | - | - |

### SCP0069

- 이름: AS-IS GlobalPSI_EE, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 4, 읽는 표 6. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCP_XLS_PSI_GLOBAL_ELECTRODE. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0011, SCP0013, SCP0015, SCP0024, SCP0027, SCP0029, SCP0054, SCP0057, SCP0060, SCP0061, SCP0079, SCP0099, SCP0125

```mermaid
flowchart LR
  SCR["SCP0069"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0069_LOOKUP_DATA<br/>W 0, R 3")]
  E0 --> P0
  P1[("SCP0069_GET_SPREAD_TITLE<br/>W 0, R 1")]
  E0 --> P1
  P2[("COMMONDATALIST [CODE=PLANSEQ]")]
  E0 --> P2
  P3[("SCP0069_GET_PLANT_EE<br/>W 0, R 3")]
  E0 --> P3
  P4[("DM0003_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E0 --> P4
  E1["button: FindButton"]
  SCR --> E1
  E1 --> P0
  P5[("SCP0069_GET_GLOBAL_PSI_EE<br/>W 0, R 3")]
  E1 --> P5
  E1 --> P1
  E2["event: cboPlanDate.SelectedIndexChanged"]
  SCR --> E2
  P6[("COMMONDATALIST [CODE=PLANTYPE]")]
  E2 --> P6
  E2 --> P1
  E3["event: cboPlanType.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P2
  E4["button: SaveButton"]
  SCR --> E4
  P7[("GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEGLOBALPSIEE]")]
  E4 --> P7
  P8[("SCP0069_SAVE_GLOBAL_PSI_EE<br/>W 7, R 1")]
  E4 --> P8
  E4 --> P5
  E4 --> P1
  P9[("PR_SCM_SYS_LOG_BATCH<br/>W 0, R 0")]
  E4 --> P9
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > FindData | SCP0069_LOOKUP_DATA | 기타 | 183 |
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | SCP0069_GET_SPREAD_TITLE | GET | 1869 |
| event | this.Load | Form_Load > InitControls > SetCombo | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 351 |
| event | this.Load | Form_Load > InitControls > SetCombo > GetComboInfo | SCP0069_GET_PLANT_EE | GET | 1835 |
| event | this.Load | Form_Load > InitControls > GetBucketType | DM0003_GET_BUCKET_TYPE_CODE | GET | 1857 |
| button | FindButton | FindButton > FindData | SCP0069_LOOKUP_DATA | 기타 | 183 |
| button | FindButton | FindButton > FindData_Main | SCP0069_GET_GLOBAL_PSI_EE | GET | 468 |
| button | FindButton | FindButton > FindData_Main > InitSpread > GetSpdTitle | SCP0069_GET_SPREAD_TITLE | GET | 1869 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 1911 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > InitSpread > GetSpdTitle | SCP0069_GET_SPREAD_TITLE | GET | 1869 |
| event | cboPlanType.SelectedIndexChanged | CboPlanType_SelectedIndexChanged | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 1883 |
| button | SaveButton | SaveButton > SaveData | GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEGLOBALPSIEE] | 기타 | 1531 |
| button | SaveButton | SaveButton > SaveData | SCP0069_SAVE_GLOBAL_PSI_EE | SAVE | 1531 |
| button | SaveButton | SaveButton > SaveData > FindData_Main | SCP0069_GET_GLOBAL_PSI_EE | GET | 468 |
| button | SaveButton | SaveButton > SaveData > FindData_Main > InitSpread > GetSpdTitle | SCP0069_GET_SPREAD_TITLE | GET | 1869 |
| button | SaveButton | SaveButton > SaveData > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 1764 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| PR_SCM_SYS_LOG_BATCH | 기타 | - | SCM_SYS_LOG_BATCH |
| SCP0069_GET_GLOBAL_PSI_EE | GET | - | SCM_MST_SHEET_MEASURE, SCM_SYS_CALENDAR_M, SCP_XLS_PSI_GLOBAL_ELECTRODE |
| SCP0069_GET_PLANT_EE | GET | - | SCM_MST_SITE, SCM_SYS_CALENDAR_M, SCP_XLS_PSI_GLOBAL_ELECTRODE |
| SCP0069_GET_SPREAD_TITLE | GET | - | SCM_SYS_CALENDAR_M |
| SCP0069_LOOKUP_DATA | 기타 | - | SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_SYS_CALENDAR_M, SCP_XLS_PSI_GLOBAL_ELECTRODE |
| SCP0069_SAVE_GLOBAL_PSI_EE | SAVE | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_ADM_LOOKUP_MASTER_DETAIL_H, SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX, SCP_ANL_PRODUCTION_PLAN_FIX_H, SCP_ANL_PRODUCTION_PLAN_H, SCP_XLS_PSI_GLOBAL_ELECTRODE | SCM_SYS_CALENDAR_M |

### SCP0070

- 이름: AS-IS DemandRTF_Balance, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 0, 읽는 표 10. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 3: SCP_ANL_PSI_GLOBAL, SCP_ANL_PSI_GLOBAL_SMALL, SCP_MST_FINAL_ITEM

```mermaid
flowchart LR
  SCR["SCP0070"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0070_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P0
  P1[("SCP0070_GET_QTY_TYPE_CODE<br/>W 0, R 1")]
  E0 --> P1
  P2[("SCP0070_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E0 --> P2
  P3[("SCM0001_GET_SCP_DAY_PERIOD<br/>W 0, R 1")]
  E0 --> P3
  P4[("COMMONDATALIST [CODE=PLANTYPE]")]
  E0 --> P4
  P5[("COMMONDATALIST [CODE=PLANSEQ]")]
  E0 --> P5
  P6[("COMMONDATALIST [CODE=DATE_WEEKLY]")]
  E0 --> P6
  E1["event: cboDivision.SelectedIndexChanged"]
  SCR --> E1
  E1 --> P4
  E1 --> P5
  E1 --> P6
  E2["event: cboPlanDate.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P4
  E2 --> P3
  E3["event: cboPlanType.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P5
  E4["button: FindButton"]
  SCR --> E4
  P7[("SCP0070_GET_DEMAND_RTF_BALANCE_81<br/>W 0, R 7")]
  E4 --> P7
  P8[("SCP0070_GET_DEMAND_RTF_BALANCE_82<br/>W 0, R 5")]
  E4 --> P8
  P9[("SCP0070_GET_DEMAND_RTF_BALANCE_40<br/>W 0, R 8")]
  E4 --> P9
  E4 --> P0
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | SCP0070_GET_SHEET_CALENDAR_3SPAN | GET | 1242 |
| event | this.Load | Form_Load > InitControls > GetQtyData | SCP0070_GET_QTY_TYPE_CODE | GET | 1221 |
| event | this.Load | Form_Load > InitControls > GetBucketType | SCP0070_GET_BUCKET_TYPE_CODE | GET | 1209 |
| event | this.Load | Form_Load > InitControls > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 1263 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 630 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 637 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=DATE_WEEKLY] | 기타 | 626 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 630 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 637 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=DATE_WEEKLY] | 기타 | 626 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 1372 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 1263 |
| event | cboPlanType.SelectedIndexChanged | CboPlanType_SelectedIndexChanged | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 1354 |
| button | FindButton | FindButton > FindData_Main | SCP0070_GET_DEMAND_RTF_BALANCE_81 | GET | 765 |
| button | FindButton | FindButton > FindData_Main | SCP0070_GET_DEMAND_RTF_BALANCE_82 | GET | 809 |
| button | FindButton | FindButton > FindData_Main | SCP0070_GET_DEMAND_RTF_BALANCE_40 | GET | 834 |
| button | FindButton | FindButton > FindData_Main > InitSpread > GetSpdTitle | SCP0070_GET_SHEET_CALENDAR_3SPAN | GET | 1242 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0070_GET_DEMAND_RTF_BALANCE_82 | GET | - | SCM_MST_ITEM_SN, SCM_MST_MODEL_FINAL_ITEM_BOM_V, SCM_MST_SHEET_MEASURE, SCM_SYS_CALENDAR_M, SCP_ANL_PSI_GLOBAL |
| SCP0070_GET_DEMAND_RTF_BALANCE_81 | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCM_MST_MODEL_FINAL_ITEM_BOM_V, SCM_MST_SHEET_MEASURE, SCM_MST_SITE_ITEM, SCM_SYS_CALENDAR_M, SCP_ANL_PSI_GLOBAL |
| SCM0001_GET_SCP_DAY_PERIOD | GET | - | SCM_SYS_CALENDAR_M |
| SCP0070_GET_DEMAND_RTF_BALANCE_40 | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCM_MST_MODEL_FINAL_ITEM_BOM_V, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCM_SYS_CALENDAR_M, SCP_ANL_PSI_GLOBAL_SMALL, SCP_MST_FINAL_ITEM |
| SCP0070_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCP0070_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0070_GET_QTY_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |

### SCP0071

- 이름: AS-IS CAPA_Balance_Small, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 0, 읽는 표 3. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCP_ANL_CAPA_BALANCE_REPORT_SMALL

```mermaid
flowchart LR
  SCR["SCP0071"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0070_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P0
  P1[("SCP0070_GET_QTY_TYPE_CODE<br/>W 0, R 1")]
  E0 --> P1
  P2[("SCP0070_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E0 --> P2
  P3[("SCM0001_GET_SCP_DAY_PERIOD<br/>W 0, R 1")]
  E0 --> P3
  P4[("COMMONDATALIST [CODE=PLANTYPE]")]
  E0 --> P4
  P5[("COMMONDATALIST [CODE=PLANSEQ]")]
  E0 --> P5
  P6[("COMMONDATALIST [CODE=DATE_WEEKLY]")]
  E0 --> P6
  E1["event: cboDivision.SelectedIndexChanged"]
  SCR --> E1
  E1 --> P4
  E1 --> P5
  E1 --> P6
  E2["event: cboPlanDate.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P4
  E2 --> P3
  E3["event: cboPlanType.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P5
  E4["button: FindButton"]
  SCR --> E4
  P7[("SCP0071_GET_CAPA_BALANCE_SMALL<br/>W 0, R 2")]
  E4 --> P7
  E4 --> P0
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | SCP0070_GET_SHEET_CALENDAR_3SPAN | GET | 839 |
| event | this.Load | Form_Load > InitControls > GetQtyData | SCP0070_GET_QTY_TYPE_CODE | GET | 819 |
| event | this.Load | Form_Load > InitControls > GetBucketType | SCP0070_GET_BUCKET_TYPE_CODE | GET | 807 |
| event | this.Load | Form_Load > InitControls > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 859 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 453 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 460 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=DATE_WEEKLY] | 기타 | 449 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 453 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 460 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=DATE_WEEKLY] | 기타 | 449 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 968 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 859 |
| event | cboPlanType.SelectedIndexChanged | CboPlanType_SelectedIndexChanged | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 950 |
| button | FindButton | FindButton > FindData_Main | SCP0071_GET_CAPA_BALANCE_SMALL | GET | 534 |
| button | FindButton | FindButton > FindData_Main > InitSpread > GetSpdTitle | SCP0070_GET_SHEET_CALENDAR_3SPAN | GET | 839 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0071_GET_CAPA_BALANCE_SMALL | GET | - | SCM_SYS_CALENDAR_M, SCP_ANL_CAPA_BALANCE_REPORT_SMALL |
| SCM0001_GET_SCP_DAY_PERIOD | GET | - | SCM_SYS_CALENDAR_M |
| SCP0070_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCP0070_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0070_GET_QTY_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |

### SCP0072

- 이름: AS-IS CAPA_Balance, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 0, 읽는 표 4. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCP_ANL_CAPA_BALANCE_REPORT_ESS

```mermaid
flowchart LR
  SCR["SCP0072"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0070_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P0
  P1[("SCP0070_GET_QTY_TYPE_CODE<br/>W 0, R 1")]
  E0 --> P1
  P2[("SCP0070_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E0 --> P2
  P3[("SCM0001_GET_SCP_DAY_PERIOD<br/>W 0, R 1")]
  E0 --> P3
  P4[("COMMONDATALIST [CODE=PLANTYPE]")]
  E0 --> P4
  P5[("COMMONDATALIST [CODE=PLANSEQ]")]
  E0 --> P5
  P6[("COMMONDATALIST [CODE=DATE_WEEKLY]")]
  E0 --> P6
  E1["event: cboDivision.SelectedIndexChanged"]
  SCR --> E1
  E1 --> P4
  E1 --> P5
  E1 --> P6
  E2["event: cboPlanDate.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P4
  E2 --> P0
  E2 --> P3
  E3["event: cboPlanType.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P5
  E4["button: FindButton"]
  SCR --> E4
  P7[("SCP0072_GET_CAPA_BALANCE_8182<br/>W 0, R 3")]
  E4 --> P7
  E4 --> P0
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | SCP0070_GET_SHEET_CALENDAR_3SPAN | GET | 1038 |
| event | this.Load | Form_Load > InitControls > GetQtyData | SCP0070_GET_QTY_TYPE_CODE | GET | 1018 |
| event | this.Load | Form_Load > InitControls > GetBucketType | SCP0070_GET_BUCKET_TYPE_CODE | GET | 1006 |
| event | this.Load | Form_Load > InitControls > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 1058 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 518 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 525 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=DATE_WEEKLY] | 기타 | 514 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 518 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 525 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=DATE_WEEKLY] | 기타 | 514 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 1158 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > InitSpread > GetSpdTitle | SCP0070_GET_SHEET_CALENDAR_3SPAN | GET | 1038 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 1058 |
| event | cboPlanType.SelectedIndexChanged | CboPlanType_SelectedIndexChanged | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 1141 |
| button | FindButton | FindButton > FindData_Main | SCP0072_GET_CAPA_BALANCE_8182 | GET | 598 |
| button | FindButton | FindButton > FindData_Main > InitSpread > GetSpdTitle | SCP0070_GET_SHEET_CALENDAR_3SPAN | GET | 1038 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCM0001_GET_SCP_DAY_PERIOD | GET | - | SCM_SYS_CALENDAR_M |
| SCP0070_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCP0070_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0070_GET_QTY_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCP0072_GET_CAPA_BALANCE_8182 | GET | - | SCM_MST_SHEET_MEASURE, SCM_SYS_CALENDAR_M, SCP_ANL_CAPA_BALANCE_REPORT_ESS |

### SCP0073

- 이름: AS-IS CAPA_Balance_Electrode, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 0, 읽는 표 4. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCP_ANL_CAPA_BALANCE_REPORT_EE

```mermaid
flowchart LR
  SCR["SCP0073"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0070_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P0
  P1[("SCP0070_GET_QTY_TYPE_CODE<br/>W 0, R 1")]
  E0 --> P1
  P2[("SCP0070_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E0 --> P2
  P3[("SCM0001_GET_SCP_DAY_PERIOD<br/>W 0, R 1")]
  E0 --> P3
  P4[("COMMONDATALIST [CODE=PLANTYPE]")]
  E0 --> P4
  P5[("COMMONDATALIST [CODE=PLANSEQ]")]
  E0 --> P5
  P6[("COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION]")]
  E0 --> P6
  P7[("COMMONDATALIST [CODE=DATE_WEEKLY]")]
  E0 --> P7
  E1["event: cboDivision.SelectedIndexChanged"]
  SCR --> E1
  E1 --> P4
  E1 --> P5
  E1 --> P6
  E1 --> P7
  E2["event: cboOperationGroup.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P6
  E3["event: cboPlanDate.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P4
  E3 --> P0
  E3 --> P3
  E4["event: cboPlanType.SelectedIndexChanged"]
  SCR --> E4
  E4 --> P5
  E5["button: FindButton"]
  SCR --> E5
  P8[("SCP0073_GET_CAPA_BALANCE_EE<br/>W 0, R 3")]
  E5 --> P8
  E5 --> P0
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | SCP0070_GET_SHEET_CALENDAR_3SPAN | GET | 1027 |
| event | this.Load | Form_Load > InitControls > GetQtyData | SCP0070_GET_QTY_TYPE_CODE | GET | 1007 |
| event | this.Load | Form_Load > InitControls > GetBucketType | SCP0070_GET_BUCKET_TYPE_CODE | GET | 995 |
| event | this.Load | Form_Load > InitControls > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 1047 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 520 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 527 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 515 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=DATE_WEEKLY] | 기타 | 506 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 520 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 527 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 515 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=DATE_WEEKLY] | 기타 | 506 |
| event | cboOperationGroup.SelectedIndexChanged | CboOperationGroup_SelectedIndexChanged | COMMONDATALIST [CODE=PLANTBYDIVISIONOPERATION] | 기타 | 1176 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 1147 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > InitSpread > GetSpdTitle | SCP0070_GET_SHEET_CALENDAR_3SPAN | GET | 1027 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 1047 |
| event | cboPlanType.SelectedIndexChanged | CboPlanType_SelectedIndexChanged | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 1130 |
| button | FindButton | FindButton > FindData_Main | SCP0073_GET_CAPA_BALANCE_EE | GET | 603 |
| button | FindButton | FindButton > FindData_Main > InitSpread > GetSpdTitle | SCP0070_GET_SHEET_CALENDAR_3SPAN | GET | 1027 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCM0001_GET_SCP_DAY_PERIOD | GET | - | SCM_SYS_CALENDAR_M |
| SCP0073_GET_CAPA_BALANCE_EE | GET | - | SCM_MST_SHEET_MEASURE, SCM_SYS_CALENDAR_M, SCP_ANL_CAPA_BALANCE_REPORT_EE |
| SCP0070_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCP0070_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0070_GET_QTY_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |

### SCP0074

- 이름: AS-IS PSI_RTF_Balance, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 0, 읽는 표 4. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 2: SCP_ANL_CAPA_BALANCE_REPORT_SMALL, SCP_ANL_SUPPLY_PSI_REPORT_ESS

```mermaid
flowchart LR
  SCR["SCP0074"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0070_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P0
  P1[("SCP0070_GET_QTY_TYPE_CODE<br/>W 0, R 1")]
  E0 --> P1
  P2[("SCP0070_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E0 --> P2
  P3[("SCM0001_GET_SCP_DAY_PERIOD<br/>W 0, R 1")]
  E0 --> P3
  P4[("COMMONDATALIST [CODE=PLANTYPE]")]
  E0 --> P4
  P5[("COMMONDATALIST [CODE=PLANSEQ]")]
  E0 --> P5
  P6[("COMMONDATALIST [CODE=DATE_WEEKLY]")]
  E0 --> P6
  E1["event: cboDivision.SelectedIndexChanged"]
  SCR --> E1
  E1 --> P4
  E1 --> P5
  E1 --> P6
  E1 --> P2
  E2["event: cboPlanDate.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P4
  E2 --> P3
  E3["event: cboPlanType.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P5
  E4["button: FindButton"]
  SCR --> E4
  P7[("SCP0074_GET_SUPPLY_PSI_BY_MODEL_ESS<br/>W 0, R 2")]
  E4 --> P7
  P8[("SCP0074_GET_SUPPLY_PSI_BY_SHIP_LINE_ESS<br/>W 0, R 2")]
  E4 --> P8
  P9[("SCP0074_GET_PSI_BY_MODEL_SMALL<br/>W 0, R 2")]
  E4 --> P9
  E4 --> P0
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | SCP0070_GET_SHEET_CALENDAR_3SPAN | GET | 1604 |
| event | this.Load | Form_Load > InitControls > GetQtyData | SCP0070_GET_QTY_TYPE_CODE | GET | 1583 |
| event | this.Load | Form_Load > InitControls > GetBucketType | SCP0070_GET_BUCKET_TYPE_CODE | GET | 1571 |
| event | this.Load | Form_Load > InitControls > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 1625 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 599 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 606 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=DATE_WEEKLY] | 기타 | 595 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 599 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 606 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=DATE_WEEKLY] | 기타 | 595 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl > GetBucketType | SCP0070_GET_BUCKET_TYPE_CODE | GET | 1571 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 1734 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 1625 |
| event | cboPlanType.SelectedIndexChanged | CboPlanType_SelectedIndexChanged | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 1716 |
| button | FindButton | FindButton > FindData_Main | SCP0074_GET_SUPPLY_PSI_BY_MODEL_ESS | GET | 751 |
| button | FindButton | FindButton > FindData_Main | SCP0074_GET_SUPPLY_PSI_BY_SHIP_LINE_ESS | GET | 778 |
| button | FindButton | FindButton > FindData_Main | SCP0074_GET_PSI_BY_MODEL_SMALL | GET | 806 |
| button | FindButton | FindButton > FindData_Main > InitSpread > GetSpdTitle | SCP0070_GET_SHEET_CALENDAR_3SPAN | GET | 1604 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCM0001_GET_SCP_DAY_PERIOD | GET | - | SCM_SYS_CALENDAR_M |
| SCP0074_GET_PSI_BY_MODEL_SMALL | GET | - | SCM_SYS_CALENDAR_M, SCP_ANL_CAPA_BALANCE_REPORT_SMALL |
| SCP0070_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCP0070_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0074_GET_SUPPLY_PSI_BY_SHIP_LINE_ESS | GET | - | SCM_SYS_CALENDAR_M, SCP_ANL_SUPPLY_PSI_REPORT_ESS |
| SCP0074_GET_SUPPLY_PSI_BY_MODEL_ESS | GET | - | SCM_SYS_CALENDAR_M, SCP_ANL_SUPPLY_PSI_REPORT_ESS |
| SCP0070_GET_QTY_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |

### SCP0075

- 이름: AS-IS Allo_Target, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 SCM0002, SCM0002, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 1, 읽는 표 9. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCP_ANL_ALLO_TARGET. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0090

```mermaid
flowchart LR
  SCR["SCP0075"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("COMMONDATALIST [CODE=LOOKUPCOMMON]")]
  E0 --> P0
  P1[("DM0003_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E0 --> P1
  E1["button: FindButton"]
  SCR --> E1
  P2[("SCP0075_GET_ALLO_TARGET_SMALL<br/>W 0, R 3")]
  E1 --> P2
  E2["button: SaveButton"]
  SCR --> E2
  P3[("SCP0075_SAVE_ALLO_TARGET_SMALL<br/>W 1, R 0")]
  E2 --> P3
  E2 --> P2
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 157 |
| event | this.Load | Form_Load > InitControls > GetBucketType | DM0003_GET_BUCKET_TYPE_CODE | GET | 230 |
| button | FindButton | FindButton > FindData_Main | SCP0075_GET_ALLO_TARGET_SMALL | GET | 589 |
| button | SaveButton | SaveButton > SaveData | SCP0075_SAVE_ALLO_TARGET_SMALL | SAVE | 1162 |
| button | SaveButton | SaveButton > SaveData > FindData_Main | SCP0075_GET_ALLO_TARGET_SMALL | GET | 589 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| SCP0075_GET_ALLO_TARGET_SMALL | GET | - | SCM_MST_SSO_DEPT_INFO, SCM_SYS_CALENDAR_M, SCP_ANL_ALLO_TARGET |
| SCP0075_SAVE_ALLO_TARGET_SMALL | SAVE | SCP_ANL_ALLO_TARGET | SCM_SYS_LOG_BATCH |

### SCP0076

- 이름: AS-IS Production_Result_Check, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 1, 읽는 표 9. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 0

```mermaid
flowchart LR
  SCR["SCP0076"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0076_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P0
  E1["event: cboDivision.SelectedIndexChanged"]
  SCR --> E1
  E1 --> P0
  E2["event: cboPlanDateStart.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P0
  E3["event: cboPlanDateEnd.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P0
  E4["event: this.btnColumn.Click"]
  SCR --> E4
  E4 --> P0
  E5["event: this.spdMain.ActiveSheetChanged"]
  SCR --> E5
  E5 --> P0
  E6["button: FindButton"]
  SCR --> E6
  P1[("SCP0076_GET_PRODUCTION_RESULT_CHECK<br/>W 0, R 9")]
  E6 --> P1
  E6 --> P0
  E7["button: SaveButton"]
  SCR --> E7
  P2[("SCP0076_SAVE_PROD_RESULT_CHECK<br/>W 1, R 0")]
  E7 --> P2
  E7 --> P1
  E7 --> P0
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > CreateSpread > InitSpread > SetSpreadInit > GetSpdTitle | SCP0076_GET_SHEET_CALENDAR_3SPAN | GET | 358 |
| event | cboDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl > GetSpdTitle | SCP0076_GET_SHEET_CALENDAR_3SPAN | GET | 358 |
| event | cboPlanDateStart.SelectedIndexChanged | CboPlanDateStart_SelectedIndexChanged > SetSpreadInit > GetSpdTitle | SCP0076_GET_SHEET_CALENDAR_3SPAN | GET | 358 |
| event | cboPlanDateEnd.SelectedIndexChanged | CboPlanDateEnd_SelectedIndexChanged > SetSpreadInit > GetSpdTitle | SCP0076_GET_SHEET_CALENDAR_3SPAN | GET | 358 |
| event | this.btnColumn.Click | BtnColumn_Click > InitSpread > SetSpreadInit > GetSpdTitle | SCP0076_GET_SHEET_CALENDAR_3SPAN | GET | 358 |
| event | this.spdMain.ActiveSheetChanged | SpdMain_ActiveSheetChanged > SetChangedControl > GetSpdTitle | SCP0076_GET_SHEET_CALENDAR_3SPAN | GET | 358 |
| button | FindButton | FindButton > Find_Data > FindData_Main | SCP0076_GET_PRODUCTION_RESULT_CHECK | GET | 985 |
| button | FindButton | FindButton > Find_Data > FindData_Main > SetSpreadInit > GetSpdTitle | SCP0076_GET_SHEET_CALENDAR_3SPAN | GET | 358 |
| button | SaveButton | SaveButton > SaveData_Main | SCP0076_SAVE_PROD_RESULT_CHECK | SAVE | 1092 |
| button | SaveButton | SaveButton > SaveData_Main > Find_Data > FindData_Main | SCP0076_GET_PRODUCTION_RESULT_CHECK | GET | 985 |
| button | SaveButton | SaveButton > SaveData_Main > Find_Data > FindData_Main > SetSpreadInit > GetSpdTitle | SCP0076_GET_SHEET_CALENDAR_3SPAN | GET | 358 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0076_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0076_GET_PRODUCTION_RESULT_CHECK | GET | - | SCM_MST_BUCKET, SCM_MST_DIVISION, SCM_MST_SHEET_COLUMNS, SCM_MST_SITE, SCM_MST_TITLESET_USER, SCM_MST_VENDOR, SCM_PLANT_M_SN, SCM_SYS_CALENDAR_M, SCP_RPT_PRODUCTION |
| SCP0076_SAVE_PROD_RESULT_CHECK | SAVE | SCP_RPT_PRODUCTION | - |

### SCP0077

- 이름: AS-IS Shipping_Result_Check, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 1, 읽는 표 11. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 0

```mermaid
flowchart LR
  SCR["SCP0077"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0077_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P0
  P1[("DM0003_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E0 --> P1
  E1["event: cboPlanDate.SelectedIndexChanged"]
  SCR --> E1
  E1 --> P0
  E2["event: this.cboBucketType.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P0
  E3["event: this.btnColumn.Click"]
  SCR --> E3
  E3 --> P0
  E4["button: FindButton"]
  SCR --> E4
  P2[("SCP0077_GET_SHIPPING_RESULT_CHECK<br/>W 0, R 9")]
  E4 --> P2
  E4 --> P0
  P3[("SCP0077_GET_SHIPPING_RESULT_CHECK_DAILY<br/>W 0, R 9")]
  E4 --> P3
  E5["button: SaveButton"]
  SCR --> E5
  P4[("SCP0077_SAVE_SHIPPING_RESULT_CHECK<br/>W 1, R 0")]
  E5 --> P4
  E5 --> P2
  E5 --> P0
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > CreateSpread > InitSpread > SetSpreadInit > GetSpdTitle | SCP0077_GET_SHEET_CALENDAR_3SPAN | GET | 545 |
| event | this.Load | Form_Load > InitControls > GetBucketType | DM0003_GET_BUCKET_TYPE_CODE | GET | 1162 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > SetSpreadInit > GetSpdTitle | SCP0077_GET_SHEET_CALENDAR_3SPAN | GET | 545 |
| event | this.cboBucketType.SelectedIndexChanged | CboBucketType_SelectedIndexChanged > InitSpread > SetSpreadInit > GetSpdTitle | SCP0077_GET_SHEET_CALENDAR_3SPAN | GET | 545 |
| event | this.btnColumn.Click | BtnColumn_Click > InitSpread > SetSpreadInit > GetSpdTitle | SCP0077_GET_SHEET_CALENDAR_3SPAN | GET | 545 |
| button | FindButton | FindButton > Find_Data | SCP0077_GET_SHIPPING_RESULT_CHECK | GET | 415 |
| button | FindButton | FindButton > Find_Data > SetSpreadInit > GetSpdTitle | SCP0077_GET_SHEET_CALENDAR_3SPAN | GET | 545 |
| button | FindButton | FindButton > Find_Data_Daily | SCP0077_GET_SHIPPING_RESULT_CHECK_DAILY | GET | 495 |
| button | SaveButton | SaveButton > SaveData_Main | SCP0077_SAVE_SHIPPING_RESULT_CHECK | SAVE | 1092 |
| button | SaveButton | SaveButton > SaveData_Main > Find_Data | SCP0077_GET_SHIPPING_RESULT_CHECK | GET | 415 |
| button | SaveButton | SaveButton > SaveData_Main > Find_Data > SetSpreadInit > GetSpdTitle | SCP0077_GET_SHEET_CALENDAR_3SPAN | GET | 545 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0077_GET_SHIPPING_RESULT_CHECK_DAILY | GET | - | SCM_MST_DIVISION, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_TITLESET_USER, SCM_MST_VENDOR, SCM_PLANT_M_SN, SCM_SYS_CALENDAR_M, SCP_RPT_SHIPMENT, SCP_RPT_SHIPMENT_DETAIL |
| SCP0077_SAVE_SHIPPING_RESULT_CHECK | SAVE | SCP_RPT_SHIPMENT | - |
| DM0003_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCP0077_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0077_GET_SHIPPING_RESULT_CHECK | GET | - | SCM_MST_DIVISION, SCM_MST_PROJECT, SCM_MST_SHEET_COLUMNS, SCM_MST_SITE, SCM_MST_TITLESET_USER, SCM_MST_VENDOR, SCM_PLANT_M_SN, SCM_SYS_CALENDAR_M, SCP_RPT_SHIPMENT |

### SCP0078

- 이름: AS-IS GSCM_VOC, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 1, 읽는 표 5. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 0

```mermaid
flowchart LR
  SCR["SCP0078"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0078_GET_GSCM_VOC_DATA<br/>W 0, R 2")]
  E0 --> P0
  P1[("SCM0001_GET_LOOKUP_VALUES<br/>W 0, R 1")]
  E0 --> P1
  E0 --> P0
  P2[("SCP0050_GET_CAPA_PIC_USERINFO_POPUP<br/>W 0, R 2")]
  E0 --> P2
  P3[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P3
  P4[("YESORNO")]
  E0 --> P4
  E0 --> P1
  E1["event: spdMain.CellDoubleClick"]
  SCR --> E1
  P5[("SCP0078_SAVE_GSCM_VOC_FILE<br/>W 1, R 0")]
  E1 --> P5
  E1 --> P0
  E1 --> P0
  E2["event: this.btnButtonList.UsrButtonList_Click_D"]
  SCR --> E2
  E2 --> P0
  E2 --> P0
  E2 --> P5
  P6[("SCP0078_SAVE_GSCM_VOC_DATA<br/>W 1, R 0")]
  E2 --> P6
  E2 --> P2
  E3["event: this.btnOpen.Click"]
  SCR --> E3
  E3 --> P0
  E3 --> P0
  E3 --> P5
  E4["button: FindButton"]
  SCR --> E4
  E4 --> P0
  E4 --> P2
  P7[("SCP0078_GET_GSCM_VOC<br/>W 0, R 3")]
  E4 --> P7
  E4 --> P3
  E5["event: this.spdMain.CellDoubleClick"]
  SCR --> E5
  E5 --> P7
  E5 --> P3
  E6["button: SaveButton"]
  SCR --> E6
  P8[("SCP0078_SAVE_GSCM_VOC<br/>W 1, R 2")]
  E6 --> P8
  E6 --> P7
  E6 --> P3
  E7["button: ExcelButton"]
  SCR --> E7
  P9[("PR_SCM_SYS_LOG_BATCH<br/>W 0, R 0")]
  E7 --> P9
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > FindData > MappingFileName > GetFileMapping | SCP0078_GET_GSCM_VOC_DATA | GET | 389 |
| event | this.Load | Form_Load > SetAPI > GetVocFileAPI | SCM0001_GET_LOOKUP_VALUES | GET | 1045 |
| event | this.Load | Form_Load > ShowSQL > GetDetailText | SCP0078_GET_GSCM_VOC_DATA | GET | 215 |
| event | this.Load | Form_Load > FindData | SCP0050_GET_CAPA_PIC_USERINFO_POPUP | GET | 157 |
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3306 |
| event | this.Load | Form_Load > InitControls | YESORNO | 기타 | 286 |
| event | this.Load | Form_Load > InitControls > GetVocDivision | SCM0001_GET_LOOKUP_VALUES | GET | 313 |
| event | spdMain.CellDoubleClick | SpdMain_CellDoubleClick > UpdateFileList | SCP0078_SAVE_GSCM_VOC_FILE | SAVE | 757 |
| event | spdMain.CellDoubleClick | SpdMain_CellDoubleClick > UpdateFileList > SetVOCFileList | SCP0078_GET_GSCM_VOC_DATA | GET | 809 |
| event | spdMain.CellDoubleClick | SpdMain_CellDoubleClick > UpdateFileList > SetVOCFileList > FindData > MappingFileName > GetFileMapping | SCP0078_GET_GSCM_VOC_DATA | GET | 389 |
| event | this.btnButtonList.UsrButtonList_Click_Detected | BtnButtonList_UsrButtonList_Click_Detected > CallFileUpload > UploadFileResult > SetVOCFileList | SCP0078_GET_GSCM_VOC_DATA | GET | 809 |
| event | this.btnButtonList.UsrButtonList_Click_Detected | BtnButtonList_UsrButtonList_Click_Detected > CallFileUpload > UploadFileResult > SetVOCFileList > FindData > MappingFileName > GetFileMapping | SCP0078_GET_GSCM_VOC_DATA | GET | 389 |
| event | this.btnButtonList.UsrButtonList_Click_Detected | BtnButtonList_UsrButtonList_Click_Detected > CallFileUpload > UploadFileResult > UpdateFileList | SCP0078_SAVE_GSCM_VOC_FILE | SAVE | 757 |
| event | this.btnButtonList.UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected > SaveData > SaveDetailData | SCP0078_SAVE_GSCM_VOC_DATA | SAVE | 114 |
| event | this.btnButtonList.UsrButtonList_Click_Detected | BtnButtonList_UsrButtonList_Click_Detected > FindButton > FindData | SCP0050_GET_CAPA_PIC_USERINFO_POPUP | GET | 157 |
| event | this.btnOpen.Click | BtnOpen_Click > CallFileUpload > UploadFileResult > SetVOCFileList | SCP0078_GET_GSCM_VOC_DATA | GET | 809 |
| event | this.btnOpen.Click | BtnOpen_Click > CallFileUpload > UploadFileResult > SetVOCFileList > FindData > MappingFileName > GetFileMapping | SCP0078_GET_GSCM_VOC_DATA | GET | 389 |
| event | this.btnOpen.Click | BtnOpen_Click > CallFileUpload > UploadFileResult > UpdateFileList | SCP0078_SAVE_GSCM_VOC_FILE | SAVE | 757 |
| button | FindButton | FindButton > FindData > MappingFileName > GetFileMapping | SCP0078_GET_GSCM_VOC_DATA | GET | 389 |
| button | FindButton | FindButton > FindData | SCP0050_GET_CAPA_PIC_USERINFO_POPUP | GET | 157 |
| button | FindButton | FindButton > FindData_Main | SCP0078_GET_GSCM_VOC | GET | 1001 |
| button | FindButton | FindButton > FindData_Main > SetSpreadInit > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3306 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > openFileUpload > FindData_Main | SCP0078_GET_GSCM_VOC | GET | 1001 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > openFileUpload > FindData_Main > SetSpreadInit > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3306 |
| button | SaveButton | SaveButton > Save_Data | SCP0078_SAVE_GSCM_VOC | SAVE | 1706 |
| button | SaveButton | SaveButton > Save_Data > FindData_Main | SCP0078_GET_GSCM_VOC | GET | 1001 |
| button | SaveButton | SaveButton > Save_Data > FindData_Main > SetSpreadInit > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 3306 |
| button | ExcelButton | ExcelButton > ExportExcel > SCM_SYS_LOG_BATCH_VOC | PR_SCM_SYS_LOG_BATCH | 기타 | 941 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0078_GET_GSCM_VOC_DATA | GET | - | SCM_ADM_SYS_VOC, SCM_MST_SSO_USER_INFO |
| SCP0050_GET_CAPA_PIC_USERINFO_POPUP | GET | - | SCM_MST_SSO_DEPT_INFO, SCM_MST_SSO_USER_INFO |
| PR_SCM_SYS_LOG_BATCH | 기타 | - | - |
| SCM0001_GET_LOOKUP_VALUES | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCP0078_GET_GSCM_VOC | GET | - | SCM_ADM_SYS_VOC, SCM_MST_SSO_DEPT_INFO, SCM_MST_SSO_USER_INFO |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0078_SAVE_GSCM_VOC_DATA | SAVE | SCM_ADM_SYS_VOC | - |
| SCP0078_SAVE_GSCM_VOC | SAVE | SCM_ADM_SYS_VOC | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_SSO_USER_INFO |
| SCP0078_SAVE_GSCM_VOC_FILE | SAVE | SCM_ADM_SYS_VOC | - |

### SCP0079

- 이름: AS-IS RTF_Analysis_Report, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 0, 읽는 표 20. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 6: HIST_SCP_ANL_SHIPMENT_PLAN_FG, SCM_DNM_EXFACTORY_RESULT, SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PSI_GLOBAL, SCP_ANL_SHIPMENT_PLAN_FG, SCP_MST_FINAL_ITEM

```mermaid
flowchart LR
  SCR["SCP0079"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0079_GET_RTF_ANALYSIS_REPORT_DETAIL<br/>W 0, R 18")]
  E0 --> P0
  P1[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P1
  E0 --> P1
  P2[("COMMONDATALIST [CODE=LOOKUPCOMMON]")]
  E0 --> P2
  E0 --> P2
  P3[("SCM0001_GET_SCP_DAY_PERIOD<br/>W 0, R 1")]
  E0 --> P3
  P4[("COMMONDATALIST [CODE=PLANTYPE]")]
  E0 --> P4
  P5[("COMMONDATALIST [CODE=PLANSEQ]")]
  E0 --> P5
  P6[("COMMONDATALIST [CODE=DATE_WEEKLY]")]
  E0 --> P6
  E0 --> P5
  E1["button: FindButton"]
  SCR --> E1
  E1 --> P0
  P7[("SCP0079_GET_RTF_ANALYSIS_REPORT<br/>W 0, R 18")]
  E1 --> P7
  E1 --> P1
  E2["event: cboDivision.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P4
  E2 --> P5
  E2 --> P6
  E2 --> P5
  E3["event: cboPlanDate.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P4
  E3 --> P5
  E3 --> P3
  E4["event: cboPlanType.SelectedIndexChanged"]
  SCR --> E4
  E4 --> P5
  E5["event: cboBucketType.SelectedIndexChanged"]
  SCR --> E5
  E5 --> P7
  E5 --> P1
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > FindData | SCP0079_GET_RTF_ANALYSIS_REPORT_DETAIL | GET | 168 |
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 359 |
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 810 |
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 172 |
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 179 |
| event | this.Load | Form_Load > InitControls > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 825 |
| event | this.Load | Form_Load > InitControls > SetChangedControl > Set_GapDate | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 343 |
| event | this.Load | Form_Load > InitControls > SetChangedControl > Set_GapDate | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 365 |
| event | this.Load | Form_Load > InitControls > SetChangedControl > Set_GapDate | COMMONDATALIST [CODE=DATE_WEEKLY] | 기타 | 321 |
| event | this.Load | Form_Load > InitControls > SetChangedControl > Set_PlanDate > SetPlanSeq | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 608 |
| button | FindButton | FindButton > FindData | SCP0079_GET_RTF_ANALYSIS_REPORT_DETAIL | GET | 168 |
| button | FindButton | FindButton > FindData_Main | SCP0079_GET_RTF_ANALYSIS_REPORT | GET | 671 |
| button | FindButton | FindButton > FindData_Main > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 810 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl > Set_GapDate | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 343 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl > Set_GapDate | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 365 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl > Set_GapDate | COMMONDATALIST [CODE=DATE_WEEKLY] | 기타 | 321 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl > Set_PlanDate > SetPlanSeq | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 608 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 526 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > SetPlanSeq | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 608 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 825 |
| event | cboPlanType.SelectedIndexChanged | CboPlanType_SelectedIndexChanged > SetPlanSeq | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 608 |
| event | cboBucketType.SelectedIndexChanged | cboBucketType_SelectedIndexChanged > FindData_Main | SCP0079_GET_RTF_ANALYSIS_REPORT | GET | 671 |
| event | cboBucketType.SelectedIndexChanged | cboBucketType_SelectedIndexChanged > FindData_Main > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 810 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCM0001_GET_SCP_DAY_PERIOD | GET | - | SCM_SYS_CALENDAR_M |
| SCP0079_GET_RTF_ANALYSIS_REPORT | GET | - | DM_PLN_MKT_FCST_RESULT, HIST_SCP_ANL_SHIPMENT_PLAN_FG, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_EXFACTORY_RESULT, SCM_DNM_PRODUCT_RESULT_V, SCM_MST_ITEM_SN, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_MST_SSO_DEPT_INFO, SCM_MST_SSO_USER_INFO, SCM_SYS_CALENDAR_M, SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PSI_GLOBAL, SCP_ANL_SHIPMENT_PLAN_FG, SCP_MST_FINAL_ITEM, SSP_ANL_SHIP_CONFIRM, SSP_MST_MODEL_USER |
| SCP0079_GET_RTF_ANALYSIS_REPORT_DETAIL | GET | - | DM_PLN_MKT_FCST_RESULT, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_EXFACTORY_RESULT, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_MST_SSO_DEPT_INFO, SCM_MST_SSO_USER_INFO, SCM_SYS_CALENDAR_M, SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PSI_GLOBAL, SCP_ANL_SHIPMENT_PLAN_FG, SCP_MST_BOD_V, SCP_MST_FINAL_ITEM, SSP_ANL_SHIP_CONFIRM, SSP_MST_MODEL_USER |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |

### SCP0081

- 이름: AS-IS ProductionPlanReport, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 0, 읽는 표 14. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 3: SCP_ANL_PRODUCTION_PLAN_C, SCP_ANL_PRODUCTION_PLAN_N, SCP_MST_FINAL_ITEM

```mermaid
flowchart LR
  SCR["SCP0081"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P0
  P1[("COMMONDATALIST [CODE=BUCKETTYPE]")]
  E0 --> P1
  E1["event: this.btnMeasure.Click"]
  SCR --> E1
  E1 --> P0
  E2["event: this.btnColumn.Click"]
  SCR --> E2
  E2 --> P0
  E3["button: FindButton"]
  SCR --> E3
  P2[("SCP0081_GET_PRODUCTION_PLAN_REPORT<br/>W 0, R 13")]
  E3 --> P2
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > CreateSpread > InitSpread > SetSpreadInit > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 756 |
| event | this.Load | Form_Load > InitControls > RefreshBucket | COMMONDATALIST [CODE=BUCKETTYPE] | 기타 | 427 |
| event | this.btnMeasure.Click | BtnMeasure_Click > InitSpread > SetSpreadInit > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 756 |
| event | this.btnColumn.Click | BtnColumn_Click > InitSpread > SetSpreadInit > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 756 |
| button | FindButton | FindButton > Find_Data | SCP0081_GET_PRODUCTION_PLAN_REPORT | GET | 723 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0081_GET_PRODUCTION_PLAN_REPORT | GET | - | SCM_DNM_DAILY_PRODUCT_RESULT_SN, SCM_DNM_FP_RELEASE_PROD_PLAN_DW_SN, SCM_DNM_FP_RELEASE_PROD_PLAN_SN, SCM_LINE_HIERARCHY_V_SN, SCM_MST_MODEL_FINAL_ITEM_BOM_V, SCM_MST_SHEET_COLUMNS, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCP_ANL_PRODUCTION_PLAN_C, SCP_ANL_PRODUCTION_PLAN_N, SCP_MST_FINAL_ITEM |
| SCP0052_GET_DAY_RANGE | GET | - | SCM_SYS_CALENDAR_M, TB_FX_USER |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |

### SCP0083

- 이름: AS-IS DIOReport, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 5, 읽는 표 23. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 2: SCP_ANL_PSI_GLOBAL, SCP_MST_FINAL_ITEM. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0015

```mermaid
flowchart LR
  SCR["SCP0083"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0083_GET_DIO_AGING_LT<br/>W 0, R 7")]
  E0 --> P0
  P1[("SCP0083_GET_DIO_OPERATION_LT<br/>W 0, R 4")]
  E0 --> P1
  P2[("SCP0083_GET_DIO_REPORT_H<br/>W 0, R 1")]
  E0 --> P2
  P3[("SCP0083_GET_DIO_VERSION_INFO<br/>W 0, R 1")]
  E0 --> P3
  P4[("SCP0083_GET_PLAN_VERSION_INFO<br/>W 0, R 3")]
  E0 --> P4
  E1["button: FindButton"]
  SCR --> E1
  E1 --> P0
  E1 --> P1
  E1 --> P2
  P5[("SCP0083_GET_DIO_CYCLE_INVENTORY<br/>W 0, R 2")]
  E1 --> P5
  P6[("SCP0083_GET_DIO_REPORT<br/>W 0, R 1")]
  E1 --> P6
  E2["event: cboDivision.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P3
  E2 --> P4
  E3["event: cboPlan.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P3
  E4["event: btnVersionCreate.Click"]
  SCR --> E4
  P7[("PR_SCP_ANL_DIO_REPORT<br/>W 6, R 12")]
  E4 --> P7
  E4 --> P6
  E4 --> P5
  E4 --> P3
  E5["event: btnVersionDelete.Click"]
  SCR --> E5
  P8[("PR_SCP_ANL_DIO_REPORT_VERSION_DELETE<br/>W 6, R 0")]
  E5 --> P8
  E5 --> P6
  E5 --> P5
  E5 --> P3
  E6["button: SaveButton"]
  SCR --> E6
  P9[("GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEDIOCYCLEINVENTORY]")]
  E6 --> P9
  P10[("SCP0083_SAVE_DIO_CYCLE_INVENTORY_ROW_DATASET<br/>W 2, R 1")]
  E6 --> P10
  E6 --> P5
  E6 --> P6
  P11[("PR_SCM_SYS_LOG_BATCH<br/>W 0, R 0")]
  E6 --> P11
  P12[("GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEDIOREPORT]")]
  E6 --> P12
  P13[("SCP0083_SAVE_DIO_REPORT_ROW_DATASET<br/>W 2, R 0")]
  E6 --> P13
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > FindData | SCP0083_GET_DIO_AGING_LT | GET | 170 |
| event | this.Load | Form_Load > FindData | SCP0083_GET_DIO_OPERATION_LT | GET | 152 |
| event | this.Load | Form_Load > FindData | SCP0083_GET_DIO_REPORT_H | GET | 167 |
| event | this.Load | Form_Load > InitControls > SetChangedControl > SetComboVersion > GetVersionCombo | SCP0083_GET_DIO_VERSION_INFO | GET | 1729 |
| event | this.Load | Form_Load > InitControls > SetChangedControl > GetPlanCombo | SCP0083_GET_PLAN_VERSION_INFO | GET | 1710 |
| button | FindButton | FindButton > FindData | SCP0083_GET_DIO_AGING_LT | GET | 170 |
| button | FindButton | FindButton > FindData | SCP0083_GET_DIO_OPERATION_LT | GET | 152 |
| button | FindButton | FindButton > FindData | SCP0083_GET_DIO_REPORT_H | GET | 167 |
| button | FindButton | FindButton > Find_Data_Cycle | SCP0083_GET_DIO_CYCLE_INVENTORY | GET | 719 |
| button | FindButton | FindButton > Find_Data_Cycle > Find_Data | SCP0083_GET_DIO_REPORT | GET | 551 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl > SetComboVersion > GetVersionCombo | SCP0083_GET_DIO_VERSION_INFO | GET | 1729 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl > GetPlanCombo | SCP0083_GET_PLAN_VERSION_INFO | GET | 1710 |
| event | cboPlan.SelectedIndexChanged | CboPlan_SelectedIndexChanged > SetComboVersion > GetVersionCombo | SCP0083_GET_DIO_VERSION_INFO | GET | 1729 |
| event | btnVersionCreate.Click | BtnVersionCreate_Click | PR_SCP_ANL_DIO_REPORT | 기타 | 2934 |
| event | btnVersionCreate.Click | BtnVersionCreate_Click > Find_Data | SCP0083_GET_DIO_REPORT | GET | 551 |
| event | btnVersionCreate.Click | BtnVersionCreate_Click > Find_Data > Find_Data_Cycle | SCP0083_GET_DIO_CYCLE_INVENTORY | GET | 719 |
| event | btnVersionCreate.Click | BtnVersionCreate_Click > SetSaveAfterChangedControl > SetComboVersion > GetVersionCombo | SCP0083_GET_DIO_VERSION_INFO | GET | 1729 |
| event | btnVersionDelete.Click | BtnVersionDelete_Click | PR_SCP_ANL_DIO_REPORT_VERSION_DELETE | SAVE | 3041 |
| event | btnVersionDelete.Click | BtnVersionDelete_Click > Find_Data | SCP0083_GET_DIO_REPORT | GET | 551 |
| event | btnVersionDelete.Click | BtnVersionDelete_Click > Find_Data > Find_Data_Cycle | SCP0083_GET_DIO_CYCLE_INVENTORY | GET | 719 |
| event | btnVersionDelete.Click | BtnVersionDelete_Click > SetSaveAfterChangedControl > SetComboVersion > GetVersionCombo | SCP0083_GET_DIO_VERSION_INFO | GET | 1729 |
| button | SaveButton | SaveButton > SaveData_Cycle | GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEDIOCYCLEINVENTORY] | 기타 | 1258 |
| button | SaveButton | SaveButton > SaveData_Cycle | SCP0083_SAVE_DIO_CYCLE_INVENTORY_ROW_DATASET | SAVE | 1258 |
| button | SaveButton | SaveButton > SaveData_Cycle > Find_Data_Cycle | SCP0083_GET_DIO_CYCLE_INVENTORY | GET | 719 |
| button | SaveButton | SaveButton > SaveData_Cycle > Find_Data_Cycle > Find_Data | SCP0083_GET_DIO_REPORT | GET | 551 |
| button | SaveButton | SaveButton > SaveData_Cycle > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 2808 |
| button | SaveButton | SaveButton > SaveData_Main | GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEDIOREPORT] | 기타 | 1055 |
| button | SaveButton | SaveButton > SaveData_Main | SCP0083_SAVE_DIO_REPORT_ROW_DATASET | SAVE | 1055 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0083_GET_DIO_AGING_LT | GET | - | FP_FORMATION_SHORTER_LT_M_SN, SCM_MST_ITEM_SN, SCM_MST_LINE_SN, SCM_MST_PLANT_SN, SCM_MST_YIELD_SN, SCP_ANL_DIO_REPORT_DETAIL, SCP_ANL_DIO_REPORT_DETAIL_AGING |
| SCP0083_SAVE_DIO_CYCLE_INVENTORY_ROW_DATASET | SAVE | SCP_ANL_DIO_REPORT, SCP_ANL_DIO_REPORT_H | SCP_ANL_DIO_CYCLE_INVENTORY |
| SCP0083_GET_DIO_REPORT | GET | - | SCP_ANL_DIO_REPORT |
| PR_SCP_ANL_DIO_REPORT_VERSION_DELETE | SAVE | SCP_ANL_DIO_CYCLE_INVENTORY, SCP_ANL_DIO_REPORT, SCP_ANL_DIO_REPORT_DETAIL, SCP_ANL_DIO_REPORT_DETAIL_AGING, SCP_ANL_DIO_REPORT_H, SCP_ANL_DIO_REPORT_VERSION | - |
| SCP0083_GET_DIO_OPERATION_LT | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_SITE, SCP_ANL_DIO_REPORT_DETAIL, SCP_MST_BOD_V |
| PR_SCM_SYS_LOG_BATCH | 기타 | - | - |
| SCP0083_GET_DIO_VERSION_INFO | GET | - | SCP_ANL_DIO_REPORT_VERSION |
| PR_SCP_ANL_DIO_REPORT | 기타 | SCP_ANL_DIO_CYCLE_INVENTORY, SCP_ANL_DIO_REPORT, SCP_ANL_DIO_REPORT_DETAIL, SCP_ANL_DIO_REPORT_DETAIL_AGING, SCP_ANL_DIO_REPORT_H, SCP_ANL_DIO_REPORT_VERSION | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_AGING_ITEM_FLOW_M_SN, SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_MODEL_FINAL_ITEM_BOM_V, SCM_MST_PLANT_SN, SCM_MST_SITE, SCP_ANL_PSI_GLOBAL, SCP_MST_BOD, SCP_MST_DISTRIBUTION_ROUTE, SCP_MST_FINAL_ITEM, SCP_MST_OPERATION_LT |
| SCP0083_GET_DIO_CYCLE_INVENTORY | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_ANL_DIO_CYCLE_INVENTORY |
| SCP0083_GET_PLAN_VERSION_INFO | GET | - | SCM_SYS_CALENDAR_M, SCP_ANL_DIO_REPORT, SCP_PLAN_VERSION_V |
| SCP0083_SAVE_DIO_REPORT_ROW_DATASET | SAVE | SCP_ANL_DIO_REPORT, SCP_ANL_DIO_REPORT_H | - |
| SCP0083_GET_DIO_REPORT_H | GET | - | SCP_ANL_DIO_REPORT_H |

### SCP0090

- 이름: AS-IS Allo_Target_Request, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 SCM0002, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 2, 읽는 표 10. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCP_ANL_ALLO_TARGET. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0075

```mermaid
flowchart LR
  SCR["SCP0090"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0090_GET_ITEM_BY_DIVISION<br/>W 0, R 4")]
  E0 --> P0
  E0 --> P0
  P1[("YESORNO")]
  E0 --> P1
  E1["event: this.spdMain.CellDoubleClick"]
  SCR --> E1
  P2[("SCP0090_GET_ALLO_TARGET_INFO<br/>W 0, R 1")]
  E1 --> P2
  E2["event: this.spdMain.ClipboardPasted"]
  SCR --> E2
  E2 --> P2
  E3["event: this.btnConfirm.Click"]
  SCR --> E3
  P3[("SCP0090_SAVE_ALLO_TARGET_REQUEST_CONFIRM<br/>W 2, R 2")]
  E3 --> P3
  P4[("SCP0090_GET_ALLO_TARGET_REQUEST<br/>W 0, R 1")]
  E3 --> P4
  E4["event: this.btnNew.Click"]
  SCR --> E4
  E4 --> P2
  E5["event: this.spdMain.Change"]
  SCR --> E5
  E5 --> P2
  E6["button: FindButton"]
  SCR --> E6
  E6 --> P4
  E7["button: SaveButton"]
  SCR --> E7
  P5[("SCP0090_SAVE_ALLO_TARGET_REQUEST<br/>W 1, R 0")]
  E7 --> P5
  E7 --> P4
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > InitControls > GetItemByDivision | SCP0090_GET_ITEM_BY_DIVISION | GET | 278 |
| event | this.Load | Form_Load > GetItemByDivision | SCP0090_GET_ITEM_BY_DIVISION | GET | 176 |
| event | this.Load | Form_Load > InitControls | YESORNO | 기타 | 153 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > SetToQty > Get_AlloTarget_Qty | SCP0090_GET_ALLO_TARGET_INFO | GET | 1097 |
| event | this.spdMain.ClipboardPasted | SpdMain_ClipboardPasted > SetToQty > Get_AlloTarget_Qty | SCP0090_GET_ALLO_TARGET_INFO | GET | 1097 |
| event | this.btnConfirm.Click | btnConfirm_Click | SCP0090_SAVE_ALLO_TARGET_REQUEST_CONFIRM | SAVE | 1369 |
| event | this.btnConfirm.Click | btnConfirm_Click > FindData_Main | SCP0090_GET_ALLO_TARGET_REQUEST | GET | 668 |
| event | this.btnNew.Click | btnNew_Click > Get_AlloTarget_Qty | SCP0090_GET_ALLO_TARGET_INFO | GET | 1097 |
| event | this.spdMain.Change | SpdMain_Change > SetToQty > Get_AlloTarget_Qty | SCP0090_GET_ALLO_TARGET_INFO | GET | 1097 |
| button | FindButton | FindButton > FindData_Main | SCP0090_GET_ALLO_TARGET_REQUEST | GET | 668 |
| button | SaveButton | SaveButton > SaveData_Main | SCP0090_SAVE_ALLO_TARGET_REQUEST | SAVE | 917 |
| button | SaveButton | SaveButton > SaveData_Main > FindData_Main | SCP0090_GET_ALLO_TARGET_REQUEST | GET | 668 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| SCP0050_GET_CAPA_PIC_USERINFO_POPUP | GET | - | SCM_MST_SSO_DEPT_INFO, SCM_MST_SSO_USER_INFO |
| SCP0090_GET_ALLO_TARGET_INFO | GET | - | SCP_ANL_ALLO_TARGET |
| SCP0090_GET_ALLO_TARGET_REQUEST | GET | - | SCP_ANL_ALLO_TARGET_REQUEST |
| SCP0090_GET_ITEM_BY_DIVISION | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| SCP0090_SAVE_ALLO_TARGET_REQUEST | SAVE | SCP_ANL_ALLO_TARGET_REQUEST | - |
| SCP0090_SAVE_ALLO_TARGET_REQUEST_CONFIRM | SAVE | SCP_ANL_ALLO_TARGET, SCP_ANL_ALLO_TARGET_REQUEST | SCM_MST_ITEM_SN, SCM_SYS_CALENDAR_M, SCM_SYS_LOG_BATCH |

### SCP0091

- 이름: AS-IS INTRANSIT, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 0, 읽는 표 16. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 3: SCM_DNM_DELIVERY_TRACKING, SCM_DNM_INTRANSIT_C, SCP_MST_FINAL_ITEM

```mermaid
flowchart LR
  SCR["SCP0091"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P0
  P1[("COMMONDATALIST [CODE=LOOKUPCOMMON]")]
  E0 --> P1
  E0 --> P1
  E1["event: spdMain.CellDoubleClick"]
  SCR --> E1
  P2[("SCP0091_GET_VALIDATION_SHIPMENT_DETAIL<br/>W 0, R 7")]
  E1 --> P2
  E2["event: this.btnColumn.Click"]
  SCR --> E2
  E2 --> P0
  E3["button: FindButton"]
  SCR --> E3
  P3[("SCP0091_GET_VALIDATION_SHIPMENT_REPORT<br/>W 0, R 7")]
  E3 --> P3
  E3 --> P0
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > CreateSpread > InitSpread > SetSpreadInit > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 929 |
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 184 |
| event | this.Load | Form_Load > InitControls | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 195 |
| event | spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindDetail_Data | SCP0091_GET_VALIDATION_SHIPMENT_DETAIL | GET | 766 |
| event | this.btnColumn.Click | BtnColumn_Click > InitSpread > SetSpreadInit > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 929 |
| button | FindButton | FindButton > Find_Data | SCP0091_GET_VALIDATION_SHIPMENT_REPORT | GET | 612 |
| button | FindButton | FindButton > Find_Data > InitSpread > SetSpreadInit > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 929 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0091_GET_VALIDATION_SHIPMENT_REPORT | GET | - | SCM_DNM_INTRANSIT_C, SCM_MST_ITEM_SN, SCM_MST_SHEET_COLUMNS, SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCP_MST_BOD_N_V, SCP_MST_FINAL_ITEM |
| SCP0091_GET_VALIDATION_SHIPMENT_DETAIL | GET | - | SCM_DNM_DELIVERY_TRACKING, SCM_DNM_INTRANSIT_C, SCM_MST_ITEM_SN, SCM_MST_PORT, SCM_SYS_CALENDAR_M, SCP_MST_BOD_N_V, SCP_MST_FINAL_ITEM |
| UP_FX_GETGSCMAUTHENTICATIONMENULIST | 기타 | - | SCM_ADM_LOOKUP_MASTER_DETAIL, TB_FX_GROUPMENUAUTH, TB_FX_MENUITEMINFO, TB_FX_PROGRAMINFO, TB_FX_USER, TB_FX_USERGROUPAUTHEXTENTION, TB_FX_USERGROUPINFO |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |

### SCP0092

- 이름: AS-IS RTF_ArcheivementRate, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 1, 읽는 표 26. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 4: DM_MST_VERSION, DM_PLN_MKT_FCST, SCP_MST_FINAL_ITEM, SCP_MST_ITEM_CELL_CF

```mermaid
flowchart LR
  SCR["SCP0092"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0092_GET_PIC_USERINFO_POPUP<br/>W 0, R 3")]
  E0 --> P0
  P1[("SCP0092_GET_SHEET_CALENDAR_MONTH_WEEK<br/>W 0, R 1")]
  E0 --> P1
  P2[("SCM0001_GET_LOOKUP_VALUES<br/>W 0, R 1")]
  E0 --> P2
  P3[("UP_FX_GETCOMMONDATALIST_DM<br/>W 0, R 13")]
  E0 --> P3
  P4[("COMMONDATALIST [CODE=ENDCUSTOMERBYDIVISION40]")]
  E0 --> P4
  P5[("DMF0003_GET_QTY_TYPE_CODE<br/>W 0, R 1")]
  E0 --> P5
  E0 --> P4
  E1["event: this.btnButtonList.UsrButtonList_Click_D"]
  SCR --> E1
  E1 --> P0
  E2["button: FindButton"]
  SCR --> E2
  E2 --> P0
  P6[("SCP0092_GET_RTF_ARCHEIVEMENT_RATE_WEEKLY<br/>W 1, R 15")]
  E2 --> P6
  P7[("SCP0092_GET_RTF_ARCHEIVEMENT_RATE_SUMMARY<br/>W 1, R 15")]
  E2 --> P7
  E3["event: cboWeeklyDivision.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P2
  E3 --> P4
  E4["event: cboWeeklyWeek.SelectedIndexChanged"]
  SCR --> E4
  P8[("SCP0092_GET_RTF_ARCHEIVEMENT_RATE_WEEKLY_TERM<br/>W 0, R 3")]
  E4 --> P8
  E4 --> P4
  E5["event: rgrpWeeklyIsPreWeek.SelectedIndexChanged"]
  SCR --> E5
  E5 --> P8
  E6["event: clbWeeklyTeam.SelectedIndexChanged"]
  SCR --> E6
  E6 --> P4
  E7["event: cboSummaryDivision.SelectedIndexChanged"]
  SCR --> E7
  E7 --> P2
  E7 --> P4
  E7 --> P1
  E8["event: clbSummaryTeam.SelectedIndexChanged"]
  SCR --> E8
  E8 --> P4
  E9["event: btnSummaryColumn.Click"]
  SCR --> E9
  E9 --> P1
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > FindData | SCP0092_GET_PIC_USERINFO_POPUP | GET | 175 |
| event | this.Load | Form_Load > CreateSpread > CreateSpreadSummary > InitSpreadSummary > SetSpreadInitSummary > SetSpdTitleSummary | SCP0092_GET_SHEET_CALENDAR_MONTH_WEEK | GET | 2733 |
| event | this.Load | Form_Load > InitControls > InitSummaryItemType > GetItemType | SCM0001_GET_LOOKUP_VALUES | GET | 2777 |
| event | this.Load | Form_Load > InitControls > InitSummaryFcstType > GetFcstType | UP_FX_GETCOMMONDATALIST_DM | 기타 | 2759 |
| event | this.Load | Form_Load > InitControls > InitSummaryEndCustomer | COMMONDATALIST [CODE=ENDCUSTOMERBYDIVISION40] | 기타 | 616 |
| event | this.Load | Form_Load > InitControls > InitSummaryQty > GetQtyData | DMF0003_GET_QTY_TYPE_CODE | GET | 2746 |
| event | this.Load | Form_Load > InitControls > InitWeeklyEndCustomer | COMMONDATALIST [CODE=ENDCUSTOMERBYDIVISION40] | 기타 | 601 |
| event | this.btnButtonList.UsrButtonList_Click_Detected | BtnButtonList_UsrButtonList_Click_Detected > FindButton > FindData | SCP0092_GET_PIC_USERINFO_POPUP | GET | 175 |
| button | FindButton | FindButton > FindData | SCP0092_GET_PIC_USERINFO_POPUP | GET | 175 |
| button | FindButton | FindButton > FindData > FindDataWeekly | SCP0092_GET_RTF_ARCHEIVEMENT_RATE_WEEKLY | GET | 2088 |
| button | FindButton | FindButton > FindData > FindDataSummary | SCP0092_GET_RTF_ARCHEIVEMENT_RATE_SUMMARY | GET | 2051 |
| event | cboWeeklyDivision.SelectedIndexChanged | cboWeeklyDivision_SelectedIndexChanged > InitWeeklyItemType > GetItemType | SCM0001_GET_LOOKUP_VALUES | GET | 2777 |
| event | cboWeeklyDivision.SelectedIndexChanged | cboWeeklyDivision_SelectedIndexChanged > InitWeeklyEndCustomer | COMMONDATALIST [CODE=ENDCUSTOMERBYDIVISION40] | 기타 | 601 |
| event | cboWeeklyWeek.SelectedIndexChanged | cboWeeklyWeek_SelectedIndexChanged > rgrpWeeklyIsPreWeek_SelectedIndexChanged > SetPlanWeek | SCP0092_GET_RTF_ARCHEIVEMENT_RATE_WEEKLY_TERM | GET | 3232 |
| event | cboWeeklyWeek.SelectedIndexChanged | cboWeeklyWeek_SelectedIndexChanged > InitWeeklyEndCustomer | COMMONDATALIST [CODE=ENDCUSTOMERBYDIVISION40] | 기타 | 601 |
| event | rgrpWeeklyIsPreWeek.SelectedIndexChanged | rgrpWeeklyIsPreWeek_SelectedIndexChanged > SetPlanWeek | SCP0092_GET_RTF_ARCHEIVEMENT_RATE_WEEKLY_TERM | GET | 3232 |
| event | clbWeeklyTeam.SelectedIndexChanged | clbWeeklyTeam_SelectedIndexChanged > InitWeeklyEndCustomer | COMMONDATALIST [CODE=ENDCUSTOMERBYDIVISION40] | 기타 | 601 |
| event | cboSummaryDivision.SelectedIndexChanged | cboSummaryDivision_SelectedIndexChanged > InitSummaryItemType > GetItemType | SCM0001_GET_LOOKUP_VALUES | GET | 2777 |
| event | cboSummaryDivision.SelectedIndexChanged | cboSummaryDivision_SelectedIndexChanged > InitSummaryEndCustomer | COMMONDATALIST [CODE=ENDCUSTOMERBYDIVISION40] | 기타 | 616 |
| event | cboSummaryDivision.SelectedIndexChanged | cboSummaryDivision_SelectedIndexChanged > InitSpreadSummary > SetSpreadInitSummary > SetSpdTitleSummary | SCP0092_GET_SHEET_CALENDAR_MONTH_WEEK | GET | 2733 |
| event | clbSummaryTeam.SelectedIndexChanged | clbSummaryTeam_SelectedIndexChanged > InitSummaryEndCustomer | COMMONDATALIST [CODE=ENDCUSTOMERBYDIVISION40] | 기타 | 616 |
| event | btnSummaryColumn.Click | btnSummaryColumn_Click > InitSpreadSummary > SetSpreadInitSummary > SetSpdTitleSummary | SCP0092_GET_SHEET_CALENDAR_MONTH_WEEK | GET | 2733 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCM0001_GET_PLANT_SITE_BY_END_CUSTOMER | GET | - | SCM_MST_SITE |
| SCP0092_GET_RTF_ARCHEIVEMENT_RATE_WEEKLY | GET | SCM_MST_TITLESET_USER | DM_MST_ITEM_SINGLE_V, DM_MST_VERSION, DM_PLN_MKT_FCST, SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_SHEET_COLUMNS, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_MST_SSO_DEPT_INFO, SCM_MST_SSO_USER_INFO, SCM_SYS_CALENDAR_M, SCP_MST_FINAL_ITEM, SCP_MST_ITEM_CELL_CF, SCP_RPT_RTF_ARC |
| SCP0092_GET_RTF_ARCHEIVEMENT_RATE_SUMMARY | GET | SCM_MST_TITLESET_USER | DM_MST_ITEM_SINGLE_V, DM_MST_VERSION, DM_PLN_MKT_FCST, SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_SHEET_MEASURE, SCM_MST_SITE_ITEM, SCM_MST_SSO_DEPT_INFO, SCM_MST_SSO_USER_INFO, SCM_SYS_CALENDAR_M, SCP_MST_FINAL_ITEM, SCP_MST_ITEM_CELL_CF, SCP_RPT_RTF_ARC |
| PR_GET_DAY_RANGE | GET | - | SCM_SYS_CALENDAR_M, TB_FX_USER |
| DM0003_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCM0001_GET_LOOKUP_VALUES | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| UP_FX_GETCOMMONDATALIST_DM | 기타 | - | DM_MST_BUCKET_CONVERSION, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_ITEM_M_SN, SCM_LINE_HIERARCHY_V_SN, SCM_MST_ITEM_SN, SCM_MST_PLANT_SN, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_MST_SITE_ITEM_PRIORITY, SCM_MST_SSO_USER_INFO, SCM_SYS_CALENDAR_M, TB_FX_USERGROUPAUTHEXTENTION |
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCP0092_GET_RTF_ARCHEIVEMENT_RATE_WEEKLY_TERM | GET | - | SCM_SYS_CALENDAR_M, SCP_PLAN_VERSION_V, SCP_PLN_INTERFACE_YN |
| SCP0092_GET_SHEET_CALENDAR_MONTH_WEEK | GET | - | SCM_SYS_CALENDAR_M |
| DMF0003_GET_QTY_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCM0001_GET_CUSTOMER_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCP0092_GET_PIC_USERINFO_POPUP | GET | - | SCM_MST_SSO_DEPT_INFO, SCM_MST_SSO_USER_INFO, SCP_MST_FINAL_ITEM |
| SCM0001_GET_TEAM_BY_DIVISION | GET | - | SCM_MST_SITE |

### SCP0093

- 이름: AS-IS DIO_Trend_Report, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 2, 읽는 표 14. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 3: SCP_ANL_LONG_TERM_STOCK, SCP_MST_FINAL_ITEM, SCP_RPT_DIO_TREND_MM

```mermaid
flowchart LR
  SCR["SCP0093"]
  E0["event: this.btnButtonList.UsrButtonList_Click_D"]
  SCR --> E0
  P0[("SCP0093_SAVE_DIO_REPORT_REASON<br/>W 1, R 0")]
  E0 --> P0
  P1[("SCP0093_GET_DIO_TREND_DATA_REASON<br/>W 0, R 4")]
  E0 --> P1
  P2[("SCP0093_GET_DIO_TREND_DATA_PRICE<br/>W 0, R 1")]
  E0 --> P2
  E1["event: this.Load"]
  SCR --> E1
  E1 --> P1
  E1 --> P2
  P3[("SCP0084_GET_MONTH_RANGE<br/>W 0, R 1")]
  E1 --> P3
  P4[("SCP0070_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E1 --> P4
  E2["event: btnSearch.Click"]
  SCR --> E2
  E2 --> P1
  E3["event: spdMain.ActiveSheetChanged"]
  SCR --> E3
  E3 --> P2
  E4["button: FindButton"]
  SCR --> E4
  E4 --> P2
  E4 --> P1
  E4 --> P2
  P5[("SCP0093_GET_DIO_TREND_DATA<br/>W 0, R 11")]
  E4 --> P5
  E4 --> P4
  E5["button: SaveButton"]
  SCR --> E5
  E5 --> P0
  E5 --> P1
  E5 --> P2
  P6[("SCP0093_SAVE_DIO_TREND_DATA<br/>W 1, R 0")]
  E5 --> P6
  E5 --> P5
  E5 --> P4
  E6["event: cboBucketType.SelectedIndexChanged"]
  SCR --> E6
  E6 --> P4
  E7["event: this.spdMain.CellDoubleClick"]
  SCR --> E7
  P7[("SCP0093_GET_DIO_TREND_REPORT_CHART_MODEL<br/>W 0, R 7")]
  E7 --> P7
  E8["event: this.btnMeasure.Click"]
  SCR --> E8
  E8 --> P4
  E9["button: EditButton"]
  SCR --> E9
  E9 --> P4
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.btnButtonList.UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected > SaveData | SCP0093_SAVE_DIO_REPORT_REASON | SAVE | 650 |
| event | this.btnButtonList.UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected > SaveData > FindData | SCP0093_GET_DIO_TREND_DATA_REASON | GET | 392 |
| event | this.btnButtonList.UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected > SaveData > FindData > GetListPrice | SCP0093_GET_DIO_TREND_DATA_PRICE | GET | 506 |
| event | this.Load | Form_Load > FindData | SCP0093_GET_DIO_TREND_DATA_REASON | GET | 392 |
| event | this.Load | Form_Load > FindData > GetListPrice | SCP0093_GET_DIO_TREND_DATA_PRICE | GET | 506 |
| event | this.Load | Form_Load > InitControls > GetMonthRange | SCP0084_GET_MONTH_RANGE | GET | 839 |
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | SCP0070_GET_SHEET_CALENDAR_3SPAN | GET | 2583 |
| event | btnSearch.Click | BtnSearch_Click > FindCopyData | SCP0093_GET_DIO_TREND_DATA_REASON | GET | 553 |
| event | spdMain.ActiveSheetChanged | SpdMain_ActiveSheetChanged > FindPrice | SCP0093_GET_DIO_TREND_DATA_PRICE | GET | 452 |
| button | FindButton | FindButton > FindPrice | SCP0093_GET_DIO_TREND_DATA_PRICE | GET | 452 |
| button | FindButton | FindButton > FindData | SCP0093_GET_DIO_TREND_DATA_REASON | GET | 392 |
| button | FindButton | FindButton > FindData > GetListPrice | SCP0093_GET_DIO_TREND_DATA_PRICE | GET | 506 |
| button | FindButton | FindButton > Find_Data | SCP0093_GET_DIO_TREND_DATA | GET | 1422 |
| button | FindButton | FindButton > Find_Data > InitSpread > GetSpdTitle | SCP0070_GET_SHEET_CALENDAR_3SPAN | GET | 2583 |
| button | SaveButton | SaveButton > SaveData | SCP0093_SAVE_DIO_REPORT_REASON | SAVE | 650 |
| button | SaveButton | SaveButton > SaveData > FindData | SCP0093_GET_DIO_TREND_DATA_REASON | GET | 392 |
| button | SaveButton | SaveButton > SaveData > FindData > GetListPrice | SCP0093_GET_DIO_TREND_DATA_PRICE | GET | 506 |
| button | SaveButton | SaveButton > Save_Data | SCP0093_SAVE_DIO_TREND_DATA | SAVE | 1904 |
| button | SaveButton | SaveButton > Save_Data > Find_Data | SCP0093_GET_DIO_TREND_DATA | GET | 1422 |
| button | SaveButton | SaveButton > Save_Data > Find_Data > InitSpread > GetSpdTitle | SCP0070_GET_SHEET_CALENDAR_3SPAN | GET | 2583 |
| event | cboBucketType.SelectedIndexChanged | CboBucketType_SelectedIndexChanged > EditButton > Find_Data_Reset > InitSpread > GetSpdTitle | SCP0070_GET_SHEET_CALENDAR_3SPAN | GET | 2583 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > Find_Chart_Model | SCP0093_GET_DIO_TREND_REPORT_CHART_MODEL | GET | 1620 |
| event | this.btnMeasure.Click | btnMeasure_Click > InitSpread > GetSpdTitle | SCP0070_GET_SHEET_CALENDAR_3SPAN | GET | 2583 |
| button | EditButton | EditButton > Find_Data_Reset > InitSpread > GetSpdTitle | SCP0070_GET_SHEET_CALENDAR_3SPAN | GET | 2583 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0093_GET_DIO_TREND_DATA_PRICE | GET | - | SCP_RPT_DIO_TREND_MM |
| SCP0093_SAVE_DIO_REPORT_REASON | SAVE | SCP_RPT_DIO_TREND_MM_REASON | - |
| SCP0093_GET_DIO_TREND_REPORT_CHART_MODEL | GET | - | SCM_MST_BUCKET, SCM_MST_PROJECT, SCM_MST_SHEET_MEASURE, SCM_MST_SSO_DEPT_INFO, SCM_MST_SSO_USER_INFO, SCM_MST_TITLESET_USER, SCP_RPT_DIO_TREND_MM |
| SCP0084_GET_MONTH_RANGE | GET | - | SCP_ANL_LONG_TERM_STOCK |
| PR_SCM_SYS_LOG_BATCH | 기타 | - | - |
| SCP0093_SAVE_DIO_TREND_DATA | SAVE | SCP_RPT_DIO_TREND_MM | - |
| SCP0093_GET_DIO_TREND_DATA_REASON | GET | - | SCM_MST_DIVISION, SCM_MST_SHEET_MEASURE, SCP_RPT_DIO_TREND_MM, SCP_RPT_DIO_TREND_MM_REASON |
| SCP0093_GET_DIO_TREND_DATA | GET | - | SCM_MST_BUCKET, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SHEET_MEASURE, SCM_MST_SSO_DEPT_INFO, SCM_MST_SSO_USER_INFO, SCM_MST_TITLESET_USER, SCM_MST_YIELD_SN, SCP_MST_FINAL_ITEM, SCP_RPT_DIO_TREND_MM, SCP_RPT_DIO_TREND_MM_REASON |
| SCP0070_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |

### SCP0094

- 이름: AS-IS GlobalPSI_Auto, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 SCM0002, SCM0002, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 0, 읽는 표 20. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 6: DM_PLN_SALES_PLAN_RESULT, SCM_DNM_EXFACTORY_RESULT, SCP_ANL_PSI_GLOBAL, SCP_ANL_TACT_TIME, SCP_ANL_WORKING_TIME, SCP_MST_FINAL_ITEM

```mermaid
flowchart LR
  SCR["SCP0094"]
  E0["event: this.btnMeasure.Click"]
  SCR --> E0
  P0[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P0
  E1["event: this.Load"]
  SCR --> E1
  E1 --> P0
  P1[("DM0003_GET_BUCKET_TYPE_CODE<br/>W 0, R 1")]
  E1 --> P1
  P2[("COMMONDATALIST [CODE=PLANSEQ]")]
  E1 --> P2
  P3[("COMMONDATALIST [CODE=PLANTYPE]")]
  E1 --> P3
  P4[("COMMONDATALIST [CODE=DATE_WEEKLY]")]
  E1 --> P4
  P5[("COMMONDATALIST [CODE=FROMSITEBYDIVISION]")]
  E1 --> P5
  E2["event: this.cboBucketType.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P0
  E3["event: this.chkAll.CheckedChanged"]
  SCR --> E3
  E3 --> P0
  E4["event: cboDivision.SelectedIndexChanged"]
  SCR --> E4
  E4 --> P2
  E4 --> P3
  E4 --> P4
  E4 --> P5
  E5["event: cboPlanDate.SelectedIndexChanged"]
  SCR --> E5
  E5 --> P3
  E6["event: cboPlanType.SelectedIndexChanged"]
  SCR --> E6
  E6 --> P2
  E7["button: FindButton"]
  SCR --> E7
  P6[("SCP0094_GET_GLOBAL_PSI_AUTO<br/>W 0, R 19")]
  E7 --> P6
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.btnMeasure.Click | btnMeasure_Click > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1056 |
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1056 |
| event | this.Load | Form_Load > InitControls > InitBucket > GetBucketType | DM0003_GET_BUCKET_TYPE_CODE | GET | 1034 |
| event | this.Load | Form_Load > InitControls > SetChangedControl > InitSeq | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 471 |
| event | this.Load | Form_Load > InitControls > SetChangedControl > InitPlanType | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 490 |
| event | this.Load | Form_Load > InitControls > SetChangedControl > InitPlanDate | COMMONDATALIST [CODE=DATE_WEEKLY] | 기타 | 481 |
| event | this.Load | Form_Load > InitControls > SetChangedControl > InitToSite > InitSite | COMMONDATALIST [CODE=FROMSITEBYDIVISION] | 기타 | 439 |
| event | this.cboBucketType.SelectedIndexChanged | CboBucketType_SelectedIndexChanged > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1056 |
| event | this.chkAll.CheckedChanged | ChkAll_CheckedChanged > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 1056 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl > InitSeq | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 471 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl > InitPlanType | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 490 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl > InitPlanDate | COMMONDATALIST [CODE=DATE_WEEKLY] | 기타 | 481 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl > InitToSite > InitSite | COMMONDATALIST [CODE=FROMSITEBYDIVISION] | 기타 | 439 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > InitPlanType | COMMONDATALIST [CODE=PLANTYPE] | 기타 | 490 |
| event | cboPlanType.SelectedIndexChanged | CboPlanType_SelectedIndexChanged > InitSeq | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 471 |
| button | FindButton | FindButton > FindData > FindDataMain | SCP0094_GET_GLOBAL_PSI_AUTO | GET | 800 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCM0001_GET_SITE_BY_DIVISION | GET | - | SCM_MST_SITE |
| SCM0002_GET_ITEM_BY_DIVISION_POPUP | GET | - | SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0094_GET_GLOBAL_PSI_AUTO | GET | - | DM_PLN_SALES_PLAN_RESULT, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_EXFACTORY_RESULT, SCM_DNM_PRODUCT_RESULT_V, SCM_MST_FINAL_ITEM_V, SCM_MST_ITEM_SN, SCM_MST_MODEL_FINAL_ITEM_BOM_V, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_MST_SSO_DEPT_INFO, SCM_MST_SSO_USER_INFO, SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCP_ANL_BOD_N_V_PLAN_H, SCP_ANL_PSI_GLOBAL, SCP_ANL_TACT_TIME, SCP_ANL_WORKING_TIME, SCP_MST_FINAL_ITEM |

### SCP0099

- 이름: AS-IS Business_Plan_LongTerm, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 SCP0099, SCP0099, SCP0099, SCP0099, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 5, 읽는 표 29. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 6: DM_MST_VERSION, SCP_ANL_PRODUCTION_PLAN, SCP_MST_CELL_PROD_ASSY_MAP, SCP_MST_FINAL_ITEM, TH_ENG_NET_DEMAND_SN, TH_ENG_PLAN_BOM_SN

```mermaid
flowchart LR
  SCR["SCP0099"]
  E0["event: this.btnPlanInfo.Click"]
  SCR --> E0
  P0[("SCP0099_GET_LONGTERM_PLAN<br/>W 0, R 1")]
  E0 --> P0
  E1["event: this.btnRelease.Click"]
  SCR --> E1
  P1[("SCP0099_SAVE_LONGTERM_PLAN_RELEASE<br/>W 3, R 7")]
  E1 --> P1
  E1 --> P1
  E1 --> P0
  E2["event: this.cboPlan.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P0
  E3["event: this.Load"]
  SCR --> E3
  E3 --> P0
  P2[("SCP0099_GET_VERSION_INFO<br/>W 0, R 1")]
  E3 --> P2
  P3[("SCP0099_GET_LONGTERM_PLAN_DATE<br/>W 0, R 3")]
  E3 --> P3
  E3 --> P0
  E3 --> P2
  E3 --> P0
  E4["event: cboDivision.SelectedIndexChanged"]
  SCR --> E4
  E4 --> P0
  E5["event: btnNew.Click"]
  SCR --> E5
  E5 --> P0
  E6["button: FindButton"]
  SCR --> E6
  P4[("SCP0099_GET_LONGTERM_PLAN_DETAIL<br/>W 0, R 2")]
  E6 --> P4
  E6 --> P0
  E7["button: SaveButton"]
  SCR --> E7
  P5[("GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEPLANPRODEDIT]")]
  E7 --> P5
  P6[("SCP0099_SAVE_PLAN_PROD_EDIT<br/>W 1, R 0")]
  E7 --> P6
  P7[("GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEPLANPROD]")]
  E7 --> P7
  P8[("SCP0099_SAVE_PLAN_PROD<br/>W 1, R 0")]
  E7 --> P8
  P9[("GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEPLANPRODDEL]")]
  E7 --> P9
  P10[("SCP0099_SAVE_PLAN_PROD_DEL<br/>W 1, R 0")]
  E7 --> P10
  P11[("GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEPLANRTFEDIT]")]
  E7 --> P11
  P12[("SCP0099_SAVE_PLAN_RTF_EDIT<br/>W 1, R 0")]
  E7 --> P12
  P13[("GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEPLANRTF]")]
  E7 --> P13
  P14[("SCP0099_SAVE_PLAN_RTF<br/>W 1, R 0")]
  E7 --> P14
  P15[("GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEPLANRTFDEL]")]
  E7 --> P15
  P16[("SCP0099_SAVE_PLAN_RTF_DEL<br/>W 1, R 0")]
  E7 --> P16
  E7 --> P4
  E8["event: this.btnButtonList.UsrButtonList_Click_D"]
  SCR --> E8
  P17[("SCP0099_SAVE_LONGTERM_PLAN<br/>W 1, R 0")]
  E8 --> P17
  P18[("SCP0099_DEL_LONGTERM_PLAN<br/>W 1, R 0")]
  E8 --> P18
  E8 --> P0
  E9["event: this.btnOK.Click"]
  SCR --> E9
  E9 --> P13
  E9 --> P14
  E9 --> P7
  E9 --> P8
  E10["event: this.cboPlanDate.SelectedIndexChanged"]
  SCR --> E10
  P19[("COMMONDATALIST [CODE=PLANSEQ]")]
  E10 --> P19
  E11["event: this.btnCopy.Click"]
  SCR --> E11
  P20[("SCP0099_SAVE_LONGTERM_PLAN_COPY<br/>W 3, R 20")]
  E11 --> P20
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.btnPlanInfo.Click | btnPlanInfo_Click > setCboPlan | SCP0099_GET_LONGTERM_PLAN | GET | 284 |
| event | this.btnRelease.Click | btnRelease_Click | SCP0099_SAVE_LONGTERM_PLAN_RELEASE | SAVE | 1129 |
| event | this.btnRelease.Click | btnRelease_Click > ReleasePlan | SCP0099_SAVE_LONGTERM_PLAN_RELEASE | SAVE | 383 |
| event | this.btnRelease.Click | btnRelease_Click > ReleasePlan > FindData | SCP0099_GET_LONGTERM_PLAN | GET | 171 |
| event | this.cboPlan.SelectedIndexChanged | cboPlan_SelectedIndexChanged | SCP0099_GET_LONGTERM_PLAN | GET | 1182 |
| event | this.Load | Form_Load > setCboPlan | SCP0099_GET_LONGTERM_PLAN | GET | 284 |
| event | this.Load | Form_Load > InitControls | SCP0099_GET_VERSION_INFO | GET | 107 |
| event | this.Load | Form_Load > setPlanDate | SCP0099_GET_LONGTERM_PLAN_DATE | GET | 115 |
| event | this.Load | Form_Load > setCboPlan | SCP0099_GET_LONGTERM_PLAN | GET | 89 |
| event | this.Load | Form_Load > InitControls | SCP0099_GET_VERSION_INFO | GET | 162 |
| event | this.Load | Form_Load > FindData | SCP0099_GET_LONGTERM_PLAN | GET | 171 |
| event | cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl > setCboPlan | SCP0099_GET_LONGTERM_PLAN | GET | 284 |
| event | btnNew.Click | BtnNew_Click > setCboPlan | SCP0099_GET_LONGTERM_PLAN | GET | 284 |
| button | FindButton | FindButton > FindData_Main | SCP0099_GET_LONGTERM_PLAN_DETAIL | GET | 990 |
| button | FindButton | FindButton > FindData | SCP0099_GET_LONGTERM_PLAN | GET | 171 |
| button | SaveButton | SaveButton > SaveData | GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEPLANPRODEDIT] | 기타 | 639 |
| button | SaveButton | SaveButton > SaveData | SCP0099_SAVE_PLAN_PROD_EDIT | SAVE | 639 |
| button | SaveButton | SaveButton > SaveData | GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEPLANPROD] | 기타 | 668 |
| button | SaveButton | SaveButton > SaveData | SCP0099_SAVE_PLAN_PROD | SAVE | 668 |
| button | SaveButton | SaveButton > SaveData | GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEPLANPRODDEL] | 기타 | 693 |
| button | SaveButton | SaveButton > SaveData | SCP0099_SAVE_PLAN_PROD_DEL | SAVE | 693 |
| button | SaveButton | SaveButton > SaveData | GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEPLANRTFEDIT] | 기타 | 815 |
| button | SaveButton | SaveButton > SaveData | SCP0099_SAVE_PLAN_RTF_EDIT | SAVE | 815 |
| button | SaveButton | SaveButton > SaveData | GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEPLANRTF] | 기타 | 844 |
| button | SaveButton | SaveButton > SaveData | SCP0099_SAVE_PLAN_RTF | SAVE | 844 |
| button | SaveButton | SaveButton > SaveData | GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEPLANRTFDEL] | 기타 | 869 |
| button | SaveButton | SaveButton > SaveData | SCP0099_SAVE_PLAN_RTF_DEL | SAVE | 869 |
| button | SaveButton | SaveButton > SaveData > FindData_Main | SCP0099_GET_LONGTERM_PLAN_DETAIL | GET | 990 |
| event | this.btnButtonList.UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected > SaveData | SCP0099_SAVE_LONGTERM_PLAN | SAVE | 160 |
| event | this.btnButtonList.UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected > OKButtonClick | SCP0099_DEL_LONGTERM_PLAN | 기타 | 300 |
| event | this.btnButtonList.UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected > OKButtonClick > FindData | SCP0099_GET_LONGTERM_PLAN | GET | 171 |
| event | this.btnOK.Click | btnOK_Click > SaveRTF | GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEPLANRTF] | 기타 | 1131 |
| event | this.btnOK.Click | btnOK_Click > SaveRTF | SCP0099_SAVE_PLAN_RTF | SAVE | 1131 |
| event | this.btnOK.Click | btnOK_Click > SaveProd | GENERALRUNPROCEDURECUSTOMTABLE [PROCEDURE=SAVEPLANPROD] | 기타 | 1034 |
| event | this.btnOK.Click | btnOK_Click > SaveProd | SCP0099_SAVE_PLAN_PROD | SAVE | 1034 |
| event | this.cboPlanDate.SelectedIndexChanged | cboPlanDate_SelectedIndexChanged | COMMONDATALIST [CODE=PLANSEQ] | 기타 | 212 |
| event | this.btnCopy.Click | btnCopy_Click | SCP0099_SAVE_LONGTERM_PLAN_COPY | SAVE | 244 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0099_DEL_LONGTERM_PLAN | 기타 | SCP_ANL_BUSINESS_PLAN_INFO | SCM_SYS_LOG_BATCH |
| SCP0099_GET_LONGTERM_PLAN | GET | - | SCP_ANL_BUSINESS_PLAN_INFO |
| SCP0099_GET_LONGTERM_PLAN_DATE | GET | - | SCM_SYS_CALENDAR_M, SCP_PLAN_VERSION_V, SCP_PLN_INTERFACE_YN |
| SCP0099_GET_LONGTERM_PLAN_DETAIL | GET | - | SCP_ANL_BUSINESS_PLAN_PROD, SCP_ANL_BUSINESS_PLAN_RTF |
| SCP0099_GET_VERSION_INFO | GET | - | DM_MST_VERSION |
| SCP0099_SAVE_LONGTERM_PLAN | SAVE | SCP_ANL_BUSINESS_PLAN_INFO | SCM_SYS_LOG_BATCH |
| SCP0099_SAVE_LONGTERM_PLAN_COPY | SAVE | SCP_ANL_BUSINESS_PLAN_INFO, SCP_ANL_BUSINESS_PLAN_PROD, SCP_ANL_BUSINESS_PLAN_RTF | ELEC_PLAN_INFO, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_BUCKET, SCM_MST_DIVISION, SCM_MST_ITEM_SN, SCM_MST_MODEL_FINAL_ITEM_BOM_V, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_PROJECT, SCM_MST_SITE, SCM_MST_SITE_ITEM_PRIORITY, SCP_ANL_PRODUCTION_PLAN, SCP_MST_BOD, SCP_MST_FINAL_ITEM, SCP_MST_FINAL_ITEM_V, SCP_MST_MODEL_ALLOCATION, SCP_PLN_RTF_ALLOCATION_V, TH_ENG_NET_DEMAND_SN, TH_ENG_PLAN_BOM_SN, TH_EXP_PEGGING_INFO_SN |
| SCP0099_SAVE_LONGTERM_PLAN_RELEASE | SAVE | SCP_ANL_BUSINESS_PLAN_INFO, SCP_ANL_BUSINESS_PLAN_RTF_DM, XIF_BPS_PROD_PLAN_S_SN | SCM_MST_DIVISION, SCM_MST_PLANT_SN, SCM_MST_SITE, SCM_SYS_LOG_BATCH, SCP_ANL_BUSINESS_PLAN_PROD, SCP_ANL_BUSINESS_PLAN_RTF, SCP_MST_CELL_PROD_ASSY_MAP, SCP_MST_FINAL_ITEM |
| SCP0099_SAVE_PLAN_PROD_DEL | SAVE | SCP_ANL_BUSINESS_PLAN_PROD | - |
| SCP0099_SAVE_PLAN_PROD_EDIT | SAVE | SCP_ANL_BUSINESS_PLAN_PROD | - |
| SCP0099_SAVE_PLAN_RTF_EDIT | SAVE | SCP_ANL_BUSINESS_PLAN_RTF | - |
| SCP0099_SAVE_PLAN_RTF_DEL | SAVE | SCP_ANL_BUSINESS_PLAN_RTF | - |
| SCP0099_SAVE_PLAN_RTF | SAVE | SCP_ANL_BUSINESS_PLAN_RTF | - |
| SCP0099_SAVE_PLAN_PROD | SAVE | SCP_ANL_BUSINESS_PLAN_PROD | - |

### SCP0102

- 이름: AS-IS BOD_Validation_Report, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 0, 읽는 표 12. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 2: SCM_DNM_DELIVERY_TRACKING, SCM_DNM_EXFACTORY_RESULT

```mermaid
flowchart LR
  SCR["SCP0102"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCM0001_GET_SCP_DAY_PERIOD<br/>W 0, R 1")]
  E0 --> P0
  P1[("SSP0028_GET_AREA")]
  E0 --> P1
  P2[("SSP0028_GET_CITY<br/>W 0, R 2")]
  E0 --> P2
  P3[("SSP0028_GET_COUNTRY")]
  E0 --> P3
  E1["event: clbDivision_ID.SelectedIndexChanged"]
  SCR --> E1
  E1 --> P1
  E1 --> P2
  E1 --> P3
  E2["event: cboFromCountry.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P2
  E3["event: cboToCountry.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P2
  E4["event: spdMain.CellDoubleClick"]
  SCR --> E4
  P4[("SCP0102_GET_BOD_VALIDATION_REPORT_DETAIL<br/>W 0, R 9")]
  E4 --> P4
  E5["event: this.btn_Search.Click"]
  SCR --> E5
  E5 --> P4
  E6["button: FindButton"]
  SCR --> E6
  P5[("SCP0102_GET_BOD_VALIDATION_REPORT<br/>W 0, R 10")]
  E6 --> P5
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > InitControls > GetDayRange | SCM0001_GET_SCP_DAY_PERIOD | GET | 559 |
| event | this.Load | Form_Load > InitControls > SetChangedControl > Make_Area_ComboBox | SSP0028_GET_AREA | GET | 473 |
| event | this.Load | Form_Load > InitControls > SetChangedControl > Set_City_ComboBox | SSP0028_GET_CITY | GET | 188 |
| event | this.Load | Form_Load > InitControls > SetChangedControl > Set_Country_ComboBox | SSP0028_GET_COUNTRY | GET | 169 |
| event | clbDivision_ID.SelectedIndexChanged | clbDivision_ID_SelectedIndexChanged > SetChangedControl > Make_Area_ComboBox | SSP0028_GET_AREA | GET | 473 |
| event | clbDivision_ID.SelectedIndexChanged | clbDivision_ID_SelectedIndexChanged > SetChangedControl > Set_City_ComboBox | SSP0028_GET_CITY | GET | 188 |
| event | clbDivision_ID.SelectedIndexChanged | clbDivision_ID_SelectedIndexChanged > SetChangedControl > Set_Country_ComboBox | SSP0028_GET_COUNTRY | GET | 169 |
| event | cboFromCountry.SelectedIndexChanged | cboFromCountry_SelectedIndexChanged > Set_City_ComboBox | SSP0028_GET_CITY | GET | 188 |
| event | cboToCountry.SelectedIndexChanged | cboToCountry_SelectedIndexChanged > Set_City_ComboBox | SSP0028_GET_CITY | GET | 188 |
| event | spdMain.CellDoubleClick | spdMain_CellDoubleClick | SCP0102_GET_BOD_VALIDATION_REPORT_DETAIL | GET | 1593 |
| event | this.btn_Search.Click | btn_Search_Click | SCP0102_GET_BOD_VALIDATION_REPORT_DETAIL | GET | 1764 |
| button | FindButton | FindButton > FindData_Main | SCP0102_GET_BOD_VALIDATION_REPORT | GET | 609 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCM0001_GET_SCP_DAY_PERIOD | GET | - | SCM_SYS_CALENDAR_M |
| SCP0102_GET_BOD_VALIDATION_REPORT_DETAIL | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_DELIVERY_TRACKING, SCM_DNM_EXFACTORY_RESULT, SCM_MST_PORT, SCM_MST_SITE, SCP_MST_BOD, SCP_MST_DISTRIBUTION_ROUTE, SSP_ANL_SHIP_CONFIRM, SSP_ANL_SHIP_CONFIRM_ROUTE |
| SSP0028_GET_CITY | GET | - | SCM_MST_CITY, SCP_MST_DISTRIBUTION_ROUTE |
| SCP0102_GET_BOD_VALIDATION_REPORT | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_DELIVERY_TRACKING, SCM_DNM_EXFACTORY_RESULT, SCM_MST_PORT, SCM_MST_SITE, SCP_MST_BOD, SCP_MST_DISTRIBUTION_ROUTE, SSP_ANL_SHIP_CONFIRM, SSP_ANL_SHIP_CONFIRM_ROUTE, SSP_DNM_DELIVERY_TRACKING_V |

### SCP0103

- 이름: AS-IS MaterialVisibility, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 SCM0002, SCP0103, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 0, 읽는 표 8. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCP_ANL_MAT_SUPPLY

```mermaid
flowchart LR
  SCR["SCP0103"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO<br/>W 0, R 1")]
  E0 --> P0
  P1[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P1
  P2[("COMMONDATALIST [CODE=LOOKUPCOMMON]")]
  E0 --> P2
  P3[("COMMONDATALIST [CODE=BUCKETTYPE]")]
  E0 --> P3
  E1["event: this.btnMeasure.Click"]
  SCR --> E1
  E1 --> P0
  E1 --> P1
  E2["event: this.btnColumn.Click"]
  SCR --> E2
  E2 --> P0
  E2 --> P1
  E3["event: this.cboDivision.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P0
  E3 --> P1
  E4["event: this.cboBucketType.SelectedIndexChanged"]
  SCR --> E4
  E4 --> P0
  E4 --> P1
  E5["event: this.chkALL.CheckedChanged"]
  SCR --> E5
  E5 --> P0
  E5 --> P1
  E6["button: FindButton"]
  SCR --> E6
  P4[("SCP0103_GET_MATERIAL_VISIBILITY<br/>W 0, R 7")]
  E6 --> P4
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | GET | 2435 |
| event | this.Load | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 2435 |
| event | this.Load | Form_Load > InitDatasAsync > InitSearchConditionDatas | COMMONDATALIST [CODE=LOOKUPCOMMON] | 기타 | 637 |
| event | this.Load | Form_Load > InitDatasAsync > InitSearchConditionDatas > GetBucketType | COMMONDATALIST [CODE=BUCKETTYPE] | 기타 | 1261 |
| event | this.btnMeasure.Click | btnMeasure_Click > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | GET | 2435 |
| event | this.btnMeasure.Click | btnMeasure_Click > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 2435 |
| event | this.btnColumn.Click | btnColumn_Click > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | GET | 2435 |
| event | this.btnColumn.Click | btnColumn_Click > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 2435 |
| event | this.cboDivision.SelectedIndexChanged | cboDivision_SelectedIndexChanged > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | GET | 2435 |
| event | this.cboDivision.SelectedIndexChanged | cboDivision_SelectedIndexChanged > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 2435 |
| event | this.cboBucketType.SelectedIndexChanged | cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | GET | 2435 |
| event | this.cboBucketType.SelectedIndexChanged | cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 2435 |
| event | this.chkALL.CheckedChanged | chkAll_CheckedChanged > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | GET | 2435 |
| event | this.chkALL.CheckedChanged | chkAll_CheckedChanged > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 2435 |
| button | FindButton | FindButton > FindData > SetQueryInfoGetModel | SCP0103_GET_MATERIAL_VISIBILITY | GET | 1618 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCM0001_GET_DIVISION | GET | - | SCM_MST_DIVISION |
| SCP0103_GET_MATERIAL_VISIBILITY | GET | - | SCM_MST_ITEM_SN, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCM_MST_TITLESET_USER, SCM_MST_VENDOR, SCM_SYS_CALENDAR_M, SCP_ANL_MAT_SUPPLY |
| SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | GET | - | SCM_SYS_CALENDAR_M |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |

### SCP0109

- 이름: AS-IS CAPA_Version, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 1, 읽는 표 0. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 0

```mermaid
flowchart LR
  SCR["SCP0109"]
  E0["button: FindButton"]
  SCR --> E0
  P0[("SCP0104_GET_CAPA_VERSION")]
  E0 --> P0
  E1["button: SaveButton"]
  SCR --> E1
  E1 --> P0
  P1[("SCP0109_SAVE_CAPA_VERSION")]
  E1 --> P1
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| button | FindButton | FindButton > FindData > FindDataMain > SetQueryInfoGet | SCP0104_GET_CAPA_VERSION | GET | 587 |
| button | SaveButton | SaveButton > SaveData > SaveDataMain > SetQueryInfoGet | SCP0104_GET_CAPA_VERSION | GET | 587 |
| button | SaveButton | SaveButton > SaveData > SaveDataMain > SetQueryInfoSave | SCP0109_SAVE_CAPA_VERSION | SAVE | 612 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0104_CHECK_NAME_ON_DUMMY_CODE | 기타 | SCP_MST_CAPA_DUMMY_CODE | - |

### SCP0112

- 이름: AS-IS CellTraySimulation, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 1, 읽는 표 5. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCP_ANL_CELL_TRAY_SIMULATION_WEEKLY

```mermaid
flowchart LR
  SCR["SCP0112"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0009_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P0
  E1["button: FindButton"]
  SCR --> E1
  P1[("SCP0112_GET_CELL_TRAY_SIMULATION<br/>W 0, R 4")]
  E1 --> P1
  E1 --> P0
  E2["button: SaveButton"]
  SCR --> E2
  P2[("SCP0112_SAVE_CELL_TRAY_SIMULATION<br/>W 1, R 0")]
  E2 --> P2
  E2 --> P1
  E2 --> P0
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 686 |
| button | FindButton | FindButton > FindData_Main | SCP0112_GET_CELL_TRAY_SIMULATION | GET | 399 |
| button | FindButton | FindButton > FindData_Main > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 686 |
| button | SaveButton | SaveButton > SaveData | SCP0112_SAVE_CELL_TRAY_SIMULATION | SAVE | 601 |
| button | SaveButton | SaveButton > SaveData > FindData_Main | SCP0112_GET_CELL_TRAY_SIMULATION | GET | 399 |
| button | SaveButton | SaveButton > SaveData > FindData_Main > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | 686 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0112_SAVE_CELL_TRAY_SIMULATION | SAVE | SCM_ADM_LOOKUP_MASTER_DETAIL | - |
| SCP0112_GET_CELL_TRAY_SIMULATION | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_SHEET_MEASURE, SCM_MST_SITE, SCP_ANL_CELL_TRAY_SIMULATION_WEEKLY |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |

### SCP0113

- 이름: AS-IS LongTermStockMgmt, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 15, 읽는 표 49. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 19: DM_MST_VERSION, DM_PLN_MKT_FCST_C, SCM_LGTM_INV_PSI_SUMMARY, SCM_LGTM_INV_PSI_SUMMARY_GODS, SCM_LGTM_INV_PSI_SUMMARY_RMTL, SCM_LGTM_INV_PSI_SUMMARY_SPRD, SCP_ANL_LGTM_INV_MGMT_PLAN, SCP_ANL_LGTM_PCY_INV_MGMT_PLAN, SCP_ANL_LONG_TERM_STOCK, SCP_ANL_PSI_INTEGRATION, SCP_MST_BOM_ELEC, SCP_MST_CELL_PROD_ASSY_MAP, SCP_MST_FINAL_ITEM, SCP_MST_FORMATION, SCP_MST_ITEM_CELL_CF, SCP_MST_NO_USE_3M, SCP_MST_PIC_INFO, SCP_RPT_ELEC_PSI, XIF_MRP_TB_RS_ITEM_CONSUM_R_SN

```mermaid
flowchart LR
  SCR["SCP0113"]
  E0["event: this.btnSearch.Click"]
  SCR --> E0
  P0[("SCP0113_GET_LGTM_PLAN_STATUS_DATA<br/>W 0, R 4")]
  E0 --> P0
  E0 --> P0
  P1[("PR_UI_FP00590_PLAN_CONTROL_RELEASE<br/>W 0, R 0")]
  E0 --> P1
  E0 --> P1
  E1["event: this.btnCreatePlan.Click"]
  SCR --> E1
  P2[("PR_SCM_LGTM_MRP_P_RESULT<br/>W 1, R 8")]
  E1 --> P2
  P3[("PR_SCM_LGTM_INV_ALLOCATION_START<br/>W 15, R 32")]
  E1 --> P3
  E2["event: this.Load"]
  SCR --> E2
  P4[("SCP0113_GET_LONG_TERM_STOCK_INV_MGMT_MRP_VERSION<br/>W 0, R 1")]
  E2 --> P4
  P5[("SCP0113_GET_LONG_TERM_STOCK_INV_MGMT_PLAN_DATE<br/>W 0, R 1")]
  E2 --> P5
  P6[("SCP0113_GET_BASE_MONTH<br/>W 0, R 1")]
  E2 --> P6
  P7[("SCP0113_GET_LGTM_MONTHLY_QTY_INPUT_PERIOD<br/>W 0, R 1")]
  E2 --> P7
  E2 --> P5
  P8[("SCP0113_GET_LONG_TERM_STOCK_INV_MGMT_MASTER_DATA<br/>W 0, R 1")]
  E2 --> P8
  P9[("SCP0084_GET_COMBOBOX_DATA<br/>W 0, R 1")]
  E2 --> P9
  P10[("SCP0113_GET_LGTM_ITEM_TYPE_QTY_INPUT_EXCEPTION<br/>W 0, R 1")]
  E2 --> P10
  P11[("SCP0113_GET_LGTM_DETAIL_FOR_EXPORT<br/>W 0, R 5")]
  E2 --> P11
  E2 --> P6
  E2 --> P9
  E3["event: this.btnColumn.Click"]
  SCR --> E3
  E3 --> P6
  E4["event: this.spdMain.Change"]
  SCR --> E4
  E4 --> P10
  E5["event: this.spdMain.LeaveCell"]
  SCR --> E5
  E5 --> P10
  E6["event: this.spdMain.CellDoubleClick"]
  SCR --> E6
  P12[("SCP0113_GET_LONG_TERM_STOCK_INV_MGMT_BOH_ENDING_DETAIL<br/>W 0, R 11")]
  E6 --> P12
  E6 --> P6
  P13[("SCP0113_GET_LONG_TERM_STOCK_INV_MGMT_PSI_DETAIL<br/>W 0, R 2")]
  E6 --> P13
  P14[("SCP0113_GET_LONG_TERM_STOCK_INV_MGMT_BOH_DETAIL<br/>W 0, R 11")]
  E6 --> P14
  E7["event: this.spdSub.SheetTabClick"]
  SCR --> E7
  E7 --> P12
  E7 --> P6
  E7 --> P13
  E7 --> P14
  E8["event: this.spdSub.CellDoubleClick"]
  SCR --> E8
  E8 --> P12
  E8 --> P6
  E8 --> P14
  E8 --> P13
  E9["event: cboPlanDate.SelectedIndexChanged"]
  SCR --> E9
  E9 --> P7
  E9 --> P6
  E10["button: FindButton"]
  SCR --> E10
  P15[("SCP0113_GET_LONG_TERM_STOCK_INV_MGMT_PLAN<br/>W 0, R 12")]
  E10 --> P15
  E10 --> P6
  E10 --> P10
  E10 --> P11
  E10 --> P6
  E11["button: SaveButton"]
  SCR --> E11
  E11 --> P15
  E11 --> P6
  E11 --> P10
  P16[("SCP0113_SAVE_REASON_FOR_LONG_TERM_MGMT_PLAN<br/>W 1, R 0")]
  E11 --> P16
  E12["button: EditButton"]
  SCR --> E12
  E12 --> P10
  P17[("SCP0113_GET_LGTM_PLAN_EDIT_PERIOD<br/>W 0, R 1")]
  E12 --> P17
  E13["button: ExcelButton"]
  SCR --> E13
  E13 --> P8
  E13 --> P9
  E13 --> P9
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.btnSearch.Click | btnSearch_Click | SCP0113_GET_LGTM_PLAN_STATUS_DATA | GET | 3395 |
| event | this.btnSearch.Click | btnSearch_Click > Check_Exec_IsRunningEngine | SCP0113_GET_LGTM_PLAN_STATUS_DATA | GET | 3454 |
| event | this.btnSearch.Click | btnSearch_Click > Check_Exec_IsRunningEngine > Delete_Is_Running_Release | PR_UI_FP00590_PLAN_CONTROL_RELEASE | 기타 | 2259 |
| event | this.btnSearch.Click | btnSearch_Click > Check_Exec_IsRunningEngine > Insert_Is_Running_Release | PR_UI_FP00590_PLAN_CONTROL_RELEASE | 기타 | 2188 |
| event | this.btnCreatePlan.Click | btnCreatePlan_ClickAsync | PR_SCM_LGTM_MRP_P_RESULT | 기타 | 3234 |
| event | this.btnCreatePlan.Click | btnCreatePlan_ClickAsync | PR_SCM_LGTM_INV_ALLOCATION_START | 기타 | 3282 |
| event | this.Load | Form_Load > InitControls > GetMrpVersionComboBox | SCP0113_GET_LONG_TERM_STOCK_INV_MGMT_MRP_VERSION | GET | 303 |
| event | this.Load | Form_Load > InitControls > GetPlanDateComboBox | SCP0113_GET_LONG_TERM_STOCK_INV_MGMT_PLAN_DATE | GET | 293 |
| event | this.Load | Form_Load > CreateSpread > InitSpread > InitSpreadDateColumn > GetBaseMonth | SCP0113_GET_BASE_MONTH | GET | 2334 |
| event | this.Load | Form_Load > InitControls > SetMonthRange > GetQtyInputPeriod | SCP0113_GET_LGTM_MONTHLY_QTY_INPUT_PERIOD | GET | 2539 |
| event | this.Load | Form_Load > InitControls > GetPlanDateComboBox | SCP0113_GET_LONG_TERM_STOCK_INV_MGMT_PLAN_DATE | GET | 2313 |
| event | this.Load | Form_Load > InitControls > GetComboBoxMasterData | SCP0113_GET_LONG_TERM_STOCK_INV_MGMT_MASTER_DATA | GET | 999 |
| event | this.Load | Form_Load > InitControls > GetComboBoxMasterData | SCP0084_GET_COMBOBOX_DATA | GET | 1012 |
| event | this.Load | Form_Load > LoadMasterData > GetItemTypeQTYInputException | SCP0113_GET_LGTM_ITEM_TYPE_QTY_INPUT_EXCEPTION | GET | 2558 |
| event | this.Load | Form_Load > FindData | SCP0113_GET_LGTM_DETAIL_FOR_EXPORT | GET | 673 |
| event | this.Load | Form_Load > FindData > InitSpread > InitSpreadDateColumn > GetBaseMonth | SCP0113_GET_BASE_MONTH | GET | 844 |
| event | this.Load | Form_Load > LoadMasterData > GetComboBoxMasterData | SCP0084_GET_COMBOBOX_DATA | GET | 705 |
| event | this.btnColumn.Click | btnColumn_Click > InitSpread > InitSpreadDateColumn > GetBaseMonth | SCP0113_GET_BASE_MONTH | GET | 2334 |
| event | this.spdMain.Change | spdMain_Change > ChangeEditCell > GetItemTypeQTYInputException | SCP0113_GET_LGTM_ITEM_TYPE_QTY_INPUT_EXCEPTION | GET | 2558 |
| event | this.spdMain.LeaveCell | spdMain_LeaveCell > ChangeEditCell > GetItemTypeQTYInputException | SCP0113_GET_LGTM_ITEM_TYPE_QTY_INPUT_EXCEPTION | GET | 2558 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_Detail3 | SCP0113_GET_LONG_TERM_STOCK_INV_MGMT_BOH_ENDING_DETAIL | GET | 885 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_Detail3 > InitSpread > InitSpreadDateColumn > GetBaseMonth | SCP0113_GET_BASE_MONTH | GET | 2334 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_Detail2 | SCP0113_GET_LONG_TERM_STOCK_INV_MGMT_PSI_DETAIL | GET | 832 |
| event | this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_Detail1 | SCP0113_GET_LONG_TERM_STOCK_INV_MGMT_BOH_DETAIL | GET | 781 |
| event | this.spdSub.SheetTabClick | spdSub_SheetTabClick > FindData_Detail3 | SCP0113_GET_LONG_TERM_STOCK_INV_MGMT_BOH_ENDING_DETAIL | GET | 885 |
| event | this.spdSub.SheetTabClick | spdSub_SheetTabClick > FindData_Detail3 > InitSpread > InitSpreadDateColumn > GetBaseMonth | SCP0113_GET_BASE_MONTH | GET | 2334 |
| event | this.spdSub.SheetTabClick | spdSub_SheetTabClick > FindData_Detail2 | SCP0113_GET_LONG_TERM_STOCK_INV_MGMT_PSI_DETAIL | GET | 832 |
| event | this.spdSub.SheetTabClick | spdSub_SheetTabClick > FindData_Detail1 | SCP0113_GET_LONG_TERM_STOCK_INV_MGMT_BOH_DETAIL | GET | 781 |
| event | this.spdSub.CellDoubleClick | spdSub_CellDoubleClick > FindData_Detail3 | SCP0113_GET_LONG_TERM_STOCK_INV_MGMT_BOH_ENDING_DETAIL | GET | 885 |
| event | this.spdSub.CellDoubleClick | spdSub_CellDoubleClick > FindData_Detail3 > InitSpread > InitSpreadDateColumn > GetBaseMonth | SCP0113_GET_BASE_MONTH | GET | 2334 |
| event | this.spdSub.CellDoubleClick | spdSub_CellDoubleClick > FindData_Detail1 | SCP0113_GET_LONG_TERM_STOCK_INV_MGMT_BOH_DETAIL | GET | 781 |
| event | this.spdSub.CellDoubleClick | spdSub_CellDoubleClick > FindData_Detail2 | SCP0113_GET_LONG_TERM_STOCK_INV_MGMT_PSI_DETAIL | GET | 832 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > SetMonthRange > GetQtyInputPeriod | SCP0113_GET_LGTM_MONTHLY_QTY_INPUT_PERIOD | GET | 2539 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > SetMonthRange > GetBaseMonth | SCP0113_GET_BASE_MONTH | GET | 2334 |
| button | FindButton | FindButton > Find_Data | SCP0113_GET_LONG_TERM_STOCK_INV_MGMT_PLAN | GET | 709 |
| button | FindButton | FindButton > Find_Data > InitSpread > InitSpreadDateColumn > GetBaseMonth | SCP0113_GET_BASE_MONTH | GET | 2334 |
| button | FindButton | FindButton > Find_Data > GetItemTypeQTYInputException | SCP0113_GET_LGTM_ITEM_TYPE_QTY_INPUT_EXCEPTION | GET | 2558 |
| button | FindButton | FindButton > FindData | SCP0113_GET_LGTM_DETAIL_FOR_EXPORT | GET | 673 |
| button | FindButton | FindButton > FindData > InitSpread > InitSpreadDateColumn > GetBaseMonth | SCP0113_GET_BASE_MONTH | GET | 844 |
| button | SaveButton | SaveButton > SaveData > Find_Data | SCP0113_GET_LONG_TERM_STOCK_INV_MGMT_PLAN | GET | 709 |
| button | SaveButton | SaveButton > SaveData > Find_Data > InitSpread > InitSpreadDateColumn > GetBaseMonth | SCP0113_GET_BASE_MONTH | GET | 2334 |
| button | SaveButton | SaveButton > SaveData > Find_Data > GetItemTypeQTYInputException | SCP0113_GET_LGTM_ITEM_TYPE_QTY_INPUT_EXCEPTION | GET | 2558 |
| button | SaveButton | SaveButton > SaveData > SaveDataReason | SCP0113_SAVE_REASON_FOR_LONG_TERM_MGMT_PLAN | SAVE | 1237 |
| button | EditButton | EditButton > ChangeEditCell > GetItemTypeQTYInputException | SCP0113_GET_LGTM_ITEM_TYPE_QTY_INPUT_EXCEPTION | GET | 2558 |
| button | EditButton | EditButton > CheckEditPeriod > GetEditPeriod | SCP0113_GET_LGTM_PLAN_EDIT_PERIOD | GET | 2521 |
| button | ExcelButton | ExcelButton > ExportExcelData > CreateComboboxCellType > GetComboBoxMasterData | SCP0113_GET_LONG_TERM_STOCK_INV_MGMT_MASTER_DATA | GET | 999 |
| button | ExcelButton | ExcelButton > ExportExcelData > CreateComboboxCellType > GetComboBoxMasterData | SCP0084_GET_COMBOBOX_DATA | GET | 1012 |
| button | ExcelButton | ExcelButton > ExportExcelData > CreateComboboxCellType > GetComboBoxMasterData | SCP0084_GET_COMBOBOX_DATA | GET | 705 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| PR_UI_FP00590_PLAN_CONTROL_RELEASE | 기타 | - | - |
| SCP0113_GET_LGTM_ITEM_TYPE_QTY_INPUT_EXCEPTION | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCP0084_GET_MONTH_RANGE | GET | - | SCP_ANL_LONG_TERM_STOCK |
| PR_SCM_LGTM_INV_ALLOCATION_START | 기타 | SCM_LGTM_INV_PSI_DETAIL, SCM_LGTM_INV_PSI_DETAIL_GODS, SCM_LGTM_INV_PSI_DETAIL_IGR, SCM_LGTM_INV_PSI_DETAIL_RMTL, SCM_LGTM_INV_PSI_DETAIL_SPRD, SCM_LGTM_INV_PSI_DETAIL_SPRD_IGR, SCM_LGTM_INV_PSI_SUMMARY, SCM_LGTM_INV_PSI_SUMMARY_GODS, SCM_LGTM_INV_PSI_SUMMARY_IGR, SCM_LGTM_INV_PSI_SUMMARY_RMTL, SCM_LGTM_INV_PSI_SUMMARY_SPRD, SCM_LGTM_INV_PSI_SUMMARY_SPRD_IGR, SCM_LGTM_MRP_P_RESULT, SCP_ANL_LGTM_INV_MGMT_PLAN, XIF_MRP_TB_RS_ITEM_CONSUM_R_SN | DM_MST_VERSION, DM_PLN_MKT_FCST_C, DM_PLN_MKT_FCST_RESULT_C, SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_DAILY_PRODUCT_RESULT_SN, SCM_DNM_SCS_PROD_RESULT, SCM_ITEM_CLASS_M_SN, SCM_ITEM_M_SN, SCM_MST_ALTER_BOM, SCM_MST_BOM_EFFECTIVE_SN, SCM_MST_BOM_ENG_SN, SCM_MST_BOM_SN, SCM_MST_FUTURE_PRICE_C, SCM_MST_ITEM_CLASS_M, SCM_MST_ITEM_SN, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_SITE, SCM_PLANT_M_SN, SCM_SYS_CALENDAR_M, SCP_ANL_LGTM_INV_EXHT_PLAN, SCP_ANL_LGTM_PCY_INV_MGMT_PLAN, SCP_ANL_LONG_TERM_STOCK, SCP_ANL_MONTH_END_STOCK_R, SCP_ANL_PSI_INTEGRATION, SCP_MST_BOM_ELEC, SCP_MST_FINAL_ITEM, SCP_MST_FORMATION, SCP_RPT_ELEC_PSI, XIF_MRP_BPS_MAT_PLAN_R_SN, XIF_MRP_PO_WHIN_RESULT_R_SN |
| SCP0113_GET_LONG_TERM_STOCK_INV_MGMT_MASTER_DATA | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCP0113_GET_LONG_TERM_STOCK_INV_MGMT_MRP_VERSION | GET | - | XIF_MRP_TB_RS_ITEM_CONSUM_R_SN |
| PR_SCM_LGTM_MRP_P_RESULT | 기타 | SCM_LGTM_MRP_P_RESULT | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_ITEM_M_SN, SCM_MST_ITEM_CLASS_M, SCM_MST_ITEM_SN, SCM_MST_SITE, SCP_ANL_MONTH_END_STOCK_R, XIF_MRP_BPS_MAT_PLAN_R_SN, XIF_MRP_PO_WHIN_RESULT_R_SN |
| SCP0113_GET_LGTM_PLAN_EDIT_PERIOD | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCP0113_GET_LONG_TERM_STOCK_INV_MGMT_PLAN | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_ITEM_M_SN, SCM_LGTM_INV_PSI_SUMMARY, SCM_LGTM_INV_PSI_SUMMARY_GODS, SCM_LGTM_INV_PSI_SUMMARY_RMTL, SCM_LGTM_INV_PSI_SUMMARY_SPRD, SCM_MST_BOM_EFFECTIVE_SN, SCP_ANL_LGTM_INV_MGMT_PLAN, SCP_ANL_LGTM_PCY_INV_MGMT_PLAN, SCP_ANL_LONG_TERM_STOCK, SCP_MST_FINAL_ITEM, SCP_MST_PIC_INFO |
| SCP0113_GET_LONG_TERM_STOCK_INV_MGMT_PLAN_DATE | GET | - | SCM_LGTM_INV_PSI_SUMMARY |
| SCP0113_GET_LGTM_PLAN_STATUS_DATA | GET | - | SCM_LGTM_INV_PSI_SUMMARY, SCM_LGTM_INV_PSI_SUMMARY_GODS, SCM_LGTM_INV_PSI_SUMMARY_RMTL, SCM_LGTM_INV_PSI_SUMMARY_SPRD |
| SCP0113_GET_LONG_TERM_STOCK_INV_MGMT_BOH_DETAIL | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MODEL_COMP_TEMP_SN, SCM_MST_ITEM_SN, SCM_PLANT_M_SN, SCP_ANL_MONTH_END_STOCK_R, SCP_MST_CELL_PROD_ASSY_MAP, SCP_MST_FINAL_ITEM, SCP_MST_ITEM_CELL_CF, W_CELL_ASSY_SI, W_ITEM_EE, W_SITE_LIST |
| SCP0113_GET_LGTM_MONTHLY_QTY_INPUT_PERIOD | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCP0113_GET_LGTM_DETAIL_FOR_EXPORT | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_LGTM_INV_PSI_SUMMARY, SCM_LGTM_INV_PSI_SUMMARY_GODS, SCM_LGTM_INV_PSI_SUMMARY_RMTL, SCM_LGTM_INV_PSI_SUMMARY_SPRD |
| SCP0113_GET_LONG_TERM_STOCK_INV_MGMT_PSI_DETAIL | GET | - | SCM_LGTM_INV_PSI_SUMMARY, SCM_LGTM_MGMT_DETAIL2_V |
| SCP0113_GET_BASE_MONTH | GET | - | SCM_LGTM_INV_PSI_SUMMARY |
| SCP0084_GET_COMBOBOX_DATA | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCP0113_GET_LONG_TERM_STOCK_INV_MGMT_BOH_ENDING_DETAIL | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MODEL_COMP_TEMP_SN, SCM_MST_ITEM_CLASS_M, SCM_MST_ITEM_SN, SCM_PLANT_M_SN, SCP_ANL_LONG_TERM_STOCK, SCP_MST_ITEM_CELL_CF, SCP_MST_NO_USE_3M, SCP_MST_PIC_INFO, W_CELL_CF, W_CELL_CF_BOM |
| SCP0113_SAVE_REASON_FOR_LONG_TERM_MGMT_PLAN | SAVE | SCP_ANL_LGTM_INV_MGMT_PLAN | - |

### SCP0115

- 이름: AS-IS PolicyInvManagement, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 1, 읽는 표 5. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCP_ANL_LGTM_PCY_INV_MGMT_PLAN. 쓴 표(공통 마스터 제외)를 읽는 다른 화면: SCP0113

```mermaid
flowchart LR
  SCR["SCP0115"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0115_GET_POLICY_INV_MGMT_PLAN_DATE<br/>W 0, R 1")]
  E0 --> P0
  P1[("SCP0115_GET_COMBOBOX_DATA<br/>W 0, R 1")]
  E0 --> P1
  E1["button: FindButton"]
  SCR --> E1
  P2[("SCP0115_GET_POLICY_INV_MGMT_PLAN<br/>W 0, R 5")]
  E1 --> P2
  E2["button: SaveButton"]
  SCR --> E2
  E2 --> P2
  E2 --> P2
  P3[("SCP0115_SAVE_SCP_ANL_LGTM_PCY_INV_MGMT_PLAN<br/>W 1, R 0")]
  E2 --> P3
  E3["button: ExcelButton"]
  SCR --> E3
  E3 --> P1
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > InitControls > GetPlanDateComboBox | SCP0115_GET_POLICY_INV_MGMT_PLAN_DATE | GET | 548 |
| event | this.Load | Form_Load > LoadMasterData > GetComboBoxMasterData | SCP0115_GET_COMBOBOX_DATA | GET | 520 |
| button | FindButton | FindButton > Find_Data | SCP0115_GET_POLICY_INV_MGMT_PLAN | GET | 427 |
| button | SaveButton | SaveButton > SaveData | SCP0115_GET_POLICY_INV_MGMT_PLAN | GET | 990 |
| button | SaveButton | SaveButton > SaveData > Find_Data | SCP0115_GET_POLICY_INV_MGMT_PLAN | GET | 427 |
| button | SaveButton | SaveButton > SaveData > SavePlanData | SCP0115_SAVE_SCP_ANL_LGTM_PCY_INV_MGMT_PLAN | SAVE | 1120 |
| button | ExcelButton | ExcelButton > ExportExcelData > CreateComboboxCellType > GetComboBoxMasterData | SCP0115_GET_COMBOBOX_DATA | GET | 520 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0115_GET_POLICY_INV_MGMT_PLAN | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_ITEM_M_SN, SCM_MST_ITEM_CLASS_M, SCM_MST_SITE, SCP_ANL_LGTM_PCY_INV_MGMT_PLAN |
| SCP0115_GET_POLICY_INV_MGMT_PLAN_DATE | GET | - | SCP_ANL_LGTM_PCY_INV_MGMT_PLAN |
| SCP0115_SAVE_SCP_ANL_LGTM_PCY_INV_MGMT_PLAN | SAVE | SCP_ANL_LGTM_PCY_INV_MGMT_PLAN | - |
| SCP0115_GET_COMBOBOX_DATA | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL |

### SCP0116

- 이름: AS-IS Global_PSI_Report_New_ESS, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 0, 읽는 표 13. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 1: SCP_MST_FINAL_ITEM

```mermaid
flowchart LR
  SCR["SCP0116"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0116_GET_SHEET_CALENDAR_3SPAN<br/>W 0, R 1")]
  E0 --> P0
  P1[("PLAN_END_DATE}]")]
  E0 --> P1
  P2[("SCP0116_GET_PLAN_DATE<br/>W 0, R 5")]
  E0 --> P2
  E1["event: this.Shown"]
  SCR --> E1
  P3[("SCP0116_GET_SITE<br/>W 0, R 2")]
  E1 --> P3
  E2["event: cboPlanDate.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P0
  E2 --> P1
  E3["event: cboBucketType.SelectedIndexChanged"]
  SCR --> E3
  P4[("SCP0116_GET_GLOBAL_PSI_REPORT<br/>W 0, R 11")]
  E3 --> P4
  E4["event: cboSearchLevel.SelectedIndexChanged"]
  SCR --> E4
  E4 --> P4
  E5["event: rgrpSearchLevel.SelectedIndexChanged"]
  SCR --> E5
  E5 --> P0
  E6["event: this.btnMeasure.Click"]
  SCR --> E6
  E6 --> P0
  E7["event: this.btnColumn.Click"]
  SCR --> E7
  E7 --> P0
  E8["event: dCalendar.ValueChanged"]
  SCR --> E8
  E8 --> P0
  E9["button: FindButton"]
  SCR --> E9
  E9 --> P4
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetSpdTitle | SCP0116_GET_SHEET_CALENDAR_3SPAN | GET | 1305 |
| event | this.Load | Form_Load > InitControls > SetCalendar > GetDayRange > GetPlanEndDate | PLAN_END_DATE}] | 기타 | 1986 |
| event | this.Load | Form_Load > InitControls > GetPlanDate | SCP0116_GET_PLAN_DATE | GET | 1344 |
| event | this.Shown | SCP0116_Global_PSI_Report_New_ESS_Shown > InitControlsAfter > RefreshToSite > GetSiteList | SCP0116_GET_SITE | GET | 1321 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > InitSpread > GetSpdTitle | SCP0116_GET_SHEET_CALENDAR_3SPAN | GET | 1305 |
| event | cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > SetCalendar > GetDayRange > GetPlanEndDate | PLAN_END_DATE}] | 기타 | 1986 |
| event | cboBucketType.SelectedIndexChanged | CboBucketType_SelectedIndexChanged > FindData > FindDataMain | SCP0116_GET_GLOBAL_PSI_REPORT | GET | 1225 |
| event | cboSearchLevel.SelectedIndexChanged | CboSearchLevel_SelectedIndexChanged > FindData > FindDataMain | SCP0116_GET_GLOBAL_PSI_REPORT | GET | 1225 |
| event | rgrpSearchLevel.SelectedIndexChanged | rgrpSearchLevel_SelectedIndexChanged > InitSpread > GetSpdTitle | SCP0116_GET_SHEET_CALENDAR_3SPAN | GET | 1305 |
| event | this.btnMeasure.Click | btnMeasure_Click > InitSpread > GetSpdTitle | SCP0116_GET_SHEET_CALENDAR_3SPAN | GET | 1305 |
| event | this.btnColumn.Click | BtnColumn_Click > InitSpread > GetSpdTitle | SCP0116_GET_SHEET_CALENDAR_3SPAN | GET | 1305 |
| event | dCalendar.ValueChanged | DCalendar_ValueChanged > InitSpread > GetSpdTitle | SCP0116_GET_SHEET_CALENDAR_3SPAN | GET | 1305 |
| button | FindButton | FindButton > FindData > FindDataMain | SCP0116_GET_GLOBAL_PSI_REPORT | GET | 1225 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0116_GET_SITE | GET | - | SCP_RPT_GLOBAL_PSI_MD_MM_ESS, SCP_RPT_GLOBAL_PSI_MD_WW_ESS |
| SCP0116_GET_SHEET_CALENDAR_3SPAN | GET | - | SCM_SYS_CALENDAR_M |
| SCP0116_GET_PLAN_DATE | GET | - | SCM_SYS_CALENDAR_M, SCP_PLAN_VERSION_V, SCP_PLN_INTERFACE_YN, SCP_RPT_GLOBAL_PSI_MD_MM_ESS, SCP_RPT_GLOBAL_PSI_MD_WW_ESS |
| SCP0116_GET_GLOBAL_PSI_REPORT | GET | - | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCM_MST_SHEET_COLUMNS, SCM_MST_SHEET_MEASURE, SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCP_MST_FINAL_ITEM, SCP_RPT_GLOBAL_PSI_MD_DETAIL_MM_ESS, SCP_RPT_GLOBAL_PSI_MD_DETAIL_WW_ESS, SCP_RPT_GLOBAL_PSI_MD_MM_ESS, SCP_RPT_GLOBAL_PSI_MD_WW_ESS |

### SCP0201

- 이름: AS-IS CAPA.UIL, TO-BE -(메뉴 없음, 그룹 (TO-BE 메뉴 없음), 경로 -, 사용 -)
- 유형 Main, 팝업 없음, AS-IS 소스 Y, TO-BE 소스 N
- 쓰는 표 1, 읽는 표 36. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) 10: SCM_ITEM_LINE_ASSIGN_VER_H_SN, SCM_LINE_ASSIGN_EXCT_VER_H_SN, SCM_LOSS_VER_H_SN, SCM_MASTER_MANAGER_VER_H_SN, SCM_MASTER_VERSION_INFO_H_SN, SCM_TACT_TIME_EXCT_VER_H_SN, SCM_TACT_TIME_VER_H_SN, SCM_WORK_CAL_VER_H_SN, SCM_YIELD_EXCT_VER_H_SN, SCM_YIELD_VER_H_SN

```mermaid
flowchart LR
  SCR["SCP0201"]
  E0["event: this.Load"]
  SCR --> E0
  P0[("SCP0049_GET_SHEET_CALENDAR<br/>W 0, R 1")]
  E0 --> P0
  P1[("SCP0049_GET_SHEET_USER_TITLE<br/>W 0, R 2")]
  E0 --> P1
  P2[("GENERALEXECUTEQUERY [BATCHID=GET_LINE_BY_OPERATION]")]
  E0 --> P2
  P3[("FP\CAPA\CAPA_PIC#GET_LINE_BY_OPERATION")]
  E0 --> P3
  P4[("GENERALEXECUTEQUERY [BATCHID=GET_INSTANCE_AUTHORITY]")]
  E0 --> P4
  P5[("FP\CAPA\CAPA_PIC#GET_INSTANCE_AUTHORITY")]
  E0 --> P5
  P6[("COMMONDATALIST [CODE=OPERATIONBYLINE]")]
  E0 --> P6
  P7[("SCP0049_GET_DAY_RANGE<br/>W 0, R 2")]
  E0 --> P7
  E1["event: cboDivision.SelectedIndexChanged"]
  SCR --> E1
  E1 --> P6
  E2["event: cboGroup.SelectedIndexChanged"]
  SCR --> E2
  E2 --> P6
  E3["event: clbPlant.SelectedIndexChanged"]
  SCR --> E3
  E3 --> P6
  E4["event: clbBuilding.SelectedIndexChanged"]
  SCR --> E4
  E4 --> P6
  E5["event: clbLine.SelectedIndexChanged"]
  SCR --> E5
  E5 --> P6
  E6["event: this.btnColumn.Click"]
  SCR --> E6
  E6 --> P0
  E6 --> P1
  E7["event: this.btnRequest.Click"]
  SCR --> E7
  P8[("SCP0049_SAVE_MAIL_SEND_REQUEST<br/>W 1, R 1")]
  E7 --> P8
  E8["event: txtModelId.KeyDown"]
  SCR --> E8
  P9[("SCP0049_GET_CAPA_CHOOL<br/>W 0, R 0")]
  E8 --> P9
  E8 --> P0
  E8 --> P1
  E9["event: txtMaterialId.KeyDown"]
  SCR --> E9
  E9 --> P9
  E9 --> P0
  E9 --> P1
  E10["event: txtNickName.KeyDown"]
  SCR --> E10
  E10 --> P9
  E10 --> P0
  E10 --> P1
  E11["event: this.formDown.Click"]
  SCR --> E11
  P10[("SCP0049_GET_CAPA<br/>W 0, R 33")]
  E11 --> P10
  E11 --> P0
  E11 --> P1
  E12["event: this.btnExcelUpload.Click"]
  SCR --> E12
  E12 --> P9
  E12 --> P0
  E12 --> P1
  E13["button: FindButton"]
  SCR --> E13
  E13 --> P9
  E13 --> P0
  E13 --> P1
  E14["button: SaveButton"]
  SCR --> E14
  P11[("SCP0049_SAVE_CAPA")]
  E14 --> P11
  P12[("PR_SCM_SYS_LOG_BATCH<br/>W 0, R 0")]
  E14 --> P12
```

| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |
|---|---|---|---|---|---|
| event | this.Load | Form_Load > CreateSpread > InitSpread > SetSpreadInit > GetSpdTitle | SCP0049_GET_SHEET_CALENDAR | GET | 1419 |
| event | this.Load | Form_Load > CreateSpread > InitSpread > GetUserTitle | SCP0049_GET_SHEET_USER_TITLE | GET | 1438 |
| event | this.Load | Form_Load > InitControls | GENERALEXECUTEQUERY [BATCHID=GET_LINE_BY_OPERATION] | 기타 | 383 |
| event | this.Load | Form_Load > InitControls | FP\CAPA\CAPA_PIC#GET_LINE_BY_OPERATION | 기타 | 383 |
| event | this.Load | Form_Load > InitControls | GENERALEXECUTEQUERY [BATCHID=GET_INSTANCE_AUTHORITY] | 기타 | 389 |
| event | this.Load | Form_Load > InitControls | FP\CAPA\CAPA_PIC#GET_INSTANCE_AUTHORITY | 기타 | 389 |
| event | this.Load | Form_Load > InitControls > SetChangedControl | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 423 |
| event | this.Load | Form_Load > InitControls > GetDayRange | SCP0049_GET_DAY_RANGE | GET | 1516 |
| event | cboDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged > SetChangedControl | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 423 |
| event | cboGroup.SelectedIndexChanged | CboGroup_SelectedIndexChanged | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 2345 |
| event | clbPlant.SelectedIndexChanged | ClbPlant_SelectedIndexChanged | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 2364 |
| event | clbBuilding.SelectedIndexChanged | ClbBuilding_SelectedIndexChanged | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 2380 |
| event | clbLine.SelectedIndexChanged | ClbLine_SelectedIndexChanged | COMMONDATALIST [CODE=OPERATIONBYLINE] | 기타 | 2425 |
| event | this.btnColumn.Click | BtnColumn_Click > InitSpread > SetSpreadInit > GetSpdTitle | SCP0049_GET_SHEET_CALENDAR | GET | 1419 |
| event | this.btnColumn.Click | BtnColumn_Click > InitSpread > GetUserTitle | SCP0049_GET_SHEET_USER_TITLE | GET | 1438 |
| event | this.btnRequest.Click | BtnRequest_Click > RequestData | SCP0049_SAVE_MAIL_SEND_REQUEST | SAVE | 1367 |
| event | txtModelId.KeyDown | TxtModelId_KeyDown > FindButton > FindData_Main | SCP0049_GET_CAPA_CHOOL | GET | 877 |
| event | txtModelId.KeyDown | TxtModelId_KeyDown > FindButton > FindData_Main > InitSpread > SetSpreadInit > GetSpdTitle | SCP0049_GET_SHEET_CALENDAR | GET | 1419 |
| event | txtModelId.KeyDown | TxtModelId_KeyDown > FindButton > FindData_Main > InitSpread > GetUserTitle | SCP0049_GET_SHEET_USER_TITLE | GET | 1438 |
| event | txtMaterialId.KeyDown | TxtMaterialId_KeyDown > FindButton > FindData_Main | SCP0049_GET_CAPA_CHOOL | GET | 877 |
| event | txtMaterialId.KeyDown | TxtMaterialId_KeyDown > FindButton > FindData_Main > InitSpread > SetSpreadInit > GetSpdTitle | SCP0049_GET_SHEET_CALENDAR | GET | 1419 |
| event | txtMaterialId.KeyDown | TxtMaterialId_KeyDown > FindButton > FindData_Main > InitSpread > GetUserTitle | SCP0049_GET_SHEET_USER_TITLE | GET | 1438 |
| event | txtNickName.KeyDown | TxtNickName_KeyDown > FindButton > FindData_Main | SCP0049_GET_CAPA_CHOOL | GET | 877 |
| event | txtNickName.KeyDown | TxtNickName_KeyDown > FindButton > FindData_Main > InitSpread > SetSpreadInit > GetSpdTitle | SCP0049_GET_SHEET_CALENDAR | GET | 1419 |
| event | txtNickName.KeyDown | TxtNickName_KeyDown > FindButton > FindData_Main > InitSpread > GetUserTitle | SCP0049_GET_SHEET_USER_TITLE | GET | 1438 |
| event | this.formDown.Click | btnExcelFormDownload_Click > FindData_Excel_DownLoad | SCP0049_GET_CAPA | GET | 2745 |
| event | this.formDown.Click | btnExcelFormDownload_Click > FindData_Excel_DownLoad > InitSpread > SetSpreadInit > GetSpdTitle | SCP0049_GET_SHEET_CALENDAR | GET | 1419 |
| event | this.formDown.Click | btnExcelFormDownload_Click > FindData_Excel_DownLoad > InitSpread > GetUserTitle | SCP0049_GET_SHEET_USER_TITLE | GET | 1438 |
| event | this.btnExcelUpload.Click | btnExcelUpload_Click > FindData_Main | SCP0049_GET_CAPA_CHOOL | GET | 877 |
| event | this.btnExcelUpload.Click | btnExcelUpload_Click > FindData_Main > InitSpread > SetSpreadInit > GetSpdTitle | SCP0049_GET_SHEET_CALENDAR | GET | 1419 |
| event | this.btnExcelUpload.Click | btnExcelUpload_Click > FindData_Main > InitSpread > GetUserTitle | SCP0049_GET_SHEET_USER_TITLE | GET | 1438 |
| button | FindButton | FindButton > FindData_Main | SCP0049_GET_CAPA_CHOOL | GET | 877 |
| button | FindButton | FindButton > FindData_Main > InitSpread > SetSpreadInit > GetSpdTitle | SCP0049_GET_SHEET_CALENDAR | GET | 1419 |
| button | FindButton | FindButton > FindData_Main > InitSpread > GetUserTitle | SCP0049_GET_SHEET_USER_TITLE | GET | 1438 |
| button | SaveButton | SaveButton > SaveData_Main | SCP0049_SAVE_CAPA | SAVE | 1241 |
| button | SaveButton | SaveButton > SaveData_Main > SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 기타 | 1303 |

| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |
|---|---|---|---|
| SCP0049_GET_CAPA | GET | - | HIST_SCM_ITEM_LINE_ASSIGN_M_SN, HIST_SCM_LOSS_M_SN, HIST_SCM_TACT_TIME_M_SN, HIST_SCM_WORK_CALENDAR_M_SN, HIST_SCM_YIELD_M_SN, SCM_ITEM_LINE_ASSIGN_VER_H_SN, SCM_ITEM_M_SN, SCM_LINE_ASSIGN_EXCT_VER_H_SN, SCM_LINE_HIERARCHY_V_SN, SCM_LINE_M_SN, SCM_LOSS_M_SN, SCM_LOSS_VER_H_SN, SCM_MASTER_MANAGER_M_SN, SCM_MASTER_MANAGER_VER_H_SN, SCM_MASTER_VERSION_INFO_H_SN, SCM_MST_ITEM_CLASS_M, SCM_MST_ITEM_LINE_ASSIGN_EXCEPT_SN, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_MST_SSO_DEPT_INFO, SCM_MST_SSO_USER_INFO, SCM_MST_TACT_TIME_EXCEPT_SN, SCM_MST_TACT_TIME_SN, SCM_MST_YIELD_EXCEPT_SN, SCM_MST_YIELD_SN, SCM_SYS_CALENDAR_M, SCM_SYS_LOOKUP_VALUE_SN, SCM_TACT_TIME_EXCT_VER_H_SN, SCM_TACT_TIME_VER_H_SN, SCM_WORK_CALENDAR_M_SN, SCM_WORK_CAL_VER_H_SN, SCM_YIELD_EXCT_VER_H_SN, SCM_YIELD_VER_H_SN, XIF_ERP_ITEM_LINE_ASSIGN_S_SN |
| PR_SCM_SYS_LOG_BATCH | 기타 | - | - |
| SCP0049_GET_SHEET_USER_TITLE | GET | - | SCM_MST_SHEET_COLUMNS, SCM_MST_TITLESET_USER |
| SCP0049_GET_DAY_RANGE | GET | - | SCM_SYS_CALENDAR_M, TB_FX_USER |
| SCP0049_GET_CAPA_CHOOL | GET | - | - |
| SCP0049_GET_SHEET_CALENDAR | GET | - | SCM_SYS_CALENDAR_M |
| SCP0049_SAVE_MAIL_SEND_REQUEST | SAVE | SCM_CAPA_MAIL_SEND_H_SN | SCM_MASTER_MANAGER_M_SN |


# SCP 업무 순서, 데이터 흐름 (2026-12-15 21:39 생성)

- 업무 순서 근거 = 운영 잡 요일, 시각(SCP_SSP_Batch List_261103 Daily/Weekly 시트 추출본 prod_job_dayorder.csv)과 화면, 잡 SP 본문의 표 쓰기 → 읽기 의존
- 화면 간 선후 = 화면 A 가 쓰는 SCP 표를 화면 B 가 읽으면 A → B. 공통 마스터, 로그 표 제외

## 1. TO-BE 메뉴 구조

```mermaid
flowchart LR
  SUP["Supply"]
  SUP --> G_Supply_Master["Supply Master (21)"]
  G_Supply_Master --> M_SCP0006["SCP0006<br/>Project Route"]
  G_Supply_Master --> M_SCP0027["SCP0027<br/>ProjectRoute(Electrode)"]
  G_Supply_Master --> M_SCP0048["SCP0048<br/>ProjectRoute(Warranty)"]
  G_Supply_Master --> M_SCP0053["SCP0053<br/>SCP BOM (Cell~Pack)"]
  G_Supply_Master --> M_SCP0097["SCP0097<br/>SCP BOM(Elec)"]
  G_Supply_Master --> M_SCP0007["SCP0007<br/>BOD"]
  G_Supply_Master --> M_SCP0098["SCP0098<br/>CAPA (Mobility IT)"]
  G_Supply_Master --> M_SCP0022["SCP0022<br/>Formation"]
  G_Supply_Master --> M_SCP0030["SCP0030<br/>BOD ITEM"]
  G_Supply_Master --> M_SCP0110["SCP0110<br/>Demand Group Master"]
  G_Supply_Master --> M_SCP0020["SCP0020<br/>Tact Time(OSP)"]
  G_Supply_Master --> M_SCP0023["SCP0023<br/>Outsourcing Capacity"]
  G_Supply_Master --> M_SCP0019["SCP0019<br/>Work Calendar(OSP)"]
  G_Supply_Master --> M_SCP0096["SCP0096<br/>Shipment Working Day(OSP)"]
  G_Supply_Master --> M_SCP0001["SCP0001<br/>Plant Site"]
  G_Supply_Master --> M_SCP0041["SCP0041<br/>Stock OSP"]
  G_Supply_Master --> M_SCP0002["SCP0002<br/>Line Master"]
  G_Supply_Master --> M_SCP0080["SCP0080<br/>Model Code Master"]
  G_Supply_Master --> M_SCP0087["SCP0087<br/>MDM Class Master"]
  G_Supply_Master --> M_SCP0037["SCP0037<br/>Operation LT"]
  G_Supply_Master --> M_SCP0049["SCP0049<br/>CAPA"]
  SUP --> G_Supply_Plan["Supply Plan (11)"]
  G_Supply_Plan --> M_SCP0134["SCP0134<br/>Plan Management"]
  G_Supply_Plan --> M_SCP0013["SCP0013<br/>Production Plan Line"]
  G_Supply_Plan --> M_SCP0011["SCP0011<br/>Production Plan"]
  G_Supply_Plan --> M_SCP0009["SCP0009<br/>Shipment Plan FG"]
  G_Supply_Plan --> M_SCP0010["SCP0010<br/>Shipment Plan SEMI"]
  G_Supply_Plan --> M_SCP0031["SCP0031<br/>Global PSI"]
  G_Supply_Plan --> M_SCP0095["SCP0095<br/>Global PSI Elec"]
  G_Supply_Plan --> M_SCP0100["SCP0100<br/>Global PSI New"]
  G_Supply_Plan --> M_SCP0111["SCP0111<br/>Integration PSI"]
  G_Supply_Plan --> M_SCP0024["SCP0024<br/>Production Plan Fix"]
  G_Supply_Plan --> M_SCP0025["SCP0025<br/>Shipment Plan Fix"]
  SUP --> G_OPT_Plan["OPT Plan (13)"]
  G_OPT_Plan --> M_SCP0126["SCP0126<br/>OPT CAPA"]
  G_OPT_Plan --> M_SCP0125["SCP0125<br/>Workbench"]
  G_OPT_Plan --> M_SCP0120["SCP0120<br/>Constraint Mgmt"]
  G_OPT_Plan --> M_SCP0124["SCP0124<br/>Plan Group Dashboard"]
  G_OPT_Plan --> M_SCP0121["SCP0121<br/>Plan Group Master"]
  G_OPT_Plan --> M_SCP0122["SCP0122<br/>Plan Activity Mgmt"]
  G_OPT_Plan --> M_SCP0127["SCP0127<br/>Precede/Safety Stock Day"]
  G_OPT_Plan --> M_SCP0128["SCP0128<br/>Precede/Safety Stock Qty"]
  G_OPT_Plan --> M_SCP0129["SCP0129<br/>Demand Exception"]
  G_OPT_Plan --> M_SCP0130["SCP0130<br/>Scheduled Receipt Informatio"]
  G_OPT_Plan --> M_SCP0131["SCP0131<br/>Sales Site Priority"]
  G_OPT_Plan --> M_SCP0132["SCP0132<br/>Constraint Of Shipment Qty"]
  G_OPT_Plan --> M_SCP0133["SCP0133<br/>Warehouse Capacity"]
  SUP --> G_Validation["Validation (2)"]
  G_Validation --> M_SCP0039["SCP0039<br/>Master Validation"]
  G_Validation --> M_SCM0014["SCM0014<br/>Intransit Inventory"]
  SUP --> G_Capa_Plan["Capa Plan (6)"]
  G_Capa_Plan --> M_SCP0114["SCP0114<br/>CAPA LineMaster"]
  G_Capa_Plan --> M_SCP0104["SCP0104<br/>Line Assign"]
  G_Capa_Plan --> M_SCP0105["SCP0105<br/>Speed Plan"]
  G_Capa_Plan --> M_SCP0106["SCP0106<br/>Loss Plan"]
  G_Capa_Plan --> M_SCP0108["SCP0108<br/>LOB Report"]
  G_Capa_Plan --> M_SCP0107["SCP0107<br/>TEEP Report"]
  SUP --> G_Waterfall["Waterfall (3)"]
  G_Waterfall --> M_SCP0016["SCP0016<br/>Shipment Plan FG Waterfall"]
  G_Waterfall --> M_SCP0017["SCP0017<br/>Production Plan Waterfall"]
  G_Waterfall --> M_SCP0018["SCP0018<br/>Shipment Plan Semi Waterfall"]
  SUP --> G_SCM_Supply["SCM Supply (4)"]
  G_SCM_Supply --> M_SCP0055["SCP0055<br/>Shipment(Allo) Report"]
  G_SCM_Supply --> M_SCP0084["SCP0084<br/>Long-term stock"]
  G_SCM_Supply --> M_SCP0085["SCP0085<br/>Ending Inventory"]
  G_SCM_Supply --> M_SCP0101["SCP0101<br/>Inventory Trend"]
  SUP --> G_Shipping_Master["Shipping Master (3)"]
  G_Shipping_Master --> M_SCP0005["SCP0005<br/>Distribution Route"]
  G_Shipping_Master --> M_SCP0028["SCP0028<br/>Shipment Lot Size"]
  G_Shipping_Master --> M_SCP0033["SCP0033<br/>Shipment Semi Dept Day"]
  SUP --> G_SupplyPopup["SupplyPopup (1)"]
  G_SupplyPopup --> M_SCP0123["SCP0123<br/>Plan ID Create Popup (SCP012"]
```

- TO-BE 메뉴가 없는 AS-IS 화면 63건은 UI 흐름 문서 3절 표에 있음

## 2. 주간 운영 순서(요일별 SCP 잡)

- 같은 시각 잡은 같은 줄. 잡 그룹 앞 글자 = 전체 지도 3절 그룹

### 월요일 (108회)

| 시각 | 잡 | 그룹 | 내용 |
|---|---|---|---|
| 00:01:01 | JOB.SCMPROD_PLAN_ID_WEEKLY_Creation | E | 계획 버전 생성 |
| 00:10 | JOB.SCMPROD_OPMZ_ACTV_DAILY_Creation | E | 최적화 |
| 00:10 | JOB.SCMPROD_PLAN_ID_DAILY_Creation | E | 계획 버전 생성 |
| 00:31 | JOB.PR_SCP_ANL_SHIPMENT_PLAN_FIX_DEL | D | Fix 초기화 |
| 01:00 | JOB.PR_SCP_MST_LOSS_TIME_GET_BIG_DATA | B | ?? |
| 01:00 | JOB.PR_SCP_MST_TACT_TIME_GET_BIG_DATA | B | ?? |
| 01:00 | JOB.PR_SCP_MST_WORKING_TIME_BATCH | B | 기준정보 |
| 01:01 | JOB.PR_SCP_MST_CAPA(ALL) | B | CPS(Capa Plan System) |
| 01:10 | JOB.PR_SCP_XIF_MMD_ALL_R | A | 기준정보 |
| 03:00 | JOB.PR_SCP_MST_PROJECT_ROUTE_INSERT_BACTH (1/2번째) | B | 기준정보 |
| 04:00 | JOB.PR_SCM_DNM_STOCK_PUR (1/4번째) | A | 재고(판매대기) / ※ 4시, 11시 시작 해서 12시간 마다 |
| 04:01 | JOB.PR_SCM_DNM_MAT_MRP_SUPPLY | A | Closing 화면 데이터 인지 확인 |
| 04:01 | JOB.PR_SCP_MST_ITEM_SN_SCP_EXTRA_SPEC_UPDATE | B | 기준정보 |
| 04:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (1/7번째) | B | 기준정보 |
| 04:40 | JOB_RFC.매출 실적 정보 (1/5번째) | A |  |
| 05:00 | JOB.PR_SCM_DNM_FP_RELEASE_PROD_PLAN_C | A | SCP에서 확정계획으로 사용할 FP계획 컷오프 |
| 05:00 | JOB.PR_SCM_MST_SITE_PLANT | B | 기준정보 |
| 06:00 | JOB.PR_SCM_LGTM_PCY_INV_MGMT_PLAN_DATE_CREATE | D | 장기재고 관련 |
| 06:00 | JOB_RFC.자재 PO | A |  |
| 06:00 | JOB_RFC.자재 입고 실적 | A |  |
| 06:00 | JOB_RFC.자재 입고 예정 정보 - Import BL | A |  |
| 06:00 | JOB_RFC.자재 입고 예정 정보 - Inbound DO | A |  |
| 06:25 | JOB.PR_SCM_DNM_MES_STOCK (1/5번째) | A | 재고(MES재고) |
| 06:31 | JOB.PR_SCP_BI_FP_RESULT_P5200 (1/2번째) | C | 유관부서 데이터 제공 |
| 07:00 | JOB.PR_SCM_DNM_MAT_IMPORT_BL | A |  |
| 07:00 | JOB.PR_SCM_DNM_MAT_INBOUND_DO | A |  |
| 07:00 | JOB.PR_SCM_DNM_MAT_PO_RECEIPT | A |  |
| 07:00 | JOB_RFC.SLOC_Master | A |  |
| 07:00 | JOB_RFC.Vendor_Master | A |  |
| 07:00 | JOB_RFC.매출 실적 정보 (2/5번째) | A |  |
| 07:00 | JOB_RFC.법인간 운송중재고 (1/4번째) | A |  |
| 07:00 | JOB_RFC.해상재고 Tracking (1/2번째) | A |  |
| 07:00 | JOB_RFC.해상재고 상세 (1/4번째) | A |  |
| 07:01 | JOB.PR_SCP_BI_FP_RESULT (1/2번째) | C | 유관부서 데이터 제공 |
| 07:01 | JOB.PR_SCP_MST_BOM_ELEC | B | 기준정보 |
| 07:10 | JOB_RFC.판매법인(G260) 재고 | A |  |
| 07:30 | JOB.PR_SCM_DNM_INTRANSIT_CO (1/4번째) | A | 법인간 운송중 재고 |
| 07:31 | JOB.PR_SCP_BI_FP_RESULT_999952 (1/2번째) | C | 유관부서 데이터 제공 |
| 07:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (1/6번째) | A | 보류재고 |
| 08:00 | JOB.PR_SCM_DNM_MAT_PO (1/4번째) | A |  |
| 08:00 | JOB.PR_SCM_DNM_STOCK_V (1/6번째) | A | 재고 |
| 08:00 | JOB.PR_SCM_MST_SLOC | A | 기준정보 |
| 08:00 | JOB.PR_SCM_MST_VENDOR | A | 기준정보 |
| 08:00:30 | JOB.PR_SCP_SHIPMENT_ALLO_TARGET_40 | D | Closing 화면인지 확인 |
| 08:01 | JOB.PR_SCP_RPT (1/4번째) | D | ?? |
| 08:10 | JOB.PR_SCP_RPT_LAST_WEEK (1/5번째) | D | ?? |
| 08:30 | JOB.PR_SCP_OPT_ENG_DAILY_DELETE | E | Data Purge |
| 08:50 | JOB.PR_SCP_IF_CHECK_SMS_SEND | G | 모니터링 |
| 09:25 | JOB.PR_SCM_DNM_MES_STOCK (2/5번째) | A | 재고(MES재고) |
| 09:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (2/7번째) | B | 기준정보 |
| 10:00 | JOB_RFC.법인간 운송중재고 (2/4번째) | A |  |
| 10:00 | JOB_RFC.해상재고 상세 (2/4번째) | A |  |
| 10:00:30 | JOB_RFC.고객 위탁 재고 | A |  |
| 10:30 | JOB.PR_SCM_DNM_INTRANSIT_CO (2/4번째) | A | 법인간 운송중 재고 |
| 10:40 | JOB.PR_SCP_RPT_LAST_WEEK (2/5번째) | D | ?? |
| 10:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (2/6번째) | A | 보류재고 |
| 11:00 | JOB.PR_SCM_DNM_MAT_PO (2/4번째) | A |  |
| 11:00 | JOB.PR_SCM_DNM_STOCK_CUSTOMER_CONSIGN | A | 재고(고객위탁) |
| 11:00 | JOB.PR_SCM_DNM_STOCK_PUR (2/4번째) | A | 재고(판매대기) / ※ 4시, 11시 시작 해서 12시간 마다 |
| 11:00 | JOB.PR_SCM_DNM_STOCK_V (2/6번째) | A | 재고 |
| 11:00 | JOB.PR_SCP_BI_FP_RESULT (2/2번째) | C | 유관부서 데이터 제공 |
| 11:01 | JOB.PR_SCP_RPT (2/4번째) | D | ?? |
| 11:05 | JOB.PR_SCP_BI_FP_RESULT_P5200 (2/2번째) | C | 유관부서 데이터 제공 |
| 11:31 | JOB.PR_SCP_BI_FP_RESULT_999952 (2/2번째) | C | 유관부서 데이터 제공 |
| 11:40 | JOB.PR_SCP_RPT_LAST_WEEK (3/5번째) | D | ?? |
| 12:00 | JOB.PR_SCM_DNM_MPP_SNAPSHOT_82 | A | MPP 생성 |
| 12:00 | JOB.PR_SCP_MST_PROJECT_ROUTE_INSERT_BACTH (2/2번째) | B | 기준정보 |
| 12:03 | JOB.PR_SCM_DNM_MPP_SNAPSHOT_40 | A | MPP 생성 |
| 12:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (3/7번째) | B | 기준정보 |
| 13:00 | JOB_RFC.매출 실적 정보 (3/5번째) | A |  |
| 13:20 | JOB.PR_SCP_MST_COPY_FROM_FP(TACT_TIME,FINAL_ITEM) (1/2번째) | B | 기준정보 |
| 13:40 | JOB.PR_SCP_RPT_LAST_WEEK (4/5번째) | D | ?? |
| 13:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (3/6번째) | A | 보류재고 |
| 14:00 | JOB.PR_SCM_DNM_STOCK_V (3/6번째) | A | 재고 |
| 14:25 | JOB.PR_SCM_DNM_MES_STOCK (3/5번째) | A | 재고(MES재고) |
| 14:40 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (4/7번째) | B | 기준정보 |
| 15:30 | JOB.SCMPROD_PLAN_PRE_40_Creation | E | 계획 버전 생성 |
| 16:00 | JOB.PR_SCM_DNM_STOCK_PUR (3/4번째) | A | 재고(판매대기) / ※ 4시, 11시 시작 해서 12시간 마다 |
| 16:00 | JOB_RFC.법인간 운송중재고 (3/4번째) | A |  |
| 16:00 | JOB_RFC.해상재고 상세 (3/4번째) | A |  |
| 16:01 | JOB.PR_SCP_RPT (3/4번째) | D | ?? |
| 16:10 | JOB.PR_SCP_RPT_LAST_WEEK (5/5번째) | D | ?? |
| 16:30 | JOB.PR_SCM_DNM_INTRANSIT_CO (3/4번째) | A | 법인간 운송중 재고 |
| 16:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (5/7번째) | B | 기준정보 |
| 16:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (4/6번째) | A | 보류재고 |
| 17:00 | JOB.PR_SCM_DNM_MAT_PO (3/4번째) | A |  |
| 17:00 | JOB.PR_SCM_DNM_STOCK_V (4/6번째) | A | 재고 |
| 18:25 | JOB.PR_SCM_DNM_MES_STOCK (4/5번째) | A | 재고(MES재고) |
| 19:00 | JOB_RFC.매출 실적 정보 (4/5번째) | A |  |
| 19:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (6/7번째) | B | 기준정보 |
| 19:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (5/6번째) | A | 보류재고 |
| 20:00 | JOB.PR_SCM_DNM_STOCK_V (5/6번째) | A | 재고 |
| 20:00:10 | JOB.PR_SCP_MST_COPY_FROM_FP(FORMATION) | B | 기준정보 |
| 22:00 | JOB_RFC.법인간 운송중재고 (4/4번째) | A |  |
| 22:00 | JOB_RFC.해상재고 상세 (4/4번째) | A |  |
| 22:30 | JOB.PR_SCM_DNM_INTRANSIT_CO (4/4번째) | A | 법인간 운송중 재고 |
| 22:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (6/6번째) | A | 보류재고 |
| 23:00 | JOB.PR_SCM_DNM_MAT_PO (4/4번째) | A |  |
| 23:00 | JOB.PR_SCM_DNM_MES_STOCK (5/5번째) | A | 재고(MES재고) |
| 23:00 | JOB.PR_SCM_DNM_STOCK_PUR (4/4번째) | A | 재고(판매대기) / ※ 4시, 11시 시작 해서 12시간 마다 |
| 23:00 | JOB.PR_SCP_MST_COPY_FROM_FP(TACT_TIME,FINAL_ITEM) (2/2번째) | B | 기준정보 |
| 23:00 | JOB_RFC.매출 실적 정보 (5/5번째) | A |  |
| 23:00 | JOB_RFC.해상재고 Tracking (2/2번째) | A |  |
| 23:01 | JOB.PR_SCP_RPT (4/4번째) | D | ?? |
| 23:10 | JOB.PR_SCM_DNM_STOCK_V (6/6번째) | A | 재고 |
| 23:30 | JOB.PR_SCP_ANL_PLN_TABLE_DELETE_KILL | D | Data Purge / ※ RealTime sheet 참고 |
| 23:30 | JOB.PR_SCP_IF_SCS_40 | F | SCP계획전송 |
| 23:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (7/7번째) | B | 기준정보 |

### 화요일 (116회)

| 시각 | 잡 | 그룹 | 내용 |
|---|---|---|---|
| 00:01 | JOB.SCMPROD_PLAN_MAIN_40_Creation | E | 계획 버전 생성 |
| 00:10 | JOB.SCMPROD_OPMZ_ACTV_DAILY_Creation | E | 최적화 |
| 00:10 | JOB.SCMPROD_PLAN_ID_DAILY_Creation | E | 계획 버전 생성 |
| 01:00 | JOB.PR_SCP_MST_LOSS_TIME_GET_BIG_DATA | B | ?? |
| 01:00 | JOB.PR_SCP_MST_TACT_TIME_GET_BIG_DATA | B | ?? |
| 01:00 | JOB.PR_SCP_MST_WORKING_TIME_BATCH | B | 기준정보 |
| 01:01 | JOB.PR_SCP_MST_CAPA(ALL) | B | CPS(Capa Plan System) |
| 01:10 | JOB.PR_SCP_XIF_MMD_ALL_R | A | 기준정보 |
| 03:00 | JOB.PR_SCP_MST_PROJECT_ROUTE_INSERT_BACTH (1/2번째) | B | 기준정보 |
| 04:00 | JOB.PR_SCM_DNM_STOCK_PUR (1/4번째) | A | 재고(판매대기) / ※ 4시, 11시 시작 해서 12시간 마다 |
| 04:01 | JOB.PR_SCM_DNM_MAT_MRP_SUPPLY | A | Closing 화면 데이터 인지 확인 |
| 04:01 | JOB.PR_SCP_MST_ITEM_SN_SCP_EXTRA_SPEC_UPDATE | B | 기준정보 |
| 04:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (1/7번째) | B | 기준정보 |
| 04:40 | JOB_RFC.매출 실적 정보 (1/4번째) | A |  |
| 05:00 | JOB.PR_SCM_DNM_FP_RELEASE_PROD_PLAN_C | A | SCP에서 확정계획으로 사용할 FP계획 컷오프 |
| 05:00 | JOB.PR_SCM_MST_SITE_PLANT | B | 기준정보 |
| 06:00 | JOB.SCMPROD_PLAN_PRE_82_Creation | E | 계획 버전 생성 |
| 06:00 | JOB_RFC.자재 PO | A |  |
| 06:00 | JOB_RFC.자재 입고 실적 | A |  |
| 06:00 | JOB_RFC.자재 입고 예정 정보 - Import BL | A |  |
| 06:00 | JOB_RFC.자재 입고 예정 정보 - Inbound DO | A |  |
| 06:01 | JOB.PR_SCM_KPI_TACT_TIME | C | KPI(사용하는곳 있는지 확인) |
| 06:01 | JOB.PR_SCP_MST_ITEM_CELL_CF | A | 기준정보 |
| 06:02 | JOB.PR_SCM_KPI_PROJECTROUTE_BOM | C | KPI(사용하는곳 있는지 확인) |
| 06:25 | JOB.PR_SCM_DNM_MES_STOCK (1/5번째) | A | 재고(MES재고) |
| 06:31 | JOB.PR_SCP_BI_FP_RESULT_P5200 | C | 유관부서 데이터 제공 |
| 06:40 | JOB.SCMPROD_PLAN_PRE_81_Creation | E | 계획 버전 생성 |
| 07:00 | JOB.PR_SCM_DNM_MAT_IMPORT_BL | A |  |
| 07:00 | JOB.PR_SCM_DNM_MAT_INBOUND_DO | A |  |
| 07:00 | JOB.PR_SCM_DNM_MAT_PO_RECEIPT | A |  |
| 07:00 | JOB.PR_SCP_RPT_LAST_WEEK | D | ?? |
| 07:00 | JOB_RFC.SLOC_Master | A |  |
| 07:00 | JOB_RFC.Vendor_Master | A |  |
| 07:00 | JOB_RFC.매출 실적 정보 (2/4번째) | A |  |
| 07:00 | JOB_RFC.법인간 운송중재고 (1/4번째) | A |  |
| 07:00 | JOB_RFC.해상재고 Tracking (1/2번째) | A |  |
| 07:00 | JOB_RFC.해상재고 상세 (1/4번째) | A |  |
| 07:01 | JOB.PR_SCP_BI_FP_RESULT | C | 유관부서 데이터 제공 |
| 07:10 | JOB_RFC.판매법인(G260) 재고 | A |  |
| 07:30 | JOB.PR_SCM_DNM_INTRANSIT_CO (1/4번째) | A | 법인간 운송중 재고 |
| 07:31 | JOB.PR_SCP_BI_FP_RESULT_999952 (1/2번째) | C | 유관부서 데이터 제공 |
| 07:40 | JOB.SCMPROD_PLAN_PRE_81_HM_Creation | E | 계획 버전 생성 |
| 07:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (1/6번째) | A | 보류재고 |
| 07:50 | JOB.SCMPROD_PLAN_PRE_81_ST_Creation | E | 계획 버전 생성 |
| 08:00 | JOB.PR_SCM_DNM_MAT_PO (1/4번째) | A |  |
| 08:00 | JOB.PR_SCM_DNM_STOCK_V (1/6번째) | A | 재고 |
| 08:00 | JOB.PR_SCM_MST_SLOC | A | 기준정보 |
| 08:00 | JOB.PR_SCM_MST_VENDOR | A | 기준정보 |
| 08:01 | JOB.PR_SCP_ANL_MAT_SUPPLY | D | Closing 화면 데이터 인지 확인 |
| 08:01 | JOB.PR_SCP_RPT (1/4번째) | D | ?? |
| 08:30 | JOB.PR_SCP_OPT_ENG_DAILY_DELETE | E | Data Purge |
| 08:50 | JOB.PR_SCP_IF_CHECK_SMS_SEND | G | 모니터링 |
| 09:00 | JOB.SCMPROD_PLAN_PRE_EE_Creation | E | 계획 버전 생성 |
| 09:01 | JOB.PR_SCP_IF_SCS | F | SCP계획전송 |
| 09:25 | JOB.PR_SCM_DNM_MES_STOCK (2/5번째) | A | 재고(MES재고) |
| 09:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (2/7번째) | B | 기준정보 |
| 10:00 | JOB_RFC.법인간 운송중재고 (2/4번째) | A |  |
| 10:00 | JOB_RFC.해상재고 상세 (2/4번째) | A |  |
| 10:00:30 | JOB_RFC.고객 위탁 재고 | A |  |
| 10:30 | JOB.PR_SCM_DNM_INTRANSIT_CO (2/4번째) | A | 법인간 운송중 재고 |
| 10:31 | JOB.SCMPROD_PLAN_PRE_81_HG_Creation | E | 계획 버전 생성 |
| 10:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (2/6번째) | A | 보류재고 |
| 11:00 | JOB.PR_SCM_DNM_MAT_PO (2/4번째) | A |  |
| 11:00 | JOB.PR_SCM_DNM_STOCK_CUSTOMER_CONSIGN | A | 재고(고객위탁) |
| 11:00 | JOB.PR_SCM_DNM_STOCK_PUR (2/4번째) | A | 재고(판매대기) / ※ 4시, 11시 시작 해서 12시간 마다 |
| 11:00 | JOB.PR_SCM_DNM_STOCK_V (2/6번째) | A | 재고 |
| 11:01 | JOB.PR_SCP_RPT (2/4번째) | D | ?? |
| 11:31 | JOB.PR_SCP_BI_FP_RESULT_999952 (2/2번째) | C | 유관부서 데이터 제공 |
| 12:00 | JOB.PR_SCP_MST_PROJECT_ROUTE_INSERT_BACTH (2/2번째) | B | 기준정보 |
| 12:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (3/7번째) | B | 기준정보 |
| 13:01 | JOB.SCMPROD_PLAN_PRE_81_UC_Creation | E | 계획 버전 생성 |
| 13:10 | JOB.SCMPROD_PLAN_PRE_81_HD_Creation | E | 계획 버전 생성 |
| 13:20 | JOB.PR_SCP_MST_COPY_FROM_FP(TACT_TIME,FINAL_ITEM) (1/2번째) | B | 기준정보 |
| 13:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (3/6번째) | A | 보류재고 |
| 14:00 | JOB.PR_SCM_DNM_STOCK_V (3/6번째) | A | 재고 |
| 14:00 | JOB.SCMPROD_PLAN_MAIN_81_Creation | E | 계획 버전 생성 |
| 14:20 | JOB.SCMPROD_PLAN_MAIN_81_ST_Creation | E | 계획 버전 생성 |
| 14:25 | JOB.PR_SCM_DNM_MES_STOCK (3/5번째) | A | 재고(MES재고) |
| 14:30 | JOB.SCMPROD_PLAN_MAIN_81_HM_Creation | E | 계획 버전 생성 |
| 14:40 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (4/7번째) | B | 기준정보 |
| 15:00 | JOB.SCMPROD_PLAN_MAIN_82_Creation | E | 계획 버전 생성 |
| 15:30 | JOB.SCMPROD_PLAN_MAIN_81_HG_Creation | E | 계획 버전 생성 |
| 15:30:10 | JOB.SCMPROD_PLAN_FINAL_40_Creation | E | 계획 버전 생성 |
| 16:00 | JOB.PR_SCM_DNM_STOCK_PUR (3/4번째) | A | 재고(판매대기) / ※ 4시, 11시 시작 해서 12시간 마다 |
| 16:00 | JOB_RFC.법인간 운송중재고 (3/4번째) | A |  |
| 16:00 | JOB_RFC.해상재고 상세 (3/4번째) | A |  |
| 16:01 | JOB.PR_SCP_RPT (3/4번째) | D | ?? |
| 16:30 | JOB.PR_SCM_DNM_INTRANSIT_CO (3/4번째) | A | 법인간 운송중 재고 |
| 16:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (5/7번째) | B | 기준정보 |
| 16:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (4/6번째) | A | 보류재고 |
| 17:00 | JOB.PR_SCM_DNM_MAT_PO (3/4번째) | A |  |
| 17:00 | JOB.PR_SCM_DNM_STOCK_V (4/6번째) | A | 재고 |
| 18:25 | JOB.PR_SCM_DNM_MES_STOCK (4/5번째) | A | 재고(MES재고) |
| 19:00 | JOB_RFC.매출 실적 정보 (3/4번째) | A |  |
| 19:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (6/7번째) | B | 기준정보 |
| 19:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (5/6번째) | A | 보류재고 |
| 20:00 | JOB.PR_SCM_DNM_STOCK_V (5/6번째) | A | 재고 |
| 20:00:10 | JOB.PR_SCP_MST_COPY_FROM_FP(FORMATION) | B | 기준정보 |
| 21:40 | JOB.SCMPROD_PLAN_FINAL_81_HG_Creation | E | 계획 버전 생성 |
| 21:50 | JOB.SCMPROD_PLAN_FINAL_81_HM_Creation | E | 계획 버전 생성 |
| 22:00 | JOB.SCMPROD_PLAN_FINAL_81_Creation | E | 계획 버전 생성 |
| 22:00 | JOB_RFC.법인간 운송중재고 (4/4번째) | A |  |
| 22:00 | JOB_RFC.해상재고 상세 (4/4번째) | A |  |
| 22:30 | JOB.PR_SCM_DNM_INTRANSIT_CO (4/4번째) | A | 법인간 운송중 재고 |
| 22:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (6/6번째) | A | 보류재고 |
| 23:00 | JOB.PR_SCM_DNM_MAT_PO (4/4번째) | A |  |
| 23:00 | JOB.PR_SCM_DNM_MES_STOCK (5/5번째) | A | 재고(MES재고) |
| 23:00 | JOB.PR_SCM_DNM_MPP_SNAPSHOT_81 | A | MPP 생성 |
| 23:00 | JOB.PR_SCM_DNM_STOCK_PUR (4/4번째) | A | 재고(판매대기) / ※ 4시, 11시 시작 해서 12시간 마다 |
| 23:00 | JOB.PR_SCP_MST_COPY_FROM_FP(TACT_TIME,FINAL_ITEM) (2/2번째) | B | 기준정보 |
| 23:00 | JOB_RFC.매출 실적 정보 (4/4번째) | A |  |
| 23:00 | JOB_RFC.해상재고 Tracking (2/2번째) | A |  |
| 23:01 | JOB.PR_SCP_RPT (4/4번째) | D | ?? |
| 23:10 | JOB.PR_SCM_DNM_STOCK_V (6/6번째) | A | 재고 |
| 23:30 | JOB.PR_SCP_ANL_PLN_TABLE_DELETE_KILL | D | Data Purge / ※ RealTime sheet 참고 |
| 23:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (7/7번째) | B | 기준정보 |

### 수요일 (124회)

| 시각 | 잡 | 그룹 | 내용 |
|---|---|---|---|
| 00:10 | JOB.SCMPROD_OPMZ_ACTV_DAILY_Creation | E | 최적화 |
| 00:10 | JOB.SCMPROD_PLAN_ID_DAILY_Creation | E | 계획 버전 생성 |
| 00:20 | JOB.SCMPROD_PLAN_FINAL_81_ST_Creation | E | 계획 버전 생성 |
| 01:00 | JOB.PR_SCP_MST_LOSS_TIME_GET_BIG_DATA | B | ?? |
| 01:00 | JOB.PR_SCP_MST_TACT_TIME_GET_BIG_DATA | B | ?? |
| 01:00 | JOB.PR_SCP_MST_WORKING_TIME_BATCH | B | 기준정보 |
| 01:01 | JOB.PR_SCP_ANL_PSI_PRODUCTION_AMEND | D | PSI 생성 |
| 01:01 | JOB.PR_SCP_MST_CAPA(ALL) | B | CPS(Capa Plan System) |
| 01:10 | JOB.PR_SCP_XIF_MMD_ALL_R | A | 기준정보 |
| 03:00 | JOB.PR_SCP_MST_PROJECT_ROUTE_INSERT_BACTH (1/2번째) | B | 기준정보 |
| 03:01 | JOB.PR_SCP_IF_SCS | F | SCP계획전송 |
| 04:00 | JOB.PR_SCM_DNM_STOCK_PUR (1/4번째) | A | 재고(판매대기) / ※ 4시, 11시 시작 해서 12시간 마다 |
| 04:01 | JOB.PR_SCM_DNM_MAT_MRP_SUPPLY | A | Closing 화면 데이터 인지 확인 |
| 04:01 | JOB.PR_SCP_MST_ITEM_SN_SCP_EXTRA_SPEC_UPDATE | B | 기준정보 |
| 04:02 | JOB.SCMPROD_PLAN_SEMI_82_Creation | E | 계획 버전 생성 |
| 04:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (1/7번째) | B | 기준정보 |
| 04:40 | JOB_RFC.매출 실적 정보 (1/4번째) | A |  |
| 05:00 | JOB.PR_SCM_MST_SITE_PLANT | B | 기준정보 |
| 06:00 | JOB_RFC.자재 PO | A |  |
| 06:00 | JOB_RFC.자재 입고 실적 | A |  |
| 06:00 | JOB_RFC.자재 입고 예정 정보 - Import BL | A |  |
| 06:00 | JOB_RFC.자재 입고 예정 정보 - Inbound DO | A |  |
| 06:25 | JOB.PR_SCM_DNM_MES_STOCK (1/5번째) | A | 재고(MES재고) |
| 06:31 | JOB.PR_SCP_BI_FP_RESULT_P5200 | C | 유관부서 데이터 제공 |
| 07:00 | JOB.PR_SCM_DNM_MAT_IMPORT_BL | A |  |
| 07:00 | JOB.PR_SCM_DNM_MAT_INBOUND_DO | A |  |
| 07:00 | JOB.PR_SCM_DNM_MAT_PO_RECEIPT | A |  |
| 07:00 | JOB.PR_SCP_RPT_LAST_WEEK | D | ?? |
| 07:00 | JOB_RFC.SLOC_Master | A |  |
| 07:00 | JOB_RFC.Vendor_Master | A |  |
| 07:00 | JOB_RFC.매출 실적 정보 (2/4번째) | A |  |
| 07:00 | JOB_RFC.법인간 운송중재고 (1/4번째) | A |  |
| 07:00 | JOB_RFC.해상재고 Tracking (1/2번째) | A |  |
| 07:00 | JOB_RFC.해상재고 상세 (1/4번째) | A |  |
| 07:01 | JOB.PR_SCP_BI_FP_RESULT | C | 유관부서 데이터 제공 |
| 07:10 | JOB_RFC.판매법인(G260) 재고 | A |  |
| 07:20 | JOB.SCMPROD_PLAN_PRE_EE_HG_Creation | E | 계획 버전 생성 |
| 07:30 | JOB.PR_SCM_DNM_INTRANSIT_CO (1/4번째) | A | 법인간 운송중 재고 |
| 07:30 | JOB.SCMPROD_PLAN_PRE_EE_HM_Creation | E | 계획 버전 생성 |
| 07:31 | JOB.PR_SCP_BI_FP_RESULT_999952 (1/2번째) | C | 유관부서 데이터 제공 |
| 07:40 | JOB.SCMPROD_PLAN_PRE_EE_ST_Creation | E | 계획 버전 생성 |
| 07:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (1/6번째) | A | 보류재고 |
| 07:50 | JOB.SCMPROD_PLAN_MAIN_EE_Creation | E | 계획 버전 생성 |
| 08:00 | JOB.PR_SCM_DNM_MAT_PO (1/4번째) | A |  |
| 08:00 | JOB.PR_SCM_DNM_STOCK_V (1/6번째) | A | 재고 |
| 08:00 | JOB.PR_SCM_MST_SLOC | A | 기준정보 |
| 08:00 | JOB.PR_SCM_MST_VENDOR | A | 기준정보 |
| 08:00 | JOB.PR_SCP_ANL_PSI_INTEGRATION | D | 통합PSI 생성 |
| 08:00 | JOB.PR_SCP_ANL_PSI_INTEGRATION_40 (1/2번째) | D | 통합PSI 생성 |
| 08:00 | JOB.PR_SCP_ANL_PSI_INTEGRATION_82_MA | D | 통합PSI 생성 |
| 08:01 | JOB.PR_SCP_RPT (1/4번째) | D | ?? |
| 08:30 | JOB.PR_SCP_OPT_ENG_DAILY_DELETE | E | Data Purge |
| 08:50 | JOB.PR_SCP_IF_CHECK_SMS_SEND | G | 모니터링 |
| 09:25 | JOB.PR_SCM_DNM_MES_STOCK (2/5번째) | A | 재고(MES재고) |
| 09:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (2/7번째) | B | 기준정보 |
| 10:00 | JOB_RFC.법인간 운송중재고 (2/4번째) | A |  |
| 10:00 | JOB_RFC.해상재고 상세 (2/4번째) | A |  |
| 10:00:30 | JOB_RFC.고객 위탁 재고 | A |  |
| 10:01 | JOB.PR_SCP_RPT_ELEC_PSI | D | PSI 생성 |
| 10:05 | JOB.PR_SCP_RPT_GLOBAL_PSI_MD_MM_81 | D | PSI 생성 |
| 10:15 | JOB.PR_SCP_RPT_GLOBAL_PSI_MD_MM_81_HM | D | PSI 생성 |
| 10:20 | JOB.PR_SCP_RPT_GLOBAL_PSI_MD_MM_81_ST | D | PSI 생성 |
| 10:30 | JOB.PR_SCM_DNM_INTRANSIT_CO (2/4번째) | A | 법인간 운송중 재고 |
| 10:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (2/6번째) | A | 보류재고 |
| 10:50 | JOB.SCMPROD_PLAN_FINAL_81_HD_Creation | E | 계획 버전 생성 |
| 11:00 | JOB.PR_SCM_DNM_MAT_PO (2/4번째) | A |  |
| 11:00 | JOB.PR_SCM_DNM_STOCK_CUSTOMER_CONSIGN | A | 재고(고객위탁) |
| 11:00 | JOB.PR_SCM_DNM_STOCK_PUR (2/4번째) | A | 재고(판매대기) / ※ 4시, 11시 시작 해서 12시간 마다 |
| 11:00 | JOB.PR_SCM_DNM_STOCK_V (2/6번째) | A | 재고 |
| 11:00:10 | JOB.SCMPROD_PLAN_FINAL_81_UC_Creation | E | 계획 버전 생성 |
| 11:01 | JOB.PR_SCP_RPT (2/4번째) | D | ?? |
| 11:30 | JOB.SCMPROD_PLAN_PRE_EE_UC_Creation | E | 계획 버전 생성 |
| 11:31 | JOB.PR_SCP_BI_FP_RESULT_999952 (2/2번째) | C | 유관부서 데이터 제공 |
| 12:00 | JOB.PR_SCP_MST_PROJECT_ROUTE_INSERT_BACTH (2/2번째) | B | 기준정보 |
| 12:01 | JOB.SCMPROD_PLAN_TEST_40_Creation | E | 계획 버전 생성 |
| 12:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (3/7번째) | B | 기준정보 |
| 12:30 | JOB.SCMPROD_PLAN_TEST_81_HG_Creation | E | 계획 버전 생성 |
| 13:00 | JOB.SCMPROD_PLAN_TEST_81_Creation | E | 계획 버전 생성 |
| 13:20 | JOB.PR_SCP_MST_COPY_FROM_FP(TACT_TIME,FINAL_ITEM) (1/3번째) | B | 기준정보 |
| 13:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (3/6번째) | A | 보류재고 |
| 14:00 | JOB.PR_SCM_DNM_STOCK_V (3/6번째) | A | 재고 |
| 14:00 | JOB.PR_SCP_ANL_PSI_INTEGRATION_81_UC | D | 통합PSI 생성 |
| 14:00 | JOB.SCMPROD_PLAN_PRE_EE_HD_Creation | E | 계획 버전 생성 |
| 14:10 | JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation | E | 계획 버전 생성 |
| 14:20 | JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation | E | 계획 버전 생성 |
| 14:25 | JOB.PR_SCM_DNM_MES_STOCK (3/5번째) | A | 재고(MES재고) |
| 14:40 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (4/7번째) | B | 기준정보 |
| 14:40 | JOB.PR_SCP_RPT_ELEC_PSI_FOR_IF_WED | D | PSI 생성 |
| 15:05 | JOB.PR_SCP_RPT_GLOBAL_PSI_MD_MM_81_UC | D | PSI 생성 |
| 15:35 | JOB.PR_SCP_RPT_GLOBAL_PSI_MD_MM_81_HG | D | PSI 생성 |
| 15:40 | JOB.PR_SCP_RPT_GLOBAL_PSI_MD_MM_81_HD | D | PSI 생성 |
| 16:00 | JOB.PR_SCM_DNM_STOCK_PUR (3/4번째) | A | 재고(판매대기) / ※ 4시, 11시 시작 해서 12시간 마다 |
| 16:00 | JOB_RFC.법인간 운송중재고 (3/4번째) | A |  |
| 16:00 | JOB_RFC.해상재고 상세 (3/4번째) | A |  |
| 16:01 | JOB.PR_SCP_RPT (3/4번째) | D | ?? |
| 16:01 | JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation | E | 계획 버전 생성 |
| 16:30 | JOB.PR_SCM_DNM_INTRANSIT_CO (3/4번째) | A | 법인간 운송중 재고 |
| 16:30 | JOB.PR_SCP_ANL_PRODUCTION_PLAN_OSP_U | D | 사용중인지 확인 |
| 16:30 | JOB.PR_SCP_ANL_PSI_INTEGRATION_40 (2/2번째) | D | 통합PSI 생성 |
| 16:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (5/7번째) | B | 기준정보 |
| 16:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (4/6번째) | A | 보류재고 |
| 17:00 | JOB.PR_SCM_DNM_MAT_PO (3/4번째) | A |  |
| 17:00 | JOB.PR_SCM_DNM_STOCK_V (4/6번째) | A | 재고 |
| 18:25 | JOB.PR_SCM_DNM_MES_STOCK (4/5번째) | A | 재고(MES재고) |
| 19:00 | JOB.PR_SCP_MST_COPY_FROM_FP(TACT_TIME,FINAL_ITEM) (2/3번째) | B | 기준정보 |
| 19:00 | JOB_RFC.매출 실적 정보 (3/4번째) | A |  |
| 19:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (6/7번째) | B | 기준정보 |
| 19:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (5/6번째) | A | 보류재고 |
| 20:00 | JOB.PR_SCM_DNM_STOCK_V (5/6번째) | A | 재고 |
| 20:00:10 | JOB.PR_SCP_MST_COPY_FROM_FP(FORMATION) | B | 기준정보 |
| 22:00 | JOB_RFC.법인간 운송중재고 (4/4번째) | A |  |
| 22:00 | JOB_RFC.해상재고 상세 (4/4번째) | A |  |
| 22:30 | JOB.PR_SCM_DNM_INTRANSIT_CO (4/4번째) | A | 법인간 운송중 재고 |
| 22:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (6/6번째) | A | 보류재고 |
| 23:00 | JOB.PR_SCM_DNM_MAT_PO (4/4번째) | A |  |
| 23:00 | JOB.PR_SCM_DNM_MES_STOCK (5/5번째) | A | 재고(MES재고) |
| 23:00 | JOB.PR_SCM_DNM_STOCK_PUR (4/4번째) | A | 재고(판매대기) / ※ 4시, 11시 시작 해서 12시간 마다 |
| 23:00 | JOB.PR_SCP_MST_COPY_FROM_FP(TACT_TIME,FINAL_ITEM) (3/3번째) | B | 기준정보 |
| 23:00 | JOB_RFC.매출 실적 정보 (4/4번째) | A |  |
| 23:00 | JOB_RFC.해상재고 Tracking (2/2번째) | A |  |
| 23:01 | JOB.PR_SCP_RPT (4/4번째) | D | ?? |
| 23:10 | JOB.PR_SCM_DNM_STOCK_V (6/6번째) | A | 재고 |
| 23:30 | JOB.PR_SCP_ANL_PLN_TABLE_DELETE_KILL | D | Data Purge / ※ RealTime sheet 참고 |
| 23:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (7/7번째) | B | 기준정보 |

### 목요일 (100회)

| 시각 | 잡 | 그룹 | 내용 |
|---|---|---|---|
| 00:01 | JOB.SCMPROD_PLAN_FINAL_82_Creation | E | 계획 버전 생성 |
| 00:10 | JOB.SCMPROD_OPMZ_ACTV_DAILY_Creation | E | 최적화 |
| 00:10 | JOB.SCMPROD_PLAN_ID_DAILY_Creation | E | 계획 버전 생성 |
| 01:00 | JOB.PR_SCP_MST_LOSS_TIME_GET_BIG_DATA | B | ?? |
| 01:00 | JOB.PR_SCP_MST_TACT_TIME_GET_BIG_DATA | B | ?? |
| 01:00 | JOB.PR_SCP_MST_WORKING_TIME_BATCH | B | 기준정보 |
| 01:01 | JOB.PR_SCP_MST_CAPA(ALL) | B | CPS(Capa Plan System) |
| 01:10 | JOB.PR_SCP_XIF_MMD_ALL_R | A | 기준정보 |
| 03:00 | JOB.PR_SCP_MST_PROJECT_ROUTE_INSERT_BACTH (1/2번째) | B | 기준정보 |
| 04:00 | JOB.PR_SCM_DNM_STOCK_PUR (1/4번째) | A | 재고(판매대기) / ※ 4시, 11시 시작 해서 12시간 마다 |
| 04:01 | JOB.PR_SCM_DNM_MAT_MRP_SUPPLY | A | Closing 화면 데이터 인지 확인 |
| 04:01 | JOB.PR_SCP_MST_ITEM_SN_SCP_EXTRA_SPEC_UPDATE | B | 기준정보 |
| 04:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (1/7번째) | B | 기준정보 |
| 04:40 | JOB_RFC.매출 실적 정보 (1/4번째) | A |  |
| 05:00 | JOB.PR_SCM_MST_SITE_PLANT | B | 기준정보 |
| 06:00 | JOB.SCMPROD_PLAN_SEMI_EE_Creation | E | 계획 버전 생성 |
| 06:00 | JOB_RFC.자재 PO | A |  |
| 06:00 | JOB_RFC.자재 입고 실적 | A |  |
| 06:00 | JOB_RFC.자재 입고 예정 정보 - Import BL | A |  |
| 06:00 | JOB_RFC.자재 입고 예정 정보 - Inbound DO | A |  |
| 06:25 | JOB.PR_SCM_DNM_MES_STOCK (1/5번째) | A | 재고(MES재고) |
| 06:31 | JOB.PR_SCP_BI_FP_RESULT_P5200 | C | 유관부서 데이터 제공 |
| 07:00 | JOB.PR_SCM_DNM_MAT_IMPORT_BL | A |  |
| 07:00 | JOB.PR_SCM_DNM_MAT_INBOUND_DO | A |  |
| 07:00 | JOB.PR_SCM_DNM_MAT_PO_RECEIPT | A |  |
| 07:00 | JOB.PR_SCP_RPT_LAST_WEEK | D | ?? |
| 07:00 | JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation | E | 계획 버전 생성 |
| 07:00 | JOB_RFC.SLOC_Master | A |  |
| 07:00 | JOB_RFC.Vendor_Master | A |  |
| 07:00 | JOB_RFC.매출 실적 정보 (2/4번째) | A |  |
| 07:00 | JOB_RFC.법인간 운송중재고 (1/4번째) | A |  |
| 07:00 | JOB_RFC.해상재고 Tracking (1/2번째) | A |  |
| 07:00 | JOB_RFC.해상재고 상세 (1/4번째) | A |  |
| 07:01 | JOB.PR_SCP_BI_FP_RESULT | C | 유관부서 데이터 제공 |
| 07:10 | JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation | E | 계획 버전 생성 |
| 07:10 | JOB_RFC.판매법인(G260) 재고 | A |  |
| 07:20 | JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation | E | 계획 버전 생성 |
| 07:30 | JOB.PR_SCM_DNM_INTRANSIT_CO (1/4번째) | A | 법인간 운송중 재고 |
| 07:31 | JOB.PR_SCP_BI_FP_RESULT_999952 (1/2번째) | C | 유관부서 데이터 제공 |
| 07:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (1/6번째) | A | 보류재고 |
| 08:00 | JOB.PR_SCM_DNM_MAT_PO (1/4번째) | A |  |
| 08:00 | JOB.PR_SCM_DNM_STOCK_V (1/6번째) | A | 재고 |
| 08:00 | JOB.PR_SCM_MST_SLOC | A | 기준정보 |
| 08:00 | JOB.PR_SCM_MST_VENDOR | A | 기준정보 |
| 08:00 | JOB.PR_SCP_ANL_PSI_INTEGRATION_82 | D | 통합PSI 생성 |
| 08:01 | JOB.PR_SCP_RPT (1/4번째) | D | ?? |
| 08:05 | JOB.PR_SCP_ANL_PSI_INTEGRATION_40 | D | 통합PSI 생성 |
| 08:30 | JOB.PR_SCP_OPT_ENG_DAILY_DELETE | E | Data Purge |
| 08:50 | JOB.PR_SCP_IF_CHECK_SMS_SEND | G | 모니터링 |
| 09:25 | JOB.PR_SCM_DNM_MES_STOCK (2/5번째) | A | 재고(MES재고) |
| 09:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (2/7번째) | B | 기준정보 |
| 10:00 | JOB_RFC.법인간 운송중재고 (2/4번째) | A |  |
| 10:00 | JOB_RFC.해상재고 상세 (2/4번째) | A |  |
| 10:00:30 | JOB_RFC.고객 위탁 재고 | A |  |
| 10:30 | JOB.PR_SCM_DNM_INTRANSIT_CO (2/4번째) | A | 법인간 운송중 재고 |
| 10:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (2/6번째) | A | 보류재고 |
| 11:00 | JOB.PR_SCM_DNM_MAT_PO (2/4번째) | A |  |
| 11:00 | JOB.PR_SCM_DNM_STOCK_CUSTOMER_CONSIGN | A | 재고(고객위탁) |
| 11:00 | JOB.PR_SCM_DNM_STOCK_PUR (2/4번째) | A | 재고(판매대기) / ※ 4시, 11시 시작 해서 12시간 마다 |
| 11:00 | JOB.PR_SCM_DNM_STOCK_V (2/6번째) | A | 재고 |
| 11:01 | JOB.PR_SCP_RPT (2/4번째) | D | ?? |
| 11:31 | JOB.PR_SCP_BI_FP_RESULT_999952 (2/2번째) | C | 유관부서 데이터 제공 |
| 12:00 | JOB.PR_SCP_MST_PROJECT_ROUTE_INSERT_BACTH (2/2번째) | B | 기준정보 |
| 12:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (3/7번째) | B | 기준정보 |
| 13:00 | JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation | E | 계획 버전 생성 |
| 13:20 | JOB.PR_SCP_MST_COPY_FROM_FP(TACT_TIME,FINAL_ITEM) (1/2번째) | B | 기준정보 |
| 13:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (3/6번째) | A | 보류재고 |
| 14:00 | JOB.PR_SCM_DNM_STOCK_V (3/6번째) | A | 재고 |
| 14:00 | JOB.PR_SCP_ANL_PSI_INTEGRATION_81_UC_EE | D | 통합PSI 생성 |
| 14:25 | JOB.PR_SCM_DNM_MES_STOCK (3/5번째) | A | 재고(MES재고) |
| 14:40 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (4/7번째) | B | 기준정보 |
| 16:00 | JOB.PR_SCM_DNM_STOCK_PUR (3/4번째) | A | 재고(판매대기) / ※ 4시, 11시 시작 해서 12시간 마다 |
| 16:00 | JOB_RFC.법인간 운송중재고 (3/4번째) | A |  |
| 16:00 | JOB_RFC.해상재고 상세 (3/4번째) | A |  |
| 16:01 | JOB.PR_SCP_RPT (3/4번째) | D | ?? |
| 16:30 | JOB.PR_SCM_DNM_INTRANSIT_CO (3/4번째) | A | 법인간 운송중 재고 |
| 16:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (5/7번째) | B | 기준정보 |
| 16:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (4/6번째) | A | 보류재고 |
| 17:00 | JOB.PR_SCM_DNM_MAT_PO (3/4번째) | A |  |
| 17:00 | JOB.PR_SCM_DNM_STOCK_V (4/6번째) | A | 재고 |
| 18:25 | JOB.PR_SCM_DNM_MES_STOCK (4/5번째) | A | 재고(MES재고) |
| 19:00 | JOB_RFC.매출 실적 정보 (3/4번째) | A |  |
| 19:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (6/7번째) | B | 기준정보 |
| 19:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (5/6번째) | A | 보류재고 |
| 20:00 | JOB.PR_SCM_DNM_STOCK_V (5/6번째) | A | 재고 |
| 20:00:10 | JOB.PR_SCP_MST_COPY_FROM_FP(FORMATION) | B | 기준정보 |
| 22:00 | JOB_RFC.법인간 운송중재고 (4/4번째) | A |  |
| 22:00 | JOB_RFC.해상재고 상세 (4/4번째) | A |  |
| 22:30 | JOB.PR_SCM_DNM_INTRANSIT_CO (4/4번째) | A | 법인간 운송중 재고 |
| 22:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (6/6번째) | A | 보류재고 |
| 23:00 | JOB.PR_SCM_DNM_MAT_PO (4/4번째) | A |  |
| 23:00 | JOB.PR_SCM_DNM_MES_STOCK (5/5번째) | A | 재고(MES재고) |
| 23:00 | JOB.PR_SCM_DNM_STOCK_PUR (4/4번째) | A | 재고(판매대기) / ※ 4시, 11시 시작 해서 12시간 마다 |
| 23:00 | JOB.PR_SCP_MST_COPY_FROM_FP(TACT_TIME,FINAL_ITEM) (2/2번째) | B | 기준정보 |
| 23:00 | JOB_RFC.매출 실적 정보 (4/4번째) | A |  |
| 23:00 | JOB_RFC.해상재고 Tracking (2/2번째) | A |  |
| 23:01 | JOB.PR_SCP_RPT (4/4번째) | D | ?? |
| 23:10 | JOB.PR_SCM_DNM_STOCK_V (6/6번째) | A | 재고 |
| 23:30 | JOB.PR_SCP_ANL_PLN_TABLE_DELETE_KILL | D | Data Purge / ※ RealTime sheet 참고 |
| 23:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (7/7번째) | B | 기준정보 |

### 금요일 (101회)

| 시각 | 잡 | 그룹 | 내용 |
|---|---|---|---|
| 00:10 | JOB.SCMPROD_OPMZ_ACTV_DAILY_Creation | E | 최적화 |
| 00:10 | JOB.SCMPROD_PLAN_ID_DAILY_Creation | E | 계획 버전 생성 |
| 01:00 | JOB.PR_SCP_MST_LOSS_TIME_GET_BIG_DATA | B | ?? |
| 01:00 | JOB.PR_SCP_MST_TACT_TIME_GET_BIG_DATA | B | ?? |
| 01:00 | JOB.PR_SCP_MST_WORKING_TIME_BATCH | B | 기준정보 |
| 01:01 | JOB.PR_SCP_MST_CAPA(ALL) | B | CPS(Capa Plan System) |
| 01:10 | JOB.PR_SCP_XIF_MMD_ALL_R | A | 기준정보 |
| 03:00 | JOB.PR_SCP_MST_PROJECT_ROUTE_INSERT_BACTH (1/2번째) | B | 기준정보 |
| 04:00 | JOB.PR_SCM_DNM_STOCK_PUR (1/4번째) | A | 재고(판매대기) / ※ 4시, 11시 시작 해서 12시간 마다 |
| 04:01 | JOB.PR_SCM_DNM_MAT_MRP_SUPPLY | A | Closing 화면 데이터 인지 확인 |
| 04:01 | JOB.PR_SCP_MST_ITEM_SN_SCP_EXTRA_SPEC_UPDATE | B | 기준정보 |
| 04:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (1/7번째) | B | 기준정보 |
| 04:40 | JOB_RFC.매출 실적 정보 (1/4번째) | A |  |
| 05:00 | JOB.PR_SCM_MST_SITE_PLANT | B | 기준정보 |
| 06:00 | JOB.PR_SCP_SHIPMENT_ALLO_TARGET_40_PLAN | D | Closing 화면인지 확인 |
| 06:00 | JOB.SCMPROD_PLAN_FINAL_EE_Creation | E | 계획 버전 생성 |
| 06:00 | JOB_RFC.자재 PO | A |  |
| 06:00 | JOB_RFC.자재 입고 실적 | A |  |
| 06:00 | JOB_RFC.자재 입고 예정 정보 - Import BL | A |  |
| 06:00 | JOB_RFC.자재 입고 예정 정보 - Inbound DO | A |  |
| 06:25 | JOB.PR_SCM_DNM_MES_STOCK (1/5번째) | A | 재고(MES재고) |
| 06:31 | JOB.PR_SCP_BI_FP_RESULT_P5200 | C | 유관부서 데이터 제공 |
| 07:00 | JOB.PR_SCM_DNM_MAT_IMPORT_BL | A |  |
| 07:00 | JOB.PR_SCM_DNM_MAT_INBOUND_DO | A |  |
| 07:00 | JOB.PR_SCM_DNM_MAT_PO_RECEIPT | A |  |
| 07:00 | JOB.PR_SCP_RPT_LAST_WEEK | D | ?? |
| 07:00 | JOB_RFC.SLOC_Master | A |  |
| 07:00 | JOB_RFC.Vendor_Master | A |  |
| 07:00 | JOB_RFC.매출 실적 정보 (2/4번째) | A |  |
| 07:00 | JOB_RFC.법인간 운송중재고 (1/4번째) | A |  |
| 07:00 | JOB_RFC.해상재고 Tracking (1/2번째) | A |  |
| 07:00 | JOB_RFC.해상재고 상세 (1/4번째) | A |  |
| 07:01 | JOB.PR_SCP_BI_FP_RESULT | C | 유관부서 데이터 제공 |
| 07:10 | JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation | E | 계획 버전 생성 |
| 07:10 | JOB_RFC.판매법인(G260) 재고 | A |  |
| 07:30 | JOB.PR_SCM_DNM_INTRANSIT_CO (1/4번째) | A | 법인간 운송중 재고 |
| 07:31 | JOB.PR_SCP_BI_FP_RESULT_999952 (1/2번째) | C | 유관부서 데이터 제공 |
| 07:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (1/6번째) | A | 보류재고 |
| 08:00 | JOB.PR_SCM_DNM_MAT_PO (1/4번째) | A |  |
| 08:00 | JOB.PR_SCM_DNM_STOCK_V (1/6번째) | A | 재고 |
| 08:00 | JOB.PR_SCM_MST_SLOC | A | 기준정보 |
| 08:00 | JOB.PR_SCM_MST_VENDOR | A | 기준정보 |
| 08:00 | JOB.PR_SCP_ANL_PSI_INTEGRATION_82_EE | D | 통합PSI 생성 |
| 08:01 | JOB.PR_SCP_ANL_MAT_SUPPLY | D | Closing 화면 데이터 인지 확인 |
| 08:01 | JOB.PR_SCP_RPT (1/4번째) | D | ?? |
| 08:05 | JOB.PR_SCP_ANL_PSI_INTEGRATION_40_EE | D | 통합PSI 생성 |
| 08:05 | JOB.PR_SCP_ANL_PSI_INTEGRATION_EE | D | 통합PSI 생성 |
| 08:30 | JOB.PR_SCP_OPT_ENG_DAILY_DELETE | E | Data Purge |
| 08:50 | JOB.PR_SCP_IF_CHECK_SMS_SEND | G | 모니터링 |
| 09:01 | JOB.PR_SCP_RPT_ELEC_PSI | D | PSI 생성 |
| 09:25 | JOB.PR_SCM_DNM_MES_STOCK (2/5번째) | A | 재고(MES재고) |
| 09:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (2/7번째) | B | 기준정보 |
| 09:31 | JOB.PR_SCP_RPT_ELEC_PSI_FOR_IF_FRI | D | PSI 생성 |
| 10:00 | JOB.SCMPROD_PLAN_TEST_EE_Creation | E | 계획 버전 생성 |
| 10:00 | JOB_RFC.법인간 운송중재고 (2/4번째) | A |  |
| 10:00 | JOB_RFC.해상재고 상세 (2/4번째) | A |  |
| 10:00:30 | JOB_RFC.고객 위탁 재고 | A |  |
| 10:30 | JOB.PR_SCM_DNM_INTRANSIT_CO (2/4번째) | A | 법인간 운송중 재고 |
| 10:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (2/6번째) | A | 보류재고 |
| 11:00 | JOB.PR_SCM_DNM_MAT_PO (2/4번째) | A |  |
| 11:00 | JOB.PR_SCM_DNM_STOCK_CUSTOMER_CONSIGN | A | 재고(고객위탁) |
| 11:00 | JOB.PR_SCM_DNM_STOCK_PUR (2/4번째) | A | 재고(판매대기) / ※ 4시, 11시 시작 해서 12시간 마다 |
| 11:00 | JOB.PR_SCM_DNM_STOCK_V (2/6번째) | A | 재고 |
| 11:01 | JOB.PR_SCP_RPT (2/4번째) | D | ?? |
| 11:31 | JOB.PR_SCP_BI_FP_RESULT_999952 (2/2번째) | C | 유관부서 데이터 제공 |
| 12:00 | JOB.PR_SCP_MST_PROJECT_ROUTE_INSERT_BACTH (2/2번째) | B | 기준정보 |
| 12:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (3/7번째) | B | 기준정보 |
| 13:20 | JOB.PR_SCP_MST_COPY_FROM_FP(TACT_TIME,FINAL_ITEM) (1/2번째) | B | 기준정보 |
| 13:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (3/6번째) | A | 보류재고 |
| 14:00 | JOB.PR_SCM_DNM_STOCK_V (3/6번째) | A | 재고 |
| 14:25 | JOB.PR_SCM_DNM_MES_STOCK (3/5번째) | A | 재고(MES재고) |
| 14:40 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (4/7번째) | B | 기준정보 |
| 16:00 | JOB.PR_SCM_DNM_STOCK_PUR (3/4번째) | A | 재고(판매대기) / ※ 4시, 11시 시작 해서 12시간 마다 |
| 16:00 | JOB_RFC.법인간 운송중재고 (3/4번째) | A |  |
| 16:00 | JOB_RFC.해상재고 상세 (3/4번째) | A |  |
| 16:01 | JOB.PR_SCP_RPT (3/4번째) | D | ?? |
| 16:30 | JOB.PR_SCM_DNM_INTRANSIT_CO (3/4번째) | A | 법인간 운송중 재고 |
| 16:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (5/7번째) | B | 기준정보 |
| 16:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (4/6번째) | A | 보류재고 |
| 17:00 | JOB.PR_SCM_DNM_MAT_PO (3/4번째) | A |  |
| 17:00 | JOB.PR_SCM_DNM_STOCK_V (4/6번째) | A | 재고 |
| 18:25 | JOB.PR_SCM_DNM_MES_STOCK (4/5번째) | A | 재고(MES재고) |
| 19:00 | JOB_RFC.매출 실적 정보 (3/4번째) | A |  |
| 19:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (6/7번째) | B | 기준정보 |
| 19:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (5/6번째) | A | 보류재고 |
| 20:00 | JOB.PR_SCM_DNM_STOCK_V (5/6번째) | A | 재고 |
| 20:00:10 | JOB.PR_SCP_MST_COPY_FROM_FP(FORMATION) | B | 기준정보 |
| 22:00 | JOB_RFC.법인간 운송중재고 (4/4번째) | A |  |
| 22:00 | JOB_RFC.해상재고 상세 (4/4번째) | A |  |
| 22:30 | JOB.PR_SCM_DNM_INTRANSIT_CO (4/4번째) | A | 법인간 운송중 재고 |
| 22:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (6/6번째) | A | 보류재고 |
| 23:00 | JOB.PR_SCM_DNM_MAT_PO (4/4번째) | A |  |
| 23:00 | JOB.PR_SCM_DNM_MES_STOCK (5/5번째) | A | 재고(MES재고) |
| 23:00 | JOB.PR_SCM_DNM_STOCK_PUR (4/4번째) | A | 재고(판매대기) / ※ 4시, 11시 시작 해서 12시간 마다 |
| 23:00 | JOB.PR_SCP_MST_COPY_FROM_FP(TACT_TIME,FINAL_ITEM) (2/2번째) | B | 기준정보 |
| 23:00 | JOB_RFC.매출 실적 정보 (4/4번째) | A |  |
| 23:00 | JOB_RFC.해상재고 Tracking (2/2번째) | A |  |
| 23:01 | JOB.PR_SCP_RPT (4/4번째) | D | ?? |
| 23:10 | JOB.PR_SCM_DNM_STOCK_V (6/6번째) | A | 재고 |
| 23:30 | JOB.PR_SCP_ANL_PLN_TABLE_DELETE_KILL | D | Data Purge / ※ RealTime sheet 참고 |
| 23:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (7/7번째) | B | 기준정보 |

### 토요일 (93회)

| 시각 | 잡 | 그룹 | 내용 |
|---|---|---|---|
| 00:01 | JOB.PR_SCP_IF_BPS_PROD_PSI_D_S | F | 통합PSI 전송 |
| 00:10 | JOB.SCMPROD_OPMZ_ACTV_DAILY_Creation | E | 최적화 |
| 00:10 | JOB.SCMPROD_PLAN_ID_DAILY_Creation | E | 계획 버전 생성 |
| 01:00 | JOB.PR_SCP_MST_LOSS_TIME_GET_BIG_DATA | B | ?? |
| 01:00 | JOB.PR_SCP_MST_TACT_TIME_GET_BIG_DATA | B | ?? |
| 01:00 | JOB.PR_SCP_MST_WORKING_TIME_BATCH | B | 기준정보 |
| 01:01 | JOB.PR_SCP_MST_CAPA(ALL) | B | CPS(Capa Plan System) |
| 01:10 | JOB.PR_SCP_XIF_MMD_ALL_R | A | 기준정보 |
| 03:00 | JOB.PR_SCP_MST_PROJECT_ROUTE_INSERT_BACTH (1/2번째) | B | 기준정보 |
| 04:00 | JOB.PR_SCM_DNM_STOCK_PUR (1/4번째) | A | 재고(판매대기) / ※ 4시, 11시 시작 해서 12시간 마다 |
| 04:01 | JOB.PR_SCM_DNM_MAT_MRP_SUPPLY | A | Closing 화면 데이터 인지 확인 |
| 04:01 | JOB.PR_SCP_MST_ITEM_SN_SCP_EXTRA_SPEC_UPDATE | B | 기준정보 |
| 04:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (1/7번째) | B | 기준정보 |
| 04:40 | JOB_RFC.매출 실적 정보 (1/4번째) | A |  |
| 05:00 | JOB.PR_SCM_MST_SITE_PLANT | B | 기준정보 |
| 06:00 | JOB_RFC.자재 PO | A |  |
| 06:00 | JOB_RFC.자재 입고 실적 | A |  |
| 06:00 | JOB_RFC.자재 입고 예정 정보 - Import BL | A |  |
| 06:00 | JOB_RFC.자재 입고 예정 정보 - Inbound DO | A |  |
| 06:25 | JOB.PR_SCM_DNM_MES_STOCK (1/5번째) | A | 재고(MES재고) |
| 06:31 | JOB.PR_SCP_BI_FP_RESULT_P5200 | C | 유관부서 데이터 제공 |
| 07:00 | JOB.PR_SCM_DNM_MAT_IMPORT_BL | A |  |
| 07:00 | JOB.PR_SCM_DNM_MAT_INBOUND_DO | A |  |
| 07:00 | JOB.PR_SCM_DNM_MAT_PO_RECEIPT | A |  |
| 07:00 | JOB_RFC.SLOC_Master | A |  |
| 07:00 | JOB_RFC.Vendor_Master | A |  |
| 07:00 | JOB_RFC.매출 실적 정보 (2/4번째) | A |  |
| 07:00 | JOB_RFC.법인간 운송중재고 (1/4번째) | A |  |
| 07:00 | JOB_RFC.해상재고 Tracking (1/2번째) | A |  |
| 07:00 | JOB_RFC.해상재고 상세 (1/4번째) | A |  |
| 07:01 | JOB.PR_SCP_BI_FP_RESULT | C | 유관부서 데이터 제공 |
| 07:10 | JOB_RFC.판매법인(G260) 재고 | A |  |
| 07:30 | JOB.PR_SCM_DNM_INTRANSIT_CO (1/4번째) | A | 법인간 운송중 재고 |
| 07:31 | JOB.PR_SCP_BI_FP_RESULT_999952 (1/2번째) | C | 유관부서 데이터 제공 |
| 07:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (1/6번째) | A | 보류재고 |
| 08:00 | JOB.PR_SCM_DNM_MAT_PO (1/4번째) | A |  |
| 08:00 | JOB.PR_SCM_DNM_STOCK_V (1/6번째) | A | 재고 |
| 08:00 | JOB.PR_SCM_MST_SLOC | A | 기준정보 |
| 08:00 | JOB.PR_SCM_MST_VENDOR | A | 기준정보 |
| 08:01 | JOB.PR_SCP_RPT (1/4번째) | D | ?? |
| 08:50 | JOB.PR_SCP_IF_CHECK_SMS_SEND | G | 모니터링 |
| 09:25 | JOB.PR_SCM_DNM_MES_STOCK (2/5번째) | A | 재고(MES재고) |
| 09:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (2/7번째) | B | 기준정보 |
| 10:00 | JOB_RFC.법인간 운송중재고 (2/4번째) | A |  |
| 10:00 | JOB_RFC.해상재고 상세 (2/4번째) | A |  |
| 10:00:30 | JOB_RFC.고객 위탁 재고 | A |  |
| 10:30 | JOB.PR_SCM_DNM_INTRANSIT_CO (2/4번째) | A | 법인간 운송중 재고 |
| 10:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (2/6번째) | A | 보류재고 |
| 11:00 | JOB.PR_SCM_DNM_MAT_PO (2/4번째) | A |  |
| 11:00 | JOB.PR_SCM_DNM_STOCK_CUSTOMER_CONSIGN | A | 재고(고객위탁) |
| 11:00 | JOB.PR_SCM_DNM_STOCK_PUR (2/4번째) | A | 재고(판매대기) / ※ 4시, 11시 시작 해서 12시간 마다 |
| 11:00 | JOB.PR_SCM_DNM_STOCK_V (2/6번째) | A | 재고 |
| 11:01 | JOB.PR_SCP_RPT (2/4번째) | D | ?? |
| 11:31 | JOB.PR_SCP_BI_FP_RESULT_999952 (2/2번째) | C | 유관부서 데이터 제공 |
| 12:00 | JOB.PR_SCP_MST_PROJECT_ROUTE_INSERT_BACTH (2/2번째) | B | 기준정보 |
| 12:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (3/7번째) | B | 기준정보 |
| 13:20 | JOB.PR_SCP_MST_COPY_FROM_FP(TACT_TIME,FINAL_ITEM) (1/2번째) | B | 기준정보 |
| 13:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (3/6번째) | A | 보류재고 |
| 14:00 | JOB.PR_SCM_DNM_STOCK_V (3/6번째) | A | 재고 |
| 14:25 | JOB.PR_SCM_DNM_MES_STOCK (3/5번째) | A | 재고(MES재고) |
| 14:40 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (4/7번째) | B | 기준정보 |
| 16:00 | JOB.PR_SCM_DNM_STOCK_PUR (3/4번째) | A | 재고(판매대기) / ※ 4시, 11시 시작 해서 12시간 마다 |
| 16:00 | JOB_RFC.법인간 운송중재고 (3/4번째) | A |  |
| 16:00 | JOB_RFC.해상재고 상세 (3/4번째) | A |  |
| 16:01 | JOB.PR_SCP_RPT (3/4번째) | D | ?? |
| 16:30 | JOB.PR_SCM_DNM_INTRANSIT_CO (3/4번째) | A | 법인간 운송중 재고 |
| 16:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (5/7번째) | B | 기준정보 |
| 16:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (4/6번째) | A | 보류재고 |
| 17:00 | JOB.PR_SCM_DNM_MAT_PO (3/4번째) | A |  |
| 17:00 | JOB.PR_SCM_DNM_STOCK_V (4/6번째) | A | 재고 |
| 18:25 | JOB.PR_SCM_DNM_MES_STOCK (4/5번째) | A | 재고(MES재고) |
| 19:00 | JOB_RFC.매출 실적 정보 (3/4번째) | A |  |
| 19:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (6/7번째) | B | 기준정보 |
| 19:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (5/6번째) | A | 보류재고 |
| 20:00 | JOB.PR_SCM_DNM_STOCK_V (5/6번째) | A | 재고 |
| 20:00:10 | JOB.PR_SCP_MST_COPY_FROM_FP(FORMATION) | B | 기준정보 |
| 22:00 | JOB_RFC.법인간 운송중재고 (4/4번째) | A |  |
| 22:00 | JOB_RFC.해상재고 상세 (4/4번째) | A |  |
| 22:01 | JOB.PR_SCP_ANL_SHIPMENT_PLAN_FG_CUT_HIST | D | 계획 보관 |
| 22:01:05 | JOB.PR_SCP_ANL_PRODUCTION_PLAN_CUT_HIST | D | 계획 보관 |
| 22:02 | JOB.PR_SCP_ANL_SHIPMENT_PLAN_SEMI_CUT_HIST | D | 계획 보관 |
| 22:30 | JOB.PR_SCM_DNM_INTRANSIT_CO (4/4번째) | A | 법인간 운송중 재고 |
| 22:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (6/6번째) | A | 보류재고 |
| 23:00 | JOB.PR_SCM_DNM_MAT_PO (4/4번째) | A |  |
| 23:00 | JOB.PR_SCM_DNM_MES_STOCK (5/5번째) | A | 재고(MES재고) |
| 23:00 | JOB.PR_SCM_DNM_STOCK_PUR (4/4번째) | A | 재고(판매대기) / ※ 4시, 11시 시작 해서 12시간 마다 |
| 23:00 | JOB.PR_SCP_MST_COPY_FROM_FP(TACT_TIME,FINAL_ITEM) (2/2번째) | B | 기준정보 |
| 23:00 | JOB_RFC.매출 실적 정보 (4/4번째) | A |  |
| 23:00 | JOB_RFC.해상재고 Tracking (2/2번째) | A |  |
| 23:01 | JOB.PR_SCP_RPT (4/4번째) | D | ?? |
| 23:10 | JOB.PR_SCM_DNM_STOCK_V (6/6번째) | A | 재고 |
| 23:30 | JOB.PR_SCP_ANL_PLN_TABLE_DELETE_KILL | D | Data Purge / ※ RealTime sheet 참고 |
| 23:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (7/7번째) | B | 기준정보 |

### 일요일 (96회)

| 시각 | 잡 | 그룹 | 내용 |
|---|---|---|---|
| 00:10 | JOB.SCMPROD_OPMZ_ACTV_DAILY_Creation | E | 최적화 |
| 00:10 | JOB.SCMPROD_PLAN_ID_DAILY_Creation | E | 계획 버전 생성 |
| 01:00 | JOB.PR_SCP_MST_LOSS_TIME_GET_BIG_DATA | B | ?? |
| 01:00 | JOB.PR_SCP_MST_TACT_TIME_GET_BIG_DATA | B | ?? |
| 01:00 | JOB.PR_SCP_MST_WORKING_TIME_BATCH | B | 기준정보 |
| 01:01 | JOB.PR_SCP_MST_CAPA(ALL) | B | CPS(Capa Plan System) |
| 01:10 | JOB.PR_SCP_XIF_MMD_ALL_R | A | 기준정보 |
| 03:00 | JOB.PR_SCP_MST_PROJECT_ROUTE_INSERT_BACTH (1/2번째) | B | 기준정보 |
| 04:00 | JOB.PR_SCM_DNM_STOCK_PUR (1/4번째) | A | 재고(판매대기) / ※ 4시, 11시 시작 해서 12시간 마다 |
| 04:01 | JOB.PR_SCM_DNM_MAT_MRP_SUPPLY | A | Closing 화면 데이터 인지 확인 |
| 04:01 | JOB.PR_SCP_MST_ITEM_SN_SCP_EXTRA_SPEC_UPDATE | B | 기준정보 |
| 04:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (1/7번째) | B | 기준정보 |
| 04:40 | JOB_RFC.매출 실적 정보 (1/4번째) | A |  |
| 05:00 | JOB.PR_SCM_MST_SITE_PLANT | B | 기준정보 |
| 06:00 | JOB_RFC.자재 PO (1/2번째) | A |  |
| 06:00 | JOB_RFC.자재 입고 실적 | A |  |
| 06:00 | JOB_RFC.자재 입고 예정 정보 - Import BL | A |  |
| 06:00 | JOB_RFC.자재 입고 예정 정보 - Inbound DO | A |  |
| 06:25 | JOB.PR_SCM_DNM_MES_STOCK (1/5번째) | A | 재고(MES재고) |
| 06:31 | JOB.PR_SCP_BI_FP_RESULT_P5200 | C | 유관부서 데이터 제공 |
| 07:00 | JOB.PR_SCM_DNM_MAT_IMPORT_BL | A |  |
| 07:00 | JOB.PR_SCM_DNM_MAT_INBOUND_DO | A |  |
| 07:00 | JOB.PR_SCM_DNM_MAT_PO_RECEIPT | A |  |
| 07:00 | JOB_RFC.SLOC_Master | A |  |
| 07:00 | JOB_RFC.Vendor_Master | A |  |
| 07:00 | JOB_RFC.매출 실적 정보 (2/4번째) | A |  |
| 07:00 | JOB_RFC.법인간 운송중재고 (1/4번째) | A |  |
| 07:00 | JOB_RFC.해상재고 Tracking (1/3번째) | A |  |
| 07:00 | JOB_RFC.해상재고 상세 (1/4번째) | A |  |
| 07:01 | JOB.PR_SCP_BI_FP_RESULT | C | 유관부서 데이터 제공 |
| 07:10 | JOB_RFC.판매법인(G260) 재고 (1/2번째) | A |  |
| 07:30 | JOB.PR_SCM_DNM_INTRANSIT_CO (1/4번째) | A | 법인간 운송중 재고 |
| 07:31 | JOB.PR_SCP_BI_FP_RESULT_999952 (1/2번째) | C | 유관부서 데이터 제공 |
| 07:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (1/6번째) | A | 보류재고 |
| 08:00 | JOB.PR_SCM_DNM_MAT_PO (1/4번째) | A |  |
| 08:00 | JOB.PR_SCM_DNM_STOCK_V (1/6번째) | A | 재고 |
| 08:00 | JOB.PR_SCM_MST_SLOC | A | 기준정보 |
| 08:00 | JOB.PR_SCM_MST_VENDOR | A | 기준정보 |
| 08:01 | JOB.PR_SCP_RPT (1/4번째) | D | ?? |
| 08:50 | JOB.PR_SCP_IF_CHECK_SMS_SEND | G | 모니터링 |
| 09:25 | JOB.PR_SCM_DNM_MES_STOCK (2/5번째) | A | 재고(MES재고) |
| 09:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (2/7번째) | B | 기준정보 |
| 09:50 | JOB_RFC.판매법인(G260) 재고 (2/2번째) | A |  |
| 10:00 | JOB.PR_SCM_LGTM_INV_ALLOCATION_START | D | 장기재고 관련 |
| 10:00 | JOB.PR_XIF_SCP_EUMP_PLAN_S | F | 생산계획 전송 |
| 10:00 | JOB_RFC.법인간 운송중재고 (2/4번째) | A |  |
| 10:00 | JOB_RFC.자재 PO (2/2번째) | A |  |
| 10:00 | JOB_RFC.해상재고 Tracking (2/3번째) | A |  |
| 10:00 | JOB_RFC.해상재고 상세 (2/4번째) | A |  |
| 10:00:30 | JOB_RFC.고객 위탁 재고 | A |  |
| 10:30 | JOB.PR_SCM_DNM_INTRANSIT_CO (2/4번째) | A | 법인간 운송중 재고 |
| 10:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (2/6번째) | A | 보류재고 |
| 11:00 | JOB.PR_SCM_DNM_MAT_PO (2/4번째) | A |  |
| 11:00 | JOB.PR_SCM_DNM_STOCK_CUSTOMER_CONSIGN | A | 재고(고객위탁) |
| 11:00 | JOB.PR_SCM_DNM_STOCK_PUR (2/4번째) | A | 재고(판매대기) / ※ 4시, 11시 시작 해서 12시간 마다 |
| 11:00 | JOB.PR_SCM_DNM_STOCK_V (2/6번째) | A | 재고 |
| 11:01 | JOB.PR_SCP_RPT (2/4번째) | D | ?? |
| 11:31 | JOB.PR_SCP_BI_FP_RESULT_999952 (2/2번째) | C | 유관부서 데이터 제공 |
| 12:00 | JOB.PR_SCP_MST_PROJECT_ROUTE_INSERT_BACTH (2/2번째) | B | 기준정보 |
| 12:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (3/7번째) | B | 기준정보 |
| 13:20 | JOB.PR_SCP_MST_COPY_FROM_FP(TACT_TIME,FINAL_ITEM) (1/2번째) | B | 기준정보 |
| 13:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (3/6번째) | A | 보류재고 |
| 14:00 | JOB.PR_SCM_DNM_STOCK_V (3/6번째) | A | 재고 |
| 14:25 | JOB.PR_SCM_DNM_MES_STOCK (3/5번째) | A | 재고(MES재고) |
| 14:40 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (4/7번째) | B | 기준정보 |
| 16:00 | JOB.PR_SCM_DNM_STOCK_PUR (3/4번째) | A | 재고(판매대기) / ※ 4시, 11시 시작 해서 12시간 마다 |
| 16:00 | JOB_RFC.법인간 운송중재고 (3/4번째) | A |  |
| 16:00 | JOB_RFC.해상재고 상세 (3/4번째) | A |  |
| 16:01 | JOB.PR_SCP_RPT (3/4번째) | D | ?? |
| 16:30 | JOB.PR_SCM_DNM_INTRANSIT_CO (3/4번째) | A | 법인간 운송중 재고 |
| 16:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (5/7번째) | B | 기준정보 |
| 16:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (4/6번째) | A | 보류재고 |
| 17:00 | JOB.PR_SCM_DNM_MAT_PO (3/4번째) | A |  |
| 17:00 | JOB.PR_SCM_DNM_STOCK_V (4/6번째) | A | 재고 |
| 18:25 | JOB.PR_SCM_DNM_MES_STOCK (4/5번째) | A | 재고(MES재고) |
| 19:00 | JOB_RFC.매출 실적 정보 (3/4번째) | A |  |
| 19:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (6/7번째) | B | 기준정보 |
| 19:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (5/6번째) | A | 보류재고 |
| 20:00 | JOB.PR_SCM_DNM_STOCK_V (5/6번째) | A | 재고 |
| 20:00:10 | JOB.PR_SCP_MST_COPY_FROM_FP(FORMATION) | B | 기준정보 |
| 22:00 | JOB_RFC.법인간 운송중재고 (4/4번째) | A |  |
| 22:00 | JOB_RFC.해상재고 상세 (4/4번째) | A |  |
| 22:30 | JOB.PR_SCM_DNM_INTRANSIT_CO (4/4번째) | A | 법인간 운송중 재고 |
| 22:50 | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL (6/6번째) | A | 보류재고 |
| 23:00 | JOB.PR_SCM_DNM_MAT_PO (4/4번째) | A |  |
| 23:00 | JOB.PR_SCM_DNM_MES_STOCK (5/5번째) | A | 재고(MES재고) |
| 23:00 | JOB.PR_SCM_DNM_STOCK_PUR (4/4번째) | A | 재고(판매대기) / ※ 4시, 11시 시작 해서 12시간 마다 |
| 23:00 | JOB.PR_SCP_MST_COPY_FROM_FP(TACT_TIME,FINAL_ITEM) (2/2번째) | B | 기준정보 |
| 23:00 | JOB_RFC.매출 실적 정보 (4/4번째) | A |  |
| 23:00 | JOB_RFC.해상재고 Tracking (3/3번째) | A |  |
| 23:01 | JOB.PR_SCP_RPT (4/4번째) | D | ?? |
| 23:05 | JOB.PR_SCP_MST_CAPA_CUT | B | CPS(Capa Plan System) |
| 23:10 | JOB.PR_SCM_DNM_STOCK_V (6/6번째) | A | 재고 |
| 23:30 | JOB.PR_SCP_ANL_PLN_TABLE_DELETE_KILL | D | Data Purge / ※ RealTime sheet 참고 |
| 23:30 | JOB.PR_SCP_MST_ALTER_BOM_BATCH (7/7번째) | B | 기준정보 |
| 23:31 | JOB.PR_SCM_KPI_TIMELINE | C | KPI(사용하는곳 있는지 확인) |

## 3. 계획 생성 주기(엔진 잡)

| 잡 | 주기 | 시각 | 엔진 인자 | 내용 |
|---|---|---|---|---|
| JOB.SCMPROD_PLAN_FINAL_40_Creation | 화 | 15:30:10 | @p_modeling_id = '1'; @p_plan_type = 'FN' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_FINAL_81_Creation | 화 | 22:00 | @p_modeling_id = '2'; @p_plan_type = 'FN' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_FINAL_81_HD_Creation | 수 | 10:50 | @p_modeling_id = '11'; @p_plan_type = 'FN' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_FINAL_81_HG_Creation | 화 | 21:40 | @p_modeling_id = '13'; @p_plan_type = 'FN' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_FINAL_81_HM_Creation | 화 | 21:50 | @p_modeling_id = '7'; @p_plan_type = 'FN' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_FINAL_81_ST_Creation | 수 | 00:20 | @p_modeling_id = '9'; @p_plan_type = 'FN' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_FINAL_81_UC_Creation | 수 | 11:00:10 | @p_modeling_id = '5'; @p_plan_type = 'FN' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_FINAL_82_Creation | 목 | 00:01 | @p_modeling_id = '3'; @p_plan_type = 'FN' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_FINAL_EE_Creation | 금 | 06:00 | @p_modeling_id = '4'; @p_plan_type = 'FN' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation | 목 | 13:00 | @p_modeling_id = '12'; @p_plan_type = 'FN' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation | 목 | 07:20 | @p_modeling_id = '14'; @p_plan_type = 'FN' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation | 목 | 07:00 | @p_modeling_id = '8'; @p_plan_type = 'FN' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation | 금 | 07:10 | @p_modeling_id = '10'; @p_plan_type = 'FN' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation | 수 | 16:01 | @p_modeling_id = '6'; @p_plan_type = 'FN' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_MAIN_40_Creation | 화 | 00:01 | @p_modeling_id = '1'; @p_plan_type = 'MA' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_MAIN_81_Creation | 화 | 14:00 | @p_modeling_id = '2'; @p_plan_type = 'MA' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_MAIN_81_HG_Creation | 화 | 15:30 | @p_modeling_id = '13'; @p_plan_type = 'MA' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_MAIN_81_HM_Creation | 화 | 14:30 | @p_modeling_id = '7'; @p_plan_type = 'MA' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_MAIN_81_ST_Creation | 화 | 14:20 | @p_modeling_id = '9'; @p_plan_type = 'MA' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_MAIN_82_Creation | 화 | 15:00 | @p_modeling_id = '3'; @p_plan_type = 'MA' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_MAIN_EE_Creation | 수 | 07:50 | @p_modeling_id = '4'; @p_plan_type = 'MA' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation | 수 | 14:20 | @p_modeling_id = '14'; @p_plan_type = 'MA' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation | 수 | 14:10 | @p_modeling_id = '8'; @p_plan_type = 'MA' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation | 목 | 07:10 | @p_modeling_id = '10'; @p_plan_type = 'MA' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_PRE_40_Creation | 월 | 15:30 | @p_modeling_id = '1'; @p_plan_type = 'PR' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_PRE_81_Creation | 화 | 06:40 | @p_modeling_id = '2'; @p_plan_type = 'PR' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_PRE_81_HD_Creation | 화 | 13:10 | @p_modeling_id = '11'; @p_plan_type = 'PR' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_PRE_81_HG_Creation | 화 | 10:31 | @p_modeling_id = '13'; @p_plan_type = 'PR' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_PRE_81_HM_Creation | 화 | 07:40 | @p_modeling_id = '7'; @p_plan_type = 'PR' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_PRE_81_ST_Creation | 화 | 07:50 | @p_modeling_id = '9'; @p_plan_type = 'PR' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_PRE_81_UC_Creation | 화 | 13:01 | @p_modeling_id = '5'; @p_plan_type = 'PR' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_PRE_82_Creation | 화 | 06:00 | @p_modeling_id = '3'; @p_plan_type = 'PR' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_PRE_EE_Creation | 화 | 09:00 | @p_modeling_id = '4'; @p_plan_type = 'PR' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_PRE_EE_HD_Creation | 수 | 14:00 | @p_modeling_id = '12'; @p_plan_type = 'PR' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_PRE_EE_HG_Creation | 수 | 07:20 | @p_modeling_id = '14'; @p_plan_type = 'PR' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_PRE_EE_HM_Creation | 수 | 07:30 | @p_modeling_id = '8'; @p_plan_type = 'PR' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_PRE_EE_ST_Creation | 수 | 07:40 | @p_modeling_id = '10'; @p_plan_type = 'PR' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_PRE_EE_UC_Creation | 수 | 11:30 | @p_modeling_id = '6'; @p_plan_type = 'PR' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_SEMI_82_Creation | 수 | 04:02 | @p_modeling_id = '3'; @p_plan_type = 'SE' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_SEMI_EE_Creation | 목 | 06:00 | @p_modeling_id = '4'; @p_plan_type = 'SE' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_TEST_40_Creation | 수 | 12:01 | @p_modeling_id = '1'; @p_plan_type = 'TE' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_TEST_81_Creation | 수 | 13:00 | @p_modeling_id = '2'; @p_plan_type = 'TE' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_TEST_81_HG_Creation | 수 | 12:30 | @p_modeling_id = '13'; @p_plan_type = 'TE' | 계획 버전 생성 |
| JOB.SCMPROD_PLAN_TEST_EE_Creation | 금 | 10:00 | @p_modeling_id = '4'; @p_plan_type = 'TE' | 계획 버전 생성 |

| plan_type | 잡 이름 단계 | 잡 수 | 사업부 | 요일별 잡 수 |
|---|---|---|---|---|
| FN | FINAL | 14 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 화 4, 수 4, 목 4, 금 2 |
| MA | MAIN | 10 | 40, 81, 81_HG, 81_HM, 81_ST, 82, EE, EE_HG, EE_HM, EE_ST | 화 6, 수 3, 목 1 |
| PR | PRE | 14 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 월 1, 화 8, 수 5 |
| SE | SEMI | 2 | 82, EE | 수 1, 목 1 |
| TE | TEST | 4 | 40, 81, 81_HG, EE | 수 3, 금 1 |

```mermaid
flowchart LR
  T_FN["FN FINAL<br/>화~금요일"]
  T_MA["MA MAIN<br/>화~목요일"]
  T_PR["PR PRE<br/>월~수요일"]
  T_SE["SE SEMI<br/>수~목요일"]
  T_TE["TE TEST<br/>수~금요일"]
  T_PR --> T_MA
  T_MA --> T_SE
  T_SE --> T_FN
```

- 화살표 = 같은 주 안 요일 순서(PR → MA → SE → FN). TE 는 시험 계획이라 화살표 없음

- plan_type 이름 = 잡 이름 단계에서 확인함. 엔진 원문 분기에 나오지만 운영 잡이 없는 값: TM, BF(이름 미확인)

## 4. 화면 간 데이터 의존(쓰는 화면 → 읽는 화면)

- 간선 388. 라벨 = 공유 SCP 표 수

```mermaid
flowchart LR
  subgraph SG_Supply_Master["Supply Master"]
    N_SCP0006["SCP0006<br/>Project Route"]
    N_SCP0007["SCP0007<br/>BOD"]
    N_SCP0019["SCP0019<br/>Work Calendar(OSP)"]
    N_SCP0020["SCP0020<br/>Tact Time(OSP)"]
    N_SCP0022["SCP0022<br/>Formation"]
    N_SCP0023["SCP0023<br/>Outsourcing Capacity"]
    N_SCP0027["SCP0027<br/>ProjectRoute(Electrode"]
    N_SCP0030["SCP0030<br/>BOD ITEM"]
    N_SCP0037["SCP0037<br/>Operation LT"]
    N_SCP0041["SCP0041<br/>Stock OSP"]
    N_SCP0048["SCP0048<br/>ProjectRoute(Warranty)"]
    N_SCP0080["SCP0080<br/>Model Code Master"]
    N_SCP0096["SCP0096<br/>Shipment Working Day(O"]
    N_SCP0097["SCP0097<br/>SCP BOM(Elec)"]
    N_SCP0098["SCP0098<br/>CAPA (Mobility IT)"]
    N_SCP0110["SCP0110<br/>Demand Group Master"]
  end
  subgraph SG_Supply_Plan["Supply Plan"]
    N_SCP0009["SCP0009<br/>Shipment Plan FG"]
    N_SCP0010["SCP0010<br/>Shipment Plan SEMI"]
    N_SCP0011["SCP0011<br/>Production Plan"]
    N_SCP0013["SCP0013<br/>Production Plan Line"]
    N_SCP0024["SCP0024<br/>Production Plan Fix"]
    N_SCP0025["SCP0025<br/>Shipment Plan Fix"]
    N_SCP0031["SCP0031<br/>Global PSI"]
    N_SCP0095["SCP0095<br/>Global PSI Elec"]
    N_SCP0100["SCP0100<br/>Global PSI New"]
    N_SCP0111["SCP0111<br/>Integration PSI"]
  end
  subgraph SG_OPT_Plan["OPT Plan"]
    N_SCP0120["SCP0120<br/>Constraint Mgmt"]
    N_SCP0121["SCP0121<br/>Plan Group Master"]
    N_SCP0122["SCP0122<br/>Plan Activity Mgmt"]
    N_SCP0124["SCP0124<br/>Plan Group Dashboard"]
    N_SCP0125["SCP0125<br/>Workbench"]
    N_SCP0126["SCP0126<br/>OPT CAPA"]
    N_SCP0127["SCP0127<br/>Precede/Safety Stock D"]
    N_SCP0128["SCP0128<br/>Precede/Safety Stock Q"]
    N_SCP0129["SCP0129<br/>Demand Exception"]
    N_SCP0130["SCP0130<br/>Scheduled Receipt Info"]
    N_SCP0131["SCP0131<br/>Sales Site Priority"]
    N_SCP0132["SCP0132<br/>Constraint Of Shipment"]
    N_SCP0133["SCP0133<br/>Warehouse Capacity"]
  end
  subgraph SG_Validation["Validation"]
    N_SCP0039["SCP0039<br/>Master Validation"]
  end
  subgraph SG_Capa_Plan["Capa Plan"]
    N_SCP0104["SCP0104<br/>Line Assign"]
    N_SCP0105["SCP0105<br/>Speed Plan"]
    N_SCP0106["SCP0106<br/>Loss Plan"]
    N_SCP0107["SCP0107<br/>TEEP Report"]
    N_SCP0108["SCP0108<br/>LOB Report"]
    N_SCP0114["SCP0114<br/>CAPA LineMaster"]
  end
  subgraph SG_Waterfall["Waterfall"]
    N_SCP0016["SCP0016<br/>Shipment Plan FG Water"]
    N_SCP0017["SCP0017<br/>Production Plan Waterf"]
    N_SCP0018["SCP0018<br/>Shipment Plan Semi Wat"]
  end
  subgraph SG_SCM_Supply["SCM Supply"]
    N_SCP0055["SCP0055<br/>Shipment(Allo) Report"]
    N_SCP0084["SCP0084<br/>Long-term stock"]
    N_SCP0085["SCP0085<br/>Ending Inventory"]
    N_SCP0101["SCP0101<br/>Inventory Trend"]
  end
  subgraph SG_Shipping_Master["Shipping Master"]
    N_SCP0005["SCP0005<br/>Distribution Route"]
    N_SCP0028["SCP0028<br/>Shipment Lot Size"]
    N_SCP0033["SCP0033<br/>Shipment Semi Dept Day"]
  end
  subgraph SG_SupplyPopup["SupplyPopup"]
    N_SCP0123["SCP0123<br/>Plan ID Create Popup ("]
  end
  subgraph SG__TO_BE_______["(TO-BE 메뉴 없음)"]
    N_SCP0008["SCP0008<br/>ItemMaster"]
    N_SCP0012["SCP0012<br/>PSI"]
    N_SCP0014["SCP0014<br/>Problem_Report"]
    N_SCP0015["SCP0015<br/>PlanManagement"]
    N_SCP0021["SCP0021<br/>LossTime"]
    N_SCP0026["SCP0026<br/>DemandGrouping"]
    N_SCP0029["SCP0029<br/>ProductionPlanLine_SMA"]
    N_SCP0034["SCP0034<br/>PSI_Electrode"]
    N_SCP0035["SCP0035<br/>JigMaster"]
    N_SCP0036["SCP0036<br/>JigItem"]
    N_SCP0038["SCP0038<br/>GlobalPSI_small"]
    N_SCP0040["SCP0040<br/>CharacteristicCapacity"]
    N_SCP0042["SCP0042<br/>TactTime_Test"]
    N_SCP0044["SCP0044<br/>GlobalPSI_ESS"]
    N_SCP0045["SCP0045<br/>ShipmentRequest"]
    N_SCP0046["SCP0046<br/>ModelAllocation"]
    N_SCP0051["SCP0051<br/>ProductionPlanTarget"]
    N_SCP0054["SCP0054<br/>CAPA_Simulation.UIL"]
    N_SCP0057["SCP0057<br/>ProductionPlanLine_JV"]
    N_SCP0058["SCP0058<br/>Shipment_Plan_FG_JV"]
    N_SCP0059["SCP0059<br/>Shipment_Plan_SEMI_JV"]
    N_SCP0060["SCP0060<br/>ProductionPlan_JV"]
    N_SCP0061["SCP0061<br/>ProductionPlanFix_JV"]
    N_SCP0062["SCP0062<br/>ShipmentPlanFix_JV"]
    N_SCP0063["SCP0063<br/>PSI_JV"]
    N_SCP0064["SCP0064<br/>GlobalPSI_JV"]
    N_SCP0065["SCP0065<br/>ProductionPlanTarget_J"]
    N_SCP0067["SCP0067<br/>GlobalPSI"]
    N_SCP0069["SCP0069<br/>GlobalPSI_EE"]
    N_SCP0070["SCP0070<br/>DemandRTF_Balance"]
    N_SCP0071["SCP0071<br/>CAPA_Balance_Small"]
    N_SCP0072["SCP0072<br/>CAPA_Balance"]
    N_SCP0073["SCP0073<br/>CAPA_Balance_Electrode"]
    N_SCP0074["SCP0074<br/>PSI_RTF_Balance"]
    N_SCP0075["SCP0075<br/>Allo_Target"]
    N_SCP0079["SCP0079<br/>RTF_Analysis_Report"]
    N_SCP0081["SCP0081<br/>ProductionPlanReport"]
    N_SCP0083["SCP0083<br/>DIOReport"]
    N_SCP0090["SCP0090<br/>Allo_Target_Request"]
    N_SCP0091["SCP0091<br/>INTRANSIT"]
    N_SCP0092["SCP0092<br/>RTF_ArcheivementRate"]
    N_SCP0093["SCP0093<br/>DIO_Trend_Report"]
    N_SCP0094["SCP0094<br/>GlobalPSI_Auto"]
    N_SCP0099["SCP0099<br/>Business_Plan_LongTerm"]
    N_SCP0102["SCP0102<br/>BOD_Validation_Report"]
    N_SCP0112["SCP0112<br/>CellTraySimulation"]
    N_SCP0113["SCP0113<br/>LongTermStockMgmt"]
    N_SCP0115["SCP0115<br/>PolicyInvManagement"]
    N_SCP0116["SCP0116<br/>Global_PSI_Report_New_"]
  end
  N_SCP0005 -->|1| N_SCP0007
  N_SCP0005 -->|1| N_SCP0015
  N_SCP0005 -->|1| N_SCP0030
  N_SCP0005 -->|1| N_SCP0083
  N_SCP0005 -->|1| N_SCP0102
  N_SCP0005 -->|1| N_SCP0123
  N_SCP0007 -->|2| N_SCP0010
  N_SCP0007 -->|1| N_SCP0015
  N_SCP0007 -->|2| N_SCP0025
  N_SCP0007 -->|1| N_SCP0028
  N_SCP0007 -->|2| N_SCP0030
  N_SCP0007 -->|1| N_SCP0083
  N_SCP0007 -->|1| N_SCP0099
  N_SCP0007 -->|1| N_SCP0102
  N_SCP0007 -->|1| N_SCP0123
  N_SCP0009 -->|1| N_SCP0010
  N_SCP0009 -->|2| N_SCP0015
  N_SCP0009 -->|1| N_SCP0025
  N_SCP0009 -->|1| N_SCP0045
  N_SCP0009 -->|1| N_SCP0055
  N_SCP0009 -->|2| N_SCP0058
  N_SCP0009 -->|1| N_SCP0059
  N_SCP0009 -->|1| N_SCP0062
  N_SCP0009 -->|1| N_SCP0079
  N_SCP0010 -->|1| N_SCP0009
  N_SCP0010 -->|2| N_SCP0015
  N_SCP0010 -->|1| N_SCP0025
  N_SCP0010 -->|1| N_SCP0045
  N_SCP0010 -->|1| N_SCP0055
  N_SCP0010 -->|1| N_SCP0058
  N_SCP0010 -->|2| N_SCP0059
  N_SCP0010 -->|1| N_SCP0062
  N_SCP0011 -->|2| N_SCP0013
  N_SCP0011 -->|2| N_SCP0015
  N_SCP0011 -->|2| N_SCP0024
  N_SCP0011 -->|1| N_SCP0027
  N_SCP0011 -->|2| N_SCP0029
  N_SCP0011 -->|1| N_SCP0054
  N_SCP0011 -->|2| N_SCP0057
  N_SCP0011 -->|1| N_SCP0060
  N_SCP0011 -->|1| N_SCP0061
  N_SCP0011 -->|1| N_SCP0079
  N_SCP0011 -->|1| N_SCP0099
  N_SCP0011 -->|1| N_SCP0125
  N_SCP0013 -->|1| N_SCP0015
  N_SCP0013 -->|1| N_SCP0024
  N_SCP0013 -->|1| N_SCP0029
  N_SCP0013 -->|1| N_SCP0057
  N_SCP0013 -->|1| N_SCP0061
  N_SCP0015 -->|3| N_SCP0009
  N_SCP0015 -->|2| N_SCP0010
  N_SCP0015 -->|1| N_SCP0011
  N_SCP0015 -->|2| N_SCP0012
  N_SCP0015 -->|4| N_SCP0013
  N_SCP0015 -->|3| N_SCP0014
  N_SCP0015 -->|1| N_SCP0016
  N_SCP0015 -->|1| N_SCP0017
  N_SCP0015 -->|1| N_SCP0018
  N_SCP0015 -->|1| N_SCP0019
  N_SCP0015 -->|2| N_SCP0020
  N_SCP0015 -->|1| N_SCP0021
  N_SCP0015 -->|1| N_SCP0024
  N_SCP0015 -->|2| N_SCP0027
  N_SCP0015 -->|4| N_SCP0029
  N_SCP0015 -->|3| N_SCP0031
  N_SCP0015 -->|1| N_SCP0034
  N_SCP0015 -->|3| N_SCP0038
  N_SCP0015 -->|1| N_SCP0040
  N_SCP0015 -->|2| N_SCP0042
  N_SCP0015 -->|3| N_SCP0044
  N_SCP0015 -->|2| N_SCP0045
  N_SCP0015 -->|1| N_SCP0048
  N_SCP0015 -->|1| N_SCP0054
  N_SCP0015 -->|2| N_SCP0055
  N_SCP0015 -->|4| N_SCP0057
  N_SCP0015 -->|3| N_SCP0058
  N_SCP0015 -->|2| N_SCP0059
  N_SCP0015 -->|1| N_SCP0060
  N_SCP0015 -->|2| N_SCP0063
  N_SCP0015 -->|3| N_SCP0064
  N_SCP0015 -->|2| N_SCP0070
  N_SCP0015 -->|1| N_SCP0071
  N_SCP0015 -->|1| N_SCP0072
  N_SCP0015 -->|1| N_SCP0073
  N_SCP0015 -->|2| N_SCP0074
  N_SCP0015 -->|3| N_SCP0079
  N_SCP0015 -->|2| N_SCP0081
  N_SCP0015 -->|1| N_SCP0083
  N_SCP0015 -->|1| N_SCP0093
  N_SCP0015 -->|3| N_SCP0094
  N_SCP0015 -->|1| N_SCP0099
  N_SCP0015 -->|4| N_SCP0100
  N_SCP0015 -->|3| N_SCP0104
  N_SCP0015 -->|1| N_SCP0105
  N_SCP0015 -->|1| N_SCP0107
  N_SCP0015 -->|1| N_SCP0112
  N_SCP0015 -->|2| N_SCP0123
  N_SCP0015 -->|1| N_SCP0125
  N_SCP0020 -->|2| N_SCP0013
  N_SCP0020 -->|2| N_SCP0015
  N_SCP0020 -->|2| N_SCP0027
  N_SCP0020 -->|2| N_SCP0029
  N_SCP0020 -->|1| N_SCP0040
  N_SCP0020 -->|2| N_SCP0042
  N_SCP0020 -->|2| N_SCP0048
  N_SCP0020 -->|1| N_SCP0051
  N_SCP0020 -->|2| N_SCP0057
  N_SCP0020 -->|1| N_SCP0111
  N_SCP0020 -->|1| N_SCP0123
  N_SCP0021 -->|1| N_SCP0015
  N_SCP0021 -->|1| N_SCP0020
  N_SCP0021 -->|1| N_SCP0042
  N_SCP0022 -->|2| N_SCP0015
  N_SCP0022 -->|1| N_SCP0111
  N_SCP0022 -->|1| N_SCP0113
  N_SCP0023 -->|1| N_SCP0013
  N_SCP0023 -->|1| N_SCP0015
  N_SCP0023 -->|1| N_SCP0027
  N_SCP0023 -->|1| N_SCP0029
  N_SCP0023 -->|1| N_SCP0048
  N_SCP0023 -->|1| N_SCP0051
  N_SCP0023 -->|1| N_SCP0057
  N_SCP0024 -->|1| N_SCP0013
  N_SCP0024 -->|1| N_SCP0015
  N_SCP0024 -->|1| N_SCP0029
  N_SCP0024 -->|1| N_SCP0057
  N_SCP0024 -->|1| N_SCP0061
  N_SCP0026 -->|1| N_SCP0006
  N_SCP0026 -->|1| N_SCP0008
  N_SCP0026 -->|1| N_SCP0009
  N_SCP0026 -->|1| N_SCP0012
  N_SCP0026 -->|1| N_SCP0013
  N_SCP0026 -->|1| N_SCP0015
  N_SCP0026 -->|1| N_SCP0017
  N_SCP0026 -->|1| N_SCP0020
  N_SCP0026 -->|1| N_SCP0022
  N_SCP0026 -->|1| N_SCP0027
  N_SCP0026 -->|1| N_SCP0029
  N_SCP0026 -->|1| N_SCP0030
  N_SCP0026 -->|1| N_SCP0031
  N_SCP0026 -->|1| N_SCP0038
  N_SCP0026 -->|1| N_SCP0042
  N_SCP0026 -->|1| N_SCP0044
  N_SCP0026 -->|1| N_SCP0045
  N_SCP0026 -->|1| N_SCP0048
  N_SCP0026 -->|1| N_SCP0051
  N_SCP0026 -->|1| N_SCP0055
  N_SCP0026 -->|1| N_SCP0057
  N_SCP0026 -->|1| N_SCP0058
  N_SCP0026 -->|1| N_SCP0063
  N_SCP0026 -->|1| N_SCP0064
  N_SCP0026 -->|1| N_SCP0065
  N_SCP0026 -->|1| N_SCP0070
  N_SCP0026 -->|1| N_SCP0079
  N_SCP0026 -->|1| N_SCP0081
  N_SCP0026 -->|1| N_SCP0083
  N_SCP0026 -->|1| N_SCP0085
  N_SCP0026 -->|1| N_SCP0091
  N_SCP0026 -->|1| N_SCP0092
  N_SCP0026 -->|1| N_SCP0093
  N_SCP0026 -->|1| N_SCP0094
  N_SCP0026 -->|1| N_SCP0099
  N_SCP0026 -->|1| N_SCP0100
  N_SCP0026 -->|1| N_SCP0101
  N_SCP0026 -->|1| N_SCP0110
  N_SCP0026 -->|1| N_SCP0111
  N_SCP0026 -->|1| N_SCP0113
  N_SCP0026 -->|1| N_SCP0116
  N_SCP0026 -->|1| N_SCP0123
  N_SCP0026 -->|1| N_SCP0125
  N_SCP0026 -->|1| N_SCP0130
  N_SCP0026 -->|1| N_SCP0132
  N_SCP0026 -->|1| N_SCP0133
  N_SCP0028 -->|1| N_SCP0009
  N_SCP0028 -->|1| N_SCP0010
  N_SCP0028 -->|1| N_SCP0015
  N_SCP0029 -->|1| N_SCP0011
  N_SCP0029 -->|2| N_SCP0013
  N_SCP0029 -->|2| N_SCP0015
  N_SCP0029 -->|2| N_SCP0024
  N_SCP0029 -->|1| N_SCP0027
  N_SCP0029 -->|1| N_SCP0054
  N_SCP0029 -->|2| N_SCP0057
  N_SCP0029 -->|1| N_SCP0060
  N_SCP0029 -->|1| N_SCP0061
  N_SCP0029 -->|1| N_SCP0079
  N_SCP0029 -->|1| N_SCP0099
  N_SCP0029 -->|1| N_SCP0125
  N_SCP0030 -->|1| N_SCP0010
  N_SCP0030 -->|1| N_SCP0015
  N_SCP0030 -->|1| N_SCP0025
  N_SCP0030 -->|1| N_SCP0123
  N_SCP0033 -->|1| N_SCP0010
  N_SCP0033 -->|1| N_SCP0059
  N_SCP0035 -->|1| N_SCP0015
  N_SCP0035 -->|1| N_SCP0036
  N_SCP0036 -->|1| N_SCP0015
  N_SCP0037 -->|1| N_SCP0015
  N_SCP0037 -->|1| N_SCP0083
  N_SCP0037 -->|1| N_SCP0095
  N_SCP0037 -->|1| N_SCP0123
  N_SCP0040 -->|1| N_SCP0015
  N_SCP0041 -->|1| N_SCP0015
  N_SCP0041 -->|1| N_SCP0040
  N_SCP0042 -->|1| N_SCP0013
  N_SCP0042 -->|2| N_SCP0020
  N_SCP0042 -->|1| N_SCP0027
  N_SCP0042 -->|1| N_SCP0029
  N_SCP0042 -->|1| N_SCP0040
  N_SCP0042 -->|1| N_SCP0048
  N_SCP0042 -->|1| N_SCP0057
  N_SCP0042 -->|1| N_SCP0123
  N_SCP0046 -->|1| N_SCP0015
  N_SCP0046 -->|1| N_SCP0099
  N_SCP0046 -->|1| N_SCP0123
  N_SCP0051 -->|1| N_SCP0065
  N_SCP0058 -->|1| N_SCP0009
  N_SCP0058 -->|1| N_SCP0010
  N_SCP0058 -->|1| N_SCP0015
  N_SCP0058 -->|1| N_SCP0025
  N_SCP0058 -->|1| N_SCP0059
  N_SCP0058 -->|1| N_SCP0062
  N_SCP0060 -->|1| N_SCP0011
  N_SCP0060 -->|2| N_SCP0013
  N_SCP0060 -->|2| N_SCP0015
  N_SCP0060 -->|2| N_SCP0024
  N_SCP0060 -->|1| N_SCP0027
  N_SCP0060 -->|2| N_SCP0029
  N_SCP0060 -->|1| N_SCP0054
  N_SCP0060 -->|2| N_SCP0057
  N_SCP0060 -->|1| N_SCP0061
  N_SCP0060 -->|1| N_SCP0079
  N_SCP0060 -->|1| N_SCP0099
  N_SCP0060 -->|1| N_SCP0125
  N_SCP0061 -->|1| N_SCP0013
  N_SCP0061 -->|1| N_SCP0015
  N_SCP0061 -->|1| N_SCP0024
  N_SCP0061 -->|1| N_SCP0029
  N_SCP0061 -->|1| N_SCP0057
  N_SCP0065 -->|1| N_SCP0051
  N_SCP0069 -->|1| N_SCP0011
  N_SCP0069 -->|2| N_SCP0013
  N_SCP0069 -->|2| N_SCP0015
  N_SCP0069 -->|2| N_SCP0024
  N_SCP0069 -->|1| N_SCP0027
  N_SCP0069 -->|2| N_SCP0029
  N_SCP0069 -->|1| N_SCP0054
  N_SCP0069 -->|2| N_SCP0057
  N_SCP0069 -->|1| N_SCP0060
  N_SCP0069 -->|1| N_SCP0061
  N_SCP0069 -->|1| N_SCP0079
  N_SCP0069 -->|1| N_SCP0099
  N_SCP0069 -->|1| N_SCP0125
  N_SCP0075 -->|1| N_SCP0090
  N_SCP0080 -->|1| N_SCP0006
  N_SCP0080 -->|1| N_SCP0008
  N_SCP0080 -->|1| N_SCP0009
  N_SCP0080 -->|1| N_SCP0012
  N_SCP0080 -->|1| N_SCP0013
  N_SCP0080 -->|1| N_SCP0015
  N_SCP0080 -->|1| N_SCP0017
  N_SCP0080 -->|1| N_SCP0020
  N_SCP0080 -->|1| N_SCP0022
  N_SCP0080 -->|1| N_SCP0026
  N_SCP0080 -->|1| N_SCP0027
  N_SCP0080 -->|1| N_SCP0029
  N_SCP0080 -->|1| N_SCP0030
  N_SCP0080 -->|1| N_SCP0031
  N_SCP0080 -->|1| N_SCP0038
  N_SCP0080 -->|1| N_SCP0042
  N_SCP0080 -->|1| N_SCP0044
  N_SCP0080 -->|1| N_SCP0045
  N_SCP0080 -->|1| N_SCP0048
  N_SCP0080 -->|1| N_SCP0051
  N_SCP0080 -->|1| N_SCP0055
  N_SCP0080 -->|1| N_SCP0057
  N_SCP0080 -->|1| N_SCP0058
  N_SCP0080 -->|1| N_SCP0063
  N_SCP0080 -->|1| N_SCP0064
  N_SCP0080 -->|1| N_SCP0065
  N_SCP0080 -->|1| N_SCP0070
  N_SCP0080 -->|1| N_SCP0079
  N_SCP0080 -->|1| N_SCP0081
  N_SCP0080 -->|1| N_SCP0083
  N_SCP0080 -->|1| N_SCP0085
  N_SCP0080 -->|1| N_SCP0091
  N_SCP0080 -->|1| N_SCP0092
  N_SCP0080 -->|1| N_SCP0093
  N_SCP0080 -->|1| N_SCP0094
  N_SCP0080 -->|1| N_SCP0099
  N_SCP0080 -->|1| N_SCP0100
  N_SCP0080 -->|1| N_SCP0101
  N_SCP0080 -->|1| N_SCP0110
  N_SCP0080 -->|1| N_SCP0111
  N_SCP0080 -->|1| N_SCP0113
  N_SCP0080 -->|1| N_SCP0116
  N_SCP0080 -->|1| N_SCP0123
  N_SCP0080 -->|1| N_SCP0125
  N_SCP0080 -->|1| N_SCP0130
  N_SCP0080 -->|1| N_SCP0132
  N_SCP0080 -->|1| N_SCP0133
  N_SCP0083 -->|3| N_SCP0015
  N_SCP0084 -->|1| N_SCP0085
  N_SCP0084 -->|1| N_SCP0093
  N_SCP0084 -->|1| N_SCP0101
  N_SCP0084 -->|1| N_SCP0113
  N_SCP0090 -->|1| N_SCP0075
  N_SCP0096 -->|1| N_SCP0015
  N_SCP0097 -->|1| N_SCP0111
  N_SCP0097 -->|1| N_SCP0113
  N_SCP0097 -->|1| N_SCP0123
  N_SCP0098 -->|2| N_SCP0015
  N_SCP0104 -->|1| N_SCP0015
  N_SCP0104 -->|2| N_SCP0105
  N_SCP0104 -->|1| N_SCP0107
  N_SCP0104 -->|2| N_SCP0108
  N_SCP0105 -->|1| N_SCP0104
  N_SCP0105 -->|1| N_SCP0108
  N_SCP0106 -->|1| N_SCP0104
  N_SCP0106 -->|1| N_SCP0105
  N_SCP0106 -->|1| N_SCP0108
  N_SCP0110 -->|1| N_SCP0006
  N_SCP0110 -->|2| N_SCP0015
  N_SCP0111 -->|1| N_SCP0113
  N_SCP0114 -->|1| N_SCP0039
  N_SCP0114 -->|2| N_SCP0104
  N_SCP0114 -->|1| N_SCP0105
  N_SCP0114 -->|1| N_SCP0106
  N_SCP0114 -->|1| N_SCP0107
  N_SCP0114 -->|1| N_SCP0108
  N_SCP0114 -->|1| N_SCP0120
  N_SCP0114 -->|1| N_SCP0121
  N_SCP0114 -->|1| N_SCP0122
  N_SCP0114 -->|1| N_SCP0123
  N_SCP0114 -->|1| N_SCP0124
  N_SCP0114 -->|1| N_SCP0126
  N_SCP0115 -->|1| N_SCP0113
  N_SCP0120 -->|1| N_SCP0006
  N_SCP0120 -->|1| N_SCP0020
  N_SCP0120 -->|1| N_SCP0123
  N_SCP0120 -->|1| N_SCP0125
  N_SCP0120 -->|1| N_SCP0126
  N_SCP0121 -->|1| N_SCP0030
  N_SCP0121 -->|1| N_SCP0039
  N_SCP0121 -->|1| N_SCP0120
  N_SCP0121 -->|1| N_SCP0122
  N_SCP0121 -->|2| N_SCP0123
  N_SCP0121 -->|2| N_SCP0124
  N_SCP0121 -->|2| N_SCP0126
  N_SCP0121 -->|1| N_SCP0127
  N_SCP0121 -->|1| N_SCP0128
  N_SCP0121 -->|1| N_SCP0129
  N_SCP0121 -->|1| N_SCP0130
  N_SCP0121 -->|1| N_SCP0131
  N_SCP0121 -->|1| N_SCP0132
  N_SCP0121 -->|1| N_SCP0133
  N_SCP0122 -->|1| N_SCP0124
  N_SCP0123 -->|2| N_SCP0009
  N_SCP0123 -->|2| N_SCP0010
  N_SCP0123 -->|1| N_SCP0011
  N_SCP0123 -->|2| N_SCP0013
  N_SCP0123 -->|5| N_SCP0015
  N_SCP0123 -->|1| N_SCP0020
  N_SCP0123 -->|2| N_SCP0024
  N_SCP0123 -->|1| N_SCP0025
  N_SCP0123 -->|1| N_SCP0027
  N_SCP0123 -->|2| N_SCP0029
  N_SCP0123 -->|1| N_SCP0042
  N_SCP0123 -->|2| N_SCP0045
  N_SCP0123 -->|1| N_SCP0054
  N_SCP0123 -->|2| N_SCP0055
  N_SCP0123 -->|2| N_SCP0057
  N_SCP0123 -->|2| N_SCP0058
  N_SCP0123 -->|2| N_SCP0059
  N_SCP0123 -->|1| N_SCP0060
  N_SCP0123 -->|1| N_SCP0061
  N_SCP0123 -->|1| N_SCP0062
  N_SCP0123 -->|1| N_SCP0067
  N_SCP0123 -->|1| N_SCP0069
  N_SCP0123 -->|2| N_SCP0079
  N_SCP0123 -->|1| N_SCP0099
  N_SCP0123 -->|2| N_SCP0124
  N_SCP0123 -->|1| N_SCP0125
  N_SCP0130 -->|1| N_SCP0030
  N_SCP0130 -->|1| N_SCP0127
  N_SCP0130 -->|1| N_SCP0128
  N_SCP0130 -->|1| N_SCP0129
  N_SCP0130 -->|1| N_SCP0131
```

| 쓰는 화면 | 읽는 화면 | 공유 SCP 표 |
|---|---|---|
| SCP0005 | SCP0007 | SCP_MST_DISTRIBUTION_ROUTE |
| SCP0005 | SCP0015 | SCP_MST_DISTRIBUTION_ROUTE |
| SCP0005 | SCP0030 | SCP_MST_DISTRIBUTION_ROUTE |
| SCP0005 | SCP0083 | SCP_MST_DISTRIBUTION_ROUTE |
| SCP0005 | SCP0102 | SCP_MST_DISTRIBUTION_ROUTE |
| SCP0005 | SCP0123 | SCP_MST_DISTRIBUTION_ROUTE |
| SCP0007 | SCP0010 | SCP_MST_BOD, SCP_MST_BOD_ITEM |
| SCP0007 | SCP0015 | SCP_MST_BOD_ITEM |
| SCP0007 | SCP0025 | SCP_MST_BOD, SCP_MST_BOD_ITEM |
| SCP0007 | SCP0028 | SCP_MST_BOD |
| SCP0007 | SCP0030 | SCP_MST_BOD, SCP_MST_BOD_ITEM |
| SCP0007 | SCP0083 | SCP_MST_BOD |
| SCP0007 | SCP0099 | SCP_MST_BOD |
| SCP0007 | SCP0102 | SCP_MST_BOD |
| SCP0007 | SCP0123 | SCP_MST_BOD_ITEM |
| SCP0009 | SCP0010 | SCP_ANL_SHIPMENT_PLAN_FIX |
| SCP0009 | SCP0015 | SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_FIX |
| SCP0009 | SCP0025 | SCP_ANL_SHIPMENT_PLAN_FIX |
| SCP0009 | SCP0045 | SCP_ANL_SHIPMENT_PLAN_FG |
| SCP0009 | SCP0055 | SCP_ANL_SHIPMENT_PLAN_FG |
| SCP0009 | SCP0058 | SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_FIX |
| SCP0009 | SCP0059 | SCP_ANL_SHIPMENT_PLAN_FIX |
| SCP0009 | SCP0062 | SCP_ANL_SHIPMENT_PLAN_FIX |
| SCP0009 | SCP0079 | SCP_ANL_SHIPMENT_PLAN_FG |
| SCP0010 | SCP0009 | SCP_ANL_SHIPMENT_PLAN_FIX |
| SCP0010 | SCP0015 | SCP_ANL_SHIPMENT_PLAN_FIX, SCP_ANL_SHIPMENT_PLAN_SEMI |
| SCP0010 | SCP0025 | SCP_ANL_SHIPMENT_PLAN_FIX |
| SCP0010 | SCP0045 | SCP_ANL_SHIPMENT_PLAN_SEMI |
| SCP0010 | SCP0055 | SCP_ANL_SHIPMENT_PLAN_SEMI |
| SCP0010 | SCP0058 | SCP_ANL_SHIPMENT_PLAN_FIX |
| SCP0010 | SCP0059 | SCP_ANL_SHIPMENT_PLAN_FIX, SCP_ANL_SHIPMENT_PLAN_SEMI |
| SCP0010 | SCP0062 | SCP_ANL_SHIPMENT_PLAN_FIX |
| SCP0011 | SCP0013 | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0011 | SCP0015 | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0011 | SCP0024 | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0011 | SCP0027 | SCP_ANL_PRODUCTION_PLAN |
| SCP0011 | SCP0029 | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0011 | SCP0054 | SCP_ANL_PRODUCTION_PLAN |
| SCP0011 | SCP0057 | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0011 | SCP0060 | SCP_ANL_PRODUCTION_PLAN |
| SCP0011 | SCP0061 | SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0011 | SCP0079 | SCP_ANL_PRODUCTION_PLAN |
| SCP0011 | SCP0099 | SCP_ANL_PRODUCTION_PLAN |
| SCP0011 | SCP0125 | SCP_ANL_PRODUCTION_PLAN |
| SCP0013 | SCP0015 | SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0013 | SCP0024 | SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0013 | SCP0029 | SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0013 | SCP0057 | SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0013 | SCP0061 | SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0015 | SCP0009 | SCP_ANL_PROBLEM_REPORT_DESC, SCP_ANL_PROBLEM_REPORT_PEGGING, SCP_ANL_SHIPMENT_PLAN_FG |
| SCP0015 | SCP0010 | SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_PLN_PLANT_ONHAND |
| SCP0015 | SCP0011 | SCP_ANL_PRODUCTION_PLAN |
| SCP0015 | SCP0012 | SCP_ANL_PSI_PRODUCTION, SCP_PLN_PLANT_ONHAND |
| SCP0015 | SCP0013 | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_TACT_TIME, SCP_ANL_WORKING_TIME, SCP_MST_TACT_TIME |
| SCP0015 | SCP0014 | SCP_ANL_PROBLEM_REPORT_DEMAND, SCP_ANL_PROBLEM_REPORT_DESC, SCP_ANL_PROBLEM_REPORT_PEGGING |
| SCP0015 | SCP0016 | SCP_ANL_SHIPMENT_PLAN_FG_C |
| SCP0015 | SCP0017 | SCP_ANL_PRODUCTION_PLAN_C |
| SCP0015 | SCP0018 | SCP_ANL_SHIPMENT_PLAN_SEMI_C |
| SCP0015 | SCP0019 | SCP_MST_WORKING_TIME |
| SCP0015 | SCP0020 | SCP_MST_TACT_TIME, SCP_MST_TACT_TIME_EXCEPT |
| SCP0015 | SCP0021 | SCP_MST_LOSS_TIME_EXCEPT |
| SCP0015 | SCP0024 | SCP_ANL_PRODUCTION_PLAN |
| SCP0015 | SCP0027 | SCP_ANL_PRODUCTION_PLAN, SCP_MST_TACT_TIME |
| SCP0015 | SCP0029 | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_TACT_TIME, SCP_ANL_WORKING_TIME, SCP_MST_TACT_TIME |
| SCP0015 | SCP0031 | SCP_ANL_PSI_GLOBAL, SCP_ANL_TACT_TIME, SCP_ANL_WORKING_TIME |
| SCP0015 | SCP0034 | SCP_PLN_PLANT_ONHAND |
| SCP0015 | SCP0038 | SCP_ANL_PSI_GLOBAL_SMALL, SCP_ANL_TACT_TIME, SCP_ANL_WORKING_TIME |
| SCP0015 | SCP0040 | SCP_MST_TACT_TIME |
| SCP0015 | SCP0042 | SCP_MST_TACT_TIME, SCP_MST_TACT_TIME_EXCEPT |
| SCP0015 | SCP0044 | SCP_ANL_PSI_GLOBAL_ESS, SCP_ANL_TACT_TIME, SCP_ANL_WORKING_TIME |
| SCP0015 | SCP0045 | SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_SEMI |
| SCP0015 | SCP0048 | SCP_MST_TACT_TIME |
| SCP0015 | SCP0054 | SCP_ANL_PRODUCTION_PLAN |
| SCP0015 | SCP0055 | SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_SEMI |
| SCP0015 | SCP0057 | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_TACT_TIME, SCP_ANL_WORKING_TIME, SCP_MST_TACT_TIME |
| SCP0015 | SCP0058 | SCP_ANL_PROBLEM_REPORT_DESC, SCP_ANL_PROBLEM_REPORT_PEGGING, SCP_ANL_SHIPMENT_PLAN_FG |
| SCP0015 | SCP0059 | SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_PLN_PLANT_ONHAND |
| SCP0015 | SCP0060 | SCP_ANL_PRODUCTION_PLAN |
| SCP0015 | SCP0063 | SCP_ANL_PSI_PRODUCTION, SCP_PLN_PLANT_ONHAND |
| SCP0015 | SCP0064 | SCP_ANL_PSI_GLOBAL, SCP_ANL_TACT_TIME, SCP_ANL_WORKING_TIME |
| SCP0015 | SCP0070 | SCP_ANL_PSI_GLOBAL, SCP_ANL_PSI_GLOBAL_SMALL |
| SCP0015 | SCP0071 | SCP_ANL_CAPA_BALANCE_REPORT_SMALL |
| SCP0015 | SCP0072 | SCP_ANL_CAPA_BALANCE_REPORT_ESS |
| SCP0015 | SCP0073 | SCP_ANL_CAPA_BALANCE_REPORT_EE |
| SCP0015 | SCP0074 | SCP_ANL_CAPA_BALANCE_REPORT_SMALL, SCP_ANL_SUPPLY_PSI_REPORT_ESS |
| SCP0015 | SCP0079 | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PSI_GLOBAL, SCP_ANL_SHIPMENT_PLAN_FG |
| SCP0015 | SCP0081 | SCP_ANL_PRODUCTION_PLAN_C, SCP_ANL_PRODUCTION_PLAN_N |
| SCP0015 | SCP0083 | SCP_ANL_PSI_GLOBAL |
| SCP0015 | SCP0093 | SCP_RPT_DIO_TREND_MM |
| SCP0015 | SCP0094 | SCP_ANL_PSI_GLOBAL, SCP_ANL_TACT_TIME, SCP_ANL_WORKING_TIME |
| SCP0015 | SCP0099 | SCP_ANL_PRODUCTION_PLAN |
| SCP0015 | SCP0100 | SCP_RPT_GLOBAL_PSI_MD_DETAIL_MM, SCP_RPT_GLOBAL_PSI_MD_DETAIL_WW, SCP_RPT_GLOBAL_PSI_MD_MM, SCP_RPT_GLOBAL_PSI_MD_WW |
| SCP0015 | SCP0104 | SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_CUTF, SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF, SCP_MST_CAPA_VERSION |
| SCP0015 | SCP0105 | SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF |
| SCP0015 | SCP0107 | SCP_MST_CAPA_VERSION |
| SCP0015 | SCP0112 | SCP_ANL_CELL_TRAY_SIMULATION_WEEKLY |
| SCP0015 | SCP0123 | SCP_ANL_TACT_TIME, SCP_MST_TACT_TIME |
| SCP0015 | SCP0125 | SCP_ANL_PRODUCTION_PLAN |
| SCP0020 | SCP0013 | SCP_MST_TACT_TIME, SCP_MST_TACT_TIME_OSP |
| SCP0020 | SCP0015 | SCP_MST_TACT_TIME_EXCEPT_OSP, SCP_MST_TACT_TIME_OSP |
| SCP0020 | SCP0027 | SCP_MST_TACT_TIME, SCP_MST_TACT_TIME_OSP |
| SCP0020 | SCP0029 | SCP_MST_TACT_TIME, SCP_MST_TACT_TIME_OSP |
| SCP0020 | SCP0040 | SCP_MST_TACT_TIME |
| SCP0020 | SCP0042 | SCP_MST_TACT_TIME, SCP_MST_TACT_TIME_EXCEPT |
| SCP0020 | SCP0048 | SCP_MST_TACT_TIME, SCP_MST_TACT_TIME_OSP |
| SCP0020 | SCP0051 | SCP_MST_TACT_TIME_OSP |
| SCP0020 | SCP0057 | SCP_MST_TACT_TIME, SCP_MST_TACT_TIME_OSP |
| SCP0020 | SCP0111 | SCP_MST_TACT_TIME_OSP |
| SCP0020 | SCP0123 | SCP_MST_TACT_TIME |
| SCP0021 | SCP0015 | SCP_MST_LOSS_TIME |
| SCP0021 | SCP0020 | SCP_MST_LOSS_TIME |
| SCP0021 | SCP0042 | SCP_MST_LOSS_TIME |
| SCP0022 | SCP0015 | SCP_MST_FORMATION, SCP_MST_FORMATION_EXCEPT |
| SCP0022 | SCP0111 | SCP_MST_FORMATION |
| SCP0022 | SCP0113 | SCP_MST_FORMATION |
| SCP0023 | SCP0013 | SCP_MST_OUTSOURCING_CAPA |
| SCP0023 | SCP0015 | SCP_MST_OUTSOURCING_CAPA |
| SCP0023 | SCP0027 | SCP_MST_OUTSOURCING_CAPA |
| SCP0023 | SCP0029 | SCP_MST_OUTSOURCING_CAPA |
| SCP0023 | SCP0048 | SCP_MST_OUTSOURCING_CAPA |
| SCP0023 | SCP0051 | SCP_MST_OUTSOURCING_CAPA |
| SCP0023 | SCP0057 | SCP_MST_OUTSOURCING_CAPA |
| SCP0024 | SCP0013 | SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0024 | SCP0015 | SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0024 | SCP0029 | SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0024 | SCP0057 | SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0024 | SCP0061 | SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0026 | SCP0006 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0008 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0009 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0012 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0013 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0015 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0017 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0020 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0022 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0027 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0029 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0030 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0031 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0038 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0042 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0044 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0045 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0048 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0051 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0055 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0057 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0058 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0063 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0064 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0065 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0070 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0079 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0081 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0083 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0085 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0091 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0092 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0093 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0094 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0099 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0100 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0101 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0110 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0111 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0113 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0116 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0123 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0125 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0130 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0132 | SCP_MST_FINAL_ITEM |
| SCP0026 | SCP0133 | SCP_MST_FINAL_ITEM |
| SCP0028 | SCP0009 | SCP_MST_SHIPMENT_LOT_SIZE |
| SCP0028 | SCP0010 | SCP_MST_SHIPMENT_LOT_SIZE |
| SCP0028 | SCP0015 | SCP_MST_SHIPMENT_LOT_SIZE |
| SCP0029 | SCP0011 | SCP_ANL_PRODUCTION_PLAN |
| SCP0029 | SCP0013 | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0029 | SCP0015 | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0029 | SCP0024 | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0029 | SCP0027 | SCP_ANL_PRODUCTION_PLAN |
| SCP0029 | SCP0054 | SCP_ANL_PRODUCTION_PLAN |
| SCP0029 | SCP0057 | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0029 | SCP0060 | SCP_ANL_PRODUCTION_PLAN |
| SCP0029 | SCP0061 | SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0029 | SCP0079 | SCP_ANL_PRODUCTION_PLAN |
| SCP0029 | SCP0099 | SCP_ANL_PRODUCTION_PLAN |
| SCP0029 | SCP0125 | SCP_ANL_PRODUCTION_PLAN |
| SCP0030 | SCP0010 | SCP_MST_BOD_ITEM |
| SCP0030 | SCP0015 | SCP_MST_BOD_ITEM |
| SCP0030 | SCP0025 | SCP_MST_BOD_ITEM |
| SCP0030 | SCP0123 | SCP_MST_BOD_ITEM |
| SCP0033 | SCP0010 | SCP_MST_SHIPMENT_SEMI_DEPT_DAY |
| SCP0033 | SCP0059 | SCP_MST_SHIPMENT_SEMI_DEPT_DAY |
| SCP0035 | SCP0015 | SCP_MST_JIG |
| SCP0035 | SCP0036 | SCP_MST_JIG |
| SCP0036 | SCP0015 | SCP_MST_JIG_ITEM |
| SCP0037 | SCP0015 | SCP_MST_OPERATION_LT |
| SCP0037 | SCP0083 | SCP_MST_OPERATION_LT |
| SCP0037 | SCP0095 | SCP_MST_OPERATION_LT |
| SCP0037 | SCP0123 | SCP_MST_OPERATION_LT |
| SCP0040 | SCP0015 | SCP_MST_CHAR_CAPA |
| SCP0041 | SCP0015 | SCP_MST_CHAR_CAPA |
| SCP0041 | SCP0040 | SCP_MST_CHAR_CAPA |
| SCP0042 | SCP0013 | SCP_MST_TACT_TIME |
| SCP0042 | SCP0020 | SCP_MST_TACT_TIME, SCP_MST_TACT_TIME_EXCEPT |
| SCP0042 | SCP0027 | SCP_MST_TACT_TIME |
| SCP0042 | SCP0029 | SCP_MST_TACT_TIME |
| SCP0042 | SCP0040 | SCP_MST_TACT_TIME |
| SCP0042 | SCP0048 | SCP_MST_TACT_TIME |
| SCP0042 | SCP0057 | SCP_MST_TACT_TIME |
| SCP0042 | SCP0123 | SCP_MST_TACT_TIME |
| SCP0046 | SCP0015 | SCP_MST_MODEL_ALLOCATION |
| SCP0046 | SCP0099 | SCP_MST_MODEL_ALLOCATION |
| SCP0046 | SCP0123 | SCP_MST_MODEL_ALLOCATION |
| SCP0051 | SCP0065 | SCP_ANL_PRODUCTION_PLAN_TARGET |
| SCP0058 | SCP0009 | SCP_ANL_SHIPMENT_PLAN_FIX |
| SCP0058 | SCP0010 | SCP_ANL_SHIPMENT_PLAN_FIX |
| SCP0058 | SCP0015 | SCP_ANL_SHIPMENT_PLAN_FIX |
| SCP0058 | SCP0025 | SCP_ANL_SHIPMENT_PLAN_FIX |
| SCP0058 | SCP0059 | SCP_ANL_SHIPMENT_PLAN_FIX |
| SCP0058 | SCP0062 | SCP_ANL_SHIPMENT_PLAN_FIX |
| SCP0060 | SCP0011 | SCP_ANL_PRODUCTION_PLAN |
| SCP0060 | SCP0013 | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0060 | SCP0015 | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0060 | SCP0024 | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0060 | SCP0027 | SCP_ANL_PRODUCTION_PLAN |
| SCP0060 | SCP0029 | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0060 | SCP0054 | SCP_ANL_PRODUCTION_PLAN |
| SCP0060 | SCP0057 | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0060 | SCP0061 | SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0060 | SCP0079 | SCP_ANL_PRODUCTION_PLAN |
| SCP0060 | SCP0099 | SCP_ANL_PRODUCTION_PLAN |
| SCP0060 | SCP0125 | SCP_ANL_PRODUCTION_PLAN |
| SCP0061 | SCP0013 | SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0061 | SCP0015 | SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0061 | SCP0024 | SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0061 | SCP0029 | SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0061 | SCP0057 | SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0065 | SCP0051 | SCP_ANL_PRODUCTION_PLAN_TARGET |
| SCP0069 | SCP0011 | SCP_ANL_PRODUCTION_PLAN |
| SCP0069 | SCP0013 | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0069 | SCP0015 | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0069 | SCP0024 | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0069 | SCP0027 | SCP_ANL_PRODUCTION_PLAN |
| SCP0069 | SCP0029 | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0069 | SCP0054 | SCP_ANL_PRODUCTION_PLAN |
| SCP0069 | SCP0057 | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0069 | SCP0060 | SCP_ANL_PRODUCTION_PLAN |
| SCP0069 | SCP0061 | SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0069 | SCP0079 | SCP_ANL_PRODUCTION_PLAN |
| SCP0069 | SCP0099 | SCP_ANL_PRODUCTION_PLAN |
| SCP0069 | SCP0125 | SCP_ANL_PRODUCTION_PLAN |
| SCP0075 | SCP0090 | SCP_ANL_ALLO_TARGET |
| SCP0080 | SCP0006 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0008 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0009 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0012 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0013 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0015 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0017 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0020 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0022 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0026 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0027 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0029 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0030 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0031 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0038 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0042 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0044 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0045 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0048 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0051 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0055 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0057 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0058 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0063 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0064 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0065 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0070 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0079 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0081 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0083 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0085 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0091 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0092 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0093 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0094 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0099 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0100 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0101 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0110 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0111 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0113 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0116 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0123 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0125 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0130 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0132 | SCP_MST_FINAL_ITEM |
| SCP0080 | SCP0133 | SCP_MST_FINAL_ITEM |
| SCP0083 | SCP0015 | SCP_ANL_DIO_CYCLE_INVENTORY, SCP_ANL_DIO_REPORT, SCP_ANL_DIO_REPORT_VERSION |
| SCP0084 | SCP0085 | SCP_ANL_LONG_TERM_STOCK |
| SCP0084 | SCP0093 | SCP_ANL_LONG_TERM_STOCK |
| SCP0084 | SCP0101 | SCP_ANL_LONG_TERM_STOCK |
| SCP0084 | SCP0113 | SCP_ANL_LONG_TERM_STOCK |
| SCP0090 | SCP0075 | SCP_ANL_ALLO_TARGET |
| SCP0096 | SCP0015 | SCP_MST_SHIPMENT_WORKING_DAY_OSP |
| SCP0097 | SCP0111 | SCP_MST_BOM_ELEC |
| SCP0097 | SCP0113 | SCP_MST_BOM_ELEC |
| SCP0097 | SCP0123 | SCP_MST_BOM_ELEC |
| SCP0098 | SCP0015 | SCP_MST_CAPA, SCP_MST_CAPA_WORK |
| SCP0104 | SCP0015 | SCP_MST_CAPA_LINE_SOP |
| SCP0104 | SCP0105 | SCP_MST_CAPA_LINE_MDL, SCP_MST_CAPA_LINE_SOP |
| SCP0104 | SCP0107 | SCP_MST_CAPA_VERSION |
| SCP0104 | SCP0108 | SCP_MST_CAPA_LINE_ASSIGN, SCP_MST_CAPA_LOSS_PLAN_MDL |
| SCP0105 | SCP0104 | SCP_MST_CAPA_SPEED_PLAN |
| SCP0105 | SCP0108 | SCP_MST_CAPA_LOSS_PLAN_MDL |
| SCP0106 | SCP0104 | SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF |
| SCP0106 | SCP0105 | SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF |
| SCP0106 | SCP0108 | SCP_MST_CAPA_LOSS_PLAN_MDL |
| SCP0110 | SCP0006 | SCP_MST_ITEM_GROUP_DETAIL |
| SCP0110 | SCP0015 | SCP_MST_ITEM_GROUP, SCP_MST_ITEM_GROUP_DETAIL |
| SCP0111 | SCP0113 | SCP_ANL_PSI_INTEGRATION |
| SCP0114 | SCP0039 | SCP_MST_CAPA_LINE |
| SCP0114 | SCP0104 | SCP_MST_CAPA_ELTR_LINE, SCP_MST_CAPA_LINE |
| SCP0114 | SCP0105 | SCP_MST_CAPA_LINE |
| SCP0114 | SCP0106 | SCP_MST_CAPA_LINE |
| SCP0114 | SCP0107 | SCP_MST_CAPA_LINE |
| SCP0114 | SCP0108 | SCP_MST_CAPA_LINE |
| SCP0114 | SCP0120 | SCP_MST_CAPA_LINE |
| SCP0114 | SCP0121 | SCP_MST_CAPA_LINE |
| SCP0114 | SCP0122 | SCP_MST_CAPA_LINE |
| SCP0114 | SCP0123 | SCP_MST_CAPA_LINE |
| SCP0114 | SCP0124 | SCP_MST_CAPA_LINE |
| SCP0114 | SCP0126 | SCP_MST_CAPA_LINE |
| SCP0115 | SCP0113 | SCP_ANL_LGTM_PCY_INV_MGMT_PLAN |
| SCP0120 | SCP0006 | SCP_OPMZ_LOOKUP_MASTER_DETAIL |
| SCP0120 | SCP0020 | SCP_OPMZ_LOOKUP_MASTER_DETAIL |
| SCP0120 | SCP0123 | SCP_OPMZ_LOOKUP_MASTER_DETAIL |
| SCP0120 | SCP0125 | SCP_OPMZ_LOOKUP_MASTER_DETAIL |
| SCP0120 | SCP0126 | SCP_OPMZ_LOOKUP_MASTER_DETAIL |
| SCP0121 | SCP0030 | SCP_OPMZ_PLAN_GR_M |
| SCP0121 | SCP0039 | SCP_OPMZ_PLAN_GR_M |
| SCP0121 | SCP0120 | SCP_OPMZ_PLAN_GR_M |
| SCP0121 | SCP0122 | SCP_OPMZ_PLAN_GR_M |
| SCP0121 | SCP0123 | SCP_OPMZ_PLAN_GR_LINE_M, SCP_OPMZ_PLAN_GR_M |
| SCP0121 | SCP0124 | SCP_OPMZ_PLAN_GR_LINE_M, SCP_OPMZ_PLAN_GR_M |
| SCP0121 | SCP0126 | SCP_OPMZ_PLAN_GR_LINE_M, SCP_OPMZ_PLAN_GR_M |
| SCP0121 | SCP0127 | SCP_OPMZ_PLAN_GR_M |
| SCP0121 | SCP0128 | SCP_OPMZ_PLAN_GR_M |
| SCP0121 | SCP0129 | SCP_OPMZ_PLAN_GR_M |
| SCP0121 | SCP0130 | SCP_OPMZ_PLAN_GR_M |
| SCP0121 | SCP0131 | SCP_OPMZ_PLAN_GR_M |
| SCP0121 | SCP0132 | SCP_OPMZ_PLAN_GR_M |
| SCP0121 | SCP0133 | SCP_OPMZ_PLAN_GR_M |
| SCP0122 | SCP0124 | SCP_OPMZ_PLAN_GR_ACTV_M |
| SCP0123 | SCP0009 | SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_FIX |
| SCP0123 | SCP0010 | SCP_ANL_SHIPMENT_PLAN_FIX, SCP_ANL_SHIPMENT_PLAN_SEMI |
| SCP0123 | SCP0011 | SCP_ANL_PRODUCTION_PLAN |
| SCP0123 | SCP0013 | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0123 | SCP0015 | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX, SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_FIX, SCP_ANL_SHIPMENT_PLAN_SEMI |
| SCP0123 | SCP0020 | SCP_MST_TACT_TIME_EXCEPT |
| SCP0123 | SCP0024 | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0123 | SCP0025 | SCP_ANL_SHIPMENT_PLAN_FIX |
| SCP0123 | SCP0027 | SCP_ANL_PRODUCTION_PLAN |
| SCP0123 | SCP0029 | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0123 | SCP0042 | SCP_MST_TACT_TIME_EXCEPT |
| SCP0123 | SCP0045 | SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_SEMI |
| SCP0123 | SCP0054 | SCP_ANL_PRODUCTION_PLAN |
| SCP0123 | SCP0055 | SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_SEMI |
| SCP0123 | SCP0057 | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0123 | SCP0058 | SCP_ANL_SHIPMENT_PLAN_FG, SCP_ANL_SHIPMENT_PLAN_FIX |
| SCP0123 | SCP0059 | SCP_ANL_SHIPMENT_PLAN_FIX, SCP_ANL_SHIPMENT_PLAN_SEMI |
| SCP0123 | SCP0060 | SCP_ANL_PRODUCTION_PLAN |
| SCP0123 | SCP0061 | SCP_ANL_PRODUCTION_PLAN_FIX |
| SCP0123 | SCP0062 | SCP_ANL_SHIPMENT_PLAN_FIX |
| SCP0123 | SCP0067 | SCP_XLS_PSI_GLOBAL |
| SCP0123 | SCP0069 | SCP_XLS_PSI_GLOBAL_ELECTRODE |
| SCP0123 | SCP0079 | SCP_ANL_PRODUCTION_PLAN, SCP_ANL_SHIPMENT_PLAN_FG |
| SCP0123 | SCP0099 | SCP_ANL_PRODUCTION_PLAN |
| SCP0123 | SCP0124 | SCP_OPMZ_PLAN_CTRL_ACTV_M, SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M |
| SCP0123 | SCP0125 | SCP_ANL_PRODUCTION_PLAN |
| SCP0130 | SCP0030 | SCP_OPMZ_VIRTUAL_BOM |
| SCP0130 | SCP0127 | SCP_OPMZ_VIRTUAL_BOM |
| SCP0130 | SCP0128 | SCP_OPMZ_VIRTUAL_BOM |
| SCP0130 | SCP0129 | SCP_OPMZ_VIRTUAL_BOM |
| SCP0130 | SCP0131 | SCP_OPMZ_VIRTUAL_BOM |

## 5. BATCH JOB, 엔진 → 화면 데이터 연결

- 잡, 엔진 하위 SP 가 쓰는 표를 화면 SP 가 읽는 연결. 로그 표 제외. 전체 행 = scp_screen_batch_links.csv

| 표 | 도메인 | 쓰는 잡 | 쓰는 엔진 SP | 읽는 화면 |
|---|---|---|---|---|
| DM_MST_VERSION | DM | - | PR_DM_PLN_MKT_FCST_QTY_BALANCE_CREATE PR_DM_PLN_SALES_PLAN_C_QTY_BALANCE_CREATE PR_DM_PLN_VERSION_CREATE PR_SCP_PLN_INTERFACE_PLAN | SCP0015, SCP0092, SCP0099, SCP0113, SCP0125 |
| DM_PLN_CFM_MKT_DEMAND_PLAN_C | DM | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_DM_DNM_CREATE_C_WS_RTF PR_DM_PLN_MKT_FCST_C_QTY_BALANCE_CREATE PR_DM_PLN_MKT_FCST_QTY_BALANCE_CREATE PR_SCP_PLN_INTERFACE_PLAN | SCP0015 |
| DM_PLN_CFM_SELLING_PRICE_C | DM | - | PR_DM_PLN_MKT_FCST_QTY_BALANCE_CREATE PR_DM_PLN_SALES_PLAN_C_QTY_BALANCE_CREATE PR_SCM_MST_FUTURE_PRICE_CUTOFF PR_SCP_PLN_INTERFACE_PLAN | SCP0015 |
| DM_PLN_MKT_FCST | DM | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_DM_DNM_CREATE_WS_RTF PR_DM_PLN_MKT_FCST_QTY_BALANCE_CREATE PR_SCP_PLN_INTERFACE_PLAN | SCP0006, SCP0007, SCP0020, SCP0042, SCP0092 |
| DM_PLN_MKT_FCST_C | DM | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_DM_DNM_CREATE_C_WS_RTF PR_DM_PLN_MKT_FCST_C_QTY_BALANCE_CREATE PR_DM_PLN_MKT_FCST_QTY_BALANCE_CREATE PR_SCP_PLN_INTERFACE_PLAN | SCP0015, SCP0113 |
| DM_PLN_SALES_ETC_PLAN | DM | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_DM_ANL_SALES_PLAN_AMT_CREATE_LOCAL_KRW PR_DM_PLN_MKT_FCST_QTY_BALANCE_CREATE PR_DM_PLN_SALES_PLAN_C_QTY_BALANCE_CREATE PR_SCP_PLN_INTERFACE_PLAN | SCP0015 |
| DM_PLN_SALES_PLAN | DM | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_DM_ANL_SALES_PLAN_AMT_CREATE_LOCAL_KRW PR_DM_PLN_MKT_FCST_QTY_BALANCE_CREATE PR_DM_PLN_SALES_PLAN_C_QTY_BALANCE_CREATE PR_SCP_PLN_INTERFACE_PLAN | SCP0015 |
| DM_PLN_SALES_PLAN_RESULT | DM | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_DM_ANL_SALES_PLAN_AMT_CREATE_LOCAL_KRW PR_DM_PLN_MKT_FCST_QTY_BALANCE_CREATE PR_DM_PLN_SALES_PLAN_C_QTY_BALANCE_CREATE PR_SCP_PLN_INTERFACE_PLAN | SCP0031, SCP0038, SCP0044, SCP0064, SCP0094 |
| DM_PLN_SHIPMENT_REQ | DM | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_PLN_INTERFACE_PLAN PR_SSP_ANL_SHIP_REQ_FG PR_SSP_ANL_SHIP_REQ_SEMI | SCP0045 |
| HIST_SCP_ANL_PRODUCTION_PLAN | 기타 | JOB.PR_SCP_ANL_PRODUCTION_PLAN_CUT_HIST | - | SCP0011, SCP0013, SCP0029, SCP0057, SCP0060 |
| HIST_SCP_ANL_SHIPMENT_PLAN_FG | 기타 | JOB.PR_SCP_ANL_SHIPMENT_PLAN_FG_CUT_HIST | - | SCP0009, SCP0058, SCP0079 |
| SCM_ADM_LOOKUP_MASTER_DETAIL | 공통(마스터, 시스템) | JOB.PR_SCM_DNM_STOCK_OSP_V JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_ANL_CELL_TRAY_SIMULATION PR_SCP_ANL_CREATE_DATA PR_SCP_ANL_UI_EE_SEARCH_DATA_CREATE PR_SCP_PLN_INTERFACE_PLAN PR_SSP_ANL_SHIP_REQ_FG | SCP0001, SCP0006, SCP0007, SCP0008, SCP0009, SCP0010, SCP0011, SCP0012, SCP0013, SCP0014, SCP0015, SCP0017, SCP0019, SCP0020, SCP0021, SCP0024, SCP0025, SCP0027, SCP0028, SCP0029, SCP0030, SCP0031, SCP0034, SCP0037, SCP0038, SCP0039, SCP0040, SCP0041, SCP0042, SCP0044, SCP0045, SCP0047, SCP0048, SCP0051, SCP0052, SCP0053, SCP0055, SCP0056, SCP0057, SCP0058, SCP0059, SCP0060, SCP0061, SCP0062, SCP0063, SCP0064, SCP0069, SCP0070, SCP0071, SCP0072, SCP0073, SCP0074, SCP0075, SCP0077, SCP0078, SCP0079, SCP0083, SCP0084, SCP0085, SCP0091, SCP0092, SCP0094, SCP0095, SCP0096, SCP0098, SCP0099, SCP0100, SCP0101, SCP0102, SCP0104, SCP0105, SCP0106, SCP0107, SCP0108, SCP0111, SCP0112, SCP0113, SCP0115, SCP0116, SCP0120, SCP0121, SCP0122, SCP0123, SCP0124, SCP0125, SCP0126, SCP0127, SCP0128, SCP0129, SCP0130, SCP0131, SCP0132, SCP0133 |
| SCM_DNM_DELIVERY_TRACKING | 외부 연계 실적, 재고, 계획(SCM_DNM) | JOB.PR_SCM_DNM_MAT_PO | - | SCP0091, SCP0102 |
| SCM_DNM_ELTR_EQP_SPED_MMLY | 외부 연계 실적, 재고, 계획(SCM_DNM) | JOB.PR_SCP_MST_CAPA_LOSS_BASE_INIT | - | SCP0104 |
| SCM_DNM_ELTR_LOSS_LN_MMLY | 외부 연계 실적, 재고, 계획(SCM_DNM) | JOB.PR_SCP_MST_CAPA_LOSS_BASE_INIT | - | SCP0015, SCP0104 |
| SCM_DNM_EQP_SPED_MMLY | 외부 연계 실적, 재고, 계획(SCM_DNM) | JOB.PR_SCP_MST_CAPA_LOSS_BASE_INIT | - | SCP0104 |
| SCM_DNM_EXFACTORY_RESULT | 외부 연계 실적, 재고, 계획(SCM_DNM) | JOB.PR_SCM_DNM_EXFACTORY_RESULT | - | SCP0009, SCP0010, SCP0012, SCP0015, SCP0031, SCP0034, SCP0038, SCP0044, SCP0055, SCP0058, SCP0059, SCP0063, SCP0064, SCP0079, SCP0094, SCP0102 |
| SCM_DNM_FP_RELEASE_PROD_PLAN_C | 외부 연계 실적, 재고, 계획(SCM_DNM) | JOB.PR_SCM_DNM_FP_RELEASE_PROD_PLAN_C | - | SCP0015, SCP0123 |
| SCM_DNM_INTRANSIT_C | 외부 연계 실적, 재고, 계획(SCM_DNM) | JOB.PR_SCM_DNM_INTRANSIT_CO JOB.PR_SCM_DNM_STOCK_CUSTOMER_CONSIGN | - | SCM0014, SCP0015, SCP0091, SCP0125 |
| SCM_DNM_INTRANSIT_CO_DETAIL | 외부 연계 실적, 재고, 계획(SCM_DNM) | JOB.PR_SCM_DNM_INTRANSIT_CO | - | SCP0015 |
| SCM_DNM_INTRANSIT_CO_SUMMARY | 외부 연계 실적, 재고, 계획(SCM_DNM) | JOB.PR_SCM_DNM_INTRANSIT_CO | - | SCP0015 |
| SCM_DNM_INTRANSIT_V | 외부 연계 실적, 재고, 계획(SCM_DNM) | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_ANL_CREATE_DATA PR_SCP_XLS_CREATE_DATA PR_SCP_XLS_PSI_GLOBAL_ELECTRODE_BOM | SCP0015, SCP0125 |
| SCM_DNM_LOSS_LN_MMLY | 외부 연계 실적, 재고, 계획(SCM_DNM) | JOB.PR_SCP_MST_CAPA_LOSS_BASE_INIT | - | SCP0015, SCP0104 |
| SCM_DNM_LOSS_MDL_MMLY | 외부 연계 실적, 재고, 계획(SCM_DNM) | JOB.PR_SCP_MST_CAPA_LOSS_BASE_INIT | - | SCP0104 |
| SCM_DNM_MPP | 외부 연계 실적, 재고, 계획(SCM_DNM) | JOB.PR_SCM_DNM_MPP_SNAPSHOT_40 JOB.PR_SCM_DNM_MPP_SNAPSHOT_81 JOB.PR_SCM_DNM_MPP_SNAPSHOT_82 | - | SCP0056 |
| SCM_DNM_MPP_REASON | 외부 연계 실적, 재고, 계획(SCM_DNM) | JOB.PR_SCM_DNM_MPP_SNAPSHOT_40 JOB.PR_SCM_DNM_MPP_SNAPSHOT_81 JOB.PR_SCM_DNM_MPP_SNAPSHOT_82 | - | SCP0056 |
| SCM_DNM_MPP_SNAPSHOT | 외부 연계 실적, 재고, 계획(SCM_DNM) | JOB.PR_SCM_DNM_MPP_SNAPSHOT_40 JOB.PR_SCM_DNM_MPP_SNAPSHOT_81 JOB.PR_SCM_DNM_MPP_SNAPSHOT_82 | - | SCP0056 |
| SCM_DNM_STOCK | 외부 연계 실적, 재고, 계획(SCM_DNM) | JOB.PR_SCM_DNM_STOCK_OSP_V JOB.PR_SCM_DNM_STOCK_V | - | SCP0015, SCP0125 |
| SCM_DNM_STOCK_LOT_CONTROL | 외부 연계 실적, 재고, 계획(SCM_DNM) | JOB.PR_SCM_DNM_STOCK_LOT_CONTROL | - | SCP0041 |
| SCM_ITEM_LINE_ASSIGN_VER_H_SN | 기타 | JOB.PR_SCP_MST_COPY_FROM_FP(TACT_TIME,FINAL_ITEM) JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | - | SCP0049, SCP0052, SCP0201 |
| SCM_LGTM_INV_PSI_SUMMARY | 기타 | JOB.PR_SCM_LGTM_INV_ALLOCATION_START | - | SCP0113 |
| SCM_LGTM_INV_PSI_SUMMARY_GODS | 기타 | JOB.PR_SCM_LGTM_INV_ALLOCATION_START | - | SCP0113 |
| SCM_LGTM_INV_PSI_SUMMARY_RMTL | 기타 | JOB.PR_SCM_LGTM_INV_ALLOCATION_START | - | SCP0113 |
| SCM_LGTM_INV_PSI_SUMMARY_SPRD | 기타 | JOB.PR_SCM_LGTM_INV_ALLOCATION_START | - | SCP0113 |
| SCM_LINE_ASSIGN_EXCT_VER_H_SN | 기타 | JOB.PR_SCP_MST_COPY_FROM_FP(TACT_TIME,FINAL_ITEM) JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | - | SCP0049, SCP0201 |
| SCM_LOSS_REPORT_VER_H_SN | 기타 | JOB.PR_SCP_MST_COPY_FROM_FP(TACT_TIME,FINAL_ITEM) JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | - | SCP0052 |
| SCM_LOSS_VER_H_SN | 기타 | JOB.PR_SCP_MST_COPY_FROM_FP(TACT_TIME,FINAL_ITEM) JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | - | SCP0049, SCP0054, SCP0201 |
| SCM_MASTER_MANAGER_VER_H_SN | 기타 | JOB.PR_SCP_MST_COPY_FROM_FP(TACT_TIME,FINAL_ITEM) JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | - | SCP0049, SCP0054, SCP0201 |
| SCM_MASTER_VERSION_INFO_H_SN | 기타 | JOB.PR_SCP_MST_COPY_FROM_FP(TACT_TIME,FINAL_ITEM) JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | - | SCP0049, SCP0054, SCP0201 |
| SCM_MST_ALTER_BOM | 공통(마스터, 시스템) | JOB.PR_SCP_MST_ALTER_BOM_BATCH | - | SCP0053, SCP0113 |
| SCM_MST_ALTER_BOM_MODEL | 공통(마스터, 시스템) | JOB.PR_SCP_MST_ALTER_BOM_BATCH | - | SCP0053 |
| SCM_MST_BOM_SN_V | 공통(마스터, 시스템) | JOB.PR_SCP_ANL_PSI_INTEGRATION JOB.PR_SCP_ANL_PSI_INTEGRATION_81_UC | - | SCP0006, SCP0015, SCP0020, SCP0125 |
| SCM_MST_DIVISION | 공통(마스터, 시스템) | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_DM_PLN_MKT_FCST_QTY_BALANCE_CREATE PR_SCP_PLN_INTERFACE_PLAN | SCM0014, SCP0001, SCP0002, SCP0006, SCP0009, SCP0010, SCP0011, SCP0012, SCP0013, SCP0014, SCP0015, SCP0016, SCP0017, SCP0018, SCP0019, SCP0020, SCP0021, SCP0022, SCP0023, SCP0024, SCP0025, SCP0026, SCP0027, SCP0028, SCP0029, SCP0030, SCP0031, SCP0033, SCP0034, SCP0036, SCP0037, SCP0038, SCP0039, SCP0040, SCP0041, SCP0042, SCP0044, SCP0045, SCP0046, SCP0047, SCP0048, SCP0049, SCP0051, SCP0055, SCP0057, SCP0058, SCP0059, SCP0060, SCP0061, SCP0062, SCP0063, SCP0064, SCP0065, SCP0067, SCP0075, SCP0076, SCP0077, SCP0083, SCP0090, SCP0092, SCP0093, SCP0094, SCP0098, SCP0099, SCP0103, SCP0108, SCP0111, SCP0120, SCP0121, SCP0122, SCP0123, SCP0124, SCP0125, SCP0126 |
| SCM_MST_FINAL_ITEM_V | 공통(마스터, 시스템) | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | - | SCP0006, SCP0011, SCP0013, SCP0015, SCP0022, SCP0028, SCP0029, SCP0031, SCP0038, SCP0044, SCP0051, SCP0057, SCP0060, SCP0064, SCP0094, SCP0125 |
| SCM_MST_FUTURE_PRICE_C | 공통(마스터, 시스템) | - | PR_DM_PLN_MKT_FCST_QTY_BALANCE_CREATE PR_DM_PLN_SALES_PLAN_C_QTY_BALANCE_CREATE PR_SCM_MST_FUTURE_PRICE_CUTOFF PR_SCP_PLN_INTERFACE_PLAN | SCP0015, SCP0113 |
| SCM_MST_ITEM_SN | 공통(마스터, 시스템) | JOB.PR_SCP_MST_ITEM_SN_SCP_EXTRA_SPEC_UPDATE | - | SCM0014, SCP0006, SCP0008, SCP0009, SCP0010, SCP0011, SCP0012, SCP0013, SCP0015, SCP0016, SCP0017, SCP0018, SCP0020, SCP0022, SCP0023, SCP0025, SCP0026, SCP0027, SCP0028, SCP0029, SCP0030, SCP0031, SCP0033, SCP0034, SCP0036, SCP0037, SCP0038, SCP0041, SCP0042, SCP0044, SCP0045, SCP0046, SCP0048, SCP0051, SCP0053, SCP0055, SCP0057, SCP0058, SCP0059, SCP0060, SCP0061, SCP0062, SCP0063, SCP0064, SCP0065, SCP0067, SCP0070, SCP0075, SCP0079, SCP0083, SCP0084, SCP0085, SCP0090, SCP0091, SCP0092, SCP0093, SCP0094, SCP0095, SCP0097, SCP0099, SCP0100, SCP0101, SCP0103, SCP0111, SCP0113, SCP0116, SCP0125, SCP0126, SCP0127, SCP0128, SCP0129, SCP0130, SCP0131 |
| SCM_MST_PLAN | 공통(마스터, 시스템) | JOB.SCMPROD_PLAN_ID_DAILY_Creation JOB.SCMPROD_PLAN_ID_WEEKLY_Creation | - | SCP0009, SCP0010, SCP0011, SCP0013, SCP0015, SCP0020, SCP0024, SCP0025, SCP0029, SCP0051, SCP0058, SCP0059, SCP0060, SCP0095, SCP0099, SCP0113, SCP0123 |
| SCM_MST_PLAN_DETAIL | 공통(마스터, 시스템) | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_ENG_CONTROL PR_SCP_ENG_CONTROL_N PR_SCP_ENG_CONTROL_OPTRUN | SCP0009, SCP0010, SCP0011, SCP0013, SCP0015, SCP0024, SCP0025, SCP0029, SCP0057, SCP0058, SCP0059, SCP0060, SCP0099, SCP0113, SCP0123 |
| SCM_MST_SITE | 공통(마스터, 시스템) | JOB.PR_SCM_MST_SITE_PLANT | - | SCM0014, SCP0001, SCP0002, SCP0006, SCP0007, SCP0008, SCP0009, SCP0010, SCP0011, SCP0012, SCP0013, SCP0014, SCP0015, SCP0016, SCP0017, SCP0018, SCP0019, SCP0020, SCP0021, SCP0022, SCP0023, SCP0024, SCP0025, SCP0026, SCP0027, SCP0028, SCP0029, SCP0030, SCP0031, SCP0033, SCP0034, SCP0035, SCP0036, SCP0037, SCP0038, SCP0039, SCP0040, SCP0041, SCP0042, SCP0044, SCP0045, SCP0046, SCP0048, SCP0051, SCP0055, SCP0057, SCP0058, SCP0059, SCP0060, SCP0061, SCP0062, SCP0063, SCP0064, SCP0065, SCP0067, SCP0069, SCP0070, SCP0075, SCP0076, SCP0077, SCP0079, SCP0081, SCP0083, SCP0090, SCP0092, SCP0094, SCP0095, SCP0096, SCP0099, SCP0102, SCP0103, SCP0111, SCP0112, SCP0113, SCP0115, SCP0120, SCP0121, SCP0122, SCP0123, SCP0124, SCP0125, SCP0126, SCP0127, SCP0128, SCP0129, SCP0130, SCP0131, SCP0132, SCP0133 |
| SCM_MST_SITE_ITEM | 공통(마스터, 시스템) | JOB.PR_SCP_MST_PROJECT_ROUTE_INSERT_BACTH | - | SCM0014, SCP0006, SCP0007, SCP0008, SCP0009, SCP0010, SCP0015, SCP0016, SCP0018, SCP0020, SCP0022, SCP0023, SCP0025, SCP0026, SCP0027, SCP0028, SCP0029, SCP0030, SCP0031, SCP0033, SCP0036, SCP0037, SCP0041, SCP0042, SCP0045, SCP0048, SCP0055, SCP0057, SCP0058, SCP0059, SCP0060, SCP0061, SCP0062, SCP0063, SCP0064, SCP0065, SCP0067, SCP0070, SCP0075, SCP0079, SCP0090, SCP0092, SCP0094, SCP0111, SCP0125, SCP0127, SCP0128, SCP0129, SCP0130, SCP0131, SCP0132, SCP0133 |
| SCM_MST_SITE_ITEM_PRIORITY | 공통(마스터, 시스템) | JOB.PR_SCP_MST_PROJECT_ROUTE_INSERT_BACTH | - | SCP0006, SCP0013, SCP0015, SCP0020, SCP0022, SCP0023, SCP0027, SCP0029, SCP0037, SCP0040, SCP0042, SCP0046, SCP0048, SCP0051, SCP0057, SCP0092, SCP0099, SCP0123 |
| SCM_MST_VENDOR | 공통(마스터, 시스템) | JOB.PR_SCM_MST_VENDOR | - | SCP0001, SCP0013, SCP0023, SCP0029, SCP0039, SCP0049, SCP0057, SCP0058, SCP0059, SCP0060, SCP0061, SCP0062, SCP0063, SCP0064, SCP0065, SCP0076, SCP0077, SCP0103, SCP0120, SCP0121, SCP0122, SCP0123, SCP0124, SCP0126 |
| SCM_TACT_TIME_EXCT_VER_H_SN | 기타 | JOB.PR_SCP_MST_COPY_FROM_FP(TACT_TIME,FINAL_ITEM) JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | - | SCP0049, SCP0201 |
| SCM_TACT_TIME_VER_H_SN | 기타 | JOB.PR_SCP_MST_COPY_FROM_FP(TACT_TIME,FINAL_ITEM) JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | - | SCP0049, SCP0052, SCP0054, SCP0201 |
| SCM_WORK_CAL_VER_H_SN | 기타 | JOB.PR_SCP_MST_COPY_FROM_FP(TACT_TIME,FINAL_ITEM) JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | - | SCP0049, SCP0054, SCP0201 |
| SCM_YIELD_EXCT_VER_H_SN | 기타 | JOB.PR_SCP_MST_COPY_FROM_FP(TACT_TIME,FINAL_ITEM) JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | - | SCP0049, SCP0201 |
| SCM_YIELD_VER_H_SN | 기타 | JOB.PR_SCP_MST_COPY_FROM_FP(TACT_TIME,FINAL_ITEM) JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | - | SCP0049, SCP0052, SCP0054, SCP0201 |
| SCP_ANL_ALLO_TARGET | SCP | JOB.PR_SCP_SHIPMENT_ALLO_TARGET_40 JOB.PR_SCP_SHIPMENT_ALLO_TARGET_40_PLAN | - | SCP0075, SCP0090 |
| SCP_ANL_CAPA_BALANCE_REPORT_EE | SCP | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_ANL_CAPA_BALANCE_EE PR_SCP_ANL_CREATE_DATA | SCP0073 |
| SCP_ANL_CAPA_BALANCE_REPORT_ESS | SCP | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_ANL_CAPA_BALANCE_8182 PR_SCP_ANL_CREATE_DATA | SCP0072 |
| SCP_ANL_CAPA_BALANCE_REPORT_SMALL | SCP | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_ANL_CAPA_BALANCE_40 PR_SCP_ANL_CREATE_DATA | SCP0071, SCP0074 |
| SCP_ANL_CELL_TRAY_SIMULATION_WEEKLY | SCP | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_ANL_CELL_TRAY_SIMULATION | SCP0112 |
| SCP_ANL_LGTM_INV_MGMT_PLAN | SCP | JOB.PR_SCM_LGTM_INV_ALLOCATION_START | - | SCP0113 |
| SCP_ANL_LGTM_PCY_INV_MGMT_PLAN | SCP | JOB.PR_SCM_LGTM_PCY_INV_MGMT_PLAN_DATE_CREATE | - | SCP0113, SCP0115 |
| SCP_ANL_LONG_TERM_STOCK | SCP | JOB.PR_SCP_ANL_LONG_TERM_STOCK_REPORT | - | SCP0084, SCP0085, SCP0093, SCP0101, SCP0113 |
| SCP_ANL_MAT_SUPPLY | SCP | JOB.PR_SCP_ANL_MAT_SUPPLY | - | SCP0103 |
| SCP_ANL_PROBLEM_REPORT_DEMAND | SCP | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_ANL_CREATE_DATA PR_SCP_ANL_PROBLEM_REPORT_DEMAND | SCP0014 |
| SCP_ANL_PROBLEM_REPORT_DESC | SCP | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_ANL_CREATE_DATA | SCP0009, SCP0014, SCP0058 |
| SCP_ANL_PROBLEM_REPORT_PEGGING | SCP | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_ANL_CREATE_DATA PR_SCP_ANL_PROBLEM_REPORT_PEGGING | SCP0009, SCP0014, SCP0058 |
| SCP_ANL_PRODUCTION_PLAN | SCP | JOB.PR_SCP_ANL_PRODUCTION_PLAN_OSP_U JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_ANL_CREATE_DATA PR_SCP_ANL_PRODUCTION_PLAN_FIXED | SCP0011, SCP0013, SCP0015, SCP0024, SCP0027, SCP0029, SCP0054, SCP0057, SCP0060, SCP0079, SCP0099, SCP0125 |
| SCP_ANL_PRODUCTION_PLAN_C | SCP | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_ANL_PRODUCTION_PLAN_CUTOFF | SCP0017, SCP0081 |
| SCP_ANL_PRODUCTION_PLAN_FIX | SCP | JOB.PR_SCP_ANL_PRODUCTION_PLAN_OSP_U | - | SCP0013, SCP0015, SCP0024, SCP0029, SCP0057, SCP0061 |
| SCP_ANL_PRODUCTION_PLAN_N | SCP | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_ANL_CREATE_DATA PR_SCP_ANL_PLAN_N | SCP0081 |
| SCP_ANL_PSI_GLOBAL | SCP | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_ANL_CREATE_DATA PR_SCP_ANL_PSI_GLOBAL | SCP0031, SCP0064, SCP0070, SCP0079, SCP0083, SCP0094 |
| SCP_ANL_PSI_GLOBAL_ESS | SCP | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_ANL_CREATE_DATA PR_SCP_ANL_PSI_GLOBAL_ESS | SCP0044 |
| SCP_ANL_PSI_GLOBAL_SMALL | SCP | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_ANL_CREATE_DATA PR_SCP_ANL_PSI_GLOBAL_SMALL | SCP0038, SCP0070 |
| SCP_ANL_PSI_INTEGRATION | SCP | JOB.PR_SCP_ANL_PSI_INTEGRATION JOB.PR_SCP_ANL_PSI_INTEGRATION_40 JOB.PR_SCP_ANL_PSI_INTEGRATION_40_EE JOB.PR_SCP_ANL_PSI_INTEGRATION_81_UC JOB.PR_SCP_ANL_PSI_INTEGRATION_81_UC_EE JOB.PR_SCP_ANL_PSI_INTEGRATION_82 JOB.PR_SCP_ANL_PSI_INTEGRATION_82_EE JOB.PR_SCP_ANL_PSI_INTEGRATION_82_MA JOB.PR_SCP_ANL_PSI_INTEGRATION_EE | - | SCP0111, SCP0113 |
| SCP_ANL_PSI_PRODUCTION | SCP | JOB.PR_SCP_ANL_PSI_PRODUCTION_AMEND JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_ANL_CREATE_DATA PR_SCP_ANL_PSI_GLOBAL_SMALL PR_SCP_ANL_PSI_PRODUCTION PR_SCP_ANL_PSI_PRODUCTION_AMEND | SCP0012, SCP0063 |
| SCP_ANL_SHIPMENT_PLAN_FG | SCP | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_ANL_CREATE_DATA PR_SCP_ANL_RTF_SIMULATION_FIXED PR_SCP_ANL_SHIPMENT_PLAN_FG_FIXED PR_SCP_ANL_SHIP_REQ_GEN_FIXED | SCP0009, SCP0015, SCP0045, SCP0055, SCP0058, SCP0079 |
| SCP_ANL_SHIPMENT_PLAN_FG_C | SCP | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF | SCP0016 |
| SCP_ANL_SHIPMENT_PLAN_FIX | SCP | JOB.PR_SCP_ANL_SHIPMENT_PLAN_FIX_DEL | - | SCP0009, SCP0010, SCP0015, SCP0025, SCP0058, SCP0059, SCP0062 |
| SCP_ANL_SHIPMENT_PLAN_SEMI | SCP | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_ANL_CREATE_DATA PR_SCP_ANL_SHIPMENT_PLAN_SEMI_FIXED | SCP0010, SCP0015, SCP0045, SCP0055, SCP0059 |
| SCP_ANL_SHIPMENT_PLAN_SEMI_C | SCP | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_ANL_SHIPMENT_PLAN_SEMI_CUTOFF | SCP0018 |
| SCP_ANL_SUPPLY_PSI_REPORT_ESS | SCP | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_ANL_CREATE_DATA PR_SCP_ANL_SUPPLY_PSI_BY_MODEL_82 | SCP0074 |
| SCP_ANL_TACT_TIME | SCP | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_ANL_CREATE_DATA PR_SCP_ANL_TACT_TIME | SCP0013, SCP0029, SCP0031, SCP0038, SCP0044, SCP0057, SCP0064, SCP0094, SCP0123 |
| SCP_ANL_WORKING_TIME | SCP | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_ANL_CREATE_DATA PR_SCP_ANL_WORKING_TIME | SCP0013, SCP0029, SCP0031, SCP0038, SCP0044, SCP0057, SCP0064, SCP0094 |
| SCP_MST_BOD_ITEM | SCP | JOB.PR_SCP_MST_BOD_ITEM | - | SCP0010, SCP0015, SCP0025, SCP0030, SCP0123 |
| SCP_MST_BOM_ELEC | SCP | JOB.PR_SCP_MST_BOM_ELEC | - | SCP0097, SCP0111, SCP0113, SCP0123 |
| SCP_MST_CAPA_ELTR_LINE | SCP | JOB.PR_SCP_MST_CAPA(ALL) | - | SCP0104, SCP0114 |
| SCP_MST_CAPA_ELTR_LINE_ASSIGN_CUTF | SCP | JOB.PR_SCP_MST_CAPA_CUT | - | SCP0015, SCP0104 |
| SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_CUTF | SCP | JOB.PR_SCP_MST_CAPA_CUT JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_MST_CAPA_PROD_PLAN_APPLY_ELTR | SCP0104 |
| SCP_MST_CAPA_ELTR_SPEED_PLAN_CUTF | SCP | JOB.PR_SCP_MST_CAPA_CUT | - | SCP0104 |
| SCP_MST_CAPA_LINE | SCP | JOB.PR_SCP_MST_CAPA(ALL) | - | SCP0039, SCP0104, SCP0105, SCP0106, SCP0107, SCP0108, SCP0114, SCP0120, SCP0121, SCP0122, SCP0123, SCP0124, SCP0126 |
| SCP_MST_CAPA_LINE_ASSIGN | SCP | JOB.PR_SCP_MST_CAPA_CUT | - | SCP0104, SCP0108 |
| SCP_MST_CAPA_LINE_ASSIGN_CUTF | SCP | JOB.PR_SCP_MST_CAPA_CUT | - | SCP0015, SCP0104, SCP0108 |
| SCP_MST_CAPA_LOSS_PLAN_LN_CUTF | SCP | JOB.PR_SCP_MST_CAPA_CUT | - | SCP0107 |
| SCP_MST_CAPA_LOSS_PLAN_MDL | SCP | JOB.PR_SCP_MST_CAPA_CUT JOB.PR_SCP_MST_CAPA_LOSS_BASE_INIT | - | SCP0108 |
| SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF | SCP | JOB.PR_SCP_MST_CAPA_CUT JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_MST_CAPA_PROD_PLAN_APPLY | SCP0104, SCP0105 |
| SCP_MST_CAPA_SPEED_PLAN | SCP | JOB.PR_SCP_MST_CAPA_CUT | - | SCP0104 |
| SCP_MST_CAPA_SPEED_PLAN_CUTF | SCP | JOB.PR_SCP_MST_CAPA_CUT | - | SCP0104, SCP0105 |
| SCP_MST_CAPA_VERSION | SCP | JOB.PR_SCP_MST_CAPA_CUT JOB.PR_SCP_MST_CAPA_LOSS_BASE_INIT JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_MST_CAPA_PROD_PLAN_APPLY PR_SCP_MST_CAPA_PROD_PLAN_APPLY_ELTR | SCP0104, SCP0107 |
| SCP_MST_CELL_PROD_ASSY_MAP | SCP | JOB.PR_SCP_MST_ALTER_BOM_BATCH | - | SCP0012, SCP0015, SCP0063, SCP0080, SCP0085, SCP0099, SCP0111, SCP0113, SCP0123, SCP0125 |
| SCP_MST_CHAR_CAPA | SCP | JOB.PR_SCP_MST_COPY_FROM_FP(TACT_TIME,FINAL_ITEM) | - | SCP0015, SCP0040 |
| SCP_MST_FINAL_ITEM | SCP | JOB.PR_SCP_MST_COPY_FROM_FP(TACT_TIME,FINAL_ITEM) | - | SCP0006, SCP0008, SCP0009, SCP0012, SCP0013, SCP0015, SCP0017, SCP0020, SCP0022, SCP0026, SCP0027, SCP0029, SCP0030, SCP0031, SCP0038, SCP0042, SCP0044, SCP0045, SCP0048, SCP0051, SCP0055, SCP0057, SCP0058, SCP0063, SCP0064, SCP0065, SCP0070, SCP0079, SCP0081, SCP0083, SCP0085, SCP0091, SCP0092, SCP0093, SCP0094, SCP0099, SCP0100, SCP0101, SCP0110, SCP0111, SCP0113, SCP0116, SCP0123, SCP0125, SCP0130, SCP0132, SCP0133 |
| SCP_MST_FORMATION | SCP | JOB.PR_SCP_MST_COPY_FROM_FP(FORMATION) | - | SCP0015, SCP0022, SCP0111, SCP0113 |
| SCP_MST_ITEM_BSI_IFO | SCP | JOB.PR_SCP_MST_CAPA(ALL) | - | SCP0015 |
| SCP_MST_ITEM_CELL_CF | SCP | JOB.PR_SCP_MST_ITEM_CELL_CF | - | SCP0013, SCP0015, SCP0017, SCP0029, SCP0057, SCP0084, SCP0085, SCP0092, SCP0101, SCP0111, SCP0113 |
| SCP_MST_ITEM_GROUP | SCP | JOB.PR_SCP_OPT_ENG_AI_AGENT_EXEC | PR_SCP_MST_ITEM_GROUP_DEMAND_SYNC | SCP0015, SCP0110 |
| SCP_MST_ITEM_GROUP_DETAIL | SCP | JOB.PR_SCP_MST_GROUP_MODEL_MAPPING | PR_SCP_MST_ITEM_GROUP_DEMAND_SYNC | SCP0006, SCP0015, SCP0110 |
| SCP_MST_LOSS_TIME_BIG | SCP | JOB.PR_SCP_MST_LOSS_TIME_GET_BIG_DATA | - | SCP0021 |
| SCP_MST_LOSS_TIME_EXCEPT | SCP | JOB.PR_SCP_MST_WORKING_TIME_BATCH JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | - | SCP0021 |
| SCP_MST_MDL_ELTR_QTY | SCP | JOB.PR_SCP_MST_CAPA(ALL) | - | SCP0104 |
| SCP_MST_MDL_EQP_SPED | SCP | JOB.PR_SCP_MST_CAPA(ALL) | - | SCP0104 |
| SCP_MST_NO_USE_3M | SCP | JOB.PR_SCP_MST_NO_USE_3M | - | SCP0084, SCP0113 |
| SCP_MST_PIC_INFO | SCP | JOB.PR_SCP_MST_PIC_INFO | - | SCP0084, SCP0113 |
| SCP_MST_SHIPMENT_WORKING_DAY_OSP | SCP | JOB.PR_SCP_MST_WORKING_TIME_BATCH | - | SCP0015, SCP0096 |
| SCP_MST_TACT_TIME | SCP | JOB.PR_SCP_MST_COPY_FROM_FP(TACT_TIME,FINAL_ITEM) JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | - | SCP0013, SCP0020, SCP0027, SCP0029, SCP0040, SCP0042, SCP0048, SCP0057, SCP0123 |
| SCP_MST_TACT_TIME_BIG | SCP | JOB.PR_SCP_MST_TACT_TIME_GET_BIG_DATA | - | SCP0020, SCP0042 |
| SCP_MST_TACT_TIME_EXCEPT | SCP | JOB.PR_SCP_MST_COPY_FROM_FP(TACT_TIME,FINAL_ITEM) JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_ANL_CREATE_DATA PR_SCP_PLN_ASSEMBLY_YIELD_AVG PR_SCP_PLN_ELEC_YIELD_AVG PR_SCP_XLS_CREATE_DATA PR_SCP_XLS_PSI_GLOBAL_ELECTRODE | SCP0020, SCP0042 |
| SCP_MST_WORKING_TIME | SCP | JOB.PR_SCP_MST_WORKING_TIME_BATCH JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_MST_WORKING_TIME_COPY_FROM_FP | SCP0019 |
| SCP_OPMZ_PLAN_CTRL_ACTV_M | SCP | JOB.SCMPROD_OPMZ_ACTV_DAILY_Creation | PR_SCP_ENG_CONTROL PR_SCP_ENG_CONTROL_N PR_SCP_ENG_CONTROL_OPTRUN | SCP0123, SCP0124 |
| SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M | SCP | - | PR_SCP_ENG_CONTROL PR_SCP_ENG_CONTROL_N PR_SCP_ENG_CONTROL_OPTRUN | SCP0123, SCP0124 |
| SCP_OPMZ_PLAN_M | SCP | - | PR_SCP_ENG_CONTROL | SCP0123 |
| SCP_OPT_ENG_BOD_SN | SCP | JOB.PR_SCP_OPT_ENG_AI_AGENT_EXEC | - | SCP0123 |
| SCP_OPT_ENG_BOM_ELEC_SN | SCP | JOB.PR_SCP_OPT_ENG_AI_AGENT_EXEC | - | SCP0125 |
| SCP_OPT_ENG_DEMAND_SN | SCP | JOB.PR_SCP_OPT_ENG_AI_AGENT_EXEC | - | SCP0123, SCP0125 |
| SCP_OPT_ENG_ENGINE_RUN_STATUS_DETAIL_SN | SCP | JOB.PR_SCP_OPT_ENG_AI_AGENT_EXEC | - | SCP0123 |
| SCP_OPT_ENG_MODEL_LIST_N_SN | SCP | JOB.PR_SCP_OPT_ENG_AI_AGENT_EXEC | - | SCP0123 |
| SCP_OPT_ENG_PHASES_SN | SCP | JOB.PR_SCP_OPT_ENG_AI_AGENT_EXEC | - | SCP0123 |
| SCP_OPT_ENG_RESOURCE_SN | SCP | JOB.PR_SCP_OPT_ENG_AI_AGENT_EXEC | - | SCP0123 |
| SCP_OPT_ENG_SCHEDULED_MOVE_SN | SCP | JOB.PR_SCP_OPT_ENG_AI_AGENT_EXEC | - | SCP0123 |
| SCP_PLN_PLANT_ONHAND | SCP | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | - | SCP0010, SCP0012, SCP0034, SCP0059, SCP0063 |
| SCP_PLN_SHIPMENT_PLAN | SCP | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | - | SCP0015 |
| SCP_PLN_SHIPMENT_PLAN_PEGGING | SCP | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | - | SCP0015 |
| SCP_RPT_CAPA_LOB | SCP | JOB.PR_SCP_MST_CAPA_CUT | - | SCP0108 |
| SCP_RPT_DIO_TREND_MM | SCP | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_RPT_DIO_TREND_MM | SCP0093 |
| SCP_RPT_ELEC_PSI | SCP | JOB.PR_SCP_RPT_ELEC_PSI JOB.PR_SCP_RPT_ELEC_PSI_FOR_IF_FRI JOB.PR_SCP_RPT_ELEC_PSI_FOR_IF_WED | - | SCP0095, SCP0113 |
| SCP_RPT_GLOBAL_PSI_MD_DETAIL_MM | SCP | JOB.PR_SCP_RPT_GLOBAL_PSI_MD_MM_81 JOB.PR_SCP_RPT_GLOBAL_PSI_MD_MM_81_HD JOB.PR_SCP_RPT_GLOBAL_PSI_MD_MM_81_HG JOB.PR_SCP_RPT_GLOBAL_PSI_MD_MM_81_HM JOB.PR_SCP_RPT_GLOBAL_PSI_MD_MM_81_ST JOB.PR_SCP_RPT_GLOBAL_PSI_MD_MM_81_UC JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_RPT_GLOBAL_PSI_MD_MM | SCP0100 |
| SCP_RPT_GLOBAL_PSI_MD_DETAIL_WW | SCP | JOB.PR_SCP_RPT_GLOBAL_PSI_MD_MM_81 JOB.PR_SCP_RPT_GLOBAL_PSI_MD_MM_81_HD JOB.PR_SCP_RPT_GLOBAL_PSI_MD_MM_81_HG JOB.PR_SCP_RPT_GLOBAL_PSI_MD_MM_81_HM JOB.PR_SCP_RPT_GLOBAL_PSI_MD_MM_81_ST JOB.PR_SCP_RPT_GLOBAL_PSI_MD_MM_81_UC JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_RPT_GLOBAL_PSI_MD_WW | SCP0100 |
| SCP_RPT_GLOBAL_PSI_MD_MM | SCP | JOB.PR_SCP_RPT_GLOBAL_PSI_MD_MM_81 JOB.PR_SCP_RPT_GLOBAL_PSI_MD_MM_81_HD JOB.PR_SCP_RPT_GLOBAL_PSI_MD_MM_81_HG JOB.PR_SCP_RPT_GLOBAL_PSI_MD_MM_81_HM JOB.PR_SCP_RPT_GLOBAL_PSI_MD_MM_81_ST JOB.PR_SCP_RPT_GLOBAL_PSI_MD_MM_81_UC JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_RPT_GLOBAL_PSI_MD_MM PR_SCP_RPT_GLOBAL_PSI_MD_WW PR_SCP_RPT_GLOBAL_PSI_STD_DIO | SCP0100 |
| SCP_RPT_GLOBAL_PSI_MD_WW | SCP | JOB.PR_SCP_RPT_GLOBAL_PSI_MD_MM_81 JOB.PR_SCP_RPT_GLOBAL_PSI_MD_MM_81_HD JOB.PR_SCP_RPT_GLOBAL_PSI_MD_MM_81_HG JOB.PR_SCP_RPT_GLOBAL_PSI_MD_MM_81_HM JOB.PR_SCP_RPT_GLOBAL_PSI_MD_MM_81_ST JOB.PR_SCP_RPT_GLOBAL_PSI_MD_MM_81_UC JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_RPT_GLOBAL_PSI_MD_WW PR_SCP_RPT_GLOBAL_PSI_STD_DIO | SCP0100 |
| SCP_XLS_PSI_GLOBAL | SCP | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_ANL_CREATE_DATA PR_SCP_XLS_CREATE_DATA PR_SCP_XLS_PSI_GLOBAL PR_SCP_XLS_PSI_GLOBAL_S | SCP0067 |
| SCP_XLS_PSI_GLOBAL_ELECTRODE | SCP | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_ANL_CREATE_DATA PR_SCP_XLS_CREATE_DATA PR_SCP_XLS_PSI_GLOBAL_ELECTRODE PR_SCP_XLS_PSI_GLOBAL_ELECTRODE_S | SCP0069 |
| SCP_XLS_PSI_GLOBAL_ELECTRODE_BOM | SCP | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | PR_SCP_ANL_CREATE_DATA PR_SCP_XLS_CREATE_DATA PR_SCP_XLS_PSI_GLOBAL_ELECTRODE_BOM | SCP0123 |
| TH_ENG_NET_DEMAND_SN | 기타 | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | - | SCP0099 |
| TH_ENG_PLAN_BOM_SN | 기타 | JOB.SCMPROD_PLAN_FINAL_40_Creation JOB.SCMPROD_PLAN_FINAL_81_Creation JOB.SCMPROD_PLAN_FINAL_81_HD_Creation JOB.SCMPROD_PLAN_FINAL_81_HG_Creation JOB.SCMPROD_PLAN_FINAL_81_HM_Creation JOB.SCMPROD_PLAN_FINAL_81_ST_Creation JOB.SCMPROD_PLAN_FINAL_81_UC_Creation JOB.SCMPROD_PLAN_FINAL_82_Creation JOB.SCMPROD_PLAN_FINAL_EE_Creation JOB.SCMPROD_PLAN_FINAL_EE_HD_Creation JOB.SCMPROD_PLAN_FINAL_EE_HG_Creation JOB.SCMPROD_PLAN_FINAL_EE_HM_Creation JOB.SCMPROD_PLAN_FINAL_EE_ST_Creation JOB.SCMPROD_PLAN_FINAL_EE_UC_Creation JOB.SCMPROD_PLAN_MAIN_40_Creation JOB.SCMPROD_PLAN_MAIN_81_Creation JOB.SCMPROD_PLAN_MAIN_81_HG_Creation JOB.SCMPROD_PLAN_MAIN_81_HM_Creation JOB.SCMPROD_PLAN_MAIN_81_ST_Creation JOB.SCMPROD_PLAN_MAIN_82_Creation JOB.SCMPROD_PLAN_MAIN_EE_Creation JOB.SCMPROD_PLAN_MAIN_EE_HG_Creation JOB.SCMPROD_PLAN_MAIN_EE_HM_Creation JOB.SCMPROD_PLAN_MAIN_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_40_Creation JOB.SCMPROD_PLAN_PRE_81_Creation JOB.SCMPROD_PLAN_PRE_81_HD_Creation JOB.SCMPROD_PLAN_PRE_81_HG_Creation JOB.SCMPROD_PLAN_PRE_81_HM_Creation JOB.SCMPROD_PLAN_PRE_81_ST_Creation JOB.SCMPROD_PLAN_PRE_81_UC_Creation JOB.SCMPROD_PLAN_PRE_82_Creation JOB.SCMPROD_PLAN_PRE_EE_Creation JOB.SCMPROD_PLAN_PRE_EE_HD_Creation JOB.SCMPROD_PLAN_PRE_EE_HG_Creation JOB.SCMPROD_PLAN_PRE_EE_HM_Creation JOB.SCMPROD_PLAN_PRE_EE_ST_Creation JOB.SCMPROD_PLAN_PRE_EE_UC_Creation JOB.SCMPROD_PLAN_SEMI_82_Creation JOB.SCMPROD_PLAN_SEMI_EE_Creation JOB.SCMPROD_PLAN_TEST_40_Creation JOB.SCMPROD_PLAN_TEST_81_Creation JOB.SCMPROD_PLAN_TEST_81_HG_Creation JOB.SCMPROD_PLAN_TEST_EE_Creation | - | SCP0099 |
| XIF_MRP_TB_RS_ITEM_CONSUM_R_SN | 인터페이스(XIF) | JOB.PR_SCM_LGTM_INV_ALLOCATION_START | - | SCP0113 |

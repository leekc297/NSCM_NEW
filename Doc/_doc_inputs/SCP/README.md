# SCP 문서 원천 현황 (2026-12-18 08:55 생성, tools/Docs/doc_inputs.py)

- 화면 61(사내 메뉴 사용 화면), 운영 범위(권한 그룹 연결) 57
- AS-IS 대응 있음 60, AS-IS Fact Pack 6종 있음 60
- AS-IS 분석 md(analysis 또는 screen_design) 있음 60, AS-IS 대응 있는데 없음 0
- TO-BE 화면 소스 색인 있음 61, 버튼 배선 있음 61, 컬럼 메타 있음 61
- CheckList 있음 14, 기존 화면설계서 있음 61, 흐름 문서(SCP_FLOW) 화면 61
- 사용자 매뉴얼 캡처 원본 있음 61, 매뉴얼 내용 파일(본문 작성 전) 있음 61
- 설계서 원천 다 있음 61, 빠진 것 있음 0
- BATCH JOB 흐름(scp_batch_inventory.csv) 잡 177, 엔진 흐름(scp_engine_steps.csv) 엔진 3, 단계 2107

## 빠진 원천

| 화면 | 이름 | 묶음 | AS-IS | 빠진 것 |
|---|---|---|---|---|

## 배치 잡

| 묶음 | 잡 |
|---|---|
| A 외부 수신(RFC, I/F, DNM 적재) | 45 |
| C KPI, BI(유관부서 제공) | 8 |
| D 분석, PSI, 리포트 생성 | 52 |
| B 기준정보 복사, 동기화 | 15 |
| F 송신 I/F(SCP → 외부) | 5 |
| G 알림, 감시(메일, SMS) | 3 |
| E 계획 버전, 엔진 실행 | 49 |
| 합계 | 177 |

## 엔진 단계

| 엔진 | 단계 |
|---|---|
| PR_SCP_ENG_CONTROL | 1075 |
| PR_SCP_ENG_CONTROL_OPTRUN | 1006 |
| PR_SCP_ENG_CONTROL_N | 26 |
| 합계 | 2107 |

## 화면 목록

| 화면 | 이름 | 묶음 | 운영 범위 | AS-IS | 분석 md | TO-BE 색인 | 버튼 배선 | 컬럼 메타 | CheckList | 캡처 |
|---|---|---|---|---|---|---|---|---|---|---|
| SCP0006 | Project Route | Supply Master | Y | SCP0006 | 8/8 | Y | 4 | 47 | N | Y |
| SCP0027 | ProjectRoute(Electrode) | Supply Master | Y | SCP0027 | 8/8 | Y | 2 | 31 | N | Y |
| SCP0048 | ProjectRoute(Warranty) | Supply Master | Y | SCP0048 | 8/8 | Y | 2 | 31 | N | Y |
| SCP0053 | SCP BOM (Cell~Pack) | Supply Master | Y | SCP0053 | 8/8 | Y | 2 | 27 | N | Y |
| SCP0097 | SCP BOM(Elec) | Supply Master | Y | SCP0097 | 8/8 | Y | 2 | 13 | N | Y |
| SCP0007 | BOD | Supply Master | Y | SCP0007 | 8/8 | Y | 4 | 39 | Y | Y |
| SCP0098 | CAPA (Mobility IT) | Supply Master | Y | SCP0098 | 8/8 | Y | 7 | 19 | N | Y |
| SCP0022 | Formation | Supply Master | Y | SCP0022 | 8/8 | Y | 6 | 55 | N | Y |
| SCP0030 | BOD ITEM | Supply Master | Y | SCP0030 | 8/8 | Y | 5 | 51 | N | Y |
| SCP0110 | Demand Group Master | Supply Master | Y | SCP0110 | 8/8 | Y | 4 | 11 | N | Y |
| SCP0020 | Tact Time(OSP) | Supply Master | Y | SCP0020 | 8/8 | Y | 7 | 111 | Y | Y |
| SCP0023 | Outsourcing Capacity | Supply Master | Y | SCP0023 | 8/8 | Y | 2 | 13 | N | Y |
| SCP0019 | Work Calendar(OSP) | Supply Master | Y | SCP0019 | 8/8 | Y | 3 | 14 | N | Y |
| SCP0096 | Shipment Working Day(OSP) | Supply Master | Y | SCP0096 | 8/8 | Y | 4 | 6 | Y | Y |
| SCP0001 | Plant Site | Supply Master | Y | SCP0001 | 8/8 | Y | 9 | 80 | N | Y |
| SCP0041 | Stock OSP | Supply Master | Y | SCP0041 | 8/8 | Y | 6 | 29 | Y | Y |
| SCP0002 | Line Master | Supply Master | Y | SCP0002 | 8/8 | Y | 3 | 43 | N | Y |
| SCP0080 | Model Code Master | Supply Master | Y | SCP0080 | 8/8 | Y | 3 | 359 | N | Y |
| SCP0087 | MDM Class Master | Supply Master | Y | SCP0087 | 8/8 | Y | 2 | 23 | N | Y |
| SCP0037 | Operation LT | Supply Master | Y | SCP0037 | 8/8 | Y | 2 | 13 | Y | Y |
| SCP0049 | CAPA | Supply Master | Y | SCP0049 | 8/8 | Y | 15 | 70 | N | Y |
| SCP0134 | Plan Management | Supply Plan | Y | 없음 | 0/8 | Y | 3 | 17 | N | Y |
| SCP0013 | Production Plan Line | Supply Plan | Y | SCP0013 | 8/8 | Y | 11 | 27 | N | Y |
| SCP0011 | Production Plan | Supply Plan | Y | SCP0011 | 8/8 | Y | 8 | 38 | N | Y |
| SCP0009 | Shipment Plan FG | Supply Plan | Y | SCP0009 | 8/8 | Y | 13 | 44 | N | Y |
| SCP0010 | Shipment Plan SEMI | Supply Plan | Y | SCP0010 | 8/8 | Y | 10 | 53 | N | Y |
| SCP0031 | Global PSI | Supply Plan | Y | SCP0031 | 8/8 | Y | 2 | 19 | N | Y |
| SCP0095 | Global PSI Elec | Supply Plan | Y | SCP0095 | 8/8 | Y | 2 | 14 | N | Y |
| SCP0100 | Global PSI New | Supply Plan | Y | SCP0100 | 8/8 | Y | 6 | 36 | Y | Y |
| SCP0111 | Integration PSI | Supply Plan | Y | SCP0111 | 8/8 | Y | 4 | 24 | Y | Y |
| SCP0024 | Production Plan Fix | Supply Plan | Y | SCP0024 | 8/8 | Y | 2 | 12 | N | Y |
| SCP0025 | Shipment Plan Fix | Supply Plan | Y | SCP0025 | 8/8 | Y | 3 | 20 | N | Y |
| SCP0123 | Plan Control | OPT Plan | Y | SCP0123 | 8/8 | Y | 7 | 29 | N | Y |
| SCP0126 | OPT CAPA | OPT Plan | Y | SCP0126 | 8/8 | Y | 22 | 136 | N | Y |
| SCP0125 | Workbench | OPT Plan | Y | SCP0125 | 8/8 | Y | 15 | 102 | N | Y |
| SCP0120 | Constraint Mgmt | OPT Plan | Y | SCP0120 | 8/8 | Y | 4 | 77 | N | Y |
| SCP0124 | Plan Group Dashboard | OPT Plan | Y | SCP0124 | 8/8 | Y | 2 | 13 | N | Y |
| SCP0121 | Plan Group Master | OPT Plan | Y | SCP0121 | 8/8 | Y | 6 | 19 | N | Y |
| SCP0122 | Plan Activity Mgmt | OPT Plan | Y | SCP0122 | 8/8 | Y | 2 | 15 | Y | Y |
| SCP0127 | Precede/Safety Stock Day | OPT Plan | Y | SCP0127 | 8/8 | Y | 3 | 17 | Y | Y |
| SCP0128 | Precede/Safety Stock Qty | OPT Plan | Y | SCP0128 | 8/8 | Y | 3 | 16 | N | Y |
| SCP0129 | Demand Exception | OPT Plan | Y | SCP0129 | 8/8 | Y | 3 | 16 | N | Y |
| SCP0130 | Scheduled Receipt Information | OPT Plan | Y | SCP0130 | 8/8 | Y | 4 | 27 | N | Y |
| SCP0131 | Sales Site Priority | OPT Plan | Y | SCP0131 | 8/8 | Y | 2 | 14 | Y | Y |
| SCP0132 | Constraint Of Shipment Qty | OPT Plan | Y | SCP0132 | 8/8 | Y | 3 | 23 | N | Y |
| SCP0133 | Warehouse Capacity | OPT Plan | Y | SCP0133 | 8/8 | Y | 4 | 31 | N | Y |
| SCP0039 | Master Validation | Validation | Y | SCP0039 | 8/8 | Y | 12 | 183 | N | Y |
| SCM0014 | Intransit Inventory | Validation | Y | SCM0014 | 8/8 | Y | 1 | 25 | N | Y |
| SCP0114 | CAPA LineMaster | Capa Plan | Y | SCP0114 | 8/8 | Y | 10 | 47 | N | Y |
| SCP0104 | Line Assign | Capa Plan | Y | SCP0104 | 8/8 | Y | 15 | 139 | Y | Y |
| SCP0105 | Speed Plan | Capa Plan | Y | SCP0105 | 8/8 | Y | 5 | 63 | N | Y |
| SCP0106 | Loss Plan | Capa Plan | Y | SCP0106 | 8/8 | Y | 17 | 226 | N | Y |
| SCP0108 | LOB Report | Capa Plan | Y | SCP0108 | 8/8 | Y | 3 | 44 | Y | Y |
| SCP0107 | TEEP Report | Capa Plan | Y | SCP0107 | 8/8 | Y | 3 | 50 | N | Y |
| SCP0016 | Shipment Plan FG Waterfall | Waterfall | Y | SCP0016 | 8/8 | Y | 3 | 28 | Y | Y |
| SCP0017 | Production Plan Waterfall | Waterfall | Y | SCP0017 | 8/8 | Y | 2 | 43 | N | Y |
| SCP0018 | Shipment Plan Semi Waterfall | Waterfall | Y | SCP0018 | 8/8 | Y | 3 | 24 | N | Y |
| SCP0055 | Shipment(Allo) Report | SCM Supply | N | SCP0055 | 8/8 | Y | 3 | 6 | N | Y |
| SCP0084 | Long-term stock | SCM Supply | N | SCP0084 | 8/8 | Y | 2 | 59 | Y | Y |
| SCP0085 | Ending Inventory | SCM Supply | N | SCP0085 | 8/8 | Y | 2 | 99 | N | Y |
| SCP0101 | Inventory Trend | SCM Supply | N | SCP0101 | 8/8 | Y | 1 | 47 | N | Y |

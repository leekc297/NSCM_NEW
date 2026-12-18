# SSP 문서 원천 현황 (2026-12-18 08:55 생성, tools/Docs/doc_inputs.py)

- 화면 24(사내 메뉴 사용 화면), 운영 범위(권한 그룹 연결) 24
- AS-IS 대응 있음 24, AS-IS Fact Pack 6종 있음 24
- AS-IS 분석 md(analysis 또는 screen_design) 있음 24, AS-IS 대응 있는데 없음 0
- TO-BE 화면 소스 색인 있음 24, 버튼 배선 있음 24, 컬럼 메타 있음 24
- CheckList 있음 14, 기존 화면설계서 있음 24, 흐름 문서(SSP_FLOW) 화면 24
- 사용자 매뉴얼 캡처 원본 있음 24, 매뉴얼 내용 파일(본문 작성 전) 있음 24
- 설계서 원천 다 있음 24, 빠진 것 있음 0
- BATCH JOB 흐름(ssp_batch_inventory.csv) 잡 121, 엔진 흐름(ssp_engine_steps.csv) 없음

## 빠진 원천

| 화면 | 이름 | 묶음 | AS-IS | 빠진 것 |
|---|---|---|---|---|
| - | - | 엔진 | - | SSP 엔진 흐름 없음 |

## 배치 잡

| 묶음 | 잡 |
|---|---|
| KPI·BI | 8 |
| 기타 | 51 |
| 동기화·마스터·운영 | 4 |
| 송신 I/F(SSP → 외부) | 8 |
| 수신 I/F(외부 → SSP) | 14 |
| 알림(메일·SMS) | 3 |
| 외부 연계 데이터 적재(SCM_DNM·SSP_DNM) | 7 |
| 집계·계획 생성(ANL·PLN) | 26 |
| 합계 | 121 |

## 엔진 단계

SSP 엔진 흐름 없음

## 화면 목록

| 화면 | 이름 | 묶음 | 운영 범위 | AS-IS | 분석 md | TO-BE 색인 | 버튼 배선 | 컬럼 메타 | CheckList | 캡처 |
|---|---|---|---|---|---|---|---|---|---|---|
| SCP0005 | Distribution Route | Shipping Master | Y | SCP0005 | 8/8 | Y | 7 | 88 | Y | Y |
| SSP0014 | SSP Model PIC | Shipping Master | Y | SSP0014 | 8/8 | Y | 3 | 21 | Y | Y |
| SCP0028 | SSP Lot Size | Shipping Master | Y | SCP0028 | 8/8 | Y | 5 | 18 | Y | Y |
| SSP0020 | Delegate | Shipping Master | Y | SSP0020 | 8/8 | Y | 4 | 16 | Y | Y |
| SSP0024 | SSP Master Electrode | Shipping Master | Y | SSP0024 | 8/8 | Y | 4 | 25 | Y | Y |
| SSP0025 | SSP Requestor PIC | Shipping Master | Y | SSP0025 | 8/8 | Y | 4 | 19 | Y | Y |
| SCP0033 | SSP Semi Dept Day | Shipping Master | Y | SCP0033 | 8/8 | Y | 3 | 11 | Y | Y |
| SSP0005 | SSP Working Day | Shipping Master | Y | SSP0005 | 8/8 | Y | 4 | 2 | Y | Y |
| DMF0045 | SSP Request(Auto&ESS) | Shipping Schedule | Y | DMF0045 | 8/8 | Y | 7 | 32 | N | Y |
| SSP0015 | SSP Plan(Mobility & IT) | Shipping Schedule | Y | SSP0015 | 8/8 | Y | 45 | 336 | Y | Y |
| SSP0046 | SSP Request(Auto&ESS) | Shipping Schedule | Y | SSP0046 | 8/8 | Y | 7 | 61 | N | Y |
| SSP0023 | SSP Plan(Electrode) | Shipping Schedule | Y | SSP0023 | 8/8 | Y | 28 | 148 | Y | Y |
| SSP0012 | SSP Plan Detail | Shipping Schedule | Y | SSP0012 | 8/8 | Y | 4 | 47 | N | Y |
| SSP0060 | SSP Plan(Auto & ESS)-WA_UC | Shipping Schedule | Y | SSP0060 | 8/8 | Y | 25 | 196 | Y | Y |
| SSP0019 | SSP Change History | Shipping Schedule | Y | SSP0019 | 8/8 | Y | 3 | 47 | N | Y |
| SSP0021 | SSP Plan(Auto & ESS) | Shipping Schedule | Y | SSP0021 | 8/8 | Y | 23 | 191 | Y | Y |
| SSP0026 | SSP Request(Mobility & IT) | Shipping Schedule | Y | SSP0026 | 8/8 | Y | 14 | 116 | N | Y |
| SSP0022 | SSP Request(Electrode) | Shipping Schedule | Y | SSP0022 | 8/8 | Y | 10 | 103 | N | Y |
| SSP0200 | SSP Change Request | Shipping Schedule | Y | SSP0200 | 8/8 | Y | 16 | 124 | Y | Y |
| SSP0003 | SSP Change Request Confirm | Shipping Schedule | Y | SSP0003 | 8/8 | Y | 11 | 76 | Y | Y |
| SSP0017 | Inventory Raw(Mobility & IT) | Shipping Schedule | Y | SSP0017 | 8/8 | Y | 1 | 62 | N | Y |
| SSP0201 | SSP Change Request(Packer) | Shipping Schedule | Y | SSP0201 | 8/8 | Y | 10 | 123 | N | Y |
| SSP0202 | SSP Change Request Confirm(Packer) | Shipping Schedule | Y | SSP0202 | 8/8 | Y | 8 | 72 | N | Y |
| SSP0045 | SSP Request SEMI | Shipping Schedule | Y | SSP0045 | 8/8 | Y | 4 | 42 | N | Y |

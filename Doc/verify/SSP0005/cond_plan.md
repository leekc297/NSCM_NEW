# SSP0005 조회조건 계획

- 측정 2026-12-02 07:51:54, 소요 3.2초, 실행 60회
- PKG 변경 시각 {"PKG_COM0000": {"PACKAGE": "2026-11-17 19:30:30", "PACKAGE BODY": "2026-11-30 20:33:16"}, "PKG_SSP0005": {"PACKAGE": "2026-11-24 13:55:26", "PACKAGE BODY": "2026-11-24 13:55:28"}}

## 시험 시나리오

| 시트 | 목적 | 조회조건 | 기대 행 수 | 쓰는 시험 |
|---|---|---|---|---|
| Shipment Working Day | 기본 조건 | Company=LGES Arizona ESS Inc., Div=SELECT ALL, fromYyyymmdd=20261201, toYyyymmdd=20271128 | 0 | 첫 조회 |
| Shipment Working Day | 조회 결과 없음 | Company=LGES Arizona ESS Inc., Div=SELECT ALL, fromYyyymmdd=20261201, toYyyymmdd=20271128 | 0 | 조회 뒤 빈 시트와 안내 문구 |
| Shipment Working Day | 1행 | Company=Ultium Cells LLC, Div=SELECT ALL, fromYyyymmdd=20261201, toYyyymmdd=20271128 | 1 | 셀 값 대조, 1행 편집 |
| Shipment Working Day | 2행 | Company=LG Energy Solution, Div=40 Mobility & IT Battery, 81 Automotive Battery, fromYyyymmdd=20261201, toYyyymmdd=20271128 | 2 | 2행 선택, 복사, 중복 검사 |
| Shipment Working Day | 3행 | Company=LGES Wroclaw Sp. z o.o., Div=SELECT ALL, fromYyyymmdd=20261201, toYyyymmdd=20271128 | 3 | 정렬, 필터, 붙여넣기 |
| Shipment Working Day | 5행 이상 | 찾지 못함 | - | 스크롤, Excel 내려받기, 여러 행 선택 |
| Shipment Working Day | 행이 가장 많은 조건 | Company=LG Energy Solution, Div=SELECT ALL, fromYyyymmdd=20261201, toYyyymmdd=20271128 | 3 | 조회 값 대조, 합계 |
| Shipment Working Day | 저장 시험용 | Company=LGES Wroclaw Sp. z o.o., Div=SELECT ALL, fromYyyymmdd=20261201, toYyyymmdd=20271128 | 3 | 저장, 삭제, 되돌리기 |
| Shipment Working Day | Division 81 | Company=LG Energy Solution, Div=81 Automotive Battery, fromYyyymmdd=20261201, toYyyymmdd=20271128 | 1 | Division 별 조회 |
| Shipment Working Day | Division 40 | Company=LG Energy Solution, Div=40 Mobility & IT Battery, fromYyyymmdd=20261201, toYyyymmdd=20271128 | 1 | Division 별 조회 |
| Shipment Working Day | Division 82 | Company=LG Energy Solution, Div=82 ESS Battery, fromYyyymmdd=20261201, toYyyymmdd=20271128 | 1 | Division 별 조회 |
| Shipment Working Day | Division 81_UC | Company=LGES Arizona ESS Inc., Div=81_UC Automotive Battery(UC), fromYyyymmdd=20261201, toYyyymmdd=20271128 | 0 | Division 별 조회 |
| Shipment Working Day | Division 81_HM | Company=LGES Arizona ESS Inc., Div=81_HM Automotive Battery(HM), fromYyyymmdd=20261201, toYyyymmdd=20271128 | 0 | Division 별 조회 |
| Shipment Working Day | Division 81_ST | Company=LGES Arizona ESS Inc., Div=81_ST Automotive Battery(ST), fromYyyymmdd=20261201, toYyyymmdd=20271128 | 0 | Division 별 조회 |
| Shipment Working Day | Division 81_HD | Company=LGES Arizona ESS Inc., Div=81_HD Automotive Battery(HD), fromYyyymmdd=20261201, toYyyymmdd=20271128 | 0 | Division 별 조회 |
| Shipment Working Day | Division 81_HG | Company=LGES Arizona ESS Inc., Div=81_HG Automotive Battery(HG), fromYyyymmdd=20261201, toYyyymmdd=20271128 | 0 | Division 별 조회 |
| calendar | 기본 조건 | endYyyymmdd=20271128, startYyyymmdd=20261201 | 435 | 첫 조회 |
| calendar | 조회 결과 없음 | 찾지 못함 | - | 조회 뒤 빈 시트와 안내 문구 |
| calendar | 1행 | 찾지 못함 | - | 셀 값 대조, 1행 편집 |
| calendar | 2행 | 찾지 못함 | - | 2행 선택, 복사, 중복 검사 |
| calendar | 3행 | 찾지 못함 | - | 정렬, 필터, 붙여넣기 |
| calendar | 5행 이상 | endYyyymmdd=20271128, startYyyymmdd=20261201 | 435 | 스크롤, Excel 내려받기, 여러 행 선택 |
| calendar | 행이 가장 많은 조건 | endYyyymmdd=20271128, startYyyymmdd=20211201 | 1000 이상 | 조회 값 대조, 합계 |
| calendar | 저장 시험용 | 찾지 못함 | - | 저장, 삭제, 되돌리기 |

## 조건별 행 수

| 시트 | 화면 칸 | 값 | 화면 글 | 행 수 | 소요(ms) | 후보 원천 | 비고 |
|---|---|---|---|---|---|---|---|
| Shipment Working Day | Company | AE00 | LGES Arizona ESS Inc. | 0 | 79 | dyn_facts.json combos |  |
| Shipment Working Day | Company | AU00 | LG CHEM AUSTRAILIA PTY LT | 0 | 41 | dyn_facts.json combos |  |
| Shipment Working Day | Company | AZ00 | LGES Arizona, Inc. | 0 | 39 | dyn_facts.json combos |  |
| Shipment Working Day | Company | EG00 | LG Ensol Europe GmbH | 0 | 39 | dyn_facts.json combos |  |
| Shipment Working Day | Company | GM00 | Ultium Cells LLC | 1 | 45 | dyn_facts.json combos |  |
| Shipment Working Day | Company | HD00 | L-H Battery Company, Inc. | 0 | 44 | dyn_facts.json combos |  |
| Shipment Working Day | Company | HG00 | HLBMA LLC | 0 | 41 | dyn_facts.json combos |  |
| Shipment Working Day | Company | HM00 | PT. HLI Green Power | 0 | 41 | dyn_facts.json combos |  |
| Shipment Working Day | Company | HQ00 | LG Energy Solution | 3 | 53 | dyn_facts.json combos |  |
| Shipment Working Day | Company | IL00 | LG ES India PVT.LTD | 0 | 41 | dyn_facts.json combos |  |
| Shipment Working Day | Company | MI00 | LGES Michigan Inc. | 3 | 53 | dyn_facts.json combos |  |
| Shipment Working Day | Company | NA00 | LGES Battery (Nanjing) | 3 | 53 | dyn_facts.json combos |  |
| Shipment Working Day | Company | NB00 | LGES Tech (Nanjing) | 3 | 53 | dyn_facts.json combos |  |
| Shipment Working Day | Company | NJ00 | LGES (Nanjing) | 3 | 53 | dyn_facts.json combos |  |
| Shipment Working Day | Company | ST00 | NextStar Energy Inc. | 0 | 40 | dyn_facts.json combos |  |
| Shipment Working Day | Company | VT00 | LGES Vertech Inc | 0 | 40 | dyn_facts.json combos |  |
| Shipment Working Day | Company | WA00 | LGES Wroclaw Sp. z o.o. | 3 | 52 | dyn_facts.json combos |  |
| Shipment Working Day | Div | 81 | 81 Automotive Battery | 0 | 41 | dyn_facts.json combos |  |
| Shipment Working Day | Div | 40 | 40 Mobility & IT Battery | 0 | 40 | dyn_facts.json combos |  |
| Shipment Working Day | Div | 82 | 82 ESS Battery | 0 | 40 | dyn_facts.json combos |  |
| Shipment Working Day | Div | 81_UC | 81_UC Automotive Battery(UC) | 0 | 40 | dyn_facts.json combos |  |
| Shipment Working Day | Div | 81_HM | 81_HM Automotive Battery(HM) | 0 | 41 | dyn_facts.json combos |  |
| Shipment Working Day | Div | 81_ST | 81_ST Automotive Battery(ST) | 0 | 41 | dyn_facts.json combos |  |
| Shipment Working Day | Div | 81_HD | 81_HD Automotive Battery(HD) | 0 | 41 | dyn_facts.json combos |  |
| Shipment Working Day | Div | 81_HG | 81_HG Automotive Battery(HG) | 0 | 40 | dyn_facts.json combos |  |

## 시트별 측정

| 시트 | PROC | 계정 | 잰 조건 | 미측정 | 후보 없는 인자 | 비고 |
|---|---|---|---|---|---|---|
| Shipment Working Day | PKG_SSP0005.P_SSP0005_GET_SHIPMENT_WORKING_DAY | minyonglee1 | 60 | 0 | 없음 | - |
| calendar | PKG_COM0000.P_SCP0009_GET_SHEET_CALENDAR_3SPAN | minyonglee1 | 3 | 0 | 없음 | - |

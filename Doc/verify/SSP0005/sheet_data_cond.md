# SSP0005 시트별 데이터 조건

- 측정 2026-12-02 07:30:53 · sqllog_calls.json GET 호출 재실행(TO-BE 사내 Oracle · AS-IS MSSQL .env.asis)
- Division 후보(combo_runtime.json) 81, 40, 82, 81_UC, 81_HM, 81_ST, 81_HD, 81_HG

| 시트 | 양쪽 행 있는 Div | TO-BE 행 있는 Div | TO-BE 최대 | AS-IS 최대 |
|---|---|---|---|---|
| Shipment Working Day | 없음 | 없음 | 0 (Div -) | 0 (Div -) |
| calendar | 없음 | 없음 | 2634 (Div ) | 0 (Div -) |

| 시트 | 종류 | Div | 조건 | TO-BE 행 | AS-IS 행 | 비고 | 측정 |
|---|---|---|---|---|---|---|---|
| Shipment Working Day | rec | 40 | fromYyyymmdd=20261201, companyId=AE00, toYyyymmdd=20271128 | 0 | None | 미측정(접속 없음) | 2026-12-02 07:30:54 |
| Shipment Working Day | rec | 40 | fromYyyymmdd=20261201, companyId=AU00, toYyyymmdd=20271128 | 0 | None | 미측정(접속 없음) | 2026-12-02 07:30:54 |
| Shipment Working Day | rec | 81,40,82,81_UC,81_HM,81_ST,81_HD,81_HG | fromYyyymmdd=20261201, companyId=AE00, toYyyymmdd=20271128 | 0 | None | 미측정(접속 없음) | 2026-12-02 07:30:54 |
| Shipment Working Day | rec | 40,82,81_UC,81_HM,81_ST,81_HD,81_HG | fromYyyymmdd=20261201, companyId=AE00, toYyyymmdd=20271128 | 0 | None | 미측정(접속 없음) | 2026-12-02 07:30:54 |
| Shipment Working Day | rec | 82,81_UC,81_HM,81_ST,81_HD,81_HG | fromYyyymmdd=20261201, companyId=AE00, toYyyymmdd=20271128 | 0 | None | 미측정(접속 없음) | 2026-12-02 07:30:54 |
| Shipment Working Day | rec | 81_UC,81_HM,81_ST,81_HD,81_HG | fromYyyymmdd=20261201, companyId=AE00, toYyyymmdd=20271128 | 0 | None | 미측정(접속 없음) | 2026-12-02 07:30:54 |
| Shipment Working Day | rec | 81_HM,81_ST,81_HD,81_HG | fromYyyymmdd=20261201, companyId=AE00, toYyyymmdd=20271128 | 0 | None | 미측정(접속 없음) | 2026-12-02 07:30:54 |
| Shipment Working Day | rec | 81 | fromYyyymmdd=20261201, companyId=AE00, toYyyymmdd=20271128 | 0 | None | 미측정(접속 없음) | 2026-12-02 07:30:54 |
| Shipment Working Day | rec | 81_ST,81_HD,81_HG | fromYyyymmdd=20261201, companyId=AE00, toYyyymmdd=20271128 | 0 | None | 미측정(접속 없음) | 2026-12-02 07:30:54 |
| Shipment Working Day | rec | 81_HD,81_HG | fromYyyymmdd=20261201, companyId=AE00, toYyyymmdd=20271128 | 0 | None | 미측정(접속 없음) | 2026-12-02 07:30:54 |
| Shipment Working Day | rec | 81,40 | fromYyyymmdd=20261201, companyId=AE00, toYyyymmdd=20271128 | 0 | None | 미측정(접속 없음) | 2026-12-02 07:30:54 |
| Shipment Working Day | rec | 81_HG | fromYyyymmdd=20261201, companyId=AE00, toYyyymmdd=20271128 | 0 | None | 미측정(접속 없음) | 2026-12-02 07:30:54 |
| calendar | rec |  | startYyyymmdd=20261201, endYyyymmdd=20271128 | 435 | None | 미측정(접속 없음) | 2026-12-02 07:30:53 |
| calendar | rec |  | startYyyymmdd=20241201, endYyyymmdd=20271128 | 1315 | None | 미측정(접속 없음) | 2026-12-02 07:30:53 |
| calendar | rec |  | startYyyymmdd=20211201, endYyyymmdd=20271128 | 2634 | None | 미측정(접속 없음) | 2026-12-02 07:30:53 |

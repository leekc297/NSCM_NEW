# 검사기 회귀 보고 — 2026-12-02 01:01

오라클: Doc\verify\_user_verdicts.csv (502건 · 판정오류/중복/대상아님만 검사) · 놓친결함 오라클 Doc\verify\_missed_oracle.csv
위반 합계: 1

## SSP0005 — 대조 3건 · 위반 1 · 놓친결함 오라클 0건 중 위반 0
- V-34e1b890 [판정오류]   — 검사기 원판정 FAIL 유지 — 사용자: '스냅샷 승인 Doc\verify\SSP0005\snap\golden\헤더_Shipment_Working_Da' · 현재 증거: [재실측 스냅샷 헤더] 기준 Doc\verify\SSP0005\snap\golden\헤더_Shipment_Working_Day.txt ↔ 실측 Doc\verify\SSP0005\snap\received\헤더_Shipment_Working_Day.txt

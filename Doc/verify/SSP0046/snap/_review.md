# 스냅샷 검토 SSP0046 — 2026-12-03 13:21

| 키 | 종류 | 범위 | 상태 | 골든 | 수신 | 차이 | 설명 |
|---|---|---|---|---|---|---|---|
| 조회조건_Div_40 | 조회조건 | Div 40 | NEW |  | Doc\verify\SSP0046\snap\received\조회조건_Div_40.aria.yml |  | 골든 없음 — 수신본 Doc\verify\SSP0046\snap\received\조회조건_Div_40.aria.yml 를 snap_validate.py 로 AS-IS 기대와 대조한 뒤 snap_approve.py 로 승인 · 조회영역 aria(35줄 · formItem 공통 조상) ·  |
| 버튼_Div_40 | 버튼 | Div 40 | NEW |  | Doc\verify\SSP0046\snap\received\버튼_Div_40.aria.yml |  | 골든 없음 — 수신본 Doc\verify\SSP0046\snap\received\버튼_Div_40.aria.yml 를 snap_validate.py 로 AS-IS 기대와 대조한 뒤 snap_approve.py 로 승인 · 버튼 바 aria(13줄) · 보이는 버튼 KOR,이 이민용,Ho |
| 헤더_Cell_Biz | 헤더 | Cell Biz | NEW |  | Doc\verify\SSP0046\snap\received\헤더_Cell_Biz.txt |  | 골든 없음 — 수신본 Doc\verify\SSP0046\snap\received\헤더_Cell_Biz.txt 를 snap_validate.py 로 AS-IS 기대와 대조한 뒤 snap_approve.py 로 승인 · 헤더 3행 · 칸 69 |
| 헤더_Pack_Biz | 헤더 | Pack Biz | NEW |  | Doc\verify\SSP0046\snap\received\헤더_Pack_Biz.txt |  | 골든 없음 — 수신본 Doc\verify\SSP0046\snap\received\헤더_Pack_Biz.txt 를 snap_validate.py 로 AS-IS 기대와 대조한 뒤 snap_approve.py 로 승인 · 헤더 3행 · 칸 69 |
| 팝업_Model | 팝업 | Model | NEW |  | Doc\verify\SSP0046\snap\received\팝업_Model.aria.yml |  | 골든 없음 — 수신본 Doc\verify\SSP0046\snap\received\팝업_Model.aria.yml 를 snap_validate.py 로 AS-IS 기대와 대조한 뒤 snap_approve.py 로 승인 · 팝업 aria(29줄) |
| 화면샷_1920 | 화면샷 | 1920 | NEW | Doc\verify\SSP0046\snap\golden\화면샷_1920.png |  |  | 골든 없음(승인 전) — 자동 생성 골든 후보 png 와 일치(maxDiffPixelRatio 0.002) · snap_approve.py 승인 전에는 판정필요 |
| 화면샷_1366 | 화면샷 | 1366 | NEW | Doc\verify\SSP0046\snap\golden\화면샷_1366.png |  |  | 골든 없음(승인 전) — 자동 생성 골든 후보 png 와 일치(maxDiffPixelRatio 0.002) · snap_approve.py 승인 전에는 판정필요 |

승인: `python tools/Harness/verify/snap_expect.py <ID>` → `snap_validate.py <ID>`(불일치 0 확인) → `snap_approve.py <ID> [--item 키] --by 이름 --opinion 사유`

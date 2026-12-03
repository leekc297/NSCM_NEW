# 요구 원장 판 초안: remediation-closure-symptom-reproduction.md

- 원본: `Doc/_rules_v2/hooks/remediation-closure-symptom-reproduction.md`
- 원본 sha256: `7e2009d27a63098e4e7838653be5a81e880aa2842d4838f80b1b5549a0df635c`
- 항목 1개, 상태 초안, 사람 확정 전이라 판정 기준으로 쓰지 않음
- 원문 줄과 바뀐 문장 대응: `Doc/vm_multi_project/p3/spec_draft/line_map.csv`

## H090 (BASE-TPL)

- 상태: 초안
- 원문 위치 3곳

- L18 [변환(일반 치환)] | CHAT-20260831-13 | "QTY ≥ 0 기능 정상 동작 안 함" | 저장 검증 V#11/#12 실존 확인 + 양성 테스트만으로 APPLIED 종결, 신고 증상은 한 번도 재현하지 않음 | 실체는 조회 옵션(Qty≥0 체크) 무효, 사용자가 수치(7,668→7,668 vs 요구 원장 2,136)로 재지적한 뒤에야 재현 → GET 필터가 셀 단위 `QTY=0` DELETE 로 오변환된 진짜 결함 발견([E20260831-QTYKEY]) |
- L48 [미해결] - `asis_mapping_gate.py` REQ 축: 2026-08-31 이후 채록 행 중 APPLIED/VERIFIED 인데 근거 칸에
- L54 [변환(용어표)] - hook #145 `verification-evidence-and-scale` (기대값=실측값 대입 금지: 동일 계보의 요구 원장 축) (2026-11-13 정정: 용어 대사표 → 요구 원장)

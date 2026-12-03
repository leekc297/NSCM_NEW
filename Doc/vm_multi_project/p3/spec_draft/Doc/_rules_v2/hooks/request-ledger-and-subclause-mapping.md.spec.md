# 요구 원장 판 초안: request-ledger-and-subclause-mapping.md

- 원본: `Doc/_rules_v2/hooks/request-ledger-and-subclause-mapping.md`
- 원본 sha256: `bc9957686c386c3544b1d8ce85659a128aa3fa758539738e7a8813922ced4827`
- 항목 1개, 상태 초안, 사람 확정 전이라 판정 기준으로 쓰지 않음
- 원문 줄과 바뀐 문장 대응: `Doc/vm_multi_project/p3/spec_draft/line_map.csv`

## H091 (BASE-TPL)

- 상태: 초안
- 원문 위치 8곳

- L3 [미해결] > 유형: 🅓 문서 hook + 기계 게이트 (asis_mapping_gate REQ 축 + ui_gate_runner 섹션 10)
- L34 [변환(용어표)] 4. 게이트 4중 FAIL: 원장 행의 요구 원장 미편입 / PENDING 잔존 / '구현' 행 판정신호 실측 불일치 /
- L35 [변환(용어표)] 원장↔요구 원장 상태 불합치: 어느 하나라도 = 화면 완료 선언 불가. (2026-11-13 정정: 용어 대사표 → 요구 원장)
- L45 [미해결] 9열 표: 게이트(`asis_mapping_gate.py::parse_request_ledger`)가 그대로 파싱한다:
- L65 [미해결] 2. 편입: `python _artifacts/_diagnostics/asis_mapping_gate.py --init <분석md...> <페이지폴더> --menu {MNU_ID}`
- L66 [변환(용어표)] → 요구 원장에 `## 보완요청(REQ) 축` 섹션 생성 (기입값 보존·멱등).
- L67 [변환(용어표)] 3. 실측 전이: 행별 판정신호 확정 → 실측 → 원장 상태/근거/사내/클라우드 갱신 + 요구 원장 REQ 행
- L74 [변환(용어표)] 게이트 신뢰 전 3종 FAIL 재현 의무: (a) 원장 행 1건 요구 원장 누락 (b) PENDING 1건 잔존

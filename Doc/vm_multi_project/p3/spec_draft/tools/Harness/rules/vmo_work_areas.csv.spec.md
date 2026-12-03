# 요구 원장 판 초안: vmo_work_areas.csv

- 원본: `tools/Harness/rules/vmo_work_areas.csv`
- 원본 sha256: `017cff36d8e8630c6f3379c502bfcd487b6d90da9c319371a0e49cec84389885`
- 항목 1개, 상태 초안, 사람 확정 전이라 판정 기준으로 쓰지 않음
- 원문 줄과 바뀐 문장 대응: `Doc/vm_multi_project/p3/spec_draft/line_map.csv`

## HR050 (BASE-TPL)

- 상태: 초안
- 원문 위치 5곳

- L2 [변환(일반 치환)] LOCKFACTS,요구 원장 잠금 사실 해석,^tools/Harness/verify/facts_lockrules\.py$|^tools/E2E/lib/condeval\.ts$|^tools/Harness/rules/lockfacts_scan_ignore\.csv$|^tools/Harness/verify/lockfacts_scan\.py$|^tools/Harness/prompts/vmo_work_lockfacts\.md$,covered,S16 잠금 해석(lockfacts_scan.py),tools/Harness/verify/lockfacts_scan.py,tools/Harness/prompts/vmo_work_lockfacts.md,2026-11-27 세션 T678~T686 이관,2026-11-27 11:01
- L7 [미해결] FACTS,요구 원장 사실 추출기(잠금 외),^tools/Harness/verify/facts_\w+\.py$|^tools/Harness/verify/asis_sem\.py$|^tools/AsisFacts/|^tools/Harness/rules/facts_scan_ignore\.csv$|^tools/Harness/prompts/vmo_work_facts\.md$,covered,요구 원장 사실 미해결 묶음(facts_scan.py),tools/Harness/verify/facts_scan.py,tools/Harness/prompts/vmo_work_facts.md,2026-11-28 VMO 개선안 20261128093534_SELF(세션 2, 편집 25 반복 이관),2026-11-28 09:48
- L9 [대상 아님] 신규 프로젝트 대상 아님. 단계 2 AS-IS 실측 없음(플랜 3.8.2)
- L24 [미해결] TOOLS,환경·DB 접속·동기화·로컬 도구,^tools/(?:Env|DbConn|CommonSync|AsisLocal)/|^scripts/rules/,covered,도구 결함(VERIFY 영역 toolhealth_scan.py 가 함께 봄),,,2026-11-30 사용자 지시 'VMO 로 옮기기',2026-11-30 10:40
- L25 [미해결] ASIS,요구 원천(문서, 위치),^GSCM,ignore,,,,읽기 전용

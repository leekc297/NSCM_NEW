# 요구 원장 판 초안: screen-entry-asis-baseline.md

- 원본: `Doc/_rules_v2/hooks/screen-entry-asis-baseline.md`
- 원본 sha256: `0a6aa39324a0b566b16b357066ffe3339e117eb58f59a0570d8cb93a0f80ef55`
- 항목 1개, 상태 초안, 사람 확정 전이라 판정 기준으로 쓰지 않음
- 원문 줄과 바뀐 문장 대응: `Doc/vm_multi_project/p3/spec_draft/line_map.csv`

## H101 (BASE-TPL)

- 상태: 초안
- 원문 위치 11곳

- L1 [대상 아님] 신규 프로젝트 대상 아님. AS-IS DB 조회 메뉴 숨김(플랜 3.8.3)
- L4 [변환(일반 치환)] > 신규 화면 작업 진입 (룰 25 §0.5) 또는 DB 오류 발생 시 요구 원장 원본 cross-check 자동 실행.
- L17 [변환(일반 치환)] 3. Row 수 불일치 의심 시: 화면 결과 요구 원장 와 다름 신고
- L26 [미해결] `_artifacts/_diagnostics/_mapping_asis_tobe.csv` 에 신규 화면의 SP / 테이블 매핑 1줄 이상 추가.
- L61 [미해결] ./_artifacts/_diagnostics/sp_body_diff.sh <ASIS_SP> <TOBE_PKG>
- L69 [대상 아님] 신규 프로젝트 대상 아님. AS-IS DB 조회 메뉴 숨김(플랜 3.8.3)
- L73 [변환(일반 치환)] | Row count diff | `<TABLE>` | OK (요구 원장 1234 / To-Be 1234) |
- L75 [변환(일반 치환)] | SP body diff | `SP_X` | 차이 있음 (요구 원장 240 lines / To-Be 195 lines), 검토 필요 |
- L95 [미해결] - [ ] `_mapping_asis_tobe.csv` 에 신규 화면 1줄 이상 추가
- L98 [미해결] - [ ] (해당 시) `sp_body_diff.sh` 결과 검토 + `__asis-mapping__.md ## DB Baseline` 섹션 작성
- L105 [대상 아님] 신규 프로젝트 대상 아님. AS-IS DB 조회 메뉴 숨김(플랜 3.8.3)

# BASE-TPL 행 단위 자리표시 초안

- 작성 2026-12-02 22:14, 개선안 20261202204500_SELF
- 상태: 사용자 확인 대기. 계층 파일 `Doc/vm_multi_project/p3/layers/<이름>/rows_BASE-TPL.json` 5개는 원문 행 그대로 둠
- 형식 정본: `Doc/vm_multi_project/p3/inherit_format.md` 2.3절, 3절, 5절. 자리표시 규칙은 `../make_tpl_draft.py` make_tpl 그대로 씀
- 값 파일 `Doc/vm_multi_project/p3/nscm_values.json`, 이름 사전 `Doc/vm_multi_project/p3/placeholders.csv`

## 파일

| 파일 | 원문 | 행 | 변수 있는 행 | 자리표시 |
|---|---|---:|---:|---:|
| tobe_rule_registry.json | tools/Harness/rules/tobe_rule_registry.csv | 59 | 59 | 118 |
| user_rules.json | tools/VibeManager/user_rules.json | 25 | 24 | 50 |
| quick.json | tools/VibeManager/quick.json | 25 | 8 | 28 |
| user_checks.json | tools/VibeManager/user_checks.json | 6 | 6 | 14 |
| steps.json | tools/VibeManager/steps.json | 5 | 5 | 136 |
| make_rows_draft.py | 생성, 대조. `python -u make_rows_draft.py --verify` 는 대조만 함 | | | |
| manifest_rows.json | 파일마다 행 수, 변수 0개 행 키, 계층 파일 sha256 | | | |

- 행 칸: key, ord, item_id(분류표 번호), asset_class, title, status, names(쓰는 변수), replaced(이름별 바꾼 수), unused_names, src_sha256(원문 행), tpl(자리표시 판)
- item_id: user_rules 는 `UR-` + 키, user_checks 는 `UC-` + 키, quick 은 4계층 행을 ord 순으로 센 Q001~. quick 25행은 분류표 title 이 행 글자에 있는지 대조함

## 변수 0개 행 18개

- 이름 사전 '쓰는 행' 에 이 행이 없어 자리표시가 0개임. tpl = 원문 행 그대로
- user_rules R184(UR-R184)
- quick Q006, Q008, Q050, Q051, Q053, Q055, Q057, Q074, Q075, Q076, Q077, Q078, Q091, Q092, Q093, Q095, Q099
- 이름 사전 보완 여부는 확인 필요

## 대조 결과(2026-12-02 22:14)

- 행마다 `vibe_merge.render_text(tpl, nscm_values.json)` = 계층 파일 행 text 글자 일치 120/120
- 되돌리기: 이 폴더 삭제

# BASE-TPL 자리표시 기준 파일 초안

- 작성 2026-12-02 21:58, 개선안 20261202204459_SELF
- 상태: 사용자 확인 대기. 원문 파일과 실행 hook 은 고치지 않음
- 형식 정본: `Doc/vm_multi_project/p3/inherit_format.md` 2.3절(자리표시), 5절(`{{lb}}`)
- 값 파일: `Doc/vm_multi_project/p3/nscm_values.json`. 이름 사전: `Doc/vm_multi_project/p3/placeholders.csv`

## 대상

| 구분 | 파일 수 | 파일 |
|---|---:|---|
| 룰 hook 문서 | 11 | `Doc/_rules_v2/hooks/` 12개 중 request-ledger-and-subclause-mapping.md 를 뺀 11개 |
| 하네스 규칙 | 6 | `tools/Harness/rules/` _candidates.md, app_level_scope.csv, edit_meta_rule.csv, improve_discover_ignore.csv, sp_replaced.csv, vmo_work_areas.csv |
| 하네스 프롬프트 | 3 | `tools/Harness/prompts/` vmo_work_chkspeed.md, vmo_work_gencand.md, vmo_work_toolhealth.md |
| VM 규칙 문서 | 1 | `tools/VibeManager/rules/40_SEARCH_COND.md` |
| 실행 hook 초안 | 1 | `.claude/hooks/check-work-mode.ps1`. 55줄 nscm-fe, nscm-be 2곳. 실제 hook 반영은 사람 결정 뒤 |

- 행 방식 5개(tobe_rule_registry.csv, quick.json, steps.json, user_checks.json, user_rules.json)는 개선안 20261202204500_SELF 대상이라 뺌
- 뺀 파일 1개: `Doc/_rules_v2/hooks/request-ledger-and-subclause-mapping.md`. 97줄에 줄바꿈이 아닌 CR 1개(`= \remediation-closure` 의 `\r`)가 있어 inherit_format.md 4절로 자리표시 방식을 쓸 수 없음. 원문 CR 을 고칠지는 확인 필요

## 파일

| 파일 | 내용 |
|---|---|
| make_tpl_draft.py | 초안 생성, 합치기 대조. `python -u make_tpl_draft.py --verify` 는 대조만 함 |
| manifest_tpl.json | 파일마다 mode text, layer BASE-TPL, 원문 sha256, 줄바꿈, BOM, 쓴 이름, 바꾼 수. skipped 에 뺀 파일과 사유 |
| replace_report.csv | 파일, 이름별 바꾼 수와 줄 번호 |
| 원문 경로와 같은 하위 폴더 | 기준 파일 22개 |

## 바꾸는 규칙

- 이름 사전의 '쓰는 행' 에 그 파일이 있는 이름만 씀. 긴 값부터 바꿈
- 값 앞뒤가 영문자, 숫자, `_` 이면 바꾸지 않음. 화면 ID 는 앞뒤 `_` 를 허용함(`SP_DMF0099_GET_DATA`)
- 화면 ID 앞머리 `SCP`, `SSP` 는 뒤에 숫자가 와도 바꿈. 사전에 없는 화면 ID 는 `{{screenPrefix.SCP}}0099` 모양이 됨

## 대조 결과(2026-12-02 21:58)

- 합친 결과 sha256 = 원문 22/22, 자리표시 합계 704개, 대상 23개 = 초안 22개 + 뺀 파일 1개
- 되돌리기: 이 폴더 삭제

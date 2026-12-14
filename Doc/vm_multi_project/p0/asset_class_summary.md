# asset_class 합본 집계

- 작성 2026-12-02 12:48, 건수 갱신 2026-12-13 21:36(asset_class.csv 2026-12-13 20:46 판 기준), 원본 `asset_class_parts/` 부분표 5개
- 합본 `asset_class.csv` 1,482행, 열 12개(part, part_file, file, item_id, title, kind, class, pack, asis_dep, evidence, method, confirm)
- 확인 필요 = confirm 열 Y. 부분표 1·3·4·5 에서 BASE-TPL 행은 전부 Y임

## 부분표별 건수

| 부분 | 부분표 | 대상 | 행 수 | BASE | BASE-TPL | PACK | PROJECT | AS-IS 의존 Y | 확인 필요 Y | confirm 미기재 |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | hooks.csv | 룰 hook 157종 | 157 | 1 | 12 | 144 | 0 | 100 | 108 | 0 |
| 2 | tobe_rules.csv | tobe_rule_registry 357행 | 357 | 33 | 59 | 26 | 239 | 279 | 0 | 357 |
| 3 | rules_hooks.csv | 하네스 규칙, 프롬프트, 실행 hook, .claude/rules, VM 규칙, user_rules, user_checks, 하네스 프롬프트 예제 문서 | 512 | 331 | 44 | 42 | 95 | 173 | 107 | 0 |
| 4 | tools.csv | tools/Harness/verify, tools/E2E/lib, E2E 스펙 4종 | 313 | 48 | 116 | 71 | 78 | 205 | 174 | 0 |
| 5 | vm_items.csv | steps.json, quick.json, VMO 점검 S, 감시 R | 143 | 75 | 22 | 18 | 28 | 27 | 42 | 0 |
| 합계 | | | 1,482 | 488 | 253 | 301 | 440 | 784 | 431 | 357 |

## 확인 필요 건수(분류별)

| 분류 | 확인 필요 Y | N | 미기재 |
|---|---:|---:|---:|
| BASE | 16 | 439 | 33 |
| BASE-TPL | 194 | 0 | 59 |
| PACK | 121 | 154 | 26 |
| PROJECT | 100 | 101 | 239 |

## 합본 규칙

- 부분표 2 는 file 열이 없어 `tools/Harness/rules/tobe_rule_registry.csv` 로 채움. item_id = rule_id, kind = 'TO-BE 룰(kind, scope, 출처)'
- 부분표 2 의 asis_evidence 는 evidence 뒤에 'AS-IS 근거:' 로 붙임. method 는 '행 제목·원문의 공통 원리와 NSCM 값, AS-IS 언급 확인' 으로 채움
- 부분표 2 에는 confirm 열이 없어 비워 둠. 다른 부분표 기준(BASE-TPL = 확인 필요)을 쓰면 59건이 확인 필요에 더해짐. 미확인
- 부분표 1 의 asis_lines, quote, asis_quote, disposition 은 evidence 뒤에 붙임. disp_class 열은 합본에 넣지 않음
- 근거 줄 = evidence 열, 판정 방법 = method 열

## 검증

- 합본 행 수 1,482 = 부분표 행 수 합 1,480(157 + 357 + 510 + 313 + 143) + 합본에만 있는 부분 3 행 2건(HR052, HP050)
- 빈 class 칸 0건, (part, file, item_id) 중복 0건
- 부분표 5 의 class 12건은 합본에서 BASE-TPL → BASE 로 바뀜. `asset_class_parts/vm_items.csv` 는 종전 값(BASE 63, BASE-TPL 34)임. 위 표는 합본 기준

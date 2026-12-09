# P12 SmartMES·SmartHR 참고 개념과 도메인 팩 반영 위치

근거: 결정 D17(`Doc/VM_MULTI_PROJECT_PLAN_20261202.md` 609줄), 3.9.1절(223~229줄), 위험 표 585줄. 사용 범위는 개념 3가지이고 코드, 규칙 문구, UI 패턴 HTML 은 옮기지 않음.

## 읽은 자료

| 자료 | 경로 | 읽은 시각 | 방법 |
|---|---|---|---|
| SmartMES 업종 구성 | leekc297/SmartMES `database/procedures/12_INDUSTRY_CONFIG.sql` | 2026-12-02 10:58 | GitHub API 읽기(플랜 3.9.1 기록) |
| SmartMES 규모 구성 | leekc297/SmartMES `docs/design/SAAS_STRATEGY.md` | 2026-12-02 10:58 | GitHub API 읽기(플랜 3.9.1 기록) |
| SmartMES UI 패턴 | leekc297/SmartMES `docs/design/ui-patterns` 9개 | 2026-12-02 10:58 | GitHub API 읽기(플랜 3.9.1 기록) |
| SmartHR | leekc297/SmartHR `docs/legacy-pb` | 2026-12-02 10:58 | GitHub API 읽기(플랜 3.9.1 기록). 개념 추출 대상 아님 |
| 도메인 팩 | `tools/packs/domain/mes`, `tools/packs/domain/scm` 파일 59개 | 2026-12-09 01:15 | 저장소 파일 읽기 |

원격 파일은 저장소에 두지 않음. 대조가 필요하면 `copy_check.py --fetch` 가 임시 폴더(`%TEMP%/vm_p12_smartmes`)에만 받음.

## 개념 3가지와 팩 반영 위치

| 개념 | SmartMES 에서 본 내용 | 팩 반영 위치 | 팩에서 바꾼 점 |
|---|---|---|---|
| 업종 3계층 | 표준 템플릿 → 회사별 적용 → 런타임 반영. 업종 변경은 비교 → 일괄 적용 → 스냅샷 복구 | `tools/packs/domain/mes/industry/` 4개, `tools/packs/domain/scm/industry/` 4개(금속가공, 전자부품, 식품, 의약품). 항목 trace_unit, process_type, inspections, regulations, entity_add | 런타임 전환 테이블과 SP 없음. 생성 시점 프로필로 정하고 바꾸면 차이 원장 → 재생성 BATCH JOB(플랜 3.9.2) |
| 규모별 모듈 묶음 | SaaS 플랜 4단계(Lite 2모듈, Basic 3모듈, Standard 5모듈, Pro 전 모듈) | `tools/packs/domain/mes/modules.csv` 28행, `tools/packs/domain/scm/modules.csv` 19행의 include_S, include_M, include_L, include_E 칸. 항목별 min_grade(industry, ui_patterns, needs.json) | 요금제 단계 대신 규모 등급 S, M, L, E(플랜 3.9.4). 모듈 단위 대신 화면 단위로 필수, 선택 표시 |
| 업무 유형별 UI 패턴 | 지시, 실적, 터치 실적, 모니터링, TV 모니터링, 복합 실적, 복합 모니터링 | `tools/packs/domain/mes/ui_patterns/` 11개, `tools/packs/domain/scm/ui_patterns/` 6개. 묶음 `bundles.json` | HTML 화면 대신 영역(areas), 조회 조건(conditions), 대상 화면(screens) JSON 정의. 패턴 이름은 query_grid, master_detail, result_input, field_input, monitoring, dashboard, kanban, calendar, gantt, plan_edit, print |

## 복사 없음 검사

| 항목 | 값 |
|---|---|
| 스크립트 | `Doc/vm_multi_project/p12/copy_check.py` |
| 기준 | 팩 파일 문장과 참고 파일 문장의 어절 8개 이상 연속 일치 건수 |
| 대상 | 팩 `tools/packs/domain/**` 의 .csv, .json, .md(`_lib`, .bak 제외) |
| 참고 | `12_INDUSTRY_CONFIG.sql`, `SAAS_STRATEGY.md`, `ui-patterns` 9개 |
| 결과 파일 | `Doc/vm_multi_project/p12/copy_check.json`(일치 원문은 앞 8어절만 적음) |
| 합격 | 일치 0건, 종료 코드 0 |
| 미측정 | 참고 파일 없음이면 종료 코드 2, 상태 ref_missing |

2026-12-09 01:15 실행 결과: 팩 파일 59개, 참고 파일 0개, 상태 ref_missing. 이 세션에서 `gh api`, `git ls-remote` 가 권한 승인 대기로 막혀 원격 파일을 받지 못함. 대조 일치 건수는 미측정.

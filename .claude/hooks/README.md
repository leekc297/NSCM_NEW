# `.claude/hooks/` — Claude Code 강제 실행 Hook (2026-11-30 동기화 — 실측 12 스크립트 + 하네스 hook 3 = `settings.json` 연결 15, `settings.local.json` 1)

## 목적

룰 문서(`Doc/_rules_v2/hooks/*.md`)는 **AI 가 읽고 지키는 가이드("문서 hook")**.
이 폴더의 스크립트는 **harness 가 자동 실행하는 차단/주입("실행 hook")** — AI 의지와 무관, `exit 2` 시 도구 호출 차단.

> ⚠️ **용어(R-8)**: 문서 hook **157종**(`Doc/_rules_v2/hooks/*.md` 2026-11-25 실측 · 수의 단일 출처 = RULESET_MASTER 상단) vs 실행 hook **12 스크립트 + 하네스 3**(`settings.local.json` 1 별도)은 **별개**. 단일 진입·전체 카탈로그 = `Doc/_rules_consolidation/RULESET_MASTER.md`.

## 파일 구성 (실제 wiring = `../settings.json` 기준 — 이 폴더 12 스크립트 · `tools/Harness/hooks` 3 스크립트 · 연결 15, `settings.local.json` 1, 2026-11-30 실측)

| 파일 | 이벤트 | 차단/동작 | 위반 exit |
|---|---|---|:---:|
| `attach-context.{ps1,sh}` | **UserPromptSubmit** | (차단 없음) **v3 2026-10-12**: `!lite`/`!full` 또는 질의 판별 → **LITE** 는 1줄 안내만 / **FULL** 은 anti-simplification + `TRIGGER_ROUTER.md`(MASTER §2 추출본) + 키워드별 진입 hook 첨부, T01/T01M 은 `UI_MANDATORY_CHECKLIST.md`(§3 추출본) 추가, 합계 120KB 상한(초과분은 경로 안내). RULESET_MASTER 전문(159KB) 첨부 **중단**. ⚠ `.sh` 는 구 v2 로직(미동기) | 0 |
| `block-dev-commands.{ps1,sh}` | **PreToolUse (Bash)** | local `pnpm/turbo/eslint` 차단 (`ALLOW_PNPM=1` 우회) | deny |
| `check-work-mode.ps1` | **PreToolUse (Write/Edit/MultiEdit/NotebookEdit/Bash/PowerShell)** | **2026-11-02 신설** — 작업 모드 DB MODE(`tools/Harness/harness.json` repairScope=DB_ONLY)면 `nscm-fe`·`nscm-be` 수정 차단. Bash 는 명령 문자열 패턴만 판정(cd 후 상대경로·스크립트 내부 쓰기는 못 잡음). UI/DB MODE·설정 읽기 실패 = 통과 | 2 |
| `check-plan-before-test.ps1` | **PreToolUse (Bash/PowerShell)** | **2026-11-25 신설** 사용자 지시 "필요한 작업이 있으면 먼저 전체를 진행하고 테스트". `tools/Harness/plan_state.json` 에 남은 구현 항목이 있으면 화면 측정·통합 시험(run_verify, checklist_run, row_run, e2e_suite, eg_chain, run-e2e, playwright test) 거부. `--selftest` 통과, 우회 `ALLOW_TEST_BEFORE_PLAN=1`(사용자가 지금 시험하라고 한 때만). 룰 `Doc/_rules_v2/hooks/plan-complete-before-test.md` | deny |
| `check-msg-create.js` | **PreToolUse (Bash/PowerShell/Write/Edit/MultiEdit)** | **2026-12-09 신설** 사용자 지시 "BATCH JOB, VM 에서 MSG 를 생성하는 케이스가 있으면 생성하지 않도록. 생성 시 사용자 확인 후 데이터 생성". 명령 또는 명령에 나온 .sql/.py/.js 파일에 문구 마스터(SCM_ADM_MSG_M) INSERT, MERGE 가 있고 같은 내용 지문의 승인(24시간)이 없으면 막고 확인 요청을 `.vibe/orch/msg_requests.json` 에 남김. 확인 = VM 결정 팝업(승인 시 VM 이 명령 1번 실행) 또는 `node tools/VibeManager/msg-guard.js approve|run <ID>`(VM 자동 세션 VIBE_ORCH, VIBE_HARNESS 에서는 거부). 규칙 본체 `tools/VibeManager/msg-guard.js`, 파이썬 판 `tools/DbConn/msg_guard.py`(run_sql.py --commit 종료코드 4). 시험 `tools/VibeManager/test/t_msg_guard.js` | deny |
| `check-rules-read.ps1` | **PreToolUse (Write/Edit/MultiEdit)** | **2026-10-12 신설** — 대상 경로별 필수 룰 hook 을 이 세션에서 읽었는지(Read 호출 또는 attach 첨부) transcript 로 검사, 미열람 시 차단 + Read 경로 안내. FE pages / FE packages / BE / `_artifacts` SQL·PY 4분류. 우회 `NSCM_SKIP_RULE_READ=1`(보고 의무) | 2 |
| `check-dbeaver-sql.{ps1,sh}` | **PostToolUse (Write/Edit/MultiEdit)** | `*_DBeaver*.sql` SQL*Plus 토큰 | 2 |
| `check-notnull-insert.{ps1,sh}` | **PostToolUse** | `**/sql/*.sql` INSERT NOT NULL 누락 (하드코딩 6 테이블) | 2 |
| `check-fe-import.{ps1,sh}` | **PostToolUse** | `.tsx` 금지 import + `as unknown as` 경고 | 2 / 1 |
| `check-ui-gates.ps1` | **PostToolUse** | 페이지 ts/tsx G-A~G-G (자체 행상태 / call-proc 무판정 / 감사키 빈값 / util 미배선 / 모달 확정버튼 / 콤보 빈 catch / 콤보 quoting) | 2 / 1 |
| `check-meta-sql.ps1` | **PostToolUse** | `SHEET_COLUMNS` INSERT/UPDATE 값 단언 (CTRL 화이트리스트 / INPUT_TP_CD / 전면 IM) | 2 / 1 |
| `check-db-fresh-source.ps1` | **PostToolUse** | `_artifacts/**/*.sql` DDL `SOURCE-FRESH` 24h / `*.py` DB 재조회+`FRESH-GATE` (hook #152) | 2 |
| `auto-improve-on-stop.js`(settings.local.json) | **Stop** | 개선 세션 턴 종료 때 맡은 세션 없는 VMO 대기 개선안과(2026-11-27 개선안 20261127105120_SELF 추가) 개선안 없는 자가진단 실패(열린 R12 사건)가 있으면 이어서 진행하게 함. 같은 후보 2번이면 멈춤 허용. BATCH JOB 목록의 안과 마무리 뒤로 미룬 안은 뺌(2026-11-30 개선안 20261130104101_SELF) | block |
| `check-vm-doc-style.py` | **PostToolUse (Write/Edit/MultiEdit)** | 2026-11-27 신설(사용자 승인 10:26, 개선안 20261126172039_SELF). `tools/VibeManager/*.js` 편집 직전과 직후의 문장 규칙 위반(`tools/Docs/doc_style.py` scan)을 비교해 새 위반을 추가 컨텍스트로 알림. 2026-12-14 부터 고친 파일 1개의 정의 안 된 이름(`selfcheck-s1.js --undef`)도 같이 알림(개선안 20261210200115_SELF). 막지 않음 | 0 |
| `tools/Harness/hooks/check-asis-harness.ps1` | **PostToolUse (Write/Edit/MultiEdit)** | 하네스 게이트 — 저장 즉시 `check.js`; BLOCK 은 차단, WARN 은 추가 컨텍스트 (상세 `tools/Harness/README.md`) | 2 |
| `tools/Harness/hooks/harness-gen-context.ps1` | **UserPromptSubmit** | (차단 없음) 화면ID + 생성 의도면 하네스 절차·GEN_NOTES 첨부 | 0 |
| `tools/Harness/hooks/harness-stop-gate.ps1` | **Stop** | 바뀐 화면 폴더에 `--final`(미구현 0) 요구 — 아니면 종료 차단. DB MODE 는 건너뜀(2026-11-19 · 기준선 `tools/Harness/gate_baseline.tsv`) | 2 |

> 정정 (2026-11-13 전수 점검): 이 폴더 **10 스크립트**(10-12 의 "9" 뒤 11-02 `check-work-mode` 추가분이 제목에 반영 안 됐음) + 하네스 hook 3종 행 추가(연결은 돼 있었으나 이 표에 없었음). `.sh` parity 는 attach-context·block-dev-commands·check-dbeaver-sql·check-notnull-insert·check-fe-import 5종만 존재 — 나머지 6종(check-ui-gates · check-meta-sql · check-db-fresh-source · check-rules-read · check-work-mode · check-plan-before-test) Linux 미지원(2026-11-26 check-plan-before-test 추가 반영).
> 검증 일괄 실행: `powershell -File scripts\rules\verify_hooks.ps1` (구문·LITE/FULL 판별·rules-read 차단·추출본 drift·상시 컨텍스트 크기).

## OS 환경 (R-7)

- **Windows (현재 wiring)**: `settings.json` 이 `powershell ... -File ....ps1` 호출. 14개 ps1 모두 존재(2026-11-26 실측).
- **Linux/Mac/클라우드**: `.sh` 5종 완비 (2026-06-18 `block-dev-commands.sh` 신설로 parity 완성). 전환 시 `settings.json` 의 각 `command` 를 교체:
  ```diff
  - "command": "powershell -NoProfile -ExecutionPolicy Bypass -File C:/Projects/NSCM/.claude/hooks/check-dbeaver-sql.ps1"
  + "command": "bash /your/path/NSCM/.claude/hooks/check-dbeaver-sql.sh"
  ```
  bash 스크립트는 Python 3 가 PATH 에 있어야 함 (JSON 파싱 + 정규식).
  > ⚠️ ps1 과 sh 를 **동시에 wiring 하지 말 것** (반대 OS 에서 실패/중복 실행). OS 당 한쪽만.

## 유지보수 주의 (진단 G-1)

- `check-notnull-insert` 의 대상 테이블 6종은 **ps1+sh 양쪽에 하드코딩**. 새 NOT NULL 테이블 추가 시 두 파일 모두 수정.
- `attach-context` 의 키워드 그룹·첨부 경로는 2026-06-18 갱신 (RULESET_MASTER 단일 진입 + UI mandatory/T01M 추가).

## 비활성화 (롤백)

`.claude/settings.json` 에서 `hooks` 키 제거 → 즉시 비활성화. 스크립트 삭제 불필요.

## 룰 추가 시

1. `check-<name>.{ps1,sh}` 작성 (양 OS) 2. `settings.json` 의 해당 이벤트 배열에 추가 3. 차단 테스트.

## 참조

- 단일 진입/전체 카탈로그: `Doc/_rules_consolidation/RULESET_MASTER.md`
- 진단/권고: `Doc/_rules_consolidation/00_DIAGNOSIS_진단보고서.md`
- 문서 hook 본문: `Doc/_rules_v2/hooks/` (157 · 2026-11-26 실측)
- 전수 점검·정리안: `Doc/_rules_consolidation/2026-11-13_INVENTORY_정리안.md` · 재점검 `python scripts/rules/inventory_check.py`

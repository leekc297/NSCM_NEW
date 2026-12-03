# P3 분류 확인 질문 목록

- 작성 2026-12-02 20:50, 원본 Doc/vm_multi_project/p0/asset_class.csv 1,441행
- 대상 = 확인 필요 Y 429행 + TO-BE 룰 원장 BASE-TPL 중 확인 칸이 빈 59행, 합계 488행
- 파일 353개로 묶음. 행마다 회신은 questions.csv 회신 열에 BASE-TPL, BASE, PACK, PROJECT 중 하나로 적음
- 회신 전 행은 원문 그대로 둠. 근거 줄 원문은 questions.csv 근거 줄 열에 있음

## 선택지별로 바뀌는 기준 파일

| 선택 | 바뀌는 기준 파일 |
|---|---|
| BASE-TPL | 자리표시 기준 파일 생성, NSCM 값은 NSCM 값 파일로 이동 |
| BASE | 원문을 공용 기준 파일로 복사 |
| PACK | 팩 열에 적힌 기술 팩 파일로 이동 |
| PROJECT | NSCM 프로젝트 파일에 원문 유지 |
| 회신 없음 | 원문 그대로 둠 |

## 부분표별 건수

| 부분 | 부분표 | 대상 | 질문 행 | BASE | BASE-TPL | PACK | PROJECT |
|---|---|---|---:|---:|---:|---:|---:|
| 1 | hooks.csv | 룰 hook 문서 | 108 | 0 | 12 | 96 | 0 |
| 2 | tobe_rules.csv | TO-BE 룰 원장 | 59 | 0 | 59 | 0 | 0 |
| 3 | rules_hooks.csv | 하네스 규칙, 프롬프트, 실행 hook, VM 규칙 | 105 | 0 | 42 | 9 | 54 |
| 4 | tools.csv | 검사 도구, E2E | 174 | 1 | 116 | 3 | 54 |
| 5 | vm_items.csv | VM 단계, 빠른 실행, VMO 점검, 감시 | 42 | 0 | 34 | 8 | 0 |
| 합계 | | | 488 | 1 | 263 | 116 | 108 |

## 파일별 질문

### .claude/hooks/README.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q001 | `EH001` | `'.claude/hooks/' — Claude Code 강제 실행 Hook (2026-11-30 동기화 — 실측 12 스크립트 + 하네스 hoo…` | PROJECT | `react-fe/playwright` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### .claude/hooks/attach-context.ps1 (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q002 | `EH002` | `Claude Code UserPromptSubmit hook — 프롬프트 키워드에 따라 룰 문서 자동 첨부 (v3, 2026-10-12 재구성)` | PROJECT | `csharp-winforms/oracle/wijmo` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### .claude/hooks/attach-context.sh (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q003 | `EH003` | `Claude Code UserPromptSubmit hook — 키워드 → 룰 문서 자동 첨부 (bash 버전)` | PROJECT | `csharp-winforms/oracle/wijmo` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### .claude/hooks/block-dev-commands.ps1 (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q004 | `EH005` | `Claude Code PreToolUse hook — local 환경에서 실수로 실행되면 안 되는 명령 차단` | PROJECT | `react-fe` | N | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### .claude/hooks/block-dev-commands.sh (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q005 | `EH006` | `Claude Code PreToolUse hook (bash) — local 환경 실수 실행 차단` | PACK | `react-fe` | N | 기술 팩(react-fe)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### .claude/hooks/check-db-fresh-source.ps1 (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q006 | `EH007` | `Claude Code PostToolUse hook — DB 작업 최신 원문 기준 강제 (hook #152 db-source-refresh-be…` | PROJECT | `oracle` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### .claude/hooks/check-meta-sql.ps1 (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q007 | `EH012` | `Claude Code PostToolUse hook — SHEET_COLUMNS 메타 SQL 값 단언 (2026-08-07 신설)` | PROJECT | `oracle` | N | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### .claude/hooks/check-notnull-insert.ps1 (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q008 | `EH013` | `Claude Code PostToolUse hook — INSERT 문에서 NOT NULL 컬럼 누락 차단` | PROJECT | `oracle` | N | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### .claude/hooks/check-notnull-insert.sh (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q009 | `EH014` | `Claude Code PostToolUse hook — NOT NULL 컬럼 누락 차단 (bash 버전)` | PROJECT | `oracle` | N | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### .claude/hooks/check-plan-before-test.ps1 (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q010 | `EH015` | `Claude Code PreToolUse hook — 계획한 구현을 다 끝내기 전에 화면 측정·통합 시험 금지 (2026-11-25 사용자 지시…` | PACK | `playwright` | N | 기술 팩(playwright)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### .claude/hooks/check-rules-read.ps1 (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q011 | `EH016` | `Claude Code PreToolUse hook — 필수 룰 hook 미열람 상태의 파일 작성 차단 (2026-10-12 신설)` | PROJECT | `oracle` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### .claude/hooks/check-ui-gates.ps1 (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q012 | `EH017` | `Claude Code PostToolUse hook — SYS0017 감사(2026-08-06) 게이트 실행 hook 승격` | PROJECT | `oracle/react-fe` | N | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### .claude/hooks/check-work-mode.ps1 (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q013 | `EH019` | `Claude Code PreToolUse hook — DB MODE 에서 FE·BE 소스 수정 차단 (2026-11-02 신설)` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### .claude/rules/00-fe-screen.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q014 | `CL001` | `FE 화면 규약 (nscm-fe/** 를 만질 때 자동 로드) — 구 CLAUDE.md Step 3 / 3.5 / 4 / §5 FE / §6 F…` | PROJECT | `react-fe/wijmo` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### .claude/rules/01-be.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q015 | `CL002` | `BE 규약 (nscm-be/** 를 만질 때 자동 로드) — 구 CLAUDE.md Step 3 BE / §5 BE / §6 BE 승계` | PROJECT | `oracle/spring-be` | N | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### .claude/rules/02-db-sql.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q016 | `CL003` | `DB / SQL / SP 규약 (SQL·_artifacts 를 만질 때 자동 로드) — 구 CLAUDE.md 절대금지 ⑩ / Step 2 DB …` | PROJECT | `mssql/oracle` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### Doc/_rules_v2/hooks/asis-button-mapping.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q017 | `H001` | `CRUD 6 + Aux 4 버튼 AS-IS 매핑` | PACK | `csharp-winforms/react` | Y | 기술 팩(csharp-winforms|react)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/asis-coverage-check.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q018 | `H002` | `AS-IS 4축(Event/API/Validation/Expression) 매핑 검증 + ⭐ **§0.0 원천 브리지(#105 주요이벤트 md …` | PACK | `csharp-winforms/react/oracle/wijmo/spring` | Y | 기술 팩(csharp-winforms|react|oracle|wijmo|spring)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/asis-db-live-connection-mandatory.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q019 | `H003` | `Hook #151 — asis-db-live-connection-mandatory (AS-IS 정보 확인 = DB 직접 접속 의무)` | PACK | `mssql/oracle` | Y | 기술 팩(mssql|oracle)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/asis-grid-cell-event-full-extraction.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q020 | `H004` | `⭐⭐⭐ **AS-IS 그리드 셀 EVENT 전수 추출 → TO-BE 누락 0 (사용자 명시 2026-08-22 '절대 누락되지 안되는 영역')*…` | PACK | `csharp-winforms/react` | Y | 기술 팩(csharp-winforms|react)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/asis-msg-inventory.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q021 | `H005` | `AS-IS MSG[n] 인벤토리 → To-Be 등록 SQL 절차` | PACK | `oracle/mssql/csharp-winforms` | Y | 기술 팩(oracle|mssql|csharp-winforms)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/atomic-design-components.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q022 | `H006` | `⭐⭐ 아토믹 디자인 계층(atoms/molecules/organisms) + @lges/design-system 우선 + 공통 컴포넌트·Stor…` | PACK | `wijmo/react` | N | 기술 팩(wijmo|react)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/auth-by-userid-not-groupid.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q023 | `H007` | `⭐⭐⭐ **권한 판정 = USER_ID 기준 보유 권한 합집합 (사용자 지정 2026-08-10)** — ⛔ UI 가 '현재 그룹' 하나를 보내…` | PACK | `react/csharp-winforms` | Y | 기술 팩(react|csharp-winforms)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/be-infrastructure-reuse.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q024 | `H009` | `⭐⭐ 신규 BE 작성 전 동적 SP 인프라 재사용 검색 의무` | PACK | `spring/react/oracle` | N | 기술 팩(spring|react|oracle)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/cascade-combo-filter.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q025 | `H010` | `⭐⭐⭐ Division→하위 reset + **§1.4 Div 변경 시 Grid 초기화(비움)+CRUD reset 의무(2026-07-14 사용…` | PACK | `react/wijmo/oracle/csharp-winforms` | Y | 기술 팩(react|wijmo|oracle|csharp-winforms)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/cascade-pattern-check.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q026 | `H011` | `조회조건·grid cascade 패턴 (룰 07 §2.10)` | PACK | `csharp-winforms/wijmo/react` | Y | 기술 팩(csharp-winforms|wijmo|react)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/claude-md-changelog-policy.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q027 | `H012` | `⭐⭐ CLAUDE.md 사이즈 다이어트 정책 — §15 entry 직접 추가 금지 + monthly archive ('Doc/_archive/C…` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### Doc/_rules_v2/hooks/column-division-id-visibility.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q028 | `H017` | `⭐⭐⭐ admin 'SCM_MST_SHEET_COLUMNS.DIVISION_ID'(콤마 토큰 리스트) 기반 컬럼 표시 — 값 있으면 선택 div…` | PACK | `react/wijmo` | N | 기술 팩(react|wijmo)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/column-lookup-meta-standard.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q029 | `H018` | `⭐⭐ dropdown='CELL_COMBO_DATA_TYPE' 위치 / 'INPUT_TP_CD' 5종('MI' 금지)` | PACK | `react/wijmo/spring` | Y | 기술 팩(react|wijmo|spring)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/column-meta-rework-checklist.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q030 | `H019` | `⭐⭐ 기존 column 재작업 8 점검` | PACK | `oracle/react` | N | 기술 팩(oracle|react)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/comment-live-code-discrimination.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q031 | `H020` | `⭐⭐⭐ **주석은 분석 근거도, 적용 대상도 아니다**(2026-08-18 사용자 명시 — 같은 날 실사고 2건) — ①grep 히트는 '[LI…` | PACK | `csharp-winforms/oracle/mssql` | Y | 기술 팩(csharp-winforms|oracle|mssql)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/common-button-grid-routing.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q032 | `H021` | `⭐⭐ 공통버튼=hotkeyConfig 만(권한 비gating)/그리드 자체 toolbar 금지 → **활성그리드 라우팅**(focusedShee…` | PACK | `react/oracle/wijmo` | N | 기술 팩(react|oracle|wijmo)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/components-folder-pattern.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q033 | `H022` | `진입 Page ≤400라인 + inline grid/dialog JSX 금지 + components/modals 폴더` | PACK | `wijmo/react` | N | 기술 팩(wijmo|react)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/corp-meta-integrity-and-wiring.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q034 | `H023` | `⭐⭐ 사내 메타 INSERT **NOT NULL 전수**(MSG_TP_CD/USE_YN ORA-01400) + LBL/MSG 채번=⭐**1000…` | PACK | `oracle/react` | Y | 기술 팩(oracle|react)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/datagrid-shared-component-mandatory.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q035 | `H025` | `⭐⭐⭐ 공용 DataGrid + foundation utils 4종 의무, FlexGrid 직접 금지` | PACK | `wijmo/react/csharp-winforms` | Y | 기술 팩(wijmo|react|csharp-winforms)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/db-error-asis-cross-check.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q036 | `H027` | `DB 오류 시 AS-IS MSSQL 직접 cross-check` | PACK | `oracle/mssql` | Y | 기술 팩(oracle|mssql)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/deploy-package-completeness.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q037 | `H030` | `PRE/POST deploy 인벤토리 + 사후 보강 + **§1.0-B 클라우드 PRECHECK·채번충돌·권한원본 실측(2026-07-29)**…` | PACK | `react/oracle` | Y | 기술 팩(react|oracle)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/dept-id-derivation-standard.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q038 | `H031` | `⭐⭐⭐ **DEPT_ID 원천 = 'SCM_MST_SITE_ITEM.DEPT_ID' 단일 (사용자 지시 2026-09-05)** — AS-IS …` | PACK | `oracle/mssql` | Y | 기술 팩(oracle|mssql)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/excel-form-upload-standard.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q039 | `H033` | `⭐⭐⭐ **Excel Form/Upload 표준 = DMF0082 정본**(사용자 명시 2026-08-14) — ⭐**Excel Upload 는…` | PACK | `react/spring` | Y | 기술 팩(react|spring)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/fe-cloud-type-lint-readiness.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q040 | `H035` | `FE 클라우드 type/lint 통과 5 패턴` | PACK | `wijmo/react` | N | 기술 팩(wijmo|react)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/feature-button-meta-completeness.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q041 | `H036` | `기능 버튼 메타 등록 완전성 — AS-IS 기능 + FE handler 있는데 버튼 미표시('hasButton()' false) 방지 (2026…` | PACK | `csharp-winforms/react` | Y | 기술 팩(csharp-winforms|react)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/get-zero-dup-invisible-diagnosis.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q042 | `H041` | `⭐⭐⭐ **조회 이상 3증상 진단 플레이북** — ① 오류 없는 0행 = PROC_M **순서 뒤틀림**(silent, VARCHAR — 위치+…` | PACK | `oracle/mssql/spring` | Y | 기술 팩(oracle|mssql|spring)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/grid-cell-backcolor-standard.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q043 | `H042` | `⭐⭐⭐ **필수·공통** — grid cell 배경 3색 표준: **기본 White+홀짝 zebra**(클래스 없음 → foundation '.…` | PACK | `wijmo/react` | Y | 기술 팩(wijmo|react)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/grid-cell-interaction-patterns-mandatory.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q044 | `H043` | `⭐⭐⭐ Grid 3 시나리오(A/B/C) + drill-down + 다중 popup + CSV` | PACK | `react/wijmo/csharp-winforms` | Y | 기술 팩(react|wijmo|csharp-winforms)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/grid-column-meta.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q045 | `H044` | `Grid/Column 메타 14 ctrl + 5 edit type` | PACK | `wijmo/react` | N | 기술 팩(wijmo|react)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/grid-column-setting-popup-pattern.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q046 | `H045` | `⭐⭐ 사용자 column 표시설정 popup 5단계 + 재진입 복원` | PACK | `react/wijmo` | N | 기술 팩(react|wijmo)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/grid-insert-and-modal-derived-parity.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q047 | `H046` | `⭐⭐⭐ **GRID Insert 복사 · 셀 모달 파생 컬럼 = AS-IS 동작성 1:1 (사용자 지시 2026-08-22)** — ①**Ins…` | PACK | `csharp-winforms/wijmo/react` | Y | 기술 팩(csharp-winforms|wijmo|react)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/grid-insert-position-and-filter-contract.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q048 | `H047` | `⭐⭐⭐ **신규행 Insert 위치 · 컬럼 필터 규약 (사용자 제시 2026-08-22)** — DMF0044·DMF0049 신고 3건이 **…` | PACK | `react/wijmo/csharp-winforms` | Y | 기술 팩(react|wijmo|csharp-winforms)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/grid-interaction-patterns.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q049 | `H048` | `selectionMode + 자동체크 금지 + loadedRows 4 패턴` | PACK | `react/wijmo/csharp-winforms` | Y | 기술 팩(react|wijmo|csharp-winforms)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/grid-multi-tier-header-height.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q050 | `H049` | `⭐⭐⭐ 다단(2단/3단) 헤더 높이 = **48px 고정** (1단48/2단24×2/3단16×3) — foundation 'HEIGHT_BY_C…` | PACK | `react/wijmo` | N | 기술 팩(react|wijmo)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/i18n-ko-en-alignment.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q051 | `H050` | `⭐ i18n KO=EN 전체 통일 (전 prefix)` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### Doc/_rules_v2/hooks/issue-feed-rules.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q052 | `H051` | `일일 이슈목록 → 룰 후보 append-only 누적 피드 + 편입 절차(사람 검토 후 정식 승격) 정의` | PACK | `react/wijmo` | N | 기술 팩(react|wijmo)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/issue-log-daily-workflow.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q053 | `H052` | `일일 이슈목록 정리·룰 후보 편입 절차 — '이슈목록 정리/이슈 룰 반영/**이슈목록 Rule 적용**' 요청 시 MD 정리('_analysis…` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### Doc/_rules_v2/hooks/local-server-startup-standard.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q054 | `H053` | `⭐ 로컬 BE/FE 기동 시 'pnpm' 금지 — BE 'gradlew.bat bootRun --args='--spring.profiles.ac…` | PACK | `react/spring/oracle` | N | 기술 팩(react|spring|oracle)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/menu-not-displayed-debug.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q055 | `H057` | `메뉴 미표시 7단계 디버깅` | PACK | `oracle/react/wijmo` | N | 기술 팩(oracle|react|wijmo)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/messaging-api-and-search-fields-mandatory.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q056 | `H058` | `⭐⭐⭐ useMessageStore 5 + apiClient 10 + searchFields 14 + CustomDialog 7 size` | PACK | `react/oracle` | Y | 기술 팩(react|oracle)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/msg-id-asis-tobe-conversion.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q057 | `H060` | `⭐⭐⭐ **AS-IS MSG_ID 그대로 사용 절대 금지 (사용자 지정 2026-07-16)** — AS-IS↔TO-BE 공통 61코드 중 **…` | PACK | `csharp-winforms/react` | Y | 기술 팩(csharp-winforms|react)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/msg-table-cloud-sync-and-insert-only.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q058 | `H061` | `Hook — MSG TABLE 클라우드 동기화 + 이관은 INSERT(NOT EXISTS) 전용` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### Doc/_rules_v2/hooks/mssql-ci-collation-parity.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q059 | `H062` | `⭐⭐ **MSSQL 암묵 등가 상실 함정 (2026-07-24)** — ①**CI collation**: MSSQL 대소문자 무시 전제 리터럴 …` | PACK | `oracle/mssql` | Y | 기술 팩(oracle|mssql)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/mutation-onsuccess-defaults.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q060 | `H063` | `mutate onSuccess override 시 default invalidate+toast 명시` | PACK | `react/spring` | Y | 기술 팩(react|spring)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/oracle-cmbo-varname-quote.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q061 | `H065` | `CMBO_SQL_M '@varName' → 'TO_CHAR()' wrap (ORA-01722 방지)` | PACK | `oracle/spring/mssql` | Y | 기술 팩(oracle|spring|mssql)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/oracle-db-workflow.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q062 | `H066` | `⭐⭐ Oracle SP/DB 단일 진입점 (8 타입 + 증상→원인)` | PACK | `oracle/mssql` | Y | 기술 팩(oracle|mssql)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/oracle-nls-implicit-conversion.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q063 | `H068` | `⭐⭐ **암묵 형변환 = 세션 NLS 의존 폭탄** — DATE 파라미터에 문자열/숫자 직접 전달·단일 인자 'TO_DATE(x)'·무마스크 '…` | PACK | `oracle/mssql` | Y | 기술 팩(oracle|mssql)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/oracle-null-sentinel-and-notnull-default.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q064 | `H069` | `⭐⭐ **널 센티널 ''/'' 과 NOT NULL 초기값 (2026-07-30 ''-'' 확정 → ⭐ 2026-10-15 ''/'' 개정 §0.…` | PACK | `oracle/mssql` | Y | 기술 팩(oracle|mssql)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/oracle-nvl-null-antipattern.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q065 | `H070` | `⭐⭐⭐ **'NVL(x, NULL)' 금지 (사용자 지정 2026-08-10)** — MSSQL 'ISNULL(x,'')' 오변환 계보. Ora…` | PACK | `oracle/mssql` | Y | 기술 팩(oracle|mssql)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/oracle-perf-fix-priority-order.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q066 | `H071` | `⭐⭐⭐ **속도 개선 순서 고정 (사용자 지정 2026-08-10 · ⭐개정 2026-08-15)** — **[0-a 착수 게이트 §0.4 신설…` | PACK | `oracle/mssql` | Y | 기술 팩(oracle|mssql)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/oracle-sp-perf-anti-patterns.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q067 | `H073` | `⭐⭐ MSSQL→Oracle 6 성능 룰 (REGEXP/split/lookup/index/SARGable)` | PACK | `oracle/mssql/csharp-winforms` | Y | 기술 팩(oracle|mssql|csharp-winforms)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/pinpoint-request-scope-first.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q068 | `H075` | `⭐⭐⭐ **대상 특정 보완 = 지정 지점 직행 (사용자 지시 2026-10-15)** — G153-1 첫 응답에 지정 대상 3요소(값·위치·처리…` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### Doc/_rules_v2/hooks/pivot-dynamic-column-nvl.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q069 | `H076` | `⭐⭐ PIVOT 동적컬럼 NVL wrap (NULL 키 누락 방지)` | PACK | `oracle/spring` | N | 기술 팩(oracle|spring)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/pivot-header-drilldown.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q070 | `H077` | `⭐⭐ **PIVOT 헤더 드릴다운**(SUM/M_ 헤더 dblclick→해당 월 W_ 펼침·접힘 / W_ 헤더→해당 주 D_ 토글, AS-IS …` | PACK | `wijmo/react/farpoint` | Y | 기술 팩(wijmo|react|farpoint)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/plan-complete-before-test.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q071 | `H078` | `계획한 구현을 다 끝낸 뒤 시험` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### Doc/_rules_v2/hooks/popup-asis-analysis.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q072 | `H079` | `Popup 9 category .cs deep read` | PACK | `csharp-winforms/react` | Y | 기술 팩(csharp-winforms|react)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/popup-modal-and-routing-mandatory.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q073 | `H081` | `⭐⭐⭐ 공용 popup 5파일 + camelCase + Router 4 cross-check` | PACK | `react/wijmo` | N | 기술 팩(react|wijmo)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/post-write.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q074 | `H082` | `작성 직후 grep 검증 + ⭐ **#18~#20 SYS0017 감사 grep(자체 rowStatus / call-proc 무판정 / 감사키 빈…` | PACK | `wijmo/react/spring/mssql/oracle` | Y | 기술 팩(wijmo|react|spring|mssql|oracle)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/pre-submit.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q075 | `H083` | `PR 제출 직전 통합 검증 (PR 게이트 §6)` | PACK | `spring/oracle/mssql/wijmo/csharp-winforms` | Y | 기술 팩(spring|oracle|mssql|wijmo|csharp-winforms)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/pre-write.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q076 | `H084` | `작성 직전 체크리스트 + ⭐ **SYS0017 감사 3항(CRUD_TYPE 전용 / call-proc 결과 판정 / 상호배타 prop 계약 확인…` | PACK | `spring/mssql/wijmo/react` | Y | 기술 팩(spring|mssql|wijmo|react)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/proc-meta-signature-match.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q077 | `H085` | `PROC_M 행/SORT_ORD = SP ALL_ARGUMENTS positional 일치` | PACK | `spring/oracle` | Y | 기술 팩(spring|oracle)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/procedure-dts-ssot-mandatory.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q078 | `H086` | `⭐⭐⭐ procedure.d.ts IN/OUT 단일 타입 SSOT — 타입 먼저 작성 후 화면 + constants 정합 + 제네릭 추론 + 로…` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### Doc/_rules_v2/hooks/react-query-foundation-reexport.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q079 | `H087` | `'@tanstack/react-query' 직접 import 금지 → '@foundation/query-client'` | PACK | `react/wijmo` | N | 기술 팩(react|wijmo)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/regression-zero-mandatory.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q080 | `H088` | `⭐⭐⭐ Hard Boundary 6종 + 사고 카탈로그 18 + type/lint 0` | PACK | `wijmo/react` | N | 기술 팩(wijmo|react)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/relative-import-order.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q081 | `H089` | `상대 import 알파벳/계층 정렬 (ESLint)` | PACK | `react/wijmo` | N | 기술 팩(react|wijmo)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/remediation-closure-symptom-reproduction.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q082 | `H090` | `⭐⭐⭐ **보완요청 종결 게이트 — 증상 재현·해소 실측 의무 (사용자 명시 2026-08-31 '보완을 하지 않고 그냥 종료처리')** — G…` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### Doc/_rules_v2/hooks/request-ledger-and-subclause-mapping.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q083 | `H091` | `⭐⭐⭐ **보완요청 원장 + 하위문구 대사 의무 — 지정 보완요청 미적용 재발 방지**(2026-08-20 사용자 지시 '절대 놓치지 않도록' …` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### Doc/_rules_v2/hooks/runtime-error-prevention.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q084 | `H092` | `사고 사례 사전 차단` | PACK | `wijmo/react/oracle` | N | 기술 팩(wijmo|react|oracle)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/screen-additional-skills-mandatory.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q085 | `H094` | `⭐⭐⭐ useTranslation/clsx/immer/atomic selector/preSearchParams 9 skill` | PACK | `react/wijmo/csharp-winforms` | Y | 기술 팩(react|wijmo|csharp-winforms)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/screen-analysis-workbook-standard.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q086 | `H095` | `⭐⭐ **화면설계서·UI분석서 기본 룰 — ⭐2026-07-15 신포맷 개정(견본=DMF0043 v1.0) · ⭐2026-07-20 확장(사용자…` | PACK | `csharp-winforms/oracle` | Y | 기술 팩(csharp-winforms|oracle)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/screen-asis-pre-analysis-mandatory.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q087 | `H096` | `⭐⭐⭐ **UI 생성·보완 4영역 AS-IS 선행 분석·md 의무 + 모달=MAIN 동등 점검 (사용자 지정 2026-08-07)** — 구현 …` | PACK | `csharp-winforms/react` | Y | 기술 팩(csharp-winforms|react)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/screen-conventions-mandatory.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q088 | `H099` | `⭐⭐⭐ 폴더/명명/constants 5/utils/SCSS/ID 정합 (DMF0004~6 master)` | PACK | `react/wijmo/csharp-winforms` | Y | 기술 팩(react|wijmo|csharp-winforms)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/screen-create-checklist.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q089 | `H100` | `신규 화면 작성 체크리스트` | PACK | `csharp-winforms/spring/oracle/mssql` | Y | 기술 팩(csharp-winforms|spring|oracle|mssql)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/screen-entry-asis-baseline.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q090 | `H101` | `신규 화면 진입 AS-IS baseline 4단계` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### Doc/_rules_v2/hooks/screen-grid-edit-merge-and-meta-mandatory.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q091 | `H102` | `⭐⭐⭐ **G** mergeManager=DataGrid props 직접 세팅(useEffect 주입 무시) + sameRow 머지 기준 'CR…` | PACK | `react/wijmo/csharp-winforms` | Y | 기술 팩(react|wijmo|csharp-winforms)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/screen-meta-and-permissions-mandatory.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q092 | `H103` | `⭐⭐⭐ 권한 hook + '__asis-mapping__' + i18n 3언어 + Modal mount` | PACK | `react/csharp-winforms` | Y | 기술 팩(react|csharp-winforms)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/screen-runtime-pitfalls-mandatory.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q093 | `H105` | `⭐⭐⭐ 런타임 사고 **9종** 통합 차단 (zustand selector fallback / DataGrid initialized deprec…` | PACK | `wijmo/react/csharp-winforms` | Y | 기술 팩(wijmo|react|csharp-winforms)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/screen-shell-composition-mandatory.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q094 | `H106` | `⭐⭐⭐ Page/Form/Hook/Store 인프라 의무 (DMF0004~6)` | PACK | `react/wijmo` | N | 기술 팩(react|wijmo)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/sdm-domain-development-standard.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q095 | `H107` | `⭐⭐⭐ **SDM 도메인 개발 표준 (사용자 지정 2026-08-12)** — SDM(SPMS/샘플 수요 계열) = **AS-IS 부재 순수 신…` | PACK | `csharp-winforms/oracle` | Y | 기술 팩(csharp-winforms|oracle)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/search-condition-asis-tobe-catalog.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q096 | `H112` | `⭐⭐ **SCP·DM 조회조건 AS-IS↔TO-BE 카탈로그 적용 의무 (사용자 지정)** — 카탈로그 = '_rules_v2/_mapping/…` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### Doc/_rules_v2/hooks/search-condition-datasource-asis-parity.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q097 | `H113` | `⭐⭐ **조회조건 데이터 추출 AS-IS 정합 + 공유 CMBO 보호 (2026-07-23)** — #112(명칭·유형)와 별개 축: 항목별 추…` | PACK | `oracle/csharp-winforms/mssql/foxquery/react/spring` | Y | 기술 팩(oracle|csharp-winforms|mssql|foxquery|react|spring)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/sheet-columns-binding-match.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q098 | `H116` | `SHEET_COLUMNS ↔ SP alias 일치, 하드코딩 staticColumns 금지` | PACK | `wijmo/react/oracle` | Y | 기술 팩(wijmo|react|oracle)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/sp-cursor-name-response-key.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q099 | `H120` | `⭐⭐⭐ SP OUT cursor 이름 ↔ FE response key 정합 — 'salesSiteData?.o_rc1 ?? salesSiteDa…` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### Doc/_rules_v2/hooks/sp-dual-cursor-pattern.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q100 | `H122` | `GET SP 'O_RC' + 'O_RESULT_CURSOR' dual OUT` | PACK | `oracle/spring` | Y | 기술 팩(oracle|spring)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/sp-hang-runaway-loop-diagnosis.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q101 | `H124` | `⭐⭐ **SP hang·폭주 진단** — 업로드/저장 무반응(BE 무응답) 시 V$SESSION event 3분류(mutex 경합/무한루프 폭주…` | PACK | `oracle/mssql` | Y | 기술 팩(oracle|mssql)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/sp-inline-function-gtt-mandatory.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q102 | `H125` | `SP body inline scalar function row-by-row 호출 → GTT temp 사전 적재 의무 (성능)` | PACK | `oracle/mssql` | Y | 기술 팩(oracle|mssql)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/sp-json-table-array-pattern.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q103 | `H126` | `⭐⭐ SAVE SP ''$[*]'' + cursor + entry/HIST 동시 fix` | PACK | `oracle/spring` | Y | 기술 팩(oracle|spring)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/sp-no-fake-data-extraction.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q104 | `H128` | `⭐⭐ 가짜 구현 18종 금지 + 실추출 교체` | PACK | `oracle/mssql` | Y | 기술 팩(oracle|mssql)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/sp-parallel-dml-txn-guard.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q105 | `H129` | `⭐⭐ **SP 도입부 ALTER SESSION PARALLEL DML = 트랜잭션 가드 의무 (2026-07-23)** — DML 후 내부 호출…` | PACK | `oracle/mssql` | Y | 기술 팩(oracle|mssql)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/sp-utl-call-stack-safety.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q106 | `H133` | `'UTL_CALL_STACK.SUBPROGRAM(1)(N)' '.COUNT>=N' 안전체크` | PACK | `oracle/spring` | Y | 기술 팩(oracle|spring)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/subtitle-button-actions-mandatory.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q107 | `H134` | `⭐⭐⭐ SubTitle 11 버튼 hotkeyConfig 1 객체 자동 매핑` | PACK | `react/wijmo/spring` | Y | 기술 팩(react|wijmo|spring)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/type-check-error-patterns.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q108 | `H137` | `⭐ FE 17 패턴 self-check (pnpm 호출 없이 grep)` | PACK | `wijmo/react` | N | 기술 팩(wijmo|react)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/ui-category-setup-column-meta.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q109 | `H139` | `⭐⭐ admin column 메타 동적 fetch + 신규 등록` | PACK | `wijmo/react/farpoint/spring` | Y | 기술 팩(wijmo|react|farpoint|spring)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/ui-category-setup-no-arbitrary-data.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q110 | `H140` | `⭐⭐⭐ **강력 룰 (anti-simplification 동급)** — admin UI Category Setup 관리 메타 8 테이블 ('SC…` | PACK | `oracle/mssql` | Y | 기술 팩(oracle|mssql)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/ui-common-testitem-mapping-axis.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q111 | `H141` | `⭐⭐⭐ **통합테스트 UI 공통 6항목 = 대사표 상시 축 (사용자 지정 2026-08-12)** — 구분='Common' 요구(전체 UI 대상…` | PACK | `wijmo/react` | Y | 기술 팩(wijmo|react)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/ui-dynamic-property-management.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q112 | `H142` | `⭐⭐ **master** — Menu Button + Column + Measure 동적 속성관리` | PACK | `react/spring/wijmo` | Y | 기술 팩(react|spring|wijmo)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/ui-grid-corner-no-header.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q113 | `H143` | `⭐⭐ **그리드 No. 코너 헤더 공통 표준 (사용자 지정)** — ①TopLeft 패널 전체(순번+상태 × 다단 헤더) **가로/세로 단일 머…` | PACK | `wijmo/react` | N | 기술 팩(wijmo|react)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/ui-mandatory-12-behaviors.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q114 | `H145` | `Hook #156 — ui-mandatory-12-behaviors ⭐⭐⭐ (사용자 명시 2026-08-28)` | PACK | `wijmo/csharp-winforms/react` | Y | 기술 팩(wijmo|csharp-winforms|react)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/ui-meta-consumption-and-crud-path-coverage.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q115 | `H146` | `⭐⭐⭐ **UI 메타 실소비 + CRUD 경로 전수 커버리지 (사용자 지정 2026-08-11)** — 기존 8게이트·9섹션이 '종합 PASS'…` | PACK | `csharp-winforms/oracle` | Y | 기술 팩(csharp-winforms|oracle)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/ui-meta-dictionary-mandatory.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q116 | `H147` | `⭐⭐⭐ **UI 메타 지식사전 대조 의무 (사용자 지시 2026-08-21)** — 신규·보완 화면의 조회조건·컬럼 메타·MEASURE 를 '화…` | PACK | `csharp-winforms/oracle/mssql/react` | Y | 기술 팩(csharp-winforms|oracle|mssql|react)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/ui-save-idempotent-readback.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q117 | `H148` | `⭐⭐⭐ **저장 멱등성 — 저장이 조회 그룹 축을 보존해야 한다 (2026-08-11 DMF0049 유령 행 실사고)** — 조회가 **PIVO…` | PACK | `oracle/mssql` | Y | 기술 팩(oracle|mssql)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/ui-work-entry-playbook.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q118 | `H151` | `⭐⭐⭐ **UI 작업 진입 플레이북** — 트리거 단어 '**보완**'→§1 수정 UI 전면 점검·교정(전 자원 × §3+§4+§5 전수 대조 …` | PACK | `wijmo/csharp-winforms/oracle/react` | Y | 기술 팩(wijmo|csharp-winforms|oracle|react)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/verification-completion-honesty.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q119 | `H152` | `⭐⭐⭐ **검증 완료 선언 정직성 계약 (사용자 지정 2026-08-08)** — '실제 검증완료까지 되지 않으면 검증완료로 회신하지 않고 **…` | PACK | `oracle/react` | Y | 기술 팩(oracle|react)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/verification-evidence-and-scale.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q120 | `H153` | `⭐⭐⭐ **검증 근거·기대값·규모 게이트 (사용자 지시 2026-08-22)** — 계기 = DMF0082 **수정·삭제가 아예 동작하지 않는 …` | PACK | `csharp-winforms/react` | Y | 기술 팩(csharp-winforms|react)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/wijmo-flexgrid-entry.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q121 | `H154` | `⭐⭐ Wijmo 작업 진입점 (가이드 2파일 + 안티패턴 10)` | PACK | `wijmo/react` | N | 기술 팩(wijmo|react)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/wijmo-insert-cell-dropdown.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q122 | `H155` | `Insert cell ComboBox 12단계 1-pass` | PACK | `wijmo/react/oracle` | Y | 기술 팩(wijmo|react|oracle)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/wijmo-merge-row-data-only.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q123 | `H156` | `Hook — Wijmo 병합(MergeManager): 병합 경계는 **행 데이터만** 본다` | PACK | `react/wijmo` | Y | 기술 팩(react|wijmo)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### Doc/_rules_v2/hooks/wijmo-merge-sticky-content.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q124 | `H157` | `⭐⭐ 세로 merge + viewport sticky (CustomMergeManager)` | PACK | `wijmo/react` | N | 기술 팩(wijmo|react)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### tools/E2E/gen-e2e.js (4행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q125 | `E1` | `<ID>.smoke.spec.ts 생성 틀` | PROJECT | `wijmo` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |
| Q126 | `E2` | `<ID>.crud.spec.ts 생성 틀` | BASE |  | Y | 모든 프로젝트 공용 기준으로 그대로 둘지 확인 |
| Q127 | `E3` | `<ID>.auth.spec.ts 생성 틀` | PROJECT |  | N | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |
| Q128 | `E4` | `<ID>.authcrud.spec.ts 생성 틀` | PROJECT |  | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/E2E/lib/asisdelete.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q129 | `L001` | `asisDeleteNewOnly(newrow.ts) ↔ asis_delete.py 전 화면 일치 + 변이 입증(2026-11-09 T173) ·` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/btnmodal.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q130 | `L003` | `btnmodal 순수 함수(2026-12-02 T793) 자기 시험. 실패 1건이라도 있으면 exit 1` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/btnpopup.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q131 | `L005` | `btnpopup 판정 변이 입증(2026-11-20 T501~T505) — 실패 1건이라도 있으면 exit 1` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/cellclear.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q132 | `L008` | `cellclear 판정 변이 입증(2026-11-01) — 결함 상태에서 FAIL, 정상에서 PASS · 실패 1건이라도 있으면 exit 1` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/celledit.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q133 | `L010` | `celledit 판정 변이 입증(2026-11-02) — 결함 상태에서 FAIL, 정상에서 PASS · 실패 1건이라도 있으면 exit 1` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/celledit.ts (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q134 | `L011` | `셀 편집 표시·값 유지 판정(2026-11-02 엔진 갭 EG012·EG227). 순수 함수 — celledit.selftest.js` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/cellfill.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q135 | `L012` | `cellfill 판정 변이 입증(2026-11-01) — 결함 상태에서 FAIL, 정상에서 PASS · 실패 1건이라도 있으면 exit 1` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/colsetting.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q136 | `L014` | `colsetting 판정 변이 입증(2026-11-02) — 결함 상태에서 FAIL, 정상에서 PASS · 실패 1건이라도 있으면 exit 1` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/condcol.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q137 | `L016` | `condcol 판정 변이 입증(2026-11-25 T560 SCP0005 G1 V-e5d15dff) · 실패 1건이라도 있으면 exit 1` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/condcol.ts (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q138 | `L017` | `2026-11-20 T499(SCP0028 G1 V-dd4f9db4 From Site '결과 컬럼 FROM_SITE_DESCRIPTION 값에서` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/condeval.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q139 | `L018` | `condeval 평가기 변이 입증(2026-11-12 T264 — AUTH·SHEET 원자 추가 계기 · 이 평가기에는 자기 시험이 없었다). ` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/condmemo.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q140 | `L020` | `condmemo(2026-12-01 행이 나온 조회조건 재사용) 자체 시험. 실패 1건이라도 있으면 exit 1` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/condmemo.ts (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q141 | `L021` | `2026-12-01 사용자 지시(SSP0005 차례 실행 18개 중 12개 시간 초과): 행이 나온 조회조건을 다음 시험이 다시 쓴다.` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/condplan.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q142 | `L022` | `condplan(2026-12-02 20261202070652_SELF 조회조건 계획 먼저 적용) 자체 시험. 실패 1건이라도 있으면 exit ` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/condplan.ts (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q143 | `L023` | `2026-12-02 개선안 20261202070652_SELF: E2E 가 조회조건 계획(Doc/verify/<ID>/cond_plan.json` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/crud.ts (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q144 | `L024` | `공용 CRUD 사이클 — <ID>.crud.spec.ts 와 <ID>.authcrud.spec.ts 가 같은 절차를 쓴다(계정만 다름).` | PROJECT | `oracle/wijmo/csharp-winforms/playwright` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/E2E/lib/disp2.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q145 | `L025` | `disp2 판정 변이 입증(2026-11-02) — 결함 상태에서 FAIL, 정상에서 PASS · 실패 1건이라도 있으면 exit 1` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/disp2.ts (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q146 | `L026` | `조회 전 합계 행·기간 칸 이상값·정렬 상태 Copy/Hide 판정(2026-11-02 엔진 갭 EG009·EG017·EG458·EG390). ` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/docui.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q147 | `L027` | `docui 판정 변이 입증(2026-11-02) — 결함 상태에서 FAIL, 정상에서 PASS · 실패 1건이라도 있으면 exit 1` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/dynperiod.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q148 | `L029` | `dynperiod 판정 변이 입증(2026-11-01) — 결함 상태에서 FAIL, 정상에서 PASS · 실패 1건이라도 있으면 exit 1` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/dynperiod.ts (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q149 | `L030` | `기간 동적 컬럼 판정(2026-11-01 엔진 갭 EG043) — 조회 기간 전 구간 칸이 데이터 유무와 무관하게 만들어지는가 · 중복·역순 없` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/excelcheck.ts (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q150 | `L032` | `Excel 양식·업로드 판정(2026-11-01 엔진 갭 EG420 양식 즉시 다운로드 · EG421 잘못된 파일 업로드 차단). 순수 함수 —` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/exceldl.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q151 | `L033` | `exceldl 판정 변이 입증(2026-11-02) — 결함 상태에서 FAIL, 정상에서 PASS · 실패 1건이라도 있으면 exit 1` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/extrabtn.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q152 | `L035` | `extrabtn 판정 변이 입증(2026-11-02) — 실패 1건이라도 있으면 exit 1` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/filterkeep.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q153 | `L037` | `filterkeep 판정 변이 입증(2026-11-01) — 결함 상태에서 FAIL, 정상에서 PASS · 실패 1건이라도 있으면 exit 1` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/filterkeep.ts (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q154 | `L038` | `필터 유지 재조회 판정(2026-11-01 엔진 갭 EG383 · 공용 그리드 보존 필터). 순수 함수 — filterkeep.selftest.` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/formscen.ts (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q155 | `L039` | `폼 저장형 화면 시나리오 실행기(2026-11-16 · SSP0020 미검증 0 작업)` | PROJECT | `wijmo/playwright` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/E2E/lib/griddisp.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q156 | `L040` | `griddisp 판정 변이 입증(2026-11-02) — 결함 상태에서 FAIL, 정상에서 PASS · 실패 1건이라도 있으면 exit 1` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/inputcheck.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q157 | `L042` | `inputcheck 판정 변이 입증(2026-11-01) — 결함 상태에서 FAIL, 정상에서 PASS · 실패 1건이라도 있으면 exit 1` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/insertpre.ts (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q158 | `L045` | `insertpre — AS-IS Insert 전제 시트(2026-11-10 T190). SSP0015·SSP0023·SSP0060 은 AS-IS` | PACK | `wijmo/react-fe/playwright` | Y | 기술 팩(wijmo|react-fe|playwright)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### tools/E2E/lib/insertrowconds.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q159 | `L046` | `asisInsertRowConds(2026-11-12 Y01 · C1-01) 변이 입증 — AS-IS Insert 의 '활성 행 값 조건' 사실` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/labeltrans.ts (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q160 | `L048` | `2026-11-19 미검증 해소(SCP0028 M3 EG-5ca14a48 'BTN:Input 비노출'): 측정 계정 언어가 KO 이면 AS-IS` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/langlock.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q161 | `L050` | `langlock 끊긴 언어 전환 기록(T251 2026-11-12) 변이 입증 — 실패 1건이라도 있으면 exit 1` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/layout2.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q162 | `L052` | `layout2 판정 변이 입증(2026-11-02) — 결함 상태에서 FAIL, 정상에서 PASS · 실패 1건이라도 있으면 exit 1` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/layout2.ts (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q163 | `L053` | `헤더 높이·중복 스크롤·헤더 잘림·조건 후보 '-'·ALL 조회·입력 중 재렌더 판정(2026-11-02 엔진 갭 EG325·EG326·EG32` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/lookupguard.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q164 | `L054` | `lookupguard 자기 시험(2026-12-01 T771) — 조회 SP 확인형 검증의 대상 칸 찾기와 판정. 실패 1건이라도 있으면 종료코` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/lookupguard.ts (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q165 | `L055` | `T771(2026-12-01 SSP0014 E4 MSG00251 3행 '위반 입력 자동 생성 불가 — guard if (iCnt > 0) (변수` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/mergecheck.ts (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q166 | `L059` | `병합 셀 입력·붙여넣기·Delete 범위·입력 중 병합 해제·계층 병합·원값 복원 판정(2026-11-02 엔진 갭 EG099·EG203·EG2` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/multisel.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q167 | `L060` | `multisel.nextClick(2026-12-02 T792) 자기 시험. 실패 1건이라도 있으면 exit 1` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/mutate.ts (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q168 | `L062` | `CheckList 자기검증(변이 시험) — 2026-10-28 사용자 요청: "다른 화면도 CheckList 를 돌릴 때마다 누락 여부를 확인할` | PROJECT | `wijmo/playwright` | N | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/E2E/lib/newrow.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q169 | `L063` | `newrow 판정 변이 입증(2026-10-31) — 결함 상태에서 FAIL, 정상에서 PASS 를 내는지 확인 · 실패 1건이라도 있으면 ex` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/newrow.ts (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q170 | `L064` | `신규행 저장 전 검증 판정(2026-10-31 엔진 갭 E05 · EG158 컬럼별 필수 공란 · EG162 키 중복) — 저장 요청은 가짜 응` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/nscm.required.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q171 | `L065` | `T59 필수 알림 항목명 추출 변이 입증(2026-11-06) — nscm.ts 의 REQUIRED_RX·requiredLabelOf 만 잘라 ` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/nscm.ts (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q172 | `L066` | `nscm.ts — NSCM To-Be 화면 E2E 공통 헬퍼 (Playwright)` | PROJECT | `wijmo/react-fe/playwright` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/E2E/lib/numguard.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q173 | `L067` | `numguard 자기 시험(2026-12-01 T779) — 숫자 칸 비교 검증·수정 행 수 0 검증 해석. 실패 1건이라도 있으면 종료코드 1` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/numguard.ts (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q174 | `L068` | `T779(2026-12-01 SCP0028 E4 MSG00084·MSG00099·MSG00133 9행 '위반 입력 자동 생성 불가 (변수→컬럼 ` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/pagereg.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q175 | `L069` | `pagereg.emptyAnswered(2026-11-20 CheckList 속도 개선 B1): 조회 응답이 끝났고 전부 0행일 때만 true.` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/pagereg.ts (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q176 | `L070` | `2026-11-20 CheckList 속도 개선 B1: page → 그 page 의 조회 응답 기록. probe.waitRows 가 '서버가 0` | PROJECT | `playwright` | N | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/E2E/lib/periodasis.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q177 | `L071` | `periodasis 순수 함수(2026-12-02 T814) 자기 시험. 실패 1건이라도 있으면 exit 1` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/popk3.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q178 | `L073` | `popk3·condcol 판정 변이 입증(2026-11-20 T496·T499) · 결함 상태 FAIL · 측정 불가 ERROR · 정상 PAS` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/popk3.ts (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q179 | `L074` | `2026-11-20 T496(SCP0028 K3 V-4c3670c9·V-cbcda052·V-6cf2af49·V-729c8d58 '미포함: 팝업 ` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/popk3run.ts (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q180 | `L075` | `2026-11-20 T496·T498 팝업 그리드 K3 측정 · 조회조건 팝업 인자(G5) 측정 · 브라우저 조작부(판정은 popk3.ts 순수` | PROJECT | `wijmo/playwright` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/E2E/lib/popupprobe.ts (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q181 | `L076` | `팝업 프로브(E02 · 2026-10-31) — 화면 고유값 없이 '열린 팝업 하나'를 측정·조작한다.` | PROJECT | `mssql/oracle/wijmo/react-fe/playwright` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/E2E/lib/probe.ts (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q182 | `L079` | `런타임 프로브 — 실행 중인 Wijmo 그리드에서 셀 단위 사실(편집 가능·후보·값)을 읽는다(2026-10-23, 화면 정합검증).` | PROJECT | `oracle/wijmo/react-fe/playwright` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/E2E/lib/rowlink.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q183 | `L080` | `linkedCols(rowlink.ts) 변이 입증(2026-11-25 T534) · 실패 1건이라도 있으면 exit 1` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/rowlink.ts (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q184 | `L081` | `rowlink.ts — 저장 시험 칸과 함께 바뀌는 연동 칸(2026-11-25 T534 · SSP0014 F1·F6 5행 '재조회 행 식별 0` | PROJECT | `csharp-winforms` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/E2E/lib/rowlink.u4.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q185 | `L082` | `rowlink.ts T555·T557·T558 순수 함수 변이 입증(2026-11-25 SCP0005 U4a) · 실패 1건이라도 있으면 exi` | PROJECT | `csharp-winforms` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/E2E/lib/rowstate.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q186 | `L084` | `rowstate 판정 변이 입증(2026-11-02) — 결함 상태에서 FAIL, 정상에서 PASS · 실패 1건이라도 있으면 exit 1` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/rowstate.ts (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q187 | `L085` | `정렬·필터 상태 Insert · 붙여넣기 후보 외 값 판정(2026-11-02 엔진 갭 EG100·EG139·EG388·EG201). 순수 함수` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/savecheck.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q188 | `L086` | `savecheck 판정 변이 입증(2026-10-31) — 결함을 흉내 낸 스냅샷으로 FAIL 을, 정상 스냅샷으로 PASS 를 내는지 확인한다` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/savecheck.ts (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q189 | `L087` | `저장 전후 DB 스냅샷 판정(2026-10-31 엔진 갭 E05) — 순수 함수. 변이 입증은 tools/E2E/lib/savecheck.sel` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/saveerr.ts (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q190 | `L089` | `2026-11-25 T550~T554(SCP0005 U3 묶음) — AS-IS 원문에서 메시지 인자·합계 상한 입력·지역 변수 칸 바인딩·저장 ` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/savehist.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q191 | `L090` | `이력·2회 저장 판정 변이 입증(2026-11-01 EG235·EG237·EG240) — 결함 스냅샷에서 FAIL, 정상에서 PASS · 실패 ` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/savepath.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q192 | `L091` | `savepath 판정 변이 입증(2026-10-31) — 결함 상태에서 FAIL, 정상에서 PASS 를 내는지 확인 · 실패 1건이라도 있으면 ` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/scenario.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q193 | `L094` | `scenario 판정 변이 입증(2026-11-03) — 결함 상태에서 FAIL, 정상에서 PASS · 실패 1건이라도 있으면 exit 1` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/sheetid.ts (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q194 | `L098` | `sheetid — 화면 그리드가 어느 admin 시트(SHEET_NAME)인지 확정(2026-11-10 T203).` | PROJECT | `playwright` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/E2E/lib/shellcheck.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q195 | `L099` | `shellcheck 판정 변이 입증(2026-11-02) — 결함 상태에서 FAIL, 정상에서 PASS · 실패 1건이라도 있으면 exit 1` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/shellcheck.ts (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q196 | `L100` | `화면 틀 판정(2026-11-02 엔진 갭 EG379·EG332·EG381·EG272). 순수 함수 — shellcheck.selftest.js` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/smoke-extra.ts (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q197 | `L101` | `스모크 추가 사이클 — <ID>.smoke.spec.ts 의 '조회조건 동작' · '공통 기능' 테스트가 쓴다 (2026-10-23 사용자 지시` | PROJECT | `wijmo/react-fe/playwright` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/E2E/lib/snap.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q198 | `L102` | `snap 형상 정규화(shapeNorm · 2026-11-19 T348 · CR-115·CR-100) 변이 입증 — 실패 1건이라도 있으면 ex` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/sumcheck.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q199 | `L104` | `sumcheck 판정 변이 입증(2026-11-01) — 결함 상태에서 FAIL, 정상에서 PASS · 실패 1건이라도 있으면 exit 1` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/viewcheck.selftest.js (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q200 | `L106` | `viewcheck 판정 변이 입증(2026-11-01) — 결함 상태에서 FAIL, 정상에서 PASS · 실패 1건이라도 있으면 exit 1` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/viewcheck.ts (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q201 | `L107` | `화면 구성 판정(2026-11-01 엔진 갭 EG029 Division별 컬럼 · EG270·EG321·EG324 조회조건 겹침). 순수 함수 ` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/E2E/lib/writeguard.ts (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q202 | `L108` | `2026-11-20 D1 한 화면 안 E2E 동시 실행(사용자 지시: "E2E 테스트의 경우에도 간섭이 없는 범위에서 동시 수행" · 정합성이 ` | PROJECT | `playwright` | N | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/prompts/new_screen.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q203 | `HP001` | `To-Be 신규 화면 — Claude Code 작업 지시 (하네스 v1)` | PROJECT | `csharp-winforms/react-fe` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/prompts/port_pkg.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q204 | `HP002` | `To-Be PKG 이식 — Claude Code 작업 지시 (하네스 v1)` | PROJECT | `mssql/oracle` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/prompts/vmo_work_asislive.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q205 | `HP003` | `VMO 작업 영역 ASISLIVE: AS-IS 실측(런처) 실패` | PACK | `csharp-winforms` | Y | 기술 팩(csharp-winforms)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### tools/Harness/prompts/vmo_work_chkspeed.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q206 | `HP004` | `VMO 작업 영역 CHKSPEED: CheckList 속도 저하` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/prompts/vmo_work_facts.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q207 | `HP006` | `VMO 작업 영역 FACTS: AS-IS 사실 추출기 미해결 값` | PACK | `csharp-winforms` | Y | 기술 팩(csharp-winforms)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### tools/Harness/prompts/vmo_work_formscen.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q208 | `HP007` | `VMO 작업 영역 FORMSCEN: 폼 저장형 생성 시나리오` | PACK | `csharp-winforms` | Y | 기술 팩(csharp-winforms)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### tools/Harness/prompts/vmo_work_gencand.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q209 | `HP008` | `VMO 작업 영역 GENCAND: 생성기 추가와 속도 개선` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/prompts/vmo_work_lockfacts.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q210 | `HP009` | `VMO 작업 영역 LOCKFACTS: AS-IS 잠금 사실 해석 결함` | PACK | `csharp-winforms` | Y | 기술 팩(csharp-winforms)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### tools/Harness/prompts/vmo_work_toolhealth.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q211 | `HP010` | `VMO 작업 영역 VERIFY(HARNESS, TOOLS 포함): 도구 결함` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/rules/_candidates.csv (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q212 | `HR001` | `열: "target_csv","suggested_row","kind","key","screens","count","example_screens"…` | PROJECT |  | N | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/rules/_candidates.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q213 | `HR002` | `룰 보완 후보 — 2026-10-19 (gap 122화면, 3화면 이상 반복만)` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/rules/_snapshot.json (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q214 | `HR003` | `JSON 키: {` | PACK | `farpoint/react-fe` | Y | 기술 팩(farpoint|react-fe)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### tools/Harness/rules/allowed_gaps.csv (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q215 | `HR005` | `열: kind,pattern,reason,note` | PROJECT | `farpoint/csharp-winforms/react-fe/wijmo` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/rules/allowed_gaps.mined.csv (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q216 | `HR006` | `열: "asis_type","status","count","top_reasons","examples"` | PROJECT | `farpoint/csharp-winforms/react-fe/wijmo` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/rules/app_level_scope.csv (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q217 | `HR007` | `열: kind,pattern,why` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/rules/check_maturity.csv (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q218 | `HR008` | `열: check_id,rule_ids,source_filter,target_re,evidence_re,status,confirmed_screen…` | PROJECT |  | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/rules/checker_scan_fixed.csv (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q219 | `HR009` | `열: defect,pattern,fixed_at,basis,result,where,screen,target` | PROJECT |  | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/rules/common_contract.csv (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q220 | `HR012` | `열: contract_id,rule_ids,scope,source_filter,trigger_re,field,verdict,basis,reaso…` | PROJECT | `react-fe` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/rules/confirmed_requirements.csv (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q221 | `HR013` | `열: req_id,rule_id,rule_ids,scope,target,condition,requirement,method,origin,stat…` | PROJECT | `csharp-winforms/mssql/oracle/react-fe` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/rules/design_decisions.csv (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q222 | `HR014` | `열: dd_id,src,no,menu_id,scope,gap_item,rule_ids,target,target_tokens,condition,a…` | PROJECT | `csharp-winforms/mssql/oracle` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/rules/edit_meta_rule.csv (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q223 | `HR016` | `열: menu_id,sheet_name,decided_by,decided_at,ref,note` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/rules/expected_source_rank.csv (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q224 | `HR017` | `열: rank,prefix,fail_allowed,note` | PROJECT | `csharp-winforms` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/rules/facts_scan_ignore.csv (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q225 | `HR018` | `열: kind,screen,pattern,reason,decided_at,by` | PROJECT | `csharp-winforms` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/rules/fix_recipes.csv (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q226 | `HR019` | `열: rule_id,layer,repair_scope,object_pattern,change_template,verify_cmd,auto_app…` | PROJECT | `oracle` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/rules/forbidden.csv (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q227 | `HR020` | `열: id,pattern,scope,level,message` | PROJECT | `mssql/oracle` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/rules/form_scen_scope.csv (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q228 | `HR021` | `열: asis_id,scope,why,decided` | PROJECT |  | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/rules/improve_discover_ignore.csv (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q229 | `HR023` | `열: source,pattern,reason,decided_at,by` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/rules/label_alias.csv (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q230 | `HR025` | `열: req_id,scope,area,asis_label,tobe_label,match,note` | PROJECT |  | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/rules/lockfacts_scan_ignore.csv (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q231 | `HR027` | `열: screen,ref,pattern,reason,decided_at,by` | PROJECT | `csharp-winforms` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/rules/map_control.mined.csv (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q232 | `HR030` | `열: "asis_type","tobe_component","count","share","examples"` | PROJECT | `farpoint` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/rules/map_domain.csv (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q233 | `HR031` | `열: prefix,feature,note` | PROJECT |  | N | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/rules/map_event.mined.csv (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q234 | `HR033` | `열: "asis_prefix","asis_event","status","count","tobe_patterns","examples"` | PROJECT | `csharp-winforms` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/rules/map_screen.csv (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q235 | `HR035` | `열: asis_id,tobe_id,title,stage,module,source` | PROJECT |  | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/rules/norm_rules.csv (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q236 | `HR036` | `열: col_pattern,num_scale,trim,upper,date_fmt,sentinel_class,compare,note` | PROJECT | `mssql/oracle` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/rules/pairs.csv (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q237 | `HR037` | `열: "menu_id","page_key","has_asis","has_mapping_md"` | PROJECT |  | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/rules/param_map.csv (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q238 | `HR038` | `열: tobe_proc,tobe_param,fe_key,asis_sp,asis_param,all_semantics,list_format,defa…` | PROJECT | `csharp-winforms` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/rules/rule_applicability.csv (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q239 | `HR039` | `열: rule_id,feature,detect,source_file,basis` | PROJECT |  | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/rules/search_cond.csv (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q240 | `HR040` | `열: domain,menu_id,primary,asis_id,lv1,lv2,screen,scope,area,tobe_order,tobe_seq,…` | PROJECT |  | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/rules/sp_pair.csv (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q241 | `HR041` | `열: menu_id,asis_sp,tobe_proc,kind,rs_map,source,note` | PROJECT | `csharp-winforms` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/rules/sp_replaced.csv (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q242 | `HR042` | `열: menu_id,asis_sp,tobe_calls,reason,decided_by,decided_at` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/rules/tobe_rule_registry.csv (60행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q243 | `CR-001` | `컬럼/Measure 셋팅(개인화 Default)` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q244 | `CR-003` | `Main Grid 컬럼 폭` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q245 | `CR-005` | `전체 팝업 버튼 순서` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q246 | `CR-006` | `Excel Download 양식(공통 모듈)` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q247 | `CR-008` | `팝업 메시지 다국어(MSG00445 등)` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q248 | `CR-009` | `그리드 필터(F4)` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q249 | `CR-010` | `그리드 Combo(Sales Site 화면 Insert 시 End Customer·Sold-to Customer)` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q250 | `CR-011` | `컬럼셋팅 팝업 Default` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q251 | `CR-012` | `그리드 End Customer→Sold-to Customer cascade` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q252 | `CR-014` | `그리드 Sales Company→Sales Plant · Sales Site→Company/Plant` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q253 | `CR-015` | `Insert 시 Project 컬럼 · Sort` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q254 | `CR-016` | `입력 불가 컬럼 배경색` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q255 | `CR-017` | `Excel Upload 컬럼명 검증 메시지 · 파일 첨부 개수` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q256 | `CR-018` | `실적 구간 배경색` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q257 | `CR-021` | `Division 조회조건 후보` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q258 | `CR-022` | `편집 중 타 기능 실행 메시지(MSG00680)` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q259 | `CR-023` | `조회조건(Model·Owner 등) 키 입력 · Main Grid` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q260 | `CR-024` | `필수 컬럼(Project Code·Plant Site) 표시 · 저장` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q261 | `CR-026` | `Division 기본값 · 메뉴 트리(Admin-System)` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q262 | `CR-027` | `Sales Company·Sales Plant 셀` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q263 | `CR-028` | `Insert 행 Div · Div 변경 시 그리드` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q264 | `CR-029` | `Condition(F6) 저장 · Sales Report ETC Insert 기능` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q265 | `CR-032` | `LBL/MSG/MENU 코드 사전` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q266 | `CR-035` | `Excel Upload 헤더 검증 메시지` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q267 | `CR-036` | `Excel Upload Validation 메시지(Sales Site/Project/Model)` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q268 | `CR-040` | `Key-in 조회조건(Project·Model/Nickname·Owner 등) 콤마 다중 입력` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q269 | `CR-041` | `Column Setting 필수 컬럼 표시·Div 전환 End Customer` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q270 | `CR-043` | `Excel Download(TEAM·FCST Type·Measure·Project)` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q271 | `CR-044` | `Div 전환 컬럼 구성·컬럼셋팅 OK 반영` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q272 | `CR-045` | `컬럼·메저 셋팅 Save/OK 재조회` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q273 | `CR-049` | `팝업 No. 컬럼(Model/Owner/Project/Version 팝업)` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q274 | `CR-050` | `텍스트 조회조건 Like 검색(Owner 팝업 User Name/EN)` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q275 | `CR-053` | `컬럼셋팅 Company ID(필수 표시·Invisible 이동)` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q276 | `CR-057` | `Delete 버튼·CRUD Status D Flag` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q277 | `CR-058` | `Measure 순서·메저셋팅 순서 저장` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q278 | `CR-059` | `Active 관리 마스터 기반 조회조건(End Customer·Sold to·Sales Site·Model/Nickname)` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q279 | `CR-061` | `Measure 순서` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q280 | `CR-063` | `조회 결과 총/건 표기` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q281 | `CR-065` | `조회조건 명칭·순서 / 대응 컬럼명` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q282 | `CR-067` | `메시지 문구` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q283 | `CR-073` | `그리드 셀 세로 병합 대상 컬럼` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q284 | `CR-078` | `조회조건 Division 콤보(DIVISION_ID 단일 선택 화면) · 하위 조회조건 · 전 그리드` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q285 | `CR-079` | `조회조건 콤보 후보 · 그리드 셀 콤보 후보(combo SQL 원천)` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q286 | `CR-082` | `공통 버튼 Reset Condition(F10)` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q287 | `CR-084` | `그리드 편집 가능 컬럼(INPUT_TP_CD · AS-IS EDIT(F2) 컬럼)` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q288 | `CR-085` | `공통 버튼 Delete(F9) · CRUD Status D · DB 삭제 반영` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q289 | `CR-087` | `공통 버튼 Save(F7) 기존행 수정 + Insert 신규행` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q290 | `CR-090` | `그리드 필수 컬럼(USER_SELECTABLE_FLAG=N · 라벨 *) 미입력 저장` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q291 | `CR-091` | `그리드 필수 컬럼 Setting(Div 별 META) · 컬럼셋팅 필수 표시 · 저장 필수 검증` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q292 | `CR-093` | `편집 모드 버튼(Edit F2) 없이 셀 직접 편집` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q293 | `CR-095` | `Excel Form 버튼` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q294 | `CR-102` | `화면·버튼·편집 권한 판정(로그인 사용자의 권한 그룹)` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q295 | `CR-103` | `AS-IS 편집(Edit) 버튼 경로의 안내 메시지(EditButton 진입점에서만 닿고 Save 진입점에서 닿지 않는 메시지 — 예 SSP00…` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q296 | `CR-104` | `그리드 행 선택용 체크 컬럼(AS-IS CHK 컬럼 + 머리글 전체 체크)` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q297 | `CR-106` | `컬럼 설정 팝업 버튼 구성` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q298 | `CR-110` | `조회 총 건수 표시` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q299 | `CR-113` | `월 범위 조회조건 기간 역전(시작 > 끝)` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q300 | `CR-114` | `스냅샷 화면샷(패널·헤더 띠 1920/1366) 픽셀 차이` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q301 | `CR-115` | `스냅샷 조회조건 공용 기간 칸 구조·아이콘` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q302 | `HR045` | `열: rule_id,kind,scope,detect_rules,title,requirement,phase,enforcers,declared_ha…` | PROJECT | `farpoint/csharp-winforms/mssql/oracle/react-fe/wijmo` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/rules/tobe_rules.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q303 | `HR046` | `To-Be 룰 색인 — 어느 룰이 어디서 기계 판정되는가 (2026-10-16)` | PROJECT | `mssql/oracle/spring-be/wijmo` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/rules/ui_design_split.csv (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q304 | `HR048` | `열: id,page_key,asis_class_drop,sheet_drop,meta_id,asis_id,capture_id,note,decide…` | PROJECT |  | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/rules/vmo_work_areas.csv (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q305 | `HR050` | `열: area,name,path_regex,status,detector,scan_cmd,hint,note,since` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/rules/vmw_screen_rules.csv (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q306 | `HR051` | `열: id,rule,to,reason,decided_at,by` | PROJECT |  | N | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/ai_usage.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q307 | `V004` | `AI 사용량·효과 취합 — AI 적용 지점(tools/Harness/rules/ai_points.csv)별 호출 수·시간·토큰·반영 건수 (20` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/align_check.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q308 | `V005` | `H1 가로 정렬 정적 검사 — AS-IS 그리드 컬럼 정렬 ↔ TO-BE 컬럼 메타(HORIZONTAL_ALIGN_CODE) + 화면 FE 정렬` | PROJECT | `oracle/react-fe` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/all_cols_check.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q309 | `V006` | `전 컬럼 선택 조회 SQL 오류(2026-11-03 엔진 갭 EG213 · GAP-340 Forecast Info All ORA-01722 유형` | PROJECT | `oracle` | N | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/asis_delete.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q310 | `V008` | `AS-IS Delete 동작 판정 단일 원천(2026-11-09 T173 — SSP0025 2·4번 허위 FAIL)` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/asis_fp.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q311 | `V009` | `AS-IS 실측 재사용 기준 = 원장 지문 (2026-11-20 사용자 지시)` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/asis_live_auto.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q312 | `V012` | `CheckList 실행 중 AS-IS 런처 자동 구동 (사용자 2026-11-13: "VM CHECKLIST 실행 시 AS-IS 실구동 런처 자` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/asis_live_rows.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q313 | `V015` | `AS-IS 실구동 결과 ↔ TO-BE 결과 건수·데이터 대조 → A1 판정 행 (사용자 2026-11-13)` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/asis_sp_src.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q314 | `V017` | `AS-IS SP 원문(Doc/asisfacts/db/modules/<schema>.<SP>.sql) 판독 공용 함수 (2026-11-18 미검증` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/asislive_scan.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q315 | `V019` | `asislive_scan.py — AS-IS 실측(런처) 실패 묶음 탐지(개선안 20261128031615_SELF · 2026-11-28)` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/checker_defect_scan.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q316 | `V023` | `checker_defect_scan.py — 검사기 판정 결함 탐색(2026-11-26 사용자 지시 'VMO 가 지금 하고 있는 보완 작업을 자` | PROJECT | `oracle/csharp-winforms/playwright` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/checklist_run.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q317 | `V025` | `VM 🔎 CheckList 체인의 1단계·3단계 실행기 (2026-11-18 사용자 지시)` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/cleanup_marker.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q318 | `V028` | `정합검증 CRUD 실제 저장 마커 행 정리 — 사내 DB(tobe)에서 E2E 마커 행과 그 저장이 연쇄로 만든 행을 백업 후 삭제(2026-1` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/combo_branch_filter.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q319 | `V029` | `AS-IS 조회조건 콤보가 BigFilter(SSP_BIGFILTER)를 거칠 때, 그 결과셋을 만드는 SP @Code 분기 본문의 ATTRIB` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/combo_oracle.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q320 | `V031` | `콤보 후보 AS-IS 원천 비교(W1 · B4 집합 / B3 순서) — Doc/verify/<ID>/combo_oracle.json (2026-` | PROJECT | `mssql/oracle/foxquery/csharp-winforms/react-fe` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/criteria_build.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q321 | `V034` | `기준 원장(대조표 원장의 기준) 정리 — AS-IS 파싱 목록 · AS-IS 실측 목록 · TO-BE RULE 을 화면 요소에 묶는다 (2026` | PROJECT | `oracle/csharp-winforms/react-fe/spring-be` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/db_orphan_sessions.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q322 | `V035` | `검증 실행이 사내 Oracle 에 남긴 장시간 세션 찾기·종료 (2026-11-12 T250)` | PROJECT | `oracle` | N | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/db_ref_check.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q323 | `V036` | `DB 참조 정합(2026-11-02 엔진 갭 EG142·EG143)` | PROJECT | `oracle` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/db_snapshot.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q324 | `V037` | `저장 전후 DB 스냅샷(2026-10-31 E05) — 저장 대상 테이블에서 화면 행과 같은 키의 행을 읽는다. 저장 세부 판정(행 수 불변·감` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/decisions.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q325 | `V040` | `결정표 — 기계로 PASS/FAIL 을 못 정한 항목(판정필요·WARN)을 사람이 한 번에 답할 수 있는 표로 만들고, 답을 원장에 '수동' 판` | PROJECT | `csharp-winforms` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/dedup_general.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q326 | `V041` | `결함 유형 행 중복 정리 — AI 판단 (2026-11-20 사용자 지시)` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/dedup_same_measure.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q327 | `V043` | `dedup_same_measure.py — 같은 측정으로 판정된 행을 CheckList 에서 대표 1행으로 (2026-11-26 사용자 'SCP` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/dedup_screen.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q328 | `V044` | `화면 안 중복 정리 — AI 판단 (2026-11-20 사용자 지시 G2)` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/diff_verify.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q329 | `V051` | `차등 검증(diff) — 화면이 실제로 보낸 call-proc 인자로 AS-IS SP(MSSQL) 와 TO-BE PROC(Oracle) 를 실행` | PROJECT | `mssql/oracle` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/e2e_paths.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q330 | `V056` | `e2e_paths — 화면별 E2E 결과·로그 위치 찾기 (2026-11-06 사용자 지시: 화면 ID 중간 폴더)` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/e2e_shard.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q331 | `V057` | `한 화면 E2E 나눠 동시 실행 (2026-11-20 D1 · 사용자 지시)` | PROJECT | `oracle/playwright` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/e2e_suite.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q332 | `V058` | `CheckList 안에서 E2E 테스트 4종 실행 (2026-11-18 사용자 지시)` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/eg_ingest.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q333 | `V061` | `엔진 갭 전용 검사기(팝업 eg_popup · Division·권한 eg_auth) 결과 → 원장 행 + e2e_results 반입(2026-1` | PROJECT | `oracle` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/engine_gate.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q334 | `V065` | `검사기 보완 구간 보호 (2026-11-20 CheckList 한 번 실행 구조 2.4)` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/engine_selfcheck.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q335 | `V066` | `엔진 변경 게이트(EN-00 · 2026-11-11) — 검증·생성 도구를 고친 뒤 실행에 투입하기 전에 '돌려 보면 드러나는' 결함을 실제로 ` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/evidence_check.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q336 | `V068` | `근거 확인기 — 결과 봉투(vibe-result/1)의 인용 근거가 실제로 있는지 기계로 확인해 근거 등급(hard/soft)을 매긴다 (202` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/expect_rows.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q337 | `V070` | `expect_rows — 화면별 기대 행 = 손 행(Doc/verify/<name>) ∪ 자동 행(Doc/verify/<ID>/auto_expe` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/f10_check.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q338 | `V071` | `F10 저장 트랜잭션 원자성 — 화면 저장 PROC(PROC_M SAVE/INS/UPD/DEL 배선)와 그 하위 호출 PROC 본문(사내오라클 ` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/facts_append_tables.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q339 | `V072` | `AS-IS 저장 SP 가 '저장마다 새 키로 행을 쌓는' 표 — Doc/asisfacts/screens/<ID>/append_tables.csv` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/facts_cellclear.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q340 | `V076` | `상위 셀 변경 → 하위 셀 초기화 AS-IS 사실(2026-11-01 엔진 갭 EG085)` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/facts_cellrules.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q341 | `V077` | `AS-IS 셀 입력 규칙 추출 — Doc/asisfacts/screens/<AS-IS ID>/cell_rules.csv` | PROJECT | `csharp-winforms` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/facts_combosrc.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q342 | `V078` | `AS-IS 콤보 원천 추출 — Doc/asisfacts/screens/<AS-IS ID>/combo_src.csv (W1 B4·B3 AS-IS ` | PROJECT | `oracle/foxquery/csharp-winforms` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/facts_combovalues.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q343 | `V079` | `AS-IS 콤보 원천 후보 값(정적 사실) — Doc/asisfacts/screens/<AS-IS ID>/combo_values.json (20` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/facts_gridcols.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q344 | `V082` | `AS-IS 그리드 컬럼 선언 사실(정합검증용) — Doc/asisfacts/screens/<AS-IS ID>/grid_columns_asis.c` | PROJECT | `csharp-winforms` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/facts_lockrules.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q345 | `V083` | `AS-IS 그리드 잠금 규칙 전개 + 컬럼별 편집 기대표 (v2 — 2026-10-30 SCP0111 D1 전면 UNKNOWN 계기 · 검사기 ` | PROJECT | `farpoint/csharp-winforms` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/facts_prereq.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q346 | `V088` | `선행 칸(먼저 채워야 하는 칸) AS-IS 사실 — 2026-11-09 T176(SSP0025 신규행 Division 오탐 10건)` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/form_scen_gen.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q347 | `V093` | `form_scen_gen.py — 폼 저장형 시나리오(Doc/verify/<ID>/form_scenarios.json) 생성 (2026-11-2` | PROJECT | `farpoint` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/formscen_scan.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q348 | `V094` | `formscen_scan.py — 폼 저장형 생성 시나리오 결과 묶음(2026-11-27 VMO 20261127132743_SELF` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/g2_asis.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q349 | `V095` | `G2 선택 조회 '조건 밖 값' 확인 — 화면이 보낸 같은 인자로 AS-IS 조회 SP 를 실행해 AS-IS 결과에도 같은 값이 나오는지 (20` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/gen_candidate_scan.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q350 | `V097` | `gen_candidate_scan.py — 작업이 끝난 뒤 생성기로 바꿀 후보와 생성기 효과를 찾는다(2026-11-30 사용자 지시 · VMO` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/gen_expect.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q351 | `V099` | `gen_expect.py <ID>... / --all [--report] — 화면 사실 → 자동 기대 행 (W8-2, 2026-11-04 사용자` | PROJECT | `csharp-winforms` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/gen_param_map_manual.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q352 | `V102` | `수동 지정 짝(sp_pair.csv source=manual)의 인자 번역표(param_map.csv) 행 생성 (2026-11-16 · SSP` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/grid_absent_guard.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q353 | `V103` | `grid_absent_guard.py — '현재 그리드에 없음' 해당없음과 같은 실행의 실측이 어긋나면 미검증(ERROR)으로 (2026-11-` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/impl_engine.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q354 | `V107` | `구현 엔진 v2 — 작업 원장(work ledger) 단일화 (2026-10-26)` | PROJECT | `react-fe` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/judge.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q355 | `V109` | `검증 항목 원장 판정 — Doc/verify/<ID>/verify_ledger.csv 의 result·evidence·tobe_ref 를 채운다` | PROJECT | `mssql/oracle/farpoint/csharp-winforms/react-fe/playwright` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/judge_e4f1_selftest.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q356 | `V110` | `judge.py 의 저장 성공 메시지(E4) ← F1(CRUD 실저장) 승계 규칙(T292) 변이 입증` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/keyset_guard.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q357 | `V113` | `키 범위 스냅샷·복원 — 자동 복원기(restore_touched)가 못 되살리는 '지우고 다시 넣기·삭제' 저장 시험용 (2026-11-04 ` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/ledger.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q358 | `V114` | `화면 검증 항목 원장 생성 — Doc/verify/<ID>/verify_ledger.csv` | PROJECT | `oracle/wijmo/csharp-winforms` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/ledger_guard.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q359 | `V116` | `정합검증 CRUD 실제 저장 안전장치 — 저장 직전 빈 키 확인 · 공유 마스터 스냅샷 기록(2026-10-24)` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/llm_desc.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q360 | `V118` | `CheckList 설명 문장 작성 — '조치 필요'·'판정 필요' 시트의 설명 칸 정리 문장을 Claude 가 쓴다 (2026-11-19 사용자` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/llm_review.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q361 | `V120` | `AI 판정 검토 — 검사엔진이 FAIL·판정필요·미검증으로 남긴 행을 Claude 가 원문과 대조해 가린다 (2026-11-19 사용자 지시)` | PACK | `oracle/foxquery/csharp-winforms/react-fe/spring-be` | Y | 기술 팩(oracle|foxquery|csharp-winforms|react-fe|spring-be)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### tools/Harness/verify/lookup_check.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q362 | `V122` | `Lookup 기반 셀 편집 후보 판정(2026-11-01 엔진 갭 EG066)` | PROJECT | `csharp-winforms` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/make_ui_test_sheet.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q363 | `V124` | `UI 테스트 Sheet — CheckList '조치 필요' 시트를 Doc/UI_TEST(SCP&SSP) 의 화면별 테스트 Excel 로 옮긴다` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/make_verify_docs.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q364 | `V125` | `화면 정합검증서 + 보완대상목록 xlsx 생성` | PROJECT | `oracle/react-fe/playwright` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/mapping_trace.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q365 | `V126` | `대조표 ↔ 검증 추적표 v2 — 대조표의 모든 행을 '검증 대상'으로 보고, 행마다 해야 할 검사를 카탈로그로 정해 결과를 단다 (2026-10` | PROJECT | `mssql/oracle/farpoint/csharp-winforms/react-fe` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/master_sweep.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q366 | `V127` | `기준정보 존재·활성 스윕(2026-11-02 엔진 갭 EG455)` | PROJECT | `oracle` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/menu_auth_sync.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q367 | `V130` | `menu_auth_sync — 그룹별 메뉴·버튼 권한 AS-IS ↔ TO-BE 대조(읽기 전용 · 2026-11-18 SCP0111 V-d959` | PROJECT | `csharp-winforms` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/meta_live_check.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q368 | `V131` | `메타·배선 실시간 검증(EN-03 · EN-22 의 확인 단계 · 2026-11-11) — 생성·보완 뒤 화면이 실제로 동작할 DB 상태인지를 ` | PROJECT | `react-fe` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/new_screen_precheck.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q369 | `V132` | `new_screen_precheck.py — EN-25 신규 화면 사전 점검 (2026-11-11 · 플랜 '추측 대신 실행')` | PROJECT | `foxquery/csharp-winforms` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/opinion_intake.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q370 | `V133` | `사용자의견 자동 처리 — CheckList '사용자의견' 열에 적은 의견을 Claude 가 읽고 처리 구분·근거·답을 만든다 (2026-11-1` | PACK | `oracle/csharp-winforms/react-fe/spring-be` | Y | 기술 팩(oracle|csharp-winforms|react-fe|spring-be)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |

### tools/Harness/verify/orch_event.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q371 | `V135` | `오케스트라 사건 기록(Python 쪽) — .vibe/orch/events.jsonl 에 한 줄 1건(JSON) 덧붙임 (2026-11-19 오` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/pending_recheck.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q372 | `V137` | `미검증 해소 보완 뒤 CheckList 재수행 전인지 판단(2026-11-19 사용자 지시)` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/pkg_asis_map.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q373 | `V138` | `pkg_asis_map.py — TO-BE PKG 원문에 적힌 AS-IS SP 이름으로 짝을 읽는다 (2026-11-11 · EN-02 ② 짝 ` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/popup_data_check.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q374 | `V142` | `M3 팝업 데이터 조회 정적+DB 검사 — AS-IS 개인화(TitleSet) 팝업 목록 ↔ TO-BE 메타 조회를 '화면이 보낼 수 있는 Di` | PROJECT | `oracle/react-fe/spring-be` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/precision.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q375 | `V144` | `조치필요 정밀도(2026-11-06 플랜 G1) — 판(version)마다 '조치 필요' 시트 행 수 ÷ 사용자 확인 실결함 수를 기록한다.` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/prereq.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q376 | `V145` | `정합검증 사전 작업 점검·선수행 — run_verify.py 1단계 앞에서 실행 (2026-10-28)` | PROJECT | `mssql/oracle/playwright` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/proc_errmsg.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q377 | `V146` | `저장 오류코드 → TO-BE 서버 문구(프로시저 원문) 조회 (2026-11-25 T646 · SCP0005 MSG00043 3행)` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/repair_apply.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q378 | `V149` | `레시피 자동 적용기(보완실행 단계 · 2026-11-08 사용자 결정 '남은 것 진행' ③) — fixlist.csv × fix_recipes.` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/repair_scope.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q379 | `V152` | `보완 영향 범위 산출(EN-23 · 2026-11-11) — 직전 정합검증 뒤에 '실제로 바뀐 것'을 측정하고, 그 변경이 걸리는 원장 행·검사` | PROJECT | `react-fe` | N | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/restore_touched.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q380 | `V153` | `시험이 원복하지 못한 기존 행 자동 복원(2026-11-02 T39 — DMF0005 저장 SP 가 다른 칸까지 변경)` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/run_verify.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q381 | `V157` | `화면 정합검증 한 번에 실행 — Vibe_Manager '🔎 화면 정합검증' 이 부르는 진입점` | PROJECT | `oracle/react-fe/playwright` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/safe_io.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q382 | `V158` | `공용 결과 파일 안전 읽기·쓰기(2026-11-13 엔진 점검 · T284)` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/save_audit.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q383 | `V159` | `F8 감사 필드 · F7 저장 연계 테이블 정적 판정 — CRUD 실제 저장(E2E) 이 남긴 행의 정리 백업으로 판정 (2026-10-27)` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/save_diff.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q384 | `V160` | `save_diff.py — EN-02 ③ 저장 SP 실행 대조 (2026-11-11 · 플랜 '추측 대신 실행' M1 · 사용자 승인 2026-` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/save_diff_targets.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q385 | `V161` | `save_diff_targets.py — EN-02 ③ 저장 SP 실행 대조의 대상·제외 목록 (2026-11-11 · 플랜 '추측 대신 실행'` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/save_residue.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q386 | `V162` | `실저장 잔존 변경 실측(2026-10-31) — 저장 대상 테이블에서 E2E 계정이 --since 이후 만들거나 고친 행 수를 DB 에서 센다.` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/scenario_env.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q387 | `V164` | `scenario_env.py <ID> [...] — 화면별 데이터 전제 프로필(W8-5, 2026-11-05) → Doc/verify/<ID>/` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/snap_expect.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q388 | `V176` | `스냅샷 기대 템플릿(AS-IS 유래 부분 기대) 생성 — Doc/verify/<ID>/snap/expected/<key>.json (2026-1` | PROJECT | `oracle` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/sort_check.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q389 | `V179` | `결과 정렬(A6) 정적 대조 — AS-IS SP ORDER BY(sort_rules.csv) ↔ TO-BE PKG 프로시저 ORDER BY(사내` | PROJECT | `spring-be` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/sort_ci_check.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q390 | `V180` | `문자 정렬 키의 대소문자 무시·NULL 먼저 점검(2026-11-02 엔진 갭 EG034)` | PROJECT | `mssql` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/source_snap.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q391 | `V181` | `화면 소스 기준선(지문) — 수정분 재점검의 바탕 (2026-11-20 사용자 지시)` | PROJECT | `react-fe` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/sources_extract.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q392 | `V182` | `검증 지식 원천 xlsx 3개 → MD + 기계판독 CSV + 이미지 (누락 0 증명 포함) — Doc/verify/sources/` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/sqllog_calls.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q393 | `V185` | `sqllog_calls.py — 사내 호출 로그(SCM_COM_SQL_LOG)에서 화면의 실제 PROC 호출 인자를 읽는다 (2026-11-11` | PROJECT | `oracle` | N | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/syn_check.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q394 | `V187` | `화면이 BE 계정(SCMP_APP)으로 접근하는 DB 객체의 시노님·권한 정적 검사 (읽기 전용 — 고치지 않는다)` | PROJECT | `react-fe` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/syn_fix.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q395 | `V188` | `앱 계정(SCMP_APP) 시노님 누락 자동 보완 + 이력 (2026-10-29 사용자 지시: "시노님이 없어서 실행이 안되는 경우에는 시노님 ` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/test_unverified_gate.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q396 | `V189` | `2026-11-25 미검증 해소 게이트 시험(checklist_run.py settle_state, gate) · 사용: py tools/Har` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/titleset_check.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q397 | `V191` | `사용자 칸·Measure 설정(SCM_MST_TITLESET_USER) 정합(2026-11-02 엔진 갭 EG025·EG399)` | PROJECT | `mssql` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/Harness/verify/titleset_guard.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q398 | `V192` | `컬럼 설정 Save 시험용 개인화 스냅샷·복원 (2026-11-04 · EG021/EG392)` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/trace_all.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q399 | `V195` | `전 화면 대조표 검증 커버리지 집계 (사용자 지시 2026-10-26 — '전체에 대해서 검증을 제대로 하도록')` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/unverified_resolve.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q400 | `V196` | `CheckList 미검증 자동 해소 1단계: 분류 + 자동 재측정 (2026-11-18 사용자 지시)` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/xlsx_probe.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q401 | `V200` | `Excel 시험 도우미(2026-11-01 EG420·EG421)` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/Harness/verify/xlsx_rows.py (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q402 | `V201` | `양식 xlsx 에 데이터 행을 써서 업로드 시험 파일을 만든다(2026-11-25 T584 SCP0005 M1 V-219edc76).` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/VibeManager/orch-selfcheck.js (2행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q403 | `S10` | `용량(.vibe 로그, BE 파일 로그 nscm-be/logs, 백업, 스냅샷, 디스크 남은 용량)` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q404 | `S16` | `검사기 판정 결함. 전 화면 원장의 판정 근거에서 검사기 결함 후보(한 글자 칸 이름, 같은 문구 반복, 재지 못한 행의 해당없음, 결과와 증거` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/VibeManager/orch-watch.js (2행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q405 | `R13` | `화면 진입 실패 반복. 실행 로그에 화면 진입 실패 5회 이상 또는 진입 확인 실패` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q406 | `R6` | `서버 포트만 열리고 HTTP 응답 없음 60초, 또는 체인 실행 중 서버 꺼짐` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/VibeManager/quick.json (33행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q407 | `Q003` | `🔎 CheckList 전체기능 재점검` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q408 | `Q004` | `🔁 CheckList 수정분 재점검` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q409 | `Q006` | `📋 TestResultList` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q410 | `Q008` | `📝 문서 생성` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q411 | `Q025` | `🚀 ID 하나로 전체` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q412 | `Q026` | `🧩 새 화면 (from AS-IS) → 개발부터 테스트까지` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q413 | `Q027` | `📏 새 화면 (from 설계서) → 개발부터 테스트까지` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q414 | `Q037` | `🚒 자동보완` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q415 | `Q050` | `👤 계정 확인` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q416 | `Q051` | `📋 대조표` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q417 | `Q053` | `📜 이관 룰셋` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q418 | `Q055` | `🧾 대조표 검증 커버리지 (전 화면)` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q419 | `Q057` | `📂 산출물 폴더 (Doc/asisfacts)` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q420 | `Q058` | `🔄 BE & FE Finish & Start` | PACK | `react18-nscm;springboot3` | N | 기술 팩(react18-nscm;springboot3)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |
| Q421 | `Q059` | `🔁 BE & FE Start` | PACK | `react18-nscm;springboot3` | N | 기술 팩(react18-nscm;springboot3)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |
| Q422 | `Q060` | `☕ BE Start` | PACK | `springboot3` | N | 기술 팩(springboot3)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |
| Q423 | `Q061` | `🎨 FE Start` | PACK | `react18-nscm` | N | 기술 팩(react18-nscm)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |
| Q424 | `Q062` | `🛑 BE & FE Finish` | PACK | `react18-nscm;springboot3` | N | 기술 팩(react18-nscm;springboot3)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |
| Q425 | `Q063` | `🟥 BE Finish` | PACK | `springboot3` | N | 기술 팩(springboot3)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |
| Q426 | `Q064` | `🟧 FE Finish` | PACK | `react18-nscm` | N | 기술 팩(react18-nscm)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |
| Q427 | `Q065` | `🌐 Open Browser(NSCM)` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q428 | `Q073` | `🌐 다국어 JSON 재생성` | PACK | `react18-nscm` | N | 기술 팩(react18-nscm)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |
| Q429 | `Q074` | `🔌 DB 접속 (.env.asis)` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q430 | `Q075` | `🗄️ AS-IS (asisfacts.json)` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q431 | `Q076` | `🏗️ TO-BE (tobefacts.json)` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q432 | `Q077` | `🔩 하네스 (harness.json)` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q433 | `Q078` | `🧭 작업 모드 (DB MODE / UI/DB MODE)` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q434 | `Q091` | `🎭 E2E (e2e.config.json)` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q435 | `Q092` | `🧾 환경 요약 (env.json)` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q436 | `Q093` | `🩺 DB 접속 확인 (probe)` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q437 | `Q095` | `🔧 환경 노트` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q438 | `Q099` | `⬆️ Source Backup` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q439 | `Q100` | `👥 E2E 사용자 관리 (users.json)` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/VibeManager/rules/00_ENV.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q440 | `VR001` | `00_ENV — Vibe_Manager 환경 단일 출처 (2026-10-19 이관)` | PROJECT | `mssql/oracle/react-fe/spring-be/playwright` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/VibeManager/rules/10_RULES_KEEP.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q441 | `VR002` | `10_RULES_KEEP — Vibe_Manager 이관 룰셋 (지켜야 하는 룰, 2026-10-19)` | PROJECT | `csharp-winforms/mssql/oracle/react-fe/spring-be/wijmo/playwr…` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/VibeManager/rules/20_RULES_SKIP.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q442 | `VR003` | `20_RULES_SKIP — 이관하지 않은 룰·프로세스와 이유 (2026-10-19)` | PROJECT | `oracle` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/VibeManager/rules/30_HOOK_DISPOSITION.csv (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q443 | `VR004` | `열: no,hook,class,trigger,disposition,vibe_where,reason,summary` | PROJECT | `csharp-winforms/foxquery/mssql/oracle/react-fe/spring-be/wij…` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/VibeManager/rules/40_SEARCH_COND.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q444 | `VR005` | `조회조건 기준 — SCP·SSP (FE 생성 시 조회조건 순서·사용여부·명칭)` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/VibeManager/rules/50_DOC_STYLE.md (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q445 | `VR006` | `50_DOC_STYLE — 문장 규칙 (사용자 상시 지시 2026-11-13)` | PROJECT | `csharp-winforms` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/VibeManager/rules/env.json (1행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q446 | `VR007` | `JSON 키: {` | PROJECT | `mssql/oracle/react-fe/spring-be/playwright` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |

### tools/VibeManager/steps.json (5행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q447 | `S1` | `1. AS-IS 분석 (C# 파서 · 대조표)` | BASE-TPL | `csharp-winforms;mssql` | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q448 | `S10` | `8. 테스트 결과 (TestResultList · UI 테스트 Excel · 골든)` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q449 | `S11` | `10. 클라우드 이관` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q450 | `S1L` | `2. AS-IS 실측 (런처 구동)` | BASE-TPL | `csharp-winforms` | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q451 | `S8` | `6. 테스트 · UI CheckList (E2E 4종 smoke·crud·auth·authcrud 포함 → CheckList · ActionIt…` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/VibeManager/user_checks.json (6행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q452 | `UC-U19` | `SCP0028 체인이 단계 오류로 끝난 뒤 VMW 목록에서 사라졌는데 체인이 다음 단계를 계속 띄우고, VMO 가 그 오류를 감지·자가 보완하지…` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q453 | `UC-U20` | `VMO R14 가 재개된 SCP0028 CheckList(정상 실행)를 '중지 뒤 계속 실행'으로 보고 멈췄는데, VMO 가 그 판단이 틀렸다는…` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q454 | `UC-U31` | `계획 구현 항목 D2, D3, D4 가 남은 상태에서 SCP0005 화면 측정을 먼저 실행함` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q455 | `UC-U38` | `VMW CheckList SCP0005 가 11-30 21:44, 21:52 두 번 1단계 측정에서 엔진 변경 게이트 실패(exit 3)로 끝났…` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q456 | `UC-U4` | `화면 진입 실패(R13)가 해결되지 않은 채 남거나 복구 뒤 재발` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q457 | `UC-U6` | `사용자 또는 에이전트 중지 뒤 실패 사건(R1, R2, R5, R11)이 거짓으로 올라감` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

### tools/VibeManager/user_rules.json (31행)

| 질문 번호 | 항목 | 항목 제목 | 지금 분류 | 팩 | AS-IS 의존 | 질문 |
|---|---|---|---|---|---|---|
| Q458 | `UR-R10` | `VM 의 Git 작업은 작업 종류마다 지정한 계정과 원격 주소를 명시해 실행하고 PC 전역 git 설정에 기대지 않음` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q459 | `UR-R134` | `VMO 는 사용자가 실행하지 않았거나 앞 실행이 남긴 프로세스의 대기, 잠금을 진행 중 작업으로 보고하지 않고 출처(작업 ID, PID)를 확인…` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q460 | `UR-R144` | `VMO 는 실행 중 화면 진입 실패를 사람보다 먼저 감지해 원인 확인, 보완, 확인 뒤 그 화면을 다시 실행함` | PACK | `react-fe` | N | 기술 팩(react-fe)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |
| Q461 | `UR-R16` | `TO-BE 룰로 바뀐 동작은 오류로 판정하지 않고 같은 항목의 조치필요 행은 1행으로 묶음` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q462 | `UR-R169` | `체인 단계가 오류로 끝나면 다음 단계를 띄우지 않고 체인을 오류 상태로 멈추며, VMO는 사용자 지시 없이 그 오류를 사건으로 올려 원인 확인,…` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q463 | `UR-R184` | `AI 작업은 최종 보고 전에 자기가 띄운 프로세스, DB 실행이 끝났는지 확인하고 남은 실행이 있으면 완료로 보고하지 않고 그 실행을 보고에 적…` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q464 | `UR-R19` | `사용자가 대상 아님으로 판정한 항목과 같은 유형은 전 화면에서 판정 대상에서 뺌` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q465 | `UR-R20` | `CheckList 오류 행은 대상 항목명(컨트롤, 컬럼)과 AS-IS, TO-BE 값을 적고 같은 항목 중복 행은 1행으로 묶음` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q466 | `UR-R203` | `PPT 흐름도 연결선은 도형 윤곽선과 도형 안을 지나지 않게 경로를 잡고 장표 상단 제목은 한 줄에 들어가게 영역 폭을 넓힘` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q467 | `UR-R22` | `검사기는 메시지 ID 를 실제 호출 경로(화면 onError, 공용 기본 처리)에서 쓰는 값으로 판정하고 참조 0건 상수는 판정 근거로 쓰지 않…` | PACK | `react-fe` | Y | 기술 팩(react-fe)에 둘지 확인. 기술 낱말을 빼면 공용 기준으로 둘 수 있는지 확인 |
| Q468 | `UR-R230` | `승인된 계획의 구현 항목이 남아 있으면 화면 측정, 통합 시험을 시작하지 않고 구현을 먼저 끝냄(plan_state.py 기록, check-pl…` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q469 | `UR-R234` | `CheckList 1화면 소요가 목표(checklistTargetMin)를 넘으면 단계, 하위 단계, AI 세션별 시작, 종료 시각과 소요를 나…` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q470 | `UR-R241` | `검사 실행에 필요한 화면별 사실 파일은 수작업 1화면에 기대지 않고 AS-IS 원문에서 생성기로 전 화면 만들고, 상세 시트 칸은 원문 진입 경…` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q471 | `UR-R30` | `검사기는 붙여넣기 대상 그리드의 편집 가능 컬럼마다 붙여넣기 결과를 실측하고 값이 들어가지 않은 컬럼을 조치필요로 판정함` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q472 | `UR-R306` | `VMW, WORKBENCH, 문서 생성기의 화면 목록은 화면 범위 규칙 파일(vmw_screen_rules.csv) 1곳의 제외, ID 바꿈, …` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q473 | `UR-R307` | `화면을 대상 목록에서 빼면 실행 중, 대기 중, 재개 기록, 최근 선택에서도 같은 시점에 그 화면을 빼고 전체 건수(n/N)를 다시 셈` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q474 | `UR-R308` | `문서, 작업 대상 화면 범위는 사내 DB 메뉴 USE_YN 값만으로 넣거나 빼지 않고 사용자가 정한 화면 범위 규칙을 먼저 따르며 둘이 다르면 …` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q475 | `UR-R309` | `화면 문서 생성기는 화면 ID 로 소스를 찾지 못하면 사내 DB 메뉴에 연결된 메뉴 ID, 라우트, 소스 폴더, 패키지를 따라 연결하고 화면 I…` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q476 | `UR-R321` | `검증 쿼리 생성기는 사용자가 확인하려는 결과(오류 발생 건과 원인)를 첫 블록에 1건 1행으로 내고 블록마다 결과 행이 뜻하는 내용을 주석으로 …` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q477 | `UR-R33` | `검사기는 그리드 편집 컬럼의 입력 제한(정수, 음수 허용, 음수 글자색)과 조회조건 팝업의 LIKE 검색을 AS-IS 실측과 대조해 차이를 조치…` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q478 | `UR-R334` | `VM 환경설정, 룰, hook, 하네스, DB 접속은 프로젝트 단위로 두고 새 프로젝트는 공통 기본만 이어받아 그 프로젝트의 AS-IS, TO-…` | PROJECT | `react-fe` | Y | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |
| Q479 | `UR-R336` | `프로젝트 설정에서 AS-IS 는 선택 항목으로 두고 AS-IS 없는 프로젝트는 AS-IS 파싱, 실측, 대조 단계를 메뉴, 체인, 게이트에서 빼…` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q480 | `UR-R41` | `검사기는 라벨, 순번이 같아도 컬럼 ID 가 다르면 조치필요로 남김` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q481 | `UR-R57` | `VM 의 Git 작업은 실행 전 다른 git 프로세스가 없는데 남은 index.lock 이 있으면 지우고 실행하며 다른 git 프로세스가 있으면…` | PROJECT |  | N | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |
| Q482 | `UR-R68` | `VM 서버 메뉴는 대상 시스템(TO-BE, AS-IS)별 중분류 아래에 두고 여러 단계를 차례로 실행하는 묶음 메뉴와 단계별 단독 메뉴를 함께 …` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q483 | `UR-R80` | `CheckList 는 미검증 0건이 된 뒤 생성하고 오류 누락과 검사엔진 결함에서 나온 거짓 오류를 둘 다 0건으로 둠` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q484 | `UR-R82` | `CheckList 를 만드는 모든 실행 경로는 같은 실행에서 그 CheckList 조치필요 행으로 Doc/UI_TEST(SCP&SSP) 시험 E…` | PROJECT |  | N | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |
| Q485 | `UR-R83` | `산출물 폴더 경로는 설정 1곳에 두고 VM, 생성기, 실행 중인 AI 세션이 그 값을 읽어 쓰며 소스에 경로를 따로 적지 않음` | PROJECT |  | N | NSCM 전용으로 둘지 확인. 공용 원리가 있으면 자리표시 기준으로 나눌지 확인 |
| Q486 | `UR-R84` | `CheckList 오류 행 설명은 간결한 오류명, 대상 위치(조회조건 항목 또는 탭, 그리드, 컬럼), AS-IS 표기·동작, TO-BE 표기·…` | BASE-TPL |  | Y | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q487 | `UR-R85` | `권한 없는 계정의 URL 직접 접근 검사는 새 브라우저 세션에서 측정하고 앞 계정 화면이 남은 상태를 근거로 판정하지 않음` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |
| Q488 | `UR-R98` | `DB MODE 에서 VM 이 띄운 AI 는 FE 오류를 고치지 않고 오류로 표기한 뒤 수정 가이드(파일:라인, 변경 전후, 검증법)만 남김` | BASE-TPL |  | N | NSCM 값을 자리표시로 바꾸고 나머지를 모든 프로젝트 공용 기준으로 둘지 확인 |

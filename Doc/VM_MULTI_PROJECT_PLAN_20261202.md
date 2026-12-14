# VM 멀티 프로젝트 전환 플랜 (2026-12-02)

사용자 지시(2026-12-02): VM 에 프로젝트 생성, 프로젝트 선택 기능 추가. 현재 설정·RULE·HOOK·하네스는 NSCM 선택 때 그대로 적용. 다음 프로젝트 PartnerERP_SAMWON(AS-IS PowerBuilder, TO-BE React, 구조 다름). 언어와 무관한 기준은 여러 프로젝트가 상속. AS-IS 언어·DB, TO-BE 프레임워크·그리드·DB 선택에 따라 파서·분석·생성 도구가 달라짐. 필요한 SKILL 을 받아 쓰는 기능 확장.

상태: 2026-12-02 10:38 사용자 승인('권장안으로 P0 시작'). 결정 D1~D12 = 권장안. P0 을 VMO BATCH JOB 으로 등록. 코드 변경 0건.
수정 이력: 2026-12-02 사용자 지시 '팩 범위에 VB, MyPlatform, X-Platform 파서와 분석 도구까지 추가' → 3.2절, 3.7절(신규), 6절 P10, 8절, 9절 D9~D12, 10절. 같은 날 'SAMWON 현재 판은 PowerBuilder 2025' → 1.5절, 3.2절, 6절 P7, 7절. 같은 날 '신규 프로젝트에 AS-IS 가 필수는 아님, TO-BE 만 생성하는 프로젝트도 가능' → 2절 원칙 7, 3.2절, 3.3절, 3.4절, 3.8절(신규), 4.1절, 5.2절, 5.3절, 6절 P6·P11, 8절, 9절 D13·D14. 같은 날 'AI 에게 DB 부터 UI 까지 생성을 요구할 수 있음, 업무 분야와 규모(소규모, 중소, 엔터프라이즈)에 따라 DB 구조부터 UI 까지 달라짐, SmartMES 는 참고만 하고 방식은 최신 기준' → 3.9절(신규), 3.4절, 5.2절, 6절 P12, 8절, 9절 D13~D18 다시 제시. 같은 날 'PowerBuilder 2025 를 웹이 아닌 PowerBuilder 그대로 보완(Window, DataWindow 추가·보완)' 단계 추가 승인 → 2절 원칙 7, 3.2절, 3.4절, 3.10절(신규), 5.2절, 6절 P13, 8절, 9절 D19~D22, 10절.

## 1. 현재 구조 실측 (2026-12-02 10:25~10:31, grep·파일 조회)

### 1.1 NSCM 고정 값이 든 파일

| 폴더 | 파일 수 | nscm-fe·be | GSCM | 절대 경로 C:\Projects\NSCM | DB 이름(SCM_MGR·ZIOUI1·LGCE) | 화면 ID 규칙(DMF·SCP·SSP) |
|---|---|---|---|---|---|---|
| tools/VibeManager | 231 | 69파일 626곳 | 16파일 | 16파일 | 11파일 | 104파일 |
| tools/Harness | 348 | 44파일 92곳 | 54파일 | 10파일 | 48파일 | 223파일 |
| tools/E2E | 128 | 51파일 | 7파일 | 3파일 | 6파일 | 77파일 |
| tools/AsisFacts | 69 | 0 | 8파일 | 24파일 | 2파일 | 9파일 |
| tools/AsisLive | 37 | 0 | 9파일 | 0 | 0 | 16파일 |
| tools/DbConn | 25 | 1파일 | 1파일 | 7파일 | 11파일 | 20파일 |
| tools/Docs | 20 | 7파일 | 5파일 | 0 | 6파일 | 9파일 |
| tools/CommonSync | 4 | 4파일 78곳 | 0 | 1파일 | 0 | 2파일 |
| .claude/hooks | 14 | 6파일 | 0 | 5파일 | 1파일 | 2파일 |

### 1.2 기술 의존 (tools 전체, 파일 수)

| 의존 | 파일 수 | 뜻 |
|---|---|---|
| ROOT 를 자기 위치에서 상대 계산하는 Python | 228 | 도구가 프로젝트 저장소 안에 있다는 전제 |
| harness.json 을 읽는 파일 | 207 | 설정 단일 파일 전제 |
| NSCM TO-BE API·메타(call-proc, SCM_ADM_, SHEET_COLUMNS) | 286 | TO-BE 프레임워크 전용 |
| MSSQL 전용(pyodbc, ScriptDom 등) | 141 | AS-IS DB 전용 |
| Oracle 전용(oracledb, sqlplus 등) | 77 | TO-BE DB 전용 |
| FarPoint Spread(AS-IS 그리드) | 68 | AS-IS UI 부품 전용 |
| FoxQuery·foxml(AS-IS 데이터 호출) | 52 | AS-IS 프레임워크 전용 |
| Wijmo FlexGrid(TO-BE 그리드) | 44 | TO-BE 그리드 전용 |

### 1.3 VM 이 프로젝트를 정하는 방식
- `extension.js:57` findRoot: 설정 projectRoot → 작업 폴더 중 tools/AsisFacts 있는 곳 → 기본값 `C:\Projects\NSCM`
- `extension.js:71` pathsCompute: 폴더 16종 기본값이 NSCM 구조(nscm-fe, Doc/asisfacts 등)
- VS Code 설정 키 32개, harness.json 최상위 40개 + orch 68개, steps.json 10단계, quick.json 5그룹 100항목
- 상태 폴더 `.vibe/` 는 저장소 루트 아래 1개

### 1.4 룰·hook·하네스 자산
- 룰 hook 문서 157종. 분류표 `30_HOOK_DISPOSITION.csv`: KEEP-RULE 70, KEEP-GATE 48, SKIP 27, REF 12
- TO-BE 룰 원장 357행(`tobe_rule_registry.csv`), 하네스 규칙 파일 51개
- 프롬프트 = `tools/Harness/prompts` 바로 아래 .bak 뺀 파일 10개. 하위 폴더 `examples` 39개(INDEX 1, control 20, event 18)는 따로 셈(12-03 12:52 측정)
- 실행 hook = `.claude/settings.json` 등록 명령 15개(4개 시점: PreToolUse, PostToolUse, UserPromptSubmit, Stop). 그중 `.claude/hooks` 스크립트 12개, `tools/Harness/hooks` 3개. `settings.local.json` Stop 1개(auto-improve-on-stop.js)는 따로 셈
- `.claude/hooks` 폴더 .bak 뺀 파일 19개 = 등록 스크립트 12 + auto-improve-on-stop.js 1 + 미등록 .sh 5 + README.md 1(12-03 12:52 측정)
- 경로별 규약 4개(`.claude/rules`), 에이전트 1개, 프로젝트 스킬 2개
- AS-IS 파서 = C# Roslyn(csproj 1개, .cs 27개) + Python 교차검증. 출력 = 화면별 Fact Pack CSV(446화면)
- 설치된 사용자 스킬 14개(`~/.claude/skills`): csharp-expert, winforms-expert, java-springboot, vercel-react-best-practices, db 등. PowerBuilder 스킬 없음

### 1.5 PartnerERP_SAMWON 현황 (C:\Projects\SAMWON_PartnerERP, 읽기만)
- 저장소 있음(커밋 3건). AS-IS PowerBuilder 내보내기 소스: srd 2,352, srw 941, srf 349, sru 139, srs 64, srm 11, srp 6, srj 1, sra 1
- PowerBuilder 판: 사용자 확인값 2025(2026-12-02). 그 저장소 CLAUDE.md 에는 10.5 로 적힘. srd 2,352개의 형식 표시(release 줄, 12-02 10:36 조회) = 10.5 가 2,235개, 8 이 115개, 5 가 2개. 개발 도구는 2025, DataWindow 저장 형식은 옛 판이 섞임. 인코딩 UTF-8(BOM) 2,352개
- TO-BE: React 19 + Vite + Tailwind v4, TanStack Table v8, Zustand, TanStack Query, Express + mssql. 화면 tsx 387개
- DB: 기존 MSSQL 그대로(테이블 666개, SP 변경 없음). ORM 없음
- 자체 분석 산출물 있음: `scripts/pb-analysis`, `docs/samwon_func_spec.json`, `samwon_dw_columns.json` 등. 자체 CLAUDE.md(화면 체크리스트 13가지)
- NSCM 과 다른 점: BE Spring 없음, TO-BE DB 변환 없음(MSSQL → MSSQL), 그리드 Wijmo 아님, 메타 테이블 구동 아님

## 2. 설계 원칙

1. NSCM 회귀 0. 단계마다 NSCM 결과가 전과 같다는 증빙(4.3절 게이트)을 통과해야 다음 단계로 감
2. 옮기기 전에 분류. 파일을 옮기는 일은 분류표가 확정된 뒤에만 함
3. 한 번에 갈아엎지 않음. 프로젝트 맥락 1곳을 먼저 만들고, 도구는 그 맥락을 읽도록 1묶음씩 바꿈. 바꾸지 않은 도구는 NSCM 에서 종전대로 돎
4. 언어 중립 계약은 Fact Pack. AS-IS 파서가 무엇이든 같은 CSV 열을 내면 뒤 단계(대조표, 원장, 판정, 문서)는 같은 코드를 씀
5. 상속은 선언으로. 프로젝트가 무엇을 물려받는지 project.json 과 팩 목록에 적고, 실제 적용 파일 목록을 도구가 계산해 보여 줌
6. 사람 승인 범위 유지. 실행 hook, .claude/settings, DB 객체, 작업 모드는 프로젝트마다 사람이 확정
7. AS-IS 는 선택. 프로젝트 종류 = 전환(AS-IS → TO-BE), 신규(TO-BE 만), 유지보수(같은 기술 그대로 보완, 3.10절).
8. Git 계정(2026-12-02 사용자 정정). VM 관련 소스(VM, VMO, VMW, CORE·PACK, P9 뒤 VibeCore 저장소) 백업 = leekc297 만. 프로젝트별 Git 은 project.json `git` 항목(원격, 용도 백업·내려받기·올리기, 원격별 계정)을 프로젝트 설정에서 정한 뒤 진행, 설정 없으면 Git 작업 안 함. NSCM 은 기존 Git 유지(Source Backup = leekc297 NSCM_NEW, Download & Merge·Upload(UI) = nscm-fe common 원격 gyucheollee297), project.json 에는 그 값을 옮겨 적기만 함

## 3. 목표 구조

### 3.1 3계층

| 계층 | 내용 | 위치(권장안) |
|---|---|---|
| CORE | VM·VMW·VMO 확장, 절차(단계·BATCH JOB·게이트 틀), 언어 중립 룰, Fact Pack 계약, 공통 검사 틀 | 별도 저장소 `C:\Projects\VibeCore` |
| PACK | 기술별 묶음. 파서, 프로브, 생성 템플릿, 그 기술의 룰·hook·스킬 목록 | `VibeCore/packs/<종류>/<이름>` |
| PROJECT | 프로젝트 고유 값. 경로, 접속, 화면 ID 규칙, 업무 룰, 사용자 결정, 기록 | 각 프로젝트 저장소 `vibe/` 와 `.vibe/` |

적용 순서: CORE → PACK → PROJECT. 뒤 계층이 앞 계층 값을 덮음. 덮은 항목은 목록으로 표시.

### 3.2 PACK 종류(프로젝트 생성 때 고르는 축)

| 축 | 첫 팩(NSCM 에서 추출) | SAMWON 용 | 뒤에 추가할 후보 |
|---|---|---|---|
| 프로젝트 종류 | 전환 | 전환, 같은 저장소에 유지보수(PowerBuilder 2025) 추가 가능 | 신규(TO-BE 만, 3.8절), 유지보수(3.10절) |
| AS-IS 언어·UI | csharp-winforms(+FoxQuery, FarPoint) | powerbuilder (지원 판 5~2025, srd·srw·sru·srf·srs·srm·srp·srj·sra) | 이번 범위에 포함: visual-basic-6, visual-basic-net, miplatform, xplatform (3.7절) |
| AS-IS DB | mssql | mssql | oracle, 그 밖 |
| TO-BE FE | react18-nscm(메타 구동, call-proc) | react19-vite-tailwind | 그 밖 |
| TO-BE 그리드 | wijmo-flexgrid | tanstack-table-v8 | ag-grid 등 |
| TO-BE BE | springboot35-mybatis | express-mssql | 그 밖 |
| TO-BE DB | oracle19c(+MSSQL → Oracle 변환 룰) | mssql(변환 없음) | 그 밖 |
| 개발 방식 | DB 우선(작업 모드 DB_ONLY·DB_FE) | SP 우선, 인라인 SQL 금지 | 프로젝트별 |

AS-IS 축 3개(언어·UI, DB, 실측)는 프로젝트 종류가 신규면 고르지 않음. TO-BE 축은 두 종류 모두 필수.

팩 1개의 구성: `pack.json`(이름, 종류, 제공 기능, 필요한 스킬, 요구 도구), `parser/` 또는 `probe/`, `rules/`, `hooks/`, `prompts/`, `templates/`, `selftest`.

### 3.3 팩이 지켜야 하는 계약

| 계약 | 내용 | 지금 구현 |
|---|---|---|
| AS-IS 파서 | 입력 = 소스 루트. 출력 = Fact Pack(files, controls, events, actions, endpoints, grid_columns, validations, popups, 미해결 표시). 두 구현 교차검증 | AsisFacts(Roslyn) + crosscheck.py |
| AS-IS DB | 접속, 객체 목록, SP 원문, 실행 기록 조회 | DbConn(mssql) |
| AS-IS 실측 | 화면 열기, 조회, 덤프(선택 기능. 없으면 실측 행은 미검증) | AsisLive(WinForms 호스트) |
| TO-BE 사실 | 화면 목록, 컴포넌트, API 호출, 그리드 컬럼 | TobeFacts + tobefacts/db |
| TO-BE 프로브 | E2E 에서 그리드·조건·버튼·팝업을 읽고 조작하는 함수 묶음 | tools/E2E/lib(Wijmo 전용 44파일) |
| 생성·게이트 | 새 화면 틀 생성, 금지 패턴 검사 | gen.js, check.js, templates.js |
| DB 변환 | AS-IS SQL → TO-BE SQL 규칙(같은 DB 면 없음, 신규 프로젝트면 없음) | port_pkg, norm_rules |
| 요구 원장(신규 프로젝트) | 입력 = 요구사항 문서, 화면 설계서, DB 설계, 업무 규칙. 출력 = Spec Pack(3.8절). Fact Pack 과 같은 요소 키를 씀 | 없음(새로 만듦) |

Fact Pack 열 정의는 P0 에서 현행 CSV 헤더를 그대로 떠서 `CORE/contracts/factpack_v1.json` 으로 고정. NSCM 전용 열(FoxQuery 키 등)은 확장 열로 분리.

### 3.4 project.json (프로젝트 저장소 `vibe/project.json`)

```json
{
  "id": "NSCM", "name": "LGES NSCM", "core": ">=3.0", "kind": "conversion",
  "packs": { "asisLang": "csharp-winforms", "asisDb": "mssql", "tobeFe": "react18-nscm", "tobeGrid": "wijmo-flexgrid", "tobeBe": "springboot35-mybatis", "tobeDb": "oracle19c", "devMode": "db-first" },
  "paths": { "asisSrc": "GSCM", "fe": "nscm-fe", "be": "nscm-be", "doc": "Doc", "tools": "tools" },
  "screenId": "^(?:(?:DEMO|DMF|DM|FDM|FM|FPC|FP|GSD|MM|NLE|NMM|NPP|NSD|SCM|SCP|SSP)\\d+|GSCM_[A-Z]+)$",
  "layout": "legacy-in-repo",
  "skills": { "required": [], "recommended": [] },
  "inherit": { "rules": "all", "hooks": "all" }
}
```
- `kind` = `conversion`(전환), `greenfield`(신규, 설계 문서를 받음), `generative`(신규, AI 가 DB 부터 UI 까지 생성, 3.9절). generative 면 `domain`(업무 분야 팩, 세부 업종), `scale`(규모 등급), `tenancy`(단일 회사, 다중 회사, SaaS)를 적음
- greenfield 와 generative 를 합쳐 '신규'라고 부름.
- `maintenance`(유지보수, 3.10절): AS-IS 와 TO-BE 가 같은 기술. `packs.maint` 에 팩 이름(첫 팩 powerbuilder-2025), `paths.maintSrc` 에 소스 폴더. 한 프로젝트가 전환과 유지보수를 함께 가질 수 있음(SAMWON = PowerBuilder 보완을 하면서 웹 전환) greenfield 면 `packs` 에 AS-IS 축이 없고 `paths.asisSrc` 도 없음. 대신 `paths.spec`(요구 원장 원천 폴더)
- 접속 정보와 계정은 넣지 않음. 지금처럼 프로젝트의 `.env*`, dbconn.json 에 둠
- `layout: legacy-in-repo` = 도구가 프로젝트 저장소 안에 있는 NSCM 방식. 이 값이면 경로 계산이 지금과 같음

### 3.5 프로젝트 맥락 해석기(모든 도구의 단일 진입)
- JS `vibe-ctx.js`, Python `vibe_ctx.py`. 순서: 환경변수 VIBE_PROJECT(폴더, project.json 경로, VM 프로젝트 목록 id) → VS Code 설정 `vibeManager.projectRoot` → 작업 폴더(없으면 현재 폴더)에서 위로 올라가 `vibe/project.json` 찾기 → 없으면 NSCM 종전 계산. VM 프로젝트 목록 `~/.vibe-manager/projects.json` 은 VIBE_PROJECT id 를 폴더로 바꿀 때만 읽고, 목록의 selected 는 순서에 넣지 않음(개선안 20261202171744_SELF, `vibe-ctx.js` pickRoot 113~146줄)
- 돌려주는 값: 루트, 폴더 16종, 팩 목록, 화면 ID 규칙, 계층을 합친 룰·hook·프롬프트 파일 목록
- VM `paths()` 는 이 해석기를 부르게 바꿈. NSCM 에서 돌려주는 값이 지금과 글자까지 같아야 함(P1 게이트)

### 3.6 상태 분리

| 상태 | 지금 | 바꾼 뒤 |
|---|---|---|
| 실행 기록·VMO 상태 | `<루트>/.vibe` | 프로젝트마다 `<루트>/.vibe`(그대로). VM 은 고른 프로젝트 것만 읽음 |
| VM 창 상태(globalState) | 키 2종, 프로젝트 구분 없음 | 키 앞에 프로젝트 id |
| VS Code 설정 32개 | 사용자·작업 폴더 설정 | 도구 실행값(python 등)은 그대로, 프로젝트 값은 project.json 으로 이동 |
| harness.json | tools/Harness 1개 | CORE 기본값 + 프로젝트 `vibe/harness.json` 덮어쓰기. NSCM 은 지금 파일을 프로젝트 값으로 인정 |
| Claude 메모리·hook·settings | 프로젝트 폴더별(Claude Code 가 폴더로 구분) | 그대로. 생성 마법사가 새 프로젝트 `.claude/` 를 만듦 |
| VMO 감시·BATCH JOB | 1개 | 고른 프로젝트 1개만 감시. 동시에 2개 프로젝트 감시는 범위 밖(결정 D6) |

### 3.7 AS-IS 팩 추가 범위: Visual Basic, MiPlatform, XPlatform (2026-12-02 사용자 수정 지시)

범위 = AS-IS 파서와 분석 도구까지. 이 팩으로 화면 목록, Fact Pack, 화면별 요약, 대조표 초안까지 나옴. AS-IS 실측(런처 구동)과 TO-BE 쪽 팩은 범위 밖.
아래 파일 형식과 구성 요소는 제품 일반 지식 기준이며 실제 소스 표본으로 확인하지 않음. 표본을 받으면 P10-0 에서 먼저 대조함.

| 팩 | 입력 파일 | 파서가 뽑는 사실 | 파서 방식(권장안) | 교차검증 구현 |
|---|---|---|---|---|
| visual-basic-6 | .vbp(프로젝트), .frm(폼 + 코드), .bas, .cls, .ctl, .frx(이진 자원) | 폼의 컨트롤 트리와 속성, 이벤트 처리기(컨트롤_이벤트), 호출 흐름, ADO·DAO SQL 문자열과 SP 호출, 그리드 컨트롤(MSFlexGrid, Spread 등) 컬럼 설정, MsgBox 검증 문구 | 폼 머리(Begin…End 블록) 전용 해석기 + VB6 문법 토큰 해석기(주석 ', 줄 이음 _, 문자열 구분) | 독립 Python 렉서로 건수 대조 |
| visual-basic-net | .vbproj, .vb, .Designer.vb, .resx | WinForms 컨트롤 선언, Handles 이벤트, 호출 흐름, ADO.NET 호출, 그리드 컬럼 | Roslyn VisualBasic(현행 C# 파서 `tools/AsisFacts` 의 구조 재사용, 의미 분석 포함) | 현행 crosscheck.py 를 VB 문법으로 확장 |
| miplatform | 화면 .xml(Form, Dataset, Grid, 스크립트), 공통 스크립트 .js, 시작 파일 | 컴포넌트 트리, Dataset 컬럼, Grid 의 컬럼·밴드·표현식, 이벤트 연결 속성(On*), 스크립트 함수와 호출 흐름, Transaction 호출의 서비스 주소·입출력 Dataset, 메시지 호출 | XML 정식 파서(주석 노드 구분) + 스크립트 토큰 해석기 | 독립 Python 구현으로 건수 대조 |
| xplatform | .xfdl(화면), .xjs(공통 스크립트), .xadl(앱 정의), 타입 정의 파일 | Objects 의 Dataset, Layout 의 컴포넌트 트리, Grid Formats(Columns, Rows, Band, Cell), Bind 정보, 이벤트 연결, Script 함수와 호출 흐름, transaction 호출(서비스 id, 주소, 입출력 Dataset, 인자), include 관계 | XML 정식 파서 + 스크립트(CDATA) 토큰 해석기 | 독립 Python 구현으로 건수 대조 |

공통 설계
- 네 팩 모두 계약 3.3 의 AS-IS 파서 계약을 따름. 출력 열은 `factpack_v1` + 팩별 확장 열(예: VB6 `frx_ref`, MiPlatform·XPlatform `dataset_bind`, `service_url`)
- 원칙은 현행 AsisFacts 와 같음: 주석·문자열 판정은 정식 파서 또는 전용 렉서로만, 주석 안 코드는 `commented=1` 로 남김, 결정 못 한 값은 자리표시로 남김, 두 구현 건수 대조
- 서버 쪽 추적: MiPlatform·XPlatform 은 화면이 서비스 주소만 부름. 서비스 주소 → 서버 소스(Java, JSP, SQL 맵) → SQL·SP 연결은 '서버 연결기'로 따로 둠. 서버 언어별 연결기는 프로젝트에서 서버 소스를 받았을 때 추가(이번 범위 = Java + MyBatis·iBatis XML 1종, 결정 D10)
- 분석 도구(팩마다 같은 구성): 화면 목록과 색인, 화면별 요약(기능 흐름: 진입점 → 함수 → 호출 → SQL·SP), 그리드 컬럼 실효값, 조회조건 목록, 검증·메시지 목록, 팝업 호출 목록, 미해결 목록, 대조표(`__asis-mapping__`) 초안 생성기
- 함정 회귀 시험(`tests/trap`): 팩마다 문법 함정 표본 묶음(주석 안 코드, 문자열 안 따옴표, 줄 이음, 동적 SQL 조립, 조건부 컴파일, 같은 이름 컨트롤 배열 등). 실제 소스 표본이 없으면 합성 표본으로 만들고 '합성 표본만'이라고 결과에 표시
- 스킬: 네 기술의 공개 스킬 유무 미확인. 없으면 팩 룰과 표본으로 프로젝트 스킬 초안을 만드는 BATCH JOB(5.4)

팩별 완료 조건
1. 팩 selftest 와 함정 시험 전부 통과
2. 두 구현의 파일 단위 건수 차이 0
3. 표본 화면 3개 이상에서 Fact Pack, 화면 요약, 대조표 초안 생성
4. VM 생성 마법사에서 그 팩을 골라 임시 프로젝트를 만들고 AS-IS 분석 단계가 끝까지 돎
5. NSCM 회귀 게이트 1~6 통과

### 3.8 신규 프로젝트(AS-IS 없음, TO-BE 만) (2026-12-02 사용자 수정 지시)

지금 VM 의 판정은 대부분 'AS-IS 와 같은가'를 기준으로 함(대조표, 4축 커버리지, 원장 기대값, AS-IS 실측, 차등 검증). 신규 프로젝트에서는 이 기준을 요구 원장으로 바꿈.

#### 3.8.1 요구 원장(Spec Pack)
| 파일 | 내용 | 원천 |
|---|---|---|
| screens.csv | 화면 ID, 이름, 메뉴 위치, 권한 그룹, 화면 패턴(`pattern` 열) | 요구사항, 메뉴 설계, 화면 설계서 |
| controls.csv | 조회조건, 버튼, 입력 칸(종류, 필수, 기본값, 순서) | 화면 설계서 |
| grid_columns.csv | 그리드 컬럼(이름, 형식, 편집 여부, 정렬, 합계, 고정) | 화면 설계서 |
| actions.csv | 버튼·이벤트별 동작(조회, 저장, 삭제, 팝업, 업로드, 출력)과 호출 API·SP | 화면 설계서, API 설계 |
| validations.csv | 입력·저장 검증 규칙과 메시지 | 업무 규칙 |
| data.csv | 테이블, 컬럼, 키, 제약 | DB 설계 |
| rules.csv | 화면별 업무 규칙(계산, 잠금, 색, 권한별 동작) | 업무 규칙 |
| sources.csv | 행마다 원천 문서와 위치(파일, 쪽, 절) | 위 전부 |

- 위치: Spec Pack = 프로젝트 폴더의 `Doc/spec/`(생성기 `spec_build.py` 출력). 원천 문서 폴더 = project.json `paths.spec`. 프로젝트 생성 마법사는 Spec Pack 이 생기기 전에 실행하므로 원천 문서 폴더 바로 아래 screens.csv 를 읽고, 파일이 없으면 업무 분야 기본값만 씀
- `pattern` 값: 3.11.7-5 의 화면 패턴 이름(조회 그리드, 마스터-디테일, 계획 편집, 간트, 대시보드, 단말 입력, 출력). 2개 이상이면 세미콜론으로 나눔. 빈 값은 '패턴 없음' 화면으로 세고 필요 기능 계산(3.11.7-1)에 넣지 않음
- 열 이름과 요소 키는 Fact Pack 과 맞춤. 그래서 원장, 판정, 문서, CheckList 는 기대값 원천만 바꿔 같은 코드를 씀
- 원천 문서는 사람이 씀. 형식은 Excel, Markdown, 기존 설계서 중 아무것. 요구 원장 생성기가 읽어 CSV 로 만들고, 표현 못 한 문장은 '미해결'로 남김(AS-IS 파서의 미해결 표시와 같은 원칙)
- 원천 문서가 없는 화면은 개발 전 '요구 원장 작성' 단계에서 AI 가 초안을 만들고 사람이 확정. 확정 전 행은 판정 기준으로 쓰지 않음

#### 3.8.2 단계 차이
| 단계(현행 10단계) | 전환 | 신규 |
|---|---|---|
| 1 AS-IS 분석 | AS-IS 파서 | 요구 원장 생성(원천 문서 → Spec Pack) |
| 2 AS-IS 실측 | 런처 구동 | 대상 아님 |
| 3 TO-BE 분석·RULE | 같음 | 같음 |
| 4 문서 | 분석서(AS-IS 기준)·설계서 | 설계서(요구 원장 기준) |
| 5 개발 | 대조표 기준 이식 | 요구 원장 기준 생성(이식 지점 대신 구현 지점) |
| 6 테스트·CheckList | AS-IS 대비 판정 + TO-BE 룰 | 요구 원장 대비 판정 + TO-BE 룰. 차등 검증·AS-IS 실측 행 없음 |
| 7~9 보완·결과·룰 보완 | 같음 | 같음 |
| 10 이관 | 프로젝트 전용 | 프로젝트 전용 |

#### 3.8.3 VM, VMO 동작
- 화면 목록의 출처: 전환 = AS-IS 화면 색인, 신규 = 요구 원장 screens.csv
- AS-IS 전용 메뉴(AS-IS 실측, AS-IS 대조, 런처, AS-IS DB 조회)는 신규 프로젝트에서 숨김
- VMO 작업 영역 중 AS-IS 영역(LOCKFACTS, ASISLIVE, FACTS, FORMSCEN 일부)은 신규 프로젝트에서 끄고, 요구 원장 영역(원천 문서와 원장의 불일치, 미해결 행, 원천 없는 행)을 켬
- CheckList 결과 문서의 'AS-IS 원문' 칸 = 신규 프로젝트에서는 '요구 원천(문서, 위치)'

#### 3.8.4 섞인 경우
- 전환 프로젝트 안에 AS-IS 에 없는 새 화면이 있으면 그 화면만 신규 방식(화면 단위 `kind`). project.json 의 `screens.greenfield` 목록 또는 요구 원장 screens.csv 의 `kind` 열로 지정

### 3.9 AI 생성형 신규 프로젝트(업무 분야, 규모별) (2026-12-02 사용자 수정 지시)

설계 문서 없이 AI 에게 DB 부터 UI 까지 생성을 맡기는 경우. 업무 분야와 규모에 따라 DB 구조, 권한, 화면 구성이 모두 달라짐.

#### 3.9.1 참고 자료(SmartMES, SmartHR) 읽은 결과 (2026-12-02 10:58, GitHub API 읽기만)
- SmartMES(leekc297/SmartMES, 비공개): 파일 2,336개. React 19 + AG Grid + Ant Design, ASP.NET Core 9 + Dapper, SQL Server 2022. DDL 14개 파일(공통 프레임워크, 기준정보, 생산, 품질, 재고, 설비, 원가, KPI, 인터페이스, 일정·추적, SOP, 권한, 보안, 라우팅). CLAUDE.md 규칙 50개 한 파일
- 업종 구성(`database/procedures/12_INDUSTRY_CONFIG.sql`): 3계층(솔루션 표준 템플릿 → 회사별 적용 → 런타임 반영). KSIC 기반 업종 마스터, 업종별 표준 공정, 메뉴 활성화, 특수 컬럼, 표준 검사 항목. 업종 변경 = 비교(Dry-Run) → 일괄 적용 → 스냅샷 롤백
- 규모 구성(`docs/design/SAAS_STRATEGY.md`): SaaS 플랜 4단계(Lite 10인 이하 2모듈, Basic 20~50인 3모듈, Standard 50~150인 5모듈, Pro 150~300인 전 모듈). 멀티테넌트 RLS 정책
- UI 패턴(`docs/design/ui-patterns` 9개, `ui-reference` 928개): 업무 유형별 화면 패턴(지시, 실적, 터치 실적, 모니터링, TV 모니터링, 복합 실적, 복합 모니터링)
- SmartHR(leekc297/SmartHR, 비공개): PowerBuilder 원본(`docs/legacy-pb` 3,117) → React 전환. 인사급여 업무
- 참고로만 씀. 코드와 규칙 문구는 옮기지 않음. 쓸 만한 것은 개념 3가지: 업종 3계층(표준 → 회사 적용 → 런타임), 규모 단계별 모듈 묶음, 업무 유형별 UI 패턴

#### 3.9.2 SmartMES 방식과 지금 기준의 차이
| 항목 | SmartMES(초기) | 이 플랜(지금 기준) |
|---|---|---|
| 규칙 | CLAUDE.md 한 파일 50개 | BASE·PACK·PROJECT 계층, 게이트 코드로 강제, 위반은 실행 hook 이 막음 |
| 진행 | 1인 + Claude 대화로 Phase 0~19 | BATCH JOB(범위 확정 → 플랜 → 순차·병렬 → 마무리 → 추가 일괄), 승인 지점 고정 |
| 검증 | 수동 CRUD 시험, 빌드 통과 | 요구 원장 대비 CheckList, E2E 4종, 판정 원장, 미검증 = ERROR |
| 업종·규모 | DB 테이블과 SP 로 런타임 전환 | 생성 시점에 프로필로 정하고, 바꾸면 차이 원장 → 재생성 BATCH JOB(런타임 전환 기능은 도메인 팩이 선택 제공) |
| AI 산출 | 바로 코드 | 원장(범위, 도메인 모델, DB, API, 화면)을 먼저 만들고 사람이 확정한 뒤 코드 생성. 근거 없는 수치·데이터는 쓰지 않음(감·예측 금지) |

#### 3.9.3 생성 입력(마법사 2번에서 generative 를 고르면)
| 입력 | 값의 예 | 영향 |
|---|---|---|
| 업무 분야 | MES, ERP(영업·구매·재고·회계), SCM, WMS, HR·급여, QMS, CRM | 도메인 팩 선택(모듈, 엔터티, 프로세스, 화면 패턴) |
| 세부 업종 | KSIC 분류(예: 금속가공, 전자부품, 식품, 의약품) | 업종 변형(추적 단위, 공정 유형, 품질 체계, 규제) |
| 규모 등급 | S 소규모, M 중소, L 중견, E 엔터프라이즈(3.9.4) | DB 구조, 권한, 이력, 화면 구성, 성능 대책 |
| 운영 형태 | 단일 회사, 다중 회사·사업장, SaaS 멀티테넌트 | 키 구조(회사·사업장 칸), 데이터 분리 방식 |
| 모듈 선택 | 도메인 팩 모듈 목록에서 체크 | 범위 원장 |
| 언어·통화 | 한국어만, 다국어 n개, 다통화 | 다국어 테이블, 통화 칸 |
| 규제 | GMP, IATF16949, HACCP, ISO13485, 없음 | 전자서명, 감사 이력, 변경 통제 |
| TO-BE 기술 | 3.2절 TO-BE 축 팩 | 생성 템플릿 |

#### 3.9.4 규모 등급 프로필(기준값은 결정 D16 에서 확정. 아래는 권장안 초안)
| 항목 | S 소규모 | M 중소 | L 중견 | E 엔터프라이즈 |
|---|---|---|---|---|
| 조직 키 | 회사 1 | 회사 1 + 사업장 n | 회사 n + 사업장 n | 그룹·법인·사업장, 테넌트 |
| 권한 | 역할(메뉴) | 역할 + 버튼 | 역할 + 버튼 + 데이터 범위(사업장) | 위 + 직무 분리, 위임, 결재선 |
| 결재 | 없음 | 단순 승인 | 다단계 결재 | 결재 엔진, 외부 결재 연동 |
| 이력·감사 | 등록·수정 칸 | + 변경 이력 표 | + 감사 로그, 개인정보 접근 기록 | + 전자서명, 보존 정책 |
| 다국어·통화 | 고정 | 선택 | 다국어 | 다국어 + 다통화 + 시간대 |
| 코드·번호 체계 | 단순 코드 | 공통 코드 그룹 | 번호 규칙 엔진 | 위 + 법인별 체계 |
| 인터페이스 | 엑셀 업로드 | + 파일 연동 | + API 연동, 배치 | + 메시지 큐, ERP·PLM·설비 연동 |
| 화면 | 단일 그리드, 기본 CRUD | 마스터-디테일, 팝업 | 복합 레이아웃, 개인화, 대시보드 | 위 + 화면 메타 구동(권한·컬럼 동적), 대량 처리 |
| 성능·운영 | 기본 인덱스 | 조회 인덱스 설계 | 이력 분리, 보관 정책 | 파티셔닝, 아카이빙, 읽기 분리, 모니터링 |
| 시험 | CRUD | + 권한 | + 대량 데이터, 동시성 | + 부하, 장애 복구 |

- 등급은 항목별로 덮어쓸 수 있음(예: M 등급인데 규제 때문에 감사는 L 수준)
- 등급을 올리면 차이 원장(추가되는 테이블·칸·화면·권한)을 먼저 보여 주고 재생성 BATCH JOB 으로 반영
- 화면 S 기본 범위는 단일 그리드 화면만 넣음. MES 팩의 마스터-디테일 화면(WO_EDIT)과 현장 입력 화면(PRD_INPUT, INV_RECEIPT)은 S 에서 '선택'이고 screensAdd 로 넣음(D16 권장안, 2026-12-09 개선안 20261209033121_SELF)

#### 3.9.5 도메인 팩(PACK 의 새 축 '업무 분야')
| 구성 | 내용 |
|---|---|
| modules.csv | 모듈, 화면 목록, 규모 등급별 포함 여부 |
| entities.csv | 개념 엔터티와 관계, 필수 속성, 등급별 추가 속성 |
| processes.md | 표준 업무 흐름(예: MES 지시 → 실적 → 검사 → 입고) |
| ui_patterns/ | 업무 유형별 화면 패턴(조회, 마스터-디테일, 실적 입력, 터치 입력, 모니터링, 대시보드, 칸반, 캘린더) |
| industry/ | 세부 업종 변형(추적 단위, 공정 유형, 검사 항목, 규제 체크리스트) |
| glossary.csv | 용어 사전(화면 라벨, 칸 이름, 영문 약어) |
| seed/ | 코드·기준 데이터 생성 규칙(값은 생성 때 사용자 확인) |
| rules/ | 업무 규칙(상태 전이, 계산, 검증) |

첫 도메인 팩 권장안: MES(SmartMES 의 개념 3가지를 참고해 새로 작성), SCM(NSCM 업무 지식에서 회사 고유 값을 뺀 것). 그 밖은 요청 때 팩 만들기 BATCH JOB.

#### 3.9.6 생성 흐름(BATCH JOB 단계와 사람 확정 지점)
| 단계 | AI 산출 | 사람 확정 | 게이트 |
|---|---|---|---|
| G1 요구 인터뷰 | 3.9.3 입력 질문과 결정 목록 | 답 | 빈 입력 0 |
| G2 범위 원장 | 모듈·화면 목록(등급 반영), 화면 수 | 확정 1 | 도메인 팩 필수 화면 누락 0 |
| G3 도메인 모델 | 엔터티·관계, 상태 전이 | 확정 2 | 고아 엔터티 0, 순환 관계 표시 |
| G4 DB 설계 | DDL, 명명 규칙, 감사 칸, 인덱스, 시드 규칙 | 확정 3 | DB 팩 컴파일, 명명 검사, NOT NULL·FK 검사 |
| G5 API 계약 | 화면별 조회·저장 API, SP 목록 | (G6 와 같이) | 계약과 DB 칸 대조 |
| G6 화면 설계 | 화면별 패턴, 조회조건, 그리드 컬럼, 버튼 = 요구 원장(Spec Pack, 3.8.1) | 확정 4 | 요구 원장 형식 검사 |
| G7 생성 | DB 객체, API, 화면 코드(화면 단위 BATCH JOB, 병렬 가능) | 없음 | 하네스 게이트(gen, check), 빌드 |
| G8 시험 | 요구 원장 대비 CheckList, E2E 4종 | 결과 확인 | 미검증 0 |
| G9 보완 | 보완 BATCH JOB | 없음 | 같은 게이트 |

- G6 이후는 3.8절 신규(설계 문서 받음) 흐름과 같은 코드를 씀. 차이는 요구 원장을 AI 가 만들었는지, 사람이 준 문서에서 만들었는지뿐
- 시드·샘플 데이터는 기준 데이터를 먼저 만들고 그 키만 참조(SmartMES 규칙 49 의 원리). 수량·금액 같은 값은 생성 규칙을 사람이 확정

### 3.10 유지보수 프로젝트: PowerBuilder 2025 그대로 보완 (2026-12-02 사용자 승인)

웹으로 옮기지 않고 PowerBuilder 2025 에서 Window, DataWindow, 사용자 객체, 함수를 추가·보완하는 경우.

#### 3.10.1 현재 상태(2026-12-02 11:00 실측)
- 이 PC 에 PowerBuilder(Appeon) 설치 없음. `C:\Program Files*\Appeon` 없음
- SAMWON 저장소에는 내보낸 텍스트 소스 3,865개만 있음. PBL, 워크스페이스(.pbw), 솔루션(.pbsln) 없음
- 실행 파일 정의 `partnererp.srj` 가 옛 경로 `D:\MariSoft\samwonERP\partnererp.pbl` 과 Sybase 제품 정보를 가리킴
- 아래 PowerBuilder 2025 기능(솔루션 형식, 명령줄 빌드)은 제품 일반 지식. 설치 뒤 P13-0 에서 확인

#### 3.10.2 소스 관리 방식(결정 D20)
| 방식 | AI 가 하는 일 | 사람이 하는 일 | 자동 검증 |
|---|---|---|---|
| 솔루션 형식(권장) | 객체 텍스트 소스를 직접 수정·추가, 명령줄 빌드(PBAutoBuild)로 컴파일 | IDE 에서 열어 화면 확인, 배포 | 컴파일 오류 0 |
| 워크스페이스(PBL) | 텍스트 소스 수정, 가져오기 도구로 PBL 반영 뒤 빌드 | 도구가 없으면 IDE 에서 가져오기 | 가져오기 도구가 있을 때만 |
| 가이드만 | 고칠 위치, 전후 소스, 이유, 확인 방법 문서 | IDE 에서 직접 수정 | 없음 |

- 솔루션 형식으로 가려면 PowerBuilder 2025 에서 내보낸 소스를 한 번 가져와 솔루션으로 만듦(사람 작업 1회). 그 뒤는 Git 으로 관리
- 설치 전이나 빌드 도구가 없을 때는 '가이드만'으로 동작(NSCM 의 DB MODE 와 같은 원리)

#### 3.10.3 팩 powerbuilder-2025(유지보수용) 구성
| 구성 | 내용 | 공유 |
|---|---|---|
| 파서 | 3.3 계약의 AS-IS 파서와 같음. 객체, DataWindow 컬럼·조건·SQL·Update 대상, 이벤트, 상속, 호출 흐름 | P7 파서 그대로 |
| 영향 분석 | 객체를 고칠 때 그 객체를 상속하거나 부르는 객체, 같은 DataWindow 를 쓰는 창, 같은 SP 를 쓰는 곳 목록 | 파서 결과로 계산 |
| 생성 템플릿 | 새 Window(조상 창 상속), DataWindow(그리드·자유형·조건용), 사용자 객체, 전역 함수의 소스 틀. 프로젝트 조상 객체와 명명 규칙을 프로젝트 값으로 | 새로 작성 |
| 소스 규칙 검사 | DataWindow 문법(괄호, 따옴표, release 줄), 이벤트 이름, 조상 존재, 명명 규칙, 인코딩·줄바꿈(UTF-8 BOM, CRLF 유지), 인라인 SQL 금지 등 프로젝트 룰 | 새로 작성 |
| 컴파일 게이트 | 명령줄 빌드 실행, 오류·경고 목록을 원장으로. 고치기 전보다 늘면 반영을 되돌림 | VMO 반영 게이트에 연결 |
| DB 검사 | DataWindow SQL 과 SP 의 칸 이름·대소문자·인자 대조(DB 조회) | DB 팩(mssql) |
| 실행 확인 | 자동 화면 시험은 범위 밖(PowerBuilder 창 구조라 WinForms 실측 도구를 못 씀). 사람 확인 목록을 CheckList 로 생성 | 결정 D22 |

#### 3.10.4 VM·VMO 동작
- 단계: 분석(파서) → 변경 요청 원장(사용자 요청을 객체 단위 항목으로) → 영향 분석 → 수정·추가 → 소스 규칙 검사 → 컴파일 → DB 검사 → 사람 확인 목록 → 기록
- 작업 모드: 직접 수정(솔루션 형식 + 빌드 도구 있음) 또는 가이드만. NSCM 의 작업 모드(DB_FE, DB_ONLY)와 같은 자리에 둠
- VMO BATCH JOB 으로 진행. 객체가 겹치지 않으면 병렬, 상속 관계가 있으면 조상부터 순차
- 웹 전환(P7·P8)과 같은 파서 결과를 쓰므로, PowerBuilder 쪽을 고치면 웹 전환 대조표에 '원본 변경' 표시가 생김

#### 3.10.5 다른 기술로 넓히기
- 같은 틀로 C#.NET WinForms(현행 AsisFacts 파서 + MSBuild), VB.NET, VB6 유지보수 팩을 만들 수 있음. 이번 범위는 PowerBuilder 2025 만(결정 D21)

### 3.11 TO-BE 구성 정하기: 소스 분석 또는 제안 중 선택 (2026-12-02 사용자 추가 지시)

TO-BE 소스 위치를 공유하는 프로젝트는 소스 분석으로 TO-BE RULE 을 정함(NSCM 방식). 신규 생성 프로젝트는 분석할 소스가 없으므로 VM 이 구성안을 몇 개 제안하고 사용자가 그중 고르거나 항목별로 바꿈.

#### 3.11.1 정하는 방식
| 상황 | 방식 |
|---|---|
| TO-BE 소스 위치 공유(FE·BE 저장소 있음) | 소스 분석. package.json, build.gradle, 폴더 구조, 설정 파일, 기존 화면 코드에서 3.11.2 항목 값을 읽고 TO-BE RULE 초안을 만듦. 사용자는 결과만 확인 |
| 신규 생성(소스 없음) | 제안 중 선택. 3.11.3 으로 안 3개를 만들고 3.11.4 화면에서 고름 |
| 일부만 있음(예: BE 만 있음, DB 만 있음) | 있는 층은 소스 분석, 없는 층만 제안. 있는 층 값과 맞지 않는 후보는 제안에서 뺌 |

#### 3.11.2 정할 항목
| 층 | 항목 |
|---|---|
| FE | 프레임워크와 판, 빌드 도구, 언어(TypeScript 판), 라우팅, 서버 데이터·상태 관리, UI 키트와 디자인 기준, 그리드, 폼·입력 검증, 차트, 다국어 |
| BE | 프레임워크와 판, 언어 판, 데이터 접근(MyBatis, JPA, 직접 SQL 등), API 형식, 인증·권한, 배치·스케줄 |
| DB | 종류와 판, 업무 로직 위치(SP 중심, 앱 중심), 명명 규칙, 공통 칸(등록자, 수정 시각 등) |
| 폴더 계층 | FE 계층과 의존 방향(NSCM 예: foundation ← shared ← features ← web), BE 계층(NSCM 예: Controller → Service → ServiceImpl → BaseService → MyBatis), 화면 폴더 규칙, 공용 모듈 위치 |
| 공통 규칙 | 응답 형식, 오류 처리, 로그, 코드 금지 목록(NSCM 절대 금지 같은 항목), 화면 ID 규칙 |
| 개발 방식 | DB 우선·화면 우선, 메타 구동 여부, 작업 모드 |
| 검사 | lint, 타입 검사, 빌드, E2E 도구 |
| 배포 | 사내 서버, 클라우드, 컨테이너 여부 |

#### 3.11.3 제안 만들기
- 입력: 업무 분야, 규모 등급, 운영 형태(3.9.3), 업무 유형별 필요 기능 목록(3.11.7), 그리고 조직 조건(팀이 쓰는 기술, 사내 표준, 이미 쓰는 DB, 배포 환경, 유료 라이브러리 사용 가능 여부). 조직 조건은 마법사에서 골라 받고, 비우면 조건 없음으로 봄
- 안 3개 = 권장 1 + 대안 2(결정 D23). 원천 순서(결정 D24)
  1. 검증된 팩 조합: NSCM 형(react18-nscm, wijmo-flexgrid, springboot35-mybatis, oracle19c), SAMWON 형(react19-vite-tailwind, tanstack-table-v8, express-mssql) 등 게이트를 통과한 팩 묶음
  2. 같은 PC 의 다른 프로젝트 설정(projects.json 의 프로젝트들)
  3. AI 제안: 읽기 전용 호출. 1, 2 로 채우지 못한 항목만. 후보마다 근거와 팩 유무 표시
- 안마다 보여 주는 것: 항목별 값, 고른 이유, 맞는 규모, 팩 있음·없음(없으면 팩 만들기 BATCH JOB 필요), 유료 라이선스 여부, 다른 안과 다른 항목
- 수치(성능, 소요)는 측정값이 있을 때만 적고 없으면 쓰지 않음

#### 3.11.4 선택 화면(마법사 4번)
0. 필요 기능 확인: 업무 유형에서 나온 필요 기능 목록(3.11.7)을 체크박스로 보여 주고 넣거나 뺌. 필수, 선택 지정
1. 안 고르기: 안 3개를 카드로. 안마다 필요 기능 충족 수와 못 채운 기능. 권장안이 기본 선택
2. 항목별 조정: 3.11.2 항목마다 라디오(고른 안의 값이 기본, 후보 2~4개) + 직접 입력. 직접 입력한 값은 '팩 없음'으로 표시
3. 맞지 않는 조합 검사: 예) 메타 구동 FE 템플릿과 다른 그리드, SP 중심 로직과 JPA 단독. 경고와 이유를 보여 주고 확정은 막지 않음
4. 계층 미리보기: FE·BE 폴더 트리와 의존 방향, 생성될 TO-BE RULE 목록(팩 규칙, 계층 의존 규칙, 금지 목록)
5. 확정: 결과 저장(3.11.5)

#### 3.11.5 결과
- `vibe/project.json` 의 `tobe` 항목: 축별 값과 출처(분석, 제안 선택, 직접 입력)
- TO-BE 구성 원장 `vibe/tobe_stack.json`: 항목, 값, 고른 안, 다른 후보, 근거, 시각, 확정한 사람. 확정 기록은 `Doc/` 결정 목록에도 1줄
- TO-BE RULE 초안: 고른 팩의 규칙 + 계층 의존 규칙 + 금지 목록을 TO-BE RULE 등록부 형식(tobe_rule_registry)으로 생성. 프로젝트 룰(PROJECT 층)로 들어감
- 폴더 틀: 계층 미리보기대로 빈 폴더와 기본 파일 생성. 있는 파일은 덮지 않음
- 소스가 생긴 뒤: 소스 분석 결과와 구성 원장을 대조해 다르면 VMO 사건(원장 갱신 또는 소스 수정 중 사람 선택)
- 확정 뒤 바꾸면 차이 원장(영향 받는 룰, 템플릿, 이미 생성된 화면 수)을 보여 주고 승인 뒤 반영

#### 3.11.7 업무 유형별 필요 기능 → 언어, 사양, 그리드, 컴포넌트 (2026-12-02 사용자 추가 지시)

업무에 따라 TO-BE 언어, 사양, 그리드, 필요한 컴포넌트가 달라짐. 제안은 '필요 기능 목록'을 먼저 만들고 그 목록을 채우는 구성만 후보로 올림.

1. 필요 기능 목록 만들기
   - 원천: 도메인 팩의 모듈별 화면 패턴과 요구 특성(3.9.5), 고른 모듈, 규모 등급, 운영 형태. 설계 문서를 받는 신규(3.8절)면 요구 원장의 화면 설계에서 화면 패턴별 화면 수를 세어 씀
   - 마법사가 목록을 체크박스로 보여 주고 사용자가 넣거나 뺌. 항목마다 필수, 선택을 정함
2. 후보 거르기와 순위
   - 컴포넌트 기능표(아래 3)와 대조해 필수 기능을 못 채우는 후보는 뺌
   - 선택 기능 충족 수, 팩 유무, 유료 여부, 규모 적합으로 순위를 매겨 안 3개를 만듦
   - 안마다 '필요 기능 n개 중 충족 m개'와 못 채운 기능 목록을 보여 줌. 못 채운 기능은 추가 컴포넌트 후보 또는 직접 개발로 표시
3. 컴포넌트 기능표 `CORE/catalog/components.json`
   - 종류: 그리드, 일정·간트, 차트·대시보드, 피벗, 트리, 폼·입력, 파일 입출력(Excel, PDF), 출력(보고서, 라벨, 바코드), 현장 단말(터치, 스캐너), 실시간(WebSocket, 서버 푸시), 결재, 다국어, 지도
   - 후보마다 지원 기능, 판, 라이선스, 팩 유무, 확인 방법. 팩 프로브로 확인한 기능만 '확인됨', 나머지는 '미확인'(제품 문서 기준 초안)
   - 그리드는 기능 항목을 따로 둠: 대량 행 가상화, 셀 병합, 다단 머리글, 트리, 피벗, 고정 열·행, 대량 편집·붙여넣기, 행 그룹·소계, Excel 내보내기·가져오기, 셀 편집기 종류
4. 업무 유형별 필요 기능 초안(도메인 팩이 가짐. 기준값은 결정 D27 에서 확정)

| 업무 | 화면 패턴 | 필요 기능(필수) | 언어·사양에 주는 영향 |
|---|---|---|---|
| SCM 계획 | 계획 편집 그리드, 버전 비교, 시나리오 | 대량 행 그리드, 다단 머리글, 대량 편집·붙여넣기, 피벗, 소계, Excel 입출력 | 계획 계산 배치(BE 배치 또는 별도 계산 서비스), 대량 조회 성능, DB 쪽 계산(SP) 선호 |
| MES | 작업 지시, 실적 입력, 모니터링 | 현장 단말 입력(터치, 스캐너), 실시간 갱신, 대시보드, 라벨·바코드 출력, 간트 | 실시간 연결, 단말 화면 크기 대응, 설비 연동(OPC 등) 서비스 |
| WMS | 입출고, 재고, 로케이션 | 스캐너 입력, 모바일 화면, 라벨 출력, 트리(창고 구조) | 모바일·PWA, 오프라인 입력 여부 |
| ERP(영업, 구매, 회계) | 마스터-디테일, 전표, 결재 | 마스터-디테일 그리드, 결재, 보고서 출력, Excel 입출력, 다통화 | 트랜잭션 정합, 감사 이력, 권한 세분화 |
| HR·급여 | 인사 카드, 급여 계산, 평가 | 폼 중심 입력, 결재, 개인정보 마스킹, 보고서 | 계산 배치, 개인정보 암호화, 접근 기록 |
| QMS | 검사 기록, 부적합, 변경 통제 | 전자서명, 감사 이력, 첨부, 차트(SPC) | 규제(GMP 등)면 전자서명·이력 필수 |
| 대시보드·분석 | 지표, 추이, 비교 | 차트·대시보드, 피벗, 기간 비교 | 조회 전용 집계 테이블, 캐시 |

5. 화면 패턴별 컴포넌트 묶음
   - 화면 패턴(조회 그리드, 마스터-디테일, 계획 편집, 간트, 대시보드, 단말 입력, 출력)마다 쓰는 컴포넌트 묶음과 공용 컴포넌트 틀을 정함(NSCM 의 공용 DataGrid, 화면 틀 구성과 같은 방식)
   - 확정한 구성으로 공용 컴포넌트 목록과 화면 패턴 템플릿이 생성 대상에 들어감(3.11.5 폴더 틀)
6. 결과 반영: `vibe/tobe_stack.json` 에 필요 기능 목록(필수, 선택), 후보별 충족표, 화면 패턴별 컴포넌트 묶음을 함께 저장. 필요 기능을 나중에 바꾸면 충족표를 다시 계산해 못 채우는 항목을 보여 줌

#### 3.11.6 쓰는 곳
- P6 생성 마법사 4번(신규 두 종류와 일부만 있는 전환)
- P11 설계 문서 신규: 요구 원장 생성 전에 TO-BE 구성 확정
- P12 AI 생성형: 생성 흐름에 'TO-BE 구성 확정' 승인 지점 추가(G2 도메인 모델 뒤, DB 생성 전. 결정 D26)

## 4. 자산 분류(상속 기준)

### 4.1 분류 값

| 값 | 뜻 | 예 |
|---|---|---|
| BASE | 언어·프로젝트와 무관. 모든 프로젝트가 상속 | anti-simplification, 감·예측 금지, 정직 보고, 문장 규칙 18개, 누락 0, 미측정 = 미검증, 파괴적 Git 승인, BATCH JOB 절차, 계획 뒤 시험, 게이트 통과 증빙, 대조표 카운트 일치 |
| BASE-TPL | 원리는 공통, 문구에 NSCM 값이 섞임. 값을 변수로 빼서 기준 파일로 다시 만듦 | AS-IS 4축 커버리지, 화면 종료 게이트, 신규 화면 진입 절차, 작업 모드, 조회조건 규칙 |
| PACK | 특정 기술에만 해당 | MSSQL 키워드 잔존 금지(oracle 변환), DataGrid 공용 컴포넌트, Wijmo 프로브, FoxQuery 해석, Controller·MyBatis 규약 |
| PROJECT | NSCM 업무·환경 고유 | 화면별 CR 룰, 사내 ZIOUI1 적용 절차, 클라우드 이관, SCM_ADM 메타, 계정·Division |

분류와 별도로 행마다 `AS-IS 의존` 표시(Y, N)를 둠. Y 인 BASE·BASE-TPL 자산(예: AS-IS 4축 커버리지, 대조표 카운트 일치, AS-IS 원문 인용)은 신규 프로젝트에서 '요구 원장 기준' 판으로 바꾼 기준 파일을 함께 만듦(P3).

### 4.2 분류 대상과 방법
- 대상: 룰 hook 157종, TO-BE 룰 원장 357행, 하네스 규칙 51개, 프롬프트 10개와 examples 39개, 실행 hook 15개(settings.json 등록 명령 기준)와 settings.local.json 1개, `.claude/rules` 4개, VM 규칙 파일 7개(00~50 번호 6개와 env.json), user_rules·user_checks, 검증 도구(tools/Harness/verify), E2E lib, E2E 스펙 4종(smoke, crud, auth, authcrud, gen-e2e.js 생성 틀), steps.json 10단계, quick.json 100항목, VMO 점검 S1~S16·감시 R1~R17
- 방법: 1.1·1.2 의 grep 결과로 1차 자동 분류(기술 낱말이 0곳이면 BASE 후보) → 문서류는 AI 읽기 검토(인용 줄 첨부) → 분류표 `CORE/inherit/asset_class.csv`(파일, 분류, 근거 줄, 팩 이름) → 사용자 확인은 BASE-TPL 과 애매한 것만
- 기존 분류표 `30_HOOK_DISPOSITION.csv`(class·disposition 열)를 출발점으로 씀
- BASE-TPL 은 `{{feRoot}}`, `{{screenIdRule}}`, `{{gridComponent}}` 같은 자리표시를 둔 기준 파일 + NSCM 값 파일로 나눔. NSCM 에서 합친 결과가 원문과 같아야 함(글자 비교)

### 4.3 NSCM 회귀 게이트(단계마다 전부 통과)
1. VM 시험 `run_all.js` 전 파일 통과(12-02 이전 마지막 측정 138/138, 11-30 10:32)
2. `engine_selfcheck.py` PASS, `inventory_check.py` PASS
3. `paths()` 값 전후 JSON 비교 차이 0
4. 화면 3개(SCP0005, DMF0042, SSP0014) Fact Pack 재생성 전후 파일 해시 차이 0
5. 같은 3개 화면 원장 재생성 전후 행 차이 0. 비교 대상은 `ledger.py` 생성 행으로 한정함. `python -u tools/Harness/verify/ledger.py <ID> --asis <ID> --out <임시 경로>` 를 같은 입력으로 2회 실행해 두 출력의 행 다중집합을 비교함. `Doc/verify/<ID>/verify_ledger.csv` 는 CheckList 뒤 단계(mapping_trace --to-ledger, judge, eg_ingest)가 행을 덧붙인 파일이라 비교 기준으로 쓰지 않고 덮어쓰지 않음(12-02 15:59 이 파일과 비교해 행 차이 14,764, `ledger.py` 출력 행 수 = 원장의 49~59%)
6. 합친 룰·hook 목록이 전환 전 목록과 같음(이름·해시)
7. 사용자가 NSCM 화면 1개 CheckList 실행 → 판정 건수 전후 대조(사용자 실행 항목)

## 5. VM 기능

### 5.1 프로젝트 선택
- 상태 표시줄과 VM·VMW·VMO 머리에 현재 프로젝트 이름. 누르면 목록(`~/.vibe-manager/projects.json`: id, 이름, 루트, 마지막 사용)
- 바꾸면: 실행 중 체인·BATCH JOB 이 있으면 막음 → 감시 멈춤 → 맥락 교체 → 창 3종 다시 그림 → 그 프로젝트 감시 시작
- 작업 폴더에 `vibe/project.json` 이 있으면 자동 선택. 없고 NSCM 구조면 NSCM

### 5.2 프로젝트 생성 마법사
1. 기본: id, 이름, 루트 폴더(새로 만들기 또는 있는 저장소 고르기)
2. 프로젝트 종류: 전환, 신규(설계 문서 받음), 신규(AI 생성), 유지보수(같은 기술 그대로 보완). 유지보수면 기술 팩, 소스 폴더, 소스 관리 방식(3.10.2), 빌드 도구 위치를 받고 설치·빌드 점검을 함. 신규면 3번을 건너뜀. 설계 문서를 받으면 요구 원천 문서 폴더를 고르고, AI 생성이면 3.9.3 입력(업무 분야, 세부 업종, 규모 등급, 운영 형태, 모듈, 언어·통화, 규제)을 받고 등급 프로필 표를 보여 줌
3. AS-IS(전환만): 언어·UI, 소스 폴더, DB 종류. 소스 폴더를 훑어 확장자 수를 보여 주고 팩을 추천
4. TO-BE: FE, 그리드, BE, DB, 폴더 계층. TO-BE 소스가 있으면 package.json 등을 읽어 값을 채우고(소스 분석), 없으면 구성안 3개를 제안하고 고르게 함(3.11절)
5. 개발 방식: DB 우선·화면 우선, 작업 모드, 화면 ID 규칙
6. 상속 미리보기: BASE n개, BASE-TPL n개, 고른 팩의 룰 n개, 빠지는 NSCM 전용 n개 목록. 신규면 AS-IS 의존 자산이 요구 원장 판으로 바뀐 목록도 표시. 여기서 빼거나 넣음
7. 스킬: 고른 팩이 요구하는 스킬과 설치 상태(5.4)
8. 생성: `vibe/project.json`, `vibe/rules/`(프로젝트 룰 빈 틀), `vibe/harness.json`, `.claude/`(CLAUDE.md 틀, rules, hooks, settings 초안), `Doc/` 산출 폴더, `.env.example` 틀. 있는 파일은 덮지 않고 차이만 보여 줌
9. 점검: 환경 점검(도구 버전, DB 접속은 사용자가 값 넣은 뒤), 팩 selftest, 파서 시험 실행 1화면(신규면 요구 원장 생성기 시험 1화면)
- 없는 팩을 고르면: '팩 없음' 표시 + 팩 만들기 BATCH JOB 초안(계약 3.3 기준 항목 목록)을 올림

### 5.3 단계·메뉴의 프로젝트화
- steps.json 10단계는 CORE 틀(분석 → 실측 → TO-BE 분석 → 문서 → 개발 → 테스트 → 보완 → 결과 → 룰 보완 → 이관)로 두고, 단계 안 작업은 팩이 제공. 팩에 없는 작업은 회색 처리와 사유 표시
- 신규 프로젝트는 3.8.2절 표대로 단계 1·2·4·5·6 의 작업이 바뀜. 단계 2 는 '대상 아님'으로 표시
- quick.json 100항목: CORE 공통, 팩 제공, 프로젝트 전용(클라우드 이관, 사내 DB 등)으로 나눠 합침
- VMW 업무(BATCHJOB 속도 점검, LOOKUP 이관, 매뉴얼, 소개 자료 등)는 NSCM 프로젝트 전용으로 분류하고 공통화는 뒤로 미룸

### 5.4 스킬 관리
- 선언: 팩 `pack.json` 과 project.json 의 `skills.required`, `skills.recommended`. 단계별 연결(예: AS-IS 분석 = 그 언어 스킬, TO-BE 개발 = 프레임워크 스킬)
- VM 환경설정에 스킬 표: 필요, 설치됨(`~/.claude/skills`, 프로젝트 `.claude/skills`), 없음, 판 정보
- 받기: 없는 스킬은 스킬 찾기(find-skills, 조직 스킬 목록)로 후보를 보여 주고 사용자가 승인한 것만 설치. 외부 내려받기는 매번 승인
- 맞는 스킬이 없으면(지금 PowerBuilder): 프로젝트 스킬을 만드는 BATCH JOB 초안. 재료 = 그 프로젝트 분석 산출물과 팩 룰
- 사용: 지금 코드에 고정된 스킬 이름(`orch-agent.js` SKILL_NOTE, `orch.consultSkills`, 반영 지시문)을 맥락 해석기의 '단계별 스킬 목록'으로 바꿈. 컨설팅 역할(DB, UI/UX, C#.NET, React, Spring)도 팩에서 읽음

### 5.5 VMO
- 자가진단 S1~S16, 감시 R1~R17, 작업 영역 표, 탐지기는 CORE 틀 + 팩 탐지기로 나눔. 프로젝트마다 영역 표를 가짐
- VM 자체 보완 BATCH JOB 은 CORE 저장소 대상. 프로젝트 보완 BATCH JOB 은 그 프로젝트 대상. 카드에 대상 표시
- CORE 를 고치면 등록된 모든 프로젝트의 회귀 게이트(4.3 의 1~6)를 돌림

## 6. 단계별 실행 계획

각 단계는 BATCH JOB 1개(범위 확정 → 플랜 확인 → 진행 → 마무리). 앞 단계 게이트를 통과해야 다음 단계 시작. 소요 시간은 미측정이라 적지 않음. 규모는 파일 수로 적음.

| 단계 | 내용 | 대상 규모 | 완료 조건 |
|---|---|---|---|
| P0 기준선 | 회귀 게이트 4.3 의 기준값 저장. Fact Pack 열 정의 고정. 자산 분류표 초안(자동 1차) | 읽기만. 분류 대상 약 900파일 | 기준값 파일, 계약 파일, 분류표 초안. 코드 변경 0 |
| P1 맥락 해석기 | vibe-ctx.js·vibe_ctx.py, NSCM project.json, VM paths() 연결 | 새 파일 3, 수정 extension.js 1 | 게이트 1~3. NSCM 동작 차이 0 |
| P2 선택 기능 | 프로젝트 목록, 선택, 상태 표시, 창 상태 키 분리, 감시 교체. tools/VibeManager 고정 값(경로, 폴더 이름, 화면 ID 규칙)을 해석기 값으로 바꿈: VM js 146파일 3,345건과 extension.js 8곳, package.json 2곳(p1/constants_scope.csv 표시 'P2 대상', '남김(P2, P4 대상)') | 선택 기능 VM js 약 10파일 + 고정 값 VM js 146파일 3,345건, extension.js 8곳, package.json 2곳 | 게이트 1~3. 빈 시험 프로젝트로 바꿨다 돌아와도 NSCM 상태 그대로. tools/VibeManager 고정 값 남은 건수 0(해석기 경유 3곳 제외) |
| P3 분류 확정 | 분류표 사람 확인(BASE-TPL·애매한 것), BASE 기준 파일 만들기, 합치기 도구 | 룰 157 + 357행 + 51 + hook 14 | 게이트 6. NSCM 합친 결과 = 원문 |
| P4 도구의 맥락 읽기 | Python 228파일·harness.json 읽는 207파일을 해석기 경유로. 묶음 단위(검증 도구, E2E, AsisLive, DbConn, Docs). 절대 경로 고정(c:\Projects\NSCM) 25파일 포함: test_unverified_gate.py 1건은 검증 도구 묶음, 24건(Analysis 18, AsisLocal 4, AsisFacts 1, Recon 1)은 그 밖 묶음에서 ROOT 상대 계산으로 바꿈. _scratch 3건, .bak 7건 제외(p4/targets.csv). .claude/hooks 묶음: 실행 hook 스크립트 11파일 21건(ps1 8, sh 2, README.md 1. p0/nscm_constants.csv 폴더 열 기준)을 해석기 값으로 바꿈. 실행 hook 수정이라 사용자 승인 뒤 반영 | 약 451파일(겹침 포함), 묶음 7개 | 묶음마다 게이트 1~5 |
| P5 팩 추출(NSCM) | NSCM 전용 코드를 팩 폴더 표시로 구분(처음에는 옮기지 않고 목록만), 계약 함수 이름으로 감쌈 | 팩 7개 | 게이트 1~6. 팩 selftest |
| P6 생성 마법사 | 5.2 전체, 스킬 표 5.4, TO-BE 구성 제안·선택 3.11 | VM js 약 8파일 + 템플릿 | 임시 폴더에 전환 1종, 신규 1종 생성 시험. 있는 파일 덮기 0 |
| P7 SAMWON 팩 | powerbuilder 파서(계약 3.3, srd 형식 5·8·10.5 와 2025 에서 저장한 형식 모두), tanstack-table 프로브, react19·express·mssql 사실 추출, SP 우선 룰 | 새 팩 5개 | 파서 교차검증 차이 0, 화면 3개 Fact Pack, 기존 산출물(samwon_func_spec.json)과 건수 대조 |
| P8 SAMWON 시범 | 프로젝트 생성, 화면 1개로 분석 → 대조표 → 원장 → 판정 → 문서까지 | SAMWON 저장소 | 1화면 CheckList 생성. NSCM 게이트 1~6 다시 통과 |
| P9 물리 분리 | CORE·PACK 을 VibeCore 저장소로 옮김. NSCM 은 참조로 전환 | 약 900파일 이동 | 게이트 1~7. 되돌리기 절차 시험 |
| P11 신규 프로젝트 | 요구 원장 계약(Spec Pack), 원천 문서 → 요구 원장 생성기, 판정·원장·문서의 기대값 원천 전환, AS-IS 메뉴 숨김, VMO 영역 전환, 4.1절 AS-IS 의존 자산의 요구 원장 판 | 새 모듈 3~4개, 수정은 P4 에서 맥락 해석기를 거치게 된 도구 | 시험 프로젝트 1개(화면 3개, 원천 문서 표본)로 요구 원장 → 개발 → CheckList 까지. 대상 아님 행이 미검증으로 세지지 않음. NSCM 게이트 1~6 |
| P12 AI 생성형 신규 | 도메인 팩 틀과 첫 팩 2개(MES, SCM), 규모 등급 프로필, 생성 흐름 G1~G9, 등급 변경 차이 원장 | 새 모듈 5~6개, 도메인 팩 2개 | 시험 프로젝트 2개(MES 등급 S, MES 등급 L)를 생성해 G1~G8 완주. 두 프로젝트의 DB·권한·화면 차이가 3.9.4 표와 맞음. NSCM 게이트 1~6 |
| P13-0 PB 환경 확인 | PowerBuilder 2025 설치(사람), 솔루션 형식 전환(사람 1회), 명령줄 빌드 실행 확인, 3.10.1 의 제품 기능 대조 | 읽기와 빌드 1회 | 빌드 성공, 객체 수 = 소스 3,865 대조 |
| P13 PB 유지보수 팩 | 3.10.3 구성(생성 템플릿, 소스 규칙 검사, 컴파일 게이트, 영향 분석, DB 검사, 사람 확인 목록), VM 유지보수 단계, 작업 모드 연결 | 새 모듈 5~6개 | 시험 요청 3건(Window 추가, DataWindow 컬럼 추가, 이벤트 로직 보완)을 BATCH JOB 으로 반영, 컴파일 오류 0, 영향 객체 목록과 사람 확인 결과 일치. NSCM 게이트 1~6 |
| P10-0 표본 확인 | VB6, VB.NET, MiPlatform, XPlatform 소스 표본으로 3.7절 표의 파일 형식과 구성 요소 대조. 계약 확장 열 확정 | 읽기만 | 팩별 '표현 못 하는 사실' 목록 0 또는 확장 열 반영 |
| P10-1 visual-basic-net | Roslyn VisualBasic 파서(현행 C# 파서 구조 재사용), 분석 도구 | 새 팩 1개 | 3.7절 팩별 완료 조건 1~5 |
| P10-2 visual-basic-6 | 폼 머리 해석기, VB6 토큰 해석기, 분석 도구 | 새 팩 1개 | 같음 |
| P10-3 xplatform | xfdl·xjs·xadl 해석기, transaction 추출, 분석 도구 | 새 팩 1개 | 같음 |
| P10-4 miplatform | 화면 xml 해석기, Transaction 추출, 분석 도구(xplatform 팩의 스크립트 해석기 공유) | 새 팩 1개 | 같음 |
| P10-5 서버 연결기 | 서비스 주소 → 서버 소스 → SQL·SP 연결(Java + MyBatis·iBatis XML) | 새 모듈 1개 | 표본 서비스 주소의 SQL 연결 건수 = 사람이 센 건수 |

- P4·P5·P9 는 NSCM 작업이 멈춘 구간에 반영(결정 D5). 반영 중 다른 세션·VMO 가 고치는 파일은 건너뛰고 다음 차례(orch-busy)
- P7 의 PowerBuilder 파서는 SAMWON 저장소의 `scripts/pb-analysis` 를 재사용할지 P0 에서 읽고 정함(결정 D3)
- P10 은 P5(팩 구조)와 P6(생성 마법사)이 끝나면 시작할 수 있음. SAMWON(P7·P8)과 순서를 바꿔도 되고 팩끼리는 파일이 겹치지 않아 병렬 BATCH JOB 대상(결정 D9)
- P10 순서 근거: VB.NET 은 현행 Roslyn 구조를 재사용, XPlatform 과 MiPlatform 은 스크립트 해석기를 공유
- P13 은 P7(PowerBuilder 파서) 뒤 언제든 시작 가능. P13-0 은 설치가 끝나야 함. 순서는 결정 D19
- P12 는 P11(요구 원장 계약)이 끝나야 시작. G6 이후를 P11 코드로 돌리기 때문
- P11 은 P6 이 끝나면 시작할 수 있음. P7·P8·P10 과 대상 파일이 겹치는 곳(원장, 판정)이 있어 순서는 결정 D13
- P9 는 P8 이 끝난 뒤에 함. 그 전까지 CORE 는 NSCM 저장소 안에 있고 SAMWON 은 그 위치를 참조

### 6.1 진행 등록(2026-12-02 11:07)

사용자 지시(11:0x): PowerBuilder 2025 설치·라이선스와 SAMWON 소스 준비는 이번 주 안에 사용자가 함. 그것과 상관없는 단계는 전부 진행.

- VMO BATCH JOB 요청 14건 등록(`.vibe/orch/batch_requests.json`). 전부 플랜 확인 없이 진행
- 단계 결과 폴더 = `Doc/vm_multi_project/p<번호>/`. 게이트 1~6 이 통과한 때만 그 폴더에 `GATE_PASS` 를 만듦. 다음 단계 요청은 앞 단계 `GATE_PASS` 가 생겨야 시작(요청 선행 조건 `after`, orch-batch.js 12-02 추가)
- 게이트 7(사용자 CheckList)은 REPORT.md 에 '사용자 확인 대기'로 적고 GATE_PASS 판정에서 뺌. P9 는 실제 이동 전에 멈추고 사용자 승인을 받음

| 요청 | 단계 | 선행 파일 |
|---|---|---|
| BQ20261202_103955 | P0 기준선 | 없음 |
| BQ20261202_110738 | P1 | p0/GATE_PASS |
| …x | P2 | p1/GATE_PASS |
| …xx | P3 | p2/GATE_PASS |
| …xxx | P4 | p3/GATE_PASS |
| …xxxx | P5 | p4/GATE_PASS |
| …xxxxx | P6 | p5/GATE_PASS |
| …xxxxxx | P7 | p6/GATE_PASS |
| …xxxxxxx | P8 | p7/GATE_PASS |
| …xxxxxxxx | P13(설치 전 부분) | p7/GATE_PASS |
| …xxxxxxxxx | P10-1~P10-5(합성 표본만) | p8/GATE_PASS |
| …xxxxxxxxxx | P11(시험 원천 문서) | p8/GATE_PASS |
| …xxxxxxxxxxx | P12 | p11/GATE_PASS |
| …xxxxxxxxxxxx | P9(이동 계획·리허설까지) | p12/GATE_PASS |

Git 계정 조건(2절 원칙 8)을 대기 요청 13건 본문에 추가함(12-02 12:2x 정정판).

대기 항목(사용자 준비 뒤 별도 요청): P13-0 PB 환경 확인, P13 컴파일 오류 0 확인, P10-0 실제 표본 대조, P9 실제 이동, 게이트 7.

## 7. PartnerERP_SAMWON 적용 요약

| 항목 | 값(실측 또는 미확인) |
|---|---|
| 루트 | `C:\Projects\SAMWON_PartnerERP` 있음. 이름 PartnerERP_SAMWON 으로 새로 만들지는 결정 D2 |
| AS-IS | PowerBuilder 2025(사용자 확인). 내보내기 소스 3,865파일(srd·srw·srf·sru·srs·srm·srp·srj·sra). srd 형식 표시는 10.5·8·5 혼재. pbl 원본 0 |
| AS-IS DB = TO-BE DB | MSSQL 1개. 변환 룰 없음. SP 우선, 인라인 SQL 금지 |
| TO-BE | React 19, TanStack Table v8, Express + mssql. tsx 387개가 이미 있음 |
| NSCM 에서 상속 | BASE 전부, BASE-TPL 중 4축 커버리지·종료 게이트·작업 모드·조회조건 규칙 |
| 상속 안 함 | Oracle 변환, Wijmo·DataGrid, Spring·MyBatis, SCM_ADM 메타, 사내 DB·클라우드 이관, NSCM CR 룰 |
| 새로 필요 | DataWindow(srd) 해석(컬럼·조건·Update 대상), PB 이벤트(ue_*) 흐름, 상속 창(srw 조상) 해석, SP 반환 컬럼 대소문자 검사 |
| 미확인 | AS-IS 실행 환경(PB 런타임으로 실측 가능한지), DB 접속 방식, 화면 ID 규칙, 이미 만든 387화면의 처리(검증 대상 또는 재생성) |

## 8. 위험과 대응

| 위험 | 대응 |
|---|---|
| NSCM 고정 값이 넓게 퍼짐(1.1). 한 번에 바꾸면 회귀 | 해석기 먼저(P1), 도구는 묶음 단위(P4), 물리 이동은 맨 뒤(P9) |
| NSCM 에서 VMO·세션이 같은 파일을 계속 고침 | 단계별 BATCH JOB, 겹치면 다음 차례, 동결 구간(D5) |
| 분류 오류로 SAMWON 에 NSCM 전용 룰이 들어가거나 공통 룰이 빠짐 | 상속 미리보기(5.2-5), 분류표 근거 줄, BASE-TPL 사람 확인 |
| Fact Pack 계약이 C# 구조에 치우침 | P0 에서 PB 소스 3종(srd, srw, sru)을 읽어 표현 못 하는 사실을 먼저 찾고 계약에 확장 열로 반영 |
| 팩이 없는 기술을 고름 | 회색 처리 + 팩 만들기 BATCH JOB 초안. 없는 단계의 행은 미검증으로 남김 |
| 실행 hook·settings 가 프로젝트마다 달라 안전 장치가 빠짐 | 마법사가 초안만 만들고 사람이 확정. BASE hook(작업 모드, 계획 뒤 시험, 개발 명령 차단)은 기본 포함 |
| 스킬 내려받기 | 매번 사용자 승인. 출처와 내용 표시 |
| VB·MiPlatform·XPlatform 실제 소스가 없어 파서를 합성 표본으로만 시험 | P10-0 을 표본 확인 단계로 둠. 표본이 없는 팩은 '합성 표본만' 표시를 달고, 첫 실제 프로젝트에서 P10-0 을 다시 함 |
| MiPlatform·XPlatform 은 판(버전)마다 파일 구조가 다름 | pack.json 에 지원 판을 적고 P10-0 에서 표본의 판을 기록. 모르는 구조는 버리지 않고 미해결로 남김 |
| 신규 프로젝트의 요구 원천 문서가 부실하면 판정 기준이 비어 CheckList 가 형식만 남음 | 요구 원장 행마다 원천 위치를 남기고, 원천 없는 행 수를 CheckList 머리에 표시. 확정 전 행은 판정 기준으로 쓰지 않음 |
| AS-IS 가 있다는 전제가 코드 곳곳에 있음(4.2절 분류에서 AS-IS 의존 Y 건수로 측정 예정) | 단계 차이 표 3.8.2 기준으로 '대상 아님' 분기를 맥락 해석기 한 곳에서 내림. 도구가 AS-IS 파일이 없을 때 오류 대신 대상 아님을 내는지 P11 에서 도구마다 시험 |
| AI 가 고친 PowerBuilder 소스가 IDE 에서 안 열리거나 DataWindow 가 깨짐 | 컴파일 게이트 필수(빌드 도구 없으면 가이드만), 소스 규칙 검사, 인코딩·줄바꿈 유지, 고치기 전 사본과 되돌리기 |
| PowerBuilder 실행 화면을 자동 시험하지 못함 | 사람 확인 목록을 CheckList 로 만들고 결과를 원장에 기록. 자동 시험은 뒤 과제 |
| AI 생성 결과가 업무에 맞지 않음(필수 화면 누락, 과한 설계) | 도메인 팩의 필수 화면·엔터티로 검사, 사람 확정 4곳(G2, G3, G4, G6). 등급 프로필로 과한 설계(S 등급에 결재 엔진 등) 검사 |
| SmartMES·SmartHR 코드나 규칙 문구가 그대로 들어감 | 개념만 참고, 도메인 팩은 새로 작성. 생성 결과와 참고 저장소의 문구 대조 검사 1회 |
| VB6 .frx 이진 자원(그리드 초기 컬럼 등)을 못 읽음 | 읽지 못한 자원은 `frx_ref` 로 남겨 미해결 건수에 넣음. 코드에서 설정한 값만 사실로 씀 |

## 9. 결정 항목(2026-12-02 사용자 확정: D1~D12 는 10:38, D13~D18 은 10:59, D19~D22 는 11:03 전부 권장안. D23~D27 은 13:51 전부 권장안)

| 번호 | 결정 | 권장안 | 다른 안 |
|---|---|---|---|
| D1 | CORE 위치 | 별도 저장소 `C:\Projects\VibeCore`(P9 에서 이동, 그 전은 NSCM 안) | NSCM 저장소에 계속 둠(SAMWON 이 NSCM 저장소에 기댐) |
| D2 | SAMWON 루트 | 있는 `C:\Projects\SAMWON_PartnerERP` 에 프로젝트 id PartnerERP_SAMWON 으로 등록 | 새 폴더를 만들고 소스 복사 |
| D3 | SAMWON 기존 분석 도구·산출물 | P0 에서 읽고 계약에 맞는 부분만 팩으로 흡수, 산출물은 대조 기준으로 사용 | 전부 새로 만듦 |
| D4 | SAMWON TO-BE 스택 | 저장소 CLAUDE.md 값 그대로(React 19, TanStack Table, Express, MSSQL) | 사용자가 바꿈 |
| D5 | NSCM 병행 방식 | P4·P5·P9 반영은 NSCM CheckList·BATCH JOB 이 없는 구간에만 | 브랜치에서 진행 후 한 번에 합침 |
| D6 | 동시 프로젝트 | 한 VS Code 창에 프로젝트 1개. 창을 따로 열면 각각 동작 | 한 창에서 2개 동시 감시(범위 큼) |
| D7 | VM 판 번호 | 3.0.0(프로젝트 맥락 도입) | 2.1.0 |
| D8 | 진행 주체 | 단계마다 VMO BATCH JOB('플랜 확인 뒤 진행') | Claude 데스크톱 세션 |

| D9 | P10 진행 시점 | SAMWON 시범(P8) 뒤에 팩 4개를 병렬 BATCH JOB 으로 | P6 직후 SAMWON 과 같이 진행 |
| D10 | MiPlatform·XPlatform 서버 연결기 범위 | Java + MyBatis·iBatis XML 1종 | 화면 쪽 사실만(서비스 주소까지) 또는 서버 언어 추가 |
| D11 | Visual Basic 범위 | VB6 와 VB.NET 둘 다 | 한쪽만 |
| D12 | 소스 표본 | 사용자가 팩마다 화면 3개 이상 표본 제공 | 합성 표본만으로 진행('합성 표본만' 표시) |
| D13 | 신규 프로젝트(P11, P12) 진행 시점 | P11 을 P8(SAMWON 시범) 뒤에, P12 는 P11 바로 뒤. P10(VB 등 팩)과 병렬 | P6 직후 먼저 |
| D14 | 요구 원천 문서 형식(설계 문서를 받는 경우) | Excel(시트별 화면 설계)과 Markdown 둘 다 | Excel 만 |
| D15 | 첫 도메인 팩 | MES, SCM 2개 | MES 만 |
| D16 | 규모 등급 | 4단계 S·M·L·E 와 3.9.4 표 초안. 항목별 덮어쓰기 허용. S 화면은 단일 그리드만 기본 범위, 마스터-디테일과 현장 입력 화면은 선택(12-09 권장안 반영, 되돌림 = modules.csv include_S 필수) | 3단계 |
| D17 | SmartMES·SmartHR 사용 범위 | 개념 3가지(업종 3계층, 규모별 모듈 묶음, 업무 유형별 UI 패턴)만 참고. 코드·규칙 문구 복사 없음 | UI 패턴 HTML 을 팩 재료로 가져옴 |
| D23 | TO-BE 구성 제안 수 | 3안(권장 1 + 대안 2) | 2안, 5안 |
| D24 | 제안 원천 | 검증된 팩 조합 → 다른 프로젝트 설정 → AI 제안(빈 항목만) 순 | AI 가 전 항목 자유 제안 |
| D25 | 선택 단위 | 안을 고른 뒤 항목별 라디오 조정 + 직접 입력 허용 | 안 통째로만 |
| D26 | 반영 단계 | P6 마법사 4번에 넣고 P11·P12 에서 사용. AI 생성형 승인 지점에 'TO-BE 구성 확정' 추가(5곳) | 별도 단계 P14 |
| D27 | 업무 유형별 필요 기능 | 도메인 팩이 3.11.7 표 초안을 가지고, 필수 기능을 못 채우는 후보는 제안에서 뺌. 컴포넌트 기능표는 팩 프로브로 확인한 기능만 '확인됨' | 필요 기능은 참고 표시만, 거르지 않음 |
| D18 | AI 생성 승인 지점 | 4곳(범위, 도메인 모델, DB, 화면 설계) | 2곳(범위, 화면 설계) |
| D19 | 유지보수 팩(P13) 진행 시점 | P7(PB 파서) 바로 뒤, P8 과 병렬. P13-0 은 설치 뒤 | P8 뒤 |
| D20 | PB 소스 관리 방식 | 솔루션 형식 + 명령줄 빌드. 설치 전에는 가이드만 | PBL 워크스페이스 유지 |
| D21 | 유지보수 팩 범위 | PowerBuilder 2025 만 | C#.NET WinForms 도 같이 |
| D22 | PB 실행 화면 시험 | 사람 확인 목록(CheckList)만, 자동 시험은 뒤 과제 | 자동 시험 도구 조사부터 |
## 10. 이 플랜에서 확인하지 못한 것
- PowerBuilder 2025 에서 새로 저장한 객체의 형식 차이(srd 외 srw·sru 의 판 표시). P0 에서 표본으로 확인
- SAMWON 저장소 CLAUDE.md 의 '10.5' 표기를 고칠지. 그 저장소는 이 플랜에서 고치지 않음
- VB6, VB.NET, MiPlatform, XPlatform 의 실제 소스. 3.7절 파일 형식은 표본으로 대조하지 않음
- AS-IS 가 있다는 전제를 가진 코드의 정확한 범위. P0 분류표의 'AS-IS 의존' 열로 셈
- 신규 프로젝트의 첫 대상과 요구 원천 문서 표본. 없음
- PowerBuilder 2025 의 솔루션 형식, 명령줄 빌드(PBAutoBuild) 동작. 이 PC 에 설치가 없어 확인하지 않음
- SAMWON 소스를 PowerBuilder 2025 로 가져올 때의 변환 오류(10.5·8·5 형식 혼재). P13-0 에서 확인
- 3.11.7 업무 유형별 필요 기능 표와 컴포넌트 기능표는 일반 지식으로 만든 초안. 제품 문서와 팩 프로브로 확인하지 않음
- 규모 등급 표 3.9.4 의 기준값은 SmartMES 플랜 표(인원, 모듈 수)와 일반 지식으로 만든 초안. 실제 고객·프로젝트 자료로 확인하지 않음
- SmartMES 의 UI 패턴 928개 중 쓸 만한 것의 수. 읽지 않음
- 사용자 지시의 'MYPLANTFORM, X-PLANTFORM' 을 투비소프트 MiPlatform, XPlatform 으로 읽음. 다른 제품이면 3.7절을 고침
- 분류 결과 수치(BASE·PACK·PROJECT 가 각각 몇 개인지). P0 산출물
- PowerBuilder 소스에서 Fact Pack 으로 표현 못 하는 사실의 목록. P0 산출물
- SAMWON 의 `scripts/pb-analysis` 정확도와 범위. 읽지 않음
- 단계별 소요 시간. 미측정
- PowerBuilder, MyPlatform, X-Platform 용 공개 스킬 유무. 조회하지 않음(외부 조회는 승인 뒤)

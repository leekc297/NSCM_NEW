# P9 다른 프로젝트 참조 영향 조사

- 개선안 20261209103407_SELF, BATCH JOB B20261202_110738xxxxxxxxxxxx, 조사 2026-12-09 12:29
- 근거: 플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md 524줄 'P9 는 P8 이 끝난 뒤에 함. 그 전까지 CORE 는 NSCM 저장소 안에 있고 SAMWON 은 그 위치를 참조', 593줄 결정 D1(CORE 위치 `C:\Projects\VibeCore`), p12/GATE_PASS 3~4줄(MES 등급 S, L 시험 프로젝트)
- SAMWON 저장소는 읽기만 함. 시험 프로젝트 폴더(%TEMP%)도 읽기만 함

## 1. VM 프로젝트 목록 등록 현황

- 목록 파일 `~/.vibe-manager/projects.json` 없음(12:29:35 `ls` 결과 No such file or directory)
- vm-projects.js 4줄 '파일 없음 = 빈 목록' 이라 등록 프로젝트 0개

| 프로젝트 id | 루트 | paths.tools | 팩 경로 | 이동 뒤 고칠 값 |
|---|---|---|---|---|

- 등록 행 0행. 아래 2절 5개는 목록에 없고 폴더 안 vibe/project.json 또는 플랜으로 찾은 조사 대상임

## 2. 등록 밖 조사 대상

| 프로젝트 | 루트 | project.json | layout, kind | paths.tools | 팩 경로(지금 계산) | 이동 뒤 고칠 값 |
|---|---|---|---|---|---|---|
| NSCM | C:\Projects\NSCM | vibe/project.json 있음 | legacy-in-repo, conversion | "tools"(값은 쓰지 않음) | <루트>/tools/packs(vibe-ctx.js:308 고정) | 도구 폴더 계산이 layout 고정값이라 project.json 값으로 바꿀 수 없음. 계산식 변경은 core_root_design.md 범위 |
| PartnerERP_SAMWON | C:\Projects\SAMWON_PartnerERP | 없음(vibe 폴더 없음) | 미생성(P8 에서 생성) | 없음 | 없음 | 저장소 안 고칠 값 0건. P8 생성 때 paths.tools 를 P9 전 `C:\Projects\NSCM\tools`, P9 뒤 `C:\Projects\VibeCore\tools` 로 씀 |
| P11TEST | %TEMP%\vm_p11_project | 있음 | project, greenfield | ""(빈 값) | <루트>/tools/packs(vibe-ctx.js:309 기본 'tools'), 폴더 없음 | 시험 사본이라 고칠 값 없음. 다시 만들 때 paths.tools = CORE 절대 경로 |
| P12_MES_S | %TEMP%\vm_p12_mes_s | 있음 | project, generative | ""(빈 값) | <루트>/tools/packs, 폴더 없음 | P11TEST 와 같음 |
| P12_MES_L | %TEMP%\vm_p12_mes_l | 있음 | project, generative | ""(빈 값) | <루트>/tools/packs, 폴더 없음 | P11TEST 와 같음 |

## 3. 프로젝트별 근거

### NSCM
- vibe/project.json: packs = csharp-winforms, mssql, react18-nscm, wijmo-flexgrid, springboot35-mybatis, oracle19c, db-first. paths.tools "tools"
- toolsRoot (vibe-ctx.js:425~429), packsDirOf (vibe-ctx.js:306~311), projHarnessFile (vibe-ctx.js:433) 3곳이 legacy-in-repo 면 `<root>/tools` 를 씀
- 팩 폴더 tools/packs 아래 pack.json 14개 있음(asis-lang 2, asis-db 1, tobe-fe 2, tobe-grid 2, tobe-be 2, tobe-db 2, dev-mode 2, spec 1)

### PartnerERP_SAMWON
- 루트 폴더 있음. vibe/project.json, .vibe 폴더 없음
- json, md, js, py, ps1, ts 파일에서 'NSCM' 또는 'Projects\NSCM' 글자 0건(Grep, 12:29)
- 지금 SAMWON 쪽에서 NSCM 위치를 참조하는 파일은 없음. 플랜 524줄의 참조는 P8 에서 만들 project.json 과 VM 이 쓸 도구 경로임
- SAMWON 팩 6개가 NSCM 저장소 tools/packs 에 있음: powerbuilder, react19-vite-tailwind, tanstack-table-v8, express-mssql, tobe-db mssql, sp-first. P9 이동 때 함께 옮길 대상

### P11TEST, P12_MES_S, P12_MES_L
- 셋 다 layout project, paths.tools "". vibe-ctx.js:309 가 빈 값을 'tools' 로 바꿔 `<시험 루트>/tools/packs` 를 봄. 세 루트에 tools 아래 pack.json 0개(Glob)
- P12 두 프로젝트 packs = react18-nscm, wijmo-flexgrid, springboot35-mybatis, oracle19c, db-first. 이 팩을 packList 로 읽으면 missing 이 됨. G1~G8 통과(p12/GATE_PASS 3~4줄) 때 flow.js 가 팩을 어느 경로로 읽었는지 미확인
- 흐름 실행은 NSCM 도구를 절대 경로로 부름: Doc/vm_multi_project/p12/flow_test.py:263 `node tools/Harness/generative/flow.js <루트>`(cwd 시험 루트, VIBE_PROJECT 시험 루트). P9 뒤 이 스크립트를 다시 돌리면 FLOW_JS 경로를 VibeCore 로 바꿔야 함
- 시험 사본 위치는 %TEMP%. P9 이동 대상 아님

## 4. P9 이동 뒤 고칠 값 목록

| 대상 | 지금 값 | 이동 뒤 값 | 고칠 곳 |
|---|---|---|---|
| NSCM 도구 폴더 계산 | legacy-in-repo = `<root>/tools` | CORE 위치 | vibe-ctx.js:308, 427, 433(core_root_design.md 와 patches/ctx_core_root.diff 범위) |
| SAMWON project.json paths.tools | 없음 | `C:\Projects\VibeCore\tools` | P8 생성 마법사 입력값 |
| 새로 만드는 프로젝트 paths.tools 기본값 | "" | CORE 절대 경로 | 생성 마법사 템플릿(이 조사에서 파일 미확인) |
| p11, p12 flow_test.py FLOW_JS | NSCM tools/Harness/generative/flow.js | VibeCore 아래 같은 상대 경로 | p12/flow_test.py:263, p11/flow_test.py(줄 미확인) |
| ~/.vibe-manager/projects.json | 파일 없음 | P8 에서 NSCM, PartnerERP_SAMWON 등록 뒤 루트 값 그대로 | 고칠 값 없음. 루트가 프로젝트 폴더라 CORE 이동과 무관 |

## 5. 미확인

- flow.js 가 시험 프로젝트 팩을 읽는 경로
- 생성 마법사 템플릿의 paths.tools 기본값 줄
- p11/flow_test.py 안 flow.js 경로 줄

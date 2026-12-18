# P9 실행 hook, .claude/settings 변경 초안

- 작성 2026-12-09, 개선안 20261209103401_SELF
- 초안만 적음. `.claude/settings.json`, `.claude/settings.local.json`, 실행 hook 스크립트는 고치지 않음. 적용은 사용자 승인 뒤 함(플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md:68, :500, :577)
- 원본: `.claude/settings.json` 120줄(command 15개), `.claude/settings.local.json` Stop 1개, `.claude/hooks` 스크립트, `tools/Harness/hooks` 스크립트 3개
- 이동 뒤 경로 근거: `Doc/vm_multi_project/p9/move_list.csv`. `.claude/` 는 이동 목록에 없음. NSCM 에 남음
- CORE 위치 기본값 `C:\Projects\VibeCore`(core_root_design.md:28). 아래 표의 CORE 경로는 이 기본값으로 적음
- attach-context.ps1 은 개선안 20261201113001_SELF(R328 판별용 글 `$ask`)가 들어간 지금 내용 기준으로 줄 번호를 적음. 40~54줄에 `$ask` 만들기, 83, 93, 102, 108, 120줄 키워드 판별이 `$ask` 를 씀

## 1. settings.json tools 경로 hook command 전과 후

초안 행 = 이 표 3행. settings.json 안 command 중 `tools/` 경로를 가진 hook 수와 같아야 함.

| 순번 | settings.json 줄 | 시점 | 지금 command | 바뀐 뒤 command | 이동 목록 줄 |
|---|---|---|---|---|---|
| 1 | 80 | PostToolUse Write, Edit, MultiEdit | `powershell -NoProfile -ExecutionPolicy Bypass -File C:/Projects/NSCM/tools/Harness/hooks/check-asis-harness.ps1` | `powershell -NoProfile -ExecutionPolicy Bypass -File C:/Projects/VibeCore/tools/Harness/hooks/check-asis-harness.ps1` | move_list.csv:2840 |
| 2 | 102 | UserPromptSubmit | `powershell -NoProfile -ExecutionPolicy Bypass -File C:/Projects/NSCM/tools/Harness/hooks/harness-gen-context.ps1` | `powershell -NoProfile -ExecutionPolicy Bypass -File C:/Projects/VibeCore/tools/Harness/hooks/harness-gen-context.ps1` | move_list.csv:2841 |
| 3 | 113 | Stop | `powershell -NoProfile -ExecutionPolicy Bypass -File C:/Projects/NSCM/tools/Harness/hooks/harness-stop-gate.ps1` | `powershell -NoProfile -ExecutionPolicy Bypass -File C:/Projects/VibeCore/tools/Harness/hooks/harness-stop-gate.ps1` | move_list.csv:2845 |

- timeout 값(30, 10, 960)은 그대로 둠
- 3개 스크립트는 안에서 프로젝트 루트를 `C:\Projects\NSCM` 로 고정함(2절). command 만 바꾸면 VibeCore 스크립트가 NSCM 폴더를 계속 읽으므로 2절 스크립트 수정과 같이 적용함

`.claude/hooks` command 12개(settings.json 9, 19, 29, 39, 50, 55, 60, 65, 70, 75, 85, 97줄)와 settings.local.json Stop 1개(`node C:/Projects/NSCM/.claude/hooks/auto-improve-on-stop.js`)는 경로 변경 없음. `.claude/` 가 NSCM 에 남기 때문임. 다른 프로젝트는 생성 마법사가 그 프로젝트 `.claude/settings.json` 초안을 만듦(플랜 :468).

## 2. 실행 hook 스크립트의 tools 참조 줄

종류: 경로 = 실행할 때 파일 위치를 계산하거나 읽는 줄. 문구 = 주석, 안내 글. 문구 줄은 동작에 영향 없음. 경로가 바뀌면 안내 글만 맞춤.

### 2.1 tools/Harness/hooks (CORE 로 이동)

| 파일:줄 | 종류 | 지금 내용 | 바꾸는 방법 |
|---|---|---|---|
| check-asis-harness.ps1:10 | 경로 | `$harness = "C:\Projects\NSCM\tools\Harness"` | `$harness = Join-Path $PSScriptRoot '..'` (CORE 의 tools/Harness) |
| check-asis-harness.ps1:11 | 경로 | `node "$harness\check.js" --file $path --json` | 그대로. check.js 는 CORE 로 이동(move_list.csv:2751) |
| harness-gen-context.ps1:26 | 경로 | `$root = if ($env:NSCM_ROOT) { $env:NSCM_ROOT } else { 'C:\Projects\NSCM' }` | 기본값을 `$env:CLAUDE_PROJECT_DIR` 로 바꿈. NSCM_ROOT 우선은 유지 |
| harness-gen-context.ps1:28 | 문구 | `tools/Harness/prompts/new_screen.md 전문 Read 필수` | new_screen.md 는 NSCM 에 남음(stay_list.csv:34). 문구 그대로 |
| harness-gen-context.ps1:29 | 문구 | `powershell -File C:\Projects\NSCM\tools\Harness\new-screen.ps1 $id` | new-screen.ps1 은 CORE 로 이동(move_list.csv:2861). 안내 경로를 CORE 경로로 바꿈 |
| harness-stop-gate.ps1:15 | 경로 | `$fe = "C:\Projects\NSCM\nscm-fe"; $harness = "C:\Projects\NSCM\tools\Harness"` | `$fe` = 프로젝트 루트 기준, `$harness` = `Join-Path $PSScriptRoot '..'` |
| harness-stop-gate.ps1:16 | 경로 | `Test-Path "C:\Projects\NSCM\.git"` | 프로젝트 루트 기준 |
| harness-stop-gate.ps1:18 | 경로 | `$env:NSCM_HARNESS_JSON` 없으면 `"$harness\harness.json"` | harness.json 은 프로젝트 파일로 남음(core_root_design.md:47). `$harness` 가 CORE 로 바뀌므로 기본값을 프로젝트 루트의 `tools/Harness/harness.json` 으로 따로 적음. `$env:NSCM_HARNESS_JSON` 우선은 그대로 |
| harness-stop-gate.ps1:19 | 경로 | `$env:NSCM_GATE_BASELINE` 없으면 `"$harness\gate_baseline.tsv"` | gate_baseline.tsv 는 CORE 로 이동(move_list.csv:2758). 같이 따라감 |
| harness-stop-gate.ps1:59 | 경로 | `Test-Path "C:\Projects\NSCM\Doc\gen\..."` | 프로젝트 루트 기준 |
| harness-stop-gate.ps1:63 | 경로 | `$evF = "C:\Projects\NSCM\.vibe\orch\events.jsonl"` | 프로젝트 루트 기준 |

프로젝트 루트 = `$env:CLAUDE_PROJECT_DIR`(Claude Code 가 hook 실행 때 넣는 값). 값이 없으면 `$env:NSCM_ROOT`, 둘 다 없으면 종전 `C:\Projects\NSCM`.

### 2.2 .claude/hooks (NSCM 에 남음)

| 파일:줄 | 종류 | 지금 내용 | 바꾸는 방법 |
|---|---|---|---|
| check-work-mode.ps1:15 | 경로 | `Join-Path $PSScriptRoot '..\..\tools\Harness\harness.json'` (`$env:NSCM_HARNESS_JSON` 우선) | hook 이 NSCM 에 남아 이 경로가 프로젝트 루트의 `tools/Harness/harness.json` 을 가리킴. 그대로 둠. `$env:NSCM_HARNESS_JSON` 우선도 그대로 |
| check-work-mode.ps1:5, 6, 55 | 문구 | `tools/Harness/harness.json repairScope`, `tools/Harness/verify/set_scope.py` | 상대 경로 문구라 그대로 둠 |
| check-plan-before-test.ps1:31 | 경로 | `Join-Path $PSScriptRoot '..\..\tools\Harness\plan_state.json'` | plan_state.json 은 CORE 로 이동(move_list.csv:2868). CORE 경로 기준으로 바꿈 |
| check-plan-before-test.ps1:6, 10, 42, 43 | 문구 | `python tools/Harness/plan_state.py ...` | 그대로 둠 |
| auto-improve-on-stop.js:11 | 경로 | `root = AUTO_IMPROVE_ROOT 또는 path.resolve(__dirname, '..', '..')` | 그대로. 프로젝트 루트임 |
| auto-improve-on-stop.js:16 | 경로 | `path.join(root, 'tools', 'Harness', 'harness.json')` | 프로젝트 루트(`root`)의 `tools/Harness/harness.json` 기준이라 그대로 둠 |
| auto-improve-on-stop.js:40 | 경로 | `require(path.join(__dirname, '..', '..', 'tools', 'VibeManager', 'orch-busy.js'))` | orch-busy.js 는 CORE 로 이동(move_list.csv:4691). CORE 경로 기준으로 바꿈 |
| auto-improve-on-stop.js:4, 7, 36, 78 | 문구 | `tools/Harness/harness.json`, `node tools/VibeManager/claim_proposal.js claim` | 78줄은 세션에 보내는 실행 안내라 CORE 경로로 바꿈. 4, 7, 36줄 주석은 그대로 |
| check-vm-doc-style.py:10 | 경로 | `ROOT = ...dirname(__file__), '..', '..'` | 그대로. git show 기준 저장소 |
| check-vm-doc-style.py:11 | 경로 | 정규식 `(?:^|/)tools/VibeManager/([^/]+\.js)$` | VibeManager 가 CORE 로 가면 NSCM 저장소 편집에서는 맞는 파일이 없어짐. CORE 저장소에서 hook 을 걸지, 이 hook 을 빼는지 사용자 결정 필요 |
| check-vm-doc-style.py:53 | 경로 | `sys.path.insert(0, os.path.join(ROOT, 'tools', 'Docs'))` | doc_style.py 는 CORE 로 이동(move_list.csv:1221). CORE 경로 기준으로 바꿈 |
| check-vm-doc-style.py:55, 71 | 문구 | `tools/VibeManager/...`, `규칙 tools/VibeManager/rules/50_DOC_STYLE.md` | 11줄 결정을 따름 |
| attach-context.ps1:16 | 문구 | 주석 `tools/VibeManager/rules/10_RULES_KEEP.md 로 주입` | 그대로 둠 |
| attach-context.ps1:26 | 경로 | `$root = "C:\Projects\NSCM"` | `$env:CLAUDE_PROJECT_DIR` 우선, 없으면 종전 값. 27, 28줄 `Doc\_rules_v2`, `Doc\_rules_consolidation` 은 이 값을 따름 |
| attach-context.ps1:29 | 경로 | `$memRoot = "C:\Users\LG\.claude\projects\c--Projects-NSCM\memory"` | 프로젝트마다 다름. 프로젝트 루트에서 Claude 메모리 폴더 이름을 계산하도록 바꿈 |
| check-rules-read.ps1:12 | 문구 | 주석 `tools/VibeManager/rules/10_RULES_KEEP.md 로 주입` | 그대로 둠 |
| README.md:10, 16, 17, 26~29 | 문구 | 파일 구성 표의 `tools/Harness/hooks` 3 스크립트, `tools/Harness/harness.json` | 적용 뒤 hooks 3 스크립트는 CORE 경로로, harness.json 은 프로젝트 루트 경로로 고침 |

attach-context.sh 와 다른 .sh 파일에는 `tools/` 참조 줄 없음(2026-12-09 `.claude/hooks` 검색, .bak 뺌).

## 3. 적용 순서

1. VibeCore 사본에 이동 대상이 있는지 확인함. 대상 = move_list.csv:2840, 2841, 2845, 2751, 2758, 2803, 2861, 2868, 4691, 1221
2. 2.1 표의 tools/Harness/hooks 스크립트 3개를 VibeCore 사본에서 고침. 프로젝트 루트 계산을 넣은 뒤 `$env:NSCM_GATE_DRYRUN=1` 로 harness-stop-gate.ps1 을 돌려 TARGETS 줄이 종전과 같은지 봄
3. 2.2 표의 .claude/hooks 경로 줄을 고침. check-plan-before-test.ps1 `--selftest`, auto-improve-on-stop.js 시험(AUTO_IMPROVE_ROOT 사용)을 돌림
4. check-vm-doc-style.py 11줄 결정을 받음. 결정 전에는 이 hook 을 지금 경로 그대로 둠
5. settings.json 80, 102, 113줄 command 를 1절 표대로 바꿈. 한 번에 3줄을 바꾸고 VS Code 창을 다시 로드함
6. 확인: 화면 파일 1개 저장(check-asis-harness), 화면ID 넣은 프롬프트 1개(harness-gen-context), 대화 종료 1회(harness-stop-gate)에서 hook 이 도는지 봄
7. README.md 표를 고침

## 4. 되돌리기

- settings.json 3줄 command 를 1절 표의 지금 command 로 되돌림
- 고친 hook 스크립트는 적용 전 `.bak_<일자>` 로 되돌림
- settings_draft.md 삭제

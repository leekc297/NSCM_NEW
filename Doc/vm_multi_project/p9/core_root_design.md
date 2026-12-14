# P9 맥락 해석기 CORE 위치 설계

- 개선안: 20261209103402_SELF
- 작성: 2026-12-09
- 패치: [ctx_core_root.diff](patches/ctx_core_root.diff)
- 저장소 적용: 하지 않음. 임시 복사본(%TEMP%\p9ctx\work)에서만 적용하고 시험함

## 1. 지금 계산

| 위치 | 원문 | 값 |
|---|---|---|
| tools/VibeManager/vibe-ctx.js:306-311 packsDirOf | `if (isLegacy(pj)) return path.join(root, 'tools', 'packs');` | legacy-in-repo = `<root>/tools/packs`, 그 밖 = `paths.tools/packs` |
| tools/VibeManager/vibe-ctx.js:283-286 assetLists | `const layers = [{ name: ..., root }];` | 계층 1개(PROJECT) |
| tools/VibeManager/vibe-ctx.js:424-428 toolsRoot | `const rel = isLegacy(p.project) ? 'tools' : ...` | legacy-in-repo = `<root>/tools` |
| tools/Harness/vibe_ctx.py:604-610 tools_root | `rel = 'tools' if ... == LEGACY_LAYOUT else ...` | JS 와 같음 |
| tools/Harness/vibe_ctx.py:497-505 packs_dir_of | JS packsDirOf 와 같은 식 | JS 와 같음 |
| vibe/project.json:6 | `"core": ">=3.0"` | 판 조건만 있음. 위치 키 없음 |

P9 이동 목록(move_list.csv)에서 `tools/packs/<축>/<팩>/...` 은 VibeCore 기준 `packs/<축>/<팩>/...` 로, `tools/VibeManager/...`, `tools/Harness/...`, `Doc/_rules_v2/...`, `.claude/...` 는 같은 상대 경로로 옮김.

## 2. CORE 위치 읽는 순서

| 순서 | 출처 | source 값 | explicit |
|---|---|---|---|
| 1 | 환경변수 `VIBE_CORE`(앞뒤 공백 제거, 상대 경로면 프로젝트 루트 기준) | `env:VIBE_CORE` | true |
| 2 | project.json `core.root`(core 가 객체일 때만, 상대 경로면 프로젝트 루트 기준) | `project:core.root` | true |
| 3 | layout 이 legacy-in-repo 이고 1, 2 없음 | `legacy` | false, 값 = 프로젝트 루트(종전) |
| 4 | 그 밖 | `default` | false, 값 = `C:\Projects\VibeCore` |

- `core` 가 문자열(NSCM `">=3.0"`)이면 판 조건으로만 보고 위치 지정 아님.
- 판 조건과 위치를 같이 쓸 때 형식 = `"core": { "version": ">=3.0", "root": "C:\\Projects\\VibeCore" }`. 판 조건 읽는 코드는 이번 패치 범위 밖임.

## 3. 값이 바뀌는 함수

| 함수(JS / Python) | explicit true | explicit false |
|---|---|---|
| coreRootOf / core_root_of(root, pj, env) | 새 함수. `{ root, source, explicit }` | 같음 |
| coreRoot / core_root(env, cwd) | 새 함수. CORE 폴더 | legacy = 프로젝트 루트, 그 밖 = 기본값 |
| toolsRoot / tools_root | `<CORE>/tools` | 종전 값 |
| packsDirOf(ctx, env) / packs_dir_of(ctx, env) | `<CORE>/packs` | 종전 값 |
| packList(ctx, { env }) / pack_list(ctx, packs_dir, env) | 위 packsDir 사용 | 종전 값 |
| assetLists(ctx, { env }) | 계층 CORE → PACK → PROJECT, 같은 이름이면 뒤 계층이 이김 | legacy = 종전 1계층, layers 원소 키 `name`, `root` 그대로 |
| resolve 결과 project | core 가 객체일 때만 `core` 키 추가 | NSCM 키 수 종전 그대로 |

- assetLists CORE 계층은 CORE 폴더가 프로젝트 루트와 다를 때만 넣음. PACK 계층은 packList 에서 pack.json 이 있고 오류 없는 팩 폴더만 넣음. 이름 = `PACK:<축 폴더>/<팩 이름>`.
- source 가 default(다른 layout, 지정 없음)면 toolsRoot, packsDirOf 는 종전 `paths.tools` 를 씀. 기본 위치 `C:\Projects\VibeCore` 는 assetLists CORE 계층과 coreRoot 값에만 씀. 사본에 VibeCore 가 없는 PC 에서 도구 폴더가 빈 곳을 가리키지 않게 하기 위함.
- harnessFile 은 프로젝트 파일이라 바꾸지 않음.

## 4. 시험(임시 복사본)

t_vibe_ctx.js 에 R1~R6 을 더함.

| 사례 | 확인 |
|---|---|
| R1 | NSCM 지정 없음 = source legacy, toolsRoot `<root>/tools`, packsDir `<root>/tools/packs`, assetLists 1계층, project.core 없음 |
| R2 | VIBE_CORE = `<CORE>/tools`, `<CORE>/packs` |
| R3 | core.root 상대 경로 = 프로젝트 루트 기준, VIBE_CORE 가 core.root 보다 앞, core 문자열 = 지정 아님 |
| R4 | 다른 layout 지정 없음 = coreRoot `C:\Projects\VibeCore`, toolsRoot·packsDir 종전 |
| R5 | assetLists 계층 CORE → PACK → PROJECT, a.md = PACK, b.md = PROJECT, c.md = PACK |
| R6 | JS·Python coreRoot, toolsRoot, packsDir, source 5사례 차이 0 |

2026-12-09 12:26 실행 결과(임시 복사본 work, diff 를 저장소 원문에 git apply 한 결과와 같은 파일):

- `node tools/VibeManager/test/t_vibe_ctx.js` = PASS 60, FAIL 1. 실패 1건 = C1(차이 19, `root` 해석기 = 사본 폴더, 종전 = package.json 기본값 `C:\Projects\NSCM`). 패치 전 사본(base)도 PASS 54, FAIL 1 같은 C1 이므로 사본 위치 때문임. 저장소 원문은 같은 시험 ALL PASS 55(12:18).
- 새 시험을 패치 전 사본에 돌리면 `vc.coreRootOf is not a function` 예외로 실패함(시험이 패치를 잡는지 확인).
- `python tools/Harness/vibe_ctx.py --selftest` = 패치 전후 ALL PASS (46).
- `node test/t_spec_ctx.js` = 패치 전후 PASS 17, FAIL 2 같음(N1 2건, 저장소에서도 반영 전부터 어긋난 항목).

## 5. 적용과 되돌리기

- 적용: P9 리허설 사본에서 `git apply Doc/vm_multi_project/p9/patches/ctx_core_root.diff`. 저장소 원문 3파일 = diff 원본(2026-12-09 12:25 바이트 비교 같음), `git apply` 충돌 0.
- 적용 뒤 확인: `node tools/VibeManager/test/t_vibe_ctx.js`, `python tools/Harness/vibe_ctx.py --selftest`.
- 되돌리기: 사본에서 `git apply -R` 또는 diff 파일 삭제. 저장소는 바꾸지 않았으므로 되돌릴 것 없음.

## 6. 남은 것

- 판 조건(`core.version`) 검사 코드와 VS Code 확장 쪽 extension.js 782줄 packsDirOf 호출에 env 를 넘기는 것은 범위 밖임. 호출은 env 없이 process.env 를 읽음.

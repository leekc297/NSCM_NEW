# auto-improve-on-stop.js 해석기 경유 초안 (적용 안 함)

- 대상: `.claude/hooks/auto-improve-on-stop.js` (Stop hook, `.claude/settings.local.json` 등록)
- 원본 sha256: `ed29619b726c57ef7da21dd741029931291d91f8f0794edc293d4cea196382fa` (2026-12-03 03:30 측정, 초안 작성 뒤 변경 없음)
- 바꾸는 줄: 11줄(루트), 16줄(harness.json 경로). 나머지 줄은 `root` 변수만 쓰므로 그대로 둠
- 해석기: `tools/VibeManager/vibe-ctx.js` 의 `projectRoot(env, cwd)`, `harnessFileOf(root)`

## 11줄 루트

변경 전
```js
const root = process.env.AUTO_IMPROVE_ROOT ? path.resolve(process.env.AUTO_IMPROVE_ROOT) : path.resolve(__dirname, '..', '..'); // AUTO_IMPROVE_ROOT = 시험용 임시 저장소
```

변경 후
```js
// 해석기 = 저장소 tools/VibeManager/vibe-ctx.js. 못 읽으면 종전 계산(hook 폴더 ../..)
let vctx = null; try { vctx = require(path.resolve(__dirname, '..', '..', 'tools', 'VibeManager', 'vibe-ctx.js')); } catch { vctx = null; }
const repoOfHook = path.resolve(__dirname, '..', '..');
const root = process.env.AUTO_IMPROVE_ROOT ? path.resolve(process.env.AUTO_IMPROVE_ROOT) // AUTO_IMPROVE_ROOT = 시험용 임시 저장소
  : (vctx ? vctx.projectRoot(undefined, repoOfHook) : repoOfHook); // VIBE_PROJECT → hook 저장소에서 위로 vibe/project.json → 저장소 루트
```

## 16줄 harness.json

변경 전
```js
let orch = {}; try { orch = (JSON.parse(fs.readFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), 'utf8').replace(/^﻿/, '')).orch) || {}; } catch { orch = {}; }
```

변경 후
```js
const harnessJson = vctx ? vctx.harnessFileOf(root) : path.join(root, 'tools', 'Harness', 'harness.json'); // legacy-in-repo = 종전 경로, 그 밖 = project.json paths.harness
let orch = {}; try { orch = (JSON.parse(fs.readFileSync(harnessJson, 'utf8').replace(/^﻿/, '')).orch) || {}; } catch { orch = {}; }
```

## 차이 설명

| 항목 | 변경 전 | 변경 후 |
|---|---|---|
| 루트 | hook 파일 기준 `../..` 고정 | 환경변수 VIBE_PROJECT 우선, 없으면 hook 저장소에서 위로 `vibe/project.json` 찾기, 없으면 종전 값 |
| harness.json | `<root>/tools/Harness/harness.json` 고정 | `harnessFileOf(root)`. layout `legacy-in-repo` 또는 project.json 없음 = 종전 경로 |
| 시험용 AUTO_IMPROVE_ROOT | 루트로 씀 | 그대로 우선. 임시 저장소에 project.json 이 없으면 harness.json 경로도 종전과 같음 |
| 해석기 못 읽음 | 해당 없음 | 종전 계산으로 진행. hook 이 멈추지 않음 |

- NSCM 측정값(check_drafts.js, 2026-12-03): 루트 `C:\Projects\NSCM`, harness.json `C:\Projects\NSCM\tools\Harness\harness.json`. 종전 값과 같음
- `projectRoot()` 두 번째 인자로 hook 저장소를 넘기는 이유: Stop hook 의 현재 폴더가 세션 폴더라서 다른 프로젝트 세션에서 이 hook 이 불리면 다른 루트가 잡힘. hook 은 자기 저장소의 `.vibe` 를 봐야 함
- 적용은 실행 hook 변경이라 사용자 승인 대상. 적용 때 시험: AUTO_IMPROVE_ROOT 임시 저장소 시험(종전 시험 그대로) + VIBE_PROJECT 를 다른 프로젝트로 준 시험 1건

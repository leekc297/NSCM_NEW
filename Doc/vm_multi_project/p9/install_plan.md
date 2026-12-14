# P9 VS Code 확장 설치 원본 전환 계획

작성 2026-12-09, 개선안 20261209103406_SELF. 코드 변경 없음. 바뀌는 줄과 비교 방법만 적음.

## 1. 지금 구조

| 파일:줄 | 지금 값 | 뜻 |
|---|---|---|
| tools/VibeManager/scripts/sync_install.js:9 | `vm = path.resolve(__dirname, '..')` | 복사 원본 = 스크립트가 놓인 VM 폴더 |
| tools/VibeManager/scripts/sync_install.js:10 | `installDirs(home)` = `<home>/.vscode/extensions/marisoft.vibe-manager-*` | 복사 대상. home 기본값 os.homedir() |
| tools/VibeManager/orch-selfcheck.js:63 | `vmDir = opts.vmDir \|\| path.join(P().root, 'tools', 'VibeManager')` | S3 비교, 반영 뒤 복사의 원본. 프로젝트 루트(NSCM) 기준 |
| tools/VibeManager/orch-selfcheck.js:64 | `extDir = opts.extDir \|\| P().extDir` | 설치 폴더 |
| tools/VibeManager/orch-selfcheck.js:131-136 | diffInstalled: 원본과 설치본 sha 비교, 원본과 설치본이 같은 폴더면 개발 모드로 건너뜀 | S3 |
| tools/VibeManager/orch-selfcheck.js:144-148 | syncInstalled: vmDir → extDir 복사, 설치본 종전 파일 `.bak_<일자>_<tag>` | VMO 반영 뒤 복사 |
| tools/VibeManager/orch-selfcheck.js:989 | vmInstallDirs = `~/.vscode/extensions/marisoft.vibe-manager-*` | 자동 정리 범위 |
| tools/VibeManager/extension.js:93, vibe-ctx.js:218 | `extDir: o.extensionPath \|\| __dirname` | 실행 중 확장 폴더 |
| tools/VibeManager/extension.js:106 | `extDir: ctx.extensionPath` | 맥락 해석기 실패 때 쓰는 종전 경로 계산 |
| tools/VibeManager/extension.js:961 | `path.dirname(context.extensionPath)` 아래 `marisoft.vibe-manager-<버전>` 목록 | 설치 버전 확인 |

설치 폴더 실측(2026-12-09): `C:\Users\LG\.vscode\extensions\marisoft.vibe-manager-2.0.1` 1개.

## 2. 이동 뒤 설치 원본

move_list.csv:4280 의 이동 뒤 경로(VibeCore 기준)가 `tools/VibeManager/extension.js` 임. 설치 원본 = `C:\Projects\VibeCore\tools\VibeManager`. 개선안 문구의 'VibeCore/vm' 은 이 폴더를 가리킴. VibeCore 위치는 git_plan.md 2절(결정 D1 `C:\Projects\VibeCore`)을 따름.

설치 폴더는 바뀌지 않음. VS Code 가 읽는 곳은 그대로 `~/.vscode/extensions/marisoft.vibe-manager-<버전>` 임.

## 3. 바뀌는 줄

| 파일:줄 | 변경 | 이유 |
|---|---|---|
| sync_install.js:9 | 없음 | `__dirname` 기준이라 VibeCore 의 sync_install.js 를 부르면 원본이 VibeCore\tools\VibeManager 가 됨. 4절 리허설로 확인함 |
| sync_install.js:10 | 없음 | 설치 폴더 위치 그대로 |
| orch-selfcheck.js:63 | `P().root` → CORE 루트. 변경 뒤 `path.join(<CORE 루트>, 'tools', 'VibeManager')`, CORE 루트 값이 없으면 종전 식 | 이동 뒤 NSCM\tools\VibeManager 가 없어 S3 비교 목록(orch-selfcheck.js:130 bundleList)의 원본 폴더가 사라짐. 그때 S3 결과 값은 미확인. CORE 루트 필드 이름은 core_root_design.md(같은 묶음 다른 안)를 따름. 이 문서 작성 때 필드 이름 미확인 |
| orch-selfcheck.js:64 | 없음 | P().extDir = 확장 경로 그대로 |
| orch-selfcheck.js:132 | 없음 | 개발 모드 판정이 vmDir 을 따라감. 확장 개발 호스트로 VibeCore\tools\VibeManager 를 직접 띄우면 extDir 과 vmDir 이 같아져 S3 를 건너뜀 |
| orch-selfcheck.js:989 | 없음 | 설치 폴더 위치 그대로 |
| extension.js:93, 106, vibe-ctx.js:218 | 없음 | extensionPath 는 VS Code 가 주는 설치 폴더 |
| extension.js:961 | 없음 | 설치 폴더 형제 목록 그대로 |

같은 루트 계산(`root, 'tools', 'VibeManager'`)이 다른 파일에도 있는지는 refs.csv(같은 묶음 다른 안)가 다룸. 이 문서 범위 밖임.

## 4. 설치 폴더 비교 방법

전환 전과 전환 뒤에 같은 두 방법으로 비교함.

1. `node <VM 폴더>\scripts\sync_install.js --dry <파일>...`: 바이트 비교. 결과 줄 '다름 0' 이면 같음.
2. VMO 자가점검 S3(orch-selfcheck.js:131 diffInstalled): sha 비교, '내용 다름', '설치본에 없음' 건수 0 이면 같음.

리허설(실제 설치 폴더를 건드리지 않음):

| 순서 | 할 일 |
|---|---|
| 1 | `%TEMP%\p9_install_verify\VibeCore\tools\VibeManager` 에 저장소 VM 파일 복사. 대상 = 설치 폴더에도 있는 파일 |
| 2 | `%TEMP%\p9_install_verify\home\.vscode\extensions\marisoft.vibe-manager-2.0.1` 에 실제 설치 폴더 복사 |
| 3 | `USERPROFILE`, `HOME` 을 임시 home 으로 두고 VibeCore 사본의 sync_install.js `--dry` 실행 |
| 4 | 같은 조건으로 복사 실행 뒤 `--dry` 다시 실행 |

리허설 실측(2026-12-09, 실행 스크립트 `%TEMP%\p9_install_verify\run.js`):

| 단계 | 결과 줄 |
|---|---|
| 복사 전 --dry | `설치 폴더 1개 · 복사 후 같음 0 · 이미 같음 372 · 다름 42 · 구문 오류 0 · 거부 0` |
| 복사 | `설치 폴더 1개 · 복사 후 같음 42 · 이미 같음 372 · 다름 0 · 구문 오류 0 · 거부 0` |
| 복사 뒤 --dry | `설치 폴더 1개 · 복사 후 같음 0 · 이미 같음 414 · 다름 0 · 구문 오류 0 · 거부 0` |

비교 대상 414개. 설치 폴더에만 있고 저장소에 없는 파일 1개는 비교에서 뺌. 복사 전 다름 42개는 저장소에서 고쳤고 아직 설치 폴더로 복사하지 않은 파일임.

## 5. 전환 순서

| 순서 | 할 일 | 확인 |
|---|---|---|
| 1 | 전환 전 NSCM 저장소 VM 기준으로 `sync_install.js --dry` 실행해 다름 0 만듦 | 결과 줄 다름 0 |
| 2 | VibeCore 로 VM 폴더 이동(move_list.csv) | VibeCore\tools\VibeManager\scripts\sync_install.js 있음 |
| 3 | orch-selfcheck.js:63 을 3절대로 고침 | `node --check`, S3 결과 다름 0 |
| 4 | VibeCore 의 sync_install.js `--dry` 를 실제 설치 폴더 대상으로 실행 | 결과 줄 다름 0 |
| 5 | VS Code 창 다시 로드 뒤 activations.jsonl 마지막 줄 extDir 확인 | extDir = 설치 폴더 |

## 6. 되돌리기

설치 폴더 위치와 extensionPath 는 바뀌지 않으므로 orch-selfcheck.js:63 만 종전 식으로 되돌리면 원본이 NSCM\tools\VibeManager 로 돌아감. 이 문서 자체는 파일 삭제로 되돌림.

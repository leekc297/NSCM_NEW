# P1 게이트 Git 동작 차이 0 (개선안 20261202133653_SELF)

- 측정 시각: 2026-12-02 14:38:53 (반영 전), 반영 뒤 시각은 아래 '전후 비교' 표
- 대조 스크립트: `%TEMP%\git_same_check.py` (저장소 밖, git 명령 실행 없음, 파일 읽기만)
- git 설정 값은 `git config --get` 실행이 권한 승인 대기로 막혀 같은 값을 담은 `.git/config` 파일을 직접 읽음
- 결과: 대조 25행 불일치 0건, project.json git 하위 값을 읽는 코드 0건, 원격 설정과 전역 git 설정 변경 0, push 0

## 1. project.json git 값과 원문 대조

project.json = `vibe/project.json` 26~55행

| project.json 키 | project.json 값 | 원문 값 | 원문 위치 | 판정 |
|---|---|---|---|---|
| backup.repo | . | ${root} | quick.json:3004 cwd | 일치 |
| backup.remote | origin | origin | quick.json:3005 | 일치 |
| backup.url | https://github.com/leekc297/NSCM_NEW.git | https://github.com/leekc297/NSCM_NEW.git | .git/config remote.origin.url | 일치 |
| backup.branch | main | main | quick.json:3006 | 일치 |
| backup.credUser | leekc297 | leekc297 | quick.json:3003 | 일치 |
| download.repo | nscm-fe | ${root}\nscm-fe | quick.json:2795 cwd | 일치 |
| download.remote | common | common | quick.json:2796, 2804 | 일치 |
| download.remote | common | default='common' | common_sync.py:484 | 일치 |
| download.branch | main | default='main' | common_sync.py:484 | 일치 |
| download.credUser | gyucheollee297 | default='gyucheollee297' | common_sync.py:498 | 일치 |
| download.url | https://github.com/eunjoo-hwang/nscm-fe.git | https://gyucheollee297@github.com/eunjoo-hwang/nscm-fe.git | nscm-fe/.git/config remote.common.url | 저장소 일치, 계정 표기 gyucheollee297 = credUser |
| download.pushUrl | no_push | no_push | nscm-fe/.git/config remote.common.pushurl | 일치 |
| download.pushUrl | no_push | push != 'no_push' 이면 종료코드 2 | common_sync.py:513 | 일치 |
| download.areas.fe | nscm-fe | fe(기본: nscm-fe 만) | common_sync.py:489 | 일치 |
| download.areas.be | nscm-be/src | be(nscm-be/src 만) | common_sync.py:489, quick.json:2803 cwd | 일치 |
| uploadUi.repo | nscm-fe | ${root}\nscm-fe | quick.json:2812 cwd | 일치 |
| uploadUi.remote | common | common | quick.json:2813 | 일치 |
| uploadUi.baseBranch | main | main, item.baseBranch 기본 'main' | quick.json:2814, workbench.js:3868 | 일치 |
| uploadUi.url | https://github.com/eunjoo-hwang/nscm-fe.git | item.url 기본 'https://github.com/eunjoo-hwang/nscm-fe.git' | workbench.js:3866 | 일치 |
| uploadUi.credUser | gyucheollee297 | item.credUser 기본 'gyucheollee297' | workbench.js:3867 | 일치 |
| uploadUi.branchPattern | feat/<id>-<yyyymmdd> | feat/${ID.toLowerCase()}-${d}, d = yyyymmdd | workbench.js:3892, 3868 | 일치 |

- quick.json 의 Source Download & Merge, Source Download & Merge(BE), Source Upload(UI) 항목에는 url, credUser 키가 없음. 메뉴는 workbench.js, common_sync.py 기본값으로 동작함
- Source Download & Merge 메뉴는 common_sync.py 에 --cred-user, --url 을 넘기지 않음(workbench.js:4072). fetch 계정 = common_sync.py:498 기본값, fetch 주소 = nscm-fe remote.common.url
- 스크립트 대조 행은 위 표의 원문 위치를 행별로 나눠 25행임

## 2. project.json git 값을 읽는 코드

tools 아래 .js, .py, .ps1, .cjs, .mjs, .ts 검색. 패턴 = `project.git`, `ctx.git`, `['project']['git']`, `.git.backup|download|uploadUi`, `['git']['backup']`, `.get('git')`, `['git'].get(`

| 위치 | 내용 | 판정 |
|---|---|---|
| tools/Harness/vibe_ctx.py:454 | `'git': pj.get('git') or {}` | project 결과에 복사만 함 |
| tools/VibeManager/vibe-ctx.js:198 | `git: pj.git \|\| {}` | project 결과에 복사만 함 |

- 복사된 project.git 을 꺼내 쓰는 코드 0건. Git 메뉴 4종은 quick.json, workbench.js, common_sync.py 값만 씀

## 3. git 설정 읽기 결과

| 저장소 | 키 | 값 |
|---|---|---|
| NSCM(루트) | remote.origin.url | https://github.com/leekc297/NSCM_NEW.git |
| NSCM(루트) | remote.origin.pushurl | 없음 |
| nscm-fe | remote.origin.url | http://10.94.57.6:8080/project/nscm-2025/nscm-fe.git |
| nscm-fe | remote.common.url | https://gyucheollee297@github.com/eunjoo-hwang/nscm-fe.git |
| nscm-fe | remote.common.pushurl | no_push |
| nscm-be | remote.origin.url | http://10.94.57.6:8080/project/nscm-2025/nscm-be.git |
| nscm-be | remote.common | 없음 |
| 전역 ~/.gitconfig | credential.https://github.com.username | gyucheol_lee@zionex.com |

- nscm-be 에는 common 원격이 없음. Source Download & Merge(BE) 는 nscm-fe 의 common 원격 트리에서 nscm-be/src 를 받음(common_sync.py --areas be)
- 전역 계정이 credUser 와 다름. Source Backup push(workbench.js:3948), Source Upload(UI) fetch(workbench.js:3867), common_sync.py fetch 는 명령마다 `-c credential.https://github.com.username=<계정>` 을 붙여 전역 값을 쓰지 않음

## 4. 전후 비교

설정 파일 SHA-256 앞 16자리

| 파일 | 반영 전 14:38:53 | 반영 뒤 14:39:20 |
|---|---|---|
| NSCM .git/config | a2e991d2dd699f55 | a2e991d2dd699f55 |
| nscm-fe .git/config | f2a94c3b28a79dde | f2a94c3b28a79dde |
| nscm-be .git/config | 3892fb9a9a3fba75 | 3892fb9a9a3fba75 |
| ~/.gitconfig | 062f801b2fba660b | 062f801b2fba660b |

- 반영 뒤 대조 재실행 14:39:20: 25행 불일치 0, 읽는 코드 0건

- 이번 반영에서 실행한 git 쓰기 명령 0건, push 0건

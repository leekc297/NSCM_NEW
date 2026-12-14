# P9 VibeCore Git 설계

- 개선안 20261209103405_SELF, BATCH JOB B20261202_110738xxxxxxxxxxxx
- 작성 2026-12-09 12:2x. 측정 스크립트 %TEMP%\p9_gitplan\measure.py(읽기만, git 쓰기 명령 없음)
- 근거: 플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md:70 원칙 8, vibe/project.json:28-56 git 3용도, tools/VibeManager/workbench.js:217-238 VM 백업 계정 고정, quick.json:2992-3000 VM Source Backup
- 지킬 조건: 전역 git 설정(~/.gitconfig) 바꾸지 않음, NSCM, nscm-fe, nscm-be 기존 원격 바꾸지 않음, push 는 사용자 지시 때만
- 리허설 시작 조건: p9/precheck.md 기준 P8 GATE_PASS 없음. 이번 반영에서 실행한 git 명령은 remote -v, ls-files, log -1 읽기 3개

## 1. 현재 Git 3용도(바꾸지 않음)

| 용도 | 저장소 | 원격 | 계정 | 출처 |
|---|---|---|---|---|
| 백업 | NSCM(.) | origin leekc297/NSCM_NEW main | leekc297 | project.json:29-36, workbench.js:219 |
| 내려받기 | nscm-fe | common eunjoo-hwang/nscm-fe main, pushurl no_push | gyucheollee297 | project.json:37-46 |
| 올리기(UI) | nscm-fe | common, 브랜치 feat/<id>-<yyyymmdd> | gyucheollee297 | project.json:47-55 |

- 2026-12-09 12:17:43 `git remote -v`(NSCM) = origin https://github.com/leekc297/NSCM_NEW.git fetch, push 2줄
- VM 백업 push 는 `-c credential.https://github.com.username=leekc297` 를 명령에 붙이고 URL 을 직접 적음(workbench.js:231). 저장소 origin 이름이나 전역 계정에 기대지 않음

## 2. VibeCore 로컬 저장소 초기화

위치는 결정 D1 의 `C:\Projects\VibeCore`(12:2x 기준 폴더 없음). 리허설은 rehearsal_env.md 에 적힌 %TEMP% 사본에서 같은 순서로 함.

| 순서 | 명령(VibeCore 폴더 안) | 바뀌는 곳 |
|---|---|---|
| 1 | `git init -b main` | VibeCore\.git 생성 |
| 2 | `git config --local user.name leekc297`, `git config --local user.email <leekc297 계정 메일>` | VibeCore\.git\config |
| 3 | `git config --local credential.https://github.com.username leekc297` | VibeCore\.git\config |
| 4 | .gitignore 작성(3절) | VibeCore\.gitignore |
| 5 | `git add -A`, `git commit -m "INIT_FROM_NSCM_<NSCM 커밋 해시>"` | VibeCore 이력 1건 |
| 6 | 원격 등록(4절)은 백업 저장소 이름 결정 뒤. push 는 사용자 지시 때만 | VibeCore\.git\config |

- `--global`, `--system` 옵션 쓰지 않음. 순서 2, 3 은 `--local` 만
- NSCM 이력은 옮기지 않음. 이동 파일 이력은 NSCM_NEW 에 남고 VibeCore 첫 커밋 메시지에 옮긴 시점의 NSCM 커밋 해시를 적어 이어 찾음(12:17 기준 HEAD 2a66b4c72, 2026-12-09 10:46:55)
- 이력 쪼개기(filter-branch, filter-repo, subtree split)는 쓰지 않음. filter-branch 는 VMO 금지 등급 D 이고 NSCM 이력을 다시 쓰는 일이 생기면 안 됨

## 3. VibeCore .gitignore

| 줄 | 이유 |
|---|---|
| `**/node_modules/` | NSCM .gitignore:38 과 같음 |
| `*.bak_*` | 반영 전 백업(.bak_<일자>_orch, .bak_failed_) |
| `**/__pycache__/`, `*.pyc` | 파이썬 생성물 |
| `.vibe/` | VM 실행 기록. 프로젝트 쪽에 남는 자료(플랜 3.1 PROJECT 계층) |
| `*.vsix` | 확장 설치 파일. 소스에서 다시 만듦 |
| `.env*`, `dbconn*.json` 의 접속 값 파일 | 비밀 값. 틀 파일(예: `*.example.json`)만 올림 |

- 접속 값 파일 실제 이름은 refs_config.csv(다른 항목이 작성 중) 결과로 확정. 이 문서에서 확정하지 않음
- 첫 커밋 전 VM prePushCheck(workbench.js:242-254)와 같은 기준으로 100MB 넘는 파일 0개, 50MB 넘는 파일 목록을 확인

## 4. 백업 원격

- 계정 leekc297 만(원칙 8). 저장소 이름은 사용자 결정. 권장안 `leekc297/VibeCore`(비공개)
- 등록 위치는 VibeCore\.git\config 하나: `git remote add origin https://github.com/leekc297/<이름>.git`
- NSCM, nscm-fe, nscm-be, ~/.gitconfig 에는 VibeCore 원격을 적지 않음
- 지금 VM Source Backup 은 URL 고정 값 VM_BACKUP(workbench.js:219)과 project.json git.backup 을 읽어 NSCM_NEW 로만 push 함. VibeCore 백업 메뉴를 붙이려면 VM 코드 변경이 따로 필요함(이 문서 범위 밖, 후속 항목)

결정 항목(권장안으로 진행, 회신 대기)

| 항목 | 선택(권장안) | 근거 | 되돌리는 방법 |
|---|---|---|---|
| 백업 저장소 이름 | leekc297/VibeCore 비공개 | 원칙 8 계정 leekc297, 결정 D1 폴더 이름과 같게 | VibeCore\.git\config origin url 1줄 변경 |
| NSCM 이력 이어 붙이기 | 안 함, 첫 커밋 메시지에 NSCM 해시 | 이력 다시 쓰기 금지 | VibeCore\.git 삭제 뒤 2절 다시 |

## 5. NSCM 쪽 이동 파일 삭제 커밋 영향

- move_list.csv 이동 2,148행, 110,329,768 byte. 2,148개 전부 NSCM git 추적 파일(git ls-files 대조, 12:17:43)
- 많은 폴더: tools/Harness 611, tools/VibeManager 458, tools/Analysis 266, tools/AsisFacts 220, Doc/_rules_v2 157, tools/packs 127, tools/E2E 110, tools/Role 74
- 실제 이동 뒤 다음 VM Source Backup 은 확인 없이 커밋함(quick.json:2998 "확인 없이 자동"). 커밋 1건에 삭제 2,148개가 들어감
- NSCM_NEW 이력에는 삭제 전 판이 남음. 되찾기 = `git -C NSCM show <삭제 전 커밋>:<경로>` 또는 그 커밋 checkout(읽기)
- 리허설은 %TEMP% 사본에서 하고 NSCM 작업 폴더 파일을 지우지 않으므로 리허설 동안 NSCM 삭제 커밋 0건이 기준
- 실제 이동(사용자 승인 뒤) 직전 Source Backup 을 1번 돌려 이동 전 판을 NSCM_NEW 에 올리는 순서를 권장. push 는 사용자 지시 때만

## 6. NSCM 원격, 자격 값 전후 비교

p12/git_same.md 와 같은 방식. 리허설 시작 직전과 끝난 뒤 2번 잼.

| 비교 값 | 방법 | 같음 판정 |
|---|---|---|
| .git/config sha256 | 파일 바이트 전체 SHA-256 | 같음. 다르면 다음 줄로 원인 확인 |
| gk- 줄 뺀 sha256 | `gk-` 로 시작하는 줄을 빼고 계산. gk- 줄은 VS Code Git 확장이 접근 시각을 적는 줄(p12/git_same.md 5절) | 같아야 함 |
| remote, credential, user 절 값 | 절별 키, 값 대조 | 차이 0 |
| ~/.gitconfig, nscm-be .git/config sha256 | 전체 SHA-256 | 같음 |
| logs/refs/remotes, logs/HEAD, FETCH_HEAD | 시작 시각 뒤 줄 수, 수정 시각 | 시작 뒤 0건 |
| project.json git 항목 | 키 정렬 JSON sha256(P2~P12 방법) | 같음 |

명령: `python -I %TEMP%\p9_gitplan\measure.py C:/Projects/NSCM <pre|post>`

반영 전 측정 2026-12-09 12:17:43

| 파일 | sha256 | 수정 시각 | gk- 줄 | gk- 줄 뺀 sha256 앞 16자리 |
|---|---|---|---|---|
| NSCM .git/config | 436f5c3e11da8afd9c5b77e7b67618ade84ff7df5fae1f132a25770b7f18b58f | 2026-12-09 12:12:05 | 2 | bcec0cfe9757b44c |
| nscm-fe .git/config | 874772fc2c43f1b7a1c338c46673aa362286bcedd294cf073c6bf86a01bc8701 | 2026-12-09 10:57:45 | 28 | b7d2744d8c22ee20 |

- p12 마지막 측정(10:02:56) 대비 NSCM a39037aed44af90c → 436f5c3e11da8afd, nscm-fe 015ad9e1a067be6e → 874772fc2c43f1b7. 수정 시각이 12:12:05, 10:57:45 로 바뀌었고 gk- 줄 수 2, 28 은 같음. 바뀐 줄 내용은 미확인(10:02 판 원문 없음). 리허설 비교는 리허설 직전 측정값을 기준으로 함

## 7. 되돌리기

- 이 문서: 파일 삭제
- 리허설 사본 VibeCore: 사본 폴더의 .git 삭제. NSCM 쪽 바뀐 값은 6절 비교로 확인

## 반영 뒤 재측정

- 2026-12-09 12:19:51 measure.py post. NSCM, nscm-fe .git/config sha256, 수정 시각, gk- 줄 수 12:17:43 와 같음
- 실제 리허설 전후 비교는 리허설 단계에서 6절 방법으로 다시 잼
- 원격 등록 뒤: `git -C VibeCore remote remove origin`. GitHub 저장소 삭제는 사용자

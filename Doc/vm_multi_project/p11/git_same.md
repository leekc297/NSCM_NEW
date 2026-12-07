# P11 Git 동작 차이 0

- 개선안 20261205162013_SELF, BATCH JOB B20261202_110738xxxxxxxxxx 항목 37
- 측정 시각: 반영 전 2026-12-05 20:01:38, 반영 뒤 시각은 끝 절
- 비교 기준: P7 반영 뒤 다시 잼 2026-12-05 13:15:52 값(p7/git_same.md 끝 절, %TEMP%\p7_outside\p7_outside_after.json)
- 대조 스크립트: %TEMP%\p11_outside\p11_outside.py(p7_outside.py 를 불러 시작 시각, 결과 폴더, 대상 개선안만 바꿈), p11_who.py. 저장소 밖에 두고 git 쓰기 명령 없음. git 설정은 .git/config, ~/.gitconfig 파일을 직접 읽음
- 결과: git 설정 값 차이 0건, project.json git 항목 sha256 P7 와 같음. P11 시작 16:11:24 뒤 커밋, push, fetch 0건

## 1. vibe/project.json git 항목

- sha256 계산: git 항목을 키 정렬 JSON(구분자 ',' ':', ensure_ascii False, UTF-8)으로 바꿔 계산. P2~P7 와 같은 방법
- 파일 수정 시각 2026-12-03 05:54:57. P11 시작 전이고 P11 개선안 changed_files 에 없음

| 시점 | sha256 |
|---|---|
| P7 반영 뒤 13:15:52 | d698f1c69556ae7c4f8581809293d2b46db18cbb0e2dcdecc702da1d98613ab9 |
| P11 반영 전 20:01:38 | d698f1c69556ae7c4f8581809293d2b46db18cbb0e2dcdecc702da1d98613ab9 |

## 2. git 설정 값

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
| SAMWON | remote.origin.url | https://github.com/leekc297/samwon_PartnerERP.git |
| SAMWON | credential.https://github.com.username | leekc297 |

- remote, credential, user 절 값 전체 비교(NSCM 4개, nscm-fe 6개, nscm-be 2개, ~/.gitconfig 3개, SAMWON 3개)에서 P7 반영 뒤 값과 다른 값 0건
- 계정 값: NSCM user.name gyucheollee297, ~/.gitconfig user.name gyucheollee297, credential 계정 gyucheol_lee@zionex.com. P7 와 같음
- project.json git 항목 값(backup leekc297 NSCM_NEW, download nscm-fe common)과 위 원격 값이 같음. project.json 은 값 옮겨 적기만 했고 git 명령을 바꾸지 않음(Git 계정 규칙 ③)
- SAMWON 에 vibe/project.json 없음. P11 은 SAMWON Git 작업을 하지 않음

## 3. push, fetch, 커밋 기록

| 저장소 | 시작 뒤 remotes 기록 | 시작 뒤 HEAD 기록 | FETCH_HEAD 수정 시각 |
|---|---|---|---|
| NSCM | 0건(2개 파일 중, 마지막 origin/main 2026-12-04 11:55:20) | 0건(36줄) | 2026-11-05 19:23:45 |
| nscm-fe | 0건(116개 파일 중, 마지막 common/main 2026-12-04 16:39:19) | 0건 | 2026-12-04 16:39:19 |
| nscm-be | 0건(6개 파일 중, 마지막 origin/dev 2026-07-29 13:08:56) | 0건(1줄) | 2026-11-24 14:57:28 |
| SAMWON | 0건(1개 파일, origin/HEAD 2026-12-02 09:25:35) | 0건(1줄, clone) | 없음 |

- NSCM origin/main 마지막 3줄 'update by push'(2026-12-02 11:08:44, 2026-12-03 09:53:21, 2026-12-04 11:55:20). P7 와 같음
- 시작 뒤 커밋 0건(git log --since 2026-12-05 16:11:24)
- P11 반영 세션 로그 45개 전체 Bash, PowerShell 명령에서 git add, commit, push, fetch, pull, reset, checkout, config 0건(개선안 39개, 없는 로그 0)
- 이번 반영에서 실행한 git 명령: status --porcelain, log --since. 쓰기 명령 0건

## 4. 설정 파일 SHA-256 앞 16자리

| 파일 | P7 반영 뒤 13:15:52 | P11 반영 전 20:01:38 | 값 차이 |
|---|---|---|---|
| NSCM .git/config | cb3f2d89028e42f4 | 6f67d61a99deed8a | 0 |
| nscm-fe .git/config | b033efba63c047ad | 51cc2e823cb07088 | 0 |
| nscm-be .git/config | 3892fb9a9a3fba75 | 3892fb9a9a3fba75 | 0 |
| ~/.gitconfig | 062f801b2fba660b | 062f801b2fba660b | 0 |
| SAMWON .git/config | 91b7a7e0ab13db9f | 91b7a7e0ab13db9f | 0 |
| vibe/project.json git 항목 | d698f1c69556ae7c | d698f1c69556ae7c | 같음 |

- NSCM .git/config 수정 시각 12:19:30 → 19:55:59. 바뀐 줄은 gk-last-accessed, gk-last-modified 2줄(2026-12-05T10:55:59.487Z = 한국 시각 19:55:59)
- nscm-fe .git/config 수정 시각 10:43:29 → 15:34:15. 바뀐 줄은 gk-last-accessed 1줄(2026-12-05T06:34:15.412Z = 한국 시각 15:34:15, P11 시작 전)
- gk- 줄 수 NSCM 2 → 2, nscm-fe 28 → 28. remote, credential, user 절 값 차이 0. gk- 키를 쓰는 프로그램은 미확인(P7 와 같음)
- nscm-be, ~/.gitconfig, SAMWON 수정 시각 P7 와 같음(2026-11-12 10:37:56, 2026-11-05 15:59:39, 2026-12-02 09:26:18)

## 반영 뒤 재측정

- 2026-12-05 20:03:43 재실행. 결과 %TEMP%\p11_outside\p11_outside_after.json, 비교 출력 after_who.log

| 파일 | P11 반영 뒤 20:03:43 | 값 차이 |
|---|---|---|
| NSCM .git/config | 6f67d61a99deed8a | 0 |
| nscm-fe .git/config | 51cc2e823cb07088 | 0 |
| nscm-be .git/config | 3892fb9a9a3fba75 | 0 |
| ~/.gitconfig | 062f801b2fba660b | 0 |
| SAMWON .git/config | 91b7a7e0ab13db9f | 0 |
| vibe/project.json git 항목 | d698f1c69556ae7c | 같음 |

- 설정 파일 5개 sha256, 수정 시각 반영 전 20:01:38 와 같음
- remotes, HEAD, FETCH_HEAD 기록 반영 전과 같음(시작 뒤 NSCM, nscm-fe, nscm-be, SAMWON 0건). 시작 뒤 커밋 0건
- 반영 전후 git 원격, 계정, pushurl 값 차이 0건

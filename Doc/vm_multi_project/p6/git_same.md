# P6 Git 동작 차이 0

- 개선안 20261204194559_SELF, BATCH JOB B20261202_110738xxxxx 항목 32
- 측정 시각: 반영 전 2026-12-04 22:18:25, 반영 뒤 시각은 끝 절
- 비교 기준: P5 반영 뒤 2026-12-04 12:09:16 값(p5/git_same.md 반영 뒤 재측정 절, %TEMP%\p5_outside\p5_outside_after.json)
- 대조 스크립트: %TEMP%\p6_outside\p6_outside.py, p6_gitcmp.py(저장소 밖, git 쓰기 명령 없음). git 설정은 .git/config, ~/.gitconfig 파일을 직접 읽음
- 결과: git 설정 값 차이 0, project.json git 항목 sha256 P5 와 같음. P6 반영 세션의 push, fetch, 커밋 0. 시작 19:36:53 뒤 커밋, push 0건

## 1. vibe/project.json git 항목

- sha256 계산: git 항목을 키 정렬 JSON(구분자 ',' ':', ensure_ascii False, UTF-8)으로 바꿔 계산. P2~P5 와 같은 방법
- 파일 수정 시각 2026-12-03 05:54:57. P6 시작 전이고 P6 개선안 changed_files 에 없음

| 시점 | sha256 |
|---|---|
| P5 반영 뒤 12:09:16 | d698f1c69556ae7c4f8581809293d2b46db18cbb0e2dcdecc702da1d98613ab9 |
| P6 반영 전 22:18:25 | d698f1c69556ae7c4f8581809293d2b46db18cbb0e2dcdecc702da1d98613ab9 |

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

- 값 8건 p5/git_same.md 2절과 같음
- remote, credential, user 절 값 전체 비교(NSCM 4개, nscm-fe 6개, nscm-be 2개, ~/.gitconfig 3개)에서 P5 반영 뒤 값과 다른 값 0건

## 3. push, fetch, 커밋 기록

| 저장소 | 시작 뒤 remotes 기록 | 시작 뒤 HEAD 기록 |
|---|---|---|
| NSCM | 0건(2개 파일 중, 마지막 origin/main 2026-12-04 11:55:20) | 0건 |
| nscm-fe | 0건(116개 파일 중, 마지막 common/main 2026-12-04 16:39:19) | 0건 |
| nscm-be | 0건(6개 파일 중, 마지막 origin/dev 2026-07-29 13:08:56) | 0건 |

- nscm-fe common/main 기록 시각이 P5 반영 뒤 2026-12-03 21:29:12 에서 2026-12-04 16:39:19 로 바뀜. P6 시작 19:36:53 전이라 P6 변경 아님. 쓴 작업 미확인
- NSCM origin/main 마지막 3줄은 'update by push'(2026-12-02 11:08:44, 2026-12-03 09:53:21, 2026-12-04 11:55:20). P5 반영 뒤와 같음
- P6 반영 세션 로그 34개 Bash, PowerShell 명령에서 git add, commit, push, fetch, pull, reset, checkout, config 0건(changed_outside.md 개선안별 표 아래 줄)
- 이번 반영에서 실행한 git 명령: status --porcelain, log --since, check-ignore. 쓰기 명령 0건

## 4. 설정 파일 SHA-256 앞 16자리

| 파일 | P5 반영 뒤 12:09:16 | P6 반영 전 22:18:25 | 값 차이 |
|---|---|---|---|
| NSCM .git/config | f9d38b3cda7a6db6 | 24d69db0f6b9d839 | 0 |
| nscm-fe .git/config | 97e2e8e2d39e2776 | 577eee759518ae20 | 0 |
| nscm-be .git/config | 3892fb9a9a3fba75 | 3892fb9a9a3fba75 | 0 |
| ~/.gitconfig | 062f801b2fba660b | 062f801b2fba660b | 0 |
| vibe/project.json git 항목 | d698f1c69556ae7c | d698f1c69556ae7c | 같음 |

- NSCM .git/config 수정 시각 22:15:10. 바뀐 줄은 gk-last-accessed, gk-last-modified 2줄(2026-12-04T13:15:10.024Z = 한국 시각 22:15:10)
- nscm-fe .git/config 수정 시각 18:32:12(P6 시작 전). 바뀐 줄은 gk-last-accessed 1줄(2026-12-04T09:32:12.137Z = 한국 시각 18:32:12)
- gk- 줄 수 NSCM 2 → 2, nscm-fe 28 → 28. remote, credential, user 절 값은 위 비교에서 차이 0. gk- 키를 쓰는 프로그램은 미확인
- nscm-be, ~/.gitconfig 수정 시각 P5 와 같음(2026-11-12 10:37:56, 2026-11-05 15:59:39)

## 반영 뒤 재측정

- 2026-12-04 22:20:38 재실행. 결과 %TEMP%\p6_outside\p6_outside_after.json

| 파일 | P6 반영 뒤 22:20:38 | 값 차이 |
|---|---|---|
| NSCM .git/config | 24d69db0f6b9d839 | 0 |
| nscm-fe .git/config | 577eee759518ae20 | 0 |
| nscm-be .git/config | 3892fb9a9a3fba75 | 0 |
| ~/.gitconfig | 062f801b2fba660b | 0 |
| vibe/project.json git 항목 | d698f1c69556ae7c | 같음 |

- 설정 파일 4개 sha256, 수정 시각 반영 전 22:18:25 와 같음
- remotes, HEAD 기록 반영 전과 같음(시작 뒤 NSCM, nscm-fe, nscm-be 0건). project.json 수정 시각 2026-12-03 05:54:57
- 반영 전후 git 설정 값 차이 0

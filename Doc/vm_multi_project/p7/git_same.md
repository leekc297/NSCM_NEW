# P7 Git 동작 차이 0

- 개선안 20261204230940_SELF, BATCH JOB B20261202_110738xxxxxx 항목 23
- 측정 시각: 반영 전 2026-12-05 13:12:06, 반영 뒤 시각은 끝 절
- 비교 기준: P6 GATE 판정 전 다시 잼 2026-12-04 22:56:06 값(p6/changed_outside.md 끝 절, %TEMP%\p6_gate_rejudge\p6_outside_rejudge.json)
- 대조 스크립트: %TEMP%\p7_outside\p7_outside.py, p7_gitcmp.py(저장소 밖, git 쓰기 명령 없음). git 설정은 .git/config, ~/.gitconfig 파일을 직접 읽음
- 결과: git 설정 값 차이 0, project.json git 항목 sha256 P6 와 같음. P7 반영 세션의 push, fetch, 커밋 0. 시작 23:03:12 뒤 커밋, push 0건

## 1. vibe/project.json git 항목

- sha256 계산: git 항목을 키 정렬 JSON(구분자 ',' ':', ensure_ascii False, UTF-8)으로 바꿔 계산. P2~P6 와 같은 방법
- 파일 수정 시각 2026-12-03 05:54:57. P7 시작 전이고 P7 개선안 changed_files 에 없음

| 시점 | sha256 |
|---|---|
| P6 다시 잼 22:56:06 | d698f1c69556ae7c4f8581809293d2b46db18cbb0e2dcdecc702da1d98613ab9 |
| P7 반영 전 13:12:06 | d698f1c69556ae7c4f8581809293d2b46db18cbb0e2dcdecc702da1d98613ab9 |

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

- 값 8건 p6/git_same.md 2절과 같음
- remote, credential, user 절 값 전체 비교(NSCM 4개, nscm-fe 6개, nscm-be 2개, ~/.gitconfig 3개)에서 P6 다시 잼 값과 다른 값 0건

### SAMWON 저장소(C:/Projects/SAMWON_PartnerERP)

- P7 에서 처음 기록함. P6 이전 기록 없음
- .git/config 값 3건: remote.origin.url https://github.com/leekc297/samwon_PartnerERP.git, remote.origin.fetch, credential.https://github.com.username leekc297
- .git/config 수정 시각 2026-12-02 09:26:18(clone 직후, P7 시작 전)
- SAMWON 에 vibe/project.json, .vibe/project.json 없음. 프로젝트 Git 설정이 없어 P7 은 SAMWON Git 작업을 하지 않음(Git 계정 규칙 ②)
- 추적 파일 무변경은 항목 21 결과 source_untouched.json(12:43:24)

## 3. push, fetch, 커밋 기록

| 저장소 | 시작 뒤 remotes 기록 | 시작 뒤 HEAD 기록 | FETCH_HEAD 수정 시각 |
|---|---|---|---|
| NSCM | 0건(2개 파일 중, 마지막 origin/main 2026-12-04 11:55:20) | 0건 | 2026-11-05 19:23:45 |
| nscm-fe | 0건(116개 파일 중, 마지막 common/main 2026-12-04 16:39:19) | 0건 | 2026-12-04 16:39:19 |
| nscm-be | 0건(6개 파일 중, 마지막 origin/dev 2026-07-29 13:08:56) | 0건 | 2026-11-24 14:57:28 |
| SAMWON | 0건(1개 파일, origin/HEAD 2026-12-02 09:25:35) | 0건(HEAD 기록 1줄, clone) | 없음 |

- NSCM origin/main 마지막 3줄 'update by push'(2026-12-02 11:08:44, 2026-12-03 09:53:21, 2026-12-04 11:55:20). P6 다시 잼과 같음
- FETCH_HEAD 수정 시각 4개 저장소 P7 시작 23:03:12 전
- P7 반영 세션 로그 전체 Bash, PowerShell 명령에서 git add, commit, push, fetch, pull, reset, checkout, config 0건(changed_outside.md 개선안별 표 아래 줄)
- 이번 반영에서 실행한 git 명령: status --porcelain, log --since, show --name-only, check-ignore. 쓰기 명령 0건

## 4. 설정 파일 SHA-256 앞 16자리

| 파일 | P6 다시 잼 22:56:06 | P7 반영 전 13:12:06 | 값 차이 |
|---|---|---|---|
| NSCM .git/config | 07fecb0bbd915c90 | cb3f2d89028e42f4 | 0 |
| nscm-fe .git/config | 577eee759518ae20 | b033efba63c047ad | 0 |
| nscm-be .git/config | 3892fb9a9a3fba75 | 3892fb9a9a3fba75 | 0 |
| ~/.gitconfig | 062f801b2fba660b | 062f801b2fba660b | 0 |
| SAMWON .git/config | 기록 없음 | 91b7a7e0ab13db9f | 비교 없음 |
| vibe/project.json git 항목 | d698f1c69556ae7c | d698f1c69556ae7c | 같음 |

- NSCM .git/config 수정 시각 12:19:30. 바뀐 줄은 gk-last-accessed, gk-last-modified 2줄(2026-12-05T03:19:30.567Z = 한국 시각 12:19:30)
- nscm-fe .git/config 수정 시각 10:43:29. 바뀐 줄은 gk-last-accessed 1줄(2026-12-05T01:43:29.373Z = 한국 시각 10:43:29)
- gk- 줄 수 NSCM 2 → 2, nscm-fe 28 → 28. remote, credential, user 절 값은 위 비교에서 차이 0. gk- 키를 쓰는 프로그램은 미확인
- nscm-be, ~/.gitconfig 수정 시각 P6 와 같음(2026-11-12 10:37:56, 2026-11-05 15:59:39)

## 반영 뒤 재측정

- 2026-12-05 13:14:57 재실행. 결과 %TEMP%\p7_outside\p7_outside_after.json

| 파일 | P7 반영 뒤 13:14:57 | 값 차이 |
|---|---|---|
| NSCM .git/config | cb3f2d89028e42f4 | 0 |
| nscm-fe .git/config | b033efba63c047ad | 0 |
| nscm-be .git/config | 3892fb9a9a3fba75 | 0 |
| ~/.gitconfig | 062f801b2fba660b | 0 |
| SAMWON .git/config | 91b7a7e0ab13db9f | 0 |
| vibe/project.json git 항목 | d698f1c69556ae7c | 같음 |

- 설정 파일 5개 sha256, 수정 시각 반영 전 13:12:06 와 같음
- remotes, HEAD, FETCH_HEAD 기록 반영 전과 같음(시작 뒤 NSCM, nscm-fe, nscm-be, SAMWON 0건). 시작 뒤 커밋 0건
- 반영 전후 git 설정 값 차이 0

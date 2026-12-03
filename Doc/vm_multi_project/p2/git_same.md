# P2 게이트 Git 동작 차이 0

- 개선안 20261202194314_SELF, BATCH JOB B20261202_110738x 항목 16(20261202171759_SELF 대체)
- 측정 시각: 반영 전 2026-12-02 19:46:32, 반영 뒤 시각은 4절 표
- 대조 스크립트: %TEMP%\p2_outside\p2_outside.py(저장소 밖, git 쓰기 명령 없음)
- git 설정 값은 P1 과 같이 .git/config, ~/.gitconfig 파일을 직접 읽음
- 결과: 원격 url, pushurl 변경 0, 전역 git 설정 변경 0, push 0, fetch 0, project.json git 항목 sha256 반영 전후 같음

## 1. vibe/project.json git 항목

- 파일 수정 시각 2026-12-02 13:42:51 = P1 작성 시각(p1/changed_outside.md). P2 에서 고친 적 없음
- sha256 계산: git 항목을 키 정렬 JSON(구분자 ',' ':', ensure_ascii False, UTF-8)으로 바꿔 계산
- P1 문서(p1/git_same.md, p1/changed_outside.md)에 git 항목 sha256 기록이 없음. P1 값과 sha256 대조는 하지 않음
- 참고 대조: P1 git_same.md 1절 표 값 19건과 키별 비교 불일치 0(19:46:32)

| 시점 | sha256 |
|---|---|
| 반영 전 19:46:32 | d698f1c69556ae7c4f8581809293d2b46db18cbb0e2dcdecc702da1d98613ab9 |
| 반영 뒤 19:47:56 | d698f1c69556ae7c4f8581809293d2b46db18cbb0e2dcdecc702da1d98613ab9 |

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

- 값 8건 P1 git_same.md 3절과 같음

## 3. push, fetch 기록

- .git/logs/refs/remotes 아래 17:11:36 이후 수정 파일 0건(NSCM, nscm-fe, nscm-be)
- 마지막 기록: NSCM origin/main 11:08:44(BACKUP_20261202_110808), nscm-fe common/main 14:00:17, nscm-be origin/dev 2026-07-29 13:08:56
- P2 기간 push 0건, fetch 0건. 이번 반영에서 실행한 git 쓰기 명령 0건

## 4. 설정 파일 SHA-256 앞 16자리와 project.json 전후

| 파일 | P1 14:39:20 | P2 반영 전 19:46:32 | P2 반영 뒤 19:47:56 |
|---|---|---|---|
| NSCM .git/config | a2e991d2dd699f55 | 4d480c47f862d1bc | 4d480c47f862d1bc |
| nscm-fe .git/config | f2a94c3b28a79dde | 303664ce031ffa65 | 303664ce031ffa65 |
| nscm-be .git/config | 3892fb9a9a3fba75 | 3892fb9a9a3fba75 | 3892fb9a9a3fba75 |
| ~/.gitconfig | 062f801b2fba660b | 062f801b2fba660b | 062f801b2fba660b |
| vibe/project.json git 항목 sha256 앞 16자리 | 기록 없음 | d698f1c69556ae7c | d698f1c69556ae7c |

- 반영 뒤 19:47:56 재실행: 원격 url, pushurl 값 2절과 같음, remotes 기록 17:11:36 이후 수정 0건

- NSCM .git/config 수정 시각 19:41:25. branch "main" 의 gk-last-accessed, gk-last-modified = 2026-12-02T10:41:25.460Z(한국 시각 19:41:25)와 같음
- nscm-fe .git/config 수정 시각 19:30:21. 96줄 gk-last-accessed = 2026-12-02T10:30:21.055Z(한국 시각 19:30:21)와 같음
- P1 대비 해시 차이는 branch 절 gk- 키 기록 시각. remote 절 url, pushurl 값은 2절과 같음. gk- 키를 쓰는 프로그램은 미확인

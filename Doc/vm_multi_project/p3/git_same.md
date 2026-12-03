# P3 게이트 Git 동작 차이 0

- 개선안 20261202231605_SELF, BATCH JOB B20261202_110738xx 항목 26
- 측정 시각: 반영 전 2026-12-02 23:22:22, 반영 뒤 시각은 4절 표
- 대조 스크립트: %TEMP%\p3_outside\p3_outside.py(저장소 밖, git 쓰기 명령 없음)
- git 설정 값은 P1, P2 와 같이 .git/config, ~/.gitconfig 파일을 직접 읽음
- 결과: 원격 url, pushurl 변경 0, 전역 git 설정 변경 0, push 0, fetch 0, project.json git 항목 sha256 P2 와 같음

## 1. vibe/project.json git 항목

- 파일 수정 시각 2026-12-02 13:42:51 = P1 작성 시각. P3 에서 고친 적 없음
- sha256 계산: git 항목을 키 정렬 JSON(구분자 ',' ':', ensure_ascii False, UTF-8)으로 바꿔 계산. P2 git_same.md 와 같은 방법

| 시점 | sha256 |
|---|---|
| P2 반영 뒤 19:47:56 | d698f1c69556ae7c4f8581809293d2b46db18cbb0e2dcdecc702da1d98613ab9 |
| P3 반영 전 23:22:22 | d698f1c69556ae7c4f8581809293d2b46db18cbb0e2dcdecc702da1d98613ab9 |

- P2 에서 P1 표 값 19건과 불일치 0 을 확인한 값과 sha256 이 같음. 반영 뒤 값은 4절 표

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

- 값 8건 P2 git_same.md 2절과 같음

## 3. push, fetch 기록

- .git/logs/refs/remotes 아래 20:36:57 이후 수정 파일 0건(NSCM 2개, nscm-fe 116개, nscm-be 6개 파일 중)
- 마지막 기록: NSCM origin/main 11:08:44, nscm-fe common/main 14:00:17, nscm-be origin/dev 2026-07-29 13:08:56. P2 기록과 같음
- P3 기간 push 0건, fetch 0건. 이번 반영에서 실행한 git 쓰기 명령 0건

## 4. 설정 파일 SHA-256 앞 16자리와 project.json 전후

| 파일 | P2 반영 뒤 19:47:56 | 2차 시도 23:13:19 | P3 반영 전 23:22:22 | P3 반영 뒤 23:23:26 |
|---|---|---|---|---|
| NSCM .git/config | 4d480c47f862d1bc | 9e88c6a4d0cf6747 | 08ea8fb9e81d8b99 | 08ea8fb9e81d8b99 |
| nscm-fe .git/config | 303664ce031ffa65 | 30a7c19101d6d8e9 | 30a7c19101d6d8e9 | 30a7c19101d6d8e9 |
| nscm-be .git/config | 3892fb9a9a3fba75 | 3892fb9a9a3fba75 | 3892fb9a9a3fba75 | 3892fb9a9a3fba75 |
| ~/.gitconfig | 062f801b2fba660b | 062f801b2fba660b | 062f801b2fba660b | 062f801b2fba660b |
| vibe/project.json git 항목 sha256 앞 16자리 | d698f1c69556ae7c | d698f1c69556ae7c | d698f1c69556ae7c | d698f1c69556ae7c |

- NSCM .git/config 수정 시각 23:18:04. branch "main" 의 gk-last-accessed, gk-last-modified = 2026-12-02T14:18:03.815Z(한국 시각 23:18:03), 수정 시각과 1초 차이
- 2차 시도 값 9e88c6a4d0cf6747 은 23:05:12 수정본 값. 23:13:19 와 23:22:22 사이 해시 차이는 gk- 키 기록 시각 변경과 겹침. remote 절 url, pushurl 값은 2절과 같음
- nscm-fe .git/config 수정 시각 21:07:55. 96줄 gk-last-accessed = 2026-12-02T12:07:55.372Z(한국 시각 21:07:55)
- P2 시점과 23:13:19 시점 파일 사본이 없어 줄 단위 비교는 미측정. gk- 키를 쓰는 프로그램은 미확인

## 반영 뒤 재측정

- 23:23:26 재실행(4절 P3 반영 뒤 열): 설정 파일 4개 해시와 수정 시각 반영 전과 같음, 원격 url, pushurl 값 2절과 같음, remotes 기록 20:36:57 이후 수정 0건, project.json 수정 시각 13:42:51
- 반영 전후 git 설정 차이 0

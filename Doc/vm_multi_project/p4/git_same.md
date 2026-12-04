# P4 Git 동작 차이 0

- 개선안 20261202234733_SELF_2, BATCH JOB B20261202_110738xxx 항목 25(요청 번호 29)
- 측정 시각: 반영 전 2026-12-03 03:57:41, 반영 뒤 시각은 4절 표
- 비교 기준: P3 반영 뒤 2026-12-02 23:23:26 값(p3/git_same.md). BATCH 시작 23:41:06 시점 사본은 없음
- 대조 스크립트: %TEMP%\p4_outside\p4_outside.py(저장소 밖, git 쓰기 명령 없음). git 설정은 .git/config, ~/.gitconfig 파일을 직접 읽음
- 결과: 원격 url, pushurl 변경 0, 전역 git 설정 변경 0, push 0, fetch 0, 커밋 0, project.json git 항목 sha256 P3 와 같음

## 1. vibe/project.json git 항목

- 파일 수정 시각 2026-12-02 13:42:51 = P1 작성 시각. P4 에서 고친 적 없음
- sha256 계산: git 항목을 키 정렬 JSON(구분자 ',' ':', ensure_ascii False, UTF-8)으로 바꿔 계산. P2, P3 와 같은 방법

| 시점 | sha256 |
|---|---|
| P3 반영 뒤 23:23:26 | d698f1c69556ae7c4f8581809293d2b46db18cbb0e2dcdecc702da1d98613ab9 |
| P4 반영 전 03:57:41 | d698f1c69556ae7c4f8581809293d2b46db18cbb0e2dcdecc702da1d98613ab9 |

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

- 값 8건 p3/git_same.md 2절과 같음
- NSCM .git/config [user] 절 name, email 값은 ~/.gitconfig [user] 값과 같음. P1~P3 git_same.md 에 [user] 절 기록이 없어 P3 시점 유무는 미확인. 커밋 작성자 값은 전역 값과 같아 바뀌지 않음

## 3. push, fetch, 커밋 기록

- .git/logs/refs/remotes 아래 23:41:06 이후 수정 파일 0건(NSCM 2개, nscm-fe 116개, nscm-be 6개 파일 중)
- 마지막 기록: NSCM origin/main 11:08:44, nscm-fe common/main 14:00:17, nscm-be origin/dev 2026-07-29 13:08:56. P3 기록과 같음
- NSCM 마지막 커밋 6a9a2775f 2026-12-02 11:08:32(BACKUP_20261202_110808). P4 기간 커밋 0건
- P4 기간 push 0건, fetch 0건. 이번 반영에서 실행한 git 쓰기 명령 0건

## 4. 설정 파일 SHA-256 앞 16자리와 project.json 전후

| 파일 | P3 반영 뒤 23:23:26 | P4 반영 전 03:57:41 | P4 반영 뒤 |
|---|---|---|---|
| NSCM .git/config | 08ea8fb9e81d8b99 | 1c19e0504f7f16ed | 반영 뒤 재측정 절 |
| nscm-fe .git/config | 30a7c19101d6d8e9 | 30a7c19101d6d8e9 | 반영 뒤 재측정 절 |
| nscm-be .git/config | 3892fb9a9a3fba75 | 3892fb9a9a3fba75 | 반영 뒤 재측정 절 |
| ~/.gitconfig | 062f801b2fba660b | 062f801b2fba660b | 반영 뒤 재측정 절 |
| vibe/project.json git 항목 sha256 앞 16자리 | d698f1c69556ae7c | d698f1c69556ae7c | 반영 뒤 재측정 절 |

- NSCM .git/config 수정 시각 03:49:35. branch "main" 의 gk-last-accessed, gk-last-modified = 2026-12-02T18:49:34.985Z(한국 시각 03:49:34), 수정 시각과 1초 차이
- 해시 차이는 gk- 키 기록 시각 변경과 겹침. remote 절 url, fetch 값은 2절과 같음. P3 시점 파일 사본이 없어 줄 단위 비교는 미측정. gk- 키를 쓰는 프로그램은 미확인
- nscm-fe, nscm-be, ~/.gitconfig 수정 시각 P3 와 같음(21:07:55, 2026-11-12 10:37:56, 2026-11-05 15:59:39)

## 반영 뒤 재측정

- 2026-12-03 03:59:07 재실행. 결과 p4_outside_after.json

| 파일 | P4 반영 뒤 03:59:07 |
|---|---|
| NSCM .git/config | c4e074244d29b0d0 |
| nscm-fe .git/config | 30a7c19101d6d8e9 |
| nscm-be .git/config | 3892fb9a9a3fba75 |
| ~/.gitconfig | 062f801b2fba660b |
| vibe/project.json git 항목 sha256 앞 16자리 | d698f1c69556ae7c |

- NSCM .git/config 수정 시각 03:58:51, gk-last-accessed, gk-last-modified = 2026-12-02T18:58:51.023Z(한국 시각 03:58:51). 이번 반영은 git 명령 쓰기 0건이고 해시 차이는 gk- 키 기록 시각 변경과 겹침
- remote 절, [user] 절 값 반영 전과 같음. nscm-fe, nscm-be, ~/.gitconfig 해시와 수정 시각 반영 전과 같음
- remotes 기록 23:41:06 이후 수정 0건, project.json 수정 시각 13:42:51
- 반영 전후 git 설정 값 차이 0

## 다시 판정 재측정

- 2026-12-04 07:44:14 재실행. 결과 %TEMP%\p4_outside\p4_outside_regate.json(개선안 20261204035313_SELF)

| 파일 | 07:44:14 sha256 앞 16자리 | 값 차이 |
|---|---|---|
| NSCM .git/config | cadc8d07273019e9 | 0 |
| nscm-fe .git/config | 84083ff4a1749944 | 0 |
| nscm-be .git/config | 3892fb9a9a3fba75 | 0 |
| ~/.gitconfig | 062f801b2fba660b | 0 |
| vibe/project.json git 항목 | d698f1c69556ae7c | 같음 |

- NSCM, nscm-fe 해시 차이는 gk-last-accessed, gk-last-modified 시각 줄 변경과 겹침. remote 절, [user] 절 값 03:59:07 측정과 같음
- remotes 기록: NSCM origin/main 2026-12-03 09:53:21(백업 커밋 BACKUP_20261203_095148), nscm-fe common/main 2026-12-03 21:29:12. P4 스크립트 git 쓰기 명령 0

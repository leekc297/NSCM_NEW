# P12 Git 동작 차이 0

- 개선안 20261208230537_SELF, BATCH JOB B20261202_110738xxxxxxxxxxx 항목 42
- 측정 시각: 반영 전 2026-12-09 03:52:13, 반영 뒤 시각은 끝 절
- 비교 기준: P11 GATE 판정 재측정 2026-12-05 20:43:45 값(%TEMP%\p11_outside\p11_outside_gp.json)
- 대조 스크립트: %TEMP%\p12_outside\p12_outside.py(p7_outside.py 를 불러 시작 시각, 결과 폴더, 대상 개선안만 바꿈), p12_who.py. 저장소 밖에 두고 git 쓰기 명령 없음. git 설정은 .git/config, ~/.gitconfig 파일을 직접 읽음
- 결과: git 설정 값 차이 0건, project.json git 항목 sha256 P11 와 같음. P12 시작 23:00:09 뒤 커밋, push, fetch 0건. 시험 프로젝트 2개 Git 저장소 0개

## 1. vibe/project.json git 항목

- sha256 계산: git 항목을 키 정렬 JSON(구분자 ',' ':', ensure_ascii False, UTF-8)으로 바꿔 계산. P2~P11 와 같은 방법
- 파일 수정 시각 2026-12-03 05:54:57. P12 시작 전이고 P12 개선안 changed_files 에 없음

| 시점 | sha256 |
|---|---|
| P11 GATE 판정 20:43:45 | d698f1c69556ae7c4f8581809293d2b46db18cbb0e2dcdecc702da1d98613ab9 |
| P12 반영 전 03:52:13 | d698f1c69556ae7c4f8581809293d2b46db18cbb0e2dcdecc702da1d98613ab9 |

## 2. git 설정 값

- remote, credential, user 절 값 전체 비교(NSCM 4개, nscm-fe 6개, nscm-be 2개, ~/.gitconfig 3개, SAMWON 3개)에서 P11 값과 다른 값 0건
- 원격 값은 p11/git_same.md 2절 표와 같음. NSCM origin leekc297/NSCM_NEW, nscm-fe common pushurl no_push, SAMWON origin leekc297/samwon_PartnerERP
- project.json git 항목 값(backup leekc297 NSCM_NEW, download nscm-fe common)은 바뀌지 않음. P12 는 git 명령을 바꾸지 않음(Git 계정 규칙 ③)
- SAMWON 에 vibe/project.json 없음. P12 는 SAMWON Git 작업을 하지 않음

## 3. 시험 프로젝트

| 폴더 | 있음 | .git 폴더 | project.json git |
|---|---|---|---|
| %TEMP%\vm_p12_mes_s | 있음(수정 2026-12-09 03:17:02) | 0개 | remote '', branch '' |
| %TEMP%\vm_p12_mes_l | 있음(수정 2026-12-09 03:17:06) | 0개 | remote '', branch '' |

- 폴더 전체(node_modules 제외)에서 .git 폴더 0개. 원격이 비어 있어 VM 이 push, fetch 대상으로 고를 저장소 없음
- 두 폴더는 p12/flow_test.py 가 만든 시험 프로젝트(결정 L3)

## 4. push, fetch, 커밋 기록

| 저장소 | 시작 뒤 remotes 기록 | 시작 뒤 HEAD 기록 | FETCH_HEAD 수정 시각 |
|---|---|---|---|
| NSCM | 0건(2개 파일 중, 마지막 origin/main 2026-12-08 15:21:13) | 0건(38줄) | 2026-11-05 19:23:45 |
| nscm-fe | 0건(116개 파일 중, 마지막 common/main 2026-12-08 16:23:41) | 0건 | 2026-12-08 16:25:23 |
| nscm-be | 0건(6개 파일 중, 마지막 origin/dev 2026-07-29 13:08:56) | 0건(1줄) | 2026-11-24 14:57:28 |
| SAMWON | 0건(1개 파일, origin/HEAD 2026-12-02 09:25:35) | 0건(1줄, clone) | 없음 |

- NSCM origin/main 마지막 3줄 'update by push'(2026-12-04 11:55:20, 2026-12-07 10:04:37, 2026-12-08 15:21:13). P11 뒤 2줄은 BACKUP 커밋 push(d7e728537, 94402ce51)이고 P12 시작 전
- nscm-fe common/main 16:23:41, FETCH_HEAD 16:25:23 은 P12 시작 전
- 시작 뒤 커밋 0건(git log --since 2026-12-08 23:00:09)
- P12 반영 세션 로그 56개 전체 Bash, PowerShell 명령에서 git add, commit, push, fetch, pull, reset, checkout, config 0건(개선안 46개, 없는 로그 0)
- 이번 반영에서 실행한 git 명령: status --porcelain, log --since, show --name-only, check-ignore. 쓰기 명령 0건

## 5. 설정 파일 SHA-256 앞 16자리

| 파일 | P11 20:43:45 | P12 반영 전 03:52:13 | 값 차이 |
|---|---|---|---|
| NSCM .git/config | 6f67d61a99deed8a | 596d105473537f08 | 0 |
| nscm-fe .git/config | 51cc2e823cb07088 | e466399da8247903 | 0 |
| nscm-be .git/config | 3892fb9a9a3fba75 | 3892fb9a9a3fba75 | 0 |
| ~/.gitconfig | 062f801b2fba660b | 062f801b2fba660b | 0 |
| SAMWON .git/config | 91b7a7e0ab13db9f | 91b7a7e0ab13db9f | 0 |
| vibe/project.json git 항목 | d698f1c69556ae7c | d698f1c69556ae7c | 같음 |

- NSCM .git/config 수정 시각 2026-12-05 19:55:59 → 2026-12-09 03:37:26. 바뀐 줄은 gk-last-accessed, gk-last-modified 2줄(2026-12-08T18:37:26.070Z = 한국 시각 03:37:26)
- nscm-fe .git/config 수정 시각 2026-12-05 15:34:15 → 2026-12-08 23:40:36. 바뀐 줄은 gk-last-accessed(14:40:35Z = 23:40:35), gk-last-modified(08:19:46Z = 17:19:46) 2줄
- gk- 줄 수 NSCM 2 → 2, nscm-fe 28 → 28. remote, credential, user 절 값 차이 0. gk- 키를 쓰는 프로그램은 미확인(P7, P11 와 같음)
- nscm-be, ~/.gitconfig, SAMWON 수정 시각 P11 와 같음(2026-11-12 10:37:56, 2026-11-05 15:59:39, 2026-12-02 09:26:18)

## 반영 뒤 재측정

- 2026-12-09 03:54:32 재실행. 결과 %TEMP%\p12_outside\p12_outside_after.json
- 설정 파일 5개 sha256, 수정 시각, project.json git 항목 sha256 반영 전 03:52:13 와 같음
- remotes, HEAD, FETCH_HEAD 기록 반영 전과 같음(시작 뒤 NSCM, nscm-fe, nscm-be, SAMWON 0건). 시작 뒤 커밋 0건
- 시험 프로젝트 2개 .git 폴더 0개, project.json git remote '' 그대로
- 반영 전후 git 원격, 계정, pushurl 값 차이 0건

## GATE 판정 전 다시 잼

- 개선안 20261209080106_SELF, BATCH JOB B20261202_110738xxxxxxxxxxxg2 항목 7. 측정 2026-12-09 08:30:20, 5.6초
- 대조 스크립트 %TEMP%\p12_outside\p12_outside.py r3(읽기만). 결과 p12_outside_r3.json. 03:54:32 결과 p12_outside_after.json 과 대조

| 파일 | 03:54:32 | 08:30:20 | 수정 시각 | 값 차이 |
|---|---|---|---|---|
| NSCM .git/config | 596d105473537f08 | a39037aed44af90c | 03:37:26 → 08:06:18 | 0 |
| nscm-fe .git/config | e466399da8247903 | 015ad9e1a067be6e | 2026-12-08 23:40:36 → 2026-12-09 07:51:19 | 0 |
| nscm-be .git/config | 3892fb9a9a3fba75 | 3892fb9a9a3fba75 | 2026-11-12 10:37:56 | 0 |
| ~/.gitconfig | 062f801b2fba660b | 062f801b2fba660b | 2026-11-05 15:59:39 | 0 |
| SAMWON .git/config | 91b7a7e0ab13db9f | 91b7a7e0ab13db9f | 2026-12-02 09:26:18 | 0 |
| vibe/project.json git 항목 | d698f1c69556ae7c | d698f1c69556ae7c | 2026-12-03 05:54:57 | 같음 |

- NSCM 바뀐 줄은 gk-last-accessed, gk-last-modified 2줄(2026-12-08T23:06:18.105Z = 08:06:18). gk- 줄 수 2 → 2
- nscm-fe 바뀐 줄은 gk-last-accessed 1줄(2026-12-08T22:51:19.091Z = 07:51:19). gk- 줄 수 28 → 28
- remote, credential, user 절 값 5개 파일 03:54:32 와 같음

| 저장소 | 시작 뒤 remotes 기록 | 시작 뒤 HEAD 기록 | FETCH_HEAD 수정 시각 |
|---|---|---|---|
| NSCM | 0건(2개 파일, 마지막 origin/main 2026-12-08 15:21:13) | 0건(38줄) | 2026-11-05 19:23:45 |
| nscm-fe | 0건(116개 파일, 마지막 common/main 2026-12-08 16:23:41) | 0건 | 2026-12-08 16:25:23 |
| nscm-be | 0건(6개 파일) | 0건(1줄) | 2026-11-24 14:57:28 |
| SAMWON | 0건(1개 파일) | 0건(1줄) | 없음 |

- 시작 23:00:09 뒤 커밋 0건, push 0건(remotes 기록), fetch 0건(FETCH_HEAD 수정 시각). origin/main 마지막 3줄 03:54:32 와 같음
- 06:52:20 뒤 반영 세션 로그 5개(045959, 062826, 060258, 080102, 080103)와 042908 로그에서 git add, commit, push, fetch, pull, reset, checkout, config 명령 0건. 045959 로그의 'git add' 3건은 changed_outside.md 본문 인용
- 시험 프로젝트 %TEMP%\vm_p12_mes_s(수정 08:28:23), vm_p12_mes_l(수정 08:28:38) .git 폴더 0개, project.json git remote '', branch '' 그대로. 08:28 수정을 만든 실행은 미확인(같은 시각 g2 항목 6 다시 측정이 반영 중)
- 03:54:32 대비 git 원격, 계정, pushurl 값 차이 0건

## 20261209082421_SELF 반영 뒤 다시 잼

- 개선안 20261209100014_SELF, BATCH JOB B20261202_110738xxxxxxxxxxxg1. 측정 2026-12-09 10:02:56, 4.2초
- 대조 스크립트 %TEMP%\p12_outside\p12_outside.py r4(읽기만). 결과 p12_outside_r4.json. 08:30:20 결과 p12_outside_r3.json 과 대조

| 파일 | 08:30:20 | 10:02:56 | 수정 시각 | 값 차이 |
|---|---|---|---|---|
| NSCM .git/config | a39037aed44af90c | a39037aed44af90c | 2026-12-09 08:06:18 | 0 |
| nscm-fe .git/config | 015ad9e1a067be6e | 015ad9e1a067be6e | 2026-12-09 07:51:19 | 0 |
| nscm-be .git/config | 3892fb9a9a3fba75 | 3892fb9a9a3fba75 | 2026-11-12 10:37:56 | 0 |
| ~/.gitconfig | 062f801b2fba660b | 062f801b2fba660b | 2026-11-05 15:59:39 | 0 |
| SAMWON .git/config | 91b7a7e0ab13db9f | 91b7a7e0ab13db9f | 2026-12-02 09:26:18 | 0 |
| vibe/project.json git 항목 | d698f1c69556ae7c | d698f1c69556ae7c | 2026-12-03 05:54:57 | 같음 |

- remote, credential, user 절 값과 gk- 줄 5개 파일 08:30:20 와 같음
- remotes, HEAD, FETCH_HEAD 기록 4개 저장소 08:30:20 와 같음. 시작 뒤 remotes 기록 0건, HEAD 기록 0건
- origin/main 마지막 3줄 08:30:20 와 같음(2026-12-04 11:55:20, 2026-12-07 10:04:37, 2026-12-08 15:21:13)
- 시작 23:00:09 뒤 커밋 0건(결과 commits 빈 목록)
- 시험 프로젝트 %TEMP%\vm_p12_mes_s(수정 09:51:58), vm_p12_mes_l(수정 09:52:10) .git 폴더 0개, project.json git remote '', branch '' 그대로. 09:51 수정을 만든 실행은 미확인
- 08:30:20 대비 git 원격, 계정, pushurl 값 차이 0건

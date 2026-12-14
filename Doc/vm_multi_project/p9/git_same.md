# P9 Git 동작 차이

- 개선안 20261209103425_SELF, BATCH JOB B20261202_110738xxxxxxxxxxxx 항목 26
- 측정 시각 2026-12-09 14:25:38(설정 해시, 기록), 14:26(설정 값 대조)
- 시작 기준: BATCH 범위 확정 2026-12-09 10:29:56
- 비교 기준: P12 GATE 판정 전 재측정 2026-12-09 10:02:56 값(%TEMP%\p12_outside\p12_outside_r4.json)
- 측정 스크립트: %TEMP%\p9_git_same.py, %TEMP%\p9_git_vals.py. 저장소 밖에 두고 .git/config, ~/.gitconfig, logs/HEAD, logs/refs/remotes, FETCH_HEAD 를 직접 읽음. git 명령은 `git log --since` 읽기 1종
- 결과: remote, credential, user 절 값 차이 0건. vibe/project.json git 항목 sha256 P12 와 같음. P9 개선안의 git 쓰기 0건. 시작 뒤 커밋 1건과 push 1건은 사용자가 사이드바에서 누른 VM Source Backup 실행임

## 1. 설정 파일

| 파일 | P12 10:02:56 | P9 14:25:38 | 수정 시각 | 값 차이 |
|---|---|---|---|---|
| NSCM .git/config | a39037aed44af90c | 35158467eb309eac | 2026-12-09 08:06:18 → 14:18:29 | 0 |
| nscm-fe .git/config | 015ad9e1a067be6e | 874772fc2c43f1b7 | 2026-12-09 07:51:19 → 10:57:45 | 0 |
| nscm-be .git/config | 3892fb9a9a3fba75 | 3892fb9a9a3fba75 | 2026-11-12 10:37:56 | 0 |
| ~/.gitconfig | 062f801b2fba660b | 062f801b2fba660b | 2026-11-05 15:59:39 | 0 |
| SAMWON .git/config | 91b7a7e0ab13db9f | 91b7a7e0ab13db9f | 2026-12-02 09:26:18 | 0 |
| vibe/project.json git 항목 | d698f1c69556ae7c | d698f1c69556ae7c | 2026-12-03 05:54:57 | 같음 |

- NSCM 바뀐 줄은 gk-last-accessed, gk-last-modified 2줄(2026-12-09T05:18:29.285Z = 14:18:29). gk- 줄 수 2 → 2
- nscm-fe 바뀐 줄은 gk-last-accessed 1줄(2026-12-09T01:57:45.657Z = 10:57:45). gk- 줄 수 28 → 28
- remote, credential, user 절 값 개수 NSCM 4, nscm-fe 6, nscm-be 2, SAMWON 3, ~/.gitconfig 3. P12 값과 다른 값 0건
- gk- 키를 쓰는 프로그램은 미확인(P7, P11, P12 와 같음)

## 2. 커밋, push, fetch 기록

| 저장소 | 시작 뒤 커밋 | 시작 뒤 HEAD 기록 | 시작 뒤 remotes 기록 | FETCH_HEAD 수정 시각 |
|---|---|---|---|---|
| NSCM | 1건(2a66b4c72 10:46:55) | 1건(39줄 중) | 1건(2개 파일 중) | 2026-11-05 19:23:45 |
| nscm-fe | 0건 | 0건 | 0건(116개 파일) | 2026-12-08 16:25:23 |
| nscm-be | 0건 | 0건(1줄) | 0건(6개 파일) | 2026-11-24 14:57:28 |
| SAMWON | 0건 | 0건(1줄) | 0건(1개 파일) | 없음 |

- NSCM 2a66b4c72 커밋 문구 BACKUP_20261209_104611, origin/main 기록 'update by push' 10:47:12
- 실행 출처: .vibe/orch/events.jsonl 31136줄 10:46:11 quick.route '⬆️ VM Source Backup' from sidebar, 31137줄 commit, 31140줄 push 대상 https://github.com/leekc297/NSCM_NEW.git
- 사용자가 VM 사이드바에서 실행한 백업이고 P9 개선안 33건의 changed_files, 실행 명령과 관계없음. 백업 원격은 project.json backup 값(leekc297 NSCM_NEW)과 같음

## 3. P9 가 Git 을 쓰는 곳

- P9 결과 폴더의 VibeCore Git 설계(git_plan.md)는 문서만 있고 저장소 초기화, 원격 생성은 실행하지 않음
- 리허설 패치 적용은 %TEMP%\p9_rehearsal\NSCM 사본에서 `git apply` 로만 함(rehearsal_move.json patch.command)
- 실제 이동 뒤 VibeCore 저장소 생성과 push 는 사용자 결정 대상(CUTOVER.md 6단계)

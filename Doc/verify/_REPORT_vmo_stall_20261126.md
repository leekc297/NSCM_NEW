# VMO 사건 기록 멈춤(2026-11-26 19:27~20:53)과 반영 게이트 4021초 조사

- 개선안: 20261201183135_SELF
- 작성: 2026-12-03 09:44 (date 실행값)
- 근거: .vibe/orch/events.jsonl(17,054줄), .vibe/orch/vm_errors.jsonl, .vibe/orch/selfcheck/history.jsonl, 세션 기록 d1e7f3cd.jsonl:25034, dd2cfcda.jsonl:3509, 3730, 3810
- 집계 스크립트: .vibe/orch/tmp/stall_1126_events.py, stall_1126_hist.py, stall_1126_lines.py (읽기 전용)

## 결론

원인: 자료 없음. 19:27:15~20:34:16 동안 VM 확장 프로세스(pid 37960)가 기록을 남기지 못한 사실은 확인함. 그 시간 실행 흐름을 붙잡은 함수는 남은 기록(events, vm_errors, 자가진단 이력)에 없어 특정하지 못함.

## 구간 기록 줄 수 (19:27:00~20:53:59)

| 원본 | 구간 줄 수 | 내용 |
|---|---|---|
| events.jsonl | 13줄 | pid 37960 12줄, pid 3736 1줄 |
| events.jsonl, pid 37960, 19:27:19~20:34:15 | 0줄 | 19:27:18 server.state 다음 기록이 20:34:16 |
| vm_errors.jsonl | 1줄 | 20:35:35 orch-history.writeMd UNKNOWN(WORKLOG.md 열기 실패). 19:27~20:34 사이 0줄 |
| selfcheck/history.jsonl | 3줄 | 19:29:07 시험(S4, 0.1초), 20:34:16 반영 게이트 4020.8초, 20:53:40 반영 게이트 280.9초 |
| 자가진단 S2 info.slow | 0건 | info.slow 는 11-26 20:56 에 추가됨(d1e7f3cd.jsonl:25034). 구간 안 게이트는 기록 대상 아님. history.jsonl 은 검사별 상태만 저장하고 검사별 초와 시험 파일별 초는 저장하지 않음 |

## 시간 순서 (events.jsonl)

| 시각 | pid | 기록 |
|---|---|---|
| 19:26:25 | 37960 | selfcheck 'VM 파일 변경' 308초 끝 |
| 19:27:15 | 37960 | 반영 게이트 시작(20:34:16 − 4020.8초 계산값). 대상 개선안 20261126192236_SELF |
| 19:27:17~18 | 37960 | server.state BE 8080 listen → up (마지막 기록) |
| 19:29:07 | 3736 | selfcheck '시험' S4 0.1초. 다른 프로세스(시험 실행)의 기록 |
| 20:34:16 | 37960 | server.state BE listen. selfcheck '개선안 반영 게이트' S1, S2, S4 4021초, fail 1, warn 4 |
| 20:35:20 | 37960 | 사건 R6 '서버 응답 없음. BE 포트 8080 열림 · HTTP 응답 없음 64초'. 20:35:23 BE up |
| 20:35:35 | 37960 | history.collect 76.7초 |
| 20:48:54 | 37960 | 개선안 반영 Claude 실행 끝 |
| 20:53:40 | 37960 | 반영 게이트 281초 |
| 20:53:42 | 37960 | 20261126192236_SELF 반영 완료, 설치 폴더 workbench.js 복사 |

## 확인한 사실

- 게이트 시작 시각(19:27:15)과 기록이 끊긴 시각(19:27:18)이 같음. 멈춘 구간은 게이트 1회 실행 구간과 일치함.
- S2 는 run_all.js 를 비동기 자식 프로세스로 돌리고 제한 시간이 900초(selfTestTimeoutSec)임. S4 의 inventory_check.py 실행 제한 시간은 180초, autoRegistry 재실행 포함 2회임(orch-selfcheck.js:116, 259~260). 제한 시간은 setTimeout 이라 실행 흐름이 비어 있으면 S2 900초, S4 360초 안에 끝나야 함. 4021초는 이 합(1,260초)을 넘음.
- 같은 게이트가 20:53:40 에는 280.9초, 21:01:06 정기 전체 점검은 285.4초에 끝남.
- 20:35:20 사건 R6 의 'HTTP 응답 없음 64초'와 20:35:35 history.collect 76.7초는 멈춤이 풀린 직후 기록임. BE 서버 자체가 멈췄는지는 미확인.
- 세션 dd2cfcda 보고(3509줄): pid 37960 이 19:27 부터 CPU 한 코어를 계속 씀. 보고 안 측정 명령과 출력은 이 조사에서 다시 보지 않음.
- 세션 dd2cfcda 보고(3730줄): 4021초 중 S4 3341초, S2 678초. 이 분할 수치의 원본 파일은 찾지 못함. history.jsonl 에는 합계만 있음.

## 미확인

- 19:27~20:34 동안 실행 흐름을 붙잡은 동기 작업의 이름. 같은 프로세스의 다른 동기 작업으로 dd2cfcda 세션이 orch-usercheck.js 세션 기록 다시 읽기(1회 3.3~6.7초)와 history.collect 를 재 봤으나 56분을 설명하지 못함(3730, 3810줄).
- 검사별 소요(S1, S2, S4)의 파일 근거.

## 다음 멈춤 때 남길 자료

- 반영 게이트 검사별 시작, 끝 시각을 events.jsonl 에 남김. 지금은 끝날 때 합계 1줄만 남음.
- 같은 멈춤이 다시 나면 VS Code 'Developer: Show Running Extensions'에서 Vibe_Manager 확장 프로파일을 받음(dd2cfcda.jsonl:3810 제안).

## 추가 확인 후보 (이번 범위 밖, 읽지 않음)

- .vibe/orch/mem.jsonl, procs.jsonl 의 11-26 19:27~20:34 CPU 기록 유무
- 11-26 18:20 기동한 설치 폴더 VM 코드 판(dd2cfcda.jsonl:3509)과 저장소 판 차이

# 개념 재정립: VMO 감시, 자가진단을 돌리는 위치(VS Code 확장 실행 프로세스 멈춤)

## 목적(사용자 원문)
- U62 2026-12-03 22:42: "방금 입력한 프롬프트가 보이지 않습니다."
- U63 2026-12-03 22:44: "방금의 경우 VMA 에서 입력한 프롬프트가 보이지도 않고 진행이 되지도 않았습니다. 그리고 클로드코드창을 열었는데도 반응이 없었습니다. 왜 그랬는지 이유를 알려주세요."
- U64 2026-12-03 22:48: "VS Code 확장 실행 프로세스(Extension Host)가 약 11분 동안 멈춘 데 있습니다 - 에서 Extension Host 가 멈춘 이유가 무었인가요? 자주 멈추는 현상이 발생하는 것 같은데, 원인이 무엇이고 안멈출 수 있는 방법은 없나요?"
- feedback_vmo_purpose_unlimited_20261126: "VMO 는 VM, VMO, VMW 가 제대로 일하도록 필요한 모든 작업을 감시하고, 보완이 필요하면 보완하고, 기능이 필요하면 추가한다 ... 기능에 한계를 두지 않는다."
- feedback_vmo_orchestra_min_human_20261204: "VMO 의 목적은 켜 두면 토큰을 쓰더라도 VM 을 오류 없이 잘 도는 시스템으로 스스로 발전시키는 것."

## 지금 개념
사용자 입력과 화면 응답을 지키려고, VMO 감시 tick, 자가진단 S1~S16, 사전 진단 대상 찾기, 작업 이력 취합, 사용자 지적 학습을 VS Code 확장 실행 프로세스 메인 스레드의 타이머로 돌린다. 멈춤이 보고되면 그때 원인 함수를 찾아 worker 로 하나씩 옮긴다. 근거는 다음과 같음.
- 12-03 대책: CHANGELOG.md:3345~3354. 1번 affinity(설정 확인 %APPDATA%/Code/User/settings.json:38~39 "marisoft.vibe-manager": 1), 2~3번 offthread.js, 4번 host-lag.js(1초 타이머 지연 2초 이상 기록)
- worker 로 옮긴 호출: orch-usercheck.js:1570 scanAll, :1584 collectPrompts, S1 구문 검사(selfcheck-s1.js). offthread-worker.js 는 요청을 1건씩 처리함(:14~16)
- 메인 스레드에 남은 동기 호출 문자열(readFileSync, readdirSync, execSync, execFileSync, spawnSync): orch-*.js 26개 파일 118곳. 곳마다 걸리는 시간은 미측정. 예: orch-agent.js:97 git status -uall(제한 120초), :226 netstat, :229 tasklist
- 멈춤 기록: host-lag.js:54 tick, 작업 이름은 lag() 로 감싼 곳만 남음(orch-agent.js:670, orch-selfcheck.js:95, orch-vision.js:203, orch-watch.js:495)

## 어긋난 근거
| 사례 | 근거 | L3 조치 | 그 뒤 |
|---|---|---|---|
| 12-03 14~22시 응답 없음 548회 5,888초, VMA 와 Claude Code 창 동시 멈춤 | CHANGELOG.md:3347, 메모리 project_exthost_freeze_offthread_20261203 | 12-03 23:15 affinity, 세션 기록 스캔, 작업 이력 취합, S1 을 worker 로 | 아래 행 |
| 12-04 멈춤 1,096건 합계 10,328초, 최대 154초, 60초 이상 23건, 작업 이름 없음 551건 | .vibe/orch/host_block.jsonl 일별 집계(12-05 15:03:34 실행) | 없음 | 줄지 않음 |
| 12-05 00:00~15:03 멈춤 756건 합계 13,604초, 최대 210초, 60초 이상 44건, 작업 이름 없음 406건 | 같은 집계 | 없음 | 12-04 보다 합계가 늘었음 |
| 이름 있는 구간 상위(12-05): 자가진단 S1 134, 사전 진단 대상 찾기 132, S2 122, S13 24, 작업 이력 취합(worker 결과 받기) 11 | 같은 집계(진행 중이거나 2초 이상인 작업) | S1 은 worker 로 옮겼으나 S1 진행 중 멈춤이 남음 | 이름은 '그때 돌던 작업'이라 멈춘 원인 함수는 미확인 |
| 12-05 기록에 CPU 프로파일 경로 없음 | host_block.jsonl 끝 25줄 profiles [] | 4번(프로파일 경로 연결) | 별도 확장 실행 프로세스는 VS Code 프로파일 대상이 아닌지 미확인 |
| CHANGELOG 다른 절에서도 같은 멈춤이 화면 지연 원인으로 나옴 | CHANGELOG.md:3134 '02:39:35~02:40:55 80.0초 ... 멈춤 원인은 이번 범위 밖(자가진단 S1, S2 등이 같은 구간에 돎)' | 없음 | 원인을 범위 밖으로 넘김 |

PC 전체 부하 영향: 12-04 이후 cpu_check.jsonl 작업관리자 값 277건 중 멈춤 구간 ±5초 87건 평균 77.8%, 그 밖 190건 평균 72.1%이고, 멈춤 근처 50% 미만이 9건임. 부하만으로 멈춤이 설명되지 않음.

U62~U64 뒤 같은 지적은 user_checks.json 에 없음(U65~U68 은 부하, VMA 후속 작업). affinity 로 Claude Code 창 동반 멈춤이 풀렸는지는 renderer.log 를 세지 못해 미확인. VMA, VMU, VMO 화면은 VM 확장 실행 프로세스가 메시지를 받으므로 위 멈춤 동안 응답하지 않음.

## 대안 개념
### A. 확장 실행 프로세스 시간 예산
메인 스레드 작업마다 1회 상한(예 200ms)을 두고 host-lag 가 node inspector 로 VM 프로세스 자체 CPU 프로파일을 떠서 상한을 넘은 함수를 이름으로 잡는다. 넘은 함수는 VMO 개선안으로 worker 이전을 자동 반영한다.
- 목적 충족: 원인 함수를 측정으로 잡아 옮기므로 이름 없는 406건이 줄어듦
- 어긋난 사례: 새 기능이 동기 호출을 넣을 때마다 멈춤 → 측정 → 이전을 되풀이함. 무제한 기능 확장 목적과 계속 부딪힘
- 새로 할 일: 자체 프로파일, 예산 원장, 자동 이전안 생성
- 버리는 것: 없음

### B. VMO 엔진 별도 프로세스
감시 tick, 자가진단 S1~S16, 사전 진단, 작업 이력 취합, 사용자 지적 학습, 진단 사다리, BATCH JOB 판단을 child_process.fork 로 띄운 node 프로세스(VMO 엔진)에서 돌린다. 확장 실행 프로세스는 화면(webview), 명령, VS Code API 중계와 엔진 생존 확인(heartbeat)만 한다.
- 목적 충족: VMO 작업이 길어져도 VMA, VMU, VMO 화면 입력과 표시가 멈추지 않음. 새 기능도 엔진 안에 들어가 같은 경계를 따름
- 어긋난 사례: 12-04~05 이름 있는 구간의 작업(S1, S2, S13, 사전 진단, 이력 취합)이 전부 엔진으로 감. 이름 없는 구간은 엔진 이전 뒤 확장 프로세스 기록으로 따로 남아 원인 범위가 좁혀짐
- 새로 할 일: 엔진 진입 파일, 확장과 엔진 메시지 규약, VS Code API 를 쓰는 함수와 순수 계산 함수 구분, 엔진이 죽거나 멈출 때 다시 띄우기
- 버리는 것: 확장 안 setInterval tick, 함수 단위 offthread 이전(엔진 안 worker 로 흡수 또는 유지)

### C. PC 부하 관리
멈춤을 PC 전체 부하로 보고 Claude 세션 수, 작업자 수를 줄인다.
- 목적 충족: 부하 높은 때 멈춤 일부 감소
- 어긋난 사례: 멈춤 근처 CPU 50% 미만 9건, 평균 차이 5.7%p 라 이름 있는 구간 대부분이 남음
- 버리는 것: 동시 실행 수

## 권장안과 이유
B 를 권장함. 12-03 대책은 함수 2곳과 S1 을 옮겼고, 동기 호출 문자열은 118곳 남았음. 이후 이틀 동안 멈춤 합계가 10,328초에서 13,604초(12-05 15:03 까지)로 늘었음. 함수 단위 이전(A)은 VMO 기능을 늘리는 목적과 함께 가면 같은 일이 계속 생김. B 는 화면 응답을 VMO 작업량과 떼어 놓아 U64 의 '안멈출 수 있는 방법' 질문에 구조로 답함. A 의 자체 프로파일은 B 전환 0단계 측정으로 가져다 씀.

## 전환(바뀌는 것, 버리는 것, 단계, 확인, 위험, 되돌리기)
- 바뀌는 것: 새 파일 tools/VibeManager/vmo-engine.js(엔진 진입), extension.js(엔진 띄우기, 중계), orch-watch.js, orch-selfcheck.js, orch-agent.js, orch-usercheck.js, orch-history.js(init 경로를 엔진용으로), host-lag.js(자체 프로파일, 확장과 엔진 구분 기록), CONCEPT.md, 설정 vibeManager.orch.engineProcess
- 버리는 것: 확장 안 VMO 타이머 tick. 7일 관찰 뒤 확장 안 실행 경로 삭제
- 단계 0 측정: host-lag 에 inspector 자체 프로파일을 붙여 이름 없는 구간의 함수 확인. 확인 = host_block.jsonl 새 줄에 함수 이름 기록
- 단계 1 경계: VS Code API(vscode.*)를 부르는 함수와 순수 계산 함수 목록. 확인 = 목록에 orch-*.js 26개 파일 전부 포함
- 단계 2 엔진 신설: engineProcess false 기본, 켜면 감시 tick 부터 엔진에서 돎. 확인 = test/run_all.js 통과, 확장 쪽 host_block 에 'VMO 감시 tick' 0건
- 단계 3 이전: 자가진단, 사전 진단, 이력 취합, 사용자 지적, 사다리, BATCH JOB 판단. 확인 = 확장 쪽 host_block 에 VMO 작업 이름 0건, 엔진 쪽 기록 별도 파일
- 단계 4 기본값 전환: engineProcess true. 확인 = 하루 확장 쪽 host_block 60초 이상 0건
- 위험: 엔진 프로세스 메모리 추가(미측정), 엔진과 확장 상태 불일치(BATCH JOB, 사건 상태), 창 다시 로드 때 엔진 중복 실행
- 되돌리기: vibeManager.orch.engineProcess false 로 지금 방식(확장 안 tick)으로 돌아감. 단계 4 전까지 확장 안 경로를 지우지 않음

## 반증
B 가 틀렸다면 단계 2~3 뒤에도 확장 쪽 host_block.jsonl 에 2초 이상 멈춤이 작업 이름 없이 같은 규모(하루 수백 건)로 남음. 그러면 원인은 VMO 작업이 아니라 VM 화면 갱신(webview postMessage 양), GC, 다른 확장임. 단계 0 의 자체 프로파일로 이름 없는 구간 406건의 함수를 먼저 확인해 이 가능성을 가름. 지금은 미확인.

## 미확인
- 12-04 이후 renderer.log 응답 없음 횟수(Claude Code 창 동반 멈춤 재발 여부)
- 이름 없는 구간 406건(12-05)의 원인 함수
- 동기 호출 118곳 각각의 소요
- 12-04 pid 22개가 창 다시 로드 횟수와 같은지
- 별도 확장 실행 프로세스가 VS Code CPU 프로파일 대상인지
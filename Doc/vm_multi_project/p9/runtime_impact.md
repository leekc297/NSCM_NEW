# P9 실행 중 기록과 프로세스 영향

작성 2026-12-09, 개선안 20261209103407_SELF_2, 대상 = tools 폴더를 VibeCore 로 옮기는 시각

## 1. 이동 때 영향 받는 기록

| 위치 | 근거 | 이동 때 처리 |
|---|---|---|
| `<root>/.vibe` | tools/VibeManager/vibe-ctx.js:218 `vibeDir: path.join(root, '.vibe')` | 프로젝트 상태임. NSCM 에 남김. 옮기지 않음 |
| `.vibe/orch/procs.jsonl`, `procs.1.jsonl` | tools/VibeManager/proc-registry.js:6 | 하위 프로세스 원장임. 멈춘 뒤 살아 있는 pid 0건 확인에 씀 |
| `.vibe/orch/stop_requests/` | tools/VibeManager/job-runner.js:458~476 | 화면 중지 요청 폴더임. 처리 결과는 `<이름>.done.json` |

## 2. 멈춰야 하는 프로세스 목록

원장 종류 = `proc-registry.js` cp(모듈 이름)로 띄운 모듈 28개(orch-mem 은 reg.cp 로 부름). 원장 줄의 kind 칸은 spawn, exec, execFile, fork 중 하나임(proc-registry.js:47).
원장 실측 건수 = procs.jsonl 의 ev start 줄 수(2026-12-09 조회). 0 은 이번 원장에 기록 없음.

| 모듈(mod) | keep | 원장 실측 | 이동 시각 처리 |
|---|---|---|---|
| server-service | Y | spawn 5 | BE, FE 서버임. 창 종료로 끝나지 않음. VM 서버 서비스의 중지 단추로 멈춤 |
| orch-longrun | Y | 0 | 장시간 재추출임. 창 종료로 끝나지 않음. 끝날 때까지 기다린 뒤 이동 |
| orch-watch | N | execFile 194 | VMO 감시임. harness.json orch.enabled false 로 사건 생성을 멈춤(orch-watch.js:317) |
| orch-agent | N | spawn 682 | VMO 사건 조치 Claude 임. 진행 중 사건이 끝난 뒤 멈춤 |
| orch-state | N | exec 9821 | VMO 상태 조회임. 감시와 같이 멈춤 |
| orch-mem | N | execFile 1060 | 메모리 측정임. 감시와 같이 멈춤 |
| orch-selfcheck | N | spawn 746 | 자가진단임. 진행 중 판이 끝난 뒤 멈춤 |
| orch-sessionwork | N | spawn 540 | 세션 이어받기임. 감시와 같이 멈춤 |
| orch-checkerscan | N | spawn 54 | 검사기 결함 자가진단임. 감시와 같이 멈춤 |
| orch-improve | N | execFile 158 | 개선안 반영임. 반영 중인 안이 끝난 뒤 멈춤 |
| orch-batch | N | 0 | BATCH JOB 러너임. 진행 중 항목이 끝난 뒤 멈춤 |
| orch-heal | N | 0 | 자가 복구임. 감시와 같이 멈춤 |
| orch-roles | N | 0 | Role 작업임. 12-09 기준 orch.roleEnabled false 로 멈춰 있음 |
| orch-skills | N | 0 | 스킬 점검임. 감시와 같이 멈춤 |
| orch-voice | N | execFile 1 | 음성 입력임. 창 종료로 끝남 |
| jobs | N | 0 | VMW 업무 작업 러너임. 3절 순서로 멈춤 |
| workbench | N | spawn 209 | VMU, VMA 창 체인임. 창의 중지 단추로 멈춤 |
| vma-title | N | spawn 988 | VMA 창 제목 생성임. 창 종료로 끝남 |
| vq-route | N | spawn 2 | 검증 쿼리 회신임. 끝날 때까지 기다림 |
| claude-login | N | execFile 85 | 로그인 확인임. 창 종료로 끝남 |
| copilot-agent | N | 0 | Copilot 호출임. 창 종료로 끝남 |
| extension | N | 0 | 확장 본체 호출임. 창 종료로 끝남 |
| flow-panel | N | 0 | 흐름 화면임. 창 종료로 끝남 |
| date-fmt | N | 0 | 날짜 표시 보조임. 창 종료로 끝남 |
| vm-project-create | N | 0 | 프로젝트 생성임. 이동 중 실행하지 않음 |
| vm-settings-conn | N | 0 | 설정 화면 연결 시험임. 창 종료로 끝남 |
| vm-settings-env | N | 0 | 설정 화면 환경 점검임. 창 종료로 끝남 |
| vm-wizard-panel | N | 0 | 설정 마법사임. 이동 중 실행하지 않음 |

원장 밖 프로세스: logpipe.js 는 확장 밖 별도 node 프로세스라 원장에 없음(proc-registry.js:9). 창 종료 때 자기 자식을 끝냄.

## 3. 멈춤 방법

- 직접 종료 금지. taskkill, Stop-Process 로 끊으면 감시기가 실패 사건을 올리고 VMO 에이전트가 다시 불림(2026-11-20 SCP0028, SSP0014 중지 뒤 사건 4건).
- VMW 업무 작업 화면: `.vibe/orch/stop_requests/<이름>.json` 에 `{"screen":"<화면ID>","action":"stop","by":"P9 이동","why":"tools 이동"}` 을 씀. VM 이 처리하고 `<이름>.done.json` 에 job, how 를 남김(job-runner.js:470~472).
- VMW 업무 작업 전체: 일시 중지(job-runner.js:491 pause, 527 pauseAll). 상태가 pausing 이 되고 실행 중 화면이 끝나면 멈춤.
- VMU, VMA 체인: 요청 파일로 멈출 수 없음. 창의 중지 단추를 씀.
- VMO 감시: harness.json orch.enabled false. 사건 생성, 자동 조치, 자동 분석이 멈춤. 서버, 로그, 직접 지시는 그대로임(orch-agent.js:626).
- 서버: VM 서버 서비스 중지 단추(server-service.js:302 stop). 에이전트가 서버를 직접 끝내지 않음.
- 창 종료: extension.js deactivate 가 proc-registry killAll 로 keep N 프로세스를 끝냄(proc-registry.js:8). keep Y 2종은 남음.

## 4. 이동 시각 순서

1. 새 VMW 업무 작업, BATCH JOB 요청을 받지 않음.
2. VMW 업무 작업 pauseAll, 실행 중 화면은 stop_requests 요청 파일로 멈춤. done.json 결과 확인.
3. 반영 중 개선안, BATCH JOB 진행 항목이 끝나기를 기다림.
4. harness.json orch.enabled false 로 VMO 감시를 멈춤.
5. VMU, VMA 창 체인을 중지 단추로 멈춤.
6. 서버를 VM 서버 서비스로 멈춤. orch-longrun 이 돌고 있으면 끝날 때까지 기다림.
7. VS Code 창을 닫음. procs.jsonl 에서 start 뒤 end, kill 이 없는 pid 가 0건인지 확인.
8. tools 이동.

## 5. 재개 순서

1. 확장 설치 원본을 새 위치로 바꾸고 VS Code 창을 다시 엶(install_plan.md).
2. 서버를 VM 서버 서비스로 기동.
3. harness.json orch.enabled true 로 VMO 감시 재개.
4. VMW 업무 작업 재개. 멈춘 화면은 stop_requests 에 `"action":"resume"` 요청으로 실패 단계부터 이어서 실행(job-runner.js:469). 재수행 설정이 수행 없음이면 사용자가 실행함.
5. 보류한 BATCH JOB 요청 다시 받음.
6. procs.jsonl 새 start 줄의 cmd 경로가 새 tools 위치인지 확인.

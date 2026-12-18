# VibeManager v1.0 — 개념 메모 (구현은 단계별 기능 완성 뒤)

VS Code 확장. NSCM 전환 6단계의 작업을 사이드바에서 고르고, **프로그램(화면) ID 만 입력**하면 단계별 작업이 돌아가게 하는 관리 패널.

## 기능 묶음
1. 단계·작업 실행 — steps.json 으로 정의된 작업(PowerShell 스크립트 / Claude Code 지시 / 파일 열기) 을 트리에서 실행. 산출물 건수·0건 게이트를 자동 판정해 단계 상태 표시.
2. 프로그램 ID 중심 반복 작업 — ID 입력 → As-is Pack 확인 → Agent 문서 → To-Be Fact → GAP → 개발 → GAP 확정까지 한 줄로.
3. 소스 작업 보조 — 작업 전/후 소스 비교(diff), 작업 history(실행 기록·프롬프트·게이트 결과) 열람. Claude Code 로 코딩하듯 쓰되 기록이 남게.
4. **환경설정** — DB 접속(As-is MSSQL `.env.asis`, To-Be Oracle), 소스 루트(GSCM, nscm-fe, nscm-be), 산출물 폴더, Claude CLI 경로/모델, Agent 드라이버. 비밀번호는 저장하지 않고 .env 파일 참조만.
5. **룰·Hook·하네스 관리** — 개발 룰(MD), 허용 GAP 목록(allowed_gaps.csv), DB 변경 룰, PR/커밋 Hook(husky), Claude Code 설정(CLAUDE.md, hooks, skills) 을 한 화면에서 보고 켜고 끄고 버전 관리. 룰 보완(6단계) 결과가 여기로 들어와 원천 차단이 되는지 점검.

## 구현 메모
- 순수 JS(의존성 0) + `.vsix` 직접 패키징(네트워크 불필요). 작업 정의는 데이터(steps.json) 로 두어 단계 기능이 추가될 때 코드 수정 없이 확장.
- 작업 실행은 VS Code Tasks API(종료 코드 수집) / Claude Code 는 터미널에 `claude` 띄우고 프롬프트 파일 경로를 첫 지시로 전달.

## VMO 엔진 프로세스(2026-12-09, 개선안 20261209222154_SELF)
- 12-09 00:00~04:29 확장 프로세스 멈춤 기록(host_block.jsonl)에 자가진단 S1 68건, S2 46건이 남음. 자가진단이 확장 메인 스레드 타이머에서 돌았음.
- vmo-engine.js 가 node 자식 프로세스 1개를 띄우고 IPC 로 이 폴더 모듈 함수를 부름. 지금 엔진에서 도는 것은 자가진단 S1, S2 2개임.
- 켜기는 설정 vibeManager.orch.engineProcess 이고 기본 false 임. 끄면 종전처럼 확장 프로세스에서 돎. 엔진 호출이 실패하면 확장 프로세스에서 다시 돌고 결과 info.engineFail 에 사유를 남김.
- 멈춤 기록 줄의 proc 칸으로 확장(ext)과 엔진(engine)을 가름. 엔진이 S1, S2 를 도는 동안 확장 쪽 작업 이름은 '엔진 대기 자가진단 S1' 으로 남음.
- 남은 단계는 개념 문서 .vibe/orch/vision/concept_20261209_L4_useraxis_extHostBlock.md 의 단계 0, 1, 3, 4 임. 단계 4(기본값 true) 전까지 확장 안 경로를 지우지 않음.
- 12-09 개선안 20261205150557_VISION 단계 3, 4 반영: 엔진 대상을 자가진단 15개(S1~S6, S9~S17)와 작업 이력 취합으로 넓히고 설정 기본값을 true 로 바꿈.
  - 확장에 남긴 것: S7(감시기, 에이전트 메모리 상태), S8(창 다시 로드 알림 게이트), S13 의 학습과 규칙 점검(Claude 를 확장 쪽 에이전트 자리로 부름), 감시 tick, 사전 진단 대상 찾기(에이전트 대기열 메모리)
  - 엔진 멈춤은 .vibe/orch/host_block_engine.jsonl, 확장 멈춤은 .vibe/orch/host_block.jsonl 에 남음
  - 확인 = 기본값 true 로 창을 다시 로드한 뒤 하루 동안 host_block.jsonl 에 '자가진단 S1~S17'(엔진 대기 표시 제외), '작업 이력 취합' 0건. 확장 안 경로는 7일 관찰 뒤 지움
  - 남은 것: 감시 tick, 사전 진단 대상 찾기, 진단 사다리, BATCH JOB 판단의 엔진 이전(에이전트 대기열, 사건 상태를 엔진과 나누는 규약 필요)

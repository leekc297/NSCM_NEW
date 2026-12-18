# VibeManager 명칭 기준

2026-12-07 사용자 지시로 만듦. 2026-12-08 사용자 지시로 솔루션 이름을 VIMOBIT 에서 VIBEMATE 로 바꿈. 2026-12-14 사용자 지시로 VIMAESTRO 로 바꿈(VIBEMATE 가 성인용품 이름으로 쓰인다는 회신). 2026-12-18 사용자 지시로 VibeManager 로 되돌림(VIMAESTRO 가 눈에 잘 들어오지 않고 폴더 이름과 다름). 상품설명서, 소개 자료, 매뉴얼에서 이 문서를 기준으로 씀.

## 이름

| 구분 | 값 |
|---|---|
| 솔루션 이름 | VibeManager(읽기 바이브매니저) |
| 약어 | VM |
| 예전 이름 | VIMAESTRO(2026-12-14~12-18), VIBEMATE(2026-12-08~12-14), VIMOBIT(2026-12-07~12-08), Vibe_Manager(Vibe Manager) |
| 작성자 표기 | MARISOFT |

## 이름 뜻

바이브 코딩(Vibe coding) 작업을 관리하는 도구라는 뜻. 소스 폴더 tools/VibeManager, 확장 id vibe-manager 와 같은 이름임. 약어 VM 과 모듈 약어 VMO, VMW, VMU, VMA 는 그대로 씀.

## 모듈 이름

| 약어 | 이름 | 역할 |
|---|---|---|
| VMO | VibeManager Orchestra | 감시, 자가진단, 보완, Role 작업을 지휘하고 조율하는 코어 모듈 |
| VMW | VibeManager Work | 화면 단위 작업과 문서 업무를 처리하는 작업 모듈 |
| VMA | VibeManager Agent | 사용자를 대신해 움직이는 AI 대화 모듈 |
| VMU | VibeManager UI | 화면 ID 단위 체인과 진행을 보여주는 화면 모듈 |

## 화면 이름

| 이름 | 뜻 | 대상 |
|---|---|---|
| PULSE | 맥박. 객체가 작업 진행과 부하에 맞춰 뛰는 실시간 상태판 | VMO 3D 보기 방식(상단 Pulse 단추). 2026-12-08 사용자 지시로 ORBIT 에서 바꿈. 그 전 이름 JARVIS |

## 바꾸지 않는 내부 이름

화면에 보이는 이름은 VibeManager 로 씀. 아래는 설정, 설치, 명령 연결이 끊기지 않게 그대로 둠.

| 대상 | 값 |
|---|---|
| VS Code 확장 id | marisoft.vibe-manager |
| 명령, 설정 키 | vibeManager.* |
| 사용자 설정 폴더 | ~/.vibe-manager |
| 소스 폴더 | tools/VibeManager |
| PULSE 내부 이름 | orch-orbit.js, orch-voice.js, jv* 화면 id, 설정 키 orbitAlien, orbitGalaxy |
| 변경 이력 | CHANGELOG.md, WORKLOG.md 의 지난 기록(기록 당시 이름 유지) |
| 사용자 지시 원문 기록 | user_rules.json, user_checks.json |
| 실행 hook 스크립트 | .claude/hooks/*.js(수정 금지 대상) |

# VMO 자비스 모드 플랜 (2026-12-02 17:21)

상태: 플랜. 코드 변경 0건. 결정 D1~D5 회신 뒤 진행.

## 1. 요청

- 현재 VMO 화면(일반 모드)은 그대로 둠
- 상단 기능 단추로 자비스 모드 전환, 자비스 모드에서 일반 모드로 복귀
- 자비스 모드는 3D 로 흩어진 객체를 고를 때만 그 객체의 상세를 보임
- 부하 내역은 크기를 줄여 상단 또는 하단에 계속 보임

## 2. 가능 여부: 가능

근거(17:10~17:21 tools/VibeManager/orchestra.js, extension.js 읽기)

| 확인 항목 | 확인 값 | 판단 |
|---|---|---|
| VMO 화면 | extension.js:644 webview, enableScripts true, retainContextWhenHidden true | 스크립트, CSS 3D 변환 사용 가능 |
| 화면 HTML | orchestra.js:27 한 문서, style 과 script 인라인, CSP 메타 없음 | 외부 파일 없이 CSS 와 스크립트 추가 가능 |
| 상황판 구성 | 패널 8개(orchestra.js:517~528)와 탭 8개(:494~501) | 객체 단위로 나눌 경계가 이미 있음 |
| 부하 | #bLoad 한 곳, 그리는 코드 orchestra.js:1229 | 띠로 줄여 고정 배치 가능 |
| 상태 저장 | vscode.setState 사용 중(:960~973, sideW, side) | 모드 기억에 같은 방식 사용 |
| 3D 사용 이력 | perspective, rotateY, translateZ, canvas 0건 | 신규 코드, 기존 코드와 충돌 없음 |

제약
- three.js 같은 3D 라이브러리는 저장소에 없음. 쓰려면 파일을 VM 폴더에 넣고 webview localResourceRoots 를 열어야 함
- 적용은 설치 폴더 동기화와 VS Code 창 다시 로드 뒤
- webview 메모리 증가량 미측정. 측정 방법은 6장

## 3. 설계

### 3.1 전환

- 상단 .top 의 #vmoTgl 왼쪽에 모드 단추 1개 추가. 일반 모드에서는 '자비스', 자비스 모드에서는 '일반' 표시
- body 에 클래스 jv 를 붙였다 뗌. 일반 모드의 HTML, CSS, 그리기 함수는 고치지 않음
- 모드 값은 vscode.setState 의 uiMode 에 저장. 창을 다시 열면 마지막 모드로 열림
- 자비스 모드에서 Esc 는 객체 선택 해제, 한 번 더 누르면 변화 없음. 일반 모드 복귀는 단추로만 함

### 3.2 객체 15개

| 묶음 | 객체 | 상세로 보일 기존 영역 |
|---|---|---|
| 상황판 | 서버와 지표 | #bSrv, #bKpi |
| 상황판 | 지금 실행 중 | #bRun |
| 상황판 | BATCH JOB | #bjBody 와 입력 폼 |
| 상황판 | 대기와 잠금 | #bWait, #bLock |
| 상황판 | 오늘 흐름 | #bFlow |
| 상황판 | Overall Review | #vsBody |
| 상황판 | 알림 | #bNote, #bNeed, #bEng |
| 상황판 | 시간별 흐름 | #bTl |
| 탭 | 사건 | #inc |
| 탭 | 개선안 | #prop |
| 탭 | 자가진단 | #self |
| 탭 | History | #hist |
| 탭 | 에이전트 | #agent |
| 탭 | 사전 | #dict |
| 탭 | Log | #log |

- 고르지 않은 객체는 이름, 건수, 상태 색만 보임. 건수는 기존 표시(#incN, #prN, #scN, #agN, #bRunN, #bjN, #bWaitN)를 읽어 씀
- 사용자 확인이 필요한 항목(#bNeed)이 있으면 알림 객체가 깜박이지 않고 색과 건수로 표시함
- 객체를 누르면 가운데로 다가오고 상세 창이 열림. 상세 창 내용은 기존 영역 그대로이고 복제하지 않음. id 가 한 벌이라 기존 그리기 함수와 단추 동작이 그대로 동작함
- 다른 객체를 누르면 상세가 바뀜. 빈 곳을 누르거나 Esc 로 닫음

### 3.3 3D 배치

- CSS 3D 변환(perspective, translate3d, rotateY)으로 구 위에 15개 배치. 가운데에 VMO 핵 1개
- 끌면 회전, 휠로 거리 조절. 손을 떼면 느린 자동 회전
- 창이 가려지면(document.visibilityState hidden) 회전 정지. prefers-reduced-motion 이면 자동 회전 없음
- 키보드: Tab 으로 객체 이동, Enter 로 선택

### 3.4 부하 띠

- 하단 고정 띠, 높이 34px. CPU, 메모리, 실행 중 건수, AI 사용률을 한 줄 숫자와 막대로 표시
- 값은 기존 부하 그리기(orchestra.js:1229)가 받는 같은 데이터를 씀. 입장 기준 초과는 기존 색 규칙을 따름
- 일반 모드에서는 띠를 숨김

### 3.5 파일

| 파일 | 변경 |
|---|---|
| tools/VibeManager/orch-jarvis.js | 신규. 자비스 모드 CSS, 마크업, 스크립트 문자열을 내보냄 |
| tools/VibeManager/orchestra.js | 모드 단추 1개, orch-jarvis.js 결과 3곳 삽입, 부하 그리기 끝에 띠 갱신 호출 1줄 |
| tools/VibeManager/test/t_orch_jarvis.js | 신규. 객체 15개와 상세 영역 id 대응, 모드 전환, 띠 값 시험 |
| tools/VibeManager/test/run_all.js | 시험 등록 1줄 |
| tools/VibeManager/CHANGELOG.md, orch-dict.js | 변경 기록, 사전 항목 |

nscm-fe, nscm-be, DB, hook, settings 변경 없음.

## 4. 단계

| 단계 | 내용 | 끝 조건 |
|---|---|---|
| J1 | orch-jarvis.js 뼈대, 모드 단추, body.jv 전환, 상태 저장 | 전환 시험 통과, 일반 모드 HTML 이 변경 전과 같음(단추 1개 차이) |
| J2 | 객체 15개 3D 배치, 회전, 거리 조절 | 객체 15개 표시, 가려지면 정지 |
| J3 | 객체 선택과 상세 창(기존 영역 연결) | 15개 각각 상세가 열리고 기존 단추 동작 |
| J4 | 객체 요약(건수, 상태 색) | 일반 모드 표시 건수와 같음 |
| J5 | 하단 부하 띠 | 일반 모드 부하 값과 같음 |
| J6 | 키보드, 줄인 동작, 밝은 테마 | Tab, Enter, Esc 동작, 밝은 테마 대비 확인 |
| J7 | 시험, 자가진단, 변경 기록, 설치 폴더 동기화 | node --check, test/run_all.js, VMO 자가진단 S1 통과 |

J1~J7 을 다 끝낸 뒤에 통합 확인을 함(11-25 지시).

## 5. 결정 요청

| 번호 | 결정 | 권장 |
|---|---|---|
| D1 | 3D 구현 방식 | CSS 3D 변환. 라이브러리 추가 없음, 기존 영역을 상세로 그대로 씀. three.js 는 파일 추가와 webview 설정 변경이 필요하고 상세 영역을 따로 만들어야 함 |
| D2 | 부하 띠 위치 | 하단. 상단은 탭과 단추가 이미 차지함 |
| D3 | 객체 구성 | 3.2 의 15개 |
| D4 | 처음 열 때 모드 | 일반. 자비스로 바꾸면 그 창에서 기억 |
| D5 | 자비스 모드에서 탭 줄 | 숨김. 탭 8개가 객체로 옮겨감. 상단에는 VMO 이름, 모드 단추, 중지, 켜고 끄기만 남김 |

## 6. 검증

- 자동: node --check, test/run_all.js, t_orch_jarvis.js, VMO 자가진단(S1 제어 문자, 구문)
- 화면: 만든 HTML 을 임시 폴더에 저장해 브라우저에서 15개 객체 선택과 띠를 확인. 실제 .vibe 에 쓰지 않음
- 실화면: 설치 폴더 동기화와 창 다시 로드 뒤 사용자 확인
- 메모리: 전환 전후 VMO webview 프로세스 메모리를 orch-mem 원장(proc-registry)으로 측정. 현재 값 미측정

## 7. 진행 결과 (2026-12-02 17:40)

| 항목 | 결과 |
|---|---|
| J1~J7 | 구현함. 전체 시험 162개 PASS 3,791(17:32), 임시 서버 브라우저 확인 |
| 추가 1 상세 창 불투명도 | 상세 머리 조절 0~100%, 기본 35% |
| 추가 2 가운데 아이콘 | VMO 글자 → VM 아이콘(media/vibe.svg 그림) |
| 추가 3 음성 명령 | 마이크 단추, 명령 15개 객체와 닫기, 일반 모드, 부하, 요약. 응답 음성 출력 |
| 음성 인식 조건 | 이 PC Windows 음성 인식 언어 0개(17:31 측정). 한국어 음성 팩 설치 전에는 명령 줄 입력만 됨. 설치 뒤 듣기 미확인 |
| 적용 | 설치 폴더 복사 7개 파일. VS Code 창 다시 로드 뒤 실화면 확인 필요. webview 메모리 증가량 미측정 |

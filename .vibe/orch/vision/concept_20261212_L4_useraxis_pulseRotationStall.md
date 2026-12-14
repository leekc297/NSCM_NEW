# 개념 재정립: PULSE 화면 움직임 지적의 판정과 종결

## 목적(사용자 원문)
- U96 2026-12-08 14:52 "Pulse 의 회전이 보이지 않습니다."
- U97 2026-12-08 14:59 "pulse 가 회전이 계속 보이지 않습니다. 확인해주세요."
- U98 2026-12-08 15:07 "회전을 하지 않네요... 갑자기 이런데 원인을 확실하게 찾아주세요...  그리고 pulse 의 항목이 vmo 의 상황판의 내용이 변경된 것 까지 반영되도록 해주세요."
- 2026-11-20 사용자 지적 감시 지시(메모리 feedback_vmo_user_issue_selfcheck_20261120): "상황을 보고 입력한 내용에 대해서는 모니터링을 통해서 자가진단하고 보완이 이루어 지도록"
- 2026-12-07 사용자(CHANGELOG 4146줄): '마우스를 클릭하거나 회전을 멈추는 상황이 되면 캐릭터가 돌아다니는 것도 멈추도록'.

## 지금 개념
- PULSE 움직임(구 회전, 메뉴 궤도, 점프 로봇, 블랙홀과 유성, BATCH JOB 자동 스크롤)은 효과마다 따로 정한 조건으로 돌거나 멈춤. 움직임 줄이기(prefers-reduced-motion) 처리가 효과마다 다름. 구 회전은 무시(orch-orbit.js:401), 로봇은 무시(CHANGELOG 2823), BATCH JOB 스크롤은 멈춤(orch-orbit.js:797, 808), 블랙홀은 멈춤(orch-orbit.js:1045, 1048).
- 사용자가 '안 돈다'고 지적하면 세션이 원인을 추측해 고침. 1차 수정은 마우스 올림 멈춤(skyHold, ringHold)이 남는 경우를 원인으로 봄(orch-orbit.js:395-396). 같은 지적이 다시 나온 뒤 실제 창 진단 송신을 넣음(orch-orbit.js:410-411, workbench.js:4936-4937). 그 기록으로 움직임 줄이기 원인을 찾음(orch-orbit.js:401).
- 수정은 코드 주석에만 남음. 12-08 14:5x~15:2x CHANGELOG 절 없음(CHANGELOG 12-08 14:xx~15:xx 머리줄은 3732, 3739 두 절뿐이고 PULSE 회전과 관계없음). user_checks.json U96~U98 status는 pending-detector이고 감지기 pulseRotationStall은 orch-usercheck.js에 없음(tools/VibeManager 전체 Grep 결과 user_checks.json 3줄만).
- 진단 사다리 useraxis 묶음은 7일 지적 건수 3건 이상과 '같은 목적 반영 개선안 없음'으로 L4를 올림. 실제 창 상태가 지금 정상인지는 보지 않음(묶음 why).

## 어긋난 근거
| 사례 | 근거 | L3 조치 | 그 뒤 |
|---|---|---|---|
| U96 회전 안 보임 | user_checks.json:1101-1108 | 없음. 세션이 마우스 올림 멈춤 해제를 넣음(orch-orbit.js:395-396) | 7분 뒤 U97 같은 지적 |
| U97 계속 안 보임 | user_checks.json:1111-1118 'why 38번 수정 뒤 같은 지적이 다시 나옴' | 없음 | 8분 뒤 U98 |
| U98 원인 확실히 | user_checks.json:1121-1128. 진단 기록 pulse_diag.jsonl 2~18행(12-08 06:13:35Z~06:14:46Z): reduce true, raf false, ticks 0, 막는 조건 0개 | 세션이 자동 회전을 움직임 줄이기와 분리함(orch-orbit.js:401) | reduce true, raf false 행 16건은 18행이 마지막. 21행(06:20:58Z) 이후 rotY 증가(2.094 → 24행 23.921) |
| 12-09 외계인 안 보임(같은 원인) | CHANGELOG 2820-2823. pulse_diag.json 12-09 15:02:55 reduce true | 세션이 hopStart 숨김 해제 | 같은 원인이 효과별로 따로 나타남 |
| 해결 뒤 L4 재상신 | 묶음 firstAt 2026-12-12T07:23:55, why '같은 목적 반영 개선안 없음'. 마지막 기록 pulse_diag.json 2026-12-11T08:36:55Z ticks 19, reduce false, raf true | 없음 | 해결된 묶음이 L4로 올라옴 |
| 포커스 없을 때 루프 정지 | pulse_diag.jsonl 'vis visible, ticks 0' 35행 중 16행은 reduce 원인. 나머지 중 본 14행(21, 24, 36, 46, 178, 181, 185, 198, 206, 209, 212, 225, 230, 260)은 focus false, raf true | 없음 | 다음 행에서 rotY 증가로 복귀. 사용자 눈에 멈춤으로 보였는지 미확인 |

## 대안 개념
### A 관측 기록 기준 판정과 움직임 정책 1곳
- 실제 창 진단 기록(pulse_diag.json, pulse_diag.jsonl)을 PULSE 움직임의 판정 원천으로 둠. 감지기 pulseRotationStall은 '보임(vis visible) + 막는 조건 0개(sels 0, drag false, skyHold false, ringHold false, armed -1, tgY null, idleIn ≤ 0) + 연속 기록에서 rotY 변화 0' 상태가 같은 창에서 N초 이어지면 참. 포커스 없음 상태는 따로 셈.
- 움직임 줄이기 처리는 표 하나(효과별 유지/끔)에서 정함. 구 회전, 궤도, 로봇은 유지, 확대 고리와 먼지는 끔. 블랙홀과 BATCH JOB 스크롤은 사용자 판단 대상으로 표에 적음.
- 사용자 지적 묶음은 감지기가 효력 뒤 기준 구간에서 거짓이면 '해결 확인'으로 닫음. 세션 수정도 원장 status와 fixedIn을 남겨야 닫힘.
- 어긋난 사례: U96~U98은 감지기가 12-08 15:20 이후 거짓으로 보아 닫혔을 것. 12-12 L4 재상신은 생기지 않음. 외계인 건은 같은 표로 처음부터 유지됐을 것.
- 새로 할 것: 감지기 함수, 정책 표, 사다리 useraxis 종결 조건. 버릴 것: 효과별 reduce 분기.
### B 상황판 원천 자동 반영
- PULSE 객체 목록(orch-orbit.js:9-24 수기 목록)을 상황판 영역 id에서 자동으로 만듦. U98 뒷부분을 구조로 막음.
- 회전 정지 사례는 막지 못함. 판정과 종결 문제는 남음.
### C 움직임 줄이기를 따르고 표시
- OS 움직임 줄이기가 켜지면 PULSE 움직임 전부를 끄고 화면에 '움직임 줄이기 켜짐: 회전 멈춤'을 보임.
- U96~U98은 지적 대신 안내로 끝남. 12-08 사용자가 회전을 원한 지시와 어긋남.

## 권장안과 이유
- A를 권장함. 지적 3건 중 2건은 추측 수정 뒤 재지적이었고, 원인은 실제 창 기록을 남긴 뒤에야 확인됨. 해결된 묶음이 기록 부재로 다시 올라온 것도 관측 기준이 없어서임. B는 U98 뒷부분 보완으로 A의 2단계에 넣음. C는 12-07, 12-08 사용자 지시와 반대라 버림.

## 전환
- 바뀌는 것: tools/VibeManager/orch-orbit.js(움직임 정책 표 MOTION, 효과별 reduce 분기 정리, 진단에 효과별 동작 여부 추가), tools/VibeManager/orch-usercheck.js(DETECTORS.pulseRotationStall이 pulse_diag.jsonl을 읽음), tools/VibeManager/user_checks.json(U96~U98 status active), tools/VibeManager/orch-ladder.js(useraxis 묶음 종결 = 감지기 효력 뒤 거짓), tools/VibeManager/test/t_orch_usercheck.js(통과/실패 표본 = pulse_diag.jsonl 2~18행, 21행 이후).
- 버리는 것: 효과마다 따로 쓴 reduce 조건(797, 808, 1045, 1048, 2823의 개별 분기).
- 단계: 1) 감지기와 시험. 확인 = 표본 2~18행 참, 21행 이후 거짓. 2) 사다리 종결 조건. 확인 = L4|useraxis|pulseRotationStall 묶음이 감지기 거짓으로 닫힘. 3) 움직임 정책 표. 확인 = node tools/VibeManager/test/t_webview_syntax.js tools/VibeManager PASS, 정책 표 시험. 4) 상황판 영역에서 PULSE 객체 목록 생성(B). 확인 = 상황판 영역 추가 시 PULSE 객체 수 증가 시험.
- 위험: pulse_diag.jsonl은 512000바이트를 넘으면 더 쓰지 않음(workbench.js:4937). 감지기가 오래된 기록만 보게 됨. 날짜별 파일로 나누거나 크기 상한 뒤 회전이 필요함.
- 되돌리기: 각 파일 .bak 복원, harness.json에 기능 끔 값을 둠.

## 반증
- 12-08 15:20 이후 reduce false 또는 true 상태에서 막는 조건 0개, 보임인데 rotY가 2행 넘게 같은 기록이 있으면 권장안의 '이미 해결' 전제가 틀림. 이번에 본 행에서는 없음.
- 감지기 시행 뒤 사용자가 회전 정지를 다시 지적했는데 감지기가 거짓이면 관측 항목이 모자란 것임.

## 미확인
- 'vis visible, ticks 0' 35행 중 5행의 focus 값.
- 포커스 없음 상태의 루프 정지가 사용자 눈에 멈춤으로 보였는지.
- 12-11 기록부터 reduce false가 된 이유(OS 설정 변경 여부).
- U98 뒷부분(상황판 변경 반영)은 rstat, bLong 수기 추가만 확인함(orch-orbit.js:17, 24). 자동 반영 여부는 미확인.
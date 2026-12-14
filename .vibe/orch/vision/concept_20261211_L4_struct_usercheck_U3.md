# 개념 재정립: U3(VMO 진단, 반영 공백) 판정의 '할 일' 기준

## 목적(사용자 원문)
- U3(2026-11-20 03:52): "VMO 가 자동반영 기록이 00:59 분 이후에 어떤 것도 발생시키지 않았습니다. 이것도 왜 10분 간격으로 모니터링 해서 새로운 문제점을 도출하지 않았는지"
- U7(2026-11-20 09:02): "VMO 개선안을 보면 06:54분 이후는 진단도 조치된 것도 없습니다. 그 이후 시간에는 진단도 조치도 없는 이유 확인해주세요."
- orch-slow.js:2-3 사용자 지시(2026-12-11): 'BATCH JOB 30분 이상 소요되는 케이스는 보류로 처리하고 차후 별도로 처리될 수 있도록 목록 관리. 2시간(15:34 지시로 1시간) 이상 걸리는 것은 SKIP. 전체를 마무리한 뒤 시간이 많이 걸리는 것들은 별도로 보완'
- feedback_vmo_batch_job_20261130: "속도 개선이든 보완이든 전체 범위를 먼저 확정하고 플랜을 세운 뒤 목록 순서대로 하나씩 끝낸다. 중간에 나온 추가 항목은 그때 가지 않고 전체 목록을 끝낸 뒤 일괄로 한다."

## 지금 개념
U3 는 자동 반영 대상 개선안이 반영 줄에서 밀리지 않는지 보려고 대기 집합을 따로 만든다. 대기 집합은 status pending, 생성 뒤 60분 지남, 보류(propState.stateOf 'hold') 아님, autoEligible code 인 안이다(orch-usercheck.js:186). stateOf 는 userHold 와 repair stop 만 보류로 본다(orch-propstate.js:16-20). 이 집합을 applyQueue 에 넘기는데 applyQueue 도 park 를 거르지 않는다(orch-selfcheck.js:1518-1530). 실제 반영 루프는 별도 조건으로 park, autoTried, autoWaitMs 를 뺀다(orch-selfcheck.js:1566). BATCH JOB 의 대기 판정은 또 다른 조건이다(orch-batch.js:38 waiting: autoTried, userHold, park, claimed, autoWaitMs). 대기 판정이 4곳에 따로 있고, U3 는 반영 루프가 실제로 고르는 줄과 다른 줄을 보고 '같은 안이 줄 맨 앞에서 2주기 넘음'과 '대기 N건'으로 fail 을 낸다(orch-usercheck.js:231-234).

## 어긋난 근거
| 사례 | 근거 | L3 조치 | 그 뒤 |
|---|---|---|---|
| 12-10 11:36 stuckProp 재발(대기 517건, 창 다시 로드 5번, 사건 에이전트 9건이 AI 자리 사용) | concept_20261210_L4_struct_usercheck_U3.md 어긋난 근거 표 | 20261205140427_SELF(L3, applied, 효력 12-10 08:57) | 12-10 L4 안 20261210125021_VISION 올림. status pending, waitNote 'BATCH JOB B20261203_REGROUP_R 마무리 뒤 일괄 진행' |
| 12-11 19:26 재발. 줄 맨 앞 20261204090536_SELF 158분 | 묶음 근거 S13 detail. 20261204090536_SELF.json:290 waitNote '시간 초과 보류(반영 시도 34분 37초, 따로 보완)', :321-327 park group slow, at 2026-12-11 15:12:59 | 없음(orch-slow.js 는 12-11 신설) | 실제 반영 루프는 이 안을 건너뜀(orch-selfcheck.js:1566 !p.park). U3 만 정체로 셈 |
| 2~3번째 안도 보류 안 | 묶음 근거 detail: 20261204100526_INC, 20261209235057_SELF waitNote '시간 초과 보류(앞 차례 … 보류, 따로 보완)'. orch-slow.js:58-64 앞 차례 보류 연쇄 | 없음 | 보류 연쇄 안이 U3 줄 앞쪽을 채움 |
| U3 예외 덧붙이기 6건 | orch-usercheck.js:177-222 주석(20261126110058_VISION, S-D2, 20261130104057_SELF, 20261130131200_INC, 20261201174146_SELF, 20261202154631_SELF) | 각각 L2, L3 로 반영 | 새 보류 방식(12-03 재취합 park, 12-11 slow park)이 생길 때마다 U3 가 다시 어긋남 |
| 12-10, 12-11 stuckProp 이벤트 | events.jsonl Grep 2건(12-10, 12-11 날짜와 key 가 같은 줄) | - | L3 효력 뒤 3일 안 재참 |

## 대안 개념
### A. U3 대기 집합에 park 조건만 추가(L2 수준)
stateOf 에 park 를 'hold' 로 넣는다.
- 사례 대입: 12-11 재발은 사라진다. 12-10 사례(창 다시 로드, 사건 에이전트의 자리 사용)는 그대로 fail 이다.
- 새로 할 일: stateOf 1줄. 버릴 것 없음.
- 약점: 다음 보류 방식이 생기면 일곱 번째 예외가 필요하다. 대기 판정이 4곳인 구조가 남는다.

### B. 대기 판정 단일화 + AI 자리 놀림 판정(권장)
'지금 시작할 수 있는 일'을 반영 루프가 쓰는 함수 1개(orch-propstate.js stateOf 에 상태 park, waitUntil, claimed, tried 추가, 반환 ready 만 할 일)로 정한다. orch-selfcheck.js:1566 pend0, orch-batch.js:38 waiting, orch-usercheck.js:186 pendAll, applyQueue 가 모두 이 함수를 부른다. U3 는 12-10 안 B 그대로 'AI 자리가 비어 있고 지금 할 수 있는 일(ready)이 있는데 시작하지 않은 시간'만 fail 로 본다. 대기 건수와 보류 건수는 표시만 한다. 시간 초과 보류 목록(batch_slow.md)과 BATCH JOB 처리 속도는 U43 이 맡는다.
- 사례 대입: 12-11 보류 3건은 ready 가 아니어서 U3 줄에 서지 않는다. 12-10 11:48~12:43 은 자리 점유(사건 에이전트)라 fail 아님. U3 원 사례(00:59 이후 무활동), U7(06:54 이후)은 자리가 비고 ready 가 있으므로 fail.
- 새로 할 일: stateOf 확장, 4곳 호출 교체, AI 자리 점유 장부(orch-agent 자리 잡기, 놓기, 반영 시작 apply.start, 끊김 apply.cut), U3 판정 교체, U43 처리 속도 줄.
- 버릴 것: U3 의 대기 수 기준, 이벤트 간격 중앙값 x 2 기준, 예외 6건 주석 블록, U3 전용 줄 계산.

### C. U3 가 반영 루프 결과 기록만 읽음
반영 루프가 tick 마다 '고른 안, 못 고른 사유'를 이벤트로 남기고 U3 는 그 기록 공백만 본다.
- 사례 대입: 12-11 재발 없음. 12-10 사례는 루프가 '자리 없음'을 남기면 fail 아님.
- 약점: 반영 루프 자체가 멈추면(창 다시 로드 뒤 init 실패) 기록이 없어 '공백'만 보이고 원인이 남지 않는다. BATCH JOB pick 과 U43 이 쓰는 대기 판정은 여전히 따로 남는다.

## 권장안과 이유
B 를 고른다. 12-10 안은 'AI 자리 놀림' 판정을 정했지만 '할 일'을 무엇으로 정하는지 비워 두었다. 12-11 재발은 바로 그 빈칸에서 났다. 반영 루프는 보류 안을 건너뛰는데 U3 는 따로 만든 대기 집합에 넣었다. A 는 이번 사례만 막는다. C 는 BATCH JOB 쪽 판정이 따로 남는다. B 는 '할 일' 정의를 반영 루프, BATCH JOB, U3 가 같이 쓰게 해서 새 보류 방식이 생겨도 U3 를 고칠 일이 없다. 20261210125021_VISION 을 이어받아 대체한다.

## 전환(바뀌는 것 · 버리는 것 · 단계 · 확인 · 위험 · 되돌리기)
- 바뀌는 것: tools/VibeManager/orch-propstate.js(stateOf 상태 확장), orch-selfcheck.js(1566 pend0, applyQueue 가 stateOf 사용), orch-batch.js(38 waiting 이 stateOf 사용), orch-usercheck.js(U3 블록 177-235 교체, U43 처리 속도 줄), orch-agent.js(AI 자리 점유 장부), user_checks.json(U3 설명), orch-dict.js(S13 U3 설명), test/t_orch_usercheck.js, test/t_orch_propstate.js(없으면 신설 여부는 반영 때 확인).
- 버리는 것: stuckProp 의 대기 수와 간격 중앙값 기준, U3 전용 줄 계산, 예외 주석 6건.
- 단계: 1) stateOf 확장, 4곳이 같은 결과를 내는지 대조 시험만 추가(판정 종전). 2) 4곳 호출을 stateOf 로 교체. 3) AI 자리 점유 장부와 apply.start, apply.cut 기록. 4) U3 slotIdle 를 warn 으로 같이 돌려 stuckProp 과 하루 대조. 5) slotIdle 를 fail 로, stuckProp 제거, U43 처리 속도 줄 추가.
- 확인: 단계 1 에 지금 개선안 전체를 넣어 'pend0 집합 = stateOf ready 집합' 차이 0건. 12-11 19:26 상태 재현에서 20261204090536_SELF, 20261204100526_INC, 20261209235057_SELF 가 ready 아님. 12-10 11:06~12:47 이벤트 재현에서 slotIdle 0건. U3 원 사례, U7 재현에서 slotIdle fail 1건. node tools/VibeManager/test/run_all.js 통과.
- 위험: 단계 2 에서 BATCH JOB pick 결과가 바뀌면 진행 중인 B20261203_REGROUP_R 순서가 달라진다. 그래서 BATCH JOB 마무리 뒤에 단계 2 를 한다. 점유 기록이 빠진 AI 호출 길목(ai-gate.js 대상: orch-agent.runClaude, reserve, orch-vision, orch-consult)이 있으면 자리가 비어 보여 오판한다.
- 되돌리기: 단계별 커밋과 .bak. 단계 4 전까지 U3 는 종전 판정으로 돈다. 단계 5 뒤는 orch-usercheck.js U3 블록 .bak 복원으로 stuckProp 이 다시 돈다.

## 반증
- 단계 1 대조에서 pend0 과 stateOf ready 집합이 0건 차이가 아니면 단일화 전제가 틀렸거나 숨은 조건이 더 있다.
- 단계 5 뒤 7일 안에 사용자가 'VMO 가 아무것도 안 했다'고 지적했는데 slotIdle 가 0건이면 점유 장부가 실제 일과 다르다.
- 시간 초과 보류 안이 BATCH JOB 마무리 뒤에도 따로 보완되지 않고 남는데 U3, U43 어느 쪽도 올리지 않으면 '보류 = 할 일 아님' 정의가 목적(orch-slow.js:2-3 '별도로 보완')을 놓친 것이다.

## 미확인
- 줄 맨 앞 158분의 시작 시각(x.state.u3Head.since). park 시각 15:12:59 와의 관계는 미확인.
- 503건 중 park(slow, slow-dep, 재취합) 건수: 직접 집계 미실행(node 집계 명령 승인 안 됨).
- applyQueue 의 queueOrder 가 park 안을 줄에 넣는 경로: 소스 1520 이후 queueOrder 본문 미열람.
- 12-10 L4 안 20261210125021_VISION 의 반영 시점: BATCH JOB 마무리 시각 미확인.
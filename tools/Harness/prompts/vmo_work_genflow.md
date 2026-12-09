# VMO 작업 영역 GENWAIT, GENGATE: 생성 흐름 승인 대기 정체, 단계 게이트 실패

2026-12-09 VMO 20261208230532_SELF. 플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md 3.9.6절 283줄(생성 흐름 G1~G9). 프로젝트 종류 generative 에서만 켠다(vmo_work_areas.csv kinds 열). NSCM(conversion)에서는 꺼진다.

## 입력
- 흐름 상태 = <프로젝트 루트>/vibe/gen/state.json. 실행기 = tools/Harness/generative/flow.js(141~204줄 run)
  - status: running, waiting(승인 대기, 종료 코드 3), blocked(게이트 실패, 종료 코드 1), paused(--until 까지 끝), done
  - waiting = { point, name, after, next, how }. blocked = { step, why }
  - steps.<단계> = { status done 또는 failed, gate, code, ms, at, why, tail(출력 끝 5줄), gateRule }
  - mode: test(시험 자동 확정) 또는 approval(사람 확정)
- 승인 기록 = <프로젝트 루트>/vibe/gen/approvals.jsonl(point, name, by, at, auto, plan, action reset)
- 단계 모듈 = tools/Harness/generative/g1_interview.js ~ g9_fix.js. 게이트 = 모듈 종료 코드 0. G3B 는 vibe/gen/tobe_proposal.json status 도 봄(flow.js 97~105줄 judge)
- 확정 지점 5곳(flow.js 39~44줄): 1 범위(G2 뒤), 2 도메인 모델(G3 뒤), 3 TO-BE 구성(G3B 뒤, g3b_tobe.js --commit), 4 DB 설계(G4A 뒤), 5 화면 설계(G6 뒤)

## GENWAIT 승인 대기 정체
1. state.json status waiting 이고 updatedAt 뒤로 approvals.jsonl 에 그 point 기록이 없는 곳을 찾는다. 대기 시간 = 지금 시각 - updatedAt(실측값만 적음).
2. 판정
   - 앞 단계(waiting.after) steps 가 done 이 아님: 상태 파일이 어긋난 것이다. flow.js run 의 저장 순서를 읽고 결함이면 flow.js 수정 안(L2).
   - 지점 3 에서 tobe_proposal.json status confirmed 인데 대기: flow.js 187~191줄 이미 확정 분기가 못 잡은 것이다. autoConfirmed 값과 confirmed 칸을 근거로 flow.js 수정 안.
   - 그 밖 정상 대기: 사람 확정 지점이다. 개선안을 올리지 않고 summary 에 지점 번호, 이름, 대기 시간, 확정 명령(waiting.how)을 적는다. VMO 가 대신 확정하지 않는다(플랜 결정 D18, D26).
   - project.json generative.testMode true 인데 대기: 시험 모드 자동 확정이 돌지 않은 것이다. flow.js 146줄 test 판정 근거로 수정 안.

## GENGATE 단계 게이트 실패
1. state.json status blocked 와 steps 의 status failed 단계를 모은다. 같은 단계, 같은 why 는 1건으로 센다. summary 첫 줄에 '항목 n개 = 원인 m개'를 적는다.
2. 원인마다 steps.<단계>.tail 과 그 모듈 소스를 읽는다. 모듈 단독 재실행 `node tools/Harness/generative/<모듈> <루트>` 는 A 등급으로 할 수 있다. 흐름 전체 재실행(flow.js --from)은 하지 않는다.
3. 판정
   - 입력 산출물 없음, 앞 단계 결과 파일 깨짐: 앞 단계 모듈 결함이면 그 모듈 수정 안, 사람 입력(G1 답)이 비었으면 결정 목록(Doc/verify/_TWO_SCREENS_DECISIONS.md 양식) 안.
   - 게이트 검사 결함(검사가 틀리게 실패): 모듈 검사 수정 안. 검사를 약하게 고쳐 통과시키는 안은 올리지 않는다.
   - 종료 코드 2, 시간 초과(flow.js 90줄 600초): 환경 원인이면 env 로 summary 에 적는다.
   - G3B tobe_proposal.json 막힘: statusText 를 인용해 g3b_tobe.js 또는 결정 목록 안.
4. 원천에서 확인하지 못한 원인은 올리지 않고 summary 에 '미확인'으로 적는다.

## 고칠 때 조건
- 확정 지점 승인(--approve)과 approvals.jsonl 쓰기는 하지 않는다. 사람이 정함(flow.js 8줄).
- 모듈을 고치면 `node tools/Harness/generative/flow.js --selftest` 와 `node tools/VibeManager/test/t_gen_flow.js` 를 verify 에 넣는다.

## verify 순서
1. `node tools/Harness/generative/flow.js --selftest` 전부 PASS
2. 고친 모듈의 --selftest 가 있으면 PASS
3. `node tools/Harness/generative/flow.js <루트> --status --json` 으로 그 단계 status 확인(반영 전 값 → 반영 뒤 값)

## 기록
- targets = tools/Harness/generative/flow.js, tools/Harness/generative/g*.js, Doc/verify/_TWO_SCREENS_DECISIONS.md

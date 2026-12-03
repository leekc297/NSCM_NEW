# VMO 작업 영역 GENCAND: 생성기 추가와 속도 개선

2026-11-30 사용자 지시: VM, VMW, VMO 에서 작업을 진행한 뒤 필요하면 VMO 가 판단해 생성기를 추가하고, 한 번 작업한 뒤에는 VM 이 스스로 속도를 개선한다.

## 입력
- 묶음 1개 = tools/Harness/verify/gen_candidate_scan.py 결과(.vibe/orch/selfcheck/work_GENCAND.json)의 clusters 항목
  - G1 요청 작업, G2 업무 AI 단계, G3 VMO AI 작업, G4 느린 스크립트 단계, G5 적용한 생성기의 효과 없음
  - runs(실행 횟수), sec_avg, sec_total, tools(도구별 횟수), samples(AI 가 그 자리에서 만든 스크립트), refs(실행 로그). 로그에 요청 글과 AI 가 한 일이 있다

## 할 일(입력 항목 전부)
1. refs 로그를 읽어 AI 가 한 일을 나눈다.
   - 정해진 순서로 되풀이되는 일(자료 찾기, DB 조회, 파일 읽어 표 만들기, 서식 맞추기, 건수 대조) = 생성기 대상
   - 판단, 문장 작성, 원인 추정 = AI 에 남김
2. 생성기로 바꿀지 판단한다. 아래를 다 만족할 때만 개선안을 올린다. 아니면 summary 에 '안 함: 사유'로 적는다.
   - 다음에도 나올 작업임. 화면 ID, 기간 같은 값만 바뀌는 요청이거나 업무 메뉴의 단계
   - 되풀이되는 일이 sec_avg 의 30% 이상임. 로그의 시각, 도구 호출로 셈. 세지 못하면 '미측정'이라 적고 올리지 않음
   - 같은 일을 하는 도구가 이미 없음. tools/ 와 quick.json, steps.json, tools/Harness/rules/vmo_generators.csv 를 찾아 확인. 있으면 새로 만들지 않고 그 도구를 쓰게 연결하는 안을 올림
   - 다른 세션이 그 파일을 고치는 중이 아님(요청 앞 목록 orch-busy.js, git status, plan_state.json 의 남은 계획). 겹치면 '보류'로 적음
3. 개선안 1건에 넣을 것
   - 생성기: 새 도구는 `tools/Gen/<이름>.py`. `--selftest` 포함. 입력이 없거나 오래되면 빈 결과를 내지 않고 이유를 출력하고 종료 코드 1 이상
   - 연결: 업무 단계면 quick.json, steps.json 에서 AI 단계 앞에 생성기 단계를 넣고 AI 단계는 생성기 결과를 읽어 남은 판단만 하게 지시문을 고침. 요청 작업이면 다음 요청에서 먼저 쓰도록 run-rule.js 나 해당 지시문에 한 줄 추가
   - 대신 쓰는 길: 생성기가 실패하면 종전 AI 방식으로 이어짐
   - 등록: tools/Harness/rules/vmo_generators.csv 에 1행. key = 묶음 key 그대로, baseline_sec = sec_avg, baseline_n = runs, steps = 더한 작업 ID(빈칸으로 구분), applied_at = 반영 시각(date 실행값), status = active
4. G5 는 로그와 생성기 결과를 보고 원인을 적는다. 고칠 수 있으면 고치는 안, 효과가 없으면 종전 방식으로 되돌리고 status 를 off 로 바꾸는 안을 올린다.
5. G4 는 느린 원인(같은 조회 반복, 전체 다시 읽기, 순차 실행)을 로그와 코드에서 확인한 뒤 올린다.
6. 최대 3건. 남은 것은 summary 끝에 '남은 후보: key 목록'.

## 지킬 것
- 할 일을 빼서 빠르게 하지 않는다. 결과가 종전과 같아야 한다(KEEP A-13).
- 요청한 사람의 확인, 승인 단계는 건너뛰지 않는다. DB 쓰기, 메일, git 원격 작업을 생성기에 넣지 않는다.
- {{feRoot}}, {{beRoot}}, {{asisSrcRoot}}, 실행 hook, .claude/settings, 접속 정보와 계정은 고치지 않는다.
- tools/Harness/rules/gen_candidate_ignore.csv 에 있는 작업은 다른 세션이나 사람이 맡은 것이다. 다시 올리지 않는다.

## verify 순서
1. 생성기 --selftest ALL PASS
2. 결과 대조: 지난 작업(refs) 1건 이상의 입력으로 생성기를 돌려 지난 결과와 항목, 건수를 비교. 다르면 반영하지 않음. 지난 결과 파일이 없으면 '대조 미실행'으로 적고 status 를 trial 로 등록
3. 소요: 같은 입력으로 생성기 실행 시간을 재서 baseline_sec 와 함께 적음
4. python tools/Harness/verify/gen_candidate_scan.py --selftest ALL PASS, python tools/Harness/verify/engine_selfcheck.py PASS, quick.json 이나 steps.json 을 고쳤으면 node tools/VibeManager/test/run_all.js PASS

## 기록
- Doc/verify/_ENGINE_MASTER.md 에 '- MM-DD HH:MM 추가:' 한 줄(시각은 date 실행값). 적용 전 초, 적용 뒤 초, 대조 건수를 적음

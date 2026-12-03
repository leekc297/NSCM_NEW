# VMO 작업 영역 CHKSPEED: CheckList 속도 저하

2026-11-30 사용자 지시 '탐지기 넣기'. 세션 0af975be 가 11-29~30 에 손으로 찾던 속도 원인을 VMO 가 찾는다.

## 입력
- 묶음 1개 = tools/Harness/verify/chkspeed_scan.py 결과(.vibe/orch/selfcheck/work_CHKSPEED.json)의 clusters 항목 1개. 화면별 마지막 전체 실행에서 잰 값이다.
  - P1 단계 증가, P2 시간 제한에 잘림(결과 누락), P3 작업자를 못 늘림, P4 같은 시험 느려짐, P5 도구 밖 빈 시간, P6 차례로 돈 읽기 시험, P7 결과 없이 끝난 도구에 쓴 시간, P8 조회조건 순회
  - P8 = 같은 실행 시험의 waitWhy(rows, noResp) 초 합 300초 이상, 또는 조회 횟수가 앞 전체 실행 중앙값의 2배 이상. samples 첫 줄 = 조회 횟수, cond_plan.json 유무(scan 시각 기준), '빠짐 n건'(waitWhyDrop 합 = 기록에서 잘린 대기, 초 합은 그만큼 적게 잡힘). 다음 줄부터 시험별 제목, 사유별 초. 조건 계획(tools/E2E/lib/condplan.ts)이 0행 후보를 건너뛰는지 먼저 본다.
- 실행 로그 = .vibe/logs/<run_at>_<화면>_*.log. 부하 표본 = Doc/verify/<ID>/e2e/load_samples.csv(30초 간격). FE 개발 서버 CPU 는 orch-watch.js R16 이 따로 본다.
- 실행기 = run_verify.py, e2e_shard.py, eg_chain.py, engine_selfcheck.py, e2e_suite.py, prereq.py, tools/AsisLive

## 할 일(입력 항목 전부, 범위부터 확정)
1. 입력 항목 전체를 원인별로 묶고 같은 원인은 1건으로 센다. summary 첫 줄에 '항목 n개 = 원인 m개'를 적는다.
2. 이미 고친 원인인지 본다. 실행 시각(run_at) 뒤의 Doc/verify/_ENGINE_MASTER.md, tools/VibeManager/CHANGELOG.md 기록과 실행기 코드의 주석을 읽는다. 고쳐졌으면 개선안을 올리지 않고 summary 에 '반영됨(기록 줄)'로 적는다. 다음 실행에서 효과를 잰다.
3. 남은 원인은 로그와 코드에서 시간이 쓰인 곳(파일:줄)을 확인한다. 로그로 확인하지 못하면 '미확인'과 더 남길 기록을 적는다.
4. 원인 1개에 개선안 1건. 판정 결과가 같은 대체 방법만 올린다(시험, 확인 항목을 빼거나 시간 제한만 줄이는 안은 올리지 않음). 동시에 돌리는 안은 쓰기 차단, 실패분 다시 돌림, 지난 결과와 대조하는 방법을 before_after 에 적는다.
5. 환경(사용자가 쓰는 프로그램의 메모리, AS-IS DB 응답)이 원인이면 고치지 않고 값과 시각만 summary 에 적는다.
6. 3건을 넘는 원인은 summary 둘째 줄에 '남은 원인: key 목록'으로 적는다. 다음 진단이 이어서 한다.

## 고칠 때 조건
- 작업자를 늘리는 CPU, 메모리 기준(e2e.config.json)과 사용자 설정은 부하 표본 없이 바꾸지 않는다.
- {{feRoot}}, {{beRoot}}, {{asisSrcRoot}} 은 고치지 않는다. CheckList 는 직접 돌리지 않는다.

## verify 순서
1. 고친 파일의 --selftest ALL PASS, python tools/Harness/verify/engine_selfcheck.py PASS
2. python tools/Harness/verify/chkspeed_scan.py --selftest ALL PASS
3. 다음 CheckList 뒤 같은 화면의 같은 kind 묶음이 없어졌는지 확인(그 전에는 '효과 미측정'으로 적음)

## 기록
- Doc/verify/_ENGINE_MASTER.md 에 '- MM-DD HH:MM 추가:' 한 줄(시각은 date 실행값)

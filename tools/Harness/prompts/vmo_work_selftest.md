# VMO 작업 영역 SELFTEST: 자가 시험 없는 검증 도구

VMO 개선안 20261204040426_SELF. 종전 발굴 D4(improve_discover.py)는 자가 시험 없는 도구 전부를 묶음 1개로 올려 진단 1회에 개선안 1건이라 묶음이 줄지 않았다(12-04 64파일). 도구마다 묶음 1개로 나눠 이 영역이 맡는다.

## 입력
- 묶음 1개 = tools/Harness/verify/selftest_scan.py 결과(.vibe/orch/selfcheck/work_SELFTEST.json)의 clusters 항목. key = S1|<파일>
- prio 1 = HEAD 뒤 내용 변경과 새 파일, 2 = 최근 3일 커밋 내용 변경, 3 = 나머지. 파일 시각만 바뀐 것과 줄 끝 CR 만 바뀐 것은 내용 변경이 아님

## 할 일
1. 진단 1회에 3파일까지 맡는다. prio 가 작은 것부터, 같은 prio 는 파일 이름 순서.
2. 파일마다 main, 인자 처리, 판정 함수를 읽고 고정 표본으로 시험할 순수 함수(입력 → 판정)를 고른다. 파일:줄을 적는다.
3. 개선안 1건에 파일 1개. 개선안 내용:
   - `--selftest` 인자를 main 에서 받아 `selftest()` 를 부르고, 끝에 `ALL PASS` 또는 `SOME FAIL` 을 찍고 0 또는 1 로 끝냄
   - 표본은 코드 안 고정 값이나 임시 폴더(tempfile)만 씀. DB 접속(connect), 사내 DB, 저장소 파일 쓰기, 네트워크, 서버 호출 없음
   - 표본마다 기대값을 적고, 표본 1개를 뒤집으면 FAIL 이 나는지 확인 방법을 verify 에 적음
   - engine_selfcheck.py SELFTEST_PY 가 자동으로 돌리는 꼴(`'--selftest' in sys.argv` 또는 `sys.argv[1] == '--selftest'`)을 씀
4. 자가 시험을 만들 수 없는 도구(DB 접속이 판정의 전부, 일회성 이관 스크립트, 다른 도구의 얇은 실행 껍데기)는 개선안 대신 tools/Harness/rules/selftest_scan_ignore.csv 행 추가안을 올린다. evidence 칸에 근거 파일:줄을 적는다. 근거 없는 행은 selftest_scan.py 가 적용하지 않는다.
5. 이미 `--selftest` 가 들어간 도구는 다음 실행에서 묶음이 없어진다. 개선안을 올리지 않는다.

## 고칠 때 조건
- 도구의 판정, 출력 파일, 종료 코드를 바꾸지 않는다. selftest 함수와 main 의 `--selftest` 분기만 더한다.
- 다른 작업 영역(CHECKER, FACTS, LOCKFACTS, CHKSPEED, GENCAND 등)이 맡은 파일도 자가 시험 추가는 이 영역이 맡는다. 판정 변경이 필요하면 고치지 않고 followups 로 적는다.

## verify 순서
1. python <고친 파일> --selftest → ALL PASS, python -m py_compile <고친 파일>
2. python tools/Harness/verify/selftest_scan.py --selftest → ALL PASS, 실행 결과에서 그 파일 묶음이 없어짐
3. python tools/Harness/verify/engine_selfcheck.py PASS(SELFTEST_PY 신규 실패 0)

## 기록
- Doc/verify/_ENGINE_MASTER.md 에 '- MM-DD HH:MM 추가:' 한 줄(시각은 date 실행값)

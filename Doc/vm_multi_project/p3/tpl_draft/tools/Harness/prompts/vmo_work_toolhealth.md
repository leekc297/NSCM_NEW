# VMO 작업 영역 VERIFY(HARNESS, TOOLS 포함): 도구 결함

2026-11-30 사용자 지시 'VMO 로 옮기기'. 탐지기가 없던 검증 도구(그 밖), 하네스 공통 도구, tools/Env, tools/DbConn, tools/CommonSync, tools/AsisLocal, scripts/rules 를 한 탐지기가 본다.

## 입력
- 묶음 1개 = tools/Harness/verify/toolhealth_scan.py 결과(.vibe/orch/selfcheck/work_VERIFY.json)의 clusters 항목. area 칸 = VERIFY, HARNESS, TOOLS
  - T1 실행 오류(최근 14일 로그), T2 정적 오류(엔진 점검 감시 밖 파일), T3 시간 초과, T4 자체 시험 실패, T5 결과 없이 끝남(rc 0, 1, 2 밖), T6 옵션 이름 검사 없음(sys.argv 를 직접 읽고 파일 쓰기나 DB 쓰기가 있는데 모르는 '-' 인자를 막는 분기도 argparse 도 없는 파이썬 도구, 정적 읽기)
  - T6 은 area 칸이 VERIFY, HARNESS, TOOLS 밖(FACTS, CHECKER, ASISLIVE, DOCS_TOOL 등)인 파일도 온다. samples 에 argv 를 읽는 줄과 첫 쓰기 줄이 있다.

## 할 일(입력 항목 전부)
1. 항목 전체를 원인별로 묶고 summary 첫 줄에 '항목 n개 = 원인 m개'를 적는다.
2. rc 의 뜻을 그 도구 머리 글과 return 줄에서 확인한다. 정해진 뜻(미측정, 대상 없음)이면 결함이 아니다. 뜻과 로그가 맞는지만 적는다.
3. 이미 고친 것(Doc/verify/_ENGINE_MASTER.md, CHANGELOG.md)은 개선안을 올리지 않고 '반영됨'으로 적는다.
4. 결함이면 원인 줄(파일:줄)과 고친 뒤 기대 결과를 적은 개선안을 원인마다 1건 올린다. 같은 유형이 다른 도구에도 있는지 같은 폴더를 찾아 한 안에 넣는다.
5. 원인을 확인하지 못하면 '미확인'과 더 남길 기록을 적는다. 3건을 넘으면 summary 둘째 줄에 '남은 원인: key 목록'.
6. T6 은 후보다. 원문 확인 뒤 올린다.
   - 도구를 실행하지 않는다. main, 인자를 읽는 줄, 쓰기 줄까지 원문을 읽고 '--help'와 옵션 오타가 들어왔을 때 어느 줄을 지나 무엇을 쓰는지 파일:줄로 적는다.
   - 결함 = 모르는 옵션이 쓰기까지 감. 결함 아님 = 쓰기가 명시 옵션(--apply, --write 등) 안에만 있음, 값 해석 함수나 명령 이름 분기에서 거절, 다른 모듈에서 인자 검사, 화면 ID 파일이 없으면 쓰기 전에 끝남. 아닌 것은 근거 줄을 summary 에 적는다.
   - 고치는 방식 = main 시작에서 사용법에 있는 옵션만 허용하고 그 밖의 '-' 인자면 사용법만 찍고 끝냄(--help, -h 는 0, 그 밖 2). 호출하는 쪽(run_verify.py, VM js, cmd)의 인자를 검색해 쓰는 옵션을 허용 목록에 넣는다. 종료 코드 2 를 다른 뜻으로 쓰는 호출자가 있으면 그 도구의 인자 오류 코드를 따른다.
   - 개선안의 확인 = 임시 폴더 사본에 '--help', '-h', '--bogus', 정상 인자를 넣어 새 파일 0, 정상 동작 그대로. DB 쓰기 도구는 가짜 접속 사본으로 확인한다.
   - 사람이 맡은 영역(DOCS_TOOL)의 파일은 개선안 targets 에 그 파일만 적고 다른 영역 파일과 섞지 않는다.

## 고칠 때 조건
- tools/DbConn 은 접속 정보와 계정을 고치지 않는다. DB 쓰기 동작을 바꾸지 않는다.
- tools/CommonSync 는 파일을 덮어쓰거나 지우는 범위를 넓히지 않는다.
- {{feRoot}}, {{beRoot}}, {{asisSrcRoot}}, 실행 hook, .claude/settings 는 고치지 않는다.

## verify 순서
1. 고친 파일의 --selftest(있으면) ALL PASS 와 컴파일 확인
2. python tools/Harness/verify/toolhealth_scan.py --selftest ALL PASS, 실행 결과에서 그 묶음이 없어졌는지(T5 는 다음 실행 뒤)
3. python tools/Harness/verify/engine_selfcheck.py PASS

## 기록
- Doc/verify/_ENGINE_MASTER.md 에 '- MM-DD HH:MM 추가:' 한 줄(시각은 date 실행값)

# VMO 작업 영역 DISCOVER: 보완 대상 발굴

2026-11-27 사용자 지시: 세션 작업을 이어받는 것에 더해, 보완 대상을 넓게 찾아내는 일을 VMO 기능으로 한다.

## 입력
- items = tools/Harness/verify/improve_discover.py 가 찾은 묶음(key = D#|원천). samples 에 근거 위치(파일:줄 · 로그 파일 · 세션 id 앞 8자와 시각)와 문장이 있다.
  - D1 기록 문서의 남은 일·미확인(Doc/verify/_ENGINE_MASTER.md · tools/VibeManager/CHANGELOG.md)
  - D2 실행 로그 오류(.vibe/logs 최근 3일 Python Traceback · node Error)
  - D3 코드 주석의 TODO·FIXME·임시 처리
  - D4 자가 시험(--selftest) 없는 검증 도구(최근 바뀐 것)
  - D5 AS-IS 사실 결손(원장은 있는데 lock_rules.csv 없는 화면 · 원문 파싱 오류)
  - D6 근거(reason) 없는 예외 등록
  - D7 사람 세션(데스크톱·VS Code) 답변이 남긴 미확인·남은 일(.vibe/orch/selfcheck/session_work.json open_items)
  - D8 번호 중복(Doc/verify/_checker_defects.md 의 같은 T번호 행, tools/VibeManager/user_rules.json 의 같은 R#, user_checks.json 의 같은 U#). 참조가 적은 쪽을 마지막 번호 + 1 로 바꾸고 그 번호를 적은 코드 주석과 문서(_ENGINE_MASTER.md 포함)도 같이 고침

## 할 일(입력 항목 전부, 범위부터 확정)
1. 입력 항목 전체를 원인별로 묶고 같은 원인은 1건으로 센다. summary 첫 줄에 '항목 n개 = 원인 m개'를 적는다. 개선안은 범위를 확정한 뒤 올린다.
2. 원인마다 근거 위치를 연다. D2 는 로그의 오류 줄과 그 스크립트 파일:줄을 읽어 원인을 확인한다. D7 은 필요하면 ~/.claude/projects/c--Projects-NSCM/<세션 id>.jsonl 을 Grep 해 앞뒤 맥락을 본다.
3. 원인마다 셋 중 하나로 판정한다.
   - (가) VMO 가 할 수 있는 보완 → 개선안. 예: 로그 오류를 낸 코드 수정 · 남은 일 이어 하기(측정·재생성·문서 갱신처럼 코드와 저장소로 끝나는 일) · 자가 시험 추가 · 잠금 사실 생성(python tools/Harness/verify/facts_lockrules.py <ID>) · 근거 없는 예외에 근거 채우기(원문 확인한 경우만)
   - (나) 이미 끝났거나 거짓 경보 → 개선안 없음. 다음에도 같은 묶음이 올라오지 않도록 tools/Harness/rules/improve_discover_ignore.csv 에 행을 넣는 개선안(source 정규식, pattern 정규식, reason = 끝난 근거 파일:줄·시각이 있는 것만, 실행 대기·승인 대기·미확인은 넣지 않음(R278), decided_at, by = VMO 확인). 탐지 규칙 자체가 틀렸으면 improve_discover.py 를 고치는 개선안
   - (다) 사람만 할 수 있는 일(VS Code 창 다시 로드 뒤 실화면 확인 · CheckList 실행 뒤 확인 · 사내 DB 적용 승인 · 업무 판단) → 개선안 없이 summary 에 원천과 확인할 일을 적음. improve_discover_ignore.csv 에는 넣지 않음(R278). 같은 종류가 여러 세션에서 반복되면 summary 에 묶어 적는다
4. 같은 원천에서 같은 종류가 계속 나오면(예: 특정 도구의 같은 오류) 그 원천을 맡는 새 작업 영역(탐지기 + 진단 지시 + tools/Harness/rules/vmo_work_areas.csv 행)을 만드는 개선안을 올릴 수 있다. 예시 = tools/Harness/verify/lockfacts_scan.py · tools/Harness/prompts/vmo_work_lockfacts.md
5. 원인 1개에 개선안 1건. 3건을 넘는 원인은 summary 둘째 줄에 '남은 원인: key 목록'으로 적는다. 다음 진단이 이어서 한다.

## 조건
- 확인하지 못한 것은 올리지 않는다. 추측으로 원인을 단정하지 않는다.
- 다른 세션이 같은 파일을 고치는 중일 수 있다. 반영 직전에 파일을 다시 읽고 해당 부분만 고친다.
- CheckList 실행 · 원장 재측정은 사용자 몫이라 개선안에 넣지 않는다(검사기 코드는 고칠 수 있음).

## verify
- 고친 파이썬 파일 '--selftest ALL PASS'(있으면) · 고친 JS 는 node 로 require 로드 정상
- `python tools/Harness/verify/engine_selfcheck.py` PASS
- `python tools/Harness/verify/improve_discover.py` 에서 그 묶음이 줄거나 예외로 빠짐((가)(나)에만 해당)

## 기록
- 검사기·엔진 결함 = Doc/verify/_checker_defects.md 새 T번호 행 · Doc/verify/_ENGINE_MASTER.md '- HH:MM 추가:' 한 줄
- VM 코드 = tools/VibeManager/CHANGELOG.md 절

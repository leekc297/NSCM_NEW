# VMO 작업 영역 ASISLIVE: AS-IS 실측(런처) 실패

2026-11-28 개선안 20261128031615_SELF 로 세션 0af975be(11-14~15 실행 잠금 갱신, 체크 상자 기록 cT/cF 대소문자, 수정 모드 셀 클릭)와 세션 fb1fbaaf(11-26 SSP0020 메뉴 0건, warm_menu 추가)가 손으로 하던 실측 실패 보완을 VMO 가 맡는다.

## 입력
- 묶음 1개 = tools/Harness/verify/asislive_scan.py 결과(.vibe/orch/selfcheck/work_asislive.json)의 clusters 항목 1개.
  - kind: A1 화면 열기 실패(no response, UI thread busy, 어셈블리 로드), A2 메뉴·권한(메뉴 목록 비어 있음, ProgramID not in this user's menu, 메뉴 50개 미만), A3 증거 미측정, A4 실행 잠금 대기 초과·실행 겹침, A5 조건 설정 실패, A6 호스트 종료, A0 분류 안 됨
  - remain = 마지막 실패 뒤 성공 실행이 없는 화면. resolved = 뒤 실행이 성공한 화면. later_other = 뒤 실행이 다른 사유로 실패한 화면
  - refs = 실행 폴더의 run.json, acts.json, _overlap_runs.csv 행. refs 첫 칸이 'S13 U29' 면 사용자 지적 점검(로그인 계정, 메뉴 수)도 같은 실행을 잡고 있음
- 실행기 = tools/AsisLive(asis_live_run.py, asis_live_scen_run.py, asis_live_scen_values.py, asis_live_proof_answers.py, asis_live_msg_cover.py, 호스트 AsisLiveHost.cs). 진행 기록 Doc/verify/_ENGINE_MASTER.md

## 할 일(입력 항목 전부, 범위부터 확정)
1. 입력 항목 전체를 원인별로 묶고 같은 원인은 1건으로 센다. summary 첫 줄에 '항목 n개 = 원인 m개'를 적는다. 개선안은 범위를 확정한 뒤 올린다.
2. 항목마다 remain 화면부터 run_dir 의 run.json(status, why, user_id, main.menu_count, started, ended, exit), 호스트 로그, calls.json 을 읽는다. resolved 만 있는 묶음은 해소 실행(ok_at)과 실패 실행의 차이만 확인하고 고치지 않는다.
3. 원인마다 셋 중 하나로 분류한다.
   - 실행기 결함: tools/AsisLive 코드가 원인. 예: 실행 잠금(_run.lock)을 잡은 뒤 잠금 시각을 갱신하지 않아 겹친 실행이 생김(11-14 23:27), 체크 상자 실행 기록 cT/cF 를 대소문자 때문에 미실행으로 셈(11-14 23:02), 수정 모드인데 시트 잠금이 안 풀림(11-15 06:30), 메뉴 첫 조회 대기 부족(11-26 warm_menu)
   - AS-IS 환경: DB 첫 조회 캐시, 서버 응답 없음, 런처 빌드·어셈블리 경로, 모달 창. GSCM 원문 동작이 원인인 경우도 여기에 둔다
   - 계정·권한: 로그인 계정이 harness.json asisLiveUser 와 다름, Guest, 메뉴 권한 없음
4. 실행기 결함이면 tools/AsisLive 를 고치는 개선안을 올린다. 원인 줄(파일:줄)과 고친 뒤 기대 결과를 적는다.
5. AS-IS 환경이나 계정·권한이 원인이면 고치지 않고 근거(run.json 경로, 로그 줄, 시각)만 summary 에 적는다. 계정 문제는 사용자 지적 점검 U29 결과와 같이 적는다.
6. 원인을 로그와 코드에서 확인하지 못하면 개선안을 올리지 않고 '미확인'과 더 볼 파일을 적는다.
7. 원인 1개에 개선안 1건. 3건을 넘는 원인은 summary 둘째 줄에 '남은 원인: key 목록'으로 적는다. 다음 진단이 이어서 한다.

## 고칠 때 조건
- AS-IS 원문(GSCM/), 계정·비밀값(.env.asis 등), harness.json asisLiveUser 는 고치지 않는다.
- 다른 화면 실측 결과를 바꾸면 안 된다. 고친 곳에 근거(화면ID, run 폴더)를 주석으로 남긴다.
- 실측 재실행은 직접 하지 않는다. 결과 JSON 에 다시 잴 화면 1개를 적고 VMO 재수행 요청으로 맡긴다.
- 반영 직전에 파일을 다시 읽고 해당 부분만 고친다. 다른 세션이 같은 파일을 고치고 있으면 그 변경을 지우지 않는다.

## verify 순서
1. 고친 파일 `python -m py_compile tools/AsisLive/<파일>.py` 오류 0. 호스트(AsisLiveHost.cs)를 고쳤으면 빌드 결과를 적는다
2. `python tools/Harness/verify/asislive_scan.py --selftest` ALL PASS
3. 해당 화면 1개 실측 재실행 요청(VMO 재수행). 재실행 뒤 `python tools/Harness/verify/asislive_scan.py` 로 그 화면이 remain 에서 resolved 로 옮겨졌는지 확인

## 기록
- Doc/verify/_ENGINE_MASTER.md 에 '- HH:MM 추가:' 한 줄(시각은 date 실행값)
- targets = tools/AsisLive/<고친 파일> · Doc/verify/_ENGINE_MASTER.md

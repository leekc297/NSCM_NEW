# VMO 작업 영역 FACTS: AS-IS 사실 추출기 미해결 값

2026-11-28 개선안 20261128093534_SELF 로 세션이 손으로 하던 AS-IS 사실 추출기 보완(tools/AsisFacts/README.md:46-64 끔/켬 대조 기록)을 VMO 가 맡는다. 잠금 사실 해석은 LOCKFACTS 영역이 맡는다.

## 입력
- items = tools/Harness/verify/facts_scan.py 가 AS-IS 사실(Doc/asisfacts)에서 찾은 미해결 묶음.
  - UNRESOLVED: endpoint_usage.csv 호출 대상 SP·쿼리 ID 미정(후보식 모양으로 묶음)
  - WRAPS_FOX_REQUEST: 요청 객체 전달 지점(전파 경로 via 로 묶음)
  - BIZ_NOT_FOUND: FoxBizRequest 대상 BLL 메서드 없음(key 로 묶음)
  - COMBO_UNRESOLVED: screens/<ID>/combo_src.csv unresolved 칸(사유 문구로 묶음)
  - TOBE_PACK: TO-BE 화면 사실(Doc/tobefacts/screens) Pack 멈춤. 사유 4종 = _index.csv 없음 또는 0행, dts_sheets 열 없음(추출 뒤 Pack 미완료), 화면 <ID>_summary.md 없음, summary.md 가 _index.csv 보다 10분 넘게 오래됨. 묶음은 건수와 상관없이 맨 앞에 옴(facts_scan.py 22-24행)
    - 확인 파일 = Doc/tobefacts/screens/_index.csv(열, 행 수, 수정 시각), 그 화면 <ID>_summary.md 수정 시각, Doc/tobefacts/crosscheck_report.csv(교차검증 불일치), tools/TobeFacts/run.ps1(1/3 추출 → 2/3 교차검증 → 3/3 화면별 Pack)
    - 원인 후보 = run.ps1 이 2/3 교차검증 또는 3/3 Pack 에서 끝남(T669, T670), Pack 이 일부 화면만 씀. samples 의 file 은 GSCM/ 원문이 아니고 Doc/tobefacts 경로임
    - run.ps1 과 추출기는 실행하지 않는다(재추출은 prereq.py P5 가 화면마다 돌림). 원인과 확인한 시각, 열 값을 summary 와 개선안 evidence 에 적고, 조치는 run.ps1 또는 tools/TobeFacts/src 보완 개선안으로 올린다
  - samples 에 화면, 메서드:줄, 원문 파일(GSCM/…), 후보식 또는 사유
- totals = 예외 적용 전 원시 건수(commented=0). endpoint_usage_summary.txt 의 같은 상태 값과 맞아야 함(INPUT_*, TOBE_PACK 제외)
  - totals.TOBE_PACK: 멈춘 화면 사실 건수. null 은 미측정(_index.csv 가 30분 안에 바뀌어 추출 중으로 봄). endpoint_usage_summary.txt 와 비교하지 않는다
  - totals.INPUT_MIXED: 추출 결과 13종 csv(facts_scan.py MIX_CSV) 중 endpoint_usage.csv 보다 새 파일 수. 1 이상이면 재추출이 끊겼거나 도는 중임
  - totals.INPUT_STALE: 추출기 소스(tools/AsisFacts/src/*.cs, asisfacts.json) 중 endpoint_usage.csv 보다 새 파일 수. 1 이상이면 items 는 고치기 전 소스의 추출 결과임
  - totals.INPUT_ORDER: files.csv, calls.csv, members.csv 에서 파일 경로 순이 깨진 파일 수와 seq 가 줄어드는 행 수의 합(csv 별 값은 work_FACTS.json input_order). 0 이 정상, null 은 미측정. 0 이 아니면 추출기 병렬 쓰기(tools/AsisFacts/src/Program.cs ForOrdered, 결과 쓰기 순서)부터 본다. 추출기는 실행하지 않는다
- 추출기 = tools/AsisFacts/src(C# · Semantic.cs 의미 분석) · 의미 분석 도우미 tools/Harness/verify/asis_sem.py · 콤보 원천 tools/Harness/verify/facts_combosrc.py · 그 밖 facts_*.py
- 이력 = tools/AsisFacts/README.md(의미 분석 절) · Doc/verify/_checker_defects.md · Doc/verify/_ENGINE_MASTER.md

## 할 일(입력 항목 전부, 범위부터 확정)
1. 입력 항목 전체의 samples 원문 파일 그 줄과 앞뒤 40줄을 읽어 값을 못 정한 원인을 확인한다(변수 대입 위치, 매개변수 전파, 외부 DLL, 런타임 값). 같은 원인은 1건으로 묶고 summary 첫 줄에 '항목 n개 = 원인 m개'를 적는다. 개선안은 범위를 확정한 뒤 올린다. 아래 2~4 는 원인마다 한다.
2. 셋 중 하나로 판정한다.
   - (가) 추출기가 원문 구조로 풀 수 있음 → 추출기(facts_*.py · asis_sem.py · tools/AsisFacts/src) 보완 개선안
   - (나) 런타임 값(조회 결과, 사용자 입력, 설정 파일)이라 정할 수 없음 → tools/Harness/rules/facts_scan_ignore.csv 에 행을 넣는 개선안(kind,screen,pattern,reason,decided_at,by · reason 에 원문 파일:줄 근거 · by = VMO 원문 확인)
   - (다) 잠금 조건 해석 문제 → LOCKFACTS 영역으로 넘기고 summary 에만 적음
3. 원문에서 확인하지 못한 것은 올리지 않고 summary 에 적는다.
4. INPUT_STALE 또는 INPUT_MIXED 가 1 이상이면 tools/AsisFacts/src 를 고치는 (가) 안은 올리지 않고 원인과 원문 줄을 summary 에 적는다. facts_*.py 보완과 (나) 예외는 그대로 올린다.
5. 원인 1개에 개선안 1건. 반영도 1건씩 한다. 이번에 올리지 못한 원인은 summary 둘째 줄에 '남은 원인: key 목록'으로 적는다.

## 고칠 때 조건
- GSCM/ 원문은 고치지 않는다.
- 보완 효과는 같은 입력으로 켬/끔 대조한다(의미 분석 연결이면 `ASIS_SEM_OFF=1` 끔 결과와 켬 결과). 효과 0 이면 되돌린다(README:58·63 사례).
- 다른 화면 결과를 바꾸면 안 된다. 바뀐 행이 근거 화면 밖에 있으면 그 행 원문을 확인해 맞을 때만 둔다.
- Doc/asisfacts 재생성은 tools/AsisFacts/run.ps1 로만 한다. 산출물 CSV 를 손으로 고치지 않는다.
- 고친 곳에 근거(화면 파일:줄)를 주석으로 남긴다. 고친 추출기에 --selftest 가 있으면 시험을 더한다.

## verify 순서
1. 고친 추출기 selftest ALL PASS(있는 경우)
2. 끔/켬 같은 입력 대조 수치(묶음 건수 전 → 후, 바뀐 행 화면 목록)
3. `python tools/Harness/verify/facts_scan.py --selftest` ALL PASS
4. `python tools/Harness/verify/facts_scan.py` 로 그 묶음 건수 감소 또는 예외 건수 증가 확인
5. `python tools/Harness/verify/engine_selfcheck.py` PASS

## 기록
- Doc/verify/_checker_defects.md 표 끝에 새 T번호 행(결함, 원인, 수정, 검증 수치)
- tools/AsisFacts/README.md 의미 분석 절에 전후 수치 한 줄(효과 0 으로 되돌린 것도 적음)
- Doc/verify/_ENGINE_MASTER.md 에 '- HH:MM 추가:' 한 줄(시각은 date 실행값)
- targets = 고친 추출기 파일 · tools/Harness/rules/facts_scan_ignore.csv · Doc/verify/_checker_defects.md · tools/AsisFacts/README.md · Doc/verify/_ENGINE_MASTER.md

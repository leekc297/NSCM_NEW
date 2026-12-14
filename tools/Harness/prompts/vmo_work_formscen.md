# VMO 작업 영역 FORMSCEN: 폼 저장형 생성 시나리오

2026-11-27 세션 28b90713 이 손으로 하던 form_scen_gen 1~8차 보완을 VMO 가 맡는다(VMO 20261127132743_SELF).

## 입력
- items = tools/Harness/verify/formscen_scan.py 가 찾은 묶음.
  - F1 = Doc/verify/<ID>/form_scen_results.json 의 result 가 PASS·NA 아닌 행(why 의 시나리오 ID·MSG번호·cs:줄을 # 로 바꿔 묶음)
  - awaiting_rerun = F1 과 같은데 결과 파일이 form_scen_gen.py·formscen.ts 수정보다 오래됨(고친 뒤 다시 재지 않은 결과)
  - F2 = Doc/verify/<ID>/form_scen_gen.json 의 _pending·_blocked·_delegated·_tobe_missing 항목(why 앞부분으로 묶음)
  - samples 에 화면 · 시나리오 id · msg · meth · why
- 생성기 = tools/Harness/verify/form_scen_gen.py · 실행기 = tools/E2E/lib/formscen.ts · 범위 원장 = tools/Harness/rules/form_scen_scope.csv(사용자 확정)
- 결함 이력 = Doc/verify/_checker_defects.md · 진행 기록 = Doc/verify/_ENGINE_MASTER.md

## 할 일(입력 항목 전부, 범위부터 확정)
1. 입력 항목 전체를 원인별로 묶고 같은 원인은 1건으로 센다. summary 첫 줄에 '항목 n개 = 원인 m개'를 적는다. 개선안은 범위를 확정한 뒤 올린다.
   - 항목마다 samples 의 메서드(meth)와 cs:줄이 가리키는 AS-IS 원문(GSCM/ 아래 화면 .cs)의 그 줄과 앞뒤 40줄을 읽어 원인을 확인한다.
2. 원인마다 셋 중 하나로 판정한다.
   - (가) 생성 패턴 부족(조건을 시나리오로 못 바꿈, 입력 칸·값을 잘못 고름) → form_scen_gen.py 를 고치는 개선안
   - (나) 실행 단계 실패(칸 찾기, 단추 누르기, 문구 읽기) → formscen.ts 를 고치는 개선안
   - (다) 화면 문구·동작이 AS-IS 와 다름 → 화면 보완 대상. 생성기·실행기를 고치지 않고 summary 에 화면ID, 시나리오 id, AS-IS 문구, 화면 문구를 적음
3. TO-BE 미구현·범위 밖은 form_scen_scope.csv 가 사용자 확정 원장이라 쓰지 않고 need-user 로 올린다.
4. awaiting_rerun 묶음은 고친 뒤 다시 재지 않은 결과다. 원문으로 이미 고쳐진 것을 확인하면 개선안을 올리지 않고 summary 에 '재측정 대기'로 적는다.
5. 원문에서 확인하지 못한 것은 올리지 않고 summary 에 적는다.
6. 원인 1개에 개선안 1건. 3건을 넘는 원인은 summary 둘째 줄에 '남은 원인: key 목록'으로 적는다. 다음 진단이 이어서 한다.

## 고칠 때 조건
- 근거 화면 밖 화면의 시나리오 수 변화 0. 일반 규칙으로 고치되 적용 조건을 좁게 잡는다.
- 고친 곳에 근거(화면 메서드:줄)를 주석으로 남긴다.
- form_scen_gen.py selftest 에 시험을 더한다.
- CRLF 파일은 CRLF 를 유지한다(Edit 도구로 고침).
- 같은 파일을 다른 세션이 고치는 중일 수 있다. 반영 직전에 파일을 다시 읽고 해당 부분만 고친다.

## verify 순서
1. `python tools/Harness/verify/form_scen_gen.py --selftest` ALL PASS
2. `python tools/Harness/verify/form_scen_gen.py <ID> --dry` 로 영향 화면마다 시나리오 건수를 고치기 전과 비교. 근거 화면 밖 건수 변화 0
3. `python tools/Harness/verify/formscen_scan.py` 로 그 묶음 건수 감소 또는 awaiting_rerun 전환 확인

## 기록
- Doc/verify/_checker_defects.md 표 끝에 새 T번호 행(결함 · 원인 · 수정 · 검증 수치)
- Doc/verify/_ENGINE_MASTER.md 에 '- HH:MM 추가:' 한 줄(시각은 date 실행값)
- targets = tools/Harness/verify/form_scen_gen.py · tools/E2E/lib/formscen.ts · Doc/verify/_checker_defects.md · Doc/verify/_ENGINE_MASTER.md

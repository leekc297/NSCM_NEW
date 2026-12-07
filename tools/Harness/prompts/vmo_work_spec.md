# VMO 작업 영역 SPEC: 요구 원장(신규 프로젝트) 불일치, 미해결, 원천 없는 행

2026-12-05 VMO 20261205162005_SELF. 플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md 3.8.3절 213줄. 신규 프로젝트는 AS-IS 영역(LOCKFACTS, ASISLIVE, FACTS, FORMSCEN 일부)을 끄고 이 영역을 켠다.

## 입력
- items = tools/Harness/verify/spec_scan.py 결과(.vibe/orch/selfcheck/spec_scan.json)의 clusters. 묶음마다 kind, what, count, refs(원장 파일:줄 키), samples(screen, ledger, ref, text).
  - Q1 미해결 행: row_status = 미해결. text 앞부분 = _summary.json 사유, 뒤 = 원천 원문(raw)
  - Q2 원천 없는 행: source_id 빈 값(사람 또는 AI 초안이 직접 넣은 행), source_id 가 sources.csv 에 없는 행
  - Q3 원천과 원장 불일치: 원천 파일 없음, 원천 파일 바뀜, 원장에 안 들어간 원천 파일, 원천을 다시 읽은 행과 원장 행의 값 다름, 한쪽에만 있는 행
  - Q4 원장 형식: 머리글이 tools/packs/specpack_v1.json 열과 다름, row_status 허용 값(초안, 확정, 미해결) 밖, 키 중복
  - Q5 탐지기 자체 점검: 예외 행(tools/Harness/rules/spec_scan_ignore.csv)의 열 밀림, 정규식 오류, 일치 0건, 원천 다시 읽기 실패
  - Q6 열로 표현 못 한 문장: 원장 행이 아님. 판독기 개선 후보로만 본다
- 원장 = <프로젝트>/Doc/spec/*.csv 와 _summary.json. 원천 위치 = sources.csv(file, page, section). 원천 폴더 = project.json paths.spec
- 원장을 만드는 코드 = tools/packs/spec/doc-spec/gen/spec_build.py(행 배정, 키 중복, 확정 유지), 판독 = spec_xlsx.py(SpecEngine), spec_md.py

## 할 일(입력 항목 전부, 범위부터 확정)
1. 입력 항목 전체를 원인별로 묶고 같은 원인은 1건으로 센다. 묶는 기준은 같은 판독 규칙, 같은 원천 표 형식, 같은 원장 열이다. summary 첫 줄에 '항목 n개 = 원인 m개'를 적는다. 아래 2~4 는 원인마다 한다.
2. sources.csv 로 원천 파일과 위치를 찾아 그 행과 앞뒤 표를 읽는다. 판독 규칙은 spec_xlsx.py SpecEngine 에서 그 열 이름과 허용 값을 Grep 해 확인한다.
3. 종류별로 판정한다.
   - Q1 미해결
     - (가) 원천 문장을 원장 열로 표현할 수 있는데 판독기가 못 읽음: spec_xlsx.py 또는 spec_md.py 를 고치는 안. 두 판독기가 같은 엔진을 쓰므로 spec_crosscheck.py 차이 0 을 verify 에 넣는다.
     - (나) 원천 문서에 값이 빠졌거나 두 뜻으로 읽힘(권한 그룹 없음, 허용 값 밖 동작): 원천 문서는 사람이 쓰므로 고치지 않는다. 결정 목록(Doc/verify/_TWO_SCREENS_DECISIONS.md 양식)에 화면ID, 원천 위치, 원문, 권장 값을 적는 안.
     - (다) 원장에 그 내용을 담을 열이 없음: specpack_v1.json 열 추가 안. 계약 변경이라 core 로 올린다.
   - Q2 원천 없는 행
     - row_status 초안: '요구 원장 작성' 단계의 확정 대기다. 개선안으로 올리지 않고 summary 에 화면ID와 건수만 적는다.
     - row_status 확정: 원천 없이 판정 기준으로 쓰이는 행이다. 결정 목록에 원천 문서 추가 요청을 적는 안.
     - source_id 가 sources.csv 에 없음: spec_build.py --project 재실행으로 없어지는지 먼저 확인한다. 남으면 spec_build.py 를 고치는 안.
   - Q3 불일치
     - 원천 파일 바뀜, 원장에 안 들어간 원천 파일, 한쪽에만 있는 행: spec_build.py --project <프로젝트> 재실행 안. 재실행은 확정 행을 값이 같을 때만 유지하므로 verify 에 확정 유지, 초안으로 되돌림 건수를 _summary.json 에서 읽어 적는다.
     - 값 다름: 원장 CSV 를 사람이 직접 고친 행이면 원천 문서에 같은 값을 넣도록 결정 목록에 적는 안. 판독기 변경 뒤 생긴 차이면 그 판독기 변경 안 번호를 근거로 재실행 안.
     - 원천 판독 미해결인데 원장 상태가 다름: 사람이 상태만 바꾼 행이다. 결정 목록 안.
   - Q4 형식: spec_build.py 또는 원장을 쓴 도구를 고치는 안. 사람이 CSV 를 고친 흔적이면 결정 목록 안.
   - Q5 예외 행: 열 밀림, 정규식 오류는 행을 고치는 안(쉼표가 든 칸은 큰따옴표로 감쌈). 일치 0건은 원장이 바뀌어 필요 없어진 행이면 삭제 안. 원천 다시 읽기 실패는 판독기 오류이므로 spec_xlsx.py, spec_md.py 를 고치는 안.
   - 원천 확인 뒤 판정 기준에서 빼도 되는 행(표지, 머리말, 참고 표)은 spec_scan_ignore.csv 에 행을 넣는 안(screen,ledger,kind,pattern,reason,decided_at,by. reason 에 원천 파일과 시트·절 위치 필수. by = VMO 원천 확인).
4. 원천에서 확인하지 못한 것은 올리지 않고 summary 에 적는다. 생성기나 VMO 가 row_status 를 '확정'으로 바꾸는 안은 올리지 않는다(확정은 사람이 정함, spec_build.py 상태 규칙).
5. 원인 1개에 개선안 1건. 3건을 넘는 원인은 summary 둘째 줄에 '남은 원인: key 목록'으로 적는다.

## 고칠 때 조건
- 원천 문서(project.json paths.spec 아래 파일)는 고치지 않는다.
- 판독기를 고치면 spec_xlsx.py, spec_md.py 의 SAMPLE, EXPECTED 기대값이 바뀌는지 보고, 바뀌면 같은 안에서 기대값과 근거를 함께 고친다.
- 같은 파일을 다른 세션이 고치는 중일 수 있다. 반영 직전에 파일을 다시 읽고 해당 부분만 고친다.

## verify 순서
1. 판독기, 생성기를 고쳤으면 `python -u tools/packs/spec/doc-spec/gen/spec_build.py --selftest` 전부 PASS, `python -u tools/packs/spec/doc-spec/gen/spec_crosscheck.py` 차이 0
2. `python -u tools/Harness/verify/spec_scan.py --selftest` ALL PASS
3. 원장 재실행이 필요한 안이면 `python -u tools/packs/spec/doc-spec/gen/spec_build.py --project <프로젝트>` 뒤 `python -u tools/Harness/verify/spec_scan.py --project <프로젝트>` 로 그 묶음 건수 감소 확인(반영 전 값 → 반영 뒤 값)

## 기록
- targets = tools/packs/spec/doc-spec/gen/spec_xlsx.py, spec_md.py, spec_build.py, tools/packs/specpack_v1.json, tools/Harness/rules/spec_scan_ignore.csv, Doc/verify/_TWO_SCREENS_DECISIONS.md
- 진행 기록 Doc/verify/_ENGINE_MASTER.md 에 '- HH:MM 추가:' 한 줄(시각은 date 실행값)

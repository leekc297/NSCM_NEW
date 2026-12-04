# VMO 작업 영역 FE: UI/DB MODE 화면 게이트 막힘

개선안 20261201160654_VISION(2026-12-03 반영). 세션 밖에서 고친 화면(VS Code 직접 편집, Download & Merge)의 막힌 항목을 그 화면 체인을 돌리기 전에 찾는다.

## 입력
- 묶음 1개 = tools/Harness/verify/fe_gate_scan.py 결과(.vibe/orch/selfcheck/work_FE.json)의 clusters 항목
  - key = `<화면ID>|<규칙 코드>`. kind = check.js 규칙 코드(S00, H01, T03 등) 또는 ERROR(게이트 측정 실패)
  - page = nscm-fe 페이지 폴더, refs = 막힌 자리(파일:줄), files = 기준선(tools/Harness/gate_baseline.tsv) 이후 바뀐 파일
- 대상 = harness.json repairScope 가 DB_FE(UI/DB MODE)일 때 기준선과 내용이 다른 파일이 있는 화면만. DB MODE 는 묶음 0건이라 이 진단이 오지 않는다.
- 게이트 = node tools/Harness/check.js --page <폴더> --json(타입 검사, 린트, --final 안 함). 규칙 정의는 check.js 와 tools/Harness/rules/forbidden.csv

## 할 일(입력 항목 전부)
1. 묶음마다 refs 의 파일:줄과 check.js 의 해당 규칙 코드 줄을 읽어 막힌 사유를 확인한다.
2. 바뀐 파일(files)이 막힘을 만든 것인지 본다. 기준선 전부터 있던 막힘이면 '기준선 전 막힘'으로 summary 에 적고 올리지 않는다(git diff 로 확인).
3. 아래 3가지를 함께 확인한다. 확인하지 못한 것은 '미확인'으로 적는다.
   - 대조표 누락: 페이지 폴더 `__asis-mapping__.md` 가 있는지, Doc/asisfacts/screens/<ID> 의 validation.md, expressions.md 항목이 대조표에 빠짐없이 있는지
   - 참조 화면 패턴 차이: 같은 종류의 코드(조회 조건, 그리드, 저장 흐름, 버튼 처리)를 참조 화면 DMF0004~0006 페이지 폴더와 비교해 다른 곳을 파일:줄로 적는다
   - 신규 화면 필수 3종: Doc/_rules_v2/hooks/ 의 ui-dynamic-property-management, menu-button-dynamic-fetch, ui-category-setup-column-meta 를 읽고 화면이 지키는지 본다(신규 화면, 또는 Doc/gen/<ID> 가 있는 화면만)
4. kind ERROR 는 게이트 도구 쪽 원인(check.js 오류, 시간 초과, 페이지 폴더 구조)을 결과 문구와 check.js 를 직접 돌려 확인한다. 도구 결함이면 VERIFY 영역 도구 결함으로 summary 에 적는다.
5. 개선안은 화면 소스 수정안(targets = nscm-fe 파일)이다. 근거 = 묶음 key, 파일:줄, 규칙 코드 줄. verify = `node tools/Harness/check.js --page <폴더> --json` 의 block 수 반영 전 → 반영 뒤.
6. 최대 3건. 남은 것은 summary 끝에 '남은 묶음: key 목록'.

## 지킬 것
- 화면 소스 수정은 자동 반영 기준을 그대로 따른다. UI/DB MODE(DB_FE)에서만 nscm-fe 를 대상으로 올린다. 진단 시점에 repairScope 가 DB_ONLY 면 개선안을 올리지 않고 summary 에 'DB MODE 라 화면 소스 대상 아님'으로 적는다.
- 공용 컴포넌트(@shared, @foundation)와 shared 기본값은 고치지 않는다. 필요하면 summary 에 적는다.
- 판정을 통과시키려고 check.js 규칙이나 예외 목록을 고치는 안을 올리지 않는다. 규칙 오탐이면 근거를 적어 tools/Harness/rules/fe_gate_scan_ignore.csv 1행(pattern = `<화면ID>\|<규칙>\|`, reason, until, decided_at, by) 추가안으로 올린다.
- --final(타입 검사, 린트) 결과는 이 영역이 보지 않는다. 체인과 세션 종료 게이트가 본다.
- nscm-be, GSCM, 실행 hook, .claude/settings, 작업 모드는 고치지 않는다.

## verify 순서
1. `node tools/Harness/check.js --page <폴더> --json` block 수(반영 전 → 반영 뒤)
2. `python tools/Harness/verify/fe_gate_scan.py --selftest` ALL PASS

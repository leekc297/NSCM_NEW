# 분석 내용 작성 기준 (VMW 업무 UI 설계서, 1단계)

읽는 사람 = 이 화면을 개발, 유지보수하는 개발자. 예전 분석서는 분석 내역을 그대로 나열해 쓰이지 않았다. 같은 기능에 속한 항목을 묶고 정리해서 쓴다. 빠뜨리지 않되 나열하지 않는다.

작업 폴더 = `Doc/UIDesign/<화면ID>/`. 환경 변수 UIDESIGN_DIR 이 있으면 그 폴더 아래 `<화면ID>/`. 아래 경로는 작업 폴더 기준이다.
쓰는 파일은 `content/analysis.json` 뿐이다. 소스, DB, 다른 문서는 고치지 않는다.

## 읽을 것 (전부 읽고 씀)

0. `facts/lookup/lookup.md` 가 있으면 먼저 읽음. 찾지 못함 항목과 lookup 에 없는 것만 검색하고, 폴더를 좁히고 `timeout 20` 을 붙임. 없으면 아래 1~7 로 직접 찾음
1. `plan.json`: 화면 이름, 메뉴, AS-IS 화면 ID, 소스 파일(pageFiles), 분석 문서(docs), 프로시저 파일(procFiles), 캡처(captures). previousContent 가 있으면 예전 내용 참고용
2. `facts/asis_items.csv`: AS-IS 항목. C 입력 요소, E 동작, B 툴바 버튼, S 호출 프로그램, P 팝업, M 메시지, L 잠금 규칙
3. `facts/tobe_items.csv`, `facts/wiring.csv`, `facts/grid.csv`, `facts/auth.csv`, `facts/measures.csv`, `facts/asis_diff.csv`
4. plan.docs 의 분석 문서(있는 것만)
5. pageFiles 의 TO-BE 소스 전체(스타일, 테스트 파일 제외)와 `__asis-mapping__.md`
   - 화면이 쓰는 공통 동작(필수 확인, 행 추가와 삭제, 버튼 권한, 저장 전 확인, 조건 저장)은 `nscm-fe/packages/shared`, `nscm-fe/packages/foundation` 의 해당 파일까지 읽음. src 에 그 경로를 적음
6. procFiles 의 TO-BE 프로시저 본문 전체와 `facts/calls.csv`(안에서 부르는 프로시저). AS-IS 프로시저 본문은 `Doc/asisfacts/db/modules/`
7. 위 자료로 동작을 확인하지 못한 AS-IS 항목은 `GSCM/` 의 해당 .cs 를 ref 위치에서 확인

## content/analysis.json

```json
{
 "purpose": "업무 목적 1줄",
 "overview": ["화면 구성, 작업 순서, 앞뒤 화면과 주고받는 데이터. 3~6줄"],
 "scope": [],
 "flow": [{"step": "1", "name": "단계명", "desc": "하는 일", "related": "관련 화면, 배치", "here": false}],
 "flowSummary": "앞 단계에서 받는 것, 뒷 단계로 넘기는 것",
 "sps": {"wiring.csv 의 proc, calls.csv 의 callee 값": "하는 일 1줄"},
 "tables": {"wiring.csv, calls.csv 의 write, read 테이블": "담는 데이터"},
 "saveTargets": [{"item": "컬럼 또는 Measure", "rule": "저장 규칙"}],
 "rules": [{"axis": "Division", "item": "대상", "rule": "규칙"}],
 "combos": [{"item": "콤보", "source": "출처", "rule": "내용"}],
 "changes": [{"category": "저장", "title": "기능 이름", "asis": "AS-IS 동작", "tobe": "TO-BE 동작", "status": "방식 변경", "note": "사유", "ids": ["AB005", "AS006", "AM003"], "src": ["features/.../Lookup.tsx"]}],
 "issues": [{"item": "확인이 필요한 내용", "rule": "조치"}]
}
```

- changes: AS-IS 항목 전부를 ids 로 1번씩 넣음. 같은 기능을 이루는 항목(저장 버튼, 저장 프로그램, 저장 메시지, 관련 잠금 규칙)을 한 건으로 묶음. 항목 1개를 1건으로 쓰지 않음. 한 건 안에서 결과가 갈리면 나눔
  - category: 조회 조건, 조회, 그리드, 입력, 편집, 저장, 엑셀, 팝업, 메시지, 검증, 화면 구성, 기타 중 하나. 값은 `조회 조건` `조회` `그리드` `입력, 편집` `저장` `엑셀` `팝업` `메시지, 검증` `화면 구성` `기타`
  - status: `동일` `방식 변경` `제외` `미구현` `미확인`. 동일, 방식 변경은 tobe 와 src 를 씀. 동일이 아니면 note 에 사유. 소스에서 찾지 못하면 `미확인` 이고 추측해서 `동일` 로 쓰지 않음
  - 부르는 곳이 없는 AS-IS 코드는 `제외`, note 에 '부르는 곳 없음'. 같은 일을 하는 다른 코드가 있으면 그 기능에 묶어 그 결과를 씀
  - src 는 적은 것이 전부 실제 있는 파일, 프로그램이어야 함
  - src: 확인한 TO-BE 소스 파일 경로(줄 번호 없이), 프로시저 이름, 분석 문서 경로, `컬럼 메타`, `버튼 권한`, `메뉴`
- rules: axis = `Division` `권한` `Measure` `기간, Bucket` `표시, 숨김`. 있는 규칙만 씀. 없는 축은 쓰지 않음. 같은 규칙을 Division 마다 되풀이하지 않고 대상에 묶어 씀(예 81, 81_HM, 81_HG)
- flow: 화면이 속한 업무 흐름. 현재 화면 단계 1개만 here=true. 근거는 `Doc/화면분석서/DM_분석_마인드맵.html`, `_analysis/_phase3/`, plan.docs. 찾지 못하면 화면 안 작업 순서를 쓰고 issues 에 적음
- asis_diff.csv 에 '변경 있음' 이 있으면 두 폴더(GSCM, GSCM_20260512) 파일을 비교해 바뀐 내용을 해당 changes 에 반영
- 자료끼리 값이 다르면 한쪽으로 정하지 않고 issues 에 양쪽 값을 적음

## 문장

- 규칙 정본 `tools/VibeManager/rules/50_DOC_STYLE.md`. 셀은 '~함', '~임', '~없음', 명사형으로 끝냄
- 개발자끼리 쓰는 업무 문서처럼 짧게. 한 칸 130자 이내. 긴 내용은 나눔
- 쓰지 않는 말: 실측, 전수, 정합, 승계, 정본, 원천, 파생, 게이트, 본 화면, 해당 화면, 핸들러, 트리거, 매트릭스, 도출, 핵심, cascade, dirty. '~인가요' 꼴 머리글
- 소스 함수 이름(handleSave, spdMain_CellClick, FindButton)과 소스 줄 번호를 문장에 쓰지 않음. 동작을 업무 말로 씀(저장 버튼, 셀 더블클릭)
- 프로그램, 컬럼, 시트, 메시지 ID, 테이블 이름은 원문. 같은 문장을 3번 이상 쓰지 않음. 확인하지 못한 것은 '미확인'

끝나면 `python tools/Docs/ui_design.py check <화면ID> --part analysis` 를 실행해 [FAIL] 0건을 확인한다. 남으면 고치고 다시 실행한다. 검사를 통과시키려고 근거 없는 내용을 넣지 않는다.

# UI 설계 내용 작성 기준 (VMW 업무 UI 설계서, 2단계)

읽는 사람 = 이 화면을 개발, 유지보수하는 개발자. 기능 1개를 찾으면 실행 조건, 확인, 처리, 프로그램, 결과가 한 자리에 있어야 한다. 이벤트나 함수를 차례로 나열하지 않고 기능으로 묶는다. 빠뜨리지 않는다.

작업 폴더 = `Doc/UIDesign/<화면ID>/`. 환경 변수 UIDESIGN_DIR 이 있으면 그 폴더 아래 `<화면ID>/`. 아래 경로는 작업 폴더 기준이다.
쓰는 파일은 `content/design.json` 뿐이다. 소스, DB, 다른 문서는 고치지 않는다.

## 읽을 것 (전부 읽고 씀)

1. `plan.json` 의 captures 그림: Read 로 열어 화면을 봄(사용자 매뉴얼에 쓴 UI 캡처)
2. plan.manual 의 사용자 매뉴얼 내용(있으면): 영역 이름, 번호 위치 참고. 문장을 옮기지 않고 소스로 확인한 내용만 씀
3. `content/analysis.json`(1단계 결과)
4. `facts/tobe_items.csv`(W 배선, B 메타 버튼, G 시트, M 메시지, E 동작, P 팝업, R 프로시저 검증), `facts/wiring.csv`, `facts/grid.csv`, pageFiles 의 TO-BE 소스, procFiles

## TO-BE 기준 (2026-12-16 사용자 지시)

사용자 지시 2026-12-16 '화면 설계서는 TO-BE 기준의 화면설계서 작성이 되어야 합니다. 이 부분도 룰로 적용이 되어 있어야 합니다.'

1. 원천 = TO-BE 화면. 사내 ZIOUI1 메뉴, 버튼, 컬럼 메타(SCM_ADM_MNU_M, SCM_ADM_MNU_BTN_MPG_M, 컬럼 메타), TO-BE PKG, 프로시저, nscm-fe 화면 소스, Doc/tobefacts, Doc/UIDesign/<ID>/facts/tobe_*.csv 를 읽고 씀
2. 항목 이름 = TO-BE 화면에 보이는 라벨, 그리드 컬럼 머리글, 버튼 이름, 팝업 이름. 처리 = TO-BE 프로시저(PKG_<ID>.P_...) 이름
3. 캡처 = TO-BE 화면에서 Search 로 조회한 뒤 찍은 그림. 조회 전 그림, AS-IS 화면 그림은 넣지 않음
4. AS-IS 는 개요의 AS-IS 폼 1줄, 머리글에 AS-IS 가 들어간 대조 칸, 대조 시트에만 둠. AS-IS 컨트롤 이름(cbo, txt, lbl 같은 접두어 이름), 화면 클래스 이름, AS-IS 소스 경로(06.UIL, .Designer.cs), AS-IS SP 이름은 본문에 쓰지 않음
5. AS-IS 에만 있고 TO-BE 화면에 없는 항목은 본문에 넣지 않고 대조 칸에 제외, 미구현 사유와 함께 적음
6. 생성 뒤 보고 전에 python tools/Docs/doc_basis_check.py design <화면ID> <설계서 파일> 종료코드 0 확인(규칙 10_RULES_KEEP.md H25)

## content/design.json

```json
{
 "layout": [{"file": "captures/SYS0010.png", "title": "메인 화면", "areas": [{"no": 1, "x": 0.12, "y": 0.11, "name": "조회 조건", "desc": ["구성"]}]}],
 "popups": [{"ids": ["TP001"], "name": "팝업 이름", "entry": "여는 방법", "desc": ["구성, 선택값이 들어가는 칸"]}],
 "conditions": [{"place": "기본", "name": "화면 라벨", "type": "콤보(다중)", "required": true, "default": "초기값", "source": "값 출처", "behavior": "동작, 다른 조건과 연동"}],
 "functions": [{
   "category": "저장", "name": "저장", "trigger": "Save(F7) 버튼", "when": "버튼 권한 SAVE, 변경된 행 1건 이상",
   "checks": [{"ids": ["TM003"], "cond": "중복 키가 있음", "action": "저장을 멈추고 중복 행으로 이동함"}],
   "steps": ["처리 순서를 한 단계씩"], "proc": ["PKG_SYS0010.P_SYS0010_SAVE_LOOKUP_MASTER"], "result": ["화면에 반영되는 것"], "diff": "Division, 권한에 따른 차이. 없으면 빈 값",
   "ids": ["TB003", "TE006"]
 }],
 "excluded": {"TE009": "화면 기능이 아닌 이유", "쓰지 않는 프로그램 이름": "사유"},
 "grids": {"시트 이름": {"title": "화면에 보이는 그리드 이름", "summary": ["행, 열 구성과 공통 규칙. 1~8줄"],
   "groups": [{"name": "키", "edit": "신규 행만 입력", "columns": ["COL1", "COL2"], "rule": "묶음 공통 규칙"}], "notes": {"COL2": "그 컬럼만의 규칙"}, "unused": ""}}
}
```

- layout: 캡처마다 1건. 영역 2~12개, 번호는 1부터. x, y = 그림 안 비율(왼쪽 위 0,0 ~ 오른쪽 아래 1,1). 번호는 영역 왼쪽 위 빈 자리, 글자와 버튼을 가리지 않음. 설명은 영역마다 4줄까지. 캡처에 보이는 것만 씀
- conditions: 화면 순서대로 전부. place = 기본, 펼침. 조건이 없으면 `[{"name": "없음", "type": "-", "behavior": "조회 조건 없음"}]`
- functions: category = `화면 열림` `조회` `입력, 편집` `행 추가, 삭제` `저장` `엑셀` `팝업` `화면 공통`
  - 사용자가 하는 일 단위로 묶음. 조회 버튼, 조회 조건 변경 확인, 조회 결과 표시는 '조회' 1건. 그리드가 2개이고 저장 방식이 다르면 '마스터 저장', '상세 저장' 처럼 나눔
  - checks: 실행 전후 확인과 메시지. tobe_items M, R 을 ids 로 연결. 문구는 ids 에서 자동으로 들어가므로 cond 와 action 만 씀. 공통 소스가 띄우는 메시지는 ids 대신 `"msg": ["MSG00429"]`(문구 자동), ID 없는 문구는 `"text": "화면 문구 원문"`. 여러 프로시저의 같은 DB 오류 처리(R)는 기능마다 한 줄
  - steps: 갈림 조건까지 한 단계 1줄, 130자 이내, 15단계까지. 넘으면 기능을 나눔
  - 버튼 1개가 조건에 따라 다른 대상에 동작하면(커서가 있는 그리드만 저장 등) 대상별 기능으로 나누고 갈림 조건을 when 에 씀
  - ids: 그 기능에 속한 E, B 번호. tobe_items 의 E, B, M, R, P 전부가 functions, popups 에 연결되거나 excluded 에 사유가 있어야 함
  - 프레임 공통 기능(Sort, Filter, Condition, Reset Condition, Excel 등)은 '화면 공통' 1~2건으로 묶음. 화면만의 규칙이 있으면 따로 씀
- grids: facts/grid.csv 시트 전부. 쓰는 순서 = 화면에 보이는 순서(위 그리드부터), 팝업, 안 쓰는 시트는 뒤. 표시 컬럼(visible_flag Y)을 묶음에 1번씩 넣음. 묶음 = 쓰임이 같은 컬럼(키, 기준 정보, 입력 값, 계산 값, 이력). 컬럼마다 같은 설명을 되풀이하지 않고 rule 에 한 번 씀. 숨김 컬럼은 자동으로 한 줄로 나옴. 화면이 쓰지 않는 시트는 unused 에 이유
- 캡처와 소스가 다르면 소스 기준으로 쓰고 응답에 차이를 적음

## 문장

- 규칙 정본 `tools/VibeManager/rules/50_DOC_STYLE.md`. 셀은 '~함', '~임', '~없음', 명사형으로 끝냄
- 개발자끼리 쓰는 업무 문서처럼 짧게. 기능 이름 30자, 칸 130자 이내
- 쓰지 않는 말: 실측, 전수, 정합, 승계, 정본, 원천, 파생, 게이트, 본 화면, 해당 화면, 핸들러, 트리거, 매트릭스, 도출, 핵심, cascade, dirty. '~인가요' 꼴 머리글
- 소스 함수 이름(handleSave, useQuery 등)과 줄 번호를 쓰지 않음. 화면 라벨, 버튼, 컬럼 이름은 캡처 표기 그대로(영문)
- 같은 문장을 3번 이상 쓰지 않음. 확인하지 못한 것은 '미확인'

끝나면 `python tools/Docs/ui_design.py check <화면ID> --part design` 을 실행해 [FAIL] 0건을 확인한다. 남으면 고치고 다시 실행한다. 검사를 통과시키려고 근거 없는 내용을 넣지 않는다.

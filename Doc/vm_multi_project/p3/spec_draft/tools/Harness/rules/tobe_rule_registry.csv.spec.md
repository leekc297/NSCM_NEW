# 요구 원장 판 초안: tobe_rule_registry.csv

- 원본: `tools/Harness/rules/tobe_rule_registry.csv`
- 원본 sha256: `88f5de2a9c036b12ab162cb9d6c0cc9c824986fa02faf50ba23b6ef53b7960bb`
- 항목 20개, 상태 초안, 사람 확정 전이라 판정 기준으로 쓰지 않음
- 원문 줄과 바뀐 문장 대응: `Doc/vm_multi_project/p3/spec_draft/line_map.csv`

## CR-029 (BASE-TPL)

- 상태: 초안
- 원문 위치 1곳

- L30 `kind` [변환(용어표)] kind=TOBE_DEV(신규는 비교할 원본 동작이 없어 TO-BE 개발 규칙으로 둠)

## CR-073 (BASE-TPL)

- 상태: 초안
- 원문 위치 2곳

- L74 `kind` [변환(용어표)] kind=TOBE_DEV(신규는 비교할 원본 동작이 없어 TO-BE 개발 규칙으로 둠)
- L74 `requirement` [변환(일반 치환)] 값 컬럼(Priority·Route Id·Lead Time·Valid 등)은 요구 원장 가 메타 기본(FPMerge.Restricted)으로 전부 병합하더라도 병합하지 않는다.

## CR-079 (BASE-TPL)

- 상태: 초안
- 원문 위치 2곳

- L80 `kind` [변경 없음] kind=TOBE_DEV
- L80 `requirement` [변환(일반 치환)] 조회조건·그리드 셀 콤보 후보 집합은 요구 원장 원천(+Div·권한·상위값 필터)과 같아야 하며 차이는 분석 후 확정 요구로 등록한다.

## CR-080 (BASE)

- 상태: 초안
- 원문 위치 2곳

- L81 `kind` [변경 없음] kind=TOBE_DEV
- L81 `requirement` [변환(일반 치환)] 조회조건의 상위 값이 바뀌면 하위 콤보 후보가 요구 원장 규칙대로 재구성되고 선택값은 초기화(ALL)된다.

## CR-084 (BASE-TPL)

- 상태: 초안
- 원문 위치 3곳

- L85 `kind` [변경 없음] kind=TOBE_DEV
- L85 `title` [변환(일반 치환)] 그리드 편집 가능 컬럼(INPUT_TP_CD, 요구 원장 EDIT(F2) 컬럼)
- L85 `requirement` [변환(일반 치환)] 요구 원장 에서 EDIT(F2) 모드로 편집되던 컬럼은 TO-BE 에서 별도 편집 모드 없이 조회 직후부터 편집 가능해야 한다.

## CR-088 (BASE)

- 상태: 초안
- 원문 위치 2곳

- L89 `kind` [변경 없음] kind=TOBE_DEV
- L89 `requirement` [변환(일반 치환)] 그리드가 여러 개인 화면의 더블클릭 연동은 요구 원장 와 같이 동작하고 상단 그리드는 재조회·깜빡임 없이 유지되며 팝업 선택값은 즉시 반영된다.

## CR-093 (BASE-TPL)

- 상태: 초안
- 원문 위치 2곳

- L94 `kind` [변환(용어표)] kind=TOBE_DEV(신규는 비교할 원본 동작이 없어 TO-BE 개발 규칙으로 둠)
- L94 `requirement` [변환(일반 치환)] TO-BE 는 Edit(F2) 버튼으로 편집 모드를 켜지 않고 셀을 바로 편집한다, K4 버튼 구성에서 Edit 누락은 오류가 아니며(사용자 결정 2026-10-30 SCP0111) D1 편집 기대는 요구 원장 편집 모드 ON 상태(SwitchLock 뒤 LockColumn/LockRange 결과)를 기준으로 판정한다.

## CR-095 (BASE-TPL)

- 상태: 초안
- 원문 위치 1곳

- L96 `kind` [변환(용어표)] kind=TOBE_DEV(신규는 비교할 원본 동작이 없어 TO-BE 개발 규칙으로 둠)

## CR-097 (BASE)

- 상태: 초안
- 원문 위치 1곳

- L98 `kind` [변환(용어표)] kind=TOBE_DEV(신규는 비교할 원본 동작이 없어 TO-BE 개발 규칙으로 둠)

## CR-099 (BASE)

- 상태: 초안
- 원문 위치 2곳

- L100 `kind` [변환(용어표)] kind=TOBE_DEV(신규는 비교할 원본 동작이 없어 TO-BE 개발 규칙으로 둠)
- L100 `requirement` [변환(일반 치환)] 요구 원장 에서 Center 였던 컬럼이 TO-BE 에서 Left 인 것은 TO-BE 룰로 정렬 방식이 바뀐 것이라 결함이 아니다(조치필요·판정필요에 올리지 않음, PASS 로 근거 표시).

## CR-101 (BASE)

- 상태: 초안(신규 대상 아님)
- 원문 위치 3곳

- L102 `kind` [대상 아님] 신규 프로젝트 대상 아님. 단계 6 차등 검증 행 없음(플랜 3.8.2)
- L102 `title` [대상 아님] 신규 프로젝트 대상 아님. 단계 6 차등 검증 행 없음(플랜 3.8.2)
- L102 `requirement` [대상 아님] 신규 프로젝트 대상 아님. 단계 6 차등 검증 행 없음(플랜 3.8.2)

## CR-102 (BASE-TPL)

- 상태: 초안
- 원문 위치 2곳

- L103 `kind` [변환(용어표)] kind=TOBE_DEV(신규는 비교할 원본 동작이 없어 TO-BE 개발 규칙으로 둠)
- L103 `requirement` [변환(일반 치환)] 요구 원장 가 한 권한만으로 판정해 막던 것이 TO-BE 에서 다른 보유 권한으로 허용되는 차이는 오류가 아니고 TO-BE 에서 바뀐 룰이다.

## CR-103 (BASE-TPL)

- 상태: 초안
- 원문 위치 3곳

- L104 `kind` [변환(용어표)] kind=TOBE_DEV(신규는 비교할 원본 동작이 없어 TO-BE 개발 규칙으로 둠)
- L104 `title` [변환(일반 치환)] 요구 원장 편집(Edit) 버튼 경로의 안내 메시지(EditButton 진입점에서만 닿고 Save 진입점에서 닿지 않는 메시지, 예 SSP0015 MSG00170·MSG00109·MSG00251)
- L104 `requirement` [변환(일반 치환)] 요구 원장 편집 버튼 경로의 안내 메시지는 TO-BE 에 없어도 정상이다(메시지 유무를 오류로 판정하지 않는다).

## CR-104 (BASE-TPL)

- 상태: 초안
- 원문 위치 3곳

- L105 `kind` [변환(용어표)] kind=TOBE_DEV(신규는 비교할 원본 동작이 없어 TO-BE 개발 규칙으로 둠)
- L105 `title` [변환(일반 치환)] 그리드 행 선택용 체크 컬럼(요구 원장 CHK 컬럼 + 머리글 전체 체크)
- L105 `requirement` [변환(일반 치환)] 요구 원장 의 CHK 컬럼이 TO-BE 그리드 컬럼에 없어도 행 머리 선택기와 머리글 전체 선택이 있으면 오류가 아니고 TO-BE 룰이다(PASS 로 근거 표시).

## CR-105 (BASE)

- 상태: 초안(신규 대상 아님)
- 원문 위치 3곳

- L106 `kind` [대상 아님] 신규 프로젝트 대상 아님. 단계 6 차등 검증 행 없음(플랜 3.8.2)
- L106 `title` [대상 아님] 신규 프로젝트 대상 아님. 단계 6 차등 검증 행 없음(플랜 3.8.2)
- L106 `requirement` [대상 아님] 신규 프로젝트 대상 아님. 단계 6 차등 검증 행 없음(플랜 3.8.2)

## CR-106 (BASE-TPL)

- 상태: 초안
- 원문 위치 1곳

- L107 `kind` [변환(용어표)] kind=TOBE_DEV(신규는 비교할 원본 동작이 없어 TO-BE 개발 규칙으로 둠)

## CR-110 (BASE-TPL)

- 상태: 초안
- 원문 위치 2곳

- L111 `kind` [변환(용어표)] kind=TOBE_DEV(신규는 비교할 원본 동작이 없어 TO-BE 개발 규칙으로 둠)
- L111 `requirement` [변환(일반 치환)] 요구 원장 상태바 Total 위치·문구와 달라도 같은 취급.

## CR-113 (BASE-TPL)

- 상태: 초안
- 원문 위치 2곳

- L114 `kind` [변환(용어표)] kind=TOBE_DEV(신규는 비교할 원본 동작이 없어 TO-BE 개발 규칙으로 둠)
- L114 `requirement` [변환(일반 치환)] 요구 원장 기간 검사 안내(MSG00344 등)가 없고 조회 요청이 나가도 오류 아님(PASS 로 근거 표시).

## CR-114 (BASE-TPL)

- 상태: 초안
- 원문 위치 1곳

- L115 `kind` [변환(용어표)] kind=TOBE_DEV(신규는 비교할 원본 동작이 없어 TO-BE 개발 규칙으로 둠)

## CR-115 (BASE-TPL)

- 상태: 초안
- 원문 위치 1곳

- L116 `kind` [변환(용어표)] kind=TOBE_DEV(신규는 비교할 원본 동작이 없어 TO-BE 개발 규칙으로 둠)

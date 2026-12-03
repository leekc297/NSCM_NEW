# 요구 원장 판 초안: search-condition-asis-tobe-catalog.md

- 원본: `Doc/_rules_v2/hooks/search-condition-asis-tobe-catalog.md`
- 원본 sha256: `3624270fd4fd9ce070e324e7bcf8fb09cbfcfdf281b8c5c29b7e775dcec7090a`
- 항목 1개, 상태 초안, 사람 확정 전이라 판정 기준으로 쓰지 않음
- 원문 줄과 바뀐 문장 대응: `Doc/vm_multi_project/p3/spec_draft/line_map.csv`

## H112 (BASE-TPL)

- 상태: 초안
- 원문 위치 21곳

- L1 [미해결] # Hook #112: search-condition-asis-tobe-catalog (SCP·DM 조회조건 요구 원장 ↔ TO-BE 카탈로그 적용 의무)
- L9 [변환(용어표)] > 사용자 요청(2026-07-13): "SCP, DM 의 조회조건 요구 원장 ↔ TO-BE 반영 시 적용해야 할
- L20 [변환(일반 치환)] - 카탈로그 §2 = 화면별 표: `요구 원장 명칭·유형·기능·팝업·필수·비고 → To-Be 명칭·유형·기능·팝업·비고 + 변경여부/변경내용`.
- L27 [변환(일반 치환)] [필수 1] 화면 탐색: 카탈로그 §1 인덱스에서 대상 화면(요구 원장 화면명) Grep.
- L34 [변환(일반 치환)] - 요구 원장 필수(O) 표기는 필수값 후보로 승계 검토 (To-Be 필수값은 원본 미확정: §4 한계).
- L37 [변환(일반 치환)] - X(유지) = 요구 원장 스펙 그대로 이관.
- L46 [미해결] (To-Be 명칭 non-empty 행). __asis-mapping__.md 에 "카탈로그 N행 중 승계 M / 삭제 d /
- L54 [변환(일반 치환)] | 요구 원장 | → To-Be | 건수 | 비고 |
- L74 [변환(일반 치환)] | 요구 원장 | → To-Be | 건수 |
- L85 [변환(일반 치환)] | 요구 원장 | → To-Be | 건수 | 의미 |
- L96 [변환(일반 치환)] 요구 원장 버튼(102)·체크박스(83)·일부 콤보(15)·텍스트(3) 가 대상. 조회조건 영역(SearchArea)으로 승계 금지.
- L98 [미해결] - 요구 원장 버튼 10대 매핑은 `asis-button-mapping.md` (hotkeyConfig) 우선 적용.
- L104 [변환(일반 치환)] ### 2.7 조회조건 삭제 (11): 해당 조건 미구현. 실수로 요구 원장 기준 구현했으면 제거.
- L121 [변환(일반 치환)] 2. **To-Be 필수값(\*) 미확정**: 원본 시트 To-Be 필수 컬럼 전체 공란 (To-Do 시트에 "필수값 지정" 미완 항목 잔존). 요구 원장 필수(135건)를 후보로 승계 검토 + 화면별 확정 필요.
- L128 [변환(일반 치환)] > 이것은 TO-BE 룰이므로 기준표 라벨이 요구 원장 명칭과 달라도 정합검증은 PASS 다(예 Division→Div, Input Status→Status, Valid→Active). (2026-11-13 정정: 'Div.' → 'Div', CR-071 원문·기준표 tobe_name) 기준표가 제외·이동(DROP/SUNSET/MERGED/BUTTON_AREA/IN_CALENDAR/COLUMN_PERSONAL/COMMON_BUTTON)한 요구 원장 조건이 조회영역에 없는 것도 결함이 아니다(NA).
- L129 [변환(일반 치환)] > 결함은 ① 기준표 조건 누락 ② 기준표에 없는 조건 노출 ③ 라벨이 기준표와 다름(요구 원장 명칭 그대로 쓴 경우 포함) ④ EDIT 형태(입력 유형: 선택/텍스트, 단일/다중, 검색/달력)가 기준표와 다름 뿐이다.
- L131 [변환(일반 치환)] > CR-098 (사용자 지시 2026-11-09, SCP0084 CheckList 조치 필요 1건 '오류 아닌 정상'): Excel 조회조건 정리 대조는 사용여부·EDIT 형태까지만 판정한다. 조회조건 순서는 판정 대상 제외, 화면 순서가 Excel List 시트 순서(`tobe_seq`)·정렬원칙 순서(`tobe_order`)·요구 원장 배치 어느 것과 달라도 FAIL·판정필요로 쓰지 않고 NA(실측 순서는 참고 증거로만 보존). 2026-11-06 지시 'Excel 순서와 다르면 FAIL' 은 폐기. 생성(gen.js) 시 기준표 순서 배치는 설계 기본값으로 유지(판정 아님).
- L136 [변환(일반 치환)] | `judge.py` STATIC H5(라벨)·G4(순서) | 원장 SEARCH 행 ↔ `search_cond.csv` (`tobe_name`·`tobe_order`). 증거에 요구 원장 명칭 병기(`요구 원장 'Valid' → 기준표 명칭(TO-BE 룰 CR-071)`). G4 순서 차이 = NA(CR-098) |
- L140 [변환(일반 치환)] | `mapping_trace.py` `sc_excl` | 기준표가 제외한 요구 원장 조회조건 컨트롤의 COND 검사(G4·G1·G6·SC1·C1·C4·B*) = NA(정적), 검증 엔진이 '칸 없음' FAIL 로 덮지 않음(judge 보존) |
- L142 [변환(일반 치환)] | `_trace.spec.ts` H5 COL(그리드 헤더) | 그리드 컬럼 라벨 확장(2026-10-27 사용자 의견): 조회조건으로도 쓰이는 컬럼의 헤더가 기준표 라벨과 같거나(예 SSP Incoterms), 그 외 컬럼 헤더가 SHEET_COLUMNS 메타 라벨과 같으면 요구 원장 명칭과 달라도 PASS(종전 '판정필요' 폐지) |
- L149 [변환(일반 치환)] | 2026-10-26 | §4.5 신설: SCP·SSP 조회조건 기준표 = TO-BE 판정 룰(CR-071): 기준표 라벨·순서·구성이 요구 원장 와 달라도 PASS, 기준표 제외 조건 NA, 하네스(judge H5/G4, check.js SC1/SC2, mapping_trace sc_excl) 등록 |

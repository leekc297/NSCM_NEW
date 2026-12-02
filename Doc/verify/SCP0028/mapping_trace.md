# 대조표 ↔ 검증 추적표 v2 — SCP0028 (AS-IS SCP0028) · 2026-12-01T22:53:31

> 대조표의 **모든 행이 검증 대상**이다(제외·해당없음 행 = 사유 근거 검사 X-REASON). 행마다 카탈로그(`mapping_checks.csv`)가 정한 검사를 대상 단위 인스턴스로 묶어 판정한다.
> **NOT_RUN** = 검사기 있음·이 대상 미실행 · **TODO** = 검사기 미구현(검증 엔진 구현 대상) · **BLOCKED** = 대조표 상태 미구현(구현 엔진 대상 — 구현 후 검증) · REVIEW = 판정필요

- 대상: FE 대조표 42행 (nscm-fe\features\shipping\src\pages\shipment-lot-size\__asis-mapping__.md) · AS-IS 액션 355행(진입점 + 전 문장) = **397행** → 검사 인스턴스 **393개**
- 행 판정: 검증완료 230 · FAIL 163 · 해당없음 4
- 인스턴스 결과: PASS 245 · NA 81 · FAIL 43 · REVIEW 16 · ERROR 8

## 검사별

| 검사 | 층 | 검사기 | PASS | FAIL | WARN | REVIEW | ERROR | NA | NOT_RUN | NOPATH | TODO | BLOCKED | 방법 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A5 | 정적 디자인 | 있음 | 15 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 표시 컬럼 구성 = 메타·AS-IS(Div·개인화·필수) |
| G4 | 정적 디자인 | 있음 | 11 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 조회조건 표시·라벨·활성 |
| H10 | 정적 디자인 | 있음 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 메시지 표준(방식·코드 단일화) |
| H2 | 정적 디자인 | 있음 | 3 | 13 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 배경·글자색 규칙 |
| H3 | 정적 디자인 | 있음 | 12 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 셀 병합 = AS-IS |
| H4 | 정적 디자인 | 있음 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 레이아웃·스크롤·크기 |
| H5 | 정적 디자인 | 있음 | 14 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 라벨 명칭 |
| I1 | 정적 디자인 | 있음 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | LBL/MSG 언어별 등록 |
| SC1 | 정적 디자인 | 있음 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 조회조건 순서 = 기준표 |
| A1 | 동적 생성·조회 | 있음 | 3 | 0 | 0 | 16 | 0 | 2 | 0 | 0 | 0 | 0 | 같은 조건으로 AS-IS SP 논리를 TO-BE 데이터에 적용한 행수·키 집합과 비교 |
| A10 | 동적 생성·조회 | 있음 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 조회 전 그리드 초기 상태(빈 그리드·헤더) = AS-IS |
| A6 | 동적 생성·조회 | 있음 | 4 | 0 | 0 | 0 | 3 | 1 | 0 | 0 | 0 | 0 | 결과 행 정렬 순서 — AS-IS 정렬 방식(SQL ORDER BY / 그리드·코드 정렬) 그대로 · 분기별 |
| G03-WIRE | 동적 생성·조회 | 있음 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | AS-IS 이벤트가 TO-BE 대조표·핸들러로 전부 연결 |
| G1 | 동적 생성·조회 | 있음 | 8 | 8 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 조회조건 값 변경 → 조회 인자·결과 반영 |
| G6 | 동적 생성·조회 | 있음 | 7 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 조회조건 초기 기본값 = AS-IS Form_Load |
| X-LOC | 동적 생성·조회 | 있음 | 40 | 0 | 0 | 0 | 0 | 2 | 0 | 0 | 0 | 0 | 대조표 상태 구현 행의 구현 위치(파일:라인)가 TO-BE 소스에 실존 |
| X-REOPEN | 동적 생성·조회 | 있음 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 화면 닫기·재오픈 시 오류·잔존 상태 없음 |
| X-ROW | 동적 생성·조회 | 있음 | 9 | 7 | 0 | 0 | 0 | 5 | 0 | 0 | 0 | 0 | 대조표 행이 서술한 동작을 화면에서 재현 |
| B3 | 콤보 후보 | 있음 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 콤보 후보 정렬 = AS-IS |
| B4 | 콤보 후보 | 있음 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 콤보 후보 집합 = AS-IS 원천+필터(같은 데이터에 AS-IS 논리 적용) |
| C1 | Cascade | 있음 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 상위 조회조건 변경 → 하위 후보 재조회·선택 초기화 |
| C2 | Cascade | 있음 | 0 | 0 | 0 | 0 | 0 | 3 | 0 | 0 | 0 | 0 | 그리드 셀 cascade 후보 |
| C3 | Cascade | 있음 | 0 | 0 | 0 | 0 | 0 | 3 | 0 | 0 | 0 | 0 | 연쇄 자동 채움 |
| C6 | Cascade | 있음 | 0 | 0 | 0 | 0 | 0 | 3 | 0 | 0 | 0 | 0 | 무변경 편집 종료 시 연쇄 미발동 |
| D1 | 편집·검증 | 있음 | 22 | 0 | 0 | 0 | 0 | 3 | 0 | 0 | 0 | 0 | 컬럼 편집 가능 여부(신규행·기존행) |
| D3 | 편집·검증 | 있음 | 0 | 0 | 0 | 0 | 0 | 20 | 0 | 0 | 0 | 0 | 행 값 기반 조건부 잠금 |
| D4 | 편집·검증 | 있음 | 8 | 0 | 0 | 0 | 0 | 2 | 0 | 0 | 0 | 0 | 신규행 기본값·자동세팅·Insert 전제 |
| D5 | 편집·검증 | 있음 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 셀 에디터 유형 |
| D6 | 편집·검증 | 있음 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | Insert 위치·상태 유지 |
| E1 | 편집·검증 | 있음 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 숫자 소수자리·정수·부호·범위 |
| E3 | 편집·검증 | 있음 | 4 | 0 | 0 | 0 | 0 | 2 | 0 | 0 | 0 | 0 | 필수 입력 검증 |
| E4 | 편집·검증 | 있음 | 12 | 1 | 0 | 0 | 0 | 13 | 0 | 0 | 0 | 0 | 업무 검증·메시지 발생 조건(조건부 필수·중복·관계) |
| F1 | CRUD | 있음 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 저장 후 DB 반영(마커 행) |
| F2 | CRUD | 있음 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1회 저장(변경 감지) |
| F5 | CRUD | 있음 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | CRUD Status 표시 정합 |
| F6 | CRUD | 있음 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 저장 후 값 보존 |
| G5 | 팝업 | 있음 | 11 | 0 | 0 | 0 | 0 | 10 | 0 | 0 | 0 | 0 | 팝업 조건 연동(인자) |
| H6 | 팝업 | 있음 | 8 | 10 | 0 | 0 | 0 | 3 | 0 | 0 | 0 | 0 | 팝업 표준·열림 |
| M3 | 팝업 | 있음 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 팝업 내부 기능(조회·CRUD) · 팝업 목록 행수(조회조건 변경 후 포함) |
| M4 | 팝업 | 있음 | 7 | 0 | 0 | 0 | 0 | 5 | 0 | 0 | 0 | 0 | 팝업 선택값 반영 |
| G3 | 공통 기능 | 있음 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 조회조건 저장·복원 |
| K-SA | 공통 기능 | 있음 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 조회영역 토글 |
| K4 | 공통 기능 | 있음 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 버튼 구성·조건별 노출 |
| J1 | 권한 | 있음 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 권한 Division 노출 — 계정별 Division 후보·기본값 = 권한(단일 권한 자동 선택) |
| J2 | 권한 | 있음 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 권한별 버튼·기능 |
| DB-SYN | DB 실행·접근 | 있음 | 11 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | BE 계정 시노님·권한·대상 객체 |
| F4 | DB 실행·접근 | 있음 | 6 | 0 | 0 | 0 | 5 | 0 | 0 | 0 | 0 | 0 | 저장·조회 SQL 오류 0(BE 로그 DB 오류 0) |

## 층별

| 층 | PASS | FAIL | WARN | REVIEW | ERROR | NA | NOT_RUN | NOPATH | TODO | BLOCKED |
|---|---|---|---|---|---|---|---|---|---|---|
| 정적 디자인 | 58 | 13 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 |
| 동적 생성·조회 | 73 | 15 | 0 | 16 | 3 | 12 | 0 | 0 | 0 | 0 |
| 콤보 후보 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Cascade | 6 | 0 | 0 | 0 | 0 | 9 | 0 | 0 | 0 | 0 |
| 편집·검증 | 49 | 3 | 0 | 0 | 0 | 41 | 0 | 0 | 0 | 0 |
| CRUD | 3 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 팝업 | 29 | 10 | 0 | 0 | 0 | 18 | 0 | 0 | 0 | 0 |
| 공통 기능 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 권한 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| DB 실행·접근 | 17 | 0 | 0 | 0 | 5 | 0 | 0 | 0 | 0 | 0 |

## FAIL 인스턴스

- J2|SCREEN — 원장 V-9576f1ee RULE_SCREEN / 원장 V-77b7dac5 DEFECT / 원장 V-2cac90a6 GENERAL / 원장 V-d1efd124 GENERAL / 원장 V-c0763e78 GENERAL / 원장 V-becdede7 GENERAL / 원장 V-0a3b3696 (대조표 80행)
- H6|COND:txtItemId — 원장 EG-2644dff3 팝업 실측 SCM0002_ItembyDivisionPopup COND:Model BTN_ORDER / 원장 EG-b0d10a90 팝업 실측 SCM0002_ItembyDivisionPopup COND:Model NO_COL / 원장 EG-6be7f873 팝업 실 (대조표 1행)
- H6|BTN:btnItemId — 원장 V-97b0fc4e ASIS / 원장 V-a9485a6a ASIS / 원장 V-c4a9dc2c ASIS / 원장 EG-2644dff3 팝업 실측 SCM0002_ItembyDivisionPopup COND:Model BTN_ORDER / 원장 EG-b0d10a90 팝업 실측 SCM0 (대조표 2행)
- G1|ROW:`SetChangedControl` cascade (cs:158~171) — 행 집계 — 대조표 `SetChangedControl` cascade (cs:158~171) 'Division 변경 → From/To Site 재조회(divisionId 키) + res' 의 G1 9요소: PASS:8 · FAIL:1 · FAIL 요소: MSG00284 — 원장 V-a8 (대조표 1행)
- H2|ROW:Query(ds) FindData (cs:368) — 행 집계 — 대조표 Query(ds) FindData (cs:368) '`useTabProcQuery` o_rc1 바인딩' 의 H2 5요소: PASS:3 · FAIL:2 · FAIL 요소: LOT_SIZE / Lot Size — 원장 V-c5219535 COLUMN / 원장 V-a99d (대조표 1행)
- H2|ROW:SwitchLock (cs:232, gridSignals#4) — 행 집계 — 대조표 SwitchLock (cs:232, gridSignals#4) '**미이식(NSCM 상시편집 표준)** — Edit 토글 state 없음. 편집권한 `ca' 의 H2 5요소: PASS:3 · FAIL:2 · FAIL 요소: LOT_SIZE / Lot Size — 원장 (대조표 1행)
- H2|ROW:LockColumn(DIV..TRANS,234)/(audit,235)/(0..max,369) — 행 집계 — 대조표 LockColumn(DIV..TRANS,234)/(audit,235)/(0..max,369) '`canEdit && isLotSizeCellEditable(binding)` beginn' 의 H2 5요소: PASS:3 · FAIL:2 · FAIL 요소: LOT_SIZ (대조표 1행)
- H2|COL:LOT_SIZE — 원장 V-c5219535 COLUMN / 원장 V-a99ddb18 ASIS / 실측[T-d233d70c]: Insert 무동작 = AS-IS 파리티(실행 문장 없음) — 신규 행 없음이 정상 (대조표 5행)
- E1|COL:LOT_SIZE — 원장 V-6259d313 COLUMN (대조표 1행)
- E1|COL:INCREMENT — 원장 V-597f4433 COLUMN (대조표 1행)
- H2|ROW:SetValue/BGColor 기본값 회귀 CRUD 해제 (cs:594,595, #13/#14) — 행 집계 — 대조표 SetValue/BGColor 기본값 회귀 CRUD 해제 (cs:594,595, #13/#14) '`isDefaultRevertRow` — handleSave 에서 M 제외' 의 H2 5요소: PASS:3 · FAIL:2 · FAIL 요소: LOT_SIZE / Lot (대조표 1행)
- H2|ROW:SmartColMerge (cs:371,438,721, #9/#12/#15) — 행 집계 — 대조표 SmartColMerge (cs:371,438,721, #9/#12/#15) '`CustomMergeManager` allowMerging Cells, MERGE_COL' 의 H2 5요소: PASS:3 · FAIL:2 · FAIL 요소: LOT_SIZE / Lot S (대조표 1행)
- H2|ROW:Delete() 신규행만 (cs:213~224, #3) — 행 집계 — 대조표 Delete() 신규행만 (cs:213~224, #3) '(아래 §3 버튼 consolidation 참조)' 의 H2 5요소: PASS:3 · FAIL:2 · FAIL 요소: LOT_SIZE / Lot Size — 원장 V-c5219535 COLUMN / 원장 V-a (대조표 1행)
- F5|SCREEN — 원장 V-be29b7a4 RULE_SCREEN / 원장 V-564a1ac4 RULE_SCREEN / 원장 V-4b34e536 RULE_SCREEN / 원장 V-e1f702d7 DEFECT / 원장 V-080b3110 GENERAL / 원장 V-2b755a7b GENERAL / 원장 V- (대조표 16행)
- H2|ROW:checkValidSize LOT<INC / 0값 (cs:762~773) — 행 집계 — 대조표 checkValidSize LOT<INC / 0값 (cs:762~773) '`useShipmentLotSizeValidation`' 의 H2 5요소: PASS:3 · FAIL:2 · FAIL 요소: LOT_SIZE / Lot Size — 원장 V-c5219535 CO (대조표 1행)
- H2|ROW:checkRequiredOfSpread — 행 집계 — 대조표 checkRequiredOfSpread "`useSaveWithValidation`(메타 INPUT_TP_CD='M')" 의 H2 5요소: PASS:3 · FAIL:2 · FAIL 요소: LOT_SIZE / Lot Size — 원장 V-c5219535 COLUMN / (대조표 1행)
- G1|ROW:FindButton (cs) — 행 집계 — 대조표 FindButton (cs) '`hotkeyConfig.search` → handleSearch' 의 G1 9요소: PASS:8 · FAIL:1 · FAIL 요소: MSG00284 — 원장 V-a89007be (대조표 1행)
- H6|ROW:**toolbar DeleteButton remove-new (cs:213~224, R4)** — 행 집계 — 대조표 **toolbar DeleteButton remove-new (cs:213~224, R4)** '`hotkeyConfig.delete = () => undefined` (버튼 노출+무동작' 의 H6 16요소: PASS:8 · FAIL:5 · NA:3 · FAIL 요소 (대조표 1행)
- G1|ROW:**toolbar DeleteButton remove-new (cs:213~224, R4)** — 행 집계 — 대조표 **toolbar DeleteButton remove-new (cs:213~224, R4)** '`hotkeyConfig.delete = () => undefined` (버튼 노출+무동작' 의 G1 9요소: PASS:8 · FAIL:1 · FAIL 요소: MSG002 (대조표 1행)
- G1|ROW:btnInput "Input" 일괄입력 팝업 (cs:260~286, R5) — 행 집계 — 대조표 btnInput "Input" 일괄입력 팝업 (cs:260~286, R5) 'BtnArea 커스텀 버튼(SubTitle `customButtons`) → 팝업 → GE' 의 G1 9요소: PASS:8 · FAIL:1 · FAIL 요소: MSG00284 — 원장 V-a (대조표 1행)
- H6|ROW:팝업 Form_Load `//FindData();` (cs:146) — 행 집계 — 대조표 팝업 Form_Load `//FindData();` (cs:146) "**'D' 만 진입 자동조회, 'I' 는 자동조회 없음**(AS-IS 파리티 복원)" 의 H6 16요소: PASS:8 · FAIL:5 · NA:3 · FAIL 요소: txtItemId / Model (대조표 1행)
- G1|ROW:팝업 Form_Load `//FindData();` (cs:146) — 행 집계 — 대조표 팝업 Form_Load `//FindData();` (cs:146) "**'D' 만 진입 자동조회, 'I' 는 자동조회 없음**(AS-IS 파리티 복원)" 의 G1 9요소: PASS:8 · FAIL:1 · FAIL 요소: MSG00284 — 원장 V-a89007be (대조표 1행)
- H6|ROW:팝업 검색영역 + Find 버튼 (cs 상단 검색영역) — 행 집계 — 대조표 팝업 검색영역 + Find 버튼 (cs 상단 검색영역) '공용 `SearchArea`(conditions 5칸 **size=4** = 한 줄 3칸)' 의 H6 16요소: PASS:8 · FAIL:5 · NA:3 · FAIL 요소: txtItemId / Model /  (대조표 1행)
- H2|ROW:팝업 검색영역 + Find 버튼 (cs 상단 검색영역) — 행 집계 — 대조표 팝업 검색영역 + Find 버튼 (cs 상단 검색영역) '공용 `SearchArea`(conditions 5칸 **size=4** = 한 줄 3칸)' 의 H2 5요소: PASS:3 · FAIL:2 · FAIL 요소: LOT_SIZE / Lot Size — 원장 V-c (대조표 1행)
- G1|ROW:팝업 검색영역 + Find 버튼 (cs 상단 검색영역) — 행 집계 — 대조표 팝업 검색영역 + Find 버튼 (cs 상단 검색영역) '공용 `SearchArea`(conditions 5칸 **size=4** = 한 줄 3칸)' 의 G1 9요소: PASS:8 · FAIL:1 · FAIL 요소: MSG00284 — 원장 V-a89007be (대조표 1행)
- H2|ROW:**팝업 OK `SaveData` (cs:308~369)** — 행 집계 — 대조표 **팝업 OK `SaveData` (cs:308~369)** '`handleConfirm` — 그리드 0행→`MSG01091` / 체크 0건→`MSG00' 의 H2 5요소: PASS:3 · FAIL:2 · FAIL 요소: LOT_SIZE / Lot Size — 원장  (대조표 1행)
- H6|ROW:**팝업 OK `SaveData` (cs:308~369)** — 행 집계 — 대조표 **팝업 OK `SaveData` (cs:308~369)** '`handleConfirm` — 그리드 0행→`MSG01091` / 체크 0건→`MSG00' 의 H6 16요소: PASS:8 · FAIL:5 · NA:3 · FAIL 요소: txtItemId / Model (대조표 1행)
- G1|ROW:SetDivisionAuthCheck (cs:131~132, R1) — 행 집계 — 대조표 SetDivisionAuthCheck (cs:131~132, R1) 'Form `noAuth` 시 조회영역 disable + 안내, handleSearch Di' 의 G1 9요소: PASS:8 · FAIL:1 · FAIL 요소: MSG00284 — 원장 V-a8900 (대조표 1행)
- H6|ROW:P_SCM0002_GET_SHIPMENT_LOT_SIZE_POPUP — 행 집계 — 대조표 P_SCM0002_GET_SHIPMENT_LOT_SIZE_POPUP '6 (division/opGroup/from/to/item/actionFlag)' 의 H6 16요소: PASS:8 · FAIL:5 · NA:3 · FAIL 요소: txtItemId / Model / (대조표 1행)
- X-ROW|ENTRY:SCP0028_Shipment_Lot_Size.CreateSpread — 진입점 집계 4검사 — PASS:3 · FAIL:1 (대조표 4행)
- H2|ENTRY:SCP0028_Shipment_Lot_Size.CreateSpread — 진입점 집계 — 대조표 SCP0028_Shipment_Lot_Size.CreateSpread 의 H2 5요소: PASS:3 · FAIL:2 · FAIL 요소: LOT_SIZE / Lot Size — 원장 V-c5219535 COLUMN / 원장 V-a99ddb18 ASIS / 실측[T- (대조표 4행)
- X-ROW|ENTRY:SCP0028_Shipment_Lot_Size.FindDelete — 진입점 집계 10검사 — PASS:8 · FAIL:2 (대조표 64행)
- G1|LEDGER:V-a89007be — 원장 V-a89007be (대조표 1행)
- E4|MSG:MSG00284 — 실측[T-4677b9e5]: MSG00284 · 화면 '삭제되었습니다.' · 기대 '실행중 에러가 발생했습니다.'(오류) 와 의미 다름 · [가짜 응답 · 서버 미전송] AS-IS btnDelete 'Delete' → 팝업 SCM0002_ShipmentLotSizePopup → OK → (대조표 1행)
- X-ROW|ENTRY:SCP0028_Shipment_Lot_Size.InitSpread — 진입점 집계 9검사 — PASS:8 · FAIL:1 (대조표 2행)
- X-ROW|ENTRY:SCP0028_Shipment_Lot_Size.SaveData — 진입점 집계 17검사 — PASS:16 · FAIL:1 (대조표 5행)
- H2|LEDGER:V-a99ddb18 — 원장 V-a99ddb18 (대조표 1행)
- X-ROW|ENTRY:SCP0028_Shipment_Lot_Size.btnDelete_Click — 진입점 집계 9검사 — PASS:6 · NA:2 · FAIL:1 (대조표 10행)
- X-ROW|ENTRY:SCP0028_Shipment_Lot_Size.btnInput_Click — 진입점 집계 9검사 — PASS:6 · NA:2 · FAIL:1 (대조표 10행)
- H6|LEDGER:V-97b0fc4e — 원장 V-97b0fc4e (대조표 1행)
- X-ROW|ENTRY:SCP0028_Shipment_Lot_Size.btnItemId_Click — 진입점 집계 9검사 — FAIL:4 · NA:3 · PASS:2 (대조표 9행)
- H6|LEDGER:V-a9485a6a — 원장 V-a9485a6a (대조표 1행)
- H6|LEDGER:V-c4a9dc2c — 원장 V-c4a9dc2c (대조표 1행)

## TODO — 검증 엔진 구현 대상(검사기 없음)


## NOT_RUN — 검사기 있음·실행 필요(상위 200)


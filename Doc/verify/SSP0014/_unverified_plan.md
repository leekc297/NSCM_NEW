# SSP0014 행별 조치 (2026-12-01 21:24 · 해소 원장 22행 = 검사기 4 · AI후보 11 · 집계 7)

| 묶음 | 행 ID | 규칙 | 대상 | 고칠 파일 | 원인 | 조치 |
|---|---|---|---|---|---|---|
| P1 | V-4f7d4689 | E4 | MSG00251 | _trace.spec.ts 위반 입력 계획 | 조건 iCnt 가 조회 SP SSP0014_GET_USER_ID_CHECK 결과에 없는 사용자 수라 칸과 이어지지 않음 | Save 경로 호출 인자에서 칸(USER_ID 등)을 찾고 등록되지 않은 값을 넣어 알림을 잰다 |
| P2 | V-12443416 | E3 | DataUtil.checkRequiredOfSpread | _verify.spec.ts 필수 공란 | 화면 단위 행이라 비울 칸을 정하지 못함 | AS-IS 머리글 * 칸(USER_ID, VALID_YN)을 하나씩 비워 잰다(AS-IS DataUtil.cs:23) |
| P6 | V-bdf57f91 | E3 | 그리드 컬럼 필수 표시(라벨 *) | - | 하위 행 따라감 | 따로 고치지 않음 |
| P6 | T-05b050fe | E3 | B#1 · AS-IS MSG00004 저장 성공(건수) — "{0}개의 데이터가 저장되었습니다." | - | 하위 행 따라감 | 따로 고치지 않음 |
| P6 | T-9b5239a0 | E3 | B#2 · AS-IS MSG00284 저장 실패 | - | 하위 행 따라감 | 따로 고치지 않음 |
| P1 | T-327f2225 | E4 | MSG00251 | _trace.spec.ts 위반 입력 계획 | 조건 iCnt 가 조회 SP SSP0014_GET_USER_ID_CHECK 결과에 없는 사용자 수라 칸과 이어지지 않음 | Save 경로 호출 인자에서 칸(USER_ID 등)을 찾고 등록되지 않은 값을 넣어 알림을 잰다 |
| P6 | T-9fd15a45 | E3 | B#3 · AS-IS MSG00251 미등록 사용자 — "GSCM 시스템에 등록되지 않은 사용자 입니다. User ID : {0}" | - | 하위 행 따라감 | 따로 고치지 않음 |
| P6 | T-a3a7403e | E3 | L109#B#+ · checkRequiredOfSearch(Division 필수) | - | 하위 행 따라감 | 따로 고치지 않음 |
| P6 | T-eddd0c09 | E3 | L111#B#+ · SetDivisionAuthCheck(권한 Division 0건) | - | 하위 행 따라감 | 따로 고치지 않음 |
| P6 | T-28bfaa3e | E3 | A-1 · validations | - | 하위 행 따라감 | 따로 고치지 않음 |
| P1 | T-cd08042f | E4 | MSG00251 | _trace.spec.ts 위반 입력 계획 | 조건 iCnt 가 조회 SP SSP0014_GET_USER_ID_CHECK 결과에 없는 사용자 수라 칸과 이어지지 않음 | Save 경로 호출 인자에서 칸(USER_ID 등)을 찾고 등록되지 않은 값을 넣어 알림을 잰다 |
| P3 | V-9bcbf1f5 | F1 | SSP0014 컬럼별 저장 왕복 | saveprobe.ts cellRoundTrip | 다시 고른 값 대신 처음 고른 값과 재조회 값을 비교 | 저장한 값과 비교 |
| P4 | V-a70af79e | G2 | 조회조건 User ID(Name) | judge.py G9 판정 | 저장 전 검증 SP SSP0014_GET_USER_ID_CHECK 의 ^ 나누기를 조회조건 나누기로 셈 | 조회에서 부르는 SP 만 근거로 씀 |
| P4 | V-3809bf77 | G9 | 조회조건 User ID(Name) | judge.py G9 판정 | 저장 전 검증 SP SSP0014_GET_USER_ID_CHECK 의 ^ 나누기를 조회조건 나누기로 셈 | 조회에서 부르는 SP 만 근거로 씀 |
| P5 | FACT-60dc39ed | - | cell_rules.csv USER_ID | facts_cellrules.py | Columns[칸].CellType 대입을 읽지 않고, 호출이 주석 처리된 SetImageCell 을 사실로 기록(USER_ID) | 칸 단위 대입을 읽고 진입점에 닿지 않는 메서드는 뺌 |
| P5 | FACT-fd65724e | - | cell_rules.csv PART_LEADER | facts_cellrules.py | Columns[칸].CellType 대입을 읽지 않고, 호출이 주석 처리된 SetImageCell 을 사실로 기록(USER_ID) | 칸 단위 대입을 읽고 진입점에 닿지 않는 메서드는 뺌 |
| P5 | FACT-abb9f75b | - | cell_rules.csv TEAM_LEADER | facts_cellrules.py | Columns[칸].CellType 대입을 읽지 않고, 호출이 주석 처리된 SetImageCell 을 사실로 기록(USER_ID) | 칸 단위 대입을 읽고 진입점에 닿지 않는 메서드는 뺌 |
| P5 | FACT-9600b152 | - | cell_rules.csv MAIL_USER1 | facts_cellrules.py | Columns[칸].CellType 대입을 읽지 않고, 호출이 주석 처리된 SetImageCell 을 사실로 기록(USER_ID) | 칸 단위 대입을 읽고 진입점에 닿지 않는 메서드는 뺌 |
| P5 | FACT-df87091b | - | cell_rules.csv MAIL_USER2 | facts_cellrules.py | Columns[칸].CellType 대입을 읽지 않고, 호출이 주석 처리된 SetImageCell 을 사실로 기록(USER_ID) | 칸 단위 대입을 읽고 진입점에 닿지 않는 메서드는 뺌 |
| P5 | FACT-dbc495da | - | cell_rules.csv MAIL_USER3 | facts_cellrules.py | Columns[칸].CellType 대입을 읽지 않고, 호출이 주석 처리된 SetImageCell 을 사실로 기록(USER_ID) | 칸 단위 대입을 읽고 진입점에 닿지 않는 메서드는 뺌 |
| P5 | FACT-b5becdca | - | cell_rules.csv MAIL_USER4 | facts_cellrules.py | Columns[칸].CellType 대입을 읽지 않고, 호출이 주석 처리된 SetImageCell 을 사실로 기록(USER_ID) | 칸 단위 대입을 읽고 진입점에 닿지 않는 메서드는 뺌 |
| P5 | FACT-1f7d536f | - | cell_rules.csv MAIL_USER5 | facts_cellrules.py | Columns[칸].CellType 대입을 읽지 않고, 호출이 주석 처리된 SetImageCell 을 사실로 기록(USER_ID) | 칸 단위 대입을 읽고 진입점에 닿지 않는 메서드는 뺌 |

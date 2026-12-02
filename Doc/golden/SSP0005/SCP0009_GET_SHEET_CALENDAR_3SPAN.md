# SSP0005 · SCP0009_GET_SHEET_CALENDAR_3SPAN ↔ PKG_COM0000.P_SCP0009_GET_SHEET_CALENDAR_3SPAN

- 실행: 2026-12-02 03:27:41
- 파라미터: `{"p_start_yyyymmdd": "20261201", "p_end_yyyymmdd": "20271128"}`
- 종류: GET
- 빈 인자 p_start_yyyymmdd, p_end_yyyymmdd = 차등 검증 호출 #2 실측 AS-IS 인자(2026-12-01 23:58:26)

### 결과셋 1  As-is 435행 ↔ To-Be O_RC1 435행
- 일치
- 데이터 기준: 공통 435행 · AS-IS 전용 0행 · TO-BE 전용 0행 (AS-IS dev MSSQL ≠ 사내 Oracle 데이터 · 센티널 ''·'-'·'/' 동일 취급)
- 실제 순서(공통·유일 435행의 상대 순서 · AS-IS ORDER BY 키 SORT_ORDER_NO 기준 · 키 동률 묶음 0개(0행)는 묶음 안 순서가 AS-IS 에서 정해지지 않아 집합으로 비교): 일치

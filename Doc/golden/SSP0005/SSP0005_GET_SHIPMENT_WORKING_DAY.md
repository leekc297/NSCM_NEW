# SSP0005 · SSP0005_GET_SHIPMENT_WORKING_DAY ↔ PKG_SSP0005.P_SSP0005_GET_SHIPMENT_WORKING_DAY

- 실행: 2026-12-02 03:27:39
- 파라미터: `{"p_from_yyyymmdd": "20260101", "p_to_yyyymmdd": "20261231", "p_division_id": "40", "p_company_id": "", "debug_mode": "F"}`
- 종류: GET

### 결과셋 1  As-is 6행 ↔ To-Be O_RC1 6행
- 일치
- 데이터 기준: 공통 6행 · AS-IS 전용 0행 · TO-BE 전용 0행 (AS-IS dev MSSQL ≠ 사내 Oracle 데이터 · 센티널 ''·'-'·'/' 동일 취급)
- 실제 순서(공통·유일 6행의 상대 순서 · AS-IS ORDER BY 키 DIVISION_ID,COMPANY_ID 기준 · 키 동률 묶음 0개(0행)는 묶음 안 순서가 AS-IS 에서 정해지지 않아 집합으로 비교): 일치

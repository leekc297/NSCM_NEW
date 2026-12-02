# SSP0014 · SSP0014_GET_SHIPMENT_MODEL_PIC ↔ PKG_SSP0014.P_SSP0014_GET_MODEL_PIC

- 실행: 2026-12-01 20:15:09
- 파라미터: `{"p_division_id": "40", "p_operation_group": "", "p_from_site": "", "p_valid_yn": "", "p_item_id": "MCCM134010A1", "p_user_id": "bpark416", "p_language": "KO"}`
- 종류: GET
- 빈 인자 p_language = TO-BE 호출 기록 sqllog_calls.json #7073446 실측 인자(2026-11-25 00:58:23)

### 결과셋 1  As-is 0행 ↔ To-Be O_RC1 0행
- 일치
- 데이터 기준: 공통 0행 · AS-IS 전용 0행 · TO-BE 전용 0행 (AS-IS dev MSSQL ≠ 사내 Oracle 데이터 · 센티널 ''·'-'·'/' 동일 취급)
- 실제 순서(공통·유일 0행의 상대 순서 · AS-IS ORDER BY 키 DIVISION_ID,OPERATION_GROUP,FROM_SITE,ITEM_ID,USER_ID 기준 · 키 동률 묶음 0개(0행)는 묶음 안 순서가 AS-IS 에서 정해지지 않아 집합으로 비교): 비교 불가(공통 행 2 미만)

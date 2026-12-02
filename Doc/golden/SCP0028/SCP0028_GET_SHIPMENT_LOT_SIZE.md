# SCP0028 · SCP0028_GET_SHIPMENT_LOT_SIZE ↔ PKG_SCP0028.P_SCP0028_GET_SHIPMENT_LOT_SIZE

- 실행: 2026-12-01 20:14:57
- 파라미터: `{"p_division_id": "40", "p_operation_group": "", "p_from_site": "", "p_to_site": "", "p_trans_mode": "", "p_item_id": "MCCM134010A1", "p_valid": ""}`
- 종류: GET

### 결과셋 1  As-is 20행 ↔ To-Be O_RC1 20행
- 일치
- 데이터 기준: 공통 20행 · AS-IS 전용 0행 · TO-BE 전용 0행 (AS-IS dev MSSQL ≠ 사내 Oracle 데이터 · 센티널 ''·'-'·'/' 동일 취급)
- 실제 순서(공통·유일 20행의 상대 순서 · AS-IS ORDER BY 키 DIVISION_ID,OPERATION_GROUP_ID,FROM_SITE,TO_SITE,ITEM_ID,TRANS_MODE_CODE 기준 · 키 동률 묶음 0개(0행)는 묶음 안 순서가 AS-IS 에서 정해지지 않아 집합으로 비교): 일치

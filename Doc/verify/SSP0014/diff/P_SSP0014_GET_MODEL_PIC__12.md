# SSP0014 · SSP0014_GET_SHIPMENT_MODEL_PIC ↔ PKG_SSP0014.P_SSP0014_GET_MODEL_PIC

- 실행 2026-12-01 20:50:43 · AS-IS As-is MSSQL (LGCE_SCMDEV) [mssql] scp_mgr_dev@222.110.191.243:2433/LGCE_SCMDEV (readOnly) · TO-BE To-Be Oracle (ZIOUI1 / system → CURRENT_SCHEMA SCM_MGR) [oracle] system@59.19.252.148:2521/ZIOUI1 (매 호출 rollback) · 호출 원천 calls
- **판정 PASS** — 공통 7576행 전 컬럼 일치 · 키 원천 cleanup_spec.json · 키 DIVISION_ID+FROM_SITE+ITEM_ID · golden 집합 판정 PASS
- 호출 #12 sheet=main btn=SEARCH user=minyonglee1 FE 응답 행 7577 · 원천 Doc\verify\SSP0014\calls\_trace_W4c_정밀_판정_판정필요_해소_0.json
- TO-BE 인자(FE 본문): `{"divisionId": "40", "operationGroup": "", "fromSite": "AZ00-A,AZ00-E,CN00732500_40-P,TW00177500_40-P,KR03346900_40-P,KR00995200_40-P,CN02072800_40-P,IN00142000_40-P,KR01297200_40-P,KR40408500_40-P,KR04179400_40-E,HQ10-A,HQ10-P,PL01279700_40-P,KR04595000_40-P,KR02265100_40_KR-P,KR02265100_40-P,NJ01-P,NJ01-A,NJ01-E,HQ06-A,HQ06-E,HQ05_40-W,CN00254300_40-P,HQ10-E,KR00797800_40-P,KR00781800_40-P,VN00188600_40-P,KR02149300_40-A,KR00496300_40-P", "validYn": "", "itemId": "", "userId": "", "language": "KO"}`
- 세션 인자(호출 로그 SCM_COM_SQL_LOG): `{"sesLangCd": "KO", "sesUserId": "minyonglee1"}`
- AS-IS 인자(번역): `{"p_division_id": "40", "p_operation_group": "", "p_from_site": "AZ00-A,AZ00-E,CN00732500_40-P,TW00177500_40-P,KR03346900_40-P,KR00995200_40-P,CN02072800_40-P,IN00142000_40-P,KR01297200_40-P,KR40408500_40-P,KR04179400_40-E,HQ10-A,HQ10-P,PL01279700_40-P,KR04595000_40-P,KR02265100_40_KR-P,KR02265100_40-P,NJ01-P,NJ01-A,NJ01-E,HQ06-A,HQ06-E,HQ05_40-W,CN00254300_40-P,HQ10-E,KR00797800_40-P,KR00781800_40-P,VN00188600_40-P,KR02149300_40-A,KR00496300_40-P", "p_valid_yn": "", "p_item_id": "", "p_user_id": "", "p_language": "KO"}`

### 결과셋 1  As-is 7576행 ↔ To-Be O_RC1 7576행
- 일치
- 데이터 기준: 공통 7576행 · AS-IS 전용 0행 · TO-BE 전용 0행 (AS-IS dev MSSQL ≠ 사내 Oracle 데이터 · 센티널 ''·'-'·'/' 동일 취급)
- 실제 순서(공통·유일 7576행의 상대 순서 · AS-IS ORDER BY 키 DIVISION_ID,OPERATION_GROUP,FROM_SITE,ITEM_ID,USER_ID 기준 · 키 동률 묶음 0개(0행)는 묶음 안 순서가 AS-IS 에서 정해지지 않아 집합으로 비교): 일치

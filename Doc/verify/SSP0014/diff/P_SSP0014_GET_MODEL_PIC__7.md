# SSP0014 · SSP0014_GET_SHIPMENT_MODEL_PIC ↔ PKG_SSP0014.P_SSP0014_GET_MODEL_PIC

- 실행 2026-12-01 20:50:43 · AS-IS As-is MSSQL (LGCE_SCMDEV) [mssql] scp_mgr_dev@222.110.191.243:2433/LGCE_SCMDEV (readOnly) · TO-BE To-Be Oracle (ZIOUI1 / system → CURRENT_SCHEMA SCM_MGR) [oracle] system@59.19.252.148:2521/ZIOUI1 (매 호출 rollback) · 호출 원천 calls
- **판정 DIFF** — 공통 5202행 중 불일치 셀 5 — diff/P_SSP0014_GET_MODEL_PIC__7.csv · 키 원천 cleanup_spec.json · 키 DIVISION_ID+FROM_SITE+ITEM_ID · golden 집합 판정 DIFF
- 호출 #7 sheet=main btn=SEARCH user=minyonglee1 FE 응답 행 5203 · 원천 Doc\verify\SSP0014\calls\_trace_W4c_정밀_판정_판정필요_해소_0.json
- TO-BE 인자(FE 본문): `{"divisionId": "81", "operationGroup": "", "fromSite": "", "validYn": "", "itemId": "", "userId": "", "language": "KO"}`
- 세션 인자(호출 로그 SCM_COM_SQL_LOG): `{"sesLangCd": "KO", "sesUserId": "minyonglee1"}`
- AS-IS 인자(번역): `{"p_division_id": "81", "p_operation_group": "", "p_from_site": "", "p_valid_yn": "", "p_item_id": "", "p_user_id": "", "p_language": "KO"}`

### 결과셋 1  As-is 5202행 ↔ To-Be O_RC1 5202행
- 값 차이: As-is 전용 5행 / To-Be 전용 5행 (공통 컬럼 21)
| 측 | DIVISION_ID | OPERATION_GROUP | FROM_SITE | ITEM_ID | NICK_NAME | USER_ID | USER_NAME | PART_LEADER | PART_LEADER_NAME | TEAM_LEADER | TEAM_LEADER_NAME | VALID_YN |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A | 81 | A | WA00-A | ACEN1060I-B1-B03 | E61D-B03 | arembiok |  |  |  |  |  | Y |
| A | 81 | A | WA00-A | ACEN1060I-B1-B06 | E61D-B06 | arembiok |  |  |  |  |  | Y |
| A | 81 | A | WA00-A | ACEN1060I-B1-B15 | E61D-B15 | arembiok |  |  |  |  |  | Y |
| A | 81 | A | WA00-A | ACEN1060I-B1-B18 | E61D-B18 | arembiok |  | psobor |  |  |  | Y |
| A | 81 | A | WA00-A | ACEN1060I-B1-B19 | E61D-B19 | arembiok |  |  |  |  |  | Y |
| T | 81 | A | WA00-A | ACEN1060I-B1-B03 | E61D-B03 | arembiok | ALICJA REMBIOK |  |  |  |  | Y |
| T | 81 | A | WA00-A | ACEN1060I-B1-B06 | E61D-B06 | arembiok | ALICJA REMBIOK |  |  |  |  | Y |
| T | 81 | A | WA00-A | ACEN1060I-B1-B15 | E61D-B15 | arembiok | ALICJA REMBIOK |  |  |  |  | Y |
| T | 81 | A | WA00-A | ACEN1060I-B1-B18 | E61D-B18 | arembiok | ALICJA REMBIOK | psobor |  |  |  | Y |
| T | 81 | A | WA00-A | ACEN1060I-B1-B19 | E61D-B19 | arembiok | ALICJA REMBIOK |  |  |  |  | Y |
- 데이터 기준: 공통 5197행 · AS-IS 전용 5행 · TO-BE 전용 5행 (AS-IS dev MSSQL ≠ 사내 Oracle 데이터 · 센티널 ''·'-'·'/' 동일 취급)
- 실제 순서(공통·유일 5197행의 상대 순서 · AS-IS ORDER BY 키 DIVISION_ID,OPERATION_GROUP,FROM_SITE,ITEM_ID,USER_ID 기준 · 키 동률 묶음 0개(0행)는 묶음 안 순서가 AS-IS 에서 정해지지 않아 집합으로 비교): 일치

## 불일치 셀(≤50) — diff/P_SSP0014_GET_MODEL_PIC__7.csv
| 키 | 컬럼 | AS-IS | TO-BE |
|---|---|---|---|
| 81|WA00-A|ACEN1060I-B1-B03 | USER_NAME |  | ALICJA REMBIOK |
| 81|WA00-A|ACEN1060I-B1-B06 | USER_NAME |  | ALICJA REMBIOK |
| 81|WA00-A|ACEN1060I-B1-B15 | USER_NAME |  | ALICJA REMBIOK |
| 81|WA00-A|ACEN1060I-B1-B18 | USER_NAME |  | ALICJA REMBIOK |
| 81|WA00-A|ACEN1060I-B1-B19 | USER_NAME |  | ALICJA REMBIOK |

# SSP0005 · SSP0005_GET_SHIPMENT_WORKING_DAY ↔ PKG_SSP0005.P_SSP0005_GET_SHIPMENT_WORKING_DAY

- 실행 2026-12-01 23:58:26 · AS-IS As-is MSSQL (LGCE_SCMDEV) [mssql] scp_mgr_dev@222.110.191.243:2433/LGCE_SCMDEV (readOnly) · TO-BE To-Be Oracle (ZIOUI1 / system → CURRENT_SCHEMA SCM_MGR) [oracle] system@59.19.252.148:2521/ZIOUI1 (매 호출 rollback) · 호출 원천 calls
- **판정 ROWS_ONLY** — 공통행 0(키 company_id+division_id) — AS-IS 0행 ↔ TO-BE 0행 · 데이터 불일치(DEV MSSQL≠사내 Oracle) 또는 인자 불일치 → 판정필요 · 키 원천 cleanup_spec.json · 키 company_id+division_id · golden 집합 판정 PASS
- 호출 #53 sheet=Shipment Working Day btn=SEARCH user=minyonglee1 FE 응답 행 1 · 원천 Doc\verify\SSP0005\calls\_verify_그리드_조작_K3_Ctrl_클릭_다중선택_헤더_클릭_열_선택_Copy_Ctrl_C_우클릭_Hide_Colum_0.json
- TO-BE 인자(FE 본문): `{"fromYyyymmdd": "20211201", "toYyyymmdd": "20271128", "divisionId": "81,40,82,81_UC,81_HM,81_ST,81_HD,81_HG", "companyId": "HM00", "debugMode": "F"}`
- 세션 인자(호출 로그 SCM_COM_SQL_LOG): `{"sesLangCd": "KO", "sesUserId": "minyonglee1"}` · 같은 본문의 세션 조합 2종 중 최다(10회) 사용 — 나머지 [{'sesLangCd': 'KO', 'sesUserId': 'crjung'}]
- AS-IS 인자(번역): `{"p_from_yyyymmdd": "20211201", "p_to_yyyymmdd": "20271128", "p_division_id": "81,40,82,81_UC,81_HM,81_ST,81_HD,81_HG", "p_company_id": "HM00", "debug_mode": "F"}`

### 결과셋 1  As-is 0행 ↔ To-Be O_RC1 0행
- 일치
- 데이터 기준: 공통 0행 · AS-IS 전용 0행 · TO-BE 전용 0행 (AS-IS dev MSSQL ≠ 사내 Oracle 데이터 · 센티널 ''·'-'·'/' 동일 취급)
- 실제 순서(공통·유일 0행의 상대 순서 · AS-IS ORDER BY 키 DIVISION_ID,COMPANY_ID 기준 · 키 동률 묶음 0개(0행)는 묶음 안 순서가 AS-IS 에서 정해지지 않아 집합으로 비교): 비교 불가(공통 행 2 미만)

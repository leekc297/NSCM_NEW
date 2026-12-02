# SSP0005 · SSP0005_GET_SHIPMENT_WORKING_DAY ↔ PKG_SSP0005.P_SSP0005_GET_SHIPMENT_WORKING_DAY

- 실행 2026-12-01 23:58:26 · AS-IS As-is MSSQL (LGCE_SCMDEV) [mssql] scp_mgr_dev@222.110.191.243:2433/LGCE_SCMDEV (readOnly) · TO-BE To-Be Oracle (ZIOUI1 / system → CURRENT_SCHEMA SCM_MGR) [oracle] system@59.19.252.148:2521/ZIOUI1 (매 호출 rollback) · 호출 원천 calls
- **판정 ROWS_ONLY** — 공통행 0(키 company_id+division_id) — AS-IS 0행 ↔ TO-BE 0행 · 데이터 불일치(DEV MSSQL≠사내 Oracle) 또는 인자 불일치 → 판정필요 · 키 원천 cleanup_spec.json · 키 company_id+division_id · golden 집합 판정 PASS
- 호출 #12 sheet=Shipment Working Day btn=SEARCH user=fran.d.k FE 응답 행 1 · 원천 Doc\verify\SSP0005\calls\_trace_A10_조회_전_그리드_K4_버튼_구성_X-REOPEN_닫기_재오픈_0.json
- TO-BE 인자(FE 본문): `{"fromYyyymmdd": "20261201", "toYyyymmdd": "20271128", "divisionId": "81,40,82,81_UC,81_HM,81_ST,81_HD,81_HG", "companyId": "AZ00", "debugMode": "F"}`
- 세션 인자(호출 로그 SCM_COM_SQL_LOG): `{"sesLangCd": "KO", "sesUserId": "minyonglee1"}` · 같은 본문의 세션 조합 8종 중 최다(9회) 사용 — 나머지 [{'sesLangCd': 'KO', 'sesUserId': 'bindy122678'}, {'sesLangCd': 'KO', 'sesUserId': 'brightboy'}, {'sesLangCd': 'KO', 'sesUserId': 'crjung'}]
- AS-IS 인자(번역): `{"p_from_yyyymmdd": "20261201", "p_to_yyyymmdd": "20271128", "p_division_id": "81,40,82,81_UC,81_HM,81_ST,81_HD,81_HG", "p_company_id": "AZ00", "debug_mode": "F"}`

### 결과셋 1  As-is 0행 ↔ To-Be O_RC1 0행
- 일치
- 데이터 기준: 공통 0행 · AS-IS 전용 0행 · TO-BE 전용 0행 (AS-IS dev MSSQL ≠ 사내 Oracle 데이터 · 센티널 ''·'-'·'/' 동일 취급)
- 실제 순서(공통·유일 0행의 상대 순서 · AS-IS ORDER BY 키 DIVISION_ID,COMPANY_ID 기준 · 키 동률 묶음 0개(0행)는 묶음 안 순서가 AS-IS 에서 정해지지 않아 집합으로 비교): 비교 불가(공통 행 2 미만)

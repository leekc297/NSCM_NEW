# SSP0005 · SCP0009_GET_SHEET_CALENDAR_3SPAN ↔ PKG_COM0000.P_SCP0009_GET_SHEET_CALENDAR_3SPAN

- 실행 2026-12-01 23:58:26 · AS-IS As-is MSSQL (LGCE_SCMDEV) [mssql] scp_mgr_dev@222.110.191.243:2433/LGCE_SCMDEV (readOnly) · TO-BE To-Be Oracle (ZIOUI1 / system → CURRENT_SCHEMA SCM_MGR) [oracle] system@59.19.252.148:2521/ZIOUI1 (매 호출 rollback) · 호출 원천 calls
- **판정 PASS** — 공통 2634행 전 컬럼 일치 · 키 원천 auto · 키 COLUMN_NAME · golden 집합 판정 PASS
- 호출 #52 sheet=calendar btn=SEARCH user=minyonglee1 FE 응답 행 2635 · 원천 Doc\verify\SSP0005\calls\_verify_그리드_조작_K3_Ctrl_클릭_다중선택_헤더_클릭_열_선택_Copy_Ctrl_C_우클릭_Hide_Colum_0.json
- TO-BE 인자(FE 본문): `{"startYyyymmdd": "20211201", "endYyyymmdd": "20271128"}`
- 세션 인자(호출 로그 SCM_COM_SQL_LOG): `{"sesLangCd": "KO", "sesUserId": "minyonglee1"}` · 같은 본문의 세션 조합 2종 중 최다(33회) 사용 — 나머지 [{'sesLangCd': 'KO', 'sesUserId': 'crjung'}]
- AS-IS 인자(번역): `{"p_start_yyyymmdd": "20211201", "p_end_yyyymmdd": "20271128"}`

### 결과셋 1  As-is 2634행 ↔ To-Be O_RC1 2634행
- 일치
- 데이터 기준: 공통 2634행 · AS-IS 전용 0행 · TO-BE 전용 0행 (AS-IS dev MSSQL ≠ 사내 Oracle 데이터 · 센티널 ''·'-'·'/' 동일 취급)
- 실제 순서(공통·유일 2634행의 상대 순서 · AS-IS ORDER BY 키 SORT_ORDER_NO 기준 · 키 동률 묶음 0개(0행)는 묶음 안 순서가 AS-IS 에서 정해지지 않아 집합으로 비교): 일치

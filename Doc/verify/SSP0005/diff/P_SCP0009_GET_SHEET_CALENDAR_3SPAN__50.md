# SSP0005 · SCP0009_GET_SHEET_CALENDAR_3SPAN ↔ PKG_COM0000.P_SCP0009_GET_SHEET_CALENDAR_3SPAN

- 실행 2026-12-01 23:58:26 · AS-IS As-is MSSQL (LGCE_SCMDEV) [mssql] scp_mgr_dev@222.110.191.243:2433/LGCE_SCMDEV (readOnly) · TO-BE To-Be Oracle (ZIOUI1 / system → CURRENT_SCHEMA SCM_MGR) [oracle] system@59.19.252.148:2521/ZIOUI1 (매 호출 rollback) · 호출 원천 calls
- **판정 PASS** — 공통 1315행 전 컬럼 일치 · 키 원천 auto · 키 COLUMN_NAME · golden 집합 판정 PASS
- 호출 #50 sheet=calendar btn=SEARCH user=minyonglee1 FE 응답 행 1316 · 원천 Doc\verify\SSP0005\calls\_verify_Sort_F3_Filter_F4_버튼_단축키_K1_정렬_3단_토글_필터_UI_적용_해제_행수_0.json
- TO-BE 인자(FE 본문): `{"startYyyymmdd": "20241201", "endYyyymmdd": "20271128"}`
- 세션 인자(호출 로그 SCM_COM_SQL_LOG): `{"sesLangCd": "KO", "sesUserId": "minyonglee1"}` · 같은 본문의 세션 조합 3종 중 최다(5회) 사용 — 나머지 [{'sesLangCd': 'KO', 'sesUserId': 'crjung'}, {'sesLangCd': 'KO', 'sesUserId': 'cnsytchoi'}]
- AS-IS 인자(번역): `{"p_start_yyyymmdd": "20241201", "p_end_yyyymmdd": "20271128"}`

### 결과셋 1  As-is 1315행 ↔ To-Be O_RC1 1315행
- 일치
- 데이터 기준: 공통 1315행 · AS-IS 전용 0행 · TO-BE 전용 0행 (AS-IS dev MSSQL ≠ 사내 Oracle 데이터 · 센티널 ''·'-'·'/' 동일 취급)
- 실제 순서(공통·유일 1315행의 상대 순서 · AS-IS ORDER BY 키 SORT_ORDER_NO 기준 · 키 동률 묶음 0개(0행)는 묶음 안 순서가 AS-IS 에서 정해지지 않아 집합으로 비교): 일치

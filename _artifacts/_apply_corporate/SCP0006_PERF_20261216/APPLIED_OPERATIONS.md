# SCP0006 사내 적용 기록 (ZIOUI1)

## 1. 수량 카운트 문장 BOM 엔지니어링 확인 조건 변경

- 표시: [E20261216-SCP0006BOMENG] 2줄
- 대상: PKG_SCP0006 BODY 719줄(_SITE), 1298줄(_SITE_82)
- 적용 전 확인: LAST_DDL 2026-12-15 18:03:24, DB 원문과 body_before.sql 일치
- 적용: 2026-12-16 17:59:29, VALID, 컴파일 오류 0건. 적용 뒤 원문 body_after.sql
- 측정: 사업부 81, 82, 40 결과 행, 해시 3건 일치. 두 번째 실행 합계 6.05초 → 7.10초
- 되돌림: body_before.sql 로 CREATE OR REPLACE

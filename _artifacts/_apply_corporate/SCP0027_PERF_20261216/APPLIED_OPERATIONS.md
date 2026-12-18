# SCP0027 사내 적용 기록 (2026-12-16)

## 1. 옵티마이저 샘플 설정 1줄 추가

- 대상: SCM_MGR.PKG_SCP0027 PACKAGE BODY, P_SCP0027_GET_PROJECTROUTE_ELECTRODE 시작 BEGIN 바로 뒤
- 표시: [E20261216-SCP0027DS]
- 적용 전 확인: LAST_DDL 2026-12-11 11:51:52, DB 원문과 body_before.sql 일치
- 적용: 2026-12-16 17:00:02 컴파일, VALID, 컴파일 오류 0건. 같은 시각 비교 시험으로 17:05 까지 적용 전 본문과 번갈아 컴파일했고 마지막은 적용 뒤 본문임
- 적용 전 원문: body_before.sql, 적용 뒤 원문: body_after_ds.sql
- 측정: 6개 조건 결과 행 묶음 해시 일치. 적용 전후 합계 7.47~8.23초, 7.57~9.13초
- 되돌림: body_before.sql 로 CREATE OR REPLACE

## 2. 미등록 분기 힌트 보완

- 표시: [E20261216-SCP0027HINT]
- 변경: INDEX(XA IX03_SCM_MST_MODEL_BOM) 삭제, USE_NL(XA XB XC) → USE_NL(XB XC)
- 적용 전 확인: LAST_DDL 2026-12-16 17:04:41, DB 원문과 body_after_ds.sql 일치
- 적용: 2026-12-16 17:34:58, VALID, 컴파일 오류 0건. 적용 뒤 원문 body_after_hint.sql
- 측정: 6개 조건 결과 행 묶음 일치, 합계 7.57초 → 7.92초
- 되돌림: body_after_ds.sql 로 CREATE OR REPLACE

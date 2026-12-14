# SCP0027 조회 속도 개선 사내 ZIOUI1 적용 (2026-12-09)

| 시각 | 객체 | 작업 | 결과 |
|---|---|---|---|
| 18:35:29 | SCM_MGR.PKG_SCP0027 PACKAGE BODY | 10_PATCH 4곳 바꿈(닉네임 함수 2곳 제거, 바깥 조회 1곳, 별칭 1곳) | VALID, 오류 0, 899줄 / 45,619자 |
| 18:35:29 | SCM_MGR.ZB_SCP0027_PERF_20261209 | 적용 전 원문 보관 표 생성, 1행 | 원문 LAST_DDL 2026-12-08 13:31:29 |
| 18:30 ~ 18:37 | SCM_MGR.PKG_SCP0027_PT | 비교용 시험 사본 생성 뒤 삭제 | 남은 객체 0 |

- 적용 기준 원문: 2026-12-09 18:33 조회, LAST_DDL 2026-12-08 13:31:29, 899줄 / 45,328자
- 결과 비교: _artifacts/_diagnostics/SCP0027_PERF_20261209/30_fix/compare.log, compare_applied.log (10개 조건 불일치 0)
- 되돌림: _deploy_packages/SCP0027_PERF_CLOUD_20261209/A_DB/99_ROLLBACK.sql

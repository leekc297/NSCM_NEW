# SCP0031 사내 적용 기록 (ZIOUI1)

## 1. 결과 문장 3배 반복 결합 제거, 주/월 먼저 합산

- 표시: [E20261217-SCP0031PIVOT]
- 대상: PKG_SCP0031 BODY 1524~1677줄(적용 전 기준)
- 적용 전 확인: LAST_DDL 2026-12-08 13:31:24, DB 원문과 body_before.sql 일치
- 적용: 2026-12-17 17:10:08, VALID, 컴파일 오류 0건. 적용 뒤 원문 body_after_v1h.sql
- 측정: 81, 82 행 수와 해시 일치

## 2. 번호 표(XGID) 1번만 생성

- 대상: 결과 문장 머리(1411줄)와 IA, XB 번호 표
- 적용 전 확인: LAST_DDL 2026-12-17 17:10:08, DB 원문과 body_after_v1h.sql 일치
- 적용: 2026-12-17 17:19:54, VALID, 컴파일 오류 0건. 적용 뒤 원문 body_after.sql
- 측정: 81, 82 행 수와 해시 일치

## 3. 세트 표 만들기를 품목, Nick Name 조건 분기 안으로 옮김 [E20261217-SCP0031RANK]

- 대상: PKG_SCP0031 BODY 228~266줄(v2 기준), GT_SCP0031_RANK, GT_SCP0031_ITEM INSERT
- 적용 전 확인: LAST_DDL 2026-12-17 17:19:54, DB 원문과 body_after.sql 일치
- 적용: 2026-12-17 19:36:49, VALID, 컴파일 오류 0건. 적용 뒤 원문 body_v3.sql(1829줄)
- 측정: tools/Gen/pkg_perf_bench.py 조건 3건(81, 82, 품목 조건) 행 수, 해시 일치. base3.json, after3.json
- 클라우드 패키지: _artifacts/_deploy_packages/SCP0031_PERF_CLOUD_20261217_V3

## 되돌림

- body_before.sql 로 CREATE OR REPLACE
- v3 만 되돌림: body_after.sql 로 CREATE OR REPLACE

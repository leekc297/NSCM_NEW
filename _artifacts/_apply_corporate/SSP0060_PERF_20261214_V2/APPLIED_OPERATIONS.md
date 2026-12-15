# SSP0060 첫 조회 속도 개선 사내 ZIOUI1 적용 기록 (2026-12-14)

표식 [E20261214-SSP0060MES], [E20261214-SSP0060OPG]. 작업 폴더 _artifacts/_diagnostics/SSP0060_PERF_20261214C

| 시각 | 작업 | 결과 |
|---|---|---|
| 16:03 ~ 16:08 | 시험 사본 PKG_SSP0060_PT 만들고 대조 뒤 삭제 | 37개 조건, 결과 58개 같음 |
| 16:08:24 | PKG_SSP0060 PACKAGE BODY 적용 | 적용 직전 원문 = 작업 시작 원문, VALID, 오류 0, SCM_MGR INVALID 46 → 46 |
| 16:08 ~ 16:09 | 원복 뒤 이관 파일 실행(00, 05, 95, 10, 90, 95, 10, 99, 10, 90) | 종료코드 0, 오류 줄 0건 |
| 16:09:07 | 최종 상태 | DB 원문 = TOBE 파일. 시험 보관 표 삭제 |

되돌리기: python _artifacts/_diagnostics/SSP0060_PERF_20261214C/14_apply.py rollback, 또는 이 폴더 ASIS 파일을 CREATE OR REPLACE 로 컴파일.

GRANT, 시노님, 인덱스 변경 없음.

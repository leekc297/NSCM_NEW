# SSP0046, SSP0060 조회 속도 개선 사내 ZIOUI1 적용 기록 (2026-12-14)

표식 [E20261214-SSP0046BOD], [E20261214-SSP0046ITEM], [E20261214-SSP0060VER], [E20261214-SSP0060DTL]. 작업 폴더 _artifacts/_diagnostics/SSP0046_SSP0060_PERF_20261214

| 시각 | 작업 | 결과 |
|---|---|---|
| 15:14 ~ 15:23 | 시험 사본 PKG_SSP0046_PT, PKG_SSP0060_PT 만들고 대조 뒤 삭제 | 22개 조건 결과 같음. 사본 삭제함 |
| 15:22:29 | PKG_SSP0046, PKG_SSP0060 PACKAGE BODY 적용 | 적용 직전 원문 = 작업 시작 원문(15:03:48), VALID, 오류 0, SCM_MGR INVALID 49 → 49 |
| 15:29:54 | 이관 패키지 시험용 원복 | 적용 전 원문 |
| 15:30 ~ 15:31 | 이관 패키지 실행(00, 05, 95, 10, 20, 90, 95, 10, 99, 10, 90) | 종료코드 0, 오류 줄 0건 |
| 15:31:46 | PKG_SSP0046 을 CRLF 원문으로 다시 컴파일. 시험 보관 표 2개 삭제 | DB 원문 = TOBE 파일, VALID, 오류 0, INVALID 46 |

되돌리기: python _artifacts/_diagnostics/SSP0046_SSP0060_PERF_20261214/14_apply.py rollback, 또는 이 폴더 ASIS 파일을 CREATE OR REPLACE 로 컴파일.

GRANT, 시노님, 인덱스 변경 없음.

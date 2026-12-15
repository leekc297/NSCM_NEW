# SSP0060 조회 속도 V3 사내 적용 기록
- 대상: SCM_MGR.PKG_SSP0060 PACKAGE BODY, ZIOUI1, 2026-12-14 16:41:17, VALID, 오류 0
- 변경: oWMS 재고 2곳(상태값마다 9번 읽기 → 1번), 품목 목록 실행 2번 → 1번(PSI Comment 를 내부 프로시저로 나눔)
- 검증: 37개 조건 결과 파일 58개 차이 0(시험본, 적용본), 품목 조건 4종 순서 포함 일치
- 되돌림: python _artifacts/_diagnostics/SSP0060_PERF_20261214E/14_apply.py rollback

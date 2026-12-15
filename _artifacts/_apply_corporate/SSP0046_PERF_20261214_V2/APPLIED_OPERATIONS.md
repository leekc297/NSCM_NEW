# SSP0046 조회 속도 3차 사내 적용 (2026-12-14)

- 대상: ZIOUI1, SCM_MGR.PKG_SSP0046 PACKAGE BODY. 17:15 적용. 이관 파일 시험으로 원복, 재적용 뒤 같은 본문으로 다시 컴파일함
- 마커: E20261214-SSP0046STK, SSP0046NICK, SSP0046GATE, SSP0046BOH, SSP0046PVT, SSP0046DEPT
- 대조: 조회 조건 49개 결과 같음(12개 기본, 22개 품목, 공장, 팀, 고객, MKT_FCST 대상 있음, 15개 재고 있는 일자)
- 원복: 이 폴더에서 `python 14_apply.py rollback` (DB 본문이 TOBE 와 같을 때만 실행됨)
- 인덱스, 힌트, 메타 변경 없음

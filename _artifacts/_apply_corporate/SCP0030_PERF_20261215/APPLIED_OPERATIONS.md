# SCP0030 BOD ITEM 조회 속도 사내 적용 (2026-12-15)

- 대상: ZIOUI1, SCM_MGR.PKG_SCP0030 PACKAGE BODY. 10:45:46 적용, VALID, 오류 0. 적용 전 원문 LAST_DDL 2026-12-08 15:16:31, 1025줄
- 마커: E20261215-SCP0030ITEMIN (342~351줄)
- 내용: P_SCP0030_GET_BOD_ITEM 품목 마스터 SCM_MST_ITEM_SN 를 BOD ITEM 품목과 맞출 때 EXISTS 대신 품목 목록(9,267건)을 먼저 묶은 IN 으로 바꿈
- 대조: 9개 조건(BOD ITEM 6개, Excluded Item 2개, BOD 팝업 1개) 결과 파일 다름 0
- 측정(DB 문장, 3회 평균): 품목 AMCOME 0.76 → 0.64초, 닉네임 E78 0.59 → 0.48초, 사업부 81 1.19 → 1.06초, 기본 조건 2.33 → 2.38초. 품목 마스터 연결 작업 메모리 96MB → 2MB
- 새 힌트, 인덱스 없음. INVALID 객체 전 45건, 후 45건
- 이관 파일: _artifacts/_deploy_packages/SCP0030_PERF_CLOUD_20261215/A_DB
- 원복: 이 폴더에서 `python 14_apply.py rollback` (DB 본문이 TOBE 와 같을 때만 실행됨)

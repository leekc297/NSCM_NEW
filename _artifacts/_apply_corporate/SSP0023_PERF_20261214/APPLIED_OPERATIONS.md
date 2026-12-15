# SSP0023 조회 속도 사내 적용 (2026-12-14)

- 대상: ZIOUI1, SCM_MGR.PKG_SSP0023 PACKAGE BODY. 18:51 적용. 이관 파일 시험으로 원복, 재적용 뒤 18:55:13 같은 본문으로 다시 컴파일함
- 마커: E20261214-SSP0023SITEM, CONFIRM, INV, RES, DTL, MODEL
- 내용: 모델 조건의 FN_GET_ITEM_LIKE_CONDITION 을 조회 시작 때 1번만 실행. 사이트 품목 뷰 9번 읽기 → 1번. 상세의 출하계획 표를 요청 행마다 다시 읽지 않음
- 대조: 정규 조건 결과 파일 18개 다름 0. 넓은 조건 142개 중 136개 같음, 40 상세 6개(20200702, 20200731, 20200804)는 MERGE_NUM 만 다름
- MERGE_NUM: 정렬 기준이 같은 행끼리의 순번이라 기존 원문도 순서를 정하지 않음. MERGE_NUM 을 뺀 행, 묶음별 순번 값, 묶음 순서는 6개 조건 같음
- 측정: 40 NJ00 모델 1개 36.09 → 0.36초. 40 HQ00 본 조회 1.73 → 0.63초, 상세 2.25 → 0.49초
- 새 힌트, 인덱스 없음. INVALID 객체 전 45건, 후 45건
- 이관 파일: _artifacts/_deploy_packages/SSP0023_PERF_CLOUD_20261214/A_DB
- 원복: 이 폴더에서 `python 14_apply.py rollback` (DB 본문이 TOBE 와 같을 때만 실행됨)

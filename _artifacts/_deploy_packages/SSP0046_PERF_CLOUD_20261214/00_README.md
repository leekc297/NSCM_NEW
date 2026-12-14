# SSP0046 조회 속도 개선 클라우드 적용 (2026-12-14)

대상: SCM_MGR.PKG_SSP0046 PACKAGE BODY 1개, SCM_MGR.DM_PLN_MKT_FCST 인덱스 1개. 메인 조회 P_SSP0046_GET_SHIPMENT_REQUEST 만 바뀜. 12-09 사내 적용분을 함께 담음.

## 바뀌는 곳

| 위치 | 변경 전 | 변경 후 |
|---|---|---|
| GT_SSP0046_MKT 적재(12-09) | DM_PLN_MKT_FCST 의 MKT_FCST 를 전체 기간 읽음 | 리드타임 최소, 최대로 구한 도착일 범위만 읽음 |
| GT_SSP0046_PIVOT 의 BOD_ID, NICK_NAME | 행마다 SCP_MST_BOD_V, SCM_MST_ITEM_SN 을 다시 읽음 | MERGE 1번으로 붙임. BOD_ID 고르는 순서는 같음 |
| SHIP_REQ, SHIP_PLAN 적재의 품목 구분 | SCM_MST_ITEM_SN 전체를 DISTINCT 로 읽어 조인 | EXISTS |
| ROW DATA 적재의 품목 별칭 | 사업부 전체 품목 집계 | GT_SSP0046_PLAN, GT_SSP0046_SHIP_REQ 에 있는 품목만 집계 |
| IDX_DM_PLN_MKT_FCST_N4 | 없음 | DIVISION_ID, SCM_SITE_ID, MEASURE, YYYYMMDD |

## 실행 순서

1. A_DB/95_PERF_CHECK.sql: 적용 전 속도 기록
2. A_DB/05_SOURCE_DUMP.sql: 클라우드 원문을 SSP0046_CLOUD_BODY_20261214.txt 로 받음
3. A_DB/00_PRECHECK.sql
4. A_DB/10_PATCH.sql: 7곳을 먼저 찾고, 하나라도 1곳으로 정해지지 않으면 바꾸지 않고 멈춤(ORA-20999)
5. A_DB/20_INDEX.sql
6. A_DB/90_VERIFY.sql
7. A_DB/95_PERF_CHECK.sql: 적용 뒤 속도 기록

되돌림: A_DB/99_ROLLBACK.sql(보관 표 ZB_SSP0046_PERF_20261214 의 원문). 인덱스는 DROP INDEX SCM_MGR.IDX_DM_PLN_MKT_FCST_N4.

회신: 95 적용 전, 적용 뒤 결과와 10 결과. 10 이 멈추면 05 결과 파일도 회신.

## 사내 ZIOUI1 결과 (2번째 조회, 12-14 변경 전후)

| 조건 | 적용 전 | 적용 뒤 |
|---|---|---|
| Pack Biz 81, 20261214~20270207 | 2.45초 | 0.76초 |
| Pack Biz 82, 같은 기간 | 1.51초 | 0.66초 |
| Cell Biz 81, 같은 기간 | 0.68초 | 0.34초 |
| Cell Biz 40, 같은 기간 | 4.11초 | 0.52초 |

- 12개 조건 결과가 순서까지 같음. 0행 조건 2개(Cell Biz 81 팀 70021414, Pack Biz 81_HM) 포함
- 10_PATCH 바꾸기 시험 5경우: 12-09 전 원문 7곳, 현재 원문 4곳, 적용본 0곳, 들여쓰기 바꾼 원문 7곳, 낱말 다른 원문 멈춤
- SQL*Plus 로 00, 05, 95, 10, 20, 90, 95, 10, 99, 10, 90 실행해 종료코드 0, 오류 줄 0건
- 20_INDEX 의 인덱스 만들기 문장은 미실행. 사내에 같은 인덱스가 있어 건너뜀 경로만 확인함

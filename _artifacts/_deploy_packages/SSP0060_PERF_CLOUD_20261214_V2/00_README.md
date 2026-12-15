# SSP0060 첫 조회 속도 개선 클라우드 적용 V2 (2026-12-14)

대상: SCM_MGR.PKG_SSP0060 PACKAGE BODY 1개. SSP0060_PERF_CLOUD_20261214 다음에 적용함. 인덱스 추가 없음.

## 바뀌는 곳

| 프로시저 | 변경 전 | 변경 후 |
|---|---|---|
| P_SSP0060_GET_SHIPMENT_PLAN | 회사의 MES 재고 인덱스를 전체 일자 범위로 읽음 | 재고가 있는 출하 사이트를 먼저 정하고 조회 일자만 읽음 |
| P_SSP0060_GET_SHIPMENT_PLAN | ESS(82) 생산계획 버전 1개를 전부 읽음 | 공정 그룹을 먼저 정하고 대상 사이트만 읽음 |
| P_SSP0060_GET_MES_STOCK, P_SSP0060_GET_MES_STOCK_DETAIL | 메인과 같은 MES 재고 읽기 | 메인과 같은 방식으로 좁힘 |

## 실행 순서

1. A_DB/95_PERF_CHECK.sql: 적용 전 기록
2. A_DB/05_SOURCE_DUMP.sql
3. A_DB/00_PRECHECK.sql
4. A_DB/10_PATCH.sql: 10곳을 먼저 찾고, 하나라도 1곳으로 정해지지 않으면 바꾸지 않고 멈춤(ORA-20999)
5. A_DB/90_VERIFY.sql
6. A_DB/95_PERF_CHECK.sql: 적용 뒤 기록

되돌림: A_DB/99_ROLLBACK.sql(보관 표 ZB_SSP0060_PERF_20261214_V2 의 원문).

회신: 95 적용 전, 적용 뒤 결과와 10 결과. 10 이 멈추면 05 결과 파일도 회신.

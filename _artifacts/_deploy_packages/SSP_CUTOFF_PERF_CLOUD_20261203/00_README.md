# SSP 출하계획 CUTOFF 속도 개선 (2026-12-03)

대상: 클라우드 DB 담당. 계정 SCM_MGR 권한, SQL*Plus 또는 SQL Developer(F5), UTF-8(SQL*Plus 는 NLS_LANG=KOREAN_KOREA.AL32UTF8).

## 실행 순서

| 순서 | 파일 | 볼 것 |
|---|---|---|
| 1 | A_DB/00_PRECHECK.sql | 2번(실행 중인 잡) 0행, 3번(SCM_DNM_STOCK_V.ORG_CUTOFF_DATE) 1행, 4번 2행 VALID |
| 2 | A_DB/10_PATCH.sql | [적용] 2줄, 컴파일 오류 0건. 원문이 기준과 다르면 아무것도 바꾸지 않고 멈춤. 다시 실행하면 [건너뜀] |
| 3 | A_DB/90_VERIFY.sql | 1번 2행 VALID, 오류 0, 적용 표시 Y. 2번 0행 |
| 원복 | A_DB/99_ROLLBACK.sql | 보관 표 ZB_SSP_CUTOFF_PERF_20261203 의 원문으로 되돌림 |

90_VERIFY 1번의 LINES_CHARS 가 CORP_LINES_CHARS 와 같으면 클라우드 원문이 사내 적용본과 같음. 다르면 바꾼 곳 밖에 사내와 다른 부분이 있는 것이고 동작에는 영향 없음.

3번이 0행이면 10_PATCH 가 멈춤. SCM_DNM_STOCK_V 를 사내(ORG_CUTOFF_DATE 열 포함)와 맞춘 뒤 실행함.

## 바뀐 곳

| SP | 수정 전 | 수정 뒤 |
|---|---|---|
| PR_SSP_PLN_SHIP_PLAN_CUTOFF | 법인마다 SCM_DNM_STOCK_V 재고 건수를 전부 셈 | ORG_CUTOFF_DATE 조건으로 원장 마감일 인덱스를 타고 1건 확인에서 멈춤. 건수는 재고 있음(> 0) 판정에만 씀 |
| PR_SSP_ANL_SHIP_PLAN_CUTOFF | WH_STOCK, BALANCE 행마다 GT_SSP_ANL_SHIP_PLAN_C 전체를 다시 읽음 | WH_STOCK = 일자별 합의 앞 일자 누계, BALANCE = 같은 키, 일자 SHIP_PLAN 합 외부조인 |

## 사내 ZIOUI1 측정 (2026-12-03, 기준일 20261203, 법인 11개)

| 구분 | PR_SSP_PLN_SHIP_PLAN_CUTOFF 소요 |
|---|---|
| 수정 전 | 403.6초 |
| 수정 뒤 | 118.1초 |

수정 전후 실행 결과 7개 표(SSP_ANL_SHIP_PLAN_C 139,501행, SSP_ANL_SHIP_CONFIRM 569행, SSP_ANL_OWMS_STOCK_C2 56,613행 등) 일치함. 실행마다 새로 붙는 값(일시, CONFIRM_ID, 순번)은 비교에서 뺌.

이 패키지는 사내에서 원문을 수정 전으로 되돌린 뒤 00 → 10 → 90 → 10(건너뜀) → 99 → 10 순서로 SQL*Plus 실행해 확인함. 적용 결과 원문이 사내 적용본과 같음.

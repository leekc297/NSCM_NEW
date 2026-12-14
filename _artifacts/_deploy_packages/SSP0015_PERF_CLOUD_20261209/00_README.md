# SSP0015 Shipment Result, Shipment PSI 조회 속도 개선 (2026-12-09, 16:41 판)

대상: 클라우드 DB 담당. 계정 SCM_MGR 권한, SQL*Plus 또는 SQL Developer(F5), UTF-8(SQL*Plus 는 NLS_LANG=KOREAN_KOREA.AL32UTF8).

## 실행 순서

| 순서 | 파일 | 볼 것 |
|---|---|---|
| 0 | A_DB/95_PERF_CHECK.sql | 적용 전 1회 실행. 2번 [SHIPMENT_PSI] 2줄, [SHIPMENT_RESULT] 4줄, [STOCK_LOCATION_DETAIL] 2줄 초를 회신 |
| 1 | A_DB/00_PRECHECK.sql | 2번 2행 VALID, APPLIED_YN 두 글자(TEAM 변경, WH_STOCK 변경)가 YY 가 아님. 3번 PK 2행(SCM_ADM_USER_M = USER_ID, SCM_MST_SSO_DEPT_INFO = DEPT_ID) |
| 2 | A_DB/10_PATCH.sql | [바꿀 곳] n곳, [적용] 1줄, 컴파일 오류 0건. 이미 바뀐 곳은 [건너뜀] 줄로 넘어감. 나머지 원문이 기준과 다르면 아무것도 바꾸지 않고 멈춤 |
| 3 | A_DB/90_VERIFY.sql | 1번 2행 VALID, 오류 0, 적용 표시 YY. 2번 1행. 3번 [SHIPMENT_PSI] 1줄, [SHIPMENT_RESULT] 2줄, [STOCK_LOCATION_DETAIL] 1줄이 오류 없이 나옴 |
| 4 | A_DB/95_PERF_CHECK.sql | 적용 뒤 1회 실행. 2번 조회 줄과 3번 문장별 소요를 회신 |
| 원복 | A_DB/99_ROLLBACK.sql | 보관 표 ZB_SSP0015_PERF_20261209 의 원문으로 되돌림 |

90_VERIFY 1번의 LINES_CHARS 가 CORP_LINES_CHARS(10920 / 581554)와 같으면 클라우드 원문이 사내 적용본과 같음. 다르면 바꾼 곳 밖에 사내와 다른 부분이 있는 것임. 12-09 16:19 클라우드 점검 회신 기준 클라우드 원문 11,157줄, 사내 10,918줄이라 다르게 나옴.

95_PERF_CHECK 3번은 V$SQL 조회 권한이 없으면 ORA-00942 가 나오고 그 항목만 빠짐.

## 바뀐 곳 1 (TEAM)

PKG_SSP0015.P_SSP0015_GET_SHIPMENT_RESULT 안 TEAM 열 스칼라 서브쿼리 3곳(ERP 실적 CONFIRM_ID 있음, ERP 실적 CONFIRM_ID 없음, OWMS 실적). 표식 `[E20261209-SSP0015TEAM]`.

| 수정 전 | 수정 뒤 |
|---|---|
| SCM_ADM_USER_M(8,614행)과 SCM_MST_SSO_DEPT_INFO(21,518행)를 행마다 전체 해시 조인한 뒤 SCM_MST_SITE_ITEM 담당자(OWNER)로 거름 | SCM_MST_SITE_ITEM 담당자(DISTINCT OWNER)를 먼저 구한 뒤 SCM_ADM_USER_M PK(USER_ID), SCM_MST_SSO_DEPT_INFO PK(DEPT_ID)로 조인 |

USER_ID, DEPT_ID 가 두 표의 PK 라 담당자 1명당 부서 1행이 나오고, 수정 전 IN 조건과 결과 행 집합이 같음. LISTAGG 순서(DEPT_NAME_KO)도 그대로임.

## 사내 ZIOUI1 측정 (2026-12-09, python 호출 2회, 같은 세션)

| 조건 | 수정 전 2회차 | 수정 뒤 1회 / 2회 | buffer gets 수정 전 → 뒤 | 결과 |
|---|---|---|---|---|
| 20261111~20261119, 유형 E,O (로그 6848651) | 7.65초 | 0.21 / 0.20초 | 5,622,013 → 31,442 | 545행 일치 |
| 20261111~20261119, 유형 P,S (로그 6848874) | 7.91초 | 0.23 / 0.17초 | 5,617,541 → 26,976 | 431행 일치 |
| 20261101~20261130, 유형 전체, REAL_FLAG Y | 15.64초 | 0.71 / 0.68초 | 11,707,882 → 102,396 | 2,288행 일치 |
| 20261101~20261130, 유형 전체, REAL_FLAG N | 16.77초 | 0.48 / 0.48초 | 11,678,061 → 72,575 | 1,457행 일치 |

결과 일치 = 결과 커서 전 행을 같은 순서로 비교(파일 바이트 비교와 md5 해시). 수정 전 첫 회 조회(E,O)는 118.18초였음.

SQL*Plus(95_PERF_CHECK) 사내 측정, 최근 30일: 수정 전 REAL_FLAG Y 8.06 / 7.98초, N 8.08 / 8.01초 → 수정 뒤 Y 0.32 / 0.30초, N 0.21 / 0.22초. 행 수 1,513행, 1,028행 같음.

## 바뀐 곳 2 (WH_STOCK)

PKG_SSP0015.P_SSP0015_GET_SHIPMENT_PSI 안 [I]WH_STOCK 적재문의 B 뷰(POUCH 입고 수량), IA 뷰(HOLD 재고) WHERE 에 `ROWNUM > 0` 1줄씩. 표식 `[E20261209-SSP0015WHS]`. ROWNUM 은 1부터라 거르는 행 없음.

클라우드 점검 회신(12-09 16:19) 사용자 조회 76.39초 중 이 문장 33.61초, buffer gets 2,897,217. 작업 테이블을 1행으로 보고 B 뷰(SCP_MST_FINAL_ITEM 전체 읽기)를 행마다 다시 계산함. 고친 뒤 뷰를 한 번만 계산함.

사내에서 클라우드와 같은 동적 샘플링 0 으로 측정(계획 20261121, 2회): 14.60 / 14.88초 → 2.31 / 2.80초, 이 문장 gets 1,429,827 → 59,018. 사내 기본 값(2)에서는 1.46 / 1.50초 → 1.48 / 1.49초. 결과 커서 3개 해시 같음, 작업 테이블 27,086행 해시 같음.

## 클라우드 DB 담당 확인 요청 (이 패키지에 넣지 않음)

클라우드 SSP_DNM_SHIP_RESULT_OWMS 에 사내 인덱스 IX02_SSP_DNM_SHIP_RESULT_OWMS(DIVISION_ID, PLANT_ISSUE_DATE)가 없음. 회신 [U4-10] SHIPMENT_RESULT 54.37초 중 이 표 전체 읽기로 디스크 613,640블록을 읽음. 생성 여부는 클라우드 DB 담당 판단. 사내 정의: `CREATE INDEX SCM_MGR.IX02_SSP_DNM_SHIP_RESULT_OWMS ON SCM_MGR.SSP_DNM_SHIP_RESULT_OWMS (DIVISION_ID, PLANT_ISSUE_DATE) TABLESPACE TS_SCM_D01`. 클라우드 생성 소요, 효과 미측정.

P_SSP0015_GET_STOCK_LOCATION_DETAIL 은 바꾸지 않음. 사내 2회차 1.00초이고 문장 소요 대부분이 공용 뷰 SCM_DNM_STOCK_V 안 함수 조건임.

16:40~16:41 사내에서 SQL*Plus 로 두 경우를 확인함. 수정 전 원문: 00 → 10([바꿀 곳] 5곳) → 90 → 10([건너뜀] 5줄) → 99. TEAM 만 적용된 원문: 00(YN) → 10(건너뜀 3줄, [바꿀 곳] 2곳) → 95 → 99. 오류 0, 적용 결과 원문이 사내 적용본과 같음. 사내 95 결과: [SHIPMENT_PSI] 계획 20261121 1.69 / 1.39초 780행, [SHIPMENT_RESULT] Y 0.30초 1,513행, N 0.21초 1,028행, [STOCK_LOCATION_DETAIL] 0.91초 207행.

# SCP0027 조회 속도 개선 클라우드 적용 (2026-12-09)

대상: SCM_MGR.PKG_SCP0027 PACKAGE BODY 1개. 메인 조회 P_SCP0027_GET_PROJECTROUTE_ELECTRODE 의 결과 1번만 바뀜.

## 바뀌는 곳 4곳

| 위치 | 변경 전 | 변경 후 |
|---|---|---|
| 결과 1번 바깥 SELECT 의 NICK_NAME | 안쪽 값 그대로 | 묶은 뒤 품목마다 SCM_MST_ITEM_SN 에서 NICK_NAME 1번 조회 |
| 미등록 분기 NICK_NAME | FN_GET_ITEM_NICKNAME(A.DIVISION_ID, A.CHILD_ITEM_ID) | NULL |
| 등록 분기 NICK_NAME | FN_GET_ITEM_NICKNAME(A.DIVISION_ID, A.ITEM_ID) | NULL |
| 바깥 인라인 뷰 닫는 괄호 | 별칭 없음 | 별칭 V |

클라우드 점검(2026-12-09 18:17) 결과 1번 읽기가 98.53~118.58초였음. 같은 시각 닉네임 함수 문장 실행 1,924,446회, 94.22초였음. 사내는 같은 함수가 12,533회 실행에 0.21초임. 함수는 DIVISION_ID 를 쓰지 않고 ITEM_ID 로 NICK_NAME 1건을 돌려줌. 사내 SCM_MST_ITEM_SN 품목 62,544개 중 NICK_NAME 이 2개 이상인 품목 0개임.

## 실행 순서

1. A_DB/00_PRECHECK.sql: 2번 항목 BODY 의 LINES_CHARS 가 899 / 45328 인지 확인
2. A_DB/10_PATCH.sql: 4곳을 먼저 전부 찾고, 하나라도 1곳으로 정해지지 않으면 바꾸지 않고 멈춤(ORA-20999)
3. A_DB/90_VERIFY.sql
4. A_DB/95_PERF_CHECK.sql: 적용 뒤 속도와 결과 1번 실행계획 실측을 SCP0027_PERF_CHECK_20261209_RESULT.log 로 남김

10 이 멈추면 A_DB/05_SOURCE_DUMP.sql 을 실행해 SCP0027_CLOUD_BODY_20261209.txt 를 받음.

되돌림: A_DB/99_ROLLBACK.sql (보관 표 ZB_SCP0027_PERF_20261209 의 원문으로 다시 컴파일)

회신: 10, 90 결과와 SCP0027_PERF_CHECK_20261209_RESULT.log. 10 이 멈추면 05 결과 파일도 회신.

## 사내 ZIOUI1 결과

| 조건 | 적용 전 | 적용 뒤 | 결과 |
|---|---|---|---|
| 사업부 8개(화면 기본) | 0.99초 | 1.08초 | RC1 20,294행, RC2 19,527행, RC3 10,240행 같음 |
| 사업부 전체 | 0.96초 | 1.07초 | 같음 |
| 사업부 81, 40, 공장, 공정 E·P, 품목, 닉네임, 유효 N 8개 조건 | 0.48~1.51초 | 0.60~1.67초 | 같음 |

- 10개 조건에서 적용 전후 RC1 은 행 정렬 뒤, RC2, RC3 은 순서까지 비교했고 불일치 0건임
- 사내는 결과 캐시로 함수 호출이 적어 적용 뒤 0.09~0.16초 늘었음
- 00, 10(2회, 2회차는 4곳 건너뜀), 90, 95 를 SQL*Plus 로 실행해 종료코드 0, 오류 줄 0건
- 95 적용 뒤 사업부 8개 0.68~0.72초, 결과 1번 읽기 0.35~0.38초. 실행계획 실측 결과 1번 읽은 블록 34,170

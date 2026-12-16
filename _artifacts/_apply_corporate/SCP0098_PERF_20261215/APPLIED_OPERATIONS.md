# SCP0098 메인 조회 속도 사내 적용 2026-12-15

- 대상: 사내 ZIOUI1 SCM_MGR.PKG_SCP0098 PACKAGE BODY, P_GET_CAPA_MOBILITYIT
- 적용 시각: 2026-12-15 13:53:31(LAST_DDL_TIME), VALID, ALL_ERRORS 0건
- 적용 전 확인: ALL_SOURCE 원문과 적용 전 원문 일치(170,691자), 적용 전 LAST_DDL 2026-12-08 14:28:53
- 변경: 일 단위 CAPA 행을 GT_SCP0098_CAPA_YMD 에 넣고 UPDATE 5번(NO_WORK, LOAD_RATE, RAMP_UP, PROD_RATE, NO_WORK_NEXTDAY) 한 뒤 GT_SCP0098_CAPA_YMD_CALC 에 다시 넣던 것을 GT_SCP0098_CAPA_YMD_CALC INSERT 1번으로 합침. 마커 [E20261215-SCP0098CAPAYMD]
- 계산식(CASE), 출력 칸, 피벗 조회문은 바꾸지 않음. NO_WORK 는 원래 칸 NUMBER(13,2) 저장과 같게 ROUND(,2) 함
- 원문: 적용 전 PKG_SCP0098.BODY.BEFORE.sql, 적용 뒤 PKG_SCP0098.BODY.AFTER.sql

## 원인

조회 기록(SCM_COM_SYS_LOG) 사업부 40, 20261201~20271231 조건 화면 조회 8.6초, 이 중 DB 호출 구간 8.0초. 결과 1,942행 422칸, 결과 JSON 16.5MB(SCM_COM_SQL_LOG PARAMS 길이).
사내 직접 호출(프로시저 + 읽기)은 2.3초이고 문장별로 보면 769,032행을 GT_SCP0098_CAPA_YMD(0.35초), GT_SCP0098_CAPA_YMD_CALC(0.76초)에 두 번 씀. 표본 추정 0 세션에서는 UPDATE 2문장이 각 8,785블록을 읽음.

## 결과 비교(eq_check.py, eq_work.py)

O_RC 행 수, 칸 이름, 값 있는 칸 수, 순서 해시, 정렬 해시, O_RESULT_CURSOR 가 조건 6개 + 근무 자료 시험 2개에서 일치함.

| 조건 | 행 | 적용 전 프로시저/읽기 초(1회, 2회) | 적용 뒤(기본) | 적용 뒤(표본 추정 0) |
|---|---|---|---|---|
| C1 사업부 40, 20261201~20271231 | 1,942 | 1.57/0.87, 1.41/0.85 | 1.14/0.81 | 1.16/1.36 |
| C2 20260101~20260731 | 0 | 0.35, 0.27 | 0.17 | 0.21 |
| C3 2024년 | 0 | 0.54, 0.37 | 0.30 | 0.50 |
| C4 2023년 | 0 | 0.54, 0.38 | 0.30 | 0.50 |
| C5 라인 M6L28, M2C06 | 83 | 0.29, 0.29 | 0.23 | 0.30 |
| C6 2025년 | 0 | 0.49, 0.34 | 0.27 | 0.41 |

근무 자료 시험(eq_work.py): SCP_MST_CAPA_WORK 에 197행(NO_WORK 1, 0, 0.5555, 0.996, 2, NULL, LOAD_RATE, RAMP_UP, PROD_READY_RATE)을 넣고 같은 세션에서 두 패키지를 불러 비교한 뒤 ROLLBACK 함(남은 행 0). C1 조건 1,942행, C5 조건 83행 일치. 시험 행으로 일 CAPA 가 바뀐 칸은 M2C06(오창 A001) 0 처리 161칸, 값 변경 1,443칸, M6L28 0 처리 63칸, 값 변경 179칸.

## 남은 시간

화면 8.6초 중 DB 문장은 2.0초. 나머지는 BE 가 1,942행 422칸을 받아 16.5MB 로 바꾸는 구간임. 이 구간은 BE 처리라 이번 PKG 수정 범위 밖임.

## 클라우드 이관

_artifacts/_deploy_packages/SCP0098_CLOUD_DB_MOD_20261215_1354. 본문은 바뀐 3구간만 패치함. 사내 리허설 OK, 경고 0건. 클라우드 원문이 사내와 다르면 20번 파일이 ORA-20012 로 멈추고 원문은 바뀌지 않음.

## 되돌리기

사내는 PKG_SCP0098.BODY.BEFORE.sql 을 실행함. 클라우드는 A_DB/99_ROLLBACK.sql 을 실행함.

## 클라우드 20번 ORA-20012 뒤 V2(2026-12-15 14:20)

클라우드 회신: PKG_SCP0098 BODY LAST_DDL 2026-12-09 17:28:53, 3구간 기준 문구는 찾았고 조립 결과가 사내 원문 전체와 달라 멈춤, 원문 무변경. A_DB/20_PKG_PKG_SCP0098_V2.sql 은 클라우드 원문 위에서 3구간만 바꾸고 변경 표시 1건, 길이 차 -1798 을 확인함. 자기 시험(v2_selftest.py): 사내 시험 패키지에 적용 전 본문 + 차이 주석 1줄을 넣고 2번 실행해 APPLY, SKIP 순서로 나옴. 결과 본문이 적용 뒤 본문 + 같은 주석과 일치함. 시험 패키지는 삭제함.

## 2차 변경 [E20261215-SCP0098NOCALC] (2026-12-15 14:57:24 사내 적용)

클라우드 점검 회신(14:46~14:47)에서 조회 1번당 DELETE FROM GT_SCP0098_CAPA_YMD_CALC 2.00초(14번 평균), 같은 표 INSERT 1.39초, 결과 조회문 1.79초가 컸음. 임시 표가 ON COMMIT PRESERVE ROWS 라 앞 조회의 769,032행이 세션에 남고, 다음 조회 첫 DELETE 가 이 행을 지움.

- 일 CAPA 계산 SELECT 를 V_CALC_SQL 에 담고 결과 조회문 FROM 에 인라인 뷰로 넣음. GT_SCP0098_CAPA_YMD_CALC INSERT 없음. DELETE 문 2곳은 그대로 둠(남은 행 0이면 바로 끝남).
- 결과 조회문 첫 SELECT 에 OPT_PARAM('optimizer_dynamic_sampling' 2) 힌트 추가. 표본 추정 0 세션에서 인라인 뷰 피벗 추정이 1행으로 잡혀 읽기가 3.8초로 늘었음(seq_check.py). 힌트 뒤 1.62~2.03초.
- 본문 168,893 → 169,167자, 변경 표시 4건, 컴파일 VALID, 오류 0, 사내 원문 = 파일 일치. 적용 전 FRESH-GATE: 사내 원문 = PKG_SCP0098.BODY.BEFORE2.sql(LAST_DDL 13:53:31).

같은 세션 3번 연속 조회(seq_check.py, 호출마다 COMMIT, 프로시저/읽기 초):

| 세션 | 패키지 | 1번 | 2번 | 3번 | 남은 CALC 행 |
|---|---|---|---|---|---|
| 기본 | 적용 전 | 1.25/0.90 | 1.59/1.44 | 1.62/1.42 | 769,032 |
| 기본 | 2차 | 0.55/1.63 | 0.33/2.05 | 0.35/1.91 | 0 |
| 표본 추정 0 | 적용 전 | 1.21/1.43 | 1.53/1.42 | 1.61/1.47 | 769,032 |
| 표본 추정 0 | 2차 | 0.67/1.62 | 0.42/2.03 | 0.45/1.88 | 0 |

결과 비교: eq_check.py 6조건(행, 칸 이름, 값 있는 칸 수, 순서 해시, 정렬 해시, O_RESULT_CURSOR) 일치, eq_work.py 근무 자료 197행 시험 W1 1,942행, W2 83행 일치(기본, 표본 추정 0 둘 다), ROLLBACK 뒤 시험 행 0. 사내 적용 뒤 PKG_SCP0098 을 다시 돌려 적용 전 결과와 6조건 일치(eq_post3.json). 시험 패키지 PKG_SCP0098_T 삭제함.

클라우드 이관: _artifacts/_deploy_packages/SCP0098_CLOUD_DB_MOD_20261215_1458. 20번 파일은 클라우드 원문 위 7구간만 바꿈. 앞 변경 표시 [E20261215-SCP0098CAPAYMD] 1건이 없으면 -20014 로 멈춤. 조립 뒤 변경 표시 4건, 길이 차 274 가 아니면 -20012 로 멈춤. 자기 시험(v3_selftest.py): 적용 뒤 1차 본문 + 차이 주석 1줄인 시험 패키지에 2번 실행해 APPLY, SKIP 순서로 나오고 결과 = 2차 본문 + 같은 주석, VALID. 시험 패키지 삭제함.

되돌리기: 사내는 PKG_SCP0098.BODY.BEFORE2.sql 실행. 클라우드는 1458 패키지 05_BACKUP 실행 뒤 99_ROLLBACK.

## 3차 변경 [E20261215-SCP0098ITEMNM] [E20261215-SCP0098DAYJOIN] [E20261215-SCP0098PVKEY] (2026-12-15 16:38:24 사내 적용)

1530 점검 회신에서 결과 조회문(피벗) 1번 2.27~2.37초, CPU 대기로 나옴. 사내에서 결과 조회문을 나눠 잼(split_pivot.py, key_test.py): 일 CAPA 행 만들기 0.11초, 계산식 0.21초, 피벗 약 0.9초. 피벗 시간은 날짜 칸 수(396칸 1.6초, 31칸 0.78초)와 묶음 키 수(7개 1.6초, 2개 0.97초)에 따라 늘어남.

- ITEMNM: GT_SCP0098_STD_ITEM_DATA INSERT 의 FN_GET_ITEM_NICKNAME 행마다 호출을 SCM_MST_ITEM_SN 조인(품목별 MAX(NICK_NAME))으로 바꿈. V_CALC_SQL 안 SCM_MST_FACTORY_SN 스칼라 서브쿼리 2곳을 공장별 조인 FS 로 바꿈. 사전 확인: 품목별 별칭 2개 이상 0건, 공장별 SITE 2개 이상 0건(probe15.py).
- DAYJOIN: 월 CAPA 를 일로 펼친 769,032행에 W, PR, NW, XA 를 붙이던 것을 라인 81 x 일 396 = 32,076행 기준 표 D 에 먼저 붙임. 품목 측정 확인(EXISTS GT_SCP0098_ITEM_MEASURE)을 펼치기 전 월 행 25,246행에서 함. GT_SCP0098_DAILYCAPA_DAY.MEASURE 는 INSERT 2곳에서 'DAILY_CAPA' 상수라 'DAILY_CAPA' 로 고정함. NO_MERGE 3곳: 없으면 옵티마이저가 DISTINCT 를 풀어 2,300만 행 결합이 생김(27.76초 실측).
- PVKEY: 피벗 묶음 키 7개를 번호 KID 1개로 바꿈. KID = 6개 키 정렬 ROW_NUMBER(두 곳에서 같은 값). 피벗 1,942행 뒤 키를 되붙임.
- 본문 169,167 → 172,860자, 컴파일 VALID, 오류 0, 사내 원문 = 파일 일치. FRESH-GATE: 적용 직전 사내 원문 = PKG_SCP0098.BODY.AFTER3.sql(LAST_DDL 14:57:24).

검증:

| 항목 | 결과 |
|---|---|
| eq_check.py 6조건(원본 vs 시험 패키지) | 6조건 일치 |
| eq_work.py 근무 자료 197행(기본, 표본 추정 0) | W1 1,942행, W2 83행 일치, ROLLBACK 뒤 시험 행 0 |
| 사내 적용 뒤 eq_check.py(eq_post6.json) | 적용 전 결과와 6조건 일치 |
| 피벗 문장 서버 시간(v$sql 평균) | 기본 1,089 → 783ms, 표본 추정 0 1,587 → 1,001ms |
| seq_check.py 읽기 초(3회) | 기본 1.51~1.94 → 0.98~1.03, 표본 추정 0 1.46~1.98 → 1.06~1.17 |
| 프로시저 초(3회) | 기본 0.30~0.33 → 0.29~0.33, 표본 추정 0 0.38~0.42 → 0.50~0.70 |

ITEMNM 만 넣은 판(AFTER4)은 사내에서 시간 차 없음(seq_check). DAYJOIN 까지 넣은 판(AFTER5)은 같은 데이터 번갈아 측정에서 1,510 → 1,442ms(ab_pivot.py)라 PVKEY 를 더함. 시험 패키지 PKG_SCP0098_T 삭제함.

클라우드 이관: _artifacts/_deploy_packages/SCP0098_CLOUD_DB_MOD_20261215_1650(gen_cloud6.py 생성). 20번 파일은 클라우드 원문 위 11구간만 바꿈. [E20261215-SCP0098PVKEY] 2건이면 SKIP. [E20261215-SCP0098NOCALC] 4건이 아니거나 이번 변경 표시가 있으면 -20014. 조립 뒤 PVKEY 2, DAYJOIN 3, ITEMNM 2, 길이 차 3,693 이 아니면 -20012. 자기 시험(v6_selftest.py): AFTER3 + 차이 주석 1줄인 시험 패키지에 2번 실행해 APPLY, SKIP 순서, 결과 = AFTER6 + 같은 주석, VALID. 시험 패키지 삭제함. 백업 표 이름 ZB_SCP0098_202612151650_*.

되돌리기: 사내는 python apply.py PKG_SCP0098.BODY.AFTER3.sql --rollback. 클라우드는 1650 패키지 05_BACKUP 실행 뒤 99_ROLLBACK.

## 4차 변경 [E20261215-SCP0098FACTOR] [E20261215-SCP0098NOYM] [E20261215-SCP0098DS2] (2026-12-15 17:10:28 사내 적용)

16:58 클라우드 회신에서 프로시저 1.69~2.02초, 그중 INSERT GT_SCP0098_ITEM_LIST_YYYYMM 0.32초, INSERT GT_SCP0098_STD_ITEM_DATA 0.19초가 큼. 사내 결과 조회문 나눠 재기(17:06): 행 만들기 0.09초, 계산식 0.24초, 피벗 0.42초, 바깥 SELECT와 읽기 0.27초.

- FACTOR: V_CALC_SQL 계산식(NO_WORK, NO_WORK_NEXTDAY, A001 월요일, 부하율, RAMP_UP, 생산율)을 일 CAPA 769,032행마다 하지 않고 라인 x 일 기준 표 D 에서 곱할 값 FACTOR 1개로 계산함. 바깥은 NVL(VALUE,0) x FACTOR 만 함. 공장 FS 결합도 D 로 옮김. 3곳.
- NOYM: 메인 프로시저에서 GT_SCP0098_ITEM_LIST_YYYYMM INSERT 를 없앰. GT_SCP0098_ITEM_LIST_TERM 은 GT_SCP0098_ITEM_LIST 에서 SCM_MST_ITEM_LINE_ASSIGN_SN 기간 존재 확인(NO_UNNEST)으로 만듦. LINE 프로시저(1970행 부근)는 그대로 둠. 2곳.
- DS2: GT_SCP0098_STD_ITEM_DATA INSERT 에 OPT_PARAM('optimizer_dynamic_sampling' 2) 추가. 클라우드 표본 추정 0 에서 임시 표 8,168행 추정을 막음. 1곳.
- 본문 172,860 → 172,778자, 컴파일 VALID, 오류 0, 사내 원문 = 파일 일치(sha 1de25a15a70f). FRESH-GATE: 적용 직전 사내 원문 = PKG_SCP0098.BODY.AFTER6.sql(LAST_DDL 16:38:24, fresh7.py 17:05 재조회 일치).

검증:

| 항목 | 결과 |
|---|---|
| eq_check.py 6조건(시험 패키지, 기본과 표본 추정 0) | 6조건 일치 |
| eq_work.py 근무 자료 197행(기본, 표본 추정 0) | W1 1,942행, W2 83행 일치, ROLLBACK 뒤 시험 행 0 |
| 사내 적용 뒤 eq_check.py(post7 vs post6) | 6조건 일치 |
| seq_check.py 프로시저 초(3회) | 기본 0.31~0.33 → 0.21~0.23, 표본 추정 0 0.47~0.53 → 0.21~0.24 |
| seq_check.py 읽기 초(3회) | 기본 0.98~1.02 → 0.82~0.90, 표본 추정 0 1.00~1.07 → 0.92~0.99 |
| 사내 로컬 BE 같은 요청 | 일반 조회 2.55~2.98 → 2.48~2.52초, 스트림 1.94~2.02 → 1.58~1.88초 |

클라우드 이관: _artifacts/_deploy_packages/SCP0098_CLOUD_DB_MOD_20261215_1715(gen_cloud7.py 생성). 20번 파일은 클라우드 원문 위 8구간만 바꿈. [E20261215-SCP0098FACTOR] 3건이면 SKIP. [E20261215-SCP0098PVKEY] 2건이 아니거나 이번 변경 표시가 있으면 -20014. 조립 뒤 FACTOR 3, NOYM 2, DS2 1, 길이 차 -82 가 아니면 -20012. 자기 시험(v7_selftest.py, 17:12:48): AFTER6 + 차이 주석 1줄인 시험 패키지에 2번 실행해 APPLY, SKIP 순서, 결과 = AFTER7 + 같은 주석, VALID. 시험 패키지 삭제함. 백업 표 이름 ZB_SCP0098_202612151715_*.

되돌리기: 사내는 python apply.py PKG_SCP0098.BODY.AFTER6.sql --rollback. 클라우드는 1715 패키지 05_BACKUP 실행 뒤 99_ROLLBACK.

## 5차 변경 [E20261215-SCP0098KMLD] (2026-12-15 19:37:52 사내 적용)

19:28 사내 결과 조회문(d52ydmkp6x0f1) 실행 1번 평균 778ms. 피벗 입력 769,032행(KID 1,942 x 일 396) 중 0 인 칸 660,481행, NULL 0행, KID x 일 중복 0행.

- 결과 일 칸 값 = CAST(NVL(월 CAPA, 0) x 라인 일 곱할 값 AS NUMBER(13,3)). 품목 x 일 769,032행을 펼쳐 피벗하던 것을 KM(품목 x 월 피벗, MAX(NVL(VALUE,0)) FOR YYYYMM) 과 LD(라인 x 일 피벗, MAX(FACTOR) FOR BASIS_YYYYMMDD) 의 곱으로 바꿈.
- 전제: GT_SCP0098_MEAS_CAPA 는 품목 x 월 1행(GT_SCP0098_ITEM_LIST_TERM 품목 DISTINCT x 월 DISTINCT, SCP_MST_CAPA PK 7칸 결합). GT_SCP0098_DAILYCAPA_DAY.YYYYMMDD = SUBSTR(일, 1, 6), MEASURE 'DAILY_CAPA' 상수 INSERT 1곳. 월 값이 없는 품목 월, 일이 없는 라인 일은 곱이 NULL 이라 예전 행 없음과 같음. KID 는 일 목록 월에 CAPA 행이 있는 품목만 남겨 예전 결합과 같음.
- V_CALC_SQL 은 월 행(M) 조각, V_CALC_D 는 라인 x 일 기준 표(D) 조각으로 나눔. 일 목록 루프에서 V_KM_IN(월 목록), V_PV_FIELD(일 칸 곱) 를 만듦. 7곳.
- 본문 172,778 → 174,091자, 컴파일 VALID, 오류 0, 사내 원문 = 파일 일치(sha 4e0873b9a31d). FRESH-GATE: 적용 직전 사내 원문 = PKG_SCP0098.BODY.AFTER7.sql(LAST_DDL 17:10:28).

검증:

| 항목 | 결과 |
|---|---|
| 같은 세션 결과 조회문 번갈아 측정(ab_proto11.py, 기본, 표본 추정 0) | 해시 일치, 800~812ms → 347~355ms |
| eq_check.py 6조건(시험 패키지, 기본과 표본 추정 0) | 6조건 일치 |
| 사내 적용 뒤 eq_check.py(p8 vs o8) | 6조건 일치 |
| rep8.py 프로시저+읽기 초(4회 x 2) | 기본 1.07~1.13 → 0.58~0.69, 표본 추정 0 1.17~1.25 → 0.61~0.70 |
| 새 문장 첫 실행 | 통계 피드백 재최적화로 3번까지 자식 커서 새로 만듦, 그동안 프로시저 0.27초 더 걸림 |
| 사내 로컬 BE 일반 조회 같은 요청 | 2.20~2.68 → 1.78~2.47초, 응답 17,643,154바이트 바이트 일치(be_before8.json, be_after8.json) |
| 로컬 화면 Search(ui_time.js 6번 x 2) | 응답까지 2.02~2.84초. 그리기 끝까지 2.81~3.46초. 브라우저 50ms 넘는 작업 합이 18:32 0.31~0.38초에서 0.97~1.23초로 늘어 18:30 측정 2.52~2.93초보다 김. 받은 바이트는 같아 DB 변경과 무관, 원인 미확인 |

클라우드 이관: _artifacts/_deploy_packages/SCP0098_CLOUD_DB_MOD_20261215_1945(gen_cloud8.py 생성). 20번 파일은 클라우드 원문 위 7구간만 바꿈. [E20261215-SCP0098KMLD] 7건이면 SKIP. [E20261215-SCP0098FACTOR] 3건이 아니거나 KMLD 가 있으면 -20014. SCM_MGR.SCP_MST_CAPA PK 가 7칸이 아니면 -20015. 조립 뒤 KMLD 7, FACTOR 1, 길이 차 1,313 이 아니면 -20012. 자기 시험(v8_selftest.py): AFTER7 + 차이 주석 1줄인 시험 패키지에 2번 실행해 APPLY, SKIP 순서, 결과 = AFTER8 + 같은 주석, VALID. AFTER6 기준 시험 패키지는 -20014 로 멈춤. 시험 패키지 삭제함. 백업 표 이름 ZB_SCP0098_202612151945_*.

적용 점검: Doc/PERF_점검/UI/SCP0098/UI_적용점검_SCP0098_20261215_1945.sql. 사내 실행 결과 5단계, 이상 0건. AFTER7 시험 패키지로는 4단계, 남은 실행 1945 판 20 파일.

되돌리기: 사내는 python apply.py PKG_SCP0098.BODY.AFTER7.sql --rollback. 클라우드는 1945 패키지 05_BACKUP 실행 뒤 99_ROLLBACK.

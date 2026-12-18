# PR_SCP_ANL_CREATE_DATA 3차 회신 분석

- 회신 : BATCH_속도점검3_PR_SCP_ANL_CREATE_DATA_20261217_1127 결과(클라우드 실행 2026-12-17 11:30:53 ~ 11:31:09)
- 대상 회차 : 2026-12-16 20:20:15 ~ 21:21:15, 사업부 40, 계획 시작 20261214, FN, 1회차, 3,660초
- 사내 원문 : ZIOUI1 2026-12-17 11:34:56 조회
- 클라우드 패키지 : [SCP_CREATE_DATA_PERF_CLOUD_20261217](../../../../_artifacts/_deploy_packages/SCP_CREATE_DATA_PERF_CLOUD_20261217/00_README.md)
- 적용 뒤 확인 : [BATCH_속도점검2_PR_SCP_ANL_CREATE_DATA_20261217_1111.sql](BATCH_속도점검2_PR_SCP_ANL_CREATE_DATA_20261217_1111.sql) [R7]

## 1. 회신 값

| 블록 | 항목 | 값 |
|---|---|---|
| P1 | 2dgxh7psdt9rb(SMALL 라인 부하 적재) 계획 | 428385440, 3088545184, 3354106460 3개. 3088545184 14줄 = IDX01_SCM_WORK_CALENDAR_M INDEX RANGE SCAN, NESTED LOOPS OUTER 안쪽 |
| P1 | 같은 계획 A(SCP_ANL_PRODUCTION_PLAN) 추정 행 수 | 25행 |
| P1 | 88ghm273ys8fr(SMALL_S 라인 부하 적재) 계획 | 428385440, 3354106460 |
| P2 | 2dgxh7psdt9rb 소요 줄 | 14줄 ON CPU 381초 + 180초, 문장 소요 100% |
| P2 | 88ghm273ys8fr 소요 줄 | 14줄 554초, 100% |
| P2 | curmmdnb1ryvn(PACK_S MERGE) 계획 1894325347 | 6줄 VIEW PUSHED PREDICATE 아래 SCM_MST_FINAL_ITEM_V 줄(31, 50, 62, 103, 191, 203, 208, 234, 260, 272 등)에 소요가 흩어짐. 4, 5줄 PACK 추정 행 수 2행 |
| P2 | ggj0cwckh4byj(TACT_TIME DELETE) | 표, 색인 3개(PK, IX01, IX02) 정리에 322초 |
| P2 | aa98h358pq0vg(TACT_TIME INSERT) | LOAD TABLE CONVENTIONAL 색인 정리 |
| P2 | b4rmhypwckb2p(TACT_TIME MERGE) | SCP_ANL_TACT_TIME 행 읽기 |
| P2B | AWR | P2 와 같은 줄에 소요 |
| P3 | 통계 | 오래된 통계 0건. SCP_ANL_PRODUCTION_PLAN 157,994,222행(12-16 22:34 수집), SCP_ANL_TACT_TIME 8,982,361행(22:01), SCP_XLS_PSI_GLOBAL_SMALL_PACK 1,460,650행(22:30), SCM_WORK_CALENDAR_M 1,105,096행 16,217블록. 임시 테이블 통계 없음 |
| P4 | IDX01_SCM_WORK_CALENDAR_M 컬럼 | DIVISION_ID, PLANT_ID, OPERATION_ID, FACTORY_ID, LINE_ID, WORK_DATE, COMPANY_ID, SITE_ID, ELECTRODE_TYPE, LOSS_CODE, TIME_TERM. 조건에 FACTORY_ID 없어 앞 3컬럼만 범위 읽기 |
| P5 | A 40 / 20261214 / FN / 1 PROD_PLAN_AMEND | 140,616행 |
| P5 | 형교환(XC031) 근무 달력 | 전체 0행, 기간 안 0행 |
| P5 | PACK 20261214 / FN / 1 | 2,734행 |
| P5 | TACT 40 기간 안, 삭제 대상 | 3,821,983행, 3,912,658행 |
| P1B, P6 | 지난 커서 | 0행. 커서가 공유 풀에서 빠짐 |
| P7 | 최적화 설정 | optimizer_adaptive_plans FALSE, optimizer_dynamic_sampling 0, optimizer_features_enable 23.1.0 |

## 2. 원인

- 라인 부하 적재 2문장(SMALL 5695줄, SMALL_S 161줄)
  - 클라우드 계획의 A 예상 행 수는 25행이고, 계획은 근무 달력 M 을 중첩 반복 외부 조인으로 읽음. 실제 A 140,616행마다 IDX01_SCM_WORK_CALENDAR_M 을 앞 3컬럼 범위로 읽음
  - 형교환 근무 달력은 0행이라 조인 결과에 붙는 행이 없음. 읽기만 함
  - 사내에서 같은 계획을 강제하면 357.0초, 논리 읽기 58,218,652. 클라우드 568초, 559초와 같은 꼴임
  - AS-IS MSSQL 은 'LEFT HASH JOIN 명시하여 Nested Loop 방지' 로 해시 조인을 지정함. Oracle 변환에서 빠짐
- PACK_S MERGE(2018줄)
  - 클라우드 계획의 PACK 대상 예상 행 수는 2행이고, 계획은 BOM 집계 뷰(IA)에 조건을 밀어넣어 실제 2,734행마다 SCM_MST_FINAL_ITEM_V 를 다시 계산함
  - 사내에서 같은 계획을 강제하면 210.1초, 논리 읽기 30,340,934. 클라우드 461초와 같은 꼴임
  - AS-IS 주석 '속도 개선 HASH 추가 (INNER HASH JOIN 조인 힌트는 Oracle 문법에 없어 뺌)'. 해시 지정이 Oracle 변환에서 빠짐
- 추정 행 수가 낮은 이유: 통계는 회차 뒤(12-16 22:01 ~ 22:34) 수집됨. 회차 시점(20:20) 통계에 20261214 계획 행이 있었는지 미확인. 클라우드 동적 표본 0. SMALL, SMALL_S 본문은 세션 동적 표본 2 를 켜지만 수준 2 는 통계 없는 표만 표본을 읽음

## 3. 조치

| #129 순서 | 해당 | 내용 |
|---|---|---|
| ① SELECT 목록 함수 제거 | 없음 | 3문장에 SELECT 목록 함수 없음 |
| ② 구문 변경 | 없음 | 조인 방식 문제임. 조건, 색인 경로를 바꿔도 행 수 추정이 낮으면 중첩 반복을 고름 |
| ③ 힌트 | 3곳 | SMALL, SMALL_S 라인 부하 적재 USE_HASH(M). PACK_S MERGE USE_HASH(IA) NO_PUSH_PRED(IA). AS-IS 해시 지정 복원 |

- FULL(M) 추가안은 뺌. 적용본 + 행 수 25 가정에서 논리 읽기 575,204 → 582,475 로 줄지 않음
- 인덱스 추가 없음

## 4. 사내 측정(ZIOUI1, 2026-12-17)

- 조건 : 세션 optimizer_adaptive_plans FALSE, 동적 표본 2. 인자 40 / 20261116 / FN / 2, 기간 20261116 ~ 20281112. 문장을 같은 본문으로 실행한 뒤 ROLLBACK

| 문장 | 원문 | 적용본 | 클라우드 계획 재현 | 적용본 + 낮은 행 수 가정 |
|---|---|---|---|---|
| SMALL 라인 부하 적재 | 1.8초, 115,710 | 1.7초, 115,393 | 357.0초, 58,218,652 | 1.0초, 575,204 |
| SMALL_S 라인 부하 적재 | 1.8초, 115,404 | 1.8초, 115,393 | 미측정 | 1.0초, 575,349 |
| PACK_S MERGE | 2.6초, 90,381 | 2.5초, 90,263 | 210.1초, 30,340,934 | 2.4초, 90,014 |

- 숫자는 초, 세션 논리 읽기
- 결과 같음 : 라인 부하 적재 40,179행, 해시 86362839063977(변형 11개). PACK_S MERGE 1,358행 병합, 점검값 (1746, 3722659737464, 1358)(변형 4개)
- SMALL 적용본 + 낮은 행 수 가정 첫 실행 30.9초는 첫 읽기(디스크) 시간. 다시 돌려 1.0초
- SMALL_S 클라우드 계획 재현은 SMALL 과 같은 문장 꼴이라 돌리지 않음
- 진단 폴더 : _artifacts/_diagnostics/SCP_CREATE_DATA_PERF_20261217

## 5. 잔여분 보완 (2026-12-17 13:31)

| 항목 | 판단 | 근거 |
|---|---|---|
| PR_SCP_ANL_TACT_TIME 삭제, 재입력 | 바뀐 행만 반영하도록 고침([E20261217-TACTDIF], [E20261217-DS2]) | 클라우드 DELETE 332초, INSERT 196초, MERGE 109초. 사내 원문 사본 280.8초 → 개선본 108.0 ~ 116.3초 |
| PACK_S MERGE ON 조건에 사업부 없음 | 바꾸지 않음 | AS-IS UPDATE 에도 사업부 조건 없음. PACK 표는 사업부 40 행만 있음(1,449,111행) |
| 라인 부하 적재 3번 반복 | 바꾸지 않음 | AS-IS 개선 건 E20260408 이 1년 단위로 다시 만들도록 설계함. 해시 힌트 뒤 사내 1번 1.7 ~ 1.8초 |

- TACT_TIME 바꾼 내용
  - 1절 삭제 → 새 임시 표 GT_ANL_TACT_TIME_NEW 비우기
  - 2절 입력 4문장 → 임시 표에 입력
  - 3절 예외 반영 MERGE → 원문 문장의 표 이름 2곳만 임시 표로 바꿈. 문장 뒤에 당월 이전 행용 1문장 추가. 당월 이전 행은 값이 바뀐 행만 갱신
  - 4절 UOM 환산 UPDATE 2문장 → 임시 표 대상
  - 끝 → 임시 표에 없는 행 삭제, MERGE 로 값이 바뀐 행 갱신, 새 행 입력
- 결과 같음 : 사업부 40 5,809,946행, 날짜 열 뺀 해시 합 12470631551847781, TACT_TIME 합 56297655.69149617, EXCEPT 행 4,309,238(원문 사본 1회, 개선본 사본 4회)
- 값이 같은 행은 CREATION_DATE, LAST_UPDATE_DATE 가 지난 실행 값 그대로임. 판단 기록 결정 목록 N146

| 사내 실행(계획 1463, 버킷 20261214) | 소요 | redo |
|---|---|---|
| 원문 사본 | 280.8초 | 9,292,755,516 |
| 개선본 사본 1회(지난 결과와 645,783행 다름) | 108.0초 | 590,945,688 |
| 개선본 사본, 클라우드 설정 | 114.2초 | 581,747,724 |
| 개선본 사본 2회(바뀐 행 0) | 116.3초 | 8,628 |

- 2회 소요에는 같은 트랜잭션이라 생긴 임시 표 비우기 19.4초가 들어 있음
- 사내 SCP_MST_TACT_TIME_EXCEPT 23번 파일 블록 9개(76212054 ~ 76212073) 읽기 오류(ORA-01115). 원문 TACT_TIME 이 사내에서 355줄에서 멈춤(12-15 13:48, 12-17 12:59 같은 오류). 시험은 그 블록 584행을 뺀 사본 예외 표로 함. 사내 DB 복구는 DB 관리자 조치 필요

## 6. 적용

- 사내 ZIOUI1 : 해시 힌트 3곳 11:54 적용, TACT_TIME 13:25:35 적용, 일괄 패키지 13:50 판 리허설 뒤 13:50:27 ~ 13:50:30 최종, 14:48 판 리허설 뒤 TACT_TIME 14:48:18 최종. 4개 VALID, 오류 0, 원문 = 적용본
- 적용 기록 : [APPLIED_OPERATIONS.md](../../../../_artifacts/_apply_corporate/SCP_CREATE_DATA_PERF_20261217/APPLIED_OPERATIONS.md)
- 클라우드 13:30 판 : [일치] 12곳, TACT_TIME 3절 [중지] 0건, ORA-20999 408행. 바뀐 프로시저 0개, GT_ANL_TACT_TIME_NEW 생성됨
  - 원인 : 클라우드 3절 실행 문장 b4rmhypwckb2p 에 사내 3절 조건 'AND (A.YYYYMMDD < V_BUCKET_YYYYMM0 || '01' OR A.LAST_UPDATED_BY <> 'EXCEPT')' 이 없음. 사내 TACT_TIME 은 2026-12-05 16:26:55 판, 클라우드는 그 전 판(2.4 입력 클라우드 564줄, 사내 630줄)
  - 보완 : 13:50 판. 3절 교체를 기준점 2곳으로 나눠 두 판에서 1곳씩 찾음(바꿀 곳 14곳). 치환 뒤 실제 표 쓰는 문장 5곳 확인. 사내에 클라우드 판을 올려 리허설 통과
- 클라우드 13:50 판 : 3개 적용. TACT_TIME 은 실행 중인 세션 때문에 컴파일이 15분 06초 기다린 뒤 ORA-04021, 바뀌지 않음
  - 보완 : 14:16 판. 컴파일 전 실행 중인 세션 확인, 있으면 [사용 중] 줄과 ORA-20996 으로 바로 끝남. 사내 재현 3.8초
- 클라우드 14:16 판 : [사용 중] TACT_TIME. 06_WAIT_CHECK 3번에 DBeaver 세션 3137 INACTIVE(273초)만 있음
  - 보완 : 14:48 판. 실행 중(ACTIVE) 세션만 셈. 사내 재현에서 쉬는 세션은 컴파일을 막지 않음(0.1초)
- 클라우드 : 14:48 판 10_PATCH 다시 실행 회신 대기. 적용 뒤 다음 회차에 [R7] 실행. 기준값 XLS_PSI_GLOBAL_SMALL 1,355초, XLS_PSI_GLOBAL_SMALL_PACK 665초, TACT_TIME 753초
- 바꾼 문장의 12-16 회차 소요 합 : 해시 힌트 3문장 1,588초(568 + 559 + 461), TACT_TIME 3문장 637초(332 + 196 + 109). 적용 뒤 소요는 미측정

## 7. 남은 확인

| 항목 | 내용 |
|---|---|
| 회차 시점 통계 | 통계 수집 시각과 배치 시각 순서 미확인 |
| 클라우드 TACT_TIME 원문 | 3절 외 차이(2.3 절 줄 수 차이)는 원문 미입수로 미확인. 13:50 판이 다시 멈추면 05_SOURCE_DUMP 결과 파일 필요 |
| 사내 예외 표 읽기 오류 | SCP_MST_TACT_TIME_EXCEPT 블록 9개. 사내 CREATE_DATA 사업부 40 실행이 TACT_TIME 에서 멈춤 |
| TACT_TIME 세션 동적 표본 2 | 본문 첫 줄 설정이 같은 세션의 뒤 프로시저(WORKING_TIME, PLAN_N, CAPA_BALANCE_40)에도 남음. SMALL 계열도 같은 방식임. 영향은 적용 뒤 [R7] 로 확인 |

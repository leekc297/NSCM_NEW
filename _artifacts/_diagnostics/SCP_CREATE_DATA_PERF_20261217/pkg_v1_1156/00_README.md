# PR_SCP_ANL_CREATE_DATA 속도 개선 클라우드 이관 패키지 (2026-12-17)

- 대상: SCM_MGR 프로시저 3개, 바꿀 곳 3곳(1개에 1곳). 인덱스 추가 없음
  - PR_SCP_XLS_PSI_GLOBAL_SMALL : GT_XPGS_LINELOAD 적재 SELECT 에 USE_HASH(M)
  - PR_SCP_XLS_PSI_GLOBAL_SMALL_S : 같은 적재 SELECT 에 USE_HASH(M)
  - PR_SCP_XLS_PSI_GLOBAL_SMALL_PACK_S : CHILD_ITEM_ID MERGE 에 USE_HASH(IA) NO_PUSH_PRED(IA)
- 사내 적용: ZIOUI1 2026-12-17 11:50 첫 적용, 리허설 뒤 11:54:02 ~ 11:54:08 최종 적용. 3개 VALID, 오류 0
- 적용 전 사내 원문(2026-12-17 11:34 조회)

| 프로시저 | LAST_DDL | 적용 전 줄 / 글자 | 적용 후 줄 / 글자 |
|---|---|---|---|
| PR_SCP_XLS_PSI_GLOBAL_SMALL | 2026-12-08 18:16:55 | 6542 / 305655 | 6543 / 305849 |
| PR_SCP_XLS_PSI_GLOBAL_SMALL_S | 2026-12-05 16:12:38 | 8802 / 411158 | 8803 / 411356 |
| PR_SCP_XLS_PSI_GLOBAL_SMALL_PACK_S | 2026-12-15 11:18:43 | 3102 / 189691 | 3103 / 189890 |

- 클라우드 원문 기준: 미확인. 00_PRECHECK 2번 LINES_CHARS 로 사내 적용 전 원문과 대조함. 달라도 10_PATCH 는 바꿀 곳 3곳이 낱말 순서로 1곳씩 찾아지면 적용함

## 바뀐 곳

| 표식 | 프로시저, 줄 | 바꾼 내용 |
|---|---|---|
| [E20261217-LLHASH] | SMALL 5709줄, SMALL_S 175줄 | 형교환 근무 달력(SCM_WORK_CALENDAR_M_SN M) 외부 조인을 해시 조인으로 지정. AS-IS MSSQL 주석 'LEFT HASH JOIN 명시하여 Nested Loop 방지' 의 Oracle 변환에서 빠진 지정 |
| [E20261217-PKHASH] | SMALL_PACK_S 2018줄 | BOM 집계 뷰(IA)와 해시 조인, 조건 밀어넣기 막음. AS-IS 주석 '속도 개선 HASH 추가' 의 Oracle 변환에서 빠진 지정 |

- 바꾼 문장 앞에 설명 주석 1줄씩 들어감. 조건, 컬럼, 결과 그대로

## 실행 순서

| 순서 | 파일 | 하는 일 | 기대값 |
|---|---|---|---|
| 1 | A_DB/00_PRECHECK.sql | 접속 DB, 대상 3개 상태, 부르는 객체 상태, 실행 중 세션 | 2번 VALID 3행, MARK_LINES 0, LINES_CHARS 가 CORP_LINES_CHARS 와 같음. 4번 0행 |
| 2 | A_DB/10_PATCH.sql | 원문 보관(ZB_CRTDATA_PERF_20261217) 뒤 3곳 치환, 컴파일 | [일치] 3줄, [바꿀 곳] 3곳, [적용] 3줄, 컴파일 오류 0건 |
| 3 | A_DB/90_VERIFY.sql | 상태, 표식 줄 수, 부르는 객체, 보관 원문 | VALID 3행, ERR_CNT 0, MARK_LINES 1, LINES_CHARS 가 CORP_LINES_CHARS 와 같음, 3번 3행 |
| 원복 | A_DB/99_ROLLBACK.sql | 보관 원문으로 되돌림 | [원복] 3줄, VALID |
| 진단 | A_DB/05_SOURCE_DUMP.sql | 10_PATCH 가 ORA-20999 로 멈췄을 때만. 클라우드 원문 3개를 C:\TRANFILE\RECEIVE\CRTDATA_CLOUD_SRC_20261217.txt 로 저장 | 저장 파일 회신 |

- 파일마다 전체 실행(F5, SQL*Plus @파일). 값 입력 없음
- 3곳을 먼저 찾은 뒤 컴파일함. 1곳이라도 0곳이나 2곳 이상으로 찾아지면 [중지] 줄을 찍고 ORA-20999 로 멈춤. 바꾸는 프로시저 0개
- 컴파일 오류가 나면 그 프로시저를 원문으로 되돌리고 ORA-20998 로 멈춤
- 10_PATCH 를 다시 실행하면 [건너뜀] 줄로 끝남
- 적용 시점에 PR_SCP_ANL_CREATE_DATA 배치가 돌고 있지 않아야 함(00_PRECHECK 4번 0행)

## 적용 뒤 확인

- 다음 PR_SCP_ANL_CREATE_DATA 회차가 끝난 뒤 [BATCH_속도점검2_PR_SCP_ANL_CREATE_DATA_20261217_1111.sql](../../../Doc/PERF_점검/BATCH/SCP/BATCH_속도점검2_PR_SCP_ANL_CREATE_DATA_20261217_1111.sql) 의 [R7] 1개 블록을 실행해 회신
- 기준값(사업부 40, 2026-12-16 20:20 회차 3,660초): XLS_PSI_GLOBAL_SMALL 1,355초, XLS_PSI_GLOBAL_SMALL_PACK 665초

## 사내 측정(ZIOUI1, 2026-12-17)

- 조건: 세션 optimizer_adaptive_plans FALSE, 동적 표본 2(클라우드 프로시저 본문 설정과 같음). 인자 40 / 20261116 / FN / 2, 기간 20261116 ~ 20281112
- 문장을 프로시저 밖에서 같은 본문으로 실행하고 ROLLBACK 함. 시간, 세션 논리 읽기, 결과 해시 비교

| 문장 | 변형 | 초 | 논리 읽기 | 결과 |
|---|---|---|---|---|
| SMALL 라인 부하 적재 | 원문 | 1.8 | 115,710 | 40,179행, 해시 86362839063977 |
| SMALL 라인 부하 적재 | USE_HASH(M), 적용본 | 1.7 | 115,393 | 같음 |
| SMALL 라인 부하 적재 | 클라우드 계획 재현(행마다 IDX01_SCM_WORK_CALENDAR_M) | 357.0 | 58,218,652 | 같음 |
| SMALL 라인 부하 적재 | 적용본 + 계획 행 수 25 가정 | 1.0 | 575,204 | 같음 |
| SMALL_S 라인 부하 적재 | 원문 | 1.8 | 115,404 | 같음 |
| SMALL_S 라인 부하 적재 | USE_HASH(M), 적용본 | 1.8 | 115,393 | 같음 |
| SMALL_S 라인 부하 적재 | 적용본 + 계획 행 수 25 가정 | 1.0 | 575,349 | 같음 |
| PACK_S MERGE | 원문 | 2.6 | 90,381 | 1,358행 병합, 점검값 (1746, 3722659737464, 1358) |
| PACK_S MERGE | 적용본, 계획 2670741372 | 2.5 | 90,263 | 같음 |
| PACK_S MERGE | 클라우드 계획 재현(VIEW PUSHED PREDICATE), 계획 3705092569 | 210.1 | 30,340,934 | 같음 |
| PACK_S MERGE | 적용본 + 대상 행 수 2 가정, 계획 2293862837 | 2.4 | 90,014 | 같음 |

- 사내 원문은 행 수 추정이 맞아 이미 해시 조인을 고름. 적용본은 행 수를 낮게 추정해도 해시 조인을 씀
- 진단 폴더: _artifacts/_diagnostics/SCP_CREATE_DATA_PERF_20261217

## 사내 리허설(sqlplus 파일 전체 실행, 2026-12-17)

| 순서 | 결과 | 로그 |
|---|---|---|
| 착수 원문 복원 → 00 → 10 → 90 | MARK_LINES 0, [일치] 3, [적용] 3, 90 기대값 일치, 원문 = 사내 적용본 | 32_rehearsal_R1.log |
| 10 다시 → 99 | [건너뜀] 3, [원복] 3 뒤 원문 = 착수 원문 | 32_rehearsal_R2.log |
| 10 → 90 → 05 | [일치] 3, [적용] 3, MARK_LINES 1, 덤프 파일 18,452줄 저장 | 32_rehearsal_R3.log |
| PACK_S MERGE 앞에 주석을 넣은 원문 → 10 | [일치] 2, [중지] 1, ORA-20999. 3개 LAST_DDL 그대로 | 33_mismatch.log |
| 사내 적용본 복귀 | 11:54:08 VALID 3개, 원문 = 사내 적용본 | 33_mismatch.log |

- 파일마다 sqlplus 오류 줄(ORA-, PLS-, SP2-) 0. 중지 시험의 ORA-20999 1줄만 있음

## 시험하지 않은 경로

- 클라우드 실제 회차 소요. 적용 뒤 [R7] 회신으로 확인
- PR_SCP_ANL_CREATE_DATA 전체 실행(COMMIT 포함)은 사내에서 하지 않음. 바꾼 문장 3개를 같은 본문으로 실행해 결과를 비교함
- 클라우드 원문이 사내와 다른 경우. 10_PATCH 결과로 확인

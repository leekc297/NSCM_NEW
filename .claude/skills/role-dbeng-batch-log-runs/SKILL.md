---
name: role-dbeng-batch-log-runs
description: SCM_SYS_LOG_BATCH 로그로 배치 SP 회차(START ~ END/ERROR)를 짝 맞춰 소요 분을 계산할 때 쓴다. 짝이 어긋난 회차의 END 설명 [분:초] 보정(결정 B3), 호출 1번에 START 2번 기록하는 SP 2개, 진입 객체가 PKG_SCP0134·PR_SCP_ENG_CONTROL 인 회차의 ASH 조회 조건, 클라우드 optimizer_dynamic_sampling 0 과 GTT 1행 추정을 다룬다. SCP, SSP 배치 속도 점검 회신을 정리할 때 쓴다.
---

# 배치 로그 회차 판정

## 근거 파일

- Doc/PERF_점검/BATCH/SCP/PR_SCP_RPT_GLOBAL_PSI_MD_MM_외36_진행순서_20261204.md:6, 25, 36 (보정 규칙, START 2번 기록 SP 2개)
- Doc/PERF_점검/BATCH/SCP/PR_SCP_XLS_PSI_GLOBAL_회신정리_20261204.md:57, 121 (진입 객체 조건, 동적 표본 0 재현)
- Doc/PERF_점검/BATCH/SSP/SHIP_PLAN_40_3SP_로컬개선요소_20261126.md:87, 173 (클라우드 동적 표본 0, GTT 1행 추정)
- Doc/PERF_점검/BATCH/SCP/BATCH_속도점검_PR_SCP_RPT_GLOBAL_PSI_MD_MM_외36_20261204_1545_일괄.sql:142~199 ([L2], [L2-0] 회차 SQL)
- Doc/PERF_점검/BATCH/SCP/BATCH_상세점검2_PR_SCP_XLS_PSI_GLOBAL_20261204_1622.sql:88~124 (ASH 회차 세션 조건)
- 시험: tools/Role/dbeng/test_batch_log_runs.py, tools/Role/dbeng/batch_log_runs_fixture.json

## 1. 로그 열

SCM_SYS_LOG_BATCH 에서 쓰는 열: EVENT_DATE, PROGRAM_NAME, LOG_TYPE, LOG_COUNT, LOG_MESSAGE, DESCRIPTION, SQL_ERR_CODE, IN_PARA_DATA, CREATED_BY.
LOG_TYPE 값: START, TXN, ERROR, END.

## 2. 회차 짝 맞춤 ([L2] SQL 기준)

1. LOG_TYPE IN ('START', 'END', 'ERROR') 행만 읽음. TXN 은 회차 경계에서 뺌.
2. PROGRAM_NAME 별로 EVENT_DATE 순, 같은 시각이면 DECODE(LOG_TYPE, 'START', 1, 'TXN', 2, 'ERROR', 3, 'END', 4) 순으로 정렬함.
3. START 행마다 LEAD 로 다음 행을 봄. 다음 행이 END 또는 ERROR 면 그 시각이 종료, (종료 - 시작) * 1440 을 소수 1자리로 반올림한 값이 소요 분임.
4. 다음 행이 START 이거나 없으면 미종료 회차임. 실행 중이거나 세션이 끊긴 회차와 START 2번 기록(4절)이 여기 섞임.
5. 다음 행이 ERROR 면 오류 회차로 셈.
6. [L2-0] 순위: 끝난 회차 평균 큰 순서, 같으면 최대 큰 순서(결정 P11). 스케줄러 JOB 은 ALL_SCHEDULER_JOB_RUN_DETAILS.RUN_DURATION 으로 같은 표에 붙임.

## 3. END 설명 [분:초] 보정 (결정 B3)

짝이 어긋난 대상만 보정함. 보정한 행은 진행순서 표 보정 칸에 값과 방법을 적음.

1. END 로그 DESCRIPTION 에 [분:초] 값이 있으면 그 값을 소요로 씀. 분 = 분 + 초 / 60.
2. 소요 칸이 비어 있으면 첫 START ~ END 시각 차이를 분 단위로 씀(진행순서 표 9, 10위).
3. 평균, 최대, 최근 소요는 보정 분으로 계산한 뒤 소수 1자리로 반올림함(Oracle ROUND, 0.5 올림).
4. 최근 소요 = 시각이 가장 늦은 회차 값. 보정 칸의 END 설명 나열은 오래된 회차부터 적었음(1위 40:00 → 38:02, 최근 38.0).

진행순서 표 예:

| 순위 | 대상 | END 설명 | 평균 | 최대 | 최근 |
|---|---|---|---|---|---|
| 1 | PR_SCP_XLS_PSI_GLOBAL_SMALL | 40:00, 38:02 | 39.0 | 40.0 | 38.0 |
| 8 | PR_SCP_XLS_PSI_GLOBAL_SMALL_S | 02:19, 04:59, 02:20, 05:18 | 3.7 | 5.3 | 5.3 |
| 22 | PR_SCP_RPT_GLOBAL_PSI_STD_DIO | 00:00, 00:01 (7회차) | 0.0 | 0.0 | 0.0 |

계산 예: 8위 = (2:19 + 4:59 + 2:20 + 5:18) / 4 = (2.3167 + 4.9833 + 2.3333 + 5.3) / 4 = 3.733 → 3.7.

## 4. 호출 1번에 START 2번 기록하는 SP

| SP | 기록 | 짝 맞춤 결과 | 처리 |
|---|---|---|---|
| PR_SCP_XLS_PSI_GLOBAL_S | 호출 1번에 START, END 2번씩 | 앞 START 의 다음 행이 START 라 소요 없음 | END 설명 [분:초]로 보정 |
| PR_SCP_RPT_GLOBAL_PSI_STD_DIO | 호출 1번에 START 2번 | 7회차 중 미종료 6건으로 나옴 | 미종료로 세지 않고 END 설명으로 보정 |

미종료 회차가 많은 대상은 먼저 같은 초에 START 가 2건 있는지 [L1] 로그로 확인함.

## 5. ASH 회차 조회 조건

PR_SCP_XLS_PSI_GLOBAL 회차는 진입 객체가 SCM_MGR.PKG_SCP0134(프로그램 Bootstrap, 12-03 17:27, 12-01 11:49) 또는 SCM_MGR.PR_SCP_ENG_CONTROL(DBeaver, 11-30 22:18)였음. 조건을 PLSQL_ENTRY_OBJECT_ID = 대상 SP 로만 걸면 0행이 나옴(1차 블록 0행 원인).

회차 세션은 아래 3개 중 하나에 걸리면 잡음(상세점검2 SQL 115~124줄).

```sql
WHERE A.SQL_ID IN (SELECT Q.SQL_ID FROM GV$SQL Q WHERE Q.PROGRAM_ID IN (대상 OBJECT_ID))
   OR A.PLSQL_ENTRY_OBJECT_ID IN (대상 OBJECT_ID)
   OR A.PLSQL_OBJECT_ID       IN (대상 OBJECT_ID)
```

- 기간: DBA_HIST_ACTIVE_SESS_HISTORY.SAMPLE_TIME BETWEEN 회차 START, END. SNAP_ID 범위를 먼저 좁힘.
- 잡은 (INSTANCE_NUMBER, SESSION_ID, SESSION_SERIAL#) 세션의 회차 구간 표본 전체를 다시 읽어 SQL 별로 셈.
- DBA_HIST ASH 표본 1개 = 10초.

## 6. 클라우드 동적 표본 0 과 GTT 1행 추정

| 항목 | 클라우드 | 사내 ZIOUI1 |
|---|---|---|
| optimizer_dynamic_sampling | 0(ISDEFAULT FALSE) | 2 |
| optimizer_adaptive_plans | FALSE | TRUE |
| GT_* 통계 | 없음 | 없음 |

- 클라우드는 통계 없는 GTT 를 1행으로 추정해 NL 계획을 고름. SSP 2-14 aj7nw6qjt4tjv(GT 를 Z 행마다 HOLD 집계, 인덱스 스킵 스캔 반복), SCP 4727줄 INSERT GT_XGLB_PSI_GLOBAL_AUTO(계획 2746639046, 예상 1행, 비용 74)에서 확인함.
- 사내 기본 설정 EXPLAIN 은 같은 문장이 해시 조인이라 재현되지 않음. 사내 재현은 세션에서 ALTER SESSION SET optimizer_dynamic_sampling = 0 을 건 뒤 EXPLAIN, 실행함(회신정리 07_explain.log).
- 통계 있는 일반 테이블 원천 문장(SSP 16zd7hkh15tk1)은 DS 0, DS 2 계획이 같았음. 동적 표본 설정 효과는 GTT 를 읽는 문장에만 확인함.
- 클라우드 GTT 1행 추정의 근본 원인은 미확인(SHIP_PLAN_40 문서 173줄).

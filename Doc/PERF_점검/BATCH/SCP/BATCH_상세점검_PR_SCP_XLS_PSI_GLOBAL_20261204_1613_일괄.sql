-- ==============================================================================================================
-- BATCH_상세점검_PR_SCP_XLS_PSI_GLOBAL_20261204_1613 일괄 실행
-- 실행 : SQL*Plus @파일 또는 SQL Developer F5. DBeaver 는 쿼리 파일 BATCH_상세점검_PR_SCP_XLS_PSI_GLOBAL_20261204_1613.sql 을 씀
-- SQL*Plus 는 실행 전 NLS_LANG=KOREAN_KOREA.AL32UTF8 설정
-- 결과 : 실행 폴더의 BATCH_PR_SCP_XLS_PSI_GLOBAL_20261204_1613_RESULT.log 파일 1개를 회신. 다시 실행하면 같은 파일 뒤에 이어 씀
-- 멈춘 뒤 : 회신 정리(reply)가 결과 파일에서 끝난 블록을 읽어 BATCH_상세점검_PR_SCP_XLS_PSI_GLOBAL_20261204_1613_일괄_이어서.sql 을 만듦. 그 파일은 끝난 블록을 건너뜀(DB 에 쓰지 않음)
-- 블록 오류 = ORA- 줄 또는 [키] 오류 줄. 다음 블록으로 진행함
-- 스키마 고정, COMMIT 막기 블록이 오류면 ROLLBACK 하고 멈춤
-- ==============================================================================================================
SET DEFINE OFF
SET ECHO OFF
SET FEEDBACK ON
SET TIMING ON
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 32767
SET PAGESIZE 50000
SET LONG 100000
SET LONGCHUNKSIZE 32767
SET TAB OFF
SET TRIMSPOOL ON
SET SQLBLANKLINES ON
SET AUTOCOMMIT OFF
SET EXITCOMMIT OFF
SET COLSEP ' |~| '
WHENEVER SQLERROR CONTINUE
SPOOL BATCH_PR_SCP_XLS_PSI_GLOBAL_20261204_1613_RESULT.log APPEND
PROMPT
PROMPT ===== START BATCH_PR_SCP_XLS_PSI_GLOBAL_20261204_1613
SELECT TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') AS START_DT FROM DUAL;

PROMPT
PROMPT ===== [L0] 현재 스키마 고정(파일 첫 쿼리)
WHENEVER SQLERROR EXIT FAILURE ROLLBACK
-- ==============================================================================================================
-- [L0] 현재 스키마 고정(파일 첫 쿼리)
-- 클라우드 접속 창의 현재 스키마가 SCM_MGR 가 아니면(2026-11-25 클라우드 회신 : 로그인 SCM_MGR, 현재 스키마 FP_MGR) 이름만 쓴 테이블, 패키지가 다른 스키마에서 찾아짐
-- 파일의 다른 쿼리보다 먼저 1회 실행. 새 접속 창을 열면 그 창에서도 다시 실행
-- ==============================================================================================================
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;
WHENEVER SQLERROR CONTINUE
PROMPT
PROMPT ===== END [L0]

PROMPT
PROMPT ===== [L0-1] 클라우드 원문 판 대조(사내 ZIOUI1 원문과 같은지)
-- ==============================================================================================================
-- [L0-1] 클라우드 원문 판 대조(사내 ZIOUI1 원문과 같은지)
-- 확인 : SAME_AS_CORP = N 이면 클라우드 원문이 사내 원문과 다름. 아래 SRC_LINE(줄 번호), 단계 이름은 클라우드 원문 기준으로 다시 봄(원문 회신 필요)
-- CLOUD_LINES 가 비어 있으면 클라우드에 객체 없음
-- ==============================================================================================================
WITH CORP AS (
  SELECT 'PR_SCP_XLS_PSI_GLOBAL' AS NAME, 'PROCEDURE' AS TYPE, 5340 AS CORP_LINES, 11252685626920 AS CORP_HASH FROM DUAL
)
, CLOUD AS (
SELECT C.NAME
     , C.TYPE
     , COUNT(*) AS CLOUD_LINES
     , SUM(ORA_HASH(C.TEXT)) AS CLOUD_HASH
  FROM ALL_SOURCE C
 WHERE C.OWNER = 'SCM_MGR'
   AND (C.NAME, C.TYPE) IN (SELECT CORP.NAME, CORP.TYPE FROM CORP)
 GROUP BY C.NAME
        , C.TYPE
)
SELECT CORP.NAME
     , CORP.TYPE
     , (SELECT MAX(O.STATUS) FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = CORP.NAME AND O.OBJECT_TYPE = CORP.TYPE) AS STATUS
     , (SELECT TO_CHAR(MAX(O.LAST_DDL_TIME), 'YYYY-MM-DD HH24:MI:SS') FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = CORP.NAME AND O.OBJECT_TYPE = CORP.TYPE) AS LAST_DDL_TIME
     , CLOUD.CLOUD_LINES
     , CORP.CORP_LINES
     , CASE WHEN CLOUD.CLOUD_LINES = CORP.CORP_LINES AND CLOUD.CLOUD_HASH = CORP.CORP_HASH THEN 'Y' ELSE 'N' END AS SAME_AS_CORP
  FROM CORP
  LEFT JOIN CLOUD
    ON CLOUD.NAME = CORP.NAME
   AND CLOUD.TYPE = CORP.TYPE
 ORDER BY CORP.NAME
        , CORP.TYPE;
PROMPT
PROMPT ===== END [L0-1]

PROMPT
PROMPT ===== [L1] 최근 실행 로그
-- ==============================================================================================================
-- [L1] 최근 실행 로그
-- 확인 : 마지막 START 뒤에 END 나 ERROR 가 있는지. ERROR 면 LOG_MESSAGE, DESCRIPTION(오류 줄)
-- ==============================================================================================================
WITH PRM AS (SELECT 7 AS P_DAYS FROM DUAL)   /* 조회 일수. 이 줄의 값만 바꿔 실행 */
SELECT L.EVENT_DATE
     , L.PROGRAM_NAME
     , L.LOG_TYPE
     , L.LOG_COUNT
     , SUBSTR(L.LOG_MESSAGE, 1, 200) AS LOG_MESSAGE
     , SUBSTR(L.DESCRIPTION, 1, 300) AS DESCRIPTION
     , L.SQL_ERR_CODE
     , SUBSTR(L.IN_PARA_DATA, 1, 200) AS IN_PARA_DATA
     , L.CREATED_BY
  FROM SCM_SYS_LOG_BATCH L
     , PRM
 WHERE (L.PROGRAM_NAME IN ('PR_SCP_XLS_PSI_GLOBAL'))
   AND L.EVENT_DATE >= TRUNC(SYSDATE) - PRM.P_DAYS
 ORDER BY L.EVENT_DATE DESC;
PROMPT
PROMPT ===== END [L1]

PROMPT
PROMPT ===== [L2] 실행 회차별 소요 시간
-- ==============================================================================================================
-- [L2] 실행 회차별 소요 시간
-- 확인 : 회차마다 시작, 종료, 소요 분. END_TYPE 이 비어 있으면 실행 중이거나 세션이 끊긴 회차
-- ==============================================================================================================
WITH PRM AS (SELECT 7 AS P_DAYS FROM DUAL)   /* 조회 일수. 이 줄의 값만 바꿔 실행 */
, LG AS (
SELECT L.PROGRAM_NAME
     , L.EVENT_DATE
     , L.LOG_TYPE
     , LEAD(L.EVENT_DATE) OVER (PARTITION BY L.PROGRAM_NAME ORDER BY L.EVENT_DATE, DECODE(L.LOG_TYPE, 'START', 1, 'TXN', 2, 'ERROR', 3, 'END', 4)) AS NEXT_DATE
     , LEAD(L.LOG_TYPE)   OVER (PARTITION BY L.PROGRAM_NAME ORDER BY L.EVENT_DATE, DECODE(L.LOG_TYPE, 'START', 1, 'TXN', 2, 'ERROR', 3, 'END', 4)) AS NEXT_TYPE
  FROM SCM_SYS_LOG_BATCH L
     , PRM
 WHERE (L.PROGRAM_NAME IN ('PR_SCP_XLS_PSI_GLOBAL'))
   AND L.LOG_TYPE IN ('START', 'END', 'ERROR')
   AND L.EVENT_DATE >= TRUNC(SYSDATE) - PRM.P_DAYS
)
SELECT LG.PROGRAM_NAME
     , LG.EVENT_DATE AS START_DATE
     , CASE WHEN LG.NEXT_TYPE IN ('END', 'ERROR') THEN LG.NEXT_DATE END AS END_DATE
     , CASE WHEN LG.NEXT_TYPE IN ('END', 'ERROR') THEN LG.NEXT_TYPE END AS END_TYPE
     , ROUND((NVL(CASE WHEN LG.NEXT_TYPE IN ('END', 'ERROR') THEN LG.NEXT_DATE END, SYSDATE) - LG.EVENT_DATE) * 1440, 1) AS ELAPSED_MIN
     , TO_CHAR(LG.EVENT_DATE, 'HH24:MI') AS START_HHMI
  FROM LG
 WHERE LG.LOG_TYPE = 'START'
 ORDER BY LG.PROGRAM_NAME, LG.EVENT_DATE DESC;
PROMPT
PROMPT ===== END [L2]

PROMPT
PROMPT ===== [L2-0] 대상별 소요 순위(여러 대상일 때 진행 순서)
-- ==============================================================================================================
-- [L2-0] 대상별 소요 순위(여러 대상일 때 진행 순서)
-- 확인 : PRIORITY 1 부터 진행. 순위 = 끝난 회차 평균 소요(AVG_MIN) 큰 순서, 같으면 최대 소요(MAX_MIN) 큰 순서. SRC LOG = 배치 로그 프로그램, JOB = 스케줄러 JOB
-- DONE_RUNS 가 RUNS 보다 작으면 END 없는 회차(실행 중이거나 끊김)가 있음. ERR_RUNS = 오류로 끝난 회차
-- ==============================================================================================================
WITH PRM AS (SELECT 7 AS P_DAYS FROM DUAL)   /* 조회 일수. 이 줄의 값만 바꿔 실행 */
, LG AS (
SELECT L.PROGRAM_NAME
     , L.EVENT_DATE
     , L.LOG_TYPE
     , LEAD(L.EVENT_DATE) OVER (PARTITION BY L.PROGRAM_NAME ORDER BY L.EVENT_DATE, DECODE(L.LOG_TYPE, 'START', 1, 'TXN', 2, 'ERROR', 3, 'END', 4)) AS NEXT_DATE
     , LEAD(L.LOG_TYPE)   OVER (PARTITION BY L.PROGRAM_NAME ORDER BY L.EVENT_DATE, DECODE(L.LOG_TYPE, 'START', 1, 'TXN', 2, 'ERROR', 3, 'END', 4)) AS NEXT_TYPE
  FROM SCM_SYS_LOG_BATCH L
     , PRM
 WHERE (L.PROGRAM_NAME IN ('PR_SCP_XLS_PSI_GLOBAL'))
   AND L.LOG_TYPE IN ('START', 'END', 'ERROR')
   AND L.EVENT_DATE >= TRUNC(SYSDATE) - PRM.P_DAYS
)
, RUNS AS (
SELECT LG.PROGRAM_NAME AS TARGET
     , 'LOG' AS SRC
     , LG.EVENT_DATE AS START_DATE
     , CASE WHEN LG.NEXT_TYPE IN ('END', 'ERROR') THEN ROUND((LG.NEXT_DATE - LG.EVENT_DATE) * 1440, 1) END AS ELAPSED_MIN
     , CASE WHEN LG.NEXT_TYPE = 'ERROR' THEN 1 ELSE 0 END AS ERR
  FROM LG
 WHERE LG.LOG_TYPE = 'START'
UNION ALL
SELECT D.JOB_NAME
     , 'JOB'
     , CAST(D.ACTUAL_START_DATE AS DATE)
     , ROUND(EXTRACT(DAY FROM D.RUN_DURATION) * 1440 + EXTRACT(HOUR FROM D.RUN_DURATION) * 60 + EXTRACT(MINUTE FROM D.RUN_DURATION) + EXTRACT(SECOND FROM D.RUN_DURATION) / 60, 1)
     , CASE WHEN D.STATUS = 'SUCCEEDED' THEN 0 ELSE 1 END
  FROM ALL_SCHEDULER_JOB_RUN_DETAILS D
     , PRM
 WHERE D.OWNER = 'SCM_MGR'
   AND 1 = 0
   AND D.ACTUAL_START_DATE >= TRUNC(SYSDATE) - PRM.P_DAYS
)
SELECT RANK() OVER (ORDER BY ROUND(AVG(R.ELAPSED_MIN), 1) DESC NULLS LAST, MAX(R.ELAPSED_MIN) DESC NULLS LAST) AS PRIORITY
     , R.TARGET
     , R.SRC
     , COUNT(*) AS RUNS
     , COUNT(R.ELAPSED_MIN) AS DONE_RUNS
     , SUM(R.ERR) AS ERR_RUNS
     , ROUND(AVG(R.ELAPSED_MIN), 1) AS AVG_MIN
     , MAX(R.ELAPSED_MIN) AS MAX_MIN
     , MAX(R.ELAPSED_MIN) KEEP (DENSE_RANK LAST ORDER BY R.START_DATE) AS LAST_MIN
     , ROUND(SUM(R.ELAPSED_MIN), 1) AS SUM_MIN
     , MAX(R.START_DATE) AS LAST_START
  FROM RUNS R
 GROUP BY R.TARGET
        , R.SRC
 ORDER BY PRIORITY
        , R.TARGET;
PROMPT
PROMPT ===== END [L2-0]

PROMPT
PROMPT ===== [L3] JOB 상태, 실행 중 JOB
-- ==============================================================================================================
-- [L3] JOB 상태, 실행 중 JOB
-- 확인 : RUNNING_SID 값이 있으면 실행 중. LAST_RUN_DURATION 으로 이전 회차 소요
-- ==============================================================================================================
SELECT J.JOB_NAME
     , J.ENABLED
     , J.STATE
     , J.LAST_START_DATE
     , J.LAST_RUN_DURATION
     , J.NEXT_RUN_DATE
     , J.REPEAT_INTERVAL
     , R.SESSION_ID AS RUNNING_SID
     , R.ELAPSED_TIME AS RUNNING_ELAPSED
  FROM ALL_SCHEDULER_JOBS J
  LEFT JOIN ALL_SCHEDULER_RUNNING_JOBS R
    ON R.OWNER    = J.OWNER
   AND R.JOB_NAME = J.JOB_NAME
 WHERE J.OWNER = 'SCM_MGR'
   AND 1 = 0
 ORDER BY J.JOB_NAME;
PROMPT
PROMPT ===== END [L3]

PROMPT
PROMPT ===== [L3-1] JOB 실행 이력
-- ==============================================================================================================
-- [L3-1] JOB 실행 이력
-- 확인 : 회차별 RUN_DURATION, STATUS, 오류
-- ==============================================================================================================
SELECT D.JOB_NAME
     , D.ACTUAL_START_DATE
     , D.RUN_DURATION
     , D.STATUS
     , D.ERROR#
     , SUBSTR(D.ADDITIONAL_INFO, 1, 300) AS ADDITIONAL_INFO
  FROM ALL_SCHEDULER_JOB_RUN_DETAILS D
 WHERE D.OWNER = 'SCM_MGR'
   AND 1 = 0
   AND D.ACTUAL_START_DATE >= TRUNC(SYSDATE) - 7
 ORDER BY D.ACTUAL_START_DATE DESC;
PROMPT
PROMPT ===== END [L3-1]

PROMPT
PROMPT ===== [L4] 지금 실행 중인 세션과 현재 단계(V$ 권한 필요)
-- ==============================================================================================================
-- [L4] 지금 실행 중인 세션과 현재 단계(V$ 권한 필요)
-- 확인 : STEP_NAME, SRC_LINE = 지금 실행 중인 위치. EVENT, BLOCKING_SESSION = 대기 원인. BLOCKING_SESSION 값이 있으면 [L6]
-- ==============================================================================================================
WITH OBJ AS (
SELECT /*+ MATERIALIZE */ O.OBJECT_ID
     , O.OBJECT_NAME
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR'
   AND O.OBJECT_NAME IN ('PR_SCP_XLS_PSI_GLOBAL')
   AND O.OBJECT_TYPE IN ('PROCEDURE', 'FUNCTION', 'PACKAGE', 'PACKAGE BODY')
)
, STEP AS (
SELECT /*+ MATERIALIZE */ C.NAME
     , C.LINE AS FROM_LINE
     , NVL(LEAD(C.LINE) OVER (PARTITION BY C.NAME ORDER BY C.LINE) - 1, 999999) AS TO_LINE
     , RTRIM(LTRIM(C.TEXT), ' ' || CHR(9) || CHR(10) || CHR(13)) AS STEP_NAME
  FROM ALL_SOURCE C
 WHERE C.OWNER = 'SCM_MGR'
   AND ((C.NAME = 'PR_SCP_XLS_PSI_GLOBAL' AND C.TYPE = 'PROCEDURE'))
   AND REGEXP_LIKE(C.TEXT, '^\s*/\*\s*[0-9](-[0-9]+)*(\.|\s)')
)
SELECT S.INST_ID
     , S.SID
     , S.SERIAL#
     , S.USERNAME
     , S.MODULE
     , S.ACTION
     , S.STATUS
     , S.LOGON_TIME
     , S.SQL_EXEC_START
     , ROUND((SYSDATE - S.SQL_EXEC_START) * 1440, 1) AS SQL_RUN_MIN
     , S.SQL_ID
     , (SELECT MAX(OBJ.OBJECT_NAME) FROM OBJ WHERE OBJ.OBJECT_ID = Q.PROGRAM_ID) AS SRC_OBJECT
     , Q.PROGRAM_LINE# AS SRC_LINE
     , (SELECT MAX(ST.STEP_NAME) FROM STEP ST, OBJ WHERE OBJ.OBJECT_ID = Q.PROGRAM_ID AND ST.NAME = OBJ.OBJECT_NAME AND Q.PROGRAM_LINE# BETWEEN ST.FROM_LINE AND ST.TO_LINE) AS STEP_NAME
     , S.EVENT
     , S.WAIT_CLASS
     , S.SECONDS_IN_WAIT
     , S.BLOCKING_INSTANCE
     , S.BLOCKING_SESSION
     , SUBSTR(Q.SQL_TEXT, 1, 200) AS SQL_TEXT
  FROM GV$SESSION S
  LEFT JOIN GV$SQL Q
    ON Q.INST_ID      = S.INST_ID
   AND Q.SQL_ID       = S.SQL_ID
   AND Q.CHILD_NUMBER = S.SQL_CHILD_NUMBER
 WHERE S.PLSQL_ENTRY_OBJECT_ID IN (SELECT OBJ.OBJECT_ID FROM OBJ)
    OR S.PLSQL_OBJECT_ID IN (SELECT OBJ.OBJECT_ID FROM OBJ)
    OR Q.PROGRAM_ID IN (SELECT OBJ.OBJECT_ID FROM OBJ)
    OR 1 = 0;
PROMPT
PROMPT ===== END [L4]

PROMPT
PROMPT ===== [L5] SQL 별 소요 시간(V$ 권한 필요)
-- ==============================================================================================================
-- [L5] SQL 별 소요 시간(V$ 권한 필요)
-- 확인 : 누적 소요 큰 순서. ELAPSED_SEC 는 공유 풀 누적값이라 앞 회차가 더해져 있음(EXECUTIONS, SEC_PER_EXEC 로 구분)
-- ==============================================================================================================
WITH PRM AS (SELECT 1 AS P_DAYS FROM DUAL)   /* 이 일수 안에 실행된 SQL. 이 줄의 값만 바꿔 실행 */
, OBJ AS (
SELECT /*+ MATERIALIZE */ O.OBJECT_ID
     , O.OBJECT_NAME
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR'
   AND O.OBJECT_NAME IN ('PR_SCP_XLS_PSI_GLOBAL')
   AND O.OBJECT_TYPE IN ('PROCEDURE', 'FUNCTION', 'PACKAGE', 'PACKAGE BODY')
)
, STEP AS (
SELECT /*+ MATERIALIZE */ C.NAME
     , C.LINE AS FROM_LINE
     , NVL(LEAD(C.LINE) OVER (PARTITION BY C.NAME ORDER BY C.LINE) - 1, 999999) AS TO_LINE
     , RTRIM(LTRIM(C.TEXT), ' ' || CHR(9) || CHR(10) || CHR(13)) AS STEP_NAME
  FROM ALL_SOURCE C
 WHERE C.OWNER = 'SCM_MGR'
   AND ((C.NAME = 'PR_SCP_XLS_PSI_GLOBAL' AND C.TYPE = 'PROCEDURE'))
   AND REGEXP_LIKE(C.TEXT, '^\s*/\*\s*[0-9](-[0-9]+)*(\.|\s)')
)
SELECT OBJ.OBJECT_NAME AS SRC_OBJECT
     , Q.PROGRAM_LINE# AS SRC_LINE
     , (SELECT MAX(ST.STEP_NAME) FROM STEP ST WHERE ST.NAME = OBJ.OBJECT_NAME AND Q.PROGRAM_LINE# BETWEEN ST.FROM_LINE AND ST.TO_LINE) AS STEP_NAME
     , Q.SQL_ID
     , Q.EXECUTIONS
     , ROUND(Q.ELAPSED_TIME / 1000000, 1) AS ELAPSED_SEC
     , ROUND(Q.ELAPSED_TIME / NULLIF(Q.EXECUTIONS, 0) / 1000000, 2) AS SEC_PER_EXEC
     , ROUND(Q.CPU_TIME / 1000000, 1) AS CPU_SEC
     , Q.BUFFER_GETS
     , Q.DISK_READS
     , Q.ROWS_PROCESSED
     , Q.PLAN_HASH_VALUE
     , Q.LAST_ACTIVE_TIME
     , SUBSTR(Q.SQL_TEXT, 1, 150) AS SQL_TEXT
  FROM GV$SQL Q
  JOIN OBJ
    ON OBJ.OBJECT_ID = Q.PROGRAM_ID
     , PRM
 WHERE Q.LAST_ACTIVE_TIME >= TRUNC(SYSDATE) - PRM.P_DAYS + 1
 ORDER BY Q.ELAPSED_TIME DESC
 FETCH FIRST 50 ROWS ONLY;
PROMPT
PROMPT ===== END [L5]

PROMPT
PROMPT ===== [L6] 잠금 대기(V$ 권한 필요)
-- ==============================================================================================================
-- [L6] 잠금 대기(V$ 권한 필요)
-- 확인 : 대상 세션을 막는 세션의 MODULE, ACTION, SQL
-- ==============================================================================================================
WITH OBJ AS (
SELECT /*+ MATERIALIZE */ O.OBJECT_ID
     , O.OBJECT_NAME
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR'
   AND O.OBJECT_NAME IN ('PR_SCP_XLS_PSI_GLOBAL')
   AND O.OBJECT_TYPE IN ('PROCEDURE', 'FUNCTION', 'PACKAGE', 'PACKAGE BODY')
)
SELECT W.INST_ID
     , W.SID AS WAIT_SID
     , W.EVENT AS WAIT_EVENT
     , W.SECONDS_IN_WAIT
     , B.SID AS BLOCK_SID
     , B.SERIAL# AS BLOCK_SERIAL
     , B.USERNAME AS BLOCK_USER
     , B.MODULE AS BLOCK_MODULE
     , B.ACTION AS BLOCK_ACTION
     , B.STATUS AS BLOCK_STATUS
     , B.SQL_ID AS BLOCK_SQL_ID
     , B.PREV_SQL_ID AS BLOCK_PREV_SQL_ID
     , (SELECT O.OWNER || '.' || O.OBJECT_NAME FROM ALL_OBJECTS O WHERE O.OBJECT_ID = W.ROW_WAIT_OBJ#) AS LOCK_OBJECT
  FROM GV$SESSION W
  JOIN GV$SESSION B
    ON B.INST_ID = W.BLOCKING_INSTANCE
   AND B.SID     = W.BLOCKING_SESSION
 WHERE W.BLOCKING_SESSION IS NOT NULL
   AND (W.PLSQL_ENTRY_OBJECT_ID IN (SELECT OBJ.OBJECT_ID FROM OBJ)
        OR 1 = 0);
PROMPT
PROMPT ===== END [L6]

PROMPT
PROMPT ===== [L7] 인스턴스 수
-- ==============================================================================================================
-- [L7] 인스턴스 수
-- 확인 : 2 이상이면 GV$ 조회가 인스턴스마다 나뉘어 실행됨
-- ==============================================================================================================
SELECT INST_ID
     , INSTANCE_NAME
     , HOST_NAME
  FROM GV$INSTANCE
 ORDER BY INST_ID;
PROMPT
PROMPT ===== END [L7]

PROMPT
PROMPT ===== [L8] 이번 회차 단계별 소요와 대기(ASH, V$ 권한 + Diagnostics Pack)
-- ==============================================================================================================
-- [L8] 이번 회차 단계별 소요와 대기(ASH, V$ 권한 + Diagnostics Pack)
-- 확인 : 단계(STEP_NAME)별 표본 수. 1표본 = 약 1초. EVENT 가 ON CPU 외 값이면 그 대기가 원인
-- 조회 범위 = 마지막 START 부터. START 가 없으면 P_FROM_MIN 분 전부터
-- ==============================================================================================================
WITH PRM AS (SELECT 30 AS P_FROM_MIN FROM DUAL)   /* START 로그가 없을 때 조회 시작(분 전). 이 줄의 값만 바꿔 실행 */
, OBJ AS (
SELECT /*+ MATERIALIZE */ O.OBJECT_ID
     , O.OBJECT_NAME
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR'
   AND O.OBJECT_NAME IN ('PR_SCP_XLS_PSI_GLOBAL')
   AND O.OBJECT_TYPE IN ('PROCEDURE', 'FUNCTION', 'PACKAGE', 'PACKAGE BODY')
)
, STEP AS (
SELECT /*+ MATERIALIZE */ C.NAME
     , C.LINE AS FROM_LINE
     , NVL(LEAD(C.LINE) OVER (PARTITION BY C.NAME ORDER BY C.LINE) - 1, 999999) AS TO_LINE
     , RTRIM(LTRIM(C.TEXT), ' ' || CHR(9) || CHR(10) || CHR(13)) AS STEP_NAME
  FROM ALL_SOURCE C
 WHERE C.OWNER = 'SCM_MGR'
   AND ((C.NAME = 'PR_SCP_XLS_PSI_GLOBAL' AND C.TYPE = 'PROCEDURE'))
   AND REGEXP_LIKE(C.TEXT, '^\s*/\*\s*[0-9](-[0-9]+)*(\.|\s)')
)
, LAST_RUN AS (
SELECT /*+ MATERIALIZE */ CAST(NVL(MAX(L.EVENT_DATE), MAX(SYSDATE - PRM.P_FROM_MIN / 1440)) AS TIMESTAMP) AS FROM_TS
  FROM PRM
  LEFT JOIN SCM_SYS_LOG_BATCH L
    ON (L.PROGRAM_NAME IN ('PR_SCP_XLS_PSI_GLOBAL'))
   AND L.LOG_TYPE     = 'START'
   AND L.EVENT_DATE  >= TRUNC(SYSDATE) - 1
)
, ASH AS (
SELECT /*+ MATERIALIZE */ A.INST_ID
     , A.SQL_ID
     , NVL(A.EVENT, 'ON CPU') AS EVENT
     , COUNT(*) AS SAMPLE_CNT
     , MIN(A.SAMPLE_TIME) AS FIRST_SAMPLE
     , MAX(A.SAMPLE_TIME) AS LAST_SAMPLE
  FROM GV$ACTIVE_SESSION_HISTORY A
 WHERE A.SAMPLE_TIME BETWEEN (SELECT LAST_RUN.FROM_TS FROM LAST_RUN) AND SYSTIMESTAMP
   AND A.SAMPLE_TIME >= TIMESTAMP '2026-12-03 00:00:00'   /* 생성 시각 기준 하한(전날 0시). 다른 날 실행하면 이 값도 바꿈 */
   AND A.PLSQL_ENTRY_OBJECT_ID IN (SELECT OBJ.OBJECT_ID FROM OBJ)
 GROUP BY A.INST_ID
        , A.SQL_ID
        , NVL(A.EVENT, 'ON CPU')
)
, SQL_LINE AS (
SELECT /*+ MATERIALIZE */ Q.INST_ID
     , Q.SQL_ID
     , MAX(OBJ.OBJECT_NAME) AS SRC_OBJECT
     , MAX(Q.PROGRAM_LINE#) AS SRC_LINE
     , MAX(SUBSTR(Q.SQL_TEXT, 1, 150)) AS SQL_TEXT
  FROM GV$SQL Q
  JOIN OBJ
    ON OBJ.OBJECT_ID = Q.PROGRAM_ID
 WHERE Q.SQL_ID IN (SELECT ASH.SQL_ID FROM ASH)
   AND Q.LAST_ACTIVE_TIME >= CAST((SELECT LAST_RUN.FROM_TS FROM LAST_RUN) AS DATE)
 GROUP BY Q.INST_ID
        , Q.SQL_ID
)
SELECT SL.SRC_OBJECT
     , ST.STEP_NAME
     , SL.SRC_LINE
     , A.SQL_ID
     , A.EVENT
     , A.SAMPLE_CNT
     , A.FIRST_SAMPLE
     , A.LAST_SAMPLE
     , SL.SQL_TEXT
  FROM ASH A
  LEFT JOIN SQL_LINE SL
    ON SL.INST_ID = A.INST_ID
   AND SL.SQL_ID  = A.SQL_ID
  LEFT JOIN STEP ST
    ON ST.NAME = SL.SRC_OBJECT
   AND SL.SRC_LINE BETWEEN ST.FROM_LINE AND ST.TO_LINE
 ORDER BY A.SAMPLE_CNT DESC;
PROMPT
PROMPT ===== END [L8]

PROMPT
PROMPT ===== [D1] 회차별 소요(AWR 표본, 7일)
-- ==============================================================================================================
-- [D1] 회차별 소요(AWR 표본, 7일)
-- 확인 : 회차 = 세션 1개. 1표본 = 약 10초(AWR 보관 표본). FIRST_SAMPLE ~ LAST_SAMPLE 이 [L2] 회차 시작, 종료와 맞는지 봄
-- DBA_HIST 조회 권한, Diagnostics Pack 필요. ORA-00942 가 나면 DBA 에 실행 요청
-- ==============================================================================================================
WITH PRM AS (SELECT 7 AS P_DAYS FROM DUAL)   /* 조회 일수. 이 줄의 값만 바꿔 실행 */
, OBJ AS (
SELECT /*+ MATERIALIZE */ O.OBJECT_ID
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR'
   AND O.OBJECT_NAME = 'PR_SCP_XLS_PSI_GLOBAL'
   AND O.OBJECT_TYPE = 'PROCEDURE'
)
, SNAP AS (
SELECT /*+ MATERIALIZE */ S.DBID
     , MIN(S.SNAP_ID) AS FROM_SNAP
  FROM DBA_HIST_SNAPSHOT S
     , PRM
 WHERE S.DBID = (SELECT D.DBID FROM V$DATABASE D)
   AND S.BEGIN_INTERVAL_TIME >= TRUNC(SYSDATE) - PRM.P_DAYS
 GROUP BY S.DBID
)
, H AS (
SELECT /*+ MATERIALIZE */ A.INSTANCE_NUMBER
     , A.SESSION_ID
     , A.SESSION_SERIAL#
     , A.SQL_ID
     , A.SQL_PLAN_HASH_VALUE
     , A.SQL_PLAN_LINE_ID
     , NVL(A.EVENT, 'ON CPU') AS EVENT
     , CAST(A.SAMPLE_TIME AS DATE) AS SAMPLE_DT
  FROM DBA_HIST_ACTIVE_SESS_HISTORY A
     , SNAP
 WHERE A.DBID = SNAP.DBID
   AND A.SNAP_ID >= SNAP.FROM_SNAP
   AND A.PLSQL_ENTRY_OBJECT_ID IN (SELECT OBJ.OBJECT_ID FROM OBJ)
)
, RUN AS (
SELECT H.INSTANCE_NUMBER
     , H.SESSION_ID
     , H.SESSION_SERIAL#
     , MIN(H.SAMPLE_DT) AS FIRST_SAMPLE
     , MAX(H.SAMPLE_DT) AS LAST_SAMPLE
     , COUNT(*) AS SAMPLE_CNT
  FROM H
 GROUP BY H.INSTANCE_NUMBER
        , H.SESSION_ID
        , H.SESSION_SERIAL#
)
SELECT RUN.INSTANCE_NUMBER
     , RUN.SESSION_ID
     , RUN.SESSION_SERIAL#
     , RUN.FIRST_SAMPLE
     , RUN.LAST_SAMPLE
     , ROUND((RUN.LAST_SAMPLE - RUN.FIRST_SAMPLE) * 1440, 1) AS SPAN_MIN
     , RUN.SAMPLE_CNT
     , RUN.SAMPLE_CNT * 10 AS APPROX_SEC
  FROM RUN
 ORDER BY RUN.FIRST_SAMPLE DESC;
PROMPT
PROMPT ===== END [D1]

PROMPT
PROMPT ===== [D2] 회차별 SQL 소요 상위(AWR 표본, 회차마다 15개)
-- ==============================================================================================================
-- [D2] 회차별 SQL 소요 상위(AWR 표본, 회차마다 15개)
-- 확인 : 오래 걸린 회차(D1 SAMPLE_CNT 큰 회차)에서 표본이 몰린 SQL_ID, 대기 이벤트. SRC_LINE 이 비어 있으면 공유 풀에서 내려간 문장이라 SQL_TEXT 로 원문 위치를 찾음
-- EVENT 가 ON CPU 면 행별 연산, 논리 읽기 계통. db file 계열이면 디스크 읽기, 실행 계획 계통
-- ==============================================================================================================
WITH PRM AS (SELECT 7 AS P_DAYS FROM DUAL)   /* 조회 일수. 이 줄의 값만 바꿔 실행 */
, OBJ AS (
SELECT /*+ MATERIALIZE */ O.OBJECT_ID
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR'
   AND O.OBJECT_NAME = 'PR_SCP_XLS_PSI_GLOBAL'
   AND O.OBJECT_TYPE = 'PROCEDURE'
)
, SNAP AS (
SELECT /*+ MATERIALIZE */ S.DBID
     , MIN(S.SNAP_ID) AS FROM_SNAP
  FROM DBA_HIST_SNAPSHOT S
     , PRM
 WHERE S.DBID = (SELECT D.DBID FROM V$DATABASE D)
   AND S.BEGIN_INTERVAL_TIME >= TRUNC(SYSDATE) - PRM.P_DAYS
 GROUP BY S.DBID
)
, H AS (
SELECT /*+ MATERIALIZE */ A.INSTANCE_NUMBER
     , A.SESSION_ID
     , A.SESSION_SERIAL#
     , A.SQL_ID
     , A.SQL_PLAN_HASH_VALUE
     , A.SQL_PLAN_LINE_ID
     , NVL(A.EVENT, 'ON CPU') AS EVENT
     , CAST(A.SAMPLE_TIME AS DATE) AS SAMPLE_DT
  FROM DBA_HIST_ACTIVE_SESS_HISTORY A
     , SNAP
 WHERE A.DBID = SNAP.DBID
   AND A.SNAP_ID >= SNAP.FROM_SNAP
   AND A.PLSQL_ENTRY_OBJECT_ID IN (SELECT OBJ.OBJECT_ID FROM OBJ)
)
, RUN AS (
SELECT H.INSTANCE_NUMBER
     , H.SESSION_ID
     , H.SESSION_SERIAL#
     , MIN(H.SAMPLE_DT) AS FIRST_SAMPLE
     , MAX(H.SAMPLE_DT) AS LAST_SAMPLE
     , COUNT(*) AS SAMPLE_CNT
  FROM H
 GROUP BY H.INSTANCE_NUMBER
        , H.SESSION_ID
        , H.SESSION_SERIAL#
)
, LN AS (
SELECT Q.SQL_ID
     , MAX(Q.PROGRAM_LINE#) AS SRC_LINE
  FROM GV$SQL Q
 WHERE Q.PROGRAM_ID IN (SELECT OBJ.OBJECT_ID FROM OBJ)
 GROUP BY Q.SQL_ID
)
, TXT AS (
SELECT T.SQL_ID
     , MAX(DBMS_LOB.SUBSTR(T.SQL_TEXT, 150, 1)) AS SQL_TEXT
  FROM DBA_HIST_SQLTEXT T
     , SNAP
 WHERE T.DBID = SNAP.DBID
   AND T.SQL_ID IN (SELECT H.SQL_ID FROM H)
 GROUP BY T.SQL_ID
)
, G AS (
SELECT H.INSTANCE_NUMBER
     , H.SESSION_ID
     , H.SESSION_SERIAL#
     , H.SQL_ID
     , H.SQL_PLAN_HASH_VALUE
     , MAX(H.EVENT) KEEP (DENSE_RANK LAST ORDER BY CNT_EV) AS TOP_EVENT
     , SUM(CNT_EV) AS SAMPLE_CNT
  FROM (SELECT H.*, COUNT(*) OVER (PARTITION BY H.INSTANCE_NUMBER, H.SESSION_ID, H.SESSION_SERIAL#, H.SQL_ID, H.SQL_PLAN_HASH_VALUE, H.EVENT) AS CNT_EV
          FROM H) H
 GROUP BY H.INSTANCE_NUMBER
        , H.SESSION_ID
        , H.SESSION_SERIAL#
        , H.SQL_ID
        , H.SQL_PLAN_HASH_VALUE
)
SELECT RUN.FIRST_SAMPLE AS RUN_START
     , RUN.SAMPLE_CNT AS RUN_SAMPLES
     , G.SQL_ID
     , G.SQL_PLAN_HASH_VALUE
     , G.SAMPLE_CNT
     , G.SAMPLE_CNT * 10 AS APPROX_SEC
     , ROUND(G.SAMPLE_CNT * 100 / NULLIF(RUN.SAMPLE_CNT, 0), 1) AS PCT_OF_RUN
     , G.TOP_EVENT
     , LN.SRC_LINE
     , TXT.SQL_TEXT
  FROM (SELECT G.*, ROW_NUMBER() OVER (PARTITION BY G.INSTANCE_NUMBER, G.SESSION_ID, G.SESSION_SERIAL# ORDER BY G.SAMPLE_CNT DESC) AS RN FROM G) G
  JOIN RUN
    ON RUN.INSTANCE_NUMBER = G.INSTANCE_NUMBER
   AND RUN.SESSION_ID      = G.SESSION_ID
   AND RUN.SESSION_SERIAL# = G.SESSION_SERIAL#
  LEFT JOIN LN
    ON LN.SQL_ID = G.SQL_ID
  LEFT JOIN TXT
    ON TXT.SQL_ID = G.SQL_ID
 WHERE G.RN <= 15
 ORDER BY RUN.FIRST_SAMPLE DESC
        , G.SAMPLE_CNT DESC;
PROMPT
PROMPT ===== END [D2]

PROMPT
PROMPT ===== [D3] SQL 별 구간 통계(AWR SQLSTAT, 표본 상위 10개 SQL)
-- ==============================================================================================================
-- [D3] SQL 별 구간 통계(AWR SQLSTAT, 표본 상위 10개 SQL)
-- 확인 : 같은 SQL_ID 의 구간별 실행 수, 소요, 읽기, 처리 행 수. PLAN_HASH_VALUE 가 구간마다 다르면 실행 계획이 바뀐 것
-- ELAPSED_SEC 는 AWR 구간(보통 1시간) 합계. 회차와 구간이 겹치는 행만 봄
-- ==============================================================================================================
WITH PRM AS (SELECT 7 AS P_DAYS FROM DUAL)   /* 조회 일수. 이 줄의 값만 바꿔 실행 */
, OBJ AS (
SELECT /*+ MATERIALIZE */ O.OBJECT_ID
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR'
   AND O.OBJECT_NAME = 'PR_SCP_XLS_PSI_GLOBAL'
   AND O.OBJECT_TYPE = 'PROCEDURE'
)
, SNAP AS (
SELECT /*+ MATERIALIZE */ S.DBID
     , MIN(S.SNAP_ID) AS FROM_SNAP
  FROM DBA_HIST_SNAPSHOT S
     , PRM
 WHERE S.DBID = (SELECT D.DBID FROM V$DATABASE D)
   AND S.BEGIN_INTERVAL_TIME >= TRUNC(SYSDATE) - PRM.P_DAYS
 GROUP BY S.DBID
)
, H AS (
SELECT /*+ MATERIALIZE */ A.INSTANCE_NUMBER
     , A.SESSION_ID
     , A.SESSION_SERIAL#
     , A.SQL_ID
     , A.SQL_PLAN_HASH_VALUE
     , A.SQL_PLAN_LINE_ID
     , NVL(A.EVENT, 'ON CPU') AS EVENT
     , CAST(A.SAMPLE_TIME AS DATE) AS SAMPLE_DT
  FROM DBA_HIST_ACTIVE_SESS_HISTORY A
     , SNAP
 WHERE A.DBID = SNAP.DBID
   AND A.SNAP_ID >= SNAP.FROM_SNAP
   AND A.PLSQL_ENTRY_OBJECT_ID IN (SELECT OBJ.OBJECT_ID FROM OBJ)
)
, TOP AS (
SELECT /*+ MATERIALIZE */ X.SQL_ID
  FROM (SELECT H.SQL_ID, COUNT(*) AS CNT FROM H WHERE H.SQL_ID IS NOT NULL GROUP BY H.SQL_ID ORDER BY CNT DESC FETCH FIRST 10 ROWS ONLY) X
)
SELECT Q.SQL_ID
     , Q.PLAN_HASH_VALUE
     , S.BEGIN_INTERVAL_TIME
     , S.END_INTERVAL_TIME
     , Q.INSTANCE_NUMBER
     , Q.EXECUTIONS_DELTA
     , ROUND(Q.ELAPSED_TIME_DELTA / 1000000, 1) AS ELAPSED_SEC
     , ROUND(Q.CPU_TIME_DELTA / 1000000, 1) AS CPU_SEC
     , ROUND(Q.IOWAIT_DELTA / 1000000, 1) AS IOWAIT_SEC
     , Q.BUFFER_GETS_DELTA
     , Q.DISK_READS_DELTA
     , Q.ROWS_PROCESSED_DELTA
     , Q.OPTIMIZER_COST
  FROM DBA_HIST_SQLSTAT Q
  JOIN DBA_HIST_SNAPSHOT S
    ON S.DBID            = Q.DBID
   AND S.SNAP_ID         = Q.SNAP_ID
   AND S.INSTANCE_NUMBER = Q.INSTANCE_NUMBER
     , SNAP
 WHERE Q.DBID = SNAP.DBID
   AND Q.SNAP_ID >= SNAP.FROM_SNAP
   AND Q.SQL_ID IN (SELECT TOP.SQL_ID FROM TOP)
   AND Q.ELAPSED_TIME_DELTA > 0
 ORDER BY Q.SQL_ID
        , S.BEGIN_INTERVAL_TIME DESC;
PROMPT
PROMPT ===== END [D3]

PROMPT
PROMPT ===== [D4] 실행 계획 줄별 표본(표본 상위 5개 SQL)
-- ==============================================================================================================
-- [D4] 실행 계획 줄별 표본(표본 상위 5개 SQL)
-- 확인 : 계획 줄(ID)마다 OPERATION, 대상 객체, 예상 행 수(CARDINALITY), 표본 수. 표본이 몰린 줄이 병목 위치
-- 계획은 AWR 보관분(DBA_HIST_SQL_PLAN). 표본이 1개 이상 나온 계획 줄만 봄. 전체 계획이 필요하면 회신 뒤 SQL_ID 를 지정해 따로 봄
-- ==============================================================================================================
WITH PRM AS (SELECT 7 AS P_DAYS FROM DUAL)   /* 조회 일수. 이 줄의 값만 바꿔 실행 */
, OBJ AS (
SELECT /*+ MATERIALIZE */ O.OBJECT_ID
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR'
   AND O.OBJECT_NAME = 'PR_SCP_XLS_PSI_GLOBAL'
   AND O.OBJECT_TYPE = 'PROCEDURE'
)
, SNAP AS (
SELECT /*+ MATERIALIZE */ S.DBID
     , MIN(S.SNAP_ID) AS FROM_SNAP
  FROM DBA_HIST_SNAPSHOT S
     , PRM
 WHERE S.DBID = (SELECT D.DBID FROM V$DATABASE D)
   AND S.BEGIN_INTERVAL_TIME >= TRUNC(SYSDATE) - PRM.P_DAYS
 GROUP BY S.DBID
)
, H AS (
SELECT /*+ MATERIALIZE */ A.INSTANCE_NUMBER
     , A.SESSION_ID
     , A.SESSION_SERIAL#
     , A.SQL_ID
     , A.SQL_PLAN_HASH_VALUE
     , A.SQL_PLAN_LINE_ID
     , NVL(A.EVENT, 'ON CPU') AS EVENT
     , CAST(A.SAMPLE_TIME AS DATE) AS SAMPLE_DT
  FROM DBA_HIST_ACTIVE_SESS_HISTORY A
     , SNAP
 WHERE A.DBID = SNAP.DBID
   AND A.SNAP_ID >= SNAP.FROM_SNAP
   AND A.PLSQL_ENTRY_OBJECT_ID IN (SELECT OBJ.OBJECT_ID FROM OBJ)
)
, TOP AS (
SELECT /*+ MATERIALIZE */ X.SQL_ID
  FROM (SELECT H.SQL_ID, COUNT(*) AS CNT FROM H WHERE H.SQL_ID IS NOT NULL GROUP BY H.SQL_ID ORDER BY CNT DESC FETCH FIRST 5 ROWS ONLY) X
)
, HP AS (
SELECT H.SQL_ID
     , H.SQL_PLAN_HASH_VALUE
     , H.SQL_PLAN_LINE_ID
     , COUNT(*) AS SAMPLE_CNT
     , MAX(H.EVENT) KEEP (DENSE_RANK LAST ORDER BY H.SAMPLE_DT) AS LAST_EVENT
  FROM H
 WHERE H.SQL_ID IN (SELECT TOP.SQL_ID FROM TOP)
 GROUP BY H.SQL_ID
        , H.SQL_PLAN_HASH_VALUE
        , H.SQL_PLAN_LINE_ID
)
SELECT PL.SQL_ID
     , PL.PLAN_HASH_VALUE
     , PL.ID
     , LPAD(' ', PL.DEPTH) || PL.OPERATION || ' ' || PL.OPTIONS AS OPERATION
     , PL.OBJECT_NAME
     , PL.CARDINALITY
     , PL.COST
     , HP.SAMPLE_CNT
     , HP.LAST_EVENT
     , SUBSTR(PL.ACCESS_PREDICATES, 1, 150) AS ACCESS_PRED
     , SUBSTR(PL.FILTER_PREDICATES, 1, 150) AS FILTER_PRED
  FROM DBA_HIST_SQL_PLAN PL
  JOIN HP
    ON HP.SQL_ID              = PL.SQL_ID
   AND HP.SQL_PLAN_HASH_VALUE = PL.PLAN_HASH_VALUE
   AND HP.SQL_PLAN_LINE_ID    = PL.ID
     , SNAP
 WHERE PL.DBID = SNAP.DBID
   AND PL.SQL_ID IN (SELECT TOP.SQL_ID FROM TOP)
 ORDER BY PL.SQL_ID
        , PL.PLAN_HASH_VALUE
        , PL.ID;
PROMPT
PROMPT ===== END [D4]

PROMPT
PROMPT ===== [D5] 사용 테이블 통계(행 수, 통계 일자, 인덱스 수)
-- ==============================================================================================================
-- [D5] 사용 테이블 통계(행 수, 통계 일자, 인덱스 수)
-- 확인 : 원천 테이블 행 수(NUM_ROWS), 통계 일자(LAST_ANALYZED), 임시 테이블 여부(TEMPORARY). 사내 행 수와 대조
-- 동의어로 부르는 테이블은 동의어가 가리키는 테이블로 바꿔 봄
-- ==============================================================================================================
WITH DEP AS (
SELECT D.REFERENCED_OWNER AS OWNER
     , D.REFERENCED_NAME  AS NAME
     , D.REFERENCED_TYPE  AS TYPE
  FROM ALL_DEPENDENCIES D
 WHERE D.OWNER = 'SCM_MGR'
   AND D.NAME  = 'PR_SCP_XLS_PSI_GLOBAL'
   AND D.TYPE  = 'PROCEDURE'
   AND D.REFERENCED_TYPE IN ('TABLE', 'VIEW', 'SYNONYM')
)
, TAB AS (
SELECT DEP.TYPE AS REF_TYPE
     , DEP.NAME AS REF_NAME
     , NVL(S.TABLE_OWNER, DEP.OWNER) AS T_OWNER
     , NVL(S.TABLE_NAME, DEP.NAME) AS T_NAME
  FROM DEP
  LEFT JOIN ALL_SYNONYMS S
    ON DEP.TYPE         = 'SYNONYM'
   AND S.OWNER         = DEP.OWNER
   AND S.SYNONYM_NAME  = DEP.NAME
)
SELECT TAB.REF_TYPE
     , TAB.REF_NAME
     , TAB.T_OWNER
     , TAB.T_NAME
     , T.NUM_ROWS
     , T.BLOCKS
     , T.LAST_ANALYZED
     , T.TEMPORARY
     , T.PARTITIONED
     , (SELECT COUNT(*) FROM ALL_INDEXES I WHERE I.TABLE_OWNER = TAB.T_OWNER AND I.TABLE_NAME = TAB.T_NAME) AS INDEX_CNT
  FROM TAB
  LEFT JOIN ALL_TABLES T
    ON T.OWNER      = TAB.T_OWNER
   AND T.TABLE_NAME = TAB.T_NAME
 ORDER BY T.NUM_ROWS DESC NULLS LAST
        , TAB.REF_NAME;
PROMPT
PROMPT ===== END [D5]

SELECT TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') AS END_DT FROM DUAL;
PROMPT
PROMPT ===== END BATCH_PR_SCP_XLS_PSI_GLOBAL_20261204_1613
SPOOL OFF

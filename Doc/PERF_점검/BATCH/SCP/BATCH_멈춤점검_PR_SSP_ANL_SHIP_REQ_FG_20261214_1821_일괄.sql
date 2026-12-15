-- ==============================================================================================================
-- BATCH_멈춤점검_PR_SSP_ANL_SHIP_REQ_FG_20261214_1821 일괄 실행
-- 실행 : SQL*Plus @파일 또는 SQL Developer F5. DBeaver 는 쿼리 파일 BATCH_멈춤점검_PR_SSP_ANL_SHIP_REQ_FG_20261214_1821.sql 을 씀
-- SQL*Plus 는 실행 전 NLS_LANG=KOREAN_KOREA.AL32UTF8 설정
-- 결과 : 실행 폴더의 BATCH_PR_SSP_ANL_SHIP_REQ_FG_20261214_1821_RESULT.log 파일 1개를 회신. 다시 실행하면 같은 파일 뒤에 이어 씀
-- 멈춘 뒤 : 회신 정리(reply)가 결과 파일에서 끝난 블록을 읽어 BATCH_멈춤점검_PR_SSP_ANL_SHIP_REQ_FG_20261214_1821_일괄_이어서.sql 을 만듦. 그 파일은 끝난 블록을 건너뜀(DB 에 쓰지 않음)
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
SPOOL BATCH_PR_SSP_ANL_SHIP_REQ_FG_20261214_1821_RESULT.log APPEND
PROMPT
PROMPT ===== START BATCH_PR_SSP_ANL_SHIP_REQ_FG_20261214_1821
SELECT TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') AS START_DT FROM DUAL;

PROMPT
PROMPT ===== [C0] 현재 스키마 고정(파일 첫 쿼리)
WHENEVER SQLERROR EXIT FAILURE ROLLBACK
-- ==============================================================================================================
-- [C0] 현재 스키마 고정(파일 첫 쿼리)
-- 클라우드 접속 창의 현재 스키마가 SCM_MGR 가 아니면(2026-11-25 클라우드 회신 : 로그인 SCM_MGR, 현재 스키마 FP_MGR) 이름만 쓴 테이블, 패키지가 다른 스키마에서 찾아짐
-- 파일의 다른 쿼리보다 먼저 1회 실행. 새 접속 창을 열면 그 창에서도 다시 실행
-- ==============================================================================================================
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;
WHENEVER SQLERROR CONTINUE
PROMPT
PROMPT ===== END [C0]

PROMPT
PROMPT ===== [C1] 대상 SP 실행 회차(시작, 처리 완료, 종료, 오류)
-- ==============================================================================================================
-- [C1] 대상 SP 실행 회차(시작, 처리 완료, 종료, 오류)
-- START 만 있고 TXN, END 가 없으면 START 와 TXN 사이 SQL 에서 멈춘 회차임. 사이에는 단계 로그가 없어 위치는 [C4], [C6] 에서 봄
-- 0행이면 대상 SP 가 시작되지 않음. [C2], [C3] 에서 앞 단계를 봄
-- 사업부는 START 줄에 없고 TXN_DESC 의 DIV 에 남음
-- ==============================================================================================================
WITH PRM AS (SELECT 3 AS P_DAYS FROM DUAL)   /* 조회 일수. 멈춘 날이 더 앞이면 늘림 */
, L AS (
    SELECT B.LOG_TYPE
         , B.EVENT_DATE
         , B.DESCRIPTION
         , B.LOG_MESSAGE
         , B.SQL_ERR_MSG
         , SUM(CASE WHEN B.LOG_TYPE = 'START' THEN 1 ELSE 0 END) OVER (ORDER BY B.EVENT_DATE, B.ROWID) AS RUN_NO
      FROM SCM_SYS_LOG_BATCH B
         , PRM
     WHERE B.PROGRAM_NAME = 'PR_SSP_ANL_SHIP_REQ_FG'
       AND B.EVENT_DATE  >= SYSDATE - PRM.P_DAYS
)
, RUN AS (
    SELECT L.RUN_NO
         , MIN(CASE WHEN L.LOG_TYPE = 'START' THEN L.EVENT_DATE  END)         AS START_DT
         , MAX(CASE WHEN L.LOG_TYPE = 'START' THEN L.DESCRIPTION END)         AS PLAN_ID
         , MAX(CASE WHEN L.LOG_TYPE = 'TXN'   THEN L.EVENT_DATE  END)         AS TXN_DT
         , MAX(CASE WHEN L.LOG_TYPE = 'TXN'   THEN L.DESCRIPTION END)         AS TXN_DESC
         , MAX(CASE WHEN L.LOG_TYPE = 'END'   THEN L.EVENT_DATE  END)         AS END_DT
         , SUM(CASE WHEN L.LOG_TYPE = 'END'   THEN 1 ELSE 0 END)              AS END_CNT
         , MAX(CASE WHEN UPPER(L.LOG_TYPE) = 'ERROR' THEN L.EVENT_DATE END)   AS ERROR_DT
         , MAX(CASE WHEN UPPER(L.LOG_TYPE) = 'ERROR' THEN NVL(L.SQL_ERR_MSG, L.LOG_MESSAGE) END) AS ERROR_MSG
         , LEAD(MIN(L.EVENT_DATE)) OVER (ORDER BY L.RUN_NO)                   AS NEXT_START_DT
         , LEAD(SUM(CASE WHEN L.LOG_TYPE = 'END' THEN 1 ELSE 0 END)) OVER (ORDER BY L.RUN_NO) AS NEXT_END_CNT
      FROM L
     WHERE L.RUN_NO > 0
     GROUP BY L.RUN_NO
)
SELECT RUN.RUN_NO
     , RUN.PLAN_ID
     , TO_CHAR(RUN.START_DT, 'YYYY-MM-DD HH24:MI:SS')                          AS START_TIME
     , TO_CHAR(RUN.TXN_DT,   'YYYY-MM-DD HH24:MI:SS')                          AS TXN_TIME
     , TO_CHAR(RUN.END_DT,   'YYYY-MM-DD HH24:MI:SS')                          AS END_TIME
     , ROUND((NVL(RUN.END_DT, SYSDATE) - RUN.START_DT) * 1440, 1)              AS ELAPSED_MIN
     , CASE WHEN RUN.ERROR_DT IS NOT NULL                     THEN '오류 발생'
            WHEN RUN.END_CNT > 0                              THEN '종료'
            WHEN RUN.NEXT_END_CNT > 1                         THEN '겹친 실행(종료 기록이 다음 회차에 붙음)'
            WHEN RUN.TXN_DT IS NOT NULL                       THEN '처리 완료 기록 뒤 종료 기록 없음'
            WHEN RUN.NEXT_START_DT IS NOT NULL                THEN '끝나지 않은 채 다음 회차 시작'
            ELSE '멈춤 후보(START 뒤 기록 없음)' END                            AS JUDGE
     , RUN.TXN_DESC
     , SUBSTR(RUN.ERROR_MSG, 1, 500)                                           AS ERROR_MSG
     , TO_CHAR(RUN.NEXT_START_DT, 'YYYY-MM-DD HH24:MI:SS')                     AS NEXT_START_TIME
     , TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS')                               AS CHECK_TIME
  FROM RUN
 ORDER BY RUN.RUN_NO DESC;
PROMPT
PROMPT ===== END [C1]

PROMPT
PROMPT ===== [C2] 마지막 실행 앞뒤 배치 로그 시간순(PR_SCP, PR_SSP, PR_DM)
-- ==============================================================================================================
-- [C2] 마지막 실행 앞뒤 배치 로그 시간순(PR_SCP, PR_SSP, PR_DM)
-- 멈춘 회차의 앞 SP, 사업부, 오류 문구 확인. TARGET 에 << 표시가 대상 SP
-- PR_SCP_PLN_INTERFACE_PLAN 로그는 COMMIT 뒤에 보임. 대상 SP 가 끝나지 않으면 호출 SP 의 START 가 안 나올 수 있음
-- ==============================================================================================================
WITH PRM AS (SELECT 3 AS P_DAYS FROM DUAL)   /* 조회 일수. 멈춘 날이 더 앞이면 늘림 */
, LS AS (
    SELECT MAX(B.EVENT_DATE) AS LAST_START
      FROM SCM_SYS_LOG_BATCH B
         , PRM
     WHERE B.PROGRAM_NAME = 'PR_SSP_ANL_SHIP_REQ_FG'
       AND B.LOG_TYPE     = 'START'
       AND B.EVENT_DATE  >= SYSDATE - PRM.P_DAYS
)
SELECT TO_CHAR(B.EVENT_DATE, 'YYYY-MM-DD HH24:MI:SS')      AS EVENT_TIME
     , B.PROGRAM_NAME
     , B.LOG_TYPE
     , B.LOG_COUNT
     , SUBSTR(B.DESCRIPTION, 1, 300)                       AS DESCRIPTION
     , SUBSTR(B.LOG_MESSAGE, 1, 300)                       AS LOG_MESSAGE
     , B.SQL_ERR_CODE
     , SUBSTR(B.SQL_ERR_MSG, 1, 500)                       AS SQL_ERR_MSG
     , SUBSTR(B.SQL_BACKTRACE, 1, 500)                     AS SQL_BACKTRACE
     , CASE WHEN B.PROGRAM_NAME = 'PR_SSP_ANL_SHIP_REQ_FG' THEN '<<' END AS TARGET
  FROM SCM_SYS_LOG_BATCH B
     , LS
 WHERE B.EVENT_DATE >= LS.LAST_START - 60 / 1440   /* 마지막 START 60분 전부터 */
   AND B.EVENT_DATE <= LS.LAST_START + 1
   AND (   B.PROGRAM_NAME LIKE 'PR\_SCP\_%' ESCAPE '\'
        OR B.PROGRAM_NAME LIKE 'PR\_SSP\_%' ESCAPE '\'
        OR B.PROGRAM_NAME LIKE 'PR\_DM\_%'  ESCAPE '\')
 ORDER BY B.EVENT_DATE
        , B.ROWID;
PROMPT
PROMPT ===== END [C2]

PROMPT
PROMPT ===== [C3] 스케줄러 JOB 실행 상태(실행 중, 최근 3일 이력)
-- ==============================================================================================================
-- [C3] 스케줄러 JOB 실행 상태(실행 중, 최근 3일 이력)
-- 0행이면 스케줄러 JOB 이 아닌 화면이나 외부 프로그램에서 실행한 배치임
-- ==============================================================================================================
WITH JS AS (
    SELECT J.OWNER
         , J.JOB_NAME
      FROM ALL_SCHEDULER_JOBS J
     WHERE UPPER(J.JOB_ACTION) LIKE '%PR_SCP_ENG_CONTROL%'
        OR UPPER(J.JOB_ACTION) LIKE '%PR_SCP_PLN_INTERFACE_PLAN%'
        OR UPPER(J.JOB_ACTION) LIKE '%PR_SSP_ANL_SHIP_REQ_FG%'
)
SELECT 'RUNNING'                                                     AS STATUS
     , R.JOB_NAME
     , TO_CHAR(SYSDATE - (CAST(SYSTIMESTAMP AS DATE) - CAST(SYSTIMESTAMP - R.ELAPSED_TIME AS DATE)), 'YYYY-MM-DD HH24:MI:SS') AS START_TIME
     , TO_CHAR(R.ELAPSED_TIME)                                       AS RUN_DURATION
     , R.RUNNING_INSTANCE || ',' || R.SESSION_ID                     AS SESSION_INFO
     , NULL                                                          AS ERROR_NO
     , NULL                                                          AS ADDITIONAL_INFO
  FROM ALL_SCHEDULER_RUNNING_JOBS R
     , JS
 WHERE R.OWNER    = JS.OWNER
   AND R.JOB_NAME = JS.JOB_NAME
 UNION ALL
SELECT D.STATUS
     , D.JOB_NAME
     , TO_CHAR(D.ACTUAL_START_DATE AT TIME ZONE TO_CHAR(SYSTIMESTAMP, 'TZR'), 'YYYY-MM-DD HH24:MI:SS')
     , TO_CHAR(D.RUN_DURATION)
     , D.INSTANCE_ID || ',' || D.SESSION_ID
     , D.ERROR#
     , SUBSTR(D.ADDITIONAL_INFO, 1, 1000)
  FROM ALL_SCHEDULER_JOB_RUN_DETAILS D
     , JS
 WHERE D.OWNER    = JS.OWNER
   AND D.JOB_NAME = JS.JOB_NAME
   AND D.LOG_DATE >= SYSTIMESTAMP - INTERVAL '3' DAY
 ORDER BY 3 DESC;
PROMPT
PROMPT ===== END [C3]

PROMPT
PROMPT ===== [C4] 지금 실행 중인 배치 세션(위치, 대기, 막은 세션)
-- ==============================================================================================================
-- [C4] 지금 실행 중인 배치 세션(위치, 대기, 막은 세션)
-- 멈춰 있는 동안 실행. JUDGE 가 원인 구분, STEP 이 멈춘 SQL 단계, SRC_LINE 이 SP 줄 번호임
-- 0행이면 실행 중인 세션이 없음. [C6], [C7] 에서 지난 실행을 봄
-- GV$ 조회 권한 필요. ORA-00942, ORA-01031 이면 DBA 계정으로 실행
-- ==============================================================================================================
WITH OBJ AS (
    SELECT O.OBJECT_ID
         , O.OBJECT_NAME
      FROM ALL_OBJECTS O
     WHERE O.OWNER       = 'SCM_MGR'
       AND O.OBJECT_NAME IN ('PR_SSP_ANL_SHIP_REQ_FG', 'PR_SCP_PLN_INTERFACE_PLAN', 'PR_SCP_ENG_CONTROL', 'PR_SCP_ENG_CONTROL_N', 'PR_SCP_ENG_CONTROL_OPTRUN', 'PKG_SCP0015')
       AND O.OBJECT_TYPE IN ('PROCEDURE', 'PACKAGE', 'PACKAGE BODY')
)
, Q AS (
    SELECT /*+ MATERIALIZE */
           S.INST_ID
         , S.SQL_ID
         , MAX(S.PROGRAM_ID)                                         AS PROGRAM_ID
         , MAX(S.PROGRAM_LINE#)                                      AS SRC_LINE
         , MAX(SUBSTR(S.SQL_TEXT, 1, 200))                           AS SQL_TEXT
         , MAX(CASE WHEN S.SQL_FULLTEXT LIKE 'DELETE%FROM GT_SSRF%'                        THEN '임시표 비우기'
                WHEN S.SQL_FULLTEXT LIKE 'INSERT%INTO GT_SSRF%'                        THEN '1. 선적계획, 페깅 뷰 → 임시표 적재'
                WHEN S.SQL_FULLTEXT LIKE 'DELETE%DM_PLN_SHIPMENT_REQ%FS.ATTRIBUTE6%'   THEN '3. 선적요청 삭제(주간 확정구간)'
                WHEN S.SQL_FULLTEXT LIKE 'DELETE%DM_PLN_SHIPMENT_REQ A%'               THEN '2. 선적요청 삭제(확정구간 이후)'
                WHEN S.SQL_FULLTEXT LIKE 'DELETE%DM_PLN_SHIPMENT_REQ R%'               THEN '5. 선적요청 SEMI 삭제'
                WHEN S.SQL_FULLTEXT LIKE 'INSERT%DM_PLN_SHIPMENT_REQ%AS_SITE_PLANT%'   THEN '6. 선적요청 SEMI 등록(AS 공장 → 공장)'
                WHEN S.SQL_FULLTEXT LIKE 'INSERT%DM_PLN_SHIPMENT_REQ%DM_PLN_MKT_FCST%' THEN '7. 선적요청 등록(AS 공장 → 판매, 수요 기준)'
                WHEN S.SQL_FULLTEXT LIKE 'INSERT%DM_PLN_SHIPMENT_REQ%'                 THEN '4. 선적요청 등록(임시표 기준)'
                WHEN S.SQL_FULLTEXT LIKE 'UPDATE%SCM_ADM_LOOKUP_MASTER_DETAIL%'        THEN '8. 실행 완료 표시(DM_ETC_SETTING)'
                WHEN S.SQL_FULLTEXT LIKE 'SELECT%SCP_PLAN_VERSION_V%'                  THEN '0. FN 계획 버전 조회'
           END) AS STEP
      FROM GV$SQL S
     WHERE S.PROGRAM_ID IN (SELECT O.OBJECT_ID
                              FROM ALL_OBJECTS O
                             WHERE O.OWNER       = 'SCM_MGR'
                               AND O.OBJECT_NAME = 'PR_SSP_ANL_SHIP_REQ_FG')
     GROUP BY S.INST_ID
            , S.SQL_ID
)
, SES AS (
    SELECT /*+ MATERIALIZE */ S.*
      FROM GV$SESSION S
     WHERE S.TYPE = 'USER'
       AND (   S.PLSQL_ENTRY_OBJECT_ID IN (SELECT OBJ.OBJECT_ID FROM OBJ)
            OR S.PLSQL_OBJECT_ID       IN (SELECT OBJ.OBJECT_ID FROM OBJ)
            OR (S.INST_ID, S.SQL_ID)   IN (SELECT Q.INST_ID, Q.SQL_ID FROM Q))
)
SELECT SES.INST_ID
     , SES.SID
     , SES.SERIAL#
     , SES.STATUS
     , CASE WHEN SES.BLOCKING_SESSION IS NOT NULL            THEN '잠금 대기. [C5] 에서 막은 세션 확인'
            WHEN SES.STATE <> 'WAITING'                      THEN 'SQL 실행 중(CPU)'
            WHEN SES.EVENT LIKE '%dblink%'                   THEN 'DB 링크 응답 대기'
            WHEN SES.WAIT_CLASS = 'User I/O'                 THEN 'SQL 실행 중(디스크 읽기)'
            WHEN SES.WAIT_CLASS = 'Scheduler'                THEN '자원 배분 대기'
            WHEN SES.WAIT_CLASS = 'Idle'                     THEN '응답 대기(실행 중 아님)'
            ELSE '그 밖의 대기. EVENT 확인' END                AS JUDGE
     , ROUND(SES.LAST_CALL_ET / 60, 1)                                        AS CALL_MIN
     , ROUND((SYSDATE - SES.SQL_EXEC_START) * 1440, 1)                        AS SQL_MIN
     , (SELECT MAX(OBJ.OBJECT_NAME) FROM OBJ WHERE OBJ.OBJECT_ID = SES.PLSQL_ENTRY_OBJECT_ID) AS ENTRY_OBJECT
     , (SELECT MAX(O.OBJECT_NAME) FROM ALL_OBJECTS O WHERE O.OBJECT_ID = NVL(SES.PLSQL_OBJECT_ID, SQ.PROGRAM_ID)) AS NOW_OBJECT
     , SQ.PROGRAM_LINE#                                                       AS SRC_LINE
     , Q.STEP
     , SES.SQL_ID
     , SES.SQL_CHILD_NUMBER
     , CASE WHEN SES.STATE = 'WAITING' THEN SES.EVENT           ELSE 'CPU' END AS EVENT
     , CASE WHEN SES.STATE = 'WAITING' THEN SES.WAIT_CLASS      END            AS WAIT_CLASS
     , CASE WHEN SES.STATE = 'WAITING' THEN SES.SECONDS_IN_WAIT END            AS SECONDS_IN_WAIT
     , SES.BLOCKING_INSTANCE || ',' || SES.BLOCKING_SESSION                   AS BLOCKER
     , SES.FINAL_BLOCKING_INSTANCE || ',' || SES.FINAL_BLOCKING_SESSION       AS FINAL_BLOCKER
     , (SELECT MAX(O.OBJECT_NAME) FROM ALL_OBJECTS O WHERE O.OBJECT_ID = SES.ROW_WAIT_OBJ#) AS WAIT_OBJECT
     , T.START_TIME                                                           AS TX_START
     , T.USED_UREC                                                            AS UNDO_ROWS
     , SES.USERNAME
     , SES.MACHINE
     , SES.PROGRAM
     , SES.MODULE
     , SES.ACTION
     , SUBSTR(SQ.SQL_TEXT, 1, 300)                                            AS SQL_TEXT
  FROM SES
  LEFT JOIN GV$SQL SQ
    ON SQ.INST_ID      = SES.INST_ID
   AND SQ.SQL_ID       = SES.SQL_ID
   AND SQ.CHILD_NUMBER = SES.SQL_CHILD_NUMBER
  LEFT JOIN Q
    ON Q.INST_ID       = SES.INST_ID
   AND Q.SQL_ID        = SES.SQL_ID
  LEFT JOIN GV$TRANSACTION T
    ON T.INST_ID       = SES.INST_ID
   AND T.SES_ADDR      = SES.SADDR
 ORDER BY SES.LAST_CALL_ET DESC;
PROMPT
PROMPT ===== END [C4]

PROMPT
PROMPT ===== [C5] 막은 세션과 잠금 테이블
-- ==============================================================================================================
-- [C5] 막은 세션과 잠금 테이블
-- ROLE_NM 이 1, 2 인 행이 있으면 그 세션의 STATUS, MACHINE, LAST_SQL_TEXT 확인. 4 는 잠금만 가진 세션이고 막은 세션은 아님
-- GV$ 조회 권한 필요. ORA-00942, ORA-01031 이면 DBA 계정으로 실행
-- ==============================================================================================================
WITH OBJ AS (
    SELECT O.OBJECT_ID
         , O.OBJECT_NAME
      FROM ALL_OBJECTS O
     WHERE O.OWNER       = 'SCM_MGR'
       AND O.OBJECT_NAME IN ('PR_SSP_ANL_SHIP_REQ_FG', 'PR_SCP_PLN_INTERFACE_PLAN', 'PR_SCP_ENG_CONTROL', 'PR_SCP_ENG_CONTROL_N', 'PR_SCP_ENG_CONTROL_OPTRUN', 'PKG_SCP0015')
       AND O.OBJECT_TYPE IN ('PROCEDURE', 'PACKAGE', 'PACKAGE BODY')
)
, Q AS (
    SELECT /*+ MATERIALIZE */
           S.INST_ID
         , S.SQL_ID
         , MAX(S.PROGRAM_ID)                                         AS PROGRAM_ID
         , MAX(S.PROGRAM_LINE#)                                      AS SRC_LINE
         , MAX(SUBSTR(S.SQL_TEXT, 1, 200))                           AS SQL_TEXT
         , MAX(CASE WHEN S.SQL_FULLTEXT LIKE 'DELETE%FROM GT_SSRF%'                        THEN '임시표 비우기'
                WHEN S.SQL_FULLTEXT LIKE 'INSERT%INTO GT_SSRF%'                        THEN '1. 선적계획, 페깅 뷰 → 임시표 적재'
                WHEN S.SQL_FULLTEXT LIKE 'DELETE%DM_PLN_SHIPMENT_REQ%FS.ATTRIBUTE6%'   THEN '3. 선적요청 삭제(주간 확정구간)'
                WHEN S.SQL_FULLTEXT LIKE 'DELETE%DM_PLN_SHIPMENT_REQ A%'               THEN '2. 선적요청 삭제(확정구간 이후)'
                WHEN S.SQL_FULLTEXT LIKE 'DELETE%DM_PLN_SHIPMENT_REQ R%'               THEN '5. 선적요청 SEMI 삭제'
                WHEN S.SQL_FULLTEXT LIKE 'INSERT%DM_PLN_SHIPMENT_REQ%AS_SITE_PLANT%'   THEN '6. 선적요청 SEMI 등록(AS 공장 → 공장)'
                WHEN S.SQL_FULLTEXT LIKE 'INSERT%DM_PLN_SHIPMENT_REQ%DM_PLN_MKT_FCST%' THEN '7. 선적요청 등록(AS 공장 → 판매, 수요 기준)'
                WHEN S.SQL_FULLTEXT LIKE 'INSERT%DM_PLN_SHIPMENT_REQ%'                 THEN '4. 선적요청 등록(임시표 기준)'
                WHEN S.SQL_FULLTEXT LIKE 'UPDATE%SCM_ADM_LOOKUP_MASTER_DETAIL%'        THEN '8. 실행 완료 표시(DM_ETC_SETTING)'
                WHEN S.SQL_FULLTEXT LIKE 'SELECT%SCP_PLAN_VERSION_V%'                  THEN '0. FN 계획 버전 조회'
           END) AS STEP
      FROM GV$SQL S
     WHERE S.PROGRAM_ID IN (SELECT O.OBJECT_ID
                              FROM ALL_OBJECTS O
                             WHERE O.OWNER       = 'SCM_MGR'
                               AND O.OBJECT_NAME = 'PR_SSP_ANL_SHIP_REQ_FG')
     GROUP BY S.INST_ID
            , S.SQL_ID
)
, SES AS (
    SELECT /*+ MATERIALIZE */
           S.INST_ID
         , S.SID
         , S.BLOCKING_INSTANCE
         , S.BLOCKING_SESSION
         , S.FINAL_BLOCKING_INSTANCE
         , S.FINAL_BLOCKING_SESSION
      FROM GV$SESSION S
     WHERE S.TYPE = 'USER'
       AND (   S.PLSQL_ENTRY_OBJECT_ID IN (SELECT OBJ.OBJECT_ID FROM OBJ)
            OR S.PLSQL_OBJECT_ID       IN (SELECT OBJ.OBJECT_ID FROM OBJ)
            OR (S.INST_ID, S.SQL_ID)   IN (SELECT Q.INST_ID, Q.SQL_ID FROM Q))
)
, LK AS (
    SELECT /*+ MATERIALIZE */
           K.INST_ID
         , K.SESSION_ID                                                       AS SID
         , LISTAGG(O.OBJECT_NAME || '(' || DECODE(K.LOCKED_MODE, 0, 'NONE', 2, 'RS', 3, 'RX', 4, 'S', 5, 'SRX', 6, 'X', K.LOCKED_MODE) || ')', ', ' ON OVERFLOW TRUNCATE)
           WITHIN GROUP (ORDER BY O.OBJECT_NAME)                              AS LOCKED_OBJECTS
         , MAX(CASE WHEN O.OBJECT_NAME IN ('DM_PLN_SHIPMENT_REQ', 'SCM_ADM_LOOKUP_MASTER_DETAIL') THEN 'Y' ELSE 'N' END) AS TARGET_YN
      FROM GV$LOCKED_OBJECT K
         , ALL_OBJECTS      O
     WHERE K.OBJECT_ID = O.OBJECT_ID
     GROUP BY K.INST_ID
            , K.SESSION_ID
)
SELECT CASE WHEN (S.INST_ID, S.SID) IN (SELECT SES.BLOCKING_INSTANCE, SES.BLOCKING_SESSION FROM SES WHERE SES.BLOCKING_SESSION IS NOT NULL)             THEN '1. 배치를 막은 세션'
            WHEN (S.INST_ID, S.SID) IN (SELECT SES.FINAL_BLOCKING_INSTANCE, SES.FINAL_BLOCKING_SESSION FROM SES WHERE SES.FINAL_BLOCKING_SESSION IS NOT NULL) THEN '2. 막은 세션의 맨 앞 세션'
            WHEN (S.INST_ID, S.SID) IN (SELECT SES.INST_ID, SES.SID FROM SES) THEN '3. 배치 세션'
            ELSE '4. 같은 테이블에 잠금을 가진 세션' END                        AS ROLE_NM
     , S.INST_ID
     , S.SID
     , S.SERIAL#
     , S.STATUS
     , S.USERNAME
     , S.OSUSER
     , S.MACHINE
     , S.PROGRAM
     , S.MODULE
     , TO_CHAR(S.LOGON_TIME, 'YYYY-MM-DD HH24:MI:SS')                         AS LOGON_TIME
     , ROUND(S.LAST_CALL_ET / 60, 1)                                          AS LAST_CALL_MIN
     , S.EVENT
     , T.START_TIME                                                           AS TX_START
     , T.USED_UREC                                                            AS UNDO_ROWS
     , LK.LOCKED_OBJECTS
     , (SELECT MAX(SUBSTR(X.SQL_TEXT, 1, 300)) FROM GV$SQL X WHERE X.INST_ID = S.INST_ID AND X.SQL_ID = NVL(S.SQL_ID, S.PREV_SQL_ID)) AS LAST_SQL_TEXT
  FROM GV$SESSION S
  LEFT JOIN LK
    ON LK.INST_ID = S.INST_ID
   AND LK.SID     = S.SID
  LEFT JOIN GV$TRANSACTION T
    ON T.INST_ID  = S.INST_ID
   AND T.SES_ADDR = S.SADDR
 WHERE LK.TARGET_YN = 'Y'
    OR (S.INST_ID, S.SID) IN (SELECT SES.INST_ID, SES.SID FROM SES)
    OR (S.INST_ID, S.SID) IN (SELECT SES.BLOCKING_INSTANCE, SES.BLOCKING_SESSION FROM SES WHERE SES.BLOCKING_SESSION IS NOT NULL)
    OR (S.INST_ID, S.SID) IN (SELECT SES.FINAL_BLOCKING_INSTANCE, SES.FINAL_BLOCKING_SESSION FROM SES WHERE SES.FINAL_BLOCKING_SESSION IS NOT NULL)
 ORDER BY 1
        , S.LAST_CALL_ET DESC;
PROMPT
PROMPT ===== END [C5]

PROMPT
PROMPT ===== [C6] 멈춘 회차의 SQL, 대기별 시간(메모리 기록, 1초 간격)
-- ==============================================================================================================
-- [C6] 멈춘 회차의 SQL, 대기별 시간(메모리 기록, 1초 간격)
-- ACTIVE_SEC 이 큰 행이 멈춘 위치. SQL_PLAN_LINE_ID 는 [C9] 의 ID 와 같음
-- 메모리 기록은 최근 몇 시간만 남음. 0행이면 [C7] 을 씀
-- GV$ 조회 권한 필요. ORA-00942, ORA-01031 이면 DBA 계정으로 실행
-- ==============================================================================================================
WITH PRM AS (SELECT 3 AS P_DAYS FROM DUAL)   /* 조회 일수. 멈춘 날이 더 앞이면 늘림 */
, L AS (
    SELECT B.LOG_TYPE
         , B.EVENT_DATE
         , B.DESCRIPTION
         , B.LOG_MESSAGE
         , B.SQL_ERR_MSG
         , SUM(CASE WHEN B.LOG_TYPE = 'START' THEN 1 ELSE 0 END) OVER (ORDER BY B.EVENT_DATE, B.ROWID) AS RUN_NO
      FROM SCM_SYS_LOG_BATCH B
         , PRM
     WHERE B.PROGRAM_NAME = 'PR_SSP_ANL_SHIP_REQ_FG'
       AND B.EVENT_DATE  >= SYSDATE - PRM.P_DAYS
)
, RUN AS (
    SELECT L.RUN_NO
         , MIN(CASE WHEN L.LOG_TYPE = 'START' THEN L.EVENT_DATE  END)         AS START_DT
         , MAX(CASE WHEN L.LOG_TYPE = 'START' THEN L.DESCRIPTION END)         AS PLAN_ID
         , MAX(CASE WHEN L.LOG_TYPE = 'TXN'   THEN L.EVENT_DATE  END)         AS TXN_DT
         , MAX(CASE WHEN L.LOG_TYPE = 'TXN'   THEN L.DESCRIPTION END)         AS TXN_DESC
         , MAX(CASE WHEN L.LOG_TYPE = 'END'   THEN L.EVENT_DATE  END)         AS END_DT
         , SUM(CASE WHEN L.LOG_TYPE = 'END'   THEN 1 ELSE 0 END)              AS END_CNT
         , MAX(CASE WHEN UPPER(L.LOG_TYPE) = 'ERROR' THEN L.EVENT_DATE END)   AS ERROR_DT
         , MAX(CASE WHEN UPPER(L.LOG_TYPE) = 'ERROR' THEN NVL(L.SQL_ERR_MSG, L.LOG_MESSAGE) END) AS ERROR_MSG
         , LEAD(MIN(L.EVENT_DATE)) OVER (ORDER BY L.RUN_NO)                   AS NEXT_START_DT
         , LEAD(SUM(CASE WHEN L.LOG_TYPE = 'END' THEN 1 ELSE 0 END)) OVER (ORDER BY L.RUN_NO) AS NEXT_END_CNT
      FROM L
     WHERE L.RUN_NO > 0
     GROUP BY L.RUN_NO
)
, RT AS (   /* 볼 회차 : 끝나지 않은 회차, 없으면 5분 넘은 회차, 그것도 없으면 마지막 회차 순으로 3개 */
    SELECT IA.*
      FROM ( SELECT RUN.RUN_NO
                  , RUN.PLAN_ID
                  , RUN.START_DT
                  , NVL(RUN.END_DT, NVL(RUN.NEXT_START_DT, SYSDATE)) AS TO_DT
               FROM RUN
              ORDER BY CASE WHEN RUN.END_CNT = 0 THEN 1 WHEN (RUN.END_DT - RUN.START_DT) * 1440 > 5 THEN 2 ELSE 3 END
                     , RUN.RUN_NO DESC
           ) IA
     WHERE ROWNUM <= 3
)
, OBJ AS (
    SELECT O.OBJECT_ID
         , O.OBJECT_NAME
      FROM ALL_OBJECTS O
     WHERE O.OWNER       = 'SCM_MGR'
       AND O.OBJECT_NAME IN ('PR_SSP_ANL_SHIP_REQ_FG', 'PR_SCP_PLN_INTERFACE_PLAN', 'PR_SCP_ENG_CONTROL', 'PR_SCP_ENG_CONTROL_N', 'PR_SCP_ENG_CONTROL_OPTRUN', 'PKG_SCP0015')
       AND O.OBJECT_TYPE IN ('PROCEDURE', 'PACKAGE', 'PACKAGE BODY')
)
, Q AS (
    SELECT /*+ MATERIALIZE */
           S.INST_ID
         , S.SQL_ID
         , MAX(S.PROGRAM_ID)                                         AS PROGRAM_ID
         , MAX(S.PROGRAM_LINE#)                                      AS SRC_LINE
         , MAX(SUBSTR(S.SQL_TEXT, 1, 200))                           AS SQL_TEXT
         , MAX(CASE WHEN S.SQL_FULLTEXT LIKE 'DELETE%FROM GT_SSRF%'                        THEN '임시표 비우기'
                WHEN S.SQL_FULLTEXT LIKE 'INSERT%INTO GT_SSRF%'                        THEN '1. 선적계획, 페깅 뷰 → 임시표 적재'
                WHEN S.SQL_FULLTEXT LIKE 'DELETE%DM_PLN_SHIPMENT_REQ%FS.ATTRIBUTE6%'   THEN '3. 선적요청 삭제(주간 확정구간)'
                WHEN S.SQL_FULLTEXT LIKE 'DELETE%DM_PLN_SHIPMENT_REQ A%'               THEN '2. 선적요청 삭제(확정구간 이후)'
                WHEN S.SQL_FULLTEXT LIKE 'DELETE%DM_PLN_SHIPMENT_REQ R%'               THEN '5. 선적요청 SEMI 삭제'
                WHEN S.SQL_FULLTEXT LIKE 'INSERT%DM_PLN_SHIPMENT_REQ%AS_SITE_PLANT%'   THEN '6. 선적요청 SEMI 등록(AS 공장 → 공장)'
                WHEN S.SQL_FULLTEXT LIKE 'INSERT%DM_PLN_SHIPMENT_REQ%DM_PLN_MKT_FCST%' THEN '7. 선적요청 등록(AS 공장 → 판매, 수요 기준)'
                WHEN S.SQL_FULLTEXT LIKE 'INSERT%DM_PLN_SHIPMENT_REQ%'                 THEN '4. 선적요청 등록(임시표 기준)'
                WHEN S.SQL_FULLTEXT LIKE 'UPDATE%SCM_ADM_LOOKUP_MASTER_DETAIL%'        THEN '8. 실행 완료 표시(DM_ETC_SETTING)'
                WHEN S.SQL_FULLTEXT LIKE 'SELECT%SCP_PLAN_VERSION_V%'                  THEN '0. FN 계획 버전 조회'
           END) AS STEP
      FROM GV$SQL S
     WHERE S.PROGRAM_ID IN (SELECT O.OBJECT_ID
                              FROM ALL_OBJECTS O
                             WHERE O.OWNER       = 'SCM_MGR'
                               AND O.OBJECT_NAME = 'PR_SSP_ANL_SHIP_REQ_FG')
     GROUP BY S.INST_ID
            , S.SQL_ID
)
, A AS (
    SELECT /*+ MATERIALIZE */
           H.INST_ID                    AS INST_ID
         , H.SESSION_ID
         , H.SESSION_SERIAL#
         , CAST(H.SAMPLE_TIME AS DATE) AS SAMPLE_DT
         , H.SQL_ID
         , H.SQL_PLAN_HASH_VALUE
         , H.SQL_PLAN_LINE_ID
         , H.SQL_PLAN_OPERATION || ' ' || H.SQL_PLAN_OPTIONS AS PLAN_OPERATION
         , DECODE(H.SESSION_STATE, 'ON CPU', 'CPU', H.EVENT) AS EVENT
         , H.BLOCKING_INST_ID
         , H.BLOCKING_SESSION
         , H.CURRENT_OBJ#
         , H.PLSQL_ENTRY_OBJECT_ID
      FROM GV$ACTIVE_SESSION_HISTORY H
     WHERE H.SAMPLE_TIME >= (SELECT CAST(MIN(RT.START_DT) AS TIMESTAMP) FROM RT)
       AND (   H.PLSQL_ENTRY_OBJECT_ID IN (SELECT OBJ.OBJECT_ID FROM OBJ)
            OR H.PLSQL_OBJECT_ID       IN (SELECT OBJ.OBJECT_ID FROM OBJ)
            OR H.SQL_ID                IN (SELECT Q.SQL_ID FROM Q))
)
, QS AS (
    SELECT Q.SQL_ID
         , MAX(Q.STEP)       AS STEP
         , MAX(Q.SRC_LINE)   AS SRC_LINE
         , MAX(Q.PROGRAM_ID) AS PROGRAM_ID
         , MAX(Q.SQL_TEXT)   AS SQL_TEXT
      FROM Q
     GROUP BY Q.SQL_ID
)
SELECT RT.RUN_NO
     , RT.PLAN_ID
     , TO_CHAR(RT.START_DT, 'YYYY-MM-DD HH24:MI:SS')                          AS RUN_START
     , A.INST_ID || ',' || A.SESSION_ID || ',' || A.SESSION_SERIAL#           AS SESSION_INFO
     , COUNT(*) * 1                                                        AS ACTIVE_SEC
     , TO_CHAR(MIN(A.SAMPLE_DT), 'MM-DD HH24:MI:SS')                          AS FIRST_SEEN
     , TO_CHAR(MAX(A.SAMPLE_DT), 'MM-DD HH24:MI:SS')                          AS LAST_SEEN
     , MAX(QS.STEP)                                                           AS STEP
     , MAX(QS.SRC_LINE)                                                       AS SRC_LINE
     , A.SQL_ID
     , A.SQL_PLAN_HASH_VALUE
     , A.SQL_PLAN_LINE_ID
     , A.PLAN_OPERATION
     , A.EVENT
     , (SELECT MAX(O.OBJECT_NAME) FROM ALL_OBJECTS O WHERE O.OBJECT_ID = A.CURRENT_OBJ#) AS WAIT_OBJECT
     , A.BLOCKING_INST_ID || ',' || A.BLOCKING_SESSION                        AS BLOCKER
     , (SELECT MAX(OBJ.OBJECT_NAME) FROM OBJ WHERE OBJ.OBJECT_ID = A.PLSQL_ENTRY_OBJECT_ID) AS ENTRY_OBJECT
     , MAX(QS.SQL_TEXT)                                                       AS SQL_TEXT
  FROM RT
  JOIN A
    ON A.SAMPLE_DT >= RT.START_DT
   AND A.SAMPLE_DT <= RT.TO_DT
  LEFT JOIN QS
    ON QS.SQL_ID    = A.SQL_ID
 GROUP BY RT.RUN_NO
        , RT.PLAN_ID
        , RT.START_DT
        , A.INST_ID
        , A.SESSION_ID
        , A.SESSION_SERIAL#
        , A.SQL_ID
        , A.SQL_PLAN_HASH_VALUE
        , A.SQL_PLAN_LINE_ID
        , A.PLAN_OPERATION
        , A.EVENT
        , A.CURRENT_OBJ#
        , A.BLOCKING_INST_ID
        , A.BLOCKING_SESSION
        , A.PLSQL_ENTRY_OBJECT_ID
 ORDER BY RT.RUN_NO DESC
        , COUNT(*) DESC
 FETCH FIRST 100 ROWS ONLY;
PROMPT
PROMPT ===== END [C6]

PROMPT
PROMPT ===== [C7] 멈춘 회차의 SQL, 대기별 시간(AWR 기록, 10초 간격)
-- ==============================================================================================================
-- [C7] 멈춘 회차의 SQL, 대기별 시간(AWR 기록, 10초 간격)
-- 열은 [C6] 과 같음. 지난 실행을 볼 때 씀
-- DBA_HIST 조회 권한 필요. 권한 오류면 DBA 계정으로 실행
-- ==============================================================================================================
WITH PRM AS (SELECT 3 AS P_DAYS FROM DUAL)   /* 조회 일수. 멈춘 날이 더 앞이면 늘림 */
, L AS (
    SELECT B.LOG_TYPE
         , B.EVENT_DATE
         , B.DESCRIPTION
         , B.LOG_MESSAGE
         , B.SQL_ERR_MSG
         , SUM(CASE WHEN B.LOG_TYPE = 'START' THEN 1 ELSE 0 END) OVER (ORDER BY B.EVENT_DATE, B.ROWID) AS RUN_NO
      FROM SCM_SYS_LOG_BATCH B
         , PRM
     WHERE B.PROGRAM_NAME = 'PR_SSP_ANL_SHIP_REQ_FG'
       AND B.EVENT_DATE  >= SYSDATE - PRM.P_DAYS
)
, RUN AS (
    SELECT L.RUN_NO
         , MIN(CASE WHEN L.LOG_TYPE = 'START' THEN L.EVENT_DATE  END)         AS START_DT
         , MAX(CASE WHEN L.LOG_TYPE = 'START' THEN L.DESCRIPTION END)         AS PLAN_ID
         , MAX(CASE WHEN L.LOG_TYPE = 'TXN'   THEN L.EVENT_DATE  END)         AS TXN_DT
         , MAX(CASE WHEN L.LOG_TYPE = 'TXN'   THEN L.DESCRIPTION END)         AS TXN_DESC
         , MAX(CASE WHEN L.LOG_TYPE = 'END'   THEN L.EVENT_DATE  END)         AS END_DT
         , SUM(CASE WHEN L.LOG_TYPE = 'END'   THEN 1 ELSE 0 END)              AS END_CNT
         , MAX(CASE WHEN UPPER(L.LOG_TYPE) = 'ERROR' THEN L.EVENT_DATE END)   AS ERROR_DT
         , MAX(CASE WHEN UPPER(L.LOG_TYPE) = 'ERROR' THEN NVL(L.SQL_ERR_MSG, L.LOG_MESSAGE) END) AS ERROR_MSG
         , LEAD(MIN(L.EVENT_DATE)) OVER (ORDER BY L.RUN_NO)                   AS NEXT_START_DT
         , LEAD(SUM(CASE WHEN L.LOG_TYPE = 'END' THEN 1 ELSE 0 END)) OVER (ORDER BY L.RUN_NO) AS NEXT_END_CNT
      FROM L
     WHERE L.RUN_NO > 0
     GROUP BY L.RUN_NO
)
, RT AS (   /* 볼 회차 : 끝나지 않은 회차, 없으면 5분 넘은 회차, 그것도 없으면 마지막 회차 순으로 3개 */
    SELECT IA.*
      FROM ( SELECT RUN.RUN_NO
                  , RUN.PLAN_ID
                  , RUN.START_DT
                  , NVL(RUN.END_DT, NVL(RUN.NEXT_START_DT, SYSDATE)) AS TO_DT
               FROM RUN
              ORDER BY CASE WHEN RUN.END_CNT = 0 THEN 1 WHEN (RUN.END_DT - RUN.START_DT) * 1440 > 5 THEN 2 ELSE 3 END
                     , RUN.RUN_NO DESC
           ) IA
     WHERE ROWNUM <= 3
)
, OBJ AS (
    SELECT O.OBJECT_ID
         , O.OBJECT_NAME
      FROM ALL_OBJECTS O
     WHERE O.OWNER       = 'SCM_MGR'
       AND O.OBJECT_NAME IN ('PR_SSP_ANL_SHIP_REQ_FG', 'PR_SCP_PLN_INTERFACE_PLAN', 'PR_SCP_ENG_CONTROL', 'PR_SCP_ENG_CONTROL_N', 'PR_SCP_ENG_CONTROL_OPTRUN', 'PKG_SCP0015')
       AND O.OBJECT_TYPE IN ('PROCEDURE', 'PACKAGE', 'PACKAGE BODY')
)
, Q AS (
    SELECT /*+ MATERIALIZE */
           S.INST_ID
         , S.SQL_ID
         , MAX(S.PROGRAM_ID)                                         AS PROGRAM_ID
         , MAX(S.PROGRAM_LINE#)                                      AS SRC_LINE
         , MAX(SUBSTR(S.SQL_TEXT, 1, 200))                           AS SQL_TEXT
         , MAX(CASE WHEN S.SQL_FULLTEXT LIKE 'DELETE%FROM GT_SSRF%'                        THEN '임시표 비우기'
                WHEN S.SQL_FULLTEXT LIKE 'INSERT%INTO GT_SSRF%'                        THEN '1. 선적계획, 페깅 뷰 → 임시표 적재'
                WHEN S.SQL_FULLTEXT LIKE 'DELETE%DM_PLN_SHIPMENT_REQ%FS.ATTRIBUTE6%'   THEN '3. 선적요청 삭제(주간 확정구간)'
                WHEN S.SQL_FULLTEXT LIKE 'DELETE%DM_PLN_SHIPMENT_REQ A%'               THEN '2. 선적요청 삭제(확정구간 이후)'
                WHEN S.SQL_FULLTEXT LIKE 'DELETE%DM_PLN_SHIPMENT_REQ R%'               THEN '5. 선적요청 SEMI 삭제'
                WHEN S.SQL_FULLTEXT LIKE 'INSERT%DM_PLN_SHIPMENT_REQ%AS_SITE_PLANT%'   THEN '6. 선적요청 SEMI 등록(AS 공장 → 공장)'
                WHEN S.SQL_FULLTEXT LIKE 'INSERT%DM_PLN_SHIPMENT_REQ%DM_PLN_MKT_FCST%' THEN '7. 선적요청 등록(AS 공장 → 판매, 수요 기준)'
                WHEN S.SQL_FULLTEXT LIKE 'INSERT%DM_PLN_SHIPMENT_REQ%'                 THEN '4. 선적요청 등록(임시표 기준)'
                WHEN S.SQL_FULLTEXT LIKE 'UPDATE%SCM_ADM_LOOKUP_MASTER_DETAIL%'        THEN '8. 실행 완료 표시(DM_ETC_SETTING)'
                WHEN S.SQL_FULLTEXT LIKE 'SELECT%SCP_PLAN_VERSION_V%'                  THEN '0. FN 계획 버전 조회'
           END) AS STEP
      FROM GV$SQL S
     WHERE S.PROGRAM_ID IN (SELECT O.OBJECT_ID
                              FROM ALL_OBJECTS O
                             WHERE O.OWNER       = 'SCM_MGR'
                               AND O.OBJECT_NAME = 'PR_SSP_ANL_SHIP_REQ_FG')
     GROUP BY S.INST_ID
            , S.SQL_ID
)
, A AS (
    SELECT /*+ MATERIALIZE */
           H.INSTANCE_NUMBER                    AS INST_ID
         , H.SESSION_ID
         , H.SESSION_SERIAL#
         , CAST(H.SAMPLE_TIME AS DATE) AS SAMPLE_DT
         , H.SQL_ID
         , H.SQL_PLAN_HASH_VALUE
         , H.SQL_PLAN_LINE_ID
         , H.SQL_PLAN_OPERATION || ' ' || H.SQL_PLAN_OPTIONS AS PLAN_OPERATION
         , DECODE(H.SESSION_STATE, 'ON CPU', 'CPU', H.EVENT) AS EVENT
         , H.BLOCKING_INST_ID
         , H.BLOCKING_SESSION
         , H.CURRENT_OBJ#
         , H.PLSQL_ENTRY_OBJECT_ID
      FROM DBA_HIST_ACTIVE_SESS_HISTORY H
     WHERE H.SAMPLE_TIME >= (SELECT CAST(MIN(RT.START_DT) AS TIMESTAMP) FROM RT)
       AND H.DBID         = (SELECT D.DBID FROM V$DATABASE D)
       AND H.SNAP_ID     >= (SELECT NVL(MIN(N.SNAP_ID), 0) FROM DBA_HIST_SNAPSHOT N WHERE N.END_INTERVAL_TIME >= SYSTIMESTAMP - NUMTODSINTERVAL((SELECT PRM.P_DAYS FROM PRM), 'DAY'))
       AND (   H.PLSQL_ENTRY_OBJECT_ID IN (SELECT OBJ.OBJECT_ID FROM OBJ)
            OR H.PLSQL_OBJECT_ID       IN (SELECT OBJ.OBJECT_ID FROM OBJ)
            OR H.SQL_ID                IN (SELECT Q.SQL_ID FROM Q))
)
, QS AS (
    SELECT Q.SQL_ID
         , MAX(Q.STEP)       AS STEP
         , MAX(Q.SRC_LINE)   AS SRC_LINE
         , MAX(Q.PROGRAM_ID) AS PROGRAM_ID
         , MAX(Q.SQL_TEXT)   AS SQL_TEXT
      FROM Q
     GROUP BY Q.SQL_ID
)
SELECT RT.RUN_NO
     , RT.PLAN_ID
     , TO_CHAR(RT.START_DT, 'YYYY-MM-DD HH24:MI:SS')                          AS RUN_START
     , A.INST_ID || ',' || A.SESSION_ID || ',' || A.SESSION_SERIAL#           AS SESSION_INFO
     , COUNT(*) * 10                                                        AS ACTIVE_SEC
     , TO_CHAR(MIN(A.SAMPLE_DT), 'MM-DD HH24:MI:SS')                          AS FIRST_SEEN
     , TO_CHAR(MAX(A.SAMPLE_DT), 'MM-DD HH24:MI:SS')                          AS LAST_SEEN
     , MAX(QS.STEP)                                                           AS STEP
     , MAX(QS.SRC_LINE)                                                       AS SRC_LINE
     , A.SQL_ID
     , A.SQL_PLAN_HASH_VALUE
     , A.SQL_PLAN_LINE_ID
     , A.PLAN_OPERATION
     , A.EVENT
     , (SELECT MAX(O.OBJECT_NAME) FROM ALL_OBJECTS O WHERE O.OBJECT_ID = A.CURRENT_OBJ#) AS WAIT_OBJECT
     , A.BLOCKING_INST_ID || ',' || A.BLOCKING_SESSION                        AS BLOCKER
     , (SELECT MAX(OBJ.OBJECT_NAME) FROM OBJ WHERE OBJ.OBJECT_ID = A.PLSQL_ENTRY_OBJECT_ID) AS ENTRY_OBJECT
     , MAX(QS.SQL_TEXT)                                                       AS SQL_TEXT
  FROM RT
  JOIN A
    ON A.SAMPLE_DT >= RT.START_DT
   AND A.SAMPLE_DT <= RT.TO_DT
  LEFT JOIN QS
    ON QS.SQL_ID    = A.SQL_ID
 GROUP BY RT.RUN_NO
        , RT.PLAN_ID
        , RT.START_DT
        , A.INST_ID
        , A.SESSION_ID
        , A.SESSION_SERIAL#
        , A.SQL_ID
        , A.SQL_PLAN_HASH_VALUE
        , A.SQL_PLAN_LINE_ID
        , A.PLAN_OPERATION
        , A.EVENT
        , A.CURRENT_OBJ#
        , A.BLOCKING_INST_ID
        , A.BLOCKING_SESSION
        , A.PLSQL_ENTRY_OBJECT_ID
 ORDER BY RT.RUN_NO DESC
        , COUNT(*) DESC
 FETCH FIRST 100 ROWS ONLY;
PROMPT
PROMPT ===== END [C7]

PROMPT
PROMPT ===== [C8] 대상 SP 의 SQL 별 누적 시간
-- ==============================================================================================================
-- [C8] 대상 SP 의 SQL 별 누적 시간
-- USERS_EXECUTING 이 1 이상이면 지금 실행 중인 SQL 임
-- GV$ 조회 권한 필요. ORA-00942, ORA-01031 이면 DBA 계정으로 실행
-- ==============================================================================================================
SELECT S.INST_ID
     , CASE WHEN S.SQL_FULLTEXT LIKE 'DELETE%FROM GT_SSRF%'                        THEN '임시표 비우기'
                WHEN S.SQL_FULLTEXT LIKE 'INSERT%INTO GT_SSRF%'                        THEN '1. 선적계획, 페깅 뷰 → 임시표 적재'
                WHEN S.SQL_FULLTEXT LIKE 'DELETE%DM_PLN_SHIPMENT_REQ%FS.ATTRIBUTE6%'   THEN '3. 선적요청 삭제(주간 확정구간)'
                WHEN S.SQL_FULLTEXT LIKE 'DELETE%DM_PLN_SHIPMENT_REQ A%'               THEN '2. 선적요청 삭제(확정구간 이후)'
                WHEN S.SQL_FULLTEXT LIKE 'DELETE%DM_PLN_SHIPMENT_REQ R%'               THEN '5. 선적요청 SEMI 삭제'
                WHEN S.SQL_FULLTEXT LIKE 'INSERT%DM_PLN_SHIPMENT_REQ%AS_SITE_PLANT%'   THEN '6. 선적요청 SEMI 등록(AS 공장 → 공장)'
                WHEN S.SQL_FULLTEXT LIKE 'INSERT%DM_PLN_SHIPMENT_REQ%DM_PLN_MKT_FCST%' THEN '7. 선적요청 등록(AS 공장 → 판매, 수요 기준)'
                WHEN S.SQL_FULLTEXT LIKE 'INSERT%DM_PLN_SHIPMENT_REQ%'                 THEN '4. 선적요청 등록(임시표 기준)'
                WHEN S.SQL_FULLTEXT LIKE 'UPDATE%SCM_ADM_LOOKUP_MASTER_DETAIL%'        THEN '8. 실행 완료 표시(DM_ETC_SETTING)'
                WHEN S.SQL_FULLTEXT LIKE 'SELECT%SCP_PLAN_VERSION_V%'                  THEN '0. FN 계획 버전 조회'
           END AS STEP
     , O.OBJECT_NAME
     , S.PROGRAM_LINE#                                       AS SRC_LINE
     , S.SQL_ID
     , S.CHILD_NUMBER
     , S.PLAN_HASH_VALUE
     , S.EXECUTIONS
     , S.USERS_EXECUTING
     , ROUND(S.ELAPSED_TIME / 1000000, 1)                    AS ELAPSED_SEC
     , ROUND(S.ELAPSED_TIME / 1000000 / GREATEST(S.EXECUTIONS, 1), 1) AS SEC_PER_EXEC
     , ROUND(S.CPU_TIME / 1000000, 1)                        AS CPU_SEC
     , ROUND(S.USER_IO_WAIT_TIME / 1000000, 1)               AS IO_SEC
     , ROUND(S.APPLICATION_WAIT_TIME / 1000000, 1)           AS LOCK_SEC
     , S.BUFFER_GETS
     , S.DISK_READS
     , S.ROWS_PROCESSED
     , S.LAST_ACTIVE_TIME
     , S.SQL_PLAN_BASELINE
     , S.SQL_PROFILE
     , SUBSTR(S.SQL_TEXT, 1, 300)                            AS SQL_TEXT
  FROM GV$SQL      S
     , ALL_OBJECTS O
 WHERE O.OWNER       = 'SCM_MGR'
   AND O.OBJECT_NAME IN ('PR_SSP_ANL_SHIP_REQ_FG', 'FN_GET_SSP_ETD_DATE', 'FN_GET_ANL_SHIP_FROZEN_DAY_CNT')
   AND O.OBJECT_TYPE IN ('PROCEDURE', 'FUNCTION')
   AND S.PROGRAM_ID  = O.OBJECT_ID
 ORDER BY S.ELAPSED_TIME DESC;
PROMPT
PROMPT ===== END [C8]

PROMPT
PROMPT ===== [C9] 실행 중이거나 가장 오래 걸린 SQL 2개의 실행계획
-- ==============================================================================================================
-- [C9] 실행 중이거나 가장 오래 걸린 SQL 2개의 실행계획
-- EST_ROWS 가 [C10] 실제 행 수와 크게 다르거나 SCP_MST_BOD 가 NESTED LOOPS 안쪽에 있는지 확인
-- GV$ 조회 권한 필요. ORA-00942, ORA-01031 이면 DBA 계정으로 실행
-- ==============================================================================================================
WITH TOPQ AS (
    SELECT IA.*
      FROM ( SELECT S.INST_ID
                  , S.SQL_ID
                  , S.CHILD_NUMBER
                  , S.PLAN_HASH_VALUE
                  , S.ELAPSED_TIME
               FROM GV$SQL      S
                  , ALL_OBJECTS O
              WHERE O.OWNER       = 'SCM_MGR'
                AND O.OBJECT_NAME = 'PR_SSP_ANL_SHIP_REQ_FG'
                AND O.OBJECT_TYPE = 'PROCEDURE'
                AND S.PROGRAM_ID  = O.OBJECT_ID
              ORDER BY S.USERS_EXECUTING DESC
                     , S.ELAPSED_TIME DESC
           ) IA
     WHERE ROWNUM <= 2
)
SELECT P.INST_ID
     , P.SQL_ID
     , P.CHILD_NUMBER
     , P.PLAN_HASH_VALUE
     , P.ID
     , LPAD(' ', P.DEPTH * 2) || P.OPERATION || ' ' || P.OPTIONS AS OPERATION
     , P.OBJECT_NAME
     , P.CARDINALITY                                         AS EST_ROWS
     , P.COST
     , SUBSTR(P.ACCESS_PREDICATES, 1, 500)                   AS ACCESS_PREDICATES
     , SUBSTR(P.FILTER_PREDICATES, 1, 500)                   AS FILTER_PREDICATES
  FROM GV$SQL_PLAN P
     , TOPQ
 WHERE P.INST_ID      = TOPQ.INST_ID
   AND P.SQL_ID       = TOPQ.SQL_ID
   AND P.CHILD_NUMBER = TOPQ.CHILD_NUMBER
 ORDER BY TOPQ.ELAPSED_TIME DESC
        , P.INST_ID
        , P.SQL_ID
        , P.CHILD_NUMBER
        , P.ID;
PROMPT
PROMPT ===== END [C9]

PROMPT
PROMPT ===== [C10] 사용 테이블 통계
-- ==============================================================================================================
-- [C10] 사용 테이블 통계
-- NOTE 에 통계 없음, 통계 오래됨이 있는지 확인
-- ==============================================================================================================
WITH T AS (
    SELECT 'SCM_MGR' AS OWNER
         , COLUMN_VALUE AS TABLE_NAME
      FROM TABLE(SYS.ODCIVARCHAR2LIST('DM_PLN_SHIPMENT_REQ', 'DM_PLN_MKT_FCST', 'DM_PLN_NET_DEMAND', 'DM_MST_VERSION', 'SCP_EGN_OTPT_SIPM_M', 'SCP_MST_BOD', 'SCP_MST_DISTRIBUTION_ROUTE'
                                    , 'SCM_MST_SITE', 'SCM_MST_PLAN', 'SCM_MST_PLAN_DETAIL', 'SCM_SYS_CALENDAR_M', 'SCM_ADM_LOOKUP_MASTER_DETAIL', 'GT_SSRF_SCP_ANL_SHIPMENT_PLAN_FG'))
     UNION
    SELECT S.TABLE_OWNER
         , S.TABLE_NAME
      FROM ALL_SYNONYMS S
     WHERE S.OWNER        = 'SCM_MGR'
       AND S.SYNONYM_NAME IN ('SCP_OPT_ENG_DEMAND_SN', 'SCP_OPT_ENG_PLAN_MASTER_SN')
)
SELECT T.OWNER
     , T.TABLE_NAME
     , ST.PARTITION_NAME
     , ST.NUM_ROWS
     , ST.BLOCKS
     , TO_CHAR(ST.LAST_ANALYZED, 'YYYY-MM-DD HH24:MI:SS')    AS LAST_ANALYZED
     , ST.STALE_STATS
     , ST.STATTYPE_LOCKED
     , M.INSERTS
     , M.UPDATES
     , M.DELETES
     , CASE WHEN ST.TABLE_NAME IS NULL     THEN '테이블 없음 또는 조회 권한 없음'
            WHEN ST.LAST_ANALYZED IS NULL  THEN '통계 없음'
            WHEN ST.STALE_STATS = 'YES'    THEN '통계 오래됨' END AS NOTE
  FROM T
  LEFT JOIN ALL_TAB_STATISTICS ST
    ON ST.OWNER          = T.OWNER
   AND ST.TABLE_NAME     = T.TABLE_NAME
   AND ST.OBJECT_TYPE    = 'TABLE'
  LEFT JOIN ALL_TAB_MODIFICATIONS M
    ON M.TABLE_OWNER     = T.OWNER
   AND M.TABLE_NAME      = T.TABLE_NAME
   AND M.PARTITION_NAME IS NULL
 ORDER BY T.OWNER
        , T.TABLE_NAME;
PROMPT
PROMPT ===== END [C10]

PROMPT
PROMPT ===== [C11] 클라우드 원문과 사내 원문 비교
-- ==============================================================================================================
-- [C11] 클라우드 원문과 사내 원문 비교
-- SAME_AS_CORP = N 이면 SRC_LINE 을 클라우드 원문 줄로 봄. CLOUD_LINES 가 비어 있으면 객체 없음
-- ==============================================================================================================
WITH CORP AS (
  SELECT 'PR_SSP_ANL_SHIP_REQ_FG' AS NAME, 'PROCEDURE' AS TYPE, 802 AS CORP_LINES, 1756847020984 AS CORP_HASH FROM DUAL
  UNION ALL SELECT 'PR_SCP_PLN_INTERFACE_PLAN' AS NAME, 'PROCEDURE' AS TYPE, 525 AS CORP_LINES, 1296871301240 AS CORP_HASH FROM DUAL
  UNION ALL SELECT 'PR_SCP_ENG_CONTROL' AS NAME, 'PROCEDURE' AS TYPE, 1337 AS CORP_LINES, 3148266306794 AS CORP_HASH FROM DUAL
  UNION ALL SELECT 'FN_GET_SSP_ETD_DATE' AS NAME, 'FUNCTION' AS TYPE, 107 AS CORP_LINES, 246470565379 AS CORP_HASH FROM DUAL
  UNION ALL SELECT 'FN_GET_ANL_SHIP_FROZEN_DAY_CNT' AS NAME, 'FUNCTION' AS TYPE, 64 AS CORP_LINES, 159260989726 AS CORP_HASH FROM DUAL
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
PROMPT ===== END [C11]

SELECT TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') AS END_DT FROM DUAL;
PROMPT
PROMPT ===== END BATCH_PR_SSP_ANL_SHIP_REQ_FG_20261214_1821
SPOOL OFF

-- ==============================================================================================================
-- BATCH_최근로그_PR_SCP_XLS_PSI_GLOBAL_외1_20261204_1838 일괄 실행
-- 실행 : SQL*Plus @파일 또는 SQL Developer F5. DBeaver 는 쿼리 파일 BATCH_최근로그_PR_SCP_XLS_PSI_GLOBAL_외1_20261204_1838.sql 을 씀
-- SQL*Plus 는 실행 전 NLS_LANG=KOREAN_KOREA.AL32UTF8 설정
-- 결과 : 실행 폴더의 BATCH_PR_SCP_XLS_PSI_GLOBAL_1_20261204_1838_RESULT.log 파일 1개를 회신. 다시 실행하면 같은 파일 뒤에 이어 씀
-- 멈춘 뒤 : 회신 정리(reply)가 결과 파일에서 끝난 블록을 읽어 BATCH_최근로그_PR_SCP_XLS_PSI_GLOBAL_외1_20261204_1838_일괄_이어서.sql 을 만듦. 그 파일은 끝난 블록을 건너뜀(DB 에 쓰지 않음)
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
SPOOL BATCH_PR_SCP_XLS_PSI_GLOBAL_1_20261204_1838_RESULT.log APPEND
PROMPT
PROMPT ===== START BATCH_PR_SCP_XLS_PSI_GLOBAL_1_20261204_1838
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
PROMPT ===== [G1] 최근 로그 전체(프로그램별 시각 순)
-- ==============================================================================================================
-- [G1] 최근 로그 전체(프로그램별 시각 순)
-- 확인 : 두 프로시저가 최근 P_HOURS 시간 안에 남긴 로그 줄 전부. STEP_SEC = 같은 프로그램 바로 앞 줄과의 간격(초)
-- START 줄 DESCRIPTION 에 단계 이름, END 줄 DESCRIPTION 에 [사업부][계획::종류::순번][분:초], ERROR 줄 SQL_ERR_MSG 에 오류
-- ==============================================================================================================
WITH PRM AS (SELECT 1 AS P_HOURS FROM DUAL)   /* 조회 시간(시간 단위). 이 줄의 값만 바꿔 실행 */
SELECT L.PROGRAM_NAME
     , L.EVENT_DATE
     , L.LOG_TYPE
     , L.LOG_COUNT
     , ROUND((L.EVENT_DATE - LAG(L.EVENT_DATE) OVER (PARTITION BY L.PROGRAM_NAME ORDER BY L.EVENT_DATE, L.LOG_COUNT)) * 86400) AS STEP_SEC
     , SUBSTR(L.DESCRIPTION, 1, 150) AS DESCRIPTION
     , SUBSTR(L.LOG_MESSAGE, 1, 100) AS LOG_MESSAGE
     , SUBSTR(L.SQL_ERR_MSG, 1, 200) AS SQL_ERR_MSG
     , L.CREATED_BY
  FROM SCM_SYS_LOG_BATCH L
     , PRM
 WHERE L.PROGRAM_NAME IN ('PR_SCP_XLS_PSI_GLOBAL', 'PR_SCP_XLS_PSI_GLOBAL_SMALL')
   AND L.EVENT_DATE >= SYSDATE - PRM.P_HOURS / 24
 ORDER BY L.PROGRAM_NAME
        , L.EVENT_DATE
        , L.LOG_COUNT;
PROMPT
PROMPT ===== END [G1]

PROMPT
PROMPT ===== [G2] 끝난 회차(END, ERROR 줄)
-- ==============================================================================================================
-- [G2] 끝난 회차(END, ERROR 줄)
-- 확인 : 회차가 끝날 때 남는 END, ERROR 줄. END 줄 DESCRIPTION = [사업부::주기][계획::종류::순번][분:초], 마지막 [분:초] 가 프로시저가 잰 소요
-- FIRST_LOG_AFTER_PREV = 같은 프로그램 앞 END, ERROR 다음 첫 로그 시각(조회 시간 안). 끝 기록 없이 끊긴 회차가 있으면 그 회차까지 합쳐 보임
-- ==============================================================================================================
WITH PRM AS (SELECT 1 AS P_HOURS FROM DUAL)   /* 조회 시간(시간 단위). 이 줄의 값만 바꿔 실행 */
, L AS (
SELECT L.PROGRAM_NAME
     , L.EVENT_DATE
     , L.LOG_TYPE
     , L.LOG_COUNT
     , L.DESCRIPTION
     , L.SQL_ERR_MSG
     , SUM(CASE WHEN L.LOG_TYPE IN ('END', 'ERROR') THEN 1 ELSE 0 END) OVER (PARTITION BY L.PROGRAM_NAME ORDER BY L.EVENT_DATE, DECODE(L.LOG_TYPE, 'START', 1, 'END', 8, 'ERROR', 9, 5), L.LOG_COUNT ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING) AS GRP
  FROM SCM_SYS_LOG_BATCH L
     , PRM
 WHERE L.PROGRAM_NAME IN ('PR_SCP_XLS_PSI_GLOBAL', 'PR_SCP_XLS_PSI_GLOBAL_SMALL')
   AND L.EVENT_DATE >= SYSDATE - PRM.P_HOURS / 24
)
SELECT E.PROGRAM_NAME
     , (SELECT MIN(F.EVENT_DATE) FROM L F WHERE F.PROGRAM_NAME = E.PROGRAM_NAME AND NVL(F.GRP, 0) = NVL(E.GRP, 0)) AS FIRST_LOG_AFTER_PREV
     , E.EVENT_DATE AS END_DATE
     , E.LOG_TYPE AS END_TYPE
     , SUBSTR(E.DESCRIPTION, 1, 150) AS DESCRIPTION
     , SUBSTR(E.SQL_ERR_MSG, 1, 200) AS SQL_ERR_MSG
  FROM L E
 WHERE E.LOG_TYPE IN ('END', 'ERROR')
 ORDER BY E.PROGRAM_NAME
        , E.EVENT_DATE;
PROMPT
PROMPT ===== END [G2]

PROMPT
PROMPT ===== [G3] 지금 실행 중으로 보이는 회차(마지막 줄이 END, ERROR 아님)
-- ==============================================================================================================
-- [G3] 지금 실행 중으로 보이는 회차(마지막 줄이 END, ERROR 아님)
-- 확인 : 프로그램별 마지막 로그가 END, ERROR 가 아니면 실행 중이거나 끝 기록 없이 끊긴 회차. LAST_GAP_MIN = 마지막 로그 뒤 지난 분
-- 0행이면 조회 시간 안 두 프로그램 모두 마지막 줄이 END, ERROR
-- ==============================================================================================================
WITH PRM AS (SELECT 1 AS P_HOURS FROM DUAL)   /* 조회 시간(시간 단위). 이 줄의 값만 바꿔 실행 */
, L AS (
SELECT L.PROGRAM_NAME
     , L.EVENT_DATE
     , L.LOG_TYPE
     , L.DESCRIPTION
     , ROW_NUMBER() OVER (PARTITION BY L.PROGRAM_NAME ORDER BY L.EVENT_DATE DESC, L.LOG_COUNT DESC) AS RN
  FROM SCM_SYS_LOG_BATCH L
     , PRM
 WHERE L.PROGRAM_NAME IN ('PR_SCP_XLS_PSI_GLOBAL', 'PR_SCP_XLS_PSI_GLOBAL_SMALL')
   AND L.EVENT_DATE >= SYSDATE - PRM.P_HOURS / 24
)
SELECT L.PROGRAM_NAME
     , L.EVENT_DATE AS LAST_LOG_DATE
     , L.LOG_TYPE
     , SUBSTR(L.DESCRIPTION, 1, 150) AS LAST_DESCRIPTION
     , ROUND((SYSDATE - L.EVENT_DATE) * 1440, 1) AS LAST_GAP_MIN
  FROM L
 WHERE L.RN = 1
   AND L.LOG_TYPE NOT IN ('END', 'ERROR', 'TXN')
 ORDER BY L.PROGRAM_NAME;
PROMPT
PROMPT ===== END [G3]

SELECT TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') AS END_DT FROM DUAL;
PROMPT
PROMPT ===== END BATCH_PR_SCP_XLS_PSI_GLOBAL_1_20261204_1838
SPOOL OFF

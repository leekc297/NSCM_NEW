-- ==============================================================================================================
-- BATCH_상세점검3_PR_SCP_XLS_PSI_GLOBAL_20261204_1636 일괄 실행
-- 실행 : SQL*Plus @파일 또는 SQL Developer F5. DBeaver 는 쿼리 파일 BATCH_상세점검3_PR_SCP_XLS_PSI_GLOBAL_20261204_1636.sql 을 씀
-- SQL*Plus 는 실행 전 NLS_LANG=KOREAN_KOREA.AL32UTF8 설정
-- 결과 : 실행 폴더의 BATCH_3_PR_SCP_XLS_PSI_GLOBAL_20261204_1636_RESULT.log 파일 1개를 회신. 다시 실행하면 같은 파일 뒤에 이어 씀
-- 멈춘 뒤 : 회신 정리(reply)가 결과 파일에서 끝난 블록을 읽어 BATCH_상세점검3_PR_SCP_XLS_PSI_GLOBAL_20261204_1636_일괄_이어서.sql 을 만듦. 그 파일은 끝난 블록을 건너뜀(DB 에 쓰지 않음)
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
SPOOL BATCH_3_PR_SCP_XLS_PSI_GLOBAL_20261204_1636_RESULT.log APPEND
PROMPT
PROMPT ===== START BATCH_3_PR_SCP_XLS_PSI_GLOBAL_20261204_1636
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
PROMPT ===== [F1] 색인 열 순서(근무 달력, 생산 계획, TACT, 달력)
-- ==============================================================================================================
-- [F1] 색인 열 순서(근무 달력, 생산 계획, TACT, 달력)
-- 확인 : IDX01_SCM_WORK_CALENDAR_M 4번째 열이 FACTORY_ID 인지(사내 = DIVISION_ID, PLANT_ID, OPERATION_ID, FACTORY_ID, LINE_ID, WORK_DATE ...)
-- 사내 2026-12-04 16:29 조회값과 대조
-- ==============================================================================================================
SELECT I.TABLE_OWNER
     , I.TABLE_NAME
     , I.INDEX_NAME
     , I.UNIQUENESS
     , I.VISIBILITY
     , I.STATUS
     , LISTAGG(C.COLUMN_NAME, ', ') WITHIN GROUP (ORDER BY C.COLUMN_POSITION) AS COLS
  FROM ALL_INDEXES I
  JOIN ALL_IND_COLUMNS C
    ON C.INDEX_OWNER = I.OWNER
   AND C.INDEX_NAME  = I.INDEX_NAME
 WHERE I.TABLE_NAME IN ('SCM_WORK_CALENDAR_M', 'SCP_ANL_PRODUCTION_PLAN', 'SCP_ANL_TACT_TIME', 'SCM_SYS_CALENDAR_M')
 GROUP BY I.TABLE_OWNER, I.TABLE_NAME, I.INDEX_NAME, I.UNIQUENESS, I.VISIBILITY, I.STATUS
 ORDER BY I.TABLE_NAME, I.INDEX_NAME;
PROMPT
PROMPT ===== END [F1]

PROMPT
PROMPT ===== [F2] 테이블, 임시 테이블 통계
-- ==============================================================================================================
-- [F2] 테이블, 임시 테이블 통계
-- 확인 : 원천 테이블 행 수, 통계 일자. 임시 테이블(GT_)은 통계 유무(NUM_ROWS 가 비면 통계 없음)
-- ==============================================================================================================
SELECT T.OWNER
     , T.TABLE_NAME
     , T.NUM_ROWS
     , T.BLOCKS
     , TO_CHAR(T.LAST_ANALYZED, 'YYYY-MM-DD HH24:MI') AS LAST_ANALYZED
     , T.TEMPORARY
     , T.DURATION
     , (SELECT MAX(S.STALE_STATS) FROM ALL_TAB_STATISTICS S WHERE S.OWNER = T.OWNER AND S.TABLE_NAME = T.TABLE_NAME AND S.PARTITION_NAME IS NULL) AS STALE
  FROM ALL_TABLES T
 WHERE T.TABLE_NAME IN ('SCM_WORK_CALENDAR_M', 'SCP_ANL_PRODUCTION_PLAN', 'SCP_ANL_TACT_TIME', 'SCM_SYS_CALENDAR_M', 'GT_XGLB_PSI_GLOBAL_AUTO', 'GT_XGLB_LINE_WORKTIME', 'GT_XGLB_MEASURE')
 ORDER BY T.TABLE_NAME, T.OWNER;
PROMPT
PROMPT ===== END [F2]

PROMPT
PROMPT ===== [F3] 12-03 16 ~ 21시 AWR 스냅샷
-- ==============================================================================================================
-- [F3] 12-03 16 ~ 21시 AWR 스냅샷
-- 확인 : 18시 ~ 19시 구간 스냅샷이 있는지. 없으면 그 구간 SQL 통계는 남지 않음
-- ==============================================================================================================
SELECT S.INSTANCE_NUMBER
     , S.SNAP_ID
     , TO_CHAR(S.BEGIN_INTERVAL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS BEGIN_TIME
     , TO_CHAR(S.END_INTERVAL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS END_TIME
     , S.SNAP_LEVEL
     , S.ERROR_COUNT
  FROM DBA_HIST_SNAPSHOT S
 WHERE S.SNAP_ID IN (SELECT S.SNAP_ID
            FROM DBA_HIST_SNAPSHOT S
           WHERE S.DBID = (SELECT D.DBID FROM V$DATABASE D)
             AND S.BEGIN_INTERVAL_TIME >= TIMESTAMP '2026-12-03 16:00:00'
             AND S.BEGIN_INTERVAL_TIME <  TIMESTAMP '2026-12-03 21:00:00')
 ORDER BY S.SNAP_ID, S.INSTANCE_NUMBER;
PROMPT
PROMPT ===== END [F3]

PROMPT
PROMPT ===== [F4] 4727줄 SQL(2s1j3ta543knr) 12-03 16 ~ 21시 구간 통계
-- ==============================================================================================================
-- [F4] 4727줄 SQL(2s1j3ta543knr) 12-03 16 ~ 21시 구간 통계
-- 확인 : 12-03 17:27 회차(77.1분)의 18시 구간 행. 2차 [E3] 에는 17시 구간 1,705.5초만 나옴
-- 같은 시간대에 5095줄 MERGE(f393dndwd108b), PR_SCP_XLS_PSI_GLOBAL_S 143줄(2acuwp4jnc43c)도 함께 봄
-- ==============================================================================================================
SELECT Q.SQL_ID
     , Q.PLAN_HASH_VALUE
     , Q.INSTANCE_NUMBER
     , TO_CHAR(S.BEGIN_INTERVAL_TIME, 'YYYY-MM-DD HH24:MI') AS BEGIN_TIME
     , TO_CHAR(S.END_INTERVAL_TIME, 'YYYY-MM-DD HH24:MI') AS END_TIME
     , Q.EXECUTIONS_DELTA
     , ROUND(Q.ELAPSED_TIME_DELTA / 1e6, 1) AS ELAPSED_SEC
     , ROUND(Q.CPU_TIME_DELTA / 1e6, 1) AS CPU_SEC
     , Q.BUFFER_GETS_DELTA
     , Q.DISK_READS_DELTA
     , Q.ROWS_PROCESSED_DELTA
  FROM DBA_HIST_SQLSTAT Q
  JOIN DBA_HIST_SNAPSHOT S
    ON S.DBID            = Q.DBID
   AND S.SNAP_ID         = Q.SNAP_ID
   AND S.INSTANCE_NUMBER = Q.INSTANCE_NUMBER
 WHERE Q.DBID = (SELECT D.DBID FROM V$DATABASE D)
   AND Q.SNAP_ID IN (SELECT S.SNAP_ID
            FROM DBA_HIST_SNAPSHOT S
           WHERE S.DBID = (SELECT D.DBID FROM V$DATABASE D)
             AND S.BEGIN_INTERVAL_TIME >= TIMESTAMP '2026-12-03 16:00:00'
             AND S.BEGIN_INTERVAL_TIME <  TIMESTAMP '2026-12-03 21:00:00')
   AND Q.SQL_ID IN ('2s1j3ta543knr', 'f393dndwd108b', '2acuwp4jnc43c')
 ORDER BY Q.SQL_ID, S.BEGIN_INTERVAL_TIME, Q.INSTANCE_NUMBER;
PROMPT
PROMPT ===== END [F4]

PROMPT
PROMPT ===== [F5] 옵티마이저 설정
-- ==============================================================================================================
-- [F5] 옵티마이저 설정
-- 확인 : 동적 표본(optimizer_dynamic_sampling), 적응 계획(optimizer_adaptive_plans), 통계 없는 임시 테이블 추정에 영향 주는 값
-- ==============================================================================================================
SELECT P.INST_ID
     , P.NAME
     , P.VALUE
     , P.ISDEFAULT
  FROM GV$PARAMETER P
 WHERE P.NAME IN ('optimizer_dynamic_sampling', 'optimizer_adaptive_plans', 'optimizer_adaptive_statistics', 'optimizer_features_enable', 'optimizer_mode', 'cpu_count', 'pga_aggregate_target', '_optimizer_use_feedback')
 ORDER BY P.NAME, P.INST_ID;
PROMPT
PROMPT ===== END [F5]

SELECT TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') AS END_DT FROM DUAL;
PROMPT
PROMPT ===== END BATCH_3_PR_SCP_XLS_PSI_GLOBAL_20261204_1636
SPOOL OFF

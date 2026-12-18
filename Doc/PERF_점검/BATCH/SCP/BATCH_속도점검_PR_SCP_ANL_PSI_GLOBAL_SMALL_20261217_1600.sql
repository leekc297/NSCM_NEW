-- ==============================================================================================================
-- BATCHJOB 속도 점검 쿼리 · Oracle(클라우드) · 조회만 수행
-- 대상 : PR_SCP_ANL_PSI_GLOBAL_SMALL (PR_SCP_ANL_CREATE_DATA 하위, 12-16 61분 회차에서 455초)
-- 실행 : DBeaver 에서 쿼리 하나씩(Ctrl+Enter) 또는 SQL Developer F5
-- [S3] 은 DBA_HIST 권한 + Diagnostics Pack, [S2] [S4] 는 V$ 권한 필요. ORA-00942 면 그 쿼리만 건너뛰고 나머지 결과 회신
-- SCM_SYS_LOG_BATCH 는 인덱스가 없음. [S1] [S3] 은 전체 읽기
-- ==============================================================================================================

-- ==============================================================================================================
-- [S0] 현재 스키마 고정(파일 첫 쿼리)
-- ==============================================================================================================
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;

-- ==============================================================================================================
-- [S1] PR_SCP_ANL_PSI_GLOBAL_SMALL 호출별 소요(최근 7일, 사업부 무관)
-- 확인 : CALL_SEC = START → END 또는 ERROR 초. LOG_DESC 에 [사업부::주기][계획::유형::회차][소요] 가 남음
-- ==============================================================================================================
WITH W AS (
SELECT L.EVENT_DATE
     , L.LOG_TYPE
     , L.LOG_MESSAGE
     , NVL(SUM(CASE WHEN L.LOG_TYPE IN ('END', 'ERROR') THEN 1 ELSE 0 END)
               OVER (ORDER BY L.EVENT_DATE, DECODE(L.LOG_TYPE, 'START', 1, 'TXN', 2, 'ERROR', 3, 'END', 4)
                     ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING), 0) AS SEG
  FROM SCM_SYS_LOG_BATCH L
 WHERE L.PROGRAM_NAME = 'PR_SCP_ANL_PSI_GLOBAL_SMALL'
   AND L.EVENT_DATE  >= TRUNC(SYSDATE) - 7
)
SELECT TO_CHAR(MIN(W.EVENT_DATE), 'YYYY-MM-DD HH24:MI:SS') AS CALL_START
     , TO_CHAR(MAX(CASE WHEN W.LOG_TYPE IN ('END', 'ERROR') THEN W.EVENT_DATE END), 'YYYY-MM-DD HH24:MI:SS') AS CALL_END
     , ROUND((MAX(CASE WHEN W.LOG_TYPE IN ('END', 'ERROR') THEN W.EVENT_DATE END) - MIN(W.EVENT_DATE)) * 86400) AS CALL_SEC
     , MAX(CASE WHEN W.LOG_TYPE IN ('END', 'ERROR') THEN W.LOG_TYPE END) AS END_TYPE
     , SUBSTR(MAX(W.LOG_MESSAGE) KEEP (DENSE_RANK LAST ORDER BY W.EVENT_DATE), 1, 200) AS LAST_MESSAGE
  FROM W
 GROUP BY W.SEG
 ORDER BY MIN(W.EVENT_DATE) DESC;

-- ==============================================================================================================
-- [S2] PR_SCP_ANL_PSI_GLOBAL_SMALL 문장별 누적 소요(공유 풀 V$SQL)
-- 확인 : SRC_LINE = 프로시저 줄 번호. ELA_SEC 큰 순. IO_SEC 가 크면 디스크 읽기, CPU_SEC 가 크면 연산
-- 공유 풀에서 밀려난 문장은 나오지 않음. 0행이면 [S3] 결과로 판단
-- ==============================================================================================================
SELECT Q.PROGRAM_LINE#                                    AS SRC_LINE
     , Q.SQL_ID
     , COUNT(*)                                           AS CHILD_CNT
     , SUM(Q.EXECUTIONS)                                  AS EXEC_CNT
     , ROUND(SUM(Q.ELAPSED_TIME)       / 1e6, 1)          AS ELA_SEC
     , ROUND(SUM(Q.CPU_TIME)           / 1e6, 1)          AS CPU_SEC
     , ROUND(SUM(Q.USER_IO_WAIT_TIME)  / 1e6, 1)          AS IO_SEC
     , ROUND(SUM(Q.CONCURRENCY_WAIT_TIME + Q.APPLICATION_WAIT_TIME + Q.CLUSTER_WAIT_TIME) / 1e6, 1) AS OTHER_WAIT_SEC
     , ROUND(SUM(Q.ELAPSED_TIME) / NULLIF(SUM(Q.EXECUTIONS), 0) / 1e6, 1) AS SEC_PER_EXEC
     , SUM(Q.BUFFER_GETS)                                 AS GETS
     , SUM(Q.DISK_READS)                                  AS DISK_READS
     , SUM(Q.ROWS_PROCESSED)                              AS ROWS_CNT
     , MAX(Q.PLAN_HASH_VALUE)                             AS PLAN_HASH
     , TO_CHAR(MAX(Q.LAST_ACTIVE_TIME), 'YYYY-MM-DD HH24:MI:SS') AS LAST_ACTIVE
     , MAX(SUBSTR(Q.SQL_TEXT, 1, 120))                    AS SQL_TEXT
  FROM GV$SQL Q
 WHERE Q.PROGRAM_ID IN (SELECT O.OBJECT_ID
                          FROM ALL_OBJECTS O
                         WHERE O.OWNER       = 'SCM_MGR'
                           AND O.OBJECT_NAME = 'PR_SCP_ANL_PSI_GLOBAL_SMALL'
                           AND O.OBJECT_TYPE = 'PROCEDURE')
 GROUP BY Q.PROGRAM_LINE#
        , Q.SQL_ID
 ORDER BY ELA_SEC DESC
 FETCH FIRST 40 ROWS ONLY;

-- ==============================================================================================================
-- [S3] 61분 회차의 PR_SCP_ANL_PSI_GLOBAL_SMALL 구간 SQL 별 소요와 대기(AWR ASH, 10초 표본)
-- 확인 : EST_SEC = 표본 수 × 10초. SQL_ID 는 [S2] 의 SRC_LINE 과 맞춰 봄
-- 구간 = P_RUN_START 뒤 첫 PR_SCP_ANL_PSI_GLOBAL_SMALL START → 다음 END 또는 ERROR
-- ==============================================================================================================
WITH PRM AS (SELECT '2026-12-16 20:20:15' AS P_RUN_START FROM DUAL)   /* PR_SCP_ANL_CREATE_DATA 회차 시작 시각. 다른 회차는 이 값만 바꿈 */
, LG AS (
SELECT L.EVENT_DATE
     , L.LOG_TYPE
     , LEAD(L.EVENT_DATE) OVER (ORDER BY L.EVENT_DATE, DECODE(L.LOG_TYPE, 'START', 1, 'TXN', 2, 'ERROR', 3, 'END', 4)) AS NEXT_DATE
  FROM SCM_SYS_LOG_BATCH L
     , PRM
 WHERE L.PROGRAM_NAME = 'PR_SCP_ANL_PSI_GLOBAL_SMALL'
   AND L.LOG_TYPE IN ('START', 'END', 'ERROR')
   AND L.EVENT_DATE >= TO_DATE(PRM.P_RUN_START, 'YYYY-MM-DD HH24:MI:SS')
   AND L.EVENT_DATE <  TO_DATE(PRM.P_RUN_START, 'YYYY-MM-DD HH24:MI:SS') + 1
)
, CALL1 AS (
SELECT /*+ MATERIALIZE */ C.CALL_START
     , C.CALL_END
  FROM (
        SELECT LG.EVENT_DATE                 AS CALL_START
             , NVL(LG.NEXT_DATE, SYSDATE)    AS CALL_END
          FROM LG
         WHERE LG.LOG_TYPE = 'START'
         ORDER BY LG.EVENT_DATE
       ) C
 WHERE ROWNUM = 1
)
, ENT AS (
SELECT /*+ MATERIALIZE */ O.OBJECT_ID
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR'
   AND O.OBJECT_TYPE IN ('PROCEDURE', 'FUNCTION', 'PACKAGE')
   AND (O.OBJECT_NAME IN ('PR_SCP_ANL_CREATE_DATA', 'PR_SCP_ANL_PSI_GLOBAL_SMALL')
        OR O.OBJECT_NAME IN (SELECT D.NAME
                               FROM ALL_DEPENDENCIES D
                              WHERE D.OWNER = 'SCM_MGR'
                                AND D.REFERENCED_OWNER = 'SCM_MGR'
                                AND D.REFERENCED_NAME = 'PR_SCP_ANL_CREATE_DATA'))
)
, AH AS (
SELECT /*+ MATERIALIZE */ A.SQL_ID
     , A.SQL_PLAN_HASH_VALUE
     , A.EVENT
     , A.SAMPLE_TIME
     , A.CURRENT_OBJ#
  FROM DBA_HIST_ACTIVE_SESS_HISTORY A
     , CALL1
 WHERE A.SAMPLE_TIME BETWEEN CAST(CALL1.CALL_START AS TIMESTAMP) AND CAST(CALL1.CALL_END AS TIMESTAMP)
   AND A.PLSQL_ENTRY_OBJECT_ID IN (SELECT ENT.OBJECT_ID FROM ENT)
)
, AGG AS (
SELECT /*+ MATERIALIZE */ AH.SQL_ID
     , COUNT(*)                                                         AS SAMPLE_CNT
     , SUM(CASE WHEN AH.EVENT IS NULL THEN 1 ELSE 0 END)                AS CPU_CNT
     , STATS_MODE(NVL(AH.EVENT, 'ON CPU'))                              AS TOP_EVENT
     , STATS_MODE(AH.SQL_PLAN_HASH_VALUE)                               AS PLAN_HASH
     , STATS_MODE(AH.CURRENT_OBJ#)                                      AS TOP_OBJ#
     , MIN(AH.SAMPLE_TIME)                                              AS FIRST_SAMPLE
     , MAX(AH.SAMPLE_TIME)                                              AS LAST_SAMPLE
  FROM AH
 GROUP BY AH.SQL_ID
)
SELECT (SELECT TO_CHAR(CALL1.CALL_START, 'HH24:MI:SS') || ' ~ ' || TO_CHAR(CALL1.CALL_END, 'HH24:MI:SS')
             || ' (' || ROUND((CALL1.CALL_END - CALL1.CALL_START) * 86400) || '초)' FROM CALL1) AS CALL_WINDOW
     , AGG.SQL_ID
     , AGG.SAMPLE_CNT
     , AGG.SAMPLE_CNT * 10                                              AS EST_SEC
     , AGG.CPU_CNT
     , AGG.TOP_EVENT
     , AGG.PLAN_HASH
     , (SELECT MAX(O.OWNER || '.' || O.OBJECT_NAME) FROM ALL_OBJECTS O WHERE O.OBJECT_ID = AGG.TOP_OBJ#) AS TOP_OBJECT
     , TO_CHAR(AGG.FIRST_SAMPLE, 'HH24:MI:SS')                          AS FIRST_SAMPLE
     , TO_CHAR(AGG.LAST_SAMPLE, 'HH24:MI:SS')                           AS LAST_SAMPLE
     , (SELECT DBMS_LOB.SUBSTR(T.SQL_TEXT, 120, 1) FROM DBA_HIST_SQLTEXT T WHERE T.SQL_ID = AGG.SQL_ID AND ROWNUM = 1) AS SQL_TEXT
  FROM AGG
 ORDER BY AGG.SAMPLE_CNT DESC
 FETCH FIRST 30 ROWS ONLY;

-- ==============================================================================================================
-- [S4] 개선 문장이 쓰는 표, 색인 확인(사전 정보만)
-- 확인 : SCM_MST_BOM_SN 동의어 대상, SCM_MODEL_COMP_TEMP 행 수와 블록, (DIVISION_ID, PARENT_ITEM_ID) 로 시작하는 색인 존재
-- ==============================================================================================================
SELECT 'SYNONYM' AS KIND
     , S.OWNER || '.' || S.SYNONYM_NAME || ' -> ' || S.TABLE_OWNER || '.' || S.TABLE_NAME AS INFO
  FROM ALL_SYNONYMS S
 WHERE S.SYNONYM_NAME = 'SCM_MST_BOM_SN'
UNION ALL
SELECT 'TABLE'
     , T.OWNER || '.' || T.TABLE_NAME || ' NUM_ROWS ' || T.NUM_ROWS || ' BLOCKS ' || T.BLOCKS || ' ANALYZED ' || TO_CHAR(T.LAST_ANALYZED, 'YYYY-MM-DD HH24:MI')
  FROM ALL_TABLES T
 WHERE T.TABLE_NAME IN ('SCM_MODEL_COMP_TEMP', 'SCP_MST_FINAL_ITEM')
UNION ALL
SELECT 'INDEX'
     , I.OWNER || '.' || I.INDEX_NAME || ' (' || (SELECT LISTAGG(C.COLUMN_NAME, ',') WITHIN GROUP (ORDER BY C.COLUMN_POSITION)
                                                     FROM ALL_IND_COLUMNS C
                                                    WHERE C.INDEX_OWNER = I.OWNER
                                                      AND C.INDEX_NAME  = I.INDEX_NAME) || ') ' || I.STATUS
  FROM ALL_INDEXES I
 WHERE I.TABLE_NAME = 'SCM_MODEL_COMP_TEMP';

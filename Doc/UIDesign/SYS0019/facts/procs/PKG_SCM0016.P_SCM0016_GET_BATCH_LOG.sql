PROCEDURE P_SCM0016_GET_BATCH_LOG(
    P_RUN_STATUS IN VARCHAR2, P_USER_ID IN VARCHAR2, P_MENU_ID IN VARCHAR2,
    O_RC1 OUT SYS_REFCURSOR, O_RESULT_CURSOR OUT SYS_REFCURSOR) IS
    V_ERR VARCHAR2(4000);
  BEGIN
    OPEN O_RC1 FOR
--      SELECT J.JOB_NAME                                        AS JOB_ID,
--             J.JOB_NAME                                        AS JOB_NAME,
--             J.COMMENTS                                        AS JOB_DESCRIPTION,
--             '0'                                               AS STEP_ID,
--             NVL(J.PROGRAM_NAME, J.JOB_NAME)                   AS STEP_NAME,
--             J.SCHEDULE_NAME                                   AS SCHEDULE_UID,
--             NVL(J.SCHEDULE_NAME, J.REPEAT_INTERVAL)           AS SCHEDULE_NAME,
--             TO_CHAR(J.LAST_START_DATE, 'YYYY-MM-DD HH24:MI:SS') AS RUN_DATE,
--             F_STATUS_CD(R.LAST_STATUS)                        AS RUN_STATUS,
--             F_STATUS_NM(F_STATUS_CD(R.LAST_STATUS))           AS RUN_STATUS_NAME,
--             F_FMT_DUR(J.LAST_RUN_DURATION)                    AS RUN_DURATION,
--             R.LAST_MSG                                        AS RUN_STATUS_MESSAGE,
--             COALESCE(TO_CHAR(J.NEXT_RUN_DATE, 'YYYY-MM-DD HH24:MI:SS'),
--                      F_NEXT_RUN(J.REPEAT_INTERVAL, J.START_DATE)) AS NEXT_RUN_DATE
--        FROM ALL_SCHEDULER_JOBS J
--        LEFT JOIN (
--               SELECT OWNER, JOB_NAME,
--                      MAX(STATUS) KEEP (DENSE_RANK LAST ORDER BY LOG_DATE)                    AS LAST_STATUS,
--                      MAX(NVL(ERRORS, ADDITIONAL_INFO)) KEEP (DENSE_RANK LAST ORDER BY LOG_DATE) AS LAST_MSG
--                 FROM ALL_SCHEDULER_JOB_RUN_DETAILS
--                GROUP BY OWNER, JOB_NAME
--             ) R
--          ON R.OWNER = J.OWNER AND R.JOB_NAME = J.JOB_NAME
--       WHERE J.OWNER = SYS_CONTEXT('USERENV', 'CURRENT_SCHEMA')
--         AND J.SCHEDULE_TYPE IS NOT NULL
--         AND ( P_RUN_STATUS IS NULL
--            OR INSTR(',' || P_RUN_STATUS || ',', ',ALL,') > 0
--            OR INSTR(',' || P_RUN_STATUS || ',', ',' || F_STATUS_CD(R.LAST_STATUS) || ',') > 0 )
--       ORDER BY J.JOB_NAME;
      SELECT A.JOB_NAME                                        AS JOB_ID
           , A.JOB_NAME                                        AS JOB_NAME
           , A.COMMENTS                                        AS JOB_DESCRIPTION
           , '0'                                               AS STEP_ID
           , NVL(A.PROGRAM_NAME, A.JOB_NAME)                   AS STEP_NAME
           , A.SCHEDULE_NAME                                   AS SCHEDULE_UID
           , NVL(A.SCHEDULE_NAME, A.REPEAT_INTERVAL)           AS SCHEDULE_NAME
           , TO_CHAR(COALESCE(IA.LAST_RUN_DATE, A.LAST_START_DATE) AT TIME ZONE 'Asia/Seoul'
                    , 'YYYY-MM-DD HH24:MI:SS')                 AS RUN_DATE
           , F_STATUS_CD(IA.LAST_STATUS)                       AS RUN_STATUS
           , F_STATUS_NM(F_STATUS_CD(IA.LAST_STATUS))          AS RUN_STATUS_NAME
           , F_FMT_DUR(NVL(IA.LAST_DURATION, A.LAST_RUN_DURATION)) AS RUN_DURATION
           , IA.LAST_MSG                                       AS RUN_STATUS_MESSAGE
           , COALESCE(TO_CHAR(A.NEXT_RUN_DATE AT TIME ZONE 'Asia/Seoul', 'YYYY-MM-DD HH24:MI:SS')
                    , F_NEXT_RUN(A.REPEAT_INTERVAL, A.START_DATE)) AS NEXT_RUN_DATE
        FROM ALL_SCHEDULER_JOBS A
           , ( SELECT OWNER
                    , JOB_NAME
                    , MAX(STATUS) KEEP (DENSE_RANK LAST ORDER BY LOG_DATE) AS LAST_STATUS
                    , MAX(NVL(ERRORS, ADDITIONAL_INFO)) KEEP (DENSE_RANK LAST ORDER BY LOG_DATE) AS LAST_MSG
                    , MAX(NVL(ACTUAL_START_DATE, LOG_DATE)) KEEP (DENSE_RANK LAST ORDER BY LOG_DATE) AS LAST_RUN_DATE
                    , MAX(RUN_DURATION) KEEP (DENSE_RANK LAST ORDER BY LOG_DATE) AS LAST_DURATION
                 FROM ALL_SCHEDULER_JOB_RUN_DETAILS
                GROUP BY OWNER
                       , JOB_NAME
             ) IA
       WHERE IA.OWNER(+)    = A.OWNER
         AND IA.JOB_NAME(+) = A.JOB_NAME
         AND A.OWNER = SYS_CONTEXT('USERENV', 'CURRENT_SCHEMA')
--       AND A.SCHEDULE_TYPE IS NOT NULL  --  2026.11.26 AJS
         AND A.SCHEDULE_TYPE <> 'IMMEDIATE'  --  2026.11.26 AJS
         AND ( P_RUN_STATUS IS NULL
            OR INSTR(',' || P_RUN_STATUS || ',', ',ALL,') > 0
            OR INSTR(',' || P_RUN_STATUS || ',', ',' || F_STATUS_CD(IA.LAST_STATUS) || ',') > 0 )
       ORDER BY JOB_NAME;

    OPEN O_RESULT_CURSOR FOR
      SELECT '0' AS CODE, 'success' AS MSG, '' AS "EVENT" FROM DUAL;
  EXCEPTION
    WHEN OTHERS THEN
      V_ERR := SQLERRM;
      OPEN O_RESULT_CURSOR FOR
        SELECT '-1' AS CODE, V_ERR AS MSG, '' AS "EVENT" FROM DUAL;
  END P_SCM0016_GET_BATCH_LOG;
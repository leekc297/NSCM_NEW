PROCEDURE P_SCM0016_GET_BATCH_STEP_INFO(
    P_JOB_ID IN VARCHAR2, P_USER_ID IN VARCHAR2, P_MENU_ID IN VARCHAR2,
    O_RC1 OUT SYS_REFCURSOR, O_RESULT_CURSOR OUT SYS_REFCURSOR) IS
    V_ERR VARCHAR2(4000);
  BEGIN
    OPEN O_RC1 FOR
      SELECT J.JOB_NAME                        AS JOB_ID,
             J.JOB_NAME                        AS JOB_NAME,
             NULL                              AS STEP_UID,
             '0'                               AS STEP_ID,
             NVL(J.PROGRAM_NAME, J.JOB_NAME)   AS STEP_NAME,
             CASE J.JOB_TYPE
               WHEN 'PLSQL_BLOCK'      THEN 'PL/SQL Block'
               WHEN 'STORED_PROCEDURE' THEN 'Stored Procedure'
               WHEN 'PLSQL_PROGRAM'    THEN 'PL/SQL Program'
               WHEN 'EXECUTABLE'       THEN 'External Executable'
               WHEN 'CHAIN'            THEN 'Chain'
               ELSE J.JOB_TYPE
             END                               AS STEP_TYPE,
             J.JOB_ACTION                      AS EXEC_COMMAND,
             'Quit the job reporting success'  AS ON_SUCCESS_ACTION,
             NVL(J.MAX_FAILURES, 0)            AS RETRY_ATTEMPTS,
             0                                 AS RETRY_INTERVAL,
             CASE WHEN J.RESTART_ON_FAILURE = 'TRUE'
                  THEN 'Restart the job on failure'
                  ELSE 'Quit the job reporting failure'
             END                               AS ON_FAILURE_ACTION
        FROM ALL_SCHEDULER_JOBS J
       WHERE J.OWNER = SYS_CONTEXT('USERENV', 'CURRENT_SCHEMA')
         AND J.JOB_NAME = P_JOB_ID
       ORDER BY J.JOB_NAME;

    OPEN O_RESULT_CURSOR FOR
      SELECT '0' AS CODE, 'success' AS MSG, '' AS "EVENT" FROM DUAL;
  EXCEPTION
    WHEN OTHERS THEN
      V_ERR := SQLERRM;
      OPEN O_RESULT_CURSOR FOR
        SELECT '-1' AS CODE, V_ERR AS MSG, '' AS "EVENT" FROM DUAL;
  END P_SCM0016_GET_BATCH_STEP_INFO;
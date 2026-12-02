PROCEDURE           "PR_SCP_SYS_LOG_BATCH" 
(
  P_PROGRAM_NAME    IN VARCHAR2
, P_LOG_TYPE        IN VARCHAR2, /* START/END/ERROR */
  P_LOG_COUNT       IN NUMBER
, P_LOG_MESSAGE     IN VARCHAR2
, P_DESCRIPTION     IN VARCHAR2
, P_EVENT_DATE      IN DATE
, P_USER_ID         IN VARCHAR2  DEFAULT 'SCP_BATCH'
, /* EXCEPTION 로깅용 확장 파라미터 (DEFAULT NULL ? 정상 호출 시 생략 가능) */
  P_IN_PARA_DATA    IN VARCHAR2  DEFAULT NULL
, P_SQL_ERR_CODE    IN VARCHAR2  DEFAULT NULL
, P_SQL_ERR_MSG     IN VARCHAR2  DEFAULT NULL
, P_SQL_BACKTRACE   IN VARCHAR2  DEFAULT NULL
)
/****************************************************************************
* PROJECT       : LG CHEM SCP PRJ.
* PROGRAM NAME  : PR_SCP_SYS_LOG_BATCH
* DESCRIPTION   : Batch 프로그램 LOG 생성
*
* PROGRAM HISTORY
*--------------------------------------------------------------
*  DATE      IN CHARGE           DESCRIPTION
*--------------------------------------------------------------
* 2018-01-19   YYDOK        PR_SCM_SYS_LOG_BATCH에 USER_ID PARAMETER추가하여 신규생성
* 2026.04.09 SSLEE        [PJ20264226] NextSCM Pilot 설계 및 개발
****************************************************************************/
IS

    PRAGMA AUTONOMOUS_TRANSACTION;

    C_PROG_NAME_LEN    CONSTANT PLS_INTEGER := 150;
    C_LOG_TYPE_LEN     CONSTANT PLS_INTEGER := 30;
    C_LOG_MSG_LEN      CONSTANT PLS_INTEGER := 1000;
    C_DESC_LEN         CONSTANT PLS_INTEGER := 1000;
    C_IN_PARA_LEN      CONSTANT PLS_INTEGER := 2000;
    C_ERR_CODE_LEN     CONSTANT PLS_INTEGER := 100;
    C_ERR_MSG_LEN      CONSTANT PLS_INTEGER := 2000;
    C_BACKTRACE_LEN    CONSTANT PLS_INTEGER := 4000;
    C_CREATED_BY_LEN   CONSTANT PLS_INTEGER := 150;

    V_IN_PARA_DATA     VARCHAR2(4000);
    V_SQL_CODE         VARCHAR2(100);
    V_SQL_ERRMSG       VARCHAR2(2000);
    V_BACKTRACE        VARCHAR2(4000);

BEGIN

    /* 정상 흐름 */
    V_IN_PARA_DATA := SUBSTR(P_IN_PARA_DATA, 1, C_IN_PARA_LEN);

    INSERT INTO SCM_MGR.SCM_SYS_LOG_BATCH (
         PROGRAM_NAME
        , LOG_TYPE
        , LOG_COUNT
        , LOG_MESSAGE
        , DESCRIPTION
        , IN_PARA_DATA
        , SQL_ERR_CODE
        , SQL_ERR_MSG
        , SQL_BACKTRACE
        , EVENT_DATE
        , CREATION_DATE
        , CREATED_BY
        , LAST_UPDATE_DATE
        , LAST_UPDATED_BY
    )
    VALUES (
         SUBSTR(P_PROGRAM_NAME, 1, C_PROG_NAME_LEN)
        , SUBSTR(P_LOG_TYPE, 1, C_LOG_TYPE_LEN)
        , P_LOG_COUNT
        , SUBSTR(P_LOG_MESSAGE, 1, C_LOG_MSG_LEN)
        , SUBSTR(P_DESCRIPTION, 1, C_DESC_LEN)
        , V_IN_PARA_DATA
        , SUBSTR(P_SQL_ERR_CODE, 1, C_ERR_CODE_LEN)
        , SUBSTR(P_SQL_ERR_MSG, 1, C_ERR_MSG_LEN)
        , SUBSTR(P_SQL_BACKTRACE, 1, C_BACKTRACE_LEN)
        , NVL(P_EVENT_DATE, SYSDATE)
        , SYSDATE
        , P_USER_ID
        , SYSDATE
        , P_USER_ID
    );

    COMMIT;

EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;

        /* 예외 시: 프로시저 입력값을 JSON으로 저장 */
        V_IN_PARA_DATA :=
            JSON_OBJECT(
                'P_PROGRAM_NAME'   VALUE SUBSTR(P_PROGRAM_NAME, 1, C_PROG_NAME_LEN)
              , 'P_LOG_TYPE'       VALUE SUBSTR(P_LOG_TYPE, 1, C_LOG_TYPE_LEN)
              , 'P_LOG_COUNT'      VALUE P_LOG_COUNT
              , 'P_LOG_MESSAGE'    VALUE SUBSTR(P_LOG_MESSAGE, 1, C_LOG_MSG_LEN)
              , 'P_DESCRIPTION'    VALUE SUBSTR(P_DESCRIPTION, 1, C_DESC_LEN)
              , 'P_EVENT_DATE'     VALUE TO_CHAR(NVL(P_EVENT_DATE, SYSDATE), 'yyyy-mm-dd hh24:mi:ss')
              , 'P_IN_PARA_DATA'   VALUE SUBSTR(P_IN_PARA_DATA, 1, C_IN_PARA_LEN)
              , 'P_SQL_ERR_CODE'   VALUE SUBSTR(P_SQL_ERR_CODE, 1, C_ERR_CODE_LEN)
              , 'P_SQL_ERR_MSG'    VALUE SUBSTR(P_SQL_ERR_MSG, 1, C_ERR_MSG_LEN)
              , 'P_SQL_BACKTRACE'  VALUE SUBSTR(P_SQL_BACKTRACE, 1, C_BACKTRACE_LEN)
                RETURNING VARCHAR2(4000)
            );

        V_SQL_CODE := SUBSTR(TO_CHAR(SQLCODE), 1, C_ERR_CODE_LEN);
        V_SQL_ERRMSG := SUBSTR(SQLERRM, 1, C_ERR_MSG_LEN);
        V_BACKTRACE := SUBSTR(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, C_BACKTRACE_LEN);

        INSERT INTO SCM_MGR.SCM_SYS_LOG_BATCH (
             PROGRAM_NAME
            , LOG_TYPE
            , LOG_COUNT
            , LOG_MESSAGE
            , DESCRIPTION
            , IN_PARA_DATA
            , SQL_ERR_CODE
            , SQL_ERR_MSG
            , SQL_BACKTRACE
            , EVENT_DATE
            , CREATION_DATE
            , CREATED_BY
            , LAST_UPDATE_DATE
            , LAST_UPDATED_BY
        )
        VALUES
        (
             SUBSTR(P_PROGRAM_NAME, 1, C_PROG_NAME_LEN)
            , 'ERROR'
            , NULL
            , NULL
            , NULL
            , V_IN_PARA_DATA
            , V_SQL_CODE
            , V_SQL_ERRMSG
            , V_BACKTRACE
            , SYSDATE
            , SYSDATE
            , SUBSTR(P_USER_ID, 1, C_CREATED_BY_LEN)
            , SYSDATE
            , SUBSTR(P_USER_ID, 1, C_CREATED_BY_LEN)
        );

        COMMIT;

END PR_SCP_SYS_LOG_BATCH;
PROCEDURE           "PR_SCM_SYS_LOG_BATCH_CALL_TRAN" 
(
  P_PROGRAM_NAME VARCHAR2
 ,P_LOG_TYPE     VARCHAR2                 /* START/END/ERROR */
 ,P_LOG_COUNT    INTEGER
 ,P_LOG_MESSAGE  VARCHAR2
 ,P_DESCRIPTION  VARCHAR2
 ,P_EVENT_DATE   DATE
)
/*
 * Program ID   : PR_SCM_SYS_LOG_BATCH_CALL_TRAN
 * Description  : Batch 프로그램 LOG 생성 배치 다중 call 용도 로그 프로시저
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2018. 1. 29    Okaniel      Initial Release [PJ20170278] 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
 * 2026.03.09   jcnam          [PJ20264226] NextSCM Pilot 설계 및 개발
 * 2026.07.06   ZIONEX         [PJ202650304] NextSCM Migration
 */
AS
    N_LOG_COUNT    PLS_INTEGER := 0;
    D_EVENT_DATE   DATE := SYSDATE;
    V_DESCRIPTION  VARCHAR2(4000 CHAR) := NULL;
    V_BACKTRACE    VARCHAR2(4000 CHAR);
    V_SQL_CODE     VARCHAR2(100 CHAR);
    V_SQL_ERRMSG   VARCHAR2(1000 CHAR);
    V_PROC_INPUT   VARCHAR2(4000 CHAR);
    V_LOG_MESSAGE  VARCHAR2(4000 CHAR);
    V_LOG_TYPE     VARCHAR2(30 CHAR) := 'E';
BEGIN
    INSERT
      INTO SCM_SYS_LOG_BATCH
         ( PROGRAM_NAME
         , LOG_TYPE
         , LOG_COUNT
         , LOG_MESSAGE
         , DESCRIPTION
         , EVENT_DATE
         , CREATION_DATE
         , CREATED_BY
         , LAST_UPDATE_DATE
         , LAST_UPDATED_BY )
    VALUES ( P_PROGRAM_NAME
           , P_LOG_TYPE
           , P_LOG_COUNT
           , P_LOG_MESSAGE
           , P_DESCRIPTION
           , P_EVENT_DATE
           , SYSTIMESTAMP
           , 'scm_batch'
           , SYSTIMESTAMP
           , 'scm_batch' );

EXCEPTION
    WHEN OTHERS THEN
        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
            ROLLBACK;
        END IF;

        DBMS_OUTPUT.PUT_LINE($$PLSQL_UNIT || ' ERROR');
        DBMS_OUTPUT.PUT_LINE('SQLCODE : ' || SQLCODE);
        DBMS_OUTPUT.PUT_LINE('SQLERRM : ' || SQLERRM);
        DBMS_OUTPUT.PUT_LINE('BACKTRACE: ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);

        V_LOG_MESSAGE := 'EXCEPTION';
        V_PROC_INPUT  := JSON_OBJECT(
                              'p_program_name' VALUE P_PROGRAM_NAME
                            , 'p_log_type'     VALUE P_LOG_TYPE
                            , 'p_log_count'    VALUE P_LOG_COUNT
                            , 'p_log_message'  VALUE P_LOG_MESSAGE
                            , 'p_description'  VALUE P_DESCRIPTION
                            , 'p_event_date'   VALUE TO_CHAR(P_EVENT_DATE, 'YYYY-MM-DD HH24:MI:SS')
                        );
        V_SQL_CODE   := TO_CHAR(SQLCODE);
        V_SQL_ERRMSG := SQLERRM;
        V_BACKTRACE  := DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;

        PR_SCM_SYS_LOG_BATCH($$PLSQL_UNIT
                            ,V_LOG_TYPE
                            ,N_LOG_COUNT
                            ,V_LOG_MESSAGE
                            ,V_DESCRIPTION
                            ,D_EVENT_DATE
                            ,V_PROC_INPUT
                            ,V_SQL_CODE
                            ,V_SQL_ERRMSG
                            ,V_BACKTRACE);

        RAISE_APPLICATION_ERROR(-20001, '오류가 발생했습니다.');
END;
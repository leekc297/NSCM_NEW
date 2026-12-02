PROCEDURE P_PR_SCM_ADM_RECIPIENT_LIST_HIST
(
    P_USE_TYPE           IN VARCHAR2
  , P_MODULE             IN VARCHAR2
  , P_SUBMODULE          IN VARCHAR2
  , P_CATEGORY_ID        IN VARCHAR2
  , P_CATEGORY_DESC      IN VARCHAR2
  , P_CYCLE_CLASS_CODE   IN VARCHAR2
  , P_DETAIL_CLASS_CODE  IN VARCHAR2
  , P_SEND_TIME_TEXT     IN VARCHAR2
  , P_SEND_MIN_TIME_TEXT IN VARCHAR2
  , P_ACTIVE             IN VARCHAR2
  , P_SQL_LONG_TEXT      IN VARCHAR2
  , P_CREATED_BY         IN VARCHAR2
  , P_CREATION_DATE      IN VARCHAR2
  , P_LAST_UPDATED_BY    IN VARCHAR2
)
/*
 * Program ID   : PR_SCM_ADM_RECIPIENT_LIST_HIST
 * Description  : SMS/MAIL 수신자 Master History
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2018.01.29   ygkim      Initial Release [PJ20170278] 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
 * 2018/10/15   hwyoon     메일링 분단위 발송 추가
 * 2026.07.06   ZIONEX     [PJ202650304] NextSCM Migration
 *                         내부 COMMIT 제거(AS-IS 는 정상 경로에 COMMIT 없음 - 저장 한 건 전체를 한 트랜잭션으로)
 */
AS
    V_IN_PARA_DATA  VARCHAR2(4000 CHAR);
    N_HISTORY_SEQ   INTEGER;
--    V_PROGRAM_NAME  VARCHAR2(200 CHAR) := $$PLSQL_UNIT;
    V_PROGRAM_NAME  VARCHAR2(200 CHAR) := 'PKG_SYS0017.P_PR_SCM_ADM_RECIPIENT_LIST_HIST';
    V_STEP          VARCHAR2(4000 CHAR) := NULL;
    V_LOG_TYPE      VARCHAR2(30 CHAR);
    N_LOG_COUNT     INTEGER := 0;
    V_LOG_MESSAGE   VARCHAR2(1000 CHAR);
    V_DESCRIPTION   VARCHAR2(500 CHAR);
    D_EVENT_DATE    DATE;
    V_CREATION_DATE DATE := TO_DATE(P_CREATION_DATE, 'YYYY-MM-DD HH24:MI:SS');
BEGIN
--    IF UTL_CALL_STACK.SUBPROGRAM(1).COUNT > 1 THEN
--        V_PROGRAM_NAME := $$PLSQL_UNIT || '.' || UTL_CALL_STACK.SUBPROGRAM(1) (2);
--    END IF;
    V_IN_PARA_DATA := JSON_OBJECT('p_use_type' VALUE P_USE_TYPE
                                 ,'p_module' VALUE P_MODULE
                                 ,'p_submodule' VALUE P_SUBMODULE
                                 ,'p_category_id' VALUE P_CATEGORY_ID
                                 ,'p_category_desc' VALUE P_CATEGORY_DESC
                                 ,'p_cycle_class_code' VALUE P_CYCLE_CLASS_CODE
                                 ,'p_detail_class_code' VALUE P_DETAIL_CLASS_CODE
                                 ,'p_send_time_text' VALUE P_SEND_TIME_TEXT
                                 ,'p_send_min_time_text' VALUE P_SEND_MIN_TIME_TEXT
                                 ,'p_active' VALUE P_ACTIVE
                                 ,'p_sql_long_text' VALUE P_SQL_LONG_TEXT
                                 ,'p_created_by' VALUE P_CREATED_BY
                                 ,'p_creation_date' VALUE P_CREATION_DATE
                                 ,'p_last_updated_by' VALUE P_LAST_UPDATED_BY);

    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := NULL;
    D_EVENT_DATE  := SYSTIMESTAMP;
    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);

    BEGIN
        N_HISTORY_SEQ := SEQ1_SCM_ADM_RECIPIENT_LIST_H.NEXTVAL;

        BEGIN
            INSERT
              INTO SCM_ADM_RECIPIENT_LIST_H
                 ( HISTORY_SEQ
                 , USE_TYPE_CODE
                 , CATEGORY_ID
                 , SUB_MODULE_CODE
                 , MODULE_CODE
                 , CATEGORY_DESC
                 , CYCLE_CLASS_CODE
                 , DETAIL_CLASS_CODE
                 , SEND_TIME_TEXT
                 , SEND_MIN_TIME_TEXT
                 , VALID_YN
                 , SQL_LONG_TEXT
                 , CREATED_BY
                 , CREATION_DATE
                 , LAST_UPDATED_BY
                 , LAST_UPDATE_DATE )
            VALUES
                 ( N_HISTORY_SEQ
                 , P_USE_TYPE
                 , P_CATEGORY_ID
                 , P_SUBMODULE
                 , P_MODULE
                 , P_CATEGORY_DESC
                 , P_CYCLE_CLASS_CODE
                 , P_DETAIL_CLASS_CODE
                 , P_SEND_TIME_TEXT
                 , P_SEND_MIN_TIME_TEXT
                 , P_ACTIVE
                 , P_SQL_LONG_TEXT
                 , P_CREATED_BY
                 , V_CREATION_DATE
                 , P_LAST_UPDATED_BY
                 , SYSTIMESTAMP );
        END;
    END;

    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := NULL;
    D_EVENT_DATE  := SYSTIMESTAMP;
    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);
--    COMMIT;

EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME
                            ,'ERROR'
                            ,0
                            ,SQLERRM
                            ,NULL
                            ,SYSDATE
                            ,P_IN_PARA_DATA  => V_IN_PARA_DATA
                            ,P_SQL_ERR_CODE  => SQLCODE
                            ,P_SQL_ERR_MSG   => SQLERRM
                            ,P_SQL_BACKTRACE => DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);
        RAISE_APPLICATION_ERROR(-20001
                               ,'[' || V_PROGRAM_NAME || '] SQLCODE=' || SQLCODE || ' / SQLERRM=' || SQLERRM || ' / BACKTRACE=' ||
                                DBMS_UTILITY.FORMAT_ERROR_BACKTRACE || ' / PARAMS=' || V_IN_PARA_DATA);
END P_PR_SCM_ADM_RECIPIENT_LIST_HIST;
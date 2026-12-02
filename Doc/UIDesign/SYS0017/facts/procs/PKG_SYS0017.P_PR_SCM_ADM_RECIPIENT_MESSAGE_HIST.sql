PROCEDURE P_PR_SCM_ADM_RECIPIENT_MESSAGE_HIST
(
    P_USE_TYPE        IN VARCHAR2
  , P_CATEGORY_ID     IN VARCHAR2
  , P_LANGUAGE        IN VARCHAR2
  , P_TITLE           IN VARCHAR2
  , P_CONTENT         IN VARCHAR2
  , P_CREATED_BY      IN VARCHAR2
  , P_CREATION_DATE   IN VARCHAR2
  , P_LAST_UPDATED_BY IN VARCHAR2
)
/*
 * Program ID   : PR_SCM_ADM_RECIPIENT_MESSAGE_HIST
 * Description  : SMS/MAIL 수신자 Message History
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2018.02.20   ygkim      Initial Release [PJ20170278] 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
 * 2026.05.21   최용훈     MS-SQL -> Oracle 변환
 * 2026.07.06   ZIONEX     [PJ202650304] NextSCM Migration
 *                         등록일 문자열을 형식 지정 변환(세션 날짜 형식과 무관하게 YYYYMMDD 입력 처리)
 */
AS
    N_HISTORY_SEQ INTEGER;
--    V_PROGRAM_NAME VARCHAR2(150 CHAR) := 'PR_SCM_ADM_RECIPIENT_MESSAGE_HIST';
    V_PROGRAM_NAME VARCHAR2(150 CHAR) := 'PKG_SYS0017.P_PR_SCM_ADM_RECIPIENT_MESSAGE_HIST';
    V_LOG_TYPE VARCHAR2(30 CHAR);
    V_LOG_MESSAGE VARCHAR2(1000 CHAR);
    V_DESCRIPTION VARCHAR2(500 CHAR);
    D_EVENT_DATE DATE;

    V_PROC_INPUT    VARCHAR2(4000 CHAR);
    V_BACKTRACE     VARCHAR2(4000 CHAR);
    V_SQL_CODE      VARCHAR2(100 CHAR);
    V_SQL_ERRMSG    VARCHAR2(1000 CHAR);
    N_LOG_COUNT     PLS_INTEGER := 0;
BEGIN

    /* 시작 LOG */
    V_LOG_TYPE := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := NULL;
    D_EVENT_DATE := SYSTIMESTAMP;
    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);

    BEGIN
        SELECT SEQ1_SCM_ADM_RECIPIENT_MESSAGE_H.NEXTVAL
          INTO N_HISTORY_SEQ
          FROM DUAL;

        BEGIN
            INSERT
              INTO SCM_ADM_RECIPIENT_MESSAGE_H
                 ( HISTORY_SEQ
                 , USE_TYPE_CODE
                 , CATEGORY_ID
                 , LANGUAGE_CODE
                 , MAIL_TITLE
                 , MESSAGE_CONTENT
                 , CREATED_BY
                 , CREATION_DATE
                 , LAST_UPDATED_BY
                 , LAST_UPDATE_DATE )
            VALUES ( N_HISTORY_SEQ
                   , P_USE_TYPE
                   , P_CATEGORY_ID
                   , P_LANGUAGE
                   , P_TITLE
                   , P_CONTENT
                   , P_CREATED_BY
--                   , P_CREATION_DATE
                   , TO_DATE(P_CREATION_DATE, 'YYYY-MM-DD HH24:MI:SS')
                   , P_LAST_UPDATED_BY
                   , SYSTIMESTAMP );
        END;
    END;

    V_LOG_TYPE := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := NULL;
    D_EVENT_DATE := SYSTIMESTAMP;
    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);

EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        V_SQL_CODE := TO_CHAR(SQLCODE);
        V_SQL_ERRMSG := SQLERRM;
        V_PROC_INPUT := JSON_OBJECT(
            'P_USE_TYPE' VALUE P_USE_TYPE
          , 'P_CATEGORY_ID' VALUE P_CATEGORY_ID
          , 'P_LANGUAGE' VALUE P_LANGUAGE
          , 'P_TITLE' VALUE P_TITLE
          , 'P_CONTENT' VALUE P_CONTENT
          , 'P_CREATED_BY' VALUE P_CREATED_BY
          , 'P_CREATION_DATE' VALUE P_CREATION_DATE
          , 'P_LAST_UPDATED_BY' VALUE P_LAST_UPDATED_BY
        );
        V_BACKTRACE := DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;

        BEGIN
            PR_SCM_SYS_LOG_BATCH(
--                $$PLSQL_UNIT, 'ERROR', N_LOG_COUNT, 'EXCEPTION'
                V_PROGRAM_NAME, 'ERROR', N_LOG_COUNT, 'EXCEPTION'
              , '', SYSDATE, V_PROC_INPUT
              , V_SQL_CODE, V_SQL_ERRMSG, V_BACKTRACE
            );
        END;

        RAISE_APPLICATION_ERROR(-20001
--          , '[' ||$$PLSQL_UNIT||'] SQLCODE=' ||V_SQL_CODE||
          , '[' ||V_PROGRAM_NAME||'] SQLCODE=' ||V_SQL_CODE||
            ' / SQLERRM=' ||V_SQL_ERRMSG||
            ' / BACKTRACE=' ||V_BACKTRACE||
            ' / PARAMS=' ||V_PROC_INPUT
        );
        RAISE;

END P_PR_SCM_ADM_RECIPIENT_MESSAGE_HIST;
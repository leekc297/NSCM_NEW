PROCEDURE P_SCM0007_GET_RECIPIENT_SMS_ASSIGN
    (
        P_CATEGORYID    VARCHAR2
       ,O_RC1           OUT SYS_REFCURSOR
       ,O_RESULT_CURSOR OUT SYS_REFCURSOR
    ) AS

        V_IN_PARA_DATA CLOB;
        V_STEP         VARCHAR2(4000 CHAR) := NULL;
        V_PROGRAM_NAME VARCHAR2(150 CHAR) := 'PKG_SCM0007.P_SCM0007_GET_RECIPIENT_SMS_ASSIGN';
        V_LOG_TYPE     VARCHAR2(20) := NULL;
        N_LOG_COUNT    NUMBER := 0;
        V_LOG_MESSAGE  VARCHAR2(4000 CHAR) := NULL;
        V_DESCRIPTION  VARCHAR2(4000 CHAR) := NULL;
        D_EVENT_DATE   DATE := SYSDATE;
        V_PROC_INPUT   CLOB := NULL;
        V_SQL_CODE     VARCHAR2(100) := NULL;
        V_SQL_ERRMSG   VARCHAR2(4000 CHAR) := NULL;
        V_BACKTRACE    VARCHAR2(4000 CHAR) := NULL;
    BEGIN

        V_IN_PARA_DATA := JSON_OBJECT('p_categoryID' VALUE P_CATEGORYID);

        OPEN O_RC1 FOR
--            SELECT A.CATEGORY_ID, A.SMS_GROUP_NAME, A.SMS_PHONE
--            FROM   SCM_ADM_RECIPIENT_SMS_ASSIGN A
--            WHERE  A.CATEGORY_ID = P_CATEGORYID
--            ORDER  BY A.SMS_GROUP_NAME;
            SELECT CATEGORY_ID
                 , SMS_GROUP_NAME
                 , SMS_PHONE
              FROM SCM_ADM_RECIPIENT_SMS_ASSIGN
             WHERE CATEGORY_ID = TO_NUMBER(P_CATEGORYID)
             ORDER BY UPPER(REPLACE(REPLACE(SMS_GROUP_NAME, '-', ''), '_', '/' || CHR(127)))
                 , LENGTH(SMS_GROUP_NAME)
                 , SMS_PHONE;

        OPEN O_RESULT_CURSOR FOR
            SELECT '0' AS CODE, 'SUCCESS' AS MSG, TO_CHAR(N_LOG_COUNT) AS EVENT FROM DUAL;

    EXCEPTION
        WHEN OTHERS THEN
            V_LOG_TYPE   := 'ERROR';
            V_SQL_CODE   := TO_CHAR(SQLCODE);
            V_SQL_ERRMSG := SQLERRM;
            V_BACKTRACE  := DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
            PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME
                                ,V_LOG_TYPE
                                ,N_LOG_COUNT
                                ,V_LOG_MESSAGE
                                ,V_DESCRIPTION
                                ,D_EVENT_DATE
                                ,V_PROC_INPUT
                                ,V_SQL_CODE
                                ,V_SQL_ERRMSG
                                ,V_BACKTRACE);
            RAISE_APPLICATION_ERROR(-20001
                                   ,'[' || V_PROGRAM_NAME || '] SQLCODE=' || SQLCODE || ' / SQLERRM=' || SQLERRM || ' / BACKTRACE=' ||
                                    DBMS_UTILITY.FORMAT_ERROR_BACKTRACE || ' / PARAMS=' || V_IN_PARA_DATA);
    END P_SCM0007_GET_RECIPIENT_SMS_ASSIGN;
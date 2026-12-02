PROCEDURE P_SCM0007_GET_RECIPIENT_SMS_GROUP_LIST
    (
        P_GROUP         VARCHAR2
       ,P_PHONE         VARCHAR2
       ,O_RC1           OUT SYS_REFCURSOR
       ,O_RESULT_CURSOR OUT SYS_REFCURSOR
    )
    /*
        * Program ID   : SCM0007_GET_RECIPIENT_SMS_GROUP_LIST
        * Description  : SMS GROUP 조회
        * Program History
        *===================================================================================================
        *   Date       In Charge      Description
        *===================================================================================================
        * 2018/05/11   hwyoon   Initial Release PJ20170278 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
         * 2026.03.24 김준규            [PJ20264226] NextSCM Pilot 설계 및 개발
        */
     AS

        V_IN_PARA_DATA CLOB;
        V_STEP         VARCHAR2(4000 CHAR) := NULL;
        V_PROGRAM_NAME VARCHAR2(150 CHAR) := 'PKG_SCM0007.P_SCM0007_GET_RECIPIENT_SMS_GROUP_LIST';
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

        V_IN_PARA_DATA := JSON_OBJECT('p_group' VALUE P_GROUP, 'p_phone' VALUE P_PHONE);

        OPEN O_RC1 FOR
--            SELECT M.SMS_GROUP_NAME, M.SMS_PHONE
--            FROM   SCM_ADM_RECIPIENT_SMS_GROUP M
--            WHERE  1 = 1
--            AND    (P_GROUP IS NULL OR M.SMS_GROUP_NAME LIKE '%' || P_GROUP || '%')
--            AND    (P_PHONE IS NULL OR M.SMS_PHONE LIKE '%' || P_PHONE || '%')
--            ORDER  BY M.SMS_GROUP_NAME;
            SELECT SMS_GROUP_NAME
                 , SMS_PHONE
              FROM SCM_ADM_RECIPIENT_SMS_GROUP
             WHERE (P_GROUP IS NULL OR UPPER(SMS_GROUP_NAME) LIKE '%' || UPPER(P_GROUP) || '%')
               AND (P_PHONE IS NULL OR UPPER(SMS_PHONE) LIKE '%' || UPPER(P_PHONE) || '%')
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
    END P_SCM0007_GET_RECIPIENT_SMS_GROUP_LIST;
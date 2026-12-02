PROCEDURE P_SYS0016_GET_NOTICE_CONTENT_MASTER
    (
        P_MODULE         IN  VARCHAR2,
        P_SUB_MODULE     IN  VARCHAR2,
        P_ACTIVE_YN      IN  VARCHAR2,
        O_RC1            OUT SYS_REFCURSOR,
        O_RESULT_CURSOR  OUT SYS_REFCURSOR
    )
    AS
        C_LANGUAGE_CODE CONSTANT VARCHAR2(4 CHAR) := 'EN';
        V_PROC_INPUT    VARCHAR2(4000 CHAR);
        V_BACKTRACE     VARCHAR2(4000 CHAR);
        V_SQL_CODE      VARCHAR2(100 CHAR);
        V_SQL_ERRMSG    VARCHAR2(1000 CHAR);
        N_LOG_COUNT     PLS_INTEGER := 0;
    BEGIN
        OPEN O_RC1 FOR
            SELECT 
                   TO_CHAR(A.NOTICE_ID)                 AS NOTICE_ID,
                   A.MODULE_CODE                        AS MODULE,
                   A.MODULE_CODE                        AS MODULE_NM,
                   A.SUB_MODULE_CODE                    AS SUB_MODULE,
                   A.SUB_MODULE_CODE                    AS SUB_MODULE_NM,
                   A.NOTICE_TITLE                       AS NOTICE,
                   A.VALID_YN                           AS ACTIVE,
                   TO_CHAR(A.START_DATE, 'YYYY-MM-DD')  AS START_DATE,
                   TO_CHAR(A.END_DATE, 'YYYY-MM-DD')    AS END_DATE,
                   CASE
                       WHEN A.START_DATE IS NULL AND A.END_DATE IS NULL THEN NULL
                       ELSE NVL(TO_CHAR(A.START_DATE, 'YYYY-MM-DD'), '-')
                            || ' ~ '
                            || NVL(TO_CHAR(A.END_DATE, 'YYYY-MM-DD'), '-')
                   END                                  AS PUBLICATION_PERIOD,
                   A.POPUP_YN                           AS POPUP_YN,
                   A.CYCLE_CLASS_CODE                   AS POPUP_MAIN_CD,
                   A.CYCLE_CLASS_CODE                   AS POPUP_MAIN_NM,
                   A.DETAIL_CLASS_CODE                  AS POPUP_SUB1_CD,
                   A.DETAIL_CLASS_CODE                  AS POPUP_SUB1_NM,
                   A.SEND_TIME_TEXT                     AS POPUP_SUB2_CD,
                   A.SEND_TIME_TEXT                     AS POPUP_SUB2_NM,
                   B.NOTICE_TITLE                       AS NOTICE_TITLE,
                   B.NOTICE_CONTENT                     AS NOTICE_CONTENT,
                   B.NOTICE_IMAGE                       AS NOTICE_IMAGE,
                   F.ATCH_FILE_SAVE_NM                  AS IMAGE_FILE_NM,
                   CAST(NULL AS VARCHAR2(1))            AS IMAGE_DATA,
                   C.USER_NM                            AS CREATED_BY,
                   A.CREATION_DATE						AS CREATION_DATE,
                   CAST(NULL AS VARCHAR2(1))            AS ACTION
              FROM SCM_ADM_NOTICE_MASTER A
              LEFT OUTER JOIN SCM_ADM_NOTICE_CONTENT_MASTER B
                ON B.NOTICE_ID = A.NOTICE_ID
               AND B.LANGUAGE_CODE = C_LANGUAGE_CODE
              LEFT OUTER JOIN SCM_COM_ATCH_FILE_M F
                ON F.ATCH_FILE_ID = B.NOTICE_IMAGE
              LEFT OUTER JOIN SCM_ADM_USER_M C
                ON C.USER_ID = A.CREATED_BY
             WHERE (NVL(P_MODULE, 'ALL') = 'ALL'
                    OR A.MODULE_CODE IN (SELECT VALUE FROM TABLE(FN_SPLITSTRING(P_MODULE, ','))))
               AND (NVL(P_SUB_MODULE, 'ALL') = 'ALL' OR A.SUB_MODULE_CODE = P_SUB_MODULE)
               AND (NVL(P_ACTIVE_YN, 'ALL') = 'ALL' OR A.VALID_YN = P_ACTIVE_YN)
             ORDER BY A.MODULE_CODE, A.SUB_MODULE_CODE, A.CREATION_DATE DESC, A.NOTICE_ID DESC;

        OPEN O_RESULT_CURSOR FOR
            SELECT '0' AS CODE,
                   'SUCCESS' AS MSG,
                   CAST(NULL AS VARCHAR2(1)) AS EVENT
              FROM DUAL;

    EXCEPTION
        WHEN OTHERS THEN
            ROLLBACK;
            V_SQL_CODE   := TO_CHAR(SQLCODE);
            V_SQL_ERRMSG := SQLERRM;
            V_PROC_INPUT := JSON_OBJECT(
                'P_MODULE' VALUE P_MODULE,
                'P_SUB_MODULE' VALUE P_SUB_MODULE,
                'P_ACTIVE_YN' VALUE P_ACTIVE_YN
            );
            V_BACKTRACE := DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;

            BEGIN
                SCM_MGR.PR_SCM_SYS_LOG_BATCH(
                    $$PLSQL_UNIT,
                    'ERROR',
                    N_LOG_COUNT,
                    'EXCEPTION',
                    '',
                    SYSDATE,
                    V_PROC_INPUT,
                    V_SQL_CODE,
                    V_SQL_ERRMSG,
                    V_BACKTRACE
                );
            EXCEPTION
                WHEN OTHERS THEN
                    NULL;
            END;

            RAISE_APPLICATION_ERROR(
                -20001,
                '[' || $$PLSQL_UNIT || '] SQLCODE=' || V_SQL_CODE
                || ' / SQLERRM=' || V_SQL_ERRMSG
                || ' / BACKTRACE=' || V_BACKTRACE
                || ' / PARAMS=' || V_PROC_INPUT
            );
    END P_SYS0016_GET_NOTICE_CONTENT_MASTER;
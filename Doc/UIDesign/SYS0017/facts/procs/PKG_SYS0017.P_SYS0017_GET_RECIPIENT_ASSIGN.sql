PROCEDURE P_SYS0017_GET_RECIPIENT_ASSIGN
(
    P_USE_TYPE        IN  VARCHAR2,
    P_CATEGORYID      IN  VARCHAR2,
    O_RC1             OUT SYS_REFCURSOR,
    O_RESULT_CURSOR   OUT SYS_REFCURSOR
)
/*
 * Program ID   : P_SYS0017_GET_RECIPIENT_ASSIGN
 * Description  : 카테고리별 수신자 리스트 조회
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2018/02/20   ygkim   Initial Release PJ20170278
 * 2026/07/29   admin   MS-SQL -> Oracle 재변환 (구 standalone INVALID 정정, AS-IS SP6_DDL L29220 원문 기준)
 */
AS
    V_PROC_INPUT    VARCHAR2(4000 CHAR);
    V_BACKTRACE     VARCHAR2(4000 CHAR);
    V_SQL_CODE      VARCHAR2(100 CHAR);
    V_SQL_ERRMSG    VARCHAR2(1000 CHAR);
    N_LOG_COUNT     PLS_INTEGER := 0;
BEGIN

    OPEN O_RC1 FOR
    SELECT A.USE_TYPE_CODE
         , A.CATEGORY_ID
         , B.CATEGORY_DESC
         , A.USER_ID   AS USERID
         , E.USER_NAME AS USERNAME
       --, CASE C.LANGUAGE
         , CASE C.LANG_CD
               WHEN 'KO' THEN D.DEPT_NAME_KO
               WHEN 'EN' THEN D.DEPT_NAME_EN
               WHEN 'CN' THEN D.DEPT_NAME_CN
               ELSE D.DEPT_NAME_KO
           END AS DEPT_NAME
       --, C.EMAIL
       --, C.CELLPHONENUM
       --, C.LANGUAGE
         , C.USER_EML AS EMAIL
         , C.USER_HPHN AS CELLPHONENUM
         , C.LANG_CD AS LANGUAGE
    FROM SCM_ADM_RECIPIENT_ASSIGN                A
         INNER JOIN SCM_ADM_RECIPIENT_LIST       B ON A.CATEGORY_ID = B.CATEGORY_ID
         LEFT  JOIN SCM_MST_SSO_USER_INFO        E ON E.USER_ID = A.USER_ID
       --LEFT  JOIN TB_FX_USER                   C ON C.USERID = A.USER_ID
         LEFT  JOIN SCM_ADM_USER_M               C ON C.USER_ID = A.USER_ID
         LEFT  JOIN SCM_MST_SSO_DEPT_INFO        D ON E.DEPT_ID = D.DEPT_ID
    WHERE A.USE_TYPE_CODE = P_USE_TYPE
      AND A.CATEGORY_ID   = P_CATEGORYID
--    ORDER BY C.DEPT_ID, A.USER_ID;
    ORDER BY C.DEPT_ID NULLS FIRST
           , UPPER(REPLACE(REPLACE(A.USER_ID, '-', ''), '_', '/' || CHR(127)))
           , LENGTH(A.USER_ID)
           , A.USER_ID;

    OPEN O_RESULT_CURSOR FOR
    SELECT '0' AS CODE, 'SUCCESS' AS MSG, CASE WHEN 1 = 2 THEN '-' ELSE NULL END AS EVENT FROM DUAL;

EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        V_SQL_CODE   := TO_CHAR(SQLCODE);
        V_SQL_ERRMSG := SQLERRM;
        V_PROC_INPUT := JSON_OBJECT('P_USE_TYPE' VALUE P_USE_TYPE, 'P_CATEGORYID' VALUE P_CATEGORYID);
        V_BACKTRACE  := DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;

        BEGIN
            SCM_MGR.PR_SCM_SYS_LOG_BATCH(
                $$PLSQL_UNIT, 'ERROR', N_LOG_COUNT, 'EXCEPTION',
                '', SYSDATE, V_PROC_INPUT,
                V_SQL_CODE, V_SQL_ERRMSG, V_BACKTRACE
            );
        END;

        RAISE_APPLICATION_ERROR(-20001,
            '[' || $$PLSQL_UNIT || '] SQLCODE=' || V_SQL_CODE ||
            ' / SQLERRM=' || V_SQL_ERRMSG ||
            ' / BACKTRACE=' || V_BACKTRACE ||
            ' / PARAMS=' || V_PROC_INPUT
        );
        RAISE;

END P_SYS0017_GET_RECIPIENT_ASSIGN;
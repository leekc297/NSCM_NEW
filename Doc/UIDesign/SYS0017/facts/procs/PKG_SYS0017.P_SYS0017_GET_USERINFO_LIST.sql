PROCEDURE P_SYS0017_GET_USERINFO_LIST
(
    P_USER            IN  VARCHAR2,
    P_DEPT            IN  VARCHAR2,
    O_RC1             OUT SYS_REFCURSOR,
    O_RESULT_CURSOR   OUT SYS_REFCURSOR
)
/*
 * Program ID   : P_SYS0017_GET_USERINFO_LIST
 * Description  : 사용자 목록 (SSO 기준, ID·이름·부서 부분일치)
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2018/02/21   ygkim   Initial Release PJ20170278
 * 2026/07/29   admin   MS-SQL -> Oracle 재변환 (구 standalone INVALID 정정, AS-IS SP6_DDL L29414 원문 기준.
 *                      T-SQL 의 p='' 비교는 Oracle 에서 ''=NULL 이므로 IS NULL 로 등가 흡수)
 */
AS
    V_PROC_INPUT    VARCHAR2(4000 CHAR);
    V_BACKTRACE     VARCHAR2(4000 CHAR);
    V_SQL_CODE      VARCHAR2(100 CHAR);
    V_SQL_ERRMSG    VARCHAR2(1000 CHAR);
    N_LOG_COUNT     PLS_INTEGER := 0;
BEGIN

    OPEN O_RC1 FOR
    SELECT *
    FROM (
        SELECT A.USER_ID                     AS USERID
             , A.USER_NAME                   AS USERNAME
             , A.USER_NAME_EN                AS USERNAME_E
             , A.USER_ID || '@lgensol.com'   AS EMAIL
             , A.DEPT_ID
           --, CASE B.LANGUAGE
             , CASE B.LANG_CD
                   WHEN 'KO' THEN (SELECT DEPT_NAME_KO FROM SCM_MST_SSO_DEPT_INFO WHERE DEPT_ID = A.DEPT_ID)
                   WHEN 'EN' THEN (SELECT DEPT_NAME_EN FROM SCM_MST_SSO_DEPT_INFO WHERE DEPT_ID = A.DEPT_ID)
                   WHEN 'CN' THEN (SELECT DEPT_NAME_CN FROM SCM_MST_SSO_DEPT_INFO WHERE DEPT_ID = A.DEPT_ID)
                   ELSE           (SELECT DEPT_NAME_KO FROM SCM_MST_SSO_DEPT_INFO WHERE DEPT_ID = A.DEPT_ID)
               END                           AS DEPT_NAME
           --, B.CELLPHONENUM
           --, B.LANGUAGE
           --, B.USEYN
             , B.USER_HPHN AS CELLPHONENUM
             , B.LANG_CD AS LANGUAGE
             , B.USE_YN AS USEYN
        FROM SCM_MST_SSO_USER_INFO A
      --LEFT JOIN TB_FX_USER       B ON A.USER_ID = B.USERID
        LEFT JOIN SCM_ADM_USER_M   B ON A.USER_ID = B.USER_ID
    ) A
--    WHERE (P_USER IS NULL
--           OR A.USERID     LIKE '%' || P_USER || '%'
--           OR A.USERNAME   LIKE '%' || P_USER || '%'
--           OR A.USERNAME_E LIKE '%' || P_USER || '%')
--      AND (P_DEPT IS NULL
--           OR A.DEPT_ID    LIKE '%' || P_DEPT || '%'
--           OR A.DEPT_NAME  LIKE '%' || P_DEPT || '%')
--    ORDER BY A.DEPT_ID, A.USERID;
    WHERE (P_USER IS NULL
           OR UPPER(A.USERID)     LIKE '%' || UPPER(P_USER) || '%'
           OR UPPER(A.USERNAME)   LIKE '%' || UPPER(P_USER) || '%'
           OR UPPER(A.USERNAME_E) LIKE '%' || UPPER(P_USER) || '%')
      AND (P_DEPT IS NULL
           OR UPPER(A.DEPT_ID)    LIKE '%' || UPPER(P_DEPT) || '%'
           OR UPPER(A.DEPT_NAME)  LIKE '%' || UPPER(P_DEPT) || '%')
    ORDER BY UPPER(REPLACE(REPLACE(A.DEPT_ID, '-', ''), '_', '/' || CHR(127))) NULLS FIRST
           , LENGTH(A.DEPT_ID)
           , A.DEPT_ID
           , UPPER(REPLACE(REPLACE(A.USERID, '-', ''), '_', '/' || CHR(127)))
           , LENGTH(A.USERID)
           , A.USERID;

    OPEN O_RESULT_CURSOR FOR
    SELECT '0' AS CODE, 'SUCCESS' AS MSG, CASE WHEN 1 = 2 THEN '-' ELSE NULL END AS EVENT FROM DUAL;

EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        V_SQL_CODE   := TO_CHAR(SQLCODE);
        V_SQL_ERRMSG := SQLERRM;
        V_PROC_INPUT := JSON_OBJECT('P_USER' VALUE P_USER, 'P_DEPT' VALUE P_DEPT);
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

END P_SYS0017_GET_USERINFO_LIST;
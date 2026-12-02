PROCEDURE P_SYS0011_GET_USER_INFO_DATA (
      P_USER_ID       IN  VARCHAR2
	  , O_CURSOR        OUT SYS_REFCURSOR
    , O_RESULT_CURSOR OUT SYS_REFCURSOR
	) IS
		--V_ERR_MSG 	VARCHAR2(4000);

/*
 * Program ID   : P_SYS0011_GET_USER_INFO_DATA
 * Description  : P_SYS0011_GET_USER_INFO_DATA
 * Program History
 *===========================================================================================================
 *   Date       In Charge      Description
 *===========================================================================================================
 * 2026.04.16   park.choyi     [PJ20264226] NextSCM Pilot 화면 및 메뉴 개발
 */

	BEGIN
    OPEN O_CURSOR FOR
    SELECT A.USER_ID, A.USER_NAME AS USER_NM, A.USER_NAME_EN AS USER_ENG_NM, A.DEPT_ID, B.DEPT_NAME_KO AS DEPT_NAME
         , LANG_CD, TMZ_CD
    FROM   SCM_MST_SSO_USER_INFO A
    LEFT JOIN SCM_MST_SSO_DEPT_INFO B
    ON  A.DEPT_ID = B.DEPT_ID
    AND B.VALID_YN = 'Y'
    LEFT JOIN SCM_ADM_USER_M C
    ON  A.USER_ID = C.USER_ID
    AND C.USE_YN = 'Y'
    WHERE  A.USER_ID = P_USER_ID
    ;


    OPEN O_RESULT_CURSOR FOR
      SELECT '0' AS CODE, 'SUCCESS' AS MSG, '0' AS EVENT FROM DUAL;

    EXCEPTION
        WHEN OTHERS THEN
            RAISE_APPLICATION_ERROR(-20001,
            '[' || $$PLSQL_UNIT || '] SQLCODE=' || TO_CHAR(SQLCODE) ||
            ' / SQLERRM=' || SQLERRM ||
            ' / BACKTRACE=' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE ||
            ' / PARAMS=' || '-' );

	END P_SYS0011_GET_USER_INFO_DATA;
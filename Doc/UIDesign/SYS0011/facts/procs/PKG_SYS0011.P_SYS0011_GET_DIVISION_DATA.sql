PROCEDURE P_SYS0011_GET_DIVISION_DATA (
	    O_CURSOR        OUT SYS_REFCURSOR
    , O_RESULT_CURSOR OUT SYS_REFCURSOR
	) IS
		--V_ERR_MSG 	VARCHAR2(4000);

/*
 * Program ID   : P_SYS0011_GET_DIVISION_DATA
 * Description  : P_SYS0011_GET_DIVISION_DATA
 * Program History
 *===========================================================================================================
 *   Date       In Charge      Description
 *===========================================================================================================
 * 2026.04.16   park.choyi     [PJ20264226] NextSCM Pilot 화면 및 메뉴 개발
 */

	BEGIN
    OPEN O_CURSOR FOR
    SELECT DIVISION_ID, DIVISION_NAME
    FROM 	SCM_MST_DIVISION
    WHERE VALID_YN = 'Y'
    ORDER BY DIVISION_ID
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

	END P_SYS0011_GET_DIVISION_DATA;
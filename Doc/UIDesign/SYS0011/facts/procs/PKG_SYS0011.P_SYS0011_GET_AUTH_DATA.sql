PROCEDURE P_SYS0011_GET_AUTH_DATA (
		P_SYSTEM_CD		IN  VARCHAR2
	  , O_CURSOR        OUT SYS_REFCURSOR
      , O_RESULT_CURSOR OUT SYS_REFCURSOR
	) IS
		--V_ERR_MSG 	VARCHAR2(4000);

/*
 * Program ID   : P_SYS0011_GET_AUTH_DATA
 * Description  : P_SYS0011_GET_AUTH_DATA
 * Program History
 *===========================================================================================================
 *   Date       In Charge      Description
 *===========================================================================================================
 * 2026.04.16   park.choyi     [PJ20264226] NextSCM Pilot 화면 및 메뉴 개발
 * 2026.11.26   POJ            권한 신청 목록 설명 칸 복원
 */

	BEGIN
    OPEN O_CURSOR FOR
      -- SELECT  G.USER_GR_ID
      --     , G.USER_GR_NM
      -- FROM  SCM_ADM_USER_GR_M G
      -- WHERE   G.USE_YN = 'Y'
      -- ORDER BY G.USER_GR_ID
      -- ;
      SELECT A.USER_GR_ID
           , A.USER_GR_NM
           , B.SEGMENT2        AS "DESC"   -- 2026.11.26 POJ 권한 신청 목록 설명 칸 복원
        FROM SCM_ADM_USER_GR_M A
           , SCM_ADM_LOOKUP_MASTER_DETAIL B   -- 2026.11.26 POJ 설명 칸 룩업 조인 복원 (START)
       WHERE A.USER_GR_ID = B.SEGMENT1(+)
         AND B.LOOKUP_TYPE(+) = 'AUTH_REQ_MAIL_SEND'   -- 2026.11.26 POJ (END)
         AND NOT EXISTS (SELECT 1
                           FROM SCM_ADM_LOOKUP_MASTER_DETAIL SA
                          WHERE SA.SEGMENT1 = A.USER_GR_ID
                            AND SA.LOOKUP_TYPE = 'REQ_NO_DISPLAY'
                            AND SA.VALID_YN = 'Y'
                        )
         AND A.USE_YN = 'Y'
         AND A.SYSTEM_CD IN (P_SYSTEM_CD, 'COMMON')
       ORDER BY A.USER_GR_ID
      ;
	  -- 2026.10.27 CIS SYSTEM_CD에 따른 그룹 리스트 조회
    OPEN O_RESULT_CURSOR FOR
      SELECT '0' AS CODE, 'SUCCESS' AS MSG, '0' AS EVENT FROM DUAL;

    EXCEPTION
        WHEN OTHERS THEN
            RAISE_APPLICATION_ERROR(-20001,
            '[' || $$PLSQL_UNIT || '] SQLCODE=' || TO_CHAR(SQLCODE) ||
            ' / SQLERRM=' || SQLERRM ||
            ' / BACKTRACE=' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE ||
            ' / PARAMS=' || '-' );

	END P_SYS0011_GET_AUTH_DATA;
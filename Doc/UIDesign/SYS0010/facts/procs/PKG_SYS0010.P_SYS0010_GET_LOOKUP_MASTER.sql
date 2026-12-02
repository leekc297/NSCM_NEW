PROCEDURE P_SYS0010_GET_LOOKUP_MASTER (
      P_LOOKUP_TYPE   IN  VARCHAR2
    , P_LOOKUP_GROUP  IN  VARCHAR2
    , P_VALID_YN      IN  VARCHAR2
    , O_RC1           OUT SYS_REFCURSOR
    , O_RESULT_CURSOR OUT SYS_REFCURSOR
	)
/*
 * Program ID   : P_SYS0010_GET_LOOKUP_MASTER
 * Description  : Lookup Master 조회(AS-IS : SCM0003_GET_LOOKUP_MASTER)
 * Program History
 *===========================================================================================================
 *   Date       In Charge      Description
 *===========================================================================================================
 * 2017/12/14   byunghunjung   Initial Release [PJ20170278] 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
 * 2026.04.13   park.choyi     [PJ20264226] NextSCM Pilot 화면 및 메뉴 개발
 */

IS
		--V_ERR_MSG 	VARCHAR2(4000);

	BEGIN
    OPEN O_RC1 FOR
        SELECT
              LOOKUP_TYPE AS LOOKUP_TYPE_KEY
            , LOOKUP_TYPE
            , DESCRIPTION
            , LOOKUP_GROUP
            , VALID_YN
            , SEGMENT1
            , SEGMENT2
            , SEGMENT3
            , SEGMENT4
            , SEGMENT5
            , ATTRIBUTE1
            , ATTRIBUTE2
            , ATTRIBUTE3
            , ATTRIBUTE4
            , ATTRIBUTE5
            , ATTRIBUTE6
            , ATTRIBUTE7
            , ATTRIBUTE8
            , ATTRIBUTE9
            , ATTRIBUTE10
            , ATTRIBUTE11
            , ATTRIBUTE12
            , ATTRIBUTE13
            , ATTRIBUTE14
            , ATTRIBUTE15
            , CREATED_BY
            , CREATION_DATE
            , LAST_UPDATED_BY
            , LAST_UPDATE_DATE
--        FROM SCM_MGR.SCM_ADM_LOOKUP_MASTER
        FROM SCM_ADM_LOOKUP_MASTER
        WHERE (TRIM(P_LOOKUP_TYPE)  IS NULL OR UPPER(LOOKUP_TYPE)  LIKE '%' || UPPER(TRIM(P_LOOKUP_TYPE)) || '%')
--          AND (TRIM(P_LOOKUP_GROUP) IS NULL OR LOOKUP_GROUP = TRIM(P_LOOKUP_GROUP))
--          AND (TRIM(P_VALID_YN)     IS NULL OR VALID_YN     = TRIM(P_VALID_YN))
          AND (TRIM(P_LOOKUP_GROUP) IS NULL OR LOOKUP_GROUP = UPPER(TRIM(P_LOOKUP_GROUP)))
          AND (TRIM(P_VALID_YN)     IS NULL OR VALID_YN     = UPPER(TRIM(P_VALID_YN)))
--        ORDER BY LOOKUP_TYPE;
        ORDER BY UPPER(REPLACE(REPLACE(LOOKUP_TYPE, '-', ''), '_', '/' || CHR(127)))
               , LENGTH(LOOKUP_TYPE)
               , LOOKUP_TYPE;

    OPEN O_RESULT_CURSOR FOR
        SELECT '0' AS CODE, 'SUCCESS' AS MSG, '0' AS EVENT
        FROM DUAL;

		EXCEPTION
		    WHEN OTHERS THEN
		        ROLLBACK;
		        RAISE_APPLICATION_ERROR(-20001,
		        '[' || $$PLSQL_UNIT || '] SQLCODE=' || TO_CHAR(SQLCODE) ||
		        ' / SQLERRM=' || SQLERRM ||
		        ' / BACKTRACE=' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE ||
		        ' / PARAMS=' || '-' );

	END P_SYS0010_GET_LOOKUP_MASTER;
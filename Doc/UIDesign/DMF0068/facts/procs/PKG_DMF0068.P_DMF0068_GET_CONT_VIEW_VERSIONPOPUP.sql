PROCEDURE P_DMF0068_GET_CONT_VIEW_VERSIONPOPUP
(
    P_START_YYYYMMDD    IN  VARCHAR2,
    P_END_YYYYMMDD      IN VARCHAR2,
    --P_CREATED_BY      IN VARCHAR2,
    P_DIVISION_ID       IN VARCHAR2,
    P_VERSION_TYPE      IN VARCHAR2,
    --P_VERSION_NO      IN VARCHAR2,
    P_DESCRIPTION       IN VARCHAR2,
    P_USER_ID           IN VARCHAR2,
    P_MENU_ID           IN VARCHAR2,

    O_RC1               OUT SYS_REFCURSOR,
    O_RESULT_CURSOR     OUT SYS_REFCURSOR
)
/***************************************************************************************************
 Program ID  : DMF0068_GET_CONT_VIEW_VERSIONPOPUP
 Description : Procedure 작성 가이드
 Usage       : Procedure 작성 시 참조하세요!
 Parameter   :

--------------------------------------------------------------------------------------------------
 Date        In Charge    Description
--------------------------------------------------------------------------------------------------
 2023/10/12	kjj			PJ20230691R  LGES SCM 역량 강화 위한 개선과제 이행 - 신규생성
**************************************************************************************************/
IS
    -- 예외처리 변수
    V_PROC_INPUT    VARCHAR2(4000 CHAR);
    V_BACKTRACE     VARCHAR2(4000 CHAR);
    V_SQL_CODE      VARCHAR2(100 CHAR);
    V_SQL_ERRMSG    VARCHAR2(1000 CHAR);
    V_LOG_TYPE      VARCHAR2(100 CHAR);
    V_LOG_MESSAGE   VARCHAR2(4000 CHAR);
    V_DESCRIPTION   VARCHAR2(4000 CHAR);
    N_LOG_COUNT     PLS_INTEGER := 0;
    D_EVENT_DATE    DATE        := SYSDATE;
    V_PROGRAM_NAME  VARCHAR2(150 CHAR) := $$PLSQL_UNIT;

BEGIN

    /*
       SELECT VERSION_NO AS CODE, VERSION_NO, VERSION_DESCRIPTION, VERSION_TYPE, VER_CRE_SEQ, YYYYMMDD, MAX(CREATED_BY), MAX(CREATION_DATE)
         FROM [dbo].[DM_MST_VERSION]  WITH(NOLOCK)
       WHERE (YYYYMMDD >= @p_start_yyyymmdd and YYYYMMDD <= @p_end_yyyymmdd)
          AND DIVISION_ID IN (SELECT token FROM dbo.String_Split(@p_division_id	,','))
          AND VERSION_TYPE IN (SELECT token FROM dbo.String_Split(@p_version_type	,','))
          AND Exists (Select * from dbo.UF_FX_String_Split (@p_version_no,',') as P Where [VERSION_NO] LIKE P.token +'%')
       GROUP BY VERSION_NO , VERSION_NO, VERSION_DESCRIPTION, VERSION_TYPE, VER_CRE_SEQ, YYYYMMDD
       ORDER BY CODE DESC, VERSION_NO DESC*/

    IF UTL_CALL_STACK.SUBPROGRAM(1).COUNT > 1 THEN
        V_PROGRAM_NAME := $$PLSQL_UNIT || '.' || UTL_CALL_STACK.SUBPROGRAM(1)(2);
    END IF;

    OPEN O_RC1 FOR
        SELECT A.VERSION_NO AS CODE
             , A.VERSION_NO
             , A.VERSION_DESCRIPTION
             , A.VERSION_TYPE
             , A.VER_CRE_SEQ
             , A.YYYYMMDD
             , A.CREATED_BY
             , TO_CHAR(A.CREATION_DATE, 'YYYY-MM-DD') AS CREATION_DATE
             , NVL(EDY.EDIT_YN, 'N') AS EDIT_YN
        FROM  SCM_MGR.DM_MDF_VERSION A
              LEFT OUTER JOIN SCM_MGR.SCM_ADM_USER_MNU_EDIT_AUTH_V EDY
                   ON EDY.USER_ID = P_USER_ID
                  AND EDY.MNU_ID  = P_MENU_ID
                  AND EDY.UNIT_ID = A.DIVISION_ID
        WHERE A.DIVISION_ID = P_DIVISION_ID
          AND A.YYYYMMDD BETWEEN P_START_YYYYMMDD AND P_END_YYYYMMDD
          AND A.VERSION_TYPE = P_VERSION_TYPE
          AND A.VERSION_DESCRIPTION LIKE '%' || P_DESCRIPTION || '%'
          AND A.SEND_YN <> 'D'
          AND (A.ATTRIBUTE1 IS NULL OR A.ATTRIBUTE1 <> 'MOVE')   -- 2026-07-30 정정: NVL(x,'')<>'MOVE' 는 x가 NULL이면 항상 FALSE → 행 누락
        ORDER BY A.VERSION_NO DESC, A.VERSION_NO DESC;

    -- 결과코드 반환
    OPEN O_RESULT_CURSOR FOR
        SELECT '0' AS CODE, 'SUCCESS' AS MSG, CASE WHEN 1 = 2 THEN '-' ELSE NULL END AS EVENT FROM DUAL;

EXCEPTION
    WHEN OTHERS THEN
        V_LOG_TYPE    := 'ERROR';
        V_LOG_MESSAGE := 'EXCEPTION';
        V_DESCRIPTION := '';
        D_EVENT_DATE  := SYSDATE;
        V_SQL_CODE    := TO_CHAR(SQLCODE);
        V_SQL_ERRMSG  := SQLERRM;
        V_PROC_INPUT  := JSON_OBJECT(
            'P_START_YYYYMMDD' VALUE P_START_YYYYMMDD,
            'P_END_YYYYMMDD'   VALUE P_END_YYYYMMDD,
            'P_DIVISION_ID'    VALUE P_DIVISION_ID,
            'P_VERSION_TYPE'   VALUE P_VERSION_TYPE,
            'P_DESCRIPTION'    VALUE P_DESCRIPTION,
            'P_USER_ID'        VALUE P_USER_ID,
            'P_MENU_ID'        VALUE P_MENU_ID
        );
        V_BACKTRACE := DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;

        BEGIN
            SCM_MGR.PR_SCM_SYS_LOG_BATCH(
                V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE,
                V_DESCRIPTION, D_EVENT_DATE, V_PROC_INPUT,
                V_SQL_CODE, V_SQL_ERRMSG, V_BACKTRACE
            );
        END;

        RAISE_APPLICATION_ERROR(-20001,
            '[' || V_PROGRAM_NAME || '] SQLCODE=' || V_SQL_CODE ||
            ' / SQLERRM=' || V_SQL_ERRMSG ||
            ' / BACKTRACE=' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE ||
            ' / PARAMS=' || V_PROC_INPUT
        );
END P_DMF0068_GET_CONT_VIEW_VERSIONPOPUP;
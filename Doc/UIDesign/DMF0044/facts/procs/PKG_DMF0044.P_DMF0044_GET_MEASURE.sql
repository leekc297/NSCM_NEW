PROCEDURE P_DMF0044_GET_MEASURE
(
    P_DATA_TYPE       IN VARCHAR2,
    P_USER_ID         IN VARCHAR2, -- For EditYn
    P_MNU_ID          IN VARCHAR2, -- For EditYn
    O_RC1             OUT SYS_REFCURSOR,
    O_RESULT_CURSOR   OUT SYS_REFCURSOR
)
/*
 * Program ID   : DMF0044_GET_MDF_REPORTS_DATA
 * Description  :  MDF Reports 메인 데이터 조회
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2020/01/20	HWI1993		Initial Release -- COMMON 을 사용하지 않기 위해 새로 생성함. ( COMMON 의 DMF0044_MDF_MEASURE_ETC 와 동일 )
 * 2026.03.20   jcnam        [PJ20264226] NextSCM Pilot 설계 및 개발
*/
IS

    /* ── EXCEPTION 블록 필수 변수 ── */
    V_PROC_INPUT    VARCHAR2(4000 CHAR);
    V_BACKTRACE     VARCHAR2(4000 CHAR);
    V_SQL_CODE      VARCHAR2(100 CHAR);
    V_SQL_ERRMSG    VARCHAR2(1000 CHAR);
    V_LOG_TYPE      VARCHAR2(100 CHAR);
    V_LOG_MESSAGE   VARCHAR2(4000 CHAR);
    V_DESCRIPTION   VARCHAR2(4000 CHAR);
    N_LOG_COUNT     PLS_INTEGER := 0;
    D_EVENT_DATE    DATE := SYSDATE;

BEGIN

    /* ── 시작 로그 ── */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## START of procedure ##########';
    V_DESCRIPTION := '';
    D_EVENT_DATE  := SYSDATE;
    BEGIN SCM_MGR.PR_SCM_SYS_LOG_BATCH($$PLSQL_UNIT, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE); END;

    /* ── 메인 조회 결과 반환 (O_RC1) ── */
    OPEN O_RC1 FOR
    -- MSRDUP 2026-08-10: 권한뷰 INNER JOIN 이 행을 곱해 measure 2행 → 16행이 되던 결함.
    --   (measure DIVISION_ID 콤마목록 8개 × 사용자 보유 권한 8행 = 8배 복제. 권한 많을수록 심함)
    --   EDIT_YN 한 컬럼을 얻으려던 조인을 EXISTS(노출 필터) + MAX 스칼라(EDIT_YN)로 분리한다.
    --   MAX 는 보유 권한 합집합('Y' 우선) — AUTHUNION 정책과 정합.
    SELECT
            COLUMN_NAME  AS CODE
            , COLUMN_LABEL_NAME  AS NAME
            , NVL((SELECT MAX(T2.EDIT_YN)
                     FROM SCM_ADM_USER_MNU_EDIT_AUTH_V T2
                    WHERE T2.USER_ID = P_USER_ID
                      AND T2.MNU_ID = P_MNU_ID
                      AND T2.UNIT_TP_CD = 'D'
                      AND T2.UNIT_ID IN (
                          SELECT TRIM(REGEXP_SUBSTR(T1.DIVISION_ID, '[^,]+', 1, LEVEL))
                          FROM   DUAL
                          CONNECT BY REGEXP_SUBSTR(T1.DIVISION_ID, '[^,]+', 1, LEVEL) IS NOT NULL
                      )), 'N') AS EDIT_YN
    FROM SCM_MST_SHEET_MEASURE T1

    WHERE  1 = 1
    AND    PROGRAM_ID  = 'DMF0044'
    AND    SHEET_NAME  = 'MDF Reports'
    AND    COLUMN_NAME IN ('SalesAmt_KRW', 'SalesAmt_LOC')
    AND    EXISTS (SELECT 1 FROM SCM_ADM_USER_MNU_EDIT_AUTH_V T2
                    WHERE T2.USER_ID = P_USER_ID
                      AND T2.MNU_ID = P_MNU_ID
                      AND T2.UNIT_TP_CD = 'D'
                      AND T2.UNIT_ID IN (
                          SELECT TRIM(REGEXP_SUBSTR(T1.DIVISION_ID, '[^,]+', 1, LEVEL))
                          FROM   DUAL
                          CONNECT BY REGEXP_SUBSTR(T1.DIVISION_ID, '[^,]+', 1, LEVEL) IS NOT NULL
                      ))
    ORDER BY SORT_ORDER_NO;

    /* ── 프로시저 처리 결과 반환 (O_RESULT_CURSOR) — 조회 성공 ── */
    OPEN O_RESULT_CURSOR FOR
    SELECT '0' AS CODE, 'SUCCESS' AS MSG, CASE WHEN 1 = 2 THEN '-' ELSE NULL END AS EVENT FROM DUAL;

    /* ── 종료 로그 ── */
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := '';
    D_EVENT_DATE  := SYSDATE;
    BEGIN SCM_MGR.PR_SCM_SYS_LOG_BATCH($$PLSQL_UNIT, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE); END;

EXCEPTION
    WHEN OTHERS THEN
        -- 1) 트랜잭션이 있으면 ROLLBACK
        ROLLBACK;

        -- 2) 에러 정보 캡처
        V_LOG_TYPE    := 'ERROR';
        V_LOG_MESSAGE := 'EXCEPTION';
        V_DESCRIPTION := '';
        D_EVENT_DATE  := SYSDATE;
        V_SQL_CODE    := TO_CHAR(SQLCODE);
        V_SQL_ERRMSG  := SQLERRM;
        V_PROC_INPUT  := JSON_OBJECT(
            'P_DATA_TYPE' VALUE P_DATA_TYPE,
            'P_USER_ID'   VALUE P_USER_ID,
            'P_MNU_ID'   VALUE P_MNU_ID
        );
        V_BACKTRACE   := DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;

        -- 3) 에러 로그 기록
        BEGIN
            SCM_MGR.PR_SCM_SYS_LOG_BATCH(
                $$PLSQL_UNIT, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE,
                V_DESCRIPTION, D_EVENT_DATE, V_PROC_INPUT,
                V_SQL_CODE, V_SQL_ERRMSG, V_BACKTRACE
            );
        END;

        -- 4) 에러 전파 (O_RESULT_CURSOR 미오픈)
        RAISE_APPLICATION_ERROR(-20001,
          '[' || $$PLSQL_UNIT || '] SQLCODE=' || V_SQL_CODE ||
          ' / SQLERRM=' || V_SQL_ERRMSG ||
          ' / BACKTRACE=' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE ||
          ' / PARAMS=' || V_PROC_INPUT
        );
END P_DMF0044_GET_MEASURE;
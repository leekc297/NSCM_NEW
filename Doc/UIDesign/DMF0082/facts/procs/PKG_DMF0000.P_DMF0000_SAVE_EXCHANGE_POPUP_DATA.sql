PROCEDURE P_DMF0000_SAVE_EXCHANGE_POPUP_DATA
(
      P_ACTIVE_FLAG            IN VARCHAR2
    , P_DIVISION_ID            IN VARCHAR2
    , P_YYYYMMDD               IN VARCHAR2
    , P_CURRENCY               IN VARCHAR2
    , P_UNIT_CURRENCY          IN VARCHAR2
    , P_EXCHANGE_PRICE         IN VARCHAR2
    , P_CREATED_BY             IN VARCHAR2
    , P_LAST_UPDATED_BY        IN VARCHAR2
    , O_RESULT_CURSOR          OUT SYS_REFCURSOR
)
AS
/*====================================================================================================
 * Description  : 사용자 환율 관리 프로그램 (개발기준, Sales Price,Sales Plan,Fcst&Price에서 사용)
 * Program ID  : DMF0000_GET_EXCHANGE_POPUP_DATA
 * Usage       : DM_MST_EXCHANGE_RATE TABLE INSERT/UPDATE/DELETE
 * Parameter   :
 *====================================================================================================
 *	  Date		In Charge		Description
 *====================================================================================================
 * 2025.04.24	dsiol			[PJ2025-50188]소형 매출계획 동기화 개선 고도화 : 사용자 환율 관리 프로그램
 * 								DMF0042_SAVE_DM_BP_EXCHANGE_RATE 참고 해서 만듬
 * 2026.03.16  jcnam            [PJ20264226] NextSCM Pilot 설계 및 개발
 *===================================================================================================*/

    -- EXCEPTION 블록 필수 변수
    V_PROC_INPUT    VARCHAR2(4000 CHAR);
    V_BACKTRACE     VARCHAR2(4000 CHAR);
    V_SQL_CODE      VARCHAR2(100 CHAR);
    V_SQL_ERRMSG    VARCHAR2(1000 CHAR);
    V_LOG_TYPE      VARCHAR2(100 CHAR);
    V_LOG_MESSAGE   VARCHAR2(4000 CHAR);
    V_DESCRIPTION   VARCHAR2(4000 CHAR);
    N_LOG_COUNT     PLS_INTEGER := 0;
    D_EVENT_DATE    DATE := SYSDATE;

    ---------------------------------------------------------------------------------
    -- 스플릿관련 변수
    ---------------------------------------------------------------------------------
    V_RECV_ACTIVE_FLAG  VARCHAR2(4000 CHAR);

    V_ACTIVE_FLAG       VARCHAR2(4000 CHAR);
    V_DIVISION_ID       VARCHAR2(4000 CHAR);
    V_YYYYMMDD          VARCHAR2(4000 CHAR);
    V_CURRENCY          VARCHAR2(4000 CHAR);
    V_UNIT_CURRENCY     VARCHAR2(4000 CHAR);
    V_EXCHANGE_PRICE    VARCHAR2(4000 CHAR);
    V_CREATED_BY        VARCHAR2(4000 CHAR);
    V_LAST_UPDATED_BY   VARCHAR2(4000 CHAR);

    V_DELIMITER         VARCHAR2(1 CHAR) := '^';

    -- 파싱용 로컬 복사본 (IN 파라미터는 수정 불가하므로)
    V_P_ACTIVE_FLAG     VARCHAR2(4000 CHAR);
    V_P_DIVISION_ID     VARCHAR2(4000 CHAR);
    V_P_YYYYMMDD        VARCHAR2(4000 CHAR);
    V_P_CURRENCY        VARCHAR2(4000 CHAR);
    V_P_UNIT_CURRENCY   VARCHAR2(4000 CHAR);
    V_P_EXCHANGE_PRICE  VARCHAR2(4000 CHAR);
    V_P_CREATED_BY      VARCHAR2(4000 CHAR);
    V_P_LAST_UPDATED_BY VARCHAR2(4000 CHAR);

    V_IDX_AF            PLS_INTEGER;
    V_IDX_DI            PLS_INTEGER;
    V_IDX_YM            PLS_INTEGER;
    V_IDX_CR            PLS_INTEGER;
    V_IDX_UC            PLS_INTEGER;
    V_IDX_EP            PLS_INTEGER;
    V_IDX_CB            PLS_INTEGER;
    V_IDX_LU            PLS_INTEGER;

    N_DELETE_COUNT      PLS_INTEGER := 0;
    N_MERGE_COUNT       PLS_INTEGER := 0;

    V_EXISTS            PLS_INTEGER := 0;

    V_RC1               SYS_REFCURSOR;

BEGIN

    -- ================================================================
    -- GTT 초기화
    -- ================================================================
    EXECUTE IMMEDIATE 'TRUNCATE TABLE SCM_MGR.GT_D000_RESULTS';
    -- EXECUTE IMMEDIATE 'ALTER SESSION SET GLOBAL_TEMP_TABLE_STATS = SESSION';

    -- ================================================================
    -- START 로그
    -- ================================================================
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := '';
    D_EVENT_DATE  := SYSDATE;
    BEGIN SCM_MGR.PR_SCM_SYS_LOG_BATCH($$PLSQL_UNIT, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE); END;

    ---------------------------------------------------------------------------------
    -- recv init
    ---------------------------------------------------------------------------------
    V_RECV_ACTIVE_FLAG := P_ACTIVE_FLAG;

    V_ACTIVE_FLAG     := NULL;
    V_DIVISION_ID     := NULL;
    V_YYYYMMDD        := NULL;
    V_CURRENCY        := NULL;
    V_UNIT_CURRENCY   := NULL;
    V_EXCHANGE_PRICE  := NULL;
    V_CREATED_BY      := NULL;
    V_LAST_UPDATED_BY := NULL;

    ---------------------------------------------------------------------------------
    -- 마지막 데이터 처리를 위한 구분자 추가
    ---------------------------------------------------------------------------------
    V_P_ACTIVE_FLAG     := RTRIM(P_ACTIVE_FLAG)     || '^';
    V_P_DIVISION_ID     := RTRIM(P_DIVISION_ID)     || '^';
    V_P_YYYYMMDD        := RTRIM(P_YYYYMMDD)        || '^';
    V_P_CURRENCY        := RTRIM(P_CURRENCY)        || '^';
    V_P_UNIT_CURRENCY   := RTRIM(P_UNIT_CURRENCY)   || '^';
    V_P_EXCHANGE_PRICE  := RTRIM(P_EXCHANGE_PRICE)  || '^';
    V_P_CREATED_BY      := RTRIM(P_CREATED_BY)      || '^';
    V_P_LAST_UPDATED_BY := RTRIM(P_LAST_UPDATED_BY) || '^';

    ---------------------------------------------------------------------------------
    -- GT_D000_RESULTS 테이블에 split후 insert (START)
    ---------------------------------------------------------------------------------
    WHILE LENGTH(V_P_DIVISION_ID) > 0
    LOOP
        V_IDX_AF := INSTR(V_P_ACTIVE_FLAG,     '^');
        V_IDX_DI := INSTR(V_P_DIVISION_ID,     '^');
        V_IDX_YM := INSTR(V_P_YYYYMMDD,        '^');
        V_IDX_CR := INSTR(V_P_CURRENCY,        '^');
        V_IDX_UC := INSTR(V_P_UNIT_CURRENCY,   '^');
        V_IDX_EP := INSTR(V_P_EXCHANGE_PRICE,  '^');
        V_IDX_CB := INSTR(V_P_CREATED_BY,      '^');
        V_IDX_LU := INSTR(V_P_LAST_UPDATED_BY, '^');

        IF V_IDX_DI > 0 THEN
            V_ACTIVE_FLAG     := SUBSTR(V_P_ACTIVE_FLAG,     1, V_IDX_AF - 1);
            V_P_ACTIVE_FLAG   := SUBSTR(V_P_ACTIVE_FLAG,     V_IDX_AF + 1);

            V_DIVISION_ID     := SUBSTR(V_P_DIVISION_ID,     1, V_IDX_DI - 1);
            V_P_DIVISION_ID   := SUBSTR(V_P_DIVISION_ID,     V_IDX_DI + 1);

            V_YYYYMMDD        := SUBSTR(V_P_YYYYMMDD,        1, V_IDX_YM - 1);
            V_P_YYYYMMDD      := SUBSTR(V_P_YYYYMMDD,        V_IDX_YM + 1);

            V_CURRENCY        := SUBSTR(V_P_CURRENCY,        1, V_IDX_CR - 1);
            V_P_CURRENCY      := SUBSTR(V_P_CURRENCY,        V_IDX_CR + 1);

            V_UNIT_CURRENCY   := SUBSTR(V_P_UNIT_CURRENCY,   1, V_IDX_UC - 1);
            V_P_UNIT_CURRENCY := SUBSTR(V_P_UNIT_CURRENCY,   V_IDX_UC + 1);

            V_EXCHANGE_PRICE  := SUBSTR(V_P_EXCHANGE_PRICE,  1, V_IDX_EP - 1);
            V_P_EXCHANGE_PRICE:= SUBSTR(V_P_EXCHANGE_PRICE,  V_IDX_EP + 1);

            V_CREATED_BY      := SUBSTR(V_P_CREATED_BY,      1, V_IDX_CB - 1);
            V_P_CREATED_BY    := SUBSTR(V_P_CREATED_BY,      V_IDX_CB + 1);

            V_LAST_UPDATED_BY := SUBSTR(V_P_LAST_UPDATED_BY, 1, V_IDX_LU - 1);
            V_P_LAST_UPDATED_BY := SUBSTR(V_P_LAST_UPDATED_BY, V_IDX_LU + 1);

            --■■■■■■■■■■ 40 Validation 필요 대상 : UNIT_CURRENCY 유무
            IF V_UNIT_CURRENCY IS NULL OR V_UNIT_CURRENCY = '' THEN
                V_LOG_TYPE    := 'END';
                V_LOG_MESSAGE := '########## END of procedure ##########';
                V_DESCRIPTION := 'Unit이 입력되어있지 않습니다.' || CHR(10) || CHR(13) || 'LOOKUP : CURRENCY_LIST 에서 통화를 등록해주세요.';
                D_EVENT_DATE  := SYSDATE;
                BEGIN SCM_MGR.PR_SCM_SYS_LOG_BATCH($$PLSQL_UNIT, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE); END;

                OPEN O_RESULT_CURSOR FOR
                SELECT '-1' AS CODE, 'ERR_RTN: - Validation Check' AS MSG, V_DESCRIPTION AS EVENT FROM DUAL;
                RETURN;
            END IF;

            --■■■■■■■■■■ 40 Validation 필요 대상 : EXCHANGE_PRICE는 0보다 커야 한다. (음수거나 0이면 안됨)
            IF NVL(TO_NUMBER(V_EXCHANGE_PRICE), 0) <= 0 THEN
                V_LOG_TYPE    := 'END';
                V_LOG_MESSAGE := '########## END of procedure ##########';
                V_DESCRIPTION := '0 보다 크게 입력 해주세요.';
                D_EVENT_DATE  := SYSDATE;
                BEGIN SCM_MGR.PR_SCM_SYS_LOG_BATCH($$PLSQL_UNIT, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE); END;

                OPEN O_RESULT_CURSOR FOR
                SELECT '-1' AS CODE, 'ERR_RTN: - Validation Check' AS MSG, V_DESCRIPTION AS EVENT FROM DUAL;
                RETURN;
            END IF;

            INSERT INTO SCM_MGR.GT_D000_RESULTS
                ( ACTIVE_FLAG, DIVISION_ID, YYYYMMDD, CURRENCY, UNIT_CURRENCY, EXCHANGE_PRICE, CREATED_BY, LAST_UPDATED_BY )
            VALUES
                ( V_ACTIVE_FLAG, V_DIVISION_ID, V_YYYYMMDD, V_CURRENCY, V_UNIT_CURRENCY, V_EXCHANGE_PRICE, V_CREATED_BY, V_LAST_UPDATED_BY );

        ELSE
            V_DIVISION_ID   := V_P_DIVISION_ID;
            V_P_DIVISION_ID := NULL;

            INSERT INTO SCM_MGR.GT_D000_RESULTS
                ( ACTIVE_FLAG, DIVISION_ID, YYYYMMDD, CURRENCY, UNIT_CURRENCY, EXCHANGE_PRICE, CREATED_BY, LAST_UPDATED_BY )
            VALUES
                ( V_ACTIVE_FLAG, V_DIVISION_ID, V_YYYYMMDD, V_CURRENCY, V_UNIT_CURRENCY, V_EXCHANGE_PRICE, V_CREATED_BY, V_LAST_UPDATED_BY );
        END IF;

        -- Division_id Null Validation
        BEGIN
            SELECT 1 INTO V_EXISTS FROM DUAL
            WHERE EXISTS (
                SELECT 1 FROM SCM_MST_DIVISION WHERE 1 = 1 AND DIVISION_ID = V_DIVISION_ID
            );
        EXCEPTION
            WHEN NO_DATA_FOUND THEN
                V_LOG_TYPE    := 'END';
                V_LOG_MESSAGE := '########## END of procedure ##########';
                V_DESCRIPTION := 'Division 값이 존재하지 않습니다.';
                D_EVENT_DATE  := SYSDATE;
                BEGIN SCM_MGR.PR_SCM_SYS_LOG_BATCH($$PLSQL_UNIT, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE); END;

                OPEN O_RESULT_CURSOR FOR
                SELECT '-1' AS CODE, 'ERR_RTN: - Validation Check' AS MSG, V_DESCRIPTION AS EVENT FROM DUAL;
                RETURN;
        END;

    END LOOP;
    ---------------------------------------------------------------------------------
    -- GT_D000_RESULTS 테이블에 split후 insert (END)
    ---------------------------------------------------------------------------------

    -- GTT COMMIT (ON COMMIT PRESERVE ROWS)
    COMMIT;

    -- GTT 통계 수집
    DBMS_STATS.GATHER_TABLE_STATS(
        ownname          => 'SCM_MGR',
        tabname          => 'GT_D000_RESULTS',
        estimate_percent => DBMS_STATS.AUTO_SAMPLE_SIZE,
        method_opt       => 'FOR ALL COLUMNS SIZE 1'
    );

    ---------------------------------------------------------------------------------
    --■■■■■■■■■■ Validation Check : 중복된 데이터 확인 (START)
    ---------------------------------------------------------------------------------
    BEGIN
        SELECT 1 INTO V_EXISTS FROM DUAL
        WHERE EXISTS (
            SELECT 1
            FROM DM_MST_EXCHANGE_RATE A
            INNER JOIN SCM_MGR.GT_D000_RESULTS B
                    ON A.DIVISION_ID   = B.DIVISION_ID
                   AND A.YYYYMMDD      = B.YYYYMMDD
                   AND A.CURRENCY      = B.CURRENCY
                   AND A.UNIT_CURRENCY = B.UNIT_CURRENCY
            WHERE B.ACTIVE_FLAG = 'I'
        );

        -- 존재하면 중복
        V_LOG_TYPE    := 'END';
        V_LOG_MESSAGE := '########## END of procedure ##########';
        V_DESCRIPTION := '중복된 데이터가 존재 합니다.';
        D_EVENT_DATE  := SYSDATE;
        BEGIN SCM_MGR.PR_SCM_SYS_LOG_BATCH($$PLSQL_UNIT, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE); END;

        OPEN O_RESULT_CURSOR FOR
        SELECT '-1' AS CODE, 'ERR_RTN: - Validation Check' AS MSG, V_DESCRIPTION AS EVENT FROM DUAL;
        RETURN;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            NULL; -- 중복 없음 → 정상 진행
    END;
    ---------------------------------------------------------------------------------
    --■■■■■■■■■■ Validation Check : 중복된 데이터 확인 (END)
    ---------------------------------------------------------------------------------

    ---------------------------------------------------------------------------------
    -- DELETE (START)
    ---------------------------------------------------------------------------------
    DELETE
    FROM DM_MST_EXCHANGE_RATE
    WHERE EXISTS (
        SELECT 1 FROM SCM_MGR.GT_D000_RESULTS R
        WHERE R.ACTIVE_FLAG = 'D'
        AND DM_MST_EXCHANGE_RATE.DIVISION_ID   = R.DIVISION_ID
        AND DM_MST_EXCHANGE_RATE.YYYYMMDD      = R.YYYYMMDD
        AND DM_MST_EXCHANGE_RATE.CURRENCY      = R.CURRENCY
        AND DM_MST_EXCHANGE_RATE.UNIT_CURRENCY = R.UNIT_CURRENCY
    );

    N_DELETE_COUNT := SQL%ROWCOUNT;
    ---------------------------------------------------------------------------------
    -- DELETE (END)
    ---------------------------------------------------------------------------------

    ---------------------------------------------------------------------------------
    -- UPDATE, INSERT (START)
    ---------------------------------------------------------------------------------
    MERGE INTO DM_MST_EXCHANGE_RATE A
    USING (
        SELECT DIVISION_ID, YYYYMMDD, CURRENCY, UNIT_CURRENCY
             , MAX(EXCHANGE_PRICE)  AS EXCHANGE_PRICE
             , MAX(CREATED_BY)      AS CREATED_BY
             , MAX(LAST_UPDATED_BY) AS LAST_UPDATED_BY
        FROM  SCM_MGR.GT_D000_RESULTS
        WHERE ACTIVE_FLAG <> 'D'   -- DELETE값이 아닌경우만
        GROUP BY DIVISION_ID, YYYYMMDD, CURRENCY, UNIT_CURRENCY
    ) B
        ON (    A.DIVISION_ID   = B.DIVISION_ID
            AND A.YYYYMMDD      = B.YYYYMMDD
            AND A.CURRENCY      = B.CURRENCY
            AND A.UNIT_CURRENCY = B.UNIT_CURRENCY )
    WHEN MATCHED THEN
    UPDATE SET A.EXCHANGE_PRICE   = B.EXCHANGE_PRICE
             , A.LAST_UPDATED_BY  = B.LAST_UPDATED_BY
             , A.LAST_UPDATE_DATE = SYSDATE
    WHEN NOT MATCHED THEN
    INSERT ( DIVISION_ID, YYYYMMDD, CURRENCY, UNIT_CURRENCY, EXCHANGE_PRICE, CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE )
    VALUES ( B.DIVISION_ID, B.YYYYMMDD, B.CURRENCY, B.UNIT_CURRENCY, B.EXCHANGE_PRICE, B.CREATED_BY, SYSDATE, B.LAST_UPDATED_BY, SYSDATE );

    N_MERGE_COUNT := SQL%ROWCOUNT;

    INSERT INTO DM_MST_EXCHANGE_RATE_H
    ( HISTORY_SEQ
    , DIVISION_ID, YYYYMMDD, CURRENCY, UNIT_CURRENCY, EXCHANGE_PRICE
    , CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE )
    SELECT SEQ1_DM_MST_EXCHANGE_RATE.NEXTVAL
         , T.DIVISION_ID, T.YYYYMMDD, T.CURRENCY, T.UNIT_CURRENCY, T.EXCHANGE_PRICE
         , T.CREATED_BY, SYSDATE AS CREATION_DATE, T.LAST_UPDATED_BY, SYSDATE AS LAST_UPDATE_DATE
    FROM (
        SELECT DIVISION_ID, YYYYMMDD, CURRENCY, UNIT_CURRENCY
             , MAX(EXCHANGE_PRICE)  AS EXCHANGE_PRICE
             , MAX(CREATED_BY)      AS CREATED_BY
             , MAX(LAST_UPDATED_BY) AS LAST_UPDATED_BY
        FROM SCM_MGR.GT_D000_RESULTS
        WHERE ACTIVE_FLAG <> 'D'
        GROUP BY DIVISION_ID, YYYYMMDD, CURRENCY, UNIT_CURRENCY
    ) T;

    N_MERGE_COUNT := N_MERGE_COUNT + SQL%ROWCOUNT;

    ---------------------------------------------------------------------------------
    -- 저장이 성공한 이후에 실행되는 프로시저 (START)
    ---------------------------------------------------------------------------------
    -- 환율이 변경되면, Sales Price, Sales Plan AMT 가 같이 업데이트 되어야 한다.
    -- 환율화면에서 환율이 변경되면 아래 2개의 프로시저가  호출되어야 한다.

    -- Sales Price Update
    SCM_MGR.PKG_DMF0020.P_DMF0020_SAVE_SCM_MST_FUTURE_PRICE_CONVERSION(V_DIVISION_ID, V_RC1);

    -- Sales Plan Update
    SCM_MGR.PR_DM_ANL_SALES_PLAN_AMT_CREATE_LOCAL_KRW(V_DIVISION_ID, 'EXCHANGE_RATE_UI');
    
    ---------------------------------------------------------------------------------
    -- 저장이 성공한 이후에 실행되는 프로시저 (END)
    ---------------------------------------------------------------------------------

    -- COMMIT
    IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
        COMMIT;
    END IF;

    -- ================================================================
    -- DML 성공 O_RESULT_CURSOR (Case 3 표준 패턴)
    -- ================================================================
    N_LOG_COUNT := N_DELETE_COUNT + N_MERGE_COUNT;

    OPEN O_RESULT_CURSOR FOR
    SELECT '0' AS CODE, 'SUCCESS' AS MSG, TO_CHAR(N_LOG_COUNT) AS EVENT FROM DUAL;

    -- ================================================================
    -- END 로그
    -- ================================================================
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := 'delete_count: ' || TO_CHAR(N_DELETE_COUNT) || ' / merge_count: ' || TO_CHAR(N_MERGE_COUNT);
    D_EVENT_DATE  := SYSDATE;
    BEGIN SCM_MGR.PR_SCM_SYS_LOG_BATCH($$PLSQL_UNIT, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE); END;

EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;

        V_LOG_TYPE    := 'ERROR';
        V_LOG_MESSAGE := 'EXCEPTION';
        V_DESCRIPTION := '';
        D_EVENT_DATE  := SYSDATE;
        V_SQL_CODE    := TO_CHAR(SQLCODE);
        V_SQL_ERRMSG  := SQLERRM;
        V_PROC_INPUT  := JSON_OBJECT(
            'P_ACTIVE_FLAG'     VALUE P_ACTIVE_FLAG,
            'P_DIVISION_ID'     VALUE P_DIVISION_ID,
            'P_YYYYMMDD'        VALUE P_YYYYMMDD,
            'P_CURRENCY'        VALUE P_CURRENCY,
            'P_UNIT_CURRENCY'   VALUE P_UNIT_CURRENCY,
            'P_EXCHANGE_PRICE'  VALUE P_EXCHANGE_PRICE,
            'P_CREATED_BY'      VALUE P_CREATED_BY,
            'P_LAST_UPDATED_BY' VALUE P_LAST_UPDATED_BY
        );
        V_BACKTRACE   := DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;

        BEGIN
            SCM_MGR.PR_SCM_SYS_LOG_BATCH(
                $$PLSQL_UNIT, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE,
                V_DESCRIPTION, D_EVENT_DATE, V_PROC_INPUT,
                V_SQL_CODE, V_SQL_ERRMSG, V_BACKTRACE
            );
        END;

        RAISE_APPLICATION_ERROR(-20001,
          '[' || $$PLSQL_UNIT || '] SQLCODE=' || V_SQL_CODE ||
          ' / SQLERRM=' || V_SQL_ERRMSG ||
          ' / BACKTRACE=' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE ||
          ' / PARAMS=' || V_PROC_INPUT
        );
        RAISE;
END P_DMF0000_SAVE_EXCHANGE_POPUP_DATA;
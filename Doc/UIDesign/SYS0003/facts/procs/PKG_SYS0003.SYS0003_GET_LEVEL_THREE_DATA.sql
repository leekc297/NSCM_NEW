PROCEDURE SYS0003_GET_LEVEL_THREE_DATA (
        P_MNU_ID        IN      VARCHAR2,
        P_LANG_CD       IN      VARCHAR2,
        O_CURSOR        OUT     SYS_REFCURSOR,
        O_RESULT_CURSOR OUT     SYS_REFCURSOR,
        P_SYSTEM_CD     IN      VARCHAR2 DEFAULT NULL
    ) IS
        V_LEVEL_ONE_MNU_ID VARCHAR2(100);
    BEGIN

        SELECT  UPPR_MNU_ID
        INTO    V_LEVEL_ONE_MNU_ID
        FROM    SCM_ADM_MNU_M
        WHERE   MNU_LV_NO = 2
        AND     MNU_ID = P_MNU_ID
        ;

        OPEN O_CURSOR FOR
            SELECT  V_LEVEL_ONE_MNU_ID  AS LEVEL_ONE_MNU_ID
                  , P_MNU_ID            AS LEVEL_TWO_MNU_ID
                  , M.MNU_ID
                  , M.UPPR_MNU_ID
                  , M.MNU_URL
                  , M.ROUTE_PATH
                  , M.SYS_MNUL_URL
                  , M.MNU_MSG_ID
                  , MSG.MSG_NM          AS MNU_MSG_NM
                  , M.MNU_DESC
                  , M.SORT_ORD
                  , M.MNU_LV_NO
                  , M.MNU_TP_CD
                  , M.UNIT_TP_CD
                  , M.USE_YN
                  , M.N01_ATR_CTN
                  , M.N02_ATR_CTN
                  , M.N03_ATR_CTN
                  , M.N04_ATR_CTN
                  , M.N05_ATR_CTN
                  , M.N06_ATR_CTN
                  , M.N07_ATR_CTN
                  , M.N08_ATR_CTN
                  , M.N09_ATR_CTN
                  , M.N10_ATR_CTN
                  , M.CREATED_BY
                  , M.CREATION_DATE
                  , M.LAST_UPDATED_BY
                  , M.LAST_UPDATE_DATE
            FROM    SCM_ADM_MNU_M M
                LEFT JOIN SCM_ADM_MSG_M MSG
                    ON  1=1
                    AND MSG.MSG_TP_CD = 'MNU'
                    AND MSG.USE_YN = 'Y'
                    AND MSG.LANG_CD = P_LANG_CD
                    AND MSG.MSG_ID = M.MNU_MSG_ID
            WHERE   MNU_LV_NO = 3
            AND NVL(M.N01_ATR_CTN, 'NSCM') IN (NVL(P_SYSTEM_CD, 'NSCM'), 'COMMON')
            AND     M.UPPR_MNU_ID = P_MNU_ID
            ORDER BY SORT_ORD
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

    END SYS0003_GET_LEVEL_THREE_DATA;
CREATE OR REPLACE PACKAGE BODY SCM_MGR.PKG_SCP0030_SN AS
    FUNCTION F_SPLIT_LIST
    (
        P_STR         IN VARCHAR2
      , P_KEEP_EMPTY  IN VARCHAR2
    )
    RETURN T_STR_TAB
    IS
        V_TAB    T_STR_TAB := T_STR_TAB();
        V_POS    PLS_INTEGER := 1;
        V_IDX    PLS_INTEGER;
        V_TOKEN  VARCHAR2(4000);
    BEGIN
        IF P_STR IS NULL THEN
            IF P_KEEP_EMPTY = 'Y' THEN
                V_TAB.EXTEND;
                V_TAB(V_TAB.COUNT) := NULL;
            END IF;
            RETURN V_TAB;
        END IF;

        LOOP
            V_IDX := INSTR(P_STR, ',', V_POS);
            IF V_IDX = 0 THEN
                V_TOKEN := SUBSTR(P_STR, V_POS);
            ELSE
                V_TOKEN := SUBSTR(P_STR, V_POS, V_IDX - V_POS);
            END IF;
            V_TOKEN := UPPER(TRIM(V_TOKEN));

            IF V_TOKEN IS NOT NULL OR P_KEEP_EMPTY = 'Y' THEN
                V_TAB.EXTEND;
                V_TAB(V_TAB.COUNT) := V_TOKEN;
            END IF;

            EXIT WHEN V_IDX = 0;
            V_POS := V_IDX + 1;
        END LOOP;

        RETURN V_TAB;
    END F_SPLIT_LIST;

    FUNCTION F_USE_LIST
    (
        P_STR  IN VARCHAR2
    )
    RETURN VARCHAR2
    IS
    BEGIN
        IF TRIM(P_STR) IS NULL OR UPPER(TRIM(P_STR)) = 'ALL' THEN
            RETURN 'N';
        END IF;
        RETURN 'Y';
    END F_USE_LIST;

    FUNCTION F_TO_YYYYMMDD
    (
        P_VAL  IN VARCHAR2
    )
    RETURN VARCHAR2
    IS
    BEGIN
        IF REGEXP_LIKE(P_VAL, '^[0-9]{4}-[0-9]{2}-[0-9]{2}') THEN
            RETURN SUBSTR(REPLACE(P_VAL, '-', ''), 1, 8);
        END IF;
        RETURN P_VAL;
    END F_TO_YYYYMMDD;

    FUNCTION F_TO_INT
    (
        P_VAL  IN VARCHAR2
    )
    RETURN NUMBER
    IS
    BEGIN
        IF P_VAL IS NULL THEN
            RETURN 0;
        END IF;
        IF NOT REGEXP_LIKE(P_VAL, '^[+-]?[0-9]+$') THEN
            RAISE_APPLICATION_ERROR(-20245, 'Conversion failed when converting the nvarchar value ''' || P_VAL || ''' to data type int.');
        END IF;
        RETURN TO_NUMBER(P_VAL);
    END F_TO_INT;

    FUNCTION F_TO_DEC
    (
        P_VAL     IN VARCHAR2
      , P_EXISTS  IN VARCHAR2
    )
    RETURN NUMBER
    IS
    BEGIN
        IF P_EXISTS = 'N' THEN
            RETURN NULL;
        END IF;
        IF P_VAL IS NULL OR NOT REGEXP_LIKE(P_VAL, '^[+-]?([0-9]+\.?[0-9]*|\.[0-9]+)$') THEN
            RAISE_APPLICATION_ERROR(-20814, 'Error converting data type nvarchar to numeric.');
        END IF;
        RETURN TO_NUMBER(P_VAL);
    END F_TO_DEC;

    PROCEDURE P_SCP_MST_BOD_ITEM_HIST
    (
        P_SEQ               IN NUMBER
      , P_BOD_ID            IN VARCHAR2
      , P_DIVISION_ID       IN VARCHAR2
      , P_ITEM_ID           IN VARCHAR2
      , P_PRIORITY          IN NUMBER
      , P_FROM_YYYYMMDD     IN VARCHAR2
      , P_TO_YYYYMMDD       IN VARCHAR2
      , P_SAFETY_STOCK      IN NUMBER
      , P_VALID_YN          IN VARCHAR2
      , P_CREATED_BY        IN VARCHAR2
      , P_CREATION_DATE     IN DATE
      , P_LAST_UPDATED_BY   IN VARCHAR2
      , P_LAST_UPDATE_DATE  IN DATE
    )
    IS
    BEGIN
        INSERT
          INTO SCP_MST_BOD_ITEM_H
             ( HISTORY_SEQ
             , SEQ
             , DIVISION_ID
             , BOD_ID
             , ITEM_ID
             , PRIORITY
             , FROM_YYYYMMDD
             , TO_YYYYMMDD
             , SAFETY_STOCK
             , VALID_YN
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE
             , HISTORY_CREATION_DATE
             )
        VALUES
             ( SEQ1_SCP_MST_BOD_ITEM_H.NEXTVAL
             , P_SEQ
             , P_DIVISION_ID
             , P_BOD_ID
             , P_ITEM_ID
             , P_PRIORITY
             , P_FROM_YYYYMMDD
             , P_TO_YYYYMMDD
             , P_SAFETY_STOCK
             , P_VALID_YN
             , P_CREATED_BY
             , P_CREATION_DATE
             , P_LAST_UPDATED_BY
             , P_LAST_UPDATE_DATE
             , SYSDATE
             );
    END P_SCP_MST_BOD_ITEM_HIST;

    PROCEDURE P_SCP0030_GET_BOD_ITEM
    (
        P_DIVISION_ID     IN  VARCHAR2
      , P_FROM_SITE       IN  VARCHAR2
      , P_TO_SITE         IN  VARCHAR2
      , P_INCOTERMS       IN  VARCHAR2
      , P_TRANS_MODE      IN  VARCHAR2
      , P_ITEM_ID         IN  VARCHAR2
      , P_NICK_NAME       IN  VARCHAR2
      , P_VALID           IN  VARCHAR2
      , P_USER_ID         IN  VARCHAR2
      , P_MENU_ID         IN  VARCHAR2
      , O_RC1             OUT SYS_REFCURSOR
      , O_RESULT_CURSOR   OUT SYS_REFCURSOR
    )
    IS
        V_DIV_USE      VARCHAR2(1)   := F_USE_LIST(P_DIVISION_ID);
        V_FROM_USE     VARCHAR2(1)   := F_USE_LIST(P_FROM_SITE);
        V_TO_USE       VARCHAR2(1)   := F_USE_LIST(P_TO_SITE);
        V_INCO_USE     VARCHAR2(1)   := F_USE_LIST(P_INCOTERMS);
        V_TRANS_USE    VARCHAR2(1)   := F_USE_LIST(P_TRANS_MODE);
        V_ITEM_USE     VARCHAR2(1)   := F_USE_LIST(P_ITEM_ID);
        V_DIV_TAB      T_STR_TAB     := F_SPLIT_LIST(P_DIVISION_ID, 'N');
        V_FROM_TAB     T_STR_TAB     := F_SPLIT_LIST(P_FROM_SITE, 'N');
        V_TO_TAB       T_STR_TAB     := F_SPLIT_LIST(P_TO_SITE, 'N');
        V_INCO_TAB     T_STR_TAB     := F_SPLIT_LIST(P_INCOTERMS, 'N');
        V_TRANS_TAB    T_STR_TAB     := F_SPLIT_LIST(P_TRANS_MODE, 'N');
        V_ITEM_TAB     T_STR_TAB     := F_SPLIT_LIST(P_ITEM_ID, 'N');
        V_EXC_MODE     VARCHAR2(1);
        V_VALID        VARCHAR2(4 CHAR);
        V_NICK_NAME    VARCHAR2(4000);
    BEGIN
        IF V_ITEM_USE = 'N' THEN
            V_ITEM_TAB := T_STR_TAB(NULL);
        END IF;

        V_EXC_MODE := CASE WHEN TRIM(P_DIVISION_ID) IS NULL THEN 'N'
                           WHEN UPPER(TRIM(P_DIVISION_ID)) = 'ALL' THEN 'A'
                           ELSE 'L'
                      END;

        V_VALID := CASE WHEN UPPER(TRIM(P_VALID)) = 'ALL' THEN NULL
                        ELSE UPPER(TRIM(SUBSTR(P_VALID, 1, 1)))
                   END;

        V_NICK_NAME := CASE WHEN TRIM(P_NICK_NAME) IS NULL
                              OR UPPER(TRIM(P_NICK_NAME)) = 'ALL' THEN NULL
                            ELSE UPPER(P_NICK_NAME)
                       END;

        OPEN O_RC1 FOR
        SELECT S.SEQ, S.DIVISION_ID, S.CUSTOMER, S.FROM_SITE_CODE, S.FROM_CITY, S.TO_SITE_CODE, S.TO_CITY, S.INCOTERMS, S.SAFETY_STOCK, S.TRANSPORT_MODE, S.ITEM_ID, S.NICK_NAME, S.FROM_YYYYMMDD, S.TO_YYYYMMDD, S.PRIORITY, S.BOD_ITEM_VALID, S.BOD_VALID, S.ROUTE_VALID, S.ROUTE_ID, S.DAYS_MON, S.DAYS_TUE, S.DAYS_WED, S.DAYS_THU, S.DAYS_FRI, S.DAYS_SAT, S.DAYS_SUN, S.LEAD_TIME, S.CREATED_BY, S.CREATION_DATE, S.LAST_UPDATED_BY, S.LAST_UPDATE_DATE, S.BOD_ID, S.ORG_FROM_YYYYMMDD, S.ORG_TO_YYYYMMDD, S.MERGE_DATE, S.Y, S.COMPANY_ID
          FROM ZT_SCP0030_SNAP S
         WHERE EXISTS (SELECT 1 FROM TABLE(V_ITEM_TAB) SE
                        WHERE UPPER(S.ITEM_ID)  LIKE '%' || SE.COLUMN_VALUE || '%'
                           OR UPPER(S.NICK_RAW) LIKE '%' || SE.COLUMN_VALUE || '%')
           AND (V_EXC_MODE = 'N'
                OR NOT EXISTS (SELECT 1 FROM ZT_SCP0030_EXC X
                                WHERE X.ITEM_ID = S.ITEM_ID
                                  AND (V_EXC_MODE = 'A' OR X.DIVISION_ID IN (SELECT COLUMN_VALUE FROM TABLE(V_DIV_TAB)))))
           AND (V_DIV_USE = 'N' OR S.DIVISION_ID IN (SELECT COLUMN_VALUE FROM TABLE(V_DIV_TAB)))
           AND (V_VALID IS NULL OR UPPER(S.BOD_ITEM_VALID) = V_VALID)
           AND (V_FROM_USE = 'N' OR UPPER(S.FROM_SITE_CODE) IN (SELECT COLUMN_VALUE FROM TABLE(V_FROM_TAB)))
           AND (V_TO_USE = 'N' OR UPPER(S.TO_SITE_CODE) IN (SELECT COLUMN_VALUE FROM TABLE(V_TO_TAB)))
           AND (V_INCO_USE = 'N' OR UPPER(S.INCOTERMS) IN (SELECT COLUMN_VALUE FROM TABLE(V_INCO_TAB)))
           AND (V_TRANS_USE = 'N' OR UPPER(S.TRANSPORT_MODE) IN (SELECT COLUMN_VALUE FROM TABLE(V_TRANS_TAB)))
           AND (V_NICK_NAME IS NULL OR UPPER(S.NICK_NAME) LIKE '%' || V_NICK_NAME || '%')
         ORDER BY S.SORT_NO;

        OPEN O_RESULT_CURSOR FOR
        SELECT '0' AS CODE, 'SUCCESS' AS MSG, '0' AS EVENT FROM DUAL;
    END P_SCP0030_GET_BOD_ITEM;
END PKG_SCP0030_SN;
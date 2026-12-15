PACKAGE BODY PKG_SCP0030_PT
IS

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
        SELECT IA.SEQ
             , IA.DIVISION_ID
             , IA.CUSTOMER
             , IA.FROM_SITE_CODE
             , IA.FROM_CITY
             , IA.TO_SITE_CODE
             , IA.TO_CITY
             , IA.INCOTERMS
             , IA.SAFETY_STOCK
             , IA.TRANSPORT_MODE
             , IA.ITEM_ID
             , IA.NICK_NAME
             , IA.FROM_YYYYMMDD
             , IA.TO_YYYYMMDD
             , IA.PRIORITY
             , IA.BOD_ITEM_VALID
             , IA.BOD_VALID
             , IA.ROUTE_VALID
             , IA.ROUTE_ID
             , IA.DAYS_MON
             , IA.DAYS_TUE
             , IA.DAYS_WED
             , IA.DAYS_THU
             , IA.DAYS_FRI
             , IA.DAYS_SAT
             , IA.DAYS_SUN
             , IA.LEAD_TIME
             , IA.CREATED_BY
             , IA.CREATION_DATE
             , IA.LAST_UPDATED_BY
             , IA.LAST_UPDATE_DATE
             , IA.BOD_ID
             , IA.ORG_FROM_YYYYMMDD
             , IA.ORG_TO_YYYYMMDD
             , IA.MERGE_DATE
             , CAST(NULL AS VARCHAR2(1000 CHAR)) AS Y
             , IA.COMPANY_ID
          --  2026.11.27 AJS (START)
          FROM (SELECT /*+ LEADING(B XH XD C XF XG XB XA) USE_HASH(XH XD C XF XG XB XA) SWAP_JOIN_INPUTS(XD) SWAP_JOIN_INPUTS(C) SWAP_JOIN_INPUTS(XF) SWAP_JOIN_INPUTS(XG) SWAP_JOIN_INPUTS(XB) SWAP_JOIN_INPUTS(XA) NO_MERGE(XA) NO_MERGE(XB) NO_MERGE(XD) NO_MERGE(XF) NO_MERGE(XG) NO_MERGE(XH) NO_EXPAND OPT_PARAM('optimizer_index_cost_adj' 10000) */
                       XH.SEQ
                     , XH.DIVISION_ID
                     , NVL(XF.END_CUSTOMER, '-') AS CUSTOMER
          --  2026.11.27 AJS (END)
                     , B.FROM_SITE AS FROM_SITE_CODE
                     , XB.COMPANY_ID
--                   , E.CITY AS FROM_CITY  --  2026.11.27 AJS
                     , XG.CITY AS FROM_CITY  --  2026.11.27 AJS
                     , B.TO_SITE AS TO_SITE_CODE
                     , XA.CITY AS TO_CITY
                     , B.INCOTERMS
--                   , A.SAFETY_STOCK  --  2026.11.27 AJS
                     , XH.SAFETY_STOCK  --  2026.11.27 AJS
                     , C.TRANSPORT_MODE
                     --  2026.11.27 AJS (START)
                     , XH.ITEM_ID
                     , NVL(XH.NICK_NAME, '-') AS NICK_NAME
                     --  2026.11.27 AJS (END)
                     --  2026.11.27 AJS (START)
--                   , XC.EXC_YN  --  2026.11.27 AJS
                     , XH.EXC_YN  --  2026.11.27 AJS
                     --  2026.11.27 AJS (END)
                     --  2026.11.27 AJS (START)
--                   , A.PRIORITY
                     , TO_DATE(XH.FROM_YYYYMMDD, 'YYYYMMDD') AS FROM_YYYYMMDD
                     , TO_DATE(XH.TO_YYYYMMDD, 'YYYYMMDD') AS TO_YYYYMMDD
                     , XH.PRIORITY
                     , XH.VALID_YN AS BOD_ITEM_VALID
                     --  2026.11.27 AJS (END)
                     , B.VALID_YN AS BOD_VALID
                     , C.VALID_YN AS ROUTE_VALID
                     , C.ROUTE_ID
                     , C.DAYS_MON
                     , C.DAYS_TUE
                     , C.DAYS_WED
                     , C.DAYS_THU
                     , C.DAYS_FRI
                     , C.DAYS_SAT
                     , C.DAYS_SUN
                     , XD.LT_TOTAL AS LEAD_TIME
                    -- 2025.04.07 kimcd PJ20249548R  LGES SCP역량 강화를 위한 기준정보PSI엔진 기능개선 - LEAD TIME 조회 안 되어서 SCP_MST_BOD_V를 SCP_MST_BOD_N_V 로 변경
                     --  2026.11.27 AJS (START)
--                   , A.CREATED_BY
--                   , A.CREATION_DATE
--                   , A.LAST_UPDATED_BY
--                   , A.LAST_UPDATE_DATE
                     , XH.CREATED_BY
                     , XH.CREATION_DATE
                     , XH.LAST_UPDATED_BY
                     , XH.LAST_UPDATE_DATE
                     --  2026.11.27 AJS (END)
                     , B.BOD_ID
                     --  2026.11.27 AJS (START)
                     , XH.FROM_YYYYMMDD AS ORG_FROM_YYYYMMDD
                     , XH.TO_YYYYMMDD AS ORG_TO_YYYYMMDD
                     , XH.FROM_YYYYMMDD || XH.TO_YYYYMMDD AS MERGE_DATE
                  FROM (SELECT /*+ LEADING(A XC) USE_HASH(XC) SWAP_JOIN_INPUTS(XC) NO_MERGE(XC) */
                               A.SEQ
                             , A.DIVISION_ID
                             , A.BOD_ID
                             , A.SAFETY_STOCK
                             , A.ITEM_ID
                             , XC.NICK_NAME
                             , XC.EXC_YN
                             , A.FROM_YYYYMMDD
                             , A.TO_YYYYMMDD
                             , A.PRIORITY
                             , A.VALID_YN
                             , A.CREATED_BY
                             , A.CREATION_DATE
                             , A.LAST_UPDATED_BY
                             , A.LAST_UPDATE_DATE
                          FROM SCP_MST_BOD_ITEM A
                     --  2026.11.27 AJS (START)
--                        FROM SCM_MST_ITEM_SN
--                       WHERE NICK_NAME IS NOT NULL
--                       GROUP BY ITEM_ID
                             , (SELECT SC.ITEM_ID
                                     , MAX(SC.NICK_NAME) AS NICK_NAME
                                     , MAX(SC.EXC_YN)    AS EXC_YN
                                  FROM (SELECT SA.DIVISION_ID
                                             , SA.ITEM_ID
                                             , MAX(SA.NICK_NAME) AS NICK_NAME
                                             , CASE WHEN V_EXC_MODE <> 'N'
                                                     AND (V_EXC_MODE = 'A' OR SA.DIVISION_ID IN (SELECT COLUMN_VALUE FROM TABLE(V_DIV_TAB)))
                                                     AND MAX(CASE WHEN SB.CLASS_ID IS NOT NULL AND SA.ACTIVE_FLAG = 'N' THEN 1 ELSE 0 END) = 1
                                                     AND MAX(CASE WHEN SB.CLASS_ID IS NOT NULL AND SA.ACTIVE_FLAG = 'Y' THEN 1 ELSE 0 END) = 0
                                                    THEN 'Y'
                                               END AS EXC_YN
                                          FROM SCM_MST_ITEM_SN SA
                                             , SCM_MST_ITEM_CLASS_SN SB
                                         WHERE SA.ITEM_CLASS  = SB.CLASS_ID(+)
                                           --  2026.12.08 AJS (START)
                                           /* 2026.12.15 [E20261215-SCP0030ITEMIN] (START) BOD ITEM 품목 목록(9,267건)을 먼저 묶어 품목 마스터와 연결. 연결 작업 메모리 96MB -> 2MB, 품목 조건 조회 0.76 -> 0.64초
                                           AND EXISTS (SELECT 1
                                                         FROM SCP_MST_BOD_ITEM SD
                                                        WHERE SD.ITEM_ID = SA.ITEM_ID)
                                           */
                                           AND SA.ITEM_ID IN (SELECT SD.ITEM_ID
                                                                FROM SCP_MST_BOD_ITEM SD
                                                               WHERE ROWNUM >= 1  /* 품목 목록을 먼저 묶게 함 */
                                                               GROUP BY SD.ITEM_ID)
                                           /* 2026.12.15 [E20261215-SCP0030ITEMIN] (END) */
                                           --  2026.12.08 AJS (END)
                                           AND SB.USE_FLAG(+) = 'Y'
                                         GROUP BY SA.DIVISION_ID
                                                , SA.ITEM_ID
                                       ) SC
                                 GROUP BY SC.ITEM_ID
                     --  2026.11.27 AJS (END)
                               ) XC
                         WHERE A.ITEM_ID = XC.ITEM_ID(+)
                           AND EXISTS (SELECT 1
                                         FROM TABLE(V_ITEM_TAB) SE
                                        WHERE UPPER(A.ITEM_ID)   LIKE '%' || SE.COLUMN_VALUE || '%'
                                           OR UPPER(XC.NICK_NAME) LIKE '%' || SE.COLUMN_VALUE || '%')
                           AND XC.EXC_YN IS NULL
                           AND (V_DIV_USE = 'N' OR A.DIVISION_ID IN (SELECT COLUMN_VALUE FROM TABLE(V_DIV_TAB)))
                           AND (V_VALID IS NULL OR UPPER(A.VALID_YN) = V_VALID)
                       ) XH
                     --  2026.11.27 AJS (END)
                     , SCP_MST_BOD B
                     , SCP_MST_DISTRIBUTION_ROUTE C
                     --  2026.11.27 AJS (START)
                     , (SELECT DISTINCT
                               DIVISION_ID
                             , UPPER(SCM_SITE_ID) AS SITE_KEY
                             , END_CUSTOMER
                          FROM SCM_MST_SITE
                       ) XF
                     , (SELECT DISTINCT
                               DIVISION_ID
                             , UPPER(SCM_SITE_ID) AS SITE_KEY
                             , CITY
                          FROM SCM_MST_SITE
                       ) XG
                     --  2026.11.27 AJS (END)
                     , (SELECT DISTINCT
                               UPPER(SCM_SITE_ID) AS SITE_KEY
                             , CITY
                          FROM SCM_MST_SITE
                       ) XA
                     , (SELECT UPPER(SCM_SITE_ID) AS SITE_KEY
                             , MAX(COMPANY_ID) AS COMPANY_ID
                          FROM SCM_MST_SITE
                         GROUP BY UPPER(SCM_SITE_ID)
                       ) XB
                     --  2026.11.27 AJS (START)
--                   --  2026.11.27 AJS (START)
--                   --  2026.11.27 AJS (END)
                     , (SELECT DISTINCT
                               DIVISION_ID
                     --  2026.11.27 AJS (END)
                             , BOD_ID
                             , LT_TOTAL
                             --  2026.11.27 AJS (START)
                             --  2026.11.27 AJS (END)
                          FROM SCP_MST_BOD_N_V
                       ) XD
                 --  2026.11.27 AJS (START)
                 WHERE XH.BOD_ID = B.BOD_ID
                 --  2026.11.27 AJS (END)
                   AND B.ROUTE_ID = C.ROUTE_ID(+)
                   --  2026.11.27 AJS (START)
                   AND XH.DIVISION_ID = XF.DIVISION_ID(+)
                   AND UPPER(B.TO_SITE) = XF.SITE_KEY(+)
                   AND XH.DIVISION_ID = XG.DIVISION_ID(+)
                   AND UPPER(B.FROM_SITE) = XG.SITE_KEY(+)
                   --  2026.11.27 AJS (END)
                   AND UPPER(B.TO_SITE) = XA.SITE_KEY(+)
                   AND UPPER(B.FROM_SITE) = XB.SITE_KEY(+)
                   --  2026.11.27 AJS (START)
                   --  2026.11.27 AJS (END)
                   AND B.DIVISION_ID = XD.DIVISION_ID(+)
                   AND B.BOD_ID = XD.BOD_ID(+)
                   --  2026.11.27 AJS (START)
                   --  2026.11.27 AJS (END)
                   AND (V_FROM_USE = 'N' OR UPPER(B.FROM_SITE) IN (SELECT COLUMN_VALUE FROM TABLE(V_FROM_TAB)))
                   AND (V_TO_USE = 'N' OR UPPER(B.TO_SITE) IN (SELECT COLUMN_VALUE FROM TABLE(V_TO_TAB)))
                   AND (V_INCO_USE = 'N' OR UPPER(B.INCOTERMS) IN (SELECT COLUMN_VALUE FROM TABLE(V_INCO_TAB)))
                   AND (V_TRANS_USE = 'N' OR UPPER(C.TRANSPORT_MODE) IN (SELECT COLUMN_VALUE FROM TABLE(V_TRANS_TAB)))
--  2026.11.27 AJS (START)
--  2026.11.27 AJS (END)
                   --  2026.11.27 AJS (START)
                   --  2026.11.27 AJS (END)
                   /* 2026.10.15 [E20261015-SCP0030ITEMJOIN] (END) */
                   --  2026.11.27 AJS (START)
                   --  2026.11.27 AJS (END)
               ) IA
         --  2026.11.27 AJS (START)
         WHERE IA.EXC_YN IS NULL
         --  2026.11.27 AJS (END)
           AND (V_NICK_NAME IS NULL OR UPPER(IA.NICK_NAME) LIKE '%' || V_NICK_NAME || '%')
         ORDER BY UPPER(TRANSLATE(IA.DIVISION_ID, '_-', '/')) NULLS FIRST
                , UPPER(TRANSLATE(IA.ITEM_ID, '_-', '/')) NULLS FIRST
                , UPPER(TRANSLATE(IA.FROM_SITE_CODE, '_-', '/')) NULLS FIRST
                , UPPER(TRANSLATE(IA.TO_SITE_CODE, '_-', '/')) NULLS FIRST
                , UPPER(TRANSLATE(IA.TRANSPORT_MODE, '_-', '/')) NULLS FIRST
                , IA.SEQ;

        OPEN O_RESULT_CURSOR FOR
        SELECT '0' AS CODE
             , 'SUCCESS' AS MSG
             , '0' AS EVENT
          FROM DUAL;
    END P_SCP0030_GET_BOD_ITEM;

    PROCEDURE P_SCP0030_GET_BOD_EXCLUDED_ITEM
    (
        P_DIVISION_ID     IN  VARCHAR2
      , P_FROM_SITE       IN  VARCHAR2
      , P_TO_SITE         IN  VARCHAR2
      , P_INCOTERMS       IN  VARCHAR2
      , P_TRANS_MODE      IN  VARCHAR2
      , P_ITEM_ID         IN  VARCHAR2
      , P_NICK_NAME       IN  VARCHAR2
      , P_VALID           IN  VARCHAR2
      , P_PLAN_GROUP_ID   IN  VARCHAR2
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
        V_DIV_TAB      T_STR_TAB     := F_SPLIT_LIST(P_DIVISION_ID, 'N');
        V_FROM_TAB     T_STR_TAB     := F_SPLIT_LIST(P_FROM_SITE, 'N');
        V_TO_TAB       T_STR_TAB     := F_SPLIT_LIST(P_TO_SITE, 'N');
        V_INCO_TAB     T_STR_TAB     := F_SPLIT_LIST(P_INCOTERMS, 'N');
        V_TRANS_TAB    T_STR_TAB     := F_SPLIT_LIST(P_TRANS_MODE, 'N');
        V_ITEM_TAB     T_STR_TAB     := F_SPLIT_LIST(P_ITEM_ID, 'Y');
        V_NICK_TAB     T_STR_TAB     := F_SPLIT_LIST(P_NICK_NAME, 'Y');
        V_VALID        VARCHAR2(4 CHAR);
    BEGIN
        V_VALID := CASE WHEN UPPER(TRIM(P_VALID)) = 'ALL' THEN NULL
                        ELSE UPPER(TRIM(SUBSTR(P_VALID, 1, 1)))
                   END;

        OPEN O_RC1 FOR
        SELECT IA.DIVISION_ID
             , IA.OPMZ_PLAN_GR_NAME
             , IA.ITEM_ID
             , IA.NICK_NAME
             , IA.BOD_ID
             , IA.FROM_SITE_NAME
             , IA.TO_SITE_NAME
             , IA.INCOTERMS
             , IA.TRANSPORT_MODE
             , IA.BOD_EX_FROM_YYYYMMDD
             , IA.BOD_EX_TO_YYYYMMDD
             , IA.VALID_YN
             , IA.LAST_UPDATED_BY
             , IA.LAST_UPDATE_DATE
             , IA.DIVISION_ID || '|' || IA.ITEM_ID || '|' || IA.BOD_ID || '|' || IA.ORG_BOD_EX_FROM_YYYYMMDD || '|' || IA.ORG_BOD_EX_TO_YYYYMMDD AS PRE_KEY_VALUES
          FROM (SELECT XC.DIVISION_ID
                     , XC.OPMZ_PLAN_GR_NAME
                     , XC.ITEM_ID
                     , XC.NICK_NAME
                     , XC.BOD_ID
                     , XC.FROM_SITE_NAME
                     , XC.TO_SITE_NAME
                     , XC.INCOTERMS
                     , XC.TRANSPORT_MODE
                     , XC.BOD_EX_FROM_YYYYMMDD
                     , XC.BOD_EX_TO_YYYYMMDD
                     , XC.VALID_YN
                     , XC.LAST_UPDATED_BY
                     , XC.LAST_UPDATE_DATE
                     , XC.ORG_BOD_EX_FROM_YYYYMMDD
                     , XC.ORG_BOD_EX_TO_YYYYMMDD
                     , XC.FROM_SITE
                     , XC.TO_SITE
                  FROM (
                SELECT A.DIVISION_ID
                     , ' ' AS OPMZ_PLAN_GR_NAME
                     , A.ITEM_ID
                     , G.NICK_NAME
                     , A.BOD_ID
                     , D.SITE_DESCRIPTION AS FROM_SITE_NAME
                     , E.SITE_DESCRIPTION AS TO_SITE_NAME
                     , C.INCOTERMS
                     , F.TRANSPORT_MODE
                     , TO_DATE(A.BOD_EX_FROM_YYYYMMDD, 'YYYYMMDD') AS BOD_EX_FROM_YYYYMMDD
                     , TO_DATE(A.BOD_EX_TO_YYYYMMDD, 'YYYYMMDD') AS BOD_EX_TO_YYYYMMDD
                     , A.VALID_YN
                     , A.LAST_UPDATED_BY
                     , A.LAST_UPDATE_DATE
                     , A.BOD_EX_FROM_YYYYMMDD AS ORG_BOD_EX_FROM_YYYYMMDD
                     , A.BOD_EX_TO_YYYYMMDD AS ORG_BOD_EX_TO_YYYYMMDD
                     , C.FROM_SITE
                     , C.TO_SITE
                     , ROW_NUMBER() OVER (PARTITION BY A.DIVISION_ID
                                                     , A.ITEM_ID
                                                     , A.BOD_ID
                                                     , A.BOD_EX_FROM_YYYYMMDD
                                                     , A.BOD_EX_TO_YYYYMMDD
                                                     , UPPER(G.NICK_NAME)
                                                     , UPPER(D.SITE_DESCRIPTION)
                                                     , UPPER(E.SITE_DESCRIPTION)
                                                     , UPPER(C.INCOTERMS)
                                                     , UPPER(F.TRANSPORT_MODE)
                                                     , UPPER(C.FROM_SITE)
                                                     , UPPER(C.TO_SITE)
                                              ORDER BY DECODE(E.DIVISION_ID, A.DIVISION_ID, 0, 1)
                                                     , E.SITE_DESCRIPTION
                                                     , D.SITE_DESCRIPTION
                                                     , C.TO_SITE
                                                     , C.FROM_SITE) AS RN
                  FROM SCP_OPMZ_BOD_EXCLUDED_ITEM A
                     , SCP_MST_BOD_ITEM B
                     , SCP_MST_BOD C
                     , SCM_MST_SITE D
                     , SCM_MST_SITE E
                     , SCP_MST_DISTRIBUTION_ROUTE F
                     , SCP_MST_FINAL_ITEM G
                 WHERE B.DIVISION_ID = A.DIVISION_ID
                   AND B.ITEM_ID = A.ITEM_ID
                   AND B.BOD_ID = A.BOD_ID
                   AND C.BOD_ID = B.BOD_ID
                   AND UPPER(D.SCM_SITE_ID) = UPPER(C.FROM_SITE)
                   AND D.DIVISION_ID = B.DIVISION_ID
                   AND UPPER(E.SCM_SITE_ID) = UPPER(C.TO_SITE)
                   -- E20260511-000181 BOD ITEM-Excluded Item Tab 조회저장 로직 수정요청 주석처리.
                   --AND ST.SITE_TYPE ='SALES'
                   AND F.ROUTE_ID = C.ROUTE_ID
                   AND G.DIVISION_ID = A.DIVISION_ID
                   AND G.ITEM_ID = A.ITEM_ID
                   AND D.SITE_TYPE = 'PLANT'
                       ) XC
                 WHERE XC.RN = 1
               ) IA
             , (SELECT DISTINCT
                       '%' || CASE WHEN UPPER(TRIM(COLUMN_VALUE)) = 'ALL' THEN NULL
                                   ELSE COLUMN_VALUE END || '%' AS TST
                  FROM TABLE(V_ITEM_TAB)
               ) XA
             , (SELECT DISTINCT
                       '%' || CASE WHEN UPPER(TRIM(COLUMN_VALUE)) = 'ALL' THEN NULL
                                   ELSE COLUMN_VALUE END || '%' AS TST
                  FROM TABLE(V_NICK_TAB)
               ) XB
         WHERE (UPPER(IA.ITEM_ID) LIKE XA.TST OR UPPER(IA.NICK_NAME) LIKE XA.TST)
           AND UPPER(IA.NICK_NAME) LIKE XB.TST
           AND (V_DIV_USE = 'N' OR IA.DIVISION_ID IN (SELECT COLUMN_VALUE FROM TABLE(V_DIV_TAB)))
           AND (V_INCO_USE = 'N' OR UPPER(IA.INCOTERMS) IN (SELECT COLUMN_VALUE FROM TABLE(V_INCO_TAB)))
           AND (V_TRANS_USE = 'N' OR UPPER(IA.TRANSPORT_MODE) IN (SELECT COLUMN_VALUE FROM TABLE(V_TRANS_TAB)))
           AND (V_FROM_USE = 'N' OR UPPER(IA.FROM_SITE) IN (SELECT COLUMN_VALUE FROM TABLE(V_FROM_TAB)))
           AND (V_TO_USE = 'N' OR UPPER(IA.TO_SITE) IN (SELECT COLUMN_VALUE FROM TABLE(V_TO_TAB)))
           AND (V_VALID IS NULL OR UPPER(IA.VALID_YN) = V_VALID);

        OPEN O_RESULT_CURSOR FOR
        SELECT '0' AS CODE
             , 'SUCCESS' AS MSG
             , '0' AS EVENT
          FROM DUAL;
    END P_SCP0030_GET_BOD_EXCLUDED_ITEM;

    PROCEDURE P_SCP0030_SAVE_BOD_ITEM
    (
        P_DATA            IN  CLOB
      , P_USER_ID         IN  VARCHAR2
      , O_RESULT_CURSOR   OUT SYS_REFCURSOR
    )
    IS
        V_PROGRAM_NAME   VARCHAR2(150)  := 'SCP0030_SAVE_BOM_ITEM';
        V_UNIT_NAME      VARCHAR2(150)  := 'PKG_SCP0030.P_SCP0030_SAVE_BOD_ITEM';
        V_WORKING_TIME   DATE;
        V_LOOP_CNT       PLS_INTEGER    := 0;
        V_SEQ            NUMBER(19);
        V_PRIORITY       NUMBER;
        V_SAFETY_STOCK   NUMBER;
        V_DIVISION_ID    VARCHAR2(4000);
        V_BOD_ID         VARCHAR2(4000);
        V_ITEM_ID        VARCHAR2(4000);
        V_FROM_YYYYMMDD  VARCHAR2(4000);
        V_TO_YYYYMMDD    VARCHAR2(4000);
        V_COMMITTED      VARCHAR2(1)    := 'N';
        V_ERR_MSG        VARCHAR2(4000);
    BEGIN
        SAVEPOINT SP_SCP0030_SAVE_BOD_ITEM;
        V_WORKING_TIME := SYSDATE;

        /* 시작 LOG */
        PR_SCM_SYS_LOG_BATCH_CALL_TRAN(V_PROGRAM_NAME, 'START', 0, '########## Start of procedure ##########', '', SYSDATE);

        FOR R IN (SELECT UPPER(TRIM(JT.CRUD_TYPE)) AS CRUD_TYPE
                       , TRIM(JT.SEQ) AS SEQ
                       , TRIM(JT.BOD_ID) AS BOD_ID
                       , TRIM(JT.DIVISION_ID) AS DIVISION_ID
                       , TRIM(JT.ITEM_ID) AS ITEM_ID
                       , TRIM(JT.PRIORITY) AS PRIORITY
                       , TRIM(JT.FROM_YYYYMMDD) AS FROM_YYYYMMDD
                       , TRIM(JT.TO_YYYYMMDD) AS TO_YYYYMMDD
                       , TRIM(JT.SAFETY_STOCK) AS SAFETY_STOCK
                       , DECODE(JT.SAFETY_STOCK_EXISTS, 'true', 'Y', 'N') AS SAFETY_STOCK_EXISTS
                       , TRIM(JT.BOD_ITEM_VALID) AS BOD_ITEM_VALID
                    FROM JSON_TABLE(P_DATA, '$[*]' ERROR ON ERROR
                             COLUMNS ( CRUD_TYPE            VARCHAR2(4000) PATH '$."CRUD_TYPE"'
                                     , SEQ                  VARCHAR2(4000) PATH '$."SEQ"'
                                     , BOD_ID               VARCHAR2(4000) PATH '$."BOD_ID"'
                                     , DIVISION_ID          VARCHAR2(4000) PATH '$."DIVISION_ID"'
                                     , ITEM_ID              VARCHAR2(4000) PATH '$."ITEM_ID"'
                                     , PRIORITY             VARCHAR2(4000) PATH '$."PRIORITY"'
                                     , FROM_YYYYMMDD        VARCHAR2(4000) PATH '$."FROM_YYYYMMDD"'
                                     , TO_YYYYMMDD          VARCHAR2(4000) PATH '$."TO_YYYYMMDD"'
                                     , SAFETY_STOCK         VARCHAR2(4000) PATH '$."SAFETY_STOCK"'
                                     , SAFETY_STOCK_EXISTS  VARCHAR2(5)    EXISTS PATH '$."SAFETY_STOCK"'
                                     , BOD_ITEM_VALID       VARCHAR2(4000) PATH '$."BOD_ITEM_VALID"'
                                     )
                                    ) JT
                   WHERE UPPER(TRIM(JT.CRUD_TYPE)) IN ('I', 'M', 'D'))
        LOOP
            V_LOOP_CNT := V_LOOP_CNT + 1;

            IF R.CRUD_TYPE IN ('M', 'I') THEN
                IF R.SEQ IS NULL THEN
                    V_SEQ := SEQ1_SCP_MST_BOD_ITEM.NEXTVAL;
                ELSE
                    V_SEQ := F_TO_INT(R.SEQ);
                END IF;

                V_DIVISION_ID   := NVL(R.DIVISION_ID, '/');
                V_BOD_ID        := NVL(R.BOD_ID, '/');
                V_ITEM_ID       := NVL(R.ITEM_ID, '/');
                V_FROM_YYYYMMDD := NVL(F_TO_YYYYMMDD(R.FROM_YYYYMMDD), '-');
                V_TO_YYYYMMDD   := NVL(F_TO_YYYYMMDD(R.TO_YYYYMMDD), '-');
                V_PRIORITY      := F_TO_INT(R.PRIORITY);
                V_SAFETY_STOCK  := F_TO_DEC(R.SAFETY_STOCK, R.SAFETY_STOCK_EXISTS);

                /* 이력저장 */
                P_SCP_MST_BOD_ITEM_HIST(V_SEQ
                                      , V_BOD_ID
                                      , V_DIVISION_ID
                                      , V_ITEM_ID
                                      , V_PRIORITY
                                      , V_FROM_YYYYMMDD
                                      , V_TO_YYYYMMDD
                                      , V_SAFETY_STOCK
                                      , R.BOD_ITEM_VALID
                                      , P_USER_ID
                                      , V_WORKING_TIME
                                      , P_USER_ID
                                      , V_WORKING_TIME);

                /* AS-IS MERGE (WHEN MATCHED UPDATE / NOT MATCHED INSERT) */
                UPDATE SCP_MST_BOD_ITEM
                   SET DIVISION_ID      = V_DIVISION_ID
                     , FROM_YYYYMMDD    = V_FROM_YYYYMMDD
                     , TO_YYYYMMDD      = V_TO_YYYYMMDD
                     , PRIORITY         = V_PRIORITY
                     , SAFETY_STOCK     = V_SAFETY_STOCK
                     , VALID_YN         = R.BOD_ITEM_VALID
                     , LAST_UPDATED_BY  = P_USER_ID
                     , LAST_UPDATE_DATE = V_WORKING_TIME
                 WHERE SEQ = V_SEQ;

                IF SQL%ROWCOUNT = 0 THEN
                    INSERT
                      INTO SCP_MST_BOD_ITEM
                         ( SEQ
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
                         )
                    VALUES
                         ( V_SEQ
                         , V_DIVISION_ID
                         , V_BOD_ID
                         , V_ITEM_ID
                         , V_PRIORITY
                         , V_FROM_YYYYMMDD
                         , V_TO_YYYYMMDD
                         , V_SAFETY_STOCK
                         , R.BOD_ITEM_VALID
                         , P_USER_ID
                         , V_WORKING_TIME
                         , P_USER_ID
                         , V_WORKING_TIME
                         );
                END IF;
            END IF;
        END LOOP;

        /* 종료 LOG */
        PR_SCM_SYS_LOG_BATCH_CALL_TRAN(V_PROGRAM_NAME, 'END', 0, '########## END of procedure ##########', '', SYSDATE);

        COMMIT;
        V_COMMITTED := 'Y';

        OPEN O_RESULT_CURSOR FOR
        SELECT '0' AS CODE
             , 'SUCCESS' AS MSG
             , TO_CHAR(V_LOOP_CNT) AS EVENT
             , 'S' AS RESULT_CODE
             , V_LOOP_CNT AS RESULT_CNT
          FROM DUAL;
    EXCEPTION
        WHEN OTHERS THEN
            V_ERR_MSG := SUBSTR(SQLERRM, 1, 4000);
            IF V_COMMITTED = 'N' THEN
                ROLLBACK TO SAVEPOINT SP_SCP0030_SAVE_BOD_ITEM;
            END IF;
            PR_SCM_SYS_LOG_BATCH(V_UNIT_NAME, 'ERROR', NULL, V_ERR_MSG, NULL, SYSDATE);

            OPEN O_RESULT_CURSOR FOR
            SELECT '-1' AS CODE
                 , V_ERR_MSG AS MSG
                 , '0' AS EVENT
                 , 'F' AS RESULT_CODE
                 , 0 AS RESULT_CNT
              FROM DUAL;
    END P_SCP0030_SAVE_BOD_ITEM;

    PROCEDURE P_SCP0030_SAVE_BOD_EXCLUDED_ITEM
    (
        P_DATA            IN  CLOB
      , P_USER_ID         IN  VARCHAR2
      , O_RESULT_CURSOR   OUT SYS_REFCURSOR
    )
    IS
        V_PROGRAM_NAME          VARCHAR2(150)  := 'SCP0030_SAVE_BOD_EXCLUDED_ITEM';
        V_UNIT_NAME             VARCHAR2(150)  := 'PKG_SCP0030.P_SCP0030_SAVE_BOD_EXCLUDED_ITEM';
        V_NONE                  VARCHAR2(1)    := CHR(0);
        V_LOOP_CNT              PLS_INTEGER    := 0;
        V_CNT                   PLS_INTEGER    := 0;
        V_DIVISION_ID           VARCHAR2(4000);
        V_ITEM_ID               VARCHAR2(4000);
        V_BOD_ID                VARCHAR2(4000);
        V_FROM_YYYYMMDD         VARCHAR2(4000);
        V_TO_YYYYMMDD           VARCHAR2(4000);
        V_PRE_DIVISION_ID       VARCHAR2(4000);
        V_PRE_ITEM_ID           VARCHAR2(4000);
        V_PRE_BOD_ID            VARCHAR2(4000);
        V_PRE_FROM_YYYYMMDD     VARCHAR2(4000);
        V_PRE_TO_YYYYMMDD       VARCHAR2(4000);
        V_COMMITTED             VARCHAR2(1)    := 'N';
        V_ERR_MSG               VARCHAR2(4000);
        EX_BIZ                  EXCEPTION;
    BEGIN
        SAVEPOINT SP_SCP0030_SAVE_BOD_EX_ITEM;

        /* 시작 LOG */
        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, 'START', 0, '########## Start of procedure ##########', '', SYSDATE);

        FOR R IN (SELECT UPPER(TRIM(JT.CRUD_TYPE)) AS CRUD_TYPE
                       , TRIM(JT.DIVISION_ID) AS DIVISION_ID
                       , TRIM(JT.ITEM_ID) AS ITEM_ID
                       , TRIM(JT.BOD_ID) AS BOD_ID
                       , TRIM(JT.BOD_EX_FROM_YYYYMMDD) AS BOD_EX_FROM_YYYYMMDD
                       , TRIM(JT.BOD_EX_TO_YYYYMMDD) AS BOD_EX_TO_YYYYMMDD
                       , TRIM(JT.VALID_YN) AS VALID_YN
                       , JT.PRE_KEY_VALUES
                    FROM JSON_TABLE(P_DATA, '$[*]' ERROR ON ERROR
                             COLUMNS ( CRUD_TYPE             VARCHAR2(4000) PATH '$."CRUD_TYPE"'
                                     , DIVISION_ID           VARCHAR2(4000) PATH '$."DIVISION_ID"'
                                     , ITEM_ID               VARCHAR2(4000) PATH '$."ITEM_ID"'
                                     , BOD_ID                VARCHAR2(4000) PATH '$."BOD_ID"'
                                     , BOD_EX_FROM_YYYYMMDD  VARCHAR2(4000) PATH '$."BOD_EX_FROM_YYYYMMDD"'
                                     , BOD_EX_TO_YYYYMMDD    VARCHAR2(4000) PATH '$."BOD_EX_TO_YYYYMMDD"'
                                     , VALID_YN              VARCHAR2(4000) PATH '$."VALID_YN"'
                                     , PRE_KEY_VALUES        VARCHAR2(4000) PATH '$."PRE_KEY_VALUES"'
                                     )
                                    ) JT
                   WHERE UPPER(TRIM(JT.CRUD_TYPE)) IN ('I', 'M', 'D'))
        LOOP
            V_LOOP_CNT := V_LOOP_CNT + 1;

            V_DIVISION_ID   := NVL(R.DIVISION_ID, '/');
            V_ITEM_ID       := NVL(R.ITEM_ID, '/');
            V_BOD_ID        := NVL(R.BOD_ID, '/');
            V_FROM_YYYYMMDD := NVL(F_TO_YYYYMMDD(R.BOD_EX_FROM_YYYYMMDD), '-');
            V_TO_YYYYMMDD   := NVL(F_TO_YYYYMMDD(R.BOD_EX_TO_YYYYMMDD), '-');

            IF R.CRUD_TYPE = 'I' OR R.PRE_KEY_VALUES IS NULL THEN
                V_PRE_DIVISION_ID   := V_NONE;
                V_PRE_ITEM_ID       := V_NONE;
                V_PRE_BOD_ID        := V_NONE;
                V_PRE_FROM_YYYYMMDD := V_NONE;
                V_PRE_TO_YYYYMMDD   := V_NONE;
            ELSE
                V_PRE_DIVISION_ID   := NVL(TRIM(REGEXP_SUBSTR(R.PRE_KEY_VALUES, '([^|]*)(\||$)', 1, 1, NULL, 1)), V_NONE);
                V_PRE_ITEM_ID       := NVL(TRIM(REGEXP_SUBSTR(R.PRE_KEY_VALUES, '([^|]*)(\||$)', 1, 2, NULL, 1)), V_NONE);
                V_PRE_BOD_ID        := NVL(TRIM(REGEXP_SUBSTR(R.PRE_KEY_VALUES, '([^|]*)(\||$)', 1, 3, NULL, 1)), V_NONE);
                V_PRE_FROM_YYYYMMDD := NVL(TRIM(REGEXP_SUBSTR(R.PRE_KEY_VALUES, '([^|]*)(\||$)', 1, 4, NULL, 1)), V_NONE);
                V_PRE_TO_YYYYMMDD   := NVL(TRIM(REGEXP_SUBSTR(R.PRE_KEY_VALUES, '([^|]*)(\||$)', 1, 5, NULL, 1)), V_NONE);
            END IF;

            /* 삭제가 아닌 경우, 중복체크 */
            IF R.CRUD_TYPE <> 'D' THEN
                /***** 중복체크 *****/
                SELECT COUNT(*)
                  INTO V_CNT
                  FROM SCP_OPMZ_BOD_EXCLUDED_ITEM
                 WHERE UPPER(DIVISION_ID)   = UPPER(V_DIVISION_ID)
                   AND UPPER(ITEM_ID)       = UPPER(V_ITEM_ID)
                   AND UPPER(BOD_ID)        = UPPER(V_BOD_ID)
                   AND BOD_EX_FROM_YYYYMMDD = V_FROM_YYYYMMDD
                   AND BOD_EX_TO_YYYYMMDD   = V_TO_YYYYMMDD
                   AND NOT (    UPPER(DIVISION_ID)   = UPPER(V_PRE_DIVISION_ID)
                            AND UPPER(ITEM_ID)       = UPPER(V_PRE_ITEM_ID)
                            AND UPPER(BOD_ID)        = UPPER(V_PRE_BOD_ID)
                            AND BOD_EX_FROM_YYYYMMDD = V_PRE_FROM_YYYYMMDD
                            AND BOD_EX_TO_YYYYMMDD   = V_PRE_TO_YYYYMMDD
                           );

                IF V_CNT > 0 THEN
                    V_ERR_MSG := '[99010] 입력 데이터 중 중복된 데이터가 있습니다.';
                    RAISE EX_BIZ;
                END IF;

                /**** 날짜 중복 체크 ****/
                SELECT COUNT(1)
                  INTO V_CNT
                  FROM SCP_OPMZ_BOD_EXCLUDED_ITEM X
                 WHERE UPPER(X.DIVISION_ID) = UPPER(V_DIVISION_ID)
                   AND UPPER(X.ITEM_ID)     = UPPER(V_ITEM_ID)
                   AND UPPER(X.BOD_ID)      = UPPER(V_BOD_ID)
                   AND NOT (V_TO_YYYYMMDD < X.BOD_EX_FROM_YYYYMMDD OR V_FROM_YYYYMMDD > X.BOD_EX_TO_YYYYMMDD)
                   AND NOT (X.BOD_EX_FROM_YYYYMMDD = V_PRE_FROM_YYYYMMDD AND X.BOD_EX_TO_YYYYMMDD = V_PRE_TO_YYYYMMDD);   /* 기존 값 */

                IF V_CNT > 0 THEN
                    V_ERR_MSG := '[99010] 입력 데이터 중 날짜가 중복되는 데이터가 있습니다.';
                    RAISE EX_BIZ;
                END IF;
            END IF;

            IF R.CRUD_TYPE = 'I' THEN
                INSERT
                  INTO SCP_OPMZ_BOD_EXCLUDED_ITEM
                     ( DIVISION_ID
                     , ITEM_ID
                     , BOD_ID
                     , BOD_EX_FROM_YYYYMMDD
                     , BOD_EX_TO_YYYYMMDD
                     , VALID_YN
                     , CREATED_BY
                     , CREATION_DATE
                     , LAST_UPDATED_BY
                     , LAST_UPDATE_DATE
                     )
                VALUES
                     ( V_DIVISION_ID
                     , V_ITEM_ID
                     , V_BOD_ID
                     , V_FROM_YYYYMMDD
                     , V_TO_YYYYMMDD
                     , R.VALID_YN
                     , P_USER_ID
                     , SYSDATE
                     , P_USER_ID
                     , SYSDATE
                     );
            ELSIF R.CRUD_TYPE = 'M' THEN
                UPDATE SCP_OPMZ_BOD_EXCLUDED_ITEM
                   SET DIVISION_ID          = V_DIVISION_ID
                     , ITEM_ID              = V_ITEM_ID
                     , BOD_ID               = V_BOD_ID
                     , BOD_EX_FROM_YYYYMMDD = V_FROM_YYYYMMDD
                     , BOD_EX_TO_YYYYMMDD   = V_TO_YYYYMMDD
                     , VALID_YN             = R.VALID_YN
                     , LAST_UPDATED_BY      = P_USER_ID
                     , LAST_UPDATE_DATE     = SYSDATE
                 WHERE UPPER(DIVISION_ID)   = UPPER(V_PRE_DIVISION_ID)
                   AND UPPER(ITEM_ID)       = UPPER(V_PRE_ITEM_ID)
                   AND UPPER(BOD_ID)        = UPPER(V_PRE_BOD_ID)
                   AND BOD_EX_FROM_YYYYMMDD = V_PRE_FROM_YYYYMMDD
                   AND BOD_EX_TO_YYYYMMDD   = V_PRE_TO_YYYYMMDD;
            /* 삭제기능 추가 (2025-07-16) */
            ELSIF R.CRUD_TYPE = 'D' THEN
                DELETE
                  FROM SCP_OPMZ_BOD_EXCLUDED_ITEM
                 WHERE UPPER(DIVISION_ID)   = UPPER(V_PRE_DIVISION_ID)
                   AND UPPER(ITEM_ID)       = UPPER(V_PRE_ITEM_ID)
                   AND UPPER(BOD_ID)        = UPPER(V_PRE_BOD_ID)
                   AND BOD_EX_FROM_YYYYMMDD = V_PRE_FROM_YYYYMMDD
                   AND BOD_EX_TO_YYYYMMDD   = V_PRE_TO_YYYYMMDD;
            END IF;
        END LOOP;

        /* 종료 LOG */
        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, 'END', 0, '########## END of procedure ##########', '', SYSDATE);

        COMMIT;
        V_COMMITTED := 'Y';

        OPEN O_RESULT_CURSOR FOR
        SELECT '0' AS CODE
             , 'SUCCESS' AS MSG
             , TO_CHAR(V_LOOP_CNT) AS EVENT
             , 'S' AS RESULT_CODE
             , V_LOOP_CNT AS RESULT_CNT
          FROM DUAL;
    EXCEPTION
        WHEN EX_BIZ THEN
            ROLLBACK TO SAVEPOINT SP_SCP0030_SAVE_BOD_EX_ITEM;
            PR_SCM_SYS_LOG_BATCH(V_UNIT_NAME, 'ERROR', NULL, V_ERR_MSG, NULL, SYSDATE);

            OPEN O_RESULT_CURSOR FOR
            SELECT '-1' AS CODE
                 , V_ERR_MSG AS MSG
                 , '0' AS EVENT
                 , 'F' AS RESULT_CODE
                 , 0 AS RESULT_CNT
              FROM DUAL;
        WHEN OTHERS THEN
            V_ERR_MSG := SUBSTR(SQLERRM, 1, 4000);
            IF V_COMMITTED = 'N' THEN
                ROLLBACK TO SAVEPOINT SP_SCP0030_SAVE_BOD_EX_ITEM;
            END IF;
            PR_SCM_SYS_LOG_BATCH(V_UNIT_NAME, 'ERROR', NULL, V_ERR_MSG, NULL, SYSDATE);

            OPEN O_RESULT_CURSOR FOR
            SELECT '-1' AS CODE
                 , V_ERR_MSG AS MSG
                 , '0' AS EVENT
                 , 'F' AS RESULT_CODE
                 , 0 AS RESULT_CNT
              FROM DUAL;
    END P_SCP0030_SAVE_BOD_EXCLUDED_ITEM;

    PROCEDURE P_SCP0030_GET_BOD_POPUP
    (
        P_DIVISION_ID           IN  VARCHAR2
      , P_ITEM_ID               IN  VARCHAR2
      , O_RC1                   OUT SYS_REFCURSOR
      , O_RESULT_CURSOR         OUT SYS_REFCURSOR
    )
    IS
/*
 * Program ID   : P_SCP0030_GET_BOD_POPUP
 * Description  : BOD ITEM 화면 Excluded Item 시트 BOD_ID 셀 팝업 조회
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2026.10.15   ZIONEX       [PJ202650304] 단독 SCP0030_GET_BOD_POPUP 을 패키지로 편입 · 넘기는 값 AS-IS 화면과 일치
 */
        V_OPERATION_GROUP       VARCHAR2(30 CHAR);
        V_PLAN_START_YYYYMMDD   VARCHAR2(8 CHAR);
    BEGIN

        BEGIN
            SELECT OPERATION_GROUP
              INTO V_OPERATION_GROUP
              FROM SCP_MST_FINAL_ITEM
             WHERE DIVISION_ID = P_DIVISION_ID
               AND ITEM_ID     = P_ITEM_ID
               AND ROWNUM      = 1;
        EXCEPTION
            WHEN NO_DATA_FOUND THEN
                V_OPERATION_GROUP := NULL;
        END;

--      V_PLAN_START_YYYYMMDD := TO_CHAR(SYSDATE, 'YYYY') || TO_CHAR(SYSDATE, 'MI') || TO_CHAR(SYSDATE, 'DD');  --  2026.11.26 AJS
        V_PLAN_START_YYYYMMDD := TO_CHAR(SYSDATE, 'YYYY') || '00' || TO_CHAR(SYSDATE, 'DD');  --  2026.11.26 AJS

        PKG_SCM0002.P_SCM0002_GET_BODITEM_FOR_SUPPLY_POPUP(P_DIVISION_ID             => P_DIVISION_ID
                                                         , P_PLAN_START_YYYYMMDD     => V_PLAN_START_YYYYMMDD
                                                         , P_PLAN_TYPE               => 'MA'
                                                         , P_SEQ                     => '1'
                                                         , P_OPERATION_GROUP         => V_OPERATION_GROUP
                                                         , P_ORIGIN_FROM_DIVISION_ID => P_DIVISION_ID
                                                         , P_ORIGIN_TO_DIVISION_ID   => P_DIVISION_ID
                                                         , P_ITEM_ID                 => P_ITEM_ID
                                                         , P_PRGRAM_ID               => 'ALL'
                                                         , O_RC1                     => O_RC1
                                                         , O_RESULT_CURSOR           => O_RESULT_CURSOR);

    END P_SCP0030_GET_BOD_POPUP;

END PKG_SCP0030_PT;
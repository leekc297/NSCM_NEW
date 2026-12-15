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
             , IA.NICK_RAW
             , ROW_NUMBER() OVER (ORDER BY UPPER(TRANSLATE(IA.DIVISION_ID, '_-', '/')) NULLS FIRST, UPPER(TRANSLATE(IA.ITEM_ID, '_-', '/')) NULLS FIRST, UPPER(TRANSLATE(IA.FROM_SITE_CODE, '_-', '/')) NULLS FIRST, UPPER(TRANSLATE(IA.TO_SITE_CODE, '_-', '/')) NULLS FIRST, UPPER(TRANSLATE(IA.TRANSPORT_MODE, '_-', '/')) NULLS FIRST, IA.SEQ) AS SORT_NO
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
                     , XH.NICK_NAME AS NICK_RAW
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
                                             , CASE WHEN 'N' <> 'N'
                                                     AND ('N' = 'A' OR SA.DIVISION_ID IN (SELECT COLUMN_VALUE FROM TABLE(T_STR_TAB())))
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
                                         FROM TABLE(T_STR_TAB(NULL)) SE
                                        WHERE UPPER(A.ITEM_ID)   LIKE '%' || SE.COLUMN_VALUE || '%'
                                           OR UPPER(XC.NICK_NAME) LIKE '%' || SE.COLUMN_VALUE || '%')
                           AND XC.EXC_YN IS NULL
                           AND ('N' = 'N' OR A.DIVISION_ID IN (SELECT COLUMN_VALUE FROM TABLE(T_STR_TAB())))
                           AND (1 = 1 OR UPPER(A.VALID_YN) = NULL)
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
                   AND ('N' = 'N' OR UPPER(B.FROM_SITE) IN (SELECT COLUMN_VALUE FROM TABLE(T_STR_TAB())))
                   AND ('N' = 'N' OR UPPER(B.TO_SITE) IN (SELECT COLUMN_VALUE FROM TABLE(T_STR_TAB())))
                   AND ('N' = 'N' OR UPPER(B.INCOTERMS) IN (SELECT COLUMN_VALUE FROM TABLE(T_STR_TAB())))
                   AND ('N' = 'N' OR UPPER(C.TRANSPORT_MODE) IN (SELECT COLUMN_VALUE FROM TABLE(T_STR_TAB())))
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
           AND (1 = 1 OR UPPER(IA.NICK_NAME) LIKE '%' || NULL || '%')

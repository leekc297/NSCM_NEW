CREATE OR REPLACE PACKAGE BODY SCM_MGR.PKG_SSP0015_PT AS
    PROCEDURE P_SSP0015_GET_SHIPMENT_RESULT
    (
        P_DIVISION_ID           IN  VARCHAR2,
        P_FROM_SITE             IN  VARCHAR2,
        P_ITEM_ID               IN  VARCHAR2,
        P_FROM_YYYYMMDD         IN  VARCHAR2,
        P_TO_YYYYMMDD           IN  VARCHAR2,
        P_TYPE                  IN  VARCHAR2,
        P_USER_ID               IN  VARCHAR2,
        P_COMPANY_ID            IN  VARCHAR2,
        P_MYMODELCHK            IN  VARCHAR2,
        P_PARTLEADERCHK         IN  VARCHAR2,
        P_TEAMLEADERCHK         IN  VARCHAR2,
        P_DELEGATEECHK          IN  VARCHAR2,
        P_NONCHK                IN  VARCHAR2,
        P_REAL_FLAG             IN  VARCHAR2,
        P_PLAN_START_YYYYMMDD   IN  VARCHAR2,
        O_RC1                   OUT SYS_REFCURSOR
    )
    IS
        /*
         * Program ID   : PKG_SSP0015.P_SSP0015_GET_SHIPMENT_RESULT
         * Description  : Shipment Shipment Result
         * Program History
         *===================================================================================================
         *   Date       In Charge       Description
         *===================================================================================================
         * 2019/09/26   AYJ         [CSR ID:4037234] 출하계획 대비 실적 Report 개발
         * 2019/12/04   juhlee      [C20191205-000132]  OWMS 출하실적에 반품 내용 적용
         * 2020/01/21   juhlee      [C20200121-000352]  ESS Packer출하 적용
         * 2020/02/12   KIMYONGHO   [C20200218-000135]  SHIP_TYPE 컬럼추가 및 FROM_STIE, TO_SITE Display 변경
         * 2020.05.06   KIMYONGHO   [C20200403-000062] [GSCM PI] SSP 출하 실적 집계 중 사외 창고 제외 로직 추가 건
         * 2020.09.18   KIMYONGHO   ERP_ORDER_TYPE 주석 처리 Request by 김광희 책임
         * 2021.02.17   KIMYONGHO   실적 조회시 TRNSPORT_MODE, INCOTERMS, ERP_SO_NO, ETA_DATE, ETD_DATE ERP 실적 기준으로 조회
         * 2021.04.05   KIMYONGHO   [C20210330-000402] Shipment Plan화면의 실적 조회시 Sales site Mapping 안되는건 전수 표시
         * 2021.05.03   SSP Pjt.    SSP_SHIP_RESULT_EXCEPT_ERP_ORDER_TYPE LOOKUP적용
         * 2021.11.15   KIMYONGHO   Confirm Data Plan Date 기준 조회 처리
         * 2024.10.18   SSP         소형 Team 컬럼 추가
         * 2024.10.29   KHJ         NERP_SSP
         */
        V_ITEM_TAB              T_STR_TAB := T_STR_TAB();
    BEGIN
        IF P_ITEM_ID IS NOT NULL AND UPPER(P_ITEM_ID) <> 'ALL' THEN
            SELECT IA.ITEM_ID
              BULK COLLECT INTO V_ITEM_TAB
              FROM (SELECT SA.COLUMN_VALUE AS ITEM_ID
                      FROM TABLE(STRING_SPLIT(P_ITEM_ID, ',')) SA
                     WHERE SA.COLUMN_VALUE IS NOT NULL
                    UNION
                    SELECT UPPER(SB.COLUMN_VALUE) AS ITEM_ID
                      FROM TABLE(STRING_SPLIT(P_ITEM_ID, ',')) SB
                     WHERE SB.COLUMN_VALUE IS NOT NULL
                    UNION
                    SELECT XA.ITEM_ID
                      FROM SCM_MST_ITEM_SN XA
                         , TABLE(STRING_SPLIT(P_ITEM_ID, ',')) SC
                     WHERE SC.COLUMN_VALUE IS NOT NULL
                       AND (   UPPER(XA.ITEM_ID)   LIKE '%' || UPPER(SC.COLUMN_VALUE) || '%'
                            OR UPPER(XA.NICK_NAME) LIKE '%' || UPPER(SC.COLUMN_VALUE) || '%')) IA;
        END IF;

        OPEN O_RC1 FOR
        SELECT X.DIVISION_ID
             , B.COMPANY_ID    AS COMPANY_ID
             , C.SEGMENT2      AS TYPE
             , X.ERP_SO_NO
             , X.CONFIRM_ID
             , X.ITEM_ID
             , FN_GET_ITEM_NICKNAME(X.DIVISION_ID, X.ITEM_ID) AS NICK_NAME
             , NVL(FN_GET_SCM_SITE_DESCRIPTION(X.DIVISION_ID, X.FROM_SITE), X.FROM_SITE) AS FROM_SITE
             , NVL(FN_GET_SCM_SITE_DESCRIPTION(X.DIVISION_ID, X.TO_SITE), X.TO_SITE)     AS TO_SITE
             , X.TEAM
             , X.END_CUSTOMER
             , X.QTY
             , CASE WHEN REGEXP_LIKE(X.YYYYMMDD, '^[0-9]{8}$')
                    THEN TO_CHAR(TO_DATE(X.YYYYMMDD, 'YYYYMMDD'), 'YYYY-MM-DD') END AS YYYYMMDD
             , X.TRANSPORT_MODE
             , X.INCOTERMS
             , CASE WHEN REGEXP_LIKE(X.ETD_DATE, '^[0-9]{8}$')
                    THEN TO_CHAR(TO_DATE(X.ETD_DATE, 'YYYYMMDD'), 'YYYY-MM-DD') END AS ETD_DATE
             , CASE WHEN REGEXP_LIKE(X.ETA_DATE, '^[0-9]{8}$')
                    THEN TO_CHAR(TO_DATE(X.ETA_DATE, 'YYYYMMDD'), 'YYYY-MM-DD') END AS ETA_DATE
             , X.SHIP_TYPE
          FROM (
                /* CONFIRM_ID, 날짜동일한 기준으로 계획정보의 FROM, TO SITE기준으로 실적 집계 */
                SELECT IA.DIVISION_ID     AS DIVISION_ID
                     , 'E'                AS TYPE
                     , IA.ERP_SO_NO       AS ERP_SO_NO
                     , IA.CONFIRM_ID      AS CONFIRM_ID
                     , IA.ITEM_ID         AS ITEM_ID
                     , IA.FROM_SITE       AS FROM_SITE
                     , IA.TO_SITE         AS TO_SITE
                     , NULL               AS END_CUSTOMER
                     , IA.TEAM            AS TEAM
                     , SUM(IA.RESULT_QTY) AS QTY
                     , IA.YYYYMMDD        AS YYYYMMDD
                     , IA.TRANSPORT_MODE  AS TRANSPORT_MODE
                     , IA.INCOTERMS       AS INCOTERMS
                     , IA.ETD_DATE        AS ETD_DATE
                     , IA.ETA_DATE        AS ETA_DATE
                     , NULL               AS SHIP_TYPE
                  FROM (
                        /* ERP 출하실적에서 CONFIRM_ID 존재, SSP_TYPE 대상 */
                        SELECT E.DIVISION_ID          AS DIVISION_ID
                             , E.CONFIRM_ID           AS CONFIRM_ID
                             , E.ORDER_NO             AS ERP_SO_NO
                             , E.EXFACTORY_DATE       AS YYYYMMDD
                             , E.TRANSPORT_MODE       AS TRANSPORT_MODE
                             , E.INCOTERMS            AS INCOTERMS
                             , E.ETA_DATE             AS ETA_DATE
                             , E.ETD_DATE             AS ETD_DATE
                             , E.FROM_SCM_SITE_ID     AS FROM_SITE
                             , E.TO_SCM_SITE_ID       AS TO_SITE
                             , E.ITEM_ID              AS ITEM_ID
                             , (SELECT LISTAGG(NVL(SA.DEPT_NAME_KO, '-'), ',' ON OVERFLOW TRUNCATE)
                                       WITHIN GROUP (ORDER BY SA.DEPT_NAME_KO)
                                     FROM (SELECT DISTINCT SO.OWNER   /* [E20261209-SSP0015TEAM] 담당자 먼저 좁힘 */
                                             FROM SCM_MST_SITE_ITEM SO
                                            WHERE 1 = 1
                                              AND DIVISION_ID  = E.DIVISION_ID
                                              AND SCM_SITE_ID  = E.TO_SCM_SITE_ID
                                              AND ITEM_ID      = E.ITEM_ID
                                              AND PROJECT_CODE = (SELECT MIN(SC.PROJECT_CODE)
                                                                    FROM SSP_ANL_SHIP_CONFIRM SC
                                                                   WHERE SC.CONFIRM_ID = E.CONFIRM_ID)
                                              AND VALID_YN     = 'Y'
                                              AND OWNER IS NOT NULL) SO
                                    , SCM_ADM_USER_M SB
                                    , SCM_MST_SSO_DEPT_INFO SA
                                WHERE SB.USER_ID = SO.OWNER
                                  AND SA.DEPT_ID = SB.DEPT_ID) AS TEAM
                             , SUM(E.EXFACTORY_QTY)   AS RESULT_QTY
                          FROM SCM_DNM_EXFACTORY_RESULT E
                             , SCM_ADM_LOOKUP_MASTER_DETAIL L
                         WHERE L.LOOKUP_TYPE = 'ERP_SSP_TYPE'   /* LOOKUP에 등록된 공정만 */
                           AND L.VALID_YN    = 'Y'
                           AND L.SEGMENT1    = E.SSP_TYPE
                           AND NVL(E.EXFACTORY_STATUS, 'D90') NOT IN ('D90', 'D10')   /* D90: DO삭제 , D10:DO생성 */
                           AND E.CONFIRM_ID LIKE 'C%'
                           AND E.EXFACTORY_DATE BETWEEN P_FROM_YYYYMMDD AND P_TO_YYYYMMDD
                         GROUP BY E.DIVISION_ID
                             , E.CONFIRM_ID
                             , E.ORDER_NO
                             , E.EXFACTORY_DATE
                             , E.TRANSPORT_MODE
                             , E.INCOTERMS
                             , E.ETA_DATE
                             , E.ETD_DATE
                             , E.FROM_SCM_SITE_ID
                             , E.TO_SCM_SITE_ID
                             , E.ITEM_ID
                       ) IA
                 GROUP BY IA.DIVISION_ID
                     , IA.ERP_SO_NO
                     , IA.FROM_SITE
                     , IA.TO_SITE
                     , IA.ITEM_ID
                     , IA.TRANSPORT_MODE
                     , IA.INCOTERMS
                     , IA.ETD_DATE
                     , IA.ETA_DATE
                     , IA.YYYYMMDD
                     , IA.CONFIRM_ID
                     , IA.TEAM
                UNION ALL
                /* CONFIRM_ID 없는 실적 */
                SELECT XB.DIVISION_ID     AS DIVISION_ID
                     , 'E'                AS TYPE
                     , XB.ERP_SO_NO       AS ERP_SO_NO
                     , NULL               AS CONFIRM_ID
                     , XB.ITEM_ID         AS ITEM_ID
                     , XB.FROM_SITE       AS FROM_SITE
                     , XB.TO_SITE         AS TO_SITE
                     , NULL               AS END_CUSTOMER
                     , XB.TEAM            AS TEAM
                     , XB.QTY             AS QTY
                     , XB.YYYYMMDD        AS YYYYMMDD
                     , XB.TRANSPORT_MODE  AS TRANSPORT_MODE
                     , XB.INCOTERMS       AS INCOTERMS
                     , XB.ETD_DATE        AS ETD_DATE
                     , XB.ETA_DATE        AS ETA_DATE
                     , NULL               AS SHIP_TYPE
                  FROM (
                        SELECT E.DIVISION_ID          AS DIVISION_ID
                             , '-'                    AS CONFIRM_ID
                             , E.ORDER_NO             AS ERP_SO_NO
                             , E.FROM_SCM_SITE_ID     AS FROM_SITE
                             , NVL(L3.SEGMENT4, E.TO_SCM_SITE_ID) AS TO_SITE
                             , E.ITEM_ID              AS ITEM_ID
                             , E.EXFACTORY_DATE       AS YYYYMMDD
                             , E.TRANSPORT_MODE       AS TRANSPORT_MODE
                             , E.INCOTERMS            AS INCOTERMS
                             , E.ETA_DATE             AS ETA_DATE
                             , E.ETD_DATE             AS ETD_DATE
                             , (SELECT LISTAGG(NVL(SA.DEPT_NAME_KO, '-'), ',' ON OVERFLOW TRUNCATE)
                                       WITHIN GROUP (ORDER BY SA.DEPT_NAME_KO)
                                     FROM (SELECT DISTINCT SO.OWNER   /* [E20261209-SSP0015TEAM] 담당자 먼저 좁힘 */
                                             FROM SCM_MST_SITE_ITEM SO
                                            WHERE 1 = 1
                                              AND DIVISION_ID = E.DIVISION_ID
                                              AND SCM_SITE_ID = E.TO_SCM_SITE_ID
                                              AND ITEM_ID     = E.ITEM_ID
                                              AND VALID_YN    = 'Y'
                                              AND OWNER IS NOT NULL) SO
                                    , SCM_ADM_USER_M SB
                                    , SCM_MST_SSO_DEPT_INFO SA
                                WHERE SB.USER_ID = SO.OWNER
                                  AND SA.DEPT_ID = SB.DEPT_ID) AS TEAM
                             , SUM(E.EXFACTORY_QTY)   AS QTY
                          FROM SCM_DNM_EXFACTORY_RESULT E
                             , SCP_MST_FINAL_ITEM F
                             , SCM_MST_SITE S
                             , SCM_ADM_LOOKUP_MASTER_DETAIL L
                             , SCM_ADM_LOOKUP_MASTER_DETAIL L3
                         WHERE F.ITEM_ID     = E.ITEM_ID       /* SCP 대상 ITEM만 */
                           AND F.DIVISION_ID = E.DIVISION_ID
                           AND S.SCM_SITE_ID = E.FROM_SCM_SITE_ID
                           AND S.DIVISION_ID = E.DIVISION_ID
                           AND L.LOOKUP_TYPE = 'ERP_ORDER_TYPE'   /* LOOKUP에 등록된 ORDER_TYPE만 대상으로 함 */
                           AND L.VALID_YN    = 'Y'
                           AND L.SEGMENT1    = E.ORDER_TYPE_CODE
                           AND L3.LOOKUP_TYPE(+) = 'SHIP_RESULT_TO_SITE_MAPPING'   /* SOLDTO, SHIPTO 과 MAPPING되는 TO_SITE */
                           AND L3.SEGMENT1(+)    = E.DIVISION_ID
                           AND L3.SEGMENT2(+)    = E.SOLDTO_CODE
                           AND L3.SEGMENT3(+)    = E.SHIPTO_CODE
                           AND NVL(E.EXFACTORY_STATUS, 'D90') NOT IN ('D90', 'D10')   /* D90: DO삭제 , D10:DO생성 */
                           AND NVL(E.CONFIRM_ID, '-') NOT LIKE 'C%'
                           AND E.EXFACTORY_DATE BETWEEN P_FROM_YYYYMMDD AND P_TO_YYYYMMDD
                           AND E.STORAGE_ID NOT IN (SELECT COLUMN_VALUE
                                                      FROM TABLE(FN_LIST_LOOKUP_VALUE('SSP0015_GET_SHIPMENT_RESULT', 'PRODUCT_STORAGE')))   /* 상품창고제외 */
                           /* [C20200403-000062] 사외 창고 제외 LOOKUP 관리 */
                           AND NOT EXISTS (SELECT 1
                                             FROM SCM_ADM_LOOKUP_MASTER_DETAIL SB
                                            WHERE SB.LOOKUP_TYPE = 'SSP_SHIP_RESULT_EXCEPT_STORAGE'
                                              AND SB.VALID_YN    = 'Y'
                                              AND SB.SEGMENT1    = E.STORAGE_ID)
                         GROUP BY E.DIVISION_ID
                             , E.ORDER_NO
                             , E.FROM_SCM_SITE_ID
                             , NVL(L3.SEGMENT4, E.TO_SCM_SITE_ID)
                             , E.ITEM_ID
                             , E.EXFACTORY_DATE
                             , E.TRANSPORT_MODE
                             , E.INCOTERMS
                             , E.ETA_DATE
                             , E.ETD_DATE
                             , E.TO_SCM_SITE_ID
                       ) XB
                UNION ALL
                /* SSP출하계획 ( confirm된 계획) */
                SELECT XC.DIVISION_ID     AS DIVISION_ID
                     , 'P'                AS TYPE
                     , XC.ERP_SO_NO       AS ERP_SO_NO
                     , XC.CONFIRM_ID      AS CONFIRM_ID
                     , XC.ITEM_ID         AS ITEM_ID
                     , XC.FROM_SITE       AS FROM_SITE
                     , XC.TO_SITE         AS TO_SITE
                     , XC.END_CUSTOMER    AS END_CUSTOMER
                     , '-'                AS TEAM
                     , XC.QTY             AS QTY
                     , XC.YYYYMMDD        AS YYYYMMDD
                     , XC.TRANSPORT_MODE  AS TRANSPORT_MODE
                     , XC.INCOTERMS       AS INCOTERMS
                     , XC.ETD_DATE        AS ETD_DATE
                     , XC.ETA_DATE        AS ETA_DATE
                     , NULL               AS SHIP_TYPE
                  FROM (
                        /* Current Version */
                        SELECT C.DIVISION_ID     AS DIVISION_ID
                             , C.ERP_SO_NO       AS ERP_SO_NO
                             , C.CONFIRM_ID      AS CONFIRM_ID
                             , C.ITEM_ID         AS ITEM_ID
                             , C.FROM_SITE       AS FROM_SITE
                             , C.TO_SITE         AS TO_SITE
                             , CASE WHEN C.DIVISION_ID = '4O' THEN NVL(SI.PROJECT_CODE, '/')
                                    ELSE NVL(TS.END_CUSTOMER, '-') END AS END_CUSTOMER
                             , C.QTY             AS QTY
                             , C.YYYYMMDD        AS YYYYMMDD
                             , C.TRANSPORT_MODE  AS TRANSPORT_MODE
                             , C.INCOTERMS       AS INCOTERMS
                             , C.ETD_DATE        AS ETD_DATE
                             , C.ETA_DATE        AS ETA_DATE
                          FROM SSP_ANL_SHIP_CONFIRM C
                             , SCM_MST_SITE_ITEM SI
                             , SCM_MST_SITE TS
                         WHERE SI.DIVISION_ID(+)  = C.DIVISION_ID
                           AND SI.ITEM_ID(+)      = C.ITEM_ID
                           AND SI.SCM_SITE_ID(+)  = C.TO_SITE
                           AND SI.PROJECT_CODE(+) = C.PROJECT_CODE
                           AND TS.DIVISION_ID(+)  = C.DIVISION_ID
                           AND TS.SCM_SITE_ID(+)  = C.TO_SITE
                           AND C.CHANGE_TYPE = 'C'
                           AND C.QTY > 0
                           AND C.YYYYMMDD BETWEEN P_FROM_YYYYMMDD AND P_TO_YYYYMMDD
                           AND C.CONFIRM_ID LIKE 'C%'
                           AND P_REAL_FLAG = 'Y'
                        UNION ALL
                        /* OLD Version */
                        SELECT D.DIVISION_ID     AS DIVISION_ID
                             , D.ERP_SO_NO       AS ERP_SO_NO
                             , D.CONFIRM_ID      AS CONFIRM_ID
                             , D.ITEM_ID         AS ITEM_ID
                             , D.FROM_SITE       AS FROM_SITE
                             , D.TO_SITE         AS TO_SITE
                             , CASE WHEN D.DIVISION_ID = '4O' THEN NVL(SI.PROJECT_CODE, '/')
                                    ELSE NVL(TS.END_CUSTOMER, '-') END AS END_CUSTOMER
                             , D.SHIPMENT_CONFIRM_QTY AS QTY
                             , D.YYYYMMDD        AS YYYYMMDD
                             , D.TRANSPORT_MODE  AS TRANSPORT_MODE
                             , D.INCOTERMS       AS INCOTERMS
                             , D.ETD             AS ETD_DATE
                             , D.ETA             AS ETA_DATE
                          FROM SSP_ANL_SHIP_PLAN_ALL D
                             , SCM_MST_SITE MS
                             , SCM_MST_SITE_ITEM SI
                             , SCM_MST_SITE TS
                         WHERE D.DIVISION_ID = MS.DIVISION_ID
                           AND D.FROM_SITE   = MS.SCM_SITE_ID
                           AND MS.SITE_TYPE  = 'PLANT'
                           AND D.DIVISION_ID = '40'
                           AND MS.OPERATION_GROUP = 'A'
                           AND SI.DIVISION_ID(+)  = D.DIVISION_ID
                           AND SI.ITEM_ID(+)      = D.ITEM_ID
                           AND SI.SCM_SITE_ID(+)  = D.TO_SITE
                           AND SI.PROJECT_CODE(+) = D.PROJECT_CODE
                           AND TS.DIVISION_ID(+)  = D.DIVISION_ID
                           AND TS.SCM_SITE_ID(+)  = D.TO_SITE
                           AND D.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
                           AND D.SHIPMENT_STATUS     = 'C'
                           AND D.SHIPMENT_CONFIRM_QTY > 0
                           AND D.YYYYMMDD BETWEEN P_FROM_YYYYMMDD AND P_TO_YYYYMMDD
                           AND P_REAL_FLAG = 'N'
                       ) XC
                UNION ALL
                /* OWMS 실적 */
                SELECT XD.DIVISION_ID     AS DIVISION_ID
                     , 'O'                AS TYPE
                     , NULL               AS ERP_SO_NO
                     , NULL               AS CONFIRM_ID
                     , XD.ITEM_ID         AS ITEM_ID
                     , XD.FROM_SITE       AS FROM_SITE
                     , XD.TO_SITE         AS TO_SITE
                     , NULL               AS END_CUSTOMER
                     , XD.TEAM            AS TEAM
                     , XD.QTY             AS QTY
                     , XD.YYYYMMDD        AS YYYYMMDD
                     , NULL               AS TRANSPORT_MODE
                     , NULL               AS INCOTERMS
                     , NULL               AS ETD_DATE
                     , NULL               AS ETA_DATE
                     , XD.SHIP_TYPE       AS SHIP_TYPE
                  FROM (
                        SELECT A.DIVISION_ID      AS DIVISION_ID
                             , A.ITEM_ID          AS ITEM_ID
                             , A.FROM_SITE        AS FROM_SITE
                             , CASE WHEN A.TO_SITE = '-' THEN A.CUSTOMER_CODE ELSE A.TO_SITE END AS TO_SITE
                             , SUM(A.LOT_QTY)     AS QTY
                             , A.PLANT_ISSUE_DATE AS YYYYMMDD
                             , A.SHIP_TYPE        AS SHIP_TYPE
                             , (SELECT LISTAGG(NVL(SA.DEPT_NAME_KO, '-'), ',' ON OVERFLOW TRUNCATE)
                                       WITHIN GROUP (ORDER BY SA.DEPT_NAME_KO)
                                     FROM (SELECT DISTINCT SO.OWNER   /* [E20261209-SSP0015TEAM] 담당자 먼저 좁힘 */
                                             FROM SCM_MST_SITE_ITEM SO
                                            WHERE 1 = 1
                                              AND DIVISION_ID = A.DIVISION_ID
                                              AND SCM_SITE_ID = A.TO_SITE
                                              AND ITEM_ID     = A.ITEM_ID
                                              AND VALID_YN    = 'Y'
                                              AND OWNER IS NOT NULL) SO
                                    , SCM_ADM_USER_M SB
                                    , SCM_MST_SSO_DEPT_INFO SA
                                WHERE SB.USER_ID = SO.OWNER
                                  AND SA.DEPT_ID = SB.DEPT_ID) AS TEAM
                          FROM SSP_DNM_SHIP_RESULT_OWMS A
                         WHERE A.PLANT_ISSUE_DATE BETWEEN P_FROM_YYYYMMDD AND P_TO_YYYYMMDD
                         GROUP BY A.DIVISION_ID
                             , A.ITEM_ID
                             , A.FROM_SITE
                             , CASE WHEN A.TO_SITE = '-' THEN A.CUSTOMER_CODE ELSE A.TO_SITE END
                             , A.PLANT_ISSUE_DATE
                             , A.SHIP_TYPE
                             , A.TO_SITE
                       ) XD
                UNION ALL
                /* OWMS 반품실적 */
                SELECT XE.DIVISION_ID     AS DIVISION_ID
                     , 'R'                AS TYPE
                     , NULL               AS ERP_SO_NO
                     , NULL               AS CONFIRM_ID
                     , XE.ITEM_ID         AS ITEM_ID
                     , XE.FROM_SITE       AS FROM_SITE
                     , XE.TO_SITE         AS TO_SITE
                     , NULL               AS END_CUSTOMER
                     , '-'                AS TEAM
                     , XE.QTY             AS QTY
                     , XE.YYYYMMDD        AS YYYYMMDD
                     , NULL               AS TRANSPORT_MODE
                     , NULL               AS INCOTERMS
                     , NULL               AS ETD_DATE
                     , NULL               AS ETA_DATE
                     , XE.SHIP_TYPE       AS SHIP_TYPE
                  FROM (
                        SELECT B.DIVISION_ID      AS DIVISION_ID
                             , B.ITEM_ID          AS ITEM_ID
                             , B.FROM_SITE        AS FROM_SITE
                             , '*'                AS TO_SITE
                             , SUM(B.RECIEPT_QTY) AS QTY
                             , B.RECIEPT_DATE     AS YYYYMMDD
                             , NULL               AS SHIP_TYPE
                          FROM SSP_DNM_SHIP_RETURN_OWMS B
                         WHERE B.RECIEPT_DATE BETWEEN P_FROM_YYYYMMDD AND P_TO_YYYYMMDD
                         GROUP BY B.DIVISION_ID
                             , B.ITEM_ID
                             , B.FROM_SITE
                             , B.RECIEPT_DATE
                       ) XE
               ) X
             , SCM_MST_SITE B
             , SCM_ADM_LOOKUP_MASTER_DETAIL C
             , SSP_MST_MODEL_USER M
         WHERE B.DIVISION_ID = X.DIVISION_ID
           AND B.SCM_SITE_ID = X.FROM_SITE
           AND B.OPERATION_GROUP <> 'E'
           AND C.LOOKUP_TYPE = 'SSP_SHIPMENT_RESULT_TYPE'   /* LOOKUP에 등록된 공정만 */
           AND C.SEGMENT1    = X.TYPE
           AND C.VALID_YN    = 'Y'
           AND M.DIVISION_ID(+) = X.DIVISION_ID
           AND M.FROM_SITE(+)   = X.FROM_SITE
           AND M.ITEM_ID(+)     = X.ITEM_ID
           AND M.VALID_YN(+)    = 'Y'
           AND X.DIVISION_ID = P_DIVISION_ID
           AND ((P_COMPANY_ID IS NULL OR P_COMPANY_ID = '') OR B.COMPANY_ID = P_COMPANY_ID)
           AND ((P_FROM_SITE IS NULL OR P_FROM_SITE = '')
                 OR  UPPER(P_FROM_SITE) = 'ALL'
                 OR X.FROM_SITE IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(P_FROM_SITE, ','))))
           AND ((P_ITEM_ID IS NULL OR P_ITEM_ID = '')
                 OR  UPPER(P_ITEM_ID) = 'ALL'
--               OR X.ITEM_ID IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(P_ITEM_ID, ','))))
                 OR X.ITEM_ID IN (SELECT COLUMN_VALUE FROM TABLE(V_ITEM_TAB)))
           AND ((P_TYPE IS NULL OR P_TYPE = '')
                 OR X.TYPE IN (SELECT TOKEN FROM TABLE(FN_STRING_SPLIT(P_TYPE, ','))))
           /* 체크박스 체크 여부 조회 시작(P_NONCHK = 'Y' : 체크박스 선택 안한 상태) */
           AND ((P_NONCHK = 'Y' AND 1 = 1)
                 OR M.USER_ID IN (SELECT CASE WHEN P_MYMODELCHK = 'Y' THEN P_USER_ID ELSE 'X' END FROM DUAL
                                   UNION
                                  SELECT CASE WHEN P_DELEGATEECHK = 'Y' THEN USER_ID ELSE 'X' END
                                    FROM SSP_MST_DELEGATE
                                   WHERE VALID_YN = 'Y'
                                     AND DELEGATEE_ID = P_USER_ID
                                   GROUP BY USER_ID)
                 OR M.PART_LEADER = CASE WHEN P_PARTLEADERCHK = 'Y' THEN P_USER_ID ELSE 'X' END
                 OR M.TEAM_LEADER = CASE WHEN P_TEAMLEADERCHK = 'Y' THEN P_USER_ID ELSE 'X' END)
           /* 체크박스 체크 여부 조회 끝 */
         ORDER BY X.DIVISION_ID
             , X.FROM_SITE
             , X.YYYYMMDD
             , X.ITEM_ID
             , X.TO_SITE
             , C.DISPLAY_SEQ
             , X.CONFIRM_ID;

    END P_SSP0015_GET_SHIPMENT_RESULT;
END PKG_SSP0015_PT;
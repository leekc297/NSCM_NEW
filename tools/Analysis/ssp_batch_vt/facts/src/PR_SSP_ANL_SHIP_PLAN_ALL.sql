PROCEDURE         PR_SSP_ANL_SHIP_PLAN_ALL
(
    P_PLAN_START_YYYYMMDD   IN VARCHAR2
)
/***************************************************************************************************
 * Program ID   : PR_SSP_ANL_SHIP_PLAN_ALL
 * Description  : PLAN ALL
 * OutTable     : SSP_ANL_SHIP_PLAN_ALL
 * Execute      : EXEC PR_SSP_ANL_SHIP_PLAN_ALL
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2021.03.17   SSP Pjt.       Create
 * 2021.09.01   SSP Pjt.       SCP_MST_BOD_N_V 적용
 * 2022.04.01   SSP Pjt.       JV DIVISION_ID 적용
 * 2026.07.06   ZIONEX         [PJ202650304] NextSCM Migration
 * 2026.10.28   ZIONEX         [PJ202650304] MSP·WSP 점검값 3자로 잘라 넣음 (SUBSTR, AS-IS nvarchar(3) 잘림과 같게 — 월요일 계획 시작일 ORA-06502 해결)
 * 2026.10.28   ZIONEX         [PJ202650304] 사용자 이름 붙이기 12곳 NULL 이면 NULL (AS-IS '+' 와 같게)
 ****************************************************************************************************/
AS


    /* LOG 용 변수 설정 */
    V_BATCH_USER            VARCHAR2(150 CHAR) := 'SCS_BATCH';
    V_PROGRAM_NAME          VARCHAR2(150 CHAR) := 'PR_SSP_ANL_SHIP_PLAN_ALL';
    V_LOG_TYPE              VARCHAR2(30 CHAR);   /* START/END/ERROR/... */
    N_LOG_COUNT             NUMBER := 0;
    V_LOG_MESSAGE           VARCHAR2(1000 CHAR);
    V_DESCRIPTION           VARCHAR2(500 CHAR);      /* 상세설명 */
    V_TABLE_ID              VARCHAR2(150 CHAR) := 'SSP_ANL_SHIP_PLAN_ALL'; /* 테이블 필수 */
    D_EVENT_DATE            DATE;
    V_INSERT_CNT            NUMBER := 0;
    V_INSERT_SUM            NUMBER := 0;

    V_P_LANGUAGE            VARCHAR2(10 CHAR) := 'KO';
    V_MSP_CHECK             VARCHAR2(3 CHAR) := '-';
    V_WSP_CHECK             VARCHAR2(3 CHAR) := '-';
    V_FROM_YYYYMMDD         VARCHAR2(8 CHAR);
    V_TO_YYYYMMDD           VARCHAR2(8 CHAR);
    V_PLAN_START_YYYYMMDD   VARCHAR2(8 CHAR);

    V_INX                   NUMBER := 0;
    V_MAX_NUM               NUMBER := 0;


    V_EE_YN                 VARCHAR2(1 CHAR);
    V_DIVISION_ID           VARCHAR2(10 CHAR);
    V_ORG_DIVISION_ID       VARCHAR2(10 CHAR);
    V_COMPANY_ID            VARCHAR2(10 CHAR);
    V_COUNT_CHECK           NUMBER;

BEGIN


    DELETE FROM GT_PRSSP_ANL_SHIP_PLAN_ALL;

    IF P_PLAN_START_YYYYMMDD IS NULL OR P_PLAN_START_YYYYMMDD = '' THEN
        V_PLAN_START_YYYYMMDD := TO_CHAR(SYSDATE - 1, 'YYYYMMDD');
    ELSE
        V_PLAN_START_YYYYMMDD := P_PLAN_START_YYYYMMDD;
    END IF;

    /* 집계(COUNT/MIN)라 항상 1행 -> SELECT INTO 안전 */
    SELECT SUBSTR(CASE WHEN COUNT(*) > 0 THEN MIN(BASIS_YYYYMM) ELSE '-' END, 1, 3)   /* 2026.10.28 AS-IS @v_msp_check nvarchar(3) 대입 잘림과 같게 (6자리면 ORA-06502) */
      INTO V_MSP_CHECK
      FROM SCM_SYS_CALENDAR_M C
     WHERE C.ISO_YYYYWW = (SELECT MIN(ISO_YYYYWW) AS ISO_YYYYWW
                             FROM SCM_SYS_CALENDAR_M
                            WHERE BASIS_YYYYMMDD >= V_PLAN_START_YYYYMMDD
                              AND BASIS_YYYYMMDD < TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD') + 7, 'YYYYMMDD'))
       AND DATE_SHORT2_NAME = '1';


    /* Oracle SELECT INTO 0행=NO_DATA_FOUND/다건=TOO_MANY_ROWS 발산 회피 위해 */

    SELECT SUBSTR(NVL(MAX(CASE WHEN C.BASIS_YYYYMMDD = V_PLAN_START_YYYYMMDD THEN ISO_YYYYWW ELSE '-' END), '-'), 1, 3)   /* 2026.10.28 AS-IS @v_wsp_check nvarchar(3) 대입 잘림과 같게 */
      INTO V_WSP_CHECK
      FROM SCM_SYS_CALENDAR_M C
     WHERE C.ISO_YYYYWW = (SELECT MIN(ISO_YYYYWW) AS ISO_YYYYWW
                             FROM SCM_SYS_CALENDAR_M
                            WHERE BASIS_YYYYMMDD >= V_PLAN_START_YYYYMMDD
                              AND BASIS_YYYYMMDD < TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD') + 7, 'YYYYMMDD'))
       AND C.DAYOFWEEK = 'MON';

    /* @TAB 적재. TID = ROW_NUMBER() OVER(ORDER BY DISPLAY_SEQ) 로 IDENTITY(1,1) 재현. */
    /* 단일 LEFT OUTER 자체조인이나 WHERE가 아우터(널생성)측 Y를 '!=' 필터 → (+) 상수/필터조건 적용 모호(C2 오적용 위험), 정합성 우선 ANSI JOIN 보존 */
    INSERT INTO GT_PRSSP_ANL_SHIP_PLAN_ALL
           (TID
          , EE_YN
          , DIVISION_ID
          , COMPANY_ID)
    SELECT ROW_NUMBER() OVER (ORDER BY X.DISPLAY_SEQ)
         , X.SEGMENT1
         , X.SEGMENT2
         , X.SEGMENT3
      FROM SCM_ADM_LOOKUP_MASTER_DETAIL X
           LEFT OUTER JOIN SCM_ADM_LOOKUP_MASTER_DETAIL Y
        ON X.LOOKUP_TYPE = Y.LOOKUP_TYPE
       AND X.SEGMENT1 = Y.SEGMENT1
       AND X.SEGMENT2 = Y.SEGMENT2
       AND X.SEGMENT3 = Y.SEGMENT3
       AND Y.VALID_YN = 'Y'
     WHERE 1 = 1
       AND X.LOOKUP_TYPE = 'SSP_ANL_SHIP_PLAN_ALL'
       AND X.VALID_YN = 'Y'
       AND Y.ATTRIBUTE1 != V_PLAN_START_YYYYMMDD;

    SELECT 1
         , COUNT(*)
      INTO V_INX
         , V_MAX_NUM
      FROM GT_PRSSP_ANL_SHIP_PLAN_ALL;

    IF V_MAX_NUM = 0 THEN
        RETURN;
    END IF;

    /* --------------------------------------------------------- */
    /* START LOG */
    /* --------------------------------------------------------- */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' PR_SSP_ANL_SHIP_PLAN_ALL INSERT LOGIC';
    D_EVENT_DATE  := SYSTIMESTAMP;

    PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                       , P_LOG_TYPE     => V_LOG_TYPE
                       , P_LOG_COUNT    => N_LOG_COUNT
                       , P_LOG_MESSAGE  => V_LOG_MESSAGE
                       , P_DESCRIPTION  => V_DESCRIPTION
                       , P_EVENT_DATE   => D_EVENT_DATE
                       , P_USER_ID      => V_BATCH_USER);

    WHILE V_INX <= V_MAX_NUM
    LOOP
        BEGIN

            SELECT T.EE_YN
                 , T.DIVISION_ID
                 , T.COMPANY_ID
                 , D.ATTRIBUTE3
              INTO V_EE_YN
                 , V_DIVISION_ID
                 , V_COMPANY_ID
                 , V_ORG_DIVISION_ID
              FROM GT_PRSSP_ANL_SHIP_PLAN_ALL T
                   JOIN SCM_MST_DIVISION D
                ON T.DIVISION_ID = D.DIVISION_ID
             WHERE TID = V_INX;

            IF V_ORG_DIVISION_ID = '40' AND V_EE_YN = 'N' THEN

                SELECT COUNT(A.PLAN_START_YYYYMMDD)
                  INTO V_COUNT_CHECK
                  FROM SSP_ANL_SHIP_PLAN_40 A
                       INNER JOIN SCM_MST_SITE MS
                    ON A.DIVISION_ID = MS.DIVISION_ID
                   AND A.FROM_SITE = MS.SCM_SITE_ID
                   AND MS.SITE_TYPE = 'PLANT'
                   /* AND A.DIVISION_ID = V_DIVISION_ID */
                   AND MS.OPERATION_GROUP IN ('A', 'P')
                 WHERE A.DIVISION_ID = V_DIVISION_ID
                   AND A.PLAN_START_YYYYMMDD = TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD') + 1, 'YYYYMMDD')
                   AND A.PLAN_TYPE = 'SP'
                   AND A.SEQ = 1
                   AND A.MEASURE = 'SHIP_CONFIRM'
                   AND MS.COMPANY_ID = V_COMPANY_ID;

                IF V_COUNT_CHECK > 0 THEN

                    V_FROM_YYYYMMDD := V_PLAN_START_YYYYMMDD;
                    V_TO_YYYYMMDD   := TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD') + 83, 'YYYYMMDD');


                    INSERT INTO SSP_ANL_SHIP_PLAN_ALL
                         ( DIVISION_ID
                         , PLAN_START_YYYYMMDD
                         , PLAN_TYPE
                         , SEQ
                         , COMPANY_ID
                         , OPERATION_GROUP
                         , ERP_SO_NO
                         , SHIPMENT_STATUS
                         , ITEM_ID
                         , NICK_NAME
                         , FROM_SITE_DESCRIPTION
                         , TO_SITE_DESCRIPTION
                         , PROJECT_CODE
                         , PROJECT_NAME
                         , END_CUSTOMER
                         , MTK_OWNER
                         , REQUESTOR
                         , SHIPMENT_CONFIRM_QTY
                         , YYYYMMDD
                         , TRANSPORT_MODE
                         , REMARKS2
                         , REMARKS
                         , CHANGE_REASON_CODE
                         , CHANGE_REASON_DETAIL
                         , REMARKS3
                         , TO_SITE_SOLDTO_CODE
                         , SOLDTO_DESCRIPTION
                         , TO_SITE_SHIPTO_CODE
                         , SHIPTO_DESCRIPTION
                         , INCOTERMS
                         , LT_DAY
                         , ETD
                         , ETA
                         , EXPECTED_SHIPPING_DATE
                         , FCST_TYPE
                         , UPDATED_BY
                         , UPDATED_DATE
                         , CHANGE_REQ_NO
                         , CHECK_NEED_YN
                         , MODEL_USER
                         , CONFIRM_ID
                         , FROM_SITE
                         , TO_SITE
                         , ERP_STATUS
                         , BOD_ID
                         , CHANGE_TYPE
                         , EDIT_REMARKS
                         , EDIT_MAIN
                         , ELECTRODE_YN
                         , ELECTRODE_TYPE
                         , ORIGIN_FROM_DIVISION_ID
                         , ORIGIN_TO_DIVISION_ID
                         , MSP
                         , WSP )
                    SELECT DIVISION_ID
                         , V_PLAN_START_YYYYMMDD
                         , 'SP'
                         , 1
                         , COMPANY_ID
                         , OPERATION_GROUP
                         , ERP_SO_NO
                         , SHIPMENT_STATUS
                         , ITEM_ID
                         , NICK_NAME
                         , FROM_SITE_DESCRIPTION
                         , TO_SITE_DESCRIPTION
                         , PROJECT_CODE
                         , PROJECT_NAME
                         , END_CUSTOMER
                         , MTK_OWNER
                         , REQUESTOR
                         , SHIPMENT_CONFIRM_QTY
                         , SHIPMENT_DATE AS YYYYMMDD
                         , TRANSPORT_MODE
                         , REMARKS2
                         , REMARKS
                         , CHANGE_REASON_CODE
                         , CHANGE_REASON_DETAIL
                         , REMARKS3
                         , TO_SITE_SOLDTO_CODE
                         , SOLDTO_DESCRIPTION
                         , TO_SITE_SHIPTO_CODE
                         , SHIPTO_DESCRIPTION
                         , INCOTERMS
                         , LT_DAY
                         , ETD
                         , ETA
                         , EXPECTED_SHIPPING_DATE
                         , FCST_TYPE
                         , UPDATED_BY
                         , UPDATED_DATE
                         , CHANGE_REQ_NO
                         , CHECK_NEED_YN
                         , MODEL_USER
                         , CONFIRM_ID
                         , FROM_SITE
                         , TO_SITE
                         , ERP_STATUS
                         , BOD_ID
                         , CHANGE_TYPE
                         , EDIT_REMARKS
                         , EDIT_MAIN
                         , ELECTRODE_YN
                         , ELECTRODE_TYPE
                         , ORIGIN_FROM_DIVISION_ID
                         , ORIGIN_TO_DIVISION_ID
                         , V_MSP_CHECK
                         , V_WSP_CHECK
                      FROM (
                                SELECT
                                       A.DIVISION_ID
                                      ,A.FROM_SITE_COMPANY_ID AS COMPANY_ID
                                      ,MS.OPERATION_GROUP
                                      ,A.ERP_SO_NO
                                      ,A.SHIPMENT_STATUS
                                      ,A.PROJECT_CODE
                                      ,FN_GET_PROJECT_NAME((CASE WHEN A.DIVISION_ID = 'EE' THEN A.ORIGIN_FROM_DIVISION_ID ELSE A.DIVISION_ID END), A.PROJECT_CODE) PROJECT_NAME
                                      ,A.FCST_TYPE
                                      ,A.ITEM_ID
                                      ,FN_GET_ITEM_NICKNAME((CASE WHEN A.DIVISION_ID = 'EE' THEN A.ORIGIN_FROM_DIVISION_ID ELSE A.DIVISION_ID END), A.ITEM_ID) AS NICK_NAME
                                      ,A.YYYYMMDD AS SHIPMENT_DATE
                                      ,A.BEFORE_QTY AS BEFORE_QTY
                                      ,TRUNC(A.QTY) AS SHIPMENT_CONFIRM_QTY
                                      ,A.REMARKS
                                      ,A.REMARKS2
                                      ,A.REMARKS3
                                      ,A.FROM_SITE
                                      ,NVL(FN_GET_SCM_SITE_DESCRIPTION(A.DIVISION_ID, A.FROM_SITE), '-') AS FROM_SITE_DESCRIPTION
                                      ,A.TO_SITE
                                      ,NVL(FN_GET_SCM_SITE_DESCRIPTION(A.DIVISION_ID, A.TO_SITE), '-') AS TO_SITE_DESCRIPTION
                                      ,A.TO_SITE_SOLDTO_CODE
                                      ,A.TO_SITE_SHIPTO_CODE
                                      ,FN_GET_SITE_CUSTOMER_INFO((CASE WHEN A.DIVISION_ID = 'EE' THEN A.ORIGIN_FROM_DIVISION_ID ELSE A.DIVISION_ID END), A.TO_SITE, 'SOLDTO_DESCRIPTION') AS SOLDTO_DESCRIPTION
                                      ,FN_GET_SITE_CUSTOMER_INFO((CASE WHEN A.DIVISION_ID = 'EE' THEN A.ORIGIN_FROM_DIVISION_ID ELSE A.DIVISION_ID END), A.TO_SITE, 'SHIPTO_DESCRIPTION') AS SHIPTO_DESCRIPTION
                                      ,A.BOD_ID
                                      ,B.SSP_INCOTERMS AS INCOTERMS
                                      ,B.TRANSPORT_MODE
                                      ,B.LT_TOTAL AS LT_DAY
                                      ,A.ETD_DATE AS ETD
                                      ,A.ETA_DATE AS ETA
                                      ,CASE WHEN B.TRANSPORT_MODE = 'TRK' THEN '-' ELSE FN_GET_SSP_EXPECTED_SHIP_DATE(A.DIVISION_ID, A.BOD_ID, A.YYYYMMDD) END AS EXPECTED_SHIPPING_DATE
                                      ,A.CONFIRM_ID
                                      ,CASE WHEN (CASE WHEN V_P_LANGUAGE = 'KO' THEN U.USER_NM ELSE U.USER_ENG_NM END) IS NULL THEN NULL ELSE CASE WHEN V_P_LANGUAGE = 'KO' THEN U.USER_NM ELSE U.USER_ENG_NM END || '(' || A.LAST_UPDATED_BY || ')' END UPDATED_BY   /* 2026.10.28 AS-IS '+' NULL 전파와 같게 */
                                      ,CASE WHEN U.USER_NM IS NOT NULL THEN A.LAST_UPDATE_DATE ELSE NULL END UPDATED_DATE
                                      ,A.ERP_STATUS
                                      ,A.CHANGE_TYPE
                                      ,TO_CHAR(A.ROUTE_ID) NEW_ROUTE_ID, A.BOD_ID NEW_BOD_ID, B.SSP_INCOTERMS NEW_INCOTERMS, A.D_COUNTRY NEW_D_COUNTRY, A.D_PORT_CODE NEW_D_PORT_CODE, A.A_COUNTRY NEW_A_COUNTRY, A.A_PORT_CODE NEW_A_PORT_CODE
                                      ,TO_CHAR(A.CUSTOMER_LT) NEW_CUSTOMER_LT, A.TO_COUNTRY NEW_TO_COUNTRY, A.TO_CITY NEW_TO_CITY, TO_CHAR(TO_DATE(A.ETA_DATE, 'YYYYMMDD'), 'YYYY-MM-DD') NEW_ETA, TO_CHAR(TO_DATE(A.ETD_DATE, 'YYYYMMDD'), 'YYYY-MM-DD') NEW_ETD, TO_CHAR(B.LT_TOTAL) NEW_LT_DAY, B.TRANSPORT_MODE NEW_TRANSPORT_MODE , TO_CHAR(TO_DATE(A.YYYYMMDD, 'YYYYMMDD'), 'YYYY-MM-DD') NEW_SHIPMENT_DATE
                                      ,'N' EDIT_REMARKS, 'N' EDIT_MAIN, NVL(A.CHECK_NEED_YN, 'N') CHECK_NEED_YN
                                      ,NVL(CASE WHEN A.DIVISION_ID = '40' THEN CASE WHEN A.PROJECT_CODE IS NOT NULL AND A.PROJECT_CODE != '-' THEN A.PROJECT_CODE ELSE G.PROJECT_CODE END WHEN A.DIVISION_ID = 'EE' AND A.ORIGIN_TO_DIVISION_ID = '40' THEN G.PROJECT_CODE ELSE F.END_CUSTOMER END, '-') END_CUSTOMER
                                      ,A.ELECTRODE_YN, A.ELECTRODE_TYPE, A.ORIGIN_FROM_DIVISION_ID, A.ORIGIN_TO_DIVISION_ID, NULL AS CHANGE_REQ_NO/* H.CHANGE_REQ_NO */                                      
                                      ,CASE WHEN (CASE WHEN V_P_LANGUAGE = 'KO' THEN U2.USER_NM ELSE U2.USER_ENG_NM END) IS NULL THEN NULL ELSE CASE WHEN V_P_LANGUAGE = 'KO' THEN U2.USER_NM ELSE U2.USER_ENG_NM END || '(' || MU.USER_ID || ')' END MODEL_USER   /* 2026.10.28 AS-IS '+' NULL 전파와 같게 */
                                      ,TO_CHAR(FN_GET_SSP_MKT_OWNER_NAME(SI.OWNER, ',', ''||V_P_LANGUAGE||'')) AS MTK_OWNER
                                      ,CASE WHEN (CASE WHEN V_P_LANGUAGE = 'KO' THEN U3.USER_NM ELSE U3.USER_ENG_NM END) IS NULL THEN NULL ELSE CASE WHEN V_P_LANGUAGE = 'KO' THEN U3.USER_NM ELSE U3.USER_ENG_NM END || '(' || A.REQUESTOR || ')' END REQUESTOR   /* 2026.10.28 AS-IS '+' NULL 전파와 같게 */
                                      ,'-' AS CHANGE_REASON_CODE
                                      ,'' AS CHANGE_REASON_DETAIL
                                  FROM SSP_ANL_SHIP_CONFIRM A
                                       INNER JOIN SCM_MST_SITE MS
                                    ON A.DIVISION_ID = MS.DIVISION_ID
                                   AND A.FROM_SITE = MS.SCM_SITE_ID
                                   AND MS.SITE_TYPE = 'PLANT'
                                   /* AND A.DIVISION_ID = V_DIVISION_ID */
                                   AND MS.OPERATION_GROUP IN ('A', 'P')
                                       INNER JOIN SCP_MST_BOD_N_V B ON (CASE WHEN A.DIVISION_ID = 'EE' THEN A.ORIGIN_FROM_DIVISION_ID ELSE A.DIVISION_ID END) = B.DIVISION_ID  AND A.BOD_ID = B.BOD_ID
                                       LEFT OUTER JOIN SCM_ADM_USER_M U ON UPPER(A.LAST_UPDATED_BY) = UPPER(U.USER_ID) AND U.USE_YN = 'Y'
                                       LEFT OUTER JOIN SCM_MST_SITE F ON F.DIVISION_ID = A.ORIGIN_TO_DIVISION_ID AND F.SCM_SITE_ID = A.TO_SITE
                                       LEFT OUTER JOIN (SELECT DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, ITEM_ID
                                                          FROM (
                                                               SELECT DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, ITEM_ID,ROW_NUMBER() OVER(PARTITION BY DIVISION_ID, SCM_SITE_ID, ITEM_ID ORDER BY PROJECT_CODE) NUM
                                                                 FROM SCM_MST_SITE_ITEM
                                                               ) A
                                                       WHERE NUM = 1) G
                                    ON G.DIVISION_ID = (CASE WHEN A.DIVISION_ID = 'EE' THEN A.ORIGIN_TO_DIVISION_ID ELSE A.DIVISION_ID END) AND G.SCM_SITE_ID = A.TO_SITE AND G.ITEM_ID = A.ITEM_ID
                                    /* LEFT OUTER JOIN (SELECT CONFIRM_ID, CHANGE_REQ_NO */
                                    /* FROM ( */
                                    /* SELECT CONFIRM_ID, CHANGE_REQ_NO,ROW_NUMBER() OVER(PARTITION BY CONFIRM_ID ORDER BY CHANGE_REQ_NO DESC) NUM */
                                    /* FROM SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE */
                                    /* WHERE VALID_YN = 'Y' */
                                    /* ) A */
                                    /* WHERE NUM = 1) H */
                                    /* ON H.CONFIRM_ID = A.CONFIRM_ID */
                                       LEFT OUTER JOIN SSP_MST_MODEL_USER MU ON MU.DIVISION_ID = A.ORIGIN_FROM_DIVISION_ID AND MU.FROM_SITE = A.FROM_SITE AND MU.ITEM_ID = A.ITEM_ID AND MU.VALID_YN = 'Y'
                                       LEFT OUTER JOIN SCM_ADM_USER_M U2 ON UPPER(MU.USER_ID) = UPPER(U2.USER_ID) AND U2.USE_YN = 'Y'
                                       LEFT OUTER JOIN SCM_ADM_USER_M U3 ON UPPER(A.REQUESTOR) = UPPER(U3.USER_ID) AND U3.USE_YN = 'Y'
                                       LEFT OUTER JOIN SCM_MST_SITE_ITEM SI
                                    ON SI.DIVISION_ID  = (CASE WHEN A.DIVISION_ID ='EE' THEN A.ORIGIN_TO_DIVISION_ID ELSE A.DIVISION_ID END)
                                   AND SI.SCM_SITE_ID  = A.TO_SITE
                                   AND SI.ITEM_ID  = A.ITEM_ID
                                   AND SI.PROJECT_CODE  = A.PROJECT_CODE
                                    /* LEFT OUTER JOIN SSP_ANL_SHIP_CONFIRM_CHG_REQ T1 */
                                    /* ON H.CHANGE_REQ_NO = T1.CHANGE_REQ_NO */
                                 WHERE 1=1
                                   AND YYYYMMDD >= V_FROM_YYYYMMDD AND YYYYMMDD <= V_TO_YYYYMMDD
                                   AND A.DIVISION_ID  = V_DIVISION_ID
                                   AND A.FROM_SITE_COMPANY_ID IN ( SELECT TOKEN FROM TABLE(UF_FX_STRING_SPLIT(V_COMPANY_ID, ',')) )
                                   AND (A.SHIPMENT_STATUS IS NOT NULL AND A.SHIPMENT_STATUS IS NOT NULL)
                                   AND A.QTY > 0
                                   AND A.CHANGE_TYPE <> 'N'
                                   AND A.BIZ_TYPE <> 'E'

                             UNION ALL

                            SELECT
                                   DIVISION_ID
                                  ,COMPANY_ID
                                  ,OPERATION_GROUP
                                  ,ERP_SO_NO
                                  ,SHIPMENT_STATUS
                                  ,PROJECT_CODE
                                  ,PROJECT_NAME
                                  ,FCST_TYPE
                                  ,ITEM_ID
                                  ,NICK_NAME
                                  ,SHIPMENT_DATE
                                  ,0 AS BEFORE_QTY
                                  ,QTY
                                  ,REMARKS
                                  ,REMARKS2
                                  ,REMARKS3
                                  ,FROM_SITE
                                  ,FROM_SITE_DESCRIPTION
                                  ,TO_SITE
                                  ,TO_SITE_DESCRIPTION
                                  ,TO_SITE_SOLDTO_CODE
                                  ,TO_SITE_SHIPTO_CODE
                                  ,SOLDTO_DESCRIPTION
                                  ,SHIPTO_DESCRIPTION
                                  ,BOD_ID
                                  ,INCOTERMS
                                  ,TRANSPORT_MODE
                                  ,LT_TOTAL
                                  ,ETD
                                  ,ETA
                                  ,EXPECTED_SHIPPING_DATE
                                  ,CONFIRM_ID
                                  ,LAST_UPDATED_BY
                                  ,LAST_UPDATE_DATE
                                  ,'-' AS ERP_STATUS
                                  ,'-' AS CHANGE_TYPE
                                  ,'-' AS NEW_ROUTE_ID
                                  ,'-' AS NEW_BOD_ID
                                  ,'-' AS NEW_INCOTERMS
                                  ,'-' AS NEW_D_COUNTRY
                                  ,'-' AS NEW_D_PORT_CODE
                                  ,'-' AS NEW_A_COUNTRY
                                  ,'-' AS NEW_A_PORT_CODE
                                  ,'-' AS NEW_CUSTOMER_LT
                                  ,'-' AS NEW_TO_COUNTRY
                                  ,'-' AS NEW_TO_CITY
                                  ,'-' AS NEW_ETA
                                  ,'-' AS NEW_ETD
                                  ,'-' AS NEW_LT_DAY
                                  ,'-' AS NEW_TRANSPORT_MODE
                                  ,'-' AS NEW_SHIPMENT_DATE
                                  ,'-' AS EDIT_REMARKS
                                  ,'-' AS EDIT_MAIN
                                  ,'-' AS CHECK_NEED_YN
                                  ,'-' AS END_CUSTOMER
                                  ,'-' AS ELECTRODE_YN
                                  ,'-' AS ELECTRODE_TYPE
                                  ,'-' AS ORIGIN_FROM_DIVISION_ID
                                  ,'-' AS ORIGIN_TO_DIVISION_ID
                                  ,'-' AS CHANGE_REQ_NO
                                  ,'-' AS MODEL_USER
                                  ,'-' AS MTK_OWNER
                                  ,'-' AS REQUESTOR
                                  ,'-' AS CHANGE_REASON_CODE
                                  ,'-' AS CHANGE_REASON_DETAIL
                             FROM (
                                  SELECT
                                         TT0.DIVISION_ID
                                        ,TT2.COMPANY_ID
                                        ,TT2.OPERATION_GROUP
                                        ,NULL AS ERP_SO_NO
                                        ,'P' AS SHIPMENT_STATUS
                                        ,TT0. ITEM_ID
                                        ,FN_GET_ITEM_NICKNAME(TT0.DIVISION_ID, TT0.ITEM_ID) AS NICK_NAME
                                        ,TT0.DIVISION_ID AS ORIGIN_FROM_DIVISION_ID
                                        ,TT0.DIVISION_ID AS ORIGIN_TO_DIVISION_ID
                                        ,TT0.PLANT_SITE_ID AS FROM_SITE
                                        ,NVL(FN_GET_SCM_SITE_DESCRIPTION(TT0.DIVISION_ID, TT0.PLANT_SITE_ID), '-') AS FROM_SITE_DESCRIPTION
                                        ,TT0.SCM_SITE_ID AS TO_SITE
                                        ,NVL(FN_GET_SCM_SITE_DESCRIPTION(TT0.DIVISION_ID, TT0.SCM_SITE_ID), '-') AS TO_SITE_DESCRIPTION
                                        ,TT0.PROJECT_CODE
                                        ,NVL(FN_GET_PROJECT_NAME(TT0.DIVISION_ID, TT0.PROJECT_CODE),'-') AS PROJECT_NAME
                                        ,'-' AS REQUESTOR
                                        ,TT0.QTY
                                        ,TT0.YYYYMMDD AS SHIPMENT_DATE
                                        ,TT0.BOD_ID
                                        ,TT0.INCOTERMS
                                        ,TT0.TRANSPORT_MODE
                                        ,FN_GET_SITE_CUSTOMER_INFO(TT0.DIVISION_ID, TT0.SCM_SITE_ID, 'SOLDTO_CODE') AS TO_SITE_SOLDTO_CODE
                                        ,FN_GET_SITE_CUSTOMER_INFO(TT0.DIVISION_ID, TT0.SCM_SITE_ID, 'SHIPTO_CODE') AS TO_SITE_SHIPTO_CODE
                                        ,FN_GET_SITE_CUSTOMER_INFO(TT0.DIVISION_ID, TT0.SCM_SITE_ID, 'SOLDTO_DESCRIPTION') AS SOLDTO_DESCRIPTION
                                        ,FN_GET_SITE_CUSTOMER_INFO(TT0.DIVISION_ID, TT0.SCM_SITE_ID, 'SHIPTO_DESCRIPTION') AS SHIPTO_DESCRIPTION
                                        ,'-' AS REMARKS2
                                        ,'-' AS REMARKS
                                        ,'-' AS CHANGE_REQ_NO
                                        ,'-' AS REMARKS3
                                        ,TT0.YYYYMMDD AS ETD
                                        ,FN_GET_SSP_ETA_DATE(TT0.DIVISION_ID, TT0.BOD_ID, TT0.YYYYMMDD) AS ETA
                                        ,CASE WHEN TT0.TRANSPORT_MODE = 'TRK' THEN '-' ELSE FN_GET_SSP_EXPECTED_SHIP_DATE(TT0.DIVISION_ID, TT0.BOD_ID, TT0.YYYYMMDD) END AS EXPECTED_SHIPPING_DATE
                                        ,TT1.LT_TOTAL
                                        ,TT0.LAST_UPDATED_BY
                                        ,TT0.LAST_UPDATE_DATE
                                        ,'-' AS CONFIRM_ID
                                        ,TT0.FCST_TYPE
                                        ,CASE WHEN NVL(TT2.SHIP_FROZEN, 0) > 0 THEN TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD') + NVL(TT2.SHIP_FROZEN, 0), 'YYYYMMDD') ELSE V_PLAN_START_YYYYMMDD END AS FROZEN_YYYYMMDD
                                   FROM DM_PLN_SHIPMENT_REQ TT0
                                        INNER JOIN SCP_MST_BOD_N_V TT1 ON TT0.DIVISION_ID = TT1.DIVISION_ID  AND TT0.BOD_ID = TT1.BOD_ID
                                        INNER JOIN SCM_MST_SITE TT2
                                     ON TT0.DIVISION_ID = TT2.DIVISION_ID
                                    AND TT0.PLANT_SITE_ID = TT2.SCM_SITE_ID
                                    AND TT2.SITE_TYPE       = 'PLANT'
                                    AND TT2.VALID_YN        = 'Y'
                                        LEFT OUTER JOIN SSP_MST_MODEL_USER MU ON MU.DIVISION_ID = TT0.DIVISION_ID AND MU.FROM_SITE = TT0.PLANT_SITE_ID AND MU.ITEM_ID = TT0.ITEM_ID AND MU.VALID_YN = 'Y'
                                        LEFT OUTER JOIN SCM_ADM_USER_M U2 ON UPPER(MU.USER_ID) = UPPER(U2.USER_ID) AND U2.USE_YN = 'Y'
                                  WHERE 1 = 1
                                    AND TT0.DIVISION_ID = V_DIVISION_ID
                                    AND TT2.COMPANY_ID IN ( SELECT TOKEN FROM TABLE(UF_FX_STRING_SPLIT(V_COMPANY_ID, ',')) )
                                  ) T
                                WHERE 1 = 1
                                  AND T.SHIPMENT_DATE >= T.FROZEN_YYYYMMDD
                                  AND T.SHIPMENT_DATE <= V_TO_YYYYMMDD
                                    ) AA
                        ORDER BY AA.DIVISION_ID, AA.SHIPMENT_STATUS, AA.SHIPMENT_DATE,  AA.ITEM_ID, AA.ERP_SO_NO DESC , AA.FROM_SITE, AA.TO_SITE, AA.PROJECT_CODE, AA.FCST_TYPE;

                END IF;
            ELSIF V_ORG_DIVISION_ID IN ('81', '82') AND V_EE_YN = 'N' THEN

                SELECT COUNT(PLAN_START_YYYYMMDD)
                  INTO V_COUNT_CHECK
                  FROM SSP_MST_SHIP_PLAN_SCHEDULE
                 WHERE PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD
                   AND PLAN_CUTOFF_CREATE_YN = 'Y'
                   AND COMPANY_ID = V_COMPANY_ID;

                IF V_COUNT_CHECK > 0 THEN

                    V_FROM_YYYYMMDD := V_PLAN_START_YYYYMMDD;
                    V_TO_YYYYMMDD   := TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD') + 55, 'YYYYMMDD');


                    INSERT INTO SSP_ANL_SHIP_PLAN_ALL
                         ( DIVISION_ID
                         , PLAN_START_YYYYMMDD
                         , PLAN_TYPE
                         , SEQ
                         , COMPANY_ID
                         , OPERATION_GROUP
                         , ERP_SO_NO
                         , SHIPMENT_STATUS
                         , ITEM_ID
                         , NICK_NAME
                         , FROM_SITE_DESCRIPTION
                         , TO_SITE_DESCRIPTION
                         , PROJECT_CODE
                         , PROJECT_NAME
                         , END_CUSTOMER
                         , MTK_OWNER
                         , TEAM
                         , REQUESTOR
                         , SHIPMENT_CONFIRM_QTY
                         , YYYYMMDD
                         , TRANSPORT_MODE
                         , REMARKS2
                         , REMARKS
                         , CHANGE_REASON_CODE
                         , CHANGE_REASON_DETAIL
                         , REMARKS3
                         , SOLDTO_DESCRIPTION
                         , SHIPTO_DESCRIPTION
                         , INCOTERMS
                         , LT_DAY
                         , ETD
                         , ETA
                         , EXPECTED_SHIPPING_DATE
                         , FCST_TYPE
                         , UPDATED_BY
                         , UPDATED_DATE
                         , CHANGE_REQ_NO
                         , CHECK_NEED_YN
                         , MODEL_USER
                         , CONFIRM_ID
                         , FROM_SITE
                         , TO_SITE
                         , ERP_STATUS
                         , BOD_ID
                         , CHANGE_TYPE
                         , EDIT_REMARKS
                         , EDIT_MAIN
                         , ELECTRODE_YN
                         , ELECTRODE_TYPE
                         , MSP
                         , WSP )
                    SELECT DIVISION_ID
                         , V_PLAN_START_YYYYMMDD
                         , 'SP'
                         , 1
                         , COMPANY_ID
                         , OPERATION_GROUP
                         , ERP_SO_NO
                         , SHIPMENT_STATUS
                         , ITEM_ID
                         , NICK_NAME
                         , FROM_SITE_DESCRIPTION
                         , TO_SITE_DESCRIPTION
                         , PROJECT_CODE
                         , PROJECT_NAME
                         , END_CUSTOMER
                         , MTK_OWNER
                         , TEAM
                         , REQUESTOR
                         , SHIPMENT_CONFIRM_QTY
                         , YYYYMMDD
                         , TRANSPORT_MODE
                         , REMARKS2
                         , REMARKS
                         , CHANGE_REASON_CODE
                         , CHANGE_REASON_DETAIL
                         , REMARKS3
                         , SOLDTO_DESCRIPTION
                         , SHIPTO_DESCRIPTION
                         , INCOTERMS
                         , LT_DAY
                         , ETD
                         , ETA
                         , EXPECTED_SHIPPING_DATE
                         , FCST_TYPE
                         , UPDATED_BY
                         , UPDATED_DATE
                         , CHANGE_REQ_NO
                         , CHECK_NEED_YN
                         , MODEL_USER
                         , CONFIRM_ID
                         , FROM_SITE
                         , TO_SITE
                         , ERP_STATUS
                         , BOD_ID
                         , CHANGE_TYPE
                         , EDIT_REMARKS
                         , EDIT_MAIN
                         , ELECTRODE_YN
                         , ELECTRODE_TYPE
                         , V_MSP_CHECK
                         , V_WSP_CHECK
                      FROM (
                                SELECT A.DIVISION_ID
                                      ,A.COMPANY_ID
                                      ,A.BIZ_TYPE AS OPERATION_GROUP
                                      ,NVL(CON.ERP_SO_NO, '-') AS ERP_SO_NO
                                      ,CASE WHEN (A.CONFIRM_ID IS NULL OR A.CONFIRM_ID = '-') THEN 'P' ELSE 'C' END AS SHIPMENT_STATUS
                                      ,A.ITEM_ID
                                      ,FN_GET_ITEM_NICKNAME((CASE WHEN A.DIVISION_ID = 'EE' THEN A.ORIGIN_FROM_DIVISION_ID ELSE A.DIVISION_ID END), A.ITEM_ID) AS NICK_NAME
                                      ,A.FROM_SITE
                                      ,A.TO_SITE
                                      ,NVL(FN_GET_SCM_SITE_DESCRIPTION(A.DIVISION_ID, A.FROM_SITE), '-') AS FROM_SITE_DESCRIPTION
                                      ,NVL(FN_GET_SCM_SITE_DESCRIPTION(A.DIVISION_ID, A.TO_SITE), '-') AS TO_SITE_DESCRIPTION
                                      ,NVL(A.PROJECT_CODE, '-') AS PROJECT_CODE
                                      ,NVL(FN_GET_PROJECT_NAME(A.DIVISION_ID, A.PROJECT_CODE),'-') AS PROJECT_NAME
                                      ,NVL(CASE WHEN A.DIVISION_ID = '40' THEN CASE WHEN A.PROJECT_CODE IS NOT NULL AND A.PROJECT_CODE != '-' THEN A.PROJECT_CODE ELSE G.PROJECT_CODE END WHEN A.DIVISION_ID = 'EE' AND A.ORIGIN_TO_DIVISION_ID = '40' THEN G.PROJECT_CODE ELSE F.END_CUSTOMER END, '-') END_CUSTOMER
                                      ,FN_GET_SSP_MKT_OWNER_NAME(SI.OWNER, ',', V_P_LANGUAGE) AS MTK_OWNER
                                      ,CASE WHEN (CASE WHEN V_P_LANGUAGE  = 'KO' THEN U3.USER_NM ELSE U3.USER_ENG_NM END) IS NULL THEN NULL ELSE CASE WHEN V_P_LANGUAGE  = 'KO' THEN U3.USER_NM ELSE U3.USER_ENG_NM END || '(' || A.REQUESTOR || ')' END REQUESTOR   /* 2026.10.28 AS-IS '+' NULL 전파와 같게 */
                                      ,TRUNC(A.QTY) AS SHIPMENT_CONFIRM_QTY
                                      ,A.YYYYMMDD AS YYYYMMDD
                                      ,B.TRANSPORT_MODE
                                      ,NVL(CON.REMARKS2, '-') AS REMARKS2
                                      ,NVL(CON.REMARKS, '-') AS REMARKS
                                      ,'-' AS CHANGE_REASON_CODE
                                      ,'' AS CHANGE_REASON_DETAIL
                                      ,NVL(CON.REMARKS3, '-') AS REMARKS3
                                      ,FN_GET_SITE_CUSTOMER_INFO((CASE WHEN A.DIVISION_ID = 'EE' THEN A.ORIGIN_FROM_DIVISION_ID ELSE A.DIVISION_ID END), A.TO_SITE, 'SOLDTO_DESCRIPTION') AS SOLDTO_DESCRIPTION
                                      ,FN_GET_SITE_CUSTOMER_INFO((CASE WHEN A.DIVISION_ID = 'EE' THEN A.ORIGIN_FROM_DIVISION_ID ELSE A.DIVISION_ID END), A.TO_SITE, 'SHIPTO_DESCRIPTION') AS SHIPTO_DESCRIPTION
                                      ,B.SSP_INCOTERMS AS INCOTERMS
                                      ,B.LT_TOTAL AS LT_DAY
                                      ,A.ETD_DATE AS ETD
                                      ,A.ETA_DATE AS ETA
                                      ,A.BOD_ID
                                      ,CASE WHEN B.TRANSPORT_MODE = 'TRK' THEN '-' ELSE FN_GET_SSP_EXPECTED_SHIP_DATE(A.DIVISION_ID, A.BOD_ID, A.YYYYMMDD) END AS EXPECTED_SHIPPING_DATE
                                      ,A.FCST_TYPE
                                      ,CASE WHEN (CASE WHEN '' ||V_P_LANGUAGE  = 'KO' THEN U.USER_NM ELSE U.USER_ENG_NM END) IS NULL THEN NULL ELSE CASE WHEN '' ||V_P_LANGUAGE  = 'KO' THEN U.USER_NM ELSE U.USER_ENG_NM END || '(' || A.LAST_UPDATED_BY || ')' END UPDATED_BY   /* 2026.10.28 AS-IS '+' NULL 전파와 같게 */
                                      ,CASE WHEN U.USER_NM IS NOT NULL THEN A.LAST_UPDATE_DATE ELSE NULL END AS UPDATED_DATE
                                      ,H.CHANGE_REQ_NO
                                      ,CASE WHEN (CASE WHEN '' ||V_P_LANGUAGE  = 'KO' THEN U2.USER_NM ELSE U2.USER_ENG_NM END) IS NULL THEN NULL ELSE CASE WHEN '' ||V_P_LANGUAGE  = 'KO' THEN U2.USER_NM ELSE U2.USER_ENG_NM END || '(' || MU.USER_ID || ')' END MODEL_USER   /* 2026.10.28 AS-IS '+' NULL 전파와 같게 */
                                      ,A.CONFIRM_ID
                                      ,B.LT_TOTAL AS NEW_LT_DAY
                                      ,B.TRANSPORT_MODE AS NEW_TRANSPORT_MODE
                                      ,CON.ERP_STATUS
                                      ,CON.CHANGE_TYPE
                                      ,CON.ROUTE_ID AS NEW_ROUTE_ID
                                      ,CON.BOD_ID AS NEW_BOD_ID
                                      ,CON.INCOTERMS AS NEW_INCOTERMS
                                      ,CON.D_COUNTRY AS NEW_D_COUNTRY
                                      ,CON.D_PORT_CODE AS NEW_D_PORT_CODE
                                      ,CON.A_COUNTRY AS NEW_A_COUNTRY
                                      ,CON.A_PORT_CODE AS NEW_A_PORT_CODE
                                      ,CON.CUSTOMER_LT AS NEW_CUSTOMER_LT
                                      ,CON.TO_COUNTRY AS NEW_TO_COUNTRY
                                      ,CON.TO_CITY AS NEW_TO_CITY
                                      ,TO_CHAR(TO_DATE(A.ETA_DATE, 'YYYYMMDD'), 'YYYY-MM-DD') AS NEW_ETA
                                      ,TO_CHAR(TO_DATE(A.ETD_DATE, 'YYYYMMDD'), 'YYYY-MM-DD') AS NEW_ETD
                                      ,TO_CHAR(TO_DATE(A.YYYYMMDD, 'YYYYMMDD'), 'YYYY-MM-DD') AS NEW_SHIPMENT_DATE
                                      ,'N' AS EDIT_REMARKS
                                      ,'N' AS EDIT_MAIN
                                      ,NVL(CON.CHECK_NEED_YN, 'N') AS CHECK_NEED_YN
                                      ,A.ELECTRODE_YN
                                      ,A.ELECTRODE_TYPE
                                      ,NVL(G.DEPT_NAME_KO, '-') AS TEAM
                                  FROM SSP_ANL_SHIP_PLAN_C A
                                       LEFT OUTER JOIN SSP_ANL_SHIP_CONFIRM CON ON A.DIVISION_ID = CON.DIVISION_ID AND A.CONFIRM_ID = CON.CONFIRM_ID
                                       INNER JOIN SCP_MST_BOD_N_V B
                                    ON (CASE WHEN A.DIVISION_ID = 'EE' THEN A.ORIGIN_FROM_DIVISION_ID ELSE A.DIVISION_ID END) = B.DIVISION_ID  AND A.BOD_ID = B.BOD_ID
                                       LEFT OUTER JOIN SCM_ADM_USER_M U ON UPPER(A.LAST_UPDATED_BY) = UPPER(U.USER_ID) AND U.USE_YN = 'Y'
                                       INNER JOIN SCM_MST_SITE F ON F.DIVISION_ID = A.DIVISION_ID AND F.SCM_SITE_ID = A.TO_SITE
                                       LEFT OUTER JOIN (SELECT DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, ITEM_ID, DEPT_NAME_KO
                                                          FROM (
                                                               SELECT AA.DIVISION_ID, AA.PROJECT_CODE, AA.SCM_SITE_ID, AA.ITEM_ID,AC.DEPT_NAME_KO
                                                                     ,ROW_NUMBER() OVER(PARTITION BY AA.DIVISION_ID, AA.SCM_SITE_ID, AA.ITEM_ID ORDER BY AA.PROJECT_CODE) NUM
                                                                 FROM SCM_MST_SITE_ITEM AA
                                                                      LEFT OUTER JOIN SCM_MST_SITE  BB
                                                                   ON BB.SCM_SITE_ID = AA.SCM_SITE_ID
                                                                      LEFT OUTER JOIN SCM_MST_SSO_USER_INFO  AB
                                                                   ON AB.USER_ID = AA.OWNER
                                                                      LEFT OUTER JOIN SCM_MST_SSO_DEPT_INFO  AC
--                                                                 ON  BB.DEPT_ID = AC.DEPT_ID
                                                                   ON  AA.DEPT_ID = AC.DEPT_ID
                                                               ) A
                                                         WHERE NUM = 1) G
                                    ON G.DIVISION_ID =  (CASE WHEN A.DIVISION_ID = 'EE' THEN A.ORIGIN_TO_DIVISION_ID ELSE A.DIVISION_ID END) AND G.SCM_SITE_ID = A.TO_SITE AND G.ITEM_ID = A.ITEM_ID
                                       LEFT OUTER JOIN (SELECT CONFIRM_ID, CHANGE_REQ_NO
                                                          FROM (
                                                               SELECT CONFIRM_ID ,CHANGE_REQ_NO
                                                                     ,ROW_NUMBER() OVER(PARTITION BY CONFIRM_ID ORDER BY CHANGE_REQ_NO DESC) NUM
                                                                 FROM SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE
                                                                WHERE VALID_YN = 'Y'
                                                               ) A
                                                         WHERE NUM = 1) H
                                    ON H.CONFIRM_ID = A.CONFIRM_ID
                                       LEFT OUTER JOIN SSP_MST_MODEL_USER MU ON MU.DIVISION_ID = A.ORIGIN_FROM_DIVISION_ID AND MU.FROM_SITE = A.FROM_SITE AND MU.ITEM_ID = A.ITEM_ID AND MU.VALID_YN = 'Y'
                                       LEFT OUTER JOIN SCM_ADM_USER_M U2 ON UPPER(MU.USER_ID) = UPPER(U2.USER_ID) AND U2.USE_YN = 'Y'
                                       LEFT OUTER JOIN SCM_ADM_USER_M U3 ON UPPER(A.REQUESTOR) = UPPER(U3.USER_ID) AND U3.USE_YN = 'Y'
                                       LEFT OUTER JOIN SCM_MST_SITE_ITEM SI
                                    ON SI.DIVISION_ID  = (CASE WHEN A.DIVISION_ID ='EE' THEN A.ORIGIN_TO_DIVISION_ID ELSE A.DIVISION_ID END)
                                   AND SI.SCM_SITE_ID  = A.TO_SITE
                                   AND SI.ITEM_ID  = A.ITEM_ID
                                   AND SI.PROJECT_CODE  = A.PROJECT_CODE
                                       LEFT OUTER JOIN SSP_ANL_SHIP_CONFIRM_CHG_REQ T1
                                    ON H.CHANGE_REQ_NO = T1.CHANGE_REQ_NO
                                 WHERE 1=1
                                   AND MEASURE = 'SHIP_PLAN'
                                   AND A.DIVISION_ID =  V_DIVISION_ID
                                   AND A.PLAN_START_YYYYMMDD =  V_PLAN_START_YYYYMMDD
                                   AND A.COMPANY_ID IN ( SELECT TOKEN FROM TABLE(UF_FX_STRING_SPLIT(V_COMPANY_ID, ',')) )
                                   AND A.YYYYMMDD >=  V_FROM_YYYYMMDD
                                   AND A.YYYYMMDD <=  V_TO_YYYYMMDD
                                   AND A.QTY > 0
                                   AND A.BIZ_TYPE <> 'E'
                                ) AA;

                END IF;
            ELSIF V_ORG_DIVISION_ID IN ('81', '82') AND V_EE_YN = 'X' THEN

                SELECT COUNT(PLAN_START_YYYYMMDD)
                  INTO V_COUNT_CHECK
                  FROM SSP_MST_SHIP_PLAN_SCHEDULE
                 WHERE PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD
                   AND PLAN_CUTOFF_CREATE_YN = 'Y'
                   AND COMPANY_ID = V_COMPANY_ID;

                IF V_COUNT_CHECK > 0 THEN

                    V_FROM_YYYYMMDD := V_PLAN_START_YYYYMMDD;
                    V_TO_YYYYMMDD   := TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD') + 55, 'YYYYMMDD');


                    INSERT INTO SSP_ANL_SHIP_PLAN_ALL
                         ( DIVISION_ID
                         , PLAN_START_YYYYMMDD
                         , PLAN_TYPE
                         , SEQ
                         , COMPANY_ID
                         , OPERATION_GROUP
                         , ERP_SO_NO
                         , SHIPMENT_STATUS
                         , ITEM_ID
                         , NICK_NAME
                         , FROM_SITE_DESCRIPTION
                         , TO_SITE_DESCRIPTION
                         , PROJECT_CODE
                         , PROJECT_NAME
                         , END_CUSTOMER
                         , MTK_OWNER
                         , TEAM
                         , REQUESTOR
                         , SHIPMENT_CONFIRM_QTY
                         , YYYYMMDD
                         , TRANSPORT_MODE
                         , REMARKS2
                         , REMARKS
                         , CHANGE_REASON_CODE
                         , CHANGE_REASON_DETAIL
                         , REMARKS3
                         , SOLDTO_DESCRIPTION
                         , SHIPTO_DESCRIPTION
                         , INCOTERMS
                         , LT_DAY
                         , ETD
                         , ETA
                         , EXPECTED_SHIPPING_DATE
                         , FCST_TYPE
                         , UPDATED_BY
                         , UPDATED_DATE
                         , CHANGE_REQ_NO
                         , CHECK_NEED_YN
                         , MODEL_USER
                         , CONFIRM_ID
                         , FROM_SITE
                         , TO_SITE
                         , ERP_STATUS
                         , BOD_ID
                         , CHANGE_TYPE
                         , EDIT_REMARKS
                         , EDIT_MAIN
                         , ELECTRODE_YN
                         , ELECTRODE_TYPE
                         , MSP
                         , WSP )
                    SELECT DIVISION_ID
                         , V_PLAN_START_YYYYMMDD
                         , 'SP'
                         , 1
                         , COMPANY_ID
                         , OPERATION_GROUP
                         , ERP_SO_NO
                         , SHIPMENT_STATUS
                         , ITEM_ID
                         , NICK_NAME
                         , FROM_SITE_DESCRIPTION
                         , TO_SITE_DESCRIPTION
                         , PROJECT_CODE
                         , PROJECT_NAME
                         , END_CUSTOMER
                         , MTK_OWNER
                         , TEAM
                         , REQUESTOR
                         , SHIPMENT_CONFIRM_QTY
                         , YYYYMMDD
                         , TRANSPORT_MODE
                         , REMARKS2
                         , REMARKS
                         , CHANGE_REASON_CODE
                         , CHANGE_REASON_DETAIL
                         , REMARKS3
                         , SOLDTO_DESCRIPTION
                         , SHIPTO_DESCRIPTION
                         , INCOTERMS
                         , LT_DAY
                         , ETD
                         , ETA
                         , EXPECTED_SHIPPING_DATE
                         , FCST_TYPE
                         , UPDATED_BY
                         , UPDATED_DATE
                         , CHANGE_REQ_NO
                         , CHECK_NEED_YN
                         , MODEL_USER
                         , CONFIRM_ID
                         , FROM_SITE
                         , TO_SITE
                         , ERP_STATUS
                         , BOD_ID
                         , CHANGE_TYPE
                         , EDIT_REMARKS
                         , EDIT_MAIN
                         , ELECTRODE_YN
                         , ELECTRODE_TYPE
                         , V_MSP_CHECK
                         , V_WSP_CHECK
                      FROM (
                                SELECT
                                       A.DIVISION_ID
                                      ,A.COMPANY_ID
                                      ,A.OPERATION_GROUP
                                      ,A.ERP_SO_NO
                                      ,A.SHIPMENT_STATUS
                                      ,A.ITEM_ID
                                      ,FN_GET_ITEM_NICKNAME((CASE WHEN A.DIVISION_ID = 'EE' THEN A.ORIGIN_FROM_DIVISION_ID ELSE A.DIVISION_ID END), A.ITEM_ID) AS NICK_NAME
                                      ,A.FROM_SITE
                                      ,A.TO_SITE
                                      ,NVL(FN_GET_SCM_SITE_DESCRIPTION(A.DIVISION_ID, A.FROM_SITE), '-') AS FROM_SITE_DESCRIPTION
                                      ,NVL(FN_GET_SCM_SITE_DESCRIPTION(A.DIVISION_ID, A.TO_SITE), '-') AS TO_SITE_DESCRIPTION
                                      ,NVL(A.PROJECT_CODE, '-') AS PROJECT_CODE
                                      ,NVL(FN_GET_PROJECT_NAME(A.DIVISION_ID, A.PROJECT_CODE),'-') AS PROJECT_NAME   /* 2026.10.28 AS-IS 함수는 NULL 을 안 돌려줘 isnull(…,'-') 의 '-' 가 나올 수 없음 → NVL 제거 (기존 데이터도 NULL) */
                                      ,NVL(CASE WHEN A.DIVISION_ID = '40' THEN CASE WHEN A.PROJECT_CODE IS NOT NULL AND A.PROJECT_CODE != '-' THEN A.PROJECT_CODE ELSE G.PROJECT_CODE END WHEN A.DIVISION_ID = 'EE' AND A.ORIGIN_TO_DIVISION_ID = '40' THEN G.PROJECT_CODE ELSE F.END_CUSTOMER END, '-') END_CUSTOMER
                                      ,FN_GET_SSP_MKT_OWNER_NAME(SI.OWNER, ',', V_P_LANGUAGE) AS MTK_OWNER
                                      ,CASE WHEN (CASE WHEN '' ||V_P_LANGUAGE || '' = 'KO' THEN U3.USER_NM ELSE U3.USER_ENG_NM END) IS NULL THEN NULL ELSE CASE WHEN '' ||V_P_LANGUAGE || '' = 'KO' THEN U3.USER_NM ELSE U3.USER_ENG_NM END || '(' || A.REQUESTOR || ')' END REQUESTOR   /* 2026.10.28 AS-IS '+' NULL 전파와 같게 */
                                      ,TRUNC(A.QTY) AS SHIPMENT_CONFIRM_QTY
                                      ,A.YYYYMMDD AS YYYYMMDD
                                      ,B.TRANSPORT_MODE
                                      ,A.REMARKS2
                                      ,A.REMARKS
                                      ,'-' AS CHANGE_REASON_CODE
                                      ,'' AS CHANGE_REASON_DETAIL
                                      ,A.REMARKS3
                                      ,FN_GET_SITE_CUSTOMER_INFO((CASE WHEN A.DIVISION_ID = 'EE' THEN A.ORIGIN_FROM_DIVISION_ID ELSE A.DIVISION_ID END), A.TO_SITE, 'SOLDTO_DESCRIPTION') AS SOLDTO_DESCRIPTION
                                      ,FN_GET_SITE_CUSTOMER_INFO((CASE WHEN A.DIVISION_ID = 'EE' THEN A.ORIGIN_FROM_DIVISION_ID ELSE A.DIVISION_ID END), A.TO_SITE, 'SHIPTO_DESCRIPTION') AS SHIPTO_DESCRIPTION
                                      ,B.SSP_INCOTERMS AS INCOTERMS
                                      ,B.LT_TOTAL AS LT_DAY
                                      ,A.ETD_DATE AS ETD
                                      ,A.ETA_DATE AS ETA
                                      ,CASE WHEN B.TRANSPORT_MODE = 'TRK' THEN '-' ELSE FN_GET_SSP_EXPECTED_SHIP_DATE(A.DIVISION_ID, A.BOD_ID, A.YYYYMMDD) END AS EXPECTED_SHIPPING_DATE
                                      ,A.FCST_TYPE
                                      ,CASE WHEN (CASE WHEN V_P_LANGUAGE  = 'KO' THEN U.USER_NM ELSE U.USER_ENG_NM END) IS NULL THEN NULL ELSE CASE WHEN V_P_LANGUAGE  = 'KO' THEN U.USER_NM ELSE U.USER_ENG_NM END || '(' || A.LAST_UPDATED_BY || ')' END AS UPDATED_BY   /* 2026.10.28 AS-IS '+' NULL 전파와 같게 */
                                      ,CASE WHEN U.USER_NM IS NOT NULL THEN A.LAST_UPDATE_DATE ELSE NULL END UPDATED_DATE
                                      ,H.CHANGE_REQ_NO
                                      ,CASE WHEN (CASE WHEN V_P_LANGUAGE  = 'KO' THEN U2.USER_NM ELSE U2.USER_ENG_NM END) IS NULL THEN NULL ELSE CASE WHEN V_P_LANGUAGE  = 'KO' THEN U2.USER_NM ELSE U2.USER_ENG_NM END || '(' || MU.USER_ID || ')' END AS MODEL_USER   /* 2026.10.28 AS-IS '+' NULL 전파와 같게 */
                                      ,A.CONFIRM_ID
                                      ,B.LT_TOTAL AS NEW_LT_DAY
                                      ,B.TRANSPORT_MODE AS NEW_TRANSPORT_MODE
                                      ,A.ERP_STATUS
                                      ,A.CHANGE_TYPE
                                      ,A.NEW_ROUTE_ID
                                      ,A.NEW_BOD_ID AS BOD_ID
                                      ,A.NEW_INCOTERMS
                                      ,A.NEW_D_COUNTRY
                                      ,A.NEW_D_PORT_CODE
                                      ,A.NEW_A_COUNTRY
                                      ,A.NEW_A_PORT_CODE
                                      ,A.NEW_CUSTOMER_LT
                                      ,A.NEW_TO_COUNTRY
                                      ,A.NEW_TO_CITY
                                      ,A.NEW_ETA
                                      ,A.NEW_ETD
                                      ,A.NEW_SHIPMENT_DATE
                                      ,A.EDIT_REMARKS
                                      ,A.EDIT_MAIN
                                      ,A.CHECK_NEED_YN
                                      ,A.ELECTRODE_YN
                                      ,A.ELECTRODE_TYPE
                                      ,NVL(G.DEPT_NAME_KO, '-') AS TEAM
                                  FROM (
                                       SELECT
                                              A.DIVISION_ID
                                             ,A.FROM_SITE_COMPANY_ID AS COMPANY_ID
                                             ,MS.OPERATION_GROUP
                                             ,A.ERP_SO_NO
                                             ,A.SHIPMENT_STATUS AS SHIPMENT_STATUS
                                             ,A.ITEM_ID
                                             ,A.ORIGIN_FROM_DIVISION_ID
                                             ,A.ORIGIN_TO_DIVISION_ID
                                             ,A.FROM_SITE
                                             ,A.TO_SITE
                                             ,A.PROJECT_CODE
                                             ,A.REQUESTOR
                                             ,A.QTY
                                             ,A.YYYYMMDD
                                             ,A.BOD_ID
                                             ,A.REMARKS2
                                             ,A.REMARKS
                                             ,A.CHANGE_REQ_NO
                                             ,A.REMARKS3
                                             ,A.ETD_DATE
                                             ,A.ETA_DATE
                                             ,A.LAST_UPDATED_BY
                                             ,A.LAST_UPDATE_DATE
                                             ,A.CONFIRM_ID
                                             ,A.FCST_TYPE
                                             ,A.ERP_STATUS
                                             ,A.CHANGE_TYPE
                                             ,TO_CHAR(A.ROUTE_ID) AS NEW_ROUTE_ID
                                             ,A.BOD_ID AS NEW_BOD_ID
                                             ,A.INCOTERMS AS NEW_INCOTERMS
                                             ,A.D_COUNTRY AS NEW_D_COUNTRY
                                             ,A.D_PORT_CODE AS NEW_D_PORT_CODE
                                             ,A.A_COUNTRY AS NEW_A_COUNTRY
                                             ,A.A_PORT_CODE AS NEW_A_PORT_CODE
                                             ,TO_CHAR(A.CUSTOMER_LT) AS NEW_CUSTOMER_LT
                                             ,A.TO_COUNTRY AS NEW_TO_COUNTRY
                                             ,A.TO_CITY AS NEW_TO_CITY
                                             ,TO_CHAR(TO_DATE(ETA_DATE, 'YYYYMMDD'), 'YYYY-MM-DD')  AS NEW_ETA
                                             ,TO_CHAR(TO_DATE(ETD_DATE, 'YYYYMMDD'), 'YYYY-MM-DD')  AS NEW_ETD
                                             ,TO_CHAR(TO_DATE(YYYYMMDD, 'YYYYMMDD'), 'YYYY-MM-DD')  AS NEW_SHIPMENT_DATE
                                             ,'N' AS EDIT_REMARKS
                                             ,'N' AS EDIT_MAIN
                                             ,NVL(CHECK_NEED_YN, 'N') AS CHECK_NEED_YN
                                             ,A.ELECTRODE_YN
                                             ,A.ELECTRODE_TYPE
                                         FROM SSP_ANL_SHIP_CONFIRM A
                                              INNER JOIN SCM_MST_SITE MS
                                           ON A.DIVISION_ID = MS.DIVISION_ID
                                          AND A.FROM_SITE = MS.SCM_SITE_ID
                                          AND MS.SITE_TYPE = 'PLANT'
                                          /* AND A.DIVISION_ID = V_DIVISION_ID */
                                          AND MS.VALID_YN = 'Y'
                                        WHERE 1 = 1
                                          AND A.CHANGE_TYPE  = 'C'
                                          AND A.DIVISION_ID =  V_DIVISION_ID
                                          AND A.FROM_SITE_COMPANY_ID IN ( SELECT TOKEN FROM TABLE(UF_FX_STRING_SPLIT(V_COMPANY_ID, ',')) )
                                          AND A.BIZ_TYPE <> 'E'
                                          AND A.YYYYMMDD >=  V_FROM_YYYYMMDD      AND A.YYYYMMDD <=  V_TO_YYYYMMDD
                                        UNION ALL
                                       SELECT
                                              DIVISION_ID
                                             ,COMPANY_ID
                                             ,OPERATION_GROUP
                                             ,ERP_SO_NO
                                             ,SHIPMENT_STATUS
                                             ,ITEM_ID
                                             ,ORIGIN_FROM_DIVISION_ID
                                             ,ORIGIN_TO_DIVISION_ID
                                             ,FROM_SITE
                                             ,TO_SITE
                                             ,PROJECT_CODE
                                             ,REQUESTOR
                                             ,QTY
                                             ,YYYYMMDD
                                             ,BOD_ID
                                             ,REMARKS2
                                             ,REMARKS
                                             ,CHANGE_REQ_NO
                                             ,REMARKS3
                                             ,ETD_DATE
                                             ,ETA_DATE
                                             ,LAST_UPDATED_BY
                                             ,LAST_UPDATE_DATE
                                             ,CONFIRM_ID
                                             ,FCST_TYPE
                                             ,'-' AS ERP_STATUS
                                             ,'-' AS CHANGE_TYPE
                                             ,'-' AS NEW_ROUTE_ID
                                             ,'-' AS NEW_BOD_ID
                                             ,'-' AS NEW_INCOTERMS
                                             ,'-' AS NEW_D_COUNTRY
                                             ,'-' AS NEW_D_PORT_CODE
                                             ,'-' AS NEW_A_COUNTRY
                                             ,'-' AS NEW_A_PORT_CODE
                                             ,'-' AS NEW_CUSTOMER_LT
                                             ,'-' AS NEW_TO_COUNTRY
                                             ,'-' AS NEW_TO_CITY
                                             ,'-' AS NEW_ETA
                                             ,'-' AS NEW_ETD
                                             ,'-' AS NEW_SHIPMENT_DATE
                                             ,'-' AS EDIT_REMARKS
                                             ,'-' AS EDIT_MAIN
                                             ,'-' AS CHECK_NEED_YN
                                             ,'-' AS ELECTRODE_YN
                                             ,'-' AS ELECTRODE_TYPE
                                         FROM (
                                              SELECT
                                                     TT0.DIVISION_ID
                                                    ,TT2.COMPANY_ID
                                                    ,TT2.OPERATION_GROUP
                                                    ,'-' AS ERP_SO_NO
                                                    ,'P' AS SHIPMENT_STATUS
                                                    ,TT0. ITEM_ID
                                                    ,TT0.DIVISION_ID AS ORIGIN_FROM_DIVISION_ID
                                                    ,TT0.DIVISION_ID AS ORIGIN_TO_DIVISION_ID
                                                    ,TT0.PLANT_SITE_ID AS FROM_SITE
                                                    ,TT0.SCM_SITE_ID AS TO_SITE
                                                    ,TT0.PROJECT_CODE
                                                    ,'-' AS REQUESTOR
                                                    ,TT0.QTY
                                                    ,TT0.YYYYMMDD
                                                    ,TT0.BOD_ID
                                                    ,'-' AS REMARKS2
                                                    ,'-' AS REMARKS
                                                    ,'-' AS CHANGE_REQ_NO
                                                    ,'-' AS REMARKS3
                                                    ,TT0.YYYYMMDD AS ETD_DATE
                                                    ,TO_CHAR(TO_DATE(FN_GET_SSP_ETA_DATE(TT0.DIVISION_ID, TT0.BOD_ID, TT0.YYYYMMDD), 'YYYYMMDD'), 'YYYYMMDD') AS ETA_DATE
                                                    ,TT0.LAST_UPDATED_BY
                                                    ,TT0.LAST_UPDATE_DATE
                                                    ,'-' AS CONFIRM_ID
                                                    ,TT0.FCST_TYPE
                                                    ,CASE WHEN NVL(TT2.SHIP_FROZEN, 0) > 0 THEN TO_CHAR(TO_DATE(''||V_PLAN_START_YYYYMMDD||'', 'YYYYMMDD') + NVL(TT2.SHIP_FROZEN, 0), 'YYYYMMDD') ELSE ''||V_PLAN_START_YYYYMMDD||'' END AS FROZEN_YYYYMMDD
                                                FROM DM_PLN_SHIPMENT_REQ TT0
                                                     INNER JOIN SCP_MST_BOD_N_V TT1 ON TT0.DIVISION_ID = TT1.DIVISION_ID  AND TT0.BOD_ID = TT1.BOD_ID
                                                     INNER JOIN SCM_MST_SITE TT2
                                                  ON TT0.DIVISION_ID = TT2.DIVISION_ID
                                                 AND TT0.PLANT_SITE_ID = TT2.SCM_SITE_ID
                                                 AND TT2.SITE_TYPE       = 'PLANT'
                                                 AND TT2.VALID_YN        = 'Y'
                                               WHERE 1 = 1
                                                 AND  TT0.DIVISION_ID       =  V_DIVISION_ID
                                                 AND TT2.COMPANY_ID IN ( SELECT TOKEN FROM TABLE(UF_FX_STRING_SPLIT(V_COMPANY_ID, ',')) )
                                                 AND TT0.YYYYMMDD >=  V_FROM_YYYYMMDD        AND TT0.YYYYMMDD <=  V_TO_YYYYMMDD
                                              ) T
                                        WHERE 1 = 1
                                          AND T.YYYYMMDD >= T.FROZEN_YYYYMMDD
                                       ) A
                                       INNER JOIN SCP_MST_BOD_N_V B
                                    ON (CASE WHEN A.DIVISION_ID = 'EE' THEN A.ORIGIN_FROM_DIVISION_ID ELSE A.DIVISION_ID END) = B.DIVISION_ID  AND A.BOD_ID = B.BOD_ID
                                       LEFT OUTER JOIN SCM_ADM_USER_M U ON UPPER(A.LAST_UPDATED_BY) = UPPER(U.USER_ID) AND U.USE_YN = 'Y'
                                       INNER JOIN SCM_MST_SITE F ON F.DIVISION_ID = A.DIVISION_ID AND F.SCM_SITE_ID = A.TO_SITE
                                       LEFT OUTER JOIN (SELECT DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, ITEM_ID, DEPT_NAME_KO
                                                          FROM (
                                                               SELECT AA.DIVISION_ID, AA.PROJECT_CODE, AA.SCM_SITE_ID, AA.ITEM_ID,AC.DEPT_NAME_KO
                                                                     ,ROW_NUMBER() OVER(PARTITION BY AA.DIVISION_ID, AA.SCM_SITE_ID, AA.ITEM_ID ORDER BY AA.PROJECT_CODE) NUM
                                                                 FROM SCM_MST_SITE_ITEM AA
                                                                      LEFT OUTER JOIN SCM_MST_SITE  BB
                                                                   ON BB.SCM_SITE_ID = AA.SCM_SITE_ID
                                                                      LEFT OUTER JOIN SCM_MST_SSO_USER_INFO  AB
                                                                   ON AB.USER_ID = AA.OWNER
                                                                      LEFT OUTER JOIN SCM_MST_SSO_DEPT_INFO  AC
--                                                                 ON BB.DEPT_ID = AC.DEPT_ID
                                                                   ON AA.DEPT_ID = AC.DEPT_ID
                                                               ) A
                                                         WHERE NUM = 1) G
                                    ON G.DIVISION_ID =  (CASE WHEN A.DIVISION_ID = 'EE' THEN A.ORIGIN_TO_DIVISION_ID ELSE A.DIVISION_ID END) AND G.SCM_SITE_ID = A.TO_SITE AND G.ITEM_ID = A.ITEM_ID
                                       LEFT OUTER JOIN (SELECT CONFIRM_ID, CHANGE_REQ_NO
                                                          FROM (
                                                               SELECT CONFIRM_ID ,CHANGE_REQ_NO, ROW_NUMBER() OVER(PARTITION BY CONFIRM_ID ORDER BY CHANGE_REQ_NO DESC) NUM
                                                                 FROM SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE
                                                                WHERE VALID_YN = 'Y'
                                                               ) A
                                                         WHERE NUM = 1) H
                                    ON H.CONFIRM_ID = A.CONFIRM_ID
                                       LEFT OUTER JOIN SSP_MST_MODEL_USER MU ON MU.DIVISION_ID = A.ORIGIN_FROM_DIVISION_ID AND MU.FROM_SITE = A.FROM_SITE AND MU.ITEM_ID = A.ITEM_ID AND MU.VALID_YN = 'Y'
                                       LEFT OUTER JOIN SCM_ADM_USER_M U2 ON UPPER(MU.USER_ID) = UPPER(U2.USER_ID) AND U2.USE_YN = 'Y'
                                       LEFT OUTER JOIN SCM_ADM_USER_M U3 ON UPPER(A.REQUESTOR) = UPPER(U3.USER_ID) AND U3.USE_YN = 'Y'
                                       LEFT OUTER JOIN SCM_MST_SITE_ITEM SI ON SI.DIVISION_ID  = (CASE WHEN A.DIVISION_ID ='EE' THEN A.ORIGIN_TO_DIVISION_ID ELSE A.DIVISION_ID END)
                                   AND SI.SCM_SITE_ID  = A.TO_SITE
                                   AND SI.ITEM_ID  = A.ITEM_ID
                                   AND SI.PROJECT_CODE  = A.PROJECT_CODE
                                       LEFT OUTER JOIN SSP_ANL_SHIP_CONFIRM_CHG_REQ T1
                                    ON H.CHANGE_REQ_NO = T1.CHANGE_REQ_NO
                                 WHERE 1=1
                                   AND (A.SHIPMENT_STATUS IS NOT NULL AND A.SHIPMENT_STATUS IS NOT NULL)
                                   AND A.QTY > 0
                        /* ORDER BY A.DIVISION_ID, A.SHIPMENT_STATUS, A.YYYYMMDD,  A.ITEM_ID, A.ERP_SO_NO DESC, A.FROM_SITE, A.TO_SITE, A.PROJECT_CODE, A.FCST_TYPE */
                        ) AA;

                END IF;
            ELSIF V_ORG_DIVISION_ID IN ('40', '81', '82') AND V_EE_YN = 'Y' THEN

                SELECT COUNT(PLAN_START_YYYYMMDD)
                  INTO V_COUNT_CHECK
                  FROM SSP_MST_SHIP_PLAN_SCHEDULE_EE
                 WHERE PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD
                   AND PLAN_CUTOFF_CREATE_YN = 'Y'
                   AND COMPANY_ID = V_COMPANY_ID;

                IF V_COUNT_CHECK > 0 THEN

                    V_FROM_YYYYMMDD := V_PLAN_START_YYYYMMDD;
                    V_TO_YYYYMMDD   := TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD') + 55, 'YYYYMMDD');


                    INSERT INTO SSP_ANL_SHIP_PLAN_ALL
                         ( DIVISION_ID
                         , PLAN_START_YYYYMMDD
                         , PLAN_TYPE
                         , SEQ
                         , COMPANY_ID
                         , OPERATION_GROUP
                         , ERP_SO_NO
                         , SHIPMENT_STATUS
                         , MODEL_ID
                         , MODEL_ID_NICK_NAME
                         , ITEM_ID
                         , FROM_SITE_DESCRIPTION
                         , TO_SITE_DESCRIPTION
                         , DOM_EXP
                         , DAYOFWEEK_NAME
                         , REQUESTOR
                         , SHIPMENT_CONFIRM_QTY
                         , YYYYMMDD
                         , SHIPPING_PLAN_QTY
                         , GAP
                         , TRANSPORT_MODE
                         , REMARKS2
                         , REMARKS
                         , CHANGE_REASON_CODE
                         , CHANGE_REASON_DETAIL
                         , REMARKS3
                         , SOLDTO_DESCRIPTION
                         , SHIPTO_DESCRIPTION
                         , INCOTERMS
                         , LT_DAY
                         , ETD
                         , ETA
                         , EXPECTED_SHIPPING_DATE
                         , UPDATED_BY
                         , UPDATED_DATE
                         , CHANGE_REQ_NO
                         , MODEL_USER
                         , CONFIRM_ID
                         , FROM_SITE
                         , TO_SITE
                         , ERP_STATUS
                         , CHANGE_TYPE
                         , EDIT_REMARKS
                         , EDIT_MAIN
                         , ELECTRODE_YN
                         , ELECTRODE_TYPE
                         , CONFIRM_QTY_ROLL_LENGTH
                         , PACKAGE_TYPE
                         , PACKAGE_QTY
                         , FACTORY_ID
                         , ELECTRODE_POST_OPER
                         , CONFIRM_QTY_PANCAKE
                         , CONFIRM_QTY_JR
                         , CONFIRM_QTY_CELL
                         , CELL_TYPE
                         , MSP
                         , WSP )
                    SELECT DIVISION_ID
                         , V_PLAN_START_YYYYMMDD
                         , 'SP'
                         , 1
                         , COMPANY_ID
                         , OPERATION_GROUP
                         , ERP_SO_NO
                         , SHIPMENT_STATUS
                         , MODEL_ID
                         , MODEL_ID_NICK_NAME
                         , ITEM_ID
                         , FROM_SITE_DESCRIPTION
                         , TO_SITE_DESCRIPTION
                         , DOM_EXP
                         , DAYOFWEEK_NAME
                         , REQUESTOR
                         , SHIPMENT_CONFIRM_QTY
                         , YYYYMMDD
                         , SHIPPING_PLAN_QTY
                         , GAP
                         , TRANSPORT_MODE
                         , REMARKS2
                         , REMARKS
                         , CHANGE_REASON_CODE
                         , CHANGE_REASON_DETAIL
                         , REMARKS3
                         , SOLDTO_DESCRIPTION
                         , SHIPTO_DESCRIPTION
                         , INCOTERMS
                         , LT_DAY
                         , ETD
                         , ETA
                         , EXPECTED_SHIPPING_DATE
                         , UPDATED_BY
                         , UPDATED_DATE
                         , CHANGE_REQ_NO
                         , MODEL_USER
                         , CONFIRM_ID
                         , FROM_SITE
                         , TO_SITE
                         , ERP_STATUS
                         , CHANGE_TYPE
                         , EDIT_REMARKS
                         , EDIT_MAIN
                         , ELECTRODE_YN
                         , ELECTRODE_TYPE
                         , CONFIRM_QTY_ROLL_LENGTH
                         , PACKAGE_TYPE
                         , PACKAGE_QTY
                         , FACTORY_ID
                         , ELECTRODE_POST_OPER
                         , CONFIRM_QTY_PANCAKE
                         , CONFIRM_QTY_JR
                         , CONFIRM_QTY_CELL
                         , CELL_TYPE
                         , V_MSP_CHECK
                         , V_WSP_CHECK
                      FROM (
                                SELECT
                                       A.DIVISION_ID
                                      ,A.COMPANY_ID
                                      ,A.OPERATION_GROUP
                                      ,A.ERP_SO_NO
                                      ,A.SHIPMENT_STATUS
                                      ,A.ITEM_ID
                                      ,A.ITEM_ID_NICK_NAME
                                      ,A.MODEL_ID
                                      ,A.MODEL_ID_NICK_NAME
                                      ,(SELECT DAYOFWEEK_NAME FROM  SCM_SYS_CALENDAR_M X1 WHERE X1.BASIS_YYYYMMDD = A.YYYYMMDD) AS DAYOFWEEK_NAME
                                      ,TRUNC(SHIPPING_PLAN_QTY)                                             AS SHIPPING_PLAN_QTY
                                      ,TRUNC(NVL(A.QTY, 0))                                                 AS SHIPMENT_CONFIRM_QTY
                                      ,TRUNC((SHIPPING_PLAN_QTY - NVL(A.QTY, 0)))                           AS GAP
                                      ,A.YYYYMMDD       AS YYYYMMDD
                                      ,ROW_NUMBER() OVER(PARTITION BY A.DIVISION_ID , A.ERP_SO_NO , A.SHIPMENT_STATUS,CELL_TYPE,A.YYYYMMDD,A.ITEM_ID,A.MODEL_ID,A.FROM_SITE,A.TO_SITE
                                       ORDER BY A.DIVISION_ID, A.SHIPMENT_STATUS, A.ERP_SO_NO DESC, A.CELL_TYPE, A.YYYYMMDD,  A.ITEM_ID, A.FROM_SITE, A.TO_SITE) AS MERGE_NUM
                                      ,A.DOM_EXP_TYPE                                                       AS DOM_EXP
                                      ,A.FACTORY_ID                                                         AS FACTORY_ID
                                      ,A.FACTORY_ID                                                         AS FACTORY_NAME
                                      ,A.CONFIRM_QTY_PANCAKE
                                      ,A.CONFIRM_QTY_JR
                                      ,A.CONFIRM_QTY_CELL
                                      ,A.CONFIRM_QTY_ROLL_LENGTH
                                      ,A.PACKAGE_TYPE_CODE                                                  AS PACKAGE_TYPE
                                      ,CEIL(CASE WHEN A.PACKAGE_TYPE_CODE = 'BX' THEN CONFIRM_QTY_ROLL_LENGTH * NVL(A.BOX_PER_CUT , 1)
                                                 WHEN A.PACKAGE_TYPE_CODE = 'SC' THEN CONFIRM_QTY_ROLL_LENGTH * NVL(A.STEELCRATE_PER_CUT , 1)
                                                 WHEN A.PACKAGE_TYPE_CODE = 'SR' THEN CONFIRM_QTY_ROLL_LENGTH * NVL(A.STEELRACK_PER_CUT , 1)
                                                 ELSE NVL(A.QTY, 0)  END)                                   AS PACKAGE_QTY
                                      ,A.ELECTRODE_POST_OPER                                                AS ELECTRODE_POST_OPER
                                      ,A.FROM_SITE                                                          AS FROM_SITE
                                      ,A.TO_SITE                                                            AS TO_SITE
                                      ,NVL(FN_GET_SCM_SITE_DESCRIPTION(A.DIVISION_ID, A.FROM_SITE), '-')    AS FROM_SITE_DESCRIPTION
                                      ,NVL(FN_GET_SCM_SITE_DESCRIPTION(A.DIVISION_ID, A.TO_SITE), '-')      AS TO_SITE_DESCRIPTION
                                      ,CASE WHEN (CASE WHEN V_P_LANGUAGE  = 'KO' THEN U3.USER_NM ELSE U3.USER_ENG_NM END) IS NULL THEN NULL ELSE CASE WHEN V_P_LANGUAGE  = 'KO' THEN U3.USER_NM ELSE U3.USER_ENG_NM END || '(' || A.REQUESTOR || ')' END REQUESTOR   /* 2026.10.28 AS-IS '+' NULL 전파와 같게 */
                                      ,B.TRANSPORT_MODE
                                      ,A.REMARKS2
                                      ,A.REMARKS
                                      ,'-'                                                                  AS CHANGE_REASON_CODE
                                      ,''                                                                   AS CHANGE_REASON_DETAIL
                                      ,A.REMARKS3
                                      ,FN_GET_SITE_CUSTOMER_INFO((CASE WHEN A.DIVISION_ID = 'EE' THEN A.ORIGIN_FROM_DIVISION_ID ELSE A.DIVISION_ID END), A.TO_SITE, 'SOLDTO_DESCRIPTION') AS SOLDTO_DESCRIPTION
                                      ,FN_GET_SITE_CUSTOMER_INFO((CASE WHEN A.DIVISION_ID = 'EE' THEN A.ORIGIN_FROM_DIVISION_ID ELSE A.DIVISION_ID END), A.TO_SITE, 'SHIPTO_DESCRIPTION') AS SHIPTO_DESCRIPTION
                                      ,B.SSP_INCOTERMS AS INCOTERMS
                                      ,B.LT_TOTAL                                                           AS LT_DAY
                                      ,A.ETD_DATE               AS ETD
                                      ,A.ETA_DATE               AS ETA
                                      ,CASE WHEN B.TRANSPORT_MODE = 'TRK' THEN '-' ELSE FN_GET_SSP_EXPECTED_SHIP_DATE(A.DIVISION_ID, A.BOD_ID, A.YYYYMMDD) END AS EXPECTED_SHIPPING_DATE
                                      ,CASE WHEN (CASE WHEN V_P_LANGUAGE  = 'KO' THEN U.USER_NM ELSE U.USER_ENG_NM END) IS NULL THEN NULL ELSE CASE WHEN V_P_LANGUAGE  = 'KO' THEN U.USER_NM ELSE U.USER_ENG_NM END || '(' || A.LAST_UPDATED_BY || ')' END AS UPDATED_BY   /* 2026.10.28 AS-IS '+' NULL 전파와 같게 */
                                      ,CASE WHEN U.USER_NM IS NOT NULL THEN A.LAST_UPDATE_DATE ELSE NULL END UPDATED_DATE
                                      ,H.CHANGE_REQ_NO
                                      ,CASE WHEN (CASE WHEN V_P_LANGUAGE  = 'KO' THEN U2.USER_NM ELSE U2.USER_ENG_NM END) IS NULL THEN NULL ELSE CASE WHEN V_P_LANGUAGE  = 'KO' THEN U2.USER_NM ELSE U2.USER_ENG_NM END || '(' || MU.USER_ID || ')' END AS MODEL_USER   /* 2026.10.28 AS-IS '+' NULL 전파와 같게 */
                                      ,A.CONFIRM_ID
                                      ,B.LT_TOTAL      AS NEW_LT_DAY
                                      ,B.TRANSPORT_MODE AS NEW_TRANSPORT_MODE
                                      ,A.ERP_STATUS
                                      ,A.CHANGE_TYPE
                                      ,A.NEW_ROUTE_ID
                                      ,A.NEW_BOD_ID
                                      ,A.NEW_INCOTERMS
                                      ,A.NEW_D_COUNTRY
                                      ,A.NEW_D_PORT_CODE
                                      ,A.NEW_A_COUNTRY
                                      ,A.NEW_A_PORT_CODE
                                      ,A.NEW_CUSTOMER_LT
                                      ,A.NEW_TO_COUNTRY
                                      ,A.NEW_TO_CITY
                                      ,A.NEW_ETA
                                      ,A.NEW_ETD
                                      ,A.NEW_SHIPMENT_DATE
                                      ,A.EDIT_REMARKS
                                      ,A.EDIT_MAIN
                                      ,A.CHECK_NEED_YN
                                      ,A.ELECTRODE_YN
                                      ,A.ELECTRODE_TYPE
                                      ,A.CELL_TYPE
                                      ,A.ATTRIBUTE10
                                  FROM (
                                       SELECT
                                              C.DIVISION_ID
                                             ,C.FROM_SITE_COMPANY_ID AS COMPANY_ID
                                             ,MS.OPERATION_GROUP
                                             ,C.ERP_SO_NO
                                             ,C.SHIPMENT_STATUS
                                             ,C.ITEM_ID
                                             ,C.ORIGIN_FROM_DIVISION_ID
                                             ,C.ORIGIN_TO_DIVISION_ID
                                             ,C.FROM_SITE
                                             ,C.TO_SITE
                                             ,C.REQUESTOR
                                             ,C.QTY
                                             ,IE.ITEM_ID_NICK_NAME
                                             ,IE.MODEL_ID
                                             ,IE.MODEL_ID_NICK_NAME
                                             ,NVL(C.ELECTRODE_TYPE,IE.ELECTRODE_TYPE)                       AS ELECTRODE_TYPE
                                             ,NVL(C.DOM_EXP, IE.DOM_EXP_TYPE)                                       AS DOM_EXP_TYPE
                                             ,TRUNC(C.QTY * NVL(IE.CONVERT_TO_PCM , 1))                    AS CONFIRM_QTY_PANCAKE
                                             ,TRUNC(C.QTY * NVL(IE.CONVERT_TO_JRM , 1))                    AS CONFIRM_QTY_JR
                                             ,TRUNC(C.QTY * NVL(IE.CONVERT_TO_CELL , 1))                   AS CONFIRM_QTY_CELL
                                             ,CEIL(C.QTY * NVL(IE.CONVERT_TO_PC_ROLL_LENGTH , 1))          AS CONFIRM_QTY_ROLL_LENGTH
                                             ,NVL(C.PACKAGE_TYPE_CODE, IE.PACKAGE_TYPE_CODE)               AS PACKAGE_TYPE_CODE
                                             ,IE.BOX_PER_CUT
                                             ,IE.STEELCRATE_PER_CUT
                                             ,IE.STEELRACK_PER_CUT
                                             ,IE.ELECTRODE_POST_OPER
                                             ,IE.CELL_TYPE
                                             ,C.YYYYMMDD
                                             ,C.BOD_ID
                                             ,C.REMARKS2
                                             ,C.REMARKS
                                             ,C.CHANGE_REQ_NO
                                             ,C.REMARKS3
                                             ,C.ETD_DATE
                                             ,C.ETA_DATE
                                             ,C.LAST_UPDATED_BY
                                             ,C.LAST_UPDATE_DATE
                                             ,C.CONFIRM_ID
                                             ,C.ERP_STATUS
                                             ,C.CHANGE_TYPE
                                             ,TO_CHAR(C.ROUTE_ID)                                            AS NEW_ROUTE_ID
                                             ,C.BOD_ID                                                       AS NEW_BOD_ID
                                             ,C.INCOTERMS                                                    AS NEW_INCOTERMS
                                             ,C.D_COUNTRY                                                    AS NEW_D_COUNTRY
                                             ,C.D_PORT_CODE                                                  AS NEW_D_PORT_CODE
                                             ,C.A_COUNTRY                                                    AS NEW_A_COUNTRY
                                             ,C.A_PORT_CODE                                                  AS NEW_A_PORT_CODE
                                             ,TO_CHAR(C.CUSTOMER_LT)                                        AS NEW_CUSTOMER_LT
                                             ,C.TO_COUNTRY                                                   AS NEW_TO_COUNTRY
                                             ,C.TO_CITY                                                      AS NEW_TO_CITY
                                             ,TO_CHAR(TO_DATE(C.ETA_DATE, 'YYYYMMDD'), 'YYYY-MM-DD') AS NEW_ETA
                                             ,TO_CHAR(TO_DATE(C.ETD_DATE, 'YYYYMMDD'), 'YYYY-MM-DD') AS NEW_ETD
                                             ,TO_CHAR(TO_DATE(C.YYYYMMDD, 'YYYYMMDD'), 'YYYY-MM-DD') AS NEW_SHIPMENT_DATE
                                             ,'N'                                                            AS EDIT_REMARKS
                                             ,'N'                                                            AS EDIT_MAIN
                                             ,NVL(C.CHECK_NEED_YN, 'N')                                     AS CHECK_NEED_YN
                                             ,C.ELECTRODE_YN
                                             ,NVL(C.FACTORY_ID,IE.FACTORY_ID)                               AS FACTORY_ID
                                             ,NVL(PE.QTY, 0)                                                AS SHIPPING_PLAN_QTY
                                             ,C.ATTRIBUTE10                                                 AS ATTRIBUTE10
                                         FROM SSP_ANL_SHIP_CONFIRM C
                                              INNER JOIN SCM_MST_SITE MS
                                           ON C.DIVISION_ID = MS.DIVISION_ID
                                          AND C.FROM_SITE = MS.SCM_SITE_ID
                                          AND MS.SITE_TYPE = 'PLANT'
                                          /* AND A.DIVISION_ID = V_DIVISION_ID */
                                          AND MS.VALID_YN = 'Y'
                                              INNER JOIN SSP_MST_SITE_ITEM_EE_V IE ON IE.DIVISION_ID = C.DIVISION_ID AND IE.SCM_SITE_ID = C.FROM_SITE AND IE.ITEM_ID  = C.ITEM_ID
                                              LEFT OUTER JOIN SSP_ANL_SHIP_PLAN_EE PE
                                           ON PE.MEASURE = 'P_SHIP_PLAN_SIMU_ETD'
                                          AND PE.PLAN_START_YYYYMMDD =  V_PLAN_START_YYYYMMDD
                                          AND PE.DIVISION_ID = IE.DIVISION_ID AND PE.SCM_SITE_ID = IE.SCM_SITE_ID AND PE.ITEM_ID  = IE.ITEM_ID AND PE.YYYYMMDD = C.YYYYMMDD
                                        WHERE 1 = 1
                                          AND C.CHANGE_TYPE  = 'C'
                                          AND C.DIVISION_ID  =  V_DIVISION_ID
                                          AND C.FROM_SITE_COMPANY_ID IN ( SELECT TOKEN FROM TABLE(UF_FX_STRING_SPLIT(V_COMPANY_ID, ',')) )
                                          AND C.YYYYMMDD >=  V_FROM_YYYYMMDD     AND C.YYYYMMDD <=  V_TO_YYYYMMDD

                                        UNION ALL

                                       SELECT
                                              DIVISION_ID
                                             ,COMPANY_ID
                                             ,OPERATION_GROUP
                                             ,ERP_SO_NO
                                             ,SHIPMENT_STATUS
                                             ,ITEM_ID
                                             ,ORIGIN_FROM_DIVISION_ID
                                             ,ORIGIN_TO_DIVISION_ID
                                             ,FROM_SITE
                                             ,TO_SITE
                                             ,REQUESTOR
                                             ,QTY
                                             ,ITEM_ID_NICK_NAME
                                             ,MODEL_ID
                                             ,MODEL_ID_NICK_NAME
                                             ,ELECTRODE_TYPE
                                             ,DOM_EXP_TYPE
                                             ,CONFIRM_QTY_PANCAKE
                                             ,CONFIRM_QTY_JR
                                             ,CONFIRM_QTY_CELL
                                             ,CONFIRM_QTY_ROLL_LENGTH
                                             ,PACKAGE_TYPE_CODE
                                             ,BOX_PER_CUT
                                             ,STEELCRATE_PER_CUT
                                             ,STEELRACK_PER_CUT
                                             ,ELECTRODE_POST_OPER
                                             ,CELL_TYPE
                                             ,YYYYMMDD
                                             ,BOD_ID
                                             ,REMARKS2
                                             ,REMARKS
                                             ,CHANGE_REQ_NO
                                             ,REMARKS3
                                             ,ETD_DATE
                                             ,ETA_DATE
                                             ,LAST_UPDATED_BY
                                             ,LAST_UPDATE_DATE
                                             ,CONFIRM_ID
                                             ,'-' AS ERP_STATUS
                                             ,'-' AS CHANGE_TYPE
                                             ,'-' AS NEW_ROUTE_ID
                                             ,'-' AS NEW_BOD_ID
                                             ,'-' AS NEW_INCOTERMS
                                             ,'-' AS NEW_D_COUNTRY
                                             ,'-' AS NEW_D_PORT_CODE
                                             ,'-' AS NEW_A_COUNTRY
                                             ,'-' AS NEW_A_PORT_CODE
                                             ,'-' AS NEW_CUSTOMER_LT
                                             ,'-' AS NEW_TO_COUNTRY
                                             ,'-' AS NEW_TO_CITY
                                             ,'-' AS NEW_ETA
                                             ,'-' AS NEW_ETD
                                             ,'-' AS NEW_SHIPMENT_DATE
                                             ,'-' AS EDIT_REMARKS
                                             ,'-' AS EDIT_MAIN
                                             ,'-' AS CHECK_NEED_YN
                                             ,'-' AS ELECTRODE_YN
                                             ,FACTORY_ID
                                             ,SHIPPING_PLAN_QTY
                                             ,'' AS ATTRIBUTE10
                                         FROM (
                                              SELECT
                                                     T0.FROM_DIVISION_ID        AS DIVISION_ID
                                                     ,TT2.COMPANY_ID
                                                     ,TT2.OPERATION_GROUP
                                                     ,'-'                    AS ERP_SO_NO
                                                     ,'P'                    AS SHIPMENT_STATUS
                                                     ,T0.ITEM_ID
                                                     ,T0.FROM_DIVISION_ID    AS ORIGIN_FROM_DIVISION_ID
                                                     ,T0.TO_DIVISION_ID      AS ORIGIN_TO_DIVISION_ID
                                                     ,T0.FROM_SITE           AS FROM_SITE
                                                     ,T0.TO_SITE             AS TO_SITE
                                                     ,T0.LAST_UPDATED_BY     AS REQUESTOR
                                                     ,T0.QTY
                                                     ,T0.ETD_DATE            AS YYYYMMDD
                                                     ,T0.BOD_ID
                                                     ,'-' AS REMARKS2
                                                     ,'-' AS REMARKS
                                                     ,'-' AS CHANGE_REQ_NO
                                                     ,'-' AS REMARKS3
                                                     ,T0.ETD_DATE AS ETD_DATE
                                                     ,T0.ETA_DATE AS ETA_DATE
                                                     ,T0.LAST_UPDATED_BY
                                                     ,T0.LAST_UPDATE_DATE
                                                     ,'-' AS CONFIRM_ID
                                                     ,TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD') + FN_GET_SSP_ANL_SHIP_FROZEN(T0.FROM_DIVISION_ID , T0.FROM_SITE), 'YYYYMMDD') AS FROZEN_YYYYMMDD
                                                     ,IE.FACTORY_ID
                                                     ,IE.ITEM_ID_NICK_NAME
                                                     ,IE.MODEL_ID
                                                     ,IE.MODEL_ID_NICK_NAME
                                                     ,IE.ELECTRODE_TYPE
                                                     ,IE.DOM_EXP_TYPE
                                                     ,TRUNC(T0.QTY * NVL(IE.CONVERT_TO_PCM , 1))                AS CONFIRM_QTY_PANCAKE
                                                     ,TRUNC(T0.QTY * NVL(IE.CONVERT_TO_JRM , 1))                AS CONFIRM_QTY_JR
                                                     ,TRUNC(T0.QTY * NVL(IE.CONVERT_TO_CELL , 1))               AS CONFIRM_QTY_CELL
                                                     ,CEIL(T0.QTY * NVL(IE.CONVERT_TO_PC_ROLL_LENGTH , 1))      AS CONFIRM_QTY_ROLL_LENGTH
                                                     ,IE.PACKAGE_TYPE_CODE                                              AS PACKAGE_TYPE_CODE
                                                     ,IE.BOX_PER_CUT
                                                     ,IE.STEELCRATE_PER_CUT
                                                     ,IE.STEELRACK_PER_CUT
                                                     ,IE.ELECTRODE_POST_OPER
                                                     ,IE.CELL_TYPE
                                                     ,NVL(PE.QTY, 0)                                                    AS SHIPPING_PLAN_QTY
                                                 FROM SSP_ANL_SHIP_REQ_EE T0
                                                      INNER JOIN SCP_MST_BOD_N_V TT1 ON T0.FROM_DIVISION_ID = TT1.DIVISION_ID  AND T0.BOD_ID = TT1.BOD_ID
                                                      INNER JOIN SCM_MST_SITE TT2
                                                   ON T0.FROM_DIVISION_ID = TT2.DIVISION_ID
                                                  AND T0.FROM_SITE = TT2.SCM_SITE_ID
                                                  AND TT2.SITE_TYPE       = 'PLANT'
                                                  AND TT2.VALID_YN        = 'Y'
                                                      INNER JOIN SSP_MST_SITE_ITEM_EE_V IE ON IE.DIVISION_ID = T0.FROM_DIVISION_ID AND IE.SCM_SITE_ID = T0.FROM_SITE AND IE.ITEM_ID  = T0.ITEM_ID
                                                      LEFT OUTER JOIN SSP_ANL_SHIP_PLAN_EE PE
                                                   ON PE.MEASURE = 'P_SHIP_PLAN_SIMU_ETD'
                                                  AND PE.PLAN_START_YYYYMMDD =  V_PLAN_START_YYYYMMDD
                                                  AND PE.DIVISION_ID = IE.DIVISION_ID AND PE.SCM_SITE_ID = IE.SCM_SITE_ID AND PE.ITEM_ID  = IE.ITEM_ID AND PE.YYYYMMDD = T0.ETD_DATE
                                                WHERE 1 = 1
                                                  AND T0.FROM_DIVISION_ID =  V_DIVISION_ID
                                                  AND T0.FROM_COMPANY_ID IN ( SELECT TOKEN FROM TABLE(UF_FX_STRING_SPLIT(V_COMPANY_ID, ',')) )
                                                  AND T0.ETD_DATE >=  V_FROM_YYYYMMDD       AND T0.ETD_DATE <=  V_TO_YYYYMMDD
                                              ) T
                                        WHERE 1 = 1
                                          AND T.YYYYMMDD >= T.FROZEN_YYYYMMDD
                                       ) A
                                       INNER JOIN SCP_MST_BOD_N_V B
                                    ON (CASE WHEN A.DIVISION_ID = 'EE' THEN A.ORIGIN_FROM_DIVISION_ID ELSE A.DIVISION_ID END) = B.DIVISION_ID  AND A.BOD_ID = B.BOD_ID
                                       LEFT OUTER JOIN SCM_ADM_USER_M U ON UPPER(A.LAST_UPDATED_BY) = UPPER(U.USER_ID) AND U.USE_YN = 'Y'
                                       LEFT OUTER JOIN (SELECT CONFIRM_ID, CHANGE_REQ_NO
                                                          FROM (
                                                               SELECT CONFIRM_ID ,CHANGE_REQ_NO
                                                                     ,ROW_NUMBER() OVER(PARTITION BY CONFIRM_ID ORDER BY CHANGE_REQ_NO DESC) NUM
                                                                 FROM SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE
                                                                WHERE VALID_YN = 'Y'
                                                               ) A
                                                         WHERE NUM = 1) H
                                    ON H.CONFIRM_ID = A.CONFIRM_ID
                                       LEFT OUTER JOIN SSP_MST_MODEL_USER MU ON MU.DIVISION_ID = A.ORIGIN_FROM_DIVISION_ID AND MU.FROM_SITE = A.FROM_SITE AND MU.ITEM_ID = A.ITEM_ID AND MU.VALID_YN = 'Y'
                                       LEFT OUTER JOIN SCM_ADM_USER_M U2 ON UPPER(MU.USER_ID) = UPPER(U2.USER_ID) AND U2.USE_YN = 'Y'
                                       LEFT OUTER JOIN SCM_ADM_USER_M U3 ON UPPER(A.REQUESTOR) = UPPER(U3.USER_ID) AND U3.USE_YN = 'Y'
                                       LEFT OUTER JOIN SSP_ANL_SHIP_CONFIRM_CHG_REQ T1
                                    ON H.CHANGE_REQ_NO = T1.CHANGE_REQ_NO
                                 WHERE 1=1
                                   AND (A.SHIPMENT_STATUS IS NOT NULL AND A.SHIPMENT_STATUS IS NOT NULL)
                                   AND A.QTY > 0
                                 /* ORDER BY A.DIVISION_ID,   A.YYYYMMDD,  A.ITEM_ID, A.FROM_SITE, A.TO_SITE , A.ERP_SO_NO DESC */
                                ) AA;

                END IF;
            END IF;

            V_INSERT_CNT := SQL%ROWCOUNT;
            V_INSERT_SUM := V_INSERT_SUM + V_INSERT_CNT;

            /* --------------------------------------------------------- */
            /* TXN LOG */
            /* --------------------------------------------------------- */
            V_LOG_TYPE    := 'TXN';    /* 로그타입 */
            N_LOG_COUNT   := V_INSERT_CNT; /* @@ROWCOUNT; */
            V_LOG_MESSAGE := 'INSERT INTO '|| V_TABLE_ID;
            D_EVENT_DATE  := SYSTIMESTAMP;
            V_DESCRIPTION := 'Process Complete...' || ':' || TO_CHAR(D_EVENT_DATE, 'YYYY-MM-DD HH24:MI:SS".000"') || ' [DIVISION]: ' || V_DIVISION_ID;

            PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                               , P_LOG_TYPE     => V_LOG_TYPE
                               , P_LOG_COUNT    => N_LOG_COUNT
                               , P_LOG_MESSAGE  => V_LOG_MESSAGE
                               , P_DESCRIPTION  => V_DESCRIPTION
                               , P_EVENT_DATE   => D_EVENT_DATE
                               , P_USER_ID      => V_BATCH_USER);

        EXCEPTION
            WHEN OTHERS THEN

                ROLLBACK;
                /* --------------------------------------------------------- */
                /* ERROR LOG */
                /* --------------------------------------------------------- */
                V_LOG_TYPE    := 'ERROR';
                V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);
                V_DESCRIPTION := SUBSTR('ERROR_LINE : ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 500);
                D_EVENT_DATE  := SYSTIMESTAMP;
                PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                                   , P_LOG_TYPE     => V_LOG_TYPE
                                   , P_LOG_COUNT    => N_LOG_COUNT
                                   , P_LOG_MESSAGE  => V_LOG_MESSAGE
                                   , P_DESCRIPTION  => V_DESCRIPTION
                                   , P_EVENT_DATE   => D_EVENT_DATE
                                   , P_USER_ID      => V_BATCH_USER);

                RETURN;
        END;

        IF V_COUNT_CHECK > 0 THEN
            UPDATE SCM_ADM_LOOKUP_MASTER_DETAIL
               SET ATTRIBUTE1 = V_PLAN_START_YYYYMMDD
             WHERE LOOKUP_TYPE = 'SSP_ANL_SHIP_PLAN_ALL'
               AND SEGMENT1 = V_EE_YN
               AND SEGMENT2 = V_DIVISION_ID
               AND SEGMENT3 = V_COMPANY_ID;
        END IF;

        V_INX := V_INX + 1;

    END LOOP;

    /* --------------------------------------------------------- */
    /* END LOG */
    /* --------------------------------------------------------- */
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := '';
    D_EVENT_DATE  := SYSTIMESTAMP;
    PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                       , P_LOG_TYPE     => V_LOG_TYPE
                       , P_LOG_COUNT    => V_INSERT_SUM
                       , P_LOG_MESSAGE  => V_LOG_MESSAGE
                       , P_DESCRIPTION  => V_DESCRIPTION
                       , P_EVENT_DATE   => D_EVENT_DATE
                       , P_USER_ID      => V_BATCH_USER);


    COMMIT;
    RETURN;
END;
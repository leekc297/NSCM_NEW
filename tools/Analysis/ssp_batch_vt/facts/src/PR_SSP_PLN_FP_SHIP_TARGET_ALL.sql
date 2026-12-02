PROCEDURE PR_SSP_PLN_FP_SHIP_TARGET_ALL
/***************************************************************************************************
 * Program ID   : PR_SSP_PLN_FP_SHIP_TARGET_ALL
 * Description  : FP 출하 TARGET 전송
 * OutTable     : XIF_SSP_SALES_EXFACTORY_R_SN (I/F Table)
 * Execute      : EXEC PR_SSP_PLN_FP_SHIP_TARGET_ALL
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2020.09.25   KIM BOK KI     Initial Release [PJ20199555] 공급 대응력 향상을 위한 자재재공 수급 점검 체계 개선
 * 2020.10.07   KIMYONGHO      DM_PLN_SHIPMENT_REQ 출하요청 구간 조회 시 확정구간 이후로 변경
 * 2020.10.08   KIM BOK KI     확정구간 조회조건 변경(@v_data_start_yyyymmdd -> @p_plan_start_yyyymmdd)
 * 2021.09.01   SSP Pjt.       SCP_MST_BOD_N_V 적용
 * 2026.07.06   ZIONEX         [PJ202650304] NextSCM Migration
****************************************************************************************************/
AS
    /* LOG 용 변수 설정 */
    V_BATCH_USER      VARCHAR2(150 CHAR) := '';
    V_PROGRAM_NAME    VARCHAR2(150 CHAR) := 'PR_SSP_PLN_FP_SHIP_TARGET_ALL';
    V_LOG_TYPE        VARCHAR2(30 CHAR);                                          /* START/END/ERROR/... */
    N_LOG_COUNT       NUMBER := 0;
    V_LOG_MESSAGE     VARCHAR2(1000 CHAR);
    V_DESCRIPTION     VARCHAR2(500 CHAR);
    V_TABLE_ID        VARCHAR2(150 CHAR) := 'XIF_SSP_SALES_EXFACTORY_R_SN';
    D_EVENT_DATE      DATE;

    P_COMPANY_ID              VARCHAR2(30 CHAR) := 'ALL';
    P_PLAN_START_YYYYMMDD     VARCHAR2(8 CHAR);
    /* DATA 생성 FROM ~ TO */
    V_DATA_START_YYYYMMDD     VARCHAR2(8 CHAR) := '';
    V_DATA_END_YYYYMMDD       VARCHAR2(8 CHAR) := '';

    /* 1. interface data creation */
    X_CNT             NUMBER := 0;
    X_IF_ID           VARCHAR2(50 CHAR) := 'OSSP_OFP0_FP_SHIP_TARGET';
    X_IF_RCV_DATE     DATE := SYSDATE;
    X_PROC_FLAG       VARCHAR2(1 CHAR)  := 'N';
    X_PROC_DATE       DATE := NULL;
    X_PLAN_ID         VARCHAR2(12 CHAR);
    X_SEND_SEQ        NUMBER := 1;
BEGIN
    V_BATCH_USER := 'ssp_batch';

    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' SHIP_PLAN INSERT LOGIC';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH( P_PROGRAM_NAME => V_PROGRAM_NAME
                        , P_LOG_TYPE     => V_LOG_TYPE
                        , P_LOG_COUNT    => N_LOG_COUNT
                        , P_LOG_MESSAGE  => V_LOG_MESSAGE
                        , P_DESCRIPTION  => V_DESCRIPTION
                        , P_EVENT_DATE   => D_EVENT_DATE
                        , P_USER_ID      => V_BATCH_USER );

    P_PLAN_START_YYYYMMDD := TO_CHAR(SYSDATE, 'YYYYMMDD');

    V_DATA_START_YYYYMMDD := TO_CHAR(SYSDATE - 1, 'YYYYMMDD');
    V_DATA_END_YYYYMMDD   := TO_CHAR(SYSDATE + 56, 'YYYYMMDD');   /* 8주(56일) */

    BEGIN
        /* --------------------------------------------------------- */
        /* 1. interface data creation */
        /* --------------------------------------------------------- */
        SELECT COUNT(1) INTO X_CNT
          FROM SCP_PLN_INTERFACE_SEND_H
         WHERE PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
           /* AND DIVISION_ID         = P_COMPANY_ID */
           AND PLAN_TYPE           = 'SPE'   /* 전극은 SPE로 구분 */
           AND IF_ID               = X_IF_ID;

        IF X_CNT > 0 THEN
            SELECT MAX(IFSEQNO) INTO X_CNT
              FROM SCP_PLN_INTERFACE_SEND_H
             WHERE PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
               /* AND DIVISION_ID         = P_COMPANY_ID */
               AND PLAN_TYPE           = 'SPE'   /* 전극은 SPE로 구분 */
               AND IF_ID               = X_IF_ID;

            X_SEND_SEQ := X_CNT + 1;
        END IF;

        /* 전송순차 = 해당일자 YYYYMMDD + '001' 일련번호 */
        X_PLAN_ID := P_PLAN_START_YYYYMMDD || '_' || FN_ZERO_LPAD(X_SEND_SEQ, 3);

        /******************************************
         * 출하타겟 송신용 테이블에 기록한다.
         ******************************************/
        INSERT INTO XIF_SSP_SALES_EXFACTORY_R_SN
            ( IF_RCV_DATE
            , PROC_FLAG
            , PROC_DATE
            , PLAN_ID
            , SHIP_ID
            , ITEM_ID
            , OPERATION_GROUP
            , SITE_CODE
            , PLANT_ID
            , CUSTOMER_CODE
            , CUSTOMER_NAME
            , SHIP_TO_CODE
            , SHIP_TO_PARTY
            , DEST_SITE_CODE
            , DEST_PLANT_ID
            , DESTINATION_SITE_TYPE
            , EXFACTORY_YYYYMMDD
            , RECEIVE_YYYYMMDD
            , EXFACTORY_QTY
            , ORDER_TYPE
            , SHIP_METHOD
            , PRIORITY
            , DIVISION
            , MARKET
            , CREATE_USER_ID
            , CREATE_DATE
            , MODIFY_USER_ID
            , MODIFY_DATE
            , ATTR_01                /* ORIGIN_FROM_DIVISION_ID */
            , ATTR_02                /* ORIGIN_TO_DIVISION_ID */
            , ATTR_03                /* FACTORY_ID */
            , ATTR_04                /* POST_OPER */
            , ATTR_05 )              /* REMARKS   nvarchar(255) */


        SELECT X_IF_RCV_DATE                                                         AS IF_RCV_DATE
             , X_PROC_FLAG                                                           AS PROC_FLAG
             , NULL                                                                  AS PROC_DATE
             , X_PLAN_ID                                                             AS PLAN_ID
             , 'EE' || '^' || X.ITEM_ID || '^' || X.SITE_CODE || '^' || X.DEST_SITE_CODE || '^'   /* 전극 사업부 EE */
               || X.EXFACTORY_YYYYMMDD || '^' || X.SHIP_METHOD
               || '^' || 'MPS' || '^'
               || FN_GET_SSP_DOM_EXP(X.DIVISION, X.SITE_CODE, X.DEST_SITE_CODE)      AS SHIP_ID
             , X.ITEM_ID                                                             AS ITEM_ID
             , 'E'                                                                   AS OPERATION_GROUP
             , X.SITE_CODE                                                           AS SITE_CODE
             , FS.PLANT_ID                                                           AS PLANT_ID
             , FN_GET_SITE_CUSTOMER_INFO(X.ATTR_02, X.DEST_SITE_CODE, 'SOLDTO_CODE')        AS CUSTOMER_CODE
             , FN_GET_SITE_CUSTOMER_INFO(X.ATTR_02, X.DEST_SITE_CODE, 'SOLDTO_DESCRIPTION') AS CUSTOMER_NAME
             , FN_GET_SITE_CUSTOMER_INFO(X.ATTR_02, X.DEST_SITE_CODE, 'SHIPTO_CODE')        AS SHIP_TO_CODE
             , FN_GET_SITE_CUSTOMER_INFO(X.ATTR_02, X.DEST_SITE_CODE, 'SHIPTO_DESCRIPTION') AS SHIP_TO_PARTY
             , X.DEST_SITE_CODE                                                      AS DEST_SITE_CODE
             , TS.PLANT_ID                                                           AS DEST_PLANT_ID
             , TS.SITE_TYPE                                                          AS DESTINATION_SITE_TYPE
             , X.EXFACTORY_YYYYMMDD                                                  AS EXFACTORY_YYYYMMDD
             , X.RECEIVE_YYYYMMDD                                                    AS RECEIVE_YYYYMMDD
             , SUM(X.EXFACTORY_QTY)                                                  AS EXFACTORY_QTY
             , 'MPS'                                                                 AS ORDER_TYPE
             , X.SHIP_METHOD                                                         AS SHIP_METHOD
             , '-'                                                                   AS PRIORITY
             , 'EE'                                                                  AS DIVISION   /* 전극은 EE로 전송 */
             , FN_GET_SSP_DOM_EXP(X.DIVISION, X.SITE_CODE, X.DEST_SITE_CODE)         AS MARKET
             , 'SSP'                                                                 AS CREATE_USER_ID
             , X_IF_RCV_DATE                                                         AS CREATE_DATE
             , 'SSP'                                                                 AS MODIFY_USER_ID
             , X_IF_RCV_DATE                                                         AS MODIFY_DATE
             , X.ATTR_01                                                             AS ATTR_01   /* ORIGIN_FROM_DIVISION_ID */
             , X.ATTR_02                                                             AS ATTR_02   /* ORIGIN_TO_DIVISION_ID */
             , NVL(X.ATTR_04, M.FACTORY_ID)                                          AS ATTR_03   /* FACTORY_ID */
             , LP.SEGMENT4                                                           AS ATTR_04   /* POST_OPER */
             , CASE WHEN X.ATTR_05 IS NULL THEN NULL ELSE X.ATTR_05 END              AS ATTR_05   /* REMARKS   nvarchar(255) */
          FROM (
                SELECT C.DIVISION_ID              AS DIVISION
                     , C.FROM_SITE                AS SITE_CODE
                     , C.ITEM_ID                  AS ITEM_ID
                     , C.ORIGIN_TO_DIVISION_ID    AS TO_DIVISION_ID
                     , C.TO_SITE                  AS DEST_SITE_CODE
                     , C.YYYYMMDD                 AS EXFACTORY_YYYYMMDD
                     , C.ETA_DATE                 AS RECEIVE_YYYYMMDD
                     , C.QTY                      AS EXFACTORY_QTY
                     , C.TRANSPORT_MODE           AS SHIP_METHOD
                     , C.ORIGIN_FROM_DIVISION_ID  AS ATTR_01   /* ORIGIN_FROM_DIVISION_ID */
                     , C.ORIGIN_TO_DIVISION_ID    AS ATTR_02   /* ORIGIN_TO_DIVISION_ID */
                     , C.FACTORY_ID               AS ATTR_03   /* FACTORY_ID */
                     , NULL                       AS ATTR_04   /* POST_OPER */
                     , C.REMARKS                  AS ATTR_05   /* REMARKS */
                     , 'CONFIRM'                  AS TYPE
                  FROM SSP_ANL_SHIP_CONFIRM C
                 WHERE 1 = 1
                   AND C.CHANGE_TYPE          = 'C'
                   AND C.BIZ_TYPE             = 'E'
                   AND C.FROM_SITE_COMPANY_ID = P_COMPANY_ID
                   AND C.YYYYMMDD            >= V_DATA_START_YYYYMMDD
                   AND C.YYYYMMDD            <= V_DATA_END_YYYYMMDD
                   AND C.QTY                  > 0

                 UNION ALL

                SELECT R.FROM_DIVISION_ID         AS DIVISION
                     , R.FROM_SITE                AS SITE_CODE
                     , R.ITEM_ID                  AS ITEM_ID
                     , R.TO_DIVISION_ID           AS TO_DIVISION_ID
                     , R.TO_SITE                  AS DEST_SITE_CODE
                     , R.ETD_DATE                 AS EXFACTORY_YYYYMMDD
                     , R.ETA_DATE                 AS RECEIVE_YYYYMMDD
                     , R.QTY                      AS EXFACTORY_QTY
                     , B.TRANSPORT_MODE           AS SHIP_METHOD
                     , R.FROM_DIVISION_ID         AS ATTR_01   /* ORIGIN_FROM_DIVISION_ID */
                     , R.TO_DIVISION_ID           AS ATTR_02   /* ORIGIN_TO_DIVISION_ID */
                     , NULL                       AS ATTR_03   /* FACTORY_ID */
                     , NULL                       AS ATTR_04   /* POST_OPER */
                     , NULL                       AS ATTR_05   /* REMARKS */
                     , 'REQUEST'                  AS TYPE
                  FROM SSP_ANL_SHIP_REQ_EE R
                     , SCP_MST_BOD_N_V B
                 WHERE 1 = 1
                   AND B.DIVISION_ID = R.FROM_DIVISION_ID
                   AND B.BOD_ID      = R.BOD_ID
                   /* AND R.FROM_COMPANY_ID = P_COMPANY_ID */
                   AND R.ETD_DATE >= TO_CHAR(TO_DATE(V_DATA_START_YYYYMMDD, 'YYYYMMDD') + FN_GET_SSP_ANL_SHIP_FROZEN(R.FROM_DIVISION_ID, R.FROM_SITE), 'YYYYMMDD')
                   AND R.ETD_DATE <  V_DATA_END_YYYYMMDD
                   AND R.QTY       > 0
               ) X
               JOIN SCM_MST_SITE FS
                  ON FS.DIVISION_ID     = X.DIVISION
                 AND FS.SCM_SITE_ID     = X.SITE_CODE
                 AND FS.OPERATION_GROUP = 'E'
               JOIN SCM_MST_SITE TS
                  ON TS.DIVISION_ID = X.TO_DIVISION_ID
                 AND TS.SCM_SITE_ID = X.DEST_SITE_CODE
               LEFT OUTER JOIN SSP_MST_SHIP_MASTER_EE M
                  ON M.DIVISION_ID  = X.DIVISION
                 AND M.SCM_SITE_ID  = X.SITE_CODE
                 AND M.ITEM_ID      = X.ITEM_ID
               LEFT OUTER JOIN SCM_ADM_LOOKUP_MASTER_DETAIL LP
                  ON LP.LOOKUP_TYPE = 'ELECTRODE_POST_OPER_CODE'
                 AND LP.SEGMENT1    = M.DIVISION_ID
                 AND LP.SEGMENT2    = M.ELECTRODE_POST_OPER_CODE
         GROUP BY X.DIVISION
                , X.SITE_CODE
                , X.ITEM_ID
                , X.TO_DIVISION_ID
                , X.DEST_SITE_CODE
                , X.EXFACTORY_YYYYMMDD
                , X.RECEIVE_YYYYMMDD
                , X.SHIP_METHOD
                , X.ATTR_01           /* ORIGIN_FROM_DIVISION_ID */
                , X.ATTR_02           /* ORIGIN_TO_DIVISION_ID */
                , X.ATTR_03           /* PACKAGE_TYPE */
                , X.ATTR_04           /* FACTORY_ID */
                , X.ATTR_05           /* REMARKS   nvarchar(255) */
                , M.PACKAGE_TYPE_CODE
                , M.FACTORY_ID
                , FS.PLANT_ID
                , TS.PLANT_ID
                , TS.SITE_TYPE
                , LP.SEGMENT4

         UNION ALL


        SELECT X_IF_RCV_DATE                        AS IF_RCV_DATE
             , X_PROC_FLAG                          AS PROC_FLAG
             , NULL                                 AS PROC_DATE
             , X_PLAN_ID                            AS PLAN_ID
             , P.DIVISION_ID || '^' || P.ITEM_ID || '^' || P.FROM_SITE || '^' || P.TO_SITE || '^' || P.YYYYMMDD || '^' || P.TRANSPORT_MODE
               || '^' || ( CASE P.FCST_TYPE WHEN '-' THEN 'MPS' ELSE P.FCST_TYPE END ) || '^' || FN_GET_SSP_DOM_EXP(P.DIVISION_ID, P.FROM_SITE, P.TO_SITE)
                                                    AS SHIP_ID
             , P.ITEM_ID                            AS ITEM_ID
             , V.OPERATION_GROUP                    AS OPERATION_GROUP
             , P.FROM_SITE                          AS SITE_CODE
             , ( SELECT PLANT_ID
                   FROM SCM_MST_SITE
                  WHERE DIVISION_ID = P.DIVISION_ID
                    AND SCM_SITE_ID = P.FROM_SITE
                    AND ROWNUM = 1 )                AS PLANT_ID
             , FN_GET_SITE_CUSTOMER_INFO(P.DIVISION_ID, P.TO_SITE, 'SOLDTO_CODE')        AS CUSTOMER_CODE
             , FN_GET_SITE_CUSTOMER_INFO(P.DIVISION_ID, P.TO_SITE, 'SOLDTO_DESCRIPTION') AS CUSTOMER_NAME
             , FN_GET_SITE_CUSTOMER_INFO(P.DIVISION_ID, P.TO_SITE, 'SHIPTO_CODE')        AS SHIP_TO_CODE
             , FN_GET_SITE_CUSTOMER_INFO(P.DIVISION_ID, P.TO_SITE, 'SHIPTO_DESCRIPTION') AS SHIP_TO_PARTY
             , P.TO_SITE                            AS DEST_SITE_CODE
             , ( SELECT PLANT_ID
                   FROM SCM_MST_SITE
                  WHERE DIVISION_ID = P.DIVISION_ID
                    AND SCM_SITE_ID = P.TO_SITE
                    AND ROWNUM = 1 )                AS DEST_PLANT_ID
             , ( SELECT SITE_TYPE
                   FROM SCM_MST_SITE
                  WHERE DIVISION_ID = P.DIVISION_ID
                    AND SCM_SITE_ID = P.TO_SITE
                    AND ROWNUM = 1 )                AS DESTINATION_SITE_TYPE
             , P.YYYYMMDD                           AS EXFACTORY_YYYYMMDD
             , TO_CHAR(TO_DATE(P.YYYYMMDD, 'YYYYMMDD') + MAX(B.LT_TOTAL), 'YYYYMMDD')  AS RECEIVE_YYYYMMDD
             , SUM(P.QTY)                           AS EXFACTORY_QTY
             , CASE WHEN P.FCST_TYPE = '-' THEN 'MPS' ELSE P.FCST_TYPE END  AS ORDER_TYPE
             , P.TRANSPORT_MODE                     AS SHIP_METHOD
             , '-'                                  AS PRIORITY
             , P.DIVISION_ID                        AS DIVISION
             , 'E'                                  AS MARKET
             , 'SSP'                                AS CREATE_USER_ID
             , X_IF_RCV_DATE                        AS CREATE_DATE
             , 'SSP'                                AS MODIFY_USER_ID
             , X_IF_RCV_DATE                        AS MODIFY_DATE
             , P.DIVISION_ID                        AS ATTR_01   /* ORIGIN_FROM_DIVISION_ID */
             , P.DIVISION_ID                        AS ATTR_02   /* ORIGIN_TO_DIVISION_ID */
             , NULL                                 AS ATTR_03
             , NULL                                 AS ATTR_04
             , NULL                                 AS ATTR_05
          FROM (
                SELECT C.DIVISION_ID
                     , C.ITEM_ID
                     , C.FROM_SITE
                     , C.TO_SITE
                     , C.YYYYMMDD
                     , C.BOD_ID
                     , C.QTY
                     , C.ROUTE_ID
                     , NVL(B.SSP_INCOTERMS, C.INCOTERMS)   AS INCOTERMS   /* R.INCOTERMS */
                     , C.TRANSPORT_MODE
                     , C.PROJECT_CODE
                     , C.FCST_TYPE
                     , C.FCST_ETD_DATE
                     , C.FCST_ETA_DATE
                     , C.ETD_DATE
                     , C.ETA_DATE
                     , 'Y'        AS CONFIRM_FLAG
                     , C.CONFIRM_ID
                     , C.REQUESTOR
                  FROM SSP_ANL_SHIP_CONFIRM C
                     , SCP_MST_BOD_N_V B
                 WHERE B.DIVISION_ID(+) = C.DIVISION_ID
                   AND B.BOD_ID(+)      = C.BOD_ID
                   AND C.YYYYMMDD      >= V_DATA_START_YYYYMMDD
                   AND C.YYYYMMDD      <= V_DATA_END_YYYYMMDD
                   AND C.CHANGE_TYPE    = 'C'   /* 확정 */
                   AND C.BIZ_TYPE      <> 'E'
                   /* AND FN_GET_SSP_SITE_INFO(C.DIVISION_ID, C.FROM_SITE, 'COMPANY_ID') = @v_company_id */
                   /* AND C.DIVISION_ID IN ( SELECT TOKEN FROM UF_FX_STRING_SPLIT(@v_division_id,',') ) */

                 UNION ALL

                /* 확정기간 이후 출하요청 */
                SELECT R.DIVISION_ID
                     , R.ITEM_ID
                     , R.FROM_SITE
                     , R.TO_SITE
                     , R.YYYYMMDD
                     , R.BOD_ID
                     , R.QTY
                     , R.ROUTE_ID
                     , R.INCOTERMS
                     , R.TRANSPORT_MODE
                     , R.PROJECT_CODE
                     , R.FCST_TYPE
                     , R.FCST_ETD_DATE
                     , R.FCST_ETA_DATE
                     , R.ETD_DATE
                     , R.ETA_DATE
                     , 'N'        AS CONFIRM_FLAG
                     , R.CONFIRM_ID
                     , R.REQUESTOR
                  FROM (
                        SELECT R.DIVISION_ID
                             , FN_GET_SSP_SITE_INFO(R.DIVISION_ID, R.PLANT_SITE_ID, 'COMPANY_ID')  AS COMPANY_ID
                             /* , @p_plan_start_yyyymmdd  AS PLAN_START_YYYYMMDD */
                             , R.ITEM_ID
                             , R.PLANT_SITE_ID    AS FROM_SITE
                             , R.SCM_SITE_ID      AS TO_SITE
                             , R.MEASURE
                             , R.YYYYMMDD
                             , B.BOD_ID
                             , SUM(R.QTY)         AS QTY
                             , B.ROUTE_ID
                             , NVL(B.SSP_INCOTERMS, R.INCOTERMS)   AS INCOTERMS   /* R.INCOTERMS */
                             , R.TRANSPORT_MODE
                             , R.PROJECT_CODE
                             , R.FCST_TYPE
                             , R.YYYYMMDD         AS FCST_ETD_DATE
                             , FN_GET_SSP_ETA_DATE(R.DIVISION_ID, B.BOD_ID, R.YYYYMMDD) AS FCST_ETA_DATE
                             , R.YYYYMMDD         AS ETD_DATE
                             , FN_GET_SSP_ETA_DATE(R.DIVISION_ID, B.BOD_ID, R.YYYYMMDD) AS ETA_DATE
                             , NULL               AS CONFIRM_FLAG
                             , '-'                AS CONFIRM_ID
                             , MAX(R.LAST_UPDATED_BY)  AS REQUESTOR
                          FROM DM_PLN_SHIPMENT_REQ R
                             , SCP_MST_BOD_N_V B
                         WHERE B.DIVISION_ID(+) = R.DIVISION_ID
                           AND B.FROM_SITE(+)   = R.PLANT_SITE_ID
                           AND B.BOD_ID(+)      = R.BOD_ID
                           AND R.MEASURE = 'SHIP_REQ'
                           /* 2020-10-07 KIMYONGHO 확정구간 이후로 변경 */
                           /* AND R.YYYYMMDD <= @v_data_start_yyyymmdd */
                           AND R.YYYYMMDD >= CASE WHEN FN_GET_SSP_ANL_SHIP_FROZEN(R.DIVISION_ID, R.PLANT_SITE_ID) <= 0 THEN P_PLAN_START_YYYYMMDD
                                                  ELSE TO_CHAR(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD') + FN_GET_SSP_ANL_SHIP_FROZEN(R.DIVISION_ID, R.PLANT_SITE_ID), 'YYYYMMDD')
                                             END
                           AND R.YYYYMMDD <= V_DATA_END_YYYYMMDD
                           /* AND FN_GET_SSP_SITE_INFO(R.DIVISION_ID, R.PLANT_SITE_ID, 'COMPANY_ID') = @v_company_id */
                           /* AND R.DIVISION_ID IN ( SELECT TOKEN FROM UF_FX_STRING_SPLIT(@v_division_id,',') ) */
                         GROUP BY R.DIVISION_ID
                                , R.ITEM_ID
                                , R.PLANT_SITE_ID
                                , R.SCM_SITE_ID
                                , R.MEASURE
                                , R.YYYYMMDD
                                , B.BOD_ID
                                , B.ROUTE_ID
                                , R.INCOTERMS
                                , B.SSP_INCOTERMS
                                , R.TRANSPORT_MODE
                                , R.PROJECT_CODE
                                , R.FCST_TYPE
                                , B.BOD_ID
                                , B.ROUTE_ID
                       ) R
               ) P
             , SCP_MST_BOD_N_V B
             , SCP_MST_FINAL_ITEM V
         WHERE 1 = 1
           AND B.BOD_ID      = P.BOD_ID
           AND B.DIVISION_ID = P.DIVISION_ID
           AND V.ITEM_ID     = P.ITEM_ID
           AND V.DIVISION_ID = P.DIVISION_ID
           /* AND P.PLAN_START_YYYYMMDD = @p_plan_start_yyyymmdd --'20190908' */
           /* AND P.COMPANY_ID = @p_company_id --'C100' */
           /* AND P.MEASURE = 'SHIP_PLAN' */
           AND P.QTY > 0
         GROUP BY P.DIVISION_ID
                , P.FROM_SITE
                , P.ITEM_ID
                , P.TO_SITE
                , P.YYYYMMDD
                , P.FCST_TYPE
                , P.TRANSPORT_MODE
                , V.OPERATION_GROUP;

        COMMIT;

        /******************************************
         * 인터페이스 전송이력  테이블에 기록한다.
         ******************************************/
        INSERT INTO SCP_PLN_INTERFACE_SEND_H
            ( PLAN_START_YYYYMMDD
            , DIVISION_ID
            , PLAN_TYPE
            , IF_ID
            , IFSEQNO
            , CREATED_BY
            , CREATION_DATE )
        VALUES
            ( P_PLAN_START_YYYYMMDD
            , P_COMPANY_ID
            , 'SPE'   /* 전극은 SPE로 구분 */
            , X_IF_ID
            , X_SEND_SEQ
            , V_BATCH_USER
            , SYSDATE );

        N_LOG_COUNT := SQL%ROWCOUNT;

        COMMIT;


        V_LOG_TYPE    := 'TXN';
        V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
        V_DESCRIPTION := 'Process Complete...' || ':' || TO_CHAR(D_EVENT_DATE, 'YYYYMMDD');
        D_EVENT_DATE  := SYSDATE;
        PR_SCP_SYS_LOG_BATCH( P_PROGRAM_NAME => V_PROGRAM_NAME
                            , P_LOG_TYPE     => V_LOG_TYPE
                            , P_LOG_COUNT    => N_LOG_COUNT
                            , P_LOG_MESSAGE  => V_LOG_MESSAGE
                            , P_DESCRIPTION  => V_DESCRIPTION
                            , P_EVENT_DATE   => D_EVENT_DATE
                            , P_USER_ID      => V_BATCH_USER );


        V_LOG_TYPE    := 'END';
        V_LOG_MESSAGE := '########## End of procedure ##########';
        V_DESCRIPTION := 'Process Complete...' || ':' || TO_CHAR(D_EVENT_DATE, 'YYYYMMDD');
        D_EVENT_DATE  := SYSDATE;
        PR_SCP_SYS_LOG_BATCH( P_PROGRAM_NAME => V_PROGRAM_NAME
                            , P_LOG_TYPE     => V_LOG_TYPE
                            , P_LOG_COUNT    => N_LOG_COUNT
                            , P_LOG_MESSAGE  => V_LOG_MESSAGE
                            , P_DESCRIPTION  => V_DESCRIPTION
                            , P_EVENT_DATE   => D_EVENT_DATE
                            , P_USER_ID      => V_BATCH_USER );
    EXCEPTION
        WHEN OTHERS THEN
            /* ERROR LOG (원본 MSSQL CATCH: 로그 기록 후 정상종료 = 흡수, RAISE 없음) */
            V_LOG_TYPE    := 'ERROR';
            V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);
            V_DESCRIPTION := V_PROGRAM_NAME || 'ERROR_LINE : ' || SUBSTR(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 400);
            D_EVENT_DATE  := SYSDATE;
            PR_SCP_SYS_LOG_BATCH( P_PROGRAM_NAME => V_PROGRAM_NAME
                                , P_LOG_TYPE     => V_LOG_TYPE
                                , P_LOG_COUNT    => N_LOG_COUNT
                                , P_LOG_MESSAGE  => V_LOG_MESSAGE
                                , P_DESCRIPTION  => V_DESCRIPTION
                                , P_EVENT_DATE   => D_EVENT_DATE
                                , P_USER_ID      => V_BATCH_USER );
    END;

END;
PROCEDURE PR_SSP_PLN_FP_SHIP_TARGET_WA
IS
/*
 * Program ID   : PR_SSP_PLN_FP_SHIP_TARGET_WA
 * Description  : 폴란드 법인 출하 대상 전체 내역 송부
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2026.09.22   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
 *                           임시 테이블 #tmp_XIF_FP_SSP_SALES_EXFACTROY -> GT_SSPWA_FP_EXFACTORY
 * 2026.11.30   ZIONEX       호출한 쪽 트랜잭션 안이면 COMMIT, ROLLBACK 하지 않고 오류를 호출한 쪽으로 넘김
 */
    V_BATCH_USER            VARCHAR2(150 CHAR) := 'ssp_batch';
    V_PROGRAM_NAME          VARCHAR2(150 CHAR) := 'PR_SSP_PLN_FP_SHIP_TARGET_WA';
    V_LOG_TYPE              VARCHAR2(30 CHAR);   /* START/END/ERROR/... */
    V_N_LOG_COUNT           NUMBER := 0;
    V_LOG_MESSAGE           VARCHAR2(1000 CHAR);
    V_DESCRIPTION           VARCHAR2(500 CHAR);
    V_TABLE_ID              VARCHAR2(150 CHAR) := 'XIF_FP_SSP_SALES_EXFACTORY_S_SN';
    V_EVENT_DATE            DATE;

    V_P_COMPANY_ID          VARCHAR2(120 CHAR) := '';
    V_P_PLAN_START_YYYYMMDD VARCHAR2(16 CHAR) := TO_CHAR(SYSDATE, 'YYYYMMDD');
    V_DATA_START_YYYYMMDD   VARCHAR2(16 CHAR) := TO_CHAR(SYSDATE - 1, 'YYYYMMDD');
    V_DATA_END_YYYYMMDD     VARCHAR2(16 CHAR) := TO_CHAR(SYSDATE + 56, 'YYYYMMDD');   /*8주(56일)*/
    V_APP_TYPE              VARCHAR2(16 CHAR) := 'SSP';
    V_CUTOFF_DATE           VARCHAR2(16 CHAR);
    V_CUTOFF_NEXT_DATE      VARCHAR2(16 CHAR);

    V_X_CNT                 NUMBER := 0;
    V_X_IF_ID               VARCHAR2(100 CHAR) := 'OSCM_PFP0_SSP_SALES_EXFACTORY';
    V_X_IF_RCV_DATE         DATE := SYSDATE;
    V_X_PROC_FLAG           VARCHAR2(2 CHAR) := 'N';
    V_X_PLAN_ID             VARCHAR2(40 CHAR);
    V_X_SEND_SEQ            NUMBER := 1;
    V_IFSEQNO               VARCHAR2(100 CHAR) := '';
    V_FP_SEND_SEQ           VARCHAR2(100 CHAR) := '';
    V_IN_TRAN               BOOLEAN := (DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL);   /* 호출한 쪽 트랜잭션 안에서 불렸는지 */
BEGIN

    V_CUTOFF_DATE := V_DATA_START_YYYYMMDD;
    V_CUTOFF_NEXT_DATE := TO_CHAR(TO_DATE(V_CUTOFF_DATE, 'YYYYMMDD') + 1, 'YYYYMMDD');

    V_LOG_TYPE := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' SHIP_PLAN INSERT LOGIC';
    V_EVENT_DATE := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                       , P_LOG_TYPE     => V_LOG_TYPE
                       , P_LOG_COUNT    => V_N_LOG_COUNT
                       , P_LOG_MESSAGE  => V_LOG_MESSAGE
                       , P_DESCRIPTION  => V_DESCRIPTION
                       , P_EVENT_DATE   => V_EVENT_DATE
                       , P_USER_ID      => V_BATCH_USER);

    BEGIN
        SELECT SEGMENT1
          INTO V_P_COMPANY_ID
          FROM SCM_ADM_LOOKUP_MASTER_DETAIL
         WHERE LOOKUP_TYPE = 'SSP_PLN_FP_SHIP_TARGET_WA'
           AND VALID_YN = 'Y'
           AND ROWNUM = 1;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            V_P_COMPANY_ID := '';
    END;

    SELECT COUNT(1)
      INTO V_X_CNT
      FROM SCP_PLN_INTERFACE_SEND_H
     WHERE PLAN_START_YYYYMMDD = V_P_PLAN_START_YYYYMMDD
       AND PLAN_TYPE = 'SPE'   /* 전극은 SPE로 구분 */
       AND IF_ID = V_X_IF_ID;

    IF (V_X_CNT > 0) THEN
        SELECT MAX(IFSEQNO)
          INTO V_X_CNT
          FROM SCP_PLN_INTERFACE_SEND_H
         WHERE PLAN_START_YYYYMMDD = V_P_PLAN_START_YYYYMMDD
           AND PLAN_TYPE = 'SPE'   /* 전극은 SPE로 구분 */
           AND IF_ID = V_X_IF_ID;

        V_X_SEND_SEQ := V_X_CNT + 1;
    END IF;

    V_X_PLAN_ID := V_P_PLAN_START_YYYYMMDD || '_' || FN_ZERO_LPAD(TO_CHAR(V_X_SEND_SEQ), 3);

    SELECT TO_CHAR(XIF_FP_SEND_SEQ.NEXTVAL)
      INTO V_FP_SEND_SEQ
      FROM DUAL;

    V_IFSEQNO := 'OFP0' || SUBSTR(TO_CHAR(SYSDATE, 'YYYYMMDD'), 3, 6)
                        || LPAD(V_FP_SEND_SEQ, 10, '0');

    /* AS-IS 는 임시 테이블을 만들어 쓴다 — 같은 접속에서 다시 부를 때 쌓이지 않도록 먼저 비운다 */
    DELETE FROM GT_SSPWA_FP_EXFACTORY;

    INSERT INTO GT_SSPWA_FP_EXFACTORY
         (
           IF_SEQ
         , IF_TYPE
         , IF_ID
         , IF_INS_DATE
         , IF_FLAG
         , IF_SND_DATE
         , PLAN_ID
         , SHIP_ID
         , ITEM_ID
         , OPERATION_GROUP
         , SITE_CODE
         , PLANT_ID
         , CUSTOMER_CODE
         , CUSTOMER_NAME
         , DEST_SITE_CODE
         , DEST_PLANT_ID
         , DESTINATION_SITE_TYPE
         , EXFACTORY_YYYYMMDD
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
         , SHIP_TO_PARTY
         , RECEIVE_YYYYMMDD
         , SHIP_TO_CODE
         , GNRT_DTTM
         , ACCUM_COUNT
         , ATTR_01
         , ATTR_02
         , ATTR_03
         , ATTR_04
         , ATTR_05
         )
    SELECT V_IFSEQNO AS IF_SEQ
         , 'S' AS IF_TYPE
         , V_X_IF_ID AS IF_ID
         , V_X_IF_RCV_DATE AS IF_INS_DATE
         , V_X_PROC_FLAG AS IF_FLAG
         , V_X_IF_RCV_DATE AS IF_SND_DATE
         , TO_CHAR(SYSDATE - 8 / 24, 'YYYYMMDD') AS PLAN_ID
         , '-' AS SHIP_ID
         , A.ITEM_ID AS ITEM_ID
         , 'E' AS OPERATION_GROUP
         , '-' AS SITE_CODE
         , B.PLANT_ID AS PLANT_ID
         , '-' AS CUSTOMER_CODE
         , '-' AS CUSTOMER_NAME
         , '-' AS DEST_SITE_CODE
         , '-' AS DEST_PLANT_ID
         , '-' AS DESTINATION_SITE_TYPE
         , A.EXFACTORY_YYYYMMDD AS EXFACTORY_YYYYMMDD
         , SUM(A.EXFACTORY_QTY) AS EXFACTORY_QTY
         , '-' AS ORDER_TYPE
         , '-' AS SHIP_METHOD
         , '-' AS PRIORITY
         , 'EE' AS DIVISION   /* 전극은 EE로 전송 */
         , A.MARKET AS MARKET
         , 'SSP' AS CREATE_USER_ID
         , V_X_IF_RCV_DATE AS CREATE_DATE
         , 'SSP' AS MODIFY_USER_ID
         , V_X_IF_RCV_DATE AS MODIFY_DATE
         , '-' AS SHIP_TO_PARTY
         , '-' AS RECEIVE_YYYYMMDD
         , '-' AS SHIP_TO_CODE
         , V_X_IF_RCV_DATE AS GNRT_DTTM
         , 0 AS ACCUM_COUNT
         , B.COMPANY_ID AS ATTR_01   /* COMPANY_ID */
         , B.SITE_ID AS ATTR_02      /* SITE_ID */
         , NULL AS ATTR_03           /* FACTORY_ID */
         , NULL AS ATTR_04           /* POST_OPER */
         , NULL AS ATTR_05           /* REMARKS nvarchar(255) */
      FROM (SELECT DIVISION_ID AS DIVISION
                 , FROM_SITE AS SITE_CODE
                 , ITEM_ID
                 , ORIGIN_TO_DIVISION_ID AS TO_DIVISION_ID
                 , TO_SITE AS DEST_SITE_CODE
                 , ETD_DATE AS EXFACTORY_YYYYMMDD
                 , ETA_DATE AS RECEIVE_YYYYMMDD
                 , QTY AS EXFACTORY_QTY
                 , TRANSPORT_MODE AS SHIP_METHOD
                 , ORIGIN_FROM_DIVISION_ID AS ATTR_01   /*ORIGIN_FROM_DIVISION_ID*/
                 , ORIGIN_TO_DIVISION_ID AS ATTR_02     /*ORIGIN_TO_DIVISION_ID*/
                 , FACTORY_ID AS ATTR_03                /*FACTORY_ID*/
                 , NULL AS ATTR_04                      /*POST_OPER*/
                 , REMARKS AS ATTR_05                   /*REMARKS*/
                 , 'CONFIRM' AS TYPE
                 , FN_GET_SSP_DOM_EXP(DIVISION_ID, FROM_SITE, TO_SITE) AS MARKET
              FROM SSP_ANL_SHIP_CONFIRM
             WHERE CHANGE_TYPE = 'C'
               AND BIZ_TYPE = 'E'
               AND FROM_SITE_COMPANY_ID = V_P_COMPANY_ID
               AND YYYYMMDD >= V_DATA_START_YYYYMMDD
               AND YYYYMMDD <= V_DATA_END_YYYYMMDD
               AND QTY >= 0
               AND NVL(FROM_SITE_PLANT_ID, 'F') != NVL(TO_SITE_PLANT_ID, 'T')
             UNION ALL
            SELECT IA.FROM_DIVISION_ID AS DIVISION
                 , IA.FROM_SITE AS SITE_CODE
                 , IA.ITEM_ID
                 , IA.TO_DIVISION_ID
                 , IA.TO_SITE AS DEST_SITE_CODE
                 , IA.ETD_DATE AS EXFACTORY_YYYYMMDD
                 , IA.ETA_DATE AS RECEIVE_YYYYMMDD
                 , IA.QTY AS EXFACTORY_QTY
                 , XA.TRANSPORT_MODE AS SHIP_METHOD
                 , IA.FROM_DIVISION_ID AS ATTR_01   /*ORIGIN_FROM_DIVISION_ID*/
                 , IA.TO_DIVISION_ID AS ATTR_02     /*ORIGIN_TO_DIVISION_ID*/
                 , NULL AS ATTR_03                  /*FACTORY_ID*/
                 , NULL AS ATTR_04                  /*POST_OPER*/
                 , NULL AS ATTR_05                  /*REMARKS*/
                 , 'REQUEST' AS TYPE
                 , FN_GET_SSP_DOM_EXP(IA.FROM_DIVISION_ID, IA.FROM_SITE, IA.TO_SITE) AS MARKET
              FROM SSP_ANL_SHIP_REQ_EE IA
                 , SCP_MST_BOD_N_V XA
             WHERE XA.DIVISION_ID = IA.FROM_DIVISION_ID
               AND XA.BOD_ID = IA.BOD_ID
               AND IA.FROM_COMPANY_ID = V_P_COMPANY_ID
               AND IA.ETD_DATE >= TO_CHAR(TO_DATE(V_DATA_START_YYYYMMDD, 'YYYYMMDD') + FN_GET_SSP_ANL_SHIP_FROZEN(IA.FROM_DIVISION_ID, IA.FROM_SITE), 'YYYYMMDD')
               AND IA.ETD_DATE < V_DATA_END_YYYYMMDD
               AND IA.QTY >= 0
               AND NVL(IA.FROM_PLANT_ID, 'F') != NVL(IA.TO_PLANT_ID, 'T')) A
         , SCM_MST_SITE B
         , SCM_MST_SITE C
     WHERE B.DIVISION_ID = A.DIVISION
       AND B.SCM_SITE_ID = A.SITE_CODE
       AND B.OPERATION_GROUP = 'E'
       AND C.DIVISION_ID = A.TO_DIVISION_ID
       AND C.SCM_SITE_ID = A.DEST_SITE_CODE
     GROUP BY A.DIVISION
            , A.SITE_CODE
            , A.ITEM_ID
            , A.MARKET
            , A.EXFACTORY_YYYYMMDD
            , A.RECEIVE_YYYYMMDD
            , A.SHIP_METHOD
            , A.ATTR_01
            , A.ATTR_02
            , A.ATTR_03
            , A.ATTR_04
            , A.ATTR_05
            , B.PLANT_ID
            , B.COMPANY_ID
            , B.SITE_ID
     UNION ALL
    SELECT V_IFSEQNO AS IF_SEQ
         , 'S' AS IF_TYPE
         , V_X_IF_ID AS IF_ID
         , V_X_IF_RCV_DATE AS IF_INS_DATE
         , V_X_PROC_FLAG AS IF_FLAG
         , V_X_IF_RCV_DATE AS IF_SND_DATE
         , TO_CHAR(SYSDATE - 8 / 24, 'YYYYMMDD') AS PLAN_ID
         , '-' AS SHIP_ID
         , A.ITEM_ID
         , B.OPERATION_GROUP AS OPERATION_GROUP
         , '-' AS SITE_CODE
         , (SELECT MAX(PLANT_ID)
              FROM SCM_MST_SITE
             WHERE DIVISION_ID = A.DIVISION_ID
               AND SCM_SITE_ID = A.FROM_SITE) AS PLANT_ID
         , '-' AS CUSTOMER_CODE
         , '-' AS CUSTOMER_NAME
         , '-' AS DEST_SITE_CODE
         , '-' AS DEST_PLANT_ID
         , '-' AS DESTINATION_SITE_TYPE
         , A.YYYYMMDD AS EXFACTORY_YYYYMMDD
         , SUM(A.QTY) AS EXFACTORY_QTY
         , '-' AS ORDER_TYPE
         , '-' AS SHIP_METHOD
         , '-' AS PRIORITY
         , A.DIVISION_ID AS DIVISION
         , 'E' AS MARKET
         , 'SSP' AS CREATE_USER_ID
         , V_X_IF_RCV_DATE AS CREATE_DATE
         , 'SSP' AS MODIFY_USER_ID
         , V_X_IF_RCV_DATE AS MODIFY_DATE
         , '-' AS SHIP_TO_PARTY
         , '-' AS RECEIVE_YYYYMMDD
         , '-' AS SHIP_TO_CODE
         , V_X_IF_RCV_DATE AS GNRT_DTTM
         , 0 AS ACCUM_COUNT
         , C.COMPANY_ID AS ATTR_01   /* COMPANY_ID */
         , C.SITE_ID AS ATTR_02      /* SITE_ID */
         , NULL AS ATTR_03
         , NULL AS ATTR_04
         , NULL AS ATTR_05
      FROM (SELECT DIVISION_ID
                 , ITEM_ID
                 , FROM_SITE
                 , TO_SITE
                 , YYYYMMDD
                 , QTY
                 , 'Y' AS CONFIRM_FLAG
                 , CONFIRM_ID
                 , REQUESTOR
              FROM SSP_ANL_SHIP_CONFIRM
             WHERE YYYYMMDD >= V_DATA_START_YYYYMMDD
               AND YYYYMMDD <= V_DATA_END_YYYYMMDD
               AND CHANGE_TYPE = 'C'   /* 확정 */
               AND BIZ_TYPE <> 'E'
               AND NVL(FROM_SITE_PLANT_ID, 'F') != NVL(TO_SITE_PLANT_ID, 'T')
             UNION ALL
            SELECT IA.DIVISION_ID
                 , IA.ITEM_ID
                 , IA.FROM_SITE
                 , IA.TO_SITE
                 , IA.YYYYMMDD
                 , IA.QTY
                 , 'N' AS CONFIRM_FLAG
                 , IA.CONFIRM_ID
                 , IA.REQUESTOR
              FROM (SELECT DIVISION_ID
                         , FN_GET_SSP_SITE_INFO(DIVISION_ID, PLANT_SITE_ID, 'COMPANY_ID') AS COMPANY_ID
                         , ITEM_ID
                         , PLANT_SITE_ID AS FROM_SITE
                         , SCM_SITE_ID AS TO_SITE
                         , MEASURE
                         , YYYYMMDD
                         , SUM(QTY) AS QTY
                         , TRANSPORT_MODE
                         , PROJECT_CODE
                         , FCST_TYPE
                         , YYYYMMDD AS FCST_ETD_DATE
                         , YYYYMMDD AS ETD_DATE
                         , NULL AS CONFIRM_FLAG
                         , '-' AS CONFIRM_ID
                         , MAX(LAST_UPDATED_BY) AS REQUESTOR
                         , (SELECT MAX(PLANT_ID)
                              FROM SCM_MST_SITE
                             WHERE SCM_SITE_ID = DM_PLN_SHIPMENT_REQ.PLANT_SITE_ID) AS FROM_PLANT_ID
                         , (SELECT MAX(PLANT_ID)
                              FROM SCM_MST_SITE
                             WHERE SCM_SITE_ID = DM_PLN_SHIPMENT_REQ.SCM_SITE_ID) AS TO_PLANT_ID
                      FROM DM_PLN_SHIPMENT_REQ
                     WHERE MEASURE = 'SHIP_REQ'
                       AND YYYYMMDD > TO_CHAR(TO_DATE(V_CUTOFF_DATE, 'YYYYMMDD')
                                              + FN_GET_ANL_SHIP_FROZEN_DAY_CNT(V_APP_TYPE, DIVISION_ID, PLANT_SITE_ID, V_CUTOFF_NEXT_DATE), 'YYYYMMDD')
                       AND YYYYMMDD <= V_DATA_END_YYYYMMDD
                     GROUP BY DIVISION_ID
                            , ITEM_ID
                            , PLANT_SITE_ID
                            , SCM_SITE_ID
                            , MEASURE
                            , YYYYMMDD
                            , INCOTERMS
                            , TRANSPORT_MODE
                            , PROJECT_CODE
                            , FCST_TYPE) IA
             WHERE NVL(IA.FROM_PLANT_ID, 'F') != NVL(IA.TO_PLANT_ID, 'T')) A
         , SCP_MST_FINAL_ITEM B
         , SCM_MST_SITE C
     WHERE B.ITEM_ID = A.ITEM_ID
       AND B.DIVISION_ID = A.DIVISION_ID
       AND C.DIVISION_ID = A.DIVISION_ID
       AND C.SCM_SITE_ID = A.FROM_SITE
       AND C.COMPANY_ID = V_P_COMPANY_ID
       AND A.QTY >= 0
     GROUP BY A.DIVISION_ID
            , A.FROM_SITE
            , A.ITEM_ID
            , A.YYYYMMDD
            , B.OPERATION_GROUP
            , C.COMPANY_ID
            , C.SITE_ID;

    INSERT INTO XIF_FP_SSP_SALES_EXFACTORY_S_SN
         (
           IF_SEQ
         , IF_TYPE
         , IF_ID
         , IF_INS_DATE
         , IF_FLAG
         , IF_SND_DATE
         , PLAN_ID
         , SHIP_ID
         , ITEM_ID
         , OPERATION_GROUP
         , SITE_CODE
         , PLANT_ID
         , CUSTOMER_CODE
         , CUSTOMER_NAME
         , DEST_SITE_CODE
         , DEST_PLANT_ID
         , DESTINATION_SITE_TYPE
         , EXFACTORY_YYYYMMDD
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
         , SHIP_TO_PARTY
         , RECEIVE_YYYYMMDD
         , SHIP_TO_CODE
         , GNRT_DTTM
         , ACCUM_COUNT
         , ATTR_01   /*ORIGIN_FROM_DIVISION_ID*/
         , ATTR_02   /*ORIGIN_TO_DIVISION_ID*/
         , ATTR_03   /*FACTORY_ID*/
         , ATTR_04   /*POST_OPER*/
         , ATTR_05   /*REMARKS   nvarchar(255)*/
         )
    SELECT IF_SEQ
         , IF_TYPE
         , IF_ID
         , IF_INS_DATE
         , IF_FLAG
         , IF_SND_DATE
         , PLAN_ID
         , SHIP_ID
         , ITEM_ID
         , OPERATION_GROUP
         , SITE_CODE
         , PLANT_ID
         , CUSTOMER_CODE
         , CUSTOMER_NAME
         , DEST_SITE_CODE
         , DEST_PLANT_ID
         , DESTINATION_SITE_TYPE
         , EXFACTORY_YYYYMMDD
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
         , SHIP_TO_PARTY
         , RECEIVE_YYYYMMDD
         , SHIP_TO_CODE
         , GNRT_DTTM
         , ACCUM_COUNT
         , ATTR_01
         , ATTR_02
         , ATTR_03
         , ATTR_04
         , ATTR_05
      FROM GT_SSPWA_FP_EXFACTORY;

    V_N_LOG_COUNT := SQL%ROWCOUNT;

    INSERT INTO SCP_PLN_INTERFACE_SEND_H
         (
           PLAN_START_YYYYMMDD
         , DIVISION_ID
         , PLAN_TYPE
         , IF_ID
         , IFSEQNO
         , CREATED_BY
         , CREATION_DATE
         )
    VALUES
         (
           V_P_PLAN_START_YYYYMMDD
         , V_P_COMPANY_ID
         , 'SPE'   /* 전극은 SPE로 구분 */
         , V_X_IF_ID
         , V_X_SEND_SEQ
         , V_BATCH_USER
         , SYSDATE
         );

    DELETE FROM GT_SSPWA_FP_EXFACTORY;

    /* 옛 시스템은 COMMIT 없음. 잡이나 단독 실행일 때만 확정하고, 호출한 쪽 트랜잭션 안이면 그쪽이 확정함 */
    IF NOT V_IN_TRAN THEN
        COMMIT;
    END IF;

    V_LOG_TYPE := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := 'INSERT INTO ' || V_TABLE_ID;
    V_EVENT_DATE := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                       , P_LOG_TYPE     => V_LOG_TYPE
                       , P_LOG_COUNT    => V_N_LOG_COUNT
                       , P_LOG_MESSAGE  => V_LOG_MESSAGE
                       , P_DESCRIPTION  => V_DESCRIPTION
                       , P_EVENT_DATE   => V_EVENT_DATE
                       , P_USER_ID      => V_BATCH_USER);

EXCEPTION
    WHEN OTHERS THEN
        PR_SSP_LOG_ERROR(V_PROGRAM_NAME, SUBSTR(SQLERRM, 1, 1000));   /* 자율 트랜잭션 */

        /* 옛 시스템(XACT_ABORT ON)은 호출한 쪽 트랜잭션 전체가 실패함. 단독 실행은 되돌리고 정상 종료 */
        IF V_IN_TRAN THEN
            RAISE;
        END IF;

        ROLLBACK;
END PR_SSP_PLN_FP_SHIP_TARGET_WA;
PROCEDURE PR_SSP_XIF_IWMS_STOCK_EE_R
/*
 * Program ID   : [PR_SSP_XIF_IWMS_STOCK_EE_R]
 * Description  : IWMS 재고 정보 I/F 수신 반영(Every 1 Hour)
 * OutTable     : XIF_IWMS_STOCK_EE_R_SN --> SSP_DNM_IWMS_STOCK_EE
 *                (XIF_IWMS_STOCK_EE_R_SN = SCM_MGR 시노님 -> 실테이블 INF_MGR.XIF_IWMS_STOCK_EE_R)
 * Execute      :
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2019.05.11   LJH         Initial Release [PJ20199555]공급 대응력 향상을 위한 자재재공 수급 점검 체계 개선
 * 2021.03.03   KBK         데이터 수신 체크 로직 추가
 * 2024.06.10   jilee       SSP_DNM_IWMS_STOCK_EE data  삭제 (3개월  이전 데이터 삭제)
 * 2026.07.06   ZIONEX      [PJ202650304] NextSCM Migration
 *===================================================================================================
 */
IS
    /* LOG 용 변수 설정 */
    V_BATCH_USER    VARCHAR2(150 CHAR) := 'scp_batch';
    /* V_BATCH_USER := P_USER_ID */
    V_PROGRAM_NAME  VARCHAR2(150 CHAR) := 'PR_SSP_XIF_IWMS_STOCK_EE_R';
    V_LOG_TYPE      VARCHAR2(30 CHAR);   /* START/END/ERROR/... */
    N_LOG_COUNT     NUMBER             := 0;
    V_LOG_MESSAGE   VARCHAR2(1000 CHAR);
    V_DESCRIPTION   VARCHAR2(500 CHAR);       /* ▶ 상세설명 */
    V_TABLE_ID      VARCHAR2(150 CHAR) := 'SSP_DNM_IWMS_STOCK_EE'; /* ▶ 테이블 필수 */
    D_EVENT_DATE    DATE;

    /* 임시 실행시간 확인용 */
    V_START_TIME    DATE               := SYSDATE;
    V_EXEC_TIME     VARCHAR2(10 CHAR)  := '';   /* '[00:00]'; */

    /* V_MASTER_IF_SEQ VARCHAR2(4000 CHAR) := ''; */
    V_COUNT         NUMBER             := 0;
    V_CNT           NUMBER             := 0;
    V_IDX           NUMBER             := 0;

    /* COMPANY 별 I/F 건수와 전송 대상 건수 체크 : 2021.02,04 */
    CURSOR CUR_IWMS_STOCK IS
        SELECT SUM(A.CHECK_CNT) AS STOCK_CNT
             , A.COMPANY_ID
             , A.GROUP_SEQ
          FROM (
                SELECT CASE WHEN B.IF_CNT = 0 THEN 0
                            WHEN B.IF_CNT IS NULL THEN 1
                            ELSE CASE WHEN A.IF_CNT <> B.IF_CNT THEN 1
                                      ELSE 0
                                 END
                       END AS CHECK_CNT
                     , A.COMPANY_ID
                     , A.COMPANY_ID || SUBSTR(A.GROUP_SEQ, 1, 8) AS GROUP_SEQ
                  FROM (
                        SELECT A.ATTRIBUTE5 AS COMPANY_ID
                             /* , A.ATTRIBUTE7  AS GROUP_SEQ */
                             , TO_CHAR(SYSDATE, 'YYYYMMDD') AS GROUP_SEQ
                             , COUNT(*) AS IF_CNT
                          FROM XIF_IWMS_STOCK_EE_R_SN A
                         WHERE 1 = 1
                           AND NVL(A.PROC_FLAG,'N') = 'N'
                           AND A.IF_SEQ LIKE '%' || TO_CHAR(SYSDATE, 'YYMMDD') || '%'
                           AND TO_CHAR(A.IF_RCV_DATE, 'YYYYMMDD') = TO_CHAR(SYSDATE, 'YYYYMMDD')
                         GROUP BY A.ATTRIBUTE5
                               /* , A.ATTRIBUTE7 */
                       ) A
                     , (
                        SELECT A.COMPANY_ID
                             , A.GROUP_SEQ
                             , SUM(IF_CNT) AS IF_CNT
                          FROM (
                                SELECT A.ATTRIBUTE5 AS COMPANY_ID
                                     /* , A.ATTRIBUTE7  AS GROUP_SEQ */
                                     , TO_CHAR(SYSDATE, 'YYYYMMDD') AS GROUP_SEQ
                                     , TO_NUMBER(A.ATTRIBUTE6) AS IF_CNT
                                  FROM XIF_IWMS_STOCK_EE_R_SN A
                                 WHERE 1 = 1
                                   AND NVL(A.PROC_FLAG,'N') = 'N'
                                   AND A.IF_SEQ LIKE '%' || TO_CHAR(SYSDATE, 'YYMMDD') || '%'
                                   AND TO_CHAR(A.IF_RCV_DATE, 'YYYYMMDD') = TO_CHAR(SYSDATE, 'YYYYMMDD')
                                 GROUP BY A.ATTRIBUTE5
                                        , A.ATTRIBUTE6
                                        /* , A.ATTRIBUTE7 */
                               ) A
                         WHERE 1 = 1
                         GROUP BY A.COMPANY_ID
                                , A.GROUP_SEQ
                       ) B
                 WHERE 1 = 1
                   AND A.COMPANY_ID = B.COMPANY_ID(+)
                   AND A.GROUP_SEQ  = B.GROUP_SEQ(+)
               ) A
         WHERE 1 = 1
         GROUP BY A.COMPANY_ID
                , A.GROUP_SEQ;

    /* COMPANY별 미처리 IF_SEQ 목록 (As-Is CUR_IWMS_R) */
    CURSOR CUR_IWMS_R (P_COMPANY_ID VARCHAR2) IS
        SELECT IF_SEQ
          FROM XIF_IWMS_STOCK_EE_R_SN
         WHERE NVL(PROC_FLAG,'N') = 'N'
           AND ATTRIBUTE5 = P_COMPANY_ID
           AND ATTRIBUTE6 <> '0'
         ORDER BY IF_SEQ;
BEGIN
    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' SSP_DNM_IWMS_STOCK_EE INSERT LOGIC';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

    BEGIN
        V_IDX := 0;

        FOR REC IN CUR_IWMS_STOCK
        LOOP
            /* COMPANY별 수행여부 체크 */
            SELECT COUNT(*)
              INTO V_COUNT
              FROM SCM_ADM_LOOKUP_MASTER_DETAIL A
             WHERE 1 = 1
               AND A.LOOKUP_TYPE = 'IF_STOCK_CHECK'
               AND A.SEGMENT1 = 'PLAN_EE'
               AND A.SEGMENT2 = 'IWMS'
               AND A.SEGMENT3 = 'EE'
               AND A.SEGMENT4 = REC.COMPANY_ID
               AND A.SEGMENT5 = TO_CHAR(SYSDATE, 'YYYYMMDD')
               AND A.ATTRIBUTE1 = 'Y';

            IF REC.STOCK_CNT = 0 AND V_COUNT = 0 THEN
                UPDATE SCM_ADM_LOOKUP_MASTER_DETAIL
                   SET SEGMENT5 = TO_CHAR(SYSDATE, 'YYYYMMDD')
                     , ATTRIBUTE1 = 'N'
                 WHERE 1 = 1
                   AND LOOKUP_TYPE = 'IF_STOCK_CHECK'
                   AND SEGMENT1 = 'PLAN_EE'
                   AND SEGMENT2 = 'IWMS'
                   AND SEGMENT3 = 'EE'
                   AND SEGMENT4 = REC.COMPANY_ID
                   /* AND    SEGMENT5 = TO_CHAR(SYSDATE, 'YYYYMMDD') */
                   /* AND    ATTRIBUTE1 = 'N' */
                ;

                FOR R2 IN CUR_IWMS_R (REC.COMPANY_ID)
                LOOP
                    /* 인터페이스 테이블 처리 ROW UPDATE */
                    UPDATE XIF_IWMS_STOCK_EE_R_SN
                       SET PROC_FLAG = 'P'
                     WHERE NVL(PROC_FLAG,'N') = 'N'
                       AND IF_SEQ = R2.IF_SEQ
                       AND ATTRIBUTE5 = REC.COMPANY_ID;

                    MERGE INTO SSP_DNM_IWMS_STOCK_EE M
                    USING (
                           SELECT S.DIVISION_ID        AS DIVISION_ID
                                , S.COMPANY_ID         AS COMPANY_ID
                                , S.SCM_SITE_ID        AS FROM_SITE
                                , TO_CHAR(TO_DATE(X.ATTRIBUTE8, 'YYYYMMDD') + 1, 'YYYYMMDD') AS YYYYMMDD
                                , X.ITEM_ID            AS ITEM_ID
                                , X.PALLET_ID          AS PALLET_ID
                                , X.LOT_ID             AS LOT_ID
                                , X.PLANT_ID           AS PLANT_ID
                                , X.GOOD_RECEIVE_DATE  AS GOOD_RECEIVE_DATE
                                , X.STOCK_QTY          AS STOCK_QTY
                                , X.EXPIRATION_DATE    AS EXPIRATION_DATE
                                , X.ELECTRODE_VERSION  AS ELECTRODE_VERSION
                                , X.HOLD               AS HOLD
                                , X.HOLD_DATE          AS HOLD_DATE
                                , X.STORAGE            AS STORAGE
                                , X.ERP_SLOC_ID        AS ERP_SLOC_ID
                                , X.STOCK_TYPE         AS STOCK_TYPE
                                , X.BL_NO              AS BL_NO
                                , X.PO_NO              AS PO_NO
                                , X.PACKING_STATUS     AS PACKING_STATUS
                                , X.IF_ID              AS CREATED_BY
                                , X.CREATION_DATE      AS CREATION_DATE
                                , X.IF_ID              AS LAST_UPDATED_BY
                                , X.IF_RCV_DATE        AS LAST_UPDATE_DATE
                                , X.ATTRIBUTE1         AS ATTRIBUTE1
                                , X.ATTRIBUTE2         AS ATTRIBUTE2
                                , X.ATTRIBUTE3         AS ATTRIBUTE3
                                , X.ATTRIBUTE4         AS ATTRIBUTE4
                                , X.ATTRIBUTE5         AS ATTRIBUTE5
                                , X.ATTRIBUTE6         AS ATTRIBUTE6
                                , X.ATTRIBUTE7         AS ATTRIBUTE7
                                , X.ATTRIBUTE8         AS ATTRIBUTE8
                                , X.ATTRIBUTE9         AS ATTRIBUTE9
                                , X.ATTRIBUTE10        AS ATTRIBUTE10
                             FROM XIF_IWMS_STOCK_EE_R_SN X
                                , SCM_MST_SITE S
                            WHERE S.PLANT_ID = X.PLANT_ID
                              AND S.SITE_TYPE = 'PLANT'
                              AND S.OPERATION_GROUP = 'A'
                              AND S.OSP_YN = 'N'
                              AND NVL(X.PROC_FLAG,'N') = 'P'
                              AND X.IF_SEQ = R2.IF_SEQ
                          ) F
                       ON ( F.DIVISION_ID   = M.DIVISION_ID
                       AND  F.COMPANY_ID    = M.COMPANY_ID
                       AND  F.FROM_SITE     = M.FROM_SITE
                       AND  F.YYYYMMDD      = M.YYYYMMDD
                       AND  F.PLANT_ID      = M.PLANT_ID
                       AND  F.LOT_ID        = M.LOT_ID
                       AND  F.ITEM_ID       = M.ITEM_ID )
                    WHEN MATCHED THEN
                    UPDATE
                       SET M.GOOD_RECEIVE_DATE = F.GOOD_RECEIVE_DATE
                         , M.STOCK_QTY         = F.STOCK_QTY
                         , M.EXPIRATION_DATE   = F.EXPIRATION_DATE
                         , M.ELECTRODE_VERSION = F.ELECTRODE_VERSION
                         , M.HOLD              = F.HOLD
                         , M.HOLD_DATE         = F.HOLD_DATE
                         , M.STORAGE           = F.STORAGE
                         , M.ERP_SLOC_ID       = F.ERP_SLOC_ID
                         , M.STOCK_TYPE        = F.STOCK_TYPE
                         , M.BL_NO             = F.BL_NO
                         , M.PO_NO             = F.PO_NO
                         , M.PACKING_STATUS    = F.PACKING_STATUS
                         , M.CREATED_BY        = F.CREATED_BY
                         , M.CREATION_DATE     = F.CREATION_DATE
                         , M.LAST_UPDATED_BY   = F.LAST_UPDATED_BY
                         , M.LAST_UPDATE_DATE  = F.LAST_UPDATE_DATE
                         , M.ATTRIBUTE1        = F.ATTRIBUTE1
                         , M.ATTRIBUTE2        = F.ATTRIBUTE2
                         , M.ATTRIBUTE3        = F.ATTRIBUTE3
                         , M.ATTRIBUTE4        = F.ATTRIBUTE4
                         , M.ATTRIBUTE5        = F.ATTRIBUTE5
                         , M.ATTRIBUTE6        = F.ATTRIBUTE6
                         , M.ATTRIBUTE7        = F.ATTRIBUTE7
                         , M.ATTRIBUTE8        = F.ATTRIBUTE8
                         , M.ATTRIBUTE9        = F.ATTRIBUTE9
                         , M.ATTRIBUTE10       = F.ATTRIBUTE10
                    WHEN NOT MATCHED THEN
                    INSERT ( DIVISION_ID
                           , COMPANY_ID
                           , FROM_SITE
                           , YYYYMMDD
                           , ITEM_ID
                           , PALLET_ID
                           , LOT_ID
                           , PLANT_ID
                           , GOOD_RECEIVE_DATE
                           , STOCK_QTY
                           , EXPIRATION_DATE
                           , ELECTRODE_VERSION
                           , HOLD
                           , HOLD_DATE
                           , STORAGE
                           , ERP_SLOC_ID
                           , STOCK_TYPE
                           , BL_NO
                           , PO_NO
                           , PACKING_STATUS
                           , CREATED_BY
                           , CREATION_DATE
                           , LAST_UPDATED_BY
                           , LAST_UPDATE_DATE
                           , ATTRIBUTE1
                           , ATTRIBUTE2
                           , ATTRIBUTE3
                           , ATTRIBUTE4
                           , ATTRIBUTE5
                           , ATTRIBUTE6
                           , ATTRIBUTE7
                           , ATTRIBUTE8
                           , ATTRIBUTE9
                           , ATTRIBUTE10 )
                    VALUES ( F.DIVISION_ID
                           , F.COMPANY_ID
                           , F.FROM_SITE
                           , F.YYYYMMDD
                           , F.ITEM_ID
                           , F.PALLET_ID
                           , F.LOT_ID
                           , F.PLANT_ID
                           , F.GOOD_RECEIVE_DATE
                           , F.STOCK_QTY
                           , F.EXPIRATION_DATE
                           , F.ELECTRODE_VERSION
                           , F.HOLD
                           , F.HOLD_DATE
                           , F.STORAGE
                           , F.ERP_SLOC_ID
                           , F.STOCK_TYPE
                           , F.BL_NO
                           , F.PO_NO
                           , F.PACKING_STATUS
                           , F.CREATED_BY
                           , F.CREATION_DATE
                           , F.LAST_UPDATED_BY
                           , F.LAST_UPDATE_DATE
                           , F.ATTRIBUTE1
                           , F.ATTRIBUTE2
                           , F.ATTRIBUTE3
                           , F.ATTRIBUTE4
                           , F.ATTRIBUTE5
                           , F.ATTRIBUTE6
                           , F.ATTRIBUTE7
                           , F.ATTRIBUTE8
                           , F.ATTRIBUTE9
                           , F.ATTRIBUTE10 );
                END LOOP;

                /* 인터페이스 테이블 처리 완료 UPDATE */
                UPDATE XIF_IWMS_STOCK_EE_R_SN
                   SET PROC_FLAG = 'Y'
                     , PROC_DATE = SYSDATE
                     , PROC_MSG  = 'S'
                 WHERE NVL(PROC_FLAG,'N') = 'P'
                   /* AND    IF_SEQ = R2.IF_SEQ */
                   AND ATTRIBUTE5 = REC.COMPANY_ID;

                UPDATE SCM_ADM_LOOKUP_MASTER_DETAIL
                   SET SEGMENT5 = TO_CHAR(SYSDATE, 'YYYYMMDD')
                     , ATTRIBUTE1 = 'Y'
                     , LAST_UPDATED_BY = V_BATCH_USER
                     , LAST_UPDATE_DATE = SYSDATE
                 WHERE 1 = 1
                   AND LOOKUP_TYPE = 'IF_STOCK_CHECK'
                   AND SEGMENT1 = 'PLAN_EE'
                   AND SEGMENT2 = 'IWMS'
                   AND SEGMENT3 = 'EE'
                   AND SEGMENT4 = REC.COMPANY_ID
                   /* AND    SEGMENT5 = TO_CHAR(SYSDATE, 'YYYYMMDD') */
                   AND ATTRIBUTE1 = 'N';
            END IF;
        END LOOP;

        /* IF data  삭제 (3일 이전 데이터 삭제) */
        DELETE
          FROM XIF_IWMS_STOCK_EE_R_SN
         WHERE IF_RCV_DATE < SYSDATE - 100;

        /* data  삭제 (3개월  이전 데이터 삭제) */
        DELETE
          FROM SSP_DNM_IWMS_STOCK_EE
         WHERE YYYYMMDD < TO_CHAR(ADD_MONTHS(SYSDATE, -3), 'YYYYMMDD');

        /*---------------------------------------------------------*/
        /* 실행 Logic END */
        /*---------------------------------------------------------*/
        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
            COMMIT;
        END IF;

        /* TXN LOG */
        V_LOG_TYPE    := 'TXN';    /* ▶ 로그타입 */
        N_LOG_COUNT   := 1;
        V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
        V_DESCRIPTION := 'Process Complete...' || ':' || TO_CHAR(D_EVENT_DATE, 'YYYYMMDD');
        D_EVENT_DATE  := SYSDATE;
        PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

    EXCEPTION
        WHEN OTHERS THEN

            IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
                ROLLBACK;
            END IF;


            /* ERROR LOG */
            V_LOG_TYPE    := 'ERROR';
            V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);
            V_DESCRIPTION := V_PROGRAM_NAME || 'ERROR_LINE : ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
            D_EVENT_DATE  := SYSDATE;
            PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);
            RETURN;
    END;

    /* 임시 운영반영시에 주석처리 할것. */

    V_EXEC_TIME := CASE WHEN LENGTH(TO_CHAR(TRUNC(ROUND((SYSDATE - V_START_TIME) * 86400) / 60))) > 2 THEN NULL
                        ELSE LPAD(TO_CHAR(TRUNC(ROUND((SYSDATE - V_START_TIME) * 86400) / 60)), 2, '0')
                            || ':' ||
                            LPAD(TO_CHAR(MOD(ROUND((SYSDATE - V_START_TIME) * 86400), 60)), 2, '0')
                   END;

    /* 종료 LOG */
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := '[' || V_PROGRAM_NAME || '][' || V_EXEC_TIME || ']';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);


END;
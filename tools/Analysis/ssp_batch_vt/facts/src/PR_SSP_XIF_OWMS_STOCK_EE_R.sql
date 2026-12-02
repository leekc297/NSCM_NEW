PROCEDURE PR_SSP_XIF_OWMS_STOCK_EE_R
/*
 * Program ID   : [PR_SSP_XIF_OWMS_STOCK_EE_R]
 * Description  : OWMS 재고 정보 I/F 수신 반영(Every 1 Hour)
 * OutTable     : XIF_OWMS_STOCK_R_SN --> SSP_DNM_OWMS_STOCK
 * Execute      :
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2019.05.13   LJH            Initial Release [PJ20199555]공급 대응력 향상을 위한 자재재공 수급 점검 체계 개선
 * 2019.07.21   LJH            ATTRIBUTE1(생산 대 LOT)를 LOT_ID로 반영
 * 2021.03.03   KBK            데이터 수신 체크 로직 추가
 * 2022.04.01   SSP Pjt.       JV DIVISION_ID 적용
 * 2026.07.06   ZIONEX         [PJ202650304] NextSCM Migration
 *                              ISNULL(X.ATTRIBUTE1,'') AS LOT_ID -> NVL(...,' '): 대상 SSP_DNM_OWMS_STOCK_EE.LOT_ID 는
 * 2026.11.03   ZIONEX         [PJ202650304] 빈 LOT_ID 를 데이터 이관 표준 빈 값 기호 '/' 로 맞춤 (NVL(ATTRIBUTE1,' ') → NVL(ATTRIBUTE1,'/'), 값·GROUP BY 2곳)
 */
IS
    /* LOG 용 변수 설정 */
    V_BATCH_USER    VARCHAR2(150 CHAR)  := 'scp_batch';
    V_PROGRAM_NAME  VARCHAR2(150 CHAR)  := 'PR_SSP_XIF_OWMS_STOCK_EE_R';
    V_LOG_TYPE      VARCHAR2(30 CHAR);                                        /* START/END/ERROR/... */
    N_LOG_COUNT     NUMBER              := 0;
    V_LOG_MESSAGE   VARCHAR2(1000 CHAR);
    V_DESCRIPTION   VARCHAR2(500 CHAR);                                       /* ▶ 상세설명 */
    V_TABLE_ID      VARCHAR2(150 CHAR)  := 'SSP_DNM_OWMS_STOCK_EE';           /* ▶ 테이블 필수 */
    D_EVENT_DATE    DATE;
    /* 임시 실행시간 확인용 */
    V_START_TIME    DATE                := SYSDATE;
    V_EXEC_TIME     VARCHAR2(10 CHAR)   := '';   /* '[00:00]' */
    N_ELAPSED_SEC   NUMBER              := 0;
    V_COUNT         NUMBER              := 0;
    V_CNT           NUMBER              := 0;
    V_IDX           NUMBER              := 0;
BEGIN
    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' SSP_DNM_OWMS_STOCK_EE INSERT LOGIC';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

    BEGIN
        /* COMPANY 별 I/F 건수와 전송 대상 건수 체크 : 2021.02,04 */
        FOR REC IN (
             SELECT SUM(A.CHECK_CNT)                          AS STOCK_CNT
                  , A.COMPANY_ID                              AS COMPANY_ID
                  , A.GROUP_SEQ                               AS GROUP_SEQ
               FROM (
                    SELECT CASE WHEN B.IF_CNT = 0    THEN 0
                                WHEN B.IF_CNT IS NULL THEN 1
                           ELSE
                                CASE WHEN A.IF_CNT <> B.IF_CNT THEN 1
                                ELSE 0 END
                           END                                          AS CHECK_CNT
                         , A.COMPANY_ID                                 AS COMPANY_ID
                         , A.COMPANY_ID || SUBSTR(A.GROUP_SEQ, 1, 8)    AS GROUP_SEQ
                      FROM (
                           SELECT A.ATTRIBUTE5                          AS COMPANY_ID
                                , TO_CHAR(SYSDATE, 'YYYYMMDD')          AS GROUP_SEQ
                                , COUNT(*)                              AS IF_CNT
                             FROM XIF_OWMS_STOCK_EE_R_SN A
                            WHERE 1 = 1
                              AND NVL(A.PROC_FLAG, 'N') = 'N'
                              AND A.IF_SEQ LIKE '%' || TO_CHAR(SYSDATE, 'YYMMDD') || '%'
                              AND TO_CHAR(A.IF_RCV_DATE, 'YYYYMMDD') = TO_CHAR(SYSDATE, 'YYYYMMDD')
                            GROUP BY
                                  A.ATTRIBUTE5
                           ) A
                         , (
                           SELECT A.COMPANY_ID, A.GROUP_SEQ, SUM(IF_CNT) AS IF_CNT
                             FROM (
                                  SELECT A.ATTRIBUTE5                    AS COMPANY_ID
                                       , TO_CHAR(SYSDATE, 'YYYYMMDD')    AS GROUP_SEQ
                                       , TO_NUMBER(A.ATTRIBUTE6)         AS IF_CNT
                                    FROM XIF_OWMS_STOCK_EE_R_SN A
                                   WHERE 1 = 1
                                     AND NVL(A.PROC_FLAG, 'N') = 'N'
                                     AND A.IF_SEQ LIKE '%' || TO_CHAR(SYSDATE, 'YYMMDD') || '%'
                                     AND TO_CHAR(A.IF_RCV_DATE, 'YYYYMMDD') = TO_CHAR(SYSDATE, 'YYYYMMDD')
                                   GROUP BY
                                         A.ATTRIBUTE5
                                       , A.ATTRIBUTE6
                                  ) A
                              WHERE 1 = 1
                              GROUP BY
                                    A.COMPANY_ID
                                  , A.GROUP_SEQ
                           ) B
                     WHERE 1 = 1
                       AND A.COMPANY_ID = B.COMPANY_ID(+)
                       AND A.GROUP_SEQ  = B.GROUP_SEQ(+)
                   ) A
              WHERE 1 = 1
              GROUP BY
                    A.COMPANY_ID
                  , A.GROUP_SEQ
        ) LOOP

            /* COMPANY별 수행여부 체크 */
            SELECT COUNT(*)
              INTO V_COUNT
              FROM SCM_ADM_LOOKUP_MASTER_DETAIL A
             WHERE 1 = 1
               AND A.LOOKUP_TYPE = 'IF_STOCK_CHECK'
               AND A.SEGMENT1    = 'PLAN_EE'
               AND A.SEGMENT2    = 'OWMS'
               AND A.SEGMENT3    = 'EE'
               AND A.SEGMENT4    = REC.COMPANY_ID
               AND A.SEGMENT5    = TO_CHAR(SYSDATE, 'YYYYMMDD')
               AND A.ATTRIBUTE1  = 'Y';

            IF REC.STOCK_CNT = 0 AND V_COUNT = 0 THEN

                UPDATE SCM_ADM_LOOKUP_MASTER_DETAIL
                   SET SEGMENT5    = TO_CHAR(SYSDATE, 'YYYYMMDD')
                     , ATTRIBUTE1  = 'N'
                 WHERE 1 = 1
                   AND LOOKUP_TYPE = 'IF_STOCK_CHECK'
                   AND SEGMENT1    = 'PLAN_EE'
                   AND SEGMENT2    = 'OWMS'
                   AND SEGMENT3    = 'EE'
                   AND SEGMENT4    = REC.COMPANY_ID;

                DELETE FROM GT_TMP_XIF_OWMS_STOCK_EE_R;

                INSERT INTO GT_TMP_XIF_OWMS_STOCK_EE_R
                           ( IF_SEQ
                           , IF_TYPE
                           , IF_ID
                           , IF_RCV_DATE
                           , PROC_FLAG
                           , PROC_DATE
                           , PROC_MSG
                           , ITEM_ID
                           , PALLET_ID
                           , STOCK_QTY
                           , STOCK_QTY_M
                           , AVAILABLE_QTY
                           , NON_QC_QTY
                           , ALLOCATION_QTY
                           , BLOCK_QTY
                           , HOLD_DATE
                           , PACKING_QTY
                           , MOVING_QTY
                           , RCVLOC_QTY
                           , EXPIRATION_QTY
                           , LONG_QTY
                           , PROD_GROUP
                           , LOT_ID
                           , PLANT_ID
                           , GRADE
                           , PACKING_STATUS
                           , PACKING_STATUS_ELEC
                           , STOCK_STATUS
                           , STORAGE_ID
                           , CUSTOMER_CODE
                           , CUSTOMER_NAME
                           , LOT_DATE
                           , LANE
                           , EXPIRATION_DATE
                           , ELECTRODE_VERSION
                           , SOC
                           , CAPACITY_GRADE
                           , CREATION_DATE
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
                     SELECT IF_SEQ
                          , IF_TYPE
                          , IF_ID
                          , IF_RCV_DATE
                          , PROC_FLAG
                          , PROC_DATE
                          , PROC_MSG
                          , ITEM_ID
                          , PALLET_ID
                          , STOCK_QTY
                          , STOCK_QTY_M
                          , AVAILABLE_QTY
                          , NON_QC_QTY
                          , ALLOCATION_QTY
                          , BLOCK_QTY
                          , HOLD_DATE
                          , PACKING_QTY
                          , MOVING_QTY
                          , RCVLOC_QTY
                          , EXPIRATION_QTY
                          , LONG_QTY
                          , FN_GET_SSP_JV_DIVISION_ID(PROD_GROUP, PLANT_ID)  AS PROD_GROUP
                          , LOT_ID
                          , PLANT_ID
                          , GRADE
                          , PACKING_STATUS
                          , PACKING_STATUS_ELEC
                          , STOCK_STATUS
                          , STORAGE_ID
                          , CUSTOMER_CODE
                          , CUSTOMER_NAME
                          , LOT_DATE
                          , LANE
                          , EXPIRATION_DATE
                          , ELECTRODE_VERSION
                          , SOC
                          , CAPACITY_GRADE
                          , CREATION_DATE
                          , ATTRIBUTE1
                          , ATTRIBUTE2
                          , ATTRIBUTE3
                          , ATTRIBUTE4
                          , ATTRIBUTE5
                          , ATTRIBUTE6
                          , ATTRIBUTE7
                          , ATTRIBUTE8
                          , ATTRIBUTE9
                          , ATTRIBUTE10
                       FROM XIF_OWMS_STOCK_EE_R_SN
                      WHERE NVL(PROC_FLAG, 'N') = 'N'
                        AND ATTRIBUTE5          = REC.COMPANY_ID
                        /* AND ATTRIBUTE6 <> '0' */
                      ORDER BY
                            IF_SEQ;


                MERGE INTO SSP_DNM_OWMS_STOCK_EE M
                USING (
                      SELECT S.DIVISION_ID                                              AS DIVISION_ID
                           , S.COMPANY_ID                                               AS COMPANY_ID
                           , S.SCM_SITE_ID                                              AS FROM_SITE
                           , TO_CHAR(TO_DATE(X.ATTRIBUTE8, 'YYYYMMDD') + 1, 'YYYYMMDD') AS YYYYMMDD
                           , X.ITEM_ID                                                  AS ITEM_ID
                           , X.PALLET_ID                                                AS PALLET_ID
                           , SUM(X.STOCK_QTY)                                           AS STOCK_QTY           /* STOCK_QTY 는 PALLET_ID기준의 수량임 */
                           , SUM(X.STOCK_QTY_M)                                         AS STOCK_QTY_M
                           , SUM(X.AVAILABLE_QTY)                                       AS AVAILABLE_QTY
                           , SUM(X.NON_QC_QTY)                                          AS NON_QC_QTY
                           , SUM(X.ALLOCATION_QTY)                                      AS ALLOCATION_QTY
                           , SUM(X.BLOCK_QTY)                                           AS BLOCK_QTY
                           , MAX(X.HOLD_DATE)                                           AS HOLD_DATE
                           , SUM(X.PACKING_QTY)                                         AS PACKING_QTY
                           , SUM(X.MOVING_QTY)                                          AS MOVING_QTY
                           , SUM(X.RCVLOC_QTY)                                          AS RCVLOC_QTY
                           , SUM(X.EXPIRATION_QTY)                                      AS EXPIRATION_QTY
                           , SUM(X.LONG_QTY)                                            AS LONG_QTY
                           , MAX(X.PROD_GROUP)                                          AS PROD_GROUP
                /*         , NVL(X.LOT_ID,'')      AS LOT_ID         --ATTRIBUTE1(생산 대 LOT)를 LOT_ID로 반영 */
                           , NVL(X.ATTRIBUTE1, '/')                                     AS LOT_ID
                           , MAX(X.PLANT_ID)                                            AS PLANT_ID
                           , MAX(X.GRADE)                                               AS GRADE
                           , MAX(X.PACKING_STATUS)                                      AS PACKING_STATUS
                           , MAX(X.PACKING_STATUS_ELEC)                                 AS PACKING_STATUS_ELEC
                           , MAX(X.STOCK_STATUS)                                        AS STOCK_STATUS
                           , MAX(X.STORAGE_ID)                                          AS STORAGE_ID
                           , MAX(X.CUSTOMER_CODE)                                       AS CUSTOMER_CODE
                           , MAX(X.CUSTOMER_NAME)                                       AS CUSTOMER_NAME
                           , MAX(X.LOT_DATE)                                            AS LOT_DATE
                           , MAX(X.LANE)                                                AS LANE
                           , MAX(X.EXPIRATION_DATE)                                     AS EXPIRATION_DATE
                           , MAX(X.ELECTRODE_VERSION)                                   AS ELECTRODE_VERSION
                           , MAX(X.SOC)                                                 AS SOC
                           , MAX(X.CAPACITY_GRADE)                                      AS CAPACITY_GRADE
                           , MAX(X.IF_ID)                                               AS CREATED_BY
                           , MAX(X.CREATION_DATE)                                       AS CREATION_DATE
                           , MAX(X.IF_ID)                                               AS LAST_UPDATED_BY
                           , SYSDATE                                                    AS LAST_UPDATE_DATE
                           , MAX(X.ATTRIBUTE1)                                          AS ATTRIBUTE1   /* 생산 대 LOT (9자리) */
                           , MAX(X.ATTRIBUTE2)                                          AS ATTRIBUTE2
                           , MAX(X.ATTRIBUTE3)                                          AS ATTRIBUTE3
                           , MAX(X.ATTRIBUTE4)                                          AS ATTRIBUTE4
                           , MAX(X.ATTRIBUTE5)                                          AS ATTRIBUTE5
                           , MAX(X.ATTRIBUTE6)                                          AS ATTRIBUTE6
                           , MAX(X.ATTRIBUTE7)                                          AS ATTRIBUTE7
                           , MAX(X.ATTRIBUTE8)                                          AS ATTRIBUTE8
                           , MAX(X.ATTRIBUTE9)                                          AS ATTRIBUTE9
                           , MAX(X.ATTRIBUTE10)                                         AS ATTRIBUTE10
                        FROM GT_TMP_XIF_OWMS_STOCK_EE_R X
                           , SCM_ADM_LOOKUP_MASTER_DETAIL L
                           , SCM_MST_SITE S
                       WHERE L.LOOKUP_TYPE = 'ELECTRODE_OWMS_PLANT_MAPPING'
                         AND L.SEGMENT1    = X.PROD_GROUP   /* OWMS DIVISION */
                         AND L.SEGMENT2    = X.PLANT_ID     /* OWMS PLANT_ID */
                         AND S.SITE_TYPE   = 'PLANT'
                         AND S.SCM_SITE_ID = L.SEGMENT3     /* 전극 SCM_SITE_ID */
                         AND 1 = 1
                         AND X.ATTRIBUTE6 <> '0'
                       GROUP BY
                             S.DIVISION_ID
                           , S.COMPANY_ID
                           , S.SCM_SITE_ID
                           , X.ATTRIBUTE8
                           , X.ITEM_ID
                           , X.PALLET_ID
                           , NVL(X.ATTRIBUTE1, '/')
                      ) F
                   ON (    F.DIVISION_ID = M.DIVISION_ID
                       AND F.COMPANY_ID  = M.COMPANY_ID
                       AND F.FROM_SITE   = M.FROM_SITE
                       AND F.YYYYMMDD    = M.YYYYMMDD
                       AND F.ITEM_ID     = M.ITEM_ID
                       AND F.PALLET_ID   = M.PALLET_ID
                       AND F.LOT_ID      = M.LOT_ID )
                WHEN MATCHED THEN
                UPDATE
                   SET M.STOCK_QTY           = F.STOCK_QTY
                     , M.STOCK_QTY_M         = F.STOCK_QTY_M
                     , M.AVAILABLE_QTY       = F.AVAILABLE_QTY
                     , M.NON_QC_QTY          = F.NON_QC_QTY
                     , M.ALLOCATION_QTY      = F.ALLOCATION_QTY
                     , M.BLOCK_QTY           = F.BLOCK_QTY
                     , M.HOLD_DATE           = F.HOLD_DATE
                     , M.PACKING_QTY         = F.PACKING_QTY
                     , M.MOVING_QTY          = F.MOVING_QTY
                     , M.RCVLOC_QTY          = F.RCVLOC_QTY
                     , M.EXPIRATION_QTY      = F.EXPIRATION_QTY
                     , M.LONG_QTY            = F.LONG_QTY
                     , M.PROD_GROUP          = F.PROD_GROUP

                     , M.PLANT_ID            = F.PLANT_ID
                     , M.GRADE               = F.GRADE
                     , M.PACKING_STATUS      = F.PACKING_STATUS
                     , M.PACKING_STATUS_ELEC = F.PACKING_STATUS_ELEC
                     , M.STOCK_STATUS        = F.STOCK_STATUS
                     , M.STORAGE_ID          = F.STORAGE_ID
                     , M.CUSTOMER_CODE       = F.CUSTOMER_CODE
                     , M.CUSTOMER_NAME       = F.CUSTOMER_NAME
                     , M.LOT_DATE            = F.LOT_DATE
                     , M.LANE                = F.LANE
                     , M.EXPIRATION_DATE     = F.EXPIRATION_DATE
                     , M.ELECTRODE_VERSION   = F.ELECTRODE_VERSION
                     , M.SOC                 = F.SOC
                     , M.CAPACITY_GRADE      = F.CAPACITY_GRADE
                     , M.CREATED_BY          = F.CREATED_BY
                     , M.CREATION_DATE       = F.CREATION_DATE
                     , M.LAST_UPDATED_BY     = F.LAST_UPDATED_BY
                     , M.LAST_UPDATE_DATE    = F.LAST_UPDATE_DATE
                     , M.ATTRIBUTE1          = F.ATTRIBUTE1
                     , M.ATTRIBUTE2          = F.ATTRIBUTE2
                     , M.ATTRIBUTE3          = F.ATTRIBUTE3
                     , M.ATTRIBUTE4          = F.ATTRIBUTE4
                     , M.ATTRIBUTE5          = F.ATTRIBUTE5
                     , M.ATTRIBUTE6          = F.ATTRIBUTE6
                     , M.ATTRIBUTE7          = F.ATTRIBUTE7
                     , M.ATTRIBUTE8          = F.ATTRIBUTE8
                     , M.ATTRIBUTE9          = F.ATTRIBUTE9
                     , M.ATTRIBUTE10         = F.ATTRIBUTE10
                WHEN NOT MATCHED THEN
                INSERT (
                       DIVISION_ID
                     , COMPANY_ID
                     , FROM_SITE
                     , YYYYMMDD
                     , ITEM_ID
                     , PALLET_ID
                     , STOCK_QTY
                     , STOCK_QTY_M
                     , AVAILABLE_QTY
                     , NON_QC_QTY
                     , ALLOCATION_QTY
                     , BLOCK_QTY
                     , HOLD_DATE
                     , PACKING_QTY
                     , MOVING_QTY
                     , RCVLOC_QTY
                     , EXPIRATION_QTY
                     , LONG_QTY
                     , PROD_GROUP
                     , LOT_ID
                     , PLANT_ID
                     , GRADE
                     , PACKING_STATUS
                     , PACKING_STATUS_ELEC
                     , STOCK_STATUS
                     , STORAGE_ID
                     , CUSTOMER_CODE
                     , CUSTOMER_NAME
                     , LOT_DATE
                     , LANE
                     , EXPIRATION_DATE
                     , ELECTRODE_VERSION
                     , SOC
                     , CAPACITY_GRADE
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
                     , ATTRIBUTE10
                       )
                VALUES (
                       F.DIVISION_ID
                     , F.COMPANY_ID
                     , F.FROM_SITE
                     , F.YYYYMMDD
                     , F.ITEM_ID
                     , F.PALLET_ID
                     , F.STOCK_QTY
                     , F.STOCK_QTY_M
                     , F.AVAILABLE_QTY
                     , F.NON_QC_QTY
                     , F.ALLOCATION_QTY
                     , F.BLOCK_QTY
                     , F.HOLD_DATE
                     , F.PACKING_QTY
                     , F.MOVING_QTY
                     , F.RCVLOC_QTY
                     , F.EXPIRATION_QTY
                     , F.LONG_QTY
                     , F.PROD_GROUP
                     , F.LOT_ID
                     , F.PLANT_ID
                     , F.GRADE
                     , F.PACKING_STATUS
                     , F.PACKING_STATUS_ELEC
                     , F.STOCK_STATUS
                     , F.STORAGE_ID
                     , F.CUSTOMER_CODE
                     , F.CUSTOMER_NAME
                     , F.LOT_DATE
                     , F.LANE
                     , F.EXPIRATION_DATE
                     , F.ELECTRODE_VERSION
                     , F.SOC
                     , F.CAPACITY_GRADE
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
                     , F.ATTRIBUTE10
                      );


                UPDATE XIF_OWMS_STOCK_EE_R_SN S
                   SET S.PROC_FLAG = 'Y'
                     , S.PROC_DATE = SYSDATE
                     , S.PROC_MSG  = 'S'
                 WHERE EXISTS ( SELECT 1
                                  FROM GT_TMP_XIF_OWMS_STOCK_EE_R T
                                 WHERE T.IF_SEQ = S.IF_SEQ );

                UPDATE SCM_ADM_LOOKUP_MASTER_DETAIL
                   SET SEGMENT5         = TO_CHAR(SYSDATE, 'YYYYMMDD')
                     , ATTRIBUTE1       = 'Y'
                     , LAST_UPDATED_BY  = V_BATCH_USER
                     , LAST_UPDATE_DATE = SYSDATE
                 WHERE 1 = 1
                   AND LOOKUP_TYPE = 'IF_STOCK_CHECK'
                   AND SEGMENT1    = 'PLAN_EE'
                   AND SEGMENT2    = 'OWMS'
                   AND SEGMENT3    = 'EE'
                   AND SEGMENT4    = REC.COMPANY_ID
                   AND ATTRIBUTE1  = 'N';

            END IF;

        END LOOP;

        /* IF data  삭제 (30일 이전 데이터 삭제) */
        DELETE
          FROM XIF_OWMS_STOCK_EE_R_SN
         WHERE IF_RCV_DATE < SYSDATE - 30;

        /* data  삭제 (3개월  이전 데이터 삭제) */
        DELETE
          FROM SSP_DNM_OWMS_STOCK_EE
         WHERE YYYYMMDD < TO_CHAR(ADD_MONTHS(SYSDATE, -3), 'YYYYMMDD');

        /* --------------------------------------------------------- */
        /* 실행 Logic END -- */
        /* --------------------------------------------------------- */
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
            /*      PRINT @@ERROR */
            RETURN;
    END;

    /* 임시 운영반영시에 주석처리 할것. */
    N_ELAPSED_SEC := ROUND((SYSDATE - V_START_TIME) * 86400);

    V_EXEC_TIME := CASE WHEN LENGTH(TO_CHAR(TRUNC(N_ELAPSED_SEC / 60))) > 2 THEN NULL
                        ELSE LPAD(TO_CHAR(TRUNC(N_ELAPSED_SEC / 60)), 2, '0') || ':' || LPAD(TO_CHAR(MOD(N_ELAPSED_SEC, 60)), 2, '0')
                   END;


    /* 종료 LOG */
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := '[' || V_PROGRAM_NAME || '][' || V_EXEC_TIME || ']';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

    RETURN;
END;
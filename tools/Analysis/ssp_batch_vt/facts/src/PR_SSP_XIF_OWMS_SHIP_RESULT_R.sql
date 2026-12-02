PROCEDURE PR_SSP_XIF_OWMS_SHIP_RESULT_R
/*
 * Program ID   : [PR_SSP_XIF_OWMS_SHIP_RESULT_R]
 * Description  : OWMS 출하실적정보 수신 I/F 수신 반영(Every 10 min)
 * OutTable     : XIF_OWMS_SHIP_RESULT_R_SN --> SSP_DNM_SHIP_RESULT_OWMS
 * Execute      :
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2019.08.21   ayj            OWMS 출하실적정보 수신 I/F 수신 반영
 * 2020.01.13   KIMYONGHO      OWMS 출하실적정보 수신 반영 로직 변경 (CURSOR 제외)
 * 2020.06.16   LJH            [PJ20199555]공급 대응력 향상을 위한 자재재공 수급 점검 체계 개선
 *                             전극 추가
 * 2021.02.22   kbk            owms i/f 정보의 division을 ssp 사용 division 으로 변경적용하는 로직 추가
 * 2022.04.01   SSP Pjt.       JV DIVISION_ID 적용
 * 2026.05.15   강주용         [E20260423-001533] PLANT SITE LINK 적용하여 VP Site로 변경
 * 2026.07.06   ZIONEX         [PJ202650304] NextSCM Migration
 *                              직접 수신 -> SSP_DNM_SHIP_RESULT_OWMS 반영. 10분 주기 배치 -> 내부 COMMIT 유지.
 */
AS
    /* LOG 용 변수 설정 */
    V_BATCH_USER      VARCHAR2(150 CHAR)  := 'scp_batch';
    V_PROGRAM_NAME    VARCHAR2(150 CHAR)  := 'PR_SSP_XIF_OWMS_SHIP_RESULT_R';
    V_LOG_TYPE        VARCHAR2(30 CHAR);                                    /* START/END/ERROR/... */
    N_LOG_COUNT       NUMBER := 0;
    V_LOG_MESSAGE     VARCHAR2(1000 CHAR);
    V_DESCRIPTION     VARCHAR2(500 CHAR);                                   /* ▶ 상세설명 */
    V_TABLE_ID        VARCHAR2(150 CHAR)  := 'SSP_DNM_SHIP_RESULT_OWMS';    /* ▶ 테이블 필수 */
    D_EVENT_DATE      DATE;
    /* 임시 실행시간 확인용 */
    V_START_TIME      DATE;
    V_EXEC_TIME       VARCHAR2(10 CHAR);                                    /* '[00:00]' */
    V_SEC             NUMBER;
BEGIN
    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' SSP_DNM_SHIP_RESULT_OWMS INSERT LOGIC';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

    /* 임시 실행시간 확인용 */
    V_START_TIME := SYSDATE;

    BEGIN


        INSERT INTO GT_TMP_XIF_OWMS_SHIP_RESULT_R
                   ( IF_SEQ
                   , IF_TYPE
                   , IF_ID
                   , IF_RCV_DATE
                   , PROC_FLAG
                   , PROC_DATE
                   , PROC_MSG
                   , DIVISION_ID
                   , PLANT_ID
                   , ITEM_ID
                   , CUSTOMER_CODE
                   , PLANT_ISSUE_DATE
                   , DELIVERY_NO
                   , PALLET_ID
                   , LOT_ID
                   , GRADE
                   , STORAGE_ID
                   , LOT_QTY
                   , SHIP_TYPE
                   , SHIP_STATUS
                   , CAPACITY_GRADE
                   , CREATION_DATE
                   , CREATED_BY
                   , LAST_UPDATE_DATE
                   , LAST_UPDATED_BY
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
                   , FN_GET_SSP_JV_DIVISION_ID(DIVISION_ID, PLANT_ID)          AS DIVISION_ID
                   , PLANT_ID
                   , ITEM_ID
                   , CUSTOMER_CODE
                   , PLANT_ISSUE_DATE
                   , DELIVERY_NO
                   , PALLET_ID
                   , LOT_ID
                   , GRADE
                   , STORAGE_ID
                   , CASE WHEN LOT_QTY < 0 THEN 0 ELSE LOT_QTY END            AS LOT_QTY   /* C20220401-000487 */
                   , SHIP_TYPE
                   , SHIP_STATUS
                   , CAPACITY_GRADE
                   , CREATION_DATE
                   , CREATED_BY
                   , LAST_UPDATE_DATE
                   , LAST_UPDATED_BY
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
               FROM XIF_OWMS_SHIP_RESULT_R_SN
              WHERE NVL(PROC_FLAG, 'N') = 'N';

        MERGE INTO SSP_DNM_SHIP_RESULT_OWMS C
        USING (

              SELECT G.DIVISION_ID  AS DIVISION_ID
                   , G.FROM_SITE    AS FROM_SITE
                   , G.ITEM_ID      AS ITEM_ID
                   , NVL(( SELECT S.SCM_SITE_ID
                             FROM SCM_MST_SITE_CUSTOMER S
                            WHERE S.DIVISION_ID = G.DIVISION_ID
                              AND S.REP_YN      = 'Y'
                              AND S.VALID_YN    = 'Y'
                              AND S.SHIPTO_CODE = G.CUSTOMER_CODE
                              AND ROWNUM        = 1
                         ), '-')                     AS TO_SITE
                   , G.CUSTOMER_CODE                 AS CUSTOMER_CODE
                   , G.PLANT_ISSUE_DATE              AS PLANT_ISSUE_DATE
                   , G.DELIVERY_NO                   AS DELIVERY_NO
                   , G.PALLET_ID                     AS PALLET_ID
                   , G.LOT_ID                        AS LOT_ID
                   , G.GRADE                         AS GRADE
                   , G.STORAGE_ID                    AS STORAGE_ID
                   , G.LOT_QTY                       AS LOT_QTY
                   , G.SHIP_TYPE                     AS SHIP_TYPE
                   , G.SHIP_STATUS                   AS SHIP_STATUS
                   , G.CAPACITY_GRADE                AS CAPACITY_GRADE
                   , G.CREATION_DATE                 AS CREATION_DATE
                   , G.IF_RCV_DATE                   AS IF_RCV_DATE
                   , G.IF_ID                         AS IF_ID
                   , G.IF_SEQ                        AS IF_SEQ
                   , G.ATTRIBUTE1                    AS ATTRIBUTE1
                   , G.ATTRIBUTE2                    AS ATTRIBUTE2
                   , G.ATTRIBUTE3                    AS ATTRIBUTE3
                   , G.ATTRIBUTE4                    AS ATTRIBUTE4
                   , G.ATTRIBUTE5                    AS ATTRIBUTE5
                   , G.ATTRIBUTE6                    AS ATTRIBUTE6
                   , G.ATTRIBUTE7                    AS ATTRIBUTE7
                   , G.ATTRIBUTE8                    AS ATTRIBUTE8
                   , G.ATTRIBUTE9                    AS ATTRIBUTE9
                   , G.ATTRIBUTE10                   AS ATTRIBUTE10
                FROM (
                      SELECT SN.DIVISION_ID  AS DIVISION_ID
                           , SN.FROM_SITE    AS FROM_SITE
                           , SN.ITEM_ID      AS ITEM_ID
                           , MAX(SN.CUSTOMER_CODE)      AS CUSTOMER_CODE
                           , MAX(SN.PLANT_ISSUE_DATE)   AS PLANT_ISSUE_DATE
                           , MAX(SN.DELIVERY_NO)        AS DELIVERY_NO
                           , SN.PALLET_ID               AS PALLET_ID
                           , SN.LOT_ID                  AS LOT_ID
                           , SN.GRADE                   AS GRADE
                           , MAX(SN.STORAGE_ID)         AS STORAGE_ID
                           , SUM(SN.LOT_QTY)            AS LOT_QTY
                           , MAX(SN.SHIP_TYPE)          AS SHIP_TYPE
                           , MAX(SN.SHIP_STATUS)        AS SHIP_STATUS
                           , SN.CAPACITY_GRADE          AS CAPACITY_GRADE
                           , MAX(SN.CREATION_DATE)      AS CREATION_DATE   /* CREATION_DATE OWMS_CREATE DATE */
                           , MAX(SN.IF_RCV_DATE)        AS IF_RCV_DATE     /* LAST_UPDATE_DATE , 인터페이스 수신 시간 */
                           , MAX(SN.IF_ID)              AS IF_ID
                           , MAX(SN.IF_SEQ)             AS IF_SEQ          /* ATTRIBUTE1 */
                           , MAX(SN.ATTRIBUTE1)         AS ATTRIBUTE1
                           , MAX(SN.ATTRIBUTE2)         AS ATTRIBUTE2
                           , MAX(SN.ATTRIBUTE3)         AS ATTRIBUTE3
                           , MAX(SN.ATTRIBUTE4)         AS ATTRIBUTE4
                           , MAX(SN.ATTRIBUTE5)         AS ATTRIBUTE5
                           , MAX(SN.ATTRIBUTE6)         AS ATTRIBUTE6
                           , MAX(SN.ATTRIBUTE7)         AS ATTRIBUTE7
                           , MAX(SN.ATTRIBUTE8)         AS ATTRIBUTE8
                           , MAX(SN.ATTRIBUTE9)         AS ATTRIBUTE9
                           , MAX(SN.ATTRIBUTE10)        AS ATTRIBUTE10
                        FROM (
                              /* 전극의 경우 조립 PLANT에서 출하실적 발생(남경(CNA) 없는 사업부에서 출하실적발생 EX) 82, G451 */
                               SELECT DISTINCT
                                      B.DIVISION_ID
                                    , X.PLANT_ID
                                    , L.SEGMENT3        AS FROM_SITE
                                    , X.ITEM_ID
                                    , X.CUSTOMER_CODE
                                    , X.PLANT_ISSUE_DATE
                                    , X.DELIVERY_NO
                                    , X.PALLET_ID
                                    , X.LOT_ID
                                    , X.GRADE
                                    , X.STORAGE_ID
                                    , X.LOT_QTY
                                    , X.SHIP_TYPE
                                    , X.SHIP_STATUS
                                    , X.CAPACITY_GRADE
                                    , X.CREATION_DATE
                                    , X.CREATED_BY
                                    , X.LAST_UPDATE_DATE
                                    , X.LAST_UPDATED_BY
                                    , X.IF_RCV_DATE
                                    , X.IF_SEQ
                                    , X.IF_ID
                                    , X.ATTRIBUTE1
                                    , X.ATTRIBUTE2
                                    , X.ATTRIBUTE3
                                    , X.ATTRIBUTE4
                                    , X.ATTRIBUTE5
                                    , X.ATTRIBUTE6
                                    , X.ATTRIBUTE7
                                    , X.ATTRIBUTE8
                                    , X.ATTRIBUTE9
                                    , X.ATTRIBUTE10
                                 FROM GT_TMP_XIF_OWMS_SHIP_RESULT_R X

                                    , SCM_ADM_LOOKUP_MASTER_DETAIL     L   /* 해당 LOOKUP에 등록된 경우만 실적 적용 */
                                    , SCM_MST_SITE                     B
                                WHERE L.SEGMENT1    = X.DIVISION_ID   /* SEGMENT1: OWMS_DIVISION */
                                  AND L.SEGMENT2    = X.PLANT_ID      /* SEGMENT2: OWMS_PLANT */
                                  AND L.SEGMENT3    = B.SCM_SITE_ID
                                  AND L.LOOKUP_TYPE = 'ELECTRODE_OWMS_PLANT_MAPPING'
                                  AND 1 = 1
                                  AND X.ATTRIBUTE6 <> '0'
                                  AND FN_GET_ITEM_OPERATION_GROUP(X.DIVISION_ID, X.ITEM_ID) = 'E'   /* 전극 */

                               UNION ALL

                               SELECT DISTINCT
                                      /* START [E20260423-001533] PLANT SITE LINK 적용하여 VP Site로 변경 */
                                      /* 원본
                                      B.DIVISION_ID
                                    , X.PLANT_ID
                                    , [dbo].[FN_GET_SCM_SITE_ID_PLANT](X.PLANT_ID, [dbo].[FN_GET_ITEM_OPERATION_GROUP](X.DIVISION_ID, X.ITEM_ID)) AS FROM_SITE
                                      */
                                      NVL(V.DIVISION_ID, B.DIVISION_ID)   AS DIVISION_ID
                                    , NVL(V.PLANT_ID, X.PLANT_ID)         AS PLANT_ID
                                    , NVL(V.SCM_SITE_ID, FN_GET_SCM_SITE_ID_PLANT(X.PLANT_ID, FN_GET_ITEM_OPERATION_GROUP(X.DIVISION_ID, X.ITEM_ID))) AS FROM_SITE
                                      /* END [E20260423-001533] PLANT SITE LINK 적용하여 VP Site로 변경 */
                                    , X.ITEM_ID
                                    , X.CUSTOMER_CODE
                                    , X.PLANT_ISSUE_DATE
                                    , X.DELIVERY_NO
                                    , X.PALLET_ID
                                    , X.LOT_ID
                                    , X.GRADE
                                    , X.STORAGE_ID
                                    , X.LOT_QTY
                                    , X.SHIP_TYPE
                                    , X.SHIP_STATUS
                                    , X.CAPACITY_GRADE
                                    , X.CREATION_DATE
                                    , X.CREATED_BY
                                    , X.LAST_UPDATE_DATE
                                    , X.LAST_UPDATED_BY
                                    , X.IF_RCV_DATE
                                    , X.IF_SEQ
                                    , X.IF_ID
                                    , X.ATTRIBUTE1
                                    , X.ATTRIBUTE2
                                    , X.ATTRIBUTE3
                                    , X.ATTRIBUTE4
                                    , X.ATTRIBUTE5
                                    , X.ATTRIBUTE6
                                    , X.ATTRIBUTE7
                                    , X.ATTRIBUTE8
                                    , X.ATTRIBUTE9
                                    , X.ATTRIBUTE10
                                 FROM GT_TMP_XIF_OWMS_SHIP_RESULT_R X

                                    , SCM_MST_SITE                     B
                                    , SCM_MST_SITE                     V   /* [E20260423-001533] VP Site (LEFT OUTER JOIN -> (+)) */
                                WHERE FN_GET_SCM_SITE_ID_PLANT(X.PLANT_ID, FN_GET_ITEM_OPERATION_GROUP(X.DIVISION_ID, X.ITEM_ID)) = B.SCM_SITE_ID
                                      /* START [E20260423-001533] PLANT SITE LINK 적용하여 VP Site로 변경 (LEFT OUTER JOIN V -> (+)) */
                                  AND B.SCM_SITE_ID  = V.ATTRIBUTE9(+)
                                  AND X.DIVISION_ID  = V.DIVISION_ID(+)
                                      /* END [E20260423-001533] PLANT SITE LINK 적용하여 VP Site로 변경 */
                                  AND 1 = 1
                                  AND X.ATTRIBUTE6 <> '0'
                                  AND NVL(FN_GET_ITEM_OPERATION_GROUP(X.DIVISION_ID, X.ITEM_ID), '-') <> 'E'   /* 전극 아닌경우 */
                                  AND (FN_GET_SCM_SITE_ID_PLANT(X.PLANT_ID, FN_GET_ITEM_OPERATION_GROUP(X.DIVISION_ID, X.ITEM_ID))) IS NOT NULL
                             ) SN
                       WHERE 1 = 1
                       GROUP BY SN.DIVISION_ID
                              , SN.FROM_SITE
                              , SN.ITEM_ID
                              , SN.PALLET_ID
                              , SN.LOT_ID
                              , SN.GRADE
                              , SN.CAPACITY_GRADE
                     ) G
              ) N
        ON (    C.DIVISION_ID    = N.DIVISION_ID
            AND C.FROM_SITE      = N.FROM_SITE
            AND C.ITEM_ID        = N.ITEM_ID
            AND C.PALLET_ID      = N.PALLET_ID
            AND C.LOT_ID         = N.LOT_ID
            AND C.GRADE          = N.GRADE
            AND C.CAPACITY_GRADE = N.CAPACITY_GRADE )
        WHEN MATCHED THEN
            UPDATE
               SET /* C.DIVISION_ID       = N.DIVISION_ID */
                   /* , C.FROM_SITE         = N.FROM_SITE */
                   /* , C.ITEM_ID           = N.ITEM_ID */
                   C.TO_SITE            = N.TO_SITE
                 , C.CUSTOMER_CODE      = N.CUSTOMER_CODE
                 , C.PLANT_ISSUE_DATE   = N.PLANT_ISSUE_DATE
                 , C.DELIVERY_NO        = N.DELIVERY_NO
                 , C.STORAGE_ID         = N.STORAGE_ID
                 , C.LOT_QTY            = N.LOT_QTY
                 , C.SHIP_TYPE          = N.SHIP_TYPE
                 , C.SHIP_STATUS        = N.SHIP_STATUS
                 , C.CREATION_DATE      = N.CREATION_DATE
                 , C.LAST_UPDATE_DATE   = N.IF_RCV_DATE
                 , C.ATTRIBUTE1         = N.IF_SEQ
                 /* , C.ATTRIBUTE2         = 'Entry Date: ' + N.ATTRIBUTE1 */
        WHEN NOT MATCHED THEN
            INSERT ( DIVISION_ID
                   , FROM_SITE
                   , ITEM_ID
                   , TO_SITE
                   , CUSTOMER_CODE
                   , PLANT_ISSUE_DATE
                   , DELIVERY_NO
                   , PALLET_ID
                   , LOT_ID
                   , GRADE
                   , STORAGE_ID
                   , LOT_QTY
                   , SHIP_TYPE
                   , SHIP_STATUS
                   , CAPACITY_GRADE
                   , CREATION_DATE
                   , CREATED_BY
                   , LAST_UPDATE_DATE
                   , LAST_UPDATED_BY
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
            VALUES ( N.DIVISION_ID
                   , N.FROM_SITE
                   , N.ITEM_ID
                   , N.TO_SITE
                   , N.CUSTOMER_CODE
                   , N.PLANT_ISSUE_DATE
                   , N.DELIVERY_NO
                   , N.PALLET_ID
                   , N.LOT_ID
                   , N.GRADE
                   , N.STORAGE_ID
                   , N.LOT_QTY
                   , N.SHIP_TYPE
                   , N.SHIP_STATUS
                   , N.CAPACITY_GRADE
                   , N.CREATION_DATE   /* CREATION_DATE OWMS_CREATE DATE */
                   , N.IF_ID           /* CREATED_BY */
                   , N.IF_RCV_DATE     /* LAST_UPDATE_DATE , 인터페이스 수신 시간 */
                   , N.IF_ID           /* LAST_UPDATED_BY */
                   , N.IF_SEQ          /* ATTRIBUTE1 */
                   , N.ATTRIBUTE2
                   , N.ATTRIBUTE3
                   , N.ATTRIBUTE4
                   , N.ATTRIBUTE5
                   , N.ATTRIBUTE6
                   , N.ATTRIBUTE7
                   , N.ATTRIBUTE8
                   , N.ATTRIBUTE9
                   , N.ATTRIBUTE10 );

        /* 인터페이스 테이블 처리 완료 UPDATE */
        UPDATE XIF_OWMS_SHIP_RESULT_R_SN S
           SET S.PROC_FLAG = 'Y'
             , S.PROC_DATE = SYSDATE
             , S.PROC_MSG  = 'S'
         WHERE EXISTS ( SELECT 1
                          FROM GT_TMP_XIF_OWMS_SHIP_RESULT_R T
                         WHERE T.IF_SEQ = S.IF_SEQ );

        /* IF data  삭제 (30일 이전 데이터 삭제) */
        DELETE
          FROM XIF_OWMS_SHIP_RESULT_R_SN
         WHERE IF_RCV_DATE < SYSDATE - 30;

        /* -----------------------------------------------------------
           실행 Logic END
           ----------------------------------------------------------- */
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

            /* ERROR LOG (As-Is CATCH 흡수: RAISE 없음, return -1 -> RETURN으로 END 로그 미도달) */
            V_LOG_TYPE    := 'ERROR';
            V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);
            V_DESCRIPTION := SUBSTR(V_PROGRAM_NAME || 'ERROR_LINE : ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 500);
            D_EVENT_DATE  := SYSDATE;
            PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);
            RETURN;
    END;

    /* 임시 운영반영시에 주석처리 할것. */
    V_SEC       := ROUND((SYSDATE - V_START_TIME) * 86400);

    V_EXEC_TIME := CASE WHEN LENGTH(TO_CHAR(TRUNC(V_SEC / 60))) > 2 THEN NULL
                        ELSE LPAD(TO_CHAR(TRUNC(V_SEC / 60)), 2, '0') || ':' || LPAD(TO_CHAR(MOD(V_SEC, 60)), 2, '0')
                   END;

    /* 종료 LOG */
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := '[' || V_PROGRAM_NAME || '][' || V_EXEC_TIME || ']';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

END;
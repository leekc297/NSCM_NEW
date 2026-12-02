PROCEDURE PR_SSP_XIF_OWMS_SHIP_RETURN_R
AS
/*
 * Program ID   : [PR_SSP_XIF_OWMS_SHIP_RETURN_R]
 * Description  : OWMS 반품정보 수신 I/F 수신 반영(Every 10 min)
 * OutTable     : XIF_OWMS_SHIP_RETURN_R_SN --> SSP_DNM_SHIP_RETURN_OWMS
 * Execute      :
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2019.08.21   ayj            OWMS 반품정보 수신 I/F 수신 반영
 * 2020.06.16   LJH            [PJ20199555]공급 대응력 향상을 위한 자재재공 수급 점검 체계 개선
 *                             전극 추가
 * 2022.04.01   SSP Pjt.       JV DIVISION_ID 적용
 * 2024.08.01   SSP Pjt.       RECIEPT_QTY MAX->SUM 변환
 * 2026.07.06   ZIONEX         [PJ202650304] NextSCM Migration
 *===================================================================================================
*/
    /* LOG 용 변수 설정 */
    V_BATCH_USER      VARCHAR2(150 CHAR)  := 'scp_batch';
    V_PROGRAM_NAME    VARCHAR2(150 CHAR)  := 'PR_SSP_XIF_OWMS_SHIP_RETURN_R';
    V_LOG_TYPE        VARCHAR2(30 CHAR);   /* START/END/ERROR/... */
    N_LOG_COUNT       NUMBER              := 0;
    V_LOG_MESSAGE     VARCHAR2(1000 CHAR);
    V_DESCRIPTION     VARCHAR2(500 CHAR);      /* ▶ 상세설명 */
    V_TABLE_ID        VARCHAR2(150 CHAR)  := 'SSP_DNM_SHIP_RETURN_OWMS';   /* ▶ 테이블 필수 */
    D_EVENT_DATE      DATE;
    /* 임시 실행시간 확인용 */
    V_START_TIME      DATE                := SYSDATE;
    V_EXEC_TIME       VARCHAR2(10 CHAR)   := '';   /* '[00:00]' */
    N_ELAPSED_SEC     NUMBER              := 0;
    V_COUNT           NUMBER              := 0;
BEGIN
    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' SSP_DNM_SHIP_RETURN_OWMS INSERT LOGIC';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH( V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER );

    BEGIN

        DELETE FROM GT_TMP_XIF_OWMS_SHIP_RETURN_R;

        INSERT INTO GT_TMP_XIF_OWMS_SHIP_RETURN_R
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
                    , RECIEPT_DATE
                    , DELIVERY_NO
                    , PALLET_ID
                    , GRADE
                    , STORAGE_ID
                    , RECIEPT_QTY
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
                   , FN_GET_SSP_JV_DIVISION_ID( DIVISION_ID, PLANT_ID )   AS DIVISION_ID
                   , PLANT_ID
                   , ITEM_ID
                   , RECIEPT_DATE
                   , DELIVERY_NO
                   , PALLET_ID
                   , GRADE
                   , STORAGE_ID
                   , RECIEPT_QTY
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
                FROM XIF_OWMS_SHIP_RETURN_R_SN
               WHERE NVL( PROC_FLAG, 'N' ) = 'N';

        MERGE INTO SSP_DNM_SHIP_RETURN_OWMS C
        USING (
               /* 전극의 경우 조립 PLANT에서 출하실적 발생(남경(CNA) 없는 사업부에서 출하실적발생 EX) 82, G451 */
               SELECT MAX( SN.DIVISION_ID )        AS DIVISION_ID
                    , MAX( SN.FROM_SITE )          AS FROM_SITE
                    , MAX( SN.PLANT_ID )           AS PLANT_ID
                    , MAX( SN.ITEM_ID )            AS ITEM_ID
                    , MAX( SN.RECIEPT_DATE )       AS RECIEPT_DATE
                    , MAX( SN.DELIVERY_NO )        AS DELIVERY_NO
                    , SN.PALLET_ID
                    , SN.GRADE
                    , MAX( SN.STORAGE_ID )         AS STORAGE_ID
                    , SUM( SN.RECIEPT_QTY )        AS RECIEPT_QTY
                    , MAX( SN.CREATION_DATE )      AS CREATION_DATE
                    , MAX( SN.CREATED_BY )         AS CREATED_BY
                    , MAX( SN.LAST_UPDATE_DATE )   AS LAST_UPDATE_DATE
                    , MAX( SN.LAST_UPDATED_BY )    AS LAST_UPDATED_BY
                    , MAX( SN.IF_ID )              AS IF_ID
                    , MAX( SN.IF_SEQ )             AS IF_SEQ
                    , MAX( SN.IF_RCV_DATE )        AS IF_RCV_DATE
                    , MAX( SN.ATTRIBUTE1 )         AS ATTRIBUTE1
                    , MAX( SN.ATTRIBUTE2 )         AS ATTRIBUTE2
                    , MAX( SN.ATTRIBUTE3 )         AS ATTRIBUTE3
                    , MAX( SN.ATTRIBUTE4 )         AS ATTRIBUTE4
                    , MAX( SN.ATTRIBUTE5 )         AS ATTRIBUTE5
                    , MAX( SN.ATTRIBUTE6 )         AS ATTRIBUTE6
                    , MAX( SN.ATTRIBUTE7 )         AS ATTRIBUTE7
                    , MAX( SN.ATTRIBUTE8 )         AS ATTRIBUTE8
                    , MAX( SN.ATTRIBUTE9 )         AS ATTRIBUTE9
                    , MAX( SN.ATTRIBUTE10 )        AS ATTRIBUTE10
                 FROM (
                       SELECT
                              X.DIVISION_ID
                            , L.SEGMENT3        AS FROM_SITE
                            , X.PLANT_ID
                            , X.ITEM_ID
                            , X.RECIEPT_DATE
                            , X.DELIVERY_NO
                            , X.PALLET_ID
                            , X.GRADE
                            , X.STORAGE_ID
                            , X.RECIEPT_QTY
                            , X.CREATION_DATE
                            , X.CREATED_BY
                            , X.LAST_UPDATE_DATE
                            , X.LAST_UPDATED_BY
                            , X.IF_ID
                            , X.IF_SEQ
                            , X.IF_RCV_DATE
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

                         FROM GT_TMP_XIF_OWMS_SHIP_RETURN_R X
                            , SCM_ADM_LOOKUP_MASTER_DETAIL  L
                        WHERE L.LOOKUP_TYPE = 'ELECTRODE_OWMS_PLANT_MAPPING'
                          AND L.SEGMENT1    = X.DIVISION_ID   /* SEGMENT1: OWMS_DIVISION */
                          AND L.SEGMENT2    = X.PLANT_ID      /* SEGMENT2: OWMS_PLANT */
                          AND 1 = 1
                          AND X.ATTRIBUTE6 <> '0'
                          AND FN_GET_ITEM_OPERATION_GROUP( X.DIVISION_ID, X.ITEM_ID ) = 'E'   /* 전극 */

                        UNION ALL

                       SELECT X.DIVISION_ID
                            , FN_GET_SCM_SITE_ID_PLANT( X.PLANT_ID, FN_GET_ITEM_OPERATION_GROUP( X.DIVISION_ID, X.ITEM_ID ) ) AS FROM_SITE
                            , X.PLANT_ID
                            , X.ITEM_ID
                            , X.RECIEPT_DATE
                            , X.DELIVERY_NO
                            , X.PALLET_ID
                            , X.GRADE
                            , X.STORAGE_ID
                            , X.RECIEPT_QTY
                            , X.CREATION_DATE
                            , X.CREATED_BY
                            , X.LAST_UPDATE_DATE
                            , X.LAST_UPDATED_BY
                            , X.IF_ID
                            , X.IF_SEQ
                            , X.IF_RCV_DATE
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

                         FROM GT_TMP_XIF_OWMS_SHIP_RETURN_R X
                            , SCM_MST_SITE                  B
                        WHERE FN_GET_SCM_SITE_ID_PLANT( X.PLANT_ID, FN_GET_ITEM_OPERATION_GROUP( X.DIVISION_ID, X.ITEM_ID ) ) = B.SCM_SITE_ID
                          AND 1 = 1
                          AND X.ATTRIBUTE6 <> '0'
                          AND NVL(FN_GET_ITEM_OPERATION_GROUP( X.DIVISION_ID, X.ITEM_ID ), '-') <> 'E'   /* 전극 아닌경우 */
                          AND ( FN_GET_SCM_SITE_ID_PLANT( X.PLANT_ID, FN_GET_ITEM_OPERATION_GROUP( X.DIVISION_ID, X.ITEM_ID ) ) ) IS NOT NULL
                      ) SN
                WHERE 1 = 1
                GROUP BY
                      SN.PALLET_ID
                    , SN.GRADE
              ) N
           ON ( C.PALLET_ID = N.PALLET_ID
            AND C.GRADE     = N.GRADE )
        WHEN MATCHED THEN
        UPDATE
           SET C.DIVISION_ID       = N.DIVISION_ID
             , C.FROM_SITE         = N.FROM_SITE
             , C.ITEM_ID           = N.ITEM_ID
             , C.RECIEPT_DATE      = N.RECIEPT_DATE
             , C.DELIVERY_NO       = N.DELIVERY_NO
             , C.STORAGE_ID        = N.STORAGE_ID
             , C.RECIEPT_QTY       = N.RECIEPT_QTY
             , C.CREATION_DATE     = N.CREATION_DATE
             , C.LAST_UPDATE_DATE  = N.IF_RCV_DATE
             , C.ATTRIBUTE1        = N.IF_SEQ
        WHEN NOT MATCHED THEN
        INSERT (
               DIVISION_ID
             , FROM_SITE
             , ITEM_ID
             , RECIEPT_DATE
             , DELIVERY_NO
             , PALLET_ID
             , GRADE
             , STORAGE_ID
             , RECIEPT_QTY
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
               )
        VALUES (
               N.DIVISION_ID
             , N.FROM_SITE
             , N.ITEM_ID
             , N.RECIEPT_DATE
             , N.DELIVERY_NO
             , N.PALLET_ID
             , N.GRADE
             , N.STORAGE_ID
             , N.RECIEPT_QTY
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
             , N.ATTRIBUTE10
         );

        /* As-Is UPDATE S ... FROM XIF_..._SN S JOIN #tmp T ON S.IF_SEQ=T.IF_SEQ -> 상관 UPDATE + EXISTS */
        UPDATE XIF_OWMS_SHIP_RETURN_R_SN S
           SET S.PROC_FLAG = 'Y'
             , S.PROC_DATE = SYSDATE
             , S.PROC_MSG  = 'S'
         WHERE EXISTS ( SELECT 1
                          FROM GT_TMP_XIF_OWMS_SHIP_RETURN_R T
                         WHERE T.IF_SEQ = S.IF_SEQ );

        /* IF data  삭제 (30일 이전 데이터 삭제) */
        DELETE
          FROM XIF_OWMS_SHIP_RETURN_R_SN
         WHERE IF_RCV_DATE < SYSDATE - 30;

        /* -----------------------------------------------------------
         * 실행 Logic END
         * ----------------------------------------------------------- */
        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
            COMMIT;
        END IF;

        /* TXN LOG */
        V_LOG_TYPE    := 'TXN';    /* ▶ 로그타입 */
        N_LOG_COUNT   := 1;
        V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
        V_DESCRIPTION := 'Process Complete...' || ':' || TO_CHAR( D_EVENT_DATE, 'YYYYMMDD' );
        D_EVENT_DATE  := SYSDATE;

        PR_SCP_SYS_LOG_BATCH( V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER );

    EXCEPTION
        WHEN OTHERS THEN
            IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
                ROLLBACK;
            END IF;

            /* ERROR LOG */
            V_LOG_TYPE    := 'ERROR';
            V_LOG_MESSAGE := SUBSTR( SQLERRM, 1, 1000 );
            V_DESCRIPTION := SUBSTR( V_PROGRAM_NAME || 'ERROR_LINE : ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 500 );
            D_EVENT_DATE  := SYSDATE;
            PR_SCP_SYS_LOG_BATCH( V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER );

            RETURN;   /* As-Is return -1 (재던지지 않음: MSSQL CATCH 흡수) */
    END;

    /* 임시 운영반영시에 주석처리 할것. */
    N_ELAPSED_SEC := ROUND( ( SYSDATE - V_START_TIME ) * 24 * 60 * 60 );

    V_EXEC_TIME := CASE WHEN LENGTH(TO_CHAR( TRUNC( N_ELAPSED_SEC / 60 ) )) > 2 THEN NULL
                        ELSE LPAD( TO_CHAR( TRUNC( N_ELAPSED_SEC / 60 ) ), 2, '0' ) || ':' ||
                            LPAD( TO_CHAR( MOD( N_ELAPSED_SEC, 60 ) ), 2, '0' )
                   END;

    /* 종료 LOG */
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := '[' || V_PROGRAM_NAME || '][' || V_EXEC_TIME || ']';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH( V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER );

END;
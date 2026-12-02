PROCEDURE         PR_SSP_ANL_SHIP_ERP_PO_BATCH
AS
/* ==================================================================================================
 * Program ID   : [PR_SSP_ANL_SHIP_ERP_PO_BATCH]
 * Description  : PO 수신 정보 처리
 * OutTable     :
 * Execute      :
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2021-05-06   KIMYONGHO      최초작성
 * 2024-10-01   KHJ            NERP_SSP
 * 2026.07.06   ZIONEX   [PJ202650304] NextSCM Migration
 * 2026.10.26   ZIONEX   [PJ202650304] PO_CREATE_DATE·PO_UPDATE_DATE 문자→날짜 TO_DATE(…,'YYYYMMDD') 명시 변환
 * ================================================================================================== */

    /* LOG 용 변수 설정 */
    V_BATCH_USER      VARCHAR2(150 CHAR) := 'ssp_batch';
/*  SET     @v_batch_user = @p_user_id */
    V_PROGRAM_NAME    VARCHAR2(150 CHAR) := 'PR_SSP_ANL_SHIP_ERP_PO_BATCH';
    V_LOG_TYPE        VARCHAR2(30 CHAR);              /* START/END/ERROR/... */
    N_LOG_COUNT       INTEGER := 0;
    V_LOG_MESSAGE     VARCHAR2(1000 CHAR);
    V_DESCRIPTION     VARCHAR2(500 CHAR);             /* ▶ 상세설명 */
    V_TABLE_ID        VARCHAR2(150 CHAR) := 'SSP_ANL_ESS_PO'; /* ▶ 테이블 필수 */
    D_EVENT_DATE      DATE;

    /* 임시 실행시간 확인용 */
    V_START_TIME      DATE := SYSDATE;
    V_EXEC_TIME       VARCHAR2(10 CHAR) := '';        /* '[00:00]' */

    V_COUNT           INTEGER := 0;

    V_IF_SEQ          XIF_ERP_PO_INFO_R_SN.IF_SEQ%TYPE;
BEGIN

    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME||':'||' SSP_ANL_ESS_PO INSERT LOGIC';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

    BEGIN

        /* 인터페이스 테이블 처리 ROW UPDATE */
        UPDATE XIF_ERP_PO_INFO_R_SN
           SET PROC_FLAG           = 'P'
         WHERE NVL(PROC_FLAG, 'N') = 'N'
        ;

        /* CURSOR 선언 */
        FOR CUR_ESS_PO_R IN (
            SELECT IF_SEQ
              FROM XIF_ERP_PO_INFO_R_SN
             WHERE PROC_FLAG = 'P'
             ORDER BY IF_SEQ
        )
        LOOP

            V_IF_SEQ := CUR_ESS_PO_R.IF_SEQ;

/* INF-R 적용 이전
        --print @if_seq;
        MERGE INTO SSP_ANL_ESS_PO C
        USING
        (
               SELECT
                 X.IF_SEQ
                ,X.IF_TYPE
                ,X.IF_RCV_DATE
                ,X.PROC_DATE
                ,X.PROC_MSG
                ,X.IFSEQNO
                ,X.PR_NO
                ,X.PO_NO
                ,X.PO_ITEM_SEQ
                ,X.PO_ITEM_ID
                ,X.ERP_PO_STATUS
                ,X.ERP_PO_MESSAGE
                ,X.VENDOE_CODE
                ,X.VENDOR_NAME
                ,X.PO_CREATED_DATE
                ,X.PO_END_FLAG
                ,X.PO_YYYYMMDD
                ,X.PO_QTY
                ,X.UOM
                ,X.PO_CREATE_BY
                ,X.PO_CREATE_DATE
                ,X.PO_UPDATE_BY
                ,X.PO_UPDATE_DATE
                ,X.ATTRIBUTE1
                ,X.ATTRIBUTE2
                ,X.ATTRIBUTE3
                ,X.ATTRIBUTE4
                ,X.ATTRIBUTE5
                ,X.ATTRIBUTE6
                ,X.ATTRIBUTE7
                ,X.ATTRIBUTE8
                ,X.ATTRIBUTE9
                ,X.ATTRIBUTE10
               FROM XIF_ERP_PO_INFO_R_SN X WITH(NOLOCK)
              WHERE 1=1
              AND  PROC_FLAG    = 'P'
              AND  IF_SEQ = @if_seq
        ) N
        ON   C.PR_NO        = N.PR_NO
        AND  C.PO_NO        = N.PO_NO
        --AND  C.PO_ITEM_SEQ    = N.PO_ITEM_SEQ
        AND  C.PO_ITEM_ID    = N.PO_ITEM_ID

        WHEN MATCHED THEN
        UPDATE
        SET C.ERP_PO_STATUS = N.ERP_PO_STATUS
          , C.VENDOR_CODE    = N.VENDOE_CODE
          , C.VENDOR_NAME    = N.VENDOR_NAME
          , C.PO_CREATED_DATE = N.PO_CREATED_DATE
          , C.PO_END_FLAG    = N.PO_END_FLAG
          , C.YYYYMMDD        = N.PO_YYYYMMDD
          , C.PO_QTY        = N.PO_QTY
          , C.UOM            = N.UOM
          , C.CREATED_BY    = N.PO_CREATE_BY
          , C.CREATION_DATE = N.PO_CREATE_DATE
          , C.LAST_UPDATED_BY = N.PO_UPDATE_BY
          , C.LAST_UPDATE_DATE = N.PO_UPDATE_DATE
          , C.ATTRIBUTE1 = N.ATTRIBUTE1
          , C.ATTRIBUTE2 = N.ATTRIBUTE2
          , C.ATTRIBUTE3 = N.ATTRIBUTE3
          , C.ATTRIBUTE4 = N.ATTRIBUTE4
          , C.ATTRIBUTE5 = N.ATTRIBUTE5
          , C.ATTRIBUTE6 = N.ATTRIBUTE6
          , C.ATTRIBUTE7 = N.ATTRIBUTE7
          , C.ATTRIBUTE8 = N.ATTRIBUTE8
          , C.ATTRIBUTE9 = N.ATTRIBUTE9
          , C.ATTRIBUTE10 = N.ATTRIBUTE10
        WHEN NOT MATCHED THEN
        INSERT ( PR_NO
                ,PO_NO
                ,PO_ITEM_SEQ
                ,PO_ITEM_ID
                ,ERP_PO_STATUS
                ,VENDOR_CODE
                ,VENDOR_NAME
                ,PO_CREATED_DATE
                ,PO_END_FLAG
                ,YYYYMMDD
                ,PO_QTY
                ,UOM
                ,CREATED_BY
                ,CREATION_DATE
                ,LAST_UPDATED_BY
                ,LAST_UPDATE_DATE
                ,ATTRIBUTE1
                ,ATTRIBUTE2
                ,ATTRIBUTE3
                ,ATTRIBUTE4
                ,ATTRIBUTE5
                ,ATTRIBUTE6
                ,ATTRIBUTE7
                ,ATTRIBUTE8
                ,ATTRIBUTE9
                ,ATTRIBUTE10
               )
         VALUES (
                 N.PR_NO
                ,N.PO_NO
                ,N.PO_ITEM_SEQ
                ,N.PO_ITEM_ID
                ,N.ERP_PO_STATUS
                ,N.VENDOE_CODE
                ,N.VENDOR_NAME
                ,N.PO_CREATED_DATE
                ,N.PO_END_FLAG
                ,N.PO_YYYYMMDD
                ,N.PO_QTY
                ,N.UOM
                ,N.PO_CREATE_BY
                ,N.PO_CREATE_DATE
                ,N.PO_UPDATE_BY
                ,N.PO_UPDATE_DATE
                ,N.ATTRIBUTE1
                ,N.ATTRIBUTE2
                ,N.ATTRIBUTE3
                ,N.ATTRIBUTE4
                ,N.ATTRIBUTE5
                ,N.ATTRIBUTE6
                ,N.ATTRIBUTE7
                ,N.ATTRIBUTE8
                ,N.ATTRIBUTE9
                ,N.ATTRIBUTE10
         );
*/
            /* INF-R 적용 이후 */
            /* 아우터조인 유지(ANSI): NERP_CONV_MASTER(X1) 는 널생성측이나, ON 절의 X.ATTRIBUTE5 IN ('1ST','2ND') 는 */
            MERGE INTO SSP_ANL_ESS_PO C
            USING
            (
                   SELECT X.IF_SEQ
                        , X.IF_TYPE
                        , X.IF_RCV_DATE
                        , X.PROC_DATE
                        , X.PROC_MSG
                        , X.IFSEQNO
                        , X.PR_NO
                        , X.PO_NO
                        , X.PO_ITEM_SEQ
                        , X.PO_ITEM_ID
                        , X.ERP_PO_STATUS
                        , X.ERP_PO_MESSAGE
                        , NVL(X1.NEW_VALUE1, X.VENDOE_CODE) AS VENDOE_CODE
                        , X.VENDOR_NAME
                        , X.PO_CREATED_DATE
                        , X.PO_END_FLAG
                        , X.PO_YYYYMMDD
                        , X.PO_QTY
                        , X.UOM
                        , X.PO_CREATE_BY
                        , TO_DATE(X.PO_CREATE_DATE, 'YYYYMMDD') AS PO_CREATE_DATE /* 2026.10.26 문자(YYYYMMDD)→DATE 명시 변환 (NLS DD-MON-RR 에서 ORA-01861) */
                        , X.PO_UPDATE_BY
                        , TO_DATE(X.PO_UPDATE_DATE, 'YYYYMMDD') AS PO_UPDATE_DATE /* 2026.10.26 명시 변환 */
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
                     FROM XIF_ERP_PO_INFO_R_SN X
                     LEFT OUTER JOIN NERP_CONV_MASTER X1
                       ON X1.CODETYPE     = 'VENDOR_ID'
                      AND X.VENDOE_CODE   = X1.OLD_VALUE1
                      AND X.ATTRIBUTE5    IN ('1ST', '2ND')
                    WHERE 1 = 1
                      AND PROC_FLAG = 'P'
                      AND IF_SEQ    = V_IF_SEQ
            ) N
            ON  ( C.PR_NO     = N.PR_NO
            AND   C.PO_NO     = N.PO_NO
            /* AND C.PO_ITEM_SEQ = N.PO_ITEM_SEQ */
            AND   C.PO_ITEM_ID = N.PO_ITEM_ID )
            WHEN MATCHED THEN
            UPDATE
               SET C.ERP_PO_STATUS    = N.ERP_PO_STATUS
                 , C.VENDOR_CODE      = N.VENDOE_CODE
                 , C.VENDOR_NAME      = N.VENDOR_NAME
                 , C.PO_CREATED_DATE  = N.PO_CREATED_DATE
                 , C.PO_END_FLAG      = N.PO_END_FLAG
                 , C.YYYYMMDD         = N.PO_YYYYMMDD
                 , C.PO_QTY           = N.PO_QTY
                 , C.UOM              = N.UOM
                 , C.CREATED_BY       = N.PO_CREATE_BY
                 , C.CREATION_DATE    = N.PO_CREATE_DATE
                 , C.LAST_UPDATED_BY  = N.PO_UPDATE_BY
                 , C.LAST_UPDATE_DATE = N.PO_UPDATE_DATE
                 , C.ATTRIBUTE1       = N.ATTRIBUTE1
                 , C.ATTRIBUTE2       = N.ATTRIBUTE2
                 , C.ATTRIBUTE3       = N.ATTRIBUTE3
                 , C.ATTRIBUTE4       = N.ATTRIBUTE4
                 , C.ATTRIBUTE5       = N.ATTRIBUTE5
                 , C.ATTRIBUTE6       = N.ATTRIBUTE6
                 , C.ATTRIBUTE7       = N.ATTRIBUTE7
                 , C.ATTRIBUTE8       = N.ATTRIBUTE8
                 , C.ATTRIBUTE9       = N.ATTRIBUTE9
                 , C.ATTRIBUTE10      = N.ATTRIBUTE10
            WHEN NOT MATCHED THEN
            INSERT ( PR_NO
                   , PO_NO
                   , PO_ITEM_SEQ
                   , PO_ITEM_ID
                   , ERP_PO_STATUS
                   , VENDOR_CODE
                   , VENDOR_NAME
                   , PO_CREATED_DATE
                   , PO_END_FLAG
                   , YYYYMMDD
                   , PO_QTY
                   , UOM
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
            VALUES ( N.PR_NO
                   , N.PO_NO
                   , N.PO_ITEM_SEQ
                   , N.PO_ITEM_ID
                   , N.ERP_PO_STATUS
                   , N.VENDOE_CODE
                   , N.VENDOR_NAME
                   , N.PO_CREATED_DATE
                   , N.PO_END_FLAG
                   , N.PO_YYYYMMDD
                   , N.PO_QTY
                   , N.UOM
                   , N.PO_CREATE_BY
                   , N.PO_CREATE_DATE
                   , N.PO_UPDATE_BY
                   , N.PO_UPDATE_DATE
                   , N.ATTRIBUTE1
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

        END LOOP;

        /* 인터페이스 테이블 처리 완료 UPDATE */
        UPDATE XIF_ERP_PO_INFO_R_SN
           SET PROC_FLAG           = 'Y'
             , PROC_DATE           = SYSDATE
             , PROC_MSG            = 'S'
         WHERE NVL(PROC_FLAG, 'N') = 'P'
        ;


        /* IF data  삭제 (30일 이전 데이터 삭제) */
        DELETE
          FROM XIF_ERP_PO_INFO_R_SN
         WHERE IF_RCV_DATE < SYSDATE - 30
        ;

        /* --------------------------------------------------------- */
        /* 실행 Logic END -- */
        /* --------------------------------------------------------- */
        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
            COMMIT;
        END IF;


        /* TXN LOG */
        V_LOG_TYPE    := 'TXN';    /* ▶ 로그타입 */
        N_LOG_COUNT   := SQL%ROWCOUNT;
        V_LOG_MESSAGE := 'INSERT INTO '||V_TABLE_ID;
        V_DESCRIPTION := 'Process Complete...'||':'||TO_CHAR(D_EVENT_DATE, 'YYYYMMDD');
        D_EVENT_DATE  := SYSDATE;

        PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

    EXCEPTION WHEN OTHERS THEN
        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
            ROLLBACK;
        END IF;

        /* ERROR LOG */
        V_LOG_TYPE    := 'ERROR';
        V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);
        V_DESCRIPTION := SUBSTR(V_PROGRAM_NAME||'ERROR_LINE : '||DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 500);
        D_EVENT_DATE  := SYSDATE;
        PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);
        RETURN;
    END;

    /* 임시 운영반영시에 주석처리 할것. */

    V_EXEC_TIME := CASE WHEN LENGTH(TO_CHAR(TRUNC(ROUND((SYSDATE - V_START_TIME) * 86400) / 60))) > 2 THEN NULL
                        ELSE LPAD(TO_CHAR(TRUNC(ROUND((SYSDATE - V_START_TIME) * 86400) / 60)), 2, '0')||':'||
                            LPAD(TO_CHAR(MOD(ROUND((SYSDATE - V_START_TIME) * 86400), 60)), 2, '0')
                   END;


    /* 종료 LOG */
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := '['||V_PROGRAM_NAME||']['||V_EXEC_TIME||']';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

    RETURN;

END;
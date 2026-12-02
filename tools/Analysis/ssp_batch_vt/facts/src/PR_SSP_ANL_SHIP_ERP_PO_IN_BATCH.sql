PROCEDURE PR_SSP_ANL_SHIP_ERP_PO_IN_BATCH
AS
/* ==================================================================================================
 * Program ID   : [PR_SSP_ANL_SHIP_ERP_PO_IN_BATCH]
 * Description  : PO IN 수신 정보 처리
 * OutTable     :
 * Execute      :
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2021-05-06   KIMYONGHO      최초작성
 * 2026.07.06   ZIONEX   [PJ202650304] NextSCM Migration
 * ================================================================================================== */

    /* LOG 용 변수 설정 */
    V_BATCH_USER      VARCHAR2(150 CHAR) := 'ssp_batch';
/*  SET     @v_batch_user = @p_user_id */
    V_PROGRAM_NAME    VARCHAR2(150 CHAR) := 'PR_SSP_ANL_SHIP_ERP_PO_IN_BATCH';
    V_LOG_TYPE        VARCHAR2(30 CHAR);              /* START/END/ERROR/... */
    N_LOG_COUNT       INTEGER := 0;
    V_LOG_MESSAGE     VARCHAR2(1000 CHAR);
    V_DESCRIPTION     VARCHAR2(500 CHAR);             /* ▶ 상세설명 */
    V_TABLE_ID        VARCHAR2(150 CHAR) := 'SSP_ANL_ESS_PO_IN'; /* ▶ 테이블 필수 */
    D_EVENT_DATE      DATE;

    /* 임시 실행시간 확인용 */
    V_START_TIME      DATE := SYSDATE;
    V_EXEC_TIME       VARCHAR2(10 CHAR) := '';        /* '[00:00]' */

    V_COUNT           INTEGER := 0;

    V_IF_SEQ          XIF_ERP_PO_INFO_IN_R_SN.IF_SEQ%TYPE;
BEGIN

    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME||':'||' SSP_ANL_ESS_PO_IN INSERT LOGIC';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

    BEGIN

        /* 인터페이스 테이블 처리 ROW UPDATE */
        UPDATE XIF_ERP_PO_INFO_IN_R_SN
           SET PROC_FLAG           = 'P'
         WHERE NVL(PROC_FLAG, 'N') = 'N'
        ;

        /* CURSOR 선언 */
        FOR CUR_ESS_PO_IN_R IN (
            SELECT IF_SEQ
              FROM XIF_ERP_PO_INFO_IN_R_SN
             WHERE PROC_FLAG = 'P'
             ORDER BY IF_SEQ
        )
        LOOP

            V_IF_SEQ := CUR_ESS_PO_IN_R.IF_SEQ;

            MERGE INTO SSP_ANL_ESS_PO_IN C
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
                        , X.PO_ITEM_DOC_NO
                        , X.PO_ITEM_DOC_GUBUN
                        , X.PO_ITEM_IN_DATE
                        , X.PO_ITEM_IN_QTY
                        , X.UOM
                        , X.LFBNR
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
                     FROM XIF_ERP_PO_INFO_IN_R_SN X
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
               SET C.PO_ITEM_DOC_NO    = N.PO_ITEM_DOC_NO
                 , C.PO_ITEM_DOC_GUBUN = N.PO_ITEM_DOC_GUBUN
                 , C.PO_ITEM_IN_DATE   = N.PO_ITEM_IN_DATE
                 , C.PO_ITEM_IN_QTY    = N.PO_ITEM_IN_QTY
                 , C.UOM               = N.UOM
                 , C.LFBNR             = N.LFBNR
                 , C.ATTRIBUTE1        = N.ATTRIBUTE1
                 , C.ATTRIBUTE2        = N.ATTRIBUTE2
                 , C.ATTRIBUTE3        = N.ATTRIBUTE3
                 , C.ATTRIBUTE4        = N.ATTRIBUTE4
                 , C.ATTRIBUTE5        = N.ATTRIBUTE5
                 , C.ATTRIBUTE6        = N.ATTRIBUTE6
                 , C.ATTRIBUTE7        = N.ATTRIBUTE7
                 , C.ATTRIBUTE8        = N.ATTRIBUTE8
                 , C.ATTRIBUTE9        = N.ATTRIBUTE9
                 , C.ATTRIBUTE10       = N.ATTRIBUTE10
                 , C.LAST_UPDATED_BY   = V_BATCH_USER
                 , C.LAST_UPDATE_DATE  = SYSDATE
            WHEN NOT MATCHED THEN
            INSERT ( PR_NO
                   , PO_NO
                   , PO_ITEM_SEQ
                   , PO_ITEM_ID
                   , PO_ITEM_DOC_NO
                   , PO_ITEM_DOC_GUBUN
                   , PO_ITEM_IN_DATE
                   , PO_ITEM_IN_QTY
                   , UOM
                   , LFBNR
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
                   , CREATED_BY
                   , CREATION_DATE
                   , LAST_UPDATED_BY
                   , LAST_UPDATE_DATE
                   )
            VALUES ( N.PR_NO
                   , N.PO_NO
                   , N.PO_ITEM_SEQ
                   , N.PO_ITEM_ID
                   , N.PO_ITEM_DOC_NO
                   , N.PO_ITEM_DOC_GUBUN
                   , N.PO_ITEM_IN_DATE
                   , N.PO_ITEM_IN_QTY
                   , N.UOM
                   , N.LFBNR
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
                   , V_BATCH_USER
                   , SYSDATE
                   , V_BATCH_USER
                   , SYSDATE
                   );

        END LOOP;

        /* 인터페이스 테이블 처리 완료 UPDATE */
        UPDATE XIF_ERP_PO_INFO_IN_R_SN
           SET PROC_FLAG           = 'Y'
             , PROC_DATE           = SYSDATE
             , PROC_MSG            = 'S'
         WHERE NVL(PROC_FLAG, 'N') = 'P'
        ;


        /* IF data  삭제 (30일 이전 데이터 삭제) */
        DELETE
          FROM XIF_ERP_PO_INFO_IN_R_SN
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
PROCEDURE PR_SSP_XIF_FP_AMEND_SHIPAVAL
/*
 * Program ID   : PR_SSP_XIF_FP_AMEND_SHIPAVAL
 * Description  : G480 폴란드 법인 FP Ship Avaliable I/F 수신 반영 (Every 2 min)
 * OutTable     : XIF_FP_AMEND_SHIPAVAL_R --> SSP_DNM_FP_AMEND_SHIPAVAL
 * Execute      :
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 20240129     jilee          Create.
 * 2026.07.06   ZIONEX         [PJ202650304] NextSCM Migration
 *                              SSP_DNM_FP_AMEND_SHIPAVAL 반영. 2분 주기 배치.
 *                              As-Is WHILE @INX<=@MAX_NUM 단건 MERGE 루프(동일키 마지막행 우선) -> Oracle WHILE LOOP 로 1:1 보존.
 */
AS
    /* LOG 용 변수 설정 */
    V_BATCH_USER      VARCHAR2(150 CHAR)  := 'ssp_batch';
    V_PROGRAM_NAME    VARCHAR2(150 CHAR)  := 'PR_SSP_XIF_FP_AMEND_SHIPAVAL';
    V_LOG_TYPE        VARCHAR2(30 CHAR);                                     /* START/END/ERROR/... */
    N_LOG_COUNT       NUMBER := 0;
    V_LOG_MESSAGE     VARCHAR2(1000 CHAR);
    V_DESCRIPTION     VARCHAR2(500 CHAR);                                    /* ▶ 상세설명 */
    V_TABLE_ID        VARCHAR2(150 CHAR)  := 'SSP_DNM_FP_AMEND_SHIPAVAL';    /* ▶ 테이블 필수 */
    D_EVENT_DATE      DATE;

    /* 임시 실행시간 확인용 */
    V_START_TIME      DATE                := SYSDATE;
    V_EXEC_TIME       VARCHAR2(10 CHAR)   := '';                            /* '[00:00]' */
    V_SEC             NUMBER;

    V_COUNT           NUMBER := 0;
    V_SUM_DATE        VARCHAR2(8 CHAR)    := TO_CHAR(SYSDATE, 'YYYYMMDD');

    V_INX             NUMBER := 0;
    V_MAX_NUM         NUMBER := 0;
BEGIN
    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' SSP_DNM_FP_AMEND_SHIPAVAL INSERT LOGIC';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

    BEGIN


        DELETE
          FROM GT_XIF_FP_AMEND_SHIPAVAL_R;

        INSERT
          INTO GT_XIF_FP_AMEND_SHIPAVAL_R
             ( TID
             , IF_SEQ
             , IF_TYPE
             , IF_ID
             , IF_RCV_DATE
             , PROC_FLAG
             , PROC_DATE
             , PROC_MSG
             , INSTANCE_ID
             , PLAN_ID
             , AMEND_PLAN_ID
             , COMPANY_ID
             , DIVISION_ID
             , SITE_ID
             , FROM_SITE_ID
             , CATEGORY_ID
             , MODEL_ID
             , CELL_GROUP
             , ITEM_ID
             , PLAN_DATE
             , OUT_QTY
             , ATTR_01
             , ATTR_02
             , ATTR_03
             , ATTR_04
             , ATTR_05
             , ATTR_06
             , ATTR_07
             , ATTR_08
             , ATTR_09
             , ATTR_10 )
        SELECT ROW_NUMBER() OVER (ORDER BY IF_SEQ)  AS TID
             , IF_SEQ
             , IF_TYPE
             , IF_ID
             , IF_RCV_DATE
             , PROC_FLAG
             , PROC_DATE
             , PROC_MSG
             , INSTANCE_ID
             , PLAN_ID
             , AMEND_PLAN_ID
             , COMPANY_ID
             , DIVISION_ID
             , SITE_ID
             , FROM_SITE_ID
             , CATEGORY_ID
             , MODEL_ID
             , CELL_GROUP
             , ITEM_ID
             , PLAN_DATE
             , OUT_QTY
             , ATTR_01
             , ATTR_02
             , ATTR_03
             , ATTR_04
             , ATTR_05
             , ATTR_06
             , ATTR_07
             , ATTR_08
             , ATTR_09
             , ATTR_10
          FROM XIF_FP_AMEND_SHIPAVAL_R_SN
         WHERE 1 = 1
           AND PROC_FLAG = 'N'
           AND TO_CHAR(IF_RCV_DATE, 'YYYYMMDD') = V_SUM_DATE;

        SELECT COUNT(*)
          INTO V_MAX_NUM
          FROM GT_XIF_FP_AMEND_SHIPAVAL_R;

        V_INX := 1;
        WHILE V_INX <= V_MAX_NUM LOOP

            MERGE INTO SSP_DNM_FP_AMEND_SHIPAVAL A
            USING (SELECT COMPANY_ID    AS COMPANY_ID
                        , DIVISION_ID   AS DIVISION_ID
                        , SITE_ID       AS SITE_ID
                        , FROM_SITE_ID  AS FROM_SITE_ID
                        , CATEGORY_ID   AS CATEGORY_ID
                        , MODEL_ID      AS MODEL_ID
                        , CELL_GROUP    AS CELL_GROUP
                        , ITEM_ID       AS ITEM_ID
                        , PLAN_DATE     AS PLAN_DATE
                        , OUT_QTY       AS OUT_QTY
                        , V_BATCH_USER  AS CREATED_BY
                        , SYSDATE       AS CREATION_DATE
                        , V_BATCH_USER  AS LAST_UPDATED_BY
                        , SYSDATE       AS LAST_UPDATE_DATE
                     FROM GT_XIF_FP_AMEND_SHIPAVAL_R
                    WHERE 1 = 1
                      AND TID = V_INX) B
               ON (    A.COMPANY_ID   = B.COMPANY_ID
                   AND A.DIVISION_ID  = B.DIVISION_ID
                   AND A.FROM_SITE_ID = B.FROM_SITE_ID
                   AND A.PLAN_DATE    = B.PLAN_DATE
                   AND A.MODEL_ID     = B.MODEL_ID )
            WHEN MATCHED THEN
            UPDATE
               SET A.OUT_QTY          = B.OUT_QTY
                 , A.LAST_UPDATED_BY  = B.LAST_UPDATED_BY
                 , A.LAST_UPDATE_DATE = B.LAST_UPDATE_DATE
            WHEN NOT MATCHED THEN
            INSERT
                 ( COMPANY_ID
                 , DIVISION_ID
                 , SITE_ID
                 , FROM_SITE_ID
                 , CATEGORY_ID
                 , MODEL_ID
                 , CELL_GROUP
                 , ITEM_ID
                 , PLAN_DATE
                 , OUT_QTY
                 , CREATION_DATE
                 , CREATED_BY
                 , LAST_UPDATE_DATE
                 , LAST_UPDATED_BY )
            VALUES ( B.COMPANY_ID
                   , B.DIVISION_ID
                   , B.SITE_ID
                   , B.FROM_SITE_ID
                   , B.CATEGORY_ID
                   , B.MODEL_ID
                   , B.CELL_GROUP
                   , B.ITEM_ID
                   , B.PLAN_DATE
                   , B.OUT_QTY
                   , B.CREATION_DATE
                   , B.CREATED_BY
                   , B.LAST_UPDATE_DATE
                   , B.LAST_UPDATED_BY );

            V_INX := V_INX + 1;
        END LOOP;   /* @INX <= @MAX_NUM */

        /* 인터페이스 테이블 처리 완료 UPDATE */
        UPDATE XIF_FP_AMEND_SHIPAVAL_R_SN A
           SET A.PROC_FLAG = 'Y'
             , A.PROC_DATE = SYSDATE
             , A.PROC_MSG  = 'S'
         WHERE EXISTS (SELECT 1
                         FROM GT_XIF_FP_AMEND_SHIPAVAL_R B
                        WHERE B.IF_SEQ = A.IF_SEQ);

        /* IF data  삭제 (14일 이전 데이터 삭제) */
        DELETE
          FROM XIF_FP_AMEND_SHIPAVAL_R_SN
         WHERE IF_RCV_DATE < SYSDATE - 14;

        /* data  삭제 (1개월  이전 데이터 삭제) */
        DELETE
          FROM SSP_DNM_FP_AMEND_SHIPAVAL
         WHERE PLAN_DATE < TO_CHAR(ADD_MONTHS(SYSDATE, -1), 'YYYYMMDD');

        /*---------------------------------------------------------
         -- 실행 Logic END --
         ---------------------------------------------------------*/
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

                /*
                IF EXISTS (SELECT 1 FROM SYS.SYSCURSORS WITH(NOLOCK) WHERE CURSOR_NAME = 'CUR_MES_STOCK')
                BEGIN
                    CLOSE CUR_MES_STOCK ;
                    DEALLOCATE CUR_MES_STOCK ;
                END
                */

            END IF;

            /* ERROR LOG (As-Is CATCH 흡수: RAISERROR/THROW 없음, return -1 -> RAISE 없이 RETURN 으로 END 로그 미도달) */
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
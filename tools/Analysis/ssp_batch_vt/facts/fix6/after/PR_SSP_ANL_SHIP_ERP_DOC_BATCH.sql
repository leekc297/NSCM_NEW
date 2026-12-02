PROCEDURE PR_SSP_ANL_SHIP_ERP_DOC_BATCH
/* ============================================================
 * Program ID   : [PR_SSP_ANL_SHIP_ERP_DOC_BATCH]
 * Description  : ERP 문서생성 수신 후 상태 UPDATE
 * OutTable     :
 * Execute      : EXEC PR_SSP_ANL_SHIP_CONFIRM_CHG_BATCH @p_change_type @p_change_req_no
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2018.04.25   LJH         Initial Release [PJ20182279] 전지본부 출하계획 시스템 구축 프로젝트
 * 2022/03/21   KIMYONGHO   SSP_ANL_SHIP_ERP_DO 테이블 DO 생성 여부 로직 추가
 * 2026.07.06   ZIONEX      [PJ202650304] NextSCM Migration
 * 2026.11.30   ZIONEX       V_ERP_DO_NO 길이를 SSP_ANL_SHIP_ERP_DO.DO_NO 에 맞춤(10 → 30)
 * ============================================================ */
AS
    /* LOG 용 변수 설정 */
    V_BATCH_USER    VARCHAR2(150 CHAR) := 'ssp_batch';
    V_PROGRAM_NAME  VARCHAR2(150 CHAR) := 'PR_SSP_ANL_SHIP_ERP_DOC_BATCH';
    V_LOG_TYPE      VARCHAR2(30 CHAR);          /* START/END/ERROR/... */
    N_LOG_COUNT     NUMBER := 0;
    V_LOG_MESSAGE   VARCHAR2(1000 CHAR);
    V_DESCRIPTION   VARCHAR2(500 CHAR);         /* 상세설명 */
    V_TABLE_ID      VARCHAR2(150 CHAR) := 'PR_SSP_ANL_SHIP_ERP_DOC_BATCH';
    D_EVENT_DATE    DATE;

    /* 임시 실행시간 확인용 */
    V_START_TIME    DATE := SYSDATE;
    V_EXEC_TIME     VARCHAR2(10 CHAR);
    V_SECS          NUMBER;

    V_ERP_DO_STATUS VARCHAR2(1 CHAR)  := NULL;
    V_ERP_DO_NO     VARCHAR2(30 CHAR) := NULL;
BEGIN
    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' SHIP_CONFIRM INSERT LOGIC';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME, P_LOG_TYPE => V_LOG_TYPE
      , P_LOG_COUNT => N_LOG_COUNT, P_LOG_MESSAGE => V_LOG_MESSAGE, P_DESCRIPTION => V_DESCRIPTION
      , P_EVENT_DATE => D_EVENT_DATE, P_USER_ID => V_BATCH_USER);

    BEGIN
        /* 3.SSP_ANL_SHIP_CONFIRM UPDATE : ERP 문서 수신 후 상태 및 DOC NO UPDATE SSP_ANL_SHIP_CONFIRM */
        UPDATE XIF_ERP_SHIP_DOC_R_SN
           SET TRANSFER_FLAG = 'P'
         WHERE TRANSFER_FLAG = 'N'
        ;

        FOR REC IN (SELECT CONFIRM_ID
                         , DOC_TYPE
                         , DOC_NO
                         , ITEM_NO
                         , DO_NO
                      FROM XIF_ERP_SHIP_DOC_R_SN
                     WHERE TRANSFER_FLAG = 'P'
                     ORDER BY IFSEQNO, TRANSFER_DATE)
        LOOP
            V_ERP_DO_STATUS := NULL;

            BEGIN
                SELECT 'C'
                     , DO_NO
                  INTO V_ERP_DO_STATUS
                     , V_ERP_DO_NO
                  FROM SSP_ANL_SHIP_ERP_DO
                 WHERE 1 = 1
                   AND CONFIRM_ID  = REC.CONFIRM_ID
                   AND DO_VALID_YN = 'Y'
                   AND ROWNUM      = 1
                ;
            EXCEPTION
                WHEN NO_DATA_FOUND THEN
                    V_ERP_DO_STATUS := NULL;
            END;

            /* 업데이트 수행 ERP_SO_NO , ERP_SO_ITEM_NO,  ERP_DO_NO, ERP_STATUS */
            /* DOC_TYPE : A: SO 생성, B: SO 취소, C: DO 생성, D: DO 취소 */
            IF REC.DOC_TYPE IN ('A', 'B') THEN
                UPDATE SSP_ANL_SHIP_CONFIRM
                   SET ERP_SO_NO      = CASE WHEN REC.DOC_TYPE = 'A' THEN REC.DOC_NO
                                             WHEN REC.DOC_TYPE = 'B' THEN NULL
                                             ELSE ERP_SO_NO
                                        END
                     , ERP_SO_ITEM_NO = REC.ITEM_NO
                     , ERP_DO_NO      = CASE WHEN REC.DOC_TYPE = 'C' THEN REC.DO_NO
                                             WHEN REC.DOC_TYPE = 'D' THEN CASE WHEN V_ERP_DO_STATUS = 'C' THEN V_ERP_DO_NO ELSE NULL END
                                             ELSE ERP_DO_NO
                                        END
                     , ERP_STATUS     = CASE WHEN V_ERP_DO_STATUS = 'C' THEN V_ERP_DO_STATUS ELSE REC.DOC_TYPE END
                 WHERE CONFIRM_ID     = REC.CONFIRM_ID
                ;
            ELSIF REC.DOC_TYPE IN ('C', 'D') THEN
                UPDATE SSP_ANL_SHIP_CONFIRM
                   SET ERP_SO_NO      = CASE WHEN REC.DOC_TYPE = 'C' THEN REC.DOC_NO
                                             ELSE ERP_SO_NO
                                        END
                     , ERP_SO_ITEM_NO = REC.ITEM_NO
                     , ERP_DO_NO      = CASE WHEN REC.DOC_TYPE = 'C' THEN REC.DO_NO
                                             WHEN REC.DOC_TYPE = 'D' THEN CASE WHEN V_ERP_DO_STATUS = 'C' THEN V_ERP_DO_NO ELSE NULL END
                                             ELSE ERP_DO_NO
                                        END
                     , ERP_STATUS     = CASE WHEN V_ERP_DO_STATUS = 'C' THEN V_ERP_DO_STATUS ELSE REC.DOC_TYPE END
                 WHERE CONFIRM_ID     = REC.CONFIRM_ID
                ;
            END IF;
        END LOOP;

        UPDATE XIF_ERP_SHIP_DOC_R_SN
           SET TRANSFER_FLAG = 'Y'
         WHERE TRANSFER_FLAG = 'P'
        ;

        /* IF data  삭제 (90일 이전 데이터 삭제) */
        DELETE
          FROM XIF_ERP_SHIP_DOC_R_SN
         WHERE CREATION_DATE < SYSDATE - 90
        ;
        N_LOG_COUNT := SQL%ROWCOUNT;

        /* 실행 Logic END */
        COMMIT;

        /* TXN LOG */
        V_LOG_TYPE    := 'TXN';
        V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
        V_DESCRIPTION := 'Process Complete...' || ':' || TO_CHAR(D_EVENT_DATE, 'YYYYMMDD');
        D_EVENT_DATE  := SYSDATE;
        PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME, P_LOG_TYPE => V_LOG_TYPE
          , P_LOG_COUNT => N_LOG_COUNT, P_LOG_MESSAGE => V_LOG_MESSAGE, P_DESCRIPTION => V_DESCRIPTION
          , P_EVENT_DATE => D_EVENT_DATE, P_USER_ID => V_BATCH_USER);

    EXCEPTION
        WHEN OTHERS THEN
            ROLLBACK;

            /* ERROR LOG */
            V_LOG_TYPE    := 'ERROR';
            V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);
            V_DESCRIPTION := V_PROGRAM_NAME || 'ERROR_LINE : ';
            D_EVENT_DATE  := SYSDATE;
            PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME, P_LOG_TYPE => V_LOG_TYPE
              , P_LOG_COUNT => N_LOG_COUNT, P_LOG_MESSAGE => V_LOG_MESSAGE, P_DESCRIPTION => V_DESCRIPTION
              , P_EVENT_DATE => D_EVENT_DATE, P_USER_ID => V_BATCH_USER
              , P_IN_PARA_DATA => NULL, P_SQL_ERR_CODE => TO_CHAR(SQLCODE)
              , P_SQL_ERR_MSG => SQLERRM, P_SQL_BACKTRACE => DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);
            RETURN;
    END;

    /* 임시 운영반영시에 주석처리 할것. */
    V_SECS      := ROUND((SYSDATE - V_START_TIME) * 86400);
    V_EXEC_TIME := LPAD(TO_CHAR(TRUNC(V_SECS / 60)), 2, '0') || ':' || LPAD(TO_CHAR(MOD(V_SECS, 60)), 2, '0');

    /* 종료 LOG */
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := '[' || '][' || V_EXEC_TIME || ']';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME, P_LOG_TYPE => V_LOG_TYPE
      , P_LOG_COUNT => N_LOG_COUNT, P_LOG_MESSAGE => V_LOG_MESSAGE, P_DESCRIPTION => V_DESCRIPTION
      , P_EVENT_DATE => D_EVENT_DATE, P_USER_ID => V_BATCH_USER);

END;
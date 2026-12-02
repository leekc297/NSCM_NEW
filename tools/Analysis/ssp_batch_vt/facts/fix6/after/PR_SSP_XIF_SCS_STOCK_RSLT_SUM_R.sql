PROCEDURE         PR_SSP_XIF_SCS_STOCK_RSLT_SUM_R
/*
 * Program ID   : PR_SSP_XIF_SCS_STOCK_RSLT_SUM_R
 * Description  : Packer 재고 I/F
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2020.07.31   KSG            Initial Release [전지 공급 대응력 향상을 위한 SCM 관리 체계 개선]
 * 2024.10.01   KHJ            NERP_SSP
 * 2026.07.06   ZIONEX   [PJ202650304] NextSCM Migration
 * 2026.11.02   ZIONEX   [PJ202650304] AS-IS 대조 조정 - STOCK_DATE · CELL_PACK 빈 값 '/' 대체
 * 2026.11.30   ZIONEX       V_IF_SEQ 길이를 수신 테이블 IF_SEQ 에 맞춤(30 → 50)
 */
AS
  /* LOG 용 변수 설정 */
  V_BATCH_USER    VARCHAR2(150 CHAR) := 'scm_batch';
  V_PROGRAM_NAME  VARCHAR2(150 CHAR) := 'PR_SSP_XIF_SCS_STOCK_RSLT_SUM_R';
  V_LOG_TYPE      VARCHAR2(30 CHAR);   /* START/END/ERROR/... */
  N_LOG_COUNT     NUMBER := 0;
  V_LOG_MESSAGE   VARCHAR2(1000 CHAR);
  V_DESCRIPTION   VARCHAR2(500 CHAR);
  V_EVENT_DATE    DATE;
  V_IF_SEQ        VARCHAR2(50 CHAR);
  N_HISTORY_SEQ   NUMBER;
BEGIN

  /* 시작 LOG */
  V_LOG_TYPE    := 'START';
  V_LOG_MESSAGE := '########## Start of procedure ##########';
  V_DESCRIPTION := '';
  V_EVENT_DATE  := SYSDATE;

  PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, V_EVENT_DATE);

  BEGIN

    BEGIN

      /* 인터페이스 테이블 처리 ROW UPDATE */
      UPDATE XIF_SCS_STOCK_RSLT_SUM_R_SN
         SET PROC_FLAG = 'P'
       WHERE NVL(PROC_FLAG, 'N') = 'N';

      /* 지나간 배치까지 적용하기 위해 Cursor 로 처리 */
      FOR REC IN (
        SELECT IF_SEQ
          FROM XIF_SCS_STOCK_RSLT_SUM_R_SN
         WHERE PROC_FLAG = 'P'
         GROUP BY IF_SEQ
         ORDER BY IF_SEQ ASC
      ) LOOP

          V_IF_SEQ := REC.IF_SEQ;

/*INF-R 적용 이전
            MERGE INTO scm_dnm_scs_stock a
            USING (
                   SELECT    PR_SSP_XIF_SCS_STOCK_RSLT_SUM_R
                        , dbo.FN_GET_PACKER_PLAN_ITEM_ID(v.division_id, v.model_code) AS item_id
                          SELECT --spart AS division_id
                                 ISNULL(division_id, '')             AS division_id
                               , ISNULL(stock_date, CONVERT(CHAR(8), GETDATE()-1, 112))  AS cutoff_date -- stock_date 가 EOH 기준일자임
                               , ISNULL(stock_date, '')              AS stock_date
                         ) v
                   WHERE  division_id             <> ''
                   AND a.model_code      =  b.model_code -- Origin Item Id
               )
                 UPDATE SET

            INSERT (
                    division_id
                  , item_id
                  , stock_date
                   )
                   )
            ;
*/
/*INF-R 적용 이후*/
          MERGE INTO SCM_DNM_SCS_STOCK A
          USING (
                 SELECT /* PR_SSP_XIF_SCS_STOCK_RSLT_SUM_R */
                        V.DIVISION_ID
                      , V.CUTOFF_DATE
                      , V.SCM_SITE_ID
                      , FN_GET_PACKER_PLAN_ITEM_ID(V.DIVISION_ID, V.MODEL_CODE) AS ITEM_ID
                      , V.PACKER_CODE
                      , V.STOCK_DATE
                      , V.CELL_PACK
                      , V.MODEL_CODE
                      , V.STOCK_QTY
                      , V.BAD_QTY
                   FROM (
                        SELECT /* spart AS division_id */
                               DIVISION_ID                                       AS DIVISION_ID
                             , NVL(STOCK_DATE, TO_CHAR(SYSDATE-1, 'YYYYMMDD'))    AS CUTOFF_DATE /* stock_date 가 EOH 기준일자임 */
                             , NVL(X1.NEW_VALUE1, A.PACKER_CODE)                  AS SCM_SITE_ID
                             , NVL(X1.NEW_VALUE1, A.PACKER_CODE)                  AS PACKER_CODE
                             , NVL(STOCK_DATE, '19990101')                        AS STOCK_DATE    --  2026.11.02 ZIONEX
                             , NVL(CELL_PACK, '/')                                AS CELL_PACK    --  2026.11.02 ZIONEX
                             , MODEL_CODE                                         AS MODEL_CODE
                             , NVL(STOCK_QTY, 0)                                  AS STOCK_QTY
                             , NVL(ATTR_05, '0')                                  AS BAD_QTY    /* 비가용 수량 */


                          FROM XIF_SCS_STOCK_RSLT_SUM_R_SN A
                          LEFT OUTER JOIN NERP_CONV_MASTER X1
                            ON X1.CODETYPE = 'SCP_SITE_ID'
                           AND A.PACKER_CODE = X1.OLD_VALUE1
                           AND X1.ATTRIBUTE5 IN ('1ST', '2ND')
                         WHERE IF_SEQ = V_IF_SEQ
                           AND PROC_FLAG = 'P'
                       ) V
                  WHERE DIVISION_ID IS NOT NULL
                    AND SCM_SITE_ID IS NOT NULL
                    AND MODEL_CODE IS NOT NULL
                ) B
          ON (    A.DIVISION_ID = B.DIVISION_ID
                 AND A.CUTOFF_DATE = B.CUTOFF_DATE
                 AND A.SCM_SITE_ID = B.SCM_SITE_ID
                 AND A.MODEL_CODE = B.MODEL_CODE /* Origin Item Id */
                 AND A.CELL_PACK = B.CELL_PACK
             )
          WHEN MATCHED THEN
               UPDATE SET
                           A.STOCK_QTY         =  B.STOCK_QTY
                          , A.ITEM_ID          =  B.ITEM_ID
                          , A.PACKER_CODE      =  B.PACKER_CODE
                          , A.STOCK_DATE       =  B.STOCK_DATE
                          , A.LAST_UPDATED_BY  =  V_BATCH_USER
                          , A.LAST_UPDATE_DATE =  SYSDATE
                          , A.ATTRIBUTE5       =  B.BAD_QTY

          WHEN NOT MATCHED THEN
          INSERT (
                  DIVISION_ID
                , CUTOFF_DATE
                , SCM_SITE_ID
                , ITEM_ID
                , PACKER_CODE
                , STOCK_DATE
                , CELL_PACK
                , MODEL_CODE
                , STOCK_QTY
                , CREATED_BY
                , CREATION_DATE
                , LAST_UPDATED_BY
                , LAST_UPDATE_DATE
                , ATTRIBUTE5
                 )
          VALUES (
                  B.DIVISION_ID
                , B.CUTOFF_DATE
                , B.SCM_SITE_ID
                , B.ITEM_ID
                , B.PACKER_CODE
                , B.STOCK_DATE
                , B.CELL_PACK
                , B.MODEL_CODE
                , B.STOCK_QTY
                , V_BATCH_USER
                , SYSDATE
                , V_BATCH_USER
                , SYSDATE
                , B.BAD_QTY
                 )
          ;

          N_LOG_COUNT := N_LOG_COUNT + SQL%ROWCOUNT;

      END LOOP;

      /* --------------------------------------------------------- */
      /* INSERT LOG */
      /* --------------------------------------------------------- */
      /* SET @n_log_count = @@ROWCOUNT; */
      V_LOG_TYPE    := 'APPEND';
      V_LOG_MESSAGE := 'INSERT INTO scm_dnm_scs_stock';
      V_DESCRIPTION := 'if_seq = ' || V_IF_SEQ;
      V_EVENT_DATE  := SYSDATE;
      PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, V_EVENT_DATE);
            /* --------------------------------------------------------- */

      /* 처리된 row 마킹 */
      UPDATE XIF_SCS_STOCK_RSLT_SUM_R_SN
         SET PROC_FLAG = 'Y'
       WHERE PROC_FLAG = 'P';

      /* IF data  삭제 (90일 이전 데이터 삭제) */
      DELETE
        FROM XIF_SCS_STOCK_RSLT_SUM_R_SN
       WHERE IF_RCV_DATE < SYSDATE - 90;

      IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
        COMMIT;
      END IF;

    END;

  EXCEPTION
    WHEN OTHERS THEN
      IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
        ROLLBACK;
      END IF;
      /* ERROR LOG */
      V_LOG_TYPE    := 'ERROR';
      V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);
      V_DESCRIPTION := SUBSTR('ERROR_LINE : ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 500);
      V_EVENT_DATE  := SYSDATE;
      PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, V_EVENT_DATE
                         , NULL, TO_CHAR(SQLCODE), SUBSTR(SQLERRM, 1, 1000), DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);
  END;

  /* 종료 LOG */
  V_LOG_TYPE    := 'END';
  V_LOG_MESSAGE := '########## END of procedure ##########';
  V_DESCRIPTION := '';
  V_EVENT_DATE  := SYSDATE;
  PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, V_EVENT_DATE);

END;
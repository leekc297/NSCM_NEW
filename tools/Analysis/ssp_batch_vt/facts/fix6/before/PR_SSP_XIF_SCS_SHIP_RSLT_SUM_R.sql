PROCEDURE PR_SSP_XIF_SCS_SHIP_RSLT_SUM_R
/*
 * Program ID   : PR_SSP_XIF_SCS_SHIP_RSLT_SUM_R
 * Description  : Packer 출하실적 I/F
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2020.07.31   KSG            Initial Release [전지 공급 대응력 향상을 위한 SCM 관리 체계 개선]
 * 2021.07.01   SSP Pjt.       Grouping by division_id, scm_site_id, to_site, item_id, ship_date
 * 2021.11.26   SMS            외주 Packer(SCS) I/F 항목 추가
 * 2022.03.18   SMS            Group by confirm_id(ATTR_05) 추가
 * 2024.10.01   KHJ            NERP_SSP
 * 2026.07.06   ZIONEX   [PJ202650304] NextSCM Migration
 */
AS
  /* LOG 용 변수 설정 */
  V_BATCH_USER    VARCHAR2(150 CHAR) := 'scm_batch';
  V_PROGRAM_NAME  VARCHAR2(150 CHAR) := 'PR_SSP_XIF_SCS_SHIP_RSLT_SUM_R';
  V_LOG_TYPE      VARCHAR2(30 CHAR);   /* START/END/ERROR/... */
  N_LOG_COUNT     NUMBER := 0;
  V_LOG_MESSAGE   VARCHAR2(1000 CHAR);
  V_DESCRIPTION   VARCHAR2(500 CHAR);
  V_EVENT_DATE    DATE;
  V_IF_SEQ        VARCHAR2(30 CHAR);
  N_HISTORY_SEQ   NUMBER;
BEGIN

  /* 시작 LOG */
  V_LOG_TYPE    := 'START';
  V_LOG_MESSAGE := '########## Start of procedure ##########';
  V_DESCRIPTION := '';
  V_EVENT_DATE  := SYSDATE;

  PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, V_EVENT_DATE);

  BEGIN


    DELETE FROM GT_XIF_SCS_SHIP_RSLT_SUM_R;

/*INF-R 적용 이전
        INSERT INTO @TAB_XIF_SCS_SHIP_RSLT_SUM_R
                   ([IF_SEQ]
                   ,[IF_TYPE]
                   ,[IF_ID]
                   ,[IF_RCV_DATE]
                   ,[PROC_FLAG]
                   ,[PROC_DATE]
                   ,[PROC_MSG]
                   ,[PACKER_CODE]
                   ,[DIVISION_ID]
                   ,[SHIP_DATE]
                   ,[TO_SITE]
                   ,[PACK_MODEL_CODE]
                   ,[SHIP_QTY]
                   ,[ATTR_01]
                   ,[ATTR_02]
                   ,[ATTR_03]
                   ,[ATTR_04]
                   ,[ATTR_05]
                   ,[ATTR_06]
                   ,[ATTR_07]
                   ,[ATTR_08]
                   ,[ATTR_09]
                   ,[ATTR_10]
                   )
             SELECT
                    R.[IF_SEQ]
                   ,R.[IF_TYPE]
                   ,R.[IF_ID]
                   ,R.[IF_RCV_DATE]
                   ,R.[PROC_FLAG]
                   ,R.[PROC_DATE]
                   ,R.[PROC_MSG]
                   ,R.[PACKER_CODE]
                   ,R.[DIVISION_ID]
                   ,R.[SHIP_DATE]
                   ,R.[TO_SITE]
                   ,R.[PACK_MODEL_CODE]
                   ,R.[SHIP_QTY]
                   ,R.[ATTR_01]
                   ,R.[ATTR_02]
                   ,R.[ATTR_03]
                   ,R.[ATTR_04]
                   ,R.[ATTR_05]
                   ,R.[ATTR_06]
                   ,R.[ATTR_07]
                   ,R.[ATTR_08]
                   ,R.[ATTR_09]
                   ,R.[ATTR_10]
               FROM (
                    SELECT S.[IF_SEQ]
                          ,S.[IF_TYPE]
                          ,S.[IF_ID]
                          ,S.[IF_RCV_DATE]
                          ,S.[PROC_FLAG]
                          ,S.[PROC_DATE]
                          ,S.[PROC_MSG]
                          ,S.[PACKER_CODE]
                          ,S.[DIVISION_ID]
                          ,S.[SHIP_DATE]
                          ,S.[TO_SITE]
                          ,S.[PACK_MODEL_CODE]
                          ,S.[SHIP_QTY]
                          ,S.[ATTR_01]
                          ,S.[ATTR_02]
                          ,S.[ATTR_03]
                          ,S.[ATTR_04]
                          ,S.[ATTR_05]
                          ,S.[ATTR_06]
                          ,S.[ATTR_07]
                          ,S.[ATTR_08]
                          ,S.[ATTR_09]
                          ,S.[ATTR_10]
                          ,RANK() OVER(PARTITION BY S.PACKER_CODE, S.DIVISION_ID, S.SHIP_DATE, S.TO_SITE, S.PACK_MODEL_CODE, S.ATTR_05, S.ATTR_01 ORDER BY S.IF_SEQ DESC) AS RANK
                      FROM [dbo].[XIF_SCS_SHIP_RSLT_SUM_R_SN] AS S WITH(NOLOCK)
                           JOIN ( SELECT PACKER_CODE, DIVISION_ID, SHIP_DATE, TO_SITE, PACK_MODEL_CODE, ATTR_05
                                FROM [dbo].[XIF_SCS_SHIP_RSLT_SUM_R_SN] WITH(NOLOCK)
                                   WHERE 1 = 1
                                     AND ISNULL(PROC_FLAG,	'N') = 'N'
                                     AND IF_RCV_DATE <= dateadd(minute, -5, getdate())  --interface 잘리는 현상 방지
                                   GROUP BY
                                     PACKER_CODE, DIVISION_ID, SHIP_DATE, TO_SITE, PACK_MODEL_CODE, ATTR_05
                                ) AS T
                        ON T.PACKER_CODE		= S.PACKER_CODE
                       AND T.DIVISION_ID		= S.DIVISION_ID
                       AND T.SHIP_DATE			= S.SHIP_DATE
                       AND T.TO_SITE			= S.TO_SITE
                       AND T.PACK_MODEL_CODE	= S.PACK_MODEL_CODE
                       AND T.ATTR_05			= S.ATTR_05
                     WHERE 1 = 1
                    ) AS R
              WHERE R.RANK = 1
                  ORDER BY
                    IF_SEQ
                ;
*/
/*INF-R 적용 이후*/
    INSERT INTO GT_XIF_SCS_SHIP_RSLT_SUM_R
               ( IF_SEQ
               , IF_TYPE
               , IF_ID
               , IF_RCV_DATE
               , PROC_FLAG
               , PROC_DATE
               , PROC_MSG
               , PACKER_CODE
               , DIVISION_ID
               , SHIP_DATE
               , TO_SITE
               , PACK_MODEL_CODE
               , SHIP_QTY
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
               )
    WITH TEMP_XIF_SCS_SHIP_RSLT_SUM_R AS (
        SELECT IF_SEQ, IF_TYPE, IF_ID, IF_RCV_DATE, PROC_FLAG, PROC_DATE, PROC_MSG
             , NVL(X1.NEW_VALUE1, PACKER_CODE) AS PACKER_CODE
             , DIVISION_ID, SHIP_DATE
             , NVL(X2.NEW_VALUE1, TO_SITE) AS TO_SITE
             , PACK_MODEL_CODE, SHIP_QTY
             , ATTR_01, ATTR_02, ATTR_03, ATTR_04, ATTR_05
             , ATTR_06, ATTR_07, ATTR_08, ATTR_09, ATTR_10


        FROM XIF_SCS_SHIP_RSLT_SUM_R_SN A
        LEFT OUTER JOIN  NERP_CONV_MASTER X1
        ON  X1.CODETYPE = 'SCP_SITE_ID'
        AND A.PACKER_CODE = X1.OLD_VALUE1
        AND X1.ATTRIBUTE5 IN ('1ST','2ND')
        LEFT OUTER JOIN  NERP_CONV_MASTER X2
        ON  X2.CODETYPE = 'END_CUSTOMER_ID'
        AND A.TO_SITE = X2.OLD_VALUE1
        AND X2.ATTRIBUTE5 IN ('1ST','2ND')
    )
    SELECT
           R.IF_SEQ
         , R.IF_TYPE
         , R.IF_ID
         , R.IF_RCV_DATE
         , R.PROC_FLAG
         , R.PROC_DATE
         , R.PROC_MSG
         , R.PACKER_CODE
         , R.DIVISION_ID
         , R.SHIP_DATE
         , R.TO_SITE
         , R.PACK_MODEL_CODE
         , R.SHIP_QTY
         , R.ATTR_01
         , R.ATTR_02
         , R.ATTR_03
         , R.ATTR_04
         , R.ATTR_05
         , R.ATTR_06
         , R.ATTR_07
         , R.ATTR_08
         , R.ATTR_09
         , R.ATTR_10
      FROM (
           SELECT S.IF_SEQ
                , S.IF_TYPE
                , S.IF_ID
                , S.IF_RCV_DATE
                , S.PROC_FLAG
                , S.PROC_DATE
                , S.PROC_MSG
                , S.PACKER_CODE
                , S.DIVISION_ID
                , S.SHIP_DATE
                , S.TO_SITE
                , S.PACK_MODEL_CODE
                , S.SHIP_QTY
                , S.ATTR_01
                , S.ATTR_02
                , S.ATTR_03
                , S.ATTR_04
                , S.ATTR_05
                , S.ATTR_06
                , S.ATTR_07
                , S.ATTR_08
                , S.ATTR_09
                , S.ATTR_10
                , RANK() OVER(PARTITION BY S.PACKER_CODE, S.DIVISION_ID, S.SHIP_DATE, S.TO_SITE, S.PACK_MODEL_CODE, S.ATTR_05, S.ATTR_01 ORDER BY S.IF_SEQ DESC) AS RANK
             FROM TEMP_XIF_SCS_SHIP_RSLT_SUM_R S
                    , ( SELECT PACKER_CODE, DIVISION_ID, SHIP_DATE, TO_SITE, PACK_MODEL_CODE, ATTR_05
                         FROM TEMP_XIF_SCS_SHIP_RSLT_SUM_R
                        WHERE 1 = 1
                          AND NVL(PROC_FLAG, 'N') = 'N'
                          AND IF_RCV_DATE <= SYSDATE - 5/1440  /* interface 잘리는 현상 방지 */
                        GROUP BY
                              PACKER_CODE, DIVISION_ID, SHIP_DATE, TO_SITE, PACK_MODEL_CODE, ATTR_05
                       ) T
            WHERE 1 = 1
              AND T.PACKER_CODE     = S.PACKER_CODE
              AND T.DIVISION_ID     = S.DIVISION_ID
              AND T.SHIP_DATE       = S.SHIP_DATE
              AND T.TO_SITE         = S.TO_SITE
              AND T.PACK_MODEL_CODE = S.PACK_MODEL_CODE
              AND T.ATTR_05         = S.ATTR_05
           ) R
     WHERE R.RANK = 1
     ORDER BY
           IF_SEQ
        ;

    MERGE INTO SCM_DNM_SCS_SHIP_RESULT A
    USING (
          SELECT /* PR_SSP_XIF_SCS_SHIP_RSLT_SUM_R */
                 V.DIVISION_ID
               , V.CUTOFF_DATE
               , V.SCM_SITE_ID
               , FN_GET_PACKER_PLAN_ITEM_ID(V.DIVISION_ID, V.PACK_MODEL_CODE) AS ITEM_ID
               , V.PACKER_CODE
               , V.SHIP_DATE
               , V.TO_SITE
               , V.PACK_MODEL_CODE
               , V.SHIP_QTY
               , V.CNFM_ID
               , V.SHIP_TO
               , V.TRANS_MODE
               , V.INCOTERMS
            FROM (
                 SELECT
                        DIVISION_ID
                      , TO_CHAR(SYSDATE-1, 'YYYYMMDD')      AS CUTOFF_DATE /* 실제로는 의미 없음 */
                      , PACKER_CODE							AS SCM_SITE_ID
                      , PACKER_CODE
                      , SHIP_DATE
                      , TO_SITE
                      , PACK_MODEL_CODE
                      , SUM(NVL(SHIP_QTY, 0))               AS SHIP_QTY
                      , ATTR_05								AS CNFM_ID
                      , MAX(ATTR_04)                        AS SHIP_TO		/* 기존 I/F 되던 항목이었음. 빠져서 추가 */
                      , MAX(ATTR_08)                        AS TRANS_MODE
                      , MAX(ATTR_09)                        AS INCOTERMS
                   FROM GT_XIF_SCS_SHIP_RSLT_SUM_R
                  WHERE 1 = 1
                    AND PACKER_CODE     IS NOT NULL
                    AND DIVISION_ID	    IS NOT NULL
                    AND SHIP_DATE	    IS NOT NULL
                    AND TO_SITE		    IS NOT NULL
                    AND PACK_MODEL_CODE IS NOT NULL
                  GROUP BY
                        PACKER_CODE
                      , DIVISION_ID
                      , SHIP_DATE
                      , TO_SITE
                      , PACK_MODEL_CODE
                      , ATTR_05
                 ) V
          ) B
       ON ( A.DIVISION_ID			= B.DIVISION_ID
      AND A.SCM_SITE_ID			= B.SCM_SITE_ID
      AND A.PACK_MODEL_CODE		= B.PACK_MODEL_CODE /* ORIGIN ITEM ID */
      AND A.SHIP_DATE			= B.SHIP_DATE
      AND A.TO_SITE				= B.TO_SITE
      AND A.ATTRIBUTE5          = B.CNFM_ID )
    WHEN MATCHED THEN
         UPDATE
            SET A.CUTOFF_DATE	    =  B.CUTOFF_DATE
               ,A.SHIP_QTY			=  B.SHIP_QTY
               ,A.ITEM_ID			=  B.ITEM_ID
               ,A.LAST_UPDATED_BY	=  V_BATCH_USER
               ,A.LAST_UPDATE_DATE	=  SYSDATE
               ,A.ATTRIBUTE4        =  B.SHIP_TO
               ,A.ATTRIBUTE8        =  B.TRANS_MODE
               ,A.ATTRIBUTE9        =  B.INCOTERMS
    WHEN NOT MATCHED THEN
    INSERT (
           DIVISION_ID
         , CUTOFF_DATE
         , SCM_SITE_ID
         , ITEM_ID
         , PACKER_CODE
         , SHIP_DATE
         , TO_SITE
         , PACK_MODEL_CODE
         , SHIP_QTY
         , CREATED_BY
         , CREATION_DATE
         , LAST_UPDATED_BY
         , LAST_UPDATE_DATE
         , ATTRIBUTE5
         , ATTRIBUTE4
         , ATTRIBUTE8
         , ATTRIBUTE9
           )
    VALUES (
           B.DIVISION_ID
         , B.CUTOFF_DATE
         , B.SCM_SITE_ID
         , B.ITEM_ID
         , B.PACKER_CODE
         , B.SHIP_DATE
         , B.TO_SITE
         , B.PACK_MODEL_CODE
         , B.SHIP_QTY
         , V_BATCH_USER
         , SYSDATE
         , V_BATCH_USER
         , SYSDATE
         , B.CNFM_ID
         , B.SHIP_TO
         , B.TRANS_MODE
         , B.INCOTERMS
           )
    ;

    N_LOG_COUNT := SQL%ROWCOUNT;

    /* --------------------------------------------------------- */
    /* INSERT LOG */
    /* --------------------------------------------------------- */
    /* SET @n_log_count = @@ROWCOUNT; */
    V_LOG_TYPE    := 'APPEND';
    V_LOG_MESSAGE := 'INSERT INTO scm_dnm_scs_ship_result';
    V_DESCRIPTION := 'if_seq = ' || V_IF_SEQ;
    V_EVENT_DATE  := SYSDATE;
    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, V_EVENT_DATE);
    /* --------------------------------------------------------- */

    /* 처리된 row 마킹 */
    UPDATE XIF_SCS_SHIP_RSLT_SUM_R_SN T
       SET T.PROC_FLAG = 'Y'
         , T.PROC_DATE = SYSDATE
     WHERE EXISTS ( SELECT 1
                      FROM GT_XIF_SCS_SHIP_RSLT_SUM_R F
                     WHERE F.IF_SEQ = T.IF_SEQ
                       AND F.PROC_FLAG = 'N' );

    /* IF data  삭제 (90일 이전 데이터 삭제) */
    DELETE
      FROM XIF_SCS_SHIP_RSLT_SUM_R_SN
     WHERE IF_RCV_DATE < SYSDATE - 90;


    IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
      COMMIT;
    END IF;

  EXCEPTION
    WHEN OTHERS THEN
      /* IF @@TRANCOUNT > 0 */
      /* BEGIN */
      /* ROLLBACK; */
      /* END; */

      /* ERROR LOG */
      V_LOG_TYPE    := 'ERROR';
      V_LOG_MESSAGE := SQLERRM;
      V_DESCRIPTION := SUBSTR('ERROR_LINE : ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 500);
      V_EVENT_DATE  := SYSDATE;
      PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, V_EVENT_DATE
                         , NULL, TO_CHAR(SQLCODE), SQLERRM, DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);

  END;

  /* 종료 LOG */
  V_LOG_TYPE    := 'END';
  V_LOG_MESSAGE := '########## END of procedure ##########';
  V_DESCRIPTION := '';
  V_EVENT_DATE  := SYSDATE;
  PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, V_EVENT_DATE);

END;
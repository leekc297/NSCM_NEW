PROCEDURE         PR_SSP_XIF_SCS_ASSY_RSLT_SUM_R
/*
 * Program ID   : PR_SSP_XIF_SCS_ASSY_RSLT_SUM_R
 * Description  : Packer 생산실적 I/F
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2020.07.31   KSG            Initial Release [전지 공급 대응력 향상을 위한 SCM 관리 체계 개선]
 * 2022.05.23   LWY            PJ20209643 LGES Digital SCM Level.3 달성을 위한 개선 (Phase.2) - ESS 팩(82) 생산실적 조립 → 포장 기준 변경
                                 - division_id <> '82' :: 기존로직 적용
                                 - division_id =  '82' :: prod_date < 20220517    // 20220517 : LineID (Attribute1) 가 제대로 i/f 되기 시작한 날짜
                                 - Call PR_SSP_XIF_SCS_BOX_RSLT_SUM_R
 * 2022.08.24   LWY            PJ20216994 / LGES Digital SCM 3 Level 가속화를 위한 개선 Phase 2 - 소형 외주 생산실적 기준 변경
                                 - lookUp (조립실적 생산기준 Packer) 기준 변경
 * 2024.10.01   KHJ            NERP_SSP
 * 2026.07.06   ZIONEX   [PJ202650304] NextSCM Migration
 * 2026.11.02   ZIONEX   [PJ202650304] AS-IS 대조 조정 - LINE_ID · PROD_DATE 빈 값 '/' 대체, MERGE 키 이관 NULL 행 일치 처리
 * 2026.11.30   ZIONEX       V_IF_SEQ 길이를 수신 테이블 IF_SEQ 에 맞춤(30 → 50)
 */
AS
  /* LOG 용 변수 설정 */
  V_BATCH_USER    VARCHAR2(150 CHAR) := 'scm_batch';
  V_PROGRAM_NAME  VARCHAR2(150 CHAR) := 'PR_SSP_XIF_SCS_ASSY_RSLT_SUM_R';
  V_LOG_TYPE      VARCHAR2(30 CHAR);   /* START/END/ERROR/... */
  N_LOG_COUNT     NUMBER := 0;
  V_LOG_MESSAGE   VARCHAR2(1000 CHAR);
  V_DESCRIPTION   VARCHAR2(500 CHAR);
  V_EVENT_DATE    DATE;
  V_IF_SEQ        VARCHAR2(50 CHAR);
  N_HISTORY_SEQ   NUMBER;

  V_PROD_DATE     VARCHAR2(8 CHAR) := '20220517';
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
      UPDATE XIF_SCS_ASSY_RSLT_SUM_R_SN
         SET PROC_FLAG = 'P'
       WHERE NVL(PROC_FLAG, 'N') = 'N';

      /* 지나간 배치까지 적용하기 위해 Cursor 로 처리 */
   /* DECLARE CUR_SCS_PROD_RESULT CURSOR FOR */
   /* SELECT if_seq */
   /* FROM   xif_scs_assy_rslt_sum_r_sn WITH(NOLOCK) */
   /* WHERE  proc_flag = 'P' */
      /* AND    DIVISION_ID in ('40','81') */
   /* GROUP BY if_seq */
   /* ORDER BY if_seq ASC; */

/* INF-R 적용 이전

        select a.if_seq
        from   xif_scs_assy_rslt_sum_r_sn a with(nolock)
               join scm_adm_lookup_master_detail b (nolock)
                 on a.division_id = b.segment1
                and a.packer_code = b.segment2
                and b.LOOKUP_TYPE = 'SCS_ASSY_PACKER'
        where  1 = 1
        and    a.proc_flag = 'P'
        group by a.if_seq
        order by a.if_seq ASC;
*/
/* INF-R 적용 이후 */
      FOR REC IN (


        /* 외부 INNER JOIN SCM_ADM_LOOKUP_MASTER_DETAIL B → 콤마조인 + WHERE 로 CNS 변환.  */
        SELECT A.IF_SEQ
          FROM (
                SELECT IF_SEQ, DIVISION_ID
                     , NVL(X1.NEW_VALUE1, PACKER_CODE) AS PACKER_CODE
                     , PROC_FLAG
                  FROM XIF_SCS_ASSY_RSLT_SUM_R_SN A
                  LEFT OUTER JOIN NERP_CONV_MASTER X1
                    ON X1.CODETYPE = 'SCP_SITE_ID'
                   AND A.PACKER_CODE = X1.OLD_VALUE1
                   AND X1.ATTRIBUTE5 IN ('1ST', '2ND')
               ) A
             , SCM_ADM_LOOKUP_MASTER_DETAIL B
         WHERE 1 = 1
           AND A.DIVISION_ID = B.SEGMENT1
           AND A.PACKER_CODE = B.SEGMENT2
           AND B.LOOKUP_TYPE = 'SCS_ASSY_PACKER'
           AND A.PROC_FLAG = 'P'
         GROUP BY A.IF_SEQ
         ORDER BY A.IF_SEQ ASC
      ) LOOP

          V_IF_SEQ := REC.IF_SEQ;

/*INF-R 적용 이전
            MERGE INTO scm_dnm_scs_prod_result a
            USING (
                   SELECT    PR_SSP_XIF_SCS_ASSY_RSLT_SUM_R
                        , dbo.FN_GET_PACKER_PLAN_ITEM_ID(v.division_id, v.pack_model_code) AS item_id
                   FROM  (
                          SELECT --spart AS division_id
                                 ISNULL(division_id, '')             AS division_id
                               , CONVERT(CHAR(8), GETDATE()-1, 112)  AS cutoff_date -- 실제로는 의미 없음
                               , ISNULL(packer_code, '')             AS packer_code
                               , ISNULL(line_id, '')                 AS line_id
                               , ISNULL(prod_date, '')               AS prod_date
                          FROM   xif_scs_assy_rslt_sum_r_sn  WITH(NOLOCK)
                          AND    proc_flag = 'P'
                          --AND    DIVISION_ID in ('40','81')
                         ) v
                   WHERE  division_id                 <> ''
                  ) b
            ON (       a.division_id     =  b.division_id
                   --AND a.cutoff_date   =  b.cutoff_date
                   AND a.pack_model_code =  b.pack_model_code -- Origin Item Id
                   --AND a.line_id       =  b.line_id
               )
                 UPDATE SET
                             a.cutoff_date      =  b.cutoff_date
                            ,a.packer_code      =  b.packer_code
            INSERT (
                    division_id
                  , cutoff_date
                  , item_id
                  , packer_code
                  , line_id
                  , prod_date
                   )
                  , b.cutoff_date
                  , b.line_id
                   )
            ;
*/

/*INF-R 적용 이후*/
          MERGE INTO SCM_DNM_SCS_PROD_RESULT A
          USING (
                 SELECT /* PR_SSP_XIF_SCS_ASSY_RSLT_SUM_R */
                        V.DIVISION_ID
                      , V.CUTOFF_DATE
                      , V.SCM_SITE_ID
                      , FN_GET_PACKER_PLAN_ITEM_ID(V.DIVISION_ID, V.PACK_MODEL_CODE) AS ITEM_ID
                      , V.PACKER_CODE
                      , V.PACK_MODEL_CODE
                      , V.LINE_ID
                      , V.PROD_DATE
                      , V.PROD_QTY
                      , V.DEFECT_QTY
                 FROM  (
                        SELECT /* spart AS division_id */
                               DIVISION_ID                          AS DIVISION_ID
                             , TO_CHAR(SYSDATE-1, 'YYYYMMDD')        AS CUTOFF_DATE /* 실제로는 의미 없음 */
                             , NVL(X1.NEW_VALUE1, PACKER_CODE)       AS SCM_SITE_ID
                             , NVL(X1.NEW_VALUE1, PACKER_CODE)       AS PACKER_CODE
                             , PACK_MODEL_CODE                       AS PACK_MODEL_CODE
                             , NVL(LINE_ID, '/')                     AS LINE_ID    --  2026.11.02 ZIONEX
                             , NVL(PROD_DATE,'19990101')             AS PROD_DATE  --  2026.11.02 ZIONEX
                             , NVL(PROD_QTY, 0)                      AS PROD_QTY
                             , NVL(DEFECT_QTY, 0)                    AS DEFECT_QTY


                        FROM   XIF_SCS_ASSY_RSLT_SUM_R_SN  A
                          LEFT OUTER JOIN  NERP_CONV_MASTER X1
                          ON  X1.CODETYPE = 'SCP_SITE_ID'
                          AND A.PACKER_CODE = X1.OLD_VALUE1
                          AND X1.ATTRIBUTE5 IN ('1ST','2ND')
                        WHERE  IF_SEQ    = V_IF_SEQ
                        AND    PROC_FLAG = 'P'
                        /* AND    DIVISION_ID in ('40','81') */
                       ) V
                 WHERE  DIVISION_ID     IS NOT NULL
                 AND    SCM_SITE_ID     IS NOT NULL
                 AND    PACK_MODEL_CODE IS NOT NULL
                ) B
          ON (    A.DIVISION_ID     =  B.DIVISION_ID
                 /* AND A.CUTOFF_DATE    =  B.CUTOFF_DATE */
                 AND A.SCM_SITE_ID  =  B.SCM_SITE_ID
                 AND A.PACK_MODEL_CODE =  B.PACK_MODEL_CODE /* Origin Item Id */
                 /* AND A.LINE_ID        =  B.LINE_ID */
                 AND NVL(A.LINE_ID, '/') =  B.LINE_ID    --  2026.11.02 ZIONEX
                 AND A.PROD_DATE      =  B.PROD_DATE
             )
          WHEN MATCHED THEN
               UPDATE SET
                           A.CUTOFF_DATE     =  B.CUTOFF_DATE
                          , A.PROD_QTY   =  B.PROD_QTY
                          , A.DEFECT_QTY       =  B.DEFECT_QTY
                          , A.ITEM_ID          =  B.ITEM_ID
                          , A.PACKER_CODE      =  B.PACKER_CODE
                          , A.LAST_UPDATED_BY =  V_BATCH_USER
                          , A.LAST_UPDATE_DATE =  SYSDATE
          WHEN NOT MATCHED THEN
          INSERT (
                  DIVISION_ID
                , CUTOFF_DATE
                , SCM_SITE_ID
                , ITEM_ID
                , PACKER_CODE
                , PACK_MODEL_CODE
                , LINE_ID
                , PROD_DATE
                , PROD_QTY
                , DEFECT_QTY
                , CREATED_BY
                , CREATION_DATE
                , LAST_UPDATED_BY
                , LAST_UPDATE_DATE
                 )
          VALUES (
                  B.DIVISION_ID
                , B.CUTOFF_DATE
                , B.SCM_SITE_ID
                , B.ITEM_ID
                , B.PACKER_CODE
                , B.PACK_MODEL_CODE
                , B.LINE_ID
                , B.PROD_DATE
                , B.PROD_QTY
                , B.DEFECT_QTY
                , V_BATCH_USER
                , SYSDATE
                , V_BATCH_USER
                , SYSDATE
                 )
          ;

          N_LOG_COUNT := N_LOG_COUNT + SQL%ROWCOUNT;

      END LOOP;

      /* -------------------------------------------------------- */
      /* DIVISION_ID = '82' :: prod_date < 20220517 */
      /* -------------------------------------------------------- */
      N_LOG_COUNT := 0;   /* init */

      /* 지나간 배치까지 적용하기 위해 Cursor 로 처리 */
/* INF-R 적용 이후 */
      FOR REC IN (
        SELECT IF_SEQ
        FROM   XIF_SCS_ASSY_RSLT_SUM_R_SN
        WHERE  1 = 1
        AND    PROC_FLAG = 'P'
        AND    DIVISION_ID = '82'
        AND    PROD_DATE < V_PROD_DATE     /* LINE_ID 가 정상 IF 되는 일자 */
        GROUP BY IF_SEQ
        ORDER BY IF_SEQ ASC
      ) LOOP

          V_IF_SEQ := REC.IF_SEQ;

/* INF-R 적용 이전
            -- lwy test table : 395
            MERGE INTO scm_dnm_scs_prod_result a
            USING (
                   SELECT    PR_SSP_XIF_SCS_ASSY_RSLT_SUM_R
                        , dbo.FN_GET_PACKER_PLAN_ITEM_ID(v.division_id, v.pack_model_code) AS item_id
                   FROM  (
                          SELECT --spart AS division_id
                                 ISNULL(division_id, '')             AS division_id
                               , CONVERT(CHAR(8), GETDATE()-1, 112)  AS cutoff_date -- 실제로는 의미 없음
                               , ISNULL(packer_code, '')             AS packer_code
                               , ISNULL(line_id, '')                 AS line_id
                               , ISNULL(prod_date, '')               AS prod_date
                          FROM   xif_scs_assy_rslt_sum_r_sn  WITH(NOLOCK)
                          WHERE  1 = 1
                          AND    proc_flag = 'P'
                          AND    DIVISION_ID = '82'
                          AND    PROD_DATE < @v_prod_date
                         ) v
                   WHERE  division_id                 <> ''
                  ) b
            ON (       a.division_id     =  b.division_id
                   --AND a.cutoff_date   =  b.cutoff_date
                   AND a.pack_model_code =  b.pack_model_code -- Origin Item Id
                   AND a.line_id         =  b.line_id
               )
                 UPDATE SET
                             a.cutoff_date      =  b.cutoff_date
                            ,a.packer_code      =  b.packer_code
            INSERT (
                    division_id
                  , cutoff_date
                  , item_id
                  , packer_code
                  , line_id
                  , prod_date
                   )
                  , b.cutoff_date
                  , b.line_id
                   )
            ;
*/

/* INF-R 적용 이후 */
          /* lwy test table : 395 */
          MERGE INTO SCM_DNM_SCS_PROD_RESULT A
          USING (
                 SELECT /* PR_SSP_XIF_SCS_ASSY_RSLT_SUM_R */
                        V.DIVISION_ID
                      , V.CUTOFF_DATE
                      , V.SCM_SITE_ID
                      , FN_GET_PACKER_PLAN_ITEM_ID(V.DIVISION_ID, V.PACK_MODEL_CODE) AS ITEM_ID
                      , V.PACKER_CODE
                      , V.PACK_MODEL_CODE
                      , V.LINE_ID
                      , V.PROD_DATE
                      , V.PROD_QTY
                      , V.DEFECT_QTY
                 FROM  (
                        SELECT /* spart AS division_id */
                               DIVISION_ID                          AS DIVISION_ID
                             , TO_CHAR(SYSDATE-1, 'YYYYMMDD')        AS CUTOFF_DATE /* 실제로는 의미 없음 */
                             , NVL(X1.NEW_VALUE1, PACKER_CODE)       AS SCM_SITE_ID
                             , NVL(X1.NEW_VALUE1, PACKER_CODE)       AS PACKER_CODE
                             , PACK_MODEL_CODE                       AS PACK_MODEL_CODE
                             , NVL(LINE_ID, '/')                     AS LINE_ID    --  2026.11.02 ZIONEX
                             , NVL(PROD_DATE,'19990101')             AS PROD_DATE  --  2026.11.02 ZIONEX
                             , NVL(PROD_QTY, 0)                      AS PROD_QTY
                             , NVL(DEFECT_QTY, 0)                    AS DEFECT_QTY


                        FROM   XIF_SCS_ASSY_RSLT_SUM_R_SN A
                          LEFT OUTER JOIN  NERP_CONV_MASTER X1
                          ON  X1.CODETYPE = 'SCP_SITE_ID'
                          AND A.PACKER_CODE = X1.OLD_VALUE1
                          AND X1.ATTRIBUTE5 IN ('1ST','2ND')
                        WHERE  1 = 1
                        AND    IF_SEQ    = V_IF_SEQ
                        AND    PROC_FLAG = 'P'
                        AND    DIVISION_ID = '82'
                        AND    PROD_DATE < V_PROD_DATE
                       ) V
                 WHERE  DIVISION_ID     IS NOT NULL
                 AND    SCM_SITE_ID     IS NOT NULL
                 AND    PACK_MODEL_CODE IS NOT NULL
                ) B
          ON (    A.DIVISION_ID     =  B.DIVISION_ID
                 /* AND A.CUTOFF_DATE    =  B.CUTOFF_DATE */
                 AND A.SCM_SITE_ID  =  B.SCM_SITE_ID
                 AND A.PACK_MODEL_CODE =  B.PACK_MODEL_CODE /* Origin Item Id */
                 AND NVL(A.LINE_ID, '/') =  B.LINE_ID    --  2026.11.02 ZIONEX
                 AND A.PROD_DATE      =  B.PROD_DATE
             )
          WHEN MATCHED THEN
               UPDATE SET
                           A.CUTOFF_DATE     =  B.CUTOFF_DATE
                          , A.PROD_QTY   =  B.PROD_QTY
                          , A.DEFECT_QTY       =  B.DEFECT_QTY
                          , A.ITEM_ID          =  B.ITEM_ID
                          , A.PACKER_CODE      =  B.PACKER_CODE
                          , A.LAST_UPDATED_BY =  V_BATCH_USER
                          , A.LAST_UPDATE_DATE =  SYSDATE
          WHEN NOT MATCHED THEN
          INSERT (
                  DIVISION_ID
                , CUTOFF_DATE
                , SCM_SITE_ID
                , ITEM_ID
                , PACKER_CODE
                , PACK_MODEL_CODE
                , LINE_ID
                , PROD_DATE
                , PROD_QTY
                , DEFECT_QTY
                , CREATED_BY
                , CREATION_DATE
                , LAST_UPDATED_BY
                , LAST_UPDATE_DATE
                 )
          VALUES (
                  B.DIVISION_ID
                , B.CUTOFF_DATE
                , B.SCM_SITE_ID
                , B.ITEM_ID
                , B.PACKER_CODE
                , B.PACK_MODEL_CODE
                , B.LINE_ID
                , B.PROD_DATE
                , B.PROD_QTY
                , B.DEFECT_QTY
                , V_BATCH_USER
                , SYSDATE
                , V_BATCH_USER
                , SYSDATE
                 )
          ;

          N_LOG_COUNT := N_LOG_COUNT + SQL%ROWCOUNT;

      END LOOP;

      /* --------------------------------------------------------- */
      /* INSERT LOG */
      /* --------------------------------------------------------- */
      /* SET @n_log_count = @@ROWCOUNT; */
      V_LOG_TYPE    := 'APPEND';
      V_LOG_MESSAGE := 'INSERT INTO scm_dnm_scs_prod_result';
      V_DESCRIPTION := 'if_seq = ' || V_IF_SEQ;
      V_EVENT_DATE  := SYSDATE;
      PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, V_EVENT_DATE);
            /* --------------------------------------------------------- */

      /* 처리된 row 마킹 */
      UPDATE XIF_SCS_ASSY_RSLT_SUM_R_SN
      SET    PROC_FLAG = 'Y'
      WHERE  PROC_FLAG = 'P';

      /* IF data  삭제 (90일 이전 데이터 삭제) */
      DELETE
        FROM XIF_SCS_ASSY_RSLT_SUM_R_SN
       WHERE IF_RCV_DATE < SYSDATE - 90;

      IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
        COMMIT;
      END IF;

    END;

    /* --------------------------------------------------------- */
    /* Call PR_SSP_XIF_SCS_BOX_RSLT_SUM_R */
    /* --------------------------------------------------------- */

    PR_SSP_XIF_SCS_BOX_RSLT_SUM_R;

    /* SET @n_log_count = @@ROWCOUNT; */
    V_LOG_TYPE    := 'APPEND';
    V_LOG_MESSAGE := 'INSERT INTO scm_dnm_scs_prod_result (Box)';
    V_DESCRIPTION := 'Box Result ';
    V_EVENT_DATE  := SYSDATE;
    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, V_EVENT_DATE);

  EXCEPTION
    WHEN OTHERS THEN
      IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
        ROLLBACK;
      END IF;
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
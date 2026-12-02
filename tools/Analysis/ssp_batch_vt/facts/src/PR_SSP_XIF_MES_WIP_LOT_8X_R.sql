PROCEDURE PR_SSP_XIF_MES_WIP_LOT_8X_R
/*
 * Program ID   : PR_SSP_XIF_MES_WIP_LOT_8X_R
 * Description  : 소형MES LOT 재고 정보 I/F 수신 반영(Every 10 min)
 * OutTable     : XIF_MES_WIP_LOT_R --> SSP_DNM_GMES_STOCK_8X
 * Execute      :
 * Program History
 *===================================================================================================
 * Date         In Charge      Description
 *===================================================================================================
 * 20210901     SSP Pjt.       Create.
 * 20230829     jilee          MODEL_ID 사용을 위해 ATTRIBUTE5 저장
 * 20241001     KHJ            NERP_SSP
 * 2026.07.06   ZIONEX         [PJ202650304] NextSCM Migration
 *                              XIF_MES_WIP_LOT_R_SN / XIF_MES_WIP_BOXLOT_R_SN / SCM_MST_FACTORY_SN
 *                              @XIF_MES_WIP_LOT_R   테이블변수 -> GTT GT_XIF_MES_WIP_LOT_R.
 *                              CROSS APPLY dbo.STRING_SPLIT(ATTRIBUTE2,',')(token) -> , TABLE(STRING_SPLIT(..)) S
 *                              상관 UPDATE XIF ... FROM JOIN @XIF -> 상관 UPDATE + EXISTS(SET 상수 -> 결정성 OK).
 *                              MERGE ON키(ITEM_ID)를 As-Is UPDATE SET(M.ITEM_ID=F.ITEM_ID)에서 갱신 ->
 *                              naked 결과셋 SELECT 없음 -> OUT 커서 미추가. INF-R 적용 이전 死주석 블록 전수보존.)
 *
 */
IS
    /* LOG 용 변수 설정 */
    V_BATCH_USER    VARCHAR2(150 CHAR)  := 'scp_batch';
    V_PROGRAM_NAME  VARCHAR2(150 CHAR)  := 'PR_SSP_XIF_MES_WIP_LOT_8X_R';
    V_LOG_TYPE      VARCHAR2(30 CHAR);   /* START/END/ERROR/... */
    N_LOG_COUNT     NUMBER := 0;
    V_LOG_MESSAGE   VARCHAR2(1000 CHAR);
    V_DESCRIPTION   VARCHAR2(500 CHAR);      /* ▶ 상세설명 */
    V_TABLE_ID      VARCHAR2(150 CHAR)  := 'SSP_DNM_GMES_STOCK_8X'; /* ▶ 테이블 필수 */
    D_EVENT_DATE    DATE;

    /* 임시 실행시간 확인용 (As-Is @v_start_time / @v_exec_time) */
    V_START_TIME    DATE                := SYSDATE;
    V_EXEC_TIME     VARCHAR2(10 CHAR)   := '';   /* '[00:00]'; */
    V_SEC           NUMBER;

    V_COUNT         NUMBER := 0;
    V_SUM_DATE      VARCHAR2(8 CHAR)    := TO_CHAR(SYSDATE, 'YYYYMMDD');   /* As-Is @v_sum_date = convert(nvarchar,getdate(),112) */
/* set @v_sum_date = '20210825' */

    /* NERP 매핑코드 */
    V_G182          VARCHAR2(20 CHAR);
BEGIN
    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' SSP_DNM_GMES_STOCK_8X INSERT LOGIC';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

    /* NERP 매핑코드 */
    V_G182 := FN_GET_LOOKUP_VALUE('PR_SSP_XIF_MES_WIP_LOT_8X_R', 'G182');

    BEGIN


        /* COMPANY 별 I/F 건수와 전송 대상 건수 체크 */
/* INF-R 적용 이전
         SELECT COMPANY_ID
              , SUM(CHECK_CNT) AS STOCK_CNT
           FROM (
                SELECT COMPANY_ID
                     , GROUP_SEQ
                     , SND_CNT
                     , RCV_CNT
                     , CASE WHEN SND_CNT = 0 THEN 0
                            WHEN SND_CNT IS NULL THEN 1
                       ELSE CASE WHEN RCV_CNT <> SND_CNT THEN 1 ELSE 0 END
                       END   AS CHECK_CNT
                  FROM (
                       SELECT A.COMPANY_CODE        AS COMPANY_ID
                            , A.IF_ID               AS GROUP_SEQ
                            , A.SUM_COUNT           AS SND_CNT
                            , COUNT(*)              AS RCV_CNT
                         FROM XIF_MES_WIP_LOT_R_SN AS A  WITH(NOLOCK)
                              JOIN SCM_MST_FACTORY_SN AS B WITH(NOLOCK)
                           ON B.PLANT_ID   = A.SHOPID
                          AND B.FACTORY_ID = A.AREAID
                        WHERE 1 = 1
                          AND A.SUM_DATE                = @v_sum_date
                          AND A.DB_TYPE IN ('CELL', 'FORM', 'PACK')
--                        AND (B.DIVISION_ID != '40' OR (B.DIVISION_ID = '40' AND A.SHOPID = 'G182' AND IF_ID LIKE 'CMS1%'))
                          AND (B.DIVISION_ID != '40' OR (B.DIVISION_ID = '40' AND A.SHOPID = dbo.FN_GET_LOOKUP_DETAIL('NERP_HARD_CODE_PLANT'  ,'G182' ,null,'ASIS') AND IF_ID LIKE 'CMS1%'))
                          AND B.SHOP_GROUP_ID IN ('A', 'P')
                          AND A.COMPANY_CODE NOT IN (SELECT A.SEGMENT4
                                                     FROM SCM_ADM_LOOKUP_MASTER_DETAIL  A WITH(NOLOCK)
                                                    WHERE 1 = 1
                                                      AND A.LOOKUP_TYPE     = 'IF_STOCK_CHECK'
                                                      AND A.SEGMENT1        = 'PLAN_AUTO'
                                                      AND A.SEGMENT2        = 'MES_W'
                                                      AND A.SEGMENT3        = '81_82'
                                                      AND A.SEGMENT5        = @v_sum_date
                                                      AND A.ATTRIBUTE1      = 'Y'
                                                   )
                        GROUP BY
                              A.COMPANY_CODE
                             ,A.IF_ID
                             ,A.SUM_COUNT
                        UNION ALL
                        SELECT B.COMPANY_ID         AS COMPANY_ID
                             , A.IF_ID              AS GROUP_SEQ
                             , 1                    AS SND_CNT
                             , 1                    AS RCV_CNT
                          FROM XIF_MES_WIP_LOT_R_SN AS A  WITH(NOLOCK)
                               JOIN (SELECT TOKEN + '_OSCM_SCM_WIP_LOT' AS IF_ID
                                          , SEGMENT4    AS COMPANY_ID
                                       FROM SCM_ADM_LOOKUP_MASTER_DETAIL  A WITH(NOLOCK)
                                            CROSS APPLY DBO.STRING_SPLIT(ATTRIBUTE2, ',')
                                      WHERE 1 = 1
                                        AND A.LOOKUP_TYPE       = 'IF_STOCK_CHECK'
                                        AND A.SEGMENT1          = 'PLAN_AUTO'
                                        AND A.SEGMENT2          = 'MES_W'
                                        AND A.SEGMENT3          = '81_82'
                                        AND A.SEGMENT5      != @v_sum_date
                                        AND A.ATTRIBUTE1        = 'Y'
                                    ) AS B
                           ON A.IF_ID = B.IF_ID
                        WHERE 1 = 1
                          AND A.SUM_DATE = @v_sum_date
                          AND A.PROC_FLAG    = 'N'
                          AND A.DB_TYPE      IN ('CELL', 'FORM', 'PACK')
                          AND A.SUM_COUNT = 0
                          AND A.COMPANY_CODE IS NULL
                        GROUP BY B.COMPANY_ID, A.IF_ID
                       ) X
                ) A
          WHERE 1 = 1
          GROUP BY
                COMPANY_ID
        ;
*/
/* INF-R 적용 이후 */
        FOR REC_STOCK IN (
             SELECT COMPANY_ID
                  , SUM(CHECK_CNT) AS STOCK_CNT
               FROM (
                    SELECT COMPANY_ID
                         , GROUP_SEQ
                         , SND_CNT
                         , RCV_CNT
                         , CASE WHEN SND_CNT = 0 THEN 0
                                WHEN SND_CNT IS NULL THEN 1
                           ELSE CASE WHEN RCV_CNT <> SND_CNT THEN 1 ELSE 0 END
                           END   AS CHECK_CNT
                      FROM (
                           SELECT A.COMPANY_CODE        AS COMPANY_ID
                                , A.IF_ID               AS GROUP_SEQ
                                , A.SUM_COUNT           AS SND_CNT
                                , COUNT(*)              AS RCV_CNT
                             FROM (
                                        SELECT    NVL(X1.NEW_VALUE1, A.SHOPID) AS SHOPID
                                                , NVL(X2.NEW_VALUE1, A.COMPANY_CODE) AS COMPANY_CODE
                                                , A.AREAID, A.IF_ID, A.SUM_COUNT
                                                , A.SUM_DATE, A.DB_TYPE
                                        FROM XIF_MES_WIP_LOT_R_SN A

                                        LEFT OUTER JOIN  NERP_CONV_MASTER X1
                                        ON  X1.CODETYPE = 'PLANT_ID'
                                        AND A.SHOPID = X1.OLD_VALUE1
                                        AND X1.ATTRIBUTE5 IN ('1ST','2ND')
                                        LEFT OUTER JOIN  NERP_CONV_MASTER X2
                                        ON  X2.CODETYPE = 'COMPANY_ID'
                                        AND A.COMPANY_CODE = X2.OLD_VALUE1
                                        AND X2.ATTRIBUTE5 IN ('1ST','2ND')
                                    ) A
                                  , SCM_MST_FACTORY_SN B
                            WHERE 1 = 1
                              AND B.PLANT_ID   = A.SHOPID
                              AND B.FACTORY_ID = A.AREAID
                              AND A.SUM_DATE                = V_SUM_DATE
                              AND A.DB_TYPE IN ('CELL', 'FORM', 'PACK')
                              /* AND (B.DIVISION_ID != '40' OR (B.DIVISION_ID = '40' AND A.SHOPID = 'G182' AND IF_ID LIKE 'CMS1%')) */
                              AND (B.DIVISION_ID != '40' OR (B.DIVISION_ID = '40' AND A.SHOPID = V_G182 AND IF_ID LIKE 'CMS1%') OR (IF_ID LIKE 'OMS4%'))
                              AND B.SHOP_GROUP_ID IN ('A', 'P')
                              AND A.COMPANY_CODE NOT IN (SELECT A.SEGMENT4
                                                         FROM SCM_ADM_LOOKUP_MASTER_DETAIL  A
                                                        WHERE 1 = 1
                                                          AND A.LOOKUP_TYPE     = 'IF_STOCK_CHECK'
                                                          AND A.SEGMENT1        = 'PLAN_AUTO'
                                                          AND A.SEGMENT2        = 'MES_W'
                                                          AND A.SEGMENT3        = '81_82'
                                                          AND A.SEGMENT5        = V_SUM_DATE
                                                          AND A.ATTRIBUTE1      = 'Y'
                                                       )
                            GROUP BY
                                  A.COMPANY_CODE
                                 ,A.IF_ID
                                 ,A.SUM_COUNT
                            UNION ALL
                            SELECT B.COMPANY_ID         AS COMPANY_ID
                                 , A.IF_ID              AS GROUP_SEQ
                                 , 1                    AS SND_CNT
                                 , 1                    AS RCV_CNT
                              FROM (
                                        SELECT    A.IF_ID, A.SUM_DATE, A.PROC_FLAG, A.DB_TYPE, A.SUM_COUNT
                                                , NVL(X1.NEW_VALUE1, A.COMPANY_CODE) AS COMPANY_CODE
                                        FROM XIF_MES_WIP_LOT_R_SN A

                                        LEFT OUTER JOIN  NERP_CONV_MASTER X1
                                        ON  X1.CODETYPE = 'COMPANY_ID'
                                        AND A.COMPANY_CODE = X1.OLD_VALUE1
                                        AND X1.ATTRIBUTE5 IN ('1ST','2ND')
                                    ) A
                                   , (
                                        SELECT S.COLUMN_VALUE || '_OSCM_SCM_WIP_LOT' AS IF_ID
                                              , A.SEGMENT4    AS COMPANY_ID
                                           FROM SCM_ADM_LOOKUP_MASTER_DETAIL  A
                                              , TABLE(STRING_SPLIT(A.ATTRIBUTE2, ',')) S
                                          WHERE 1 = 1
                                            AND A.LOOKUP_TYPE       = 'IF_STOCK_CHECK'
                                            AND A.SEGMENT1          = 'PLAN_AUTO'
                                            AND A.SEGMENT2          = 'MES_W'
                                            AND A.SEGMENT3          = '81_82'
                                            AND A.SEGMENT5      != V_SUM_DATE
                                            AND A.ATTRIBUTE1        = 'Y'
                                    ) B
                            WHERE 1 = 1
                              AND A.IF_ID = B.IF_ID
                              AND A.SUM_DATE = V_SUM_DATE
                              AND A.PROC_FLAG    = 'N'
                              AND A.DB_TYPE      IN ('CELL', 'FORM', 'PACK')
                              AND A.SUM_COUNT = 0
                              AND A.COMPANY_CODE IS NULL
                            GROUP BY B.COMPANY_ID, A.IF_ID
                           ) X
                    ) A
              WHERE 1 = 1
              GROUP BY
                    COMPANY_ID
        )
        LOOP

            /* COMPANY별 수행여부 체크 */
            SELECT COUNT(*)
              INTO V_COUNT
              FROM SCM_ADM_LOOKUP_MASTER_DETAIL  A
             WHERE 1 = 1
               AND A.LOOKUP_TYPE    = 'IF_STOCK_CHECK'
               AND A.SEGMENT1       = 'PLAN_AUTO'
               AND A.SEGMENT2       = 'MES_W'
               AND A.SEGMENT3       = '81_82'
               AND A.SEGMENT4       = REC_STOCK.COMPANY_ID
               AND A.SEGMENT5       = V_SUM_DATE
               AND A.ATTRIBUTE1     = 'Y'
            ;

            IF REC_STOCK.STOCK_CNT = 0 AND V_COUNT = 0
            THEN

                DELETE FROM GT_XIF_MES_WIP_LOT_R;

/* INF-R 적용 이전
                INSERT INTO @XIF_MES_WIP_LOT_R
                SELECT X.*
                  FROM  dbo.XIF_MES_WIP_LOT_R_SN AS X WITH(NOLOCK)
                       JOIN SCM_MST_FACTORY_SN AS A WITH(NOLOCK)
                    ON A.PLANT_ID   = X.SHOPID
                   AND A.FACTORY_ID = X.AREAID
                 WHERE 1 = 1
                   AND X.PROC_FLAG      = 'N'
                   AND X.COMPANY_CODE   = @company_id
                   AND X.SUM_DATE       = @v_sum_date
                   AND X.DB_TYPE        IN ('CELL', 'FORM', 'PACK')
                   AND X.PRODID         NOT LIKE 'APC%'
                   AND A.DIVISION_ID    != '40'
                   AND A.SHOP_GROUP_ID IN ('A', 'P')
                 ORDER BY
                       X.IF_SEQ
*/

/* INF-R 적용 이후*/
                INSERT INTO GT_XIF_MES_WIP_LOT_R
                SELECT X.*
                  FROM  (
                            SELECT   IF_SEQ,IF_TYPE,IF_ID,IF_RCV_DATE,PROC_FLAG
                                    ,PROC_DATE,PROC_MSG,SUM_DATE,DB_TYPE,SUM_ID,PRODID
                                    ,UNIT_CODE,MODLID,PRJT_NAME,WOID,WO_DETL_ID
                                    ,NVL(X1.NEW_VALUE1, A.COMPANY_CODE) AS COMPANY_CODE
                                    ,NVL(X2.NEW_VALUE1, A.SHOPID) AS SHOPID
                                    ,AREAID,PROCID,EQSGID,EQPTID
                                    ,WIPSTAT,WIP_TYPE_CODE
                                    ,NVL(X2.NEW_VALUE2, A.SLOC_ID) AS SLOC_ID
                                    ,EQPT_FLOOR_NO
                                    ,COATING_AREAID,COATING_EQSGID,COATING_EQPTID
                                    ,COATING_SIDE_TYPE_CODE,LOTTYPE
                                    ,LANE_QTY,MKT_TYPE_CODE,MOVE_TYPE_CODE
                                    ,TO_PROCID,TO_EQSGID
                                    ,NVL(X3.NEW_VALUE2, A.TO_SLOC_ID) AS TO_SLOC_ID
                                    ,CURR_WIP_QLTY_TYPE_CODE,FCS_RWK_FALG
                                    ,FINL_2ND_OCV_INSP_SEQS,FINL_2ND_OCV_INSP_END_DTTM,PROD_HOLD_FLAG
                                    ,QLTY_HOLD_FLAG,PROC_HOLD_FLAG,TOTL_QLTY_HOLD_FLAG,QLTY_NO_INSP_FLAG,LONG_TERM_STCK_FLAG
                                    ,WIPQTY,WIPQTY_IN,WIPQTY_ST,WIPQTY_ED,WIPQTY2,WIPQTY2_IN,WIPQTY2_ST,WIPQTY2_ED
                                    ,LOTID,BOXID,LOTID_RT,PROD_VER_CODE,PROD_DATE,VLD_DATE,COATING_PROD_DATE
                                    ,PACKDTTM,UNPACKDTTM,BOXSTAT,BOXTYPE
                                    ,SHIPTO_ID,SHIPTO_NAME,PACK_NOTE,WH_ID
                                    ,OQC_JUDG_VALUE,BOX_WIP_STAT_CODE,PROD_HOLD_DATE
                                    ,PROD_HOLD_NOTE,PROD_HOLD_CODE,PROD_HOLD_USERID
                                    ,PROD_UNHOLD_SCHD_DATE,PROD_UNHOLD_DATE,PROD_UNHOLD_NOTE,PROD_UNHOLD_CODE,PROD_UNHOLD_USERID
                                    ,QLTY_HOLD_DATE,QLTY_HOLD_NOTE,QLTY_HOLD_CODE,QLTY_HOLD_USERID
                                    ,QLTY_UNHOLD_SCHD_DATE,QLTY_UNHOLD_DATE,QLTY_UNHOLD_NOTE,QLTY_UNHOLD_CODE,QLTY_UNHOLD_USERID
                                    ,PROC_HOLD_DATE,PROC_HOLD_NOTE,PROC_HOLD_CODE,PROC_HOLD_USERID
                                    ,PROC_UNHOLD_SCHD_DATE,PROC_UNHOLD_DATE,PROC_UNHOLD_NOTE,PROC_UNHOLD_CODE,PROC_UNHOLD_USERID
                                    ,TOTL_QLTY_HOLD_DATE,TOTL_QLTY_HOLD_NOTE,TOTL_QLTY_HOLD_CODE,TOTL_QLTY_HOLD_USERID
                                    ,TOTL_QLTY_UNHOLD_SCHD_DATE,TOTL_QLTY_UNHOLD_DATE,TOTL_QLTY_UNHOLD_NOTE,TOTL_QLTY_UNHOLD_CODE,TOTL_QLTY_UNHOLD_USERID
                                    ,QLTY_NO_INSP_NOTE
                                    ,SUM_COUNT,SUM_ITEM_SEQNO,SUM_DTTM,IF_DETAIL_CNT
                                    ,ATTR_01,ATTR_02,ATTR_03,ATTR_04,ATTR_05
                                    ,ATTR_06,ATTR_07,ATTR_08,ATTR_09,ATTR_10
                            FROM XIF_MES_WIP_LOT_R_SN A

                            LEFT OUTER JOIN  NERP_CONV_MASTER X1
                            ON  X1.CODETYPE = 'COMPANY_ID'
                            AND A.COMPANY_CODE = X1.OLD_VALUE1
                            AND X1.ATTRIBUTE5 IN ('1ST','2ND')
                            LEFT OUTER JOIN  NERP_CONV_MASTER X2
                            ON  X2.CODETYPE = 'STORAGE_ID'
                            AND A.SHOPID = X2.OLD_VALUE1
                            AND A.SLOC_ID = X2.OLD_VALUE2
                            AND X2.ATTRIBUTE5 IN ('1ST','2ND')
                            LEFT OUTER JOIN  NERP_CONV_MASTER X3
                            ON  X3.CODETYPE = 'STORAGE_ID'
                            AND A.SHOPID = X3.OLD_VALUE1
                            AND A.TO_SLOC_ID = X3.OLD_VALUE2
                            AND X3.ATTRIBUTE5 IN ('1ST','2ND')
                        ) X
                     , SCM_MST_FACTORY_SN A
                 WHERE 1 = 1
                   AND A.PLANT_ID   = X.SHOPID
                   AND A.FACTORY_ID = X.AREAID
                   AND X.PROC_FLAG      = 'N'
                   AND X.COMPANY_CODE   = REC_STOCK.COMPANY_ID
                   AND X.SUM_DATE       = V_SUM_DATE
                   AND X.DB_TYPE        IN ('CELL', 'FORM', 'PACK')
                   AND X.PRODID         NOT LIKE 'APC%'
                   AND A.DIVISION_ID    != '40'
                   AND A.SHOP_GROUP_ID IN ('A', 'P')
                 ORDER BY
                       X.IF_SEQ
                ;


                DELETE FROM GT_XIF_MES_WIP_BOXLOT_R;

                INSERT INTO GT_XIF_MES_WIP_BOXLOT_R
                SELECT Y.*
                  FROM XIF_MES_WIP_BOXLOT_R_SN Y
                     , GT_XIF_MES_WIP_LOT_R X
                 WHERE Y.MASTER_IF_SEQ = X.IF_SEQ
                ;


                MERGE INTO SSP_DNM_GMES_STOCK_81_82 M
                USING
                (
                    /* OPERATION_GROUP        = 'A': 조립 */
                    SELECT
                           C.DIVISION_ID                AS DIVISION_ID      /* */
                          ,C.COMPANY_ID                 AS COMPANY_ID       /* */
                          ,C.SCM_SITE_ID                AS FROM_SITE        /* */
                          ,X.SUM_DATE                   AS YYYYMMDD         /* */
                          ,CASE WHEN MAX(X.OQC_JUDG_VALUE) = 'Y' AND MAX(X.PROD_HOLD_FLAG) = 'N' AND MAX(X.QLTY_HOLD_FLAG) = 'N' THEN 'Y'
                                ELSE 'N' END             AS AVAILABLE_YN
                          ,MAX(X.SHOPID)                AS PLANT_ID
                          ,MAX(X.AREAID)                AS AREAID
                          ,MAX(X.EQSGID)                AS EQSGID
                          ,'-'                          AS EQSGNAME
                          ,X.BOXID                      AS BOXID            /* */
                          ,'-'                          AS MDLLOT_ID
                          ,X.PRODID                     AS ITEM_ID          /* */
                          /* jilee 20230829 */
                          ,X.MODLID                     AS MODEL_ID
                          ,'-'                          AS PRODNAME
                          ,MAX(X.PRJT_NAME)             AS PRJT_NAME
                          ,MAX(X.WIPQTY2)               AS TOTAL_QTY
                          ,MAX(X.BOXSTAT)               AS RCV_ISS_STAT_CODE
                          ,'-'                          AS RCV_ISS_STAT_NAME
                          ,MAX(X.SHIPTO_ID)             AS SHIPTO_ID
                          ,MAX(X.SHIPTO_NAME)           AS SHIPTO_NAME
                          ,MAX(X.PACK_NOTE)             AS PACK_NOTE
                          ,MAX(X.OQC_JUDG_VALUE)        AS OQC_INSP_RESULT
                          ,SUBSTR(Y.ASSY_LOTID,1,8)     AS LOTID
                          ,SUM(Y.LOTQTY)                AS LOT_QTY
                          ,MAX(X.PROD_DATE)             AS PROD_DATE
                          ,MIN(X.VLD_DATE)              AS PROD_VALID_DATE
                          ,'-'                          AS EXP_INSP_JUDGE_DATE
                          ,'-'                          AS EXP_INSP_VALID_DATE
                          ,'-'                          AS EXP_INSP_RESULT
                          ,'-'                          AS PROD_INSP_RESULT
                          ,'-'                          AS MEASR_INSP_RESULT
                          ,'-'                          AS LOW_VOLT_INSP_RESULT
                          ,MAX(X.PROD_HOLD_FLAG)        AS MES_HOLD_YN
                          ,MAX(X.QLTY_HOLD_FLAG)        AS QMS_HOLD_YN
                          ,'-'                          AS SUBLOT_HOLD_YN
                          ,'-'                          AS PACK_HOLD_YN
                          ,'-'                          AS RTN_RCV_FLAG
                          ,'-'                          AS RCV_BOXSTAT_NAME
                          ,MAX(X.PROD_UNHOLD_SCHD_DATE) AS MES_HOLD_RELEASE
                          ,MAX(X.QLTY_UNHOLD_SCHD_DATE) AS QMS_HOLD_RELEASE
                          ,V_BATCH_USER                 AS CREATED_BY
                          ,SYSDATE                      AS CREATION_DATE
                          ,V_BATCH_USER                 AS LAST_UPDATED_BY
                          ,SYSDATE                      AS LAST_UPDATE_DATE
                          ,MAX(X.LONG_TERM_STCK_FLAG)   AS ATTRIBUTE8            /* 장기재고 flag For FP */
                          ,MAX(X.PROCID)                AS ATTRIBUTE1            /* OPERATION ID */
                          ,MAX(X.BOX_WIP_STAT_CODE)     AS ATTRIBUTE2            /* BOX_WIP_STAT_CODE */
                      FROM GT_XIF_MES_WIP_LOT_R          X
                         , SCM_MST_FACTORY_SN            A
                         , SCP_MST_FINAL_ITEM            B
                         , SCM_MST_SITE                  C
                         , GT_XIF_MES_WIP_BOXLOT_R       Y
                     WHERE 1 = 1
                       AND A.PLANT_ID       = X.SHOPID
                       AND A.FACTORY_ID     = X.AREAID
                       AND B.DIVISION_ID    = A.DIVISION_ID
                       AND B.ITEM_ID        = X.PRODID
                       AND C.PLANT_ID               = A.PLANT_ID
                       AND C.SITE_TYPE              = 'PLANT'
                       AND C.OPERATION_GROUP        = A.SHOP_GROUP_ID
                       AND C.OPERATION_GROUP        = 'A'
                       AND X.IF_SEQ = Y.MASTER_IF_SEQ
                       AND X.SUM_COUNT <> '0'
                     GROUP BY
                           C.DIVISION_ID
                          ,C.COMPANY_ID
                          ,C.SCM_SITE_ID
                          ,X.SUM_DATE
                          ,X.BOXID
                          ,X.PRODID
                          /* jilee 20230829 */
                          ,X.MODLID
                          ,SUBSTR(Y.ASSY_LOTID,1,8)
                    /* OPERATION_GROUP        = 'P': 팩 */
                    UNION ALL
                    SELECT
                           C.DIVISION_ID                AS DIVISION_ID      /* */
                          ,C.COMPANY_ID                 AS COMPANY_ID       /* */
                          ,C.SCM_SITE_ID                AS FROM_SITE        /* */
                          ,X.SUM_DATE                   AS YYYYMMDD         /* */
                          ,CASE WHEN MAX(X.OQC_JUDG_VALUE) = 'Y' AND MAX(X.PROD_HOLD_FLAG) = 'N' AND MAX(X.QLTY_HOLD_FLAG) = 'N' THEN 'Y'
                                ELSE 'N' END             AS AVAILABLE_YN
                          ,MAX(X.SHOPID)                AS PLANT_ID
                          ,MAX(X.AREAID)                AS AREAID
                          ,MAX(X.EQSGID)                AS EQSGID
                          ,'-'                          AS EQSGNAME
                          ,NVL(X.BOXID, X.LOTID)        AS BOXID            /* */
                          ,'-'                          AS MDLLOT_ID
                          ,X.PRODID                     AS ITEM_ID          /* */
                          /* jilee 20230829 */
                          ,X.MODLID                     AS MODEL_ID
                          ,'-'                          AS PRODNAME
                          ,MAX(X.PRJT_NAME)             AS PRJT_NAME
                          ,MAX(X.WIPQTY2)               AS TOTAL_QTY
                          ,MAX(X.BOXSTAT)               AS RCV_ISS_STAT_CODE
                          ,'-'                          AS RCV_ISS_STAT_NAME
                          ,MAX(X.SHIPTO_ID)             AS SHIPTO_ID
                          ,MAX(X.SHIPTO_NAME)           AS SHIPTO_NAME
                          ,MAX(X.PACK_NOTE)             AS PACK_NOTE
                          ,MAX(X.OQC_JUDG_VALUE)        AS OQC_INSP_RESULT
                          ,X.LOTID                      AS LOTID
                          ,MAX(X.WIPQTY2)               AS LOT_QTY
                          ,MAX(X.PROD_DATE)             AS PROD_DATE
                          ,MIN(X.VLD_DATE)              AS PROD_VALID_DATE
                          ,'-'                          AS EXP_INSP_JUDGE_DATE
                          ,'-'                          AS EXP_INSP_VALID_DATE
                          ,'-'                          AS EXP_INSP_RESULT
                          ,'-'                          AS PROD_INSP_RESULT
                          ,'-'                          AS MEASR_INSP_RESULT
                          ,'-'                          AS LOW_VOLT_INSP_RESULT
                          ,MAX(X.PROD_HOLD_FLAG)        AS MES_HOLD_YN
                          ,MAX(X.QLTY_HOLD_FLAG)        AS QMS_HOLD_YN
                          ,'-'                          AS SUBLOT_HOLD_YN
                          ,'-'                          AS PACK_HOLD_YN
                          ,'-'                          AS RTN_RCV_FLAG
                          ,'-'                          AS RCV_BOXSTAT_NAME
                          ,MAX(X.PROD_UNHOLD_SCHD_DATE) AS MES_HOLD_RELEASE
                          ,MAX(X.QLTY_UNHOLD_SCHD_DATE) AS QMS_HOLD_RELEASE
                          ,V_BATCH_USER                 AS CREATED_BY
                          ,SYSDATE                      AS CREATION_DATE
                          ,V_BATCH_USER                 AS LAST_UPDATED_BY
                          ,SYSDATE                      AS LAST_UPDATE_DATE
                          ,MAX(X.LONG_TERM_STCK_FLAG)   AS ATTRIBUTE8
                          ,MAX(X.PROCID)                AS ATTRIBUTE1            /* OPERATION ID */
                          ,MAX(X.BOX_WIP_STAT_CODE)     AS ATTRIBUTE2            /* BOX_WIP_STAT_CODE */
                      FROM GT_XIF_MES_WIP_LOT_R          X
                         , SCM_MST_FACTORY_SN            A
                         , SCP_MST_FINAL_ITEM            B
                         , SCM_MST_SITE                  C
                     WHERE 1 = 1
                       AND A.PLANT_ID       = X.SHOPID
                       AND A.FACTORY_ID     = X.AREAID
                       AND B.DIVISION_ID    = A.DIVISION_ID
                       AND B.ITEM_ID        = X.PRODID
                       AND C.PLANT_ID               = A.PLANT_ID
                       AND C.SITE_TYPE              = 'PLANT'
                       AND C.OPERATION_GROUP        = A.SHOP_GROUP_ID
                       AND C.OPERATION_GROUP        = 'P'
                       AND X.SUM_COUNT <> '0'
                     GROUP BY
                           C.DIVISION_ID
                          ,C.COMPANY_ID
                          ,C.SCM_SITE_ID
                          ,X.SUM_DATE
                          ,X.BOXID
                          ,X.PRODID
                          /* jilee 20230829 */
                          ,X.MODLID
                          ,X.LOTID

                ) F
                    ON (    F.DIVISION_ID   = M.DIVISION_ID
                       AND F.COMPANY_ID    = M.COMPANY_ID
                       AND F.FROM_SITE     = M.FROM_SITE
                       AND F.YYYYMMDD      = M.YYYYMMDD
                       AND F.BOXID         = M.BOXID
                       AND F.ITEM_ID       = M.ITEM_ID
                       AND F.LOTID         = M.LOTID  )
                WHEN MATCHED THEN
                UPDATE
                   SET M.AVAILABLE_YN         =  F.AVAILABLE_YN
                      ,M.PLANT_ID             =  F.PLANT_ID
                      ,M.AREAID               =  F.AREAID
                      ,M.EQSGID               =  F.EQSGID
                      ,M.EQSGNAME             =  F.EQSGNAME
                      ,M.MDLLOT_ID            =  F.MDLLOT_ID

                      ,M.PRODNAME             =  F.PRODNAME
                      ,M.PRJT_NAME            =  F.PRJT_NAME
                      ,M.TOTAL_QTY            =  F.TOTAL_QTY
                      ,M.RCV_ISS_STAT_CODE    =  F.RCV_ISS_STAT_CODE
                      ,M.RCV_ISS_STAT_NAME    =  F.RCV_ISS_STAT_NAME
                      ,M.SHIPTO_ID            =  F.SHIPTO_ID
                      ,M.SHIPTO_NAME          =  F.SHIPTO_NAME
                      ,M.PACK_NOTE            =  F.PACK_NOTE
                      ,M.OQC_INSP_RESULT      =  F.OQC_INSP_RESULT
                      ,M.LOT_QTY              =  F.LOT_QTY
                      ,M.PROD_DATE            =  F.PROD_DATE
                      ,M.PROD_VALID_DATE      =  F.PROD_VALID_DATE
                      ,M.EXP_INSP_JUDGE_DATE  =  F.EXP_INSP_JUDGE_DATE
                      ,M.EXP_INSP_VALID_DATE  =  F.EXP_INSP_VALID_DATE
                      ,M.EXP_INSP_RESULT      =  F.EXP_INSP_RESULT
                      ,M.PROD_INSP_RESULT     =  F.PROD_INSP_RESULT
                      ,M.MEASR_INSP_RESULT    =  F.MEASR_INSP_RESULT
                      ,M.LOW_VOLT_INSP_RESULT =  F.LOW_VOLT_INSP_RESULT
                      ,M.MES_HOLD_YN          =  F.MES_HOLD_YN
                      ,M.QMS_HOLD_YN          =  F.QMS_HOLD_YN
                      ,M.SUBLOT_HOLD_YN       =  F.SUBLOT_HOLD_YN
                      ,M.PACK_HOLD_YN         =  F.PACK_HOLD_YN
                      ,M.RTN_RCV_FLAG         =  F.RTN_RCV_FLAG
                      ,M.RCV_BOXSTAT_NAME     =  F.RCV_BOXSTAT_NAME
                      ,M.MES_HOLD_RELEASE     =  F.MES_HOLD_RELEASE
                      ,M.QMS_HOLD_RELEASE     =  F.QMS_HOLD_RELEASE
                      ,M.LAST_UPDATED_BY      =  F.LAST_UPDATED_BY
                      ,M.LAST_UPDATE_DATE     =  F.LAST_UPDATE_DATE
                      ,M.ATTRIBUTE8           =  F.ATTRIBUTE8
                      ,M.ATTRIBUTE1           =  F.ATTRIBUTE1
                      ,M.ATTRIBUTE2           =  F.ATTRIBUTE2
                      /* jilee 20230829 */
                      ,M.ATTRIBUTE5           =  F.MODEL_ID
                WHEN NOT MATCHED THEN
                INSERT (
                       DIVISION_ID
                      ,COMPANY_ID
                      ,FROM_SITE
                      ,YYYYMMDD
                      ,AVAILABLE_YN
                      ,PLANT_ID
                      ,AREAID
                      ,EQSGID
                      ,EQSGNAME
                      ,BOXID
                      ,MDLLOT_ID
                      ,ITEM_ID
                      ,PRODNAME
                      ,PRJT_NAME
                      ,TOTAL_QTY
                      ,RCV_ISS_STAT_CODE
                      ,RCV_ISS_STAT_NAME
                      ,SHIPTO_ID
                      ,SHIPTO_NAME
                      ,PACK_NOTE
                      ,OQC_INSP_RESULT
                      ,LOTID
                      ,LOT_QTY
                      ,PROD_DATE
                      ,PROD_VALID_DATE
                      ,EXP_INSP_JUDGE_DATE
                      ,EXP_INSP_VALID_DATE
                      ,EXP_INSP_RESULT
                      ,PROD_INSP_RESULT
                      ,MEASR_INSP_RESULT
                      ,LOW_VOLT_INSP_RESULT
                      ,MES_HOLD_YN
                      ,QMS_HOLD_YN
                      ,SUBLOT_HOLD_YN
                      ,PACK_HOLD_YN
                      ,RTN_RCV_FLAG
                      ,RCV_BOXSTAT_NAME
                      ,MES_HOLD_RELEASE
                      ,QMS_HOLD_RELEASE
                      ,CREATED_BY
                      ,CREATION_DATE
                      ,LAST_UPDATED_BY
                      ,LAST_UPDATE_DATE
                      ,ATTRIBUTE8
                      ,ATTRIBUTE1
                      ,ATTRIBUTE2
                      /* jilee 20230829 */
                      ,ATTRIBUTE5
                      )
               VALUES (
                       F.DIVISION_ID
                      ,F.COMPANY_ID
                      ,F.FROM_SITE
                      ,F.YYYYMMDD
                      ,F.AVAILABLE_YN
                      ,F.PLANT_ID
                      ,F.AREAID
                      ,F.EQSGID
                      ,F.EQSGNAME
                      ,F.BOXID
                      ,F.MDLLOT_ID
                      ,F.ITEM_ID
                      ,F.PRODNAME
                      ,F.PRJT_NAME
                      ,F.TOTAL_QTY
                      ,F.RCV_ISS_STAT_CODE
                      ,F.RCV_ISS_STAT_NAME
                      ,F.SHIPTO_ID
                      ,F.SHIPTO_NAME
                      ,F.PACK_NOTE
                      ,F.OQC_INSP_RESULT
                      ,F.LOTID
                      ,F.LOT_QTY
                      ,F.PROD_DATE
                      ,F.PROD_VALID_DATE
                      ,F.EXP_INSP_JUDGE_DATE
                      ,F.EXP_INSP_VALID_DATE
                      ,F.EXP_INSP_RESULT
                      ,F.PROD_INSP_RESULT
                      ,F.MEASR_INSP_RESULT
                      ,F.LOW_VOLT_INSP_RESULT
                      ,F.MES_HOLD_YN
                      ,F.QMS_HOLD_YN
                      ,F.SUBLOT_HOLD_YN
                      ,F.PACK_HOLD_YN
                      ,F.RTN_RCV_FLAG
                      ,F.RCV_BOXSTAT_NAME
                      ,F.MES_HOLD_RELEASE
                      ,F.QMS_HOLD_RELEASE
                      ,F.CREATED_BY
                      ,F.CREATION_DATE
                      ,F.LAST_UPDATED_BY
                      ,F.LAST_UPDATE_DATE
                      ,F.ATTRIBUTE8
                      ,F.ATTRIBUTE1
                      ,F.ATTRIBUTE2
                      /* jilee 20230829 */
                      ,F.MODEL_ID
                      )
                      ;
                /* ------------------------------------------------------------------------ */

                /* 인터페이스 테이블 처리 완료 UPDATE */
                /* As-Is UPDATE X ... FROM XIF_MES_WIP_LOT_R_SN X JOIN @XIF_MES_WIP_LOT_R Y ON X.IF_SEQ=Y.IF_SEQ */
                /*       (SET 상수 -> 결정성 OK) -> 상관 UPDATE + EXISTS */
                UPDATE XIF_MES_WIP_LOT_R_SN X
                   SET X.PROC_FLAG          = 'Y'
                     , X.PROC_DATE          = SYSDATE
                     , X.PROC_MSG           = 'S'
                 WHERE EXISTS ( SELECT 1
                                  FROM GT_XIF_MES_WIP_LOT_R Y
                                 WHERE Y.IF_SEQ = X.IF_SEQ )
                ;

                UPDATE XIF_MES_WIP_BOXLOT_R_SN X
                   SET X.PROC_FLAG          = 'Y'
                     , X.PROC_DATE          = SYSDATE
                     , X.PROC_MSG           = 'S'
                 WHERE EXISTS ( SELECT 1
                                  FROM GT_XIF_MES_WIP_BOXLOT_R Y
                                 WHERE Y.IF_SEQ = X.IF_SEQ )
                ;

                IF FN_GET_SSP_IF_GMES_STOCK_CHECK('8X', REC_STOCK.COMPANY_ID, TO_CHAR(SYSDATE, 'YYYYMMDD')) = 'Y'
                THEN

                    UPDATE SCM_ADM_LOOKUP_MASTER_DETAIL
                       SET SEGMENT5         = V_SUM_DATE
                         , ATTRIBUTE1       = 'Y'
                         , LAST_UPDATED_BY  = V_BATCH_USER
                         , LAST_UPDATE_DATE = SYSDATE
                     WHERE 1 = 1
                       AND LOOKUP_TYPE      = 'IF_STOCK_CHECK'
                       AND SEGMENT1         = 'PLAN_AUTO'
                       AND SEGMENT2         = 'MES_W'
                       AND SEGMENT3         = '81_82'
                       AND SEGMENT4         = REC_STOCK.COMPANY_ID
                    ;
                END IF;

            END IF;

        END LOOP;

        /* IF data  삭제 (30일 이전 데이터 삭제) */
        DELETE FROM XIF_MES_WIP_LOT_R_SN
         WHERE IF_RCV_DATE < SYSDATE - 30
        ;

        DELETE FROM XIF_MES_WIP_BOXLOT_R_SN
         WHERE IF_RCV_DATE < SYSDATE - 30
        ;

        /* data  삭제 (3개월  이전 데이터 삭제) */
        DELETE FROM SSP_DNM_GMES_STOCK_81_82
         WHERE YYYYMMDD < TO_CHAR(ADD_MONTHS(SYSDATE, -3), 'YYYYMMDD')
        ;

        /* ----------------------------------------------------------- */
        /* 실행 Logic END -- */
        /* ----------------------------------------------------------- */
        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL
        THEN
            COMMIT;
        END IF;


        /* TXN LOG */
        V_LOG_TYPE    := 'TXN';    /* ▶ 로그타입 */
        N_LOG_COUNT   := SQL%ROWCOUNT;
        V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
        V_DESCRIPTION := 'Process Complete...' || ':' || TO_CHAR(D_EVENT_DATE, 'YYYYMMDD');
        D_EVENT_DATE  := SYSDATE;

        PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

    EXCEPTION
        WHEN OTHERS THEN

            IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL
            THEN
                ROLLBACK;
            END IF;

            /* ERROR LOG */
            V_LOG_TYPE    := 'ERROR';
            V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);
            V_DESCRIPTION := V_PROGRAM_NAME || 'ERROR_LINE : ' || SUBSTR(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 400);
            D_EVENT_DATE  := SYSDATE;
            PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);
/* PRINT @@ERROR */
            RETURN;
    END;

    /* 임시 운영반영시에 주석처리 할것. */
    V_SEC       := ROUND((SYSDATE - V_START_TIME) * 86400);

    V_EXEC_TIME := CASE WHEN LENGTH(TO_CHAR(TRUNC(V_SEC / 60))) > 2 THEN NULL
                        ELSE LPAD(TO_CHAR(TRUNC(V_SEC / 60)), 2, '0') || ':' ||
                            LPAD(TO_CHAR(MOD(V_SEC, 60)), 2, '0')
                   END;

    /* 종료 LOG */
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := '[' || V_PROGRAM_NAME || '][' || V_EXEC_TIME || ']';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

    RETURN;

END;
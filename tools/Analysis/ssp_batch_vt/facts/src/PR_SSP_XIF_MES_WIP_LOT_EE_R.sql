PROCEDURE PR_SSP_XIF_MES_WIP_LOT_EE_R
/*
 * Program ID   : PR_SSP_XIF_MES_WIP_LOT_EE_R
 * Description  : 전극 MES LOT 재고 정보 I/F 수신 반영(Every 10 min)
 * OutTable     : XIF_MES_WIP_LOT_EE_R_SN --> SSP_DNM_GMES_STOCK_EE
 * Execute      :
 * Program History
 *===================================================================================================
 * Date         In Charge      Description
 *===================================================================================================
 * 20210901     SSP Pjt.       Create.
 * 20241001     KHJ            NERP_SSP
 * 2026.07.06   ZIONEX         [PJ202650304] NextSCM Migration
 *                              XIF_MES_WIP_LOT_R_SN = SCM_MGR 시노님(19c VALID -> INF_MGR.XIF_MES_WIP_LOT_R 실테이블).
 *                              @XIF_MES_WIP_LOT_R 테이블변수 -> GTT GT_XIF_MES_WIP_LOT_R(형제 40/8X 와 공용, 컬럼정의 동일).
 *                              CROSS APPLY dbo.STRING_SPLIT(ATTRIBUTE2,',')(TOKEN) -> , TABLE(STRING_SPLIT(A.ATTRIBUTE2,',')) S
 *                              상관 UPDATE XIF ... FROM JOIN @XIF -> 상관 UPDATE + EXISTS(SET 상수/SYSDATE -> 결정성 OK).
 *                                ITEM_ID)는 As-Is UPDATE SET 에 전무 -> ORA-38104 해당없음(원본 그대로).
 *                              naked 결과셋 SELECT 없음 -> OUT 커서 미추가. INF-R 적용 이전 死주석 블록 전수보존.)
 *
 */
IS
    /* LOG 용 변수 설정 */
    V_BATCH_USER    VARCHAR2(150 CHAR)  := 'scp_batch';
    V_PROGRAM_NAME  VARCHAR2(150 CHAR)  := 'PR_SSP_XIF_MES_WIP_LOT_EE_R';
    V_LOG_TYPE      VARCHAR2(30 CHAR);                                    /* START/END/ERROR/... */
    N_LOG_COUNT     NUMBER := 0;
    V_LOG_MESSAGE   VARCHAR2(1000 CHAR);
    V_DESCRIPTION   VARCHAR2(500 CHAR);                                   /* ▶ 상세설명 */
    V_TABLE_ID      VARCHAR2(150 CHAR)  := 'SSP_DNM_GMES_STOCK_EE';       /* ▶ 테이블 필수 */
    D_EVENT_DATE    DATE;

    /* 임시 실행시간 확인용 (As-Is @v_start_time / @v_exec_time) */
    V_START_TIME    DATE                := SYSDATE;
    V_EXEC_TIME     VARCHAR2(10 CHAR)   := '';                            /* '[00:00]'; */
    V_SEC           NUMBER;

    V_COUNT         NUMBER := 0;
    V_SUM_DATE      VARCHAR2(8 CHAR)    := TO_CHAR(SYSDATE, 'YYYYMMDD');  /* As-Is @v_sum_date = convert(nvarchar,getdate(),112) */
/*  set @v_sum_date = '20210825' */
BEGIN
    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' SSP_DNM_GMES_STOCK_EE INSERT LOGIC';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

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
                       SELECT COMPANY_CODE       AS COMPANY_ID
                            , IF_ID              AS GROUP_SEQ
                            , SUM_COUNT          AS SND_CNT
                            , COUNT(*)           AS RCV_CNT
                         FROM XIF_MES_WIP_LOT_R_SN  WITH(NOLOCK)
                        WHERE 1 = 1
                          AND SUM_DATE              = @v_sum_date
                          AND DB_TYPE IN ('ELTR', 'CELL')
                          AND COMPANY_CODE NOT IN (SELECT A.SEGMENT4
                                                     FROM SCM_ADM_LOOKUP_MASTER_DETAIL  A WITH(NOLOCK)
                                                    WHERE 1 = 1
                                                      AND A.LOOKUP_TYPE     = 'IF_STOCK_CHECK'
                                                      AND A.SEGMENT1        = 'PLAN_EE'
                                                      AND A.SEGMENT2        = 'MES'
                                                      AND A.SEGMENT3        = 'EE'
                                                      AND A.SEGMENT5        = @v_sum_date
                                                      AND A.ATTRIBUTE1      = 'Y'
                                                   )
                        GROUP BY
                              COMPANY_CODE
                             ,IF_ID
                             ,SUM_COUNT
                        UNION ALL
                        SELECT B.COMPANY_ID         AS COMPANY_ID
                             , A.IF_ID              AS GROUP_SEQ
                             , 1                    AS SND_CNT
                             , 1                    AS RCV_CNT
                          FROM XIF_MES_WIP_LOT_R_SN AS A  WITH(NOLOCK)
                               JOIN (SELECT TOKEN + '_OSCM_SCM_WIP_LOT' AS IF_ID
                                          , SEGMENT4    AS COMPANY_ID
                                       FROM SCM_ADM_LOOKUP_MASTER_DETAIL  A WITH(NOLOCK)
                                            CROSS APPLY dbo.STRING_SPLIT(ATTRIBUTE2, ',')
                                      WHERE 1 = 1
                                        AND A.LOOKUP_TYPE       = 'IF_STOCK_CHECK'
                                        AND A.SEGMENT1          = 'PLAN_EE'
                                        AND A.SEGMENT2          = 'MES'
                                        AND A.SEGMENT3          = 'EE'
                                        AND A.SEGMENT5          != @v_sum_date
                                        AND A.ATTRIBUTE1        = 'Y'
                                    ) AS B
                           ON A.IF_ID = B.IF_ID
                        WHERE 1 = 1
                          AND A.SUM_DATE        = @v_sum_date
                          AND A.PROC_FLAG       = 'N'
                          AND A.DB_TYPE         = 'ELTR'
                          AND A.SUM_COUNT       = 0
                          AND A.COMPANY_CODE    IS NULL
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

                           SELECT NVL(X1.NEW_VALUE1, COMPANY_CODE)  AS COMPANY_ID
                                , IF_ID                             AS GROUP_SEQ
                                , SUM_COUNT                         AS SND_CNT
                                , COUNT(*)                          AS RCV_CNT
                             FROM XIF_MES_WIP_LOT_R_SN A
                                  LEFT OUTER JOIN NERP_CONV_MASTER X1
                                    ON  X1.CODETYPE    = 'COMPANY_ID'
                                    AND A.COMPANY_CODE = X1.OLD_VALUE1
                                    AND X1.ATTRIBUTE5  IN ('1ST', '2ND')
                            WHERE 1 = 1
                              AND SUM_DATE              = V_SUM_DATE
                              AND DB_TYPE IN ('ELTR', 'CELL')
                              AND COMPANY_CODE NOT IN (SELECT A.SEGMENT4
                                                         FROM SCM_ADM_LOOKUP_MASTER_DETAIL A
                                                        WHERE 1 = 1
                                                          AND A.LOOKUP_TYPE     = 'IF_STOCK_CHECK'
                                                          AND A.SEGMENT1        = 'PLAN_EE'
                                                          AND A.SEGMENT2        = 'MES'
                                                          AND A.SEGMENT3        = 'EE'
                                                          AND A.SEGMENT5        = V_SUM_DATE
                                                          AND A.ATTRIBUTE1      = 'Y'
                                                       )
                            GROUP BY COMPANY_CODE
                                   , IF_ID
                                   , SUM_COUNT
                                   , X1.NEW_VALUE1
                            UNION ALL
                            SELECT B.COMPANY_ID  AS COMPANY_ID
                                 , A.IF_ID       AS GROUP_SEQ
                                 , 1             AS SND_CNT
                                 , 1             AS RCV_CNT
                              FROM XIF_MES_WIP_LOT_R_SN A
                                 , (SELECT S.COLUMN_VALUE || '_OSCM_SCM_WIP_LOT' AS IF_ID
                                         , A.SEGMENT4                            AS COMPANY_ID
                                      FROM SCM_ADM_LOOKUP_MASTER_DETAIL A
                                         , TABLE(STRING_SPLIT(A.ATTRIBUTE2, ',')) S
                                     WHERE 1 = 1
                                       AND A.LOOKUP_TYPE       = 'IF_STOCK_CHECK'
                                       AND A.SEGMENT1          = 'PLAN_EE'
                                       AND A.SEGMENT2          = 'MES'
                                       AND A.SEGMENT3          = 'EE'
                                       AND A.SEGMENT5          != V_SUM_DATE
                                       AND A.ATTRIBUTE1        = 'Y'
                                   ) B
                             WHERE A.IF_ID = B.IF_ID
                               AND 1 = 1
                               AND A.SUM_DATE        = V_SUM_DATE
                               AND A.PROC_FLAG       = 'N'
                               AND A.DB_TYPE         = 'ELTR'
                               AND A.SUM_COUNT       = 0
                               AND A.COMPANY_CODE    IS NULL
                             GROUP BY B.COMPANY_ID, A.IF_ID
                           ) X
                    ) A
              WHERE 1 = 1
              GROUP BY COMPANY_ID
        )
        LOOP

            /* COMPANY별 수행여부 체크 */
            SELECT COUNT(*)
              INTO V_COUNT
              FROM SCM_ADM_LOOKUP_MASTER_DETAIL A
             WHERE 1 = 1
               AND A.LOOKUP_TYPE    = 'IF_STOCK_CHECK'
               AND A.SEGMENT1       = 'PLAN_EE'
               AND A.SEGMENT2       = 'MES'
               AND A.SEGMENT3       = 'EE'
               AND A.SEGMENT4       = REC_STOCK.COMPANY_ID
               AND A.SEGMENT5       = V_SUM_DATE
               AND A.ATTRIBUTE1     = 'Y';

            IF REC_STOCK.STOCK_CNT = 0 AND V_COUNT = 0
            THEN

                DELETE FROM GT_XIF_MES_WIP_LOT_R;

/*
                INSERT INTO @XIF_MES_WIP_LOT_R
                SELECT *
                  FROM dbo.XIF_MES_WIP_LOT_R_SN WITH(NOLOCK)
                 WHERE 1 = 1
                   AND PROC_FLAG    = 'N'
                   AND COMPANY_CODE = @company_id
                   AND SUM_DATE     = @v_sum_date
                   AND DB_TYPE      IN ('ELTR', 'CELL')
                   AND PRODID       LIKE 'APC%'
                 ORDER BY
                       IF_SEQ
*/


                INSERT
                  INTO GT_XIF_MES_WIP_LOT_R
                SELECT IF_SEQ
                     , IF_TYPE
                     , IF_ID
                     , IF_RCV_DATE
                     , PROC_FLAG
                     , PROC_DATE
                     , PROC_MSG
                     , SUM_DATE
                     , DB_TYPE
                     , SUM_ID
                     , PRODID
                     , UNIT_CODE
                     , MODLID
                     , PRJT_NAME
                     , WOID
                     , WO_DETL_ID
                     , NVL(X1.NEW_VALUE1, A.COMPANY_CODE)      AS COMPANY_CODE
                     , NVL(X2.NEW_VALUE1, A.SHOPID)            AS SHOPID
                     , AREAID
                     , PROCID
                     , EQSGID
                     , EQPTID
                     , WIPSTAT
                     , WIP_TYPE_CODE
                     , NVL(X3.NEW_VALUE2, A.SLOC_ID)           AS SLOC_ID
                     , EQPT_FLOOR_NO
                     , COATING_AREAID
                     , COATING_EQSGID
                     , COATING_EQPTID
                     , COATING_SIDE_TYPE_CODE
                     , LOTTYPE
                     , LANE_QTY
                     , MKT_TYPE_CODE
                     , MOVE_TYPE_CODE
                     , TO_PROCID
                     , TO_EQSGID
                     , TO_SLOC_ID
                     , CURR_WIP_QLTY_TYPE_CODE
                     , FCS_RWK_FALG
                     , FINL_2ND_OCV_INSP_SEQS
                     , FINL_2ND_OCV_INSP_END_DTTM
                     , PROD_HOLD_FLAG
                     , QLTY_HOLD_FLAG
                     , PROC_HOLD_FLAG
                     , TOTL_QLTY_HOLD_FLAG
                     , QLTY_NO_INSP_FLAG
                     , LONG_TERM_STCK_FLAG
                     , WIPQTY
                     , WIPQTY_IN
                     , WIPQTY_ST
                     , WIPQTY_ED
                     , WIPQTY2
                     , WIPQTY2_IN
                     , WIPQTY2_ST
                     , WIPQTY2_ED
                     , LOTID
                     , BOXID
                     , LOTID_RT
                     , PROD_VER_CODE
                     , PROD_DATE
                     , VLD_DATE
                     , COATING_PROD_DATE
                     , PACKDTTM
                     , UNPACKDTTM
                     , BOXSTAT
                     , BOXTYPE
                     , SHIPTO_ID
                     , SHIPTO_NAME
                     , PACK_NOTE
                     , WH_ID
                     , OQC_JUDG_VALUE
                     , BOX_WIP_STAT_CODE
                     , PROD_HOLD_DATE
                     , PROD_HOLD_NOTE
                     , PROD_HOLD_CODE
                     , PROD_HOLD_USERID
                     , PROD_UNHOLD_SCHD_DATE
                     , PROD_UNHOLD_DATE
                     , PROD_UNHOLD_NOTE
                     , PROD_UNHOLD_CODE
                     , PROD_UNHOLD_USERID
                     , QLTY_HOLD_DATE
                     , QLTY_HOLD_NOTE
                     , QLTY_HOLD_CODE
                     , QLTY_HOLD_USERID
                     , QLTY_UNHOLD_SCHD_DATE
                     , QLTY_UNHOLD_DATE
                     , QLTY_UNHOLD_NOTE
                     , QLTY_UNHOLD_CODE
                     , QLTY_UNHOLD_USERID
                     , PROC_HOLD_DATE
                     , PROC_HOLD_NOTE
                     , PROC_HOLD_CODE
                     , PROC_HOLD_USERID
                     , PROC_UNHOLD_SCHD_DATE
                     , PROC_UNHOLD_DATE
                     , PROC_UNHOLD_NOTE
                     , PROC_UNHOLD_CODE
                     , PROC_UNHOLD_USERID
                     , TOTL_QLTY_HOLD_DATE
                     , TOTL_QLTY_HOLD_NOTE
                     , TOTL_QLTY_HOLD_CODE
                     , TOTL_QLTY_HOLD_USERID
                     , TOTL_QLTY_UNHOLD_SCHD_DATE
                     , TOTL_QLTY_UNHOLD_DATE
                     , TOTL_QLTY_UNHOLD_NOTE
                     , TOTL_QLTY_UNHOLD_CODE
                     , TOTL_QLTY_UNHOLD_USERID
                     , QLTY_NO_INSP_NOTE
                     , SUM_COUNT
                     , SUM_ITEM_SEQNO
                     , SUM_DTTM
                     , IF_DETAIL_CNT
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
                  FROM XIF_MES_WIP_LOT_R_SN A
                       LEFT OUTER JOIN NERP_CONV_MASTER X1
                         ON  X1.CODETYPE    = 'COMPANY_ID'
                         AND A.COMPANY_CODE = X1.OLD_VALUE1
                         AND X1.ATTRIBUTE5  IN ('1ST', '2ND')
                       LEFT OUTER JOIN NERP_CONV_MASTER X2
                         ON  X2.CODETYPE   = 'PLANT_ID'
                         AND A.SHOPID      = X2.OLD_VALUE1
                         AND X2.ATTRIBUTE5 IN ('1ST', '2ND')
                       LEFT OUTER JOIN NERP_CONV_MASTER X3
                         ON  X3.CODETYPE   = 'STORAGE_ID'
                         AND A.SHOPID      = X3.OLD_VALUE1
                         AND A.SLOC_ID     = X3.OLD_VALUE2
                         AND X3.ATTRIBUTE5 IN ('1ST', '2ND')
                 WHERE 1 = 1
                   AND PROC_FLAG    = 'N'
                   AND COMPANY_CODE = REC_STOCK.COMPANY_ID
                   AND SUM_DATE     = V_SUM_DATE
                   AND DB_TYPE      IN ('ELTR', 'CELL')
                   AND PRODID       LIKE 'APC%'
                 ORDER BY IF_SEQ;

                MERGE INTO SSP_DNM_GMES_STOCK_EE M
                USING
                (
                    SELECT S.DIVISION_ID                AS DIVISION_ID
                         , S.COMPANY_ID                 AS COMPANY_ID
                         , S.SCM_SITE_ID                AS FROM_SITE
                         , X.SUM_DATE                   AS YYYYMMDD
                         , CASE WHEN X.DB_TYPE = 'ELTR' THEN 'E' ELSE 'A' END
                                                        AS INSTANCE_TYPE
                         , X.SHOPID                     AS PLANT_ID
                         , X.LOTID                      AS LOT_ID
                         , X.PRODID                     AS ITEM_ID
                         , MAX(X.MODLID)                AS MODEL_ID
                         , MAX(X.PRJT_NAME)             AS PRJT_NAME
                         , NULL                         AS NOW_FACTORY
                         , MAX(X.AREAID)                AS PROD_FACTORY
                         , MAX(X.PROD_VER_CODE)         AS ELECTRODE_VERSION
                         , MAX(X.LANE_QTY)              AS LANE
                         , MAX(X.UNIT_CODE)             AS UOM
                         , MAX(X.WIPQTY2)               AS STOCK_QTY
                         , NULL                         AS STOCK_QTY_PC_M
                         , MIN(X.VLD_DATE)              AS EXPIRATION_DATE
                         , MAX(X.COATING_PROD_DATE)     AS COATING_PROD_DATE
                         , MAX(X.PROCID)                AS OPERATION_ID
                         , MAX(X.EQSGID)                AS LINE_ID
                         , MAX(X.PROD_HOLD_FLAG)        AS MES_HOLD
                         , MAX(X.QLTY_HOLD_FLAG)        AS QMS_HOLD
                         , NULL                         AS MES_HOLD_DATE
                         , NULL                         AS QMS_HOLD_DATE
                         , NULL                         AS MES_UNHOLD_SCHD_DATE
                         , NULL                         AS QMS_UNHOLD_SCHD_DATE
                         , NULL                         AS STORAGE_ID_MES
                         , MAX(X.SLOC_ID)               AS STORAGE_ID_ERP
                         , MAX(X.WIPSTAT)               AS STOCK_STATUS
                         , MAX(X.MOVE_TYPE_CODE)        AS STOCK_TYPE
                         , MAX(X.LOTTYPE)               AS PROD_TYPE
                         , MAX(X.MKT_TYPE_CODE)         AS DOMESTIC_TYPE
                         , MAX(X.IF_ID)                 AS CREATED_BY
                         , MAX(X.IF_RCV_DATE)           AS CREATION_DATE
                         , MAX(X.IF_ID)                 AS LAST_UPDATED_BY
                         , SYSDATE                      AS LAST_UPDATE_DATE
                         , MAX(X.IF_SEQ)                AS ATTRIBUTE1
                         , MAX(X.ATTR_02)               AS ATTRIBUTE2
                         , MAX(X.ATTR_03)               AS ATTRIBUTE3
                         , MAX(X.ATTR_04)               AS ATTRIBUTE4
                         , MAX(X.ATTR_05)               AS ATTRIBUTE5
                         , MAX(X.ATTR_06)               AS ATTRIBUTE6
                         , MAX(X.ATTR_07)               AS ATTRIBUTE7
                         , MAX(X.ATTR_08)               AS ATTRIBUTE8
                         , MAX(X.ATTR_09)               AS ATTRIBUTE9
                         , MAX(X.ATTR_10)               AS ATTRIBUTE10
                      FROM GT_XIF_MES_WIP_LOT_R X
                         , SCM_MST_SITE S
                     WHERE S.PLANT_ID        = X.SHOPID
                       AND S.OPERATION_GROUP = CASE WHEN X.DB_TYPE = 'ELTR' THEN 'E' ELSE 'A' END  /* A:조립 ,E:전극 */
                       AND S.SITE_TYPE       = 'PLANT'
                       AND 1 = 1
                       AND X.SUM_COUNT      <> '0'
                     GROUP BY S.DIVISION_ID
                            , S.COMPANY_ID
                            , S.SCM_SITE_ID
                            , X.SUM_DATE
                            , X.DB_TYPE
                            , X.SHOPID
                            , X.LOTID
                            , X.PRODID
                ) F
                    ON (    F.DIVISION_ID   = M.DIVISION_ID
                       AND F.COMPANY_ID    = M.COMPANY_ID
                       AND F.FROM_SITE     = M.FROM_SITE
                       AND F.YYYYMMDD      = M.YYYYMMDD
                       AND F.INSTANCE_TYPE = M.INSTANCE_TYPE
                       AND F.PLANT_ID      = M.PLANT_ID
                       AND F.LOT_ID        = M.LOT_ID
                       AND F.ITEM_ID       = M.ITEM_ID  )
                WHEN MATCHED THEN
                UPDATE
                   SET M.MODEL_ID             = F.MODEL_ID
                     , M.PRJT_NAME            = F.PRJT_NAME
                     , M.NOW_FACTORY          = F.NOW_FACTORY
                     , M.PROD_FACTORY         = F.PROD_FACTORY
                     , M.ELECTRODE_VERSION    = F.ELECTRODE_VERSION
                     , M.LANE                 = F.LANE
                     , M.UOM                  = F.UOM
                     , M.STOCK_QTY            = F.STOCK_QTY
                     , M.STOCK_QTY_PC_M       = F.STOCK_QTY_PC_M
                     , M.EXPIRATION_DATE      = F.EXPIRATION_DATE
                     , M.COATING_PROD_DATE    = F.COATING_PROD_DATE
                     , M.OPERATION_ID         = F.OPERATION_ID
                     , M.LINE_ID              = F.LINE_ID
                     , M.MES_HOLD             = F.MES_HOLD
                     , M.QMS_HOLD             = F.QMS_HOLD
                     , M.MES_HOLD_DATE        = F.MES_HOLD_DATE
                     , M.QMS_HOLD_DATE        = F.QMS_HOLD_DATE
                     , M.MES_UNHOLD_SCHD_DATE = F.MES_UNHOLD_SCHD_DATE
                     , M.QMS_UNHOLD_SCHD_DATE = F.QMS_UNHOLD_SCHD_DATE
                     , M.STORAGE_ID_MES       = F.STORAGE_ID_MES
                     , M.STORAGE_ID_ERP       = F.STORAGE_ID_ERP
                     , M.STOCK_STATUS         = F.STOCK_STATUS
                     , M.STOCK_TYPE           = F.STOCK_TYPE
                     , M.PROD_TYPE            = F.PROD_TYPE
                     , M.DOMESTIC_TYPE        = F.DOMESTIC_TYPE
                     , M.CREATED_BY           = F.CREATED_BY
                     , M.CREATION_DATE        = F.CREATION_DATE
                     , M.LAST_UPDATED_BY      = F.LAST_UPDATED_BY
                     , M.LAST_UPDATE_DATE     = F.LAST_UPDATE_DATE
                     , M.ATTRIBUTE1           = F.ATTRIBUTE1
                     , M.ATTRIBUTE2           = F.ATTRIBUTE2
                     , M.ATTRIBUTE3           = F.ATTRIBUTE3
                     , M.ATTRIBUTE4           = F.ATTRIBUTE4
                     , M.ATTRIBUTE5           = F.ATTRIBUTE5
                     , M.ATTRIBUTE6           = F.ATTRIBUTE6
                     , M.ATTRIBUTE7           = F.ATTRIBUTE7
                     , M.ATTRIBUTE8           = F.ATTRIBUTE8
                     , M.ATTRIBUTE9           = F.ATTRIBUTE9
                     , M.ATTRIBUTE10          = F.ATTRIBUTE10
                WHEN NOT MATCHED THEN
                INSERT
                     ( DIVISION_ID
                     , COMPANY_ID
                     , FROM_SITE
                     , YYYYMMDD
                     , INSTANCE_TYPE
                     , PLANT_ID
                     , LOT_ID
                     , ITEM_ID
                     , MODEL_ID
                     , PRJT_NAME
                     , NOW_FACTORY
                     , PROD_FACTORY
                     , ELECTRODE_VERSION
                     , LANE
                     , UOM
                     , STOCK_QTY
                     , STOCK_QTY_PC_M
                     , EXPIRATION_DATE
                     , COATING_PROD_DATE
                     , OPERATION_ID
                     , LINE_ID
                     , MES_HOLD
                     , QMS_HOLD
                     , MES_HOLD_DATE
                     , QMS_HOLD_DATE
                     , MES_UNHOLD_SCHD_DATE
                     , QMS_UNHOLD_SCHD_DATE
                     , STORAGE_ID_MES
                     , STORAGE_ID_ERP
                     , STOCK_STATUS
                     , STOCK_TYPE
                     , PROD_TYPE
                     , DOMESTIC_TYPE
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
                     , ATTRIBUTE10 )
                VALUES
                     ( F.DIVISION_ID
                     , F.COMPANY_ID
                     , F.FROM_SITE
                     , F.YYYYMMDD
                     , F.INSTANCE_TYPE
                     , F.PLANT_ID
                     , F.LOT_ID
                     , F.ITEM_ID
                     , F.MODEL_ID
                     , F.PRJT_NAME
                     , F.NOW_FACTORY
                     , F.PROD_FACTORY
                     , F.ELECTRODE_VERSION
                     , F.LANE
                     , F.UOM
                     , F.STOCK_QTY
                     , F.STOCK_QTY_PC_M
                     , F.EXPIRATION_DATE
                     , F.COATING_PROD_DATE
                     , F.OPERATION_ID
                     , F.LINE_ID
                     , F.MES_HOLD
                     , F.QMS_HOLD
                     , F.MES_HOLD_DATE
                     , F.QMS_HOLD_DATE
                     , F.MES_UNHOLD_SCHD_DATE
                     , F.QMS_UNHOLD_SCHD_DATE
                     , F.STORAGE_ID_MES
                     , F.STORAGE_ID_ERP
                     , F.STOCK_STATUS
                     , F.STOCK_TYPE
                     , F.PROD_TYPE
                     , F.DOMESTIC_TYPE
                     , F.CREATED_BY
                     , F.CREATION_DATE
                     , F.LAST_UPDATED_BY
                     , F.LAST_UPDATE_DATE
                     , F.ATTRIBUTE1
                     , F.ATTRIBUTE2
                     , F.ATTRIBUTE3
                     , F.ATTRIBUTE4
                     , F.ATTRIBUTE5
                     , F.ATTRIBUTE6
                     , F.ATTRIBUTE7
                     , F.ATTRIBUTE8
                     , F.ATTRIBUTE9
                     , F.ATTRIBUTE10 );

                /* 인터페이스 테이블 처리 완료 UPDATE */
                /* As-Is UPDATE X ... FROM XIF_MES_WIP_LOT_R_SN X JOIN @XIF_MES_WIP_LOT_R Y ON X.IF_SEQ=Y.IF_SEQ
                         (SET 상수/SYSDATE -> 결정성 OK) -> 상관 UPDATE + EXISTS */
                UPDATE XIF_MES_WIP_LOT_R_SN X
                   SET X.PROC_FLAG = 'Y'
                     , X.PROC_DATE = SYSDATE
                     , X.PROC_MSG  = 'S'
                 WHERE EXISTS (SELECT 1
                                 FROM GT_XIF_MES_WIP_LOT_R Y
                                WHERE Y.IF_SEQ = X.IF_SEQ);

                IF FN_GET_SSP_IF_GMES_STOCK_CHECK('EE', REC_STOCK.COMPANY_ID, TO_CHAR(SYSDATE, 'YYYYMMDD')) = 'Y'
                THEN

                    UPDATE SCM_ADM_LOOKUP_MASTER_DETAIL
                       SET SEGMENT5         = V_SUM_DATE
                         , ATTRIBUTE1       = 'Y'
                         , LAST_UPDATED_BY  = V_BATCH_USER
                         , LAST_UPDATE_DATE = SYSDATE
                     WHERE 1 = 1
                       AND LOOKUP_TYPE      = 'IF_STOCK_CHECK'
                       AND SEGMENT1         = 'PLAN_EE'
                       AND SEGMENT2         = 'MES'
                       AND SEGMENT3         = 'EE'
                       AND SEGMENT4         = REC_STOCK.COMPANY_ID;
                END IF;

            END IF;

        END LOOP;

        /* IF data 삭제 (30일 이전 데이터 삭제) */
        DELETE
          FROM XIF_MES_WIP_LOT_R_SN
         WHERE IF_RCV_DATE < SYSDATE - 30;

        /* data 삭제 (3개월 이전 데이터 삭제) */
        DELETE
          FROM SSP_DNM_GMES_STOCK_EE
         WHERE YYYYMMDD < TO_CHAR(ADD_MONTHS(SYSDATE, -3), 'YYYYMMDD');

        /* -----------------------------------------------------------
           실행 Logic END
           ----------------------------------------------------------- */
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
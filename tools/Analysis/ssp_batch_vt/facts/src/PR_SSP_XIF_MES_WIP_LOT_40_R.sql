PROCEDURE PR_SSP_XIF_MES_WIP_LOT_40_R
/*
 * Program ID   : PR_SSP_XIF_MES_WIP_LOT_40_R
 * Description  : 소형MES LOT 재고 정보 I/F 수신 반영(Every 10 min)
 * OutTable     : XIF_MES_WIP_LOT_R --> SSP_DNM_GMES_STOCK_40
 * Execute      :
 * Program History
 *===================================================================================================
 * Date         In Charge      Description
 *===================================================================================================
 * 20210901     SSP Pjt.       Create.
 * 20220816     SSP Pjt.       소형 팩 로직 추가
 * 20230829     jilee          MODEL_ID 사용을 위해 ATTRIBUTE5 저장
 * 20241001     KHJ            NERP_SSP
 * 2026.07.06   ZIONEX         [PJ202650304] NextSCM Migration
 *                              XIF_MES_WIP_LOT_R_SN = SCM_MGR 시노님(INF_MGR.XIF_MES_WIP_LOT_R, 19c VALID).
 *                              MSSQL 테이블변수 @XIF_MES_WIP_LOT_R -> GTT GT_XIF_MES_WIP_LOT_40_R
 *                              PROC_FLAG UPDATE(As-Is UPDATE X ... FROM XIF X JOIN @테이블변수 Y) -> 상관 UPDATE + EXISTS
 *                              naked 결과셋 SELECT 없음 -> OUT 커서 미추가. INF-R 적용이전 死주석 블록 전수보존.)
 */
IS
    /* LOG 용 변수 설정 */
    V_BATCH_USER    VARCHAR2(150 CHAR)  := 'ssp_batch';
    V_PROGRAM_NAME  VARCHAR2(150 CHAR)  := 'PR_SSP_XIF_MES_WIP_LOT_40_R';
    V_LOG_TYPE      VARCHAR2(30 CHAR);   /* START/END/ERROR/... */
    N_LOG_COUNT     NUMBER := 0;
    V_LOG_MESSAGE   VARCHAR2(1000 CHAR);
    V_DESCRIPTION   VARCHAR2(500 CHAR);      /* ▶ 상세설명 */
    V_TABLE_ID      VARCHAR2(150 CHAR)  := 'SSP_DNM_GMES_STOCK_40'; /* ▶ 테이블 필수 */
    D_EVENT_DATE    DATE;

    /* 임시 실행시간 확인용 */
    V_START_TIME    DATE                := SYSDATE;
    V_EXEC_TIME     VARCHAR2(10 CHAR)   := '';   /* '[00:00]'; */
    V_SEC           NUMBER;

    V_COUNT         NUMBER := 0;
    V_SUM_DATE      VARCHAR2(8 CHAR)    := TO_CHAR(SYSDATE, 'YYYYMMDD');
    /* set @v_sum_date = '20210904' */

    /* NERP 매핑코드 */
    V_G184          VARCHAR2(20 CHAR);
BEGIN
    V_G184 := FN_GET_LOOKUP_VALUE('PR_SSP_XIF_MES_WIP_LOT_40_R', 'G184');

    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' SSP_DNM_GMES_STOCK_40 INSERT LOGIC';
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
					   SELECT A.COMPANY_CODE		AS COMPANY_ID
							, A.IF_ID				AS GROUP_SEQ
							, A.SUM_COUNT			AS SND_CNT
							, COUNT(*)			AS RCV_CNT
						 FROM XIF_MES_WIP_LOT_R_SN AS A  WITH(NOLOCK)
						 	  JOIN SCM_MST_FACTORY_SN AS B WITH(NOLOCK)
			               ON B.PLANT_ID   = A.SHOPID
		                  AND B.FACTORY_ID = A.AREAID
						WHERE 1 = 1
						  AND A.SUM_DATE				= @v_sum_date
						  AND A.DB_TYPE IN ('CELL', 'FORM', 'PACK')
						  --AND B.DIVISION_ID	= CASE WHEN A.SHOPID = 'G184' THEN '82' ELSE '40' END
--						  AND (B.DIVISION_ID	= '40' OR (B.DIVISION_ID = '82' AND A.SHOPID = 'G184' AND IF_ID LIKE 'CMS1%'))
						  AND (B.DIVISION_ID	= '40' OR (B.DIVISION_ID = '82' AND A.SHOPID = dbo.FN_GET_LOOKUP_DETAIL('NERP_HARD_CODE_PLANT'  ,'G184' ,null,'ASIS') AND IF_ID LIKE 'CMS1%'))
				          AND B.SHOP_GROUP_ID IN ('A', 'P')
						  AND A.COMPANY_CODE NOT IN (SELECT A.SEGMENT4
			                                         FROM SCM_ADM_LOOKUP_MASTER_DETAIL  A WITH(NOLOCK)
			                                        WHERE 1 = 1
			                                          AND A.LOOKUP_TYPE		= 'IF_STOCK_CHECK'
			                                          AND A.SEGMENT1		= 'PLAN_40'
			                                          AND A.SEGMENT2		IN ('MES_W', 'MES_F')
			                                          AND A.SEGMENT3		= '40'
			                                          AND A.SEGMENT5		= @v_sum_date
			                                          AND A.ATTRIBUTE1		= 'Y'
			                                       )
--						  AND A.COMPANY_CODE IN ('C100', 'G180')
						  AND A.COMPANY_CODE IN (select VALUE from dbo.FN_GET_LOOKUP_DETAIL('NERP_HARD_CODE_COMPANY','ESOC_ESNJ',null,'ASIS'))
						GROUP BY
						      A.COMPANY_CODE
							 ,A.IF_ID
							 ,A.SUM_COUNT
					   ) X
                ) A
		  WHERE 1 = 1
		  GROUP BY
		        COMPANY_ID
		;
*/
        /* COMPANY 별 I/F 건수와 전송 대상 건수 체크 */
        /* INF-R 적용 이후 */
        FOR REC_STOCK IN (
            SELECT COMPANY_ID
                 , SUM(CHECK_CNT) AS STOCK_CNT
            FROM   (
                    SELECT COMPANY_ID
                         , GROUP_SEQ
                         , SND_CNT
                         , RCV_CNT
                         , CASE WHEN SND_CNT = 0 THEN 0
                                WHEN SND_CNT IS NULL THEN 1
                           ELSE CASE WHEN RCV_CNT <> SND_CNT THEN 1 ELSE 0 END
                           END   AS CHECK_CNT
                    FROM   (
                            SELECT A.COMPANY_CODE          AS COMPANY_ID
                                 , A.IF_ID                 AS GROUP_SEQ
                                 , A.SUM_COUNT             AS SND_CNT
                                 , COUNT(*)                AS RCV_CNT
                            FROM   (
                                        SELECT    NVL(X1.NEW_VALUE1, A.COMPANY_CODE) AS COMPANY_CODE
                                                , A.IF_ID, A.SUM_COUNT
                                                , NVL(X2.NEW_VALUE1, A.SHOPID) AS SHOPID
                                                , A.AREAID, A.SUM_DATE, A.DB_TYPE
                                        FROM   XIF_MES_WIP_LOT_R_SN A

                                        LEFT OUTER JOIN NERP_CONV_MASTER X1
                                        ON  X1.CODETYPE = 'COMPANY_ID'
                                        AND A.COMPANY_CODE = X1.OLD_VALUE1
                                        AND X1.ATTRIBUTE5 IN ('1ST', '2ND')
                                        LEFT OUTER JOIN NERP_CONV_MASTER X2
                                        ON  X2.CODETYPE = 'PLANT_ID'
                                        AND A.SHOPID = X2.OLD_VALUE1
                                        AND X2.ATTRIBUTE5 IN ('1ST', '2ND')
                                    ) A
                                 , SCM_MST_FACTORY_SN B
                            WHERE  1 = 1
                            AND    B.PLANT_ID   = A.SHOPID
                            AND    B.FACTORY_ID = A.AREAID
                            AND    A.SUM_DATE = V_SUM_DATE
                            AND    A.DB_TYPE IN ('CELL', 'FORM', 'PACK')
                            /* AND B.DIVISION_ID	= CASE WHEN A.SHOPID = 'G184' THEN '82' ELSE '40' END */
/* AND (B.DIVISION_ID	= '40' OR (B.DIVISION_ID = '82' AND A.SHOPID = 'G184' AND IF_ID LIKE 'CMS1%')) */
                            AND    (B.DIVISION_ID = '40' OR (B.DIVISION_ID = '82' AND A.SHOPID = V_G184 AND A.IF_ID LIKE 'CMS1%') OR (A.IF_ID LIKE 'OMS4%'))
                            AND    B.SHOP_GROUP_ID IN ('A', 'P')
                            AND    A.COMPANY_CODE NOT IN (SELECT A.SEGMENT4
                                                          FROM   SCM_ADM_LOOKUP_MASTER_DETAIL  A
                                                          WHERE  1 = 1
                                                          AND    A.LOOKUP_TYPE = 'IF_STOCK_CHECK'
                                                          AND    A.SEGMENT1 = 'PLAN_40'
                                                          AND    A.SEGMENT2 IN ('MES_W', 'MES_F')
                                                          AND    A.SEGMENT3 = '40'
                                                          AND    A.SEGMENT5 = V_SUM_DATE
                                                          AND    A.ATTRIBUTE1 = 'Y'
                                                         )
/* AND A.COMPANY_CODE IN ('C100', 'G180') */
                            AND    A.COMPANY_CODE IN (SELECT COLUMN_VALUE FROM TABLE(FN_LIST_LOOKUP_VALUE('PR_SSP_XIF_MES_WIP_LOT_40_R', 'ESOC_ESNJ')))
                            GROUP BY
                                  A.COMPANY_CODE
                                 ,A.IF_ID
                                 ,A.SUM_COUNT
                           ) X
                   ) A
            WHERE  1 = 1
            GROUP BY
                  COMPANY_ID
        )
        LOOP

            /* COMPANY별 수행여부 체크 */
            SELECT COUNT(*)
            INTO   V_COUNT
            FROM   SCM_ADM_LOOKUP_MASTER_DETAIL  A
            WHERE  1 = 1
            AND    A.LOOKUP_TYPE = 'IF_STOCK_CHECK'
            AND    A.SEGMENT1 = 'PLAN_40'
            AND    A.SEGMENT2 IN ('MES_W', 'MES_F')
            AND    A.SEGMENT3 = '40'
            AND    A.SEGMENT4 = REC_STOCK.COMPANY_ID
            AND    A.SEGMENT5 = V_SUM_DATE
            AND    A.ATTRIBUTE1 = 'Y'
            ;

            IF REC_STOCK.STOCK_CNT = 0 AND V_COUNT = 0
            THEN

                /* ---------------------------------------------------------------------- */
                /* LOOKUP 자동 추가 */
                /* ---------------------------------------------------------------------- */

                /* LOOKUP : MES_POUCH_OPERATION */
/* INF-R 적용 이전
				-- LOOKUP : MES_POUCH_OPERATION
				INSERT INTO SCM_ADM_LOOKUP_MASTER_DETAIL (
					   LOOKUP_TYPE
					  ,SEGMENT1     -- CELL_TYPE
					  ,SEGMENT2     -- OPERATION_ID
					  ,SEGMENT3
					  ,SEGMENT4
					  ,SEGMENT5
					  ,ATTRIBUTE1
					  ,DISPLAY_SEQ
					  ,VALID_YN
					  ,DESCRIPTION
					  ,CREATED_BY
					  ,CREATION_DATE
					  ,LAST_UPDATED_BY
					  ,LAST_UPDATE_DATE
					  )
				SELECT 'MES_POUCH_OPERATION'		AS LOOKUP_TYPE
					  ,ISNULL(D.SEGMENT3, '')		AS CELL_TYPE
					  ,A.PROCID                     AS OPERATION_ID
					  ,E.OPERATION_NAME
					  ,'-'
					  ,'-'
					  ,'-'
					  ,10   AS DISPLAY_SEQ
					  ,'Y'  AS VALID_YN
					  ,'System Auto Create'			AS DESCRIPTION
					  ,@v_batch_user				AS CREATED_BY
					  ,getdate()					AS CREATION_DATE
					  ,@v_batch_user				AS LAST_UPDATED_BY
					  ,getdate()					AS LAST_UPDATE_DATE
				  FROM XIF_MES_WIP_LOT_R_SN  A WITH(NOLOCK)
					   JOIN SCM_MST_FACTORY_SN  B WITH(NOLOCK)
					ON B.PLANT_ID		= A.SHOPID
				   AND B.FACTORY_ID		= A.AREAID
					   JOIN SCP_MST_FINAL_ITEM  C WITH(NOLOCK)
					ON C.DIVISION_ID	= B.DIVISION_ID
				   AND C.ITEM_ID		= A.PRODID
					   JOIN SCM_ADM_LOOKUP_MASTER_DETAIL D WITH(NOLOCK)
					ON D.SEGMENT3		= 'P'
				   AND D.LOOKUP_TYPE	= 'CELL_TYPE_CODE'
				   AND D.VALID_YN		= 'Y'
				   AND D.SEGMENT1		= C.CELL_TYPE_GROUP_CODE
					   JOIN SCM_MST_OPERATION_SN  E WITH(NOLOCK)
					ON E.OPERATION_ID	= A.PROCID
				 WHERE 1 = 1
				   AND A.SUM_DATE		= @v_sum_date
				   AND A.COMPANY_CODE	= @company_id
				   AND A.DB_TYPE		IN ('CELL', 'FORM')
				   AND A.SHOPID IS NOT NULL
				   AND B.DIVISION_ID	= '40'
				   AND ISNULL(C.CELL_TYPE_GROUP_CODE, '') = 'P'
				   AND NOT EXISTS (
								  SELECT 1
									FROM SCM_ADM_LOOKUP_MASTER_DETAIL  B WITH(NOLOCK)
								   WHERE 1 = 1
									 AND B.LOOKUP_TYPE = 'MES_STOCK_EXCEPT_OPERATION'
									 AND B.VALID_YN    = 'Y'
									 AND B.SEGMENT1    =  A.PROCID
								  )
				   AND NOT EXISTS (
								  SELECT 1
									FROM SCM_ADM_LOOKUP_MASTER_DETAIL  B WITH(NOLOCK)
								   WHERE 1 = 1
									 AND B.LOOKUP_TYPE = 'MES_POUCH_OPERATION'
									 AND B.SEGMENT1    =  ISNULL(C.CELL_TYPE_GROUP_CODE, '')
									 AND B.SEGMENT2    = A.PROCID
								  )
				GROUP BY
					  ISNULL(D.SEGMENT3, '')
					, A.PROCID
					, E.OPERATION_NAME
				;
*/
                /* INF-R 적용 이후 */
                /* LOOKUP : MES_POUCH_OPERATION */
                INSERT INTO SCM_ADM_LOOKUP_MASTER_DETAIL (
                       LOOKUP_TYPE
                      ,SEGMENT1     /* CELL_TYPE */
                      ,SEGMENT2     /* OPERATION_ID */
                      ,SEGMENT3
                      ,SEGMENT4
                      ,SEGMENT5
                      ,ATTRIBUTE1
                      ,DISPLAY_SEQ
                      ,VALID_YN
                      ,DESCRIPTION
                      ,CREATED_BY
                      ,CREATION_DATE
                      ,LAST_UPDATED_BY
                      ,LAST_UPDATE_DATE
                      )
                SELECT 'MES_POUCH_OPERATION'        AS LOOKUP_TYPE
                      ,D.SEGMENT3                   AS CELL_TYPE   /* As-Is ISNULL(D.SEGMENT3,''): D.SEGMENT3='P' 조인고정으로 기본값 도달불가 */
                      ,A.PROCID                     AS OPERATION_ID
                      ,E.OPERATION_NAME
                      ,'-'
                      ,'-'
                      ,'-'
                      ,10   AS DISPLAY_SEQ
                      ,'Y'  AS VALID_YN
                      ,'System Auto Create'         AS DESCRIPTION
                      ,V_BATCH_USER                 AS CREATED_BY
                      ,SYSDATE                       AS CREATION_DATE
                      ,V_BATCH_USER                 AS LAST_UPDATED_BY
                      ,SYSDATE                       AS LAST_UPDATE_DATE
                  FROM (
                            SELECT    A.PROCID
                                    , NVL(X1.NEW_VALUE1, A.COMPANY_CODE) AS COMPANY_CODE
                                    , A.AREAID, A.PRODID, A.SUM_DATE
                                    , NVL(X2.NEW_VALUE1, A.SHOPID) AS SHOPID
                                    , A.DB_TYPE
                            FROM   XIF_MES_WIP_LOT_R_SN A

                            LEFT OUTER JOIN NERP_CONV_MASTER X1
                            ON  X1.CODETYPE = 'COMPANY_ID'
                            AND A.COMPANY_CODE = X1.OLD_VALUE1
                            AND X1.ATTRIBUTE5 IN ('1ST', '2ND')
                            LEFT OUTER JOIN NERP_CONV_MASTER X2
                            ON  X2.CODETYPE = 'PLANT_ID'
                            AND A.SHOPID = X2.OLD_VALUE1
                            AND X2.ATTRIBUTE5 IN ('1ST', '2ND')
                       ) A
                     , SCM_MST_FACTORY_SN           B
                     , SCP_MST_FINAL_ITEM           C
                     , SCM_ADM_LOOKUP_MASTER_DETAIL D
                     , SCM_MST_OPERATION_SN         E
                 WHERE 1 = 1
                   AND B.PLANT_ID       = A.SHOPID
                   AND B.FACTORY_ID     = A.AREAID
                   AND C.DIVISION_ID    = B.DIVISION_ID
                   AND C.ITEM_ID        = A.PRODID
                   AND D.SEGMENT3       = 'P'
                   AND D.LOOKUP_TYPE    = 'CELL_TYPE_CODE'
                   AND D.VALID_YN       = 'Y'
                   AND D.SEGMENT1       = C.CELL_TYPE_GROUP_CODE
                   AND E.OPERATION_ID   = A.PROCID
                   AND A.SUM_DATE       = V_SUM_DATE
                   AND A.COMPANY_CODE   = REC_STOCK.COMPANY_ID
                   AND A.DB_TYPE        IN ('CELL', 'FORM')
                   AND A.SHOPID IS NOT NULL
                   AND B.DIVISION_ID    = '40'
                   AND C.CELL_TYPE_GROUP_CODE = 'P'   /* As-Is ISNULL(C.CELL_TYPE_GROUP_CODE,'')='P' 등가(NULL<>'P') */
                   AND NOT EXISTS (
                                  SELECT 1
                                    FROM SCM_ADM_LOOKUP_MASTER_DETAIL  B
                                   WHERE 1 = 1
                                     AND B.LOOKUP_TYPE = 'MES_STOCK_EXCEPT_OPERATION'
                                     AND B.VALID_YN    = 'Y'
                                     AND B.SEGMENT1    =  A.PROCID
                                  )
                   AND NOT EXISTS (
                                  SELECT 1
                                    FROM SCM_ADM_LOOKUP_MASTER_DETAIL  B
                                   WHERE 1 = 1
                                     AND B.LOOKUP_TYPE = 'MES_POUCH_OPERATION'
                                     AND B.SEGMENT1    =  C.CELL_TYPE_GROUP_CODE   /* As-Is ISNULL(..,''): 상위 WHERE 로 'P' 고정 */
                                     AND B.SEGMENT2    = A.PROCID
                                  )
                GROUP BY
                      D.SEGMENT3
                    , A.PROCID
                    , E.OPERATION_NAME
                ;

/* INF-R 적용 이전
				-- LOOKUP : POUCH_WH_IN_DAY
				INSERT INTO SCM_ADM_LOOKUP_MASTER_DETAIL (
					   LOOKUP_TYPE
					  ,SEGMENT1     -- CELL_TYPE
					  ,SEGMENT2     -- OPERATION_ID
					  ,SEGMENT3
					  ,SEGMENT4
					  ,SEGMENT5
					  ,DISPLAY_SEQ
					  ,VALID_YN
					  ,DESCRIPTION
					  ,CREATED_BY
					  ,CREATION_DATE
					  ,LAST_UPDATED_BY
					  ,LAST_UPDATE_DATE
					  )
				SELECT 'POUCH_WH_IN_DAY'       AS LOOKUP_TYPE
					  ,SUBSTRING(A.PRODID, 1, 3)  AS SEGMENT1 -- POUCH_ITEM_GROUP
					  ,CASE WHEN SUBSTRING(A.PRODID, 1, 3) IN ('MDP','MIP','MTP') THEN '3'
							ELSE '2' END            AS SEGMENT2  -- WH_IN_DAY
					  ,'-'   AS SEGMENT3
					  ,'-'   AS SEGMENT4
					  ,'-'   AS SEGMENT5
					  ,10    AS DISPLAY_SEQ
					  ,'Y'   AS VALID_YN
					  ,'System Auto Create'   AS DESCRIPTION
					  ,'System'
					  ,getdate()        AS CREATION_DATE
					  ,'System'
					  ,getdate()        AS LAST_UPDATE_DATE
				  FROM XIF_MES_WIP_LOT_R_SN  A WITH(NOLOCK)
					   JOIN SCM_MST_FACTORY_SN  B WITH(NOLOCK)
					ON B.PLANT_ID		= A.SHOPID
				   AND B.FACTORY_ID		= A.AREAID
					   JOIN SCP_MST_FINAL_ITEM  C WITH(NOLOCK)
					ON C.DIVISION_ID	= B.DIVISION_ID
				   AND C.ITEM_ID		= A.PRODID
					   JOIN SCM_ADM_LOOKUP_MASTER_DETAIL D WITH(NOLOCK)
					ON D.SEGMENT3		= 'P'
				   AND D.LOOKUP_TYPE	= 'CELL_TYPE_CODE'
				   AND D.VALID_YN		= 'Y'
				   AND D.SEGMENT1		= C.CELL_TYPE_GROUP_CODE
					   JOIN SCM_MST_OPERATION_SN  E WITH(NOLOCK)
					ON E.OPERATION_ID	= A.PROCID
				 WHERE 1 = 1
				   AND A.SUM_DATE		= @v_sum_date
				   AND A.COMPANY_CODE	= @company_id
				   AND A.DB_TYPE		IN ('CELL', 'FORM')
				   AND A.SHOPID IS NOT NULL
				   AND B.DIVISION_ID	= '40'
				   AND NOT EXISTS (
								  SELECT 1
									FROM SCM_ADM_LOOKUP_MASTER_DETAIL  B WITH(NOLOCK)
								   WHERE 1 = 1
									 AND B.LOOKUP_TYPE = 'POUCH_WH_IN_DAY'
									 AND B.VALID_YN    = 'Y'
									 AND B.SEGMENT1    =  SUBSTRING(A.PRODID, 1, 3)
								  )
				GROUP BY
					  SUBSTRING(A.PRODID, 1, 3)
				;
*/
                /* INF-R 적용 이후 */
                /* LOOKUP : POUCH_WH_IN_DAY */
                INSERT INTO SCM_ADM_LOOKUP_MASTER_DETAIL (
                       LOOKUP_TYPE
                      ,SEGMENT1     /* CELL_TYPE */
                      ,SEGMENT2     /* OPERATION_ID */
                      ,SEGMENT3
                      ,SEGMENT4
                      ,SEGMENT5
                      ,DISPLAY_SEQ
                      ,VALID_YN
                      ,DESCRIPTION
                      ,CREATED_BY
                      ,CREATION_DATE
                      ,LAST_UPDATED_BY
                      ,LAST_UPDATE_DATE
                      )
                SELECT 'POUCH_WH_IN_DAY'       AS LOOKUP_TYPE
                      ,SUBSTR(A.PRODID, 1, 3)  AS SEGMENT1 /* POUCH_ITEM_GROUP */
                      ,CASE WHEN SUBSTR(A.PRODID, 1, 3) IN ('MDP', 'MIP', 'MTP') THEN '3'
                            ELSE '2' END            AS SEGMENT2  /* WH_IN_DAY */
                      ,'-'   AS SEGMENT3
                      ,'-'   AS SEGMENT4
                      ,'-'   AS SEGMENT5
                      ,10    AS DISPLAY_SEQ
                      ,'Y'   AS VALID_YN
                      ,'System Auto Create'   AS DESCRIPTION
                      ,'System'
                      ,SYSDATE        AS CREATION_DATE
                      ,'System'
                      ,SYSDATE        AS LAST_UPDATE_DATE
                  FROM (
                            SELECT    A.PROCID
                                    , NVL(X1.NEW_VALUE1, A.COMPANY_CODE) AS COMPANY_CODE
                                    , NVL(X2.NEW_VALUE1, A.SHOPID) AS SHOPID
                                    , A.AREAID, A.PRODID, A.SUM_DATE
                                    , A.DB_TYPE
                            FROM   XIF_MES_WIP_LOT_R_SN A

                            LEFT OUTER JOIN NERP_CONV_MASTER X1
                            ON  X1.CODETYPE = 'COMPANY_ID'
                            AND A.COMPANY_CODE = X1.OLD_VALUE1
                            AND X1.ATTRIBUTE5 IN ('1ST', '2ND')
                            LEFT OUTER JOIN NERP_CONV_MASTER X2
                            ON  X2.CODETYPE = 'PLANT_ID'
                            AND A.SHOPID = X2.OLD_VALUE1
                            AND X2.ATTRIBUTE5 IN ('1ST', '2ND')
                       ) A
                     , SCM_MST_FACTORY_SN           B
                     , SCP_MST_FINAL_ITEM           C
                     , SCM_ADM_LOOKUP_MASTER_DETAIL D
                     , SCM_MST_OPERATION_SN         E
                 WHERE 1 = 1
                   AND B.PLANT_ID       = A.SHOPID
                   AND B.FACTORY_ID     = A.AREAID
                   AND C.DIVISION_ID    = B.DIVISION_ID
                   AND C.ITEM_ID        = A.PRODID
                   AND D.SEGMENT3       = 'P'
                   AND D.LOOKUP_TYPE    = 'CELL_TYPE_CODE'
                   AND D.VALID_YN       = 'Y'
                   AND D.SEGMENT1       = C.CELL_TYPE_GROUP_CODE
                   AND E.OPERATION_ID   = A.PROCID
                   AND A.SUM_DATE       = V_SUM_DATE
                   AND A.COMPANY_CODE   = REC_STOCK.COMPANY_ID
                   AND A.DB_TYPE        IN ('CELL', 'FORM')
                   AND A.SHOPID IS NOT NULL
                   AND B.DIVISION_ID    = '40'
                   AND NOT EXISTS (
                                  SELECT 1
                                    FROM SCM_ADM_LOOKUP_MASTER_DETAIL  B
                                   WHERE 1 = 1
                                     AND B.LOOKUP_TYPE = 'POUCH_WH_IN_DAY'
                                     AND B.VALID_YN    = 'Y'
                                     AND B.SEGMENT1    =  SUBSTR(A.PRODID, 1, 3)
                                  )
                GROUP BY
                      SUBSTR(A.PRODID, 1, 3)
                ;

                /* ---------------------------------------------------------------------- */

                DELETE FROM GT_XIF_MES_WIP_LOT_40_R;

/* INF-R 적용 이전
				INSERT INTO @XIF_MES_WIP_LOT_R
				SELECT X.*
				  FROM dbo.XIF_MES_WIP_LOT_R_SN AS X WITH(NOLOCK)
                       JOIN SCM_MST_FACTORY_SN AS A WITH(NOLOCK)
			        ON A.PLANT_ID   = X.SHOPID
		           AND A.FACTORY_ID = X.AREAID
				 WHERE 1 = 1
				   AND X.PROC_FLAG		= 'N'
				   AND X.COMPANY_CODE	= @company_id
				   AND X.SUM_DATE		= @v_sum_date
				   AND X.DB_TYPE		IN ('CELL', 'FORM', 'PACK')
				   AND X.PRODID			NOT LIKE 'APC%'
				   AND A.DIVISION_ID	= '40'
				   AND A.SHOP_GROUP_ID  IN ('A', 'P')		-- 소형 셀/책
				 ORDER BY
				       X.IF_SEQ
*/
                /* INF-R 적용 이후 */
                INSERT INTO GT_XIF_MES_WIP_LOT_40_R
                SELECT X.*
                  FROM  (
                            SELECT   IF_SEQ, IF_TYPE, IF_ID, IF_RCV_DATE, PROC_FLAG
                                    ,PROC_DATE, PROC_MSG, SUM_DATE, DB_TYPE, SUM_ID, PRODID
                                    ,UNIT_CODE, MODLID, PRJT_NAME, WOID, WO_DETL_ID
                                    ,NVL(X1.NEW_VALUE1, A.COMPANY_CODE) AS COMPANY_CODE
                                    ,NVL(X2.NEW_VALUE1, A.SHOPID) AS SHOPID
                                    ,AREAID, PROCID, EQSGID, EQPTID
                                    ,WIPSTAT, WIP_TYPE_CODE
                                    ,NVL(X2.NEW_VALUE2, A.SLOC_ID) AS SLOC_ID
                                    ,EQPT_FLOOR_NO
                                    ,COATING_AREAID, COATING_EQSGID, COATING_EQPTID
                                    ,COATING_SIDE_TYPE_CODE, LOTTYPE
                                    ,LANE_QTY, MKT_TYPE_CODE, MOVE_TYPE_CODE
                                    ,TO_PROCID, TO_EQSGID
                                    ,NVL(X3.NEW_VALUE2, A.TO_SLOC_ID) AS TO_SLOC_ID
                                    ,CURR_WIP_QLTY_TYPE_CODE, FCS_RWK_FALG
                                    ,FINL_2ND_OCV_INSP_SEQS, FINL_2ND_OCV_INSP_END_DTTM, PROD_HOLD_FLAG
                                    ,QLTY_HOLD_FLAG, PROC_HOLD_FLAG, TOTL_QLTY_HOLD_FLAG, QLTY_NO_INSP_FLAG, LONG_TERM_STCK_FLAG
                                    ,WIPQTY, WIPQTY_IN, WIPQTY_ST, WIPQTY_ED, WIPQTY2, WIPQTY2_IN, WIPQTY2_ST, WIPQTY2_ED
                                    ,LOTID, BOXID, LOTID_RT, PROD_VER_CODE, PROD_DATE, VLD_DATE, COATING_PROD_DATE
                                    ,PACKDTTM, UNPACKDTTM, BOXSTAT, BOXTYPE
                                    ,SHIPTO_ID, SHIPTO_NAME, PACK_NOTE, WH_ID
                                    ,OQC_JUDG_VALUE, BOX_WIP_STAT_CODE, PROD_HOLD_DATE
                                    ,PROD_HOLD_NOTE, PROD_HOLD_CODE, PROD_HOLD_USERID
                                    ,PROD_UNHOLD_SCHD_DATE, PROD_UNHOLD_DATE, PROD_UNHOLD_NOTE, PROD_UNHOLD_CODE, PROD_UNHOLD_USERID
                                    ,QLTY_HOLD_DATE, QLTY_HOLD_NOTE, QLTY_HOLD_CODE, QLTY_HOLD_USERID
                                    ,QLTY_UNHOLD_SCHD_DATE, QLTY_UNHOLD_DATE, QLTY_UNHOLD_NOTE, QLTY_UNHOLD_CODE, QLTY_UNHOLD_USERID
                                    ,PROC_HOLD_DATE, PROC_HOLD_NOTE, PROC_HOLD_CODE, PROC_HOLD_USERID
                                    ,PROC_UNHOLD_SCHD_DATE, PROC_UNHOLD_DATE, PROC_UNHOLD_NOTE, PROC_UNHOLD_CODE, PROC_UNHOLD_USERID
                                    ,TOTL_QLTY_HOLD_DATE, TOTL_QLTY_HOLD_NOTE, TOTL_QLTY_HOLD_CODE, TOTL_QLTY_HOLD_USERID
                                    ,TOTL_QLTY_UNHOLD_SCHD_DATE, TOTL_QLTY_UNHOLD_DATE, TOTL_QLTY_UNHOLD_NOTE, TOTL_QLTY_UNHOLD_CODE, TOTL_QLTY_UNHOLD_USERID
                                    ,QLTY_NO_INSP_NOTE
                                    ,SUM_COUNT, SUM_ITEM_SEQNO, SUM_DTTM, IF_DETAIL_CNT
                                    ,ATTR_01, ATTR_02, ATTR_03, ATTR_04, ATTR_05
                                    ,ATTR_06, ATTR_07, ATTR_08, ATTR_09, ATTR_10
                            FROM   XIF_MES_WIP_LOT_R_SN A

                            LEFT OUTER JOIN NERP_CONV_MASTER X1
                            ON  X1.CODETYPE = 'COMPANY_ID'
                            AND A.COMPANY_CODE = X1.OLD_VALUE1
                            AND X1.ATTRIBUTE5 IN ('1ST', '2ND')
                            LEFT OUTER JOIN NERP_CONV_MASTER X2
                            ON  X2.CODETYPE = 'STORAGE_ID'
                            AND A.SHOPID = X2.OLD_VALUE1
                            AND A.SLOC_ID = X2.OLD_VALUE2
                            AND X2.ATTRIBUTE5 IN ('1ST', '2ND')
                            LEFT OUTER JOIN NERP_CONV_MASTER X3
                            ON  X3.CODETYPE = 'STORAGE_ID'
                            AND A.SHOPID = X3.OLD_VALUE1
                            AND A.TO_SLOC_ID = X3.OLD_VALUE2
                            AND X3.ATTRIBUTE5 IN ('1ST', '2ND')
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
                   AND A.DIVISION_ID    = '40'
                   AND A.SHOP_GROUP_ID  IN ('A', 'P')       /* 소형 셀/책 */
                   /* AND A.LOTID_RT IS NOT NULL -- 필수항목 누락에 대한 예외처리 (2025/08/05) */
                 ORDER BY
                       X.IF_SEQ
                ;


                MERGE INTO SSP_DNM_GMES_STOCK_40 M
                USING
                (
                    /* 40 셀:원/각 */
                    SELECT
                           C.DIVISION_ID                AS DIVISION_ID      /* */
                          ,C.COMPANY_ID                 AS COMPANY_ID       /* */
                          ,C.SCM_SITE_ID                AS FROM_SITE        /* */
                          ,X.SUM_DATE                   AS YYYYMMDD         /* */
                          ,CASE WHEN MAX(X.PROD_HOLD_FLAG) = 'Y' OR MAX(X.QLTY_HOLD_FLAG) = 'Y' THEN 'N'
                                ELSE 'Y' END AS AVAILABLE_YN
                          ,MAX(X.SHOPID)                AS PLANT_ID
                          ,X.PRODID                     AS ITEM_ID          /* */
                          /* jilee 20230829 */
                          ,X.MODLID                     AS MODEL_ID
                          ,MAX(X.PRJT_NAME)             AS NICK_NAME
                          ,X.LOTID_RT                   AS LOT_ID           /* */
                          ,MAX(NVL(F.ATTRIBUTE1, X.LOTTYPE))
                                                        AS LOT_TYPE
                          ,SUM(X.WIPQTY2)               AS LOT_QTY
                          ,MAX(X.PROD_HOLD_FLAG)        AS MES_HOLD_YN
                          ,MAX(X.QLTY_HOLD_FLAG)        AS QMS_HOLD_YN
                          ,MAX(X.LONG_TERM_STCK_FLAG)   AS LONGTERM_HOLD_YN
                          ,MIN(X.VLD_DATE)              AS JUDG_VLD_DATE
                          ,MAX(X.PROD_HOLD_DATE)        AS HOLD_DATE
                          ,MAX(X.PROD_UNHOLD_SCHD_DATE) AS MES_HOLD_RELEASE
                          ,MAX(X.QLTY_UNHOLD_SCHD_DATE) AS QMS_HOLD_RELEASE
                          ,SUM(CASE WHEN X.CURR_WIP_QLTY_TYPE_CODE = 'N' THEN CAST(X.WIPQTY AS NUMBER(18, 0)) ELSE 0 END) AS DFCT_QTY
                          ,V_BATCH_USER                 AS CREATED_BY
                          ,SYSDATE                       AS CREATION_DATE
                          ,V_BATCH_USER                 AS LAST_UPDATED_BY
                          ,SYSDATE                       AS LAST_UPDATE_DATE
                      FROM GT_XIF_MES_WIP_LOT_40_R          X
                         , SCM_MST_FACTORY_SN               A
                         , SCP_MST_FINAL_ITEM               B
                         , SCM_MST_SITE                     C
                         , SCM_ADM_LOOKUP_MASTER_DETAIL     D
                         , SCM_ADM_LOOKUP_MASTER_DETAIL     F
                     WHERE 1 = 1
                       AND A.PLANT_ID       = X.SHOPID
                       AND A.FACTORY_ID     = X.AREAID
                       AND B.DIVISION_ID    = A.DIVISION_ID
                       AND B.ITEM_ID        = X.PRODID
                       AND C.PLANT_ID               = A.PLANT_ID
                       AND C.SITE_TYPE              = 'PLANT'
                       AND C.OPERATION_GROUP        = A.SHOP_GROUP_ID
                       AND D.SEGMENT3       <> 'P'
                       AND D.LOOKUP_TYPE    = 'CELL_TYPE_CODE'
                       AND D.VALID_YN       = 'Y'
                       AND D.SEGMENT1       = B.CELL_TYPE_GROUP_CODE  /* C:Cylindrical, R:Prismatic */
                       AND F.LOOKUP_TYPE(+) = 'MES_LOTTYPE'
                       AND F.VALID_YN(+)    = 'Y'
                       AND F.SEGMENT1(+)    = X.LOTTYPE
                       AND X.SUM_COUNT <> '0'
                       AND X.PROCID NOT IN (SELECT SEGMENT1
                                              FROM SCM_ADM_LOOKUP_MASTER_DETAIL
                                             WHERE LOOKUP_TYPE = 'MES_STOCK_EXCEPT_OPERATION'
                                               AND VALID_YN    = 'Y'
                                           )
                       AND A.SHOP_GROUP_ID  = 'A'
                     GROUP BY
                           C.DIVISION_ID
                          ,C.COMPANY_ID
                          ,C.SCM_SITE_ID
                          ,X.SUM_DATE
                          ,X.PRODID
                          /* jilee 20230829 */
                          ,X.MODLID
                          ,X.LOTID_RT

                    /* 40 셀:파우치 */
                    UNION ALL
                    SELECT
                           C.DIVISION_ID                AS DIVISION_ID      /* */
                          ,C.COMPANY_ID                 AS COMPANY_ID       /* */
                          ,C.SCM_SITE_ID                AS FROM_SITE        /* */
                          ,X.SUM_DATE                   AS YYYYMMDD         /* */
                          ,CASE WHEN MAX(X.PROD_HOLD_FLAG) = 'N' AND MAX(X.QLTY_HOLD_FLAG) = 'N' THEN 'Y'
                                ELSE 'N' END AS AVAILABLE_YN
                          ,MAX(X.SHOPID)                AS PLANT_ID
                          ,X.PRODID                     AS ITEM_ID          /* */
                          /* jilee 20230829 */
                          ,X.MODLID                     AS MODEL_ID
                          ,MAX(X.PRJT_NAME)             AS NICK_NAME
                          ,X.LOTID_RT                   AS LOT_ID
                          ,MAX(NVL(F.ATTRIBUTE1, X.LOTTYPE))
                                                        AS LOT_TYPE
                          ,SUM(X.WIPQTY2)               AS LOT_QTY
                          ,MAX(X.PROD_HOLD_FLAG)        AS MES_HOLD_YN
                          ,MAX(X.QLTY_HOLD_FLAG)        AS QMS_HOLD_YN
                          ,MAX(X.LONG_TERM_STCK_FLAG)   AS LONGTERM_HOLD_YN
                          ,MIN(X.VLD_DATE)              AS JUDG_VLD_DATE
                          ,MAX(X.PROD_HOLD_DATE)        AS HOLD_DATE
                          ,MAX(X.PROD_UNHOLD_SCHD_DATE) AS MES_HOLD_RELEASE
                          ,MAX(X.QLTY_UNHOLD_SCHD_DATE) AS QMS_HOLD_RELEASE
                          ,SUM(CASE WHEN X.CURR_WIP_QLTY_TYPE_CODE = 'N' THEN CAST(X.WIPQTY AS NUMBER(18, 0)) ELSE 0 END) AS DFCT_QTY
                          ,V_BATCH_USER                 AS CREATED_BY
                          ,SYSDATE                       AS CREATION_DATE
                          ,V_BATCH_USER                 AS LAST_UPDATED_BY
                          ,SYSDATE                       AS LAST_UPDATE_DATE
                      FROM GT_XIF_MES_WIP_LOT_40_R          X
                         , SCM_MST_FACTORY_SN               A
                         , SCP_MST_FINAL_ITEM               B
                         , SCM_MST_SITE                     C
                         , SCM_ADM_LOOKUP_MASTER_DETAIL     D
                         , SCM_ADM_LOOKUP_MASTER_DETAIL     F
                     WHERE 1 = 1
                       AND A.PLANT_ID       = X.SHOPID
                       AND A.FACTORY_ID     = X.AREAID
                       AND B.DIVISION_ID    = A.DIVISION_ID
                       AND B.ITEM_ID        = X.PRODID
                       AND C.PLANT_ID               = A.PLANT_ID
                       AND C.SITE_TYPE              = 'PLANT'
                       AND C.OPERATION_GROUP        = A.SHOP_GROUP_ID
                       AND D.SEGMENT3       = 'P'
                       AND D.LOOKUP_TYPE    = 'CELL_TYPE_CODE'
                       AND D.VALID_YN       = 'Y'
                       AND D.SEGMENT1       = B.CELL_TYPE_GROUP_CODE   /* P:Pouch */
                       AND F.LOOKUP_TYPE(+) = 'MES_LOTTYPE'
                       AND F.VALID_YN(+)    = 'Y'
                       AND F.SEGMENT1(+)    = X.LOTTYPE
                       AND X.SUM_COUNT <> '0'
                       AND X.PROCID NOT IN (SELECT SEGMENT1
                                              FROM SCM_ADM_LOOKUP_MASTER_DETAIL
                                             WHERE LOOKUP_TYPE = 'MES_STOCK_EXCEPT_OPERATION'
                                               AND VALID_YN    = 'Y'
                                           )
                       AND EXISTS (
                                  SELECT 1
                                    FROM SCM_ADM_LOOKUP_MASTER_DETAIL  B
                                   WHERE 1 = 1
                                     AND B.LOOKUP_TYPE = 'MES_POUCH_OPERATION'
                                     AND B.VALID_YN    = 'Y'
                                     AND B.SEGMENT1    =  D.SEGMENT3   /* As-Is ISNULL(D.SEGMENT3,''): D.SEGMENT3='P' 조인고정 */
                                     AND B.SEGMENT2    = X.PROCID
                                  )
                       AND A.SHOP_GROUP_ID  = 'A'
                     GROUP BY
                           C.DIVISION_ID
                          ,C.COMPANY_ID
                          ,C.SCM_SITE_ID
                          ,X.SUM_DATE
                          ,X.PRODID
                          /* jilee 20230829 */
                          ,X.MODLID
                          ,X.LOTID_RT

                    /* 40 팩 */
                    UNION ALL
                    SELECT
                           C.DIVISION_ID                AS DIVISION_ID      /* */
                          ,C.COMPANY_ID                 AS COMPANY_ID       /* */
                          ,C.SCM_SITE_ID                AS FROM_SITE        /* */
                          ,X.SUM_DATE                   AS YYYYMMDD         /* */
                          ,CASE WHEN MAX(X.PROD_HOLD_FLAG) = 'N' AND MAX(X.QLTY_HOLD_FLAG) = 'N' THEN 'Y'
                                ELSE 'N' END AS AVAILABLE_YN
                          ,MAX(X.SHOPID)                AS PLANT_ID
                          ,X.PRODID                     AS ITEM_ID          /* */
                          /* jilee 20230829 */
                          ,X.MODLID                     AS MODEL_ID
                          ,MAX(X.PRJT_NAME)             AS NICK_NAME
                          ,X.LOTID_RT                   AS LOT_ID
                          ,MAX(NVL(F.ATTRIBUTE1, X.LOTTYPE))
                                                        AS LOT_TYPE
                          ,SUM(X.WIPQTY2)               AS LOT_QTY
                          ,MAX(X.PROD_HOLD_FLAG)        AS MES_HOLD_YN
                          ,MAX(X.QLTY_HOLD_FLAG)        AS QMS_HOLD_YN
                          ,MAX(X.LONG_TERM_STCK_FLAG)   AS LONGTERM_HOLD_YN
                          ,MIN(X.VLD_DATE)              AS JUDG_VLD_DATE
                          ,MAX(X.PROD_HOLD_DATE)        AS HOLD_DATE
                          ,MAX(X.PROD_UNHOLD_SCHD_DATE) AS MES_HOLD_RELEASE
                          ,MAX(X.QLTY_UNHOLD_SCHD_DATE) AS QMS_HOLD_RELEASE
                          ,SUM(CASE WHEN X.CURR_WIP_QLTY_TYPE_CODE = 'N' THEN CAST(X.WIPQTY AS NUMBER(18, 0)) ELSE 0 END) AS DFCT_QTY
                          ,V_BATCH_USER                 AS CREATED_BY
                          ,SYSDATE                       AS CREATION_DATE
                          ,V_BATCH_USER                 AS LAST_UPDATED_BY
                          ,SYSDATE                       AS LAST_UPDATE_DATE
                      FROM GT_XIF_MES_WIP_LOT_40_R          X
                         , SCM_MST_FACTORY_SN               A
                         , SCP_MST_FINAL_ITEM               B
                         , SCM_MST_SITE                     C
                         , SCM_ADM_LOOKUP_MASTER_DETAIL     F
                     WHERE 1 = 1
                       AND A.PLANT_ID       = X.SHOPID
                       AND A.FACTORY_ID     = X.AREAID
                       AND B.DIVISION_ID    = A.DIVISION_ID
                       AND B.ITEM_ID        = X.PRODID
                       AND C.PLANT_ID               = A.PLANT_ID
                       AND C.SITE_TYPE              = 'PLANT'
                       AND C.OPERATION_GROUP        = A.SHOP_GROUP_ID
                       AND F.LOOKUP_TYPE(+) = 'MES_LOTTYPE'
                       AND F.VALID_YN(+)    = 'Y'
                       AND F.SEGMENT1(+)    = X.LOTTYPE
                       AND X.SUM_COUNT <> '0'
                       AND A.SHOP_GROUP_ID  = 'P'
                     GROUP BY
                           C.DIVISION_ID
                          ,C.COMPANY_ID
                          ,C.SCM_SITE_ID
                          ,X.SUM_DATE
                          ,X.PRODID
                          /* jilee 20230829 */
                          ,X.MODLID
                          ,X.LOTID_RT

                ) F
                    ON (   F.DIVISION_ID   = M.DIVISION_ID
                       AND F.COMPANY_ID    = M.COMPANY_ID
                       AND F.FROM_SITE     = M.FROM_SITE
                       AND F.YYYYMMDD      = M.YYYYMMDD
                       AND F.ITEM_ID       = M.ITEM_ID
                       AND F.LOT_ID        = M.LOT_ID )
                WHEN MATCHED THEN
                UPDATE
                   SET M.AVAILABLE_YN       =  F.AVAILABLE_YN
                      ,M.PLANT_ID           =  F.PLANT_ID
                      ,M.NICK_NAME          =  F.NICK_NAME
                      ,M.LOT_TYPE           =  F.LOT_TYPE
                      ,M.LOT_QTY            =  F.LOT_QTY
                      ,M.MES_HOLD_YN        =  F.MES_HOLD_YN
                      ,M.QMS_HOLD_YN        =  F.QMS_HOLD_YN
                      ,M.LONGTERM_HOLD_YN   =  F.LONGTERM_HOLD_YN
                      ,M.JUDG_VLD_DATE      =  F.JUDG_VLD_DATE
                      ,M.HOLD_DATE          =  F.HOLD_DATE
                      ,M.MES_HOLD_RELEASE   =  F.MES_HOLD_RELEASE
                      ,M.QMS_HOLD_RELEASE   =  F.QMS_HOLD_RELEASE
                      ,M.LAST_UPDATED_BY    =  F.LAST_UPDATED_BY
                      ,M.LAST_UPDATE_DATE   =  F.LAST_UPDATE_DATE
                      ,M.ATTRIBUTE4         =  F.DFCT_QTY
                      /* jilee 20230829 */
                      ,M.ATTRIBUTE5         =  F.MODEL_ID
                WHEN NOT MATCHED THEN
                INSERT (
                       DIVISION_ID
                      ,COMPANY_ID
                      ,FROM_SITE
                      ,YYYYMMDD
                      ,AVAILABLE_YN
                      ,PLANT_ID
                      ,ITEM_ID
                      ,NICK_NAME
                      ,LOT_ID
                      ,LOT_TYPE
                      ,LOT_QTY
                      ,MES_HOLD_YN
                      ,QMS_HOLD_YN
                      ,LONGTERM_HOLD_YN
                      ,JUDG_VLD_DATE
                      ,HOLD_DATE
                      ,MES_HOLD_RELEASE
                      ,QMS_HOLD_RELEASE
                      ,CREATED_BY
                      ,CREATION_DATE
                      ,LAST_UPDATED_BY
                      ,LAST_UPDATE_DATE
                      ,ATTRIBUTE1
                      ,ATTRIBUTE4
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
                      ,F.ITEM_ID
                      ,F.NICK_NAME
                      ,F.LOT_ID
                      ,F.LOT_TYPE
                      ,F.LOT_QTY
                      ,F.MES_HOLD_YN
                      ,F.QMS_HOLD_YN
                      ,F.LONGTERM_HOLD_YN
                      ,F.JUDG_VLD_DATE
                      ,F.HOLD_DATE
                      ,F.MES_HOLD_RELEASE
                      ,F.QMS_HOLD_RELEASE
                      ,F.CREATED_BY
                      ,F.CREATION_DATE
                      ,F.LAST_UPDATED_BY
                      ,F.LAST_UPDATE_DATE
                      ,'Cylindrical'
                      ,F.DFCT_QTY
                      /* jilee 20230829 */
                      ,F.MODEL_ID
                      )
                      ;


                /* 인터페이스 테이블 처리 완료 UPDATE */
                /* As-Is UPDATE X ... FROM XIF X INNER JOIN @테이블변수 Y ON X.IF_SEQ=Y.IF_SEQ (SET 상수) -> 상관 UPDATE + EXISTS */
                UPDATE XIF_MES_WIP_LOT_R_SN X
                   SET X.PROC_FLAG            = 'Y'
                     , X.PROC_DATE            = SYSDATE
                     , X.PROC_MSG             = 'S'
                 WHERE EXISTS (SELECT 1
                                 FROM GT_XIF_MES_WIP_LOT_40_R Y
                                WHERE Y.IF_SEQ = X.IF_SEQ)
                ;

                UPDATE SCM_ADM_LOOKUP_MASTER_DETAIL
                   SET SEGMENT5         = V_SUM_DATE
                     , ATTRIBUTE1       = 'Y'
                     , LAST_UPDATED_BY  = V_BATCH_USER
                     , LAST_UPDATE_DATE = SYSDATE
                 WHERE 1 = 1
                   AND LOOKUP_TYPE      = 'IF_STOCK_CHECK'
                   AND SEGMENT1         = 'PLAN_40'
                   AND SEGMENT2         IN ('MES_W', 'MES_F')
                   AND SEGMENT3         = '40'
                   AND SEGMENT4         = REC_STOCK.COMPANY_ID
                ;

            END IF ;

        END LOOP;

        /* IF data  삭제 (30일 이전 데이터 삭제) */
        DELETE FROM XIF_MES_WIP_LOT_R_SN
         WHERE IF_RCV_DATE < SYSDATE - 30
        ;


        /* data  삭제 (3개월  이전 데이터 삭제) */
        DELETE FROM SSP_DNM_GMES_STOCK_40
         WHERE YYYYMMDD < TO_CHAR(ADD_MONTHS(SYSDATE, -3), 'YYYYMMDD')
        ;

        /* --------------------------------------------------------- */
        /* 실행 Logic END -- */
        /* --------------------------------------------------------- */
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
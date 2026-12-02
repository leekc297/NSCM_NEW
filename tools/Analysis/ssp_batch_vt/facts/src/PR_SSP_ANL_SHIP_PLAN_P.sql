PROCEDURE PR_SSP_ANL_SHIP_PLAN_P
/*
 * Program ID   : PR_SSP_ANL_SHIP_PLAN_P
 * Description  : SHIP_PLAN_P 정보 생성(Dailiy)
 * OutTable     :
 * Execute      : PR_SSP_ANL_SHIP_PLAN_P
 * Program History
 *===================================================================================================
 *  Date         In Charge      Description
 *===================================================================================================
 *  2021.10.01   SSP Pjt.       Create.
 *  2026.08.02   ZIONEX         [PJ202650304] NextSCM Migration
 */
AS

    /*       SET ANSI_WARNINGS OFF;                           -> 원본에서 이미 비활성(주석) 상태인 라인, 그대로 보존 */

    /* LOG 용 변수 설정 */
    V_BATCH_USER              VARCHAR2(150 CHAR) := 'ssp_batch';
    V_PROGRAM_NAME            VARCHAR2(150 CHAR) := 'PR_SSP_ANL_SHIP_PLAN_P';
    V_LOG_TYPE                VARCHAR2(30 CHAR);                              /* START/END/ERROR/... */
    N_LOG_COUNT               NUMBER(10) := 0;
    V_LOG_MESSAGE             VARCHAR2(1000 CHAR);
    V_DESCRIPTION             VARCHAR2(500 CHAR);                             /* 상세설명 */
    V_TABLE_ID                VARCHAR2(150 CHAR) := 'SSP_ANL_SHIP_PLAN_P';    /* 테이블 필수 */
    D_EVENT_DATE              DATE;
    V_INSERT_CNT              NUMBER(10) := 0;
    V_INSERT_SUM              NUMBER(10) := 0;

    V_DIVISION_ID             VARCHAR2(30 CHAR) := '40';
    V_PLAN_START_YYYYMMDD     VARCHAR2(8 CHAR) := '';
    V_PLAN_STOCK_YYYYMMDD     VARCHAR2(8 CHAR) := '';
    V_DATA_START_YYYYMMDD     VARCHAR2(8 CHAR) := '';
    V_DATA_END_YYYYMMDD       VARCHAR2(8 CHAR) := '';
    V_PLAN_CUTOFF_YYYYMMDD    VARCHAR2(8 CHAR) := '';
    V_PLAN_CUTOFF_DATETIME    DATE;


    X_INT                     NUMBER(10) := 1;
    X_MEASURE                 VARCHAR2(100 CHAR);

BEGIN

    V_PLAN_START_YYYYMMDD := TO_CHAR(SYSDATE - 1, 'YYYYMMDD');                                     /* D-1 기준 Plan Cutoff */
    V_DATA_START_YYYYMMDD := TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD') - 1, 'YYYYMMDD');  /* START */
    V_DATA_END_YYYYMMDD   := TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD') + 56, 'YYYYMMDD'); /* END : 8주(56일) */
    V_PLAN_STOCK_YYYYMMDD := TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD') - 2, 'YYYYMMDD');  /* BOH */


    IF TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD'), 'DY', 'NLS_DATE_LANGUAGE=AMERICAN') = 'MON' THEN
        V_PLAN_CUTOFF_DATETIME := TO_DATE(V_PLAN_START_YYYYMMDD||' 15:30:00', 'YYYYMMDD HH24:MI:SS');
    ELSE
        V_PLAN_CUTOFF_DATETIME := TO_DATE(V_PLAN_START_YYYYMMDD||' 07:15:00', 'YYYYMMDD HH24:MI:SS');
    END IF;

    /* [비집계 스칼라 대입] MSSQL SELECT @v = col 은 0행이면 이전값 유지, 다건이면 마지막 행.
       Oracle SELECT INTO 는 0행 NO_DATA_FOUND / 다건 TOO_MANY_ROWS 로 발산하므로 커서 FOR 루프로 1:1 재현. */
    FOR C IN (SELECT ATTRIBUTE1
                FROM SCM_ADM_LOOKUP_MASTER_DETAIL
               WHERE LOOKUP_TYPE = 'SSP_ANL_SHIP_PLAN_P'
                 AND SEGMENT1    = V_DIVISION_ID
                 AND VALID_YN    = 'Y')
    LOOP
        V_PLAN_CUTOFF_YYYYMMDD := C.ATTRIBUTE1;
    END LOOP;

    IF V_PLAN_START_YYYYMMDD <= V_PLAN_CUTOFF_YYYYMMDD THEN
        RETURN;
    END IF;

    /* ---------------------------------------------------------
       START LOG
       --------------------------------------------------------- */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME||': '||V_TABLE_ID||' INSERT LOGIC';
    D_EVENT_DATE  := SYSDATE;

    PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                       , P_LOG_TYPE     => V_LOG_TYPE
                       , P_LOG_COUNT    => N_LOG_COUNT
                       , P_LOG_MESSAGE  => V_LOG_MESSAGE
                       , P_DESCRIPTION  => V_DESCRIPTION
                       , P_EVENT_DATE   => D_EVENT_DATE
                       , P_USER_ID      => V_BATCH_USER);

    BEGIN


        SAVEPOINT TX_SH;

        /* -----------------------------------------------------------------------------------------------------------
           2. MEASURE별 Data생성
           -----------------------------------------------------------------------------------------------------------
           temp 테이블 생성 : Measure까지 생성후 마지막에 한번에 입력하기 위해서
           원본 IF OBJECT_ID('tempdb..#tmp_SSP_ANL_SHIP_PLAN_P') IS NOT NULL DROP TABLE + CREATE TABLE 은 */
        DELETE
          FROM GT_SSPSHPP_SSP_ANL_SHIP_PLAN_P;

        /* -----------------------------------------------------------------------------------------------------------
           2-1. Shipment Request(Measure : SHIP_REQ)
           ----------------------------------------------------------------------------------------------------------- */
        INSERT INTO GT_SSPSHPP_SSP_ANL_SHIP_PLAN_P
             ( DIVISION_ID
             , PLAN_START_YYYYMMDD
             , FROM_SITE
             , ITEM_ID
             , MEASURE
             , YYYYMMDD
             , BOD_ID
             , SHIPTO_CODE
             , PROJECT_CODE
             , FCST_TYPE
             , REQUEST_ID
             , QTY
             , FCST_ETD_DATE
             , FCST_ETA_DATE
             , ETD_DATE
             , ETA_DATE
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE
             )
        SELECT R.DIVISION_ID
             , V_PLAN_START_YYYYMMDD
             , B.FROM_SITE
             , R.ITEM_ID
             , 'SHIP_REQ'
             , R.YYYYMMDD
             , R.BOD_ID
             , R.SHIPTO_CODE
             , R.PROJECT_CODE
             , R.FCST_TYPE
             , R.REQUEST_ID
             , R.QTY
             , R.YYYYMMDD                                                    AS FCST_ETD_DATE
             , FN_GET_SSP_ETA_DATE(R.DIVISION_ID, R.BOD_ID, R.YYYYMMDD)      AS FCST_ETA_DATE
             , R.YYYYMMDD                                                    AS ETD_DATE
             , FN_GET_SSP_ETA_DATE(R.DIVISION_ID, R.BOD_ID, R.YYYYMMDD)      AS ETA_DATE
             , R.CREATED_BY
             , R.CREATION_DATE
             , R.LAST_UPDATED_BY
             , R.LAST_UPDATE_DATE
          FROM SSP_ANL_SHIP_REQ_P R
             , SCP_MST_BOD_N_V    B
         WHERE 1 = 1
           AND R.DIVISION_ID = B.DIVISION_ID
           AND R.BOD_ID = B.BOD_ID
           AND R.YYYYMMDD >= V_DATA_START_YYYYMMDD
           AND R.YYYYMMDD < V_DATA_END_YYYYMMDD
           AND R.DIVISION_ID = V_DIVISION_ID
        ;

        /* -----------------------------------------------------------------------------------------------------------
           2-2. Shipment Request(Measure : SHIP_RTF)
           ----------------------------------------------------------------------------------------------------------- */
        INSERT INTO GT_SSPSHPP_SSP_ANL_SHIP_PLAN_P
             ( DIVISION_ID
             , PLAN_START_YYYYMMDD
             , FROM_SITE
             , ITEM_ID
             , MEASURE
             , YYYYMMDD
             , BOD_ID
             , SHIPTO_CODE
             , PROJECT_CODE
             , FCST_TYPE
             , REQUEST_ID
             , QTY
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE
             )
        SELECT R.DIVISION_ID
             , V_PLAN_START_YYYYMMDD
             , B.FROM_SITE
             , R.ITEM_ID
             , 'SHIP_RTF'
             , R.ATTRIBUTE4                                                  AS YYYYMMDD
             , R.BOD_ID
             , R.SHIPTO_CODE
             , R.PROJECT_CODE
             , R.FCST_TYPE
             , R.REQUEST_ID
             , TO_NUMBER(ATTRIBUTE5)                                         AS QTY
             , R.CREATED_BY
             , R.CREATION_DATE
             , R.LAST_UPDATED_BY
             , R.LAST_UPDATE_DATE
          FROM SSP_ANL_SHIP_REQ_P R
             , SCP_MST_BOD_N_V    B
         WHERE 1 = 1
           AND R.DIVISION_ID = B.DIVISION_ID
           AND R.BOD_ID = B.BOD_ID
           AND R.ATTRIBUTE4 >= V_DATA_START_YYYYMMDD
           AND R.ATTRIBUTE4 < V_DATA_END_YYYYMMDD
           AND R.DIVISION_ID = V_DIVISION_ID
           AND TO_NUMBER(R.ATTRIBUTE5) > 0
           AND R.ATTRIBUTE3 != 'N'
        ;

        /* -----------------------------------------------------------------------------------------------------------
           2-3. Shipment Plan(Measure : SHIP_CONFIRM)
           ----------------------------------------------------------------------------------------------------------- */
        INSERT INTO GT_SSPSHPP_SSP_ANL_SHIP_PLAN_P
             ( DIVISION_ID
             , PLAN_START_YYYYMMDD
             , FROM_SITE
             , ITEM_ID
             , MEASURE
             , YYYYMMDD
             , BOD_ID
             , SHIPTO_CODE
             , PROJECT_CODE
             , FCST_TYPE
             , REQUEST_ID
             , QTY
             , FCST_ETD_DATE
             , FCST_ETA_DATE
             , ETD_DATE
             , ETA_DATE
             , CONFIRM_FLAG
             , CONFIRM_ID
             , REQUESTOR
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE
             )
        SELECT X.DIVISION_ID
             , V_PLAN_START_YYYYMMDD                                         AS PLAN_START_YYYYMMDD
             , X.FROM_SITE
             , X.ITEM_ID
             , 'SHIP_CONFIRM'                                                AS MEASURE
             , X.YYYYMMDD
             , X.BOD_ID
             , X.SHIPTO_CODE
             , X.PROJECT_CODE
             , X.FCST_TYPE
             , X.REQUEST_ID
             , X.QTY
             , X.FCST_ETD_DATE
             , X.FCST_ETA_DATE
             , X.ETD_DATE
             , X.ETA_DATE
             , X.CONFIRM_FLAG
             , X.REQUEST_ID                                                  AS CONFIRM_ID
             , X.REQUESTOR
             , X.CREATED_BY
             , X.CREATION_DATE
             , X.LAST_UPDATED_BY
             , X.LAST_UPDATE_DATE
          FROM (
               /*               --     SELECT C.DIVISION_ID
                  --        ,C.SCM_SITE_ID AS FROM_SITE
                  --        ,C.ITEM_ID
                  --        ,C.SHIP_DATE  AS YYYYMMDD
                  --        ,'-' AS BOD_ID
                        --  ,'-' AS SHIPTO_CODE
                        --  ,'-' AS PROJECT_CODE
                  --        ,C.SHIP_QTY AS QTY
                        --  ,'-' AS FCST_TYPE
                  --        ,NULL AS FCST_ETD_DATE
                  --        ,NULL AS FCST_ETA_DATE
                  --        ,NULL AS ETD_DATE
                  --        ,NULL AS ETA_DATE
                  --        ,NULL         AS CONFIRM_FLAG
                  --        ,NULL     AS REQUEST_ID
                  --        ,NULL AS REQUESTOR
                  --        ,C.CREATED_BY
                  --        ,C.CREATION_DATE
                  --        ,C.LAST_UPDATED_BY
                  --        ,C.LAST_UPDATE_DATE
                  --    FROM SCM_DNM_SCS_SHIP_RESULT AS C WITH(NOLOCK)
                     --      INNER JOIN SCM_MST_SITE AS FS WITH(NOLOCK)
                        --ON C.DIVISION_ID = FS.DIVISION_ID
                     --  AND C.SCM_SITE_ID = FS.SCM_SITE_ID
                     --  AND FS.SITE_TYPE = 'PLANT'
                     --  AND FS.OSP_YN = 'Y'
                     --  AND FS.VALID_YN = 'Y'
                     --  AND FS.OPERATION_GROUP = 'P'
                  --   WHERE 1 = 1
            --           AND C.SHIP_DATE          = @v_data_start_yyyymmdd
                  --     AND C.DIVISION_ID        = @v_division_id
                     --  AND C.LAST_UPDATE_DATE  <= @v_plan_cutoff_datetime
                     --UNION ALL
               */
               SELECT C.DIVISION_ID
                    , C.FROM_SITE
                    , C.ITEM_ID
                    , C.YYYYMMDD
                    , C.BOD_ID
                    , C.TO_SITE_SHIPTO_CODE                                  AS SHIPTO_CODE
                    , C.PROJECT_CODE
                    , C.QTY
                    , C.FCST_TYPE
                    , C.FCST_ETD_DATE
                    , C.FCST_ETA_DATE
                    , C.ETD_DATE
                    , C.ETA_DATE
                    , 'Y'                                                    AS CONFIRM_FLAG
                    , C.CONFIRM_ID                                           AS REQUEST_ID
                    , C.REQUESTOR
                    , C.CREATED_BY
                    , C.CREATION_DATE
                    , C.LAST_UPDATED_BY
                    , C.LAST_UPDATE_DATE
                 FROM SSP_ANL_SHIP_CONFIRM C
                    , SCM_MST_SITE         FS
                WHERE 1 = 1
                  AND C.DIVISION_ID = FS.DIVISION_ID
                  AND C.FROM_SITE = FS.SCM_SITE_ID
                  AND FS.SITE_TYPE = 'PLANT'
                  AND FS.OSP_YN = 'Y'
                  AND FS.VALID_YN = 'Y'
                  AND FS.OPERATION_GROUP = 'P'
                  AND C.YYYYMMDD >= V_DATA_START_YYYYMMDD
                  AND C.YYYYMMDD < V_DATA_END_YYYYMMDD
                  AND C.CHANGE_TYPE = 'C'                                    /* 확정 */
                  AND C.DIVISION_ID = V_DIVISION_ID
                  AND C.CONFIRM_ID LIKE 'R%'
                UNION ALL
               /* 확정기간 이후 출하요청 */
               SELECT R.DIVISION_ID
                    , R.FROM_SITE
                    , R.ITEM_ID
                    , R.YYYYMMDD
                    , R.BOD_ID
                    , R.SHIPTO_CODE
                    , R.PROJECT_CODE
                    , R.QTY
                    , R.FCST_TYPE
                    , R.FCST_ETD_DATE
                    , R.FCST_ETA_DATE
                    , R.ETD_DATE
                    , R.ETA_DATE
                    , 'N'                                                    AS CONFIRM_FLAG
                    , R.CONFIRM_ID                                           AS REQUEST_ID
                    , R.REQUESTOR
                    , R.CREATED_BY
                    , R.CREATION_DATE
                    , R.LAST_UPDATED_BY
                    , R.LAST_UPDATE_DATE
                 FROM GT_SSPSHPP_SSP_ANL_SHIP_PLAN_P R
                    , SCM_MST_SITE                   FS
                WHERE 1 = 1
                  AND R.DIVISION_ID = FS.DIVISION_ID
                  AND R.FROM_SITE = FS.SCM_SITE_ID
                  AND FS.SITE_TYPE = 'PLANT'
                  AND FS.OSP_YN = 'Y'
                  AND FS.VALID_YN = 'Y'
                  AND FS.OPERATION_GROUP = 'P'
                  AND R.MEASURE = 'SHIP_REQ'
                  /* 확정구간 7일 운영(D-1 ~ + 7)
                     --AND R.YYYYMMDD       > CONVERT(VARCHAR, DATEADD(D, 7 , CONVERT(DATETIME, @v_data_start_yyyymmdd ,112)) ,112) */
                  AND R.YYYYMMDD >= TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD') + NVL(FS.SHIP_FROZEN, 7), 'YYYYMMDD')
                  AND R.YYYYMMDD < V_DATA_END_YYYYMMDD
                  AND R.DIVISION_ID = V_DIVISION_ID
               ) X
        ;

        /* -----------------------------------------------------------------------------------------------------------
           2-4. Production (Measure : PROD_PLAN)
           ----------------------------------------------------------------------------------------------------------- */
        INSERT INTO GT_SSPSHPP_SSP_ANL_SHIP_PLAN_P
             ( DIVISION_ID
             , PLAN_START_YYYYMMDD
             , FROM_SITE
             , ITEM_ID
             , MEASURE
             , YYYYMMDD
             , BOD_ID
             , SHIPTO_CODE
             , PROJECT_CODE
             , FCST_TYPE
             , QTY
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE
             )
        SELECT DIVISION_ID
             , V_PLAN_START_YYYYMMDD                                         AS PLAN_START_YYYYMMDD
             , SCM_SITE_ID
             , ITEM_ID
             , 'PROD_PLAN'
             , PROD_DATE
             , '-'                                                           AS BOD_ID
             , '-'                                                           AS SHIPTO_CODE
             , '-'                                                           AS PROJECT_CODE
             , '-'                                                           AS FCST_TYPE
             , SUM(PROD_QTY)
             , V_BATCH_USER
             , SYSDATE
             , V_BATCH_USER
             , SYSDATE
          FROM (
               /*       --                 SELECT C.DIVISION_ID, C.SCM_SITE_ID, C.ITEM_ID, NULL AS LINE_ID, NULL AS PLAN_OPERATION, NULL AS PLAN_TYPE, NULL AS SHIFT, C.PROD_DATE, C.CUTOFF_DATE, C.PROD_QTY
                      --    FROM SCM_DNM_SCS_PROD_RESULT AS C WITH(NOLOCK)
                     --      INNER JOIN SCM_MST_SITE AS FS WITH(NOLOCK)
                        --ON C.DIVISION_ID = FS.DIVISION_ID
                     --  AND C.SCM_SITE_ID = FS.SCM_SITE_ID
                     --  AND FS.SITE_TYPE = 'PLANT'
                     --  AND FS.OSP_YN = 'Y'
                     --  AND FS.VALID_YN = 'Y'
                     --  AND FS.OPERATION_GROUP = 'P'
                  --   WHERE 1 = 1
            --           AND C.PROD_DATE          = @v_data_start_yyyymmdd
                  --     AND C.DIVISION_ID            = @v_division_id
                     --  AND C.LAST_UPDATE_DATE       <= @v_plan_cutoff_datetime
       --                  UNION ALL
               */
               SELECT X.DIVISION_ID
                    , X.SCM_SITE_ID
                    , X.ITEM_ID
                    , X.LINE_ID
                    , X.PLAN_OPERATION
                    , X.PLAN_TYPE
                    , X.SHIFT
                    , X.PROD_DATE
                    , X.CUTOFF_DATE
                    , X.PROD_QTY
                 FROM SCM_DNM_SCS_PROD_PLAN X
                    , (SELECT DIVISION_ID
                            , SCM_SITE_ID
                            , ITEM_ID
                            , LINE_ID
                            , PLAN_OPERATION
                            , PLAN_TYPE
                            , SHIFT
                            , PROD_DATE
                            , MAX(CUTOFF_DATE)                               AS CUTOFF_DATE
                         FROM SCM_DNM_SCS_PROD_PLAN
                        WHERE 1 = 1
                          AND PROD_DATE >= V_DATA_START_YYYYMMDD
                          AND PROD_DATE < V_DATA_END_YYYYMMDD
                          AND DIVISION_ID = V_DIVISION_ID
                        GROUP BY DIVISION_ID
                            , SCM_SITE_ID
                            , ITEM_ID
                            , LINE_ID
                            , PLAN_OPERATION
                            , PLAN_TYPE
                            , SHIFT
                            , PROD_DATE) Y
                WHERE X.DIVISION_ID = Y.DIVISION_ID
                  AND X.SCM_SITE_ID = Y.SCM_SITE_ID
                  AND X.ITEM_ID = Y.ITEM_ID
                  AND X.LINE_ID = Y.LINE_ID
                  AND X.PLAN_OPERATION = Y.PLAN_OPERATION
                  AND X.PLAN_TYPE = Y.PLAN_TYPE
                  AND X.SHIFT = Y.SHIFT
                  AND X.PROD_DATE = Y.PROD_DATE
                  AND X.CUTOFF_DATE = Y.CUTOFF_DATE
                  AND X.PROD_QTY > 0
               ) Z
         GROUP BY DIVISION_ID
             , SCM_SITE_ID
             , ITEM_ID
             , PROD_DATE
        ;

        /* -----------------------------------------------------------------------------------------------------------
           2-5. 존재하지 않는 일자의 경우, 해당 MEASURE를 0으로 추가
           ----------------------------------------------------------------------------------------------------------- */

        WHILE X_INT <= 4
        LOOP

            X_MEASURE := (CASE X_INT WHEN 1 THEN 'SHIP_REQ'
                                     WHEN 2 THEN 'SHIP_RTF'
                                     WHEN 3 THEN 'SHIP_CONFIRM'
                                     WHEN 4 THEN 'PROD_PLAN'
                          END);

            INSERT INTO GT_SSPSHPP_SSP_ANL_SHIP_PLAN_P
                 ( PLAN_START_YYYYMMDD
                 , MEASURE
                 , DIVISION_ID
                 , FROM_SITE
                 , ITEM_ID
                 , YYYYMMDD
                 , BOD_ID
                 , SHIPTO_CODE
                 , PROJECT_CODE
                 , FCST_TYPE
                 , QTY
                 , CREATED_BY
                 , CREATION_DATE
                 , LAST_UPDATED_BY
                 , LAST_UPDATE_DATE
                 )
            SELECT SUB.PLAN_START_YYYYMMDD
                 , SUB.MEASURE
                 , SUB.DIVISION_ID
                 , SUB.FROM_SITE
                 , SUB.ITEM_ID
                 , SUB.YYYYMMDD
                 , SUB.BOD_ID
                 , SUB.SHIPTO_CODE
                 , SUB.PROJECT_CODE
                 , SUB.FCST_TYPE
                 , 0                                                         AS QTY
                 , V_BATCH_USER
                 , SYSDATE
                 , V_BATCH_USER
                 , SYSDATE
              FROM (SELECT PLAN_START_YYYYMMDD
                         , X_MEASURE                                         AS MEASURE
                         , DIVISION_ID
                         , FROM_SITE
                         , ITEM_ID
                         , YYYYMMDD
                         , '-'                                               AS BOD_ID
                         , '-'                                               AS SHIPTO_CODE
                         , '-'                                               AS PROJECT_CODE
                         , '-'                                               AS FCST_TYPE
                      FROM (SELECT C.BASIS_YYYYMMDD                          AS YYYYMMDD
                              FROM SCM_SYS_CALENDAR_M C
                             WHERE 1 = 1
                               AND C.BASIS_YYYYMMDD >= V_DATA_START_YYYYMMDD
                               AND C.BASIS_YYYYMMDD < V_DATA_END_YYYYMMDD) A
                         , (SELECT DISTINCT PLAN_START_YYYYMMDD
                                 , DIVISION_ID
                                 , FROM_SITE
                                 , ITEM_ID
                              FROM GT_SSPSHPP_SSP_ANL_SHIP_PLAN_P X) B) SUB
             WHERE 1 = 1
               AND NOT EXISTS (SELECT 1
                                 FROM GT_SSPSHPP_SSP_ANL_SHIP_PLAN_P Z
                                WHERE 1 = 1
                                  AND Z.PLAN_START_YYYYMMDD = SUB.PLAN_START_YYYYMMDD
                                  AND Z.DIVISION_ID = SUB.DIVISION_ID
                                  AND Z.FROM_SITE = SUB.FROM_SITE
                                  AND Z.ITEM_ID = SUB.ITEM_ID
                                  AND Z.MEASURE = SUB.MEASURE
                                  AND Z.YYYYMMDD = SUB.YYYYMMDD)
            ;

            X_INT := X_INT + 1;
        END LOOP;

        /* -----------------------------------------------------------------------------------------------------------
           2-6. WH_STOCK
           ----------------------------------------------------------------------------------------------------------- */
        INSERT INTO GT_SSPSHPP_SSP_ANL_SHIP_PLAN_P
             ( PLAN_START_YYYYMMDD
             , MEASURE
             , DIVISION_ID
             , FROM_SITE
             , ITEM_ID
             , YYYYMMDD
             , BOD_ID
             , SHIPTO_CODE
             , PROJECT_CODE
             , FCST_TYPE
             , QTY
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE
             )
        WITH BOH AS (SELECT SUB.PLAN_START_YYYYMMDD
                          , SUB.DIVISION_ID
                          , SUB.FROM_SITE
                          , SUB.ITEM_ID
                          , SUB.BOH_QTY
                       FROM (SELECT A.PLAN_START_YYYYMMDD
                                  , A.DIVISION_ID
                                  , A.FROM_SITE
                                  , A.ITEM_ID
                                  , NVL(B.STOCK_QTY, 0)                      AS BOH_QTY
                               FROM (SELECT DISTINCT PLAN_START_YYYYMMDD
                                          , DIVISION_ID
                                          , FROM_SITE
                                          , ITEM_ID
                                       FROM GT_SSPSHPP_SSP_ANL_SHIP_PLAN_P X) A
                                  , (SELECT V_PLAN_START_YYYYMMDD            AS PLAN_START_YYYYMMDD
                                          , DIVISION_ID
                                          , SCM_SITE_ID                      AS FROM_SITE
                                          , ITEM_ID                          AS MODEL_ID
                                          , SUM(STOCK_QTY)                   AS STOCK_QTY
                                       FROM SCM_DNM_SCS_STOCK
                                      WHERE DIVISION_ID = V_DIVISION_ID
                                        AND CUTOFF_DATE = V_PLAN_STOCK_YYYYMMDD
                                        AND LAST_UPDATE_DATE <= V_PLAN_CUTOFF_DATETIME
                                      GROUP BY DIVISION_ID
                                          , SCM_SITE_ID
                                          , ITEM_ID) B
                              WHERE A.PLAN_START_YYYYMMDD = B.PLAN_START_YYYYMMDD(+)
                                AND A.DIVISION_ID = B.DIVISION_ID(+)
                                AND A.FROM_SITE = B.FROM_SITE(+)
                                AND A.ITEM_ID = B.MODEL_ID(+)) SUB
                      WHERE 1 = 1)
           , Z AS (SELECT PLAN_START_YYYYMMDD
                        , DIVISION_ID
                        , FROM_SITE
                        , ITEM_ID
                        , YYYYMMDD
                     FROM GT_SSPSHPP_SSP_ANL_SHIP_PLAN_P X
                    WHERE 1 = 1
                      AND MEASURE = 'SHIP_REQ'
                    GROUP BY PLAN_START_YYYYMMDD
                        , DIVISION_ID
                        , FROM_SITE
                        , ITEM_ID
                        , YYYYMMDD)
        SELECT Z.PLAN_START_YYYYMMDD
             , 'WH_STOCK'
             , Z.DIVISION_ID
             , Z.FROM_SITE
             , Z.ITEM_ID
             , Z.YYYYMMDD
             , '-'                                                           AS BOD_ID
             , '-'                                                           AS SHIPTO_ID
             , '-'                                                           AS PROJECT_CODE
             , '-'                                                           AS FCST_TYPE
             , NVL(B.BOH_QTY, 0)
               + (SELECT NVL(SUM(CASE WHEN T.MEASURE = 'PROD_PLAN' THEN NVL(T.QTY, 0)
                                      WHEN T.MEASURE = 'SHIP_CONFIRM' THEN NVL(T.QTY, 0) * -1
                                      ELSE 0.0
                                 END), 0)
                    FROM GT_SSPSHPP_SSP_ANL_SHIP_PLAN_P T
                   WHERE 1 = 1
                     AND T.PLAN_START_YYYYMMDD = Z.PLAN_START_YYYYMMDD
                     AND T.DIVISION_ID = Z.DIVISION_ID
                     AND T.FROM_SITE = Z.FROM_SITE
                     AND T.ITEM_ID = Z.ITEM_ID
                     AND T.MEASURE IN ('SHIP_CONFIRM', 'PROD_PLAN')
                     AND T.YYYYMMDD >= V_DATA_START_YYYYMMDD
                     AND T.YYYYMMDD <= Z.YYYYMMDD)
             , V_BATCH_USER
             , SYSDATE
             , V_BATCH_USER
             , SYSDATE
          FROM Z
             , BOH B
         WHERE 1 = 1
           AND Z.PLAN_START_YYYYMMDD = B.PLAN_START_YYYYMMDD(+)
           AND Z.DIVISION_ID = B.DIVISION_ID(+)
           AND Z.FROM_SITE = B.FROM_SITE(+)
           AND Z.ITEM_ID = B.ITEM_ID(+)
         ORDER BY Z.YYYYMMDD
        ;

        /* -----------------------------------------------------------------------------------------------------------
           2-7. BALANCE
           ----------------------------------------------------------------------------------------------------------- */
        INSERT INTO GT_SSPSHPP_SSP_ANL_SHIP_PLAN_P
             ( PLAN_START_YYYYMMDD
             , MEASURE
             , DIVISION_ID
             , FROM_SITE
             , ITEM_ID
             , YYYYMMDD
             , BOD_ID
             , SHIPTO_CODE
             , PROJECT_CODE
             , FCST_TYPE
             , QTY
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE
             )
        WITH Z AS (SELECT PLAN_START_YYYYMMDD
                        , DIVISION_ID
                        , FROM_SITE
                        , ITEM_ID
                        , YYYYMMDD
                     FROM GT_SSPSHPP_SSP_ANL_SHIP_PLAN_P X
                    WHERE 1 = 1
                      AND MEASURE = 'SHIP_REQ'
                    GROUP BY PLAN_START_YYYYMMDD
                        , DIVISION_ID
                        , FROM_SITE
                        , ITEM_ID
                        , YYYYMMDD)
        SELECT Z.PLAN_START_YYYYMMDD
             , 'BALANCE'
             , Z.DIVISION_ID
             , Z.FROM_SITE
             , Z.ITEM_ID
             , Z.YYYYMMDD
             , '-'                                                           AS BOD_ID
             , '-'                                                           AS SHIPTO_ID
             , '-'                                                           AS PROJECT_CODE
             , '-'                                                           AS FCST_TYPE
             , (SELECT NVL(SUM(CASE WHEN T.MEASURE = 'SHIP_CONFIRM' THEN NVL(T.QTY, 0) * -1
                                    WHEN T.MEASURE = 'WH_STOCK' THEN NVL(T.QTY, 0)
                                    ELSE 0.0
                               END), 0)
                  FROM GT_SSPSHPP_SSP_ANL_SHIP_PLAN_P T
                 WHERE 1 = 1
                   AND T.PLAN_START_YYYYMMDD = Z.PLAN_START_YYYYMMDD
                   AND T.DIVISION_ID = Z.DIVISION_ID
                   AND T.FROM_SITE = Z.FROM_SITE
                   AND T.ITEM_ID = Z.ITEM_ID
                   AND T.MEASURE IN ('SHIP_CONFIRM', 'WH_STOCK')
                   AND T.YYYYMMDD = Z.YYYYMMDD)
             , V_BATCH_USER
             , SYSDATE
             , V_BATCH_USER
             , SYSDATE
          FROM Z
         WHERE 1 = 1
         ORDER BY Z.YYYYMMDD
        ;

        /* -----------------------------------------------------------------------------------------------------------
           3. 최종 SSP_ANL_SHIP_PLAN_P 생성
           ----------------------------------------------------------------------------------------------------------- */
        DELETE
          FROM SSP_ANL_SHIP_PLAN_P
         WHERE 1 = 1
           AND DIVISION_ID = V_DIVISION_ID
           AND PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD
        ;

        INSERT INTO SSP_ANL_SHIP_PLAN_P
             ( DIVISION_ID
             , PLAN_START_YYYYMMDD
             , FROM_SITE
             , ITEM_ID
             , MEASURE
             , YYYYMMDD
             , BOD_ID
             , SHIPTO_CODE
             , PROJECT_CODE
             , FCST_TYPE
             , REQUEST_ID
             , QTY
             , FCST_ETD_DATE
             , FCST_ETA_DATE
             , ETD_DATE
             , ETA_DATE
             , CONFIRM_FLAG
             , CONFIRM_ID
             , REQUESTOR
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE
             )
        SELECT P.DIVISION_ID
             , P.PLAN_START_YYYYMMDD
             , P.FROM_SITE
             , P.ITEM_ID
             , P.MEASURE
             , P.YYYYMMDD
             , P.BOD_ID
             , P.SHIPTO_CODE
             , P.PROJECT_CODE
             , P.FCST_TYPE
             , P.REQUEST_ID
             , P.QTY
             , P.FCST_ETD_DATE
             , P.FCST_ETA_DATE
             , P.ETD_DATE
             , P.ETA_DATE
             , P.CONFIRM_FLAG
             , P.CONFIRM_ID
             , P.REQUESTOR
             , P.CREATED_BY
             , P.CREATION_DATE
             , P.LAST_UPDATED_BY
             , P.LAST_UPDATE_DATE
          FROM GT_SSPSHPP_SSP_ANL_SHIP_PLAN_P P
        ;

        /* -----------------------------------------------------------------------------------------------------------
           3. LOOKUP 처리
           ----------------------------------------------------------------------------------------------------------- */
        UPDATE SCM_ADM_LOOKUP_MASTER_DETAIL
           SET ATTRIBUTE1 = V_PLAN_START_YYYYMMDD
             , LAST_UPDATED_BY = V_BATCH_USER
             , LAST_UPDATE_DATE = SYSDATE
         WHERE LOOKUP_TYPE = 'SSP_ANL_SHIP_PLAN_P'
           AND SEGMENT1 = V_DIVISION_ID
           AND VALID_YN = 'Y'
        ;


        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
            COMMIT;
        END IF;

        /* ---------------------------------------------------------
           TXN LOG
           --------------------------------------------------------- */
        V_LOG_TYPE    := 'TXN';    /* 로그타입 */
        N_LOG_COUNT   := SQL%ROWCOUNT;
        V_LOG_MESSAGE := 'INSERT INTO '||V_TABLE_ID;
        V_DESCRIPTION := 'Process Complete...'||':'||TO_CHAR(D_EVENT_DATE, 'YYYY-MM-DD HH24:MI:SS".000"')||' [DIVISION]: '||V_DIVISION_ID;
        D_EVENT_DATE  := SYSDATE;

        PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                           , P_LOG_TYPE     => V_LOG_TYPE
                           , P_LOG_COUNT    => N_LOG_COUNT
                           , P_LOG_MESSAGE  => V_LOG_MESSAGE
                           , P_DESCRIPTION  => V_DESCRIPTION
                           , P_EVENT_DATE   => D_EVENT_DATE
                           , P_USER_ID      => V_BATCH_USER);

    EXCEPTION
        WHEN OTHERS THEN

            IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
                ROLLBACK TO SAVEPOINT TX_SH;
            END IF;

            /* ---------------------------------------------------------
               ERROR LOG
               --------------------------------------------------------- */
            V_LOG_TYPE    := 'ERROR';
            V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);

            V_DESCRIPTION := SUBSTR('ERROR_LINE : '||DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 500);
            D_EVENT_DATE  := SYSDATE;

            PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                               , P_LOG_TYPE     => V_LOG_TYPE
                               , P_LOG_COUNT    => N_LOG_COUNT
                               , P_LOG_MESSAGE  => V_LOG_MESSAGE
                               , P_DESCRIPTION  => V_DESCRIPTION
                               , P_EVENT_DATE   => D_EVENT_DATE
                               , P_USER_ID      => V_BATCH_USER);


            RETURN;

    END;

    /* ---------------------------------------------------------
       END LOG
       --------------------------------------------------------- */
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := '';
    D_EVENT_DATE  := SYSDATE;

    PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                       , P_LOG_TYPE     => V_LOG_TYPE
                       , P_LOG_COUNT    => V_INSERT_SUM
                       , P_LOG_MESSAGE  => V_LOG_MESSAGE
                       , P_DESCRIPTION  => V_DESCRIPTION
                       , P_EVENT_DATE   => D_EVENT_DATE
                       , P_USER_ID      => V_BATCH_USER);


    RETURN;

END;
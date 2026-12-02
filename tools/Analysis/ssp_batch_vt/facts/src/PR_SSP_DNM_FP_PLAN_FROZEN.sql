PROCEDURE PR_SSP_DNM_FP_PLAN_FROZEN
/***************************************************************************************************
 * Program ID   : PR_SSP_DNM_FP_PLAN_FROZEN
 * Description  : SCM_DNM_PLAN_FROZEN_V 1시간 배치 적용
 * OutTable     :
 * Execute      : EXEC PR_SSP_DNM_FP_PLAN_FROZEN
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2021.05.14   SSP Pjt.       Create
 * 2021.11.25   SSP Pjt.       성능개선을 위한 튜닝
 * 2022.04.01   SSP Pjt.       JV DIVISION_ID 적용
 * 2026.07.06   ZIONEX         [PJ202650304] NextSCM Migration
 ***************************************************************************************************/
IS
    /* LOG 용 변수 설정 */
    V_BATCH_USER        VARCHAR2(150 CHAR) := 'ssp_batch';

    V_PROGRAM_NAME      VARCHAR2(150 CHAR) := 'PR_SSP_DNM_FP_PLAN_FROZEN';
    V_LOG_TYPE          VARCHAR2(30 CHAR);
    N_LOG_COUNT         NUMBER(19) := 0;
    V_LOG_MESSAGE       VARCHAR2(1000 CHAR);
    V_DESCRIPTION       VARCHAR2(500 CHAR);      /* ▶ 상세설명 */
    V_TABLE_ID          VARCHAR2(150 CHAR) := 'SSP_DNM_FP_PLAN_FROZEN'; /* ▶ 테이블 필수 */
    D_EVENT_DATE        DATE;

    N_DM_REQ_CNT        NUMBER(19) := 0;
    V_DIVISION_ID       VARCHAR2(10 CHAR);
    V_DM_REQ_NO         VARCHAR2(60 CHAR) := '';

    V_START_TIME        DATE := SYSDATE;
    V_EXEC_TIME         VARCHAR2(10 CHAR) := '';

    V_FROM_YYYYMMDD     VARCHAR2(8 CHAR);
    V_TO_YYYYMMDD       VARCHAR2(8 CHAR);

    N_INX               NUMBER(19) := 0;
    N_MAX_NUM           NUMBER(19) := 0;


    V_SQL_CODE          VARCHAR2(100 CHAR);
    V_SQL_ERRMSG        VARCHAR2(1000 CHAR);
    V_BACKTRACE         VARCHAR2(4000 CHAR);
BEGIN


    /* ★GTT 초기화(ON COMMIT PRESERVE ROWS이므로 본문 시작 시 DELETE) */
    DELETE FROM GT_SDFPF_TAB;


    V_FROM_YYYYMMDD := TO_CHAR(SYSDATE - 2, 'YYYYMMDD');

    V_TO_YYYYMMDD   := TO_CHAR(TO_DATE(V_FROM_YYYYMMDD, 'YYYYMMDD') + 60, 'YYYYMMDD');

    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ': ' || V_TABLE_ID || ' INSERT LOGIC';
    D_EVENT_DATE  := SYSDATE;

    PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

    BEGIN

        INSERT INTO GT_SDFPF_TAB (DIVISION_ID
                                , SCM_SITE_ID
                                , ITEM_ID
                                , PLAN_DATE
                                , OPERATION_ID
                                , SITE_ID
                                , COMPANY_ID
                                , PLAN_QTY)
        SELECT FP.DIVISION_ID
             , FP.SCM_SITE_ID
             , FP.ITEM_ID
             , TO_CHAR(FP.PLAN_DATE, 'YYYYMMDD') AS PLAN_DATE
             , FP.OPERATION_ID
             , FP.SITE_ID
             , FP.COMPANY_ID
             , SUM(FP.PLAN_QTY) AS PLAN_QTY
          FROM (SELECT M.SCM_SITE_ID
                     , R.COMPANY_ID                                     /*  */
                     , R.DIVISION_ID                                    /*  */
                     , R.SITE_ID                                        /*  */
                     , R.PLANT_ID
                     , R.FACTORY_ID
                     , R.OPERATION_ID
                     , R.LOCATION
                     , R.TOP_ITEM_ID
                     , NVL(FI.PACKER_PLAN_ITEM_ID, R.ITEM_ID) AS ITEM_ID        /* 2018.06.29 */
                     , R.ITEM_ID AS ORIGIN_ITEM_ID                              /* 2018.06.29 */
                     , R.FP_PRODUCTION_TYPE
                     , R.MARKET
                     , R.LINE_ID
                     , R.ELECTRODE_TYPE
                     , R.PLAN_DATE
                     , R.PLAN_QTY                                       /* OUT 수량 */
                                                                        /* IN 수량 */
                     , CASE WHEN R.PLAN_IN_QTY <= 0 THEN R.PLAN_QTY
                            ELSE R.PLAN_IN_QTY
                       END AS PLAN_IN_QTY
                     , R.EQUIPMENT_ID
                  FROM SCM_DNM_FP_RELEASE_PLAN_V_SN R

                  LEFT JOIN SCP_MST_FINAL_ITEM FI                       /* 2018.06.29 */
                    ON R.DIVISION_ID = FI.DIVISION_ID
                   AND R.ITEM_ID     = FI.ITEM_ID

                  LEFT OUTER JOIN LATERAL (SELECT I.SCP_OPERATION_GROUP AS SCP_OPERATION_GROUP
                                             FROM SCM_MST_ITEM_SN I
                                            WHERE 1 = 1
                                              AND I.DIVISION_ID = R.DIVISION_ID
                                              AND I.ITEM_ID     = R.ITEM_ID
                                            FETCH FIRST 1 ROWS ONLY) OG ON (1 = 1)
                  LEFT OUTER JOIN LATERAL (SELECT I.SCM_SITE_ID AS SCM_SITE_ID
                                             FROM SCM_MST_SITE I
                                            WHERE 1 = 1
                                              AND I.PLANT_ID        = R.PLANT_ID
                                              AND I.OPERATION_GROUP = OG.SCP_OPERATION_GROUP
                                              AND I.SITE_TYPE       = 'PLANT'
                                              AND I.VALID_YN        = 'Y'
                                            FETCH FIRST 1 ROWS ONLY) M ON (1 = 1)
                 WHERE NVL(R.FP_PRODUCTION_TYPE, '-') NOT IN ('TEST', 'REWORK', 'M/C')) FP
             , SCM_MST_SITE FS
         WHERE FP.DIVISION_ID = FS.DIVISION_ID
           AND FP.SCM_SITE_ID = FS.SCM_SITE_ID
           AND FS.SITE_TYPE   = 'PLANT'
        /* AND FS.OSP_YN      = 'N' */
           AND FS.VALID_YN    = 'Y'
        /* AND FP.DIVISION_ID  IN (SELECT DIVISION_ID
                                     FROM SCM_MST_DIVISION WITH(NOLOCK)
                                    WHERE VALID_YN = 'Y'
                                      AND ATTRIBUTE3 IN ('81','82') ) */
           AND FP.DIVISION_ID IN ('81', '82', '81_UC', '81_HM', '81_ST', '81_HD', '81_HG')   /* 25.07.22 Adding '81_HG' */

           AND FP.PLAN_DATE   >= TO_DATE(V_FROM_YYYYMMDD, 'YYYYMMDD')
           AND FP.PLAN_DATE   <= TO_DATE(V_TO_YYYYMMDD, 'YYYYMMDD')
           AND FP.PLAN_QTY    > 0
           AND FP.PLAN_IN_QTY > 0
         GROUP BY FP.DIVISION_ID
                , FP.SCM_SITE_ID
                , FP.ITEM_ID
                , FP.PLAN_DATE
                , FP.OPERATION_ID
                , FP.SITE_ID
                , FP.COMPANY_ID;


        /* ----BEGIN TRAN TX_SH */

        MERGE INTO SSP_DNM_FP_PLAN_FROZEN A
        USING GT_SDFPF_TAB B
           ON (    A.DIVISION_ID  = B.DIVISION_ID
               AND A.SCM_SITE_ID  = B.SCM_SITE_ID
               AND A.ITEM_ID      = B.ITEM_ID
               AND A.PLAN_DATE    = B.PLAN_DATE
               AND A.OPERATION_ID = B.OPERATION_ID
               AND A.SITE_ID      = B.SITE_ID
               AND A.COMPANY_ID   = B.COMPANY_ID)
        WHEN MATCHED THEN
            UPDATE
               SET A.PLAN_QTY         = B.PLAN_QTY
                 , A.LAST_UPDATED_BY  = V_BATCH_USER
                 , A.LAST_UPDATE_DATE = SYSDATE
        WHEN NOT MATCHED THEN
            INSERT (DIVISION_ID
                  , SCM_SITE_ID
                  , ITEM_ID
                  , PLAN_DATE
                  , OPERATION_ID
                  , SITE_ID
                  , COMPANY_ID
                  , PLAN_QTY
                  , CREATED_BY
                  , CREATION_DATE
                  , LAST_UPDATED_BY
                  , LAST_UPDATE_DATE)
            VALUES (B.DIVISION_ID
                  , B.SCM_SITE_ID
                  , B.ITEM_ID
                  , B.PLAN_DATE
                  , B.OPERATION_ID
                  , B.SITE_ID
                  , B.COMPANY_ID
                  , B.PLAN_QTY
                  , V_BATCH_USER
                  , SYSDATE
                  , V_BATCH_USER
                  , SYSDATE);

        /* 원본 DELETE T FROM SSP_DNM_FP_PLAN_FROZEN T LEFT OUTER JOIN @TAB S ... WHERE S.DIVISION_ID IS NULL (안티조인) → NOT EXISTS */
        DELETE FROM SSP_DNM_FP_PLAN_FROZEN T
         WHERE NOT EXISTS (SELECT 1
                             FROM GT_SDFPF_TAB S
                            WHERE S.DIVISION_ID  = T.DIVISION_ID
                              AND S.SCM_SITE_ID  = T.SCM_SITE_ID
                              AND S.ITEM_ID      = T.ITEM_ID
                              AND S.PLAN_DATE    = T.PLAN_DATE
                              AND S.OPERATION_ID = T.OPERATION_ID
                              AND S.SITE_ID      = T.SITE_ID
                              AND S.COMPANY_ID   = T.COMPANY_ID);


        /* COMMIT TRAN TX_SH; */
        /* ----------------------------------------------------------- */
        /* 실행 Logic END */
        /* ----------------------------------------------------------- */

        /* TXN LOG */
        V_LOG_TYPE    := 'TXN';    /* ▶ 로그타입 */

        N_LOG_COUNT   := 1;
        V_LOG_MESSAGE := 'EXECUTE ' || V_PROGRAM_NAME;
        V_DESCRIPTION := 'Process Complete...' || ':' || TO_CHAR(D_EVENT_DATE, 'YYYYMMDD');
        D_EVENT_DATE  := SYSDATE;

        PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

        /* 표준배치: 정상경로 COMMIT(MSSQL autocommit 지속 의도 재현). 원본 COMMIT TRAN TX_SH는 주석(死)이나 배치 영속성 위해 COMMIT. */
        COMMIT;

    EXCEPTION
        WHEN OTHERS THEN

            /* ROLLBACK TRAN TX_SH */

            /* ERROR LOG (원본 CATCH: RAISERROR/THROW 없이 흡수 후 RETURN -1 → Oracle도 흡수·RAISE 없음. 명시 활성 TRAN 없어 ROLLBACK 미추가) */
            V_SQL_CODE    := TO_CHAR(SQLCODE);
            V_SQL_ERRMSG  := SUBSTR(SQLERRM, 1, 1000);
            V_BACKTRACE   := DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
            V_LOG_TYPE    := 'ERROR';
            V_LOG_MESSAGE := V_SQL_ERRMSG;
            V_DESCRIPTION := SUBSTR(V_PROGRAM_NAME || 'ERROR_LINE : ' || V_BACKTRACE, 1, 500);
            D_EVENT_DATE  := SYSDATE;

            PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER, NULL, V_SQL_CODE, V_SQL_ERRMSG, V_BACKTRACE);


            RETURN;

    END;

    /* 임시 운영반영시에 주석처리 할것. */


    V_EXEC_TIME := CASE WHEN LENGTH(TO_CHAR(TRUNC(ROUND((SYSDATE - V_START_TIME) * 86400) / 60))) > 2 THEN NULL
                        ELSE LPAD(TO_CHAR(TRUNC(ROUND((SYSDATE - V_START_TIME) * 86400) / 60)), 2, '0') || ':' ||
                            LPAD(TO_CHAR(MOD(ROUND((SYSDATE - V_START_TIME) * 86400), 60)), 2, '0')
                   END;

    /* 종료 LOG */
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := '[' || '][' || V_EXEC_TIME || ']';
    D_EVENT_DATE  := SYSDATE;

    PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);


    RETURN;
END PR_SSP_DNM_FP_PLAN_FROZEN;
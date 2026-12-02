PROCEDURE         PR_SSP_DNM_STOCK
/***************************************************************************************************
 * Program ID   : PR_SSP_DNM_STOCK
 * Description  : scm_dnm_stock_v -> SSP_DNM_STOCK 1시간 배치 적용
 * OutTable     :
 * Execute      : EXEC PR_SSP_DNM_STOCK
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2021.05.14   SSP Pjt.       Create
 * 2021.07.12   SSP SM         [C20210706-000555][SCM PI] Shipment Plan(Auto ESS) ERP 재고 SLOC별 안보임 수정
 * 2022.04.01   SSP Pjt.       JV DIVISION_ID 적용
 * 2023.09.11   jilee          MODEL_ID 추가 등록
 * 2026.07.06   ZIONEX         [PJ202650304] NextSCM Migration
 * 2026.08.07   강주용         [E20260730-001507] 가상 Plant BOH를 받아오지 못함 (Cell, Pack)
 * 2026.10.29   ZIONEX         [PJ202650304] AS-IS E20260730-001507 반영 — SCM_SITE_ID 운영그룹 조건(함수 비교 2곳)·가상플랜트 행 추가 (담당자 요청 10/29)
 * 2026.10.30   ZIONEX         [PJ202650304] 가상플랜트 NOT EXISTS 문자 7칸 빈값 비교 NVL(x,'-') → NVL(x,'/') (AS-IS ISNULL(x,'') — '-' 는 실값, 빈값 센티넬 '/' 데이터팀 H-5)
 * 2026.10.30   ZIONEX         [PJ202650304] MERGE ON · 정리 DELETE NOT EXISTS 문자 6칸도 같은 빈값 비교 NVL(x,'/') (AS-IS ISNULL(x,'') — 같은 칸 같은 값, 데이터팀 H-5)
 ***************************************************************************************************/
IS
    /* LOG 용 변수 설정 */
    V_BATCH_USER        VARCHAR2(150 CHAR) := 'ssp_batch';

    V_PROGRAM_NAME      VARCHAR2(150 CHAR) := 'PR_SSP_DNM_STOCK';
    V_LOG_TYPE          VARCHAR2(30 CHAR);
    N_LOG_COUNT         NUMBER(19) := 0;
    V_LOG_MESSAGE       VARCHAR2(1000 CHAR);
    V_DESCRIPTION       VARCHAR2(500 CHAR);      /* ▶ 상세설명 */
    V_TABLE_ID          VARCHAR2(150 CHAR) := 'SSP_DNM_STOCK_C'; /* ▶ 테이블 필수 */
    D_EVENT_DATE        DATE;

    N_DM_REQ_CNT        NUMBER(19) := 0;
    V_DIVISION_ID       VARCHAR2(10 CHAR);
    V_DM_REQ_NO         VARCHAR2(60 CHAR) := '';

    V_START_TIME        DATE := SYSDATE;
    V_EXEC_TIME         VARCHAR2(10 CHAR) := '';

    V_CUTOFF_DATE       DATE;

    N_INX               NUMBER(19) := 0;
    N_MAX_NUM           NUMBER(19) := 0;


    V_SQL_CODE          VARCHAR2(100 CHAR);
    V_SQL_ERRMSG        VARCHAR2(1000 CHAR);
    V_BACKTRACE         VARCHAR2(4000 CHAR);
BEGIN


    /* ★GTT 초기화(ON COMMIT PRESERVE ROWS이므로 본문 시작 시 DELETE) */
    DELETE FROM GT_SDS_TAB;

    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ': ' || V_TABLE_ID || ' INSERT LOGIC';
    D_EVENT_DATE  := SYSDATE;

    PR_SCP_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_BATCH_USER);

    BEGIN

        /* 원본: SELECT @v_cutoff_date = max(cutoff_date) ... (varchar,112 비교 → cutoff_date/getdate() 모두 날짜값 → DATE 산술 비교) */
        SELECT MAX(CUTOFF_DATE)
          INTO V_CUTOFF_DATE
          FROM SCM_DNM_STOCK_SN
         WHERE DIVISION_ID IN ('81', '82')
           AND CUTOFF_DATE + 1 >  TRUNC(SYSDATE) - 3   /* 현재일 - 3 */
           AND CUTOFF_DATE + 1 <= TRUNC(SYSDATE)       /* 변수 : 현재일 */
           AND STOCK_TYPE IN ('INVENTORY', 'WIP');

        INSERT
          INTO GT_SDS_TAB
             ( COMPANY_ID
             , DIVISION_ID
             , PLANT_ID
             , STORAGE_ID
             , CUTOFF_DATE
             , STOCK_TYPE
             , ITEM_ID
             , SCM_SITE_ID
             , SITE_ID
             , OPERATION_ID
             , QTY_UOM
             , WIPHOLD_YN
             , HOLDING_DATE
             , AVAILABLE_DATE
             , OUTSOURCING_FLAG
             , OUTSOURCING_FACTORY
             , SCM_QTY
             , SSP_QTY
             , MOVING_QTY
             , DEFECT_QTY
             , MODEL_ID )
        SELECT FP.COMPANY_ID
             , FP.DIVISION_ID
             , FP.PLANT_ID
             , FP.STORAGE_ID
             , FP.CUTOFF_DATE
             , FP.STOCK_TYPE
             , FP.ITEM_ID
             , NVL(FP.SCM_SITE_ID, '-')
             , FP.SITE_ID
             , FP.OPERATION_ID
             , FP.QTY_UOM
             , FP.WIPHOLD_YN
             , FP.HOLDING_DATE
             , FP.AVAILABLE_DATE
             , FP.OUTSOURCING_FLAG
             , FP.OUTSOURCING_FACTORY
             , SUM(NVL(FP.SCM_QTY, 0))
             , SUM(NVL(FP.SSP_QTY, 0))
             , SUM(NVL(FP.MOVING_QTY, 0))
             , SUM(NVL(FP.DEFECT_QTY, 0))
             , IM.APPLIED_MODEL
          FROM SCM_DNM_STOCK_V FP
          LEFT OUTER JOIN SCM_MST_ITEM_SN IM
            ON IM.DIVISION_ID = FP.DIVISION_ID
           AND IM.COMPANY_ID  = FP.COMPANY_ID
           AND IM.SITE_ID     = FP.SITE_ID
           AND IM.ITEM_ID     = FP.ITEM_ID
           AND IM.ITEM_CLASS IN ('ES1901', 'ES2001', 'ES2002', 'ES2003', 'ES2004')
         WHERE FP.DIVISION_ID IN (SELECT DIVISION_ID
                                    FROM SCM_MST_DIVISION
                                   WHERE VALID_YN = 'Y'
                                     AND ATTRIBUTE3 IN ('81', '82', '40'))
           AND FP.CUTOFF_DATE = V_CUTOFF_DATE
           AND FP.ITEM_ID IS NOT NULL
         GROUP BY FP.COMPANY_ID
                , FP.DIVISION_ID
                , FP.PLANT_ID
                , FP.STORAGE_ID
                , FP.CUTOFF_DATE
                , FP.STOCK_TYPE
                , FP.ITEM_ID
                , FP.SCM_SITE_ID
                , FP.SITE_ID
                , FP.OPERATION_ID
                , FP.QTY_UOM
                , FP.WIPHOLD_YN
                , FP.HOLDING_DATE
                , FP.AVAILABLE_DATE
                , FP.OUTSOURCING_FLAG
                , FP.OUTSOURCING_FACTORY
                , IM.APPLIED_MODEL;

        /* OWMS 재고 SCM_SITE_ID 적용 */

        /* SCM_SITE_ID 해소는 유일값 설계 → 다중매치 방어로 MAX(SITE.SCM_SITE_ID) 사용(SCM_MST_SITE 계열 SCM_SITE_ID 유일, 1:1이면 동일값) */
        UPDATE GT_SDS_TAB FP
           SET FP.SCM_SITE_ID = (SELECT MAX(SITE.SCM_SITE_ID)
                                   FROM (SELECT DISTINCT MS.COMPANY_ID
                                                       , MS.DIVISION_ID
                                                       , MS.SITE_ID
                                                       , ML.FACTORY_ID
                                                       , ML.PLANT_ID
                                                       , ML.STORAGE_ID
                                                       , MS.SCM_SITE_ID
                                                       , ML.LOCATION_CODE
                                                       , MS.OPERATION_GROUP
                                                    FROM SCM_MST_SITE MS
                                                       , SSP_MST_LOCATION_V ML
                                                       , SCM_MST_DIVISION D
                                                   WHERE MS.DIVISION_ID = ML.DIVISION_ID
                                                     AND MS.SCM_SITE_ID = ML.SCM_SITE_ID
                                                     AND MS.DIVISION_ID = D.DIVISION_ID
                                                     AND MS.VALID_YN = 'Y'
                                                     AND ML.VALID_YN = 'Y'
                                                     AND ML.STORAGE_ID IS NOT NULL
                                                     AND ML.LOCATION_CODE IN ('CELL_OWMS', 'PACK_OWMS', 'FORMATION_CHECK_PACKAGING', 'CMA_BMA')
                                                     AND MS.VMI_YN = CASE D.ATTRIBUTE3 WHEN '40' THEN 'N'
                                                                                       WHEN '81' THEN 'N'
                                                                                       ELSE MS.VMI_YN
                                                                     END
                                        ) SITE
                                  /* START [E20260730-001507] 가상 Plant BOH를 받아오지 못함 (Cell, Pack) — 원본: , SCP_MST_FINAL_ITEM ITEM WHERE FP.DIVISION_ID = ITEM.DIVISION_ID AND FP.ITEM_ID = ITEM.ITEM_ID AND ITEM.OPERATION_GROUP = SITE.OPERATION_GROUP */
                                  WHERE SITE.OPERATION_GROUP = FN_GET_ITEM_OPERATION_GROUP(FP.DIVISION_ID, FP.ITEM_ID)
                                  /* END [E20260730-001507] */
                                    AND FP.COMPANY_ID = FN_SCM_SYS_NVL(SITE.COMPANY_ID, FP.COMPANY_ID)
                                    AND FP.DIVISION_ID = SITE.DIVISION_ID
                                    AND FP.SITE_ID = FN_SCM_SYS_NVL(SITE.SITE_ID, FP.SITE_ID)
                                    AND FP.PLANT_ID = SITE.PLANT_ID
                                    AND FP.STORAGE_ID = SITE.STORAGE_ID)
                                    /* AND FP.STORAGE_ID IN (SELECT TOKEN FROM DBO.UF_FX_STRING_SPLIT(SITE.STORAGE_ID,',')) */
         WHERE FP.STOCK_TYPE = 'INVENTORY'
           AND FP.SCM_SITE_ID = '-'
           AND EXISTS (SELECT 1
                         FROM (SELECT DISTINCT MS.COMPANY_ID
                                             , MS.DIVISION_ID
                                             , MS.SITE_ID
                                             , ML.FACTORY_ID
                                             , ML.PLANT_ID
                                             , ML.STORAGE_ID
                                             , MS.SCM_SITE_ID
                                             , ML.LOCATION_CODE
                                             , MS.OPERATION_GROUP
                                          FROM SCM_MST_SITE MS
                                             , SSP_MST_LOCATION_V ML
                                             , SCM_MST_DIVISION D
                                         WHERE MS.DIVISION_ID = ML.DIVISION_ID
                                           AND MS.SCM_SITE_ID = ML.SCM_SITE_ID
                                           AND MS.DIVISION_ID = D.DIVISION_ID
                                           AND MS.VALID_YN = 'Y'
                                           AND ML.VALID_YN = 'Y'
                                           AND ML.STORAGE_ID IS NOT NULL
                                           AND ML.LOCATION_CODE IN ('CELL_OWMS', 'PACK_OWMS', 'FORMATION_CHECK_PACKAGING', 'CMA_BMA')
                                           AND MS.VMI_YN = CASE D.ATTRIBUTE3 WHEN '40' THEN 'N'
                                                                             WHEN '81' THEN 'N'
                                                                             ELSE MS.VMI_YN
                                                           END
                              ) SITE
                        /* START [E20260730-001507] 가상 Plant BOH를 받아오지 못함 (Cell, Pack) — 원본: , SCP_MST_FINAL_ITEM ITEM WHERE FP.DIVISION_ID = ITEM.DIVISION_ID AND FP.ITEM_ID = ITEM.ITEM_ID AND ITEM.OPERATION_GROUP = SITE.OPERATION_GROUP */
                        WHERE SITE.OPERATION_GROUP = FN_GET_ITEM_OPERATION_GROUP(FP.DIVISION_ID, FP.ITEM_ID)
                        /* END [E20260730-001507] */
                          AND FP.COMPANY_ID = FN_SCM_SYS_NVL(SITE.COMPANY_ID, FP.COMPANY_ID)
                          AND FP.DIVISION_ID = SITE.DIVISION_ID
                          AND FP.SITE_ID = FN_SCM_SYS_NVL(SITE.SITE_ID, FP.SITE_ID)
                          AND FP.PLANT_ID = SITE.PLANT_ID
                          AND FP.STORAGE_ID = SITE.STORAGE_ID);

        /* START [E20260730-001507] 가상 Plant BOH를 받아오지 못함 (Cell, Pack) - 가상플렌트 데이터 추가 */
        INSERT
          INTO GT_SDS_TAB
             ( COMPANY_ID
             , DIVISION_ID
             , PLANT_ID
             , STORAGE_ID
             , CUTOFF_DATE
             , STOCK_TYPE
             , ITEM_ID
             , SCM_SITE_ID
             , SITE_ID
             , OPERATION_ID
             , QTY_UOM
             , WIPHOLD_YN
             , HOLDING_DATE
             , AVAILABLE_DATE
             , OUTSOURCING_FLAG
             , OUTSOURCING_FACTORY
             , SCM_QTY
             , SSP_QTY
             , MOVING_QTY
             , DEFECT_QTY
             , MODEL_ID )
        SELECT FP.COMPANY_ID
             , FP.VP_DIVISION_ID
             , FP.VP_PLANT_ID
             , FP.STORAGE_ID
             , FP.CUTOFF_DATE
             , FP.STOCK_TYPE
             , FP.ITEM_ID
             , FP.VP_SCM_SITE_ID
             , FP.SITE_ID
             , FP.OPERATION_ID
             , FP.QTY_UOM
             , FP.WIPHOLD_YN
             , FP.HOLDING_DATE
             , FP.AVAILABLE_DATE
             , FP.OUTSOURCING_FLAG
             , FP.OUTSOURCING_FACTORY
             , FP.SCM_QTY
             , FP.SSP_QTY
             , FP.MOVING_QTY
             , FP.DEFECT_QTY
             , FP.MODEL_ID
          FROM (SELECT FP.COMPANY_ID
                     , MP.VP_DIVISION_ID AS VP_DIVISION_ID
                     , MP.VP_PLANT_ID AS VP_PLANT_ID
                     , FP.STORAGE_ID
                     , FP.CUTOFF_DATE
                     , FP.STOCK_TYPE
                     , FP.ITEM_ID
                     , MP.VP_SCM_SITE_ID AS VP_SCM_SITE_ID
                     , FP.SITE_ID
                     , FP.OPERATION_ID
                     , FP.QTY_UOM
                     , FP.WIPHOLD_YN
                     , FP.HOLDING_DATE
                     , FP.AVAILABLE_DATE
                     , FP.OUTSOURCING_FLAG
                     , FP.OUTSOURCING_FACTORY
                     , FP.SCM_QTY
                     , FP.SSP_QTY
                     , FP.MOVING_QTY
                     , FP.DEFECT_QTY
                     , FP.MODEL_ID
                  FROM GT_SDS_TAB FP
                 INNER JOIN TABLE(FN_GET_JV_REAL_ESS_VIRTUAL_SITE_MAP()) MP
                    ON FP.DIVISION_ID = MP.RP_DIVISION_ID
                   AND FP.PLANT_ID    = MP.RP_PLANT_ID
                   AND FP.SCM_SITE_ID = MP.RP_SCM_SITE_ID
               ) FP
         WHERE 1 = 1
           AND NOT EXISTS (SELECT 1  /* 이미 생성되어 있는 가상플렌트 데이터 중복 제거(STOCK TYPE = WIP) */
                             FROM GT_SDS_TAB OFP
                            WHERE FP.COMPANY_ID     = OFP.COMPANY_ID
                              AND FP.VP_DIVISION_ID = OFP.DIVISION_ID
                              AND FP.VP_PLANT_ID    = OFP.PLANT_ID
                              AND FP.STORAGE_ID     = OFP.STORAGE_ID
                              AND FP.CUTOFF_DATE    = OFP.CUTOFF_DATE
                              AND FP.STOCK_TYPE     = OFP.STOCK_TYPE
                              AND FP.ITEM_ID        = OFP.ITEM_ID
                              AND FP.VP_SCM_SITE_ID = OFP.SCM_SITE_ID
                              /* AS-IS ISNULL(x,'') = ISNULL(y,'') : 문자는 NULL·'/'(빈값 센티넬 H-5) 를 같게, '-' 는 실값이라 다르게, 날짜는 같음 또는 둘 다 NULL */
                              AND NVL(FP.SITE_ID, '/') = NVL(OFP.SITE_ID, '/')
                              AND NVL(FP.OPERATION_ID, '/') = NVL(OFP.OPERATION_ID, '/')
                              AND NVL(FP.QTY_UOM, '/') = NVL(OFP.QTY_UOM, '/')
                              AND NVL(FP.WIPHOLD_YN, '/') = NVL(OFP.WIPHOLD_YN, '/')
                              AND DECODE(FP.HOLDING_DATE, OFP.HOLDING_DATE, 1, 0) = 1
                              AND DECODE(FP.AVAILABLE_DATE, OFP.AVAILABLE_DATE, 1, 0) = 1
                              --AND (FP.HOLDING_DATE = OFP.HOLDING_DATE OR (FP.HOLDING_DATE IS NULL AND OFP.HOLDING_DATE IS NULL))
                              --AND (FP.AVAILABLE_DATE = OFP.AVAILABLE_DATE OR (FP.AVAILABLE_DATE IS NULL AND OFP.AVAILABLE_DATE IS NULL))
                              AND NVL(FP.OUTSOURCING_FLAG, '/') = NVL(OFP.OUTSOURCING_FLAG, '/')
                              AND NVL(FP.OUTSOURCING_FACTORY, '/') = NVL(OFP.OUTSOURCING_FACTORY, '/')
                              AND NVL(FP.MODEL_ID, '/') = NVL(OFP.MODEL_ID, '/'));
        /* END [E20260730-001507] 가상 Plant BOH를 받아오지 못함 (Cell, Pack) */

        /* BEGIN TRAN TX_SH */
        MERGE INTO SSP_DNM_STOCK_C T
        USING GT_SDS_TAB S
           ON (    T.COMPANY_ID  = S.COMPANY_ID
               AND T.DIVISION_ID = S.DIVISION_ID
               AND T.PLANT_ID    = S.PLANT_ID
               AND T.STORAGE_ID  = S.STORAGE_ID
               AND T.CUTOFF_DATE = S.CUTOFF_DATE
               AND T.STOCK_TYPE  = S.STOCK_TYPE
               AND T.ITEM_ID     = S.ITEM_ID
               AND T.SCM_SITE_ID = S.SCM_SITE_ID

               AND NVL(T.SITE_ID, '/') = NVL(S.SITE_ID, '/')
               AND NVL(T.OPERATION_ID, '/') = NVL(S.OPERATION_ID, '/')
               AND NVL(T.QTY_UOM, '/') = NVL(S.QTY_UOM, '/')
               AND NVL(T.WIPHOLD_YN, '/') = NVL(S.WIPHOLD_YN, '/')
               AND DECODE(T.HOLDING_DATE, S.HOLDING_DATE, 1, 0) = 1
               AND DECODE(T.AVAILABLE_DATE, S.AVAILABLE_DATE, 1, 0) = 1
               --AND (T.HOLDING_DATE = S.HOLDING_DATE OR (T.HOLDING_DATE IS NULL AND S.HOLDING_DATE IS NULL))
               --AND (T.AVAILABLE_DATE = S.AVAILABLE_DATE OR (T.AVAILABLE_DATE IS NULL AND S.AVAILABLE_DATE IS NULL))
               AND NVL(T.OUTSOURCING_FLAG, '/') = NVL(S.OUTSOURCING_FLAG, '/')
               AND NVL(T.OUTSOURCING_FACTORY, '/') = NVL(S.OUTSOURCING_FACTORY, '/')
              )
        WHEN MATCHED THEN
            UPDATE
               SET T.SCM_QTY          = S.SCM_QTY
                 , T.SSP_QTY          = S.SSP_QTY
                 , T.MOVING_QTY       = S.MOVING_QTY
                 , T.DEFECT_QTY       = S.DEFECT_QTY
                 , T.LAST_UPDATED_BY  = V_BATCH_USER
                 , T.LAST_UPDATE_DATE = SYSDATE
        WHEN NOT MATCHED THEN
            INSERT
                 ( COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , STORAGE_ID
                 , CUTOFF_DATE
                 , STOCK_TYPE
                 , ITEM_ID
                 , SCM_SITE_ID
                 , SITE_ID
                 , OPERATION_ID
                 , QTY_UOM
                 , WIPHOLD_YN
                 , HOLDING_DATE
                 , AVAILABLE_DATE
                 , OUTSOURCING_FLAG
                 , OUTSOURCING_FACTORY
                 , SCM_QTY
                 , SSP_QTY
                 , MOVING_QTY
                 , DEFECT_QTY
                 , CREATED_BY
                 , CREATION_DATE
                 , LAST_UPDATED_BY
                 , LAST_UPDATE_DATE
                 , ATTRIBUTE1 )
            VALUES ( S.COMPANY_ID
                   , S.DIVISION_ID
                   , S.PLANT_ID
                   , S.STORAGE_ID
                   , S.CUTOFF_DATE
                   , S.STOCK_TYPE
                   , S.ITEM_ID
                   , S.SCM_SITE_ID
                   , S.SITE_ID
                   , S.OPERATION_ID
                   , S.QTY_UOM
                   , S.WIPHOLD_YN
                   , S.HOLDING_DATE
                   , S.AVAILABLE_DATE
                   , S.OUTSOURCING_FLAG
                   , S.OUTSOURCING_FACTORY
                   , S.SCM_QTY
                   , S.SSP_QTY
                   , S.MOVING_QTY
                   , S.DEFECT_QTY
                   , V_BATCH_USER
                   , SYSDATE
                   , V_BATCH_USER
                   , SYSDATE
                   , S.MODEL_ID );


        DELETE
          FROM SSP_DNM_STOCK_C T
         WHERE T.CUTOFF_DATE = V_CUTOFF_DATE
           AND NOT EXISTS (SELECT 1
                             FROM GT_SDS_TAB S
                            WHERE S.COMPANY_ID  = T.COMPANY_ID
                              AND S.DIVISION_ID = T.DIVISION_ID
                              AND S.PLANT_ID    = T.PLANT_ID
                              AND S.STORAGE_ID  = T.STORAGE_ID
                              AND S.CUTOFF_DATE = T.CUTOFF_DATE
                              AND S.STOCK_TYPE  = T.STOCK_TYPE
                              AND S.ITEM_ID     = T.ITEM_ID
                              AND S.SCM_SITE_ID = T.SCM_SITE_ID
                              AND NVL(S.SITE_ID, '/') = NVL(T.SITE_ID, '/')
                              AND NVL(S.OPERATION_ID, '/') = NVL(T.OPERATION_ID, '/')
                              AND NVL(S.QTY_UOM, '/') = NVL(T.QTY_UOM, '/')
                              AND NVL(S.WIPHOLD_YN, '/') = NVL(T.WIPHOLD_YN, '/')
                              AND DECODE(S.HOLDING_DATE, T.HOLDING_DATE, 1, 0) = 1
                              AND DECODE(S.AVAILABLE_DATE, T.AVAILABLE_DATE, 1, 0) = 1
                              --AND (S.HOLDING_DATE = T.HOLDING_DATE OR (S.HOLDING_DATE IS NULL AND T.HOLDING_DATE IS NULL))
                              --AND (S.AVAILABLE_DATE = T.AVAILABLE_DATE OR (S.AVAILABLE_DATE IS NULL AND T.AVAILABLE_DATE IS NULL))
                              AND NVL(S.OUTSOURCING_FLAG, '/') = NVL(T.OUTSOURCING_FLAG, '/')
                              AND NVL(S.OUTSOURCING_FACTORY, '/') = NVL(T.OUTSOURCING_FACTORY, '/'));

        DELETE
          FROM SSP_DNM_STOCK_C
         WHERE CUTOFF_DATE < V_CUTOFF_DATE - 30;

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
            V_DESCRIPTION := SUBSTR(V_PROGRAM_NAME || ' ERROR_LINE : ' || V_BACKTRACE, 1, 500);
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
END PR_SSP_DNM_STOCK;
PROCEDURE PR_SSP_KPI_SPA_OTD1
/*
 * Program ID   : PR_SSP_KPI_SPA_OTD1
 * Description  : KPI 출하 준수율 SPA (OTD1) DW용 데이터 생성
 * Execute      : EXEC PR_SSP_KPI_SPA_OTD1
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2021.09.06   SSP Pjt.       Create.
 *                             계획 : 월요일 01시
 *                             실적 : 월요일 06시-22시 (법인별 시업시간 기준 생성)
 * 2022.04.01   SSP Pjt.       JV DIVISION_ID 적용
 * 2026.07.06   ZIONEX         [PJ202650304] NextSCM Migration
 */
IS
    /* LOG 용 변수 설정 */
    V_BATCH_USER        VARCHAR2(150 CHAR) := 'ssp_batch';
    V_PROGRAM_NAME      VARCHAR2(150 CHAR) := 'PR_SSP_KPI_SPA_OTD1';
    V_LOG_TYPE          VARCHAR2(30 CHAR);                       /* START/END/ERROR/... */
    N_LOG_COUNT         NUMBER(19) := 0;
    V_LOG_MESSAGE       VARCHAR2(1000 CHAR);
    V_DESCRIPTION       VARCHAR2(500 CHAR);                      /* ▶ 상세설명 */
    V_TABLE_ID          VARCHAR2(150 CHAR) := 'SSP_KPI_SPA_OTD1';   /* ▶ 테이블 필수 */
    D_EVENT_DATE        DATE;

    /* 임시 실행시간 확인용 */
    V_START_TIME        DATE := SYSDATE;
    V_EXEC_TIME         VARCHAR2(10 CHAR) := '';                 /* '[00:00]' */

    V_R_START_YYYYMMDD  VARCHAR2(8 CHAR) := '';
    V_R_END_YYYYMMDD    VARCHAR2(8 CHAR) := '';

    V_P_START_YYYYMMDD  VARCHAR2(8 CHAR) := '';
    V_P_END_YYYYMMDD    VARCHAR2(8 CHAR) := '';

    N_PLAN_CNT          NUMBER(19) := 0;


    V_SQL_CODE          VARCHAR2(100 CHAR);
    V_SQL_ERRMSG        VARCHAR2(1000 CHAR);
    V_BACKTRACE         VARCHAR2(4000 CHAR);
BEGIN


    DELETE
      FROM GT_SKSO_TAB;
    DELETE
      FROM GT_SKSO_COMPANY;

    V_BATCH_USER := 'ssp_batch';                                /* @p_user_id */

    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' SSP_KPI_SPA_OTD1 INSERT LOGIC';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME, P_LOG_TYPE => V_LOG_TYPE
      , P_LOG_COUNT => N_LOG_COUNT, P_LOG_MESSAGE => V_LOG_MESSAGE, P_DESCRIPTION => V_DESCRIPTION
      , P_EVENT_DATE => D_EVENT_DATE, P_USER_ID => V_BATCH_USER);

    BEGIN


        /*-------------------------------------------------------------------------------------------------------------
         * 0. 구간
         * 계획(금주 월요일 ~ 일요일)  VERSION_TYPE : PLAN
         * 실적(전주 월요일 ~ 일요일)  VERSION_TYPE : RESULT
         *-----------------------------------------------------------------------------------------------------------*/


        V_P_START_YYYYMMDD := TO_CHAR(TRUNC(SYSDATE, 'IW'),     'YYYYMMDD');   /* 금주월요일 */
        V_P_END_YYYYMMDD   := TO_CHAR(TRUNC(SYSDATE, 'IW') + 6, 'YYYYMMDD');

        V_R_START_YYYYMMDD := TO_CHAR(TRUNC(SYSDATE, 'IW') - 7, 'YYYYMMDD');   /* 전주월요일 */
        V_R_END_YYYYMMDD   := TO_CHAR(TRUNC(SYSDATE, 'IW') - 1, 'YYYYMMDD');

        /*-------------------------------------------------------------------------------------------------------------
         * 1. 금주 계획 생성
         *-----------------------------------------------------------------------------------------------------------*/

        IF (MOD(TRUNC(SYSDATE) - TRUNC(SYSDATE, 'IW') + 1, 7) + 1 = 2) AND TO_CHAR(SYSDATE, 'HH24') = '01' THEN   /* 매주 월요일 01시 수행 */

            SELECT COUNT(*)
              INTO N_PLAN_CNT
              FROM SSP_KPI_SPA_OTD1_C
             WHERE VERSION_TYPE = 'PLAN'
               AND YYYYMMDD BETWEEN V_P_START_YYYYMMDD AND V_P_END_YYYYMMDD;

            IF N_PLAN_CNT = 0 THEN

                INSERT
                  INTO SSP_KPI_SPA_OTD1_C
                     ( VERSION_TYPE
                     , CONFIRM_ID
                     , DIVISION_ID
                     , PLANT_ID
                     , OPERATION_GROUP
                     , FROM_SITE
                     , TO_SITE
                     , ITEM_ID
                     , YYYYMMDD
                     , RESULT_QTY
                     , PLAN_QTY
                     , CREATED_BY
                     , CREATION_DATE
                     , LAST_UPDATED_BY
                     , LAST_UPDATE_DATE )
                SELECT 'PLAN'
                     , SPA.CONFIRM_ID
                     , SPA.DIVISION_ID
                     , SPA.PLANT_ID
                     , SPA.OPERATION_GROUP
                     , SPA.FROM_SITE
                     , SPA.TO_SITE
                     , SPA.ITEM_ID
                     , SPA.YYYYMMDD
                     , 0                 AS RESULT_QTY
                     , SUM(SPA.PLAN_QTY) AS PLAN_QTY
                     , V_BATCH_USER      /* created_by */
                     , SYSDATE           /* creation_date */
                     , V_BATCH_USER      /* last_updated_by */
                     , SYSDATE           /* last_update_date */
                  FROM (
                        SELECT T.CONFIRM_ID
                             , T.DIVISION_ID
                             , CASE WHEN FS.OSP_YN = 'N' THEN FS.PLANT_ID
                                    ELSE FS.LOGISTIC_PLANT_ID
                               END AS PLANT_ID
                             , FS.OPERATION_GROUP AS OPERATION_GROUP
                             , T.FROM_SITE
                             , T.TO_SITE
                             , T.ITEM_ID
                             , T.YYYYMMDD
                             , NVL(T.PLAN_QTY, 0) AS PLAN_QTY
                          FROM (
                                SELECT C.CONFIRM_ID
                                     , C.DIVISION_ID
                                     , C.FROM_SITE
                                     , C.TO_SITE
                                     , C.ITEM_ID
                                     , C.YYYYMMDD
                                     , C.ORIGIN_FROM_DIVISION_ID
                                     , C.ORIGIN_TO_DIVISION_ID
                                     , SUM(C.QTY) AS PLAN_QTY
                                  FROM SSP_ANL_SHIP_CONFIRM C
                                 WHERE 1 = 1
                                   AND C.CONFIRM_ID LIKE 'C%'
                                   AND C.CHANGE_TYPE = 'C'
                                   AND C.YYYYMMDD BETWEEN V_P_START_YYYYMMDD AND V_P_END_YYYYMMDD
                                   AND C.QTY > 0
                                 GROUP BY C.CONFIRM_ID
                                        , C.DIVISION_ID
                                        , C.FROM_SITE
                                        , C.TO_SITE
                                        , C.ITEM_ID
                                        , C.YYYYMMDD
                                        , C.ORIGIN_FROM_DIVISION_ID
                                        , C.ORIGIN_TO_DIVISION_ID
                               ) T
                             , SCM_MST_SITE FS
                             , SCM_MST_SITE TS
                         WHERE FS.DIVISION_ID = T.DIVISION_ID
                           AND FS.SCM_SITE_ID = T.FROM_SITE
                           AND FS.OPERATION_GROUP != 'E'
                           AND TS.DIVISION_ID = T.DIVISION_ID
                           AND TS.SCM_SITE_ID = T.TO_SITE
                       ) SPA
                 WHERE 1 = 1
                 GROUP BY SPA.CONFIRM_ID
                        , SPA.DIVISION_ID
                        , SPA.PLANT_ID
                        , SPA.OPERATION_GROUP
                        , SPA.FROM_SITE
                        , SPA.TO_SITE
                        , SPA.ITEM_ID
                        , SPA.YYYYMMDD
                ;
            END IF;
        END IF;

        /*-------------------------------------------------------------------------------------------------------------
         * 2. 전주 실적 생성
         *-----------------------------------------------------------------------------------------------------------*/

        IF (MOD(TRUNC(SYSDATE) - TRUNC(SYSDATE, 'IW') + 1, 7) + 1 = 2) AND TO_CHAR(SYSDATE, 'HH24') BETWEEN '06' AND '21' THEN   /* 매주 월요일 법인별 시업시간 기준 수행 */


            INSERT
              INTO GT_SKSO_COMPANY
                 ( TID
                 , COMPANY_ID )
            SELECT ROW_NUMBER() OVER (ORDER BY COMPANY_ID)
                 , COMPANY_ID
              FROM (
                    SELECT DISTINCT X.COMPANY_ID
                      FROM (
                            SELECT TO_CHAR(FN_SITE_TIME_SN(L.SEGMENT1), 'YYYYMMDD')   AS YYYYMMDD
                                 , TO_CHAR(FN_SITE_TIME_SN(L.SEGMENT1), 'HH24:MI:SS')  AS HHMISS
                                 , L.SEGMENT1  AS AREA_ID
                                 , L2.SEGMENT1 AS PLANT_ID
                                 , L2.SEGMENT4 AS COMPANY_ID
                                 , L2.SEGMENT2 AS START_TIME
                              FROM SCM_SYS_LOOKUP_VALUE_SN L
                                 , SCM_MST_SITE S
                                 , SCM_ADM_LOOKUP_MASTER_DETAIL L2
                             WHERE S.SITE_ID = L.SEGMENT1
                               AND L2.SEGMENT1 = S.PLANT_ID
                               AND L2.SEGMENT4 = S.COMPANY_ID
                               AND REPLACE(L2.SEGMENT2, ':', '') = L.SEGMENT2   /* 시업시간 */
                               AND L2.LOOKUP_TYPE = 'BASIS_START_TIME_PLANT'
                               AND L.LOOKUP_TYPE_CODE = 'AUTO_PLAN_CALL_FLAG'
                               AND L.ACTIVE_FLAG = 'Y'
                               AND L2.VALID_YN = 'Y'
                               AND TO_CHAR(FN_SITE_TIME_SN(L.SEGMENT1), 'YYYYMMDD')  = TO_CHAR(SYSDATE, 'YYYYMMDD')
                               AND TO_CHAR(FN_SITE_TIME_SN(L.SEGMENT1), 'HH24:MI:SS') >= L2.SEGMENT2
                           ) X
                     WHERE X.COMPANY_ID NOT IN (
                                                SELECT DISTINCT COMPANY_ID
                                                  FROM SSP_KPI_SPA_OTD1
                                                 WHERE 1 = 1
                                                   AND YYYYMMDD BETWEEN V_R_START_YYYYMMDD AND V_R_END_YYYYMMDD
                                               )
                   );

            /* 출하 실적 수량 */
            /* ERP 출하실적 SCM_DNM_EXFACTORY_RESULT */
            INSERT
              INTO SSP_KPI_SPA_OTD1_C
                 ( VERSION_TYPE
                 , CONFIRM_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , OPERATION_GROUP
                 , FROM_SITE
                 , TO_SITE
                 , ITEM_ID
                 , YYYYMMDD
                 , RESULT_QTY
                 , PLAN_QTY
                 , CREATED_BY
                 , CREATION_DATE
                 , LAST_UPDATED_BY
                 , LAST_UPDATE_DATE )
            WITH ERP_R AS (
                 /* ERP 출하실적에서 CONFIRM_ID 존재, SSP_TYPE 대상 */
                 SELECT E.CONFIRM_ID
                      , E.COMPANY_ID
                      , E.DIVISION_ID
                      , E.EXFACTORY_DATE     AS YYYYMMDD
                      , SUM(E.EXFACTORY_QTY) AS RESULT_QTY
                   FROM SCM_DNM_EXFACTORY_RESULT E
                      , SCM_ADM_LOOKUP_MASTER_DETAIL L
                  WHERE 1 = 1
                    AND L.LOOKUP_TYPE = 'ERP_SSP_TYPE'   /* LOOKUP에 등록된 SSP TYPE */
                    AND L.VALID_YN = 'Y'
                    AND L.SEGMENT1 = E.SSP_TYPE
                    AND NVL(E.EXFACTORY_STATUS, 'D90') NOT IN ('D90', 'D10')   /* D90: DO삭제 , D10:DO생성 */
                    AND E.CONFIRM_ID LIKE 'C%'
                    AND E.EXFACTORY_DATE BETWEEN V_R_START_YYYYMMDD AND V_R_END_YYYYMMDD
                  GROUP BY E.CONFIRM_ID
                         , E.COMPANY_ID
                         , E.DIVISION_ID
                         , E.EXFACTORY_DATE
                 )
            SELECT 'RESULT'
                 , R.CONFIRM_ID
                 , R.DIVISION_ID
                 , CASE WHEN FS.OSP_YN = 'N' THEN FS.PLANT_ID
                        ELSE FS.LOGISTIC_PLANT_ID
                   END AS PLANT_ID
                 , FS.OPERATION_GROUP
                 , R.FROM_SITE
                 , R.TO_SITE
                 , R.ITEM_ID
                 , R.YYYYMMDD
                 , SUM(R.RESULT_QTY) AS RESULT_QTY
                 , 0                 AS PLAN_QTY
                 , V_BATCH_USER
                 , SYSDATE
                 , V_BATCH_USER
                 , SYSDATE
              FROM (
                    SELECT P.CONFIRM_ID
                         , R.COMPANY_ID
                         , P.DIVISION_ID
                         , P.FROM_SITE
                         , P.TO_SITE
                         , P.ITEM_ID
                         , R.YYYYMMDD
                         , 0                 AS PLAN_QTY
                         , SUM(R.RESULT_QTY) AS RESULT_QTY
                      FROM SSP_ANL_SHIP_CONFIRM P
                         , ERP_R R
                     WHERE 1 = 1
                       AND R.CONFIRM_ID = P.CONFIRM_ID
                       AND P.CHANGE_TYPE = 'C'
                       AND P.QTY > 0
                     GROUP BY P.CONFIRM_ID
                            , R.COMPANY_ID
                            , P.DIVISION_ID
                            , P.FROM_SITE
                            , P.TO_SITE
                            , P.ITEM_ID
                            , R.YYYYMMDD

                    UNION ALL

                    /* ERP 출하실적에서 CONFIRM_ID 없는 실적 */
                    /* 대상 ORDER_TYPE : LOOKUP_TYPE = 'ERP_ORDER_TYPE' 등록
                         ZEF  :수출 무상-Shipment용
                         ZEFC :수출 무상-Claim용
                         ZEML :수출 무상사급 주문
                         ZEMM :수출 유상사급 주문
                         ZEX  :Export Order(수출주문)
                         ZFD  :Deliv.Free of Charge(무상 주문-견본)
                         ZFR  :수출 무상주문
                         ZKB  :위탁품보충
                         ZMM  :내수유상사급
                         ZOR  :Standard Order(내수오더)
                         ZFDC : Free of Charge
                         ZKM  :Consign Fill-up(POD)
                       제외 창고 : ('6000' ,'799A')
                       제외 상태 : D90: DO삭제 , D10:DO생성
                    */
                    SELECT '-'                    AS CONFIRM_ID
                         , E.COMPANY_ID
                         , E.DIVISION_ID
                         , E.FROM_SCM_SITE_ID     AS FROM_SITE
                         , NVL(L3.SEGMENT4, E.TO_SCM_SITE_ID) AS TO_SITE
                         , E.ITEM_ID              AS ITEM_ID
                         , E.EXFACTORY_DATE       AS YYYYMMDD
                         , 0                      AS PLAN_QTY
                         , SUM(E.EXFACTORY_QTY)   AS RESULT_QTY
                      FROM SCM_DNM_EXFACTORY_RESULT E
                         , SCP_MST_FINAL_ITEM F
                         , SCM_ADM_LOOKUP_MASTER_DETAIL L
                         , SCM_ADM_LOOKUP_MASTER_DETAIL L3
                     WHERE 1 = 1
                       AND F.ITEM_ID = E.ITEM_ID
                       AND F.DIVISION_ID = E.DIVISION_ID
                       AND L.LOOKUP_TYPE = 'ERP_ORDER_TYPE'   /* LOOKUP에 등록된 ORDER_TYPE */
                       AND L.VALID_YN = 'Y'
                       AND L.SEGMENT1 = E.ORDER_TYPE_CODE
                       AND L3.LOOKUP_TYPE(+) = 'SHIP_RESULT_TO_SITE_MAPPING'   /* SOLDTO, SHIPTO 과 MAPPING되는 TO_SITE */
                       AND L3.SEGMENT1(+) = E.DIVISION_ID
                       AND L3.SEGMENT2(+) = E.SOLDTO_CODE
                       AND L3.SEGMENT3(+) = E.SHIPTO_CODE
                       AND NVL(E.EXFACTORY_STATUS, 'D90') NOT IN ('D90', 'D10')   /* D90: DO삭제 , D10:DO생성 */
                       AND NVL(E.CONFIRM_ID, '-') NOT LIKE 'C%'
                       AND E.EXFACTORY_DATE BETWEEN V_R_START_YYYYMMDD AND V_R_END_YYYYMMDD
                       AND E.FROM_SCM_SITE_ID IS NOT NULL
                       AND E.TO_SCM_SITE_ID IS NOT NULL
                       AND E.STORAGE_ID NOT IN ('6000', '799A')   /* 상품창고제외 */
                       AND E.STORAGE_ID NOT IN (
                                                SELECT SEGMENT1
                                                  FROM SCM_ADM_LOOKUP_MASTER_DETAIL
                                                 WHERE LOOKUP_TYPE = 'SSP_SHIP_RESULT_EXCEPT_STORAGE'
                                                   AND VALID_YN = 'Y'
                                               )   /* 사외 창고 제외 LOOKUP 관리 */
                       AND E.EXFACTORY_QTY > 0
                     GROUP BY E.COMPANY_ID
                            , E.DIVISION_ID
                            , E.FROM_SCM_SITE_ID
                            , NVL(L3.SEGMENT4, E.TO_SCM_SITE_ID)
                            , E.ITEM_ID
                            , E.EXFACTORY_DATE
                   ) R
                 , SCM_MST_SITE FS
             WHERE FS.DIVISION_ID = R.DIVISION_ID
               AND FS.SCM_SITE_ID = R.FROM_SITE
               AND FS.OPERATION_GROUP != 'E'
               AND R.COMPANY_ID IN (SELECT COMPANY_ID FROM GT_SKSO_COMPANY)
             GROUP BY R.CONFIRM_ID
                    , R.DIVISION_ID
                    , R.FROM_SITE
                    , R.TO_SITE
                    , R.ITEM_ID
                    , R.YYYYMMDD
                    , CASE WHEN FS.OSP_YN = 'N' THEN FS.PLANT_ID
                           ELSE FS.LOGISTIC_PLANT_ID
                      END
                    , FS.OPERATION_GROUP
            ;

            /*-------------------------------------------------------------------------------------------------------------
             * 3. SSP_KPI_SPA_OTD1
             *-----------------------------------------------------------------------------------------------------------*/

            INSERT
              INTO GT_SKSO_TAB
                 ( TID
                 , COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , OPERATION_GROUP
                 , FROM_SITE
                 , TO_SITE
                 , ITEM_ID
                 , YYYYMMDD
                 , YYYYMM
                 , YYYYWW
                 , RESULT_QTY
                 , PLAN_QTY )
            SELECT ROW_NUMBER() OVER (ORDER BY FS.COMPANY_ID, SPA.DIVISION_ID, SPA.PLANT_ID, SPA.OPERATION_GROUP
                                             , SPA.FROM_SITE, SPA.TO_SITE, SPA.ITEM_ID, SPA.YYYYMMDD, C.BASIS_YYYYMM, C.ISO_YYYYWW)
                 , FS.COMPANY_ID
                 , SPA.DIVISION_ID
                 , SPA.PLANT_ID
                 , SPA.OPERATION_GROUP
                 , SPA.FROM_SITE
                 , SPA.TO_SITE
                 , SPA.ITEM_ID
                 , SPA.YYYYMMDD
                 , C.BASIS_YYYYMM
                 , C.ISO_YYYYWW
                 , SUM(SPA.RESULT_QTY)
                 , SUM(SPA.PLAN_QTY)
              FROM (
                    SELECT DIVISION_ID
                         , PLANT_ID
                         , OPERATION_GROUP
                         , FROM_SITE
                         , TO_SITE
                         , ITEM_ID
                         , YYYYMMDD
                         , PLAN_QTY AS PLAN_QTY
                         , 0        AS RESULT_QTY
                      FROM SSP_KPI_SPA_OTD1_C
                     WHERE YYYYMMDD BETWEEN V_R_START_YYYYMMDD AND V_R_END_YYYYMMDD
                       AND VERSION_TYPE = 'PLAN'
                       AND PLAN_QTY > 0
                    UNION ALL
                    SELECT DIVISION_ID
                         , PLANT_ID
                         , OPERATION_GROUP
                         , FROM_SITE
                         , TO_SITE
                         , ITEM_ID
                         , YYYYMMDD
                         , 0          AS PLAN_QTY
                         , RESULT_QTY AS RESULT_QTY
                      FROM SSP_KPI_SPA_OTD1_C
                     WHERE YYYYMMDD BETWEEN V_R_START_YYYYMMDD AND V_R_END_YYYYMMDD
                       AND VERSION_TYPE = 'RESULT'
                       AND RESULT_QTY > 0
                   ) SPA
                 , SCM_SYS_CALENDAR_M C
                 , SCM_MST_SITE FS
             WHERE C.BASIS_YYYYMMDD = SPA.YYYYMMDD
               AND SPA.DIVISION_ID = FS.DIVISION_ID
               AND SPA.FROM_SITE = FS.SCM_SITE_ID
               AND FS.COMPANY_ID IN (SELECT COMPANY_ID FROM GT_SKSO_COMPANY)
             GROUP BY FS.COMPANY_ID
                    , SPA.DIVISION_ID
                    , SPA.PLANT_ID
                    , SPA.OPERATION_GROUP
                    , SPA.FROM_SITE
                    , SPA.TO_SITE
                    , SPA.ITEM_ID
                    , SPA.YYYYMMDD
                    , C.BASIS_YYYYMM
                    , C.ISO_YYYYWW
            ;

            INSERT
              INTO SSP_KPI_SPA_OTD1
                 ( COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , OPERATION_GROUP
                 , FROM_SITE
                 , TO_SITE
                 , ITEM_ID
                 , YYYYMMDD
                 , ITEM_DOE
                 , PACK_GROUP
                 , CELL_GROUP
                 , YYYYMM
                 , YYYYWW
                 , RESULT_QTY
                 , PLAN_QTY
                 , RESULT_CELL_QTY
                 , PLAN_CELL_QTY
                 , CREATED_BY
                 , CREATION_DATE
                 , LAST_UPDATED_BY
                 , LAST_UPDATE_DATE
                 , ATTRIBUTE1 )
            SELECT T.COMPANY_ID
                 /* , T.DIVISION_ID */
                 , D.ATTRIBUTE3
                 , T.PLANT_ID
                 , T.OPERATION_GROUP
                 , T.FROM_SITE
                 , T.TO_SITE
                 , T.ITEM_ID
                 , T.YYYYMMDD
                 , NVL(M.DOE, T.ITEM_ID) AS ITEM_DOE
                 , F.GROUP_CODE1
                 , F.GROUP_CODE2
                 , T.YYYYMM
                 , T.YYYYWW
                 , MAX(T.RESULT_QTY) AS RESULT_QTY
                 , MAX(T.PLAN_QTY)   AS PLAN_QTY
                 , SUM(T.RESULT_QTY * BM.ACCUMULATED_CHILD_QTY) AS RESULT_CELL_QTY
                 , SUM(T.PLAN_QTY   * BM.ACCUMULATED_CHILD_QTY) AS PLAN_CELL_QTY
                 , V_BATCH_USER
                 , SYSDATE
                 , V_BATCH_USER
                 , SYSDATE
                 , COUNT(*)   /* CHILD ITEM 수 */
              FROM GT_SKSO_TAB T
                 , SCM_MST_ITEM_SN M
                 , SCM_MST_DIVISION D
                 , SCP_MST_FINAL_ITEM F
                 , (
                    SELECT BM.DIVISION_ID
                         , BM.MODEL_ID
                         , BM.CHILD_ITEM_ID
                         , MAX(ACCUMULATED_CHILD_QTY) AS ACCUMULATED_CHILD_QTY
                      FROM SCM_MST_MODEL_FINAL_ITEM_BOM_V BM
                         , SCM_MST_PLANT_SN MP
                         , SCM_MST_ITEM_SN MI
                         , SCM_MST_DIVISION D
                     WHERE BM.DIVISION_ID = MP.DIVISION_ID
                       AND BM.PLANT_ID = MP.PLANT_ID
                       AND BM.DIVISION_ID = MI.DIVISION_ID
                       AND BM.CHILD_ITEM_ID = MI.ITEM_ID
                       AND MP.COMPANY_ID = MI.COMPANY_ID
                       /* AND MI.DIVISION_ID IN ('40', '81', '82') */
                       AND MI.SCP_OPERATION_GROUP = 'A'
                       AND MI.SCP_FLOW_ID IN ('A3000', 'A9000')
                       AND MI.DIVISION_ID = D.DIVISION_ID
                       AND D.ATTRIBUTE3 IN ('40', '81', '82')
                       AND BM.OPERATION_GROUP_ID = 'A'
                       AND BM.TCO_CELL_YN = 'N'
                     GROUP BY BM.DIVISION_ID
                            , BM.MODEL_ID
                            , BM.CHILD_ITEM_ID
                   ) BM
             WHERE 1 = 1
               AND T.COMPANY_ID = M.COMPANY_ID
               AND T.DIVISION_ID = M.DIVISION_ID
               AND T.ITEM_ID = M.ITEM_ID
               AND T.DIVISION_ID = D.DIVISION_ID
               AND D.ATTRIBUTE3 IN ('40', '81', '82')
               AND T.DIVISION_ID = F.DIVISION_ID(+)
               AND T.ITEM_ID = F.ITEM_ID(+)
               AND T.DIVISION_ID = BM.DIVISION_ID
               AND T.ITEM_ID = BM.MODEL_ID
             GROUP BY T.COMPANY_ID
                    /* , T.DIVISION_ID */
                    , D.ATTRIBUTE3
                    , T.PLANT_ID
                    , T.OPERATION_GROUP
                    , T.FROM_SITE
                    , T.TO_SITE
                    , T.ITEM_ID
                    , T.YYYYMMDD
                    , NVL(M.DOE, T.ITEM_ID)
                    , F.GROUP_CODE1
                    , F.GROUP_CODE2
                    , T.YYYYMM
                    , T.YYYYWW
            ;

        END IF;

        /*-----------------------------------------------------------
         * 실행 Logic END
         *-----------------------------------------------------------*/

        COMMIT;

        /* TXN LOG */
        V_LOG_TYPE    := 'TXN';    /* ▶ 로그타입 */

        N_LOG_COUNT   := 1;
        V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
        V_DESCRIPTION := 'Process Complete...' || ':' || TO_CHAR(D_EVENT_DATE, 'YYYYMMDD');
        D_EVENT_DATE  := SYSDATE;

        PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME, P_LOG_TYPE => V_LOG_TYPE
          , P_LOG_COUNT => N_LOG_COUNT, P_LOG_MESSAGE => V_LOG_MESSAGE, P_DESCRIPTION => V_DESCRIPTION
          , P_EVENT_DATE => D_EVENT_DATE, P_USER_ID => V_BATCH_USER);

    EXCEPTION
        WHEN OTHERS THEN

            ROLLBACK;

            /* ERROR LOG (원본 CATCH: RAISERROR/THROW 없이 흡수 후 RETURN -1 → Oracle도 흡수·RAISE 없음) */
            V_SQL_CODE    := TO_CHAR(SQLCODE);
            V_SQL_ERRMSG  := SUBSTR(SQLERRM, 1, 1000);
            V_BACKTRACE   := DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
            V_LOG_TYPE    := 'ERROR';
            V_LOG_MESSAGE := V_SQL_ERRMSG;
            V_DESCRIPTION := SUBSTR(V_PROGRAM_NAME || 'ERROR_LINE : ' || V_BACKTRACE, 1, 500);
            D_EVENT_DATE  := SYSDATE;
            PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME, P_LOG_TYPE => V_LOG_TYPE
              , P_LOG_COUNT => N_LOG_COUNT, P_LOG_MESSAGE => V_LOG_MESSAGE, P_DESCRIPTION => V_DESCRIPTION
              , P_EVENT_DATE => D_EVENT_DATE, P_USER_ID => V_BATCH_USER);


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
    PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME, P_LOG_TYPE => V_LOG_TYPE
      , P_LOG_COUNT => N_LOG_COUNT, P_LOG_MESSAGE => V_LOG_MESSAGE, P_DESCRIPTION => V_DESCRIPTION
      , P_EVENT_DATE => D_EVENT_DATE, P_USER_ID => V_BATCH_USER);


    RETURN;
END PR_SSP_KPI_SPA_OTD1;
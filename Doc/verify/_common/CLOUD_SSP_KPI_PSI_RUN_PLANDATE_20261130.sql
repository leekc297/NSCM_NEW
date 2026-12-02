-- SSP KPI SHIPMENT PSI 계획 시작일 지정 실행 (2026-11-30 한 번용). SSP_KPI_SHIPMENT_PSI 집계일 행을 지우고 다시 넣고 COMMIT 함
-- 원문: SCM_MGR.PR_SSP_KPI_SHIPMENT_PSI_DW (사내 ZIOUI1 2026-11-30 새로 읽음). 바꾼 곳 = 집계일, 계획 시작일 2개, 0건이면 멈춤, 오류를 밖으로 냄. 먼저 CLOUD_SSP_KPI_PSI_SALES_AMT_ALTER_20261130.sql 로 SALES_AMT 를 NUMBER(30,10) 으로 바꾼 뒤 실행
SET DEFINE OFF
SET SERVEROUTPUT ON
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;

DECLARE
    /* LOG 용 변수 설정 */
    V_BATCH_USER            VARCHAR2(150 CHAR) := 'ssp_batch';
    V_PROGRAM_NAME          VARCHAR2(150 CHAR) := 'PR_SSP_KPI_SHIPMENT_PSI';
    V_LOG_TYPE              VARCHAR2(30 CHAR);                          /* START/END/ERROR/... */
    N_LOG_COUNT             INTEGER := 0;
    V_LOG_MESSAGE           VARCHAR2(1000 CHAR);
    V_DESCRIPTION           VARCHAR2(500 CHAR);                         /* ▶ 상세설명 */
    V_TABLE_ID              VARCHAR2(150 CHAR) := 'PR_SSP_KPI_SHIPMENT_PSI'; /* ▶ 테이블 필수 */
    D_EVENT_DATE            DATE;

    /* 임시 실행시간 확인용 */

    V_START_TIME            DATE := SYSDATE;
    V_EXEC_TIME             VARCHAR2(10 CHAR) := '';                    /* '[00:00]'; */

    /* 실행 전에 확인하고 고치는 값 3개 */
    V_SUM_YYYYMMDD          VARCHAR2(8 CHAR) := '20261130';  /* 집계일 */
    V_PLAN_START_C          VARCHAR2(8 CHAR) := '20261129';  /* 81, 82 계획 시작일 */
    V_PLAN_START_40         VARCHAR2(8 CHAR) := '20261130';  /* 40 계획 시작일 */
    N_PLAN_CNT              INTEGER := 0;
    -- /* 집계일자 매주 월요일 */

    V_YYYYMM                VARCHAR2(6 CHAR) := '';
    V_START_YYYYMMDD        VARCHAR2(8 CHAR) := '';
    V_LAST_START_YYYYMMDD   VARCHAR2(8 CHAR) := '';

    V_LAST_YYYYMM           VARCHAR2(6 CHAR) := '';
    V_END_YYYYMMDD          VARCHAR2(8 CHAR) := '';

BEGIN
    V_BATCH_USER := 'ssp_batch';  /* P_USER_ID */

    /* 시작 LOG */
    V_LOG_TYPE := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || 'SSP_KPI_SHIPMENT_PSI INSERT LOGIC';
    D_EVENT_DATE := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                        ,P_LOG_TYPE     => V_LOG_TYPE
                        ,P_LOG_COUNT    => N_LOG_COUNT
                        ,P_LOG_MESSAGE  => V_LOG_MESSAGE
                        ,P_DESCRIPTION  => V_DESCRIPTION
                        ,P_EVENT_DATE   => D_EVENT_DATE
                        ,P_USER_ID      => V_BATCH_USER
                        );


    BEGIN

        /* ------------------------------------------------------------------------------------------------------------- */
        /* 0. temp 테이블 생성 : 생성후 마지막에 한번에 입력하기 위해서 */
        /* ------------------------------------------------------------------------------------------------------------- */

        DELETE
          FROM GT_PRSS_SSP_KPI_SHIPMENT_PSI
        ;

        /* ------------------------------------------------------------------------------------------------------------- */
        /* 1. KPI_SPA_SHIPPING_PLAN_ACCURACY :  #tmp_SSP_KPI_SHIPMENT_PSI */
        /* ------------------------------------------------------------------------------------------------------------- */

        /* 집계대상 월 */
        SELECT MAX(BASIS_YYYYMM)
          INTO V_YYYYMM
          FROM SCM_SYS_CALENDAR_M
         WHERE ISO_YYYYWW = (SELECT ISO_YYYYWW
                               FROM SCM_SYS_CALENDAR_M
                              WHERE BASIS_YYYYMMDD = V_SUM_YYYYMMDD)
        ;

        /* 이전 집계 대상월 */
        SELECT NVL(MAX(YYYYMM), V_YYYYMM)
             , NVL(MAX(START_YYYYMMDD), V_SUM_YYYYMMDD)
          INTO V_LAST_YYYYMM
             , V_LAST_START_YYYYMMDD
          FROM SSP_KPI_SHIPMENT_PSI
         WHERE SUM_YYYYMMDD = (SELECT MAX(SUM_YYYYMMDD)
                                 FROM SSP_KPI_SHIPMENT_PSI
                                WHERE SUM_YYYYMMDD < V_SUM_YYYYMMDD)
        ;

        IF V_LAST_YYYYMM = V_YYYYMM THEN
            V_START_YYYYMMDD := V_LAST_START_YYYYMMDD;
        ELSE
            V_START_YYYYMMDD := V_SUM_YYYYMMDD;
        END IF;

        INSERT
          INTO GT_PRSS_SSP_KPI_SHIPMENT_PSI
             ( SUM_YYYYMMDD
             , YYYYMM
             , START_YYYYMMDD
             , COMPANY_ID
             , PLANT_ID
             , DIVISION_ID
             , OPERATION_GROUP
             , FROM_SITE
             , TO_SITE
             , SHIPTO_CODE
             , ITEM_ID
             , YYYYMMDD
             , PLAN_QTY
             , PLAN_QTY_TO_CELL
             , PROJECT_CODE
             , FCST_TYPE
             , INCOTERMS
             , TRANSPORT_MODE
             , END_CUSTOMER
             , CONFIRM_ID
             , SUM_YYYYMMDD_B )
        SELECT V_SUM_YYYYMMDD AS SUM_YYYYMMDD
             , V_YYYYMM AS WEEK_YYYYMM
             , V_START_YYYYMMDD AS WEEK_NAME
             , FS.COMPANY_ID AS COMPANY_ID
             , FS.PLANT_ID AS PLANT_ID
             /* ,P.DIVISION_ID      AS DIVISION_ID */
             , D.ATTRIBUTE3 AS DIVISION_ID
             , FS.OPERATION_GROUP AS OPERATION_GROUP
             /* ,[DBO].[FN_GET_ITEM_OPERATION_GROUP](P.DIVISION_ID , P.ITEM_ID) AS OPERATION_GROUP */
             , P.FROM_SITE
             , P.TO_SITE
             , FN_GET_SSP_SITE_INFO(P.DIVISION_ID, P.TO_SITE, 'SHIPTO_CODE') AS SHIPTO_CODE
             , P.ITEM_ID
             , P.YYYYMMDD
             , P.QTY AS PLAN_QTY
             , NVL(B.ACCUMULATED_CHILD_QTY, 1) * P.QTY AS PLAN_QTY_TO_CELL
             , P.PROJECT_CODE
             , P.FCST_TYPE
             , P.INCOTERMS
             , P.TRANSPORT_MODE
             , TS.END_CUSTOMER AS END_CUSTOMER
             , P.CONFIRM_ID
             , V_SUM_YYYYMMDD AS SUM_YYYYMMDD_B
          FROM SSP_ANL_SHIP_PLAN_C P
               JOIN SCM_MST_DIVISION D
                 ON P.DIVISION_ID = D.DIVISION_ID
               JOIN SCM_MST_SITE TS
                 ON TS.DIVISION_ID = P.DIVISION_ID
                AND TS.SCM_SITE_ID = P.TO_SITE
                AND TS.SITE_TYPE = 'SALES'
               JOIN SCM_MST_SITE FS
                 ON FS.DIVISION_ID = P.DIVISION_ID
                AND FS.SCM_SITE_ID = P.FROM_SITE
                AND FS.SITE_TYPE = 'PLANT'
                AND FS.OSP_YN = 'N'
               LEFT OUTER JOIN SCM_MST_MODEL_FINAL_ITEM_BOM_V B
                 ON B.DIVISION_ID = P.DIVISION_ID
                AND B.MODEL_ID = P.ITEM_ID
                AND B.OPERATION_GROUP_ID = 'A'
                AND B.PLANT_ID = FS.PLANT_ID
                AND B.TCO_CELL_YN = 'N'
         WHERE P.PLAN_START_YYYYMMDD = V_PLAN_START_C
           AND P.MEASURE = 'SHIP_PLAN'
           AND P.YYYYMMDD >= V_SUM_YYYYMMDD
           AND P.QTY > 0
           AND D.ATTRIBUTE3 IN ('81', '82')

         UNION ALL
        /* 소형 */
        SELECT V_SUM_YYYYMMDD AS SUM_YYYYMMDD
             , V_YYYYMM AS YYYYMM
             , V_START_YYYYMMDD AS START_YYYYMMDD
             , FS.COMPANY_ID AS COMPANY_ID
             , FS.PLANT_ID AS PLANT_ID
             /* ,P.DIVISION_ID      AS DIVISION_ID */
             , D.ATTRIBUTE3 AS DIVISION_ID
             , FS.OPERATION_GROUP AS OPERATION_GROUP
             /* ,[DBO].[FN_GET_ITEM_OPERATION_GROUP](P.DIVISION_ID , P.ITEM_ID) AS OPERATION_GROUP */
             , P.FROM_SITE
             , P.TO_SITE
             , FN_GET_SSP_SITE_INFO(P.DIVISION_ID, P.TO_SITE, 'SHIPTO_CODE') AS SHIPTO_CODE
             , P.ITEM_ID
             , P.YYYYMMDD
             , P.QTY AS PLAN_QTY
             , NVL(B.ACCUMULATED_CHILD_QTY, 1) * P.QTY AS PLAN_QTY_TO_CELL
             , '-' AS PROJECT_CODE
             , P.FCST_TYPE
             , P.INCOTERMS
             , P.TRANSPORT_MODE
             , P.PROJECT_CODE AS END_CUSTOMER
             , P.CONFIRM_ID
             , V_SUM_YYYYMMDD AS SUM_YYYYMMDD_B
          FROM SSP_ANL_SHIP_PLAN_40 P
               JOIN SCM_MST_DIVISION D
                 ON P.DIVISION_ID = D.DIVISION_ID
               JOIN SCM_MST_SITE TS
                 ON TS.DIVISION_ID = P.DIVISION_ID
                AND TS.SCM_SITE_ID = P.TO_SITE
                AND TS.SITE_TYPE = 'SALES'
               JOIN SCM_MST_SITE FS
                 ON FS.DIVISION_ID = P.DIVISION_ID
                AND FS.SCM_SITE_ID = P.FROM_SITE
                AND FS.SITE_TYPE = 'PLANT'
                AND FS.OSP_YN = 'N'
               LEFT OUTER JOIN SCM_MST_MODEL_FINAL_ITEM_BOM_V B
                 ON B.DIVISION_ID = P.DIVISION_ID
                AND B.MODEL_ID = P.ITEM_ID
                AND B.OPERATION_GROUP_ID = 'A'
                AND B.PLANT_ID = FS.PLANT_ID
                AND B.TCO_CELL_YN = 'N'
         WHERE P.PLAN_START_YYYYMMDD = V_PLAN_START_40
           AND P.MEASURE = 'SHIP_CONFIRM'
           AND P.QTY > 0
           AND P.PLAN_TYPE = 'SP'
           AND P.SEQ = 1
           AND D.ATTRIBUTE3 = '40'
           AND P.YYYYMMDD >= V_SUM_YYYYMMDD

         UNION ALL

        SELECT V_SUM_YYYYMMDD AS SUM_YYYYMMDD
             , V_YYYYMM AS YYYYMM
             , V_START_YYYYMMDD AS START_YYYYMMDD
             , COMPANY_ID
             , PLANT_ID
             , DIVISION_ID
             , OPERATION_GROUP
             , FROM_SITE
             , TO_SITE
             , SHIPTO_CODE
             , ITEM_ID
             , YYYYMMDD
             , PLAN_QTY
             , PLAN_QTY_TO_CELL
             , PROJECT_CODE
             , FCST_TYPE
             , INCOTERMS
             , TRANSPORT_MODE
             , END_CUSTOMER
             , ATTRIBUTE1
             , SUM_YYYYMMDD AS SUM_YYYYMMDD_B
          FROM SSP_KPI_SHIPMENT_PSI
         WHERE SUM_YYYYMMDD = (SELECT MAX(SUM_YYYYMMDD)
                                 FROM SSP_KPI_SHIPMENT_PSI
                                WHERE SUM_YYYYMMDD < V_SUM_YYYYMMDD)
           AND YYYYMMDD >= V_START_YYYYMMDD
           AND YYYYMMDD <= TO_CHAR(TO_DATE(V_SUM_YYYYMMDD, 'YYYYMMDD') - 1, 'YYYYMMDD')
        ;

        SELECT COUNT(*) INTO N_PLAN_CNT FROM GT_PRSS_SSP_KPI_SHIPMENT_PSI WHERE SUM_YYYYMMDD_B = V_SUM_YYYYMMDD;
        IF N_PLAN_CNT = 0 THEN
            RAISE_APPLICATION_ERROR(-20001, '계획 0건. 계획 시작일 C=' || V_PLAN_START_C || ', 40=' || V_PLAN_START_40);
        END IF;
        DBMS_OUTPUT.PUT_LINE('집계 대상 계획 ' || N_PLAN_CNT || '건');

        /* Sales Price 추출 */

        DELETE
          FROM GT_PRSS_SCM_MST_FUTURE_PRICE
        ;


        INSERT
          INTO GT_PRSS_SCM_MST_FUTURE_PRICE
             ( DIVISION_ID
             , PROJECT_CODE
             , TO_SITE
             , FROM_SITE
             , ITEM_ID
             , WEEK
             , FCST_TYPE
             , INCOTERMS
             , PRICE )
        SELECT DIVISION_ID
             , PROJECT_CODE
             , SCM_SITE_ID AS TO_SITE
             , PLANT_SITE_ID AS FROM_SITE
             , ITEM_ID
             , WEEK
             , FCST_TYPE
             , INCOTERMS
             , MAX(PRICE) AS PRICE
          FROM (SELECT /* P.DIVISION_ID */
                       D.ATTRIBUTE3 AS DIVISION_ID
                     , MAX(P.PROJECT_CODE) PROJECT_CODE
                     , P.SCM_SITE_ID
                     , P.PLANT_SITE_ID
                     , P.ITEM_ID
                     , TO_CHAR(FLOOR((TO_NUMBER(TO_CHAR(TO_DATE(P.YYYYMMDD, 'YYYYMMDD'), 'DDD'))
                                      + MOD(TRUNC(TO_DATE(P.YYYYMMDD, 'YYYYMMDD'), 'YYYY') - TRUNC(TRUNC(TO_DATE(P.YYYYMMDD, 'YYYYMMDD'), 'YYYY'), 'IW') + 1, 7)
                                      - 1) / 7) + 1) WEEK
                     , P.FCST_TYPE
                     , P.INCOTERMS
                     , MAX(P.PRICE) PRICE
                  FROM SCM_MST_FUTURE_PRICE P
                       JOIN SCM_MST_DIVISION D
                         ON P.DIVISION_ID = D.DIVISION_ID
                 WHERE 1 = 1
                   AND D.ATTRIBUTE3 IN ('40', '81', '82')
                   AND P.MEASURE = 'KRW'
                   AND P.YYYYMMDD >= TO_CHAR(SYSDATE - 30, 'YYYYMMDD')
                 GROUP BY D.ATTRIBUTE3
                        , P.SCM_SITE_ID
                        , P.PLANT_SITE_ID
                        , P.ITEM_ID
                        , TO_CHAR(FLOOR((TO_NUMBER(TO_CHAR(TO_DATE(P.YYYYMMDD, 'YYYYMMDD'), 'DDD'))
                                         + MOD(TRUNC(TO_DATE(P.YYYYMMDD, 'YYYYMMDD'), 'YYYY') - TRUNC(TRUNC(TO_DATE(P.YYYYMMDD, 'YYYYMMDD'), 'YYYY'), 'IW') + 1, 7)
                                         - 1) / 7) + 1)
                        , P.FCST_TYPE
                        , P.INCOTERMS) PRI
         GROUP BY DIVISION_ID
                , PROJECT_CODE
                , SCM_SITE_ID
                , PLANT_SITE_ID
                , ITEM_ID
                , WEEK
                , FCST_TYPE
                , INCOTERMS
        ;

        DELETE
          FROM SSP_KPI_SHIPMENT_PSI
         WHERE SUM_YYYYMMDD = V_SUM_YYYYMMDD
        ;

        INSERT
          INTO SSP_KPI_SHIPMENT_PSI
             ( SUM_YYYYMMDD
             , YYYYMM
             , START_YYYYMMDD
             , COMPANY_ID
             , PLANT_ID
             , DIVISION_ID
             , OPERATION_GROUP
             , FROM_SITE
             , TO_SITE
             , SHIPTO_CODE
             , ITEM_ID
             , YYYYMMDD
             , PLAN_QTY
             , PLAN_QTY_TO_CELL
             , SALES_AMT
             , PROJECT_CODE
             , FCST_TYPE
             , INCOTERMS
             , TRANSPORT_MODE
             , END_CUSTOMER
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE
             , ATTRIBUTE1
             , ATTRIBUTE2 )
        SELECT P.SUM_YYYYMMDD
             , P.YYYYMM
             , P.START_YYYYMMDD
             , P.COMPANY_ID
             , P.PLANT_ID
             , P.DIVISION_ID
             , P.OPERATION_GROUP
             , P.FROM_SITE
             , P.TO_SITE
             , P.SHIPTO_CODE
             , P.ITEM_ID
             , P.YYYYMMDD
             , P.PLAN_QTY
             , P.PLAN_QTY_TO_CELL
             , P.PLAN_QTY * S.PRICE AS SALES_AMT
             , NVL(P.PROJECT_CODE, '-') AS PROJECT_CODE  /* 소형의 경우 PROJECT_CODE가 없음 */
             , P.FCST_TYPE
             , P.INCOTERMS
             , P.TRANSPORT_MODE
             , NVL(P.END_CUSTOMER, '-') AS END_CUSTOMER
             , V_BATCH_USER AS CREATED_BY
             , SYSDATE AS CREATION_DATE
             , V_BATCH_USER AS LAST_UPDATED_BY
             , SYSDATE AS LAST_UPDATE_DATE
             , P.CONFIRM_ID
             , P.SUM_YYYYMMDD_B
          FROM GT_PRSS_SSP_KPI_SHIPMENT_PSI P
               LEFT OUTER JOIN GT_PRSS_SCM_MST_FUTURE_PRICE S
                 ON P.DIVISION_ID = S.DIVISION_ID
                AND P.PROJECT_CODE = CASE WHEN P.DIVISION_ID IN ('81', '82') THEN S.PROJECT_CODE ELSE P.PROJECT_CODE END
                AND P.TO_SITE = S.TO_SITE
                AND P.FROM_SITE = CASE WHEN P.DIVISION_ID = '81' THEN S.FROM_SITE ELSE P.FROM_SITE END
                AND P.ITEM_ID = S.ITEM_ID
                AND TO_CHAR(FLOOR((TO_NUMBER(TO_CHAR(TO_DATE(P.YYYYMMDD, 'YYYYMMDD'), 'DDD'))
                                   + MOD(TRUNC(TO_DATE(P.YYYYMMDD, 'YYYYMMDD'), 'YYYY') - TRUNC(TRUNC(TO_DATE(P.YYYYMMDD, 'YYYYMMDD'), 'YYYY'), 'IW') + 1, 7)
                                   - 1) / 7) + 1) = S.WEEK
                AND P.FCST_TYPE = S.FCST_TYPE
                AND P.INCOTERMS = S.INCOTERMS
        ;

        /* ----------------------------------------------------------- */
        /* 실행 Logic END -- */
        /* ----------------------------------------------------------- */
        FOR R IN (SELECT COUNT(*) AS CNT, SUM(CASE WHEN SALES_AMT IS NULL THEN 1 ELSE 0 END) AS NULL_CNT
                    FROM SSP_KPI_SHIPMENT_PSI
                   WHERE SUM_YYYYMMDD = V_SUM_YYYYMMDD) LOOP
            DBMS_OUTPUT.PUT_LINE('적재 ' || R.CNT || '건, 금액 빈 값 ' || R.NULL_CNT || '건');
        END LOOP;

        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
            COMMIT;
        END IF;

        /* TXN LOG */
        V_LOG_TYPE := 'TXN';    /* ▶ 로그타입 */
        N_LOG_COUNT := 1;
        V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
        V_DESCRIPTION := 'Process Complete...' || ':' || TO_CHAR(D_EVENT_DATE, 'YYYYMMDD');
        D_EVENT_DATE := SYSDATE;

        PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                            ,P_LOG_TYPE     => V_LOG_TYPE
                            ,P_LOG_COUNT    => N_LOG_COUNT
                            ,P_LOG_MESSAGE  => V_LOG_MESSAGE
                            ,P_DESCRIPTION  => V_DESCRIPTION
                            ,P_EVENT_DATE   => D_EVENT_DATE
                            ,P_USER_ID      => V_BATCH_USER
                            );


    EXCEPTION
        WHEN OTHERS THEN
            IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
                ROLLBACK;
            END IF;

            /* ERROR LOG */
            V_LOG_TYPE := 'ERROR';
            V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);
            V_DESCRIPTION := V_PROGRAM_NAME || 'ERROR_LINE : ' || SUBSTR(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 300);
            D_EVENT_DATE := SYSDATE;
            PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                                ,P_LOG_TYPE     => V_LOG_TYPE
                                ,P_LOG_COUNT    => N_LOG_COUNT
                                ,P_LOG_MESSAGE  => V_LOG_MESSAGE
                                ,P_DESCRIPTION  => V_DESCRIPTION
                                ,P_EVENT_DATE   => D_EVENT_DATE
                                ,P_USER_ID      => V_BATCH_USER
                                );
            RAISE;
    END;

    /* 임시 운영반영시에 주석처리 할것. */


    V_EXEC_TIME := CASE WHEN LENGTH(TO_CHAR(TRUNC(ROUND((SYSDATE - V_START_TIME) * 86400) / 60))) > 2 THEN NULL
                        ELSE LPAD(TO_CHAR(TRUNC(ROUND((SYSDATE - V_START_TIME) * 86400) / 60)), 2, '0') || ':' ||
                            LPAD(TO_CHAR(MOD(ROUND((SYSDATE - V_START_TIME) * 86400), 60)), 2, '0')
                   END;

    /* 종료 LOG */
    V_LOG_TYPE := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := '[' || '][' || V_EXEC_TIME || ']';
    D_EVENT_DATE := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                        ,P_LOG_TYPE     => V_LOG_TYPE
                        ,P_LOG_COUNT    => N_LOG_COUNT
                        ,P_LOG_MESSAGE  => V_LOG_MESSAGE
                        ,P_DESCRIPTION  => V_DESCRIPTION
                        ,P_EVENT_DATE   => D_EVENT_DATE
                        ,P_USER_ID      => V_BATCH_USER
                        );

    RETURN;

END;
/

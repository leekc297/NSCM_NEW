PROCEDURE         PR_SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY
/*
(
    --  P_DIVISION_ID        VARCHAR2(30 CHAR)
)
*/
/*
 * Program ID   : PR_SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY
 * Description  : KPI 출하 준수율 SPA (SHIPPING_PLAN_ACCURACY ) DW 전송(08시)
 *                매주 월요일 11:20 수행( BATCH JOB : JOB.PR_SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY )
 *                SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY_C에 계획/실적 생성 후 전주의 계획/실적을 취합함
 *                 -계획 : 금주의 확정 수량(차주 실적 취합시 계획으로) 한주전에 변경전 확정수량을 계획으로 설정
 *                 -실적 : 전주의 출하지시 수량(SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY.EXFACTORY_QTY : 출하수량)
 *                 EX) 금주월요일(W45) 수행시 수행시점의 W45에 대한 확정수량을 계획수량으로 사전 생성, W44에 대한 확정수량을 실적
 *                     차주월요일(W46) 수행시 지난주 생성된 계획(W45) 대비 차주 생성될 실적(W45)기준으로 계획/실적 수량을 취함
 * Execute      : EXEC PR_SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2018.09.03   LJH            Initial Release [PJ20182279] 전지본부 출하계획 시스템 구축 프로젝트
 * 2018.12.04   LJH            실적기준 변경
 *                              - 기존 : 전주의 계획 확정 수량 (SSP_ANL_SHIP_CONFIRM.QTY)
 *                              - 변경 : 전주의 출하지시 실적 수량 (SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY.EXFACTORY_QTY : 출하수량)
 * 2018.12.20   LJH            소형 집계 제외 ( division_id = 40) (reqeusted by 지준혁-20181219)
 * 2019.01.10   LJH            FROM_SITE, TO_SITE가 Packer인 경우 대상 제외(reqeusted by 지준혁-20190110)
 * 2019.05.27   AYJ            [CSR ID:4001447] [KPI] 소형 사업부 출하계획 준수율 Data 수집 및 제공 요청[소형 집계 추가 ( division_id = 40) ]
 * 2019.10.07   LJH            출하실적 추출 로직 변경 - [PJ20189106] 전지.GSCM 고도화 이행
 *                             ERP출하실적 중 SSP에서 연계된 출하(CONFIRM_ID존재) + ERP출하실적 중 SSP에서 연계되지 않은 실적
 * 2020.03.16   LJH            [PJ20199555] 공급 대응력 향상을 위한 자재재공 수급 점검 체계 개선
                               - ESS Packer 출하 적용으로 Packer제외 로직 삭제
 * 2020.05.06   KIMYONGHO      [C20200403-000062] [GSCM PI] SSP 출하 실적 집계 중 사외 창고 제외 로직 추가 건
 * 2020.09.18   kim bok ki     lookup_type = 'ERP_ORDER_TYPE' 제거
 * 2021.04.15   SSP Pjt.       lookup_type = 'ERP_ORDER_TYPE' 재적용
 * 2021.04.30   SSP Pjt.       SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY.attribute1에 ISOYYYYWW 값 적용
 * 2021.09.06   SSP Pjt.       계획과 실적 로직 분리
 * 2022.04.01   SSP Pjt.       JV DIVISION_ID 적용
 * 2024.10.01   KHJ            NERP_SSP
 * 2026.07.06   ZIONEX         [PJ202650304]  NextSCM Migration
 * 2026.11.05   ZIONEX         CONFIRM_ID 빈 값 대체값 ' ' -> '/' (MSSQL '' 대응 약속값)
 */
AS

    V_BATCH_USER        VARCHAR2(150 CHAR) := 'ssp_batch';
    V_PROGRAM_NAME      VARCHAR2(150 CHAR) := 'PR_SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY';
    V_LOG_TYPE          VARCHAR2(30 CHAR);   /* START/END/ERROR/... */
    N_LOG_COUNT         INTEGER := 0;
    V_LOG_MESSAGE       VARCHAR2(1000 CHAR);
    V_DESCRIPTION       VARCHAR2(500 CHAR);      /* ▶ 상세설명 */
    V_TABLE_ID          VARCHAR2(150 CHAR) := 'SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY';   /* ▶ 테이블 필수 */
    D_EVENT_DATE        DATE;

    /* 임시 실행시간 확인용 */
    V_START_TIME        DATE := SYSDATE;
    V_EXEC_TIME         VARCHAR2(10 CHAR) := '';   /* '[00:00]'; */

    V_R_START_YYYYMMDD  VARCHAR2(8 CHAR) := '';
    V_R_END_YYYYMMDD    VARCHAR2(8 CHAR) := '';

    V_P_START_YYYYMMDD  VARCHAR2(8 CHAR) := '';
    V_P_END_YYYYMMDD    VARCHAR2(8 CHAR) := '';

BEGIN
    /* LOG 용 변수 설정 */
    V_BATCH_USER := 'ssp_batch' ;   /* P_USER_ID */

    /* 시작 LOG */
    V_LOG_TYPE := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' SHIP_CONFIRM INSERT LOGIC';
    D_EVENT_DATE := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                       , P_LOG_TYPE     => V_LOG_TYPE
                       , P_LOG_COUNT    => N_LOG_COUNT
                       , P_LOG_MESSAGE  => V_LOG_MESSAGE
                       , P_DESCRIPTION  => V_DESCRIPTION
                       , P_EVENT_DATE   => D_EVENT_DATE
                       , P_USER_ID      => V_BATCH_USER
                        );


    BEGIN

        /* ------------------------------------------------------------------------------------------------------------- */
        /* 0. 실적(현재일 기준 전주 월요일 ~ 일요일)  VERSION_TYPE : RESULT ( 현재 실적 ) */
        /* ------------------------------------------------------------------------------------------------------------- */
        /* 현재일 기준 전주 월요일 / 일요일 */

        V_R_START_YYYYMMDD := TO_CHAR(TO_DATE('19000101','YYYYMMDD') + TRUNC((TRUNC(SYSDATE) - TO_DATE('19000101','YYYYMMDD')) / 7) * 7 - 7, 'YYYYMMDD');   /* 전주월요일 */
        V_R_END_YYYYMMDD   := TO_CHAR(TO_DATE('19000101','YYYYMMDD') + TRUNC((TRUNC(SYSDATE) - TO_DATE('19000101','YYYYMMDD')) / 7) * 7 - 1, 'YYYYMMDD');   /* 전주일요일 */

        /* ------------------------------------------------------------------------------------------------------------- */
        /* 0. 계획(현재일 기준 금주 월요일 ~ 일요일)  VERSION_TYPE : PLAN ( 현재 실적 ) --> 추주에 실적 비교하기 위한 계획기준 */
        /* ------------------------------------------------------------------------------------------------------------- */
        /* 현재일 기준 금주 월요일 / 일요일 */
        V_P_START_YYYYMMDD := TO_CHAR(TO_DATE('19000101','YYYYMMDD') + TRUNC((TRUNC(SYSDATE) - TO_DATE('19000101','YYYYMMDD')) / 7) * 7 + 0, 'YYYYMMDD');   /* 금주월요일 */
        V_P_END_YYYYMMDD   := TO_CHAR(TO_DATE('19000101','YYYYMMDD') + TRUNC((TRUNC(SYSDATE) - TO_DATE('19000101','YYYYMMDD')) / 7) * 7 + 6, 'YYYYMMDD');   /* 금주일요일 */

        /* ------------------------------------------------------------------------------------------------------------- */
        /* 1. 전수 실적 생성(BATCH 월요일 수행 기준 전주 월요일 ~ 전주 일요일 ) */
        /* ------------------------------------------------------------------------------------------------------------- */
        DELETE
          FROM SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY_C
         WHERE VERSION_TYPE = 'RESULT'
           AND YYYYMMDD BETWEEN V_R_START_YYYYMMDD AND V_R_END_YYYYMMDD;

        /* 출하 실적 수량 */
        /* ERP 출하실적 SCM_DNM_EXFACTORY_RESULT */
        INSERT
          INTO SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY_C
             ( VERSION_TYPE
             , CONFIRM_ID
             , DIVISION_ID
             , PLANT_ID
             , OPERATION_GROUP
             , FROM_SITE
             , TO_SITE
             , ITEM_ID
             , YYYYMMDD
             , YYYYMM
             , WEEK_NAME
             , RESULT_QTY
             , PLAN_QTY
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
        WITH ERP_R AS (
             /* ERP 출하실적에서 CONFIRM_ID 존재, SSP_TYPE 대상 */
             SELECT E.DIVISION_ID        AS DIVISION_ID
                  , E.CONFIRM_ID         AS CONFIRM_ID
                  , E.EXFACTORY_DATE     AS YYYYMMDD
                  , SUM(E.EXFACTORY_QTY) AS RESULT_QTY
               FROM SCM_DNM_EXFACTORY_RESULT E
                  , SCM_ADM_LOOKUP_MASTER_DETAIL L
              WHERE 1 = 1
                AND L.SEGMENT1 = E.SSP_TYPE
                AND L.LOOKUP_TYPE = 'ERP_SSP_TYPE'   /* LOOKUP에 등록된 SSP TYPE */
                AND L.VALID_YN = 'Y'
                AND NVL(E.EXFACTORY_STATUS,'D90') NOT IN ('D90' ,'D10')   /* D90: DO삭제 , D10:DO생성 */
                AND E.CONFIRM_ID LIKE 'C%'
                AND E.EXFACTORY_DATE BETWEEN V_R_START_YYYYMMDD AND V_R_END_YYYYMMDD
              GROUP BY E.DIVISION_ID
                     , E.CONFIRM_ID
                     , E.EXFACTORY_DATE
             )
        SELECT 'RESULT'              AS VERSION_TYPE
             , R.CONFIRM_ID          AS CONFIRM_ID
             , R.DIVISION_ID
             , CASE WHEN FS.OSP_YN = 'N' THEN FS.PLANT_ID
                    ELSE FS.LOGISTIC_PLANT_ID
               END                   AS PLANT_ID
             , FS.OPERATION_GROUP
             , R.FROM_SITE
             , R.TO_SITE
             , R.ITEM_ID
             , R.YYYYMMDD
             , SUBSTR(R.YYYYMMDD ,1,6) AS YYYYMM
             , C.WEEK_NAME
             , SUM(R.RESULT_QTY)     AS RESULT_QTY
             , 0                     AS PLAN_QTY
             , V_BATCH_USER            /* CREATED_BY */
             , SYSDATE                 /* CREATION_DATE */
             , V_BATCH_USER            /* LAST_UPDATED_BY */
             , SYSDATE                 /* LAST_UPDATE_DATE */
             , NULL                    /* ATTRIBUTE1 */
             , NULL                    /* ATTRIBUTE2 */
             , NULL                    /* ATTRIBUTE3 */
             , NULL                    /* ATTRIBUTE4 */
             , NULL                    /* ATTRIBUTE5 */
             , NULL                    /* ATTRIBUTE6 */
             , NULL                    /* ATTRIBUTE7 */
             , NULL                    /* ATTRIBUTE8 */
             , NULL                    /* ATTRIBUTE9 */
             , NULL                    /* ATTRIBUTE10 */
          FROM (
                SELECT P.DIVISION_ID        AS DIVISION_ID
                     , R.CONFIRM_ID         AS CONFIRM_ID
                     , P.FROM_SITE          AS FROM_SITE
                     , P.TO_SITE            AS TO_SITE
                     , P.ITEM_ID            AS ITEM_ID
                     , R.YYYYMMDD           AS YYYYMMDD
                     , 0                    AS PLAN_QTY
                     , SUM(R.RESULT_QTY)    AS RESULT_QTY
                     , 'C-EXIT'             AS TYPE
                  FROM SSP_ANL_SHIP_CONFIRM P
                     , ERP_R R
                 WHERE 1 = 1
                   AND R.DIVISION_ID = P.DIVISION_ID
                   AND R.CONFIRM_ID = P.CONFIRM_ID
                   AND P.CHANGE_TYPE = 'C'
                   AND P.QTY > 0
                 GROUP BY P.DIVISION_ID
                        , P.FROM_SITE
                        , P.TO_SITE
                        , P.ITEM_ID
                        , R.YYYYMMDD
                        , R.CONFIRM_ID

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
                SELECT E.DIVISION_ID        AS DIVISION_ID
                     , '-'                  AS CONFIRM_ID
                     , E.FROM_SCM_SITE_ID   AS FROM_SITE
                     , NVL(L3.SEGMENT4, E.TO_SCM_SITE_ID) AS TO_SITE
                     , E.ITEM_ID            AS ITEM_ID
                     , E.EXFACTORY_DATE     AS YYYYMMDD
                     , 0                    AS PLAN_QTY
                     , SUM(E.EXFACTORY_QTY) AS RESULT_QTY
                     , 'NONE'               AS TYPE
                  FROM SCM_DNM_EXFACTORY_RESULT E
                     , SCP_MST_FINAL_ITEM F
                     , SCM_ADM_LOOKUP_MASTER_DETAIL L
                     , SCM_ADM_LOOKUP_MASTER_DETAIL L3
                 WHERE 1 = 1
                   AND F.ITEM_ID = E.ITEM_ID
                   AND F.DIVISION_ID = E.DIVISION_ID
                   /* 2020.09.18 김광희 책임 요청으로 주석처리 */
                   /* 2021.04.15 김광희 책임 요청으로 주석해제 */
                   AND L.LOOKUP_TYPE = 'ERP_ORDER_TYPE'   /* LOOKUP에 등록된 ORDER_TYPE */
                   AND L.VALID_YN = 'Y'
                   AND L.SEGMENT1 = E.ORDER_TYPE_CODE
                   AND L3.SEGMENT1(+) = E.DIVISION_ID     /* SOLDTO, SHIPTO 과 MAPPING되는 TO_SITE */
                   AND L3.SEGMENT2(+) = E.SOLDTO_CODE
                   AND L3.SEGMENT3(+) = E.SHIPTO_CODE
                   AND L3.LOOKUP_TYPE(+) = 'SHIP_RESULT_TO_SITE_MAPPING'
                   AND NVL(E.EXFACTORY_STATUS,'D90') NOT IN ('D90' ,'D10')   /* D90: DO삭제 , D10:DO생성 */
                   AND NVL(E.CONFIRM_ID,'/') NOT LIKE 'C%'   --  2026.11.05 ZIONEX
                   AND E.EXFACTORY_DATE BETWEEN V_R_START_YYYYMMDD AND V_R_END_YYYYMMDD
                   AND E.FROM_SCM_SITE_ID IS NOT NULL
                   AND E.TO_SCM_SITE_ID IS NOT NULL
                   /* AND E.STORAGE_ID NOT IN ('6000' ,'799A') 상품창고제외 */
                   AND E.STORAGE_ID NOT IN (SELECT COLUMN_VALUE FROM TABLE(FN_LIST_LOOKUP_VALUE('PR_SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY','PRODUCT_STORAGE')))   /* 상품창고제외 */
                   /* [C20200403-000062] */
                   AND E.STORAGE_ID NOT IN (SELECT SEGMENT1
                                              FROM SCM_ADM_LOOKUP_MASTER_DETAIL
                                             WHERE LOOKUP_TYPE = 'SSP_SHIP_RESULT_EXCEPT_STORAGE'
                                               AND VALID_YN = 'Y'
                                           )   /* 사외 창고 제외 LOOKUP 관리 */
                 GROUP BY E.DIVISION_ID
                        , E.FROM_SCM_SITE_ID
                        , E.TO_SCM_SITE_ID
                        , E.ITEM_ID
                        , E.EXFACTORY_DATE
                        , L3.SEGMENT4
               ) R
             , SCM_MST_SITE FS
             , SCM_SYS_CALENDAR_M C
         WHERE FS.DIVISION_ID = R.DIVISION_ID
           AND FS.SCM_SITE_ID = R.FROM_SITE
           AND C.BASIS_YYYYMMDD = R.YYYYMMDD
         GROUP BY R.CONFIRM_ID
                , R.DIVISION_ID
                , R.FROM_SITE
                , R.TO_SITE
                , R.ITEM_ID
                , R.YYYYMMDD
                , CASE WHEN FS.OSP_YN = 'N' THEN FS.PLANT_ID
                       ELSE FS.LOGISTIC_PLANT_ID END
                , FS.OPERATION_GROUP
                , C.WEEK_NAME;

        /* ------------------------------------------------------------------------------------------------------------- */
        /* 2. 금주 시점의 계획 생성 (SNAP_SHOT , BATCH 월요일 수행 기준 금주 월요일 ~ 금주 일요일) 기준 수량  --> 차주 실적과 비교하기 위한 계획 */
        /* ------------------------------------------------------------------------------------------------------------- */
        DELETE
          FROM SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY_C
         WHERE VERSION_TYPE = 'PLAN'
           AND YYYYMMDD BETWEEN V_P_START_YYYYMMDD AND V_P_END_YYYYMMDD;

        INSERT
          INTO SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY_C
             ( VERSION_TYPE
             , CONFIRM_ID
             , DIVISION_ID
             , PLANT_ID
             , OPERATION_GROUP
             , FROM_SITE
             , TO_SITE
             , ITEM_ID
             , YYYYMMDD
             , YYYYMM
             , WEEK_NAME
             , RESULT_QTY
             , PLAN_QTY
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
        SELECT 'PLAN'
             , SPA.CONFIRM_ID
             , SPA.DIVISION_ID
             , SPA.PLANT_ID
             , SPA.OPERATION_GROUP
             , SPA.FROM_SITE
             , SPA.TO_SITE
             , SPA.ITEM_ID
             , SPA.YYYYMMDD
             , SPA.YYYYMM
             , SPA.WEEK_NAME
             , 0                     AS RESULT_QTY
             , SUM(SPA.PLAN_QTY)     AS PLAN_QTY
             , V_BATCH_USER            /* CREATED_BY */
             , SYSDATE                 /* CREATION_DATE */
             , V_BATCH_USER            /* LAST_UPDATED_BY */
             , SYSDATE                 /* LAST_UPDATE_DATE */
             , NULL                    /* ATTRIBUTE1 */
             , NULL                    /* ATTRIBUTE2 */
             , NULL                    /* ATTRIBUTE3 */
             , NULL                    /* ATTRIBUTE4 */
             , NULL                    /* ATTRIBUTE5 */
             , NULL                    /* ATTRIBUTE6 */
             , NULL                    /* ATTRIBUTE7 */
             , NULL                    /* ATTRIBUTE8 */
             , NULL                    /* ATTRIBUTE9 */
             , NULL                    /* ATTRIBUTE10 */
          FROM (
                SELECT T.DIVISION_ID
                     , T.CONFIRM_ID
                     , CASE WHEN FS.OSP_YN = 'N' THEN FS.PLANT_ID
                            ELSE FS.LOGISTIC_PLANT_ID
                       END                AS PLANT_ID
                     , FS.OPERATION_GROUP AS OPERATION_GROUP
                     , T.FROM_SITE
                     , T.TO_SITE
                     , T.ITEM_ID
                     , T.YYYYMMDD
                     , T.YYYYMM
                     , T.WEEK_NAME
                     , NVL(T.PLAN_QTY ,0) AS PLAN_QTY
                  FROM (
                        SELECT CASE WHEN C.DIVISION_ID = 'EE' THEN C.ORIGIN_FROM_DIVISION_ID ELSE C.DIVISION_ID END AS DIVISION_ID
                             , C.CONFIRM_ID                AS CONFIRM_ID
                             , C.FROM_SITE                 AS FROM_SITE
                             , C.TO_SITE                   AS TO_SITE
                             , C.ITEM_ID                   AS ITEM_ID
                             , C.YYYYMMDD                  AS YYYYMMDD
                             , SUBSTR(A.BASIS_YYYYMMDD ,1,6) AS YYYYMM
                             , A.WEEK_NAME                 AS WEEK_NAME
                             , C.ORIGIN_FROM_DIVISION_ID   AS ORIGIN_FROM_DIVISION_ID
                             , C.ORIGIN_TO_DIVISION_ID     AS ORIGIN_TO_DIVISION_ID
                             , SUM(C.QTY)                  AS PLAN_QTY
                          FROM SSP_ANL_SHIP_CONFIRM C
                             , SCM_SYS_CALENDAR_M A
                         WHERE 1 = 1
                           AND A.BASIS_YYYYMMDD = C.YYYYMMDD
                           AND C.CONFIRM_ID LIKE 'C%'
                           AND C.CHANGE_TYPE = 'C'
                           AND C.YYYYMMDD BETWEEN V_P_START_YYYYMMDD AND V_P_END_YYYYMMDD
                         GROUP BY C.DIVISION_ID
                                , C.CONFIRM_ID
                                , C.FROM_SITE
                                , C.TO_SITE
                                , C.ITEM_ID
                                , C.YYYYMMDD
                                , SUBSTR(A.BASIS_YYYYMMDD ,1,6)
                                , A.WEEK_NAME
                                , C.ORIGIN_FROM_DIVISION_ID
                                , C.ORIGIN_TO_DIVISION_ID
                       ) T
                     , SCM_MST_DIVISION D
                     , SCM_MST_SITE FS
                     , SCM_MST_SITE TS
                 WHERE D.DIVISION_ID = CASE WHEN T.DIVISION_ID = 'EE' THEN ORIGIN_FROM_DIVISION_ID ELSE T.DIVISION_ID END
                   AND FS.DIVISION_ID = CASE WHEN T.DIVISION_ID = 'EE' THEN ORIGIN_FROM_DIVISION_ID ELSE T.DIVISION_ID END
                   AND FS.SCM_SITE_ID = T.FROM_SITE
                   AND TS.DIVISION_ID = CASE WHEN T.DIVISION_ID = 'EE' THEN ORIGIN_TO_DIVISION_ID ELSE T.DIVISION_ID END
                   AND TS.SCM_SITE_ID = T.TO_SITE
               ) SPA
         GROUP BY SPA.CONFIRM_ID
                , SPA.DIVISION_ID
                , SPA.PLANT_ID
                , SPA.OPERATION_GROUP
                , SPA.FROM_SITE
                , SPA.TO_SITE
                , SPA.ITEM_ID
                , SPA.YYYYMMDD
                , SPA.YYYYMM
                , SPA.WEEK_NAME;

        /* ------------------------------------------------------------------------------------------------------------- */
        /* 2. KPI_SPA_SHIPPING_PLAN_ACCURACY */
        /* ------------------------------------------------------------------------------------------------------------- */
        DELETE
          FROM SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY
         WHERE YYYYMMDD BETWEEN V_R_START_YYYYMMDD AND V_R_END_YYYYMMDD;

        INSERT
          INTO SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY
             ( DIVISION_ID
             , PLANT_ID
             , OPERATION_GROUP
             , FROM_SITE
             , TO_SITE
             , ITEM_ID
             , YYYYMMDD
             , YYYYMM
             , WEEK_NAME
             , RESULT_QTY
             , PLAN_QTY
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
        SELECT /* SPA.DIVISION_ID */
               D.ATTRIBUTE3           AS DIVISION_ID
             , SPA.PLANT_ID
             , SPA.OPERATION_GROUP
             , SPA.FROM_SITE
             , SPA.TO_SITE
             , SPA.ITEM_ID
             , SPA.YYYYMMDD
             , SPA.YYYYMM
             , SPA.WEEK_NAME
             , SUM(SPA.RESULT_QTY)
             , SUM(SPA.PLAN_QTY)
             , V_BATCH_USER            /* CREATED_BY */
             , SYSDATE                 /* CREATION_DATE */
             , V_BATCH_USER            /* LAST_UPDATED_BY */
             , SYSDATE                 /* LAST_UPDATE_DATE */
             , C.ISO_YYYYWW            /* ATTRIBUTE1 */
             , NULL                    /* ATTRIBUTE2 */
             , NULL                    /* ATTRIBUTE3 */
             , NULL                    /* ATTRIBUTE4 */
             , NULL                    /* ATTRIBUTE5 */
             , NULL                    /* ATTRIBUTE6 */
             , NULL                    /* ATTRIBUTE7 */
             , NULL                    /* ATTRIBUTE8 */
             , NULL                    /* ATTRIBUTE9 */
             , NULL                    /* ATTRIBUTE10 */
          FROM (
                SELECT DIVISION_ID
                     , PLANT_ID
                     , OPERATION_GROUP
                     , FROM_SITE
                     , TO_SITE
                     , ITEM_ID
                     , YYYYMMDD
                     , YYYYMM
                     , WEEK_NAME
                     , PLAN_QTY   AS PLAN_QTY
                     , 0          AS RESULT_QTY
                  FROM SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY_C
                 WHERE YYYYMMDD BETWEEN V_R_START_YYYYMMDD AND V_R_END_YYYYMMDD
                   AND VERSION_TYPE = 'PLAN'

                UNION ALL

                SELECT DIVISION_ID
                     , PLANT_ID
                     , OPERATION_GROUP
                     , FROM_SITE
                     , TO_SITE
                     , ITEM_ID
                     , YYYYMMDD
                     , YYYYMM
                     , WEEK_NAME
                     , 0          AS PLAN_QTY
                     , RESULT_QTY AS RESULT_QTY
                  FROM SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY_C
                 WHERE YYYYMMDD BETWEEN V_R_START_YYYYMMDD AND V_R_END_YYYYMMDD
                   AND VERSION_TYPE = 'RESULT'
               ) SPA
             , SCM_MST_DIVISION D
             , SCM_SYS_CALENDAR_M C
         WHERE SPA.DIVISION_ID = D.DIVISION_ID
           AND C.BASIS_YYYYMMDD = SPA.YYYYMMDD
         GROUP BY /* SPA.DIVISION_ID */
                  D.ATTRIBUTE3
                , SPA.PLANT_ID
                , SPA.OPERATION_GROUP
                , SPA.FROM_SITE
                , SPA.TO_SITE
                , SPA.ITEM_ID
                , SPA.YYYYMMDD
                , SPA.YYYYMM
                , SPA.WEEK_NAME
                , C.ISO_YYYYWW;

        /* 계획/실적둘다 0인것은 제외 */
        DELETE
          FROM SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY
         WHERE YYYYMMDD BETWEEN V_R_START_YYYYMMDD AND V_R_END_YYYYMMDD
           AND ( RESULT_QTY = 0 AND PLAN_QTY = 0 );

        /* 소형 집계 제외 ( division_id = 40) (reqeusted by 지준혁-20181219) */
        /* 이후 소형 추가시 해당 내용 주석처리 필요 */
        /* 소형 추가로 주석처리 함(20190527) */
/*
        DELETE
          FROM SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY
         WHERE YYYYMMDD BETWEEN V_R_START_YYYYMMDD AND V_R_END_YYYYMMDD
           AND DIVISION_ID = '40'
        ;
*/

/*
        -- FROM_SITE, TO_SITE가 Packer인 경우 대상 제외(reqeusted by 지준혁-20190110)
        -- TO_SITE가 Packer인 경우 대상 포함 (reqeusted by 지준혁-20190920)
        --[PJ20199555] 공급 대응력 향상을 위한 자재재공 수급 점검 체계 개선(20200316)
        --  ESS Packer 출하 적용으로 Packer제외 로직 삭제
        DELETE FROM SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY
        FROM SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY  SPA
        JOIN  SCM_MST_SITE FS WITH(NOLOCK)
            ON FS.SCM_SITE_ID = SPA.FROM_SITE
           AND FS.DIVISION_ID = SPA.DIVISION_ID
        WHERE  FS.OSP_YN = 'Y'
        AND    SPA.YYYYMMDD BETWEEN @v_r_start_yyyymmdd  AND  @v_r_end_yyyymmdd
        ;
*/
        /* ----------------------------------------------------------- */
        /* 실행 Logic END */
        /* ----------------------------------------------------------- */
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
                           , P_LOG_TYPE     => V_LOG_TYPE
                           , P_LOG_COUNT    => N_LOG_COUNT
                           , P_LOG_MESSAGE  => V_LOG_MESSAGE
                           , P_DESCRIPTION  => V_DESCRIPTION
                           , P_EVENT_DATE   => D_EVENT_DATE
                           , P_USER_ID      => V_BATCH_USER
                            );


    EXCEPTION
        WHEN OTHERS THEN
            IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
                ROLLBACK;
            END IF;

            /* ERROR LOG */
            V_LOG_TYPE := 'ERROR';
            V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);
            V_DESCRIPTION := V_PROGRAM_NAME || ' ERROR_LINE : ' || SUBSTR(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 400);
            D_EVENT_DATE := SYSDATE;
            PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                               , P_LOG_TYPE     => V_LOG_TYPE
                               , P_LOG_COUNT    => N_LOG_COUNT
                               , P_LOG_MESSAGE  => V_LOG_MESSAGE
                               , P_DESCRIPTION  => V_DESCRIPTION
                               , P_EVENT_DATE   => D_EVENT_DATE
                               , P_USER_ID      => V_BATCH_USER
                                );
            /* PRINT @@ERROR */
            RETURN;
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
    D_EVENT_DATE := SYSDATE ;
    PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                       , P_LOG_TYPE     => V_LOG_TYPE
                       , P_LOG_COUNT    => N_LOG_COUNT
                       , P_LOG_MESSAGE  => V_LOG_MESSAGE
                       , P_DESCRIPTION  => V_DESCRIPTION
                       , P_EVENT_DATE   => D_EVENT_DATE
                       , P_USER_ID      => V_BATCH_USER
                        );

    RETURN;

END;
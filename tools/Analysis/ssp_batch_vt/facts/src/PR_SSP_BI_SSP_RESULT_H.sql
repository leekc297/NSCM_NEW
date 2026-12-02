PROCEDURE         PR_SSP_BI_SSP_RESULT_H
/*
 * Program ID   : PR_SSP_BI_SSP_RESULT_H
 * Description  : 출하 계획/실적 비교 분석
 * Execute      : EXEC PR_SSP_BI_SSP_RESULT_H
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2022.07.01   SSP Pjt.       Create.
 * 2022.08.09   SSP Pjt.       1 구간 데이터 보관주기 plan_week 기준 -52주부터
 * 2024.01.11   jilee          81_% 사업부 반영
 * 2024.10.01   KHJ            NERP_SSP
 * 2026.07.06   ZIONEX         [PJ202650304] NextSCM Migration
 * 2026.11.05   ZIONEX         [PJ202650304] MSSQL -> Oracle 대조 조정 : 2구간 삭제 일자 비교 형식 일치(YYYY-MM-DD)
 */
AS


    /* LOG 용 변수 설정 */
    V_BATCH_USER              VARCHAR2(150 CHAR) := 'ssp_batch';
    V_PROGRAM_NAME            VARCHAR2(150 CHAR) := 'PR_SSP_BI_SSP_RESULT_H';
    V_LOG_TYPE                VARCHAR2(30 CHAR); /* START/END/ERROR/... */
    N_LOG_COUNT               INTEGER := 0;
    V_LOG_MESSAGE             VARCHAR2(1000 CHAR);
    V_DESCRIPTION             VARCHAR2(500 CHAR); /* ▶ 상세설명 */
    V_TABLE_ID                VARCHAR2(150 CHAR) := 'SCP_BI_SSP_RESULT_H'; /* ▶ 테이블 필수 */
    D_EVENT_DATE              DATE;

    /* 임시 실행시간 확인용 */
    V_START_TIME              DATE;
    V_EXEC_TIME               VARCHAR2(10 CHAR);

    V_BASIS_YYYYMMDD          VARCHAR2(8 CHAR);

    V_PLAN_WEEK               VARCHAR2(50 CHAR);
    V_PLAN_START_YYYYMMDD     VARCHAR2(50 CHAR);
    V_FROM_YYYYMMDD           VARCHAR2(50 CHAR);
    V_TO_YYYYMMDD             VARCHAR2(50 CHAR);
    V_MID_YYYYMMDD            VARCHAR2(50 CHAR);
    V_PLAN_WEEK_53            VARCHAR2(50 CHAR);

    /* NERP 매핑코드 */
    V_G388                    VARCHAR2(20 CHAR);
BEGIN

    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' SCP_BI_SSP_RESULT_H INSERT LOGIC';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                        ,P_LOG_TYPE     => V_LOG_TYPE
                        ,P_LOG_COUNT    => N_LOG_COUNT
                        ,P_LOG_MESSAGE  => V_LOG_MESSAGE
                        ,P_DESCRIPTION  => V_DESCRIPTION
                        ,P_EVENT_DATE   => D_EVENT_DATE
                        ,P_USER_ID      => V_BATCH_USER
                        );

    /* 임시 실행시간 확인용 (As-Is DECLARE @v_start_time / @v_exec_time 위치 유지) */
    V_START_TIME := SYSDATE;
    V_EXEC_TIME  := ''; /* '[00:00]'; */

    V_BASIS_YYYYMMDD := '';

    /* NERP 매핑코드 */
    V_G388 := FN_GET_LOOKUP_VALUE('PR_SSP_BI_SSP_RESULT_H', 'G388');

    V_BASIS_YYYYMMDD := TO_CHAR(SYSDATE, 'YYYYMMDD');

    DBMS_OUTPUT.PUT_LINE('-------------Start : ' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS".000"'));


    BEGIN
        /* ----------------------------------------------------------------------------------------------------------- */
        /* 0. 백업 및 삭제 */
        /* 과거 52주차 Plan week 및 실적 적재(202201부터 적재 개시) */
        /* 즉 202302이후는 202201부터 차례로 데이터 삭제됨 */
        /* ----------------------------------------------------------------------------------------------------------- */
        /* As-Is SELECT @v = col (0건이면 직전값 유지) -> MAX() 집계로 항상 1행(NO_DATA_FOUND 회피) */
        SELECT MAX(ISO_YYYYWW)
          INTO V_PLAN_WEEK_53
          FROM SCM_SYS_CALENDAR_M
         WHERE BASIS_YYYYMMDD = TO_CHAR(SYSDATE - (53 * 7), 'YYYYMMDD')
         ;

        INSERT INTO SCP_BI_SSP_RESULT_H_COM
                   (DIVISION_ID
                   ,COMPANY_ID
                   ,TYPE
                   ,ERP_SO_NO
                   ,CONFIRM_ID
                   ,ITEM_ID
                   ,NICK_NAME
                   ,FROM_SITE
                   ,TO_SITE
                   ,END_CUSTOMER
                   ,YYYYMMDD
                   ,TARGET_WEEK
                   ,TARGET_MONTH
                   ,KPI_MONTH
                   ,TARGET_ST_DATE
                   ,PARTIAL_START_DATE
                   ,ORIGIN_QTY
                   ,TRANSPORT_MODE
                   ,INCOTERMS
                   ,ETD_DATE
                   ,ETA_DATE
                   ,SHIP_TYPE
                   ,BOD_ID
                   ,ROUTE_ID
                   ,PLAN_WEEK
                   ,PLAN_ST_DATE
                   ,MODEL
                   ,GROUP_CODE
                   ,ELECTRODE_TYPE
                   ,CONVERT_QTY_CELL
                   ,QTY
                   ,OPERATION_GROUP
                   ,OUTSOURCING_FROM_SITE
                   ,OUTSOURCING_TO_SITE
                   ,LOGISTIC_PLANT
                   ,FROM_COUNTRY
                   ,FROM_CITY
                   ,TRANSPORT_MODE_B
                   ,D_COUNTRY
                   ,D_PORT_CODE
                   ,D_PORT_NAME
                   ,A_COUNTRY
                   ,A_PORT_CODE
                   ,A_PORT_NAME
                   ,TO_COUNTRY
                   ,TO_CITY
                   ,ENERGY_KWH
                   ,EXTRA_SPEC
                   ,ITEM_CLASS_NAME
                   ,ITEM_TYPE
                   ,ATTRIBUTE1
                   ,ATTRIBUTE2
                   ,ATTRIBUTE3
                   ,ATTRIBUTE4
                   ,ATTRIBUTE5
                   ,ATTRIBUTE6
                   ,ATTRIBUTE7
                   ,ATTRIBUTE8
                   ,ATTRIBUTE9
                   ,ATTRIBUTE10
                   ,CREATED_BY
                   ,CREATION_DATE
                   ,LAST_UPDATED_BY
                   ,LAST_UPDATE_DATE)
             SELECT DIVISION_ID
                   ,COMPANY_ID
                   ,TYPE
                   ,ERP_SO_NO
                   ,CONFIRM_ID
                   ,ITEM_ID
                   ,NICK_NAME
                   ,FROM_SITE
                   ,TO_SITE
                   ,END_CUSTOMER
                   ,YYYYMMDD
                   ,TARGET_WEEK
                   ,TARGET_MONTH
                   ,KPI_MONTH
                   ,TARGET_ST_DATE
                   ,PARTIAL_START_DATE
                   ,ORIGIN_QTY
                   ,TRANSPORT_MODE
                   ,INCOTERMS
                   ,ETD_DATE
                   ,ETA_DATE
                   ,SHIP_TYPE
                   ,BOD_ID
                   ,ROUTE_ID
                   ,PLAN_WEEK
                   ,PLAN_ST_DATE
                   ,MODEL
                   ,GROUP_CODE
                   ,ELECTRODE_TYPE
                   ,CONVERT_QTY_CELL
                   ,QTY
                   ,OPERATION_GROUP
                   ,OUTSOURCING_FROM_SITE
                   ,OUTSOURCING_TO_SITE
                   ,LOGISTIC_PLANT
                   ,FROM_COUNTRY
                   ,FROM_CITY
                   ,TRANSPORT_MODE_B
                   ,D_COUNTRY
                   ,D_PORT_CODE
                   ,D_PORT_NAME
                   ,A_COUNTRY
                   ,A_PORT_CODE
                   ,A_PORT_NAME
                   ,TO_COUNTRY
                   ,TO_CITY
                   ,ENERGY_KWH
                   ,EXTRA_SPEC
                   ,ITEM_CLASS_NAME
                   ,ITEM_TYPE
                   ,ATTRIBUTE1
                   ,ATTRIBUTE2
                   ,ATTRIBUTE3
                   ,ATTRIBUTE4
                   ,ATTRIBUTE5
                   ,ATTRIBUTE6
                   ,ATTRIBUTE7
                   ,ATTRIBUTE8
                   ,ATTRIBUTE9
                   ,ATTRIBUTE10
                   ,CREATED_BY
                   ,CREATION_DATE
                   ,LAST_UPDATED_BY
                   ,LAST_UPDATE_DATE
               FROM SCP_BI_SSP_RESULT_H /* As-Is with(nolock) */
              WHERE PLAN_WEEK = V_PLAN_WEEK_53
              ;


        DELETE FROM SCP_BI_SSP_RESULT_H
        WHERE PLAN_WEEK = V_PLAN_WEEK_53
        ;

        /* ----------------------------------------------------------------------------------------------------------- */
        /* 1. 구간 */


        /* ----------------------------------------------------------------------------------------------------------- */

        /* As-Is SELECT @v1=, @v2=, ... (0건이면 직전값 유지) -> MAX() 집계로 항상 1행 */
        SELECT MAX(C.ISO_YYYYWW) /* PLAN_WEEK */
             , MAX((SELECT MIN(BASIS_START_DATE) FROM SCM_SYS_CALENDAR_M WHERE ISO_YYYYWW = C.ISO_YYYYWW)) /* PLAN_START_YYYYMMDD */
             , MAX(TO_CHAR(TO_DATE(C.BASIS_START_DATE, 'YYYYMMDD') - 56 , 'YYYYMMDD')) /* FROM_YYYYMMDD */
             , MAX(TO_CHAR(TO_DATE(C.BASIS_START_DATE, 'YYYYMMDD') + 365, 'YYYYMMDD')) /* TO_YYYYMMDD */
          INTO V_PLAN_WEEK
             , V_PLAN_START_YYYYMMDD
             , V_FROM_YYYYMMDD
             , V_TO_YYYYMMDD
          FROM SCM_SYS_CALENDAR_M C /* As-Is with(nolock) */
         WHERE C.BASIS_YYYYMMDD = V_BASIS_YYYYMMDD
         ;

        DELETE FROM SCP_BI_SSP_RESULT_H
         WHERE PLAN_WEEK = V_PLAN_WEEK
        ;

        DBMS_OUTPUT.PUT_LINE('-------------Step 1 Deleted : ' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS".000"'));

        INSERT INTO SCP_BI_SSP_RESULT_H
                    (DIVISION_ID
                    ,COMPANY_ID
                    ,TYPE
                    ,ERP_SO_NO
                    ,CONFIRM_ID
                    ,ITEM_ID
                    ,NICK_NAME
                    ,FROM_SITE
                    ,TO_SITE
                    ,END_CUSTOMER
                    ,YYYYMMDD
                    ,TARGET_WEEK
                    ,TARGET_MONTH
                    ,KPI_MONTH
                    ,TARGET_ST_DATE
                    ,PARTIAL_START_DATE
                    ,ORIGIN_QTY
                    ,TRANSPORT_MODE
                    ,INCOTERMS
                    ,ETD_DATE
                    ,ETA_DATE
                    ,SHIP_TYPE
                    ,BOD_ID
                    ,ROUTE_ID
                    ,PLAN_WEEK
                    ,PLAN_ST_DATE
                    ,MODEL
                    ,GROUP_CODE
                    ,ELECTRODE_TYPE
                    ,CONVERT_QTY_CELL
                    ,QTY
                    ,OPERATION_GROUP
                    ,OUTSOURCING_FROM_SITE
                    ,OUTSOURCING_TO_SITE
                    ,LOGISTIC_PLANT
                    ,FROM_COUNTRY
                    ,FROM_CITY
                    ,TRANSPORT_MODE_B
                    ,D_COUNTRY
                    ,D_PORT_CODE
                    ,D_PORT_NAME
                    ,A_COUNTRY
                    ,A_PORT_CODE
                    ,A_PORT_NAME
                    ,TO_COUNTRY
                    ,TO_CITY
                    ,ENERGY_KWH
                    ,EXTRA_SPEC
                    ,ITEM_CLASS_NAME
                    ,ITEM_TYPE
                    ,CREATED_BY
                    ,CREATION_DATE
                    ,LAST_UPDATED_BY
                    ,LAST_UPDATE_DATE)
        WITH PLAN_INFO AS
        (
            SELECT  V_PLAN_WEEK AS PLAN_WEEK
                  , V_PLAN_START_YYYYMMDD   AS PLAN_START_YYYYMMDD
              FROM  DUAL
        )
      , PLAN_DAY_INFO AS
        (
            SELECT  V_FROM_YYYYMMDD AS BF_DATE, /* 당주 포함 과거 7주 */
                    V_TO_YYYYMMDD AS AT_DATE /* 당주 포함 미래 1년 */
              FROM  DUAL
        )
      , PLAN_INFO_DET AS
        (
            SELECT  A.*, DATE_FULL_NAME AS PLAN_ST_DATE
            FROM    PLAN_INFO A, SCM_SYS_CALENDAR_M B
            WHERE   1=1
            AND     A.PLAN_START_YYYYMMDD = B.BASIS_YYYYMMDD
        )
      , PLAN_DATE_INFO AS
        (
            SELECT  C.PLAN_ST_DATE, A.MONTH_NAME, A.ISO_YYYYWW, A.MONTH_NAME || '-' || SUBSTR(A.BASIS_START_DATE, 7, 2) AS PARTIAL_START_DATE, B.BASIS_DATE AS TARGET_ST_DATE, D.KPI_MONTH || '-01' AS KPI_MONTH
            FROM    SCM_SYS_CALENDAR_M A
                    LEFT OUTER JOIN (
                                    SELECT  ISO_YYYYWW, TO_CHAR(BASIS_DATE, 'YYYY-MM-DD') AS BASIS_DATE
                                    FROM    SCM_SYS_CALENDAR_M /* As-Is with(nolock) */
                                    WHERE   1=1
                                    AND     DAYOFWEEK = 'MON'
                                    ) B ON A.ISO_YYYYWW = B.ISO_YYYYWW
                    LEFT OUTER JOIN (
                                    SELECT  ISO_YYYYWW, CASE WHEN CALENDAR_YYYY IS NULL OR CALENDAR_MONTH IS NULL THEN NULL
                                                             ELSE CALENDAR_YYYY || '-' || CALENDAR_MONTH END AS KPI_MONTH
                                    FROM    SCM_SYS_CALENDAR_M /* As-Is with(nolock) */
                                    WHERE   1=1
                                    AND     DAYOFWEEK = 'THU'
                                    ) D ON A.ISO_YYYYWW = D.ISO_YYYYWW
                    , PLAN_INFO_DET C
            WHERE   1=1
            AND     A.END_FLAG = 'Y'
        )
      , PLAN_SEQ_INFO AS
        (
            SELECT  DISTINCT
                    DIVISION_ID, /* DIVISION_ID */
                    PLAN_TYPE, /* PLAN_TYPE */
                    MAX(SEQ) AS SEQ /* 버전 별 최종 SEQ */
            FROM    SCP_ANL_SHIPMENT_PLAN_FG A, PLAN_INFO B /* As-Is with(nolock) */
            WHERE   1=1
            AND     A.PLAN_START_YYYYMMDD = B.PLAN_START_YYYYMMDD
            AND     (DIVISION_ID IN ('81','82','40','EE') OR DIVISION_ID LIKE '81_%')
            AND     PLAN_TYPE = 'FN'
            GROUP   BY DIVISION_ID, PLAN_TYPE
        )
      , LT AS
        (
            /* SELECT   BOD_ID, A.ROUTE_ID, TRANSPORT_MODE, (LT_DEPARTURE_INLAND + LT_WAIT_SHIPPING + LT_VOYAGE + LT_LAY_OFF_CLEARANCE + LT_ARRIVAL_INLAND) AS LT */
            SELECT  BOD_ID, A.ROUTE_ID, (LT_DEPARTURE_INLAND + LT_WAIT_SHIPPING + LT_VOYAGE + LT_LAY_OFF_CLEARANCE + LT_ARRIVAL_INLAND) AS LT
                  , B.FROM_COUNTRY, B.FROM_CITY, B.TRANSPORT_MODE, B.D_COUNTRY, B.D_PORT_CODE, B.D_PORT_NAME, B.A_COUNTRY, B.A_PORT_CODE, B.A_PORT_NAME, B.TO_COUNTRY, B.TO_CITY
            FROM    SCP_MST_BOD A, SCP_MST_DISTRIBUTION_ROUTE B /* As-Is with(nolock) */
            WHERE   1=1
            AND     A.ROUTE_ID = B.ROUTE_ID
        ),
        /* ■ 마스터 데이터 집계 시작 */
        MODEL_TYPE AS
        (
            /* 자동차 MODEL_TYPE LIST */
            SELECT  C.*
                  , CASE WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND INSTR(C.ITEM_CLASS_NAME, 'Cell') > 0) THEN 'Cell'
                            WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND INSTR(C.ITEM_CLASS_NAME, 'Module') > 0) THEN 'Module'
                            WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND  INSTR(C.ITEM_CLASS_NAME, 'Pack'  ) > 0) THEN 'Pack'
                    ELSE C.FORECAST_INFO_BIZ_TYPE END AS MODEL_TYPE
                  , CASE WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND INSTR(C.ITEM_CLASS_NAME, 'Cell') > 0) THEN 'Cell'
                            WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND INSTR(C.ITEM_CLASS_NAME, 'Module') > 0) THEN 'Module'
                            WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND  INSTR(C.ITEM_CLASS_NAME, 'Pack'  ) > 0) THEN 'Pack'
                    ELSE C.FORECAST_INFO_BIZ_TYPE END AS ORI_MODEL_TYPE
            FROM    DM_MST_ITEM_SINGLE_V C
            WHERE   1=1
            AND     (DIVISION_ID = '81' OR DIVISION_ID LIKE '81_%')
            /* AND      ITEM_TYPE = 'P' */
            AND     ACTIVE_FLAG = 'Y'
            AND     SUBSTR(ITEM_ID, 1, 2) IN ('AC','AM','AP') /* 자동차 완제품 기준 */
            UNION ALL
            /* ESS MODEL_TYPE LIST */
            SELECT  C.*
                  , CASE WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND INSTR(C.ITEM_CLASS_NAME, 'Cell') > 0) THEN 'Cell'
                                WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND INSTR(C.ITEM_CLASS_NAME, 'Module') > 0) THEN 'Module'
                                WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND  INSTR(C.ITEM_CLASS_NAME, 'House'  ) > 0) THEN 'Pack'
                                WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND  INSTR(C.ITEM_CLASS_NAME, 'Rack'  ) > 0) THEN 'Pack'
                        ELSE C.FORECAST_INFO_BIZ_TYPE END AS MODEL_TYPE
                  , CASE WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND INSTR(C.ITEM_CLASS_NAME, 'Cell') > 0) THEN 'CELL'
                                WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND INSTR(C.ITEM_CLASS_NAME, 'Module') > 0) THEN 'Module'
                                WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND  INSTR(C.ITEM_CLASS_NAME, 'House'  ) > 0) THEN 'House'
                                WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND  INSTR(C.ITEM_CLASS_NAME, 'Rack'  ) > 0) THEN 'Rack'
                        ELSE C.FORECAST_INFO_BIZ_TYPE END AS ORI_MODEL_TYPE
            FROM    DM_MST_ITEM_SINGLE_V C
            WHERE   1=1
            AND     DIVISION_ID = '82'
            /* AND      ITEM_TYPE = 'P' */
            AND     ACTIVE_FLAG = 'Y'
            AND     SUBSTR(ITEM_ID, 1, 1) IN ('E','M','A') /* ESS 완제품 기준 */
            UNION ALL
            /* 소형 MODEL_TYPE LIST */
            SELECT  C.*
                  , CASE WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND INSTR(C.ITEM_CLASS_NAME, 'Cell') > 0) THEN 'Cell'
                            WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND INSTR(C.ITEM_CLASS_NAME, 'Module') > 0) THEN 'Module'
                            WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND  INSTR(C.ITEM_CLASS_NAME, 'Pack'  ) > 0) THEN 'Pack'
                    ELSE C.FORECAST_INFO_BIZ_TYPE END AS MODEL_TYPE
                  , CASE WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND INSTR(C.ITEM_CLASS_NAME, 'Cell') > 0) THEN 'Cell'
                            WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND INSTR(C.ITEM_CLASS_NAME, 'Module') > 0) THEN 'Module'
                            WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND  INSTR(C.ITEM_CLASS_NAME, 'Pack'  ) > 0) THEN 'Pack'
                    ELSE C.FORECAST_INFO_BIZ_TYPE END AS ORI_MODEL_TYPE
            FROM    DM_MST_ITEM_SINGLE_V C
            WHERE   1=1
            AND     DIVISION_ID = '40'
            /* AND      ITEM_TYPE = 'P' */
            AND     ACTIVE_FLAG = 'Y'
            AND     SUBSTR(ITEM_ID, 1, 1) IN ('M','E','A') /* 소형 완제품 기준 */
        )
      , MODEL_BOM AS
        (
            SELECT  DIVISION_ID, MODEL_ID, OPERATION_GROUP_ID, ROUND(AVG(ACCUMULATED_CHILD_QTY),1) AS ACCUMULATED_CHILD_QTY
            FROM    SCM_MST_MODEL_FINAL_ITEM_BOM_V A, /* As-Is WITH (NOLOCK) */
                    (
                    SELECT  DISTINCT ITEM_ID
                    FROM    SCP_MST_FINAL_ITEM /* As-Is with(nolock) */
                    WHERE   1=1
                    AND     OPERATION_GROUP = 'A'
                    ) B
            WHERE   1=1
            AND     A.OPERATION_GROUP_ID = 'A'
            AND     A.CHILD_ITEM_ID = B.ITEM_ID
            GROUP   BY DIVISION_ID, MODEL_ID, OPERATION_GROUP_ID
        )
      , SCP_MST_FINAL_ITEM_VIEW AS
        (
            SELECT  A.*, B.SEGMENT2
            FROM    SCP_MST_FINAL_ITEM A
                    LEFT OUTER JOIN SCM_ADM_LOOKUP_MASTER_DETAIL B /* As-Is with(nolock) */
                    ON A.CELL_TYPE_GROUP_CODE = B.SEGMENT1 AND B.LOOKUP_TYPE = 'CELL_TYPE_GROUP_CODE' AND B.VALID_YN = 'Y'
            WHERE   1=1
        )
      , END_CUSTOMER AS
        (
            /* 고객사 Logic : 1) SITE, PROJECT 둘다 매핑되는 고객사 셋팅 2) 1에서 NULL 나오는 CASE는 SITE만 있으면 매핑 3) 그래도 매핑 안되는 case는 'NULL_Site' 정보 제공 */
            SELECT  DISTINCT
                    A.DIVISION_ID
                  , A.PROJECT_CODE
                  , A.SCM_SITE_ID
                  , A.ITEM_ID
                  , A.CELL_PER_CAR
                  , A.CELL_PER_MODULE,
                    /* 40에서 APPLICATION으로 CATEGORY 구분함(EX> 노트북 등..) */
                    A.CUST_GROUP
                  , A.CUST_GROUP_DTL
                  , A.APPLICATION
                  , A.CELL_MODEL
                  , A.PRODUCT_GROUP
                  , CASE WHEN A.DIVISION_ID = '40' THEN D.DEPT_NAME_KO
                            ELSE C.DEPT_NAME_KO END AS DEPT_NAME_KO
                  , A.VMI_YN,
                    /* 40은 PROJECT_CODE가 END_CUSTOMER임. */
                    CASE WHEN A.DIVISION_ID = '40' THEN A.PROJECT_CODE
                            ELSE (CASE WHEN A.END_CUSTOMER IS NULL THEN B.END_CUSTOMER ELSE A.END_CUSTOMER END) END AS END_CUSTOMER
                    /* -CASE WHEN A.END_CUSTOMER IS NULL THEN B.END_CUSTOMER ELSE A.END_CUSTOMER END AS END_CUSTOMER */
            FROM    (
                    SELECT  DISTINCT A.DIVISION_ID
                          , A.PROJECT_CODE
                          , A.SCM_SITE_ID
                          , A.ITEM_ID
                          , B.END_CUSTOMER
                          , A.CELL_PER_CAR
                          , A.CELL_PER_MODULE
                          , A.CUST_GROUP
                          , A.CUST_GROUP_DTL
                          , A.APPLICATION
                          , A.ATTRIBUTE5 AS CELL_MODEL
                          , A.REPORT_GROUP3 AS PRODUCT_GROUP
                          , B.VMI_YN,
                            /* 81, 82의 경우 DEPT_ID는 PROJECT 정보를(SCM_MST_SITE에서) 참조하나, 40인 경우에는 OWNER의 부서정보를 참조함(공용화모델 CASE로 중복 발생 때문) */
--                          B.DEPT_ID AS DEPT_ID, /* 81, 82 */    --  2026.10.21 AJS 사이트 부서 칸 삭제 → 아이템 원장 부서
                            A.DEPT_ID AS DEPT_ID, /* 81, 82 */    --  2026.10.21 AJS 사이트 부서 칸 삭제 → 아이템 원장 부서
                        (   SELECT SU.DEPT_ID
                            FROM SCM_MST_SSO_USER_INFO SU /* As-Is WITH (NOLOCK) */
                            WHERE SU.USER_ID = FN_SCM_SPLIT(A.OWNER, 1, ',') ) DEPT_ID_SMALL /* 40 */
                            /* As-Is : (SELECT top 1 token FROM [dbo].[String_Split](A.owner, ',')) -> 첫 토큰 = FN_SCM_SPLIT(x,1,',') */
                    FROM    SCM_MST_SITE_ITEM A, SCM_MST_SITE B /* As-Is with(nolock) */
                    WHERE   1=1
                    AND     A.DIVISION_ID = B.DIVISION_ID
                    AND     A.SCM_SITE_ID = B.SCM_SITE_ID
                    /* 주석 처리한 이유 : 과거 계획/실적을 조회할 수 있으므로... */
                    /* AND      A.VALID_YN = 'Y' */
                    /* AND      B.VALID_YN = 'Y' */
                    ) A
                    LEFT OUTER JOIN SCM_MST_SSO_DEPT_INFO C ON A.DEPT_ID = C.DEPT_ID /* As-Is with(nolock) */
                    LEFT OUTER JOIN SCM_MST_SSO_DEPT_INFO D ON A.DEPT_ID_SMALL = D.DEPT_ID /* As-Is with(nolock) */
                    , SCM_MST_SITE B
            WHERE   1=1
            AND     A.SCM_SITE_ID = B.SCM_SITE_ID
            AND     A.DIVISION_ID = B.DIVISION_ID
            /* AND      B.VALID_YN = 'Y' */
        )
      , END_CUSTOMER_2 AS
        (
            SELECT  DISTINCT DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, END_CUSTOMER
            FROM    END_CUSTOMER /* As-Is with(nolock) */
            WHERE   1=1
            AND     (DIVISION_ID IN ('40','81','82') OR DIVISION_ID LIKE '81_%')
        )
      , GROUP_CODE AS
        (
            SELECT  DISTINCT DIVISION_ID, ITEM_ID, DOE, MAX(SCP_EXTRA_SPEC) AS EXTRA_SPEC
            FROM    SCM_MST_ITEM_SN /* As-Is with(nolock) */
            WHERE   1=1
            AND     ITEM_TYPE = 'P'
            GROUP   BY DIVISION_ID, ITEM_ID, DOE
        )
      , ELEC_CONVERT_QTY_CELL AS
        (
        SELECT  DISTINCT A.DIVISION_ID, A.ITEM_ID, A.OPERATION_GROUP, A.CELL_ITEM_ID
              , CASE WHEN A.DIVISION_ID NOT IN ('40') THEN 'Pouch' ELSE B.SEGMENT2 END AS ELECTRODE_TYPE, A.CONVERT_QTY_CELL
        FROM    SCP_MST_FINAL_ITEM A /* As-Is with(nolock) */
                LEFT OUTER JOIN
                (
                SELECT  DISTINCT DIVISION_ID, ITEM_ID, B.SEGMENT2
                FROM    SCP_MST_FINAL_ITEM A /* As-Is with(nolock) */
                        LEFT OUTER JOIN SCM_ADM_LOOKUP_MASTER_DETAIL B /* As-Is with(nolock) */
                        ON A.CELL_TYPE_GROUP_CODE = B.SEGMENT1 AND B.LOOKUP_TYPE = 'CELL_TYPE_GROUP_CODE' AND B.VALID_YN = 'Y'
                WHERE   1=1
                AND     OPERATION_GROUP <> 'E'
                ) B ON A.DIVISION_ID = B.DIVISION_ID AND A.CELL_ITEM_ID = B.ITEM_ID
        WHERE   1=1
        AND     OPERATION_GROUP = 'E'
        ),
        /* SCP SHIPMENT PLAN 시작 */
        SCP_RESULT AS
        (
            SELECT  DISTINCT A.*
                  , C.ISO_YYYYWW, C.MONTH_NAME || '-01' AS BASIS_YYYYMM, D.COMPANY_ID, TRANSPORT_MODE, D.SITE_DESCRIPTION, E.ROUTE_ID
                  , CASE WHEN (A.DIVISION_ID = '81' OR A.DIVISION_ID LIKE '81_%') THEN F.END_CUSTOMER
                            WHEN A.DIVISION_ID = '40' THEN A.PROJECT_CODE
                            WHEN A.DIVISION_ID = '82' THEN F.END_CUSTOMER
                    ELSE NULL END AS END_CUSTOMER
            FROM    SCP_ANL_SHIPMENT_PLAN_FG A /* As-Is with(nolock) */
                    LEFT OUTER JOIN END_CUSTOMER_2 F ON A.TO_SITE = F.SCM_SITE_ID AND A.DIVISION_ID = F.DIVISION_ID /* As-Is with(nolock) */
                    , PLAN_INFO B, SCM_SYS_CALENDAR_M C, SCM_MST_SITE D, LT E, PLAN_SEQ_INFO G, PLAN_DAY_INFO H /* As-Is with(nolock) */
            WHERE   1=1
            AND     (A.DIVISION_ID IN ('40','81','82') OR A.DIVISION_ID LIKE '81_%')
            AND     A.PLAN_START_YYYYMMDD = B.PLAN_START_YYYYMMDD
            AND     A.PLAN_TYPE = 'FN'
            AND     A.MEASURE = 'SHIP_PLAN_AMEND'
            AND     A.YYYYMMDD = C.BASIS_YYYYMMDD
            AND     A.QTY <> 0
            AND     A.YYYYMMDD BETWEEN H.BF_DATE AND H.AT_DATE
            AND     A.FROM_SITE = D.SCM_SITE_ID
            AND     A.BOD_ID = E.BOD_ID
            AND     A.DIVISION_ID = G.DIVISION_ID
            AND     A.PLAN_TYPE = G.PLAN_TYPE
            AND     A.SEQ = G.SEQ
        )
      , SCP_RESULT_SEMI AS
        (
            SELECT  DISTINCT A.*, C.ISO_YYYYWW, C.MONTH_NAME || '-01' AS BASIS_YYYYMM, D.COMPANY_ID, TRANSPORT_MODE, D.SITE_DESCRIPTION, D.COMPANY_ID AS FROM_SITE_COMPANY, H.COMPANY_ID AS TO_SITE_COMPANY, H.SITE_DESCRIPTION AS TO_SITE_DESCRIPTION, E.ROUTE_ID
                  , CASE WHEN (A.DIVISION_ID = '81' OR A.DIVISION_ID LIKE '81_%') THEN F.END_CUSTOMER
                            WHEN A.DIVISION_ID = '40' THEN ''
                            WHEN A.DIVISION_ID = '82' THEN F.END_CUSTOMER
                    ELSE NULL END AS END_CUSTOMER,
                    /* 같은 Plant 이동은 제외 (1. 동일 Plant, 2. ESMI → HZP, 3. 자사 → 외주) */
                    CASE WHEN D.COMPANY_ID <> H.COMPANY_ID THEN 'Y'
/* ELSE (CASE WHEN (H.OSP_YN = 'Y' OR H.PLANT_ID = 'G388') THEN 'Y' ELSE 'N' END) END AS FLAG */
                            ELSE (CASE WHEN (H.OSP_YN = 'Y' OR H.PLANT_ID = V_G388) THEN 'Y' ELSE 'N' END) END AS FLAG
            FROM    HIST_SCP_ANL_SHIPMENT_PLAN_SEMI A /* As-Is with(nolock) */
                    LEFT OUTER JOIN END_CUSTOMER_2 F ON A.TO_SITE = F.SCM_SITE_ID AND A.DIVISION_ID = F.DIVISION_ID /* As-Is with(nolock) */
                    , PLAN_INFO B, SCM_SYS_CALENDAR_M C, SCM_MST_SITE D, LT E, PLAN_SEQ_INFO G, SCM_MST_SITE H, PLAN_DAY_INFO I /* As-Is with(nolock) */
            WHERE   1=1
            AND     (A.DIVISION_ID IN ('40','81','82','EE') OR A.DIVISION_ID LIKE '81_%')
            AND     A.PLAN_START_YYYYMMDD = B.PLAN_START_YYYYMMDD
            AND     A.PLAN_TYPE = 'FN'
            AND     A.MEASURE = 'SHIP_PLAN_AMEND'
            AND     A.YYYYMMDD = C.BASIS_YYYYMMDD
            AND     A.QTY <> 0
            AND     A.YYYYMMDD BETWEEN I.BF_DATE AND I.AT_DATE
            AND     A.FROM_SITE = D.SCM_SITE_ID
            AND     A.BOD_ID = E.BOD_ID
            /* SEMI의 SEQ나 PLAN의 SEQ나 PLAN별 집계횟수는 동일함. */
            AND     A.DIVISION_ID = G.DIVISION_ID
            AND     A.PLAN_TYPE = G.PLAN_TYPE
            AND     A.SEQ = G.SEQ
            AND     A.TO_SITE = H.SCM_SITE_ID
        )
      , SCP_FINAL_SEMI AS
        (
            SELECT  DIVISION_ID
                  , COMPANY_ID
                  , 'SCP_Plan' AS TYPE
                  , '' AS ERP_SO_NO
                  , '' AS CONFIRM_ID
                  , ITEM_ID
                  , '' AS NICK_NAME
                  , SITE_DESCRIPTION AS FROM_SITE
                  , TO_SITE
                  , END_CUSTOMER
                  , QTY,
                    TO_CHAR(TO_DATE(YYYYMMDD, 'YYYYMMDD'), 'YYYY-MM-DD') AS YYYYMMDD, /* As-Is CONVERT(varchar(10), CONVERT(date, CONVERT(varchar(8), YYYYMMDD))) */
                    TRANSPORT_MODE
                  , INCOTERMS
                  , '' AS ETD_DATE
                  , '' AS ETA_DATE
                  , '' AS SHIP_TYPE
                  , A.ISO_YYYYWW AS TARGET_WEEK
                  , A.BASIS_YYYYMM AS TARGET_MONTH
                  , A.BOD_ID
                  , A.ROUTE_ID
            FROM    SCP_RESULT A
            WHERE   1=1
            UNION ALL
            SELECT  CASE WHEN DIVISION_ID = 'EE' THEN ORIGIN_FROM_DIVISION_ID ELSE DIVISION_ID END AS DIVISION_ID
                  , COMPANY_ID
                  , 'SCP_Plan' AS TYPE
                  , '' AS ERP_SO_NO
                  , '' AS CONFIRM_ID
                  , ITEM_ID
                  , '' AS NICK_NAME
                  , SITE_DESCRIPTION AS FROM_SITE
                  , TO_SITE_DESCRIPTION AS TO_SITE
                  , 'In-House' AS END_CUSTOMER
                  , QTY,
                    TO_CHAR(TO_DATE(YYYYMMDD, 'YYYYMMDD'), 'YYYY-MM-DD') AS YYYYMMDD, /* As-Is CONVERT(varchar(10), CONVERT(date, CONVERT(varchar(8), YYYYMMDD))) */
                    TRANSPORT_MODE
                  , 'In-House' AS INCOTERMS
                  , '' AS ETD_DATE
                  , '' AS ETA_DATE
                  , CASE WHEN SUBSTR(FROM_SITE, 1, 4) = SUBSTR(TO_SITE, 1, 4) THEN 'PLANT' ELSE '' END AS SHIP_TYPE
                  , A.ISO_YYYYWW AS TARGET_WEEK
                  , A.BASIS_YYYYMM AS TARGET_MONTH
                  , A.BOD_ID
                  , A.ROUTE_ID
            FROM    SCP_RESULT_SEMI A
            WHERE   1=1
            AND     FLAG = 'Y'
        )
      , SCP_FINAL AS
        (
        SELECT  DIVISION_ID
              , COMPANY_ID
              , TYPE
              , ERP_SO_NO
              , CONFIRM_ID
              , ITEM_ID
              , NICK_NAME
              , FROM_SITE
              , TO_SITE
              , END_CUSTOMER
              , TARGET_WEEK
              , TARGET_MONTH
              , YYYYMMDD,
                /* SUM(QTY) AS QTY, */
                QTY
              , TRANSPORT_MODE
              , INCOTERMS
              , ETD_DATE
              , ETA_DATE
              , SHIP_TYPE
              , BOD_ID
              , ROUTE_ID
        FROM    SCP_FINAL_SEMI
        ),
        /* -- SSP + 출하실적 시작 */
        RESULT_ERP_C_EXIST AS
        (
            /* ERP 출하실적에서 CONFIRM_ID 존재, SSP_TYPE 대상 */
            SELECT  E.DIVISION_ID             AS DIVISION_ID
            ,       E.CONFIRM_ID              AS CONFIRM_ID
            ,       E.ORDER_NO                AS ERP_SO_NO
            ,       E.EXFACTORY_DATE          AS YYYYMMDD
            ,       E.TRANSPORT_MODE          AS TRANSPORT_MODE
            ,       E.INCOTERMS               AS INCOTERMS
            ,       E.ETA_DATE                AS ETA_DATE
            ,       E.ETD_DATE                AS ETD_DATE
            ,       E.FROM_SCM_SITE_ID        AS FROM_SITE
            ,       E.TO_SCM_SITE_ID          AS TO_SITE
            ,       E.ITEM_ID                 AS ITEM_ID
            ,       SUM(E.EXFACTORY_QTY )     AS RESULT_QTY
            FROM SCM_DNM_EXFACTORY_RESULT E /* As-Is WITH(NOLOCK) */
                JOIN SCM_ADM_LOOKUP_MASTER_DETAIL L /* As-Is WITH(NOLOCK) */
                    ON L.LOOKUP_TYPE = 'ERP_SSP_TYPE' /* LOOKUP에 등록된 공정만 */
                AND L.VALID_YN = 'Y'
                AND L.SEGMENT1    = E.SSP_TYPE
            JOIN SCM_MST_SITE S /* As-Is WITH(NOLOCK) */
                ON E.FROM_SCM_SITE_ID   = S.SCM_SITE_ID
                AND E.DIVISION_ID   = S.DIVISION_ID
                AND S.SITE_TYPE     = 'PLANT'
            JOIN SCM_MST_ITEM_SN T /* As-Is WITH(NOLOCK) */
                ON E.ITEM_ID        = T.ITEM_ID
                AND E.DIVISION_ID   = T.DIVISION_ID
                AND S.COMPANY_ID        = T.COMPANY_ID
                AND T.ITEM_TYPE     NOT IN ('Q','R')
                , PLAN_DAY_INFO A
            WHERE 1=1
            AND   NVL(E.EXFACTORY_STATUS,'D90') NOT IN ('D90' ,'D10') /* D90: DO삭제 , D10:DO생성 */
            AND   E.CONFIRM_ID LIKE 'C%'
            /* AND   E.EXFACTORY_DATE BETWEEN '20220101'  AND '20220131' */
            AND   E.EXFACTORY_DATE BETWEEN A.BF_DATE  AND A.AT_DATE


            GROUP BY E.DIVISION_ID
            ,        E.CONFIRM_ID
            ,        E.ORDER_NO
            ,        E.EXFACTORY_DATE
            ,        E.TRANSPORT_MODE
            ,        E.INCOTERMS
            ,        E.ETA_DATE
            ,        E.ETD_DATE
            ,        E.FROM_SCM_SITE_ID
            ,        E.TO_SCM_SITE_ID
            ,        E.ITEM_ID
            )
        , RESULT_ERP_C_NON AS
        (
            /* ERP 출하실적에서 CONFIRM_ID 없는 실적 */
            SELECT  E.DIVISION_ID             AS DIVISION_ID
            ,       '-'                       AS CONFIRM_ID
            ,       E.ORDER_NO                AS ERP_SO_NO
            ,       E.FROM_SCM_SITE_ID        AS FROM_SITE
            ,       NVL(L3.SEGMENT4, E.TO_SCM_SITE_ID)     AS TO_SITE
            ,       E.ITEM_ID                 AS ITEM_ID
            ,       E.EXFACTORY_DATE          AS YYYYMMDD
            ,       E.TRANSPORT_MODE          AS TRANSPORT_MODE
            ,       E.INCOTERMS               AS INCOTERMS
            ,       E.ETA_DATE                AS ETA_DATE
            ,       E.ETD_DATE                AS ETD_DATE
            ,       SUM(E.EXFACTORY_QTY )     AS QTY
            FROM SCM_DNM_EXFACTORY_RESULT E /* As-Is WITH(NOLOCK) */
            JOIN SCM_MST_SITE S /* As-Is WITH(NOLOCK) */
                ON E.FROM_SCM_SITE_ID   = S.SCM_SITE_ID
                AND E.DIVISION_ID   = S.DIVISION_ID
                AND S.SITE_TYPE     = 'PLANT'
            JOIN SCM_MST_ITEM_SN T /* As-Is WITH(NOLOCK) */
                ON E.ITEM_ID        = T.ITEM_ID
                AND E.DIVISION_ID   = T.DIVISION_ID
                AND S.COMPANY_ID        = T.COMPANY_ID
                AND T.ITEM_TYPE     NOT IN ('Q','R')
            JOIN  SCP_MST_FINAL_ITEM F /* As-Is WITH(NOLOCK) -- SCP 대상 ITEM만 */
                ON F.ITEM_ID = E.ITEM_ID
                AND F.DIVISION_ID = E.DIVISION_ID
            JOIN   SCM_MST_SITE FS /* As-Is WITH(NOLOCK) */
                ON FS.SCM_SITE_ID = E.FROM_SCM_SITE_ID
                AND FS.DIVISION_ID = E.DIVISION_ID
                /* AND ISNULL(FS.OSP_YN,'N') <> 'Y' --- [C20200121-000352]-2 : FROM_SITE PACKER포함(OSP_YN <> 'Y' 조건제외) */
            /* 2020.09.18 김광희 책임 요청으로 주석처리 */
            /* 2021.04.15 김광희 책임 요청으로 주석해제 */
            JOIN SCM_ADM_LOOKUP_MASTER_DETAIL L /* As-Is WITH(NOLOCK) */
                ON L.LOOKUP_TYPE = 'ERP_ORDER_TYPE' /* LOOKUP에 등록된 ORDER_TYPE만 대상으로 함 */
            AND L.VALID_YN = 'Y'
            AND L.SEGMENT1    = E.ORDER_TYPE_CODE
            LEFT OUTER JOIN SCM_ADM_LOOKUP_MASTER_DETAIL L3 /* As-Is WITH(NOLOCK) */
                    ON L3.LOOKUP_TYPE = 'SHIP_RESULT_TO_SITE_MAPPING' /* SOLDTO, SHIPTO 과 MAPPING되는 TO_SITE */
                AND L3.SEGMENT1    = E.DIVISION_ID
                AND L3.SEGMENT2    = E.SOLDTO_CODE
                AND L3.SEGMENT3    = E.SHIPTO_CODE
                , PLAN_DAY_INFO A
            WHERE 1=1
            AND   NVL(E.EXFACTORY_STATUS,'D90') NOT IN ('D90' ,'D10') /* D90: DO삭제 , D10:DO생성 */
            AND   NVL(E.CONFIRM_ID,'-') NOT LIKE  'C%'
            /* AND   E.EXFACTORY_DATE BETWEEN  '20220101'  AND '20220131' */
            AND   E.EXFACTORY_DATE BETWEEN A.BF_DATE  AND A.AT_DATE

            /* [C20210330-000402] */
            /* AND   E.FROM_SCM_SITE_ID IS NOT NULL */
            /* AND   E.TO_SCM_SITE_ID IS NOT NULL */
            AND   E.STORAGE_ID NOT IN ('6000' ,'799A') /* 상품창고제외 */
            /* [C20200403-000062] */
            AND   E.STORAGE_ID NOT IN (SELECT SEGMENT1
                                    FROM SCM_ADM_LOOKUP_MASTER_DETAIL /* As-Is with(nolock) */
                                    WHERE LOOKUP_TYPE = 'SSP_SHIP_RESULT_EXCEPT_STORAGE'
                                        AND VALID_YN = 'Y'
                                    ) /* 사외 창고 제외 LOOKUP 관리 */
            /* AND   E.ORDER_TYPE_CODE  IN ('ZEF','ZEFC','ZEML','ZEMM','ZEX','ZFD','ZFR','ZKB','ZMM','ZOR','ZFDC','ZKM') -- 해당 ORDER_TYPE만 대상으로 함 */

            GROUP BY E.DIVISION_ID
            ,        E.ORDER_NO
            ,        E.FROM_SCM_SITE_ID
            ,        NVL(L3.SEGMENT4, E.TO_SCM_SITE_ID)
            ,        E.ITEM_ID
            ,        E.EXFACTORY_DATE
            ,        E.TRANSPORT_MODE
            ,        E.INCOTERMS
            ,        E.ETA_DATE
            ,        E.ETD_DATE
            ,        E.FROM_SCM_SITE_ID
            ,        E.TO_SCM_SITE_ID
        )
        , PLAN_SSP AS
        ( /* SSP출하계획 ( confirm된 계획) - Current Version */
            SELECT C.DIVISION_ID    AS DIVISION_ID
            ,      C.ERP_SO_NO      AS ERP_SO_NO
            ,      C.CONFIRM_ID     AS CONFIRM_ID
            ,      C.ITEM_ID        AS ITEM_ID
            ,      C.FROM_SITE      AS FROM_SITE
            ,      C.TO_SITE        AS TO_SITE
            ,      CASE WHEN C.DIVISION_ID= '4O' THEN NVL(SI.PROJECT_CODE,'-')
                        ELSE NVL(TS.END_CUSTOMER,'-')  END         AS END_CUSTOMER
            ,      C.QTY            AS QTY
            ,      C.YYYYMMDD       AS YYYYMMDD
            ,      C.TRANSPORT_MODE AS TRANSPORT_MODE
            ,      C.INCOTERMS      AS INCOTERMS
            ,      C.ETD_DATE       AS ETD_DATE
            ,      C.ETA_DATE       AS ETA_DATE
            ,      NULL             AS SHIP_TYPE
            ,      C.BOD_ID         AS BOD_ID
            ,      C.ROUTE_ID       AS ROUTE_ID
            FROM SSP_ANL_SHIP_CONFIRM C /* As-Is WITH(NOLOCK)   --SSP_ANL_SHIP_CONFIRM C WITH(NOLOCK) */
            JOIN SCM_MST_SITE S /* As-Is WITH(NOLOCK) */
                ON C.FROM_SITE      = S.SCM_SITE_ID
                AND C.DIVISION_ID   = S.DIVISION_ID
                AND S.SITE_TYPE     = 'PLANT'
            JOIN SCM_MST_ITEM_SN T /* As-Is WITH(NOLOCK) */
                ON C.ITEM_ID        = T.ITEM_ID
                AND C.DIVISION_ID   = T.DIVISION_ID
                AND S.COMPANY_ID        = T.COMPANY_ID
                AND T.ITEM_TYPE     NOT IN ('Q','R')
            LEFT OUTER JOIN SCM_MST_SITE_ITEM SI /* As-Is WITH(NOLOCK)  --SCM_MST_SITE_ITEM SI WITH(NOLOCK) */
                        ON SI.DIVISION_ID = C.DIVISION_ID
                        AND SI.ITEM_ID     = C.ITEM_ID
                        AND SI.SCM_SITE_ID = C.TO_SITE
                        AND SI.PROJECT_CODE = C.PROJECT_CODE
             LEFT OUTER JOIN SCM_MST_SITE TS /* As-Is WITH(NOLOCK)  --SCM_MST_SITE TS WITH(NOLOCK) */
                        ON TS.DIVISION_ID = C.DIVISION_ID
                        AND TS.SCM_SITE_ID = C.TO_SITE
            WHERE CHANGE_TYPE = 'C'
            AND   QTY > 0

            UNION ALL
            SELECT C.DIVISION_ID    AS DIVISION_ID
            ,      ''               AS ERP_SO_NO
            ,      ''               AS CONFIRM_ID
            ,      C.ITEM_ID        AS ITEM_ID
            ,      C.PLANT_SITE_ID      AS FROM_SITE
            ,      C.SCM_SITE_ID        AS TO_SITE
            ,      CASE WHEN C.DIVISION_ID= '4O' THEN NVL(SI.PROJECT_CODE,'-')
                        ELSE NVL(TS.END_CUSTOMER,'-')  END         AS END_CUSTOMER
            ,      C.QTY            AS QTY
            ,      C.YYYYMMDD       AS YYYYMMDD
            ,      C.TRANSPORT_MODE AS TRANSPORT_MODE
            ,      C.INCOTERMS      AS INCOTERMS
            ,      C.YYYYMMDD       AS ETD_DATE
            ,      TO_CHAR(TO_DATE(FN_GET_SSP_ETA_DATE(C.DIVISION_ID, C.BOD_ID, C.YYYYMMDD), 'YYYYMMDD'), 'YYYYMMDD') AS ETA_DATE
            ,      NULL             AS SHIP_TYPE
            ,      C.BOD_ID         AS BOD_ID
            ,      0                AS ROUTE_ID
            FROM DM_PLN_SHIPMENT_REQ C /* As-Is WITH(NOLOCK)    --SSP_ANL_SHIP_CONFIRM C WITH(NOLOCK) */
            JOIN SCM_MST_SITE S /* As-Is WITH(NOLOCK) */
                ON C.PLANT_SITE_ID      = S.SCM_SITE_ID
                AND C.DIVISION_ID   = S.DIVISION_ID
                AND S.SITE_TYPE     = 'PLANT'
            JOIN SCM_MST_ITEM_SN T /* As-Is WITH(NOLOCK) */
                ON C.ITEM_ID        = T.ITEM_ID
                AND C.DIVISION_ID   = T.DIVISION_ID
                AND S.COMPANY_ID        = T.COMPANY_ID
                AND T.ITEM_TYPE     NOT IN ('Q','R')
            LEFT OUTER JOIN SCM_MST_SITE_ITEM SI /* As-Is WITH(NOLOCK)  --SCM_MST_SITE_ITEM SI WITH(NOLOCK) */
                        ON SI.DIVISION_ID = C.DIVISION_ID
                        AND SI.ITEM_ID     = C.ITEM_ID
                        AND SI.SCM_SITE_ID = C.SCM_SITE_ID
                        AND SI.PROJECT_CODE = C.PROJECT_CODE
            LEFT OUTER JOIN SCM_MST_SITE TS /* As-Is WITH(NOLOCK)   --SCM_MST_SITE TS WITH(NOLOCK) */
                        ON TS.DIVISION_ID = C.DIVISION_ID
                        AND TS.SCM_SITE_ID = C.SCM_SITE_ID
            WHERE 1=1
            AND   QTY > 0
            AND   C.YYYYMMDD >= CASE WHEN NVL(S.SHIP_FROZEN,0) > 0 THEN TO_CHAR(TO_DATE(TO_CHAR(SYSDATE, 'YYYYMMDD'), 'YYYYMMDD') + NVL(S.SHIP_FROZEN,0), 'YYYYMMDD') ELSE TO_CHAR(SYSDATE, 'YYYYMMDD') END
        )
        , RESULT_OWMS AS
        (
            /* owms 출하실적 */
            SELECT A.DIVISION_ID       AS DIVISION_ID
            ,      A.ITEM_ID           AS ITEM_ID
            ,      A.FROM_SITE         AS FROM_SITE
            --,      CASE WHEN A.TO_SITE ='-' THEN A.CUSTOMER_CODE ELSE  A.TO_SITE END          AS TO_SITE
            ,      DECODE(A.TO_SITE, '-', A.CUSTOMER_CODE, A.TO_SITE) AS TO_SITE
            ,      SUM(A.LOT_QTY)            AS QTY
            ,      A.PLANT_ISSUE_DATE  AS YYYYMMDD
            ,      A.SHIP_TYPE AS SHIP_TYPE
            FROM SSP_DNM_SHIP_RESULT_OWMS A, PLAN_DAY_INFO C /* As-Is WITH(NOLOCK) */
            WHERE 1=1
            AND     A.PLANT_ISSUE_DATE BETWEEN C.BF_DATE  AND C.AT_DATE
            /* A.PLANT_ISSUE_DATE BETWEEN  @p_from_yyyymmdd  AND @p_to_yyyymmdd */
            GROUP BY A.DIVISION_ID
            ,        A.ITEM_ID
            ,        A.FROM_SITE
            --,        CASE WHEN A.TO_SITE = '-' THEN A.CUSTOMER_CODE ELSE A.TO_SITE  END
            ,        DECODE(A.TO_SITE, '-', A.CUSTOMER_CODE, A.TO_SITE)
            ,        A.PLANT_ISSUE_DATE
            ,        A.SHIP_TYPE
        )

        , RETURN_OWMS AS
        (
            /* owms 출하 반품 */
            SELECT B.DIVISION_ID      AS DIVISION_ID
            ,      B.ITEM_ID          AS ITEM_ID
            ,      B.FROM_SITE        AS FROM_SITE
            ,      '*'                AS TO_SITE
            ,      SUM(B.RECIEPT_QTY) AS QTY
            ,      B.RECIEPT_DATE     AS YYYYMMDD
            ,      TO_CHAR(NULL) AS SHIP_TYPE
            FROM SSP_DNM_SHIP_RETURN_OWMS B, PLAN_DAY_INFO C /* As-Is WITH(NOLOCK) */
            WHERE 1=1
            AND     B.RECIEPT_DATE BETWEEN C.BF_DATE  AND C.AT_DATE
            GROUP BY B.DIVISION_ID
            ,        B.ITEM_ID
            ,        B.FROM_SITE
            ,        B.RECIEPT_DATE

        )
        , SSP_PLAN_RESULT AS
        (
            SELECT X.DIVISION_ID
            ,      MS.COMPANY_ID AS COMPANY_ID
            ,      L.SEGMENT2  AS TYPE
            ,      X.ERP_SO_NO
            ,      X.CONFIRM_ID
            ,      X.ITEM_ID
            ,      FN_GET_ITEM_NICKNAME(X.DIVISION_ID, X.ITEM_ID) AS NICK_NAME
            /* ,      X.FROM_SITE */
            /* ,      X.TO_SITE */
            ,      NVL(FN_GET_SCM_SITE_DESCRIPTION(X.DIVISION_ID,X.FROM_SITE),X.FROM_SITE)   AS FROM_SITE
            ,      NVL(FN_GET_SCM_SITE_DESCRIPTION(X.DIVISION_ID,X.TO_SITE),X.TO_SITE)       AS TO_SITE
            ,      X.END_CUSTOMER
            ,      X.QTY
            ,      TO_CHAR(TO_DATE(X.YYYYMMDD, 'YYYYMMDD'), 'YYYY-MM-DD') AS YYYYMMDD
            ,      X.TRANSPORT_MODE
            ,      X.INCOTERMS
            ,      TO_CHAR(TO_DATE(X.ETD_DATE, 'YYYYMMDD'), 'YYYY-MM-DD') AS ETD_DATE
            ,      TO_CHAR(TO_DATE(X.ETA_DATE, 'YYYYMMDD'), 'YYYY-MM-DD') AS ETA_DATE
            ,      X.SHIP_TYPE
            ,      X.BOD_ID
            ,      X.ROUTE_ID
            FROM (
                /* CONFIRM_ID ,날짜동일한 기준으로 계획정보의 FROM, TO SITE기준으로 실적 집계 */
                SELECT R.DIVISION_ID     AS DIVISION_ID
                ,     'E'                AS TYPE
                ,      R.ERP_SO_NO       AS ERP_SO_NO
                ,      R.CONFIRM_ID      AS CONFIRM_ID
                ,      R.ITEM_ID         AS ITEM_ID
                ,      R.FROM_SITE       AS FROM_SITE
                ,      R.TO_SITE         AS TO_SITE
                ,      TO_CHAR(NULL)     AS END_CUSTOMER
                ,      SUM(R.RESULT_QTY) AS QTY
                ,      R.YYYYMMDD        AS YYYYMMDD
                ,      R.TRANSPORT_MODE  AS TRANSPORT_MODE
                ,      R.INCOTERMS       AS INCOTERMS
                ,      R.ETD_DATE        AS ETD_DATE
                ,      R.ETA_DATE        AS ETA_DATE
                ,      TO_CHAR(NULL)     AS SHIP_TYPE
                ,      ''                AS BOD_ID
                ,      0                 AS ROUTE_ID
                FROM  RESULT_ERP_C_EXIST R

                GROUP BY R.DIVISION_ID
                ,        R.ERP_SO_NO
                ,        R.FROM_SITE
                ,        R.TO_SITE
                ,        R.ITEM_ID
                ,        R.TRANSPORT_MODE
                ,        R.INCOTERMS
                ,        R.ETD_DATE
                ,        R.ETA_DATE
                ,        R.YYYYMMDD
                ,        R.CONFIRM_ID

            UNION ALL

                /* CONFIRM_ID 없는 실적 */
                SELECT R.DIVISION_ID     AS DIVISION_ID
                ,     'E'                AS TYPE
                ,      R.ERP_SO_NO       AS ERP_SO_NO
                ,      TO_CHAR(NULL)     AS CONFIRM_ID
                ,      R.ITEM_ID         AS ITEM_ID
                ,      R.FROM_SITE       AS FROM_SITE
                ,      R.TO_SITE         AS TO_SITE
                ,      TO_CHAR(NULL)     AS END_CUSTOMER
                ,      R.QTY             AS QTY
                ,      R.YYYYMMDD        AS YYYYMMDD
                ,      R.TRANSPORT_MODE  AS TRANSPORT_MODE
                ,      R.INCOTERMS       AS INCOTERMS
                ,      R.ETD_DATE        AS ETD_DATE
                ,      R.ETA_DATE        AS ETA_DATE
                ,      TO_CHAR(NULL)     AS SHIP_TYPE
                ,      ''                AS BOD_ID
                ,      0                 AS ROUTE_ID
                FROM  RESULT_ERP_C_NON R

            UNION ALL

                SELECT P.DIVISION_ID     AS DIVISION_ID
                ,     'P'                AS TYPE
                ,      P.ERP_SO_NO       AS ERP_SO_NO
                ,      P.CONFIRM_ID      AS CONFIRM_ID
                ,      P.ITEM_ID         AS ITEM_ID
                ,      P.FROM_SITE       AS FROM_SITE
                ,      P.TO_SITE         AS TO_SITE
                ,      P.END_CUSTOMER    AS END_CUSTOMER
                ,      P.QTY             AS QTY
                ,      P.YYYYMMDD        AS YYYYMMDD
                ,      P.TRANSPORT_MODE  AS TRANSPORT_MODE
                ,      P.INCOTERMS       AS INCOTERMS
                ,      P.ETD_DATE        AS ETD_DATE
                ,      P.ETA_DATE        AS ETA_DATE
                ,      TO_CHAR(NULL)     AS SHIP_TYPE
                ,      P.BOD_ID          AS BOD_ID
                ,      P.ROUTE_ID        AS ROUTE_ID
                FROM  PLAN_SSP P, PLAN_DAY_INFO A
                WHERE 1=1
                /* AND    P.YYYYMMDD BETWEEN  '20220101'  AND '20220131' */
                AND   P.YYYYMMDD BETWEEN A.BF_DATE  AND A.AT_DATE


            UNION ALL
                /* OWMS 실적 */
                SELECT R.DIVISION_ID     AS DIVISION_ID
                ,     'O'                AS TYPE
                ,      TO_CHAR(NULL)     AS ERP_SO_NO
                ,      TO_CHAR(NULL)     AS CONFIRM_ID
                ,      R.ITEM_ID         AS ITEM_ID
                ,      R.FROM_SITE       AS FROM_SITE
                ,      R.TO_SITE         AS TO_SITE
                ,      TO_CHAR(NULL)     AS END_CUSTOMER
                ,      R.QTY             AS QTY
                ,      R.YYYYMMDD        AS YYYYMMDD
                ,      TO_CHAR(NULL)     AS TRANSPORT_MODE
                ,      TO_CHAR(NULL)     AS INCOTERMS
                ,      TO_CHAR(NULL)     AS ETD_DATE
                ,      TO_CHAR(NULL)     AS ETA_DATE
                ,      R.SHIP_TYPE       AS SHIP_TYPE
                ,      ''                AS BOD_ID
                ,      0                 AS ROUTE_ID
                FROM  RESULT_OWMS R

            UNION ALL
                /* OWMS 반품실적 */
                SELECT R.DIVISION_ID     AS DIVISION_ID
                ,      'R'               AS TYPE
                ,      TO_CHAR(NULL)     AS ERP_SO_NO
                ,      TO_CHAR(NULL)     AS CONFIRM_ID
                ,      R.ITEM_ID         AS ITEM_ID
                ,      R.FROM_SITE       AS FROM_SITE
                ,      R.TO_SITE         AS TO_SITE
                ,      TO_CHAR(NULL)     AS END_CUSTOMER
                ,      R.QTY             AS QTY
                ,      R.YYYYMMDD        AS YYYYMMDD
                ,      TO_CHAR(NULL)     AS TRANSPORT_MODE
                ,      TO_CHAR(NULL)     AS INCOTERMS
                ,      TO_CHAR(NULL)     AS ETD_DATE
                ,      TO_CHAR(NULL)     AS ETA_DATE
                ,      R.SHIP_TYPE       AS SHIP_TYPE
                ,      ''                AS BOD_ID
                ,      0                 AS ROUTE_ID
                FROM  RETURN_OWMS R
            ) X
                JOIN SCM_MST_SITE MS /* As-Is WITH(NOLOCK) */
                    ON MS.DIVISION_ID = X.DIVISION_ID
                    AND MS.SCM_SITE_ID = X.FROM_SITE
                    /* AND MS.OPERATION_GROUP = 'E' */
                JOIN SCM_ADM_LOOKUP_MASTER_DETAIL L /* As-Is WITH(NOLOCK) */
                    ON L.LOOKUP_TYPE = 'SSP_SHIPMENT_RESULT_TYPE' /* LOOKUP에 등록된 공정만 */
                    AND L.SEGMENT1 = X.TYPE
                    AND L.VALID_YN = 'Y'
                LEFT OUTER JOIN SSP_MST_MODEL_USER M /* As-Is WITH(NOLOCK) */
                            ON  M.DIVISION_ID = X.DIVISION_ID
                            AND M.FROM_SITE = X.FROM_SITE
                            AND M.ITEM_ID = X.ITEM_ID
                            AND M.VALID_YN = 'Y'
        )
      , SSP_SEMI_FINAL AS
        (
            SELECT  DIVISION_ID
                  , COMPANY_ID
                  , CASE WHEN TYPE = 'Plan' THEN 'SSP_Plan' ELSE TYPE END AS TYPE
                  , ERP_SO_NO
                  , CONFIRM_ID
                  , ITEM_ID
                  , NICK_NAME
                  , FROM_SITE
                  , TO_SITE
                  , END_CUSTOMER
                  , QTY, YYYYMMDD
                  , TRANSPORT_MODE
                  , INCOTERMS
                  , ETD_DATE
                  , ETA_DATE
                  , SHIP_TYPE
                  , ISO_YYYYWW AS TARGET_WEEK
                  , MONTH_NAME || '-01' AS TARGET_MONTH
                  , BOD_ID
                  , ROUTE_ID
                  , C.PLAN_WEEK
            FROM    SSP_PLAN_RESULT A
                    LEFT OUTER JOIN SCM_SYS_CALENDAR_M B ON A.YYYYMMDD = B.DATE_FULL_NAME
                    , PLAN_INFO C
        )
      , SSP_FINAL AS
        (
        SELECT  DIVISION_ID
              , COMPANY_ID
              , TYPE
              , ERP_SO_NO
              , CONFIRM_ID
              , ITEM_ID
              , NICK_NAME
              , FROM_SITE
              , TO_SITE
              , END_CUSTOMER
              , TARGET_WEEK
              , TARGET_MONTH
              , YYYYMMDD,
                /* SUM(QTY) AS QTY, */
                QTY
              , TRANSPORT_MODE
              , INCOTERMS
              , ETD_DATE
              , ETA_DATE
              , SHIP_TYPE
              , BOD_ID
              , ROUTE_ID
              , PLAN_WEEK
        FROM    SSP_SEMI_FINAL
        )
      , FINAL AS
        (
            SELECT  A.*
            FROM    SSP_FINAL A
            UNION ALL
            SELECT  A.*, C.PLAN_WEEK
            FROM    SCP_FINAL A, PLAN_INFO C
        )
            SELECT  A.DIVISION_ID
                  , A.COMPANY_ID
                  , TYPE
                  , ERP_SO_NO
                  , CONFIRM_ID
                  , A.ITEM_ID
                  , CASE WHEN (A.NICK_NAME IS NULL OR A.NICK_NAME = '') THEN J.NICK_NAME ELSE A.NICK_NAME END AS NICK_NAME
                  , A.FROM_SITE
                  , TO_SITE
                  , A.END_CUSTOMER
                  , A.YYYYMMDD
                  , TARGET_WEEK
                  , TARGET_MONTH
                  , KPI_MONTH
                  , TARGET_ST_DATE
                  , PARTIAL_START_DATE
                  , QTY AS ORIGIN_QTY
                  , A.TRANSPORT_MODE
                  , INCOTERMS
                  , ETD_DATE
                  , ETA_DATE
                  , SHIP_TYPE
                  , A.BOD_ID
                  , A.ROUTE_ID
                  , PLAN_WEEK
                  , PLAN_ST_DATE
                  , CASE WHEN A.DIVISION_ID IN ('40') THEN NVL(F.NICK_NAME, A.ITEM_ID)
                            WHEN (A.DIVISION_ID IN ('81') OR A.DIVISION_ID LIKE '81_%') THEN NVL(F.GROUP_CODE2, A.ITEM_ID)
                            WHEN A.DIVISION_ID IN ('82') THEN A.ITEM_ID
                            ELSE A.ITEM_ID
                    END AS MODEL
                  , E.DOE AS GROUP_CODE
                  , G.ELECTRODE_TYPE
                  , NVL(G.CONVERT_QTY_CELL, K.ACCUMULATED_CHILD_QTY) AS CONVERT_QTY_CELL
                  , CASE WHEN G.ELECTRODE_TYPE = 'Pouch' THEN A.QTY * G.CONVERT_QTY_CELL
                            ELSE A.QTY END AS QTY
                  , CASE WHEN C.OPERATION_GROUP = 'P' THEN 'Pack'
                            WHEN C.OPERATION_GROUP = 'A' THEN 'Cell'
                            WHEN C.OPERATION_GROUP = 'E' THEN 'Electrode'
                            WHEN C.OPERATION_GROUP = 'W' THEN 'Warranty'
                            ELSE C.OPERATION_GROUP END AS OPERATION_GROUP
                  , C.OSP_YN AS OUTSOURCING_FROM_SITE
                  , NVL(H.OSP_YN,'N') AS OUTSOURCING_TO_SITE
                  , D.PLANT_NAME AS LOGISTIC_PLANT
                  , B.FROM_COUNTRY
                  , B.FROM_CITY
                  , B.TRANSPORT_MODE AS TRANSPORT_MODE_B
                  , B.D_COUNTRY
                  , B.D_PORT_CODE,
                    SUBSTR(B.D_PORT_NAME, 1, 30) AS D_PORT_NAME,
                    B.A_COUNTRY
                  , B.A_PORT_CODE
                  , B.A_PORT_NAME
                  , B.TO_COUNTRY
                  , B.TO_CITY
                  , J.ENERGE AS ENERGY_KWH
                  , E.EXTRA_SPEC
                  , J.ITEM_CLASS_NAME
                  , CASE WHEN J.ITEM_TYPE = 'P' THEN 'Product'
                            WHEN J.ITEM_TYPE = 'H' THEN 'Semi Product'
                            WHEN J.ITEM_TYPE = 'Q' THEN 'Purchase'
                            WHEN J.ITEM_TYPE = 'R' THEN 'Material'
                            ELSE J.ITEM_TYPE
                    END AS ITEM_TYPE
                  , V_BATCH_USER
                  , SYSDATE
                  , V_BATCH_USER
                  , SYSDATE
            FROM    FINAL A
                    LEFT OUTER JOIN LT B ON A.BOD_ID = B.BOD_ID AND A.ROUTE_ID = B.ROUTE_ID
                    LEFT OUTER JOIN SCM_MST_SITE C ON A.FROM_SITE = C.SITE_DESCRIPTION AND A.DIVISION_ID = C.DIVISION_ID AND C.SITE_TYPE = 'PLANT' AND C.VALID_YN = 'Y' /* As-Is with(nolock) */
                    LEFT OUTER JOIN SCM_MST_SITE H ON A.TO_SITE = H.SITE_DESCRIPTION AND A.DIVISION_ID = H.DIVISION_ID AND H.SITE_TYPE = 'PLANT' AND H.VALID_YN = 'Y' /* As-Is with(nolock) */
                    LEFT OUTER JOIN SCM_MST_PLANT_SN D ON C.LOGISTIC_PLANT_ID = D.PLANT_ID AND C.DIVISION_ID = D.DIVISION_ID /* As-Is with(nolock) */
                    LEFT OUTER JOIN GROUP_CODE E ON A.DIVISION_ID = E.DIVISION_ID AND A.ITEM_ID = E.ITEM_ID
                    LEFT OUTER JOIN SCP_MST_FINAL_ITEM_VIEW F ON A.DIVISION_ID = F.DIVISION_ID AND A.ITEM_ID = F.ITEM_ID
                    LEFT OUTER JOIN ELEC_CONVERT_QTY_CELL G ON A.DIVISION_ID = G.DIVISION_ID AND A.ITEM_ID = G.ITEM_ID
                    LEFT OUTER JOIN PLAN_DATE_INFO I ON A.TARGET_WEEK = I.ISO_YYYYWW AND A.TARGET_MONTH = I.MONTH_NAME || '-01'
                    LEFT OUTER JOIN MODEL_TYPE J ON A.DIVISION_ID = J.DIVISION_ID AND A.ITEM_ID = J.ITEM_ID
                    LEFT OUTER JOIN MODEL_BOM K ON A.DIVISION_ID = K.DIVISION_ID AND A.ITEM_ID = K.MODEL_ID
            WHERE   1=1
        ;


        DBMS_OUTPUT.PUT_LINE('-------------Step 1 Inserted : ' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS".000"'));

        /* ----------------------------------------------------------------------------------------------------------- */
        /* 2. 구간 */


        /* ----------------------------------------------------------------------------------------------------------- */
        V_FROM_YYYYMMDD := TO_CHAR(TO_NUMBER(SUBSTR(V_BASIS_YYYYMMDD, 1, 4)) - 1) || '0101';
        V_MID_YYYYMMDD  := TO_CHAR(TO_DATE(V_BASIS_YYYYMMDD, 'YYYYMMDD') - 90, 'YYYYMMDD');
        V_TO_YYYYMMDD   := V_BASIS_YYYYMMDD;

        DELETE FROM SCP_BI_SSP_RESULT_H
        WHERE PLAN_WEEK = '999952'
        --AND (YYYYMMDD < V_FROM_YYYYMMDD OR YYYYMMDD >= V_MID_YYYYMMDD)
          AND (YYYYMMDD < TO_CHAR(TO_DATE(V_FROM_YYYYMMDD, 'YYYYMMDD'), 'YYYY-MM-DD')
            OR YYYYMMDD >= TO_CHAR(TO_DATE(V_MID_YYYYMMDD, 'YYYYMMDD'), 'YYYY-MM-DD'))   --  2026.11.05 ZIONEX
        ;
        DBMS_OUTPUT.PUT_LINE('-------------Step 2 Deleted : ' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS".000"')) ;

        INSERT INTO SCP_BI_SSP_RESULT_H
                    (DIVISION_ID
                    ,COMPANY_ID
                    ,TYPE
                    ,ERP_SO_NO
                    ,CONFIRM_ID
                    ,ITEM_ID
                    ,NICK_NAME
                    ,FROM_SITE
                    ,TO_SITE
                    ,END_CUSTOMER
                    ,YYYYMMDD
                    ,TARGET_WEEK
                    ,TARGET_MONTH
                    ,KPI_MONTH
                    ,TARGET_ST_DATE
                    ,PARTIAL_START_DATE
                    ,ORIGIN_QTY
                    ,TRANSPORT_MODE
                    ,INCOTERMS
                    ,ETD_DATE
                    ,ETA_DATE
                    ,SHIP_TYPE
                    ,BOD_ID
                    ,ROUTE_ID
                    ,PLAN_WEEK
                    ,PLAN_ST_DATE
                    ,MODEL
                    ,GROUP_CODE
                    ,ELECTRODE_TYPE
                    ,CONVERT_QTY_CELL
                    ,QTY
                    ,OPERATION_GROUP
                    ,OUTSOURCING_FROM_SITE
                    ,OUTSOURCING_TO_SITE
                    ,LOGISTIC_PLANT
                    ,FROM_COUNTRY
                    ,FROM_CITY
                    ,TRANSPORT_MODE_B
                    ,D_COUNTRY
                    ,D_PORT_CODE
                    ,D_PORT_NAME
                    ,A_COUNTRY
                    ,A_PORT_CODE
                    ,A_PORT_NAME
                    ,TO_COUNTRY
                    ,TO_CITY
                    ,ENERGY_KWH
                    ,EXTRA_SPEC
                    ,ITEM_CLASS_NAME
                    ,ITEM_TYPE
                    ,CREATED_BY
                    ,CREATION_DATE
                    ,LAST_UPDATED_BY
                    ,LAST_UPDATE_DATE)
        WITH PLAN_INFO AS
        (
            SELECT  '999952'    AS PLAN_WEEK, /* 하드코딩 */
                    '99991231'  AS PLAN_START_YYYYMMDD, /* 하드코딩 */
                    '9999-12-31' AS PLAN_ST_DATE /* 하드코딩 */
              FROM  DUAL
        )
      , PLAN_DAY_INFO AS
        (
            SELECT  V_MID_YYYYMMDD      AS BF_DATE, /* 당일 기준 작년 1월 부터 -> 성능 이슈로 90일 전 부터 (그 이전 데이터는 보존) */
                    V_TO_YYYYMMDD       AS AT_DATE /* 당일 */
              FROM  DUAL
        )
      , PLAN_DATE_INFO AS
        (
            SELECT  C.PLAN_ST_DATE, A.MONTH_NAME, A.ISO_YYYYWW, A.MONTH_NAME || '-' || SUBSTR(A.BASIS_START_DATE, 7, 2) AS PARTIAL_START_DATE, B.BASIS_DATE AS TARGET_ST_DATE, D.KPI_MONTH || '-01' AS KPI_MONTH
            FROM    SCM_SYS_CALENDAR_M A
                    LEFT OUTER JOIN (
                                    SELECT  ISO_YYYYWW, TO_CHAR(BASIS_DATE, 'YYYY-MM-DD') AS BASIS_DATE
                                    FROM    SCM_SYS_CALENDAR_M /* As-Is with(nolock) */
                                    WHERE   1=1
                                    AND     DAYOFWEEK = 'MON'
                                    ) B ON A.ISO_YYYYWW = B.ISO_YYYYWW
                    LEFT OUTER JOIN (
                                    SELECT  ISO_YYYYWW, CASE WHEN CALENDAR_YYYY IS NULL OR CALENDAR_MONTH IS NULL THEN NULL
                                                             ELSE CALENDAR_YYYY || '-' || CALENDAR_MONTH END AS KPI_MONTH
                                    FROM    SCM_SYS_CALENDAR_M /* As-Is with(nolock) */
                                    WHERE   1=1
                                    AND     DAYOFWEEK = 'THU'
                                    ) D ON A.ISO_YYYYWW = D.ISO_YYYYWW
                    , PLAN_INFO C
            WHERE   1=1
            AND     A.END_FLAG = 'Y'
        )
      , PLAN_SEQ_INFO AS
        (
            SELECT  DISTINCT
                    DIVISION_ID, /* DIVISION_ID */
                    PLAN_TYPE, /* PLAN_TYPE */
                    MAX(SEQ) AS SEQ /* 버전 별 최종 SEQ */
            FROM    SCP_ANL_SHIPMENT_PLAN_FG A, PLAN_INFO B /* As-Is with(nolock) */
            WHERE   1=1
            AND     A.PLAN_START_YYYYMMDD = B.PLAN_START_YYYYMMDD
            AND     (DIVISION_ID IN ('81','82','40','EE') OR DIVISION_ID LIKE '81_%')
            AND     PLAN_TYPE = 'FN'
            GROUP   BY DIVISION_ID, PLAN_TYPE
        )
      , LT AS
        (
            /* SELECT   BOD_ID, A.ROUTE_ID, TRANSPORT_MODE, (LT_DEPARTURE_INLAND + LT_WAIT_SHIPPING + LT_VOYAGE + LT_LAY_OFF_CLEARANCE + LT_ARRIVAL_INLAND) AS LT */
            SELECT  BOD_ID, A.ROUTE_ID, (LT_DEPARTURE_INLAND + LT_WAIT_SHIPPING + LT_VOYAGE + LT_LAY_OFF_CLEARANCE + LT_ARRIVAL_INLAND) AS LT
                  , B.FROM_COUNTRY, B.FROM_CITY, B.TRANSPORT_MODE, B.D_COUNTRY, B.D_PORT_CODE, B.D_PORT_NAME, B.A_COUNTRY, B.A_PORT_CODE, B.A_PORT_NAME, B.TO_COUNTRY, B.TO_CITY
            FROM    SCP_MST_BOD A, SCP_MST_DISTRIBUTION_ROUTE B /* As-Is with(nolock) */
            WHERE   1=1
            AND     A.ROUTE_ID = B.ROUTE_ID
        ),
        /* ■ 마스터 데이터 집계 시작 */
        MODEL_TYPE AS
        (
            /* 자동차 MODEL_TYPE LIST */
            SELECT  C.*
                  , CASE WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND INSTR(C.ITEM_CLASS_NAME, 'Cell') > 0) THEN 'Cell'
                            WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND INSTR(C.ITEM_CLASS_NAME, 'Module') > 0) THEN 'Module'
                            WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND  INSTR(C.ITEM_CLASS_NAME, 'Pack'  ) > 0) THEN 'Pack'
                    ELSE C.FORECAST_INFO_BIZ_TYPE END AS MODEL_TYPE
                  , CASE WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND INSTR(C.ITEM_CLASS_NAME, 'Cell') > 0) THEN 'Cell'
                            WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND INSTR(C.ITEM_CLASS_NAME, 'Module') > 0) THEN 'Module'
                            WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND  INSTR(C.ITEM_CLASS_NAME, 'Pack'  ) > 0) THEN 'Pack'
                    ELSE C.FORECAST_INFO_BIZ_TYPE END AS ORI_MODEL_TYPE
            FROM    DM_MST_ITEM_SINGLE_V C
            WHERE   1=1
            AND     (DIVISION_ID = '81' OR DIVISION_ID LIKE '81_%')
            /* AND      ITEM_TYPE = 'P' */
            AND     ACTIVE_FLAG = 'Y'
            AND     SUBSTR(ITEM_ID, 1, 2) IN ('AC','AM','AP') /* 자동차 완제품 기준 */
            UNION ALL
            /* ESS MODEL_TYPE LIST */
            SELECT  C.*
                  , CASE WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND INSTR(C.ITEM_CLASS_NAME, 'Cell') > 0) THEN 'Cell'
                                WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND INSTR(C.ITEM_CLASS_NAME, 'Module') > 0) THEN 'Module'
                                WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND  INSTR(C.ITEM_CLASS_NAME, 'House'  ) > 0) THEN 'Pack'
                                WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND  INSTR(C.ITEM_CLASS_NAME, 'Rack'  ) > 0) THEN 'Pack'
                        ELSE C.FORECAST_INFO_BIZ_TYPE END AS MODEL_TYPE
                  , CASE WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND INSTR(C.ITEM_CLASS_NAME, 'Cell') > 0) THEN 'CELL'
                                WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND INSTR(C.ITEM_CLASS_NAME, 'Module') > 0) THEN 'Module'
                                WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND  INSTR(C.ITEM_CLASS_NAME, 'House'  ) > 0) THEN 'House'
                                WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND  INSTR(C.ITEM_CLASS_NAME, 'Rack'  ) > 0) THEN 'Rack'
                        ELSE C.FORECAST_INFO_BIZ_TYPE END AS ORI_MODEL_TYPE
            FROM    DM_MST_ITEM_SINGLE_V C
            WHERE   1=1
            AND     DIVISION_ID = '82'
            /* AND      ITEM_TYPE = 'P' */
            AND     ACTIVE_FLAG = 'Y'
            AND     SUBSTR(ITEM_ID, 1, 1) IN ('E','M','A') /* ESS 완제품 기준 */
            UNION ALL
            /* 소형 MODEL_TYPE LIST */
            SELECT  C.*
                  , CASE WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND INSTR(C.ITEM_CLASS_NAME, 'Cell') > 0) THEN 'Cell'
                            WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND INSTR(C.ITEM_CLASS_NAME, 'Module') > 0) THEN 'Module'
                            WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND  INSTR(C.ITEM_CLASS_NAME, 'Pack'  ) > 0) THEN 'Pack'
                    ELSE C.FORECAST_INFO_BIZ_TYPE END AS MODEL_TYPE
                  , CASE WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND INSTR(C.ITEM_CLASS_NAME, 'Cell') > 0) THEN 'Cell'
                            WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND INSTR(C.ITEM_CLASS_NAME, 'Module') > 0) THEN 'Module'
                            WHEN (C.FORECAST_INFO_BIZ_TYPE IS NULL AND  INSTR(C.ITEM_CLASS_NAME, 'Pack'  ) > 0) THEN 'Pack'
                    ELSE C.FORECAST_INFO_BIZ_TYPE END AS ORI_MODEL_TYPE
            FROM    DM_MST_ITEM_SINGLE_V C
            WHERE   1=1
            AND     DIVISION_ID = '40'
            /* AND      ITEM_TYPE = 'P' */
            AND     ACTIVE_FLAG = 'Y'
            AND     SUBSTR(ITEM_ID, 1, 1) IN ('M','E','A') /* 소형 완제품 기준 */
        )
      , MODEL_BOM AS
        (
            SELECT  DIVISION_ID, MODEL_ID, OPERATION_GROUP_ID, ROUND(AVG(ACCUMULATED_CHILD_QTY),1) AS ACCUMULATED_CHILD_QTY
            FROM    SCM_MST_MODEL_FINAL_ITEM_BOM_V A, /* As-Is WITH (NOLOCK) */
                    (
                    SELECT  DISTINCT ITEM_ID
                    FROM    SCP_MST_FINAL_ITEM /* As-Is with(nolock) */
                    WHERE   1=1
                    AND     OPERATION_GROUP = 'A'
                    ) B
            WHERE   1=1
            AND     A.OPERATION_GROUP_ID = 'A'
            AND     A.CHILD_ITEM_ID = B.ITEM_ID
            GROUP   BY DIVISION_ID, MODEL_ID, OPERATION_GROUP_ID
        )
      , SCP_MST_FINAL_ITEM_VIEW AS
        (
            SELECT  A.*, B.SEGMENT2
            FROM    SCP_MST_FINAL_ITEM A /* As-Is with(nolock) */
                    LEFT OUTER JOIN SCM_ADM_LOOKUP_MASTER_DETAIL B /* As-Is with(nolock) */
                    ON A.CELL_TYPE_GROUP_CODE = B.SEGMENT1 AND B.LOOKUP_TYPE = 'CELL_TYPE_GROUP_CODE' AND B.VALID_YN = 'Y'
            WHERE   1=1
        )
      , END_CUSTOMER AS
        (
            /* 고객사 Logic : 1) SITE, PROJECT 둘다 매핑되는 고객사 셋팅 2) 1에서 NULL 나오는 CASE는 SITE만 있으면 매핑 3) 그래도 매핑 안되는 case는 'NULL_Site' 정보 제공 */
            SELECT  DISTINCT
                    A.DIVISION_ID
                  , A.PROJECT_CODE
                  , A.SCM_SITE_ID
                  , A.ITEM_ID
                  , A.CELL_PER_CAR
                  , A.CELL_PER_MODULE,
                    /* 40에서 APPLICATION으로 CATEGORY 구분함(EX> 노트북 등..) */
                    A.CUST_GROUP
                  , A.CUST_GROUP_DTL
                  , A.APPLICATION
                  , A.CELL_MODEL
                  , A.PRODUCT_GROUP
                  , CASE WHEN A.DIVISION_ID = '40' THEN D.DEPT_NAME_KO
                            ELSE C.DEPT_NAME_KO END AS DEPT_NAME_KO
                  , A.VMI_YN,
                    /* 40은 PROJECT_CODE가 END_CUSTOMER임. */
                    CASE WHEN A.DIVISION_ID = '40' THEN A.PROJECT_CODE
                            ELSE (CASE WHEN A.END_CUSTOMER IS NULL THEN B.END_CUSTOMER ELSE A.END_CUSTOMER END) END AS END_CUSTOMER
                    /* -CASE WHEN A.END_CUSTOMER IS NULL THEN B.END_CUSTOMER ELSE A.END_CUSTOMER END AS END_CUSTOMER */
            FROM    (
                    SELECT  DISTINCT A.DIVISION_ID
                          , A.PROJECT_CODE
                          , A.SCM_SITE_ID
                          , A.ITEM_ID
                          , B.END_CUSTOMER
                          , A.CELL_PER_CAR
                          , A.CELL_PER_MODULE
                          , A.CUST_GROUP
                          , A.CUST_GROUP_DTL
                          , A.APPLICATION
                          , A.ATTRIBUTE5 AS CELL_MODEL
                          , A.REPORT_GROUP3 AS PRODUCT_GROUP
                          , B.VMI_YN,
                            /* 81, 82의 경우 DEPT_ID는 PROJECT 정보를(SCM_MST_SITE에서) 참조하나, 40인 경우에는 OWNER의 부서정보를 참조함(공용화모델 CASE로 중복 발생 때문) */
--                          B.DEPT_ID AS DEPT_ID, /* 81, 82 */    --  2026.10.21 AJS 사이트 부서 칸 삭제 → 아이템 원장 부서
                            A.DEPT_ID AS DEPT_ID, /* 81, 82 */    --  2026.10.21 AJS 사이트 부서 칸 삭제 → 아이템 원장 부서
                        (   SELECT SU.DEPT_ID
                            FROM SCM_MST_SSO_USER_INFO SU /* As-Is WITH (NOLOCK) */
                            WHERE SU.USER_ID = FN_SCM_SPLIT(A.OWNER, 1, ',') ) DEPT_ID_SMALL /* 40 */
                            /* As-Is : (SELECT top 1 token FROM [dbo].[String_Split](A.owner, ',')) -> 첫 토큰 = FN_SCM_SPLIT(x,1,',') */
                    FROM    SCM_MST_SITE_ITEM A, SCM_MST_SITE B /* As-Is with(nolock) */
                    WHERE   1=1
                    AND     A.DIVISION_ID = B.DIVISION_ID
                    AND     A.SCM_SITE_ID = B.SCM_SITE_ID
                    /* 주석 처리한 이유 : 과거 계획/실적을 조회할 수 있으므로... */
                    /* AND      A.VALID_YN = 'Y' */
                    /* AND      B.VALID_YN = 'Y' */
                    ) A
                    LEFT OUTER JOIN SCM_MST_SSO_DEPT_INFO C ON A.DEPT_ID = C.DEPT_ID /* As-Is with(nolock) */
                    LEFT OUTER JOIN SCM_MST_SSO_DEPT_INFO D ON A.DEPT_ID_SMALL = D.DEPT_ID /* As-Is with(nolock) */
                    , SCM_MST_SITE B
            WHERE   1=1
            AND     A.SCM_SITE_ID = B.SCM_SITE_ID
            AND     A.DIVISION_ID = B.DIVISION_ID
            /* AND      B.VALID_YN = 'Y' */
        )
      , END_CUSTOMER_2 AS
        (
            SELECT  DISTINCT DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, END_CUSTOMER
            FROM    END_CUSTOMER
            WHERE   1=1
            AND     (DIVISION_ID IN ('40','81','82') OR DIVISION_ID LIKE '81_%')
        )
      , GROUP_CODE AS
        (
            SELECT  DISTINCT DIVISION_ID, ITEM_ID, DOE, MAX(SCP_EXTRA_SPEC) AS EXTRA_SPEC
            FROM    SCM_MST_ITEM_SN /* As-Is with(nolock) */
            WHERE   1=1
            AND     ITEM_TYPE = 'P'
            GROUP   BY DIVISION_ID, ITEM_ID, DOE
        )
      , ELEC_CONVERT_QTY_CELL AS
        (
        SELECT  DISTINCT A.DIVISION_ID, A.ITEM_ID, A.OPERATION_GROUP, A.CELL_ITEM_ID
              , CASE WHEN A.DIVISION_ID NOT IN ('40') THEN 'Pouch' ELSE B.SEGMENT2 END AS ELECTRODE_TYPE, A.CONVERT_QTY_CELL
        FROM    SCP_MST_FINAL_ITEM A /* As-Is with(nolock) */
                LEFT OUTER JOIN
                (
                SELECT  DISTINCT DIVISION_ID, ITEM_ID, B.SEGMENT2
                FROM    SCP_MST_FINAL_ITEM A /* As-Is with(nolock) */
                        LEFT OUTER JOIN SCM_ADM_LOOKUP_MASTER_DETAIL B ON A.CELL_TYPE_GROUP_CODE = B.SEGMENT1 AND B.LOOKUP_TYPE = 'CELL_TYPE_GROUP_CODE' AND B.VALID_YN = 'Y' /* As-Is with(nolock) */
                WHERE   1=1
                AND     OPERATION_GROUP <> 'E'
                ) B ON A.DIVISION_ID = B.DIVISION_ID AND A.CELL_ITEM_ID = B.ITEM_ID
        WHERE   1=1
        AND     OPERATION_GROUP = 'E'
        ),

        /* -- SSP + 출하실적 시작 */
        RESULT_ERP_C_EXIST AS
        (
            /* ERP 출하실적에서 CONFIRM_ID 존재, SSP_TYPE 대상 */
            SELECT  E.DIVISION_ID             AS DIVISION_ID
            ,       E.CONFIRM_ID              AS CONFIRM_ID
            ,       E.ORDER_NO                AS ERP_SO_NO
            ,       E.EXFACTORY_DATE          AS YYYYMMDD
            ,       E.TRANSPORT_MODE          AS TRANSPORT_MODE
            ,       E.INCOTERMS               AS INCOTERMS
            ,       E.ETA_DATE                AS ETA_DATE
            ,       E.ETD_DATE                AS ETD_DATE
            ,       E.FROM_SCM_SITE_ID        AS FROM_SITE
            ,       E.TO_SCM_SITE_ID          AS TO_SITE
            ,       E.ITEM_ID                 AS ITEM_ID
            ,       SUM(E.EXFACTORY_QTY )     AS RESULT_QTY
            FROM SCM_DNM_EXFACTORY_RESULT E /* As-Is WITH(NOLOCK) */
                JOIN SCM_ADM_LOOKUP_MASTER_DETAIL L /* As-Is WITH(NOLOCK) */
                    ON L.LOOKUP_TYPE = 'ERP_SSP_TYPE' /* LOOKUP에 등록된 공정만 */
                AND L.VALID_YN = 'Y'
                AND L.SEGMENT1    = E.SSP_TYPE
            JOIN SCM_MST_SITE S /* As-Is WITH(NOLOCK) */
                ON E.FROM_SCM_SITE_ID   = S.SCM_SITE_ID
               AND E.DIVISION_ID    = S.DIVISION_ID
               AND S.SITE_TYPE      = 'PLANT'
            JOIN SCM_MST_ITEM_SN T /* As-Is WITH(NOLOCK) */
                ON E.ITEM_ID        = T.ITEM_ID
               AND E.DIVISION_ID    = T.DIVISION_ID
               AND S.COMPANY_ID     = T.COMPANY_ID
               AND T.ITEM_TYPE      NOT IN ('Q','R')
                , PLAN_DAY_INFO A
            WHERE 1=1
            AND   NVL(E.EXFACTORY_STATUS,'D90') NOT IN ('D90' ,'D10') /* D90: DO삭제 , D10:DO생성 */
            AND   E.CONFIRM_ID LIKE 'C%'
            /* AND   E.EXFACTORY_DATE BETWEEN '20220101'  AND '20220131' */
            AND   E.EXFACTORY_DATE BETWEEN A.BF_DATE  AND A.AT_DATE


            GROUP BY E.DIVISION_ID
            ,        E.CONFIRM_ID
            ,        E.ORDER_NO
            ,        E.EXFACTORY_DATE
            ,        E.TRANSPORT_MODE
            ,        E.INCOTERMS
            ,        E.ETA_DATE
            ,        E.ETD_DATE
            ,        E.FROM_SCM_SITE_ID
            ,        E.TO_SCM_SITE_ID
            ,        E.ITEM_ID
            )
        , RESULT_ERP_C_NON AS
        (
            /* ERP 출하실적에서 CONFIRM_ID 없는 실적 */
            SELECT  E.DIVISION_ID             AS DIVISION_ID
            ,       '-'                       AS CONFIRM_ID
            ,       E.ORDER_NO                AS ERP_SO_NO
            ,       E.FROM_SCM_SITE_ID        AS FROM_SITE
            ,       NVL(L3.SEGMENT4, E.TO_SCM_SITE_ID)     AS TO_SITE
            ,       E.ITEM_ID                 AS ITEM_ID
            ,       E.EXFACTORY_DATE          AS YYYYMMDD
            ,       E.TRANSPORT_MODE          AS TRANSPORT_MODE
            ,       E.INCOTERMS               AS INCOTERMS
            ,       E.ETA_DATE                AS ETA_DATE
            ,       E.ETD_DATE                AS ETD_DATE
            ,       SUM(E.EXFACTORY_QTY )     AS QTY
            FROM SCM_DNM_EXFACTORY_RESULT E /* As-Is WITH(NOLOCK) */
            JOIN SCM_MST_SITE S /* As-Is WITH(NOLOCK) */
                ON E.FROM_SCM_SITE_ID   = S.SCM_SITE_ID
               AND E.DIVISION_ID    = S.DIVISION_ID
               AND S.SITE_TYPE      = 'PLANT'
            JOIN SCM_MST_ITEM_SN T /* As-Is WITH(NOLOCK) */
                ON E.ITEM_ID        = T.ITEM_ID
               AND E.DIVISION_ID    = T.DIVISION_ID
               AND S.COMPANY_ID     = T.COMPANY_ID
               AND T.ITEM_TYPE      NOT IN ('Q','R')
            JOIN  SCP_MST_FINAL_ITEM F /* As-Is WITH(NOLOCK) -- SCP 대상 ITEM만 */
                ON F.ITEM_ID = E.ITEM_ID
                AND F.DIVISION_ID = E.DIVISION_ID
            JOIN   SCM_MST_SITE FS /* As-Is WITH(NOLOCK) */
                ON FS.SCM_SITE_ID = E.FROM_SCM_SITE_ID
                AND FS.DIVISION_ID = E.DIVISION_ID
                /* AND ISNULL(FS.OSP_YN,'N') <> 'Y' --- [C20200121-000352]-2 : FROM_SITE PACKER포함(OSP_YN <> 'Y' 조건제외) */
            /* 2020.09.18 김광희 책임 요청으로 주석처리 */
            /* 2021.04.15 김광희 책임 요청으로 주석해제 */
            JOIN SCM_ADM_LOOKUP_MASTER_DETAIL L /* As-Is WITH(NOLOCK) */
                ON L.LOOKUP_TYPE = 'ERP_ORDER_TYPE' /* LOOKUP에 등록된 ORDER_TYPE만 대상으로 함 */
            AND L.VALID_YN = 'Y'
            AND L.SEGMENT1    = E.ORDER_TYPE_CODE
            LEFT OUTER JOIN SCM_ADM_LOOKUP_MASTER_DETAIL L3 /* As-Is WITH(NOLOCK) */
                    ON L3.LOOKUP_TYPE = 'SHIP_RESULT_TO_SITE_MAPPING' /* SOLDTO, SHIPTO 과 MAPPING되는 TO_SITE */
                AND L3.SEGMENT1    = E.DIVISION_ID
                AND L3.SEGMENT2    = E.SOLDTO_CODE
                AND L3.SEGMENT3    = E.SHIPTO_CODE
                , PLAN_DAY_INFO A
            WHERE 1=1
            AND   NVL(E.EXFACTORY_STATUS,'D90') NOT IN ('D90' ,'D10') /* D90: DO삭제 , D10:DO생성 */
            AND   NVL(E.CONFIRM_ID,'-') NOT LIKE  'C%'
            /* AND   E.EXFACTORY_DATE BETWEEN  '20220101'  AND '20220131' */
            AND   E.EXFACTORY_DATE BETWEEN A.BF_DATE  AND A.AT_DATE

            /* [C20210330-000402] */
            /* AND   E.FROM_SCM_SITE_ID IS NOT NULL */
            /* AND   E.TO_SCM_SITE_ID IS NOT NULL */
            AND   E.STORAGE_ID NOT IN ('6000' ,'799A') /* 상품창고제외 */
            /* [C20200403-000062] */
            AND   E.STORAGE_ID NOT IN (SELECT SEGMENT1
                                    FROM SCM_ADM_LOOKUP_MASTER_DETAIL
                                    WHERE LOOKUP_TYPE = 'SSP_SHIP_RESULT_EXCEPT_STORAGE'
                                        AND VALID_YN = 'Y'
                                    ) /* 사외 창고 제외 LOOKUP 관리 */
            /* AND   E.ORDER_TYPE_CODE  IN ('ZEF','ZEFC','ZEML','ZEMM','ZEX','ZFD','ZFR','ZKB','ZMM','ZOR','ZFDC','ZKM') -- 해당 ORDER_TYPE만 대상으로 함 */

            GROUP BY E.DIVISION_ID
            ,        E.ORDER_NO
            ,        E.FROM_SCM_SITE_ID
            ,        NVL(L3.SEGMENT4, E.TO_SCM_SITE_ID)
            ,        E.ITEM_ID
            ,        E.EXFACTORY_DATE
            ,        E.TRANSPORT_MODE
            ,        E.INCOTERMS
            ,        E.ETA_DATE
            ,        E.ETD_DATE
            ,        E.FROM_SCM_SITE_ID
            ,        E.TO_SCM_SITE_ID
        )
        , PLAN_SSP AS
        ( /* SSP출하계획 ( confirm된 계획) - Current Version */
            SELECT C.DIVISION_ID    AS DIVISION_ID
            ,      C.ERP_SO_NO      AS ERP_SO_NO
            ,      C.CONFIRM_ID     AS CONFIRM_ID
            ,      C.ITEM_ID        AS ITEM_ID
            ,      C.FROM_SITE      AS FROM_SITE
            ,      C.TO_SITE        AS TO_SITE
            ,      CASE WHEN C.DIVISION_ID= '4O' THEN NVL(SI.PROJECT_CODE,'-')
                        ELSE NVL(TS.END_CUSTOMER,'-')  END         AS END_CUSTOMER
            ,      C.QTY            AS QTY
            ,      C.YYYYMMDD       AS YYYYMMDD
            ,      C.TRANSPORT_MODE AS TRANSPORT_MODE
            ,      C.INCOTERMS      AS INCOTERMS
            ,      C.ETD_DATE       AS ETD_DATE
            ,      C.ETA_DATE       AS ETA_DATE
            ,      NULL             AS SHIP_TYPE
            ,      C.BOD_ID         AS BOD_ID
            ,      C.ROUTE_ID       AS ROUTE_ID
            FROM SSP_ANL_SHIP_CONFIRM C /* As-Is WITH(NOLOCK)   --SSP_ANL_SHIP_CONFIRM C WITH(NOLOCK) */
            JOIN SCM_MST_SITE S /* As-Is WITH(NOLOCK) */
                ON C.FROM_SITE      = S.SCM_SITE_ID
               AND C.DIVISION_ID    = S.DIVISION_ID
               AND S.SITE_TYPE      = 'PLANT'
            JOIN SCM_MST_ITEM_SN T /* As-Is WITH(NOLOCK) */
                ON C.ITEM_ID        = T.ITEM_ID
                AND C.DIVISION_ID   = T.DIVISION_ID
                AND S.COMPANY_ID        = T.COMPANY_ID
                AND T.ITEM_TYPE     NOT IN ('Q','R')
            LEFT OUTER JOIN SCM_MST_SITE_ITEM SI /* As-Is WITH(NOLOCK)  --SCM_MST_SITE_ITEM SI WITH(NOLOCK) */
                        ON SI.DIVISION_ID = C.DIVISION_ID
                        AND SI.ITEM_ID     = C.ITEM_ID
                        AND SI.SCM_SITE_ID = C.TO_SITE
                        AND SI.PROJECT_CODE = C.PROJECT_CODE
             LEFT OUTER JOIN SCM_MST_SITE TS /* As-Is WITH(NOLOCK)  --SCM_MST_SITE TS WITH(NOLOCK) */
                        ON TS.DIVISION_ID = C.DIVISION_ID
                        AND TS.SCM_SITE_ID = C.TO_SITE
            WHERE CHANGE_TYPE = 'C'
            AND   QTY > 0

            UNION ALL
            SELECT C.DIVISION_ID    AS DIVISION_ID
            ,      ''               AS ERP_SO_NO
            ,      ''               AS CONFIRM_ID
            ,      C.ITEM_ID        AS ITEM_ID
            ,      C.PLANT_SITE_ID      AS FROM_SITE
            ,      C.SCM_SITE_ID        AS TO_SITE
            ,      CASE WHEN C.DIVISION_ID= '4O' THEN NVL(SI.PROJECT_CODE,'-')
                        ELSE NVL(TS.END_CUSTOMER,'-')  END         AS END_CUSTOMER
            ,      C.QTY            AS QTY
            ,      C.YYYYMMDD       AS YYYYMMDD
            ,      C.TRANSPORT_MODE AS TRANSPORT_MODE
            ,      C.INCOTERMS      AS INCOTERMS
            ,      C.YYYYMMDD       AS ETD_DATE
            ,      TO_CHAR(TO_DATE(FN_GET_SSP_ETA_DATE(C.DIVISION_ID, C.BOD_ID, C.YYYYMMDD), 'YYYYMMDD'), 'YYYYMMDD') AS ETA_DATE
            ,      NULL             AS SHIP_TYPE
            ,      C.BOD_ID         AS BOD_ID
            ,      0                AS ROUTE_ID
            FROM DM_PLN_SHIPMENT_REQ C /* As-Is WITH(NOLOCK)    --SSP_ANL_SHIP_CONFIRM C WITH(NOLOCK) */
            JOIN SCM_MST_SITE S /* As-Is WITH(NOLOCK) */
                ON C.PLANT_SITE_ID      = S.SCM_SITE_ID
                AND C.DIVISION_ID   = S.DIVISION_ID
                AND S.SITE_TYPE     = 'PLANT'
            JOIN SCM_MST_ITEM_SN T /* As-Is WITH(NOLOCK) */
                ON C.ITEM_ID        = T.ITEM_ID
                AND C.DIVISION_ID   = T.DIVISION_ID
                AND S.COMPANY_ID        = T.COMPANY_ID
                AND T.ITEM_TYPE     NOT IN ('Q','R')
            LEFT OUTER JOIN SCM_MST_SITE_ITEM SI /* As-Is WITH(NOLOCK)  --SCM_MST_SITE_ITEM SI WITH(NOLOCK) */
                        ON SI.DIVISION_ID = C.DIVISION_ID
                        AND SI.ITEM_ID     = C.ITEM_ID
                        AND SI.SCM_SITE_ID = C.SCM_SITE_ID
                        AND SI.PROJECT_CODE = C.PROJECT_CODE
            LEFT OUTER JOIN SCM_MST_SITE TS /* As-Is WITH(NOLOCK)   --SCM_MST_SITE TS WITH(NOLOCK) */
                        ON TS.DIVISION_ID = C.DIVISION_ID
                        AND TS.SCM_SITE_ID = C.SCM_SITE_ID
            WHERE 1=1
            AND   QTY > 0
            AND   C.YYYYMMDD >= CASE WHEN NVL(S.SHIP_FROZEN,0) > 0 THEN TO_CHAR(TO_DATE(TO_CHAR(SYSDATE, 'YYYYMMDD'), 'YYYYMMDD') + NVL(S.SHIP_FROZEN,0), 'YYYYMMDD') ELSE TO_CHAR(SYSDATE, 'YYYYMMDD') END
        )
        , RESULT_OWMS AS
        (
            /* owms 출하실적 */
            SELECT A.DIVISION_ID       AS DIVISION_ID
            ,      A.ITEM_ID           AS ITEM_ID
            ,      A.FROM_SITE         AS FROM_SITE
            --,      CASE WHEN A.TO_SITE ='-' THEN A.CUSTOMER_CODE ELSE  A.TO_SITE END          AS TO_SITE
            ,      DECODE(A.TO_SITE, '-', A.CUSTOMER_CODE, A.TO_SITE)  AS TO_SITE
            ,      SUM(A.LOT_QTY)            AS QTY
            ,      A.PLANT_ISSUE_DATE  AS YYYYMMDD
            ,      A.SHIP_TYPE AS SHIP_TYPE
            FROM SSP_DNM_SHIP_RESULT_OWMS A, PLAN_DAY_INFO C /* As-Is WITH(NOLOCK) */
            WHERE 1=1
            AND     A.PLANT_ISSUE_DATE BETWEEN C.BF_DATE  AND C.AT_DATE
            /* A.PLANT_ISSUE_DATE BETWEEN  @p_from_yyyymmdd  AND @p_to_yyyymmdd */
            GROUP BY A.DIVISION_ID
            ,        A.ITEM_ID
            ,        A.FROM_SITE
            --,        CASE WHEN A.TO_SITE ='-' THEN A.CUSTOMER_CODE ELSE A.TO_SITE  END
            ,        DECODE(A.TO_SITE, '-', A.CUSTOMER_CODE, A.TO_SITE)
            ,        A.PLANT_ISSUE_DATE
            ,        A.SHIP_TYPE
        )

        , RETURN_OWMS AS
        (
            /* owms 출하 반품 */
            SELECT B.DIVISION_ID      AS DIVISION_ID
            ,      B.ITEM_ID          AS ITEM_ID
            ,      B.FROM_SITE        AS FROM_SITE
            ,      '*'                AS TO_SITE
            ,      SUM(B.RECIEPT_QTY) AS QTY
            ,      B.RECIEPT_DATE     AS YYYYMMDD
            ,      TO_CHAR(NULL) AS SHIP_TYPE
            FROM SSP_DNM_SHIP_RETURN_OWMS B, PLAN_DAY_INFO C /* As-Is WITH(NOLOCK) */
            WHERE 1=1
            AND     B.RECIEPT_DATE BETWEEN C.BF_DATE  AND C.AT_DATE
            GROUP BY B.DIVISION_ID
            ,        B.ITEM_ID
            ,        B.FROM_SITE
            ,        B.RECIEPT_DATE

        )
        , SSP_PLAN_RESULT AS
        (
            SELECT X.DIVISION_ID
            ,      MS.COMPANY_ID AS COMPANY_ID
            ,      L.SEGMENT2  AS TYPE
            ,      X.ERP_SO_NO
            ,      X.CONFIRM_ID
            ,      X.ITEM_ID
            ,      FN_GET_ITEM_NICKNAME(X.DIVISION_ID, X.ITEM_ID) AS NICK_NAME
            /* ,      X.FROM_SITE */
            /* ,      X.TO_SITE */
            ,      NVL(FN_GET_SCM_SITE_DESCRIPTION(X.DIVISION_ID,X.FROM_SITE),X.FROM_SITE)   AS FROM_SITE
            ,      NVL(FN_GET_SCM_SITE_DESCRIPTION(X.DIVISION_ID,X.TO_SITE),X.TO_SITE)       AS TO_SITE
            ,      X.END_CUSTOMER
            ,      X.QTY
            ,      TO_CHAR(TO_DATE(X.YYYYMMDD, 'YYYYMMDD'), 'YYYY-MM-DD') AS YYYYMMDD
            ,      X.TRANSPORT_MODE
            ,      X.INCOTERMS
            ,      TO_CHAR(TO_DATE(X.ETD_DATE, 'YYYYMMDD'), 'YYYY-MM-DD') AS ETD_DATE
            ,      TO_CHAR(TO_DATE(X.ETA_DATE, 'YYYYMMDD'), 'YYYY-MM-DD') AS ETA_DATE
            ,      X.SHIP_TYPE
            ,      X.BOD_ID
            ,      X.ROUTE_ID
            FROM (
                /* CONFIRM_ID ,날짜동일한 기준으로 계획정보의 FROM, TO SITE기준으로 실적 집계 */
                SELECT R.DIVISION_ID     AS DIVISION_ID
                ,     'E'                AS TYPE
                ,      R.ERP_SO_NO       AS ERP_SO_NO
                ,      R.CONFIRM_ID      AS CONFIRM_ID
                ,      R.ITEM_ID         AS ITEM_ID
                ,      R.FROM_SITE       AS FROM_SITE
                ,      R.TO_SITE         AS TO_SITE
                ,      TO_CHAR(NULL)     AS END_CUSTOMER
                ,      SUM(R.RESULT_QTY) AS QTY
                ,      R.YYYYMMDD        AS YYYYMMDD
                ,      R.TRANSPORT_MODE  AS TRANSPORT_MODE
                ,      R.INCOTERMS       AS INCOTERMS
                ,      R.ETD_DATE        AS ETD_DATE
                ,      R.ETA_DATE        AS ETA_DATE
                ,      TO_CHAR(NULL)     AS SHIP_TYPE
                ,      ''                AS BOD_ID
                ,      0                 AS ROUTE_ID
                FROM  RESULT_ERP_C_EXIST R

                GROUP BY R.DIVISION_ID
                ,        R.ERP_SO_NO
                ,        R.FROM_SITE
                ,        R.TO_SITE
                ,        R.ITEM_ID
                ,        R.TRANSPORT_MODE
                ,        R.INCOTERMS
                ,        R.ETD_DATE
                ,        R.ETA_DATE
                ,        R.YYYYMMDD
                ,        R.CONFIRM_ID

            UNION ALL

                /* CONFIRM_ID 없는 실적 */
                SELECT R.DIVISION_ID     AS DIVISION_ID
                ,     'E'                AS TYPE
                ,      R.ERP_SO_NO       AS ERP_SO_NO
                ,      TO_CHAR(NULL)     AS CONFIRM_ID
                ,      R.ITEM_ID         AS ITEM_ID
                ,      R.FROM_SITE       AS FROM_SITE
                ,      R.TO_SITE         AS TO_SITE
                ,      TO_CHAR(NULL)     AS END_CUSTOMER
                ,      R.QTY             AS QTY
                ,      R.YYYYMMDD        AS YYYYMMDD
                ,      R.TRANSPORT_MODE  AS TRANSPORT_MODE
                ,      R.INCOTERMS       AS INCOTERMS
                ,      R.ETD_DATE        AS ETD_DATE
                ,      R.ETA_DATE        AS ETA_DATE
                ,      TO_CHAR(NULL)     AS SHIP_TYPE
                ,      ''                AS BOD_ID
                ,      0                 AS ROUTE_ID
                FROM  RESULT_ERP_C_NON R

            UNION ALL

                /* OWMS 실적 */
                SELECT R.DIVISION_ID     AS DIVISION_ID
                ,     'O'                AS TYPE
                ,      TO_CHAR(NULL)     AS ERP_SO_NO
                ,      TO_CHAR(NULL)     AS CONFIRM_ID
                ,      R.ITEM_ID         AS ITEM_ID
                ,      R.FROM_SITE       AS FROM_SITE
                ,      R.TO_SITE         AS TO_SITE
                ,      TO_CHAR(NULL)     AS END_CUSTOMER
                ,      R.QTY             AS QTY
                ,      R.YYYYMMDD        AS YYYYMMDD
                ,      TO_CHAR(NULL)     AS TRANSPORT_MODE
                ,      TO_CHAR(NULL)     AS INCOTERMS
                ,      TO_CHAR(NULL)     AS ETD_DATE
                ,      TO_CHAR(NULL)     AS ETA_DATE
                ,      R.SHIP_TYPE       AS SHIP_TYPE
                ,      ''                AS BOD_ID
                ,      0                 AS ROUTE_ID
                FROM  RESULT_OWMS R

            UNION ALL
                /* OWMS 반품실적 */
                SELECT R.DIVISION_ID     AS DIVISION_ID
                ,      'R'               AS TYPE
                ,      TO_CHAR(NULL)     AS ERP_SO_NO
                ,      TO_CHAR(NULL)     AS CONFIRM_ID
                ,      R.ITEM_ID         AS ITEM_ID
                ,      R.FROM_SITE       AS FROM_SITE
                ,      R.TO_SITE         AS TO_SITE
                ,      TO_CHAR(NULL)     AS END_CUSTOMER
                ,      R.QTY             AS QTY
                ,      R.YYYYMMDD        AS YYYYMMDD
                ,      TO_CHAR(NULL)     AS TRANSPORT_MODE
                ,      TO_CHAR(NULL)     AS INCOTERMS
                ,      TO_CHAR(NULL)     AS ETD_DATE
                ,      TO_CHAR(NULL)     AS ETA_DATE
                ,      R.SHIP_TYPE       AS SHIP_TYPE
                ,      ''                AS BOD_ID
                ,      0                 AS ROUTE_ID
                FROM  RETURN_OWMS R
            ) X
                JOIN SCM_MST_SITE MS /* As-Is WITH(NOLOCK) */
                  ON MS.DIVISION_ID = X.DIVISION_ID
                 AND MS.SCM_SITE_ID = X.FROM_SITE
                 /* AND MS.OPERATION_GROUP = 'E' */
                JOIN SCM_ADM_LOOKUP_MASTER_DETAIL L /* As-Is WITH(NOLOCK) */
                  ON L.LOOKUP_TYPE = 'SSP_SHIPMENT_RESULT_TYPE' /* LOOKUP에 등록된 공정만 */
                 AND L.SEGMENT1 = X.TYPE
                 AND L.VALID_YN = 'Y'
                LEFT OUTER JOIN SSP_MST_MODEL_USER M /* As-Is WITH(NOLOCK) */
                          ON  M.DIVISION_ID = X.DIVISION_ID
                            AND M.FROM_SITE = X.FROM_SITE
                            AND M.ITEM_ID = X.ITEM_ID
                            AND M.VALID_YN = 'Y'
        )
      , SSP_SEMI_FINAL AS
        (
            SELECT  DIVISION_ID
                  , COMPANY_ID
                  , CASE WHEN TYPE = 'Plan' THEN 'SSP_Plan' ELSE TYPE END AS TYPE
                  , ERP_SO_NO
                  , CONFIRM_ID
                  , ITEM_ID
                  , NICK_NAME
                  , FROM_SITE
                  , TO_SITE
                  , END_CUSTOMER
                  , QTY, YYYYMMDD
                  , TRANSPORT_MODE
                  , INCOTERMS
                  , ETD_DATE
                  , ETA_DATE
                  , SHIP_TYPE
                  , ISO_YYYYWW AS TARGET_WEEK
                  , MONTH_NAME || '-01' AS TARGET_MONTH
                  , BOD_ID
                  , ROUTE_ID
                  , C.PLAN_WEEK
            FROM    SSP_PLAN_RESULT A
                    LEFT OUTER JOIN SCM_SYS_CALENDAR_M B /* As-Is with(nolock) */
                    ON A.YYYYMMDD = B.DATE_FULL_NAME
                    , PLAN_INFO C
        )
      , SSP_FINAL AS
        (
        SELECT  DIVISION_ID
              , COMPANY_ID
              , TYPE
              , ERP_SO_NO
              , CONFIRM_ID
              , ITEM_ID
              , NICK_NAME
              , FROM_SITE
              , TO_SITE
              , END_CUSTOMER
              , TARGET_WEEK
              , TARGET_MONTH
              , YYYYMMDD,
                /* SUM(QTY) AS QTY, */
                QTY
              , TRANSPORT_MODE
              , INCOTERMS
              , ETD_DATE
              , ETA_DATE
              , SHIP_TYPE
              , BOD_ID
              , ROUTE_ID
              , PLAN_WEEK
        FROM    SSP_SEMI_FINAL
        )
      , FINAL AS
        (
            SELECT  A.*
            FROM    SSP_FINAL A
            /*
            UNION ALL
            SELECT  A.*, C.PLAN_WEEK
            FROM    SCP_FINAL A, PLAN_INFO C
            */
        )
            SELECT  A.DIVISION_ID
                  , A.COMPANY_ID
                  , TYPE
                  , ERP_SO_NO
                  , CONFIRM_ID
                  , A.ITEM_ID
                  , CASE WHEN (A.NICK_NAME IS NULL OR A.NICK_NAME = '') THEN J.NICK_NAME ELSE A.NICK_NAME END AS NICK_NAME
                  , A.FROM_SITE
                  , TO_SITE
                  , A.END_CUSTOMER
                  , A.YYYYMMDD
                  , TARGET_WEEK
                  , TARGET_MONTH
                  , KPI_MONTH
                  , TARGET_ST_DATE
                  , PARTIAL_START_DATE
                  , QTY AS ORIGIN_QTY
                  , A.TRANSPORT_MODE
                  , INCOTERMS
                  , ETD_DATE
                  , ETA_DATE
                  , SHIP_TYPE
                  , A.BOD_ID
                  , A.ROUTE_ID
                  , PLAN_WEEK
                  , PLAN_ST_DATE
                  , CASE WHEN A.DIVISION_ID IN ('40') THEN NVL(F.NICK_NAME, A.ITEM_ID)
                         WHEN (A.DIVISION_ID IN ('81') OR A.DIVISION_ID LIKE '81_%') THEN NVL(F.GROUP_CODE2, A.ITEM_ID)
                         WHEN A.DIVISION_ID IN ('82') THEN A.ITEM_ID
                         ELSE A.ITEM_ID
                    END AS MODEL
                  , E.DOE AS GROUP_CODE
                  , G.ELECTRODE_TYPE
                  , NVL(G.CONVERT_QTY_CELL, K.ACCUMULATED_CHILD_QTY) AS CONVERT_QTY_CELL
                  , CASE WHEN G.ELECTRODE_TYPE = 'Pouch' THEN A.QTY * G.CONVERT_QTY_CELL
                         ELSE A.QTY END AS QTY
                  , CASE WHEN C.OPERATION_GROUP = 'P' THEN 'Pack'
                         WHEN C.OPERATION_GROUP = 'A' THEN 'Cell'
                         WHEN C.OPERATION_GROUP = 'E' THEN 'Electrode'
                         WHEN C.OPERATION_GROUP = 'W' THEN 'Warranty'
                         ELSE C.OPERATION_GROUP END AS OPERATION_GROUP
                  , C.OSP_YN AS OUTSOURCING_FROM_SITE
                  , NVL(H.OSP_YN,'N') AS OUTSOURCING_TO_SITE
                  , D.PLANT_NAME AS LOGISTIC_PLANT
                  , B.FROM_COUNTRY
                  , B.FROM_CITY
                  , B.TRANSPORT_MODE AS TRANSPORT_MODE_B
                  , B.D_COUNTRY
                  , B.D_PORT_CODE,
                    SUBSTR(B.D_PORT_NAME, 1, 30) AS D_PORT_NAME,
                    B.A_COUNTRY
                  , B.A_PORT_CODE
                  , B.A_PORT_NAME
                  , B.TO_COUNTRY
                  , B.TO_CITY
                  , J.ENERGE AS ENERGY_KWH
                  , E.EXTRA_SPEC
                  , J.ITEM_CLASS_NAME
                  , CASE WHEN J.ITEM_TYPE = 'P' THEN 'Product'
                         WHEN J.ITEM_TYPE = 'H' THEN 'Semi Product'
                         WHEN J.ITEM_TYPE = 'Q' THEN 'Purchase'
                         WHEN J.ITEM_TYPE = 'R' THEN 'Material'
                         ELSE J.ITEM_TYPE
                    END AS ITEM_TYPE
                      , V_BATCH_USER
                      , SYSDATE
                      , V_BATCH_USER
                      , SYSDATE
            FROM    FINAL A
                    LEFT OUTER JOIN LT B ON A.BOD_ID = B.BOD_ID AND A.ROUTE_ID = B.ROUTE_ID
                    LEFT OUTER JOIN SCM_MST_SITE C ON A.FROM_SITE = C.SITE_DESCRIPTION AND A.DIVISION_ID = C.DIVISION_ID AND C.SITE_TYPE = 'PLANT' AND C.VALID_YN = 'Y' /* As-Is with(nolock) */
                    LEFT OUTER JOIN SCM_MST_SITE H ON A.TO_SITE = H.SITE_DESCRIPTION AND A.DIVISION_ID = H.DIVISION_ID AND H.SITE_TYPE = 'PLANT' AND H.VALID_YN = 'Y' /* As-Is with(nolock) */
                    LEFT OUTER JOIN SCM_MST_PLANT_SN D ON C.LOGISTIC_PLANT_ID = D.PLANT_ID AND C.DIVISION_ID = D.DIVISION_ID /* As-Is with(nolock) */
                    LEFT OUTER JOIN GROUP_CODE E ON A.DIVISION_ID = E.DIVISION_ID AND A.ITEM_ID = E.ITEM_ID
                    LEFT OUTER JOIN SCP_MST_FINAL_ITEM_VIEW F ON A.DIVISION_ID = F.DIVISION_ID AND A.ITEM_ID = F.ITEM_ID
                    LEFT OUTER JOIN ELEC_CONVERT_QTY_CELL G ON A.DIVISION_ID = G.DIVISION_ID AND A.ITEM_ID = G.ITEM_ID
                    LEFT OUTER JOIN PLAN_DATE_INFO I ON A.TARGET_WEEK = I.ISO_YYYYWW AND A.TARGET_MONTH = I.MONTH_NAME || '-01'
                    LEFT OUTER JOIN MODEL_TYPE J ON A.DIVISION_ID = J.DIVISION_ID AND A.ITEM_ID = J.ITEM_ID
                    LEFT OUTER JOIN MODEL_BOM K ON A.DIVISION_ID = K.DIVISION_ID AND A.ITEM_ID = K.MODEL_ID
            WHERE   1=1
        ;

        DBMS_OUTPUT.PUT_LINE('-------------Step 2 Inserted : ' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS".000"')) ;

        /* --------------------------------------------------------- */
        /* 실행 Logic END -- */
        /* --------------------------------------------------------- */
        /* IF @@TRANCOUNT > 0 */
        /* BEGIN */
        /* COMMIT TRAN TX_SH; */
        /* END; */


        /* → MSSQL 문장단위 자동커밋 등가를 위해 정상경로 종료 COMMIT 신설(하위 proc 아님) */

        COMMIT;


        /* TXN LOG */
        V_LOG_TYPE    := 'TXN'; /* ▶ 로그타입 */
        N_LOG_COUNT   := 1;
        V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
        V_DESCRIPTION := 'Process Complete...' || ':' || TO_CHAR(D_EVENT_DATE, 'YYYYMMDD');
        D_EVENT_DATE  := SYSDATE;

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
          /* IF @@TRANCOUNT > 0 */
          /* BEGIN */
          /* ROLLBACK TRAN TX_SH */


          /* END; */
            /* ★무TRAN 최상위 스케줄 배치 예외 → 실패한 DML 원복 위해 ROLLBACK 신설 */
            /* (에러로그 proc PR_SCP_SYS_LOG_BATCH 는 PRAGMA AUTONOMOUS_TRANSACTION 이라 ROLLBACK 후에도 로그 잔존) */
            /* 순서: ROLLBACK → 에러로그 → RETURN(흡수형, RAISE 없음) */
            ROLLBACK;

            /* ERROR LOG */
            V_LOG_TYPE    := 'ERROR';
            V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);

            V_DESCRIPTION := V_PROGRAM_NAME || 'ERROR_LINE : ' || SUBSTR(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 400);
            D_EVENT_DATE  := SYSDATE;
            PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                                ,P_LOG_TYPE     => V_LOG_TYPE
                                ,P_LOG_COUNT    => N_LOG_COUNT
                                ,P_LOG_MESSAGE  => V_LOG_MESSAGE
                                ,P_DESCRIPTION  => V_DESCRIPTION
                                ,P_EVENT_DATE   => D_EVENT_DATE
                                ,P_USER_ID      => V_BATCH_USER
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
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := '[' || '][' || V_EXEC_TIME || ']';
    D_EVENT_DATE  := SYSDATE  ;
    PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                        ,P_LOG_TYPE     => V_LOG_TYPE
                        ,P_LOG_COUNT    => N_LOG_COUNT
                        ,P_LOG_MESSAGE  => V_LOG_MESSAGE
                        ,P_DESCRIPTION  => V_DESCRIPTION
                        ,P_EVENT_DATE   => D_EVENT_DATE
                        ,P_USER_ID      => V_BATCH_USER
                        );

    /* [2026-07-23 결정] 무TRAN 최상위 스케줄 배치 -> As-Is 자동커밋 등가 COMMIT */
    COMMIT;

    RETURN;

END;
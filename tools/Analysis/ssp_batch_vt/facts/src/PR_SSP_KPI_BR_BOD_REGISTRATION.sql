PROCEDURE PR_SSP_KPI_BR_BOD_REGISTRATION
/* ( */
/* --  P_DIVISION_ID        VARCHAR2(30 CHAR) */
/* ) */
AS
/*
 * Program ID   : PR_SSP_KPI_BR_BOD_REGISTRATION
 * Description  : MKT Forecast 기준 물류 BOD 미등록 건수
 *                매일 07:00 수행( BATCH JOB : JOB.PR_SSP_KPI_BR_BOD_REGISTRATION )
 * Execute      : EXEC PR_SSP_KPI_BR_BOD_REGISTRATION
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2019.05.09   AYJ            Initial Release [CSR ID:3969613] [지표정의] GSCM Portal 관련 HI 지표 산출
 * 2020.09.21   KIM BOK KI     INCOTERMS COLUMN 변경(INCOTERMS -> SSP_INCOTERMS)
 * 2021.04.30   SSP Pjt.       SSP_KPI_BR_BOD_REGISTRATION.attribute1에 ISOYYYYWW 값 적용
 * 2021.09.01   SSP Pjt.       SCP_MST_BOD_N_V 적용
 * 2022.04.01   SSP Pjt.       JV DIVISION_ID 적용
 * 2026.07.06   ZIONEX         [PJ202650304]  NextSCM Migration
 */


    /* LOG 용 변수 설정 */
    V_BATCH_USER        VARCHAR2(150 CHAR) := 'ssp_batch';
    V_PROGRAM_NAME      VARCHAR2(150 CHAR) := 'PR_SSP_KPI_BR_BOD_REGISTRATION';
    V_LOG_TYPE          VARCHAR2(30 CHAR); /* START/END/ERROR/... */
    N_LOG_COUNT         INTEGER := 0;
    V_LOG_MESSAGE       VARCHAR2(1000 CHAR);
    V_DESCRIPTION       VARCHAR2(500 CHAR); /* ▶ 상세설명 */
    V_TABLE_ID          VARCHAR2(150 CHAR) := 'SSP_KPI_BR_BOD_REGISTRATION'; /* ▶ 테이블 필수 */
    D_EVENT_DATE        DATE;

    /* 임시 실행시간 확인용 */
    V_START_TIME        DATE;
    V_EXEC_TIME         VARCHAR2(10 CHAR);

BEGIN
    V_BATCH_USER := 'ssp_batch' ; /* P_USER_ID */

    /* 시작 LOG */
    V_LOG_TYPE := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' SSP_KPI_BR_BOD_REGISTRATION INSERT LOGIC';
    D_EVENT_DATE := SYSDATE;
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


    BEGIN

        /* ----------------------------------------------------------------------------------------------------------- */
        /* 0. temp 테이블 생성 : 생성후 마지막에 한번에 입력하기 위해서 */
        /* As-Is #tmp_SSP_KPI_BR_BOD_REGISTRATION      -> GTT GT_SKBBR_BOD_REGISTRATION */


        /* As-Is IF OBJECT_ID(...) IS NOT NULL DROP TABLE / CREATE TABLE -> 진입부 DELETE */
        /* ----------------------------------------------------------------------------------------------------------- */
        DELETE FROM GT_SKBBR_BOD_REGISTRATION;

        DELETE FROM GT_SKBBR_PIVOT_FROM;

        DELETE FROM GT_SKBBR_PIVOT_TO;

        DELETE FROM GT_SKBBR_PIVOT_INCOTERMS;

        INSERT INTO GT_SKBBR_PIVOT_FROM (SCM_SITE_ID)
        SELECT A.SCM_SITE_ID
          FROM SCM_MST_SITE          A
               JOIN SCM_MST_DIVISION D
            ON A.DIVISION_ID    = D.DIVISION_ID
         WHERE A.SITE_TYPE      = 'PLANT'
           AND A.VALID_YN       = 'Y'
           AND D.ATTRIBUTE3     IN ('40','81','82')
           ;

        INSERT INTO GT_SKBBR_PIVOT_TO (SCM_SITE_ID)
        SELECT A.SCM_SITE_ID
          FROM (
               SELECT A.SCM_SITE_ID
                 FROM SCM_MST_SITE          A
                      JOIN SCM_MST_DIVISION D
                   ON A.DIVISION_ID         = D.DIVISION_ID
                WHERE A.VALID_YN            = 'Y'
                  AND D.ATTRIBUTE3          IN ('40','81','82')
                UNION
               SELECT A.SCM_SITE_ID
                 FROM SCM_MST_SITE          A
                WHERE A.VALID_YN            = 'Y'
                  AND A.SCM_SITE_ID         LIKE '%' || '-A'
               ) A
           ;

        INSERT INTO GT_SKBBR_PIVOT_INCOTERMS (CODE)
        SELECT A.SEGMENT1 AS CODE
          FROM SCM_ADM_LOOKUP_MASTER_DETAIL A
         WHERE A.LOOKUP_TYPE = 'TRANSPORT_MODE_CODE'
           AND A.VALID_YN='Y'
           ;

        /* ----------------------------------------------------------------------------------------------------------- */
        /* 1. SSP_KPI_BR_BOD_REGISTRATION :  #tmp_SSP_KPI_BR_BOD_REGISTRATION */
        /* ----------------------------------------------------------------------------------------------------------- */

        INSERT INTO GT_SKBBR_BOD_REGISTRATION (
               DIVISION_ID
              ,FROM_SITE
              ,FROM_CITY
              ,TO_SITE
              ,TO_CITY
              ,INCOTERMS
              ,TRANSPORT_MODE
              ,CUSTOMER
              ,ROUTE_CNT
              ,VMI_YN
              ,YYYYMMDD
              )
        SELECT DISTINCT
               T.DIVISION_ID
              ,T.FROM_SITE
              ,T.FROM_CITY
              ,T.TO_SITE
              ,T.TO_CITY
              /* ,t.incoterms */
              ,NVL(S.SSP_INCOTERMS, T.INCOTERMS)  AS INCOTERMS
              ,T.TRANSPORT_MODE
              ,T.CUSTOMER
              ,(SELECT COUNT(*) AS ROUTE_CNT FROM SCP_MST_DISTRIBUTION_ROUTE WHERE TRANSPORT_MODE = T.TRANSPORT_MODE AND FROM_CITY = T.FROM_CITY  AND TO_CITY = T.TO_CITY ) AS ROUTE_CNT
              ,CASE WHEN SUBSTR(T.FROM_SITE, -1) = 'E' THEN (SELECT NVL(VMI_YN,'N') FROM SCM_MST_SITE WHERE SCM_SITE_ID = T.TO_SITE AND ROWNUM = 1 )
               ELSE (SELECT NVL(VMI_YN,'N') FROM SCM_MST_SITE WHERE DIVISION_ID = T.DIVISION_ID AND SCM_SITE_ID = T.TO_SITE ) END VMI_YN
              ,TO_CHAR(SYSDATE, 'YYYYMMDD') AS YYYYMMDD
          FROM (
               SELECT
                      MA.DIVISION_ID
                     ,MA.CUSTOMER
                     ,MA.INCOTERMS
                     ,MA.FROM_SITE
                     ,MA.TO_SITE
                     ,MA.FROM_CITY
                     ,MA.TO_CITY
                     ,MA.TRANSPORT_MODE
                    /* [ma] table - division_id ~ transport_mode_code -> 4 Steps */
                 FROM (
                      /* 1-1. # Div = 81, BOD Requied - From Site : Project route , To Site : Mkt FCST project_code, sales_site_id Join */
                      SELECT T.DIVISION_ID, T.TO_SITE, T.CUSTOMER, T.INCOTERMS, T.FROM_SITE, T.FROM_COUNTRY, T.FROM_CITY, T.TO_COUNTRY, T.TO_CITY, U.TRANSPORT_MODE
                            ,NULL CREATED_BY, NULL CREATION_DATE, NULL LAST_UPDATED_BY, NULL LAST_UPDATE_DATE
                        FROM (
                             SELECT DISTINCT DE.DIVISION_ID, DE.SCM_SITE_ID AS TO_SITE,  DE.CUSTOMER, DE.INCOTERMS, SI.SCM_SITE_ID AS FROM_SITE
                                   ,F_CI.COUNTRY    AS FROM_COUNTRY
                                   ,F_CI.CITY       AS FROM_CITY
                                   ,T_CI.COUNTRY    AS TO_COUNTRY
                                   ,T_CI.CITY       AS TO_CITY
                               FROM (
                                    SELECT F.DIVISION_ID, F.SCM_SITE_ID, M.END_CUSTOMER AS CUSTOMER, F.INCOTERMS, F.PROJECT_CODE, F.ITEM_ID
                                      FROM DM_PLN_MKT_FCST F
                                           JOIN SCM_MST_DIVISION D
                                        ON F.DIVISION_ID = D.DIVISION_ID

                                           JOIN SCM_MST_SITE M
                                        ON F.DIVISION_ID = M.DIVISION_ID
                                       AND F.SCM_SITE_ID = M.SCM_SITE_ID
                                           LEFT JOIN SCM_MST_SITE S
                                        ON S.DIVISION_ID = F.DIVISION_ID
                                       AND S.SCM_SITE_ID = F.SCM_SITE_ID
                                       AND S.VMI_YN='Y'
                                     WHERE 1=1
                                       AND D.ATTRIBUTE3  = '81'
                                       AND F.MEASURE = CASE WHEN NVL(S.VMI_YN, 'N') = 'Y' THEN 'VMI_In_Req' ELSE 'MKT_FCST' END
                                    ) DE
                                    LEFT OUTER JOIN (SELECT A.DIVISION_ID, A.SCM_SITE_ID, B.ITEM_ID, B.PROJECT_CODE, C.PRIORITY ,C.SALES_SITE_ID, SUBSTR(PLANT_SITE_ID, -1) PLANT_TYPE
                                                       FROM SCM_MST_SITE A
                                                          , SCM_MST_SITE_ITEM B
                                                          , SCM_MST_SITE_ITEM_PRIORITY C
                                                          , SCM_MST_DIVISION D
                                                      WHERE A.DIVISION_ID  = B.DIVISION_ID
                                                        AND A.SCM_SITE_ID  = B.SCM_SITE_ID
                                                        AND B.DIVISION_ID  = C.DIVISION_ID
                                                        AND B.SCM_SITE_ID  = C.PLANT_SITE_ID
                                                        AND B.PROJECT_CODE = C.PROJECT_CODE
                                                        AND B.ITEM_ID      = C.ITEM_ID
                                                        AND A.DIVISION_ID  = D.DIVISION_ID
                                                        AND A.VALID_YN     = 'Y'
                                                        AND B.VALID_YN     = 'Y'
                                                        AND C.VALID_YN     = 'Y'
                                                        AND A.SITE_TYPE    = 'PLANT'
                                                        AND D.ATTRIBUTE3   = '81'
                                                    ) SI
                                 ON DE.DIVISION_ID  = SI.DIVISION_ID
                                AND ((SI.PLANT_TYPE != 'E' AND DE.PROJECT_CODE = SI.PROJECT_CODE  AND DE.SCM_SITE_ID  = SI.SALES_SITE_ID)  OR (SI.PLANT_TYPE = 'E'))
                                AND DE.ITEM_ID      = SI.ITEM_ID
                                    LEFT OUTER JOIN (
                                                    SELECT  DIVISION_ID, SCM_SITE_ID, COUNTRY, CITY
                                                      FROM SCM_MST_SITE A
                                                     WHERE A.VALID_YN = 'Y'
                                                    ) F_CI
                                 ON DE.DIVISION_ID = F_CI.DIVISION_ID AND SI.SCM_SITE_ID = F_CI.SCM_SITE_ID
                                    LEFT OUTER JOIN (
                                                    SELECT DIVISION_ID, SCM_SITE_ID,COUNTRY,CITY
                                                      FROM SCM_MST_SITE A
                                                     WHERE A.VALID_YN = 'Y'
                                                    ) T_CI
                                 ON DE.DIVISION_ID = T_CI.DIVISION_ID AND DE.SCM_SITE_ID = T_CI.SCM_SITE_ID
                             ) T
                             LEFT JOIN (
                                       SELECT DISTINCT FROM_COUNTRY, FROM_CITY, TO_COUNTRY, TO_CITY, TRANSPORT_MODE
                                         FROM SCP_MST_DISTRIBUTION_ROUTE
                                        WHERE VALID_YN ='Y'
                                       ) U
                            ON T.FROM_COUNTRY = U.FROM_COUNTRY
                           AND T.FROM_CITY    = U.FROM_CITY
                           AND T.TO_COUNTRY   = U.TO_COUNTRY
                           AND T.TO_CITY      = U.TO_CITY
                       UNION ALL
                      /* 1-2. # Div = 40,82,  BOD Requied - From Site : Project route , To Site : Mkt FCST project_code, sales_site_id NOT Join */
                      SELECT T.DIVISION_ID, T.TO_SITE, T.CUSTOMER, T.INCOTERMS, T.FROM_SITE, T.FROM_COUNTRY, T.FROM_CITY, T.TO_COUNTRY, T.TO_CITY, U.TRANSPORT_MODE
                            ,NULL CREATED_BY, NULL CREATION_DATE, NULL LAST_UPDATED_BY, NULL LAST_UPDATE_DATE
                        FROM (
                             SELECT DISTINCT DE.DIVISION_ID, DE.SCM_SITE_ID AS TO_SITE,  DE.CUSTOMER, DE.INCOTERMS, SI.SCM_SITE_ID AS FROM_SITE
                                  , F_CI.COUNTRY AS FROM_COUNTRY
                                  , F_CI.CITY    AS FROM_CITY
                                  , T_CI.COUNTRY AS TO_COUNTRY
                                  , T_CI.CITY    AS TO_CITY
                               FROM (
                                    SELECT F.DIVISION_ID, F.SCM_SITE_ID, M.END_CUSTOMER AS CUSTOMER, F.INCOTERMS, F.PROJECT_CODE, F.ITEM_ID
                                      FROM DM_PLN_MKT_FCST F
                                           JOIN SCM_MST_DIVISION D
                                        ON F.DIVISION_ID  = D.DIVISION_ID

                                           JOIN SCM_MST_SITE M
                                        ON F.DIVISION_ID  = M.DIVISION_ID
                                       AND F.SCM_SITE_ID  = M.SCM_SITE_ID
                                           LEFT JOIN SCM_MST_SITE S
                                        ON S.DIVISION_ID  = F.DIVISION_ID
                                       AND S.SCM_SITE_ID  = F.SCM_SITE_ID
                                       AND S.VMI_YN       = 'Y'
                                     WHERE 1 = 1
                                       AND D.ATTRIBUTE3 IN ('40','82')
                                       AND F.MEASURE = CASE WHEN NVL(S.VMI_YN, 'N') = 'Y' THEN 'VMI_In_Req' ELSE 'MKT_FCST' END
                                    ) DE
                                    LEFT OUTER JOIN (
                                                    SELECT A.DIVISION_ID, A.SCM_SITE_ID, B.ITEM_ID, B.PROJECT_CODE, C.PRIORITY ,C.SALES_SITE_ID, SUBSTR(PLANT_SITE_ID, -1) PLANT_TYPE
                                                      FROM SCM_MST_SITE A
                                                         , SCM_MST_SITE_ITEM B
                                                         , SCM_MST_SITE_ITEM_PRIORITY C
                                                         , SCM_MST_DIVISION D
                                                     WHERE A.DIVISION_ID  = B.DIVISION_ID
                                                       AND A.SCM_SITE_ID  = B.SCM_SITE_ID
                                                       AND B.DIVISION_ID  = C.DIVISION_ID
                                                       AND B.SCM_SITE_ID  = C.PLANT_SITE_ID
                                                       AND B.PROJECT_CODE = C.PROJECT_CODE
                                                       AND B.ITEM_ID      = C.ITEM_ID
                                                       AND A.DIVISION_ID  = D.DIVISION_ID
                                                       AND A.VALID_YN     = 'Y'
                                                       AND B.VALID_YN     = 'Y'
                                                       AND C.VALID_YN     = 'Y'
                                                       AND A.SITE_TYPE    = 'PLANT'
                                                       AND D.ATTRIBUTE3  IN ('40','82')
                                                    ) SI
                                 ON DE.DIVISION_ID  = SI.DIVISION_ID
                                AND DE.ITEM_ID      = SI.ITEM_ID
                                    LEFT OUTER JOIN (
                                                    SELECT DIVISION_ID, SCM_SITE_ID, COUNTRY, CITY
                                                      FROM SCM_MST_SITE A
                                                     WHERE A.VALID_YN = 'Y'
                                                    ) F_CI
                                 ON DE.DIVISION_ID = F_CI.DIVISION_ID AND SI.SCM_SITE_ID = F_CI.SCM_SITE_ID
                                    LEFT OUTER JOIN (
                                                    SELECT DIVISION_ID, SCM_SITE_ID,COUNTRY,CITY
                                                      FROM SCM_MST_SITE A
                                                     WHERE A.VALID_YN = 'Y'
                                                    ) T_CI
                                 ON DE.DIVISION_ID = T_CI.DIVISION_ID AND DE.SCM_SITE_ID = T_CI.SCM_SITE_ID
                             ) T
                             LEFT JOIN (
                                       SELECT DISTINCT FROM_COUNTRY, FROM_CITY, TO_COUNTRY, TO_CITY, TRANSPORT_MODE
                                         FROM SCP_MST_DISTRIBUTION_ROUTE
                                        WHERE VALID_YN ='Y'
                                       ) U
                            ON T.FROM_COUNTRY = U.FROM_COUNTRY
                           AND T.FROM_CITY    = U.FROM_CITY
                           AND T.TO_COUNTRY   = U.TO_COUNTRY
                           AND T.TO_CITY      = U.TO_CITY
                       UNION ALL
                        /* 2-1. # Div = 81, BOD Requied - VMI = Y and scp_mst_bod not exists DAP raw insert.project_code, sales_site_id Join */
                      SELECT A.DIVISION_ID, A.TO_SITE, A.CUSTOMER, 'DAP' INCOTERMS, A.FROM_SITE, A.FROM_COUNTRY, A.FROM_CITY, A.TO_COUNTRY, A.TO_CITY, A.TRANSPORT_MODE
                            ,CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE
                        FROM (
                             SELECT T.DIVISION_ID, T.TO_SITE, T.CUSTOMER, T.INCOTERMS, T.FROM_SITE, T.FROM_COUNTRY, T.FROM_CITY, T.TO_COUNTRY, T.TO_CITY, U.TRANSPORT_MODE
                                   ,NULL CREATED_BY, NULL CREATION_DATE, NULL LAST_UPDATED_BY, NULL LAST_UPDATE_DATE
                               FROM (
                                    SELECT DISTINCT DE.DIVISION_ID, DE.SCM_SITE_ID AS TO_SITE,  DE.CUSTOMER, DE.INCOTERMS, SI.SCM_SITE_ID AS FROM_SITE
                                         , F_CI.COUNTRY  AS FROM_COUNTRY
                                         , F_CI.CITY     AS FROM_CITY
                                         , T_CI.COUNTRY  AS TO_COUNTRY
                                         , T_CI.CITY     AS TO_CITY
                                      FROM (
                                           SELECT F.DIVISION_ID, F.SCM_SITE_ID, M.END_CUSTOMER AS CUSTOMER, F.INCOTERMS, F.PROJECT_CODE, F.ITEM_ID
                                             FROM DM_PLN_MKT_FCST F
                                                  JOIN SCM_MST_DIVISION D
                                               ON F.DIVISION_ID = D.DIVISION_ID
                                                  JOIN SCM_MST_SITE M
                                               ON F.DIVISION_ID = M.DIVISION_ID
                                              AND F.SCM_SITE_ID = M.SCM_SITE_ID
                                              AND M.VMI_YN = 'Y'
                                                  LEFT JOIN SCM_MST_SITE S
                                               ON S.DIVISION_ID=F.DIVISION_ID AND S.SCM_SITE_ID=F.SCM_SITE_ID AND S.VMI_YN='Y'
                                            WHERE 1 = 1
                                              AND D.ATTRIBUTE3 = '81'
                                              AND F.MEASURE = CASE WHEN NVL(S.VMI_YN, 'N') = 'Y' THEN 'VMI_In_Req' ELSE 'MKT_FCST' END
                                           ) DE
                                           LEFT OUTER JOIN (
                                                           SELECT A.DIVISION_ID, A.SCM_SITE_ID, B.ITEM_ID, B.PROJECT_CODE, C.PRIORITY ,C.SALES_SITE_ID, SUBSTR(PLANT_SITE_ID, -1) PLANT_TYPE
                                                             FROM SCM_MST_SITE A
                                                                , SCM_MST_SITE_ITEM B
                                                                , SCM_MST_SITE_ITEM_PRIORITY C
                                                                , SCM_MST_DIVISION D
                                                            WHERE A.DIVISION_ID  = B.DIVISION_ID
                                                              AND A.SCM_SITE_ID  = B.SCM_SITE_ID
                                                              AND B.DIVISION_ID  = C.DIVISION_ID
                                                              AND B.SCM_SITE_ID  = C.PLANT_SITE_ID
                                                              AND B.PROJECT_CODE = C.PROJECT_CODE
                                                              AND B.ITEM_ID      = C.ITEM_ID
                                                              AND A.DIVISION_ID  = D.DIVISION_ID
                                                              AND A.VALID_YN     = 'Y'
                                                              AND B.VALID_YN     = 'Y'
                                                              AND C.VALID_YN     = 'Y'
                                                              AND A.SITE_TYPE    = 'PLANT'
                                                              AND D.ATTRIBUTE3   = '81'
                                                           ) SI
                                        ON DE.DIVISION_ID  = SI.DIVISION_ID
                                       AND ((SI.PLANT_TYPE  != 'E' AND DE.PROJECT_CODE = SI.PROJECT_CODE  AND DE.SCM_SITE_ID  = SI.SALES_SITE_ID) OR (SI.PLANT_TYPE = 'E'))
                                       AND DE.ITEM_ID      = SI.ITEM_ID
                                           LEFT OUTER JOIN (
                                                           SELECT DIVISION_ID, SCM_SITE_ID,COUNTRY,CITY
                                                             FROM SCM_MST_SITE A
                                                            WHERE A.VALID_YN = 'Y'
                                                           ) F_CI
                                        ON DE.DIVISION_ID = F_CI.DIVISION_ID AND SI.SCM_SITE_ID = F_CI.SCM_SITE_ID
                                           LEFT OUTER JOIN (
                                                           SELECT DIVISION_ID, SCM_SITE_ID,COUNTRY,CITY
                                                             FROM SCM_MST_SITE A
                                                            WHERE A.VALID_YN = 'Y'
                                                           ) T_CI
                                        ON DE.DIVISION_ID = T_CI.DIVISION_ID AND DE.SCM_SITE_ID = T_CI.SCM_SITE_ID
                                    ) T
                                    LEFT JOIN (
                                              SELECT DISTINCT FROM_COUNTRY, FROM_CITY, TO_COUNTRY, TO_CITY, TRANSPORT_MODE
                                                FROM SCP_MST_DISTRIBUTION_ROUTE
                                               WHERE VALID_YN ='Y'
                                              ) U
                                 ON T.FROM_COUNTRY = U.FROM_COUNTRY
                                AND T.FROM_CITY    = U.FROM_CITY
                                AND T.TO_COUNTRY   = U.TO_COUNTRY
                                AND T.TO_CITY      = U.TO_CITY
                             ) A
                       WHERE NOT EXISTS (
                                        SELECT 1
                                          FROM (
                                               SELECT DISTINCT A.DIVISION_ID, A.FROM_SITE, A.TO_SITE, B.TRANSPORT_MODE
                                                 FROM SCP_MST_BOD A
                                                      INNER JOIN SCP_MST_BOD_V B
                                                   ON A.DIVISION_ID  = B.DIVISION_ID
                                                  AND A.BOD_ID       = B.BOD_ID
                                                  AND A.FROM_SITE    = B.FROM_SITE
                                                  AND A.TO_SITE      = B.TO_SITE
                                                  AND A.INCOTERMS    = B.INCOTERMS
                                                WHERE A.INCOTERMS    = 'DAP'
                                              ) B
                                         WHERE A.DIVISION_ID      = B.DIVISION_ID
                                           AND A.FROM_SITE        = B.FROM_SITE
                                           AND A.TO_SITE          = B.TO_SITE
                                           AND A.TRANSPORT_MODE   = B.TRANSPORT_MODE
                                        )
                       UNION ALL
                        /* 2-2. # Div = 40,82, BOD Requied - VMI = Y and scp_mst_bod not exists DAP raw insert. project_code, sales_site_id NOT Join */
                      SELECT A.DIVISION_ID, A.TO_SITE, A.CUSTOMER, 'DAP' INCOTERMS, A.FROM_SITE, A.FROM_COUNTRY, A.FROM_CITY, A.TO_COUNTRY, A.TO_CITY, A.TRANSPORT_MODE
                            ,CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE
                        FROM (
                             SELECT T.DIVISION_ID, T.TO_SITE, T.CUSTOMER, T.INCOTERMS, T.FROM_SITE, T.FROM_COUNTRY, T.FROM_CITY, T.TO_COUNTRY, T.TO_CITY, U.TRANSPORT_MODE
                                   ,NULL CREATED_BY, NULL CREATION_DATE, NULL LAST_UPDATED_BY, NULL LAST_UPDATE_DATE
                               FROM (
                                    SELECT DISTINCT DE.DIVISION_ID, DE.SCM_SITE_ID AS TO_SITE,  DE.CUSTOMER, DE.INCOTERMS, SI.SCM_SITE_ID AS FROM_SITE
                                         , F_CI.COUNTRY  AS FROM_COUNTRY
                                         , F_CI.CITY     AS FROM_CITY
                                         , T_CI.COUNTRY  AS TO_COUNTRY
                                         , T_CI.CITY     AS TO_CITY
                                      FROM (
                                           SELECT  F.DIVISION_ID, F.SCM_SITE_ID, M.END_CUSTOMER AS CUSTOMER, F.INCOTERMS, F.PROJECT_CODE, F.ITEM_ID
                                             FROM DM_PLN_MKT_FCST F
                                                  JOIN SCM_MST_DIVISION D
                                               ON F.DIVISION_ID = D.DIVISION_ID
                                                  JOIN SCM_MST_SITE M
                                               ON F.DIVISION_ID = M.DIVISION_ID
                                              AND F.SCM_SITE_ID = M.SCM_SITE_ID
                                              AND M.VMI_YN = 'Y'
                                                  LEFT JOIN SCM_MST_SITE S
                                               ON S.DIVISION_ID=F.DIVISION_ID
                                              AND S.SCM_SITE_ID=F.SCM_SITE_ID
                                              AND S.VMI_YN='Y'
                                            WHERE 1 = 1
                                              AND D.ATTRIBUTE3 IN ('40','82')
                                              AND F.MEASURE = CASE WHEN NVL(S.VMI_YN, 'N') = 'Y' THEN 'VMI_In_Req' ELSE 'MKT_FCST' END
                                           ) DE
                                           LEFT OUTER JOIN (
                                                           SELECT A.DIVISION_ID, A.SCM_SITE_ID, B.ITEM_ID, B.PROJECT_CODE, C.PRIORITY ,C.SALES_SITE_ID, SUBSTR(PLANT_SITE_ID, -1) PLANT_TYPE
                                                             FROM SCM_MST_SITE A
                                                                , SCM_MST_SITE_ITEM B
                                                                , SCM_MST_SITE_ITEM_PRIORITY C
                                                                , SCM_MST_DIVISION D
                                                            WHERE A.DIVISION_ID  = B.DIVISION_ID
                                                              AND A.SCM_SITE_ID  = B.SCM_SITE_ID
                                                              AND B.DIVISION_ID  = C.DIVISION_ID
                                                              AND B.SCM_SITE_ID  = C.PLANT_SITE_ID
                                                              AND B.PROJECT_CODE = C.PROJECT_CODE
                                                              AND B.ITEM_ID      = C.ITEM_ID
                                                              AND A.DIVISION_ID  = D.DIVISION_ID
                                                              AND A.VALID_YN     = 'Y'
                                                              AND B.VALID_YN     = 'Y'
                                                              AND C.VALID_YN     = 'Y'
                                                              AND A.SITE_TYPE    = 'PLANT'
                                                              AND D.ATTRIBUTE3  IN ('40','82')
                                                           ) SI
                                        ON DE.DIVISION_ID  = SI.DIVISION_ID
                                       AND DE.ITEM_ID      = SI.ITEM_ID
                                           LEFT OUTER JOIN (
                                                           SELECT DIVISION_ID, SCM_SITE_ID,COUNTRY,CITY
                                                             FROM SCM_MST_SITE A
                                                            WHERE A.VALID_YN = 'Y'
                                                           ) F_CI
                                        ON DE.DIVISION_ID = F_CI.DIVISION_ID AND SI.SCM_SITE_ID = F_CI.SCM_SITE_ID
                                           LEFT OUTER JOIN (
                                                           SELECT DIVISION_ID, SCM_SITE_ID,COUNTRY,CITY
                                                             FROM SCM_MST_SITE A
                                                            WHERE A.VALID_YN = 'Y'
                                                           ) T_CI
                                        ON DE.DIVISION_ID = T_CI.DIVISION_ID AND DE.SCM_SITE_ID = T_CI.SCM_SITE_ID
                                    ) T
                                    LEFT JOIN (
                                              SELECT DISTINCT FROM_COUNTRY, FROM_CITY, TO_COUNTRY, TO_CITY, TRANSPORT_MODE
                                                FROM SCP_MST_DISTRIBUTION_ROUTE
                                               WHERE VALID_YN ='Y'
                                              ) U
                                 ON T.FROM_COUNTRY = U.FROM_COUNTRY
                                AND T.FROM_CITY    = U.FROM_CITY
                                AND T.TO_COUNTRY   = U.TO_COUNTRY
                                AND T.TO_CITY      = U.TO_CITY
                             ) A
                       WHERE NOT EXISTS (
                                        SELECT 1
                                          FROM (
                                               SELECT DISTINCT A.DIVISION_ID, A.FROM_SITE, A.TO_SITE, B.TRANSPORT_MODE
                                                 FROM SCP_MST_BOD A
                                                      INNER JOIN SCP_MST_BOD_V B
                                                   ON A.DIVISION_ID = B.DIVISION_ID
                                                  AND A.BOD_ID = B.BOD_ID
                                                  AND A.FROM_SITE = B.FROM_SITE
                                                  AND A.TO_SITE = B.TO_SITE
                                                  AND A.INCOTERMS = B.INCOTERMS
                                                WHERE A.INCOTERMS = 'DAP'
                                               ) B
                                         WHERE A.DIVISION_ID    =  B.DIVISION_ID
                                           AND A.FROM_SITE      =  B.FROM_SITE
                                           AND A.TO_SITE        =  B.TO_SITE
                                           AND A.TRANSPORT_MODE =  B.TRANSPORT_MODE
                                        )
                       UNION ALL
                      /*  3. BOD Completed - BOD Master */
                      SELECT A.DIVISION_ID, A.TO_SITE
                            ,(SELECT END_CUSTOMER FROM SCM_MST_SITE WHERE DIVISION_ID = A.DIVISION_ID AND SCM_SITE_ID = A.TO_SITE) AS CUSTOMER
                            ,A.INCOTERMS, A.FROM_SITE
                            ,F_CI.COUNTRY AS FROM_COUNTRY
                            ,F_CI.CITY    AS FROM_CITY
                            ,T_CI.COUNTRY AS TO_COUNTRY
                            ,T_CI.CITY    AS TO_CITY
                            ,RO.TRANSPORT_MODE
                            ,A.CREATED_BY,A.CREATION_DATE, A.LAST_UPDATED_BY,A.LAST_UPDATE_DATE
                        FROM SCP_MST_BOD A
                             INNER JOIN SCP_MST_DISTRIBUTION_ROUTE RO
                          ON A.ROUTE_ID = RO.ROUTE_ID
                             LEFT OUTER JOIN SCM_MST_SITE F_CI
                          ON F_CI.DIVISION_ID = A.DIVISION_ID AND F_CI.SCM_SITE_ID = A.FROM_SITE AND F_CI.VALID_YN = 'Y'
                             LEFT OUTER JOIN SCM_MST_SITE T_CI
                          ON T_CI.SCM_SITE_ID = A.TO_SITE    AND T_CI.VALID_YN = 'Y'
                       WHERE A.ATTRIBUTE2 <= TO_CHAR(SYSDATE, 'YYYYMMDD')
                         AND A.ATTRIBUTE3 >= TO_CHAR(SYSDATE, 'YYYYMMDD')
                       UNION ALL
                      /* 4. BOD Required - VMI = N -> Y Change and scp_mst_bod not exists DAP raw insert. */
                       SELECT A.DIVISION_ID, A.TO_SITE
                             ,(SELECT END_CUSTOMER FROM SCM_MST_SITE WHERE DIVISION_ID = A.DIVISION_ID AND SCM_SITE_ID = A.TO_SITE) AS CUSTOMER
                             ,'DAP' INCOTERMS, A.FROM_SITE
                             ,FROM_COUNTRY
                             ,FROM_CITY
                             ,TO_COUNTRY
                             ,TO_CITY
                             ,TRANSPORT_MODE
                             ,NULL CREATED_BY,NULL CREATION_DATE, NULL LAST_UPDATED_BY,NULL LAST_UPDATE_DATE
                         FROM (
                              SELECT A.DIVISION_ID, A.TO_SITE
                                    ,(SELECT END_CUSTOMER FROM SCM_MST_SITE WHERE DIVISION_ID = A.DIVISION_ID AND SCM_SITE_ID = A.TO_SITE) AS CUSTOMER
                                    ,A.INCOTERMS, A.FROM_SITE
                                    ,F_CI.COUNTRY AS FROM_COUNTRY
                                    ,F_CI.CITY    AS FROM_CITY
                                    ,T_CI.COUNTRY AS TO_COUNTRY
                                    ,T_CI.CITY    AS TO_CITY
                                    ,RO.TRANSPORT_MODE
                                    ,A.CREATED_BY,A.CREATION_DATE, A.LAST_UPDATED_BY,A.LAST_UPDATE_DATE
                                FROM SCP_MST_BOD A
                                     INNER JOIN SCP_MST_DISTRIBUTION_ROUTE RO
                                  ON A.ROUTE_ID = RO.ROUTE_ID
                                     LEFT OUTER JOIN SCM_MST_SITE F_CI
                                  ON F_CI.DIVISION_ID = A.DIVISION_ID AND F_CI.SCM_SITE_ID = A.FROM_SITE AND F_CI.VALID_YN = 'Y'
                                     LEFT OUTER JOIN SCM_MST_SITE T_CI
                                  ON T_CI.SCM_SITE_ID = A.TO_SITE   AND T_CI.VALID_YN = 'Y'
                               WHERE A.ATTRIBUTE2 <= TO_CHAR(SYSDATE, 'YYYYMMDD')
                                 AND A.ATTRIBUTE3 >= TO_CHAR(SYSDATE, 'YYYYMMDD')
                              ) A
                              INNER JOIN SCM_MST_SITE C
                           ON A.DIVISION_ID = C.DIVISION_ID AND A.TO_SITE = C.SCM_SITE_ID
                        WHERE C.VMI_YN = 'Y'
                          AND INCOTERMS != 'DAP'
                          AND NOT EXISTS (
                                         SELECT 1
                                           FROM (
                                                SELECT DISTINCT A.DIVISION_ID, A.FROM_SITE, A.TO_SITE, B.TRANSPORT_MODE
                                                  FROM SCP_MST_BOD A
                                                       INNER JOIN SCP_MST_BOD_V B
                                                    ON A.DIVISION_ID = B.DIVISION_ID
                                                   AND A.BOD_ID = B.BOD_ID
                                                   AND A.FROM_SITE = B.FROM_SITE
                                                   AND A.TO_SITE = B.TO_SITE
                                                   AND A.INCOTERMS = B.INCOTERMS
                                                 WHERE A.INCOTERMS = 'DAP'
                                                ) B
                                                INNER JOIN SCM_MST_SITE C
                                             ON A.DIVISION_ID = C.DIVISION_ID AND B.TO_SITE = C.SCM_SITE_ID
                                          WHERE C.VMI_YN       =  'Y'
                                            AND A.FROM_SITE      =  B.FROM_SITE
                                            AND A.TO_SITE        =  B.TO_SITE
                                            AND A.TRANSPORT_MODE =  B.TRANSPORT_MODE
                                         )
                      ) MA
                      /* bo table - Trasport Mode Add  */
                      LEFT OUTER JOIN (
                                      SELECT A.*, B.TRANSPORT_MODE
                                        FROM SCP_MST_BOD A
                                             INNER JOIN SCP_MST_DISTRIBUTION_ROUTE B
                                          ON A.ROUTE_ID = B.ROUTE_ID
                                      ) BO
                   ON BO.DIVISION_ID    = MA.DIVISION_ID
                  AND BO.TO_SITE        = MA.TO_SITE
                  AND BO.INCOTERMS      = MA.INCOTERMS
                  AND BO.FROM_SITE      = MA.FROM_SITE
                  AND BO.TRANSPORT_MODE = MA.TRANSPORT_MODE
                 /* ro table - Distribution Route Add */
                      LEFT OUTER JOIN SCP_MST_DISTRIBUTION_ROUTE RO
                   ON BO.ROUTE_ID       = RO.ROUTE_ID
                      INNER JOIN GT_SKBBR_PIVOT_FROM FR
                   ON FR.SCM_SITE_ID    = MA.FROM_SITE
                      INNER JOIN GT_SKBBR_PIVOT_TO TR
                   ON TR.SCM_SITE_ID    = MA.TO_SITE
                      INNER JOIN SCM_ADM_LOOKUP_MASTER_DETAIL UP
                   ON UP.LOOKUP_TYPE    = 'INCOTERMS'
                  AND UP.VALID_YN       = 'Y'
                  AND UP.SEGMENT1       = MA.INCOTERMS
                      JOIN SCM_MST_DIVISION D
                   ON MA.DIVISION_ID    = D.DIVISION_ID

                WHERE 1 = 1
                /* R : Required */
                  AND BO.ROUTE_ID IS NULL
                /* 조회조건 */
                  AND D.ATTRIBUTE3 IN ('40','81','82')
               ) T

         /* 법인간 거래 - 실제 매출 Incoterms 적용 */
               LEFT OUTER JOIN SCP_MST_BOD_V  S
            ON S.DIVISION_ID    = T.DIVISION_ID
           AND S.FROM_SITE      = T.FROM_SITE
           AND S.TO_SITE        = T.TO_SITE
           AND (S.INCOTERMS     = T.INCOTERMS OR S.SSP_INCOTERMS  = T.INCOTERMS)

         /* From Site가 외주 이고 오른쪽 끝이 'A'(Cell) 인건은 Required에서 보여주지 않음.  Completed 에서는 공장간 이동 등록된것 보여야 함 */
         WHERE NOT EXISTS (
                          SELECT 1
                            FROM SCM_MST_SITE S
                           WHERE S.DIVISION_ID = T.DIVISION_ID AND S.SCM_SITE_ID = T.FROM_SITE AND S.VALID_YN = 'Y' AND S.OSP_YN = 'Y' AND S.OPERATION_GROUP = 'A'
                          )
         ;
        /* ----------------------------------------------------------------------------------------------------------- */
        /* 2. SSP_KPI_ASA_AUTO_SO_APPLY */
        /* ----------------------------------------------------------------------------------------------------------- */

        INSERT INTO SSP_KPI_BR_BOD_REGISTRATION (
                 YYYYMMDD
                ,YYYYMM
                ,WEEK_NAME
                ,DIVISION_ID
                ,FROM_SITE
                ,FROM_CITY
                ,TO_SITE
                ,TO_CITY
                ,VMI_YN
                ,INCOTERMS
                ,TRANSPORT_MODE
                ,ROUTE_CNT
                ,CUSTOMER
                ,CREATED_BY
                ,CREATION_DATE
                ,LAST_UPDATED_BY
                ,LAST_UPDATE_DATE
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
          )
          SELECT A.YYYYMMDD
                ,C.BASIS_YYYYMM /* YYYYMM */
                ,C.WEEK_NAME
                ,A.DIVISION_ID
                ,A.FROM_SITE
                ,A.FROM_CITY
                ,A.TO_SITE
                ,A.TO_CITY
                ,A.VMI_YN
                ,A.INCOTERMS
                ,A.TRANSPORT_MODE
                ,A.ROUTE_CNT
                ,A.CUSTOMER
                ,V_BATCH_USER /* CREATED_BY */
                ,SYSDATE /* CREATION_DATE */
                ,V_BATCH_USER /* LAST_UPDATED_BY */
                ,SYSDATE /* LAST_UPDATE_DATE */
                ,C.ISO_YYYYWW /* ATTRIBUTE1 */
                ,NULL /* ATTRIBUTE2 */
                ,NULL /* ATTRIBUTE3 */
                ,NULL /* ATTRIBUTE4 */
                ,NULL /* ATTRIBUTE5 */
                ,NULL /* ATTRIBUTE6 */
                ,NULL /* ATTRIBUTE7 */
                ,NULL /* ATTRIBUTE8 */
                ,NULL /* ATTRIBUTE9 */
                ,NULL /* ATTRIBUTE10 */
          FROM GT_SKBBR_BOD_REGISTRATION A
               JOIN SCM_SYS_CALENDAR_M C
            ON C.BASIS_YYYYMMDD = A.YYYYMMDD
          ;


        /* --------------------------------------------------------- */
        /* 실행 Logic END -- */
        /* --------------------------------------------------------- */
        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
            COMMIT;
        END IF;


        /* TXN LOG */
        V_LOG_TYPE := 'TXN'; /* ▶ 로그타입 */
        N_LOG_COUNT := 1;
        V_LOG_MESSAGE := 'INSERT INTO '||V_TABLE_ID;
        V_DESCRIPTION := 'Process Complete...' || ':' || TO_CHAR(D_EVENT_DATE, 'YYYYMMDD');
        D_EVENT_DATE :=  SYSDATE;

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

            V_DESCRIPTION := V_PROGRAM_NAME || 'ERROR_LINE : ' || SUBSTR(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 400);
            D_EVENT_DATE := SYSDATE;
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
    V_LOG_TYPE := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := '[' || '][' || V_EXEC_TIME || ']';
    D_EVENT_DATE := SYSDATE  ;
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
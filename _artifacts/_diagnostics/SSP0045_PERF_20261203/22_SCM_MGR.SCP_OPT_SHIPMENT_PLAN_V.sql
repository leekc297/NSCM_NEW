WITH TO_SITE_TYPE AS
     (  /* 도착지 사이트 유형 대표값 — SEMI_YN 판정(PLANT='Y') */
      SELECT S.SCM_SITE_ID
           , MAX(S.SITE_TYPE)                    AS SITE_TYPE
        FROM SCM_MST_SITE                   S
       GROUP BY S.SCM_SITE_ID
     )
   , ORIGIN_SITE AS
     (  /* 사이트 대표(최소) 소속 사업부 — FG 적재 10항 MIN(DIVISION_ID) 산식 동형 (전극 가상 사업부용) */
      SELECT S.SCM_SITE_ID
           , MIN(S.DIVISION_ID)                  AS MIN_DIVISION_ID
        FROM SCM_MST_SITE                   S
       WHERE S.VALID_YN                     = 'Y'
       GROUP BY S.SCM_SITE_ID
     )
   , OWN_SITE AS
     (  /* 사이트×사업부 소속 쌍 — 비전극 사업부는 자기 사업부 소속일 때만 ORIGIN 부여 */
      SELECT S.SCM_SITE_ID
           , S.DIVISION_ID
        FROM SCM_MST_SITE                   S
       WHERE S.VALID_YN                     = 'Y'
       GROUP BY S.SCM_SITE_ID
           , S.DIVISION_ID
     )
   , FINAL_ITEM AS
     (  /* 품목 원장 — ELECTRODE_TYPE 복원 (FG 적재 10항·생산계획 뷰 선례와 동일 원천) */
      SELECT I.ITEM_ID
           , MAX(I.ELECTRODE_TYPE)               AS ELECTRODE_TYPE
        FROM SCP_MST_FINAL_ITEM_V           I
       GROUP BY I.ITEM_ID
     )
   , SIPM AS
     (  /* 통합 Dataset 출하 → 오더 그레인 집계 (신형식 PLAN_ID 런만) */
      SELECT M.PLAN_ID                           AS OPT_PLAN_ID
           , M.PLAN_START_YYYYMMDD
           , M.DIVISION_ID
           , M.ORDER_ID
           , M.FROM_SITE_ID
           , M.TO_SITE_ID
           , M.ITEM_ID
           , M.INCOTERMS
           , M.BOD_ID
           , M.TRANSPORT_MODE
           , M.OPERATION_GROUP
           , M.DEPARTURE_DATE
           , M.ARRIVAL_DATE
           , CASE WHEN UPPER(NVL(MAX(M.ATTRIBUTE1), '-')) LIKE '%SHIP_REQ%'
                  THEN 'SHIP_REQ'
                  ELSE 'SHIP_PLAN'
             END                                 AS MEASURE
           , MAX(M.PROJECT_CODE)                 AS PROJECT_CODE
           , SUM(M.QTY)                          AS QTY
           , MAX(M.CREATED_BY)                   AS CREATED_BY
           , MAX(M.CREATION_DATE)                AS CREATION_DATE
           , MAX(M.LAST_UPDATED_BY)              AS LAST_UPDATED_BY
           , MAX(M.LAST_UPDATE_DATE)             AS LAST_UPDATE_DATE
        FROM SCP_EGN_OTPT_SIPM_M            M
       WHERE REGEXP_LIKE(REGEXP_SUBSTR(M.PLAN_ID, '[^-]+$'), '^[0-9]+$')   /* 신형식(SEQ 숫자) 런만 */
       GROUP BY M.PLAN_ID
           , M.PLAN_START_YYYYMMDD
           , M.DIVISION_ID
           , M.ORDER_ID
           , M.FROM_SITE_ID
           , M.TO_SITE_ID
           , M.ITEM_ID
           , M.INCOTERMS
           , M.BOD_ID
           , M.TRANSPORT_MODE
           , M.OPERATION_GROUP
           , M.DEPARTURE_DATE
           , M.ARRIVAL_DATE
     )
SELECT CAST(A.DIVISION_ID || '::WEEKLY' AS VARCHAR2(50 CHAR))                              AS MASTER_ID
     , CAST(P.PLAN_ID AS VARCHAR2(30 CHAR))                                                AS PLAN_ID
     , CAST(CASE WHEN P.PLAN_ID IS NULL
                 THEN NULL
                 ELSE P.PLAN_ID || '::' || REGEXP_SUBSTR(A.OPT_PLAN_ID, '([^-]+)-[^-]+$', 1, 1, NULL, 1)
                                || '::' || REGEXP_SUBSTR(A.OPT_PLAN_ID, '[^-]+$')
            END AS VARCHAR2(30 CHAR))                                                      AS OUT_VERSION_ID
     , CAST(A.DIVISION_ID AS VARCHAR2(30 CHAR))                                            AS DIVISION_ID
     , CAST(A.PLAN_START_YYYYMMDD AS VARCHAR2(8 CHAR))                                     AS PLAN_START_YYYYMMDD
     , CAST(REGEXP_SUBSTR(A.OPT_PLAN_ID, '([^-]+)-[^-]+$', 1, 1, NULL, 1) AS VARCHAR2(50 CHAR)) AS PLAN_TYPE
     , CAST(TO_NUMBER(REGEXP_SUBSTR(A.OPT_PLAN_ID, '[^-]+$')) AS NUMBER(19,0))             AS SEQ
     , CAST(NVL(A.OPERATION_GROUP, '-') AS VARCHAR2(10 CHAR))                              AS OPERATION_GROUP
     , CAST(NVL(A.PROJECT_CODE, '-') AS VARCHAR2(50 CHAR))                                 AS PROJECT_CODE
     , CAST(A.ITEM_ID AS VARCHAR2(50 CHAR))                                                AS ITEM_ID
     , CAST(NVL(A.TO_SITE_ID, '-') AS VARCHAR2(30 CHAR))                                   AS TO_SITE
     , CAST(A.INCOTERMS AS VARCHAR2(10 CHAR))                                              AS INCOTERMS
     , CAST(NULL AS VARCHAR2(20 CHAR))                                                     AS FCST_TYPE      /* AS-IS 원장 실측 전건 빈값 */
     , CAST(NULL AS VARCHAR2(3 CHAR))                                                      AS DOM_EXP        /* AS-IS 원장 실측 전건 빈값 */
     , CAST(NVL(A.FROM_SITE_ID, '-') AS VARCHAR2(30 CHAR))                                 AS FROM_SITE
     , CAST(A.BOD_ID AS VARCHAR2(150 CHAR))                                                AS BOD_ID
     , CAST(A.MEASURE AS VARCHAR2(50 CHAR))                                                AS MEASURE
     , CAST(NULL AS DATE)                                                                  AS LPST           /* AS-IS 원장 실측 전건 빈값 */
     , CAST(NULL AS DATE)                                                                  AS EPST           /* AS-IS 원장 실측 전건 빈값 */
     , CAST(A.DEPARTURE_DATE AS VARCHAR2(8 CHAR))                                          AS YYYYMMDD
     , CAST(NULL AS NUMBER(20,10))                                                         AS OPERATION_QTY  /* 통합 Dataset 미보유(생산투입수량) — 산 소비처 0 실측 */
     , CAST(CASE WHEN A.MEASURE = 'SHIP_REQ'  THEN A.QTY END AS NUMBER(20,10))             AS ALLOCATION_QTY /* AS-IS : SHIP_REQ 행만 적재 */
     , CAST(CASE WHEN A.MEASURE = 'SHIP_PLAN' THEN A.QTY END AS NUMBER(20,10))             AS COMPLETE_QTY   /* AS-IS : SHIP_PLAN 행만 적재 = 페깅합(실측 전건 일치) */
     , CAST(A.ORDER_ID AS VARCHAR2(2000 CHAR))                                             AS ORDER_ID
     , TO_DATE(A.DEPARTURE_DATE, 'YYYYMMDD')                                               AS START_TIME     /* 출발일 (AS-IS 는 시각 포함 — 산 소비처 전부 일자만 사용) */
     , TO_DATE(A.ARRIVAL_DATE, 'YYYYMMDD')                                                 AS END_TIME       /* 도착일 */
     , CAST(NULL AS VARCHAR2(1000 CHAR))                                                   AS ENG_DEMAND_ID
     , CAST('-' AS VARCHAR2(1000 CHAR))                                                    AS ORG_DEMAND_ID  /* AS-IS 원장 실측 전건 '-' */
     , CAST(NULL AS VARCHAR2(10 CHAR))                                                     AS POL            /* AS-IS 원장 실측 전건 빈값 */
     , CAST(NULL AS VARCHAR2(10 CHAR))                                                     AS POD            /* AS-IS 원장 실측 전건 빈값 */
     , CAST(A.TRANSPORT_MODE AS VARCHAR2(50 CHAR))                                         AS TRANSPORT_MODE
     , CAST(NULL AS VARCHAR2(50 CHAR))                                                     AS DEMAND_TYPE    /* AS-IS 원장 실측 전건 빈값 */
     , CAST(NULL AS VARCHAR2(10 CHAR))                                                     AS ASSIGN_TYPE    /* AS-IS 원장 실측 전건 빈값 */
     , CAST(A.CREATED_BY AS VARCHAR2(150 CHAR))                                            AS CREATED_BY
     , CAST(A.CREATION_DATE AS DATE)                                                       AS CREATION_DATE
     , CAST(A.LAST_UPDATED_BY AS VARCHAR2(150 CHAR))                                       AS LAST_UPDATED_BY
     , CAST(A.LAST_UPDATE_DATE AS DATE)                                                    AS LAST_UPDATE_DATE
     , CAST(NULL AS VARCHAR2(150 CHAR))                                                    AS ATTRIBUTE1
     , CAST(NULL AS VARCHAR2(150 CHAR))                                                    AS ATTRIBUTE2
     , CAST(NULL AS VARCHAR2(150 CHAR))                                                    AS ATTRIBUTE3
     , CAST(NULL AS VARCHAR2(150 CHAR))                                                    AS ATTRIBUTE4
     , CAST(NULL AS VARCHAR2(150 CHAR))                                                    AS ATTRIBUTE5
     , CAST(NULL AS VARCHAR2(150 CHAR))                                                    AS ATTRIBUTE6
     , CAST(NULL AS VARCHAR2(150 CHAR))                                                    AS ATTRIBUTE7
     , CAST(NULL AS VARCHAR2(150 CHAR))                                                    AS ATTRIBUTE8
     , CAST(NULL AS VARCHAR2(150 CHAR))                                                    AS ATTRIBUTE9
     , CAST(NULL AS VARCHAR2(150 CHAR))                                                    AS ATTRIBUTE10
     , CAST(NULL AS VARCHAR2(150 CHAR))                                                    AS ATTRIBUTE11
     , CAST(NULL AS VARCHAR2(150 CHAR))                                                    AS ATTRIBUTE12
     , CAST(NULL AS VARCHAR2(150 CHAR))                                                    AS ATTRIBUTE13
     , CAST(NULL AS VARCHAR2(150 CHAR))                                                    AS ATTRIBUTE14
     , CAST(NULL AS VARCHAR2(150 CHAR))                                                    AS ATTRIBUTE15
     , CAST(CASE WHEN TS.SITE_TYPE = 'PLANT' THEN 'Y' ELSE 'N' END AS VARCHAR2(1 CHAR))    AS SEMI_YN        /* 도착지 PLANT=반제품 (AS-IS 전수 실측 규칙) */
     , CAST(CASE WHEN DM.ATTRIBUTE3 = 'EE' THEN OT.MIN_DIVISION_ID ELSE OWT.DIVISION_ID END AS VARCHAR2(30 CHAR))  AS ORIGIN_TO_DIVISION_ID
     , CAST(CASE WHEN DM.ATTRIBUTE3 = 'EE' THEN OF2.MIN_DIVISION_ID ELSE OWF.DIVISION_ID END AS VARCHAR2(30 CHAR)) AS ORIGIN_FROM_DIVISION_ID
     , CAST(IT.ELECTRODE_TYPE AS VARCHAR2(30 CHAR))                                        AS ELECTRODE_TYPE
     , TO_DATE(A.PLAN_START_YYYYMMDD, 'YYYYMMDD')                                          AS PLAN_START_YYYYMMDD_DATE
  FROM SIPM                 A
     , TO_SITE_TYPE         TS
     , ORIGIN_SITE          OT
     , ORIGIN_SITE          OF2
     , OWN_SITE             OWT
     , OWN_SITE             OWF
     , SCM_MST_DIVISION     DM
     , FINAL_ITEM           IT
     , SCM_MST_PLAN         P
 WHERE A.TO_SITE_ID                       = TS.SCM_SITE_ID(+)
   AND REPLACE(A.TO_SITE_ID, '-S', '')    = OT.SCM_SITE_ID(+)
   AND REPLACE(A.FROM_SITE_ID, '-S', '')  = OF2.SCM_SITE_ID(+)
   AND REPLACE(A.TO_SITE_ID, '-S', '')    = OWT.SCM_SITE_ID(+)
   AND A.DIVISION_ID                      = OWT.DIVISION_ID(+)
   AND REPLACE(A.FROM_SITE_ID, '-S', '')  = OWF.SCM_SITE_ID(+)
   AND A.DIVISION_ID                      = OWF.DIVISION_ID(+)
   AND A.DIVISION_ID                      = DM.DIVISION_ID(+)
   AND DM.VALID_YN(+)                     = 'Y'
   AND A.ITEM_ID                          = IT.ITEM_ID(+)
   AND A.DIVISION_ID                      = P.DIVISION_ID(+)
   AND A.PLAN_START_YYYYMMDD              = P.PLAN_NAME(+)
   AND P.PLAN_CYCLE(+)                    = 'WEEKLY'
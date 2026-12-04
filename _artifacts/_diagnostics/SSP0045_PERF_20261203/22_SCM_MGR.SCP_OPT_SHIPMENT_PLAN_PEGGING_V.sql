WITH NET_DMD_VER AS
     (  /* 주간 수요 버전 대표값 */
      SELECT V.DIVISION_ID
           , MAX(V.VERSION_NO)                   AS VERSION_NO
        FROM DM_MST_VERSION                 V
           , SCM_SYS_CALENDAR_M             CM
       WHERE V.YYYYMMDD                     = CM.BASIS_YYYYMMDD
         AND V.VERSION_TYPE                 = 'MF_W'
       GROUP BY V.DIVISION_ID
           , CM.ISO_YYYYWW
     )
   , NET_DMD AS
     (  /* DOM_EXP 보강 — 수요 키 5칸(사업부·사이트·품목·프로젝트·예측유형) 대표값 */
      SELECT D.DIVISION_ID
           , D.SCM_SITE_ID
           , D.ITEM_ID
           , D.PROJECT_CODE
           , D.FCST_TYPE
           , MAX(D.DOM_EXP)                      AS DOM_EXP
        FROM DM_PLN_NET_DEMAND              D
           , NET_DMD_VER                    VER
       WHERE D.DIVISION_ID                  = VER.DIVISION_ID
         AND D.VERSION_NO                   = VER.VERSION_NO
       GROUP BY D.DIVISION_ID
           , D.SCM_SITE_ID
           , D.ITEM_ID
           , D.PROJECT_CODE
           , D.FCST_TYPE
     )
   , ND AS
     (  /* 수요 속성 보강 — DOM_EXP·우선순위                                          */
        /* 2026.11.04 JCH : 연결 키를 엔진 계획ID·수요ID 로 교체                       */
        /*   종전 : 수요 통합 뷰의 조립 문자열(계획ID::유형::차수) 과 비교 —            */
        /*          출하 원장의 엔진 계획ID 와 체계가 달라 연결이 성립하지 않고,         */
        /*          조회조건이 전달되지 않아 출하 행마다 수요 집계가 반복 평가           */
        /*   현행 : 수요 원천의 기본키(계획ID·수요ID) 와 직접 비교                      */
      SELECT /*+ NO_MERGE NO_PUSH_PRED */
             E.PLAN_ID                           AS ENG_PLAN_ID
           , E.DEMAND_ID                         AS ENG_DEMAND_ID
           , MAX(VD.DOM_EXP)                     AS DOM_EXP
           , MAX(E.PRIORITY)                     AS PRIORITY
        FROM SCP_OPT_ENG_DEMAND_SN          E
           , SCP_OPT_ENG_PLAN_MASTER_SN     PM
           , SCM_MST_PLAN                   MP
           , NET_DMD                        VD
       WHERE PM.PLAN_ID                     = E.PLAN_ID
         AND MP.DIVISION_ID                 = PM.ATTRIBUTE1
         AND MP.PLAN_NAME                   = PM.PLAN_START_DATE
         AND PM.ATTRIBUTE1                  = VD.DIVISION_ID(+)
         AND E.ATTRIBUTE1                   = VD.SCM_SITE_ID(+)
         AND E.ATTRIBUTE2                   = VD.ITEM_ID(+)
         AND E.ATTRIBUTE5                   = VD.PROJECT_CODE(+)
         AND E.ATTRIBUTE8                   = VD.FCST_TYPE(+)
         AND MP.PLAN_CYCLE                  = 'WEEKLY'
       GROUP BY E.PLAN_ID
           , E.DEMAND_ID
     )
   , SIPM AS
     (  /* 통합 Dataset 출하 → 오더×수요(페깅) 그레인 집계 (신형식 PLAN_ID 런만) */
      SELECT M.PLAN_ID                           AS OPT_PLAN_ID
           , M.PLAN_START_YYYYMMDD
           , M.DIVISION_ID
           , M.ORDER_ID
           , NVL(M.DEMAND_ID, 'UNPEGGING')       AS ENG_DEMAND_ID   /* 페깅 없는 오더 = AS-IS UNPEGGING 표기 */
           , M.ITEM_ID
           , MAX(M.PROJECT_CODE)                 AS PROJECT_CODE
           , MAX(M.INCOTERMS)                    AS INCOTERMS
           , MAX(M.FCST_TYPE)                    AS FCST_TYPE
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
           , NVL(M.DEMAND_ID, 'UNPEGGING')
           , M.ITEM_ID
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
     , CAST(A.ORDER_ID AS VARCHAR2(2000 CHAR))                                             AS ORDER_ID
     , CAST(A.ENG_DEMAND_ID AS VARCHAR2(1000 CHAR))                                        AS ENG_DEMAND_ID
     , CAST(A.PROJECT_CODE AS VARCHAR2(50 CHAR))                                           AS PROJECT_CODE
     , CAST(CASE WHEN A.ENG_DEMAND_ID = 'UNPEGGING' THEN '-'
                 ELSE NVL(A.INCOTERMS, '-')
            END AS VARCHAR2(10 CHAR))                                                      AS INCOTERMS      /* AS-IS : UNPEGGING -> '-' */
     , CAST(CASE WHEN A.ENG_DEMAND_ID = 'UNPEGGING' THEN '-'
                 ELSE NVL(A.FCST_TYPE, '-')
            END AS VARCHAR2(20 CHAR))                                                      AS FCST_TYPE
     , CAST(CASE WHEN A.ENG_DEMAND_ID = 'UNPEGGING' THEN '-'
                 ELSE NVL(ND.DOM_EXP, '-')
            END AS VARCHAR2(3 CHAR))                                                       AS DOM_EXP        /* 수요 보강 조인 (EE 등 수요 원장 공백은 '-') */
     , CAST(CASE WHEN A.ENG_DEMAND_ID = 'UNPEGGING' THEN '-'
                 ELSE NVL(TO_CHAR(ND.PRIORITY), '-')
            END AS VARCHAR2(200 CHAR))                                                     AS ENG_DEMAND_PRIORITY   /* 값 형식 상이(숫자) — 잔여차이 대장 D-07 연장 */
     , CAST(NVL(A.QTY, 0) AS NUMBER(20,10))                                                AS ALLOCATION_QTY
     , CAST(NULL AS DATE)                                                                  AS LPST           /* AS-IS 원장 실측 전건 빈값 */
     , CAST(NULL AS DATE)                                                                  AS EPST           /* AS-IS 원장 실측 전건 빈값 */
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
     , CAST(A.ITEM_ID AS VARCHAR2(50 CHAR))                                                AS ITEM_ID
     , TO_DATE(A.PLAN_START_YYYYMMDD, 'YYYYMMDD')                                          AS PLAN_START_YYYYMMDD_DATE
  FROM SIPM                 A
     , ND
     , SCM_MST_PLAN         P
 WHERE A.OPT_PLAN_ID                      = ND.ENG_PLAN_ID(+)
   AND A.ENG_DEMAND_ID                    = ND.ENG_DEMAND_ID(+)
   AND A.DIVISION_ID                      = P.DIVISION_ID(+)
   AND A.PLAN_START_YYYYMMDD              = P.PLAN_NAME(+)
   AND P.PLAN_CYCLE(+)                    = 'WEEKLY'

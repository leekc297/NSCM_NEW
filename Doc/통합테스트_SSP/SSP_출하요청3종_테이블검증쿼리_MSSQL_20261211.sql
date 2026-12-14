-- ==============================================================================================================
-- SSP 통합테스트 사전점검 VQ-27 대상 테이블 자료 검증, MSSQL(AS-IS)
-- 사용 : 사전점검 No 11(사업부별 선적요청 존재 확인) 계획 입력 검증. 계획 입력 전후에 SR-1 ~ SR-3 을 돌려 건수, 수량 증감을 봄
-- 대상 : DM_PLN_SHIPMENT_REQ(SEMI, FG), SSP_ANL_SHIP_REQ_P(Packer), SSP_ANL_SHIP_REQ_EE(전극)
-- 실행 : SSMS 에서 쿼리 하나씩(쿼리를 선택하고 F5). 값은 각 쿼리 맨 위 WITH PRM 줄만 고침
--        P_ITEM_ID = NULL 이면 전 품목, 값을 넣으면 그 품목만 봄
-- 조회만 수행(변경 문장 없음). 같은 번호의 Oracle(TO-BE) 쿼리와 결과 열 이름, 정렬이 같아 결과를 그대로 대조함
-- 생성 2026-12-11. 테이블 구조 Oracle ZIOUI1, MSSQL LGCE_SCMDEV 2026-12-11 조회 기준(칼럼, 키 같음)
--   DM_PLN_SHIPMENT_REQ : 키 DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, ITEM_ID, FCST_TYPE, INCOTERMS, TRANSPORT_MODE, MEASURE, PLANT_SITE_ID, YYYYMMDD
--   SSP_ANL_SHIP_REQ_P  : 키 DIVISION_ID, ITEM_ID, YYYYMMDD, BOD_ID, SHIPTO_CODE, PROJECT_CODE, FCST_TYPE
--   SSP_ANL_SHIP_REQ_EE : 키 없음(SR-4 에서 업무 키 중복 확인)
-- ==============================================================================================================

-- 목차
--   SR-1  테이블, 사업부, 구분별 건수, 품목 수, 수량, 일자 범위, 최종 생성 일시
--   SR-2  테이블, 사업부, 구분, 일자별 건수, 수량 (VQ-27 을 품목 없이 펼친 결과. AS-IS 와 일자 단위 대조)
--   SR-3  이상 값 건수 (수량 NULL, 음수, 0, 일자 형식 오류, 전극 도착일 < 출하일)
--   SR-4  전극 업무 키 중복 행 (DM, Packer 는 기본 키가 있어 제외)
--   SR-5  품목 1개 행 상세 (VQ-27 수량을 이루는 행)
--   SR-6  VQ-27 원 쿼리 (품목, 일자별 수량)


-- ==============================================================================================================
-- [SR-1] 테이블, 사업부, 구분별 건수, 품목 수, 수량, 일자 범위, 최종 생성 일시
-- ==============================================================================================================
WITH PRM AS (SELECT CAST(NULL AS NVARCHAR(100)) AS P_ITEM_ID, '20261211' AS P_FROM_YYYYMMDD, '20261231' AS P_TO_YYYYMMDD)   /* 품목(NULL = 전체), 시작일, 종료일 */
SELECT 'DM_PLN_SHIPMENT_REQ'                                 AS SRC
     , T.DIVISION_ID
     , T.SITE_TYPE                                           AS SITE_TYPE      /* PLANT = SEMI, SALES = FG */
     , COUNT(*)                                              AS ROW_CNT
     , COUNT(DISTINCT T.ITEM_ID)                             AS ITEM_CNT
     , SUM(T.QTY)                                            AS QTY
     , MIN(T.YYYYMMDD)                                       AS MIN_DATE
     , MAX(T.YYYYMMDD)                                       AS MAX_DATE
     , CONVERT(CHAR(8), MAX(T.LAST_UPDATE_DATE), 112) + ' ' + CONVERT(CHAR(8), MAX(T.LAST_UPDATE_DATE), 108) AS LAST_UPDATE
  FROM dbo.DM_PLN_SHIPMENT_REQ T WITH (NOLOCK) CROSS JOIN PRM
 WHERE (PRM.P_ITEM_ID IS NULL OR T.ITEM_ID = PRM.P_ITEM_ID)
   AND T.YYYYMMDD BETWEEN PRM.P_FROM_YYYYMMDD AND PRM.P_TO_YYYYMMDD
 GROUP BY T.DIVISION_ID, T.SITE_TYPE
 UNION ALL
SELECT 'SSP_ANL_SHIP_REQ_P', T.DIVISION_ID, 'PACKER'
     , COUNT(*), COUNT(DISTINCT T.ITEM_ID), SUM(T.QTY), MIN(T.YYYYMMDD), MAX(T.YYYYMMDD)
     , CONVERT(CHAR(8), MAX(T.LAST_UPDATE_DATE), 112) + ' ' + CONVERT(CHAR(8), MAX(T.LAST_UPDATE_DATE), 108)
  FROM dbo.SSP_ANL_SHIP_REQ_P T WITH (NOLOCK) CROSS JOIN PRM
 WHERE (PRM.P_ITEM_ID IS NULL OR T.ITEM_ID = PRM.P_ITEM_ID)
   AND T.YYYYMMDD BETWEEN PRM.P_FROM_YYYYMMDD AND PRM.P_TO_YYYYMMDD
 GROUP BY T.DIVISION_ID
 UNION ALL
SELECT 'SSP_ANL_SHIP_REQ_EE', T.FROM_DIVISION_ID, 'EE'
     , COUNT(*), COUNT(DISTINCT T.ITEM_ID), SUM(T.QTY), MIN(T.ETD_DATE), MAX(T.ETD_DATE)
     , CONVERT(CHAR(8), MAX(T.LAST_UPDATE_DATE), 112) + ' ' + CONVERT(CHAR(8), MAX(T.LAST_UPDATE_DATE), 108)
  FROM dbo.SSP_ANL_SHIP_REQ_EE T WITH (NOLOCK) CROSS JOIN PRM
 WHERE (PRM.P_ITEM_ID IS NULL OR T.ITEM_ID = PRM.P_ITEM_ID)
   AND T.ETD_DATE BETWEEN PRM.P_FROM_YYYYMMDD AND PRM.P_TO_YYYYMMDD
 GROUP BY T.FROM_DIVISION_ID
 ORDER BY 1, 2, 3
;

-- ==============================================================================================================
-- [SR-2] 테이블, 사업부, 구분, 일자별 건수, 수량
-- ==============================================================================================================
WITH PRM AS (SELECT CAST(NULL AS NVARCHAR(100)) AS P_ITEM_ID, '20261211' AS P_FROM_YYYYMMDD, '20261231' AS P_TO_YYYYMMDD)   /* 품목(NULL = 전체), 시작일, 종료일 */
SELECT 'DM_PLN_SHIPMENT_REQ' AS SRC, T.DIVISION_ID, T.SITE_TYPE, T.YYYYMMDD, COUNT(*) AS ROW_CNT, SUM(T.QTY) AS QTY
  FROM dbo.DM_PLN_SHIPMENT_REQ T WITH (NOLOCK) CROSS JOIN PRM
 WHERE (PRM.P_ITEM_ID IS NULL OR T.ITEM_ID = PRM.P_ITEM_ID)
   AND T.YYYYMMDD BETWEEN PRM.P_FROM_YYYYMMDD AND PRM.P_TO_YYYYMMDD
 GROUP BY T.DIVISION_ID, T.SITE_TYPE, T.YYYYMMDD
 UNION ALL
SELECT 'SSP_ANL_SHIP_REQ_P', T.DIVISION_ID, 'PACKER', T.YYYYMMDD, COUNT(*), SUM(T.QTY)
  FROM dbo.SSP_ANL_SHIP_REQ_P T WITH (NOLOCK) CROSS JOIN PRM
 WHERE (PRM.P_ITEM_ID IS NULL OR T.ITEM_ID = PRM.P_ITEM_ID)
   AND T.YYYYMMDD BETWEEN PRM.P_FROM_YYYYMMDD AND PRM.P_TO_YYYYMMDD
 GROUP BY T.DIVISION_ID, T.YYYYMMDD
 UNION ALL
SELECT 'SSP_ANL_SHIP_REQ_EE', T.FROM_DIVISION_ID, 'EE', T.ETD_DATE, COUNT(*), SUM(T.QTY)
  FROM dbo.SSP_ANL_SHIP_REQ_EE T WITH (NOLOCK) CROSS JOIN PRM
 WHERE (PRM.P_ITEM_ID IS NULL OR T.ITEM_ID = PRM.P_ITEM_ID)
   AND T.ETD_DATE BETWEEN PRM.P_FROM_YYYYMMDD AND PRM.P_TO_YYYYMMDD
 GROUP BY T.FROM_DIVISION_ID, T.ETD_DATE
 ORDER BY 1, 2, 3, 4
;

-- ==============================================================================================================
-- [SR-3] 이상 값 건수 (QTY_NULL ~ ETA_BEFORE_ETD 가 0 이어야 함. 0 이 아니면 SR-5 로 품목을 넣어 행을 봄)
--        QTY_NULL, QTY_MINUS, QTY_ZERO : 수량 칸 / BAD_DATE : 일자 칸이 YYYYMMDD 로 바뀌지 않는 행
--        ETA_BEFORE_ETD : 전극만. 도착일(ETA_DATE) 이 출하일(ETD_DATE) 보다 앞선 행
-- ==============================================================================================================
WITH PRM AS (SELECT CAST(NULL AS NVARCHAR(100)) AS P_ITEM_ID, '20261211' AS P_FROM_YYYYMMDD, '20261231' AS P_TO_YYYYMMDD)   /* 품목(NULL = 전체), 시작일, 종료일 */
SELECT 'DM_PLN_SHIPMENT_REQ' AS SRC
     , COUNT(*)                                                                          AS ROW_CNT
     , SUM(CASE WHEN T.QTY IS NULL THEN 1 ELSE 0 END)                                    AS QTY_NULL
     , SUM(CASE WHEN T.QTY < 0 THEN 1 ELSE 0 END)                                        AS QTY_MINUS
     , SUM(CASE WHEN T.QTY = 0 THEN 1 ELSE 0 END)                                        AS QTY_ZERO
     , SUM(CASE WHEN LEN(T.YYYYMMDD) = 8 AND TRY_CONVERT(DATE, T.YYYYMMDD, 112) IS NOT NULL THEN 0 ELSE 1 END) AS BAD_DATE
     , 0                                                                                 AS ETA_BEFORE_ETD
  FROM dbo.DM_PLN_SHIPMENT_REQ T WITH (NOLOCK) CROSS JOIN PRM
 WHERE (PRM.P_ITEM_ID IS NULL OR T.ITEM_ID = PRM.P_ITEM_ID)
   AND T.YYYYMMDD BETWEEN PRM.P_FROM_YYYYMMDD AND PRM.P_TO_YYYYMMDD
 UNION ALL
SELECT 'SSP_ANL_SHIP_REQ_P'
     , COUNT(*)
     , SUM(CASE WHEN T.QTY IS NULL THEN 1 ELSE 0 END)
     , SUM(CASE WHEN T.QTY < 0 THEN 1 ELSE 0 END)
     , SUM(CASE WHEN T.QTY = 0 THEN 1 ELSE 0 END)
     , SUM(CASE WHEN LEN(T.YYYYMMDD) = 8 AND TRY_CONVERT(DATE, T.YYYYMMDD, 112) IS NOT NULL THEN 0 ELSE 1 END)
     , 0
  FROM dbo.SSP_ANL_SHIP_REQ_P T WITH (NOLOCK) CROSS JOIN PRM
 WHERE (PRM.P_ITEM_ID IS NULL OR T.ITEM_ID = PRM.P_ITEM_ID)
   AND T.YYYYMMDD BETWEEN PRM.P_FROM_YYYYMMDD AND PRM.P_TO_YYYYMMDD
 UNION ALL
SELECT 'SSP_ANL_SHIP_REQ_EE'
     , COUNT(*)
     , SUM(CASE WHEN T.QTY IS NULL THEN 1 ELSE 0 END)
     , SUM(CASE WHEN T.QTY < 0 THEN 1 ELSE 0 END)
     , SUM(CASE WHEN T.QTY = 0 THEN 1 ELSE 0 END)
     , SUM(CASE WHEN LEN(T.ETD_DATE) = 8 AND TRY_CONVERT(DATE, T.ETD_DATE, 112) IS NOT NULL
                 AND LEN(T.ETA_DATE) = 8 AND TRY_CONVERT(DATE, T.ETA_DATE, 112) IS NOT NULL THEN 0 ELSE 1 END)
     , SUM(CASE WHEN T.ETA_DATE < T.ETD_DATE THEN 1 ELSE 0 END)
  FROM dbo.SSP_ANL_SHIP_REQ_EE T WITH (NOLOCK) CROSS JOIN PRM
 WHERE (PRM.P_ITEM_ID IS NULL OR T.ITEM_ID = PRM.P_ITEM_ID)
   AND T.ETD_DATE BETWEEN PRM.P_FROM_YYYYMMDD AND PRM.P_TO_YYYYMMDD
 ORDER BY 1
;

-- ==============================================================================================================
-- [SR-4] 전극 업무 키 중복 행 (0 행이어야 함)
--        DM, Packer 는 기본 키가 있어 중복 행이 들어갈 수 없어 보지 않음
--        전극은 기본 키 없음. 출발(법인, 사업부, 공장, 사이트), 도착(법인, 사업부, 공장, 사이트), 모델, 품목, BOD, 출하일, 도착일이 같은 행
-- ==============================================================================================================
WITH PRM AS (SELECT CAST(NULL AS NVARCHAR(100)) AS P_ITEM_ID, '20261211' AS P_FROM_YYYYMMDD, '20261231' AS P_TO_YYYYMMDD)   /* 품목(NULL = 전체), 시작일, 종료일 */
SELECT 'SSP_ANL_SHIP_REQ_EE' AS SRC
     , T.FROM_COMPANY_ID + '|' + T.FROM_DIVISION_ID + '|' + T.FROM_PLANT_ID + '|' + T.FROM_SITE
       + '|' + T.TO_COMPANY_ID + '|' + T.TO_DIVISION_ID + '|' + T.TO_PLANT_ID + '|' + T.TO_SITE
       + '|' + T.MODEL_ID + '|' + T.ITEM_ID + '|' + T.BOD_ID + '|' + T.ETA_DATE    AS DUP_KEY
     , T.ETD_DATE                                                                       AS ETD_DATE
     , COUNT(*)                                                                         AS ROW_CNT
     , SUM(T.QTY)                                                                       AS QTY
  FROM dbo.SSP_ANL_SHIP_REQ_EE T WITH (NOLOCK) CROSS JOIN PRM
 WHERE (PRM.P_ITEM_ID IS NULL OR T.ITEM_ID = PRM.P_ITEM_ID)
   AND T.ETD_DATE BETWEEN PRM.P_FROM_YYYYMMDD AND PRM.P_TO_YYYYMMDD
 GROUP BY T.FROM_COMPANY_ID, T.FROM_DIVISION_ID, T.FROM_PLANT_ID, T.FROM_SITE, T.TO_COMPANY_ID, T.TO_DIVISION_ID, T.TO_PLANT_ID, T.TO_SITE
        , T.MODEL_ID, T.ITEM_ID, T.BOD_ID, T.ETD_DATE, T.ETA_DATE
HAVING COUNT(*) > 1
 ORDER BY 2, 3
;

-- ==============================================================================================================
-- [SR-5] 품목 1개 행 상세 (VQ-27 수량을 이루는 행. 이 쿼리는 P_ITEM_ID 를 꼭 넣음)
-- ==============================================================================================================
WITH PRM AS (SELECT 'MCCH114030D3' AS P_ITEM_ID, '20261211' AS P_FROM_YYYYMMDD, '20261231' AS P_TO_YYYYMMDD)   /* 품목, 시작일, 종료일 */
SELECT 'DM_PLN_SHIPMENT_REQ'                                           AS SRC
     , T.DIVISION_ID
     , T.SITE_TYPE
     , T.YYYYMMDD
     , T.SCM_SITE_ID + '|' + T.PLANT_SITE_ID                         AS SITE
     , T.PROJECT_CODE + '|' + T.FCST_TYPE + '|' + T.MEASURE        AS KIND
     , T.INCOTERMS + '|' + T.TRANSPORT_MODE + '|' + T.BOD_ID       AS ROUTE
     , T.QTY
     , T.LAST_UPDATED_BY
     , CONVERT(CHAR(8), T.LAST_UPDATE_DATE, 112) + ' ' + CONVERT(CHAR(8), T.LAST_UPDATE_DATE, 108)              AS LAST_UPDATE
  FROM dbo.DM_PLN_SHIPMENT_REQ T WITH (NOLOCK) CROSS JOIN PRM
 WHERE T.ITEM_ID = PRM.P_ITEM_ID
   AND T.YYYYMMDD BETWEEN PRM.P_FROM_YYYYMMDD AND PRM.P_TO_YYYYMMDD
 UNION ALL
SELECT 'SSP_ANL_SHIP_REQ_P', T.DIVISION_ID, 'PACKER', T.YYYYMMDD
     , T.SHIPTO_CODE
     , T.PROJECT_CODE + '|' + T.FCST_TYPE + '|' + ISNULL(T.ORDER_TYPE_DETAIL, N'')
     , T.BOD_ID + '|' + ISNULL(T.REQUEST_ID, N'') + '|' + ISNULL(T.CONFIRM_ID, N'')
     , T.QTY, T.LAST_UPDATED_BY, CONVERT(CHAR(8), T.LAST_UPDATE_DATE, 112) + ' ' + CONVERT(CHAR(8), T.LAST_UPDATE_DATE, 108)
  FROM dbo.SSP_ANL_SHIP_REQ_P T WITH (NOLOCK) CROSS JOIN PRM
 WHERE T.ITEM_ID = PRM.P_ITEM_ID
   AND T.YYYYMMDD BETWEEN PRM.P_FROM_YYYYMMDD AND PRM.P_TO_YYYYMMDD
 UNION ALL
SELECT 'SSP_ANL_SHIP_REQ_EE', T.FROM_DIVISION_ID, 'EE', T.ETD_DATE
     , T.FROM_COMPANY_ID + '|' + T.FROM_PLANT_ID + '|' + T.FROM_SITE + ' > ' + T.TO_COMPANY_ID + '|' + T.TO_DIVISION_ID + '|' + T.TO_SITE
     , T.MODEL_ID + '|' + T.CONFIRM_FLAG + '|' + ISNULL(T.SCP_PLAN_TYPE, N'')
     , T.BOD_ID + '|' + T.ETA_DATE + '|' + ISNULL(T.REQUEST_ID, N'')
     , T.QTY, T.LAST_UPDATED_BY, CONVERT(CHAR(8), T.LAST_UPDATE_DATE, 112) + ' ' + CONVERT(CHAR(8), T.LAST_UPDATE_DATE, 108)
  FROM dbo.SSP_ANL_SHIP_REQ_EE T WITH (NOLOCK) CROSS JOIN PRM
 WHERE T.ITEM_ID = PRM.P_ITEM_ID
   AND T.ETD_DATE BETWEEN PRM.P_FROM_YYYYMMDD AND PRM.P_TO_YYYYMMDD
 ORDER BY 1, 2, 4, 5, 6, 7
;

-- ==============================================================================================================
-- [SR-6] VQ-27 원 쿼리 (품목, 일자별 수량)
-- ==============================================================================================================
WITH PRM AS (SELECT 'MCCH114030D3' AS P_ITEM_ID, '20261211' AS P_FROM_YYYYMMDD, '20261231' AS P_TO_YYYYMMDD)   /* 품목, 시작일, 종료일 */
SELECT 'DM_PLN_SHIPMENT_REQ' AS SRC
     , DIVISION_ID
     , SITE_TYPE                     /* PLANT = SEMI, SALES = FG */
     , YYYYMMDD
     , SUM(QTY) AS QTY
  FROM dbo.DM_PLN_SHIPMENT_REQ WITH (NOLOCK)
   CROSS JOIN PRM
 WHERE ITEM_ID = PRM.P_ITEM_ID
   AND YYYYMMDD BETWEEN PRM.P_FROM_YYYYMMDD AND PRM.P_TO_YYYYMMDD
 GROUP BY DIVISION_ID
        , SITE_TYPE
        , YYYYMMDD
 UNION ALL
SELECT 'SSP_ANL_SHIP_REQ_P'
     , DIVISION_ID
     , 'PACKER'
     , YYYYMMDD
     , SUM(QTY)
  FROM dbo.SSP_ANL_SHIP_REQ_P WITH (NOLOCK)
   CROSS JOIN PRM
 WHERE ITEM_ID = PRM.P_ITEM_ID
   AND YYYYMMDD BETWEEN PRM.P_FROM_YYYYMMDD AND PRM.P_TO_YYYYMMDD
 GROUP BY DIVISION_ID
        , YYYYMMDD
 UNION ALL
SELECT 'SSP_ANL_SHIP_REQ_EE'
     , FROM_DIVISION_ID
     , 'EE'
     , ETD_DATE
     , SUM(QTY)
  FROM dbo.SSP_ANL_SHIP_REQ_EE WITH (NOLOCK)
   CROSS JOIN PRM
 WHERE ITEM_ID = PRM.P_ITEM_ID
   AND ETD_DATE BETWEEN PRM.P_FROM_YYYYMMDD AND PRM.P_TO_YYYYMMDD
 GROUP BY FROM_DIVISION_ID
        , ETD_DATE
 ORDER BY SRC
        , YYYYMMDD
;

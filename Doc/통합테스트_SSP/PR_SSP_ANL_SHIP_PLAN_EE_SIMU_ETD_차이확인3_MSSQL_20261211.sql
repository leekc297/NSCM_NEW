-- ==============================================================================================================
-- PR_SSP_ANL_SHIP_PLAN_EE 출하요청 삭제 원인 법인 확인 MSSQL(AS-IS) (2026-12-11 실행분)
-- 2차 회신(W4) 결과 : 클라우드 15:14 실행에서 SSP_ANL_SHIP_REQ_EE 미확정(CONFIRM_FLAG = 'N') 요청 삭제(D)
--   HQ00 68건 23,783,188 / NJ00 8건 5,560,783, SCP 버전 20261116 FN 1. 새 요청 생성(I) 0건. AS-IS 는 D, I 0건
-- 원문 1-5 단계(Oracle 1713 ~ 2230줄, MSSQL 1777 ~ 2308줄)
--   법인 반복 안에서 그 법인 사업부(EE, EE_UC, EE_HM, EE_ST, EE_HD, EE_HG)의 최신 WEEKLY FN 버전이
--   SSP_ANL_SHIP_REQ_EE 에 0건(FN_PLAN_CNT = 0)이고 I/F 막힘 0건이면 재생성함
--   재생성 삭제 대상에는 법인 조건이 없음. 한 법인이 조건을 맞추면 전 법인의 확정구간 이후 미확정 요청이 지워짐
--   새 요청은 그 법인 사업부 버전의 SCP 출하계획으로만 만들어져 HQ00, NJ00 요청은 다시 생기지 않음
-- 이 파일 : 어느 법인이 재생성 조건을 맞췄는지 확인
-- 조회 전용(SELECT), 치환 변수 없음, 전체 실행 가능
-- 보는 법
--   [X1] 법인별 사업부, 최신 FN 버전, FN_PLAN_CNT, BLOCK_CNT. TRIGGER_YN = Y 인 법인이 재생성을 일으킨 법인
--        (FN_PLAN_CNT 는 지금 건수. 15:14 뒤 그 버전 요청이 생겼으면 [X2] I 건수와 같이 봄)
--   [X2] 당일 출하요청 이력 전 법인 TRANS_TYPE, SCP 버전별 건수
-- ==============================================================================================================

-- ==============================================================================================================
-- [X1] 법인별 재생성 조건 (TRIGGER_YN = Y 법인이 출하요청 재생성을 일으킴)
-- ==============================================================================================================
WITH CO AS (
    SELECT E.COMPANY_ID
         , CASE WHEN E.COMPANY_ID = dbo.FN_GET_LOOKUP_VALUE('PR_SSP_ANL_SHIP_PLAN_EE', 'ESUC') THEN 'EE_UC'
                WHEN E.COMPANY_ID = dbo.FN_GET_LOOKUP_VALUE('PR_SSP_ANL_SHIP_PLAN_EE', 'ESHM') THEN 'EE_HM'
                WHEN E.COMPANY_ID = dbo.FN_GET_LOOKUP_VALUE('PR_SSP_ANL_SHIP_PLAN_EE', 'ESST') THEN 'EE_ST'
                WHEN E.COMPANY_ID = dbo.FN_GET_LOOKUP_VALUE('PR_SSP_ANL_SHIP_PLAN_EE', 'ESHD') THEN 'EE_HD'
                WHEN E.COMPANY_ID = dbo.FN_GET_LOOKUP_VALUE('PR_SSP_ANL_SHIP_PLAN_EE', 'ESHG') THEN 'EE_HG'
                ELSE 'EE' END AS DIV
      FROM dbo.SSP_MST_SHIP_PLAN_SCHEDULE_EE E WITH (NOLOCK)
     WHERE E.PLAN_START_YYYYMMDD = CONVERT(VARCHAR(8), GETDATE(), 112)
)
, VER AS (
    SELECT V.DIVISION_ID, V.PLAN_START_YYYYMMDD, V.PLAN_TYPE, V.PLAN_SEQ
         , ROW_NUMBER() OVER (PARTITION BY V.DIVISION_ID ORDER BY V.PLAN_START_YYYYMMDD DESC, CASE WHEN V.PLAN_TYPE_ORDER IS NULL THEN 1 ELSE 0 END, V.PLAN_TYPE_ORDER DESC, V.PLAN_SEQ DESC) AS RN
      FROM dbo.SCP_PLAN_VERSION_V V WITH (NOLOCK)
     WHERE V.PLAN_CYCLE = 'WEEKLY'
       AND V.PLAN_TYPE  = 'FN'
)
, X AS (
    SELECT C.COMPANY_ID, C.DIV, V.PLAN_START_YYYYMMDD AS SCP_PLAN_START, V.PLAN_TYPE AS SCP_PLAN_TYPE, V.PLAN_SEQ AS SCP_PLAN_SEQ
         , (SELECT COUNT(*) FROM dbo.SSP_ANL_SHIP_REQ_EE R WITH (NOLOCK)
             WHERE R.SCP_PLAN_START_YYYYMMDD = V.PLAN_START_YYYYMMDD
               AND R.SCP_PLAN_TYPE           = V.PLAN_TYPE
               AND R.SCP_PLAN_SEQ            = V.PLAN_SEQ) AS FN_PLAN_CNT
         , (SELECT COUNT(*) FROM dbo.SCP_PLN_INTERFACE_YN B WITH (NOLOCK)
             WHERE B.DIVISION_ID         = C.DIV
               AND B.PLAN_START_YYYYMMDD = V.PLAN_START_YYYYMMDD
               AND B.FP_TARGET_YN        = 'N') AS BLOCK_CNT
      FROM CO C
      LEFT JOIN VER V ON V.DIVISION_ID = C.DIV AND V.RN = 1
)
SELECT X.*
     , CASE WHEN X.FN_PLAN_CNT = 0 AND X.BLOCK_CNT = 0 THEN 'Y' ELSE 'N' END AS TRIGGER_YN
  FROM X
 ORDER BY X.COMPANY_ID
;
GO

-- ==============================================================================================================
-- [X2] 당일 출하요청 이력 SSP_ANL_SHIP_REQ_EE_H 전 법인 (D 삭제, I 생성)
-- ==============================================================================================================
SELECT CONVERT(VARCHAR(16), H.HISTORY_CREATION_DATE, 120) AS HIST_TIME, H.TRANS_TYPE, H.FROM_COMPANY_ID
     , H.SCP_PLAN_START_YYYYMMDD, H.SCP_PLAN_TYPE, H.SCP_PLAN_SEQ
     , COUNT(*) AS ROW_CNT, SUM(H.QTY) AS QTY, MIN(H.ETD_DATE) AS MIN_ETD, MAX(H.ETD_DATE) AS MAX_ETD
  FROM dbo.SSP_ANL_SHIP_REQ_EE_H H WITH (NOLOCK)
 WHERE H.HISTORY_CREATION_DATE >= CONVERT(DATE, GETDATE())
 GROUP BY CONVERT(VARCHAR(16), H.HISTORY_CREATION_DATE, 120), H.TRANS_TYPE, H.FROM_COMPANY_ID, H.SCP_PLAN_START_YYYYMMDD, H.SCP_PLAN_TYPE, H.SCP_PLAN_SEQ
 ORDER BY 1, 2, 3
;
GO

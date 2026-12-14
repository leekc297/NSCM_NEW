-- ==============================================================================================================
-- PR_SSP_ANL_SHIP_PLAN_EE 재수행 점검, 조치 MSSQL(AS-IS)
-- 원문 : dbo.PR_SSP_ANL_SHIP_PLAN_EE (LGCE_SCMDEV, 2026-12-11 조회) 222 ~ 290줄. 조건은 Oracle 판과 같음
-- 바로 끝나는 이유 : 아래 조건 1 ~ 3 을 맞춘 법인이 0개면 시작 로그(START)도 남기지 않고 RETURN 함
--   조건 1  SSP_MST_SHIP_PLAN_SCHEDULE_EE 당일(PLAN_START_YYYYMMDD) 행의 CURRENT_PLAN_DATE_YN = 'N'
--           한 번 수행하면 'P'(진행 중) → 'Y'(완료) 로 바뀌고, 오류면 'E' 가 됨. 재수행하려면 'N' 으로 되돌림
--   조건 2  FP 룩업 AUTO_PLAN_CALL_FLAG 행(ACTIVE_FLAG = 'Y')의 ATTRIBUTE1 = 당일
--           룩업 SEGMENT1 = 사이트, SEGMENT2 = 시업 시각. 사이트의 공장 시업 시각(BASIS_START_TIME_PLANT SEGMENT2) 과 같아야 함
--   조건 3  IF_STOCK_CHECK 룩업 PLAN_EE, EE 행(VALID_YN = 'Y')의 SEGMENT5 가 법인의 모든 행에서 당일
-- 결과 테이블(SSP_ANL_SHIP_PLAN_EE, SSP_ANL_STOCK_EE_C, SSP_ANL_BOH_CUTOFF_EE 등)은 SP 가 지우고 다시 만들어 따로 지우지 않음
-- FP DB 이름 LGCE_FPDEV_TR 는 AS-IS 개발 DB 기준. 다른 환경은 그 환경의 FP DB 이름으로 바꿈
-- 실행 : [R1] 로 법인별 조건 확인 → 'N' 인 칸만 [R2] 조치 → [R1] 다시 확인 → [R3] 실행 → [R4] 로그 확인. GO 단위로 실행
-- ==============================================================================================================


-- ==============================================================================================================
-- [R1] 법인별 재수행 조건 (RUN_YN = Y 인 법인만 SP 가 처리함)
-- ==============================================================================================================
WITH PRM AS (SELECT CONVERT(CHAR(8), GETDATE(), 112) AS P_DATE)
, FLAG AS (
    SELECT S.COMPANY_ID
         , COUNT(*)                                                      AS FLAG_CNT
         , SUM(CASE WHEN L.ATTRIBUTE1 = PRM.P_DATE THEN 1 ELSE 0 END)    AS FLAG_TODAY_CNT
         , MAX(L.ATTRIBUTE1)                                             AS FLAG_LAST_DATE
      FROM LGCE_FPDEV_TR.dbo.SCM_SYS_LOOKUP_VALUE L WITH (NOLOCK)
      JOIN dbo.SCM_MST_SITE S WITH (NOLOCK)
        ON S.SITE_ID = L.SEGMENT1
      JOIN dbo.SCM_ADM_LOOKUP_MASTER_DETAIL L2 WITH (NOLOCK)
        ON L2.SEGMENT1                   = S.PLANT_ID
       AND L2.SEGMENT4                   = S.COMPANY_ID
       AND REPLACE(L2.SEGMENT2, ':', '') = L.SEGMENT2
       AND L2.LOOKUP_TYPE                = 'BASIS_START_TIME_PLANT'
     CROSS JOIN PRM
     WHERE L.LOOKUP_TYPE_CODE = 'AUTO_PLAN_CALL_FLAG'
       AND L.ACTIVE_FLAG      = 'Y'
     GROUP BY S.COMPANY_ID
)
, STK AS (
    SELECT D.SEGMENT4                                                    AS COMPANY_ID
         , COUNT(*)                                                      AS STOCK_CNT
         , SUM(CASE WHEN D.SEGMENT5 = PRM.P_DATE THEN 1 ELSE 0 END)      AS STOCK_TODAY_CNT
         , MIN(D.SEGMENT5)                                               AS STOCK_MIN_DATE
      FROM dbo.SCM_ADM_LOOKUP_MASTER_DETAIL D WITH (NOLOCK)
     CROSS JOIN PRM
     WHERE D.LOOKUP_TYPE = 'IF_STOCK_CHECK'
       AND D.VALID_YN    = 'Y'
       AND D.SEGMENT1    = 'PLAN_EE'
       AND D.SEGMENT3    = 'EE'
     GROUP BY D.SEGMENT4
)
SELECT E.COMPANY_ID
     , E.CURRENT_PLAN_DATE_YN                                            AS C1_SCHEDULE_YN      /* 'N' 이어야 함 */
     , ISNULL(F.FLAG_CNT, 0)                                             AS C2_FLAG_CNT         /* 0 이면 사이트, 시업 시각 룩업이 없음 */
     , ISNULL(F.FLAG_TODAY_CNT, 0)                                       AS C2_FLAG_TODAY_CNT   /* 1 이상이어야 함 */
     , F.FLAG_LAST_DATE                                                  AS C2_FLAG_LAST_DATE
     , ISNULL(K.STOCK_CNT, 0)                                            AS C3_STOCK_CNT        /* 0 이면 법인 재고 확인 룩업이 없음 */
     , ISNULL(K.STOCK_TODAY_CNT, 0)                                      AS C3_STOCK_TODAY_CNT  /* C3_STOCK_CNT 와 같아야 함 */
     , K.STOCK_MIN_DATE                                                  AS C3_STOCK_MIN_DATE
     , CASE WHEN E.CURRENT_PLAN_DATE_YN = 'N'
             AND ISNULL(F.FLAG_TODAY_CNT, 0) > 0
             AND ISNULL(K.STOCK_CNT, 0) > 0
             AND K.STOCK_CNT = K.STOCK_TODAY_CNT THEN 'Y' ELSE 'N' END   AS RUN_YN
     , CONVERT(CHAR(19), E.LAST_UPDATE_DATE, 120)                        AS SCHEDULE_LAST_UPDATE
  FROM dbo.SSP_MST_SHIP_PLAN_SCHEDULE_EE E WITH (NOLOCK)
 CROSS JOIN PRM
  LEFT JOIN FLAG F ON F.COMPANY_ID = E.COMPANY_ID
  LEFT JOIN STK  K ON K.COMPANY_ID = E.COMPANY_ID
 WHERE E.PLAN_START_YYYYMMDD = PRM.P_DATE
 ORDER BY E.COMPANY_ID
;
GO


-- ==============================================================================================================
-- [R2] 조치 (재수행할 법인만. 'HQ00,NJ00' 을 [R1] 에서 고른 법인으로 바꿈. 한 트랜잭션)
--      FP 룩업 UPDATE 권한이 없으면 오류 229. 재고 생성 MSSQL 파일 1-0-1 과 같이 FP DB 에 GRANT UPDATE ON dbo.SCM_SYS_LOOKUP_VALUE
--      조건 3 조치는 재고 수신이 끝나지 않은 법인도 수신 완료로 표시함. 재고가 당일로 들어온 것을 확인한 뒤 실행
-- ==============================================================================================================
SET XACT_ABORT ON;
DECLARE @COMPANY NVARCHAR(200) = N'HQ00,NJ00';
DECLARE @TODAY   CHAR(8)       = CONVERT(CHAR(8), GETDATE(), 112);
BEGIN TRAN;

-- [R2-1] 조건 1 : 당일 스케줄을 미수행('N') 으로 되돌림
UPDATE E
   SET CURRENT_PLAN_DATE_YN = 'N'
     , LAST_UPDATE_DATE     = GETDATE()
     , LAST_UPDATED_BY      = 'RERUN_EE'
  FROM dbo.SSP_MST_SHIP_PLAN_SCHEDULE_EE E
 WHERE E.PLAN_START_YYYYMMDD  = @TODAY
   AND E.CURRENT_PLAN_DATE_YN <> 'N'
   AND E.COMPANY_ID IN (SELECT X.TOKEN FROM dbo.UF_FX_STRING_SPLIT(@COMPANY, ',') X);
PRINT 'R2-1 SCHEDULE ' + CONVERT(VARCHAR(10), @@ROWCOUNT);

-- [R2-2] 조건 2 : 법인 사이트의 AUTO_PLAN_CALL_FLAG ATTRIBUTE1 = 당일
UPDATE L
   SET ATTRIBUTE1     = @TODAY
     , MODIFY_USER_ID = 'RERUN_EE'
     , MODIFY_DATE    = GETDATE()
  FROM LGCE_FPDEV_TR.dbo.SCM_SYS_LOOKUP_VALUE L
 WHERE L.LOOKUP_TYPE_CODE = 'AUTO_PLAN_CALL_FLAG'
   AND L.ACTIVE_FLAG      = 'Y'
   AND ISNULL(L.ATTRIBUTE1, '') <> @TODAY
   AND EXISTS (SELECT 1
                 FROM dbo.SCM_MST_SITE S
                 JOIN dbo.SCM_ADM_LOOKUP_MASTER_DETAIL L2
                   ON L2.SEGMENT1                   = S.PLANT_ID
                  AND L2.SEGMENT4                   = S.COMPANY_ID
                  AND REPLACE(L2.SEGMENT2, ':', '') = L.SEGMENT2
                  AND L2.LOOKUP_TYPE                = 'BASIS_START_TIME_PLANT'
                WHERE S.SITE_ID = L.SEGMENT1
                  AND S.COMPANY_ID IN (SELECT X.TOKEN FROM dbo.UF_FX_STRING_SPLIT(@COMPANY, ',') X));
PRINT 'R2-2 AUTO_PLAN_CALL_FLAG ' + CONVERT(VARCHAR(10), @@ROWCOUNT);

-- [R2-3] 조건 3 : 법인의 IF_STOCK_CHECK PLAN_EE, EE 행 SEGMENT5 = 당일 (SEGMENT5 는 키 칼럼이라 당일 행이 이미 있는 키는 건너뜀)
UPDATE D
   SET SEGMENT5         = @TODAY
     , LAST_UPDATED_BY  = 'RERUN_EE'
     , LAST_UPDATE_DATE = GETDATE()
  FROM dbo.SCM_ADM_LOOKUP_MASTER_DETAIL D
 WHERE D.LOOKUP_TYPE = 'IF_STOCK_CHECK'
   AND D.VALID_YN    = 'Y'
   AND D.SEGMENT1    = 'PLAN_EE'
   AND D.SEGMENT3    = 'EE'
   AND D.SEGMENT5   <> @TODAY
   AND D.SEGMENT4 IN (SELECT X.TOKEN FROM dbo.UF_FX_STRING_SPLIT(@COMPANY, ',') X)
   AND NOT EXISTS (SELECT 1 FROM dbo.SCM_ADM_LOOKUP_MASTER_DETAIL Y
                    WHERE Y.LOOKUP_TYPE = D.LOOKUP_TYPE AND Y.SEGMENT1 = D.SEGMENT1 AND Y.SEGMENT2 = D.SEGMENT2
                      AND Y.SEGMENT3 = D.SEGMENT3 AND Y.SEGMENT4 = D.SEGMENT4 AND Y.SEGMENT5 = @TODAY);
PRINT 'R2-3 IF_STOCK_CHECK ' + CONVERT(VARCHAR(10), @@ROWCOUNT);

COMMIT TRAN;
GO


-- ==============================================================================================================
-- [R3] 재수행
-- ==============================================================================================================
EXEC dbo.PR_SSP_ANL_SHIP_PLAN_EE;
GO


-- ==============================================================================================================
-- [R4] 실행 로그 (START 뒤 END 가 있고 [R1] C1_SCHEDULE_YN 이 'Y' 면 끝남. 'E' 면 ERROR 로그 확인)
-- ==============================================================================================================
SELECT L.EVENT_DATE, L.LOG_TYPE, L.LOG_COUNT, LEFT(L.LOG_MESSAGE, 300) AS LOG_MESSAGE, LEFT(L.DESCRIPTION, 200) AS DESCRIPTION
  FROM dbo.SCM_SYS_LOG_BATCH L WITH (NOLOCK)
 WHERE L.PROGRAM_NAME = 'PR_SSP_ANL_SHIP_PLAN_EE'
   AND L.EVENT_DATE  >= CONVERT(DATE, GETDATE())
 ORDER BY L.EVENT_DATE DESC;
GO

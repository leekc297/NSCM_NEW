-- ==============================================================================================================
-- PR_SSP_ANL_SHIP_PLAN_EE 재수행 점검, 조치 Oracle(TO-BE)
-- 원문 : SCM_MGR.PR_SSP_ANL_SHIP_PLAN_EE (ZIOUI1 VALID, LAST_DDL 2026-12-11 11:52, 2026-12-11 조회) 254 ~ 316줄
-- 바로 끝나는 이유 : 아래 조건 1 ~ 3 을 맞춘 법인이 0개면 시작 로그(START)도 남기지 않고 RETURN 함
--   조건 1  SSP_MST_SHIP_PLAN_SCHEDULE_EE 당일(PLAN_START_YYYYMMDD) 행의 CURRENT_PLAN_DATE_YN = 'N'
--           한 번 수행하면 'P'(진행 중) → 'Y'(완료) 로 바뀌고, 오류면 'E' 가 됨. 재수행하려면 'N' 으로 되돌림
--   조건 2  FP 룩업 AUTO_PLAN_CALL_FLAG 행(ACTIVE_FLAG = 'Y')의 ATTRIBUTE1 = 당일
--           룩업 SEGMENT1 = 사이트, SEGMENT2 = 시업 시각. 사이트의 공장 시업 시각(BASIS_START_TIME_PLANT SEGMENT2) 과 같아야 함
--   조건 3  IF_STOCK_CHECK 룩업 PLAN_EE, EE 행(VALID_YN = 'Y')의 SEGMENT5 가 법인의 모든 행에서 당일
-- 결과 테이블(SSP_ANL_SHIP_PLAN_EE, SSP_ANL_STOCK_EE_C, SSP_ANL_BOH_CUTOFF_EE 등)은 SP 가 지우고 다시 만들어 따로 지우지 않음
-- 실행 : [R1] 로 법인별 조건 확인 → 'N' 인 칸만 [R2] 조치 → [R1] 다시 확인 → [R3] 실행 → [R4] 로그 확인
-- ==============================================================================================================


-- ==============================================================================================================
-- [R1] 법인별 재수행 조건 (RUN_YN = Y 인 법인만 SP 가 처리함)
-- ==============================================================================================================
WITH PRM AS (SELECT TO_CHAR(SYSDATE, 'YYYYMMDD') AS P_DATE FROM DUAL)
, FLAG AS (
    SELECT S.COMPANY_ID
         , COUNT(*)                                                      AS FLAG_CNT
         , SUM(CASE WHEN L.ATTRIBUTE1 = PRM.P_DATE THEN 1 ELSE 0 END)    AS FLAG_TODAY_CNT
         , MAX(L.ATTRIBUTE1)                                             AS FLAG_LAST_DATE
      FROM SCM_SYS_LOOKUP_VALUE L
         , SCM_MST_SITE S
         , SCM_ADM_LOOKUP_MASTER_DETAIL L2
         , PRM
     WHERE S.SITE_ID                     = L.SEGMENT1
       AND L2.SEGMENT1                   = S.PLANT_ID
       AND L2.SEGMENT4                   = S.COMPANY_ID
       AND REPLACE(L2.SEGMENT2, ':', '') = L.SEGMENT2
       AND L2.LOOKUP_TYPE                = 'BASIS_START_TIME_PLANT'
       AND L.LOOKUP_TYPE_CODE            = 'AUTO_PLAN_CALL_FLAG'
       AND L.ACTIVE_FLAG                 = 'Y'
     GROUP BY S.COMPANY_ID
)
, STK AS (
    SELECT D.SEGMENT4                                                    AS COMPANY_ID
         , COUNT(*)                                                      AS STOCK_CNT
         , SUM(CASE WHEN D.SEGMENT5 = PRM.P_DATE THEN 1 ELSE 0 END)      AS STOCK_TODAY_CNT
         , MIN(D.SEGMENT5)                                               AS STOCK_MIN_DATE
      FROM SCM_ADM_LOOKUP_MASTER_DETAIL D, PRM
     WHERE D.LOOKUP_TYPE = 'IF_STOCK_CHECK'
       AND D.VALID_YN    = 'Y'
       AND D.SEGMENT1    = 'PLAN_EE'
       AND D.SEGMENT3    = 'EE'
     GROUP BY D.SEGMENT4
)
SELECT E.COMPANY_ID
     , E.CURRENT_PLAN_DATE_YN                                            AS C1_SCHEDULE_YN      /* 'N' 이어야 함 */
     , NVL(F.FLAG_CNT, 0)                                                AS C2_FLAG_CNT         /* 0 이면 사이트, 시업 시각 룩업이 없음 */
     , NVL(F.FLAG_TODAY_CNT, 0)                                          AS C2_FLAG_TODAY_CNT   /* 1 이상이어야 함 */
     , F.FLAG_LAST_DATE                                                  AS C2_FLAG_LAST_DATE
     , NVL(K.STOCK_CNT, 0)                                               AS C3_STOCK_CNT        /* 0 이면 법인 재고 확인 룩업이 없음 */
     , NVL(K.STOCK_TODAY_CNT, 0)                                         AS C3_STOCK_TODAY_CNT  /* C3_STOCK_CNT 와 같아야 함 */
     , K.STOCK_MIN_DATE                                                  AS C3_STOCK_MIN_DATE
     , CASE WHEN E.CURRENT_PLAN_DATE_YN = 'N'
             AND NVL(F.FLAG_TODAY_CNT, 0) > 0
             AND NVL(K.STOCK_CNT, 0) > 0
             AND K.STOCK_CNT = K.STOCK_TODAY_CNT THEN 'Y' ELSE 'N' END   AS RUN_YN
     , TO_CHAR(E.LAST_UPDATE_DATE, 'YYYY-MM-DD HH24:MI:SS')              AS SCHEDULE_LAST_UPDATE
  FROM SSP_MST_SHIP_PLAN_SCHEDULE_EE E
     , FLAG F
     , STK K
     , PRM
 WHERE E.PLAN_START_YYYYMMDD = PRM.P_DATE
   AND F.COMPANY_ID(+)       = E.COMPANY_ID
   AND K.COMPANY_ID(+)       = E.COMPANY_ID
 ORDER BY E.COMPANY_ID
;


-- ==============================================================================================================
-- [R2] 조치 (재수행할 법인만. 'HQ00,NJ00' 을 [R1] 에서 고른 법인으로 바꿈. 문장 하나씩 실행하고 마지막에 COMMIT)
--      FP 룩업(FP_MGR.SCM_SYS_LOOKUP_VALUE) UPDATE 는 SCM_MGR 에 UPDATE 권한이 있어야 함. ORA-01031 이면 FP_MGR 에서 GRANT UPDATE ON SCM_SYS_LOOKUP_VALUE TO SCM_MGR
--      조건 3 조치는 재고 수신이 끝나지 않은 법인도 수신 완료로 표시함. 재고가 당일로 들어온 것을 확인한 뒤 실행
-- ==============================================================================================================
-- [R2-1] 조건 1 : 당일 스케줄을 미수행('N') 으로 되돌림
UPDATE SSP_MST_SHIP_PLAN_SCHEDULE_EE E SET E.CURRENT_PLAN_DATE_YN = 'N'
     , E.LAST_UPDATE_DATE     = SYSDATE
     , E.LAST_UPDATED_BY      = 'RERUN_EE'
 WHERE E.PLAN_START_YYYYMMDD  = TO_CHAR(SYSDATE, 'YYYYMMDD')
   AND E.CURRENT_PLAN_DATE_YN <> 'N'
   AND E.COMPANY_ID IN (SELECT X.TOKEN FROM TABLE(UF_FX_STRING_SPLIT('HQ00,NJ00', ',')) X)
;

-- [R2-2] 조건 2 : 법인 사이트의 AUTO_PLAN_CALL_FLAG ATTRIBUTE1 = 당일
UPDATE SCM_SYS_LOOKUP_VALUE L SET L.ATTRIBUTE1     = TO_CHAR(SYSDATE, 'YYYYMMDD')
     , L.MODIFY_USER_ID = 'RERUN_EE'
     , L.MODIFY_DATE    = SYSDATE
 WHERE L.LOOKUP_TYPE_CODE = 'AUTO_PLAN_CALL_FLAG'
   AND L.ACTIVE_FLAG      = 'Y'
   AND NVL(L.ATTRIBUTE1, '/') <> TO_CHAR(SYSDATE, 'YYYYMMDD')
   AND EXISTS (SELECT 1
                 FROM SCM_MST_SITE S
                    , SCM_ADM_LOOKUP_MASTER_DETAIL L2
                WHERE S.SITE_ID                     = L.SEGMENT1
                  AND L2.SEGMENT1                   = S.PLANT_ID
                  AND L2.SEGMENT4                   = S.COMPANY_ID
                  AND REPLACE(L2.SEGMENT2, ':', '') = L.SEGMENT2
                  AND L2.LOOKUP_TYPE                = 'BASIS_START_TIME_PLANT'
                  AND S.COMPANY_ID IN (SELECT X.TOKEN FROM TABLE(UF_FX_STRING_SPLIT('HQ00,NJ00', ',')) X))
;

-- [R2-3] 조건 3 : 법인의 IF_STOCK_CHECK PLAN_EE, EE 행 SEGMENT5 = 당일 (SEGMENT5 는 키 칼럼이라 당일 행이 이미 있는 키는 건너뜀)
UPDATE SCM_ADM_LOOKUP_MASTER_DETAIL D SET D.SEGMENT5         = TO_CHAR(SYSDATE, 'YYYYMMDD')
     , D.LAST_UPDATED_BY  = 'RERUN_EE'
     , D.LAST_UPDATE_DATE = SYSDATE
 WHERE D.LOOKUP_TYPE = 'IF_STOCK_CHECK'
   AND D.VALID_YN    = 'Y'
   AND D.SEGMENT1    = 'PLAN_EE'
   AND D.SEGMENT3    = 'EE'
   AND D.SEGMENT5   <> TO_CHAR(SYSDATE, 'YYYYMMDD')
   AND D.SEGMENT4 IN (SELECT X.TOKEN FROM TABLE(UF_FX_STRING_SPLIT('HQ00,NJ00', ',')) X)
   AND NOT EXISTS (SELECT 1 FROM SCM_ADM_LOOKUP_MASTER_DETAIL Y
                    WHERE Y.LOOKUP_TYPE = D.LOOKUP_TYPE AND Y.SEGMENT1 = D.SEGMENT1 AND Y.SEGMENT2 = D.SEGMENT2
                      AND Y.SEGMENT3 = D.SEGMENT3 AND Y.SEGMENT4 = D.SEGMENT4 AND Y.SEGMENT5 = TO_CHAR(SYSDATE, 'YYYYMMDD'))
;

COMMIT;


-- ==============================================================================================================
-- [R3] 재수행
-- ==============================================================================================================
CALL PR_SSP_ANL_SHIP_PLAN_EE();


-- ==============================================================================================================
-- [R4] 실행 로그, 스케줄 결과 (START 뒤 END 가 있고 C1_SCHEDULE_YN 이 'Y' 면 끝남. 'E' 면 ERROR 로그 확인)
-- ==============================================================================================================
SELECT L.EVENT_DATE, L.LOG_TYPE, L.LOG_COUNT, SUBSTR(L.LOG_MESSAGE, 1, 300) AS LOG_MESSAGE, SUBSTR(L.DESCRIPTION, 1, 200) AS DESCRIPTION
  FROM SCM_SYS_LOG_BATCH L
 WHERE L.PROGRAM_NAME = 'PR_SSP_ANL_SHIP_PLAN_EE'
   AND L.EVENT_DATE  >= TRUNC(SYSDATE)
 ORDER BY L.EVENT_DATE DESC
;

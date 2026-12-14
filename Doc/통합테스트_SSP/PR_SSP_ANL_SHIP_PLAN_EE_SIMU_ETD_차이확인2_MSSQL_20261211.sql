-- ==============================================================================================================
-- PR_SSP_ANL_SHIP_PLAN_EE P_SHIP_PLAN_SIMU_ETD 차이 2차 확인 MSSQL(AS-IS) (HQ00, NJ00, 2026-12-11 실행분)
-- 1차 회신(V0 ~ V7) 결과
--   차이 1  20261210, 20261212 출하확정 : 클라우드 SP 결과 919,800, 118,686 / AS-IS 0
--           AS-IS 출하확정 행 최종 수정 15:17:06 이 결과 생성 15:17:04 보다 늦음. SP 가 같은 실행 끝에서 출하요청을 출하확정으로 바꿈
--           (원문 Oracle 5150 ~ 5242줄 확정구간 안 출하요청 → SSP_ANL_SHIP_CONFIRM, 5851줄 출하요청 CONFIRM_FLAG UPDATE)
--           클라우드는 당일 5번 실행(15:14, 15:56, 15:59, 16:42, 16:54). 앞 실행이 만든 출하확정을 뒤 실행이 읽음
--   차이 2  확정구간 이후(HQ00 20261223 ~ 20270121, NJ00 20261221 ~ 20270118) 출하요청 : 클라우드 0 / AS-IS 있음
--           [V7] 클라우드 SSP_ANL_SHIP_REQ_EE CONFIRM_FLAG = 'N' 행 0건, AS-IS HQ00 68건, NJ00 8건(최종 수정 2026-11-20)
--           SP 1-5 단계(원문 Oracle 1713 ~ 2230줄)는 최신 SCP FN 계획 버전이 SSP_ANL_SHIP_REQ_EE 에 없고 SCP I/F 막힘이 없으면
--           확정구간 이후 미확정 요청을 지우고 SCP 출하계획(SCP_ANL_SHIPMENT_PLAN_SEMI, SCP_OPT_SHIPMENT_PLAN_PEGGING_V)으로 다시 만듦
-- 이 파일 : 차이 2 가 1-5 단계 재생성(삭제 뒤 새 요청 0건)인지, 원래 데이터가 없는 것인지 가림 + 차이 1 출하확정 생성 시각
-- 조회 전용(SELECT), 치환 변수 없음, 전체 실행 가능. AS-IS 개발 DB 기준 [W5] 93.5초, [W6] 12.4초
-- 보는 법
--   [W1] SP 가 고르는 최신 SCP FN 버전(첫 행) / [W2] 출하요청의 SCP 버전별 건수. 첫 행 버전이 [W2] 에 없으면 그날 첫 실행에서 재생성함
--   [W3] SCP I/F 막힘(FP_TARGET_YN = 'N') 행이 [W1] 첫 행 PLAN_START 에 있으면 재생성 안 함
--   [W4] 출하요청 이력 SSP_ANL_SHIP_REQ_EE_H 최근 2일 TRANS_TYPE D(삭제), I(생성) 건수. 클라우드에 D 만 있고 I 가 0 이면 차이 2 원인 확정
--   [W5] 최신 FN 버전의 SCP 출하계획 원천 건수. 0 이면 새 요청을 만들 원천이 없음
--   [W6] 당일 생성된 출하확정(CHANGE_TYPE = 'C') 생성 시각별 건수. 차이 1 의 출하확정이 몇 시 실행에서 생겼는지 확인
-- ==============================================================================================================

-- ==============================================================================================================
-- [W1] SP 가 고르는 SCP FN 계획 버전 (사업부 EE, WEEKLY, 첫 행 = SP 사용 버전)
-- ==============================================================================================================
SELECT TOP 5 A.DIVISION_ID, A.PLAN_START_YYYYMMDD, A.PLAN_TYPE, A.PLAN_SEQ, A.PLAN_TYPE_ORDER
     , A.CONFIRM_FLAG, A.CONFIRM_DATE, A.ACTIVE_FLAG, A.PLAN_STATUS
  FROM dbo.SCP_PLAN_VERSION_V A WITH (NOLOCK)
 WHERE A.DIVISION_ID = 'EE'
   AND A.PLAN_CYCLE  = 'WEEKLY'
   AND A.PLAN_TYPE   = 'FN'
 ORDER BY A.PLAN_START_YYYYMMDD DESC, CASE WHEN A.PLAN_TYPE_ORDER IS NULL THEN 1 ELSE 0 END, A.PLAN_TYPE_ORDER DESC, A.PLAN_SEQ DESC
;
GO

-- ==============================================================================================================
-- [W2] 출하요청 SSP_ANL_SHIP_REQ_EE 의 SCP 버전별 건수 (FROM 법인 HQ00, NJ00)
-- ==============================================================================================================
SELECT R.FROM_COMPANY_ID, R.SCP_PLAN_START_YYYYMMDD, R.SCP_PLAN_TYPE, R.SCP_PLAN_SEQ, R.CONFIRM_FLAG
     , COUNT(*) AS ROW_CNT, SUM(R.QTY) AS QTY
     , MIN(R.ETD_DATE) AS MIN_ETD, MAX(R.ETD_DATE) AS MAX_ETD
     , MIN(R.CREATION_DATE) AS MIN_CREATION, MAX(R.LAST_UPDATE_DATE) AS MAX_LAST_UPDATE
     , MAX(R.CREATED_BY) AS CREATED_BY
  FROM dbo.SSP_ANL_SHIP_REQ_EE R WITH (NOLOCK)
 WHERE R.FROM_COMPANY_ID IN ('HQ00', 'NJ00')
 GROUP BY R.FROM_COMPANY_ID, R.SCP_PLAN_START_YYYYMMDD, R.SCP_PLAN_TYPE, R.SCP_PLAN_SEQ, R.CONFIRM_FLAG
 ORDER BY R.FROM_COMPANY_ID, R.SCP_PLAN_START_YYYYMMDD DESC, R.SCP_PLAN_SEQ DESC, R.CONFIRM_FLAG
;
GO

-- ==============================================================================================================
-- [W3] SCP I/F 막힘 SCP_PLN_INTERFACE_YN (사업부 EE, 최신 FN 버전 PLAN_START. 0행이면 막힘 없음)
-- ==============================================================================================================
SELECT A.DIVISION_ID, A.PLAN_START_YYYYMMDD, A.FP_TARGET_YN, A.MRP_TARGET_YN, A.DM_RTF_YN
  FROM dbo.SCP_PLN_INTERFACE_YN A WITH (NOLOCK)
 WHERE A.DIVISION_ID         = 'EE'
   AND A.PLAN_START_YYYYMMDD = (SELECT TOP 1 V.PLAN_START_YYYYMMDD FROM dbo.SCP_PLAN_VERSION_V V WITH (NOLOCK)
                   WHERE V.DIVISION_ID = 'EE' AND V.PLAN_CYCLE = 'WEEKLY' AND V.PLAN_TYPE = 'FN'
                   ORDER BY V.PLAN_START_YYYYMMDD DESC, CASE WHEN V.PLAN_TYPE_ORDER IS NULL THEN 1 ELSE 0 END, V.PLAN_TYPE_ORDER DESC, V.PLAN_SEQ DESC)
;
GO

-- ==============================================================================================================
-- [W4] 출하요청 이력 SSP_ANL_SHIP_REQ_EE_H 최근 2일 (D 삭제, I 생성)
-- ==============================================================================================================
SELECT H.FROM_COMPANY_ID, CONVERT(VARCHAR(16), H.HISTORY_CREATION_DATE, 120) AS HIST_TIME, H.TRANS_TYPE
     , H.SCP_PLAN_START_YYYYMMDD, H.SCP_PLAN_SEQ, H.CONFIRM_FLAG
     , COUNT(*) AS ROW_CNT, SUM(H.QTY) AS QTY, MIN(H.ETD_DATE) AS MIN_ETD, MAX(H.ETD_DATE) AS MAX_ETD
  FROM dbo.SSP_ANL_SHIP_REQ_EE_H H WITH (NOLOCK)
 WHERE H.HISTORY_CREATION_DATE >= DATEADD(DAY, -1, CONVERT(DATE, GETDATE()))
   AND H.FROM_COMPANY_ID IN ('HQ00', 'NJ00')
 GROUP BY H.FROM_COMPANY_ID, CONVERT(VARCHAR(16), H.HISTORY_CREATION_DATE, 120), H.TRANS_TYPE, H.SCP_PLAN_START_YYYYMMDD, H.SCP_PLAN_SEQ, H.CONFIRM_FLAG
 ORDER BY 1, 2, 3
;
GO

-- ==============================================================================================================
-- [W5] 최신 FN 버전의 SCP 출하계획 원천 건수 (당일 이후 일자)
-- ==============================================================================================================
SELECT 'SCP_ANL_SHIPMENT_PLAN_SEMI' AS SRC, P.PLAN_START_YYYYMMDD, P.PLAN_TYPE
     , COUNT(*) AS ROW_CNT, MIN(P.YYYYMMDD) AS MIN_YMD, MAX(P.YYYYMMDD) AS MAX_YMD
  FROM dbo.SCP_ANL_SHIPMENT_PLAN_SEMI P WITH (NOLOCK)
 WHERE P.PLAN_START_YYYYMMDD = (SELECT TOP 1 V.PLAN_START_YYYYMMDD FROM dbo.SCP_PLAN_VERSION_V V WITH (NOLOCK)
                   WHERE V.DIVISION_ID = 'EE' AND V.PLAN_CYCLE = 'WEEKLY' AND V.PLAN_TYPE = 'FN'
                   ORDER BY V.PLAN_START_YYYYMMDD DESC, CASE WHEN V.PLAN_TYPE_ORDER IS NULL THEN 1 ELSE 0 END, V.PLAN_TYPE_ORDER DESC, V.PLAN_SEQ DESC)
   AND P.PLAN_TYPE           = 'FN'
   AND P.YYYYMMDD           >= CONVERT(VARCHAR(8), GETDATE(), 112)
 GROUP BY P.PLAN_START_YYYYMMDD, P.PLAN_TYPE
;
GO

-- ==============================================================================================================
-- [W6] 당일 생성 출하확정 SSP_ANL_SHIP_CONFIRM (CHANGE_TYPE = C, FROM 사이트 법인 HQ00, NJ00) 생성 시각별
-- ==============================================================================================================
SELECT C.FROM_SITE_COMPANY_ID, CONVERT(VARCHAR(16), C.CREATION_DATE, 120) AS CREATE_TIME, C.DIVISION_ID, C.FROM_SITE, C.YYYYMMDD
     , COUNT(*) AS ROW_CNT, SUM(C.QTY) AS QTY, MAX(C.CREATED_BY) AS CREATED_BY
  FROM dbo.SSP_ANL_SHIP_CONFIRM C WITH (NOLOCK)
 WHERE C.CREATION_DATE        >= CONVERT(DATE, GETDATE())
   AND C.CHANGE_TYPE           = 'C'
   AND C.FROM_SITE_COMPANY_ID IN ('HQ00', 'NJ00')
 GROUP BY C.FROM_SITE_COMPANY_ID, CONVERT(VARCHAR(16), C.CREATION_DATE, 120), C.DIVISION_ID, C.FROM_SITE, C.YYYYMMDD
 ORDER BY 1, 2, 5
;
GO

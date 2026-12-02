-- [VQ-30] 사전점검 No 14 시험 전 출하요청 집계 (사업부, 유형, 월, 주)
-- 대상 : DM_PLN_SHIPMENT_REQ, SCM_SYS_CALENDAR_M
-- 실행 : 산출 실행 전 1회, 결과를 파일로 저장. 시험 후 같은 P_FROM 값으로 다시 실행해 비교
WITH PRM AS (SELECT '20261201' AS P_FROM FROM DUAL)   /* 출하일 시작 = 시험일. 이 줄의 값만 바꿔 실행 */
SELECT A.DIVISION_ID
     , A.SITE_TYPE
     , B.BASIS_YYYYMM
     , B.ISO_YYYYWW
     , COUNT(*)   AS ROW_CNT
     , SUM(A.QTY) AS QTY
  FROM DM_PLN_SHIPMENT_REQ A
     , SCM_SYS_CALENDAR_M B
     , PRM
 WHERE B.BASIS_YYYYMMDD = A.YYYYMMDD
   AND A.YYYYMMDD >= PRM.P_FROM
 GROUP BY A.DIVISION_ID
        , A.SITE_TYPE
        , B.BASIS_YYYYMM
        , B.ISO_YYYYWW
 ORDER BY A.DIVISION_ID
        , A.SITE_TYPE
        , B.BASIS_YYYYMM
        , B.ISO_YYYYWW;

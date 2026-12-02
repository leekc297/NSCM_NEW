-- [VQ-29] 사전점검 No 14 시험 전 확정 집계 (사업부, 월, 주, 상태, 변경유형)
-- 대상 : SSP_ANL_SHIP_CONFIRM, SCM_SYS_CALENDAR_M
-- 실행 : 산출 실행 전 1회, 결과를 파일로 저장. 시험 후 같은 P_FROM 값으로 다시 실행해 비교
WITH PRM AS (SELECT '20261201' AS P_FROM FROM DUAL)   /* 출하일 시작 = 시험일. 이 줄의 값만 바꿔 실행 */
SELECT A.DIVISION_ID
     , B.BASIS_YYYYMM
     , B.ISO_YYYYWW
     , A.SHIPMENT_STATUS
     , A.CHANGE_TYPE
     , COUNT(*)   AS ROW_CNT
     , SUM(A.QTY) AS QTY
  FROM SSP_ANL_SHIP_CONFIRM A
     , SCM_SYS_CALENDAR_M B
     , PRM
 WHERE B.BASIS_YYYYMMDD = A.YYYYMMDD
   AND A.YYYYMMDD >= PRM.P_FROM
 GROUP BY A.DIVISION_ID
        , B.BASIS_YYYYMM
        , B.ISO_YYYYWW
        , A.SHIPMENT_STATUS
        , A.CHANGE_TYPE
 ORDER BY A.DIVISION_ID
        , B.BASIS_YYYYMM
        , B.ISO_YYYYWW
        , A.SHIPMENT_STATUS
        , A.CHANGE_TYPE;

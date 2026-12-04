SELECT
/*
 * Program ID   : SCM_DNM_PLAN_FROZEN_V
 * Description  : FP 8 주 확정 계획 정보
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2018.01.26   Kim Jaejung    Initial Release [PJ20170278] 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
 * 2018.04.20   KSG            대상 테이블 변경
 * 2018.05.14   Kim Jihye      fp_production_type TEST, REWORK 제외
 * 2018.06.18   Kim Jihye      fp_production_type M/C(형교환) 제외
 * 2018. 06.29  Kim jaejung    소형 대표 ITEM_ID 로 실적 생성 로직 추가 (소형)
 * 2026.07.06   ZIONEX   [PJ202650304] NextSCM Migration
 */
/*
SELECT FN_GET_SCM_SITE_ID_PLANT(A.PLANT_ID
                               ) AS SCM_SITE_ID
*/
       FN_GET_SCM_SITE_ID_PLANT(A.PLANT_ID
                              , (SELECT SA.SCP_OPERATION_GROUP
                                   FROM SCM_MST_ITEM_SN SA
                                  WHERE 1 = 1
                                    AND SA.ITEM_ID = NVL(B.PACKER_PLAN_ITEM_ID, A.ITEM_ID)
                                    AND SA.DIVISION_ID = A.DIVISION_ID
                                    AND ROWNUM = 1)) AS SCM_SITE_ID
     , A.COMPANY_ID
     , A.DIVISION_ID
     , A.SITE_ID
     , A.PLANT_ID
     , A.FACTORY_ID
     , A.OPERATION_ID
     , A.LOCATION
     , A.TOP_ITEM_ID
     , NVL(B.PACKER_PLAN_ITEM_ID, A.ITEM_ID) AS ITEM_ID   /* 2018.06.29 */
     , A.ITEM_ID AS ORIGIN_ITEM_ID   /* 2018.06.29 */
     , A.FP_PRODUCTION_TYPE
     , A.MARKET
     , A.LINE_ID
     , A.ELECTRODE_TYPE
     , A.PLAN_DATE
     , A.PLAN_QTY   /* OUT 수량 */
       /* IN 수량 */
     , CASE WHEN A.PLAN_IN_QTY <= 0 THEN A.PLAN_QTY
            ELSE A.PLAN_IN_QTY
       END AS PLAN_IN_QTY
     , A.EQUIPMENT_ID
  FROM SCM_DNM_FP_RELEASE_PLAN_V_SN A
     , SCP_MST_FINAL_ITEM B   /* 2018.06.29 */
 WHERE A.DIVISION_ID = B.DIVISION_ID(+)
   AND A.ITEM_ID = B.ITEM_ID(+)
   AND NVL(A.FP_PRODUCTION_TYPE, '-') NOT IN ('TEST', 'REWORK', 'M/C')   /* 2018.05.14, 2018.06.18  Kim Jihye */
       /* TEST : 공장 내부 Test  'M/C' : 형교환계획 */
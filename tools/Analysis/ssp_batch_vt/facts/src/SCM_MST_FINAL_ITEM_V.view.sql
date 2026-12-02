SELECT DISTINCT
/****************************************************************************
* PROJECT       : LG CHEM SCP PRJ.
* VIEW NAME     : SCM_MST_FINAL_ITEM_V
* DESCRIPTION   : 전극,셀,팩공정그룹의 최종공정의 ITEM을 조회
*
* PROGRAM HISTORY
*--------------------------------------------------------------
*  DATE      IN CHARGE           DESCRIPTION
*--------------------------------------------------------------
* 2018-01-19   YYDOK        INITIAL
* 2023-06-01   KSG          PJ20230691R LGES SCM 역량 강화 위한 SCP 개선과제 이행 : 활성화 대응 준비 - SCM_MST_FINAL_ITEM_ORIGIN_DIV_V 사용
*************************************************************************** */
       I.DIVISION_ID
     , I.ITEM_ID
     , I.OPERATION_GROUP_ID  /* E:ELECTRODE, A:CELL, P:PACK */
     , I.NICK_NAME
     , I.ITEM_CLASS
     , I.ITEM_CLASS_NAME
     , I.ELECTRODE_TYPE
     , I.TCO_CELL_YN
     , I.RACK_YN  /* 20201014 PJ20202001 RACK Item Flag 추가 */
     , I.DC_YN
     , I.IS_YN  /* 20220602 PJ20216891 ISUZU Item 구분 */
     , I.CELL_TYPE
  FROM SCM_MST_FINAL_ITEM_ORIGIN_DIV_V I
 WHERE 1 = 1

UNION

/*********************************************
-- 2.  CELL,PACK이 다른 사업부에 FINAL ITEM으로 생산될 수 : JV 등 별도 처리 필요 없음
*********************************************/
SELECT DISTINCT
       '40' AS DIVISION_ID
     , I.ITEM_ID
     , I.OPERATION_GROUP_ID  /* E:ELECTRODE, A:CELL, P:PACK */
     , I.NICK_NAME
     , I.ITEM_CLASS
     , I.ITEM_CLASS_NAME
     , I.ELECTRODE_TYPE
     , I.TCO_CELL_YN
     , I.RACK_YN  /* 20201014 PJ20202001 RACK Item Flag 추가 */
     , I.DC_YN
     , I.IS_YN  /* 20220602 PJ20216891 ISUZU Item 구분 */
     , I.CELL_TYPE
  FROM SCM_MST_FINAL_ITEM_ORIGIN_DIV_V I
 WHERE 1 = 1
   AND I.DIVISION_ID IN ('81', '82')
   AND I.OPERATION_GROUP_ID IN ('A', 'P', '')

UNION

SELECT DISTINCT
       '81' AS DIVISION_ID
     , I.ITEM_ID
     , I.OPERATION_GROUP_ID  /* E:ELECTRODE, A:CELL, P:PACK */
     , I.NICK_NAME
     , I.ITEM_CLASS
     , I.ITEM_CLASS_NAME
     , I.ELECTRODE_TYPE
     , I.TCO_CELL_YN
     , I.RACK_YN  /* 20201014 PJ20202001 RACK Item Flag 추가 */
     , I.DC_YN
     , I.IS_YN  /* 20220602 PJ20216891 ISUZU Item 구분 */
     , I.CELL_TYPE
  FROM SCM_MST_FINAL_ITEM_ORIGIN_DIV_V I
 WHERE 1 = 1
   AND I.DIVISION_ID IN ('40', '82')
   AND I.OPERATION_GROUP_ID IN ('A', 'P', '')

UNION

SELECT DISTINCT
       '82' AS DIVISION_ID
     , I.ITEM_ID
     , I.OPERATION_GROUP_ID  /* E:ELECTRODE, A:CELL, P:PACK */
     , I.NICK_NAME
     , I.ITEM_CLASS
     , I.ITEM_CLASS_NAME
     , I.ELECTRODE_TYPE
     , I.TCO_CELL_YN
     , I.RACK_YN  /* 20201014 PJ20202001 RACK Item Flag 추가 */
     , I.DC_YN
     , I.IS_YN  /* 20220602 PJ20216891 ISUZU Item 구분 */
     , I.CELL_TYPE
  FROM SCM_MST_FINAL_ITEM_ORIGIN_DIV_V I
 WHERE 1 = 1
   AND I.DIVISION_ID IN ('40', '81')
   AND I.OPERATION_GROUP_ID IN ('A', 'P', '')
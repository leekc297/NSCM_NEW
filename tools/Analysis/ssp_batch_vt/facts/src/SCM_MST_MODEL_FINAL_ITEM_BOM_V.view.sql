SELECT
/****************************************************************************
  * PROJECT       : LG CHEM SCP PRJ.
  * VIEW NAME     : SCM_MST_MODEL_FINAL_ITEM_BOM_V
  * DESCRIPTION   : MODEL별 전극,셀,팩공정그룹의 최종공정의 ITEM으로 구성된 ONE LEVEL BOM
  *
  * PROGRAM HISTORY
  *--------------------------------------------------------------
  *  DATE      IN CHARGE           DESCRIPTION
  *--------------------------------------------------------------
  * 2018-02-20   YYDOK        INITIAL
  * 2018-06-15   YYDOK        scm_mst_bom_sn -> SCM_MST_BOM_EFFECTIVE_SN 유효일자반영
  * 2018-10-09   YYDOK        MODEL의 CHILD ITEM의 PARENT도 모두 유효한 BOM인지 CHECK반영
  * 2018-10-15   YYDOK        ACTIVE_FLAG='N'인 CHILD_ITEM_ID 제외
  * 2018-11-26   YYDOK        TCO_CELL_YN 추가
  * 2018-12-06   YYDOK        C.ALT_PRIORITY='Y' 조건추가
  * 2018-12-26   yydok        X.CONCATENATE_ITEM LIKE C.CONCATENATE_ITEM + '^%'  ^추가
  * 2019-02-25   yydok        SCM_MST_BOM_EFFECTIVE_SN => scm_mst_bom_sn
  * 2021-02-19   ksg          C20210219-000229 SCP BOM Logic 변경 건 : Company 별로 유효한 Model만 적용
  * 2021-03-09   SEO          PJ20209642 LGES Digital SCM Level.3 달성을 위한 개선 : SCP 대치 BOM 적용
  * 2023-06-02   KSG          PJ20230691 LGES SCM 역량 강화 위한 SCP 개선과제 이행 : 활성화 대응 Cell Prod/Assy 구분자 추가
  *************************************************************************** */
       B.DIVISION_ID
     , B.PLANT_ID
     , B.MODEL_ID
     , B.CHILD_ITEM_ID
     , V.OPERATION_GROUP_ID
     , CASE V.OPERATION_GROUP_ID WHEN 'P' THEN 1  /* 전지 팩 */
                                 WHEN 'A' THEN 2  /* 전지 셀 */
                                 WHEN 'E' THEN 3  /* 전지 전극 */
                                 ELSE 9
       END AS OPERATION_SORT_NO
     , V.ELECTRODE_TYPE
     , TO_DATE('20000101', 'YYYYMMDD') AS EFF_START_DATE
     , TO_DATE('99991231', 'YYYYMMDD') AS EFF_END_DATE
     , V.TCO_CELL_YN
     , SUM(B.ACCUMULATED_CHILD_QTY)    AS ACCUMULATED_CHILD_QTY
     , V.CELL_TYPE  /* 20230602 PJ20230691 활성화 대응 Cell Prod/Assy 구분자 추가 */
  FROM (SELECT X.*
          /* FROM scm_mst_bom_sn x */
          FROM SCM_MST_BOM_SN_V X  /* 2021-03-09 SCP 대치 BOM 적용 */
             , SCM_MST_ITEM_SN I
         WHERE 1 = 1
           AND X.CHILD_DIVISION_ID = I.DIVISION_ID
           AND X.CHILD_ITEM_ID     = I.ITEM_ID
           AND X.CHILD_COMPANY_ID  = I.COMPANY_ID  /* A002 빈강 추가 따른 조건 추가 */
           AND X.CHILD_SITE_ID     = I.SITE_ID
           AND I.ACTIVE_FLAG       = 'Y'
       ) B
     , SCM_MST_FINAL_ITEM_V V
     , SCM_MST_ITEM_SN       MI   /* 20210219 C20210219-000229  Company 별로 유효한 Model만 적용 */
 WHERE 1 = 1
   AND B.DIVISION_ID   = V.DIVISION_ID
   AND B.CHILD_ITEM_ID = V.ITEM_ID
   AND B.ALT_PRIORITY  = 'Y'  /* => FP에서 MODEL별로 전개한 테이블에 적용. */
   /* AND ( b.alt_id IS NULL OR ISNULL(b.alt_priority,'') ='Y') */
   /* 20210219 C20210219-000229  Company 별로 유효한 Model만 적용 */
   AND B.DIVISION_ID   = MI.DIVISION_ID
   AND B.MODEL_ID      = MI.ITEM_ID
   AND B.COMPANY_ID    = MI.COMPANY_ID  /* A002 빈강 추가 따른 조건 추가 */
   AND B.SITE_ID       = MI.SITE_ID
   AND MI.ACTIVE_FLAG  = 'Y'
 GROUP BY B.DIVISION_ID, B.PLANT_ID, B.MODEL_ID, B.CHILD_ITEM_ID, V.OPERATION_GROUP_ID, V.ELECTRODE_TYPE, V.TCO_CELL_YN, V.CELL_TYPE
SELECT IA.SCM_SITE_ID
     , NVL(A.COMPANY_ID, '*')                                       AS COMPANY_ID
     , A.DIVISION_ID
     , NVL(A.SITE_ID, '*')                                          AS SITE_ID
     , NVL(A.PLANT_ID, '*')                                         AS PLANT_ID
     , NVL(A.FACTORY_ID, '*')                                       AS FACTORY_ID
     , NVL(A.STORAGE_ID, '*')                                       AS STORAGE_ID
     , A.CUTOFF_DATE - 1                                            AS CUTOFF_DATE   /* STOCK은 BOH 일자 기준 처리되어 EOH 기준일자로 변경 */
     , A.SEQ
     , A.STOCK_TYPE
     , A.ITEM_ID
     , A.ITEM_ID                                                    AS ORIGIN_ITEM_ID
     , NVL(A.QTY2, 0) + NVL(A.MOVING_QTY, 0) + NVL(A.DEFECT_QTY, 0) AS SCM_QTY       /* 출하가능재고에서 MOVING_QTY 제외 */
     , NVL(A.QTY2, 0)                                               AS SSP_QTY
     , A.LANE
     , A.PRODUCTION_TYPE
     , A.AVAILABLE_DATE
     , A.REMAIN_LEAD_TIME
     , A.HOLDING_DATE
     , A.QTY
     , A.QTY_UOM
     , A.STOCK_STATUS
     , A.OPERATION_ID
     , A.LINE_ID
     , A.OUTSOURCING_FLAG
     , A.OUTSOURCING_FACTORY
     , A.DESCRIPTION
     , A.FP_APPLY_OPERATION_ID
     , A.FP_APPLY_ITEM_ID
     , A.FP_APPLY_WIPQTY
     , FN_SCM_SYS_NVL(A.WIPHOLD_YN, 'N')                            AS WIPHOLD_YN
     , FN_SCM_SYS_NVL(A.QMS_HOLD_YN, 'N')                           AS QMS_HOLD_YN
     , A.WIP_TYPE_CODE
     , A.QTY2
     , A.MODIFY_FP_APPLY_WIPQTY
     , A.MODIFY_DESCRIPTION
     , A.CAL_QTY
     , A.FORMATION_REWORK_TYPE
     , A.INSERT_ID
     , A.INSERT_TIME
     , A.UPDATE_ID
     , A.UPDATE_TIME
     , A.LOCATION
     , A.MOVING_QTY
     , A.CAPA_GRD_CODE
     , A.VLTG_GRD_CODE
     , A.RSST_GRD_CODE
     , A.DEFECT_QTY
     , A.UNHOLD_EXP_DATE
     , A.MES_MAP_SLOC
  FROM SCM_DNM_STOCK_SN A
     , ( SELECT D.DIVISION_ID
              , D.PLANT_ID
              , D.SITE_ID
              , D.COMPANY_ID
              , D.SCM_SITE_ID
              , C.ITEM_ID
           FROM SCM_MST_SITE_ITEM C
              , SCM_MST_SITE       D
          WHERE C.DIVISION_ID = D.DIVISION_ID
            AND C.SCM_SITE_ID = D.SCM_SITE_ID
            AND D.SITE_TYPE   = 'PLANT'
            AND D.OSP_YN      = 'Y'
            AND D.VALID_YN    = 'Y' ) IA
     , SCM_MST_ITEM_SN B
 WHERE IA.DIVISION_ID = A.DIVISION_ID
   AND IA.SITE_ID     = A.SITE_ID
   AND IA.ITEM_ID     = A.ITEM_ID
   AND A.COMPANY_ID   = B.COMPANY_ID
   AND A.DIVISION_ID  = B.DIVISION_ID
   AND A.SITE_ID      = B.SITE_ID
   AND A.ITEM_ID      = B.ITEM_ID
   AND A.STORAGE_ID  IN (SELECT COLUMN_VALUE
                           FROM TABLE(FN_LIST_LOOKUP_VALUE('SSP_DNM_ESS_PACKER_STOCK_V', 'PEOPLEWORK_STORAGE')))
   AND B.ITEM_TYPE    = 'P'
   AND A.DIVISION_ID  = '82'
   AND A.CUTOFF_DATE  > TRUNC(SYSDATE) - 3
   AND A.CUTOFF_DATE <= TRUNC(SYSDATE)
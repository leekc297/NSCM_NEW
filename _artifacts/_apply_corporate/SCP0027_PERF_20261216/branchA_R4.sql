SELECT /*+ NO_MERGE NO_MERGE(IA) LEADING(IA XA XD XB XC) USE_NL(XA XB XC) INDEX(XA IX03_SCM_MST_MODEL_BOM) USE_HASH(XD) */
                               DISTINCT
                               XA.DIVISION_ID
                             , XA.MODEL_ID
                             , XA.CHILD_ITEM_ID
                             , XD.OPERATION_GROUP_ID
                          FROM (SELECT DISTINCT PA.DIVISION_ID, PA.ITEM_ID, PB.PLANT_ID
                                  FROM (SELECT DISTINCT DIVISION_ID, ITEM_ID FROM SCP_ANL_PRODUCTION_PLAN
                                         WHERE DIVISION_ID IN (SELECT DIVISION_ID FROM SCM_MST_DIVISION WHERE ATTRIBUTE3 <> 'EE' AND DIVISION_ID <> '82') AND PLAN_START_YYYYMMDD >= '20261109' AND OPERATION_GROUP = 'A' AND MEASURE = 'PROD_PLAN_AMEND') PA
                                     , (SELECT DISTINCT DIVISION_ID, PLANT_ID FROM SCM_MST_MODEL_BOM WHERE DIVISION_ID IN (SELECT DIVISION_ID FROM SCM_MST_DIVISION WHERE ATTRIBUTE3 <> 'EE' AND DIVISION_ID <> '82')) PB
                                 WHERE PB.DIVISION_ID = PA.DIVISION_ID
                               ) IA
                             , SCM_MST_MODEL_BOM XA
                             , SCM_MST_FINAL_ITEM_V XD
                             , SCM_MST_ITEM_SN XB
                             , SCM_MST_ITEM_SN XC
                         WHERE XA.DIVISION_ID        = IA.DIVISION_ID
                           AND XA.PLANT_ID           = IA.PLANT_ID
                           AND XA.MODEL_ID           = IA.ITEM_ID
                           AND XA.DIVISION_ID        = XD.DIVISION_ID
                           AND XA.CHILD_ITEM_ID      = XD.ITEM_ID
                           AND XA.CHILD_DIVISION_ID  = XB.DIVISION_ID
                           AND XA.CHILD_ITEM_ID      = XB.ITEM_ID
                           AND XA.CHILD_COMPANY_ID   = XB.COMPANY_ID
                           AND XA.CHILD_SITE_ID      = XB.SITE_ID
                           AND XA.DIVISION_ID        = XC.DIVISION_ID
                           AND XA.MODEL_ID           = XC.ITEM_ID
                           AND XA.COMPANY_ID         = XC.COMPANY_ID
                           AND XA.SITE_ID            = XC.SITE_ID
                           AND XA.ALT_PRIORITY       = 'Y'
                           AND XB.ACTIVE_FLAG        = 'Y'
                           AND XC.ACTIVE_FLAG        = 'Y'
                           AND XD.OPERATION_GROUP_ID = 'E'
                       
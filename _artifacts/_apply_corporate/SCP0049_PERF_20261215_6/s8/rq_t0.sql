/* TAG_t0 */             SELECT TE.DIVISION_ID
                 , TE.COMPANY_ID
                 , TE.SITE_ID
                 , TE.PLANT_ID
                 , TE.FACTORY_ID
                 , TE.LINE_ID
                 , TE.ELECTRODE_TYPE
                 , TE.OPERATION_ID
                 , 'LA002'                                 /* LOSS_CODE */
                 , TE.ITEM_ID
                 , 0                                       /* LANE_QTY */
                 , NULL                                    /* YYYYMMDD */
                 , TE.MONTH                                /* YYYYMM */
                 , NULL                                    /* YYYY */
                 , CASE WHEN LV.ATTRIBUTE1 = 'DAILY CAPA' THEN TE.DAILY_CAPA
                        WHEN LV.ATTRIBUTE1 = 'TACT TIME'  THEN TE.TACT_TIME END       /* ITEM_VALUE */
              FROM SCM_MST_TACT_TIME_SN     TE
                 , GT_SCP0049_STD_ITEM_TACT I
                 , SCM_SYS_LOOKUP_VALUE_SN  LV             -- 2020/11/18, khj79
             WHERE 1 = 1
               AND TE.DIVISION_ID    = I.DIVISION_ID
               AND TE.COMPANY_ID     = I.COMPANY_ID
               AND TE.SITE_ID        = I.SITE_ID
               AND TE.PLANT_ID       = I.PLANT_ID
               AND TE.FACTORY_ID     = I.FACTORY_ID
               AND TE.OPERATION_ID   = I.OPERATION_ID
               AND TE.LINE_ID        = I.LINE_ID
               AND UPPER(TE.ELECTRODE_TYPE) = UPPER(I.ELECTRODE_TYPE)
               AND TE.ITEM_ID        = I.ITEM_ID
               AND TE.PLANT_ID       = LV.SEGMENT2
               AND TE.OPERATION_ID   = LV.SEGMENT3
               AND LV.LOOKUP_TYPE_CODE = 'CAPA_UI_CAPA_DEFINIT'
               AND LV.SEGMENT1         = 'LA002'
               AND LV.ACTIVE_FLAG      = 'Y'
               AND TE.MONTH           >= '202612'
               AND TE.MONTH           <= '202712'

            -- TACT TIME 공정 인 경우 DAILY CAPA 도 보여주기 위한 처리
            UNION ALL

            SELECT TE.DIVISION_ID
                 , TE.COMPANY_ID
                 , TE.SITE_ID
                 , TE.PLANT_ID
                 , TE.FACTORY_ID
                 , TE.LINE_ID
                 , TE.ELECTRODE_TYPE
                 , TE.OPERATION_ID
                 , CASE WHEN LV.ATTRIBUTE1 = 'TACT TIME' THEN 'LA999' ELSE 'LA998' END   --E20260629-000313 DAILY_CAPA/TACT_TIME 둘다 항상 표시
                 , TE.ITEM_ID
                 , 0                                       /* LANE_QTY */
                 , NULL                                    /* YYYYMMDD */
                 , TE.MONTH                                /* YYYYMM */
                 , NULL                                    /* YYYY */
                 , CASE WHEN LV.ATTRIBUTE1 = 'TACT TIME'  THEN TE.DAILY_CAPA              --E20260629-000313 DAILY_CAPA/TACT_TIME 둘다 항상 표시
                        WHEN LV.ATTRIBUTE1 = 'DAILY CAPA' THEN TE.TACT_TIME END           --E20260629-000313 DAILY_CAPA/TACT_TIME 둘다 항상 표시
              FROM SCM_MST_TACT_TIME_SN     TE
                 , GT_SCP0049_STD_ITEM_TACT I
                 , SCM_SYS_LOOKUP_VALUE_SN  LV             -- 2020/11/18, khj79
             WHERE 1 = 1
               AND TE.DIVISION_ID    = I.DIVISION_ID
               AND TE.COMPANY_ID     = I.COMPANY_ID
               AND TE.SITE_ID        = I.SITE_ID
               AND TE.PLANT_ID       = I.PLANT_ID
               AND TE.FACTORY_ID     = I.FACTORY_ID
               AND TE.OPERATION_ID   = I.OPERATION_ID
               AND TE.LINE_ID        = I.LINE_ID
               AND UPPER(TE.ELECTRODE_TYPE) = UPPER(I.ELECTRODE_TYPE)
               AND TE.ITEM_ID        = I.ITEM_ID
               AND TE.PLANT_ID       = LV.SEGMENT2
               AND TE.OPERATION_ID   = LV.SEGMENT3
               AND LV.LOOKUP_TYPE_CODE = 'CAPA_UI_CAPA_DEFINIT'
               AND LV.SEGMENT1         = 'LA002'
               AND LV.ACTIVE_FLAG      = 'Y'
               --AND LV.ATTRIBUTE1     = 'TACT TIME'
               AND TE.MONTH           >= '202612'
               AND TE.MONTH           <= '202712'
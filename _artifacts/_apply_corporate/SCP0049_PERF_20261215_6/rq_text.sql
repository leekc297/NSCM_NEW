
SELECT /*+ OPT_PARAM('optimizer_dynamic_sampling' 2) */ /* [E20261215-SCP0049DS2] 임시 표 추정 행 수 보정(클라우드 표본 추정 0) */ XA.DIVISION_ID
     , XA.COMPANY_ID
     , XA.SITE_ID
     , XA.SITE_NAME
     , XA.PLANT_ID
     , XA.FACTORY_ID
     , XA.FACTORY_NAME
     , XA.LINE_ID
     , XA.LINE_NAME
     , XA.ELECTRODE_TYPE
     , XA.OPERATION_GROUP_NAME
     , XA.OPERATION_ID
     , XA.OPERATION_NAME
     , XA.CATEGORY_ID
     , XA.KEY_ID
     , CASE WHEN XA.LOSS_CODE = 'LA998' THEN 'LA999' ELSE XA.LOSS_CODE END AS LOSS_CODE
     , XA.EDITORBLE_YN
     , XA.ITEM_ID
     , UM.ITEM_CLASS
     , NVL(TRIM(UM.CELL_TYPE), '-') AS CELL_TYPE
     , CASE WHEN XA.LOSS_CODE = 'LA001' THEN XA.LANE_QTY ELSE '-' END AS LANE_QTY
     , NVL(TRIM(M.DEPARTMENT), CASE WHEN XA.SITE_ID = 'A001' THEN C.DEPT_NAME_KO
                                    WHEN XA.SITE_ID = 'A002' THEN C.DEPT_NAME_CN
                                    ELSE C.DEPT_NAME_EN
                               END) AS DEPARTMENT
     , M.USER_ID_1
     , M.USER_ID_2
     , M.USER_ID_3
     , M.USER_ID_4
     , M.USER_ID_5
     , M.USER_ID_6
     , M.USER_ID_7
     , M.USER_ID_8
     , M.USER_ID_9
     , M.USER_ID_10
     , C.USER_NAME AS MANAGER
     , CASE WHEN M.CONFIRM_FLAG = 'Y' THEN 'True' ELSE 'False' END AS CONFIRM_FLAG
     , XA.BEF_M6
     , XA.BEF_M5
     , XA.BEF_M4
     , XA.BEF_M3
     , XA.BEF_M2
     , XA.BEF_M1
     , XA.BEF_M6_RESULT
     , XA.BEF_M5_RESULT
     , XA.BEF_M4_RESULT
     , XA.BEF_M3_RESULT
     , XA.BEF_M2_RESULT
     , XA.BEF_M1_RESULT
     , XA.BEF_BEST
     , XA.BEF_WORST
     , XA.BEF_BEST_RESULT
     , XA.BEF_WORST_RESULT
     , CASE WHEN XA.CATEGORY_ID = 'DAILY CAPA' THEN UM.ITEM_UOM
            ELSE XA.UOM END AS UOM
     , XA.DATA_TABLE
     , XA.CATEGORY_ORDER
     , XA.SORT_ORDER
     , XA.ROW_RANKING
     , XA.ELECTRODE_ORDER
     , XA.PLANT_TYPE
     , XA.WORK_CENTER_ID
     , XA.ERP_SEND_FLAG
    , XA.M_202612
    , XA.M_202701
    , XA.M_202702
    , XA.M_202703
    , XA.M_202704
    , XA.M_202705
    , XA.M_202706
    , XA.M_202707
    , XA.M_202708
    , XA.M_202709
    , XA.M_202710
    , XA.M_202711
    , XA.M_202712

  FROM ( SELECT IA.DIVISION_ID
              , IA.COMPANY_ID
              , IA.SITE_ID
              , IA.SITE_NAME
              , IA.PLANT_ID
              , IA.FACTORY_ID
              , IA.FACTORY_NAME
              , IA.LINE_ID
              , IA.LINE_NAME
              , IA.ELECTRODE_TYPE
              , IA.OPERATION_GROUP_NAME
              , IA.OPERATION_ID
              , IA.OPERATION_NAME
              , IA.CATEGORY_ID
              , IA.KEY_ID
              , IA.LOSS_CODE
              , LK.EDITORBLE_YN
              , IA.ITEM_ID
              , CASE WHEN IA.LOSS_CODE = 'LA001' THEN TO_CHAR(IA.LANE_QTY) ELSE '-' END AS LANE_QTY
              , NVL(MAX(IA.BEF_M6), 0)  AS BEF_M6
              , NVL(MAX(IA.BEF_M5), 0)  AS BEF_M5
              , NVL(MAX(IA.BEF_M4), 0)  AS BEF_M4
              , NVL(MAX(IA.BEF_M3), 0)  AS BEF_M3
              , NVL(MAX(IA.BEF_M2), 0)  AS BEF_M2
              , NVL(MAX(IA.BEF_M1), 0)  AS BEF_M1
              , CASE WHEN IA.LOSS_CODE IN ('LA001', 'LA999', 'LA998') THEN '-'
                     ELSE TO_CHAR(MAX(IA.BEF_M6_RESULT), 'FM99999999990.00') END AS BEF_M6_RESULT
              , CASE WHEN IA.LOSS_CODE IN ('LA001', 'LA999', 'LA998') THEN '-'
                     ELSE TO_CHAR(MAX(IA.BEF_M5_RESULT), 'FM99999999990.00') END AS BEF_M5_RESULT
              , CASE WHEN IA.LOSS_CODE IN ('LA001', 'LA999', 'LA998') THEN '-'
                     ELSE TO_CHAR(MAX(IA.BEF_M4_RESULT), 'FM99999999990.00') END AS BEF_M4_RESULT
              , CASE WHEN IA.LOSS_CODE IN ('LA001', 'LA999', 'LA998') THEN '-'
                     ELSE TO_CHAR(MAX(IA.BEF_M3_RESULT), 'FM99999999990.00') END AS BEF_M3_RESULT
              , CASE WHEN IA.LOSS_CODE IN ('LA001', 'LA999', 'LA998') THEN '-'
                     ELSE TO_CHAR(MAX(IA.BEF_M2_RESULT), 'FM99999999990.00') END AS BEF_M2_RESULT
              , CASE WHEN IA.LOSS_CODE IN ('LA001', 'LA999', 'LA998') THEN '-'
                     ELSE TO_CHAR(MAX(IA.BEF_M1_RESULT), 'FM99999999990.00') END AS BEF_M1_RESULT
              , NVL(MAX(IA.BEF_BEST), 0)  AS BEF_BEST
              , NVL(MAX(IA.BEF_WORST), 0) AS BEF_WORST
              , CASE WHEN IA.LOSS_CODE IN ('LA001', 'LA999', 'LA998') THEN '-'
                     ELSE TO_CHAR(NVL(MAX(IA.BEF_BEST_RESULT), 0), 'FM99999999999999990.000') END AS BEF_BEST_RESULT
              , CASE WHEN IA.LOSS_CODE IN ('LA001', 'LA999', 'LA998') THEN '-'
                     ELSE TO_CHAR(NVL(MAX(IA.BEF_WORST_RESULT), 0), 'FM99999999999999990.000') END AS BEF_WORST_RESULT
              , IA.UOM
              , LK.DATA_TABLE
              , LK.CATEGORY_ORDER
              , LK.SORT_ORDER
              , RANK() OVER (PARTITION BY IA.DIVISION_ID
                                        , IA.COMPANY_ID
                                        , IA.SITE_ID
                                        , IA.PLANT_ID
                                        , IA.FACTORY_ID
                                        , IA.LINE_ID
                                        , UPPER(IA.ELECTRODE_TYPE)
                                        , IA.OPERATION_ID
                                        , IA.LOSS_CODE
                                 ORDER BY IA.ITEM_ID) AS ROW_RANKING
              , CASE WHEN IA.ELECTRODE_TYPE = '-' THEN 'ZZ' ELSE IA.ELECTRODE_TYPE END AS ELECTRODE_ORDER
              , MAX(IA.PLANT_TYPE)     AS PLANT_TYPE
              , MAX(IA.WORK_CENTER_ID) AS WORK_CENTER_ID
              , MAX(IA.ERP_SEND_FLAG)  AS ERP_SEND_FLAG
              ,SUM(CASE WHEN IA.YYYYMM   = 'M_202612' THEN CAST(NVL(IA.ITEM_VALUE, 0) AS NUMBER(20,4)) ELSE 0 END ) AS M_202612
,SUM(CASE WHEN IA.YYYYMM   = 'M_202701' THEN CAST(NVL(IA.ITEM_VALUE, 0) AS NUMBER(20,4)) ELSE 0 END ) AS M_202701
,SUM(CASE WHEN IA.YYYYMM   = 'M_202702' THEN CAST(NVL(IA.ITEM_VALUE, 0) AS NUMBER(20,4)) ELSE 0 END ) AS M_202702
,SUM(CASE WHEN IA.YYYYMM   = 'M_202703' THEN CAST(NVL(IA.ITEM_VALUE, 0) AS NUMBER(20,4)) ELSE 0 END ) AS M_202703
,SUM(CASE WHEN IA.YYYYMM   = 'M_202704' THEN CAST(NVL(IA.ITEM_VALUE, 0) AS NUMBER(20,4)) ELSE 0 END ) AS M_202704
,SUM(CASE WHEN IA.YYYYMM   = 'M_202705' THEN CAST(NVL(IA.ITEM_VALUE, 0) AS NUMBER(20,4)) ELSE 0 END ) AS M_202705
,SUM(CASE WHEN IA.YYYYMM   = 'M_202706' THEN CAST(NVL(IA.ITEM_VALUE, 0) AS NUMBER(20,4)) ELSE 0 END ) AS M_202706
,SUM(CASE WHEN IA.YYYYMM   = 'M_202707' THEN CAST(NVL(IA.ITEM_VALUE, 0) AS NUMBER(20,4)) ELSE 0 END ) AS M_202707
,SUM(CASE WHEN IA.YYYYMM   = 'M_202708' THEN CAST(NVL(IA.ITEM_VALUE, 0) AS NUMBER(20,4)) ELSE 0 END ) AS M_202708
,SUM(CASE WHEN IA.YYYYMM   = 'M_202709' THEN CAST(NVL(IA.ITEM_VALUE, 0) AS NUMBER(20,4)) ELSE 0 END ) AS M_202709
,SUM(CASE WHEN IA.YYYYMM   = 'M_202710' THEN CAST(NVL(IA.ITEM_VALUE, 0) AS NUMBER(20,4)) ELSE 0 END ) AS M_202710
,SUM(CASE WHEN IA.YYYYMM   = 'M_202711' THEN CAST(NVL(IA.ITEM_VALUE, 0) AS NUMBER(20,4)) ELSE 0 END ) AS M_202711
,SUM(CASE WHEN IA.YYYYMM   = 'M_202712' THEN CAST(NVL(IA.ITEM_VALUE, 0) AS NUMBER(20,4)) ELSE 0 END ) AS M_202712

           FROM ( SELECT SA.DIVISION_ID
                       , SA.COMPANY_ID
                       , SA.SITE_ID
                       , SA.SITE_NAME
                       , SA.PLANT_ID
                       , SA.FACTORY_ID
                       , SA.FACTORY_NAME
                       , SA.LINE_ID
                       , SA.LINE_NAME
                       , SA.ELECTRODE_TYPE
                       , SA.OPERATION_GROUP_NAME
                       , SA.OPERATION_ID
                       , SA.OPERATION_NAME
                       , CASE WHEN SA.LOSS_CODE = 'LA999' THEN 'DAILY CAPA'
                              WHEN SA.LOSS_CODE = 'LA998' THEN 'TACT TIME'
                              ELSE NVL(TRIM(IB.CATEGORY_2), IB.CATEGORY_ID) END AS CATEGORY_ID
                       , CASE WHEN SA.LOSS_CODE IN ('LA001', 'LA002', 'LA003', 'LA999', 'LA998') THEN SA.NICK_NAME
                              ELSE IB.KEY_ID END AS KEY_ID
                       , SA.LOSS_CODE
                       , SA.ITEM_ID
                       , SA.LANE_QTY
                       , 'D_' || SA.YYYYMMDD AS YYYYMMDD
                       , 'M_' || SA.YYYYMM   AS YYYYMM
                       , 'Y_' || SA.YYYY     AS YYYY
                       , SA.ITEM_VALUE
                       , CASE WHEN IB.DATA_TABLE = 'SCM_WORK_CALENDAR_M' THEN CAST(SA.BEF_M6 AS NUMBER(10,1))
                              WHEN IB.DATA_TABLE = 'SCM_LOSS_M'          THEN CAST(SA.BEF_M6 AS NUMBER(10,2))
                              WHEN IB.LOSS_CODE IN ('XA001', 'LA002')    THEN CAST(SA.BEF_M6 AS NUMBER(10,1))
                              ELSE CAST(SA.BEF_M6 AS NUMBER(10,2)) END AS BEF_M6
                       , CASE WHEN IB.DATA_TABLE = 'SCM_WORK_CALENDAR_M' THEN CAST(SA.BEF_M5 AS NUMBER(10,1))
                              WHEN IB.DATA_TABLE = 'SCM_LOSS_M'          THEN CAST(SA.BEF_M5 AS NUMBER(10,2))
                              WHEN IB.LOSS_CODE IN ('XA001', 'LA002')    THEN CAST(SA.BEF_M5 AS NUMBER(10,1))
                              ELSE CAST(SA.BEF_M5 AS NUMBER(10,2)) END AS BEF_M5
                       , CASE WHEN IB.DATA_TABLE = 'SCM_WORK_CALENDAR_M' THEN CAST(SA.BEF_M4 AS NUMBER(10,1))
                              WHEN IB.DATA_TABLE = 'SCM_LOSS_M'          THEN CAST(SA.BEF_M4 AS NUMBER(10,2))
                              WHEN IB.LOSS_CODE IN ('XA001', 'LA002')    THEN CAST(SA.BEF_M4 AS NUMBER(10,1))
                              ELSE CAST(SA.BEF_M4 AS NUMBER(10,2)) END AS BEF_M4
                       , CASE WHEN IB.DATA_TABLE = 'SCM_WORK_CALENDAR_M' THEN CAST(SA.BEF_M3 AS NUMBER(10,1))
                              WHEN IB.DATA_TABLE = 'SCM_LOSS_M'          THEN CAST(SA.BEF_M3 AS NUMBER(10,2))
                              WHEN IB.LOSS_CODE IN ('XA001', 'LA002')    THEN CAST(SA.BEF_M3 AS NUMBER(10,1))
                              ELSE CAST(SA.BEF_M3 AS NUMBER(10,2)) END AS BEF_M3
                       , CASE WHEN IB.DATA_TABLE = 'SCM_WORK_CALENDAR_M' THEN CAST(SA.BEF_M2 AS NUMBER(10,1))
                              WHEN IB.DATA_TABLE = 'SCM_LOSS_M'          THEN CAST(SA.BEF_M2 AS NUMBER(10,2))
                              WHEN IB.LOSS_CODE IN ('XA001', 'LA002')    THEN CAST(SA.BEF_M2 AS NUMBER(10,1))
                              ELSE CAST(SA.BEF_M2 AS NUMBER(10,2)) END AS BEF_M2
                       , CASE WHEN IB.DATA_TABLE = 'SCM_WORK_CALENDAR_M' THEN CAST(SA.BEF_M1 AS NUMBER(10,1))
                              WHEN IB.DATA_TABLE = 'SCM_LOSS_M'          THEN CAST(SA.BEF_M1 AS NUMBER(10,2))
                              WHEN IB.LOSS_CODE IN ('XA001', 'LA002')    THEN CAST(SA.BEF_M1 AS NUMBER(10,1))
                              ELSE CAST(SA.BEF_M1 AS NUMBER(10,2)) END AS BEF_M1
                       , CASE WHEN IB.DATA_TABLE = 'SCM_WORK_CALENDAR_M' THEN CAST(SA.BEF_M6_RESULT AS NUMBER(10,1))
                              WHEN IB.DATA_TABLE = 'SCM_LOSS_M'          THEN CAST(SA.BEF_M6_RESULT AS NUMBER(10,2))
                              WHEN IB.LOSS_CODE IN ('XA001', 'LA002')    THEN CAST(SA.BEF_M6_RESULT AS NUMBER(10,1))
                              ELSE CAST(SA.BEF_M6_RESULT AS NUMBER(10,2)) END AS BEF_M6_RESULT
                       , CASE WHEN IB.DATA_TABLE = 'SCM_WORK_CALENDAR_M' THEN CAST(SA.BEF_M5_RESULT AS NUMBER(10,1))
                              WHEN IB.DATA_TABLE = 'SCM_LOSS_M'          THEN CAST(SA.BEF_M5_RESULT AS NUMBER(10,2))
                              WHEN IB.LOSS_CODE IN ('XA001', 'LA002')    THEN CAST(SA.BEF_M5_RESULT AS NUMBER(10,1))
                              ELSE CAST(SA.BEF_M5_RESULT AS NUMBER(10,2)) END AS BEF_M5_RESULT
                       , CASE WHEN IB.DATA_TABLE = 'SCM_WORK_CALENDAR_M' THEN CAST(SA.BEF_M4_RESULT AS NUMBER(10,1))
                              WHEN IB.DATA_TABLE = 'SCM_LOSS_M'          THEN CAST(SA.BEF_M4_RESULT AS NUMBER(10,2))
                              WHEN IB.LOSS_CODE IN ('XA001', 'LA002')    THEN CAST(SA.BEF_M4_RESULT AS NUMBER(10,1))
                              ELSE CAST(SA.BEF_M4_RESULT AS NUMBER(10,2)) END AS BEF_M4_RESULT
                       , CASE WHEN IB.DATA_TABLE = 'SCM_WORK_CALENDAR_M' THEN CAST(SA.BEF_M3_RESULT AS NUMBER(10,1))
                              WHEN IB.DATA_TABLE = 'SCM_LOSS_M'          THEN CAST(SA.BEF_M3_RESULT AS NUMBER(10,2))
                              WHEN IB.LOSS_CODE IN ('XA001', 'LA002')    THEN CAST(SA.BEF_M3_RESULT AS NUMBER(10,1))
                              ELSE CAST(SA.BEF_M3_RESULT AS NUMBER(10,2)) END AS BEF_M3_RESULT
                       , CASE WHEN IB.DATA_TABLE = 'SCM_WORK_CALENDAR_M' THEN CAST(SA.BEF_M2_RESULT AS NUMBER(10,1))
                              WHEN IB.DATA_TABLE = 'SCM_LOSS_M'          THEN CAST(SA.BEF_M2_RESULT AS NUMBER(10,2))
                              WHEN IB.LOSS_CODE IN ('XA001', 'LA002')    THEN CAST(SA.BEF_M2_RESULT AS NUMBER(10,1))
                              ELSE CAST(SA.BEF_M2_RESULT AS NUMBER(10,2)) END AS BEF_M2_RESULT
                       , CASE WHEN IB.DATA_TABLE = 'SCM_WORK_CALENDAR_M' THEN CAST(SA.BEF_M1_RESULT AS NUMBER(10,1))
                              WHEN IB.DATA_TABLE = 'SCM_LOSS_M'          THEN CAST(SA.BEF_M1_RESULT AS NUMBER(10,2))
                              WHEN IB.LOSS_CODE IN ('XA001', 'LA002')    THEN CAST(SA.BEF_M1_RESULT AS NUMBER(10,1))
                              ELSE CAST(SA.BEF_M1_RESULT AS NUMBER(10,2)) END AS BEF_M1_RESULT
                       , SA.BEF_BEST
                       , SA.BEF_WORST
                       , SA.BEF_BEST_RESULT
                       , SA.BEF_WORST_RESULT
                       , IB.SORT_ORDER
                       , CASE WHEN SA.LOSS_CODE = 'LA999' THEN 'EA'
                              WHEN SA.LOSS_CODE = 'LA998' THEN 'Sec'
                              WHEN IB.CATEGORY_2 IS NULL OR IB.CATEGORY_2 = 'TACT TIME' THEN IB.UOM
                              ELSE 'EA' END AS UOM
                       , SA.PLANT_TYPE
                       , SA.WORK_CENTER_ID
                       , SA.ERP_SEND_FLAG
                    FROM ( SELECT T1.DIVISION_ID
                                , T1.COMPANY_ID
                                , T1.SITE_ID
                                , ST.SITE_NAME
                                , T1.PLANT_ID
                                , T1.FACTORY_ID
                                , ST.FACTORY_NAME
                                , T1.LINE_ID
                                , ST.LINE_NAME
                                , T1.ELECTRODE_TYPE
                                , ST.OPERATION_GROUP_NAME
                                , T1.OPERATION_ID
                                , ST.OPERATION_NAME
                                , T1.LOSS_CODE
                                , T1.ITEM_ID
                                , SI.NICK_NAME
                                , T1.LANE_QTY
                                , T1.ITEM_VALUE
                                , T1.YYYYMMDD
                                , T1.YYYYMM
                                , T1.YYYY
                                , T1.BEF_M6
                                , T1.BEF_M5
                                , T1.BEF_M4
                                , T1.BEF_M3
                                , T1.BEF_M2
                                , T1.BEF_M1
                                , T1.BEF_M6_RESULT
                                , T1.BEF_M5_RESULT
                                , T1.BEF_M4_RESULT
                                , T1.BEF_M3_RESULT
                                , T1.BEF_M2_RESULT
                                , T1.BEF_M1_RESULT
                                , T1.BEF_BEST
                                , T1.BEF_WORST
                                , T1.BEF_BEST_RESULT
                                , T1.BEF_WORST_RESULT
                                , ST.PLANT_TYPE
                                , SI.WORK_CENTER_ID
                                , SI.ERP_SEND_FLAG
                             FROM GT_SCP0049_ALL           T1
                                , GT_SCP0049_STD           ST
                                , GT_SCP0049_STD_ITEM_TACT SI
                                , SCM_ITEM_M_SN SIM   /* [E20261215-SCP0049ITEMJOIN] 품목 마스터 PK 바로 연결(품목 목록 하위 조회 제거) */
                            WHERE T1.COMPANY_ID     = ST.COMPANY_ID(+)
                              AND T1.DIVISION_ID    = ST.DIVISION_ID(+)
                              AND T1.SITE_ID        = ST.SITE_ID(+)
                              AND T1.PLANT_ID       = ST.PLANT_ID(+)
                              AND T1.FACTORY_ID     = ST.FACTORY_ID(+)
                              AND T1.OPERATION_ID   = ST.OPERATION_ID(+)
                              AND T1.LINE_ID        = ST.LINE_ID(+)
                              AND UPPER(T1.ELECTRODE_TYPE) = UPPER(ST.ELECTRODE_TYPE(+))
                              AND T1.COMPANY_ID     = SI.COMPANY_ID(+)
                              AND T1.DIVISION_ID    = SI.DIVISION_ID(+)
                              AND T1.SITE_ID        = SI.SITE_ID(+)
                              AND T1.PLANT_ID       = SI.PLANT_ID(+)
                              AND T1.FACTORY_ID     = SI.FACTORY_ID(+)
                              AND T1.OPERATION_ID   = SI.OPERATION_ID(+)
                              AND T1.LINE_ID        = SI.LINE_ID(+)
                              AND UPPER(T1.ELECTRODE_TYPE) = UPPER(SI.ELECTRODE_TYPE(+))
                              AND T1.ITEM_ID        = SI.ITEM_ID(+)
                              AND T1.COMPANY_ID     = SIM.COMPANY_ID(+)
                              AND T1.DIVISION_ID    = SIM.DIVISION_ID(+)
                              AND T1.SITE_ID        = SIM.SITE_ID(+)
                              AND T1.ITEM_ID        = SIM.ITEM_ID(+)
                              AND T1.LOSS_CODE     <> 'LA003'
                              AND NVL(TRIM(SIM.ACTIVE_FLAG), 'Y') <> 'N'

                           UNION ALL

                           SELECT T1.DIVISION_ID
                                , T1.COMPANY_ID
                                , T1.SITE_ID
                                , SI.SITE_NAME
                                , T1.PLANT_ID
                                , T1.FACTORY_ID
                                , SI.FACTORY_NAME
                                , T1.LINE_ID
                                , SI.LINE_NAME
                                , NVL(TRIM(T1.ELECTRODE_TYPE), '-') AS ELECTRODE_TYPE
                                , SI.OPERATION_GROUP_NAME
                                , T1.OPERATION_ID
                                , SI.OPERATION_NAME
                                , T1.LOSS_CODE
                                , T1.ITEM_ID
                                , SI.NICK_NAME
                                , T1.LANE_QTY
                                , T1.ITEM_VALUE
                                , T1.YYYYMMDD
                                , T1.YYYYMM
                                , T1.YYYY
                                , T1.BEF_M6
                                , T1.BEF_M5
                                , T1.BEF_M4
                                , T1.BEF_M3
                                , T1.BEF_M2
                                , T1.BEF_M1
                                , T1.BEF_M6_RESULT
                                , T1.BEF_M5_RESULT
                                , T1.BEF_M4_RESULT
                                , T1.BEF_M3_RESULT
                                , T1.BEF_M2_RESULT
                                , T1.BEF_M1_RESULT
                                , T1.BEF_BEST
                                , T1.BEF_WORST
                                , T1.BEF_BEST_RESULT
                                , T1.BEF_WORST_RESULT
                                , SI.PLANT_TYPE
                                , SI.WORK_CENTER_ID
                                , SI.ERP_SEND_FLAG
                             FROM GT_SCP0049_ALL            T1
                                , GT_SCP0049_STD_ITEM_YIELD SI
                                , SCM_ITEM_M_SN SIM   /* [E20261215-SCP0049ITEMJOIN] 품목 마스터 PK 바로 연결(품목 목록 하위 조회 제거) */
                            WHERE T1.COMPANY_ID   = SI.COMPANY_ID(+)
                              AND T1.DIVISION_ID  = SI.DIVISION_ID(+)
                              AND T1.SITE_ID      = SI.SITE_ID(+)
                              AND T1.PLANT_ID     = SI.PLANT_ID(+)
                              AND T1.FACTORY_ID   = SI.FACTORY_ID(+)
                              AND T1.OPERATION_ID = SI.OPERATION_ID(+)
                              AND T1.LINE_ID      = SI.LINE_ID(+)
                              AND T1.ITEM_ID      = SI.ITEM_ID(+)
                              AND T1.COMPANY_ID   = SIM.COMPANY_ID(+)
                              AND T1.DIVISION_ID  = SIM.DIVISION_ID(+)
                              AND T1.SITE_ID      = SIM.SITE_ID(+)
                              AND T1.ITEM_ID      = SIM.ITEM_ID(+)
                              AND T1.LOSS_CODE    = 'LA003'
                              AND NVL(TRIM(SIM.ACTIVE_FLAG), 'Y') <> 'N'
                         ) SA
                       , ( SELECT LU.LOSS_CODE
                                , LU.CATEGORY_ID
                                , LU.KEY_ID
                                , LU.DATA_TABLE
                                , LU.CATEGORY_ORDER
                                , LU.UOM
                                , LU.EDITORBLE_YN
                                , LU.SORT_ORDER
                                , LV.SEGMENT2   AS PLANT_ID
                                , LV.SEGMENT3   AS OPERATION_ID
                                , LV.ATTRIBUTE1 AS CATEGORY_2
                                , CASE WHEN LU.LOSS_CODE = 'LA002' THEN LV.SEGMENT2 ELSE '@ALL' END AS J_PLANT_ID
                                , CASE WHEN LU.LOSS_CODE = 'LA002' THEN LV.SEGMENT3 ELSE '@ALL' END AS J_OPERATION_ID
                             FROM GT_SCP0049_LOOKUP      LU
                                , SCM_SYS_LOOKUP_VALUE_SN LV
                            WHERE LU.LOSS_CODE           = LV.SEGMENT1(+)
                              AND LV.LOOKUP_TYPE_CODE(+) = 'CAPA_UI_CAPA_DEFINIT'
                              AND LV.ACTIVE_FLAG(+)      = 'Y'
                         ) IB
                   WHERE SA.LOSS_CODE = IB.LOSS_CODE(+)
                     AND CASE WHEN SA.LOSS_CODE = 'LA002' THEN SA.PLANT_ID     ELSE '@ALL' END = IB.J_PLANT_ID(+)
                     AND CASE WHEN SA.LOSS_CODE = 'LA002' THEN SA.OPERATION_ID ELSE '@ALL' END = IB.J_OPERATION_ID(+)
                ) IA
              , GT_SCP0049_LOOKUP LK
          WHERE CASE WHEN IA.LOSS_CODE IN ('LA999', 'LA998') THEN 'LA002' ELSE IA.LOSS_CODE END = LK.LOSS_CODE

       GROUP BY IA.DIVISION_ID
              , IA.COMPANY_ID
              , IA.SITE_ID
              , IA.SITE_NAME
              , IA.PLANT_ID
              , IA.FACTORY_ID
              , IA.FACTORY_NAME
              , IA.LINE_ID
              , IA.LINE_NAME
              , IA.ELECTRODE_TYPE
              , IA.OPERATION_GROUP_NAME
              , IA.OPERATION_ID
              , IA.OPERATION_NAME
              , IA.CATEGORY_ID
              , IA.KEY_ID
              , IA.LOSS_CODE
              , IA.ITEM_ID
              , IA.LANE_QTY
              , IA.UOM
              , LK.DATA_TABLE
              , LK.CATEGORY_ORDER
              , LK.SORT_ORDER
              , LK.EDITORBLE_YN
       ) XA
     , SCM_MASTER_MANAGER_M_SN M
     , ( SELECT A.USER_NAME
              , A.USER_ID
              , A.DEPT_ID
              , B.DEPT_NAME_KO
              , B.DEPT_NAME_EN
              , B.DEPT_NAME_CN
           FROM SCM_MST_SSO_USER_INFO A
              , SCM_MST_SSO_DEPT_INFO B
          WHERE A.DEPT_ID = B.DEPT_ID
       ) C
     , SCM_ITEM_M_SN UM   /* [E20261215-SCP0049ITEMJOIN] 품목 마스터 PK 바로 연결(품목 목록 하위 조회 제거) */
 WHERE XA.COMPANY_ID     = M.COMPANY_ID(+)
   AND XA.DIVISION_ID    = M.DIVISION_ID(+)
   AND XA.SITE_ID        = M.SITE_ID(+)
   AND XA.PLANT_ID       = M.PLANT_ID(+)
   AND XA.FACTORY_ID     = M.FACTORY_ID(+)
   AND XA.OPERATION_ID   = M.OPERATION_ID(+)
   AND XA.LINE_ID        = M.LINE_ID(+)
   AND UPPER(XA.ELECTRODE_TYPE) = UPPER(M.ELECTRODE_TYPE(+))
   AND CASE WHEN XA.LOSS_CODE IN ('LA999', 'LA998') THEN 'LA002' ELSE XA.LOSS_CODE END = M.LOSS_CODE(+)
   AND M.USER_ID_1       = C.USER_ID(+)
   AND XA.COMPANY_ID     = UM.COMPANY_ID(+)
   AND XA.DIVISION_ID    = UM.DIVISION_ID(+)
   AND XA.SITE_ID        = UM.SITE_ID(+)
   AND XA.ITEM_ID        = UM.ITEM_ID(+)

 ORDER BY XA.DIVISION_ID NULLS FIRST
        , XA.COMPANY_ID NULLS FIRST
        , XA.SITE_ID NULLS FIRST
        , XA.PLANT_ID NULLS FIRST
        , XA.FACTORY_ID NULLS FIRST
        , XA.LINE_ID NULLS FIRST
        , XA.OPERATION_ID DESC NULLS LAST
        , UPPER(XA.ELECTRODE_ORDER) NULLS FIRST
        , UPPER(XA.ELECTRODE_TYPE) NULLS FIRST
        , XA.CATEGORY_ORDER NULLS FIRST
        , XA.SORT_ORDER NULLS FIRST
        , UPPER(XA.CATEGORY_ID) DESC NULLS LAST
        , UPPER(XA.ITEM_ID) NULLS FIRST

SQL_ID  3g70554unu7qw, child number 3
-------------------------------------
 SELECT /*+ OPT_PARAM('optimizer_dynamic_sampling' 2) */ /* 
[E20261215-SCP0049DS2] 임시 표 추정 행 수 보정(클라우드 표본 추정 0) */ XA.DIVISION_ID   
   , XA.COMPANY_ID      , XA.SITE_ID      , XA.SITE_NAME      , 
XA.PLANT_ID      , XA.FACTORY_ID      , XA.FACTORY_NAME      , 
XA.LINE_ID      , XA.LINE_NAME      , XA.ELECTRODE_TYPE      , 
XA.OPERATION_GROUP_NAME      , XA.OPERATION_ID      , XA.OPERATION_NAME 
     , XA.CATEGORY_ID      , XA.KEY_ID      , CASE WHEN XA.LOSS_CODE = 
'LA998' THEN 'LA999' ELSE XA.LOSS_CODE END AS LOSS_CODE      , 
XA.EDITORBLE_YN      , XA.ITEM_ID      , UM.ITEM_CLASS      , 
NVL(TRIM(UM.CELL_TYPE), '-') AS CELL_TYPE      , CASE WHEN XA.LOSS_CODE 
= 'LA001' THEN XA.LANE_QTY ELSE '-' END AS LANE_QTY      , 
NVL(TRIM(M.DEPARTMENT), CASE WHEN XA.SITE_ID = 'A001' THEN 
C.DEPT_NAME_KO                                     WHEN XA.SITE_ID = 
'A002' THEN C.DEPT_NAME_CN                                     ELSE 
C.DEPT_NAME_EN                                END
 
